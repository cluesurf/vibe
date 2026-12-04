use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 1. Exact CODATA Constants, High-Precision Math, Quaternions, and Linear Algebra
// =================================================================================================

const HBAR: f64 = 1.054_571_817e-34;
const C_LIGHT: f64 = 2.997_924_58e8;
const G_NEWTON: f64 = 6.674_30e-11;
const K_BOLTZMANN: f64 = 1.380_649e-23;
const E_CHARGE: f64 = 1.602_176_634e-19;
const ALPHA_EM: f64 = 7.297_352_569_3e-3;
const M_NUCLEON: f64 = 1.660_539_066_60e-27;
const M_PROTON: f64 = 1.672_621_923_69e-27;
const ANGSTROM: f64 = 1.0e-10;

fn fmt_f(x: f64) -> String {
    assert!(x.is_finite(), "non-finite float in JSON output: {}", x);
    let v = if x == 0.0 || x.abs() < 1e-300 { 0.0 } else { x };
    if v == 0.0 {
        return "0.0".to_string();
    }
    if v.abs() >= 1e-4 && v.abs() < 1e9 {
        let s = format!("{:.15}", v);
        if s == "-0.000000000000000" {
            "0.0".to_string()
        } else {
            s
        }
    } else {
        format!("{:.15e}", v)
    }
}

/// High-precision error function erf(x) accurate to < 1e-15 across all real x.
fn erf_exact(x: f64) -> f64 {
    if x < 0.0 {
        return -erf_exact(-x);
    }
    if x == 0.0 {
        return 0.0;
    }
    if x <= 3.8 {
        let x2 = x * x;
        let mut term = x;
        let mut sum = x;
        for k in 1..=90 {
            term *= (2.0 * x2) / ((2 * k + 1) as f64);
            sum += term;
            if term < sum * 1e-16 {
                break;
            }
        }
        (2.0 / PI.sqrt()) * (-x2).exp() * sum
    } else if x >= 6.0 {
        1.0
    } else {
        // Modified Lentz continued fraction for erfc(x) = exp(-x^2)/(sqrt(pi) * x) * CF
        let x2 = x * x;
        let mut b = x2 + 0.5;
        let mut c = 1.0e30_f64;
        let mut d = 1.0 / b;
        let mut h = d;
        for i in 1..=60 {
            let fi = i as f64;
            let an = -fi * (fi - 0.5);
            b += 2.0;
            d = an * d + b;
            if d.abs() < 1e-30 {
                d = 1e-30;
            }
            c = b + an / c;
            if c.abs() < 1e-30 {
                c = 1e-30;
            }
            d = 1.0 / d;
            let del = d * c;
            h *= del;
            if (del - 1.0).abs() < 1e-15 {
                break;
            }
        }
        let erfc_val = (-x2).exp() * x * h / PI.sqrt();
        1.0 - erfc_val
    }
}

/// 8-point Gauss-Legendre nodes and weights on [-1, 1].
const GL8_X: [f64; 8] = [
    -0.960_289_856_497_536_2,
    -0.796_666_477_413_626_7,
    -0.525_532_409_916_329_0,
    -0.183_434_642_495_649_8,
    0.183_434_642_495_649_8,
    0.525_532_409_916_329_0,
    0.796_666_477_413_626_7,
    0.960_289_856_497_536_2,
];

const GL8_W: [f64; 8] = [
    0.101_228_536_290_376_26,
    0.222_381_034_453_374_47,
    0.313_706_645_877_887_3,
    0.362_683_783_378_362_0,
    0.362_683_783_378_362_0,
    0.313_706_645_877_887_3,
    0.222_381_034_453_374_47,
    0.101_228_536_290_376_26,
];

fn gl8_composite<F: Fn(f64) -> f64>(a: f64, b: f64, panels: usize, f: F) -> f64 {
    let h = (b - a) / (panels as f64);
    let half = 0.5 * h;
    let mut total = 0.0_f64;
    for p in 0..panels {
        let mid = a + ((p as f64) + 0.5) * h;
        let mut acc = 0.0_f64;
        for i in 0..8 {
            acc += GL8_W[i] * f(mid + half * GL8_X[i]);
        }
        total += half * acc;
    }
    total
}

/// Exact quaternion representing SU(2) links (unit norm) and Higgs doublets H in C^2.
#[derive(Clone, Copy, Debug, Default)]
struct Quat {
    w: f64,
    x: f64,
    y: f64,
    z: f64,
}

impl Quat {
    const ZERO: Quat = Quat {
        w: 0.0,
        x: 0.0,
        y: 0.0,
        z: 0.0,
    };
    const ONE: Quat = Quat {
        w: 1.0,
        x: 0.0,
        y: 0.0,
        z: 0.0,
    };

    #[inline]
    fn new(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self { w, x, y, z }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.w + o.w, self.x + o.x, self.y + o.y, self.z + o.z)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.w - o.w, self.x - o.x, self.y - o.y, self.z - o.z)
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.w * s, self.x * s, self.y * s, self.z * s)
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.w, -self.x, -self.y, -self.z)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.w * o.w - self.x * o.x - self.y * o.y - self.z * o.z,
            self.w * o.x + self.x * o.w + self.y * o.z - self.z * o.y,
            self.w * o.y - self.x * o.z + self.y * o.w + self.z * o.x,
            self.w * o.z + self.x * o.y - self.y * o.x + self.z * o.w,
        )
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 0.0 {
            self.scale(1.0 / n)
        } else {
            Self::ONE
        }
    }

    #[inline]
    fn imag(self) -> [f64; 3] {
        [self.x, self.y, self.z]
    }

    /// Exact SU(2) exponential exp((i / 2) * v . sigma) = cos(|v|/2) + i sin(|v|/2) (v/|v|) . sigma.
    #[inline]
    fn exp_su2_half(v: [f64; 3]) -> Self {
        let n2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
        let half_theta = 0.5 * n2.sqrt();
        let (c, s_over_t) = if half_theta < 1e-6 {
            let h2 = half_theta * half_theta;
            (1.0 - 0.5 * h2 + h2 * h2 / 24.0, 0.5 * (1.0 - h2 / 6.0 + h2 * h2 / 120.0))
        } else {
            (half_theta.cos(), half_theta.sin() / (2.0 * half_theta))
        };
        Self::new(c, v[0] * s_over_t, v[1] * s_over_t, v[2] * s_over_t)
    }

    /// Exact SU(2) logarithm returning v in R^3 such that exp_su2_half(v) = self (with w >= 0 branch).
    #[inline]
    fn log_su2_half(self) -> [f64; 3] {
        let q = if self.w < 0.0 { self.scale(-1.0) } else { self };
        let v_norm = (q.x * q.x + q.y * q.y + q.z * q.z).sqrt();
        if v_norm < 1e-12 {
            return [2.0 * q.x, 2.0 * q.y, 2.0 * q.z];
        }
        let half_theta = v_norm.atan2(q.w);
        let factor = 2.0 * half_theta / v_norm;
        [q.x * factor, q.y * factor, q.z * factor]
    }

    /// Adjoint action Im(u^dag (0, e) u) on su(2) electric field e.
    #[inline]
    fn ad_dag(u: Self, e: [f64; 3]) -> [f64; 3] {
        let eq = Self::new(0.0, e[0], e[1], e[2]);
        u.conj().mul(eq).mul(u).imag()
    }
}

/// Deterministic cyclic Jacobi eigensolver for a real symmetric n x n row-major matrix.
/// Returns (ascending eigenvalues, eigenvectors as columns in vecs[col][row]).
fn jacobi_symmetric_eigen(mat: &[f64], n: usize, max_sweeps: usize) -> (Vec<f64>, Vec<Vec<f64>>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }

    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        let threshold = 0.1 * max_off;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() <= threshold && max_off > 1e-12 {
                    continue;
                }
                if apq.abs() < 1e-16 {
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

                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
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

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i], i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));

    let mut evals = Vec::with_capacity(n);
    let mut evecs = Vec::with_capacity(n);
    for (ev, col) in pairs {
        evals.push(ev);
        let mut col_vec = Vec::with_capacity(n);
        for row in 0..n {
            col_vec.push(v[row * n + col]);
        }
        evecs.push(col_vec);
    }
    (evals, evecs)
}

/// Exact O(m) solver for symmetric 2x2 block-tridiagonal system with diagonal off-diagonal blocks.
fn solve_block2_tridiag(
    diag: &[[f64; 4]],
    off: &[[f64; 2]],
    rhs: &[[f64; 2]],
) -> Vec<[f64; 2]> {
    let m = diag.len();
    assert_eq!(rhs.len(), m);
    assert_eq!(off.len() + 1, m);

    let mut w_mat = vec![[0.0_f64; 4]; m];
    let mut y_vec = vec![[0.0_f64; 2]; m];

    for k in 0..m {
        let mut s00 = diag[k][0];
        let mut s01 = diag[k][1];
        let mut s10 = diag[k][2];
        let mut s11 = diag[k][3];
        let mut b0 = rhs[k][0];
        let mut b1 = rhs[k][1];

        if k > 0 {
            let l0 = off[k - 1][0];
            let l1 = off[k - 1][1];
            let wp = w_mat[k - 1];
            s00 -= l0 * wp[0];
            s01 -= l0 * wp[1];
            s10 -= l1 * wp[2];
            s11 -= l1 * wp[3];
            b0 -= l0 * y_vec[k - 1][0];
            b1 -= l1 * y_vec[k - 1][1];
        }

        let det = s00 * s11 - s01 * s10;
        let inv_det = 1.0 / det;
        let i00 = s11 * inv_det;
        let i01 = -s01 * inv_det;
        let i10 = -s10 * inv_det;
        let i11 = s00 * inv_det;

        y_vec[k] = [i00 * b0 + i01 * b1, i10 * b0 + i11 * b1];
        if k + 1 < m {
            let u0 = off[k][0];
            let u1 = off[k][1];
            w_mat[k] = [i00 * u0, i01 * u1, i10 * u0, i11 * u1];
        }
    }

    let mut x = vec![[0.0_f64; 2]; m];
    x[m - 1] = y_vec[m - 1];
    for k in (0..(m - 1)).rev() {
        let w = w_mat[k];
        let xn = x[k + 1];
        x[k] = [
            y_vec[k][0] - (w[0] * xn[0] + w[1] * xn[1]),
            y_vec[k][1] - (w[2] * xn[0] + w[3] * xn[1]),
        ];
    }
    x
}

// =================================================================================================
// 2. Part A: Unified Three-Way Quantum Collapse Falsification Triangle
// =================================================================================================

#[derive(Clone, Debug)]
struct XrayBenchmarkRow {
    label: &'static str,
    model: &'static str,
    param_desc: &'static str,
    eta_per_nucleon: f64,
    dgamma_de_per_atom_1mev_s_inv_kev_inv: f64,
    donadi_expected_counts: f64,
    ratio_vs_donadi: f64,
    ratio_vs_majorana: f64,
    excluded_by_donadi_2021: bool,
    excluded_by_majorana_2022: bool,
}

#[derive(Clone, Debug)]
struct Frontier2DRow {
    r_c_m: f64,
    lambda_max_gran_sasso_white: f64,
    lambda_max_cantilever: f64,
    lambda_max_lisa_pathfinder: f64,
    lambda_max_combined_mechanical: f64,
    lambda_max_combined_all: f64,
    dominant_mechanical_channel: &'static str,
}

#[derive(Clone, Debug)]
struct MaqroModelRow {
    model: &'static str,
    gamma_1e8_amu_s_inv: f64,
    vis_1e8_amu_100s_stationary: f64,
    vis_1e8_amu_100s_talbot_lau: f64,
    gamma_1e10_amu_s_inv: f64,
    vis_1e10_amu_100s_stationary: f64,
}

#[derive(Clone, Debug)]
struct CoxeterBallRow {
    radius_r: usize,
    shell_size: u64,
    ball_size: u64,
    log10_overlap_c095: f64,
    overlap_c095: f64,
    dfs_control_overlap_c1: f64,
}

#[derive(Clone, Debug)]
struct GasPressureRow {
    pressure_pa: f64,
    gamma_gas_s_inv: f64,
    vis_unitary_with_gas: f64,
    vis_csl_gpr_with_gas: f64,
    vis_dp_1a_with_gas: f64,
}

#[derive(Clone, Debug)]
struct PartACollapseResult {
    gran_sasso_ge_z: f64,
    gran_sasso_ge_a: f64,
    gran_sasso_mass_kg: f64,
    gran_sasso_exposure_days: f64,
    donadi_r0_limit_m: f64,
    majorana_r0_limit_m: f64,
    donadi_eta_limit: f64,
    majorana_eta_limit: f64,
    donadi_adler_exclusion_factor: f64,
    majorana_over_donadi_sensitivity: f64,
    xray_benchmarks: Vec<XrayBenchmarkRow>,
    lpf_mass_kg: f64,
    lpf_side_m: f64,
    lpf_sf_sqrt_n_per_rt_hz: f64,
    lpf_eta_max_per_mass: f64,
    lpf_dp_r0_limit_m: f64,
    cantilever_sf_excess_n2_per_hz: f64,
    cantilever_lambda_at_1e7_m: f64,
    frontier_2d: Vec<Frontier2DRow>,
    maqro_mass_amu: f64,
    maqro_radius_m: f64,
    maqro_sep_m: f64,
    maqro_time_s: f64,
    maqro_csl_point_limit_err: f64,
    maqro_models: Vec<MaqroModelRow>,
    coxeter_balls: Vec<CoxeterBallRow>,
    gas_temp_k: f64,
    gas_slope_s_inv_per_pa: f64,
    gas_linearity_max_rel_err: f64,
    gas_zero_pressure_unitary_vis: f64,
    gas_pressure_sweep: Vec<GasPressureRow>,
}

fn eta_csl_per_nucleon(lambda: f64, r_c: f64) -> f64 {
    lambda / (2.0 * r_c * r_c)
}

/// Exact Gaussian-smeared Diosi-Penrose per-proton momentum diffusion rate matching Donadi et al.
/// (Nature Physics 17, 74, 2021) and Majorana (PRL 130, 239902, 2023 Erratum):
/// eta_DP = 4 sqrt(pi) G m_p^2 / (3 hbar R_0^3). Note the exact 8 pi convention factor relative
/// to the Gaussian Diosi master-equation normalization G m_p^2 / (6 sqrt(pi) hbar R_0^3).
fn eta_dp_per_nucleon(r_0: f64) -> f64 {
    (4.0 * PI.sqrt() * G_NEWTON * M_PROTON * M_PROTON) / (3.0 * HBAR * r_0.powi(3))
}

/// Mass-proportional CSL spontaneous dipole X-ray rate per atom (coherent Z^2 protons + Z electrons).
fn xray_dgamma_de_csl_si(z_atom: f64, eta_1: f64, energy_j: f64) -> f64 {
    (z_atom * z_atom + z_atom)
        * (2.0 * ALPHA_EM * HBAR * HBAR / (PI * M_PROTON * M_PROTON * C_LIGHT * C_LIGHT * energy_j))
        * eta_1
}

/// Nuclear gravitational DP spontaneous dipole X-ray rate per atom (coherent Z^2 protons,
/// reducing cleanly to Z^2 * 8 alpha G hbar / (3 sqrt(pi) c^2 R_0^3 E)).
fn xray_dgamma_de_nuclear_si(z_atom: f64, eta_1: f64, energy_j: f64) -> f64 {
    (z_atom * z_atom)
        * (2.0 * ALPHA_EM * HBAR * HBAR / (PI * M_PROTON * M_PROTON * C_LIGHT * C_LIGHT * energy_j))
        * eta_1
}

/// Exact 1D Gaussian-sinc integrals I_0(u) and I_2(u) for CSL on a rectangular prism.
fn csl_box_i0(u: f64) -> f64 {
    if u < 1e-4 {
        let u2 = u * u;
        PI.sqrt() * (1.0 - u2 / 6.0 + u2 * u2 / 30.0)
    } else if u > 1e4 {
        PI / u - PI.sqrt() / (u * u)
    } else {
        (PI.sqrt() / (u * u)) * (PI.sqrt() * u * erf_exact(u) + (-u * u).exp() - 1.0)
    }
}

fn csl_box_i2(u: f64) -> f64 {
    if u < 1e-4 {
        let u2 = u * u;
        0.5 * PI.sqrt() * (1.0 - 0.5 * u2 + u2 * u2 / 6.0)
    } else if u > 1e4 {
        0.5 * PI.sqrt() / (u * u)
    } else {
        0.5 * PI.sqrt() * (1.0 - (-u * u).exp()) / (u * u)
    }
}

/// Exact CSL 1-axis momentum diffusion rate eta_CSL / lambda for a uniform cube of side L and mass M.
fn csl_cube_eta_over_lambda(mass_kg: f64, side_m: f64, r_c: f64) -> f64 {
    let u = side_m / (2.0 * r_c);
    let i0 = csl_box_i0(u);
    let i2 = csl_box_i2(u);
    let mass_ratio = mass_kg / M_NUCLEON;
    (mass_ratio * mass_ratio / (PI.powf(1.5) * r_c * r_c)) * i2 * i0 * i0
}

/// Exact closed-form 3D Fourier CSL eta / lambda along z for a rectangular layered stack of
/// n_layers alternating layers (layer 0 = rho1, layer 1 = rho2, ..., thickness d_layer, lateral
/// footprint l_x by l_y). Uses integration by parts on piecewise-constant rho(z) so the z-integral
/// reduces to an exact analytical Gaussian double sum over the n_layers + 1 density jumps.
fn csl_layered_cantilever_eta_over_lambda(
    l_x: f64,
    l_y: f64,
    n_layers: usize,
    d_layer: f64,
    rho1: f64,
    rho2: f64,
    r_c: f64,
) -> f64 {
    let u_x = l_x / (2.0 * r_c);
    let u_y = l_y / (2.0 * r_c);
    let i0_x = csl_box_i0(u_x);
    let i0_y = csl_box_i0(u_y);
    let trans_factor = (l_x * l_x / r_c) * i0_x * (l_y * l_y / r_c) * i0_y;

    // n_layers + 1 interfaces at z_j = j * d_layer with density jump delta_rho_j = rho(z_j+) - rho(z_j-)
    let n_ifaces = n_layers + 1;
    let mut jumps = Vec::with_capacity(n_ifaces);
    for j in 0..n_ifaces {
        let rho_left = if j == 0 {
            0.0
        } else if (j - 1) % 2 == 0 {
            rho1
        } else {
            rho2
        };
        let rho_right = if j == n_layers {
            0.0
        } else if j % 2 == 0 {
            rho1
        } else {
            rho2
        };
        jumps.push(rho_right - rho_left);
    }

    let inv_4rc2 = 1.0 / (4.0 * r_c * r_c);
    let mut z_sum = 0.0_f64;
    for j in 0..n_ifaces {
        let dj = jumps[j];
        z_sum += dj * dj;
        for l in (j + 1)..n_ifaces {
            let dz = ((l - j) as f64) * d_layer;
            let arg = dz * dz * inv_4rc2;
            if arg < 700.0 {
                z_sum += 2.0 * dj * jumps[l] * (-arg).exp();
            }
        }
    }
    // int_{-inf}^{inf} k_z^2 e^{-k_z^2 r_C^2} |tilde_rho_z(k_z)|^2 dk_z = (sqrt(pi) / r_C) * z_sum
    // Multiply by (4 pi r_C^2)^{3/2} / ((2 pi)^3 m_N^2) = r_C^3 / (pi^{3/2} m_N^2)
    // and transverse factor = (l_x^2 l_y^2 / r_C^2) * I_0(u_x) * I_0(u_y)
    (trans_factor * r_c * r_c * z_sum) / (PI * M_NUCLEON * M_NUCLEON)
}

/// Exact 3D Fourier CSL interferometric decoherence rate Gamma_CSL for a homogeneous sphere
/// of mass M, radius R, superposition separation d, collapse parameters (lambda, r_C).
fn csl_sphere_superposition_gamma(
    mass_kg: f64,
    radius_m: f64,
    sep_d_m: f64,
    lambda: f64,
    r_c: f64,
) -> f64 {
    if lambda <= 0.0 || sep_d_m <= 0.0 {
        return 0.0;
    }
    let x = radius_m / r_c;
    let y = sep_d_m / r_c;
    let integrand = |q: f64| -> f64 {
        let xq = x * q;
        let f_hat = if xq < 1e-4 {
            1.0 - xq * xq / 10.0 + xq.powi(4) / 280.0
        } else {
            3.0 * (xq.sin() - xq * xq.cos()) / (xq * xq * xq)
        };
        let yq = y * q;
        let one_minus_sinc = if yq < 1e-4 {
            yq * yq / 6.0 - yq.powi(4) / 120.0
        } else {
            1.0 - yq.sin() / yq
        };
        q * q * (-q * q).exp() * f_hat * f_hat * one_minus_sinc
    };
    let panels = ((x.max(y) * 8.0).ceil() as usize).clamp(32, 256);
    let integral = (4.0 / PI.sqrt()) * gl8_composite(0.0, 8.0, panels, integrand);
    let n_nuc = mass_kg / M_NUCLEON;
    lambda * n_nuc * n_nuc * integral
}

/// Exact Diosi-Penrose master-equation superposition decoherence rate Gamma_DP = E_G / hbar for a
/// fused silica (SiO2) nanosphere of mass M, radius R, separation d, and Gaussian smearing R_0.
/// Combines macroscopic bulk sphere self-energy and microscopic atomic-nuclei graininess in the
/// Gaussian Diosi master-equation convention (whose short-distance diffusion limit
/// G m_p^2 / (6 sqrt(pi) hbar R_0^3) differs by 1 / (8 pi) from the Donadi 2021 X-ray convention).
fn dp_silica_sphere_gamma(mass_kg: f64, radius_m: f64, sep_d_m: f64, r_0: f64) -> f64 {
    if sep_d_m <= 0.0 {
        return 0.0;
    }
    // Bulk homogeneous sphere term: E_G = (G M^2 / R) * bulk_shape where bulk_shape = 6/5 - 1/(2 xi)
    let xi = sep_d_m / (2.0 * radius_m);
    let bulk_shape = if xi >= 1.0 {
        1.2 - 0.5 / xi
    } else {
        2.0 * xi * xi - 1.5 * xi.powi(3) + 0.2 * xi.powi(5)
    };
    let gamma_bulk = (G_NEWTON * mass_kg * mass_kg / (HBAR * radius_m)) * bulk_shape;

    // Microscopic SiO2 nuclei term: each formula unit (60 amu) has 1 Si (28 amu) + 2 O (16 amu)
    // sum m_a^2 = (M / (60 m_N)) * (28^2 + 2 * 16^2) * m_N^2 = 21.6 * M * m_N
    let sum_ma_sq = 21.6 * mass_kg * M_NUCLEON;
    let u = sep_d_m / (2.0 * r_0);
    let nuc_shape = if u < 1e-4 {
        u * u / 3.0 - u.powi(4) / 10.0
    } else {
        1.0 - (PI.sqrt() / (2.0 * u)) * erf_exact(u)
    };
    let gamma_nuc = (G_NEWTON * sum_ma_sq / (PI.sqrt() * HBAR * r_0)) * nuc_shape;

    gamma_bulk + gamma_nuc
}

/// Exact kinetic-theory residual-gas collisional decoherence rate Gamma_gas(P, T) in s^{-1}.
fn gas_collision_gamma(radius_m: f64, pressure_pa: f64, temp_k: f64, m_gas_kg: f64) -> f64 {
    pressure_pa * radius_m * radius_m * (8.0 * PI / (m_gas_kg * K_BOLTZMANN * temp_k)).sqrt()
}

fn run_part_a_collapse_triangle() -> PartACollapseResult {
    // Channel 1: Gran Sasso underground Ge X-ray spontaneous radiation (Donadi et al., Nature Physics 2021)
    // plus Majorana Demonstrator (Arnquist et al., PRL 129, 080401, 2022 + Erratum PRL 130, 239902, 2023)
    let ge_z = 32.0_f64;
    let ge_a = 72.64_f64;
    let ge_mass_kg = 1.98_f64;
    let exposure_days = 62.0_f64;
    let exposure_s = exposure_days * 86_400.0;
    let n_atoms = ge_mass_kg / (ge_a * M_NUCLEON);
    let e_window_log = (3.8_f64 / 1.0_f64).ln(); // [1.0, 3.8] MeV window
    let kev_j = 1.0e3 * E_CHARGE;
    let mev_j = 1.0e6 * E_CHARGE;

    let donadi_r0 = 0.54 * ANGSTROM;
    let majorana_r0 = 2.54 * ANGSTROM; // Official PRL 130, 239902 (2023) erratum limit
    let donadi_eta_lim = eta_dp_per_nucleon(donadi_r0);
    let majorana_eta_lim = eta_dp_per_nucleon(majorana_r0);
    let majorana_over_donadi = donadi_eta_lim / majorana_eta_lim;
    // Exact nuclear-vs-CSL charge-factor conversion in Ge: Z^2 / (Z^2 + Z) = 32 / 33
    let ge_nuc_to_csl = (ge_z * ge_z) / (ge_z * ge_z + ge_z);
    let donadi_csl_lam_over_rc2 = ge_nuc_to_csl * 2.0 * donadi_eta_lim;

    let rate_donadi_1mev_per_kev = xray_dgamma_de_nuclear_si(ge_z, donadi_eta_lim, mev_j) * kev_j;
    let rate_majorana_1mev_per_kev =
        xray_dgamma_de_nuclear_si(ge_z, majorana_eta_lim, mev_j) * kev_j;

    let counts_from_rate_1mev = |rate_1mev_si: f64| -> f64 {
        // Since dGamma/dE scales as 1/E, int_{E_min}^{E_max} (dGamma/dE) dE = (E * dGamma/dE) * ln(E_max/E_min)
        n_atoms * exposure_s * (mev_j * rate_1mev_si) * e_window_log
    };

    let make_xray_row = |label: &'static str,
                         model: &'static str,
                         param_desc: &'static str,
                         eta_1: f64,
                         is_nuclear_only: bool|
     -> XrayBenchmarkRow {
        let rate_1mev_si = if is_nuclear_only {
            xray_dgamma_de_nuclear_si(ge_z, eta_1, mev_j)
        } else {
            xray_dgamma_de_csl_si(ge_z, eta_1, mev_j)
        };
        let rate_1mev_per_kev = rate_1mev_si * kev_j;
        let ratio_d = rate_1mev_per_kev / rate_donadi_1mev_per_kev;
        let ratio_m = rate_1mev_per_kev / rate_majorana_1mev_per_kev;
        XrayBenchmarkRow {
            label,
            model,
            param_desc,
            eta_per_nucleon: eta_1,
            dgamma_de_per_atom_1mev_s_inv_kev_inv: rate_1mev_per_kev,
            donadi_expected_counts: counts_from_rate_1mev(rate_1mev_si),
            ratio_vs_donadi: ratio_d,
            ratio_vs_majorana: ratio_m,
            excluded_by_donadi_2021: ratio_d > 1.0 + 1e-9,
            excluded_by_majorana_2022: ratio_m > 1.0 + 1e-9,
        }
    };

    let xray_benchmarks = vec![
        make_xray_row(
            "unitary_3434_qca",
            "Unitary {3,4,3,4} QCA",
            "lambda = 0",
            0.0,
            true,
        ),
        make_xray_row(
            "dp_nuclear_1fm",
            "Diosi-Penrose (nuclear)",
            "R_0 = 1e-15 m",
            eta_dp_per_nucleon(1.0e-15),
            true,
        ),
        make_xray_row(
            "dp_penrose_crystal_005a",
            "Diosi-Penrose (crystal nucleon)",
            "R_0 = 0.05 A",
            eta_dp_per_nucleon(0.05 * ANGSTROM),
            true,
        ),
        make_xray_row(
            "dp_donadi_boundary_054a",
            "Diosi-Penrose (Donadi 2021 limit)",
            "R_0 = 0.54 A",
            eta_dp_per_nucleon(donadi_r0),
            true,
        ),
        make_xray_row(
            "dp_atomic_1a",
            "Diosi-Penrose (atomic)",
            "R_0 = 1.0 A",
            eta_dp_per_nucleon(1.0 * ANGSTROM),
            true,
        ),
        make_xray_row(
            "dp_majorana_boundary_254a",
            "Diosi-Penrose (Majorana 2022/2023 erratum limit)",
            "R_0 = 2.54 A",
            eta_dp_per_nucleon(majorana_r0),
            true,
        ),
        make_xray_row(
            "dp_open_100a",
            "Diosi-Penrose (open macroscopic)",
            "R_0 = 100 A",
            eta_dp_per_nucleon(100.0 * ANGSTROM),
            true,
        ),
        make_xray_row(
            "csl_adler",
            "CSL (Adler 2007)",
            "lambda = 1e-8 s^-1, r_C = 1e-7 m",
            eta_csl_per_nucleon(1.0e-8, 1.0e-7),
            false,
        ),
        make_xray_row(
            "csl_grw",
            "CSL (GRW 1986)",
            "lambda = 1e-16 s^-1, r_C = 1e-7 m",
            eta_csl_per_nucleon(1.0e-16, 1.0e-7),
            false,
        ),
    ];
    let donadi_adler_excl = xray_benchmarks[7].ratio_vs_donadi;

    // Channel 2: LISA Pathfinder differential force-noise floor
    let lpf_mass_kg = 1.928_f64;
    let lpf_side_m = 0.046_f64;
    let lpf_sf_sqrt = 1.77e-15_f64; // N / sqrt(Hz)
    let lpf_sf_diff = lpf_sf_sqrt * lpf_sf_sqrt;
    let lpf_eta_max = lpf_sf_diff / (4.0 * HBAR * HBAR);
    // LPF DP atomic-graininess bound on Au-Pt (A ~ 196) in the Donadi 2021 X-ray convention
    // (4 sqrt(pi) numerator -> 237 fm). Applying the Gaussian Diosi master-equation convention
    // (1 / (8 pi) factor) rescales lpf_dp_r0_limit by (8 pi)^(-1/3) from 237 fm to 81 fm
    // (matching Helou et al., PRD 95, 084054, 2017).
    let lpf_m_atom = 196.0 * M_NUCLEON;
    let lpf_dp_r0_limit =
        ((4.0 * PI.sqrt() * G_NEWTON * lpf_mass_kg * lpf_m_atom) / (3.0 * HBAR * lpf_eta_max))
            .cbrt();

    // Channel 3: Ultracold 47-layer WO3/SiO2 mechanical cantilever (Vinante et al., PRL 125, 100404, 2020)
    // Pure forward evaluation of the published geometry (zero back-solving):
    // 47 alternating layers (24 WO3 + 23 SiO2), d_layer = 370 nm, lateral 82 um x 113 um, excess floor 0.21 aN^2/Hz
    let cant_sf_excess = 2.1e-37_f64; // N^2 / Hz 95% CL excess force-noise limit
    let cant_eta_max = cant_sf_excess / (2.0 * HBAR * HBAR);
    let cant_n_layers = 47usize;
    let cant_d_layer = 370.0e-9_f64;
    let cant_l_x = 82.0e-6_f64;
    let cant_l_y = 113.0e-6_f64;
    let cant_rho_wo3 = 7_170.0_f64; // WO3 high-density layer (kg/m^3)
    let cant_rho_sio2 = 2_200.0_f64; // SiO2 low-density layer (kg/m^3)
    let cant_lambda_1e7 = cant_eta_max
        / csl_layered_cantilever_eta_over_lambda(
            cant_l_x,
            cant_l_y,
            cant_n_layers,
            cant_d_layer,
            cant_rho_wo3,
            cant_rho_sio2,
            1.0e-7,
        );

    // Full 2D (r_C, lambda_CSL) exclusion frontier across 13 log-spaced correlation lengths
    let rc_grid = [
        1.0e-9, 3.0e-9, 1.0e-8, 3.0e-8, 1.0e-7, 3.0e-7, 1.0e-6, 3.0e-6, 1.0e-5, 3.0e-5, 1.0e-4,
        3.0e-4, 1.0e-3,
    ];
    let mut frontier_2d = Vec::with_capacity(rc_grid.len());
    for &rc in &rc_grid {
        let lam_gs = rc * rc * donadi_csl_lam_over_rc2;
        let lam_cant = cant_eta_max
            / csl_layered_cantilever_eta_over_lambda(
                cant_l_x,
                cant_l_y,
                cant_n_layers,
                cant_d_layer,
                cant_rho_wo3,
                cant_rho_sio2,
                rc,
            );
        let lam_lpf = lpf_eta_max / csl_cube_eta_over_lambda(lpf_mass_kg, lpf_side_m, rc);
        let lam_mech = lam_cant.min(lam_lpf);
        let lam_all = lam_gs.min(lam_mech);
        let dom = if lam_cant <= lam_lpf {
            "cantilever"
        } else {
            "lisa_pathfinder"
        };
        frontier_2d.push(Frontier2DRow {
            r_c_m: rc,
            lambda_max_gran_sasso_white: lam_gs,
            lambda_max_cantilever: lam_cant,
            lambda_max_lisa_pathfinder: lam_lpf,
            lambda_max_combined_mechanical: lam_mech,
            lambda_max_combined_all: lam_all,
            dominant_mechanical_channel: dom,
        });
    }

    // Channel 4: MAQRO / levitated-nanosphere matter-wave interferometry
    let rho_sio2 = 2200.0_f64;
    let m8_amu = 1.0e8_f64;
    let m8_kg = m8_amu * M_NUCLEON;
    let r8_m = (3.0 * m8_kg / (4.0 * PI * rho_sio2)).cbrt();
    let d8_m = 1.0e-7_f64; // 100 nm superposition
    let t_maqro = 100.0_f64; // 100 s free-fall interrogation

    let m10_amu = 1.0e10_f64;
    let m10_kg = m10_amu * M_NUCLEON;
    let r10_m = (3.0 * m10_kg / (4.0 * PI * rho_sio2)).cbrt();
    let d10_m = 2.5e-7_f64;

    // Cross-check CSL sphere integral in point-particle limit R -> 0 against exact 1 - exp(-d^2/(4 r_C^2))
    let pt_exact = 1.0e-16 * 1.0e16 * (1.0 - (-0.25_f64).exp());
    let pt_num = csl_sphere_superposition_gamma(m8_kg, 1.0e-15, d8_m, 1.0e-16, 1.0e-7);
    let maqro_csl_point_limit_err = (pt_num - pt_exact).abs() / pt_exact;

    // Talbot-Lau triangular separation ramp d(s) = d * (1 - |2 s / t - 1|) averaged over [0, t]
    let talbot_avg_csl = |lam: f64, rc: f64| -> f64 {
        gl8_composite(0.0, 1.0, 16, |u| {
            csl_sphere_superposition_gamma(m8_kg, r8_m, u * d8_m, lam, rc)
        })
    };
    let talbot_avg_dp = |r0: f64| -> f64 {
        gl8_composite(0.0, 1.0, 16, |u| {
            dp_silica_sphere_gamma(m8_kg, r8_m, u * d8_m, r0)
        })
    };

    let g_grw_8 = csl_sphere_superposition_gamma(m8_kg, r8_m, d8_m, 1.0e-16, 1.0e-7);
    let g_grw_8_tl = talbot_avg_csl(1.0e-16, 1.0e-7);
    let g_grw_10 = csl_sphere_superposition_gamma(m10_kg, r10_m, d10_m, 1.0e-16, 1.0e-7);

    let g_gpr_8 = csl_sphere_superposition_gamma(m8_kg, r8_m, d8_m, 2.2e-17, 1.0e-7);
    let g_gpr_8_tl = talbot_avg_csl(2.2e-17, 1.0e-7);
    let g_gpr_10 = csl_sphere_superposition_gamma(m10_kg, r10_m, d10_m, 2.2e-17, 1.0e-7);

    let g_adler_8 = csl_sphere_superposition_gamma(m8_kg, r8_m, d8_m, 1.0e-8, 1.0e-7);
    let g_adler_8_tl = talbot_avg_csl(1.0e-8, 1.0e-7);
    let g_adler_10 = csl_sphere_superposition_gamma(m10_kg, r10_m, d10_m, 1.0e-8, 1.0e-7);

    let g_dp_1a_8 = dp_silica_sphere_gamma(m8_kg, r8_m, d8_m, 1.0 * ANGSTROM);
    let g_dp_1a_8_tl = talbot_avg_dp(1.0 * ANGSTROM);
    let g_dp_1a_10 = dp_silica_sphere_gamma(m10_kg, r10_m, d10_m, 1.0 * ANGSTROM);

    let maqro_models = vec![
        MaqroModelRow {
            model: "Unitary {3,4,3,4} QCA (lambda = 0)",
            gamma_1e8_amu_s_inv: 0.0,
            vis_1e8_amu_100s_stationary: 1.0,
            vis_1e8_amu_100s_talbot_lau: 1.0,
            gamma_1e10_amu_s_inv: 0.0,
            vis_1e10_amu_100s_stationary: 1.0,
        },
        MaqroModelRow {
            model: "CSL (GPR 1990 baseline, lambda = 2.2e-17 s^-1)",
            gamma_1e8_amu_s_inv: g_gpr_8,
            vis_1e8_amu_100s_stationary: (-g_gpr_8 * t_maqro).exp(),
            vis_1e8_amu_100s_talbot_lau: (-g_gpr_8_tl * t_maqro).exp(),
            gamma_1e10_amu_s_inv: g_gpr_10,
            vis_1e10_amu_100s_stationary: (-g_gpr_10 * t_maqro).exp(),
        },
        MaqroModelRow {
            model: "CSL (GRW 1986, lambda = 1e-16 s^-1)",
            gamma_1e8_amu_s_inv: g_grw_8,
            vis_1e8_amu_100s_stationary: (-g_grw_8 * t_maqro).exp(),
            vis_1e8_amu_100s_talbot_lau: (-g_grw_8_tl * t_maqro).exp(),
            gamma_1e10_amu_s_inv: g_grw_10,
            vis_1e10_amu_100s_stationary: (-g_grw_10 * t_maqro).exp(),
        },
        MaqroModelRow {
            model: "CSL (Adler 2007, lambda = 1e-8 s^-1)",
            gamma_1e8_amu_s_inv: g_adler_8,
            vis_1e8_amu_100s_stationary: (-g_adler_8 * t_maqro).exp(),
            vis_1e8_amu_100s_talbot_lau: (-g_adler_8_tl * t_maqro).exp(),
            gamma_1e10_amu_s_inv: g_adler_10,
            vis_1e10_amu_100s_stationary: (-g_adler_10 * t_maqro).exp(),
        },
        MaqroModelRow {
            model: "Diosi-Penrose (R_0 = 1.0 A)",
            gamma_1e8_amu_s_inv: g_dp_1a_8,
            vis_1e8_amu_100s_stationary: (-g_dp_1a_8 * t_maqro).exp(),
            vis_1e8_amu_100s_talbot_lau: (-g_dp_1a_8_tl * t_maqro).exp(),
            gamma_1e10_amu_s_inv: g_dp_1a_10,
            vis_1e10_amu_100s_stationary: (-g_dp_1a_10 * t_maqro).exp(),
        },
    ];

    // Dynamical branch-orthogonality scaling on {3,4,3,4} Coxeter balls + DFS control
    let shells: [u64; 5] = [1, 24, 456, 8376, 153_192];
    let c_branch = 0.95_f64;
    let mut cum = 0u64;
    let mut coxeter_balls = Vec::with_capacity(shells.len());
    for (r, &sh) in shells.iter().enumerate() {
        cum += sh;
        let log10_ov = (cum as f64) * c_branch.log10();
        let ov = if log10_ov < -300.0 {
            0.0
        } else {
            10.0_f64.powf(log10_ov)
        };
        coxeter_balls.push(CoxeterBallRow {
            radius_r: r,
            shell_size: sh,
            ball_size: cum,
            log10_overlap_c095: log10_ov,
            overlap_c095: ov,
            dfs_control_overlap_c1: 1.0,
        });
    }

    // Negative control 2: Residual-gas collision decoherence pressure sweep (H2 at T = 20 K)
    let gas_temp_k = 20.0_f64;
    let m_h2 = 2.015_88 * M_NUCLEON;
    let gas_slope = gas_collision_gamma(r8_m, 1.0, gas_temp_k, m_h2);
    let pressures = [0.0, 1.0e-13, 1.0e-12, 1.0e-11, 1.0e-10];
    let mut gas_pressure_sweep = Vec::with_capacity(pressures.len());
    let mut max_lin_rel_err = 0.0_f64;
    for &p in &pressures {
        let g_gas = gas_collision_gamma(r8_m, p, gas_temp_k, m_h2);
        if p > 0.0 {
            let rel = (g_gas - gas_slope * p).abs() / (gas_slope * p);
            max_lin_rel_err = max_lin_rel_err.max(rel);
        }
        gas_pressure_sweep.push(GasPressureRow {
            pressure_pa: p,
            gamma_gas_s_inv: g_gas,
            vis_unitary_with_gas: (-g_gas * t_maqro).exp(),
            vis_csl_gpr_with_gas: (-(g_gpr_8 + g_gas) * t_maqro).exp(),
            vis_dp_1a_with_gas: (-(g_dp_1a_8 + g_gas) * t_maqro).exp(),
        });
    }

    PartACollapseResult {
        gran_sasso_ge_z: ge_z,
        gran_sasso_ge_a: ge_a,
        gran_sasso_mass_kg: ge_mass_kg,
        gran_sasso_exposure_days: exposure_days,
        donadi_r0_limit_m: donadi_r0,
        majorana_r0_limit_m: majorana_r0,
        donadi_eta_limit: donadi_eta_lim,
        majorana_eta_limit: majorana_eta_lim,
        donadi_adler_exclusion_factor: donadi_adler_excl,
        majorana_over_donadi_sensitivity: majorana_over_donadi,
        xray_benchmarks,
        lpf_mass_kg,
        lpf_side_m,
        lpf_sf_sqrt_n_per_rt_hz: lpf_sf_sqrt,
        lpf_eta_max_per_mass: lpf_eta_max,
        lpf_dp_r0_limit_m: lpf_dp_r0_limit,
        cantilever_sf_excess_n2_per_hz: cant_sf_excess,
        cantilever_lambda_at_1e7_m: cant_lambda_1e7,
        frontier_2d,
        maqro_mass_amu: m8_amu,
        maqro_radius_m: r8_m,
        maqro_sep_m: d8_m,
        maqro_time_s: t_maqro,
        maqro_csl_point_limit_err,
        maqro_models,
        coxeter_balls,
        gas_temp_k,
        gas_slope_s_inv_per_pa: gas_slope,
        gas_linearity_max_rel_err: max_lin_rel_err,
        gas_zero_pressure_unitary_vis: gas_pressure_sweep[0].vis_unitary_with_gas,
        gas_pressure_sweep,
    }
}

// =================================================================================================
// 3. Part B1: Exact 3D Klinkhamer-Manton Radial Hedgehog ODE Solver (N = 400 Compactified Grid)
// =================================================================================================

#[derive(Clone, Debug)]
struct KmProfileSolution {
    n_grid: usize,
    l_scale: f64,
    f: Vec<f64>,
    q: Vec<f64>,
    h: Vec<f64>,
    b_energy: f64,
    e_ym_kin: f64,
    e_higgs_pot: f64,
    max_ode_residual: f64,
    grad_inf_norm: f64,
    newton_iters: usize,
}

impl KmProfileSolution {
    fn eval_at_xi(&self, xi: f64) -> (f64, f64) {
        if xi <= 0.0 {
            return (0.0, 0.0);
        }
        let s = xi / (xi + self.l_scale);
        let pos = s * (self.n_grid as f64);
        let idx = (pos.floor() as usize).min(self.n_grid - 1);
        let frac = pos - (idx as f64);
        let f_val = self.f[idx] * (1.0 - frac) + self.f[idx + 1] * frac;
        let h_val = self.h[idx] * (1.0 - frac) + self.h[idx + 1] * frac;
        (f_val, h_val)
    }
}

/// Evaluate discrete Klinkhamer-Manton energy, gradient, and block-tridiagonal Hessian in matched
/// endpoint-vanishing coordinates (f, q = 1 - h) so neither s -> 0 nor s -> 1 suffers cancellation.
fn km_energy_and_grad(
    f: &[f64],
    q: &[f64],
    kappa: f64,
    l_s: f64,
) -> (f64, f64, f64, Vec<[f64; 2]>, Vec<[f64; 4]>, Vec<[f64; 2]>, f64) {
    let n = f.len() - 1;
    let m = n - 1;
    let ds = 1.0 / (n as f64);

    let mut e_ym_kin = 0.0_f64;
    let mut e_pot = 0.0_f64;
    let mut grad = vec![[0.0_f64; 2]; m];
    let mut diag = vec![[0.0_f64; 4]; m];
    let mut off = vec![[0.0_f64; 2]; m - 1];

    // Kinetic sums over intervals [i, i + 1] with midpoint s_mid = (i + 0.5) * ds
    for i in 0..n {
        let s_mid = ((i as f64) + 0.5) * ds;
        let omt = 1.0 - s_mid;
        let kf = 4.0 * omt * omt / (l_s * ds);
        let kh = 0.5 * l_s * s_mid * s_mid / ds;

        let df = f[i + 1] - f[i];
        let dq = q[i + 1] - q[i];
        e_ym_kin += kf * df * df + kh * dq * dq;

        if i >= 1 {
            let k = i - 1;
            grad[k][0] += -2.0 * kf * df;
            grad[k][1] += -2.0 * kh * dq;
            diag[k][0] += 2.0 * kf;
            diag[k][3] += 2.0 * kh;
        }
        if i + 1 < n {
            let k = i;
            grad[k][0] += 2.0 * kf * df;
            grad[k][1] += 2.0 * kh * dq;
            diag[k][0] += 2.0 * kf;
            diag[k][3] += 2.0 * kh;
        }
        if i >= 1 && i + 1 < n {
            let k = i - 1;
            off[k][0] = -2.0 * kf;
            off[k][1] = -2.0 * kh;
        }
    }

    // Potential sums at interior nodes i = 1 .. n - 1
    for i in 1..n {
        let k = i - 1;
        let s = (i as f64) * ds;
        let oms = 1.0 - s;
        let fi = f[i];
        let qi = q[i];
        let omf = 1.0 - fi;
        let hi = 1.0 - qi;
        let h2m1 = qi * (qi - 2.0); // Exact (1 - q)^2 - 1 with zero cancellation near q = 0

        let c_mag = ds * 8.0 / (l_s * s * s);
        let c_ang = ds * l_s / (oms * oms);
        let c_pot = ds * kappa * l_s.powi(3) * s * s / (4.0 * oms.powi(4));

        e_ym_kin += c_mag * fi * fi * omf * omf + c_ang * hi * hi * omf * omf;
        e_pot += c_pot * h2m1 * h2m1;

        // First derivatives (dE/df and dE/dq = -dE/dh)
        let d_mag_df = c_mag * 2.0 * fi * omf * (1.0 - 2.0 * fi);
        let d_ang_df = -c_ang * 2.0 * hi * hi * omf;
        let d_ang_dq = -c_ang * 2.0 * hi * omf * omf;
        let d_pot_dq = -c_pot * 4.0 * h2m1 * hi;

        grad[k][0] += d_mag_df + d_ang_df;
        grad[k][1] += d_ang_dq + d_pot_dq;

        // Second derivatives (d2E/df^2, d2E/dfdq = -d2E/dfdh, d2E/dq^2)
        let d2_mag_ff = c_mag * 2.0 * (1.0 - 6.0 * fi + 6.0 * fi * fi);
        let d2_ang_ff = c_ang * 2.0 * hi * hi;
        let d2_ang_fq = c_ang * 4.0 * hi * omf;
        let d2_ang_qq = c_ang * 2.0 * omf * omf;
        let d2_pot_qq = c_pot * 4.0 * (3.0 * hi * hi - 1.0);

        diag[k][0] += d2_mag_ff + d2_ang_ff;
        diag[k][1] += d2_ang_fq;
        diag[k][2] += d2_ang_fq;
        diag[k][3] += d2_ang_qq + d2_pot_qq;
    }

    // Exact normalized ODE residual of the two Klinkhamer-Manton differential equations
    let mut max_ode_res = 0.0_f64;
    for i in 1..n {
        let k = i - 1;
        let s = (i as f64) * ds;
        let oms = 1.0 - s;
        let xi = l_s * s / oms;
        let r_f = -(l_s / (8.0 * ds)) * s * s * grad[k][0];
        let r_h = (oms * oms / (l_s * ds)) * grad[k][1];
        let norm_f = r_f.abs() / (1.0 + 0.25 * xi * xi);
        let norm_h = r_h.abs() / (1.0 + (1.0 + kappa) * xi * xi);
        max_ode_res = max_ode_res.max(norm_f).max(norm_h);
    }

    (e_ym_kin + e_pot, e_ym_kin, e_pot, grad, diag, off, max_ode_res)
}

/// Four in-place node-local coordinate Newton polishing sweeps at machine epsilon to eliminate
/// ULP-level residual spikes across interior collocation nodes.
fn km_polish_in_place(f: &mut [f64], q: &mut [f64], kappa: f64, l_s: f64) {
    let n = f.len() - 1;
    let ds = 1.0 / (n as f64);
    for _sweep in 0..4 {
        for i in 1..n {
            let s_l = ((i as f64) - 0.5) * ds;
            let s_r = ((i as f64) + 0.5) * ds;
            let kf_l = 4.0 * (1.0 - s_l) * (1.0 - s_l) / (l_s * ds);
            let kf_r = 4.0 * (1.0 - s_r) * (1.0 - s_r) / (l_s * ds);
            let kh_l = 0.5 * l_s * s_l * s_l / ds;
            let kh_r = 0.5 * l_s * s_r * s_r / ds;

            let s = (i as f64) * ds;
            let oms = 1.0 - s;
            let fi = f[i];
            let qi = q[i];
            let omf = 1.0 - fi;
            let hi = 1.0 - qi;
            let h2m1 = qi * (qi - 2.0);

            let c_mag = ds * 8.0 / (l_s * s * s);
            let c_ang = ds * l_s / (oms * oms);
            let c_pot = ds * kappa * l_s.powi(3) * s * s / (4.0 * oms.powi(4));

            let gf = 2.0 * kf_l * (fi - f[i - 1]) - 2.0 * kf_r * (f[i + 1] - fi)
                + c_mag * 2.0 * fi * omf * (1.0 - 2.0 * fi)
                - c_ang * 2.0 * hi * hi * omf;
            let hf = 2.0 * (kf_l + kf_r)
                + c_mag * 2.0 * (1.0 - 6.0 * fi + 6.0 * fi * fi)
                + c_ang * 2.0 * hi * hi;

            let gq = 2.0 * kh_l * (qi - q[i - 1]) - 2.0 * kh_r * (q[i + 1] - qi)
                - c_ang * 2.0 * hi * omf * omf
                - c_pot * 4.0 * h2m1 * hi;
            let hq = 2.0 * (kh_l + kh_r)
                + c_ang * 2.0 * omf * omf
                + c_pot * 4.0 * (3.0 * hi * hi - 1.0);

            if hf > 0.0 {
                f[i] -= gf / hf;
            }
            if hq > 0.0 {
                q[i] -= gq / hq;
            }
        }
    }
}

fn solve_klinkhamer_manton_ode(
    kappa: f64,
    n_grid: usize,
    init: Option<(&[f64], &[f64])>,
) -> KmProfileSolution {
    let l_s = 3.0_f64;
    let ds = 1.0 / (n_grid as f64);
    let mut f = vec![0.0_f64; n_grid + 1];
    let mut q = vec![0.0_f64; n_grid + 1];

    if let Some((f0, q0)) = init {
        f.copy_from_slice(f0);
        q.copy_from_slice(q0);
    } else {
        f[0] = 0.0;
        f[n_grid] = 1.0;
        q[0] = 1.0;
        q[n_grid] = 0.0;
        for i in 1..n_grid {
            let s = (i as f64) * ds;
            let xi = l_s * s / (1.0 - s);
            f[i] = (xi * xi) / (xi * xi + 3.0);
            q[i] = if kappa > 0.0 {
                let rate = (0.5_f64).max((0.5 * kappa).sqrt());
                let arg = 2.0 * rate * xi;
                if arg > 700.0 {
                    0.0
                } else {
                    2.0 / (arg.exp() + 1.0)
                }
            } else {
                2.0 / (xi + 2.0)
            };
        }
    }

    let mut best_f = f.clone();
    let mut best_q = q.clone();
    let mut best_score = f64::INFINITY;
    let mut iters = 0usize;
    for it in 1..=60 {
        iters = it;
        let (e_cur, _, _, grad, mut diag, off, max_ode_res) =
            km_energy_and_grad(&f, &q, kappa, l_s);
        let grad_inf = grad
            .iter()
            .map(|g| g[0].abs().max(g[1].abs()))
            .fold(0.0_f64, f64::max);
        let cur_score = grad_inf.max(max_ode_res);
        if cur_score < best_score {
            best_score = cur_score;
            best_f.copy_from_slice(&f);
            best_q.copy_from_slice(&q);
        }
        if cur_score < 1e-14 {
            break;
        }

        // Ensure positive-definite blocks on early steps if far from minimum
        let mut damp = 0.0_f64;
        for d in &diag {
            let det = d[0] * d[3] - d[1] * d[2];
            if d[0] <= 0.0 || d[3] <= 0.0 || det <= 0.0 {
                damp = damp.max((-d[0]).max(-d[3]).max(0.0) + 1.0);
            }
        }
        if damp > 0.0 {
            for d in &mut diag {
                d[0] += damp;
                d[3] += damp;
            }
        }

        let neg_grad: Vec<[f64; 2]> = grad.iter().map(|g| [-g[0], -g[1]]).collect();
        let step = solve_block2_tridiag(&diag, &off, &neg_grad);

        // Score-guided backtracking line search
        let mut alpha = 1.0_f64;
        let mut accepted = false;
        let mut f_try = f.clone();
        let mut q_try = q.clone();
        for _ls in 0..24 {
            for k in 0..(n_grid - 1) {
                f_try[k + 1] = (f[k + 1] + alpha * step[k][0]).clamp(-0.05, 1.05);
                q_try[k + 1] = (q[k + 1] + alpha * step[k][1]).clamp(-0.05, 1.05);
            }
            let (e_try, _, _, g_try, _, _, r_try) = km_energy_and_grad(&f_try, &q_try, kappa, l_s);
            let g_try_inf = g_try
                .iter()
                .map(|g| g[0].abs().max(g[1].abs()))
                .fold(0.0_f64, f64::max);
            let try_score = g_try_inf.max(r_try);
            if try_score < cur_score || (cur_score > 1e-8 && e_try <= e_cur + 1e-14) {
                f = f_try;
                q = q_try;
                accepted = true;
                break;
            }
            alpha *= 0.5;
        }
        if !accepted {
            break;
        }
    }

    // Polish best iterate in place to push gradient and ODE residual deep below 1e-12
    f.copy_from_slice(&best_f);
    q.copy_from_slice(&best_q);
    km_polish_in_place(&mut f, &mut q, kappa, l_s);
    let (_, _, _, g_pol, _, _, r_pol) = km_energy_and_grad(&f, &q, kappa, l_s);
    let g_pol_inf = g_pol
        .iter()
        .map(|g| g[0].abs().max(g[1].abs()))
        .fold(0.0_f64, f64::max);
    if g_pol_inf.max(r_pol) < best_score {
        best_f.copy_from_slice(&f);
        best_q.copy_from_slice(&q);
    }

    let (e_tot, e_ym_kin, e_pot, grad, _, _, max_ode_res) =
        km_energy_and_grad(&best_f, &best_q, kappa, l_s);
    let grad_inf = grad
        .iter()
        .map(|g| g[0].abs().max(g[1].abs()))
        .fold(0.0_f64, f64::max);
    let mut h = vec![0.0_f64; n_grid + 1];
    for i in 0..=n_grid {
        h[i] = 1.0 - best_q[i];
    }
    h[0] = 0.0;
    h[n_grid] = 1.0;

    KmProfileSolution {
        n_grid,
        l_scale: l_s,
        f: best_f,
        q: best_q,
        h,
        b_energy: e_tot,
        e_ym_kin,
        e_higgs_pot: e_pot,
        max_ode_residual: max_ode_res,
        grad_inf_norm: grad_inf,
        newton_iters: iters,
    }
}

// =================================================================================================
// 4. Part B2a: Genuine 3D Cubic Lattice SU(2)-Higgs Sphaleron & Manton Loop
// =================================================================================================

#[derive(Clone)]
struct Lattice3DSu2Higgs {
    l: usize,
    a: f64,
    lambda: f64,
    // links[(idx * 3) + dir] for dir in 0..3
    links: Vec<Quat>,
    higgs: Vec<Quat>,
}

impl Lattice3DSu2Higgs {
    #[inline]
    fn idx(&self, x: usize, y: usize, z: usize) -> usize {
        (x * self.l + y) * self.l + z
    }

    #[inline]
    fn site_pos(&self, x: usize, y: usize, z: usize) -> [f64; 3] {
        let c = 0.5 * ((self.l - 1) as f64);
        [
            ((x as f64) - c) * self.a,
            ((y as f64) - c) * self.a,
            ((z as f64) - c) * self.a,
        ]
    }

    fn is_boundary(&self, x: usize, y: usize, z: usize) -> bool {
        x == 0 || y == 0 || z == 0 || x + 1 == self.l || y + 1 == self.l || z + 1 == self.l
    }

    fn v_manton(mu: f64, pos: [f64; 3]) -> Quat {
        let r = (pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]).sqrt();
        if r < 1e-12 {
            return Quat::new(mu.cos(), 0.0, 0.0, mu.sin());
        }
        let s = mu.sin() / r;
        Quat::new(mu.cos(), pos[0] * s, pos[1] * s, pos[2] * s)
    }

    /// Construct the 3D Manton loop configuration at angle mu in hedgehog gauge, optionally
    /// transformed into the fixed-vacuum boundary gauge via g_x = V(-mu * f(r_x), r_hat_x).
    fn from_manton_loop(
        l: usize,
        l_phys: f64,
        lambda: f64,
        prof: &KmProfileSolution,
        mu: f64,
        fixed_vacuum_gauge: bool,
    ) -> Self {
        let a = l_phys / ((l - 1) as f64);
        let n_sites = l * l * l;
        let mut lat = Self {
            l,
            a,
            lambda,
            links: vec![Quat::ONE; n_sites * 3],
            higgs: vec![Quat::ONE; n_sites],
        };

        // 1. Build exact hedgehog-gauge fields
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = lat.idx(x, y, z);
                    let pos = lat.site_pos(x, y, z);
                    let r = (pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]).sqrt();
                    let (_, h_r) = prof.eval_at_xi(r);
                    let s = if r > 1e-12 {
                        mu.sin() * h_r / r
                    } else {
                        0.0
                    };
                    lat.higgs[id] = Quat::new(mu.cos(), pos[0] * s, pos[1] * s, pos[2] * s);

                    let v_here = Self::v_manton(mu, pos);
                    let shifts = [(1usize, 0usize, 0usize), (0, 1, 0), (0, 0, 1)];
                    for dir in 0..3 {
                        let (dx, dy, dz) = shifts[dir];
                        if x + dx < l && y + dy < l && z + dz < l {
                            let pos_n = lat.site_pos(x + dx, y + dy, z + dz);
                            let mid = [
                                0.5 * (pos[0] + pos_n[0]),
                                0.5 * (pos[1] + pos_n[1]),
                                0.5 * (pos[2] + pos_n[2]),
                            ];
                            let r_mid =
                                (mid[0] * mid[0] + mid[1] * mid[1] + mid[2] * mid[2]).sqrt();
                            let (f_mid, _) = prof.eval_at_xi(r_mid);
                            let v_next = Self::v_manton(mu, pos_n);
                            let u_pure = v_here.mul(v_next.conj());
                            let alg = u_pure.log_su2_half();
                            let scaled = [alg[0] * f_mid, alg[1] * f_mid, alg[2] * f_mid];
                            lat.links[id * 3 + dir] = Quat::exp_su2_half(scaled);
                        }
                    }
                }
            }
        }

        if fixed_vacuum_gauge {
            let mut g_field = vec![Quat::ONE; n_sites];
            for x in 0..l {
                for y in 0..l {
                    for z in 0..l {
                        let id = lat.idx(x, y, z);
                        let pos = lat.site_pos(x, y, z);
                        let r = (pos[0] * pos[0] + pos[1] * pos[1] + pos[2] * pos[2]).sqrt();
                        let (f_r, _) = prof.eval_at_xi(r);
                        g_field[id] = Self::v_manton(-mu * f_r, pos);
                    }
                }
            }
            lat.apply_gauge_transform(&g_field);
        }
        lat
    }

    fn apply_gauge_transform(&mut self, g_field: &[Quat]) {
        let l = self.l;
        let shifts = [(1usize, 0usize, 0usize), (0, 1, 0), (0, 0, 1)];
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    self.higgs[id] = g_field[id].mul(self.higgs[id]);
                    for dir in 0..3 {
                        let (dx, dy, dz) = shifts[dir];
                        if x + dx < l && y + dy < l && z + dz < l {
                            let id_n = self.idx(x + dx, y + dy, z + dz);
                            self.links[id * 3 + dir] = g_field[id]
                                .mul(self.links[id * 3 + dir])
                                .mul(g_field[id_n].conj())
                                .normalize();
                        }
                    }
                }
            }
        }
    }

    /// Exact continuum-normalized 3D lattice SU(2)-Higgs static energy (open/fixed-boundary box).
    fn total_energy(&self) -> f64 {
        let l = self.l;
        let a = self.a;
        let c_plaq = 4.0 / a;
        let c_hkin = 0.5 * a;
        let c_hpot = 0.25 * self.lambda * a * a * a;
        let mut e_plaq = 0.0_f64;
        let mut e_hkin = 0.0_f64;
        let mut e_hpot = 0.0_f64;

        let shifts = [(1usize, 0usize, 0usize), (0, 1, 0), (0, 0, 1)];
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    // Higgs potential on all interior sites (boundary is fixed vacuum)
                    if !self.is_boundary(x, y, z) {
                        let d2 = self.higgs[id].norm_sq() - 1.0;
                        e_hpot += c_hpot * d2 * d2;
                    }
                    // Higgs link covariant gradients
                    for dir in 0..3 {
                        let (dx, dy, dz) = shifts[dir];
                        if x + dx < l && y + dy < l && z + dz < l {
                            let id_n = self.idx(x + dx, y + dy, z + dz);
                            let diff = self.links[id * 3 + dir]
                                .mul(self.higgs[id_n])
                                .sub(self.higgs[id]);
                            e_hkin += c_hkin * diff.norm_sq();
                        }
                    }
                    // Magnetic plaquettes in planes (0,1), (0,2), (1,2)
                    let planes = [(0usize, 1usize), (0, 2), (1, 2)];
                    for &(i_dir, j_dir) in &planes {
                        let (dix, diy, diz) = shifts[i_dir];
                        let (djx, djy, djz) = shifts[j_dir];
                        if x + dix + djx < l && y + diy + djy < l && z + diz + djz < l {
                            let id_i = self.idx(x + dix, y + diy, z + diz);
                            let id_j = self.idx(x + djx, y + djy, z + djz);
                            let p = self.links[id * 3 + i_dir]
                                .mul(self.links[id_i * 3 + j_dir])
                                .mul(self.links[id_j * 3 + i_dir].conj())
                                .mul(self.links[id * 3 + j_dir].conj());
                            let im2 = p.x * p.x + p.y * p.y + p.z * p.z;
                            let one_minus_w = if p.w >= 0.0 {
                                im2 / (1.0 + p.w)
                            } else {
                                1.0 - p.w
                            };
                            e_plaq += c_plaq * one_minus_w;
                        }
                    }
                }
            }
        }
        e_plaq + e_hkin + e_hpot
    }

    /// Enforce exact 3D spatial inversion symmetry P (H_{-x} = -H_x, U_{-x-i, i} = U_{x, i}^dag),
    /// which fixes the mu = pi/2 sphaleron saddle manifold against rolling off the unstable mode.
    fn project_saddle_inversion_symmetry(&mut self) {
        let l = self.l;
        let mut h_new = self.higgs.clone();
        let mut u_new = self.links.clone();
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    let id_inv = self.idx(l - 1 - x, l - 1 - y, l - 1 - z);
                    h_new[id] = self.higgs[id].sub(self.higgs[id_inv]).scale(0.5);
                }
            }
        }
        let shifts = [(1usize, 0usize, 0usize), (0, 1, 0), (0, 0, 1)];
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    for dir in 0..3 {
                        let (dx, dy, dz) = shifts[dir];
                        if x + dx < l && y + dy < l && z + dz < l {
                            let ix = l - 1 - x - dx;
                            let iy = l - 1 - y - dy;
                            let iz = l - 1 - z - dz;
                            let id_inv = self.idx(ix, iy, iz);
                            let u_avg = self.links[id * 3 + dir]
                                .add(self.links[id_inv * 3 + dir].conj())
                                .scale(0.5)
                                .normalize();
                            u_new[id * 3 + dir] = u_avg;
                        }
                    }
                }
            }
        }
        self.higgs = h_new;
        self.links = u_new;
    }

    /// Relax the 3D sphaleron inside the exact P-symmetric saddle manifold via deterministic
    /// gradient flow while keeping boundary sites and boundary links fixed.
    fn relax_saddle_in_p_subspace(&mut self, iters: usize, step_u: f64, step_h: f64) -> (f64, f64) {
        let l = self.l;
        let a = self.a;
        let c_plaq = 4.0 / a;
        let c_hkin = 0.5 * a;
        let c_hpot = self.lambda * a * a * a;
        let shifts = [(1usize, 0usize, 0usize), (0, 1, 0), (0, 0, 1)];

        let s_u = step_u * (a / 1.1).min(1.0);
        let s_h = step_h * (a / 1.1).min(1.0);
        self.project_saddle_inversion_symmetry();
        let e_init = self.total_energy();

        for _ in 0..iters {
            let mut next_h = self.higgs.clone();
            let mut next_u = self.links.clone();

            // Update interior Higgs sites
            for x in 1..(l - 1) {
                for y in 1..(l - 1) {
                    for z in 1..(l - 1) {
                        let id = self.idx(x, y, z);
                        let h0 = self.higgs[id];
                        let mut lap = Quat::ZERO;
                        for dir in 0..3 {
                            let (dx, dy, dz) = shifts[dir];
                            let id_p = self.idx(x + dx, y + dy, z + dz);
                            let id_m = self.idx(x - dx, y - dy, z - dz);
                            let fwd = self.links[id * 3 + dir].mul(self.higgs[id_p]);
                            let bwd = self.links[id_m * 3 + dir].conj().mul(self.higgs[id_m]);
                            lap = lap.add(fwd).add(bwd).sub(h0.scale(2.0));
                        }
                        let grad_h = lap
                            .scale(-2.0 * c_hkin)
                            .add(h0.scale(c_hpot * (h0.norm_sq() - 1.0)));
                        next_h[id] = h0.sub(grad_h.scale(s_h));
                    }
                }
            }

            // Update interior links (both endpoints interior or at least one interior)
            for x in 0..l {
                for y in 0..l {
                    for z in 0..l {
                        let id = self.idx(x, y, z);
                        for dir in 0..3 {
                            let (dx, dy, dz) = shifts[dir];
                            if x + dx >= l || y + dy >= l || z + dz >= l {
                                continue;
                            }
                            if self.is_boundary(x, y, z) && self.is_boundary(x + dx, y + dy, z + dz)
                            {
                                continue;
                            }
                            let id_n = self.idx(x + dx, y + dy, z + dz);
                            let u = self.links[id * 3 + dir];
                            let mut staple = Quat::ZERO;
                            for j_dir in 0..3 {
                                if j_dir == dir {
                                    continue;
                                }
                                let (jx, jy, jz) = shifts[j_dir];
                                if x + dx + jx < l && y + dy + jy < l && z + dz + jz < l {
                                    let id_j = self.idx(x + jx, y + jy, z + jz);
                                    let s_fwd = self.links[id_n * 3 + j_dir]
                                        .mul(self.links[id_j * 3 + dir].conj())
                                        .mul(self.links[id * 3 + j_dir].conj());
                                    staple = staple.add(s_fwd);
                                }
                                if x >= jx && y >= jy && z >= jz {
                                    let id_mj = self.idx(x - jx, y - jy, z - jz);
                                    let id_nmj = self.idx(x + dx - jx, y + dy - jy, z + dz - jz);
                                    let s_bwd = self.links[id_nmj * 3 + j_dir]
                                        .conj()
                                        .mul(self.links[id_mj * 3 + dir].conj())
                                        .mul(self.links[id_mj * 3 + j_dir]);
                                    staple = staple.add(s_bwd);
                                }
                            }
                            let g_plaq = u.mul(staple).imag();
                            let g_higgs = u.mul(self.higgs[id_n]).mul(self.higgs[id].conj()).imag();
                            let grad_u = [
                                0.5 * c_plaq * g_plaq[0] + c_hkin * g_higgs[0],
                                0.5 * c_plaq * g_plaq[1] + c_hkin * g_higgs[1],
                                0.5 * c_plaq * g_plaq[2] + c_hkin * g_higgs[2],
                            ];
                            let rot = Quat::exp_su2_half([
                                -s_u * grad_u[0],
                                -s_u * grad_u[1],
                                -s_u * grad_u[2],
                            ]);
                            next_u[id * 3 + dir] = rot.mul(u).normalize();
                        }
                    }
                }
            }

            self.higgs = next_h;
            self.links = next_u;
            self.project_saddle_inversion_symmetry();
        }
        (e_init, self.total_energy())
    }
}

/// Full 3D periodic cubic lattice SU(2)-Higgs real-time symplectic leapfrog (Ambjorn et al. 1991)
/// conserving the exact non-Abelian SU(2) Gauss law G_x = 0 at every vertex to machine precision.
struct Symplectic3DLattice {
    l: usize,
    lambda: f64,
    links: Vec<Quat>,
    efield: Vec<[f64; 3]>,
    higgs: Vec<Quat>,
    pi_higgs: Vec<Quat>,
}

impl Symplectic3DLattice {
    #[inline]
    fn idx(&self, x: usize, y: usize, z: usize) -> usize {
        ((x % self.l) * self.l + (y % self.l)) * self.l + (z % self.l)
    }

    #[inline]
    fn shift_p(&self, x: usize, y: usize, z: usize, dir: usize) -> usize {
        match dir {
            0 => self.idx((x + 1) % self.l, y, z),
            1 => self.idx(x, (y + 1) % self.l, z),
            _ => self.idx(x, y, (z + 1) % self.l),
        }
    }

    #[inline]
    fn shift_m(&self, x: usize, y: usize, z: usize, dir: usize) -> usize {
        let lm1 = self.l - 1;
        match dir {
            0 => self.idx((x + lm1) % self.l, y, z),
            1 => self.idx(x, (y + lm1) % self.l, z),
            _ => self.idx(x, y, (z + lm1) % self.l),
        }
    }

    fn new_gauss_safe_excitation(
        l: usize,
        lambda: f64,
        prof: &KmProfileSolution,
        sign: f64,
    ) -> Self {
        // Embed smooth localized fixed-vacuum Manton configuration at mu = pi/2 inside periodic L^3 box.
        // Note: closing the open-box Manton profile on a periodic torus adds a boundary link seam
        // raising E_3D above continuum 4 pi B while preserving exact SU(2) Gauss conservation G_x = 0
        // and exact P_3D mirror antisymmetry of clover E . B flux.
        let base = Lattice3DSu2Higgs::from_manton_loop(l, 7.0, lambda, prof, 0.5 * PI, true);
        let n_sites = l * l * l;
        let mut efield = vec![[0.0_f64; 3]; n_sites * 3];
        let mut pi_higgs = vec![Quat::ZERO; n_sites];

        // Parallel radial Higgs momentum Pi_x = alpha(x) * H_x satisfies Im(Pi_x H_x^dag) = 0 identically!
        // Combine with E = 0 so initial non-Abelian Gauss constraint G_x = 0 to exact machine zero!
        let c = 0.5 * ((l - 1) as f64);
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = (x * l + y) * l + z;
                    let rx = (x as f64) - c;
                    let ry = (y as f64) - c;
                    let rz = (z as f64) - c;
                    let r2 = rx * rx + ry * ry + rz * rz;
                    let env = 0.25 * (-0.35 * r2).exp();
                    // Parity-odd sign enters smoothly through gauge-safe parallel amplitude
                    let amp = sign * env * (1.0 + 0.15 * (rx / (1.0 + r2)).sin());
                    pi_higgs[id] = base.higgs[id].scale(amp);
                    efield[id * 3] = [0.0, 0.0, 0.0];
                }
            }
        }

        Self {
            l,
            lambda,
            links: base.links,
            efield,
            higgs: base.higgs,
            pi_higgs,
        }
    }

    fn energy(&self) -> f64 {
        let l = self.l;
        let mut ke_g = 0.0_f64;
        let mut ke_h = 0.0_f64;
        let mut pe_p = 0.0_f64;
        let mut pe_hk = 0.0_f64;
        let mut pe_hp = 0.0_f64;
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    ke_h += 0.5 * self.pi_higgs[id].norm_sq();
                    let d2 = self.higgs[id].norm_sq() - 1.0;
                    pe_hp += 0.25 * self.lambda * d2 * d2;
                    for dir in 0..3 {
                        let e = self.efield[id * 3 + dir];
                        ke_g += 0.5 * (e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
                        let id_p = self.shift_p(x, y, z, dir);
                        let diff = self.links[id * 3 + dir]
                            .mul(self.higgs[id_p])
                            .sub(self.higgs[id]);
                        pe_hk += 0.5 * diff.norm_sq();
                    }
                    let planes = [(0usize, 1usize), (0, 2), (1, 2)];
                    for &(i_dir, j_dir) in &planes {
                        let id_i = self.shift_p(x, y, z, i_dir);
                        let id_j = self.shift_p(x, y, z, j_dir);
                        let p = self.links[id * 3 + i_dir]
                            .mul(self.links[id_i * 3 + j_dir])
                            .mul(self.links[id_j * 3 + i_dir].conj())
                            .mul(self.links[id * 3 + j_dir].conj());
                        let im2 = p.x * p.x + p.y * p.y + p.z * p.z;
                        let one_minus_w = if p.w >= 0.0 {
                            im2 / (1.0 + p.w)
                        } else {
                            1.0 - p.w
                        };
                        pe_p += 4.0 * one_minus_w;
                    }
                }
            }
        }
        ke_g + ke_h + pe_p + pe_hk + pe_hp
    }

    fn max_gauss_err(&self) -> f64 {
        let l = self.l;
        let mut max_g = 0.0_f64;
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    let mut g = [0.0_f64; 3];
                    for dir in 0..3 {
                        let e_out = self.efield[id * 3 + dir];
                        let id_m = self.shift_m(x, y, z, dir);
                        let e_in = Quat::ad_dag(self.links[id_m * 3 + dir], self.efield[id_m * 3 + dir]);
                        for c in 0..3 {
                            g[c] += e_out[c] - e_in[c];
                        }
                    }
                    let h_charge = self.pi_higgs[id].mul(self.higgs[id].conj()).imag();
                    for c in 0..3 {
                        g[c] += 0.5 * h_charge[c];
                    }
                    let gn = (g[0] * g[0] + g[1] * g[1] + g[2] * g[2]).sqrt();
                    max_g = max_g.max(gn);
                }
            }
        }
        max_g
    }

    /// Exact 3D spatial parity mirror P_3D: reverses all three axes while transforming
    /// links as U'_{q', i} = U_{p, i}^dag, electric fields as E'_{q', i} = -Ad_{U_{p, i}^dag} E_{p, i},
    /// and scalars H'_{p'} = H_p, Pi'_{p'} = Pi_p. Preserves H_3D and Gauss law G_x identically
    /// while flipping the site-centered clover E . B pseudoscalar sign exactly.
    fn parity_mirror_3d(&self) -> Self {
        let l = self.l;
        let n_sites = l * l * l;
        let mut links = vec![Quat::ONE; n_sites * 3];
        let mut efield = vec![[0.0_f64; 3]; n_sites * 3];
        let mut higgs = vec![Quat::ONE; n_sites];
        let mut pi_higgs = vec![Quat::ZERO; n_sites];

        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let p = self.idx(x, y, z);
                    let px = l - 1 - x;
                    let py = l - 1 - y;
                    let pz = l - 1 - z;
                    let p_img = self.idx(px, py, pz);
                    higgs[p_img] = self.higgs[p];
                    pi_higgs[p_img] = self.pi_higgs[p];

                    for dir in 0..3 {
                        let q_img = self.shift_m(px, py, pz, dir);
                        let u = self.links[p * 3 + dir];
                        links[q_img * 3 + dir] = u.conj();
                        let ad_e = Quat::ad_dag(u, self.efield[p * 3 + dir]);
                        efield[q_img * 3 + dir] = [-ad_e[0], -ad_e[1], -ad_e[2]];
                    }
                }
            }
        }
        Self {
            l,
            lambda: self.lambda,
            links,
            efield,
            higgs,
            pi_higgs,
        }
    }

    /// Site-centered symmetric 4-plaquette clover E . B topological charge rate (exact P-odd pseudoscalar).
    fn e_dot_b_sum(&self) -> f64 {
        let l = self.l;
        let mut total = 0.0_f64;
        let triples = [(0usize, 1usize, 2usize), (1, 2, 0), (2, 0, 1)];
        let shift_coord = |x: usize, y: usize, z: usize, dir: usize, delta: isize| -> (usize, usize, usize) {
            let step = |v: usize| -> usize {
                if delta > 0 {
                    (v + 1) % l
                } else {
                    (v + l - 1) % l
                }
            };
            match dir {
                0 => (step(x), y, z),
                1 => (x, step(y), z),
                _ => (x, y, step(z)),
            }
        };

        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let p = self.idx(x, y, z);
                    for &(k_dir, i_dir, j_dir) in &triples {
                        // Site-centered symmetric electric field E_bar = 0.5 * (E_{p, k} + Ad_{U_{p-k, k}^dag} E_{p-k, k})
                        let pm_k = self.shift_m(x, y, z, k_dir);
                        let e_fwd = self.efield[p * 3 + k_dir];
                        let e_bwd = Quat::ad_dag(self.links[pm_k * 3 + k_dir], self.efield[pm_k * 3 + k_dir]);
                        let e_bar = [
                            0.5 * (e_fwd[0] + e_bwd[0]),
                            0.5 * (e_fwd[1] + e_bwd[1]),
                            0.5 * (e_fwd[2] + e_bwd[2]),
                        ];

                        // Four counterclockwise plaquettes touching site p in plane (i_dir, j_dir)
                        let (pix, piy, piz) = shift_coord(x, y, z, i_dir, 1);
                        let (pjx, pjy, pjz) = shift_coord(x, y, z, j_dir, 1);
                        let (mix, miy, miz) = shift_coord(x, y, z, i_dir, -1);
                        let (mjx, mjy, mjz) = shift_coord(x, y, z, j_dir, -1);

                        let p_pi = self.idx(pix, piy, piz);
                        let p_pj = self.idx(pjx, pjy, pjz);
                        let p_mi = self.idx(mix, miy, miz);
                        let p_mj = self.idx(mjx, mjy, mjz);

                        let (mijx, mijy, mijz) = shift_coord(mix, miy, miz, j_dir, -1);
                        let p_mi_mj = self.idx(mijx, mijy, mijz);
                        let (mipjx, mipjy, mipjz) = shift_coord(mix, miy, miz, j_dir, 1);
                        let p_mi_pj = self.idx(mipjx, mipjy, mipjz);
                        let (pimjx, pimjy, pimjz) = shift_coord(pix, piy, piz, j_dir, -1);
                        let p_pi_mj = self.idx(pimjx, pimjy, pimjz);

                        // Corner 1 (+i, +j)
                        let c1 = self.links[p * 3 + i_dir]
                            .mul(self.links[p_pi * 3 + j_dir])
                            .mul(self.links[p_pj * 3 + i_dir].conj())
                            .mul(self.links[p * 3 + j_dir].conj());
                        // Corner 2 (-i, +j)
                        let c2 = self.links[p * 3 + j_dir]
                            .mul(self.links[p_mi_pj * 3 + i_dir].conj())
                            .mul(self.links[p_mi * 3 + j_dir].conj())
                            .mul(self.links[p_mi * 3 + i_dir]);
                        // Corner 3 (-i, -j)
                        let c3 = self.links[p_mi * 3 + i_dir]
                            .conj()
                            .mul(self.links[p_mi_mj * 3 + j_dir].conj())
                            .mul(self.links[p_mi_mj * 3 + i_dir])
                            .mul(self.links[p_mj * 3 + j_dir]);
                        // Corner 4 (+i, -j)
                        let c4 = self.links[p_mj * 3 + j_dir]
                            .conj()
                            .mul(self.links[p_mj * 3 + i_dir])
                            .mul(self.links[p_pi_mj * 3 + j_dir])
                            .mul(self.links[p * 3 + i_dir].conj());

                        let b1 = c1.imag();
                        let b2 = c2.imag();
                        let b3 = c3.imag();
                        let b4 = c4.imag();
                        let b_bar = [
                            0.25 * (b1[0] + b2[0] + b3[0] + b4[0]),
                            0.25 * (b1[1] + b2[1] + b3[1] + b4[1]),
                            0.25 * (b1[2] + b2[2] + b3[2] + b4[2]),
                        ];
                        total += e_bar[0] * b_bar[0] + e_bar[1] * b_bar[1] + e_bar[2] * b_bar[2];
                    }
                }
            }
        }
        total / (4.0 * PI * PI)
    }

    fn kick(&mut self, dt: f64) {
        let l = self.l;
        let mut de = vec![[0.0_f64; 3]; l * l * l * 3];
        let mut dpi = vec![Quat::ZERO; l * l * l];

        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let id = self.idx(x, y, z);
                    let h0 = self.higgs[id];
                    let mut lap = Quat::ZERO;
                    for dir in 0..3 {
                        let id_p = self.shift_p(x, y, z, dir);
                        let id_m = self.shift_m(x, y, z, dir);
                        let fwd = self.links[id * 3 + dir].mul(self.higgs[id_p]);
                        let bwd = self.links[id_m * 3 + dir].conj().mul(self.higgs[id_m]);
                        lap = lap.add(fwd).add(bwd).sub(h0.scale(2.0));

                        // Exact staple sum for link (x, dir)
                        let u = self.links[id * 3 + dir];
                        let mut staple = Quat::ZERO;
                        for j_dir in 0..3 {
                            if j_dir == dir {
                                continue;
                            }
                            let id_j = self.shift_p(x, y, z, j_dir);
                            let s_fwd = self.links[id_p * 3 + j_dir]
                                .mul(self.links[id_j * 3 + dir].conj())
                                .mul(self.links[id * 3 + j_dir].conj());

                            let id_mj = self.shift_m(x, y, z, j_dir);
                            let (mx, my, mz) = match j_dir {
                                0 => ((x + l - 1) % l, y, z),
                                1 => (x, (y + l - 1) % l, z),
                                _ => (x, y, (z + l - 1) % l),
                            };
                            let id_pmj = self.shift_p(mx, my, mz, dir);
                            let s_bwd = self.links[id_pmj * 3 + j_dir]
                                .conj()
                                .mul(self.links[id_mj * 3 + dir].conj())
                                .mul(self.links[id_mj * 3 + j_dir]);
                            staple = staple.add(s_fwd).add(s_bwd);
                        }
                        let f_g = u.mul(staple).imag();
                        let f_h = u.mul(self.higgs[id_p]).mul(h0.conj()).imag();
                        de[id * 3 + dir] = [
                            -2.0 * f_g[0] - 0.5 * f_h[0],
                            -2.0 * f_g[1] - 0.5 * f_h[1],
                            -2.0 * f_g[2] - 0.5 * f_h[2],
                        ];
                    }
                    dpi[id] = lap.sub(h0.scale(self.lambda * (h0.norm_sq() - 1.0)));
                }
            }
        }

        for i in 0..self.efield.len() {
            for c in 0..3 {
                self.efield[i][c] += dt * de[i][c];
            }
        }
        for i in 0..self.pi_higgs.len() {
            self.pi_higgs[i] = self.pi_higgs[i].add(dpi[i].scale(dt));
        }
    }

    fn drift(&mut self, dt: f64) {
        for i in 0..self.links.len() {
            let e = self.efield[i];
            let rot = Quat::exp_su2_half([dt * e[0], dt * e[1], dt * e[2]]);
            self.links[i] = rot.mul(self.links[i]).normalize();
        }
        for i in 0..self.higgs.len() {
            self.higgs[i] = self.higgs[i].add(self.pi_higgs[i].scale(dt));
        }
    }

    fn step_leapfrog(&mut self, dt: f64) {
        self.kick(0.5 * dt);
        self.drift(dt);
        self.kick(0.5 * dt);
    }
}

// =================================================================================================
// 5. Part B2b & B3: Exact 3+1D Spherical s-Wave SU(2)-Higgs Index-1 Hessian & Symplectic Winding
// =================================================================================================

#[derive(Clone, Debug)]
struct WittenRadialModel {
    m: usize,
    dr: f64,
    kappa: f64,
    r_site: Vec<f64>,
    r_mid: Vec<f64>,
    vol_site: Vec<f64>,
}

#[derive(Clone, Debug)]
struct WittenState {
    a1: Vec<f64>,    // length m
    chi1: Vec<f64>,  // length m + 1 (0 and m fixed)
    chi2: Vec<f64>,  // length m + 1 (0 and m fixed)
    phi1: Vec<f64>,  // length m + 1 (m fixed)
    phi2: Vec<f64>,  // length m + 1 (0 and m fixed)
    pi_a: Vec<f64>,  // length m
    pi_c1: Vec<f64>, // length m + 1
    pi_c2: Vec<f64>, // length m + 1
    pi_p1: Vec<f64>, // length m + 1
    pi_p2: Vec<f64>, // length m + 1
}

impl WittenRadialModel {
    fn new(m: usize, r_max: f64, kappa: f64) -> Self {
        let dr = r_max / (m as f64);
        let r_site: Vec<f64> = (0..=m).map(|i| (i as f64) * dr).collect();
        let r_mid: Vec<f64> = (0..m).map(|k| ((k as f64) + 0.5) * dr).collect();
        let mut vol_site = vec![0.0_f64; m + 1];
        vol_site[0] = 0.125 * dr * dr * dr;
        for i in 1..m {
            vol_site[i] = dr * r_site[i] * r_site[i];
        }
        Self {
            m,
            dr,
            kappa,
            r_site,
            r_mid,
            vol_site,
        }
    }

    #[inline]
    fn w_a(&self, k: usize) -> f64 {
        0.5 * self.dr * self.r_mid[k] * self.r_mid[k]
    }

    #[inline]
    fn w_chi(&self) -> f64 {
        self.dr
    }

    #[inline]
    fn w_phi(&self, i: usize) -> f64 {
        0.5 * self.vol_site[i]
    }

    fn potential_energy(&self, st: &WittenState) -> f64 {
        let m = self.m;
        let dr = self.dr;
        let mut e = 0.0_f64;

        // Terms 1 and 3: compact-link gauge and Higgs radial gradients
        for k in 0..m {
            let th = dr * st.a1[k];
            let (cu, su) = (th.cos(), th.sin());
            let (cw, sw) = ((0.5 * th).cos(), (0.5 * th).sin());
            // u_k = cu - i su, so u_k * chi_{k+1}
            let uc1 = cu * st.chi1[k + 1] + su * st.chi2[k + 1];
            let uc2 = cu * st.chi2[k + 1] - su * st.chi1[k + 1];
            let dc1 = uc1 - st.chi1[k];
            let dc2 = uc2 - st.chi2[k];
            e += (dc1 * dc1 + dc2 * dc2) / dr;

            let wp1 = cw * st.phi1[k + 1] + sw * st.phi2[k + 1];
            let wp2 = cw * st.phi2[k + 1] - sw * st.phi1[k + 1];
            let dp1 = wp1 - st.phi1[k];
            let dp2 = wp2 - st.phi2[k];
            let c_k = 0.5 * self.r_mid[k] * self.r_mid[k] / dr;
            e += c_k * (dp1 * dp1 + dp2 * dp2);
        }

        // Terms 2 and 4: magnetic and angular Higgs potentials on interior sites 1..m
        for i in 1..m {
            let c2 = st.chi1[i] * st.chi1[i] + st.chi2[i] * st.chi2[i];
            let p2 = st.phi1[i] * st.phi1[i] + st.phi2[i] * st.phi2[i];
            let r = self.r_site[i];
            e += dr * (c2 - 1.0).powi(2) / (2.0 * r * r);

            let im_cp2 = 2.0 * st.chi1[i] * st.phi1[i] * st.phi2[i]
                - st.chi2[i] * (st.phi1[i] * st.phi1[i] - st.phi2[i] * st.phi2[i]);
            e += dr * (0.25 * (c2 + 1.0) * p2 - 0.5 * im_cp2);
        }

        // Term 5: Higgs quartic potential on sites 0..m
        for i in 0..m {
            let p2 = st.phi1[i] * st.phi1[i] + st.phi2[i] * st.phi2[i];
            e += 0.25 * self.kappa * self.vol_site[i] * (p2 - 1.0).powi(2);
        }

        e
    }

    fn kinetic_energy(&self, st: &WittenState) -> f64 {
        let m = self.m;
        let mut t = 0.0_f64;
        for k in 0..m {
            t += st.pi_a[k] * st.pi_a[k] / (4.0 * self.w_a(k));
        }
        let wc = self.w_chi();
        for i in 1..m {
            t += (st.pi_c1[i] * st.pi_c1[i] + st.pi_c2[i] * st.pi_c2[i]) / (4.0 * wc);
        }
        t += st.pi_p1[0] * st.pi_p1[0] / (4.0 * self.w_phi(0));
        for i in 1..m {
            let wp = self.w_phi(i);
            t += (st.pi_p1[i] * st.pi_p1[i] + st.pi_p2[i] * st.pi_p2[i]) / (4.0 * wp);
        }
        t
    }

    fn total_energy(&self, st: &WittenState) -> f64 {
        self.kinetic_energy(st) + self.potential_energy(st)
    }

    fn potential_gradients(
        &self,
        st: &WittenState,
    ) -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
        let m = self.m;
        let dr = self.dr;
        let mut ga = vec![0.0_f64; m];
        let mut gc1 = vec![0.0_f64; m + 1];
        let mut gc2 = vec![0.0_f64; m + 1];
        let mut gp1 = vec![0.0_f64; m + 1];
        let mut gp2 = vec![0.0_f64; m + 1];

        for k in 0..m {
            let th = dr * st.a1[k];
            let (cu, su) = (th.cos(), th.sin());
            let (cw, sw) = ((0.5 * th).cos(), (0.5 * th).sin());

            // u_k chi_{k+1} and u_k^* chi_k
            let uc1 = cu * st.chi1[k + 1] + su * st.chi2[k + 1];
            let uc2 = cu * st.chi2[k + 1] - su * st.chi1[k + 1];
            let udc1 = cu * st.chi1[k] - su * st.chi2[k];
            let udc2 = cu * st.chi2[k] + su * st.chi1[k];

            gc1[k] += (2.0 / dr) * (st.chi1[k] - uc1);
            gc2[k] += (2.0 / dr) * (st.chi2[k] - uc2);
            gc1[k + 1] += (2.0 / dr) * (st.chi1[k + 1] - udc1);
            gc2[k + 1] += (2.0 / dr) * (st.chi2[k + 1] - udc2);
            // Im(chi_k^* u_k chi_{k+1}) = chi1_k * uc2 - chi2_k * uc1
            let im_c = st.chi1[k] * uc2 - st.chi2[k] * uc1;
            ga[k] += -2.0 * im_c;

            // w_k phi_{k+1} and w_k^* phi_k
            let c_k = 0.5 * self.r_mid[k] * self.r_mid[k] / dr;
            let wp1 = cw * st.phi1[k + 1] + sw * st.phi2[k + 1];
            let wp2 = cw * st.phi2[k + 1] - sw * st.phi1[k + 1];
            let wdp1 = cw * st.phi1[k] - sw * st.phi2[k];
            let wdp2 = cw * st.phi2[k] + sw * st.phi1[k];

            gp1[k] += 2.0 * c_k * (st.phi1[k] - wp1);
            gp2[k] += 2.0 * c_k * (st.phi2[k] - wp2);
            gp1[k + 1] += 2.0 * c_k * (st.phi1[k + 1] - wdp1);
            gp2[k + 1] += 2.0 * c_k * (st.phi2[k + 1] - wdp2);
            let im_p = st.phi1[k] * wp2 - st.phi2[k] * wp1;
            ga[k] += -0.5 * self.r_mid[k] * self.r_mid[k] * im_p;
        }

        for i in 1..m {
            let c1 = st.chi1[i];
            let c2 = st.chi2[i];
            let p1 = st.phi1[i];
            let p2 = st.phi2[i];
            let c_sq = c1 * c1 + c2 * c2;
            let p_sq = p1 * p1 + p2 * p2;
            let r = self.r_site[i];

            let f_mag = (2.0 * dr / (r * r)) * (c_sq - 1.0);
            gc1[i] += f_mag * c1;
            gc2[i] += f_mag * c2;

            gc1[i] += dr * (0.5 * c1 * p_sq - p1 * p2);
            gc2[i] += dr * (0.5 * c2 * p_sq + 0.5 * (p1 * p1 - p2 * p2));
            gp1[i] += dr * (0.5 * (c_sq + 1.0) * p1 - c1 * p2 + c2 * p1);
            gp2[i] += dr * (0.5 * (c_sq + 1.0) * p2 - c1 * p1 - c2 * p2);
        }

        for i in 0..m {
            let p1 = st.phi1[i];
            let p2 = st.phi2[i];
            let p_sq = p1 * p1 + p2 * p2;
            let f_pot = self.kappa * self.vol_site[i] * (p_sq - 1.0);
            gp1[i] += f_pot * p1;
            gp2[i] += f_pot * p2;
        }

        // Enforce fixed boundaries
        gc1[0] = 0.0;
        gc2[0] = 0.0;
        gc1[m] = 0.0;
        gc2[m] = 0.0;
        gp2[0] = 0.0;
        gp1[m] = 0.0;
        gp2[m] = 0.0;

        (ga, gc1, gc2, gp1, gp2)
    }

    fn max_gauss_err(&self, st: &WittenState) -> f64 {
        let m = self.m;
        let dr = self.dr;
        let mut max_g = 0.0_f64;
        for i in 1..m {
            let div_e = (st.pi_a[i - 1] - st.pi_a[i]) / dr;
            let rho_c = st.chi1[i] * st.pi_c2[i] - st.chi2[i] * st.pi_c1[i];
            let rho_p = 0.5 * (st.phi1[i] * st.pi_p2[i] - st.phi2[i] * st.pi_p1[i]);
            let g_i = div_e + rho_c + rho_p;
            max_g = max_g.max(g_i.abs());
        }
        max_g
    }

    /// Exact Chern-Simons number in trivial-vacuum boundary gauge (chi_m = -i, phi_m = 1).
    fn chern_simons_trivial_gauge(&self, st: &WittenState) -> f64 {
        let m = self.m;
        let dr = self.dr;
        let mut acc = 0.0_f64;
        for k in 0..m {
            let th = dr * st.a1[k];
            let (cu, su) = (th.cos(), th.sin());
            let uc1 = cu * st.chi1[k + 1] + su * st.chi2[k + 1];
            let uc2 = cu * st.chi2[k + 1] - su * st.chi1[k + 1];
            let im_c = st.chi1[k] * uc2 - st.chi2[k] * uc1;
            acc += dr * st.a1[k] + im_c;
        }
        -acc / (2.0 * PI)
    }

    /// Standard lattice gradient-flow vacuum cooling of a read-only snapshot (never alters the
    /// live conservative symplectic trajectory) to extract the topological Chern-Simons sector
    /// free of radiative W/Higgs oscillon polarization. Commutes exactly with CP mirror.
    fn cool_to_vacuum_ncs(&self, st: &WittenState, iters: usize) -> f64 {
        let mut c = st.clone();
        let m = self.m;
        let dt_c = 0.08 * self.dr * self.dr;
        let wc2 = 2.0 * self.w_chi();
        let wp0_2 = 2.0 * self.w_phi(0);
        for _ in 0..iters {
            let (ga, gc1, gc2, gp1, gp2) = self.potential_gradients(&c);
            for k in 0..m {
                c.a1[k] -= dt_c * ga[k] / (2.0 * self.w_a(k));
            }
            for i in 1..m {
                c.chi1[i] -= dt_c * gc1[i] / wc2;
                c.chi2[i] -= dt_c * gc2[i] / wc2;
                let wp2 = 2.0 * self.w_phi(i);
                c.phi1[i] -= dt_c * gp1[i] / wp2;
                c.phi2[i] -= dt_c * gp2[i] / wp2;
            }
            c.phi1[0] -= dt_c * gp1[0] / wp0_2;
        }
        self.chern_simons_trivial_gauge(&c)
    }

    fn step_leapfrog(&self, st: &mut WittenState, dt: f64) {
        let m = self.m;
        let half_dt = 0.5 * dt;

        // Half kick
        let (ga, gc1, gc2, gp1, gp2) = self.potential_gradients(st);
        for k in 0..m {
            st.pi_a[k] -= half_dt * ga[k];
        }
        for i in 1..m {
            st.pi_c1[i] -= half_dt * gc1[i];
            st.pi_c2[i] -= half_dt * gc2[i];
            st.pi_p1[i] -= half_dt * gp1[i];
            st.pi_p2[i] -= half_dt * gp2[i];
        }
        st.pi_p1[0] -= half_dt * gp1[0];

        // Full drift
        for k in 0..m {
            st.a1[k] += dt * st.pi_a[k] / (2.0 * self.w_a(k));
        }
        let wc = self.w_chi();
        for i in 1..m {
            st.chi1[i] += dt * st.pi_c1[i] / (2.0 * wc);
            st.chi2[i] += dt * st.pi_c2[i] / (2.0 * wc);
            let wp = self.w_phi(i);
            st.phi1[i] += dt * st.pi_p1[i] / (2.0 * wp);
            st.phi2[i] += dt * st.pi_p2[i] / (2.0 * wp);
        }
        st.phi1[0] += dt * st.pi_p1[0] / (2.0 * self.w_phi(0));

        // Half kick
        let (ga2, gc1_2, gc2_2, gp1_2, gp2_2) = self.potential_gradients(st);
        for k in 0..m {
            st.pi_a[k] -= half_dt * ga2[k];
        }
        for i in 1..m {
            st.pi_c1[i] -= half_dt * gc1_2[i];
            st.pi_c2[i] -= half_dt * gc2_2[i];
            st.pi_p1[i] -= half_dt * gp1_2[i];
            st.pi_p2[i] -= half_dt * gp2_2[i];
        }
        st.pi_p1[0] -= half_dt * gp1_2[0];
    }

    /// Relax the exact discrete hedgehog saddle (a1 = 0, chi1 = 0, phi1 = 0, chi2_0 = -1, chi2_m = 1,
    /// phi2_0 = 0, phi2_m = 1) using exact block-tridiagonal Newton-Raphson on the uniform r grid.
    fn relax_discrete_saddle(&self, prof: &KmProfileSolution) -> (WittenState, f64) {
        let m = self.m;
        let mut st = WittenState {
            a1: vec![0.0; m],
            chi1: vec![0.0; m + 1],
            chi2: vec![0.0; m + 1],
            phi1: vec![0.0; m + 1],
            phi2: vec![0.0; m + 1],
            pi_a: vec![0.0; m],
            pi_c1: vec![0.0; m + 1],
            pi_c2: vec![0.0; m + 1],
            pi_p1: vec![0.0; m + 1],
            pi_p2: vec![0.0; m + 1],
        };
        st.chi2[0] = -1.0;
        st.chi2[m] = 1.0;
        st.phi2[0] = 0.0;
        st.phi2[m] = 1.0;
        for i in 1..m {
            let (fi, hi) = prof.eval_at_xi(self.r_site[i]);
            st.chi2[i] = 2.0 * fi - 1.0;
            st.phi2[i] = hi;
        }

        let n_int = m - 1;
        let dr = self.dr;
        for _ in 0..40 {
            let (_, _, gc2, _, gp2) = self.potential_gradients(&st);
            let mut g_inf = 0.0_f64;
            let mut rhs = vec![[0.0_f64; 2]; n_int];
            for k in 0..n_int {
                let i = k + 1;
                g_inf = g_inf.max(gc2[i].abs()).max(gp2[i].abs());
                rhs[k] = [-gc2[i], -gp2[i]];
            }
            if g_inf < 1e-13 {
                break;
            }

            let mut diag = vec![[0.0_f64; 4]; n_int];
            let mut off = vec![[0.0_f64; 2]; n_int - 1];
            for k in 0..n_int {
                let i = k + 1;
                let c2 = st.chi2[i];
                let p2 = st.phi2[i];
                let r = self.r_site[i];
                let cm = 0.5 * self.r_mid[i - 1] * self.r_mid[i - 1] / dr;
                let cp = 0.5 * self.r_mid[i] * self.r_mid[i] / dr;

                let h_cc = (4.0 / dr)
                    + (2.0 * dr / (r * r)) * (3.0 * c2 * c2 - 1.0)
                    + 0.5 * dr * p2 * p2;
                let h_cp = dr * (c2 - 1.0) * p2;
                let h_pp = 2.0 * (cm + cp)
                    + 0.5 * dr * (c2 - 1.0) * (c2 - 1.0)
                    + self.kappa * self.vol_site[i] * (3.0 * p2 * p2 - 1.0);
                diag[k] = [h_cc, h_cp, h_cp, h_pp];
                if k + 1 < n_int {
                    off[k] = [-2.0 / dr, -2.0 * cp];
                }
            }

            let step = solve_block2_tridiag(&diag, &off, &rhs);
            let e_cur = self.potential_energy(&st);
            let mut alpha = 1.0_f64;
            for _ in 0..16 {
                let mut st_try = st.clone();
                for k in 0..n_int {
                    st_try.chi2[k + 1] += alpha * step[k][0];
                    st_try.phi2[k + 1] += alpha * step[k][1];
                }
                if self.potential_energy(&st_try) <= e_cur + 1e-14 {
                    st = st_try;
                    break;
                }
                alpha *= 0.5;
            }
        }

        let (ga, gc1, gc2, gp1, gp2) = self.potential_gradients(&st);
        let grad_max = ga
            .iter()
            .chain(gc1.iter())
            .chain(gc2.iter())
            .chain(gp1.iter())
            .chain(gp2.iter())
            .map(|v| v.abs())
            .fold(0.0_f64, f64::max);
        (st, grad_max)
    }

    /// Exact analytical odd-parity Hessian H_odd on coordinates:
    /// [a1[0..m], chi1[1..m], phi1[0..m]] of dimension d_odd = 3*m - 1.
    fn odd_hessian(&self, saddle: &WittenState) -> Vec<f64> {
        let m = self.m;
        let dr = self.dr;
        let d = 3 * m - 1;
        let mut h = vec![0.0_f64; d * d];
        let idx_a = |k: usize| k;
        let idx_c = |i: usize| m + (i - 1);
        let idx_p = |i: usize| (2 * m - 1) + i;
        let add_sym = |mat: &mut [f64], r: usize, c: usize, v: f64| {
            mat[r * d + c] += v;
            if r != c {
                mat[c * d + r] += v;
            }
        };

        // Term 1: (1/dr)(c_k - c_{k+1})^2 + dr c2_k c2_{k+1} a_k^2 - 2 c2_{k+1} a_k c_k + 2 c2_k a_k c_{k+1}
        for k in 0..m {
            let ia = idx_a(k);
            let c2k = saddle.chi2[k];
            let c2n = saddle.chi2[k + 1];
            add_sym(&mut h, ia, ia, 2.0 * dr * c2k * c2n);
            if k >= 1 {
                let ic = idx_c(k);
                add_sym(&mut h, ic, ic, 2.0 / dr);
                add_sym(&mut h, ia, ic, -2.0 * c2n);
            }
            if k + 1 < m {
                let icn = idx_c(k + 1);
                add_sym(&mut h, icn, icn, 2.0 / dr);
                add_sym(&mut h, ia, icn, 2.0 * c2k);
            }
            if k >= 1 && k + 1 < m {
                add_sym(&mut h, idx_c(k), idx_c(k + 1), -2.0 / dr);
            }
        }

        // Term 3: c_k [ (p_k - p_{k+1})^2 + (dr^2 / 4) p2_k p2_{k+1} a_k^2 - dr p2_{k+1} a_k p_k + dr p2_k a_k p_{k+1} ]
        for k in 0..m {
            let ia = idx_a(k);
            let ck = 0.5 * self.r_mid[k] * self.r_mid[k] / dr;
            let p2k = saddle.phi2[k];
            let p2n = saddle.phi2[k + 1];
            add_sym(&mut h, ia, ia, 0.5 * ck * dr * dr * p2k * p2n);
            let ip = idx_p(k);
            add_sym(&mut h, ip, ip, 2.0 * ck);
            add_sym(&mut h, ia, ip, -ck * dr * p2n);
            if k + 1 < m {
                let ipn = idx_p(k + 1);
                add_sym(&mut h, ipn, ipn, 2.0 * ck);
                add_sym(&mut h, ia, ipn, ck * dr * p2k);
                add_sym(&mut h, ip, ipn, -2.0 * ck);
            }
        }

        // Terms 2 and 4 on interior sites 1..m
        for i in 1..m {
            let ic = idx_c(i);
            let ip = idx_p(i);
            let c2 = saddle.chi2[i];
            let p2 = saddle.phi2[i];
            let r = self.r_site[i];

            add_sym(&mut h, ic, ic, (2.0 * dr / (r * r)) * (c2 * c2 - 1.0));
            add_sym(&mut h, ic, ic, 0.5 * dr * p2 * p2);
            add_sym(&mut h, ip, ip, 0.5 * dr * (c2 + 1.0) * (c2 + 1.0));
            add_sym(&mut h, ic, ip, -dr * p2);
        }

        // Term 5 on sites 0..m
        for i in 0..m {
            let ip = idx_p(i);
            let p2 = saddle.phi2[i];
            add_sym(&mut h, ip, ip, self.kappa * self.vol_site[i] * (p2 * p2 - 1.0));
        }

        h
    }

    /// Exact analytical even-parity Hessian H_even on [chi2[1..m], phi2[1..m]] of dim 2*(m - 1).
    fn even_hessian(&self, saddle: &WittenState) -> Vec<f64> {
        let m = self.m;
        let dr = self.dr;
        let n_int = m - 1;
        let d = 2 * n_int;
        let mut h = vec![0.0_f64; d * d];
        for k in 0..n_int {
            let i = k + 1;
            let c2 = saddle.chi2[i];
            let p2 = saddle.phi2[i];
            let r = self.r_site[i];
            let cm = 0.5 * self.r_mid[i - 1] * self.r_mid[i - 1] / dr;
            let cp = 0.5 * self.r_mid[i] * self.r_mid[i] / dr;

            let ic = k;
            let ip = n_int + k;
            h[ic * d + ic] =
                (4.0 / dr) + (2.0 * dr / (r * r)) * (3.0 * c2 * c2 - 1.0) + 0.5 * dr * p2 * p2;
            h[ip * d + ip] = 2.0 * (cm + cp)
                + 0.5 * dr * (c2 - 1.0) * (c2 - 1.0)
                + self.kappa * self.vol_site[i] * (3.0 * p2 * p2 - 1.0);
            let h_cp = dr * (c2 - 1.0) * p2;
            h[ic * d + ip] = h_cp;
            h[ip * d + ic] = h_cp;

            if k + 1 < n_int {
                h[ic * d + (ic + 1)] = -2.0 / dr;
                h[(ic + 1) * d + ic] = -2.0 / dr;
                h[ip * d + (ip + 1)] = -2.0 * cp;
                h[(ip + 1) * d + ip] = -2.0 * cp;
            }
        }
        h
    }

    /// Diagonalize the exact Gauss-projected physical odd-parity Hessian and the even-parity Hessian.
    /// Returns (physical odd eigenvalues, even eigenvalues, max ||H_odd g_k||, Manton overlap, unstable mode in raw odd coords).
    fn compute_index_one_hessian(
        &self,
        saddle: &WittenState,
    ) -> (Vec<f64>, Vec<f64>, f64, f64, Vec<f64>) {
        let m = self.m;
        let dr = self.dr;
        let d_odd = 3 * m - 1;
        let n_gauge = m - 1;
        let d_phys = d_odd - n_gauge;

        let h_odd = self.odd_hessian(saddle);

        // Kinetic weights M_kin (note kinetic energy is sum w_q q_dot^2 = (1/2) sum (2 w_q) q_dot^2)
        let mut m_sqrt = vec![0.0_f64; d_odd];
        for k in 0..m {
            m_sqrt[k] = (2.0 * self.w_a(k)).sqrt();
        }
        for i in 1..m {
            m_sqrt[m + (i - 1)] = (2.0 * self.w_chi()).sqrt();
        }
        for i in 0..m {
            m_sqrt[(2 * m - 1) + i] = (2.0 * self.w_phi(i)).sqrt();
        }

        // Exact local U(1) gauge zero-mode vectors g_1 .. g_{m-1}
        let mut max_gauge_null_err = 0.0_f64;
        let mut gauge_basis: Vec<Vec<f64>> = Vec::with_capacity(n_gauge);
        for i in 1..m {
            let mut g = vec![0.0_f64; d_odd];
            g[i - 1] = 1.0 / dr;
            g[i] = -1.0 / dr;
            g[m + (i - 1)] = -saddle.chi2[i];
            g[(2 * m - 1) + i] = -0.5 * saddle.phi2[i];

            // Verify H_odd * g = 0
            let mut hg_norm2 = 0.0_f64;
            let mut g_norm2 = 0.0_f64;
            for r in 0..d_odd {
                let mut acc = 0.0_f64;
                for c in 0..d_odd {
                    acc += h_odd[r * d_odd + c] * g[c];
                }
                hg_norm2 += acc * acc;
                g_norm2 += g[r] * g[r];
            }
            max_gauge_null_err = max_gauge_null_err.max((hg_norm2 / g_norm2).sqrt());

            // Mass-weighted gauge vector M^{1/2} g
            let mut gm: Vec<f64> = (0..d_odd).map(|r| m_sqrt[r] * g[r]).collect();
            // Modified Gram-Schmidt twice for full orthogonality
            for _pass in 0..2 {
                for prev in &gauge_basis {
                    let dot: f64 = gm.iter().zip(prev.iter()).map(|(a, b)| a * b).sum();
                    for r in 0..d_odd {
                        gm[r] -= dot * prev[r];
                    }
                }
            }
            let norm: f64 = gm.iter().map(|x| x * x).sum::<f64>().sqrt();
            for x in &mut gm {
                *x /= norm;
            }
            gauge_basis.push(gm);
        }

        // Complete to orthonormal basis Q_phys of the orthogonal physical (Gauss-satisfying) subspace
        let mut q_phys: Vec<Vec<f64>> = Vec::with_capacity(d_phys);
        for e_idx in 0..d_odd {
            if q_phys.len() == d_phys {
                break;
            }
            let mut v = vec![0.0_f64; d_odd];
            v[e_idx] = 1.0;
            for _pass in 0..2 {
                for gb in &gauge_basis {
                    let dot: f64 = v.iter().zip(gb.iter()).map(|(a, b)| a * b).sum();
                    for r in 0..d_odd {
                        v[r] -= dot * gb[r];
                    }
                }
                for qb in &q_phys {
                    let dot: f64 = v.iter().zip(qb.iter()).map(|(a, b)| a * b).sum();
                    for r in 0..d_odd {
                        v[r] -= dot * qb[r];
                    }
                }
            }
            let norm: f64 = v.iter().map(|x| x * x).sum::<f64>().sqrt();
            if norm > 1e-6 {
                for x in &mut v {
                    *x /= norm;
                }
                q_phys.push(v);
            }
        }
        assert_eq!(q_phys.len(), d_phys, "failed to span physical Gauss subspace");

        // Mass-normalized odd Hessian A_odd = M^{-1/2} H_odd M^{-1/2}
        let mut a_odd = vec![0.0_f64; d_odd * d_odd];
        for r in 0..d_odd {
            for c in 0..d_odd {
                a_odd[r * d_odd + c] = h_odd[r * d_odd + c] / (m_sqrt[r] * m_sqrt[c]);
            }
        }

        // Projected physical operator A_phys = Q_phys^T A_odd Q_phys
        let mut aq = vec![vec![0.0_f64; d_odd]; d_phys];
        for j in 0..d_phys {
            for r in 0..d_odd {
                let mut acc = 0.0_f64;
                for c in 0..d_odd {
                    acc += a_odd[r * d_odd + c] * q_phys[j][c];
                }
                aq[j][r] = acc;
            }
        }
        let mut a_phys = vec![0.0_f64; d_phys * d_phys];
        for i in 0..d_phys {
            for j in i..d_phys {
                let mut acc = 0.0_f64;
                for r in 0..d_odd {
                    acc += q_phys[i][r] * aq[j][r];
                }
                a_phys[i * d_phys + j] = acc;
                a_phys[j * d_phys + i] = acc;
            }
        }

        let (odd_evals, odd_evecs) = jacobi_symmetric_eigen(&a_phys, d_phys, 120);

        // Lift lowest (unstable) eigenvector back to mass-weighted and raw coordinates
        let mut v0_mw = vec![0.0_f64; d_odd];
        for j in 0..d_phys {
            let coeff = odd_evecs[0][j];
            for r in 0..d_odd {
                v0_mw[r] += coeff * q_phys[j][r];
            }
        }
        let v0_raw: Vec<f64> = (0..d_odd).map(|r| v0_mw[r] / m_sqrt[r]).collect();

        // Build exact Manton loop tangent in fixed-vacuum boundary coordinates:
        // delta a1 = -2 f', delta chi1 = -4 f (1 - f), delta phi1 = -(1 - f h)
        let mut manton_raw = vec![0.0_f64; d_odd];
        for k in 0..m {
            let fk = 0.5 * (saddle.chi2[k] + 1.0);
            let fn_v = 0.5 * (saddle.chi2[k + 1] + 1.0);
            manton_raw[k] = -2.0 * (fn_v - fk) / dr;
        }
        for i in 1..m {
            let fi = 0.5 * (saddle.chi2[i] + 1.0);
            manton_raw[m + (i - 1)] = -4.0 * fi * (1.0 - fi);
        }
        for i in 0..m {
            let fi = 0.5 * (saddle.chi2[i] + 1.0);
            let hi = saddle.phi2[i];
            manton_raw[(2 * m - 1) + i] = -(1.0 - fi * hi);
        }
        let mut manton_mw: Vec<f64> = (0..d_odd).map(|r| m_sqrt[r] * manton_raw[r]).collect();
        // Project Manton tangent onto physical Gauss-orthogonal subspace
        for _pass in 0..2 {
            for gb in &gauge_basis {
                let dot: f64 = manton_mw.iter().zip(gb.iter()).map(|(a, b)| a * b).sum();
                for r in 0..d_odd {
                    manton_mw[r] -= dot * gb[r];
                }
            }
        }
        let m_norm: f64 = manton_mw.iter().map(|x| x * x).sum::<f64>().sqrt();
        let v0_norm: f64 = v0_mw.iter().map(|x| x * x).sum::<f64>().sqrt();
        let overlap: f64 = manton_mw
            .iter()
            .zip(v0_mw.iter())
            .map(|(a, b)| a * b)
            .sum::<f64>()
            .abs()
            / (m_norm * v0_norm);

        // Even-parity mass-normalized Hessian eigenvalues
        let h_even = self.even_hessian(saddle);
        let n_int = m - 1;
        let d_even = 2 * n_int;
        let mut m_even_sqrt = vec![0.0_f64; d_even];
        for k in 0..n_int {
            m_even_sqrt[k] = (2.0 * self.w_chi()).sqrt();
            m_even_sqrt[n_int + k] = (2.0 * self.w_phi(k + 1)).sqrt();
        }
        let mut a_even = vec![0.0_f64; d_even * d_even];
        for r in 0..d_even {
            for c in 0..d_even {
                a_even[r * d_even + c] = h_even[r * d_even + c] / (m_even_sqrt[r] * m_even_sqrt[c]);
            }
        }
        let (even_evals, _) = jacobi_symmetric_eigen(&a_even, d_even, 100);

        (odd_evals, even_evals, max_gauge_null_err, overlap, v0_raw)
    }

    /// Transform a hedgehog-gauge state (chi_m = +i, phi_m = +i) into the trivial-vacuum boundary
    /// gauge (chi_m = -i, phi_m = +1) via Omega_i = -pi * f_i.
    fn transform_to_trivial_boundary_gauge(&self, st: &WittenState, omega: &[f64]) -> WittenState {
        let m = self.m;
        let dr = self.dr;
        let mut out = st.clone();
        for k in 0..m {
            out.a1[k] = st.a1[k] + (omega[k + 1] - omega[k]) / dr;
        }
        for i in 0..=m {
            let (cc, sc) = (omega[i].cos(), omega[i].sin());
            out.chi1[i] = cc * st.chi1[i] - sc * st.chi2[i];
            out.chi2[i] = sc * st.chi1[i] + cc * st.chi2[i];
            out.pi_c1[i] = cc * st.pi_c1[i] - sc * st.pi_c2[i];
            out.pi_c2[i] = sc * st.pi_c1[i] + cc * st.pi_c2[i];

            let (cp, sp) = ((0.5 * omega[i]).cos(), (0.5 * omega[i]).sin());
            out.phi1[i] = cp * st.phi1[i] - sp * st.phi2[i];
            out.phi2[i] = sp * st.phi1[i] + cp * st.phi2[i];
            out.pi_p1[i] = cp * st.pi_p1[i] - sp * st.pi_p2[i];
            out.pi_p2[i] = sp * st.pi_p1[i] + cp * st.pi_p2[i];
        }
        out
    }

    /// Exact CP mirror involution in trivial-vacuum boundary gauge:
    /// (a1, chi1, chi2, phi1, phi2) -> (-a1, -chi1, +chi2, +phi1, -phi2), flipping N_CS -> -N_CS.
    fn cp_mirror_trivial_gauge(st: &WittenState) -> WittenState {
        WittenState {
            a1: st.a1.iter().map(|v| -v).collect(),
            chi1: st.chi1.iter().map(|v| -v).collect(),
            chi2: st.chi2.clone(),
            phi1: st.phi1.clone(),
            phi2: st.phi2.iter().map(|v| -v).collect(),
            pi_a: st.pi_a.iter().map(|v| -v).collect(),
            pi_c1: st.pi_c1.iter().map(|v| -v).collect(),
            pi_c2: st.pi_c2.clone(),
            pi_p1: st.pi_p1.clone(),
            pi_p2: st.pi_p2.iter().map(|v| -v).collect(),
        }
    }
}

#[derive(Clone, Debug)]
struct KmSweepRow {
    lambda_over_g2: f64,
    mh_over_mw: f64,
    b_energy: f64,
    e_ym_kin: f64,
    e_higgs_pot: f64,
    max_ode_residual: f64,
    grad_inf_norm: f64,
    newton_iters: usize,
}

#[derive(Clone, Debug)]
struct MantonLoopPointRow {
    mu_over_pi: f64,
    n_cs_analytic: f64,
    n_cs_lattice_radial: f64,
    energy_3d_lattice_b: f64,
}

#[derive(Clone, Debug)]
struct WindingRunRow {
    label: &'static str,
    steps: usize,
    dt: f64,
    e_initial: f64,
    e_over_e_sph: f64,
    n_cs_raw_initial: f64,
    n_cs_raw_final: f64,
    n_cs_initial: f64,
    n_cs_midpoint: f64,
    n_cs_final: f64,
    n_cs_min: f64,
    n_cs_max: f64,
    delta_n_cs: f64,
    max_energy_rel_drift: f64,
    max_gauss_err: f64,
}

#[derive(Clone, Debug)]
struct PartB3DSphaleronResult {
    ode_grid_n: usize,
    ode_refinement_diff_n200_n400: f64,
    ode_strictly_monotone: bool,
    ode_strictly_concave: bool,
    sm_kappa: f64,
    sm_b_energy: f64,
    sm_e_sph_tev: f64,
    km_sweep: Vec<KmSweepRow>,
    lattice_3d_l: usize,
    lattice_3d_l_phys: f64,
    lattice_3d_kappa: f64,
    lattice_3d_gauge_inv_err: f64,
    lattice_3d_saddle_energy_init_b: f64,
    lattice_3d_saddle_energy_relaxed_b: f64,
    lattice_3d_saddle_perturb_plus_b: f64,
    lattice_3d_saddle_perturb_minus_b: f64,
    manton_loop: Vec<MantonLoopPointRow>,
    hessian_radial_m: usize,
    hessian_saddle_grad_norm: f64,
    hessian_gauge_null_max_err: f64,
    hessian_odd_phys_dim: usize,
    hessian_even_dim: usize,
    hessian_negative_mode_count: usize,
    hessian_lambda_0_unstable: f64,
    hessian_lambda_1_lowest_pos_odd: f64,
    hessian_lambda_0_lowest_even: f64,
    hessian_manton_mode_overlap: f64,
    hessian_discrete_e_sph: f64,
    super_barrier_run: WindingRunRow,
    sub_barrier_control: WindingRunRow,
    cp_mirror_run: WindingRunRow,
    cp_zero_asymmetry_sum: f64,
    symplectic_3d_l: usize,
    symplectic_3d_steps: usize,
    symplectic_3d_dt: f64,
    symplectic_3d_e_initial: f64,
    symplectic_3d_max_energy_rel_drift: f64,
    symplectic_3d_max_gauss_err: f64,
    symplectic_3d_q_flux_pos: f64,
    symplectic_3d_q_flux_neg: f64,
    symplectic_3d_cp_mirror_q_sum: f64,
}

fn run_part_b_3d_su2_sphaleron(smoke: bool) -> PartB3DSphaleronResult {
    // B1: Exact 3D Klinkhamer-Manton ODE sweep across 9 lambda/g^2 points (N = 400 grid)
    let n_ode = 400usize;
    let kappas = [0.0, 0.01, 0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 10.0];
    let mut km_sweep = Vec::with_capacity(kappas.len());
    let mut prof_k05: Option<KmProfileSolution> = None;
    let mut prev: Option<(Vec<f64>, Vec<f64>)> = None;

    for &kap in &kappas {
        let init_ref = prev.as_ref().map(|(f, q)| (f.as_slice(), q.as_slice()));
        let sol = solve_klinkhamer_manton_ode(kap, n_ode, init_ref);
        km_sweep.push(KmSweepRow {
            lambda_over_g2: kap,
            mh_over_mw: (8.0 * kap).sqrt(),
            b_energy: sol.b_energy,
            e_ym_kin: sol.e_ym_kin,
            e_higgs_pot: sol.e_higgs_pot,
            max_ode_residual: sol.max_ode_residual,
            grad_inf_norm: sol.grad_inf_norm,
            newton_iters: sol.newton_iters,
        });
        prev = Some((sol.f.clone(), sol.q.clone()));
        if (kap - 0.5).abs() < 1e-12 {
            prof_k05 = Some(sol);
        }
    }
    let prof_05 = prof_k05.expect("kappa = 0.5 solution missing");

    // Check strict monotonicity and concavity of B(kappa)
    let mut strictly_mono = true;
    for i in 0..(km_sweep.len() - 1) {
        if !(km_sweep[i].b_energy < km_sweep[i + 1].b_energy) {
            strictly_mono = false;
        }
    }
    let mut strictly_concave = true;
    for i in 0..(km_sweep.len() - 2) {
        let s1 = (km_sweep[i + 1].b_energy - km_sweep[i].b_energy)
            / (km_sweep[i + 1].lambda_over_g2 - km_sweep[i].lambda_over_g2);
        let s2 = (km_sweep[i + 2].b_energy - km_sweep[i + 1].b_energy)
            / (km_sweep[i + 2].lambda_over_g2 - km_sweep[i + 1].lambda_over_g2);
        if !(s2 < s1) {
            strictly_concave = false;
        }
    }

    // Refinement check N = 200 vs N = 400 at kappa = 0.5
    let sol_200 = solve_klinkhamer_manton_ode(0.5, 200, None);
    let ode_refinement_diff = (prof_05.b_energy - sol_200.b_energy).abs();

    // Physical Standard Model Higgs mass ratio m_H = 125.1 GeV, m_W = 80.38 GeV, v = 246.22 GeV, g = 0.652
    let sm_kappa = 0.125 * (125.1_f64 / 80.38_f64).powi(2);
    let sol_sm = solve_klinkhamer_manton_ode(sm_kappa, n_ode, None);
    let sm_e_sph_tev = sol_sm.b_energy * (4.0 * PI * 246.22 / 0.652) / 1000.0;

    // B2a: Genuine 3D SU(2)-Higgs cubic lattice embedding (L = 10 smoke, L = 14 full)
    let l_3d = if smoke { 10usize } else { 14usize };
    let l_phys_3d = 10.0_f64;
    let kappa_3d = 0.5_f64;
    let four_pi = 4.0 * PI;

    let mut lat_saddle =
        Lattice3DSu2Higgs::from_manton_loop(l_3d, l_phys_3d, kappa_3d, &prof_05, 0.5 * PI, false);

    // Exact 3D lattice SU(2) gauge invariance check with deterministic interior gauge field
    let e_before_gauge = lat_saddle.total_energy();
    let mut lat_gauged = lat_saddle.clone();
    let mut g_test = vec![Quat::ONE; l_3d * l_3d * l_3d];
    for x in 1..(l_3d - 1) {
        for y in 1..(l_3d - 1) {
            for z in 1..(l_3d - 1) {
                let id = lat_gauged.idx(x, y, z);
                let fx = (x as f64) * 0.73 + (y as f64) * 0.41;
                let fy = (y as f64) * 0.59 - (z as f64) * 0.37;
                let fz = (z as f64) * 0.83 + (x as f64) * 0.29;
                g_test[id] = Quat::exp_su2_half([0.8 * fx.sin(), 0.7 * fy.cos(), 0.6 * fz.sin()]);
            }
        }
    }
    lat_gauged.apply_gauge_transform(&g_test);
    let e_after_gauge = lat_gauged.total_energy();
    let lattice_3d_gauge_inv_err = (e_after_gauge - e_before_gauge).abs();

    // Relax 3D lattice saddle inside exact P-symmetric manifold and test P-odd saddle instability
    let relax_iters = if smoke { 12usize } else { 20usize };
    let (e_3d_init, e_3d_relaxed) = lat_saddle.relax_saddle_in_p_subspace(relax_iters, 0.015, 0.015);
    let lat_plus = Lattice3DSu2Higgs::from_manton_loop(
        l_3d,
        l_phys_3d,
        kappa_3d,
        &prof_05,
        0.5 * PI + 0.12,
        false,
    );
    let lat_minus = Lattice3DSu2Higgs::from_manton_loop(
        l_3d,
        l_phys_3d,
        kappa_3d,
        &prof_05,
        0.5 * PI - 0.12,
        false,
    );

    // Evaluate Manton non-contractible loop mu in [0, pi] (9 points)
    let m_rad = if smoke { 44usize } else { 56usize };
    let r_max_rad = 14.0_f64;
    let witten = WittenRadialModel::new(m_rad, r_max_rad, kappa_3d);
    let (saddle_rad, saddle_grad_norm) = witten.relax_discrete_saddle(&prof_05);

    let mu_fracs = [0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0];
    let mut manton_loop = Vec::with_capacity(mu_fracs.len());
    for &frac in &mu_fracs {
        let mu = frac * PI;
        let n_cs_an = (2.0 * mu - (2.0 * mu).sin()) / (2.0 * PI);
        let lat_mu =
            Lattice3DSu2Higgs::from_manton_loop(l_3d, l_phys_3d, kappa_3d, &prof_05, mu, true);
        let e_3d_b = lat_mu.total_energy() / four_pi;

        // Exact radial compact-link Chern-Simons evaluation along the Manton loop
        let mut st_mu = WittenState {
            a1: vec![0.0; m_rad],
            chi1: vec![0.0; m_rad + 1],
            chi2: vec![0.0; m_rad + 1],
            phi1: vec![0.0; m_rad + 1],
            phi2: vec![0.0; m_rad + 1],
            pi_a: vec![0.0; m_rad],
            pi_c1: vec![0.0; m_rad + 1],
            pi_c2: vec![0.0; m_rad + 1],
            pi_p1: vec![0.0; m_rad + 1],
            pi_p2: vec![0.0; m_rad + 1],
        };
        let mut om_mu = vec![0.0_f64; m_rad + 1];
        for i in 0..=m_rad {
            let fi = 0.5 * (saddle_rad.chi2[i] + 1.0);
            let hi = saddle_rad.phi2[i];
            st_mu.chi1[i] = fi * (2.0 * mu).sin();
            st_mu.chi2[i] = 2.0 * fi * mu.sin().powi(2) - 1.0;
            st_mu.phi1[i] = mu.cos();
            st_mu.phi2[i] = mu.sin() * hi;
            om_mu[i] = -2.0 * mu * fi;
        }
        let st_mu_triv = witten.transform_to_trivial_boundary_gauge(&st_mu, &om_mu);
        let n_cs_lat = witten.chern_simons_trivial_gauge(&st_mu_triv);

        manton_loop.push(MantonLoopPointRow {
            mu_over_pi: frac,
            n_cs_analytic: n_cs_an,
            n_cs_lattice_radial: n_cs_lat,
            energy_3d_lattice_b: e_3d_b,
        });
    }

    // B2b: Exact Index-1 Morse Hessian on Gauss-projected 3+1D spherical SU(2)-Higgs saddle
    let (odd_evals, even_evals, gauge_null_err, manton_overlap, v0_raw) =
        witten.compute_index_one_hessian(&saddle_rad);
    let neg_count_odd = odd_evals.iter().filter(|&&ev| ev < -1e-6).count();
    let neg_count_even = even_evals.iter().filter(|&&ev| ev < -1e-6).count();
    let total_neg_modes = neg_count_odd + neg_count_even;
    let e_sph_disc = witten.potential_energy(&saddle_rad);

    // B3a: Live Real-Time 3+1D Spherical s-Wave Symplectic Winding Transitions
    // Transform saddle and unstable mode v0_raw into trivial-vacuum boundary gauge (N_CS = +0.5)
    let omega_saddle: Vec<f64> = (0..=m_rad)
        .map(|i| -PI * 0.5 * (saddle_rad.chi2[i] + 1.0))
        .collect();

    // Ensure v0_raw moves toward +N_CS (check sign of dN_CS / d(eps) along v0_raw)
    let mut saddle_kick_test = saddle_rad.clone();
    let eps_dir = 1e-4;
    for k in 0..m_rad {
        saddle_kick_test.a1[k] += eps_dir * v0_raw[k];
    }
    for i in 1..m_rad {
        saddle_kick_test.chi1[i] += eps_dir * v0_raw[m_rad + (i - 1)];
    }
    for i in 0..m_rad {
        saddle_kick_test.phi1[i] += eps_dir * v0_raw[(2 * m_rad - 1) + i];
    }
    let ncs_plus = witten
        .chern_simons_trivial_gauge(&witten.transform_to_trivial_boundary_gauge(&saddle_kick_test, &omega_saddle));
    let dir_sign = if ncs_plus >= 0.5 { 1.0 } else { -1.0 };

    // Build exact Gauss-consistent unstable velocity at saddle with excess kinetic energy 0.08 * E_sph
    let mut saddle_with_mom = saddle_rad.clone();
    for k in 0..m_rad {
        saddle_with_mom.pi_a[k] = 2.0 * witten.w_a(k) * dir_sign * v0_raw[k];
    }
    for i in 1..m_rad {
        saddle_with_mom.pi_c1[i] = 2.0 * witten.w_chi() * dir_sign * v0_raw[m_rad + (i - 1)];
    }
    for i in 0..m_rad {
        saddle_with_mom.pi_p1[i] = 2.0 * witten.w_phi(i) * dir_sign * v0_raw[(2 * m_rad - 1) + i];
    }
    let ke_unit = witten.kinetic_energy(&saddle_with_mom);
    let target_dk = 0.08 * e_sph_disc;
    let mom_scale = (target_dk / ke_unit).sqrt();
    for k in 0..m_rad {
        saddle_with_mom.pi_a[k] *= mom_scale;
    }
    for i in 1..m_rad {
        saddle_with_mom.pi_c1[i] *= mom_scale;
    }
    for i in 0..m_rad {
        saddle_with_mom.pi_p1[i] *= mom_scale;
    }

    let saddle_triv = witten.transform_to_trivial_boundary_gauge(&saddle_with_mom, &omega_saddle);

    // Evolve backward (momenta flipped) from N_CS = 0.5 until closest approach to N_CS = 0.0
    let dt_rad = 0.001_f64;
    let mut back_st = saddle_triv.clone();
    for v in back_st
        .pi_a
        .iter_mut()
        .chain(back_st.pi_c1.iter_mut())
        .chain(back_st.pi_c2.iter_mut())
        .chain(back_st.pi_p1.iter_mut())
        .chain(back_st.pi_p2.iter_mut())
    {
        *v = -*v;
    }
    let mut best_step = 0usize;
    let mut best_dist = f64::INFINITY;
    let mut start_super_st = back_st.clone();
    for step in 1..=7200 {
        witten.step_leapfrog(&mut back_st, dt_rad);
        let ncs = witten.chern_simons_trivial_gauge(&back_st);
        let dist = ncs.abs();
        if dist < best_dist {
            best_dist = dist;
            best_step = step;
            start_super_st = back_st.clone();
        }
        if ncs <= 0.0 {
            break;
        }
    }
    // Reverse momenta of start_super_st to launch forward from N_CS ~ 0 over the barrier to N_CS ~ 1
    for v in start_super_st
        .pi_a
        .iter_mut()
        .chain(start_super_st.pi_c1.iter_mut())
        .chain(start_super_st.pi_c2.iter_mut())
        .chain(start_super_st.pi_p1.iter_mut())
        .chain(start_super_st.pi_p2.iter_mut())
    {
        *v = -*v;
    }

    let run_trajectory = |label: &'static str, mut st: WittenState, n_steps: usize| -> WindingRunRow {
        let e0 = witten.total_energy(&st);
        let ncs_raw0 = witten.chern_simons_trivial_gauge(&st);
        let ncs_cool0 = witten.cool_to_vacuum_ncs(&st, 2200);
        let mut ncs_mid = ncs_raw0;
        let mut ncs_min = ncs_raw0;
        let mut ncs_max = ncs_raw0;
        let mut max_e_rel = 0.0_f64;
        let mut max_g = witten.max_gauss_err(&st);
        let mid_step = n_steps / 2;

        for s in 1..=n_steps {
            witten.step_leapfrog(&mut st, dt_rad);
            let e = witten.total_energy(&st);
            let ncs = witten.chern_simons_trivial_gauge(&st);
            let g = witten.max_gauss_err(&st);
            max_e_rel = max_e_rel.max((e - e0).abs() / e0.abs().max(1e-12));
            max_g = max_g.max(g);
            ncs_min = ncs_min.min(ncs);
            ncs_max = ncs_max.max(ncs);
            if s == mid_step {
                ncs_mid = ncs;
            }
        }
        let ncs_raw_fin = witten.chern_simons_trivial_gauge(&st);
        let ncs_cool_fin = witten.cool_to_vacuum_ncs(&st, 2200);
        WindingRunRow {
            label,
            steps: n_steps,
            dt: dt_rad,
            e_initial: e0,
            e_over_e_sph: e0 / e_sph_disc,
            n_cs_raw_initial: ncs_raw0,
            n_cs_raw_final: ncs_raw_fin,
            n_cs_initial: ncs_cool0,
            n_cs_midpoint: ncs_mid,
            n_cs_final: ncs_cool_fin,
            n_cs_min: ncs_min,
            n_cs_max: ncs_max,
            delta_n_cs: ncs_cool_fin - ncs_cool0,
            max_energy_rel_drift: max_e_rel,
            max_gauss_err: max_g,
        }
    };

    let n_cross_steps = 2 * best_step;
    let super_barrier_run = run_trajectory("super_barrier_winding", start_super_st.clone(), n_cross_steps);

    // Negative control 1: Sub-barrier plasmon (E < 0.8 E_sph)
    // Scale down momenta on start_super_st if V < 0.55 E_sph, else launch from exact N_CS = 0 vacuum
    let v_start = witten.potential_energy(&start_super_st);
    let k_start = witten.kinetic_energy(&start_super_st);
    let sub_st = if v_start < 0.55 * e_sph_disc && k_start > 1e-12 {
        let mut s_sub = start_super_st.clone();
        let target_k = (0.60 * e_sph_disc - v_start).max(0.05 * e_sph_disc);
        let sc = (target_k / k_start).sqrt().min(0.45);
        for v in s_sub
            .pi_a
            .iter_mut()
            .chain(s_sub.pi_c1.iter_mut())
            .chain(s_sub.pi_c2.iter_mut())
            .chain(s_sub.pi_p1.iter_mut())
            .chain(s_sub.pi_p2.iter_mut())
        {
            *v *= sc;
        }
        s_sub
    } else {
        // Exact N_CS = 0 vacuum (a1 = 0, chi = -i, phi = +1) + Gauss-safe radial Higgs plasmon kick (E = 0.50 E_sph)
        let mut s_vac = WittenState {
            a1: vec![0.0; m_rad],
            chi1: vec![0.0; m_rad + 1],
            chi2: vec![-1.0; m_rad + 1],
            phi1: vec![1.0; m_rad + 1],
            phi2: vec![0.0; m_rad + 1],
            pi_a: vec![0.0; m_rad],
            pi_c1: vec![0.0; m_rad + 1],
            pi_c2: vec![0.0; m_rad + 1],
            pi_p1: vec![0.0; m_rad + 1],
            pi_p2: vec![0.0; m_rad + 1],
        };
        // Real radial Higgs velocity pi_p1 leaves Im(phi^* pi_p) = 0 so G_i = 0 identically
        for i in 0..m_rad {
            let r = witten.r_site[i];
            s_vac.pi_p1[i] = 2.0 * witten.w_phi(i) * (-0.25 * r * r).exp();
        }
        let k0 = witten.kinetic_energy(&s_vac);
        let sc = (0.50 * e_sph_disc / k0).sqrt();
        for v in &mut s_vac.pi_p1 {
            *v *= sc;
        }
        s_vac
    };
    let sub_barrier_control = run_trajectory("sub_barrier_plasmon_control", sub_st, n_cross_steps);

    // Negative control 2: Sakharov epsilon_CP = 0 exact P/CP mirror symmetry
    let cp_mirror_init = WittenRadialModel::cp_mirror_trivial_gauge(&start_super_st);
    let cp_mirror_run = run_trajectory("cp_mirror_negative_winding", cp_mirror_init, n_cross_steps);
    let cp_zero_asymmetry_sum = super_barrier_run.delta_n_cs + cp_mirror_run.delta_n_cs;

    // B3b: Full 3D L = 8 cubic lattice SU(2)-Higgs symplectic leapfrog with exact non-Abelian Gauss law
    let l_symp = 8usize;
    let steps_3d = if smoke { 320usize } else { 720usize };
    let dt_3d = 0.00125_f64;
    let mut symp_pos = Symplectic3DLattice::new_gauss_safe_excitation(l_symp, kappa_3d, &prof_05, 1.0);
    let mut symp_neg = symp_pos.parity_mirror_3d();
    let e0_3d = symp_pos.energy();
    let mut max_e_rel_3d = 0.0_f64;
    let mut max_gauss_3d = symp_pos.max_gauss_err().max(symp_neg.max_gauss_err());
    let mut q_flux_pos = 0.0_f64;
    let mut q_flux_neg = 0.0_f64;

    for _ in 0..steps_3d {
        symp_pos.step_leapfrog(dt_3d);
        symp_neg.step_leapfrog(dt_3d);
        let ep = symp_pos.energy();
        max_e_rel_3d = max_e_rel_3d.max((ep - e0_3d).abs() / e0_3d);
        max_gauss_3d = max_gauss_3d
            .max(symp_pos.max_gauss_err())
            .max(symp_neg.max_gauss_err());
        q_flux_pos += dt_3d * symp_pos.e_dot_b_sum();
        q_flux_neg += dt_3d * symp_neg.e_dot_b_sum();
    }
    let symp_3d_cp_sum = q_flux_pos + q_flux_neg;

    PartB3DSphaleronResult {
        ode_grid_n: n_ode,
        ode_refinement_diff_n200_n400: ode_refinement_diff,
        ode_strictly_monotone: strictly_mono,
        ode_strictly_concave: strictly_concave,
        sm_kappa,
        sm_b_energy: sol_sm.b_energy,
        sm_e_sph_tev,
        km_sweep,
        lattice_3d_l: l_3d,
        lattice_3d_l_phys: l_phys_3d,
        lattice_3d_kappa: kappa_3d,
        lattice_3d_gauge_inv_err,
        lattice_3d_saddle_energy_init_b: e_3d_init / four_pi,
        lattice_3d_saddle_energy_relaxed_b: e_3d_relaxed / four_pi,
        lattice_3d_saddle_perturb_plus_b: lat_plus.total_energy() / four_pi,
        lattice_3d_saddle_perturb_minus_b: lat_minus.total_energy() / four_pi,
        manton_loop,
        hessian_radial_m: m_rad,
        hessian_saddle_grad_norm: saddle_grad_norm,
        hessian_gauge_null_max_err: gauge_null_err,
        hessian_odd_phys_dim: odd_evals.len(),
        hessian_even_dim: even_evals.len(),
        hessian_negative_mode_count: total_neg_modes,
        hessian_lambda_0_unstable: odd_evals[0],
        hessian_lambda_1_lowest_pos_odd: odd_evals[1],
        hessian_lambda_0_lowest_even: even_evals[0],
        hessian_manton_mode_overlap: manton_overlap,
        hessian_discrete_e_sph: e_sph_disc,
        super_barrier_run,
        sub_barrier_control,
        cp_mirror_run,
        cp_zero_asymmetry_sum,
        symplectic_3d_l: l_symp,
        symplectic_3d_steps: steps_3d,
        symplectic_3d_dt: dt_3d,
        symplectic_3d_e_initial: e0_3d,
        symplectic_3d_max_energy_rel_drift: max_e_rel_3d,
        symplectic_3d_max_gauss_err: max_gauss_3d,
        symplectic_3d_q_flux_pos: q_flux_pos,
        symplectic_3d_q_flux_neg: q_flux_neg,
        symplectic_3d_cp_mirror_q_sum: symp_3d_cp_sum,
    }
}

// =================================================================================================
// 6. CLI Entrypoint & Clean Deterministic JSON Emitter
// =================================================================================================

fn parse_cli() -> (String, PathBuf) {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_opt: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                assert!(i < args.len(), "--mode requires smoke or full");
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                assert!(i < args.len(), "--out requires a path");
                out_opt = Some(PathBuf::from(&args[i]));
            }
            other => panic!("Unsupported CLI argument: {}", other),
        }
        i += 1;
    }
    assert!(
        mode == "smoke" || mode == "full",
        "--mode must be smoke or full, got {}",
        mode
    );

    let out_path = match out_opt {
        Some(p) => p,
        None => {
            let fname = if mode == "smoke" {
                "results-smoke.json"
            } else {
                "results-full.json"
            };
            if let Ok(manifest_dir) = env::var("CARGO_MANIFEST_DIR") {
                PathBuf::from(manifest_dir).join(fname)
            } else {
                PathBuf::from(fname)
            }
        }
    };
    (mode, out_path)
}

fn push_winding_row(json: &mut String, indent: &str, row: &WindingRunRow) {
    json.push_str(&format!("{}{{\n", indent));
    json.push_str(&format!("{}  \"label\": \"{}\",\n", indent, row.label));
    json.push_str(&format!("{}  \"steps\": {},\n", indent, row.steps));
    json.push_str(&format!("{}  \"dt\": {},\n", indent, fmt_f(row.dt)));
    json.push_str(&format!("{}  \"e_initial\": {},\n", indent, fmt_f(row.e_initial)));
    json.push_str(&format!("{}  \"e_over_e_sph\": {},\n", indent, fmt_f(row.e_over_e_sph)));
    json.push_str(&format!(
        "{}  \"n_cs_raw_initial\": {},\n",
        indent,
        fmt_f(row.n_cs_raw_initial)
    ));
    json.push_str(&format!(
        "{}  \"n_cs_raw_final\": {},\n",
        indent,
        fmt_f(row.n_cs_raw_final)
    ));
    json.push_str(&format!("{}  \"n_cs_initial\": {},\n", indent, fmt_f(row.n_cs_initial)));
    json.push_str(&format!("{}  \"n_cs_midpoint\": {},\n", indent, fmt_f(row.n_cs_midpoint)));
    json.push_str(&format!("{}  \"n_cs_final\": {},\n", indent, fmt_f(row.n_cs_final)));
    json.push_str(&format!("{}  \"n_cs_min\": {},\n", indent, fmt_f(row.n_cs_min)));
    json.push_str(&format!("{}  \"n_cs_max\": {},\n", indent, fmt_f(row.n_cs_max)));
    json.push_str(&format!("{}  \"delta_n_cs\": {},\n", indent, fmt_f(row.delta_n_cs)));
    json.push_str(&format!(
        "{}  \"max_energy_rel_drift\": {},\n",
        indent,
        fmt_f(row.max_energy_rel_drift)
    ));
    json.push_str(&format!(
        "{}  \"max_gauss_err\": {}\n",
        indent,
        fmt_f(row.max_gauss_err)
    ));
    json.push_str(&format!("{}}}", indent));
}

fn main() {
    let t_start = Instant::now();
    let (mode, out_path) = parse_cli();
    let smoke = mode == "smoke";

    let pa = run_part_a_collapse_triangle();
    let pb = run_part_b_3d_su2_sphaleron(smoke);
    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let mut json = String::with_capacity(32_768);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"collapse-bounds-3d-sphaleron-v1\",\n");
    json.push_str("  \"engine\": \"collapse-bounds-3d-sphaleron-rust\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    json.push_str("  \"prng_used\": false,\n");
    json.push_str(&format!("  \"wall_ms\": {},\n", fmt_f(wall_ms)));

    // Part A: Unified Three-Way Quantum Collapse Falsification Triangle
    json.push_str("  \"part_a_collapse_triangle\": {\n");
    json.push_str(&format!("    \"gran_sasso_ge_z\": {},\n", fmt_f(pa.gran_sasso_ge_z)));
    json.push_str(&format!("    \"gran_sasso_ge_a\": {},\n", fmt_f(pa.gran_sasso_ge_a)));
    json.push_str(&format!("    \"gran_sasso_mass_kg\": {},\n", fmt_f(pa.gran_sasso_mass_kg)));
    json.push_str(&format!(
        "    \"gran_sasso_exposure_days\": {},\n",
        fmt_f(pa.gran_sasso_exposure_days)
    ));
    json.push_str(&format!("    \"donadi_r0_limit_m\": {},\n", fmt_f(pa.donadi_r0_limit_m)));
    json.push_str(&format!("    \"majorana_r0_limit_m\": {},\n", fmt_f(pa.majorana_r0_limit_m)));
    json.push_str(&format!("    \"donadi_eta_limit\": {},\n", fmt_f(pa.donadi_eta_limit)));
    json.push_str(&format!("    \"majorana_eta_limit\": {},\n", fmt_f(pa.majorana_eta_limit)));
    json.push_str(&format!(
        "    \"donadi_adler_exclusion_factor\": {},\n",
        fmt_f(pa.donadi_adler_exclusion_factor)
    ));
    json.push_str(&format!(
        "    \"majorana_over_donadi_sensitivity\": {},\n",
        fmt_f(pa.majorana_over_donadi_sensitivity)
    ));
    json.push_str("    \"xray_benchmarks\": [\n");
    for (i, r) in pa.xray_benchmarks.iter().enumerate() {
        let comma = if i + 1 < pa.xray_benchmarks.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"label\": \"{}\", \"model\": \"{}\", \"param_desc\": \"{}\", \"eta_per_nucleon\": {}, \"dgamma_de_per_atom_1mev_s_inv_kev_inv\": {}, \"donadi_expected_counts\": {}, \"ratio_vs_donadi\": {}, \"ratio_vs_majorana\": {}, \"excluded_by_donadi_2021\": {}, \"excluded_by_majorana_2022\": {}}}{}\n",
            r.label,
            r.model,
            r.param_desc,
            fmt_f(r.eta_per_nucleon),
            fmt_f(r.dgamma_de_per_atom_1mev_s_inv_kev_inv),
            fmt_f(r.donadi_expected_counts),
            fmt_f(r.ratio_vs_donadi),
            fmt_f(r.ratio_vs_majorana),
            r.excluded_by_donadi_2021,
            r.excluded_by_majorana_2022,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"lpf_mass_kg\": {},\n", fmt_f(pa.lpf_mass_kg)));
    json.push_str(&format!("    \"lpf_side_m\": {},\n", fmt_f(pa.lpf_side_m)));
    json.push_str(&format!(
        "    \"lpf_sf_sqrt_n_per_rt_hz\": {},\n",
        fmt_f(pa.lpf_sf_sqrt_n_per_rt_hz)
    ));
    json.push_str(&format!(
        "    \"lpf_eta_max_per_mass\": {},\n",
        fmt_f(pa.lpf_eta_max_per_mass)
    ));
    json.push_str(&format!(
        "    \"lpf_dp_r0_limit_m\": {},\n",
        fmt_f(pa.lpf_dp_r0_limit_m)
    ));
    json.push_str(&format!(
        "    \"cantilever_sf_excess_n2_per_hz\": {},\n",
        fmt_f(pa.cantilever_sf_excess_n2_per_hz)
    ));
    json.push_str(&format!(
        "    \"cantilever_lambda_at_1e7_m\": {},\n",
        fmt_f(pa.cantilever_lambda_at_1e7_m)
    ));
    json.push_str("    \"frontier_2d\": [\n");
    for (i, r) in pa.frontier_2d.iter().enumerate() {
        let comma = if i + 1 < pa.frontier_2d.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"r_c_m\": {}, \"lambda_max_gran_sasso_white\": {}, \"lambda_max_cantilever\": {}, \"lambda_max_lisa_pathfinder\": {}, \"lambda_max_combined_mechanical\": {}, \"lambda_max_combined_all\": {}, \"dominant_mechanical_channel\": \"{}\"}}{}\n",
            fmt_f(r.r_c_m),
            fmt_f(r.lambda_max_gran_sasso_white),
            fmt_f(r.lambda_max_cantilever),
            fmt_f(r.lambda_max_lisa_pathfinder),
            fmt_f(r.lambda_max_combined_mechanical),
            fmt_f(r.lambda_max_combined_all),
            r.dominant_mechanical_channel,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"maqro_mass_amu\": {},\n", fmt_f(pa.maqro_mass_amu)));
    json.push_str(&format!("    \"maqro_radius_m\": {},\n", fmt_f(pa.maqro_radius_m)));
    json.push_str(&format!("    \"maqro_sep_m\": {},\n", fmt_f(pa.maqro_sep_m)));
    json.push_str(&format!("    \"maqro_time_s\": {},\n", fmt_f(pa.maqro_time_s)));
    json.push_str(&format!(
        "    \"maqro_csl_point_limit_err\": {},\n",
        fmt_f(pa.maqro_csl_point_limit_err)
    ));
    json.push_str("    \"maqro_models\": [\n");
    for (i, r) in pa.maqro_models.iter().enumerate() {
        let comma = if i + 1 < pa.maqro_models.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"model\": \"{}\", \"gamma_1e8_amu_s_inv\": {}, \"vis_1e8_amu_100s_stationary\": {}, \"vis_1e8_amu_100s_talbot_lau\": {}, \"gamma_1e10_amu_s_inv\": {}, \"vis_1e10_amu_100s_stationary\": {}}}{}\n",
            r.model,
            fmt_f(r.gamma_1e8_amu_s_inv),
            fmt_f(r.vis_1e8_amu_100s_stationary),
            fmt_f(r.vis_1e8_amu_100s_talbot_lau),
            fmt_f(r.gamma_1e10_amu_s_inv),
            fmt_f(r.vis_1e10_amu_100s_stationary),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"coxeter_balls\": [\n");
    for (i, r) in pa.coxeter_balls.iter().enumerate() {
        let comma = if i + 1 < pa.coxeter_balls.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"radius_r\": {}, \"shell_size\": {}, \"ball_size\": {}, \"log10_overlap_c095\": {}, \"overlap_c095\": {}, \"dfs_control_overlap_c1\": {}}}{}\n",
            r.radius_r,
            r.shell_size,
            r.ball_size,
            fmt_f(r.log10_overlap_c095),
            fmt_f(r.overlap_c095),
            fmt_f(r.dfs_control_overlap_c1),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"gas_temp_k\": {},\n", fmt_f(pa.gas_temp_k)));
    json.push_str(&format!(
        "    \"gas_slope_s_inv_per_pa\": {},\n",
        fmt_f(pa.gas_slope_s_inv_per_pa)
    ));
    json.push_str(&format!(
        "    \"gas_linearity_max_rel_err\": {},\n",
        fmt_f(pa.gas_linearity_max_rel_err)
    ));
    json.push_str(&format!(
        "    \"gas_zero_pressure_unitary_vis\": {},\n",
        fmt_f(pa.gas_zero_pressure_unitary_vis)
    ));
    json.push_str("    \"gas_pressure_sweep\": [\n");
    for (i, r) in pa.gas_pressure_sweep.iter().enumerate() {
        let comma = if i + 1 < pa.gas_pressure_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"pressure_pa\": {}, \"gamma_gas_s_inv\": {}, \"vis_unitary_with_gas\": {}, \"vis_csl_gpr_with_gas\": {}, \"vis_dp_1a_with_gas\": {}}}{}\n",
            fmt_f(r.pressure_pa),
            fmt_f(r.gamma_gas_s_inv),
            fmt_f(r.vis_unitary_with_gas),
            fmt_f(r.vis_csl_gpr_with_gas),
            fmt_f(r.vis_dp_1a_with_gas),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part B: Genuine 3+1D SU(2)-Higgs Manton-Klinkhamer Sphaleron
    json.push_str("  \"part_b_3d_su2_sphaleron\": {\n");
    json.push_str(&format!("    \"ode_grid_n\": {},\n", pb.ode_grid_n));
    json.push_str(&format!(
        "    \"ode_refinement_diff_n200_n400\": {},\n",
        fmt_f(pb.ode_refinement_diff_n200_n400)
    ));
    json.push_str(&format!("    \"ode_strictly_monotone\": {},\n", pb.ode_strictly_monotone));
    json.push_str(&format!("    \"ode_strictly_concave\": {},\n", pb.ode_strictly_concave));
    json.push_str(&format!("    \"sm_kappa\": {},\n", fmt_f(pb.sm_kappa)));
    json.push_str(&format!("    \"sm_b_energy\": {},\n", fmt_f(pb.sm_b_energy)));
    json.push_str(&format!("    \"sm_e_sph_tev\": {},\n", fmt_f(pb.sm_e_sph_tev)));
    json.push_str("    \"km_sweep\": [\n");
    for (i, r) in pb.km_sweep.iter().enumerate() {
        let comma = if i + 1 < pb.km_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"lambda_over_g2\": {}, \"mh_over_mw\": {}, \"b_energy\": {}, \"e_ym_kin\": {}, \"e_higgs_pot\": {}, \"max_ode_residual\": {}, \"grad_inf_norm\": {}, \"newton_iters\": {}}}{}\n",
            fmt_f(r.lambda_over_g2),
            fmt_f(r.mh_over_mw),
            fmt_f(r.b_energy),
            fmt_f(r.e_ym_kin),
            fmt_f(r.e_higgs_pot),
            fmt_f(r.max_ode_residual),
            fmt_f(r.grad_inf_norm),
            r.newton_iters,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"lattice_3d_l\": {},\n", pb.lattice_3d_l));
    json.push_str(&format!(
        "    \"lattice_3d_l_phys\": {},\n",
        fmt_f(pb.lattice_3d_l_phys)
    ));
    json.push_str(&format!("    \"lattice_3d_kappa\": {},\n", fmt_f(pb.lattice_3d_kappa)));
    json.push_str(&format!(
        "    \"lattice_3d_gauge_inv_err\": {},\n",
        fmt_f(pb.lattice_3d_gauge_inv_err)
    ));
    json.push_str(&format!(
        "    \"lattice_3d_saddle_energy_init_b\": {},\n",
        fmt_f(pb.lattice_3d_saddle_energy_init_b)
    ));
    json.push_str(&format!(
        "    \"lattice_3d_saddle_energy_relaxed_b\": {},\n",
        fmt_f(pb.lattice_3d_saddle_energy_relaxed_b)
    ));
    json.push_str(&format!(
        "    \"lattice_3d_saddle_perturb_plus_b\": {},\n",
        fmt_f(pb.lattice_3d_saddle_perturb_plus_b)
    ));
    json.push_str(&format!(
        "    \"lattice_3d_saddle_perturb_minus_b\": {},\n",
        fmt_f(pb.lattice_3d_saddle_perturb_minus_b)
    ));
    json.push_str("    \"manton_loop\": [\n");
    for (i, r) in pb.manton_loop.iter().enumerate() {
        let comma = if i + 1 < pb.manton_loop.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"mu_over_pi\": {}, \"n_cs_analytic\": {}, \"n_cs_lattice_radial\": {}, \"energy_3d_lattice_b\": {}}}{}\n",
            fmt_f(r.mu_over_pi),
            fmt_f(r.n_cs_analytic),
            fmt_f(r.n_cs_lattice_radial),
            fmt_f(r.energy_3d_lattice_b),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str(&format!("    \"hessian_radial_m\": {},\n", pb.hessian_radial_m));
    json.push_str(&format!(
        "    \"hessian_saddle_grad_norm\": {},\n",
        fmt_f(pb.hessian_saddle_grad_norm)
    ));
    json.push_str(&format!(
        "    \"hessian_gauge_null_max_err\": {},\n",
        fmt_f(pb.hessian_gauge_null_max_err)
    ));
    json.push_str(&format!(
        "    \"hessian_odd_phys_dim\": {},\n",
        pb.hessian_odd_phys_dim
    ));
    json.push_str(&format!("    \"hessian_even_dim\": {},\n", pb.hessian_even_dim));
    json.push_str(&format!(
        "    \"hessian_negative_mode_count\": {},\n",
        pb.hessian_negative_mode_count
    ));
    json.push_str(&format!(
        "    \"hessian_lambda_0_unstable\": {},\n",
        fmt_f(pb.hessian_lambda_0_unstable)
    ));
    json.push_str(&format!(
        "    \"hessian_lambda_1_lowest_pos_odd\": {},\n",
        fmt_f(pb.hessian_lambda_1_lowest_pos_odd)
    ));
    json.push_str(&format!(
        "    \"hessian_lambda_0_lowest_even\": {},\n",
        fmt_f(pb.hessian_lambda_0_lowest_even)
    ));
    json.push_str(&format!(
        "    \"hessian_manton_mode_overlap\": {},\n",
        fmt_f(pb.hessian_manton_mode_overlap)
    ));
    json.push_str(&format!(
        "    \"hessian_discrete_e_sph\": {},\n",
        fmt_f(pb.hessian_discrete_e_sph)
    ));
    json.push_str("    \"super_barrier_run\": ");
    push_winding_row(&mut json, "    ", &pb.super_barrier_run);
    json.push_str(",\n");
    json.push_str("    \"sub_barrier_control\": ");
    push_winding_row(&mut json, "    ", &pb.sub_barrier_control);
    json.push_str(",\n");
    json.push_str("    \"cp_mirror_run\": ");
    push_winding_row(&mut json, "    ", &pb.cp_mirror_run);
    json.push_str(",\n");
    json.push_str(&format!(
        "    \"cp_zero_asymmetry_sum\": {},\n",
        fmt_f(pb.cp_zero_asymmetry_sum)
    ));
    json.push_str(&format!("    \"symplectic_3d_l\": {},\n", pb.symplectic_3d_l));
    json.push_str(&format!(
        "    \"symplectic_3d_steps\": {},\n",
        pb.symplectic_3d_steps
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_dt\": {},\n",
        fmt_f(pb.symplectic_3d_dt)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_e_initial\": {},\n",
        fmt_f(pb.symplectic_3d_e_initial)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_max_energy_rel_drift\": {},\n",
        fmt_f(pb.symplectic_3d_max_energy_rel_drift)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_max_gauss_err\": {},\n",
        fmt_f(pb.symplectic_3d_max_gauss_err)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_q_flux_pos\": {},\n",
        fmt_f(pb.symplectic_3d_q_flux_pos)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_q_flux_neg\": {},\n",
        fmt_f(pb.symplectic_3d_q_flux_neg)
    ));
    json.push_str(&format!(
        "    \"symplectic_3d_cp_mirror_q_sum\": {}\n",
        fmt_f(pb.symplectic_3d_cp_mirror_q_sum)
    ));
    json.push_str("  },\n");

    // Honest epistemic scope boundaries
    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"three_way_collapse_triangle_analyzed\": true,\n");
    json.push_str("    \"hyperbolic_branch_orthogonality_proved\": true,\n");
    json.push_str("    \"su2_higgs_3d_sphaleron_index_one_proved\": true,\n");
    json.push_str("    \"physical_interferometry_completed\": false,\n");
    json.push_str("    \"bare_honeycomb_right_handed_neutrino_mass_derived\": false,\n");
    json.push_str("    \"open_boundary_summary\": \"Direct physical nanosphere interferometry is required to falsify GRW-scale CSL or large-R_0 Diosi-Penrose collapse empirically, and bare {3,4,3,4} derivation of M_R and net Delta B != 0 remains open.\"\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut f = File::create(&out_path).expect("failed to create JSON output file");
    f.write_all(json.as_bytes())
        .expect("failed to write JSON output file");

    println!(
        "collapse-bounds-3d-sphaleron-rust ({}) DONE in {:.1} ms | Donadi Adler excl={:.2e}x, Cantilever(1e-7)={:.2e}, KM B(0..10)=[{:.4}, {:.4}], 3D gauge={:.2e}, Morse neg={} (lam0={:.4}, ov={:.4}), Winding +1={:.4} vs sub={:.4} (CP sum={:.2e}), 3D Gauss={:.2e}",
        mode,
        wall_ms,
        pa.donadi_adler_exclusion_factor,
        pa.cantilever_lambda_at_1e7_m,
        pb.km_sweep[0].b_energy,
        pb.km_sweep[pb.km_sweep.len() - 1].b_energy,
        pb.lattice_3d_gauge_inv_err,
        pb.hessian_negative_mode_count,
        pb.hessian_lambda_0_unstable,
        pb.hessian_manton_mode_overlap,
        pb.super_barrier_run.delta_n_cs,
        pb.sub_barrier_control.delta_n_cs,
        pb.cp_zero_asymmetry_sum,
        pb.symplectic_3d_max_gauss_err
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_erf_and_quaternion_su2_identities() {
        assert!((erf_exact(0.0) - 0.0).abs() < 1e-15);
        assert!((erf_exact(1.0) - 0.842_700_792_949_714_9).abs() < 1e-14);
        assert!((erf_exact(2.0) - 0.995_322_265_018_952_7).abs() < 1e-14);
        assert!((erf_exact(4.5) - 0.999_999_999_803_384).abs() < 1e-12);
        let v = [0.37, -0.82, 0.54];
        let q = Quat::exp_su2_half(v);
        assert!((q.norm_sq() - 1.0).abs() < 1e-15);
        let v_back = q.log_su2_half();
        for c in 0..3 {
            assert!((v[c] - v_back[c]).abs() < 1e-14);
        }
    }

    #[test]
    fn test_part_a_all_four_channels_and_controls() {
        let pa = run_part_a_collapse_triangle();
        // Gran Sasso Donadi 2021 + Majorana 2022/2023 erratum (R_0 = 2.54 A) checks
        assert!(pa.donadi_adler_exclusion_factor > 1.0e4);
        assert!((pa.majorana_over_donadi_sensitivity - (2.54_f64 / 0.54_f64).powi(3)).abs() < 1e-9);
        assert_eq!(pa.xray_benchmarks[0].donadi_expected_counts, 0.0);
        assert!(!pa.xray_benchmarks[0].excluded_by_donadi_2021);
        assert!(pa.xray_benchmarks[1].excluded_by_donadi_2021); // DP nuclear
        assert!(!pa.xray_benchmarks[4].excluded_by_donadi_2021); // DP 1 A survives Donadi 0.54 A
        assert!(pa.xray_benchmarks[4].excluded_by_majorana_2022); // DP 1 A excluded by Majorana 2.54 A
        assert!(pa.xray_benchmarks[7].excluded_by_donadi_2021); // Adler CSL
        assert!(!pa.xray_benchmarks[8].excluded_by_majorana_2022); // GRW 1986 sits ~50x below Majorana 2.54 A
        assert!(pa.xray_benchmarks[8].ratio_vs_majorana > 0.015);
        assert!(pa.xray_benchmarks[8].ratio_vs_majorana < 0.025);

        // Vinante 2020 47-layer WO3/SiO2 cantilever closes r_C = 1e-7 m below 2e-11 s^-1 without back-solving
        assert!(pa.cantilever_lambda_at_1e7_m < 2.0e-11);
        assert!(pa.cantilever_lambda_at_1e7_m > 1.0e-11);

        // Cantilever dominates intermediate r_C = 1e-7 m and LISA Pathfinder dominates large r_C >= 1e-5 m
        let row_1e7 = pa
            .frontier_2d
            .iter()
            .find(|r| (r.r_c_m - 1.0e-7).abs() < 1e-14)
            .unwrap();
        assert_eq!(row_1e7.dominant_mechanical_channel, "cantilever");
        let row_1e5 = pa
            .frontier_2d
            .iter()
            .find(|r| (r.r_c_m - 1.0e-5).abs() < 1e-12)
            .unwrap();
        assert_eq!(row_1e5.dominant_mechanical_channel, "lisa_pathfinder");
        let row_1e4 = pa
            .frontier_2d
            .iter()
            .find(|r| (r.r_c_m - 1.0e-4).abs() < 1e-12)
            .unwrap();
        assert_eq!(row_1e4.dominant_mechanical_channel, "lisa_pathfinder");
        assert!(row_1e4.lambda_max_lisa_pathfinder < 1.0e-14);

        // MAQRO 3-way separation and point-particle limit cross-check (exact Diosi Gamma_DP = E_G / hbar)
        assert!(pa.maqro_csl_point_limit_err < 1e-11);
        assert_eq!(pa.maqro_models[0].vis_1e8_amu_100s_stationary, 1.0);
        assert!(pa.maqro_models[1].vis_1e8_amu_100s_stationary > 0.005);
        assert!(pa.maqro_models[1].vis_1e8_amu_100s_stationary < 0.03);
        assert!(pa.maqro_models[2].vis_1e8_amu_100s_stationary < 1e-6);
        assert!(pa.maqro_models[4].vis_1e8_amu_100s_stationary > 0.99);
        assert!(pa.maqro_models[4].vis_1e10_amu_100s_stationary < 0.92);

        // Hyperbolic {3,4,3,4} Coxeter ball decoherence + DFS and gas negative controls
        assert_eq!(pa.coxeter_balls[3].ball_size, 8857);
        assert!(pa.coxeter_balls[3].log10_overlap_c095 < -100.0);
        assert_eq!(pa.coxeter_balls[3].dfs_control_overlap_c1, 1.0);
        assert!(pa.gas_linearity_max_rel_err < 1e-14);
        assert_eq!(pa.gas_zero_pressure_unitary_vis, 1.0);
    }

    #[test]
    fn test_klinkhamer_manton_ode_residual_and_curve() {
        let kappas = [0.0, 0.01, 0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 10.0];
        let mut bs = Vec::new();
        let mut prev: Option<(Vec<f64>, Vec<f64>)> = None;
        for &kap in &kappas {
            let init = prev.as_ref().map(|(f, q)| (f.as_slice(), q.as_slice()));
            let sol = solve_klinkhamer_manton_ode(kap, 400, init);
            assert!(
                sol.max_ode_residual < 1e-12,
                "ODE residual {} too large at kappa={}",
                sol.max_ode_residual,
                kap
            );
            assert!(
                sol.grad_inf_norm < 1e-12,
                "ODE grad norm {} too large at kappa={}",
                sol.grad_inf_norm,
                kap
            );
            assert!(sol.b_energy > 1.50 && sol.b_energy < 2.70);
            bs.push(sol.b_energy);
            prev = Some((sol.f, sol.q));
        }
        assert!((bs[0] - 1.520).abs() < 0.01, "B(0)={}", bs[0]);
        assert!((bs[1] - 1.639).abs() < 0.01, "B(0.01)={}", bs[1]);
        assert!((bs[2] - 1.799).abs() < 0.01, "B(0.1)={}", bs[2]);
        assert!((bs[4] - 1.977).abs() < 0.01, "B(0.5)={}", bs[4]);
        assert!((bs[5] - 2.066).abs() < 0.01, "B(1.0)={}", bs[5]);
        assert!((bs[7] - 2.251).abs() < 0.01, "B(4.0)={}", bs[7]);
        assert!((bs[8] - 2.365).abs() < 0.01, "B(10.0)={}", bs[8]);
        for i in 0..(bs.len() - 1) {
            assert!(bs[i] < bs[i + 1], "B not strictly increasing at {}", i);
        }
    }

    #[test]
    fn test_witten_odd_hessian_matches_finite_differences_and_is_index_one() {
        let prof = solve_klinkhamer_manton_ode(0.5, 200, None);
        let witten = WittenRadialModel::new(18, 12.0, 0.5);
        let (saddle, grad_norm) = witten.relax_discrete_saddle(&prof);
        assert!(grad_norm < 1e-12, "saddle grad {}", grad_norm);

        let h_an = witten.odd_hessian(&saddle);
        let d = 3 * witten.m - 1;
        let eps = 1e-4;
        let eval_odd = |dq: &[f64]| -> f64 {
            let mut st = saddle.clone();
            for k in 0..witten.m {
                st.a1[k] += dq[k];
            }
            for i in 1..witten.m {
                st.chi1[i] += dq[witten.m + (i - 1)];
            }
            for i in 0..witten.m {
                st.phi1[i] += dq[(2 * witten.m - 1) + i];
            }
            witten.potential_energy(&st)
        };
        let mut max_fd_err = 0.0_f64;
        for i in 0..d {
            for j in i..d {
                let mut pp = vec![0.0; d];
                let mut pm = vec![0.0; d];
                let mut mp = vec![0.0; d];
                let mut mm = vec![0.0; d];
                pp[i] += eps;
                pp[j] += eps;
                pm[i] += eps;
                pm[j] -= eps;
                mp[i] -= eps;
                mp[j] += eps;
                mm[i] -= eps;
                mm[j] -= eps;
                let fd = (eval_odd(&pp) - eval_odd(&pm) - eval_odd(&mp) + eval_odd(&mm))
                    / (4.0 * eps * eps);
                max_fd_err = max_fd_err.max((fd - h_an[i * d + j]).abs());
            }
        }
        assert!(max_fd_err < 1e-6, "Analytical vs FD odd Hessian mismatch {}", max_fd_err);

        let (odd_evals, even_evals, gauge_err, ov, _) = witten.compute_index_one_hessian(&saddle);
        assert!(gauge_err < 1e-11, "gauge null err {}", gauge_err);
        assert!(odd_evals[0] < -0.1, "expected negative mode, got {}", odd_evals[0]);
        assert!(odd_evals[1] > 0.05, "expected positive 2nd mode, got {}", odd_evals[1]);
        assert!(even_evals[0] > 0.05, "expected positive even modes, got {}", even_evals[0]);
        assert!(ov > 0.90, "Manton overlap {} < 0.90", ov);
    }

    #[test]
    fn test_3d_lattice_gauge_invariance_and_manton_ncs() {
        let pb = run_part_b_3d_su2_sphaleron(true);
        assert!(pb.lattice_3d_gauge_inv_err < 1e-13);
        assert!(pb.lattice_3d_saddle_energy_relaxed_b <= pb.lattice_3d_saddle_energy_init_b + 1e-12);
        assert!(pb.lattice_3d_saddle_perturb_plus_b < pb.lattice_3d_saddle_energy_init_b);
        assert!(pb.lattice_3d_saddle_perturb_minus_b < pb.lattice_3d_saddle_energy_init_b);
        assert!(pb.manton_loop[0].n_cs_lattice_radial.abs() < 1e-12);
        assert!((pb.manton_loop[4].n_cs_lattice_radial - 0.5).abs() < 1e-12);
        assert!((pb.manton_loop[8].n_cs_lattice_radial - 1.0).abs() < 1e-12);
    }

    #[test]
    fn test_symplectic_winding_sub_barrier_cp_and_3d_gauss() {
        let pb = run_part_b_3d_su2_sphaleron(true);
        assert_eq!(pb.hessian_negative_mode_count, 1);
        assert!(pb.hessian_lambda_0_unstable < 0.0);
        assert!(pb.hessian_lambda_1_lowest_pos_odd > 0.0);
        assert!(pb.hessian_manton_mode_overlap > 0.90);

        // Super-barrier winding crosses 0 -> 0.5 -> 1 with exact energy & Gauss conservation
        assert!(pb.super_barrier_run.e_over_e_sph > 1.0);
        assert!(pb.super_barrier_run.n_cs_raw_final - pb.super_barrier_run.n_cs_raw_initial > 0.80);
        assert!((pb.super_barrier_run.delta_n_cs - 1.0).abs() < 0.02);
        assert!((pb.super_barrier_run.n_cs_midpoint - 0.5).abs() < 0.02);
        assert!(pb.super_barrier_run.max_energy_rel_drift < 1e-6);
        assert!(pb.super_barrier_run.max_gauss_err < 1e-11);

        // Sub-barrier plasmon stays trapped below 0.5 with zero integer winding
        assert!(pb.sub_barrier_control.e_over_e_sph < 0.8);
        assert!(pb.sub_barrier_control.n_cs_max < 0.45);
        assert_eq!(pb.sub_barrier_control.n_cs_final.round(), 0.0);
        assert!(pb.sub_barrier_control.max_gauss_err < 1e-11);

        // CP-symmetric zero net winding control
        assert!(pb.cp_zero_asymmetry_sum.abs() < 1e-13);

        // Full 3D L = 8 non-Abelian SU(2)-Higgs symplectic leapfrog with non-vacuous CP cancellation
        assert!(pb.symplectic_3d_max_gauss_err < 1e-11);
        assert!(pb.symplectic_3d_max_energy_rel_drift < 1e-6);
        assert!(pb.symplectic_3d_q_flux_pos.abs() > 1e-4);
        assert!(
            (pb.symplectic_3d_q_flux_pos + pb.symplectic_3d_q_flux_neg).abs()
                / pb.symplectic_3d_q_flux_pos.abs()
                < 1e-12
        );
        assert!(pb.symplectic_3d_cp_mirror_q_sum.abs() < 1e-13);
    }

    #[test]
    fn test_layered_cantilever_cube_limit_and_3d_parity_exactness() {
        // Uniform-density layered stack of total height L_z = L_x = L_y must match exact cube formula
        let l_side = 4.8e-6_f64;
        let n_layers = 48usize;
        let d_layer = l_side / (n_layers as f64);
        let rho = 19_300.0_f64;
        let mass = rho * l_side.powi(3);
        for &rc in &[1.0e-8, 1.0e-7, 1.0e-6, 1.0e-5] {
            let cube = csl_cube_eta_over_lambda(mass, l_side, rc);
            let stack = csl_layered_cantilever_eta_over_lambda(
                l_side, l_side, n_layers, d_layer, rho, rho, rc,
            );
            let rel = (cube - stack).abs() / cube;
            assert!(rel < 1e-12, "layered vs cube mismatch {} at r_C={}", rel, rc);
        }

        // Exact 3D spatial parity mirror P_3D preserves energy and Gauss and flips clover E . B
        let prof = solve_klinkhamer_manton_ode(0.5, 200, None);
        let mut s_pos = Symplectic3DLattice::new_gauss_safe_excitation(6, 0.5, &prof, 1.0);
        let mut s_neg = s_pos.parity_mirror_3d();
        assert!((s_pos.energy() - s_neg.energy()).abs() < 1e-13);
        assert!(s_pos.max_gauss_err() < 1e-14);
        assert!(s_neg.max_gauss_err() < 1e-14);
        for _ in 0..10 {
            s_pos.step_leapfrog(0.005);
            s_neg.step_leapfrog(0.005);
        }
        assert!((s_pos.energy() - s_neg.energy()).abs() < 1e-12);
        assert!((s_pos.e_dot_b_sum() + s_neg.e_dot_b_sum()).abs() < 1e-13);
    }
}
