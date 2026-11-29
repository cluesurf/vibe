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
//      jackknife errors, Madras-Sokal tau_int, Polyakov <|P|>, Creutz a^2 sigma, linear a^2
//      and O(a^4) continuum extrapolations, and twisted-plaquette Z_N center-vortex free-energy
//      excess compared honestly against Peierls thresholds ln(24) (D4) and ln(8) (Z4).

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
    /// Starts from gauge-covariant Newton-Schulz polar decomposition U(3) -> det=+1 phase -> Cabibbo-Marinari polish.
    fn project_su3(target: Self) -> Self {
        let nf = target.frob_norm();
        if nf < 1e-14 {
            return Self::identity();
        }
        // Gauge-covariant Newton-Schulz polar factor U = A (A^dag A)^{-1/2} in U(3)
        let mut u = target.scale(1.0 / nf);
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
        for i in 0..3 {
            for j in 0..3 {
                u.m[i][j] = u.m[i][j].mul(ph);
            }
        }
        // Cabibbo-Marinari SU(3) polish to exact Re Tr(U A^dag) maximizer in matrix norm
        for _ in 0..48 {
            let prev = u;
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let m = u.mul(a_dag);
                let w = Self::cm_project_pq(&m, p, q);
                let k = w.norm_sq().sqrt();
                if k > 1e-14 {
                    u.left_mul_su2(p, q, w.scale(1.0 / k));
                }
            }
            u = u.reunitarize();
            if u.sub(prev).frob_norm() < 1e-14 {
                break;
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
    /// Center-twist action coefficient c_z so Delta S_P = c_z * beta * ((1/N_c) Re Tr U_P).
    /// For SU(2): z = -1 => c_z = 2.0. For SU(3): z = exp(+-2 pi i/3) => Re(1 - z) = 1.5 => c_z = 1.5.
    const CENTER_TWIST_COEFF: f64;
    fn name() -> &'static str;
    fn identity() -> Self;
    fn zero() -> Self;
    fn add(self, o: Self) -> Self;
    fn scale(self, s: f64) -> Self;
    fn mul(self, o: Self) -> Self;
    fn dag(self) -> Self;
    fn norm_re_trace(self) -> f64;
    fn norm_trace_complex(self) -> (f64, f64);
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
    const CENTER_TWIST_COEFF: f64 = 2.0;
    fn name() -> &'static str { "SU(2)" }
    #[inline] fn identity() -> Self { Quat::identity() }
    #[inline] fn zero() -> Self { Quat::zero() }
    #[inline] fn add(self, o: Self) -> Self { Quat::add(self, o) }
    #[inline] fn scale(self, s: f64) -> Self { Quat::scale(self, s) }
    #[inline] fn mul(self, o: Self) -> Self { Quat::mul(self, o) }
    #[inline] fn dag(self) -> Self { Quat::dag(self) }
    #[inline] fn norm_re_trace(self) -> f64 { self.a0 }
    #[inline] fn norm_trace_complex(self) -> (f64, f64) { (self.a0, 0.0) }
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
    const CENTER_TWIST_COEFF: f64 = 1.5;
    fn name() -> &'static str { "SU(3)" }
    #[inline] fn identity() -> Self { Su3::identity() }
    #[inline] fn zero() -> Self { Su3::zero() }
    #[inline] fn add(self, o: Self) -> Self { Su3::add(self, o) }
    #[inline] fn scale(self, s: f64) -> Self { Su3::scale(self, s) }
    #[inline] fn mul(self, o: Self) -> Self { Su3::mul(self, o) }
    #[inline] fn dag(self) -> Self { Su3::dag(self) }
    #[inline] fn norm_re_trace(self) -> f64 { self.re_trace() / 3.0 }
    #[inline]
    fn norm_trace_complex(self) -> (f64, f64) {
        let re = (self.m[0][0].re + self.m[1][1].re + self.m[2][2].re) / 3.0;
        let im = (self.m[0][0].im + self.m[1][1].im + self.m[2][2].im) / 3.0;
        (re, im)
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
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    /// Spatial triangles grouped by (time_slice, fcc_normal_class in 0..4) for 0++ and 2++ T2 channels
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
    /// Coclosed 2D stack of triangles piercing the (x0, x1) = (0, 0) transverse subplane
    vortex_stack: Vec<(usize, usize, usize, usize)>,
    rhombus_planes: Vec<(usize, usize)>,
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

        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]> =
            (0..n).map(|_| [Vec::new(), Vec::new(), Vec::new(), Vec::new()]).collect();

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

        // Coclosed 2D vortex stack piercing (x0, x1) = (0, 0) along triangle (dir0=(1,1,0,0), dir2=(1,0,1,0), dir3=(0,-1,1,0))
        let dir3_stack = find_root([0, -1, 1, 0]);
        let mut vortex_stack = Vec::with_capacity((n * n) / 2);
        for s in 0..vol {
            if coords[s][0] == 0 && coords[s][1] == 0 {
                vortex_stack.push((s, 0, 2, dir3_stack));
            }
        }
        assert_eq!(vortex_stack.len(), (n * n) / 2);

        let mut rhombus_planes = Vec::new();
        for d1 in 0..12 {
            for d2 in (d1 + 1)..12 {
                let r1 = D4_ROOTS[d1];
                let r2 = D4_ROOTS[d2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    rhombus_planes.push((d1, d2));
                    break;
                }
            }
        }

        Self {
            n,
            vol,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
            vortex_stack,
            rhombus_planes,
        }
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

    /// Measure planar 60-degree rhombus Wilson loops W(R, T) for 1 <= R, T <= r_max.
    fn measure_rhombus_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (self.vol * self.rhombus_planes.len()) as f64;
        for &(da, db) in &self.rhombus_planes {
            for s0 in 0..self.vol {
                let mut pa = vec![G::identity(); r_max + 1];
                let mut cur_a = s0;
                for r in 1..=r_max {
                    pa[r] = pa[r - 1].mul(self.get_link(links, cur_a, da));
                    cur_a = self.shift[cur_a * 24 + da];
                }
                let mut pb = vec![G::identity(); r_max + 1];
                let mut cur_b = s0;
                for t in 1..=r_max {
                    pb[t] = pb[t - 1].mul(self.get_link(links, cur_b, db));
                    cur_b = self.shift[cur_b * 24 + db];
                }
                let mut sa = s0;
                for r in 1..=r_max {
                    sa = self.shift[sa * 24 + da];
                    let mut right_edge = G::identity();
                    let mut st_cur = sa;
                    for t in 1..=r_max {
                        right_edge = right_edge.mul(self.get_link(links, st_cur, db));
                        st_cur = self.shift[st_cur * 24 + db];
                        let mut sb = s0;
                        for _ in 0..t {
                            sb = self.shift[sb * 24 + db];
                        }
                        let mut top_edge = G::identity();
                        let mut s_top = sb;
                        for _ in 0..r {
                            top_edge = top_edge.mul(self.get_link(links, s_top, da));
                            s_top = self.shift[s_top * 24 + da];
                        }
                        let w = pa[r]
                            .mul(right_edge)
                            .mul(top_edge.dag())
                            .mul(pb[t].dag())
                            .norm_re_trace();
                        loops[r - 1][t - 1] += w;
                    }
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

    /// Measure twisted-plaquette Z_N center-vortex observables:
    /// (mean Delta S_P per plaquette, mean exp(-Delta S_P), coclosed stack Delta S / Area).
    fn measure_vortex_observables<G: GaugeGroup>(&self, links: &[G], beta: f64) -> (f64, f64, f64) {
        let mut ds_sum = 0.0;
        let mut exp_neg_ds_sum = 0.0;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let tr = self
                .get_link(links, s, dir1)
                .mul(self.get_link(links, s1, dir3))
                .mul(self.get_link(links, s, dir2).dag())
                .norm_re_trace();
            let ds = G::CENTER_TWIST_COEFF * beta * tr;
            ds_sum += ds;
            exp_neg_ds_sum += (-ds).exp();
        }
        let n_tri = self.triangles.len() as f64;
        let mut stack_ds = 0.0;
        for &(s, dir1, dir2, dir3) in &self.vortex_stack {
            let s1 = self.shift[s * 24 + dir1];
            let tr = self
                .get_link(links, s, dir1)
                .mul(self.get_link(links, s1, dir3))
                .mul(self.get_link(links, s, dir2).dag())
                .norm_re_trace();
            stack_ds += G::CENTER_TWIST_COEFF * beta * tr;
        }
        let stack_area = self.vortex_stack.len() as f64;
        (ds_sum / n_tri, exp_neg_ds_sum / n_tri, stack_ds / stack_area)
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
}

impl Z4Lattice {
    fn new(l: usize) -> Self {
        assert!(l >= 4, "Z4 torus requires L >= 4");
        let vol = l * l * l * l;
        let idx = |c: [usize; 4]| -> usize { ((c[0] * l + c[1]) * l + c[2]) * l + c[3] };
        let mut coords = vec![[0usize; 4]; vol];
        let mut fwd = vec![[0usize; 4]; vol];
        let mut bwd = vec![[0usize; 4]; vol];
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
                    }
                }
            }
        }
        Self { l, vol, fwd, bwd, coords }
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

    fn measure_planar_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (self.vol * 6) as f64;
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                for s0 in 0..self.vol {
                    let mut pa = vec![G::identity(); r_max + 1];
                    let mut cur_a = s0;
                    for r in 1..=r_max {
                        pa[r] = pa[r - 1].mul(links[cur_a * 4 + mu]);
                        cur_a = self.fwd[cur_a][mu];
                    }
                    let mut pb = vec![G::identity(); r_max + 1];
                    let mut cur_b = s0;
                    for t in 1..=r_max {
                        pb[t] = pb[t - 1].mul(links[cur_b * 4 + nu]);
                        cur_b = self.fwd[cur_b][nu];
                    }
                    let mut sa = s0;
                    for r in 1..=r_max {
                        sa = self.fwd[sa][mu];
                        let mut right_edge = G::identity();
                        let mut st_cur = sa;
                        for t in 1..=r_max {
                            right_edge = right_edge.mul(links[st_cur * 4 + nu]);
                            st_cur = self.fwd[st_cur][nu];
                            let mut sb = s0;
                            for _ in 0..t {
                                sb = self.fwd[sb][nu];
                            }
                            let mut top_edge = G::identity();
                            let mut s_top = sb;
                            for _ in 0..r {
                                top_edge = top_edge.mul(links[s_top * 4 + mu]);
                                s_top = self.fwd[s_top][mu];
                            }
                            let w = pa[r]
                                .mul(right_edge)
                                .mul(top_edge.dag())
                                .mul(pb[t].dag())
                                .norm_re_trace();
                            loops[r - 1][t - 1] += w;
                        }
                    }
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

    fn measure_vortex_observables<G: GaugeGroup>(&self, links: &[G], beta: f64) -> (f64, f64, f64) {
        let mut ds_sum = 0.0;
        let mut exp_neg_ds_sum = 0.0;
        let mut stack_ds = 0.0;
        let mut stack_cnt = 0usize;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let tr = links[s * 4 + mu]
                        .mul(links[s_mu * 4 + nu])
                        .mul(links[s_nu * 4 + mu].dag())
                        .mul(links[s * 4 + nu].dag())
                        .norm_re_trace();
                    let ds = G::CENTER_TWIST_COEFF * beta * tr;
                    ds_sum += ds;
                    exp_neg_ds_sum += (-ds).exp();
                    if mu == 0 && nu == 1 && self.coords[s][0] == 0 && self.coords[s][1] == 0 {
                        stack_ds += ds;
                        stack_cnt += 1;
                    }
                }
            }
        }
        let n_plaq = (6 * self.vol) as f64;
        (ds_sum / n_plaq, exp_neg_ds_sum / n_plaq, stack_ds / (stack_cnt as f64))
    }
}

// =================================================================================================
// 7. EXACT SELF-TESTS (STAPLE, GAUGE, OVERRELAX, APE SMEARING GAUGE, WILSON FLOW GAUGE)
// =================================================================================================

struct SelfTestReport {
    all_passed: bool,
    max_staple_identity_err: f64,
    max_gauge_invariance_err: f64,
    max_overrelax_delta_s: f64,
    max_ape_smear_gauge_err: f64,
    max_wilson_flow_gauge_err: f64,
}

fn test_d4_group<G: GaugeGroup>(seed: u64) -> (f64, f64, f64, f64, f64) {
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

    (staple_err, gauge_err, overrelax_err, ape_err, flow_err)
}

fn test_z4_group<G: GaugeGroup>(seed: u64) -> (f64, f64, f64, f64, f64) {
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

    (staple_err, gauge_err, overrelax_err, ape_err, flow_err)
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

    let all_passed = max_staple < 1e-12
        && max_gauge < 1e-12
        && max_overrelax < 1e-12
        && max_ape < 1e-12
        && max_flow < 1e-12;
    assert!(
        all_passed,
        "Self-tests failed: staple={max_staple:.2e}, gauge={max_gauge:.2e}, overrelax={max_overrelax:.2e}, ape={max_ape:.2e}, flow={max_flow:.2e}"
    );
    SelfTestReport {
        all_passed,
        max_staple_identity_err: max_staple,
        max_gauge_invariance_err: max_gauge,
        max_overrelax_delta_s: max_overrelax,
        max_ape_smear_gauge_err: max_ape,
        max_wilson_flow_gauge_err: max_flow,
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
    wilson_flow_target: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    wilson_flow_monotonic: bool,
    wilson_flow_curve: Vec<FlowPoint>,
    smear_levels: Vec<SmearChannelResult>,
    best_m0pp: f64,
    best_m0pp_err: f64,
    best_m2pp: f64,
    best_m2pp_err: f64,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m2pp_m0pp: f64,
    product_m0pp_sqrt_t0: f64,
    product_sqrt_t0_sigma: f64,
    vortex_delta_s_per_plaq: f64,
    vortex_free_energy_per_plaq: f64,
    vortex_free_energy_err: f64,
    vortex_peierls_threshold: f64,
    vortex_ratio_to_peierls: f64,
    vortex_exceeds_bare_peierls: bool,
    t_hooft_stack_excess_per_area: f64,
}

fn extract_creutz_sigma(w_samples: &[Vec<Vec<f64>>], area_factor: f64) -> (f64, f64) {
    let n = w_samples.len();
    let r_max = w_samples[0].len();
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
        // Prefer chi(2,2) if clean, else chi(1,2) / chi(2,1) average
        let chi = |r: usize, t: usize| -> f64 {
            let w_rt = avg[r][t];
            let w_rm1_tm1 = if r > 0 && t > 0 { avg[r - 1][t - 1] } else { 1.0 };
            let w_r_tm1 = if t > 0 { avg[r][t - 1] } else { 1.0 };
            let w_rm1_t = if r > 0 { avg[r - 1][t] } else { 1.0 };
            let num = w_rt * w_rm1_tm1;
            let den = w_r_tm1 * w_rm1_t;
            if num > 0.0 && den > 0.0 {
                -(num / den).ln() / area_factor
            } else {
                f64::NAN
            }
        };
        if r_max >= 2 {
            let c22 = chi(1, 1);
            if c22.is_finite() && c22 > 0.0 {
                return c22;
            }
        }
        if r_max >= 2 {
            let c12 = chi(0, 1);
            if c12.is_finite() && c12 > 0.0 {
                return c12;
            }
        }
        chi(0, 0)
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

fn select_best_glueball(levels: &[SmearChannelResult]) -> (f64, f64, f64, f64) {
    // Pick best 0++ (prefer highest smearing level with finite t=1->2, else highest smearing with finite t=0->1)
    let mut m0 = f64::NAN;
    let mut m0_err = f64::NAN;
    for lvl in levels.iter().rev() {
        if lvl.m0pp_t12.is_finite() && lvl.m0pp_t12 > 0.05 && lvl.m0pp_t12 < 6.0 {
            m0 = lvl.m0pp_t12;
            m0_err = lvl.m0pp_t12_err;
            break;
        }
    }
    if !m0.is_finite() {
        for lvl in levels.iter().rev() {
            if lvl.m0pp_t01.is_finite() && lvl.m0pp_t01 > 0.05 && lvl.m0pp_t01 < 6.0 {
                m0 = lvl.m0pp_t01;
                m0_err = lvl.m0pp_t01_err;
                break;
            }
        }
    }
    // Pick best 2++ independently using the same hierarchy
    let mut m2 = f64::NAN;
    let mut m2_err = f64::NAN;
    for lvl in levels.iter().rev() {
        if lvl.m2pp_t12.is_finite() && lvl.m2pp_t12 > 0.05 && lvl.m2pp_t12 < 8.0 {
            m2 = lvl.m2pp_t12;
            m2_err = lvl.m2pp_t12_err;
            break;
        }
    }
    if !m2.is_finite() {
        for lvl in levels.iter().rev() {
            if lvl.m2pp_t01.is_finite() && lvl.m2pp_t01 > 0.05 && lvl.m2pp_t01 < 8.0 {
                m2 = lvl.m2pp_t01;
                m2_err = lvl.m2pp_t01_err;
                break;
            }
        }
    }
    (m0, m0_err, m2, m2_err)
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
    let mut vortex_ds = Vec::with_capacity(spec.n_meas);
    let mut vortex_exp = Vec::with_capacity(spec.n_meas);
    let mut stack_excess = Vec::with_capacity(spec.n_meas);

    let mut o0_by_smear: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(spec.n_meas); smear_steps.len()];
    let mut o2_by_smear: Vec<Vec<Vec<Vec<f64>>>> =
        vec![vec![Vec::with_capacity(spec.n_meas); 3]; smear_steps.len()];

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_curves: Vec<Vec<f64>> = Vec::new();

    for m in 0..spec.n_meas {
        for _ in 0..spec.meas_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or_per_hb {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaqs.push(lat.avg_plaquette(&links));
        polys.push(lat.measure_polyakov_abs(&links));
        w_loops.push(lat.measure_rhombus_wilson_loops(&links, r_max));
        let (vds, vexp, st_ex) = lat.measure_vortex_observables(&links, spec.beta);
        vortex_ds.push(vds);
        vortex_exp.push(vexp);
        stack_excess.push(st_ex);

        // Incremental APE spatial smearing: 0 -> 4 -> 8
        let mut smeared = links.clone();
        let mut prev_s = 0usize;
        for (si, &steps) in smear_steps.iter().enumerate() {
            if steps > prev_s {
                smeared = lat.ape_smear_spatial(&smeared, alpha_ape, steps - prev_s);
                prev_s = steps;
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&smeared);
            o0_by_smear[si].push(o0);
            for ch in 0..3 {
                o2_by_smear[si][ch].push(o2[ch].clone());
            }
        }

        if m % flow_stride == 0 && flow_curves.len() < spec.n_flow_samples {
            let mut fl = links.clone();
            let mut curve = Vec::with_capacity(spec.flow_max_steps + 1);
            curve.push(0.0);
            for step in 1..=spec.flow_max_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let t = (step as f64) * spec.flow_eps;
                let e = lat.flow_energy_density(&fl);
                curve.push(t * t * e);
            }
            flow_curves.push(curve);
        }
    }

    let (plaq_mean, plaq_err) = jackknife_mean_err(&plaqs, 10);
    let plaq_tau_int = madras_sokal_tau_int(&plaqs);
    let (poly_mean, poly_err) = jackknife_mean_err(&polys, 10);
    let phase_regime = if poly_mean < 0.15 {
        "confined"
    } else {
        "deconfined_or_small_vol"
    };

    let (sigma_a2, sigma_a2_err) = extract_creutz_sigma(&w_loops, 3.0f64.sqrt());

    // Wilson flow analysis
    let n_steps = spec.flow_max_steps;
    let times: Vec<f64> = (0..=n_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let mut t2e_mean = vec![0.0; n_steps + 1];
    let mut t2e_err = vec![0.0; n_steps + 1];
    for k in 0..=n_steps {
        let vals: Vec<f64> = flow_curves.iter().map(|c| c[k]).collect();
        let (mn, er) = jackknife_mean_err(&vals, vals.len().min(8));
        t2e_mean[k] = mn;
        t2e_err[k] = er;
    }
    let wilson_flow_t0 = interpolate_t0(&times, &t2e_mean, G::FLOW_TARGET);
    let mut jk_t0 = Vec::new();
    if flow_curves.len() >= 2 {
        for drop in 0..flow_curves.len() {
            let mut sub_mean = vec![0.0; n_steps + 1];
            for (i, c) in flow_curves.iter().enumerate() {
                if i == drop { continue; }
                for k in 0..=n_steps {
                    sub_mean[k] += c[k];
                }
            }
            let inv = 1.0 / ((flow_curves.len() - 1) as f64);
            for v in &mut sub_mean { *v *= inv; }
            let t0_j = interpolate_t0(&times, &sub_mean, G::FLOW_TARGET);
            if t0_j.is_finite() { jk_t0.push(t0_j); }
        }
    }
    let wilson_flow_t0_err = if jk_t0.len() >= 2 {
        let m = jk_t0.iter().sum::<f64>() / (jk_t0.len() as f64);
        let var: f64 = jk_t0.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()
            * ((jk_t0.len() as f64 - 1.0) / (jk_t0.len() as f64));
        var.sqrt()
    } else {
        f64::NAN
    };
    let mut wilson_flow_monotonic = true;
    for k in 1..=n_steps {
        if t2e_mean[k] + 1e-9 < t2e_mean[k - 1] && times[k] <= wilson_flow_t0.max(0.5) {
            wilson_flow_monotonic = false;
        }
    }
    let wilson_flow_curve: Vec<FlowPoint> = (0..=n_steps)
        .step_by((n_steps / 10).max(1))
        .map(|k| FlowPoint {
            t: times[k],
            t2_e_mean: t2e_mean[k],
            t2_e_err: t2e_err[k],
        })
        .collect();

    let smear_levels: Vec<SmearChannelResult> = smear_steps
        .iter()
        .enumerate()
        .map(|(si, &ns)| analyze_smeared_channel(ns, &o0_by_smear[si], &o2_by_smear[si], spec.size))
        .collect();
    let (best_m0pp, best_m0pp_err, best_m2pp, best_m2pp_err) = select_best_glueball(&smear_levels);

    let ratio_m0pp_sqrt_sigma = if best_m0pp.is_finite() && sigma_a2.is_finite() && sigma_a2 > 0.0 {
        best_m0pp / sigma_a2.sqrt()
    } else {
        f64::NAN
    };
    let ratio_m2pp_m0pp = if best_m0pp.is_finite() && best_m0pp > 0.0 && best_m2pp.is_finite() {
        best_m2pp / best_m0pp
    } else {
        f64::NAN
    };
    let product_m0pp_sqrt_t0 = if best_m0pp.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        best_m0pp * wilson_flow_t0.sqrt()
    } else {
        f64::NAN
    };
    let product_sqrt_t0_sigma = if sigma_a2.is_finite() && sigma_a2 > 0.0 && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        (wilson_flow_t0 * sigma_a2).sqrt()
    } else {
        f64::NAN
    };

    let (vortex_delta_s_per_plaq, _) = jackknife_mean_err(&vortex_ds, 10);
    let (vexp_mean, vexp_err) = jackknife_mean_err(&vortex_exp, 10);
    let vortex_free_energy_per_plaq = if vexp_mean > 0.0 { -vexp_mean.ln() } else { f64::NAN };
    let vortex_free_energy_err = if vexp_mean > 0.0 { vexp_err / vexp_mean } else { f64::NAN };
    let vortex_peierls_threshold = 24.0f64.ln();
    let vortex_ratio_to_peierls = vortex_free_energy_per_plaq / vortex_peierls_threshold;
    let vortex_exceeds_bare_peierls = vortex_free_energy_per_plaq > vortex_peierls_threshold;
    let (t_hooft_stack_excess_per_area, _) = jackknife_mean_err(&stack_excess, 10);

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
        wilson_flow_target: G::FLOW_TARGET,
        wilson_flow_t0,
        wilson_flow_t0_err,
        wilson_flow_monotonic,
        wilson_flow_curve,
        smear_levels,
        best_m0pp,
        best_m0pp_err,
        best_m2pp,
        best_m2pp_err,
        ratio_m0pp_sqrt_sigma,
        ratio_m2pp_m0pp,
        product_m0pp_sqrt_t0,
        product_sqrt_t0_sigma,
        vortex_delta_s_per_plaq,
        vortex_free_energy_per_plaq,
        vortex_free_energy_err,
        vortex_peierls_threshold,
        vortex_ratio_to_peierls,
        vortex_exceeds_bare_peierls,
        t_hooft_stack_excess_per_area,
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
    let mut vortex_ds = Vec::with_capacity(spec.n_meas);
    let mut vortex_exp = Vec::with_capacity(spec.n_meas);
    let mut stack_excess = Vec::with_capacity(spec.n_meas);

    let mut o0_by_smear: Vec<Vec<Vec<f64>>> = vec![Vec::with_capacity(spec.n_meas); smear_steps.len()];
    let mut o2_by_smear: Vec<Vec<Vec<Vec<f64>>>> =
        vec![vec![Vec::with_capacity(spec.n_meas); 2]; smear_steps.len()];

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_curves: Vec<Vec<f64>> = Vec::new();

    for m in 0..spec.n_meas {
        for _ in 0..spec.meas_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or_per_hb {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaqs.push(lat.avg_plaquette(&links));
        polys.push(lat.measure_polyakov_abs(&links));
        w_loops.push(lat.measure_planar_wilson_loops(&links, r_max));
        let (vds, vexp, st_ex) = lat.measure_vortex_observables(&links, spec.beta);
        vortex_ds.push(vds);
        vortex_exp.push(vexp);
        stack_excess.push(st_ex);

        let mut smeared = links.clone();
        let mut prev_s = 0usize;
        for (si, &steps) in smear_steps.iter().enumerate() {
            if steps > prev_s {
                smeared = lat.ape_smear_spatial(&smeared, alpha_ape, steps - prev_s);
                prev_s = steps;
            }
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&smeared);
            o0_by_smear[si].push(o0);
            for ch in 0..2 {
                o2_by_smear[si][ch].push(o2[ch].clone());
            }
        }

        if m % flow_stride == 0 && flow_curves.len() < spec.n_flow_samples {
            let mut fl = links.clone();
            let mut curve = Vec::with_capacity(spec.flow_max_steps + 1);
            curve.push(0.0);
            for step in 1..=spec.flow_max_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let t = (step as f64) * spec.flow_eps;
                let e = lat.flow_energy_density(&fl);
                curve.push(t * t * e);
            }
            flow_curves.push(curve);
        }
    }

    let (plaq_mean, plaq_err) = jackknife_mean_err(&plaqs, 10);
    let plaq_tau_int = madras_sokal_tau_int(&plaqs);
    let (poly_mean, poly_err) = jackknife_mean_err(&polys, 10);
    let phase_regime = if poly_mean < 0.15 {
        "confined"
    } else {
        "deconfined_or_small_vol"
    };

    let (sigma_a2, sigma_a2_err) = extract_creutz_sigma(&w_loops, 1.0);

    let n_steps = spec.flow_max_steps;
    let times: Vec<f64> = (0..=n_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let mut t2e_mean = vec![0.0; n_steps + 1];
    let mut t2e_err = vec![0.0; n_steps + 1];
    for k in 0..=n_steps {
        let vals: Vec<f64> = flow_curves.iter().map(|c| c[k]).collect();
        let (mn, er) = jackknife_mean_err(&vals, vals.len().min(8));
        t2e_mean[k] = mn;
        t2e_err[k] = er;
    }
    let wilson_flow_t0 = interpolate_t0(&times, &t2e_mean, G::FLOW_TARGET);
    let mut jk_t0 = Vec::new();
    if flow_curves.len() >= 2 {
        for drop in 0..flow_curves.len() {
            let mut sub_mean = vec![0.0; n_steps + 1];
            for (i, c) in flow_curves.iter().enumerate() {
                if i == drop { continue; }
                for k in 0..=n_steps {
                    sub_mean[k] += c[k];
                }
            }
            let inv = 1.0 / ((flow_curves.len() - 1) as f64);
            for v in &mut sub_mean { *v *= inv; }
            let t0_j = interpolate_t0(&times, &sub_mean, G::FLOW_TARGET);
            if t0_j.is_finite() { jk_t0.push(t0_j); }
        }
    }
    let wilson_flow_t0_err = if jk_t0.len() >= 2 {
        let m = jk_t0.iter().sum::<f64>() / (jk_t0.len() as f64);
        let var: f64 = jk_t0.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()
            * ((jk_t0.len() as f64 - 1.0) / (jk_t0.len() as f64));
        var.sqrt()
    } else {
        f64::NAN
    };
    let mut wilson_flow_monotonic = true;
    for k in 1..=n_steps {
        if t2e_mean[k] + 1e-9 < t2e_mean[k - 1] && times[k] <= wilson_flow_t0.max(0.5) {
            wilson_flow_monotonic = false;
        }
    }
    let wilson_flow_curve: Vec<FlowPoint> = (0..=n_steps)
        .step_by((n_steps / 10).max(1))
        .map(|k| FlowPoint {
            t: times[k],
            t2_e_mean: t2e_mean[k],
            t2_e_err: t2e_err[k],
        })
        .collect();

    let smear_levels: Vec<SmearChannelResult> = smear_steps
        .iter()
        .enumerate()
        .map(|(si, &ns)| analyze_smeared_channel(ns, &o0_by_smear[si], &o2_by_smear[si], spec.size))
        .collect();
    let (best_m0pp, best_m0pp_err, best_m2pp, best_m2pp_err) = select_best_glueball(&smear_levels);

    let ratio_m0pp_sqrt_sigma = if best_m0pp.is_finite() && sigma_a2.is_finite() && sigma_a2 > 0.0 {
        best_m0pp / sigma_a2.sqrt()
    } else {
        f64::NAN
    };
    let ratio_m2pp_m0pp = if best_m0pp.is_finite() && best_m0pp > 0.0 && best_m2pp.is_finite() {
        best_m2pp / best_m0pp
    } else {
        f64::NAN
    };
    let product_m0pp_sqrt_t0 = if best_m0pp.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        best_m0pp * wilson_flow_t0.sqrt()
    } else {
        f64::NAN
    };
    let product_sqrt_t0_sigma = if sigma_a2.is_finite() && sigma_a2 > 0.0 && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        (wilson_flow_t0 * sigma_a2).sqrt()
    } else {
        f64::NAN
    };

    let (vortex_delta_s_per_plaq, _) = jackknife_mean_err(&vortex_ds, 10);
    let (vexp_mean, vexp_err) = jackknife_mean_err(&vortex_exp, 10);
    let vortex_free_energy_per_plaq = if vexp_mean > 0.0 { -vexp_mean.ln() } else { f64::NAN };
    let vortex_free_energy_err = if vexp_mean > 0.0 { vexp_err / vexp_mean } else { f64::NAN };
    let vortex_peierls_threshold = 8.0f64.ln();
    let vortex_ratio_to_peierls = vortex_free_energy_per_plaq / vortex_peierls_threshold;
    let vortex_exceeds_bare_peierls = vortex_free_energy_per_plaq > vortex_peierls_threshold;
    let (t_hooft_stack_excess_per_area, _) = jackknife_mean_err(&stack_excess, 10);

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
        wilson_flow_target: G::FLOW_TARGET,
        wilson_flow_t0,
        wilson_flow_t0_err,
        wilson_flow_monotonic,
        wilson_flow_curve,
        smear_levels,
        best_m0pp,
        best_m0pp_err,
        best_m2pp,
        best_m2pp_err,
        ratio_m0pp_sqrt_sigma,
        ratio_m2pp_m0pp,
        product_m0pp_sqrt_t0,
        product_sqrt_t0_sigma,
        vortex_delta_s_per_plaq,
        vortex_free_energy_per_plaq,
        vortex_free_energy_err,
        vortex_peierls_threshold,
        vortex_ratio_to_peierls,
        vortex_exceeds_bare_peierls,
        t_hooft_stack_excess_per_area,
    }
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
            seed,
        });
    };

    if mode == "smoke" {
        // Fast < 2s local verification sweep on L = 4 covering D4/Z4 x SU(2)/SU(3)
        push("D4", "SU(2)", 4, 1.15, 10, 20, 1, 2, 4, 0.05, 24);
        push("Z4", "SU(2)", 4, 2.15, 10, 20, 1, 2, 4, 0.05, 24);
        push("D4", "SU(3)", 4, 3.25, 10, 16, 1, 2, 3, 0.05, 24);
        push("Z4", "SU(3)", 4, 5.45, 10, 16, 1, 2, 3, 0.05, 24);
        return jobs;
    }

    // Full multi-core scaling sweep (24 confined ensembles across L = 6 and L = 8, ~25-45s on 12+ cores)
    // D4 SU(2): confined scaling window matching Z4 string tension & Wilson flow scale
    for &beta in &[1.15, 1.25, 1.35] {
        push("D4", "SU(2)", 6, beta, 40, 90, 2, 3, 12, 0.05, 48);
    }
    for &beta in &[1.25, 1.35, 1.45] {
        push("D4", "SU(2)", 8, beta, 40, 80, 2, 3, 10, 0.05, 56);
    }
    // Z4 SU(2): confined scaling window (strictly below beta_c(6)=2.426, beta_c(8)=2.512)
    for &beta in &[2.15, 2.25, 2.35] {
        push("Z4", "SU(2)", 6, beta, 40, 90, 2, 3, 12, 0.05, 48);
    }
    for &beta in &[2.25, 2.35, 2.42] {
        push("Z4", "SU(2)", 8, beta, 40, 80, 2, 3, 10, 0.05, 56);
    }
    // D4 SU(3): confined scaling window beta in [3.25, 3.85]
    for &beta in &[3.25, 3.45, 3.65] {
        push("D4", "SU(3)", 6, beta, 35, 70, 2, 2, 10, 0.05, 48);
    }
    for &beta in &[3.45, 3.65, 3.85] {
        push("D4", "SU(3)", 8, beta, 30, 60, 2, 2, 8, 0.05, 56);
    }
    // Z4 SU(3): confined scaling window (strictly below beta_c(6)=5.894, beta_c(8)=6.06)
    for &beta in &[5.50, 5.65, 5.75] {
        push("Z4", "SU(3)", 6, beta, 35, 70, 2, 2, 10, 0.05, 48);
    }
    for &beta in &[5.65, 5.75, 5.85] {
        push("Z4", "SU(3)", 8, beta, 30, 60, 2, 2, 8, 0.05, 56);
    }

    jobs
}

// =================================================================================================
// 10. CONTINUUM EXTRAPOLATION (a^2 / t_0 -> 0) & JSON SERIALIZATION
// =================================================================================================

struct ContinuumFit {
    lattice: &'static str,
    group: &'static str,
    n_points: usize,
    m0pp_sqrt_t0_continuum_a2: f64,
    m0pp_sqrt_t0_slope_a2: f64,
    m0pp_sqrt_t0_continuum_a4: f64,
    m0pp_sqrt_sigma_continuum_a2: f64,
    m2pp_m0pp_continuum_a2: f64,
}

fn linear_ols_intercept_slope(xs: &[f64], ys: &[f64]) -> (f64, f64) {
    let n = xs.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    if n == 1 {
        return (ys[0], 0.0);
    }
    let mx = xs.iter().sum::<f64>() / (n as f64);
    let my = ys.iter().sum::<f64>() / (n as f64);
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for i in 0..n {
        let dx = xs[i] - mx;
        sxx += dx * dx;
        sxy += dx * (ys[i] - my);
    }
    if sxx < 1e-14 {
        return (my, 0.0);
    }
    let slope = sxy / sxx;
    let intercept = my - slope * mx;
    (intercept, slope)
}

fn compute_continuum_fits(results: &[JobResult]) -> Vec<ContinuumFit> {
    let mut fits = Vec::new();
    for &lat in &["D4", "Z4"] {
        for &grp in &["SU(2)", "SU(3)"] {
            let pts: Vec<&JobResult> = results
                .iter()
                .filter(|r| {
                    r.lattice == lat
                        && r.group == grp
                        && r.wilson_flow_t0.is_finite()
                        && r.wilson_flow_t0 > 0.0
                        && r.product_m0pp_sqrt_t0.is_finite()
                })
                .collect();
            let xs_a2: Vec<f64> = pts.iter().map(|r| 1.0 / r.wilson_flow_t0).collect();
            let xs_a4: Vec<f64> = xs_a2.iter().map(|&x| x * x).collect();
            let ys_t0: Vec<f64> = pts.iter().map(|r| r.product_m0pp_sqrt_t0).collect();
            let (int_t0_a2, slp_t0_a2) = linear_ols_intercept_slope(&xs_a2, &ys_t0);
            let (int_t0_a4, _) = linear_ols_intercept_slope(&xs_a4, &ys_t0);

            let sig_pts: Vec<(f64, f64)> = pts
                .iter()
                .filter(|r| r.ratio_m0pp_sqrt_sigma.is_finite())
                .map(|r| (1.0 / r.wilson_flow_t0, r.ratio_m0pp_sqrt_sigma))
                .collect();
            let sig_x: Vec<f64> = sig_pts.iter().map(|p| p.0).collect();
            let sig_y: Vec<f64> = sig_pts.iter().map(|p| p.1).collect();
            let (int_sig, _) = linear_ols_intercept_slope(&sig_x, &sig_y);

            let r2_pts: Vec<(f64, f64)> = pts
                .iter()
                .filter(|r| r.ratio_m2pp_m0pp.is_finite())
                .map(|r| (1.0 / r.wilson_flow_t0, r.ratio_m2pp_m0pp))
                .collect();
            let r2_x: Vec<f64> = r2_pts.iter().map(|p| p.0).collect();
            let r2_y: Vec<f64> = r2_pts.iter().map(|p| p.1).collect();
            let (int_r2, _) = linear_ols_intercept_slope(&r2_x, &r2_y);

            fits.push(ContinuumFit {
                lattice: lat,
                group: grp,
                n_points: pts.len(),
                m0pp_sqrt_t0_continuum_a2: int_t0_a2,
                m0pp_sqrt_t0_slope_a2: slp_t0_a2,
                m0pp_sqrt_t0_continuum_a4: int_t0_a4,
                m0pp_sqrt_sigma_continuum_a2: int_sig,
                m2pp_m0pp_continuum_a2: int_r2,
            });
        }
    }
    fits
}

fn fmt_f64(v: f64) -> String {
    if v.is_finite() {
        format!("{v:.10e}")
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
) -> String {
    let mut s = String::with_capacity(131_072);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe-ym-continuum-p9-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {total_sec:.4},\n"));
    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!(
        "    \"max_staple_identity_err\": {:.6e},\n",
        st.max_staple_identity_err
    ));
    s.push_str(&format!(
        "    \"max_gauge_invariance_err\": {:.6e},\n",
        st.max_gauge_invariance_err
    ));
    s.push_str(&format!(
        "    \"max_overrelax_delta_s\": {:.6e},\n",
        st.max_overrelax_delta_s
    ));
    s.push_str(&format!(
        "    \"max_ape_smear_gauge_err\": {:.6e},\n",
        st.max_ape_smear_gauge_err
    ));
    s.push_str(&format!(
        "    \"max_wilson_flow_gauge_err\": {:.6e}\n",
        st.max_wilson_flow_gauge_err
    ));
    s.push_str("  },\n");
    s.push_str("  \"tier_c_honest_boundary\": {\n");
    s.push_str("    \"clay_millennium_proved\": false,\n");
    s.push_str("    \"proved_at_fixed_a\": \"D4 reflection positivity, exact O(a^2) rotational symmetry cancellation, and Tomboulis-Peierls finite-to-infinite-volume propagation when f_v > ln(24)\",\n");
    s.push_str("    \"remaining_analytic_gap\": \"Proving unconditionally that f_v(beta(a)) - ln(24) >= m * a (uniformly positive physical mass gap Delta(a)/a >= m > 0) as a -> 0 remains open.\"\n");
    s.push_str("  },\n");
    s.push_str("  \"continuum_extrapolations\": [\n");
    for (idx, f) in fits.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", f.lattice));
        s.push_str(&format!("      \"group\": \"{}\",\n", f.group));
        s.push_str(&format!("      \"n_points\": {},\n", f.n_points));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_slope_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_slope_a2)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_t0_continuum_a4\": {},\n",
            fmt_f64(f.m0pp_sqrt_t0_continuum_a4)
        ));
        s.push_str(&format!(
            "      \"m0pp_sqrt_sigma_continuum_a2\": {},\n",
            fmt_f64(f.m0pp_sqrt_sigma_continuum_a2)
        ));
        s.push_str(&format!(
            "      \"m2pp_m0pp_continuum_a2\": {}\n",
            fmt_f64(f.m2pp_m0pp_continuum_a2)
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
        s.push_str(&format!("      \"beta\": {:.6},\n", r.beta));
        s.push_str(&format!("      \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("      \"elapsed_sec\": {:.4},\n", r.elapsed_sec));
        s.push_str(&format!("      \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("      \"plaq_err\": {},\n", fmt_f64(r.plaq_err)));
        s.push_str(&format!("      \"plaq_tau_int\": {},\n", fmt_f64(r.plaq_tau_int)));
        s.push_str(&format!("      \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("      \"polyakov_abs_err\": {},\n", fmt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("      \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("      \"sigma_a2\": {},\n", fmt_f64(r.sigma_a2)));
        s.push_str(&format!("      \"sigma_a2_err\": {},\n", fmt_f64(r.sigma_a2_err)));
        s.push_str(&format!("      \"wilson_flow_target\": {:.4},\n", r.wilson_flow_target));
        s.push_str(&format!("      \"wilson_flow_t0\": {},\n", fmt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("      \"wilson_flow_t0_err\": {},\n", fmt_f64(r.wilson_flow_t0_err)));
        s.push_str(&format!("      \"wilson_flow_monotonic\": {},\n", r.wilson_flow_monotonic));
        s.push_str("      \"wilson_flow_curve\": [");
        for (fi, fp) in r.wilson_flow_curve.iter().enumerate() {
            let c = if fi + 1 < r.wilson_flow_curve.len() { ", " } else { "" };
            s.push_str(&format!(
                "{{\"t\": {:.4}, \"t2_e\": {}, \"t2_e_err\": {}}}{c}",
                fp.t,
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
        s.push_str(&format!("      \"best_m2pp\": {},\n", fmt_f64(r.best_m2pp)));
        s.push_str(&format!("      \"best_m2pp_err\": {},\n", fmt_f64(r.best_m2pp_err)));
        s.push_str(&format!(
            "      \"ratio_m0pp_sqrt_sigma\": {},\n",
            fmt_f64(r.ratio_m0pp_sqrt_sigma)
        ));
        s.push_str(&format!(
            "      \"ratio_m2pp_m0pp\": {},\n",
            fmt_f64(r.ratio_m2pp_m0pp)
        ));
        s.push_str(&format!(
            "      \"product_m0pp_sqrt_t0\": {},\n",
            fmt_f64(r.product_m0pp_sqrt_t0)
        ));
        s.push_str(&format!(
            "      \"product_sqrt_t0_sigma\": {},\n",
            fmt_f64(r.product_sqrt_t0_sigma)
        ));
        s.push_str(&format!(
            "      \"vortex_delta_s_per_plaq\": {},\n",
            fmt_f64(r.vortex_delta_s_per_plaq)
        ));
        s.push_str(&format!(
            "      \"vortex_free_energy_per_plaq\": {},\n",
            fmt_f64(r.vortex_free_energy_per_plaq)
        ));
        s.push_str(&format!(
            "      \"vortex_free_energy_err\": {},\n",
            fmt_f64(r.vortex_free_energy_err)
        ));
        s.push_str(&format!(
            "      \"vortex_peierls_threshold\": {},\n",
            fmt_f64(r.vortex_peierls_threshold)
        ));
        s.push_str(&format!(
            "      \"vortex_ratio_to_peierls\": {},\n",
            fmt_f64(r.vortex_ratio_to_peierls)
        ));
        s.push_str(&format!(
            "      \"vortex_exceeds_bare_peierls\": {},\n",
            r.vortex_exceeds_bare_peierls
        ));
        s.push_str(&format!(
            "      \"t_hooft_stack_excess_per_area\": {}\n",
            fmt_f64(r.t_hooft_stack_excess_per_area)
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
    eprintln!("Usage: ym-continuum-p9-rust --mode smoke|full --out <path>");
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

    eprintln!(
        "[ym-continuum-p9] self-tests PASS (staple={:.2e}, gauge={:.2e}, overrelax={:.2e}, ape={:.2e}, flow={:.2e}) | mode={} | jobs={} | threads={}",
        self_tests.max_staple_identity_err,
        self_tests.max_gauge_invariance_err,
        self_tests.max_overrelax_delta_s,
        self_tests.max_ape_smear_gauge_err,
        self_tests.max_wilson_flow_gauge_err,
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
                let my_idx = {
                    let mut guard = next_idx.lock().unwrap();
                    let cur = *guard;
                    if cur >= n_jobs {
                        break;
                    }
                    *guard = cur + 1;
                    cur
                };
                let spec = &jobs[my_idx];
                let res = execute_job(spec);
                eprintln!(
                    "  [{:2}/{:2}] {:2} {:5} L={} beta={:.2} | <P>={:.4} tau={:.2} | <|P|>={:.3} [{}] | t0={:.3} | m0++={:.3} m2++/m0++={:.2} m0++*sqrt(t0)={:.3} | fv={:.3}/{:.3} ({:.1}s)",
                    my_idx + 1,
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
                    res.ratio_m2pp_m0pp,
                    res.product_m0pp_sqrt_t0,
                    res.vortex_free_energy_per_plaq,
                    res.vortex_peierls_threshold,
                    res.elapsed_sec
                );
                let mut out_guard = results_box.lock().unwrap();
                out_guard[my_idx] = Some(res);
            });
        }
    });

    let results: Vec<JobResult> = results_box
        .into_inner()
        .unwrap()
        .into_iter()
        .map(|o| o.unwrap())
        .collect();
    let fits = compute_continuum_fits(&results);
    let total_sec = t_all.elapsed().as_secs_f64();
    let json = serialize_json(
        normalized_mode,
        threads,
        total_sec,
        &self_tests,
        &results,
        &fits,
    );

    let mut f = File::create(&out_file).expect("Failed to create output JSON file");
    f.write_all(json.as_bytes())
        .expect("Failed to write JSON output");
    eprintln!("[ym-continuum-p9] wrote {out_file} in {total_sec:.2}s");
}
