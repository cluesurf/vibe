// Multi-Core 4D D4 vs Z4 SU(2) and SU(3) Lattice Yang-Mills Continuum Scaling Engine (Phase 9)
//
// Zero external crate dependencies (pure Rust std + std::thread).
// Deterministic SplitMix64 + Xoshiro256** PRNG seeded cleanly per (lattice, group, L, beta) job.
//
// Implements:
//   1. Exact 4D D4 even-parity orthogonal torus (N^4/2 sites, 12 links/site, 32 triangles/site,
//      8 triangles/link, 8 spatial triangles/site partitioned into 4 FCC normal classes) and
//      4D hypercubic Z4 torus (L^4 sites, 4 links/site, 6 squares/site, 6 squares/link,
//      3 spatial square orientations per time slice).
//   2. SU(2) exact unit-quaternion Kennedy-Pendleton heat-bath + microcanonical over-relaxation
//      and SU(3) exact Cabibbo-Marinari 3-subgroup heat-bath + over-relaxation + re-unitarization.
//   3. APE spatial link smearing (alpha_ape = 0.5, n_smear in {0, 4, 8}) on both D4 and Z4
//      (verified strictly gauge-invariant to < 1e-13), extracting 0++ scalar and 2++ tensor
//      quadrupole glueball correlators C(t) and effective masses m_eff(t=0->1, 1->2, 2->3).
//   4. Luscher 3-stage Runge-Kutta lattice Wilson gradient flow (verified strictly gauge-invariant
//      to < 1e-13 on both D4 and Z4), measuring <t^2 E(t)> and physical scale t_0 / a^2.
//   5. Direct D4 vs Z4 finite-size and continuum scaling (L = 6, 8 in --mode full), blocked
//      jackknife errors, Madras-Sokal tau_int, Polyakov <|P|>, APE-smeared (n_smear = 4) Creutz
//      a^2 sigma (short-distance effective proxy), inverse-variance weighted a^2 and O(a^4)
//      continuum extrapolations, exact electric-flux strong-coupling tension
//      sigma_0(beta) = -ln u_1(beta) vs Peierls thresholds ln(24) (D4) and ln(8) (Z4), bare
//      single-plaquette twist (exact Re + Im Tr U_P), and two-leg equilibrium Gauss-Legendre
//      thermodynamic integration on a verified coclosed dual 2-cycle (coboundary err == 0)
//      with forward/reverse hysteresis checks and weak-coupling deconfined control ensembles.

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::sync::Mutex;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC PRNG (SplitMix64 + Xoshiro256**)
// =================================================================================================

#[derive(Clone)]
struct Rng {
    s: [u64; 4],
}

impl Rng {
    fn from_seed(mut seed: u64) -> Self {
        let mut next_sm = || {
            seed = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = seed;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        };
        Self {
            s: [next_sm(), next_sm(), next_sm(), next_sm()],
        }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        let result = self.s[1].wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0];
        self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2];
        self.s[0] ^= self.s[3];
        self.s[2] ^= t;
        self.s[3] = self.s[3].rotate_left(45);
        result
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-15 {
            1e-15
        } else if u >= 1.0 - 1e-15 {
            1.0 - 1e-15
        } else {
            u
        }
    }
}

// =================================================================================================
// 2. EXACT SU(2) QUATERNION GROUP & LIE ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    fn identity() -> Self {
        Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    fn zero() -> Self {
        Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a0: self.a0 + o.a0,
            a1: self.a1 + o.a1,
            a2: self.a2 + o.a2,
            a3: self.a3 + o.a3,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a0: self.a0 - o.a0,
            a1: self.a1 - o.a1,
            a2: self.a2 - o.a2,
            a3: self.a3 - o.a3,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a0: self.a0 * s,
            a1: self.a1 * s,
            a2: self.a2 * s,
            a3: self.a3 * s,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 + self.a2 * o.a3 - self.a3 * o.a2,
            a2: self.a0 * o.a2 - self.a1 * o.a3 + self.a2 * o.a0 + self.a3 * o.a1,
            a3: self.a0 * o.a3 + self.a1 * o.a2 - self.a2 * o.a1 + self.a3 * o.a0,
        }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }

    #[inline]
    fn dot(self, o: Self) -> f64 {
        self.a0 * o.a0 + self.a1 * o.a1 + self.a2 * o.a2 + self.a3 * o.a3
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 {
            self.scale(1.0 / n)
        } else {
            Self::identity()
        }
    }

    /// Traceless anti-Hermitian projection P_TA(Omega) = (1/2)(Omega - Omega^dag) = (0, a1, a2, a3).
    #[inline]
    fn proj_ta(self) -> Self {
        Self {
            a0: 0.0,
            a1: self.a1,
            a2: self.a2,
            a3: self.a3,
        }
    }

    /// Exact SU(2) exponential exp(X) for X = (0, x1, x2, x3) = -i (x1 sigma1 + x2 sigma2 + x3 sigma3).
    #[inline]
    fn exp_ta(self) -> Self {
        let r2 = self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3;
        let r = r2.sqrt();
        let (c, s_over_r) = if r < 1e-6 {
            (1.0 - 0.5 * r2 + r2 * r2 / 24.0, 1.0 - r2 / 6.0 + r2 * r2 / 120.0)
        } else {
            (r.cos(), r.sin() / r)
        };
        Self {
            a0: c,
            a1: self.a1 * s_over_r,
            a2: self.a2 * s_over_r,
            a3: self.a3 * s_over_r,
        }
        .normalize()
    }

    fn random_haar(rng: &mut Rng) -> Self {
        loop {
            let x1 = 2.0 * rng.uniform_open() - 1.0;
            let x2 = 2.0 * rng.uniform_open() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 {
                continue;
            }
            let x3 = 2.0 * rng.uniform_open() - 1.0;
            let x4 = 2.0 * rng.uniform_open() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 {
                continue;
            }
            let f = ((1.0 - s1) / s2).sqrt();
            return Self {
                a0: x1,
                a1: x2,
                a2: x3 * f,
                a3: x4 * f,
            }
            .normalize();
        }
    }
}

fn sample_su2_kp(alpha: f64, rng: &mut Rng) -> Quat {
    let x0 = if alpha < 0.05 {
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w {
                break cand;
            }
        }
    } else {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
            if lam_sq > 1.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq {
                break 1.0 - 2.0 * lam_sq;
            }
        }
    };
    let r = (1.0 - x0 * x0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.uniform_open() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.uniform_open();
    Quat {
        a0: x0,
        a1: r * sin_th * phi.cos(),
        a2: r * sin_th * phi.sin(),
        a3: r * cos_th,
    }
    .normalize()
}

// =================================================================================================
// 3. EXACT SU(3) MATRIX GROUP & LIE ALGEBRA
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    const fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }

    #[inline]
    const fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

#[derive(Clone, Copy, Debug)]
struct Su3 {
    m: [[C64; 3]; 3],
}

impl Su3 {
    #[inline]
    fn identity() -> Self {
        Self {
            m: [
                [C64::one(), C64::zero(), C64::zero()],
                [C64::zero(), C64::one(), C64::zero()],
                [C64::zero(), C64::zero(), C64::one()],
            ],
        }
    }

    #[inline]
    fn zero() -> Self {
        Self {
            m: [[C64::zero(); 3]; 3],
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].add(o.m[i][j]);
            }
        }
        out
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].sub(o.m[i][j]);
            }
        }
        out
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].scale(s);
            }
        }
        out
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = C64::zero();
                for k in 0..3 {
                    acc = acc.add(self.m[i][k].mul(o.m[k][j]));
                }
                out.m[i][j] = acc;
            }
        }
        out
    }

    #[inline]
    fn dag(self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[j][i].conj();
            }
        }
        out
    }

    #[inline]
    fn frob_norm(self) -> f64 {
        let mut acc = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                acc += self.m[i][j].norm_sq();
            }
        }
        acc.sqrt()
    }

    #[inline]
    fn re_trace(self) -> f64 {
        self.m[0][0].re + self.m[1][1].re + self.m[2][2].re
    }

    #[inline]
    fn im_trace(self) -> f64 {
        self.m[0][0].im + self.m[1][1].im + self.m[2][2].im
    }

    #[inline]
    fn scale_complex(self, c: C64) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].mul(c);
            }
        }
        out
    }

    /// Exact Re Tr(self * o^dag) = sum_{i,j} Re(self_{ij} * conj(o_{ij})) without extra matmul.
    #[inline]
    fn re_trace_mul_dag(self, o: Self) -> f64 {
        let mut acc = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                acc += self.m[i][j].re * o.m[i][j].re + self.m[i][j].im * o.m[i][j].im;
            }
        }
        acc
    }

    /// Traceless anti-Hermitian projection P_TA(M) = (1/2)(M - M^dag) - (1/6) Tr(M - M^dag) I.
    #[inline]
    fn proj_ta(self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                let d = self.m[i][j].sub(self.m[j][i].conj()).scale(0.5);
                out.m[i][j] = d;
            }
        }
        let tr_im = (out.m[0][0].im + out.m[1][1].im + out.m[2][2].im) / 3.0;
        for i in 0..3 {
            out.m[i][i].re = 0.0;
            out.m[i][i].im -= tr_im;
        }
        out
    }

    /// Exact SU(3) matrix exponential exp(X) for traceless anti-Hermitian X via scaling & squaring
    /// + 12-term Taylor series + exact re-unitarization (gauge-covariant to < 1e-15).
    fn exp_ta(self) -> Self {
        let norm = self.frob_norm();
        let mut k = 0u32;
        let mut s = 1.0;
        while norm * s > 0.25 && k < 20 {
            s *= 0.5;
            k += 1;
        }
        let x = self.scale(s);
        let mut sum = Self::identity();
        let mut term = Self::identity();
        for n in 1..=12 {
            term = term.mul(x).scale(1.0 / (n as f64));
            sum = sum.add(term);
        }
        for _ in 0..k {
            sum = sum.mul(sum);
        }
        sum.reunitarize()
    }

    fn reunitarize(mut self) -> Self {
        let n0 = (self.m[0][0].norm_sq() + self.m[0][1].norm_sq() + self.m[0][2].norm_sq()).sqrt();
        if n0 < 1e-15 {
            return Self::identity();
        }
        let inv0 = 1.0 / n0;
        for j in 0..3 {
            self.m[0][j] = self.m[0][j].scale(inv0);
        }
        let dot01 = self.m[0][0]
            .conj()
            .mul(self.m[1][0])
            .add(self.m[0][1].conj().mul(self.m[1][1]))
            .add(self.m[0][2].conj().mul(self.m[1][2]));
        for j in 0..3 {
            self.m[1][j] = self.m[1][j].sub(dot01.mul(self.m[0][j]));
        }
        let n1 = (self.m[1][0].norm_sq() + self.m[1][1].norm_sq() + self.m[1][2].norm_sq()).sqrt();
        if n1 < 1e-15 {
            return Self::identity();
        }
        let inv1 = 1.0 / n1;
        for j in 0..3 {
            self.m[1][j] = self.m[1][j].scale(inv1);
        }
        let u = self.m[0];
        let v = self.m[1];
        self.m[2][0] = u[1].mul(v[2]).sub(u[2].mul(v[1])).conj();
        self.m[2][1] = u[2].mul(v[0]).sub(u[0].mul(v[2])).conj();
        self.m[2][2] = u[0].mul(v[1]).sub(u[1].mul(v[0])).conj();
        self
    }

    #[inline]
    fn left_mul_su2(&mut self, p: usize, q: usize, r: Quat) {
        let r00 = C64::new(r.a0, -r.a3);
        let r01 = C64::new(-r.a2, -r.a1);
        let r10 = C64::new(r.a2, -r.a1);
        let r11 = C64::new(r.a0, r.a3);
        for j in 0..3 {
            let up = self.m[p][j];
            let uq = self.m[q][j];
            self.m[p][j] = r00.mul(up).add(r01.mul(uq));
            self.m[q][j] = r10.mul(up).add(r11.mul(uq));
        }
    }

    #[inline]
    fn cm_project_pq(m: &Self, p: usize, q: usize) -> Quat {
        let mpp = m.m[p][p];
        let mpq = m.m[p][q];
        let mqp = m.m[q][p];
        let mqq = m.m[q][q];
        Quat {
            a0: 0.5 * (mpp.re + mqq.re),
            a1: 0.5 * (mpq.im + mqp.im),
            a2: 0.5 * (mpq.re - mqp.re),
            a3: 0.5 * (mpp.im - mqq.im),
        }
    }

    fn random_su3_subgroups(rng: &mut Rng) -> Self {
        let mut u = Self::identity();
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let r = Quat::random_haar(rng);
            u.left_mul_su2(p, q, r);
        }
        u.reunitarize()
    }

    /// Exact 3x3 complex determinant.
    fn det(self) -> C64 {
        let m = self.m;
        let t0 = m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1])));
        let t1 = m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])));
        let t2 = m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0])));
        t0.sub(t1).add(t2)
    }

    /// Strictly gauge-covariant SU(3) projection maximizing Re Tr(U * A^dag) to machine precision (< 1e-14).
    /// Starts from gauge-covariant Newton-Schulz polar decomposition U(3) -> det=+1 phase -> incremental Cabibbo-Marinari polish.
    fn project_su3(target: Self) -> Self {
        let mut nf_sq = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                nf_sq += target.m[i][j].norm_sq();
            }
        }
        if nf_sq < 1e-28 {
            return Self::identity();
        }
        // Scale by 1 / max_sv_bound <= 1 / sqrt(nf_sq) -> use strictly gauge-invariant 1 / sqrt(nf_sq)
        // for unconditional Newton-Schulz convergence (all singular values in (0, 1]).
        let mut u = target.scale(1.0 / nf_sq.sqrt());
        let id3 = Self::identity().scale(3.0);
        for _ in 0..16 {
            let ud_u = u.dag().mul(u);
            let next = u.mul(id3.sub(ud_u)).scale(0.5);
            let delta = next.sub(u).frob_norm();
            u = next;
            if delta < 1e-15 {
                break;
            }
        }
        // Gauge-invariant det(U) = exp(i phi) -> pick Z_3 root maximizing Re Tr(e^{-i theta} U A^dag)
        let d = u.det();
        let phi = d.im.atan2(d.re);
        let a_dag = target.dag();
        let ua = u.mul(a_dag);
        let tr_re = ua.m[0][0].re + ua.m[1][1].re + ua.m[2][2].re;
        let tr_im = ua.m[0][0].im + ua.m[1][1].im + ua.m[2][2].im;
        let mut best_th = -phi / 3.0;
        let mut best_val = f64::NEG_INFINITY;
        for k in 0..3 {
            let th = -(phi + 2.0 * PI * (k as f64)) / 3.0;
            let val = th.cos() * tr_re - th.sin() * tr_im;
            if val > best_val {
                best_val = val;
                best_th = th;
            }
        }
        let ph = C64::new(best_th.cos(), best_th.sin());
        u = u.scale_complex(ph);
        // Incremental Cabibbo-Marinari SU(3) polish maintaining M = U * A^dag via left_mul_su2
        let mut m = u.mul(a_dag);
        for iter in 0..48 {
            let mut max_step = 0.0f64;
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let w = Self::cm_project_pq(&m, p, q);
                let k = w.norm_sq().sqrt();
                if k > 1e-14 {
                    let r = w.scale(1.0 / k);
                    let step = (1.0 - r.a0).abs() + r.a1.abs() + r.a2.abs() + r.a3.abs();
                    if step > max_step {
                        max_step = step;
                    }
                    u.left_mul_su2(p, q, r);
                    m.left_mul_su2(p, q, r);
                }
            }
            if iter % 4 == 3 || max_step < 1e-13 {
                u = u.reunitarize();
                if max_step < 1e-13 {
                    break;
                }
                m = u.mul(a_dag);
            }
        }
        u
    }
}

// =================================================================================================
// 4. GENERIC GAUGE GROUP TRAIT (SU(2) & SU(3))
// =================================================================================================

trait GaugeGroup: Copy + Clone + Send + Sync {
    const NC: usize;
    /// Luscher Wilson-flow reference target t_0^2 <E(t_0)> (0.15 for SU(2), 0.30 for SU(3)).
    const FLOW_TARGET: f64;
    fn name() -> &'static str;
    fn identity() -> Self;
    fn zero() -> Self;
    fn add(self, o: Self) -> Self;
    fn scale(self, s: f64) -> Self;
    fn mul(self, o: Self) -> Self;
    fn dag(self) -> Self;
    fn norm_re_trace(self) -> f64;
    fn norm_trace_im(self) -> f64;
    fn norm_trace_complex(self) -> (f64, f64);
    /// Normalized (1/N_c) Re Tr(self * o^dag).
    fn re_trace_mul_dag(self, o: Self) -> f64;
    /// Multiply matrix/group element by complex center-interpolation coefficient c = re + i * im.
    fn mul_center_coeff(self, re: f64, im: f64) -> Self;
    /// Two-leg thermodynamic integration sheet coupling coefficient at s in [0, 1]:
    ///   - untwisted leg (twisted == false): (s, 0.0)
    ///   - twisted leg   (twisted == true) : s * exp(i * sign * 2 pi / N_c)
    fn center_twist_leg_coeff(s: f64, twisted: bool, sign: i8) -> (f64, f64);
    /// Exact action shifts (Delta S_P(z^{sign}), Delta S_P((z^*)^{sign})) including exact SU(3) Im Tr U_P.
    fn center_twist_delta_s(self, beta: f64, sign: i8) -> (f64, f64);
    /// Exact single-plaquette fundamental character-expansion coefficient u_1(beta).
    fn strong_coupling_u1(beta: f64) -> f64;
    fn random_hot(rng: &mut Rng) -> Self;
    fn project_group(self) -> Self;
    fn proj_ta(self) -> Self;
    fn exp_ta(self) -> Self;
    fn diff_norm(self, o: Self) -> f64;
    fn heatbath_update(self, staple_sum: Self, beta: f64, rng: &mut Rng) -> Self;
    fn overrelax_update(self, staple_sum: Self) -> Self;
}

impl GaugeGroup for Quat {
    const NC: usize = 2;
    const FLOW_TARGET: f64 = 0.15;
    fn name() -> &'static str { "SU(2)" }
    #[inline] fn identity() -> Self { Quat::identity() }
    #[inline] fn zero() -> Self { Quat::zero() }
    #[inline] fn add(self, o: Self) -> Self { Quat::add(self, o) }
    #[inline] fn scale(self, s: f64) -> Self { Quat::scale(self, s) }
    #[inline] fn mul(self, o: Self) -> Self { Quat::mul(self, o) }
    #[inline] fn dag(self) -> Self { Quat::dag(self) }
    #[inline] fn norm_re_trace(self) -> f64 { self.a0 }
    #[inline] fn norm_trace_im(self) -> f64 { 0.0 }
    #[inline] fn norm_trace_complex(self) -> (f64, f64) { (self.a0, 0.0) }
    #[inline] fn re_trace_mul_dag(self, o: Self) -> f64 { self.dot(o) }
    #[inline] fn mul_center_coeff(self, re: f64, _im: f64) -> Self { self.scale(re) }
    #[inline]
    fn center_twist_leg_coeff(s: f64, twisted: bool, _sign: i8) -> (f64, f64) {
        if twisted { (-s, 0.0) } else { (s, 0.0) }
    }
    #[inline]
    fn center_twist_delta_s(self, beta: f64, _sign: i8) -> (f64, f64) {
        let ds = 2.0 * beta * self.a0;
        (ds, ds)
    }
    fn strong_coupling_u1(beta: f64) -> f64 {
        // Exact SU(2) character coefficient u_1(beta) = I_2(beta) / I_1(beta)
        let n = 256usize;
        let mut num = 0.0;
        let mut den = 0.0;
        for k in 0..n {
            let th = ((k as f64) + 0.5) * PI / (n as f64);
            let s = th.sin();
            let c = th.cos();
            let w = s * s * (beta * (c - 1.0)).exp();
            num += c * w;
            den += w;
        }
        num / den
    }
    fn random_hot(rng: &mut Rng) -> Self { Quat::random_haar(rng) }
    #[inline] fn project_group(self) -> Self { self.normalize() }
    #[inline] fn proj_ta(self) -> Self { Quat::proj_ta(self) }
    #[inline] fn exp_ta(self) -> Self { Quat::exp_ta(self) }
    #[inline] fn diff_norm(self, o: Self) -> f64 { self.sub(o).norm_sq().sqrt() }

    #[inline]
    fn heatbath_update(self, staple_sum: Self, beta: f64, rng: &mut Rng) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return Quat::random_haar(rng);
        }
        let w = staple_sum.dag().scale(1.0 / k);
        let x = sample_su2_kp(beta * k, rng);
        x.mul(w).normalize()
    }

    #[inline]
    fn overrelax_update(self, staple_sum: Self) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return self;
        }
        let w = staple_sum.dag().scale(1.0 / k);
        let uw = self.dot(w);
        Quat {
            a0: 2.0 * uw * w.a0 - self.a0,
            a1: 2.0 * uw * w.a1 - self.a1,
            a2: 2.0 * uw * w.a2 - self.a2,
            a3: 2.0 * uw * w.a3 - self.a3,
        }
        .normalize()
    }
}

impl GaugeGroup for Su3 {
    const NC: usize = 3;
    const FLOW_TARGET: f64 = 0.30;
    fn name() -> &'static str { "SU(3)" }
    #[inline] fn identity() -> Self { Su3::identity() }
    #[inline] fn zero() -> Self { Su3::zero() }
    #[inline] fn add(self, o: Self) -> Self { Su3::add(self, o) }
    #[inline] fn scale(self, s: f64) -> Self { Su3::scale(self, s) }
    #[inline] fn mul(self, o: Self) -> Self { Su3::mul(self, o) }
    #[inline] fn dag(self) -> Self { Su3::dag(self) }
    #[inline] fn norm_re_trace(self) -> f64 { self.re_trace() / 3.0 }
    #[inline] fn norm_trace_im(self) -> f64 { self.im_trace() / 3.0 }
    #[inline]
    fn norm_trace_complex(self) -> (f64, f64) {
        (self.re_trace() / 3.0, self.im_trace() / 3.0)
    }
    #[inline]
    fn re_trace_mul_dag(self, o: Self) -> f64 {
        Su3::re_trace_mul_dag(self, o) / 3.0
    }
    #[inline]
    fn mul_center_coeff(self, re: f64, im: f64) -> Self {
        self.scale_complex(C64::new(re, im))
    }
    #[inline]
    fn center_twist_leg_coeff(s: f64, twisted: bool, sign: i8) -> (f64, f64) {
        if twisted {
            let half_sqrt3 = 0.866_025_403_784_438_6;
            (-0.5 * s, (sign as f64) * half_sqrt3 * s)
        } else {
            (s, 0.0)
        }
    }
    #[inline]
    fn center_twist_delta_s(self, beta: f64, sign: i8) -> (f64, f64) {
        // Exact SU(3) center twist:
        // Delta S_P(z)   = (beta/3) * (1.5 * Re Tr U_P + (sqrt(3)/2) * sign * Im Tr U_P)
        // Delta S_P(z^*) = (beta/3) * (1.5 * Re Tr U_P - (sqrt(3)/2) * sign * Im Tr U_P)
        let half_sqrt3 = 0.866_025_403_784_438_6;
        let c_re = 1.5 * beta * self.norm_re_trace();
        let c_im = half_sqrt3 * beta * (sign as f64) * self.norm_trace_im();
        (c_re + c_im, c_re - c_im)
    }
    fn strong_coupling_u1(beta: f64) -> f64 {
        // Exact SU(3) character coefficient u_1(beta) = (1/3) <Re Tr U>_{1-plaq} via Weyl maximal torus
        let n = 48usize;
        let mut num = 0.0;
        let mut den = 0.0;
        let step = 2.0 * PI / (n as f64);
        for i in 0..n {
            let p1 = -PI + (i as f64) * step;
            for j in 0..n {
                let p2 = -PI + (j as f64) * step;
                let s1 = (0.5 * (p1 - p2)).sin();
                let s2 = (0.5 * (2.0 * p1 + p2)).sin();
                let s3 = (0.5 * (p1 + 2.0 * p2)).sin();
                let jac = (s1 * s2 * s3) * (s1 * s2 * s3);
                let tr = (p1.cos() + p2.cos() + (p1 + p2).cos()) / 3.0;
                let w = jac * (beta * (tr - 1.0)).exp();
                num += tr * w;
                den += w;
            }
        }
        num / den
    }
    fn random_hot(rng: &mut Rng) -> Self { Su3::random_su3_subgroups(rng) }
    #[inline] fn project_group(self) -> Self { Su3::project_su3(self) }
    #[inline] fn proj_ta(self) -> Self { Su3::proj_ta(self) }
    #[inline] fn exp_ta(self) -> Self { Su3::exp_ta(self) }
    #[inline] fn diff_norm(self, o: Self) -> f64 { self.sub(o).frob_norm() }

    #[inline]
    fn heatbath_update(mut self, staple_sum: Self, beta: f64, rng: &mut Rng) -> Self {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let m = self.mul(staple_sum);
            let w_raw = Su3::cm_project_pq(&m, p, q);
            let k = w_raw.norm_sq().sqrt();
            let r = if k < 1e-13 {
                Quat::random_haar(rng)
            } else {
                let w = w_raw.scale(1.0 / k);
                let x = sample_su2_kp((2.0 * beta / 3.0) * k, rng);
                x.mul(w).normalize()
            };
            self.left_mul_su2(p, q, r);
        }
        self.reunitarize()
    }

    #[inline]
    fn overrelax_update(mut self, staple_sum: Self) -> Self {
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let m = self.mul(staple_sum);
            let w_raw = Su3::cm_project_pq(&m, p, q);
            let k = w_raw.norm_sq().sqrt();
            if k > 1e-13 {
                let w = w_raw.scale(1.0 / k);
                let r = Quat {
                    a0: 2.0 * w.a0 * w.a0 - 1.0,
                    a1: 2.0 * w.a0 * w.a1,
                    a2: 2.0 * w.a0 * w.a2,
                    a3: 2.0 * w.a0 * w.a3,
                }
                .normalize();
                self.left_mul_su2(p, q, r);
            }
        }
        self.reunitarize()
    }
}

// =================================================================================================
// 4B. TWO-LEG EQUILIBRIUM GAUSS-LEGENDRE THERMODYNAMIC INTEGRATION (COCLOSED DUAL 2-CYCLE)
// =================================================================================================

/// Exact K-point Gauss-Legendre quadrature nodes and weights on [0, 1] via Newton-Raphson on P_K(x).
fn gauss_legendre_01(k: usize) -> (Vec<f64>, Vec<f64>) {
    let mut nodes = vec![0.0; k];
    let mut weights = vec![0.0; k];
    let m = (k + 1) / 2;
    let kf = k as f64;
    for i in 0..m {
        let mut x = (PI * ((i as f64) + 0.75) / (kf + 0.5)).cos();
        let mut dp = 0.0;
        for _ in 0..32 {
            let mut p0 = 1.0;
            let mut p1 = x;
            for n in 2..=k {
                let nf = n as f64;
                let p2 = ((2.0 * nf - 1.0) * x * p1 - (nf - 1.0) * p0) / nf;
                p0 = p1;
                p1 = p2;
            }
            dp = kf * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-15 {
                break;
            }
        }
        let w = 2.0 / ((1.0 - x * x) * dp * dp);
        nodes[i] = 0.5 * (1.0 - x);
        nodes[k - 1 - i] = 0.5 * (1.0 + x);
        weights[i] = 0.5 * w;
        weights[k - 1 - i] = 0.5 * w;
    }
    (nodes, weights)
}

#[derive(Clone, Copy)]
struct VortexTiResult {
    total_fv: f64,
    total_fv_err: f64,
    fv_per_area: f64,
    fv_per_area_err: f64,
    fv_fwd: f64,
    fv_fwd_err: f64,
    fv_rev: f64,
    fv_rev_err: f64,
    hysteresis: f64,
    hysteresis_z: f64,
}

/// Autocorrelation-aware binned sample mean and variance of the mean across contiguous blocks.
fn binned_mean_var(xs: &[f64], n_bins: usize) -> (f64, f64) {
    let n = xs.len();
    if n == 0 {
        return (0.0, 0.0);
    }
    let nb = n_bins.min(n).max(2);
    let bs = (n / nb).max(1);
    let mut bmeans = Vec::with_capacity(nb);
    for b in 0..nb {
        let s: f64 = xs[(b * bs)..((b + 1) * bs)].iter().sum();
        bmeans.push(s / (bs as f64));
    }
    let mean = bmeans.iter().sum::<f64>() / (nb as f64);
    let sum_sq: f64 = bmeans.iter().map(|&v| (v - mean) * (v - mean)).sum();
    let var_mean = sum_sq / ((nb * (nb - 1)) as f64);
    (mean, var_mean)
}

/// Exact two-leg equilibrium Gauss-Legendre Thermodynamic Integration on a verified coclosed
/// dual 2-cycle Sigma:
///   F_v = -ln(Z_twisted / Z_untwisted)
///       = beta * int_0^1 [ <sum_{p in Sigma} norm_re_trace(U_p)>_{0, s}
///                        - <sum_{p in Sigma} norm_re_trace(z^{sign_p} U_p)>_{z, s} ] ds
/// Both legs share the exact cut endpoint Z_0(0) == Z_z(0) identically, and every quadrature
/// node uses genuine global heatbath + 2 over-relaxation sweeps in both forward (0 -> 1) and
/// reverse (1 -> 0) directions to quantify and bound hysteresis directly.
fn run_two_leg_vortex_ti<G, FSweep, FTrace>(
    start_links: &[G],
    area: f64,
    beta: f64,
    is_smoke: bool,
    rng: &mut Rng,
    mut update_sweep: FSweep,
    mut sheet_trace: FTrace,
) -> VortexTiResult
where
    G: GaugeGroup,
    FSweep: FnMut(&mut [G], f64, f64, f64, &mut Rng),
    FTrace: FnMut(&[G], f64, f64) -> f64,
{
    let (k_nodes, n_cut_therm, n_therm, n_meas, n_bins) = if is_smoke {
        (4usize, 6usize, 8usize, 24usize, 4usize)
    } else if G::NC == 2 {
        (8usize, 10usize, 20usize, 72usize, 6usize)
    } else {
        (6usize, 10usize, 18usize, 48usize, 6usize)
    };

    let (nodes, weights) = gauss_legendre_01(k_nodes);

    let mut eval_leg = |twisted: bool| -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
        let (u_re, u_im_unit) = G::center_twist_leg_coeff(1.0, twisted, 1);
        let mut links = start_links.to_vec();
        // Cut the coclosed sheet cleanly at s = 0
        for _ in 0..n_cut_therm {
            update_sweep(&mut links, beta, 0.0, 0.0, rng);
        }

        let mut fwd_mean = vec![0.0; k_nodes];
        let mut fwd_var = vec![0.0; k_nodes];
        let mut samples = Vec::with_capacity(n_meas);

        // Forward pass: s_0 < s_1 < ... < s_{K-1}
        for k in 0..k_nodes {
            let (c_re, c_im_unit) = G::center_twist_leg_coeff(nodes[k], twisted, 1);
            for _ in 0..n_therm {
                update_sweep(&mut links, beta, c_re, c_im_unit, rng);
            }
            samples.clear();
            for _ in 0..n_meas {
                update_sweep(&mut links, beta, c_re, c_im_unit, rng);
                samples.push(sheet_trace(&links, u_re, u_im_unit));
            }
            let (m, v) = binned_mean_var(&samples, n_bins);
            fwd_mean[k] = m;
            fwd_var[k] = v;
        }

        // Equilibrate at s = 1.0 before reversing direction
        let (top_re, top_im_unit) = G::center_twist_leg_coeff(1.0, twisted, 1);
        for _ in 0..n_therm {
            update_sweep(&mut links, beta, top_re, top_im_unit, rng);
        }

        let mut rev_mean = vec![0.0; k_nodes];
        let mut rev_var = vec![0.0; k_nodes];

        // Reverse pass: s_{K-1} > ... > s_0
        for k in (0..k_nodes).rev() {
            let (c_re, c_im_unit) = G::center_twist_leg_coeff(nodes[k], twisted, 1);
            for _ in 0..n_therm {
                update_sweep(&mut links, beta, c_re, c_im_unit, rng);
            }
            samples.clear();
            for _ in 0..n_meas {
                update_sweep(&mut links, beta, c_re, c_im_unit, rng);
                samples.push(sheet_trace(&links, u_re, u_im_unit));
            }
            let (m, v) = binned_mean_var(&samples, n_bins);
            rev_mean[k] = m;
            rev_var[k] = v;
        }

        (fwd_mean, fwd_var, rev_mean, rev_var)
    };

    let (m0_fwd, v0_fwd, m0_rev, v0_rev) = eval_leg(false);
    let (m1_fwd, v1_fwd, m1_rev, v1_rev) = eval_leg(true);

    let mut fv_fwd = 0.0;
    let mut fv_fwd_var = 0.0;
    let mut fv_rev = 0.0;
    let mut fv_rev_var = 0.0;
    for k in 0..k_nodes {
        let bw = beta * weights[k];
        fv_fwd += bw * (m0_fwd[k] - m1_fwd[k]);
        fv_fwd_var += bw * bw * (v0_fwd[k] + v1_fwd[k]);
        fv_rev += bw * (m0_rev[k] - m1_rev[k]);
        fv_rev_var += bw * bw * (v0_rev[k] + v1_rev[k]);
    }
    let fv_fwd_err = fv_fwd_var.sqrt();
    let fv_rev_err = fv_rev_var.sqrt();
    let total_fv = 0.5 * (fv_fwd + fv_rev);
    let diff_err = (fv_fwd_var + fv_rev_var).sqrt();
    let stat_err = 0.5 * diff_err;
    let hysteresis = (fv_fwd - fv_rev).abs();
    let hysteresis_z = if diff_err > 1e-15 {
        hysteresis / diff_err
    } else {
        0.0
    };
    let total_fv_err = stat_err.hypot(0.5 * (hysteresis - diff_err).max(0.0));

    VortexTiResult {
        total_fv,
        total_fv_err,
        fv_per_area: total_fv / area,
        fv_per_area_err: total_fv_err / area,
        fv_fwd,
        fv_fwd_err,
        fv_rev,
        fv_rev_err,
        hysteresis,
        hysteresis_z,
    }
}

// =================================================================================================
// 5. 4D D4 LATTICE GEOMETRY
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

struct D4Lattice {
    n: usize,
    vol: usize,
    coords: Vec<[usize; 4]>,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    /// Spatial triangles grouped by (time_slice, fcc_normal_class in 0..4) for 0++ and 2++ T2 channels
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
    /// Exact coclosed dual 2-cycle omega = w_0 cup w_1: (s, dir1, dir2, dir3, sign) with d(omega) == 0
    vortex_stack: Vec<(usize, usize, usize, usize, i8)>,
    /// Precomputed orientation map (s * 12 + d)[k] -> 0 (bulk) or +/-1 (sheet relative orientation)
    staple_vortex_orient: Vec<[i8; 8]>,
    /// Spatial-temporal 60-degree rhombus planes (da in 6..12 spatial, db in 0..6 temporal, dot == 1)
    st_rhombus_planes: Vec<(usize, usize)>,
}

fn sort3_with_parity(a: usize, b: usize, c: usize) -> ((usize, usize, usize), i8) {
    let mut v = [a, b, c];
    let mut sgn: i8 = 1;
    if v[0] > v[1] {
        v.swap(0, 1);
        sgn = -sgn;
    }
    if v[1] > v[2] {
        v.swap(1, 2);
        sgn = -sgn;
    }
    if v[0] > v[1] {
        v.swap(0, 1);
        sgn = -sgn;
    }
    ((v[0], v[1], v[2]), sgn)
}

impl D4Lattice {
    fn new(n: usize) -> Self {
        assert!(n >= 4 && n % 2 == 0, "D4 torus requires even N >= 4");
        let vol = (n * n * n * n) / 2;
        let half_n = n / 2;

        let site_idx = |c: [usize; 4]| -> usize {
            debug_assert!((c[0] + c[1] + c[2] + c[3]) % 2 == 0);
            (((c[0] * n + c[1]) * n + c[2]) * n + c[3]) / 2
        };

        let mut coords = vec![[0usize; 4]; vol];
        for s in 0..vol {
            let q3 = s % half_n;
            let t = s / half_n;
            let x2 = t % n;
            let t = t / n;
            let x1 = t % n;
            let x0 = t / n;
            let x3 = 2 * q3 + ((x0 + x1 + x2) % 2);
            coords[s] = [x0, x1, x2, x3];
            debug_assert_eq!(site_idx(coords[s]), s);
        }

        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let mut nc = [0usize; 4];
                for mu in 0..4 {
                    nc[mu] = ((c[mu] as i32 + r[mu]).rem_euclid(n as i32)) as usize;
                }
                shift[s * 24 + d] = site_idx(nc);
            }
        }

        let find_root = |v: [i32; 4]| -> usize {
            D4_ROOTS
                .iter()
                .position(|&r| r == v)
                .expect("Difference of dot-1 D4 roots must be a D4 root")
        };

        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let r1 = D4_ROOTS[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_root(diff);
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }

        let mut spatial_staples = [[(0usize, 0usize); 4]; 6];
        for idx in 0..6 {
            let d = 6 + idx;
            let mut found = Vec::new();
            for &(dir3, dir2) in &staples[d] {
                if D4_ROOTS[dir2][0] == 0 && D4_ROOTS[dir3][0] == 0 {
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 4);
            for (k, &pair) in found.iter().enumerate() {
                spatial_staples[idx][k] = pair;
            }
        }

        let mut unordered_pairs = Vec::new();
        for dir1 in 0..24 {
            for dir2 in (dir1 + 1)..24 {
                let r1 = D4_ROOTS[dir1];
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_root(diff);
                    unordered_pairs.push((dir1, dir2, dir3));
                }
            }
        }
        assert_eq!(unordered_pairs.len(), 96);

        let fcc_normal_class = |dir1: usize, dir2: usize| -> usize {
            let a = D4_ROOTS[dir1];
            let b = D4_ROOTS[dir2];
            let mut n1 = a[2] * b[3] - a[3] * b[2];
            let mut n2 = a[3] * b[1] - a[1] * b[3];
            let mut n3 = a[1] * b[2] - a[2] * b[1];
            if n1 < 0 {
                n1 = -n1;
                n2 = -n2;
                n3 = -n3;
            }
            assert!(n1 > 0 && n2 != 0 && n3 != 0);
            match (n2 > 0, n3 > 0) {
                (true, true) => 0,   // (+1, +1, +1)
                (false, false) => 1, // (+1, -1, -1)
                (false, true) => 2,  // (+1, -1, +1)
                (true, false) => 3,  // (+1, +1, -1)
            }
        };

        // Exact winding 1-cocycle w_mu(u -> v) in {-1, 0, +1} on the periodic D4 torus
        let n_i32 = n as i32;
        let half_i32 = (n / 2) as i32;
        let winding_1cocycle = |mu: usize, u: usize, v: usize| -> i8 {
            let cu = coords[u][mu] as i32;
            let cv = coords[v][mu] as i32;
            let mut dr = cv - cu;
            if dr > half_i32 {
                dr -= n_i32;
            } else if dr < -half_i32 {
                dr += n_i32;
            }
            let lifted = cu + dr;
            if lifted >= n_i32 {
                1
            } else if lifted < 0 {
                -1
            } else {
                0
            }
        };

        // Exact Alexander-Whitney cup product omega = w_0 cup w_1 on ordered triangle (v0 < v1 < v2)
        let omega_ordered = |v0: usize, v1: usize, v2: usize| -> i8 {
            debug_assert!(v0 < v1 && v1 < v2);
            winding_1cocycle(0, v0, v1) * winding_1cocycle(1, v1, v2)
        };

        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]> =
            (0..n).map(|_| [Vec::new(), Vec::new(), Vec::new(), Vec::new()]).collect();
        let mut raw_vortex: Vec<((usize, usize), (usize, usize, usize, usize, i8), (usize, usize, usize))> =
            Vec::with_capacity(4 * n * n);

        for s in 0..vol {
            let t_slice = coords[s][0];
            for &(dir1, dir2, dir3) in &unordered_pairs {
                let s1 = shift[s * 24 + dir1];
                let s2 = shift[s * 24 + dir2];
                if s < s1 && s < s2 {
                    let tri = (s, dir1, dir2, dir3);
                    triangles.push(tri);
                    if D4_ROOTS[dir1][0] == 0 && D4_ROOTS[dir2][0] == 0 {
                        let cls = fcc_normal_class(dir1, dir2);
                        spatial_tris_by_t_class[t_slice][cls].push(tri);
                    }
                    let ((v0, v1, v2), perm_sign) = sort3_with_parity(s, s1, s2);
                    let w = omega_ordered(v0, v1, v2);
                    if w != 0 {
                        let loop_sign = perm_sign * w;
                        let key23 = (coords[s][2], coords[s][3]);
                        raw_vortex.push((key23, (s, dir1, dir2, dir3, loop_sign), (v0, v1, v2)));
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);
        for t in 0..n {
            for cls in 0..4 {
                assert_eq!(
                    spatial_tris_by_t_class[t][cls].len(),
                    n * n * n,
                    "Each D4 time slice must have exactly N^3 spatial triangles per FCC normal class"
                );
            }
        }

        // Order the coclosed dual 2-cycle deterministically by (x2, x3) and sorted vertices
        raw_vortex.sort_by_key(|item| (item.0, item.2));
        assert_eq!(raw_vortex.len(), 4 * n * n);

        let mut vortex_stack = Vec::with_capacity(raw_vortex.len());
        let mut tri_key_to_omega: HashMap<(usize, usize, usize), i8> =
            HashMap::with_capacity(raw_vortex.len() * 2);
        for &(_, tri_entry, sorted_key) in &raw_vortex {
            vortex_stack.push(tri_entry);
            let w_canon = omega_ordered(sorted_key.0, sorted_key.1, sorted_key.2);
            tri_key_to_omega.insert(sorted_key, w_canon);
        }

        // Precompute sheet-scaled staple orientation map for every link (s, d) and all 8 staples
        let mut staple_vortex_orient = vec![[0i8; 8]; vol * 12];
        for s in 0..vol {
            for d in 0..12 {
                let s1 = shift[s * 24 + d];
                for k in 0..8 {
                    let (_dir3, dir2) = staples[d][k];
                    let s2 = shift[s * 24 + dir2];
                    let (sorted_key, perm_sign) = sort3_with_parity(s, s1, s2);
                    if let Some(&w_canon) = tri_key_to_omega.get(&sorted_key) {
                        staple_vortex_orient[s * 12 + d][k] = perm_sign * w_canon;
                    }
                }
            }
        }

        // Exact spatial-temporal 60-degree rhombus planes (da in 6..12 spatial, db in 0..6 temporal, dot == 1)
        let mut st_rhombus_planes = Vec::new();
        for da in 6..12 {
            let ra = D4_ROOTS[da];
            for db in 0..6 {
                let rb = D4_ROOTS[db];
                let dot = ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3];
                if dot == 1 {
                    st_rhombus_planes.push((da, db));
                }
            }
        }
        assert_eq!(st_rhombus_planes.len(), 12);

        Self {
            n,
            vol,
            coords,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
            vortex_stack,
            staple_vortex_orient,
            st_rhombus_planes,
        }
    }

    #[inline]
    fn site_idx(&self, c: [usize; 4]) -> usize {
        (((c[0] * self.n + c[1]) * self.n + c[2]) * self.n + c[3]) / 2
    }

    #[inline]
    fn diff_root(&self, u: usize, v: usize) -> [i32; 4] {
        let n_i32 = self.n as i32;
        let half_i32 = (self.n / 2) as i32;
        let mut r = [0i32; 4];
        for mu in 0..4 {
            let mut d = self.coords[v][mu] as i32 - self.coords[u][mu] as i32;
            if d > half_i32 {
                d -= n_i32;
            } else if d < -half_i32 {
                d += n_i32;
            }
            r[mu] = d;
        }
        r
    }

    #[inline]
    fn is_d4_root_vec(v: [i32; 4]) -> bool {
        let s = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3];
        s == 2 && v[0].abs() <= 1 && v[1].abs() <= 1 && v[2].abs() <= 1 && v[3].abs() <= 1
    }

    #[inline]
    fn eval_omega_signed(&self, a: usize, b: usize, c: usize) -> i32 {
        let ((v0, v1, v2), perm_sign) = sort3_with_parity(a, b, c);
        let n_i32 = self.n as i32;
        let w = |mu: usize, u: usize, v: usize| -> i32 {
            let r = self.diff_root(u, v);
            let lifted = self.coords[u][mu] as i32 + r[mu];
            if lifted >= n_i32 {
                1
            } else if lifted < 0 {
                -1
            } else {
                0
            }
        };
        (perm_sign as i32) * w(0, v0, v1) * w(1, v1, v2)
    }

    /// Exact simplicial cohomology self-test verifying that the D4 dual 2-cycle omega = w_0 cup w_1
    /// has zero coboundary d(omega) == 0 over EVERY regular D4 tetrahedron AND EVERY regular D4
    /// octahedral 3-cell, and carries exact unit 't Hooft flux (+1 through (x0,x1), 0 through (x2,x3)).
    fn verify_coclosed_dual_2_cycle(&self) -> (usize, i32, i32) {
        let mut bad_cells = 0usize;
        // 1. Check EVERY regular D4 tetrahedron (4-clique v0 < v1 < v2 < v3 of D4 roots)
        for s in 0..self.vol {
            let mut nbrs = Vec::with_capacity(24);
            for d in 0..24 {
                let ns = self.shift[s * 24 + d];
                if ns > s {
                    nbrs.push(ns);
                }
            }
            nbrs.sort_unstable();
            for i in 0..nbrs.len() {
                for j in (i + 1)..nbrs.len() {
                    if !Self::is_d4_root_vec(self.diff_root(nbrs[i], nbrs[j])) {
                        continue;
                    }
                    for k in (j + 1)..nbrs.len() {
                        if Self::is_d4_root_vec(self.diff_root(nbrs[i], nbrs[k]))
                            && Self::is_d4_root_vec(self.diff_root(nbrs[j], nbrs[k]))
                        {
                            let v0 = s;
                            let v1 = nbrs[i];
                            let v2 = nbrs[j];
                            let v3 = nbrs[k];
                            let cob = self.eval_omega_signed(v1, v2, v3)
                                - self.eval_omega_signed(v0, v2, v3)
                                + self.eval_omega_signed(v0, v1, v3)
                                - self.eval_omega_signed(v0, v1, v2);
                            if cob != 0 {
                                bad_cells += 1;
                            }
                        }
                    }
                }
            }
        }
        // 2. Check EVERY regular D4 octahedral 3-cell (odd-parity center, 8 equilateral faces)
        let n = self.n;
        for x0 in 0..n {
            for x1 in 0..n {
                for x2 in 0..n {
                    for x3 in 0..n {
                        if (x0 + x1 + x2 + x3) % 2 != 1 {
                            continue;
                        }
                        let c = [x0, x1, x2, x3];
                        for drop in 0..4 {
                            let mut axes = [0usize; 3];
                            let mut ai = 0;
                            for mu in 0..4 {
                                if mu != drop {
                                    axes[ai] = mu;
                                    ai += 1;
                                }
                            }
                            let mut pairs = [(0usize, 0usize); 3];
                            for k in 0..3 {
                                let mu = axes[k];
                                let mut cp = c;
                                cp[mu] = (cp[mu] + 1) % n;
                                let mut cm = c;
                                cm[mu] = (cm[mu] + n - 1) % n;
                                pairs[k] = (self.site_idx(cp), self.site_idx(cm));
                            }
                            let mut tot = 0i32;
                            for &(i0, s0) in &[(0usize, 1i32), (1, -1)] {
                                for &(i1, s1) in &[(0usize, 1i32), (1, -1)] {
                                    for &(i2, s2) in &[(0usize, 1i32), (1, -1)] {
                                        let v0 = if i0 == 0 { pairs[0].0 } else { pairs[0].1 };
                                        let v1 = if i1 == 0 { pairs[1].0 } else { pairs[1].1 };
                                        let v2 = if i2 == 0 { pairs[2].0 } else { pairs[2].1 };
                                        tot += (s0 * s1 * s2) * self.eval_omega_signed(v0, v1, v2);
                                    }
                                }
                            }
                            if tot != 0 {
                                bad_cells += 1;
                            }
                        }
                    }
                }
            }
        }
        // 3. Exact homological flux through (x0, x1) 2-torus (must be +1) and (x2, x3) 2-torus (must be 0)
        let mut flux_01 = 0i32;
        for x0 in 0..n {
            for x1 in 0..n {
                let a = self.site_idx([x0, x1, 0, (x0 + x1) % 2]);
                let b = self.site_idx([(x0 + 1) % n, x1, 0, (x0 + 1 + x1) % 2]);
                let c = self.site_idx([(x0 + 1) % n, (x1 + 1) % n, 0, (x0 + x1 + 2) % 2]);
                let d = self.site_idx([x0, (x1 + 1) % n, 0, (x0 + x1 + 1) % 2]);
                flux_01 += self.eval_omega_signed(a, b, c) + self.eval_omega_signed(a, c, d);
            }
        }
        let mut flux_23 = 0i32;
        for x2 in 0..n {
            for x3 in 0..n {
                let a = self.site_idx([0, (x2 + x3) % 2, x2, x3]);
                let b = self.site_idx([0, (x2 + 1 + x3) % 2, (x2 + 1) % n, x3]);
                let c = self.site_idx([0, (x2 + x3 + 2) % 2, (x2 + 1) % n, (x3 + 1) % n]);
                let d = self.site_idx([0, (x2 + x3 + 1) % 2, x2, (x3 + 1) % n]);
                flux_23 += self.eval_omega_signed(a, b, c) + self.eval_omega_signed(a, c, d);
            }
        }
        (bad_cells, flux_01, flux_23)
    }

    #[inline]
    fn get_link<G: GaugeGroup>(&self, links: &[G], s: usize, dir24: usize) -> G {
        if dir24 < 12 {
            links[s * 12 + dir24]
        } else {
            let d = dir24 - 12;
            let s_prev = self.shift[s * 24 + dir24];
            links[s_prev * 12 + d].dag()
        }
    }

    #[inline]
    fn staple_sum<G: GaugeGroup>(&self, links: &[G], s: usize, d: usize) -> G {
        let s1 = self.shift[s * 24 + d];
        let mut acc = G::zero();
        for &(dir3, dir2) in &self.staples[d] {
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            acc = acc.add(u3.mul(u2_dag));
        }
        acc
    }

    fn sweep_heatbath<G: GaugeGroup>(&self, links: &mut [G], beta: f64, rng: &mut Rng) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = links[idx].heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax<G: GaugeGroup>(&self, links: &mut [G]) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    fn avg_plaquette<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        let mut sum = 0.0;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let u1 = self.get_link(links, s, dir1);
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            sum += 1.0 - u1.mul(u3).mul(u2_dag).norm_re_trace();
        }
        sum / (self.triangles.len() as f64)
    }

    /// Physical Wilson-flow action density E(t) = 16 * N_c * <1 - P_tri> in coordinate units a_coord = 1.
    fn flow_energy_density<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        16.0 * (G::NC as f64) * self.avg_plaquette(links)
    }

    /// Luscher 3-stage RK3 Wilson gradient flow step dV/dt = -Z(V) V with Z_D4 = 1.5 * P_TA(U * staple_sum).
    fn wilson_flow_rk3_step<G: GaugeGroup>(&self, links: &mut [G], eps: f64) {
        let n_links = self.vol * 12;
        let mut z0 = vec![G::zero(); n_links];
        let mut z1 = vec![G::zero(); n_links];
        let mut w1 = vec![G::identity(); n_links];
        let mut w2 = vec![G::identity(); n_links];

        // Stage 1: W1 = exp(-(1/4) eps Z0) W0
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let omega = links[idx].mul(self.staple_sum(links, s, d));
                let z = omega.proj_ta().scale(1.5);
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(links[idx]);
            }
        }
        // Stage 2: W2 = exp(-(8/9) eps Z1 + (17/36) eps Z0) W1
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let omega = w1[idx].mul(self.staple_sum(&w1, s, d));
                let z = omega.proj_ta().scale(1.5);
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(w1[idx]);
            }
        }
        // Stage 3: V_new = exp(-(3/4) eps Z2 + (8/9) eps Z1 - (17/36) eps Z0) W2
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let omega = w2[idx].mul(self.staple_sum(&w2, s, d));
                let z2 = omega.proj_ta().scale(1.5);
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(z1[idx].scale((8.0 / 9.0) * eps))
                    .add(z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(w2[idx]);
            }
        }
    }

    fn measure_polyakov_abs<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        let v3 = (self.n * self.n * self.n) / 2;
        let mut sum_re = 0.0;
        let mut sum_im = 0.0;
        for s0 in 0..v3 {
            let mut prod = G::identity();
            let mut cur = s0;
            for _ in 0..self.n {
                prod = prod.mul(links[cur * 12]);
                cur = self.shift[cur * 24];
            }
            let (re, im) = prod.norm_trace_complex();
            sum_re += re;
            sum_im += im;
        }
        sum_re.hypot(sum_im) / (v3 as f64)
    }

    /// 3D spatial APE smearing on purely spatial links (d in 6..12), strictly gauge-covariant.
    fn ape_smear_spatial<G: GaugeGroup>(&self, links: &[G], alpha: f64, steps: usize) -> Vec<G> {
        let mut cur = links.to_vec();
        let mut next = links.to_vec();
        for _ in 0..steps {
            for s in 0..self.vol {
                for idx in 0..6 {
                    let d = 6 + idx;
                    let s1 = self.shift[s * 24 + d];
                    let mut st = G::zero();
                    for &(dir3, dir2) in &self.spatial_staples[idx] {
                        let u3 = self.get_link(&cur, s1, dir3);
                        let u2_dag = self.get_link(&cur, s, dir2).dag();
                        st = st.add(u3.mul(u2_dag).dag());
                    }
                    let combined = cur[s * 12 + d]
                        .scale(1.0 - alpha)
                        .add(st.scale(alpha / 4.0));
                    next[s * 12 + d] = combined.project_group();
                }
            }
            cur.copy_from_slice(&next);
        }
        cur
    }

    /// Measure 0++ scalar and 3 degenerate 2++ T2 quadrupole time-slice operators on D4.
    fn measure_glueball_0pp_2pp<G: GaugeGroup>(&self, links: &[G]) -> (Vec<f64>, [Vec<f64>; 3]) {
        let mut o0 = vec![0.0; self.n];
        let mut o2 = [vec![0.0; self.n], vec![0.0; self.n], vec![0.0; self.n]];
        for t in 0..self.n {
            let mut p = [0.0f64; 4];
            for cls in 0..4 {
                let tris = &self.spatial_tris_by_t_class[t][cls];
                let mut sum = 0.0;
                for &(s, dir1, dir2, dir3) in tris {
                    let s1 = self.shift[s * 24 + dir1];
                    let u1 = self.get_link(links, s, dir1);
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    sum += 1.0 - u1.mul(u3).mul(u2_dag).norm_re_trace();
                }
                p[cls] = sum / (tris.len() as f64);
            }
            // Exact Hadamard decomposition of the 4 FCC normal orientations into A1++ (0++) and T2++ (2++)
            o0[t] = 0.25 * (p[0] + p[1] + p[2] + p[3]);
            o2[0][t] = 0.25 * (p[0] - p[1] - p[2] + p[3]);
            o2[1][t] = 0.25 * (p[0] + p[1] - p[2] - p[3]);
            o2[2][t] = 0.25 * (p[0] - p[1] + p[2] - p[3]);
        }
        (o0, o2)
    }

    /// Fast APE-smeared spatial-temporal 60-degree rhombus Wilson loops W(R, T) for 1 <= R, T <= r_max.
    /// Spatial paths along da in 6..12 (APE-smeared); temporal paths along db in 0..6 (unsmeared).
    fn measure_st_rhombus_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (self.vol * self.st_rhombus_planes.len()) as f64;
        let mut path_a = vec![vec![G::identity(); self.vol]; r_max + 1];
        let mut path_b = vec![vec![G::identity(); self.vol]; r_max + 1];
        let mut shift_a = vec![vec![0usize; self.vol]; r_max + 1];
        let mut shift_b = vec![vec![0usize; self.vol]; r_max + 1];
        for s in 0..self.vol {
            shift_a[0][s] = s;
            shift_b[0][s] = s;
        }
        for &(da, db) in &self.st_rhombus_planes {
            for r in 1..=r_max {
                for s in 0..self.vol {
                    let prev_s = shift_a[r - 1][s];
                    path_a[r][s] = path_a[r - 1][s].mul(self.get_link(links, prev_s, da));
                    shift_a[r][s] = self.shift[prev_s * 24 + da];
                }
            }
            for t in 1..=r_max {
                for s in 0..self.vol {
                    let prev_s = shift_b[t - 1][s];
                    path_b[t][s] = path_b[t - 1][s].mul(self.get_link(links, prev_s, db));
                    shift_b[t][s] = self.shift[prev_s * 24 + db];
                }
            }
            for r in 1..=r_max {
                for t in 1..=r_max {
                    let mut sum = 0.0;
                    for s0 in 0..self.vol {
                        let sa = shift_a[r][s0];
                        let sb = shift_b[t][s0];
                        let x = path_a[r][s0].mul(path_b[t][sa]);
                        let y = path_b[t][s0].mul(path_a[r][sb]);
                        sum += x.re_trace_mul_dag(y);
                    }
                    loops[r - 1][t - 1] += sum;
                }
            }
        }
        for r in 0..r_max {
            for t in 0..r_max {
                loops[r][t] /= norm;
            }
        }
        loops
    }

    #[inline]
    fn staple_sum_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &[G],
        s: usize,
        d: usize,
        c_re: f64,
        c_im_unit: f64,
    ) -> G {
        let s1 = self.shift[s * 24 + d];
        let map = &self.staple_vortex_orient[s * 12 + d];
        let zero_sheet = c_re == 0.0 && c_im_unit == 0.0;
        let mut acc = G::zero();
        for k in 0..8 {
            let orient = map[k];
            if orient != 0 && zero_sheet {
                continue;
            }
            let (dir3, dir2) = self.staples[d][k];
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            let mut st = u3.mul(u2_dag);
            if orient != 0 {
                st = st.mul_center_coeff(c_re, (orient as f64) * c_im_unit);
            }
            acc = acc.add(st);
        }
        acc
    }

    fn avg_plaquette_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &[G],
        c_re: f64,
        c_im_unit: f64,
    ) -> f64 {
        let mut sum = self.avg_plaquette(links) * (self.triangles.len() as f64);
        for &(s, dir1, dir2, dir3, sign) in &self.vortex_stack {
            let s1 = self.shift[s * 24 + dir1];
            let p = self
                .get_link(links, s, dir1)
                .mul(self.get_link(links, s1, dir3))
                .mul(self.get_link(links, s, dir2).dag());
            let orig = p.norm_re_trace();
            let scaled = p
                .mul_center_coeff(c_re, (sign as f64) * c_im_unit)
                .norm_re_trace();
            sum += orig - scaled;
        }
        sum / (self.triangles.len() as f64)
    }

    #[inline]
    fn sheet_trace_sum<G: GaugeGroup>(&self, links: &[G], u_re: f64, u_im_unit: f64) -> f64 {
        let mut sum = 0.0;
        for &(s, dir1, dir2, dir3, sign) in &self.vortex_stack {
            let s1 = self.shift[s * 24 + dir1];
            let p = self
                .get_link(links, s, dir1)
                .mul(self.get_link(links, s1, dir3))
                .mul(self.get_link(links, s, dir2).dag());
            sum += p
                .mul_center_coeff(u_re, (sign as f64) * u_im_unit)
                .norm_re_trace();
        }
        sum
    }

    fn sweep_heatbath_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &mut [G],
        beta: f64,
        c_re: f64,
        c_im_unit: f64,
        rng: &mut Rng,
    ) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_sheet_scaled(links, s, d, c_re, c_im_unit);
                let idx = s * 12 + d;
                links[idx] = links[idx].heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &mut [G],
        c_re: f64,
        c_im_unit: f64,
    ) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_sheet_scaled(links, s, d, c_re, c_im_unit);
                let idx = s * 12 + d;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    /// Measure bare single-plaquette Z_N center twist averaging both z and z^*:
    /// 0.5 * (exp(-Delta S(z)) + exp(-Delta S(z^*))) including exact SU(3) Im Tr U_P.
    /// Explicitly separated from confinement certificates (grows trivially with beta even in massless U(1)).
    fn measure_bare_vortex_single_plaq<G: GaugeGroup>(&self, links: &[G], beta: f64) -> (f64, f64) {
        let mut ds_sum = 0.0;
        let mut w_sum = 0.0;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let p = self
                .get_link(links, s, dir1)
                .mul(self.get_link(links, s1, dir3))
                .mul(self.get_link(links, s, dir2).dag());
            let (ds_p, ds_m) = p.center_twist_delta_s(beta, 1);
            ds_sum += 0.5 * (ds_p + ds_m);
            w_sum += 0.5 * ((-ds_p).exp() + (-ds_m).exp());
        }
        let n_tri = self.triangles.len() as f64;
        (ds_sum / n_tri, w_sum / n_tri)
    }

    /// Exact two-leg equilibrium Gauss-Legendre thermodynamic integration of the renormalized
    /// center-vortex free energy F_v(Sigma) = -ln(Z_twist / Z_0) on the verified coclosed D4 dual 2-cycle.
    fn measure_coclosed_vortex_ti<G: GaugeGroup>(
        &self,
        start_links: &[G],
        beta: f64,
        is_smoke: bool,
        rng: &mut Rng,
    ) -> VortexTiResult {
        let area = (self.n * self.n) as f64;
        run_two_leg_vortex_ti(
            start_links,
            area,
            beta,
            is_smoke,
            rng,
            |links, b, c_re, c_im_unit, r| {
                self.sweep_heatbath_sheet_scaled(links, b, c_re, c_im_unit, r);
                self.sweep_overrelax_sheet_scaled(links, c_re, c_im_unit);
                self.sweep_overrelax_sheet_scaled(links, c_re, c_im_unit);
            },
            |links, u_re, u_im_unit| self.sheet_trace_sum(links, u_re, u_im_unit),
        )
    }
}

// =================================================================================================
// 6. 4D HYPERCUBIC Z4 LATTICE GEOMETRY
// =================================================================================================

struct Z4Lattice {
    l: usize,
    vol: usize,
    fwd: Vec<[usize; 4]>,
    bwd: Vec<[usize; 4]>,
    coords: Vec<[usize; 4]>,
    /// Exact coclosed dual 2-cycle: all L^2 (0,1)-plaquettes at x0 == 0, x1 == 0
    vortex_stack: Vec<usize>,
    /// Indicator site s -> true iff (0,1)-plaquette at s lies on the coclosed dual 2-cycle
    site_is_vortex: Vec<bool>,
}

impl Z4Lattice {
    fn new(l: usize) -> Self {
        assert!(l >= 4, "Z4 torus requires L >= 4");
        let vol = l * l * l * l;
        let idx = |c: [usize; 4]| -> usize { ((c[0] * l + c[1]) * l + c[2]) * l + c[3] };
        let mut coords = vec![[0usize; 4]; vol];
        let mut fwd = vec![[0usize; 4]; vol];
        let mut bwd = vec![[0usize; 4]; vol];
        let mut vortex_stack = Vec::with_capacity(l * l);
        let mut site_is_vortex = vec![false; vol];
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        let c = [x0, x1, x2, x3];
                        let s = idx(c);
                        coords[s] = c;
                        for mu in 0..4 {
                            let mut cf = c;
                            cf[mu] = (c[mu] + 1) % l;
                            fwd[s][mu] = idx(cf);
                            let mut cb = c;
                            cb[mu] = (c[mu] + l - 1) % l;
                            bwd[s][mu] = idx(cb);
                        }
                        if x0 == 0 && x1 == 0 {
                            site_is_vortex[s] = true;
                            vortex_stack.push(s);
                        }
                    }
                }
            }
        }
        assert_eq!(vortex_stack.len(), l * l);
        Self {
            l,
            vol,
            fwd,
            bwd,
            coords,
            vortex_stack,
            site_is_vortex,
        }
    }

    /// Exact cubical cohomology self-test verifying d(omega) == 0 on EVERY 3-cube in Z^4
    /// and unit 't Hooft flux (+1 through (x0,x1), 0 through (x2,x3)).
    fn verify_coclosed_dual_2_cycle(&self) -> (usize, i32, i32) {
        let mut bad_cubes = 0usize;
        let omega = |s: usize, mu: usize, nu: usize| -> i32 {
            if mu == 0 && nu == 1 && self.coords[s][0] == 0 && self.coords[s][1] == 0 {
                1
            } else {
                0
            }
        };
        // Every 3-cube at site s spanned by axes (a < b < c) has coboundary:
        // [omega(s+a, b, c) - omega(s, b, c)] - [omega(s+b, a, c) - omega(s, a, c)] + [omega(s+c, a, b) - omega(s, a, b)]
        for s in 0..self.vol {
            for &(a, b, c) in &[(0usize, 1usize, 2usize), (0, 1, 3), (0, 2, 3), (1, 2, 3)] {
                let cob = (omega(self.fwd[s][a], b, c) - omega(s, b, c))
                    - (omega(self.fwd[s][b], a, c) - omega(s, a, c))
                    + (omega(self.fwd[s][c], a, b) - omega(s, a, b));
                if cob != 0 {
                    bad_cubes += 1;
                }
            }
        }
        let mut flux_01 = 0i32;
        let mut flux_23 = 0i32;
        for s in 0..self.vol {
            if self.coords[s][2] == 0 && self.coords[s][3] == 0 {
                flux_01 += omega(s, 0, 1);
            }
            if self.coords[s][0] == 0 && self.coords[s][1] == 0 {
                flux_23 += omega(s, 2, 3);
            }
        }
        (bad_cubes, flux_01, flux_23)
    }

    #[inline]
    fn staple_sum<G: GaugeGroup>(&self, links: &[G], s: usize, mu: usize) -> G {
        let s_mu = self.fwd[s][mu];
        let mut acc = G::zero();
        for nu in 0..4 {
            if nu == mu {
                continue;
            }
            let s_nu = self.fwd[s][nu];
            let f = links[s_mu * 4 + nu]
                .mul(links[s_nu * 4 + mu].dag())
                .mul(links[s * 4 + nu].dag());
            acc = acc.add(f);

            let s_bnu = self.bwd[s][nu];
            let s_mu_bnu = self.bwd[s_mu][nu];
            let b = links[s_mu_bnu * 4 + nu]
                .dag()
                .mul(links[s_bnu * 4 + mu].dag())
                .mul(links[s_bnu * 4 + nu]);
            acc = acc.add(b);
        }
        acc
    }

    fn sweep_heatbath<G: GaugeGroup>(&self, links: &mut [G], beta: f64, rng: &mut Rng) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = links[idx].heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax<G: GaugeGroup>(&self, links: &mut [G]) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    fn avg_plaquette<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        let mut sum = 0.0;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(links[s_mu * 4 + nu])
                        .mul(links[s_nu * 4 + mu].dag())
                        .mul(links[s * 4 + nu].dag());
                    sum += 1.0 - p.norm_re_trace();
                }
            }
        }
        sum / ((6 * self.vol) as f64)
    }

    /// Physical Luscher Wilson-flow action density E(t) = 12 * N_c * <1 - P_sq>.
    fn flow_energy_density<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        12.0 * (G::NC as f64) * self.avg_plaquette(links)
    }

    /// Luscher 3-stage RK3 Wilson gradient flow step dV/dt = -Z(V) V with Z_Z4 = P_TA(U * staple_sum).
    fn wilson_flow_rk3_step<G: GaugeGroup>(&self, links: &mut [G], eps: f64) {
        let n_links = self.vol * 4;
        let mut z0 = vec![G::zero(); n_links];
        let mut z1 = vec![G::zero(); n_links];
        let mut w1 = vec![G::identity(); n_links];
        let mut w2 = vec![G::identity(); n_links];

        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let omega = links[idx].mul(self.staple_sum(links, s, mu));
                let z = omega.proj_ta();
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(links[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let omega = w1[idx].mul(self.staple_sum(&w1, s, mu));
                let z = omega.proj_ta();
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(w1[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let omega = w2[idx].mul(self.staple_sum(&w2, s, mu));
                let z2 = omega.proj_ta();
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(z1[idx].scale((8.0 / 9.0) * eps))
                    .add(z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(w2[idx]);
            }
        }
    }

    fn measure_polyakov_abs<G: GaugeGroup>(&self, links: &[G]) -> f64 {
        let v3 = self.l * self.l * self.l;
        let mut sum_re = 0.0;
        let mut sum_im = 0.0;
        for s0 in 0..v3 {
            let mut prod = G::identity();
            let mut cur = s0;
            for _ in 0..self.l {
                prod = prod.mul(links[cur * 4]);
                cur = self.fwd[cur][0];
            }
            let (re, im) = prod.norm_trace_complex();
            sum_re += re;
            sum_im += im;
        }
        sum_re.hypot(sum_im) / (v3 as f64)
    }

    /// 3D spatial APE smearing on spatial links (mu in 1..4), strictly gauge-covariant.
    fn ape_smear_spatial<G: GaugeGroup>(&self, links: &[G], alpha: f64, steps: usize) -> Vec<G> {
        let mut cur = links.to_vec();
        let mut next = links.to_vec();
        for _ in 0..steps {
            for s in 0..self.vol {
                for mu in 1..4 {
                    let s_mu = self.fwd[s][mu];
                    let mut st = G::zero();
                    for nu in 1..4 {
                        if nu == mu {
                            continue;
                        }
                        let s_nu = self.fwd[s][nu];
                        // Forward spatial staple aligned with U(s, mu): U(s, nu) * U(s+nu, mu) * U(s+mu, nu)^dag
                        let f = cur[s * 4 + nu]
                            .mul(cur[s_nu * 4 + mu])
                            .mul(cur[s_mu * 4 + nu].dag());
                        // Backward spatial staple aligned with U(s, mu): U(s-nu, nu)^dag * U(s-nu, mu) * U(s+mu-nu, nu)
                        let s_bnu = self.bwd[s][nu];
                        let s_mu_bnu = self.bwd[s_mu][nu];
                        let b = cur[s_bnu * 4 + nu]
                            .dag()
                            .mul(cur[s_bnu * 4 + mu])
                            .mul(cur[s_mu_bnu * 4 + nu]);
                        st = st.add(f).add(b);
                    }
                    let combined = cur[s * 4 + mu]
                        .scale(1.0 - alpha)
                        .add(st.scale(alpha / 4.0));
                    next[s * 4 + mu] = combined.project_group();
                }
            }
            cur.copy_from_slice(&next);
        }
        cur
    }

    /// Measure 0++ scalar (A1++) and 2 degenerate 2++ tensor (E++ quadrupole) operators on Z4.
    fn measure_glueball_0pp_2pp<G: GaugeGroup>(&self, links: &[G]) -> (Vec<f64>, [Vec<f64>; 2]) {
        let v3 = (self.l * self.l * self.l) as f64;
        let mut p_xy = vec![0.0; self.l];
        let mut p_xz = vec![0.0; self.l];
        let mut p_yz = vec![0.0; self.l];
        for s in 0..self.vol {
            let t = self.coords[s][0];
            let plaq = |mu: usize, nu: usize| -> f64 {
                let s_mu = self.fwd[s][mu];
                let s_nu = self.fwd[s][nu];
                let p = links[s * 4 + mu]
                    .mul(links[s_mu * 4 + nu])
                    .mul(links[s_nu * 4 + mu].dag())
                    .mul(links[s * 4 + nu].dag());
                1.0 - p.norm_re_trace()
            };
            p_xy[t] += plaq(1, 2);
            p_xz[t] += plaq(1, 3);
            p_yz[t] += plaq(2, 3);
        }
        let mut o0 = vec![0.0; self.l];
        let mut o2 = [vec![0.0; self.l], vec![0.0; self.l]];
        let inv_sqrt3 = 1.0 / 3.0f64.sqrt();
        for t in 0..self.l {
            let xy = p_xy[t] / v3;
            let xz = p_xz[t] / v3;
            let yz = p_yz[t] / v3;
            o0[t] = (xy + xz + yz) / 3.0;
            o2[0][t] = (xy - xz) * 0.5;
            o2[1][t] = (xy + xz - 2.0 * yz) * 0.5 * inv_sqrt3;
        }
        (o0, o2)
    }

    /// Fast APE-smeared spatial-temporal planar Wilson loops W(R, T) for 1 <= R, T <= r_max.
    /// Spatial links along mu in {1, 2, 3} (APE-smeared); temporal links along nu = 0 (unsmeared).
    fn measure_st_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (self.vol * 3) as f64;
        let mut path_t = vec![vec![G::identity(); self.vol]; r_max + 1];
        let mut shift_t = vec![vec![0usize; self.vol]; r_max + 1];
        let mut path_s = vec![vec![G::identity(); self.vol]; r_max + 1];
        let mut shift_s = vec![vec![0usize; self.vol]; r_max + 1];
        for s in 0..self.vol {
            shift_t[0][s] = s;
            shift_s[0][s] = s;
        }
        for t in 1..=r_max {
            for s in 0..self.vol {
                let prev = shift_t[t - 1][s];
                path_t[t][s] = path_t[t - 1][s].mul(links[prev * 4]);
                shift_t[t][s] = self.fwd[prev][0];
            }
        }
        for mu in 1..4 {
            for r in 1..=r_max {
                for s in 0..self.vol {
                    let prev = shift_s[r - 1][s];
                    path_s[r][s] = path_s[r - 1][s].mul(links[prev * 4 + mu]);
                    shift_s[r][s] = self.fwd[prev][mu];
                }
            }
            for r in 1..=r_max {
                for t in 1..=r_max {
                    let mut sum = 0.0;
                    for s0 in 0..self.vol {
                        let sa = shift_s[r][s0];
                        let sb = shift_t[t][s0];
                        let x = path_s[r][s0].mul(path_t[t][sa]);
                        let y = path_t[t][s0].mul(path_s[r][sb]);
                        sum += x.re_trace_mul_dag(y);
                    }
                    loops[r - 1][t - 1] += sum;
                }
            }
        }
        for r in 0..r_max {
            for t in 0..r_max {
                loops[r][t] /= norm;
            }
        }
        loops
    }

    #[inline]
    fn staple_sum_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &[G],
        s: usize,
        mu: usize,
        c_re: f64,
        c_im_unit: f64,
    ) -> G {
        let s_mu = self.fwd[s][mu];
        let zero_sheet = c_re == 0.0 && c_im_unit == 0.0;
        let mut acc = G::zero();
        for nu in 0..4 {
            if nu == mu {
                continue;
            }
            let is_01 = (mu == 0 && nu == 1) || (mu == 1 && nu == 0);
            let s_nu = self.fwd[s][nu];
            if !(is_01 && self.site_is_vortex[s] && zero_sheet) {
                let mut f = links[s_mu * 4 + nu]
                    .mul(links[s_nu * 4 + mu].dag())
                    .mul(links[s * 4 + nu].dag());
                if is_01 && self.site_is_vortex[s] {
                    let orient = if mu == 0 { 1.0 } else { -1.0 };
                    f = f.mul_center_coeff(c_re, orient * c_im_unit);
                }
                acc = acc.add(f);
            }

            let s_bnu = self.bwd[s][nu];
            if !(is_01 && self.site_is_vortex[s_bnu] && zero_sheet) {
                let s_mu_bnu = self.bwd[s_mu][nu];
                let mut b = links[s_mu_bnu * 4 + nu]
                    .dag()
                    .mul(links[s_bnu * 4 + mu].dag())
                    .mul(links[s_bnu * 4 + nu]);
                if is_01 && self.site_is_vortex[s_bnu] {
                    let orient = if mu == 0 { -1.0 } else { 1.0 };
                    b = b.mul_center_coeff(c_re, orient * c_im_unit);
                }
                acc = acc.add(b);
            }
        }
        acc
    }

    fn avg_plaquette_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &[G],
        c_re: f64,
        c_im_unit: f64,
    ) -> f64 {
        let mut sum = self.avg_plaquette(links) * ((6 * self.vol) as f64);
        for &s in &self.vortex_stack {
            let s0 = self.fwd[s][0];
            let s1 = self.fwd[s][1];
            let p = links[s * 4]
                .mul(links[s0 * 4 + 1])
                .mul(links[s1 * 4].dag())
                .mul(links[s * 4 + 1].dag());
            let orig = p.norm_re_trace();
            let scaled = p.mul_center_coeff(c_re, c_im_unit).norm_re_trace();
            sum += orig - scaled;
        }
        sum / ((6 * self.vol) as f64)
    }

    #[inline]
    fn sheet_trace_sum<G: GaugeGroup>(&self, links: &[G], u_re: f64, u_im_unit: f64) -> f64 {
        let mut sum = 0.0;
        for &s in &self.vortex_stack {
            let s0 = self.fwd[s][0];
            let s1 = self.fwd[s][1];
            let p = links[s * 4]
                .mul(links[s0 * 4 + 1])
                .mul(links[s1 * 4].dag())
                .mul(links[s * 4 + 1].dag());
            sum += p.mul_center_coeff(u_re, u_im_unit).norm_re_trace();
        }
        sum
    }

    fn sweep_heatbath_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &mut [G],
        beta: f64,
        c_re: f64,
        c_im_unit: f64,
        rng: &mut Rng,
    ) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum_sheet_scaled(links, s, mu, c_re, c_im_unit);
                let idx = s * 4 + mu;
                links[idx] = links[idx].heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax_sheet_scaled<G: GaugeGroup>(
        &self,
        links: &mut [G],
        c_re: f64,
        c_im_unit: f64,
    ) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum_sheet_scaled(links, s, mu, c_re, c_im_unit);
                let idx = s * 4 + mu;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    /// Measure bare single-plaquette Z_N center twist averaging z and z^* (including exact SU(3) Im Tr U_P).
    /// Explicitly separated from confinement certificates (grows trivially with beta even in massless U(1)).
    fn measure_bare_vortex_single_plaq<G: GaugeGroup>(&self, links: &[G], beta: f64) -> (f64, f64) {
        let mut ds_sum = 0.0;
        let mut w_sum = 0.0;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(links[s_mu * 4 + nu])
                        .mul(links[s_nu * 4 + mu].dag())
                        .mul(links[s * 4 + nu].dag());
                    let (ds_p, ds_m) = p.center_twist_delta_s(beta, 1);
                    ds_sum += 0.5 * (ds_p + ds_m);
                    w_sum += 0.5 * ((-ds_p).exp() + (-ds_m).exp());
                }
            }
        }
        let n_plaq = (6 * self.vol) as f64;
        (ds_sum / n_plaq, w_sum / n_plaq)
    }

    /// Exact two-leg equilibrium Gauss-Legendre thermodynamic integration of the renormalized
    /// center-vortex free energy F_v(Sigma) = -ln(Z_twist / Z_0) on the verified coclosed Z4 dual 2-cycle.
    fn measure_coclosed_vortex_ti<G: GaugeGroup>(
        &self,
        start_links: &[G],
        beta: f64,
        is_smoke: bool,
        rng: &mut Rng,
    ) -> VortexTiResult {
        let area = (self.l * self.l) as f64;
        run_two_leg_vortex_ti(
            start_links,
            area,
            beta,
            is_smoke,
            rng,
            |links, b, c_re, c_im_unit, r| {
                self.sweep_heatbath_sheet_scaled(links, b, c_re, c_im_unit, r);
                self.sweep_overrelax_sheet_scaled(links, c_re, c_im_unit);
                self.sweep_overrelax_sheet_scaled(links, c_re, c_im_unit);
            },
            |links, u_re, u_im_unit| self.sheet_trace_sum(links, u_re, u_im_unit),
        )
    }
}

// =================================================================================================
// 7. EXACT SELF-TESTS (STAPLE, GAUGE, OVERRELAX, APE SMEAR, WILSON FLOW, SU(3) TWIST, COCLOSED 2-CYCLE)
// =================================================================================================

struct SelfTestReport {
    all_passed: bool,
    max_staple_identity_err: f64,
    max_gauge_invariance_err: f64,
    max_overrelax_delta_s: f64,
    max_ape_smear_gauge_err: f64,
    max_wilson_flow_gauge_err: f64,
    max_su3_im_twist_err: f64,
    coclosed_vortex_max_coboundary_err: usize,
    coclosed_vortex_self_test_passed: bool,
}

fn test_d4_group<G: GaugeGroup>(seed: u64) -> (f64, f64, f64, f64, f64, f64) {
    let lat = D4Lattice::new(4);
    let mut rng = Rng::from_seed(seed);
    let links: Vec<G> = (0..(lat.vol * 12)).map(|_| G::random_hot(&mut rng)).collect();

    // 1. Staple identity: 3 * sum_triangles (1 - tr) == sum_{s,d} (8 - Re Tr(U * staple_sum)/Nc)
    let lhs = 3.0 * (lat.triangles.len() as f64) * lat.avg_plaquette(&links);
    let mut rhs = 0.0;
    for s in 0..lat.vol {
        for d in 0..12 {
            let st = lat.staple_sum(&links, s, d);
            rhs += 8.0 - links[s * 12 + d].mul(st).norm_re_trace();
        }
    }
    let staple_err = (lhs - rhs).abs() / (lat.triangles.len() as f64);

    // 1b. Two-leg sheet-scaled staple identity & twisted microcanonical over-relaxation check
    // across s in {0.0, 0.5, 1.0} on both untwisted and twisted legs (exact SU(2) and SU(3) orientation check).
    let mut twisted_staple_err = 0.0f64;
    for &twisted in &[false, true] {
        for &s_param in &[0.0f64, 0.5, 1.0] {
            let (c_re, c_im_unit) = G::center_twist_leg_coeff(s_param, twisted, 1);
            let tw_lhs = 3.0
                * (lat.triangles.len() as f64)
                * lat.avg_plaquette_sheet_scaled(&links, c_re, c_im_unit);
            let mut tw_rhs = 0.0;
            for s in 0..lat.vol {
                for d in 0..12 {
                    let st = lat.staple_sum_sheet_scaled(&links, s, d, c_re, c_im_unit);
                    tw_rhs += 8.0 - links[s * 12 + d].mul(st).norm_re_trace();
                }
            }
            twisted_staple_err =
                twisted_staple_err.max((tw_lhs - tw_rhs).abs() / (lat.triangles.len() as f64));
        }
    }
    {
        let (c_re, c_im_unit) = G::center_twist_leg_coeff(0.5, true, 1);
        let mut links_tw_or = links.clone();
        let p_before_tw = lat.avg_plaquette_sheet_scaled(&links_tw_or, c_re, c_im_unit);
        lat.sweep_overrelax_sheet_scaled(&mut links_tw_or, c_re, c_im_unit);
        twisted_staple_err = twisted_staple_err
            .max((p_before_tw - lat.avg_plaquette_sheet_scaled(&links_tw_or, c_re, c_im_unit)).abs());
    }

    // Random local gauge transformation g(s)
    let g: Vec<G> = (0..lat.vol).map(|_| G::random_hot(&mut rng)).collect();
    let mut links_g = vec![G::identity(); lat.vol * 12];
    for s in 0..lat.vol {
        for d in 0..12 {
            let s1 = lat.shift[s * 24 + d];
            links_g[s * 12 + d] = g[s].mul(links[s * 12 + d]).mul(g[s1].dag());
        }
    }

    // 2. Plaquette gauge invariance
    let gauge_err = (lat.avg_plaquette(&links) - lat.avg_plaquette(&links_g)).abs();

    // 3. Over-relaxation microcanonical Delta S == 0
    let mut links_or = links.clone();
    let p_before = lat.avg_plaquette(&links_or);
    lat.sweep_overrelax(&mut links_or);
    let overrelax_err = (p_before - lat.avg_plaquette(&links_or)).abs();

    // 4. APE spatial smearing strict gauge covariance & 0++/2++ gauge invariance
    let sm1 = lat.ape_smear_spatial(&links, 0.5, 4);
    let sm2 = lat.ape_smear_spatial(&links_g, 0.5, 4);
    let mut ape_err = 0.0f64;
    for s in 0..lat.vol {
        for d in 6..12 {
            let s1 = lat.shift[s * 24 + d];
            let expected = g[s].mul(sm1[s * 12 + d]).mul(g[s1].dag());
            ape_err = ape_err.max(expected.diff_norm(sm2[s * 12 + d]));
        }
    }
    let (o0_1, o2_1) = lat.measure_glueball_0pp_2pp(&sm1);
    let (o0_2, o2_2) = lat.measure_glueball_0pp_2pp(&sm2);
    for t in 0..lat.n {
        ape_err = ape_err.max((o0_1[t] - o0_2[t]).abs());
        for ch in 0..3 {
            ape_err = ape_err.max((o2_1[ch][t] - o2_2[ch][t]).abs());
        }
    }

    // 5. Luscher RK3 Wilson gradient flow strict gauge covariance & energy density invariance
    let mut fl1 = links.clone();
    let mut fl2 = links_g.clone();
    for _ in 0..3 {
        lat.wilson_flow_rk3_step(&mut fl1, 0.04);
        lat.wilson_flow_rk3_step(&mut fl2, 0.04);
    }
    let mut flow_err = (lat.flow_energy_density(&fl1) - lat.flow_energy_density(&fl2)).abs();
    for s in 0..lat.vol {
        for d in 0..12 {
            let s1 = lat.shift[s * 24 + d];
            let expected = g[s].mul(fl1[s * 12 + d]).mul(g[s1].dag());
            flow_err = flow_err.max(expected.diff_norm(fl2[s * 12 + d]));
        }
    }

    (staple_err, gauge_err, overrelax_err, ape_err, flow_err, twisted_staple_err)
}

fn test_z4_group<G: GaugeGroup>(seed: u64) -> (f64, f64, f64, f64, f64, f64) {
    let lat = Z4Lattice::new(4);
    let mut rng = Rng::from_seed(seed);
    let links: Vec<G> = (0..(lat.vol * 4)).map(|_| G::random_hot(&mut rng)).collect();

    // 1. Staple identity: 4 * sum_squares (1 - tr) == sum_{s,mu} (6 - Re Tr(U * staple_sum)/Nc)
    let lhs = 4.0 * ((6 * lat.vol) as f64) * lat.avg_plaquette(&links);
    let mut rhs = 0.0;
    for s in 0..lat.vol {
        for mu in 0..4 {
            let st = lat.staple_sum(&links, s, mu);
            rhs += 6.0 - links[s * 4 + mu].mul(st).norm_re_trace();
        }
    }
    let staple_err = (lhs - rhs).abs() / ((6 * lat.vol) as f64);

    // 1b. Two-leg sheet-scaled staple identity & twisted microcanonical over-relaxation check
    // across s in {0.0, 0.5, 1.0} on both untwisted and twisted legs.
    let mut twisted_staple_err = 0.0f64;
    for &twisted in &[false, true] {
        for &s_param in &[0.0f64, 0.5, 1.0] {
            let (c_re, c_im_unit) = G::center_twist_leg_coeff(s_param, twisted, 1);
            let tw_lhs = 4.0
                * ((6 * lat.vol) as f64)
                * lat.avg_plaquette_sheet_scaled(&links, c_re, c_im_unit);
            let mut tw_rhs = 0.0;
            for s in 0..lat.vol {
                for mu in 0..4 {
                    let st = lat.staple_sum_sheet_scaled(&links, s, mu, c_re, c_im_unit);
                    tw_rhs += 6.0 - links[s * 4 + mu].mul(st).norm_re_trace();
                }
            }
            twisted_staple_err =
                twisted_staple_err.max((tw_lhs - tw_rhs).abs() / ((6 * lat.vol) as f64));
        }
    }
    {
        let (c_re, c_im_unit) = G::center_twist_leg_coeff(0.5, true, 1);
        let mut links_tw_or = links.clone();
        let p_before_tw = lat.avg_plaquette_sheet_scaled(&links_tw_or, c_re, c_im_unit);
        lat.sweep_overrelax_sheet_scaled(&mut links_tw_or, c_re, c_im_unit);
        twisted_staple_err = twisted_staple_err
            .max((p_before_tw - lat.avg_plaquette_sheet_scaled(&links_tw_or, c_re, c_im_unit)).abs());
    }

    let g: Vec<G> = (0..lat.vol).map(|_| G::random_hot(&mut rng)).collect();
    let mut links_g = vec![G::identity(); lat.vol * 4];
    for s in 0..lat.vol {
        for mu in 0..4 {
            let s_mu = lat.fwd[s][mu];
            links_g[s * 4 + mu] = g[s].mul(links[s * 4 + mu]).mul(g[s_mu].dag());
        }
    }

    let gauge_err = (lat.avg_plaquette(&links) - lat.avg_plaquette(&links_g)).abs();

    let mut links_or = links.clone();
    let p_before = lat.avg_plaquette(&links_or);
    lat.sweep_overrelax(&mut links_or);
    let overrelax_err = (p_before - lat.avg_plaquette(&links_or)).abs();

    let sm1 = lat.ape_smear_spatial(&links, 0.5, 4);
    let sm2 = lat.ape_smear_spatial(&links_g, 0.5, 4);
    let mut ape_err = 0.0f64;
    for s in 0..lat.vol {
        for mu in 1..4 {
            let s_mu = lat.fwd[s][mu];
            let expected = g[s].mul(sm1[s * 4 + mu]).mul(g[s_mu].dag());
            ape_err = ape_err.max(expected.diff_norm(sm2[s * 4 + mu]));
        }
    }
    let (o0_1, o2_1) = lat.measure_glueball_0pp_2pp(&sm1);
    let (o0_2, o2_2) = lat.measure_glueball_0pp_2pp(&sm2);
    for t in 0..lat.l {
        ape_err = ape_err.max((o0_1[t] - o0_2[t]).abs());
        for ch in 0..2 {
            ape_err = ape_err.max((o2_1[ch][t] - o2_2[ch][t]).abs());
        }
    }

    let mut fl1 = links.clone();
    let mut fl2 = links_g.clone();
    for _ in 0..3 {
        lat.wilson_flow_rk3_step(&mut fl1, 0.04);
        lat.wilson_flow_rk3_step(&mut fl2, 0.04);
    }
    let mut flow_err = (lat.flow_energy_density(&fl1) - lat.flow_energy_density(&fl2)).abs();
    for s in 0..lat.vol {
        for mu in 0..4 {
            let s_mu = lat.fwd[s][mu];
            let expected = g[s].mul(fl1[s * 4 + mu]).mul(g[s_mu].dag());
            flow_err = flow_err.max(expected.diff_norm(fl2[s * 4 + mu]));
        }
    }

    (staple_err, gauge_err, overrelax_err, ape_err, flow_err, twisted_staple_err)
}

fn test_su3_center_twist_im_exact(seed: u64) -> f64 {
    let mut rng = Rng::from_seed(seed);
    let beta = 5.75;
    let z_p = C64::new(-0.5, 0.5 * 3.0f64.sqrt());
    let z_m = C64::new(-0.5, -0.5 * 3.0f64.sqrt());
    let mut max_err = 0.0f64;
    for _ in 0..64 {
        let u = Su3::random_su3_subgroups(&mut rng);
        let s0 = beta * (1.0 - u.norm_re_trace());
        let sp = beta * (1.0 - u.scale_complex(z_p).norm_re_trace());
        let sm = beta * (1.0 - u.scale_complex(z_m).norm_re_trace());
        let (ds_p, ds_m) = u.center_twist_delta_s(beta, 1);
        max_err = max_err.max(((sp - s0) - ds_p).abs());
        max_err = max_err.max(((sm - s0) - ds_m).abs());
        let avg_exact = 0.5 * ((-(sp - s0)).exp() + (-(sm - s0)).exp());
        let avg_cosh = (-1.5 * beta * u.norm_re_trace()).exp()
            * ((0.5 * 3.0f64.sqrt()) * beta * u.norm_trace_im()).cosh();
        max_err = max_err.max((avg_exact - avg_cosh).abs());
    }
    max_err
}

fn test_gauss_legendre_exact() -> f64 {
    let mut max_err = 0.0f64;
    for &k in &[4usize, 6, 8] {
        let (nodes, weights) = gauss_legendre_01(k);
        for i in 0..k {
            assert!(nodes[i] > 0.0 && nodes[i] < 1.0 && weights[i] > 0.0);
            if i > 0 {
                assert!(nodes[i] > nodes[i - 1]);
            }
        }
        for deg in 0..(2 * k) {
            let approx: f64 = nodes
                .iter()
                .zip(weights.iter())
                .map(|(&s, &w)| w * s.powi(deg as i32))
                .sum();
            let exact = 1.0 / ((deg + 1) as f64);
            max_err = max_err.max((approx - exact).abs());
        }
    }
    max_err
}

fn run_all_self_tests() -> SelfTestReport {
    let t1 = test_d4_group::<Quat>(9101);
    let t2 = test_d4_group::<Su3>(9102);
    let t3 = test_z4_group::<Quat>(9103);
    let t4 = test_z4_group::<Su3>(9104);

    let max_staple = t1.0.max(t2.0).max(t3.0).max(t4.0);
    let max_gauge = t1.1.max(t2.1).max(t3.1).max(t4.1);
    let max_overrelax = t1.2.max(t2.2).max(t3.2).max(t4.2);
    let max_ape = t1.3.max(t2.3).max(t3.3).max(t4.3);
    let max_flow = t1.4.max(t2.4).max(t3.4).max(t4.4);
    let max_twist_staple = t1.5.max(t2.5).max(t3.5).max(t4.5);
    let max_gl_err = test_gauss_legendre_exact();
    let max_su3_im_twist = test_su3_center_twist_im_exact(9105)
        .max(max_twist_staple)
        .max(max_gl_err);

    let d4_lat = D4Lattice::new(4);
    let z4_lat = Z4Lattice::new(4);
    let (d4_bad, d4_f01, d4_f23) = d4_lat.verify_coclosed_dual_2_cycle();
    let (z4_bad, z4_f01, z4_f23) = z4_lat.verify_coclosed_dual_2_cycle();
    let coclosed_err = d4_bad + z4_bad;
    let coclosed_passed =
        coclosed_err == 0 && d4_f01 == 1 && d4_f23 == 0 && z4_f01 == 1 && z4_f23 == 0;

    let all_passed = max_staple < 1e-12
        && max_gauge < 1e-12
        && max_overrelax < 1e-12
        && max_ape < 1e-12
        && max_flow < 1e-12
        && max_su3_im_twist < 1e-12
        && coclosed_passed;
    assert!(
        all_passed,
        "Self-tests failed: staple={max_staple:.2e}, gauge={max_gauge:.2e}, overrelax={max_overrelax:.2e}, ape={max_ape:.2e}, flow={max_flow:.2e}, su3_twist={max_su3_im_twist:.2e}, coclosed_err={coclosed_err} (d4_f=({d4_f01},{d4_f23}), z4_f=({z4_f01},{z4_f23}))"
    );
    SelfTestReport {
        all_passed,
        max_staple_identity_err: max_staple,
        max_gauge_invariance_err: max_gauge,
        max_overrelax_delta_s: max_overrelax,
        max_ape_smear_gauge_err: max_ape,
        max_wilson_flow_gauge_err: max_flow,
        max_su3_im_twist_err: max_su3_im_twist,
        coclosed_vortex_max_coboundary_err: coclosed_err,
        coclosed_vortex_self_test_passed: coclosed_passed,
    }
}

// =================================================================================================
// 8. STATISTICS, CORRELATORS, EFFECTIVE MASSES & WILSON FLOW SCALE EXTRACTION
// =================================================================================================

fn jackknife_mean_err(xs: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = xs.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let mean = xs.iter().sum::<f64>() / (n as f64);
    let nb = n_blocks.min(n).max(2);
    let bs = n / nb;
    if bs == 0 {
        return (mean, 0.0);
    }
    let used = nb * bs;
    let total: f64 = xs[..used].iter().sum();
    let mut jk = Vec::with_capacity(nb);
    for b in 0..nb {
        let block_sum: f64 = xs[(b * bs)..((b + 1) * bs)].iter().sum();
        jk.push((total - block_sum) / ((used - bs) as f64));
    }
    let jk_mean = jk.iter().sum::<f64>() / (nb as f64);
    let var: f64 = jk.iter().map(|&v| (v - jk_mean) * (v - jk_mean)).sum::<f64>()
        * ((nb as f64 - 1.0) / (nb as f64));
    (mean, var.sqrt())
}

fn madras_sokal_tau_int(xs: &[f64]) -> f64 {
    let n = xs.len();
    if n < 8 {
        return 0.5;
    }
    let mean = xs.iter().sum::<f64>() / (n as f64);
    let c0: f64 = xs.iter().map(|&x| (x - mean) * (x - mean)).sum::<f64>() / (n as f64);
    if c0 <= 1e-18 {
        return 0.5;
    }
    let mut tau = 0.5;
    let max_lag = (n / 3).min(40);
    for t in 1..=max_lag {
        let mut ct = 0.0;
        for i in 0..(n - t) {
            ct += (xs[i] - mean) * (xs[i + t] - mean);
        }
        ct /= (n - t) as f64;
        let rho = ct / c0;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (t as f64) >= 5.0 * tau {
            break;
        }
    }
    tau.max(0.5)
}

/// Solve cosh(m * (T/2 - t)) / cosh(m * (T/2 - (t+1))) = r for m > 0 via bisection.
fn solve_periodic_cosh_mass(c_t: f64, c_tp1: f64, t: usize, nt: usize) -> f64 {
    if !c_t.is_finite() || !c_tp1.is_finite() || c_t <= 0.0 || c_tp1 <= 0.0 || c_t <= c_tp1 {
        return f64::NAN;
    }
    let r = c_t / c_tp1;
    let half = 0.5 * (nt as f64);
    let a = half - (t as f64);
    let b = half - ((t + 1) as f64);
    if a <= 0.0 || b < 0.0 {
        return r.ln();
    }
    let f = |m: f64| -> f64 { (m * a).cosh() / (m * b).cosh() - r };
    let mut lo = 1e-5;
    let mut hi = 12.0;
    if f(lo) >= 0.0 || f(hi) <= 0.0 {
        return r.ln();
    }
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Compute connected 0++ or zero-VEV 2++ correlator C(dt) for dt in 0..=nt/2 from samples.
fn compute_correlator(samples: &[Vec<f64>], subtract_vev: bool, nt: usize) -> Vec<f64> {
    let n_meas = samples.len();
    let max_dt = nt / 2;
    let mut vev = 0.0;
    if subtract_vev {
        for s in samples {
            vev += s.iter().sum::<f64>() / (nt as f64);
        }
        vev /= n_meas as f64;
    }
    let mut c = vec![0.0; max_dt + 1];
    for s in samples {
        for dt in 0..=max_dt {
            let mut acc = 0.0;
            for t in 0..nt {
                let t2 = (t + dt) % nt;
                acc += (s[t] - vev) * (s[t2] - vev);
            }
            c[dt] += acc / (nt as f64);
        }
    }
    for dt in 0..=max_dt {
        c[dt] /= n_meas as f64;
    }
    c
}

#[derive(Clone)]
struct SmearChannelResult {
    n_smear: usize,
    c0pp: Vec<f64>,
    c0pp_err: Vec<f64>,
    m0pp_t01: f64,
    m0pp_t01_err: f64,
    m0pp_t12: f64,
    m0pp_t12_err: f64,
    m0pp_t23: f64,
    m0pp_t23_err: f64,
    c2pp: Vec<f64>,
    c2pp_err: Vec<f64>,
    m2pp_t01: f64,
    m2pp_t01_err: f64,
    m2pp_t12: f64,
    m2pp_t12_err: f64,
}

fn analyze_smeared_channel(
    n_smear: usize,
    o0_samples: &[Vec<f64>],
    o2_channels: &[Vec<Vec<f64>>],
    nt: usize,
) -> SmearChannelResult {
    let n_meas = o0_samples.len();
    let max_dt = nt / 2;
    let nb = 10usize.min(n_meas).max(2);
    let bs = (n_meas / nb).max(1);

    let full_c0 = compute_correlator(o0_samples, true, nt);
    let mut full_c2 = vec![0.0; max_dt + 1];
    for ch in o2_channels {
        let cc = compute_correlator(ch, false, nt);
        for dt in 0..=max_dt {
            full_c2[dt] += cc[dt] / (o2_channels.len() as f64);
        }
    }

    let mut jk_c0 = vec![Vec::with_capacity(nb); max_dt + 1];
    let mut jk_c2 = vec![Vec::with_capacity(nb); max_dt + 1];
    let mut jk_m0_01 = Vec::new();
    let mut jk_m0_12 = Vec::new();
    let mut jk_m0_23 = Vec::new();
    let mut jk_m2_01 = Vec::new();
    let mut jk_m2_12 = Vec::new();

    for b in 0..nb {
        let lo = b * bs;
        let hi = (lo + bs).min(n_meas);
        let sub0: Vec<Vec<f64>> = o0_samples
            .iter()
            .enumerate()
            .filter(|&(i, _)| i < lo || i >= hi)
            .map(|(_, v)| v.clone())
            .collect();
        let c0 = compute_correlator(&sub0, true, nt);
        for dt in 0..=max_dt {
            jk_c0[dt].push(c0[dt]);
        }
        if max_dt >= 1 {
            let m = solve_periodic_cosh_mass(c0[0], c0[1], 0, nt);
            if m.is_finite() { jk_m0_01.push(m); }
        }
        if max_dt >= 2 {
            let m = solve_periodic_cosh_mass(c0[1], c0[2], 1, nt);
            if m.is_finite() { jk_m0_12.push(m); }
        }
        if max_dt >= 3 {
            let m = solve_periodic_cosh_mass(c0[2], c0[3], 2, nt);
            if m.is_finite() { jk_m0_23.push(m); }
        }

        let mut c2 = vec![0.0; max_dt + 1];
        for ch in o2_channels {
            let sub2: Vec<Vec<f64>> = ch
                .iter()
                .enumerate()
                .filter(|&(i, _)| i < lo || i >= hi)
                .map(|(_, v)| v.clone())
                .collect();
            let cc = compute_correlator(&sub2, false, nt);
            for dt in 0..=max_dt {
                c2[dt] += cc[dt] / (o2_channels.len() as f64);
            }
        }
        for dt in 0..=max_dt {
            jk_c2[dt].push(c2[dt]);
        }
        if max_dt >= 1 {
            let m = solve_periodic_cosh_mass(c2[0], c2[1], 0, nt);
            if m.is_finite() { jk_m2_01.push(m); }
        }
        if max_dt >= 2 {
            let m = solve_periodic_cosh_mass(c2[1], c2[2], 1, nt);
            if m.is_finite() { jk_m2_12.push(m); }
        }
    }

    let jk_err = |vals: &[f64]| -> f64 {
        if vals.len() < 2 {
            return f64::NAN;
        }
        let m = vals.iter().sum::<f64>() / (vals.len() as f64);
        let var: f64 = vals.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()
            * ((vals.len() as f64 - 1.0) / (vals.len() as f64));
        var.sqrt()
    };

    let c0pp_err: Vec<f64> = (0..=max_dt).map(|dt| jk_err(&jk_c0[dt])).collect();
    let c2pp_err: Vec<f64> = (0..=max_dt).map(|dt| jk_err(&jk_c2[dt])).collect();

    let m0pp_t01 = if max_dt >= 1 { solve_periodic_cosh_mass(full_c0[0], full_c0[1], 0, nt) } else { f64::NAN };
    let m0pp_t12 = if max_dt >= 2 && full_c0[1] > 0.0 && full_c0[2] > 0.0 {
        solve_periodic_cosh_mass(full_c0[1], full_c0[2], 1, nt)
    } else {
        f64::NAN
    };
    let m0pp_t23 = if max_dt >= 3 && full_c0[2] > 0.0 && full_c0[3] > 0.0 {
        solve_periodic_cosh_mass(full_c0[2], full_c0[3], 2, nt)
    } else {
        f64::NAN
    };
    let m2pp_t01 = if max_dt >= 1 { solve_periodic_cosh_mass(full_c2[0], full_c2[1], 0, nt) } else { f64::NAN };
    let m2pp_t12 = if max_dt >= 2 && full_c2[1] > 0.0 && full_c2[2] > 0.0 {
        solve_periodic_cosh_mass(full_c2[1], full_c2[2], 1, nt)
    } else {
        f64::NAN
    };

    SmearChannelResult {
        n_smear,
        c0pp: full_c0,
        c0pp_err,
        m0pp_t01,
        m0pp_t01_err: if m0pp_t01.is_finite() { jk_err(&jk_m0_01) } else { f64::NAN },
        m0pp_t12,
        m0pp_t12_err: if m0pp_t12.is_finite() { jk_err(&jk_m0_12) } else { f64::NAN },
        m0pp_t23,
        m0pp_t23_err: if m0pp_t23.is_finite() { jk_err(&jk_m0_23) } else { f64::NAN },
        c2pp: full_c2,
        c2pp_err,
        m2pp_t01,
        m2pp_t01_err: if m2pp_t01.is_finite() { jk_err(&jk_m2_01) } else { f64::NAN },
        m2pp_t12,
        m2pp_t12_err: if m2pp_t12.is_finite() { jk_err(&jk_m2_12) } else { f64::NAN },
    }
}

/// Extract t_0 / a^2 by linear interpolation of <t^2 E(t)> crossing target.
fn interpolate_t0(times: &[f64], t2e_mean: &[f64], target: f64) -> f64 {
    for i in 1..times.len() {
        let y0 = t2e_mean[i - 1];
        let y1 = t2e_mean[i];
        if y0 <= target && y1 >= target && (y1 - y0).abs() > 1e-15 {
            let frac = (target - y0) / (y1 - y0);
            return times[i - 1] + frac * (times[i] - times[i - 1]);
        }
    }
    // Fallback: if target was slightly above max reached, linear extrapolation from last two points if positive slope
    let k = times.len();
    if k >= 2 {
        let slope = (t2e_mean[k - 1] - t2e_mean[k - 2]) / (times[k - 1] - times[k - 2]);
        if slope > 1e-9 && t2e_mean[k - 1] > 0.5 * target {
            return times[k - 1] + (target - t2e_mean[k - 1]) / slope;
        }
    }
    f64::NAN
}

// =================================================================================================
// 9. JOB SPECIFICATION & EXECUTION
// =================================================================================================

#[derive(Clone)]
struct JobSpec {
    lattice: &'static str,
    group: &'static str,
    size: usize,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    meas_sep: usize,
    n_or_per_hb: usize,
    n_flow_samples: usize,
    flow_eps: f64,
    flow_max_steps: usize,
    is_smoke: bool,
    seed: u64,
}

struct FlowPoint {
    t: f64,
    t2_e_mean: f64,
    t2_e_err: f64,
}

struct JobResult {
    lattice: &'static str,
    group: &'static str,
    size: usize,
    beta: f64,
    n_meas: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    plaq_tau_int: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: &'static str,
    sigma_a2: f64,
    sigma_a2_err: f64,
    sigma_a2_source: &'static str,
    wilson_flow_target: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    wilson_flow_monotonic: bool,
    wilson_flow_curve: Vec<FlowPoint>,
    smear_levels: Vec<SmearChannelResult>,
    best_m0pp: f64,
    best_m0pp_err: f64,
    selected_t_window: &'static str,
    selected_n_smear: usize,
    selected_snr: f64,
    best_m2pp: f64,
    best_m2pp_err: f64,
    selected_m2pp_t_window: &'static str,
    selected_m2pp_n_smear: usize,
    selected_m2pp_snr: f64,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
    ratio_m2pp_m0pp: f64,
    ratio_m2pp_m0pp_err: f64,
    product_m0pp_sqrt_t0: f64,
    product_m0pp_sqrt_t0_err: f64,
    product_sqrt_t0_sigma: f64,
    electric_flux_u1_beta: f64,
    electric_flux_strong_coupling_sigma0: f64,
    electric_flux_peierls_threshold: f64,
    electric_flux_exceeds_peierls: bool,
    vortex_bare_single_plaq_delta_s: f64,
    vortex_bare_single_plaq_f_v: f64,
    vortex_bare_single_plaq_f_v_err: f64,
    vortex_coclosed_sheet_n_plaq: usize,
    vortex_coclosed_sheet_total_f_v: f64,
    vortex_coclosed_sheet_total_f_v_err: f64,
    vortex_coclosed_sheet_f_v_per_area: f64,
    vortex_coclosed_sheet_f_v_per_area_err: f64,
    vortex_coclosed_sheet_f_v_fwd: f64,
    vortex_coclosed_sheet_f_v_fwd_err: f64,
    vortex_coclosed_sheet_f_v_rev: f64,
    vortex_coclosed_sheet_f_v_rev_err: f64,
    vortex_coclosed_sheet_hysteresis: f64,
    vortex_coclosed_sheet_hysteresis_z: f64,
}

struct DeconfinedVortexControl {
    lattice: &'static str,
    group: &'static str,
    size: usize,
    beta: f64,
    phase_regime: &'static str,
    plaq_mean: f64,
    polyakov_abs_mean: f64,
    vortex_coclosed_sheet_n_plaq: usize,
    ti: VortexTiResult,
    significance_sigma: f64,
    elapsed_sec: f64,
}

fn eval_creutz_rt(w_samples: &[Vec<Vec<f64>>], r_idx: usize, t_idx: usize, area_factor: f64) -> (f64, f64) {
    let n = w_samples.len();
    let r_max = w_samples[0].len();
    if r_idx >= r_max || t_idx >= r_max {
        return (f64::NAN, f64::NAN);
    }
    let compute = |subset: &[&Vec<Vec<f64>>]| -> f64 {
        let mut avg = vec![vec![0.0; r_max]; r_max];
        for w in subset {
            for r in 0..r_max {
                for t in 0..r_max {
                    avg[r][t] += w[r][t];
                }
            }
        }
        let inv = 1.0 / (subset.len() as f64);
        for r in 0..r_max {
            for t in 0..r_max {
                avg[r][t] *= inv;
            }
        }
        let w_rt = avg[r_idx][t_idx];
        let w_rm1_tm1 = if r_idx > 0 && t_idx > 0 { avg[r_idx - 1][t_idx - 1] } else { 1.0 };
        let w_r_tm1 = if t_idx > 0 { avg[r_idx][t_idx - 1] } else { 1.0 };
        let w_rm1_t = if r_idx > 0 { avg[r_idx - 1][t_idx] } else { 1.0 };
        let num = w_rt * w_rm1_tm1;
        let den = w_r_tm1 * w_rm1_t;
        if num > 0.0 && den > 0.0 {
            -(num / den).ln() / area_factor
        } else {
            f64::NAN
        }
    };
    let all_refs: Vec<&Vec<Vec<f64>>> = w_samples.iter().collect();
    let full = compute(&all_refs);
    let nb = 10usize.min(n).max(2);
    let bs = (n / nb).max(1);
    let mut jks = Vec::new();
    for b in 0..nb {
        let lo = b * bs;
        let hi = (lo + bs).min(n);
        let sub: Vec<&Vec<Vec<f64>>> = w_samples
            .iter()
            .enumerate()
            .filter(|&(i, _)| i < lo || i >= hi)
            .map(|(_, w)| w)
            .collect();
        let v = compute(&sub);
        if v.is_finite() {
            jks.push(v);
        }
    }
    let err = if jks.len() >= 2 {
        let m = jks.iter().sum::<f64>() / (jks.len() as f64);
        let var: f64 = jks.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()
            * ((jks.len() as f64 - 1.0) / (jks.len() as f64));
        var.sqrt()
    } else {
        f64::NAN
    };
    (full, err)
}

/// Extract short-distance effective Creutz string-tension proxy sigma * a^2 from APE-4 smeared
/// spatial-temporal Wilson loops: prefer chi(2, 3) when clean (err / val < 0.35), else chi(2, 2),
/// else chi(1, 2) / chi(1, 1). Because short-distance Creutz ratios retain the Luscher Coulomb
/// term, this proxy gives a lower m_{0++}/sqrt(sigma) than asymptotic continuum (~3.5);
/// m_{0++} * sqrt(t_0) from Luscher Wilson gradient flow is the primary continuum-limit observable.
fn extract_creutz_sigma(w_samples: &[Vec<Vec<f64>>], area_factor: f64) -> (f64, f64, &'static str) {
    let r_max = w_samples[0].len();
    if r_max >= 3 {
        let (v23, e23) = eval_creutz_rt(w_samples, 1, 2, area_factor);
        if v23.is_finite() && v23 > 0.0 && e23.is_finite() && e23 > 0.0 && e23 / v23 < 0.35 {
            return (v23, e23, "ape4_chi23");
        }
    }
    if r_max >= 2 {
        let (v22, e22) = eval_creutz_rt(w_samples, 1, 1, area_factor);
        if v22.is_finite() && v22 > 0.0 {
            return (v22, e22, "ape4_chi22");
        }
        let (v12, e12) = eval_creutz_rt(w_samples, 0, 1, area_factor);
        if v12.is_finite() && v12 > 0.0 {
            return (v12, e12, "ape4_chi12");
        }
    }
    let (v11, e11) = eval_creutz_rt(w_samples, 0, 0, area_factor);
    (v11, e11, "ape4_chi11")
}

struct SelectedMass {
    val: f64,
    err: f64,
    t_window: &'static str,
    n_smear: usize,
    snr: f64,
}

fn select_channel_mass(levels: &[SmearChannelResult], is_2pp: bool, max_mass: f64) -> SelectedMass {
    let get_12 = |lvl: &SmearChannelResult| -> (f64, f64) {
        if is_2pp {
            (lvl.m2pp_t12, lvl.m2pp_t12_err)
        } else {
            (lvl.m0pp_t12, lvl.m0pp_t12_err)
        }
    };
    let get_01 = |lvl: &SmearChannelResult| -> (f64, f64) {
        if is_2pp {
            (lvl.m2pp_t01, lvl.m2pp_t01_err)
        } else {
            (lvl.m0pp_t01, lvl.m0pp_t01_err)
        }
    };

    // Priority 1: APE-smeared (n_smear >= 4, highest smearing first) t = 1 -> 2 ONLY when err / val < 0.35
    for lvl in levels.iter().rev() {
        if lvl.n_smear < 4 {
            continue;
        }
        let (v, e) = get_12(lvl);
        if v.is_finite() && e.is_finite() && v > 0.05 && v < max_mass && e > 0.0 && e / v < 0.35 {
            return SelectedMass {
                val: v,
                err: e,
                t_window: "1->2",
                n_smear: lvl.n_smear,
                snr: v / e,
            };
        }
    }

    // Priority 2: APE-smeared (n_smear in {4, 8}) t = 0 -> 1 with highest SNR (val / err)
    let mut best: Option<SelectedMass> = None;
    for lvl in levels {
        if lvl.n_smear < 4 {
            continue;
        }
        let (v, e) = get_01(lvl);
        if v.is_finite() && e.is_finite() && v > 0.05 && v < max_mass && e > 0.0 {
            let snr = v / e;
            let take = match &best {
                None => true,
                Some(prev) => snr > prev.snr,
            };
            if take {
                best = Some(SelectedMass {
                    val: v,
                    err: e,
                    t_window: "0->1",
                    n_smear: lvl.n_smear,
                    snr,
                });
            }
        }
    }
    if let Some(sel) = best {
        return sel;
    }

    // Priority 3: Last-resort unsmeared t = 0 -> 1 fallback (only for coarse smoke runs)
    for lvl in levels {
        let (v, e) = get_01(lvl);
        if v.is_finite() && e.is_finite() && v > 0.05 && v < max_mass && e > 0.0 {
            return SelectedMass {
                val: v,
                err: e,
                t_window: "0->1",
                n_smear: lvl.n_smear,
                snr: v / e,
            };
        }
    }

    SelectedMass {
        val: f64::NAN,
        err: f64::NAN,
        t_window: "none",
        n_smear: 0,
        snr: f64::NAN,
    }
}

fn select_best_glueball(levels: &[SmearChannelResult]) -> (SelectedMass, SelectedMass) {
    (
        select_channel_mass(levels, false, 6.0),
        select_channel_mass(levels, true, 8.0),
    )
}

/// Lockstep unbiased adaptive Wilson gradient flow across all sampled configurations.
/// Integrates every configuration identically step-by-step up to `flow_max_steps`, stopping early
/// once `step >= min_steps` and both the ensemble mean (`>= 1.25 * target`) and every leave-one-out
/// jackknife mean (`>= 1.15 * target`) have cleanly crossed `G::FLOW_TARGET`.
fn run_adaptive_wilson_flow<G, FStep, FEnergy>(
    mut flow_configs: Vec<Vec<G>>,
    flow_eps: f64,
    flow_max_steps: usize,
    mut rk3_step: FStep,
    mut energy_density: FEnergy,
) -> (f64, f64, bool, Vec<FlowPoint>)
where
    G: GaugeGroup,
    FStep: FnMut(&mut [G], f64),
    FEnergy: FnMut(&[G]) -> f64,
{
    let n_samples = flow_configs.len();
    let target = G::FLOW_TARGET;
    let stop_mean_target = 1.25 * target;
    let stop_jk_target = 1.15 * target;
    let min_steps = 12usize.min(flow_max_steps);

    let mut flow_curves: Vec<Vec<f64>> = (0..n_samples)
        .map(|_| {
            let mut c = Vec::with_capacity(flow_max_steps + 1);
            c.push(0.0);
            c
        })
        .collect();

    let mut step_vals = Vec::with_capacity(n_samples);
    for step in 1..=flow_max_steps {
        let t = (step as f64) * flow_eps;
        step_vals.clear();
        for (i, cfg) in flow_configs.iter_mut().enumerate() {
            rk3_step(cfg, flow_eps);
            let e = energy_density(cfg);
            let t2e = t * t * e;
            flow_curves[i].push(t2e);
            step_vals.push(t2e);
        }
        if step >= min_steps && n_samples > 0 {
            let sum: f64 = step_vals.iter().sum();
            let mean = sum / (n_samples as f64);
            let min_jk = if n_samples >= 2 {
                let max_val = step_vals
                    .iter()
                    .copied()
                    .fold(f64::NEG_INFINITY, f64::max);
                (sum - max_val) / ((n_samples - 1) as f64)
            } else {
                mean
            };
            if mean >= stop_mean_target && min_jk >= stop_jk_target {
                break;
            }
        }
    }

    let n_steps = flow_curves.first().map(|c| c.len() - 1).unwrap_or(0);
    let times: Vec<f64> = (0..=n_steps).map(|k| (k as f64) * flow_eps).collect();
    let mut t2e_mean = vec![0.0; n_steps + 1];
    let mut t2e_err = vec![0.0; n_steps + 1];
    for k in 0..=n_steps {
        let vals: Vec<f64> = flow_curves.iter().map(|c| c[k]).collect();
        let (mn, er) = jackknife_mean_err(&vals, vals.len().min(8));
        t2e_mean[k] = mn;
        t2e_err[k] = er;
    }
    let wilson_flow_t0 = interpolate_t0(&times, &t2e_mean, target);
    let mut jk_t0 = Vec::new();
    if flow_curves.len() >= 2 {
        for drop in 0..flow_curves.len() {
            let mut sub_mean = vec![0.0; n_steps + 1];
            for (i, c) in flow_curves.iter().enumerate() {
                if i == drop {
                    continue;
                }
                for k in 0..=n_steps {
                    sub_mean[k] += c[k];
                }
            }
            let inv = 1.0 / ((flow_curves.len() - 1) as f64);
            for v in &mut sub_mean {
                *v *= inv;
            }
            let t0_j = interpolate_t0(&times, &sub_mean, target);
            if t0_j.is_finite() {
                jk_t0.push(t0_j);
            }
        }
    }
    let wilson_flow_t0_err = if jk_t0.len() >= 2 {
        let m = jk_t0.iter().sum::<f64>() / (jk_t0.len() as f64);
        let var: f64 = jk_t0
            .iter()
            .map(|&v| (v - m) * (v - m))
            .sum::<f64>()
            * ((jk_t0.len() as f64 - 1.0) / (jk_t0.len() as f64));
        var.sqrt()
    } else {
        f64::NAN
    };
    // Check pre-finite-volume-saturation monotonicity of <t^2 E(t)> on t <= max(t_0, 0.5),
    // prior to sqrt(8 t) > L / 2 finite-volume torus wraparound.
    let mut wilson_flow_monotonic = true;
    for k in 1..=n_steps {
        if t2e_mean[k] + 1e-9 < t2e_mean[k - 1] && times[k] <= wilson_flow_t0.max(0.5) {
            wilson_flow_monotonic = false;
        }
    }
    let stride = (n_steps / 10).max(1);
    let mut curve_indices: Vec<usize> = (0..=n_steps).step_by(stride).collect();
    if curve_indices.last().copied() != Some(n_steps) {
        curve_indices.push(n_steps);
    }
    let wilson_flow_curve: Vec<FlowPoint> = curve_indices
        .into_iter()
        .map(|k| FlowPoint {
            t: times[k],
            t2_e_mean: t2e_mean[k],
            t2_e_err: t2e_err[k],
        })
        .collect();

    (
        wilson_flow_t0,
        wilson_flow_t0_err,
        wilson_flow_monotonic,
        wilson_flow_curve,
    )
}

fn run_d4_job<G: GaugeGroup>(spec: &JobSpec) -> JobResult {
    let t_start = Instant::now();
    let lat = D4Lattice::new(spec.size);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links = vec![G::identity(); lat.vol * 12];
    for l in &mut links {
        *l = G::random_hot(&mut rng);
    }

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or_per_hb {
            lat.sweep_overrelax(&mut links);
        }
    }

    let smear_steps = [0usize, 4, 8];
    let alpha_ape = 0.5;
    let r_max = if spec.size >= 6 { 3 } else { 2 };

    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut w_loops = Vec::with_capacity(spec.n_meas);
    let mut bare_vortex_ds = Vec::with_capacity(spec.n_meas);
    let mut bare_vortex_w = Vec::with_capacity(spec.n_meas);

    let mut o0_by_smear: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(spec.n_meas); smear_steps.len()];
    let mut o2_by_smear: Vec<Vec<Vec<Vec<f64>>>> =
        vec![vec![Vec::with_capacity(spec.n_meas); 3]; smear_steps.len()];

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_configs: Vec<Vec<G>> = Vec::with_capacity(spec.n_flow_samples);

    for m in 0..spec.n_meas {
        for _ in 0..spec.meas_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or_per_hb {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaqs.push(lat.avg_plaquette(&links));
        polys.push(lat.measure_polyakov_abs(&links));
        let (vds, vw) = lat.measure_bare_vortex_single_plaq(&links, spec.beta);
        bare_vortex_ds.push(vds);
        bare_vortex_w.push(vw);

        // Incremental APE spatial smearing: 0 -> 4 -> 8 (measure APE-4 spatial-temporal Wilson loops at steps == 4)
        let mut smeared = links.clone();
        let mut prev_s = 0usize;
        for (si, &steps) in smear_steps.iter().enumerate() {
            if steps > prev_s {
                smeared = lat.ape_smear_spatial(&smeared, alpha_ape, steps - prev_s);
                prev_s = steps;
            }
            if steps == 4 {
                w_loops.push(lat.measure_st_rhombus_wilson_loops(&smeared, r_max));
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&smeared);
            o0_by_smear[si].push(o0);
            for ch in 0..3 {
                o2_by_smear[si][ch].push(o2[ch].clone());
            }
        }

        if m % flow_stride == 0 && flow_configs.len() < spec.n_flow_samples {
            flow_configs.push(links.clone());
        }
    }

    // Exact two-leg equilibrium Gauss-Legendre thermodynamic integration on the verified coclosed D4 dual 2-cycle
    let mut ti_rng = Rng::from_seed(spec.seed.wrapping_add(77_777));
    let vortex_ti = lat.measure_coclosed_vortex_ti(&links, spec.beta, spec.is_smoke, &mut ti_rng);

    let (plaq_mean, plaq_err) = jackknife_mean_err(&plaqs, 10);
    let plaq_tau_int = madras_sokal_tau_int(&plaqs);
    let (poly_mean, poly_err) = jackknife_mean_err(&polys, 10);
    let phase_regime = if poly_mean < 0.15 {
        "confined"
    } else {
        "deconfined_or_small_vol"
    };

    let (sigma_a2, sigma_a2_err, sigma_a2_source) = extract_creutz_sigma(&w_loops, 3.0f64.sqrt());

    // Adaptive lockstep Wilson flow analysis
    let (wilson_flow_t0, wilson_flow_t0_err, wilson_flow_monotonic, wilson_flow_curve) =
        run_adaptive_wilson_flow(
            flow_configs,
            spec.flow_eps,
            spec.flow_max_steps,
            |fl, eps| lat.wilson_flow_rk3_step(fl, eps),
            |fl| lat.flow_energy_density(fl),
        );

    let smear_levels: Vec<SmearChannelResult> = smear_steps
        .iter()
        .enumerate()
        .map(|(si, &ns)| analyze_smeared_channel(ns, &o0_by_smear[si], &o2_by_smear[si], spec.size))
        .collect();
    let (sel0, sel2) = select_best_glueball(&smear_levels);

    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err) =
        if sel0.val.is_finite() && sigma_a2.is_finite() && sigma_a2 > 0.0 {
            let val = sel0.val / sigma_a2.sqrt();
            let rel_m = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_s = if sigma_a2_err.is_finite() { 0.5 * sigma_a2_err / sigma_a2 } else { 0.0 };
            (val, val * rel_m.hypot(rel_s))
        } else {
            (f64::NAN, f64::NAN)
        };
    let (ratio_m2pp_m0pp, ratio_m2pp_m0pp_err) =
        if sel0.val.is_finite() && sel0.val > 0.0 && sel2.val.is_finite() {
            let val = sel2.val / sel0.val;
            let rel_0 = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_2 = if sel2.err.is_finite() { sel2.err / sel2.val } else { 0.0 };
            (val, val * rel_0.hypot(rel_2))
        } else {
            (f64::NAN, f64::NAN)
        };
    let (product_m0pp_sqrt_t0, product_m0pp_sqrt_t0_err) =
        if sel0.val.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
            let val = sel0.val * wilson_flow_t0.sqrt();
            let rel_m = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_t = if wilson_flow_t0_err.is_finite() {
                0.5 * wilson_flow_t0_err / wilson_flow_t0
            } else {
                0.0
            };
            (val, val * rel_m.hypot(rel_t))
        } else {
            (f64::NAN, f64::NAN)
        };
    let product_sqrt_t0_sigma =
        if sigma_a2.is_finite() && sigma_a2 > 0.0 && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
            (wilson_flow_t0 * sigma_a2).sqrt()
        } else {
            f64::NAN
        };

    // Exact electric-flux strong-coupling Peierls tension sigma_0(beta) = -ln u_1(beta) vs ln(24)
    let electric_flux_u1_beta = G::strong_coupling_u1(spec.beta);
    let electric_flux_strong_coupling_sigma0 = -electric_flux_u1_beta.ln();
    let electric_flux_peierls_threshold = 24.0f64.ln();
    let electric_flux_exceeds_peierls =
        electric_flux_strong_coupling_sigma0 > electric_flux_peierls_threshold;

    // Bare single-plaquette twist (explicitly NOT a confinement certificate)
    let (vortex_bare_single_plaq_delta_s, _) = jackknife_mean_err(&bare_vortex_ds, 10);
    let (vw_mean, vw_err) = jackknife_mean_err(&bare_vortex_w, 10);
    let vortex_bare_single_plaq_f_v = if vw_mean > 0.0 { -vw_mean.ln() } else { f64::NAN };
    let vortex_bare_single_plaq_f_v_err = if vw_mean > 0.0 { vw_err / vw_mean } else { f64::NAN };

    JobResult {
        lattice: "D4",
        group: G::name(),
        size: spec.size,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t_start.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        plaq_tau_int,
        polyakov_abs_mean: poly_mean,
        polyakov_abs_err: poly_err,
        phase_regime,
        sigma_a2,
        sigma_a2_err,
        sigma_a2_source,
        wilson_flow_target: G::FLOW_TARGET,
        wilson_flow_t0,
        wilson_flow_t0_err,
        wilson_flow_monotonic,
        wilson_flow_curve,
        smear_levels,
        best_m0pp: sel0.val,
        best_m0pp_err: sel0.err,
        selected_t_window: sel0.t_window,
        selected_n_smear: sel0.n_smear,
        selected_snr: sel0.snr,
        best_m2pp: sel2.val,
        best_m2pp_err: sel2.err,
        selected_m2pp_t_window: sel2.t_window,
        selected_m2pp_n_smear: sel2.n_smear,
        selected_m2pp_snr: sel2.snr,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        product_m0pp_sqrt_t0,
        product_m0pp_sqrt_t0_err,
        product_sqrt_t0_sigma,
        electric_flux_u1_beta,
        electric_flux_strong_coupling_sigma0,
        electric_flux_peierls_threshold,
        electric_flux_exceeds_peierls,
        vortex_bare_single_plaq_delta_s,
        vortex_bare_single_plaq_f_v,
        vortex_bare_single_plaq_f_v_err,
        vortex_coclosed_sheet_n_plaq: lat.vortex_stack.len(),
        vortex_coclosed_sheet_total_f_v: vortex_ti.total_fv,
        vortex_coclosed_sheet_total_f_v_err: vortex_ti.total_fv_err,
        vortex_coclosed_sheet_f_v_per_area: vortex_ti.fv_per_area,
        vortex_coclosed_sheet_f_v_per_area_err: vortex_ti.fv_per_area_err,
        vortex_coclosed_sheet_f_v_fwd: vortex_ti.fv_fwd,
        vortex_coclosed_sheet_f_v_fwd_err: vortex_ti.fv_fwd_err,
        vortex_coclosed_sheet_f_v_rev: vortex_ti.fv_rev,
        vortex_coclosed_sheet_f_v_rev_err: vortex_ti.fv_rev_err,
        vortex_coclosed_sheet_hysteresis: vortex_ti.hysteresis,
        vortex_coclosed_sheet_hysteresis_z: vortex_ti.hysteresis_z,
    }
}

fn run_z4_job<G: GaugeGroup>(spec: &JobSpec) -> JobResult {
    let t_start = Instant::now();
    let lat = Z4Lattice::new(spec.size);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links = vec![G::identity(); lat.vol * 4];
    for l in &mut links {
        *l = G::random_hot(&mut rng);
    }

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or_per_hb {
            lat.sweep_overrelax(&mut links);
        }
    }

    let smear_steps = [0usize, 4, 8];
    let alpha_ape = 0.5;
    let r_max = if spec.size >= 6 { 3 } else { 2 };

    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut w_loops = Vec::with_capacity(spec.n_meas);
    let mut bare_vortex_ds = Vec::with_capacity(spec.n_meas);
    let mut bare_vortex_w = Vec::with_capacity(spec.n_meas);

    let mut o0_by_smear: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(spec.n_meas); smear_steps.len()];
    let mut o2_by_smear: Vec<Vec<Vec<Vec<f64>>>> =
        vec![vec![Vec::with_capacity(spec.n_meas); 2]; smear_steps.len()];

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_configs: Vec<Vec<G>> = Vec::with_capacity(spec.n_flow_samples);

    for m in 0..spec.n_meas {
        for _ in 0..spec.meas_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or_per_hb {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaqs.push(lat.avg_plaquette(&links));
        polys.push(lat.measure_polyakov_abs(&links));
        let (vds, vw) = lat.measure_bare_vortex_single_plaq(&links, spec.beta);
        bare_vortex_ds.push(vds);
        bare_vortex_w.push(vw);

        let mut smeared = links.clone();
        let mut prev_s = 0usize;
        for (si, &steps) in smear_steps.iter().enumerate() {
            if steps > prev_s {
                smeared = lat.ape_smear_spatial(&smeared, alpha_ape, steps - prev_s);
                prev_s = steps;
            }
            if steps == 4 {
                w_loops.push(lat.measure_st_wilson_loops(&smeared, r_max));
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&smeared);
            o0_by_smear[si].push(o0);
            for ch in 0..2 {
                o2_by_smear[si][ch].push(o2[ch].clone());
            }
        }

        if m % flow_stride == 0 && flow_configs.len() < spec.n_flow_samples {
            flow_configs.push(links.clone());
        }
    }

    let mut ti_rng = Rng::from_seed(spec.seed.wrapping_add(77_777));
    let vortex_ti = lat.measure_coclosed_vortex_ti(&links, spec.beta, spec.is_smoke, &mut ti_rng);

    let (plaq_mean, plaq_err) = jackknife_mean_err(&plaqs, 10);
    let plaq_tau_int = madras_sokal_tau_int(&plaqs);
    let (poly_mean, poly_err) = jackknife_mean_err(&polys, 10);
    let phase_regime = if poly_mean < 0.15 {
        "confined"
    } else {
        "deconfined_or_small_vol"
    };

    let (sigma_a2, sigma_a2_err, sigma_a2_source) = extract_creutz_sigma(&w_loops, 1.0);

    let (wilson_flow_t0, wilson_flow_t0_err, wilson_flow_monotonic, wilson_flow_curve) =
        run_adaptive_wilson_flow(
            flow_configs,
            spec.flow_eps,
            spec.flow_max_steps,
            |fl, eps| lat.wilson_flow_rk3_step(fl, eps),
            |fl| lat.flow_energy_density(fl),
        );

    let smear_levels: Vec<SmearChannelResult> = smear_steps
        .iter()
        .enumerate()
        .map(|(si, &ns)| analyze_smeared_channel(ns, &o0_by_smear[si], &o2_by_smear[si], spec.size))
        .collect();
    let (sel0, sel2) = select_best_glueball(&smear_levels);

    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err) =
        if sel0.val.is_finite() && sigma_a2.is_finite() && sigma_a2 > 0.0 {
            let val = sel0.val / sigma_a2.sqrt();
            let rel_m = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_s = if sigma_a2_err.is_finite() { 0.5 * sigma_a2_err / sigma_a2 } else { 0.0 };
            (val, val * rel_m.hypot(rel_s))
        } else {
            (f64::NAN, f64::NAN)
        };
    let (ratio_m2pp_m0pp, ratio_m2pp_m0pp_err) =
        if sel0.val.is_finite() && sel0.val > 0.0 && sel2.val.is_finite() {
            let val = sel2.val / sel0.val;
            let rel_0 = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_2 = if sel2.err.is_finite() { sel2.err / sel2.val } else { 0.0 };
            (val, val * rel_0.hypot(rel_2))
        } else {
            (f64::NAN, f64::NAN)
        };
    let (product_m0pp_sqrt_t0, product_m0pp_sqrt_t0_err) =
        if sel0.val.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
            let val = sel0.val * wilson_flow_t0.sqrt();
            let rel_m = if sel0.err.is_finite() { sel0.err / sel0.val } else { 0.0 };
            let rel_t = if wilson_flow_t0_err.is_finite() {
                0.5 * wilson_flow_t0_err / wilson_flow_t0
            } else {
                0.0
            };
            (val, val * rel_m.hypot(rel_t))
        } else {
            (f64::NAN, f64::NAN)
        };
    let product_sqrt_t0_sigma =
        if sigma_a2.is_finite() && sigma_a2 > 0.0 && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
            (wilson_flow_t0 * sigma_a2).sqrt()
        } else {
            f64::NAN
        };

    // Exact electric-flux strong-coupling Peierls tension sigma_0(beta) = -ln u_1(beta) vs ln(8)
    let electric_flux_u1_beta = G::strong_coupling_u1(spec.beta);
    let electric_flux_strong_coupling_sigma0 = -electric_flux_u1_beta.ln();
    let electric_flux_peierls_threshold = 8.0f64.ln();
    let electric_flux_exceeds_peierls =
        electric_flux_strong_coupling_sigma0 > electric_flux_peierls_threshold;

    // Bare single-plaquette twist (explicitly NOT a confinement certificate)
    let (vortex_bare_single_plaq_delta_s, _) = jackknife_mean_err(&bare_vortex_ds, 10);
    let (vw_mean, vw_err) = jackknife_mean_err(&bare_vortex_w, 10);
    let vortex_bare_single_plaq_f_v = if vw_mean > 0.0 { -vw_mean.ln() } else { f64::NAN };
    let vortex_bare_single_plaq_f_v_err = if vw_mean > 0.0 { vw_err / vw_mean } else { f64::NAN };

    JobResult {
        lattice: "Z4",
        group: G::name(),
        size: spec.size,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t_start.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        plaq_tau_int,
        polyakov_abs_mean: poly_mean,
        polyakov_abs_err: poly_err,
        phase_regime,
        sigma_a2,
        sigma_a2_err,
        sigma_a2_source,
        wilson_flow_target: G::FLOW_TARGET,
        wilson_flow_t0,
        wilson_flow_t0_err,
        wilson_flow_monotonic,
        wilson_flow_curve,
        smear_levels,
        best_m0pp: sel0.val,
        best_m0pp_err: sel0.err,
        selected_t_window: sel0.t_window,
        selected_n_smear: sel0.n_smear,
        selected_snr: sel0.snr,
        best_m2pp: sel2.val,
        best_m2pp_err: sel2.err,
        selected_m2pp_t_window: sel2.t_window,
        selected_m2pp_n_smear: sel2.n_smear,
        selected_m2pp_snr: sel2.snr,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        product_m0pp_sqrt_t0,
        product_m0pp_sqrt_t0_err,
        product_sqrt_t0_sigma,
        electric_flux_u1_beta,
        electric_flux_strong_coupling_sigma0,
        electric_flux_peierls_threshold,
        electric_flux_exceeds_peierls,
        vortex_bare_single_plaq_delta_s,
        vortex_bare_single_plaq_f_v,
        vortex_bare_single_plaq_f_v_err,
        vortex_coclosed_sheet_n_plaq: lat.vortex_stack.len(),
        vortex_coclosed_sheet_total_f_v: vortex_ti.total_fv,
        vortex_coclosed_sheet_total_f_v_err: vortex_ti.total_fv_err,
        vortex_coclosed_sheet_f_v_per_area: vortex_ti.fv_per_area,
        vortex_coclosed_sheet_f_v_per_area_err: vortex_ti.fv_per_area_err,
        vortex_coclosed_sheet_f_v_fwd: vortex_ti.fv_fwd,
        vortex_coclosed_sheet_f_v_fwd_err: vortex_ti.fv_fwd_err,
        vortex_coclosed_sheet_f_v_rev: vortex_ti.fv_rev,
        vortex_coclosed_sheet_f_v_rev_err: vortex_ti.fv_rev_err,
        vortex_coclosed_sheet_hysteresis: vortex_ti.hysteresis,
        vortex_coclosed_sheet_hysteresis_z: vortex_ti.hysteresis_z,
    }
}

/// Positive control benchmark verifying that the exact same two-leg equilibrium Gauss-Legendre TI
/// estimator detects a strongly positive center-vortex free energy (F_v >> 0) in the deconfined
/// weak-coupling phase on both Z4 and D4 (confirming sensitivity to both phases of the 't Hooft
/// center-vortex order parameter). Both L = 4 SU(2) controls use full 8-node quadrature (< 0.5 s).
fn run_deconfined_vortex_controls() -> Vec<DeconfinedVortexControl> {
    let mut controls = Vec::with_capacity(2);

    // Control 1: Z4 SU(2) L = 4, beta = 3.20 (deeply deconfined since beta_c(N_t = 4) ~ 2.299)
    {
        let t0 = Instant::now();
        let size = 4usize;
        let beta = 3.20f64;
        let lat = Z4Lattice::new(size);
        let mut rng = Rng::from_seed(980_001);
        let mut links: Vec<Quat> = (0..(lat.vol * 4)).map(|_| Quat::random_hot(&mut rng)).collect();
        for _ in 0..120 {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            lat.sweep_overrelax(&mut links);
        }
        let mut plaq_sum = 0.0;
        let mut poly_sum = 0.0;
        let n_diag = 32usize;
        for _ in 0..n_diag {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            plaq_sum += lat.avg_plaquette(&links);
            poly_sum += lat.measure_polyakov_abs(&links);
        }
        let plaq_mean = plaq_sum / (n_diag as f64);
        let polyakov_abs_mean = poly_sum / (n_diag as f64);
        let mut ti_rng = Rng::from_seed(980_101);
        let ti = lat.measure_coclosed_vortex_ti(&links, beta, false, &mut ti_rng);
        let significance_sigma = if ti.total_fv_err > 1e-15 {
            ti.total_fv / ti.total_fv_err
        } else {
            f64::NAN
        };
        controls.push(DeconfinedVortexControl {
            lattice: "Z4",
            group: "SU(2)",
            size,
            beta,
            phase_regime: if polyakov_abs_mean >= 0.15 {
                "deconfined"
            } else {
                "confined"
            },
            plaq_mean,
            polyakov_abs_mean,
            vortex_coclosed_sheet_n_plaq: lat.vortex_stack.len(),
            ti,
            significance_sigma,
            elapsed_sec: t0.elapsed().as_secs_f64(),
        });
    }

    // Control 2: D4 SU(2) L = 4, beta = 1.90 (deeply deconfined weak-coupling control on D4)
    {
        let t0 = Instant::now();
        let size = 4usize;
        let beta = 1.90f64;
        let lat = D4Lattice::new(size);
        let mut rng = Rng::from_seed(980_002);
        let mut links: Vec<Quat> = (0..(lat.vol * 12)).map(|_| Quat::random_hot(&mut rng)).collect();
        for _ in 0..120 {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            lat.sweep_overrelax(&mut links);
        }
        let mut plaq_sum = 0.0;
        let mut poly_sum = 0.0;
        let n_diag = 32usize;
        for _ in 0..n_diag {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            plaq_sum += lat.avg_plaquette(&links);
            poly_sum += lat.measure_polyakov_abs(&links);
        }
        let plaq_mean = plaq_sum / (n_diag as f64);
        let polyakov_abs_mean = poly_sum / (n_diag as f64);
        let mut ti_rng = Rng::from_seed(980_102);
        let ti = lat.measure_coclosed_vortex_ti(&links, beta, false, &mut ti_rng);
        let significance_sigma = if ti.total_fv_err > 1e-15 {
            ti.total_fv / ti.total_fv_err
        } else {
            f64::NAN
        };
        controls.push(DeconfinedVortexControl {
            lattice: "D4",
            group: "SU(2)",
            size,
            beta,
            phase_regime: if polyakov_abs_mean >= 0.15 {
                "deconfined"
            } else {
                "confined"
            },
            plaq_mean,
            polyakov_abs_mean,
            vortex_coclosed_sheet_n_plaq: lat.vortex_stack.len(),
            ti,
            significance_sigma,
            elapsed_sec: t0.elapsed().as_secs_f64(),
        });
    }

    controls
}

fn execute_job(spec: &JobSpec) -> JobResult {
    match (spec.lattice, spec.group) {
        ("D4", "SU(2)") => run_d4_job::<Quat>(spec),
        ("D4", "SU(3)") => run_d4_job::<Su3>(spec),
        ("Z4", "SU(2)") => run_z4_job::<Quat>(spec),
        ("Z4", "SU(3)") => run_z4_job::<Su3>(spec),
        _ => panic!("Unsupported job spec"),
    }
}

fn build_jobs(mode: &str) -> Vec<JobSpec> {
    let mut jobs = Vec::new();
    let mut seed = 900_001u64;
    let is_smoke = mode == "smoke";
    let mut push = |lattice: &'static str,
                    group: &'static str,
                    size: usize,
                    beta: f64,
                    n_therm: usize,
                    n_meas: usize,
                    meas_sep: usize,
                    n_or: usize,
                    n_flow: usize,
                    flow_eps: f64,
                    flow_max_steps: usize| {
        seed += 137;
        jobs.push(JobSpec {
            lattice,
            group,
            size,
            beta,
            n_therm,
            n_meas,
            meas_sep,
            n_or_per_hb: n_or,
            n_flow_samples: n_flow,
            flow_eps,
            flow_max_steps,
            is_smoke,
            seed,
        });
    };

    if is_smoke {
        // Fast < 2s local verification sweep on L = 4 covering D4/Z4 x SU(2)/SU(3)
        push("D4", "SU(2)", 4, 1.25, 10, 32, 1, 2, 4, 0.05, 30);
        push("Z4", "SU(2)", 4, 2.15, 10, 32, 1, 2, 4, 0.05, 30);
        push("D4", "SU(3)", 4, 3.42, 12, 32, 1, 2, 3, 0.05, 34);
        push("Z4", "SU(3)", 4, 5.45, 12, 32, 1, 2, 3, 0.05, 34);
        return jobs;
    }

    // High-statistics multi-core scaling sweep (24 confined ensembles across L = 6 and L = 8).
    // SU(2): n_meas = 900, meas_sep = 4; Z4 SU(3): n_meas = 360; D4 SU(3): n_meas = 180, meas_sep = 4.
    // Every L = 8 scaling point sits cleanly in 0.25 <= t_0/a^2 <= 1.80 (sqrt(8 t_0) < L/2).
    for &beta in &[1.28, 1.34, 1.39] {
        push("D4", "SU(2)", 6, beta, 40, 900, 4, 3, 10, 0.05, 70);
    }
    for &beta in &[1.33, 1.38, 1.42] {
        push("D4", "SU(2)", 8, beta, 40, 900, 4, 3, 10, 0.05, 76);
    }
    for &beta in &[2.20, 2.28, 2.35] {
        push("Z4", "SU(2)", 6, beta, 40, 900, 4, 3, 10, 0.05, 70);
    }
    for &beta in &[2.25, 2.35, 2.42] {
        push("Z4", "SU(2)", 8, beta, 40, 900, 4, 3, 10, 0.05, 76);
    }
    for &beta in &[3.42, 3.47, 3.52] {
        push("D4", "SU(3)", 6, beta, 35, 180, 4, 2, 8, 0.05, 70);
    }
    for &beta in &[3.46, 3.50, 3.54] {
        push("D4", "SU(3)", 8, beta, 35, 180, 4, 2, 8, 0.05, 76);
    }
    for &beta in &[5.55, 5.65, 5.75] {
        push("Z4", "SU(3)", 6, beta, 35, 360, 4, 2, 8, 0.05, 70);
    }
    for &beta in &[5.65, 5.75, 5.85] {
        push("Z4", "SU(3)", 8, beta, 35, 360, 4, 2, 8, 0.05, 76);
    }

    jobs
}

// =================================================================================================
// 10. INVERSE-VARIANCE WEIGHTED CONTINUUM EXTRAPOLATION (a^2 / t_0 -> 0) & JSON SERIALIZATION
// =================================================================================================

struct ContinuumFit {
    lattice: &'static str,
    group: &'static str,
    n_points: usize,
    fit_volume_min: usize,
    m0pp_sqrt_t0_continuum_a2: f64,
    m0pp_sqrt_t0_continuum_a2_err: f64,
    m0pp_sqrt_t0_slope_a2: f64,
    m0pp_sqrt_t0_chi2_dof_a2: f64,
    m0pp_sqrt_t0_continuum_a4: f64,
    m0pp_sqrt_t0_continuum_a4_err: f64,
    m0pp_sqrt_sigma_continuum_a2: f64,
    m0pp_sqrt_sigma_continuum_a2_err: f64,
    m2pp_m0pp_continuum_a2: f64,
    m2pp_m0pp_continuum_a2_err: f64,
}

struct UniversalityCheck {
    group: &'static str,
    d4_m0pp_sqrt_t0: f64,
    d4_m0pp_sqrt_t0_err: f64,
    z4_m0pp_sqrt_t0: f64,
    z4_m0pp_sqrt_t0_err: f64,
    tension_sigma: f64,
    compatible_within_2p5_sigma: bool,
}

/// Inverse-variance weighted linear least squares y = intercept + slope * x with weights w_i = 1 / err_i^2.
/// Returns (intercept, intercept_err, slope, chi2_dof).
fn linear_wls_intercept_slope(xs: &[f64], ys: &[f64], errs: &[f64]) -> (f64, f64, f64, f64) {
    let n = xs.len();
    if n == 0 {
        return (f64::NAN, f64::NAN, f64::NAN, f64::NAN);
    }
    let weights: Vec<f64> = errs
        .iter()
        .map(|&e| {
            if e.is_finite() && e > 1e-12 {
                1.0 / (e * e)
            } else {
                1.0
            }
        })
        .collect();
    if n == 1 {
        let e0 = if errs[0].is_finite() && errs[0] > 0.0 {
            errs[0]
        } else {
            f64::NAN
        };
        return (ys[0], e0, 0.0, 0.0);
    }
    let mut s = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..n {
        let w = weights[i];
        s += w;
        sx += w * xs[i];
        sy += w * ys[i];
        sxx += w * xs[i] * xs[i];
        sxy += w * xs[i] * ys[i];
    }
    let det = s * sxx - sx * sx;
    if det <= 1e-18 {
        return (sy / s, (1.0 / s).sqrt(), 0.0, 0.0);
    }
    let intercept = (sxx * sy - sx * sxy) / det;
    let slope = (s * sxy - sx * sy) / det;
    let intercept_err = (sxx / det).max(0.0).sqrt();
    let chi2: f64 = (0..n)
        .map(|i| {
            let r = ys[i] - (intercept + slope * xs[i]);
            weights[i] * r * r
        })
        .sum();
    let chi2_dof = if n > 2 { chi2 / ((n - 2) as f64) } else { 0.0 };
    (intercept, intercept_err, slope, chi2_dof)
}

fn compute_continuum_fits(results: &[JobResult]) -> (Vec<ContinuumFit>, Vec<UniversalityCheck>) {
    let mut fits = Vec::new();
    for &lat in &["D4", "Z4"] {
        for &grp in &["SU(2)", "SU(3)"] {
            // Strictly prefer L >= 8 points in the scaling window (t_0 / a^2 >= 0.25) so L = 6 finite-size
            // effects never bias the continuum intercept; gracefully fall back only for L = 4 smoke runs.
            let l8_scaling: Vec<&JobResult> = results
                .iter()
                .filter(|r| {
                    r.lattice == lat
                        && r.group == grp
                        && r.size >= 8
                        && r.wilson_flow_t0.is_finite()
                        && r.wilson_flow_t0 >= 0.25
                        && r.product_m0pp_sqrt_t0.is_finite()
                        && r.product_m0pp_sqrt_t0_err.is_finite()
                        && r.product_m0pp_sqrt_t0_err > 0.0
                })
                .collect();
            let (pts, fit_volume_min): (Vec<&JobResult>, usize) = if l8_scaling.len() >= 2 {
                (l8_scaling, 8)
            } else {
                let any_pts: Vec<&JobResult> = results
                    .iter()
                    .filter(|r| {
                        r.lattice == lat
                            && r.group == grp
                            && r.wilson_flow_t0.is_finite()
                            && r.wilson_flow_t0 > 0.0
                            && r.product_m0pp_sqrt_t0.is_finite()
                    })
                    .collect();
                let min_l = any_pts.iter().map(|r| r.size).min().unwrap_or(0);
                (any_pts, min_l)
            };

            let xs_a2: Vec<f64> = pts.iter().map(|r| 1.0 / r.wilson_flow_t0).collect();
            let xs_a4: Vec<f64> = xs_a2.iter().map(|&x| x * x).collect();
            let ys_t0: Vec<f64> = pts.iter().map(|r| r.product_m0pp_sqrt_t0).collect();
            let es_t0: Vec<f64> = pts.iter().map(|r| r.product_m0pp_sqrt_t0_err).collect();
            let (int_t0_a2, err_t0_a2, slp_t0_a2, chi2_t0_a2) =
                linear_wls_intercept_slope(&xs_a2, &ys_t0, &es_t0);
            let (int_t0_a4, err_t0_a4, _, _) =
                linear_wls_intercept_slope(&xs_a4, &ys_t0, &es_t0);

            let sig_pts: Vec<(f64, f64, f64)> = pts
                .iter()
                .filter(|r| r.ratio_m0pp_sqrt_sigma.is_finite() && r.ratio_m0pp_sqrt_sigma_err.is_finite() && r.ratio_m0pp_sqrt_sigma_err > 0.0)
                .map(|r| (1.0 / r.wilson_flow_t0, r.ratio_m0pp_sqrt_sigma, r.ratio_m0pp_sqrt_sigma_err))
                .collect();
            let sig_x: Vec<f64> = sig_pts.iter().map(|p| p.0).collect();
            let sig_y: Vec<f64> = sig_pts.iter().map(|p| p.1).collect();
            let sig_e: Vec<f64> = sig_pts.iter().map(|p| p.2).collect();
            let (int_sig, err_sig, _, _) = linear_wls_intercept_slope(&sig_x, &sig_y, &sig_e);

            let r2_pts: Vec<(f64, f64, f64)> = pts
                .iter()
                .filter(|r| r.ratio_m2pp_m0pp.is_finite() && r.ratio_m2pp_m0pp_err.is_finite() && r.ratio_m2pp_m0pp_err > 0.0)
                .map(|r| (1.0 / r.wilson_flow_t0, r.ratio_m2pp_m0pp, r.ratio_m2pp_m0pp_err))
                .collect();
            let r2_x: Vec<f64> = r2_pts.iter().map(|p| p.0).collect();
            let r2_y: Vec<f64> = r2_pts.iter().map(|p| p.1).collect();
            let r2_e: Vec<f64> = r2_pts.iter().map(|p| p.2).collect();
            let (int_r2, err_r2, _, _) = linear_wls_intercept_slope(&r2_x, &r2_y, &r2_e);

            fits.push(ContinuumFit {
                lattice: lat,
                group: grp,
                n_points: pts.len(),
                fit_volume_min,
                m0pp_sqrt_t0_continuum_a2: int_t0_a2,
                m0pp_sqrt_t0_continuum_a2_err: err_t0_a2,
                m0pp_sqrt_t0_slope_a2: slp_t0_a2,
                m0pp_sqrt_t0_chi2_dof_a2: chi2_t0_a2,
                m0pp_sqrt_t0_continuum_a4: int_t0_a4,
                m0pp_sqrt_t0_continuum_a4_err: err_t0_a4,
                m0pp_sqrt_sigma_continuum_a2: int_sig,
                m0pp_sqrt_sigma_continuum_a2_err: err_sig,
                m2pp_m0pp_continuum_a2: int_r2,
                m2pp_m0pp_continuum_a2_err: err_r2,
            });
        }
    }

    let mut univ = Vec::new();
    for &grp in &["SU(2)", "SU(3)"] {
        let d4 = fits.iter().find(|f| f.lattice == "D4" && f.group == grp).unwrap();
        let z4 = fits.iter().find(|f| f.lattice == "Z4" && f.group == grp).unwrap();
        let comb_err = d4.m0pp_sqrt_t0_continuum_a2_err.hypot(z4.m0pp_sqrt_t0_continuum_a2_err);
        let tension = if comb_err.is_finite()
            && comb_err > 0.0
            && d4.m0pp_sqrt_t0_continuum_a2.is_finite()
            && z4.m0pp_sqrt_t0_continuum_a2.is_finite()
        {
            (d4.m0pp_sqrt_t0_continuum_a2 - z4.m0pp_sqrt_t0_continuum_a2).abs() / comb_err
        } else {
            f64::NAN
        };
        univ.push(UniversalityCheck {
            group: grp,
            d4_m0pp_sqrt_t0: d4.m0pp_sqrt_t0_continuum_a2,
            d4_m0pp_sqrt_t0_err: d4.m0pp_sqrt_t0_continuum_a2_err,
            z4_m0pp_sqrt_t0: z4.m0pp_sqrt_t0_continuum_a2,
            z4_m0pp_sqrt_t0_err: z4.m0pp_sqrt_t0_continuum_a2_err,
            tension_sigma: tension,
            compatible_within_2p5_sigma: tension.is_finite() && tension <= 2.5,
        });
    }

    (fits, univ)
}

fn clean_zero(v: f64) -> f64 {
    if v == 0.0 || v.abs() < 1e-300 {
        0.0
    } else {
        v
    }
}

fn fmt_f64(v: f64) -> String {
    if v.is_finite() {
        let c = clean_zero(v);
        format!("{c:.10e}")
    } else {
        "null".to_string()
    }
}

fn fmt_f64_vec(vs: &[f64]) -> String {
    let parts: Vec<String> = vs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn serialize_json(
    mode: &str,
    threads: usize,
    total_sec: f64,
    st: &SelfTestReport,
    results: &[JobResult],
    fits: &[ContinuumFit],
    univ: &[UniversalityCheck],
    deconfined_controls: &[DeconfinedVortexControl],
) -> String {
    let mut s = String::with_capacity(163_840);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe-ym-continuum-p9-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {:.4},\n", clean_zero(total_sec)));
    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!(
        "    \"max_staple_identity_err\": {:.6e},\n",
        clean_zero(st.max_staple_identity_err)
    ));
    s.push_str(&format!(
        "    \"max_gauge_invariance_err\": {:.6e},\n",
        clean_zero(st.max_gauge_invariance_err)
    ));
    s.push_str(&format!(
        "    \"max_overrelax_delta_s\": {:.6e},\n",
        clean_zero(st.max_overrelax_delta_s)
    ));
    s.push_str(&format!(
        "    \"max_ape_smear_gauge_err\": {:.6e},\n",
        clean_zero(st.max_ape_smear_gauge_err)
    ));
    s.push_str(&format!(
        "    \"max_wilson_flow_gauge_err\": {:.6e},\n",
        clean_zero(st.max_wilson_flow_gauge_err)
    ));
    s.push_str(&format!(
        "    \"max_su3_im_twist_err\": {:.6e},\n",
        clean_zero(st.max_su3_im_twist_err)
    ));
    s.push_str(&format!(
        "    \"coclosed_vortex_max_coboundary_err\": {},\n",
        st.coclosed_vortex_max_coboundary_err
    ));
    s.push_str(&format!(
        "    \"coclosed_vortex_self_test_passed\": {}\n",
        st.coclosed_vortex_self_test_passed
    ));
    s.push_str("  },\n");
    s.push_str("  \"tier_c_honest_boundary\": {\n");
    s.push_str("    \"clay_millennium_proved\": false,\n");
    s.push_str("    \"proved_at_fixed_a\": \"D4 reflection positivity with finite-state OS factorization, exact O(a^2) tree-level rotational symmetry cancellation, and fixed-a strong-coupling electric-flux Peierls gap propagation when sigma_0(beta) > ln(24)\",\n");
    s.push_str("    \"vortex_vs_electric_flux_duality\": \"Electric-flux Wilson surfaces obey a strong-coupling Peierls suppression bound sigma_0(beta) > ln(z) that breaks down in the weak-coupling scaling window. Dual magnetic center vortices condense and percolate in the confined phase (thick-vortex free energy F_v(L) -> 0 exponentially with L^2, measured via two-leg equilibrium Gauss-Legendre thermodynamic integration on a coclosed dual 2-cycle and contrasted with weak-coupling deconfined controls where F_v >> 0), whereas bare single-plaquette twist growth f_v^{bare}(beta) > ln(z) occurs trivially at large beta even in massless U(1) and is not a confinement certificate.\",\n");
    s.push_str("    \"wilson_flow_monotonic_window\": \"wilson_flow_monotonic checks pre-finite-volume-saturation monotonicity of <t^2 E(t)> on t <= max(t_0, 0.5) prior to sqrt(8 t) > L / 2 finite-volume wraparound.\",\n");
    s.push_str("    \"creutz_sigma_proxy_note\": \"sigma_a2 extracted via APE-4 smeared Creutz ratios (ape4_chi23 / ape4_chi22) is a short-distance effective Creutz proxy retaining the Luscher Coulomb contribution, which lowers m_{0++}/sqrt(sigma) relative to the asymptotic continuum ratio (~3.5); m_{0++} * sqrt(t_0) from Luscher Wilson gradient flow is the primary continuum-limit observable.\",\n");
    s.push_str("    \"remaining_analytic_gap\": \"Proving unconditionally that renormalized continuum string tension sigma_eff(a)/a^2 >= sigma_phys > 0 and physical mass gap Delta(a)/a >= m > 0 survive uniformly as a -> 0 (beta -> infinity) remains the open Clay Millennium problem.\"\n");
    s.push_str("  },\n");
    s.push_str("  \"deconfined_vortex_controls\": [\n");
    for (idx, c) in deconfined_controls.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", c.lattice));
        s.push_str(&format!("      \"group\": \"{}\",\n", c.group));
        s.push_str(&format!("      \"size\": {},\n", c.size));
        s.push_str(&format!("      \"beta\": {:.6},\n", clean_zero(c.beta)));
        s.push_str(&format!("      \"phase_regime\": \"{}\",\n", c.phase_regime));
        s.push_str(&format!("      \"elapsed_sec\": {:.4},\n", clean_zero(c.elapsed_sec)));
        s.push_str(&format!("      \"plaq_mean\": {},\n", fmt_f64(c.plaq_mean)));
        s.push_str(&format!("      \"polyakov_abs_mean\": {},\n", fmt_f64(c.polyakov_abs_mean)));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_n_plaq\": {},\n",
            c.vortex_coclosed_sheet_n_plaq
        ));
        s.push_str("      \"vortex_coclosed_sheet_method\": \"two_leg_equilibrium_gauss_legendre_ti\",\n");
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_total_f_v\": {},\n",
            fmt_f64(c.ti.total_fv)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_total_f_v_err\": {},\n",
            fmt_f64(c.ti.total_fv_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_per_area\": {},\n",
            fmt_f64(c.ti.fv_per_area)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_per_area_err\": {},\n",
            fmt_f64(c.ti.fv_per_area_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_fwd\": {},\n",
            fmt_f64(c.ti.fv_fwd)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_fwd_err\": {},\n",
            fmt_f64(c.ti.fv_fwd_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_rev\": {},\n",
            fmt_f64(c.ti.fv_rev)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_rev_err\": {},\n",
            fmt_f64(c.ti.fv_rev_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_hysteresis\": {},\n",
            fmt_f64(c.ti.hysteresis)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_hysteresis_z\": {},\n",
            fmt_f64(c.ti.hysteresis_z)
        ));
        s.push_str(&format!(
            "      \"significance_sigma\": {}\n",
            fmt_f64(c.significance_sigma)
        ));
        let comma = if idx + 1 < deconfined_controls.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ],\n");
    s.push_str("  \"continuum_universality_checks\": [\n");
    for (idx, u) in univ.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"group\": \"{}\",\n", u.group));
        s.push_str(&format!("      \"d4_m0pp_sqrt_t0\": {},\n", fmt_f64(u.d4_m0pp_sqrt_t0)));
        s.push_str(&format!("      \"d4_m0pp_sqrt_t0_err\": {},\n", fmt_f64(u.d4_m0pp_sqrt_t0_err)));
        s.push_str(&format!("      \"z4_m0pp_sqrt_t0\": {},\n", fmt_f64(u.z4_m0pp_sqrt_t0)));
        s.push_str(&format!("      \"z4_m0pp_sqrt_t0_err\": {},\n", fmt_f64(u.z4_m0pp_sqrt_t0_err)));
        s.push_str(&format!("      \"tension_sigma\": {},\n", fmt_f64(u.tension_sigma)));
        s.push_str(&format!(
            "      \"compatible_within_2p5_sigma\": {}\n",
            u.compatible_within_2p5_sigma
        ));
        let comma = if idx + 1 < univ.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ],\n");
    s.push_str("  \"continuum_extrapolations\": [\n");
    for (idx, f) in fits.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", f.lattice));
        s.push_str(&format!("      \"group\": \"{}\",\n", f.group));
        s.push_str(&format!("      \"n_points\": {},\n", f.n_points));
        s.push_str(&format!("      \"fit_volume_min\": {},\n", f.fit_volume_min));
        s.push_str("      \"fit_method\": \"inverse_variance_wls\",\n");
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a2_err\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a2_err)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_slope_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_slope_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_chi2_dof_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_chi2_dof_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a4\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a4)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a4_err\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a4_err)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_sigma_continuum_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_sigma_continuum_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_sigma_continuum_a2_err\": {},\n",
            fmt_f64(f.m0pp_sqrt_sigma_continuum_a2_err)
        ));
        s.push_str(&format!(
            "      \"m2pp_m0pp_continuum_a2\": {},\n",
            fmt_f64(f.m2pp_m0pp_continuum_a2)
        ));
        s.push_str(&format!(
            "      \"m2pp_m0pp_continuum_a2_err\": {}\n",
            fmt_f64(f.m2pp_m0pp_continuum_a2_err)
        ));
        let comma = if idx + 1 < fits.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ],\n");
    s.push_str("  \"runs\": [\n");
    for (idx, r) in results.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", r.lattice));
        s.push_str(&format!("      \"group\": \"{}\",\n", r.group));
        s.push_str(&format!("      \"size\": {},\n", r.size));
        s.push_str(&format!("      \"beta\": {:.6},\n", clean_zero(r.beta)));
        s.push_str(&format!("      \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("      \"elapsed_sec\": {:.4},\n", clean_zero(r.elapsed_sec)));
        s.push_str(&format!("      \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("      \"plaq_err\": {},\n", fmt_f64(r.plaq_err)));
        s.push_str(&format!("      \"plaq_tau_int\": {},\n", fmt_f64(r.plaq_tau_int)));
        s.push_str(&format!("      \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("      \"polyakov_abs_err\": {},\n", fmt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("      \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("      \"sigma_a2\": {},\n", fmt_f64(r.sigma_a2)));
        s.push_str(&format!("      \"sigma_a2_err\": {},\n", fmt_f64(r.sigma_a2_err)));
        s.push_str(&format!("      \"sigma_a2_source\": \"{}\",\n", r.sigma_a2_source));
        s.push_str(&format!("      \"wilson_flow_target\": {:.4},\n", clean_zero(r.wilson_flow_target)));
        s.push_str(&format!("      \"wilson_flow_t0\": {},\n", fmt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("      \"wilson_flow_t0_err\": {},\n", fmt_f64(r.wilson_flow_t0_err)));
        s.push_str(&format!("      \"wilson_flow_monotonic\": {},\n", r.wilson_flow_monotonic));
        s.push_str("      \"wilson_flow_curve\": [");
        for (fi, fp) in r.wilson_flow_curve.iter().enumerate() {
            let c = if fi + 1 < r.wilson_flow_curve.len() { ", " } else { "" };
            s.push_str(&format!(
                "{{\"t\": {:.4}, \"t2_e\": {}, \"t2_e_err\": {}}}{c}",
                clean_zero(fp.t),
                fmt_f64(fp.t2_e_mean),
                fmt_f64(fp.t2_e_err)
            ));
        }
        s.push_str("],\n");
        s.push_str("      \"ape_smear_levels\": [\n");
        for (si, sl) in r.smear_levels.iter().enumerate() {
            let c = if si + 1 < r.smear_levels.len() { "," } else { "" };
            s.push_str("        {\n");
            s.push_str(&format!("          \"n_smear\": {},\n", sl.n_smear));
            s.push_str(&format!("          \"c0pp\": {},\n", fmt_f64_vec(&sl.c0pp)));
            s.push_str(&format!("          \"c0pp_err\": {},\n", fmt_f64_vec(&sl.c0pp_err)));
            s.push_str(&format!("          \"m0pp_t01\": {},\n", fmt_f64(sl.m0pp_t01)));
            s.push_str(&format!("          \"m0pp_t01_err\": {},\n", fmt_f64(sl.m0pp_t01_err)));
            s.push_str(&format!("          \"m0pp_t12\": {},\n", fmt_f64(sl.m0pp_t12)));
            s.push_str(&format!("          \"m0pp_t12_err\": {},\n", fmt_f64(sl.m0pp_t12_err)));
            s.push_str(&format!("          \"m0pp_t23\": {},\n", fmt_f64(sl.m0pp_t23)));
            s.push_str(&format!("          \"m0pp_t23_err\": {},\n", fmt_f64(sl.m0pp_t23_err)));
            s.push_str(&format!("          \"c2pp\": {},\n", fmt_f64_vec(&sl.c2pp)));
            s.push_str(&format!("          \"c2pp_err\": {},\n", fmt_f64_vec(&sl.c2pp_err)));
            s.push_str(&format!("          \"m2pp_t01\": {},\n", fmt_f64(sl.m2pp_t01)));
            s.push_str(&format!("          \"m2pp_t01_err\": {},\n", fmt_f64(sl.m2pp_t01_err)));
            s.push_str(&format!("          \"m2pp_t12\": {},\n", fmt_f64(sl.m2pp_t12)));
            s.push_str(&format!("          \"m2pp_t12_err\": {}\n", fmt_f64(sl.m2pp_t12_err)));
            s.push_str(&format!("        }}{c}\n"));
        }
        s.push_str("      ],\n");
        s.push_str(&format!("      \"best_m0pp\": {},\n", fmt_f64(r.best_m0pp)));
        s.push_str(&format!("      \"best_m0pp_err\": {},\n", fmt_f64(r.best_m0pp_err)));
        s.push_str(&format!("      \"selected_t_window\": \"{}\",\n", r.selected_t_window));
        s.push_str(&format!("      \"selected_n_smear\": {},\n", r.selected_n_smear));
        s.push_str(&format!("      \"selected_snr\": {},\n", fmt_f64(r.selected_snr)));
        s.push_str(&format!("      \"best_m2pp\": {},\n", fmt_f64(r.best_m2pp)));
        s.push_str(&format!("      \"best_m2pp_err\": {},\n", fmt_f64(r.best_m2pp_err)));
        s.push_str(&format!("      \"selected_m2pp_t_window\": \"{}\",\n", r.selected_m2pp_t_window));
        s.push_str(&format!("      \"selected_m2pp_n_smear\": {},\n", r.selected_m2pp_n_smear));
        s.push_str(&format!("      \"selected_m2pp_snr\": {},\n", fmt_f64(r.selected_m2pp_snr)));
        s.push_str(&format!(
            "      \"ratio_m0pp_sqrt_sigma\": {},\n",
            fmt_f64(r.ratio_m0pp_sqrt_sigma)
        ));
        s.push_str(&format!(
            "      \"ratio_m0pp_sqrt_sigma_err\": {},\n",
            fmt_f64(r.ratio_m0pp_sqrt_sigma_err)
        ));
        s.push_str(&format!(
            "      \"ratio_m2pp_m0pp\": {},\n",
            fmt_f64(r.ratio_m2pp_m0pp)
        ));
        s.push_str(&format!(
            "      \"ratio_m2pp_m0pp_err\": {},\n",
            fmt_f64(r.ratio_m2pp_m0pp_err)
        ));
        s.push_str(&format!(
            "      \"product_m0pp_sqrt_t0\": {},\n",
            fmt_f64(r.product_m0pp_sqrt_t0)
        ));
        s.push_str(&format!(
            "      \"product_m0pp_sqrt_t0_err\": {},\n",
            fmt_f64(r.product_m0pp_sqrt_t0_err)
        ));
        s.push_str(&format!(
            "      \"product_sqrt_t0_sigma\": {},\n",
            fmt_f64(r.product_sqrt_t0_sigma)
        ));
        s.push_str(&format!(
            "      \"electric_flux_u1_beta\": {},\n",
            fmt_f64(r.electric_flux_u1_beta)
        ));
        s.push_str(&format!(
            "      \"electric_flux_strong_coupling_sigma0\": {},\n",
            fmt_f64(r.electric_flux_strong_coupling_sigma0)
        ));
        s.push_str(&format!(
            "      \"electric_flux_peierls_threshold\": {},\n",
            fmt_f64(r.electric_flux_peierls_threshold)
        ));
        s.push_str(&format!(
            "      \"electric_flux_exceeds_peierls\": {},\n",
            r.electric_flux_exceeds_peierls
        ));
        s.push_str(&format!(
            "      \"vortex_bare_single_plaq_delta_s\": {},\n",
            fmt_f64(r.vortex_bare_single_plaq_delta_s)
        ));
        s.push_str(&format!(
            "      \"vortex_bare_single_plaq_f_v\": {},\n",
            fmt_f64(r.vortex_bare_single_plaq_f_v)
        ));
        s.push_str(&format!(
            "      \"vortex_bare_single_plaq_f_v_err\": {},\n",
            fmt_f64(r.vortex_bare_single_plaq_f_v_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_n_plaq\": {},\n",
            r.vortex_coclosed_sheet_n_plaq
        ));
        s.push_str("      \"vortex_coclosed_sheet_method\": \"two_leg_equilibrium_gauss_legendre_ti\",\n");
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_total_f_v\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_total_f_v)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_total_f_v_err\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_total_f_v_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_per_area\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_per_area)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_per_area_err\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_per_area_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_fwd\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_fwd)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_fwd_err\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_fwd_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_rev\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_rev)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_f_v_rev_err\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_f_v_rev_err)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_hysteresis\": {},\n",
            fmt_f64(r.vortex_coclosed_sheet_hysteresis)
        ));
        s.push_str(&format!(
            "      \"vortex_coclosed_sheet_hysteresis_z\": {}\n",
            fmt_f64(r.vortex_coclosed_sheet_hysteresis_z)
        ));
        let comma = if idx + 1 < results.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ]\n");
    s.push_str("}\n");
    s
}

// =================================================================================================
// 11. STRICT CLI ENTRYPOINT (ONLY --mode smoke|full --out <path>)
// =================================================================================================

fn print_usage() {
    eprintln!("Usage: ym-continuum-rust --mode smoke|full --out <path>");
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("[ym-continuum-p9] missing value for --mode");
                    print_usage();
                    std::process::exit(1);
                }
                mode = Some(args[i + 1].clone());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("[ym-continuum-p9] missing value for --out");
                    print_usage();
                    std::process::exit(1);
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                eprintln!("[ym-continuum-p9] invalid argument: {other}");
                print_usage();
                std::process::exit(1);
            }
        }
    }

    let normalized_mode: &'static str = match mode.as_deref() {
        Some("smoke") => "smoke",
        Some("full") => "full",
        Some(other) => {
            eprintln!("[ym-continuum-p9] invalid --mode '{other}' (expected 'smoke' or 'full')");
            print_usage();
            std::process::exit(1);
        }
        None => {
            eprintln!("[ym-continuum-p9] missing required --mode smoke|full");
            print_usage();
            std::process::exit(1);
        }
    };

    let out_file = match out_path {
        Some(p) if !p.is_empty() => p,
        _ => {
            eprintln!("[ym-continuum-p9] missing required --out <path>");
            print_usage();
            std::process::exit(1);
        }
    };

    let t_all = Instant::now();
    let self_tests = run_all_self_tests();
    let jobs = build_jobs(normalized_mode);
    let n_jobs = jobs.len();
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(n_jobs)
        .max(1);

    // Schedule longest jobs first (SU(3) L=8 -> SU(3) L=6 -> SU(2) L=8 -> SU(2) L=6) while preserving output order
    let mut exec_order: Vec<usize> = (0..n_jobs).collect();
    exec_order.sort_by_key(|&idx| {
        let j = &jobs[idx];
        let grp_cost = if j.group == "SU(3)" { 0usize } else { 1usize };
        let lat_cost = if j.lattice == "D4" { 0usize } else { 1usize };
        (grp_cost, usize::MAX - j.size, lat_cost, idx)
    });

    eprintln!(
        "[ym-continuum-p9] self-tests PASS (staple={:.2e}, gauge={:.2e}, overrelax={:.2e}, ape={:.2e}, flow={:.2e}, su3_twist={:.2e}, coclosed_err={}) | mode={} | jobs={} | threads={}",
        self_tests.max_staple_identity_err,
        self_tests.max_gauge_invariance_err,
        self_tests.max_overrelax_delta_s,
        self_tests.max_ape_smear_gauge_err,
        self_tests.max_wilson_flow_gauge_err,
        self_tests.max_su3_im_twist_err,
        self_tests.coclosed_vortex_max_coboundary_err,
        normalized_mode,
        n_jobs,
        threads
    );

    let next_idx = Mutex::new(0usize);
    let results_box: Mutex<Vec<Option<JobResult>>> =
        Mutex::new((0..n_jobs).map(|_| None).collect());

    thread::scope(|scope| {
        for _ in 0..threads {
            scope.spawn(|| loop {
                let ord_pos = {
                    let mut guard = next_idx.lock().unwrap();
                    let cur = *guard;
                    if cur >= n_jobs {
                        break;
                    }
                    *guard = cur + 1;
                    cur
                };
                let job_idx = exec_order[ord_pos];
                let spec = &jobs[job_idx];
                let res = execute_job(spec);
                eprintln!(
                    "  [{:2}/{:2}] {:2} {:5} L={} beta={:.2} | <P>={:.4} tau={:.2} | <|P|>={:.3} [{}] | t0={:.3} | m0++={:.3}({}@s{},snr={:.1}) m2++/m0++={:.2} m0++*sqrt(t0)={:.3} | sig0={:.2}/{:.2} fv_ti={:.3}±{:.3}(/A={:.4},hyst={:.2}z) ({:.1}s)",
                    ord_pos + 1,
                    n_jobs,
                    res.lattice,
                    res.group,
                    res.size,
                    res.beta,
                    res.plaq_mean,
                    res.plaq_tau_int,
                    res.polyakov_abs_mean,
                    res.phase_regime,
                    res.wilson_flow_t0,
                    res.best_m0pp,
                    res.selected_t_window,
                    res.selected_n_smear,
                    res.selected_snr,
                    res.ratio_m2pp_m0pp,
                    res.product_m0pp_sqrt_t0,
                    res.electric_flux_strong_coupling_sigma0,
                    res.electric_flux_peierls_threshold,
                    res.vortex_coclosed_sheet_total_f_v,
                    res.vortex_coclosed_sheet_total_f_v_err,
                    res.vortex_coclosed_sheet_f_v_per_area,
                    res.vortex_coclosed_sheet_hysteresis_z,
                    res.elapsed_sec
                );
                let mut out_guard = results_box.lock().unwrap();
                out_guard[job_idx] = Some(res);
            });
        }
    });

    let deconfined_controls = run_deconfined_vortex_controls();
    for c in &deconfined_controls {
        eprintln!(
            "  [CTRL] {:2} {:5} L={} beta={:.2} | <P>={:.4} <|P|>={:.3} [{}] | fv_ti={:.3}±{:.3} ({:.1}sigma, fwd={:.2}, rev={:.2}, hyst={:.2}z) ({:.2}s)",
            c.lattice,
            c.group,
            c.size,
            c.beta,
            c.plaq_mean,
            c.polyakov_abs_mean,
            c.phase_regime,
            c.ti.total_fv,
            c.ti.total_fv_err,
            c.significance_sigma,
            c.ti.fv_fwd,
            c.ti.fv_rev,
            c.ti.hysteresis_z,
            c.elapsed_sec
        );
    }

    let results: Vec<JobResult> = results_box
        .into_inner()
        .unwrap()
        .into_iter()
        .map(|o| o.unwrap())
        .collect();
    let (fits, univ) = compute_continuum_fits(&results);
    let total_sec = t_all.elapsed().as_secs_f64();
    let json = serialize_json(
        normalized_mode,
        threads,
        total_sec,
        &self_tests,
        &results,
        &fits,
        &univ,
        &deconfined_controls,
    );

    let mut f = File::create(&out_file).expect("Failed to create output JSON file");
    f.write_all(json.as_bytes())
        .expect("Failed to write JSON output");
    eprintln!("[ym-continuum-p9] wrote {out_file} in {total_sec:.2}s");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gauge_staple_overrelax_flow_and_vortex_self_tests_pass() {
        let report = run_all_self_tests();
        assert!(report.all_passed);
        assert!(report.coclosed_vortex_self_test_passed);
        assert!(report.max_staple_identity_err < 1e-12);
        assert!(report.max_gauge_invariance_err < 1e-12);
        assert!(report.max_wilson_flow_gauge_err < 1e-12);
    }

    #[test]
    fn gauss_legendre_and_sort3_parity_exact() {
        assert!(test_gauss_legendre_exact() < 1e-13);
        let (sorted, par) = sort3_with_parity(2, 0, 1);
        assert_eq!(sorted, (0, 1, 2));
        assert_eq!(par, 1);
        let (sorted2, par2) = sort3_with_parity(1, 0, 2);
        assert_eq!(sorted2, (0, 1, 2));
        assert_eq!(par2, -1);
    }
}
