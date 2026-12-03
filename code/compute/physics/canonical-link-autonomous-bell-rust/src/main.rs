use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC, EXACT HERMITIAN JACOBI & SPARSE LANCZOS UNITARY EVOLVER
// (ZERO EXTERNAL CRATES, ZERO PRNG)
// =================================================================================================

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
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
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
}

struct HermEigen {
    evals: Vec<f64>,
    evecs: Vec<C64>, // row-major n x n, column col is eigenvector col
    n: usize,
    herm_err: f64,
    max_resid: f64,
    unitarity_err: f64,
}

fn hermitian_eigh(h_in: &[C64], n: usize) -> HermEigen {
    let mut herm_err = 0.0_f64;
    for i in 0..n {
        let diag_im = h_in[i * n + i].im.abs();
        if diag_im > herm_err {
            herm_err = diag_im;
        }
        for j in (i + 1)..n {
            let diff = h_in[i * n + j].sub(h_in[j * n + i].conj()).abs();
            if diff > herm_err {
                herm_err = diff;
            }
        }
    }

    let mut a = h_in.to_vec();
    for i in 0..n {
        a[i * n + i].im = 0.0;
        for j in (i + 1)..n {
            let avg = a[i * n + j].add(a[j * n + i].conj()).scale(0.5);
            a[i * n + j] = avg;
            a[j * n + i] = avg.conj();
        }
    }

    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }

    for _sweep in 0..140 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = a[p * n + q];
                let r = hpq.abs();
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-15 {
                    continue;
                }
                let u = hpq.scale(1.0 / r);
                let u_conj = u.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                a[p * n + p] = C64::new(app - t * r, 0.0);
                a[q * n + q] = C64::new(aqq + t * r, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;

                let su = u.scale(s);
                let su_conj = u_conj.scale(s);

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let new_kp = akp.scale(c).sub(su_conj.mul(akq));
                    let new_kq = su.mul(akp).add(akq.scale(c));
                    a[k * n + p] = new_kp;
                    a[p * n + k] = new_kp.conj();
                    a[k * n + q] = new_kq;
                    a[q * n + k] = new_kq.conj();
                }

                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(su_conj.mul(vkq));
                    v[k * n + q] = su.mul(vkp).add(vkq.scale(c));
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
            .re
            .partial_cmp(&a[j * n + j].re)
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    let evals: Vec<f64> = order.iter().map(|&idx| a[idx * n + idx].re).collect();
    let mut evecs = vec![C64::ZERO; n * n];
    for (col, &src_col) in order.iter().enumerate() {
        for r in 0..n {
            evecs[r * n + col] = v[r * n + src_col];
        }
    }

    let mut max_resid = 0.0_f64;
    for col in 0..n {
        let lam = evals[col];
        for r in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(h_in[r * n + k].mul(evecs[k * n + col]));
            }
            let diff = acc.sub(evecs[r * n + col].scale(lam)).abs();
            if diff > max_resid {
                max_resid = diff;
            }
        }
    }

    let mut unitarity_err = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(evecs[k * n + i].conj().mul(evecs[k * n + j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            let diff = acc.sub(target).abs();
            if diff > unitarity_err {
                unitarity_err = diff;
            }
        }
    }

    HermEigen {
        evals,
        evecs,
        n,
        herm_err,
        max_resid,
        unitarity_err,
    }
}

fn evolve_exact(eig: &HermEigen, psi0: &[C64], t: f64) -> Vec<C64> {
    let n = eig.n;
    let mut coeffs = vec![C64::ZERO; n];
    for col in 0..n {
        let mut dot = C64::ZERO;
        for r in 0..n {
            dot = dot.add(eig.evecs[r * n + col].conj().mul(psi0[r]));
        }
        coeffs[col] = dot.mul(C64::exp_i(-t * eig.evals[col]));
    }
    let mut out = vec![C64::ZERO; n];
    for r in 0..n {
        let mut acc = C64::ZERO;
        for col in 0..n {
            acc = acc.add(eig.evecs[r * n + col].mul(coeffs[col]));
        }
        out[r] = acc;
    }
    out
}

fn bessel_j_all(a: f64, max_k: usize) -> Vec<f64> {
    if a == 0.0 {
        let mut out = vec![0.0_f64; max_k + 1];
        out[0] = 1.0;
        return out;
    }
    let n_start = max_k + 64 + ((0.5 * a.sqrt()).ceil() as usize);
    let mut vals = vec![0.0_f64; n_start + 2];
    vals[n_start] = 1e-200;
    vals[n_start + 1] = 0.0;
    for k in (1..=n_start).rev() {
        let v = (2.0 * (k as f64) / a) * vals[k] - vals[k + 1];
        vals[k - 1] = v;
        if v.abs() > 1e100 {
            let s = 1e-100;
            for j in (k - 1)..=n_start {
                vals[j] *= s;
            }
        }
    }
    // Exact identity: J_0(a) + 2 * sum_{m>=1} J_{2m}(a) = 1
    let mut norm = vals[0];
    let mut m = 2usize;
    while m <= n_start {
        norm += 2.0 * vals[m];
        m += 2;
    }
    let inv = 1.0 / norm;
    let mut out = vec![0.0_f64; max_k + 1];
    for k in 0..=max_k {
        out[k] = vals[k] * inv;
    }
    out
}

fn sparse_chebyshev_evolve<F>(
    matvec: &F,
    psi0: &[C64],
    t_total: f64,
    e_min: f64,
    e_max: f64,
) -> Vec<C64>
where
    F: Fn(&[C64], &mut [C64]),
{
    let n = psi0.len();
    if t_total.abs() < 1e-15 {
        return psi0.to_vec();
    }
    let center = 0.5 * (e_max + e_min);
    let half_w = 0.5 * (e_max - e_min) * 1.02 + 1e-6;
    let inv_w = 1.0 / half_w;
    let a = t_total.abs() * half_w;
    let k_max = ((1.35 * a + 45.0).ceil() as usize).max(48);
    let j_coeffs = bessel_j_all(a, k_max);
    let sign = if t_total >= 0.0 { -1.0_f64 } else { 1.0_f64 };
    // (-i)^k for forward (sign = -1), (+i)^k for backward (sign = +1)
    let pow_i = |k: usize| -> C64 {
        match k % 4 {
            0 => C64::new(1.0, 0.0),
            1 => C64::new(0.0, sign),
            2 => C64::new(-1.0, 0.0),
            _ => C64::new(0.0, -sign),
        }
    };

    let mut t_prev = psi0.to_vec();
    let mut tmp = vec![C64::ZERO; n];
    matvec(&t_prev, &mut tmp);
    let mut t_cur = vec![C64::ZERO; n];
    for i in 0..n {
        t_cur[i] = tmp[i].sub(t_prev[i].scale(center)).scale(inv_w);
    }

    let mut acc = vec![C64::ZERO; n];
    let c0 = j_coeffs[0];
    let c1 = pow_i(1).scale(2.0 * j_coeffs[1]);
    for i in 0..n {
        acc[i] = t_prev[i].scale(c0).add(t_cur[i].mul(c1));
    }

    let mut t_next = vec![C64::ZERO; n];
    for k in 2..=k_max {
        if j_coeffs[k].abs() < 1e-17 && k as f64 > a + 12.0 {
            break;
        }
        matvec(&t_cur, &mut tmp);
        let ck = pow_i(k).scale(2.0 * j_coeffs[k]);
        for i in 0..n {
            let h_tilde = tmp[i].sub(t_cur[i].scale(center)).scale(inv_w);
            let next_val = h_tilde.scale(2.0).sub(t_prev[i]);
            t_next[i] = next_val;
            acc[i] = acc[i].add(next_val.mul(ck));
        }
        std::mem::swap(&mut t_prev, &mut t_cur);
        std::mem::swap(&mut t_cur, &mut t_next);
    }

    let global_phase = C64::exp_i(-t_total * center);
    for z in &mut acc {
        *z = z.mul(global_phase);
    }
    acc
}

fn mat_mul_c(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a[i * n + k].mul(b[k * n + j]));
            }
            out[i * n + j] = acc;
        }
    }
    out
}

fn kron_c(a: &[C64], na: usize, b: &[C64], nb: usize) -> Vec<C64> {
    let n = na * nb;
    let mut out = vec![C64::ZERO; n * n];
    for ia in 0..na {
        for ja in 0..na {
            for ib in 0..nb {
                for jb in 0..nb {
                    out[(ia * nb + ib) * n + (ja * nb + jb)] =
                        a[ia * na + ja].mul(b[ib * nb + jb]);
                }
            }
        }
    }
    out
}

fn trace_c(a: &[C64], n: usize) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..n {
        acc = acc.add(a[i * n + i]);
    }
    acc
}

// =================================================================================================
// PART 1: EXACT Z[zeta_9][1/6] AND COMPLEX CANONICAL SINGLE-PARTICLE DISCRETE LINK-BEARING QCA BEAT
// (Distinct from Part 2 continuous-time exp(-i H t) two-body meson Hamiltonian dynamics)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Default)]
struct Ninth {
    c: [i128; 6],
}

impl Ninth {
    const ZERO: Ninth = Ninth { c: [0; 6] };
    const ONE: Ninth = Ninth {
        c: [1, 0, 0, 0, 0, 0],
    };
    const OMEGA: Ninth = Ninth {
        c: [0, 0, 0, 1, 0, 0],
    };

    fn add(self, o: Self) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i].checked_add(o.c[i]).expect("Ninth add overflow");
        }
        Self { c }
    }

    fn scale(self, k: i128) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i].checked_mul(k).expect("Ninth scale overflow");
        }
        Self { c }
    }

    fn mul(self, o: Self) -> Self {
        let x = self.c;
        let y = o.c;
        let m = |a: i128, b: i128| a.checked_mul(b).expect("Ninth mul overflow");
        let p0 = m(x[0], y[0]);
        let p1 = m(x[0], y[1]) + m(x[1], y[0]);
        let p2 = m(x[0], y[2]) + m(x[1], y[1]) + m(x[2], y[0]);
        let p3 = m(x[0], y[3]) + m(x[1], y[2]) + m(x[2], y[1]) + m(x[3], y[0]);
        let p4 = m(x[0], y[4]) + m(x[1], y[3]) + m(x[2], y[2]) + m(x[3], y[1]) + m(x[4], y[0]);
        let p5 = m(x[0], y[5])
            + m(x[1], y[4])
            + m(x[2], y[3])
            + m(x[3], y[2])
            + m(x[4], y[1])
            + m(x[5], y[0]);
        let p6 = m(x[1], y[5]) + m(x[2], y[4]) + m(x[3], y[3]) + m(x[4], y[2]) + m(x[5], y[1]);
        let p7 = m(x[2], y[5]) + m(x[3], y[4]) + m(x[4], y[3]) + m(x[5], y[2]);
        let p8 = m(x[3], y[5]) + m(x[4], y[4]) + m(x[5], y[3]);
        let p9 = m(x[4], y[5]) + m(x[5], y[4]);
        let p10 = m(x[5], y[5]);
        Self {
            c: [
                p0 - p6 + p9,
                p1 - p7 + p10,
                p2 - p8,
                p3 - p6,
                p4 - p7,
                p5 - p8,
            ],
        }
    }

    fn conj(self) -> Self {
        let x = self.c;
        Self {
            c: [x[0] - x[3], -x[2], -x[1], -x[3], x[5] - x[2], x[4] - x[1]],
        }
    }

    fn to_c64(self) -> C64 {
        let mut acc = C64::ZERO;
        for k in 0..6 {
            if self.c[k] != 0 {
                let ang = 2.0 * PI * (k as f64) / 9.0;
                acc = acc.add(C64::exp_i(ang).scale(self.c[k] as f64));
            }
        }
        acc
    }
}

#[derive(Clone, Copy, Debug)]
struct NinthLoc6 {
    // Represents num / (2^e2 * 3^e3) exactly inside Z[zeta_9][1/6]
    num: Ninth,
    e2: u32,
    e3: u32,
}

impl NinthLoc6 {
    const ZERO: Self = Self {
        num: Ninth::ZERO,
        e2: 0,
        e3: 0,
    };
    const ONE: Self = Self {
        num: Ninth::ONE,
        e2: 0,
        e3: 0,
    };

    fn normalize(mut self) -> Self {
        if self.num == Ninth::ZERO {
            self.e2 = 0;
            self.e3 = 0;
            return self;
        }
        while self.e2 > 0 && self.num.c.iter().all(|&v| v % 2 == 0) {
            for v in &mut self.num.c {
                *v /= 2;
            }
            self.e2 -= 1;
        }
        while self.e3 > 0 && self.num.c.iter().all(|&v| v % 3 == 0) {
            for v in &mut self.num.c {
                *v /= 3;
            }
            self.e3 -= 1;
        }
        self
    }

    fn eq_exact(self, o: Self) -> bool {
        let a = self.normalize();
        let b = o.normalize();
        a.e2 == b.e2 && a.e3 == b.e3 && a.num == b.num
    }

    fn pow_i128(base: i128, exp: u32) -> i128 {
        let mut acc = 1_i128;
        for _ in 0..exp {
            acc = acc.checked_mul(base).expect("pow_i128 overflow");
        }
        acc
    }

    fn add(self, o: Self) -> Self {
        if self.num == Ninth::ZERO {
            return o.normalize();
        }
        if o.num == Ninth::ZERO {
            return self.normalize();
        }
        let target_e2 = self.e2.max(o.e2);
        let target_e3 = self.e3.max(o.e3);
        let s_self = Self::pow_i128(2, target_e2 - self.e2)
            .checked_mul(Self::pow_i128(3, target_e3 - self.e3))
            .expect("add scale overflow");
        let s_o = Self::pow_i128(2, target_e2 - o.e2)
            .checked_mul(Self::pow_i128(3, target_e3 - o.e3))
            .expect("add scale overflow");
        Self {
            num: self.num.scale(s_self).add(o.num.scale(s_o)),
            e2: target_e2,
            e3: target_e3,
        }
        .normalize()
    }

    fn mul(self, o: Self) -> Self {
        if self.num == Ninth::ZERO || o.num == Ninth::ZERO {
            return Self::ZERO;
        }
        Self {
            num: self.num.mul(o.num),
            e2: self.e2 + o.e2,
            e3: self.e3 + o.e3,
        }
        .normalize()
    }

    fn conj(self) -> Self {
        Self {
            num: self.num.conj(),
            e2: self.e2,
            e3: self.e3,
        }
    }

    fn to_c64(self) -> C64 {
        let denom = (2.0_f64).powi(self.e2 as i32) * (3.0_f64).powi(self.e3 as i32);
        self.num.to_c64().scale(1.0 / denom)
    }
}

fn verify_zeta9_star_ring() -> bool {
    let z1 = Ninth {
        c: [0, 1, 0, 0, 0, 0],
    };
    let z4 = Ninth {
        c: [0, 0, 0, 0, 1, 0],
    };
    let z5 = Ninth {
        c: [0, 0, 0, 0, 0, 1],
    };
    let z8 = Ninth {
        c: [0, 0, -1, 0, 0, -1],
    };
    if z5.conj() != z4 || z4.conj() != z5 || z1.conj() != z8 {
        return false;
    }
    if z1.mul(z8) != Ninth::ONE || z4.mul(z5) != Ninth::ONE {
        return false;
    }
    let x = Ninth {
        c: [1, 1, -1, 2, -1, 1],
    };
    let y = Ninth {
        c: [2, -1, 1, 0, 1, -2],
    };
    if x.conj().conj() != x || y.conj().conj() != y {
        return false;
    }
    if x.mul(y).conj() != x.conj().mul(y.conj()) {
        return false;
    }
    let xl = NinthLoc6 {
        num: x,
        e2: 1,
        e3: 1,
    };
    let yl = NinthLoc6 {
        num: y,
        e2: 2,
        e3: 0,
    };
    if !xl.conj().conj().eq_exact(xl) {
        return false;
    }
    if !xl.mul(NinthLoc6::ONE).eq_exact(xl) || !NinthLoc6::ONE.conj().eq_exact(NinthLoc6::ONE) {
        return false;
    }
    if !xl.mul(yl).conj().eq_exact(xl.conj().mul(yl.conj())) {
        return false;
    }
    let x_c = x.to_c64();
    let xc_c = x.conj().to_c64();
    (xc_c.sub(x_c.conj())).abs() < 1e-12
}

fn omega_pow_loc6(k: usize) -> NinthLoc6 {
    let m = k % 3;
    let num = match m {
        0 => Ninth::ONE,
        1 => Ninth::OMEGA,
        _ => Ninth::OMEGA.conj(),
    };
    NinthLoc6 { num, e2: 0, e3: 0 }
}

fn coin_diag_loc6() -> NinthLoc6 {
    // (2 + omega) / 2 in Z[zeta_9][1/6]
    NinthLoc6 {
        num: Ninth {
            c: [2, 0, 0, 1, 0, 0],
        },
        e2: 1,
        e3: 0,
    }
}

fn coin_off_loc6() -> NinthLoc6 {
    // (-omega) / 2 in Z[zeta_9][1/6]
    NinthLoc6 {
        num: Ninth {
            c: [0, 0, 0, -1, 0, 0],
        },
        e2: 1,
        e3: 0,
    }
}

fn plaq_diag_loc6() -> NinthLoc6 {
    // (2 + omega) / 3 = (omega * Pi_0 + (I - Pi_0)) diagonal coefficient
    NinthLoc6 {
        num: Ninth {
            c: [2, 0, 0, 1, 0, 0],
        },
        e2: 0,
        e3: 1,
    }
}

fn plaq_off_loc6() -> NinthLoc6 {
    // (omega - 1) / 3 = (omega * Pi_0 + (I - Pi_0)) P and P^2 coefficient
    NinthLoc6 {
        num: Ninth {
            c: [-1, 0, 0, 1, 0, 0],
        },
        e2: 0,
        e3: 1,
    }
}

#[inline]
fn elec_sq_gf3(e: usize) -> usize {
    if e % 3 == 0 {
        0
    } else {
        1
    }
}

struct RingSpec {
    n_sites: usize,
    pow3: Vec<usize>,
    n_links_states: usize,
    dim: usize,
}

impl RingSpec {
    fn new(n_sites: usize) -> Self {
        assert!(n_sites >= 4 && n_sites % 2 == 0);
        let mut pow3 = vec![1usize; n_sites + 1];
        for i in 0..n_sites {
            pow3[i + 1] = pow3[i] * 3;
        }
        let n_links_states = pow3[n_sites];
        let dim = n_sites * n_links_states;
        Self {
            n_sites,
            pow3,
            n_links_states,
            dim,
        }
    }

    #[inline]
    fn decode_vertex(&self, idx: usize) -> usize {
        idx / self.n_links_states
    }

    #[inline]
    fn decode_edge(&self, idx: usize, e: usize) -> usize {
        ((idx % self.n_links_states) / self.pow3[e]) % 3
    }

    #[inline]
    fn shift_edge(&self, idx: usize, e: usize, delta: usize) -> usize {
        let old = self.decode_edge(idx, e);
        let new = (old + delta) % 3;
        idx + new * self.pow3[e] - old * self.pow3[e]
    }

    #[inline]
    fn set_vertex(&self, idx: usize, new_v: usize) -> usize {
        (idx % self.n_links_states) + new_v * self.n_links_states
    }

    #[inline]
    fn tau_even(&self, idx: usize) -> usize {
        let v = self.decode_vertex(idx);
        if v % 2 == 0 {
            let s1 = self.set_vertex(idx, v + 1);
            self.shift_edge(s1, v, 2) // -1 mod 3
        } else {
            let s1 = self.set_vertex(idx, v - 1);
            self.shift_edge(s1, v - 1, 1) // +1 mod 3
        }
    }

    #[inline]
    fn tau_even_bare(&self, idx: usize) -> usize {
        let v = self.decode_vertex(idx);
        if v % 2 == 0 {
            self.set_vertex(idx, v + 1)
        } else {
            self.set_vertex(idx, v - 1)
        }
    }

    #[inline]
    fn tau_odd(&self, idx: usize) -> usize {
        let v = self.decode_vertex(idx);
        if v % 2 == 1 {
            let next_v = (v + 1) % self.n_sites;
            let s1 = self.set_vertex(idx, next_v);
            self.shift_edge(s1, v, 2) // -1 mod 3
        } else {
            let prev_v = (v + self.n_sites - 1) % self.n_sites;
            let s1 = self.set_vertex(idx, prev_v);
            self.shift_edge(s1, prev_v, 1) // +1 mod 3
        }
    }

    #[inline]
    fn sigma_plaq(&self, idx: usize, step: usize) -> usize {
        let v = self.decode_vertex(idx);
        let mut e_code = 0usize;
        for e in 0..self.n_sites {
            let val = (self.decode_edge(idx, e) + step) % 3;
            e_code += val * self.pow3[e];
        }
        v * self.n_links_states + e_code
    }

    #[inline]
    fn gauss_val(&self, v: usize, idx: usize) -> usize {
        let m = self.decode_vertex(idx);
        let e_out = self.decode_edge(idx, v);
        let e_in = self.decode_edge(idx, (v + self.n_sites - 1) % self.n_sites);
        let n_v = if m == v { 1 } else { 0 };
        (e_out + 6 - e_in - n_v) % 3
    }

    #[inline]
    fn total_elec_sq(&self, idx: usize) -> usize {
        let mut acc = 0usize;
        for e in 0..self.n_sites {
            acc += elec_sq_gf3(self.decode_edge(idx, e));
        }
        acc
    }

    fn apply_cyc_canon(&self, psi: &[NinthLoc6], p_elec: usize) -> Vec<NinthLoc6> {
        // 1. U_elec_cyc
        let mut v1 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if psi[s].num == Ninth::ZERO {
                continue;
            }
            let ph = omega_pow_loc6(p_elec * self.total_elec_sq(s));
            v1[s] = ph.mul(psi[s]);
        }
        // 2. U_hop_even_cyc
        let cd = coin_diag_loc6();
        let co = coin_off_loc6();
        let mut v2 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v1[s].num == Ninth::ZERO {
                continue;
            }
            let t = self.tau_even(s);
            v2[s] = v2[s].add(cd.mul(v1[s]));
            v2[t] = v2[t].add(co.mul(v1[s]));
        }
        // 3. U_hop_odd_cyc
        let mut v3 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v2[s].num == Ninth::ZERO {
                continue;
            }
            let t = self.tau_odd(s);
            v3[s] = v3[s].add(cd.mul(v2[s]));
            v3[t] = v3[t].add(co.mul(v2[s]));
        }
        // 4. U_plaq_cyc
        let pa = plaq_diag_loc6();
        let pb = plaq_off_loc6();
        let mut out = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v3[s].num == Ninth::ZERO {
                continue;
            }
            let s1 = self.sigma_plaq(s, 1);
            let s2 = self.sigma_plaq(s, 2);
            out[s] = out[s].add(pa.mul(v3[s]));
            out[s1] = out[s1].add(pb.mul(v3[s]));
            out[s2] = out[s2].add(pb.mul(v3[s]));
        }
        out
    }

    fn apply_cyc_canon_inv(&self, psi: &[NinthLoc6], p_elec: usize) -> Vec<NinthLoc6> {
        // 1. U_plaq_cyc^dag
        let pa = plaq_diag_loc6().conj();
        let pb = plaq_off_loc6().conj();
        let mut v1 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if psi[s].num == Ninth::ZERO {
                continue;
            }
            let s1 = self.sigma_plaq(s, 1);
            let s2 = self.sigma_plaq(s, 2);
            v1[s] = v1[s].add(pa.mul(psi[s]));
            v1[s1] = v1[s1].add(pb.mul(psi[s]));
            v1[s2] = v1[s2].add(pb.mul(psi[s]));
        }
        // 2. U_hop_odd_cyc^dag
        let cd = coin_diag_loc6().conj();
        let co = coin_off_loc6().conj();
        let mut v2 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v1[s].num == Ninth::ZERO {
                continue;
            }
            let t = self.tau_odd(s);
            v2[s] = v2[s].add(cd.mul(v1[s]));
            v2[t] = v2[t].add(co.mul(v1[s]));
        }
        // 3. U_hop_even_cyc^dag
        let mut v3 = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v2[s].num == Ninth::ZERO {
                continue;
            }
            let t = self.tau_even(s);
            v3[s] = v3[s].add(cd.mul(v2[s]));
            v3[t] = v3[t].add(co.mul(v2[s]));
        }
        // 4. U_elec_cyc^dag
        let inv_p = (3 - (p_elec % 3)) % 3;
        let mut out = vec![NinthLoc6::ZERO; self.dim];
        for s in 0..self.dim {
            if v3[s].num == Ninth::ZERO {
                continue;
            }
            let ph = omega_pow_loc6(inv_p * self.total_elec_sq(s));
            out[s] = ph.mul(v3[s]);
        }
        out
    }

    fn cyc_norm_sq(&self, psi: &[NinthLoc6]) -> NinthLoc6 {
        let mut acc = NinthLoc6::ZERO;
        for &z in psi {
            if z.num != Ninth::ZERO {
                acc = acc.add(z.conj().mul(z));
            }
        }
        acc.normalize()
    }
}

struct Part1Result {
    ring6_sites: usize,
    ring6_dim: usize,
    ring6_states_checked: usize,
    ring4_sites: usize,
    ring4_dim: usize,
    theta_even: f64,
    theta_odd: f64,
    g_sq: f64,
    beta_plaq: f64,
    zeta9_star_ring_exact: bool,
    cyc_init_amp_non_eisenstein: [i128; 6],
    ring6_unitarity_err: f64,
    ring6_all_vertex_gauss_comm_err: f64,
    ring6_exhaustive_unitarity_err: Option<f64>,
    ring6_exhaustive_all_vertex_gauss_comm_err: Option<f64>,
    ring6_exhaustive_matter_lightcone_comm_err: Option<f64>,
    ring6_bare_control_gauss_violation: f64,
    ring6_half_beat_matter_lightcone_ge2_comm_err: f64,
    ring6_half_beat_inside_lightcone_comm: f64,
    ring6_full_beat_matter_lightcone_ge2_comm_err: f64,
    ring6_vacuum_link_static_identity_err: f64,
    ring6_active_link_hop_prob: f64,
    ring6_nonsinglet_g1_witness_val: usize,
    ring6_nonsinglet_g2_witness_val: usize,
    cyc_beats_tested: usize,
    ring6_cyc_norm_preserved_exact: bool,
    ring6_cyc_reversal_exact_zero: bool,
    ring6_cyc_all_vertex_gauss_preserved_exact: bool,
    ring6_cyc_max_float_norm_err: f64,
    ring6_cyc_max_float_rev_err: f64,
    ring4_unitarity_err: f64,
    ring4_all_vertex_gauss_comm_err: f64,
    ring4_cyc_norm_preserved_exact: bool,
    ring4_cyc_reversal_exact_zero: bool,
}

fn vec_max_diff_c(a: &[C64], b: &[C64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).abs())
        .fold(0.0_f64, f64::max)
}

type SparseC = Vec<(usize, C64)>;

fn sparse_compress(mut items: SparseC) -> SparseC {
    items.sort_by_key(|&(idx, _)| idx);
    let mut out: SparseC = Vec::with_capacity(items.len());
    for (idx, val) in items {
        if let Some(last) = out.last_mut() {
            if last.0 == idx {
                last.1 = last.1.add(val);
                continue;
            }
        }
        out.push((idx, val));
    }
    out.retain(|&(_, z)| z.norm_sq() > 1e-34);
    out
}

fn sparse_max_diff(a: &[(usize, C64)], b: &[(usize, C64)]) -> f64 {
    let mut i = 0usize;
    let mut j = 0usize;
    let mut m = 0.0_f64;
    while i < a.len() || j < b.len() {
        if i < a.len() && (j == b.len() || a[i].0 < b[j].0) {
            m = m.max(a[i].1.abs());
            i += 1;
        } else if j < b.len() && (i == a.len() || b[j].0 < a[i].0) {
            m = m.max(b[j].1.abs());
            j += 1;
        } else {
            m = m.max(a[i].1.sub(b[j].1).abs());
            i += 1;
            j += 1;
        }
    }
    m
}

impl RingSpec {
    fn sp_elec(&self, v: &[(usize, C64)], g_sq: f64, sign: f64) -> SparseC {
        v.iter()
            .map(|&(s, z)| {
                let e2 = self.total_elec_sq(s) as f64;
                (s, z.mul(C64::exp_i(sign * (-0.5 * g_sq * e2))))
            })
            .collect()
    }

    fn sp_hop_even(&self, v: &[(usize, C64)], theta: f64, sign: f64, bare: bool) -> SparseC {
        let c = C64::new(theta.cos(), 0.0);
        let is = C64::new(0.0, -sign * theta.sin());
        let mut raw = Vec::with_capacity(v.len() * 2);
        for &(s, z) in v {
            let t = if bare {
                self.tau_even_bare(s)
            } else {
                self.tau_even(s)
            };
            raw.push((s, z.mul(c)));
            raw.push((t, z.mul(is)));
        }
        sparse_compress(raw)
    }

    fn sp_hop_odd(&self, v: &[(usize, C64)], theta: f64, sign: f64) -> SparseC {
        let c = C64::new(theta.cos(), 0.0);
        let is = C64::new(0.0, -sign * theta.sin());
        let mut raw = Vec::with_capacity(v.len() * 2);
        for &(s, z) in v {
            let t = self.tau_odd(s);
            raw.push((s, z.mul(c)));
            raw.push((t, z.mul(is)));
        }
        sparse_compress(raw)
    }

    fn sp_plaq(&self, v: &[(usize, C64)], beta: f64, sign: f64) -> SparseC {
        let p0 = C64::exp_i(sign * (-2.0 * beta));
        let p1 = C64::exp_i(sign * beta);
        let a = p0.add(p1.scale(2.0)).scale(1.0 / 3.0);
        let b = p0.sub(p1).scale(1.0 / 3.0);
        let mut raw = Vec::with_capacity(v.len() * 3);
        for &(s, z) in v {
            raw.push((s, z.mul(a)));
            raw.push((self.sigma_plaq(s, 1), z.mul(b)));
            raw.push((self.sigma_plaq(s, 2), z.mul(b)));
        }
        sparse_compress(raw)
    }

    fn sp_canon(&self, v: &[(usize, C64)], te: f64, to: f64, g_sq: f64, beta: f64) -> SparseC {
        let v1 = self.sp_elec(v, g_sq, 1.0);
        let v2 = self.sp_hop_even(&v1, te, 1.0, false);
        let v3 = self.sp_hop_odd(&v2, to, 1.0);
        self.sp_plaq(&v3, beta, 1.0)
    }

    fn sp_canon_dag(&self, v: &[(usize, C64)], te: f64, to: f64, g_sq: f64, beta: f64) -> SparseC {
        let v1 = self.sp_plaq(v, beta, -1.0);
        let v2 = self.sp_hop_odd(&v1, to, -1.0);
        let v3 = self.sp_hop_even(&v2, te, -1.0, false);
        self.sp_elec(&v3, g_sq, -1.0)
    }

    fn sp_half(&self, v: &[(usize, C64)], te: f64, g_sq: f64) -> SparseC {
        let v1 = self.sp_elec(v, g_sq, 1.0);
        self.sp_hop_even(&v1, te, 1.0, false)
    }

    fn sp_half_dag(&self, v: &[(usize, C64)], te: f64, g_sq: f64) -> SparseC {
        let v1 = self.sp_hop_even(v, te, -1.0, false);
        self.sp_elec(&v1, g_sq, -1.0)
    }

    fn sp_site_proj(&self, v: &[(usize, C64)], v_proj: usize) -> SparseC {
        v.iter()
            .copied()
            .filter(|&(s, _)| self.decode_vertex(s) == v_proj)
            .collect()
    }

    fn sp_gauss(&self, v: &[(usize, C64)], vert: usize) -> SparseC {
        v.iter()
            .filter_map(|&(s, z)| {
                let g = self.gauss_val(vert, s) as f64;
                if g == 0.0 {
                    None
                } else {
                    Some((s, z.scale(g)))
                }
            })
            .collect()
    }
}

fn run_part1(smoke: bool) -> Part1Result {
    let ring6 = RingSpec::new(6);
    let ring4 = RingSpec::new(4);
    let theta_even = 0.65_f64;
    let theta_odd = 0.55_f64;
    let g_sq = 1.4_f64;
    let beta_plaq = 0.35_f64;
    let cyc_beats = if smoke { 3 } else { 6 };
    let zeta9_star_ring_exact = verify_zeta9_star_ring();

    // 1. Sparse unitarity, all-6-vertex Gauss commutation & matter-projector light-cone audit on 4374-dim 6-ring.
    // Note: on a 1D 6-ring the single closed Wilson loop U_plaq is a global weight-6 link operator
    // coupling antipodal link observables E_0 and E_3 in one beat, whereas genuinely local weight-4
    // plaquettes live in D >= 2 (as in the 2x4 3-plaquette strip in Part 2). Light-cone checks here
    // apply specifically to local matter projectors Pi_0 vs Pi_w.
    let stride6 = if smoke { 9 } else { 1 };
    let mut ring6_states_checked = 0usize;
    let mut ring6_unitarity_err = 0.0_f64;
    let mut ring6_all_vertex_gauss_comm_err = 0.0_f64;
    let mut ring6_half_beat_matter_lightcone_ge2_comm_err = 0.0_f64;
    let mut ring6_half_beat_inside_lightcone_comm = 0.0_f64;
    let mut ring6_full_beat_matter_lightcone_ge2_comm_err = 0.0_f64;

    for s in (0..ring6.dim).step_by(stride6) {
        ring6_states_checked += 1;
        let basis = vec![(s, C64::ONE)];
        let u_s = ring6.sp_canon(&basis, theta_even, theta_odd, g_sq, beta_plaq);
        let ud_u_s = ring6.sp_canon_dag(&u_s, theta_even, theta_odd, g_sq, beta_plaq);
        let ud_s = ring6.sp_canon_dag(&basis, theta_even, theta_odd, g_sq, beta_plaq);
        let u_ud_s = ring6.sp_canon(&ud_s, theta_even, theta_odd, g_sq, beta_plaq);
        ring6_unitarity_err = ring6_unitarity_err
            .max(sparse_max_diff(&ud_u_s, &basis))
            .max(sparse_max_diff(&u_ud_s, &basis));

        for v in 0..6 {
            let g_s = ring6.sp_gauss(&basis, v);
            let ug_s = ring6.sp_canon(&g_s, theta_even, theta_odd, g_sq, beta_plaq);
            let gu_s = ring6.sp_gauss(&u_s, v);
            ring6_all_vertex_gauss_comm_err =
                ring6_all_vertex_gauss_comm_err.max(sparse_max_diff(&ug_s, &gu_s));
        }

        // Strict 1-hop half-beat matter-projector light cone: [U_half^dag Pi_0 U_half, Pi_w] = 0 for w in {2,3,4,5}
        let uh_s = ring6.sp_half(&basis, theta_even, g_sq);
        let p0_uh_s = ring6.sp_site_proj(&uh_s, 0);
        let heis_half_s = ring6.sp_half_dag(&p0_uh_s, theta_even, g_sq);
        for w in 2..6 {
            let lhs = ring6.sp_site_proj(&heis_half_s, w);
            let pw_s = ring6.sp_site_proj(&basis, w);
            let uh_pw = ring6.sp_half(&pw_s, theta_even, g_sq);
            let p0_uh_pw = ring6.sp_site_proj(&uh_pw, 0);
            let rhs = ring6.sp_half_dag(&p0_uh_pw, theta_even, g_sq);
            ring6_half_beat_matter_lightcone_ge2_comm_err =
                ring6_half_beat_matter_lightcone_ge2_comm_err.max(sparse_max_diff(&lhs, &rhs));
        }
        // Inside matter light cone (w = 1)
        if ring6.decode_vertex(s) == 1 && s < 1200 {
            let lhs = ring6.sp_site_proj(&heis_half_s, 1);
            let pw_s = ring6.sp_site_proj(&basis, 1);
            let uh_pw = ring6.sp_half(&pw_s, theta_even, g_sq);
            let p0_uh_pw = ring6.sp_site_proj(&uh_pw, 0);
            let rhs = ring6.sp_half_dag(&p0_uh_pw, theta_even, g_sq);
            ring6_half_beat_inside_lightcone_comm =
                ring6_half_beat_inside_lightcone_comm.max(sparse_max_diff(&lhs, &rhs));
        }

        // Full brickwork beat matter-projector light cone: [U_canon^dag Pi_0 U_canon, Pi_w] = 0 for w in {2, 3} (dist >= 2)
        let p0_u_s = ring6.sp_site_proj(&u_s, 0);
        let heis_full_s = ring6.sp_canon_dag(&p0_u_s, theta_even, theta_odd, g_sq, beta_plaq);
        for w in [2usize, 3usize] {
            let lhs = ring6.sp_site_proj(&heis_full_s, w);
            let pw_s = ring6.sp_site_proj(&basis, w);
            let u_pw = ring6.sp_canon(&pw_s, theta_even, theta_odd, g_sq, beta_plaq);
            let p0_u_pw = ring6.sp_site_proj(&u_pw, 0);
            let rhs = ring6.sp_canon_dag(&p0_u_pw, theta_even, theta_odd, g_sq, beta_plaq);
            ring6_full_beat_matter_lightcone_ge2_comm_err =
                ring6_full_beat_matter_lightcone_ge2_comm_err.max(sparse_max_diff(&lhs, &rhs));
        }
    }

    let ring6_exhaustive_unitarity_err = if smoke {
        None
    } else {
        Some(ring6_unitarity_err)
    };
    let ring6_exhaustive_all_vertex_gauss_comm_err = if smoke {
        None
    } else {
        Some(ring6_all_vertex_gauss_comm_err)
    };
    let ring6_exhaustive_matter_lightcone_comm_err = if smoke {
        None
    } else {
        Some(
            ring6_half_beat_matter_lightcone_ge2_comm_err
                .max(ring6_full_beat_matter_lightcone_ge2_comm_err),
        )
    };

    // Bare-hop negative control on non-covariant even hop
    let b0 = vec![(0usize, C64::ONE)];
    let bare_u0 = ring6.sp_hop_even(&b0, theta_even, 1.0, true);
    let g0_0 = ring6.sp_gauss(&b0, 0);
    let bare_ug0 = ring6.sp_hop_even(&g0_0, theta_even, 1.0, true);
    let g0_bare_u0 = ring6.sp_gauss(&bare_u0, 0);
    let ring6_bare_control_gauss_violation = sparse_max_diff(&bare_ug0, &g0_bare_u0);

    // Vacuum-link static identity limit: theta_even = 0, theta_odd = 0, beta = 0 fixes vacuum-link
    // states (v, E = 0) as the identity I (does not reduce to nontrivial bare matter beat U)
    let mut ring6_vacuum_link_static_identity_err = 0.0_f64;
    for v in 0..6 {
        let s_vac = v * ring6.n_links_states;
        let bvac = vec![(s_vac, C64::ONE)];
        let out_vac = ring6.sp_canon(&bvac, 0.0, 0.0, g_sq, 0.0);
        ring6_vacuum_link_static_identity_err =
            ring6_vacuum_link_static_identity_err.max(sparse_max_diff(&out_vac, &bvac));
    }
    // Active link excitation prob from (0, E=0) -> (1, E_0=2) under U_half
    let uh_0 = ring6.sp_half(&b0, theta_even, g_sq);
    let target_s = ring6.tau_even(0);
    let ring6_active_link_hop_prob = uh_0
        .iter()
        .find(|&&(idx, _)| idx == target_s)
        .map(|&(_, z)| z.norm_sq())
        .unwrap_or(0.0);

    // Non-singlet colored witnesses on vertex 0:
    // s_g1: v=0, E_0=2 -> G_0 = (2 - 0 - 1) mod 3 = 1
    // s_g2: v=0, E_0=0 -> G_0 = (0 - 0 - 1) mod 3 = 2
    let ring6_nonsinglet_g1_witness_val = ring6.gauss_val(0, 2);
    let ring6_nonsinglet_g2_witness_val = ring6.gauss_val(0, 0);

    // 2. Exact NinthLoc6 (Z[zeta_9][1/6], zero floats) multi-site reversal & Gauss conservation on 6-ring.
    // Use a full non-Eisenstein initial amplitude (1 + zeta_9 - zeta_9^2 + zeta_9^5) on colored
    // non-singlet state s0 = 1 (v=0, E_0=1 -> G_0=0, G_1=2 != 0) to exercise all 6 Phi_9 slots!
    let cyc_init_amp_non_eisenstein = [1_i128, 1, -1, 0, 0, 1];
    let init_amp = NinthLoc6 {
        num: Ninth {
            c: cyc_init_amp_non_eisenstein,
        },
        e2: 0,
        e3: 0,
    };
    let init_norm_sq = init_amp.conj().mul(init_amp).normalize();
    let init_norm_c64 = init_norm_sq.to_c64();

    let s0_cyc = 1usize;
    let init_g: [usize; 6] = [
        ring6.gauss_val(0, s0_cyc),
        ring6.gauss_val(1, s0_cyc),
        ring6.gauss_val(2, s0_cyc),
        ring6.gauss_val(3, s0_cyc),
        ring6.gauss_val(4, s0_cyc),
        ring6.gauss_val(5, s0_cyc),
    ];
    let mut psi_cyc = vec![NinthLoc6::ZERO; ring6.dim];
    psi_cyc[s0_cyc] = init_amp;
    let mut ring6_cyc_norm_preserved_exact = true;
    let mut ring6_cyc_all_vertex_gauss_preserved_exact = true;
    let mut ring6_cyc_max_float_norm_err = 0.0_f64;

    for _ in 0..cyc_beats {
        psi_cyc = ring6.apply_cyc_canon(&psi_cyc, 1);
        let nsq = ring6.cyc_norm_sq(&psi_cyc);
        if !nsq.eq_exact(init_norm_sq) {
            ring6_cyc_norm_preserved_exact = false;
        }
        let nsq_c = nsq.to_c64();
        let ferr = (nsq_c.re - init_norm_c64.re).abs() + nsq_c.im.abs();
        ring6_cyc_max_float_norm_err = ring6_cyc_max_float_norm_err.max(ferr);
        for s in 0..ring6.dim {
            if psi_cyc[s].num != Ninth::ZERO {
                for v in 0..6 {
                    if ring6.gauss_val(v, s) != init_g[v] {
                        ring6_cyc_all_vertex_gauss_preserved_exact = false;
                    }
                }
            }
        }
    }
    for _ in 0..cyc_beats {
        psi_cyc = ring6.apply_cyc_canon_inv(&psi_cyc, 1);
    }
    let mut ring6_cyc_reversal_exact_zero = true;
    let mut ring6_cyc_max_float_rev_err = 0.0_f64;
    for s in 0..ring6.dim {
        let target = if s == s0_cyc {
            init_amp
        } else {
            NinthLoc6::ZERO
        };
        if !psi_cyc[s].eq_exact(target) {
            ring6_cyc_reversal_exact_zero = false;
        }
        let diff = psi_cyc[s].to_c64().sub(target.to_c64()).abs();
        ring6_cyc_max_float_rev_err = ring6_cyc_max_float_rev_err.max(diff);
    }

    // 3. Exhaustive 4-vertex closed-plaquette (324-dim) complex + exact non-Eisenstein NinthLoc6 check
    let mut ring4_unitarity_err = 0.0_f64;
    let mut ring4_all_vertex_gauss_comm_err = 0.0_f64;
    for s in 0..ring4.dim {
        let b4 = vec![(s, C64::ONE)];
        let u_s = ring4.sp_canon(&b4, theta_even, theta_odd, g_sq, beta_plaq);
        let ud_u_s = ring4.sp_canon_dag(&u_s, theta_even, theta_odd, g_sq, beta_plaq);
        let ud_s = ring4.sp_canon_dag(&b4, theta_even, theta_odd, g_sq, beta_plaq);
        let u_ud_s = ring4.sp_canon(&ud_s, theta_even, theta_odd, g_sq, beta_plaq);
        ring4_unitarity_err = ring4_unitarity_err
            .max(sparse_max_diff(&ud_u_s, &b4))
            .max(sparse_max_diff(&u_ud_s, &b4));
        for v in 0..4 {
            let g_s = ring4.sp_gauss(&b4, v);
            let ug_s = ring4.sp_canon(&g_s, theta_even, theta_odd, g_sq, beta_plaq);
            let gu_s = ring4.sp_gauss(&u_s, v);
            ring4_all_vertex_gauss_comm_err =
                ring4_all_vertex_gauss_comm_err.max(sparse_max_diff(&ug_s, &gu_s));
        }
    }

    let mut psi4_cyc = vec![NinthLoc6::ZERO; ring4.dim];
    psi4_cyc[1] = init_amp;
    let mut ring4_cyc_norm_preserved_exact = true;
    for _ in 0..cyc_beats {
        psi4_cyc = ring4.apply_cyc_canon(&psi4_cyc, 1);
        if !ring4.cyc_norm_sq(&psi4_cyc).eq_exact(init_norm_sq) {
            ring4_cyc_norm_preserved_exact = false;
        }
    }
    for _ in 0..cyc_beats {
        psi4_cyc = ring4.apply_cyc_canon_inv(&psi4_cyc, 1);
    }
    let ring4_cyc_reversal_exact_zero = (0..ring4.dim).all(|s| {
        let target = if s == 1 { init_amp } else { NinthLoc6::ZERO };
        psi4_cyc[s].eq_exact(target)
    });

    Part1Result {
        ring6_sites: 6,
        ring6_dim: ring6.dim,
        ring6_states_checked,
        ring4_sites: 4,
        ring4_dim: ring4.dim,
        theta_even,
        theta_odd,
        g_sq,
        beta_plaq,
        zeta9_star_ring_exact,
        cyc_init_amp_non_eisenstein,
        ring6_unitarity_err,
        ring6_all_vertex_gauss_comm_err,
        ring6_exhaustive_unitarity_err,
        ring6_exhaustive_all_vertex_gauss_comm_err,
        ring6_exhaustive_matter_lightcone_comm_err,
        ring6_bare_control_gauss_violation,
        ring6_half_beat_matter_lightcone_ge2_comm_err,
        ring6_half_beat_inside_lightcone_comm,
        ring6_full_beat_matter_lightcone_ge2_comm_err,
        ring6_vacuum_link_static_identity_err,
        ring6_active_link_hop_prob,
        ring6_nonsinglet_g1_witness_val,
        ring6_nonsinglet_g2_witness_val,
        cyc_beats_tested: cyc_beats,
        ring6_cyc_norm_preserved_exact,
        ring6_cyc_reversal_exact_zero,
        ring6_cyc_all_vertex_gauss_preserved_exact,
        ring6_cyc_max_float_norm_err,
        ring6_cyc_max_float_rev_err,
        ring4_unitarity_err,
        ring4_all_vertex_gauss_comm_err,
        ring4_cyc_norm_preserved_exact,
        ring4_cyc_reversal_exact_zero,
    }
}

// =================================================================================================
// BELL / CHSH / EBERHARD EXACT 9x9 BIPARTITE ARRIVAL-LOSS DENSITY MATRIX UTILITIES
// =================================================================================================

fn obs3_c(theta: f64) -> Vec<C64> {
    let mut m = vec![C64::ZERO; 9];
    m[0] = C64::ONE;
    m[4] = C64::new(theta.cos(), 0.0);
    m[5] = C64::new(theta.sin(), 0.0);
    m[7] = C64::new(theta.sin(), 0.0);
    m[8] = C64::new(-theta.cos(), 0.0);
    m
}

fn click_proj_a_c(x: f64) -> Vec<C64> {
    let inv = 1.0 / (1.0 + x * x);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(x * x * inv, 0.0);
    m[5] = C64::new(x * inv, 0.0);
    m[7] = C64::new(x * inv, 0.0);
    m[8] = C64::new(inv, 0.0);
    m
}

fn click_proj_b_c(y: f64) -> Vec<C64> {
    let inv = 1.0 / (1.0 + y * y);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(inv, 0.0);
    m[5] = C64::new(y * inv, 0.0);
    m[7] = C64::new(y * inv, 0.0);
    m[8] = C64::new(y * y * inv, 0.0);
    m
}

fn build_bell_rho9(eta: f64, v: f64) -> Vec<C64> {
    let mut r = vec![C64::ZERO; 81];
    r[0 * 9 + 0] = C64::new((1.0 - eta) * (1.0 - eta), 0.0);
    r[1 * 9 + 1] = C64::new(0.5 * (1.0 - eta) * eta, 0.0);
    r[2 * 9 + 2] = C64::new(0.5 * (1.0 - eta) * eta, 0.0);
    r[3 * 9 + 3] = C64::new(0.5 * eta * (1.0 - eta), 0.0);
    r[6 * 9 + 6] = C64::new(0.5 * eta * (1.0 - eta), 0.0);
    r[4 * 9 + 4] = C64::new(0.25 * eta * eta * (1.0 - v), 0.0);
    r[8 * 9 + 8] = C64::new(0.25 * eta * eta * (1.0 - v), 0.0);
    r[5 * 9 + 5] = C64::new(0.25 * eta * eta * (1.0 + v), 0.0);
    r[7 * 9 + 7] = C64::new(0.25 * eta * eta * (1.0 + v), 0.0);
    r[5 * 9 + 7] = C64::new(-0.5 * eta * eta * v, 0.0);
    r[7 * 9 + 5] = C64::new(-0.5 * eta * eta * v, 0.0);
    r
}

fn build_eberhard_rho9(eta: f64, r_param: f64) -> Vec<C64> {
    let den = 1.0 + r_param * r_param;
    let mut r = vec![C64::ZERO; 81];
    r[0 * 9 + 0] = C64::new((1.0 - eta) * (1.0 - eta), 0.0);
    r[1 * 9 + 1] = C64::new((1.0 - eta) * eta * r_param * r_param / den, 0.0);
    r[2 * 9 + 2] = C64::new((1.0 - eta) * eta / den, 0.0);
    r[3 * 9 + 3] = C64::new(eta * (1.0 - eta) / den, 0.0);
    r[6 * 9 + 6] = C64::new(eta * (1.0 - eta) * r_param * r_param / den, 0.0);
    r[5 * 9 + 5] = C64::new(eta * eta / den, 0.0);
    r[7 * 9 + 7] = C64::new(eta * eta * r_param * r_param / den, 0.0);
    r[5 * 9 + 7] = C64::new(-eta * eta * r_param / den, 0.0);
    r[7 * 9 + 5] = C64::new(-eta * eta * r_param / den, 0.0);
    r
}

struct BellEval {
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    p22_eberhard_r025: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
}

fn eval_bell_unconditioned(eta: f64, v: f64) -> BellEval {
    let rho = build_bell_rho9(eta, v);
    let tr = trace_c(&rho, 9);
    let rho_trace_err = (tr.re - 1.0).abs() + tr.im.abs();
    let eig = hermitian_eigh(&rho, 9);
    let rho_herm_err = eig.herm_err;
    let rho_min_eig = eig.evals[0];

    let a0 = obs3_c(0.0);
    let a1 = obs3_c(PI / 2.0);
    let b0 = obs3_c(5.0 * PI / 4.0);
    let b1 = obs3_c(3.0 * PI / 4.0);
    let mut id3 = vec![C64::ZERO; 9];
    id3[0] = C64::ONE;
    id3[4] = C64::ONE;
    id3[8] = C64::ONE;

    let exp_val = |a: &[C64], b: &[C64]| -> f64 {
        let ab = kron_c(a, 3, b, 3);
        trace_c(&mat_mul_c(&ab, &rho, 9), 9).re
    };

    let s_uncond_chsh = exp_val(&a0, &b0) + exp_val(&a0, &b1) + exp_val(&a1, &b0) - exp_val(&a1, &b1);

    // No-signaling: Alice marginal with Bob POVM sum (I+B)/2 + (I-B)/2 independent of Bob angle
    let m_id = exp_val(&a0, &id3);
    let mut no_signaling_err = (m_id - (1.0 - eta)).abs();
    for ang in [0.0_f64, 0.7, 3.0 * PI / 4.0, 5.0 * PI / 4.0] {
        let b = obs3_c(ang);
        let mut bp = vec![C64::ZERO; 9];
        let mut bm = vec![C64::ZERO; 9];
        for k in 0..9 {
            bp[k] = id3[k].add(b[k]).scale(0.5);
            bm[k] = id3[k].sub(b[k]).scale(0.5);
        }
        let m_sum = exp_val(&a0, &bp) + exp_val(&a0, &bm);
        no_signaling_err = no_signaling_err.max((m_sum - m_id).abs());
    }

    let eval_eb = |r_param: f64| -> (f64, f64) {
        let rho_eb = build_eberhard_rho9(eta, r_param);
        let u = r_param.sqrt();
        let ma1 = click_proj_a_c(0.0);
        let ma2 = click_proj_a_c(u);
        let mb1 = click_proj_b_c(0.0);
        let mb2 = click_proj_b_c(u);
        let tr_eb = |a: &[C64], b: &[C64]| -> f64 {
            let ab = kron_c(a, 3, b, 3);
            trace_c(&mat_mul_c(&ab, &rho_eb, 9), 9).re
        };
        let p11 = tr_eb(&ma1, &mb1);
        let p12 = tr_eb(&ma1, &mb2);
        let p21 = tr_eb(&ma2, &mb1);
        let p22 = tr_eb(&ma2, &mb2);
        let pa1 = tr_eb(&ma1, &id3);
        let pb1 = tr_eb(&id3, &mb1);
        (p11 + p12 + p21 - p22 - pa1 - pb1, p22)
    };

    let (j_eberhard_r025, p22_eberhard_r025) = eval_eb(0.25);
    let (j_eberhard_r005, _) = eval_eb(0.05);

    BellEval {
        s_uncond_chsh,
        j_eberhard_r025,
        j_eberhard_r005,
        p22_eberhard_r025,
        rho_trace_err,
        rho_herm_err,
        rho_min_eig,
        no_signaling_err,
    }
}

// =================================================================================================
// PART 2: CONTINUOUS-TIME exp(-i H t) RECEIVER-FREE, WAVEGUIDE-FREE, ZERO-BACKGROUND-CHARGE
//         (q_bg = 0 EVERYWHERE) COLOR-NEUTRAL MESON TRANSPORT (1D CHAIN, 3 NEGATIVE CONTROLS,
//         AND FINITE QUASI-1D 2x4 3-PLAQUETTE HARD-WALLED STRIP) FEEDING AN ANALYTIC V = 1
//         SPIN-FACTORIZED BIPARTITE CHANNEL
// =================================================================================================

struct DimerCheckRow {
    g_sq: f64,
    delta_bind_exact: f64,
    j_eff_schur: f64,
    p_bound_dimer_k_pi2: f64,
    p_bound_lower_bound: f64,
}

struct Meson1DRow {
    g_sq: f64,
    t_pred: f64,
    eta_at_t_pred: f64,
    s_uncond_chsh_at_t_pred: f64,
    j_eberhard_r025_at_t_pred: f64,
    j_eberhard_r005_at_t_pred: f64,
    t_eval: f64,
    eta_meson_bound_d1: f64,
    eta_meson_contact_d0: f64,
    p_bound_total: f64,
    p_dissoc_d_ge2: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    p22_eberhard_r025: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
    jacobi_resid: f64,
    eig_unitarity_err: f64,
}

struct SingleQuarkControlRow {
    g_sq: f64,
    t_scan_max: f64,
    t_peak: f64,
    eta_dst_peak: f64,
    prob_src_min: f64,
    prob_src_at_t_peak: f64,
    s_uncond_chsh_peak: f64,
    j_eberhard_r025_peak: f64,
}

struct IsotropicCrossControlRow {
    g_sq: f64,
    t_eval: f64,
    p_bound_total: f64,
    eta_east_arm: f64,
    max_arm_symmetry_err: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
}

struct Ladder2DRow {
    g_sq: f64,
    beta_magnetic: f64,
    t_eval: f64,
    eta_2d_col3_bound: f64,
    eta_2d_col3_d0: f64,
    p_bound_total: f64,
    p_dissoc_d_ge2: f64,
    norm_err: f64,
    reversal_err: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
}

struct Part2Result {
    chain_l: usize,
    chain_dim: usize,
    q_bg_all_zero: Vec<i32>,
    initial_dst_prob: f64,
    chain_gauss_all_sites_exact: bool,
    micro_l3_dim: usize,
    micro_l3_cov_gauss_comm_err: f64,
    micro_l3_bare_gauss_violation: f64,
    garg_mermin_threshold: f64,
    eberhard_threshold: f64,
    dimer_checks: Vec<DimerCheckRow>,
    meson_1d_sweep: Vec<Meson1DRow>,
    single_quark_control_sweep: Vec<SingleQuarkControlRow>,
    cross_2d_verts: usize,
    cross_2d_dim: usize,
    isotropic_cross_control_sweep: Vec<IsotropicCrossControlRow>,
    ladder_2d_verts: usize,
    ladder_2d_edges: usize,
    ladder_2d_plaquettes: usize,
    ladder_2d_gauss_dim: usize,
    ladder_2d_herm_err: f64,
    ladder_2d_gauss_closure_exact: bool,
    ladder_2d_sweep: Vec<Ladder2DRow>,
}

fn build_1d_meson_hamiltonian(l: usize, j_hop: f64, g_sq: f64) -> Vec<C64> {
    // Open chain L sites, q (+1) at x_q, qbar (-1) at x_a, q_bg = 0 EVERYWHERE.
    // Exact Gauss electric flux E_e = +1 on [x_q, x_a) or -1 on [x_a, x_q), 0 outside.
    // Total electric energy = (g^2 / 2) * |x_q - x_a|.
    let dim = l * l;
    let mut h = vec![C64::ZERO; dim * dim];
    for xq in 0..l {
        for xa in 0..l {
            let row = xq * l + xa;
            let dist = xq.abs_diff(xa) as f64;
            h[row * dim + row] = C64::new(0.5 * g_sq * dist, 0.0);
            if xq + 1 < l {
                let col = (xq + 1) * l + xa;
                h[row * dim + col] = C64::new(-j_hop, 0.0);
                h[col * dim + row] = C64::new(-j_hop, 0.0);
            }
            if xa + 1 < l {
                let col = xq * l + (xa + 1);
                h[row * dim + col] = C64::new(-j_hop, 0.0);
                h[col * dim + row] = C64::new(-j_hop, 0.0);
            }
        }
    }
    h
}

fn verify_1d_gauss_zero_qbg(l: usize) -> bool {
    for xq in 0..l {
        for xa in 0..l {
            let mut e_link = vec![0i32; l - 1];
            if xq < xa {
                for e in xq..xa {
                    e_link[e] = 1;
                }
            } else if xa < xq {
                for e in xa..xq {
                    e_link[e] = -1;
                }
            }
            for x in 0..l {
                let e_out = if x < l - 1 { e_link[x] } else { 0 };
                let e_in = if x > 0 { e_link[x - 1] } else { 0 };
                let charge = (if x == xq { 1 } else { 0 }) - (if x == xa { 1 } else { 0 });
                if e_out - e_in - charge != 0 {
                    return false;
                }
            }
        }
    }
    true
}

fn verify_micro_l3_unrestricted_gauss() -> (usize, f64, f64) {
    // Unrestricted 3-site, 2-link GF(3) q-qbar space: dim = 3 * 3 * 3 * 3 = 81 (singlet + colored non-singlet!)
    // idx = ((xq * 3 + xa) * 3 + e0) * 3 + e1
    let dim = 81usize;
    let mut h_cov = vec![C64::ZERO; dim * dim];
    let mut h_bare = vec![C64::ZERO; dim * dim];
    let g_sq = 2.0_f64;

    for xq in 0..3 {
        for xa in 0..3 {
            for e0 in 0..3 {
                for e1 in 0..3 {
                    let row = ((xq * 3 + xa) * 3 + e0) * 3 + e1;
                    let e_en = 0.5 * g_sq * ((elec_sq_gf3(e0) + elec_sq_gf3(e1)) as f64);
                    h_cov[row * dim + row] = C64::new(e_en, 0.0);
                    h_bare[row * dim + row] = C64::new(e_en, 0.0);

                    // q (+1) hops along edge 0 (0<->1) or edge 1 (1<->2):
                    // 0 -> 1 lowers e0 by 1 (mod 3), 1 -> 2 lowers e1 by 1 (mod 3)
                    if xq == 0 {
                        let e0_new = (e0 + 2) % 3;
                        let col_cov = ((1 * 3 + xa) * 3 + e0_new) * 3 + e1;
                        let col_bare = ((1 * 3 + xa) * 3 + e0) * 3 + e1;
                        h_cov[row * dim + col_cov] = C64::new(-1.0, 0.0);
                        h_cov[col_cov * dim + row] = C64::new(-1.0, 0.0);
                        h_bare[row * dim + col_bare] = C64::new(-1.0, 0.0);
                        h_bare[col_bare * dim + row] = C64::new(-1.0, 0.0);
                    }
                    if xq == 1 {
                        let e1_new = (e1 + 2) % 3;
                        let col_cov = ((2 * 3 + xa) * 3 + e0) * 3 + e1_new;
                        let col_bare = ((2 * 3 + xa) * 3 + e0) * 3 + e1;
                        h_cov[row * dim + col_cov] = C64::new(-1.0, 0.0);
                        h_cov[col_cov * dim + row] = C64::new(-1.0, 0.0);
                        h_bare[row * dim + col_bare] = C64::new(-1.0, 0.0);
                        h_bare[col_bare * dim + row] = C64::new(-1.0, 0.0);
                    }
                    // qbar (-1) hops along edge 0 (0<->1) or edge 1 (1<->2):
                    // 0 -> 1 raises e0 by 1 (mod 3), 1 -> 2 raises e1 by 1 (mod 3)
                    if xa == 0 {
                        let e0_new = (e0 + 1) % 3;
                        let col_cov = ((xq * 3 + 1) * 3 + e0_new) * 3 + e1;
                        let col_bare = ((xq * 3 + 1) * 3 + e0) * 3 + e1;
                        h_cov[row * dim + col_cov] = C64::new(-1.0, 0.0);
                        h_cov[col_cov * dim + row] = C64::new(-1.0, 0.0);
                        h_bare[row * dim + col_bare] = C64::new(-1.0, 0.0);
                        h_bare[col_bare * dim + row] = C64::new(-1.0, 0.0);
                    }
                    if xa == 1 {
                        let e1_new = (e1 + 1) % 3;
                        let col_cov = ((xq * 3 + 2) * 3 + e0) * 3 + e1_new;
                        let col_bare = ((xq * 3 + 2) * 3 + e0) * 3 + e1;
                        h_cov[row * dim + col_cov] = C64::new(-1.0, 0.0);
                        h_cov[col_cov * dim + row] = C64::new(-1.0, 0.0);
                        h_bare[row * dim + col_bare] = C64::new(-1.0, 0.0);
                        h_bare[col_bare * dim + row] = C64::new(-1.0, 0.0);
                    }
                }
            }
        }
    }

    let mut max_cov_err = 0.0_f64;
    let mut max_bare_viol = 0.0_f64;
    for v in 0..3 {
        let mut g_diag = vec![0.0_f64; dim];
        for xq in 0..3 {
            for xa in 0..3 {
                for e0 in 0..3 {
                    for e1 in 0..3 {
                        let idx = ((xq * 3 + xa) * 3 + e0) * 3 + e1;
                        let e_out = if v == 0 {
                            e0
                        } else if v == 1 {
                            e1
                        } else {
                            0
                        };
                        let e_in = if v == 1 {
                            e0
                        } else if v == 2 {
                            e1
                        } else {
                            0
                        };
                        let nq = if xq == v { 1 } else { 0 };
                        let na = if xa == v { 1 } else { 0 };
                        g_diag[idx] = ((e_out + 6 - e_in + na - nq) % 3) as f64;
                    }
                }
            }
        }
        for i in 0..dim {
            for j in 0..dim {
                let dg = g_diag[j] - g_diag[i];
                let c_cov = h_cov[i * dim + j].scale(dg).abs();
                let c_bare = h_bare[i * dim + j].scale(dg).abs();
                if c_cov > max_cov_err {
                    max_cov_err = c_cov;
                }
                if c_bare > max_bare_viol {
                    max_bare_viol = c_bare;
                }
            }
        }
    }
    (dim, max_cov_err, max_bare_viol)
}

fn build_1d_meson_initial_packet(l: usize) -> Vec<C64> {
    // Compact color-neutral d=0 meson packet launched from interior left region x in {1..5}
    // centered at x_src = 3.0, width sigma = 1.35, ballistic CM momentum K = pi/2, vacuum links E = 0.
    let mut psi = vec![C64::ZERO; l * l];
    let mut norm_sq = 0.0_f64;
    for x in 1..=5 {
        let dx = (x as f64) - 3.0;
        let env = (-0.5 * dx * dx / (1.35 * 1.35)).exp();
        let amp = C64::exp_i(0.5 * PI * (x as f64)).scale(env);
        psi[x * l + x] = amp;
        norm_sq += amp.norm_sq();
    }
    let inv = 1.0 / norm_sq.sqrt();
    for z in &mut psi {
        *z = z.scale(inv);
    }
    psi
}

fn build_1d_single_quark_hamiltonian(l: usize, x_src: usize, j_hop: f64, g_sq: f64) -> Vec<C64> {
    // Source-only neutralizing charge q_bg[x_src] = -1, ZERO receiver anchor charge.
    // Confining string energy = (g^2 / 2) * |x - x_src|.
    let mut h = vec![C64::ZERO; l * l];
    for x in 0..l {
        let dist = x.abs_diff(x_src) as f64;
        h[x * l + x] = C64::new(0.5 * g_sq * dist, 0.0);
        if x + 1 < l {
            h[x * l + (x + 1)] = C64::new(-j_hop, 0.0);
            h[(x + 1) * l + x] = C64::new(-j_hop, 0.0);
        }
    }
    h
}

fn build_1d_single_quark_initial_packet(l: usize) -> Vec<C64> {
    let mut psi = vec![C64::ZERO; l];
    let mut norm_sq = 0.0_f64;
    for x in 1..=5 {
        let dx = (x as f64) - 3.0;
        let env = (-0.5 * dx * dx / (1.35 * 1.35)).exp();
        let amp = C64::exp_i(0.5 * PI * (x as f64)).scale(env);
        psi[x] = amp;
        norm_sq += amp.norm_sq();
    }
    let inv = 1.0 / norm_sq.sqrt();
    for z in &mut psi {
        *z = z.scale(inv);
    }
    psi
}

// 9-vertex 2D 4-arm symmetric cross (center=0, N=(1,2), E=(3,4), S=(5,6), W=(7,8)), q_bg=0 everywhere!
fn cross_dist(a: usize, b: usize) -> usize {
    const ADJ: [&[usize]; 9] = [
        &[1, 3, 5, 7], // 0: center
        &[0, 2],       // 1: N1
        &[1],          // 2: N2
        &[0, 4],       // 3: E1
        &[3],          // 4: E2
        &[0, 6],       // 5: S1
        &[5],          // 6: S2
        &[0, 8],       // 7: W1
        &[7],          // 8: W2
    ];
    let mut dist = [99usize; 9];
    dist[a] = 0;
    let mut queue = vec![a];
    let mut head = 0;
    while head < queue.len() {
        let u = queue[head];
        head += 1;
        for &w in ADJ[u] {
            if dist[w] > dist[u] + 1 {
                dist[w] = dist[u] + 1;
                queue.push(w);
            }
        }
    }
    dist[b]
}

fn build_cross_meson_hamiltonian(j_hop: f64, g_sq: f64) -> Vec<C64> {
    const EDGES: [(usize, usize); 8] = [
        (0, 1),
        (1, 2),
        (0, 3),
        (3, 4),
        (0, 5),
        (5, 6),
        (0, 7),
        (7, 8),
    ];
    let n = 9usize;
    let dim = n * n;
    let mut h = vec![C64::ZERO; dim * dim];
    for vq in 0..n {
        for va in 0..n {
            let row = vq * n + va;
            let d = cross_dist(vq, va) as f64;
            h[row * dim + row] = C64::new(0.5 * g_sq * d, 0.0);
        }
    }
    for &(u, w) in &EDGES {
        for va in 0..n {
            let r1 = u * n + va;
            let c1 = w * n + va;
            h[r1 * dim + c1] = C64::new(-j_hop, 0.0);
            h[c1 * dim + r1] = C64::new(-j_hop, 0.0);
        }
        for vq in 0..n {
            let r1 = vq * n + u;
            let c1 = vq * n + w;
            h[r1 * dim + c1] = C64::new(-j_hop, 0.0);
            h[c1 * dim + r1] = C64::new(-j_hop, 0.0);
        }
    }
    h
}

// =================================================================================================
// QUASI-1D 2-ROW HARD-WALLED 2x4 3-PLAQUETTE STRIP (8 VERTICES, 10 EDGES, 3 SQUARE PLAQUETTES,
// q_bg = 0 EVERYWHERE) WITH OPEN-BOUNDARY REVIVAL (NOT OPEN-PLANE 2D COLLIMATION WITHOUT WALLS).
// Exact full GF(3) Gauss Hilbert space: dim = 8 * 8 * 27 = 1728 (zero truncation)
// =================================================================================================

struct Ladder2D {
    // Vertices v = 2*x + y (x in 0..4, y in 0..2), 8 vertices.
    // Edges (10):
    //   0: (0,0)->(1,0), 1: (1,0)->(2,0), 2: (2,0)->(3,0)  [bottom rail, tree]
    //   3: (0,1)->(1,1), 4: (1,1)->(2,1), 5: (2,1)->(3,1)  [top rail, co-tree -> E_3, E_4, E_5]
    //   6: (0,0)->(0,1), 7: (1,0)->(1,1), 8: (2,0)->(2,1), 9: (3,0)->(3,1) [rungs, tree]
    // State index: ((vq * 8 + va) * 27) + (e3 + 3*e4 + 9*e5)
    dim: usize,
    links: Vec<[usize; 10]>,
    edges: [(usize, usize); 10],
    plaq_edges: [[(usize, usize); 4]; 3], // (edge_idx, delta_mod3)
}

impl Ladder2D {
    fn new() -> Self {
        let edges: [(usize, usize); 10] = [
            (0, 2), // e0: (0,0)->(1,0)
            (2, 4), // e1: (1,0)->(2,0)
            (4, 6), // e2: (2,0)->(3,0)
            (1, 3), // e3: (0,1)->(1,1)
            (3, 5), // e4: (1,1)->(2,1)
            (5, 7), // e5: (2,1)->(3,1)
            (0, 1), // e6: (0,0)->(0,1)
            (2, 3), // e7: (1,0)->(1,1)
            (4, 5), // e8: (2,0)->(2,1)
            (6, 7), // e9: (3,0)->(3,1)
        ];
        // Plaquette p in {0,1,2}: +e_p (bottom), +e_{6+p+1} (right rung), -e_{3+p} (top), -e_{6+p} (left rung)
        let plaq_edges: [[(usize, usize); 4]; 3] = [
            [(0, 1), (7, 1), (3, 2), (6, 2)],
            [(1, 1), (8, 1), (4, 2), (7, 2)],
            [(2, 1), (9, 1), (5, 2), (8, 2)],
        ];
        let dim = 8 * 8 * 27;
        let mut links = vec![[0usize; 10]; dim];
        for vq in 0..8 {
            for va in 0..8 {
                let mut q_vert = [0usize; 8];
                q_vert[vq] = (q_vert[vq] + 1) % 3;
                q_vert[va] = (q_vert[va] + 2) % 3;
                for m in 0..27 {
                    let e3 = m % 3;
                    let e4 = (m / 3) % 3;
                    let e5 = (m / 9) % 3;
                    // Solve exact Gauss law at top vertices 1, 3, 5, 7 -> determines rungs e6, e7, e8, e9:
                    // At v=1 (0,1): E_3 - E_6 = q_1 => E_6 = E_3 - q_1
                    let e6 = (e3 + 3 - q_vert[1]) % 3;
                    // At v=3 (1,1): E_4 - E_3 - E_7 = q_3 => E_7 = E_4 - E_3 - q_3
                    let e7 = (e4 + 6 - e3 - q_vert[3]) % 3;
                    // At v=5 (2,1): E_5 - E_4 - E_8 = q_5 => E_8 = E_5 - E_4 - q_5
                    let e8 = (e5 + 6 - e4 - q_vert[5]) % 3;
                    // At v=7 (3,1): -E_5 - E_9 = q_7 => E_9 = -E_5 - q_7
                    let e9 = (6 - e5 - q_vert[7]) % 3;
                    // Now solve bottom vertices 0, 2, 4 -> determines bottom rail e0, e1, e2:
                    // At v=0 (0,0): E_0 + E_6 = q_0 => E_0 = q_0 - E_6
                    let e0 = (q_vert[0] + 3 - e6) % 3;
                    // At v=2 (1,0): E_1 + E_7 - E_0 = q_2 => E_1 = q_2 + E_0 - E_7
                    let e1 = (q_vert[2] + e0 + 3 - e7) % 3;
                    // At v=4 (2,0): E_2 + E_8 - E_1 = q_4 => E_2 = q_4 + E_1 - E_8
                    let e2 = (q_vert[4] + e1 + 3 - e8) % 3;
                    // Check v=6 (3,0): E_9 - E_2 = q_6 automatically since sum q_v = 0 mod 3!
                    assert_eq!((e9 + 3 - e2) % 3, q_vert[6]);
                    let idx = (vq * 8 + va) * 27 + m;
                    links[idx] = [e0, e1, e2, e3, e4, e5, e6, e7, e8, e9];
                }
            }
        }
        Self {
            dim,
            links,
            edges,
            plaq_edges,
        }
    }

    #[inline]
    fn idx(&self, vq: usize, va: usize, e3: usize, e4: usize, e5: usize) -> usize {
        (vq * 8 + va) * 27 + (e3 + 3 * e4 + 9 * e5)
    }

    fn verify_gauss_all(&self) -> bool {
        for vq in 0..8 {
            for va in 0..8 {
                for m in 0..27 {
                    let s = (vq * 8 + va) * 27 + m;
                    let e = self.links[s];
                    for v in 0..8 {
                        let mut div = 0usize;
                        for (ei, &(u, w)) in self.edges.iter().enumerate() {
                            if u == v {
                                div = (div + e[ei]) % 3;
                            } else if w == v {
                                div = (div + 3 - e[ei]) % 3;
                            }
                        }
                        let qv = ((if v == vq { 1 } else { 0 }) + 3 - (if v == va { 1 } else { 0 })) % 3;
                        if div != qv {
                            return false;
                        }
                    }
                }
            }
        }
        true
    }

    fn build_sparse_h(&self, j_hop: f64, g_sq: f64, beta: f64) -> Vec<Vec<(usize, f64)>> {
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::with_capacity(14); self.dim];
        for vq in 0..8 {
            for va in 0..8 {
                for m in 0..27 {
                    let s = (vq * 8 + va) * 27 + m;
                    let e = self.links[s];
                    let e2: usize = e.iter().map(|&val| elec_sq_gf3(val)).sum();
                    rows[s].push((s, 0.5 * g_sq * (e2 as f64)));

                    // Magnetic plaquettes -beta (P_p + P_p^dag)
                    if beta != 0.0 {
                        for p in 0..3 {
                            for &dir in &[1usize, 2usize] {
                                let mut e_new = e;
                                for &(ei, d) in &self.plaq_edges[p] {
                                    let shift = (d * dir) % 3;
                                    e_new[ei] = (e_new[ei] + shift) % 3;
                                }
                                let col = self.idx(vq, va, e_new[3], e_new[4], e_new[5]);
                                debug_assert_eq!(self.links[col], e_new);
                                rows[s].push((col, -beta));
                            }
                        }
                    }

                    // Covariant hopping of q (+1) along all 10 edges
                    for (ei, &(u, w)) in self.edges.iter().enumerate() {
                        if vq == u {
                            // q: u -> w lowers E_ei by 1 (mod 3)
                            let mut e_new = e;
                            e_new[ei] = (e_new[ei] + 2) % 3;
                            let col = self.idx(w, va, e_new[3], e_new[4], e_new[5]);
                            debug_assert_eq!(self.links[col], e_new);
                            rows[s].push((col, -j_hop));
                        } else if vq == w {
                            // q: w -> u raises E_ei by 1 (mod 3)
                            let mut e_new = e;
                            e_new[ei] = (e_new[ei] + 1) % 3;
                            let col = self.idx(u, va, e_new[3], e_new[4], e_new[5]);
                            debug_assert_eq!(self.links[col], e_new);
                            rows[s].push((col, -j_hop));
                        }
                    }

                    // Covariant hopping of qbar (-1) along all 10 edges
                    for (ei, &(u, w)) in self.edges.iter().enumerate() {
                        if va == u {
                            // qbar: u -> w raises E_ei by 1 (mod 3)
                            let mut e_new = e;
                            e_new[ei] = (e_new[ei] + 1) % 3;
                            let col = self.idx(vq, w, e_new[3], e_new[4], e_new[5]);
                            debug_assert_eq!(self.links[col], e_new);
                            rows[s].push((col, -j_hop));
                        } else if va == w {
                            // qbar: w -> u lowers E_ei by 1 (mod 3)
                            let mut e_new = e;
                            e_new[ei] = (e_new[ei] + 2) % 3;
                            let col = self.idx(vq, u, e_new[3], e_new[4], e_new[5]);
                            debug_assert_eq!(self.links[col], e_new);
                            rows[s].push((col, -j_hop));
                        }
                    }
                }
            }
        }
        rows
    }

    fn vertex_graph_dist(u: usize, w: usize) -> usize {
        let xu = u / 2;
        let yu = u % 2;
        let xw = w / 2;
        let yw = w % 2;
        xu.abs_diff(xw) + yu.abs_diff(yw)
    }
}

fn run_part2(smoke: bool) -> Part2Result {
    let chain_l = 13usize;
    let chain_dim = chain_l * chain_l;
    let j_hop = 1.0_f64;
    let q_bg_all_zero = vec![0i32; chain_l];
    let chain_gauss_all_sites_exact = verify_1d_gauss_zero_qbg(chain_l);
    let (micro_l3_dim, micro_l3_cov_gauss_comm_err, micro_l3_bare_gauss_violation) =
        verify_micro_l3_unrestricted_gauss();

    let garg_mermin_threshold = 2.0 * (2.0_f64.sqrt() - 1.0);
    let eberhard_threshold = 2.0 / 3.0;

    // 1. Exact 3x3 relative-coordinate dimer checks at K = pi/2 matching Lean Theorem 3
    let g_grid: Vec<f64> = if smoke {
        vec![0.0, 40.0]
    } else {
        vec![0.0, 2.0, 5.0, 7.5, 10.0, 20.0, 40.0]
    };

    let mut dimer_checks = Vec::new();
    for &g_sq in &g_grid {
        let delta = 0.5 * g_sq;
        let ck = 2.0 * j_hop * (PI / 4.0).cos(); // sqrt(2) * J at K = pi/2
        let mut h3 = vec![C64::ZERO; 9];
        h3[0 * 3 + 1] = C64::new(-ck, 0.0);
        h3[1 * 3 + 0] = C64::new(-ck, 0.0);
        h3[0 * 3 + 2] = C64::new(-ck, 0.0);
        h3[2 * 3 + 0] = C64::new(-ck, 0.0);
        h3[1 * 3 + 1] = C64::new(delta, 0.0);
        h3[2 * 3 + 2] = C64::new(delta, 0.0);
        let eig3 = hermitian_eigh(&h3, 3);
        let delta_bind_exact = eig3.evals[1] - eig3.evals[0];
        let p_bound_dimer_k_pi2 = eig3.evecs[0 * 3 + 0].norm_sq();
        let j_eff_schur = if g_sq > 0.0 {
            4.0 * j_hop * j_hop / g_sq
        } else {
            0.0
        };
        let p_bound_lower_bound = if g_sq > 0.0 {
            (1.0 - 16.0 * j_hop * j_hop / (g_sq * g_sq)).max(0.0)
        } else {
            0.5
        };
        dimer_checks.push(DimerCheckRow {
            g_sq,
            delta_bind_exact,
            j_eff_schur,
            p_bound_dimer_k_pi2,
            p_bound_lower_bound,
        });
    }

    // 2. Receiver-free q_bg = 0 everywhere 1D meson transport sweep (L = 13, W_dst = {7,8,9,10,11,12})
    let psi0_1d = build_1d_meson_initial_packet(chain_l);
    let initial_dst_prob: f64 = (7usize..=12)
        .flat_map(|xq| (7usize..=12).map(move |xa| (xq, xa)))
        .map(|(xq, xa)| psi0_1d[xq * chain_l + xa].norm_sq())
        .sum();

    let mut meson_1d_sweep = Vec::new();
    for &g_sq in &g_grid {
        let h_1d = build_1d_meson_hamiltonian(chain_l, j_hop, g_sq);
        let eig = hermitian_eigh(&h_1d, chain_dim);

        // Evaluate BOTH:
        // (a) Fixed analytic ballistic prediction t_pred (zero post-hoc scanning):
        //     - For g^2 > 0: t_pred = 6.5 * g^2 / (8 J^2) from exact Schur group velocity v_g = 2 J_eff.
        //     - For g^2 = 0: t_pred = 6.5 / (2 J) = 3.25 from free-particle group velocity v_g = 2 J.
        // (b) Narrow peak scan around t_pred ([0.80*t_pred, 1.25*t_pred] for g^2 > 0, and full
        //     [0.2, 12.0] scan for unconfined g^2 = 0 to give the negative control its best peak).
        let t_pred = if g_sq == 0.0 {
            6.5 / (2.0 * j_hop)
        } else {
            6.5 * g_sq / (8.0 * j_hop * j_hop)
        };
        let psi_pred = evolve_exact(&eig, &psi0_1d, t_pred);
        let mut eta_at_t_pred = 0.0_f64;
        for xq in 7usize..=12 {
            for xa in 7usize..=12 {
                if xq.abs_diff(xa) <= 1 {
                    eta_at_t_pred += psi_pred[xq * chain_l + xa].norm_sq();
                }
            }
        }
        let bell_pred = eval_bell_unconditioned(eta_at_t_pred, 1.0);

        let (t_lo, t_hi, n_scan) = if g_sq == 0.0 {
            (0.2_f64, 12.0_f64, 120usize)
        } else {
            (0.80 * t_pred, 1.25 * t_pred, 46usize)
        };

        let mut best_t = t_lo;
        let mut best_eta = -1.0_f64;
        let mut best_psi = Vec::new();
        for step in 0..n_scan {
            let frac = if n_scan > 1 {
                (step as f64) / ((n_scan - 1) as f64)
            } else {
                0.0
            };
            let t = t_lo + frac * (t_hi - t_lo);
            let psi_t = evolve_exact(&eig, &psi0_1d, t);
            let mut eta_d1 = 0.0_f64;
            for xq in 7usize..=12 {
                for xa in 7usize..=12 {
                    if xq.abs_diff(xa) <= 1 {
                        eta_d1 += psi_t[xq * chain_l + xa].norm_sq();
                    }
                }
            }
            if eta_d1 > best_eta {
                best_eta = eta_d1;
                best_t = t;
                best_psi = psi_t;
            }
        }

        let mut eta_d0 = 0.0_f64;
        let mut p_bound_total = 0.0_f64;
        let mut p_dissoc_d_ge2 = 0.0_f64;
        for xq in 0..chain_l {
            for xa in 0..chain_l {
                let p = best_psi[xq * chain_l + xa].norm_sq();
                if xq.abs_diff(xa) <= 1 {
                    p_bound_total += p;
                } else {
                    p_dissoc_d_ge2 += p;
                }
                if xq == xa && (7..=12).contains(&xq) {
                    eta_d0 += p;
                }
            }
        }

        let bell = eval_bell_unconditioned(best_eta, 1.0);
        meson_1d_sweep.push(Meson1DRow {
            g_sq,
            t_pred,
            eta_at_t_pred,
            s_uncond_chsh_at_t_pred: bell_pred.s_uncond_chsh,
            j_eberhard_r025_at_t_pred: bell_pred.j_eberhard_r025,
            j_eberhard_r005_at_t_pred: bell_pred.j_eberhard_r005,
            t_eval: best_t,
            eta_meson_bound_d1: best_eta,
            eta_meson_contact_d0: eta_d0,
            p_bound_total,
            p_dissoc_d_ge2,
            s_uncond_chsh: bell.s_uncond_chsh,
            j_eberhard_r025: bell.j_eberhard_r025,
            j_eberhard_r005: bell.j_eberhard_r005,
            p22_eberhard_r025: bell.p22_eberhard_r025,
            rho_trace_err: bell.rho_trace_err,
            rho_herm_err: bell.rho_herm_err,
            rho_min_eig: bell.rho_min_eig,
            no_signaling_err: bell.no_signaling_err,
            jacobi_resid: eig.max_resid,
            eig_unitarity_err: eig.unitarity_err,
        });
    }

    // 3. Negative Control #2: Single colored quark with source-only q_bg[3] = -1, ZERO receiver anchor.
    // Scan each g^2 over the single quark's OWN peak arrival window [0.2, t_scan_max]:
    // - At g^2 = 0 (free quark, zero confining potential), verify ballistic arrival (eta_dst_peak > 0.85,
    //   proving zero hidden potential barrier).
    // - At confining g^2 >= 5, verify all-time source trapping (prob_src_min > 0.93 and
    //   eta_dst_peak < 5e-3 for g^2 >= 5, strengthening to prob_src_min > 0.98 and
    //   eta_dst_peak < 1e-3 for g^2 >= 10, with S < 2 and J < 0 across the entire scan window).
    let psi0_sq = build_1d_single_quark_initial_packet(chain_l);
    let mut single_quark_control_sweep = Vec::new();
    for (idx, &g_sq) in g_grid.iter().enumerate() {
        let h_sq = build_1d_single_quark_hamiltonian(chain_l, 3, j_hop, g_sq);
        let eig_sq = hermitian_eigh(&h_sq, chain_l);
        let t_scan_max = 12.0_f64.max(1.5 * meson_1d_sweep[idx].t_eval);
        let n_scan_sq = 240usize;
        let mut t_peak = 0.2_f64;
        let mut eta_dst_peak = -1.0_f64;
        let mut prob_src_min = 2.0_f64;
        let mut prob_src_at_t_peak = 0.0_f64;
        for step in 0..n_scan_sq {
            let frac = (step as f64) / ((n_scan_sq - 1) as f64);
            let t = 0.2 + frac * (t_scan_max - 0.2);
            let psi_t = evolve_exact(&eig_sq, &psi0_sq, t);
            let p_src: f64 = (1..=5).map(|x| psi_t[x].norm_sq()).sum();
            let p_dst: f64 = (7..=12).map(|x| psi_t[x].norm_sq()).sum();
            if p_src < prob_src_min {
                prob_src_min = p_src;
            }
            if p_dst > eta_dst_peak {
                eta_dst_peak = p_dst;
                t_peak = t;
                prob_src_at_t_peak = p_src;
            }
        }
        let bell = eval_bell_unconditioned(eta_dst_peak, 1.0);
        single_quark_control_sweep.push(SingleQuarkControlRow {
            g_sq,
            t_scan_max,
            t_peak,
            eta_dst_peak,
            prob_src_min,
            prob_src_at_t_peak,
            s_uncond_chsh_peak: bell.s_uncond_chsh,
            j_eberhard_r025_peak: bell.j_eberhard_r025,
        });
    }

    // 4. Negative Control #3: Isotropic k_cm = 0 bound meson on 9-vertex 2D 4-arm cross (q_bg = 0 everywhere!)
    let cross_g_grid: Vec<f64> = if smoke {
        vec![0.0, 20.0]
    } else {
        vec![0.0, 10.0, 20.0, 40.0]
    };
    let mut psi0_cross = vec![C64::ZERO; 81];
    psi0_cross[0] = C64::ONE; // |center, center> isotropic k = 0
    let mut isotropic_cross_control_sweep = Vec::new();
    for &g_sq in &cross_g_grid {
        let h_cross = build_cross_meson_hamiltonian(j_hop, g_sq);
        let eig_cross = hermitian_eigh(&h_cross, 81);
        let t_max = if g_sq == 0.0 {
            6.0
        } else {
            1.5 * g_sq / (j_hop * j_hop)
        };
        let mut best_t = 0.0_f64;
        let mut best_east = -1.0_f64;
        let mut best_sym_err = 0.0_f64;
        let mut best_p_bound = 0.0_f64;
        for step in 1..=60 {
            let t = t_max * (step as f64) / 60.0;
            let psi_t = evolve_exact(&eig_cross, &psi0_cross, t);
            let arm_prob = |arm: &[usize]| -> f64 {
                let mut acc = 0.0_f64;
                for &vq in arm {
                    for &va in arm {
                        if cross_dist(vq, va) <= 1 {
                            acc += psi_t[vq * 9 + va].norm_sq();
                        }
                    }
                }
                acc
            };
            let pn = arm_prob(&[1, 2]);
            let pe = arm_prob(&[3, 4]);
            let ps = arm_prob(&[5, 6]);
            let pw = arm_prob(&[7, 8]);
            if pe > best_east {
                best_east = pe;
                best_t = t;
                best_sym_err = (pn - pe).abs().max((ps - pe).abs()).max((pw - pe).abs());
                let mut pb = 0.0_f64;
                for vq in 0..9 {
                    for va in 0..9 {
                        if cross_dist(vq, va) <= 1 {
                            pb += psi_t[vq * 9 + va].norm_sq();
                        }
                    }
                }
                best_p_bound = pb;
            }
        }
        let bell = eval_bell_unconditioned(best_east, 1.0);
        isotropic_cross_control_sweep.push(IsotropicCrossControlRow {
            g_sq,
            t_eval: best_t,
            p_bound_total: best_p_bound,
            eta_east_arm: best_east,
            max_arm_symmetry_err: best_sym_err,
            s_uncond_chsh: bell.s_uncond_chsh,
            j_eberhard_r025: bell.j_eberhard_r025,
        });
    }

    // 5. Finite quasi-1D 2-row hard-walled 2x4 3-plaquette strip (8 vertices, 10 edges, 3 square
    //    plaquettes, exact full GF(3) Gauss dim = 1728, q_bg = 0 EVERYWHERE, active magnetic
    //    plaquettes beta = 0.25) demonstrating dynamical GF(3) plaquette confinement with
    //    open-boundary revival (not open-plane 2D collimation without strip boundaries)
    let ladder = Ladder2D::new();
    let ladder_2d_gauss_closure_exact = ladder.verify_gauss_all();
    let beta_mag = 0.25_f64;

    // Verify exact Hermiticity of sparse H_2D at g_sq = 20.0
    let rows_check = ladder.build_sparse_h(j_hop, 20.0, beta_mag);
    let mut ladder_2d_herm_err = 0.0_f64;
    for r in 0..ladder.dim {
        for &(c, val) in &rows_check[r] {
            let mut found = 0.0_f64;
            for &(c2, val2) in &rows_check[c] {
                if c2 == r {
                    found += val2;
                }
            }
            let diff = (val - found).abs();
            if diff > ladder_2d_herm_err {
                ladder_2d_herm_err = diff;
            }
        }
    }

    // Initial state on column x = 0: k_y = 0 color-neutral bound meson with E = 0 vacuum links:
    // (|(0,0),(0,0), E=0> + |(0,1),(0,1), E=0>) / sqrt(2)
    let mut psi0_2d = vec![C64::ZERO; ladder.dim];
    let inv_sqrt2 = 0.5_f64.sqrt();
    psi0_2d[ladder.idx(0, 0, 0, 0, 0)] = C64::new(inv_sqrt2, 0.0);
    psi0_2d[ladder.idx(1, 1, 0, 0, 0)] = C64::new(inv_sqrt2, 0.0);

    let ladder_g_grid: Vec<f64> = if smoke {
        vec![0.0, 20.0]
    } else {
        vec![0.0, 12.0, 20.0]
    };

    let mut ladder_2d_sweep = Vec::new();
    for &g_sq in &ladder_g_grid {
        let rows = ladder.build_sparse_h(j_hop, g_sq, beta_mag);
        let matvec = |x: &[C64], y: &mut [C64]| {
            for r in 0..ladder.dim {
                let mut acc = C64::ZERO;
                for &(c, val) in &rows[r] {
                    acc = acc.add(x[c].scale(val));
                }
                y[r] = acc;
            }
        };
        // Gershgorin spectral bracket for exact Chebyshev evolution:
        // E_min >= -6 J - 6 beta, E_max <= 5 g^2 + 6 J + 6 beta (10 links max energy 5 g^2)
        let e_min = -6.0 * j_hop - 6.0 * beta_mag;
        let e_max = 5.0 * g_sq + 6.0 * j_hop + 6.0 * beta_mag;

        // On the open 2x4 3-plaquette ladder, the effective 4-column bound-meson operator has
        // spectrum (-1 +- sqrt(2), +-1) * J_eff, whose constructive transfer revival to column x=3
        // occurs near tau = 2 * pi -> t_target = 2 * pi / J_eff = pi * g^2 / 2.
        let (final_t, psi_t) = if g_sq == 0.0 {
            let mut cur = psi0_2d.clone();
            let dt = 0.5_f64;
            let mut best_t = dt;
            let mut best_p = -1.0_f64;
            let mut best_vec = Vec::new();
            for k in 1..=12 {
                cur = sparse_chebyshev_evolve(&matvec, &cur, dt, e_min, e_max);
                let mut eta_col3 = 0.0_f64;
                for vq in [6usize, 7usize] {
                    for va in [6usize, 7usize] {
                        let base = (vq * 8 + va) * 27;
                        for m in 0..27 {
                            eta_col3 += cur[base + m].norm_sq();
                        }
                    }
                }
                if eta_col3 > best_p {
                    best_p = eta_col3;
                    best_t = (k as f64) * dt;
                    best_vec = cur.clone();
                }
            }
            (best_t, best_vec)
        } else {
            let j_eff = 4.0 * j_hop * j_hop / g_sq;
            let t_center = 2.0 * PI / j_eff;
            let t_start = 1.00 * t_center;
            let t_end = 1.18 * t_center;
            let n_sub = 9usize;
            let dt_sub = (t_end - t_start) / (n_sub as f64);
            let mut cur = sparse_chebyshev_evolve(&matvec, &psi0_2d, t_start, e_min, e_max);
            let mut best_t = t_start;
            let mut best_p = -1.0_f64;
            let mut best_vec = cur.clone();
            for k in 0..=n_sub {
                if k > 0 {
                    cur = sparse_chebyshev_evolve(&matvec, &cur, dt_sub, e_min, e_max);
                }
                let mut eta_col3 = 0.0_f64;
                for vq in [6usize, 7usize] {
                    for va in [6usize, 7usize] {
                        let base = (vq * 8 + va) * 27;
                        for m in 0..27 {
                            eta_col3 += cur[base + m].norm_sq();
                        }
                    }
                }
                if eta_col3 > best_p {
                    best_p = eta_col3;
                    best_t = t_start + (k as f64) * dt_sub;
                    best_vec = cur.clone();
                }
            }
            (best_t, best_vec)
        };

        let norm_sq: f64 = psi_t.iter().map(|z| z.norm_sq()).sum();
        let norm_err = (norm_sq - 1.0).abs();

        // Exact backward unitary reversal check U(-t) U(t) |psi_0> == |psi_0>
        let psi_back = sparse_chebyshev_evolve(&matvec, &psi_t, -final_t, e_min, e_max);
        let reversal_err = vec_max_diff_c(&psi_back, &psi0_2d);

        let mut eta_2d_col3_bound = 0.0_f64;
        let mut eta_2d_col3_d0 = 0.0_f64;
        let mut p_bound_total = 0.0_f64;
        let mut p_dissoc_d_ge2 = 0.0_f64;
        for vq in 0..8 {
            for va in 0..8 {
                let d = Ladder2D::vertex_graph_dist(vq, va);
                let base = (vq * 8 + va) * 27;
                let mut p_pair = 0.0_f64;
                for m in 0..27 {
                    p_pair += psi_t[base + m].norm_sq();
                }
                if d <= 1 {
                    p_bound_total += p_pair;
                } else {
                    p_dissoc_d_ge2 += p_pair;
                }
                if (vq == 6 || vq == 7) && (va == 6 || va == 7) {
                    eta_2d_col3_bound += p_pair; // dist between 6 and 7 is <= 1
                    if vq == va {
                        eta_2d_col3_d0 += p_pair;
                    }
                }
            }
        }

        let bell = eval_bell_unconditioned(eta_2d_col3_bound, 1.0);
        ladder_2d_sweep.push(Ladder2DRow {
            g_sq,
            beta_magnetic: beta_mag,
            t_eval: final_t,
            eta_2d_col3_bound,
            eta_2d_col3_d0,
            p_bound_total,
            p_dissoc_d_ge2,
            norm_err,
            reversal_err,
            s_uncond_chsh: bell.s_uncond_chsh,
            j_eberhard_r025: bell.j_eberhard_r025,
        });
    }

    Part2Result {
        chain_l,
        chain_dim,
        q_bg_all_zero,
        initial_dst_prob,
        chain_gauss_all_sites_exact,
        micro_l3_dim,
        micro_l3_cov_gauss_comm_err,
        micro_l3_bare_gauss_violation,
        garg_mermin_threshold,
        eberhard_threshold,
        dimer_checks,
        meson_1d_sweep,
        single_quark_control_sweep,
        cross_2d_verts: 9,
        cross_2d_dim: 81,
        isotropic_cross_control_sweep,
        ladder_2d_verts: 8,
        ladder_2d_edges: 10,
        ladder_2d_plaquettes: 3,
        ladder_2d_gauss_dim: ladder.dim,
        ladder_2d_herm_err,
        ladder_2d_gauss_closure_exact,
        ladder_2d_sweep,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES, CLEAN DETERMINISTIC FORMATTING)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        panic!("Non-finite f64 encountered in JSON serialization: {v}");
    }
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() < 1e-4 || v.abs() >= 1e7 {
        format!("{v:.15e}")
    } else {
        format!("{v:.15}")
    }
}

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

fn fmt_i32_vec(v: &[i32]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_i128_slice(v: &[i128]) -> String {
    let parts: Vec<String> = v.iter().map(|x| x.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn build_json(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result) -> String {
    let mut s = String::with_capacity(20480);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    s.push_str("  \"part1_canonical_multi_site_link_beat\": {\n");
    s.push_str(&format!("    \"ring6_sites\": {},\n", p1.ring6_sites));
    s.push_str(&format!("    \"ring6_dim\": {},\n", p1.ring6_dim));
    s.push_str(&format!(
        "    \"ring6_states_checked\": {},\n",
        p1.ring6_states_checked
    ));
    s.push_str(&format!("    \"ring4_sites\": {},\n", p1.ring4_sites));
    s.push_str(&format!("    \"ring4_dim\": {},\n", p1.ring4_dim));
    s.push_str(&format!("    \"theta_even\": {},\n", fmt_f64(p1.theta_even)));
    s.push_str(&format!("    \"theta_odd\": {},\n", fmt_f64(p1.theta_odd)));
    s.push_str(&format!("    \"g_sq\": {},\n", fmt_f64(p1.g_sq)));
    s.push_str(&format!("    \"beta_plaq\": {},\n", fmt_f64(p1.beta_plaq)));
    s.push_str(&format!(
        "    \"zeta9_star_ring_exact\": {},\n",
        p1.zeta9_star_ring_exact
    ));
    s.push_str(&format!(
        "    \"cyc_init_amp_non_eisenstein\": {},\n",
        fmt_i128_slice(&p1.cyc_init_amp_non_eisenstein)
    ));
    s.push_str(&format!(
        "    \"ring6_unitarity_err\": {},\n",
        fmt_f64(p1.ring6_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"ring6_all_vertex_gauss_comm_err\": {},\n",
        fmt_f64(p1.ring6_all_vertex_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_exhaustive_unitarity_err\": {},\n",
        fmt_opt_f64(p1.ring6_exhaustive_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"ring6_exhaustive_all_vertex_gauss_comm_err\": {},\n",
        fmt_opt_f64(p1.ring6_exhaustive_all_vertex_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_exhaustive_matter_lightcone_comm_err\": {},\n",
        fmt_opt_f64(p1.ring6_exhaustive_matter_lightcone_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_bare_control_gauss_violation\": {},\n",
        fmt_f64(p1.ring6_bare_control_gauss_violation)
    ));
    s.push_str(&format!(
        "    \"ring6_half_beat_matter_lightcone_ge2_comm_err\": {},\n",
        fmt_f64(p1.ring6_half_beat_matter_lightcone_ge2_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_half_beat_inside_lightcone_comm\": {},\n",
        fmt_f64(p1.ring6_half_beat_inside_lightcone_comm)
    ));
    s.push_str(&format!(
        "    \"ring6_full_beat_matter_lightcone_ge2_comm_err\": {},\n",
        fmt_f64(p1.ring6_full_beat_matter_lightcone_ge2_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_vacuum_link_static_identity_err\": {},\n",
        fmt_f64(p1.ring6_vacuum_link_static_identity_err)
    ));
    s.push_str(&format!(
        "    \"ring6_active_link_hop_prob\": {},\n",
        fmt_f64(p1.ring6_active_link_hop_prob)
    ));
    s.push_str(&format!(
        "    \"ring6_nonsinglet_g1_witness_val\": {},\n",
        p1.ring6_nonsinglet_g1_witness_val
    ));
    s.push_str(&format!(
        "    \"ring6_nonsinglet_g2_witness_val\": {},\n",
        p1.ring6_nonsinglet_g2_witness_val
    ));
    s.push_str(&format!(
        "    \"cyc_beats_tested\": {},\n",
        p1.cyc_beats_tested
    ));
    s.push_str(&format!(
        "    \"ring6_cyc_norm_preserved_exact\": {},\n",
        p1.ring6_cyc_norm_preserved_exact
    ));
    s.push_str(&format!(
        "    \"ring6_cyc_reversal_exact_zero\": {},\n",
        p1.ring6_cyc_reversal_exact_zero
    ));
    s.push_str(&format!(
        "    \"ring6_cyc_all_vertex_gauss_preserved_exact\": {},\n",
        p1.ring6_cyc_all_vertex_gauss_preserved_exact
    ));
    s.push_str(&format!(
        "    \"ring6_cyc_max_float_norm_err\": {},\n",
        fmt_f64(p1.ring6_cyc_max_float_norm_err)
    ));
    s.push_str(&format!(
        "    \"ring6_cyc_max_float_rev_err\": {},\n",
        fmt_f64(p1.ring6_cyc_max_float_rev_err)
    ));
    s.push_str(&format!(
        "    \"ring4_unitarity_err\": {},\n",
        fmt_f64(p1.ring4_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"ring4_all_vertex_gauss_comm_err\": {},\n",
        fmt_f64(p1.ring4_all_vertex_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"ring4_cyc_norm_preserved_exact\": {},\n",
        p1.ring4_cyc_norm_preserved_exact
    ));
    s.push_str(&format!(
        "    \"ring4_cyc_reversal_exact_zero\": {}\n",
        p1.ring4_cyc_reversal_exact_zero
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_autonomous_meson_bell_transport\": {\n");
    s.push_str(&format!("    \"chain_l\": {},\n", p2.chain_l));
    s.push_str(&format!("    \"chain_dim\": {},\n", p2.chain_dim));
    s.push_str(&format!(
        "    \"q_bg_all_zero\": {},\n",
        fmt_i32_vec(&p2.q_bg_all_zero)
    ));
    s.push_str(&format!(
        "    \"initial_dst_prob\": {},\n",
        fmt_f64(p2.initial_dst_prob)
    ));
    s.push_str(&format!(
        "    \"chain_gauss_all_sites_exact\": {},\n",
        p2.chain_gauss_all_sites_exact
    ));
    s.push_str(&format!("    \"micro_l3_dim\": {},\n", p2.micro_l3_dim));
    s.push_str(&format!(
        "    \"micro_l3_cov_gauss_comm_err\": {},\n",
        fmt_f64(p2.micro_l3_cov_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"micro_l3_bare_gauss_violation\": {},\n",
        fmt_f64(p2.micro_l3_bare_gauss_violation)
    ));
    s.push_str(&format!(
        "    \"garg_mermin_threshold\": {},\n",
        fmt_f64(p2.garg_mermin_threshold)
    ));
    s.push_str(&format!(
        "    \"eberhard_threshold\": {},\n",
        fmt_f64(p2.eberhard_threshold)
    ));

    s.push_str("    \"dimer_checks\": [\n");
    for (idx, row) in p2.dimer_checks.iter().enumerate() {
        let comma = if idx + 1 < p2.dimer_checks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"delta_bind_exact\": {}, \"j_eff_schur\": {}, \"p_bound_dimer_k_pi2\": {}, \"p_bound_lower_bound\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.delta_bind_exact),
            fmt_f64(row.j_eff_schur),
            fmt_f64(row.p_bound_dimer_k_pi2),
            fmt_f64(row.p_bound_lower_bound),
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"meson_1d_sweep\": [\n");
    for (idx, row) in p2.meson_1d_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.meson_1d_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_pred\": {}, \"eta_at_t_pred\": {}, \"s_uncond_chsh_at_t_pred\": {}, \"j_eberhard_r025_at_t_pred\": {}, \"j_eberhard_r005_at_t_pred\": {}, \"t_eval\": {}, \"eta_meson_bound_d1\": {}, \"eta_meson_contact_d0\": {}, \"p_bound_total\": {}, \"p_dissoc_d_ge2\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}, \"j_eberhard_r005\": {}, \"p22_eberhard_r025\": {}, \"rho_trace_err\": {}, \"rho_herm_err\": {}, \"rho_min_eig\": {}, \"no_signaling_err\": {}, \"jacobi_resid\": {}, \"eig_unitarity_err\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.t_pred),
            fmt_f64(row.eta_at_t_pred),
            fmt_f64(row.s_uncond_chsh_at_t_pred),
            fmt_f64(row.j_eberhard_r025_at_t_pred),
            fmt_f64(row.j_eberhard_r005_at_t_pred),
            fmt_f64(row.t_eval),
            fmt_f64(row.eta_meson_bound_d1),
            fmt_f64(row.eta_meson_contact_d0),
            fmt_f64(row.p_bound_total),
            fmt_f64(row.p_dissoc_d_ge2),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
            fmt_f64(row.j_eberhard_r005),
            fmt_f64(row.p22_eberhard_r025),
            fmt_f64(row.rho_trace_err),
            fmt_f64(row.rho_herm_err),
            fmt_f64(row.rho_min_eig),
            fmt_f64(row.no_signaling_err),
            fmt_f64(row.jacobi_resid),
            fmt_f64(row.eig_unitarity_err),
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"single_quark_control_sweep\": [\n");
    for (idx, row) in p2.single_quark_control_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.single_quark_control_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_scan_max\": {}, \"t_peak\": {}, \"eta_dst_peak\": {}, \"prob_src_min\": {}, \"prob_src_at_t_peak\": {}, \"s_uncond_chsh_peak\": {}, \"j_eberhard_r025_peak\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.t_scan_max),
            fmt_f64(row.t_peak),
            fmt_f64(row.eta_dst_peak),
            fmt_f64(row.prob_src_min),
            fmt_f64(row.prob_src_at_t_peak),
            fmt_f64(row.s_uncond_chsh_peak),
            fmt_f64(row.j_eberhard_r025_peak),
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!("    \"cross_2d_verts\": {},\n", p2.cross_2d_verts));
    s.push_str(&format!("    \"cross_2d_dim\": {},\n", p2.cross_2d_dim));
    s.push_str("    \"isotropic_cross_control_sweep\": [\n");
    for (idx, row) in p2.isotropic_cross_control_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.isotropic_cross_control_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"t_eval\": {}, \"p_bound_total\": {}, \"eta_east_arm\": {}, \"max_arm_symmetry_err\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.t_eval),
            fmt_f64(row.p_bound_total),
            fmt_f64(row.eta_east_arm),
            fmt_f64(row.max_arm_symmetry_err),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!("    \"ladder_2d_verts\": {},\n", p2.ladder_2d_verts));
    s.push_str(&format!("    \"ladder_2d_edges\": {},\n", p2.ladder_2d_edges));
    s.push_str(&format!(
        "    \"ladder_2d_plaquettes\": {},\n",
        p2.ladder_2d_plaquettes
    ));
    s.push_str(&format!(
        "    \"ladder_2d_gauss_dim\": {},\n",
        p2.ladder_2d_gauss_dim
    ));
    s.push_str(&format!(
        "    \"ladder_2d_herm_err\": {},\n",
        fmt_f64(p2.ladder_2d_herm_err)
    ));
    s.push_str(&format!(
        "    \"ladder_2d_gauss_closure_exact\": {},\n",
        p2.ladder_2d_gauss_closure_exact
    ));
    s.push_str("    \"ladder_2d_sweep\": [\n");
    for (idx, row) in p2.ladder_2d_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.ladder_2d_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"beta_magnetic\": {}, \"t_eval\": {}, \"eta_2d_col3_bound\": {}, \"eta_2d_col3_d0\": {}, \"p_bound_total\": {}, \"p_dissoc_d_ge2\": {}, \"norm_err\": {}, \"reversal_err\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.beta_magnetic),
            fmt_f64(row.t_eval),
            fmt_f64(row.eta_2d_col3_bound),
            fmt_f64(row.eta_2d_col3_d0),
            fmt_f64(row.p_bound_total),
            fmt_f64(row.p_dissoc_d_ge2),
            fmt_f64(row.norm_err),
            fmt_f64(row.reversal_err),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic scope
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/CanonicalLinkRuleAndAutonomousBell.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/canonical-link-autonomous-bell-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Part 1 verifies a single-particle discrete brickwork link-bearing QCA where the 1D 6-ring closed Wilson loop U_plaq is a global weight-6 link operator (matter-projector light cone holds strictly while local weight-4 plaquettes require D >= 2) and theta_even = theta_odd = beta = 0 is the vacuum-link static identity limit rather than nontrivial bare U. Part 2 runs continuous-time exp(-i H t) spinless one-arm arrival dynamics with q_bg = 0 everywhere feeding an analytic V = 1 spin-factorized bipartite channel, and its 2x4 3-plaquette lattice is a finite quasi-1D 2-row hard-walled strip with open-boundary revival rather than open-plane 2D collimation without boundaries. Explicit Tier C boundaries remain: (1) dynamical spin-entanglement decoherence beyond the analytic V = 1 spin-factorized channel, (2) directed momentum collimation in open-plane D >= 2 beyond the isotropic eta_iso <= 1 / (2 D) <= 1/4 < 2/3 dilution floor, (3) unmodified 0-link bare U line-parity freezing (Z_2^216, eta = 1/16), and (4) full infinite-dimensional continuum 3+1D SU(3) QCD meson and hadron scattering.\"\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i >= args.len() {
                    panic!("--mode requires an argument");
                }
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                if i >= args.len() {
                    panic!("--out requires a path");
                }
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => panic!("Unsupported CLI argument: {other}"),
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "full" => false,
        "smoke" => true,
        other => panic!("Unsupported mode '{other}' (expected 'full' or 'smoke')"),
    };

    let t0 = Instant::now();
    let p1 = run_part1(smoke);
    let p2 = run_part2(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(&mode, wall_ms, &p1, &p2);
    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write JSON output");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_zeta9_non_eisenstein_star_ring() {
        assert!(verify_zeta9_star_ring());
    }

    #[test]
    fn test_part1_canonical_multi_site_link_beat_and_cyclotomic_reversal() {
        let p1 = run_part1(true);
        assert_eq!(p1.ring6_dim, 4374);
        assert_eq!(p1.ring6_states_checked, 486);
        assert!(p1.ring6_exhaustive_unitarity_err.is_none());
        assert!(p1.ring6_exhaustive_all_vertex_gauss_comm_err.is_none());
        assert!(p1.ring6_exhaustive_matter_lightcone_comm_err.is_none());
        assert!(p1.zeta9_star_ring_exact);
        assert_eq!(p1.ring4_dim, 324);
        assert!(p1.ring6_unitarity_err < 1e-14);
        assert!(p1.ring6_all_vertex_gauss_comm_err < 1e-14);
        assert!(p1.ring6_bare_control_gauss_violation > 0.5);
        assert_eq!(p1.ring6_half_beat_matter_lightcone_ge2_comm_err, 0.0);
        assert!(p1.ring6_half_beat_inside_lightcone_comm > 0.1);
        assert_eq!(p1.ring6_full_beat_matter_lightcone_ge2_comm_err, 0.0);
        assert_eq!(p1.ring6_vacuum_link_static_identity_err, 0.0);
        assert!((p1.ring6_active_link_hop_prob - p1.theta_even.sin().powi(2)).abs() < 1e-14);
        assert_eq!(p1.ring6_nonsinglet_g1_witness_val, 1);
        assert_eq!(p1.ring6_nonsinglet_g2_witness_val, 2);
        assert!(p1.ring6_cyc_norm_preserved_exact);
        assert!(p1.ring6_cyc_reversal_exact_zero);
        assert!(p1.ring6_cyc_all_vertex_gauss_preserved_exact);
        assert!(p1.ring4_unitarity_err < 1e-14);
        assert!(p1.ring4_all_vertex_gauss_comm_err < 1e-14);
        assert!(p1.ring4_cyc_norm_preserved_exact);
        assert!(p1.ring4_cyc_reversal_exact_zero);
    }

    #[test]
    fn test_part2_receiver_free_meson_bell_violation_vs_unconfined_control() {
        let p2 = run_part2(true);
        assert!(p2.chain_gauss_all_sites_exact);
        assert_eq!(p2.initial_dst_prob, 0.0);
        assert!(p2.micro_l3_cov_gauss_comm_err < 1e-14);
        assert!(p2.micro_l3_bare_gauss_violation > 0.5);

        let g0 = &p2.meson_1d_sweep[0];
        let g40 = p2.meson_1d_sweep.last().expect("nonempty sweep");
        assert!(g0.eta_meson_bound_d1 < 0.5);
        assert!(g0.s_uncond_chsh < 2.0);
        assert!(g0.j_eberhard_r025 < 0.0);
        assert!(g0.s_uncond_chsh_at_t_pred < 2.0);
        assert!(g0.j_eberhard_r025_at_t_pred < 0.0);

        assert!(g40.eta_at_t_pred > 0.85);
        assert!(g40.s_uncond_chsh_at_t_pred > 2.20);
        assert!(g40.j_eberhard_r025_at_t_pred > 0.01);
        assert!(g40.eta_meson_bound_d1 > 0.90);
        assert!(g40.p_bound_total > 0.98);
        assert!(g40.s_uncond_chsh > 2.50);
        assert!(g40.j_eberhard_r025 > 0.02);
        assert!(g40.p22_eberhard_r025.abs() < 1e-14);
        assert!(g40.rho_trace_err < 1e-14);
        assert!(g40.rho_herm_err < 1e-14);
        assert!(g40.rho_min_eig > -1e-13);
        assert!(g40.no_signaling_err < 1e-14);
    }

    #[test]
    fn test_negative_control_single_colored_quark_free_vs_confined() {
        let p2 = run_part2(true);
        let sq_g0 = &p2.single_quark_control_sweep[0];
        let sq_g40 = p2
            .single_quark_control_sweep
            .last()
            .expect("nonempty single-quark sweep");
        // Free single quark (g^2 = 0) reaches destination ballistically (zero hidden barrier)
        assert!(sq_g0.eta_dst_peak > 0.85);
        // Confined single quark (g^2 = 40) stays trapped at source for ALL scanned times
        assert!(sq_g40.prob_src_min > 0.98);
        assert!(sq_g40.eta_dst_peak < 1e-3);
        assert!(sq_g40.s_uncond_chsh_peak < 2.0);
        assert!(sq_g40.j_eberhard_r025_peak < 0.0);
    }

    #[test]
    fn test_negative_control_isotropic_2d_cross_dilution_bound() {
        let p2 = run_part2(true);
        for row in &p2.isotropic_cross_control_sweep {
            assert!(row.eta_east_arm <= 0.25 + 1e-12);
            assert!(row.max_arm_symmetry_err < 1e-13);
            assert!(row.s_uncond_chsh < 2.0);
            assert!(row.j_eberhard_r025 < 0.0);
        }
        let c_hi = p2
            .isotropic_cross_control_sweep
            .last()
            .expect("nonempty cross sweep");
        assert!(c_hi.p_bound_total > 0.95);
    }

    #[test]
    fn test_2d_three_plaquette_zero_qbg_meson_transport() {
        let p2 = run_part2(true);
        assert_eq!(p2.ladder_2d_gauss_dim, 1728);
        assert!(p2.ladder_2d_gauss_closure_exact);
        assert!(p2.ladder_2d_herm_err < 1e-14);
        let l_g0 = &p2.ladder_2d_sweep[0];
        let l_g20 = p2.ladder_2d_sweep.last().expect("nonempty 2d sweep");
        assert!(l_g0.s_uncond_chsh < 2.0);
        assert!(l_g0.j_eberhard_r025 < 0.0);
        assert!(l_g20.eta_2d_col3_bound > 0.84);
        assert!(l_g20.p_bound_total > 0.95);
        assert!(l_g20.norm_err < 1e-12);
        assert!(l_g20.reversal_err < 1e-11);
        assert!(l_g20.s_uncond_chsh > 2.05);
        assert!(l_g20.j_eberhard_r025 > 0.01);
    }

    #[test]
    fn test_dimer_binding_gap_and_lower_bound() {
        let p2 = run_part2(true);
        for row in &p2.dimer_checks {
            if row.g_sq > 0.0 {
                assert!(row.delta_bind_exact >= 0.5 * row.g_sq - 1e-12);
                assert!(row.p_bound_dimer_k_pi2 >= row.p_bound_lower_bound - 1e-12);
            } else {
                assert!((row.p_bound_dimer_k_pi2 - 0.5).abs() < 1e-12);
            }
        }
    }
}
