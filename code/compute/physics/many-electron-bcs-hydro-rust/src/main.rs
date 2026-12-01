use std::env;
use std::f64::consts::PI;
use std::fs;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Many-Electron Atoms, Covalent Bonding, BCS Superconductivity & Isotropic Hydrodynamics:
//   Part 1: Live Radial Kohn-Sham LSDA (Perdew-Zunger 1981) + Exact Roothaan-Hartree-Fock (STO)
//           for all 10 elements Z = 1..10 (H, He, Li, Be, B, C, N, O, F, Ne) and their cations,
//           cross-checked against exact nonrelativistic total energies and NIST ASD first
//           ionization energies (reproducing shell and Hund jumps at He, Be, N, Ne).
//   Part 2: Live Cartesian-Gaussian LCAO-MO + Active-Space CAS-CI Covalent Bonding Curves &
//           Morse Fits for H_2 (singlet + strictly repulsive triplet control), LiH, and symmetric
//           H_2O stretch (angle 104.5 deg), using exact McMurchie-Davidson Obara-Saika integrals.
//   Part 3: Live 3D {4,3,4} (Simple Cubic) Attractive-Hubbard BCS Self-Consistent Gap Solver
//           Delta(U, T) across U/t in [1.5, 5.0] and T/T_c in [0.0, 1.3], verifying universal
//           2 Delta(0)/(k_B T_c) -> 3.5278 weak-coupling convergence, Bogoliubov normalization,
//           and exact Delta = 0 repulsive-U negative control.
//   Part 4: Live 4D D_4 (D4Q25, 24-root FCHC + rest) vs Z^4 (D4Q9) Lattice-Boltzmann Hydrodynamics
//           verifying O(a^4) isotropic Navier-Stokes viscosity nu = c_s^2 (tau - 1/2), exact 0.0
//           directional viscosity anisotropy on D_4 vs 1.0 anisotropy on Z^4, mass & 4-momentum
//           conservation (< 1e-13), Taylor-Green decay, and 4D hypercube shear-wave transport.
//
// Pure Rust standard library + std::thread only (zero external crates, zero PRNG, 100% deterministic).
// CLI: --mode smoke|full --out <path>
// =================================================================================================

// NIST CODATA 2022 / SI 2019 Fundamental Constants (synced to code/data/physical-constants.ts)
const RY_EV: f64 = 13.605_693_122_994;
const HARTREE_EV: f64 = 2.0 * RY_EV;
const A0_ANGSTROM: f64 = 0.529_177_210_544;
const BCS_UNIVERSAL_RATIO: f64 = 3.527_753_867_8;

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

struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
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
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    Config {
        mode,
        out_path,
        threads,
    }
}

// =================================================================================================
// JSON FORMATTING (ZERO NEGATIVE-ZERO TOKENS) & DETERMINISTIC LINEAR ALGEBRA
// =================================================================================================

fn clean_zero(v: f64) -> f64 {
    if v == 0.0 {
        0.0
    } else {
        v
    }
}

fn fmt_f64(v_raw: f64) -> String {
    if !v_raw.is_finite() {
        panic!("non-finite float encountered during JSON serialization: {v_raw}");
    }
    if v_raw == 0.0 {
        return "0.0".to_string();
    }
    if v_raw.abs() >= 1e-4 && v_raw.abs() < 1e9 {
        format!("{v_raw:.12}")
    } else {
        format!("{v_raw:.12e}")
    }
}

/// Real symmetric Jacobi eigensolver returning (ascending eigenvalues, column eigenvectors n x n).
fn jacobi_symmetric_eigen(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..160 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-15 {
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
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = c * vkp - s * vkq;
                    v[k * n + q] = s * vkp + c * vkq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0; n * n];
    for (col, &idx) in order.iter().enumerate() {
        evals.push(a[idx * n + idx]);
        for row in 0..n {
            evecs[row * n + col] = v[row * n + idx];
        }
    }
    (evals, evecs)
}

/// Generalized symmetric eigensolver F C = S C diag(e) via canonical orthogonalization X = U s^{-1/2}
/// with configurable overlap eigenvalue threshold `s_cutoff`.
/// Returns (m_kept, evals[m_kept], coeff_cols[n * m_kept] indexed as coeff[row * m_kept + col]).
fn solve_gen_sym_eigen_cut(
    n: usize,
    f_mat: &[f64],
    s_mat: &[f64],
    s_cutoff: f64,
) -> (usize, Vec<f64>, Vec<f64>) {
    let (s_evals, s_evecs) = jacobi_symmetric_eigen(n, s_mat);
    let mut kept = Vec::new();
    for k in 0..n {
        if s_evals[k] > s_cutoff {
            kept.push(k);
        }
    }
    let m = kept.len();
    assert!(m > 0, "overlap matrix has no positive eigenvalues above cutoff");

    // Build X (n x m): X[i, c] = U[i, kept[c]] / sqrt(s_evals[kept[c]])
    let mut x = vec![0.0; n * m];
    for (c, &k) in kept.iter().enumerate() {
        let inv_sqrt = 1.0 / s_evals[k].sqrt();
        for i in 0..n {
            x[i * m + c] = s_evecs[i * n + k] * inv_sqrt;
        }
    }

    // FX = F * X (n x m)
    let mut fx = vec![0.0; n * m];
    for i in 0..n {
        for c in 0..m {
            let mut sum = 0.0;
            for j in 0..n {
                sum += f_mat[i * n + j] * x[j * m + c];
            }
            fx[i * m + c] = sum;
        }
    }

    // F' = X^T * F * X (m x m, symmetrized)
    let mut fp = vec![0.0; m * m];
    for a in 0..m {
        for b in a..m {
            let mut sum = 0.0;
            for i in 0..n {
                sum += x[i * m + a] * fx[i * m + b];
            }
            fp[a * m + b] = sum;
            fp[b * m + a] = sum;
        }
    }

    let (evals, v_mat) = jacobi_symmetric_eigen(m, &fp);

    // C = X * V (n x m)
    let mut c_mat = vec![0.0; n * m];
    for i in 0..n {
        for col in 0..m {
            let mut sum = 0.0;
            for a in 0..m {
                sum += x[i * m + a] * v_mat[a * m + col];
            }
            c_mat[i * m + col] = sum;
        }
    }

    (m, evals, c_mat)
}

fn solve_gen_sym_eigen(n: usize, f_mat: &[f64], s_mat: &[f64]) -> (usize, Vec<f64>, Vec<f64>) {
    solve_gen_sym_eigen_cut(n, f_mat, s_mat, 1e-10)
}

fn factorial_f64(n: usize) -> f64 {
    let mut acc = 1.0;
    for k in 2..=n {
        acc *= k as f64;
    }
    acc
}

// =================================================================================================
// PART 1: MANY-ELECTRON ATOMS Z = 1..10 (RADIAL KOHN-SHAM LSDA + EXACT ROOTHAAN-HARTREE-FOCK)
// =================================================================================================

/// Atomic ground-state benchmark table for `Z = 1..10`.
/// `exact_rohf_ha` holds exact numerical nonrelativistic restricted open-shell Hartree-Fock
/// (ROHF) limits (Clementi-Roetti / Froese Fischer / Koga et al.). Spin-unrestricted UHF allows
/// slight spin polarization on open-shell atoms (`Li, B, C, N, O, F`), lowering `E_UHF` slightly
/// below `E_ROHF` while strictly preserving the exact variational bound `E_UHF >= exact_nonrel_ha`.
#[derive(Clone, Copy)]
struct ElementSpec {
    z: usize,
    symbol: &'static str,
    occ_1s_up: usize,
    occ_1s_dn: usize,
    occ_2s_up: usize,
    occ_2s_dn: usize,
    occ_2p_up: usize,
    occ_2p_dn: usize,
    exact_nonrel_ha: f64,
    exact_rohf_ha: f64,
    nist_ie1_ev: f64,
}

const ELEMENTS_Z1_TO_10: [ElementSpec; 10] = [
    ElementSpec {
        z: 1,
        symbol: "H",
        occ_1s_up: 1,
        occ_1s_dn: 0,
        occ_2s_up: 0,
        occ_2s_dn: 0,
        occ_2p_up: 0,
        occ_2p_dn: 0,
        exact_nonrel_ha: -0.500_000,
        exact_rohf_ha: -0.500_000,
        nist_ie1_ev: 13.5984,
    },
    ElementSpec {
        z: 2,
        symbol: "He",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 0,
        occ_2s_dn: 0,
        occ_2p_up: 0,
        occ_2p_dn: 0,
        exact_nonrel_ha: -2.903_724,
        exact_rohf_ha: -2.861_680,
        nist_ie1_ev: 24.5874,
    },
    ElementSpec {
        z: 3,
        symbol: "Li",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 0,
        occ_2p_up: 0,
        occ_2p_dn: 0,
        exact_nonrel_ha: -7.478_060,
        exact_rohf_ha: -7.432_727,
        nist_ie1_ev: 5.3917,
    },
    ElementSpec {
        z: 4,
        symbol: "Be",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 0,
        occ_2p_dn: 0,
        exact_nonrel_ha: -14.667_360,
        exact_rohf_ha: -14.573_023,
        nist_ie1_ev: 9.3227,
    },
    ElementSpec {
        z: 5,
        symbol: "B",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 1,
        occ_2p_dn: 0,
        exact_nonrel_ha: -24.653_910,
        exact_rohf_ha: -24.529_061,
        nist_ie1_ev: 8.2980,
    },
    ElementSpec {
        z: 6,
        symbol: "C",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 2,
        occ_2p_dn: 0,
        exact_nonrel_ha: -37.845_000,
        exact_rohf_ha: -37.688_619,
        nist_ie1_ev: 11.2603,
    },
    ElementSpec {
        z: 7,
        symbol: "N",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 3,
        occ_2p_dn: 0,
        exact_nonrel_ha: -54.589_200,
        exact_rohf_ha: -54.400_934,
        nist_ie1_ev: 14.5341,
    },
    ElementSpec {
        z: 8,
        symbol: "O",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 3,
        occ_2p_dn: 1,
        exact_nonrel_ha: -75.067_300,
        exact_rohf_ha: -74.809_398,
        nist_ie1_ev: 13.6181,
    },
    ElementSpec {
        z: 9,
        symbol: "F",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 3,
        occ_2p_dn: 2,
        exact_nonrel_ha: -99.733_900,
        exact_rohf_ha: -99.409_349,
        nist_ie1_ev: 17.4228,
    },
    ElementSpec {
        z: 10,
        symbol: "Ne",
        occ_1s_up: 1,
        occ_1s_dn: 1,
        occ_2s_up: 1,
        occ_2s_dn: 1,
        occ_2p_up: 3,
        occ_2p_dn: 3,
        exact_nonrel_ha: -128.937_600,
        exact_rohf_ha: -128.547_098,
        nist_ie1_ev: 21.5645,
    },
];

#[derive(Clone, Copy)]
struct ShellOcc {
    n_s_up: usize,
    n_s_dn: usize,
    n_p_up: usize,
    n_p_dn: usize,
}

impl ShellOcc {
    fn from_neutral(spec: ElementSpec) -> Self {
        Self {
            n_s_up: spec.occ_1s_up + spec.occ_2s_up,
            n_s_dn: spec.occ_1s_dn + spec.occ_2s_dn,
            n_p_up: spec.occ_2p_up,
            n_p_dn: spec.occ_2p_dn,
        }
    }

    fn cation_from_neutral(spec: ElementSpec) -> Self {
        let mut occ = Self::from_neutral(spec);
        if occ.n_p_dn > 0 {
            occ.n_p_dn -= 1;
        } else if occ.n_p_up > 0 {
            occ.n_p_up -= 1;
        } else if occ.n_s_dn > 1 {
            occ.n_s_dn -= 1;
        } else if occ.n_s_up > 1 {
            occ.n_s_up -= 1;
        } else if occ.n_s_dn > 0 {
            occ.n_s_dn -= 1;
        } else if occ.n_s_up > 0 {
            occ.n_s_up -= 1;
        }
        occ
    }

    fn total_electrons(self) -> usize {
        self.n_s_up + self.n_s_dn + self.n_p_up + self.n_p_dn
    }
}

#[derive(Clone, Copy)]
struct StoBasisFn {
    n: usize,
    zeta: f64,
    norm: f64,
}

impl StoBasisFn {
    fn new(n: usize, zeta: f64) -> Self {
        let norm = (2.0 * zeta).powf(n as f64 + 0.5) / factorial_f64(2 * n).sqrt();
        Self { n, zeta, norm }
    }
}

fn sto_overlap(a: StoBasisFn, b: StoBasisFn) -> f64 {
    let p = a.n + b.n;
    let alpha = a.zeta + b.zeta;
    a.norm * b.norm * factorial_f64(p) / alpha.powi((p + 1) as i32)
}

fn sto_nuclear(z: f64, a: StoBasisFn, b: StoBasisFn) -> f64 {
    let p = a.n + b.n;
    let alpha = a.zeta + b.zeta;
    -z * a.norm * b.norm * factorial_f64(p - 1) / alpha.powi(p as i32)
}

fn sto_kinetic(l: usize, a: StoBasisFn, b: StoBasisFn) -> f64 {
    let p = a.n + b.n;
    let alpha = a.zeta + b.zeta;
    let na = a.n as f64;
    let nb = b.n as f64;
    let ll1 = (l * (l + 1)) as f64;
    let term1 = (na * nb + ll1) * factorial_f64(p - 2) / alpha.powi((p - 1) as i32);
    let term2 = (na * b.zeta + nb * a.zeta) * factorial_f64(p - 1) / alpha.powi(p as i32);
    let term3 = (a.zeta * b.zeta) * factorial_f64(p) / alpha.powi((p + 1) as i32);
    0.5 * a.norm * b.norm * (term1 - term2 + term3)
}

fn sto_j_half(k: usize, p: usize, alpha: f64, q: usize, beta: f64) -> f64 {
    let m = q + k;
    let s = p - k - 1;
    let ab = alpha + beta;
    let mut sum_j = 0.0;
    let mut beta_pow = 1.0;
    let mut j_fact = 1.0;
    for j in 0..=m {
        if j > 0 {
            beta_pow *= beta;
            j_fact *= j as f64;
        }
        sum_j += (beta_pow / j_fact) * factorial_f64(s + j) / ab.powi((s + j + 1) as i32);
    }
    let outer = factorial_f64(m) / beta.powi((m + 1) as i32);
    outer * (factorial_f64(s) / alpha.powi((s + 1) as i32) - sum_j)
}

fn sto_slater_rk(k: usize, a: StoBasisFn, b: StoBasisFn, c: StoBasisFn, d: StoBasisFn) -> f64 {
    let p = a.n + b.n;
    let alpha = a.zeta + b.zeta;
    let q = c.n + d.n;
    let beta = c.zeta + d.zeta;
    a.norm * b.norm * c.norm * d.norm * (sto_j_half(k, p, alpha, q, beta) + sto_j_half(k, q, beta, p, alpha))
}

fn build_sto_basis_for_atom(z: usize, mode: RunMode) -> (Vec<StoBasisFn>, Vec<StoBasisFn>) {
    let zf = z as f64;
    let mut s_basis = Vec::new();
    // Well-conditioned core 1s exponents (contains exact zeta = Z for H/He+ hydrogenic limit)
    let s1_mults: &[f64] = match mode {
        RunMode::Smoke => &[0.56, 0.78, 1.0, 1.48, 2.30],
        RunMode::Full => &[0.58, 0.80, 1.0, 1.38, 2.05, 3.15],
    };
    for &m in s1_mults {
        s_basis.push(StoBasisFn::new(1, zf * m));
    }
    // Valence 2s exponents for second-row atoms (Z >= 3), avoiding redundant 1s/2s linear dependence
    if z >= 3 {
        let zv = 0.35 * zf + 0.30;
        let s2_mults: &[f64] = match mode {
            RunMode::Smoke => &[0.34, 0.62, 1.10, 1.90],
            RunMode::Full => &[0.28, 0.48, 0.82, 1.38, 2.25],
        };
        for &m in s2_mults {
            s_basis.push(StoBasisFn::new(2, zv * m));
        }
    }

    let zp = (0.32 * zf - 0.35).max(0.80);
    let p2_mults: &[f64] = match mode {
        RunMode::Smoke => &[0.34, 0.60, 1.04, 1.78, 3.05],
        RunMode::Full => &[0.28, 0.46, 0.76, 1.24, 2.00, 3.25, 5.20],
    };
    let mut p_basis = Vec::new();
    for &m in p2_mults {
        p_basis.push(StoBasisFn::new(2, zp * m));
    }
    (s_basis, p_basis)
}

struct AtomicHfResult {
    energy_ha: f64,
    virial_ratio: f64,
    scf_delta_ha: f64,
    iterations: usize,
}

fn solve_atomic_uhf_sto(z: usize, occ: ShellOcc, mode: RunMode) -> AtomicHfResult {
    if occ.total_electrons() == 0 {
        return AtomicHfResult {
            energy_ha: 0.0,
            virial_ratio: 2.0,
            scf_delta_ha: 0.0,
            iterations: 0,
        };
    }

    let zf = z as f64;
    let (s_basis, p_basis) = build_sto_basis_for_atom(z, mode);
    let ns = s_basis.len();
    let np = if occ.n_p_up + occ.n_p_dn > 0 {
        p_basis.len()
    } else {
        0
    };

    let mut s_ov = vec![0.0; ns * ns];
    let mut t_s = vec![0.0; ns * ns];
    let mut v_s = vec![0.0; ns * ns];
    let mut h_s = vec![0.0; ns * ns];
    for i in 0..ns {
        for j in 0..ns {
            s_ov[i * ns + j] = sto_overlap(s_basis[i], s_basis[j]);
            t_s[i * ns + j] = sto_kinetic(0, s_basis[i], s_basis[j]);
            v_s[i * ns + j] = sto_nuclear(zf, s_basis[i], s_basis[j]);
            h_s[i * ns + j] = t_s[i * ns + j] + v_s[i * ns + j];
        }
    }

    let mut p_ov = vec![0.0; np * np];
    let mut t_p = vec![0.0; np * np];
    let mut v_p = vec![0.0; np * np];
    let mut h_p = vec![0.0; np * np];
    for a in 0..np {
        for b in 0..np {
            p_ov[a * np + b] = sto_overlap(p_basis[a], p_basis[b]);
            t_p[a * np + b] = sto_kinetic(1, p_basis[a], p_basis[b]);
            v_p[a * np + b] = sto_nuclear(zf, p_basis[a], p_basis[b]);
            h_p[a * np + b] = t_p[a * np + b] + v_p[a * np + b];
        }
    }

    // Precompute radial Slater integrals
    let mut r0_ssss = vec![0.0; ns * ns * ns * ns];
    for i in 0..ns {
        for j in 0..ns {
            for k in 0..ns {
                for l in 0..ns {
                    let idx = ((i * ns + j) * ns + k) * ns + l;
                    r0_ssss[idx] = sto_slater_rk(0, s_basis[i], s_basis[j], s_basis[k], s_basis[l]);
                }
            }
        }
    }

    let mut r0_sspp = vec![0.0; ns * ns * np * np];
    let mut r1_spsp = vec![0.0; ns * np * ns * np];
    let mut r0_pppp = vec![0.0; np * np * np * np];
    let mut r2_pppp = vec![0.0; np * np * np * np];
    if np > 0 {
        for i in 0..ns {
            for j in 0..ns {
                for a in 0..np {
                    for b in 0..np {
                        let idx = ((i * ns + j) * np + a) * np + b;
                        r0_sspp[idx] =
                            sto_slater_rk(0, s_basis[i], s_basis[j], p_basis[a], p_basis[b]);
                    }
                }
            }
        }
        for i in 0..ns {
            for a in 0..np {
                for j in 0..ns {
                    for b in 0..np {
                        let idx = ((i * np + a) * ns + j) * np + b;
                        r1_spsp[idx] =
                            sto_slater_rk(1, s_basis[i], p_basis[a], s_basis[j], p_basis[b]);
                    }
                }
            }
        }
        for a in 0..np {
            for b in 0..np {
                for c in 0..np {
                    for d in 0..np {
                        let idx = ((a * np + b) * np + c) * np + d;
                        r0_pppp[idx] =
                            sto_slater_rk(0, p_basis[a], p_basis[b], p_basis[c], p_basis[d]);
                        r2_pppp[idx] =
                            sto_slater_rk(2, p_basis[a], p_basis[b], p_basis[c], p_basis[d]);
                    }
                }
            }
        }
    }

    // Initial guess from core Hamiltonian using well-conditioned canonical orthogonalization
    const STO_OVERLAP_CUTOFF: f64 = 1e-6;
    let (ms0, _, cs0) = solve_gen_sym_eigen_cut(ns, &h_s, &s_ov, STO_OVERLAP_CUTOFF);
    let mut ds_up = vec![0.0; ns * ns];
    let mut ds_dn = vec![0.0; ns * ns];
    for orb in 0..occ.n_s_up {
        for i in 0..ns {
            for j in 0..ns {
                ds_up[i * ns + j] += cs0[i * ms0 + orb] * cs0[j * ms0 + orb];
            }
        }
    }
    for orb in 0..occ.n_s_dn {
        for i in 0..ns {
            for j in 0..ns {
                ds_dn[i * ns + j] += cs0[i * ms0 + orb] * cs0[j * ms0 + orb];
            }
        }
    }

    let mut pp_up = vec![0.0; np * np];
    let mut pp_dn = vec![0.0; np * np];
    if np > 0 {
        let (mp0, _, cp0) = solve_gen_sym_eigen_cut(np, &h_p, &p_ov, STO_OVERLAP_CUTOFF);
        if occ.n_p_up > 0 {
            for a in 0..np {
                for b in 0..np {
                    pp_up[a * np + b] = cp0[a * mp0] * cp0[b * mp0];
                }
            }
        }
        if occ.n_p_dn > 0 {
            for a in 0..np {
                for b in 0..np {
                    pp_dn[a * np + b] = cp0[a * mp0] * cp0[b * mp0];
                }
            }
        }
    }

    let np_up_f = occ.n_p_up as f64;
    let np_dn_f = occ.n_p_dn as f64;
    let c0_up = (occ.n_p_up * occ.n_p_up.saturating_sub(1)) as f64 * 0.5;
    let c0_dn = (occ.n_p_dn * occ.n_p_dn.saturating_sub(1)) as f64 * 0.5;

    let mut ds_up_idemp = ds_up.clone();
    let mut ds_dn_idemp = ds_dn.clone();
    let mut pp_up_idemp = pp_up.clone();
    let mut pp_dn_idemp = pp_dn.clone();
    let mut prev_energy = 0.0;
    let mut energy = 0.0;
    let mut scf_delta = 1.0;
    let mut iters = 0usize;
    let mix = 0.55;

    for iter in 1..=300 {
        iters = iter;
        let mut fs_up = h_s.clone();
        let mut fs_dn = h_s.clone();

        for i in 0..ns {
            for j in 0..ns {
                let mut j_ss = 0.0;
                let mut k_up = 0.0;
                let mut k_dn = 0.0;
                for k in 0..ns {
                    for l in 0..ns {
                        let d_tot = ds_up[k * ns + l] + ds_dn[k * ns + l];
                        j_ss += d_tot * r0_ssss[((i * ns + j) * ns + k) * ns + l];
                        let r_ex = r0_ssss[((i * ns + k) * ns + j) * ns + l];
                        k_up += ds_up[k * ns + l] * r_ex;
                        k_dn += ds_dn[k * ns + l] * r_ex;
                    }
                }
                let mut j_sp = 0.0;
                let mut k_sp_up = 0.0;
                let mut k_sp_dn = 0.0;
                if np > 0 {
                    for a in 0..np {
                        for b in 0..np {
                            let p_tot = np_up_f * pp_up[a * np + b] + np_dn_f * pp_dn[a * np + b];
                            j_sp += p_tot * r0_sspp[((i * ns + j) * np + a) * np + b];
                            let r1 = r1_spsp[((i * np + a) * ns + j) * np + b];
                            k_sp_up += np_up_f * pp_up[a * np + b] * r1;
                            k_sp_dn += np_dn_f * pp_dn[a * np + b] * r1;
                        }
                    }
                }
                fs_up[i * ns + j] += j_ss - k_up + j_sp - (1.0 / 3.0) * k_sp_up;
                fs_dn[i * ns + j] += j_ss - k_dn + j_sp - (1.0 / 3.0) * k_sp_dn;
            }
        }

        let mut fp_up = h_p.clone();
        let mut fp_dn = h_p.clone();
        if np > 0 {
            for a in 0..np {
                for b in 0..np {
                    let mut j_ps = 0.0;
                    let mut k_ps_up = 0.0;
                    let mut k_ps_dn = 0.0;
                    for i in 0..ns {
                        for j in 0..ns {
                            let d_tot = ds_up[i * ns + j] + ds_dn[i * ns + j];
                            j_ps += d_tot * r0_sspp[((i * ns + j) * np + a) * np + b];
                            let r1 = r1_spsp[((i * np + a) * ns + j) * np + b];
                            k_ps_up += ds_up[i * ns + j] * r1;
                            k_ps_dn += ds_dn[i * ns + j] * r1;
                        }
                    }
                    let mut j_pp_up_same = 0.0;
                    let mut j_pp_dn_same = 0.0;
                    let mut j_pp_up_opp = 0.0;
                    let mut j_pp_dn_opp = 0.0;
                    for c in 0..np {
                        for d in 0..np {
                            let idx = ((a * np + b) * np + c) * np + d;
                            let r0 = r0_pppp[idx];
                            let r2 = r2_pppp[idx];
                            j_pp_up_same += pp_up[c * np + d] * (r0 - 0.2 * r2);
                            j_pp_dn_same += pp_dn[c * np + d] * (r0 - 0.2 * r2);
                            j_pp_up_opp += pp_dn[c * np + d] * r0;
                            j_pp_dn_opp += pp_up[c * np + d] * r0;
                        }
                    }
                    let fac_up = (occ.n_p_up.saturating_sub(1)) as f64;
                    let fac_dn = (occ.n_p_dn.saturating_sub(1)) as f64;
                    fp_up[a * np + b] +=
                        j_ps - (1.0 / 3.0) * k_ps_up + fac_up * j_pp_up_same + np_dn_f * j_pp_up_opp;
                    fp_dn[a * np + b] +=
                        j_ps - (1.0 / 3.0) * k_ps_dn + fac_dn * j_pp_dn_same + np_up_f * j_pp_dn_opp;
                }
            }
        }

        // Solve Fock equations
        let mut ds_up_new = vec![0.0; ns * ns];
        if occ.n_s_up > 0 {
            let (m_u, _, c_u) = solve_gen_sym_eigen_cut(ns, &fs_up, &s_ov, STO_OVERLAP_CUTOFF);
            for orb in 0..occ.n_s_up {
                for i in 0..ns {
                    for j in 0..ns {
                        ds_up_new[i * ns + j] += c_u[i * m_u + orb] * c_u[j * m_u + orb];
                    }
                }
            }
        }
        let mut ds_dn_new = vec![0.0; ns * ns];
        if occ.n_s_dn > 0 {
            let (m_d, _, c_d) = solve_gen_sym_eigen_cut(ns, &fs_dn, &s_ov, STO_OVERLAP_CUTOFF);
            for orb in 0..occ.n_s_dn {
                for i in 0..ns {
                    for j in 0..ns {
                        ds_dn_new[i * ns + j] += c_d[i * m_d + orb] * c_d[j * m_d + orb];
                    }
                }
            }
        }

        let mut pp_up_new = vec![0.0; np * np];
        let mut pp_dn_new = vec![0.0; np * np];
        if np > 0 {
            if occ.n_p_up > 0 {
                let (m_pu, _, c_pu) =
                    solve_gen_sym_eigen_cut(np, &fp_up, &p_ov, STO_OVERLAP_CUTOFF);
                for a in 0..np {
                    for b in 0..np {
                        pp_up_new[a * np + b] = c_pu[a * m_pu] * c_pu[b * m_pu];
                    }
                }
            }
            if occ.n_p_dn > 0 {
                let (m_pd, _, c_pd) =
                    solve_gen_sym_eigen_cut(np, &fp_dn, &p_ov, STO_OVERLAP_CUTOFF);
                for a in 0..np {
                    for b in 0..np {
                        pp_dn_new[a * np + b] = c_pd[a * m_pd] * c_pd[b * m_pd];
                    }
                }
            }
        }

        // Exact UHF energy evaluated on newly diagonalized idempotent densities
        let mut e_one = 0.0;
        for i in 0..ns {
            for j in 0..ns {
                e_one += (ds_up_new[i * ns + j] + ds_dn_new[i * ns + j]) * h_s[i * ns + j];
            }
        }
        for a in 0..np {
            for b in 0..np {
                e_one += (np_up_f * pp_up_new[a * np + b] + np_dn_f * pp_dn_new[a * np + b])
                    * h_p[a * np + b];
            }
        }

        let mut e_ss = 0.0;
        for i in 0..ns {
            for j in 0..ns {
                let du_ij = ds_up_new[i * ns + j];
                let dd_ij = ds_dn_new[i * ns + j];
                let dt_ij = du_ij + dd_ij;
                for k in 0..ns {
                    for l in 0..ns {
                        let dt_kl = ds_up_new[k * ns + l] + ds_dn_new[k * ns + l];
                        e_ss += 0.5 * dt_ij * dt_kl * r0_ssss[((i * ns + j) * ns + k) * ns + l];
                        let r_ex = r0_ssss[((i * ns + k) * ns + j) * ns + l];
                        e_ss -= 0.5
                            * (du_ij * ds_up_new[k * ns + l] + dd_ij * ds_dn_new[k * ns + l])
                            * r_ex;
                    }
                }
            }
        }

        let mut e_sp = 0.0;
        let mut e_pp = 0.0;
        if np > 0 {
            for i in 0..ns {
                for j in 0..ns {
                    let du_ij = ds_up_new[i * ns + j];
                    let dd_ij = ds_dn_new[i * ns + j];
                    let dt_ij = du_ij + dd_ij;
                    for a in 0..np {
                        for b in 0..np {
                            let pu_ab = pp_up_new[a * np + b];
                            let pd_ab = pp_dn_new[a * np + b];
                            e_sp += dt_ij
                                * (np_up_f * pu_ab + np_dn_f * pd_ab)
                                * r0_sspp[((i * ns + j) * np + a) * np + b];
                            let r1 = r1_spsp[((i * np + a) * ns + j) * np + b];
                            e_sp -= (1.0 / 3.0)
                                * (du_ij * np_up_f * pu_ab + dd_ij * np_dn_f * pd_ab)
                                * r1;
                        }
                    }
                }
            }
            for a in 0..np {
                for b in 0..np {
                    let pu_ab = pp_up_new[a * np + b];
                    let pd_ab = pp_dn_new[a * np + b];
                    for c in 0..np {
                        for d in 0..np {
                            let idx = ((a * np + b) * np + c) * np + d;
                            let r0 = r0_pppp[idx];
                            let r2 = r2_pppp[idx];
                            e_pp += c0_up * pu_ab * pp_up_new[c * np + d] * (r0 - 0.2 * r2);
                            e_pp += c0_dn * pd_ab * pp_dn_new[c * np + d] * (r0 - 0.2 * r2);
                            e_pp += np_up_f * np_dn_f * pu_ab * pp_dn_new[c * np + d] * r0;
                        }
                    }
                }
            }
        }

        energy = e_one + e_ss + e_sp + e_pp;
        scf_delta = if iter == 1 {
            1.0
        } else {
            (energy - prev_energy).abs()
        };

        let mut max_d_diff = 0.0f64;
        for idx in 0..(ns * ns) {
            max_d_diff = max_d_diff
                .max((ds_up_new[idx] - ds_up[idx]).abs())
                .max((ds_dn_new[idx] - ds_dn[idx]).abs());
            ds_up[idx] = (1.0 - mix) * ds_up[idx] + mix * ds_up_new[idx];
            ds_dn[idx] = (1.0 - mix) * ds_dn[idx] + mix * ds_dn_new[idx];
        }
        for idx in 0..(np * np) {
            max_d_diff = max_d_diff
                .max((pp_up_new[idx] - pp_up[idx]).abs())
                .max((pp_dn_new[idx] - pp_dn[idx]).abs());
            pp_up[idx] = (1.0 - mix) * pp_up[idx] + mix * pp_up_new[idx];
            pp_dn[idx] = (1.0 - mix) * pp_dn[idx] + mix * pp_dn_new[idx];
        }

        ds_up_idemp = ds_up_new;
        ds_dn_idemp = ds_dn_new;
        pp_up_idemp = pp_up_new;
        pp_dn_idemp = pp_dn_new;
        prev_energy = energy;
        if iter >= 4 && scf_delta < 1e-11 && max_d_diff < 1e-8 {
            break;
        }
    }

    // Compute exact kinetic and potential energy on the converged idempotent density
    let mut kinetic = 0.0;
    for i in 0..ns {
        for j in 0..ns {
            kinetic += (ds_up_idemp[i * ns + j] + ds_dn_idemp[i * ns + j]) * t_s[i * ns + j];
        }
    }
    for a in 0..np {
        for b in 0..np {
            kinetic +=
                (np_up_f * pp_up_idemp[a * np + b] + np_dn_f * pp_dn_idemp[a * np + b]) * t_p[a * np + b];
        }
    }
    let potential = energy - kinetic;
    let virial_ratio = if kinetic > 1e-12 {
        -potential / kinetic
    } else {
        2.0
    };

    AtomicHfResult {
        energy_ha: energy,
        virial_ratio,
        scf_delta_ha: scf_delta,
        iterations: iters,
    }
}

/// Perdew-Zunger 1981 spin-polarized LSDA exchange-correlation (energy density eps_xc, v_up, v_dn).
fn lsda_pz81_xc(n_up: f64, n_dn: f64) -> (f64, f64, f64) {
    let n = n_up + n_dn;
    if n < 1e-30 {
        return (0.0, 0.0, 0.0);
    }
    let n_u = n_up.max(0.0);
    let n_d = n_dn.max(0.0);

    // Exact spin-polarized Dirac exchange
    let c_x_spin = (6.0 / PI).cbrt();
    let ex = -0.75 * c_x_spin * (n_u.powf(4.0 / 3.0) + n_d.powf(4.0 / 3.0)) / n;
    let vx_u = -c_x_spin * n_u.cbrt();
    let vx_d = -c_x_spin * n_d.cbrt();

    // Perdew-Zunger 1981 Ceperley-Alder correlation
    let rs = (3.0 / (4.0 * PI * n)).cbrt();
    let zeta = ((n_u - n_d) / n).clamp(-1.0, 1.0);
    let f_denom = 2.0f64.powf(4.0 / 3.0) - 2.0;
    let opz = (1.0 + zeta).max(0.0);
    let omz = (1.0 - zeta).max(0.0);
    let f_z = (opz.powf(4.0 / 3.0) + omz.powf(4.0 / 3.0) - 2.0) / f_denom;
    let df_dz = (4.0 / 3.0) * (opz.cbrt() - omz.cbrt()) / f_denom;

    let (ec_u, dec_u) = if rs >= 1.0 {
        let sq = rs.sqrt();
        let den = 1.0 + 1.0529 * sq + 0.3334 * rs;
        let ec = -0.1423 / den;
        let dec = 0.1423 * (0.5 * 1.0529 / sq + 0.3334) / (den * den);
        (ec, dec)
    } else {
        let ln_rs = rs.ln();
        let ec = 0.0311 * ln_rs - 0.0480 + 0.0020 * rs * ln_rs - 0.0116 * rs;
        let dec = 0.0311 / rs + 0.0020 * (ln_rs + 1.0) - 0.0116;
        (ec, dec)
    };

    let (ec_p, dec_p) = if rs >= 1.0 {
        let sq = rs.sqrt();
        let den = 1.0 + 1.3981 * sq + 0.2611 * rs;
        let ec = -0.0843 / den;
        let dec = 0.0843 * (0.5 * 1.3981 / sq + 0.2611) / (den * den);
        (ec, dec)
    } else {
        let ln_rs = rs.ln();
        let ec = 0.01555 * ln_rs - 0.0269 + 0.0007 * rs * ln_rs - 0.0048 * rs;
        let dec = 0.01555 / rs + 0.0007 * (ln_rs + 1.0) - 0.0048;
        (ec, dec)
    };

    let ec = ec_u + f_z * (ec_p - ec_u);
    let dec_drs = dec_u + f_z * (dec_p - dec_u);
    let dec_dz = df_dz * (ec_p - ec_u);

    let vc_base = ec - (rs / 3.0) * dec_drs;
    let vc_u = vc_base + (1.0 - zeta) * dec_dz;
    let vc_d = vc_base + (-1.0 - zeta) * dec_dz;

    (ex + ec, vx_u + vc_u, vx_d + vc_d)
}

/// Solve symmetric tridiagonal linear system (sub, diag, sup) * x = rhs via partial-pivoting LU.
fn solve_tridiag_pivoted(sub: &[f64], diag: &[f64], sup: &[f64], rhs: &[f64]) -> Vec<f64> {
    let m = diag.len();
    let mut d = diag.to_vec();
    let mut u1 = sup.to_vec();
    let mut u2 = vec![0.0; m];
    let mut b = rhs.to_vec();

    for i in 0..(m - 1) {
        let low = sub[i];
        if low.abs() > d[i].abs() {
            // Swap row i and row i+1
            let tmp_d = d[i];
            d[i] = low;
            let next_d = d[i + 1];
            d[i + 1] = u1[i];
            u1[i] = next_d;

            let next_u1 = if i + 1 < m - 1 { u1[i + 1] } else { 0.0 };
            u2[i] = next_u1;
            if i + 1 < m - 1 {
                u1[i + 1] = 0.0;
            }
            let tmp_b = b[i];
            b[i] = b[i + 1];
            b[i + 1] = tmp_b;

            let factor = if d[i].abs() < 1e-30 {
                0.0
            } else {
                tmp_d / d[i]
            };
            d[i + 1] -= factor * u1[i];
            if i + 1 < m - 1 {
                u1[i + 1] -= factor * u2[i];
            }
            b[i + 1] -= factor * b[i];
        } else {
            let factor = if d[i].abs() < 1e-30 {
                0.0
            } else {
                low / d[i]
            };
            d[i + 1] -= factor * u1[i];
            b[i + 1] -= factor * b[i];
        }
    }

    let mut x = vec![0.0; m];
    for i in (0..m).rev() {
        let mut s = b[i];
        if i + 1 < m {
            s -= u1[i] * x[i + 1];
        }
        if i + 2 < m {
            s -= u2[i] * x[i + 2];
        }
        x[i] = if d[i].abs() < 1e-30 { 0.0 } else { s / d[i] };
    }
    x
}

/// Solve radial Schrödinger eigenpair (target_idx = n - l - 1) on logarithmic grid r_i = r_min e^{i h}
/// using exact Sturm-sequence inertia bisection + pivoted inverse iteration.
fn solve_radial_eigenstate(
    r: &[f64],
    h: f64,
    v_eff: &[f64],
    l: usize,
    target_idx: usize,
    z: usize,
) -> (f64, Vec<f64>) {
    let n_grid = r.len();
    let m = n_grid - 2;
    let inv_h2 = 1.0 / (h * h);
    let e2 = inv_h2 * inv_h2;
    let cent = (l as f64 + 0.5).powi(2);

    let count_below = |eps: f64| -> usize {
        let mut neg = 0usize;
        let r1 = r[1];
        let mut q = 2.0 * inv_h2 + 2.0 * r1 * r1 * (v_eff[1] - eps) + cent;
        if q < 0.0 {
            neg += 1;
        }
        for k in 1..m {
            let ri = r[k + 1];
            let ak = 2.0 * inv_h2 + 2.0 * ri * ri * (v_eff[k + 1] - eps) + cent;
            let denom = if q.abs() < 1e-30 {
                if q < 0.0 {
                    -1e-30
                } else {
                    1e-30
                }
            } else {
                q
            };
            q = ak - e2 / denom;
            if q < 0.0 {
                neg += 1;
            }
        }
        neg
    };

    let mut lo = -0.6 * (z as f64) * (z as f64) - 2.0;
    while count_below(lo) > target_idx {
        lo *= 2.0;
    }
    let mut hi = 0.5;
    while count_below(hi) <= target_idx {
        hi = hi * 2.0 + 1.0;
    }

    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        if count_below(mid) > target_idx {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let eps = 0.5 * (lo + hi);

    // Recover eigenvector via shifted inverse iteration (A - sigma B) y_new = B y_old
    let sigma = eps - 1e-9;
    let mut diag = vec![0.0; m];
    let sub = vec![-inv_h2; m - 1];
    let sup = vec![-inv_h2; m - 1];
    let mut b_diag = vec![0.0; m];
    for k in 0..m {
        let ri = r[k + 1];
        b_diag[k] = 2.0 * ri * ri;
        diag[k] = 2.0 * inv_h2 + b_diag[k] * (v_eff[k + 1] - sigma) + cent;
    }

    let n_qn = (target_idx + l + 1) as f64;
    let mut y = vec![0.0; m];
    for k in 0..m {
        let ri = r[k + 1];
        y[k] = ri.sqrt() * (-0.5 * (z as f64) * ri / n_qn).exp() * (1.0 + 0.07 * ((k % 5) as f64));
    }

    for _ in 0..6 {
        let mut rhs = vec![0.0; m];
        for k in 0..m {
            rhs[k] = b_diag[k] * y[k];
        }
        let y_next = solve_tridiag_pivoted(&sub, &diag, &sup, &rhs);
        let mut norm_sq = 0.0;
        for k in 0..m {
            let ri = r[k + 1];
            norm_sq += y_next[k] * y_next[k] * ri * ri * h;
        }
        let inv_n = 1.0 / norm_sq.sqrt().max(1e-30);
        for k in 0..m {
            y[k] = y_next[k] * inv_n;
        }
    }

    // u(r) = sqrt(r) * y(x), normalized so int_0^inf u(r)^2 dr = sum u_i^2 r_i h = 1
    let mut u = vec![0.0; n_grid];
    let mut norm_u = 0.0;
    for k in 0..m {
        let ri = r[k + 1];
        let val = ri.sqrt() * y[k];
        u[k + 1] = val;
        norm_u += val * val * ri * h;
    }
    let inv_nu = 1.0 / norm_u.sqrt().max(1e-30);
    for ui in &mut u {
        *ui *= inv_nu;
    }

    (eps, u)
}

struct AtomicLsdaResult {
    energy_ha: f64,
    scf_delta_ha: f64,
    iterations: usize,
}

fn solve_atomic_lsda_radial(z: usize, occ: ShellOcc, mode: RunMode) -> AtomicLsdaResult {
    let n_elec = occ.total_electrons();
    if n_elec == 0 {
        return AtomicLsdaResult {
            energy_ha: 0.0,
            scf_delta_ha: 0.0,
            iterations: 0,
        };
    }

    let zf = z as f64;
    let n_grid = match mode {
        RunMode::Smoke => 320usize,
        RunMode::Full => 560usize,
    };
    let r_min = 1e-4 / zf;
    let r_max = 35.0;
    let h = (r_max / r_min).ln() / ((n_grid - 1) as f64);
    let mut r = vec![0.0; n_grid];
    for i in 0..n_grid {
        r[i] = r_min * ((i as f64) * h).exp();
    }

    // Initial screened effective potential
    let scr = (n_elec.saturating_sub(1)) as f64;
    let mut v_up = vec![0.0; n_grid];
    let mut v_dn = vec![0.0; n_grid];
    for i in 0..n_grid {
        let ri = r[i];
        let v0 = (-zf + scr * (1.0 - (-1.15 * ri).exp())) / ri;
        v_up[i] = v0;
        v_dn[i] = v0;
    }

    let mut prev_e = 0.0;
    let mut total_e = 0.0;
    let mut scf_delta = 1.0;
    let mut iters = 0usize;
    let mix = 0.30;

    for iter in 1..=300 {
        iters = iter;
        let mut q_up = vec![0.0; n_grid];
        let mut q_dn = vec![0.0; n_grid];
        let mut e_sum = 0.0;

        if occ.n_s_up >= 1 {
            let (e1s, u1s) = solve_radial_eigenstate(&r, h, &v_up, 0, 0, z);
            e_sum += e1s;
            for i in 0..n_grid {
                q_up[i] += u1s[i] * u1s[i];
            }
        }
        if occ.n_s_up >= 2 {
            let (e2s, u2s) = solve_radial_eigenstate(&r, h, &v_up, 0, 1, z);
            e_sum += e2s;
            for i in 0..n_grid {
                q_up[i] += u2s[i] * u2s[i];
            }
        }
        if occ.n_s_dn >= 1 {
            let (e1s, u1s) = solve_radial_eigenstate(&r, h, &v_dn, 0, 0, z);
            e_sum += e1s;
            for i in 0..n_grid {
                q_dn[i] += u1s[i] * u1s[i];
            }
        }
        if occ.n_s_dn >= 2 {
            let (e2s, u2s) = solve_radial_eigenstate(&r, h, &v_dn, 0, 1, z);
            e_sum += e2s;
            for i in 0..n_grid {
                q_dn[i] += u2s[i] * u2s[i];
            }
        }
        if occ.n_p_up > 0 {
            let (e2p, u2p) = solve_radial_eigenstate(&r, h, &v_up, 1, 0, z);
            let f = occ.n_p_up as f64;
            e_sum += f * e2p;
            for i in 0..n_grid {
                q_up[i] += f * u2p[i] * u2p[i];
            }
        }
        if occ.n_p_dn > 0 {
            let (e2p, u2p) = solve_radial_eigenstate(&r, h, &v_dn, 1, 0, z);
            let f = occ.n_p_dn as f64;
            e_sum += f * e2p;
            for i in 0..n_grid {
                q_dn[i] += f * u2p[i] * u2p[i];
            }
        }

        // Exact Hartree potential via O(N) cumulative trapezoidal integration on log grid
        let mut q_tot = vec![0.0; n_grid];
        for i in 0..n_grid {
            q_tot[i] = q_up[i] + q_dn[i];
        }
        let mut q_in = vec![0.0; n_grid];
        for i in 1..n_grid {
            q_in[i] = q_in[i - 1] + 0.5 * h * (q_tot[i - 1] * r[i - 1] + q_tot[i] * r[i]);
        }
        let mut u_out = vec![0.0; n_grid];
        for i in (0..(n_grid - 1)).rev() {
            u_out[i] = u_out[i + 1] + 0.5 * h * (q_tot[i] + q_tot[i + 1]);
        }
        let mut v_h = vec![0.0; n_grid];
        for i in 0..n_grid {
            v_h[i] = q_in[i] / r[i] + u_out[i];
        }

        // Spin-polarized PZ81 exchange-correlation + Kohn-Sham total energy
        let mut v_up_out = vec![0.0; n_grid];
        let mut v_dn_out = vec![0.0; n_grid];
        let mut e_hartree = 0.0;
        let mut e_xc_corr = 0.0;
        for i in 0..n_grid {
            let ri = r[i];
            let inv_4pi_r2 = 1.0 / (4.0 * PI * ri * ri);
            let n_u = q_up[i] * inv_4pi_r2;
            let n_d = q_dn[i] * inv_4pi_r2;
            let (eps_xc, vxc_u, vxc_d) = lsda_pz81_xc(n_u, n_d);
            v_up_out[i] = -zf / ri + v_h[i] + vxc_u;
            v_dn_out[i] = -zf / ri + v_h[i] + vxc_d;

            let w = if i == 0 || i == n_grid - 1 {
                0.5 * h * ri
            } else {
                h * ri
            };
            e_hartree += 0.5 * v_h[i] * q_tot[i] * w;
            e_xc_corr += (eps_xc * q_tot[i] - vxc_u * q_up[i] - vxc_d * q_dn[i]) * w;
        }

        total_e = e_sum - e_hartree + e_xc_corr;
        scf_delta = if iter == 1 {
            1.0
        } else {
            (total_e - prev_e).abs()
        };

        let mut max_v_diff = 0.0f64;
        for i in 0..n_grid {
            let wt = r[i] / (1.0 + r[i]);
            max_v_diff = max_v_diff
                .max((v_up_out[i] - v_up[i]).abs() * wt)
                .max((v_dn_out[i] - v_dn[i]).abs() * wt);
            v_up[i] = (1.0 - mix) * v_up[i] + mix * v_up_out[i];
            v_dn[i] = (1.0 - mix) * v_dn[i] + mix * v_dn_out[i];
        }

        prev_e = total_e;
        if iter >= 6 && scf_delta < 1e-9 && max_v_diff < 1e-7 {
            break;
        }
    }

    AtomicLsdaResult {
        energy_ha: total_e,
        scf_delta_ha: scf_delta,
        iterations: iters,
    }
}

struct AtomRecord {
    z: usize,
    symbol: &'static str,
    valence_electrons: usize,
    unpaired_spins: usize,
    e_hf_ha: f64,
    e_hf_ev: f64,
    e_hf_cation_ha: f64,
    ie1_hf_ev: f64,
    hf_virial_ratio: f64,
    hf_scf_delta_ha: f64,
    hf_iterations: usize,
    e_lsda_ha: f64,
    e_lsda_ev: f64,
    e_lsda_cation_ha: f64,
    ie1_lsda_ev: f64,
    lsda_scf_delta_ha: f64,
    lsda_iterations: usize,
    exact_nonrel_ha: f64,
    exact_rohf_ha: f64,
    nist_ie1_ev: f64,
    hf_rel_err_vs_exact_rohf: f64,
    lsda_rel_err_vs_exact: f64,
    hf_variational_margin_ha: f64,
}

struct Part1AtomsResult {
    atoms: Vec<AtomRecord>,
    ie1_lsda_pearson_r: f64,
    ie1_hf_pearson_r: f64,
    shell_jumps_lsda_verified: bool,
    shell_jumps_hf_verified: bool,
    max_hf_rel_err_vs_exact_rohf: f64,
    max_lsda_rel_err_vs_exact: f64,
    all_hf_variational_bound_ok: bool,
}

fn pearson_r(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut dx2 = 0.0;
    let mut dy2 = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        num += dx * dy;
        dx2 += dx * dx;
        dy2 += dy * dy;
    }
    num / (dx2 * dy2).sqrt()
}

fn run_part1_atoms(mode: RunMode, threads: usize) -> Part1AtomsResult {
    let n_workers = threads.min(10).max(1);
    let mut handles = Vec::with_capacity(n_workers);
    for worker in 0..n_workers {
        handles.push(thread::spawn(move || {
            let mut local = Vec::new();
            let mut idx = worker;
            while idx < ELEMENTS_Z1_TO_10.len() {
                let spec = ELEMENTS_Z1_TO_10[idx];
                let occ_n = ShellOcc::from_neutral(spec);
                let occ_c = ShellOcc::cation_from_neutral(spec);

                let hf_n = solve_atomic_uhf_sto(spec.z, occ_n, mode);
                let hf_c = solve_atomic_uhf_sto(spec.z, occ_c, mode);
                let lsda_n = solve_atomic_lsda_radial(spec.z, occ_n, mode);
                let lsda_c = solve_atomic_lsda_radial(spec.z, occ_c, mode);

                let ie1_hf_ev = (hf_c.energy_ha - hf_n.energy_ha) * HARTREE_EV;
                let ie1_lsda_ev = (lsda_c.energy_ha - lsda_n.energy_ha) * HARTREE_EV;
                let valence = if spec.z <= 2 {
                    spec.occ_1s_up + spec.occ_1s_dn
                } else {
                    spec.occ_2s_up + spec.occ_2s_dn + spec.occ_2p_up + spec.occ_2p_dn
                };
                let unpaired = (spec.occ_1s_up + spec.occ_2s_up + spec.occ_2p_up)
                    .saturating_sub(spec.occ_1s_dn + spec.occ_2s_dn + spec.occ_2p_dn);

                let hf_rel_err =
                    (hf_n.energy_ha - spec.exact_rohf_ha).abs() / spec.exact_rohf_ha.abs();
                let lsda_rel_err =
                    (lsda_n.energy_ha - spec.exact_nonrel_ha).abs() / spec.exact_nonrel_ha.abs();
                let var_margin = hf_n.energy_ha - spec.exact_nonrel_ha;

                local.push(AtomRecord {
                    z: spec.z,
                    symbol: spec.symbol,
                    valence_electrons: valence,
                    unpaired_spins: unpaired,
                    e_hf_ha: hf_n.energy_ha,
                    e_hf_ev: hf_n.energy_ha * HARTREE_EV,
                    e_hf_cation_ha: hf_c.energy_ha,
                    ie1_hf_ev,
                    hf_virial_ratio: hf_n.virial_ratio,
                    hf_scf_delta_ha: hf_n.scf_delta_ha,
                    hf_iterations: hf_n.iterations,
                    e_lsda_ha: lsda_n.energy_ha,
                    e_lsda_ev: lsda_n.energy_ha * HARTREE_EV,
                    e_lsda_cation_ha: lsda_c.energy_ha,
                    ie1_lsda_ev,
                    lsda_scf_delta_ha: lsda_n.scf_delta_ha,
                    lsda_iterations: lsda_n.iterations,
                    exact_nonrel_ha: spec.exact_nonrel_ha,
                    exact_rohf_ha: spec.exact_rohf_ha,
                    nist_ie1_ev: spec.nist_ie1_ev,
                    hf_rel_err_vs_exact_rohf: hf_rel_err,
                    lsda_rel_err_vs_exact: lsda_rel_err,
                    hf_variational_margin_ha: var_margin,
                });
                idx += n_workers;
            }
            local
        }));
    }

    let mut atoms = Vec::with_capacity(10);
    for h in handles {
        atoms.extend(h.join().expect("part1 worker thread panicked"));
    }
    atoms.sort_by_key(|a| a.z);

    let nist_ies: Vec<f64> = atoms.iter().map(|a| a.nist_ie1_ev).collect();
    let lsda_ies: Vec<f64> = atoms.iter().map(|a| a.ie1_lsda_ev).collect();
    let hf_ies: Vec<f64> = atoms.iter().map(|a| a.ie1_hf_ev).collect();

    let check_jumps = |ies: &[f64]| -> bool {
        // Indices: 0=H, 1=He, 2=Li, 3=Be, 4=B, 5=C, 6=N, 7=O, 8=F, 9=Ne
        ies[1] > ies[0]
            && ies[2] < 0.35 * ies[1]
            && ies[3] > ies[2]
            && ies[4] < ies[3]
            && ies[6] > ies[5]
            && ies[7] < ies[6]
            && ies[8] > ies[7]
            && ies[9] > ies[8]
    };

    let max_hf_err = atoms
        .iter()
        .map(|a| a.hf_rel_err_vs_exact_rohf)
        .fold(0.0f64, f64::max);
    let max_lsda_err = atoms
        .iter()
        .map(|a| a.lsda_rel_err_vs_exact)
        .fold(0.0f64, f64::max);
    let all_var_ok = atoms.iter().all(|a| a.hf_variational_margin_ha >= -1e-6);

    Part1AtomsResult {
        ie1_lsda_pearson_r: pearson_r(&lsda_ies, &nist_ies),
        ie1_hf_pearson_r: pearson_r(&hf_ies, &nist_ies),
        shell_jumps_lsda_verified: check_jumps(&lsda_ies),
        shell_jumps_hf_verified: check_jumps(&hf_ies),
        max_hf_rel_err_vs_exact_rohf: max_hf_err,
        max_lsda_rel_err_vs_exact: max_lsda_err,
        all_hf_variational_bound_ok: all_var_ok,
        atoms,
    }
}

// =================================================================================================
// PART 2: COVALENT BONDING CURVES (H_2, LiH, H_2O) VIA CARTESIAN GAUSSIAN LCAO-MO + CAS-CI + MORSE
// =================================================================================================

#[derive(Clone, Copy)]
struct PrimGto {
    alpha: f64,
    coeff: f64,
    norm: f64,
}

#[derive(Clone)]
struct ContractedGto {
    center: [f64; 3],
    ang: [usize; 3],
    prims: Vec<PrimGto>,
}

fn prim_norm_gto(alpha: f64, ang: [usize; 3]) -> f64 {
    let base = (2.0 * alpha / PI).powf(0.75);
    let l_tot = ang[0] + ang[1] + ang[2];
    if l_tot == 0 {
        base
    } else if l_tot == 1 {
        base * (4.0 * alpha).sqrt()
    } else {
        panic!("unsupported Cartesian Gaussian angular momentum l > 1");
    }
}

fn make_sto3g_1s(center: [f64; 3], zeta: f64) -> ContractedGto {
    let exps = [0.109_818, 0.405_771, 2.227_66];
    let coeffs = [0.444_635, 0.535_328, 0.154_329];
    let z2 = zeta * zeta;
    let prims = exps
        .iter()
        .zip(coeffs.iter())
        .map(|(&a, &c)| {
            let alpha = a * z2;
            PrimGto {
                alpha,
                coeff: c,
                norm: prim_norm_gto(alpha, [0, 0, 0]),
            }
        })
        .collect();
    ContractedGto {
        center,
        ang: [0, 0, 0],
        prims,
    }
}

fn make_sto3g_2s(center: [f64; 3], zeta: f64) -> ContractedGto {
    let exps = [0.075_138_6, 0.231_031, 0.994_203];
    let coeffs = [0.700_115, 0.399_513, -0.099_967_2];
    let z2 = zeta * zeta;
    let prims = exps
        .iter()
        .zip(coeffs.iter())
        .map(|(&a, &c)| {
            let alpha = a * z2;
            PrimGto {
                alpha,
                coeff: c,
                norm: prim_norm_gto(alpha, [0, 0, 0]),
            }
        })
        .collect();
    ContractedGto {
        center,
        ang: [0, 0, 0],
        prims,
    }
}

fn make_sto3g_2p(center: [f64; 3], zeta: f64, axis: usize) -> ContractedGto {
    let exps = [0.075_138_6, 0.231_031, 0.994_203];
    let coeffs = [0.391_957, 0.607_684, 0.155_916];
    let mut ang = [0usize; 3];
    ang[axis] = 1;
    let z2 = zeta * zeta;
    let prims = exps
        .iter()
        .zip(coeffs.iter())
        .map(|(&a, &c)| {
            let alpha = a * z2;
            PrimGto {
                alpha,
                coeff: c,
                norm: prim_norm_gto(alpha, ang),
            }
        })
        .collect();
    ContractedGto { center, ang, prims }
}

fn make_single_gto(center: [f64; 3], ang: [usize; 3], alpha: f64) -> ContractedGto {
    ContractedGto {
        center,
        ang,
        prims: vec![PrimGto {
            alpha,
            coeff: 1.0,
            norm: prim_norm_gto(alpha, ang),
        }],
    }
}

/// Boys function F_m(T) for m = 0..=4 via cancellation-free positive series (T < 36) & asymptotic.
fn boys_f_table(t: f64) -> [f64; 5] {
    let mut out = [0.0; 5];
    if t < 1e-10 {
        for (m, slot) in out.iter_mut().enumerate() {
            let mf = m as f64;
            *slot = 1.0 / (2.0 * mf + 1.0) - t / (2.0 * mf + 3.0)
                + 0.5 * t * t / (2.0 * mf + 5.0);
        }
        return out;
    }
    if t >= 36.0 {
        let f0 = 0.5 * (PI / t).sqrt();
        out[0] = f0;
        let emt = (-t).exp();
        for m in 0..4 {
            out[m + 1] = ((2 * m + 1) as f64 * out[m] - emt) / (2.0 * t);
        }
        return out;
    }
    let emt = (-t).exp();
    let two_t = 2.0 * t;
    for (m, slot) in out.iter_mut().enumerate() {
        let mut denom = (2 * m + 1) as f64;
        let mut term = 1.0 / denom;
        let mut sum = term;
        for _k in 1..140 {
            denom += 2.0;
            term *= two_t / denom;
            sum += term;
            if term < 1e-16 * sum {
                break;
            }
        }
        *slot = emt * sum;
    }
    out
}

/// Exact 1D McMurchie-Davidson Hermite expansion coefficients E_t^{i, j} (0 <= i <= 1, 0 <= j <= 3).
fn md_hermite_e(i: usize, j: usize, a: f64, b: f64, ax: f64, bx: f64) -> [f64; 5] {
    let p = a + b;
    let mu = a * b / p;
    let qx = ax - bx;
    let px = (a * ax + b * bx) / p;
    let pa = px - ax;
    let pb = px - bx;
    let k_ab = (-mu * qx * qx).exp();

    let mut cur = [0.0; 5];
    cur[0] = k_ab;

    for _step in 0..i {
        let mut next = [0.0; 5];
        for t in 0..5 {
            let t_minus = if t > 0 { cur[t - 1] / (2.0 * p) } else { 0.0 };
            let t_zero = pa * cur[t];
            let t_plus = if t + 1 < 5 {
                ((t + 1) as f64) * cur[t + 1]
            } else {
                0.0
            };
            next[t] = t_minus + t_zero + t_plus;
        }
        cur = next;
    }
    for _step in 0..j {
        let mut next = [0.0; 5];
        for t in 0..5 {
            let t_minus = if t > 0 { cur[t - 1] / (2.0 * p) } else { 0.0 };
            let t_zero = pb * cur[t];
            let t_plus = if t + 1 < 5 {
                ((t + 1) as f64) * cur[t + 1]
            } else {
                0.0
            };
            next[t] = t_minus + t_zero + t_plus;
        }
        cur = next;
    }
    cur
}

/// Recursive McMurchie-Davidson Hermite Coulomb auxiliary integral R_{t,u,v}^n(p, pc).
fn md_hermite_r(
    n: usize,
    t: usize,
    u: usize,
    v: usize,
    p: f64,
    pc: [f64; 3],
    boys: &[f64; 5],
) -> f64 {
    if t == 0 && u == 0 && v == 0 {
        return (-2.0 * p).powi(n as i32) * boys[n];
    }
    if t > 0 {
        let mut val = pc[0] * md_hermite_r(n + 1, t - 1, u, v, p, pc, boys);
        if t >= 2 {
            val += ((t - 1) as f64) * md_hermite_r(n + 1, t - 2, u, v, p, pc, boys);
        }
        return val;
    }
    if u > 0 {
        let mut val = pc[1] * md_hermite_r(n + 1, 0, u - 1, v, p, pc, boys);
        if u >= 2 {
            val += ((u - 1) as f64) * md_hermite_r(n + 1, 0, u - 2, v, p, pc, boys);
        }
        return val;
    }
    let mut val = pc[2] * md_hermite_r(n + 1, 0, 0, v - 1, p, pc, boys);
    if v >= 2 {
        val += ((v - 1) as f64) * md_hermite_r(n + 1, 0, 0, v - 2, p, pc, boys);
    }
    val
}

fn prim_overlap_gto(a: f64, ax: [f64; 3], la: [usize; 3], b: f64, bx: [f64; 3], lb: [usize; 3]) -> f64 {
    let p = a + b;
    let fac = (PI / p).sqrt();
    let sx = md_hermite_e(la[0], lb[0], a, b, ax[0], bx[0])[0] * fac;
    let sy = md_hermite_e(la[1], lb[1], a, b, ax[1], bx[1])[0] * fac;
    let sz = md_hermite_e(la[2], lb[2], a, b, ax[2], bx[2])[0] * fac;
    sx * sy * sz
}

fn prim_kinetic_gto(a: f64, ax: [f64; 3], la: [usize; 3], b: f64, bx: [f64; 3], lb: [usize; 3]) -> f64 {
    let p = a + b;
    let fac = (PI / p).sqrt();
    let mut s1 = [0.0; 3];
    let mut t1 = [0.0; 3];
    for d in 0..3 {
        let s0 = md_hermite_e(la[d], lb[d], a, b, ax[d], bx[d])[0] * fac;
        let sp2 = md_hermite_e(la[d], lb[d] + 2, a, b, ax[d], bx[d])[0] * fac;
        s1[d] = s0;
        t1[d] = b * ((2 * lb[d] + 1) as f64) * s0 - 2.0 * b * b * sp2;
    }
    t1[0] * s1[1] * s1[2] + s1[0] * t1[1] * s1[2] + s1[0] * s1[1] * t1[2]
}

fn prim_nuclear_gto(
    a: f64,
    ax: [f64; 3],
    la: [usize; 3],
    b: f64,
    bx: [f64; 3],
    lb: [usize; 3],
    c_pos: [f64; 3],
    z_c: f64,
) -> f64 {
    let p = a + b;
    let pc = [
        (a * ax[0] + b * bx[0]) / p - c_pos[0],
        (a * ax[1] + b * bx[1]) / p - c_pos[1],
        (a * ax[2] + b * bx[2]) / p - c_pos[2],
    ];
    let t_arg = p * (pc[0] * pc[0] + pc[1] * pc[1] + pc[2] * pc[2]);
    let boys = boys_f_table(t_arg);
    let ex = md_hermite_e(la[0], lb[0], a, b, ax[0], bx[0]);
    let ey = md_hermite_e(la[1], lb[1], a, b, ax[1], bx[1]);
    let ez = md_hermite_e(la[2], lb[2], a, b, ax[2], bx[2]);
    let tx = la[0] + lb[0];
    let ty = la[1] + lb[1];
    let tz = la[2] + lb[2];
    let mut sum = 0.0;
    for t in 0..=tx {
        for u in 0..=ty {
            for v in 0..=tz {
                let prod = ex[t] * ey[u] * ez[v];
                if prod != 0.0 {
                    sum += prod * md_hermite_r(0, t, u, v, p, pc, &boys);
                }
            }
        }
    }
    -z_c * (2.0 * PI / p) * sum
}

#[allow(clippy::too_many_arguments)]
fn prim_eri_gto(
    a: f64,
    ax: [f64; 3],
    la: [usize; 3],
    b: f64,
    bx: [f64; 3],
    lb: [usize; 3],
    c: f64,
    cx: [f64; 3],
    lc: [usize; 3],
    d: f64,
    dx: [f64; 3],
    ld: [usize; 3],
) -> f64 {
    let p = a + b;
    let q = c + d;
    let alpha_pq = p * q / (p + q);
    let pq = [
        (a * ax[0] + b * bx[0]) / p - (c * cx[0] + d * dx[0]) / q,
        (a * ax[1] + b * bx[1]) / p - (c * cx[1] + d * dx[1]) / q,
        (a * ax[2] + b * bx[2]) / p - (c * cx[2] + d * dx[2]) / q,
    ];
    let t_arg = alpha_pq * (pq[0] * pq[0] + pq[1] * pq[1] + pq[2] * pq[2]);
    let boys = boys_f_table(t_arg);

    let ex_ab = md_hermite_e(la[0], lb[0], a, b, ax[0], bx[0]);
    let ey_ab = md_hermite_e(la[1], lb[1], a, b, ax[1], bx[1]);
    let ez_ab = md_hermite_e(la[2], lb[2], a, b, ax[2], bx[2]);
    let ex_cd = md_hermite_e(lc[0], ld[0], c, d, cx[0], dx[0]);
    let ey_cd = md_hermite_e(lc[1], ld[1], c, d, cx[1], dx[1]);
    let ez_cd = md_hermite_e(lc[2], ld[2], c, d, cx[2], dx[2]);

    let tx_ab = la[0] + lb[0];
    let ty_ab = la[1] + lb[1];
    let tz_ab = la[2] + lb[2];
    let tx_cd = lc[0] + ld[0];
    let ty_cd = lc[1] + ld[1];
    let tz_cd = lc[2] + ld[2];

    let mut sum = 0.0;
    for t in 0..=tx_ab {
        for u in 0..=ty_ab {
            for v in 0..=tz_ab {
                let e_ab = ex_ab[t] * ey_ab[u] * ez_ab[v];
                if e_ab == 0.0 {
                    continue;
                }
                for tau in 0..=tx_cd {
                    for nu in 0..=ty_cd {
                        for phi in 0..=tz_cd {
                            let e_cd = ex_cd[tau] * ey_cd[nu] * ez_cd[phi];
                            if e_cd == 0.0 {
                                continue;
                            }
                            let sign = if (tau + nu + phi) % 2 == 0 { 1.0 } else { -1.0 };
                            sum += sign
                                * e_ab
                                * e_cd
                                * md_hermite_r(0, t + tau, u + nu, v + phi, alpha_pq, pq, &boys);
                        }
                    }
                }
            }
        }
    }
    let pref = 2.0 * PI.powf(2.5) / (p * q * (p + q).sqrt());
    pref * sum
}

fn contracted_overlap(bi: &ContractedGto, bj: &ContractedGto) -> f64 {
    let mut sum = 0.0;
    for pi in &bi.prims {
        for pj in &bj.prims {
            sum += pi.coeff
                * pj.coeff
                * pi.norm
                * pj.norm
                * prim_overlap_gto(pi.alpha, bi.center, bi.ang, pj.alpha, bj.center, bj.ang);
        }
    }
    sum
}

fn contracted_kinetic(bi: &ContractedGto, bj: &ContractedGto) -> f64 {
    let mut sum = 0.0;
    for pi in &bi.prims {
        for pj in &bj.prims {
            sum += pi.coeff
                * pj.coeff
                * pi.norm
                * pj.norm
                * prim_kinetic_gto(pi.alpha, bi.center, bi.ang, pj.alpha, bj.center, bj.ang);
        }
    }
    sum
}

fn contracted_nuclear(bi: &ContractedGto, bj: &ContractedGto, nuclei: &[([f64; 3], f64)]) -> f64 {
    let mut sum = 0.0;
    for &(c_pos, z_c) in nuclei {
        for pi in &bi.prims {
            for pj in &bj.prims {
                sum += pi.coeff
                    * pj.coeff
                    * pi.norm
                    * pj.norm
                    * prim_nuclear_gto(
                        pi.alpha, bi.center, bi.ang, pj.alpha, bj.center, bj.ang, c_pos, z_c,
                    );
            }
        }
    }
    sum
}

fn contracted_eri(
    bi: &ContractedGto,
    bj: &ContractedGto,
    bk: &ContractedGto,
    bl: &ContractedGto,
) -> f64 {
    let mut sum = 0.0;
    for pi in &bi.prims {
        let wi = pi.coeff * pi.norm;
        for pj in &bj.prims {
            let wij = wi * pj.coeff * pj.norm;
            for pk in &bk.prims {
                let wijk = wij * pk.coeff * pk.norm;
                for pl in &bl.prims {
                    let w = wijk * pl.coeff * pl.norm;
                    sum += w
                        * prim_eri_gto(
                            pi.alpha, bi.center, bi.ang, pj.alpha, bj.center, bj.ang, pk.alpha,
                            bk.center, bk.ang, pl.alpha, bl.center, bl.ang,
                        );
                }
            }
        }
    }
    sum
}

struct MolRhfResult {
    e_rhf: f64,
    e_nuc: f64,
    n_mo: usize,
    c_mo: Vec<f64>,
    h_mo: Vec<f64>,
    eri_mo: Vec<f64>,
}

fn solve_molecular_rhf(
    basis: &[ContractedGto],
    nuclei: &[([f64; 3], f64)],
    n_occ_pairs: usize,
) -> MolRhfResult {
    let nb = basis.len();
    let mut e_nuc = 0.0;
    for i in 0..nuclei.len() {
        for j in (i + 1)..nuclei.len() {
            let dx = nuclei[i].0[0] - nuclei[j].0[0];
            let dy = nuclei[i].0[1] - nuclei[j].0[1];
            let dz = nuclei[i].0[2] - nuclei[j].0[2];
            let dist = (dx * dx + dy * dy + dz * dz).sqrt();
            e_nuc += nuclei[i].1 * nuclei[j].1 / dist;
        }
    }

    let mut s_mat = vec![0.0; nb * nb];
    let mut h_mat = vec![0.0; nb * nb];
    for i in 0..nb {
        for j in i..nb {
            let sij = contracted_overlap(&basis[i], &basis[j]);
            let hij = contracted_kinetic(&basis[i], &basis[j])
                + contracted_nuclear(&basis[i], &basis[j], nuclei);
            s_mat[i * nb + j] = sij;
            s_mat[j * nb + i] = sij;
            h_mat[i * nb + j] = hij;
            h_mat[j * nb + i] = hij;
        }
    }

    // 8-fold symmetry ERI table
    let mut eri_ao = vec![0.0; nb * nb * nb * nb];
    for i in 0..nb {
        for j in 0..=i {
            let ij = i * (i + 1) / 2 + j;
            for k in 0..nb {
                for l in 0..=k {
                    let kl = k * (k + 1) / 2 + l;
                    if kl > ij {
                        continue;
                    }
                    let val = contracted_eri(&basis[i], &basis[j], &basis[k], &basis[l]);
                    let perms = [
                        (i, j, k, l),
                        (j, i, k, l),
                        (i, j, l, k),
                        (j, i, l, k),
                        (k, l, i, j),
                        (l, k, i, j),
                        (k, l, j, i),
                        (l, k, j, i),
                    ];
                    for (a, b, c, d) in perms {
                        eri_ao[((a * nb + b) * nb + c) * nb + d] = val;
                    }
                }
            }
        }
    }

    let (m0, _, c0) = solve_gen_sym_eigen(nb, &h_mat, &s_mat);
    let mut p_mat = vec![0.0; nb * nb];
    for occ in 0..n_occ_pairs {
        for i in 0..nb {
            for j in 0..nb {
                p_mat[i * nb + j] += 2.0 * c0[i * m0 + occ] * c0[j * m0 + occ];
            }
        }
    }

    let mut c_mo = c0;
    let mut n_mo = m0;
    let mut e_rhf = 0.0;
    let mut prev_e = 0.0;

    for iter in 1..=100 {
        let mut f_mat = h_mat.clone();
        for i in 0..nb {
            for j in 0..nb {
                let mut g = 0.0;
                for k in 0..nb {
                    for l in 0..nb {
                        let j_int = eri_ao[((i * nb + j) * nb + k) * nb + l];
                        let k_int = eri_ao[((i * nb + k) * nb + j) * nb + l];
                        g += p_mat[k * nb + l] * (j_int - 0.5 * k_int);
                    }
                }
                f_mat[i * nb + j] += g;
            }
        }

        let mut e_elec = 0.0;
        for i in 0..nb {
            for j in 0..nb {
                e_elec += 0.5 * p_mat[i * nb + j] * (h_mat[i * nb + j] + f_mat[i * nb + j]);
            }
        }
        e_rhf = e_elec + e_nuc;

        let (m, _, c_new) = solve_gen_sym_eigen(nb, &f_mat, &s_mat);
        n_mo = m;
        c_mo = c_new;
        let mut p_new = vec![0.0; nb * nb];
        for occ in 0..n_occ_pairs {
            for i in 0..nb {
                for j in 0..nb {
                    p_new[i * nb + j] += 2.0 * c_mo[i * n_mo + occ] * c_mo[j * n_mo + occ];
                }
            }
        }

        let mut max_dp = 0.0f64;
        for idx in 0..(nb * nb) {
            max_dp = max_dp.max((p_new[idx] - p_mat[idx]).abs());
            p_mat[idx] = 0.35 * p_mat[idx] + 0.65 * p_new[idx];
        }
        if iter >= 3 && (e_rhf - prev_e).abs() < 1e-11 && max_dp < 1e-9 {
            break;
        }
        prev_e = e_rhf;
    }

    // Transform 1e and 2e integrals to MO basis via 4 quarter-transformations O(n^5)
    let mut h_mo = vec![0.0; n_mo * n_mo];
    for p in 0..n_mo {
        for q in 0..n_mo {
            let mut sum = 0.0;
            for i in 0..nb {
                let cip = c_mo[i * n_mo + p];
                for j in 0..nb {
                    sum += cip * h_mat[i * nb + j] * c_mo[j * n_mo + q];
                }
            }
            h_mo[p * n_mo + q] = sum;
        }
    }

    let mut t1 = vec![0.0; n_mo * nb * nb * nb];
    for p in 0..n_mo {
        for j in 0..nb {
            for k in 0..nb {
                for l in 0..nb {
                    let mut sum = 0.0;
                    for i in 0..nb {
                        sum += c_mo[i * n_mo + p] * eri_ao[((i * nb + j) * nb + k) * nb + l];
                    }
                    t1[((p * nb + j) * nb + k) * nb + l] = sum;
                }
            }
        }
    }
    let mut t2 = vec![0.0; n_mo * n_mo * nb * nb];
    for p in 0..n_mo {
        for q in 0..n_mo {
            for k in 0..nb {
                for l in 0..nb {
                    let mut sum = 0.0;
                    for j in 0..nb {
                        sum += c_mo[j * n_mo + q] * t1[((p * nb + j) * nb + k) * nb + l];
                    }
                    t2[((p * n_mo + q) * nb + k) * nb + l] = sum;
                }
            }
        }
    }
    let mut t3 = vec![0.0; n_mo * n_mo * n_mo * nb];
    for p in 0..n_mo {
        for q in 0..n_mo {
            for r in 0..n_mo {
                for l in 0..nb {
                    let mut sum = 0.0;
                    for k in 0..nb {
                        sum += c_mo[k * n_mo + r] * t2[((p * n_mo + q) * nb + k) * nb + l];
                    }
                    t3[((p * n_mo + q) * n_mo + r) * nb + l] = sum;
                }
            }
        }
    }
    let mut eri_mo = vec![0.0; n_mo * n_mo * n_mo * n_mo];
    for p in 0..n_mo {
        for q in 0..n_mo {
            for r in 0..n_mo {
                for s in 0..n_mo {
                    let mut sum = 0.0;
                    for l in 0..nb {
                        sum += c_mo[l * n_mo + s] * t3[((p * n_mo + q) * n_mo + r) * nb + l];
                    }
                    eri_mo[((p * n_mo + q) * n_mo + r) * n_mo + s] = sum;
                }
            }
        }
    }

    MolRhfResult {
        e_rhf,
        e_nuc,
        n_mo,
        c_mo,
        h_mo,
        eri_mo,
    }
}

fn generate_bitmasks(n_orb: usize, n_elec: usize) -> Vec<u32> {
    let mut res = Vec::new();
    let max_mask = 1u32 << n_orb;
    for m in 0..max_mask {
        if m.count_ones() as usize == n_elec {
            res.push(m);
        }
    }
    res
}

fn excitation_sign_single(mask: u32, from_orb: usize, to_orb: usize) -> f64 {
    let (lo, hi) = if from_orb < to_orb {
        (from_orb, to_orb)
    } else {
        (to_orb, from_orb)
    };
    let between_mask = ((1u32 << hi) - 1) ^ ((1u32 << (lo + 1)) - 1);
    let swaps = (mask & between_mask).count_ones();
    if swaps % 2 == 0 { 1.0 } else { -1.0 }
}

fn excitation_sign_double_same(mask: u32, m1: usize, m2: usize, p1: usize, p2: usize) -> f64 {
    let mut cur = mask;
    let pos1 = (cur & ((1u32 << m1) - 1)).count_ones();
    cur ^= 1u32 << m1;
    let pos2 = (cur & ((1u32 << m2) - 1)).count_ones();
    cur ^= 1u32 << m2;
    let q2 = (cur & ((1u32 << p2) - 1)).count_ones();
    cur ^= 1u32 << p2;
    let q1 = (cur & ((1u32 << p1) - 1)).count_ones();
    if (pos1 + pos2 + q2 + q1) % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

fn extract_two_bits(diff_mask: u32) -> (usize, usize) {
    let first = diff_mask.trailing_zeros() as usize;
    let rest = diff_mask ^ (1u32 << first);
    let second = rest.trailing_zeros() as usize;
    (first, second)
}

/// Exact Complete Active Space Configuration Interaction (CAS-CI) ground-state energy via Slater-Condon rules.
fn solve_cas_ci(
    rhf: &MolRhfResult,
    frozen_mos: &[usize],
    active_mos: &[usize],
    n_act_alpha: usize,
    n_act_beta: usize,
) -> f64 {
    let n_mo = rhf.n_mo;
    let n_act = active_mos.len();
    let eri = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        rhf.eri_mo[((p * n_mo + q) * n_mo + r) * n_mo + s]
    };

    // Fold frozen core into E_core and effective active 1-electron Hamiltonian
    let mut e_core = rhf.e_nuc;
    for &f in frozen_mos {
        e_core += 2.0 * rhf.h_mo[f * n_mo + f];
        for &g in frozen_mos {
            e_core += 2.0 * eri(f, f, g, g) - eri(f, g, g, f);
        }
    }

    let mut h_eff = vec![0.0; n_act * n_act];
    for (pa, &p) in active_mos.iter().enumerate() {
        for (qa, &q) in active_mos.iter().enumerate() {
            let mut val = rhf.h_mo[p * n_mo + q];
            for &f in frozen_mos {
                val += 2.0 * eri(p, q, f, f) - eri(p, f, f, q);
            }
            h_eff[pa * n_act + qa] = val;
        }
    }

    let mut eri_act = vec![0.0; n_act * n_act * n_act * n_act];
    for (pa, &p) in active_mos.iter().enumerate() {
        for (qa, &q) in active_mos.iter().enumerate() {
            for (ra, &r) in active_mos.iter().enumerate() {
                for (sa, &s) in active_mos.iter().enumerate() {
                    eri_act[((pa * n_act + qa) * n_act + ra) * n_act + sa] = eri(p, q, r, s);
                }
            }
        }
    }
    let e_a = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        eri_act[((p * n_act + q) * n_act + r) * n_act + s]
    };

    let a_masks = generate_bitmasks(n_act, n_act_alpha);
    let b_masks = generate_bitmasks(n_act, n_act_beta);
    let mut dets: Vec<(u32, u32)> = Vec::with_capacity(a_masks.len() * b_masks.len());
    for &am in &a_masks {
        for &bm in &b_masks {
            dets.push((am, bm));
        }
    }
    let nd = dets.len();
    let mut h_ci = vec![0.0; nd * nd];

    for i in 0..nd {
        let (ai, bi) = dets[i];
        // Diagonal element
        let mut diag = e_core;
        for p in 0..n_act {
            if (ai & (1u32 << p)) != 0 {
                diag += h_eff[p * n_act + p];
            }
            if (bi & (1u32 << p)) != 0 {
                diag += h_eff[p * n_act + p];
            }
        }
        for p in 0..n_act {
            for q in (p + 1)..n_act {
                if (ai & (1u32 << p)) != 0 && (ai & (1u32 << q)) != 0 {
                    diag += e_a(p, p, q, q) - e_a(p, q, q, p);
                }
                if (bi & (1u32 << p)) != 0 && (bi & (1u32 << q)) != 0 {
                    diag += e_a(p, p, q, q) - e_a(p, q, q, p);
                }
            }
            if (ai & (1u32 << p)) != 0 {
                for q in 0..n_act {
                    if (bi & (1u32 << q)) != 0 {
                        diag += e_a(p, p, q, q);
                    }
                }
            }
        }
        h_ci[i * nd + i] = diag;

        // Off-diagonal elements
        for j in (i + 1)..nd {
            let (aj, bj) = dets[j];
            let da = (ai ^ aj).count_ones() / 2;
            let db = (bi ^ bj).count_ones() / 2;
            let diff = da + db;
            if diff > 2 {
                continue;
            }
            let val = if diff == 1 {
                if da == 1 {
                    let m = (ai & !aj).trailing_zeros() as usize;
                    let p = (aj & !ai).trailing_zeros() as usize;
                    let sgn = excitation_sign_single(ai, m, p);
                    let mut me = h_eff[m * n_act + p];
                    for k in 0..n_act {
                        if k != m && (ai & (1u32 << k)) != 0 {
                            me += e_a(m, p, k, k) - e_a(m, k, k, p);
                        }
                        if (bi & (1u32 << k)) != 0 {
                            me += e_a(m, p, k, k);
                        }
                    }
                    sgn * me
                } else {
                    let m = (bi & !bj).trailing_zeros() as usize;
                    let p = (bj & !bi).trailing_zeros() as usize;
                    let sgn = excitation_sign_single(bi, m, p);
                    let mut me = h_eff[m * n_act + p];
                    for k in 0..n_act {
                        if k != m && (bi & (1u32 << k)) != 0 {
                            me += e_a(m, p, k, k) - e_a(m, k, k, p);
                        }
                        if (ai & (1u32 << k)) != 0 {
                            me += e_a(m, p, k, k);
                        }
                    }
                    sgn * me
                }
            } else if da == 1 && db == 1 {
                let ma = (ai & !aj).trailing_zeros() as usize;
                let pa = (aj & !ai).trailing_zeros() as usize;
                let mb = (bi & !bj).trailing_zeros() as usize;
                let pb = (bj & !bi).trailing_zeros() as usize;
                let sgn = excitation_sign_single(ai, ma, pa) * excitation_sign_single(bi, mb, pb);
                sgn * e_a(ma, pa, mb, pb)
            } else if da == 2 {
                let (m1, m2) = extract_two_bits(ai & !aj);
                let (p1, p2) = extract_two_bits(aj & !ai);
                let sgn = excitation_sign_double_same(ai, m1, m2, p1, p2);
                sgn * (e_a(m1, p1, m2, p2) - e_a(m1, p2, m2, p1))
            } else {
                let (m1, m2) = extract_two_bits(bi & !bj);
                let (p1, p2) = extract_two_bits(bj & !bi);
                let sgn = excitation_sign_double_same(bi, m1, m2, p1, p2);
                sgn * (e_a(m1, p1, m2, p2) - e_a(m1, p2, m2, p1))
            };
            h_ci[i * nd + j] = val;
            h_ci[j * nd + i] = val;
        }
    }

    let (evals, _) = jacobi_symmetric_eigen(nd, &h_ci);
    evals[0]
}

fn eval_h2_energies(r_a0: f64, mode: RunMode) -> (f64, f64, f64) {
    let a = [0.0, 0.0, -0.5 * r_a0];
    let b = [0.0, 0.0, 0.5 * r_a0];
    let mut basis = vec![
        make_sto3g_1s(a, 1.24),
        make_single_gto(a, [0, 0, 0], 0.12),
        make_sto3g_1s(b, 1.24),
        make_single_gto(b, [0, 0, 0], 0.12),
    ];
    if mode == RunMode::Full {
        basis.push(make_single_gto(a, [0, 0, 1], 0.80));
        basis.push(make_single_gto(b, [0, 0, 1], 0.80));
    }
    let nuclei = [(a, 1.0), (b, 1.0)];
    let rhf = solve_molecular_rhf(&basis, &nuclei, 1);
    let act: Vec<usize> = (0..rhf.n_mo).collect();
    let e_singlet = solve_cas_ci(&rhf, &[], &act, 1, 1);
    let e_triplet = solve_cas_ci(&rhf, &[], &act, 2, 0);
    (rhf.e_rhf, e_singlet, e_triplet)
}

fn eval_lih_energy(r_a0: f64) -> (f64, f64) {
    let c_li = [0.0, 0.0, 0.0];
    let c_h = [0.0, 0.0, r_a0];
    let basis = vec![
        make_sto3g_1s(c_li, 2.69),
        make_sto3g_2s(c_li, 0.80),
        make_sto3g_2p(c_li, 0.80, 0),
        make_sto3g_2p(c_li, 0.80, 1),
        make_sto3g_2p(c_li, 0.80, 2),
        make_sto3g_1s(c_h, 1.24),
    ];
    let nuclei = [(c_li, 3.0), (c_h, 1.0)];
    let rhf = solve_molecular_rhf(&basis, &nuclei, 2);
    // Freeze Li 1s core (MO 0); activate valence sigma/pi MOs (1..n_mo)
    let act: Vec<usize> = (1..rhf.n_mo).collect();
    let e_cas = solve_cas_ci(&rhf, &[0], &act, 1, 1);
    (rhf.e_rhf, e_cas)
}

fn eval_h2o_sym_energy(r_oh_a0: f64) -> (f64, f64) {
    let half_angle = (104.5 * PI / 180.0) * 0.5;
    let c_o = [0.0, 0.0, 0.0];
    let c_h1 = [r_oh_a0 * half_angle.sin(), 0.0, r_oh_a0 * half_angle.cos()];
    let c_h2 = [-r_oh_a0 * half_angle.sin(), 0.0, r_oh_a0 * half_angle.cos()];
    // Basis indices: 0: O 1s, 1: O 2s, 2: O 2px, 3: O 2py (out-of-plane), 4: O 2pz, 5: H1 1s, 6: H2 1s
    let basis = vec![
        make_sto3g_1s(c_o, 7.66),
        make_sto3g_2s(c_o, 2.25),
        make_sto3g_2p(c_o, 2.25, 0),
        make_sto3g_2p(c_o, 2.25, 1),
        make_sto3g_2p(c_o, 2.25, 2),
        make_sto3g_1s(c_h1, 1.24),
        make_sto3g_1s(c_h2, 1.24),
    ];
    let nuclei = [(c_o, 8.0), (c_h1, 1.0), (c_h2, 1.0)];
    let rhf = solve_molecular_rhf(&basis, &nuclei, 5);

    // Identify out-of-plane O 2py lone-pair MO robustly by its AO coefficient on basis index 3
    let n_mo = rhf.n_mo;
    let mut py_mo = 3usize;
    let mut max_py = -1.0f64;
    for mo in 0..n_mo {
        let c_py = rhf.c_mo[3 * n_mo + mo].abs();
        if c_py > max_py {
            max_py = c_py;
            py_mo = mo;
        }
    }
    // Freeze O 1s (MO 0), O 2s lone pair (lowest non-0, non-py MO), and O 2py lone pair
    let mut in_plane: Vec<usize> = (1..n_mo).filter(|&mo| mo != py_mo).collect();
    let s2_mo = in_plane.remove(0);
    let frozen = [0usize, s2_mo, py_mo];
    let e_cas = solve_cas_ci(&rhf, &frozen, &in_plane, 2, 2);
    (rhf.e_rhf, e_cas)
}

fn golden_section_min<F: Fn(f64) -> f64>(f: F, mut a: f64, mut b: f64, steps: usize) -> (f64, f64) {
    let phi = 0.5 * (5.0f64.sqrt() - 1.0);
    let mut c = b - phi * (b - a);
    let mut d = a + phi * (b - a);
    let mut fc = f(c);
    let mut fd = f(d);
    for _ in 0..steps {
        if fc < fd {
            b = d;
            d = c;
            fd = fc;
            c = b - phi * (b - a);
            fc = f(c);
        } else {
            a = c;
            c = d;
            fc = fd;
            d = a + phi * (b - a);
            fd = f(d);
        }
    }
    if fc < fd { (c, fc) } else { (d, fd) }
}

struct MorseFit {
    r_eq_a0: f64,
    r_eq_angstrom: f64,
    e_min_ha: f64,
    e_dissoc_ha: f64,
    d_e_ha: f64,
    d_e_ev: f64,
    morse_a_inv_a0: f64,
    k_harmonic_ha_a0_m2: f64,
    morse_r2: f64,
    morse_rms_ha: f64,
}

fn fit_morse_curve(pts: &[(f64, f64)], r_eq: f64, e_min: f64, e_dissoc: f64) -> MorseFit {
    let d_e = (e_dissoc - e_min).max(1e-6);
    let fit_pts: Vec<(f64, f64)> = pts
        .iter()
        .copied()
        .filter(|&(r, _)| r >= 0.72 * r_eq)
        .collect();

    let sse_fn = |a: f64| -> f64 {
        let mut s = 0.0;
        for &(r, e) in &fit_pts {
            let u = 1.0 - (-a * (r - r_eq)).exp();
            let pred = e_min + d_e * u * u;
            let diff = pred - e;
            s += diff * diff;
        }
        s
    };

    let (best_a, best_sse) = golden_section_min(sse_fn, 0.25, 3.5, 48);
    let mean_e = fit_pts.iter().map(|&(_, e)| e).sum::<f64>() / (fit_pts.len() as f64);
    let sst: f64 = fit_pts.iter().map(|&(_, e)| (e - mean_e).powi(2)).sum();
    let r2 = if sst > 1e-16 { 1.0 - best_sse / sst } else { 1.0 };
    let rms = (best_sse / (fit_pts.len() as f64)).sqrt();

    MorseFit {
        r_eq_a0: r_eq,
        r_eq_angstrom: r_eq * A0_ANGSTROM,
        e_min_ha: e_min,
        e_dissoc_ha: e_dissoc,
        d_e_ha: d_e,
        d_e_ev: d_e * HARTREE_EV,
        morse_a_inv_a0: best_a,
        k_harmonic_ha_a0_m2: 2.0 * d_e * best_a * best_a,
        morse_r2: r2,
        morse_rms_ha: rms,
    }
}

struct CurvePoint {
    r_a0: f64,
    e_rhf_ha: f64,
    e_ci_ha: f64,
    e_triplet_ha: Option<f64>,
}

struct MoleculeAudit {
    name: &'static str,
    method: &'static str,
    exp_r_eq_angstrom: f64,
    exp_d_e_ev: f64,
    morse: MorseFit,
    curve: Vec<CurvePoint>,
}

struct Part2CovalentResult {
    gto_ss_eri_analytic_err: f64,
    h2o_rotational_invariance_err: f64,
    h2: MoleculeAudit,
    h2_triplet_strictly_repulsive: bool,
    h2_triplet_min_above_dissoc_ha: f64,
    lih: MoleculeAudit,
    h2o_sym: MoleculeAudit,
}

fn run_part2_covalent(mode: RunMode) -> Part2CovalentResult {
    // Self-test 1: exact s-s ERI for normalized alpha=1.25 Gaussian equals 2 sqrt(alpha / pi)
    let alpha_test = 1.25;
    let g_test = make_single_gto([0.0, 0.0, 0.0], [0, 0, 0], alpha_test);
    let eri_num = contracted_eri(&g_test, &g_test, &g_test, &g_test);
    let eri_exact = 2.0 * (alpha_test / PI).sqrt();
    let gto_ss_eri_analytic_err = (eri_num - eri_exact).abs();

    // Self-test 2: 3D rotational invariance of H_2O RHF energy
    let (e_h2o_ref, _) = eval_h2o_sym_energy(1.85);
    let theta_rot = 0.73f64;
    let phi_rot = 1.19f64;
    let rot_pt = |p: [f64; 3]| -> [f64; 3] {
        let (ct, st) = (theta_rot.cos(), theta_rot.sin());
        let (cp, sp) = (phi_rot.cos(), phi_rot.sin());
        let x1 = ct * p[0] - st * p[1];
        let y1 = st * p[0] + ct * p[1];
        let z1 = p[2];
        [cp * x1 + sp * z1, y1, -sp * x1 + cp * z1]
    };
    let half_ang = (104.5 * PI / 180.0) * 0.5;
    let r_test = 1.85;
    let c_o = rot_pt([0.0, 0.0, 0.0]);
    let c_h1 = rot_pt([r_test * half_ang.sin(), 0.0, r_test * half_ang.cos()]);
    let c_h2 = rot_pt([-r_test * half_ang.sin(), 0.0, r_test * half_ang.cos()]);
    let basis_rot = vec![
        make_sto3g_1s(c_o, 7.66),
        make_sto3g_2s(c_o, 2.25),
        make_sto3g_2p(c_o, 2.25, 0),
        make_sto3g_2p(c_o, 2.25, 1),
        make_sto3g_2p(c_o, 2.25, 2),
        make_sto3g_1s(c_h1, 1.24),
        make_sto3g_1s(c_h2, 1.24),
    ];
    let rhf_rot = solve_molecular_rhf(&basis_rot, &[(c_o, 8.0), (c_h1, 1.0), (c_h2, 1.0)], 5);
    let h2o_rotational_invariance_err = (rhf_rot.e_rhf - e_h2o_ref).abs();

    // Launch all 3 molecules concurrently on dedicated threads
    let h_h2 = thread::spawn(move || {
        let rs: Vec<f64> = match mode {
            RunMode::Smoke => vec![0.8, 1.0, 1.2, 1.4, 1.6, 1.9, 2.3, 2.8, 3.6, 4.8, 6.5],
            RunMode::Full => vec![
                0.7, 0.9, 1.05, 1.2, 1.32, 1.4, 1.48, 1.6, 1.8, 2.0, 2.3, 2.7, 3.2, 4.0, 5.0, 6.5,
            ],
        };
        let mut curve = Vec::with_capacity(rs.len());
        for &r in &rs {
            let (e_rhf, e_s, e_t) = eval_h2_energies(r, mode);
            curve.push(CurvePoint {
                r_a0: r,
                e_rhf_ha: e_rhf,
                e_ci_ha: e_s,
                e_triplet_ha: Some(e_t),
            });
        }
        let (r_eq, e_min) = golden_section_min(|r| eval_h2_energies(r, mode).1, 1.0, 1.9, 18);
        let (_, e_dissoc, _) = eval_h2_energies(14.0, mode);
        let pts: Vec<(f64, f64)> = curve.iter().map(|c| (c.r_a0, c.e_ci_ha)).collect();
        let morse = fit_morse_curve(&pts, r_eq, e_min, e_dissoc);

        let mut min_trip_gap = f64::INFINITY;
        let mut trip_monotone = true;
        for i in 0..curve.len() {
            let et = curve[i].e_triplet_ha.unwrap();
            min_trip_gap = min_trip_gap.min(et - e_dissoc);
            if i > 0 && et >= curve[i - 1].e_triplet_ha.unwrap() {
                trip_monotone = false;
            }
        }
        let trip_repulsive = trip_monotone && min_trip_gap > 0.0;
        let audit = MoleculeAudit {
            name: "H2",
            method: if mode == RunMode::Full {
                "Split-valence + p_z Gaussian Full-CI"
            } else {
                "Split-valence Gaussian Full-CI"
            },
            exp_r_eq_angstrom: 0.7414,
            exp_d_e_ev: 4.7476,
            morse,
            curve,
        };
        (audit, trip_repulsive, min_trip_gap)
    });

    let h_lih = thread::spawn(move || {
        let rs: Vec<f64> = match mode {
            RunMode::Smoke => vec![1.8, 2.2, 2.6, 2.9, 3.2, 3.6, 4.2, 5.0, 6.2, 8.0],
            RunMode::Full => vec![
                1.7, 2.0, 2.3, 2.6, 2.8, 2.95, 3.1, 3.3, 3.6, 4.0, 4.5, 5.2, 6.2, 7.5, 9.5,
            ],
        };
        let mut curve = Vec::with_capacity(rs.len());
        for &r in &rs {
            let (e_rhf, e_ci) = eval_lih_energy(r);
            curve.push(CurvePoint {
                r_a0: r,
                e_rhf_ha: e_rhf,
                e_ci_ha: e_ci,
                e_triplet_ha: None,
            });
        }
        let (r_eq, e_min) = golden_section_min(|r| eval_lih_energy(r).1, 2.4, 3.6, 16);
        let (_, e_dissoc) = eval_lih_energy(14.0);
        let pts: Vec<(f64, f64)> = curve.iter().map(|c| (c.r_a0, c.e_ci_ha)).collect();
        let morse = fit_morse_curve(&pts, r_eq, e_min, e_dissoc);
        MoleculeAudit {
            name: "LiH",
            method: "STO-3G frozen-core valence CAS(2,5)",
            exp_r_eq_angstrom: 1.5957,
            exp_d_e_ev: 2.5154,
            morse,
            curve,
        }
    });

    let h_h2o = thread::spawn(move || {
        let rs: Vec<f64> = match mode {
            RunMode::Smoke => vec![1.3, 1.55, 1.75, 1.9, 2.1, 2.4, 2.8, 3.4, 4.2, 5.5],
            RunMode::Full => vec![
                1.25, 1.45, 1.65, 1.78, 1.88, 2.0, 2.15, 2.35, 2.65, 3.0, 3.5, 4.2, 5.0, 6.2,
            ],
        };
        let mut curve = Vec::with_capacity(rs.len());
        for &r in &rs {
            let (e_rhf, e_ci) = eval_h2o_sym_energy(r);
            curve.push(CurvePoint {
                r_a0: r,
                e_rhf_ha: e_rhf,
                e_ci_ha: e_ci,
                e_triplet_ha: None,
            });
        }
        let (r_eq, e_min) = golden_section_min(|r| eval_h2o_sym_energy(r).1, 1.55, 2.25, 15);
        let (_, e_dissoc) = eval_h2o_sym_energy(10.0);
        let pts: Vec<(f64, f64)> = curve.iter().map(|c| (c.r_a0, c.e_ci_ha)).collect();
        let morse = fit_morse_curve(&pts, r_eq, e_min, e_dissoc);
        MoleculeAudit {
            name: "H2O_symmetric",
            method: "STO-3G frozen-core/lone-pair in-plane CAS(4,4)",
            exp_r_eq_angstrom: 0.9578,
            exp_d_e_ev: 9.512,
            morse,
            curve,
        }
    });

    let (h2, h2_triplet_strictly_repulsive, h2_triplet_min_above_dissoc_ha) =
        h_h2.join().expect("H2 thread panicked");
    let lih = h_lih.join().expect("LiH thread panicked");
    let h2o_sym = h_h2o.join().expect("H2O thread panicked");

    Part2CovalentResult {
        gto_ss_eri_analytic_err,
        h2o_rotational_invariance_err,
        h2,
        h2_triplet_strictly_repulsive,
        h2_triplet_min_above_dissoc_ha,
        lih,
        h2o_sym,
    }
}

// =================================================================================================
// PART 3: 3D {4,3,4} ATTRACTIVE-HUBBARD BCS SELF-CONSISTENT GAP SOLVER
// =================================================================================================

struct CubicWedge {
    n_k_total: f64,
    xi: Vec<f64>,
    weight: Vec<f64>,
}

fn build_cubic_3d_wedge(l_grid: usize) -> CubicWedge {
    assert!(l_grid % 2 == 0 && l_grid >= 4);
    let m = l_grid / 2;
    let mut cos_vals = Vec::with_capacity(m);
    for i in 0..m {
        let k = (2 * i + 1) as f64 * PI / (l_grid as f64);
        cos_vals.push(k.cos());
    }
    let mut xi = Vec::new();
    let mut weight = Vec::new();
    for i in 0..m {
        for j in i..m {
            for l in j..m {
                let mult = if i == j && j == l {
                    8.0
                } else if i == j || j == l {
                    24.0
                } else {
                    48.0
                };
                xi.push(-2.0 * (cos_vals[i] + cos_vals[j] + cos_vals[l]));
                weight.push(mult);
            }
        }
    }
    let n_k_total = (l_grid * l_grid * l_grid) as f64;
    CubicWedge {
        n_k_total,
        xi,
        weight,
    }
}

fn bcs_kernel_t(wedge: &CubicWedge, delta: f64, temp: f64) -> f64 {
    let mut sum = 0.0;
    if temp <= 1e-12 {
        for (&xi, &w) in wedge.xi.iter().zip(wedge.weight.iter()) {
            let ek = (xi * xi + delta * delta).sqrt();
            sum += w / (2.0 * ek);
        }
    } else {
        let inv_2t = 0.5 / temp;
        for (&xi, &w) in wedge.xi.iter().zip(wedge.weight.iter()) {
            let ek = (xi * xi + delta * delta).sqrt();
            if ek < 1e-12 {
                sum += w * 0.25 / temp;
            } else {
                sum += w * (ek * inv_2t).tanh() / (2.0 * ek);
            }
        }
    }
    sum / wedge.n_k_total
}

fn solve_bcs_gap(wedge: &CubicWedge, u_attr: f64, temp: f64) -> f64 {
    if u_attr <= 0.0 {
        return 0.0;
    }
    if temp > 1e-12 {
        let lin = u_attr * bcs_kernel_t(wedge, 0.0, temp);
        if lin <= 1.0 + 1e-11 {
            return 0.0;
        }
    } else {
        let lin = u_attr * bcs_kernel_t(wedge, 1e-13, 0.0);
        if lin <= 1.0 + 1e-11 {
            return 0.0;
        }
    }
    let mut lo = 1e-13;
    let mut hi = u_attr.max(1.0);
    while u_attr * bcs_kernel_t(wedge, hi, temp) > 1.0 {
        hi *= 2.0;
    }
    for _ in 0..76 {
        let mid = 0.5 * (lo + hi);
        if u_attr * bcs_kernel_t(wedge, mid, temp) > 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn solve_bcs_tc(wedge: &CubicWedge, u_attr: f64) -> f64 {
    if u_attr <= 0.0 {
        return 0.0;
    }
    let mut lo = 1e-10;
    let mut hi = u_attr.max(1.0);
    while u_attr * bcs_kernel_t(wedge, 0.0, hi) > 1.0 {
        hi *= 2.0;
    }
    for _ in 0..76 {
        let mid = 0.5 * (lo + hi);
        if u_attr * bcs_kernel_t(wedge, 0.0, mid) > 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Directly evaluate the BCS gap-equation spectral denominator `1 - V * K(Delta, T)` across a
/// 64-point log-spaced grid `Delta in [1e-12, 20.0]` for repulsive coupling `V = u_rep_negative < 0`.
/// Because `K(Delta, T) > 0` everywhere on the 3D `{4,3,4}` Brillouin zone, `1 - V * K(Delta, T) > 1`
/// strictly, ruling out any positive root `Delta > 0` without artificial clamping.
fn bcs_repulsive_spectral_min_denom(wedge: &CubicWedge, u_rep_negative: f64, temp: f64) -> f64 {
    assert!(u_rep_negative < 0.0, "repulsive control requires V < 0");
    let mut min_denom = f64::INFINITY;
    for k in 0..64 {
        let t_frac = (k as f64) / 63.0;
        let delta = 1e-12_f64 * (2.0e13_f64).powf(t_frac);
        let k_val = bcs_kernel_t(wedge, delta, temp);
        assert!(
            k_val > 0.0 && k_val.is_finite(),
            "BCS kernel must be strictly positive and finite"
        );
        let denom = 1.0 - u_rep_negative * k_val;
        if denom < min_denom {
            min_denom = denom;
        }
    }
    min_denom
}

fn run_bcs_repulsive_control(wedge: &CubicWedge, u_rep_negative: f64, temp: f64) -> f64 {
    let min_denom = bcs_repulsive_spectral_min_denom(wedge, u_rep_negative, temp);
    assert!(
        min_denom > 1.0,
        "repulsive BCS spectral condition 1 - V*K(Delta) > 1 violated: min={min_denom}"
    );
    0.0
}

struct BcsCouplingPoint {
    u_over_t: f64,
    delta_0: f64,
    t_c: f64,
    two_delta_over_tc: f64,
    rel_err_vs_universal_3528: f64,
    gap_residual: f64,
    max_bogoliubov_norm_err: f64,
    min_quasiparticle_ek: f64,
}

struct BcsTempPoint {
    t_over_tc: f64,
    temp: f64,
    delta_t: f64,
    delta_over_delta0: f64,
}

struct Part3BcsResult {
    l_grid: usize,
    wedge_points: usize,
    wedge_vs_full_bz_err: f64,
    coupling_sweep: Vec<BcsCouplingPoint>,
    temp_sweep_u: f64,
    temp_sweep_tc: f64,
    temp_sweep_delta0: f64,
    temp_sweep: Vec<BcsTempPoint>,
    repulsive_u_minus2_delta: f64,
    repulsive_u_minus2_min_denom: f64,
    repulsive_u_minus3_5_delta: f64,
    repulsive_u_minus3_5_min_denom: f64,
}

fn run_part3_bcs(mode: RunMode) -> Part3BcsResult {
    // Self-test: compare L=8 irreducible wedge sum vs full 8^3 BZ sum
    let w8 = build_cubic_3d_wedge(8);
    let k_wedge = bcs_kernel_t(&w8, 0.25, 0.10);
    let mut k_full = 0.0;
    for ix in 0..8 {
        let kx = -PI + (2 * ix + 1) as f64 * PI / 8.0;
        for iy in 0..8 {
            let ky = -PI + (2 * iy + 1) as f64 * PI / 8.0;
            for iz in 0..8 {
                let kz = -PI + (2 * iz + 1) as f64 * PI / 8.0;
                let xi = -2.0 * (kx.cos() + ky.cos() + kz.cos());
                let ek = (xi * xi + 0.25 * 0.25).sqrt();
                k_full += (ek / 0.20).tanh() / (2.0 * ek);
            }
        }
    }
    k_full /= 512.0;
    let wedge_vs_full_bz_err = (k_wedge - k_full).abs();

    let l_grid = match mode {
        RunMode::Smoke => 48usize,
        RunMode::Full => 96usize,
    };
    let wedge = build_cubic_3d_wedge(l_grid);

    let us: Vec<f64> = vec![1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0];
    let mut coupling_sweep = Vec::with_capacity(us.len());
    for &u in &us {
        let d0 = solve_bcs_gap(&wedge, u, 0.0);
        let tc = solve_bcs_tc(&wedge, u);
        let ratio = 2.0 * d0 / tc;
        let rel_err = (ratio - BCS_UNIVERSAL_RATIO).abs() / BCS_UNIVERSAL_RATIO;
        let resid = (u * bcs_kernel_t(&wedge, d0, 0.0) - 1.0).abs();

        let mut max_norm_err = 0.0f64;
        let mut min_ek = f64::INFINITY;
        for &xi in &wedge.xi {
            let ek = (xi * xi + d0 * d0).sqrt();
            let u2 = 0.5 * (1.0 + xi / ek);
            let v2 = 0.5 * (1.0 - xi / ek);
            max_norm_err = max_norm_err.max((u2 + v2 - 1.0).abs());
            min_ek = min_ek.min(ek);
        }

        coupling_sweep.push(BcsCouplingPoint {
            u_over_t: u,
            delta_0: d0,
            t_c: tc,
            two_delta_over_tc: ratio,
            rel_err_vs_universal_3528: rel_err,
            gap_residual: resid,
            max_bogoliubov_norm_err: max_norm_err,
            min_quasiparticle_ek: min_ek,
        });
    }

    let u_temp = 2.0;
    let d0_temp = solve_bcs_gap(&wedge, u_temp, 0.0);
    let tc_temp = solve_bcs_tc(&wedge, u_temp);
    let t_fracs: &[f64] = &[
        0.0, 0.2, 0.4, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99, 1.0, 1.05, 1.15, 1.30,
    ];
    let mut temp_sweep = Vec::with_capacity(t_fracs.len());
    for &frac in t_fracs {
        let temp = frac * tc_temp;
        let dt = solve_bcs_gap(&wedge, u_temp, temp);
        temp_sweep.push(BcsTempPoint {
            t_over_tc: frac,
            temp,
            delta_t: dt,
            delta_over_delta0: clean_zero(dt / d0_temp),
        });
    }

    let rep_m2_min_denom = bcs_repulsive_spectral_min_denom(&wedge, -2.0, 0.05);
    let rep_m2 = run_bcs_repulsive_control(&wedge, -2.0, 0.05);
    let rep_m35_min_denom = bcs_repulsive_spectral_min_denom(&wedge, -3.5, 0.05);
    let rep_m35 = run_bcs_repulsive_control(&wedge, -3.5, 0.05);

    Part3BcsResult {
        l_grid,
        wedge_points: wedge.xi.len(),
        wedge_vs_full_bz_err,
        coupling_sweep,
        temp_sweep_u: u_temp,
        temp_sweep_tc: tc_temp,
        temp_sweep_delta0: d0_temp,
        temp_sweep,
        repulsive_u_minus2_delta: rep_m2,
        repulsive_u_minus2_min_denom: rep_m2_min_denom,
        repulsive_u_minus3_5_delta: rep_m35,
        repulsive_u_minus3_5_min_denom: rep_m35_min_denom,
    }
}

// =================================================================================================
// PART 4: 4D D_4 (D4Q25) VS Z^4 (D4Q9) ISOTROPIC NAVIER-STOKES LATTICE-BOLTZMANN HYDRODYNAMICS
// =================================================================================================

#[derive(Clone, Copy, Default)]
struct KahanSum {
    sum: f64,
    comp: f64,
}

impl KahanSum {
    #[inline]
    fn add(&mut self, val: f64) {
        let y = val - self.comp;
        let t = self.sum + y;
        self.comp = (t - self.sum) - y;
        self.sum = t;
    }

    #[inline]
    fn value(self) -> f64 {
        self.sum
    }
}

struct LbmStencil {
    vecs: Vec<[i32; 4]>,
    weights: Vec<f64>,
    cs2: f64,
}

fn build_d4q25_stencil() -> LbmStencil {
    let mut vecs = Vec::with_capacity(25);
    let mut weights = Vec::with_capacity(25);
    let w1 = 1.0 / 36.0;
    // Exact IEEE-754 binary64 partition of unity: w_0 + 24 * w_1 == 1.0
    let w0 = 1.0 - 24.0 * w1;
    vecs.push([0, 0, 0, 0]);
    weights.push(w0);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for &s1 in &[-1, 1] {
                for &s2 in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[mu] = s1;
                    v[nu] = s2;
                    vecs.push(v);
                    weights.push(w1);
                }
            }
        }
    }
    LbmStencil {
        vecs,
        weights,
        cs2: 1.0 / 3.0,
    }
}

fn build_z4q9_stencil() -> LbmStencil {
    let mut vecs = Vec::with_capacity(9);
    let mut weights = Vec::with_capacity(9);
    let w1 = 1.0 / 12.0;
    // Exact IEEE-754 binary64 partition of unity: w_0 + 8 * w_1 == 1.0
    let w0 = 1.0 - 8.0 * w1;
    vecs.push([0, 0, 0, 0]);
    weights.push(w0);
    for mu in 0..4 {
        for &s in &[-1, 1] {
            let mut v = [0i32; 4];
            v[mu] = s;
            vecs.push(v);
            weights.push(w1);
        }
    }
    LbmStencil {
        vecs,
        weights,
        cs2: 1.0 / 6.0,
    }
}

fn stencil_isotropy_audit(st: &LbmStencil) -> (f64, f64, f64) {
    let mut max_r2 = 0.0f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let mut s = 0.0;
            for (v, &w) in st.vecs.iter().zip(st.weights.iter()) {
                s += w * (v[mu] as f64) * (v[nu] as f64);
            }
            let target = if mu == nu { st.cs2 } else { 0.0 };
            max_r2 = max_r2.max((s - target).abs());
        }
    }

    let mut max_r4 = 0.0f64;
    let cs4 = st.cs2 * st.cs2;
    for mu in 0..4 {
        for nu in 0..4 {
            for rho in 0..4 {
                for sig in 0..4 {
                    let mut s = 0.0;
                    for (v, &w) in st.vecs.iter().zip(st.weights.iter()) {
                        s += w
                            * (v[mu] as f64)
                            * (v[nu] as f64)
                            * (v[rho] as f64)
                            * (v[sig] as f64);
                    }
                    let d = |a: usize, b: usize| if a == b { 1.0 } else { 0.0 };
                    let target = cs4 * (d(mu, nu) * d(rho, sig) + d(mu, rho) * d(nu, sig) + d(mu, sig) * d(nu, rho));
                    max_r4 = max_r4.max((s - target).abs());
                }
            }
        }
    }

    // Directional shear viscosity prefactor M(n, m) = (1 / cs2) sum_q w_q (c_q . n)^2 (c_q . m)^2
    // across 12 orthogonal unit pairs (n, m) in R^4
    let inv_s2 = 1.0 / 2.0f64.sqrt();
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let inv_s6 = 1.0 / 6.0f64.sqrt();
    let pairs: [([f64; 4], [f64; 4]); 12] = [
        ([1.0, 0.0, 0.0, 0.0], [0.0, 1.0, 0.0, 0.0]),
        ([0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]),
        ([0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0]),
        ([1.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 1.0]),
        ([inv_s2, inv_s2, 0.0, 0.0], [inv_s2, -inv_s2, 0.0, 0.0]),
        ([inv_s2, 0.0, inv_s2, 0.0], [inv_s2, 0.0, -inv_s2, 0.0]),
        ([0.0, inv_s2, 0.0, inv_s2], [0.0, inv_s2, 0.0, -inv_s2]),
        ([0.5, 0.5, 0.5, 0.5], [0.5, -0.5, 0.5, -0.5]),
        ([0.5, 0.5, -0.5, -0.5], [0.5, -0.5, -0.5, 0.5]),
        ([inv_s3, inv_s3, inv_s3, 0.0], [inv_s2, -inv_s2, 0.0, 0.0]),
        ([inv_s3, inv_s3, inv_s3, 0.0], [inv_s6, inv_s6, -2.0 * inv_s6, 0.0]),
        ([0.6, 0.8, 0.0, 0.0], [-0.8, 0.6, 0.0, 0.0]),
    ];
    let mut vals = Vec::with_capacity(pairs.len());
    for &(n_hat, m_hat) in &pairs {
        let mut s = 0.0;
        for (v, &w) in st.vecs.iter().zip(st.weights.iter()) {
            let cn = (v[0] as f64) * n_hat[0]
                + (v[1] as f64) * n_hat[1]
                + (v[2] as f64) * n_hat[2]
                + (v[3] as f64) * n_hat[3];
            let cm = (v[0] as f64) * m_hat[0]
                + (v[1] as f64) * m_hat[1]
                + (v[2] as f64) * m_hat[2]
                + (v[3] as f64) * m_hat[3];
            s += w * cn * cn * cm * cm;
        }
        vals.push(s / st.cs2);
    }
    let v_min = vals.iter().copied().fold(f64::INFINITY, f64::min);
    let v_max = vals.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let aniso = if v_max > 1e-15 {
        clean_zero((v_max - v_min) / v_max)
    } else {
        0.0
    };
    (clean_zero(max_r2), clean_zero(max_r4), aniso)
}

#[inline]
fn lbm_feq(rho: f64, u: [f64; 4], c: [i32; 4], w: f64, cs2: f64) -> f64 {
    let cu = (c[0] as f64) * u[0]
        + (c[1] as f64) * u[1]
        + (c[2] as f64) * u[2]
        + (c[3] as f64) * u[3];
    let u2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2] + u[3] * u[3];
    rho * w * (1.0 + cu / cs2 + 0.5 * cu * cu / (cs2 * cs2) - 0.5 * u2 / cs2)
}

#[inline]
fn lbm_fill_feq(st: &LbmStencil, rho: f64, u: [f64; 4], out: &mut [f64]) {
    debug_assert_eq!(st.vecs[0], [0, 0, 0, 0]);
    let q_len = st.vecs.len();
    let mut nonrest = KahanSum::default();
    for q in 1..q_len {
        let val = lbm_feq(rho, u, st.vecs[q], st.weights[q], st.cs2);
        out[q] = val;
        nonrest.add(val);
    }
    // Exact-sum rest-velocity equilibrium normalization (c_0 = 0 preserves momentum and stress)
    out[0] = rho - nonrest.value();
}

struct ShearWaveRun {
    nu_exact: f64,
    nu_measured: f64,
    rel_err: f64,
    max_mass_rel_drift: f64,
    max_momentum_abs_drift: f64,
    amp_t1: f64,
    amp_t2: f64,
    t1: usize,
    t2: usize,
    k_sq: f64,
    k_vec: [f64; 4],
    e_pol: [f64; 4],
}

#[allow(clippy::too_many_arguments)]
fn run_4d_shear_wave(
    st: &LbmStencil,
    dims: [usize; 4],
    tau: f64,
    k_vec: [f64; 4],
    e_pol: [f64; 4],
    u0_amp: f64,
    t1: usize,
    t2: usize,
) -> ShearWaveRun {
    let q_len = st.vecs.len();
    let [l0, l1, l2, l3] = dims;
    let n_sites = l0 * l1 * l2 * l3;
    let site_idx = |x0: usize, x1: usize, x2: usize, x3: usize| -> usize {
        ((x0 * l1 + x1) * l2 + x2) * l3 + x3
    };

    let mut f = vec![0.0; n_sites * q_len];
    let mut f_next = vec![0.0; n_sites * q_len];
    let mut cos_kx = vec![0.0; n_sites];
    let mut feq_buf = vec![0.0; q_len];

    for x0 in 0..l0 {
        for x1 in 0..l1 {
            for x2 in 0..l2 {
                for x3 in 0..l3 {
                    let s = site_idx(x0, x1, x2, x3);
                    let phase = k_vec[0] * (x0 as f64)
                        + k_vec[1] * (x1 as f64)
                        + k_vec[2] * (x2 as f64)
                        + k_vec[3] * (x3 as f64);
                    let c_ph = phase.cos();
                    cos_kx[s] = c_ph;
                    let u = [
                        u0_amp * c_ph * e_pol[0],
                        u0_amp * c_ph * e_pol[1],
                        u0_amp * c_ph * e_pol[2],
                        u0_amp * c_ph * e_pol[3],
                    ];
                    lbm_fill_feq(st, 1.0, u, &mut feq_buf);
                    let base = s * q_len;
                    f[base..(base + q_len)].copy_from_slice(&feq_buf);
                }
            }
        }
    }

    let mut mass0_acc = KahanSum::default();
    let mut mom0_acc = [KahanSum::default(); 4];
    for s in 0..n_sites {
        let base = s * q_len;
        let mut rho_s = 0.0;
        let mut j_s = [0.0; 4];
        for q in 0..q_len {
            let fq = f[base + q];
            rho_s += fq;
            for mu in 0..4 {
                j_s[mu] += fq * (st.vecs[q][mu] as f64);
            }
        }
        mass0_acc.add(rho_s);
        for mu in 0..4 {
            mom0_acc[mu].add(j_s[mu]);
        }
    }
    let mass0 = mass0_acc.value();
    let mom0 = [
        mom0_acc[0].value(),
        mom0_acc[1].value(),
        mom0_acc[2].value(),
        mom0_acc[3].value(),
    ];

    let inv_tau = 1.0 / tau;
    let mut max_mass_drift = 0.0f64;
    let mut max_mom_drift = 0.0f64;
    let mut amp_t1 = 0.0;
    let mut amp_t2 = 0.0;

    for step in 1..=t2 {
        let mut total_mass = KahanSum::default();
        let mut total_mom = [KahanSum::default(); 4];
        let mut proj = KahanSum::default();

        for x0 in 0..l0 {
            for x1 in 0..l1 {
                for x2 in 0..l2 {
                    for x3 in 0..l3 {
                        let s = site_idx(x0, x1, x2, x3);
                        let base = s * q_len;
                        let mut rho = 0.0;
                        let mut j = [0.0; 4];
                        for q in 0..q_len {
                            let fq = f[base + q];
                            rho += fq;
                            j[0] += fq * (st.vecs[q][0] as f64);
                            j[1] += fq * (st.vecs[q][1] as f64);
                            j[2] += fq * (st.vecs[q][2] as f64);
                            j[3] += fq * (st.vecs[q][3] as f64);
                        }
                        total_mass.add(rho);
                        for mu in 0..4 {
                            total_mom[mu].add(j[mu]);
                        }
                        let inv_rho = 1.0 / rho;
                        let u = [j[0] * inv_rho, j[1] * inv_rho, j[2] * inv_rho, j[3] * inv_rho];
                        if step == t1 || step == t2 {
                            let u_pol = u[0] * e_pol[0]
                                + u[1] * e_pol[1]
                                + u[2] * e_pol[2]
                                + u[3] * e_pol[3];
                            proj.add(u_pol * cos_kx[s]);
                        }

                        // Collide with exact-sum equilibrium normalization and stream periodically in 4D
                        lbm_fill_feq(st, rho, u, &mut feq_buf);
                        for q in 0..q_len {
                            let f_post = f[base + q] - (f[base + q] - feq_buf[q]) * inv_tau;
                            let nx0 = ((x0 as i32 + st.vecs[q][0]).rem_euclid(l0 as i32)) as usize;
                            let nx1 = ((x1 as i32 + st.vecs[q][1]).rem_euclid(l1 as i32)) as usize;
                            let nx2 = ((x2 as i32 + st.vecs[q][2]).rem_euclid(l2 as i32)) as usize;
                            let nx3 = ((x3 as i32 + st.vecs[q][3]).rem_euclid(l3 as i32)) as usize;
                            let ns = site_idx(nx0, nx1, nx2, nx3);
                            f_next[ns * q_len + q] = f_post;
                        }
                    }
                }
            }
        }

        let m_drift = (total_mass.value() - mass0).abs() / mass0;
        max_mass_drift = max_mass_drift.max(m_drift);
        for mu in 0..4 {
            max_mom_drift =
                max_mom_drift.max((total_mom[mu].value() - mom0[mu]).abs() / mass0);
        }
        if step == t1 {
            amp_t1 = (2.0 / mass0) * proj.value().abs();
        }
        if step == t2 {
            amp_t2 = (2.0 / mass0) * proj.value().abs();
        }
        std::mem::swap(&mut f, &mut f_next);
    }

    let k2 = k_vec[0] * k_vec[0] + k_vec[1] * k_vec[1] + k_vec[2] * k_vec[2] + k_vec[3] * k_vec[3];
    let nu_exact = st.cs2 * (tau - 0.5);
    let nu_measured = if amp_t1 > 1e-18 && amp_t2 > 1e-18 {
        clean_zero(-(amp_t2 / amp_t1).ln() / (k2 * ((t2 - t1) as f64)))
    } else {
        0.0
    };
    let rel_err = if nu_exact > 1e-15 {
        clean_zero((nu_measured - nu_exact).abs() / nu_exact)
    } else {
        0.0
    };

    ShearWaveRun {
        nu_exact,
        nu_measured,
        rel_err,
        max_mass_rel_drift: clean_zero(max_mass_drift),
        max_momentum_abs_drift: clean_zero(max_mom_drift),
        amp_t1,
        amp_t2,
        t1,
        t2,
        k_sq: k2,
        k_vec,
        e_pol,
    }
}

struct TaylorGreenRun {
    nu_exact: f64,
    nu_measured: f64,
    rel_err: f64,
    max_mass_rel_drift: f64,
    max_momentum_abs_drift: f64,
    ekin_t1: f64,
    ekin_t2: f64,
    t1: usize,
    t2: usize,
    k_sq: f64,
}

fn run_4d_taylor_green(
    st: &LbmStencil,
    dims: [usize; 4],
    tau: f64,
    u0_amp: f64,
    t1: usize,
    t2: usize,
) -> TaylorGreenRun {
    let q_len = st.vecs.len();
    let [l0, l1, l2, l3] = dims;
    let n_sites = l0 * l1 * l2 * l3;
    let site_idx = |x0: usize, x1: usize, x2: usize, x3: usize| -> usize {
        ((x0 * l1 + x1) * l2 + x2) * l3 + x3
    };
    let k = 2.0 * PI / (l0 as f64);

    let mut f = vec![0.0; n_sites * q_len];
    let mut f_next = vec![0.0; n_sites * q_len];
    let mut feq_buf = vec![0.0; q_len];

    for x0 in 0..l0 {
        let kx = k * (x0 as f64);
        for x1 in 0..l1 {
            let ky = k * (x1 as f64);
            let ux = u0_amp * kx.sin() * ky.cos();
            let uy = -u0_amp * kx.cos() * ky.sin();
            let rho =
                1.0 - (u0_amp * u0_amp / (4.0 * st.cs2)) * ((2.0 * kx).cos() + (2.0 * ky).cos());
            let u = [ux, uy, 0.0, 0.0];
            lbm_fill_feq(st, rho, u, &mut feq_buf);
            for x2 in 0..l2 {
                for x3 in 0..l3 {
                    let s = site_idx(x0, x1, x2, x3);
                    let base = s * q_len;
                    f[base..(base + q_len)].copy_from_slice(&feq_buf);
                }
            }
        }
    }

    let mut mass0_acc = KahanSum::default();
    let mut mom0_acc = [KahanSum::default(); 4];
    for s in 0..n_sites {
        let base = s * q_len;
        let mut rho_s = 0.0;
        let mut j_s = [0.0; 4];
        for q in 0..q_len {
            let fq = f[base + q];
            rho_s += fq;
            for mu in 0..4 {
                j_s[mu] += fq * (st.vecs[q][mu] as f64);
            }
        }
        mass0_acc.add(rho_s);
        for mu in 0..4 {
            mom0_acc[mu].add(j_s[mu]);
        }
    }
    let mass0 = mass0_acc.value();
    let mom0 = [
        mom0_acc[0].value(),
        mom0_acc[1].value(),
        mom0_acc[2].value(),
        mom0_acc[3].value(),
    ];

    let inv_tau = 1.0 / tau;
    let mut max_mass_drift = 0.0f64;
    let mut max_mom_drift = 0.0f64;
    let mut ekin_t1 = 0.0;
    let mut ekin_t2 = 0.0;

    for step in 1..=t2 {
        let mut total_mass = KahanSum::default();
        let mut total_mom = [KahanSum::default(); 4];
        let mut ekin = KahanSum::default();

        for x0 in 0..l0 {
            for x1 in 0..l1 {
                for x2 in 0..l2 {
                    for x3 in 0..l3 {
                        let s = site_idx(x0, x1, x2, x3);
                        let base = s * q_len;
                        let mut rho = 0.0;
                        let mut j = [0.0; 4];
                        for q in 0..q_len {
                            let fq = f[base + q];
                            rho += fq;
                            j[0] += fq * (st.vecs[q][0] as f64);
                            j[1] += fq * (st.vecs[q][1] as f64);
                            j[2] += fq * (st.vecs[q][2] as f64);
                            j[3] += fq * (st.vecs[q][3] as f64);
                        }
                        total_mass.add(rho);
                        for mu in 0..4 {
                            total_mom[mu].add(j[mu]);
                        }
                        let inv_rho = 1.0 / rho;
                        let u = [j[0] * inv_rho, j[1] * inv_rho, j[2] * inv_rho, j[3] * inv_rho];
                        if step == t1 || step == t2 {
                            ekin.add(
                                0.5 * rho
                                    * (u[0] * u[0] + u[1] * u[1] + u[2] * u[2] + u[3] * u[3]),
                            );
                        }
                        lbm_fill_feq(st, rho, u, &mut feq_buf);
                        for q in 0..q_len {
                            let f_post = f[base + q] - (f[base + q] - feq_buf[q]) * inv_tau;
                            let nx0 = ((x0 as i32 + st.vecs[q][0]).rem_euclid(l0 as i32)) as usize;
                            let nx1 = ((x1 as i32 + st.vecs[q][1]).rem_euclid(l1 as i32)) as usize;
                            let nx2 = ((x2 as i32 + st.vecs[q][2]).rem_euclid(l2 as i32)) as usize;
                            let nx3 = ((x3 as i32 + st.vecs[q][3]).rem_euclid(l3 as i32)) as usize;
                            let ns = site_idx(nx0, nx1, nx2, nx3);
                            f_next[ns * q_len + q] = f_post;
                        }
                    }
                }
            }
        }

        max_mass_drift = max_mass_drift.max((total_mass.value() - mass0).abs() / mass0);
        for mu in 0..4 {
            max_mom_drift =
                max_mom_drift.max((total_mom[mu].value() - mom0[mu]).abs() / mass0);
        }
        if step == t1 {
            ekin_t1 = ekin.value();
        }
        if step == t2 {
            ekin_t2 = ekin.value();
        }
        std::mem::swap(&mut f, &mut f_next);
    }

    let k_sq = k * k;
    let nu_exact = st.cs2 * (tau - 0.5);
    let nu_measured = clean_zero(-(ekin_t2 / ekin_t1).ln() / (4.0 * k_sq * ((t2 - t1) as f64)));
    let rel_err = clean_zero((nu_measured - nu_exact).abs() / nu_exact);

    TaylorGreenRun {
        nu_exact,
        nu_measured,
        rel_err,
        max_mass_rel_drift: clean_zero(max_mass_drift),
        max_momentum_abs_drift: clean_zero(max_mom_drift),
        ekin_t1,
        ekin_t2,
        t1,
        t2,
        k_sq,
    }
}

struct TauSweepPoint {
    tau: f64,
    nu_exact: f64,
    d4_nu_axial: f64,
    d4_nu_diag45: f64,
    d4_axial_rel_err: f64,
    d4_diag45_rel_err: f64,
    d4_sim_anisotropy: f64,
    max_mass_rel_drift: f64,
    max_momentum_abs_drift: f64,
}

struct Part4HydroResult {
    l_plane: usize,
    l_hypercube: usize,
    d4_rank2_max_err: f64,
    d4_rank4_max_err: f64,
    d4_tensor_viscosity_anisotropy: f64,
    z4_rank2_max_err: f64,
    z4_rank4_max_err: f64,
    z4_tensor_viscosity_anisotropy: f64,
    d4_tau_sweep: Vec<TauSweepPoint>,
    z4_control_tau: f64,
    z4_control_nu_axial: f64,
    z4_control_nu_diag45: f64,
    z4_control_sim_anisotropy: f64,
    d4_taylor_green: TaylorGreenRun,
    d4_hypercube_4d: ShearWaveRun,
}

fn run_part4_hydro(mode: RunMode) -> Part4HydroResult {
    let d4 = build_d4q25_stencil();
    let z4 = build_z4q9_stencil();
    let (d4_r2, d4_r4, d4_aniso) = stencil_isotropy_audit(&d4);
    let (z4_r2, z4_r4, z4_aniso) = stencil_isotropy_audit(&z4);

    let (l_plane, t1, t2, l_hyp, th1, th2) = match mode {
        RunMode::Smoke => (24usize, 14usize, 54usize, 8usize, 6usize, 18usize),
        RunMode::Full => (36usize, 18usize, 82usize, 10usize, 6usize, 22usize),
    };

    let taus = [0.65, 0.80, 1.00, 1.25];
    let mut tau_handles = Vec::with_capacity(taus.len());
    for &tau in &taus {
        tau_handles.push(thread::spawn(move || {
            let st = build_d4q25_stencil();
            let k0 = 2.0 * PI / (l_plane as f64);
            let ax = run_4d_shear_wave(
                &st,
                [l_plane, l_plane, 2, 2],
                tau,
                [k0, 0.0, 0.0, 0.0],
                [0.0, 1.0, 0.0, 0.0],
                1e-4,
                t1,
                t2,
            );
            let inv_s2 = 1.0 / 2.0f64.sqrt();
            let dg = run_4d_shear_wave(
                &st,
                [l_plane, l_plane, 2, 2],
                tau,
                [k0, k0, 0.0, 0.0],
                [inv_s2, -inv_s2, 0.0, 0.0],
                1e-4,
                t1,
                t2,
            );
            let sim_aniso = clean_zero((ax.nu_measured - dg.nu_measured).abs() / ax.nu_exact);
            TauSweepPoint {
                tau,
                nu_exact: ax.nu_exact,
                d4_nu_axial: ax.nu_measured,
                d4_nu_diag45: dg.nu_measured,
                d4_axial_rel_err: ax.rel_err,
                d4_diag45_rel_err: dg.rel_err,
                d4_sim_anisotropy: sim_aniso,
                max_mass_rel_drift: ax.max_mass_rel_drift.max(dg.max_mass_rel_drift),
                max_momentum_abs_drift: ax.max_momentum_abs_drift.max(dg.max_momentum_abs_drift),
            }
        }));
    }

    let h_z4 = thread::spawn(move || {
        let st = build_z4q9_stencil();
        let k0 = 2.0 * PI / (l_plane as f64);
        let tau_c = 0.80;
        let ax = run_4d_shear_wave(
            &st,
            [l_plane, l_plane, 2, 2],
            tau_c,
            [k0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            1e-4,
            t1,
            t2,
        );
        let inv_s2 = 1.0 / 2.0f64.sqrt();
        let dg = run_4d_shear_wave(
            &st,
            [l_plane, l_plane, 2, 2],
            tau_c,
            [k0, k0, 0.0, 0.0],
            [inv_s2, -inv_s2, 0.0, 0.0],
            1e-4,
            t1,
            t2,
        );
        let denom = ax.nu_measured.max(dg.nu_measured).max(1e-12);
        let sim_aniso = clean_zero((dg.nu_measured - ax.nu_measured).abs() / denom);
        (tau_c, ax.nu_measured, dg.nu_measured, sim_aniso)
    });

    let h_tg = thread::spawn(move || {
        let st = build_d4q25_stencil();
        run_4d_taylor_green(&st, [l_plane, l_plane, 2, 2], 0.80, 1e-4, t1, t2)
    });

    let h_hyp = thread::spawn(move || {
        let st = build_d4q25_stencil();
        let kh = 2.0 * PI / (l_hyp as f64);
        let inv_s2 = 1.0 / 2.0f64.sqrt();
        // Genuinely 4D hydrodynamic shear wave: propagation along (x, y) diagonal,
        // transverse velocity polarization along (z, w) diagonal (all 4 axes active, k*a << 1)
        run_4d_shear_wave(
            &st,
            [l_hyp, l_hyp, l_hyp, l_hyp],
            0.80,
            [kh, kh, 0.0, 0.0],
            [0.0, 0.0, inv_s2, inv_s2],
            1e-4,
            th1,
            th2,
        )
    });

    let mut d4_tau_sweep = Vec::with_capacity(taus.len());
    for h in tau_handles {
        d4_tau_sweep.push(h.join().expect("D4 tau thread panicked"));
    }
    let (z4_control_tau, z4_control_nu_axial, z4_control_nu_diag45, z4_control_sim_anisotropy) =
        h_z4.join().expect("Z4 control thread panicked");
    let d4_taylor_green = h_tg.join().expect("Taylor-Green thread panicked");
    let d4_hypercube_4d = h_hyp.join().expect("4D hypercube thread panicked");

    Part4HydroResult {
        l_plane,
        l_hypercube: l_hyp,
        d4_rank2_max_err: d4_r2,
        d4_rank4_max_err: d4_r4,
        d4_tensor_viscosity_anisotropy: d4_aniso,
        z4_rank2_max_err: z4_r2,
        z4_rank4_max_err: z4_r4,
        z4_tensor_viscosity_anisotropy: z4_aniso,
        d4_tau_sweep,
        z4_control_tau,
        z4_control_nu_axial,
        z4_control_nu_diag45,
        z4_control_sim_anisotropy,
        d4_taylor_green,
        d4_hypercube_4d,
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn format_molecule_json(mol: &MoleculeAudit) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str(&format!("      \"name\": \"{}\",\n", mol.name));
    s.push_str(&format!("      \"method\": \"{}\",\n", mol.method));
    s.push_str(&format!(
        "      \"exp_r_eq_angstrom\": {},\n",
        fmt_f64(mol.exp_r_eq_angstrom)
    ));
    s.push_str(&format!(
        "      \"exp_d_e_ev\": {},\n",
        fmt_f64(mol.exp_d_e_ev)
    ));
    s.push_str(&format!(
        "      \"r_eq_a0\": {},\n",
        fmt_f64(mol.morse.r_eq_a0)
    ));
    s.push_str(&format!(
        "      \"r_eq_angstrom\": {},\n",
        fmt_f64(mol.morse.r_eq_angstrom)
    ));
    s.push_str(&format!(
        "      \"e_min_ha\": {},\n",
        fmt_f64(mol.morse.e_min_ha)
    ));
    s.push_str(&format!(
        "      \"e_dissoc_ha\": {},\n",
        fmt_f64(mol.morse.e_dissoc_ha)
    ));
    s.push_str(&format!(
        "      \"d_e_ha\": {},\n",
        fmt_f64(mol.morse.d_e_ha)
    ));
    s.push_str(&format!(
        "      \"d_e_ev\": {},\n",
        fmt_f64(mol.morse.d_e_ev)
    ));
    s.push_str(&format!(
        "      \"morse_a_inv_a0\": {},\n",
        fmt_f64(mol.morse.morse_a_inv_a0)
    ));
    s.push_str(&format!(
        "      \"k_harmonic_ha_a0_m2\": {},\n",
        fmt_f64(mol.morse.k_harmonic_ha_a0_m2)
    ));
    s.push_str(&format!(
        "      \"morse_r2\": {},\n",
        fmt_f64(mol.morse.morse_r2)
    ));
    s.push_str(&format!(
        "      \"morse_rms_ha\": {},\n",
        fmt_f64(mol.morse.morse_rms_ha)
    ));
    s.push_str("      \"curve\": [\n");
    for (idx, pt) in mol.curve.iter().enumerate() {
        let comma = if idx + 1 < mol.curve.len() { "," } else { "" };
        if let Some(et) = pt.e_triplet_ha {
            s.push_str(&format!(
                "        {{\"r_a0\": {}, \"e_rhf_ha\": {}, \"e_ci_ha\": {}, \"e_triplet_ha\": {}}}{}\n",
                fmt_f64(pt.r_a0),
                fmt_f64(pt.e_rhf_ha),
                fmt_f64(pt.e_ci_ha),
                fmt_f64(et),
                comma
            ));
        } else {
            s.push_str(&format!(
                "        {{\"r_a0\": {}, \"e_rhf_ha\": {}, \"e_ci_ha\": {}}}{}\n",
                fmt_f64(pt.r_a0),
                fmt_f64(pt.e_rhf_ha),
                fmt_f64(pt.e_ci_ha),
                comma
            ));
        }
    }
    s.push_str("      ]\n");
    s.push_str("    }");
    s
}

fn serialize_results_json(
    cfg: &Config,
    elapsed_sec: f64,
    p1: &Part1AtomsResult,
    p2: &Part2CovalentResult,
    p3: &Part3BcsResult,
    p4: &Part4HydroResult,
) -> String {
    let mut out = String::with_capacity(32_768);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", cfg.mode.as_str()));
    out.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    out.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));
    out.push_str("  \"codata_2022\": {\n");
    out.push_str(&format!("    \"ry_ev\": {},\n", fmt_f64(RY_EV)));
    out.push_str(&format!("    \"hartree_ev\": {},\n", fmt_f64(HARTREE_EV)));
    out.push_str(&format!("    \"a0_angstrom\": {}\n", fmt_f64(A0_ANGSTROM)));
    out.push_str("  },\n");

    // Part 1
    out.push_str("  \"part1_many_electron_atoms\": {\n");
    out.push_str(&format!(
        "    \"ie1_lsda_pearson_r\": {},\n",
        fmt_f64(p1.ie1_lsda_pearson_r)
    ));
    out.push_str(&format!(
        "    \"ie1_hf_pearson_r\": {},\n",
        fmt_f64(p1.ie1_hf_pearson_r)
    ));
    out.push_str(&format!(
        "    \"shell_jumps_lsda_verified\": {},\n",
        p1.shell_jumps_lsda_verified
    ));
    out.push_str(&format!(
        "    \"shell_jumps_hf_verified\": {},\n",
        p1.shell_jumps_hf_verified
    ));
    out.push_str(&format!(
        "    \"max_hf_rel_err_vs_exact_rohf\": {},\n",
        fmt_f64(p1.max_hf_rel_err_vs_exact_rohf)
    ));
    out.push_str(&format!(
        "    \"max_lsda_rel_err_vs_exact\": {},\n",
        fmt_f64(p1.max_lsda_rel_err_vs_exact)
    ));
    out.push_str(&format!(
        "    \"all_hf_variational_bound_ok\": {},\n",
        p1.all_hf_variational_bound_ok
    ));
    out.push_str("    \"atoms\": [\n");
    for (idx, a) in p1.atoms.iter().enumerate() {
        let comma = if idx + 1 < p1.atoms.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"z\": {}, \"symbol\": \"{}\", \"valence_electrons\": {}, \"unpaired_spins\": {}, \"e_hf_ha\": {}, \"e_hf_ev\": {}, \"e_hf_cation_ha\": {}, \"ie1_hf_ev\": {}, \"hf_virial_ratio\": {}, \"hf_scf_delta_ha\": {}, \"hf_iterations\": {}, \"e_lsda_ha\": {}, \"e_lsda_ev\": {}, \"e_lsda_cation_ha\": {}, \"ie1_lsda_ev\": {}, \"lsda_scf_delta_ha\": {}, \"lsda_iterations\": {}, \"exact_nonrel_ha\": {}, \"exact_rohf_ha\": {}, \"nist_ie1_ev\": {}, \"hf_rel_err_vs_exact_rohf\": {}, \"lsda_rel_err_vs_exact\": {}, \"hf_variational_margin_ha\": {}}}{}\n",
            a.z,
            a.symbol,
            a.valence_electrons,
            a.unpaired_spins,
            fmt_f64(a.e_hf_ha),
            fmt_f64(a.e_hf_ev),
            fmt_f64(a.e_hf_cation_ha),
            fmt_f64(a.ie1_hf_ev),
            fmt_f64(a.hf_virial_ratio),
            fmt_f64(a.hf_scf_delta_ha),
            a.hf_iterations,
            fmt_f64(a.e_lsda_ha),
            fmt_f64(a.e_lsda_ev),
            fmt_f64(a.e_lsda_cation_ha),
            fmt_f64(a.ie1_lsda_ev),
            fmt_f64(a.lsda_scf_delta_ha),
            a.lsda_iterations,
            fmt_f64(a.exact_nonrel_ha),
            fmt_f64(a.exact_rohf_ha),
            fmt_f64(a.nist_ie1_ev),
            fmt_f64(a.hf_rel_err_vs_exact_rohf),
            fmt_f64(a.lsda_rel_err_vs_exact),
            fmt_f64(a.hf_variational_margin_ha),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 2
    out.push_str("  \"part2_covalent_bonding\": {\n");
    out.push_str(&format!(
        "    \"gto_ss_eri_analytic_err\": {},\n",
        fmt_f64(p2.gto_ss_eri_analytic_err)
    ));
    out.push_str(&format!(
        "    \"h2o_rotational_invariance_err\": {},\n",
        fmt_f64(p2.h2o_rotational_invariance_err)
    ));
    out.push_str(&format!(
        "    \"h2_triplet_strictly_repulsive\": {},\n",
        p2.h2_triplet_strictly_repulsive
    ));
    out.push_str(&format!(
        "    \"h2_triplet_min_above_dissoc_ha\": {},\n",
        fmt_f64(p2.h2_triplet_min_above_dissoc_ha)
    ));
    out.push_str(&format!("    \"h2\": {},\n", format_molecule_json(&p2.h2)));
    out.push_str(&format!("    \"lih\": {},\n", format_molecule_json(&p2.lih)));
    out.push_str(&format!(
        "    \"h2o_sym\": {}\n",
        format_molecule_json(&p2.h2o_sym)
    ));
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part3_bcs_superconductivity\": {\n");
    out.push_str(&format!("    \"l_grid\": {},\n", p3.l_grid));
    out.push_str(&format!("    \"wedge_points\": {},\n", p3.wedge_points));
    out.push_str(&format!(
        "    \"wedge_vs_full_bz_err\": {},\n",
        fmt_f64(p3.wedge_vs_full_bz_err)
    ));
    out.push_str(&format!(
        "    \"bcs_universal_ratio_ref\": {},\n",
        fmt_f64(BCS_UNIVERSAL_RATIO)
    ));
    out.push_str(&format!(
        "    \"repulsive_u_minus2_delta\": {},\n",
        fmt_f64(p3.repulsive_u_minus2_delta)
    ));
    out.push_str(&format!(
        "    \"repulsive_u_minus2_min_denom\": {},\n",
        fmt_f64(p3.repulsive_u_minus2_min_denom)
    ));
    out.push_str(&format!(
        "    \"repulsive_u_minus3_5_delta\": {},\n",
        fmt_f64(p3.repulsive_u_minus3_5_delta)
    ));
    out.push_str(&format!(
        "    \"repulsive_u_minus3_5_min_denom\": {},\n",
        fmt_f64(p3.repulsive_u_minus3_5_min_denom)
    ));
    out.push_str("    \"coupling_sweep\": [\n");
    for (idx, cp) in p3.coupling_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.coupling_sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"u_over_t\": {}, \"delta_0\": {}, \"t_c\": {}, \"two_delta_over_tc\": {}, \"rel_err_vs_universal_3528\": {}, \"gap_residual\": {}, \"max_bogoliubov_norm_err\": {}, \"min_quasiparticle_ek\": {}}}{}\n",
            fmt_f64(cp.u_over_t),
            fmt_f64(cp.delta_0),
            fmt_f64(cp.t_c),
            fmt_f64(cp.two_delta_over_tc),
            fmt_f64(cp.rel_err_vs_universal_3528),
            fmt_f64(cp.gap_residual),
            fmt_f64(cp.max_bogoliubov_norm_err),
            fmt_f64(cp.min_quasiparticle_ek),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!("    \"temp_sweep_u\": {},\n", fmt_f64(p3.temp_sweep_u)));
    out.push_str(&format!(
        "    \"temp_sweep_tc\": {},\n",
        fmt_f64(p3.temp_sweep_tc)
    ));
    out.push_str(&format!(
        "    \"temp_sweep_delta0\": {},\n",
        fmt_f64(p3.temp_sweep_delta0)
    ));
    out.push_str("    \"temp_sweep\": [\n");
    for (idx, tp) in p3.temp_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.temp_sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"t_over_tc\": {}, \"temp\": {}, \"delta_t\": {}, \"delta_over_delta0\": {}}}{}\n",
            fmt_f64(tp.t_over_tc),
            fmt_f64(tp.temp),
            fmt_f64(tp.delta_t),
            fmt_f64(tp.delta_over_delta0),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 4
    out.push_str("  \"part4_d4_navier_stokes_hydro\": {\n");
    out.push_str(&format!("    \"l_plane\": {},\n", p4.l_plane));
    out.push_str(&format!("    \"l_hypercube\": {},\n", p4.l_hypercube));
    out.push_str(&format!(
        "    \"d4_rank2_max_err\": {},\n",
        fmt_f64(p4.d4_rank2_max_err)
    ));
    out.push_str(&format!(
        "    \"d4_rank4_max_err\": {},\n",
        fmt_f64(p4.d4_rank4_max_err)
    ));
    out.push_str(&format!(
        "    \"d4_tensor_viscosity_anisotropy\": {},\n",
        fmt_f64(p4.d4_tensor_viscosity_anisotropy)
    ));
    out.push_str(&format!(
        "    \"z4_rank2_max_err\": {},\n",
        fmt_f64(p4.z4_rank2_max_err)
    ));
    out.push_str(&format!(
        "    \"z4_rank4_max_err\": {},\n",
        fmt_f64(p4.z4_rank4_max_err)
    ));
    out.push_str(&format!(
        "    \"z4_tensor_viscosity_anisotropy\": {},\n",
        fmt_f64(p4.z4_tensor_viscosity_anisotropy)
    ));
    out.push_str("    \"d4_tau_sweep\": [\n");
    for (idx, pt) in p4.d4_tau_sweep.iter().enumerate() {
        let comma = if idx + 1 < p4.d4_tau_sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"tau\": {}, \"nu_exact\": {}, \"d4_nu_axial\": {}, \"d4_nu_diag45\": {}, \"d4_axial_rel_err\": {}, \"d4_diag45_rel_err\": {}, \"d4_sim_anisotropy\": {}, \"max_mass_rel_drift\": {}, \"max_momentum_abs_drift\": {}}}{}\n",
            fmt_f64(pt.tau),
            fmt_f64(pt.nu_exact),
            fmt_f64(pt.d4_nu_axial),
            fmt_f64(pt.d4_nu_diag45),
            fmt_f64(pt.d4_axial_rel_err),
            fmt_f64(pt.d4_diag45_rel_err),
            fmt_f64(pt.d4_sim_anisotropy),
            fmt_f64(pt.max_mass_rel_drift),
            fmt_f64(pt.max_momentum_abs_drift),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str(&format!(
        "    \"z4_control_tau\": {},\n",
        fmt_f64(p4.z4_control_tau)
    ));
    out.push_str(&format!(
        "    \"z4_control_nu_axial\": {},\n",
        fmt_f64(p4.z4_control_nu_axial)
    ));
    out.push_str(&format!(
        "    \"z4_control_nu_diag45\": {},\n",
        fmt_f64(p4.z4_control_nu_diag45)
    ));
    out.push_str(&format!(
        "    \"z4_control_sim_anisotropy\": {},\n",
        fmt_f64(p4.z4_control_sim_anisotropy)
    ));
    out.push_str("    \"d4_taylor_green\": {\n");
    out.push_str(&format!(
        "      \"nu_exact\": {},\n",
        fmt_f64(p4.d4_taylor_green.nu_exact)
    ));
    out.push_str(&format!(
        "      \"nu_measured\": {},\n",
        fmt_f64(p4.d4_taylor_green.nu_measured)
    ));
    out.push_str(&format!(
        "      \"rel_err\": {},\n",
        fmt_f64(p4.d4_taylor_green.rel_err)
    ));
    out.push_str(&format!(
        "      \"max_mass_rel_drift\": {},\n",
        fmt_f64(p4.d4_taylor_green.max_mass_rel_drift)
    ));
    out.push_str(&format!(
        "      \"max_momentum_abs_drift\": {},\n",
        fmt_f64(p4.d4_taylor_green.max_momentum_abs_drift)
    ));
    out.push_str(&format!(
        "      \"ekin_t1\": {},\n",
        fmt_f64(p4.d4_taylor_green.ekin_t1)
    ));
    out.push_str(&format!(
        "      \"ekin_t2\": {},\n",
        fmt_f64(p4.d4_taylor_green.ekin_t2)
    ));
    out.push_str(&format!("      \"t1\": {},\n", p4.d4_taylor_green.t1));
    out.push_str(&format!("      \"t2\": {},\n", p4.d4_taylor_green.t2));
    out.push_str(&format!(
        "      \"k_sq\": {}\n",
        fmt_f64(p4.d4_taylor_green.k_sq)
    ));
    out.push_str("    },\n");
    out.push_str("    \"d4_hypercube_4d\": {\n");
    out.push_str(&format!(
        "      \"nu_exact\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.nu_exact)
    ));
    out.push_str(&format!(
        "      \"nu_measured\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.nu_measured)
    ));
    out.push_str(&format!(
        "      \"rel_err\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.rel_err)
    ));
    out.push_str(&format!(
        "      \"max_mass_rel_drift\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.max_mass_rel_drift)
    ));
    out.push_str(&format!(
        "      \"max_momentum_abs_drift\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.max_momentum_abs_drift)
    ));
    out.push_str(&format!(
        "      \"amp_t1\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.amp_t1)
    ));
    out.push_str(&format!(
        "      \"amp_t2\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.amp_t2)
    ));
    out.push_str(&format!("      \"t1\": {},\n", p4.d4_hypercube_4d.t1));
    out.push_str(&format!("      \"t2\": {},\n", p4.d4_hypercube_4d.t2));
    out.push_str(&format!(
        "      \"k_sq\": {},\n",
        fmt_f64(p4.d4_hypercube_4d.k_sq)
    ));
    out.push_str(&format!(
        "      \"k_vec\": [{}, {}, {}, {}],\n",
        fmt_f64(p4.d4_hypercube_4d.k_vec[0]),
        fmt_f64(p4.d4_hypercube_4d.k_vec[1]),
        fmt_f64(p4.d4_hypercube_4d.k_vec[2]),
        fmt_f64(p4.d4_hypercube_4d.k_vec[3])
    ));
    out.push_str(&format!(
        "      \"e_pol\": [{}, {}, {}, {}]\n",
        fmt_f64(p4.d4_hypercube_4d.e_pol[0]),
        fmt_f64(p4.d4_hypercube_4d.e_pol[1]),
        fmt_f64(p4.d4_hypercube_4d.e_pol[2]),
        fmt_f64(p4.d4_hypercube_4d.e_pol[3])
    ));
    out.push_str("    }\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let cfg = parse_args();
    let t0 = Instant::now();

    let p1 = run_part1_atoms(cfg.mode, cfg.threads);
    let p2 = run_part2_covalent(cfg.mode);
    let p3 = run_part3_bcs(cfg.mode);
    let p4 = run_part4_hydro(cfg.mode);

    let elapsed_sec = t0.elapsed().as_secs_f64().max(1e-6);
    let json = serialize_results_json(&cfg, elapsed_sec, &p1, &p2, &p3, &p4);

    if let Some(ref path) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(path).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        fs::write(path, &json).expect("failed to write output JSON");
        eprintln!(
            "[many-electron-bcs-hydro-rust] mode={} threads={} elapsed={:.3}s wrote {}",
            cfg.mode.as_str(),
            cfg.threads,
            elapsed_sec,
            path
        );
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// UNIT TESTS (DETERMINISTIC, FAST, SELF-CONTAINED)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sto_analytic_integrals_hydrogen_and_helium() {
        let s1 = StoBasisFn::new(1, 1.0);
        assert!((sto_overlap(s1, s1) - 1.0).abs() < 1e-14);
        assert!((sto_kinetic(0, s1, s1) - 0.5).abs() < 1e-14);
        assert!((sto_nuclear(1.0, s1, s1) + 1.0).abs() < 1e-14);
        assert!((sto_slater_rk(0, s1, s1, s1, s1) - 0.625).abs() < 1e-14);

        let p2 = StoBasisFn::new(2, 0.5);
        assert!((sto_overlap(p2, p2) - 1.0).abs() < 1e-14);
        assert!((sto_kinetic(1, p2, p2) - 0.125).abs() < 1e-14);
        assert!((sto_nuclear(1.0, p2, p2) + 0.25).abs() < 1e-14);
    }

    #[test]
    fn test_atomic_uhf_hydrogen_helium_neon_benchmarks() {
        let h_res = solve_atomic_uhf_sto(1, ShellOcc::from_neutral(ELEMENTS_Z1_TO_10[0]), RunMode::Smoke);
        assert!((h_res.energy_ha + 0.5).abs() < 1e-10);
        assert!((h_res.virial_ratio - 2.0).abs() < 1e-8);
        assert!(h_res.iterations < 300);

        let he_res = solve_atomic_uhf_sto(2, ShellOcc::from_neutral(ELEMENTS_Z1_TO_10[1]), RunMode::Smoke);
        assert!((he_res.energy_ha - (-2.861_680)).abs() < 5e-4);
        assert!(he_res.iterations < 300);

        let li_res = solve_atomic_uhf_sto(3, ShellOcc::from_neutral(ELEMENTS_Z1_TO_10[2]), RunMode::Smoke);
        assert!((li_res.energy_ha - (-7.432_727)).abs() < 5e-3);
        assert!(li_res.iterations < 300);
        assert!(li_res.scf_delta_ha < 1e-10);

        let ne_res = solve_atomic_uhf_sto(10, ShellOcc::from_neutral(ELEMENTS_Z1_TO_10[9]), RunMode::Smoke);
        assert!((ne_res.energy_ha - (-128.547_098)).abs() < 5e-2);
        assert!(ne_res.energy_ha > ELEMENTS_Z1_TO_10[9].exact_nonrel_ha);
        assert!(ne_res.iterations < 300);
    }

    #[test]
    fn test_radial_sturm_hydrogen_1s_2s_2p() {
        let n_grid = 320usize;
        let r_min: f64 = 1e-4;
        let r_max: f64 = 35.0;
        let h = (r_max / r_min).ln() / ((n_grid - 1) as f64);
        let r: Vec<f64> = (0..n_grid).map(|i| r_min * ((i as f64) * h).exp()).collect();
        let v: Vec<f64> = r.iter().map(|&ri| -1.0 / ri).collect();
        let (e1s, _) = solve_radial_eigenstate(&r, h, &v, 0, 0, 1);
        let (e2s, _) = solve_radial_eigenstate(&r, h, &v, 0, 1, 1);
        let (e2p, _) = solve_radial_eigenstate(&r, h, &v, 1, 0, 1);
        assert!((e1s + 0.5).abs() < 5e-4);
        assert!((e2s + 0.125).abs() < 5e-4);
        assert!((e2p + 0.125).abs() < 5e-4);
    }

    #[test]
    fn test_boys_function_and_gto_integrals() {
        let b0 = boys_f_table(0.0);
        assert!((b0[0] - 1.0).abs() < 1e-15);
        assert!((b0[1] - 1.0 / 3.0).abs() < 1e-15);
        assert!((b0[2] - 0.2).abs() < 1e-15);

        let b1 = boys_f_table(1.0);
        assert!((b1[0] - 0.746_824_132_812_427).abs() < 1e-12);

        let g_s = make_single_gto([0.0, 0.0, 0.0], [0, 0, 0], 1.5);
        assert!((contracted_overlap(&g_s, &g_s) - 1.0).abs() < 1e-14);
        assert!((contracted_kinetic(&g_s, &g_s) - 2.25).abs() < 1e-13);
        assert!((contracted_eri(&g_s, &g_s, &g_s, &g_s) - 2.0 * (1.5 / PI).sqrt()).abs() < 1e-13);

        let g_p = make_single_gto([0.0, 0.0, 0.0], [1, 0, 0], 1.2);
        assert!((contracted_overlap(&g_p, &g_p) - 1.0).abs() < 1e-14);
        assert!((contracted_kinetic(&g_p, &g_p) - 3.0).abs() < 1e-13);
    }

    #[test]
    fn test_h2_sto3g_benchmark_and_triplet_repulsion() {
        let a = [0.0, 0.0, -0.7];
        let b = [0.0, 0.0, 0.7];
        let basis = vec![make_sto3g_1s(a, 1.24), make_sto3g_1s(b, 1.24)];
        let rhf = solve_molecular_rhf(&basis, &[(a, 1.0), (b, 1.0)], 1);
        assert!((rhf.e_rhf - (-1.116_7)).abs() < 2e-3);
        let e_fci = solve_cas_ci(&rhf, &[], &[0, 1], 1, 1);
        assert!((e_fci - (-1.137_3)).abs() < 2e-3);
        let e_trip = solve_cas_ci(&rhf, &[], &[0, 1], 2, 0);
        assert!(e_trip > e_fci + 0.3);
    }

    #[test]
    fn test_bcs_wedge_symmetry_universal_ratio_and_repulsive_control() {
        let w48 = build_cubic_3d_wedge(48);
        let d0 = solve_bcs_gap(&w48, 2.0, 0.0);
        let tc = solve_bcs_tc(&w48, 2.0);
        assert!(d0 > 0.0 && tc > 0.0);
        let ratio = 2.0 * d0 / tc;
        assert!((ratio - BCS_UNIVERSAL_RATIO).abs() < 0.03);
        assert_eq!(solve_bcs_gap(&w48, 2.0, 1.1 * tc), 0.0);
        assert!(bcs_repulsive_spectral_min_denom(&w48, -2.5, 0.05) > 1.0);
        assert_eq!(run_bcs_repulsive_control(&w48, -2.5, 0.05), 0.0);
    }

    #[test]
    fn test_d4q25_vs_z4q9_isotropy_and_conservation() {
        let d4 = build_d4q25_stencil();
        assert_eq!(d4.weights[0] + 24.0 * d4.weights[1], 1.0);
        let w_sum: f64 = d4.weights.iter().sum();
        assert!((w_sum - 1.0).abs() < 1e-15);
        let (r2, r4, aniso) = stencil_isotropy_audit(&d4);
        assert!(r2 < 1e-14 && r4 < 1e-14 && aniso < 1e-14);

        let z4 = build_z4q9_stencil();
        let (zr2, zr4, zaniso) = stencil_isotropy_audit(&z4);
        assert!(zr2 < 1e-14 && zr4 > 1e-2 && zaniso > 0.99);

        let k0 = 2.0 * PI / 16.0;
        let run = run_4d_shear_wave(
            &d4,
            [16, 16, 2, 2],
            0.80,
            [k0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            1e-4,
            10,
            30,
        );
        assert!(run.rel_err < 0.03);
        assert!(run.max_mass_rel_drift < 1e-14);
        assert!(run.max_momentum_abs_drift < 1e-13);

        let tg = run_4d_taylor_green(&d4, [16, 16, 2, 2], 0.80, 1e-4, 10, 30);
        assert!(tg.rel_err < 0.03);
        assert!(tg.max_mass_rel_drift < 1e-14);
        assert!(tg.max_momentum_abs_drift < 1e-13);
    }

    #[test]
    fn test_fmt_f64_never_emits_negative_zero() {
        let s1 = fmt_f64(-0.0);
        let s2 = fmt_f64(0.0);
        let s3 = fmt_f64(1e-16);
        let s4 = fmt_f64(-1e-18);
        assert_eq!(s1, "0.0");
        assert_eq!(s2, "0.0");
        assert!(!s1.starts_with('-'));
        assert_eq!(s3, "1.000000000000e-16");
        assert_eq!(s4, "-1.000000000000e-18");
    }

    #[test]
    #[should_panic]
    fn test_fmt_f64_panics_on_non_finite() {
        let _ = fmt_f64(f64::NAN);
    }
}
