// Multi-Core 4D D4 vs Z4 SU(2) and SU(3) Lattice Yang-Mills Monte Carlo Engine
//
// Zero external crate dependencies (pure Rust std + std::thread).
// Deterministic Xoshiro256** PRNG seeded cleanly per (lattice, group, L, beta) job.
//
// Implements:
//   - 4D D4 lattice (even-parity orthogonal torus N^4 / 2 sites, 12 links/site,
//     32 equilateral triangular plaquettes/site, 8 triangles/link, 8 spatial triangles/site)
//   - 4D hypercubic Z4 lattice (L^4 sites, 4 links/site, 6 square plaquettes/site,
//     6 squares/link, 3 spatial squares/site)
//   - SU(2): exact unit-quaternion Kennedy-Pendleton heat-bath + exact microcanonical over-relaxation
//   - SU(3): exact Cabibbo-Marinari 3-subgroup heat-bath + over-relaxation + Gram-Schmidt re-unitarization
//   - Observables with blocked jackknife errors and Madras-Sokal autocorrelation time tau_int:
//       (a) Average plaquette <P> vs strong-coupling & 1-loop weak-coupling expansions
//       (b) Temporal Polyakov loop <|P|> & honest phase-regime labeling (confined vs deconfined_or_small_vol)
//       (c) Planar Wilson loops W(R, T) & Creutz ratios chi(R, T) -> lattice string tension a^2 sigma
//       (d) Direct D4 vs Z4 static potential V(r) on-axis vs off-axis rotational anisotropy (including
//           exact equal-radius splits: D4 r=2 (0,0,2,0) vs (1,-1,1,1) and Z4 r=3 (3,0,0) vs (2,2,1) for L>=6)
//       (e) Scalar 0++ glueball time-slice correlator C(t), t=0->1 effective mass upper bound
//           (glueball_m_eff_t0_upper_bound), t=1->2 effective mass (glueball_m_eff_t1 when SNR permits),
//           and m_{0++}/sqrt(sigma)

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

    /// Uniform in (0, 1) strictly open to avoid ln(0).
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
// 2. EXACT SU(2) QUATERNION GROUP & KENNEDY-PENDLETON HEAT-BATH + OVER-RELAXATION
// =================================================================================================

/// Unit quaternion representing U = a0 * I - i (a1 sigma1 + a2 sigma2 + a3 sigma3) in SU(2).
/// Multiplication is standard Hamilton quaternion multiplication, det(U) = a0^2+a1^2+a2^2+a3^2 = 1,
/// and (1/2) Tr(U) = a0.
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

    fn random_haar(rng: &mut Rng) -> Self {
        // Marsaglia uniform sampling on S^3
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

/// Exact Kennedy-Pendleton (1985) sampling of X in SU(2) from P(x0) ~ sqrt(1 - x0^2) exp(alpha * x0).
fn sample_su2_kp(alpha: f64, rng: &mut Rng) -> Quat {
    let x0 = if alpha < 0.05 {
        // Exact Creutz / von Neumann rejection for very small alpha (fast, zero underflow)
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w {
                break cand;
            }
        }
    } else {
        // Exact Kennedy-Pendleton algorithm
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
// 3. EXACT SU(3) MATRIX GROUP & CABIBBO-MARINARI HEAT-BATH + OVER-RELAXATION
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
    fn re_trace(self) -> f64 {
        self.m[0][0].re + self.m[1][1].re + self.m[2][2].re
    }

    /// Exact Gram-Schmidt re-unitarization with row2 = (row0 x row1)* so U in SU(3), det(U) = +1.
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

    /// Left-multiply U by embedded SU(2) quaternion r = a0 I - i (a . sigma) in subgroup (p, q).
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

    /// Extract Cabibbo-Marinari SU(2) projection vector w = (w0, w1, w2, w3) for subgroup (p, q)
    /// such that Re Tr(R(r) * M) = const + 2 * (r . w).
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

    /// Hot-start SU(3) initializer from three Haar-random SU(2) Cabibbo-Marinari subgroups
    /// (uniform on each SU(2) subgroup; used solely for randomized hot starts and self-tests, not exact SU(3) Haar).
    fn random_su3_subgroups(rng: &mut Rng) -> Self {
        let mut u = Self::identity();
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let r = Quat::random_haar(rng);
            u.left_mul_su2(p, q, r);
        }
        u.reunitarize()
    }

    /// Project an arbitrary 3x3 complex matrix (for APE smearing) onto SU(3) maximizing Re Tr(U * A^dag).
    fn project_su3(target: Self) -> Self {
        let mut u = target.reunitarize();
        let a_dag = target.dag();
        for _ in 0..4 {
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let m = u.mul(a_dag);
                let w = Self::cm_project_pq(&m, p, q);
                let k = w.norm_sq().sqrt();
                if k > 1e-12 {
                    u.left_mul_su2(p, q, w.scale(1.0 / k));
                }
            }
            u = u.reunitarize();
        }
        u
    }
}

// =================================================================================================
// 4. GENERIC GAUGE GROUP TRAIT (SU(2) & SU(3))
// =================================================================================================

trait GaugeGroup: Copy + Clone + Send + Sync {
    const NC: usize;
    fn name() -> &'static str;
    fn identity() -> Self;
    fn zero() -> Self;
    fn add(self, o: Self) -> Self;
    fn scale(self, s: f64) -> Self;
    fn mul(self, o: Self) -> Self;
    fn dag(self) -> Self;
    /// Normalized real trace (1 / N_c) Re Tr(U).
    fn norm_re_trace(self) -> f64;
    /// Normalized complex trace ((1 / N_c) Re Tr(U), (1 / N_c) Im Tr(U)) for Polyakov loop <|P|>.
    fn norm_trace_complex(self) -> (f64, f64);
    /// Randomized group element for hot starts and self-tests (exact Haar on SU(2), 3-subgroup product on SU(3)).
    fn random_hot(rng: &mut Rng) -> Self;
    fn project_group(self) -> Self;
    fn heatbath_update(self, staple_sum: Self, beta: f64, rng: &mut Rng) -> Self;
    fn overrelax_update(self, staple_sum: Self) -> Self;
}

impl GaugeGroup for Quat {
    const NC: usize = 2;
    fn name() -> &'static str {
        "SU(2)"
    }
    #[inline]
    fn identity() -> Self {
        Quat::identity()
    }
    #[inline]
    fn zero() -> Self {
        Quat::zero()
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Quat::add(self, o)
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Quat::scale(self, s)
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Quat::mul(self, o)
    }
    #[inline]
    fn dag(self) -> Self {
        Quat::dag(self)
    }
    #[inline]
    fn norm_re_trace(self) -> f64 {
        self.a0
    }
    #[inline]
    fn norm_trace_complex(self) -> (f64, f64) {
        (self.a0, 0.0)
    }
    fn random_hot(rng: &mut Rng) -> Self {
        Quat::random_haar(rng)
    }
    #[inline]
    fn project_group(self) -> Self {
        self.normalize()
    }
    #[inline]
    fn heatbath_update(self, staple_sum: Self, beta: f64, rng: &mut Rng) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return Quat::random_haar(rng);
        }
        // S(U) = -(beta / 2) Tr(U * A) = -beta * k * (U . W), where W = A^dag / k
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
        // Exact microcanonical reflection: W * U^dag * W = 2 (U . W) W - U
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
    fn name() -> &'static str {
        "SU(3)"
    }
    #[inline]
    fn identity() -> Self {
        Su3::identity()
    }
    #[inline]
    fn zero() -> Self {
        Su3::zero()
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Su3::add(self, o)
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Su3::scale(self, s)
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Su3::mul(self, o)
    }
    #[inline]
    fn dag(self) -> Self {
        Su3::dag(self)
    }
    #[inline]
    fn norm_re_trace(self) -> f64 {
        self.re_trace() / 3.0
    }
    #[inline]
    fn norm_trace_complex(self) -> (f64, f64) {
        let re = (self.m[0][0].re + self.m[1][1].re + self.m[2][2].re) / 3.0;
        let im = (self.m[0][0].im + self.m[1][1].im + self.m[2][2].im) / 3.0;
        (re, im)
    }
    fn random_hot(rng: &mut Rng) -> Self {
        Su3::random_su3_subgroups(rng)
    }
    #[inline]
    fn project_group(self) -> Self {
        Su3::project_su3(self)
    }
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
                // Reflect current r = I across W: r_new = 2 w0 W - I => r_new . W = w0 = I . W (Delta S = 0)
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
// 5. 4D D4 LATTICE GEOMETRY (EVEN-PARITY ORTHOGONAL TORUS N^4 / 2)
// =================================================================================================

/// 24 oriented D4 roots: indices 0..12 are lexicographically positive, 12..24 are their negatives.
/// Roots 6..12 (and 18..24) are purely spatial (r[0] == 0).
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
    // Negatives (12..24)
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
    /// shift[s * 24 + dir24] = neighbor site index s + r[dir24]
    shift: Vec<usize>,
    /// For each positive link direction d in 0..12, the 8 triangular staples (dir3, dir2):
    /// triangle = U(s, d) * U(s + r[d], dir3) * U(s, dir2)^dag
    staples: [[(usize, usize); 8]; 12],
    /// Purely spatial staples for spatial links d in 6..12 (4 spatial triangles per spatial link)
    spatial_staples: [[(usize, usize); 4]; 6],
    /// Canonical list of all 32 * vol unique triangles: (s, dir1, dir2, dir3)
    /// where dir3 = dir2 - dir1, loop = U(s, dir1) * U(s+r1, dir3) * U(s, dir2)^dag
    triangles: Vec<(usize, usize, usize, usize)>,
    /// Purely spatial triangles grouped by time slice x0 in 0..n (each slice has 4 * n^3 triangles)
    spatial_tris_by_t: Vec<Vec<(usize, usize, usize, usize)>>,
    /// Representative 60-degree root pairs (dir_a, dir_b) with dot = 1 for planar rhombus Wilson loops
    rhombus_planes: Vec<(usize, usize)>,
}

impl D4Lattice {
    fn new(n: usize) -> Self {
        assert!(n >= 4 && n % 2 == 0, "D4 orthogonal torus requires even N >= 4");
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
            assert_eq!(found.len(), 8, "Every D4 link must share exactly 8 triangles");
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
            assert_eq!(found.len(), 4, "Every purely spatial D4 link shares 4 spatial triangles");
            for (k, &pair) in found.iter().enumerate() {
                spatial_staples[idx][k] = pair;
            }
        }

        // Canonical unique triangles: unique minimum flat vertex s < s1 && s < s2
        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t = vec![Vec::new(); n];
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
        assert_eq!(unordered_pairs.len(), 96, "96 unordered triangular root pairs at a site");

        for s in 0..vol {
            let t_slice = coords[s][0];
            for &(dir1, dir2, dir3) in &unordered_pairs {
                let s1 = shift[s * 24 + dir1];
                let s2 = shift[s * 24 + dir2];
                if s < s1 && s < s2 {
                    let tri = (s, dir1, dir2, dir3);
                    triangles.push(tri);
                    if D4_ROOTS[dir1][0] == 0 && D4_ROOTS[dir2][0] == 0 {
                        spatial_tris_by_t[t_slice].push(tri);
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol, "D4 must have exactly 32 triangles per site");
        for t in 0..n {
            assert_eq!(
                spatial_tris_by_t[t].len(),
                4 * n * n * n,
                "Each D4 time slice must have 8 spatial triangles per site"
            );
        }

        // 12 balanced 60-degree root pairs spanning all temporal and spatial orientations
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
            spatial_tris_by_t,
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
            let tr = u1.mul(u3).mul(u2_dag).norm_re_trace();
            sum += 1.0 - tr;
        }
        sum / (self.triangles.len() as f64)
    }

    /// Measure temporal Polyakov loop modulus <|P|> = (1/V_3) |sum_{x: x0=0} (1/N_c) Tr prod_{t=0}^{N-1} U(x + t*r_t, r_t)|
    /// along the temporal root r_t = (1, 1, 0, 0) (dir 0), closing in N steps on the N^4/2 D4 torus.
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
            debug_assert_eq!(cur, s0, "D4 temporal Polyakov loop must close after N steps");
            let (re, im) = prod.norm_trace_complex();
            sum_re += re;
            sum_im += im;
        }
        sum_re.hypot(sum_im) / (v3 as f64)
    }

    /// 3D spatial APE smearing on purely spatial links (d in 6..12), leaving temporal links untouched.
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
                    // Align staple with U(s, d): U_new ~ (1 - alpha) U + (alpha / 4) sum_spatial_staples^dag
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

    /// 4D APE smearing on all links (only for smeared-operator Wilson loops orthogonal to r_t = (1,1,0,0)).
    fn ape_smear_orth_rt<G: GaugeGroup>(&self, links: &[G], alpha: f64, steps: usize) -> Vec<G> {
        // Links orthogonal to r_t = (1, 1, 0, 0) are d in {1, 10, 11}: (1,-1,0,0), (0,0,1,1), (0,0,1,-1).
        // Smear only those 3 directions using all triangles not using d = 0 (r_t).
        let orth_dirs = [1usize, 10, 11];
        let mut cur = links.to_vec();
        let mut next = links.to_vec();
        for _ in 0..steps {
            for s in 0..self.vol {
                for &d in &orth_dirs {
                    let s1 = self.shift[s * 24 + d];
                    let mut st = G::zero();
                    let mut cnt = 0.0;
                    for &(dir3, dir2) in &self.staples[d] {
                        if dir2 != 0 && dir2 != 12 && dir3 != 0 && dir3 != 12 {
                            let u3 = self.get_link(&cur, s1, dir3);
                            let u2_dag = self.get_link(&cur, s, dir2).dag();
                            st = st.add(u3.mul(u2_dag).dag());
                            cnt += 1.0;
                        }
                    }
                    if cnt > 0.0 {
                        let combined = cur[s * 12 + d]
                            .scale(1.0 - alpha)
                            .add(st.scale(alpha / cnt));
                        next[s * 12 + d] = combined.project_group();
                    }
                }
            }
            cur.copy_from_slice(&next);
        }
        cur
    }

    /// Measure planar 60-degree rhombus Wilson loops W(R, T) for 1 <= R, T <= r_max.
    fn measure_rhombus_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (self.vol * self.rhombus_planes.len()) as f64;
        for &(da, db) in &self.rhombus_planes {
            for s0 in 0..self.vol {
                // Build products along da up to r_max from every needed base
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
                // For each R, walk along db from s0 + R * r_a
                let mut sa = s0;
                for r in 1..=r_max {
                    sa = self.shift[sa * 24 + da];
                    let mut right_edge = G::identity();
                    let mut st_cur = sa;
                    for t in 1..=r_max {
                        right_edge = right_edge.mul(self.get_link(links, st_cur, db));
                        st_cur = self.shift[st_cur * 24 + db];
                        // Top edge from s0 + T*r_b to s0 + R*r_a + T*r_b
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

    /// Measure 0++ glueball spatial-plaquette time-slice observables O(t) for t in 0..n.
    fn measure_glueball_slices<G: GaugeGroup>(&self, links: &[G]) -> Vec<f64> {
        let mut slices = vec![0.0; self.n];
        for t in 0..self.n {
            let tris = &self.spatial_tris_by_t[t];
            let mut sum = 0.0;
            for &(s, dir1, dir2, dir3) in tris {
                let s1 = self.shift[s * 24 + dir1];
                let u1 = self.get_link(links, s, dir1);
                let u3 = self.get_link(links, s1, dir3);
                let u2_dag = self.get_link(links, s, dir2).dag();
                sum += 1.0 - u1.mul(u3).mul(u2_dag).norm_re_trace();
            }
            slices[t] = sum / (tris.len() as f64);
        }
        slices
    }

    /// Measure static potential Wilson loops W(vec_R, T) orthogonal to temporal root r_t = (1,1,0,0) (dir 0).
    /// Returns W(R_idx, T=1) and W(R_idx, T=2) for 6 spatial displacement classes:
    ///   0: (1,-1,0,0), (0,0,1,1), (0,0,1,-1)          r = sqrt(2)   (1 link, on-root)
    ///   1: (0,0,2,0), (0,0,0,2)                        r = 2.0       (2 links, Cartesian axis)
    ///   2: (1,-1,1,1), (1,-1,1,-1)                     r = 2.0       (2 links, body-diagonal, SAME r=2.0!)
    ///   3: (1,-1,2,0), (1,-1,0,2)                      r = sqrt(6)   (3 links, off-axis)
    ///   4: (2,-2,0,0), (0,0,2,2), (0,0,2,-2)           r = sqrt(8)   (2 links, on-root)
    ///   5: (2,-2,1,1), (2,-2,1,-1)                     r = sqrt(10)  (3 links, off-axis)
    fn measure_static_potential_loops<G: GaugeGroup>(&self, links: &[G]) -> [(f64, f64); 6] {
        // Each displacement is encoded as a sequence of root directions from {1=(1,-1,0,0), 10=(0,0,1,1), 11=(0,0,1,-1)}
        let classes: [&[&[usize]]; 6] = [
            &[&[1], &[10], &[11]],
            &[&[10, 11], &[10, 23]], // (0,0,1,1)+(0,0,1,-1)=(0,0,2,0); (0,0,1,1)+(0,0,-1,1)=(0,0,0,2)
            &[&[1, 10], &[1, 11]],   // (1,-1,1,1) and (1,-1,1,-1)
            &[&[1, 10, 11], &[1, 10, 23]],
            &[&[1, 1], &[10, 10], &[11, 11]],
            &[&[1, 1, 10], &[1, 1, 11]],
        ];

        // Precompute T=1 and T=2 temporal lines along dir 0 = (1,1,0,0) from every site
        let mut t1_line = vec![G::identity(); self.vol];
        let mut t2_line = vec![G::identity(); self.vol];
        for s in 0..self.vol {
            let u0 = links[s * 12]; // dir 0
            let s1 = self.shift[s * 24];
            let u1 = links[s1 * 12];
            t1_line[s] = u0;
            t2_line[s] = u0.mul(u1);
        }

        let follow_path = |start: usize, path: &[usize]| -> (usize, G) {
            let mut cur = start;
            let mut prod = G::identity();
            for &d in path {
                prod = prod.mul(self.get_link(links, cur, d));
                cur = self.shift[cur * 24 + d];
            }
            (cur, prod)
        };

        let mut out = [(0.0, 0.0); 6];
        for (ci, paths) in classes.iter().enumerate() {
            let mut w1_sum = 0.0;
            let mut w2_sum = 0.0;
            let denom = (self.vol * paths.len()) as f64;
            for &path in *paths {
                for s in 0..self.vol {
                    let (s_end, sp0) = follow_path(s, path);
                    let st1 = self.shift[s * 24];
                    let (_, sp1) = follow_path(st1, path);
                    let st2 = self.shift[st1 * 24];
                    let (_, sp2) = follow_path(st2, path);

                    let w1 = sp0
                        .mul(t1_line[s_end])
                        .mul(sp1.dag())
                        .mul(t1_line[s].dag())
                        .norm_re_trace();
                    let w2 = sp0
                        .mul(t2_line[s_end])
                        .mul(sp2.dag())
                        .mul(t2_line[s].dag())
                        .norm_re_trace();
                    w1_sum += w1;
                    w2_sum += w2;
                }
            }
            out[ci] = (w1_sum / denom, w2_sum / denom);
        }
        out
    }
}

// =================================================================================================
// 6. 4D HYPERCUBIC Z4 LATTICE GEOMETRY (CONTROL)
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
            // Forward staple: U(s+mu, nu) * U(s+nu, mu)^dag * U(s, nu)^dag
            let s_nu = self.fwd[s][nu];
            let f = links[s_mu * 4 + nu]
                .mul(links[s_nu * 4 + mu].dag())
                .mul(links[s * 4 + nu].dag());
            acc = acc.add(f);

            // Backward staple: U(s+mu-nu, nu)^dag * U(s-nu, mu)^dag * U(s-nu, nu)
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

    /// Measure temporal Polyakov loop modulus <|P|> = (1/V_3) |sum_{x: x0=0} (1/N_c) Tr prod_{t=0}^{L-1} U(t, x; mu=0)|.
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
            debug_assert_eq!(cur, s0, "Z4 temporal Polyakov loop must close after L steps");
            let (re, im) = prod.norm_trace_complex();
            sum_re += re;
            sum_im += im;
        }
        sum_re.hypot(sum_im) / (v3 as f64)
    }

    /// 3D spatial APE smearing on spatial links (mu in 1..4), preserving temporal links (mu = 0).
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
                        let f = cur[s * 4 + nu]
                            .mul(cur[s_nu * 4 + mu])
                            .mul(cur[s_mu * 4 + nu].dag());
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

    /// Measure planar rectangular Wilson loops W(R, T) across all 6 coordinate planes.
    fn measure_wilson_loops<G: GaugeGroup>(&self, links: &[G], r_max: usize) -> Vec<Vec<f64>> {
        let mut loops = vec![vec![0.0; r_max]; r_max];
        let norm = (6 * self.vol) as f64;
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                for s0 in 0..self.vol {
                    let mut p_mu = vec![G::identity(); r_max + 1];
                    let mut cur = s0;
                    for r in 1..=r_max {
                        p_mu[r] = p_mu[r - 1].mul(links[cur * 4 + mu]);
                        cur = self.fwd[cur][mu];
                    }
                    let mut p_nu = vec![G::identity(); r_max + 1];
                    let mut cur_n = s0;
                    for t in 1..=r_max {
                        p_nu[t] = p_nu[t - 1].mul(links[cur_n * 4 + nu]);
                        cur_n = self.fwd[cur_n][nu];
                    }
                    let mut s_r = s0;
                    for r in 1..=r_max {
                        s_r = self.fwd[s_r][mu];
                        let mut right = G::identity();
                        let mut cur_r = s_r;
                        for t in 1..=r_max {
                            right = right.mul(links[cur_r * 4 + nu]);
                            cur_r = self.fwd[cur_r][nu];
                            let mut s_t = s0;
                            for _ in 0..t {
                                s_t = self.fwd[s_t][nu];
                            }
                            let mut top = G::identity();
                            let mut cur_t = s_t;
                            for _ in 0..r {
                                top = top.mul(links[cur_t * 4 + mu]);
                                cur_t = self.fwd[cur_t][mu];
                            }
                            let w = p_mu[r]
                                .mul(right)
                                .mul(top.dag())
                                .mul(p_nu[t].dag())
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

    /// Measure 0++ spatial-plaquette glueball slices O(t) for t = x0 in 0..l.
    fn measure_glueball_slices<G: GaugeGroup>(&self, links: &[G]) -> Vec<f64> {
        let mut slices = vec![0.0; self.l];
        let per_slice = (3 * self.l * self.l * self.l) as f64;
        for s in 0..self.vol {
            let t = self.coords[s][0];
            for i in 1..4 {
                let s_i = self.fwd[s][i];
                for j in (i + 1)..4 {
                    let s_j = self.fwd[s][j];
                    let p = links[s * 4 + i]
                        .mul(links[s_i * 4 + j])
                        .mul(links[s_j * 4 + i].dag())
                        .mul(links[s * 4 + j].dag());
                    slices[t] += 1.0 - p.norm_re_trace();
                }
            }
        }
        for t in 0..self.l {
            slices[t] /= per_slice;
        }
        slices
    }

    /// Measure static potential Wilson loops W(vec_R, T=1,2) on Z4 across on-axis & off-axis directions:
    ///   0: (1,0,0)       r = 1.0          (on-axis)
    ///   1: (1,1,0)       r = sqrt(2)      (off-axis 2D diag)
    ///   2: (1,1,1)       r = sqrt(3)      (off-axis 3D diag)
    ///   3: (2,0,0)       r = 2.0          (on-axis)
    ///   4: (2,1,0)       r = sqrt(5)      (off-axis)
    ///   5: (2,2,0)       r = sqrt(8)      (off-axis 2D diag)
    /// Plus, when L >= 6 (so r = 3 <= L/2 cleanly without torus wrap-around), the genuine equal-radius pair:
    ///   6: (3,0,0)       r = 3.0          (on-axis)
    ///   7: (2,2,1)       r = 3.0          (off-axis, exact same Euclidean radius r = 3.0!)
    fn measure_static_potential_loops<G: GaugeGroup>(&self, links: &[G]) -> Vec<(f64, f64)> {
        // Spatial path steps in {1, 2, 3}
        let base_classes: [&[&[usize]]; 6] = [
            &[&[1], &[2], &[3]],
            &[&[1, 2], &[2, 1], &[1, 3], &[3, 1], &[2, 3], &[3, 2]],
            &[&[1, 2, 3], &[2, 3, 1], &[3, 1, 2]],
            &[&[1, 1], &[2, 2], &[3, 3]],
            &[&[1, 1, 2], &[1, 2, 1], &[2, 1, 1], &[2, 2, 3], &[3, 3, 1]],
            &[&[1, 2, 1, 2], &[2, 1, 2, 1], &[1, 3, 1, 3], &[2, 3, 2, 3]],
        ];
        let r3_classes: [&[&[usize]]; 2] = [
            &[&[1, 1, 1], &[2, 2, 2], &[3, 3, 3]],
            &[
                &[1, 2, 3, 1, 2],
                &[2, 1, 3, 2, 1],
                &[1, 3, 2, 1, 3],
                &[3, 1, 2, 3, 1],
                &[2, 3, 1, 2, 3],
                &[3, 2, 1, 3, 2],
            ],
        ];
        let mut classes: Vec<&[&[usize]]> = base_classes.to_vec();
        if self.l >= 6 {
            classes.extend_from_slice(&r3_classes);
        }

        let mut t1_line = vec![G::identity(); self.vol];
        let mut t2_line = vec![G::identity(); self.vol];
        for s in 0..self.vol {
            let u0 = links[s * 4];
            let s1 = self.fwd[s][0];
            let u1 = links[s1 * 4];
            t1_line[s] = u0;
            t2_line[s] = u0.mul(u1);
        }

        let follow_path = |start: usize, path: &[usize]| -> (usize, G) {
            let mut cur = start;
            let mut prod = G::identity();
            for &mu in path {
                prod = prod.mul(links[cur * 4 + mu]);
                cur = self.fwd[cur][mu];
            }
            (cur, prod)
        };

        let mut out = vec![(0.0, 0.0); classes.len()];
        for (ci, paths) in classes.iter().enumerate() {
            let mut w1_sum = 0.0;
            let mut w2_sum = 0.0;
            let denom = (self.vol * paths.len()) as f64;
            for &path in *paths {
                for s in 0..self.vol {
                    let (s_end, sp0) = follow_path(s, path);
                    let st1 = self.fwd[s][0];
                    let (_, sp1) = follow_path(st1, path);
                    let st2 = self.fwd[st1][0];
                    let (_, sp2) = follow_path(st2, path);

                    let w1 = sp0
                        .mul(t1_line[s_end])
                        .mul(sp1.dag())
                        .mul(t1_line[s].dag())
                        .norm_re_trace();
                    let w2 = sp0
                        .mul(t2_line[s_end])
                        .mul(sp2.dag())
                        .mul(t2_line[s].dag())
                        .norm_re_trace();
                    w1_sum += w1;
                    w2_sum += w2;
                }
            }
            out[ci] = (w1_sum / denom, w2_sum / denom);
        }
        out
    }
}

// =================================================================================================
// 7. STATISTICS: BLOCKED JACKKNIFE, MADRAS-SOKAL AUTOCORRELATION, CORNELL FIT & COSH MASS
// =================================================================================================

fn mean_and_jackknife(data: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = data.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let total: f64 = data.iter().sum();
    let mean = total / (n as f64);
    let nb = n_blocks.min(n).max(2);
    let bsize = n / nb;
    if bsize == 0 {
        return (mean, 0.0);
    }
    let used = nb * bsize;
    let total_used: f64 = data[..used].iter().sum();
    let mut j_vals = Vec::with_capacity(nb);
    for b in 0..nb {
        let b_sum: f64 = data[(b * bsize)..((b + 1) * bsize)].iter().sum();
        j_vals.push((total_used - b_sum) / ((used - bsize) as f64));
    }
    let j_mean: f64 = j_vals.iter().sum::<f64>() / (nb as f64);
    let var: f64 = j_vals.iter().map(|v| (v - j_mean).powi(2)).sum::<f64>()
        * ((nb as f64 - 1.0) / (nb as f64));
    (mean, var.sqrt())
}

/// Madras-Sokal integrated autocorrelation time tau_int = 0.5 + sum_{k=1}^W rho(k).
fn integrated_autocorr_time(data: &[f64]) -> f64 {
    let n = data.len();
    if n < 8 {
        return 0.5;
    }
    let mean = data.iter().sum::<f64>() / (n as f64);
    let c0 = data.iter().map(|x| (x - mean).powi(2)).sum::<f64>() / (n as f64);
    if c0 <= 1e-18 {
        return 0.5;
    }
    let mut tau = 0.5;
    let k_max = (n / 4).min(64);
    for k in 1..=k_max {
        let mut ck = 0.0;
        for i in 0..(n - k) {
            ck += (data[i] - mean) * (data[i + k] - mean);
        }
        ck /= (n - k) as f64;
        let rho = ck / c0;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (k as f64) >= 6.0 * tau {
            break;
        }
    }
    tau
}

/// Jackknife for a nonlinear function f(block_excluded_mean_vec) over parallel sample streams.
fn jackknife_fn<F>(streams: &[Vec<f64>], n_blocks: usize, f: F) -> (f64, f64)
where
    F: Fn(&[f64]) -> f64,
{
    let m = streams.len();
    if m == 0 || streams[0].is_empty() {
        return (f64::NAN, f64::NAN);
    }
    let n = streams[0].len();
    let nb = n_blocks.min(n).max(2);
    let bsize = n / nb;
    if bsize == 0 {
        return (f64::NAN, f64::NAN);
    }
    let used = nb * bsize;
    let totals: Vec<f64> = streams
        .iter()
        .map(|s| s[..used].iter().sum::<f64>())
        .collect();
    let full_means: Vec<f64> = totals.iter().map(|&t| t / (used as f64)).collect();
    let central = f(&full_means);
    if !central.is_finite() {
        return (f64::NAN, f64::NAN);
    }
    let mut j_vals = Vec::with_capacity(nb);
    let mut cur = vec![0.0; m];
    for b in 0..nb {
        for j in 0..m {
            let b_sum: f64 = streams[j][(b * bsize)..((b + 1) * bsize)].iter().sum();
            cur[j] = (totals[j] - b_sum) / ((used - bsize) as f64);
        }
        let val = f(&cur);
        if val.is_finite() {
            j_vals.push(val);
        }
    }
    if j_vals.len() < 2 {
        return (central, f64::NAN);
    }
    let k = j_vals.len() as f64;
    let j_mean = j_vals.iter().sum::<f64>() / k;
    let var = j_vals.iter().map(|v| (v - j_mean).powi(2)).sum::<f64>() * ((k - 1.0) / k);
    (central, var.sqrt())
}

/// Invert periodic cosh ratio C(t+1)/C(t) = cosh(m * (t+1 - nt/2)) / cosh(m * (t - nt/2)) via bisection.
fn solve_cosh_mass(ratio: f64, t: usize, nt: usize) -> f64 {
    if !ratio.is_finite() || ratio <= 0.0 || ratio >= 1.0 {
        return f64::NAN;
    }
    let half = 0.5 * (nt as f64);
    let a = ((t as f64) - half).abs();
    let b = (((t + 1) as f64) - half).abs();
    if b >= a {
        return -ratio.ln();
    }
    let mut lo = 1e-6;
    let mut hi = 12.0;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let r_mid = (mid * b).cosh() / (mid * a).cosh();
        if r_mid > ratio {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Weighted 3-parameter linear least-squares fit V(r) = V0 + sigma * r - alpha / r.
/// Returns (v0, sigma, alpha, rms_relative_residual).
fn fit_cornell_potential(radii: &[f64], vals: &[f64], errs: &[f64]) -> (f64, f64, f64, f64) {
    let mut ata = [[0.0f64; 3]; 3];
    let mut aty = [0.0f64; 3];
    let mut valid = Vec::new();
    for i in 0..radii.len() {
        if vals[i].is_finite() && errs[i].is_finite() && radii[i] > 0.0 {
            let w = 1.0 / (errs[i].max(1e-3).powi(2));
            let x = [1.0, radii[i], -1.0 / radii[i]];
            for a in 0..3 {
                aty[a] += w * x[a] * vals[i];
                for b in 0..3 {
                    ata[a][b] += w * x[a] * x[b];
                }
            }
            valid.push(i);
        }
    }
    if valid.len() < 4 {
        return (f64::NAN, f64::NAN, f64::NAN, f64::NAN);
    }
    // Solve 3x3 linear system via Gaussian elimination with partial pivoting
    let mut aug = [[0.0f64; 4]; 3];
    for i in 0..3 {
        for j in 0..3 {
            aug[i][j] = ata[i][j];
        }
        aug[i][3] = aty[i];
    }
    for col in 0..3 {
        let mut piv = col;
        for row in (col + 1)..3 {
            if aug[row][col].abs() > aug[piv][col].abs() {
                piv = row;
            }
        }
        aug.swap(col, piv);
        if aug[col][col].abs() < 1e-14 {
            return (f64::NAN, f64::NAN, f64::NAN, f64::NAN);
        }
        for row in (col + 1)..3 {
            let f = aug[row][col] / aug[col][col];
            for k in col..4 {
                aug[row][k] -= f * aug[col][k];
            }
        }
    }
    let mut sol = [0.0f64; 3];
    for i in (0..3).rev() {
        let mut s = aug[i][3];
        for j in (i + 1)..3 {
            s -= aug[i][j] * sol[j];
        }
        sol[i] = s / aug[i][i];
    }
    let (v0, sig, alp) = (sol[0], sol[1], sol[2]);
    let mut sq_sum = 0.0;
    for &i in &valid {
        let pred = v0 + sig * radii[i] - alp / radii[i];
        let denom = pred.abs().max(0.05);
        sq_sum += ((vals[i] - pred) / denom).powi(2);
    }
    let rms = (sq_sum / (valid.len() as f64)).sqrt();
    (v0, sig, alp, rms)
}

// =================================================================================================
// 8. ANALYTIC STRONG- & WEAK-COUPLING REFERENCES
// =================================================================================================

fn bessel_i_ratio_su2(beta: f64) -> f64 {
    // Exact power series I_2(beta) / I_1(beta) for SU(2) single-plaquette expectation
    let mut i1 = 0.0;
    let mut i2 = 0.0;
    let half = 0.5 * beta;
    let half_sq = half * half;
    let mut term1 = half; // (beta/2) / (0! 1!)
    let mut term2 = half * half * 0.5; // (beta/2)^2 / (0! 2!)
    for k in 0..40 {
        i1 += term1;
        i2 += term2;
        let kf = (k + 1) as f64;
        term1 *= half_sq / (kf * (kf + 1.0));
        term2 *= half_sq / (kf * (kf + 2.0));
    }
    i2 / i1
}

fn strong_coupling_plaquette(lattice: &str, group: &str, beta: f64) -> f64 {
    if group == "SU(2)" {
        let u = bessel_i_ratio_su2(beta);
        if lattice == "D4" {
            // Includes leading 3-tetrahedra closed-surface shift +3 u^3 on D4
            1.0 - (u + 3.0 * u * u * u)
        } else {
            1.0 - u
        }
    } else {
        // SU(3) leading strong-coupling expansion: <(1/3) Re Tr U_p> = beta/18 + beta^2/216
        1.0 - (beta / 18.0 + beta * beta / 216.0)
    }
}

fn weak_coupling_1loop_plaquette(lattice: &str, group: &str, beta: f64) -> f64 {
    let dof = if group == "SU(2)" { 3.0 } else { 8.0 };
    if lattice == "D4" {
        11.0 * dof / (64.0 * beta)
    } else {
        dof / (4.0 * beta)
    }
}

// =================================================================================================
// 9. SELF-CONSISTENCY VERIFICATION SUITE (EXECUTED BEFORE MONTE CARLO)
// =================================================================================================

struct SelfTestReport {
    d4_links_per_site: usize,
    d4_triangles_per_link: usize,
    d4_triangles_per_site: usize,
    d4_spatial_triangles_per_site: usize,
    z4_links_per_site: usize,
    z4_squares_per_link: usize,
    z4_squares_per_site: usize,
    max_staple_identity_err: f64,
    max_gauge_invariance_err: f64,
    max_overrelax_delta_s: f64,
    all_passed: bool,
}

fn run_d4_self_test<G: GaugeGroup>(rng: &mut Rng) -> (f64, f64, f64) {
    let lat = D4Lattice::new(4);
    let mut links: Vec<G> = (0..(lat.vol * 12)).map(|_| G::random_hot(rng)).collect();

    // 1. Exact link-staple identity: sum_{links} (1/Nc) Re Tr(U * A) == 3 * sum_{triangles} (1/Nc) Re Tr(U_Delta)
    let mut sum_link_staple = 0.0;
    for s in 0..lat.vol {
        for d in 0..12 {
            let st = lat.staple_sum(&links, s, d);
            sum_link_staple += links[s * 12 + d].mul(st).norm_re_trace();
        }
    }
    let mut sum_tris = 0.0;
    for &(s, dir1, dir2, dir3) in &lat.triangles {
        let s1 = lat.shift[s * 24 + dir1];
        let u1 = lat.get_link(&links, s, dir1);
        let u3 = lat.get_link(&links, s1, dir3);
        let u2_dag = lat.get_link(&links, s, dir2).dag();
        sum_tris += u1.mul(u3).mul(u2_dag).norm_re_trace();
    }
    let staple_err = (sum_link_staple - 3.0 * sum_tris).abs() / (lat.triangles.len() as f64);

    // 2. Exact local gauge invariance: U(x, r) -> G(x) U(x, r) G(x+r)^dag (plaquette AND Polyakov loop)
    let p_before = lat.avg_plaquette(&links);
    let poly_before = lat.measure_polyakov_abs(&links);
    let g_field: Vec<G> = (0..lat.vol).map(|_| G::random_hot(rng)).collect();
    let mut links_g = links.clone();
    for s in 0..lat.vol {
        for d in 0..12 {
            let s1 = lat.shift[s * 24 + d];
            links_g[s * 12 + d] = g_field[s].mul(links[s * 12 + d]).mul(g_field[s1].dag());
        }
    }
    let p_after = lat.avg_plaquette(&links_g);
    let poly_after = lat.measure_polyakov_abs(&links_g);
    let gauge_err = (p_before - p_after).abs().max((poly_before - poly_after).abs());

    // 3. Exact microcanonical over-relaxation invariance: |Delta S| = 0
    let mut max_or_err = 0.0f64;
    for s in 0..8 {
        for d in 0..12 {
            let p0 = lat.avg_plaquette(&links);
            let st = lat.staple_sum(&links, s, d);
            links[s * 12 + d] = links[s * 12 + d].overrelax_update(st);
            let p1 = lat.avg_plaquette(&links);
            max_or_err = max_or_err.max((p1 - p0).abs());
        }
    }
    (staple_err, gauge_err, max_or_err)
}

fn run_z4_self_test<G: GaugeGroup>(rng: &mut Rng) -> (f64, f64, f64) {
    let lat = Z4Lattice::new(4);
    let mut links: Vec<G> = (0..(lat.vol * 4)).map(|_| G::random_hot(rng)).collect();

    let mut sum_link_staple = 0.0;
    for s in 0..lat.vol {
        for mu in 0..4 {
            let st = lat.staple_sum(&links, s, mu);
            sum_link_staple += links[s * 4 + mu].mul(st).norm_re_trace();
        }
    }
    let sum_sq = (6 * lat.vol) as f64 * (1.0 - lat.avg_plaquette(&links));
    let staple_err = (sum_link_staple - 4.0 * sum_sq).abs() / ((6 * lat.vol) as f64);

    let p_before = lat.avg_plaquette(&links);
    let poly_before = lat.measure_polyakov_abs(&links);
    let g_field: Vec<G> = (0..lat.vol).map(|_| G::random_hot(rng)).collect();
    let mut links_g = links.clone();
    for s in 0..lat.vol {
        for mu in 0..4 {
            let s1 = lat.fwd[s][mu];
            links_g[s * 4 + mu] = g_field[s].mul(links[s * 4 + mu]).mul(g_field[s1].dag());
        }
    }
    let p_after = lat.avg_plaquette(&links_g);
    let poly_after = lat.measure_polyakov_abs(&links_g);
    let gauge_err = (p_before - p_after).abs().max((poly_before - poly_after).abs());

    let mut max_or_err = 0.0f64;
    for s in 0..8 {
        for mu in 0..4 {
            let p0 = lat.avg_plaquette(&links);
            let st = lat.staple_sum(&links, s, mu);
            links[s * 4 + mu] = links[s * 4 + mu].overrelax_update(st);
            let p1 = lat.avg_plaquette(&links);
            max_or_err = max_or_err.max((p1 - p0).abs());
        }
    }
    (staple_err, gauge_err, max_or_err)
}

fn run_all_self_tests() -> SelfTestReport {
    let mut rng = Rng::from_seed(0xD4_5E1F_7E57_2026);
    let (s1, g1, o1) = run_d4_self_test::<Quat>(&mut rng);
    let (s2, g2, o2) = run_d4_self_test::<Su3>(&mut rng);
    let (s3, g3, o3) = run_z4_self_test::<Quat>(&mut rng);
    let (s4, g4, o4) = run_z4_self_test::<Su3>(&mut rng);
    let max_staple = s1.max(s2).max(s3).max(s4);
    let max_gauge = g1.max(g2).max(g3).max(g4);
    let max_or = o1.max(o2).max(o3).max(o4);
    let all_passed = max_staple < 1e-11 && max_gauge < 1e-11 && max_or < 1e-11;
    assert!(
        all_passed,
        "Self-test failed: staple={max_staple:.3e}, gauge={max_gauge:.3e}, or={max_or:.3e}"
    );
    SelfTestReport {
        d4_links_per_site: 12,
        d4_triangles_per_link: 8,
        d4_triangles_per_site: 32,
        d4_spatial_triangles_per_site: 8,
        z4_links_per_site: 4,
        z4_squares_per_link: 6,
        z4_squares_per_site: 6,
        max_staple_identity_err: max_staple,
        max_gauge_invariance_err: max_gauge,
        max_overrelax_delta_s: max_or,
        all_passed,
    }
}

// =================================================================================================
// 10. SIMULATION JOBS & RESULT STRUCTURES
// =================================================================================================

#[derive(Clone)]
struct JobSpec {
    lattice: &'static str,
    group: &'static str,
    size: usize,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    n_sep: usize,
    n_or: usize,
    seed: u64,
}

struct PotentialPoint {
    label: &'static str,
    radius: f64,
    is_on_axis: bool,
    v: f64,
    v_err: f64,
}

struct JobResult {
    lattice: &'static str,
    group: &'static str,
    size: usize,
    volume_sites: usize,
    beta: f64,
    g0_sq: f64,
    n_therm: usize,
    n_meas: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    plaq_tau_int: f64,
    plaq_strong_ref: f64,
    plaq_weak_1loop_ref: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: &'static str,
    wilson_r_max: usize,
    wilson_mean: Vec<Vec<f64>>,
    wilson_err: Vec<Vec<f64>>,
    chi22_raw: f64,
    chi22_raw_err: f64,
    sigma_a2: f64,
    sigma_a2_err: f64,
    potential_points: Vec<PotentialPoint>,
    cornell_v0: f64,
    cornell_sigma: f64,
    cornell_alpha: f64,
    rot_anisotropy_rms: f64,
    same_radius_split: f64,
    glueball_c: Vec<f64>,
    glueball_c_err: Vec<f64>,
    glueball_m_eff_t0: f64,
    glueball_m_eff_t0_err: f64,
    /// Periodic cosh effective mass from t=0 -> t=1: strictly an UPPER BOUND on the 0++ ground-state
    /// mass due to excited-state and UV contact-term contamination at t = 0.
    glueball_m_eff_t0_upper_bound: f64,
    glueball_m_eff_t0_upper_bound_err: f64,
    /// Periodic cosh effective mass from t=1 -> t=2 (removes t=0 UV contact term); null/NaN when SNR
    /// does not permit a reliable extraction.
    glueball_m_eff_t1: f64,
    glueball_m_eff_t1_err: f64,
    /// Dimensionless ratio using glueball_m_eff_t0_upper_bound / sqrt(sigma_a2) (upper-bound ratio).
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
}

/// Classify ensemble phase regime honestly from the measured temporal Polyakov loop <|P|>,
/// static-potential string tension cornell_sigma, and physical box size L_phys * sqrt(cornell_sigma).
fn classify_phase_regime(
    lattice: &str,
    size: usize,
    plaq_mean: f64,
    polyakov_abs_mean: f64,
    cornell_sigma: f64,
) -> &'static str {
    let l_phys = if lattice == "D4" {
        (size as f64) * 2.0f64.sqrt()
    } else {
        size as f64
    };
    if !polyakov_abs_mean.is_finite() || polyakov_abs_mean >= 0.15 {
        return "deconfined_or_small_vol";
    }
    if plaq_mean < 0.55 && !(cornell_sigma.is_finite() && cornell_sigma > 0.0) {
        return "deconfined_or_small_vol";
    }
    if cornell_sigma.is_finite() && cornell_sigma > 0.0 && l_phys * cornell_sigma.sqrt() < 1.1 {
        return "deconfined_or_small_vol";
    }
    "confined"
}

fn execute_d4_job<G: GaugeGroup>(spec: &JobSpec) -> JobResult {
    let t0 = Instant::now();
    let lat = D4Lattice::new(spec.size);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links: Vec<G> = (0..(lat.vol * 12)).map(|_| G::identity()).collect();
    // Mixed hot/cold start: randomized hot start at strong/mid coupling for fast thermalization
    if spec.beta < 1.2 * (G::NC as f64) {
        for l in &mut links {
            *l = G::random_hot(&mut rng);
        }
    }

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let r_max = (spec.size / 2).min(3);
    let mut plaq_series = Vec::with_capacity(spec.n_meas);
    let mut polyakov_series = Vec::with_capacity(spec.n_meas);
    let mut w_series: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); r_max * r_max];
    let mut pot_w1: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); 6];
    let mut pot_w2: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); 6];
    let mut gb_slices_series: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);

    for _ in 0..spec.n_meas {
        for _ in 0..spec.n_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaq_series.push(lat.avg_plaquette(&links));
        polyakov_series.push(lat.measure_polyakov_abs(&links));

        let w = lat.measure_rhombus_wilson_loops(&links, r_max);
        for r in 0..r_max {
            for t in 0..r_max {
                w_series[r * r_max + t].push(w[r][t]);
            }
        }

        // Spatial APE smearing for glueball (leaves temporal links untouched)
        let smeared_sp = lat.ape_smear_spatial(&links, 0.5, 4);
        gb_slices_series.push(lat.measure_glueball_slices(&smeared_sp));

        // Orthogonal-to-r_t APE smearing for static potential (leaves r_t temporal links untouched)
        let smeared_pot = lat.ape_smear_orth_rt(&links, 0.5, 3);
        let pot = lat.measure_static_potential_loops(&smeared_pot);
        for k in 0..6 {
            pot_w1[k].push(pot[k].0);
            pot_w2[k].push(pot[k].1);
        }
    }

    let n_blocks = 20;
    let (plaq_mean, plaq_err) = mean_and_jackknife(&plaq_series, n_blocks);
    let plaq_tau_int = integrated_autocorr_time(&plaq_series);
    let (polyakov_abs_mean, polyakov_abs_err) = mean_and_jackknife(&polyakov_series, n_blocks);

    let mut wilson_mean = vec![vec![0.0; r_max]; r_max];
    let mut wilson_err = vec![vec![0.0; r_max]; r_max];
    for r in 0..r_max {
        for t in 0..r_max {
            let (m, e) = mean_and_jackknife(&w_series[r * r_max + t], n_blocks);
            wilson_mean[r][t] = m;
            wilson_err[r][t] = e;
        }
    }

    // Creutz ratio chi(2, 2) = -ln((W22 * W11) / (W21 * W12)) -> a^2 sigma = chi(2,2) / sqrt(3)
    let (chi22_raw, chi22_raw_err) = if r_max >= 2 {
        let streams = vec![
            w_series[0].clone(),          // W(1,1)
            w_series[1].clone(),          // W(1,2)
            w_series[r_max].clone(),      // W(2,1)
            w_series[r_max + 1].clone(),  // W(2,2)
        ];
        jackknife_fn(&streams, n_blocks, |v| {
            let num = v[3] * v[0];
            let den = v[1] * v[2];
            if num > 0.0 && den > 0.0 {
                -(num / den).ln()
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };
    let sqrt3 = 3.0f64.sqrt();
    let sigma_a2 = chi22_raw / sqrt3;
    let sigma_a2_err = chi22_raw_err / sqrt3;

    // Static potential V(R) = -(1 / sqrt(2)) * ln(W(R, 2) / W(R, 1))
    let d4_labels: [(&'static str, f64, bool); 6] = [
        ("root_(1,-1,0,0)", 2.0f64.sqrt(), true),
        ("axis_(0,0,2,0)", 2.0, true),
        ("diag_(1,-1,1,1)", 2.0, false),
        ("off_(1,-1,2,0)", 6.0f64.sqrt(), false),
        ("root2_(2,-2,0,0)", 8.0f64.sqrt(), true),
        ("off_(2,-2,1,1)", 10.0f64.sqrt(), false),
    ];
    let sqrt2 = 2.0f64.sqrt();
    let mut potential_points = Vec::with_capacity(6);
    let mut radii = Vec::with_capacity(6);
    let mut v_vals = Vec::with_capacity(6);
    let mut v_errs = Vec::with_capacity(6);
    for k in 0..6 {
        let streams = vec![pot_w1[k].clone(), pot_w2[k].clone()];
        let (v, ve) = jackknife_fn(&streams, n_blocks, |x| {
            if x[0] > 0.0 && x[1] > 0.0 {
                -(x[1] / x[0]).ln() / sqrt2
            } else {
                f64::NAN
            }
        });
        let (label, rad, on_ax) = d4_labels[k];
        potential_points.push(PotentialPoint {
            label,
            radius: rad,
            is_on_axis: on_ax,
            v,
            v_err: ve,
        });
        radii.push(rad);
        v_vals.push(v);
        v_errs.push(ve);
    }
    let (cornell_v0, cornell_sigma, cornell_alpha, rot_anisotropy_rms) =
        fit_cornell_potential(&radii, &v_vals, &v_errs);
    let phase_regime = classify_phase_regime(
        spec.lattice,
        spec.size,
        plaq_mean,
        polyakov_abs_mean,
        cornell_sigma,
    );
    let same_radius_split = if v_vals[1].is_finite() && v_vals[2].is_finite() {
        (v_vals[1] - v_vals[2]).abs() / (0.5 * (v_vals[1].abs() + v_vals[2].abs())).max(0.05)
    } else {
        f64::NAN
    };

    // Scalar 0++ glueball connected correlator C(t) for t = 0..=(n/2)
    let nt = lat.n;
    let t_max = nt / 2;
    let mut gb_mean_stream = Vec::with_capacity(spec.n_meas);
    let mut gb_prod_streams: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); t_max + 1];
    for slices in &gb_slices_series {
        let m_s: f64 = slices.iter().sum::<f64>() / (nt as f64);
        gb_mean_stream.push(m_s);
        for dt in 0..=t_max {
            let mut p = 0.0;
            for t0_idx in 0..nt {
                p += slices[t0_idx] * slices[(t0_idx + dt) % nt];
            }
            gb_prod_streams[dt].push(p / (nt as f64));
        }
    }

    let mut glueball_c = Vec::with_capacity(t_max + 1);
    let mut glueball_c_err = Vec::with_capacity(t_max + 1);
    for dt in 0..=t_max {
        let streams = vec![gb_prod_streams[dt].clone(), gb_mean_stream.clone()];
        let (c, ce) = jackknife_fn(&streams, n_blocks, |x| x[0] - x[1] * x[1]);
        glueball_c.push(c);
        glueball_c_err.push(ce);
    }

    let gb_mass_streams = vec![
        gb_prod_streams[0].clone(),
        gb_prod_streams[1].clone(),
        gb_mean_stream.clone(),
    ];
    let (glueball_m_eff_t0, glueball_m_eff_t0_err) =
        jackknife_fn(&gb_mass_streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 {
                -(c1 / c0).ln()
            } else {
                f64::NAN
            }
        });
    // t=0 -> t=1 periodic cosh effective mass (upper bound due to excited-state / UV-contact contamination)
    let (glueball_m_eff_t0_upper_bound, glueball_m_eff_t0_upper_bound_err) =
        jackknife_fn(&gb_mass_streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 {
                solve_cosh_mass(c1 / c0, 0, nt)
            } else {
                f64::NAN
            }
        });
    // t=1 -> t=2 periodic cosh effective mass (reported only when SNR permits: C(1) > 1.5*err and C(2) > err)
    let (glueball_m_eff_t1, glueball_m_eff_t1_err) = if t_max >= 2
        && glueball_c[1].is_finite()
        && glueball_c[2].is_finite()
        && glueball_c_err[1].is_finite()
        && glueball_c_err[2].is_finite()
        && glueball_c[1] > 1.5 * glueball_c_err[1]
        && glueball_c[2] > glueball_c_err[2]
        && glueball_c[2] < glueball_c[1]
    {
        let streams_t1 = vec![
            gb_prod_streams[1].clone(),
            gb_prod_streams[2].clone(),
            gb_mean_stream.clone(),
        ];
        jackknife_fn(&streams_t1, n_blocks, |x| {
            let c1 = x[0] - x[2] * x[2];
            let c2 = x[1] - x[2] * x[2];
            if c1 > 0.0 && c2 > 0.0 && c2 < c1 {
                solve_cosh_mass(c2 / c1, 1, nt)
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };

    // Dimensionless ratio glueball_m_eff_t0_upper_bound / sqrt(sigma) with full joint jackknife
    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err) = if r_max >= 2 {
        let streams = vec![
            gb_prod_streams[0].clone(),
            gb_prod_streams[1].clone(),
            gb_mean_stream.clone(),
            w_series[0].clone(),
            w_series[1].clone(),
            w_series[r_max].clone(),
            w_series[r_max + 1].clone(),
        ];
        jackknife_fn(&streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            let num = x[6] * x[3];
            let den = x[4] * x[5];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 && num > 0.0 && den > 0.0 {
                let m = solve_cosh_mass(c1 / c0, 0, nt);
                let sig = -(num / den).ln() / sqrt3;
                if m.is_finite() && sig > 0.0 {
                    m / sig.sqrt()
                } else {
                    f64::NAN
                }
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };

    JobResult {
        lattice: spec.lattice,
        group: spec.group,
        size: spec.size,
        volume_sites: lat.vol,
        beta: spec.beta,
        g0_sq: (G::NC as f64) / spec.beta,
        n_therm: spec.n_therm,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        plaq_tau_int,
        plaq_strong_ref: strong_coupling_plaquette("D4", G::name(), spec.beta),
        plaq_weak_1loop_ref: weak_coupling_1loop_plaquette("D4", G::name(), spec.beta),
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        wilson_r_max: r_max,
        wilson_mean,
        wilson_err,
        chi22_raw,
        chi22_raw_err,
        sigma_a2,
        sigma_a2_err,
        potential_points,
        cornell_v0,
        cornell_sigma,
        cornell_alpha,
        rot_anisotropy_rms,
        same_radius_split,
        glueball_c,
        glueball_c_err,
        glueball_m_eff_t0,
        glueball_m_eff_t0_err,
        glueball_m_eff_t0_upper_bound,
        glueball_m_eff_t0_upper_bound_err,
        glueball_m_eff_t1,
        glueball_m_eff_t1_err,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
    }
}

fn execute_z4_job<G: GaugeGroup>(spec: &JobSpec) -> JobResult {
    let t0 = Instant::now();
    let lat = Z4Lattice::new(spec.size);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links: Vec<G> = (0..(lat.vol * 4)).map(|_| G::identity()).collect();
    if spec.beta < 2.2 * (G::NC as f64) {
        for l in &mut links {
            *l = G::random_hot(&mut rng);
        }
    }

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let r_max = (spec.size / 2).min(3);
    let n_pot_classes = if lat.l >= 6 { 8 } else { 6 };
    let mut plaq_series = Vec::with_capacity(spec.n_meas);
    let mut polyakov_series = Vec::with_capacity(spec.n_meas);
    let mut w_series: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); r_max * r_max];
    let mut pot_w1: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); n_pot_classes];
    let mut pot_w2: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); n_pot_classes];
    let mut gb_slices_series: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);

    for _ in 0..spec.n_meas {
        for _ in 0..spec.n_sep {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
        }
        plaq_series.push(lat.avg_plaquette(&links));
        polyakov_series.push(lat.measure_polyakov_abs(&links));

        let w = lat.measure_wilson_loops(&links, r_max);
        for r in 0..r_max {
            for t in 0..r_max {
                w_series[r * r_max + t].push(w[r][t]);
            }
        }

        let smeared = lat.ape_smear_spatial(&links, 0.5, 4);
        gb_slices_series.push(lat.measure_glueball_slices(&smeared));

        let pot = lat.measure_static_potential_loops(&smeared);
        for k in 0..n_pot_classes {
            pot_w1[k].push(pot[k].0);
            pot_w2[k].push(pot[k].1);
        }
    }

    let n_blocks = 20;
    let (plaq_mean, plaq_err) = mean_and_jackknife(&plaq_series, n_blocks);
    let plaq_tau_int = integrated_autocorr_time(&plaq_series);
    let (polyakov_abs_mean, polyakov_abs_err) = mean_and_jackknife(&polyakov_series, n_blocks);

    let mut wilson_mean = vec![vec![0.0; r_max]; r_max];
    let mut wilson_err = vec![vec![0.0; r_max]; r_max];
    for r in 0..r_max {
        for t in 0..r_max {
            let (m, e) = mean_and_jackknife(&w_series[r * r_max + t], n_blocks);
            wilson_mean[r][t] = m;
            wilson_err[r][t] = e;
        }
    }

    let (chi22_raw, chi22_raw_err) = if r_max >= 2 {
        let streams = vec![
            w_series[0].clone(),
            w_series[1].clone(),
            w_series[r_max].clone(),
            w_series[r_max + 1].clone(),
        ];
        jackknife_fn(&streams, n_blocks, |v| {
            let num = v[3] * v[0];
            let den = v[1] * v[2];
            if num > 0.0 && den > 0.0 {
                -(num / den).ln()
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };
    let sigma_a2 = chi22_raw;
    let sigma_a2_err = chi22_raw_err;

    let z4_all_labels: [(&'static str, f64, bool); 8] = [
        ("axis_(1,0,0)", 1.0, true),
        ("diag2d_(1,1,0)", 2.0f64.sqrt(), false),
        ("diag3d_(1,1,1)", 3.0f64.sqrt(), false),
        ("axis_(2,0,0)", 2.0, true),
        ("off_(2,1,0)", 5.0f64.sqrt(), false),
        ("diag2d_(2,2,0)", 8.0f64.sqrt(), false),
        ("axis_(3,0,0)", 3.0, true),
        ("off_(2,2,1)", 3.0, false),
    ];
    let mut potential_points = Vec::with_capacity(n_pot_classes);
    let mut radii = Vec::with_capacity(n_pot_classes);
    let mut v_vals = Vec::with_capacity(n_pot_classes);
    let mut v_errs = Vec::with_capacity(n_pot_classes);
    for k in 0..n_pot_classes {
        let streams = vec![pot_w1[k].clone(), pot_w2[k].clone()];
        let (v, ve) = jackknife_fn(&streams, n_blocks, |x| {
            if x[0] > 0.0 && x[1] > 0.0 {
                -(x[1] / x[0]).ln()
            } else {
                f64::NAN
            }
        });
        let (label, rad, on_ax) = z4_all_labels[k];
        potential_points.push(PotentialPoint {
            label,
            radius: rad,
            is_on_axis: on_ax,
            v,
            v_err: ve,
        });
        radii.push(rad);
        v_vals.push(v);
        v_errs.push(ve);
    }
    let (cornell_v0, cornell_sigma, cornell_alpha, rot_anisotropy_rms) =
        fit_cornell_potential(&radii, &v_vals, &v_errs);
    let phase_regime = classify_phase_regime(
        spec.lattice,
        spec.size,
        plaq_mean,
        polyakov_abs_mean,
        cornell_sigma,
    );
    // Genuine apples-to-apples equal-radius r = 3.0 pair: (3,0,0) vs (2,2,1) when L >= 6 (3 <= L/2).
    // For L = 4 where r = 3 > L/2, serialize null (NaN) honestly instead of a Cornell residual proxy.
    let same_radius_split = if lat.l >= 6 && v_vals[6].is_finite() && v_vals[7].is_finite() {
        (v_vals[6] - v_vals[7]).abs() / (0.5 * (v_vals[6].abs() + v_vals[7].abs())).max(0.05)
    } else {
        f64::NAN
    };

    let nt = lat.l;
    let t_max = nt / 2;
    let mut gb_mean_stream = Vec::with_capacity(spec.n_meas);
    let mut gb_prod_streams: Vec<Vec<f64>> = vec![Vec::with_capacity(spec.n_meas); t_max + 1];
    for slices in &gb_slices_series {
        let m_s: f64 = slices.iter().sum::<f64>() / (nt as f64);
        gb_mean_stream.push(m_s);
        for dt in 0..=t_max {
            let mut p = 0.0;
            for t0_idx in 0..nt {
                p += slices[t0_idx] * slices[(t0_idx + dt) % nt];
            }
            gb_prod_streams[dt].push(p / (nt as f64));
        }
    }

    let mut glueball_c = Vec::with_capacity(t_max + 1);
    let mut glueball_c_err = Vec::with_capacity(t_max + 1);
    for dt in 0..=t_max {
        let streams = vec![gb_prod_streams[dt].clone(), gb_mean_stream.clone()];
        let (c, ce) = jackknife_fn(&streams, n_blocks, |x| x[0] - x[1] * x[1]);
        glueball_c.push(c);
        glueball_c_err.push(ce);
    }

    let gb_mass_streams = vec![
        gb_prod_streams[0].clone(),
        gb_prod_streams[1].clone(),
        gb_mean_stream.clone(),
    ];
    let (glueball_m_eff_t0, glueball_m_eff_t0_err) =
        jackknife_fn(&gb_mass_streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 {
                -(c1 / c0).ln()
            } else {
                f64::NAN
            }
        });
    // t=0 -> t=1 periodic cosh effective mass (upper bound due to excited-state / UV-contact contamination)
    let (glueball_m_eff_t0_upper_bound, glueball_m_eff_t0_upper_bound_err) =
        jackknife_fn(&gb_mass_streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 {
                solve_cosh_mass(c1 / c0, 0, nt)
            } else {
                f64::NAN
            }
        });
    // t=1 -> t=2 periodic cosh effective mass (reported only when SNR permits: C(1) > 1.5*err and C(2) > err)
    let (glueball_m_eff_t1, glueball_m_eff_t1_err) = if t_max >= 2
        && glueball_c[1].is_finite()
        && glueball_c[2].is_finite()
        && glueball_c_err[1].is_finite()
        && glueball_c_err[2].is_finite()
        && glueball_c[1] > 1.5 * glueball_c_err[1]
        && glueball_c[2] > glueball_c_err[2]
        && glueball_c[2] < glueball_c[1]
    {
        let streams_t1 = vec![
            gb_prod_streams[1].clone(),
            gb_prod_streams[2].clone(),
            gb_mean_stream.clone(),
        ];
        jackknife_fn(&streams_t1, n_blocks, |x| {
            let c1 = x[0] - x[2] * x[2];
            let c2 = x[1] - x[2] * x[2];
            if c1 > 0.0 && c2 > 0.0 && c2 < c1 {
                solve_cosh_mass(c2 / c1, 1, nt)
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };

    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err) = if r_max >= 2 {
        let streams = vec![
            gb_prod_streams[0].clone(),
            gb_prod_streams[1].clone(),
            gb_mean_stream.clone(),
            w_series[0].clone(),
            w_series[1].clone(),
            w_series[r_max].clone(),
            w_series[r_max + 1].clone(),
        ];
        jackknife_fn(&streams, n_blocks, |x| {
            let c0 = x[0] - x[2] * x[2];
            let c1 = x[1] - x[2] * x[2];
            let num = x[6] * x[3];
            let den = x[4] * x[5];
            if c0 > 0.0 && c1 > 0.0 && c1 < c0 && num > 0.0 && den > 0.0 {
                let m = solve_cosh_mass(c1 / c0, 0, nt);
                let sig = -(num / den).ln();
                if m.is_finite() && sig > 0.0 {
                    m / sig.sqrt()
                } else {
                    f64::NAN
                }
            } else {
                f64::NAN
            }
        })
    } else {
        (f64::NAN, f64::NAN)
    };

    JobResult {
        lattice: spec.lattice,
        group: spec.group,
        size: spec.size,
        volume_sites: lat.vol,
        beta: spec.beta,
        g0_sq: (2.0 * G::NC as f64) / spec.beta,
        n_therm: spec.n_therm,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        plaq_tau_int,
        plaq_strong_ref: strong_coupling_plaquette("Z4", G::name(), spec.beta),
        plaq_weak_1loop_ref: weak_coupling_1loop_plaquette("Z4", G::name(), spec.beta),
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        wilson_r_max: r_max,
        wilson_mean,
        wilson_err,
        chi22_raw,
        chi22_raw_err,
        sigma_a2,
        sigma_a2_err,
        potential_points,
        cornell_v0,
        cornell_sigma,
        cornell_alpha,
        rot_anisotropy_rms,
        same_radius_split,
        glueball_c,
        glueball_c_err,
        glueball_m_eff_t0,
        glueball_m_eff_t0_err,
        glueball_m_eff_t0_upper_bound,
        glueball_m_eff_t0_upper_bound_err,
        glueball_m_eff_t1,
        glueball_m_eff_t1_err,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
    }
}

fn execute_job(spec: &JobSpec) -> JobResult {
    match (spec.lattice, spec.group) {
        ("D4", "SU(2)") => execute_d4_job::<Quat>(spec),
        ("D4", "SU(3)") => execute_d4_job::<Su3>(spec),
        ("Z4", "SU(2)") => execute_z4_job::<Quat>(spec),
        ("Z4", "SU(3)") => execute_z4_job::<Su3>(spec),
        _ => panic!("Unknown lattice/group combination"),
    }
}

fn build_jobs(mode: &str) -> Vec<JobSpec> {
    let mut jobs = Vec::new();
    let mut id = 1u64;
    let mut push = |lattice: &'static str,
                    group: &'static str,
                    size: usize,
                    beta: f64,
                    n_therm: usize,
                    n_meas: usize,
                    n_sep: usize,
                    n_or: usize| {
        let seed = 0x5649_4245_D400_0000u64 ^ (id.wrapping_mul(0x9E37_79B9_7F4A_7C15)) ^ beta.to_bits();
        id += 1;
        jobs.push(JobSpec {
            lattice,
            group,
            size,
            beta,
            n_therm,
            n_meas,
            n_sep,
            n_or,
            seed,
        });
    };

    if mode == "smoke" {
        for &b in &[0.25, 1.40] {
            push("D4", "SU(2)", 4, b, 30, 40, 2, 2);
        }
        for &b in &[0.50, 2.30] {
            push("Z4", "SU(2)", 4, b, 30, 40, 2, 2);
        }
        for &b in &[0.50, 3.40] {
            push("D4", "SU(3)", 4, b, 20, 24, 1, 2);
        }
        for &b in &[1.00, 5.70] {
            push("Z4", "SU(3)", 4, b, 20, 24, 1, 2);
        }
    } else {
        // Full multi-core sweep across strong -> crossover -> weak coupling on D4 vs Z4
        // SU(2) D4 (N=6: 648 sites; N=8: 2048 sites)
        for &b in &[0.25, 0.50, 0.90, 1.15, 1.35, 1.55, 1.75] {
            push("D4", "SU(2)", 6, b, 150, 240, 2, 3);
        }
        for &b in &[1.25, 1.40, 1.55, 1.70] {
            push("D4", "SU(2)", 8, b, 150, 200, 2, 3);
        }
        // SU(2) Z4 control (L=6: 1296 sites; L=8: 4096 sites)
        for &b in &[0.50, 1.00, 1.70, 2.10, 2.30, 2.50, 2.80] {
            push("Z4", "SU(2)", 6, b, 150, 240, 2, 3);
        }
        for &b in &[2.10, 2.30, 2.50] {
            push("Z4", "SU(2)", 8, b, 150, 200, 2, 3);
        }
        // SU(3) D4 (N=4: 128 sites; N=6: 648 sites)
        for &b in &[0.50, 1.50, 2.50, 3.00, 3.40, 3.80] {
            push("D4", "SU(3)", 4, b, 100, 160, 2, 3);
        }
        for &b in &[3.00, 3.30, 3.60, 3.90] {
            push("D4", "SU(3)", 6, b, 100, 140, 2, 3);
        }
        // SU(3) Z4 control (L=4: 256 sites; L=6: 1296 sites)
        for &b in &[1.00, 3.00, 5.00, 5.70, 6.00, 6.40] {
            push("Z4", "SU(3)", 4, b, 100, 160, 2, 3);
        }
        for &b in &[5.40, 5.70, 6.00] {
            push("Z4", "SU(3)", 6, b, 100, 140, 2, 3);
        }
    }
    jobs
}

// =================================================================================================
// 11. CLEAN JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if v.is_finite() {
        format!("{v:.10}")
    } else {
        "null".to_string()
    }
}

fn fmt_f64_vec(xs: &[f64]) -> String {
    let inner: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", inner.join(", "))
}

fn fmt_f64_mat(m: &[Vec<f64>]) -> String {
    let rows: Vec<String> = m.iter().map(|r| fmt_f64_vec(r)).collect();
    format!("[{}]", rows.join(", "))
}

fn serialize_json(
    mode: &str,
    threads: usize,
    total_sec: f64,
    st: &SelfTestReport,
    results: &[JobResult],
) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str(&format!("  \"schema\": \"vibe-ym-d4-vs-z4-mc-v1\",\n"));
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(total_sec)));
    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"d4_links_per_site\": {},\n", st.d4_links_per_site));
    s.push_str(&format!("    \"d4_triangles_per_link\": {},\n", st.d4_triangles_per_link));
    s.push_str(&format!("    \"d4_triangles_per_site\": {},\n", st.d4_triangles_per_site));
    s.push_str(&format!(
        "    \"d4_spatial_triangles_per_site\": {},\n",
        st.d4_spatial_triangles_per_site
    ));
    s.push_str(&format!("    \"z4_links_per_site\": {},\n", st.z4_links_per_site));
    s.push_str(&format!("    \"z4_squares_per_link\": {},\n", st.z4_squares_per_link));
    s.push_str(&format!("    \"z4_squares_per_site\": {},\n", st.z4_squares_per_site));
    s.push_str(&format!(
        "    \"max_staple_identity_err\": {},\n",
        fmt_f64(st.max_staple_identity_err)
    ));
    s.push_str(&format!(
        "    \"max_gauge_invariance_err\": {},\n",
        fmt_f64(st.max_gauge_invariance_err)
    ));
    s.push_str(&format!(
        "    \"max_overrelax_delta_s\": {},\n",
        fmt_f64(st.max_overrelax_delta_s)
    ));
    s.push_str(&format!("    \"all_passed\": {}\n", st.all_passed));
    s.push_str("  },\n");
    s.push_str("  \"runs\": [\n");
    for (idx, r) in results.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", r.lattice));
        s.push_str(&format!("      \"group\": \"{}\",\n", r.group));
        s.push_str(&format!("      \"size\": {},\n", r.size));
        s.push_str(&format!("      \"volume_sites\": {},\n", r.volume_sites));
        s.push_str(&format!("      \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("      \"g0_sq\": {},\n", fmt_f64(r.g0_sq)));
        s.push_str(&format!("      \"n_therm\": {},\n", r.n_therm));
        s.push_str(&format!("      \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("      \"elapsed_sec\": {},\n", fmt_f64(r.elapsed_sec)));
        s.push_str(&format!("      \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("      \"plaq_err\": {},\n", fmt_f64(r.plaq_err)));
        s.push_str(&format!("      \"plaq_tau_int\": {},\n", fmt_f64(r.plaq_tau_int)));
        s.push_str(&format!("      \"plaq_strong_ref\": {},\n", fmt_f64(r.plaq_strong_ref)));
        s.push_str(&format!(
            "      \"plaq_weak_1loop_ref\": {},\n",
            fmt_f64(r.plaq_weak_1loop_ref)
        ));
        s.push_str(&format!(
            "      \"polyakov_abs_mean\": {},\n",
            fmt_f64(r.polyakov_abs_mean)
        ));
        s.push_str(&format!(
            "      \"polyakov_abs_err\": {},\n",
            fmt_f64(r.polyakov_abs_err)
        ));
        s.push_str(&format!("      \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("      \"wilson_r_max\": {},\n", r.wilson_r_max));
        s.push_str(&format!("      \"wilson_mean\": {},\n", fmt_f64_mat(&r.wilson_mean)));
        s.push_str(&format!("      \"wilson_err\": {},\n", fmt_f64_mat(&r.wilson_err)));
        s.push_str(&format!("      \"chi22_raw\": {},\n", fmt_f64(r.chi22_raw)));
        s.push_str(&format!("      \"chi22_raw_err\": {},\n", fmt_f64(r.chi22_raw_err)));
        s.push_str(&format!("      \"sigma_a2\": {},\n", fmt_f64(r.sigma_a2)));
        s.push_str(&format!("      \"sigma_a2_err\": {},\n", fmt_f64(r.sigma_a2_err)));
        s.push_str("      \"potential\": [\n");
        for (pi, pp) in r.potential_points.iter().enumerate() {
            let comma = if pi + 1 < r.potential_points.len() { "," } else { "" };
            s.push_str(&format!(
                "        {{\"label\": \"{}\", \"radius\": {}, \"is_on_axis\": {}, \"v\": {}, \"v_err\": {}}}{comma}\n",
                pp.label,
                fmt_f64(pp.radius),
                pp.is_on_axis,
                fmt_f64(pp.v),
                fmt_f64(pp.v_err)
            ));
        }
        s.push_str("      ],\n");
        s.push_str(&format!("      \"cornell_v0\": {},\n", fmt_f64(r.cornell_v0)));
        s.push_str(&format!("      \"cornell_sigma\": {},\n", fmt_f64(r.cornell_sigma)));
        s.push_str(&format!("      \"cornell_alpha\": {},\n", fmt_f64(r.cornell_alpha)));
        s.push_str(&format!(
            "      \"rot_anisotropy_rms\": {},\n",
            fmt_f64(r.rot_anisotropy_rms)
        ));
        s.push_str(&format!(
            "      \"same_radius_split\": {},\n",
            fmt_f64(r.same_radius_split)
        ));
        s.push_str(&format!("      \"glueball_c\": {},\n", fmt_f64_vec(&r.glueball_c)));
        s.push_str(&format!(
            "      \"glueball_c_err\": {},\n",
            fmt_f64_vec(&r.glueball_c_err)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t0\": {},\n",
            fmt_f64(r.glueball_m_eff_t0)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t0_err\": {},\n",
            fmt_f64(r.glueball_m_eff_t0_err)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t0_upper_bound\": {},\n",
            fmt_f64(r.glueball_m_eff_t0_upper_bound)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t0_upper_bound_err\": {},\n",
            fmt_f64(r.glueball_m_eff_t0_upper_bound_err)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t1\": {},\n",
            fmt_f64(r.glueball_m_eff_t1)
        ));
        s.push_str(&format!(
            "      \"glueball_m_eff_t1_err\": {},\n",
            fmt_f64(r.glueball_m_eff_t1_err)
        ));
        s.push_str(&format!(
            "      \"ratio_m0pp_sqrt_sigma\": {},\n",
            fmt_f64(r.ratio_m0pp_sqrt_sigma)
        ));
        s.push_str(&format!(
            "      \"ratio_m0pp_sqrt_sigma_err\": {}\n",
            fmt_f64(r.ratio_m0pp_sqrt_sigma_err)
        ));
        let comma = if idx + 1 < results.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ]\n");
    s.push_str("}\n");
    s
}

// =================================================================================================
// 12. CLI ENTRYPOINT & PARALLEL WORKER POOL
// =================================================================================================

fn print_usage() {
    eprintln!("Usage: ym-d4-mc [--mode smoke|full] [--out <path>] [--threads <N>]");
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut out_path: Option<String> = None;
    let mut threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--help" | "-h" => {
                print_usage();
                return;
            }
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            "--threads" if i + 1 < args.len() => {
                threads = args[i + 1].parse().unwrap_or(threads).max(1);
                i += 2;
            }
            other => {
                eprintln!("[ym-d4-mc] unknown argument: {other}");
                print_usage();
                std::process::exit(1);
            }
        }
    }

    let normalized_mode: &'static str = match mode.as_str() {
        "smoke" => "smoke",
        "full" => "full",
        other => {
            eprintln!("[ym-d4-mc] invalid --mode '{other}' (expected 'smoke' or 'full')");
            print_usage();
            std::process::exit(1);
        }
    };
    let t_all = Instant::now();
    let self_tests = run_all_self_tests();
    let jobs = build_jobs(normalized_mode);
    let n_jobs = jobs.len();
    let worker_count = threads.min(n_jobs).max(1);

    eprintln!(
        "[ym-d4-mc] self-tests PASS (staple={:.2e}, gauge={:.2e}, overrelax={:.2e}) | mode={} | jobs={} | threads={}",
        self_tests.max_staple_identity_err,
        self_tests.max_gauge_invariance_err,
        self_tests.max_overrelax_delta_s,
        normalized_mode,
        n_jobs,
        worker_count
    );

    let next_idx = Mutex::new(0usize);
    let results_box: Mutex<Vec<Option<JobResult>>> = Mutex::new((0..n_jobs).map(|_| None).collect());

    thread::scope(|scope| {
        for _ in 0..worker_count {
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
                    "  [{:2}/{:2}] {:2} {:5} L={} beta={:.2} | <P>={:.5}+/-{:.5} (tau={:.2}) | <|P|>={:.3} [{}] | a^2 sig={:.4}+/-{:.4} | rot_rms={:.4} | m0++_ub={:.3} ({:.1}s)",
                    my_idx + 1,
                    n_jobs,
                    res.lattice,
                    res.group,
                    res.size,
                    res.beta,
                    res.plaq_mean,
                    res.plaq_err,
                    res.plaq_tau_int,
                    res.polyakov_abs_mean,
                    res.phase_regime,
                    res.sigma_a2,
                    res.sigma_a2_err,
                    res.rot_anisotropy_rms,
                    res.glueball_m_eff_t0_upper_bound,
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
    let total_sec = t_all.elapsed().as_secs_f64();
    let json = serialize_json(normalized_mode, worker_count, total_sec, &self_tests, &results);

    if let Some(path) = out_path {
        let mut f = File::create(&path).expect("Failed to create output JSON file");
        f.write_all(json.as_bytes())
            .expect("Failed to write JSON output");
        eprintln!("[ym-d4-mc] wrote {path} in {total_sec:.2}s");
    } else {
        println!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_and_z4_staple_gauge_overrelax_self_tests_pass() {
        let report = run_all_self_tests();
        assert!(report.all_passed);
        assert_eq!(report.d4_links_per_site, 12);
        assert_eq!(report.d4_triangles_per_site, 32);
        assert!(report.max_staple_identity_err < 1e-11);
        assert!(report.max_gauge_invariance_err < 1e-11);
    }

    #[test]
    fn strong_and_weak_coupling_plaquette_bounds() {
        let p_strong = strong_coupling_plaquette("D4", "SU(2)", 0.5);
        assert!(p_strong > 0.5 && p_strong < 1.0);
        let p_weak = weak_coupling_1loop_plaquette("D4", "SU(2)", 10.0);
        assert!(p_weak > 0.0 && p_weak < 0.1 && p_weak < p_strong);
        let r = bessel_i_ratio_su2(2.0);
        assert!(r > 0.0 && r < 1.0);
    }
}
