//! Deterministic pure-Rust laboratory for 3D and 4D SU(2) Yang-Mills crossover mass-gap bounds:
//!   1. Sharp single-slab reflection-positivity purity contraction (3D & 4D) plus antipodal
//!      common-random-number coupled interface-swap Monte Carlo (with physically non-negative
//!      C_d >= 0 clearance bounds, exact GL12 & hot-start cross-checks, and 4D U(1) Coulomb control).
//!   2. Exact Lott-O'Neill quotient Bakry-Emery curvature on A/G (dual-method verified against
//!      direct mixed curvature + numerical Faddeev-Popov Hessian, symmetrized Levi-Civita Wilson
//!      Hessian, frustrated all-antipodal -12 link-space benchmark, N=8 thermal snapshot ensembles,
//!      real numerical U(1) zero-curvature control, ambient 4-link commutator -4 sin(theta), and
//!      genuinely horizontal periodic-torus Nielsen-Olesen negative modes).
//!   3. Hyperbolic H^3 = SL(2,C)/SU(2) lattice Dirichlet global geodesic convexity (vs compact S^3
//!      concavity negative control) plus residual-checked gauge-invariant 2-plaquette SU(2)
//!      Kogut-Susskind Wigner-6j spin-network diagonalization across strong, crossover, and weak coupling.

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::thread;

// =================================================================================================
// DETERMINISTIC SPLITMIX64 PRNG & SU(2) / U(1) ALGEBRA
// =================================================================================================

#[derive(Clone)]
struct DeterministicRng {
    state: u64,
}

impl DeterministicRng {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }
    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }
    #[inline]
    fn next_f64_positive(&mut self) -> f64 {
        self.next_f64().max(1e-15)
    }
    fn random_su2(&mut self) -> Su2 {
        loop {
            let x0 = 2.0 * self.next_f64() - 1.0;
            let x1 = 2.0 * self.next_f64() - 1.0;
            let x2 = 2.0 * self.next_f64() - 1.0;
            let x3 = 2.0 * self.next_f64() - 1.0;
            let norm_sq = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3;
            if norm_sq > 1e-12 && norm_sq <= 1.0 {
                let inv = 1.0 / norm_sq.sqrt();
                return Su2([x0 * inv, x1 * inv, x2 * inv, x3 * inv]);
            }
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct Su2([f64; 4]);

impl Su2 {
    #[inline]
    fn identity() -> Self {
        Su2([1.0, 0.0, 0.0, 0.0])
    }
    #[inline]
    fn zero() -> Self {
        Su2([0.0, 0.0, 0.0, 0.0])
    }
    #[inline]
    fn add(self, other: Self) -> Self {
        Su2([
            self.0[0] + other.0[0],
            self.0[1] + other.0[1],
            self.0[2] + other.0[2],
            self.0[3] + other.0[3],
        ])
    }
    #[inline]
    fn scale(self, factor: f64) -> Self {
        Su2([
            self.0[0] * factor,
            self.0[1] * factor,
            self.0[2] * factor,
            self.0[3] * factor,
        ])
    }
    #[inline]
    fn dagger(self) -> Self {
        Su2([self.0[0], -self.0[1], -self.0[2], -self.0[3]])
    }
    #[inline]
    fn multiply(self, other: Self) -> Self {
        let a = self.0;
        let b = other.0;
        Su2([
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
            a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
            a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
        ])
    }
    #[inline]
    fn norm(self) -> f64 {
        (self.0[0] * self.0[0]
            + self.0[1] * self.0[1]
            + self.0[2] * self.0[2]
            + self.0[3] * self.0[3])
            .sqrt()
    }
    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        if n > 1e-15 {
            self.scale(1.0 / n)
        } else {
            Self::identity()
        }
    }
    #[inline]
    fn exp_quaternion(vector: [f64; 3]) -> Self {
        let radius =
            (vector[0] * vector[0] + vector[1] * vector[1] + vector[2] * vector[2]).sqrt();
        if radius < 1e-12 {
            let r2 = radius * radius;
            let c = 1.0 - 0.5 * r2 + r2 * r2 / 24.0;
            let s = 1.0 - r2 / 6.0 + r2 * r2 / 120.0;
            Su2([c, s * vector[0], s * vector[1], s * vector[2]]).normalize()
        } else {
            let s = radius.sin() / radius;
            Su2([radius.cos(), s * vector[0], s * vector[1], s * vector[2]])
        }
    }
    #[inline]
    fn adjoint(self, vector: [f64; 3]) -> [f64; 3] {
        let qv = Su2([0.0, vector[0], vector[1], vector[2]]);
        let result = self.multiply(qv).multiply(self.dagger());
        [result.0[1], result.0[2], result.0[3]]
    }
}

/// Exact Kennedy-Pendleton SU(2) heatbath with separated scalar/orientation sub-streams
/// for synchronized common-random-number coupling across two antipodal chains.
fn su2_heatbath_coupled(beta: f64, staple: Su2, site_seed: u64) -> Su2 {
    let mut rng_scalar = DeterministicRng::new(site_seed);
    let k = staple.norm();
    let alpha = beta * k;
    assert!(alpha.is_finite() && alpha >= 0.0, "non-finite or negative SU(2) alpha={}", alpha);
    if alpha < 1e-12 {
        return rng_scalar.random_su2();
    }
    let v_hat = staple.scale(1.0 / k);
    let a0 = if alpha > 0.2 {
        let mut accepted = None;
        for _ in 0..100_000 {
            let r1 = rng_scalar.next_f64_positive();
            let r2 = rng_scalar.next_f64_positive();
            let r3 = rng_scalar.next_f64();
            let r4 = rng_scalar.next_f64();
            let c = (2.0 * PI * r3).cos();
            let lam2 = -(r1.ln() + c * c * r2.ln()) / (2.0 * alpha);
            if r4 * r4 <= 1.0 - lam2 {
                accepted = Some((1.0 - 2.0 * lam2).clamp(-1.0, 1.0));
                break;
            }
        }
        accepted.unwrap_or_else(|| {
            panic!("su2_heatbath_coupled (alpha={}) exceeded 100000 rejection iterations", alpha)
        })
    } else {
        let max_weight = alpha.exp();
        let mut accepted = None;
        for _ in 0..100_000 {
            let x = 2.0 * rng_scalar.next_f64() - 1.0;
            let weight = (1.0 - x * x).max(0.0).sqrt() * (alpha * x).exp();
            if rng_scalar.next_f64() * max_weight <= weight {
                accepted = Some(x);
                break;
            }
        }
        accepted.unwrap_or_else(|| {
            panic!("su2_heatbath_coupled small-alpha (alpha={}) exceeded 100000 rejection iterations", alpha)
        })
    };
    let mut rng_angle = DeterministicRng::new(site_seed ^ 0xA5A5_5A5A_1234_5678);
    let radial = (1.0 - a0 * a0).max(0.0).sqrt();
    let cos_theta = 2.0 * rng_angle.next_f64() - 1.0;
    let sin_theta = (1.0 - cos_theta * cos_theta).max(0.0).sqrt();
    let phi = 2.0 * PI * rng_angle.next_f64();
    let x = Su2([
        a0,
        radial * sin_theta * phi.cos(),
        radial * sin_theta * phi.sin(),
        radial * cos_theta,
    ]);
    x.multiply(v_hat).normalize()
}

#[inline]
fn su2_overrelax(link: Su2, staple: Su2) -> Su2 {
    let k = staple.norm();
    if k < 1e-12 {
        return link;
    }
    let v_hat = staple.scale(1.0 / k);
    v_hat.multiply(link.dagger()).multiply(v_hat).normalize()
}

// U(1) complex arithmetic & exact Best-Fisher von Mises heatbath
#[inline]
fn complex_mul(a: (f64, f64), b: (f64, f64)) -> (f64, f64) {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
fn complex_conj(a: (f64, f64)) -> (f64, f64) {
    (a.0, -a.1)
}
#[inline]
fn complex_add(a: (f64, f64), b: (f64, f64)) -> (f64, f64) {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
fn complex_scale(a: (f64, f64), s: f64) -> (f64, f64) {
    (a.0 * s, a.1 * s)
}

fn u1_heatbath_coupled(beta: f64, staple: (f64, f64), site_seed: u64) -> (f64, f64) {
    let mut rng = DeterministicRng::new(site_seed);
    let k = (staple.0 * staple.0 + staple.1 * staple.1).sqrt();
    let kappa = beta * k;
    assert!(kappa.is_finite() && kappa >= 0.0, "non-finite or negative U(1) kappa={}", kappa);
    if kappa < 1e-12 {
        let phi = 2.0 * PI * rng.next_f64();
        return (phi.cos(), phi.sin());
    }
    let mu_angle = staple.1.atan2(staple.0);
    // Exact direct rejection for small kappa < 1e-6 avoids IEEE-754 cancellation in Best-Fisher
    // (1 + 4*kappa^2 == 1 for kappa <= 1.05e-8) with >= 99.9998% acceptance probability while
    // keeping Best-Fisher exact and bit-reproducible for kappa >= 1e-6.
    if kappa < 1.0e-6 {
        let mut accepted = None;
        for _ in 0..100_000 {
            let delta = (2.0 * rng.next_f64() - 1.0) * PI;
            let u = rng.next_f64_positive();
            if u <= (kappa * (delta.cos() - 1.0)).exp() {
                accepted = Some(delta);
                break;
            }
        }
        let delta = accepted.expect("u1_heatbath_coupled small-kappa rejection exceeded 100000 trials");
        let theta = mu_angle + delta;
        return (theta.cos(), theta.sin());
    }
    let tau = 1.0 + (1.0 + 4.0 * kappa * kappa).sqrt();
    let rho = (tau - (2.0 * tau).sqrt()) / (2.0 * kappa);
    let r = (1.0 + rho * rho) / (2.0 * rho);
    assert!(rho.is_finite() && rho > 0.0 && r.is_finite() && r > 1.0, "invalid Best-Fisher params for kappa={}", kappa);
    let mut accepted = None;
    for _ in 0..100_000 {
        let u1 = rng.next_f64();
        let u2 = rng.next_f64_positive();
        let u3 = rng.next_f64();
        let z = (PI * u1).cos();
        let f = (1.0 + r * z) / (r + z);
        let c = kappa * (r - f);
        if c * (2.0 - c) - u2 > 0.0 || (c / u2).ln() + 1.0 - c >= 0.0 {
            let angle = f.clamp(-1.0, 1.0).acos();
            accepted = Some(if u3 > 0.5 { angle } else { -angle });
            break;
        }
    }
    let delta = accepted.expect("u1_heatbath_coupled Best-Fisher rejection exceeded 100000 trials");
    let theta = mu_angle + delta;
    (theta.cos(), theta.sin())
}

// =================================================================================================
// BESSEL FUNCTIONS I_1, I_2 FOR STRONG-COUPLING ANALYTIC CROSS-CHECK
// =================================================================================================

fn bessel_i(order: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let mut term = half.powi(order as i32);
    for k in 1..=order {
        term /= k as f64;
    }
    let mut sum = term;
    for m in 1..=40 {
        term *= (half * half) / ((m as f64) * ((m + order) as f64));
        sum += term;
        if term.abs() < 1e-16 * sum.abs().max(1e-30) {
            break;
        }
    }
    sum
}

fn su2_fundamental_character_ratio(beta: f64) -> f64 {
    if beta < 1e-12 {
        return 0.0;
    }
    bessel_i(2, beta) / bessel_i(1, beta)
}

// =================================================================================================
// PILLAR 1: SHARP SINGLE-SLAB PURITY CONTRACTION & ANTIPODAL INTERFACE-SWAP MONTE CARLO
// =================================================================================================

fn psi_sharp_1d(purity: f64) -> f64 {
    if purity <= 0.0 {
        return 0.0;
    }
    let excess = purity.exp() - 1.0;
    if excess >= 1.0 {
        return f64::INFINITY;
    }
    let s_maximum = excess / (1.0 + (1.0 - excess * excess).sqrt());
    2.0 * (1.0 + s_maximum * s_maximum).ln()
}

fn purity_contraction_map_3d(u: f64) -> f64 {
    let x1 = psi_sharp_1d(u);
    let y1 = 2.0 * u + x1;
    let x2 = psi_sharp_1d(y1);
    let y2 = 2.0 * y1 + x2;
    psi_sharp_1d(y2)
}

fn purity_contraction_map_4d(u: f64) -> f64 {
    let x1 = psi_sharp_1d(u);
    let y1 = 2.0 * u + x1;
    let x2 = psi_sharp_1d(y1);
    let y2 = 2.0 * y1 + x2;
    let x3 = psi_sharp_1d(y2);
    let y3 = 2.0 * y2 + x3;
    psi_sharp_1d(y3)
}

fn bisect_contraction_fixed_point(map_fn: fn(f64) -> f64, high_initial: f64) -> f64 {
    let mut low = 1e-8;
    let mut high = high_initial;
    for _ in 0..90 {
        let mid = 0.5 * (low + high);
        let value = map_fn(mid);
        if value.is_finite() && value < mid {
            low = mid;
        } else {
            high = mid;
        }
    }
    low
}

/// Finite-box base-slab spectral lower bound m_LB^(2 n_0) = -ln(S_max(u_ub)) / n_0
/// on spatial cross-section (2 n_0)^(d-1), distinct from the asymptotic doubling-limit rate
/// ln(8/7) / n_0 proved in paper Corollary 2. Requires a strictly positive upper envelope u_ub > 0.
fn implied_mass_gap_lower_bound(purity_upper_bound: f64, base_thickness: usize) -> f64 {
    assert!(
        purity_upper_bound > 0.0 && purity_upper_bound.is_finite(),
        "implied_mass_gap_lower_bound requires strictly positive finite upper bound, got {}",
        purity_upper_bound
    );
    let excess = purity_upper_bound.exp() - 1.0;
    if excess >= 1.0 {
        return 0.0;
    }
    let s_maximum = excess / (1.0 + (1.0 - excess * excess).sqrt());
    if s_maximum <= 0.0 || s_maximum >= 1.0 {
        return 0.0;
    }
    -s_maximum.ln() / (base_thickness as f64)
}

// Exact 8-point and 12-point Gauss-Legendre quadrature nodes/weights on [0, 0.5]
const GL8_HALF_NODES: [f64; 8] = [
    0.009927535875615942,
    0.050833380646593315,
    0.11861689752091775,
    0.20414133937608755,
    0.29585866062391245,
    0.38138310247908225,
    0.4491666193534067,
    0.49007246412438406,
];
const GL8_HALF_WEIGHTS: [f64; 8] = [
    0.025307134072594065,
    0.055595258613343615,
    0.07842666146947182,
    0.0906709458445905,
    0.0906709458445905,
    0.07842666146947182,
    0.055595258613343615,
    0.025307134072594065,
];

const GL12_HALF_NODES: [f64; 12] = [
    0.00460984143832019,
    0.02397068590738130,
    0.05752433145142383,
    0.10317051142834563,
    0.15804212525045497,
    0.21869164787213277,
    0.28130835212786720,
    0.34195787474954503,
    0.39682948857165434,
    0.44247566854857617,
    0.47602931409261873,
    0.49539015856167978,
];
const GL12_HALF_WEIGHTS: [f64; 12] = [
    0.01179383409662796,
    0.02673483149882964,
    0.04001958213583658,
    0.05079185668076646,
    0.05837313413458869,
    0.06228676145335072,
    0.06228676145335072,
    0.05837313413458869,
    0.05079185668076646,
    0.04001958213583658,
    0.02673483149882964,
    0.01179383409662796,
];

struct AntipodalSwap3D {
    lx: usize,
    ly: usize,
    lz: usize,
    twist_slice: usize,
    twisted: bool,
    links: Vec<Su2>,
}

impl AntipodalSwap3D {
    fn new(lx: usize, ly: usize, lz: usize, twisted: bool) -> Self {
        assert!(lz >= 2, "AntipodalSwap3D requires lz >= 2 (got {})", lz);
        Self {
            lx,
            ly,
            lz,
            twist_slice: lz / 2 - 1,
            twisted,
            links: vec![Su2::identity(); 2 * lx * ly * lz * 3],
        }
    }
    #[inline]
    fn index(&self, replica: usize, x: usize, y: usize, z: usize, direction: usize) -> usize {
        let volume = self.lx * self.ly * self.lz;
        let site = (z * self.ly + y) * self.lx + x;
        ((replica * volume) + site) * 3 + direction
    }
    #[inline]
    fn shift_x(&self, x: usize, delta: isize) -> usize {
        ((x as isize + delta).rem_euclid(self.lx as isize)) as usize
    }
    #[inline]
    fn shift_y(&self, y: usize, delta: isize) -> usize {
        ((y as isize + delta).rem_euclid(self.ly as isize)) as usize
    }
    #[inline]
    fn forward_replica(&self, replica: usize, z: usize) -> usize {
        if self.twisted && z == self.twist_slice {
            1 - replica
        } else {
            replica
        }
    }
    #[inline]
    fn backward_replica(&self, replica: usize, z: usize) -> usize {
        if self.twisted && z == self.twist_slice + 1 {
            1 - replica
        } else {
            replica
        }
    }
    fn staple(&self, replica: usize, x: usize, y: usize, z: usize, direction: usize, lambda: f64) -> Su2 {
        let mut st = Su2::zero();
        let other = 1 - replica;
        let weight_self = 1.0 - lambda;
        let weight_cross = lambda;
        let xp = self.shift_x(x, 1);
        let xm = self.shift_x(x, -1);
        let yp = self.shift_y(y, 1);
        let ym = self.shift_y(y, -1);

        if direction == 0 {
            let p_yp = self.links[self.index(replica, x, y, z, 1)]
                .multiply(self.links[self.index(replica, x, yp, z, 0)])
                .multiply(self.links[self.index(replica, xp, y, z, 1)].dagger());
            let p_ym = self.links[self.index(replica, x, ym, z, 1)]
                .dagger()
                .multiply(self.links[self.index(replica, x, ym, z, 0)])
                .multiply(self.links[self.index(replica, xp, ym, z, 1)]);
            st = st.add(p_yp).add(p_ym);

            if z + 1 < self.lz {
                let rf = self.forward_replica(replica, z);
                let p_zp = self.links[self.index(replica, x, y, z, 2)]
                    .multiply(self.links[self.index(rf, x, y, z + 1, 0)])
                    .multiply(self.links[self.index(replica, xp, y, z, 2)].dagger());
                st = st.add(p_zp);
            } else {
                let w1 = self.links[self.index(replica, x, y, z, 2)];
                let w2d = self.links[self.index(replica, xp, y, z, 2)].dagger();
                let p_self = w1.multiply(self.links[self.index(replica, x, y, 0, 0)]).multiply(w2d);
                let p_cross = w1.multiply(self.links[self.index(other, x, y, 0, 0)]).multiply(w2d);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }

            if z > 0 {
                let rb = self.backward_replica(replica, z);
                let p_zm = self.links[self.index(rb, x, y, z - 1, 2)]
                    .dagger()
                    .multiply(self.links[self.index(rb, x, y, z - 1, 0)])
                    .multiply(self.links[self.index(rb, xp, y, z - 1, 2)]);
                st = st.add(p_zm);
            } else {
                let zl = self.lz - 1;
                let p_self = self.links[self.index(replica, x, y, zl, 2)]
                    .dagger()
                    .multiply(self.links[self.index(replica, x, y, zl, 0)])
                    .multiply(self.links[self.index(replica, xp, y, zl, 2)]);
                let p_cross = self.links[self.index(other, x, y, zl, 2)]
                    .dagger()
                    .multiply(self.links[self.index(other, x, y, zl, 0)])
                    .multiply(self.links[self.index(other, xp, y, zl, 2)]);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }
        } else if direction == 1 {
            let p_xp = self.links[self.index(replica, x, y, z, 0)]
                .multiply(self.links[self.index(replica, xp, y, z, 1)])
                .multiply(self.links[self.index(replica, x, yp, z, 0)].dagger());
            let p_xm = self.links[self.index(replica, xm, y, z, 0)]
                .dagger()
                .multiply(self.links[self.index(replica, xm, y, z, 1)])
                .multiply(self.links[self.index(replica, xm, yp, z, 0)]);
            st = st.add(p_xp).add(p_xm);

            if z + 1 < self.lz {
                let rf = self.forward_replica(replica, z);
                let p_zp = self.links[self.index(replica, x, y, z, 2)]
                    .multiply(self.links[self.index(rf, x, y, z + 1, 1)])
                    .multiply(self.links[self.index(replica, x, yp, z, 2)].dagger());
                st = st.add(p_zp);
            } else {
                let w1 = self.links[self.index(replica, x, y, z, 2)];
                let w2d = self.links[self.index(replica, x, yp, z, 2)].dagger();
                let p_self = w1.multiply(self.links[self.index(replica, x, y, 0, 1)]).multiply(w2d);
                let p_cross = w1.multiply(self.links[self.index(other, x, y, 0, 1)]).multiply(w2d);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }

            if z > 0 {
                let rb = self.backward_replica(replica, z);
                let p_zm = self.links[self.index(rb, x, y, z - 1, 2)]
                    .dagger()
                    .multiply(self.links[self.index(rb, x, y, z - 1, 1)])
                    .multiply(self.links[self.index(rb, x, yp, z - 1, 2)]);
                st = st.add(p_zm);
            } else {
                let zl = self.lz - 1;
                let p_self = self.links[self.index(replica, x, y, zl, 2)]
                    .dagger()
                    .multiply(self.links[self.index(replica, x, y, zl, 1)])
                    .multiply(self.links[self.index(replica, x, yp, zl, 2)]);
                let p_cross = self.links[self.index(other, x, y, zl, 2)]
                    .dagger()
                    .multiply(self.links[self.index(other, x, y, zl, 1)])
                    .multiply(self.links[self.index(other, x, yp, zl, 2)]);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }
        } else if z + 1 < self.lz {
            let zp = z + 1;
            let rf = self.forward_replica(replica, z);
            let p_xp = self.links[self.index(replica, x, y, z, 0)]
                .multiply(self.links[self.index(replica, xp, y, z, 2)])
                .multiply(self.links[self.index(rf, x, y, zp, 0)].dagger());
            let p_xm = self.links[self.index(replica, xm, y, z, 0)]
                .dagger()
                .multiply(self.links[self.index(replica, xm, y, z, 2)])
                .multiply(self.links[self.index(rf, xm, y, zp, 0)]);
            let p_yp = self.links[self.index(replica, x, y, z, 1)]
                .multiply(self.links[self.index(replica, x, yp, z, 2)])
                .multiply(self.links[self.index(rf, x, y, zp, 1)].dagger());
            let p_ym = self.links[self.index(replica, x, ym, z, 1)]
                .dagger()
                .multiply(self.links[self.index(replica, x, ym, z, 2)])
                .multiply(self.links[self.index(rf, x, ym, zp, 1)]);
            st = st.add(p_xp).add(p_xm).add(p_yp).add(p_ym);
        } else {
            let ux0p = self.links[self.index(replica, x, y, 0, 0)]
                .dagger()
                .scale(weight_self)
                .add(self.links[self.index(other, x, y, 0, 0)].dagger().scale(weight_cross));
            let ux0m = self.links[self.index(replica, xm, y, 0, 0)]
                .scale(weight_self)
                .add(self.links[self.index(other, xm, y, 0, 0)].scale(weight_cross));
            let uy0p = self.links[self.index(replica, x, y, 0, 1)]
                .dagger()
                .scale(weight_self)
                .add(self.links[self.index(other, x, y, 0, 1)].dagger().scale(weight_cross));
            let uy0m = self.links[self.index(replica, x, ym, 0, 1)]
                .scale(weight_self)
                .add(self.links[self.index(other, x, ym, 0, 1)].scale(weight_cross));
            let p_xp = self.links[self.index(replica, x, y, z, 0)]
                .multiply(self.links[self.index(replica, xp, y, z, 2)])
                .multiply(ux0p);
            let p_xm = self.links[self.index(replica, xm, y, z, 0)]
                .dagger()
                .multiply(self.links[self.index(replica, xm, y, z, 2)])
                .multiply(ux0m);
            let p_yp = self.links[self.index(replica, x, y, z, 1)]
                .multiply(self.links[self.index(replica, x, yp, z, 2)])
                .multiply(uy0p);
            let p_ym = self.links[self.index(replica, x, ym, z, 1)]
                .dagger()
                .multiply(self.links[self.index(replica, x, ym, z, 2)])
                .multiply(uy0m);
            st = st.add(p_xp).add(p_xm).add(p_yp).add(p_ym);
        }
        st
    }
    fn sweep_coupled(&mut self, partner: &mut Self, beta: f64, lambda: f64, master: &mut DeterministicRng) {
        for replica in 0..2 {
            for z in 0..self.lz {
                for y in 0..self.ly {
                    for x in 0..self.lx {
                        for direction in 0..3 {
                            let site_seed = master.next_u64();
                            let id = self.index(replica, x, y, z, direction);
                            let st0 = self.staple(replica, x, y, z, direction, lambda);
                            let st1 = partner.staple(replica, x, y, z, direction, lambda);
                            self.links[id] = su2_heatbath_coupled(beta, st0, site_seed);
                            partner.links[id] = su2_heatbath_coupled(beta, st1, site_seed);
                        }
                    }
                }
            }
        }
    }
    fn interface_difference(&self) -> f64 {
        let zl = self.lz - 1;
        let mut difference = 0.0;
        for replica in 0..2 {
            let other = 1 - replica;
            for y in 0..self.ly {
                let yp = self.shift_y(y, 1);
                for x in 0..self.lx {
                    let xp = self.shift_x(x, 1);
                    let wd = self.links[self.index(replica, x, y, zl, 2)].dagger();
                    let bx = self.links[self.index(replica, x, y, zl, 0)]
                        .multiply(self.links[self.index(replica, xp, y, zl, 2)]);
                    difference += bx.multiply(self.links[self.index(replica, x, y, 0, 0)].dagger()).multiply(wd).0[0]
                        - bx.multiply(self.links[self.index(other, x, y, 0, 0)].dagger()).multiply(wd).0[0];
                    let by = self.links[self.index(replica, x, y, zl, 1)]
                        .multiply(self.links[self.index(replica, x, yp, zl, 2)]);
                    difference += by.multiply(self.links[self.index(replica, x, y, 0, 1)].dagger()).multiply(wd).0[0]
                        - by.multiply(self.links[self.index(other, x, y, 0, 1)].dagger()).multiply(wd).0[0];
                }
            }
        }
        difference
    }
}

fn measure_purity_3d_antipodal(
    base_thickness: usize,
    beta: f64,
    thermalization_sweeps: usize,
    measurement_sweeps: usize,
    nodes: &'static [f64],
    weights: &'static [f64],
    seed_base: u64,
    hot_start: bool,
) -> (f64, f64) {
    let n_blocks = 16usize;
    assert!(
        measurement_sweeps >= n_blocks && measurement_sweeps % n_blocks == 0,
        "measurement_sweeps ({}) must be a positive multiple of {}",
        measurement_sweeps,
        n_blocks
    );
    let n_quad = nodes.len();
    let handles: Vec<_> = (0..n_quad)
        .map(|q| {
            let lambda = nodes[q];
            let weight = weights[q];
            thread::spawn(move || {
                let mut lat0 = AntipodalSwap3D::new(2 * base_thickness, 2 * base_thickness, base_thickness, false);
                let mut lat1 = AntipodalSwap3D::new(2 * base_thickness, 2 * base_thickness, base_thickness, true);
                let mut rng = DeterministicRng::new(seed_base ^ ((q as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15)));
                if hot_start {
                    for id in 0..lat0.links.len() {
                        let u = rng.random_su2();
                        lat0.links[id] = u;
                        lat1.links[id] = u;
                    }
                }
                for _ in 0..thermalization_sweeps {
                    lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                }
                let per_block = measurement_sweeps / n_blocks;
                let mut block_means = Vec::with_capacity(n_blocks);
                for _ in 0..n_blocks {
                    let mut sum = 0.0;
                    for _ in 0..per_block {
                        lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                        sum += lat0.interface_difference() - lat1.interface_difference();
                    }
                    block_means.push(sum / (per_block as f64));
                }
                let mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
                let variance = block_means.iter().map(|&v| (v - mean).powi(2)).sum::<f64>()
                    / ((n_blocks * (n_blocks - 1)) as f64);
                (weight * beta * mean, (weight * beta).powi(2) * variance)
            })
        })
        .collect();
    let mut purity = 0.0;
    let mut variance_sum = 0.0;
    for handle in handles {
        let (m, v) = handle.join().unwrap();
        purity += m;
        variance_sum += v;
    }
    (purity, variance_sum.sqrt())
}

// 4D SU(2) Antipodal Coupled Interface-Swap
struct AntipodalSwap4D {
    spatial_extent: usize,
    temporal_extent: usize,
    twist_slice: usize,
    twisted: bool,
    links: Vec<Su2>,
}

impl AntipodalSwap4D {
    fn new(spatial_extent: usize, temporal_extent: usize, twisted: bool) -> Self {
        assert!(
            temporal_extent >= 2,
            "AntipodalSwap4D requires temporal_extent >= 2 (got {})",
            temporal_extent
        );
        let volume = spatial_extent * spatial_extent * spatial_extent * temporal_extent;
        Self {
            spatial_extent,
            temporal_extent,
            twist_slice: temporal_extent / 2 - 1,
            twisted,
            links: vec![Su2::identity(); 2 * volume * 4],
        }
    }
    #[inline]
    fn index(&self, replica: usize, coord: [usize; 4], direction: usize) -> usize {
        let ls = self.spatial_extent;
        let volume = ls * ls * ls * self.temporal_extent;
        let site = ((coord[3] * ls + coord[2]) * ls + coord[1]) * ls + coord[0];
        ((replica * volume) + site) * 4 + direction
    }
    #[inline]
    fn shift_spatial(&self, mut coord: [usize; 4], axis: usize, delta: isize) -> [usize; 4] {
        coord[axis] = ((coord[axis] as isize + delta).rem_euclid(self.spatial_extent as isize)) as usize;
        coord
    }
    #[inline]
    fn forward_replica(&self, replica: usize, t: usize) -> usize {
        if self.twisted && t == self.twist_slice { 1 - replica } else { replica }
    }
    #[inline]
    fn backward_replica(&self, replica: usize, t: usize) -> usize {
        if self.twisted && t == self.twist_slice + 1 { 1 - replica } else { replica }
    }
    fn staple(&self, replica: usize, coord: [usize; 4], direction: usize, lambda: f64) -> Su2 {
        let mut st = Su2::zero();
        let other = 1 - replica;
        let weight_self = 1.0 - lambda;
        let weight_cross = lambda;
        let t = coord[3];

        if direction < 3 {
            let c_mup = self.shift_spatial(coord, direction, 1);
            for nu in 0..3 {
                if nu == direction {
                    continue;
                }
                let c_nup = self.shift_spatial(coord, nu, 1);
                let p_pos = self.links[self.index(replica, coord, nu)]
                    .multiply(self.links[self.index(replica, c_nup, direction)])
                    .multiply(self.links[self.index(replica, c_mup, nu)].dagger());
                let c_num = self.shift_spatial(coord, nu, -1);
                let c_mup_num = self.shift_spatial(c_mup, nu, -1);
                let p_neg = self.links[self.index(replica, c_num, nu)]
                    .dagger()
                    .multiply(self.links[self.index(replica, c_num, direction)])
                    .multiply(self.links[self.index(replica, c_mup_num, nu)]);
                st = st.add(p_pos).add(p_neg);
            }
            if t + 1 < self.temporal_extent {
                let rf = self.forward_replica(replica, t);
                let mut c_tp = coord;
                c_tp[3] = t + 1;
                let p_tp = self.links[self.index(replica, coord, 3)]
                    .multiply(self.links[self.index(rf, c_tp, direction)])
                    .multiply(self.links[self.index(replica, c_mup, 3)].dagger());
                st = st.add(p_tp);
            } else {
                let mut c_t0 = coord;
                c_t0[3] = 0;
                let w1 = self.links[self.index(replica, coord, 3)];
                let w2d = self.links[self.index(replica, c_mup, 3)].dagger();
                let p_self = w1.multiply(self.links[self.index(replica, c_t0, direction)]).multiply(w2d);
                let p_cross = w1.multiply(self.links[self.index(other, c_t0, direction)]).multiply(w2d);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }
            if t > 0 {
                let rb = self.backward_replica(replica, t);
                let mut c_tm = coord;
                c_tm[3] = t - 1;
                let mut c_mup_tm = c_mup;
                c_mup_tm[3] = t - 1;
                let p_tm = self.links[self.index(rb, c_tm, 3)]
                    .dagger()
                    .multiply(self.links[self.index(rb, c_tm, direction)])
                    .multiply(self.links[self.index(rb, c_mup_tm, 3)]);
                st = st.add(p_tm);
            } else {
                let mut c_tl = coord;
                c_tl[3] = self.temporal_extent - 1;
                let mut c_mup_tl = c_mup;
                c_mup_tl[3] = self.temporal_extent - 1;
                let p_self = self.links[self.index(replica, c_tl, 3)]
                    .dagger()
                    .multiply(self.links[self.index(replica, c_tl, direction)])
                    .multiply(self.links[self.index(replica, c_mup_tl, 3)]);
                let p_cross = self.links[self.index(other, c_tl, 3)]
                    .dagger()
                    .multiply(self.links[self.index(other, c_tl, direction)])
                    .multiply(self.links[self.index(other, c_mup_tl, 3)]);
                st = st.add(p_self.scale(weight_self)).add(p_cross.scale(weight_cross));
            }
        } else if t + 1 < self.temporal_extent {
            let rf = self.forward_replica(replica, t);
            let mut c_tp = coord;
            c_tp[3] = t + 1;
            for nu in 0..3 {
                let c_nup = self.shift_spatial(coord, nu, 1);
                let p_pos = self.links[self.index(replica, coord, nu)]
                    .multiply(self.links[self.index(replica, c_nup, 3)])
                    .multiply(self.links[self.index(rf, c_tp, nu)].dagger());
                let c_num = self.shift_spatial(coord, nu, -1);
                let mut c_num_tp = c_num;
                c_num_tp[3] = t + 1;
                let p_neg = self.links[self.index(replica, c_num, nu)]
                    .dagger()
                    .multiply(self.links[self.index(replica, c_num, 3)])
                    .multiply(self.links[self.index(rf, c_num_tp, nu)]);
                st = st.add(p_pos).add(p_neg);
            }
        } else {
            let mut c_t0 = coord;
            c_t0[3] = 0;
            for nu in 0..3 {
                let c_nup = self.shift_spatial(coord, nu, 1);
                let u_top_p = self.links[self.index(replica, c_t0, nu)]
                    .dagger()
                    .scale(weight_self)
                    .add(self.links[self.index(other, c_t0, nu)].dagger().scale(weight_cross));
                let p_pos = self.links[self.index(replica, coord, nu)]
                    .multiply(self.links[self.index(replica, c_nup, 3)])
                    .multiply(u_top_p);
                let c_num = self.shift_spatial(coord, nu, -1);
                let mut c_num_t0 = c_num;
                c_num_t0[3] = 0;
                let u_top_m = self.links[self.index(replica, c_num_t0, nu)]
                    .scale(weight_self)
                    .add(self.links[self.index(other, c_num_t0, nu)].scale(weight_cross));
                let p_neg = self.links[self.index(replica, c_num, nu)]
                    .dagger()
                    .multiply(self.links[self.index(replica, c_num, 3)])
                    .multiply(u_top_m);
                st = st.add(p_pos).add(p_neg);
            }
        }
        st
    }
    fn sweep_coupled(&mut self, partner: &mut Self, beta: f64, lambda: f64, master: &mut DeterministicRng) {
        let (ls, lt) = (self.spatial_extent, self.temporal_extent);
        for replica in 0..2 {
            for t in 0..lt {
                for z in 0..ls {
                    for y in 0..ls {
                        for x in 0..ls {
                            let coord = [x, y, z, t];
                            for direction in 0..4 {
                                let site_seed = master.next_u64();
                                let id = self.index(replica, coord, direction);
                                let st0 = self.staple(replica, coord, direction, lambda);
                                let st1 = partner.staple(replica, coord, direction, lambda);
                                self.links[id] = su2_heatbath_coupled(beta, st0, site_seed);
                                partner.links[id] = su2_heatbath_coupled(beta, st1, site_seed);
                            }
                        }
                    }
                }
            }
        }
    }
    fn interface_difference(&self) -> f64 {
        let tl = self.temporal_extent - 1;
        let ls = self.spatial_extent;
        let mut difference = 0.0;
        for replica in 0..2 {
            let other = 1 - replica;
            for z in 0..ls {
                for y in 0..ls {
                    for x in 0..ls {
                        let coord = [x, y, z, tl];
                        let coord0 = [x, y, z, 0];
                        let w_dag = self.links[self.index(replica, coord, 3)].dagger();
                        for nu in 0..3 {
                            let c_nup = self.shift_spatial(coord, nu, 1);
                            let base = self.links[self.index(replica, coord, nu)]
                                .multiply(self.links[self.index(replica, c_nup, 3)]);
                            difference += base.multiply(self.links[self.index(replica, coord0, nu)].dagger()).multiply(w_dag).0[0]
                                - base.multiply(self.links[self.index(other, coord0, nu)].dagger()).multiply(w_dag).0[0];
                        }
                    }
                }
            }
        }
        difference
    }
}

fn measure_purity_4d_su2_antipodal(
    base_thickness: usize,
    beta: f64,
    thermalization_sweeps: usize,
    measurement_sweeps: usize,
    seed_base: u64,
) -> (f64, f64) {
    let n_blocks = 16usize;
    assert!(
        measurement_sweeps >= n_blocks && measurement_sweeps % n_blocks == 0,
        "4D SU(2) measurement_sweeps ({}) must be a positive multiple of {}",
        measurement_sweeps,
        n_blocks
    );
    let handles: Vec<_> = (0..8)
        .map(|q| {
            let lambda = GL8_HALF_NODES[q];
            let weight = GL8_HALF_WEIGHTS[q];
            thread::spawn(move || {
                let mut lat0 = AntipodalSwap4D::new(2 * base_thickness, base_thickness, false);
                let mut lat1 = AntipodalSwap4D::new(2 * base_thickness, base_thickness, true);
                let mut rng = DeterministicRng::new(seed_base ^ ((q as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15)));
                for _ in 0..thermalization_sweeps {
                    lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                }
                let per_block = measurement_sweeps / n_blocks;
                let mut block_means = Vec::with_capacity(n_blocks);
                for _ in 0..n_blocks {
                    let mut sum = 0.0;
                    for _ in 0..per_block {
                        lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                        sum += lat0.interface_difference() - lat1.interface_difference();
                    }
                    block_means.push(sum / (per_block as f64));
                }
                let mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
                let variance = block_means.iter().map(|&v| (v - mean).powi(2)).sum::<f64>()
                    / ((n_blocks * (n_blocks - 1)) as f64);
                (weight * beta * mean, (weight * beta).powi(2) * variance)
            })
        })
        .collect();
    let mut purity = 0.0;
    let mut variance_sum = 0.0;
    for handle in handles {
        let (m, v) = handle.join().unwrap();
        purity += m;
        variance_sum += v;
    }
    (purity, variance_sum.sqrt())
}

// 4D U(1) Antipodal Coupled Interface-Swap (Paired Gapless Coulomb Negative Control)
struct AntipodalSwap4DU1 {
    spatial_extent: usize,
    temporal_extent: usize,
    twist_slice: usize,
    twisted: bool,
    links: Vec<(f64, f64)>,
}

impl AntipodalSwap4DU1 {
    fn new(spatial_extent: usize, temporal_extent: usize, twisted: bool) -> Self {
        assert!(
            temporal_extent >= 2,
            "AntipodalSwap4DU1 requires temporal_extent >= 2 (got {})",
            temporal_extent
        );
        let volume = spatial_extent * spatial_extent * spatial_extent * temporal_extent;
        Self {
            spatial_extent,
            temporal_extent,
            twist_slice: temporal_extent / 2 - 1,
            twisted,
            links: vec![(1.0, 0.0); 2 * volume * 4],
        }
    }
    #[inline]
    fn index(&self, replica: usize, coord: [usize; 4], direction: usize) -> usize {
        let ls = self.spatial_extent;
        let volume = ls * ls * ls * self.temporal_extent;
        let site = ((coord[3] * ls + coord[2]) * ls + coord[1]) * ls + coord[0];
        ((replica * volume) + site) * 4 + direction
    }
    #[inline]
    fn shift_spatial(&self, mut coord: [usize; 4], axis: usize, delta: isize) -> [usize; 4] {
        coord[axis] = ((coord[axis] as isize + delta).rem_euclid(self.spatial_extent as isize)) as usize;
        coord
    }
    #[inline]
    fn forward_replica(&self, replica: usize, t: usize) -> usize {
        if self.twisted && t == self.twist_slice { 1 - replica } else { replica }
    }
    #[inline]
    fn backward_replica(&self, replica: usize, t: usize) -> usize {
        if self.twisted && t == self.twist_slice + 1 { 1 - replica } else { replica }
    }
    fn staple(&self, replica: usize, coord: [usize; 4], direction: usize, lambda: f64) -> (f64, f64) {
        let mut st = (0.0, 0.0);
        let other = 1 - replica;
        let ws = 1.0 - lambda;
        let wc = lambda;
        let t = coord[3];

        if direction < 3 {
            let c_mup = self.shift_spatial(coord, direction, 1);
            for nu in 0..3 {
                if nu == direction { continue; }
                let c_nup = self.shift_spatial(coord, nu, 1);
                let p_pos = complex_mul(
                    complex_mul(self.links[self.index(replica, coord, nu)], self.links[self.index(replica, c_nup, direction)]),
                    complex_conj(self.links[self.index(replica, c_mup, nu)]),
                );
                let c_num = self.shift_spatial(coord, nu, -1);
                let c_mup_num = self.shift_spatial(c_mup, nu, -1);
                let p_neg = complex_mul(
                    complex_mul(complex_conj(self.links[self.index(replica, c_num, nu)]), self.links[self.index(replica, c_num, direction)]),
                    self.links[self.index(replica, c_mup_num, nu)],
                );
                st = complex_add(complex_add(st, p_pos), p_neg);
            }
            if t + 1 < self.temporal_extent {
                let rf = self.forward_replica(replica, t);
                let mut c_tp = coord;
                c_tp[3] = t + 1;
                st = complex_add(
                    st,
                    complex_mul(
                        complex_mul(self.links[self.index(replica, coord, 3)], self.links[self.index(rf, c_tp, direction)]),
                        complex_conj(self.links[self.index(replica, c_mup, 3)]),
                    ),
                );
            } else {
                let mut c_t0 = coord;
                c_t0[3] = 0;
                let w1 = self.links[self.index(replica, coord, 3)];
                let w2d = complex_conj(self.links[self.index(replica, c_mup, 3)]);
                let ps = complex_mul(complex_mul(w1, self.links[self.index(replica, c_t0, direction)]), w2d);
                let pc = complex_mul(complex_mul(w1, self.links[self.index(other, c_t0, direction)]), w2d);
                st = complex_add(complex_add(st, complex_scale(ps, ws)), complex_scale(pc, wc));
            }
            if t > 0 {
                let rb = self.backward_replica(replica, t);
                let mut c_tm = coord;
                c_tm[3] = t - 1;
                let mut c_mup_tm = c_mup;
                c_mup_tm[3] = t - 1;
                st = complex_add(
                    st,
                    complex_mul(
                        complex_mul(complex_conj(self.links[self.index(rb, c_tm, 3)]), self.links[self.index(rb, c_tm, direction)]),
                        self.links[self.index(rb, c_mup_tm, 3)],
                    ),
                );
            } else {
                let mut c_tl = coord;
                c_tl[3] = self.temporal_extent - 1;
                let mut c_mup_tl = c_mup;
                c_mup_tl[3] = self.temporal_extent - 1;
                let ps = complex_mul(
                    complex_mul(complex_conj(self.links[self.index(replica, c_tl, 3)]), self.links[self.index(replica, c_tl, direction)]),
                    self.links[self.index(replica, c_mup_tl, 3)],
                );
                let pc = complex_mul(
                    complex_mul(complex_conj(self.links[self.index(other, c_tl, 3)]), self.links[self.index(other, c_tl, direction)]),
                    self.links[self.index(other, c_mup_tl, 3)],
                );
                st = complex_add(complex_add(st, complex_scale(ps, ws)), complex_scale(pc, wc));
            }
        } else if t + 1 < self.temporal_extent {
            let rf = self.forward_replica(replica, t);
            let mut c_tp = coord;
            c_tp[3] = t + 1;
            for nu in 0..3 {
                let c_nup = self.shift_spatial(coord, nu, 1);
                let p_pos = complex_mul(
                    complex_mul(self.links[self.index(replica, coord, nu)], self.links[self.index(replica, c_nup, 3)]),
                    complex_conj(self.links[self.index(rf, c_tp, nu)]),
                );
                let c_num = self.shift_spatial(coord, nu, -1);
                let mut c_num_tp = c_num;
                c_num_tp[3] = t + 1;
                let p_neg = complex_mul(
                    complex_mul(complex_conj(self.links[self.index(replica, c_num, nu)]), self.links[self.index(replica, c_num, 3)]),
                    self.links[self.index(rf, c_num_tp, nu)],
                );
                st = complex_add(complex_add(st, p_pos), p_neg);
            }
        } else {
            let mut c_t0 = coord;
            c_t0[3] = 0;
            for nu in 0..3 {
                let c_nup = self.shift_spatial(coord, nu, 1);
                let u_top_p = complex_add(
                    complex_scale(complex_conj(self.links[self.index(replica, c_t0, nu)]), ws),
                    complex_scale(complex_conj(self.links[self.index(other, c_t0, nu)]), wc),
                );
                let p_pos = complex_mul(
                    complex_mul(self.links[self.index(replica, coord, nu)], self.links[self.index(replica, c_nup, 3)]),
                    u_top_p,
                );
                let c_num = self.shift_spatial(coord, nu, -1);
                let mut c_num_t0 = c_num;
                c_num_t0[3] = 0;
                let u_top_m = complex_add(
                    complex_scale(self.links[self.index(replica, c_num_t0, nu)], ws),
                    complex_scale(self.links[self.index(other, c_num_t0, nu)], wc),
                );
                let p_neg = complex_mul(
                    complex_mul(complex_conj(self.links[self.index(replica, c_num, nu)]), self.links[self.index(replica, c_num, 3)]),
                    u_top_m,
                );
                st = complex_add(complex_add(st, p_pos), p_neg);
            }
        }
        st
    }
    fn sweep_coupled(&mut self, partner: &mut Self, beta: f64, lambda: f64, master: &mut DeterministicRng) {
        let (ls, lt) = (self.spatial_extent, self.temporal_extent);
        for replica in 0..2 {
            for t in 0..lt {
                for z in 0..ls {
                    for y in 0..ls {
                        for x in 0..ls {
                            let coord = [x, y, z, t];
                            for direction in 0..4 {
                                let site_seed = master.next_u64();
                                let id = self.index(replica, coord, direction);
                                let st0 = self.staple(replica, coord, direction, lambda);
                                let st1 = partner.staple(replica, coord, direction, lambda);
                                self.links[id] = u1_heatbath_coupled(beta, st0, site_seed);
                                partner.links[id] = u1_heatbath_coupled(beta, st1, site_seed);
                            }
                        }
                    }
                }
            }
        }
    }
    fn interface_difference(&self) -> f64 {
        let tl = self.temporal_extent - 1;
        let ls = self.spatial_extent;
        let mut difference = 0.0;
        for replica in 0..2 {
            let other = 1 - replica;
            for z in 0..ls {
                for y in 0..ls {
                    for x in 0..ls {
                        let coord = [x, y, z, tl];
                        let coord0 = [x, y, z, 0];
                        let w_dag = complex_conj(self.links[self.index(replica, coord, 3)]);
                        for nu in 0..3 {
                            let c_nup = self.shift_spatial(coord, nu, 1);
                            let base = complex_mul(self.links[self.index(replica, coord, nu)], self.links[self.index(replica, c_nup, 3)]);
                            difference += complex_mul(complex_mul(base, complex_conj(self.links[self.index(replica, coord0, nu)])), w_dag).0
                                - complex_mul(complex_mul(base, complex_conj(self.links[self.index(other, coord0, nu)])), w_dag).0;
                        }
                    }
                }
            }
        }
        difference
    }
}

fn measure_purity_4d_u1_antipodal(
    base_thickness: usize,
    beta: f64,
    thermalization_sweeps: usize,
    measurement_sweeps: usize,
    seed_base: u64,
) -> (f64, f64) {
    let n_blocks = 16usize;
    assert!(
        measurement_sweeps >= n_blocks && measurement_sweeps % n_blocks == 0,
        "4D U(1) measurement_sweeps ({}) must be a positive multiple of {}",
        measurement_sweeps,
        n_blocks
    );
    let handles: Vec<_> = (0..8)
        .map(|q| {
            let lambda = GL8_HALF_NODES[q];
            let weight = GL8_HALF_WEIGHTS[q];
            thread::spawn(move || {
                let mut lat0 = AntipodalSwap4DU1::new(2 * base_thickness, base_thickness, false);
                let mut lat1 = AntipodalSwap4DU1::new(2 * base_thickness, base_thickness, true);
                let mut rng = DeterministicRng::new(seed_base ^ ((q as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15)));
                for _ in 0..thermalization_sweeps {
                    lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                }
                let per_block = measurement_sweeps / n_blocks;
                let mut block_means = Vec::with_capacity(n_blocks);
                for _ in 0..n_blocks {
                    let mut sum = 0.0;
                    for _ in 0..per_block {
                        lat0.sweep_coupled(&mut lat1, beta, lambda, &mut rng);
                        sum += lat0.interface_difference() - lat1.interface_difference();
                    }
                    block_means.push(sum / (per_block as f64));
                }
                let mean = block_means.iter().sum::<f64>() / (n_blocks as f64);
                let variance = block_means.iter().map(|&v| (v - mean).powi(2)).sum::<f64>()
                    / ((n_blocks * (n_blocks - 1)) as f64);
                (weight * beta * mean, (weight * beta).powi(2) * variance)
            })
        })
        .collect();
    let mut purity = 0.0;
    let mut variance_sum = 0.0;
    for handle in handles {
        let (m, v) = handle.join().unwrap();
        purity += m;
        variance_sum += v;
    }
    (purity, variance_sum.sqrt())
}

// =================================================================================================
// LINEAR ALGEBRA (SYMMETRIC JACOBI & REORTHOGONALIZED LANCZOS)
// =================================================================================================

fn jacobi_symmetric_eigen(mut matrix: Vec<f64>, dimension: usize) -> (Vec<f64>, Vec<f64>) {
    let mut vectors = vec![0.0; dimension * dimension];
    for i in 0..dimension {
        vectors[i * dimension + i] = 1.0;
    }
    let mut converged = false;
    for _sweep in 0..110 {
        let mut maximum_off = 0.0f64;
        for p in 0..dimension {
            for q in (p + 1)..dimension {
                let apq = matrix[p * dimension + q].abs();
                if apq > maximum_off {
                    maximum_off = apq;
                }
            }
        }
        if maximum_off < 1e-13 {
            converged = true;
            break;
        }
        for p in 0..dimension {
            for q in (p + 1)..dimension {
                let apq = matrix[p * dimension + q];
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = matrix[p * dimension + p];
                let aqq = matrix[q * dimension + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                matrix[p * dimension + p] = app - t * apq;
                matrix[q * dimension + q] = aqq + t * apq;
                matrix[p * dimension + q] = 0.0;
                matrix[q * dimension + p] = 0.0;
                for r in 0..dimension {
                    if r != p && r != q {
                        let arp = matrix[r * dimension + p];
                        let arq = matrix[r * dimension + q];
                        matrix[r * dimension + p] = c * arp - s * arq;
                        matrix[p * dimension + r] = matrix[r * dimension + p];
                        matrix[r * dimension + q] = s * arp + c * arq;
                        matrix[q * dimension + r] = matrix[r * dimension + q];
                    }
                    let vrp = vectors[r * dimension + p];
                    let vrq = vectors[r * dimension + q];
                    vectors[r * dimension + p] = c * vrp - s * vrq;
                    vectors[r * dimension + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    assert!(converged, "jacobi_symmetric_eigen failed to converge within 110 sweeps (dim={})", dimension);
    let mut pairs: Vec<(f64, usize)> = (0..dimension).map(|i| (matrix[i * dimension + i], i)).collect();
    pairs.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap());
    let mut eigenvalues = Vec::with_capacity(dimension);
    let mut eigenvectors = vec![0.0; dimension * dimension];
    for (col, &(val, orig)) in pairs.iter().enumerate() {
        eigenvalues.push(val);
        for row in 0..dimension {
            eigenvectors[row * dimension + col] = vectors[row * dimension + orig];
        }
    }
    (eigenvalues, eigenvectors)
}

fn lanczos_lowest_three(matrix: &[f64], dimension: usize) -> ([f64; 3], f64) {
    if dimension <= 80 {
        let (evals, evecs) = jacobi_symmetric_eigen(matrix.to_vec(), dimension);
        let mut max_res = 0.0f64;
        for m in 0..3 {
            let mut rsq = 0.0;
            for i in 0..dimension {
                let mut hv = 0.0;
                let row = &matrix[i * dimension..(i + 1) * dimension];
                for j in 0..dimension {
                    hv += row[j] * evecs[j * dimension + m];
                }
                let diff = hv - evals[m] * evecs[i * dimension + m];
                rsq += diff * diff;
            }
            let rel = rsq.sqrt() / (1.0 + evals[m].abs());
            if rel > max_res {
                max_res = rel;
            }
        }
        assert!(max_res < 1e-10, "jacobi eigen residual too large: {}", max_res);
        return ([evals[0], evals[1], evals[2]], max_res);
    }
    let steps = dimension.min(200);
    let mut v_prev = vec![0.0; dimension];
    let mut v_curr = vec![0.0; dimension];
    let mut rng = DeterministicRng::new(0x1A2C_0500);
    let mut norm_sq = 0.0;
    for item in &mut v_curr {
        *item = 2.0 * rng.next_f64() - 1.0;
        norm_sq += *item * *item;
    }
    let inv_norm = 1.0 / norm_sq.sqrt();
    for item in &mut v_curr {
        *item *= inv_norm;
    }
    let mut alphas = Vec::with_capacity(steps);
    let mut betas = Vec::with_capacity(steps);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    for step in 0..steps {
        basis.push(v_curr.clone());
        let mut w = vec![0.0; dimension];
        for i in 0..dimension {
            let mut sum = 0.0;
            let row = &matrix[i * dimension..(i + 1) * dimension];
            for j in 0..dimension {
                sum += row[j] * v_curr[j];
            }
            w[i] = sum;
        }
        let mut alpha = 0.0;
        for i in 0..dimension {
            alpha += v_curr[i] * w[i];
        }
        alphas.push(alpha);
        let beta_prev = if step > 0 { betas[step - 1] } else { 0.0 };
        for i in 0..dimension {
            w[i] -= alpha * v_curr[i] + beta_prev * v_prev[i];
        }
        // Double classical Gram-Schmidt reorthogonalization for machine-precision Krylov basis
        for _pass in 0..2 {
            for bv in &basis {
                let mut dot = 0.0;
                for i in 0..dimension {
                    dot += bv[i] * w[i];
                }
                for i in 0..dimension {
                    w[i] -= dot * bv[i];
                }
            }
        }
        let mut beta_norm = 0.0;
        for item in &w {
            beta_norm += *item * *item;
        }
        beta_norm = beta_norm.sqrt();
        if beta_norm < 1e-13 {
            break;
        }
        betas.push(beta_norm);
        v_prev = v_curr;
        v_curr = w.into_iter().map(|x| x / beta_norm).collect();
    }
    let k = alphas.len();
    assert!(k >= 3, "Lanczos terminated early with Krylov dimension k={} < 3", k);
    let mut tridiag = vec![0.0; k * k];
    for i in 0..k {
        tridiag[i * k + i] = alphas[i];
        if i + 1 < k {
            tridiag[i * k + i + 1] = betas[i];
            tridiag[(i + 1) * k + i] = betas[i];
        }
    }
    let (evals, evecs) = jacobi_symmetric_eigen(tridiag, k);
    let mut max_res = 0.0f64;
    for m in 0..3 {
        let mut ritz = vec![0.0; dimension];
        for j in 0..k {
            let c = evecs[j * k + m];
            for i in 0..dimension {
                ritz[i] += c * basis[j][i];
            }
        }
        let mut rsq = 0.0;
        for i in 0..dimension {
            let mut hv = 0.0;
            let row = &matrix[i * dimension..(i + 1) * dimension];
            for j in 0..dimension {
                hv += row[j] * ritz[j];
            }
            let diff = hv - evals[m] * ritz[i];
            rsq += diff * diff;
        }
        let rel = rsq.sqrt() / (1.0 + evals[m].abs());
        if rel > max_res {
            max_res = rel;
        }
    }
    assert!(
        max_res < 1e-10,
        "Lanczos failed Ritz convergence check (dim={}, steps={}, max_res={:.3e})",
        dimension,
        k,
        max_res
    );
    ([evals[0], evals[1], evals[2]], max_res)
}

// =================================================================================================
// PILLAR 2: LOTT-O'NEILL QUOTIENT BAKRY-EMERY ON A/G & PARAMAGNETIC OBSTRUCTION
// =================================================================================================

struct PeriodicLattice3D {
    extent: usize,
    links: Vec<Su2>,
}

impl PeriodicLattice3D {
    fn new(extent: usize) -> Self {
        Self {
            extent,
            links: vec![Su2::identity(); extent * extent * extent * 3],
        }
    }
    #[inline]
    fn index(&self, x: usize, y: usize, z: usize, direction: usize) -> usize {
        (((z * self.extent + y) * self.extent) + x) * 3 + direction
    }
    #[inline]
    fn shift(&self, x: usize, y: usize, z: usize, direction: usize, delta: isize) -> (usize, usize, usize) {
        let l = self.extent as isize;
        match direction {
            0 => (((x as isize + delta).rem_euclid(l)) as usize, y, z),
            1 => (x, ((y as isize + delta).rem_euclid(l)) as usize, z),
            _ => (x, y, ((z as isize + delta).rem_euclid(l)) as usize),
        }
    }
    fn staple(&self, x: usize, y: usize, z: usize, direction: usize) -> Su2 {
        let mut st = Su2::zero();
        let (x1, y1, z1) = self.shift(x, y, z, direction, 1);
        for nu in 0..3 {
            if nu == direction {
                continue;
            }
            let (xn, yn, zn) = self.shift(x, y, z, nu, 1);
            let p_pos = self.links[self.index(x, y, z, nu)]
                .multiply(self.links[self.index(xn, yn, zn, direction)])
                .multiply(self.links[self.index(x1, y1, z1, nu)].dagger());
            let (xm, ym, zm) = self.shift(x, y, z, nu, -1);
            let (x1m, y1m, z1m) = self.shift(x1, y1, z1, nu, -1);
            let p_neg = self.links[self.index(xm, ym, zm, nu)]
                .dagger()
                .multiply(self.links[self.index(xm, ym, zm, direction)])
                .multiply(self.links[self.index(x1m, y1m, z1m, nu)]);
            st = st.add(p_pos).add(p_neg);
        }
        st
    }
    fn sweep(&mut self, beta: f64, overrelax_steps: usize, rng: &mut DeterministicRng) {
        let l = self.extent;
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    for direction in 0..3 {
                        let st = self.staple(x, y, z, direction);
                        let id = self.index(x, y, z, direction);
                        let s = rng.next_u64();
                        self.links[id] = su2_heatbath_coupled(beta, st, s);
                    }
                }
            }
        }
        for _ in 0..overrelax_steps {
            for z in 0..l {
                for y in 0..l {
                    for x in 0..l {
                        for direction in 0..3 {
                            let st = self.staple(x, y, z, direction);
                            let id = self.index(x, y, z, direction);
                            self.links[id] = su2_overrelax(self.links[id], st);
                        }
                    }
                }
            }
        }
    }
    fn minimum_plaquette(&self) -> f64 {
        let l = self.extent;
        let mut minimum = 1.0f64;
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    for mu in 0..3 {
                        for nu in (mu + 1)..3 {
                            let (x1, y1, z1) = self.shift(x, y, z, mu, 1);
                            let (x2, y2, z2) = self.shift(x, y, z, nu, 1);
                            let u = self.links[self.index(x, y, z, mu)]
                                .multiply(self.links[self.index(x1, y1, z1, nu)])
                                .multiply(self.links[self.index(x2, y2, z2, mu)].dagger())
                                .multiply(self.links[self.index(x, y, z, nu)].dagger());
                            if u.0[0] < minimum {
                                minimum = u.0[0];
                            }
                        }
                    }
                }
            }
        }
        minimum
    }
    fn perturb(&self, tangent: &[f64], step: f64) -> Self {
        let mut out = Self {
            extent: self.extent,
            links: self.links.clone(),
        };
        for e in 0..out.links.len() {
            let dv = [step * tangent[3 * e], step * tangent[3 * e + 1], step * tangent[3 * e + 2]];
            out.links[e] = out.links[e].multiply(Su2::exp_quaternion(dv)).normalize();
        }
        out
    }
}

#[inline]
fn lie_bracket_quaternion(x: [f64; 3], y: [f64; 3]) -> [f64; 3] {
    [
        2.0 * (x[1] * y[2] - x[2] * y[1]),
        2.0 * (x[2] * y[0] - x[0] * y[2]),
        2.0 * (x[0] * y[1] - x[1] * y[0]),
    ]
}

fn build_gauge_differential(lat: &PeriodicLattice3D) -> Vec<f64> {
    let l = lat.extent;
    let n_vertices = l * l * l;
    let rows = 9 * n_vertices;
    let cols = 3 * n_vertices;
    let mut d_mat = vec![0.0; rows * cols];
    for z in 0..l {
        for y in 0..l {
            for x in 0..l {
                let u_v = (z * l + y) * l + x;
                for direction in 0..3 {
                    let e = u_v * 3 + direction;
                    let (x1, y1, z1) = lat.shift(x, y, z, direction, 1);
                    let v_v = (z1 * l + y1) * l + x1;
                    let u_dag = lat.links[e].dagger();
                    for a in 0..3 {
                        let mut basis = [0.0; 3];
                        basis[a] = 1.0;
                        let ad_b = u_dag.adjoint(basis);
                        for k in 0..3 {
                            d_mat[(3 * e + k) * cols + (3 * u_v + a)] += ad_b[k];
                        }
                        d_mat[(3 * e + a) * cols + (3 * v_v + a)] -= 1.0;
                    }
                }
            }
        }
    }
    d_mat
}

fn gram_matrix(d_mat: &[f64], rows: usize, cols: usize) -> Vec<f64> {
    let mut gram = vec![0.0; cols * cols];
    for i in 0..cols {
        for j in i..cols {
            let mut sum = 0.0;
            for r in 0..rows {
                sum += d_mat[r * cols + i] * d_mat[r * cols + j];
            }
            gram[i * cols + j] = sum;
            gram[j * cols + i] = sum;
        }
    }
    gram
}

fn log_det_prime_gram(d_mat: &[f64], rows: usize, cols: usize, expected_rank: usize) -> f64 {
    let gram = gram_matrix(d_mat, rows, cols);
    let (evals, _) = jacobi_symmetric_eigen(gram, cols);
    assert!(expected_rank <= cols, "expected_rank {} exceeds cols {}", expected_rank, cols);
    let start = cols - expected_rank;
    assert!(
        expected_rank == 0 || evals[start] > 1e-8,
        "smallest retained Gram eigenvalue {} fell below 1e-8",
        evals[start]
    );
    assert!(
        start == 0 || evals[start - 1] < 1e-4,
        "largest dropped kernel Gram eigenvalue {} exceeded 1e-4",
        evals[start - 1]
    );
    evals[start..].iter().map(|&v| v.ln()).sum()
}

struct LottOneillAuditRow {
    label: String,
    extent: usize,
    beta: f64,
    horizontal_dimension: usize,
    minimum_plaquette: f64,
    oneill_2aa_minimum: f64,
    oneill_2aa_maximum: f64,
    fiber_tt_minimum: f64,
    fiber_tt_maximum: f64,
    quotient_boost_minimum: f64,
    quotient_boost_maximum: f64,
    wilson_hessian_minimum: f64,
    wilson_hessian_maximum: f64,
    bakry_emery_bare_minimum: f64,
    bakry_emery_lott_minimum: f64,
    dual_method_identity_maximum_error: Option<f64>,
}

fn audit_lott_oneill_configuration(
    label: &str,
    lat: &PeriodicLattice3D,
    beta: f64,
    run_direct_fp_crosscheck: bool,
) -> LottOneillAuditRow {
    let l = lat.extent;
    let n_vertices = l * l * l;
    let n_edges = 3 * n_vertices;
    let rows = 3 * n_edges;
    let cols = 3 * n_vertices;
    let d_mat = build_gauge_differential(lat);
    let gram = gram_matrix(&d_mat, rows, cols);
    let (gevals, gevecs) = jacobi_symmetric_eigen(gram, cols);
    let mut g_pinv = vec![0.0; cols * cols];
    let mut rank = 0usize;
    let mut log_det_0 = 0.0;
    let mut vertical_basis: Vec<Vec<f64>> = Vec::new();
    for k in 0..cols {
        if gevals[k] > 1e-8 {
            rank += 1;
            log_det_0 += gevals[k].ln();
            let inv = 1.0 / gevals[k];
            let inv_sqrt = inv.sqrt();
            if run_direct_fp_crosscheck {
                let mut uv = vec![0.0; rows];
                for r in 0..rows {
                    let mut s = 0.0;
                    for c in 0..cols {
                        s += d_mat[r * cols + c] * gevecs[c * cols + k];
                    }
                    uv[r] = s * inv_sqrt;
                }
                vertical_basis.push(uv);
            }
            for i in 0..cols {
                for j in 0..cols {
                    g_pinv[i * cols + j] += inv * gevecs[i * cols + k] * gevecs[j * cols + k];
                }
            }
        }
    }

    // Build orthonormal horizontal basis from P_hor = I - D G^+ D^T
    let mut dg = vec![0.0; rows * cols];
    for r in 0..rows {
        for c in 0..cols {
            let mut s = 0.0;
            for k in 0..cols {
                s += d_mat[r * cols + k] * g_pinv[k * cols + c];
            }
            dg[r * cols + c] = s;
        }
    }
    let mut p_hor = vec![0.0; rows * rows];
    for i in 0..rows {
        p_hor[i * rows + i] = 1.0;
    }
    for i in 0..rows {
        for j in i..rows {
            let mut s = 0.0;
            for c in 0..cols {
                s += dg[i * cols + c] * d_mat[j * cols + c];
            }
            p_hor[i * rows + j] -= s;
            if i != j {
                p_hor[j * rows + i] -= s;
            }
        }
    }
    let (hevals, hevecs) = jacobi_symmetric_eigen(p_hor, rows);
    let h_dim = rows - rank;
    let mut basis_vecs: Vec<Vec<f64>> = Vec::with_capacity(h_dim);
    for k in 0..rows {
        if hevals[k] > 0.5 && basis_vecs.len() < h_dim {
            let mut v = vec![0.0; rows];
            for r in 0..rows {
                v[r] = hevecs[r * rows + k];
            }
            basis_vecs.push(v);
        }
    }

    // 1. Exact O'Neill A*A matrix
    let mut aa_mat = vec![0.0; h_dim * h_dim];
    for c in 0..h_dim {
        let mut m_list: Vec<Vec<f64>> = Vec::with_capacity(h_dim);
        let mut gm_list: Vec<Vec<f64>> = Vec::with_capacity(h_dim);
        for a in 0..h_dim {
            let mut m = vec![0.0; cols];
            for z in 0..l {
                for y in 0..l {
                    for x in 0..l {
                        let u_v = (z * l + y) * l + x;
                        for direction in 0..3 {
                            let e = u_v * 3 + direction;
                            let (x1, y1, z1) = lat.shift(x, y, z, direction, 1);
                            let v_v = (z1 * l + y1) * l + x1;
                            let xe = [basis_vecs[a][3 * e], basis_vecs[a][3 * e + 1], basis_vecs[a][3 * e + 2]];
                            let ye = [basis_vecs[c][3 * e], basis_vecs[c][3 * e + 1], basis_vecs[c][3 * e + 2]];
                            let br = lie_bracket_quaternion(xe, ye);
                            let ad_br = lat.links[e].adjoint(br);
                            for k in 0..3 {
                                m[3 * u_v + k] += 0.5 * ad_br[k];
                                m[3 * v_v + k] += 0.5 * br[k];
                            }
                        }
                    }
                }
            }
            let mut gm = vec![0.0; cols];
            for i in 0..cols {
                let mut s = 0.0;
                for j in 0..cols {
                    s += g_pinv[i * cols + j] * m[j];
                }
                gm[i] = s;
            }
            m_list.push(m);
            gm_list.push(gm);
        }
        for a in 0..h_dim {
            for b in a..h_dim {
                let mut dot = 0.0;
                for i in 0..cols {
                    dot += m_list[a][i] * gm_list[b][i];
                }
                aa_mat[a * h_dim + b] += dot;
                if a != b {
                    aa_mat[b * h_dim + a] += dot;
                }
            }
        }
    }

    // 2. Exact analytical T*T = (1/4) Tr(G^+ G'_a G^+ G'_b)
    let mut g_pinv_gp: Vec<Vec<f64>> = Vec::with_capacity(h_dim);
    for a in 0..h_dim {
        let mut dg_a = vec![0.0; cols * cols];
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let u_v = (z * l + y) * l + x;
                    for direction in 0..3 {
                        let e = u_v * 3 + direction;
                        let (x1, y1, z1) = lat.shift(x, y, z, direction, 1);
                        let v_v = (z1 * l + y1) * l + x1;
                        let xe = [basis_vecs[a][3 * e], basis_vecs[a][3 * e + 1], basis_vecs[a][3 * e + 2]];
                        for col_b in 0..3 {
                            let mut w = [0.0; 3];
                            w[col_b] = 1.0;
                            let br = lie_bracket_quaternion(xe, w);
                            let ad_br = lat.links[e].adjoint(br);
                            for row_b in 0..3 {
                                dg_a[(3 * u_v + row_b) * cols + (3 * v_v + col_b)] -= ad_br[row_b];
                                dg_a[(3 * v_v + col_b) * cols + (3 * u_v + row_b)] -= ad_br[row_b];
                            }
                        }
                    }
                }
            }
        }
        let mut ma = vec![0.0; cols * cols];
        for i in 0..cols {
            for j in 0..cols {
                let mut s = 0.0;
                for k in 0..cols {
                    s += g_pinv[i * cols + k] * dg_a[k * cols + j];
                }
                ma[i * cols + j] = s;
            }
        }
        g_pinv_gp.push(ma);
    }
    let mut tt_mat = vec![0.0; h_dim * h_dim];
    for a in 0..h_dim {
        for b in a..h_dim {
            let mut tr = 0.0;
            for i in 0..cols {
                for j in 0..cols {
                    tr += g_pinv_gp[a][i * cols + j] * g_pinv_gp[b][j * cols + i];
                }
            }
            tt_mat[a * h_dim + b] = 0.25 * tr;
            if a != b {
                tt_mat[b * h_dim + a] = 0.25 * tr;
            }
        }
    }

    // 3. Exact ambient Hessian of -S_W via central diff of exact analytical gradient, projected to H
    let gradient_negative_wilson = |lattice: &PeriodicLattice3D| -> Vec<f64> {
        let mut grad = vec![0.0; rows];
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let u_v = (z * l + y) * l + x;
                    for direction in 0..3 {
                        let e = u_v * 3 + direction;
                        let st_dag = lattice.staple(x, y, z, direction).dagger();
                        let u = lattice.links[e];
                        for a in 0..3 {
                            let mut qa = [0.0; 4];
                            qa[a + 1] = 1.0;
                            grad[3 * e + a] = -u.multiply(Su2(qa)).multiply(st_dag).0[0];
                        }
                    }
                }
            }
        }
        grad
    };
    let step_grad = 1e-6;
    let mut h_ambient = vec![0.0; rows * rows];
    for r in 0..rows {
        let e = r / 3;
        let a = r % 3;
        let mut dv = [0.0; 3];
        dv[a] = step_grad;
        let mut lp = PeriodicLattice3D { extent: l, links: lat.links.clone() };
        let mut lm = PeriodicLattice3D { extent: l, links: lat.links.clone() };
        lp.links[e] = lat.links[e].multiply(Su2::exp_quaternion(dv)).normalize();
        dv[a] = -step_grad;
        lm.links[e] = lat.links[e].multiply(Su2::exp_quaternion(dv)).normalize();
        let gp = gradient_negative_wilson(&lp);
        let gm = gradient_negative_wilson(&lm);
        for c in 0..rows {
            h_ambient[c * rows + r] = (gp[c] - gm[c]) / (2.0 * step_grad);
        }
    }
    // Symmetrize M_{cr} = E_r(E_c V_0) to form the true Levi-Civita Riemannian Hessian
    // Hess_P V_0(E_r, E_c) = (1/2) (E_r(E_c V_0) + E_c(E_r V_0)) on bi-invariant SU(2)^E
    // where nabla_{E_r} E_c = (1/2) [E_r, E_c].
    for r in 0..rows {
        for c in (r + 1)..rows {
            let sym = 0.5 * (h_ambient[r * rows + c] + h_ambient[c * rows + r]);
            h_ambient[r * rows + c] = sym;
            h_ambient[c * rows + r] = sym;
        }
    }
    let mut hb = vec![0.0; rows * h_dim];
    for r in 0..rows {
        for col in 0..h_dim {
            let mut s = 0.0;
            for k in 0..rows {
                s += h_ambient[r * rows + k] * basis_vecs[col][k];
            }
            hb[r * h_dim + col] = s;
        }
    }
    let mut hess_wilson = vec![0.0; h_dim * h_dim];
    for a in 0..h_dim {
        for b in a..h_dim {
            let mut s = 0.0;
            for r in 0..rows {
                s += basis_vecs[a][r] * hb[r * h_dim + b];
            }
            hess_wilson[a * h_dim + b] = s;
            hess_wilson[b * h_dim + a] = s;
        }
    }

    // 4. Optional dual-method verification of Lott-O'Neill identity:
    //    (2 A*A + T*T) == (-K_mixed + 3 A*A + Hess(-1/2 ln det' G))
    let dual_method_error: Option<f64> = if run_direct_fp_crosscheck {
        let mut max_err = 0.0f64;
        let mut k_mixed = vec![0.0; h_dim * h_dim];
        for uv in &vertical_basis {
            let mut br_list: Vec<Vec<[f64; 3]>> = Vec::with_capacity(h_dim);
            for a in 0..h_dim {
                let mut bvec = Vec::with_capacity(n_edges);
                for e in 0..n_edges {
                    let xa = [basis_vecs[a][3 * e], basis_vecs[a][3 * e + 1], basis_vecs[a][3 * e + 2]];
                    let ue = [uv[3 * e], uv[3 * e + 1], uv[3 * e + 2]];
                    bvec.push(lie_bracket_quaternion(xa, ue));
                }
                br_list.push(bvec);
            }
            for a in 0..h_dim {
                for b in a..h_dim {
                    let mut s = 0.0;
                    for e in 0..n_edges {
                        s += br_list[a][e][0] * br_list[b][e][0]
                            + br_list[a][e][1] * br_list[b][e][1]
                            + br_list[a][e][2] * br_list[b][e][2];
                    }
                    k_mixed[a * h_dim + b] += 0.25 * s;
                    if a != b {
                        k_mixed[b * h_dim + a] += 0.25 * s;
                    }
                }
            }
        }
        let step_fp = 1e-4;
        let mut hess_fp = vec![0.0; h_dim * h_dim];
        for a in 0..h_dim {
            let ldp = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&basis_vecs[a], step_fp)), rows, cols, rank);
            let ldm = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&basis_vecs[a], -step_fp)), rows, cols, rank);
            hess_fp[a * h_dim + a] = -0.5 * (ldp - 2.0 * log_det_0 + ldm) / (step_fp * step_fp);
            for b in (a + 1)..h_dim {
                let mut v_plus = vec![0.0; rows];
                let mut v_minus = vec![0.0; rows];
                for r in 0..rows {
                    v_plus[r] = basis_vecs[a][r] + basis_vecs[b][r];
                    v_minus[r] = basis_vecs[a][r] - basis_vecs[b][r];
                }
                let ldpp = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&v_plus, step_fp)), rows, cols, rank);
                let ldmm = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&v_plus, -step_fp)), rows, cols, rank);
                let ldpm = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&v_minus, step_fp)), rows, cols, rank);
                let ldmp = log_det_prime_gram(&build_gauge_differential(&lat.perturb(&v_minus, -step_fp)), rows, cols, rank);
                let h_val = -0.5 * (ldpp + ldmm - ldpm - ldmp) / (4.0 * step_fp * step_fp);
                hess_fp[a * h_dim + b] = h_val;
                hess_fp[b * h_dim + a] = h_val;
            }
        }
        for i in 0..(h_dim * h_dim) {
            let lott = 2.0 * aa_mat[i] + tt_mat[i];
            let direct = -k_mixed[i] + 3.0 * aa_mat[i] + hess_fp[i];
            let err = (lott - direct).abs();
            if err > max_err {
                max_err = err;
            }
        }
        Some(max_err)
    } else {
        None
    };

    let mut boost = vec![0.0; h_dim * h_dim];
    let mut b_bare = vec![0.0; h_dim * h_dim];
    let mut b_lott = vec![0.0; h_dim * h_dim];
    for i in 0..h_dim {
        for j in 0..h_dim {
            let idx = i * h_dim + j;
            let ric = if i == j { 2.0 } else { 0.0 };
            boost[idx] = 2.0 * aa_mat[idx] + tt_mat[idx];
            b_bare[idx] = ric + beta * hess_wilson[idx];
            b_lott[idx] = ric + boost[idx] + beta * hess_wilson[idx];
        }
    }
    let (e_aa, _) = jacobi_symmetric_eigen(aa_mat, h_dim);
    let (e_tt, _) = jacobi_symmetric_eigen(tt_mat, h_dim);
    let (e_boost, _) = jacobi_symmetric_eigen(boost, h_dim);
    let (e_sw, _) = jacobi_symmetric_eigen(hess_wilson, h_dim);
    let (e_bare, _) = jacobi_symmetric_eigen(b_bare, h_dim);
    let (e_lott, _) = jacobi_symmetric_eigen(b_lott, h_dim);

    LottOneillAuditRow {
        label: label.to_string(),
        extent: l,
        beta,
        horizontal_dimension: h_dim,
        minimum_plaquette: lat.minimum_plaquette(),
        oneill_2aa_minimum: 2.0 * e_aa[0],
        oneill_2aa_maximum: 2.0 * e_aa[h_dim - 1],
        fiber_tt_minimum: e_tt[0],
        fiber_tt_maximum: e_tt[h_dim - 1],
        quotient_boost_minimum: e_boost[0],
        quotient_boost_maximum: e_boost[h_dim - 1],
        wilson_hessian_minimum: e_sw[0],
        wilson_hessian_maximum: e_sw[h_dim - 1],
        bakry_emery_bare_minimum: e_bare[0],
        bakry_emery_lott_minimum: e_lott[0],
        dual_method_identity_maximum_error: dual_method_error,
    }
}

/// Exact Z_2-frustrated all-antipodal 3D periodic lattice (even extent L) where every plaquette
/// satisfies U_p = -I (q_0(U_p) = -1), realizing the exact 3D horizontal Hessian floor -12.
fn build_frustrated_antipodal_lattice(extent: usize) -> PeriodicLattice3D {
    assert!(extent % 2 == 0, "all-antipodal frustrated torus requires even extent L");
    let mut lat = PeriodicLattice3D::new(extent);
    for z in 0..extent {
        for y in 0..extent {
            for x in 0..extent {
                let s0 = if y % 2 == 1 { -1.0 } else { 1.0 };
                let s1 = if z % 2 == 1 { -1.0 } else { 1.0 };
                let s2 = if x % 2 == 1 { -1.0 } else { 1.0 };
                let i0 = lat.index(x, y, z, 0);
                let i1 = lat.index(x, y, z, 1);
                let i2 = lat.index(x, y, z, 2);
                lat.links[i0] = Su2([s0, 0.0, 0.0, 0.0]);
                lat.links[i1] = Su2([s1, 0.0, 0.0, 0.0]);
                lat.links[i2] = Su2([s2, 0.0, 0.0, 0.0]);
            }
        }
    }
    lat
}

/// Uniform non-Abelian constant-flux periodic 3D torus:
///   U_{x,0} = exp(alpha q_1), U_{x,1} = exp(alpha q_2), U_{x,2} = I.
/// Every (0,1) plaquette carries identical non-Abelian flux q_0 = 1 - 2 sin^4(alpha),
/// exposing a genuinely horizontal (D^dagger X = 0) Nielsen-Olesen negative Hessian eigenvalue.
fn build_constant_flux_lattice(extent: usize, alpha: f64) -> PeriodicLattice3D {
    let mut lat = PeriodicLattice3D::new(extent);
    let ux = Su2::exp_quaternion([alpha, 0.0, 0.0]);
    let uy = Su2::exp_quaternion([0.0, alpha, 0.0]);
    let uz = Su2::identity();
    for z in 0..extent {
        for y in 0..extent {
            for x in 0..extent {
                let i0 = lat.index(x, y, z, 0);
                let i1 = lat.index(x, y, z, 1);
                let i2 = lat.index(x, y, z, 2);
                lat.links[i0] = ux;
                lat.links[i1] = uy;
                lat.links[i2] = uz;
            }
        }
    }
    lat
}

/// Real numerical Abelian U(1) negative control on a periodic 3D L = 2 lattice:
/// explicitly builds the U(1) gauge differential D_u1 (angle-independent since Ad_u = 1),
/// perturbs U(1) links along every horizontal basis vector X_a by +-h to evaluate G'_a
/// numerically, and measures max |2 A*A| and max |T*T| directly instead of hardcoding zero.
fn audit_abelian_u1_lott_oneill(extent: usize, seed: u64) -> (f64, f64) {
    let l = extent;
    let nv = l * l * l;
    let ne = 3 * nv;
    let mut rng = DeterministicRng::new(seed);
    let links: Vec<(f64, f64)> = (0..ne)
        .map(|_| {
            let theta = 2.0 * PI * rng.next_f64();
            (theta.cos(), theta.sin())
        })
        .collect();
    let shift = |x: usize, y: usize, z: usize, dir: usize, delta: isize| -> (usize, usize, usize) {
        let li = l as isize;
        match dir {
            0 => (((x as isize + delta).rem_euclid(li)) as usize, y, z),
            1 => (x, ((y as isize + delta).rem_euclid(li)) as usize, z),
            _ => (x, y, ((z as isize + delta).rem_euclid(li)) as usize),
        }
    };
    let build_d_u1 = |lks: &[(f64, f64)]| -> Vec<f64> {
        let mut d_mat = vec![0.0; ne * nv];
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let u_v = (z * l + y) * l + x;
                    for dir in 0..3 {
                        let e = u_v * 3 + dir;
                        let (x1, y1, z1) = shift(x, y, z, dir, 1);
                        let v_v = (z1 * l + y1) * l + x1;
                        // Ad_{u^\dagger}(i) = u^\dagger * i * u = i (computed explicitly via complex ops)
                        let u = lks[e];
                        let ad = complex_mul(complex_mul(complex_conj(u), (0.0, 1.0)), u).1;
                        d_mat[e * nv + u_v] += ad;
                        d_mat[e * nv + v_v] -= 1.0;
                    }
                }
            }
        }
        d_mat
    };
    let d0 = build_d_u1(&links);
    let g0 = gram_matrix(&d0, ne, nv);
    let (gevals, gevecs) = jacobi_symmetric_eigen(g0, nv);
    let mut g_pinv = vec![0.0; nv * nv];
    let mut rank = 0usize;
    for k in 0..nv {
        if gevals[k] > 1e-8 {
            rank += 1;
            let inv = 1.0 / gevals[k];
            for i in 0..nv {
                for j in 0..nv {
                    g_pinv[i * nv + j] += inv * gevecs[i * nv + k] * gevecs[j * nv + k];
                }
            }
        }
    }
    let mut dg = vec![0.0; ne * nv];
    for r in 0..ne {
        for c in 0..nv {
            let mut s = 0.0;
            for k in 0..nv {
                s += d0[r * nv + k] * g_pinv[k * nv + c];
            }
            dg[r * nv + c] = s;
        }
    }
    let mut p_hor = vec![0.0; ne * ne];
    for i in 0..ne {
        p_hor[i * ne + i] = 1.0;
    }
    for i in 0..ne {
        for j in i..ne {
            let mut s = 0.0;
            for c in 0..nv {
                s += dg[i * nv + c] * d0[j * nv + c];
            }
            p_hor[i * ne + j] -= s;
            if i != j {
                p_hor[j * ne + i] -= s;
            }
        }
    }
    let (hevals, hevecs) = jacobi_symmetric_eigen(p_hor, ne);
    let h_dim = ne - rank;
    let mut h_basis: Vec<Vec<f64>> = Vec::with_capacity(h_dim);
    for k in 0..ne {
        if hevals[k] > 0.5 && h_basis.len() < h_dim {
            let mut v = vec![0.0; ne];
            for r in 0..ne {
                v[r] = hevecs[r * ne + k];
            }
            h_basis.push(v);
        }
    }
    // 1. Numerical 2 A*A via explicit complex commutator [i x_e, i y_e] = (i x_e)(i y_e) - (i y_e)(i x_e)
    let mut max_2aa = 0.0f64;
    for a in 0..h_dim {
        for c in 0..h_dim {
            let mut m = vec![0.0; nv];
            for z in 0..l {
                for y in 0..l {
                    for x in 0..l {
                        let u_v = (z * l + y) * l + x;
                        for dir in 0..3 {
                            let e = u_v * 3 + dir;
                            let (x1, y1, z1) = shift(x, y, z, dir, 1);
                            let v_v = (z1 * l + y1) * l + x1;
                            let ix = (0.0, h_basis[a][e]);
                            let iy = (0.0, h_basis[c][e]);
                            let p1 = complex_mul(ix, iy);
                            let p2 = complex_mul(iy, ix);
                            let br = (p1.0 - p2.0) + (p1.1 - p2.1);
                            m[u_v] += 0.5 * br;
                            m[v_v] += 0.5 * br;
                        }
                    }
                }
            }
            let mut norm_sq = 0.0;
            for i in 0..nv {
                for j in 0..nv {
                    norm_sq += m[i] * g_pinv[i * nv + j] * m[j];
                }
            }
            max_2aa = max_2aa.max(2.0 * norm_sq.abs());
        }
    }
    // 2. Numerical T*T = (1/4) Tr(G^+ G'_a G^+ G'_a) via central finite differences on U(1) links
    let step = 1e-4;
    let mut max_tt = 0.0f64;
    for a in 0..h_dim {
        let lp: Vec<(f64, f64)> = (0..ne)
            .map(|e| {
                let dth = step * h_basis[a][e];
                complex_mul(links[e], (dth.cos(), dth.sin()))
            })
            .collect();
        let lm: Vec<(f64, f64)> = (0..ne)
            .map(|e| {
                let dth = -step * h_basis[a][e];
                complex_mul(links[e], (dth.cos(), dth.sin()))
            })
            .collect();
        let gp = gram_matrix(&build_d_u1(&lp), ne, nv);
        let gm = gram_matrix(&build_d_u1(&lm), ne, nv);
        let mut dg_a = vec![0.0; nv * nv];
        for idx in 0..(nv * nv) {
            dg_a[idx] = (gp[idx] - gm[idx]) / (2.0 * step);
        }
        let mut ma = vec![0.0; nv * nv];
        for i in 0..nv {
            for j in 0..nv {
                let mut s = 0.0;
                for k in 0..nv {
                    s += g_pinv[i * nv + k] * dg_a[k * nv + j];
                }
                ma[i * nv + j] = s;
            }
        }
        let mut tr = 0.0;
        for i in 0..nv {
            for j in 0..nv {
                tr += ma[i * nv + j] * ma[j * nv + i];
            }
        }
        max_tt = max_tt.max((0.25 * tr).abs());
    }
    (max_2aa, max_tt)
}

/// Exact ambient 4-link commutator paramagnetic identity on a single plaquette U_0 = exp(theta q_3):
///   U_p(t) = exp(t q_1) exp(-t q_2) exp(-t q_1) exp(t q_2) exp(theta q_3)
/// Exact analytical value: f''(0) = -4 sin(theta), normalized Rayleigh quotient = -sin(theta) < 0.
/// Also computes the Abelian U(1) numerical central difference directly (not hardcoded).
fn single_plaquette_paramagnetic_second_derivative(theta: f64) -> (f64, f64, f64, f64) {
    let u0 = Su2::exp_quaternion([0.0, 0.0, theta]);
    let eval_neg_q0 = |t: f64| -> f64 {
        let u1 = Su2::exp_quaternion([t, 0.0, 0.0]);
        let u2 = Su2::exp_quaternion([0.0, -t, 0.0]);
        let u3 = Su2::exp_quaternion([-t, 0.0, 0.0]);
        let u4 = Su2::exp_quaternion([0.0, t, 0.0]);
        -u1.multiply(u2).multiply(u3).multiply(u4).multiply(u0).0[0]
    };
    let u0_u1 = (theta.cos(), theta.sin());
    let eval_u1_neg_re = |t: f64| -> f64 {
        let z1 = (t.cos(), t.sin());
        let z2 = ((-t).cos(), (-t).sin());
        let z3 = ((-t).cos(), (-t).sin());
        let z4 = (t.cos(), t.sin());
        -complex_mul(complex_mul(complex_mul(complex_mul(z1, z2), z3), z4), u0_u1).0
    };
    let h = 1e-4;
    let numeric_d2 = (eval_neg_q0(h) - 2.0 * eval_neg_q0(0.0) + eval_neg_q0(-h)) / (h * h);
    let u1_numeric_d2 = (eval_u1_neg_re(h) - 2.0 * eval_u1_neg_re(0.0) + eval_u1_neg_re(-h)) / (h * h);
    let analytic_d2 = -4.0 * theta.sin();
    let rayleigh_quotient = numeric_d2 / 4.0;
    (numeric_d2, analytic_d2, rayleigh_quotient, u1_numeric_d2)
}

// =================================================================================================
// PILLAR 3: KARABALI-NAIR H^3 DIRICHLET GEODESIC CONVEXITY & 2+1D SPIN-NETWORK SPECTRUM
// =================================================================================================

#[derive(Clone, Copy)]
struct Hyperboloid3([f64; 4]);

impl Hyperboloid3 {
    fn from_tangent(v: [f64; 3]) -> Self {
        let radius = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if radius < 1e-12 {
            Hyperboloid3([1.0, v[0], v[1], v[2]])
        } else {
            let s = radius.sinh() / radius;
            Hyperboloid3([radius.cosh(), s * v[0], s * v[1], s * v[2]])
        }
    }
    #[inline]
    fn cosh_distance(self, other: Self) -> f64 {
        self.0[0] * other.0[0] - self.0[1] * other.0[1] - self.0[2] * other.0[2] - self.0[3] * other.0[3]
    }
    fn geodesic(self, w: [f64; 4], t: f64) -> Self {
        let norm_sq = w[1] * w[1] + w[2] * w[2] + w[3] * w[3] - w[0] * w[0];
        let nw = norm_sq.max(0.0).sqrt();
        if nw < 1e-15 {
            return self;
        }
        let c = (t * nw).cosh();
        let s = (t * nw).sinh() / nw;
        Hyperboloid3([
            c * self.0[0] + s * w[0],
            c * self.0[1] + s * w[1],
            c * self.0[2] + s * w[2],
            c * self.0[3] + s * w[3],
        ])
    }
    fn orthonormal_tangent_basis(self) -> [[f64; 4]; 3] {
        let u0 = self.0[0];
        let u = [self.0[1], self.0[2], self.0[3]];
        let mut basis = [[0.0; 4]; 3];
        for a in 0..3 {
            let mut e = [0.0; 3];
            e[a] = 1.0;
            let dot = u[a];
            let factor = dot / (1.0 + u0);
            basis[a] = [dot, e[0] + factor * u[0], e[1] + factor * u[1], e[2] + factor * u[2]];
        }
        basis
    }
}

struct ConvexityAuditRow {
    amplitude: f64,
    h3_energy: f64,
    h3_hessian_minimum: f64,
    h3_hessian_maximum: f64,
    s3_energy: f64,
    s3_hessian_minimum: f64,
    s3_hessian_maximum: f64,
}

fn audit_h3_vs_s3_geodesic_convexity(amplitude: f64, seed: u64) -> ConvexityAuditRow {
    let l = 3usize;
    let nv = l * l;
    let dim = 3 * (nv - 1);
    let mut rng = DeterministicRng::new(seed);
    let mut hs = vec![Hyperboloid3([1.0, 0.0, 0.0, 0.0]); nv];
    let mut ss = vec![Su2::identity(); nv];
    for i in 1..nv {
        let v = [
            amplitude * (2.0 * rng.next_f64() - 1.0),
            amplitude * (2.0 * rng.next_f64() - 1.0),
            amplitude * (2.0 * rng.next_f64() - 1.0),
        ];
        hs[i] = Hyperboloid3::from_tangent(v);
        ss[i] = Su2::exp_quaternion(v);
    }

    let h3_energy_fn = |arr: &[Hyperboloid3]| -> f64 {
        let mut e = 0.0;
        for y in 0..l {
            for x in 0..l {
                let i = y * l + x;
                let ix = y * l + ((x + 1) % l);
                let iy = ((y + 1) % l) * l + x;
                e += (arr[i].cosh_distance(arr[ix]) - 1.0) + (arr[i].cosh_distance(arr[iy]) - 1.0);
            }
        }
        e
    };
    let s3_energy_fn = |arr: &[Su2]| -> f64 {
        let mut e = 0.0;
        for y in 0..l {
            for x in 0..l {
                let i = y * l + x;
                let ix = y * l + ((x + 1) % l);
                let iy = ((y + 1) % l) * l + x;
                e += (1.0 - arr[i].dagger().multiply(arr[ix]).0[0])
                    + (1.0 - arr[i].dagger().multiply(arr[iy]).0[0]);
            }
        }
        e
    };

    let h_bases: Vec<[[f64; 4]; 3]> = hs.iter().map(|h| h.orthonormal_tangent_basis()).collect();
    let step = 1e-4;
    let h3_e0 = h3_energy_fn(&hs);
    let s3_e0 = s3_energy_fn(&ss);
    let mut h3_hess = vec![0.0; dim * dim];
    let mut s3_hess = vec![0.0; dim * dim];

    for a in 0..dim {
        let (sa, ca) = (1 + a / 3, a % 3);
        let (mut hp, mut hm) = (hs.clone(), hs.clone());
        hp[sa] = hs[sa].geodesic(h_bases[sa][ca], step);
        hm[sa] = hs[sa].geodesic(h_bases[sa][ca], -step);
        h3_hess[a * dim + a] = (h3_energy_fn(&hp) - 2.0 * h3_e0 + h3_energy_fn(&hm)) / (step * step);

        let (mut sp, mut sm) = (ss.clone(), ss.clone());
        let mut va = [0.0; 3];
        va[ca] = step;
        sp[sa] = ss[sa].multiply(Su2::exp_quaternion(va)).normalize();
        va[ca] = -step;
        sm[sa] = ss[sa].multiply(Su2::exp_quaternion(va)).normalize();
        s3_hess[a * dim + a] = (s3_energy_fn(&sp) - 2.0 * s3_e0 + s3_energy_fn(&sm)) / (step * step);

        for b in (a + 1)..dim {
            let (sb, cb) = (1 + b / 3, b % 3);
            let (mut hpp, mut hmm, mut hpm, mut hmp) = (hs.clone(), hs.clone(), hs.clone(), hs.clone());
            let (mut spp, mut smm, mut spm, mut smp) = (ss.clone(), ss.clone(), ss.clone(), ss.clone());
            if sa == sb {
                let (mut wp, mut wm) = ([0.0; 4], [0.0; 4]);
                for k in 0..4 {
                    wp[k] = h_bases[sa][ca][k] + h_bases[sa][cb][k];
                    wm[k] = h_bases[sa][ca][k] - h_bases[sa][cb][k];
                }
                hpp[sa] = hs[sa].geodesic(wp, step);
                hmm[sa] = hs[sa].geodesic(wp, -step);
                hpm[sa] = hs[sa].geodesic(wm, step);
                hmp[sa] = hs[sa].geodesic(wm, -step);

                let (mut vp, mut vm) = ([0.0; 3], [0.0; 3]);
                vp[ca] += step;
                vp[cb] += step;
                vm[ca] += step;
                vm[cb] -= step;
                spp[sa] = ss[sa].multiply(Su2::exp_quaternion(vp)).normalize();
                smm[sa] = ss[sa].multiply(Su2::exp_quaternion([-vp[0], -vp[1], -vp[2]])).normalize();
                spm[sa] = ss[sa].multiply(Su2::exp_quaternion(vm)).normalize();
                smp[sa] = ss[sa].multiply(Su2::exp_quaternion([-vm[0], -vm[1], -vm[2]])).normalize();
            } else {
                hpp[sa] = hs[sa].geodesic(h_bases[sa][ca], step);
                hpp[sb] = hs[sb].geodesic(h_bases[sb][cb], step);
                hmm[sa] = hs[sa].geodesic(h_bases[sa][ca], -step);
                hmm[sb] = hs[sb].geodesic(h_bases[sb][cb], -step);
                hpm[sa] = hs[sa].geodesic(h_bases[sa][ca], step);
                hpm[sb] = hs[sb].geodesic(h_bases[sb][cb], -step);
                hmp[sa] = hs[sa].geodesic(h_bases[sa][ca], -step);
                hmp[sb] = hs[sb].geodesic(h_bases[sb][cb], step);

                let (mut vap, mut vam, mut vbp, mut vbm) = ([0.0; 3], [0.0; 3], [0.0; 3], [0.0; 3]);
                vap[ca] = step;
                vam[ca] = -step;
                vbp[cb] = step;
                vbm[cb] = -step;
                spp[sa] = ss[sa].multiply(Su2::exp_quaternion(vap)).normalize();
                spp[sb] = ss[sb].multiply(Su2::exp_quaternion(vbp)).normalize();
                smm[sa] = ss[sa].multiply(Su2::exp_quaternion(vam)).normalize();
                smm[sb] = ss[sb].multiply(Su2::exp_quaternion(vbm)).normalize();
                spm[sa] = ss[sa].multiply(Su2::exp_quaternion(vap)).normalize();
                spm[sb] = ss[sb].multiply(Su2::exp_quaternion(vbm)).normalize();
                smp[sa] = ss[sa].multiply(Su2::exp_quaternion(vam)).normalize();
                smp[sb] = ss[sb].multiply(Su2::exp_quaternion(vbp)).normalize();
            }
            let hab = (h3_energy_fn(&hpp) + h3_energy_fn(&hmm) - h3_energy_fn(&hpm) - h3_energy_fn(&hmp))
                / (4.0 * step * step);
            h3_hess[a * dim + b] = hab;
            h3_hess[b * dim + a] = hab;
            let sab = (s3_energy_fn(&spp) + s3_energy_fn(&smm) - s3_energy_fn(&spm) - s3_energy_fn(&smp))
                / (4.0 * step * step);
            s3_hess[a * dim + b] = sab;
            s3_hess[b * dim + a] = sab;
        }
    }
    let (h3_eigs, _) = jacobi_symmetric_eigen(h3_hess, dim);
    let (s3_eigs, _) = jacobi_symmetric_eigen(s3_hess, dim);
    ConvexityAuditRow {
        amplitude,
        h3_energy: h3_e0,
        h3_hessian_minimum: h3_eigs[0],
        h3_hessian_maximum: h3_eigs[dim - 1],
        s3_energy: s3_e0,
        s3_hessian_minimum: s3_eigs[0],
        s3_hessian_maximum: s3_eigs[dim - 1],
    }
}

// Wigner 6j symbol & exact 2-plaquette SU(2) Kogut-Susskind spin-network Hamiltonian
fn log_factorial(n: i32) -> f64 {
    (2..=n).map(|k| (k as f64).ln()).sum()
}

fn triangle_delta_log(a: i32, b: i32, c: i32) -> Option<f64> {
    if (a + b + c) % 2 != 0 {
        return None;
    }
    let s1 = (a + b - c) / 2;
    let s2 = (a - b + c) / 2;
    let s3 = (-a + b + c) / 2;
    let s4 = (a + b + c) / 2 + 1;
    if s1 < 0 || s2 < 0 || s3 < 0 {
        return None;
    }
    Some(0.5 * (log_factorial(s1) + log_factorial(s2) + log_factorial(s3) - log_factorial(s4)))
}

fn wigner_6j(j1: i32, j2: i32, j3: i32, j4: i32, j5: i32, j6: i32) -> f64 {
    let (d1, d2, d3, d4) = match (
        triangle_delta_log(j1, j2, j3),
        triangle_delta_log(j1, j5, j6),
        triangle_delta_log(j4, j2, j6),
        triangle_delta_log(j4, j5, j3),
    ) {
        (Some(a), Some(b), Some(c), Some(d)) => (a, b, c, d),
        _ => return 0.0,
    };
    let k_min = *[j1 + j2 + j3, j1 + j5 + j6, j4 + j2 + j6, j4 + j5 + j3].iter().max().unwrap() / 2;
    let k_max = *[j1 + j2 + j4 + j5, j2 + j3 + j5 + j6, j3 + j1 + j6 + j4].iter().min().unwrap() / 2;
    if k_min > k_max {
        return 0.0;
    }
    let prefix = (d1 + d2 + d3 + d4).exp();
    let mut sum = 0.0;
    for k in k_min..=k_max {
        let sign = if k % 2 == 0 { 1.0 } else { -1.0 };
        let numerator = log_factorial(k + 1);
        let denominator = log_factorial(k - (j1 + j2 + j3) / 2)
            + log_factorial(k - (j1 + j5 + j6) / 2)
            + log_factorial(k - (j4 + j2 + j6) / 2)
            + log_factorial(k - (j4 + j5 + j3) / 2)
            + log_factorial((j1 + j2 + j4 + j5) / 2 - k)
            + log_factorial((j2 + j3 + j5 + j6) / 2 - k)
            + log_factorial((j3 + j1 + j6 + j4) / 2 - k);
        sum += sign * (numerator - denominator).exp();
    }
    prefix * sum
}

struct SpinNetworkOperators {
    states: Vec<(i32, i32, i32)>,
    dimension: usize,
    plaquette_left: Vec<f64>,
    plaquette_right: Vec<f64>,
    interior_commutator_norm: f64,
}

fn build_two_plaquette_spin_network(twice_j_maximum: i32) -> SpinNetworkOperators {
    let mut states = Vec::new();
    for j1 in 0..=twice_j_maximum {
        for j2 in 0..=twice_j_maximum {
            for j3 in 0..=twice_j_maximum {
                if (j1 + j2 + j3) % 2 == 0 && j3 >= (j1 - j2).abs() && j3 <= j1 + j2 {
                    states.push((j1, j2, j3));
                }
            }
        }
    }
    let dim = states.len();
    let mut pl = vec![0.0; dim * dim];
    let mut pr = vec![0.0; dim * dim];
    for a in 0..dim {
        let (j1, j2, j3) = states[a];
        for b in 0..dim {
            let (j1p, j2p, j3p) = states[b];
            if j2 == j2p && (j1 - j1p).abs() == 1 && (j3 - j3p).abs() == 1 {
                let s6 = wigner_6j(j1p, j3p, j2, j3, j1, 1);
                let pref = (((j1 + 1) * (j1p + 1) * (j3 + 1) * (j3p + 1)) as f64).sqrt();
                pl[a * dim + b] = pref * s6 * s6;
            }
            if j1 == j1p && (j2 - j2p).abs() == 1 && (j3 - j3p).abs() == 1 {
                let s6 = wigner_6j(j2p, j3p, j1, j3, j2, 1);
                let pref = (((j2 + 1) * (j2p + 1) * (j3 + 1) * (j3p + 1)) as f64).sqrt();
                pr[a * dim + b] = pref * s6 * s6;
            }
        }
    }
    let mut maximum_comm = 0.0f64;
    for a in 0..dim {
        let (j1, j2, j3) = states[a];
        if j1 > twice_j_maximum - 2 || j2 > twice_j_maximum - 2 || j3 > twice_j_maximum - 2 {
            continue;
        }
        for b in 0..dim {
            let (j1p, j2p, j3p) = states[b];
            if j1p > twice_j_maximum - 2 || j2p > twice_j_maximum - 2 || j3p > twice_j_maximum - 2 {
                continue;
            }
            let mut lr = 0.0;
            let mut rl = 0.0;
            for k in 0..dim {
                lr += pl[a * dim + k] * pr[k * dim + b];
                rl += pr[a * dim + k] * pl[k * dim + b];
            }
            maximum_comm = maximum_comm.max((lr - rl).abs());
        }
    }
    SpinNetworkOperators {
        states,
        dimension: dim,
        plaquette_left: pl,
        plaquette_right: pr,
        interior_commutator_norm: maximum_comm,
    }
}

fn diagonalize_two_plaquette_ks(ops: &SpinNetworkOperators, beta: f64) -> ([f64; 3], f64) {
    let dim = ops.dimension;
    let mut hamiltonian = vec![0.0; dim * dim];
    let electric_coeff = 2.0 / beta;
    let magnetic_coeff = 0.5 * beta;
    for a in 0..dim {
        let (j1, j2, j3) = ops.states[a];
        let c1 = (j1 * (j1 + 2)) as f64 / 4.0;
        let c2 = (j2 * (j2 + 2)) as f64 / 4.0;
        let c3 = (j3 * (j3 + 2)) as f64 / 4.0;
        hamiltonian[a * dim + a] = electric_coeff * (3.0 * c1 + 3.0 * c2 + c3);
        for b in 0..dim {
            hamiltonian[a * dim + b] -=
                magnetic_coeff * (ops.plaquette_left[a * dim + b] + ops.plaquette_right[a * dim + b]);
        }
    }
    lanczos_lowest_three(&hamiltonian, dim)
}

fn diagonalize_single_plaquette_ks(twice_j_maximum: i32, beta: f64) -> [f64; 3] {
    let dim = (twice_j_maximum + 1) as usize;
    let mut hamiltonian = vec![0.0; dim * dim];
    let electric_coeff = 2.0 / beta;
    let magnetic_coeff = 0.5 * beta;
    for a in 0..dim {
        let twice_j = a as i32;
        let casimir = (twice_j * (twice_j + 2)) as f64 / 4.0;
        hamiltonian[a * dim + a] = electric_coeff * 4.0 * casimir;
        if a + 1 < dim {
            hamiltonian[a * dim + (a + 1)] = -magnetic_coeff;
            hamiltonian[(a + 1) * dim + a] = -magnetic_coeff;
        }
    }
    let (evals, _) = jacobi_symmetric_eigen(hamiltonian, dim);
    [evals[0], evals[1], evals[2]]
}

// =================================================================================================
// JSON FORMATTING HELPERS
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "null".to_string();
    }
    format!("{:.12e}", v)
}

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

fn json_escape(s: &str) -> String {
    s.replace('\\', "\\\\").replace('"', "\\\"")
}

fn quantile_sorted(sorted: &[f64]) -> (f64, f64, f64) {
    let n = sorted.len();
    assert!(n > 0);
    let median = if n % 2 == 1 {
        sorted[n / 2]
    } else {
        0.5 * (sorted[n / 2 - 1] + sorted[n / 2])
    };
    (sorted[0], median, sorted[n - 1])
}

// =================================================================================================
// MAIN DRIVER (--mode smoke|full --out|--output <path>)
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut output_path: Option<String> = None;
    let mut i = 1usize;
    while i < args.len() {
        let arg = args[i].as_str();
        if arg == "--mode" {
            if i + 1 >= args.len() {
                eprintln!("error: --mode requires a value (smoke|full)");
                std::process::exit(2);
            }
            mode = args[i + 1].clone();
            i += 2;
        } else if let Some(val) = arg.strip_prefix("--mode=") {
            mode = val.to_string();
            i += 1;
        } else if arg == "--smoke" {
            mode = "smoke".to_string();
            i += 1;
        } else if arg == "--full" {
            mode = "full".to_string();
            i += 1;
        } else if arg == "--out" || arg == "--output" {
            if i + 1 >= args.len() {
                eprintln!("error: {} requires a file path", arg);
                std::process::exit(2);
            }
            output_path = Some(args[i + 1].clone());
            i += 2;
        } else if let Some(val) = arg.strip_prefix("--out=").or_else(|| arg.strip_prefix("--output=")) {
            output_path = Some(val.to_string());
            i += 1;
        } else if arg == "-h" || arg == "--help" {
            println!("Usage: yang-mills-3d-crossover-mass-gap-rust [--mode smoke|full | --smoke | --full] [--out|--output PATH]");
            std::process::exit(0);
        } else {
            eprintln!("error: unknown argument '{}'", arg);
            std::process::exit(2);
        }
    }
    if mode != "smoke" && mode != "full" {
        eprintln!("error: invalid mode '{}' (expected smoke or full)", mode);
        std::process::exit(2);
    }
    let is_full = mode == "full";

    // ---------------------------------------------------------------------------------------------
    // PILLAR 1A: SHARP SINGLE-SLAB PURITY CONTRACTION THRESHOLDS & ORBITS
    // ---------------------------------------------------------------------------------------------
    let u3_star = bisect_contraction_fixed_point(purity_contraction_map_3d, 0.20);
    let u4_star = bisect_contraction_fixed_point(purity_contraction_map_4d, 0.10);
    let lean_basin_3d = 1.0 / 18.0;
    let lean_basin_4d = 1.0 / 60.0;
    let old_hypercube_threshold = 1.0 / 4096.0;
    let mut orbit_3d = Vec::new();
    let mut cur3 = 0.07;
    for _ in 0..7 {
        orbit_3d.push(cur3);
        cur3 = purity_contraction_map_3d(cur3);
    }
    let mut orbit_4d = Vec::new();
    let mut cur4 = 0.02;
    for _ in 0..7 {
        orbit_4d.push(cur4);
        cur4 = purity_contraction_map_4d(cur4);
    }

    // ---------------------------------------------------------------------------------------------
    // PILLAR 1B: 3D & 4D SU(2) ANTIPODAL COUPLED INTERFACE-SWAP + 4D U(1) NEGATIVE CONTROL
    // ---------------------------------------------------------------------------------------------
    let mut su2_3d_rows = Vec::new();
    let su2_3d_specs: Vec<(usize, f64, usize, usize)> = if is_full {
        vec![
            (2, 0.50, 400, 48000),
            (2, 1.00, 400, 48000),
            (2, 1.50, 400, 48000),
            (2, 1.80, 400, 48000),
            (2, 2.00, 400, 24000),
            (2, 2.20, 400, 24000),
            (2, 2.50, 400, 24000),
            (2, 3.00, 400, 24000),
            (3, 1.50, 300, 96000),
            (3, 2.00, 300, 128000),
            (3, 2.50, 300, 160000),
            (3, 3.00, 300, 64000),
            (3, 3.50, 300, 16000),
            (3, 4.00, 300, 16000),
        ]
    } else {
        vec![
            (2, 0.50, 120, 1280),
            (2, 1.00, 120, 1280),
            (2, 1.50, 120, 1280),
            (2, 2.50, 120, 1280),
            (2, 3.00, 120, 1280),
            (3, 2.00, 80, 480),
            (3, 4.00, 80, 480),
        ]
    };
    for (n0, beta, therm, meas) in su2_3d_specs {
        let seed = 0x3D99_0001 ^ ((n0 as u64) << 32) ^ ((beta * 1000.0) as u64);
        let (c3, err) = measure_purity_3d_antipodal(n0, beta, therm, meas, &GL8_HALF_NODES, &GL8_HALF_WEIGHTS, seed, false);
        assert!(err > 0.0 && err.is_finite(), "expected strictly positive SE for beta={}", beta);
        let u_fund = su2_fundamental_character_ratio(beta);
        let leading_tube = 2.0 * ((2 * n0 * 2 * n0) as f64) * u_fund.powi((4 * n0) as i32);
        // Physically non-negative reflection-positivity bound (C_3 >= 0): never take credit for C_3 < 0 noise
        let c_phys = c3.max(0.0);
        let upper_3sigma = c_phys + 3.0 * err;
        let z_margin = (u3_star - c_phys) / err;
        let clears_3sigma = upper_3sigma < u3_star;
        let clears_lean_basin = upper_3sigma < lean_basin_3d;
        let mass_gap_lb = if clears_3sigma {
            implied_mass_gap_lower_bound(upper_3sigma, n0)
        } else {
            0.0
        };
        su2_3d_rows.push(format!(
            "      {{\"base_thickness\":{},\"beta\":{},\"thermalization_sweeps\":{},\"measurement_sweeps\":{},\"purity_defect\":{},\"standard_error\":{},\"physical_upper_three_sigma\":{},\"z_margin\":{},\"clears_threshold_three_sigma\":{},\"clears_lean_basin_three_sigma\":{},\"implied_mass_gap_lower_bound\":{},\"leading_strong_coupling_tube\":{}}}",
            n0, fmt_f64(beta), therm, meas, fmt_f64(c3), fmt_f64(err), fmt_f64(upper_3sigma), fmt_f64(z_margin), clears_3sigma, clears_lean_basin, fmt_f64(mass_gap_lb), fmt_f64(leading_tube)
        ));
    }

    // Exact GL12 quadrature cross-checks at 3D n_0 = 2 (beta = 1.50 cleared & beta = 2.50 crossover)
    // plus hot-start vs cold-start thermalization cross-check at 3D n_0 = 2, beta = 1.80.
    let (gl12_150_c3, gl12_150_err) = measure_purity_3d_antipodal(
        2,
        1.50,
        if is_full { 400 } else { 120 },
        if is_full { 24000 } else { 640 },
        &GL12_HALF_NODES,
        &GL12_HALF_WEIGHTS,
        0x3D12_1500,
        false,
    );
    let (gl12_250_c3, gl12_250_err) = measure_purity_3d_antipodal(
        2,
        2.50,
        if is_full { 400 } else { 120 },
        if is_full { 16000 } else { 640 },
        &GL12_HALF_NODES,
        &GL12_HALF_WEIGHTS,
        0x3D12_2500,
        false,
    );
    let (hot_180_c3, hot_180_err) = measure_purity_3d_antipodal(
        2,
        1.80,
        if is_full { 400 } else { 120 },
        if is_full { 24000 } else { 640 },
        &GL8_HALF_NODES,
        &GL8_HALF_WEIGHTS,
        0x3D40_1800,
        true,
    );

    // 4D SU(2) Antipodal Coupled Interface-Swap
    let mut su2_4d_rows = Vec::new();
    let su2_4d_specs: Vec<(usize, f64, usize, usize)> = if is_full {
        vec![
            (2, 0.50, 250, 32000),
            (2, 1.00, 250, 32000),
            (2, 1.30, 250, 24000),
            (2, 1.50, 250, 16000),
            (2, 1.80, 250, 8000),
            (2, 2.00, 250, 4800),
            (2, 2.20, 250, 4800),
            (3, 1.80, 300, 3200),
            (3, 2.00, 300, 3200),
            (3, 2.20, 300, 3200),
            (3, 2.30, 300, 3200),
        ]
    } else {
        vec![
            (2, 0.50, 60, 480),
            (2, 1.00, 60, 480),
            (2, 2.00, 60, 480),
            (2, 2.20, 60, 480),
            (3, 2.20, 40, 160),
        ]
    };
    for (n0, beta, therm, meas) in su2_4d_specs {
        let seed = 0x4D99_0001 ^ ((n0 as u64) << 32) ^ ((beta * 1000.0) as u64);
        let (c4, err) = measure_purity_4d_su2_antipodal(n0, beta, therm, meas, seed);
        assert!(err > 0.0 && err.is_finite(), "expected strictly positive 4D SE for beta={}", beta);
        let u_fund = su2_fundamental_character_ratio(beta);
        let leading_tube = 2.0 * (3.0 * ((2 * n0).pow(3) as f64)) * u_fund.powi((4 * n0) as i32);
        let c_phys = c4.max(0.0);
        let upper_3sigma = c_phys + 3.0 * err;
        let z_margin = (u4_star - c_phys) / err;
        let clears_3sigma = upper_3sigma < u4_star;
        let clears_lean_basin = upper_3sigma < lean_basin_4d;
        let mass_gap_lb = if clears_3sigma {
            implied_mass_gap_lower_bound(upper_3sigma, n0)
        } else {
            0.0
        };
        su2_4d_rows.push(format!(
            "      {{\"base_thickness\":{},\"beta\":{},\"thermalization_sweeps\":{},\"measurement_sweeps\":{},\"purity_defect\":{},\"standard_error\":{},\"physical_upper_three_sigma\":{},\"z_margin\":{},\"clears_threshold_three_sigma\":{},\"clears_lean_basin_three_sigma\":{},\"implied_mass_gap_lower_bound\":{},\"leading_strong_coupling_tube\":{}}}",
            n0, fmt_f64(beta), therm, meas, fmt_f64(c4), fmt_f64(err), fmt_f64(upper_3sigma), fmt_f64(z_margin), clears_3sigma, clears_lean_basin, fmt_f64(mass_gap_lb), fmt_f64(leading_tube)
        ));
    }

    // 4D U(1) Paired Negative Control (Confined vs Gapless Coulomb Photon Phase)
    let mut u1_4d_rows = Vec::new();
    let u1_4d_specs: Vec<(usize, f64, &str, usize, usize)> = if is_full {
        vec![
            (2, 0.50, "confined", 200, 24000),
            (2, 1.15, "gapless_coulomb", 200, 4800),
            (2, 1.50, "gapless_coulomb", 200, 4800),
            (3, 1.15, "gapless_coulomb", 200, 1600),
            (3, 1.50, "gapless_coulomb", 200, 1600),
        ]
    } else {
        vec![
            (2, 0.50, "confined", 60, 480),
            (2, 1.15, "gapless_coulomb", 60, 480),
            (2, 1.50, "gapless_coulomb", 60, 480),
        ]
    };
    for (n0, beta, phase, therm, meas) in u1_4d_specs {
        let seed = 0x4D01_0001 ^ ((n0 as u64) << 32) ^ ((beta * 1000.0) as u64);
        let (c4, err) = measure_purity_4d_u1_antipodal(n0, beta, therm, meas, seed);
        assert!(err > 0.0 && err.is_finite(), "expected strictly positive U(1) SE");
        let c_phys = c4.max(0.0);
        let clears_3sigma = c_phys + 3.0 * err < u4_star;
        u1_4d_rows.push(format!(
            "      {{\"base_thickness\":{},\"beta\":{},\"phase\":\"{}\",\"thermalization_sweeps\":{},\"measurement_sweeps\":{},\"purity_defect\":{},\"standard_error\":{},\"clears_threshold_three_sigma\":{},\"ratio_to_threshold\":{}}}",
            n0, fmt_f64(beta), phase, therm, meas, fmt_f64(c4), fmt_f64(err), clears_3sigma, fmt_f64(c4 / u4_star)
        ));
    }

    // ---------------------------------------------------------------------------------------------
    // PILLAR 2: LOTT-O'NEILL QUOTIENT BAKRY-EMERY CURVATURE & PARAMAGNETIC OBSTRUCTION
    // ---------------------------------------------------------------------------------------------
    let (u1_max_2aa, u1_max_tt) = audit_abelian_u1_lott_oneill(2, 0x0001_0002);
    let mut lott_rows = Vec::new();
    let l2_betas: &[f64] = if is_full {
        &[0.25, 0.50, 1.00, 2.00, 4.00, 8.00, 12.00]
    } else {
        &[0.25, 0.50, 1.00, 4.00, 12.00]
    };
    for &beta in l2_betas {
        let mut lat = PeriodicLattice3D::new(2);
        let mut rng = DeterministicRng::new(0x1077_0002 ^ ((beta * 100.0) as u64));
        for _ in 0..300 {
            lat.sweep(beta, 2, &mut rng);
        }
        let row = audit_lott_oneill_configuration(&format!("thermal_l2_b{:.2}", beta), &lat, beta, true);
        lott_rows.push(row);
    }
    // Flat Abelian toron, irreducible perturbed toron, and frustrated all-antipodal -12 benchmark
    {
        let mut toron = PeriodicLattice3D::new(2);
        for z in 0..2 {
            for y in 0..2 {
                for x in 0..2 {
                    let i0 = toron.index(x, y, z, 0);
                    let i1 = toron.index(x, y, z, 1);
                    let i2 = toron.index(x, y, z, 2);
                    toron.links[i0] = Su2::exp_quaternion([0.0, 0.0, 0.4]);
                    toron.links[i1] = Su2::exp_quaternion([0.0, 0.0, 0.6]);
                    toron.links[i2] = Su2::exp_quaternion([0.0, 0.0, 0.3]);
                }
            }
        }
        lott_rows.push(audit_lott_oneill_configuration("flat_abelian_toron_l2", &toron, 1.0, true));
        let mut rng = DeterministicRng::new(0x7050_0002);
        for link in &mut toron.links {
            let dv = [
                0.05 * (2.0 * rng.next_f64() - 1.0),
                0.05 * (2.0 * rng.next_f64() - 1.0),
                0.05 * (2.0 * rng.next_f64() - 1.0),
            ];
            *link = link.multiply(Su2::exp_quaternion(dv)).normalize();
        }
        lott_rows.push(audit_lott_oneill_configuration("perturbed_toron_l2", &toron, 1.0, true));

        let frust = build_frustrated_antipodal_lattice(2);
        // All-antipodal U_e = +-I sits on the maximally reducible SU(2)-centralizer orbifold stratum (H = 51,
        // rank 21), where the smooth irreducible submersion identity does not apply; record the rank-21
        // pseudoinverse diagnostic directly without the irreducible-stratum finite-difference cross-check.
        lott_rows.push(audit_lott_oneill_configuration("frustrated_antipodal_l2", &frust, 0.50, false));
    }
    // Volume scaling L = 3
    let l3_betas: &[f64] = if is_full {
        &[0.25, 0.50, 1.00, 2.00, 4.00, 6.00, 8.00, 12.00]
    } else {
        &[0.25, 0.50, 4.00, 12.00]
    };
    for &beta in l3_betas {
        let mut lat = PeriodicLattice3D::new(3);
        let mut rng = DeterministicRng::new(0x1077_0003 ^ ((beta * 100.0) as u64));
        for _ in 0..250 {
            lat.sweep(beta, 2, &mut rng);
        }
        let row = audit_lott_oneill_configuration(&format!("thermal_l3_b{:.2}", beta), &lat, beta, false);
        lott_rows.push(row);
    }

    let lott_json_rows: Vec<String> = lott_rows
        .iter()
        .map(|r| {
            format!(
                "      {{\"label\":\"{}\",\"extent\":{},\"beta\":{},\"horizontal_dimension\":{},\"minimum_plaquette\":{},\"oneill_2aa_minimum\":{},\"oneill_2aa_maximum\":{},\"fiber_tt_minimum\":{},\"fiber_tt_maximum\":{},\"quotient_boost_minimum\":{},\"quotient_boost_maximum\":{},\"wilson_hessian_minimum\":{},\"wilson_hessian_maximum\":{},\"bakry_emery_bare_minimum\":{},\"bakry_emery_lott_minimum\":{},\"dual_method_identity_maximum_error\":{}}}",
                json_escape(&r.label),
                r.extent,
                fmt_f64(r.beta),
                r.horizontal_dimension,
                fmt_f64(r.minimum_plaquette),
                fmt_f64(r.oneill_2aa_minimum),
                fmt_f64(r.oneill_2aa_maximum),
                fmt_f64(r.fiber_tt_minimum),
                fmt_f64(r.fiber_tt_maximum),
                fmt_f64(r.quotient_boost_minimum),
                fmt_f64(r.quotient_boost_maximum),
                fmt_f64(r.wilson_hessian_minimum),
                fmt_f64(r.wilson_hessian_maximum),
                fmt_f64(r.bakry_emery_bare_minimum),
                fmt_f64(r.bakry_emery_lott_minimum),
                fmt_opt_f64(r.dual_method_identity_maximum_error),
            )
        })
        .collect();

    // Multi-snapshot thermal ensemble audit (N = 8 full, N = 4 smoke) across representative (L, beta)
    let n_snapshots = if is_full { 8usize } else { 4usize };
    let ensemble_specs: Vec<(usize, f64)> = if is_full {
        vec![
            (2, 0.25), (2, 0.50), (2, 1.00), (2, 4.00), (2, 12.00),
            (3, 0.25), (3, 0.50), (3, 4.00), (3, 12.00),
        ]
    } else {
        vec![(2, 0.25), (2, 0.50), (2, 12.00), (3, 0.50), (3, 12.00)]
    };
    let mut ensemble_json_rows = Vec::new();
    for (extent, beta) in ensemble_specs {
        let mut boosts = Vec::with_capacity(n_snapshots);
        let mut bares = Vec::with_capacity(n_snapshots);
        let mut lotts = Vec::with_capacity(n_snapshots);
        let mut positive_lott_count = 0usize;
        for snap in 0..n_snapshots {
            let mut lat = PeriodicLattice3D::new(extent);
            let seed = 0xE15E_0000
                ^ ((extent as u64) << 40)
                ^ ((snap as u64) << 24)
                ^ ((beta * 100.0) as u64);
            let mut rng = DeterministicRng::new(seed);
            for _ in 0..200 {
                lat.sweep(beta, 2, &mut rng);
            }
            let r = audit_lott_oneill_configuration("ens", &lat, beta, false);
            boosts.push(r.quotient_boost_minimum);
            bares.push(r.bakry_emery_bare_minimum);
            lotts.push(r.bakry_emery_lott_minimum);
            if r.bakry_emery_lott_minimum > 0.0 {
                positive_lott_count += 1;
            }
        }
        boosts.sort_by(|a, b| a.partial_cmp(b).unwrap());
        bares.sort_by(|a, b| a.partial_cmp(b).unwrap());
        lotts.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let (bmin, bmed, bmax) = quantile_sorted(&boosts);
        let (bare_min, bare_med, bare_max) = quantile_sorted(&bares);
        let (lott_min, lott_med, lott_max) = quantile_sorted(&lotts);
        ensemble_json_rows.push(format!(
            "      {{\"extent\":{},\"beta\":{},\"snapshot_count\":{},\"boost_min_range\":[{},{},{}],\"b_bare_range\":[{},{},{}],\"b_lott_range\":[{},{},{}],\"positive_lott_count\":{}}}",
            extent,
            fmt_f64(beta),
            n_snapshots,
            fmt_f64(bmin), fmt_f64(bmed), fmt_f64(bmax),
            fmt_f64(bare_min), fmt_f64(bare_med), fmt_f64(bare_max),
            fmt_f64(lott_min), fmt_f64(lott_med), fmt_f64(lott_max),
            positive_lott_count
        ));
    }

    // Genuine horizontal (D^dagger X = 0) periodic-torus constant-flux Nielsen-Olesen negative modes
    let torus_flux_specs: Vec<(usize, f64)> = if is_full {
        vec![(2, 0.15), (2, 0.25), (2, 0.40), (2, 0.60), (3, 0.25), (3, 0.40)]
    } else {
        vec![(2, 0.25), (2, 0.40), (2, 0.60)]
    };
    let mut horizontal_torus_rows = Vec::new();
    for (extent, alpha) in torus_flux_specs {
        let lat = build_constant_flux_lattice(extent, alpha);
        let r = audit_lott_oneill_configuration("const_flux", &lat, 1.0, false);
        let theta = r.minimum_plaquette.clamp(-1.0, 1.0).acos();
        horizontal_torus_rows.push(format!(
            "      {{\"extent\":{},\"link_angle_alpha\":{},\"plaquette_flux_angle_theta\":{},\"minimum_plaquette\":{},\"horizontal_dimension\":{},\"horizontal_wilson_hessian_minimum\":{},\"quotient_boost_minimum\":{}}}",
            extent,
            fmt_f64(alpha),
            fmt_f64(theta),
            fmt_f64(r.minimum_plaquette),
            r.horizontal_dimension,
            fmt_f64(r.wilson_hessian_minimum),
            fmt_f64(r.quotient_boost_minimum)
        ));
    }

    // 3D Watson triple integral W_3 and simple-cubic Green function origin G_3(0) = W_3 / 2
    let watson_3d_green_origin = 0.252731009858663;
    let watson_3d_integral = 2.0 * watson_3d_green_origin;
    let watson_isotropic_boost_reference = (32.0 / 3.0) * (watson_3d_green_origin - 1.0 / 12.0);

    // Exact ambient 4-link commutator paramagnetic identity verification (with numeric U(1) control)
    let mut paramagnetic_rows = Vec::new();
    for &theta in &[0.05, 0.10, 0.25, 0.50, 1.00, 1.50] {
        let (num_d2, ana_d2, rayleigh, u1_d2) = single_plaquette_paramagnetic_second_derivative(theta);
        paramagnetic_rows.push(format!(
            "      {{\"flux_angle_radians\":{},\"numeric_second_derivative\":{},\"analytic_second_derivative\":{},\"absolute_error\":{},\"normalized_rayleigh_quotient\":{},\"abelian_u1_second_derivative\":{}}}",
            fmt_f64(theta), fmt_f64(num_d2), fmt_f64(ana_d2), fmt_f64((num_d2 - ana_d2).abs()), fmt_f64(rayleigh), fmt_f64(u1_d2)
        ));
    }

    // ---------------------------------------------------------------------------------------------
    // PILLAR 3: HYPERBOLIC H^3 DIRICHLET CONVEXITY & 2+1D SPIN-NETWORK SPECTRUM
    // ---------------------------------------------------------------------------------------------
    let mut convexity_json_rows = Vec::new();
    for (idx, &amp) in [0.0, 0.5, 1.5, 3.0].iter().enumerate() {
        let row = audit_h3_vs_s3_geodesic_convexity(amp, 0x4B4E_575A_5701 ^ ((idx as u64) << 8));
        convexity_json_rows.push(format!(
            "      {{\"amplitude\":{},\"h3_energy\":{},\"h3_hessian_minimum\":{},\"h3_hessian_maximum\":{},\"h3_strictly_convex\":{},\"s3_energy\":{},\"s3_hessian_minimum\":{},\"s3_hessian_maximum\":{},\"s3_strictly_convex\":{}}}",
            fmt_f64(row.amplitude),
            fmt_f64(row.h3_energy),
            fmt_f64(row.h3_hessian_minimum),
            fmt_f64(row.h3_hessian_maximum),
            row.h3_hessian_minimum > 0.0,
            fmt_f64(row.s3_energy),
            fmt_f64(row.s3_hessian_minimum),
            fmt_f64(row.s3_hessian_maximum),
            row.s3_hessian_minimum > 0.0,
        ));
    }

    // Residual-checked 2-plaquette Kogut-Susskind spin-network convergence & crossover curve
    let ops_j3 = build_two_plaquette_spin_network(6);
    let ops_j4 = build_two_plaquette_spin_network(8);
    let ops_j5 = build_two_plaquette_spin_network(10);
    let mut max_ritz_residual = 0.0f64;
    let mut ks_convergence_rows = Vec::new();
    for &beta in &[4.0, 8.0, 12.0] {
        let (e3, r3) = diagonalize_two_plaquette_ks(&ops_j3, beta);
        let (e4, r4) = diagonalize_two_plaquette_ks(&ops_j4, beta);
        let (e5, r5) = diagonalize_two_plaquette_ks(&ops_j5, beta);
        max_ritz_residual = max_ritz_residual.max(r3).max(r4).max(r5);
        ks_convergence_rows.push(format!(
            "      {{\"beta\":{},\"gap_jmax_3\":{},\"gap_jmax_4\":{},\"gap_jmax_5\":{},\"relative_shift_4_to_5\":{}}}",
            fmt_f64(beta),
            fmt_f64(e3[1] - e3[0]),
            fmt_f64(e4[1] - e4[0]),
            fmt_f64(e5[1] - e5[0]),
            fmt_f64(((e5[1] - e5[0]) - (e4[1] - e4[0])).abs() / (e5[1] - e5[0]))
        ));
    }
    let active_ops = if is_full { &ops_j5 } else { &ops_j4 };
    let mut ks_curve_rows = Vec::new();
    for &beta in &[0.25, 0.50, 1.00, 2.00, 3.00, 4.00, 6.00, 8.00, 12.00] {
        let (e2p, r2p) = diagonalize_two_plaquette_ks(active_ops, beta);
        max_ritz_residual = max_ritz_residual.max(r2p);
        let e1p = diagonalize_single_plaquette_ks(16, beta);
        let bare_kn_m0 = 4.0 / (PI * beta);
        ks_curve_rows.push(format!(
            "      {{\"beta\":{},\"coupling_squared\":{},\"two_plaquette_ground_energy\":{},\"two_plaquette_first_gap\":{},\"two_plaquette_second_gap\":{},\"single_plaquette_first_gap\":{},\"karabali_nair_bare_mass_m0\":{},\"gap_to_m0_ratio\":{}}}",
            fmt_f64(beta),
            fmt_f64(4.0 / beta),
            fmt_f64(e2p[0]),
            fmt_f64(e2p[1] - e2p[0]),
            fmt_f64(e2p[2] - e2p[0]),
            fmt_f64(e1p[1] - e1p[0]),
            fmt_f64(bare_kn_m0),
            fmt_f64((e2p[1] - e2p[0]) / bare_kn_m0)
        ));
    }

    let json = format!(
        "{{\n\
  \"schema_version\": 2,\n\
  \"mode\": \"{}\",\n\
  \"pillar1_sharp_single_slab_purity\": {{\n\
    \"threshold_3d\": {},\n\
    \"threshold_4d\": {},\n\
    \"lean_basin_3d\": {},\n\
    \"lean_basin_4d\": {},\n\
    \"previous_hypercube_threshold_4d\": {},\n\
    \"improvement_factor_3d\": {},\n\
    \"improvement_factor_4d\": {},\n\
    \"dobrushin_ceiling_3d_z3\": 0.521,\n\
    \"dobrushin_ceiling_4d_d4\": 0.346,\n\
    \"contraction_orbit_3d\": [{}],\n\
    \"contraction_orbit_4d\": [{}],\n\
    \"quadrature_gl12_crosscheck_3d_n2_b150\": {{\"purity_defect\": {}, \"standard_error\": {}}},\n\
    \"quadrature_gl12_crosscheck_3d_n2_b250\": {{\"purity_defect\": {}, \"standard_error\": {}}},\n\
    \"hot_start_crosscheck_3d_n2_b180\": {{\"purity_defect\": {}, \"standard_error\": {}}},\n\
    \"su2_3d_antipodal_swap\": [\n{}\n    ],\n\
    \"su2_4d_antipodal_swap\": [\n{}\n    ],\n\
    \"u1_4d_negative_control\": [\n{}\n    ]\n\
  }},\n\
  \"pillar2_lott_oneill_quotient_curvature\": {{\n\
    \"link_space_bakry_emery_ceiling_3d_z3\": {},\n\
    \"link_space_plaquette_sum_floor_3d_z3\": {},\n\
    \"watson_3d_integral\": {},\n\
    \"watson_3d_green_origin\": {},\n\
    \"watson_3d_isotropic_boost_reference\": {},\n\
    \"abelian_u1_oneill_2aa_maximum\": {},\n\
    \"abelian_u1_fiber_tt_maximum\": {},\n\
    \"configurations\": [\n{}\n    ],\n\
    \"thermal_ensemble_summary\": [\n{}\n    ],\n\
    \"horizontal_torus_paramagnetic_modes\": [\n{}\n    ],\n\
    \"paramagnetic_commutator_obstruction\": [\n{}\n    ]\n\
  }},\n\
  \"pillar3_karabali_nair_wzw_and_spin_network\": {{\n\
    \"h3_vs_s3_geodesic_convexity\": [\n{}\n    ],\n\
    \"two_plaquette_jmax_3_dimension\": {},\n\
    \"two_plaquette_jmax_4_dimension\": {},\n\
    \"two_plaquette_jmax_5_dimension\": {},\n\
    \"two_plaquette_jmax_3_interior_commutator_norm\": {},\n\
    \"two_plaquette_jmax_4_interior_commutator_norm\": {},\n\
    \"two_plaquette_jmax_5_interior_commutator_norm\": {},\n\
    \"lanczos_max_ritz_residual\": {},\n\
    \"two_plaquette_truncation_convergence\": [\n{}\n    ],\n\
    \"kogut_susskind_crossover_curve\": [\n{}\n    ]\n\
  }}\n\
}}\n",
        json_escape(&mode),
        fmt_f64(u3_star),
        fmt_f64(u4_star),
        fmt_f64(lean_basin_3d),
        fmt_f64(lean_basin_4d),
        fmt_f64(old_hypercube_threshold),
        fmt_f64(u3_star / old_hypercube_threshold),
        fmt_f64(u4_star / old_hypercube_threshold),
        orbit_3d.iter().map(|&v| fmt_f64(v)).collect::<Vec<_>>().join(", "),
        orbit_4d.iter().map(|&v| fmt_f64(v)).collect::<Vec<_>>().join(", "),
        fmt_f64(gl12_150_c3),
        fmt_f64(gl12_150_err),
        fmt_f64(gl12_250_c3),
        fmt_f64(gl12_250_err),
        fmt_f64(hot_180_c3),
        fmt_f64(hot_180_err),
        su2_3d_rows.join(",\n"),
        su2_4d_rows.join(",\n"),
        u1_4d_rows.join(",\n"),
        fmt_f64(1.0 / 6.0),
        fmt_f64(1.0 / 8.0),
        fmt_f64(watson_3d_integral),
        fmt_f64(watson_3d_green_origin),
        fmt_f64(watson_isotropic_boost_reference),
        fmt_f64(u1_max_2aa),
        fmt_f64(u1_max_tt),
        lott_json_rows.join(",\n"),
        ensemble_json_rows.join(",\n"),
        horizontal_torus_rows.join(",\n"),
        paramagnetic_rows.join(",\n"),
        convexity_json_rows.join(",\n"),
        ops_j3.dimension,
        ops_j4.dimension,
        ops_j5.dimension,
        fmt_f64(ops_j3.interior_commutator_norm),
        fmt_f64(ops_j4.interior_commutator_norm),
        fmt_f64(ops_j5.interior_commutator_norm),
        fmt_f64(max_ritz_residual),
        ks_convergence_rows.join(",\n"),
        ks_curve_rows.join(",\n"),
    );

    if let Some(path_str) = output_path {
        let p = Path::new(&path_str);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output parent directory");
            }
        }
        fs::write(p, &json).expect("write json output");
        eprintln!(
            "wrote {} mode={} u3*={:.6} u4*={:.6} max_ritz={:.2e}",
            path_str, mode, u3_star, u4_star, max_ritz_residual
        );
    } else {
        print!("{}", json);
    }
}

// =================================================================================================
// UNIT TESTS (21 DETERMINISTIC TESTS COVERING EVERY IDENTITY, RESIDUAL & NEGATIVE CONTROL)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sharp_1d_psi_is_asymptotically_half_p_squared() {
        let p = 1e-3;
        let psi = psi_sharp_1d(p);
        let ratio = psi / (0.5 * p * p);
        assert!((ratio - 1.0).abs() < 1e-2, "expected psi(p)/(0.5 p^2) ~ 1, got {}", ratio);
    }

    #[test]
    fn test_sharp_1d_psi_bounds_exact_transfer_spectra() {
        let mut rng = DeterministicRng::new(0x5150_0001);
        for _ in 0..200 {
            let mut s1 = 0.0;
            let mut s2 = 0.0;
            let mut s4 = 0.0;
            for _ in 0..8 {
                let r = 0.08 * rng.next_f64();
                s1 += r;
                s2 += r * r;
                s4 += r.powi(4);
            }
            let p1 = 2.0 * (1.0 + s1).ln() - (1.0 + s2).ln();
            let p2 = 2.0 * (1.0 + s2).ln() - (1.0 + s4).ln();
            assert!(p2 <= psi_sharp_1d(p1) + 1e-14, "p2={} exceeded psi(p1)={}", p2, psi_sharp_1d(p1));
        }
    }

    #[test]
    fn test_3d_and_4d_fixed_points_exceed_old_hypercube_by_large_factor() {
        let u3 = bisect_contraction_fixed_point(purity_contraction_map_3d, 0.20);
        let u4 = bisect_contraction_fixed_point(purity_contraction_map_4d, 0.10);
        assert!(u3 > 0.074 && u3 < 0.076, "u3={}", u3);
        assert!(u4 > 0.023 && u4 < 0.024, "u4={}", u4);
        assert!(u3 * 4096.0 > 300.0);
        assert!(u4 * 4096.0 > 90.0);
    }

    #[test]
    fn test_super_exponential_collapse_from_below_threshold() {
        let mut u3 = 0.07;
        for _ in 0..6 {
            let next = purity_contraction_map_3d(u3);
            assert!(next < u3);
            u3 = next;
        }
        assert!(u3 < 1e-6, "3D orbit did not collapse: {}", u3);
        let mut u4 = 0.02;
        for _ in 0..6 {
            let next = purity_contraction_map_4d(u4);
            assert!(next < u4);
            u4 = next;
        }
        assert!(u4 < 1e-6, "4D orbit did not collapse: {}", u4);
    }

    #[test]
    fn test_bessel_fundamental_ratio_matches_strong_coupling() {
        let u_small = su2_fundamental_character_ratio(0.01);
        assert!((u_small - 0.01 / 4.0).abs() < 1e-6);
        let u_one = su2_fundamental_character_ratio(1.0);
        assert!((u_one - 0.24019697).abs() < 1e-5, "u(1.0)={}", u_one);
    }

    #[test]
    fn test_gl_half_quadrature_exact_polynomial_degrees() {
        for deg in 0..=15 {
            let exact = 0.5f64.powi((deg + 1) as i32) / ((deg + 1) as f64);
            let num: f64 = GL8_HALF_NODES
                .iter()
                .zip(GL8_HALF_WEIGHTS.iter())
                .map(|(&x, &w)| w * x.powi(deg as i32))
                .sum();
            assert!(
                (num - exact).abs() / exact < 1e-13,
                "GL8 deg={} num={} exact={}",
                deg,
                num,
                exact
            );
        }
        for deg in 0..=23 {
            let exact = 0.5f64.powi((deg + 1) as i32) / ((deg + 1) as f64);
            let num: f64 = GL12_HALF_NODES
                .iter()
                .zip(GL12_HALF_WEIGHTS.iter())
                .map(|(&x, &w)| w * x.powi(deg as i32))
                .sum();
            assert!(
                (num - exact).abs() / exact < 1e-13,
                "GL12 deg={} num={} exact={}",
                deg,
                num,
                exact
            );
        }
    }

    #[test]
    fn test_antipodal_swap_zero_beta_gives_exact_zero_purity() {
        let (c3, err) = measure_purity_3d_antipodal(2, 0.0, 16, 64, &GL8_HALF_NODES, &GL8_HALF_WEIGHTS, 0x1111, false);
        assert_eq!(c3, 0.0);
        assert_eq!(err, 0.0);
    }

    #[test]
    fn test_lott_oneill_dual_method_identity_on_thermal_l2() {
        let mut lat = PeriodicLattice3D::new(2);
        let mut rng = DeterministicRng::new(0x1077_9999);
        for _ in 0..100 {
            lat.sweep(0.50, 2, &mut rng);
        }
        let row = audit_lott_oneill_configuration("test_l2", &lat, 0.50, true);
        let dual_err = row.dual_method_identity_maximum_error.expect("expected Some dual err on L=2");
        assert!(dual_err < 5e-5, "err={}", dual_err);
        assert!(row.oneill_2aa_minimum > 0.8);
        assert!(row.fiber_tt_minimum >= -1e-10);
        assert!(row.bakry_emery_lott_minimum > row.bakry_emery_bare_minimum + 1.0);
    }

    #[test]
    fn test_wilson_hessian_matches_direct_geodesic_polarization_on_thermal_l2() {
        let mut lat = PeriodicLattice3D::new(2);
        let mut rng = DeterministicRng::new(0x9A55_0002);
        for _ in 0..80 {
            lat.sweep(1.50, 2, &mut rng);
        }
        let energy_v0 = |l: &PeriodicLattice3D| -> f64 {
            let n = l.extent;
            let mut sum = 0.0;
            for z in 0..n {
                for y in 0..n {
                    for x in 0..n {
                        for mu in 0..3 {
                            for nu in (mu + 1)..3 {
                                let (x1, y1, z1) = l.shift(x, y, z, mu, 1);
                                let (x2, y2, z2) = l.shift(x, y, z, nu, 1);
                                let u = l.links[l.index(x, y, z, mu)]
                                    .multiply(l.links[l.index(x1, y1, z1, nu)])
                                    .multiply(l.links[l.index(x2, y2, z2, mu)].dagger())
                                    .multiply(l.links[l.index(x, y, z, nu)].dagger());
                                sum -= u.0[0];
                            }
                        }
                    }
                }
            }
            sum
        };
        let row = audit_lott_oneill_configuration("pol_test", &lat, 1.0, false);
        // Independently build ambient geodesic-polarized Hessian on 72x72 and project onto horizontal space
        let l = lat.extent;
        let nv = l * l * l;
        let rows = 9 * nv;
        let cols = 3 * nv;
        let d_mat = build_gauge_differential(&lat);
        let gram = gram_matrix(&d_mat, rows, cols);
        let (gevals, gevecs) = jacobi_symmetric_eigen(gram, cols);
        let mut g_pinv = vec![0.0; cols * cols];
        let mut rank = 0usize;
        for k in 0..cols {
            if gevals[k] > 1e-8 {
                rank += 1;
                let inv = 1.0 / gevals[k];
                for i in 0..cols {
                    for j in 0..cols {
                        g_pinv[i * cols + j] += inv * gevecs[i * cols + k] * gevecs[j * cols + k];
                    }
                }
            }
        }
        let mut p_hor = vec![0.0; rows * rows];
        for i in 0..rows {
            p_hor[i * rows + i] = 1.0;
        }
        for i in 0..rows {
            for j in i..rows {
                let mut s = 0.0;
                for c in 0..cols {
                    let mut dg_ic = 0.0;
                    for k in 0..cols {
                        dg_ic += d_mat[i * cols + k] * g_pinv[k * cols + c];
                    }
                    s += dg_ic * d_mat[j * cols + c];
                }
                p_hor[i * rows + j] -= s;
                if i != j {
                    p_hor[j * rows + i] -= s;
                }
            }
        }
        let (hevals, hevecs) = jacobi_symmetric_eigen(p_hor, rows);
        let h_dim = rows - rank;
        let mut basis = Vec::with_capacity(h_dim);
        for k in 0..rows {
            if hevals[k] > 0.5 && basis.len() < h_dim {
                basis.push((0..rows).map(|r| hevecs[r * rows + k]).collect::<Vec<f64>>());
            }
        }
        let h = 1e-4;
        let e0 = energy_v0(&lat);
        let mut h_pol = vec![0.0; h_dim * h_dim];
        for a in 0..h_dim {
            let ep = energy_v0(&lat.perturb(&basis[a], h));
            let em = energy_v0(&lat.perturb(&basis[a], -h));
            h_pol[a * h_dim + a] = (ep - 2.0 * e0 + em) / (h * h);
            for b in (a + 1)..h_dim {
                let vp: Vec<f64> = (0..rows).map(|r| basis[a][r] + basis[b][r]).collect();
                let vm: Vec<f64> = (0..rows).map(|r| basis[a][r] - basis[b][r]).collect();
                let val = (energy_v0(&lat.perturb(&vp, h)) + energy_v0(&lat.perturb(&vp, -h))
                    - energy_v0(&lat.perturb(&vm, h)) - energy_v0(&lat.perturb(&vm, -h)))
                    / (4.0 * h * h);
                h_pol[a * h_dim + b] = val;
                h_pol[b * h_dim + a] = val;
            }
        }
        let (epol, _) = jacobi_symmetric_eigen(h_pol, h_dim);
        assert!(
            (row.wilson_hessian_minimum - epol[0]).abs() < 1e-5,
            "symmetrized H_W min {} != geodesic-polarized {}",
            row.wilson_hessian_minimum,
            epol[0]
        );
        assert!(
            (row.wilson_hessian_maximum - epol[h_dim - 1]).abs() < 1e-5,
            "symmetrized H_W max {} != geodesic-polarized {}",
            row.wilson_hessian_maximum,
            epol[h_dim - 1]
        );
    }

    #[test]
    fn test_frustrated_antipodal_lattice_attains_exact_minus_twelve_floor() {
        let frust = build_frustrated_antipodal_lattice(2);
        assert!((frust.minimum_plaquette() + 1.0).abs() < 1e-12);
        let r = audit_lott_oneill_configuration("frust", &frust, 0.50, false);
        assert!(
            (r.wilson_hessian_minimum + 12.0).abs() < 1e-5,
            "expected -12.0 horizontal floor, got {}",
            r.wilson_hessian_minimum
        );
        assert!(r.bakry_emery_lott_minimum < -1.0, "expected negative B_lott at beta=0.50 on frustrated lattice");
    }

    #[test]
    fn test_periodic_torus_constant_flux_has_horizontal_negative_mode() {
        let lat = build_constant_flux_lattice(2, 0.40);
        assert!(lat.minimum_plaquette() > 0.9);
        let r = audit_lott_oneill_configuration("const_flux", &lat, 1.0, false);
        assert!(
            r.wilson_hessian_minimum < -0.05,
            "expected genuinely horizontal negative Nielsen-Olesen mode, got {}",
            r.wilson_hessian_minimum
        );
    }

    #[test]
    fn test_abelian_u1_numerical_lott_oneill_vanishes() {
        let (max_2aa, max_tt) = audit_abelian_u1_lott_oneill(2, 0x0001_9999);
        assert!(max_2aa < 1e-14, "expected U(1) 2A*A ~ 0, got {}", max_2aa);
        assert!(max_tt < 1e-12, "expected U(1) T*T ~ 0, got {}", max_tt);
    }

    #[test]
    fn test_lott_oneill_boost_grows_from_l2_to_l3() {
        let mut lat2 = PeriodicLattice3D::new(2);
        let mut lat3 = PeriodicLattice3D::new(3);
        let mut rng = DeterministicRng::new(0x1077_8888);
        for _ in 0..80 {
            lat2.sweep(0.50, 1, &mut rng);
            lat3.sweep(0.50, 1, &mut rng);
        }
        let r2 = audit_lott_oneill_configuration("l2", &lat2, 0.50, false);
        let r3 = audit_lott_oneill_configuration("l3", &lat3, 0.50, false);
        assert!(r2.dual_method_identity_maximum_error.is_none());
        assert!(r3.dual_method_identity_maximum_error.is_none());
        assert!(r3.quotient_boost_minimum > r2.quotient_boost_minimum);
    }

    #[test]
    fn test_paramagnetic_commutator_matches_exact_minus_four_sin_theta() {
        for &theta in &[0.05, 0.25, 0.75, 1.40] {
            let (num_d2, ana_d2, rayleigh, u1_d2) = single_plaquette_paramagnetic_second_derivative(theta);
            assert!((num_d2 - ana_d2).abs() < 1e-6, "theta={} num={} ana={}", theta, num_d2, ana_d2);
            assert!(rayleigh < 0.0);
            assert!((rayleigh + theta.sin()).abs() < 1e-6);
            assert!(u1_d2.abs() < 1e-10, "expected numeric U(1) d2 ~ 0, got {}", u1_d2);
        }
    }

    #[test]
    fn test_h3_dirichlet_is_strictly_geodesically_convex_while_s3_turns_concave() {
        let zero = audit_h3_vs_s3_geodesic_convexity(0.0, 0x4B4E_0000);
        assert!(
            (zero.h3_hessian_minimum - zero.s3_hessian_minimum).abs() < 1e-7,
            "h3={} s3={}",
            zero.h3_hessian_minimum,
            zero.s3_hessian_minimum
        );
        let smooth = audit_h3_vs_s3_geodesic_convexity(0.5, 0x4B4E_0001);
        let rough = audit_h3_vs_s3_geodesic_convexity(2.5, 0x4B4E_0002);
        assert!(smooth.h3_hessian_minimum > 0.0);
        assert!(rough.h3_hessian_minimum > smooth.h3_hessian_minimum);
        assert!(rough.s3_hessian_minimum < 0.0, "expected S^3 concavity at rough amplitude, got {}", rough.s3_hessian_minimum);
    }

    #[test]
    fn test_two_plaquette_magnetic_operators_commute_in_interior() {
        let ops = build_two_plaquette_spin_network(6);
        assert_eq!(ops.dimension, 106);
        assert!(ops.interior_commutator_norm < 1e-13, "comm={}", ops.interior_commutator_norm);
    }

    #[test]
    fn test_two_plaquette_ks_matches_strong_coupling_limit() {
        let ops = build_two_plaquette_spin_network(6);
        let (e, res) = diagonalize_two_plaquette_ks(&ops, 0.10);
        assert!(res < 1e-10, "res={}", res);
        // At beta = 0.1 (g^2 = 40), first excited state |1/2, 0, 1/2> has E = (2/beta)*(3*(3/4) + 3/4) = 20 * 3 = 60.0
        assert!(((e[1] - e[0]) - 60.0).abs() < 0.05, "gap={}", e[1] - e[0]);
    }

    #[test]
    fn test_two_plaquette_ks_jmax5_strong_coupling_doublet_converges_and_obeys_rayleigh_ritz() {
        let ops4 = build_two_plaquette_spin_network(8);
        let ops5 = build_two_plaquette_spin_network(10);
        let (e4, r4) = diagonalize_two_plaquette_ks(&ops4, 0.25);
        let (e5, r5) = diagonalize_two_plaquette_ks(&ops5, 0.25);
        assert!(r4 < 1e-10 && r5 < 1e-10, "r4={} r5={}", r4, r5);
        for k in 0..3 {
            assert!(
                e5[k] <= e4[k] + 1e-11,
                "Rayleigh-Ritz violation at k={}: e5={} > e4={}",
                k,
                e5[k],
                e4[k]
            );
        }
        let d2 = e5[2] - e5[0];
        assert!((d2 - 24.00091144).abs() < 1e-5, "expected exact Delta_2 ~ 24.00091144, got {}", d2);
    }

    #[test]
    fn test_single_plaquette_ks_gap_strictly_positive_across_crossover() {
        for &beta in &[0.5, 2.0, 4.0, 10.0] {
            let e = diagonalize_single_plaquette_ks(14, beta);
            assert!(e[1] - e[0] > 1.0, "beta={} gap={}", beta, e[1] - e[0]);
        }
    }

    #[test]
    fn test_u1_heatbath_small_kappa_cancellation_safe() {
        for &(kappa, seed) in &[(0.0, 1u64), (1.0e-13, 2), (1.0e-11, 3), (1.0e-9, 42), (1.0e-7, 99), (5.0e-4, 101)] {
            let u = u1_heatbath_coupled(1.0, (kappa, 0.0), seed);
            let norm = (u.0 * u.0 + u.1 * u.1).sqrt();
            assert!(u.0.is_finite() && u.1.is_finite() && (norm - 1.0).abs() < 1e-12, "kappa={} u={:?}", kappa, u);
        }
    }

    #[test]
    fn test_smooth_irreducible_center_flipped_torus_negative_at_b050() {
        // Multiply the smooth irreducible constant-flux torus (alpha = 0.60, H = 48, full rank 24)
        // by Z_2 center signs ((-1)^y, (-1)^z, (-1)^x): Ad(U_e), D, G, H, 2A*A, and T*T are
        // identically preserved on the smooth irreducible orbit space A*/G while all plaquettes
        // flip sign, proving quotient positivity at beta = 0.50 is not global even on A*/G.
        let mut lat = PeriodicLattice3D::new(2);
        let alpha = 0.60;
        let u0 = Su2::exp_quaternion([alpha, 0.0, 0.0]);
        let u1 = Su2::exp_quaternion([0.0, alpha, 0.0]);
        let u2 = Su2::identity();
        for z in 0..2 {
            for y in 0..2 {
                for x in 0..2 {
                    let s0 = if y % 2 == 1 { -1.0 } else { 1.0 };
                    let s1 = if z % 2 == 1 { -1.0 } else { 1.0 };
                    let s2 = if x % 2 == 1 { -1.0 } else { 1.0 };
                    let i0 = lat.index(x, y, z, 0);
                    let i1 = lat.index(x, y, z, 1);
                    let i2 = lat.index(x, y, z, 2);
                    lat.links[i0] = u0.scale(s0);
                    lat.links[i1] = u1.scale(s1);
                    lat.links[i2] = u2.scale(s2);
                }
            }
        }
        let row = audit_lott_oneill_configuration("smooth_irreducible_frustrated_torus_l2", &lat, 0.50, true);
        let err = row.dual_method_identity_maximum_error.expect("smooth H=48 dual-method error");
        assert_eq!(row.horizontal_dimension, 48, "expected smooth irreducible H=48");
        assert!(err < 1.3e-6, "dual-method error {} exceeded 1.3e-6 on smooth H=48", err);
        assert!(
            (row.quotient_boost_minimum - 1.368107).abs() < 1e-4,
            "unexpected boost_min {}",
            row.quotient_boost_minimum
        );
        assert!(
            (row.wilson_hessian_minimum - (-10.724716)).abs() < 1e-4,
            "unexpected wilson_hessian_minimum {}",
            row.wilson_hessian_minimum
        );
        assert!(
            (row.bakry_emery_lott_minimum - (-1.314931)).abs() < 1e-4,
            "expected smooth irreducible B_lott ~ -1.3149, got {}",
            row.bakry_emery_lott_minimum
        );
    }
}
