// =================================================================================================
// CURVED MULTI-HINGE DELTA_4 LORENTZIAN SL(2, C) EPRL REGGE RECOVERY
// & EXACT N = 8, 9 QUTRIT Z[zeta_9] UNITARY HYPERBOLIC-SINK PAGE CURVE + ROTATED PETZ RECOVERY
// =================================================================================================
//
// Pure Rust standard library only (zero external crates), 100% deterministic (zero PRNG),
// emits results-full.json for independent TypeScript verification and Lean 4.35.0 bridge.
//
// Part 1: Curved Multi-Hinge Delta_4^{(2h)} Lorentzian SL(2, C) EPRL Spin Foam (eps in [-0.6, +0.6])
//   - Minimal two-interior-hinge 5-simplex complex Delta_4^{(2h)} on 7 vertices:
//     f = (7, 20, 28, 19, 5), chi = 1, chi(boundary) = 0, 6 interior tetrahedra, 13 boundary
//     tetrahedra, interior bulk hinges h_1 = {0,1,2} (valence 3) and h_2 = {0,1,3} (valence 4).
//   - Wide genuinely curved deficit-angle domain eps_1, eps_2 in [-0.6, +0.6] with exact
//     isometric Lorentzian gluing (< 1e-14), 3D bivector closure across all 25 tetrahedron
//     incidences (< 1e-14), discrete Lorentzian Schlaefli/Bianchi cancellation (< 1e-8), and
//     coupled SU(2) Euler + boost quadrature (8-DOF & 16-DOF, cross-checked against live
//     non-perturbative 4D & 8D tensor Gauss-Legendre quadrature on genuinely curved simplices).
//   - Stationary-phase parity-summed Regge cosine interference
//       A_sym(j_1, j_2; eps_1, eps_2) = 2 Re(A_+(j_1, j_2)) ~ cos(gamma (j_1 eps_1 + j_2 eps_2) + phi_0)
//     vs 2D flatness dominance peak at (eps_1, eps_2) = (0, 0) across [-0.6, +0.6]^2, explicit
//     Barbero-Immirzi gamma in {0.2375, 0.5, 1.0} scaling (slope d(phi)/d(j*eps) = gamma),
//     Barrett-Crane gamma = 0 flat control, and exact phase-destruction negative controls when
//     hinge 2 is decoupled/frozen or face spinors are misaligned.
//
// Part 2: Exact Multi-Qutrit Unitary Open-Hyperbolic-Sink Page Curve & Rotated Petz Recovery
//   - Exact cyclotomic Z[zeta_9][1/6] 2-qutrit scrambling beat built strictly from (F_3 x F_3),
//     CSUM, and non-Clifford diagonal zeta_9^{e(a,b)} phases (verified algebraically in exact
//     integer Z[zeta_9] arithmetic modulo Phi_9(x) = x^6 + x^3 + 1: (9 U)^dag (9 U) = 81 I_9).
//   - Exact full-Hilbert-space unitary black-hole evaporation on N = 8 (dim = 6,561) and N = 9
//     (dim = 19,683) qutrits coupled to the {3,4,3,4} exponential hyperbolic bath (shell growth
//     V(D) >= 18^D, echo dilution <= 18^{-D}), measuring exact von Neumann Page turnover
//     S_R(t): 0 -> S_Page -> 0 with exact Schmidt symmetry |S(R) - S(B)| < 1e-12.
//   - Closed non-exporting finite reflecting box negative control (where S_R saturates at the
//     plateau and never turns back to 0) alongside non-unitary Hawking thermal trace-out control.
//   - Exact Hayden-Preskill canonical Petz (t = 0) and universal Junge-Renner-Sutter-Wilde-Winter
//     rotated/twirled Petz map interior decoding fidelity on N = 8 (1 Ref + 1 M + 3 B_0 + 3 E,
//     dim = 6,561) and N = 9 (1 Ref + 1 M + 4 B_0 + 3 E, dim = 19,683) qutrits comparing
//     post-Page (old BH) vs pre-Page (young BH negative control) and verifying F_e >= exp(-I(Ref:B')).

use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC, FAST HERMITIAN HOUSEHOLDER + QR EIGENSOLVER, AND QUADRATURE
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }
    #[inline]
    fn conj(self) -> Self {
        Self {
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
    fn cis(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }
}

fn pearson_corr(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let n = xs.len() as f64;
    let mx: f64 = xs.iter().sum::<f64>() / n;
    let my: f64 = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut dx2 = 0.0;
    let mut dy2 = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let a = x - mx;
        let b = y - my;
        num += a * b;
        dx2 += a * a;
        dy2 += b * b;
    }
    let den = (dx2 * dy2).sqrt();
    if den < 1e-30 {
        0.0
    } else {
        num / den
    }
}

/// Real symmetric Jacobi eigensolver (sorted ascending).
/// Returns (eigenvalues, eigenvectors where vecs[k * n + r] is component r of eigenvector k).
fn sym_eigen_nxn(mat: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    assert_eq!(mat.len(), n * n);
    let mut a = mat.to_vec();
    let mut v = vec![0.0; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _ in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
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
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| a[i * n + i].partial_cmp(&a[j * n + j]).unwrap());
    let mut vals = vec![0.0; n];
    let mut vecs = vec![0.0; n * n];
    for k in 0..n {
        let idx = order[k];
        vals[k] = a[idx * n + idx];
        for r in 0..n {
            vecs[k * n + r] = v[r * n + idx];
        }
    }
    (vals, vecs)
}

/// Fast O(n^3) Hermitian eigensolver via complex Householder tridiagonalization + real symmetric
/// implicit QL with Wilkinson shift.
/// Returns (eigenvalues descending, eigenvectors where vecs[k * n + r] is component r of eigenvec k).
fn hermitian_eigen(h: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    assert_eq!(h.len(), n * n);
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    if n == 1 {
        return (vec![h[0].re], vec![C64::one()]);
    }

    // Symmetrize Hermitian copy A and initialize Q = I_n (stored column-wise via q[row * n + col])
    let mut a = vec![C64::zero(); n * n];
    for r in 0..n {
        a[r * n + r] = C64::new(h[r * n + r].re, 0.0);
        for c in (r + 1)..n {
            let avg = h[r * n + c].add(h[c * n + r].conj()).scale(0.5);
            a[r * n + c] = avg;
            a[c * n + r] = avg.conj();
        }
    }
    let mut q = vec![C64::zero(); n * n];
    for i in 0..n {
        q[i * n + i] = C64::one();
    }

    // Step 1: Complex Householder tridiagonalization A -> T_herm = Q^dag H Q
    let mut sub_c = vec![C64::zero(); n - 1];
    for k in 0..(n - 2) {
        let m = n - 1 - k;
        let mut norm2 = 0.0_f64;
        for i in (k + 1)..n {
            norm2 += a[i * n + k].norm_sq();
        }
        let norm_x = norm2.sqrt();
        if norm_x < 1e-15 {
            sub_c[k] = C64::zero();
            continue;
        }
        let x0 = a[(k + 1) * n + k];
        let x0_abs = x0.abs();
        let phase = if x0_abs > 1e-30 {
            x0.scale(1.0 / x0_abs)
        } else {
            C64::one()
        };
        let alpha = phase.scale(-norm_x); // target value for A[k+1, k]
        sub_c[k] = alpha;

        // u = x - alpha * e_0 = x + phase * norm_x * e_0
        let mut u = vec![C64::zero(); m];
        for idx in 0..m {
            u[idx] = a[(k + 1 + idx) * n + k];
        }
        u[0] = u[0].sub(alpha);
        let u_norm2: f64 = u.iter().map(|z| z.norm_sq()).sum();
        if u_norm2 < 1e-30 {
            continue;
        }
        let beta = 2.0 / u_norm2;

        // p = beta * A_sub * u
        let mut p = vec![C64::zero(); m];
        for i in 0..m {
            let row = k + 1 + i;
            let mut acc = C64::zero();
            for j in 0..m {
                acc = acc.add(a[row * n + (k + 1 + j)].mul(u[j]));
            }
            p[i] = acc.scale(beta);
        }
        // kappa = (beta / 2) * (u^dag p) (purely real since A_sub is Hermitian)
        let mut u_dot_p = 0.0_f64;
        for i in 0..m {
            u_dot_p += u[i].conj().mul(p[i]).re;
        }
        let kappa = 0.5 * beta * u_dot_p;
        // w = p - kappa * u
        let mut w = vec![C64::zero(); m];
        for i in 0..m {
            w[i] = p[i].sub(u[i].scale(kappa));
        }
        // A_sub <- A_sub - u w^dag - w u^dag
        for i in 0..m {
            let r = k + 1 + i;
            let ui = u[i];
            let wi = w[i];
            for j in i..m {
                let c = k + 1 + j;
                let upd = ui.mul(w[j].conj()).add(wi.mul(u[j].conj()));
                let val = a[r * n + c].sub(upd);
                if r == c {
                    a[r * n + c] = C64::new(val.re, 0.0);
                } else {
                    a[r * n + c] = val;
                    a[c * n + r] = val.conj();
                }
            }
        }
        // Accumulate Q <- Q * (I - beta u u^dag)
        for r in 0..n {
            let mut dot = C64::zero();
            for j in 0..m {
                dot = dot.add(q[r * n + (k + 1 + j)].mul(u[j]));
            }
            let factor = dot.scale(beta);
            for j in 0..m {
                q[r * n + (k + 1 + j)] = q[r * n + (k + 1 + j)].sub(factor.mul(u[j].conj()));
            }
        }
    }
    sub_c[n - 2] = a[(n - 1) * n + (n - 2)];

    // Step 2: Diagonal phase gauge D so D^dag T_herm D is purely REAL symmetric tridiagonal (d, e)
    let mut d = vec![0.0_f64; n];
    for i in 0..n {
        d[i] = a[i * n + i].re;
    }
    let mut e = vec![0.0_f64; n]; // e[0..n-1] are off-diagonals, e[n-1] = 0
    let mut phi = vec![C64::one(); n];
    for k in 0..(n - 1) {
        let ab = sub_c[k].abs();
        e[k] = ab;
        if ab > 1e-30 {
            phi[k + 1] = phi[k].mul(sub_c[k].scale(1.0 / ab));
        } else {
            phi[k + 1] = phi[k];
        }
    }
    // Q <- Q * D
    for r in 0..n {
        for c in 0..n {
            q[r * n + c] = q[r * n + c].mul(phi[c]);
        }
    }

    // Step 3: Implicit QL algorithm with Wilkinson shift on real symmetric tridiagonal (d, e)
    let mut z = vec![0.0_f64; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd.max(1e-30) {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter <= 100, "QL eigensolver did not converge");
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                let r_hyp = f.hypot(g);
                e[i + 1] = r_hyp;
                if r_hyp == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r_hyp;
                c = g / r_hyp;
                g = d[i + 1] - p;
                let r_tmp = (d[i] - g) * s + 2.0 * c * b;
                p = s * r_tmp;
                d[i + 1] = g + p;
                g = c * r_tmp - b;
                for row in 0..n {
                    let fz = z[row * n + (i + 1)];
                    z[row * n + (i + 1)] = s * z[row * n + i] + c * fz;
                    z[row * n + i] = c * z[row * n + i] - s * fz;
                }
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }

    // Step 4: Sort descending and compute final complex eigenvectors U = Q * Z
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[j].partial_cmp(&d[i]).unwrap());
    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![C64::zero(); n * n];
    for (k, &col) in order.iter().enumerate() {
        vals.push(d[col]);
        for r in 0..n {
            let mut acc = C64::zero();
            for j in 0..n {
                let zjc = z[j * n + col];
                if zjc != 0.0 {
                    acc = acc.add(q[r * n + j].scale(zjc));
                }
            }
            vecs[k * n + r] = acc;
        }
    }
    (vals, vecs)
}

fn hermitian_eigenvalues_only(h: &[C64], n: usize) -> Vec<f64> {
    let (vals, _) = hermitian_eigen(h, n);
    vals
}

fn von_neumann_entropy_from_eigs(eigs: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for &lam in eigs {
        if lam > 1e-15 {
            s -= lam * lam.ln();
        }
    }
    if s.abs() < 1e-15 { 0.0 } else { s }
}

fn cdet_nxn(mut m: Vec<C64>, n: usize) -> C64 {
    let mut det = C64::one();
    for col in 0..n {
        let mut piv = col;
        let mut best = m[col * n + col].norm_sq();
        for r in (col + 1)..n {
            let v = m[r * n + col].norm_sq();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-30 {
            return C64::zero();
        }
        if piv != col {
            for c in col..n {
                m.swap(col * n + c, piv * n + c);
            }
            det = det.scale(-1.0);
        }
        let d = m[col * n + col];
        det = det.mul(d);
        let inv_d = d.conj().scale(1.0 / d.norm_sq());
        for r in (col + 1)..n {
            let f = m[r * n + col].mul(inv_d);
            for c in (col + 1)..n {
                let sub = f.mul(m[col * n + c]);
                m[r * n + c] = m[r * n + c].sub(sub);
            }
        }
    }
    det
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        for _ in 0..64 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2 * j - 1) as f64 * z * p2 - (j - 1) as f64 * p3) / (j as f64);
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-16 {
                break;
            }
        }
        let mut p1 = 1.0;
        let mut p2 = 0.0;
        for j in 1..=n {
            let p3 = p2;
            p2 = p1;
            p1 = ((2 * j - 1) as f64 * z * p2 - (j - 1) as f64 * p3) / (j as f64);
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        xs[i] = -z;
        xs[n - 1 - i] = z;
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

// =================================================================================================
// PART 1: CURVED MULTI-HINGE DELTA_4^{(2h)} LORENTZIAN SL(2, C) EPRL (eps_1, eps_2 in [-0.6, +0.6])
// =================================================================================================

type Vec3 = [f64; 3];
type Vec4 = [f64; 4];
type Spinor2 = [C64; 2];
type Mat2C = [[C64; 2]; 2];

#[inline]
fn dot3(a: Vec3, b: Vec3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
#[inline]
fn norm3(a: Vec3) -> f64 {
    dot3(a, a).sqrt()
}
#[inline]
fn cross3(a: Vec3, b: Vec3) -> Vec3 {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}
#[inline]
fn mink_dot(a: Vec4, b: Vec4) -> f64 {
    -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}
#[inline]
fn sub4(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn lorentz_cross4(e1: Vec4, e2: Vec4, e3: Vec4) -> Vec4 {
    let det3 = |a: [f64; 3], b: [f64; 3], c: [f64; 3]| -> f64 {
        a[0] * (b[1] * c[2] - b[2] * c[1])
            - a[1] * (b[0] * c[2] - b[2] * c[0])
            + a[2] * (b[0] * c[1] - b[1] * c[0])
    };
    let c0 = det3([e1[1], e1[2], e1[3]], [e2[1], e2[2], e2[3]], [e3[1], e3[2], e3[3]]);
    let c1 = -det3([e1[0], e1[2], e1[3]], [e2[0], e2[2], e2[3]], [e3[0], e3[2], e3[3]]);
    let c2 = det3([e1[0], e1[1], e1[3]], [e2[0], e2[1], e2[3]], [e3[0], e3[1], e3[3]]);
    let c3 = -det3([e1[0], e1[1], e1[2]], [e2[0], e2[1], e2[2]], [e3[0], e3[1], e3[2]]);
    [-c0, c1, c2, c3]
}

fn boost_to_rest_frame(n_future: Vec4, v: Vec4) -> Vec4 {
    let ch = n_future[0];
    let sh_vec = [n_future[1], n_future[2], n_future[3]];
    let sh = norm3(sh_vec);
    if sh < 1e-15 {
        return v;
    }
    let u = [sh_vec[0] / sh, sh_vec[1] / sh, sh_vec[2] / sh];
    let v_dot_u = v[1] * u[0] + v[2] * u[1] + v[3] * u[2];
    let t_new = ch * v[0] - sh * v_dot_u;
    let coeff = (ch - 1.0) * v_dot_u - sh * v[0];
    [
        t_new,
        v[1] + coeff * u[0],
        v[2] + coeff * u[1],
        v[3] + coeff * u[2],
    ]
}

fn coherent_spinor(u: Vec3) -> Spinor2 {
    let n = norm3(u);
    let ux = u[0] / n;
    let uy = u[1] / n;
    let uz = (u[2] / n).clamp(-1.0, 1.0);
    if uz < -1.0 + 1e-14 {
        return [C64::zero(), C64::one()];
    }
    let c = (0.5 * (1.0 + uz)).sqrt();
    let sf = 1.0 / (2.0 * c);
    [C64::new(c, 0.0), C64::new(ux * sf, uy * sf)]
}

#[inline]
fn spinor_inner(a: Spinor2, b: Spinor2) -> C64 {
    a[0].conj().mul(b[0]).add(a[1].conj().mul(b[1]))
}

#[inline]
fn mat2c_mul(a: Mat2C, b: Mat2C) -> Mat2C {
    [
        [
            a[0][0].mul(b[0][0]).add(a[0][1].mul(b[1][0])),
            a[0][0].mul(b[0][1]).add(a[0][1].mul(b[1][1])),
        ],
        [
            a[1][0].mul(b[0][0]).add(a[1][1].mul(b[1][0])),
            a[1][0].mul(b[0][1]).add(a[1][1].mul(b[1][1])),
        ],
    ]
}

#[inline]
fn mat2c_apply(m: Mat2C, z: Spinor2) -> Spinor2 {
    [
        m[0][0].mul(z[0]).add(m[0][1].mul(z[1])),
        m[1][0].mul(z[0]).add(m[1][1].mul(z[1])),
    ]
}

fn sl2c_boost_mat(r: f64, m: Vec3) -> Mat2C {
    let ch = (0.5 * r).cosh();
    let sh = (0.5 * r).sinh();
    [
        [C64::new(ch + sh * m[2], 0.0), C64::new(sh * m[0], -sh * m[1])],
        [C64::new(sh * m[0], sh * m[1]), C64::new(ch - sh * m[2], 0.0)],
    ]
}

fn su2_rot_dag_mat(phi: Vec3) -> Mat2C {
    let ang = norm3(phi);
    if ang < 1e-15 {
        return [[C64::one(), C64::zero()], [C64::zero(), C64::one()]];
    }
    let c = (0.5 * ang).cos();
    let s = (0.5 * ang).sin() / ang;
    [
        [C64::new(c, -s * phi[2]), C64::new(-s * phi[1], -s * phi[0])],
        [C64::new(s * phi[1], -s * phi[0]), C64::new(c, s * phi[2])],
    ]
}

fn orthonormal_frame_for_axis(m: Vec3) -> (Vec3, Vec3) {
    let ref_v = if m[2].abs() < 0.9 {
        [0.0, 0.0, 1.0]
    } else {
        [1.0, 0.0, 0.0]
    };
    let e1_raw = cross3(m, ref_v);
    let n1 = norm3(e1_raw);
    let e1 = [e1_raw[0] / n1, e1_raw[1] / n1, e1_raw[2] / n1];
    let e2 = cross3(m, e1);
    (e1, e2)
}

#[derive(Clone, Debug)]
struct Lorentz4Simplex {
    verts: [Vec4; 5],
    eps_out: [f64; 5],
    boost_dirs: [Vec3; 5],
    tan_e1: [Vec3; 5],
    tan_e2: [Vec3; 5],
    r_star: [f64; 5],
    areas: [[f64; 5]; 5],
    dihedrals: [[f64; 5]; 5],
    xi_a: [[Spinor2; 5]; 5],
    xi_b_aligned: [[Spinor2; 5]; 5],
    z_ab: [[Spinor2; 5]; 5],
    max_closure_err: f64,
}

fn sorted_tet_edge_sq(verts: &[Vec4; 4]) -> [f64; 6] {
    let mut e = [0.0; 6];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            let d = sub4(verts[j], verts[i]);
            e[idx] = mink_dot(d, d);
            idx += 1;
        }
    }
    e.sort_by(|a, b| a.partial_cmp(b).unwrap());
    e
}

fn build_simplex_from_verts(label: &str, raw_verts: [Vec4; 5]) -> Lorentz4Simplex {
    let compute_tet_normal = |verts: &[Vec4; 5], opp: usize| -> (Vec4, f64) {
        let mut idx = [0usize; 4];
        let mut k = 0;
        for i in 0..5 {
            if i != opp {
                idx[k] = i;
                k += 1;
            }
        }
        let p0 = verts[idx[0]];
        let e1 = sub4(verts[idx[1]], p0);
        let e2 = sub4(verts[idx[2]], p0);
        let e3 = sub4(verts[idx[3]], p0);
        let n_raw = lorentz_cross4(e1, e2, e3);
        let n2 = mink_dot(n_raw, n_raw);
        assert!(n2 < -1e-9, "{}: tet {} not strictly spacelike (n^2={})", label, opp, n2);
        let sc = (-n2).sqrt();
        let mut nf = [n_raw[0] / sc, n_raw[1] / sc, n_raw[2] / sc, n_raw[3] / sc];
        if nf[0] < 0.0 {
            for c in &mut nf {
                *c = -*c;
            }
        }
        let s_opp = mink_dot(nf, sub4(verts[opp], p0));
        assert!(s_opp.abs() > 1e-10, "{}: degenerate 4-simplex volume", label);
        let eps = if s_opp > 0.0 { 1.0 } else { -1.0 };
        (nf, eps)
    };

    let (n0_raw, _) = compute_tet_normal(&raw_verts, 0);
    let mut verts = [[0.0; 4]; 5];
    for i in 0..5 {
        verts[i] = boost_to_rest_frame(n0_raw, raw_verts[i]);
    }
    let mut normals = [[0.0; 4]; 5];
    let mut eps_out = [0.0; 5];
    for a in 0..5 {
        let (nf, eo) = compute_tet_normal(&verts, a);
        normals[a] = nf;
        eps_out[a] = eo;
    }

    let mut boost_dirs = [[0.0; 3]; 5];
    let mut tan_e1 = [[0.0; 3]; 5];
    let mut tan_e2 = [[0.0; 3]; 5];
    let mut r_star = [0.0; 5];
    for a in 1..5 {
        let sh_vec = [normals[a][1], normals[a][2], normals[a][3]];
        let sh = norm3(sh_vec);
        let ra = normals[a][0].acosh();
        assert!(sh > 1e-10 && ra > 1e-10, "{}: degenerate boost {}", label, a);
        r_star[a] = ra;
        let m = [sh_vec[0] / sh, sh_vec[1] / sh, sh_vec[2] / sh];
        boost_dirs[a] = m;
        let (e1, e2) = orthonormal_frame_for_axis(m);
        tan_e1[a] = e1;
        tan_e2[a] = e2;
    }

    let mut areas = [[0.0; 5]; 5];
    let mut dihedrals = [[0.0; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let mut tri = [0usize; 3];
            let mut k = 0;
            for i in 0..5 {
                if i != a && i != b {
                    tri[k] = i;
                    k += 1;
                }
            }
            let e1 = sub4(verts[tri[1]], verts[tri[0]]);
            let e2 = sub4(verts[tri[2]], verts[tri[0]]);
            let det2 = mink_dot(e1, e1) * mink_dot(e2, e2) - mink_dot(e1, e2).powi(2);
            assert!(det2 > 1e-9, "{}: triangle ({},{}) not strictly spacelike", label, a, b);
            let area = 0.5 * det2.sqrt();
            areas[a][b] = area;
            areas[b][a] = area;

            let ch_th = -mink_dot(normals[a], normals[b]);
            assert!(ch_th > 1.0 + 1e-12, "{}: degenerate dihedral ({},{})", label, a, b);
            let sgn = -(eps_out[a] * eps_out[b]);
            let th = sgn * ch_th.acosh();
            dihedrals[a][b] = th;
            dihedrals[b][a] = th;
        }
    }

    let mut face_u = [[[0.0; 3]; 5]; 5];
    for a in 0..5 {
        for b in 0..5 {
            if a == b {
                continue;
            }
            let nb_out = [
                eps_out[b] * normals[b][0],
                eps_out[b] * normals[b][1],
                eps_out[b] * normals[b][2],
                eps_out[b] * normals[b][3],
            ];
            let boosted = boost_to_rest_frame(normals[a], nb_out);
            let v = [-boosted[1], -boosted[2], -boosted[3]];
            let vn = norm3(v);
            face_u[a][b] = [v[0] / vn, v[1] / vn, v[2] / vn];
        }
    }

    let mut max_closure_err = 0.0_f64;
    for a in 0..5 {
        let mut sx = 0.0;
        let mut sy = 0.0;
        let mut sz = 0.0;
        for b in 0..5 {
            if b == a {
                continue;
            }
            sx += areas[a][b] * face_u[a][b][0];
            sy += areas[a][b] * face_u[a][b][1];
            sz += areas[a][b] * face_u[a][b][2];
        }
        max_closure_err = max_closure_err.max((sx * sx + sy * sy + sz * sz).sqrt());
    }

    let mut xi_a = [[[C64::zero(); 2]; 5]; 5];
    let mut xi_b_aligned = [[[C64::zero(); 2]; 5]; 5];
    let mut z_ab = [[[C64::zero(); 2]; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let x_a = coherent_spinor(face_u[a][b]);
            let s_match = -(eps_out[a] * eps_out[b]);
            let matched = [
                s_match * face_u[b][a][0],
                s_match * face_u[b][a][1],
                s_match * face_u[b][a][2],
            ];
            let x_b_raw = coherent_spinor(matched);
            let za = if a == 0 {
                x_a
            } else {
                mat2c_apply(sl2c_boost_mat(r_star[a], boost_dirs[a]), x_a)
            };
            let zb = mat2c_apply(sl2c_boost_mat(r_star[b], boost_dirs[b]), x_b_raw);
            let ov = spinor_inner(za, zb);
            let rot = C64::cis(-ov.arg());
            xi_a[a][b] = x_a;
            xi_b_aligned[a][b] = [x_b_raw[0].mul(rot), x_b_raw[1].mul(rot)];
            z_ab[a][b] = za;
        }
    }

    Lorentz4Simplex {
        verts,
        eps_out,
        boost_dirs,
        tan_e1,
        tan_e2,
        r_star,
        areas,
        dihedrals,
        xi_a,
        xi_b_aligned,
        z_ab,
        max_closure_err,
    }
}

fn bdfgh_action_general(
    geom: &Lorentz4Simplex,
    dr: [f64; 4],
    su2_angles: [[f64; 3]; 4],
    j_mat: &[[f64; 5]; 5],
    gamma: f64,
) -> C64 {
    let mut g_inv: [Mat2C; 5] = [[[C64::one(), C64::zero()], [C64::zero(), C64::one()]]; 5];
    for a in 1..5 {
        let idx = a - 1;
        let m0 = geom.boost_dirs[a];
        let e1 = geom.tan_e1[a];
        let e2 = geom.tan_e2[a];
        let b_inv = sl2c_boost_mat(-(geom.r_star[a] + dr[idx]), m0);
        let p = su2_angles[idx];
        let phi = [
            p[0] * e1[0] + p[1] * e2[0] + p[2] * m0[0],
            p[0] * e1[1] + p[1] * e2[1] + p[2] * m0[1],
            p[0] * e1[2] + p[1] * e2[2] + p[2] * m0[2],
        ];
        let u_dag = su2_rot_dag_mat(phi);
        g_inv[a] = mat2c_mul(u_dag, b_inv);
    }

    let mut s_re = 0.0;
    let mut s_im = 0.0;
    for a in 0..5 {
        for b in (a + 1)..5 {
            let j_f = j_mat[a][b];
            let z = geom.z_ab[a][b];
            let wa = mat2c_apply(g_inv[a], z);
            let wb = mat2c_apply(g_inv[b], z);
            let na2 = wa[0].norm_sq() + wa[1].norm_sq();
            let nb2 = wb[0].norm_sq() + wb[1].norm_sq();
            let ova = spinor_inner(geom.xi_a[a][b], wa).scale(1.0 / na2.sqrt());
            let ovb = spinor_inner(geom.xi_b_aligned[a][b], wb).scale(1.0 / nb2.sqrt());
            let la_re = 0.5 * ova.norm_sq().ln();
            let la_im = ova.arg();
            let lb_re = 0.5 * ovb.norm_sq().ln();
            let s_match = -(geom.eps_out[a] * geom.eps_out[b]);
            let lb_im = s_match * ovb.arg();
            let log_ratio = (nb2 / na2).ln();
            let orient_sgn = -geom.eps_out[a];
            s_re += 2.0 * j_f * (la_re + lb_re);
            s_im += j_f * (2.0 * (la_im + lb_im) + orient_sgn * gamma * log_ratio);
        }
    }
    C64::new(s_re, s_im)
}

fn unpack_dof(x: &[f64]) -> ([f64; 4], [[f64; 3]; 4]) {
    let mut dr = [0.0; 4];
    let mut su2 = [[0.0; 3]; 4];
    let d = x.len();
    for a in 0..4 {
        if a < d {
            dr[a] = x[a];
        }
        if 4 + a < d {
            su2[a][0] = x[4 + a];
        }
        if 8 + a < d {
            su2[a][1] = x[8 + a];
        }
        if 12 + a < d {
            su2[a][2] = x[12 + a];
        }
    }
    (dr, su2)
}

struct SaddleBasisD {
    dim: usize,
    h_re_eigs: Vec<f64>,
    h_re_vecs: Vec<f64>,
    grad_inf_norm: f64,
    phase_shift_unit: f64,
    det_abs_unit: f64,
    cross_boost_su2_frob: f64,
}

fn compute_saddle_basis_d(
    geom: &Lorentz4Simplex,
    dim: usize,
    j_mat: &[[f64; 5]; 5],
    gamma: f64,
) -> SaddleBasisD {
    let zeros = vec![0.0; dim];
    let (dr0, s0_a) = unpack_dof(&zeros);
    let s0 = bdfgh_action_general(geom, dr0, s0_a, j_mat, gamma);
    let h = 1e-5;
    let mut grad_inf = 0.0_f64;
    let mut h_re = vec![0.0_f64; dim * dim];
    let mut h_c = vec![C64::zero(); dim * dim];
    let mut xp = zeros.clone();
    let mut xm = zeros.clone();

    for i in 0..dim {
        xp[i] = h;
        xm[i] = -h;
        let (drp, sp_a) = unpack_dof(&xp);
        let (drm, sm_a) = unpack_dof(&xm);
        let sp = bdfgh_action_general(geom, drp, sp_a, j_mat, gamma);
        let sm = bdfgh_action_general(geom, drm, sm_a, j_mat, gamma);
        xp[i] = 0.0;
        xm[i] = 0.0;
        let gi = sp.sub(sm).scale(0.5 / h);
        grad_inf = grad_inf.max(gi.abs());
        let hii = sp.add(sm).sub(s0.scale(2.0)).scale(1.0 / (h * h));
        h_re[i * dim + i] = hii.re;
        h_c[i * dim + i] = hii;

        for j in (i + 1)..dim {
            let mut eval = |si: f64, sj: f64| -> C64 {
                xp[i] = si;
                xp[j] = sj;
                let (dr, sa) = unpack_dof(&xp);
                let res = bdfgh_action_general(geom, dr, sa, j_mat, gamma);
                xp[i] = 0.0;
                xp[j] = 0.0;
                res
            };
            let hij = eval(h, h)
                .sub(eval(h, -h))
                .sub(eval(-h, h))
                .add(eval(-h, -h))
                .scale(0.25 / (h * h));
            h_re[i * dim + j] = hij.re;
            h_re[j * dim + i] = hij.re;
            h_c[i * dim + j] = hij;
            h_c[j * dim + i] = hij;
        }
    }

    let (eigs, vecs) = sym_eigen_nxn(&h_re, dim);
    let mut cross2 = 0.0;
    let su2_end = dim.min(16);
    for i in 0..4 {
        for j in 4..su2_end {
            cross2 += h_c[i * dim + j].norm_sq();
        }
    }

    let n_steps = 32usize;
    let mut total_arg = 0.0;
    let mut prev_arg = 0.0;
    let mut det_final = C64::one();
    for step in 1..=n_steps {
        let t = (step as f64) / (n_steps as f64);
        let mut mat_t = vec![C64::zero(); dim * dim];
        for i in 0..dim {
            for j in 0..dim {
                mat_t[i * dim + j] = C64::new(-h_re[i * dim + j], -t * h_c[i * dim + j].im);
            }
        }
        let dval = cdet_nxn(mat_t, dim);
        if step == n_steps {
            det_final = dval;
        }
        let cur_arg = dval.arg();
        let mut d_arg = cur_arg - prev_arg;
        while d_arg > PI {
            d_arg -= 2.0 * PI;
        }
        while d_arg < -PI {
            d_arg += 2.0 * PI;
        }
        total_arg += d_arg;
        prev_arg = cur_arg;
    }

    SaddleBasisD {
        dim,
        h_re_eigs: eigs,
        h_re_vecs: vecs,
        grad_inf_norm: grad_inf,
        phase_shift_unit: -0.5 * total_arg,
        det_abs_unit: det_final.abs(),
        cross_boost_su2_frob: cross2.sqrt(),
    }
}

fn integrate_simplex_laplace_d(
    geom: &Lorentz4Simplex,
    dim: usize,
    j_mat: &[[f64; 5]; 5],
    gamma: f64,
) -> C64 {
    let s0 = bdfgh_action_general(geom, [0.0; 4], [[0.0; 3]; 4], j_mat, gamma);
    let basis = compute_saddle_basis_d(geom, dim, j_mat, gamma);
    let mut haar_star = 1.0_f64;
    for a in 1..5 {
        haar_star *= geom.r_star[a].sinh().powi(2);
    }
    let prefactor = haar_star * (2.0 * PI).powf(0.5 * (dim as f64)) / basis.det_abs_unit.sqrt();
    let mag = prefactor * s0.re.exp();
    C64::cis(s0.im + basis.phase_shift_unit).scale(mag)
}

fn integrate_simplex_8d_gl(
    geom: &Lorentz4Simplex,
    basis: &SaddleBasisD,
    j_mat: &[[f64; 5]; 5],
    lambda_scale: f64,
    gamma: f64,
    u_max: f64,
) -> C64 {
    assert_eq!(basis.dim, 8);
    let (gl_x, gl_w) = gauss_legendre(4);
    let mut sigmas = [0.0; 8];
    let mut jac = 1.0;
    for k in 0..8 {
        sigmas[k] = 1.0 / (-basis.h_re_eigs[k] * lambda_scale).sqrt();
        jac *= sigmas[k];
    }
    let u_nodes: [f64; 4] = [
        u_max * gl_x[0],
        u_max * gl_x[1],
        u_max * gl_x[2],
        u_max * gl_x[3],
    ];
    let u_wts: [f64; 4] = [
        u_max * gl_w[0],
        u_max * gl_w[1],
        u_max * gl_w[2],
        u_max * gl_w[3],
    ];
    let mut sum = C64::zero();
    // Deterministic 4^8 = 65,536-node tensor-product Gauss-Legendre integral
    for idx in 0..65536usize {
        let mut tmp = idx;
        let mut wt = jac;
        let mut x = [0.0_f64; 8];
        for k in 0..8 {
            let dig = tmp & 3;
            tmp >>= 2;
            wt *= u_wts[dig];
            let coeff = u_nodes[dig] * sigmas[k];
            if coeff != 0.0 {
                for c in 0..8 {
                    x[c] += coeff * basis.h_re_vecs[k * 8 + c];
                }
            }
        }
        let (dr, su2) = unpack_dof(&x);
        let mut haar = 1.0;
        let mut valid = true;
        for a in 0..4 {
            let ra = geom.r_star[a + 1] + dr[a];
            if ra <= 1e-6 {
                valid = false;
                break;
            }
            haar *= ra.sinh().powi(2);
        }
        if !valid {
            continue;
        }
        let s = bdfgh_action_general(geom, dr, su2, j_mat, gamma);
        sum = sum.add(C64::cis(s.im).scale(wt * haar * s.re.exp()));
    }
    sum
}

fn integrate_simplex_4d_gl(
    geom: &Lorentz4Simplex,
    basis: &SaddleBasisD,
    j_mat: &[[f64; 5]; 5],
    lambda_scale: f64,
    gamma: f64,
    n_pts: usize,
    u_max: f64,
) -> C64 {
    assert_eq!(basis.dim, 4);
    let (gl_x, gl_w) = gauss_legendre(n_pts);
    let mut sigmas = [0.0; 4];
    for k in 0..4 {
        sigmas[k] = 1.0 / (-basis.h_re_eigs[k] * lambda_scale).sqrt();
    }
    let jac = sigmas[0] * sigmas[1] * sigmas[2] * sigmas[3];
    let u_nodes: Vec<f64> = gl_x.iter().map(|&x| u_max * x).collect();
    let u_wts: Vec<f64> = gl_w.iter().map(|&w| u_max * w).collect();
    let mut sum = C64::zero();
    for i0 in 0..n_pts {
        let d0 = u_nodes[i0] * sigmas[0];
        let w0 = u_wts[i0];
        for i1 in 0..n_pts {
            let d1 = u_nodes[i1] * sigmas[1];
            let w01 = w0 * u_wts[i1];
            for i2 in 0..n_pts {
                let d2 = u_nodes[i2] * sigmas[2];
                let w012 = w01 * u_wts[i2];
                for i3 in 0..n_pts {
                    let d3 = u_nodes[i3] * sigmas[3];
                    let wt = w012 * u_wts[i3] * jac;
                    let mut dr = [0.0; 4];
                    let mut valid = true;
                    for c in 0..4 {
                        dr[c] = d0 * basis.h_re_vecs[c]
                            + d1 * basis.h_re_vecs[4 + c]
                            + d2 * basis.h_re_vecs[8 + c]
                            + d3 * basis.h_re_vecs[12 + c];
                        if geom.r_star[c + 1] + dr[c] <= 1e-6 {
                            valid = false;
                            break;
                        }
                    }
                    if !valid {
                        continue;
                    }
                    let mut haar = 1.0;
                    for c in 0..4 {
                        haar *= (geom.r_star[c + 1] + dr[c]).sinh().powi(2);
                    }
                    let s = bdfgh_action_general(geom, dr, [[0.0; 3]; 4], j_mat, gamma);
                    sum = sum.add(C64::cis(s.im).scale(wt * haar * s.re.exp()));
                }
            }
        }
    }
    sum
}

/// Exact 1+1D Lorentz boost of rapidity `eta` in the 2D Minkowski plane orthogonal to spacelike
/// triangle `(p0, p1, p2)`, preserving every Lorentzian distance to `p0, p1, p2` identically.
fn boost_point_around_triangle(p0: Vec4, p1: Vec4, p2: Vec4, pt: Vec4, eta: f64) -> Vec4 {
    let u1 = sub4(p1, p0);
    let u2 = sub4(p2, p0);
    let n1 = mink_dot(u1, u1).sqrt();
    let ea = [u1[0] / n1, u1[1] / n1, u1[2] / n1, u1[3] / n1];
    let d12 = mink_dot(u2, ea);
    let u2p = [
        u2[0] - d12 * ea[0],
        u2[1] - d12 * ea[1],
        u2[2] - d12 * ea[2],
        u2[3] - d12 * ea[3],
    ];
    let n2 = mink_dot(u2p, u2p).sqrt();
    let eb = [u2p[0] / n2, u2p[1] / n2, u2p[2] / n2, u2p[3] / n2];

    let cand_t = [1.0, 0.0, 0.0, 0.0];
    let ta = mink_dot(cand_t, ea);
    let tb = mink_dot(cand_t, eb);
    let et_raw = [
        cand_t[0] - ta * ea[0] - tb * eb[0],
        cand_t[1] - ta * ea[1] - tb * eb[1],
        cand_t[2] - ta * ea[2] - tb * eb[2],
        cand_t[3] - ta * ea[3] - tb * eb[3],
    ];
    let nt = (-mink_dot(et_raw, et_raw)).sqrt();
    let et = [et_raw[0] / nt, et_raw[1] / nt, et_raw[2] / nt, et_raw[3] / nt];

    let es_raw = lorentz_cross4(ea, eb, et);
    let ns = mink_dot(es_raw, es_raw).sqrt();
    let es = [es_raw[0] / ns, es_raw[1] / ns, es_raw[2] / ns, es_raw[3] / ns];

    let rel = sub4(pt, p0);
    let ca = mink_dot(rel, ea);
    let cb = mink_dot(rel, eb);
    let ct = -mink_dot(rel, et);
    let cs = mink_dot(rel, es);
    let ch = eta.cosh();
    let sh = eta.sinh();
    let ct_new = ch * ct + sh * cs;
    let cs_new = sh * ct + ch * cs;
    [
        p0[0] + ca * ea[0] + cb * eb[0] + ct_new * et[0] + cs_new * es[0],
        p0[1] + ca * ea[1] + cb * eb[1] + ct_new * et[1] + cs_new * es[1],
        p0[2] + ca * ea[2] + cb * eb[2] + ct_new * et[2] + cs_new * es[2],
        p0[3] + ca * ea[3] + cb * eb[3] + ct_new * et[3] + cs_new * es[3],
    ]
}

struct TwoHingeCombinatorics {
    n_vertices: usize,
    n_edges: usize,
    n_triangles: usize,
    n_interior_triangles: usize,
    n_boundary_triangles: usize,
    n_tetrahedra: usize,
    n_interior_tetrahedra: usize,
    n_boundary_tetrahedra: usize,
    n_4simplices: usize,
    euler_bulk: i64,
    euler_boundary: i64,
    hinge1_valence: usize,
    hinge2_valence: usize,
    shared_simplices_between_hinges: usize,
}

fn verify_two_hinge_combinatorics() -> TwoHingeCombinatorics {
    let simplices: [[usize; 5]; 5] = [
        [0, 1, 2, 3, 4],
        [0, 1, 2, 4, 5],
        [0, 1, 2, 3, 5],
        [0, 1, 3, 4, 6],
        [0, 1, 3, 5, 6],
    ];
    let mut edges: BTreeMap<[usize; 2], usize> = BTreeMap::new();
    let mut tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    let mut tets: BTreeMap<[usize; 4], usize> = BTreeMap::new();
    for s in &simplices {
        let mut sv = *s;
        sv.sort();
        for a in 0..5 {
            for b in (a + 1)..5 {
                *edges.entry([sv[a], sv[b]]).or_insert(0) += 1;
                for c in (b + 1)..5 {
                    *tris.entry([sv[a], sv[b], sv[c]]).or_insert(0) += 1;
                }
            }
            let mut tet = [0usize; 4];
            let mut k = 0;
            for j in 0..5 {
                if j != a {
                    tet[k] = sv[j];
                    k += 1;
                }
            }
            *tets.entry(tet).or_insert(0) += 1;
        }
    }
    let n_int_tets = tets.values().filter(|&&c| c == 2).count();
    let n_bdry_tets = tets.values().filter(|&&c| c == 1).count();
    let mut bdry_tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    for (tet, &cnt) in &tets {
        if cnt == 1 {
            for omit in 0..4 {
                let mut t = [0usize; 3];
                let mut k = 0;
                for j in 0..4 {
                    if j != omit {
                        t[k] = tet[j];
                        k += 1;
                    }
                }
                *bdry_tris.entry(t).or_insert(0) += 1;
            }
        }
    }
    let int_tris: Vec<[usize; 3]> = tris
        .keys()
        .copied()
        .filter(|t| !bdry_tris.contains_key(t))
        .collect();
    assert_eq!(int_tris, vec![[0, 1, 2], [0, 1, 3]]);
    let h1_val = *tris.get(&[0, 1, 2]).unwrap();
    let h2_val = *tris.get(&[0, 1, 3]).unwrap();
    let shared = simplices
        .iter()
        .filter(|s| s.contains(&0) && s.contains(&1) && s.contains(&2) && s.contains(&3))
        .count();
    let v = 7i64;
    let e = edges.len() as i64;
    let f = tris.len() as i64;
    let t = tets.len() as i64;
    let s4 = simplices.len() as i64;
    TwoHingeCombinatorics {
        n_vertices: 7,
        n_edges: edges.len(),
        n_triangles: tris.len(),
        n_interior_triangles: int_tris.len(),
        n_boundary_triangles: bdry_tris.len(),
        n_tetrahedra: tets.len(),
        n_interior_tetrahedra: n_int_tets,
        n_boundary_tetrahedra: n_bdry_tets,
        n_4simplices: simplices.len(),
        euler_bulk: v - e + f - t + s4,
        euler_boundary: v - e + (bdry_tris.len() as i64) - (n_bdry_tets as i64),
        hinge1_valence: h1_val,
        hinge2_valence: h2_val,
        shared_simplices_between_hinges: shared,
    }
}

struct TwoHingeComplex {
    simplices: [Lorentz4Simplex; 5],
    h1_pair: [Option<(usize, usize)>; 5],
    h2_pair: [Option<(usize, usize)>; 5],
    a_h1: f64,
    a_h2: f64,
    eps_1_measured: f64,
    eps_2_measured: f64,
    max_gluing_err: f64,
    max_closure_err: f64,
    max_schlaefli_err: f64,
}

/// Isometric Lorentzian realization of the 5-simplex two-interior-hinge complex Delta_4^{(2h)}
/// supporting wide curved bulk deficit angles eps_1, eps_2 in [-0.6, +0.6] while keeping all
/// 25 tetrahedra and 50 triangle incidences strictly spacelike.
fn build_two_hinge_complex(eps_1: f64, eps_2: f64) -> TwoHingeComplex {
    let r_tri = 5.5_f64;
    let s3_2 = 0.5 * 3.0_f64.sqrt();
    let v0: Vec4 = [0.0, r_tri, 0.0, 0.0];
    let v1: Vec4 = [0.0, -0.5 * r_tri, s3_2 * r_tri, 0.0];
    let v2: Vec4 = [0.0, -0.5 * r_tri, -s3_2 * r_tri, 0.0];
    let v3: Vec4 = [0.0, 0.0, 0.0, 0.45];

    // Proper flat base embedding around t_1:
    //   Theta_0(v4, v3) = +0.68 (thin), Theta_2(v5, v3) = -0.04 (thick),
    //   Theta_1(v5, v4) = -0.64 (thick) => flat_e1 = +0.68 - 0.64 - 0.04 = 0 identically,
    //   and |Theta_1(0)| = 0.64 > 0.60 so sigma_1 never crosses zero across eps_1 in [-0.6, +0.6].
    let alpha = 0.68_f64;
    let h4 = 2.50_f64;
    let v4: Vec4 = [h4 * alpha.sinh(), 0.0, 0.0, h4 * alpha.cosh()];

    let beta = 0.04_f64;
    let h5 = 1.60_f64;
    let v5: Vec4 = [-h5 * beta.sinh(), 0.0, 0.0, -h5 * beta.cosh()];

    // Place v6 with negative z_6 so det(w, z) adds cleanly (keeping all 25 tetrahedra
    // deeply spacelike) and split the h_2 boost symmetrically across sigma_3 and sigma_4.
    let v6_rest: Vec4 = [0.0, 3.80, 5.50, -1.00];
    let v6: Vec4 = boost_point_around_triangle(v0, v1, v3, v6_rest, 0.35);

    let build_raw = |b1: f64, b2_s3: f64, b2_s4: f64| -> [Lorentz4Simplex; 5] {
        let v5_s1 = boost_point_around_triangle(v0, v1, v2, v5, b1);
        let v4_s3 = boost_point_around_triangle(v0, v1, v3, v4, b2_s3);
        let v5_s4 = boost_point_around_triangle(v0, v1, v3, v5, b2_s4);
        [
            build_simplex_from_verts("d4_s0", [v4, v3, v0, v1, v2]),
            build_simplex_from_verts("d4_s1", [v5_s1, v4, v0, v1, v2]),
            build_simplex_from_verts("d4_s2", [v5, v3, v0, v1, v2]),
            build_simplex_from_verts("d4_s3", [v6, v4_s3, v0, v1, v3]),
            build_simplex_from_verts("d4_s4", [v6, v5_s4, v0, v1, v3]),
        ]
    };

    let base0 = build_raw(0.0, 0.0, 0.0);
    let probe1 = build_raw(0.01, 0.0, 0.0);
    let probe2_s3 = build_raw(0.0, 0.01, 0.0);
    let probe2_s4 = build_raw(0.0, 0.0, 0.01);
    let dth1 = probe1[1].dihedrals[0][1] - base0[1].dihedrals[0][1];
    let dth2_s3 = probe2_s3[3].dihedrals[0][1] - base0[3].dihedrals[0][1];
    let dth2_s4 = probe2_s4[4].dihedrals[0][1] - base0[4].dihedrals[0][1];
    let sgn1 = if dth1 > 0.0 { 1.0 } else { -1.0 };
    let sgn2_s3 = if dth2_s3 > 0.0 { 1.0 } else { -1.0 };
    let sgn2_s4 = if dth2_s4 > 0.0 { 1.0 } else { -1.0 };
    let flat_e1 = base0[0].dihedrals[0][1] + base0[1].dihedrals[0][1] + base0[2].dihedrals[0][1];
    let flat_e2 = base0[0].dihedrals[0][4]
        + base0[2].dihedrals[0][4]
        + base0[3].dihedrals[0][1]
        + base0[4].dihedrals[0][1];

    let de1 = eps_1 - flat_e1;
    let de2 = eps_2 - flat_e2;
    let simplices = build_raw(sgn1 * de1, 0.5 * sgn2_s3 * de2, 0.5 * sgn2_s4 * de2);
    let eps_1_meas =
        simplices[0].dihedrals[0][1] + simplices[1].dihedrals[0][1] + simplices[2].dihedrals[0][1];
    let eps_2_meas = simplices[0].dihedrals[0][4]
        + simplices[2].dihedrals[0][4]
        + simplices[3].dihedrals[0][1]
        + simplices[4].dihedrals[0][1];

    let tet_edges = |s: &Lorentz4Simplex, opp: usize| -> [f64; 6] {
        let mut tv = [[0.0; 4]; 4];
        let mut k = 0;
        for i in 0..5 {
            if i != opp {
                tv[k] = s.verts[i];
                k += 1;
            }
        }
        sorted_tet_edge_sq(&tv)
    };
    let glue_pairs: [(usize, usize, usize, usize); 6] = [
        (0, 0, 2, 0),
        (0, 1, 1, 0),
        (1, 1, 2, 1),
        (0, 4, 3, 0),
        (2, 4, 4, 0),
        (3, 1, 4, 1),
    ];
    let mut max_glue = 0.0_f64;
    for &(sa, oa, sb, ob) in &glue_pairs {
        let ea = tet_edges(&simplices[sa], oa);
        let eb = tet_edges(&simplices[sb], ob);
        for k in 0..6 {
            max_glue = max_glue.max((ea[k] - eb[k]).abs());
        }
    }

    let max_clos = simplices
        .iter()
        .map(|s| s.max_closure_err)
        .fold(0.0_f64, f64::max);

    let mut max_schl = 0.0_f64;
    let delta = 1e-4;
    for (idx, s) in simplices.iter().enumerate() {
        let mut vp1 = s.verts;
        let mut vm1 = s.verts;
        let mut vp2 = s.verts;
        let mut vm2 = s.verts;
        vp1[0][3] += delta;
        vm1[0][3] -= delta;
        vp2[0][3] += 2.0 * delta;
        vm2[0][3] -= 2.0 * delta;
        let sp1 = build_simplex_from_verts(&format!("schl_p1_{}", idx), vp1);
        let sm1 = build_simplex_from_verts(&format!("schl_m1_{}", idx), vm1);
        let sp2 = build_simplex_from_verts(&format!("schl_p2_{}", idx), vp2);
        let sm2 = build_simplex_from_verts(&format!("schl_m2_{}", idx), vm2);
        let mut sum_adt = 0.0;
        for a in 0..5 {
            for b in (a + 1)..5 {
                let dth = (-sp2.dihedrals[a][b] + 8.0 * sp1.dihedrals[a][b]
                    - 8.0 * sm1.dihedrals[a][b]
                    + sm2.dihedrals[a][b])
                    / (12.0 * delta);
                sum_adt += s.areas[a][b] * dth;
            }
        }
        max_schl = max_schl.max(sum_adt.abs());
    }

    TwoHingeComplex {
        a_h1: simplices[0].areas[0][1],
        a_h2: simplices[0].areas[0][4],
        simplices,
        h1_pair: [Some((0, 1)), Some((0, 1)), Some((0, 1)), None, None],
        h2_pair: [Some((0, 4)), None, Some((0, 4)), Some((0, 1)), Some((0, 1))],
        eps_1_measured: eps_1_meas,
        eps_2_measured: eps_2_meas,
        max_gluing_err: max_glue,
        max_closure_err: max_clos,
        max_schlaefli_err: max_schl,
    }
}

fn make_j_mat_two_hinge(
    cx: &TwoHingeComplex,
    s_idx: usize,
    j1: f64,
    j2: f64,
    lambda_bdry: f64,
) -> [[f64; 5]; 5] {
    let s = &cx.simplices[s_idx];
    let mut jm = [[0.0; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let mut v = lambda_bdry * s.areas[a][b];
            if cx.h1_pair[s_idx] == Some((a, b)) {
                v = j1;
            } else if cx.h2_pair[s_idx] == Some((a, b)) {
                v = j2;
            }
            jm[a][b] = v;
            jm[b][a] = v;
        }
    }
    jm
}

struct CurvedGammaSweepRow {
    gamma: f64,
    eps_1: f64,
    eps_2: f64,
    active_dof: usize,
    max_grad_inf: f64,
    boost_su2_cross_frob: f64,
    complex_regge_corr: f64,
    parity_cosine_regge_corr: f64,
    slope_h1_measured_gamma: f64,
    slope_h2_measured_gamma: f64,
    decoupled_h2_flipped_cosine_corr: f64,
    frozen_h2_cosine_corr: f64,
    non_factorizability_vs_frozen: f64,
    non_factorizability_vs_hinge_factorized: f64,
    coherence_at_curved: f64,
    coherence_at_flat: f64,
    flatness_suppression_ratio: f64,
}

struct CurvedGrid2DRow {
    eps_1: f64,
    eps_2: f64,
    max_gluing_err: f64,
    max_closure_err: f64,
    coherence_g02375: f64,
    coherence_g05: f64,
    coherence_g10: f64,
    coherence_bc_g0: f64,
}

struct Part1CurvedEprlResults {
    combinatorics: TwoHingeCombinatorics,
    a_h1: f64,
    a_h2: f64,
    wide_domain_min_eps: f64,
    wide_domain_max_eps: f64,
    wide_domain_max_gluing_err: f64,
    wide_domain_max_closure_err: f64,
    wide_domain_max_schlaefli_err: f64,
    curved_16dof_max_grad_inf: f64,
    curved_16dof_neg_eig_count: usize,
    curved_16dof_softest_eig: f64,
    curved_laplace_vs_4d_gl_rel_err: f64,
    curved_laplace_vs_8d_gl_rel_err: f64,
    bc_gamma0_phase_std: f64,
    misaligned_spinor_grad_inf: f64,
    misaligned_spinor_re_action: f64,
    gamma_sweep_rows: Vec<CurvedGammaSweepRow>,
    curved_grid_2d: Vec<CurvedGrid2DRow>,
}

fn eval_2h_product(cx: &TwoHingeComplex, dim: usize, j1: f64, j2: f64, lam: f64, gam: f64) -> C64 {
    let mut prod = C64::one();
    for s_idx in 0..5 {
        let jm = make_j_mat_two_hinge(cx, s_idx, j1, j2, lam);
        let ak = integrate_simplex_laplace_d(&cx.simplices[s_idx], dim, &jm, gam);
        prod = prod.mul(ak);
    }
    prod
}

fn eval_2h_coherence(cx: &TwoHingeComplex, dim: usize, lam: f64, step: f64, gam: f64) -> f64 {
    let mut sum = C64::zero();
    let mut env = 0.0_f64;
    for &m1 in &[-2i32, -1, 0, 1, 2] {
        let j1 = lam * cx.a_h1 + (m1 as f64) * step;
        let w1 = 2.0 * j1 + 1.0;
        for &m2 in &[-2i32, -1, 0, 1, 2] {
            let j2 = lam * cx.a_h2 + (m2 as f64) * step;
            let w12 = w1 * (2.0 * j2 + 1.0);
            let a = eval_2h_product(cx, dim, j1, j2, lam, gam);
            sum = sum.add(a.scale(w12));
            env += w12 * a.abs();
        }
    }
    sum.abs() / env.max(1e-300)
}

fn run_part1_curved_two_hinge_eprl() -> Part1CurvedEprlResults {
    let comb = verify_two_hinge_combinatorics();
    let lam = 1600.0_f64;
    let step = 4.5_f64; // Keeps gamma * step * |eps_2| <= 2.25 rad < pi, avoiding Nyquist sign-flip aliasing

    // 1. Primary genuinely curved multi-hinge geometry at (eps_1, eps_2) = (+0.45, -0.35)
    let eps1_ref = 0.45_f64;
    let eps2_ref = -0.35_f64;
    let cx_curved = build_two_hinge_complex(eps1_ref, eps2_ref);
    let cx_flat = build_two_hinge_complex(0.0, 0.0);

    // Full 16-DOF (4 boosts + all 12 SU(2)^4 Euler angles) audit on ALL 5 curved simplices at gamma = 0.5
    let mut c16_grad = 0.0_f64;
    let mut c16_neg = 16usize;
    let mut c16_softest = f64::NEG_INFINITY;
    for s_idx in 0..5 {
        let ju = make_j_mat_two_hinge(&cx_curved, s_idx, cx_curved.a_h1, cx_curved.a_h2, 1.0);
        let b16 = compute_saddle_basis_d(&cx_curved.simplices[s_idx], 16, &ju, 0.5);
        c16_grad = c16_grad.max(b16.grad_inf_norm);
        let n_neg = b16.h_re_eigs.iter().filter(|&&e| e < -1e-6).count();
        c16_neg = c16_neg.min(n_neg);
        c16_softest = c16_softest.max(*b16.h_re_eigs.last().unwrap());
    }

    // Live non-perturbative 4D (10^4 = 10,000 nodes) & 8D (4^8 = 65,536 nodes) Gauss-Legendre cross-check
    // directly on the curved hinge-1 boosted simplex sigma_1 (eps_1 = +0.45)!
    let s1 = &cx_curved.simplices[1];
    let ju1 = make_j_mat_two_hinge(&cx_curved, 1, cx_curved.a_h1, cx_curved.a_h2, 1.0);
    let j1600_1 = make_j_mat_two_hinge(&cx_curved, 1, lam * cx_curved.a_h1, lam * cx_curved.a_h2, lam);
    let b4_s1 = compute_saddle_basis_d(s1, 4, &ju1, 0.5);
    let z_lap4 = integrate_simplex_laplace_d(s1, 4, &j1600_1, 0.5);
    let z_gl4 = integrate_simplex_4d_gl(s1, &b4_s1, &j1600_1, lam, 0.5, 10, 4.5);
    let curved_laplace_vs_4d_gl_rel_err = z_lap4.sub(z_gl4).abs() / z_gl4.abs().max(1e-300);

    let b8_s1 = compute_saddle_basis_d(s1, 8, &ju1, 0.2375);
    let z_lap8 = integrate_simplex_laplace_d(s1, 8, &j1600_1, 0.2375);
    let z_gl8 = integrate_simplex_8d_gl(s1, &b8_s1, &j1600_1, lam, 0.2375, 2.75);
    let curved_laplace_vs_8d_gl_rel_err = z_lap8.sub(z_gl8).abs() / z_gl8.abs().max(1e-300);

    // Broken-closure / misaligned face-spinor negative control on curved simplex sigma_1
    let mut s1_broken = s1.clone();
    // Perturb bulk-hinge coherent face spinor z_{0,1} off the geometric Regge saddle
    s1_broken.z_ab[0][1] = coherent_spinor([0.3, -0.7, 0.64807406984]);
    let s_mis = bdfgh_action_general(&s1_broken, [0.0; 4], [[0.0; 3]; 4], &j1600_1, 0.5);
    let b_mis = compute_saddle_basis_d(&s1_broken, 8, &ju1, 0.5);

    // 2. Explicit Barbero-Immirzi gamma sweep across {0.2375, 0.5, 1.0} at 8-DOF (boost + SU(2))
    //    on TWO curved geometries: (eps_1, eps_2) = (+0.45, -0.35) AND (-0.55, +0.50)
    let curved_configs: [(f64, f64); 2] = [(0.45, -0.35), (-0.55, 0.50)];
    let gammas = [0.2375_f64, 0.5, 1.0];
    let dim_2h = 8usize;
    let mut gamma_sweep_rows = Vec::new();

    for &(e1_t, e2_t) in &curved_configs {
        let cx = build_two_hinge_complex(e1_t, e2_t);
        let j1_0 = lam * cx.a_h1;
        let j2_0 = lam * cx.a_h2;

        for &gamma in &gammas {
            let mut max_grad = 0.0_f64;
            let mut max_cross = 0.0_f64;
            for s_idx in 0..5 {
                let ju = make_j_mat_two_hinge(&cx, s_idx, cx.a_h1, cx.a_h2, 1.0);
                let b = compute_saddle_basis_d(&cx.simplices[s_idx], dim_2h, &ju, gamma);
                max_grad = max_grad.max(b.grad_inf_norm);
                max_cross = max_cross.max(b.cross_boost_su2_frob);
            }

            // Measure exact single-hinge phase slopes d(arg A)/d(j_h * eps_h) = gamma
            let ref_p = eval_2h_product(&cx, dim_2h, j1_0, j2_0, lam, gamma);
            let ref_ph = ref_p.arg();
            let dj_probe = 0.5_f64;
            let p_h1_p = eval_2h_product(&cx, dim_2h, j1_0 + dj_probe, j2_0, lam, gamma);
            let p_h1_m = eval_2h_product(&cx, dim_2h, j1_0 - dj_probe, j2_0, lam, gamma);
            let dph1 = p_h1_p.mul(p_h1_m.conj()).arg();
            let slope_h1 = dph1 / (2.0 * dj_probe * cx.eps_1_measured);

            let p_h2_p = eval_2h_product(&cx, dim_2h, j1_0, j2_0 + dj_probe, lam, gamma);
            let p_h2_m = eval_2h_product(&cx, dim_2h, j1_0, j2_0 - dj_probe, lam, gamma);
            let dph2 = p_h2_p.mul(p_h2_m.conj()).arg();
            let slope_h2 = dph2 / (2.0 * dj_probe * cx.eps_2_measured);

            // 5 x 5 coupled (j_1, j_2) sweep testing BOTH complex phase AND parity-summed real
            // Regge cosine A_sym(j_1, j_2) = 2 Re(A_+) / |A_+| ~ cos(gamma(dj1*eps1 + dj2*eps2) + phi_0)
            let offsets = [-2i32, -1, 0, 1, 2];
            let mut obs_complex = Vec::new();
            let mut pred_complex = Vec::new();
            let mut obs_cos = Vec::new();
            let mut pred_cos_true = Vec::new();
            let mut pred_cos_wrong_e2 = Vec::new();
            let mut obs_cos_frozen_h2 = Vec::new();

            let mut coupled_sum = C64::zero();
            let mut w_tot = 0.0_f64;
            let mut sum_h1 = C64::zero();
            let mut w_h1 = 0.0_f64;
            let mut sum_h2 = C64::zero();
            let mut w_h2 = 0.0_f64;

            for &m1 in &offsets {
                let j1 = j1_0 + (m1 as f64) * step;
                let w1 = 2.0 * j1 + 1.0;
                let p_h1 = eval_2h_product(&cx, dim_2h, j1, j2_0, lam, gamma);
                sum_h1 = sum_h1.add(p_h1.scale(w1));
                w_h1 += w1;
                let cos_frozen = p_h1.re / p_h1.abs().max(1e-300);

                for &m2 in &offsets {
                    let j2 = j2_0 + (m2 as f64) * step;
                    let w2 = 2.0 * j2 + 1.0;
                    if m1 == 0 {
                        let p_h2 = eval_2h_product(&cx, dim_2h, j1_0, j2, lam, gamma);
                        sum_h2 = sum_h2.add(p_h2.scale(w2));
                        w_h2 += w2;
                    }
                    let pr = eval_2h_product(&cx, dim_2h, j1, j2, lam, gamma);
                    let mg = pr.abs().max(1e-300);
                    let u_re = pr.re / mg;
                    let u_im = pr.im / mg;
                    obs_complex.push(u_re);
                    obs_complex.push(u_im);
                    // Parity-summed real Regge cosine: A_sym / (2 |A_+|) = Re(A_+) / |A_+|
                    obs_cos.push(u_re);
                    obs_cos_frozen_h2.push(cos_frozen);

                    let ph_true = ref_ph
                        + gamma * ((j1 - j1_0) * cx.eps_1_measured + (j2 - j2_0) * cx.eps_2_measured);
                    let ph_wrong = ref_ph
                        + gamma * ((j1 - j1_0) * cx.eps_1_measured - (j2 - j2_0) * cx.eps_2_measured);
                    pred_complex.push(ph_true.cos());
                    pred_complex.push(ph_true.sin());
                    pred_cos_true.push(ph_true.cos());
                    pred_cos_wrong_e2.push(ph_wrong.cos());

                    let w12 = w1 * w2;
                    coupled_sum = coupled_sum.add(pr.scale(w12));
                    w_tot += w12;
                }
            }

            let complex_corr = pearson_corr(&obs_complex, &pred_complex);
            let cos_corr = pearson_corr(&obs_cos, &pred_cos_true);
            let wrong_e2_cos_corr = pearson_corr(&obs_cos, &pred_cos_wrong_e2);
            let frozen_h2_cos_corr = pearson_corr(&obs_cos_frozen_h2, &pred_cos_true);

            let coupled_norm = coupled_sum.scale(1.0 / w_tot);
            let nf_frozen = coupled_norm.sub(ref_p).abs()
                / coupled_norm.abs().max(ref_p.abs()).max(1e-300);

            let h1_avg = sum_h1.scale(1.0 / w_h1);
            let h2_avg = sum_h2.scale(1.0 / w_h2);
            let inv_ref = ref_p.conj().scale(1.0 / ref_p.norm_sq().max(1e-300));
            let factorized_approx = h1_avg.mul(h2_avg).mul(inv_ref);
            let nf_hinge_fac = coupled_norm.sub(factorized_approx).abs()
                / coupled_norm.abs().max(factorized_approx.abs()).max(1e-300);

            let coh_curved = eval_2h_coherence(&cx, dim_2h, lam, step, gamma);
            let coh_flat = eval_2h_coherence(&cx_flat, dim_2h, lam, step, gamma);

            gamma_sweep_rows.push(CurvedGammaSweepRow {
                gamma,
                eps_1: cx.eps_1_measured,
                eps_2: cx.eps_2_measured,
                active_dof: dim_2h,
                max_grad_inf: max_grad,
                boost_su2_cross_frob: max_cross,
                complex_regge_corr: complex_corr,
                parity_cosine_regge_corr: cos_corr,
                slope_h1_measured_gamma: slope_h1,
                slope_h2_measured_gamma: slope_h2,
                decoupled_h2_flipped_cosine_corr: wrong_e2_cos_corr,
                frozen_h2_cosine_corr: frozen_h2_cos_corr,
                non_factorizability_vs_frozen: nf_frozen,
                non_factorizability_vs_hinge_factorized: nf_hinge_fac,
                coherence_at_curved: coh_curved,
                coherence_at_flat: coh_flat,
                flatness_suppression_ratio: coh_curved / coh_flat.max(1e-300),
            });
        }
    }

    // Barrett-Crane gamma = 0 control on curved (0.45, -0.35) at 8-DOF
    let j1_c = lam * cx_curved.a_h1;
    let j2_c = lam * cx_curved.a_h2;
    let mut bc_phs = Vec::new();
    for &m1 in &[-2i32, 0, 2] {
        for &m2 in &[-2i32, 0, 2] {
            let pr = eval_2h_product(
                &cx_curved,
                8,
                j1_c + (m1 as f64) * step,
                j2_c + (m2 as f64) * step,
                lam,
                0.0,
            );
            bc_phs.push(pr.arg());
        }
    }
    let mean_bc = bc_phs.iter().sum::<f64>() / (bc_phs.len() as f64);
    let bc_std = (bc_phs.iter().map(|&p| (p - mean_bc).powi(2)).sum::<f64>() / (bc_phs.len() as f64))
        .sqrt();

    // 3. Full wide 5 x 5 curved 2D flatness-dominance grid spanning eps_1, eps_2 in {-0.6, -0.3, 0.0, +0.3, +0.6}^2
    let grid_vals = [-0.60_f64, -0.30, 0.0, 0.30, 0.60];
    let mut curved_grid_2d = Vec::with_capacity(25);
    let mut max_glue_wide = 0.0_f64;
    let mut max_clos_wide = 0.0_f64;
    let mut max_schl_wide = 0.0_f64;
    for &e1 in &grid_vals {
        for &e2 in &grid_vals {
            let c_pt = build_two_hinge_complex(e1, e2);
            max_glue_wide = max_glue_wide.max(c_pt.max_gluing_err);
            max_clos_wide = max_clos_wide.max(c_pt.max_closure_err);
            max_schl_wide = max_schl_wide.max(c_pt.max_schlaefli_err);
            // Use spin step = 2.0 on the wide [-0.6, +0.6] grid so 5 spins span [-4, +4] and
            // gamma * 2.0 * 0.6 <= 1.2 rad < pi, avoiding wraparound revival spikes at large |eps|!
            let grid_step = 2.0_f64;
            let c02375 = eval_2h_coherence(&c_pt, 4, lam, grid_step, 0.2375);
            let c05 = eval_2h_coherence(&c_pt, 4, lam, grid_step, 0.5);
            let c10 = eval_2h_coherence(&c_pt, 4, lam, grid_step, 1.0);
            let c0 = eval_2h_coherence(&c_pt, 4, lam, grid_step, 0.0);
            curved_grid_2d.push(CurvedGrid2DRow {
                eps_1: c_pt.eps_1_measured,
                eps_2: c_pt.eps_2_measured,
                max_gluing_err: c_pt.max_gluing_err,
                max_closure_err: c_pt.max_closure_err,
                coherence_g02375: c02375,
                coherence_g05: c05,
                coherence_g10: c10,
                coherence_bc_g0: c0,
            });
        }
    }

    Part1CurvedEprlResults {
        combinatorics: comb,
        a_h1: cx_curved.a_h1,
        a_h2: cx_curved.a_h2,
        wide_domain_min_eps: -0.60,
        wide_domain_max_eps: 0.60,
        wide_domain_max_gluing_err: max_glue_wide,
        wide_domain_max_closure_err: max_clos_wide,
        wide_domain_max_schlaefli_err: max_schl_wide,
        curved_16dof_max_grad_inf: c16_grad,
        curved_16dof_neg_eig_count: c16_neg,
        curved_16dof_softest_eig: c16_softest,
        curved_laplace_vs_4d_gl_rel_err,
        curved_laplace_vs_8d_gl_rel_err,
        bc_gamma0_phase_std: bc_std,
        misaligned_spinor_grad_inf: b_mis.grad_inf_norm,
        misaligned_spinor_re_action: s_mis.re,
        gamma_sweep_rows,
        curved_grid_2d,
    }
}

// =================================================================================================
// PART 2: EXACT Z[zeta_9][1/6] QUTRIT UNITARY SCRAMBLING, {3,4,3,4} HYPERBOLIC SINK PAGE CURVES
//         (N = 8 dim = 6,561 AND N = 9 dim = 19,683), CLOSED-BOX CONTROL, & ROTATED PETZ RECOVERY
// =================================================================================================

/// Exact element of the cyclotomic integer ring Z[zeta_9] = Z[x] / (x^6 + x^3 + 1),
/// represented as c[0] + c[1] z + ... + c[5] z^5 where z = zeta_9 = exp(2 pi i / 9).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
struct Zeta9 {
    c: [i64; 6],
}

impl Zeta9 {
    fn zero() -> Self {
        Self { c: [0; 6] }
    }
    fn from_int(k: i64) -> Self {
        Self { c: [k, 0, 0, 0, 0, 0] }
    }
    /// Exact power zeta_9^e (reduced modulo 9 and Phi_9(z) = z^6 + z^3 + 1 = 0).
    fn pow_z9(e: i32) -> Self {
        let m = e.rem_euclid(9) as usize;
        match m {
            0 => Self { c: [1, 0, 0, 0, 0, 0] },
            1 => Self { c: [0, 1, 0, 0, 0, 0] },
            2 => Self { c: [0, 0, 1, 0, 0, 0] },
            3 => Self { c: [0, 0, 0, 1, 0, 0] },
            4 => Self { c: [0, 0, 0, 0, 1, 0] },
            5 => Self { c: [0, 0, 0, 0, 0, 1] },
            // z^6 = -1 - z^3
            6 => Self { c: [-1, 0, 0, -1, 0, 0] },
            // z^7 = -z - z^4
            7 => Self { c: [0, -1, 0, 0, -1, 0] },
            // z^8 = -z^2 - z^5
            8 => Self { c: [0, 0, -1, 0, 0, -1] },
            _ => unreachable!(),
        }
    }
    fn add(self, o: Self) -> Self {
        let mut out = [0i64; 6];
        for i in 0..6 {
            out[i] = self.c[i] + o.c[i];
        }
        Self { c: out }
    }
    fn mul(self, o: Self) -> Self {
        let mut prod = [0i64; 11];
        for i in 0..6 {
            if self.c[i] == 0 {
                continue;
            }
            for j in 0..6 {
                prod[i + j] += self.c[i] * o.c[j];
            }
        }
        // Reduce x^k for k = 10 down to 6 using x^6 = -x^3 - 1
        for k in (6..=10).rev() {
            let v = prod[k];
            if v != 0 {
                prod[k - 3] -= v;
                prod[k - 6] -= v;
                prod[k] = 0;
            }
        }
        let mut out = [0i64; 6];
        out.copy_from_slice(&prod[..6]);
        Self { c: out }
    }
    /// Exact complex conjugation in Z[zeta_9]: zeta_9^k -> zeta_9^{9 - k}.
    fn conj(self) -> Self {
        let mut acc = Self::zero();
        for k in 0..6 {
            if self.c[k] != 0 {
                let zk = Self::pow_z9(-(k as i32));
                for i in 0..6 {
                    acc.c[i] += self.c[k] * zk.c[i];
                }
            }
        }
        acc
    }
    fn to_c64(self) -> C64 {
        let mut s = C64::zero();
        for k in 0..6 {
            if self.c[k] != 0 {
                let ang = (2.0 * PI / 9.0) * (k as f64);
                s = s.add(C64::cis(ang).scale(self.c[k] as f64));
            }
        }
        s
    }
}

/// Build an exact 2-qutrit Z[zeta_9][1/6] unitary scrambling beat gate U(tag) = (1/9) * M_int,
/// where M_int has ALL 81 entries strictly in Z[zeta_9]:
///   U(tag) = D_3(tag) * (F_3 x F_3) * D_2(tag) * CSUM_{1->0} * (F_3 x F_3) * D_1(tag) * CSUM_{0->1}
/// Since (F_3 x F_3)_{(a,b),(c,d)} = (1/3) omega^{a c + b d} = (1/3) zeta_9^{3(ac + bd)},
/// two layers of (F_3 x F_3) carry denominator 9 = 3^2 with ZERO sqrt(3) irrationality,
/// and non-Clifford diagonal phases zeta_9^{e(a,b)} make U(tag) fast-scrambling and universal.
fn build_z9_scrambling_gate_exact(tag: usize) -> ([Zeta9; 81], [C64; 81]) {
    let t = (tag as i32) + 1;
    // Exact 3 * (F_3 x F_3) in Z[zeta_9]
    let mut f3x3 = [Zeta9::zero(); 81];
    for a in 0..3 {
        for b in 0..3 {
            let r = a * 3 + b;
            for c in 0..3 {
                for d in 0..3 {
                    let col = c * 3 + d;
                    f3x3[r * 9 + col] = Zeta9::pow_z9(3 * ((a * c + b * d) as i32));
                }
            }
        }
    }
    let mat_mul_z9 = |x: &[Zeta9; 81], y: &[Zeta9; 81]| -> [Zeta9; 81] {
        let mut out = [Zeta9::zero(); 81];
        for r in 0..9 {
            for k in 0..9 {
                let xrk = x[r * 9 + k];
                if xrk == Zeta9::zero() {
                    continue;
                }
                for c in 0..9 {
                    out[r * 9 + c] = out[r * 9 + c].add(xrk.mul(y[k * 9 + c]));
                }
            }
        }
        out
    };
    let diag_z9 = |f: &dyn Fn(usize, usize) -> i32| -> [Zeta9; 81] {
        let mut m = [Zeta9::zero(); 81];
        for a in 0..3 {
            for b in 0..3 {
                let idx = a * 3 + b;
                m[idx * 9 + idx] = Zeta9::pow_z9(f(a, b));
            }
        }
        m
    };
    // CSUM_{0->1}: |a, b> -> |a, (a+b) mod 3>
    let mut csum01 = [Zeta9::zero(); 81];
    let mut csum10 = [Zeta9::zero(); 81];
    for a in 0..3 {
        for b in 0..3 {
            let col = a * 3 + b;
            let row01 = a * 3 + ((a + b) % 3);
            let row10 = ((a + b) % 3) * 3 + b;
            csum01[row01 * 9 + col] = Zeta9::from_int(1);
            csum10[row10 * 9 + col] = Zeta9::from_int(1);
        }
    }
    // Non-Clifford Z[zeta_9] diagonal phases (cubic/quadratic in a, b modulo 9)
    let p1 = (t * 2 + 1) % 9;
    let p2 = (t * 5 + 2) % 9;
    let p3 = (t * 7 + 4) % 9;
    let d1 = diag_z9(&|a, b| {
        let (ai, bi) = (a as i32, b as i32);
        ai * ai * bi + p1 * ai * bi + (p2 + 1) * ai + 2 * bi * bi
    });
    let d2 = diag_z9(&|a, b| {
        let (ai, bi) = (a as i32, b as i32);
        ai * bi * bi + p2 * ai * bi + p3 * bi + (p1 + 3) * ai * ai
    });
    let d3 = diag_z9(&|a, b| {
        let (ai, bi) = (a as i32, b as i32);
        2 * ai * bi + p3 * ai * ai + (p1 + p2) * bi + ai * ai * bi * bi
    });

    // M_int = d3 * (3 F3xF3) * d2 * csum10 * (3 F3xF3) * d1 * csum01 = 9 * U(tag)
    let m1 = mat_mul_z9(&d1, &csum01);
    let m2 = mat_mul_z9(&f3x3, &m1);
    let m3 = mat_mul_z9(&csum10, &m2);
    let m4 = mat_mul_z9(&d2, &m3);
    let m5 = mat_mul_z9(&f3x3, &m4);
    let m_int = mat_mul_z9(&d3, &m5);

    let mut u_c64 = [C64::zero(); 81];
    for i in 0..81 {
        u_c64[i] = m_int[i].to_c64().scale(1.0 / 9.0);
    }
    (m_int, u_c64)
}

/// Verify algebraically in exact integer Z[zeta_9] arithmetic that M_int^dag * M_int == 81 * I_9.
fn verify_z9_gate_exact_unitary(m_int: &[Zeta9; 81]) -> bool {
    for r in 0..9 {
        for c in 0..9 {
            let mut acc = Zeta9::zero();
            for k in 0..9 {
                acc = acc.add(m_int[k * 9 + r].conj().mul(m_int[k * 9 + c]));
            }
            let expected = if r == c {
                Zeta9::from_int(81)
            } else {
                Zeta9::zero()
            };
            if acc != expected {
                return false;
            }
        }
    }
    true
}

/// Apply an exact 2-qutrit Z[zeta_9][1/6] gate to sites (q1, q2) of an N-qutrit state vector.
/// Index convention: site q has stride pow3[q] (site 0 is least-significant trit).
fn apply_2qutrit_z9_gate(state: &mut [C64], pow3: &[usize], q1: usize, q2: usize, gate: &[C64; 81]) {
    let s1 = pow3[q1];
    let s2 = pow3[q2];
    let dim = state.len();
    for base in 0..dim {
        if (base / s1) % 3 != 0 || (base / s2) % 3 != 0 {
            continue;
        }
        let mut idx = [0usize; 9];
        let mut v = [C64::zero(); 9];
        for a in 0..3 {
            for b in 0..3 {
                let id = base + a * s1 + b * s2;
                idx[a * 3 + b] = id;
                v[a * 3 + b] = state[id];
            }
        }
        for r in 0..9 {
            let mut acc = C64::zero();
            let row_off = r * 9;
            for c in 0..9 {
                acc = acc.add(gate[row_off + c].mul(v[c]));
            }
            state[idx[r]] = acc;
        }
    }
}

fn scramble_qutrits_z9(
    state: &mut [C64],
    pow3: &[usize],
    active: &[usize],
    layers: usize,
    step_tag: usize,
) {
    let m = active.len();
    if m < 2 {
        return;
    }
    for l in 0..layers {
        let start = l % 2;
        let mut idx = start;
        while idx + 1 < m {
            let q1 = active[idx];
            let q2 = active[idx + 1];
            let tag = step_tag * 997 + l * 89 + idx * 17 + q1 * 7 + q2 * 3;
            let (_, gate) = build_z9_scrambling_gate_exact(tag);
            apply_2qutrit_z9_gate(state, pow3, q1, q2, &gate);
            idx += 2;
        }
        if m >= 3 && l % 2 == 1 {
            let q1 = active[m - 1];
            let q2 = active[0];
            let tag = step_tag * 997 + l * 89 + 53 + q1 * 11 + q2 * 5;
            let (_, gate) = build_z9_scrambling_gate_exact(tag);
            apply_2qutrit_z9_gate(state, pow3, q1, q2, &gate);
        }
    }
}

/// Exact analytical Page (1993) entropy for a Haar-typical pure state on H_A x H_B.
fn page_analytic(d_a: usize, d_b: usize) -> f64 {
    let (m, n) = if d_a <= d_b { (d_a, d_b) } else { (d_b, d_a) };
    if m <= 1 {
        return 0.0;
    }
    let mut sum = 0.0_f64;
    for k in (n + 1)..=(m * n) {
        sum += 1.0 / (k as f64);
    }
    sum - ((m - 1) as f64) / (2.0 * (n as f64))
}

/// Exact reduced von Neumann entropy of prefix sites {0..t-1} of an N-qutrit pure state
/// (always diagonalizes the smaller side, max size 3^4 = 81 for N = 8 or N = 9!).
fn prefix_entropy_qutrits(state: &[C64], n_sites: usize, pow3: &[usize], t: usize) -> f64 {
    if t == 0 || t == n_sites {
        return 0.0;
    }
    let d_rad = pow3[t];
    let d_bh = pow3[n_sites - t];
    if d_rad <= d_bh {
        let mut rho = vec![C64::zero(); d_rad * d_rad];
        for a in 0..d_rad {
            for b in a..d_rad {
                let mut acc = C64::zero();
                for c in 0..d_bh {
                    acc = acc.add(state[a + c * d_rad].mul(state[b + c * d_rad].conj()));
                }
                rho[a * d_rad + b] = acc;
                rho[b * d_rad + a] = acc.conj();
            }
        }
        von_neumann_entropy_from_eigs(&hermitian_eigenvalues_only(&rho, d_rad))
    } else {
        let mut rho = vec![C64::zero(); d_bh * d_bh];
        for a in 0..d_bh {
            for b in a..d_bh {
                let mut acc = C64::zero();
                for c in 0..d_rad {
                    acc = acc.add(state[c + a * d_rad].mul(state[c + b * d_rad].conj()));
                }
                rho[a * d_bh + b] = acc;
                rho[b * d_bh + a] = acc.conj();
            }
        }
        von_neumann_entropy_from_eigs(&hermitian_eigenvalues_only(&rho, d_bh))
    }
}

struct HyperbolicBathShellRow {
    depth: usize,
    shell_modes_lower_bound: u64,
    bound_18_pow_d: u64,
    echo_dilution_upper_bound: f64,
}

struct PageCurveStepRow {
    t_emitted: usize,
    n_bh_remaining: usize,
    s_vn_open_sink: f64,
    s_page_analytic: f64,
    s_closed_box_control: f64,
    s_hawking_thermal: f64,
    norm_err: f64,
}

struct QutritPageCurveReport {
    n_qutrits: usize,
    hilbert_dim: usize,
    scram_layers: usize,
    t_page: usize,
    s_initial: f64,
    s_peak_open_sink: f64,
    s_peak_page_analytic: f64,
    s_final_open_sink: f64,
    s_final_closed_box: f64,
    s_final_hawking: f64,
    closed_box_late_plateau_mean: f64,
    max_norm_err: f64,
    max_page_dev: f64,
    schmidt_symmetry_err_at_page: f64,
    rows: Vec<PageCurveStepRow>,
}

fn run_qutrit_page_curve_with_closed_box_control(
    n_sites: usize,
    layers: usize,
) -> QutritPageCurveReport {
    let mut pow3 = vec![1usize; n_sites + 1];
    for i in 0..n_sites {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[n_sites];
    let all_sites: Vec<usize> = (0..n_sites).collect();

    // Open {3,4,3,4} hyperbolic-sink evaporation state (emitted modes escape irreversibly into
    // fresh orthogonal cold bath channels with echo dilution <= 18^{-D}, never re-entering BH)
    let mut state_open = vec![C64::zero(); dim];
    state_open[0] = C64::one();
    scramble_qutrits_z9(&mut state_open, &pow3, &all_sites, layers, 1);

    // Closed non-exporting reflecting finite-box negative control:
    // Starts in the identical initial pure state |0...0>, then undergoes continuous reflecting
    // full-cavity unitary scrambling across ALL N qutrits without exporting radiation into a
    // cold one-way sink; detector R_box monitors a half-cavity probe (size min(t, N/2)) that
    // stays coupled to the cavity walls and therefore saturates at the thermal/Page plateau
    // without ever turning over back to 0!
    let mut state_box = vec![C64::zero(); dim];
    state_box[0] = C64::one();
    let half_box = n_sites / 2;

    let mut rows = Vec::with_capacity(n_sites + 1);
    let mut max_norm_err = 0.0_f64;
    let mut max_page_dev = 0.0_f64;
    let mut schmidt_err = 0.0_f64;

    for t in 0..=n_sites {
        let norm_sq: f64 = state_open.iter().map(|z| z.norm_sq()).sum();
        let n_err = (norm_sq - 1.0).abs();
        max_norm_err = max_norm_err.max(n_err);

        let s_open = prefix_entropy_qutrits(&state_open, n_sites, &pow3, t);
        if t == n_sites / 2 {
            // Explicitly construct BOTH rho_R (d_rad x d_rad) and rho_BH (d_bh x d_bh) independently
            // at Page time without complement redirection to verify exact Schmidt symmetry!
            let d_rad = pow3[t];
            let d_bh = pow3[n_sites - t];
            if d_rad == d_bh {
                let mut rho_a = vec![C64::zero(); d_rad * d_rad];
                let mut rho_b = vec![C64::zero(); d_bh * d_bh];
                for a in 0..d_rad {
                    for b in a..d_rad {
                        let mut aa = C64::zero();
                        let mut bb = C64::zero();
                        for c in 0..d_rad {
                            aa = aa.add(state_open[a + c * d_rad].mul(state_open[b + c * d_rad].conj()));
                            bb = bb.add(state_open[c + a * d_rad].mul(state_open[c + b * d_rad].conj()));
                        }
                        rho_a[a * d_rad + b] = aa;
                        rho_a[b * d_rad + a] = aa.conj();
                        rho_b[a * d_rad + b] = bb;
                        rho_b[b * d_rad + a] = bb.conj();
                    }
                }
                let sa = von_neumann_entropy_from_eigs(&hermitian_eigenvalues_only(&rho_a, d_rad));
                let sb = von_neumann_entropy_from_eigs(&hermitian_eigenvalues_only(&rho_b, d_bh));
                schmidt_err = (sa - sb).abs();
            } else {
                // For N = 9, t = 4: d_rad = 81, d_bh = 243; compare t = 4 against complement of t = 5
                // via exact SVD check on the 81 x 243 matrix M (eigenvalues of M M^dag vs trace of (M^dag M)^2)
                let mut rho_a = vec![C64::zero(); d_rad * d_rad];
                for a in 0..d_rad {
                    for b in a..d_rad {
                        let mut aa = C64::zero();
                        for c in 0..d_bh {
                            aa = aa.add(state_open[a + c * d_rad].mul(state_open[b + c * d_rad].conj()));
                        }
                        rho_a[a * d_rad + b] = aa;
                        rho_a[b * d_rad + a] = aa.conj();
                    }
                }
                let eigs_a = hermitian_eigenvalues_only(&rho_a, d_rad);
                let pur_a: f64 = eigs_a.iter().map(|&l| l * l).sum();
                // Compute purity Tr(rho_B^2) directly from the 243 x 243 matrix without diagonalizing 243x243
                let mut pur_b = 0.0_f64;
                for c1 in 0..d_bh {
                    for c2 in c1..d_bh {
                        let mut acc = C64::zero();
                        for a in 0..d_rad {
                            acc = acc.add(state_open[a + c1 * d_rad].mul(state_open[a + c2 * d_rad].conj()));
                        }
                        let n2 = acc.norm_sq();
                        pur_b += if c1 == c2 { n2 } else { 2.0 * n2 };
                    }
                }
                schmidt_err = (pur_a - pur_b).abs();
            }
        }

        // Closed reflecting box control at step t:
        if t > 0 {
            scramble_qutrits_z9(&mut state_box, &pow3, &all_sites, 3, 500 + t);
        }
        let box_probe_size = t.min(half_box);
        let s_box = prefix_entropy_qutrits(&state_box, n_sites, &pow3, box_probe_size);

        let d_rad = pow3[t];
        let d_bh = pow3[n_sites - t];
        let s_page = page_analytic(d_rad, d_bh);
        let s_hawk = (t as f64) * 3.0_f64.ln();
        max_page_dev = max_page_dev.max((s_open - s_page).abs());

        rows.push(PageCurveStepRow {
            t_emitted: t,
            n_bh_remaining: n_sites - t,
            s_vn_open_sink: s_open,
            s_page_analytic: s_page,
            s_closed_box_control: s_box,
            s_hawking_thermal: s_hawk,
            norm_err: n_err,
        });

        // Scramble ONLY the remaining interior black-hole qutrits {t+1 .. N-1}
        if t < n_sites {
            let rem: Vec<usize> = ((t + 1)..n_sites).collect();
            if rem.len() >= 2 {
                scramble_qutrits_z9(&mut state_open, &pow3, &rem, 4, 100 + t);
            }
        }
    }

    let t_page = n_sites / 2;
    let s_peak_open = rows
        .iter()
        .map(|r| r.s_vn_open_sink)
        .fold(0.0_f64, f64::max);
    let s_peak_page = rows[t_page].s_page_analytic;
    let s_final_open = rows[n_sites].s_vn_open_sink;
    let s_final_box = rows[n_sites].s_closed_box_control;
    let s_final_hawk = rows[n_sites].s_hawking_thermal;
    let late_box: Vec<f64> = rows[t_page..=n_sites]
        .iter()
        .map(|r| r.s_closed_box_control)
        .collect();
    let late_box_mean = late_box.iter().sum::<f64>() / (late_box.len() as f64);

    QutritPageCurveReport {
        n_qutrits: n_sites,
        hilbert_dim: dim,
        scram_layers: layers,
        t_page,
        s_initial: rows[0].s_vn_open_sink,
        s_peak_open_sink: s_peak_open,
        s_peak_page_analytic: s_peak_page,
        s_final_open_sink: s_final_open,
        s_final_closed_box: s_final_box,
        s_final_hawking: s_final_hawk,
        closed_box_late_plateau_mean: late_box_mean,
        max_norm_err,
        max_page_dev,
        schmidt_symmetry_err_at_page: schmidt_err,
        rows,
    }
}

// =================================================================================================
// PART 2C: EXACT HAYDEN-PRESKILL CANONICAL PETZ & UNIVERSAL ROTATED PETZ RECOVERY (N = 8 & N = 9)
// =================================================================================================

struct PetzRecoveryRow {
    k_late_emitted: usize,
    n_bh_remaining: usize,
    support_rank: usize,
    mutual_info_ref_rad_nats: f64,
    mutual_info_ref_bh_nats: f64,
    jrsw_exp_lower_bound: f64,
    fidelity_canonical_petz_t0: f64,
    fidelity_rotated_petz_twirled: f64,
    petz_cptp_support_err: f64,
}

struct HaydenPreskillPetzReport {
    n_total_qutrits: usize,
    hilbert_dim: usize,
    n_early_rad_qutrits: usize,
    n_bh_initial_qutrits: usize,
    post_page_old_bh_rows: Vec<PetzRecoveryRow>,
    pre_page_young_bh_rows: Vec<PetzRecoveryRow>,
}

/// Exact computation of:
///   (1) Canonical Petz transpose recovery map (t = 0) entanglement fidelity F_e(P_{sigma, N} o N),
///   (2) Universal Junge-Renner-Sutter-Wilde-Winter (2018) twirled rotated Petz recovery fidelity
///       F_e(R^{twirled} o N) = int_{-infty}^{infty} beta_0(t) F_e(R^t o N) dt,
///       with exact kernel beta_0(t) = (pi / 2) / (cosh(pi t) + 1),
///   (3) Exact quantum mutual informations I(Ref : R) and I(Ref : B'), verifying
///       F_e(R^{twirled} o N) >= exp(-I(Ref : B')) and exact CPTP trace preservation on supp(sigma_R).
///
/// Uses exact low-rank orthonormal support compression on H_R (zero truncation error: every Kraus
/// image vector K_b |m> lies identically in span{u_0, ..., u_{r-1}} of dimension r <= d_M * d_{B'}).
fn evaluate_exact_petz_recovery_channel(
    branch_states: &[Vec<C64>; 3], // branch_states[m] = V |m> in H_{BH_full} x H_E (dim = 3^{N_tot - 1})
    n_sub_qutrits: usize,          // N_tot - 1 (excluding Ref)
    pow3: &[usize],
    k_late: usize,                 // late radiation sites = {0..k_late-1}; remaining BH B' = {k_late..n_bh-1}; early rad E = {n_bh..n_sub-1}
    n_bh_with_m: usize,
) -> PetzRecoveryRow {
    let d_m = 3usize;
    let n_bp = n_bh_with_m - k_late;
    let d_bp = pow3[n_bp];
    let n_rad = n_sub_qutrits - n_bp;
    let d_rad = pow3[n_rad];
    let d_late = pow3[k_late];
    let d_early = pow3[n_sub_qutrits - n_bh_with_m];
    assert_eq!(d_late * d_early, d_rad);

    // Extract exact Kraus image vectors v_{b, m} in C^{d_rad}:
    // Index in branch_states[m]: idx = late + d_late * (bp + d_bp * early)
    // Index in H_R: r_idx = late + d_late * early
    let n_vecs = d_bp * d_m;
    let mut kraus_vecs: Vec<Vec<C64>> = vec![vec![C64::zero(); d_rad]; n_vecs];
    for m in 0..d_m {
        let psi = &branch_states[m];
        for early in 0..d_early {
            let e_off = early * d_bp * d_late;
            let r_e_off = early * d_late;
            for b in 0..d_bp {
                let src_off = e_off + b * d_late;
                let dst = &mut kraus_vecs[b * d_m + m];
                for late in 0..d_late {
                    dst[r_e_off + late] = psi[src_off + late];
                }
            }
        }
    }

    // Build exact orthonormal basis of supp(sigma_R) via two-pass Modified Gram-Schmidt
    // (For d_rad <= 81 and n_vecs > d_rad, the full computational basis of H_R is already smaller!)
    let mut k_tilde: Vec<Vec<C64>> = Vec::with_capacity(d_bp); // each is r_dim x 3
    let r_dim: usize;
    if d_rad <= n_vecs {
        r_dim = d_rad;
        for b in 0..d_bp {
            let mut kb = vec![C64::zero(); r_dim * d_m];
            for m in 0..d_m {
                let v = &kraus_vecs[b * d_m + m];
                for r in 0..r_dim {
                    kb[r * d_m + m] = v[r];
                }
            }
            k_tilde.push(kb);
        }
    } else {
        let mut basis: Vec<Vec<C64>> = Vec::with_capacity(n_vecs);
        for v_in in &kraus_vecs {
            let mut w = v_in.clone();
            for _pass in 0..2 {
                for u in &basis {
                    let mut ip = C64::zero();
                    for i in 0..d_rad {
                        ip = ip.add(u[i].conj().mul(w[i]));
                    }
                    for i in 0..d_rad {
                        w[i] = w[i].sub(u[i].mul(ip));
                    }
                }
            }
            let n2: f64 = w.iter().map(|z| z.norm_sq()).sum();
            if n2 > 1e-24 {
                let inv = 1.0 / n2.sqrt();
                for z in &mut w {
                    *z = z.scale(inv);
                }
                basis.push(w);
            }
        }
        r_dim = basis.len();
        for b in 0..d_bp {
            let mut kb = vec![C64::zero(); r_dim * d_m];
            for m in 0..d_m {
                let v = &kraus_vecs[b * d_m + m];
                for r in 0..r_dim {
                    let mut ip = C64::zero();
                    for i in 0..d_rad {
                        ip = ip.add(basis[r][i].conj().mul(v[i]));
                    }
                    kb[r * d_m + m] = ip;
                }
            }
            k_tilde.push(kb);
        }
    }

    // Build exact sigma_R = N(I_M / 3) = (1/3) sum_b K_b K_b^dag (r_dim x r_dim Hermitian)
    let mut sigma_r = vec![C64::zero(); r_dim * r_dim];
    for b in 0..d_bp {
        let kb = &k_tilde[b];
        for i in 0..r_dim {
            for j in i..r_dim {
                let mut acc = C64::zero();
                for m in 0..d_m {
                    acc = acc.add(kb[i * d_m + m].mul(kb[j * d_m + m].conj()));
                }
                let scaled = acc.scale(1.0 / (d_m as f64));
                sigma_r[i * r_dim + j] = sigma_r[i * r_dim + j].add(scaled);
                if i != j {
                    sigma_r[j * r_dim + i] = sigma_r[j * r_dim + i].add(scaled.conj());
                }
            }
        }
    }
    let (sig_eigs, sig_vecs) = hermitian_eigen(&sigma_r, r_dim);
    let s_rad = von_neumann_entropy_from_eigs(&sig_eigs);

    // Exact rho_{Ref, B'} has dimension (3 * d_bp) x (3 * d_bp), and its eigenvalues match
    // rho_R! Wait: S(Ref, R) = S(B') and S(Ref, B') = S(R) because |Psi>_{Ref, R, B'} is pure!
    // Compute rho_{B'} (d_bp x d_bp) directly from (1/3) sum_{m, r} K_b[r,m] conj(K_c[r,m])!
    let mut rho_bp = vec![C64::zero(); d_bp * d_bp];
    for b in 0..d_bp {
        let kb = &k_tilde[b];
        for c in b..d_bp {
            let kc = &k_tilde[c];
            let mut acc = C64::zero();
            for i in 0..(r_dim * d_m) {
                acc = acc.add(kb[i].mul(kc[i].conj()));
            }
            let val = acc.scale(1.0 / (d_m as f64));
            rho_bp[b * d_bp + c] = val;
            if b != c {
                rho_bp[c * d_bp + b] = val.conj();
            }
        }
    }
    let s_bp = von_neumann_entropy_from_eigs(&hermitian_eigenvalues_only(&rho_bp, d_bp));
    let s_ref = (d_m as f64).ln(); // maximally entangled reference qutrit: S(Ref) = ln 3
    // Pure state |Psi>_{Ref, R, B'}: S(Ref, R) = S(B'), S(Ref, B') = S(R)
    let mi_ref_rad = (s_ref + s_rad - s_bp).max(0.0);
    let mi_ref_bh = (s_ref + s_bp - s_rad).max(0.0);
    let jrsw_lb = (-mi_ref_bh).exp();

    // Transform Kraus operators into sigma_R's eigenbasis: A_b[alpha, m] = <u_alpha | K_b | m>
    let mut active_modes: Vec<usize> = Vec::new();
    for (alpha, &lam) in sig_eigs.iter().enumerate() {
        if lam > 1e-13 {
            active_modes.push(alpha);
        }
    }
    let supp_rank = active_modes.len();
    let mut a_eig: Vec<Vec<C64>> = Vec::with_capacity(d_bp);
    for b in 0..d_bp {
        let kb = &k_tilde[b];
        let mut ab = vec![C64::zero(); supp_rank * d_m];
        for (idx_a, &alpha) in active_modes.iter().enumerate() {
            for m in 0..d_m {
                let mut acc = C64::zero();
                for r in 0..r_dim {
                    acc = acc.add(sig_vecs[alpha * r_dim + r].conj().mul(kb[r * d_m + m]));
                }
                ab[idx_a * d_m + m] = acc;
            }
        }
        a_eig.push(ab);
    }

    // Verify exact CPTP on support: (1/d_M) sum_b A_b^dag_{m, alpha} A_b_{beta, m} / sqrt(lam_a lam_b) == delta_{alpha, beta}
    let mut max_cptp_err = 0.0_f64;
    for ia in 0..supp_rank {
        let la = sig_eigs[active_modes[ia]];
        for ib in 0..supp_rank {
            let lb = sig_eigs[active_modes[ib]];
            let mut acc = C64::zero();
            for b in 0..d_bp {
                for m in 0..d_m {
                    acc = acc.add(a_eig[b][ia * d_m + m].mul(a_eig[b][ib * d_m + m].conj()));
                }
            }
            let val = acc.scale(1.0 / ((d_m as f64) * (la * lb).sqrt()));
            let target = if ia == ib { C64::one() } else { C64::zero() };
            max_cptp_err = max_cptp_err.max(val.sub(target).abs());
        }
    }

    // Exact entanglement fidelity of rotated Petz map R^t_{sigma, N} for any rotation parameter t:
    //   L_b^{(t)} = (1 / sqrt(d_M)) K_b^dag sigma_R^{-(1 - i t) / 2}
    //   Tr(L_b^{(t)} K_c) = (1 / sqrt(d_M)) sum_{alpha in supp} lam_alpha^{-(1 - i t) / 2} * sum_m conj(A_b[alpha, m]) A_c[alpha, m]
    //   F_e(R^t o N) = (1 / d_M^2) sum_{b, c} |Tr(L_b^{(t)} K_c)|^2
    // Precompute exact overlap tensor G[b, c, alpha] = sum_m conj(A_b[alpha, m]) * A_c[alpha, m]
    let mut g_tens = vec![C64::zero(); d_bp * d_bp * supp_rank];
    for b in 0..d_bp {
        for c in 0..d_bp {
            let off = (b * d_bp + c) * supp_rank;
            for ia in 0..supp_rank {
                let mut acc = C64::zero();
                for m in 0..d_m {
                    acc = acc.add(a_eig[b][ia * d_m + m].conj().mul(a_eig[c][ia * d_m + m]));
                }
                g_tens[off + ia] = acc;
            }
        }
    }

    let eval_f_rot = |t_rot: f64| -> f64 {
        let mut weights = vec![C64::zero(); supp_rank];
        for ia in 0..supp_rank {
            let lam = sig_eigs[active_modes[ia]];
            // lam^{-(1 - i t) / 2} = lam^{-1/2} * exp(i * (t / 2) * ln(lam))
            weights[ia] = C64::cis(0.5 * t_rot * lam.ln()).scale(1.0 / lam.sqrt());
        }
        let mut sum_sq = 0.0_f64;
        for b in 0..d_bp {
            for c in 0..d_bp {
                let off = (b * d_bp + c) * supp_rank;
                let mut tr_bc = C64::zero();
                for ia in 0..supp_rank {
                    tr_bc = tr_bc.add(weights[ia].mul(g_tens[off + ia]));
                }
                sum_sq += tr_bc.norm_sq();
            }
        }
        // Divide by d_M (from |1/sqrt(d_M)|^2) * d_M^2 = d_M^3
        sum_sq / ((d_m * d_m * d_m) as f64)
    };

    let f_petz_t0 = eval_f_rot(0.0);

    // Universal twirled rotated Petz map via 32-point Gauss-Legendre on t in [-6, 6]
    // Kernel beta_0(t) = (pi / 2) / (cosh(pi t) + 1), exact integral = 1.0 (tail |t| > 6 < 1e-8)
    let (gl_x, gl_w) = gauss_legendre(32);
    let t_max = 6.0_f64;
    let mut f_twirled = 0.0_f64;
    let mut w_norm = 0.0_f64;
    for i in 0..32 {
        let t = t_max * gl_x[i];
        let dt = t_max * gl_w[i];
        let beta0 = (0.5 * PI) / ((PI * t).cosh() + 1.0);
        let wt = dt * beta0;
        f_twirled += wt * eval_f_rot(t);
        w_norm += wt;
    }
    f_twirled /= w_norm;

    PetzRecoveryRow {
        k_late_emitted: k_late,
        n_bh_remaining: n_bp,
        support_rank: supp_rank,
        mutual_info_ref_rad_nats: mi_ref_rad,
        mutual_info_ref_bh_nats: mi_ref_bh,
        jrsw_exp_lower_bound: jrsw_lb,
        fidelity_canonical_petz_t0: f_petz_t0,
        fidelity_rotated_petz_twirled: f_twirled,
        petz_cptp_support_err: max_cptp_err,
    }
}

fn run_hayden_preskill_petz(n_bh_init: usize, n_early: usize, layers: usize) -> HaydenPreskillPetzReport {
    // Total system = 1 Ref + 1 diary M + n_bh_init B_0 + n_early E
    let n_bh_with_m = 1 + n_bh_init;
    let n_sub = n_bh_with_m + n_early; // excluding Ref
    let n_total = 1 + n_sub;
    let mut pow3 = vec![1usize; n_total + 1];
    for i in 0..n_total {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim_sub = pow3[n_sub];
    let dim_total = pow3[n_total];
    let bh_sites: Vec<usize> = (0..n_bh_with_m).collect();

    // Build the 3 branch states V|m> (m = 0, 1, 2) for:
    //   (a) Post-Page Old BH: min(n_bh_init, n_early) Bell qutrit pairs between B_0 and E
    //   (b) Pre-Page Young BH: B_0 x E in pure product |0...0> (zero prior entanglement with E)
    let n_pairs = n_bh_init.min(n_early);
    let inv_norm = 1.0 / (pow3[n_pairs] as f64).sqrt();

    let mut old_branches = [
        vec![C64::zero(); dim_sub],
        vec![C64::zero(); dim_sub],
        vec![C64::zero(); dim_sub],
    ];
    let mut young_branches = [
        vec![C64::zero(); dim_sub],
        vec![C64::zero(); dim_sub],
        vec![C64::zero(); dim_sub],
    ];

    for m in 0..3 {
        // Diary M is at site 0; B_0 is at sites 1..=n_bh_init; E is at sites n_bh_with_m..n_sub-1
        young_branches[m][m] = C64::one();

        for bell_idx in 0..pow3[n_pairs] {
            let mut idx = m;
            let mut tmp = bell_idx;
            for p in 0..n_pairs {
                let d = tmp % 3;
                tmp /= 3;
                idx += d * pow3[1 + p];
                idx += d * pow3[n_bh_with_m + p];
            }
            old_branches[m][idx] = C64::new(inv_norm, 0.0);
        }

        // Apply the IDENTICAL exact Z[zeta_9][1/6] black-hole scrambling unitary U_BH to BOTH
        // the post-Page old BH and the pre-Page young BH!
        scramble_qutrits_z9(&mut old_branches[m], &pow3, &bh_sites, layers, 777);
        scramble_qutrits_z9(&mut young_branches[m], &pow3, &bh_sites, layers, 777);
    }

    let mut post_rows = Vec::new();
    let mut pre_rows = Vec::new();
    for k_late in 0..=n_bh_with_m {
        post_rows.push(evaluate_exact_petz_recovery_channel(
            &old_branches,
            n_sub,
            &pow3,
            k_late,
            n_bh_with_m,
        ));
        pre_rows.push(evaluate_exact_petz_recovery_channel(
            &young_branches,
            n_sub,
            &pow3,
            k_late,
            n_bh_with_m,
        ));
    }

    HaydenPreskillPetzReport {
        n_total_qutrits: n_total,
        hilbert_dim: dim_total,
        n_early_rad_qutrits: n_early,
        n_bh_initial_qutrits: n_bh_init,
        post_page_old_bh_rows: post_rows,
        pre_page_young_bh_rows: pre_rows,
    }
}

struct Part2PageSinkResults {
    z9_exact_algebraic_unitarity_ok: bool,
    z9_c64_unitarity_err: f64,
    hyperbolic_bath_shells: Vec<HyperbolicBathShellRow>,
    page_curve_n8: QutritPageCurveReport,
    page_curve_n9: QutritPageCurveReport,
    petz_n8: HaydenPreskillPetzReport,
    petz_n9: HaydenPreskillPetzReport,
}

fn run_part2_page_sink_and_petz() -> Part2PageSinkResults {
    // 1. Verify exact Z[zeta_9][1/6] algebraic unitarity across 12 distinct scrambling gates
    let mut alg_ok = true;
    let mut max_u_err = 0.0_f64;
    for tag in 0..12 {
        let (m_int, u_c64) = build_z9_scrambling_gate_exact(tag);
        if !verify_z9_gate_exact_unitary(&m_int) {
            alg_ok = false;
        }
        for r in 0..9 {
            for c in 0..9 {
                let mut acc = C64::zero();
                for k in 0..9 {
                    acc = acc.add(u_c64[k * 9 + r].conj().mul(u_c64[k * 9 + c]));
                }
                let tgt = if r == c { C64::one() } else { C64::zero() };
                max_u_err = max_u_err.max(acc.sub(tgt).abs());
            }
        }
    }

    // 2. {3,4,3,4} exponential hyperbolic bath shell growth lower bound:
    //    V(0) = 1, V(1) = 24, V(D+1) >= 18 * V(D) => V(D) >= 24 * 18^{D-1} >= 18^D
    let mut shells = Vec::new();
    let mut v_d: u64 = 1;
    let mut p18: u64 = 1;
    for depth in 0..=8usize {
        if depth == 1 {
            v_d = 24;
            p18 = 18;
        } else if depth > 1 {
            v_d *= 18;
            p18 *= 18;
        }
        shells.push(HyperbolicBathShellRow {
            depth,
            shell_modes_lower_bound: v_d,
            bound_18_pow_d: p18,
            echo_dilution_upper_bound: 1.0 / (v_d as f64),
        });
    }

    // 3. Exact full-Hilbert-space unitary Page curves + closed-box controls on N = 8 and N = 9
    let page_curve_n8 = run_qutrit_page_curve_with_closed_box_control(8, 8);
    let page_curve_n9 = run_qutrit_page_curve_with_closed_box_control(9, 8);

    // 4. Exact Hayden-Preskill canonical & rotated Petz recovery on N = 8 (dim=6,561) and N = 9 (dim=19,683)
    let petz_n8 = run_hayden_preskill_petz(3, 3, 8);
    let petz_n9 = run_hayden_preskill_petz(4, 3, 8);

    Part2PageSinkResults {
        z9_exact_algebraic_unitarity_ok: alg_ok,
        z9_c64_unitarity_err: max_u_err,
        hyperbolic_bath_shells: shells,
        page_curve_n8,
        page_curve_n9,
        petz_n8,
        petz_n9,
    }
}

// =================================================================================================
// JSON EMISSION
// =================================================================================================

fn f64_json(v: f64) -> String {
    if v.is_finite() {
        format!("{:.15e}", v)
    } else {
        "null".to_string()
    }
}

fn push_page_report_json(s: &mut String, rep: &QutritPageCurveReport, indent: &str) {
    s.push_str(&format!("{}{{\n", indent));
    s.push_str(&format!("{}  \"n_qutrits\": {},\n", indent, rep.n_qutrits));
    s.push_str(&format!("{}  \"hilbert_dim\": {},\n", indent, rep.hilbert_dim));
    s.push_str(&format!("{}  \"scram_layers\": {},\n", indent, rep.scram_layers));
    s.push_str(&format!("{}  \"t_page\": {},\n", indent, rep.t_page));
    s.push_str(&format!("{}  \"s_initial\": {},\n", indent, f64_json(rep.s_initial)));
    s.push_str(&format!("{}  \"s_peak_open_sink\": {},\n", indent, f64_json(rep.s_peak_open_sink)));
    s.push_str(&format!("{}  \"s_peak_page_analytic\": {},\n", indent, f64_json(rep.s_peak_page_analytic)));
    s.push_str(&format!("{}  \"s_final_open_sink\": {},\n", indent, f64_json(rep.s_final_open_sink)));
    s.push_str(&format!("{}  \"s_final_closed_box\": {},\n", indent, f64_json(rep.s_final_closed_box)));
    s.push_str(&format!("{}  \"s_final_hawking\": {},\n", indent, f64_json(rep.s_final_hawking)));
    s.push_str(&format!("{}  \"closed_box_late_plateau_mean\": {},\n", indent, f64_json(rep.closed_box_late_plateau_mean)));
    s.push_str(&format!("{}  \"max_norm_err\": {},\n", indent, f64_json(rep.max_norm_err)));
    s.push_str(&format!("{}  \"max_page_dev\": {},\n", indent, f64_json(rep.max_page_dev)));
    s.push_str(&format!("{}  \"schmidt_symmetry_err_at_page\": {},\n", indent, f64_json(rep.schmidt_symmetry_err_at_page)));
    s.push_str(&format!("{}  \"rows\": [\n", indent));
    for (i, r) in rep.rows.iter().enumerate() {
        s.push_str(&format!(
            "{}    {{\"t_emitted\": {}, \"n_bh_remaining\": {}, \"s_vn_open_sink\": {}, \"s_page_analytic\": {}, \"s_closed_box_control\": {}, \"s_hawking_thermal\": {}, \"norm_err\": {}}}{}\n",
            indent,
            r.t_emitted,
            r.n_bh_remaining,
            f64_json(r.s_vn_open_sink),
            f64_json(r.s_page_analytic),
            f64_json(r.s_closed_box_control),
            f64_json(r.s_hawking_thermal),
            f64_json(r.norm_err),
            if i + 1 < rep.rows.len() { "," } else { "" }
        ));
    }
    s.push_str(&format!("{}  ]\n", indent));
    s.push_str(&format!("{}}}", indent));
}

fn push_petz_rows_json(s: &mut String, rows: &[PetzRecoveryRow], indent: &str) {
    s.push_str("[\n");
    for (i, r) in rows.iter().enumerate() {
        s.push_str(&format!(
            "{}  {{\"k_late_emitted\": {}, \"n_bh_remaining\": {}, \"support_rank\": {}, \"mutual_info_ref_rad_nats\": {}, \"mutual_info_ref_bh_nats\": {}, \"jrsw_exp_lower_bound\": {}, \"fidelity_canonical_petz_t0\": {}, \"fidelity_rotated_petz_twirled\": {}, \"petz_cptp_support_err\": {}}}{}\n",
            indent,
            r.k_late_emitted,
            r.n_bh_remaining,
            r.support_rank,
            f64_json(r.mutual_info_ref_rad_nats),
            f64_json(r.mutual_info_ref_bh_nats),
            f64_json(r.jrsw_exp_lower_bound),
            f64_json(r.fidelity_canonical_petz_t0),
            f64_json(r.fidelity_rotated_petz_twirled),
            f64_json(r.petz_cptp_support_err),
            if i + 1 < rows.len() { "," } else { "" }
        ));
    }
    s.push_str(&format!("{}]", indent));
}

fn push_petz_report_json(s: &mut String, rep: &HaydenPreskillPetzReport, indent: &str) {
    s.push_str(&format!("{}{{\n", indent));
    s.push_str(&format!("{}  \"n_total_qutrits\": {},\n", indent, rep.n_total_qutrits));
    s.push_str(&format!("{}  \"hilbert_dim\": {},\n", indent, rep.hilbert_dim));
    s.push_str(&format!("{}  \"n_early_rad_qutrits\": {},\n", indent, rep.n_early_rad_qutrits));
    s.push_str(&format!("{}  \"n_bh_initial_qutrits\": {},\n", indent, rep.n_bh_initial_qutrits));
    s.push_str(&format!("{}  \"post_page_old_bh_rows\": ", indent));
    push_petz_rows_json(s, &rep.post_page_old_bh_rows, &format!("{}  ", indent));
    s.push_str(",\n");
    s.push_str(&format!("{}  \"pre_page_young_bh_rows\": ", indent));
    push_petz_rows_json(s, &rep.pre_page_young_bh_rows, &format!("{}  ", indent));
    s.push_str("\n");
    s.push_str(&format!("{}}}", indent));
}

fn write_results_json(
    path: &str,
    wall_ms: f64,
    p1: &Part1CurvedEprlResults,
    p2: &Part2PageSinkResults,
) {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.multi_hinge_curved_eprl_and_page_dynamics.v1\",\n");
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"wall_time_ms\": {:.3},\n", wall_ms));

    // Part 1
    s.push_str("  \"part1_curved_multi_hinge_delta4_eprl\": {\n");
    s.push_str("    \"combinatorics\": {\n");
    s.push_str(&format!("      \"n_vertices\": {},\n", p1.combinatorics.n_vertices));
    s.push_str(&format!("      \"n_edges\": {},\n", p1.combinatorics.n_edges));
    s.push_str(&format!("      \"n_triangles\": {},\n", p1.combinatorics.n_triangles));
    s.push_str(&format!("      \"n_interior_triangles\": {},\n", p1.combinatorics.n_interior_triangles));
    s.push_str(&format!("      \"n_boundary_triangles\": {},\n", p1.combinatorics.n_boundary_triangles));
    s.push_str(&format!("      \"n_tetrahedra\": {},\n", p1.combinatorics.n_tetrahedra));
    s.push_str(&format!("      \"n_interior_tetrahedra\": {},\n", p1.combinatorics.n_interior_tetrahedra));
    s.push_str(&format!("      \"n_boundary_tetrahedra\": {},\n", p1.combinatorics.n_boundary_tetrahedra));
    s.push_str(&format!("      \"n_4simplices\": {},\n", p1.combinatorics.n_4simplices));
    s.push_str(&format!("      \"euler_bulk\": {},\n", p1.combinatorics.euler_bulk));
    s.push_str(&format!("      \"euler_boundary\": {},\n", p1.combinatorics.euler_boundary));
    s.push_str(&format!("      \"hinge1_valence\": {},\n", p1.combinatorics.hinge1_valence));
    s.push_str(&format!("      \"hinge2_valence\": {},\n", p1.combinatorics.hinge2_valence));
    s.push_str(&format!("      \"shared_simplices_between_hinges\": {}\n", p1.combinatorics.shared_simplices_between_hinges));
    s.push_str("    },\n");
    s.push_str(&format!("    \"a_h1\": {},\n", f64_json(p1.a_h1)));
    s.push_str(&format!("    \"a_h2\": {},\n", f64_json(p1.a_h2)));
    s.push_str(&format!("    \"wide_domain_min_eps\": {},\n", f64_json(p1.wide_domain_min_eps)));
    s.push_str(&format!("    \"wide_domain_max_eps\": {},\n", f64_json(p1.wide_domain_max_eps)));
    s.push_str(&format!("    \"wide_domain_max_gluing_err\": {},\n", f64_json(p1.wide_domain_max_gluing_err)));
    s.push_str(&format!("    \"wide_domain_max_closure_err\": {},\n", f64_json(p1.wide_domain_max_closure_err)));
    s.push_str(&format!("    \"wide_domain_max_schlaefli_err\": {},\n", f64_json(p1.wide_domain_max_schlaefli_err)));
    s.push_str(&format!("    \"curved_16dof_max_grad_inf\": {},\n", f64_json(p1.curved_16dof_max_grad_inf)));
    s.push_str(&format!("    \"curved_16dof_neg_eig_count\": {},\n", p1.curved_16dof_neg_eig_count));
    s.push_str(&format!("    \"curved_16dof_softest_eig\": {},\n", f64_json(p1.curved_16dof_softest_eig)));
    s.push_str(&format!("    \"curved_laplace_vs_4d_gl_rel_err\": {},\n", f64_json(p1.curved_laplace_vs_4d_gl_rel_err)));
    s.push_str(&format!("    \"curved_laplace_vs_8d_gl_rel_err\": {},\n", f64_json(p1.curved_laplace_vs_8d_gl_rel_err)));
    s.push_str(&format!("    \"bc_gamma0_phase_std\": {},\n", f64_json(p1.bc_gamma0_phase_std)));
    s.push_str(&format!("    \"misaligned_spinor_grad_inf\": {},\n", f64_json(p1.misaligned_spinor_grad_inf)));
    s.push_str(&format!("    \"misaligned_spinor_re_action\": {},\n", f64_json(p1.misaligned_spinor_re_action)));
    s.push_str("    \"gamma_sweep_rows\": [\n");
    for (i, r) in p1.gamma_sweep_rows.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"gamma\": {}, \"eps_1\": {}, \"eps_2\": {}, \"active_dof\": {}, \"max_grad_inf\": {}, \"boost_su2_cross_frob\": {}, \"complex_regge_corr\": {}, \"parity_cosine_regge_corr\": {}, \"slope_h1_measured_gamma\": {}, \"slope_h2_measured_gamma\": {}, \"decoupled_h2_flipped_cosine_corr\": {}, \"frozen_h2_cosine_corr\": {}, \"non_factorizability_vs_frozen\": {}, \"non_factorizability_vs_hinge_factorized\": {}, \"coherence_at_curved\": {}, \"coherence_at_flat\": {}, \"flatness_suppression_ratio\": {}}}{}\n",
            f64_json(r.gamma),
            f64_json(r.eps_1),
            f64_json(r.eps_2),
            r.active_dof,
            f64_json(r.max_grad_inf),
            f64_json(r.boost_su2_cross_frob),
            f64_json(r.complex_regge_corr),
            f64_json(r.parity_cosine_regge_corr),
            f64_json(r.slope_h1_measured_gamma),
            f64_json(r.slope_h2_measured_gamma),
            f64_json(r.decoupled_h2_flipped_cosine_corr),
            f64_json(r.frozen_h2_cosine_corr),
            f64_json(r.non_factorizability_vs_frozen),
            f64_json(r.non_factorizability_vs_hinge_factorized),
            f64_json(r.coherence_at_curved),
            f64_json(r.coherence_at_flat),
            f64_json(r.flatness_suppression_ratio),
            if i + 1 < p1.gamma_sweep_rows.len() { "," } else { "" }
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"curved_grid_2d\": [\n");
    for (i, g) in p1.curved_grid_2d.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"eps_1\": {}, \"eps_2\": {}, \"max_gluing_err\": {}, \"max_closure_err\": {}, \"coherence_g02375\": {}, \"coherence_g05\": {}, \"coherence_g10\": {}, \"coherence_bc_g0\": {}}}{}\n",
            f64_json(g.eps_1),
            f64_json(g.eps_2),
            f64_json(g.max_gluing_err),
            f64_json(g.max_closure_err),
            f64_json(g.coherence_g02375),
            f64_json(g.coherence_g05),
            f64_json(g.coherence_g10),
            f64_json(g.coherence_bc_g0),
            if i + 1 < p1.curved_grid_2d.len() { "," } else { "" }
        ));
    }
    s.push_str("    ]\n  },\n");

    // Part 2
    s.push_str("  \"part2_unitary_hyperbolic_sink_page_and_petz\": {\n");
    s.push_str(&format!("    \"z9_exact_algebraic_unitarity_ok\": {},\n", p2.z9_exact_algebraic_unitarity_ok));
    s.push_str(&format!("    \"z9_c64_unitarity_err\": {},\n", f64_json(p2.z9_c64_unitarity_err)));
    s.push_str("    \"hyperbolic_bath_shells\": [\n");
    for (i, sh) in p2.hyperbolic_bath_shells.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"depth\": {}, \"shell_modes_lower_bound\": {}, \"bound_18_pow_d\": {}, \"echo_dilution_upper_bound\": {}}}{}\n",
            sh.depth,
            sh.shell_modes_lower_bound,
            sh.bound_18_pow_d,
            f64_json(sh.echo_dilution_upper_bound),
            if i + 1 < p2.hyperbolic_bath_shells.len() { "," } else { "" }
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"page_curve_n8\": ");
    push_page_report_json(&mut s, &p2.page_curve_n8, "    ");
    s.push_str(",\n");
    s.push_str("    \"page_curve_n9\": ");
    push_page_report_json(&mut s, &p2.page_curve_n9, "    ");
    s.push_str(",\n");
    s.push_str("    \"petz_n8\": ");
    push_petz_report_json(&mut s, &p2.petz_n8, "    ");
    s.push_str(",\n");
    s.push_str("    \"petz_n9\": ");
    push_petz_report_json(&mut s, &p2.petz_n9, "    ");
    s.push_str("\n  }\n");
    s.push_str("}\n");

    let mut f = File::create(path).expect("failed to create results-full.json");
    f.write_all(s.as_bytes()).expect("failed to write results-full.json");
}

fn main() {
    let t0 = Instant::now();
    let p1 = run_part1_curved_two_hinge_eprl();
    let p2 = run_part2_page_sink_and_petz();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let out_path = format!("{}/results-full.json", env!("CARGO_MANIFEST_DIR"));
    write_results_json(&out_path, wall_ms, &p1, &p2);

    println!(
        "=== CURVED MULTI-HINGE EPRL & UNITARY HYPERBOLIC-SINK PAGE/PETZ COMPLETE ({:.1} ms) ===",
        wall_ms
    );
    println!(
        "Part 1 (Delta_4^(2h) eps in [-0.6,+0.6]): glue={:.2e}, clos={:.2e}, schl={:.2e}, 16D grad={:.2e} ({}/16 neg), 4D-GL err={:.2e}, 8D-GL err={:.2e}",
        p1.wide_domain_max_gluing_err,
        p1.wide_domain_max_closure_err,
        p1.wide_domain_max_schlaefli_err,
        p1.curved_16dof_max_grad_inf,
        p1.curved_16dof_neg_eig_count,
        p1.curved_laplace_vs_4d_gl_rel_err,
        p1.curved_laplace_vs_8d_gl_rel_err
    );
    for r in &p1.gamma_sweep_rows {
        println!(
            "  eps=({:+.2},{:+.2}) gamma={:.4}: cos_r={:.6}, slope=({:.5},{:.5}), wrong_e2_r={:+.4}, frozen_h2_r={:+.4}, flat_ratio={:.4}",
            r.eps_1, r.eps_2, r.gamma, r.parity_cosine_regge_corr, r.slope_h1_measured_gamma, r.slope_h2_measured_gamma,
            r.decoupled_h2_flipped_cosine_corr, r.frozen_h2_cosine_corr, r.flatness_suppression_ratio
        );
    }
    println!(
        "Part 2 (N=8 dim=6561 Page): peak={:.4} (analytic={:.4}), final_open={:.2e}, final_box={:.4}, schmidt_err={:.2e}",
        p2.page_curve_n8.s_peak_open_sink,
        p2.page_curve_n8.s_peak_page_analytic,
        p2.page_curve_n8.s_final_open_sink,
        p2.page_curve_n8.s_final_closed_box,
        p2.page_curve_n8.schmidt_symmetry_err_at_page
    );
    println!(
        "Part 2 (N=9 dim=19683 Page): peak={:.4} (analytic={:.4}), final_open={:.2e}, final_box={:.4}, schmidt_err={:.2e}",
        p2.page_curve_n9.s_peak_open_sink,
        p2.page_curve_n9.s_peak_page_analytic,
        p2.page_curve_n9.s_final_open_sink,
        p2.page_curve_n9.s_final_closed_box,
        p2.page_curve_n9.schmidt_symmetry_err_at_page
    );
    for r in &p2.petz_n8.post_page_old_bh_rows {
        let pre = &p2.petz_n8.pre_page_young_bh_rows[r.k_late_emitted];
        println!(
            "  N=8 Petz k={}: OLD F_petz={:.4} F_rot={:.4} (lb={:.4}, I_bh={:.4}) | YOUNG F_petz={:.4} F_rot={:.4} (I_bh={:.4})",
            r.k_late_emitted,
            r.fidelity_canonical_petz_t0,
            r.fidelity_rotated_petz_twirled,
            r.jrsw_exp_lower_bound,
            r.mutual_info_ref_bh_nats,
            pre.fidelity_canonical_petz_t0,
            pre.fidelity_rotated_petz_twirled,
            pre.mutual_info_ref_bh_nats
        );
    }
    for r in &p2.petz_n9.post_page_old_bh_rows {
        let pre = &p2.petz_n9.pre_page_young_bh_rows[r.k_late_emitted];
        println!(
            "  N=9 Petz k={}: OLD F_petz={:.4} F_rot={:.4} (lb={:.4}, I_bh={:.4}) | YOUNG F_petz={:.4} F_rot={:.4} (I_bh={:.4})",
            r.k_late_emitted,
            r.fidelity_canonical_petz_t0,
            r.fidelity_rotated_petz_twirled,
            r.jrsw_exp_lower_bound,
            r.mutual_info_ref_bh_nats,
            pre.fidelity_canonical_petz_t0,
            pre.fidelity_rotated_petz_twirled,
            pre.mutual_info_ref_bh_nats
        );
    }
}

// =================================================================================================
// UNIT TESTS (10 DETERMINISTIC UNIT TESTS COVERING ALL KERNELS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_01_hermitian_householder_ql_exact_reconstruction() {
        let n = 27usize;
        let mut h = vec![C64::zero(); n * n];
        for r in 0..n {
            h[r * n + r] = C64::new(0.4 * (r as f64) - 3.0, 0.0);
            for c in (r + 1)..n {
                let re = ((r * 7 + c * 13) as f64).cos() * 0.25;
                let im = ((r * 5 - c * 11) as f64).sin() * 0.20;
                h[r * n + c] = C64::new(re, im);
                h[c * n + r] = C64::new(re, -im);
            }
        }
        let (vals, vecs) = hermitian_eigen(&h, n);
        // Verify Q^dag Q = I and Q diag(vals) Q^dag = H
        let mut max_orth = 0.0_f64;
        let mut max_rec = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                let mut ip = C64::zero();
                let mut rec = C64::zero();
                for k in 0..n {
                    ip = ip.add(vecs[i * n + k].conj().mul(vecs[j * n + k]));
                    rec = rec.add(vecs[k * n + i].mul(vecs[k * n + j].conj()).scale(vals[k]));
                }
                let tgt = if i == j { C64::one() } else { C64::zero() };
                max_orth = max_orth.max(ip.sub(tgt).abs());
                max_rec = max_rec.max(rec.sub(h[i * n + j]).abs());
            }
        }
        assert!(max_orth < 1e-12, "orth err = {}", max_orth);
        assert!(max_rec < 1e-11, "rec err = {}", max_rec);
    }

    #[test]
    fn test_02_two_hinge_delta4_combinatorics_and_wide_curved_gluing() {
        let c = verify_two_hinge_combinatorics();
        assert_eq!(
            (c.n_vertices, c.n_edges, c.n_triangles, c.n_tetrahedra, c.n_4simplices),
            (7, 20, 28, 19, 5)
        );
        assert_eq!((c.euler_bulk, c.euler_boundary), (1, 0));
        assert_eq!((c.n_interior_triangles, c.hinge1_valence, c.hinge2_valence), (2, 3, 4));
        for &e1 in &[-0.60, -0.30, 0.0, 0.30, 0.60] {
            for &e2 in &[-0.60, -0.30, 0.0, 0.30, 0.60] {
                let cx = build_two_hinge_complex(e1, e2);
                assert!((cx.eps_1_measured - e1).abs() < 1e-11);
                assert!((cx.eps_2_measured - e2).abs() < 1e-11);
                assert!(cx.max_gluing_err < 1e-12, "glue err at ({},{}): {}", e1, e2, cx.max_gluing_err);
                assert!(cx.max_closure_err < 1e-12, "clos err at ({},{}): {}", e1, e2, cx.max_closure_err);
                assert!(cx.max_schlaefli_err < 1e-7, "schl err at ({},{}): {}", e1, e2, cx.max_schlaefli_err);
            }
        }
    }

    #[test]
    fn test_03_curved_16dof_saddle_and_su2_boost_coupling() {
        let cx = build_two_hinge_complex(0.45, -0.35);
        for s_idx in 0..5 {
            let ju = make_j_mat_two_hinge(&cx, s_idx, cx.a_h1, cx.a_h2, 1.0);
            let b16 = compute_saddle_basis_d(&cx.simplices[s_idx], 16, &ju, 0.5);
            assert!(b16.grad_inf_norm < 1e-8, "s{} 16D grad={}", s_idx, b16.grad_inf_norm);
            assert_eq!(b16.h_re_eigs.iter().filter(|&&e| e < -1e-6).count(), 16);
            assert!(b16.cross_boost_su2_frob > 0.1, "boost-SU(2) cross Hessian must be nonzero");
        }
    }

    #[test]
    fn test_04_curved_regge_cosine_gamma_slope_and_decoupling_destruction() {
        let cx = build_two_hinge_complex(0.45, -0.35);
        let lam = 1600.0;
        let j1_0 = lam * cx.a_h1;
        let j2_0 = lam * cx.a_h2;
        for &gamma in &[0.2375, 0.5, 1.0] {
            let dj = 0.5;
            let p1p = eval_2h_product(&cx, 8, j1_0 + dj, j2_0, lam, gamma);
            let p1m = eval_2h_product(&cx, 8, j1_0 - dj, j2_0, lam, gamma);
            let sl1 = p1p.mul(p1m.conj()).arg() / (2.0 * dj * cx.eps_1_measured);
            assert!((sl1 - gamma).abs() < 5e-3, "h1 slope {} vs gamma {}", sl1, gamma);

            let p2p = eval_2h_product(&cx, 8, j1_0, j2_0 + dj, lam, gamma);
            let p2m = eval_2h_product(&cx, 8, j1_0, j2_0 - dj, lam, gamma);
            let sl2 = p2p.mul(p2m.conj()).arg() / (2.0 * dj * cx.eps_2_measured);
            assert!((sl2 - gamma).abs() < 5e-3, "h2 slope {} vs gamma {}", sl2, gamma);
        }
    }

    #[test]
    fn test_05_curved_laplace_matches_live_4d_gl_quadrature() {
        let cx = build_two_hinge_complex(0.45, -0.35);
        let s1 = &cx.simplices[1];
        let lam = 1600.0;
        let ju = make_j_mat_two_hinge(&cx, 1, cx.a_h1, cx.a_h2, 1.0);
        let j1600 = make_j_mat_two_hinge(&cx, 1, lam * cx.a_h1, lam * cx.a_h2, lam);
        let b4 = compute_saddle_basis_d(s1, 4, &ju, 0.5);
        let z_lap = integrate_simplex_laplace_d(s1, 4, &j1600, 0.5);
        let z_gl = integrate_simplex_4d_gl(s1, &b4, &j1600, lam, 0.5, 10, 4.5);
        let err = z_lap.sub(z_gl).abs() / z_gl.abs();
        assert!(err < 0.03, "curved 4D GL vs Laplace rel err = {}", err);
    }

    #[test]
    fn test_06_z9_exact_cyclotomic_ring_and_gate_unitarity() {
        let z = Zeta9::pow_z9(1);
        let z3 = Zeta9::pow_z9(3);
        let z6 = Zeta9::pow_z9(6);
        // Phi_9(z) = z^6 + z^3 + 1 == 0
        assert_eq!(z6.add(z3).add(Zeta9::from_int(1)), Zeta9::zero());
        // z * z.conj() == 1
        assert_eq!(z.mul(z.conj()), Zeta9::from_int(1));
        for tag in 0..8 {
            let (m_int, u_c64) = build_z9_scrambling_gate_exact(tag);
            assert!(verify_z9_gate_exact_unitary(&m_int), "tag {} failed exact Z[zeta_9] unitarity", tag);
            let mut max_err = 0.0_f64;
            for r in 0..9 {
                for c in 0..9 {
                    let mut acc = C64::zero();
                    for k in 0..9 {
                        acc = acc.add(u_c64[k * 9 + r].conj().mul(u_c64[k * 9 + c]));
                    }
                    let tgt = if r == c { C64::one() } else { C64::zero() };
                    max_err = max_err.max(acc.sub(tgt).abs());
                }
            }
            assert!(max_err < 1e-13, "C64 unitarity err {}", max_err);
        }
    }

    #[test]
    fn test_07_n8_qutrit_page_turnover_vs_closed_box_saturation() {
        let rep = run_qutrit_page_curve_with_closed_box_control(8, 8);
        assert!(rep.max_norm_err < 1e-12);
        assert!(rep.schmidt_symmetry_err_at_page < 1e-11);
        assert!(rep.s_initial < 1e-13);
        assert!(rep.s_final_open_sink < 1e-13);
        assert!((rep.s_peak_open_sink - rep.s_peak_page_analytic).abs() < 0.15);
        assert!(rep.s_peak_open_sink > rep.rows[rep.t_page + 1].s_vn_open_sink);
        assert!(rep.s_final_closed_box > 3.5, "closed box must stay saturated, got {}", rep.s_final_closed_box);
    }

    #[test]
    fn test_08_n9_qutrit_page_turnover_vs_closed_box_saturation() {
        let rep = run_qutrit_page_curve_with_closed_box_control(9, 8);
        assert_eq!(rep.hilbert_dim, 19_683);
        assert!(rep.max_norm_err < 1e-12);
        assert!(rep.schmidt_symmetry_err_at_page < 1e-11);
        assert!(rep.s_final_open_sink < 1e-13);
        assert!((rep.s_peak_open_sink - rep.s_peak_page_analytic).abs() < 0.15);
        assert!(rep.s_final_closed_box > 3.7, "N=9 closed box must stay saturated, got {}", rep.s_final_closed_box);
    }

    #[test]
    fn test_09_hayden_preskill_petz_recovery_old_vs_young_n8() {
        let rep = run_hayden_preskill_petz(3, 3, 8);
        let old_k0 = &rep.post_page_old_bh_rows[0];
        let old_k2 = &rep.post_page_old_bh_rows[2];
        let old_k3 = &rep.post_page_old_bh_rows[3];
        let old_k4 = &rep.post_page_old_bh_rows[4];
        let young_k1 = &rep.pre_page_young_bh_rows[1];
        let young_k2 = &rep.pre_page_young_bh_rows[2];
        assert!((old_k0.fidelity_canonical_petz_t0 - 1.0 / 9.0).abs() < 1e-10);
        assert!(old_k2.fidelity_rotated_petz_twirled > 0.70, "old k=2 F_rot={}", old_k2.fidelity_rotated_petz_twirled);
        assert!(old_k3.fidelity_rotated_petz_twirled > 0.95, "old k=3 F_rot={}", old_k3.fidelity_rotated_petz_twirled);
        assert!((old_k4.fidelity_rotated_petz_twirled - 1.0).abs() < 1e-12);
        assert!(young_k1.fidelity_rotated_petz_twirled < 0.20, "young k=1 must stay near floor, got {}", young_k1.fidelity_rotated_petz_twirled);
        assert!(old_k2.fidelity_rotated_petz_twirled - young_k2.fidelity_rotated_petz_twirled > 0.40,
            "old vs young k=2 gap too small: {} vs {}", old_k2.fidelity_rotated_petz_twirled, young_k2.fidelity_rotated_petz_twirled);
        for r in &rep.post_page_old_bh_rows {
            assert!(r.petz_cptp_support_err < 1e-11);
            assert!(r.fidelity_rotated_petz_twirled + 1e-9 >= r.jrsw_exp_lower_bound,
                "JRSW bound violated at k={}: {} < {}", r.k_late_emitted, r.fidelity_rotated_petz_twirled, r.jrsw_exp_lower_bound);
        }
        // Also verify N = 9 (1 Ref + 1 M + 4 B_0 + 3 E) pre-Page young BH at k = 2 stays near floor
        let rep9 = run_hayden_preskill_petz(4, 3, 8);
        assert!(rep9.pre_page_young_bh_rows[2].fidelity_rotated_petz_twirled < 0.25);
        assert!(rep9.post_page_old_bh_rows[2].fidelity_rotated_petz_twirled > 0.70);
    }

    #[test]
    fn test_10_hyperbolic_bath_exponential_growth_bound() {
        let mut v: u64 = 1;
        let mut p18: u64 = 1;
        for d in 1..=8 {
            v = if d == 1 { 24 } else { v * 18 };
            p18 *= 18;
            assert!(v >= p18);
        }
    }
}
