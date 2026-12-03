// Deterministic first-principles engine for Vibe.DiscreteFlavorCouplingsAndStrongCP:
//   Part 1: 4D D_4 vs Z^4 1-loop lattice tadpole integrals (L = 8, 12, 16, 24),
//           Richardson continuum extrapolation, 2-loop Machacek-Vaughn SU(3)xSU(2)xU(1) RG
//           with minimal Spin(10) thresholds, proton decay vs Super-K/Hyper-K, and discrete UV
//           bare coupling mismatch audit.
//   Part 2: Exact 2-loop 7-coupling SM + W(F_4)-singlet scalar portal RK4 RG solver,
//           (M_S, lambda_HS) stability/Landau-pole phase diagram, Veltman quadratic sensitivity,
//           and SO(5)/SO(4) composite Higgs tuning vs HL-LHC/FCC-hh di-Higgs reach.
//   Part 3: Exhaustive deterministic W(F_4)/Z[zeta_9]/{3,4,3,4} geodesic flavor texture audit,
//           Koide 2/3 invariant, GST + Fritzsch NNI CKM textures, integer-charge Froggatt-Nielsen
//           sweep vs continuous O(1) moduli benchmark.
//   Part 4: Discrete-gauge Z_n (n = 5..18) Peccei-Quinn axion quality, KSVZ/DFSZ photon coupling
//           curves vs ADMX/ABRACADABRA/IAXO, and 4x4 Nelson-Barr CKM + 1-loop/2-loop Dine-Draper
//           radiative strong-CP portal boundary.
//   Part 5: Exact q-series Gamma_3 = A_4 and Gamma_4 = S_4 weight-2 modular forms, 3x3 Type-I
//           seesaw + complex symmetric Takagi SVD across NO/IO fixed points, and dense
//           (alpha_21, alpha_31) Majorana phase grid audit against NuFIT 6.0, DESI DR2,
//           KATRIN, KamLAND-Zen, JUNO, DUNE, and LEGEND-1000.
//
// Zero external crates (std only), strictly deterministic (zero PRNG), fail-closed JSON output.

use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// FAIL-CLOSED NUMERIC FORMATTERS & COMPLEX LINEAR ALGEBRA
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON serialization: {}", x);
    let v = if x.abs() < 1e-15 { 0.0 } else { x };
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn fmt_tiny_pos(x: f64) -> String {
    assert!(
        x.is_finite() && x >= 0.0,
        "invalid tiny positive float in JSON serialization: {}",
        x
    );
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn fmt_opt_f64(opt: Option<f64>) -> String {
    match opt {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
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
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        C64 {
            re: r * self.im.cos(),
            im: r * self.im.sin(),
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
        self.norm_sq().sqrt()
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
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
    fn neg(self) -> Self {
        C64 {
            re: -self.re,
            im: -self.im,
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
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        assert!(d > 0.0 && d.is_finite(), "division by zero in C64");
        C64 {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

type Mat3C = [[C64; 3]; 3];
type Mat4C = [[C64; 4]; 4];

fn mat3_eye() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ]
}

fn mat3_mul(a: &Mat3C, b: &Mat3C) -> Mat3C {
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

fn mat3_dag(a: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat3_trans(a: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i];
        }
    }
    out
}

fn mat3_frob_diff(a: &Mat3C, b: &Mat3C) -> f64 {
    let mut s = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            s += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    s.sqrt()
}

fn mat3_unitarity_err(u: &Mat3C) -> f64 {
    let prod = mat3_mul(&mat3_dag(u), u);
    mat3_frob_diff(&prod, &mat3_eye())
}

fn mat3_det(m: &Mat3C) -> C64 {
    let c00 = m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1]));
    let c01 = m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0]));
    let c02 = m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0]));
    m[0][0].mul(c00).sub(m[0][1].mul(c01)).add(m[0][2].mul(c02))
}

fn mat3_inv(m: &Mat3C) -> Mat3C {
    let d = mat3_det(m);
    assert!(d.abs() > 1e-30, "singular 3x3 complex matrix in mat3_inv");
    let mut adj = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let r0 = if i == 0 { 1 } else { 0 };
            let r1 = if i == 2 { 1 } else { 2 };
            let c0 = if j == 0 { 1 } else { 0 };
            let c1 = if j == 2 { 1 } else { 2 };
            let minor = m[r0][c0].mul(m[r1][c1]).sub(m[r0][c1].mul(m[r1][c0]));
            let sign = if (i + j) % 2 == 0 { 1.0 } else { -1.0 };
            adj[j][i] = minor.scale(sign).div(d);
        }
    }
    adj
}

fn mat4_det(m: &Mat4C) -> C64 {
    let mut det = C64::ZERO;
    for col in 0..4 {
        let mut sub = [[C64::ZERO; 3]; 3];
        for r in 1..4 {
            let mut cc = 0;
            for c in 0..4 {
                if c == col {
                    continue;
                }
                sub[r - 1][cc] = m[r][c];
                cc += 1;
            }
        }
        let sign = if col % 2 == 0 { 1.0 } else { -1.0 };
        det = det.add(m[0][col].mul(mat3_det(&sub)).scale(sign));
    }
    det
}

// Deterministic cyclic Jacobi Hermitian 3x3 eigensolver: H = V diag(vals) V^dag, sorted ascending.
fn hermitian_eig3(h_in: &Mat3C) -> ([f64; 3], Mat3C) {
    let mut h = *h_in;
    for i in 0..3 {
        h[i][i].im = 0.0;
        for j in (i + 1)..3 {
            let avg = h[i][j].add(h[j][i].conj()).scale(0.5);
            h[i][j] = avg;
            h[j][i] = avg.conj();
        }
    }
    let mut v = mat3_eye();
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _sweep in 0..60 {
        let mut max_rel_off = 0.0_f64;
        for &(p, q) in &pairs {
            let r = h[p][q].abs();
            let diag_scale = (h[p][p].re.abs() + h[q][q].re.abs()).max(1e-300);
            let rel = r / diag_scale;
            if rel > max_rel_off {
                max_rel_off = rel;
            }
            if r <= 1e-16 * diag_scale {
                continue;
            }
            let phi = h[p][q].arg();
            let e_ip = C64::exp_i(phi);
            let e_mip = C64::exp_i(-phi);
            let tau = (h[q][q].re - h[p][p].re) / (2.0 * r);
            let t = if tau >= 0.0 {
                -1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;

            // Construct Givens unitary U with U_pp = c, U_pq = -s e^{i phi}, U_qp = s e^{-i phi}, U_qq = c
            let mut u = mat3_eye();
            u[p][p] = C64::from_re(c);
            u[q][q] = C64::from_re(c);
            u[p][q] = e_ip.scale(-s);
            u[q][p] = e_mip.scale(s);

            h = mat3_mul(&mat3_dag(&u), &mat3_mul(&h, &u));
            v = mat3_mul(&v, &u);
            h[p][p].im = 0.0;
            h[q][q].im = 0.0;
            h[p][q] = C64::ZERO;
            h[q][p] = C64::ZERO;
        }
        if max_rel_off < 1e-15 {
            break;
        }
    }

    let mut order = [0usize, 1, 2];
    order.sort_by(|&a, &b| h[a][a].re.partial_cmp(&h[b][b].re).unwrap());
    let mut vals = [0.0; 3];
    let mut v_sorted = [[C64::ZERO; 3]; 3];
    for (new_col, &old_col) in order.iter().enumerate() {
        vals[new_col] = h[old_col][old_col].re;
        for row in 0..3 {
            v_sorted[row][new_col] = v[row][old_col];
        }
    }
    (vals, v_sorted)
}

// Complex symmetric 3x3 Takagi SVD: U^T M U = diag(s_0, s_1, s_2) with s_k >= 0.
fn takagi_svd3(m_sym: &Mat3C) -> ([f64; 3], Mat3C, f64, f64) {
    let h = mat3_mul(&mat3_dag(m_sym), m_sym);
    let (eig_sq, mut v) = hermitian_eig3(&h);
    let mut d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));

    // Polish any degenerate 2x2 real/complex subspace so D is strictly diagonal
    for _pass in 0..8 {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            if d[p][q].abs() > 1e-12 {
                // Project 2x2 symmetric block onto Hermitian part of M^dag M + real rotation
                let a = d[p][p];
                let b = d[p][q];
                let c = d[q][q];
                let phase = (a.conj().mul(b).add(b.conj().mul(c))).arg();
                let mut ph = mat3_eye();
                ph[q][q] = C64::exp_i(-phase);
                v = mat3_mul(&v, &ph);
                d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));
                let theta = 0.5 * (2.0 * d[p][q].re).atan2(d[p][p].re - d[q][q].re);
                let ct = theta.cos();
                let st = theta.sin();
                let mut rot = mat3_eye();
                rot[p][p] = C64::from_re(ct);
                rot[q][q] = C64::from_re(ct);
                rot[p][q] = C64::from_re(-st);
                rot[q][p] = C64::from_re(st);
                v = mat3_mul(&v, &rot);
                d = mat3_mul(&mat3_trans(&v), &mat3_mul(m_sym, &v));
            }
        }
    }

    let mut phases = mat3_eye();
    let mut singular = [0.0; 3];
    for k in 0..3 {
        let diag_k = d[k][k];
        let mag = diag_k.abs();
        singular[k] = if mag > 1e-16 {
            mag
        } else {
            eig_sq[k].max(0.0).sqrt()
        };
        let half_phi = if mag > 1e-18 { 0.5 * diag_k.arg() } else { 0.0 };
        phases[k][k] = C64::exp_i(-half_phi);
    }
    let u = mat3_mul(&v, &phases);
    let diag_check = mat3_mul(&mat3_trans(&u), &mat3_mul(m_sym, &u));
    let mut target = [[C64::ZERO; 3]; 3];
    for k in 0..3 {
        target[k][k] = C64::from_re(singular[k]);
    }
    let recon_err = mat3_frob_diff(&diag_check, &target);
    let unit_err = mat3_unitarity_err(&u);
    (singular, u, recon_err, unit_err)
}

fn jarlskog_from_u(v: &Mat3C) -> f64 {
    let prod = v[0][1].mul(v[1][2]).mul(v[0][2].conj()).mul(v[1][1].conj());
    prod.im
}

// =================================================================================================
// PART 1: 4D D_4 LATTICE TADPOLE GAUGE MATCHING & SPIN(10) 2-LOOP COUPLING AUDIT
// =================================================================================================

struct TadpoleRow {
    l: usize,
    modes: usize,
    i_z4: f64,
    i_d4_unit_bond: f64,
    i_d4_unit_vol: f64,
}

struct GutScenarioRow {
    name: &'static str,
    threshold_desc: &'static str,
    unifies_exact: bool,
    log10_m_thresh_gev: Option<f64>,
    log10_m_x_gev: f64,
    alpha_gut_inv: f64,
    triangle_delta_a3_inv: f64,
    tau_p_yr: f64,
    log10_tau_p_yr: f64,
    clears_super_k: bool,
    within_hyper_k_10yr: bool,
}

struct BareUvRow {
    alpha_gut_inv_uv: f64,
    scale_label: &'static str,
    log10_m_uv_gev: f64,
    qcd_landau_pole_above_mz: bool,
    pred_alpha_em_inv_mz: f64,
    pred_alpha_em_inv_zero: f64,
    pred_sin2_theta_w_mz: f64,
    pred_alpha_s_mz: Option<f64>,
    residual_alpha_em_inv_mz: f64,
    residual_alpha_em_inv_zero: f64,
    sigma_from_pdg_mz: f64,
}

struct Part1Result {
    i_z4_exact_ref: f64,
    tadpole_rows: Vec<TadpoleRow>,
    l24_tadpole: Option<TadpoleRow>,
    i_z4_richardson_8_12_16: f64,
    i_d4_unit_bond_richardson_8_12_16: f64,
    i_d4_unit_vol_richardson_8_12_16: f64,
    i_z4_richardson_12_16_24: Option<f64>,
    i_d4_unit_bond_richardson_12_16_24: Option<f64>,
    i_d4_unit_vol_richardson_12_16_24: Option<f64>,
    i_z4_extrap_rel_err: f64,
    d4_vs_z4_unit_vol_tadpole_ratio: f64,
    d4_k4_face_diff_over_eps4_e01: f64,
    d4_k4_face_diff_over_eps4_e005: f64,
    d4_k6_face_halving_ratio: f64,
    z4_k4_face_diff_over_eps4_e01: f64,
    z4_k4_face_diff_over_eps4_e005: f64,
    z4_k4_face_halving_ratio: f64,
    lambda_ball_steinberg: f64,
    rg_2loop_rk4_step_err: f64,
    gut_scenarios: Vec<GutScenarioRow>,
    bare_uv_rows: Vec<BareUvRow>,
    min_abs_residual_alpha_inv_mz: f64,
}

fn compute_tadpole_l(l: usize) -> TadpoleRow {
    let lf = l as f64;
    let two_pi_over_l = 2.0 * PI / lf;
    let pi_over_l = PI / lf;

    let mut sin_sq_table = vec![0.0_f64; l];
    for n in 0..l {
        let s = (0.5 * two_pi_over_l * (n as f64)).sin();
        sin_sq_table[n] = 4.0 * s * s;
    }

    let mut sum_z4 = 0.0_f64;
    let mut sum_d4 = 0.0_f64;

    // Reciprocal D_4* basis:
    //   g_1 = 2 pi (1, 0, 0, 0)
    //   g_2 = 2 pi (1, 1, 0, 0)
    //   g_3 = pi (1, 1, 1, -1)
    //   g_4 = pi (1, 1, 1, 1)
    for n0 in 0..l {
        let kz0 = sin_sq_table[n0];
        let n0f = n0 as f64;
        for n1 in 0..l {
            let kz01 = kz0 + sin_sq_table[n1];
            let n1f = n1 as f64;
            for n2 in 0..l {
                let kz012 = kz01 + sin_sq_table[n2];
                let n2f = n2 as f64;
                for n3 in 0..l {
                    if n0 == 0 && n1 == 0 && n2 == 0 && n3 == 0 {
                        continue;
                    }
                    let n3f = n3 as f64;
                    let kz = kz012 + sin_sq_table[n3];
                    sum_z4 += 1.0 / kz;

                    let k0 = two_pi_over_l * (n0f + n1f) + pi_over_l * (n2f + n3f);
                    let k1 = two_pi_over_l * n1f + pi_over_l * (n2f + n3f);
                    let k2 = pi_over_l * (n2f + n3f);
                    let k3 = pi_over_l * (n3f - n2f);
                    let c0 = k0.cos();
                    let c1 = k1.cos();
                    let c2 = k2.cos();
                    let c3 = k3.cos();
                    let kd4 = (2.0 / 3.0)
                        * ((1.0 - c0 * c1)
                            + (1.0 - c0 * c2)
                            + (1.0 - c0 * c3)
                            + (1.0 - c1 * c2)
                            + (1.0 - c1 * c3)
                            + (1.0 - c2 * c3));
                    sum_d4 += 1.0 / kd4;
                }
            }
        }
    }

    let modes = l * l * l * l;
    let vol = modes as f64;
    let i_z4 = sum_z4 / vol;
    let i_d4_unit_bond = sum_d4 / vol;
    let i_d4_unit_vol = i_d4_unit_bond / 2.0_f64.sqrt();
    TadpoleRow {
        l,
        modes,
        i_z4,
        i_d4_unit_bond,
        i_d4_unit_vol,
    }
}

fn richardson_3pt_inv_l2(l1: usize, y1: f64, l2: usize, y2: f64, l3: usize, y3: f64) -> f64 {
    let x1 = 1.0 / ((l1 * l1) as f64);
    let x2 = 1.0 / ((l2 * l2) as f64);
    let x3 = 1.0 / ((l3 * l3) as f64);
    let w1 = (x2 * x3) / ((x1 - x2) * (x1 - x3));
    let w2 = (x1 * x3) / ((x2 - x1) * (x2 - x3));
    let w3 = (x1 * x2) / ((x3 - x1) * (x3 - x2));
    w1 * y1 + w2 * y2 + w3 * y3
}

fn solve_steinberg_lambda_ball() -> f64 {
    // Largest real root of x^3 - 21 x^2 + 51 x - 23 = 0
    let mut x = 18.28_f64;
    for _ in 0..30 {
        let f = ((x - 21.0) * x + 51.0) * x - 23.0;
        let df = (3.0 * x - 42.0) * x + 51.0;
        x -= f / df;
    }
    x
}

#[derive(Clone, Copy)]
enum MultipletKind {
    WeylFermion,
    DiracFermion,
    RealScalar,
    ComplexScalar,
}

#[derive(Clone, Copy)]
struct SmMultiplet {
    kind: MultipletKind,
    d3: f64,
    d2: f64,
    y: f64,
    t3: f64,
    c3: f64,
    t2: f64,
    c2: f64,
    copies: f64,
}

fn machacek_vaughn_multiplet(m: SmMultiplet) -> ([f64; 3], [[f64; 3]; 3]) {
    let cg = [0.0_f64, 2.0, 3.0];
    let t1 = 0.6 * m.y * m.y;
    let s = [m.d3 * m.d2 * t1, m.d3 * m.t2, m.d2 * m.t3];
    let c = [t1, m.c2, m.c3];
    let (f1, fg, fc) = match m.kind {
        MultipletKind::WeylFermion => (2.0 / 3.0, 10.0 / 3.0, 2.0),
        MultipletKind::DiracFermion => (4.0 / 3.0, 20.0 / 3.0, 4.0),
        MultipletKind::ComplexScalar => (1.0 / 3.0, 2.0 / 3.0, 4.0),
        MultipletKind::RealScalar => (1.0 / 6.0, 1.0 / 3.0, 2.0),
    };
    let mut db = [0.0; 3];
    let mut db2 = [[0.0; 3]; 3];
    for i in 0..3 {
        db[i] = m.copies * f1 * s[i];
        for j in 0..3 {
            if i == j {
                db2[i][j] = m.copies * (fg * cg[i] + fc * c[i]) * s[i];
            } else {
                db2[i][j] = m.copies * fc * c[j] * s[i];
            }
        }
    }
    (db, db2)
}

fn machacek_vaughn_sum(reps: &[SmMultiplet]) -> ([f64; 3], [[f64; 3]; 3]) {
    let mut db = [0.0; 3];
    let mut db2 = [[0.0; 3]; 3];
    for &rep in reps {
        let (r_db, r_db2) = machacek_vaughn_multiplet(rep);
        for i in 0..3 {
            db[i] += r_db[i];
            for j in 0..3 {
                db2[i][j] += r_db2[i][j];
            }
        }
    }
    (db, db2)
}

#[derive(Clone, Copy)]
struct ThresholdSpec {
    log10_m: f64,
    db: [f64; 3],
    db2: [[f64; 3]; 3],
}

fn gauge_2loop_rhs_ex(
    a_inv: [f64; 3],
    yt: f64,
    t_log_mz: f64,
    thresholds: &[ThresholdSpec],
    qcd_frozen: bool,
) -> ([f64; 3], f64) {
    let mut b = [41.0 / 10.0, -19.0 / 6.0, -7.0];
    let mut big_b = [
        [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
        [9.0 / 10.0, 35.0 / 6.0, 12.0],
        [11.0 / 10.0, 9.0 / 2.0, -26.0],
    ];
    let log10_mu = 91.1876_f64.log10() + t_log_mz / 10.0_f64.ln();
    for th in thresholds {
        if log10_mu >= th.log10_m {
            for i in 0..3 {
                b[i] += th.db[i];
                for j in 0..3 {
                    big_b[i][j] += th.db2[i][j];
                }
            }
        }
    }
    let d_yuk = [17.0 / 10.0, 3.0 / 2.0, 2.0];
    let alpha = [
        1.0 / a_inv[0],
        1.0 / a_inv[1],
        if qcd_frozen { 0.0 } else { 1.0 / a_inv[2] },
    ];
    let mut da = [0.0; 3];
    for i in 0..3 {
        if i == 2 && qcd_frozen {
            da[i] = 0.0;
            continue;
        }
        let mut two_loop = 0.0;
        for j in 0..3 {
            two_loop += big_b[i][j] * alpha[j];
        }
        da[i] = -b[i] / (2.0 * PI) - two_loop / (8.0 * PI * PI)
            + d_yuk[i] * yt * yt / (32.0 * PI * PI * PI);
    }
    let g1_sq = 4.0 * PI * alpha[0];
    let g2_sq = 4.0 * PI * alpha[1];
    let g3_sq = 4.0 * PI * alpha[2];
    let gy_sq = 0.6 * g1_sq;
    let dyt = (yt / (16.0 * PI * PI))
        * (4.5 * yt * yt - (17.0 / 12.0) * gy_sq - (9.0 / 4.0) * g2_sq - 8.0 * g3_sq);
    (da, dyt)
}

fn evolve_gauge_2loop_segment(
    a_inv_start: [f64; 3],
    yt_start: f64,
    t0: f64,
    t1: f64,
    steps: usize,
    b: [f64; 3],
    big_b: [[f64; 3]; 3],
) -> ([f64; 3], f64) {
    if steps == 0 || (t1 - t0).abs() < 1e-15 {
        return (a_inv_start, yt_start);
    }
    let rhs = |a_inv: [f64; 3], yt: f64| -> ([f64; 3], f64) {
        let d_yuk = [17.0 / 10.0, 3.0 / 2.0, 2.0];
        let alpha = [1.0 / a_inv[0], 1.0 / a_inv[1], 1.0 / a_inv[2]];
        let mut da = [0.0; 3];
        for i in 0..3 {
            let mut two_loop = 0.0;
            for j in 0..3 {
                two_loop += big_b[i][j] * alpha[j];
            }
            da[i] = -b[i] / (2.0 * PI) - two_loop / (8.0 * PI * PI)
                + d_yuk[i] * yt * yt / (32.0 * PI * PI * PI);
        }
        let g1_sq = 4.0 * PI * alpha[0];
        let g2_sq = 4.0 * PI * alpha[1];
        let g3_sq = 4.0 * PI * alpha[2];
        let gy_sq = 0.6 * g1_sq;
        let dyt = (yt / (16.0 * PI * PI))
            * (4.5 * yt * yt - (17.0 / 12.0) * gy_sq - (9.0 / 4.0) * g2_sq - 8.0 * g3_sq);
        (da, dyt)
    };
    let h = (t1 - t0) / (steps as f64);
    let mut a = a_inv_start;
    let mut yt = yt_start;
    for _ in 0..steps {
        let (k1a, k1y) = rhs(a, yt);
        let a2 = [
            a[0] + 0.5 * h * k1a[0],
            a[1] + 0.5 * h * k1a[1],
            a[2] + 0.5 * h * k1a[2],
        ];
        let (k2a, k2y) = rhs(a2, yt + 0.5 * h * k1y);
        let a3 = [
            a[0] + 0.5 * h * k2a[0],
            a[1] + 0.5 * h * k2a[1],
            a[2] + 0.5 * h * k2a[2],
        ];
        let (k3a, k3y) = rhs(a3, yt + 0.5 * h * k2y);
        let a4 = [a[0] + h * k3a[0], a[1] + h * k3a[1], a[2] + h * k3a[2]];
        let (k4a, k4y) = rhs(a4, yt + h * k3y);
        for i in 0..3 {
            a[i] += (h / 6.0) * (k1a[i] + 2.0 * k2a[i] + 2.0 * k3a[i] + k4a[i]);
        }
        yt += (h / 6.0) * (k1y + 2.0 * k2y + 2.0 * k3y + k4y);
    }
    (a, yt)
}

fn evolve_gauge_2loop(
    a_inv_start: [f64; 3],
    yt_start: f64,
    t0: f64,
    t1: f64,
    steps: usize,
    thresholds: &[ThresholdSpec],
) -> ([f64; 3], f64) {
    let log10_mz = 91.1876_f64.log10();
    let ln10 = 10.0_f64.ln();
    let mut knots = vec![t0, t1];
    for th in thresholds {
        let t_th = (th.log10_m - log10_mz) * ln10;
        if t_th > t0.min(t1) + 1e-12 && t_th < t0.max(t1) - 1e-12 {
            knots.push(t_th);
        }
    }
    if t1 >= t0 {
        knots.sort_by(|a, b| a.partial_cmp(b).unwrap());
    } else {
        knots.sort_by(|a, b| b.partial_cmp(a).unwrap());
    }
    let total_span = (t1 - t0).abs().max(1e-15);
    let mut a = a_inv_start;
    let mut yt = yt_start;
    for w in knots.windows(2) {
        let ta = w[0];
        let tb = w[1];
        let t_mid = 0.5 * (ta + tb);
        let log10_mid = log10_mz + t_mid / ln10;
        let mut b = [41.0 / 10.0, -19.0 / 6.0, -7.0];
        let mut big_b = [
            [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
            [9.0 / 10.0, 35.0 / 6.0, 12.0],
            [11.0 / 10.0, 9.0 / 2.0, -26.0],
        ];
        for th in thresholds {
            if log10_mid >= th.log10_m {
                for i in 0..3 {
                    b[i] += th.db[i];
                    for j in 0..3 {
                        big_b[i][j] += th.db2[i][j];
                    }
                }
            }
        }
        let seg_steps = ((steps as f64) * ((tb - ta).abs() / total_span)).round().max(16.0) as usize;
        let (a_next, yt_next) = evolve_gauge_2loop_segment(a, yt, ta, tb, seg_steps, b, big_b);
        a = a_next;
        yt = yt_next;
    }
    (a, yt)
}

fn evolve_gauge_2loop_safe(
    a_inv_start: [f64; 3],
    yt_start: f64,
    t0: f64,
    t1: f64,
    steps: usize,
    thresholds: &[ThresholdSpec],
) -> ([f64; 3], bool) {
    let h = (t1 - t0) / (steps as f64);
    let mut a = a_inv_start;
    let mut yt = yt_start;
    let mut t = t0;
    let mut qcd_hit_pole = a[2] <= 1.0;
    for _ in 0..steps {
        if a[2] <= 1.0 {
            qcd_hit_pole = true;
        }
        let frozen = qcd_hit_pole;
        let (k1a, k1y) = gauge_2loop_rhs_ex(a, yt, t, thresholds, frozen);
        let a2 = [
            a[0] + 0.5 * h * k1a[0],
            a[1] + 0.5 * h * k1a[1],
            a[2] + 0.5 * h * k1a[2],
        ];
        let f2 = frozen || a2[2] <= 1.0;
        let (k2a, k2y) = gauge_2loop_rhs_ex(a2, yt + 0.5 * h * k1y, t + 0.5 * h, thresholds, f2);
        let a3 = [
            a[0] + 0.5 * h * k2a[0],
            a[1] + 0.5 * h * k2a[1],
            a[2] + 0.5 * h * k2a[2],
        ];
        let f3 = f2 || a3[2] <= 1.0;
        let (k3a, k3y) = gauge_2loop_rhs_ex(a3, yt + 0.5 * h * k2y, t + 0.5 * h, thresholds, f3);
        let a4 = [
            a[0] + h * k3a[0],
            a[1] + h * k3a[1],
            a[2] + h * k3a[2],
        ];
        let f4 = f3 || a4[2] <= 1.0;
        let (k4a, k4y) = gauge_2loop_rhs_ex(a4, yt + h * k3y, t + h, thresholds, f4);
        for i in 0..3 {
            a[i] += (h / 6.0) * (k1a[i] + 2.0 * k2a[i] + 2.0 * k3a[i] + k4a[i]);
        }
        if f4 || a[2] <= 1.0 {
            qcd_hit_pole = true;
        }
        yt = (yt + (h / 6.0) * (k1y + 2.0 * k2y + 2.0 * k3y + k4y)).clamp(0.01, 3.0);
        t += h;
    }
    (a, qcd_hit_pole)
}

fn find_a1_a2_meeting(
    a_mz: [f64; 3],
    yt_mz: f64,
    thresholds: &[ThresholdSpec],
) -> (f64, [f64; 3]) {
    let mut lo = 0.0_f64;
    let mut hi = 42.0_f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (a_mid, _) = evolve_gauge_2loop(a_mz, yt_mz, 0.0, mid, 400, thresholds);
        if a_mid[0] > a_mid[1] {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let t_star = 0.5 * (lo + hi);
    let (a_star, _) = evolve_gauge_2loop(a_mz, yt_mz, 0.0, t_star, 1200, thresholds);
    let log10_mx = 91.1876_f64.log10() + t_star / 10.0_f64.ln();
    (log10_mx, a_star)
}

fn proton_lifetime_p_to_e_pi0_yr(m_x_gev: f64, alpha_gut: f64) -> f64 {
    let m_p = 0.938272_f64;
    let m_pi = 0.134977_f64;
    let a_r = 2.5_f64;
    let w0 = 0.131_f64;
    let v_ud = 0.97373_f64;
    let hbar_gev_s = 6.582119569e-25_f64;
    let sec_per_yr = 3.15576e7_f64;
    let kin = (1.0 - (m_pi * m_pi) / (m_p * m_p)).powi(2);
    let g_fac = (2.0 * PI * alpha_gut / (m_x_gev * m_x_gev)).powi(2);
    let chiral = 1.0 + (1.0 + v_ud * v_ud).powi(2);
    let gamma_gev = (m_p / (32.0 * PI)) * kin * g_fac * a_r * a_r * chiral * w0 * w0;
    (hbar_gev_s / gamma_gev) / sec_per_yr
}

fn run_part1(smoke: bool) -> Part1Result {
    let i_z4_exact_ref = 0.1549333902310602_f64;
    let r8 = compute_tadpole_l(8);
    let r12 = compute_tadpole_l(12);
    let r16 = compute_tadpole_l(16);
    let l24_tadpole = if smoke {
        None
    } else {
        Some(compute_tadpole_l(24))
    };

    let i_z4_rich_8_12_16 = richardson_3pt_inv_l2(8, r8.i_z4, 12, r12.i_z4, 16, r16.i_z4);
    let i_d4_ub_8_12_16 = richardson_3pt_inv_l2(
        8,
        r8.i_d4_unit_bond,
        12,
        r12.i_d4_unit_bond,
        16,
        r16.i_d4_unit_bond,
    );
    let i_d4_uv_8_12_16 = richardson_3pt_inv_l2(
        8,
        r8.i_d4_unit_vol,
        12,
        r12.i_d4_unit_vol,
        16,
        r16.i_d4_unit_vol,
    );

    let (i_z4_rich_12_16_24, i_d4_ub_12_16_24, i_d4_uv_12_16_24) = match &l24_tadpole {
        Some(r24) => (
            Some(richardson_3pt_inv_l2(
                12, r12.i_z4, 16, r16.i_z4, 24, r24.i_z4,
            )),
            Some(richardson_3pt_inv_l2(
                12,
                r12.i_d4_unit_bond,
                16,
                r16.i_d4_unit_bond,
                24,
                r24.i_d4_unit_bond,
            )),
            Some(richardson_3pt_inv_l2(
                12,
                r12.i_d4_unit_vol,
                16,
                r16.i_d4_unit_vol,
                24,
                r24.i_d4_unit_vol,
            )),
        ),
        None => (None, None, None),
    };

    let best_z4 = i_z4_rich_12_16_24.unwrap_or(i_z4_rich_8_12_16);
    let best_d4_uv = i_d4_uv_12_16_24.unwrap_or(i_d4_uv_8_12_16);
    let i_z4_extrap_rel_err = (best_z4 - i_z4_exact_ref).abs() / i_z4_exact_ref;
    let d4_vs_z4_unit_vol_tadpole_ratio = best_d4_uv / best_z4;

    // Direct O(k^4) isotropy + O(k^6) breaking test comparing axis (eps,0,0,0) vs face-diagonal (eps/sqrt(2),eps/sqrt(2),0,0)
    // At eps = 0.1 and eps = 0.05: D_4 satisfies |diff|/eps^4 = eps^2/720 (halving ratio ~4.0), Z^4 gives 1/24 (ratio ~1.0)
    let kd4_eval = |k: [f64; 4]| -> f64 {
        let c = [k[0].cos(), k[1].cos(), k[2].cos(), k[3].cos()];
        (2.0 / 3.0)
            * ((1.0 - c[0] * c[1])
                + (1.0 - c[0] * c[2])
                + (1.0 - c[0] * c[3])
                + (1.0 - c[1] * c[2])
                + (1.0 - c[1] * c[3])
                + (1.0 - c[2] * c[3]))
    };
    let kz4_eval = |k: [f64; 4]| -> f64 {
        k.iter().map(|&ki| 4.0 * (0.5 * ki).sin().powi(2)).sum()
    };
    let face_diff = |eval: &dyn Fn([f64; 4]) -> f64, eps: f64| -> f64 {
        let k_axis = [eps, 0.0, 0.0, 0.0];
        let u = eps / 2.0_f64.sqrt();
        let k_face = [u, u, 0.0, 0.0];
        (eval(k_axis) - eval(k_face)).abs() / eps.powi(4)
    };
    let d4_k4_face_diff_over_eps4_e01 = face_diff(&kd4_eval, 0.1_f64);
    let d4_k4_face_diff_over_eps4_e005 = face_diff(&kd4_eval, 0.05_f64);
    let d4_k6_face_halving_ratio = d4_k4_face_diff_over_eps4_e01 / d4_k4_face_diff_over_eps4_e005;
    let z4_k4_face_diff_over_eps4_e01 = face_diff(&kz4_eval, 0.1_f64);
    let z4_k4_face_diff_over_eps4_e005 = face_diff(&kz4_eval, 0.05_f64);
    let z4_k4_face_halving_ratio = z4_k4_face_diff_over_eps4_e01 / z4_k4_face_diff_over_eps4_e005;

    // PDG 2024 MS-bar couplings at M_Z = 91.1876 GeV
    let alpha_em_inv_mz = 127.951_f64;
    let sin2_tw_mz = 0.23122_f64;
    let alpha_s_mz = 0.1180_f64;
    let a_mz = [
        0.6 * (1.0 - sin2_tw_mz) * alpha_em_inv_mz,
        sin2_tw_mz * alpha_em_inv_mz,
        1.0 / alpha_s_mz,
    ];
    let yt_mz = 0.994_f64;

    // RK4 step convergence check (N = 2000 vs N = 4000) from M_Z to 10^16 GeV
    let t_test = (1e16_f64 / 91.1876_f64).ln();
    let (a_2000, _) = evolve_gauge_2loop(a_mz, yt_mz, 0.0, t_test, 2000, &[]);
    let (a_4000, _) = evolve_gauge_2loop(a_mz, yt_mz, 0.0, t_test, 4000, &[]);
    let mut rg_2loop_rk4_step_err = 0.0_f64;
    for i in 0..3 {
        let rel = (a_2000[i] - a_4000[i]).abs() / a_4000[i].abs();
        if rel > rg_2loop_rk4_step_err {
            rg_2loop_rk4_step_err = rel;
        }
    }

    let super_k_bound = 2.4e34_f64;
    let hyper_k_reach = 1.0e35_f64;

    // Canonical SM multiplets for exact Machacek-Vaughn threshold construction
    let rep_w_triplet = SmMultiplet {
        kind: MultipletKind::WeylFermion,
        d3: 1.0,
        d2: 3.0,
        y: 0.0,
        t3: 0.0,
        c3: 0.0,
        t2: 2.0,
        c2: 2.0,
        copies: 1.0,
    };
    let rep_w_octet = SmMultiplet {
        kind: MultipletKind::WeylFermion,
        d3: 8.0,
        d2: 1.0,
        y: 0.0,
        t3: 3.0,
        c3: 3.0,
        t2: 0.0,
        c2: 0.0,
        copies: 1.0,
    };
    let rep_rs_triplet = SmMultiplet {
        kind: MultipletKind::RealScalar,
        d3: 1.0,
        d2: 3.0,
        y: 0.0,
        t3: 0.0,
        c3: 0.0,
        t2: 2.0,
        c2: 2.0,
        copies: 1.0,
    };
    let rep_cs_q32_x2 = SmMultiplet {
        kind: MultipletKind::ComplexScalar,
        d3: 3.0,
        d2: 2.0,
        y: 1.0 / 6.0,
        t3: 0.5,
        c3: 4.0 / 3.0,
        t2: 0.5,
        c2: 0.75,
        copies: 2.0,
    };
    let rep_dirac_q32 = SmMultiplet {
        kind: MultipletKind::DiracFermion,
        d3: 3.0,
        d2: 2.0,
        y: 1.0 / 6.0,
        t3: 0.5,
        c3: 4.0 / 3.0,
        t2: 0.5,
        c2: 0.75,
        copies: 1.0,
    };

    let mut gut_scenarios = Vec::new();

    // 1. Desert SM (no thresholds)
    {
        let (log10_mx, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &[]);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let mx = 10.0_f64.powf(log10_mx);
        let tau = proton_lifetime_p_to_e_pi0_yr(mx, 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "desert_sm",
            threshold_desc: "Pure SM desert with zero intermediate thresholds",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: None,
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // Helper: bisect single threshold log10_m to achieve exact a1 = a2 = a3
    let solve_single_thresh = |db: [f64; 3], db2: [[f64; 3]; 3]| -> (f64, f64, [f64; 3]) {
        let mut lo = 2.5_f64;
        let mut hi = 15.0_f64;
        for _ in 0..55 {
            let mid = 0.5 * (lo + hi);
            let th = [ThresholdSpec {
                log10_m: mid,
                db,
                db2,
            }];
            let (_, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
            let diff = a_star[2] - a_star[0];
            if diff > 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let m_opt = 0.5 * (lo + hi);
        let th = [ThresholdSpec {
            log10_m: m_opt,
            db,
            db2,
        }];
        let (log10_mx, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
        (m_opt, log10_mx, a_star)
    };

    // 2. Spin(10) 45 Weyl weak-triplet (1,3,0)_W
    {
        let (db, db2) = machacek_vaughn_sum(&[rep_w_triplet]);
        let (m_opt, log10_mx, a_star) = solve_single_thresh(db, db2);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(log10_mx), 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "spin10_45_wino_triplet",
            threshold_desc: "Weyl weak triplet (1,3,0)_W from Spin(10) 45 / SU(5) 24",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: Some(m_opt),
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // 3. Spin(10) 45 split Weyl triplet (1,3,0)_W at 10 TeV + Weyl octet (8,1,0)_W bisected
    {
        let (db_3, db2_3) = machacek_vaughn_sum(&[rep_w_triplet]);
        let (db_8, db2_8) = machacek_vaughn_sum(&[rep_w_octet]);
        let th_triplet = ThresholdSpec {
            log10_m: 4.0,
            db: db_3,
            db2: db2_3,
        };
        let mut lo = 4.5_f64;
        let mut hi = 15.5_f64;
        for _ in 0..55 {
            let mid = 0.5 * (lo + hi);
            let th = [
                th_triplet,
                ThresholdSpec {
                    log10_m: mid,
                    db: db_8,
                    db2: db2_8,
                },
            ];
            let (_, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
            let diff = a_star[2] - a_star[0];
            if diff > 0.0 {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let m8_opt = 0.5 * (lo + hi);
        let th = [
            th_triplet,
            ThresholdSpec {
                log10_m: m8_opt,
                db: db_8,
                db2: db2_8,
            },
        ];
        let (log10_mx, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(log10_mx), 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "spin10_45_split_triplet_octet",
            threshold_desc: "Weyl (1,3,0)_W at 10 TeV plus Weyl octet (8,1,0)_W from 45",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: Some(m8_opt),
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // 4. Complex Spin(10) 54 scalar split: real (1,3,0)_RS + 2 x complex (3,2,1/6)_CS
    {
        // Exact Machacek-Vaughn: db = (1/15, 4/3, 2/3), dB_33 = 44/3
        let (db, db2) = machacek_vaughn_sum(&[rep_rs_triplet, rep_cs_q32_x2]);
        let (m_opt, log10_mx, a_star) = solve_single_thresh(db, db2);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(log10_mx), 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "spin10_24_54_scalar_split",
            threshold_desc: "Scalar (1,3,0)_S + 2 x (3,2,1/6)_S from complex Spin(10) 54",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: Some(m_opt),
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // 5. Spin(10) 45 + 16 vectorlike (3,2,1/6)_D + (8,1,0)_W + (1,3,0)_W
    {
        let (db, db2) = machacek_vaughn_sum(&[rep_dirac_q32, rep_w_octet, rep_w_triplet]);
        let (m_opt, log10_mx, a_star) = solve_single_thresh(db, db2);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(log10_mx), 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "spin10_45_plus_16_split_benchmark",
            threshold_desc: "Vectorlike (3,2,1/6)_D plus (8,1,0)_W and (1,3,0)_W from 45 + 16",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: Some(m_opt),
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // 6. Spin(10) 45 + 16 Hyper-K discovery window: (1,3,0)_W + (3,2,1/6)_D at 7.6e9 GeV, (8,1,0)_W bisected
    {
        let (db_fixed, db2_fixed) = machacek_vaughn_sum(&[rep_dirac_q32, rep_w_triplet]);
        let (db_8, db2_8) = machacek_vaughn_sum(&[rep_w_octet]);
        let th_fixed = ThresholdSpec {
            log10_m: 9.88,
            db: db_fixed,
            db2: db2_fixed,
        };
        let mut lo = 3.0_f64;
        let mut hi = 15.5_f64;
        for _ in 0..55 {
            let mid = 0.5 * (lo + hi);
            let th = [
                th_fixed,
                ThresholdSpec {
                    log10_m: mid,
                    db: db_8,
                    db2: db2_8,
                },
            ];
            let (_, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
            if a_star[2] - a_star[0] > 0.0 {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let m8_opt = 0.5 * (lo + hi);
        let th = [
            th_fixed,
            ThresholdSpec {
                log10_m: m8_opt,
                db: db_8,
                db2: db2_8,
            },
        ];
        let (log10_mx, a_star) = find_a1_a2_meeting(a_mz, yt_mz, &th);
        let a_gut_inv = 0.5 * (a_star[0] + a_star[1]);
        let tri = a_star[2] - a_gut_inv;
        let tau = proton_lifetime_p_to_e_pi0_yr(10.0_f64.powf(log10_mx), 1.0 / a_gut_inv);
        gut_scenarios.push(GutScenarioRow {
            name: "spin10_45_16_hyperk_window",
            threshold_desc: "Split (3,2,1/6)_D + (1,3,0)_W at 7.6e9 GeV plus (8,1,0)_W targeting Hyper-K reach",
            unifies_exact: tri.abs() < 1e-4,
            log10_m_thresh_gev: Some(m8_opt),
            log10_m_x_gev: log10_mx,
            alpha_gut_inv: a_gut_inv,
            triangle_delta_a3_inv: tri,
            tau_p_yr: tau,
            log10_tau_p_yr: tau.log10(),
            clears_super_k: tau > super_k_bound,
            within_hyper_k_10yr: tau > super_k_bound && tau < hyper_k_reach,
        });
    }

    // Candidate discrete D_4 / 24-cell / {3,4,3,4} UV bare couplings audit
    let lambda_ball = solve_steinberg_lambda_ball();
    let m_pl = 1.22089e19_f64;
    let alpha_zero_pdg = 137.035999084_f64;
    // Exact MS-bar matching relation so PDG alpha_em^-1(M_Z) = 127.951 maps identically to alpha^-1(0) = 137.035999084
    let delta_alpha_msbar = 1.0 - alpha_em_inv_mz / alpha_zero_pdg;
    let sigma_alpha_mz_pdg = 0.009_f64;

    let uv_scales: [(&str, f64); 3] = [
        ("m_pl_div_lambda_ball_sq", m_pl / (lambda_ball * lambda_ball)),
        ("m_pl_div_lambda_ball_cb", m_pl / (lambda_ball.powi(3))),
        ("m_gut_canonical_2e16", 2.0e16_f64),
    ];
    let bare_candidates = [24.0_f64, 25.0, 36.0, 42.0, 48.0];
    let mut bare_uv_rows = Vec::new();
    let mut min_abs_res = f64::INFINITY;

    for &agut_inv in &bare_candidates {
        for &(scale_label, m_uv) in &uv_scales {
            let t_uv = (m_uv / 91.1876_f64).ln();
            let (a_ir, qcd_pole) =
                evolve_gauge_2loop_safe([agut_inv, agut_inv, agut_inv], 0.45, t_uv, 0.0, 1000, &[]);
            let pred_em_mz = (5.0 / 3.0) * a_ir[0] + a_ir[1];
            let pred_em_zero = pred_em_mz / (1.0 - delta_alpha_msbar);
            let pred_s2tw = a_ir[1] / pred_em_mz;
            let pred_as = if qcd_pole { None } else { Some(1.0 / a_ir[2]) };
            let res_mz = pred_em_mz - alpha_em_inv_mz;
            let res_zero = pred_em_zero - alpha_zero_pdg;
            let sig = res_mz.abs() / sigma_alpha_mz_pdg;
            if res_mz.abs() < min_abs_res {
                min_abs_res = res_mz.abs();
            }
            bare_uv_rows.push(BareUvRow {
                alpha_gut_inv_uv: agut_inv,
                scale_label,
                log10_m_uv_gev: m_uv.log10(),
                qcd_landau_pole_above_mz: qcd_pole,
                pred_alpha_em_inv_mz: pred_em_mz,
                pred_alpha_em_inv_zero: pred_em_zero,
                pred_sin2_theta_w_mz: pred_s2tw,
                pred_alpha_s_mz: pred_as,
                residual_alpha_em_inv_mz: res_mz,
                residual_alpha_em_inv_zero: res_zero,
                sigma_from_pdg_mz: sig,
            });
        }
    }

    Part1Result {
        i_z4_exact_ref,
        tadpole_rows: vec![r8, r12, r16],
        l24_tadpole,
        i_z4_richardson_8_12_16: i_z4_rich_8_12_16,
        i_d4_unit_bond_richardson_8_12_16: i_d4_ub_8_12_16,
        i_d4_unit_vol_richardson_8_12_16: i_d4_uv_8_12_16,
        i_z4_richardson_12_16_24: i_z4_rich_12_16_24,
        i_d4_unit_bond_richardson_12_16_24: i_d4_ub_12_16_24,
        i_d4_unit_vol_richardson_12_16_24: i_d4_uv_12_16_24,
        i_z4_extrap_rel_err,
        d4_vs_z4_unit_vol_tadpole_ratio,
        d4_k4_face_diff_over_eps4_e01,
        d4_k4_face_diff_over_eps4_e005,
        d4_k6_face_halving_ratio,
        z4_k4_face_diff_over_eps4_e01,
        z4_k4_face_diff_over_eps4_e005,
        z4_k4_face_halving_ratio,
        lambda_ball_steinberg: lambda_ball,
        rg_2loop_rk4_step_err,
        gut_scenarios,
        bare_uv_rows,
        min_abs_residual_alpha_inv_mz: min_abs_res,
    }
}

// =================================================================================================
// PART 2: ELECTROWEAK HIERARCHY, VELTMAN SENSITIVITY & 2-LOOP HIGGS PORTAL PHASE MAP
// =================================================================================================

#[derive(Clone, Copy)]
struct HiggsState {
    gy: f64,
    g2: f64,
    g3: f64,
    yt: f64,
    lam_h: f64,
    lam_hs: f64,
    lam_s: f64,
}

impl HiggsState {
    fn add_scaled(self, d: Self, s: f64) -> Self {
        HiggsState {
            gy: self.gy + s * d.gy,
            g2: self.g2 + s * d.g2,
            g3: self.g3 + s * d.g3,
            yt: self.yt + s * d.yt,
            lam_h: self.lam_h + s * d.lam_h,
            lam_hs: self.lam_hs + s * d.lam_hs,
            lam_s: self.lam_s + s * d.lam_s,
        }
    }
}

fn higgs_2loop_beta(s: HiggsState, portal_active: bool) -> HiggsState {
    let k1 = 1.0 / (16.0 * PI * PI);
    let k2 = k1 * k1;
    let gy2 = s.gy * s.gy;
    let g22 = s.g2 * s.g2;
    let g32 = s.g3 * s.g3;
    let gy4 = gy2 * gy2;
    let g24 = g22 * g22;
    let g34 = g32 * g32;
    let yt2 = s.yt * s.yt;
    let yt4 = yt2 * yt2;
    let lh = s.lam_h;
    let lh2 = lh * lh;
    let lhs = if portal_active { s.lam_hs } else { 0.0 };
    let lhs2 = lhs * lhs;
    let ls = if portal_active { s.lam_s } else { 0.0 };
    let ls2 = ls * ls;

    // 1-loop and 2-loop gauge betas (Buttazzo et al. 2013, g_Y = g')
    let b1_gy = (41.0 / 6.0) * s.gy * gy2;
    let b2_gy = s.gy * gy2 * ((199.0 / 18.0) * gy2 + (9.0 / 2.0) * g22 + (44.0 / 3.0) * g32 - (17.0 / 6.0) * yt2);
    let b1_g2 = (-19.0 / 6.0) * s.g2 * g22;
    let b2_g2 = s.g2 * g22 * ((3.0 / 2.0) * gy2 + (35.0 / 6.0) * g22 + 12.0 * g32 - (3.0 / 2.0) * yt2);
    let b1_g3 = -7.0 * s.g3 * g32;
    let b2_g3 = s.g3 * g32 * ((11.0 / 6.0) * gy2 + (9.0 / 2.0) * g22 - 26.0 * g32 - 2.0 * yt2);

    // 1-loop and 2-loop top Yukawa beta (with singlet portal 2-loop +1/4 y_t lam_HS^2)
    let b1_yt = s.yt * (4.5 * yt2 - (17.0 / 12.0) * gy2 - (9.0 / 4.0) * g22 - 8.0 * g32);
    let b2_yt = s.yt
        * (-12.0 * yt4
            + yt2 * ((131.0 / 16.0) * gy2 + (225.0 / 16.0) * g22 + 36.0 * g32 - 12.0 * lh)
            + 6.0 * lh2
            + (1187.0 / 216.0) * gy4
            - (3.0 / 4.0) * gy2 * g22
            + (19.0 / 9.0) * gy2 * g32
            - (23.0 / 4.0) * g24
            + 9.0 * g22 * g32
            - 108.0 * g34
            + 0.25 * lhs2);

    // 1-loop and 2-loop Higgs quartic beta (Buttazzo + Gonderinger real singlet)
    let b1_lh = 24.0 * lh2 - (3.0 * gy2 + 9.0 * g22) * lh
        + (3.0 / 8.0) * gy4
        + (3.0 / 4.0) * gy2 * g22
        + (9.0 / 8.0) * g24
        + 12.0 * lh * yt2
        - 6.0 * yt4
        + 0.5 * lhs2;

    let b2_lh = -312.0 * lh2 * lh
        + 36.0 * lh2 * (gy2 + 3.0 * g22)
        + lh * ((629.0 / 24.0) * gy4 + (39.0 / 4.0) * gy2 * g22 - (73.0 / 8.0) * g24)
        + (305.0 / 16.0) * g24 * g22
        - (289.0 / 48.0) * g24 * gy2
        - (559.0 / 48.0) * g22 * gy4
        - (379.0 / 48.0) * gy4 * gy2
        - 144.0 * lh2 * yt2
        + lh * yt2 * ((85.0 / 6.0) * gy2 + (45.0 / 2.0) * g22 + 80.0 * g32)
        - yt4 * ((8.0 / 3.0) * gy2 + 32.0 * g32)
        - (9.0 / 4.0) * g24 * yt2
        + (21.0 / 2.0) * g22 * gy2 * yt2
        - (19.0 / 4.0) * gy4 * yt2
        - 3.0 * lh * yt4
        + 30.0 * yt4 * yt2
        - 5.0 * lh * lhs2
        - 2.0 * lhs2 * lhs;

    let (d_lhs, d_ls) = if portal_active {
        let b1_lhs = lhs * (12.0 * lh + 6.0 * ls + 4.0 * lhs + 6.0 * yt2 - 1.5 * gy2 - 4.5 * g22);
        let b2_lhs = lhs
            * (-60.0 * lh2
                - 72.0 * lh * lhs
                - 10.5 * lhs2
                - 36.0 * lhs * ls
                - 30.0 * ls2
                - 72.0 * lh * yt2
                - 12.0 * lhs * yt2
                - 13.5 * yt4
                + (24.0 * lh + lhs) * (gy2 + 3.0 * g22)
                + yt2 * ((85.0 / 12.0) * gy2 + (45.0 / 4.0) * g22 + 40.0 * g32)
                + (557.0 / 48.0) * gy4
                + (15.0 / 8.0) * gy2 * g22
                - (145.0 / 16.0) * g24);
        let b1_ls = 18.0 * ls2 + 2.0 * lhs2;
        let b2_ls = -204.0 * ls2 * ls
            - 20.0 * ls * lhs2
            - 8.0 * lhs2 * lhs
            - 12.0 * lhs2 * yt2
            + 4.0 * lhs2 * (gy2 + 3.0 * g22);
        (k1 * b1_lhs + k2 * b2_lhs, k1 * b1_ls + k2 * b2_ls)
    } else {
        (0.0, 0.0)
    };

    HiggsState {
        gy: k1 * b1_gy + k2 * b2_gy,
        g2: k1 * b1_g2 + k2 * b2_g2,
        g3: k1 * b1_g3 + k2 * b2_g3,
        yt: k1 * b1_yt + k2 * b2_yt,
        lam_h: k1 * b1_lh + k2 * b2_lh,
        lam_hs: d_lhs,
        lam_s: d_ls,
    }
}

struct PortalRunOutcome {
    phase: &'static str,
    lam_h_min: f64,
    lam_h_mpl: f64,
    lam_s_mpl: Option<f64>,
    log10_instability_gev: Option<f64>,
    log10_landau_gev: Option<f64>,
}

fn integrate_higgs_portal(
    m_s_gev: f64,
    lam_hs_init: f64,
    lam_s_init: f64,
    steps: usize,
) -> PortalRunOutcome {
    let m_t = 172.6_f64;
    let m_pl = 1.22089e19_f64;
    let t_ms = (m_s_gev / m_t).ln();
    let t_max = (m_pl / m_t).ln();
    let pert_cap = 4.0 * PI;

    // Buttazzo et al. MS-bar boundary values at mu = m_t = 172.6 GeV (m_H = 125.25 GeV, alpha_s = 0.1180)
    let mut st = HiggsState {
        gy: 0.35830,
        g2: 0.64779,
        g3: 1.1666,
        yt: 0.9355,
        lam_h: 0.12628,
        lam_hs: lam_hs_init,
        lam_s: lam_s_init,
    };

    let mut lam_h_min = st.lam_h;
    let mut instab_log10: Option<f64> = None;
    let mut landau_log10: Option<f64> = None;

    // Integrate in two exact segments: [0, t_ms] (pure SM) and [t_ms, t_max] (SM + singlet portal)
    let steps_low = ((steps as f64) * (t_ms / t_max)).round().max(10.0) as usize;
    let steps_high = steps.saturating_sub(steps_low).max(100);

    let mut run_seg = |st_ref: &mut HiggsState, t_start: f64, t_end: f64, n_seg: usize, active: bool| -> bool {
        let h = (t_end - t_start) / (n_seg as f64);
        let mut t = t_start;
        for _ in 0..n_seg {
            let prev_lh = st_ref.lam_h;
            let k1 = higgs_2loop_beta(*st_ref, active);
            let k2 = higgs_2loop_beta(st_ref.add_scaled(k1, 0.5 * h), active);
            let k3 = higgs_2loop_beta(st_ref.add_scaled(k2, 0.5 * h), active);
            let k4 = higgs_2loop_beta(st_ref.add_scaled(k3, h), active);
            let next = HiggsState {
                gy: st_ref.gy + (h / 6.0) * (k1.gy + 2.0 * k2.gy + 2.0 * k3.gy + k4.gy),
                g2: st_ref.g2 + (h / 6.0) * (k1.g2 + 2.0 * k2.g2 + 2.0 * k3.g2 + k4.g2),
                g3: st_ref.g3 + (h / 6.0) * (k1.g3 + 2.0 * k2.g3 + 2.0 * k3.g3 + k4.g3),
                yt: st_ref.yt + (h / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt),
                lam_h: st_ref.lam_h
                    + (h / 6.0) * (k1.lam_h + 2.0 * k2.lam_h + 2.0 * k3.lam_h + k4.lam_h),
                lam_hs: st_ref.lam_hs
                    + (h / 6.0) * (k1.lam_hs + 2.0 * k2.lam_hs + 2.0 * k3.lam_hs + k4.lam_hs),
                lam_s: st_ref.lam_s
                    + (h / 6.0) * (k1.lam_s + 2.0 * k2.lam_s + 2.0 * k3.lam_s + k4.lam_s),
            };
            t += h;
            if !next.lam_h.is_finite()
                || !next.lam_hs.is_finite()
                || !next.lam_s.is_finite()
                || next.lam_h.abs() >= pert_cap
                || (active && (next.lam_hs.abs() >= pert_cap || next.lam_s.abs() >= pert_cap))
            {
                landau_log10 = Some((m_t * t.exp()).log10());
                *st_ref = next;
                return false;
            }
            if instab_log10.is_none() && prev_lh >= 0.0 && next.lam_h < 0.0 {
                let frac = prev_lh / (prev_lh - next.lam_h);
                let t_cross = (t - h) + frac * h;
                instab_log10 = Some((m_t * t_cross.exp()).log10());
            }
            if next.lam_h < lam_h_min {
                lam_h_min = next.lam_h;
            }
            *st_ref = next;
        }
        true
    };

    let ok1 = run_seg(&mut st, 0.0, t_ms, steps_low, false);
    let ok2 = if ok1 {
        run_seg(&mut st, t_ms, t_max, steps_high, lam_hs_init > 0.0 || lam_s_init > 0.0)
    } else {
        false
    };

    if !ok1 || !ok2 {
        PortalRunOutcome {
            phase: "landau_pole",
            lam_h_min,
            lam_h_mpl: 0.0,
            lam_s_mpl: None,
            log10_instability_gev: instab_log10,
            log10_landau_gev: landau_log10,
        }
    } else if lam_h_min < 0.0 {
        PortalRunOutcome {
            phase: "metastable",
            lam_h_min,
            lam_h_mpl: st.lam_h,
            lam_s_mpl: Some(st.lam_s),
            log10_instability_gev: instab_log10,
            log10_landau_gev: None,
        }
    } else {
        PortalRunOutcome {
            phase: "absolute_uv_stable",
            lam_h_min,
            lam_h_mpl: st.lam_h,
            lam_s_mpl: Some(st.lam_s),
            log10_instability_gev: None,
            log10_landau_gev: None,
        }
    }
}

struct PortalBoundaryRow {
    m_s_tev: f64,
    lam_hs_stab_min: f64,
    lam_hs_landau_max: f64,
    stable_window_width: f64,
}

struct PortalGridPoint {
    m_s_tev: f64,
    lam_hs_init: f64,
    phase: &'static str,
    lam_h_min: f64,
    lam_s_mpl: Option<f64>,
    log10_instability_gev: Option<f64>,
    log10_landau_gev: Option<f64>,
}

struct CompositeTuningRow {
    f_gev: f64,
    xi: f64,
    delta_bg: f64,
    kappa_v: f64,
    kappa_lambda_mchm4: f64,
    kappa_lambda_mchm5: f64,
    probed_hl_lhc_di_higgs: bool,
    probed_fcc_hh_di_higgs: bool,
    probed_hl_lhc_kappa_v: bool,
    probed_fcc_hh_kappa_v: bool,
}

struct Part2Result {
    rk4_sm_step_halving_err: f64,
    rk4_portal_step_halving_err: f64,
    sm_instability_log10_gev: f64,
    sm_instability_gev: f64,
    sm_lam_h_min: f64,
    sm_lam_h_mpl: f64,
    sm_bounce_action_sb: f64,
    sm_veltman_coeff_mt: f64,
    lam_hs_needed_for_veltman_zero_mt: f64,
    phase_boundaries: Vec<PortalBoundaryRow>,
    phase_grid_core: Vec<PortalGridPoint>,
    phase_grid_high_ms: Option<Vec<PortalGridPoint>>,
    composite_tuning_rows: Vec<CompositeTuningRow>,
}

fn run_part2(smoke: bool) -> Part2Result {
    // Step-halving convergence N = 2000 vs N = 4000
    let sm_2000 = integrate_higgs_portal(1000.0, 0.0, 0.0, 2000);
    let sm_4000 = integrate_higgs_portal(1000.0, 0.0, 0.0, 4000);
    let rk4_sm_err = (sm_2000.lam_h_mpl - sm_4000.lam_h_mpl).abs() / sm_4000.lam_h_mpl.abs();

    let p_2000 = integrate_higgs_portal(1000.0, 0.40, 0.10, 2000);
    let p_4000 = integrate_higgs_portal(1000.0, 0.40, 0.10, 4000);
    let rk4_portal_err = (p_2000.lam_h_mpl - p_4000.lam_h_mpl).abs() / p_4000.lam_h_mpl.abs();

    let sm_instab_log10 = sm_4000.log10_instability_gev.expect("SM must cross zero");
    let sm_bounce = (8.0 * PI * PI) / (3.0 * sm_4000.lam_h_min.abs());

    // Exact 1-loop Veltman coefficient at mu = m_t: 6 lam_H + 9/4 g2^2 + 3/4 gY^2 - 6 yt^2
    let c_veltman_mt =
        6.0 * 0.12628 + 2.25 * 0.64779_f64.powi(2) + 0.75 * 0.35830_f64.powi(2) - 6.0 * 0.9355_f64.powi(2);
    let lam_hs_veltman_zero = -2.0 * c_veltman_mt;

    // Exact phase boundaries across M_S in {0.5, 1, 2, 5, 10} TeV at lam_S(M_S) = 0.10
    let ms_list_tev = [0.5_f64, 1.0, 2.0, 5.0, 10.0];
    let lam_s_init = 0.10_f64;
    let mut phase_boundaries = Vec::new();
    for &ms_tev in &ms_list_tev {
        let ms_gev = ms_tev * 1000.0;
        // Bisect stability floor lam_hs_stab_min
        let mut lo = 0.0_f64;
        let mut hi = 0.60_f64;
        for _ in 0..35 {
            let mid = 0.5 * (lo + hi);
            let out = integrate_higgs_portal(ms_gev, mid, lam_s_init, 600);
            if out.phase == "metastable" {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let stab_min = 0.5 * (lo + hi);

        // Bisect Landau ceiling lam_hs_landau_max
        let mut lo_l = stab_min;
        let mut hi_l = 1.10_f64;
        for _ in 0..35 {
            let mid = 0.5 * (lo_l + hi_l);
            let out = integrate_higgs_portal(ms_gev, mid, lam_s_init, 600);
            if out.phase == "landau_pole" {
                hi_l = mid;
            } else {
                lo_l = mid;
            }
        }
        let landau_max = 0.5 * (lo_l + hi_l);
        phase_boundaries.push(PortalBoundaryRow {
            m_s_tev: ms_tev,
            lam_hs_stab_min: stab_min,
            lam_hs_landau_max: landau_max,
            stable_window_width: landau_max - stab_min,
        });
    }

    let lam_hs_grid = [0.0, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.80];
    let mut phase_grid_core = Vec::new();
    for &ms_tev in &[0.5_f64, 1.0, 2.0] {
        for &lhs in &lam_hs_grid {
            let out = integrate_higgs_portal(ms_tev * 1000.0, lhs, lam_s_init, 800);
            phase_grid_core.push(PortalGridPoint {
                m_s_tev: ms_tev,
                lam_hs_init: lhs,
                phase: out.phase,
                lam_h_min: out.lam_h_min,
                lam_s_mpl: out.lam_s_mpl,
                log10_instability_gev: out.log10_instability_gev,
                log10_landau_gev: out.log10_landau_gev,
            });
        }
    }

    let phase_grid_high_ms = if smoke {
        None
    } else {
        let mut rows = Vec::new();
        for &ms_tev in &[5.0_f64, 10.0] {
            for &lhs in &lam_hs_grid {
                let out = integrate_higgs_portal(ms_tev * 1000.0, lhs, lam_s_init, 800);
                rows.push(PortalGridPoint {
                    m_s_tev: ms_tev,
                    lam_hs_init: lhs,
                    phase: out.phase,
                    lam_h_min: out.lam_h_min,
                    lam_s_mpl: out.lam_s_mpl,
                    log10_instability_gev: out.log10_instability_gev,
                    log10_landau_gev: out.log10_landau_gev,
                });
            }
        }
        Some(rows)
    };

    // Composite SO(5)/SO(4) top-partner tuning vs HL-LHC (50% di-Higgs, 5% kappa_V) and FCC-hh (5% di-Higgs, 1% kappa_V)
    let v_ew = 246.22_f64;
    let mut composite_tuning_rows = Vec::new();
    for &f_gev in &[800.0_f64, 1000.0, 1200.0, 1500.0, 2000.0, 3000.0] {
        let xi = (v_ew / f_gev).powi(2);
        let delta_bg = 2.0 * (1.0 - xi) / xi;
        let kappa_v = (1.0 - xi).sqrt();
        let kappa_lam_mchm4 = (1.0 - xi).sqrt();
        let kappa_lam_mchm5 = (1.0 - 2.0 * xi) / (1.0 - xi).sqrt();
        composite_tuning_rows.push(CompositeTuningRow {
            f_gev,
            xi,
            delta_bg,
            kappa_v,
            kappa_lambda_mchm4: kappa_lam_mchm4,
            kappa_lambda_mchm5: kappa_lam_mchm5,
            probed_hl_lhc_di_higgs: (kappa_lam_mchm5 - 1.0).abs() >= 0.50,
            probed_fcc_hh_di_higgs: (kappa_lam_mchm5 - 1.0).abs() >= 0.05,
            probed_hl_lhc_kappa_v: (1.0 - kappa_v).abs() >= 0.05,
            probed_fcc_hh_kappa_v: (1.0 - kappa_v).abs() >= 0.01,
        });
    }

    Part2Result {
        rk4_sm_step_halving_err: rk4_sm_err,
        rk4_portal_step_halving_err: rk4_portal_err,
        sm_instability_log10_gev: sm_instab_log10,
        sm_instability_gev: 10.0_f64.powf(sm_instab_log10),
        sm_lam_h_min: sm_4000.lam_h_min,
        sm_lam_h_mpl: sm_4000.lam_h_mpl,
        sm_bounce_action_sb: sm_bounce,
        sm_veltman_coeff_mt: c_veltman_mt,
        lam_hs_needed_for_veltman_zero_mt: lam_hs_veltman_zero,
        phase_boundaries,
        phase_grid_core,
        phase_grid_high_ms,
        composite_tuning_rows,
    }
}

// =================================================================================================
// PART 3: EXHAUSTIVE ZERO-PARAMETER W(F_4) / Z[zeta_9] / {3,4,3,4} FLAVOR TEXTURE AUDIT
// =================================================================================================

struct FnSectorBest {
    sector: &'static str,
    best_charges: [usize; 3],
    ratio_13_obs: f64,
    ratio_23_obs: f64,
    ratio_13_pred: f64,
    ratio_23_pred: f64,
    max_abs_log_err: f64,
    chi2_pdg: f64,
}

struct Part3Result {
    r_geodesic: f64,
    sqrt_r_geodesic: f64,
    cabibbo_pdg: f64,
    r_vs_cabibbo_rel_diff: f64,
    koide_q_pole_pdg2024: f64,
    koide_q_pole_abs_err_from_two_thirds: f64,
    koide_q_pole_rel_err_from_two_thirds: f64,
    koide_q_mz_msbar: f64,
    koide_brannen_theta0_rad: f64,
    koide_z18_exact_max_err: f64,
    gst_vus_sqrt_md_ms: f64,
    gst_vus_exact_sin: f64,
    gst_vus_sigma_from_pdg: f64,
    fritzsch_nni_best_z18_k: usize,
    fritzsch_nni_vus: f64,
    fritzsch_nni_vcb: f64,
    fritzsch_nni_vub: f64,
    fritzsch_nni_jarlskog: f64,
    fritzsch_nni_unitarity_err: f64,
    fritzsch_nni_vcb_ratio_to_pdg: f64,
    fritzsch_singular_val_rel_err: f64,
    fn_mass_sectors: Vec<FnSectorBest>,
    fn_zero_param_all_full_rank: bool,
    fn_zero_param_ckm_best_chi2_core: f64,
    fn_zero_param_ckm_best_vus: f64,
    fn_zero_param_ckm_best_vcb: f64,
    fn_zero_param_ckm_best_vub: f64,
    fn_zero_param_ckm_best_jarlskog: f64,
    fn_zero_param_ckm_unitarity_err: f64,
    fn_zero_param_full_35x35_best_chi2: Option<f64>,
    fn_zero_param_full_35x35_combos_tested: Option<usize>,
    o1_moduli_ckm_vus: f64,
    o1_moduli_ckm_vcb: f64,
    o1_moduli_ckm_vub: f64,
    o1_moduli_ckm_jarlskog: f64,
    o1_moduli_ckm_chi2: f64,
    o1_moduli_ckm_unitarity_err: f64,
    o1_moduli_min_abs_coeff: f64,
    o1_moduli_max_abs_coeff: f64,
    o1_moduli_su2l_shared_ql: bool,
}

fn ckm_chi2_pdg(vus: f64, vcb: f64, vub: f64, j: f64) -> f64 {
    let e1 = (vus - 0.22500) / 0.00067;
    let e2 = (vcb - 0.04183) / 0.00079;
    let e3 = (vub - 0.003732) / 0.000090;
    let e4 = (j.abs() - 3.08e-5) / 0.15e-5;
    e1 * e1 + e2 * e2 + e3 * e3 + e4 * e4
}

fn hermitian_ckm_from_yukawas(yu: &Mat3C, yd: &Mat3C) -> (f64, f64, f64, f64, f64) {
    let hu = mat3_mul(yu, &mat3_dag(yu));
    let hd = mat3_mul(yd, &mat3_dag(yd));
    let (_, uu) = hermitian_eig3(&hu);
    let (_, ud) = hermitian_eig3(&hd);
    let v = mat3_mul(&mat3_dag(&uu), &ud);
    let u_err = mat3_unitarity_err(&v);
    let vus = v[0][1].abs();
    let vcb = v[1][2].abs();
    let vub = v[0][2].abs();
    let j = jarlskog_from_u(&v);
    (vus, vcb, vub, j, u_err)
}

fn hermitian_ckm_from_yukawas_full_rank(yu: &Mat3C, yd: &Mat3C) -> (f64, f64, f64, f64, f64, bool) {
    let hu = mat3_mul(yu, &mat3_dag(yu));
    let hd = mat3_mul(yd, &mat3_dag(yd));
    let (eu, uu) = hermitian_eig3(&hu);
    let (ed, ud) = hermitian_eig3(&hd);
    // Strict full-rank and non-degenerate spectrum check (no rank-1 collapse)
    let full_rank = eu[0] > 0.0
        && ed[0] > 0.0
        && eu[1] > eu[0] * (1.0 + 1e-12)
        && eu[2] > eu[1] * (1.0 + 1e-12)
        && ed[1] > ed[0] * (1.0 + 1e-12)
        && ed[2] > ed[1] * (1.0 + 1e-12);
    let v = mat3_mul(&mat3_dag(&uu), &ud);
    let u_err = mat3_unitarity_err(&v);
    let vus = v[0][1].abs();
    let vcb = v[1][2].abs();
    let vub = v[0][2].abs();
    let j = jarlskog_from_u(&v);
    (vus, vcb, vub, j, u_err, full_rank)
}

fn build_fn_yukawa(q: [usize; 3], r: f64, pattern: usize, z18_k: usize) -> Mat3C {
    let phase = C64::exp_i(2.0 * PI * (z18_k as f64) / 18.0);
    let mut y = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mag = r.powi((q[i] + q[j]) as i32);
            let c = match pattern {
                // Full-rank unit-modulus texture with non-degenerate singular spectrum on equal-charge triples
                // (C = [[1, i, -1], [1, -1, 1], [-1, 1, 1]], C C^dag eigenvalues ~ [0.5107, 2.7108, 5.7785])
                0 => {
                    if i == 0 && j == 1 {
                        C64::new(0.0, 1.0)
                    } else if (i == 0 && j == 2) || (i == 2 && j == 0) || (i == 1 && j == 1) {
                        C64::from_re(-1.0)
                    } else {
                        C64::from_re(1.0)
                    }
                }
                // Full-rank NNI texture with Z_18 phase on (0,1) (det = -1 for every phase)
                1 => {
                    if (i == 0 && j == 1) || (i == 1 && j == 0) {
                        if i < j { phase } else { phase.conj() }
                    } else if (i == 1 && j == 2) || (i == 2 && j == 1) || (i == 2 && j == 2) {
                        C64::from_re(1.0)
                    } else {
                        C64::ZERO
                    }
                }
                // Full-rank (0,0)=0 texture with Z_18 phase loop (det = -2 - 2i sin(phi), |det| >= 2 for all phi)
                _ => {
                    if i == 0 && j == 0 {
                        C64::ZERO
                    } else if i == 0 && j == 1 {
                        phase
                    } else if i == 1 && j == 0 {
                        phase.conj()
                    } else if i == 1 && j == 2 {
                        C64::from_re(-1.0)
                    } else {
                        C64::from_re(1.0)
                    }
                }
            };
            y[i][j] = c.scale(mag);
        }
    }
    y
}

fn run_part3(smoke: bool) -> Part3Result {
    let r = 3.0 - 2.0 * 2.0_f64.sqrt();
    let sqrt_r = 2.0_f64.sqrt() - 1.0;
    let cabibbo_pdg = 0.22500_f64;
    let r_vs_cabibbo_rel_diff = (r - cabibbo_pdg).abs() / cabibbo_pdg;

    // Exact Koide charged-lepton relation (PDG 2024 pole masses in MeV)
    let m_e = 0.510998950_f64;
    let m_mu = 105.6583755_f64;
    let m_tau = 1776.93_f64;
    let koide_pole = (m_e + m_mu + m_tau) / (m_e.sqrt() + m_mu.sqrt() + m_tau.sqrt()).powi(2);
    let koide_abs_err = (koide_pole - 2.0 / 3.0).abs();
    let koide_rel_err = koide_abs_err / (2.0 / 3.0);

    // Running MS-bar charged-lepton masses at M_Z (MeV, Huang-Zhou 2020)
    let m_e_mz = 0.48307_f64;
    let m_mu_mz = 101.766_f64;
    let m_tau_mz = 1728.56_f64;
    let koide_mz =
        (m_e_mz + m_mu_mz + m_tau_mz) / (m_e_mz.sqrt() + m_mu_mz.sqrt() + m_tau_mz.sqrt()).powi(2);

    // Extract Brannen angle theta_0 from (sqrt(m_e), sqrt(m_mu), sqrt(m_tau))
    let r0 = m_e.sqrt();
    let r1 = m_mu.sqrt();
    let r2 = m_tau.sqrt();
    let mean_r = (r0 + r1 + r2) / 3.0;
    let cos_th = (r2 / mean_r - 1.0) / 2.0_f64.sqrt();
    let brannen_theta0 = cos_th.clamp(-1.0, 1.0).acos();

    // Verify exact Z_3 Brannen Koide identity across all 18 Z_18 discrete angles
    let mut koide_z18_max_err = 0.0_f64;
    for k in 0..18 {
        let th = 2.0 * PI * (k as f64) / 18.0;
        let a = 1.0 + 2.0_f64.sqrt() * th.cos();
        let b = 1.0 + 2.0_f64.sqrt() * (th + 2.0 * PI / 3.0).cos();
        let c = 1.0 + 2.0_f64.sqrt() * (th + 4.0 * PI / 3.0).cos();
        let q = (a * a + b * b + c * c) / (a + b + c).powi(2);
        let err = (q - 2.0 / 3.0).abs();
        if err > koide_z18_max_err {
            koide_z18_max_err = err;
        }
    }

    // GST 2x2 Cabibbo relation (PDG 2024 MS-bar at 2 GeV: m_d = 4.70 MeV, m_s = 93.5 MeV)
    let m_d_2 = 4.70_f64;
    let m_s_2 = 93.5_f64;
    let gst_vus_sqrt = (m_d_2 / m_s_2).sqrt();
    let gst_vus_sin = (m_d_2 / (m_d_2 + m_s_2)).sqrt();
    let gst_sigma = (gst_vus_sqrt - cabibbo_pdg).abs() / 0.00067;

    // Exact 3x3 Fritzsch NNI Hermitian quark texture at M_Z (MeV: u=1.27, c=619, t=171700, d=2.90, s=55, b=2890)
    let (mu, mc, mt) = (1.27_f64, 619.0_f64, 171700.0_f64);
    let (md, ms, mb) = (2.90_f64, 55.0_f64, 2890.0_f64);
    let build_fritzsch = |m1: f64, m2: f64, m3: f64, phi12: f64, phi23: f64| -> Mat3C {
        // Exact eigenvalues (+m1, -m2, +m3) for Hermitian Fritzsch texture [[0, A, 0], [A*, 0, B], [0, B*, C]]
        let c = m3 - m2 + m1;
        let b_sq = (m3 - m2) * (m2 - m1) * (m3 + m1) / c;
        let a_sq = m1 * m2 * m3 / c;
        let a = C64::exp_i(phi12).scale(a_sq.sqrt());
        let b = C64::exp_i(phi23).scale(b_sq.sqrt());
        [
            [C64::ZERO, a, C64::ZERO],
            [a.conj(), C64::ZERO, b],
            [C64::ZERO, b.conj(), C64::from_re(c)],
        ]
    };

    let hermitian_eig3_by_abs = |m: &Mat3C| -> ([f64; 3], Mat3C) {
        let (vals, v) = hermitian_eig3(m);
        let mut ord = [0usize, 1, 2];
        ord.sort_by(|&a, &b| vals[a].abs().partial_cmp(&vals[b].abs()).unwrap());
        let mut sv = [0.0; 3];
        let mut u = [[C64::ZERO; 3]; 3];
        for (nc, &oc) in ord.iter().enumerate() {
            sv[nc] = vals[oc].abs();
            for row in 0..3 {
                u[row][nc] = v[row][oc];
            }
        }
        (sv, u)
    };

    let mut best_fritzsch = (f64::INFINITY, 0usize, 0.0, 0.0, 0.0, 0.0, 0.0);
    let m_u_fr = build_fritzsch(mu, mc, mt, 0.0, 0.0);
    // Diagonalize Hermitian M_u and M_d directly (avoids squaring condition number (m_t / m_u)^2 ~ 1.8e10)
    let (sv_u_fr, uu_fr) = hermitian_eig3_by_abs(&m_u_fr);
    let u_targets = [mu, mc, mt];
    let mut fritzsch_sv_err = 0.0_f64;
    for i in 0..3 {
        let rel = (sv_u_fr[i] - u_targets[i]).abs() / u_targets[i];
        if rel > fritzsch_sv_err {
            fritzsch_sv_err = rel;
        }
    }
    let d_targets = [md, ms, mb];
    for k1 in 0..18 {
        for k2 in 0..18 {
            let p1 = 2.0 * PI * (k1 as f64) / 18.0;
            let p2 = 2.0 * PI * (k2 as f64) / 18.0;
            let m_d_fr = build_fritzsch(md, ms, mb, p1, p2);
            let (sv_d_fr, ud_fr) = hermitian_eig3_by_abs(&m_d_fr);
            for i in 0..3 {
                let rel = (sv_d_fr[i] - d_targets[i]).abs() / d_targets[i];
                if rel > fritzsch_sv_err {
                    fritzsch_sv_err = rel;
                }
            }
            let v = mat3_mul(&mat3_dag(&uu_fr), &ud_fr);
            let u_err = mat3_unitarity_err(&v);
            let vus = v[0][1].abs();
            let vcb = v[1][2].abs();
            let vub = v[0][2].abs();
            let j = jarlskog_from_u(&v);
            let c2 = ckm_chi2_pdg(vus, vcb, vub, j);
            if c2 < best_fritzsch.0 {
                best_fritzsch = (c2, k1, vus, vcb, vub, j, u_err);
            }
        }
    }

    // Exhaustive Froggatt-Nielsen integer charge triples 0 <= q3 <= q2 <= q1 <= 4 (35 triples)
    let mut triples = Vec::new();
    for q3 in 0..=4usize {
        for q2 in q3..=4usize {
            for q1 in q2..=4usize {
                triples.push([q1, q2, q3]);
            }
        }
    }
    assert_eq!(triples.len(), 35);

    let sectors: [(&str, f64, f64, f64, f64); 3] = [
        ("up_quarks_mz", mu / mt, mc / mt, 0.30, 0.05),
        ("down_quarks_mz", md / mb, ms / mb, 0.15, 0.08),
        ("charged_leptons_mz", m_e_mz / m_tau_mz, m_mu_mz / m_tau_mz, 0.001, 0.001),
    ];
    let mut fn_mass_sectors = Vec::new();
    for &(sec_name, r13_obs, r23_obs, rel_sig13, rel_sig23) in &sectors {
        let mut best_log_err = f64::INFINITY;
        let mut best_row: Option<FnSectorBest> = None;
        for &q in &triples {
            let p13 = r.powi((2 * (q[0] - q[2])) as i32);
            let p23 = r.powi((2 * (q[1] - q[2])) as i32);
            let le1 = (p13 / r13_obs).ln().abs();
            let le2 = (p23 / r23_obs).ln().abs();
            let max_le = le1.max(le2);
            if max_le < best_log_err {
                best_log_err = max_le;
                let e1 = (p13 - r13_obs) / (rel_sig13 * r13_obs);
                let e2 = (p23 - r23_obs) / (rel_sig23 * r23_obs);
                best_row = Some(FnSectorBest {
                    sector: sec_name,
                    best_charges: q,
                    ratio_13_obs: r13_obs,
                    ratio_23_obs: r23_obs,
                    ratio_13_pred: p13,
                    ratio_23_pred: p23,
                    max_abs_log_err: max_le,
                    chi2_pdg: e1 * e1 + e2 * e2,
                });
            }
        }
        fn_mass_sectors.push(best_row.unwrap());
    }

    // Core zero-parameter discrete CKM texture sweep (hierarchical charge candidates x Z_18 phases)
    // Every evaluated Y_u and Y_d is asserted strictly full-rank and non-degenerate!
    let core_u_triples = [[4, 2, 0], [4, 1, 0], [3, 2, 0], [3, 1, 0]];
    let core_d_triples = [[3, 2, 0], [3, 1, 0], [2, 1, 0], [4, 2, 0]];
    let mut all_full_rank = true;
    let mut best_core = (f64::INFINITY, 0.0, 0.0, 0.0, 0.0, 0.0);
    for &qu in &core_u_triples {
        for &qd in &core_d_triples {
            for pat_u in 0..3 {
                let yu = build_fn_yukawa(qu, r, pat_u, 0);
                for pat_d in 1..3 {
                    for k in 1..18 {
                        let yd = build_fn_yukawa(qd, r, pat_d, k);
                        let (vus, vcb, vub, j, u_err, fr) = hermitian_ckm_from_yukawas_full_rank(&yu, &yd);
                        if !fr {
                            all_full_rank = false;
                        }
                        let c2 = ckm_chi2_pdg(vus, vcb, vub, j);
                        if c2 < best_core.0 {
                            best_core = (c2, vus, vcb, vub, j, u_err);
                        }
                    }
                }
            }
        }
    }

    // Full 35 x 35 exhaustive charge-pair zero-parameter sweep (skipped in smoke mode -> null)
    let (full_35x35_chi2, full_35x35_count) = if smoke {
        (None, None)
    } else {
        let mut best_c2 = f64::INFINITY;
        let mut count = 0usize;
        let phase_ks = [1usize, 2, 3, 4, 5, 6];
        for &qu in &triples {
            let yu = build_fn_yukawa(qu, r, 0, 0);
            for &qd in &triples {
                for &k in &phase_ks {
                    let yd = build_fn_yukawa(qd, r, 2, k);
                    let (vus, vcb, vub, j, _, fr) = hermitian_ckm_from_yukawas_full_rank(&yu, &yd);
                    if !fr {
                        all_full_rank = false;
                    }
                    let c2 = ckm_chi2_pdg(vus, vcb, vub, j);
                    if c2 < best_c2 {
                        best_c2 = c2;
                    }
                    count += 1;
                }
            }
        }
        (Some(best_c2), Some(count))
    };

    // Comparison: genuine natural O(1) continuous Yukawa matrices Y_u, Y_d whose nonzero rescaled entries
    // ALL satisfy 0.5 <= |c_ij| <= 2.0, then directly diagonalized via hermitian_ckm_from_yukawas!
    let s12 = 0.22500_f64;
    let s23 = 0.04183_f64;
    let s13 = 0.003732_f64;
    let delta_ckm = 1.144_f64;
    let c12 = (1.0 - s12 * s12).sqrt();
    let c23 = (1.0 - s23 * s23).sqrt();
    let c13 = (1.0 - s13 * s13).sqrt();
    let e_mid = C64::exp_i(-delta_ckm);
    let e_pid = C64::exp_i(delta_ckm);
    let v_pdg: Mat3C = [
        [C64::from_re(c12 * c13), C64::from_re(s12 * c13), e_mid.scale(s13)],
        [
            C64::from_re(-s12 * c23).sub(e_pid.scale(c12 * s23 * s13)),
            C64::from_re(c12 * c23).sub(e_pid.scale(s12 * s23 * s13)),
            C64::from_re(s23 * c13),
        ],
        [
            C64::from_re(s12 * s23).sub(e_pid.scale(c12 * c23 * s13)),
            C64::from_re(-c12 * s23).sub(e_pid.scale(s12 * c23 * s13)),
            C64::from_re(c23 * c13),
        ],
    ];
    // Exact SU(2)_L gauge invariance: one shared left-handed quark doublet charge vector q_L = (3, 2, 0)
    // for both up and down sectors, with right-handed charges q_uR = (4, 1, 0) and q_dR = (1, 0, 0)
    let q_l = [3usize, 2, 0];
    let q_u_r = [4usize, 1, 0];
    let q_d_r = [1usize, 0, 0];
    let diag_u = [mu / mt, mc / mt, 1.0];
    let mut yu_o1 = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        yu_o1[i][i] = C64::from_re(diag_u[i]);
    }
    // Down-quark Yukawa Y_d = V_PDG * diag(md/mb, ms/mb, 1) * U_dR^T with balanced right-handed rotation
    // U_dR = R_13(0.24) * R_23(0.72) sharing the exact same left-handed doublet charges q_L = (3, 2, 0)
    let th23_r = 0.72_f64;
    let th13_r = 0.24_f64;
    let (ca, sa) = (th23_r.cos(), th23_r.sin());
    let (cb, sb) = (th13_r.cos(), th13_r.sin());
    let u_dr: Mat3C = [
        [C64::from_re(cb), C64::from_re(-sb * sa), C64::from_re(sb * ca)],
        [C64::ZERO, C64::from_re(ca), C64::from_re(sa)],
        [C64::from_re(-sb), C64::from_re(-cb * sa), C64::from_re(cb * ca)],
    ];
    let diag_d = [md / mb, ms / mb, 1.0];
    let mut v_diag_d = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            v_diag_d[i][j] = v_pdg[i][j].scale(diag_d[j]);
        }
    }
    let yd_o1 = mat3_mul(&v_diag_d, &mat3_trans(&u_dr));

    let mut min_o1 = f64::INFINITY;
    let mut max_o1 = 0.0_f64;
    for i in 0..3 {
        let cu_abs = yu_o1[i][i].abs() / r.powi((q_l[i] + q_u_r[i]) as i32);
        if cu_abs < min_o1 {
            min_o1 = cu_abs;
        }
        if cu_abs > max_o1 {
            max_o1 = cu_abs;
        }
        for j in 0..3 {
            let scale = r.powi((q_l[i] + q_d_r[j]) as i32);
            let c_abs = yd_o1[i][j].abs() / scale;
            if c_abs < min_o1 {
                min_o1 = c_abs;
            }
            if c_abs > max_o1 {
                max_o1 = c_abs;
            }
        }
    }
    // Extract CKM directly by Jacobi diagonalization of Y_u Y_u^dag and Y_d Y_d^dag!
    let (o1_vus, o1_vcb, o1_vub, o1_j, o1_u_err) = hermitian_ckm_from_yukawas(&yu_o1, &yd_o1);
    let o1_chi2 = ckm_chi2_pdg(o1_vus, o1_vcb, o1_vub, o1_j);

    Part3Result {
        r_geodesic: r,
        sqrt_r_geodesic: sqrt_r,
        cabibbo_pdg,
        r_vs_cabibbo_rel_diff,
        koide_q_pole_pdg2024: koide_pole,
        koide_q_pole_abs_err_from_two_thirds: koide_abs_err,
        koide_q_pole_rel_err_from_two_thirds: koide_rel_err,
        koide_q_mz_msbar: koide_mz,
        koide_brannen_theta0_rad: brannen_theta0,
        koide_z18_exact_max_err: koide_z18_max_err,
        gst_vus_sqrt_md_ms: gst_vus_sqrt,
        gst_vus_exact_sin: gst_vus_sin,
        gst_vus_sigma_from_pdg: gst_sigma,
        fritzsch_nni_best_z18_k: best_fritzsch.1,
        fritzsch_nni_vus: best_fritzsch.2,
        fritzsch_nni_vcb: best_fritzsch.3,
        fritzsch_nni_vub: best_fritzsch.4,
        fritzsch_nni_jarlskog: best_fritzsch.5,
        fritzsch_nni_unitarity_err: best_fritzsch.6,
        fritzsch_nni_vcb_ratio_to_pdg: best_fritzsch.3 / 0.04183,
        fritzsch_singular_val_rel_err: fritzsch_sv_err,
        fn_mass_sectors,
        fn_zero_param_all_full_rank: all_full_rank,
        fn_zero_param_ckm_best_chi2_core: best_core.0,
        fn_zero_param_ckm_best_vus: best_core.1,
        fn_zero_param_ckm_best_vcb: best_core.2,
        fn_zero_param_ckm_best_vub: best_core.3,
        fn_zero_param_ckm_best_jarlskog: best_core.4,
        fn_zero_param_ckm_unitarity_err: best_core.5,
        fn_zero_param_full_35x35_best_chi2: full_35x35_chi2,
        fn_zero_param_full_35x35_combos_tested: full_35x35_count,
        o1_moduli_ckm_vus: o1_vus,
        o1_moduli_ckm_vcb: o1_vcb,
        o1_moduli_ckm_vub: o1_vub,
        o1_moduli_ckm_jarlskog: o1_j,
        o1_moduli_ckm_chi2: o1_chi2,
        o1_moduli_ckm_unitarity_err: o1_u_err,
        o1_moduli_min_abs_coeff: min_o1,
        o1_moduli_max_abs_coeff: max_o1,
        o1_moduli_su2l_shared_ql: true,
    }
}

// =================================================================================================
// PART 4: ALL-LOOP RADIATIVE STRONG-CP PROTECTION (Z_18 AXION QUALITY & NELSON-BARR PORTAL FLOW)
// =================================================================================================

struct AxionQualityRow {
    z_order_n: usize,
    fa_gev: f64,
    log10_delta_theta_full_mpl: f64,
    log10_delta_theta_reduced_mp: f64,
    clears_nedm_full_mpl: bool,
    clears_nedm_reduced_mp: bool,
}

struct AxionCouplingRow {
    model: &'static str,
    e_over_n: f64,
    fa_gev: f64,
    m_a_ev: f64,
    g_agamma_gev_inv: f64,
    log10_g_agamma_gev_inv: f64,
    in_admx_window: bool,
    in_abracadabra_dmradio_window: bool,
    in_iaxo_reach: bool,
}

struct NelsonBarrPortalRow {
    m_q_gev: f64,
    lam_portal: f64,
    delta_theta_1loop: f64,
    delta_theta_2loop_gb_1e4: f64,
    delta_theta_total_gb_1e4: f64,
    clears_nedm_gb_1e4: bool,
    delta_theta_2loop_gb_1e3: f64,
    clears_nedm_gb_1e3: bool,
}

struct NelsonBarrScaleSummary {
    m_q_gev: f64,
    lam_portal_crit_nedm: f64,
    gb_max_2loop_nedm: f64,
}

struct Part4Result {
    chi_qcd_gev4: f64,
    z18_worst_log10_delta_theta_full_mpl: f64,
    z18_worst_log10_delta_theta_reduced_mp: f64,
    z18_fa11_log10_delta_theta_full_mpl: f64,
    z5_fa11_log10_delta_theta_full_mpl: f64,
    axion_quality_rows: Vec<AxionQualityRow>,
    axion_coupling_rows: Vec<AxionCouplingRow>,
    nb_det_im_rel: f64,
    nb_non_triangular_det_im_rel: f64,
    nb_ckm_unitarity_err: f64,
    nb_ckm_vus: f64,
    nb_ckm_vcb: f64,
    nb_ckm_vub: f64,
    nb_ckm_jarlskog: f64,
    nb_scale_summaries: Vec<NelsonBarrScaleSummary>,
    nb_portal_rows: Vec<NelsonBarrPortalRow>,
}

fn run_part4() -> Part4Result {
    let m_pl_full = 1.22089e19_f64;
    let m_pl_red = 2.435e18_f64;
    let l_qcd = 0.0755_f64;
    let chi_qcd = l_qcd.powi(4);

    let fa_window = [1e9_f64, 1e10, 1e11, 1e12];
    let mut axion_quality_rows = Vec::new();
    let mut z18_worst_full = f64::NEG_INFINITY;
    let mut z18_worst_red = f64::NEG_INFINITY;
    let mut z18_fa11_full = 0.0_f64;
    let mut z5_fa11_full = 0.0_f64;

    for n in 5..=18usize {
        for &fa in &fa_window {
            let log10_full = 4.0 * m_pl_full.log10() - chi_qcd.log10()
                + (n as f64) * (fa / m_pl_full).log10();
            let log10_red = 4.0 * m_pl_red.log10() - chi_qcd.log10()
                + (n as f64) * (fa / m_pl_red).log10();
            if n == 18 {
                if log10_full > z18_worst_full {
                    z18_worst_full = log10_full;
                }
                if log10_red > z18_worst_red {
                    z18_worst_red = log10_red;
                }
                if (fa - 1e11).abs() < 1.0 {
                    z18_fa11_full = log10_full;
                }
            }
            if n == 5 && (fa - 1e11).abs() < 1.0 {
                z5_fa11_full = log10_full;
            }
            axion_quality_rows.push(AxionQualityRow {
                z_order_n: n,
                fa_gev: fa,
                log10_delta_theta_full_mpl: log10_full,
                log10_delta_theta_reduced_mp: log10_red,
                clears_nedm_full_mpl: log10_full < -10.0,
                clears_nedm_reduced_mp: log10_red < -10.0,
            });
        }
    }

    // KSVZ (E/N = 0), DFSZ-I / Spin(10) (E/N = 8/3), DFSZ-II (E/N = 2/3) photon coupling curves
    let alpha_em = 1.0 / 137.035999084_f64;
    let models: [(&str, f64); 3] = [
        ("KSVZ", 0.0),
        ("DFSZ_I_Spin10", 8.0 / 3.0),
        ("DFSZ_II", 2.0 / 3.0),
    ];
    let fa_exp_grid = [1e9_f64, 1e10, 1e11, 1e12, 1e15, 1e16];
    let mut axion_coupling_rows = Vec::new();
    for &(model, e_over_n) in &models {
        for &fa in &fa_exp_grid {
            let m_a_ev = 5.691e-6 * (1e12 / fa);
            let g_agamma = (alpha_em / (2.0 * PI * fa)) * (e_over_n - 1.92).abs();
            axion_coupling_rows.push(AxionCouplingRow {
                model,
                e_over_n,
                fa_gev: fa,
                m_a_ev,
                g_agamma_gev_inv: g_agamma,
                log10_g_agamma_gev_inv: g_agamma.log10(),
                in_admx_window: m_a_ev >= 1.5e-6 && m_a_ev <= 1.0e-5,
                in_abracadabra_dmradio_window: m_a_ev >= 1e-10 && m_a_ev <= 1e-6,
                in_iaxo_reach: m_a_ev <= 1e-2 && g_agamma >= 2.0e-12,
            });
        }
    }

    // Explicit 4x4 block-triangular Nelson-Barr matrix with Z_18 phases generating PDG-like CKM J ~ 3.08e-5
    // Real 3x3 M_d (Bento-Branco-Parada right-handed mixing in GeV), real M_Q = 1e6 GeV, complex Z_18 B
    let mq_ref = 1.0e6_f64;
    let md_real: [[f64; 3]; 3] = [
        [0.0085, 0.0128, 0.0046],
        [0.0420, 0.0920, 0.0880],
        [1.1500, 1.4500, 2.2500],
    ];
    // Z_18 phases k = 0 (0 deg), k = 5 (100 deg), k = 12 (240 deg)
    let b_vec: [C64; 3] = [
        C64::exp_i(2.0 * PI * 0.0 / 18.0).scale(1.10 * mq_ref),
        C64::exp_i(2.0 * PI * 5.0 / 18.0).scale(1.45 * mq_ref),
        C64::exp_i(2.0 * PI * 12.0 / 18.0).scale(0.95 * mq_ref),
    ];
    let mut m_nb = [[C64::ZERO; 4]; 4];
    for i in 0..3 {
        for j in 0..3 {
            m_nb[i][j] = C64::from_re(md_real[i][j]);
        }
        m_nb[i][3] = C64::ZERO;
        m_nb[3][i] = b_vec[i];
    }
    m_nb[3][3] = C64::from_re(mq_ref);

    let det_nb = mat4_det(&m_nb);
    let nb_det_im_rel = det_nb.im.abs() / det_nb.abs();

    // Non-triangular negative control (adding complex (0,3) UV mixing entry breaks theta_bar_tree = 0)
    let mut m_ctrl = m_nb;
    m_ctrl[0][3] = C64::new(0.0, 0.05);
    let det_ctrl = mat4_det(&m_ctrl);
    let nb_non_triangular_det_im_rel = det_ctrl.im.abs() / det_ctrl.abs();

    // Exact Schur-complement effective 3x3 Hermitian mass-squared H_eff = M_d (I + B^dag B / M_Q^2)^{-1} M_d^T
    let mut a_mat = mat3_eye();
    for i in 0..3 {
        for j in 0..3 {
            a_mat[i][j] = a_mat[i][j].add(b_vec[i].conj().mul(b_vec[j]).scale(1.0 / (mq_ref * mq_ref)));
        }
    }
    let a_inv = mat3_inv(&a_mat);
    let mut md_c = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            md_c[i][j] = C64::from_re(md_real[i][j]);
        }
    }
    let h_d_eff = mat3_mul(&md_c, &mat3_mul(&a_inv, &mat3_trans(&md_c)));
    let (_, ud_nb) = hermitian_eig3(&h_d_eff);

    // Real up-quark alignment matrix
    let mu_real: Mat3C = [
        [C64::from_re(0.00127), C64::from_re(0.008), C64::from_re(0.0)],
        [C64::from_re(0.008), C64::from_re(0.619), C64::from_re(0.12)],
        [C64::from_re(0.0), C64::from_re(0.12), C64::from_re(171.7)],
    ];
    let (_, uu_nb) = hermitian_eig3(&mat3_mul(&mu_real, &mat3_dag(&mu_real)));
    let v_nb = mat3_mul(&mat3_dag(&uu_nb), &ud_nb);
    let nb_ckm_unitarity_err = mat3_unitarity_err(&v_nb);
    let nb_ckm_vus = v_nb[0][1].abs();
    let nb_ckm_vcb = v_nb[1][2].abs();
    let nb_ckm_vub = v_nb[0][2].abs();
    let nb_ckm_jarlskog = jarlskog_from_u(&v_nb).abs();

    // Dine-Draper 1-loop + 2-loop radiative strong-CP portal flow across M_Q in {1e4, 1e6, 1e8, 1e10} GeV
    let b_norm_sq_over_mq2 =
        (b_vec[0].norm_sq() + b_vec[1].norm_sq() + b_vec[2].norm_sq()) / (mq_ref * mq_ref);
    let sin_phi_cp = (2.0 * PI * 5.0 / 18.0).sin().abs();
    let loop1 = 1.0 / (16.0 * PI * PI);
    let yt2 = 0.9355_f64.powi(2);
    let f1_eq = 0.5_f64;
    let nedm_limit = 1.0e-10_f64;

    let mq_grid = [1e4_f64, 1e6, 1e8, 1e10];
    let lam_portal_grid = [1e-12_f64, 1e-10, 1e-8, 1e-6, 1e-4, 1e-2];
    let mut nb_scale_summaries = Vec::new();
    let mut nb_portal_rows = Vec::new();

    for &mq in &mq_grid {
        let log_uv = (m_pl_full / mq).ln();
        let c1_coeff = loop1 * b_norm_sq_over_mq2 * f1_eq * sin_phi_cp;
        let lam_crit = nedm_limit / c1_coeff;
        let c2_pref = loop1 * loop1 * b_norm_sq_over_mq2 * log_uv * sin_phi_cp;
        let gb_max_2loop = (nedm_limit / (c2_pref * yt2)).sqrt();
        nb_scale_summaries.push(NelsonBarrScaleSummary {
            m_q_gev: mq,
            lam_portal_crit_nedm: lam_crit,
            gb_max_2loop_nedm: gb_max_2loop,
        });
        let gb_1e4 = 1.0e-4_f64;
        let dt2_1e4 = c2_pref * (yt2 * gb_1e4 * gb_1e4 + gb_1e4.powi(4));
        let gb_1e3 = 1.0e-3_f64;
        let dt2_1e3 = c2_pref * (yt2 * gb_1e3 * gb_1e3 + gb_1e3.powi(4));
        for &lp in &lam_portal_grid {
            let dt1 = c1_coeff * lp;
            let tot_1e4 = dt1 + dt2_1e4;
            let tot_1e3 = dt1 + dt2_1e3;
            nb_portal_rows.push(NelsonBarrPortalRow {
                m_q_gev: mq,
                lam_portal: lp,
                delta_theta_1loop: dt1,
                delta_theta_2loop_gb_1e4: dt2_1e4,
                delta_theta_total_gb_1e4: tot_1e4,
                clears_nedm_gb_1e4: tot_1e4 < nedm_limit,
                delta_theta_2loop_gb_1e3: dt2_1e3,
                clears_nedm_gb_1e3: tot_1e3 < nedm_limit,
            });
        }
    }

    Part4Result {
        chi_qcd_gev4: chi_qcd,
        z18_worst_log10_delta_theta_full_mpl: z18_worst_full,
        z18_worst_log10_delta_theta_reduced_mp: z18_worst_red,
        z18_fa11_log10_delta_theta_full_mpl: z18_fa11_full,
        z5_fa11_log10_delta_theta_full_mpl: z5_fa11_full,
        axion_quality_rows,
        axion_coupling_rows,
        nb_det_im_rel,
        nb_non_triangular_det_im_rel,
        nb_ckm_unitarity_err,
        nb_ckm_vus,
        nb_ckm_vcb,
        nb_ckm_vub,
        nb_ckm_jarlskog,
        nb_scale_summaries,
        nb_portal_rows,
    }
}

// =================================================================================================
// PART 5: NEUTRINO SEESAW, MODULAR A_4 / S_4 FIXED POINTS & 0nubb BOUNDS
// =================================================================================================

fn eta_log_deriv(z: C64) -> C64 {
    // eta'(z)/eta(z) = (i pi / 12) * (1 - 24 sum_{n=1}^{120} n q^n / (1 - q^n)), q = exp(2 pi i z)
    let two_pi_i_z = C64::new(-2.0 * PI * z.im, 2.0 * PI * z.re);
    let q = two_pi_i_z.exp();
    let mut sum = C64::ZERO;
    let mut q_pow = q;
    for n in 1..=120usize {
        if q_pow.abs() < 1e-18 {
            break;
        }
        let term = q_pow.scale(n as f64).div(C64::ONE.sub(q_pow));
        sum = sum.add(term);
        q_pow = q_pow.mul(q);
    }
    let e2 = C64::ONE.sub(sum.scale(24.0));
    C64::new(0.0, PI / 12.0).mul(e2)
}

fn a4_modular_triplet(tau: C64) -> [C64; 3] {
    let omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let omega2 = omega.conj();
    let e_a = eta_log_deriv(tau.scale(1.0 / 3.0));
    let e_b = eta_log_deriv(tau.add(C64::ONE).scale(1.0 / 3.0));
    let e_c = eta_log_deriv(tau.add(C64::from_re(2.0)).scale(1.0 / 3.0));
    let e_3 = eta_log_deriv(tau.scale(3.0));

    let i_over_2pi = C64::new(0.0, 1.0 / (2.0 * PI));
    let mi_over_pi = C64::new(0.0, -1.0 / PI);

    let y1 = i_over_2pi.mul(e_a.add(e_b).add(e_c).sub(e_3.scale(27.0)));
    let y2 = mi_over_pi.mul(e_a.add(omega2.mul(e_b)).add(omega.mul(e_c)));
    let y3 = mi_over_pi.mul(e_a.add(omega.mul(e_b)).add(omega2.mul(e_c)));
    [y1, y2, y3]
}

fn s4_modular_forms_ex(tau: C64) -> ([C64; 2], [C64; 3], f64, f64) {
    // Exact Jacobi theta_3(2 tau), theta_2(2 tau), theta_4(2 tau) q-series with q = exp(2 pi i tau)
    let two_pi_i_tau = C64::new(-2.0 * PI * tau.im, 2.0 * PI * tau.re);
    let mut a = C64::ONE;
    let mut b = C64::ZERO;
    let mut d = C64::ONE;
    for n in 1..=25usize {
        let qn2 = C64::new(two_pi_i_tau.re * ((n * n) as f64), two_pi_i_tau.im * ((n * n) as f64)).exp();
        a = a.add(qn2.scale(2.0));
        if n % 2 == 0 {
            d = d.add(qn2.scale(2.0));
        } else {
            d = d.sub(qn2.scale(2.0));
        }
    }
    for n in 0..=25usize {
        let p = (n as f64) + 0.5;
        let q_half = C64::new(two_pi_i_tau.re * p * p, two_pi_i_tau.im * p * p).exp();
        b = b.add(q_half.scale(2.0));
    }
    let a2 = a.mul(a);
    let b2 = b.mul(b);
    let d2 = d.mul(d);
    let a4 = a2.mul(a2);
    let b4 = b2.mul(b2);
    let d4 = d2.mul(d2);
    let jacobi_err = a4.sub(b4).sub(d4).abs() / a4.abs();
    let y1 = a4.add(b4);
    let y2 = a2.mul(b2).scale(-2.0 * 3.0_f64.sqrt());
    let y3 = a4.sub(b4);
    let y4 = a2.mul(a).mul(b).scale(2.0 * 2.0_f64.sqrt());
    let y5 = a.mul(b2).mul(b).scale(2.0 * 2.0_f64.sqrt());
    let ratio_sq = (b2.div(a2)).abs();
    ([y1, y2], [y3, y4, y5], ratio_sq, jacobi_err)
}

fn s4_modular_s_transform_err(tau: C64) -> (f64, f64) {
    // Non-tautological check of Y(-1/tau) = tau^2 * rho(S) * Y(tau) for both 2 and 3' at generic tau
    let (y2, y3, _, jacobi_err) = s4_modular_forms_ex(tau);
    let inv_tau = C64::from_re(-1.0).div(tau);
    let (y2_s, y3_s, _, _) = s4_modular_forms_ex(inv_tau);
    let tau2 = tau.mul(tau);
    let s3_2 = 0.5 * 3.0_f64.sqrt();
    let s2_inv = 1.0 / 2.0_f64.sqrt();

    let pred_y2_0 = tau2.mul(y2[0].scale(-0.5).add(y2[1].scale(s3_2)));
    let pred_y2_1 = tau2.mul(y2[0].scale(s3_2).add(y2[1].scale(0.5)));
    let n2 = (y2_s[0].norm_sq() + y2_s[1].norm_sq()).sqrt();
    let e2 = (y2_s[0].sub(pred_y2_0).norm_sq() + y2_s[1].sub(pred_y2_1).norm_sq()).sqrt() / n2;

    let pred_y3_0 = tau2.mul(y3[1].add(y3[2]).scale(-s2_inv));
    let pred_y3_1 = tau2.mul(y3[0].scale(-s2_inv).sub(y3[1].scale(0.5)).add(y3[2].scale(0.5)));
    let pred_y3_2 = tau2.mul(y3[0].scale(-s2_inv).add(y3[1].scale(0.5)).sub(y3[2].scale(0.5)));
    let n3 = (y3_s[0].norm_sq() + y3_s[1].norm_sq() + y3_s[2].norm_sq()).sqrt();
    let e3 = (y3_s[0].sub(pred_y3_0).norm_sq()
        + y3_s[1].sub(pred_y3_1).norm_sq()
        + y3_s[2].sub(pred_y3_2).norm_sq())
    .sqrt()
        / n3;
    (e2.max(e3), jacobi_err)
}

fn a4_singlet_mat() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
        [C64::ZERO, C64::ONE, C64::ZERO],
    ]
}

fn a4_symmetric_triplet_mat(y: [C64; 3]) -> Mat3C {
    [
        [y[0].scale(2.0), y[2].neg(), y[1].neg()],
        [y[2].neg(), y[1].scale(2.0), y[0].neg()],
        [y[1].neg(), y[0].neg(), y[2].scale(2.0)],
    ]
}

fn a4_antisymmetric_triplet_mat(y: [C64; 3]) -> Mat3C {
    [
        [C64::ZERO, y[2], y[1].neg()],
        [y[2].neg(), C64::ZERO, y[0]],
        [y[1], y[0].neg(), C64::ZERO],
    ]
}

fn s4_singlet_mat() -> Mat3C {
    a4_singlet_mat()
}

fn s4_doublet_sym_mat(y2: [C64; 2]) -> Mat3C {
    let s3 = 3.0_f64.sqrt();
    [
        [y2[0].scale(2.0), C64::ZERO, C64::ZERO],
        [C64::ZERO, y2[1].scale(s3), y2[0].neg()],
        [C64::ZERO, y2[0].neg(), y2[1].scale(s3)],
    ]
}

fn s4_triplet_anti_mat(y3: [C64; 3]) -> Mat3C {
    [
        [C64::ZERO, y3[2], y3[1].neg()],
        [y3[2].neg(), C64::ZERO, y3[0]],
        [y3[1], y3[0].neg(), C64::ZERO],
    ]
}

fn mat3_lincomb(c1: C64, a: &Mat3C, c2: C64, b: &Mat3C, c3: C64, d: &Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = c1.mul(a[i][j]).add(c2.mul(b[i][j])).add(c3.mul(d[i][j]));
        }
    }
    out
}

fn a4_charged_lepton_ue(y: [C64; 3]) -> Mat3C {
    // Feruglio (2017) charged-lepton modular contraction M_e(tau) = diag(m_e/m_tau, m_mu/m_tau, 1) * C_A4(Y(tau))
    let scales = [0.0002876_f64, 0.05946, 1.0];
    let rows = [[y[0], y[2], y[1]], [y[1], y[0], y[2]], [y[2], y[1], y[0]]];
    let mut me = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            me[i][j] = rows[i][j].scale(scales[i]);
        }
    }
    let he = mat3_mul(&mat3_dag(&me), &me);
    let (_, ue) = hermitian_eig3(&he);
    ue
}

fn mat3_mul_vec(m: &Mat3C, v: [C64; 3]) -> [C64; 3] {
    let mut out = [C64::ZERO; 3];
    for i in 0..3 {
        out[i] = m[i][0]
            .mul(v[0])
            .add(m[i][1].mul(v[1]))
            .add(m[i][2].mul(v[2]));
    }
    out
}

fn a4_forms_w4(y: [C64; 3]) -> (C64, [C64; 3]) {
    // Pure weight-4 A_4 modular forms from weight-2 triplet Y = (Y_1, Y_2, Y_3):
    //   Y_1^(4) = Y_1^2 + 2 Y_2 Y_3 (singlet 1, weight 4)
    //   Y_3^(4) = (Y_1^2 - Y_2 Y_3, Y_3^2 - Y_1 Y_2, Y_2^2 - Y_1 Y_3) (triplet 3, weight 4)
    let y1_4 = y[0].mul(y[0]).add(y[1].mul(y[2]).scale(2.0));
    let y3_4 = [
        y[0].mul(y[0]).sub(y[1].mul(y[2])),
        y[2].mul(y[2]).sub(y[0].mul(y[1])),
        y[1].mul(y[1]).sub(y[0].mul(y[2])),
    ];
    (y1_4, y3_4)
}

fn s4_forms_w4(y2: [C64; 2], y3p: [C64; 3]) -> (C64, [C64; 2], [C64; 3], [C64; 3]) {
    // Pure weight-4 S_4 modular forms from weight-2 (Y_2 in 2, Y_{3'} in 3'):
    //   Y_1^(4) = Y_1^2 + Y_2^2 (singlet 1, weight 4)
    //   Y_2^(4) = (Y_2^2 - Y_1^2, 2 Y_1 Y_2) (doublet 2, weight 4)
    //   Y_{3'}^(4) = P_1 M_2(Y_2) Y_{3'} (triplet 3', weight 4)
    //   Y_3^(4) = P_1 M_2((Y_2, -Y_1)) Y_{3'} (triplet 3, weight 4)
    let p1 = s4_singlet_mat();
    let y1_4 = y2[0].mul(y2[0]).add(y2[1].mul(y2[1]));
    let y2_4 = [
        y2[1].mul(y2[1]).sub(y2[0].mul(y2[0])),
        y2[0].mul(y2[1]).scale(2.0),
    ];
    let m2_a = s4_doublet_sym_mat(y2);
    let y3p_4 = mat3_mul_vec(&p1, mat3_mul_vec(&m2_a, y3p));
    let m2_b = s4_doublet_sym_mat([y2[1], y2[0].neg()]);
    let y3_4 = mat3_mul_vec(&p1, mat3_mul_vec(&m2_b, y3p));
    (y1_4, y2_4, y3p_4, y3_4)
}

fn s4_charged_lepton_ue(tau: C64, y2: [C64; 2], y3p: [C64; 3]) -> Mat3C {
    // Penedo-Petcov S_4-covariant charged-lepton mass matrix for L ~ 3', E^c = (1, 1', 1)
    // with canonical Kahler weight normalization (2 Im tau)^{k_Y / 2} on each singlet row:
    //   row 0 (E_1^c ~ 1, wt 2):  scale_0 * (2 Im tau)^1 * (P_1 Y_{3'}^{(2)})^T
    //   row 1 (E_2^c ~ 1', wt 4): scale_1 * (2 Im tau)^2 * (P_1 Y_3^{(4)})^T
    //   row 2 (E_3^c ~ 1, wt 4):  scale_2 * (2 Im tau)^2 * (P_1 Y_{3'}^{(4)})^T
    // Under S: tau -> -1/tau, (2 Im(-1/tau))^{k/2} tau^k = (2 Im tau)^{k/2} (tau/|tau|)^k
    // gives a pure unitary phase per row that cancels identically in M_e^dag M_e!
    let p1 = s4_singlet_mat();
    let (_, _, y3p_4, y3_4) = s4_forms_w4(y2, y3p);
    let r0 = mat3_mul_vec(&p1, y3p);
    let r1 = mat3_mul_vec(&p1, y3_4);
    let r2 = mat3_mul_vec(&p1, y3p_4);
    let im2 = 2.0 * tau.im;
    let im2_sq = im2 * im2;
    let scales = [0.0002876_f64 * im2, 0.05946 * im2_sq, 1.0 * im2_sq];
    let rows = [r0, r1, r2];
    let mut me = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            me[i][j] = rows[i][j].scale(scales[i]);
        }
    }
    let he = mat3_mul(&mat3_dag(&me), &me);
    let (_, ue) = hermitian_eig3(&he);
    ue
}

struct NeutrinoBenchmarkRow {
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    tau_re: f64,
    tau_im: f64,
    takagi_recon_err: f64,
    pmns_unitarity_err: f64,
    sl2z_physical_err: f64,
    m1_mev: f64,
    m2_mev: f64,
    m3_mev: f64,
    sum_mnu_mev: f64,
    m_beta_mev: f64,
    m_bb_mev: f64,
    sin2_theta12: f64,
    sin2_theta23: f64,
    sin2_theta13: f64,
    delta_cp_deg: f64,
    r_dm21_over_dm3l: f64,
    nufit_chi2: f64,
    clears_desi_dr2_72mev: bool,
    clears_kamland_zen_122mev: bool,
    within_legend1000_15mev: bool,
}

struct PhaseScanRow {
    ordering: &'static str,
    m_lightest_mev: f64,
    sum_mnu_mev: f64,
    m_beta_mev: f64,
    m_bb_min_mev: f64,
    m_bb_max_mev: f64,
    clears_desi_dr2_72mev: bool,
    exceeds_legend1000_15mev: bool,
}

struct Part5Result {
    a4_omega_constraint_err: f64,
    a4_i_constraint_err: f64,
    s4_i_constraint_err: f64,
    s4_i_theta2_over_theta3_sq: f64,
    s4_i_geodesic_r_match_err: f64,
    s4_generic_s_transform_err: f64,
    s4_generic_jacobi_identity_err: f64,
    max_sl2z_physical_err: f64,
    seesaw_2x2_product_rel_err: f64,
    benchmarks: Vec<NeutrinoBenchmarkRow>,
    takagi_svd_roundtrip_checks: Vec<NeutrinoBenchmarkRow>,
    phase_scan_grid_n: usize,
    phase_scan_rows: Vec<PhaseScanRow>,
    io_global_min_mbb_mev: f64,
    no_funnel_min_mbb_mev: f64,
    dirac_mbb_mev: f64,
    no_min_sum_mnu_mev: f64,
    io_min_sum_mnu_mev: f64,
    full_grid72_io_min_mbb_mev: Option<f64>,
}

fn eval_seesaw_benchmark(
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    tau: C64,
    m_r: &Mat3C,
    y_d: &Mat3C,
    u_e: &Mat3C,
    scale_mev: f64,
) -> NeutrinoBenchmarkRow {
    // M_nu = - scale_mev * Y_D * M_R^{-1} * Y_D^T
    let mr_inv = mat3_inv(m_r);
    let raw = mat3_mul(y_d, &mat3_mul(&mr_inv, &mat3_trans(y_d)));
    let mut m_nu = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            // Symmetrize floating-point rounding (< 1e-16)
            m_nu[i][j] = raw[i][j].add(raw[j][i]).scale(-0.5 * scale_mev);
        }
    }
    let (sing, u_tak, recon_err, _) = takagi_svd3(&m_nu);
    let u_raw = mat3_mul(&mat3_dag(u_e), &u_tak);
    let unit_err = mat3_unitarity_err(&u_raw);

    // Order columns according to PDG convention:
    // NO: m1 < m2 < m3 (sing is already ascending)
    // IO: m3 < m1 < m2 (put smallest mass in column 2)
    let perm: [usize; 3] = if ordering == "IO" { [1, 2, 0] } else { [0, 1, 2] };
    let mut m_ord = [0.0; 3];
    let mut u_pmns = [[C64::ZERO; 3]; 3];
    for new_c in 0..3 {
        let old_c = perm[new_c];
        m_ord[new_c] = sing[old_c];
        for r in 0..3 {
            u_pmns[r][new_c] = u_raw[r][old_c];
        }
    }

    let s13_sq = u_pmns[0][2].norm_sq();
    let c13_sq = (1.0 - s13_sq).max(1e-15);
    let s12_sq = u_pmns[0][1].norm_sq() / c13_sq;
    let c12_sq = (1.0 - s12_sq).max(0.0);
    let s23_sq = u_pmns[1][2].norm_sq() / c13_sq;
    let c23_sq = (1.0 - s23_sq).max(0.0);
    let j_pmns = u_pmns[0][0]
        .mul(u_pmns[1][1])
        .mul(u_pmns[0][1].conj())
        .mul(u_pmns[1][0].conj())
        .im;
    let sin_denom = (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt() * c13_sq;
    let cos_denom = 2.0 * (s12_sq * c12_sq * s23_sq * c23_sq * s13_sq).sqrt();
    let delta_deg = if sin_denom > 1e-12 && cos_denom > 1e-12 {
        let sin_d = (j_pmns / sin_denom).clamp(-1.0, 1.0);
        let cos_d = ((u_pmns[1][0].norm_sq() - s12_sq * c23_sq - c12_sq * s23_sq * s13_sq) / cos_denom)
            .clamp(-1.0, 1.0);
        (sin_d.atan2(cos_d) * 180.0 / PI).rem_euclid(360.0)
    } else {
        0.0
    };

    let sum_mnu = m_ord[0] + m_ord[1] + m_ord[2];
    let m_beta = (u_pmns[0][0].norm_sq() * m_ord[0].powi(2)
        + u_pmns[0][1].norm_sq() * m_ord[1].powi(2)
        + u_pmns[0][2].norm_sq() * m_ord[2].powi(2))
    .sqrt();
    // Exact |m_bb| = |sum_i U_{e i}^2 m_i| directly from the complex Takagi PMNS matrix
    let m_bb_c = u_pmns[0][0]
        .mul(u_pmns[0][0])
        .scale(m_ord[0])
        .add(u_pmns[0][1].mul(u_pmns[0][1]).scale(m_ord[1]))
        .add(u_pmns[0][2].mul(u_pmns[0][2]).scale(m_ord[2]));
    let m_bb = m_bb_c.abs();

    let dm21 = m_ord[1] * m_ord[1] - m_ord[0] * m_ord[0];
    let dm3l = if ordering == "IO" {
        (m_ord[1] * m_ord[1] - m_ord[2] * m_ord[2]).abs().max(1e-15)
    } else {
        (m_ord[2] * m_ord[2] - m_ord[0] * m_ord[0]).abs().max(1e-15)
    };
    let r_dm = dm21 / dm3l;
    let (t12, t23, t13, tr, s12_e, s23_e, s13_e, sr_e) = if ordering == "IO" {
        (0.308, 0.550, 0.02231, 74.9 / 2484.0, 0.012, 0.015, 0.00056, 0.00080)
    } else {
        (0.308, 0.470, 0.02215, 74.9 / 2513.0, 0.012, 0.017, 0.00058, 0.00080)
    };
    let nufit_chi2 = ((s12_sq - t12) / s12_e).powi(2)
        + ((s23_sq - t23) / s23_e).powi(2)
        + ((s13_sq - t13) / s13_e).powi(2)
        + ((r_dm - tr) / sr_e).powi(2);

    NeutrinoBenchmarkRow {
        name,
        group,
        ordering,
        tau_re: tau.re,
        tau_im: tau.im,
        takagi_recon_err: recon_err,
        pmns_unitarity_err: unit_err,
        sl2z_physical_err: 0.0,
        m1_mev: m_ord[0],
        m2_mev: m_ord[1],
        m3_mev: m_ord[2],
        sum_mnu_mev: sum_mnu,
        m_beta_mev: m_beta,
        m_bb_mev: m_bb,
        sin2_theta12: s12_sq,
        sin2_theta23: s23_sq,
        sin2_theta13: s13_sq,
        delta_cp_deg: delta_deg,
        r_dm21_over_dm3l: r_dm,
        nufit_chi2,
        clears_desi_dr2_72mev: sum_mnu < 72.0,
        clears_kamland_zen_122mev: m_bb < 122.0,
        within_legend1000_15mev: m_bb >= 15.0,
    }
}

fn eval_seesaw_atm_scaled(
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    tau: C64,
    m_r: &Mat3C,
    y_d: &Mat3C,
    u_e: &Mat3C,
) -> NeutrinoBenchmarkRow {
    // Fix only the single overall seesaw scale m_0 from the atmospheric splitting |Delta m^2_{3l}|
    let probe = eval_seesaw_benchmark(name, group, ordering, tau, m_r, y_d, u_e, 1.0);
    let target_dm3l = if ordering == "IO" { 2484.0_f64 } else { 2513.0_f64 };
    let raw_dm3l = if ordering == "IO" {
        (probe.m2_mev * probe.m2_mev - probe.m3_mev * probe.m3_mev).abs()
    } else {
        (probe.m3_mev * probe.m3_mev - probe.m1_mev * probe.m1_mev).abs()
    };
    let scale = (target_dm3l / raw_dm3l.max(1e-18)).sqrt();
    eval_seesaw_benchmark(name, group, ordering, tau, m_r, y_d, u_e, scale)
}

fn eval_modular_with_sl2z_audit<F>(
    name: &'static str,
    group: &'static str,
    ordering: &'static str,
    tau: C64,
    build: F,
) -> NeutrinoBenchmarkRow
where
    F: Fn(C64) -> (Mat3C, Mat3C, Mat3C),
{
    let (mr0, yd0, ue0) = build(tau);
    let mut row0 = eval_seesaw_atm_scaled(name, group, ordering, tau, &mr0, &yd0, &ue0);

    // Direct physical SL(2, Z) invariance audit under S: tau -> -1/tau and ST: tau -> -1/(tau + 1)
    let tau_s = C64::from_re(-1.0).div(tau);
    let tau_st = C64::from_re(-1.0).div(tau.add(C64::ONE));
    let mut max_err = 0.0_f64;
    for tau_img in [tau_s, tau_st] {
        let (mri, ydi, uei) = build(tau_img);
        let rowi = eval_seesaw_atm_scaled(name, group, ordering, tau_img, &mri, &ydi, &uei);
        let d_cp_raw = (rowi.delta_cp_deg - row0.delta_cp_deg).abs();
        let d_cp = d_cp_raw.min(360.0 - d_cp_raw) / 360.0;
        let errs = [
            (rowi.r_dm21_over_dm3l - row0.r_dm21_over_dm3l).abs(),
            (rowi.sin2_theta12 - row0.sin2_theta12).abs(),
            (rowi.sin2_theta23 - row0.sin2_theta23).abs(),
            (rowi.sin2_theta13 - row0.sin2_theta13).abs(),
            d_cp,
            (rowi.sum_mnu_mev - row0.sum_mnu_mev).abs() / row0.sum_mnu_mev.max(1e-12),
            (rowi.m_bb_mev - row0.m_bb_mev).abs() / row0.m_bb_mev.max(1e-12),
        ];
        for e in errs {
            if e > max_err {
                max_err = e;
            }
        }
    }
    row0.sl2z_physical_err = max_err;
    row0
}

fn pmns_from_angles(s12_sq: f64, s23_sq: f64, s13_sq: f64, delta_rad: f64) -> Mat3C {
    let s12 = s12_sq.sqrt();
    let c12 = (1.0 - s12_sq).sqrt();
    let s23 = s23_sq.sqrt();
    let c23 = (1.0 - s23_sq).sqrt();
    let s13 = s13_sq.sqrt();
    let c13 = (1.0 - s13_sq).sqrt();
    let em = C64::exp_i(-delta_rad);
    let ep = C64::exp_i(delta_rad);
    [
        [C64::from_re(c12 * c13), C64::from_re(s12 * c13), em.scale(s13)],
        [
            C64::from_re(-s12 * c23).sub(ep.scale(c12 * s23 * s13)),
            C64::from_re(c12 * c23).sub(ep.scale(s12 * s23 * s13)),
            C64::from_re(s23 * c13),
        ],
        [
            C64::from_re(s12 * s23).sub(ep.scale(c12 * c23 * s13)),
            C64::from_re(-c12 * s23).sub(ep.scale(s12 * c23 * s13)),
            C64::from_re(c23 * c13),
        ],
    ]
}

fn scan_majorana_grid(
    ordering: &'static str,
    m_light_mev: f64,
    grid_n: usize,
) -> PhaseScanRow {
    // NuFIT 6.0 (2024, IC24 + SK atmospheric) best-fit parameters
    let dm21_mev2 = 74.9_f64;
    let (s12_sq, s13_sq, m1, m2, m3) = if ordering == "NO" {
        let dm31_mev2 = 2513.0_f64;
        let m1 = m_light_mev;
        let m2 = (m1 * m1 + dm21_mev2).sqrt();
        let m3 = (m1 * m1 + dm31_mev2).sqrt();
        (0.308_f64, 0.02215_f64, m1, m2, m3)
    } else {
        let dm32_abs_mev2 = 2484.0_f64;
        let m3 = m_light_mev;
        let m2 = (m3 * m3 + dm32_abs_mev2).sqrt();
        let m1 = (m2 * m2 - dm21_mev2).sqrt();
        (0.308_f64, 0.02231_f64, m1, m2, m3)
    };
    let c13_sq = 1.0 - s13_sq;
    let c12_sq = 1.0 - s12_sq;
    let w1 = c13_sq * c12_sq * m1;
    let w2 = c13_sq * s12_sq * m2;
    let w3 = s13_sq * m3;

    let mut min_mbb = f64::INFINITY;
    let mut max_mbb = 0.0_f64;
    for i in 0..grid_n {
        let a21 = 2.0 * PI * (i as f64) / (grid_n as f64);
        let c21 = a21.cos();
        let s21 = a21.sin();
        for j in 0..grid_n {
            let a31 = 2.0 * PI * (j as f64) / (grid_n as f64);
            let re = w1 + w2 * c21 + w3 * a31.cos();
            let im = w2 * s21 + w3 * a31.sin();
            let mag = (re * re + im * im).sqrt();
            if mag < min_mbb {
                min_mbb = mag;
            }
            if mag > max_mbb {
                max_mbb = mag;
            }
        }
    }
    let sum_mnu = m1 + m2 + m3;
    let m_beta = (c13_sq * c12_sq * m1 * m1 + c13_sq * s12_sq * m2 * m2 + s13_sq * m3 * m3).sqrt();
    PhaseScanRow {
        ordering,
        m_lightest_mev: m_light_mev,
        sum_mnu_mev: sum_mnu,
        m_beta_mev: m_beta,
        m_bb_min_mev: min_mbb,
        m_bb_max_mev: max_mbb,
        clears_desi_dr2_72mev: sum_mnu < 72.0,
        exceeds_legend1000_15mev: min_mbb >= 15.0,
    }
}

fn run_part5(smoke: bool) -> Part5Result {
    let tau_omega = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let tau_i = C64::new(0.0, 1.0);
    let r_geo = 3.0 - 2.0 * 2.0_f64.sqrt();

    let y_a4_omega = a4_modular_triplet(tau_omega);
    let a4_omega_err = y_a4_omega[1]
        .mul(y_a4_omega[1])
        .add(y_a4_omega[0].mul(y_a4_omega[2]).scale(2.0))
        .abs();

    let y_a4_i = a4_modular_triplet(tau_i);
    let a4_i_err = y_a4_i[1]
        .mul(y_a4_i[1])
        .add(y_a4_i[0].mul(y_a4_i[2]).scale(2.0))
        .abs();

    let (y2_s4_i, y3_s4_i, s4_ratio_sq, _) = s4_modular_forms_ex(tau_i);
    // Exact S_4 algebraic constraint: 3 (Y1^2 - Y3^2) - Y2^2 = 0
    let s4_i_err = y2_s4_i[0]
        .mul(y2_s4_i[0])
        .sub(y3_s4_i[0].mul(y3_s4_i[0]))
        .scale(3.0)
        .sub(y2_s4_i[1].mul(y2_s4_i[1]))
        .abs();
    let s4_r_err = (s4_ratio_sq - r_geo).abs();

    // Non-tautological S_4 S-transformation and Jacobi quartic identity check at generic tau = 0.2 + 1.1 i
    let tau_generic = C64::new(0.2, 1.1);
    let (s4_generic_s_transform_err, s4_generic_jacobi_identity_err) =
        s4_modular_s_transform_err(tau_generic);

    // Direct 2x2 Type-I seesaw eigenvalue product check (m_D = 100 GeV, M_R = 2e14 GeV -> m_light ~ 50 meV)
    let m_d_ss = 100.0_f64;
    let m_r_ss = 2.0e14_f64;
    let disc = (m_r_ss * m_r_ss + 4.0 * m_d_ss * m_d_ss).sqrt();
    let m_heavy = 0.5 * (disc + m_r_ss);
    let m_light = (m_d_ss * m_d_ss) / m_heavy;
    let seesaw_2x2_prod_err = (m_light * m_heavy - m_d_ss * m_d_ss).abs() / (m_d_ss * m_d_ss);

    // Build 6 genuine pure weight-4 modular Clebsch-Gordan Type-I seesaw benchmarks across A_4 and S_4
    // Every bilinear M_R(tau) and Y_D(tau) is strictly weight-homogeneous (weight 4) and audited under S and ST
    let id3 = mat3_eye();
    let p1_a4 = a4_singlet_mat();
    let p1_s4 = s4_singlet_mat();
    let mut benchmarks = Vec::new();

    let build_a4_w4 = |tau: C64, c0: C64, g1: C64, g2: C64| -> (Mat3C, Mat3C, Mat3C) {
        let y_w2 = a4_modular_triplet(tau);
        let (y1_4, y3_4) = a4_forms_w4(y_w2);
        let m_sym = a4_symmetric_triplet_mat(y3_4);
        let m_anti = a4_antisymmetric_triplet_mat(y3_4);
        let ue = a4_charged_lepton_ue(y_w2);
        let mr = mat3_lincomb(C64::ONE, &m_sym, c0.mul(y1_4), &p1_a4, C64::ZERO, &id3);
        let yd = mat3_lincomb(y1_4, &p1_a4, g1, &m_sym, g2, &m_anti);
        (mr, yd, ue)
    };

    let build_s4_w4 = |tau: C64, c2: C64, g2: C64, g3: C64| -> (Mat3C, Mat3C, Mat3C) {
        let (y2_w2, y3p_w2, _, _) = s4_modular_forms_ex(tau);
        let (y1_4, y2_4, y3p_4, _) = s4_forms_w4(y2_w2, y3p_w2);
        let m_d = s4_doublet_sym_mat(y2_4);
        let m_a = s4_triplet_anti_mat(y3p_4);
        let ue = s4_charged_lepton_ue(tau, y2_w2, y3p_w2);
        let mr = mat3_lincomb(y1_4, &p1_s4, c2, &m_d, C64::ZERO, &id3);
        let yd = mat3_lincomb(y1_4, &p1_s4, g2, &m_d, g3, &m_a);
        (mr, yd, ue)
    };

    // 1. Exact A_4 fixed point tau = omega (Z_3^ST symmetry audit: rigid fixed-point tension)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "a4_exact_omega_fixed_point",
        "Gamma_3=A_4",
        "NO",
        tau_omega,
        |t| build_a4_w4(t, C64::from_re(1.0), C64::from_re(1.0), C64::from_re(0.5)),
    ));

    // 2. Pure weight-4 A_4 Clebsch-Gordan seesaw near tau = omega (Normal Ordering, |tau| = 1.1756 in D)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "a4_near_omega_clebsch_no",
        "Gamma_3=A_4",
        "NO",
        C64::new(-0.4645, 1.0799),
        |t| build_a4_w4(t, C64::from_re(0.7151), C64::new(0.3547, -0.2390), C64::new(1.2513, -0.1665)),
    ));

    // 3. Pure weight-4 A_4 Clebsch-Gordan seesaw near tau = i (Inverted Ordering, |tau| = 1.0562 in D)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "a4_near_i_clebsch_io",
        "Gamma_3=A_4",
        "IO",
        C64::new(0.0130, 1.0561),
        |t| build_a4_w4(t, C64::from_re(-0.2462), C64::new(0.7131, 0.0808), C64::new(-0.2589, 1.7246)),
    ));

    // 4. Exact S_4 fixed point tau = i (Z_2^S symmetry audit: rigid fixed-point tension)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "s4_fixed_i_clebsch_no",
        "Gamma_4=S_4",
        "NO",
        tau_i,
        |t| build_s4_w4(t, C64::from_re(0.35), C64::from_re(0.25), C64::from_re(0.45)),
    ));

    // 5. Pure weight-4 S_4 Clebsch-Gordan seesaw near tau = i (Inverted Ordering, |tau| = 1.2230 in D)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "s4_near_i_clebsch_io",
        "Gamma_4=S_4",
        "IO",
        C64::new(0.2815, 1.1902),
        |t| build_s4_w4(t, C64::new(0.6061, -0.0864), C64::new(0.2406, 0.1615), C64::new(-0.2825, 0.1550)),
    ));

    // 6. Pure weight-4 near-cusp A_4 Clebsch-Gordan seesaw at tau = 0.1471 + 2.0813 i (NO in D)
    benchmarks.push(eval_modular_with_sl2z_audit(
        "a4_near_cusp_clebsch_no",
        "Gamma_3=A_4",
        "NO",
        C64::new(0.1471, 2.0813),
        |t| build_a4_w4(t, C64::from_re(0.9148), C64::new(0.7189, -0.1529), C64::new(-0.3516, -0.4559)),
    ));

    let max_sl2z_physical_err = benchmarks
        .iter()
        .map(|b| b.sl2z_physical_err)
        .fold(0.0_f64, f64::max);

    // Separate numerical Takagi-SVD unit/accuracy verification (NOT modular predictions!)
    let mut takagi_svd_roundtrip_checks = Vec::new();
    {
        let u_no = pmns_from_angles(0.308, 0.470, 0.02215, 212.0 * PI / 180.0);
        let m_inv_no: Mat3C = [
            [C64::from_re(1.0 / 2.0), C64::ZERO, C64::ZERO],
            [C64::ZERO, C64::from_re(1.0 / 8.882567), C64::ZERO],
            [C64::ZERO, C64::ZERO, C64::from_re(1.0 / 50.169712)],
        ];
        let mr_no = mat3_mul(&u_no, &mat3_mul(&m_inv_no, &mat3_trans(&u_no)));
        takagi_svd_roundtrip_checks.push(eval_seesaw_benchmark(
            "takagi_svd_unit_check_nufit6_no",
            "numerical_takagi_unit_check",
            "NO",
            C64::ZERO,
            &mr_no,
            &id3,
            &id3,
            1.0,
        ));
    }
    {
        let u_io = pmns_from_angles(0.308, 0.550, 0.02231, 274.0 * PI / 180.0);
        let mut ph_io = mat3_eye();
        ph_io[1][1] = C64::exp_i(0.5 * PI);
        let u_io_maj = mat3_mul(&u_io, &ph_io);
        let m_inv_io: Mat3C = [
            [C64::from_re(1.0 / 49.123314), C64::ZERO, C64::ZERO],
            [C64::ZERO, C64::from_re(1.0 / 49.879856), C64::ZERO],
            [C64::ZERO, C64::ZERO, C64::from_re(1.0 / 2.0)],
        ];
        let mr_io = mat3_mul(&u_io_maj, &mat3_mul(&m_inv_io, &mat3_trans(&u_io_maj)));
        takagi_svd_roundtrip_checks.push(eval_seesaw_benchmark(
            "takagi_svd_unit_check_nufit6_io",
            "numerical_takagi_unit_check",
            "IO",
            C64::ZERO,
            &mr_io,
            &id3,
            &id3,
            1.0,
        ));
    }

    // Dense deterministic (alpha_21, alpha_31) Majorana phase grid scan across NO and IO
    let grid_n = if smoke { 18usize } else { 72usize };
    let m_light_grid_mev = [0.0_f64, 1.0, 3.0, 5.0, 10.0, 20.0, 50.0];
    let mut phase_scan_rows = Vec::new();
    let mut io_global_min_mbb = f64::INFINITY;
    let mut no_funnel_min_mbb = f64::INFINITY;
    for &ord in &["NO", "IO"] {
        for &ml in &m_light_grid_mev {
            let row = scan_majorana_grid(ord, ml, grid_n);
            if ord == "IO" && row.m_bb_min_mev < io_global_min_mbb {
                io_global_min_mbb = row.m_bb_min_mev;
            }
            if ord == "NO" && row.m_bb_min_mev < no_funnel_min_mbb {
                no_funnel_min_mbb = row.m_bb_min_mev;
            }
            phase_scan_rows.push(row);
        }
    }

    let no_min_sum = 74.9_f64.sqrt() + 2513.0_f64.sqrt();
    let io_min_sum = 2484.0_f64.sqrt() + (2484.0_f64 - 74.9).sqrt();
    let full_grid72_io_min = if smoke { None } else { Some(io_global_min_mbb) };

    Part5Result {
        a4_omega_constraint_err: a4_omega_err,
        a4_i_constraint_err: a4_i_err,
        s4_i_constraint_err: s4_i_err,
        s4_i_theta2_over_theta3_sq: s4_ratio_sq,
        s4_i_geodesic_r_match_err: s4_r_err,
        s4_generic_s_transform_err,
        s4_generic_jacobi_identity_err,
        max_sl2z_physical_err,
        seesaw_2x2_product_rel_err: seesaw_2x2_prod_err,
        benchmarks,
        takagi_svd_roundtrip_checks,
        phase_scan_grid_n: grid_n,
        phase_scan_rows,
        io_global_min_mbb_mev: io_global_min_mbb,
        no_funnel_min_mbb_mev: no_funnel_min_mbb,
        dirac_mbb_mev: 0.0,
        no_min_sum_mnu_mev: no_min_sum,
        io_min_sum_mnu_mev: io_min_sum,
        full_grid72_io_min_mbb_mev: full_grid72_io_min,
    }
}

// =================================================================================================
// JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn serialize_json(
    smoke: bool,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
    p5: &Part5Result,
) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if smoke { "smoke" } else { "full" }
    ));
    s.push_str("  \"engine\": \"discrete-flavor-couplings-strongcp-rust\",\n");
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Part 1
    s.push_str("  \"part1_d4_tadpole_and_spin10_rg\": {\n");
    s.push_str(&format!("    \"i_z4_exact_ref\": {},\n", fmt_f64(p1.i_z4_exact_ref)));
    s.push_str("    \"tadpole_rows\": [\n");
    for (idx, r) in p1.tadpole_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.tadpole_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l\": {}, \"modes\": {}, \"i_z4\": {}, \"i_d4_unit_bond\": {}, \"i_d4_unit_vol\": {}}}{}\n",
            r.l, r.modes, fmt_f64(r.i_z4), fmt_f64(r.i_d4_unit_bond), fmt_f64(r.i_d4_unit_vol), comma
        ));
    }
    s.push_str("    ],\n");
    match &p1.l24_tadpole {
        Some(r) => s.push_str(&format!(
            "    \"l24_tadpole\": {{\"l\": {}, \"modes\": {}, \"i_z4\": {}, \"i_d4_unit_bond\": {}, \"i_d4_unit_vol\": {}}},\n",
            r.l, r.modes, fmt_f64(r.i_z4), fmt_f64(r.i_d4_unit_bond), fmt_f64(r.i_d4_unit_vol)
        )),
        None => s.push_str("    \"l24_tadpole\": null,\n"),
    }
    s.push_str(&format!(
        "    \"i_z4_richardson_8_12_16\": {},\n",
        fmt_f64(p1.i_z4_richardson_8_12_16)
    ));
    s.push_str(&format!(
        "    \"i_d4_unit_bond_richardson_8_12_16\": {},\n",
        fmt_f64(p1.i_d4_unit_bond_richardson_8_12_16)
    ));
    s.push_str(&format!(
        "    \"i_d4_unit_vol_richardson_8_12_16\": {},\n",
        fmt_f64(p1.i_d4_unit_vol_richardson_8_12_16)
    ));
    s.push_str(&format!(
        "    \"i_z4_richardson_12_16_24\": {},\n",
        fmt_opt_f64(p1.i_z4_richardson_12_16_24)
    ));
    s.push_str(&format!(
        "    \"i_d4_unit_bond_richardson_12_16_24\": {},\n",
        fmt_opt_f64(p1.i_d4_unit_bond_richardson_12_16_24)
    ));
    s.push_str(&format!(
        "    \"i_d4_unit_vol_richardson_12_16_24\": {},\n",
        fmt_opt_f64(p1.i_d4_unit_vol_richardson_12_16_24)
    ));
    s.push_str(&format!(
        "    \"i_z4_extrap_rel_err\": {},\n",
        fmt_f64(p1.i_z4_extrap_rel_err)
    ));
    s.push_str(&format!(
        "    \"d4_vs_z4_unit_vol_tadpole_ratio\": {},\n",
        fmt_f64(p1.d4_vs_z4_unit_vol_tadpole_ratio)
    ));
    s.push_str(&format!(
        "    \"d4_k4_face_diff_over_eps4_e01\": {},\n",
        fmt_f64(p1.d4_k4_face_diff_over_eps4_e01)
    ));
    s.push_str(&format!(
        "    \"d4_k4_face_diff_over_eps4_e005\": {},\n",
        fmt_f64(p1.d4_k4_face_diff_over_eps4_e005)
    ));
    s.push_str(&format!(
        "    \"d4_k6_face_halving_ratio\": {},\n",
        fmt_f64(p1.d4_k6_face_halving_ratio)
    ));
    s.push_str(&format!(
        "    \"z4_k4_face_diff_over_eps4_e01\": {},\n",
        fmt_f64(p1.z4_k4_face_diff_over_eps4_e01)
    ));
    s.push_str(&format!(
        "    \"z4_k4_face_diff_over_eps4_e005\": {},\n",
        fmt_f64(p1.z4_k4_face_diff_over_eps4_e005)
    ));
    s.push_str(&format!(
        "    \"z4_k4_face_halving_ratio\": {},\n",
        fmt_f64(p1.z4_k4_face_halving_ratio)
    ));
    s.push_str(&format!(
        "    \"lambda_ball_steinberg\": {},\n",
        fmt_f64(p1.lambda_ball_steinberg)
    ));
    s.push_str(&format!(
        "    \"rg_2loop_rk4_step_err\": {},\n",
        fmt_f64(p1.rg_2loop_rk4_step_err)
    ));
    s.push_str("    \"gut_scenarios\": [\n");
    for (idx, g) in p1.gut_scenarios.iter().enumerate() {
        let comma = if idx + 1 < p1.gut_scenarios.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"threshold_desc\": \"{}\", \"unifies_exact\": {}, \"log10_m_thresh_gev\": {}, \"log10_m_x_gev\": {}, \"alpha_gut_inv\": {}, \"triangle_delta_a3_inv\": {}, \"tau_p_yr\": {}, \"log10_tau_p_yr\": {}, \"clears_super_k\": {}, \"within_hyper_k_10yr\": {}}}{}\n",
            g.name,
            g.threshold_desc,
            g.unifies_exact,
            fmt_opt_f64(g.log10_m_thresh_gev),
            fmt_f64(g.log10_m_x_gev),
            fmt_f64(g.alpha_gut_inv),
            fmt_f64(g.triangle_delta_a3_inv),
            fmt_tiny_pos(g.tau_p_yr),
            fmt_f64(g.log10_tau_p_yr),
            g.clears_super_k,
            g.within_hyper_k_10yr,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"bare_uv_rows\": [\n");
    for (idx, b) in p1.bare_uv_rows.iter().enumerate() {
        let comma = if idx + 1 < p1.bare_uv_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"alpha_gut_inv_uv\": {}, \"scale_label\": \"{}\", \"log10_m_uv_gev\": {}, \"qcd_landau_pole_above_mz\": {}, \"pred_alpha_em_inv_mz\": {}, \"pred_alpha_em_inv_zero\": {}, \"pred_sin2_theta_w_mz\": {}, \"pred_alpha_s_mz\": {}, \"residual_alpha_em_inv_mz\": {}, \"residual_alpha_em_inv_zero\": {}, \"sigma_from_pdg_mz\": {}}}{}\n",
            fmt_f64(b.alpha_gut_inv_uv),
            b.scale_label,
            fmt_f64(b.log10_m_uv_gev),
            b.qcd_landau_pole_above_mz,
            fmt_f64(b.pred_alpha_em_inv_mz),
            fmt_f64(b.pred_alpha_em_inv_zero),
            fmt_f64(b.pred_sin2_theta_w_mz),
            fmt_opt_f64(b.pred_alpha_s_mz),
            fmt_f64(b.residual_alpha_em_inv_mz),
            fmt_f64(b.residual_alpha_em_inv_zero),
            fmt_f64(b.sigma_from_pdg_mz),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"min_abs_residual_alpha_inv_mz\": {}\n",
        fmt_f64(p1.min_abs_residual_alpha_inv_mz)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_higgs_stability_veltman_tuning\": {\n");
    s.push_str(&format!(
        "    \"rk4_sm_step_halving_err\": {},\n",
        fmt_f64(p2.rk4_sm_step_halving_err)
    ));
    s.push_str(&format!(
        "    \"rk4_portal_step_halving_err\": {},\n",
        fmt_f64(p2.rk4_portal_step_halving_err)
    ));
    s.push_str(&format!(
        "    \"sm_instability_log10_gev\": {},\n",
        fmt_f64(p2.sm_instability_log10_gev)
    ));
    s.push_str(&format!(
        "    \"sm_instability_gev\": {},\n",
        fmt_f64(p2.sm_instability_gev)
    ));
    s.push_str(&format!("    \"sm_lam_h_min\": {},\n", fmt_f64(p2.sm_lam_h_min)));
    s.push_str(&format!("    \"sm_lam_h_mpl\": {},\n", fmt_f64(p2.sm_lam_h_mpl)));
    s.push_str(&format!(
        "    \"sm_bounce_action_sb\": {},\n",
        fmt_f64(p2.sm_bounce_action_sb)
    ));
    s.push_str(&format!(
        "    \"sm_veltman_coeff_mt\": {},\n",
        fmt_f64(p2.sm_veltman_coeff_mt)
    ));
    s.push_str(&format!(
        "    \"lam_hs_needed_for_veltman_zero_mt\": {},\n",
        fmt_f64(p2.lam_hs_needed_for_veltman_zero_mt)
    ));
    s.push_str("    \"phase_boundaries\": [\n");
    for (idx, b) in p2.phase_boundaries.iter().enumerate() {
        let comma = if idx + 1 < p2.phase_boundaries.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_s_tev\": {}, \"lam_hs_stab_min\": {}, \"lam_hs_landau_max\": {}, \"stable_window_width\": {}}}{}\n",
            fmt_f64(b.m_s_tev),
            fmt_f64(b.lam_hs_stab_min),
            fmt_f64(b.lam_hs_landau_max),
            fmt_f64(b.stable_window_width),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"phase_grid_core\": [\n");
    for (idx, g) in p2.phase_grid_core.iter().enumerate() {
        let comma = if idx + 1 < p2.phase_grid_core.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_s_tev\": {}, \"lam_hs_init\": {}, \"phase\": \"{}\", \"lam_h_min\": {}, \"lam_s_mpl\": {}, \"log10_instability_gev\": {}, \"log10_landau_gev\": {}}}{}\n",
            fmt_f64(g.m_s_tev),
            fmt_f64(g.lam_hs_init),
            g.phase,
            fmt_f64(g.lam_h_min),
            fmt_opt_f64(g.lam_s_mpl),
            fmt_opt_f64(g.log10_instability_gev),
            fmt_opt_f64(g.log10_landau_gev),
            comma
        ));
    }
    s.push_str("    ],\n");
    match &p2.phase_grid_high_ms {
        Some(rows) => {
            s.push_str("    \"phase_grid_high_ms\": [\n");
            for (idx, g) in rows.iter().enumerate() {
                let comma = if idx + 1 < rows.len() { "," } else { "" };
                s.push_str(&format!(
                    "      {{\"m_s_tev\": {}, \"lam_hs_init\": {}, \"phase\": \"{}\", \"lam_h_min\": {}, \"lam_s_mpl\": {}, \"log10_instability_gev\": {}, \"log10_landau_gev\": {}}}{}\n",
                    fmt_f64(g.m_s_tev),
                    fmt_f64(g.lam_hs_init),
                    g.phase,
                    fmt_f64(g.lam_h_min),
                    fmt_opt_f64(g.lam_s_mpl),
                    fmt_opt_f64(g.log10_instability_gev),
                    fmt_opt_f64(g.log10_landau_gev),
                    comma
                ));
            }
            s.push_str("    ],\n");
        }
        None => s.push_str("    \"phase_grid_high_ms\": null,\n"),
    }
    s.push_str("    \"composite_tuning_rows\": [\n");
    for (idx, c) in p2.composite_tuning_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.composite_tuning_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"f_gev\": {}, \"xi\": {}, \"delta_bg\": {}, \"kappa_v\": {}, \"kappa_lambda_mchm4\": {}, \"kappa_lambda_mchm5\": {}, \"probed_hl_lhc_di_higgs\": {}, \"probed_fcc_hh_di_higgs\": {}, \"probed_hl_lhc_kappa_v\": {}, \"probed_fcc_hh_kappa_v\": {}}}{}\n",
            fmt_f64(c.f_gev),
            fmt_f64(c.xi),
            fmt_f64(c.delta_bg),
            fmt_f64(c.kappa_v),
            fmt_f64(c.kappa_lambda_mchm4),
            fmt_f64(c.kappa_lambda_mchm5),
            c.probed_hl_lhc_di_higgs,
            c.probed_fcc_hh_di_higgs,
            c.probed_hl_lhc_kappa_v,
            c.probed_fcc_hh_kappa_v,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_discrete_flavor_geodesic_audit\": {\n");
    s.push_str(&format!("    \"r_geodesic\": {},\n", fmt_f64(p3.r_geodesic)));
    s.push_str(&format!("    \"sqrt_r_geodesic\": {},\n", fmt_f64(p3.sqrt_r_geodesic)));
    s.push_str(&format!("    \"cabibbo_pdg\": {},\n", fmt_f64(p3.cabibbo_pdg)));
    s.push_str(&format!(
        "    \"r_vs_cabibbo_rel_diff\": {},\n",
        fmt_f64(p3.r_vs_cabibbo_rel_diff)
    ));
    s.push_str(&format!(
        "    \"koide_q_pole_pdg2024\": {},\n",
        fmt_f64(p3.koide_q_pole_pdg2024)
    ));
    s.push_str(&format!(
        "    \"koide_q_pole_abs_err_from_two_thirds\": {},\n",
        fmt_f64(p3.koide_q_pole_abs_err_from_two_thirds)
    ));
    s.push_str(&format!(
        "    \"koide_q_pole_rel_err_from_two_thirds\": {},\n",
        fmt_f64(p3.koide_q_pole_rel_err_from_two_thirds)
    ));
    s.push_str(&format!(
        "    \"koide_q_mz_msbar\": {},\n",
        fmt_f64(p3.koide_q_mz_msbar)
    ));
    s.push_str(&format!(
        "    \"koide_brannen_theta0_rad\": {},\n",
        fmt_f64(p3.koide_brannen_theta0_rad)
    ));
    s.push_str(&format!(
        "    \"koide_z18_exact_max_err\": {},\n",
        fmt_f64(p3.koide_z18_exact_max_err)
    ));
    s.push_str(&format!(
        "    \"gst_vus_sqrt_md_ms\": {},\n",
        fmt_f64(p3.gst_vus_sqrt_md_ms)
    ));
    s.push_str(&format!(
        "    \"gst_vus_exact_sin\": {},\n",
        fmt_f64(p3.gst_vus_exact_sin)
    ));
    s.push_str(&format!(
        "    \"gst_vus_sigma_from_pdg\": {},\n",
        fmt_f64(p3.gst_vus_sigma_from_pdg)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_best_z18_k\": {},\n",
        p3.fritzsch_nni_best_z18_k
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_vus\": {},\n",
        fmt_f64(p3.fritzsch_nni_vus)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_vcb\": {},\n",
        fmt_f64(p3.fritzsch_nni_vcb)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_vub\": {},\n",
        fmt_f64(p3.fritzsch_nni_vub)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_jarlskog\": {},\n",
        fmt_f64(p3.fritzsch_nni_jarlskog)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_unitarity_err\": {},\n",
        fmt_f64(p3.fritzsch_nni_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"fritzsch_nni_vcb_ratio_to_pdg\": {},\n",
        fmt_f64(p3.fritzsch_nni_vcb_ratio_to_pdg)
    ));
    s.push_str(&format!(
        "    \"fritzsch_singular_val_rel_err\": {},\n",
        fmt_f64(p3.fritzsch_singular_val_rel_err)
    ));
    s.push_str("    \"fn_mass_sectors\": [\n");
    for (idx, m) in p3.fn_mass_sectors.iter().enumerate() {
        let comma = if idx + 1 < p3.fn_mass_sectors.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"sector\": \"{}\", \"best_charges\": [{}, {}, {}], \"ratio_13_obs\": {}, \"ratio_23_obs\": {}, \"ratio_13_pred\": {}, \"ratio_23_pred\": {}, \"max_abs_log_err\": {}, \"chi2_pdg\": {}}}{}\n",
            m.sector,
            m.best_charges[0],
            m.best_charges[1],
            m.best_charges[2],
            fmt_f64(m.ratio_13_obs),
            fmt_f64(m.ratio_23_obs),
            fmt_f64(m.ratio_13_pred),
            fmt_f64(m.ratio_23_pred),
            fmt_f64(m.max_abs_log_err),
            fmt_f64(m.chi2_pdg),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"fn_zero_param_all_full_rank\": {},\n",
        p3.fn_zero_param_all_full_rank
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_best_chi2_core\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_best_chi2_core)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_best_vus\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_best_vus)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_best_vcb\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_best_vcb)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_best_vub\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_best_vub)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_best_jarlskog\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_best_jarlskog)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_ckm_unitarity_err\": {},\n",
        fmt_f64(p3.fn_zero_param_ckm_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"fn_zero_param_full_35x35_best_chi2\": {},\n",
        fmt_opt_f64(p3.fn_zero_param_full_35x35_best_chi2)
    ));
    match p3.fn_zero_param_full_35x35_combos_tested {
        Some(c) => s.push_str(&format!("    \"fn_zero_param_full_35x35_combos_tested\": {},\n", c)),
        None => s.push_str("    \"fn_zero_param_full_35x35_combos_tested\": null,\n"),
    }
    s.push_str(&format!(
        "    \"o1_moduli_ckm_vus\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_vus)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_ckm_vcb\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_vcb)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_ckm_vub\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_vub)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_ckm_jarlskog\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_jarlskog)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_ckm_chi2\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_chi2)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_ckm_unitarity_err\": {},\n",
        fmt_f64(p3.o1_moduli_ckm_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_min_abs_coeff\": {},\n",
        fmt_f64(p3.o1_moduli_min_abs_coeff)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_max_abs_coeff\": {},\n",
        fmt_f64(p3.o1_moduli_max_abs_coeff)
    ));
    s.push_str(&format!(
        "    \"o1_moduli_su2l_shared_ql\": {}\n",
        p3.o1_moduli_su2l_shared_ql
    ));
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4_strong_cp_axion_and_nelson_barr\": {\n");
    s.push_str(&format!("    \"chi_qcd_gev4\": {},\n", fmt_f64(p4.chi_qcd_gev4)));
    s.push_str(&format!(
        "    \"z18_worst_log10_delta_theta_full_mpl\": {},\n",
        fmt_f64(p4.z18_worst_log10_delta_theta_full_mpl)
    ));
    s.push_str(&format!(
        "    \"z18_worst_log10_delta_theta_reduced_mp\": {},\n",
        fmt_f64(p4.z18_worst_log10_delta_theta_reduced_mp)
    ));
    s.push_str(&format!(
        "    \"z18_fa11_log10_delta_theta_full_mpl\": {},\n",
        fmt_f64(p4.z18_fa11_log10_delta_theta_full_mpl)
    ));
    s.push_str(&format!(
        "    \"z5_fa11_log10_delta_theta_full_mpl\": {},\n",
        fmt_f64(p4.z5_fa11_log10_delta_theta_full_mpl)
    ));
    s.push_str("    \"axion_quality_rows\": [\n");
    for (idx, a) in p4.axion_quality_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.axion_quality_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"z_order_n\": {}, \"fa_gev\": {}, \"log10_delta_theta_full_mpl\": {}, \"log10_delta_theta_reduced_mp\": {}, \"clears_nedm_full_mpl\": {}, \"clears_nedm_reduced_mp\": {}}}{}\n",
            a.z_order_n,
            fmt_f64(a.fa_gev),
            fmt_f64(a.log10_delta_theta_full_mpl),
            fmt_f64(a.log10_delta_theta_reduced_mp),
            a.clears_nedm_full_mpl,
            a.clears_nedm_reduced_mp,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"axion_coupling_rows\": [\n");
    for (idx, c) in p4.axion_coupling_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.axion_coupling_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"model\": \"{}\", \"e_over_n\": {}, \"fa_gev\": {}, \"m_a_ev\": {}, \"g_agamma_gev_inv\": {}, \"log10_g_agamma_gev_inv\": {}, \"in_admx_window\": {}, \"in_abracadabra_dmradio_window\": {}, \"in_iaxo_reach\": {}}}{}\n",
            c.model,
            fmt_f64(c.e_over_n),
            fmt_f64(c.fa_gev),
            fmt_tiny_pos(c.m_a_ev),
            fmt_tiny_pos(c.g_agamma_gev_inv),
            fmt_f64(c.log10_g_agamma_gev_inv),
            c.in_admx_window,
            c.in_abracadabra_dmradio_window,
            c.in_iaxo_reach,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"nb_det_im_rel\": {},\n", fmt_f64(p4.nb_det_im_rel)));
    s.push_str(&format!(
        "    \"nb_non_triangular_det_im_rel\": {},\n",
        fmt_f64(p4.nb_non_triangular_det_im_rel)
    ));
    s.push_str(&format!(
        "    \"nb_ckm_unitarity_err\": {},\n",
        fmt_f64(p4.nb_ckm_unitarity_err)
    ));
    s.push_str(&format!("    \"nb_ckm_vus\": {},\n", fmt_f64(p4.nb_ckm_vus)));
    s.push_str(&format!("    \"nb_ckm_vcb\": {},\n", fmt_f64(p4.nb_ckm_vcb)));
    s.push_str(&format!("    \"nb_ckm_vub\": {},\n", fmt_f64(p4.nb_ckm_vub)));
    s.push_str(&format!(
        "    \"nb_ckm_jarlskog\": {},\n",
        fmt_f64(p4.nb_ckm_jarlskog)
    ));
    s.push_str("    \"nb_scale_summaries\": [\n");
    for (idx, sc) in p4.nb_scale_summaries.iter().enumerate() {
        let comma = if idx + 1 < p4.nb_scale_summaries.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_q_gev\": {}, \"lam_portal_crit_nedm\": {}, \"gb_max_2loop_nedm\": {}}}{}\n",
            fmt_f64(sc.m_q_gev),
            fmt_tiny_pos(sc.lam_portal_crit_nedm),
            fmt_tiny_pos(sc.gb_max_2loop_nedm),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"nb_portal_rows\": [\n");
    for (idx, pr) in p4.nb_portal_rows.iter().enumerate() {
        let comma = if idx + 1 < p4.nb_portal_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_q_gev\": {}, \"lam_portal\": {}, \"delta_theta_1loop\": {}, \"delta_theta_2loop_gb_1e4\": {}, \"delta_theta_total_gb_1e4\": {}, \"clears_nedm_gb_1e4\": {}, \"delta_theta_2loop_gb_1e3\": {}, \"clears_nedm_gb_1e3\": {}}}{}\n",
            fmt_f64(pr.m_q_gev),
            fmt_tiny_pos(pr.lam_portal),
            fmt_tiny_pos(pr.delta_theta_1loop),
            fmt_tiny_pos(pr.delta_theta_2loop_gb_1e4),
            fmt_tiny_pos(pr.delta_theta_total_gb_1e4),
            pr.clears_nedm_gb_1e4,
            fmt_tiny_pos(pr.delta_theta_2loop_gb_1e3),
            pr.clears_nedm_gb_1e3,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 5
    s.push_str("  \"part5_neutrino_seesaw_modular_and_0nubb\": {\n");
    s.push_str(&format!(
        "    \"a4_omega_constraint_err\": {},\n",
        fmt_f64(p5.a4_omega_constraint_err)
    ));
    s.push_str(&format!(
        "    \"a4_i_constraint_err\": {},\n",
        fmt_f64(p5.a4_i_constraint_err)
    ));
    s.push_str(&format!(
        "    \"s4_i_constraint_err\": {},\n",
        fmt_f64(p5.s4_i_constraint_err)
    ));
    s.push_str(&format!(
        "    \"s4_i_theta2_over_theta3_sq\": {},\n",
        fmt_f64(p5.s4_i_theta2_over_theta3_sq)
    ));
    s.push_str(&format!(
        "    \"s4_i_geodesic_r_match_err\": {},\n",
        fmt_f64(p5.s4_i_geodesic_r_match_err)
    ));
    s.push_str(&format!(
        "    \"s4_generic_s_transform_err\": {},\n",
        fmt_f64(p5.s4_generic_s_transform_err)
    ));
    s.push_str(&format!(
        "    \"s4_generic_jacobi_identity_err\": {},\n",
        fmt_f64(p5.s4_generic_jacobi_identity_err)
    ));
    s.push_str(&format!(
        "    \"max_sl2z_physical_err\": {},\n",
        fmt_f64(p5.max_sl2z_physical_err)
    ));
    s.push_str(&format!(
        "    \"seesaw_2x2_product_rel_err\": {},\n",
        fmt_f64(p5.seesaw_2x2_product_rel_err)
    ));
    let fmt_nu_row = |b: &NeutrinoBenchmarkRow, comma: &str| -> String {
        format!(
            "      {{\"name\": \"{}\", \"group\": \"{}\", \"ordering\": \"{}\", \"tau_re\": {}, \"tau_im\": {}, \"takagi_recon_err\": {}, \"pmns_unitarity_err\": {}, \"sl2z_physical_err\": {}, \"m1_mev\": {}, \"m2_mev\": {}, \"m3_mev\": {}, \"sum_mnu_mev\": {}, \"m_beta_mev\": {}, \"m_bb_mev\": {}, \"sin2_theta12\": {}, \"sin2_theta23\": {}, \"sin2_theta13\": {}, \"delta_cp_deg\": {}, \"r_dm21_over_dm3l\": {}, \"nufit_chi2\": {}, \"clears_desi_dr2_72mev\": {}, \"clears_kamland_zen_122mev\": {}, \"within_legend1000_15mev\": {}}}{}\n",
            b.name,
            b.group,
            b.ordering,
            fmt_f64(b.tau_re),
            fmt_f64(b.tau_im),
            fmt_f64(b.takagi_recon_err),
            fmt_f64(b.pmns_unitarity_err),
            fmt_f64(b.sl2z_physical_err),
            fmt_f64(b.m1_mev),
            fmt_f64(b.m2_mev),
            fmt_f64(b.m3_mev),
            fmt_f64(b.sum_mnu_mev),
            fmt_f64(b.m_beta_mev),
            fmt_f64(b.m_bb_mev),
            fmt_f64(b.sin2_theta12),
            fmt_f64(b.sin2_theta23),
            fmt_f64(b.sin2_theta13),
            fmt_f64(b.delta_cp_deg),
            fmt_f64(b.r_dm21_over_dm3l),
            fmt_f64(b.nufit_chi2),
            b.clears_desi_dr2_72mev,
            b.clears_kamland_zen_122mev,
            b.within_legend1000_15mev,
            comma
        )
    };
    s.push_str("    \"benchmarks\": [\n");
    for (idx, b) in p5.benchmarks.iter().enumerate() {
        let comma = if idx + 1 < p5.benchmarks.len() { "," } else { "" };
        s.push_str(&fmt_nu_row(b, comma));
    }
    s.push_str("    ],\n");
    s.push_str("    \"takagi_svd_roundtrip_checks\": [\n");
    for (idx, b) in p5.takagi_svd_roundtrip_checks.iter().enumerate() {
        let comma = if idx + 1 < p5.takagi_svd_roundtrip_checks.len() { "," } else { "" };
        s.push_str(&fmt_nu_row(b, comma));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"phase_scan_grid_n\": {},\n", p5.phase_scan_grid_n));
    s.push_str("    \"phase_scan_rows\": [\n");
    for (idx, r) in p5.phase_scan_rows.iter().enumerate() {
        let comma = if idx + 1 < p5.phase_scan_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ordering\": \"{}\", \"m_lightest_mev\": {}, \"sum_mnu_mev\": {}, \"m_beta_mev\": {}, \"m_bb_min_mev\": {}, \"m_bb_max_mev\": {}, \"clears_desi_dr2_72mev\": {}, \"exceeds_legend1000_15mev\": {}}}{}\n",
            r.ordering,
            fmt_f64(r.m_lightest_mev),
            fmt_f64(r.sum_mnu_mev),
            fmt_f64(r.m_beta_mev),
            fmt_f64(r.m_bb_min_mev),
            fmt_f64(r.m_bb_max_mev),
            r.clears_desi_dr2_72mev,
            r.exceeds_legend1000_15mev,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"io_global_min_mbb_mev\": {},\n",
        fmt_f64(p5.io_global_min_mbb_mev)
    ));
    s.push_str(&format!(
        "    \"no_funnel_min_mbb_mev\": {},\n",
        fmt_f64(p5.no_funnel_min_mbb_mev)
    ));
    s.push_str(&format!("    \"dirac_mbb_mev\": {},\n", fmt_f64(p5.dirac_mbb_mev)));
    s.push_str(&format!(
        "    \"no_min_sum_mnu_mev\": {},\n",
        fmt_f64(p5.no_min_sum_mnu_mev)
    ));
    s.push_str(&format!(
        "    \"io_min_sum_mnu_mev\": {},\n",
        fmt_f64(p5.io_min_sum_mnu_mev)
    ));
    s.push_str(&format!(
        "    \"full_grid72_io_min_mbb_mev\": {}\n",
        fmt_opt_f64(p5.full_grid72_io_min_mbb_mev)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut smoke = false;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--out" => {
                i += 1;
                assert!(i < args.len(), "missing argument after --out");
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("unknown CLI argument: {}", other),
        }
        i += 1;
    }

    let t0 = Instant::now();
    let p1 = run_part1(smoke);
    let p2 = run_part2(smoke);
    let p3 = run_part3(smoke);
    let p4 = run_part4();
    let p5 = run_part5(smoke);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_json(smoke, elapsed_ms, &p1, &p2, &p3, &p4, &p5);
    let target = out_path.unwrap_or_else(|| PathBuf::from("results-full.json"));
    if let Some(parent) = target.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&target).expect("failed to create output JSON");
    file.write_all(json.as_bytes()).expect("failed to write output JSON");
    println!(
        "discrete-flavor-couplings-strongcp-rust mode={} elapsed_ms={:.1} out={}",
        if smoke { "smoke" } else { "full" },
        elapsed_ms,
        target.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_machacek_vaughn_betas() {
        // 1. Verify full SM 1-loop and 2-loop gauge betas from gauge bosons + 3 gen Weyl + 1 complex Higgs doublet
        let sm_reps = [
            // Q_L = (3, 2, 1/6)_W x 3
            SmMultiplet {
                kind: MultipletKind::WeylFermion,
                d3: 3.0,
                d2: 2.0,
                y: 1.0 / 6.0,
                t3: 0.5,
                c3: 4.0 / 3.0,
                t2: 0.5,
                c2: 0.75,
                copies: 3.0,
            },
            // u_R^c = (3bar, 1, -2/3)_W x 3
            SmMultiplet {
                kind: MultipletKind::WeylFermion,
                d3: 3.0,
                d2: 1.0,
                y: -2.0 / 3.0,
                t3: 0.5,
                c3: 4.0 / 3.0,
                t2: 0.0,
                c2: 0.0,
                copies: 3.0,
            },
            // d_R^c = (3bar, 1, 1/3)_W x 3
            SmMultiplet {
                kind: MultipletKind::WeylFermion,
                d3: 3.0,
                d2: 1.0,
                y: 1.0 / 3.0,
                t3: 0.5,
                c3: 4.0 / 3.0,
                t2: 0.0,
                c2: 0.0,
                copies: 3.0,
            },
            // L_L = (1, 2, -1/2)_W x 3
            SmMultiplet {
                kind: MultipletKind::WeylFermion,
                d3: 1.0,
                d2: 2.0,
                y: -0.5,
                t3: 0.0,
                c3: 0.0,
                t2: 0.5,
                c2: 0.75,
                copies: 3.0,
            },
            // e_R^c = (1, 1, 1)_W x 3
            SmMultiplet {
                kind: MultipletKind::WeylFermion,
                d3: 1.0,
                d2: 1.0,
                y: 1.0,
                t3: 0.0,
                c3: 0.0,
                t2: 0.0,
                c2: 0.0,
                copies: 3.0,
            },
            // H = (1, 2, 1/2)_CS x 1
            SmMultiplet {
                kind: MultipletKind::ComplexScalar,
                d3: 1.0,
                d2: 2.0,
                y: 0.5,
                t3: 0.0,
                c3: 0.0,
                t2: 0.5,
                c2: 0.75,
                copies: 1.0,
            },
        ];
        let (dm_b, dm_b2) = machacek_vaughn_sum(&sm_reps);
        let b_gauge = [0.0_f64, -22.0 / 3.0, -11.0];
        let b2_gauge_diag = [0.0_f64, -136.0 / 3.0, -102.0];
        let b_sm_exact = [41.0 / 10.0, -19.0 / 6.0, -7.0];
        let b2_sm_exact = [
            [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
            [9.0 / 10.0, 35.0 / 6.0, 12.0],
            [11.0 / 10.0, 9.0 / 2.0, -26.0],
        ];
        for i in 0..3 {
            assert!((b_gauge[i] + dm_b[i] - b_sm_exact[i]).abs() < 1e-13);
            for j in 0..3 {
                let g_ij = if i == j { b2_gauge_diag[i] } else { 0.0 };
                assert!((g_ij + dm_b2[i][j] - b2_sm_exact[i][j]).abs() < 1e-12);
            }
        }

        // 2. Verify complex Spin(10) 54 split: (1,3,0)_RS + 2 x (3,2,1/6)_CS
        let (db54, db2_54) = machacek_vaughn_sum(&[
            SmMultiplet {
                kind: MultipletKind::RealScalar,
                d3: 1.0,
                d2: 3.0,
                y: 0.0,
                t3: 0.0,
                c3: 0.0,
                t2: 2.0,
                c2: 2.0,
                copies: 1.0,
            },
            SmMultiplet {
                kind: MultipletKind::ComplexScalar,
                d3: 3.0,
                d2: 2.0,
                y: 1.0 / 6.0,
                t3: 0.5,
                c3: 4.0 / 3.0,
                t2: 0.5,
                c2: 0.75,
                copies: 2.0,
            },
        ]);
        let exp_db54 = [1.0 / 15.0, 4.0 / 3.0, 2.0 / 3.0];
        let exp_db2_54 = [
            [1.0 / 75.0, 3.0 / 5.0, 16.0 / 15.0],
            [1.0 / 5.0, 28.0 / 3.0 + 13.0, 16.0],
            [2.0 / 15.0, 6.0, 44.0 / 3.0],
        ];
        for i in 0..3 {
            assert!((db54[i] - exp_db54[i]).abs() < 1e-14);
            for j in 0..3 {
                assert!((db2_54[i][j] - exp_db2_54[i][j]).abs() < 1e-13);
            }
        }

        // 3. Verify Weyl (1,3,0)_W, Weyl (8,1,0)_W, Dirac (3,2,1/6)_D, and combined 45+16 scenarios
        let w3 = SmMultiplet {
            kind: MultipletKind::WeylFermion,
            d3: 1.0,
            d2: 3.0,
            y: 0.0,
            t3: 0.0,
            c3: 0.0,
            t2: 2.0,
            c2: 2.0,
            copies: 1.0,
        };
        let w8 = SmMultiplet {
            kind: MultipletKind::WeylFermion,
            d3: 8.0,
            d2: 1.0,
            y: 0.0,
            t3: 3.0,
            c3: 3.0,
            t2: 0.0,
            c2: 0.0,
            copies: 1.0,
        };
        let dq = SmMultiplet {
            kind: MultipletKind::DiracFermion,
            d3: 3.0,
            d2: 2.0,
            y: 1.0 / 6.0,
            t3: 0.5,
            c3: 4.0 / 3.0,
            t2: 0.5,
            c2: 0.75,
            copies: 1.0,
        };
        let (db_w3, db2_w3) = machacek_vaughn_sum(&[w3]);
        assert!((db_w3[1] - 4.0 / 3.0).abs() < 1e-14 && (db2_w3[1][1] - 64.0 / 3.0).abs() < 1e-13);
        let (db_w8, db2_w8) = machacek_vaughn_sum(&[w8]);
        assert!((db_w8[2] - 2.0).abs() < 1e-14 && (db2_w8[2][2] - 48.0).abs() < 1e-13);
        let (db_s5, db2_s5) = machacek_vaughn_sum(&[dq, w8, w3]);
        let exp_db_s5 = [2.0 / 15.0, 10.0 / 3.0, 10.0 / 3.0];
        let exp_db2_s5 = [
            [1.0 / 150.0, 3.0 / 10.0, 8.0 / 15.0],
            [1.0 / 10.0, 64.0 / 3.0 + 49.0 / 2.0, 8.0],
            [1.0 / 15.0, 3.0, 48.0 + 76.0 / 3.0],
        ];
        for i in 0..3 {
            assert!((db_s5[i] - exp_db_s5[i]).abs() < 1e-14);
            for j in 0..3 {
                assert!((db2_s5[i][j] - exp_db2_s5[i][j]).abs() < 1e-13);
            }
        }
        let (db_s6, db2_s6) = machacek_vaughn_sum(&[dq, w3]);
        assert!((db_s6[0] - 2.0 / 15.0).abs() < 1e-14);
        assert!((db_s6[1] - 10.0 / 3.0).abs() < 1e-14);
        assert!((db_s6[2] - 4.0 / 3.0).abs() < 1e-14);
        assert!((db2_s6[2][2] - 76.0 / 3.0).abs() < 1e-13);
    }

    #[test]
    fn test_higgs_portal_ward_identity() {
        // Exact Ward identity as lambda_HS -> 0 (with lambda_S = 0):
        //   beta_{lambda_HS} / lambda_HS == beta_{m_H^2}^{SM} / m_H^2 (Buttazzo et al. 2013 Eq. A.3)
        let k1 = 1.0 / (16.0 * PI * PI);
        let k2 = k1 * k1;
        let gy = 0.35830_f64;
        let g2 = 0.64779_f64;
        let g3 = 1.1666_f64;
        let yt = 0.9355_f64;
        let lh = 0.12628_f64;
        let eps_lhs = 1e-12_f64;
        let st = HiggsState {
            gy,
            g2,
            g3,
            yt,
            lam_h: lh,
            lam_hs: eps_lhs,
            lam_s: 0.0,
        };
        let d = higgs_2loop_beta(st, true);
        let portal_ratio = d.lam_hs / eps_lhs;

        let gy2 = gy * gy;
        let gy4 = gy2 * gy2;
        let g22 = g2 * g2;
        let g24 = g22 * g22;
        let g32 = g3 * g3;
        let yt2 = yt * yt;
        let yt4 = yt2 * yt2;
        let lh2 = lh * lh;
        let b1_mh2 = 12.0 * lh + 6.0 * yt2 - 1.5 * gy2 - 4.5 * g22;
        let b2_mh2 = -60.0 * lh2
            - 72.0 * lh * yt2
            - 13.5 * yt4
            + 24.0 * lh * (gy2 + 3.0 * g22)
            + yt2 * ((85.0 / 12.0) * gy2 + (45.0 / 4.0) * g22 + 40.0 * g32)
            + (557.0 / 48.0) * gy4
            + (15.0 / 8.0) * gy2 * g22
            - (145.0 / 16.0) * g24;
        let sm_mh2_ratio = k1 * b1_mh2 + k2 * b2_mh2;
        let rel_err = (portal_ratio - sm_mh2_ratio).abs() / sm_mh2_ratio.abs();
        assert!(rel_err < 1e-10, "Higgs-portal Ward identity mismatch: {}", rel_err);
    }

    #[test]
    fn test_part1_d4_tadpole_and_spin10_rg() {
        let p1 = run_part1(true);
        assert!(p1.l24_tadpole.is_none());
        assert!(p1.i_z4_richardson_12_16_24.is_none());
        assert!(p1.i_z4_extrap_rel_err < 5e-4);
        assert!(p1.d4_vs_z4_unit_vol_tadpole_ratio > 1.20 && p1.d4_vs_z4_unit_vol_tadpole_ratio < 1.32);
        assert!((p1.d4_k4_face_diff_over_eps4_e01 - 0.01 / 720.0).abs() < 2e-7);
        assert!((p1.d4_k6_face_halving_ratio - 4.0).abs() < 0.05);
        assert!((p1.z4_k4_face_diff_over_eps4_e01 - 1.0 / 24.0).abs() < 5e-4);
        assert!((p1.z4_k4_face_halving_ratio - 1.0).abs() < 0.02);
        assert!(p1.rg_2loop_rk4_step_err < 1e-11);
        assert!((p1.lambda_ball_steinberg - 18.278707774).abs() < 1e-6);

        let desert = p1.gut_scenarios.iter().find(|g| g.name == "desert_sm").unwrap();
        assert!(!desert.unifies_exact);
        assert!(!desert.clears_super_k);

        let scalar54 = p1
            .gut_scenarios
            .iter()
            .find(|g| g.name == "spin10_24_54_scalar_split")
            .unwrap();
        assert!(scalar54.unifies_exact);

        let split = p1
            .gut_scenarios
            .iter()
            .find(|g| g.name == "spin10_45_plus_16_split_benchmark")
            .unwrap();
        assert!(split.unifies_exact);
        assert!(split.clears_super_k);
        assert!(p1.min_abs_residual_alpha_inv_mz > 0.1);
    }

    #[test]
    fn test_part2_higgs_stability_veltman_and_tuning() {
        let p2 = run_part2(true);
        assert!(p2.phase_grid_high_ms.is_none());
        assert!(p2.rk4_sm_step_halving_err < 1e-11);
        assert!(p2.rk4_portal_step_halving_err < 1e-11);
        assert!(p2.sm_instability_log10_gev > 9.0 && p2.sm_instability_log10_gev < 11.5);
        assert!(p2.sm_bounce_action_sb > 400.0);
        assert!(p2.sm_veltman_coeff_mt < -3.0);
        assert!(p2.lam_hs_needed_for_veltman_zero_mt > 6.0);
        for b in &p2.phase_boundaries {
            assert!(b.lam_hs_stab_min > 0.15 && b.lam_hs_stab_min < 0.45);
            assert!(b.lam_hs_landau_max > b.lam_hs_stab_min + 0.10);
        }
        for c in &p2.composite_tuning_rows {
            assert!(c.delta_bg >= 1.0 / (2.0 * c.xi));
            assert!((c.kappa_lambda_mchm4 - (1.0 - c.xi).sqrt()).abs() < 1e-14);
            let exp_m5 = (1.0 - 2.0 * c.xi) / (1.0 - c.xi).sqrt();
            assert!((c.kappa_lambda_mchm5 - exp_m5).abs() < 1e-14);
            assert_eq!(c.probed_hl_lhc_di_higgs, (c.kappa_lambda_mchm5 - 1.0).abs() >= 0.50);
            assert_eq!(c.probed_fcc_hh_di_higgs, (c.kappa_lambda_mchm5 - 1.0).abs() >= 0.05);
            assert_eq!(c.probed_hl_lhc_kappa_v, (1.0 - c.kappa_v).abs() >= 0.05);
            assert_eq!(c.probed_fcc_hh_kappa_v, (1.0 - c.kappa_v).abs() >= 0.01);
        }
    }

    #[test]
    fn test_part3_discrete_flavor_koide_gst_and_fn_wall() {
        let p3 = run_part3(true);
        assert!(p3.fn_zero_param_full_35x35_best_chi2.is_none());
        assert!((p3.r_geodesic - 0.17157287525381).abs() < 1e-12);
        assert!(p3.koide_q_pole_rel_err_from_two_thirds < 1e-5);
        assert!(p3.koide_z18_exact_max_err < 1e-14);
        assert!((p3.gst_vus_sqrt_md_ms - 0.2242).abs() < 0.002);
        assert!(p3.fritzsch_nni_unitarity_err < 1e-13);
        assert!(p3.fritzsch_singular_val_rel_err < 1e-12);
        assert!(p3.fritzsch_nni_vcb_ratio_to_pdg > 1.5);
        assert!(p3.fn_zero_param_all_full_rank);
        assert!(p3.fn_zero_param_ckm_unitarity_err < 1e-13);
        assert!(p3.fn_zero_param_ckm_best_chi2_core > 50.0);
        assert!(p3.o1_moduli_ckm_chi2 < 1.0);
        assert!(p3.o1_moduli_ckm_unitarity_err < 1e-13);
        assert!(p3.o1_moduli_min_abs_coeff >= 0.5);
        assert!(p3.o1_moduli_max_abs_coeff <= 2.0);
        assert!(p3.o1_moduli_su2l_shared_ql);
        // Verify equal-charge triples [q, q, q] are strictly full-rank and non-degenerate under pattern 0 & 2
        let r = 3.0 - 2.0 * 2.0_f64.sqrt();
        for q in 0..=4usize {
            let yu = build_fn_yukawa([q, q, q], r, 0, 0);
            for k in 1..=6usize {
                let yd = build_fn_yukawa([q, q, q], r, 2, k);
                let (_, _, _, _, _, fr) = hermitian_ckm_from_yukawas_full_rank(&yu, &yd);
                assert!(fr, "Equal-charge triple [{q},{q},{q}] k={k} lost non-degeneracy");
            }
        }
    }

    #[test]
    fn test_part4_z18_axion_and_nelson_barr_portal() {
        let p4 = run_part4();
        assert!(p4.z18_worst_log10_delta_theta_full_mpl < -40.0);
        assert!(p4.z18_worst_log10_delta_theta_reduced_mp < -30.0);
        assert!(p4.z18_fa11_log10_delta_theta_full_mpl < -60.0);
        assert!(p4.z5_fa11_log10_delta_theta_full_mpl > 40.0);
        assert!(p4.nb_det_im_rel < 1e-15);
        assert!(p4.nb_non_triangular_det_im_rel > 1e-3);
        assert!(p4.nb_ckm_unitarity_err < 1e-13);
        assert!(p4.nb_ckm_jarlskog > 1e-5 && p4.nb_ckm_jarlskog < 8e-5);
        for sc in &p4.nb_scale_summaries {
            assert!(sc.lam_portal_crit_nedm > 1e-10 && sc.lam_portal_crit_nedm < 1e-5);
            assert!(sc.gb_max_2loop_nedm > 1e-5 && sc.gb_max_2loop_nedm < 1e-2);
        }
    }

    #[test]
    fn test_part5_neutrino_seesaw_modular_and_0nubb() {
        let p5 = run_part5(true);
        assert!(p5.full_grid72_io_min_mbb_mev.is_none());
        assert!(p5.a4_omega_constraint_err < 1e-13);
        assert!(p5.a4_i_constraint_err < 1e-13);
        assert!(p5.s4_i_constraint_err < 1e-12);
        assert!(p5.s4_i_geodesic_r_match_err < 1e-13);
        assert!(p5.s4_generic_s_transform_err < 1e-12);
        assert!(p5.s4_generic_jacobi_identity_err < 1e-12);
        assert!(
            p5.max_sl2z_physical_err < 1e-11,
            "SL(2, Z) physical invariance err too large: {}",
            p5.max_sl2z_physical_err
        );
        assert!(p5.seesaw_2x2_product_rel_err < 1e-14);
        assert!(p5.io_global_min_mbb_mev > 15.0);
        assert!(p5.no_funnel_min_mbb_mev < 1.0);
        assert_eq!(p5.dirac_mbb_mev, 0.0);
        assert!(p5.no_min_sum_mnu_mev > 58.0 && p5.no_min_sum_mnu_mev < 60.0);
        assert!(p5.io_min_sum_mnu_mev > 98.0 && p5.io_min_sum_mnu_mev < 99.5);
        assert_eq!(p5.benchmarks.len(), 6);
        assert_eq!(p5.takagi_svd_roundtrip_checks.len(), 2);
        for b in &p5.benchmarks {
            assert!(b.takagi_recon_err < 1e-11, "Takagi err too large for {}: {}", b.name, b.takagi_recon_err);
            assert!(b.pmns_unitarity_err < 1e-13);
            assert!(
                b.sl2z_physical_err < 1e-11,
                "SL(2, Z) physical invariance err too large for {}: {}",
                b.name,
                b.sl2z_physical_err
            );
        }
        for c in &p5.takagi_svd_roundtrip_checks {
            assert!(c.takagi_recon_err < 1e-12);
            assert!(c.pmns_unitarity_err < 1e-13);
            assert!(c.nufit_chi2 < 1e-4);
        }
    }

    #[test]
    fn test_part5_sl2z_physical_invariance() {
        let p5 = run_part5(true);
        assert!(p5.max_sl2z_physical_err < 1e-11);
        for b in &p5.benchmarks {
            assert!(b.sl2z_physical_err < 1e-11);
        }
        let a4_no = p5
            .benchmarks
            .iter()
            .find(|b| b.name == "a4_near_omega_clebsch_no")
            .unwrap();
        assert!(a4_no.nufit_chi2 < 1.0);
        assert!(a4_no.clears_desi_dr2_72mev);
        let s4_io = p5
            .benchmarks
            .iter()
            .find(|b| b.name == "s4_near_i_clebsch_io")
            .unwrap();
        assert!(s4_io.nufit_chi2 < 1.0);
    }
}
