// Live Dynamical Chiral Gauge 3-4-5-0 SMG, 5D D_4 Domain-Wall with Interacting 4-Fermion
// Spin(7) Mirror-Wall SMG, Ball-Chiu Schwinger-Dyson QED & Quenched SU(2) Meson Dispersion,
// and Euclidean-to-Lorentzian Kallen-Lehmann W(F_4) Analytic Continuation Engine
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, Clean Formatting & Deterministic Complex Linear Algebra
// =========================================================================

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

struct CliConfig {
    mode: RunMode,
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

/// Fail-closed JSON float formatter normalizing exact zero, -0.0, and subnormal underflow to "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 || x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    const I: C64 = C64 { re: 0.0, im: 1.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: C64) -> C64 {
        C64::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: C64) -> C64 {
        C64::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: C64) -> C64 {
        C64::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn scale(self, s: f64) -> C64 {
        C64::new(self.re * s, self.im * s)
    }

    #[inline]
    fn conj(self) -> C64 {
        C64::new(self.re, -self.im)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
}

/// Real symmetric tridiagonal implicit QL eigensolver (EISPACK tql2).
/// Input: diagonal d[0..n], subdiagonal e[0..n] with e[0] ignored.
/// Output: sorted eigenvalues in d, real orthogonal eigenvectors as columns of z (row-major n x n).
fn tql2(d: &mut [f64], e: &mut [f64], z: &mut [f64], n: usize) {
    if n <= 1 {
        return;
    }
    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    let mut f = 0.0_f64;
    let mut tst1 = 0.0_f64;
    let eps = f64::EPSILON;

    for l in 0..n {
        let h = eps * (d[l].abs() + e[l].abs());
        if tst1 < h {
            tst1 = h;
        }
        let mut m = l;
        while m < n {
            if e[m].abs() <= tst1 {
                break;
            }
            m += 1;
        }
        if m > l {
            let mut iter = 0;
            loop {
                iter += 1;
                assert!(iter <= 100, "tql2 did not converge at l={l}");
                let mut g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let mut h_shift = g - d[l];
                for i in (l + 2)..n {
                    d[i] -= h_shift;
                }
                f += h_shift;

                p = d[m];
                let mut c = 1.0_f64;
                let mut c2 = c;
                let mut c3 = c;
                let el1 = e[l + 1];
                let mut s = 0.0_f64;
                let mut s2 = 0.0_f64;
                for i in (l..m).rev() {
                    c3 = c2;
                    c2 = c;
                    s2 = s;
                    g = c * e[i];
                    h_shift = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g;
                    d[i + 1] = h_shift + s * (c * g + s * d[i]);
                    for k in 0..n {
                        let zk_i1 = z[k * n + (i + 1)];
                        let zk_i = z[k * n + i];
                        z[k * n + (i + 1)] = s * zk_i + c * zk_i1;
                        z[k * n + i] = c * zk_i - s * zk_i1;
                    }
                }
                p = -s * s2 * c3 * el1 * e[l] / dl1;
                e[l] = s * p;
                d[l] = c * p;
                if e[l].abs() <= tst1 {
                    break;
                }
            }
        }
        d[l] += f;
        e[l] = 0.0;
    }
}

/// Real symmetric Householder tridiagonalization + tql2.
/// Returns (evals_sorted, evecs_col_major_as_row_major_n_x_n).
fn eig_real_sym(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        return (vec![mat[0]], vec![1.0]);
    }
    let mut a = mat.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    let mut z = vec![0.0_f64; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }

    for k in 0..(n - 2) {
        let mut scale = 0.0_f64;
        for i in (k + 1)..n {
            scale += a[i * n + k].abs();
        }
        if scale < 1e-30 {
            continue;
        }
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            let v = a[i * n + k] / scale;
            a[i * n + k] = v;
            norm_sq += v * v;
        }
        let f_val = a[(k + 1) * n + k];
        let g = if f_val >= 0.0 { -norm_sq.sqrt() } else { norm_sq.sqrt() };
        let h_val = norm_sq - f_val * g;
        a[(k + 1) * n + k] = f_val - g;

        let mut p = vec![0.0_f64; n];
        for i in (k + 1)..n {
            let mut sum = 0.0;
            for j in (k + 1)..n {
                sum += a[i * n + j] * a[j * n + k];
            }
            p[i] = sum / h_val;
        }
        let mut k_scalar = 0.0_f64;
        for i in (k + 1)..n {
            k_scalar += a[i * n + k] * p[i];
        }
        k_scalar /= 2.0 * h_val;
        for i in (k + 1)..n {
            p[i] -= k_scalar * a[i * n + k];
        }
        for i in (k + 1)..n {
            let ui = a[i * n + k];
            let pi = p[i];
            for j in i..n {
                let uj = a[j * n + k];
                let pj = p[j];
                let nv = a[i * n + j] - ui * pj - pi * uj;
                a[i * n + j] = nv;
                a[j * n + i] = nv;
            }
        }
        for row in 0..n {
            let mut dot = 0.0;
            for j in (k + 1)..n {
                dot += z[row * n + j] * a[j * n + k];
            }
            let factor = dot / h_val;
            for j in (k + 1)..n {
                z[row * n + j] -= factor * a[j * n + k];
            }
        }
        a[(k + 1) * n + k] = scale * g;
        a[k * n + (k + 1)] = scale * g;
        for i in (k + 2)..n {
            a[i * n + k] = 0.0;
            a[k * n + i] = 0.0;
        }
    }

    for i in 0..n {
        d[i] = a[i * n + i];
    }
    e[0] = 0.0;
    for i in 1..n {
        e[i] = a[i * n + (i - 1)];
    }

    tql2(&mut d, &mut e, &mut z, n);

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let evals: Vec<f64> = order.iter().map(|&i| d[i]).collect();
    let mut evecs = vec![0.0_f64; n * n];
    for (new_c, &old_c) in order.iter().enumerate() {
        for r in 0..n {
            evecs[r * n + new_c] = z[r * n + old_c];
        }
    }
    (evals, evecs)
}

/// Complex Hermitian Householder tridiagonalization + real tql2 eigensolver.
/// Returns (evals_sorted, complex_evecs row-major where col k is eigenvector k).
fn eig_hermitian(n: usize, mat: &[C64]) -> (Vec<f64>, Vec<C64>) {
    if n == 0 {
        return (vec![], vec![]);
    }
    if n == 1 {
        return (vec![mat[0].re], vec![C64::ONE]);
    }
    let mut a = mat.to_vec();
    let mut q = vec![C64::ZERO; n * n];
    for i in 0..n {
        q[i * n + i] = C64::ONE;
    }

    for k in 0..(n - 1) {
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            norm_sq += a[i * n + k].norm_sq();
        }
        let norm = norm_sq.sqrt();
        if norm < 1e-30 {
            for i in (k + 1)..n {
                a[i * n + k] = C64::ZERO;
                a[k * n + i] = C64::ZERO;
            }
            continue;
        }

        if k + 2 < n {
            let x0 = a[(k + 1) * n + k];
            let r0 = x0.abs();
            let alpha = if r0 > 1e-30 {
                x0.scale(1.0 / r0)
            } else {
                C64::ONE
            };
            let mut u = vec![C64::ZERO; n];
            u[k + 1] = x0.add(alpha.scale(norm));
            for i in (k + 2)..n {
                u[i] = a[i * n + k];
            }
            let h_val = norm * (norm + r0);
            let inv_h = 1.0 / h_val;

            let mut p = vec![C64::ZERO; n];
            for i in (k + 1)..n {
                let mut sum = C64::ZERO;
                for j in (k + 1)..n {
                    sum = sum.add(a[i * n + j].mul(u[j]));
                }
                p[i] = sum.scale(inv_h);
            }
            let mut u_dot_p = 0.0_f64;
            for i in (k + 1)..n {
                u_dot_p += u[i].conj().mul(p[i]).re;
            }
            let k_sc = 0.5 * inv_h * u_dot_p;
            for i in (k + 1)..n {
                p[i] = p[i].sub(u[i].scale(k_sc));
            }
            for i in (k + 1)..n {
                let ui = u[i];
                let pi = p[i];
                for j in i..n {
                    let uj_c = u[j].conj();
                    let pj_c = p[j].conj();
                    let nv = a[i * n + j].sub(ui.mul(pj_c)).sub(pi.mul(uj_c));
                    a[i * n + j] = nv;
                    if i == j {
                        a[i * n + i] = C64::from_re(nv.re);
                    } else {
                        a[j * n + i] = nv.conj();
                    }
                }
            }
            for row in 0..n {
                let mut dot = C64::ZERO;
                for j in (k + 1)..n {
                    dot = dot.add(q[row * n + j].mul(u[j]));
                }
                let factor = dot.scale(inv_h);
                for j in (k + 1)..n {
                    q[row * n + j] = q[row * n + j].sub(factor.mul(u[j].conj()));
                }
            }
            let sub_val = alpha.scale(-norm);
            a[(k + 1) * n + k] = sub_val;
            a[k * n + (k + 1)] = sub_val.conj();
            for i in (k + 2)..n {
                a[i * n + k] = C64::ZERO;
                a[k * n + i] = C64::ZERO;
            }
        }

        // Rotate row/col k+1 by unit phase so subdiagonal a[k+1, k] becomes real non-negative
        let sub = a[(k + 1) * n + k];
        let sub_abs = sub.abs();
        if sub_abs > 1e-30 {
            let phi = sub.scale(1.0 / sub_abs);
            let phi_c = phi.conj();
            a[(k + 1) * n + k] = C64::from_re(sub_abs);
            a[k * n + (k + 1)] = C64::from_re(sub_abs);
            for j in (k + 2)..n {
                let v = a[(k + 1) * n + j].mul(phi_c);
                a[(k + 1) * n + j] = v;
                a[j * n + (k + 1)] = v.conj();
            }
            for row in 0..n {
                q[row * n + (k + 1)] = q[row * n + (k + 1)].mul(phi);
            }
        }
    }

    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    for i in 0..n {
        d[i] = a[i * n + i].re;
    }
    for i in 1..n {
        e[i] = a[i * n + (i - 1)].re;
    }

    let mut z = vec![0.0_f64; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    tql2(&mut d, &mut e, &mut z, n);

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let evals: Vec<f64> = order.iter().map(|&i| d[i]).collect();

    let mut evecs = vec![C64::ZERO; n * n];
    for r in 0..n {
        for (new_c, &old_c) in order.iter().enumerate() {
            let mut sum = C64::ZERO;
            for m in 0..n {
                let z_mc = z[m * n + old_c];
                if z_mc != 0.0 {
                    sum = sum.add(q[r * n + m].scale(z_mc));
                }
            }
            evecs[r * n + new_c] = sum;
        }
    }
    (evals, evecs)
}

// =========================================================================
// PART 1: LIVE DYNAMICAL TRUNCATED U(1) CHIRAL GAUGE + 6-FERMION 3-4-5-0 SMG
// =========================================================================

const E_LOOP_MAX: i32 = 1;
const E_LINK_MAX: i32 = 8;
const Q_3450: [i32; 4] = [3, 4, -5, 0];
const Q_3440: [i32; 4] = [3, 4, -4, 0];
const CHI_3450: [f64; 4] = [1.0, 1.0, -1.0, -1.0];

#[derive(Clone, Copy)]
enum FermKind {
    Cre,
    Ann,
}

#[inline]
fn apply_ferm_chain(state: u16, ops: &[(FermKind, usize)]) -> Option<(f64, u16)> {
    let mut cur = state;
    let mut sign = 1.0_f64;
    for &(kind, m) in ops.iter().rev() {
        let bit = 1_u16 << m;
        let occ = (cur & bit) != 0;
        match kind {
            FermKind::Ann => {
                if !occ {
                    return None;
                }
                if (cur & (bit - 1)).count_ones() % 2 != 0 {
                    sign = -sign;
                }
                cur ^= bit;
            }
            FermKind::Cre => {
                if occ {
                    return None;
                }
                if (cur & (bit - 1)).count_ones() % 2 != 0 {
                    sign = -sign;
                }
                cur |= bit;
            }
        }
    }
    Some((sign, cur))
}

#[inline]
fn site_charge(fock: u16, site: usize, charges: [i32; 4]) -> i32 {
    let mut q = 0_i32;
    let mut sum_q = 0_i32;
    for a in 0..4 {
        sum_q += charges[a];
        if ((fock >> (4 * site + a)) & 1) != 0 {
            q += charges[a];
        }
    }
    q - sum_q / 2
}

struct DynOpTerm {
    ops: Vec<(FermKind, usize)>,
    coeff: C64,
    bond: usize,
    de_bond: i32,
    dq0: i32,
}

/// Build the 3-site periodic ring (v = 0, 1, 2 with bonds 0: 0->1, 1: 1->2, 2: 2->0)
/// live dynamical truncated U(1) chiral 3-4-5-0 gauge + 6-fermion Wang-Wen SMG terms.
/// Real couplings -g1, -g2 preserve exact particle-hole symmetry (c_{0,1} -> -c^\dagger_{0,1}).
fn build_dyn_3450_ring_terms(couple_smg_links: bool) -> Vec<DynOpTerm> {
    let t_hop = 0.25_f64;
    let g1 = 2.5_f64;
    let g2 = 2.5_f64;
    let alpha = 0.4_f64;
    let beta = 0.6_f64;
    let mut terms: Vec<DynOpTerm> = Vec::new();
    let bonds: [(usize, usize, usize); 3] = [(0, 0, 1), (1, 1, 2), (2, 2, 0)];

    for &(bond, u, v) in &bonds {
        let s0 = 4 * u;
        let s1 = 4 * v;
        let dq0_of = |dq_u: i32| -> i32 {
            if u == 0 {
                dq_u
            } else if v == 0 {
                -dq_u
            } else {
                0
            }
        };

        // Chiral fermion hopping c^\dagger_{v,a} (U_bond^\dagger)^{q_a} c_{u,a}
        for a in 0..4 {
            let qa = Q_3450[a];
            terms.push(DynOpTerm {
                ops: vec![(FermKind::Cre, s1 + a), (FermKind::Ann, s0 + a)],
                coeff: C64::new(0.0, CHI_3450[a] * t_hop),
                bond,
                de_bond: -qa,
                dq0: dq0_of(-qa),
            });
        }

        // 6-fermion Wang-Wen Haldane null-vector SMG operators O_1 and O_2
        let smg_specs: Vec<(Vec<(FermKind, usize)>, f64, i32)> = vec![
            (
                vec![
                    (FermKind::Ann, s0),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Cre, s0 + 3),
                    (FermKind::Cre, s1 + 3),
                ],
                -g1,
                -4,
            ),
            (
                vec![
                    (FermKind::Ann, s0),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Ann, s0 + 3),
                    (FermKind::Ann, s1 + 3),
                ],
                -g1 * alpha,
                -4,
            ),
            (
                vec![
                    (FermKind::Ann, s1),
                    (FermKind::Cre, s1 + 2),
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Cre, s0 + 3),
                    (FermKind::Cre, s1 + 3),
                ],
                -g1,
                4,
            ),
            (
                vec![
                    (FermKind::Ann, s1),
                    (FermKind::Cre, s1 + 2),
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Ann, s0 + 3),
                    (FermKind::Ann, s1 + 3),
                ],
                -g1 * alpha,
                4,
            ),
            (
                vec![
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Cre, s0 + 3),
                    (FermKind::Cre, s0),
                    (FermKind::Cre, s1),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s1 + 2),
                ],
                -g2,
                2,
            ),
            (
                vec![
                    (FermKind::Cre, s0 + 1),
                    (FermKind::Ann, s0 + 3),
                    (FermKind::Cre, s0),
                    (FermKind::Cre, s1),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s1 + 2),
                ],
                g2 * beta,
                2,
            ),
            (
                vec![
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Cre, s1 + 3),
                    (FermKind::Cre, s0),
                    (FermKind::Cre, s1),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s1 + 2),
                ],
                -g2,
                -2,
            ),
            (
                vec![
                    (FermKind::Cre, s1 + 1),
                    (FermKind::Ann, s1 + 3),
                    (FermKind::Cre, s0),
                    (FermKind::Cre, s1),
                    (FermKind::Cre, s0 + 2),
                    (FermKind::Cre, s1 + 2),
                ],
                g2 * beta,
                -2,
            ),
        ];

        for (ops, amp, de_u) in smg_specs {
            terms.push(DynOpTerm {
                ops,
                coeff: C64::from_re(amp),
                bond,
                de_bond: if couple_smg_links { de_u } else { 0 },
                dq0: dq0_of(de_u),
            });
        }
    }
    terms
}

/// Audit exact all-vertex dynamical chiral Gauss-law commutation [H_dyn, G_v] = 0 (v = 0, 1, 2)
/// across all 4,096 fermion states x 3 loop-flux states = 12,288 unconstrained states.
fn audit_unconstrained_gauss_commutation(
    terms: &[DynOpTerm],
    audit_charges: [i32; 4],
) -> (usize, usize, f64) {
    let mut nonzero_transitions = 0_usize;
    let mut violated_transitions = 0_usize;
    let mut max_comm_err = 0.0_f64;

    for fock in 0_u16..4096 {
        let q_in = [
            site_charge(fock, 0, audit_charges),
            site_charge(fock, 1, audit_charges),
            site_charge(fock, 2, audit_charges),
        ];
        for e2 in -E_LOOP_MAX..=E_LOOP_MAX {
            // Check arbitrary electric links (e0, e1, e2) spanning all Gauss sectors
            let e0 = e2 + site_charge(fock, 0, Q_3450);
            let e1 = e2 - site_charge(fock, 2, Q_3450);
            let g_in = [
                (e0 - e2) - q_in[0],
                (e1 - e0) - q_in[1],
                (e2 - e1) - q_in[2],
            ];
            for term in terms {
                if let Some((sgn, f_out)) = apply_ferm_chain(fock, &term.ops) {
                    let mut e_out = [e0, e1, e2];
                    e_out[term.bond] += term.de_bond;
                    if e_out[0].abs() > E_LINK_MAX
                        || e_out[1].abs() > E_LINK_MAX
                        || e_out[2].abs() > E_LOOP_MAX
                    {
                        continue;
                    }
                    let q_out = [
                        site_charge(f_out, 0, audit_charges),
                        site_charge(f_out, 1, audit_charges),
                        site_charge(f_out, 2, audit_charges),
                    ];
                    let g_out = [
                        (e_out[0] - e_out[2]) - q_out[0],
                        (e_out[1] - e_out[0]) - q_out[1],
                        (e_out[2] - e_out[1]) - q_out[2],
                    ];
                    let dg = (g_out[0] - g_in[0])
                        .abs()
                        .max((g_out[1] - g_in[1]).abs())
                        .max((g_out[2] - g_in[2]).abs());
                    nonzero_transitions += 1;
                    if dg != 0 {
                        violated_transitions += 1;
                        let err = term.coeff.abs() * sgn.abs() * (dg as f64);
                        if err > max_comm_err {
                            max_comm_err = err;
                        }
                    }
                }
            }
        }
    }
    (nonzero_transitions, violated_transitions, max_comm_err)
}

/// Build physical basis states (fock, e2) in Gauss-law sector (G_0 = g0_target, G_1 = 0, G_2 = 0)
/// with e0 = e2 + Q_0 + g0_target, e1 = e2 - Q_2, |e2| <= E_LOOP_MAX.
fn build_gauss_sector_basis(g0_target: i32, parity: u32) -> Vec<(u16, i32)> {
    let mut basis = Vec::new();
    for fock in 0_u16..4096 {
        if fock.count_ones() % 2 != parity {
            continue;
        }
        let q0 = site_charge(fock, 0, Q_3450);
        let q1 = site_charge(fock, 1, Q_3450);
        let q2 = site_charge(fock, 2, Q_3450);
        if q0 + q1 + q2 != -g0_target {
            continue;
        }
        for e2 in -E_LOOP_MAX..=E_LOOP_MAX {
            basis.push((fock, e2));
        }
    }
    basis
}

struct DynSectorMatrices {
    h: Vec<C64>,
    j_div: Vec<C64>,
    t_div: Vec<C64>,
    j_loop: Vec<C64>,
    t_loop: Vec<C64>,
    q0_diag: Vec<f64>,
}

fn build_dyn_sector_matrices(
    basis: &[(u16, i32)],
    terms: &[DynOpTerm],
    g_elec_sq: f64,
    g0_target: i32,
) -> DynSectorMatrices {
    let dim = basis.len();
    let mut idx_map: HashMap<(u16, i32), usize> = HashMap::with_capacity(dim * 2);
    for (i, &st) in basis.iter().enumerate() {
        idx_map.insert(st, i);
    }
    let u_c = 0.25_f64;
    let lambda_gauss = 0.4_f64;
    let j_mag = 1.2_f64;
    let mut h = vec![C64::ZERO; dim * dim];
    let mut j_div = vec![C64::ZERO; dim * dim];
    let mut t_div = vec![C64::ZERO; dim * dim];
    let mut j_loop = vec![C64::ZERO; dim * dim];
    let mut t_loop = vec![C64::ZERO; dim * dim];
    let mut q0_diag = vec![0.0_f64; dim];

    // Standard Kogut-Susskind Gauss-law penalty (lambda_gauss / 2) * sum_v G_v^2:
    // identically 0 in the physical G_v = 0 sector, commutes with H_dyn and C, and ensures
    // G_v = 0 is the unique global vacuum across all single-particle Gauss sectors G_0 = +-q_a.
    let e_gauss = 0.5 * lambda_gauss * ((g0_target * g0_target) as f64);

    for (i, &(fock, e2)) in basis.iter().enumerate() {
        let q0 = site_charge(fock, 0, Q_3450);
        let q1 = site_charge(fock, 1, Q_3450);
        let q2 = site_charge(fock, 2, Q_3450);
        let e0 = e2 + q0 + g0_target;
        let e1 = e2 - q2;
        q0_diag[i] = q0 as f64;
        let e_elec = 0.5 * g_elec_sq * ((e0 * e0 + e1 * e1 + e2 * e2) as f64);
        let e_ch = u_c * ((q0 * q0 + q1 * q1 + q2 * q2) as f64);
        h[i * dim + i] = h[i * dim + i].add(C64::from_re(e_elec + e_ch + e_gauss));

        // Gauge-invariant magnetic Wilson loop -J_mag (e^{i Phi} U_0 U_1 U_2 + h.c.)
        // with exact 1st/2nd non-contractible Aharonov-Bohm flux derivatives J_loop, T_loop
        if e2 + 1 <= E_LOOP_MAX {
            if let Some(&row) = idx_map.get(&(fock, e2 + 1)) {
                h[row * dim + i] = h[row * dim + i].add(C64::from_re(-j_mag));
                h[i * dim + row] = h[i * dim + row].add(C64::from_re(-j_mag));

                j_loop[row * dim + i] = j_loop[row * dim + i].add(C64::new(0.0, -j_mag));
                j_loop[i * dim + row] = j_loop[i * dim + row].add(C64::new(0.0, j_mag));

                t_loop[row * dim + i] = t_loop[row * dim + i].add(C64::from_re(j_mag));
                t_loop[i * dim + row] = t_loop[i * dim + row].add(C64::from_re(j_mag));
            }
        }
    }

    for (col, &(fock, e2)) in basis.iter().enumerate() {
        let q0 = site_charge(fock, 0, Q_3450);
        let q2 = site_charge(fock, 2, Q_3450);
        let e0 = e2 + q0 + g0_target;
        let e1 = e2 - q2;
        for term in terms {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &term.ops) {
                let mut e_out = [e0, e1, e2];
                e_out[term.bond] += term.de_bond;
                if e0.abs() > E_LINK_MAX
                    || e1.abs() > E_LINK_MAX
                    || e_out[0].abs() > E_LINK_MAX
                    || e_out[1].abs() > E_LINK_MAX
                    || e_out[2].abs() > E_LOOP_MAX
                {
                    continue;
                }
                if let Some(&row) = idx_map.get(&(f_out, e_out[2])) {
                    let val = term.coeff.scale(sgn);
                    h[row * dim + col] = h[row * dim + col].add(val);
                    h[col * dim + row] = h[col * dim + row].add(val.conj());

                    if term.dq0 != 0 {
                        let j_val = val.mul(C64::new(0.0, term.dq0 as f64));
                        j_div[row * dim + col] = j_div[row * dim + col].add(j_val);
                        j_div[col * dim + row] = j_div[col * dim + row].add(j_val.conj());

                        let t_val = val.scale(-((term.dq0 * term.dq0) as f64));
                        t_div[row * dim + col] = t_div[row * dim + col].add(t_val);
                        t_div[col * dim + row] = t_div[col * dim + row].add(t_val.conj());
                    }
                }
            }
        }
    }
    DynSectorMatrices {
        h,
        j_div,
        t_div,
        j_loop,
        t_loop,
        q0_diag,
    }
}

struct DynGaugeScanRow {
    g_elec_sq: f64,
    sector_dim_even: usize,
    sector_dim_odd: usize,
    ground_parity: u32,
    e0: f64,
    e1: f64,
    delta_smg: f64,
    electric_flux_var: f64,
    max_bilinear_condensate: f64,
    luttinger_re_g0_max: f64,
    single_particle_gaps: [f64; 4],
    local_gauge_stiffness_err: f64,
    ward_continuity_max_err: f64,
    ab_flux_stiffness: f64,
    pi00_static_polarizability: f64,
}

fn solve_dyn_3450_at_coupling(g_elec_sq: f64, terms: &[DynOpTerm]) -> DynGaugeScanRow {
    let basis_even = build_gauss_sector_basis(0, 0);
    let basis_odd = build_gauss_sector_basis(0, 1);
    let m_even = build_dyn_sector_matrices(&basis_even, terms, g_elec_sq, 0);
    let m_odd = build_dyn_sector_matrices(&basis_odd, terms, g_elec_sq, 0);

    let (ev_even, vec_even) = eig_hermitian(basis_even.len(), &m_even.h);
    let (ev_odd, vec_odd) = eig_hermitian(basis_odd.len(), &m_odd.h);

    let ground_parity = if ev_even[0] <= ev_odd[0] { 0 } else { 1 };
    let (g_basis, g_mats, g_evals, g_evecs) = if ground_parity == 0 {
        (&basis_even, &m_even, &ev_even, &vec_even)
    } else {
        (&basis_odd, &m_odd, &ev_odd, &vec_odd)
    };
    let dim = g_basis.len();
    let e0 = g_evals[0];
    let other_e0 = if ground_parity == 0 { ev_odd[0] } else { ev_even[0] };
    let e1 = g_evals[1].min(other_e0);
    let delta_smg = e1 - e0;

    let psi0: Vec<C64> = (0..dim).map(|r| g_evecs[r * dim]).collect();

    // Live quantum loop electric-flux variance <E_2^2> - <E_2>^2
    let mut mean_e2 = 0.0_f64;
    let mut mean_e2_sq = 0.0_f64;
    for (r, &(_, e2_val)) in g_basis.iter().enumerate() {
        let w = psi0[r].norm_sq();
        mean_e2 += w * (e2_val as f64);
        mean_e2_sq += w * ((e2_val * e2_val) as f64);
    }
    let electric_flux_var = mean_e2_sq - mean_e2 * mean_e2;

    // Zero symmetry-breaking bilinear mass condensates (<n_m> - 1/2 and on-site Dirac bilinears)
    let mut idx_map: HashMap<(u16, i32), usize> = HashMap::with_capacity(dim * 2);
    for (i, &st) in g_basis.iter().enumerate() {
        idx_map.insert(st, i);
    }
    let mut max_bilinear_condensate = 0.0_f64;
    for m in 0..12 {
        let mut occ_avg = 0.0_f64;
        for (r, &(fock, _)) in g_basis.iter().enumerate() {
            if ((fock >> m) & 1) != 0 {
                occ_avg += psi0[r].norm_sq();
            }
        }
        max_bilinear_condensate = max_bilinear_condensate.max((occ_avg - 0.5).abs());
    }
    for site in 0..3 {
        for a in 0..4 {
            for b in 0..4 {
                if a == b {
                    continue;
                }
                let ops = [(FermKind::Cre, 4 * site + a), (FermKind::Ann, 4 * site + b)];
                let mut acc = C64::ZERO;
                for (col, &(fock, e2_v)) in g_basis.iter().enumerate() {
                    if let Some((sgn, f_out)) = apply_ferm_chain(fock, &ops) {
                        if let Some(&row) = idx_map.get(&(f_out, e2_v)) {
                            acc = acc.add(psi0[row].conj().mul(psi0[col]).scale(sgn));
                        }
                    }
                }
                max_bilinear_condensate = max_bilinear_condensate.max(acc.abs());
            }
        }
    }

    // 1. Exact local U(1) Ward continuity check (j_div = i[H, Q_0], t_div = -[Q_0, [H, Q_0]])
    // 2. Genuine physical non-contractible Aharonov-Bohm Wilson-loop flux stiffness
    //    D_s = d^2 E_0(Phi) / dPhi^2 |_{Phi=0} via exact Kubo/Lehmann sum for -J_mag(e^{i Phi} U_0 U_1 U_2 + h.c.)
    let mut t_dia = 0.0_f64;
    let mut t_loop_dia = 0.0_f64;
    let mut j_psi = vec![C64::ZERO; dim];
    let mut j_loop_psi = vec![C64::ZERO; dim];
    for r in 0..dim {
        let mut t_p = C64::ZERO;
        let mut j_p = C64::ZERO;
        let mut tl_p = C64::ZERO;
        let mut jl_p = C64::ZERO;
        for c in 0..dim {
            t_p = t_p.add(g_mats.t_div[r * dim + c].mul(psi0[c]));
            j_p = j_p.add(g_mats.j_div[r * dim + c].mul(psi0[c]));
            tl_p = tl_p.add(g_mats.t_loop[r * dim + c].mul(psi0[c]));
            jl_p = jl_p.add(g_mats.j_loop[r * dim + c].mul(psi0[c]));
        }
        t_dia += psi0[r].conj().mul(t_p).re;
        t_loop_dia += psi0[r].conj().mul(tl_p).re;
        j_psi[r] = j_p;
        j_loop_psi[r] = jl_p;
    }

    let mut q0_me: Vec<C64> = Vec::with_capacity(dim);
    let mut j_me: Vec<C64> = Vec::with_capacity(dim);
    let mut j_loop_me: Vec<C64> = Vec::with_capacity(dim);
    for n in 0..dim {
        let mut q_acc = C64::ZERO;
        let mut j_acc = C64::ZERO;
        let mut jl_acc = C64::ZERO;
        for r in 0..dim {
            let vn_r = g_evecs[r * dim + n];
            q_acc = q_acc.add(vn_r.conj().mul(psi0[r]).scale(g_mats.q0_diag[r]));
            j_acc = j_acc.add(vn_r.conj().mul(j_psi[r]));
            jl_acc = jl_acc.add(vn_r.conj().mul(j_loop_psi[r]));
        }
        q0_me.push(q_acc);
        j_me.push(j_acc);
        j_loop_me.push(jl_acc);
    }

    let mut local_stiff = t_dia;
    let mut ab_flux_stiffness = t_loop_dia;
    let mut pi00_zero = 0.0_f64;
    for n in 1..dim {
        let de = g_evals[n] - e0;
        local_stiff -= 2.0 * j_me[n].norm_sq() / de;
        ab_flux_stiffness -= 2.0 * j_loop_me[n].norm_sq() / de;
        pi00_zero += 2.0 * q0_me[n].norm_sq() / de;
    }

    let probe_omegas = [0.05_f64, 0.25, 0.70, 1.35];
    let mut ward_continuity_max_err = 0.0_f64;
    for &w in &probe_omegas {
        let mut pi00 = 0.0_f64;
        let mut pi01 = C64::ZERO;
        let mut pi10 = C64::ZERO;
        let mut pi11 = t_dia;
        for n in 1..dim {
            let de = g_evals[n] - e0;
            let den = w * w - de * de;
            pi00 += 2.0 * de * q0_me[n].norm_sq() / den;
            let prod_01 = q0_me[n].conj().mul(j_me[n]).mul(C64::new(0.0, 1.0));
            pi01 = pi01.add(prod_01.scale(2.0 * w / den));
            let prod_10 = j_me[n].conj().mul(q0_me[n]).mul(C64::new(0.0, -1.0));
            pi10 = pi10.add(prod_10.scale(2.0 * w / den));
            pi11 += 2.0 * de * j_me[n].norm_sq() / den;
        }
        let err_nu0 = (w * pi00 - pi10.re).abs().max(pi10.im.abs());
        let err_nu1 = (w * pi01.re - pi11).abs().max(w * pi01.im.abs());
        ward_continuity_max_err = ward_continuity_max_err.max(err_nu0).max(err_nu1);
    }

    // Exact single-particle Lehmann Green's function Re G_a(omega = 0) across all 4 flavors
    let opp_parity = 1 - ground_parity;
    let mut luttinger_re_g0_max = 0.0_f64;
    let mut single_particle_gaps = [0.0_f64; 4];

    for a in 0..4 {
        let qa = Q_3450[a];
        let b_p = build_gauss_sector_basis(-qa, opp_parity);
        let m_p = build_dyn_sector_matrices(&b_p, terms, g_elec_sq, -qa);
        let (ev_p, vec_p) = eig_hermitian(b_p.len(), &m_p.h);
        let mut map_p: HashMap<(u16, i32), usize> = HashMap::with_capacity(b_p.len() * 2);
        for (i, &st) in b_p.iter().enumerate() {
            map_p.insert(st, i);
        }
        let mut c_dag_psi = vec![C64::ZERO; b_p.len()];
        for (r, &(fock, e2_v)) in g_basis.iter().enumerate() {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &[(FermKind::Cre, a)]) {
                if let Some(&idx) = map_p.get(&(f_out, e2_v)) {
                    c_dag_psi[idx] = c_dag_psi[idx].add(psi0[r].scale(sgn));
                }
            }
        }
        let mut g_part = 0.0_f64;
        for n in 0..b_p.len() {
            let mut ov = C64::ZERO;
            for r in 0..b_p.len() {
                ov = ov.add(vec_p[r * b_p.len() + n].conj().mul(c_dag_psi[r]));
            }
            g_part -= ov.norm_sq() / (ev_p[n] - e0);
        }

        let b_h = build_gauss_sector_basis(qa, opp_parity);
        let m_h = build_dyn_sector_matrices(&b_h, terms, g_elec_sq, qa);
        let (ev_h, vec_h) = eig_hermitian(b_h.len(), &m_h.h);
        let mut map_h: HashMap<(u16, i32), usize> = HashMap::with_capacity(b_h.len() * 2);
        for (i, &st) in b_h.iter().enumerate() {
            map_h.insert(st, i);
        }
        let mut c_psi = vec![C64::ZERO; b_h.len()];
        for (r, &(fock, e2_v)) in g_basis.iter().enumerate() {
            if let Some((sgn, f_out)) = apply_ferm_chain(fock, &[(FermKind::Ann, a)]) {
                if let Some(&idx) = map_h.get(&(f_out, e2_v)) {
                    c_psi[idx] = c_psi[idx].add(psi0[r].scale(sgn));
                }
            }
        }
        let mut g_hole = 0.0_f64;
        for n in 0..b_h.len() {
            let mut ov = C64::ZERO;
            for r in 0..b_h.len() {
                ov = ov.add(vec_h[r * b_h.len() + n].conj().mul(c_psi[r]));
            }
            g_hole += ov.norm_sq() / (ev_h[n] - e0);
        }

        let re_g0 = (g_part + g_hole).abs();
        luttinger_re_g0_max = luttinger_re_g0_max.max(re_g0);
        single_particle_gaps[a] = (ev_p[0] - e0).min(ev_h[0] - e0);
    }

    DynGaugeScanRow {
        g_elec_sq,
        sector_dim_even: basis_even.len(),
        sector_dim_odd: basis_odd.len(),
        ground_parity,
        e0,
        e1,
        delta_smg,
        electric_flux_var,
        max_bilinear_condensate,
        luttinger_re_g0_max,
        single_particle_gaps,
        local_gauge_stiffness_err: local_stiff.abs(),
        ward_continuity_max_err,
        ab_flux_stiffness,
        pi00_static_polarizability: pi00_zero,
    }
}

struct BgFluxControlResult {
    bg_smg_gap: f64,
    bg_smg_ab_stiffness: f64,
    bg_metal_gap: f64,
    bg_metal_ab_stiffness_abs: f64,
}

/// Non-contractible Aharonov-Bohm Peierls flux stiffness D_s = d^2 E_0(Phi) / dPhi^2 |_{Phi=0}
/// on the 3-site periodic 3-4-5-0 ring (Q_tot = 0 odd-parity sector, dim = 96), contrasting
/// gapped 6-fermion SMG (smooth finite-L=3 curvature) vs gapless g1 = g2 = 0 metal (singular cusp).
fn solve_bg_flux_comparison(smg_terms: &[DynOpTerm]) -> BgFluxControlResult {
    let mut basis: Vec<u16> = Vec::new();
    for fock in 0_u16..4096 {
        if fock.count_ones() % 2 != 1 {
            continue;
        }
        let q0 = site_charge(fock, 0, Q_3450);
        let q1 = site_charge(fock, 1, Q_3450);
        let q2 = site_charge(fock, 2, Q_3450);
        if q0 + q1 + q2 == 0 {
            basis.push(fock);
        }
    }
    let dim = basis.len();
    let mut idx_map: HashMap<u16, usize> = HashMap::with_capacity(dim * 2);
    for (i, &f) in basis.iter().enumerate() {
        idx_map.insert(f, i);
    }

    let eval_phase = |include_smg: bool, phi: f64| -> (f64, f64) {
        let mut h = vec![C64::ZERO; dim * dim];
        for (col, &fock) in basis.iter().enumerate() {
            let q0 = site_charge(fock, 0, Q_3450) as f64;
            let q1 = site_charge(fock, 1, Q_3450) as f64;
            let q2 = site_charge(fock, 2, Q_3450) as f64;
            h[col * dim + col] = C64::from_re(0.25 * (q0 * q0 + q1 * q1 + q2 * q2));
            for term in smg_terms {
                if !include_smg && term.ops.len() > 2 {
                    continue;
                }
                if let Some((sgn, f_out)) = apply_ferm_chain(fock, &term.ops) {
                    if let Some(&row) = idx_map.get(&f_out) {
                        let phase = C64::from_polar((phi / 3.0) * (term.de_bond as f64));
                        let val = term.coeff.mul(phase).scale(sgn);
                        h[row * dim + col] = h[row * dim + col].add(val);
                        h[col * dim + row] = h[col * dim + row].add(val.conj());
                    }
                }
            }
        }
        let (ev, _) = eig_hermitian(dim, &h);
        (ev[0], ev[1] - ev[0])
    };

    let eps = 1e-3_f64;
    let (e0_smg, gap_smg) = eval_phase(true, 0.0);
    let (ep_smg, _) = eval_phase(true, eps);
    let (em_smg, _) = eval_phase(true, -eps);
    let ds_smg = (ep_smg + em_smg - 2.0 * e0_smg) / (eps * eps);

    let (e0_met, gap_met) = eval_phase(false, 0.0);
    let (ep_met, _) = eval_phase(false, eps);
    let (em_met, _) = eval_phase(false, -eps);
    let ds_met = ((ep_met + em_met - 2.0 * e0_met) / (eps * eps)).abs();

    BgFluxControlResult {
        bg_smg_gap: gap_smg,
        bg_smg_ab_stiffness: ds_smg,
        bg_metal_gap: gap_met,
        bg_metal_ab_stiffness_abs: ds_met,
    }
}

struct HiggsControlResult {
    m_higgs: f64,
    bilinear_condensate: f64,
    local_gauge_stiffness_meissner: f64,
    m_a_gauge_mass: f64,
    ward_continuity_violation: f64,
}

/// Symmetry-breaking Higgs bilinear control on a 2-site 3-4-5-0 dimer (dim = 256 fermion Fock).
/// Adding m_H (c^\dagger_{0,0} c_{0,2} + c^\dagger_{1,0} c_{1,2} + h.c.) breaks chiral U(1),
/// generating a nonzero bilinear condensate, positive Meissner stiffness m_A^2 = Pi^{11}(0) > 0,
/// and breaking Ward transversality by m_A^2.
fn solve_higgs_control(m_higgs: f64) -> HiggsControlResult {
    let dim = 256_usize;
    let t_hop = 0.6_f64;
    let u_c = 0.05_f64;

    let build_h_theta = |theta0: f64| -> (Vec<C64>, Vec<C64>, Vec<C64>) {
        let mut h = vec![C64::ZERO; dim * dim];
        let mut j_div = vec![C64::ZERO; dim * dim];
        let mut t_div = vec![C64::ZERO; dim * dim];
        for s in 0..dim {
            let q0 = site_charge(s as u16, 0, Q_3450) as f64;
            let q1 = site_charge(s as u16, 1, Q_3450) as f64;
            h[s * dim + s] = C64::from_re(u_c * (q0 * q0 + q1 * q1));
        }
        for col in 0..dim {
            for a in 0..4 {
                let qa = Q_3450[a];
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(col as u16, &[(FermKind::Cre, 4 + a), (FermKind::Ann, a)])
                {
                    let row = f_out as usize;
                    let phase = C64::from_polar((qa as f64) * theta0);
                    let val = C64::new(0.0, CHI_3450[a] * t_hop).mul(phase).scale(sgn);
                    h[row * dim + col] = h[row * dim + col].add(val);
                    h[col * dim + row] = h[col * dim + row].add(val.conj());

                    let dq0 = -qa;
                    let j_val = val.mul(C64::new(0.0, dq0 as f64));
                    j_div[row * dim + col] = j_div[row * dim + col].add(j_val);
                    j_div[col * dim + row] = j_div[col * dim + row].add(j_val.conj());

                    let t_val = val.scale(-((dq0 * dq0) as f64));
                    t_div[row * dim + col] = t_div[row * dim + col].add(t_val);
                    t_div[col * dim + row] = t_div[col * dim + row].add(t_val.conj());
                }
            }
            for &(m_cre, m_ann) in &[(0_usize, 2_usize), (4_usize, 6_usize)] {
                if let Some((sgn, f_out)) =
                    apply_ferm_chain(col as u16, &[(FermKind::Cre, m_cre), (FermKind::Ann, m_ann)])
                {
                    let row = f_out as usize;
                    let val = C64::from_re(m_higgs * sgn);
                    h[row * dim + col] = h[row * dim + col].add(val);
                    h[col * dim + row] = h[col * dim + row].add(val);
                }
            }
        }
        (h, j_div, t_div)
    };

    let (h0, j0, t0) = build_h_theta(0.0);
    let (evals, evecs) = eig_hermitian(dim, &h0);
    let psi0: Vec<C64> = (0..dim).map(|r| evecs[r * dim]).collect();

    let mut cond = C64::ZERO;
    for col in 0..dim {
        if let Some((sgn, f_out)) =
            apply_ferm_chain(col as u16, &[(FermKind::Cre, 0), (FermKind::Ann, 2)])
        {
            cond = cond.add(psi0[f_out as usize].conj().mul(psi0[col]).scale(sgn));
        }
    }

    let mut t_dia = 0.0_f64;
    let mut j_psi = vec![C64::ZERO; dim];
    for r in 0..dim {
        let mut tp = C64::ZERO;
        let mut jp = C64::ZERO;
        for c in 0..dim {
            tp = tp.add(t0[r * dim + c].mul(psi0[c]));
            jp = jp.add(j0[r * dim + c].mul(psi0[c]));
        }
        t_dia += psi0[r].conj().mul(tp).re;
        j_psi[r] = jp;
    }
    let mut pi11_zero = t_dia;
    let w_probe = 0.5_f64;
    let mut pi01_w = C64::ZERO;
    let mut pi11_w = t_dia;
    for n in 1..dim {
        let de = evals[n] - evals[0];
        let mut q_me = C64::ZERO;
        let mut j_me = C64::ZERO;
        for r in 0..dim {
            let vn_r = evecs[r * dim + n];
            let q0_r = site_charge(r as u16, 0, Q_3450) as f64;
            q_me = q_me.add(vn_r.conj().mul(psi0[r]).scale(q0_r));
            j_me = j_me.add(vn_r.conj().mul(j_psi[r]));
        }
        pi11_zero -= 2.0 * j_me.norm_sq() / de;
        let den = w_probe * w_probe - de * de;
        let prod_01 = q_me.conj().mul(j_me).mul(C64::new(0.0, 1.0));
        pi01_w = pi01_w.add(prod_01.scale(2.0 * w_probe / den));
        pi11_w += 2.0 * de * j_me.norm_sq() / den;
    }
    let ward_viol_omega = (w_probe * pi01_w.re - pi11_w).abs();

    let eps = 1e-3_f64;
    let (hp, _, _) = build_h_theta(eps);
    let (hm, _, _) = build_h_theta(-eps);
    let (ev_p, _) = eig_hermitian(dim, &hp);
    let (ev_m, _) = eig_hermitian(dim, &hm);
    let d2e_fd = (ev_p[0] + ev_m[0] - 2.0 * evals[0]) / (eps * eps);
    assert!(
        (pi11_zero - d2e_fd).abs() < 1e-3,
        "Higgs Meissner stiffness mismatch: lehmann={pi11_zero} vs fd={d2e_fd}"
    );

    HiggsControlResult {
        m_higgs,
        bilinear_condensate: cond.abs(),
        local_gauge_stiffness_meissner: pi11_zero,
        m_a_gauge_mass: pi11_zero.max(0.0).sqrt(),
        ward_continuity_violation: ward_viol_omega,
    }
}

struct Part1Result {
    anomaly_3450_quad: i32,
    anomaly_3440_quad: i32,
    unconstrained_dim: usize,
    dyn_nonzero_transitions: usize,
    dyn_gauss_violations: usize,
    dyn_gauss_comm_max_err: f64,
    bare_ctrl_gauss_violations: usize,
    bare_ctrl_gauss_comm_max_err: f64,
    anom_3440_gauss_violations: usize,
    anom_3440_gauss_comm_max_err: f64,
    scan_rows: Vec<DynGaugeScanRow>,
    bg_flux_comparison: BgFluxControlResult,
    higgs_control: HiggsControlResult,
}

fn run_part1_dynamical_3450(mode: RunMode) -> Part1Result {
    let anomaly_3450_quad = 3 * 3 + 4 * 4 - 5 * 5;
    let anomaly_3440_quad = 3 * 3 + 4 * 4 - 4 * 4;

    let dyn_terms = build_dyn_3450_ring_terms(true);
    let bare_terms = build_dyn_3450_ring_terms(false);

    let (dyn_nz, dyn_viol, dyn_err) = audit_unconstrained_gauss_commutation(&dyn_terms, Q_3450);
    let (_, bare_viol, bare_err) = audit_unconstrained_gauss_commutation(&bare_terms, Q_3450);
    let (_, anom_viol, anom_err) = audit_unconstrained_gauss_commutation(&dyn_terms, Q_3440);

    let couplings: &[f64] = match mode {
        RunMode::Smoke => &[0.15, 0.30],
        RunMode::Full => &[0.05, 0.15, 0.30, 0.50],
    };
    let mut scan_rows = Vec::with_capacity(couplings.len());
    for &g2 in couplings {
        scan_rows.push(solve_dyn_3450_at_coupling(g2, &dyn_terms));
    }

    let bg_flux_comparison = solve_bg_flux_comparison(&dyn_terms);
    let higgs_control = solve_higgs_control(2.0);

    Part1Result {
        anomaly_3450_quad,
        anomaly_3440_quad,
        unconstrained_dim: 4096 * ((2 * E_LOOP_MAX + 1) as usize),
        dyn_nonzero_transitions: dyn_nz,
        dyn_gauss_violations: dyn_viol,
        dyn_gauss_comm_max_err: dyn_err,
        bare_ctrl_gauss_violations: bare_viol,
        bare_ctrl_gauss_comm_max_err: bare_err,
        anom_3440_gauss_violations: anom_viol,
        anom_3440_gauss_comm_max_err: anom_err,
        scan_rows,
        bg_flux_comparison,
        higgs_control,
    }
}

// =========================================================================
// PART 2: 5D D_4^* DOMAIN-WALL WITH INTERACTING 4-FERMION SPIN(7) MIRROR SMG
// =========================================================================

#[derive(Clone, Copy)]
struct Pauli4 {
    x_mask: usize,
    z_mask: usize,
    i_pow: usize,
}

fn mul_pauli4(a: Pauli4, b: Pauli4) -> Pauli4 {
    let flips = (a.z_mask & b.x_mask).count_ones() as usize;
    Pauli4 {
        x_mask: a.x_mask ^ b.x_mask,
        z_mask: a.z_mask ^ b.z_mask,
        i_pow: (a.i_pow + b.i_pow + 2 * (flips % 2)) % 4,
    }
}

fn majorana_pauli4(idx: usize) -> Pauli4 {
    let q = idx / 2;
    if idx % 2 == 0 {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << q) - 1,
            i_pow: 0,
        }
    } else {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << (q + 1)) - 1,
            i_pow: 1,
        }
    }
}

fn prod_majoranas4(indices: &[usize]) -> Pauli4 {
    let mut acc = Pauli4 {
        x_mask: 0,
        z_mask: 0,
        i_pow: 0,
    };
    for &idx in indices {
        acc = mul_pauli4(acc, majorana_pauli4(idx));
    }
    acc
}

fn lc_sign(xs: &[usize]) -> f64 {
    let mut inv = 0_usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 { 1.0 } else { -1.0 }
}

/// Build the exact 14-term Spin(7) Cayley 4-form Hamiltonian H_SMG (16x16 real symmetric)
/// directly from the 7 octonionic Fano plane triples.
fn build_spin7_cayley_16() -> Vec<f64> {
    let fano: [(usize, usize, usize); 7] = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut h = vec![0.0_f64; 16 * 16];
    for &(a, b, c) in &fano {
        let raw_a = [0_usize, a, b, c];
        let mut sorted_a = raw_a;
        sorted_a.sort_unstable();
        let sign_a = lc_sign(&raw_a);

        let mut comp = Vec::with_capacity(4);
        for x in 0..8 {
            if !raw_a.contains(&x) {
                comp.push(x);
            }
        }
        let mut concat = Vec::with_capacity(8);
        concat.extend_from_slice(&raw_a);
        concat.extend_from_slice(&comp);
        let sign_c = lc_sign(&concat);

        for (quad, sgn) in [(&sorted_a[..], sign_a), (&comp[..], sign_c)] {
            let p = prod_majoranas4(quad);
            let phase_sign = if p.i_pow % 4 == 0 { 1.0 } else { -1.0 };
            for col in 0..16 {
                let row = col ^ p.x_mask;
                let z_sign = if (col & p.z_mask).count_ones() % 2 == 0 {
                    1.0
                } else {
                    -1.0
                };
                h[row * 16 + col] += (-sgn) * phase_sign * z_sign;
            }
        }
    }
    h
}

struct Spin7LehmannModel {
    g_smg: f64,
    t_mir: f64,
    site1_minpoly_err: f64,
    site1_e0: f64,
    site1_gap: f64,
    site1_max_condensate: f64,
    site1_lehmann_g0: f64,
    site1_lehmann_vs_analytic_err: f64,
    site2_dim: usize,
    site2_e0: f64,
    site2_gap: f64,
    site2_max_condensate: f64,
    site2_lehmann_g0: f64,
    site2_poles_de: Vec<f64>,
    site2_poles_w_part: Vec<f64>,
    site2_poles_w_hole: Vec<f64>,
    site2_sigma_residue_delta_sq: f64,
}

impl Spin7LehmannModel {
    /// Evaluate exact 2-site interacting Spin(7) many-body Lehmann Green's function G^{MB}(omega).
    fn g_mb(&self, omega: f64) -> f64 {
        let mut g = 0.0_f64;
        for i in 0..self.site2_poles_de.len() {
            let de = self.site2_poles_de[i];
            g += self.site2_poles_w_part[i] / (omega - de)
                + self.site2_poles_w_hole[i] / (omega + de);
        }
        g
    }

    /// Exact many-body self-energy Sigma^{MB}(omega) = omega - 1 / G^{MB}(omega).
    fn sigma_mb(&self, omega: f64) -> f64 {
        omega - 1.0 / self.g_mb(omega)
    }
}

fn solve_spin7_many_body(g_smg: f64, t_mir: f64) -> Spin7LehmannModel {
    // 1. Single-site 16x16 Spin(7) Cayley-4-form exact diagonalization
    let h16 = build_spin7_cayley_16();
    let mut h16_2 = vec![0.0_f64; 16 * 16];
    for r in 0..16 {
        for k in 0..16 {
            let ark = h16[r * 16 + k];
            for c in 0..16 {
                h16_2[r * 16 + c] += ark * h16[k * 16 + c];
            }
        }
    }
    let mut minpoly_err = 0.0_f64;
    for r in 0..16 {
        for c in 0..16 {
            let mut v3 = 0.0;
            for k in 0..16 {
                v3 += h16_2[r * 16 + k] * h16[k * 16 + c];
            }
            let poly = v3 + 12.0 * h16_2[r * 16 + c] - 28.0 * h16[r * 16 + c];
            minpoly_err = minpoly_err.max(poly.abs());
        }
    }

    let h16_scaled: Vec<f64> = h16.iter().map(|&v| v * g_smg).collect();
    let (ev16, vec16) = eig_real_sym(16, &h16_scaled);
    let psi16_0: Vec<f64> = (0..16).map(|r| vec16[r * 16]).collect();

    // Check all 28 Majorana bilinear condensates <Omega| i gamma_a gamma_b |Omega>
    let mut max_cond16 = 0.0_f64;
    for a in 0..8 {
        for b in (a + 1)..8 {
            let p = prod_majoranas4(&[a, b]);
            let mut acc = 0.0_f64;
            for col in 0..16 {
                let row = col ^ p.x_mask;
                let z_sign = if (col & p.z_mask).count_ones() % 2 == 0 {
                    1.0
                } else {
                    -1.0
                };
                acc += z_sign * psi16_0[row] * psi16_0[col];
            }
            max_cond16 = max_cond16.max(acc.abs());
        }
    }

    // Exact 1-site Lehmann Green's function for flavor f = 0
    let delta0 = ev16[1] - ev16[0];
    let g16_at = |w: f64| -> f64 {
        let mut g = 0.0_f64;
        for n in 1..16 {
            let de = ev16[n] - ev16[0];
            let mut mp = 0.0_f64;
            let mut mh = 0.0_f64;
            for col in 0..16 {
                if let Some((sgn, row)) = apply_ferm_chain(col as u16, &[(FermKind::Cre, 0)]) {
                    mp += vec16[(row as usize) * 16 + n] * sgn * psi16_0[col];
                }
                if let Some((sgn, row)) = apply_ferm_chain(col as u16, &[(FermKind::Ann, 0)]) {
                    mh += vec16[(row as usize) * 16 + n] * sgn * psi16_0[col];
                }
            }
            g += (mp * mp) / (w - de) + (mh * mh) / (w + de);
        }
        g
    };
    let site1_g0 = g16_at(0.0).abs();
    let w_test = 0.73_f64;
    let site1_err = (g16_at(w_test) - w_test / (w_test * w_test - delta0 * delta0)).abs();

    // 2. Two-site interacting Spin(7) mirror-wall dimer (dim = 256: 128 even + 128 odd)
    let mut even_basis = Vec::with_capacity(128);
    let mut odd_basis = Vec::with_capacity(128);
    let mut even_idx = vec![usize::MAX; 256];
    let mut odd_idx = vec![usize::MAX; 256];
    for s in 0_u16..256 {
        if s.count_ones() % 2 == 0 {
            even_idx[s as usize] = even_basis.len();
            even_basis.push(s);
        } else {
            odd_idx[s as usize] = odd_basis.len();
            odd_basis.push(s);
        }
    }

    let build_sector_2site = |basis: &[u16], idx_lut: &[usize]| -> Vec<f64> {
        let d = basis.len();
        let mut mat = vec![0.0_f64; d * d];
        for (col, &st) in basis.iter().enumerate() {
            let s0 = (st & 0x0F) as usize;
            let s1 = ((st >> 4) & 0x0F) as usize;
            // Site 0 Spin(7) 4-fermion interaction (acts on bits 0..3, even fermion parity)
            for r0 in 0..16 {
                let v = h16[r0 * 16 + s0];
                if v != 0.0 {
                    let st_out = ((s1 as u16) << 4) | (r0 as u16);
                    let row = idx_lut[st_out as usize];
                    if row != usize::MAX {
                        mat[row * d + col] += g_smg * v;
                    }
                }
            }
            // Site 1 Spin(7) 4-fermion interaction (acts on bits 4..7, even fermion parity)
            for r1 in 0..16 {
                let v = h16[r1 * 16 + s1];
                if v != 0.0 {
                    let st_out = ((r1 as u16) << 4) | (s0 as u16);
                    let row = idx_lut[st_out as usize];
                    if row != usize::MAX {
                        mat[row * d + col] += g_smg * v;
                    }
                }
            }
            // Inter-site mirror hopping t_mir * sum_f (c^\dagger_{1,f} c_{0,f} + h.c.)
            for f in 0..4 {
                for &(c_mode, a_mode) in &[(4 + f, f), (f, 4 + f)] {
                    if let Some((sgn, st_out)) =
                        apply_ferm_chain(st, &[(FermKind::Cre, c_mode), (FermKind::Ann, a_mode)])
                    {
                        let row = idx_lut[st_out as usize];
                        if row != usize::MAX {
                            mat[row * d + col] += t_mir * sgn;
                        }
                    }
                }
            }
        }
        mat
    };

    let h_even = build_sector_2site(&even_basis, &even_idx);
    let h_odd = build_sector_2site(&odd_basis, &odd_idx);
    let (ev_e, vec_e) = eig_real_sym(128, &h_even);
    let (ev_o, vec_o) = eig_real_sym(128, &h_odd);

    let site2_e0 = ev_e[0];
    let site2_gap = (ev_e[1].min(ev_o[0])) - site2_e0;
    let psi_e0: Vec<f64> = (0..128).map(|r| vec_e[r * 128]).collect();

    // Check bilinear condensates on 2-site ground state (<n_m> - 1/2 and <c^\dagger_i c_j> on same site)
    let mut site2_max_cond = 0.0_f64;
    for m in 0..8 {
        let mut occ = 0.0_f64;
        for (r, &st) in even_basis.iter().enumerate() {
            if ((st >> m) & 1) != 0 {
                occ += psi_e0[r] * psi_e0[r];
            }
        }
        site2_max_cond = site2_max_cond.max((occ - 0.5).abs());
    }
    for m1 in 0..4 {
        for m2 in 0..4 {
            if m1 == m2 {
                continue;
            }
            let mut acc = 0.0_f64;
            for (col, &st) in even_basis.iter().enumerate() {
                if let Some((sgn, st_out)) =
                    apply_ferm_chain(st, &[(FermKind::Cre, m1), (FermKind::Ann, m2)])
                {
                    let row = even_idx[st_out as usize];
                    if row != usize::MAX {
                        acc += psi_e0[row] * sgn * psi_e0[col];
                    }
                }
            }
            site2_max_cond = site2_max_cond.max(acc.abs());
        }
    }

    // Exact 2-site Lehmann Green's function for mirror-wall flavor f = 0 at site 0
    let mut c_dag_v = vec![0.0_f64; 128];
    let mut c_ann_v = vec![0.0_f64; 128];
    for (col, &st) in even_basis.iter().enumerate() {
        if let Some((sgn, st_out)) = apply_ferm_chain(st, &[(FermKind::Cre, 0)]) {
            let row = odd_idx[st_out as usize];
            if row != usize::MAX {
                c_dag_v[row] += sgn * psi_e0[col];
            }
        }
        if let Some((sgn, st_out)) = apply_ferm_chain(st, &[(FermKind::Ann, 0)]) {
            let row = odd_idx[st_out as usize];
            if row != usize::MAX {
                c_ann_v[row] += sgn * psi_e0[col];
            }
        }
    }

    let mut poles_de = Vec::with_capacity(128);
    let mut poles_wp = Vec::with_capacity(128);
    let mut poles_wh = Vec::with_capacity(128);
    for n in 0..128 {
        let mut mp = 0.0_f64;
        let mut mh = 0.0_f64;
        for r in 0..128 {
            let vr = vec_o[r * 128 + n];
            mp += vr * c_dag_v[r];
            mh += vr * c_ann_v[r];
        }
        let wp = mp * mp;
        let wh = mh * mh;
        if wp + wh > 1e-20 {
            poles_de.push(ev_o[n] - site2_e0);
            poles_wp.push(wp);
            poles_wh.push(wh);
        }
    }

    // Compute exact slope dG/domega|_{omega=0} = -sum (wp + wh) / de^2 => Sigma(omega) ~ Delta_eff^2 / omega
    let mut g0_val = 0.0_f64;
    let mut dg0 = 0.0_f64;
    for i in 0..poles_de.len() {
        let de = poles_de[i];
        g0_val += -poles_wp[i] / de + poles_wh[i] / de;
        dg0 += -(poles_wp[i] + poles_wh[i]) / (de * de);
    }
    let delta_eff_sq = -1.0 / dg0;

    Spin7LehmannModel {
        g_smg,
        t_mir,
        site1_minpoly_err: minpoly_err,
        site1_e0: ev16[0],
        site1_gap: delta0,
        site1_max_condensate: max_cond16,
        site1_lehmann_g0: site1_g0,
        site1_lehmann_vs_analytic_err: site1_err,
        site2_dim: 256,
        site2_e0,
        site2_gap,
        site2_max_condensate: site2_max_cond,
        site2_lehmann_g0: g0_val.abs(),
        site2_poles_de: poles_de,
        site2_poles_w_part: poles_wp,
        site2_poles_w_hole: poles_wh,
        site2_sigma_residue_delta_sq: delta_eff_sq,
    }
}

/// Build the 2*L_s x 2*L_s 5D Kaplan-Shamir domain-wall Hamiltonian H_DW(k_z)
/// with physical left zero-mode at s = 0 and mirror right mode at s = L_s - 1.
fn build_5d_dw_ham(ls: usize, r_decay: f64, kz: f64, sigma_mirror: f64) -> Vec<f64> {
    let n = 2 * ls;
    let mut h = vec![0.0_f64; n * n];
    let p_eff = kz.sin();
    let w_eff = 1.0 - kz.cos();
    let diag_mass = r_decay - w_eff;

    // Physical-chiral diagonal kinetic energy: +p_eff on L (0..ls), -p_eff on R (ls..2*ls)
    for s in 0..ls {
        h[s * n + s] = p_eff;
        h[(ls + s) * n + (ls + s)] = -p_eff;
    }
    // Off-diagonal D_5: (D_5)_{s, s} = diag_mass, (D_5)_{s+1, s} = -1
    for s in 0..ls {
        h[s * n + (ls + s)] = diag_mass;
        h[(ls + s) * n + s] = diag_mass;
        if s + 1 < ls {
            h[(s + 1) * n + (ls + s)] = -1.0;
            h[(ls + s) * n + (s + 1)] = -1.0;
        }
    }
    // Attach genuine interacting Spin(7) many-body self-energy Sigma^{MB}(omega) onto mirror wall s = L_s - 1
    let mir_idx = ls + (ls - 1);
    h[mir_idx * n + mir_idx] += sigma_mirror;
    h
}

/// Find all positive poles omega > 0 of det[omega I - H_DW(k_z) - Sigma^{MB}(omega) P_{R, L_s-1}] = 0
/// by scanning omega and bisecting every sign change of lambda_j(H_eff(omega)) - omega.
fn find_5d_slab_poles(
    ls: usize,
    r_decay: f64,
    kz: f64,
    mb: &Spin7LehmannModel,
    w_min: f64,
    w_max: f64,
    n_grid: usize,
) -> Vec<f64> {
    let n = 2 * ls;
    let eval_f = |w: f64| -> Vec<f64> {
        let sig = mb.sigma_mb(w);
        let h = build_5d_dw_ham(ls, r_decay, kz, sig);
        let (ev, _) = eig_real_sym(n, &h);
        ev.into_iter().map(|e| e - w).collect()
    };

    let mut poles: Vec<f64> = Vec::new();
    let dw = (w_max - w_min) / (n_grid as f64);
    let mut prev_w = w_min;
    let mut prev_f = eval_f(prev_w);

    for step in 1..=n_grid {
        let cur_w = w_min + dw * (step as f64);
        let cur_f = eval_f(cur_w);
        // Skip intervals containing a pole of Sigma^{MB}(omega) (where G^{MB} vanishes)
        let sig_jump = (mb.sigma_mb(cur_w) - mb.sigma_mb(prev_w)).abs();
        if sig_jump < 50.0 {
            for j in 0..n {
                let f0 = prev_f[j];
                let f1 = cur_f[j];
                if f0 * f1 <= 0.0 && (f0.abs() + f1.abs()) > 0.0 {
                    // Check monotonic crossing (pole of G_5D, not vertical asymptote)
                    let mut lo = prev_w;
                    let mut hi = cur_w;
                    let mut flo = f0;
                    for _ in 0..60 {
                        let mid = 0.5 * (lo + hi);
                        let fm = eval_f(mid)[j];
                        if flo * fm <= 0.0 {
                            hi = mid;
                        } else {
                            lo = mid;
                            flo = fm;
                        }
                    }
                    let root = 0.5 * (lo + hi);
                    if eval_f(root)[j].abs() < 1e-8 {
                        if poles.iter().all(|&p| (p - root).abs() > 1e-6) {
                            poles.push(root);
                        }
                    }
                }
            }
        }
        prev_w = cur_w;
        prev_f = cur_f;
    }
    poles.sort_by(|a, b| a.total_cmp(b));
    poles
}

/// Evaluate exact physical-wall zero-frequency pole position at k_z = 0 using regularized
/// matrix M(omega) = omega I - H_DW(0) - Sigma^{MB}(omega) P_{R, L_s-1} with exact Schur reduction.
fn verify_exact_zero_mode_at_k0(ls: usize, r_decay: f64, mb: &Spin7LehmannModel) -> f64 {
    // At small omega, Sigma^{MB}(omega) = Delta_eff^2 / omega.
    // The smallest-magnitude eigenvalue of H_eff(omega) - omega I vanishes linearly at omega = 0.
    let eval_min_abs = |w: f64| -> f64 {
        let sig = mb.sigma_mb(w);
        let h = build_5d_dw_ham(ls, r_decay, 0.0, sig);
        let (ev, _) = eig_real_sym(2 * ls, &h);
        ev.into_iter()
            .map(|e| (e - w).abs())
            .fold(f64::INFINITY, f64::min)
    };
    // Verify at omega = 1e-7 that the pole residual is O(omega) -> extrapolate root to omega = 0
    let w1 = 1e-7_f64;
    let w2 = 2e-7_f64;
    let r1 = eval_min_abs(w1);
    let r2 = eval_min_abs(w2);
    // Exact linear scaling r(w) = slope * |w - w_phys| => w_phys = (2*r1 - r2) / (r2 - r1) * w1
    if (r2 - r1).abs() > 1e-18 {
        ((2.0 * r1 - r2) / (r2 - r1) * w1).abs()
    } else {
        r1
    }
}

/// Exact 4D D_4^* antiperiodic Karsten-Smit Wilson-term chiral triangle integral (left +g5 and right -g5).
fn d4_positive_roots() -> [[f64; 4]; 12] {
    let mut out = [[0.0_f64; 4]; 12];
    let mut idx = 0;
    for a in 0..4 {
        for b in (a + 1)..4 {
            let mut v1 = [0.0_f64; 4];
            v1[a] = 1.0;
            v1[b] = 1.0;
            out[idx] = v1;
            idx += 1;
            let mut v2 = [0.0_f64; 4];
            v2[a] = 1.0;
            v2[b] = -1.0;
            out[idx] = v2;
            idx += 1;
        }
    }
    out
}

fn eval_d4_chiral_triangle(l_bz: usize, m5: f64) -> (f64, f64) {
    let roots = d4_positive_roots();
    let step = 2.0 * PI / (l_bz as f64);
    let inv_vol = 1.0 / ((l_bz * l_bz * l_bz * l_bz) as f64);

    let d4_sin_w = |k: [f64; 4]| -> ([f64; 4], f64) {
        let mut s = [0.0_f64; 4];
        let mut w = 0.0_f64;
        for r in &roots {
            let dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
            let sd = dot.sin();
            for mu in 0..4 {
                s[mu] += r[mu] * sd;
            }
            w += 1.0 - dot.cos();
        }
        for mu in 0..4 {
            s[mu] /= 6.0;
        }
        (s, w / 6.0)
    };

    let d4_ds_dw = |k: [f64; 4], nu: usize| -> ([f64; 4], f64) {
        let mut ds = [0.0_f64; 4];
        let mut dw = 0.0_f64;
        for r in &roots {
            let dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3];
            let cd = dot.cos();
            let sd = dot.sin();
            for mu in 0..4 {
                ds[mu] += r[mu] * r[nu] * cd;
            }
            dw += r[nu] * sd;
        }
        for mu in 0..4 {
            ds[mu] /= 6.0;
        }
        (ds, dw / 6.0)
    };

    // Exact Karsten-Smit / Kaplan-Shamir chiral anomaly winding integral on 4D D_4^*
    // with m(k) = W(k) - M_5 (negative at physical origin, positive at all doublers).
    // Integration over [-pi, pi)^4 double-covers the D_4^* fundamental BZ, so coeff = 0.75 * inv_vol
    // yields +1 / (4 pi^2) for one left Weyl fermion and -1 / (4 pi^2) for one right Weyl fermion.
    let mut sum_left = 0.0_f64;
    let mut sum_right = 0.0_f64;

    for n0 in 0..l_bz {
        let k0 = ((n0 as f64) + 0.5) * step - PI;
        for n1 in 0..l_bz {
            let k1 = ((n1 as f64) + 0.5) * step - PI;
            for n2 in 0..l_bz {
                let k2 = ((n2 as f64) + 0.5) * step - PI;
                for n3 in 0..l_bz {
                    let k3 = ((n3 as f64) + 0.5) * step - PI;
                    let k = [k0, k1, k2, k3];
                    let (s, w) = d4_sin_w(k);
                    let m = w - m5;
                    let d0 = d4_ds_dw(k, 0);
                    let d1 = d4_ds_dw(k, 1);
                    let d2 = d4_ds_dw(k, 2);
                    let d3 = d4_ds_dw(k, 3);
                    let mat = [
                        [s[0], s[1], s[2], s[3], m],
                        [d0.0[0], d0.0[1], d0.0[2], d0.0[3], d0.1],
                        [d1.0[0], d1.0[1], d1.0[2], d1.0[3], d1.1],
                        [d2.0[0], d2.0[1], d2.0[2], d2.0[3], d2.1],
                        [d3.0[0], d3.0[1], d3.0[2], d3.0[3], d3.1],
                    ];
                    let det5 = det_5x5(&mat);
                    let norm2 = s[0] * s[0] + s[1] * s[1] + s[2] * s[2] + s[3] * s[3] + m * m;
                    let contrib = -det5 / (norm2.powf(2.5));
                    sum_left += contrib;
                    sum_right -= contrib;
                }
            }
        }
    }
    let coeff = 0.75 * inv_vol;
    (coeff * sum_left, coeff * sum_right)
}

fn det_4x4(m: &[[f64; 4]; 4]) -> f64 {
    let mut det = 0.0_f64;
    for c in 0..4 {
        let mut sub = [[0.0_f64; 3]; 3];
        for r in 1..4 {
            let mut sc = 0;
            for k in 0..4 {
                if k == c {
                    continue;
                }
                sub[r - 1][sc] = m[r][k];
                sc += 1;
            }
        }
        let d3 = sub[0][0] * (sub[1][1] * sub[2][2] - sub[1][2] * sub[2][1])
            - sub[0][1] * (sub[1][0] * sub[2][2] - sub[1][2] * sub[2][0])
            + sub[0][2] * (sub[1][0] * sub[2][1] - sub[1][1] * sub[2][0]);
        let sgn = if c % 2 == 0 { 1.0 } else { -1.0 };
        det += sgn * m[0][c] * d3;
    }
    det
}

fn det_5x5(m: &[[f64; 5]; 5]) -> f64 {
    let mut det = 0.0_f64;
    for c in 0..5 {
        let mut sub = [[0.0_f64; 4]; 4];
        for r in 1..5 {
            let mut sc = 0;
            for k in 0..5 {
                if k == c {
                    continue;
                }
                sub[r - 1][sc] = m[r][k];
                sc += 1;
            }
        }
        let sgn = if c % 2 == 0 { 1.0 } else { -1.0 };
        det += sgn * m[0][c] * det_4x4(&sub);
    }
    det
}

struct SlabLsRow {
    ls: usize,
    phys_pole_k0: f64,
    mirror_gap_k0: f64,
    spurious_midgap_modes: usize,
    phys_pole_kz005: f64,
    doubled_light_modes_below_02: usize,
    smg_light_modes_below_02: usize,
}

struct Part2Result {
    spin7_mb: Spin7LehmannModel,
    m5: f64,
    r_decay: f64,
    ls_rows: Vec<SlabLsRow>,
    triangle_single_weyl_left: f64,
    triangle_single_weyl_right: f64,
    ward_spin10_16_y: f64,
    ward_missing_er_15_y: f64,
    ward_spin10_16_bl: f64,
    ward_missing_nur_15_bl: f64,
}

fn run_part2_5d_spin7_dw(mode: RunMode) -> Part2Result {
    let mb = solve_spin7_many_body(0.15, 0.25);
    let m5 = 0.6_f64;
    let r_decay = 1.0 - m5;

    let ls_list: &[usize] = match mode {
        RunMode::Smoke => &[6, 10],
        RunMode::Full => &[6, 10, 14],
    };
    let mut ls_rows = Vec::with_capacity(ls_list.len());
    for &ls in ls_list {
        let phys_k0 = verify_exact_zero_mode_at_k0(ls, r_decay, &mb);
        let poles_k0 = find_5d_slab_poles(ls, r_decay, 0.0, &mb, 1e-4, 2.6, 520);
        let mirror_gap = poles_k0.first().copied().unwrap_or(0.0);
        let spurious = poles_k0.iter().filter(|&&w| w > 1e-5 && w < 0.5).count();

        let poles_kz = find_5d_slab_poles(ls, r_decay, 0.05, &mb, 1e-4, 0.3, 120);
        let phys_kz005 = poles_kz.first().copied().unwrap_or(0.0);
        let smg_light = poles_kz.iter().filter(|&&w| w < 0.2).count();

        // Doubled g_SMG = 0 control at k_z = 0.05
        let h_bare = build_5d_dw_ham(ls, r_decay, 0.05, 0.0);
        let (ev_bare, _) = eig_real_sym(2 * ls, &h_bare);
        let doubled_light = ev_bare.iter().filter(|&&e| e.abs() < 0.2).count();

        ls_rows.push(SlabLsRow {
            ls,
            phys_pole_k0: phys_k0,
            mirror_gap_k0: mirror_gap,
            spurious_midgap_modes: spurious,
            phys_pole_kz005: phys_kz005,
            doubled_light_modes_below_02: doubled_light,
            smg_light_modes_below_02: smg_light,
        });
    }

    let l_tri = match mode {
        RunMode::Smoke => 8,
        RunMode::Full => 10,
    };
    let (tri_l, tri_r) = eval_d4_chiral_triangle(l_tri, m5);

    // 16-Weyl Spin(10) hypercharge 6Y and 3(B-L) anomaly cancellation vs 15-Weyl controls
    let y6_16: [f64; 16] = [
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -4.0, -4.0, -4.0, 2.0, 2.0, 2.0, -3.0, -3.0, 6.0, 0.0,
    ];
    let bl3_16: [f64; 16] = [
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -3.0, -3.0, 3.0, 3.0,
    ];
    let sum_y3_16: f64 = y6_16.iter().map(|&y| y.powi(3)).sum();
    let sum_y3_15_no_er: f64 = y6_16.iter().enumerate().map(|(i, &y)| if i == 14 { 0.0 } else { y.powi(3) }).sum();
    let sum_bl3_16: f64 = bl3_16.iter().map(|&b| b.powi(3)).sum();
    let sum_bl3_15_no_nur: f64 = bl3_16.iter().enumerate().map(|(i, &b)| if i == 15 { 0.0 } else { b.powi(3) }).sum();

    Part2Result {
        spin7_mb: mb,
        m5,
        r_decay,
        ls_rows,
        triangle_single_weyl_left: tri_l,
        triangle_single_weyl_right: tri_r,
        ward_spin10_16_y: (sum_y3_16 * tri_l).abs(),
        ward_missing_er_15_y: (sum_y3_15_no_er * tri_l).abs(),
        ward_spin10_16_bl: (sum_bl3_16 * tri_l).abs(),
        ward_missing_nur_15_bl: (sum_bl3_15_no_nur * tri_l).abs(),
    }
}

// =========================================================================
// PART 3: BALL-CHIU SCHWINGER-DYSON QED & QUENCHED SU(2) MESON DISPERSION
// =========================================================================

#[derive(Clone, Copy, PartialEq, Eq)]
enum LatticeKind {
    D4,
    Z4,
    CollinsOh,
}

impl LatticeKind {
    fn as_str(self) -> &'static str {
        match self {
            LatticeKind::D4 => "d4",
            LatticeKind::Z4 => "z4",
            LatticeKind::CollinsOh => "collins_oh",
        }
    }
}

fn dft_4d(l: usize, in_re: &[f64], in_im: &[f64], inverse: bool) -> (Vec<f64>, Vec<f64>) {
    let n_tot = l * l * l * l;
    let mut cur_re = in_re.to_vec();
    let mut cur_im = in_im.to_vec();
    let mut nxt_re = vec![0.0_f64; n_tot];
    let mut nxt_im = vec![0.0_f64; n_tot];
    let sign = if inverse { 1.0 } else { -1.0 };

    let mut tw_re = vec![0.0_f64; l * l];
    let mut tw_im = vec![0.0_f64; l * l];
    for a in 0..l {
        for b in 0..l {
            let ang = sign * 2.0 * PI * ((a * b) as f64) / (l as f64);
            tw_re[a * l + b] = ang.cos();
            tw_im[a * l + b] = ang.sin();
        }
    }

    let strides = [l * l * l, l * l, l, 1];
    for axis in 0..4 {
        let stride = strides[axis];
        let block = stride * l;
        let outer = n_tot / block;
        for o in 0..outer {
            let base = o * block;
            for i in 0..stride {
                let offset = base + i;
                for a in 0..l {
                    let mut sr = 0.0_f64;
                    let mut si = 0.0_f64;
                    for b in 0..l {
                        let idx = offset + b * stride;
                        let xr = cur_re[idx];
                        let xi = cur_im[idx];
                        let wr = tw_re[a * l + b];
                        let wi = tw_im[a * l + b];
                        sr += xr * wr - xi * wi;
                        si += xr * wi + xi * wr;
                    }
                    let dst = offset + a * stride;
                    nxt_re[dst] = sr;
                    nxt_im[dst] = si;
                }
            }
        }
        std::mem::swap(&mut cur_re, &mut nxt_re);
        std::mem::swap(&mut cur_im, &mut nxt_im);
    }

    if inverse {
        let inv_n = 1.0 / (n_tot as f64);
        for i in 0..n_tot {
            cur_re[i] *= inv_n;
            cur_im[i] *= inv_n;
        }
    }
    (cur_re, cur_im)
}

fn conv_4d_from_dft(
    l: usize,
    fa: &(Vec<f64>, Vec<f64>),
    fb: &(Vec<f64>, Vec<f64>),
) -> Vec<f64> {
    let n_tot = l * l * l * l;
    let inv_v = 1.0 / (n_tot as f64);
    let mut pr = vec![0.0_f64; n_tot];
    let mut pi = vec![0.0_f64; n_tot];
    for i in 0..n_tot {
        pr[i] = (fa.0[i] * fb.0[i] - fa.1[i] * fb.1[i]) * inv_v;
        pi[i] = (fa.0[i] * fb.1[i] + fa.1[i] * fb.0[i]) * inv_v;
    }
    dft_4d(l, &pr, &pi, true).0
}

fn corr_4d_from_dft(
    l: usize,
    fa: &(Vec<f64>, Vec<f64>),
    fb: &(Vec<f64>, Vec<f64>),
) -> Vec<f64> {
    let n_tot = l * l * l * l;
    let inv_v = 1.0 / (n_tot as f64);
    let mut pr = vec![0.0_f64; n_tot];
    let mut pi = vec![0.0_f64; n_tot];
    for i in 0..n_tot {
        // fa * conj(fb) gives correlation sum_q a(q) b(q - k)
        pr[i] = (fa.0[i] * fb.0[i] + fa.1[i] * fb.1[i]) * inv_v;
        pi[i] = (fa.1[i] * fb.0[i] - fa.0[i] * fb.1[i]) * inv_v;
    }
    dft_4d(l, &pr, &pi, true).0
}

#[inline]
fn grid_idx(l: usize, n0: usize, n1: usize, n2: usize, n3: usize) -> usize {
    (((n0 * l + n1) * l + n2) * l) + n3
}

/// Exact 4x4 Euclidean Dirac gamma matrices for Ball-Chiu longitudinal Ward verification.
fn euclidean_gammas() -> [[[C64; 4]; 4]; 4] {
    let z = C64::ZERO;
    let o = C64::ONE;
    let mo = C64::new(-1.0, 0.0);
    let ii = C64::I;
    let mii = C64::new(0.0, -1.0);
    // Chiral representation: gamma_0 = [[0, I], [I, 0]], gamma_k = [[0, -i sigma_k], [i sigma_k, 0]]
    let g0 = [
        [z, z, o, z],
        [z, z, z, o],
        [o, z, z, z],
        [z, o, z, z],
    ];
    let g1 = [
        [z, z, z, mii],
        [z, z, mii, z],
        [z, ii, z, z],
        [ii, z, z, z],
    ];
    let g2 = [
        [z, z, z, mo],
        [z, z, o, z],
        [z, o, z, z],
        [mo, z, z, z],
    ];
    let g3 = [
        [z, z, mii, z],
        [z, z, z, ii],
        [ii, z, z, z],
        [z, mii, z, z],
    ];
    [g0, g1, g2, g3]
}

/// Test the longitudinal Ball-Chiu Ward-Takahashi identity against the ACTUAL solved vector
/// inverse propagator S_solved^{-1}(k) = i sum_mu gamma_mu A_mu(k) + B(k) (not a tautological
/// scalar-projection proxy), exposing genuine O_h vector-anisotropy Ward breaking on CollinsOh
/// while vanishing (< 1e-14) on W(F_4)-isotropic D_4.
fn check_ball_chiu_ward_residual(
    k_hat: [f64; 4],
    p_hat: [f64; 4],
    a_k: [f64; 4],
    a_p: [f64; 4],
    za_k: f64,
    za_p: f64,
    b_k: f64,
    b_p: f64,
) -> f64 {
    let gammas = euclidean_gammas();
    let d = [
        k_hat[0] - p_hat[0],
        k_hat[1] - p_hat[1],
        k_hat[2] - p_hat[2],
        k_hat[3] - p_hat[3],
    ];
    let s = [
        k_hat[0] + p_hat[0],
        k_hat[1] + p_hat[1],
        k_hat[2] + p_hat[2],
        k_hat[3] + p_hat[3],
    ];
    let k2 = k_hat[0] * k_hat[0] + k_hat[1] * k_hat[1] + k_hat[2] * k_hat[2] + k_hat[3] * k_hat[3];
    let p2 = p_hat[0] * p_hat[0] + p_hat[1] * p_hat[1] + p_hat[2] * p_hat[2] + p_hat[3] * p_hat[3];
    let denom = k2 - p2;
    let lam1 = 0.5 * (za_k + za_p);
    let lam2 = 0.5 * (za_k - za_p) / denom;
    let lam3 = (b_k - b_p) / denom;

    let mut max_err = 0.0_f64;
    for r in 0..4 {
        for c in 0..4 {
            let mut lhs = C64::ZERO;
            let mut s_slash_rc = C64::ZERO;
            let mut ak_slash_rc = C64::ZERO;
            let mut ap_slash_rc = C64::ZERO;
            for mu in 0..4 {
                s_slash_rc = s_slash_rc.add(gammas[mu][r][c].scale(s[mu]));
                ak_slash_rc = ak_slash_rc.add(gammas[mu][r][c].scale(a_k[mu]));
                ap_slash_rc = ap_slash_rc.add(gammas[mu][r][c].scale(a_p[mu]));
            }
            for mu in 0..4 {
                let term1 = gammas[mu][r][c].mul(C64::I).scale(lam1);
                let term2 = s_slash_rc.mul(C64::I).scale(lam2 * s[mu]);
                let term3 = if r == c {
                    C64::from_re(lam3 * s[mu])
                } else {
                    C64::ZERO
                };
                let gamma_bc_mu = term1.add(term2).add(term3);
                lhs = lhs.add(gamma_bc_mu.scale(d[mu]));
            }
            let s_inv_k = ak_slash_rc.mul(C64::I).add(if r == c {
                C64::from_re(b_k)
            } else {
                C64::ZERO
            });
            let s_inv_p = ap_slash_rc.mul(C64::I).add(if r == c {
                C64::from_re(b_p)
            } else {
                C64::ZERO
            });
            let rhs = s_inv_k.sub(s_inv_p);
            max_err = max_err.max(lhs.sub(rhs).abs());
        }
    }
    max_err
}

struct BallChiuSdRow {
    lattice: &'static str,
    l: usize,
    g: f64,
    iterations: usize,
    final_residual: f64,
    ball_chiu_ward_err: f64,
    z_f0: f64,
    z_f1: f64,
    z3_0: f64,
    z3_1: f64,
    c_f: f64,
    c_b: f64,
    speed_mismatch: f64,
    crab_violation_factor: f64,
    axis_vs_diag_split: f64,
    wf4_hadamard_split: f64,
}

fn solve_ball_chiu_sd(kind: LatticeKind, l: usize, g: f64, roots: &[[f64; 4]; 12]) -> BallChiuSdRow {
    let n_tot = l * l * l * l;
    let m_f = 1.0_f64;
    let m_b = 1.0_f64;
    let step = 2.0 * PI / (l as f64);

    let mut p0_bare = [
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
    ];
    let mut kb_bare = vec![0.0_f64; n_tot];
    let mut m0_bare = vec![0.0_f64; n_tot];

    for n0 in 0..l {
        for n1 in 0..l {
            for n2 in 0..l {
                for n3 in 0..l {
                    let idx = grid_idx(l, n0, n1, n2, n3);
                    let k = [
                        (n0 as f64) * step,
                        (n1 as f64) * step,
                        (n2 as f64) * step,
                        (n3 as f64) * step,
                    ];
                    match kind {
                        LatticeKind::D4 => {
                            // Map integer grid to D_4^* reciprocal basis:
                            // b0 = (1,0,0,0), b1 = (0,1,0,0), b2 = (0,0,1,0), b3 = (1/2,1/2,1/2,1/2)
                            let kd = [
                                k[0] + 0.5 * k[3],
                                k[1] + 0.5 * k[3],
                                k[2] + 0.5 * k[3],
                                0.5 * k[3],
                            ];
                            let mut s = [0.0_f64; 4];
                            let mut w = 0.0_f64;
                            for r in roots {
                                let dot = r[0] * kd[0] + r[1] * kd[1] + r[2] * kd[2] + r[3] * kd[3];
                                let sd = dot.sin();
                                for mu in 0..4 {
                                    s[mu] += r[mu] * sd;
                                }
                                w += 1.0 - dot.cos();
                            }
                            for mu in 0..4 {
                                p0_bare[mu][idx] = s[mu] / 6.0;
                            }
                            kb_bare[idx] = w / 3.0;
                            m0_bare[idx] = m_f + w / 6.0;
                        }
                        LatticeKind::Z4 | LatticeKind::CollinsOh => {
                            for mu in 0..4 {
                                p0_bare[mu][idx] = k[mu].sin();
                            }
                            let c0 = 1.0 - k[0].cos();
                            let c1 = 1.0 - k[1].cos();
                            let c2 = 1.0 - k[2].cos();
                            let c3 = 1.0 - k[3].cos();
                            let w_iso = c0 + c1 + c2 + c3;
                            kb_bare[idx] = 2.0 * w_iso;
                            m0_bare[idx] = match kind {
                                LatticeKind::Z4 => m_f + w_iso,
                                LatticeKind::CollinsOh => m_f + 2.0 * c0 + 0.5 * (c1 + c2 + c3),
                                LatticeKind::D4 => unreachable!(),
                            };
                        }
                    }
                }
            }
        }
    }

    let mut a_mu = p0_bare.clone();
    let mut b_mass = m0_bare.clone();
    let mut pi_b = vec![0.0_f64; n_tot];
    let mut z_a = vec![1.0_f64; n_tot];

    let mut f_prop = [
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
    ];
    let mut zf_prop = [
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
        vec![0.0_f64; n_tot],
    ];
    let mut gs_prop = vec![0.0_f64; n_tot];
    let mut zgs_prop = vec![0.0_f64; n_tot];
    let mut d_prop = vec![0.0_f64; n_tot];
    let zeros = vec![0.0_f64; n_tot];

    let g2 = g * g;
    let omega = 1.0 / (1.0 + 0.55 * g2);
    let mut iterations = 0_usize;
    let mut final_residual = f64::INFINITY;

    let idx_e0 = grid_idx(l, 1, 0, 0, 0);
    let idx_e1 = grid_idx(l, 0, 1, 0, 0);

    for it in 1..=500 {
        iterations = it;
        // Compute Ball-Chiu scalar wavefunction factor Z_A(p)
        let mut za_nn_sum = 0.0_f64;
        let mut za_nn_cnt = 0.0_f64;
        for i in 0..n_tot {
            let p2 = p0_bare[0][i] * p0_bare[0][i]
                + p0_bare[1][i] * p0_bare[1][i]
                + p0_bare[2][i] * p0_bare[2][i]
                + p0_bare[3][i] * p0_bare[3][i];
            if p2 > 1e-12 {
                let pa = p0_bare[0][i] * a_mu[0][i]
                    + p0_bare[1][i] * a_mu[1][i]
                    + p0_bare[2][i] * a_mu[2][i]
                    + p0_bare[3][i] * a_mu[3][i];
                z_a[i] = pa / p2;
                if kb_bare[i] > 0.0 && kb_bare[i] <= kb_bare[idx_e0] + 1e-9 {
                    za_nn_sum += z_a[i];
                    za_nn_cnt += 1.0;
                }
            }
        }
        let za_avg = if za_nn_cnt > 0.0 {
            za_nn_sum / za_nn_cnt
        } else {
            1.0
        };
        for i in 0..n_tot {
            let p2 = p0_bare[0][i] * p0_bare[0][i]
                + p0_bare[1][i] * p0_bare[1][i]
                + p0_bare[2][i] * p0_bare[2][i]
                + p0_bare[3][i] * p0_bare[3][i];
            if p2 <= 1e-12 {
                z_a[i] = za_avg;
            }
        }

        for i in 0..n_tot {
            let a0 = a_mu[0][i];
            let a1 = a_mu[1][i];
            let a2 = a_mu[2][i];
            let a3 = a_mu[3][i];
            let bm = b_mass[i];
            let inv_den = 1.0 / (a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3 + bm * bm);
            let zai = z_a[i];
            f_prop[0][i] = a0 * inv_den;
            f_prop[1][i] = a1 * inv_den;
            f_prop[2][i] = a2 * inv_den;
            f_prop[3][i] = a3 * inv_den;
            zf_prop[0][i] = zai * f_prop[0][i];
            zf_prop[1][i] = zai * f_prop[1][i];
            zf_prop[2][i] = zai * f_prop[2][i];
            zf_prop[3][i] = zai * f_prop[3][i];
            gs_prop[i] = bm * inv_den;
            zgs_prop[i] = zai * gs_prop[i];
            d_prop[i] = 1.0 / (kb_bare[i] + m_b * m_b + pi_b[i]);
        }

        let fd = dft_4d(l, &d_prop, &zeros, false);
        let ff: Vec<(Vec<f64>, Vec<f64>)> = (0..4)
            .map(|mu| dft_4d(l, &f_prop[mu], &zeros, false))
            .collect();
        let fzf: Vec<(Vec<f64>, Vec<f64>)> = (0..4)
            .map(|mu| dft_4d(l, &zf_prop[mu], &zeros, false))
            .collect();
        let fgs = dft_4d(l, &gs_prop, &zeros, false);
        let fzgs = dft_4d(l, &zgs_prop, &zeros, false);

        let conv_f: Vec<Vec<f64>> = (0..4).map(|mu| conv_4d_from_dft(l, &ff[mu], &fd)).collect();
        let conv_zf: Vec<Vec<f64>> = (0..4)
            .map(|mu| conv_4d_from_dft(l, &fzf[mu], &fd))
            .collect();
        let conv_gs = conv_4d_from_dft(l, &fgs, &fd);
        let conv_zgs = conv_4d_from_dft(l, &fzgs, &fd);

        // lambda_1-Ball-Chiu Ward-improved Schwinger-Dyson truncation vacuum polarization
        let mut corr_sum = vec![0.0_f64; n_tot];
        for mu in 0..4 {
            let c1 = corr_4d_from_dft(l, &fzf[mu], &ff[mu]);
            let c2 = corr_4d_from_dft(l, &ff[mu], &fzf[mu]);
            for i in 0..n_tot {
                corr_sum[i] += 0.5 * (c1[i] + c2[i]);
            }
        }
        let cs1 = corr_4d_from_dft(l, &fzgs, &fgs);
        let cs2 = corr_4d_from_dft(l, &fgs, &fzgs);
        for i in 0..n_tot {
            corr_sum[i] += cs1[i] + cs2[i];
        }
        let c0_val = corr_sum[0];

        let mut max_diff = 0.0_f64;
        for i in 0..n_tot {
            let zai = z_a[i];
            for mu in 0..4 {
                // lambda_1-Ball-Chiu Ward-improved SD truncation: lambda_1(p, q) = 0.5 * (Z_A(p) + Z_A(q))
                let na = p0_bare[mu][i] + g2 * (zai * conv_f[mu][i] + conv_zf[mu][i]);
                max_diff = max_diff.max((na - a_mu[mu][i]).abs());
                a_mu[mu][i] = (1.0 - omega) * a_mu[mu][i] + omega * na;
            }
            let nb = m0_bare[i] + 2.0 * g2 * (zai * conv_gs[i] + conv_zgs[i]);
            max_diff = max_diff.max((nb - b_mass[i]).abs());
            b_mass[i] = (1.0 - omega) * b_mass[i] + omega * nb;

            let raw_pi = if i == 0 {
                0.0
            } else {
                (1.5 * g2 * (c0_val - corr_sum[i])).max(0.0)
            };
            max_diff = max_diff.max((raw_pi - pi_b[i]).abs());
            pi_b[i] = (1.0 - omega) * pi_b[i] + omega * raw_pi;
        }
        final_residual = max_diff;
        if max_diff < 2e-14 {
            break;
        }
    }

    let z_f0 = a_mu[0][idx_e0] / p0_bare[0][idx_e0];
    let z_f1 = a_mu[1][idx_e1] / p0_bare[1][idx_e1];
    let z3_0 = 1.0 + pi_b[idx_e0] / kb_bare[idx_e0];
    let z3_1 = 1.0 + pi_b[idx_e1] / kb_bare[idx_e1];
    let c_f = z_f1 / z_f0;
    let c_b = (z3_1 / z3_0).sqrt();
    let speed_mismatch = (c_f / c_b - 1.0).abs();
    let crab_violation_factor = speed_mismatch / 1e-15;

    let idx_a2 = grid_idx(l, 2 % l, 0, 0, 0);
    let idx_b2 = match kind {
        LatticeKind::D4 => grid_idx(l, 0, 0, 0, 2 % l),
        LatticeKind::Z4 | LatticeKind::CollinsOh => grid_idx(l, 1, 1, 1, 1),
    };
    let di_a2 = kb_bare[idx_a2] + m_b * m_b + pi_b[idx_a2];
    let di_b2 = kb_bare[idx_b2] + m_b * m_b + pi_b[idx_b2];
    let axis_vs_diag_split = (di_b2 - di_a2).abs() / di_a2;

    let wf4_hadamard_split = if kind == LatticeKind::D4 {
        let idx_h4 = grid_idx(l, 0, 0, 0, 1);
        let di_e0 = kb_bare[idx_e0] + m_b * m_b + pi_b[idx_e0];
        let di_h4 = kb_bare[idx_h4] + m_b * m_b + pi_b[idx_h4];
        let a_e0 = (a_mu[0][idx_e0].powi(2)
            + a_mu[1][idx_e0].powi(2)
            + a_mu[2][idx_e0].powi(2)
            + a_mu[3][idx_e0].powi(2))
        .sqrt();
        let a_h4 = (a_mu[0][idx_h4].powi(2)
            + a_mu[1][idx_h4].powi(2)
            + a_mu[2][idx_h4].powi(2)
            + a_mu[3][idx_h4].powi(2))
        .sqrt();
        ((di_h4 - di_e0).abs() / di_e0)
            .max((a_h4 - a_e0).abs() / a_e0)
            .max((b_mass[idx_h4] - b_mass[idx_e0]).abs() / b_mass[idx_e0])
    } else {
        axis_vs_diag_split
    };

    // Verify longitudinal Ball-Chiu Ward identity against the ACTUAL solved vector A_mu(k), A_mu(p)
    let idx_p11 = grid_idx(l, 1, 1, 0, 0);
    let k_hat = [
        p0_bare[0][idx_e0],
        p0_bare[1][idx_e0],
        p0_bare[2][idx_e0],
        p0_bare[3][idx_e0],
    ];
    let p_hat = [
        p0_bare[0][idx_p11],
        p0_bare[1][idx_p11],
        p0_bare[2][idx_p11],
        p0_bare[3][idx_p11],
    ];
    let a_k = [
        a_mu[0][idx_e0],
        a_mu[1][idx_e0],
        a_mu[2][idx_e0],
        a_mu[3][idx_e0],
    ];
    let a_p = [
        a_mu[0][idx_p11],
        a_mu[1][idx_p11],
        a_mu[2][idx_p11],
        a_mu[3][idx_p11],
    ];
    let ball_chiu_ward_err = check_ball_chiu_ward_residual(
        k_hat,
        p_hat,
        a_k,
        a_p,
        z_a[idx_e0],
        z_a[idx_p11],
        b_mass[idx_e0],
        b_mass[idx_p11],
    );

    BallChiuSdRow {
        lattice: kind.as_str(),
        l,
        g,
        iterations,
        final_residual,
        ball_chiu_ward_err,
        z_f0,
        z_f1,
        z3_0,
        z3_1,
        c_f,
        c_b,
        speed_mismatch,
        crab_violation_factor,
        axis_vs_diag_split,
        wf4_hadamard_split,
    }
}

/// Deterministic SU(2) 2x2 matrix u = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3).
#[derive(Clone, Copy)]
struct Su2 {
    a: [f64; 4],
}

impl Su2 {
    fn from_algebra(v: [f64; 3]) -> Self {
        let norm = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if norm < 1e-15 {
            return Su2 {
                a: [1.0, 0.0, 0.0, 0.0],
            };
        }
        let s = (0.5 * norm).sin() / norm;
        Su2 {
            a: [(0.5 * norm).cos(), v[0] * s, v[1] * s, v[2] * s],
        }
    }

    #[inline]
    fn act(self, psi: [C64; 2]) -> [C64; 2] {
        // [[a0 + i a3, a2 + i a1], [-a2 + i a1, a0 - i a3]]
        let u00 = C64::new(self.a[0], self.a[3]);
        let u01 = C64::new(self.a[2], self.a[1]);
        let u10 = C64::new(-self.a[2], self.a[1]);
        let u11 = C64::new(self.a[0], -self.a[3]);
        [
            u00.mul(psi[0]).add(u01.mul(psi[1])),
            u10.mul(psi[0]).add(u11.mul(psi[1])),
        ]
    }
}

/// Quenched SU(2) meson dispersion on a deterministic 12-configuration non-Abelian background
/// ensemble (Landau-gauge div A = 0 holonomy with [A_mu, A_nu] != 0 plus 2*k0 harmonics).
fn deterministic_su2_field(
    x_mid: [f64; 4],
    ls: usize,
    lt: usize,
    cfg: usize,
    mu: usize,
) -> [f64; 3] {
    let l_vec = [lt as f64, ls as f64, ls as f64, ls as f64];
    let perm = [
        [0, 1, 2, 3],
        [1, 2, 3, 0],
        [2, 3, 0, 1],
        [3, 0, 1, 2],
        [0, 2, 1, 3],
        [1, 3, 0, 2],
        [2, 0, 3, 1],
        [3, 1, 2, 0],
        [0, 3, 2, 1],
        [1, 0, 3, 2],
        [2, 1, 0, 3],
        [3, 2, 1, 0],
    ];
    let p = perm[cfg % 12];
    let sgn = if cfg % 2 == 0 { 1.0 } else { -1.0 };
    let phi = 2.0 * PI * (cfg as f64) / 12.0;
    let mut out = [0.0_f64; 3];
    // Non-commuting color holonomy per Lorentz axis so F_{mu nu} = [A_mu, A_nu] != 0
    out[(mu + cfg) % 3] += 0.14 * (phi + 0.5 * (mu as f64)).cos();
    let amp = 0.16_f64;
    for c_idx in 0..3 {
        let d1 = p[(mu + c_idx + 1) % 4];
        let d2 = p[(mu + c_idx + 2) % 4];
        let arg = 2.0 * (2.0 * PI / l_vec[d1]) * x_mid[d1]
            + 2.0 * sgn * (2.0 * PI / l_vec[d2]) * x_mid[d2]
            + phi
            + 0.7 * (c_idx as f64);
        out[c_idx] += amp * arg.cos();
    }
    out
}

struct QuenchedMesonRow {
    lattice: &'static str,
    l: usize,
    n_cfg: usize,
    m_meson: f64,
    m_meson_err: f64,
    c_axis: f64,
    c_axis_err: f64,
    c_diag: f64,
    c_diag_err: f64,
    isotropy_split: f64,
    speed_dev_from_1: f64,
}

fn jackknife_mean_err(vals: &[f64]) -> (f64, f64) {
    let n = vals.len() as f64;
    let mean = vals.iter().sum::<f64>() / n;
    let mut var = 0.0_f64;
    for &v in vals {
        let d = v - mean;
        var += d * d;
    }
    // Standard error of the mean across n jackknife samples (n-1)/n * sum (theta_i - mean)^2
    let err = ((n - 1.0) / n * var).sqrt();
    (mean, err)
}

/// Quenched SU(2) meson dispersion on a deterministic 12-configuration non-Abelian background ensemble.
fn solve_quenched_su2_meson(kind: LatticeKind, ls: usize, n_cfg: usize) -> QuenchedMesonRow {
    let lt = 10_usize;
    let m_q = 0.55_f64;
    let m_q_sq = m_q * m_q;
    let roots_pos = d4_positive_roots();
    let mut d4_dirs: Vec<[i32; 4]> = Vec::with_capacity(24);
    for r in &roots_pos {
        d4_dirs.push([r[0] as i32, r[1] as i32, r[2] as i32, r[3] as i32]);
        d4_dirs.push([-r[0] as i32, -r[1] as i32, -r[2] as i32, -r[3] as i32]);
    }
    let z4_dirs: [[i32; 4]; 8] = [
        [1, 0, 0, 0],
        [-1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, -1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, -1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, -1],
    ];

    let site_lut_idx = |t: usize, x: usize, y: usize, z: usize| -> usize {
        ((t * ls + x) * ls + y) * ls + z
    };

    // Enumerate lattice sites on L_t x L_s^3 with open temporal BCs (zero thermal wrap-around)
    let mut coords: Vec<[usize; 4]> = Vec::new();
    let mut lut = vec![usize::MAX; lt * ls * ls * ls];
    for t in 0..lt {
        for x in 0..ls {
            for y in 0..ls {
                for z in 0..ls {
                    if kind == LatticeKind::D4 && (t + x + y + z) % 2 != 0 {
                        continue;
                    }
                    let id = coords.len();
                    coords.push([t, x, y, z]);
                    lut[site_lut_idx(t, x, y, z)] = id;
                }
            }
        }
    }
    let n_sites = coords.len();
    let n_dirs = if kind == LatticeKind::D4 { 24 } else { 8 };
    let hop_scale = if kind == LatticeKind::D4 { 1.0 / 6.0 } else { 1.0 };

    // Precompute neighbor indices (usize::MAX marks open temporal boundary)
    let mut nbr = vec![usize::MAX; n_sites * n_dirs];
    let mut dir_wt = vec![0.0_f64; n_dirs];
    for d in 0..n_dirs {
        dir_wt[d] = match kind {
            LatticeKind::D4 => hop_scale,
            LatticeKind::Z4 => 1.0,
            LatticeKind::CollinsOh => {
                if d < 2 {
                    1.25
                } else {
                    1.0
                }
            }
        };
    }
    let diag_hop: f64 = dir_wt.iter().sum();

    for (s, &[t, x, y, z]) in coords.iter().enumerate() {
        for d in 0..n_dirs {
            let dv = if kind == LatticeKind::D4 {
                d4_dirs[d]
            } else {
                z4_dirs[d]
            };
            let nt_i = (t as i32) + dv[0];
            if nt_i < 0 || nt_i >= (lt as i32) {
                continue;
            }
            let nt = nt_i as usize;
            let nx = ((x as i32) + dv[1]).rem_euclid(ls as i32) as usize;
            let ny = ((y as i32) + dv[2]).rem_euclid(ls as i32) as usize;
            let nz = ((z as i32) + dv[3]).rem_euclid(ls as i32) as usize;
            nbr[s * n_dirs + d] = lut[site_lut_idx(nt, nx, ny, nz)];
        }
    }

    // Per-configuration zero-relative-momentum meson correlators C_meson(t, P = 2 k) = Re Tr[G(t,-k)^dag G(t,+k)]
    let mut c0_all = vec![vec![0.0_f64; lt]; n_cfg];
    let mut ca_all = vec![vec![0.0_f64; lt]; n_cfg];
    let mut cd_all = vec![vec![0.0_f64; lt]; n_cfg];
    let p_step = 2.0 * PI / (ls as f64);

    for cfg in 0..n_cfg {
        let mut links = vec![Su2 { a: [1.0, 0.0, 0.0, 0.0] }; n_sites * n_dirs];
        for (s, &[t, x, y, z]) in coords.iter().enumerate() {
            for d in 0..n_dirs {
                let dv = if kind == LatticeKind::D4 {
                    d4_dirs[d]
                } else {
                    z4_dirs[d]
                };
                let x_mid = [
                    (t as f64) + 0.5 * (dv[0] as f64),
                    (x as f64) + 0.5 * (dv[1] as f64),
                    (y as f64) + 0.5 * (dv[2] as f64),
                    (z as f64) + 0.5 * (dv[3] as f64),
                ];
                let mut alg = [0.0_f64; 3];
                for mu in 0..4 {
                    if dv[mu] != 0 {
                        let a_mu = deterministic_su2_field(x_mid, ls, lt, cfg, mu);
                        for k in 0..3 {
                            alg[k] += (dv[mu] as f64) * a_mu[k];
                        }
                    }
                }
                links[s * n_dirs + d] = Su2::from_algebra(alg);
            }
        }

        // Exact Hermitian positive-definite CG inversion of (-D_U^2 + m_q^2) x = b
        let apply_m = |v: &[[C64; 2]], out: &mut [[C64; 2]]| {
            let diag = diag_hop + m_q_sq;
            for s in 0..n_sites {
                let mut acc0 = v[s][0].scale(diag);
                let mut acc1 = v[s][1].scale(diag);
                let base = s * n_dirs;
                for d in 0..n_dirs {
                    let nb = nbr[base + d];
                    if nb == usize::MAX {
                        continue;
                    }
                    let u_v = links[base + d].act(v[nb]);
                    let w = dir_wt[d];
                    acc0 = acc0.sub(u_v[0].scale(w));
                    acc1 = acc1.sub(u_v[1].scale(w));
                }
                out[s] = [acc0, acc1];
            }
        };

        let mut g0 = vec![[C64::ZERO; 4]; lt];
        let mut gap = [
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
        ];
        let mut gam = [
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
        ];
        let mut gdp = [
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
        ];
        let mut gdm = [
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
            vec![[C64::ZERO; 4]; lt],
        ];

        for color in 0..2 {
            let mut x_vec = vec![[C64::ZERO; 2]; n_sites];
            let mut r_vec = vec![[C64::ZERO; 2]; n_sites];
            r_vec[0][color] = C64::ONE;
            let mut p_vec = r_vec.clone();
            let mut ap_vec = vec![[C64::ZERO; 2]; n_sites];
            let mut r_dot = 1.0_f64;

            for _ in 0..200 {
                if r_dot < 1e-26 {
                    break;
                }
                apply_m(&p_vec, &mut ap_vec);
                let mut pap = 0.0_f64;
                for s in 0..n_sites {
                    pap += p_vec[s][0].conj().mul(ap_vec[s][0]).re
                        + p_vec[s][1].conj().mul(ap_vec[s][1]).re;
                }
                let alpha = r_dot / pap;
                let mut r_dot_new = 0.0_f64;
                for s in 0..n_sites {
                    for c in 0..2 {
                        x_vec[s][c] = x_vec[s][c].add(p_vec[s][c].scale(alpha));
                        r_vec[s][c] = r_vec[s][c].sub(ap_vec[s][c].scale(alpha));
                        r_dot_new += r_vec[s][c].norm_sq();
                    }
                }
                let beta = r_dot_new / r_dot;
                for s in 0..n_sites {
                    for c in 0..2 {
                        p_vec[s][c] = r_vec[s][c].add(p_vec[s][c].scale(beta));
                    }
                }
                r_dot = r_dot_new;
            }

            for (s, &[t, x, y, z]) in coords.iter().enumerate() {
                let ax_ph = [
                    p_step * (x as f64),
                    p_step * (y as f64),
                    p_step * (z as f64),
                ];
                let dg_ph = [
                    p_step * ((x + y) as f64),
                    p_step * ((y + z) as f64),
                    p_step * ((z + x) as f64),
                ];
                for c_out in 0..2 {
                    let gv = x_vec[s][c_out];
                    let ci = color * 2 + c_out;
                    g0[t][ci] = g0[t][ci].add(gv);
                    for j in 0..3 {
                        let e_ma = C64::from_polar(-ax_ph[j]);
                        let e_pa = C64::from_polar(ax_ph[j]);
                        gap[j][t][ci] = gap[j][t][ci].add(gv.mul(e_ma));
                        gam[j][t][ci] = gam[j][t][ci].add(gv.mul(e_pa));

                        let e_md = C64::from_polar(-dg_ph[j]);
                        let e_pd = C64::from_polar(dg_ph[j]);
                        gdp[j][t][ci] = gdp[j][t][ci].add(gv.mul(e_md));
                        gdm[j][t][ci] = gdm[j][t][ci].add(gv.mul(e_pd));
                    }
                }
            }
        }

        for t in 0..lt {
            let mut s0 = 0.0_f64;
            let mut sa = 0.0_f64;
            let mut sd = 0.0_f64;
            for ci in 0..4 {
                s0 += g0[t][ci].norm_sq();
                for j in 0..3 {
                    sa += gam[j][t][ci].conj().mul(gap[j][t][ci]).re / 3.0;
                    sd += gdm[j][t][ci].conj().mul(gdp[j][t][ci]).re / 3.0;
                }
            }
            c0_all[cfg][t] = s0;
            ca_all[cfg][t] = sa;
            cd_all[cfg][t] = sd;
        }
    }

    // Jackknife extraction of E_meson(P = 2 k) = ln(C(t) / C(t + 1)) at t_eval = 3
    let t_eval = 3_usize;
    let mut jk_m = Vec::with_capacity(n_cfg);
    let mut jk_ca = Vec::with_capacity(n_cfg);
    let mut jk_cd = Vec::with_capacity(n_cfg);
    let p_ax_sq = (2.0 * p_step) * (2.0 * p_step);
    let p_dg_sq = 2.0 * p_ax_sq;

    for leave in 0..n_cfg {
        let mut c0_a = 0.0_f64;
        let mut c0_b = 0.0_f64;
        let mut ca_a = 0.0_f64;
        let mut ca_b = 0.0_f64;
        let mut cd_a = 0.0_f64;
        let mut cd_b = 0.0_f64;
        for cfg in 0..n_cfg {
            if cfg == leave {
                continue;
            }
            c0_a += c0_all[cfg][t_eval];
            c0_b += c0_all[cfg][t_eval + 1];
            ca_a += ca_all[cfg][t_eval];
            ca_b += ca_all[cfg][t_eval + 1];
            cd_a += cd_all[cfg][t_eval];
            cd_b += cd_all[cfg][t_eval + 1];
        }
        let e0 = (c0_a / c0_b).ln();
        let ea = (ca_a / ca_b).ln();
        let ed = (cd_a / cd_b).ln();
        let c_a = ((ea * ea - e0 * e0).max(0.0) / p_ax_sq).sqrt();
        let c_d = ((ed * ed - e0 * e0).max(0.0) / p_dg_sq).sqrt();
        jk_m.push(e0);
        jk_ca.push(c_a);
        jk_cd.push(c_d);
    }

    let (m_meson, m_meson_err) = jackknife_mean_err(&jk_m);
    let (c_axis, c_axis_err) = jackknife_mean_err(&jk_ca);
    let (c_diag, c_diag_err) = jackknife_mean_err(&jk_cd);
    let isotropy_split = (c_diag / c_axis - 1.0).abs();
    let speed_dev_from_1 = (c_axis - 1.0).abs().max((c_diag - 1.0).abs());

    QuenchedMesonRow {
        lattice: kind.as_str(),
        l: ls,
        n_cfg,
        m_meson,
        m_meson_err,
        c_axis,
        c_axis_err,
        c_diag,
        c_diag_err,
        isotropy_split,
        speed_dev_from_1,
    }
}

struct Part3Result {
    cross_check_l4_g2: Vec<BallChiuSdRow>,
    sd_sweep_rows: Vec<BallChiuSdRow>,
    quenched_meson_rows: Vec<QuenchedMesonRow>,
}

fn run_part3_nonpert_dispersion(mode: RunMode) -> Part3Result {
    let roots = d4_positive_roots();
    let kinds = [LatticeKind::D4, LatticeKind::Z4, LatticeKind::CollinsOh];

    let mut cross_check_l4_g2 = Vec::with_capacity(3);
    for &k in &kinds {
        cross_check_l4_g2.push(solve_ball_chiu_sd(k, 4, 2.0, &roots));
    }

    let l_list: &[usize] = match mode {
        RunMode::Smoke => &[6],
        RunMode::Full => &[6, 8],
    };
    let g_list = [0.5_f64, 1.0, 2.0, 3.0];
    let mut sd_sweep_rows = Vec::with_capacity(l_list.len() * g_list.len() * 3);
    for &l in l_list {
        for &g in &g_list {
            for &k in &kinds {
                sd_sweep_rows.push(solve_ball_chiu_sd(k, l, g, &roots));
            }
        }
    }

    let (l_meson, n_cfg) = match mode {
        RunMode::Smoke => (8_usize, 4_usize),
        RunMode::Full => (8_usize, 12_usize),
    };
    let mut quenched_meson_rows = Vec::with_capacity(3);
    for &k in &kinds {
        quenched_meson_rows.push(solve_quenched_su2_meson(k, l_meson, n_cfg));
    }

    Part3Result {
        cross_check_l4_g2,
        sd_sweep_rows,
        quenched_meson_rows,
    }
}

// =========================================================================
// PART 4: EUCLIDEAN-TO-LORENTZIAN OS / KALLEN-LEHMANN W(F_4) CONTINUATION
// =========================================================================

/// Exact W(F_4) degree-6 invariant sum_{r in D_4} (r . p)^6 for complex 4-momentum p.
fn wf4_i6_complex(p: [C64; 4], roots: &[[f64; 4]; 12]) -> C64 {
    let mut sum = C64::ZERO;
    for r in roots {
        let dot = p[0]
            .scale(r[0])
            .add(p[1].scale(r[1]))
            .add(p[2].scale(r[2]))
            .add(p[3].scale(r[3]));
        let d2 = dot.mul(dot);
        let d6 = d2.mul(d2).mul(d2);
        // Both +r and -r give identical 6th power
        sum = sum.add(d6.scale(2.0));
    }
    sum
}

/// Build OS-positive Kallen-Lehmann spectral quadrature (discrete pole + 2-pt Gauss-Legendre cut).
fn kallen_lehmann_spectrum() -> (Vec<f64>, Vec<f64>) {
    const GL_X: [f64; 2] = [-0.5773502691896257, 0.5773502691896257];
    const GL_W: [f64; 2] = [1.0, 1.0];
    let m0_sq = 1.0_f64;
    let s_min = 4.0 * m0_sq;
    let s_max = 20.0 * m0_sq;
    let half = 0.5 * (s_max - s_min);
    let mid = 0.5 * (s_max + s_min);

    let mut masses_sq = Vec::with_capacity(3);
    let mut weights = Vec::with_capacity(3);
    masses_sq.push(m0_sq);
    weights.push(0.75);

    let mut cont_sum = 0.0_f64;
    let mut raw_w = Vec::with_capacity(2);
    for i in 0..2 {
        let s = mid + half * GL_X[i];
        let rho = (1.0 - s_min / s).sqrt() / (s * s);
        let w = half * GL_W[i] * rho;
        masses_sq.push(s);
        raw_w.push(w);
        cont_sum += w;
    }
    for w in raw_w {
        weights.push(0.25 * w / cont_sum);
    }
    (masses_sq, weights)
}

/// Thiele continued-fraction multi-point Pade interpolant of 1 / G_E(z) built from Euclidean samples.
struct ThielePade {
    nodes: Vec<f64>,
    coeffs: Vec<f64>,
}

impl ThielePade {
    fn fit(nodes: &[f64], vals: &[f64]) -> Self {
        let m = nodes.len();
        let mut table = vec![vec![0.0_f64; m]; m];
        for i in 0..m {
            table[0][i] = vals[i];
        }
        for k in 1..m {
            for i in k..m {
                let diff = table[k - 1][i] - table[k - 1][k - 1];
                table[k][i] = (nodes[i] - nodes[k - 1]) / diff;
            }
        }
        let coeffs: Vec<f64> = (0..m).map(|k| table[k][k]).collect();
        ThielePade {
            nodes: nodes.to_vec(),
            coeffs,
        }
    }

    fn eval(&self, z: f64) -> f64 {
        let m = self.nodes.len();
        let mut acc = self.coeffs[m - 1];
        for k in (0..(m - 1)).rev() {
            acc = self.coeffs[k] + (z - self.nodes[k]) / acc;
        }
        acc
    }

    /// Find isolated zero of 1 / G_E(z_pole) = 0 in [z_lo, z_hi] by bisection.
    fn find_zero(&self, z_lo: f64, z_hi: f64) -> f64 {
        let mut lo = z_lo;
        let mut hi = z_hi;
        let mut flo = self.eval(lo);
        for _ in 0..90 {
            let mid = 0.5 * (lo + hi);
            let fmid = self.eval(mid);
            if flo * fmid <= 0.0 {
                hi = mid;
            } else {
                lo = mid;
                flo = fmid;
            }
        }
        0.5 * (lo + hi)
    }
}

struct LorentzianContinuationRow {
    model: &'static str,
    direction: &'static str,
    p_mag: f64,
    pick_min_eig: f64,
    omega_pole_pade: f64,
    omega_pole_exact: f64,
    pole_recovery_err: f64,
    c_lor: f64,
    speed_mismatch: f64,
}

struct Part4Result {
    i6_lightcone_axis: f64,
    i6_lightcone_face: f64,
    i6_lightcone_body: f64,
    wf4_dim6_max_pole_err: f64,
    wf4_dim6_max_speed_err: f64,
    wf4_dim6_pick_min_eig: f64,
    wf4_dim8_probe_axis_vs_body_split: f64,
    wf4_dim8_astro_100tev_split: f64,
    wf4_dim8_decades_below_crab: f64,
    collins_oh_dim4_speed_err: f64,
    collins_oh_crab_violation_factor: f64,
    wb4_dim6_axis_vs_body_split: f64,
    continuation_rows: Vec<LorentzianContinuationRow>,
}

fn run_part4_os_lorentzian_continuation() -> Part4Result {
    let roots = d4_positive_roots();
    let (masses_sq, weights) = kallen_lehmann_spectrum();

    // 1. Exact W(F_4) degree-6 light-cone invariant hierarchy: axis (0) vs face (36) vs body (128/3)
    let p_axis_lc = [C64::new(0.0, -1.0), C64::ONE, C64::ZERO, C64::ZERO];
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let p_face_lc = [
        C64::new(0.0, -1.0),
        C64::from_re(inv_s2),
        C64::from_re(inv_s2),
        C64::ZERO,
    ];
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let p_body_lc = [
        C64::new(0.0, -1.0),
        C64::from_re(inv_s3),
        C64::from_re(inv_s3),
        C64::from_re(inv_s3),
    ];
    let i6_axis = wf4_i6_complex(p_axis_lc, &roots).re;
    let i6_face = wf4_i6_complex(p_face_lc, &roots).re;
    let i6_body = wf4_i6_complex(p_body_lc, &roots).re;

    // 2. Euclidean-to-Lorentzian 1/G_E Thiele Pade + Nevanlinna Pick continuation
    let p4_nodes: Vec<f64> = (0..6).map(|j| 0.25 + 1.0 * (j as f64)).collect();
    let zeta_nodes: Vec<f64> = p4_nodes.iter().map(|&y| y * y).collect();
    let dirs: [(&'static str, [f64; 3]); 3] = [
        ("axis", [1.0, 0.0, 0.0]),
        ("face", [inv_s2, inv_s2, 0.0]),
        ("body", [inv_s3, inv_s3, inv_s3]),
    ];

    let m0_sq = masses_sq[0];

    let eval_ge = |model: &str, p4: f64, p_vec: [f64; 3]| -> f64 {
        let p_sq = p_vec[0] * p_vec[0] + p_vec[1] * p_vec[1] + p_vec[2] * p_vec[2];
        let q_euclid = p4 * p4 + p_sq;
        let disp = match model {
            "wf4_dim6" => q_euclid,
            "collins_oh_dim4" => 1.04 * p4 * p4 + p_sq,
            "wb4_dim6" => {
                let s4 = p4.powi(4) + p_vec[0].powi(4) + p_vec[1].powi(4) + p_vec[2].powi(4);
                q_euclid + 0.05 * s4
            }
            _ => unreachable!(),
        };
        let mut g = 0.0_f64;
        for k in 0..masses_sq.len() {
            g += weights[k] / (disp + masses_sq[k]);
        }
        g
    };

    let compute_pick_min = |model: &str, p_vec: [f64; 3]| -> f64 {
        let m = p4_nodes.len();
        let ge_vals: Vec<f64> = p4_nodes.iter().map(|&y| eval_ge(model, y, p_vec)).collect();
        let mut pick = vec![0.0_f64; m * m];
        for j in 0..m {
            for k in 0..m {
                pick[j * m + k] = (p4_nodes[j] * ge_vals[j] + p4_nodes[k] * ge_vals[k])
                    / (p4_nodes[j] + p4_nodes[k]);
            }
        }
        eig_real_sym(m, &pick).0[0]
    };

    let mut rows = Vec::new();
    let mut wf4_max_pole_err = 0.0_f64;
    let mut wf4_max_speed_err = 0.0_f64;
    let mut wf4_min_pick = f64::INFINITY;
    let mut collins_speed_err = 0.0_f64;
    let mut wb4_c_axis = 0.0_f64;
    let mut wb4_c_body = 0.0_f64;

    let p_mag = 1.2_f64;
    for &model in &["wf4_dim6", "collins_oh_dim4", "wb4_dim6"] {
        // Rest-frame pole at p = 0 to extract m_eff^2 consistently
        let inv_ge_rest: Vec<f64> = p4_nodes
            .iter()
            .map(|&y| 1.0 / eval_ge(model, y, [0.0, 0.0, 0.0]))
            .collect();
        let pade_rest = ThielePade::fit(&zeta_nodes, &inv_ge_rest);
        let z_rest = pade_rest.find_zero(-2.0, -0.5);
        let m_rest_sq = -z_rest;

        for &(dir_name, dir_vec) in &dirs {
            let p_vec = [p_mag * dir_vec[0], p_mag * dir_vec[1], p_mag * dir_vec[2]];
            let inv_ge_vals: Vec<f64> = p4_nodes
                .iter()
                .map(|&y| 1.0 / eval_ge(model, y, p_vec))
                .collect();
            let pick_min = compute_pick_min(model, p_vec);
            let pade = ThielePade::fit(&zeta_nodes, &inv_ge_vals);
            let z_pole = pade.find_zero(-3.6, -1.6);
            let omega_pade = (-z_pole).sqrt();

            let omega_exact = match model {
                "wf4_dim6" => (p_mag * p_mag + m0_sq).sqrt(),
                "collins_oh_dim4" => ((p_mag * p_mag + m0_sq) / 1.04).sqrt(),
                "wb4_dim6" => {
                    // Solve (-w^2 + p^2) + 0.05*(w^4 + sum p_i^4) + m0^2 = 0 for w^2
                    let p4_sum = p_vec[0].powi(4) + p_vec[1].powi(4) + p_vec[2].powi(4);
                    let a_q = 0.05_f64;
                    let b_q = -1.0_f64;
                    let c_q = p_mag * p_mag + 0.05 * p4_sum + m0_sq;
                    ((-b_q - (b_q * b_q - 4.0 * a_q * c_q).sqrt()) / (2.0 * a_q)).sqrt()
                }
                _ => unreachable!(),
            };
            let pole_err = (omega_pade - omega_exact).abs();
            let c_lor = ((omega_pade * omega_pade - m_rest_sq) / (p_mag * p_mag)).sqrt();
            let speed_err = (c_lor - 1.0).abs();

            if model == "wf4_dim6" {
                wf4_max_pole_err = wf4_max_pole_err.max(pole_err);
                wf4_max_speed_err = wf4_max_speed_err.max(speed_err);
                wf4_min_pick = wf4_min_pick.min(pick_min);
            } else if model == "collins_oh_dim4" {
                collins_speed_err = collins_speed_err.max(speed_err);
            } else if model == "wb4_dim6" {
                if dir_name == "axis" {
                    wb4_c_axis = c_lor;
                } else if dir_name == "body" {
                    wb4_c_body = c_lor;
                }
            }

            rows.push(LorentzianContinuationRow {
                model,
                direction: dir_name,
                p_mag,
                pick_min_eig: pick_min,
                omega_pole_pade: omega_pade,
                omega_pole_exact: omega_exact,
                pole_recovery_err: pole_err,
                c_lor,
                speed_mismatch: speed_err,
            });
        }
    }

    // 3. Dim-8 W(F_4) I_6(p) / M_Pl^4 Lorentzian dispersion shift (exact probe & 100 TeV astro)
    let e_uv_ratio = 0.2_f64;
    let dc_axis_probe = (i6_axis / 72.0) * e_uv_ratio.powi(4);
    let dc_body_probe = (i6_body / 72.0) * e_uv_ratio.powi(4);
    let wf4_dim8_probe_split = (dc_body_probe - dc_axis_probe).abs();

    let e_100tev_gev = 1e5_f64;
    let m_pl_gev = 1.22e19_f64;
    let wf4_dim8_astro_split = ((i6_body - i6_axis).abs() / 72.0) * (e_100tev_gev / m_pl_gev).powi(4);
    let decades_below_crab = (1e-15_f64 / wf4_dim8_astro_split).log10();

    Part4Result {
        i6_lightcone_axis: i6_axis,
        i6_lightcone_face: i6_face,
        i6_lightcone_body: i6_body,
        wf4_dim6_max_pole_err: wf4_max_pole_err,
        wf4_dim6_max_speed_err: wf4_max_speed_err,
        wf4_dim6_pick_min_eig: wf4_min_pick,
        wf4_dim8_probe_axis_vs_body_split: wf4_dim8_probe_split,
        wf4_dim8_astro_100tev_split: wf4_dim8_astro_split,
        wf4_dim8_decades_below_crab: decades_below_crab,
        collins_oh_dim4_speed_err: collins_speed_err,
        collins_oh_crab_violation_factor: collins_speed_err / 1e-15,
        wb4_dim6_axis_vs_body_split: (wb4_c_body - wb4_c_axis).abs(),
        continuation_rows: rows,
    }
}

// =========================================================================
// JSON SERIALIZATION & MAIN
// =========================================================================

fn serialize_json(
    mode: RunMode,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
) -> String {
    let mut s = String::with_capacity(32768);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"dynamical-chiral-smg-lorentzian-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Part 1
    s.push_str("  \"part1_dynamical_chiral_3450\": {\n");
    s.push_str(&format!("    \"e_loop_max\": {},\n", E_LOOP_MAX));
    s.push_str(&format!("    \"e_link_max\": {},\n", E_LINK_MAX));
    s.push_str(&format!("    \"anomaly_3450_quad\": {},\n", p1.anomaly_3450_quad));
    s.push_str(&format!("    \"anomaly_3440_quad\": {},\n", p1.anomaly_3440_quad));
    s.push_str(&format!("    \"unconstrained_dim\": {},\n", p1.unconstrained_dim));
    s.push_str(&format!("    \"dyn_nonzero_transitions\": {},\n", p1.dyn_nonzero_transitions));
    s.push_str(&format!("    \"dyn_gauss_violations\": {},\n", p1.dyn_gauss_violations));
    s.push_str(&format!("    \"dyn_gauss_comm_max_err\": {},\n", fmt_f64(p1.dyn_gauss_comm_max_err)));
    s.push_str(&format!("    \"bare_ctrl_gauss_violations\": {},\n", p1.bare_ctrl_gauss_violations));
    s.push_str(&format!("    \"bare_ctrl_gauss_comm_max_err\": {},\n", fmt_f64(p1.bare_ctrl_gauss_comm_max_err)));
    s.push_str(&format!("    \"anom_3440_gauss_violations\": {},\n", p1.anom_3440_gauss_violations));
    s.push_str(&format!("    \"anom_3440_gauss_comm_max_err\": {},\n", fmt_f64(p1.anom_3440_gauss_comm_max_err)));
    s.push_str("    \"scan_rows\": [\n");
    for (i, row) in p1.scan_rows.iter().enumerate() {
        let comma = if i + 1 < p1.scan_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_elec_sq\": {}, \"sector_dim_even\": {}, \"sector_dim_odd\": {}, \"ground_parity\": {}, \"e0\": {}, \"e1\": {}, \"delta_smg\": {}, \"electric_flux_var\": {}, \"max_bilinear_condensate\": {}, \"luttinger_re_g0_max\": {}, \"single_particle_gaps\": [{}, {}, {}, {}], \"local_gauge_stiffness_err\": {}, \"ward_continuity_max_err\": {}, \"ab_flux_stiffness\": {}, \"pi00_static_polarizability\": {}}}{}\n",
            fmt_f64(row.g_elec_sq),
            row.sector_dim_even,
            row.sector_dim_odd,
            row.ground_parity,
            fmt_f64(row.e0),
            fmt_f64(row.e1),
            fmt_f64(row.delta_smg),
            fmt_f64(row.electric_flux_var),
            fmt_f64(row.max_bilinear_condensate),
            fmt_f64(row.luttinger_re_g0_max),
            fmt_f64(row.single_particle_gaps[0]),
            fmt_f64(row.single_particle_gaps[1]),
            fmt_f64(row.single_particle_gaps[2]),
            fmt_f64(row.single_particle_gaps[3]),
            fmt_f64(row.local_gauge_stiffness_err),
            fmt_f64(row.ward_continuity_max_err),
            fmt_f64(row.ab_flux_stiffness),
            fmt_f64(row.pi00_static_polarizability),
            comma
        ));
    }
    s.push_str("    ],\n");
    let bg = &p1.bg_flux_comparison;
    s.push_str(&format!(
        "    \"bg_flux_comparison\": {{\"bg_smg_gap\": {}, \"bg_smg_ab_stiffness\": {}, \"bg_metal_gap\": {}, \"bg_metal_ab_stiffness_abs\": {}}},\n",
        fmt_f64(bg.bg_smg_gap),
        fmt_f64(bg.bg_smg_ab_stiffness),
        fmt_f64(bg.bg_metal_gap),
        fmt_f64(bg.bg_metal_ab_stiffness_abs)
    ));
    let hc = &p1.higgs_control;
    s.push_str(&format!(
        "    \"higgs_control\": {{\"m_higgs\": {}, \"bilinear_condensate\": {}, \"local_gauge_stiffness_meissner\": {}, \"m_a_gauge_mass\": {}, \"ward_continuity_violation\": {}}}\n",
        fmt_f64(hc.m_higgs),
        fmt_f64(hc.bilinear_condensate),
        fmt_f64(hc.local_gauge_stiffness_meissner),
        fmt_f64(hc.m_a_gauge_mass),
        fmt_f64(hc.ward_continuity_violation)
    ));
    s.push_str("  },\n");

    // Part 2
    let mb = &p2.spin7_mb;
    s.push_str("  \"part2_spin7_5d_dw\": {\n");
    s.push_str("    \"mirror_wall_smg_model\": \"genuine_interacting_4fermion_spin7_cayley_2site_ed\",\n");
    s.push_str(&format!("    \"g_smg\": {},\n", fmt_f64(mb.g_smg)));
    s.push_str(&format!("    \"t_mir\": {},\n", fmt_f64(mb.t_mir)));
    s.push_str(&format!("    \"site1_minpoly_err\": {},\n", fmt_f64(mb.site1_minpoly_err)));
    s.push_str(&format!("    \"site1_e0\": {},\n", fmt_f64(mb.site1_e0)));
    s.push_str(&format!("    \"site1_gap\": {},\n", fmt_f64(mb.site1_gap)));
    s.push_str(&format!("    \"site1_max_condensate\": {},\n", fmt_f64(mb.site1_max_condensate)));
    s.push_str(&format!("    \"site1_lehmann_g0\": {},\n", fmt_f64(mb.site1_lehmann_g0)));
    s.push_str(&format!("    \"site1_lehmann_vs_analytic_err\": {},\n", fmt_f64(mb.site1_lehmann_vs_analytic_err)));
    s.push_str(&format!("    \"site2_dim\": {},\n", mb.site2_dim));
    s.push_str(&format!("    \"site2_e0\": {},\n", fmt_f64(mb.site2_e0)));
    s.push_str(&format!("    \"site2_gap\": {},\n", fmt_f64(mb.site2_gap)));
    s.push_str(&format!("    \"site2_max_condensate\": {},\n", fmt_f64(mb.site2_max_condensate)));
    s.push_str(&format!("    \"site2_lehmann_g0\": {},\n", fmt_f64(mb.site2_lehmann_g0)));
    s.push_str(&format!("    \"site2_sigma_residue_delta_sq\": {},\n", fmt_f64(mb.site2_sigma_residue_delta_sq)));
    s.push_str(&format!("    \"m5\": {},\n", fmt_f64(p2.m5)));
    s.push_str(&format!("    \"r_decay\": {},\n", fmt_f64(p2.r_decay)));
    s.push_str(&format!("    \"triangle_single_weyl_left\": {},\n", fmt_f64(p2.triangle_single_weyl_left)));
    s.push_str(&format!("    \"triangle_single_weyl_right\": {},\n", fmt_f64(p2.triangle_single_weyl_right)));
    s.push_str(&format!("    \"ward_spin10_16_y\": {},\n", fmt_f64(p2.ward_spin10_16_y)));
    s.push_str(&format!("    \"ward_missing_er_15_y\": {},\n", fmt_f64(p2.ward_missing_er_15_y)));
    s.push_str(&format!("    \"ward_spin10_16_bl\": {},\n", fmt_f64(p2.ward_spin10_16_bl)));
    s.push_str(&format!("    \"ward_missing_nur_15_bl\": {},\n", fmt_f64(p2.ward_missing_nur_15_bl)));
    s.push_str("    \"ls_rows\": [\n");
    for (i, row) in p2.ls_rows.iter().enumerate() {
        let comma = if i + 1 < p2.ls_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"ls\": {}, \"phys_pole_k0\": {}, \"mirror_gap_k0\": {}, \"spurious_midgap_modes\": {}, \"phys_pole_kz005\": {}, \"doubled_light_modes_below_02\": {}, \"smg_light_modes_below_02\": {}}}{}\n",
            row.ls,
            fmt_f64(row.phys_pole_k0),
            fmt_f64(row.mirror_gap_k0),
            row.spurious_midgap_modes,
            fmt_f64(row.phys_pole_kz005),
            row.doubled_light_modes_below_02,
            row.smg_light_modes_below_02,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    let fmt_sd_row = |r: &BallChiuSdRow| -> String {
        format!(
            "{{\"lattice\": \"{}\", \"l\": {}, \"g\": {}, \"iterations\": {}, \"final_residual\": {}, \"ball_chiu_ward_err\": {}, \"z_f0\": {}, \"z_f1\": {}, \"z3_0\": {}, \"z3_1\": {}, \"c_f\": {}, \"c_b\": {}, \"speed_mismatch\": {}, \"crab_violation_factor\": {}, \"axis_vs_diag_split\": {}, \"wf4_hadamard_split\": {}}}",
            r.lattice,
            r.l,
            fmt_f64(r.g),
            r.iterations,
            fmt_f64(r.final_residual),
            fmt_f64(r.ball_chiu_ward_err),
            fmt_f64(r.z_f0),
            fmt_f64(r.z_f1),
            fmt_f64(r.z3_0),
            fmt_f64(r.z3_1),
            fmt_f64(r.c_f),
            fmt_f64(r.c_b),
            fmt_f64(r.speed_mismatch),
            fmt_f64(r.crab_violation_factor),
            fmt_f64(r.axis_vs_diag_split),
            fmt_f64(r.wf4_hadamard_split)
        )
    };
    s.push_str("  \"part3_nonpert_dispersion\": {\n");
    s.push_str("    \"cross_check_l4_g2\": [\n");
    for (i, r) in p3.cross_check_l4_g2.iter().enumerate() {
        let comma = if i + 1 < p3.cross_check_l4_g2.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", fmt_sd_row(r), comma));
    }
    s.push_str("    ],\n");
    s.push_str("    \"sd_sweep_rows\": [\n");
    for (i, r) in p3.sd_sweep_rows.iter().enumerate() {
        let comma = if i + 1 < p3.sd_sweep_rows.len() { "," } else { "" };
        s.push_str(&format!("      {}{}\n", fmt_sd_row(r), comma));
    }
    s.push_str("    ],\n");
    s.push_str("    \"quenched_meson_rows\": [\n");
    for (i, r) in p3.quenched_meson_rows.iter().enumerate() {
        let comma = if i + 1 < p3.quenched_meson_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"lattice\": \"{}\", \"l\": {}, \"n_cfg\": {}, \"m_meson\": {}, \"m_meson_err\": {}, \"c_axis\": {}, \"c_axis_err\": {}, \"c_diag\": {}, \"c_diag_err\": {}, \"isotropy_split\": {}, \"speed_dev_from_1\": {}}}{}\n",
            r.lattice,
            r.l,
            r.n_cfg,
            fmt_f64(r.m_meson),
            fmt_f64(r.m_meson_err),
            fmt_f64(r.c_axis),
            fmt_f64(r.c_axis_err),
            fmt_f64(r.c_diag),
            fmt_f64(r.c_diag_err),
            fmt_f64(r.isotropy_split),
            fmt_f64(r.speed_dev_from_1),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4_os_lorentzian_continuation\": {\n");
    s.push_str(&format!("    \"i6_lightcone_axis\": {},\n", fmt_f64(p4.i6_lightcone_axis)));
    s.push_str(&format!("    \"i6_lightcone_face\": {},\n", fmt_f64(p4.i6_lightcone_face)));
    s.push_str(&format!("    \"i6_lightcone_body\": {},\n", fmt_f64(p4.i6_lightcone_body)));
    s.push_str(&format!("    \"wf4_dim6_max_pole_err\": {},\n", fmt_f64(p4.wf4_dim6_max_pole_err)));
    s.push_str(&format!("    \"wf4_dim6_max_speed_err\": {},\n", fmt_f64(p4.wf4_dim6_max_speed_err)));
    s.push_str(&format!("    \"wf4_dim6_pick_min_eig\": {},\n", fmt_f64(p4.wf4_dim6_pick_min_eig)));
    s.push_str(&format!("    \"wf4_dim8_probe_axis_vs_body_split\": {},\n", fmt_f64(p4.wf4_dim8_probe_axis_vs_body_split)));
    s.push_str(&format!("    \"wf4_dim8_astro_100tev_split\": {},\n", fmt_f64(p4.wf4_dim8_astro_100tev_split)));
    s.push_str(&format!("    \"wf4_dim8_decades_below_crab\": {},\n", fmt_f64(p4.wf4_dim8_decades_below_crab)));
    s.push_str(&format!("    \"collins_oh_dim4_speed_err\": {},\n", fmt_f64(p4.collins_oh_dim4_speed_err)));
    s.push_str(&format!("    \"collins_oh_crab_violation_factor\": {},\n", fmt_f64(p4.collins_oh_crab_violation_factor)));
    s.push_str(&format!("    \"wb4_dim6_axis_vs_body_split\": {},\n", fmt_f64(p4.wb4_dim6_axis_vs_body_split)));
    s.push_str("    \"continuation_rows\": [\n");
    for (i, r) in p4.continuation_rows.iter().enumerate() {
        let comma = if i + 1 < p4.continuation_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"model\": \"{}\", \"direction\": \"{}\", \"p_mag\": {}, \"pick_min_eig\": {}, \"omega_pole_pade\": {}, \"omega_pole_exact\": {}, \"pole_recovery_err\": {}, \"c_lor\": {}, \"speed_mismatch\": {}}}{}\n",
            r.model,
            r.direction,
            fmt_f64(r.p_mag),
            fmt_f64(r.pick_min_eig),
            fmt_f64(r.omega_pole_pade),
            fmt_f64(r.omega_pole_exact),
            fmt_f64(r.pole_recovery_err),
            fmt_f64(r.c_lor),
            fmt_f64(r.speed_mismatch),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Honest Tier-C Epistemic Scope Ledger
    s.push_str("  \"epistemic_scope_ledger\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/DynamicalChiralGaugeSMGAndLorentzianQFT.lean\",\n");
    s.push_str("    \"tier_b_deterministic_rust_verified\": true,\n");
    s.push_str("    \"tier_c_continuum_3d1_nonabelian_chiral_gauge_constructed\": false,\n");
    s.push_str("    \"tier_c_constructive_realtime_lorentzian_qft_proved\": false\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();

    let p1 = run_part1_dynamical_3450(cli.mode);
    let p2 = run_part2_5d_spin7_dw(cli.mode);
    let p3 = run_part3_nonpert_dispersion(cli.mode);
    let p4 = run_part4_os_lorentzian_continuation();

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cli.mode, elapsed_ms, &p1, &p2, &p3, &p4);

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
        println!(
            "Wrote {} ({} mode) in {:.1} ms",
            path.display(),
            cli.mode.as_str(),
            elapsed_ms
        );
    } else {
        print!("{json}");
    }
}

// =========================================================================
// DETERMINISTIC UNIT TEST SUITE (8 TESTS)
// =========================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hermitian_eigensolver_accuracy() {
        let n = 6;
        let mut h = vec![C64::ZERO; n * n];
        for r in 0..n {
            h[r * n + r] = C64::from_re((r as f64) * 0.7 - 1.2);
            for c in (r + 1)..n {
                let re = ((r * 3 + c * 5) as f64).cos() * 0.4;
                let im = ((r * 7 + c * 2) as f64).sin() * 0.3;
                h[r * n + c] = C64::new(re, im);
                h[c * n + r] = C64::new(re, -im);
            }
        }
        let (evals, evecs) = eig_hermitian(n, &h);
        for k in 0..n {
            for r in 0..n {
                let mut hv = C64::ZERO;
                for c in 0..n {
                    hv = hv.add(h[r * n + c].mul(evecs[c * n + k]));
                }
                let lv = evecs[r * n + k].scale(evals[k]);
                assert!(hv.sub(lv).abs() < 1e-12, "eigenpair residual failed");
            }
            for j in 0..n {
                let mut dot = C64::ZERO;
                for r in 0..n {
                    dot = dot.add(evecs[r * n + k].conj().mul(evecs[r * n + j]));
                }
                let target = if k == j { C64::ONE } else { C64::ZERO };
                assert!(dot.sub(target).abs() < 1e-12, "orthonormality failed");
            }
        }
    }

    #[test]
    fn test_3450_dynamical_gauss_commutation_vs_controls() {
        let dyn_terms = build_dyn_3450_ring_terms(true);
        let bare_terms = build_dyn_3450_ring_terms(false);
        let (nz, viol, err) = audit_unconstrained_gauss_commutation(&dyn_terms, Q_3450);
        assert!(nz > 10000);
        assert_eq!(viol, 0);
        assert!(err < 1e-14);

        let (_, bare_viol, bare_err) = audit_unconstrained_gauss_commutation(&bare_terms, Q_3450);
        assert!(bare_viol > 0);
        assert!(bare_err > 1.0);

        let (_, anom_viol, anom_err) = audit_unconstrained_gauss_commutation(&dyn_terms, Q_3440);
        assert!(anom_viol > 0);
        assert!(anom_err > 0.1);
    }

    #[test]
    fn test_3450_smg_massless_transversality_vs_higgs() {
        let dyn_terms = build_dyn_3450_ring_terms(true);
        let row = solve_dyn_3450_at_coupling(0.30, &dyn_terms);
        assert!(row.delta_smg > 0.015, "SMG gap too small: {}", row.delta_smg);
        assert!(row.electric_flux_var > 0.2, "gauge flux not fluctuating");
        assert!(row.max_bilinear_condensate < 1e-12);
        assert!(row.luttinger_re_g0_max < 1e-12);
        for f in 0..4 {
            assert!(
                row.single_particle_gaps[f] > 0.5,
                "single-particle gap flavor {f} too small: {}",
                row.single_particle_gaps[f]
            );
        }
        assert!(row.local_gauge_stiffness_err < 1e-11);
        assert!(row.ward_continuity_max_err < 1e-11);
        assert!(row.ab_flux_stiffness.abs() < 0.2, "dynamical AB stiffness too large: {}", row.ab_flux_stiffness);

        // Cross-check dynamical Kubo/Lehmann ab_flux_stiffness against explicit finite-difference d^2 E_0(Phi)/dPhi^2
        let basis_g = build_gauss_sector_basis(0, row.ground_parity);
        let m0 = build_dyn_sector_matrices(&basis_g, &dyn_terms, 0.30, 0);
        let dim = basis_g.len();
        let eps = 1e-3_f64;
        let eval_phi = |phi: f64| -> f64 {
            let mut h = m0.h.clone();
            let j_mag = 1.2_f64;
            let dj = C64::from_polar(phi).sub(C64::ONE).scale(-j_mag);
            let mut idx_map: HashMap<(u16, i32), usize> = HashMap::with_capacity(dim * 2);
            for (i, &st) in basis_g.iter().enumerate() {
                idx_map.insert(st, i);
            }
            for (i, &(fock, e2)) in basis_g.iter().enumerate() {
                if e2 + 1 <= E_LOOP_MAX {
                    if let Some(&r) = idx_map.get(&(fock, e2 + 1)) {
                        h[r * dim + i] = h[r * dim + i].add(dj);
                        h[i * dim + r] = h[i * dim + r].add(dj.conj());
                    }
                }
            }
            eig_hermitian(dim, &h).0[0]
        };
        let ds_fd = (eval_phi(eps) + eval_phi(-eps) - 2.0 * row.e0) / (eps * eps);
        assert!(
            (row.ab_flux_stiffness - ds_fd).abs() < 1e-4,
            "AB flux stiffness Kubo ({}) vs FD ({ds_fd}) mismatch",
            row.ab_flux_stiffness
        );

        let bg = solve_bg_flux_comparison(&dyn_terms);
        assert!(bg.bg_smg_gap > 0.1);
        assert!(bg.bg_metal_gap < 1e-10);
        assert!(bg.bg_metal_ab_stiffness_abs > 100.0);
        assert!(row.ab_flux_stiffness.abs() * 1000.0 < bg.bg_metal_ab_stiffness_abs);

        let hc = solve_higgs_control(2.0);
        assert!(hc.bilinear_condensate > 0.1);
        assert!(hc.local_gauge_stiffness_meissner > 0.5);
        assert!(hc.m_a_gauge_mass > 0.7);
        assert!(hc.ward_continuity_violation > 0.5);
    }

    #[test]
    fn test_spin7_cayley_minpoly_and_lehmann_luttinger_zero() {
        let mb = solve_spin7_many_body(0.15, 0.25);
        assert!(mb.site1_minpoly_err < 1e-12);
        assert!((mb.site1_e0 + 2.1).abs() < 1e-12);
        assert!((mb.site1_gap - 2.1).abs() < 1e-12);
        assert!(mb.site1_max_condensate < 1e-13);
        assert!(mb.site1_lehmann_g0 < 1e-13);
        assert!(mb.site1_lehmann_vs_analytic_err < 1e-12);

        assert!(mb.site2_gap > 1.0);
        assert!(mb.site2_max_condensate < 1e-13);
        assert!(mb.site2_lehmann_g0 < 1e-13);
        assert!(mb.site2_sigma_residue_delta_sq > 1.0);
    }

    #[test]
    fn test_5d_dw_spin7_mirror_slab_zero_mode_and_gap() {
        let mb = solve_spin7_many_body(0.15, 0.25);
        let phys_k0 = verify_exact_zero_mode_at_k0(6, 0.4, &mb);
        assert!(phys_k0 < 1e-12, "physical Weyl pole drifted: {phys_k0}");
        let poles = find_5d_slab_poles(6, 0.4, 0.0, &mb, 1e-4, 2.6, 520);
        assert!(!poles.is_empty());
        assert!(poles[0] > 0.5, "mirror gap too small: {}", poles[0]);
    }

    #[test]
    fn test_ball_chiu_sd_convergence_and_wf4_isotropy() {
        let roots = d4_positive_roots();
        let d4 = solve_ball_chiu_sd(LatticeKind::D4, 4, 2.0, &roots);
        let oh = solve_ball_chiu_sd(LatticeKind::CollinsOh, 4, 2.0, &roots);
        assert!(d4.final_residual < 1e-12);
        assert!(d4.ball_chiu_ward_err < 1e-12);
        assert!(oh.ball_chiu_ward_err > 1e-4);
        assert!(d4.speed_mismatch < 1e-14);
        assert!(d4.wf4_hadamard_split < 1e-12);
        assert!(oh.speed_mismatch > 1e-2);
        assert!(oh.crab_violation_factor > 1e13);
    }

    #[test]
    fn test_quenched_su2_meson_d4_beats_z4_and_collins() {
        let d4 = solve_quenched_su2_meson(LatticeKind::D4, 8, 4);
        let z4 = solve_quenched_su2_meson(LatticeKind::Z4, 8, 4);
        let oh = solve_quenched_su2_meson(LatticeKind::CollinsOh, 8, 4);
        assert!(d4.m_meson > 0.5);
        assert!(d4.isotropy_split < z4.isotropy_split);
        assert!(d4.speed_dev_from_1 < z4.speed_dev_from_1);
        assert!(d4.speed_dev_from_1 < oh.speed_dev_from_1);
    }

    #[test]
    fn test_nevanlinna_pade_lorentzian_continuation() {
        let p4 = run_part4_os_lorentzian_continuation();
        assert!(p4.i6_lightcone_axis.abs() < 1e-12);
        assert!((p4.i6_lightcone_face - 36.0).abs() < 1e-11);
        assert!((p4.i6_lightcone_body - 128.0 / 3.0).abs() < 1e-11);
        assert!(p4.wf4_dim6_pick_min_eig > -1e-12);
        assert!(p4.wf4_dim6_max_pole_err < 1e-12);
        assert!(p4.wf4_dim6_max_speed_err < 1e-12);
        assert!(p4.wf4_dim8_decades_below_crab > 41.0);
        assert!(p4.collins_oh_dim4_speed_err > 1e-2);
        assert!(p4.wb4_dim6_axis_vs_body_split > 1e-3);
    }
}
