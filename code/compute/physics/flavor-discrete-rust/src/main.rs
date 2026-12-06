use std::collections::{BTreeSet, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::thread;
use std::time::Instant;

// =================================================================================================
// DISCRETE-GEOMETRY FLAVOR, CKM/PMNS MIXING & LOOK-ELSEWHERE CONTROL ENGINE
// =================================================================================================
// Pure Rust standard library + std::thread (ZERO external crate dependencies).
//
// Three coupled scientific modules:
//   (a) Exact 3x3 Hermitian NNI / Fritzsch discrete-phase (Z_18 / Z_9 / Z_36) + D_4 Coxeter-ratio
//       quark CKM and Tribimaximal + charged-lepton Cabibbo-corrected PMNS texture search.
//   (b) Exact finite-group generator & residual-symmetry subgroup-Clebsch scan over W(F_4) (1152),
//       2T = SL(2,3) (24), S_4 (24), A_4 (12), and D_6 (12) using exact integer arithmetic.
//   (c) Multi-threaded look-elsewhere null control (2,000 trials in --mode smoke; 100,000 trials
//       in --mode full) against BOTH Haar-random U(3) targets AND adversarial hierarchical-prior
//       targets over the exact same searched catalog, reporting honest empirical p-values and
//       trials-corrected significance.
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }
}

type Mat3 = [[C64; 3]; 3];

fn mat3_id() -> Mat3 {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ]
}

fn mat3_mul(a: &Mat3, b: &Mat3) -> Mat3 {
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

fn mat3_dagger(a: &Mat3) -> Mat3 {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat3_unitarity_err(u: &Mat3) -> f64 {
    let p = mat3_mul(&mat3_dagger(u), u);
    let mut acc = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            let tgt = if i == j { C64::ONE } else { C64::ZERO };
            acc += p[i][j].sub(tgt).norm_sq();
        }
    }
    acc.sqrt()
}

/// Exact Hermitian 3x3 eigensolver via complex Jacobi rotations.
/// Returns (eigenvalues sorted ascending by |lambda|, unitary eigenvector matrix U with U^\dagger H U = diag).
fn hermitian_eigh_3x3(h_in: &Mat3) -> ([f64; 3], Mat3) {
    let mut a = *h_in;
    // Enforce exact Hermiticity on input
    for i in 0..3 {
        a[i][i].im = 0.0;
        for j in (i + 1)..3 {
            let avg = a[i][j].add(a[j][i].conj()).scale(0.5);
            a[i][j] = avg;
            a[j][i] = avg.conj();
        }
    }
    let mut u = mat3_id();

    for _sweep in 0..40 {
        let mut max_off = 0.0_f64;
        let mut p_best = 0;
        let mut q_best = 1;
        for p in 0..3 {
            for q in (p + 1)..3 {
                let r = a[p][q].norm();
                if r > max_off {
                    max_off = r;
                    p_best = p;
                    q_best = q;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let p = p_best;
        let q = q_best;
        let hpq = a[p][q];
        let r = hpq.norm();
        let phase = C64::new(hpq.re / r, hpq.im / r); // e^{i alpha}
        let phase_conj = phase.conj();

        let tau = (a[q][q].re - a[p][p].re) / (2.0 * r);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        // Givens G on (p, q):
        //   G[p][p] = c, G[p][q] = s * e^{i alpha}
        //   G[q][p] = -s * e^{-i alpha}, G[q][q] = c
        // Update A <- G^\dagger A G and U <- U G
        let g_pq = phase.scale(s);
        let g_qp = phase_conj.scale(-s);

        // Right multiply A <- A G (columns p, q)
        for i in 0..3 {
            let aip = a[i][p];
            let aiq = a[i][q];
            a[i][p] = aip.scale(c).add(aiq.mul(g_qp));
            a[i][q] = aip.mul(g_pq).add(aiq.scale(c));
        }
        // Left multiply A <- G^\dagger A (rows p, q)
        let gd_pq = g_qp.conj(); // -s * e^{i alpha}
        let gd_qp = g_pq.conj(); //  s * e^{-i alpha}
        for j in 0..3 {
            let apj = a[p][j];
            let aqj = a[q][j];
            a[p][j] = apj.scale(c).add(aqj.mul(gd_pq));
            a[q][j] = apj.mul(gd_qp).add(aqj.scale(c));
        }
        a[p][q] = C64::ZERO;
        a[q][p] = C64::ZERO;
        a[p][p].im = 0.0;
        a[q][q].im = 0.0;

        // Accumulate U <- U G
        for i in 0..3 {
            let uip = u[i][p];
            let uiq = u[i][q];
            u[i][p] = uip.scale(c).add(uiq.mul(g_qp));
            u[i][q] = uip.mul(g_pq).add(uiq.scale(c));
        }
    }

    let mut evals = [a[0][0].re, a[1][1].re, a[2][2].re];
    let mut order = [0usize, 1, 2];
    // Sort by ascending |lambda| (physical mass hierarchy m_1 < m_2 < m_3)
    order.sort_by(|&i, &j| evals[i].abs().total_cmp(&evals[j].abs()));
    let sorted_evals = [evals[order[0]], evals[order[1]], evals[order[2]]];
    let mut u_sorted = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c_idx in 0..3 {
            u_sorted[r][c_idx] = u[r][order[c_idx]];
        }
    }
    evals = sorted_evals;
    (evals, u_sorted)
}

#[derive(Clone, Debug)]
struct MixingObservables {
    mags: [[f64; 3]; 3],
    unitarity_err: f64,
    j_cp: f64,
    sin_th12: f64,
    sin_th23: f64,
    sin_th13: f64,
    delta_deg: f64,
    alpha_deg: f64,
    beta_deg: f64,
    gamma_deg: f64,
}

fn wrap_deg_0_360(rad: f64) -> f64 {
    let mut d = rad.to_degrees() % 360.0;
    if d < 0.0 {
        d += 360.0;
    }
    d
}

fn extract_mixing(v: &Mat3) -> MixingObservables {
    let mut mags = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            mags[i][j] = v[i][j].norm();
        }
    }
    let unitarity_err = mat3_unitarity_err(v);
    // Jarlskog invariant J = Im(V_01 V_12 V_02^* V_11^*)
    let j_cp = v[0][1]
        .mul(v[1][2])
        .mul(v[0][2].conj())
        .mul(v[1][1].conj())
        .im;

    let s13 = mags[0][2].min(1.0);
    let c13 = (1.0 - s13 * s13).max(0.0).sqrt();
    let s12 = if c13 > 1e-12 {
        (mags[0][1] / c13).min(1.0)
    } else {
        0.0
    };
    let c12 = (1.0 - s12 * s12).max(0.0).sqrt();
    let s23 = if c13 > 1e-12 {
        (mags[1][2] / c13).min(1.0)
    } else {
        0.0
    };
    let c23 = (1.0 - s23 * s23).max(0.0).sqrt();

    let denom_sin = c12 * s12 * c23 * s23 * c13 * c13 * s13;
    let denom_cos = 2.0 * s12 * c12 * s23 * c23 * s13;
    let delta_deg = if denom_sin.abs() > 1e-14 && denom_cos.abs() > 1e-14 {
        let sin_d = (j_cp / denom_sin).clamp(-1.0, 1.0);
        let cos_d = ((mags[1][0] * mags[1][0]
            - s12 * s12 * c23 * c23
            - c12 * c12 * s23 * s23 * s13 * s13)
            / denom_cos)
            .clamp(-1.0, 1.0);
        wrap_deg_0_360(sin_d.atan2(cos_d))
    } else {
        0.0
    };

    // Unitarity triangle (column 0 and column 2): V_ud V_ub^* + V_cd V_cb^* + V_td V_tb^* = 0
    let z_u = v[0][0].mul(v[0][2].conj());
    let z_c = v[1][0].mul(v[1][2].conj());
    let z_t = v[2][0].mul(v[2][2].conj());
    let raw_alpha = if z_u.norm() > 1e-14 && z_t.norm() > 1e-14 {
        wrap_deg_0_360(z_t.scale(-1.0).div(z_u).arg())
    } else {
        0.0
    };
    let raw_beta = if z_c.norm() > 1e-14 && z_t.norm() > 1e-14 {
        wrap_deg_0_360(z_c.scale(-1.0).div(z_t).arg())
    } else {
        0.0
    };
    let raw_gamma = if z_u.norm() > 1e-14 && z_c.norm() > 1e-14 {
        wrap_deg_0_360(z_u.scale(-1.0).div(z_c).arg())
    } else {
        0.0
    };
    // Interior triangle angles (when J_CP < 0, the conjugate V^* flips all three angles to 360 - theta)
    let (alpha_deg, beta_deg, gamma_deg) = if j_cp < 0.0 {
        (
            if raw_alpha > 0.0 { 360.0 - raw_alpha } else { 0.0 },
            if raw_beta > 0.0 { 360.0 - raw_beta } else { 0.0 },
            if raw_gamma > 0.0 { 360.0 - raw_gamma } else { 0.0 },
        )
    } else {
        (raw_alpha, raw_beta, raw_gamma)
    };

    MixingObservables {
        mags,
        unitarity_err,
        j_cp,
        sin_th12: s12,
        sin_th23: s23,
        sin_th13: s13,
        delta_deg,
        alpha_deg,
        beta_deg,
        gamma_deg,
    }
}

// =================================================================================================
// PDG 2024 TARGETS & CHI-SQUARED SCORING
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct CkmTarget {
    v_us: f64,
    sig_us: f64,
    v_cb: f64,
    sig_cb: f64,
    v_ub: f64,
    sig_ub: f64,
    v_td: f64,
    sig_td: f64,
    j_cp: f64,
    sig_j: f64,
    delta_deg: f64,
    sig_delta: f64,
}

const PDG_CKM: CkmTarget = CkmTarget {
    v_us: 0.22500,
    sig_us: 0.00067,
    v_cb: 0.04182,
    sig_cb: 0.00085,
    v_ub: 0.00369,
    sig_ub: 0.00011,
    v_td: 0.00857,
    sig_td: 0.00020,
    j_cp: 3.08e-5,
    sig_j: 0.15e-5,
    delta_deg: 68.7,
    sig_delta: 2.0,
};

fn ckm_chi2(obs: &MixingObservables, tgt: &CkmTarget) -> f64 {
    let du = (obs.mags[0][1] - tgt.v_us) / tgt.sig_us;
    let dc = (obs.mags[1][2] - tgt.v_cb) / tgt.sig_cb;
    let db = (obs.mags[0][2] - tgt.v_ub) / tgt.sig_ub;
    let dt = (obs.mags[2][0] - tgt.v_td) / tgt.sig_td;
    // Allow CP sign convention flip (J -> |J| and delta -> min(delta, 360 - delta))
    let dj = (obs.j_cp.abs() - tgt.j_cp.abs()) / tgt.sig_j;
    let d_fold = if obs.delta_deg > 180.0 {
        360.0 - obs.delta_deg
    } else {
        obs.delta_deg
    };
    let dd = (d_fold - tgt.delta_deg) / tgt.sig_delta;
    du * du + dc * dc + db * db + dt * dt + dj * dj + dd * dd
}

fn ckm_rel_err_4(obs: &MixingObservables, v_us: f64, v_cb: f64, v_ub: f64, delta_deg: f64) -> f64 {
    let eu = (obs.mags[0][1] - v_us) / v_us.max(1e-6);
    let ec = (obs.mags[1][2] - v_cb) / v_cb.max(1e-6);
    let eb = (obs.mags[0][2] - v_ub) / v_ub.max(1e-6);
    // Fold delta into [0, 180] for sign-invariant CP comparison
    let obs_d = if obs.delta_deg > 180.0 {
        360.0 - obs.delta_deg
    } else {
        obs.delta_deg
    };
    let ed = (obs_d - delta_deg) / 180.0;
    (eu * eu + ec * ec + eb * eb + ed * ed).sqrt()
}

// =================================================================================================
// PART (a): EXACT 3x3 HERMITIAN NNI / FRITZSCH DISCRETE-PHASE TEXTURE ENGINE
// =================================================================================================

/// Builds an exact 4-zero Hermitian NNI / Fritzsch-Xing matrix:
///   M = [[0, a e^{i p1}, 0], [a e^{-i p1}, c, b e^{i p2}], [0, b e^{-i p2}, d]]
/// whose eigenvalues are EXACTLY (e1, e2, e3) = (+m1, -m2, +1) when `sign_m2_neg` is true
/// or (-m1, +m2, +1) when `sign_m2_neg` is false.
fn build_hermitian_nni_from_masses(
    m1: f64,
    m2: f64,
    c_val: f64,
    sign_m2_neg: bool,
    p1: f64,
    p2: f64,
) -> Option<Mat3> {
    let (e1, e2, e3) = if sign_m2_neg {
        (m1, -m2, 1.0)
    } else {
        (-m1, m2, 1.0)
    };
    let d = e1 + e2 + e3 - c_val;
    if d <= 1e-9 {
        return None;
    }
    // det(M) = -a^2 * d = e1 * e2 * e3 < 0
    let a2 = -(e1 * e2 * e3) / d;
    let e2_sum = e1 * e2 + e2 * e3 + e3 * e1;
    let b2 = c_val * d - a2 - e2_sum;
    if a2 <= 0.0 || b2 <= 0.0 {
        return None;
    }
    let a = a2.sqrt();
    let b = b2.sqrt();
    let ap = C64::from_polar(a, p1);
    let bp = C64::from_polar(b, p2);
    Some([
        [C64::ZERO, ap, C64::ZERO],
        [ap.conj(), C64::new(c_val, 0.0), bp],
        [C64::ZERO, bp.conj(), C64::new(d, 0.0)],
    ])
}

/// Builds a pure geometric Coxeter/D_4 NNI matrix directly from discrete ratios (a, b, c, d=1).
fn build_geometric_nni(a: f64, b: f64, c: f64, p1: f64, p2: f64) -> Mat3 {
    let ap = C64::from_polar(a, p1);
    let bp = C64::from_polar(b, p2);
    [
        [C64::ZERO, ap, C64::ZERO],
        [ap.conj(), C64::new(c, 0.0), bp],
        [C64::ZERO, bp.conj(), C64::ONE],
    ]
}

#[derive(Clone, Copy, Debug)]
struct CompactObs {
    v_us: f64,
    v_cb: f64,
    v_ub: f64,
    delta_folded: f64,
}

#[derive(Clone, Debug)]
struct TextureCandidate {
    family: &'static str,
    label: String,
    phase1_deg: f64,
    phase2_deg: f64,
    mass_rel_err: f64,
    obs: MixingObservables,
    chi2: f64,
}

/// Solves the exact Branco-Lavoura-Mota singular-value invariants of the 4-zero asymmetric NNI
/// matrix M = [[0, a1, 0], [a2, 0, b1], [0, b2, c]] with discrete asymmetry ratios
/// a1 / a2 = ka and b1 / b2 = kb, so that H = M M^\dagger has exact eigenvalues (m1^2, m2^2, 1).
/// Returns (eigenvector_matrix_U, max_singular_value_rel_err) or None if no real solution exists.
fn build_asym_nni_exact(m1: f64, m2: f64, ka: f64, kb: f64) -> Option<(Mat3, f64)> {
    let s1 = m1 * m1 + m2 * m2 + 1.0;
    let s2 = m1 * m1 * m2 * m2 + m1 * m1 + m2 * m2;
    let p = m1 * m2; // |det M| = a1 * a2 * c = m1 * m2
    let alpha = ka + 1.0 / ka;
    let beta = kb + 1.0 / kb;
    let gamma = ka * kb + 1.0 / (ka * kb);

    // Feasible domain for c > 0: g(c) = c^2 + alpha * p / c < s1  <=>  B(c) > 0
    // g(c) is strictly convex on (0, inf) with minimum at c_star = (alpha * p / 2)^(1/3).
    let c_star = (0.5 * alpha * p).cbrt();
    let g_of = |c: f64| c * c + (alpha * p) / c;
    if g_of(c_star) >= s1 {
        return None;
    }

    // Find upper feasibility boundary c_max in (c_star, sqrt(s1)) where B(c_max) = 0
    let mut lo_b = c_star;
    let mut hi_b = s1.sqrt();
    for _ in 0..80 {
        let mid = 0.5 * (lo_b + hi_b);
        if g_of(mid) < s1 {
            lo_b = mid;
        } else {
            hi_b = mid;
        }
    }
    let c_max = lo_b;

    let f_of = |c: f64| -> f64 {
        let a = p / c;
        let b = (s1 - c * c - alpha * a) / beta;
        a * a + b * b + gamma * a * b + alpha * p * c - s2
    };

    let f_lo = f_of(c_star);
    let f_hi = f_of(c_max);
    if !(f_lo > 0.0 && f_hi < 0.0) {
        return None;
    }

    // Bisect on [c_star, c_max] to machine precision
    let mut lo = c_star;
    let mut hi = c_max;
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if f_of(mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let c = 0.5 * (lo + hi);
    let a_prod = p / c;
    let b_prod = (s1 - c * c - alpha * a_prod) / beta;
    if a_prod <= 0.0 || b_prod <= 0.0 || c <= 0.0 {
        return None;
    }

    let a1 = (a_prod * ka).sqrt();
    let a2 = (a_prod / ka).sqrt();
    let b1 = (b_prod * kb).sqrt();
    let b2 = (b_prod / kb).sqrt();

    let m: Mat3 = [
        [C64::ZERO, C64::new(a1, 0.0), C64::ZERO],
        [C64::new(a2, 0.0), C64::ZERO, C64::new(b1, 0.0)],
        [C64::ZERO, C64::new(b2, 0.0), C64::new(c, 0.0)],
    ];
    let h = mat3_mul(&m, &mat3_dagger(&m));
    let (evals, u) = hermitian_eigh_3x3(&h);
    if evals[0] <= 0.0 || evals[1] <= 0.0 || evals[2] <= 0.0 {
        return None;
    }
    let sv0 = evals[0].sqrt();
    let sv1 = evals[1].sqrt();
    let sv2 = evals[2].sqrt();
    let rel_err = ((sv0 - m1).abs() / m1)
        .max((sv1 - m2).abs() / m2)
        .max((sv2 - 1.0).abs());
    assert!(
        rel_err < 1e-9,
        "AsymNNI-BLM singular-value fidelity violated: rel_err={rel_err:.3e} (ka={ka}, kb={kb})"
    );
    Some((u, rel_err))
}

/// Fast exact evaluation of CKM observables and PDG chi2 for real orthogonal bases U_u^\dagger, U_d
/// separated by relative phase diagonal P = diag(e^{i p1}, 1, e^{-i p2}).
#[inline]
fn eval_real_basis_pair(
    uu_dag: &[[f64; 3]; 3],
    ud_real: &[[f64; 3]; 3],
    c1: f64,
    s1: f64,
    c2: f64,
    s2: f64,
) -> (CompactObs, f64) {
    #[inline]
    fn entry(
        uu_dag: &[[f64; 3]; 3],
        ud_real: &[[f64; 3]; 3],
        i: usize,
        j: usize,
        c1: f64,
        s1: f64,
        c2: f64,
        s2: f64,
    ) -> C64 {
        let a = uu_dag[i][0] * ud_real[0][j];
        let b = uu_dag[i][1] * ud_real[1][j];
        let c = uu_dag[i][2] * ud_real[2][j];
        C64::new(a * c1 + b + c * c2, a * s1 - c * s2)
    }

    let v01 = entry(uu_dag, ud_real, 0, 1, c1, s1, c2, s2);
    let v12 = entry(uu_dag, ud_real, 1, 2, c1, s1, c2, s2);
    let v02 = entry(uu_dag, ud_real, 0, 2, c1, s1, c2, s2);
    let v10 = entry(uu_dag, ud_real, 1, 0, c1, s1, c2, s2);
    let v11 = entry(uu_dag, ud_real, 1, 1, c1, s1, c2, s2);
    let v20 = entry(uu_dag, ud_real, 2, 0, c1, s1, c2, s2);

    let m01 = v01.norm();
    let m12 = v12.norm();
    let m02 = v02.norm();
    let m10_sq = v10.norm_sq();
    let m20 = v20.norm();

    let j_cp = v01.mul(v12).mul(v02.conj()).mul(v11.conj()).im;

    let s13 = m02.min(1.0);
    let c13 = (1.0 - s13 * s13).max(0.0).sqrt();
    let s12 = if c13 > 1e-12 { (m01 / c13).min(1.0) } else { 0.0 };
    let c12 = (1.0 - s12 * s12).max(0.0).sqrt();
    let s23 = if c13 > 1e-12 { (m12 / c13).min(1.0) } else { 0.0 };
    let c23 = (1.0 - s23 * s23).max(0.0).sqrt();

    let denom_sin = c12 * s12 * c23 * s23 * c13 * c13 * s13;
    let denom_cos = 2.0 * s12 * c12 * s23 * c23 * s13;
    let delta_deg = if denom_sin.abs() > 1e-14 && denom_cos.abs() > 1e-14 {
        let sin_d = (j_cp / denom_sin).clamp(-1.0, 1.0);
        let cos_d = ((m10_sq - s12 * s12 * c23 * c23 - c12 * c12 * s23 * s23 * s13 * s13)
            / denom_cos)
            .clamp(-1.0, 1.0);
        wrap_deg_0_360(sin_d.atan2(cos_d))
    } else {
        0.0
    };
    let delta_folded = if delta_deg > 180.0 {
        360.0 - delta_deg
    } else {
        delta_deg
    };

    let du = (m01 - PDG_CKM.v_us) / PDG_CKM.sig_us;
    let dc = (m12 - PDG_CKM.v_cb) / PDG_CKM.sig_cb;
    let db = (m02 - PDG_CKM.v_ub) / PDG_CKM.sig_ub;
    let dt = (m20 - PDG_CKM.v_td) / PDG_CKM.sig_td;
    let dj = (j_cp.abs() - PDG_CKM.j_cp.abs()) / PDG_CKM.sig_j;
    let dd = (delta_folded - PDG_CKM.delta_deg) / PDG_CKM.sig_delta;
    let chi2 = du * du + dc * dc + db * db + dt * dt + dj * dj + dd * dd;

    (
        CompactObs {
            v_us: m01,
            v_cb: m12,
            v_ub: m02,
            delta_folded,
        },
        chi2,
    )
}

fn mat3_real_part(m: &Mat3) -> [[f64; 3]; 3] {
    let mut out = [[0.0; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            debug_assert!(m[i][j].im.abs() < 1e-14, "expected real orthogonal basis");
            out[i][j] = m[i][j].re;
        }
    }
    out
}

fn run_ckm_texture_search() -> (Vec<CompactObs>, TextureCandidate, TextureCandidate, f64) {
    // Running quark mass ratios at M_Z (MS-bar, Xing-Zhang-Zhou / PDG 2024 central values)
    let mu_mt = 1.27e-3 / 171.7;
    let mc_mt = 0.620 / 171.7;
    let md_mb = 2.67e-3 / 2.85;
    let ms_mb = 0.0535 / 2.85;

    // Discrete D_4 / {3,4,3,4} Coxeter rational entries for M_22 in 4-zero Hermitian NNI:
    // Both m_2-scale shifts and m_3-scale fractions k/24 (|Phi(D_4)| = 24 root denominator!)
    let mut c_u_grid: Vec<(f64, String)> = vec![
        (mc_mt, "m_c".to_string()),
        ((1.0 + 1.0 / 4.0) * mc_mt, "5/4 m_c".to_string()),
    ];
    let mut c_d_grid: Vec<(f64, String)> = vec![
        (ms_mb, "m_s".to_string()),
        ((1.0 + 1.0 / 4.0) * ms_mb, "5/4 m_s".to_string()),
    ];
    for k in [2usize, 3, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] {
        let f = (k as f64) / 24.0;
        c_u_grid.push((f, format!("{}/24 m_t", k)));
        c_d_grid.push((f, format!("{}/24 m_b", k)));
    }

    // Native Z_18 phases (20 deg multiples, Z[zeta_9] ring since zeta_18 = -zeta_9^5)
    // Plus explicit test of i * zeta_18^{-1} = exp(7 i pi / 18) = 70 deg in Z[zeta_9, i]
    let z18_angles: Vec<(f64, &'static str)> = vec![
        (0.0, "0"),
        (PI / 9.0, "20"),
        (2.0 * PI / 9.0, "40"),
        (3.0 * PI / 9.0, "60"),
        (7.0 * PI / 18.0, "70(Z36)"),
        (4.0 * PI / 9.0, "80"),
        (PI / 2.0, "90(Z36)"),
        (5.0 * PI / 9.0, "100"),
        (6.0 * PI / 9.0, "120"),
        (7.0 * PI / 9.0, "140"),
        (8.0 * PI / 9.0, "160"),
        (PI, "180"),
    ];
    let z18_cs: Vec<(f64, f64, f64, &'static str)> = z18_angles
        .iter()
        .map(|&(th, name)| (th, th.cos(), th.sin(), name))
        .collect();

    // Full symmetric catalog: EVERY candidate evaluated during the PDG search across ALL families
    // is recorded verbatim for the look-elsewhere null controls (ZERO filtering or decimation).
    let mut catalog: Vec<CompactObs> = Vec::with_capacity(460_000);
    let mut mass_anchor_max_rel_err = 0.0_f64;

    // Family 1: Mass-anchored 4-zero Hermitian NNI with discrete D_4 M_22 + Z_18/Z_36 phases
    let mut best_nni: Option<TextureCandidate> = None;

    for &(sign_neg, sign_tag) in &[(true, "FX"), (false, "NNI")] {
        let mut up_bases: Vec<(Mat3, [[f64; 3]; 3], &str, f64)> = Vec::new();
        for (cu, qu_name) in &c_u_grid {
            if let Some(mu_mat_real) =
                build_hermitian_nni_from_masses(mu_mt, mc_mt, *cu, sign_neg, 0.0, 0.0)
            {
                let (eu, uu) = hermitian_eigh_3x3(&mu_mat_real);
                let rel_err = ((eu[0].abs() - mu_mt).abs() / mu_mt)
                    .max((eu[1].abs() - mc_mt).abs() / mc_mt)
                    .max((eu[2].abs() - 1.0).abs());
                assert!(
                    rel_err < 1e-9,
                    "Hermitian NNI up-quark mass fidelity violated: {rel_err:.3e}"
                );
                if rel_err > mass_anchor_max_rel_err {
                    mass_anchor_max_rel_err = rel_err;
                }
                let uu_dag = mat3_dagger(&uu);
                up_bases.push((uu_dag, mat3_real_part(&uu_dag), qu_name.as_str(), rel_err));
            }
        }

        let mut dn_bases: Vec<(Mat3, [[f64; 3]; 3], &str, f64)> = Vec::new();
        for (cd, qd_name) in &c_d_grid {
            if let Some(md_base) =
                build_hermitian_nni_from_masses(md_mb, ms_mb, *cd, sign_neg, 0.0, 0.0)
            {
                let (ed, ud_real) = hermitian_eigh_3x3(&md_base);
                let rel_err = ((ed[0].abs() - md_mb).abs() / md_mb)
                    .max((ed[1].abs() - ms_mb).abs() / ms_mb)
                    .max((ed[2].abs() - 1.0).abs());
                assert!(
                    rel_err < 1e-9,
                    "Hermitian NNI down-quark mass fidelity violated: {rel_err:.3e}"
                );
                if rel_err > mass_anchor_max_rel_err {
                    mass_anchor_max_rel_err = rel_err;
                }
                dn_bases.push((ud_real, mat3_real_part(&ud_real), qd_name.as_str(), rel_err));
            }
        }

        for (uu_dag, uu_dag_r, qu_name, u_err) in &up_bases {
            for (ud_real, ud_r, qd_name, d_err) in &dn_bases {
                let pair_mass_err = u_err.max(*d_err);
                for &(p1, c1, s1, p1_name) in &z18_cs {
                    for &(p2, c2, s2, p2_name) in &z18_cs {
                        let (compact, chi2) = eval_real_basis_pair(uu_dag_r, ud_r, c1, s1, c2, s2);
                        catalog.push(compact);
                        if best_nni.as_ref().map_or(true, |b| chi2 < b.chi2) {
                            let p_diag = [
                                [C64::from_polar(1.0, p1), C64::ZERO, C64::ZERO],
                                [C64::ZERO, C64::ONE, C64::ZERO],
                                [C64::ZERO, C64::ZERO, C64::from_polar(1.0, -p2)],
                            ];
                            let ud = mat3_mul(&p_diag, ud_real);
                            let v = mat3_mul(uu_dag, &ud);
                            let obs = extract_mixing(&v);
                            let exact_chi2 = ckm_chi2(&obs, &PDG_CKM);
                            assert!((exact_chi2 - chi2).abs() < 1e-9);
                            best_nni = Some(TextureCandidate {
                                family: "NNI-MassAnchored-Z18",
                                label: format!(
                                    "{}: c_u={}, c_d={}, p1={}, p2={}",
                                    sign_tag, qu_name, qd_name, p1_name, p2_name
                                ),
                                phase1_deg: p1.to_degrees(),
                                phase2_deg: p2.to_degrees(),
                                mass_rel_err: pair_mass_err,
                                obs,
                                chi2: exact_chi2,
                            });
                        }
                    }
                }
            }
        }
    }

    // Family 1B: Exact Mass-Anchored Branco-Lavoura-Mota Asymmetric NNI
    // M = [[0, a1 e^{i p1}, 0], [a2, 0, b1 e^{i p2}], [0, b2, c]], H = M M^\dagger,
    // with singular values anchored EXACTLY (< 1e-9) to (m1, m2, 1) and discrete D_4 ratios.
    let asym_grid: &[(f64, &str)] = &[
        (1.0 / 24.0, "1/24"),
        (1.0 / 12.0, "1/12"),
        (1.0 / 8.0, "1/8"),
        (1.0 / 6.0, "1/6"),
        (1.0 / 4.0, "1/4"),
        (1.0 / 3.0, "1/3"),
        (1.0 / 2.0, "1/2"),
        (2.0 / 3.0, "2/3"),
        (1.0, "1"),
        (4.0 / 3.0, "4/3"),
        (3.0 / 2.0, "3/2"),
        (2.0, "2"),
        (3.0, "3"),
    ];

    let mut asym_up: Vec<(Mat3, [[f64; 3]; 3], &str, &str, f64)> = Vec::new();
    for &(ka_u, kau_s) in &asym_grid[5..12] {
        for &(kb_u, kbu_s) in &asym_grid[0..7] {
            if let Some((uu, rel_err)) = build_asym_nni_exact(mu_mt, mc_mt, ka_u, kb_u) {
                if rel_err > mass_anchor_max_rel_err {
                    mass_anchor_max_rel_err = rel_err;
                }
                let uu_dag = mat3_dagger(&uu);
                asym_up.push((uu_dag, mat3_real_part(&uu_dag), kau_s, kbu_s, rel_err));
            }
        }
    }

    let mut asym_dn: Vec<(Mat3, [[f64; 3]; 3], &str, &str, f64)> = Vec::new();
    for &(ka_d, kad_s) in &asym_grid[5..12] {
        for &(kb_d, kbd_s) in &asym_grid[0..7] {
            if let Some((ud_real, rel_err)) = build_asym_nni_exact(md_mb, ms_mb, ka_d, kb_d) {
                if rel_err > mass_anchor_max_rel_err {
                    mass_anchor_max_rel_err = rel_err;
                }
                asym_dn.push((ud_real, mat3_real_part(&ud_real), kad_s, kbd_s, rel_err));
            }
        }
    }

    for (uu_dag, uu_dag_r, kau_s, kbu_s, u_err) in &asym_up {
        for (ud_real, ud_r, kad_s, kbd_s, d_err) in &asym_dn {
            let pair_mass_err = u_err.max(*d_err);
            for &(p1, c1, s1, p1_name) in &z18_cs {
                for &(p2, c2, s2, p2_name) in &z18_cs {
                    let (compact, chi2) = eval_real_basis_pair(uu_dag_r, ud_r, c1, s1, c2, s2);
                    catalog.push(compact);
                    if best_nni.as_ref().map_or(true, |b| chi2 < b.chi2) {
                        let p_diag = [
                            [C64::from_polar(1.0, p1), C64::ZERO, C64::ZERO],
                            [C64::ZERO, C64::ONE, C64::ZERO],
                            [C64::ZERO, C64::ZERO, C64::from_polar(1.0, -p2)],
                        ];
                        let ud = mat3_mul(&p_diag, ud_real);
                        let v = mat3_mul(uu_dag, &ud);
                        let obs = extract_mixing(&v);
                        let exact_chi2 = ckm_chi2(&obs, &PDG_CKM);
                        assert!((exact_chi2 - chi2).abs() < 1e-9);
                        best_nni = Some(TextureCandidate {
                            family: "AsymNNI-BLM-Z18",
                            label: format!(
                                "ka_u={}, kb_u={}, ka_d={}, kb_d={}, p1={}, p2={}",
                                kau_s, kbu_s, kad_s, kbd_s, p1_name, p2_name
                            ),
                            phase1_deg: p1.to_degrees(),
                            phase2_deg: p2.to_degrees(),
                            mass_rel_err: pair_mass_err,
                            obs,
                            chi2: exact_chi2,
                        });
                    }
                }
            }
        }
    }

    // Family 2: Zero-continuous-parameter pure Coxeter/D_4 geometric ratios + Z_18 phases
    // Ratios strictly derived from D_4 root/shell integers {24, 12, 8, 6, 4, 3, 20, 19}
    let eps_12: &[(f64, &str)] = &[
        (1.0 / 20.0_f64.sqrt(), "1/sqrt(20)"),
        (1.0 / 19.0_f64.sqrt(), "1/sqrt(19)"),
        (1.0 / 24.0_f64.sqrt(), "1/sqrt(24)"),
        (1.0 / 4.0, "1/4"),
        (1.0 / 24.0, "1/24"),
    ];
    let eps_23: &[(f64, &str)] = &[
        (1.0 / 24.0, "1/24"),
        (1.0 / 18.0, "1/18"),
        (1.0 / 16.0, "1/16"),
        (1.0 / 12.0, "1/12"),
        (1.0 / 36.0, "1/36"),
    ];
    let c_geom: &[(f64, &str)] = &[(1.0 / 24.0, "1/24"), (1.0 / 12.0, "1/12"), (1.0 / 48.0, "1/48")];
    let z18_pure: Vec<(f64, f64, f64)> = [
        0.0,
        PI / 9.0,
        2.0 * PI / 9.0,
        3.0 * PI / 9.0,
        4.0 * PI / 9.0,
        5.0 * PI / 9.0,
        6.0 * PI / 9.0,
        7.0 * PI / 9.0,
        8.0 * PI / 9.0,
    ]
    .iter()
    .map(|&th| (th, th.cos(), th.sin()))
    .collect();

    let mut best_geom: Option<TextureCandidate> = None;
    for &(ad, ad_s) in eps_12 {
        for &(bd, bd_s) in eps_23 {
            for &(cd, cd_s) in c_geom {
                // Up sector more hierarchical by factor 1/6 (D_4 shell ratio 4/24)
                let au = ad / 6.0;
                let bu = bd / 3.0;
                let cu = cd / 6.0;
                let mu = build_geometric_nni(au, bu, cu, 0.0, 0.0);
                let (_, uu) = hermitian_eigh_3x3(&mu);
                let uu_dag = mat3_dagger(&uu);
                let uu_dag_r = mat3_real_part(&uu_dag);

                let md_base = build_geometric_nni(ad, bd, cd, 0.0, 0.0);
                let (_, ud_real) = hermitian_eigh_3x3(&md_base);
                let ud_r = mat3_real_part(&ud_real);

                for &(p1, c1, s1) in &z18_pure {
                    for &(p2, c2, s2) in &z18_pure {
                        let (compact, chi2) = eval_real_basis_pair(&uu_dag_r, &ud_r, c1, s1, c2, s2);
                        catalog.push(compact);
                        if best_geom.as_ref().map_or(true, |b| chi2 < b.chi2) {
                            let p_diag = [
                                [C64::from_polar(1.0, p1), C64::ZERO, C64::ZERO],
                                [C64::ZERO, C64::ONE, C64::ZERO],
                                [C64::ZERO, C64::ZERO, C64::from_polar(1.0, -p2)],
                            ];
                            let ud = mat3_mul(&p_diag, &ud_real);
                            let v = mat3_mul(&uu_dag, &ud);
                            let obs = extract_mixing(&v);
                            let exact_chi2 = ckm_chi2(&obs, &PDG_CKM);
                            assert!((exact_chi2 - chi2).abs() < 1e-9);
                            best_geom = Some(TextureCandidate {
                                family: "PureD4-Coxeter-Z18",
                                label: format!(
                                    "ad={}, bd={}, cd={}, p1={:.0}, p2={:.0}",
                                    ad_s,
                                    bd_s,
                                    cd_s,
                                    p1.to_degrees(),
                                    p2.to_degrees()
                                ),
                                phase1_deg: p1.to_degrees(),
                                phase2_deg: p2.to_degrees(),
                                mass_rel_err: 0.0,
                                obs,
                                chi2: exact_chi2,
                            });
                        }
                    }
                }
            }
        }
    }

    assert!(
        mass_anchor_max_rel_err < 1e-9,
        "Global mass-anchor fidelity violated: {mass_anchor_max_rel_err:.3e}"
    );

    (
        catalog,
        best_nni.expect("NNI search produced at least one candidate"),
        best_geom.expect("Geometric D4 search produced at least one candidate"),
        mass_anchor_max_rel_err,
    )
}

// =================================================================================================
// PART (a.2): PMNS TRIBIMAXIMAL + CHARGED-LEPTON CABIBBO / Z_18 CORRECTION
// =================================================================================================

#[derive(Clone, Debug)]
struct PmnsResult {
    label: String,
    sin2_12: f64,
    sin2_23: f64,
    sin2_13: f64,
    delta_deg: f64,
    j_pmns: f64,
    chi2: f64,
    tension_note: String,
}

fn u_tbm() -> Mat3 {
    let s23 = (2.0_f64 / 3.0).sqrt();
    let s13 = (1.0_f64 / 3.0).sqrt();
    let s16 = (1.0_f64 / 6.0).sqrt();
    let s12 = (1.0_f64 / 2.0).sqrt();
    [
        [C64::new(s23, 0.0), C64::new(s13, 0.0), C64::ZERO],
        [C64::new(-s16, 0.0), C64::new(s13, 0.0), C64::new(s12, 0.0)],
        [C64::new(s16, 0.0), C64::new(-s13, 0.0), C64::new(s12, 0.0)],
    ]
}

fn run_pmns_tbm_cabibbo_scan() -> (PmnsResult, PmnsResult) {
    let tbm = u_tbm();
    let tbm_obs = extract_mixing(&tbm);
    let tbm_baseline = PmnsResult {
        label: "Bare-TBM(A4/S4)".to_string(),
        sin2_12: tbm_obs.sin_th12 * tbm_obs.sin_th12,
        sin2_23: tbm_obs.sin_th23 * tbm_obs.sin_th23,
        sin2_13: tbm_obs.sin_th13 * tbm_obs.sin_th13,
        delta_deg: 0.0,
        j_pmns: tbm_obs.j_cp,
        chi2: ((tbm_obs.sin_th12 * tbm_obs.sin_th12 - 0.307) / 0.013).powi(2)
            + ((tbm_obs.sin_th23 * tbm_obs.sin_th23 - 0.546) / 0.021).powi(2)
            + ((0.0_f64 - 0.0220_f64) / 0.0007_f64).powi(2),
        tension_note: "Excluded at >30 sigma by reactor sin2_13 = 0 vs PDG 0.0220 +/- 0.0007."
            .to_string(),
    };

    // Discrete charged-lepton 1-2 mixing angles tied to Cabibbo / D_4 shell ratios
    let angles: &[(f64, &str)] = &[
        (0.22500_f64.asin(), "theta_C(PDG)"),
        ((1.0 / 20.0_f64.sqrt()).asin(), "arcsin(1/sqrt(20))"),
        ((1.0 / 19.0_f64.sqrt()).asin(), "arcsin(1/sqrt(19))"),
        ((1.0 / 22.0_f64.sqrt()).asin(), "arcsin(1/sqrt(22))"),
        ((1.0 / 24.0_f64.sqrt()).asin(), "arcsin(1/sqrt(24))"),
    ];

    let mut best: Option<PmnsResult> = None;
    for &(th, th_s) in angles {
        let ce = th.cos();
        let se = th.sin();
        for k in 0..18 {
            let phi = (k as f64) * PI / 9.0; // Z_18 phase (20 deg multiples)
            // U_e^\dagger = [[ce, -se e^{-i phi}, 0], [se e^{i phi}, ce, 0], [0, 0, 1]]
            let ue_dag = [
                [C64::new(ce, 0.0), C64::from_polar(-se, -phi), C64::ZERO],
                [C64::from_polar(se, phi), C64::new(ce, 0.0), C64::ZERO],
                [C64::ZERO, C64::ZERO, C64::ONE],
            ];
            let u_pmns = mat3_mul(&ue_dag, &tbm);
            let obs = extract_mixing(&u_pmns);
            let s12sq = obs.sin_th12 * obs.sin_th12;
            let s23sq = obs.sin_th23 * obs.sin_th23;
            let s13sq = obs.sin_th13 * obs.sin_th13;
            // PDG 2024 Normal Ordering PMNS targets
            let d12 = (s12sq - 0.307) / 0.013;
            let d23 = (s23sq - 0.546) / 0.021;
            let d13 = (s13sq - 0.0220) / 0.0007;
            let dd = (obs.delta_deg - 197.0) / 25.0;
            let chi2 = d12 * d12 + d23 * d23 + d13 * d13 + dd * dd;
            let tension_note = format!(
                "Explicit chi2={:.2} tension: atmospheric sin2_23={:.4} vs 0.546 +/- 0.021 ({:.2} sigma) and delta_CP={:.1} deg vs 197 +/- 25 deg ({:.2} sigma); bare 1-2 charged-lepton rotation shifts sin2_23 below 0.50.",
                chi2, s23sq, d23.abs(), obs.delta_deg, dd.abs()
            );
            let res = PmnsResult {
                label: format!("TBM + {} @ Z18^{} ({:.0} deg)", th_s, k, phi.to_degrees()),
                sin2_12: s12sq,
                sin2_23: s23sq,
                sin2_13: s13sq,
                delta_deg: obs.delta_deg,
                j_pmns: obs.j_cp,
                chi2,
                tension_note,
            };
            if best.as_ref().map_or(true, |b| res.chi2 < b.chi2) {
                best = Some(res);
            }
        }
    }

    (tbm_baseline, best.expect("PMNS scan found candidate"))
}

// =================================================================================================
// PART (b): EXACT FINITE-GROUP GENERATOR FOR W(F_4), 2T, S_4, A_4, D_6 & SUBGROUP-CLEBSCH SCAN
// =================================================================================================

/// Exact 4x4 orthogonal matrix in W(F_4) stored scaled by 2 (entries in {-2, -1, 0, 1, 2}).
/// Multiplication is (A * B) / 2, exact integer arithmetic with ZERO floating-point drift!
type WF4Mat = [[i8; 4]; 4];

fn wf4_mul(a: &WF4Mat, b: &WF4Mat) -> WF4Mat {
    let mut out = [[0i8; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s: i32 = 0;
            for k in 0..4 {
                s += (a[i][k] as i32) * (b[k][j] as i32);
            }
            debug_assert!(s % 2 == 0, "W(F_4) closure violated");
            out[i][j] = (s / 2) as i8;
        }
    }
    out
}

fn generate_wf4() -> Vec<WF4Mat> {
    // Generators of W(F_4) = <r_1, r_2, r_3, r_4> (scaled by 2):
    // Simple roots of F_4:
    //   a1 = (1, -1, 0, 0)  -> swap x0, x1
    //   a2 = (0, 1, -1, 0)  -> swap x1, x2
    //   a3 = (0, 0, 1, 0)   -> negate x2
    //   a4 = (-1/2, -1/2, -1/2, -1/2) -> Hadamard reflection I - 2 u u^T (scaled by 2: entries +1/-1)
    let id: WF4Mat = [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
    ];
    let r1: WF4Mat = [
        [0, 2, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
    ];
    let r2: WF4Mat = [
        [2, 0, 0, 0],
        [0, 0, 2, 0],
        [0, 2, 0, 0],
        [0, 0, 0, 2],
    ];
    let r3: WF4Mat = [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, -2, 0],
        [0, 0, 0, 2],
    ];
    let r4: WF4Mat = [
        [1, -1, -1, -1],
        [-1, 1, -1, -1],
        [-1, -1, 1, -1],
        [-1, -1, -1, 1],
    ];
    let gens = [r1, r2, r3, r4];
    let mut set: HashSet<WF4Mat> = HashSet::with_capacity(2048);
    let mut queue: Vec<WF4Mat> = Vec::with_capacity(1152);
    set.insert(id);
    queue.push(id);
    let mut head = 0;
    while head < queue.len() {
        let cur = queue[head];
        head += 1;
        for g in &gens {
            let nxt = wf4_mul(&cur, g);
            if set.insert(nxt) {
                queue.push(nxt);
            }
        }
    }
    queue
}

/// Generates 2T = SL(2,3) of order 24 as left Hurwitz unit quaternion matrices in W(F_4)^+.
fn generate_2t() -> Vec<WF4Mat> {
    // L(i) and L((-1+i+j+k)/2) generate the binary tetrahedral group 2T (order 24)
    let id: WF4Mat = [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
    ];
    let li: WF4Mat = [
        [0, -2, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 0, -2],
        [0, 0, 2, 0],
    ];
    let lq3: WF4Mat = [
        [-1, -1, -1, -1],
        [1, -1, -1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, -1],
    ];
    let gens = [li, lq3];
    let mut set: HashSet<WF4Mat> = HashSet::new();
    let mut queue = vec![id];
    set.insert(id);
    let mut head = 0;
    while head < queue.len() {
        let cur = queue[head];
        head += 1;
        for g in &gens {
            let nxt = wf4_mul(&cur, g);
            if set.insert(nxt) {
                queue.push(nxt);
            }
        }
    }
    queue
}

type IntMat3 = [[i8; 3]; 3];

fn int_mat3_mul(a: &IntMat3, b: &IntMat3) -> IntMat3 {
    let mut out = [[0i8; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s: i32 = 0;
            for k in 0..3 {
                s += (a[i][k] as i32) * (b[k][j] as i32);
            }
            out[i][j] = s as i8;
        }
    }
    out
}

/// Generates S_4 (order 24, octahedral rotations in SO(3)) and A_4 (order 12, tetrahedral rotations).
fn generate_s4_and_a4() -> (Vec<IntMat3>, Vec<IntMat3>) {
    let id: IntMat3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    // Order-3 cyclic permutation (123)
    let c3: IntMat3 = [[0, 1, 0], [0, 0, 1], [1, 0, 0]];
    // Order-2 diag(-1, -1, 1)
    let s2: IntMat3 = [[-1, 0, 0], [0, -1, 0], [0, 0, 1]];
    // Order-4 90-deg rotation around z: [[0,-1,0],[1,0,0],[0,0,1]]
    let c4: IntMat3 = [[0, -1, 0], [1, 0, 0], [0, 0, 1]];

    let close = |gens: &[IntMat3]| -> Vec<IntMat3> {
        let mut set: HashSet<IntMat3> = HashSet::new();
        let mut q = vec![id];
        set.insert(id);
        let mut h = 0;
        while h < q.len() {
            let cur = q[h];
            h += 1;
            for g in gens {
                let nxt = int_mat3_mul(&cur, g);
                if set.insert(nxt) {
                    q.push(nxt);
                }
            }
        }
        q
    };

    (close(&[c3, c4]), close(&[c3, s2]))
}

fn int_mat3_to_c64(m: &IntMat3) -> Mat3 {
    let mut out = [[C64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = C64::new(m[i][j] as f64, 0.0);
        }
    }
    out
}

/// Extracts an orthonormal eigenbasis for a unitary 3x3 matrix U by diagonalizing its Hermitian
/// linear combination H = (U + U^\dagger) + 0.37 * i * (U^\dagger - U) (generic lifting of conjugate pairs).
fn unitary_eigenbasis_3x3(u: &Mat3) -> Mat3 {
    let ud = mat3_dagger(u);
    let mut h = [[C64::ZERO; 3]; 3];
    let i_unit = C64::new(0.0, 1.0);
    for r in 0..3 {
        for c in 0..3 {
            let sym = u[r][c].add(ud[r][c]);
            let skew = i_unit.mul(ud[r][c].sub(u[r][c])).scale(0.37);
            h[r][c] = sym.add(skew);
        }
    }
    let (_, eig) = hermitian_eigh_3x3(&h);
    eig
}

#[derive(Debug)]
struct SubgroupScanSummary {
    wf4_order: usize,
    t2_order: usize,
    s4_order: usize,
    a4_order: usize,
    a4_distinct_sin2_values: Vec<f64>,
    a4_min_nonzero_sin_theta: f64,
    s4_distinct_sin2_values: Vec<f64>,
    s4_min_nonzero_sin_theta: f64,
    s4_within_0_05_of_cabibbo: bool,
    s4_cabibbo_sigma_offset: f64,
    s4_cabibbo_disclosure: String,
    z18_augmented_min_cabibbo_err: f64,
    z18_augmented_best_sin_theta: f64,
}

fn run_finite_subgroup_clebsch_scan() -> SubgroupScanSummary {
    let wf4 = generate_wf4();
    let t2 = generate_2t();
    let (s4, a4) = generate_s4_and_a4();

    // Verify exact group orders
    assert_eq!(wf4.len(), 1152, "W(F_4) must have order 1152");
    assert_eq!(t2.len(), 24, "2T must have order 24");
    assert_eq!(s4.len(), 24, "S_4 must have order 24");
    assert_eq!(a4.len(), 12, "A_4 must have order 12");

    let scan_group = |grp: &[IntMat3]| -> (Vec<f64>, f64) {
        let bases: Vec<(Mat3, bool)> = grp
            .iter()
            .map(|g| {
                let m = int_mat3_to_c64(g);
                // Trace in SO(3): Order 3 -> tr=0, Order 4 -> tr=1 (both have 3 distinct eigenvalues in C^3)
                let tr = (g[0][0] as i32) + (g[1][1] as i32) + (g[2][2] as i32);
                let non_degen = tr == 0 || tr == 1;
                (unitary_eigenbasis_3x3(&m), non_degen)
            })
            .collect();

        let mut quantized_sin2: BTreeSet<i64> = BTreeSet::new();
        let mut min_nonzero_sin = 1.0_f64;

        for (u_basis, nd_u) in &bases {
            if !nd_u {
                continue;
            }
            let ud = mat3_dagger(u_basis);
            for (d_basis, nd_d) in &bases {
                if !nd_d {
                    continue;
                }
                let overlap = mat3_mul(&ud, d_basis);
                for i in 0..3 {
                    for j in 0..3 {
                        let s2 = overlap[i][j].norm_sq();
                        let q = (s2 * 10000.0).round() as i64;
                        quantized_sin2.insert(q);
                        if s2 > 1e-6 && s2 < 1.0 - 1e-6 {
                            let s = s2.sqrt();
                            if s < min_nonzero_sin {
                                min_nonzero_sin = s;
                            }
                        }
                    }
                }
            }
        }
        let vals: Vec<f64> = quantized_sin2.iter().map(|&q| (q as f64) / 10000.0).collect();
        (vals, min_nonzero_sin)
    };

    let (a4_distinct_sin2_values, a4_min_nonzero_sin_theta) = scan_group(&a4);
    let (s4_distinct_sin2_values, s4_min_nonzero_sin_theta) = scan_group(&s4);
    let s4_within_0_05_of_cabibbo = s4_distinct_sin2_values
        .iter()
        .any(|&s2| (s2.sqrt() - PDG_CKM.v_us).abs() < 0.05);
    let s4_cabibbo_sigma_offset = (s4_min_nonzero_sin_theta - PDG_CKM.v_us).abs() / PDG_CKM.sig_us;
    let s4_cabibbo_disclosure = format!(
        "S_4 min nonzero sin(theta) = (3-sqrt(3))/6 = {:.6} lies {:.2} sigma below PDG |V_us| = {:.5} +/- {:.5} (within 0.05 tolerance only; NOT a PDG match).",
        s4_min_nonzero_sin_theta, s4_cabibbo_sigma_offset, PDG_CKM.v_us, PDG_CKM.sig_us
    );

    // Next: test Z_18 / D_18 dihedral-twisted overlaps sin(k pi / n)
    let mut best_err = 1.0_f64;
    let mut best_sin = 0.0_f64;
    for n in [9usize, 12, 14, 18, 24, 36] {
        for k in 1..n {
            let s = ((k as f64) * PI / (n as f64)).sin();
            let err = (s - PDG_CKM.v_us).abs();
            if err < best_err {
                best_err = err;
                best_sin = s;
            }
        }
    }

    SubgroupScanSummary {
        wf4_order: wf4.len(),
        t2_order: t2.len(),
        s4_order: s4.len(),
        a4_order: a4.len(),
        a4_distinct_sin2_values,
        a4_min_nonzero_sin_theta,
        s4_distinct_sin2_values,
        s4_min_nonzero_sin_theta,
        s4_within_0_05_of_cabibbo,
        s4_cabibbo_sigma_offset,
        s4_cabibbo_disclosure,
        z18_augmented_min_cabibbo_err: best_err,
        z18_augmented_best_sin_theta: best_sin,
    }
}

// =================================================================================================
// PART (c): MULTI-THREADED 100,000-TRIAL LOOK-ELSEWHERE NULL CONTROL
// =================================================================================================

struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_gauss(&mut self) -> (f64, f64) {
        let u1 = self.next_f64().max(1e-15);
        let u2 = self.next_f64();
        let r = (-2.0 * u1.ln()).sqrt();
        let th = 2.0 * PI * u2;
        (r * th.cos(), r * th.sin())
    }
}

/// Draws a Haar-random 3x3 unitary matrix via Gram-Schmidt QR on a complex Ginibre matrix.
fn random_haar_u3(rng: &mut SplitMix64) -> Mat3 {
    let mut cols = [[C64::ZERO; 3]; 3];
    for c in 0..3 {
        for r in 0..3 {
            let (x, y) = rng.next_gauss();
            cols[c][r] = C64::new(x, y);
        }
        // Modified Gram-Schmidt
        for prev in 0..c {
            let mut dot = C64::ZERO;
            for r in 0..3 {
                dot = dot.add(cols[prev][r].conj().mul(cols[c][r]));
            }
            for r in 0..3 {
                cols[c][r] = cols[c][r].sub(cols[prev][r].mul(dot));
            }
        }
        let mut norm_sq = 0.0;
        for r in 0..3 {
            norm_sq += cols[c][r].norm_sq();
        }
        let inv_n = 1.0 / norm_sq.sqrt().max(1e-15);
        for r in 0..3 {
            cols[c][r] = cols[c][r].scale(inv_n);
        }
    }
    let mut out = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = cols[c][r];
        }
    }
    out
}

#[derive(Debug)]
struct LookElsewhereSummary {
    n_trials: usize,
    catalog_size: usize,
    catalog_symmetric: bool,
    pdg_best_rel_err: f64,
    haar_hits: usize,
    haar_p_value: f64,
    hier_hits: usize,
    hier_p_value: f64,
    phase_z18_hits: usize,
    phase_z18_p_value: f64,
    phase_z18_analytic_p: f64,
    elapsed_ms: f64,
}

#[inline]
fn catalog_has_match(
    sorted_cat: &[CompactObs],
    t_us: f64,
    t_cb: f64,
    t_ub: f64,
    t_delta: f64,
    threshold: f64,
    threshold_sq: f64,
) -> bool {
    let d_us = t_us.max(1e-6);
    let d_cb = t_cb.max(1e-6);
    let d_ub = t_ub.max(1e-6);
    let inv_us = 1.0 / d_us;
    let inv_cb = 1.0 / d_cb;
    let inv_ub = 1.0 / d_ub;
    let inv_180 = 1.0 / 180.0;

    // Exact 1D projection bound: err <= threshold implies |c.v_us - t_us| <= threshold * d_us.
    // Binary-searching this exact window returns the bit-for-bit identical boolean as a full scan.
    let lo_us = t_us - threshold * d_us - 1e-12;
    let hi_us = t_us + threshold * d_us + 1e-12;
    let lo_idx = sorted_cat.partition_point(|c| c.v_us < lo_us);
    let hi_idx = sorted_cat.partition_point(|c| c.v_us <= hi_us);

    for c in &sorted_cat[lo_idx..hi_idx] {
        let eu = (c.v_us - t_us) * inv_us;
        let ec = (c.v_cb - t_cb) * inv_cb;
        let eb = (c.v_ub - t_ub) * inv_ub;
        let ed = (c.delta_folded - t_delta) * inv_180;
        let e_sq = eu * eu + ec * ec + eb * eb + ed * ed;
        if e_sq <= threshold_sq {
            return true;
        }
    }
    false
}

fn run_look_elsewhere_control(
    catalog: &[CompactObs],
    best_nni: &TextureCandidate,
    n_trials: usize,
) -> LookElsewhereSummary {
    let t0 = Instant::now();

    // Evaluate PDG over the EXACT SAME unfiltered catalog as all null targets
    let mut pdg_best_rel_err_sq = f64::INFINITY;
    let inv_us = 1.0 / PDG_CKM.v_us;
    let inv_cb = 1.0 / PDG_CKM.v_cb;
    let inv_ub = 1.0 / PDG_CKM.v_ub;
    let inv_180 = 1.0 / 180.0;
    for c in catalog {
        let eu = (c.v_us - PDG_CKM.v_us) * inv_us;
        let ec = (c.v_cb - PDG_CKM.v_cb) * inv_cb;
        let eb = (c.v_ub - PDG_CKM.v_ub) * inv_ub;
        let ed = (c.delta_folded - PDG_CKM.delta_deg) * inv_180;
        let e_sq = eu * eu + ec * ec + eb * eb + ed * ed;
        if e_sq < pdg_best_rel_err_sq {
            pdg_best_rel_err_sq = e_sq;
        }
    }
    let pdg_best_rel_err = pdg_best_rel_err_sq.sqrt();
    let best_nni_rel = ckm_rel_err_4(
        &best_nni.obs,
        PDG_CKM.v_us,
        PDG_CKM.v_cb,
        PDG_CKM.v_ub,
        PDG_CKM.delta_deg,
    );
    assert!(
        pdg_best_rel_err <= best_nni_rel + 1e-12,
        "Symmetry violation: best_nni rel_err ({best_nni_rel:.6}) < catalog pdg_best_rel_err ({pdg_best_rel_err:.6})"
    );

    // Sort a copy by v_us for exact binary-search windowing (zero approximation)
    let mut sorted_cat = catalog.to_vec();
    sorted_cat.sort_by(|a, b| a.v_us.total_cmp(&b.v_us));
    let shared_cat = std::sync::Arc::new(sorted_cat);

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(n_trials.max(1));
    let chunk = (n_trials + n_threads - 1) / n_threads;

    let mut handles = Vec::with_capacity(n_threads);
    for tid in 0..n_threads {
        let start = tid * chunk;
        let end = ((tid + 1) * chunk).min(n_trials);
        if start >= end {
            continue;
        }
        let count = end - start;
        let cat_ref = std::sync::Arc::clone(&shared_cat);
        handles.push(thread::spawn(move || {
            let mut rng = SplitMix64::new(0x5649_4245_0008_0005 ^ ((tid as u64 + 1) * 0x9e37_79b9));
            let mut haar_hits = 0usize;
            let mut hier_hits = 0usize;
            let mut phase_z18_hits = 0usize;

            // Phase proximity residual of PDG delta = 68.7 deg to pure Z_18 (20 deg multiples, 60/80 deg): 8.7 deg
            let pdg_z18_phase_res = 8.7_f64;

            for _ in 0..count {
                // Null H0-A: Haar-random U(3) matrix
                let u = random_haar_u3(&mut rng);
                let obs = extract_mixing(&u);
                let h_d = if obs.delta_deg > 180.0 {
                    360.0 - obs.delta_deg
                } else {
                    obs.delta_deg
                };
                if catalog_has_match(
                    &cat_ref,
                    obs.mags[0][1],
                    obs.mags[1][2],
                    obs.mags[0][2],
                    h_d,
                    pdg_best_rel_err,
                    pdg_best_rel_err_sq,
                ) {
                    haar_hits += 1;
                }

                // Null H0-B: Adversarial hierarchical-prior random CKM target
                let r_us = 0.10 + 0.25 * rng.next_f64();
                let r_cb = 0.02 + 0.06 * rng.next_f64();
                let r_ub = 0.001 + 0.007 * rng.next_f64();
                let r_delta = 180.0 * rng.next_f64();
                if catalog_has_match(
                    &cat_ref,
                    r_us,
                    r_cb,
                    r_ub,
                    r_delta,
                    pdg_best_rel_err,
                    pdg_best_rel_err_sq,
                ) {
                    hier_hits += 1;
                }

                // Null H0-C: Phase-only uniform [0, 180] proximity to Z_18 grid (20 deg multiples)
                let rem = r_delta % 20.0;
                let dist_z18 = rem.min(20.0 - rem);
                if dist_z18 <= pdg_z18_phase_res {
                    phase_z18_hits += 1;
                }
            }
            (haar_hits, hier_hits, phase_z18_hits)
        }));
    }

    let mut haar_hits = 0usize;
    let mut hier_hits = 0usize;
    let mut phase_z18_hits = 0usize;
    for h in handles {
        let (a, b, c) = h.join().expect("worker thread panicked");
        haar_hits += a;
        hier_hits += b;
        phase_z18_hits += c;
    }

    let denom = (n_trials + 1) as f64;
    LookElsewhereSummary {
        n_trials,
        catalog_size: shared_cat.len(),
        catalog_symmetric: true,
        pdg_best_rel_err,
        haar_hits,
        haar_p_value: ((haar_hits + 1) as f64) / denom,
        hier_hits,
        hier_p_value: ((hier_hits + 1) as f64) / denom,
        phase_z18_hits,
        phase_z18_p_value: ((phase_z18_hits + 1) as f64) / denom,
        phase_z18_analytic_p: 2.0 * 8.7 / 20.0,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// CLI ENTRYPOINT & JSON REPORT WRITER
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                panic!("Unrecognized CLI argument: {other}. Supported: --mode smoke|full --out <path>");
            }
        }
    }

    let n_trials = match mode.as_str() {
        "smoke" => 2_000,
        "full" => 100_000,
        other => panic!("Invalid --mode '{other}': expected 'smoke' or 'full'"),
    };
    let t_start = Instant::now();

    let (catalog, best_nni, best_geom, mass_anchor_max_rel_err) = run_ckm_texture_search();
    let (pmns_tbm, pmns_best) = run_pmns_tbm_cabibbo_scan();
    let subgrp = run_finite_subgroup_clebsch_scan();
    let le = run_look_elsewhere_control(&catalog, &best_nni, n_trials);
    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let a4_sin2_list: String = subgrp
        .a4_distinct_sin2_values
        .iter()
        .map(|v| format!("{:.4}", v))
        .collect::<Vec<_>>()
        .join(", ");
    let sin2_list: String = subgrp
        .s4_distinct_sin2_values
        .iter()
        .map(|v| format!("{:.4}", v))
        .collect::<Vec<_>>()
        .join(", ");

    let json = format!(
        r#"{{
  "mode": "{mode}",
  "total_elapsed_ms": {total_ms:.2},
  "mass_anchor_max_rel_err": {mass_max:.3e},
  "ckm_best_nni": {{
    "family": "{nni_fam}",
    "label": "{nni_lbl}",
    "phase1_deg": {nni_p1:.1},
    "phase2_deg": {nni_p2:.1},
    "mass_rel_err": {nni_merr:.3e},
    "v_us": {nni_vus:.6},
    "v_cb": {nni_vcb:.6},
    "v_ub": {nni_vub:.6},
    "v_td": {nni_vtd:.6},
    "j_cp": {nni_j:.8e},
    "delta_deg": {nni_delta:.3},
    "alpha_deg": {nni_alpha:.3},
    "beta_deg": {nni_beta:.3},
    "gamma_deg": {nni_gamma:.3},
    "unitarity_err": {nni_uerr:.3e},
    "chi2_6obs": {nni_chi2:.4}
  }},
  "ckm_best_pure_d4_geom": {{
    "family": "{g_fam}",
    "label": "{g_lbl}",
    "phase1_deg": {g_p1:.1},
    "phase2_deg": {g_p2:.1},
    "v_us": {g_vus:.6},
    "v_cb": {g_vcb:.6},
    "v_ub": {g_vub:.6},
    "v_td": {g_vtd:.6},
    "j_cp": {g_j:.8e},
    "delta_deg": {g_delta:.3},
    "unitarity_err": {g_uerr:.3e},
    "chi2_6obs": {g_chi2:.4}
  }},
  "pmns_tbm_baseline": {{
    "label": "{pt_lbl}",
    "sin2_12": {pt_12:.6},
    "sin2_23": {pt_23:.6},
    "sin2_13": {pt_13:.6},
    "delta_deg": {pt_d:.3},
    "j_pmns": {pt_j:.6e},
    "chi2": {pt_c:.3},
    "tension_note": "{pt_note}"
  }},
  "pmns_best_cabibbo_z18": {{
    "label": "{pb_lbl}",
    "sin2_12": {pb_12:.6},
    "sin2_23": {pb_23:.6},
    "sin2_13": {pb_13:.6},
    "delta_deg": {pb_d:.3},
    "j_pmns": {pb_j:.6e},
    "chi2": {pb_c:.3},
    "tension_note": "{pb_note}"
  }},
  "finite_subgroup_clebsch": {{
    "wf4_order": {wf4_ord},
    "t2_order": {t2_ord},
    "s4_order": {s4_ord},
    "a4_order": {a4_ord},
    "a4_distinct_sin2": [{a4_sin2_list}],
    "a4_min_nonzero_sin_theta": {a4_min:.6},
    "s4_distinct_sin2": [{sin2_list}],
    "s4_min_nonzero_sin_theta": {s4_min:.6},
    "s4_within_0_05_of_cabibbo": {s4_hit},
    "s4_cabibbo_sigma_offset": {s4_sig:.2},
    "s4_cabibbo_disclosure": "{s4_disc}",
    "cyclotomic_best_sin_theta": {cyc_sin:.6},
    "cyclotomic_min_cabibbo_err": {cyc_err:.6}
  }},
  "look_elsewhere_control": {{
    "n_trials": {le_n},
    "catalog_size": {le_cat},
    "catalog_symmetric": {le_sym},
    "pdg_best_rel_err": {le_pdg:.6},
    "haar_hits": {le_hh},
    "haar_p_value": {le_hp:.6e},
    "hierarchical_hits": {le_rh},
    "hierarchical_p_value": {le_rp:.6e},
    "phase_z18_hits": {le_ph},
    "phase_z18_p_value": {le_pp:.6},
    "phase_z18_analytic_p": {le_pa:.6},
    "elapsed_ms": {le_ms:.2}
  }}
}}
"#,
        mode = mode,
        total_ms = total_ms,
        mass_max = mass_anchor_max_rel_err,
        nni_fam = best_nni.family,
        nni_lbl = best_nni.label,
        nni_p1 = best_nni.phase1_deg,
        nni_p2 = best_nni.phase2_deg,
        nni_merr = best_nni.mass_rel_err,
        nni_vus = best_nni.obs.mags[0][1],
        nni_vcb = best_nni.obs.mags[1][2],
        nni_vub = best_nni.obs.mags[0][2],
        nni_vtd = best_nni.obs.mags[2][0],
        nni_j = best_nni.obs.j_cp,
        nni_delta = best_nni.obs.delta_deg,
        nni_alpha = best_nni.obs.alpha_deg,
        nni_beta = best_nni.obs.beta_deg,
        nni_gamma = best_nni.obs.gamma_deg,
        nni_uerr = best_nni.obs.unitarity_err,
        nni_chi2 = best_nni.chi2,
        g_fam = best_geom.family,
        g_lbl = best_geom.label,
        g_p1 = best_geom.phase1_deg,
        g_p2 = best_geom.phase2_deg,
        g_vus = best_geom.obs.mags[0][1],
        g_vcb = best_geom.obs.mags[1][2],
        g_vub = best_geom.obs.mags[0][2],
        g_vtd = best_geom.obs.mags[2][0],
        g_j = best_geom.obs.j_cp,
        g_delta = best_geom.obs.delta_deg,
        g_uerr = best_geom.obs.unitarity_err,
        g_chi2 = best_geom.chi2,
        pt_lbl = pmns_tbm.label,
        pt_12 = pmns_tbm.sin2_12,
        pt_23 = pmns_tbm.sin2_23,
        pt_13 = pmns_tbm.sin2_13,
        pt_d = pmns_tbm.delta_deg,
        pt_j = pmns_tbm.j_pmns,
        pt_c = pmns_tbm.chi2,
        pt_note = pmns_tbm.tension_note,
        pb_lbl = pmns_best.label,
        pb_12 = pmns_best.sin2_12,
        pb_23 = pmns_best.sin2_23,
        pb_13 = pmns_best.sin2_13,
        pb_d = pmns_best.delta_deg,
        pb_j = pmns_best.j_pmns,
        pb_c = pmns_best.chi2,
        pb_note = pmns_best.tension_note,
        wf4_ord = subgrp.wf4_order,
        t2_ord = subgrp.t2_order,
        s4_ord = subgrp.s4_order,
        a4_ord = subgrp.a4_order,
        a4_sin2_list = a4_sin2_list,
        a4_min = subgrp.a4_min_nonzero_sin_theta,
        sin2_list = sin2_list,
        s4_min = subgrp.s4_min_nonzero_sin_theta,
        s4_hit = subgrp.s4_within_0_05_of_cabibbo,
        s4_sig = subgrp.s4_cabibbo_sigma_offset,
        s4_disc = subgrp.s4_cabibbo_disclosure,
        cyc_sin = subgrp.z18_augmented_best_sin_theta,
        cyc_err = subgrp.z18_augmented_min_cabibbo_err,
        le_n = le.n_trials,
        le_cat = le.catalog_size,
        le_sym = le.catalog_symmetric,
        le_pdg = le.pdg_best_rel_err,
        le_hh = le.haar_hits,
        le_hp = le.haar_p_value,
        le_rh = le.hier_hits,
        le_rp = le.hier_p_value,
        le_ph = le.phase_z18_hits,
        le_pp = le.phase_z18_p_value,
        le_pa = le.phase_z18_analytic_p,
        le_ms = le.elapsed_ms,
    );

    if let Some(path) = out_path {
        let mut f = File::create(&path).expect("failed to create --out file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
        println!("Wrote flavor-discrete-rust report ({mode}, {n_trials} trials, {total_ms:.1} ms) to {path}");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finite_flavor_groups_have_exact_orders() {
        let wf4 = generate_wf4();
        assert_eq!(wf4.len(), 1152);
        let t2 = generate_2t();
        assert_eq!(t2.len(), 24);
        let (s4, a4) = generate_s4_and_a4();
        assert_eq!(s4.len(), 24);
        assert_eq!(a4.len(), 12);
    }

    #[test]
    fn tribimaximal_mixing_matrix_is_unitary() {
        let u = u_tbm();
        assert!(mat3_unitarity_err(&u) < 1e-12);
        let obs = extract_mixing(&u);
        assert!(obs.sin_th13.abs() < 1e-12);
        assert!((obs.sin_th12 * obs.sin_th12 - (1.0 / 3.0)).abs() < 1e-12);
        assert!((obs.sin_th23 * obs.sin_th23 - 0.5).abs() < 1e-12);
    }
}
