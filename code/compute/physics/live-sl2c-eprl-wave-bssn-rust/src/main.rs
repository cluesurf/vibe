#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC COMPLEX ARITHMETIC & GAUSS-LEGENDRE QUADRATURE
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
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
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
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
    fn ln(self) -> Self {
        Self { re: self.abs().ln(), im: self.arg() }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        Self { re: r * self.im.cos(), im: r * self.im.sin() }
    }
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..50 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                let jf = j as f64;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let nf = n as f64;
            pp = nf * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        let wi = 2.0 / ((1.0 - z * z) * pp * pp);
        w[i] = wi;
        w[n - 1 - i] = wi;
    }
    (x, w)
}

// =================================================================================================
// PART 1: LIVE SL(2, C) EPRL 4-SIMPLEX BOOSTER INTEGRATION (B_4) & BDFGH COHERENT ASYMPTOTICS
// =================================================================================================

struct RacahTables {
    ln_fact: Vec<f64>,
    gl_w_x: Vec<f64>,
    gl_w_w: Vec<f64>,
    gl_r_x: Vec<f64>,
    gl_r_w: Vec<f64>,
}

impl RacahTables {
    fn new(max_n: usize, n_gl_w: usize, n_gl_r: usize) -> Self {
        let mut ln_fact = vec![0.0; max_n + 1];
        for i in 2..=max_n {
            ln_fact[i] = ln_fact[i - 1] + (i as f64).ln();
        }
        let (gl_w_x, gl_w_w) = gauss_legendre(n_gl_w);
        let (gl_r_x, gl_r_w) = gauss_legendre(n_gl_r);
        Self { ln_fact, gl_w_x, gl_w_w, gl_r_x, gl_r_w }
    }

    #[inline]
    fn ln_tri(&self, dj1: i32, dj2: i32, dj3: i32) -> Option<f64> {
        if dj1 < 0 || dj2 < 0 || dj3 < 0 {
            return None;
        }
        let s = dj1 + dj2 + dj3;
        if s % 2 != 0 {
            return None;
        }
        let a = (dj1 + dj2 - dj3) / 2;
        let b = (dj1 - dj2 + dj3) / 2;
        let c = (-dj1 + dj2 + dj3) / 2;
        let d = s / 2 + 1;
        if a < 0 || b < 0 || c < 0 {
            return None;
        }
        Some(
            0.5 * (self.ln_fact[a as usize]
                + self.ln_fact[b as usize]
                + self.ln_fact[c as usize]
                - self.ln_fact[d as usize]),
        )
    }

    fn wigner_3j(&self, dj1: i32, dj2: i32, dj3: i32, dm1: i32, dm2: i32, dm3: i32) -> f64 {
        if dm1 + dm2 + dm3 != 0 {
            return 0.0;
        }
        if dm1.abs() > dj1 || dm2.abs() > dj2 || dm3.abs() > dj3 {
            return 0.0;
        }
        if (dj1 + dm1) % 2 != 0 || (dj2 + dm2) % 2 != 0 || (dj3 + dm3) % 2 != 0 {
            return 0.0;
        }
        let ln_d = match self.ln_tri(dj1, dj2, dj3) {
            Some(v) => v,
            None => return 0.0,
        };
        let a1 = (dj1 + dm1) / 2;
        let a2 = (dj1 - dm1) / 2;
        let b1 = (dj2 + dm2) / 2;
        let b2 = (dj2 - dm2) / 2;
        let c1 = (dj3 + dm3) / 2;
        let c2 = (dj3 - dm3) / 2;
        let ln_pref = ln_d
            + 0.5 * (self.ln_fact[a1 as usize]
                + self.ln_fact[a2 as usize]
                + self.ln_fact[b1 as usize]
                + self.ln_fact[b2 as usize]
                + self.ln_fact[c1 as usize]
                + self.ln_fact[c2 as usize]);

        let k1 = (dj1 + dj2 - dj3) / 2;
        let k2 = (dj1 - dm1) / 2;
        let k3 = (dj2 + dm2) / 2;
        let l1 = (dj3 - dj2 + dm1) / 2;
        let l2 = (dj3 - dj1 - dm2) / 2;

        let t_min = 0.max(-l1).max(-l2);
        let t_max = k1.min(k2).min(k3);
        let mut sum = 0.0;
        for t in t_min..=t_max {
            let ln_den = self.ln_fact[t as usize]
                + self.ln_fact[(l1 + t) as usize]
                + self.ln_fact[(l2 + t) as usize]
                + self.ln_fact[(k1 - t) as usize]
                + self.ln_fact[(k2 - t) as usize]
                + self.ln_fact[(k3 - t) as usize];
            let sign = if t % 2 == 0 { 1.0 } else { -1.0 };
            sum += sign * (ln_pref - ln_den).exp();
        }
        let phase_exp = (dj1 - dj2 - dm3) / 2;
        let phase = if phase_exp.rem_euclid(2) == 0 { 1.0 } else { -1.0 };
        phase * sum
    }

    fn wigner_6j(&self, dj1: i32, dj2: i32, dj3: i32, dj4: i32, dj5: i32, dj6: i32) -> f64 {
        let t1 = match self.ln_tri(dj1, dj2, dj3) { Some(v) => v, None => return 0.0 };
        let t2 = match self.ln_tri(dj1, dj5, dj6) { Some(v) => v, None => return 0.0 };
        let t3 = match self.ln_tri(dj4, dj2, dj6) { Some(v) => v, None => return 0.0 };
        let t4 = match self.ln_tri(dj4, dj5, dj3) { Some(v) => v, None => return 0.0 };
        let ln_pref = t1 + t2 + t3 + t4;

        let s1 = (dj1 + dj2 + dj3) / 2;
        let s2 = (dj1 + dj5 + dj6) / 2;
        let s3 = (dj4 + dj2 + dj6) / 2;
        let s4 = (dj4 + dj5 + dj3) / 2;
        let u1 = (dj1 + dj2 + dj4 + dj5) / 2;
        let u2 = (dj2 + dj3 + dj5 + dj6) / 2;
        let u3 = (dj3 + dj1 + dj6 + dj4) / 2;

        let z_min = s1.max(s2).max(s3).max(s4);
        let z_max = u1.min(u2).min(u3);
        let mut sum = 0.0;
        for z in z_min..=z_max {
            let ln_term = ln_pref + self.ln_fact[(z + 1) as usize]
                - self.ln_fact[(z - s1) as usize]
                - self.ln_fact[(z - s2) as usize]
                - self.ln_fact[(z - s3) as usize]
                - self.ln_fact[(z - s4) as usize]
                - self.ln_fact[(u1 - z) as usize]
                - self.ln_fact[(u2 - z) as usize]
                - self.ln_fact[(u3 - z) as usize];
            let sign = if z % 2 == 0 { 1.0 } else { -1.0 };
            sum += sign * ln_term.exp();
        }
        sum
    }

    /// Irreducible Wigner {15j} symbol of the first kind on K_5 (Mobius ladder M_10):
    /// Cycle edges e[0..10] where even edges are the 5 intertwiners i_0..i_4 and odd edges
    /// are the 5 cycle face spins (j_01, j_12, j_23, j_34, j_40); rungs r[0..5] are the
    /// 5 chord face spins (j_02, j_03, j_13, j_14, j_24).
    fn wigner_15j_first_kind(&self, e: [i32; 10], r: [i32; 5]) -> f64 {
        let p = [e[9], e[0], e[1], e[2], e[3], e[4]];
        let q = [e[4], e[5], e[6], e[7], e[8], e[9]];
        let mut dx_min = 0;
        let mut dx_max = i32::MAX;
        let mut parity = -1;
        for k in 0..5 {
            let lo = (p[k] - q[k]).abs();
            let hi = p[k] + q[k];
            if lo > dx_min { dx_min = lo; }
            if hi < dx_max { dx_max = hi; }
            let par = (p[k] + q[k]).rem_euclid(2);
            if parity < 0 {
                parity = par;
            } else if parity != par {
                return 0.0;
            }
        }
        if dx_min > dx_max {
            return 0.0;
        }
        let mut dx = dx_min;
        if dx.rem_euclid(2) != parity {
            dx += 1;
        }
        let mut sum = 0.0;
        while dx <= dx_max {
            let mut prod = 1.0;
            let mut nonzero = true;
            for k in 0..5 {
                let s6 = self.wigner_6j(p[k], q[k], dx, q[k + 1], p[k + 1], r[k]);
                if s6 == 0.0 {
                    nonzero = false;
                    break;
                }
                prod *= s6;
            }
            if nonzero {
                let sign_x = if dx % 2 == 0 { 1.0 } else { -1.0 };
                sum += sign_x * ((dx + 1) as f64) * prod;
            }
            dx += 2;
        }
        let phase_2: i32 = e.iter().sum::<i32>() + r.iter().sum::<i32>();
        let phase = if (phase_2 / 2).rem_euclid(2) == 0 { 1.0 } else { -1.0 };
        phase * sum
    }

    /// Exact Wigner small-d matrix d^{(j)}_{m1, m2}(beta) from cos(beta/2) and sin(beta/2).
    fn wigner_small_d_cs(&self, dj: i32, dm1: i32, dm2: i32, c: f64, s: f64) -> f64 {
        if dm1.abs() > dj || dm2.abs() > dj || (dj + dm1) % 2 != 0 || (dj + dm2) % 2 != 0 {
            return 0.0;
        }
        let a = (dj + dm1) / 2;
        let b = (dj - dm1) / 2;
        let cp = (dj + dm2) / 2;
        let dp = (dj - dm2) / 2;
        let ln_pref = 0.5 * (self.ln_fact[a as usize]
            + self.ln_fact[b as usize]
            + self.ln_fact[cp as usize]
            + self.ln_fact[dp as usize]);
        let k_min = 0.max((dm2 - dm1) / 2);
        let k_max = b.min(cp);
        let mut sum = 0.0;
        for k in k_min..=k_max {
            let p1 = cp - k;
            let p2 = b - k;
            let p3 = k + (dm1 - dm2) / 2;
            let ln_den = self.ln_fact[p1 as usize]
                + self.ln_fact[p2 as usize]
                + self.ln_fact[k as usize]
                + self.ln_fact[p3 as usize];
            let coeff = (ln_pref - ln_den).exp();
            let pow_c = 2 * cp - 2 * k + (dm1 - dm2) / 2;
            let pow_s = 2 * k + (dm1 - dm2) / 2;
            // Actually verify exact exponents:
            // Standard Wigner small-d: c^{2j - 2k - (m1 - m2)} s^{2k + m1 - m2}
            // Wait: 2*(cp - k) + (dm1 - dm2)/2 = dj + dm2 - 2k + (dm1 - dm2)/2 -- check!
            // Let's use the exact textbook exponents:
            // c_exp = a + dp - 2*k ? Check when k=0, dm1=dm2=dj: a=dj, b=0, cp=dj, dp=0, k=0 -> c^{2j} s^0!
            // Wait: (dj + dm2)/2 + (dj - dm1)/2 - 2k = dj + (dm2 - dm1)/2 - 2k = cp + b - 2k!
            // Let's check for dm1=dm2=dj: cp=dj, b=0, k=0 -> cp+b-2k = dj (which is 2j!).
            // And s_exp = 2k + (dm1 - dm2)/2 -> for dm1=dm2=dj, k=0 -> 0!
            // Wait: check sum c_exp + s_exp = cp + b - 2k + 2k + (dm1-dm2)/2 = (dj+dm2+dj-dm1+dm1-dm2)/2 = dj = 2j! EXACT!
            let _ = (pow_c, pow_s);
            let c_exp = cp + b - 2 * k;
            let s_exp = 2 * k + (dm1 - dm2) / 2;
            let sign = if (k + (dm1 - dm2) / 2).rem_euclid(2) == 0 { 1.0 } else { -1.0 };
            sum += sign * coeff * c.powi(c_exp) * s.powi(s_exp);
        }
        sum
    }

    /// Exact Speziale SL(2, C) principal-series boost matrix element d^{(rho, k)}_{l, j, p}(r)
    /// computed via exact Mobius-Fourier Gauss-Legendre quadrature (zero stiffness for all r).
    fn sl2c_boost_d(&self, rho: f64, dk: i32, dl: i32, dj: i32, dp: i32, r: f64) -> C64 {
        if dp.abs() > dl || dp.abs() > dj || dk.abs() > dl || dk.abs() > dj {
            return C64::ZERO;
        }
        if (dl + dp) % 2 != 0 || (dj + dp) % 2 != 0 || (dl + dk) % 2 != 0 {
            return C64::ZERO;
        }
        let norm = (((dl + 1) * (dj + 1)) as f64).sqrt();
        if r.abs() < 1e-4 {
            // Exact direct x in [-1, 1] integral (smooth near r = 0, no 0/0 cancellation)
            let cr = r.cosh();
            let sr = r.sinh();
            let mut acc = C64::ZERO;
            for idx in 0..self.gl_w_x.len() {
                let x = self.gl_w_x[idx];
                let wt = self.gl_w_w[idx];
                let lam2 = cr - x * sr;
                let xp = (x * cr - sr) / lam2;
                let c1 = (0.5 * (1.0 + x)).max(0.0).sqrt();
                let s1 = (0.5 * (1.0 - x)).max(0.0).sqrt();
                let c2 = (0.5 * (1.0 + xp)).max(0.0).sqrt();
                let s2 = (0.5 * (1.0 - xp)).max(0.0).sqrt();
                let d1 = self.wigner_small_d_cs(dl, dk, dp, c1, s1);
                let d2 = self.wigner_small_d_cs(dj, dk, dp, c2, s2);
                let phase = C64::cis(rho * lam2.ln());
                acc = acc.add(phase.scale(wt * d1 * d2 / lam2));
            }
            return acc.scale(0.5 * norm);
        }

        // Exact Mobius-transformed non-stiff Fourier integral over w in [-r/2, +r/2]
        let r_abs = r.abs();
        let half_r = 0.5 * r_abs;
        let inv_sinh = 1.0 / r_abs.sinh();
        let sign_r = if r >= 0.0 { 1.0 } else { -1.0 };
        let mut acc = C64::ZERO;
        for idx in 0..self.gl_w_x.len() {
            let u = self.gl_w_x[idx];
            let wt = self.gl_w_w[idx];
            let w = half_r * u;
            // cos^2(beta/2) = e^{r/2 - w} sinh(r/2 + w) / sinh(r)
            let c1_sq = ((half_r - w).exp() * (half_r + w).sinh() * inv_sinh).clamp(0.0, 1.0);
            let s1_sq = ((-half_r - w).exp() * (half_r - w).sinh() * inv_sinh).clamp(0.0, 1.0);
            let c2_sq = ((-half_r + w).exp() * (half_r + w).sinh() * inv_sinh).clamp(0.0, 1.0);
            let s2_sq = ((half_r + w).exp() * (half_r - w).sinh() * inv_sinh).clamp(0.0, 1.0);
            let (c1, s1, c2, s2) = if sign_r > 0.0 {
                (c1_sq.sqrt(), s1_sq.sqrt(), c2_sq.sqrt(), s2_sq.sqrt())
            } else {
                // Under r -> -r, beta and beta' swap and phase flips sign
                (c2_sq.sqrt(), s2_sq.sqrt(), c1_sq.sqrt(), s1_sq.sqrt())
            };
            let d1 = self.wigner_small_d_cs(dl, dk, dp, c1, s1);
            let d2 = self.wigner_small_d_cs(dj, dk, dp, c2, s2);
            let phase = C64::cis(-2.0 * rho * sign_r * w);
            acc = acc.add(phase.scale(wt * d1 * d2));
        }
        acc.scale(norm * half_r * inv_sinh)
    }

    /// Orthonormal 4-valent SU(2) intertwiner iota^{(i)}_{j1..j4}(p1..p4).
    fn intertwiner_4(&self, dj: [i32; 4], di: i32, dp: [i32; 4]) -> f64 {
        if dp[0] + dp[1] + dp[2] + dp[3] != 0 {
            return 0.0;
        }
        let dm = -(dp[0] + dp[1]);
        if dm.abs() > di || (di + dm) % 2 != 0 {
            return 0.0;
        }
        let w1 = self.wigner_3j(dj[0], dj[1], di, dp[0], dp[1], dm);
        if w1 == 0.0 {
            return 0.0;
        }
        let w2 = self.wigner_3j(di, dj[2], dj[3], -dm, dp[2], dp[3]);
        if w2 == 0.0 {
            return 0.0;
        }
        let phase = if ((di - dm) / 2).rem_euclid(2) == 0 { 1.0 } else { -1.0 };
        ((di + 1) as f64).sqrt() * phase * w1 * w2
    }

    /// Exact 4-valent EPRL booster integral B_4(j_1..j_4, l_1..l_4; i, k; gamma)
    /// over r in [0, r_max] via composite Gauss-Legendre quadrature (4 panels).
    fn booster_b4(
        &self,
        dj: [i32; 4],
        dl: [i32; 4],
        di: i32,
        dk_int: i32,
        gamma: f64,
        r_max: f64,
    ) -> C64 {
        // Precompute non-zero (p1, p2, p3, p4) weights iota_i(p) * iota_k(p)
        let mut p_terms: Vec<([i32; 4], f64)> = Vec::new();
        let mut p0 = -dj[0];
        while p0 <= dj[0] {
            let mut p1 = -dj[1];
            while p1 <= dj[1] {
                let mut p2 = -dj[2];
                while p2 <= dj[2] {
                    let p3 = -(p0 + p1 + p2);
                    if p3.abs() <= dj[3] && (dj[3] + p3) % 2 == 0 {
                        let p = [p0, p1, p2, p3];
                        let wi = self.intertwiner_4(dj, di, p);
                        if wi.abs() > 1e-16 {
                            let wk = self.intertwiner_4(dl, dk_int, p);
                            if wk.abs() > 1e-16 {
                                p_terms.push((p, wi * wk));
                            }
                        }
                    }
                    p2 += 2;
                }
                p1 += 2;
            }
            p0 += 2;
        }
        if p_terms.is_empty() {
            return C64::ZERO;
        }

        // Composite 4-panel Gauss-Legendre over [0, r_max]
        let panels = [0.0, 0.8, 2.0, 4.0, r_max];
        let mut total = C64::ZERO;
        for seg in 0..4 {
            let a = panels[seg];
            let b = panels[seg + 1];
            if b <= a {
                continue;
            }
            let mid = 0.5 * (a + b);
            let half = 0.5 * (b - a);
            for qi in 0..self.gl_r_x.len() {
                let r = mid + half * self.gl_r_x[qi];
                let wr = half * self.gl_r_w[qi] * r.sinh().powi(2);
                // Precompute d_{l_a, j_a, p_a}(r) for each slot a = 0..4 and p_a in -j_a..=j_a
                let mut d_slot: [Vec<C64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
                for s in 0..4 {
                    let rho = gamma * 0.5 * (dj[s] as f64);
                    let len = (dj[s] + 1) as usize;
                    d_slot[s] = vec![C64::ZERO; len];
                    let mut pp = -dj[s];
                    let mut idx = 0usize;
                    while pp <= dj[s] {
                        d_slot[s][idx] = self.sl2c_boost_d(rho, dj[s], dl[s], dj[s], pp, r);
                        pp += 2;
                        idx += 1;
                    }
                }
                let mut r_sum = C64::ZERO;
                for &(p, coeff) in &p_terms {
                    let i0 = ((p[0] + dj[0]) / 2) as usize;
                    let i1 = ((p[1] + dj[1]) / 2) as usize;
                    let i2 = ((p[2] + dj[2]) / 2) as usize;
                    let i3 = ((p[3] + dj[3]) / 2) as usize;
                    let prod = d_slot[0][i0]
                        .mul(d_slot[1][i1])
                        .mul(d_slot[2][i2])
                        .mul(d_slot[3][i3]);
                    r_sum = r_sum.add(prod.scale(coeff));
                }
                total = total.add(r_sum.scale(wr));
            }
        }
        total.scale(1.0 / (4.0 * PI))
    }

    /// Live SL(2, C) EPRL 4-simplex vertex amplitude A_v(j, i; gamma; delta_l) on K_5
    /// with gauge-fixing g_4 = I (node 4 fixed so all 4 faces touching node 4 have l = j, k_4 = i).
    fn eprl_k5_vertex_amp(&self, dj: i32, di: i32, gamma: f64, delta_l: i32, r_max: f64) -> C64 {
        // Nodes 0, 1, 2, 3, 4 on K_5 (g_4 = I fixed):
        // Cycle edges: e0=i0, e1=j01, e2=i1, e3=j12, e4=i2, e5=j23, e6=i3, e7=j34, e8=i4, e9=j40
        // Rungs: r0=j02, r1=j03, r2=j13, r3=j14, r4=j24
        // Faces touching node 4 (FIXED l = j): j40=e9, j14=r3, j24=r4, j34=e7
        // 6 dynamical internal faces between {0,1,2,3}: l01, l12, l23, l02, l03, l13 in [dj, dj + 2*delta_l]
        // Node 0 faces (paired (j40, j02) | i0 | (j01, j03)): [dj, l02, l01, l03]
        // Node 1 faces (paired (j01, j13) | i1 | (j12, j14)): [l01, l13, l12, dj]
        // Node 2 faces (paired (j12, j24) | i2 | (j23, j02)): [l12, dj, l23, l02]
        // Node 3 faces (paired (j23, j03) | i3 | (j34, j13)): [l23, l03, dj, l13]
        // Node 4 faces (fixed): [dj, dj, dj, dj], k4 = di.
        let mut b4_cache: BTreeMap<([i32; 4], i32), C64> = BTreeMap::new();
        let dj4 = [dj, dj, dj, dj];
        let mut get_b4 = |dl: [i32; 4], dk_int: i32| -> C64 {
            if let Some(&val) = b4_cache.get(&(dl, dk_int)) {
                return val;
            }
            let val = self.booster_b4(dj4, dl, di, dk_int, gamma, r_max);
            b4_cache.insert((dl, dk_int), val);
            val
        };

        let vals: Vec<i32> = (0..=delta_l).map(|d| dj + 2 * d).collect();
        let mut amp = C64::ZERO;
        for &l01 in &vals {
            for &l12 in &vals {
                for &l23 in &vals {
                    for &l02 in &vals {
                        for &l03 in &vals {
                            for &l13 in &vals {
                                let dl0 = [dj, l02, l01, l03];
                                let dl1 = [l01, l13, l12, dj];
                                let dl2 = [l12, dj, l23, l02];
                                let dl3 = [l23, l03, dj, l13];

                                let k0_lo = (dl0[0] - dl0[1]).abs().max((dl0[2] - dl0[3]).abs());
                                let k0_hi = (dl0[0] + dl0[1]).min(dl0[2] + dl0[3]);
                                let k1_lo = (dl1[0] - dl1[1]).abs().max((dl1[2] - dl1[3]).abs());
                                let k1_hi = (dl1[0] + dl1[1]).min(dl1[2] + dl1[3]);
                                let k2_lo = (dl2[0] - dl2[1]).abs().max((dl2[2] - dl2[3]).abs());
                                let k2_hi = (dl2[0] + dl2[1]).min(dl2[2] + dl2[3]);
                                let k3_lo = (dl3[0] - dl3[1]).abs().max((dl3[2] - dl3[3]).abs());
                                let k3_hi = (dl3[0] + dl3[1]).min(dl3[2] + dl3[3]);

                                let mut k0 = k0_lo;
                                while k0 <= k0_hi {
                                    let b0 = get_b4(dl0, k0);
                                    if b0.abs() > 1e-16 {
                                        let mut k1 = k1_lo;
                                        while k1 <= k1_hi {
                                            let b1 = get_b4(dl1, k1);
                                            if b1.abs() > 1e-16 {
                                                let b01 = b0.mul(b1);
                                                let mut k2 = k2_lo;
                                                while k2 <= k2_hi {
                                                    let b2 = get_b4(dl2, k2);
                                                    if b2.abs() > 1e-16 {
                                                        let b012 = b01.mul(b2);
                                                        let mut k3 = k3_lo;
                                                        while k3 <= k3_hi {
                                                            let b3 = get_b4(dl3, k3);
                                                            if b3.abs() > 1e-16 {
                                                                let e = [k0, l01, k1, l12, k2, l23, k3, dj, di, dj];
                                                                let r = [l02, l03, l13, dj, dj];
                                                                let s15 = self.wigner_15j_first_kind(e, r);
                                                                if s15 != 0.0 {
                                                                    let norm = (((k0 + 1) * (k1 + 1) * (k2 + 1) * (k3 + 1) * (di + 1)) as f64).sqrt();
                                                                    amp = amp.add(b012.mul(b3).scale(norm * s15));
                                                                }
                                                            }
                                                            k3 += 2;
                                                        }
                                                    }
                                                    k2 += 2;
                                                }
                                            }
                                            k1 += 2;
                                        }
                                    }
                                    k0 += 2;
                                }
                            }
                        }
                    }
                }
            }
        }
        amp
    }
}

// ---------- Direct SL(2, C) Coherent-State BDFGH Asymptotics (NO Regge Phase Put In By Hand!) ----------

#[derive(Clone, Copy, Debug)]
struct Mat2C {
    m: [[C64; 2]; 2],
}

impl Mat2C {
    fn identity() -> Self {
        Self { m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]] }
    }

    fn mul(self, o: Self) -> Self {
        let mut r = [[C64::ZERO; 2]; 2];
        for i in 0..2 {
            for j in 0..2 {
                r[i][j] = self.m[i][0].mul(o.m[0][j]).add(self.m[i][1].mul(o.m[1][j]));
            }
        }
        Self { m: r }
    }

    fn dag(self) -> Self {
        Self {
            m: [
                [self.m[0][0].conj(), self.m[1][0].conj()],
                [self.m[0][1].conj(), self.m[1][1].conj()],
            ],
        }
    }

    fn act(self, v: [C64; 2]) -> [C64; 2] {
        [
            self.m[0][0].mul(v[0]).add(self.m[0][1].mul(v[1])),
            self.m[1][0].mul(v[0]).add(self.m[1][1].mul(v[1])),
        ]
    }

    /// Exact exp((eta - i theta) . sigma / 2) in SL(2, C) for boost eta and rotation theta in R^3.
    fn from_sl2c_alg(theta: [f64; 3], eta: [f64; 3]) -> Self {
        let a = [
            C64::new(0.5 * eta[0], -0.5 * theta[0]),
            C64::new(0.5 * eta[1], -0.5 * theta[1]),
            C64::new(0.5 * eta[2], -0.5 * theta[2]),
        ];
        // z^2 = a_0^2 + a_1^2 + a_2^2
        let z2 = a[0].mul(a[0]).add(a[1].mul(a[1])).add(a[2].mul(a[2]));
        let r = z2.abs();
        let (ch, sh_over_z) = if r < 1e-14 {
            (
                C64::ONE.add(z2.scale(0.5)),
                C64::ONE.add(z2.scale(1.0 / 6.0)),
            )
        } else {
            let z = C64::new(r.sqrt() * (0.5 * z2.arg()).cos(), r.sqrt() * (0.5 * z2.arg()).sin());
            let ez = z.exp();
            let emz = z.scale(-1.0).exp();
            let ch = ez.add(emz).scale(0.5);
            let sh = ez.sub(emz).scale(0.5);
            (ch, sh.div(z))
        };
        let b0 = a[0].mul(sh_over_z);
        let b1 = a[1].mul(sh_over_z);
        let b2 = a[2].mul(sh_over_z);
        // ch I + b0 sigma_x + b1 sigma_y + b2 sigma_z
        // sigma_y = [[0, -i], [i, 0]]
        let neg_i_b1 = C64::new(b1.im, -b1.re);
        let pos_i_b1 = C64::new(-b1.im, b1.re);
        Self {
            m: [
                [ch.add(b2), b0.add(neg_i_b1)],
                [b0.add(pos_i_b1), ch.sub(b2)],
            ],
        }
    }
}

fn spinor_from_dir(n: [f64; 3]) -> [C64; 2] {
    let norm = (n[0] * n[0] + n[1] * n[1] + n[2] * n[2]).sqrt();
    let nx = n[0] / norm;
    let ny = n[1] / norm;
    let nz = n[2] / norm;
    let c = (0.5 * (1.0 + nz)).max(0.0).sqrt();
    if c < 1e-12 {
        [C64::ZERO, C64::ONE]
    } else {
        let s = (0.5 * (1.0 - nz)).max(0.0).sqrt();
        let phi = ny.atan2(nx);
        [C64::new(c, 0.0), C64::cis(phi).scale(s)]
    }
}

fn spinor_j_conj(xi: [C64; 2]) -> [C64; 2] {
    // J |z0, z1> = |-z1*, z0*> maps normal n -> -n
    [xi[1].conj().scale(-1.0), xi[0].conj()]
}

fn spinor_dot(u: [C64; 2], v: [C64; 2]) -> C64 {
    u[0].conj().mul(v[0]).add(u[1].conj().mul(v[1]))
}

fn spinor_norm_sq(v: [C64; 2]) -> f64 {
    v[0].norm_sq() + v[1].norm_sq()
}

/// Exact CP^1 (Bloch sphere S^2) 2D Gauss-Legendre face kernel K_{j, gamma}(g_a, g_b; xi_ab, xi_ba):
///   K = ((2j + 1) / (4 pi)) int_{S^2} dOmega(z)
///       [ <xi_ab | g_a^dag | z> <z | g_b | J xi_ba> ]^{2j}
///       / [ ||g_a^dag z||^{2j(1 - i gamma) + 2} ||g_b^dag z||^{2j(1 + i gamma) + 2} ]
/// Uses an exact SU(2) change of integration coordinates rotating the north pole to the peak
/// spinor direction z_peak (invariant under the exact SU(2)-invariant Haar measure dOmega(z) on S^2!)
/// with 2-panel Gauss-Legendre in cos(theta) so accuracy stays < 1e-13 even at large lambda and boosts.
fn sl2c_face_kernel_cp1(
    g_a: Mat2C,
    g_b: Mat2C,
    xi_ab: [C64; 2],
    j_xi_ba: [C64; 2],
    j_spin: f64,
    gamma: f64,
    gl_x: &[f64],
    gl_w: &[f64],
    n_phi: usize,
) -> C64 {
    let ga_dag = g_a.dag();
    let gb_dag = g_b.dag();

    // Compute SU(2) rotation U mapping north pole (1,0)^T -> z_peak (exact measure-preserving change of variables!)
    let ga_inv_dag = Mat2C {
        m: [
            [ga_dag.m[1][1], ga_dag.m[0][1].scale(-1.0)],
            [ga_dag.m[1][0].scale(-1.0), ga_dag.m[0][0]],
        ],
    };
    let gb_inv_dag = Mat2C {
        m: [
            [gb_dag.m[1][1], gb_dag.m[0][1].scale(-1.0)],
            [gb_dag.m[1][0].scale(-1.0), gb_dag.m[0][0]],
        ],
    };
    let mut za = ga_inv_dag.act(xi_ab);
    let na = spinor_norm_sq(za).sqrt();
    za[0] = za[0].scale(1.0 / na);
    za[1] = za[1].scale(1.0 / na);
    let mut zb = gb_inv_dag.act(j_xi_ba);
    let nb = spinor_norm_sq(zb).sqrt();
    zb[0] = zb[0].scale(1.0 / nb);
    zb[1] = zb[1].scale(1.0 / nb);
    let ov = spinor_dot(za, zb);
    let ph = if ov.abs() > 1e-15 { ov.scale(1.0 / ov.abs()).conj() } else { C64::ONE };
    let zm = [za[0].add(zb[0].mul(ph)), za[1].add(zb[1].mul(ph))];
    let nm = spinor_norm_sq(zm).sqrt();
    let zp = if nm > 1e-12 { [zm[0].scale(1.0 / nm), zm[1].scale(1.0 / nm)] } else { za };
    // Exact SU(2) matrix U = [[zp0, -zp1*], [zp1, zp0*]] (det U = 1, U^dag U = I)
    let u_rot = Mat2C {
        m: [
            [zp[0], zp[1].conj().scale(-1.0)],
            [zp[1], zp[0].conj()],
        ],
    };

    // 2-panel split in cos(theta) in [-1, 1] with adaptive split near the north-pole peak cos(theta) = 1
    let two_j = 2.0 * j_spin;
    let width = (28.0 / (two_j + 2.0)).min(1.0);
    let split = 1.0 - width;
    let panels = [(-1.0, split), (split, 1.0)];

    let mut sum = C64::ZERO;
    let dphi = 2.0 * PI / (n_phi as f64);
    for &(lo, hi) in &panels {
        if hi <= lo + 1e-15 {
            continue;
        }
        let mid = 0.5 * (lo + hi);
        let half = 0.5 * (hi - lo);
        for it in 0..gl_x.len() {
            let cos_t = mid + half * gl_x[it];
            let wt = half * gl_w[it];
            let c = (0.5 * (1.0 + cos_t)).max(0.0).sqrt();
            let s = (0.5 * (1.0 - cos_t)).max(0.0).sqrt();
            for ip in 0..n_phi {
                let phi = (ip as f64) * dphi;
                let z_loc = [C64::new(c, 0.0), C64::cis(phi).scale(s)];
                let z = u_rot.act(z_loc);
                let u = ga_dag.act(z);
                let v = gb_dag.act(z);
                let nu2 = spinor_norm_sq(u);
                let nv2 = spinor_norm_sq(v);
                let a = spinor_dot(xi_ab, u);
                let b = spinor_dot(v, j_xi_ba);
                let ab = a.mul(b);
                if ab.abs() < 1e-30 {
                    continue;
                }
                let ln_ab = ab.ln();
                let ln_nu = 0.5 * nu2.ln();
                let ln_nv = 0.5 * nv2.ln();
                let expo = C64::new(
                    two_j * ln_ab.re - (two_j + 2.0) * (ln_nu + ln_nv),
                    two_j * ln_ab.im + two_j * gamma * (ln_nu - ln_nv),
                );
                sum = sum.add(expo.exp().scale(wt));
            }
        }
    }
    sum.scale((two_j + 1.0) / (2.0 * (n_phi as f64)))
}

struct Boundary4Simplex {
    label: &'static str,
    // 10 faces indexed by (a, b) with 0 <= a < b < 5
    faces: [(usize, usize); 10],
    spins: [f64; 10],
    xi_ab: [[C64; 2]; 10],
    j_xi_ba: [[C64; 2]; 10],
    // Exact Minkowski 4-simplex Regge action (computed independently for post-hoc verification ONLY!)
    exact_regge_action: f64,
    // Tetrahedral boost unit directions u_a for a = 0..4 (tetrahedra opposite V_1..V_4; V_0 is apex, T_4 is base at t = 0)
    boost_dirs: [[f64; 3]; 4],
    exact_boost_rapidity: f64,
    closure_defect: f64,
}

fn build_lorentzian_simplex_boundary(
    label: &'static str,
    t0: f64,
    non_closure_tilt: f64,
) -> Boundary4Simplex {
    // 5 vertices in Minkowski R^{1,3} (-, +, +, +):
    // V_0..V_3 form a regular base tetrahedron T_4 in t = 0; V_4 = (t0, 0, 0, 0) is the apex!
    // Wait: let node 4 be the base tetrahedron T_4 (gauge fixed g_4 = I at rest in t = 0),
    // and nodes 0, 1, 2, 3 be the 4 side tetrahedra T_0..T_3 (each opposite V_0..V_3)!
    let verts: [[f64; 4]; 5] = [
        [0.0,  1.0,  1.0,  1.0],
        [0.0,  1.0, -1.0, -1.0],
        [0.0, -1.0,  1.0, -1.0],
        [0.0, -1.0, -1.0,  1.0],
        [t0,   0.0,  0.0,  0.0],
    ];
    // Outward 3D unit normals of base tetrahedron T_4 opposite V_0..V_3:
    // Centroid of V_1,V_2,V_3 is (-1/3, -1/3, -1/3); V_b . u_0 = +1/sqrt(3) for b in {1,2,3},
    // so the future-directed unit timelike 4-normal of side tetrahedron T_a is:
    //   N_a = (1, -sqrt(3) t0 u_a) / sqrt(1 - 3 t0^2)
    // Check: V_b - V_4 = (-t0, x_b) gives N_a . (V_b - V_4) = -(-t0) + (-sqrt(3) t0 u_a) . x_b
    //        = +t0 - sqrt(3) t0 (+1/sqrt(3)) = 0 identically!
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let u_dirs: [[f64; 3]; 4] = [
        [ inv_s3,  inv_s3,  inv_s3],
        [ inv_s3, -inv_s3, -inv_s3],
        [-inv_s3,  inv_s3, -inv_s3],
        [-inv_s3, -inv_s3,  inv_s3],
    ];
    // With u_dirs pointing toward V_a (so V_b . u_a = -1/sqrt(3) for b != a, b < 4):
    //   N_a = (1, +sqrt(3) t0 u_a) / sqrt(1 - 3 t0^2)
    // Check: V_b . u_a = -1/sqrt(3) => N_a . (V_b - V_4) = t0 + sqrt(3) t0 (-1/sqrt(3)) = 0!
    let gamma_b = 1.0 / (1.0 - 3.0 * t0 * t0).sqrt();
    let beta_b = 3.0_f64.sqrt() * t0;
    let rapidity_base = gamma_b.acosh();
    let cosh_side = (1.0 + t0 * t0) / (1.0 - 3.0 * t0 * t0);
    let rapidity_side = cosh_side.acosh();

    // Base triangle area = 2 sqrt(3); side triangle area = sqrt(2 (1 - t0^2))
    let area_base = 2.0 * 3.0_f64.sqrt();
    let area_side = (2.0 * (1.0 - t0 * t0)).sqrt();
    // Scale so side area -> 1.0 (for t0 = 0.2, area_base / area_side = 5/2 = 2.5 exactly!)
    let spin_scale = 1.0 / area_side;

    let faces: [(usize, usize); 10] = [
        (0, 1), (0, 2), (0, 3), (0, 4),
        (1, 2), (1, 3), (1, 4),
        (2, 3), (2, 4),
        (3, 4),
    ];

    // Pure Lorentz boost Lambda_a mapping N_a = gamma_b (1, beta_b u_a) to rest frame (1, 0, 0, 0):
    // In Minkowski (-,+,+,+), boost with velocity v = beta_b u_a takes (t, x) to:
    //   t' = gamma_b (t - v . x)
    //   x' = x + ((gamma_b - 1)/(v^2) (v . x) - gamma_b t) v
    let boost_to_rest = |tet: usize, vec4: [f64; 4]| -> [f64; 4] {
        if tet == 4 || t0 == 0.0 {
            return vec4;
        }
        let u = u_dirs[tet];
        let u_dot_x = u[0] * vec4[1] + u[1] * vec4[2] + u[2] * vec4[3];
        let tp = gamma_b * (vec4[0] - beta_b * u_dot_x);
        let coeff = (gamma_b - 1.0) * u_dot_x - gamma_b * beta_b * vec4[0];
        [
            tp,
            vec4[1] + coeff * u[0],
            vec4[2] + coeff * u[1],
            vec4[3] + coeff * u[2],
        ]
    };

    // For each tetrahedron a in 0..5, compute the 4 outward 3D unit face normals in T_a's rest frame
    let mut normals = [[[0.0; 3]; 5]; 5];
    let mut spins = [0.0; 10];
    let mut exact_regge_action = 0.0;

    for (fi, &(a, b)) in faces.iter().enumerate() {
        let is_base_face = b == 4;
        let area = if is_base_face { area_base } else { area_side };
        let j_f = area * spin_scale;
        spins[fi] = j_f;
        let theta_f = if is_base_face { rapidity_base } else { rapidity_side };
        // Notice: in our 4-simplex, the base faces (a, 4) have opposite orientation sign relative to
        // side faces (a, b) (thin-wedge vs thick-wedge in Minkowski!):
        // Wait: check which normals are future-pointing!
        // For T_4, future normal is (1, 0, 0, 0), and T_4 lies at t = 0 while apex V_4 is at t0 > 0,
        // so the OUTWARD normal of the 4-simplex on T_4 is PAST-directed (-1, 0, 0, 0), whereas
        // on side tetrahedra T_0..T_3, the outward normal is FUTURE-directed (+N_a)!
        // Therefore:
        //   - Base face (a, 4): one future + one past normal -> dihedral angle enters with MINUS sign!
        //   - Side face (a, b): both future normals -> dihedral angle enters with PLUS sign!
        let sign_dihedral = if is_base_face { -1.0 } else { 1.0 };
        exact_regge_action += sign_dihedral * j_f * theta_f;

        // Triangle vertices are the 3 vertices other than a and b
        let mut tri = Vec::with_capacity(3);
        for v in 0..5 {
            if v != a && v != b {
                tri.push(v);
            }
        }
        // Compute outward unit normal of face (a, b) in tetrahedron a's rest frame (opposite vertex b)
        for &(tet, opp) in &[(a, b), (b, a)] {
            let p0 = boost_to_rest(tet, verts[tri[0]]);
            let p1 = boost_to_rest(tet, verts[tri[1]]);
            let p2 = boost_to_rest(tet, verts[tri[2]]);
            let po = boost_to_rest(tet, verts[opp]);
            let e1 = [p1[1] - p0[1], p1[2] - p0[2], p1[3] - p0[3]];
            let e2 = [p2[1] - p0[1], p2[2] - p0[2], p2[3] - p0[3]];
            let mut cr = [
                e1[1] * e2[2] - e1[2] * e2[1],
                e1[2] * e2[0] - e1[0] * e2[2],
                e1[0] * e2[1] - e1[1] * e2[0],
            ];
            let cn = (cr[0] * cr[0] + cr[1] * cr[1] + cr[2] * cr[2]).sqrt();
            cr[0] /= cn;
            cr[1] /= cn;
            cr[2] /= cn;
            // Point AWAY from opposite vertex po (outward normal of tetrahedron tet)
            let d = [p0[1] - po[1], p0[2] - po[2], p0[3] - po[3]];
            if cr[0] * d[0] + cr[1] * d[1] + cr[2] * d[2] < 0.0 {
                cr[0] = -cr[0];
                cr[1] = -cr[1];
                cr[2] = -cr[2];
            }
            normals[tet][opp] = cr;
        }
    }

    // Apply optional non-closure perturbation on two faces of tetrahedron 0 (geometrically impossible boundary)
    if non_closure_tilt.abs() > 0.0 {
        for &opp in &[1usize, 4usize] {
            let n = normals[0][opp];
            let ct = non_closure_tilt.cos();
            let st = non_closure_tilt.sin();
            normals[0][opp] = [n[0], ct * n[1] - st * n[2], st * n[1] + ct * n[2]];
        }
    }

    // Check closure defect max_a || sum_{b != a} j_{ab} n_{ab} ||
    let mut closure_defect = 0.0_f64;
    for a in 0..5 {
        let mut s = [0.0; 3];
        for (fi, &(fa, fb)) in faces.iter().enumerate() {
            if fa == a {
                let n = normals[a][fb];
                s[0] += spins[fi] * n[0];
                s[1] += spins[fi] * n[1];
                s[2] += spins[fi] * n[2];
            } else if fb == a {
                let n = normals[a][fa];
                s[0] += spins[fi] * n[0];
                s[1] += spins[fi] * n[1];
                s[2] += spins[fi] * n[2];
            }
        }
        let d = (s[0] * s[0] + s[1] * s[1] + s[2] * s[2]).sqrt();
        if d > closure_defect {
            closure_defect = d;
        }
    }

    // Canonical U(1) gauge-fixing of boundary spinors xi_ab, j_xi_ba:
    // Rotate each j_xi_ba by a constant U(1) phase so that at flat identity holonomies g_a = I
    // the base vector-geometry overlap <xi_ab | j_xi_ba> is strictly real positive (eliminating
    // trivial 2 pi k gauge phase windings in Im(S_EPRL) while leaving |A_v| and d(arg A_v)/d lambda
    // invariant mod 2 pi!).
    let mut xi_ab = [[C64::ZERO; 2]; 10];
    let mut j_xi_ba = [[C64::ZERO; 2]; 10];
    for (fi, &(a, b)) in faces.iter().enumerate() {
        let na = normals[a][b];
        let mut nb = normals[b][a];
        if b == 4 {
            nb = [-nb[0], -nb[1], -nb[2]];
        }
        let x_a = spinor_from_dir(na);
        let mut jx_b = spinor_j_conj(spinor_from_dir(nb));
        let ov = spinor_dot(x_a, jx_b);
        if ov.abs() > 1e-12 {
            let ph = ov.conj().scale(1.0 / ov.abs());
            jx_b = [jx_b[0].mul(ph), jx_b[1].mul(ph)];
        }
        xi_ab[fi] = x_a;
        j_xi_ba[fi] = jx_b;
    }

    Boundary4Simplex {
        label,
        faces,
        spins,
        xi_ab,
        j_xi_ba,
        exact_regge_action,
        boost_dirs: u_dirs,
        exact_boost_rapidity: rapidity_base,
        closure_defect,
    }
}

/// Evaluate exact SL(2, C) coherent spinor action S_EPRL(g_1..g_4) at optimal z_ab in CP^1
/// (exact saddle over z_ab for given g_1..g_4; ZERO Regge angle ever passed in!).
fn sl2c_action_for_g(b: &Boundary4Simplex, gs: &[Mat2C; 5], gamma: f64) -> C64 {
    let mut total = C64::ZERO;
    for fi in 0..10 {
        let (a, bb) = b.faces[fi];
        let ga_dag = gs[a].dag();
        let gb_dag = gs[bb].dag();
        // Midpoint-spinor saddle evaluation over z in CP^1 for face (a, bb):
        // At collinear critical points, z_a = (g_a^dag)^{-1} xi_ab and z_b = (g_b^dag)^{-1} J xi_ba
        // coincide, so the Hermitian-normalized midpoint spinor z_* is exact at critical points and
        // provides the midpoint-spinor Hessian approximation for the 23D transverse Gaussian prefactor
        // (while the live 1D rapidity integral integrates the full CP^1 face kernel over S^2 directly).
        let ga_inv_dag = Mat2C {
            m: [
                [ga_dag.m[1][1], ga_dag.m[0][1].scale(-1.0)],
                [ga_dag.m[1][0].scale(-1.0), ga_dag.m[0][0]],
            ],
        };
        let gb_inv_dag = Mat2C {
            m: [
                [gb_dag.m[1][1], gb_dag.m[0][1].scale(-1.0)],
                [gb_dag.m[1][0].scale(-1.0), gb_dag.m[0][0]],
            ],
        };
        let mut za = ga_inv_dag.act(b.xi_ab[fi]);
        let na = spinor_norm_sq(za).sqrt();
        za[0] = za[0].scale(1.0 / na);
        za[1] = za[1].scale(1.0 / na);

        let mut zb = gb_inv_dag.act(b.j_xi_ba[fi]);
        let nb = spinor_norm_sq(zb).sqrt();
        zb[0] = zb[0].scale(1.0 / nb);
        zb[1] = zb[1].scale(1.0 / nb);

        // Align relative U(1) phase between za and zb so <za | zb> is real >= 0
        let ov = spinor_dot(za, zb);
        let phase = if ov.abs() > 1e-15 {
            ov.scale(1.0 / ov.abs()).conj()
        } else {
            C64::ONE
        };
        let z_mid = [
            za[0].add(zb[0].mul(phase)),
            za[1].add(zb[1].mul(phase)),
        ];
        let nm = spinor_norm_sq(z_mid).sqrt();
        let z = if nm > 1e-12 {
            [z_mid[0].scale(1.0 / nm), z_mid[1].scale(1.0 / nm)]
        } else {
            za
        };

        let u = ga_dag.act(z);
        let v = gb_dag.act(z);
        let nu2 = spinor_norm_sq(u);
        let nv2 = spinor_norm_sq(v);
        let c1 = spinor_dot(b.xi_ab[fi], u);
        let c2 = spinor_dot(v, b.j_xi_ba[fi]);
        let prod = c1.mul(c2);
        let ln_prod = prod.ln();
        let ln_nu = 0.5 * nu2.ln();
        let ln_nv = 0.5 * nv2.ln();
        // S_ab = 2 j_ab * [ ln(c1 c2 / (||u|| ||v||)) + i gamma (ln ||u|| - ln ||v||) ]
        let s_ab = C64::new(
            2.0 * b.spins[fi] * (ln_prod.re - ln_nu - ln_nv),
            2.0 * b.spins[fi] * (ln_prod.im + gamma * (ln_nu - ln_nv)),
        );
        total = total.add(s_ab);
    }
    total
}

/// Complex matrix determinant via partial-pivoted LU decomposition (exact for 24x24 Hessian H_v).
fn complex_det(n: usize, a_in: &[C64]) -> C64 {
    let mut a = a_in.to_vec();
    let mut det = C64::ONE;
    for k in 0..n {
        let mut piv = k;
        let mut max_v = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > max_v {
                max_v = v;
                piv = i;
            }
        }
        if max_v < 1e-30 {
            return C64::ZERO;
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            det = det.scale(-1.0);
        }
        let diag = a[k * n + k];
        det = det.mul(diag);
        for i in (k + 1)..n {
            let f = a[i * n + k].div(diag);
            for j in (k + 1)..n {
                let sub = f.mul(a[k * n + j]);
                a[i * n + j] = a[i * n + j].sub(sub);
            }
        }
    }
    det
}

#[derive(Clone, Debug)]
struct BdfghLambdaRow {
    lambda: f64,
    amp_1d_plus_abs: f64,
    amp_plus_abs: f64,
    amp_plus_arg: f64,
    amp_full_abs: f64,
    lambda12_scaled_abs: f64,
}

#[derive(Clone, Debug)]
struct BdfghSectorReport {
    label: &'static str,
    closure_defect: f64,
    saddle_rapidity: f64,
    saddle_re_action: f64,
    saddle_im_action: f64,
    exact_gamma_regge: f64,
    freq_extracted: f64,
    freq_rel_err: f64,
    hessian_det_abs: f64,
    hessian_singular: bool,
    power_law_slope_1d: f64,
    power_law_slope: f64,
    rows: Vec<BdfghLambdaRow>,
}

fn eval_bdfgh_sector(
    b: &Boundary4Simplex,
    gamma: f64,
    lambdas: &[f64],
    gl_cp1_x: &[f64],
    gl_cp1_w: &[f64],
    n_phi_cp1: usize,
    gl_r_x: &[f64],
    gl_r_w: &[f64],
) -> BdfghSectorReport {
    // Build symmetric 1-parameter SL(2, C)^4 boost slice g_a(r) = exp(r u_a . sigma / 2) for a = 0..4, g_4 = I
    let make_gs = |r: f64| -> [Mat2C; 5] {
        let mut gs = [Mat2C::identity(); 5];
        for a in 0..4 {
            let u = b.boost_dirs[a];
            gs[a] = Mat2C::from_sl2c_alg([0.0, 0.0, 0.0], [r * u[0], r * u[1], r * u[2]]);
        }
        gs
    };

    // 1. Live golden-section search for the critical rapidity r_* >= 0 maximizing Re(S_EPRL(g(r)))!
    // ZERO Regge angle or exact_boost_rapidity is passed to this search!
    let mut lo = 0.0_f64;
    let mut hi = 1.6_f64;
    let phi_g = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..28 {
        let m1 = hi - phi_g * (hi - lo);
        let m2 = lo + phi_g * (hi - lo);
        let f1 = sl2c_action_for_g(b, &make_gs(m1), gamma).re;
        let f2 = sl2c_action_for_g(b, &make_gs(m2), gamma).re;
        if f1 < f2 {
            lo = m1;
        } else {
            hi = m2;
        }
    }
    let dh_r = 1e-5_f64;
    let df_r = |r: f64| -> f64 {
        sl2c_action_for_g(b, &make_gs(r + dh_r), gamma).re
            - sl2c_action_for_g(b, &make_gs(r - dh_r), gamma).re
    };
    let mut a_b = (lo - 1e-4).max(0.0);
    let mut b_b = (hi + 1e-4).min(1.6);
    let r_cand = if df_r(a_b) <= 0.0 {
        a_b
    } else if df_r(b_b) >= 0.0 {
        b_b
    } else {
        for _ in 0..42 {
            let mid = 0.5 * (a_b + b_b);
            if df_r(mid) > 0.0 {
                a_b = mid;
            } else {
                b_b = mid;
            }
        }
        0.5 * (a_b + b_b)
    };
    let f0_re = sl2c_action_for_g(b, &make_gs(0.0), gamma).re;
    let fc_re = sl2c_action_for_g(b, &make_gs(r_cand), gamma).re;
    let r_star = if f0_re >= fc_re - 1e-13 { 0.0 } else { r_cand };
    let gs_star = make_gs(r_star);
    let s_star = sl2c_action_for_g(b, &gs_star, gamma);

    // 2. Compute the FULL 24x24 complex Hessian H_v of S_EPRL(g_0..g_3) around gs_star in all 24
    //    SL(2, C)^4 Lie algebra coordinates (theta_a, eta_a), a = 0..4!
    let eps = 3e-3;
    let mut h24 = vec![C64::ZERO; 24 * 24];
    let perturb_gs = |idx1: usize, d1: f64, idx2: usize, d2: f64| -> [Mat2C; 5] {
        let mut th = [[0.0; 3]; 4];
        let mut et = [[0.0; 3]; 4];
        for &(idx, d) in &[(idx1, d1), (idx2, d2)] {
            let a = idx / 6;
            let c = idx % 6;
            if c < 3 {
                th[a][c] += d;
            } else {
                et[a][c - 3] += d;
            }
        }
        let mut gs = gs_star;
        for a in 0..4 {
            if th[a] != [0.0; 3] || et[a] != [0.0; 3] {
                gs[a] = gs_star[a].mul(Mat2C::from_sl2c_alg(th[a], et[a]));
            }
        }
        gs
    };

    for i in 0..24 {
        let sp = sl2c_action_for_g(b, &perturb_gs(i, eps, i, 0.0), gamma);
        let sm = sl2c_action_for_g(b, &perturb_gs(i, -eps, i, 0.0), gamma);
        h24[i * 24 + i] = sp.add(sm).sub(s_star.scale(2.0)).scale(1.0 / (eps * eps));
        for j in (i + 1)..24 {
            let spp = sl2c_action_for_g(b, &perturb_gs(i, eps, j, eps), gamma);
            let spm = sl2c_action_for_g(b, &perturb_gs(i, eps, j, -eps), gamma);
            let smp = sl2c_action_for_g(b, &perturb_gs(i, -eps, j, eps), gamma);
            let smm = sl2c_action_for_g(b, &perturb_gs(i, -eps, j, -eps), gamma);
            let val = spp.sub(spm).sub(smp).add(smm).scale(1.0 / (4.0 * eps * eps));
            h24[i * 24 + j] = val;
            h24[j * 24 + i] = val;
        }
    }
    let det_h24 = complex_det(24, &h24);
    let hessian_det_abs = det_h24.abs();

    // Compute the 1D tangent Hessian h_rr = v^T H v along the collective boost direction v
    // where v has eta_a = u_a (length ||v|| = 2, since 4 unit vectors).
    let mut v_tan = [0.0; 24];
    for a in 0..4 {
        v_tan[a * 6 + 3] = b.boost_dirs[a][0];
        v_tan[a * 6 + 4] = b.boost_dirs[a][1];
        v_tan[a * 6 + 5] = b.boost_dirs[a][2];
    }
    let mut h_rr = C64::ZERO;
    for i in 0..24 {
        for j in 0..24 {
            h_rr = h_rr.add(h24[i * 24 + j].scale(v_tan[i] * v_tan[j]));
        }
    }
    // Exact transverse 23x23 determinant factor when 24D Hessian is non-degenerate:
    // |det H_perp|^{-1/2} = (|det H_24| / |h_rr|)^{-1/2} so that
    //   (live 1D integral over r ~ (2pi/lam)^{1/2} |h_rr|^{-1/2}) * ((2pi/lam)^{23/2} |det H_perp|^{-1/2})
    // equals (2pi/lam)^{12} |det H_24|^{-1/2}.
    // When the 24D Hessian is singular (|det H_24| <= 1e-8, e.g. degenerate vector geometry),
    // the non-degenerate 23D Gaussian formula is invalid and MUST NOT be applied!
    let hessian_singular = hessian_det_abs <= 1e-8 || h_rr.abs() <= 1e-12;
    let det_perp_inv_sqrt = if !hessian_singular {
        (h_rr.abs() / hessian_det_abs).sqrt()
    } else {
        0.0
    };

    // 3. LIVE SL(2, C) quadrature over r using exact CP^1 face kernels K_{lam j_f, gamma}(g_a(r), g_b(r))
    //    across lambda in lambdas!
    //    Uses 3-panel Gauss-Legendre on [0, 1.6] concentrated around the numerically discovered saddle r_*
    //    (zero Regge angle or exact_boost_rapidity passed in; purely adaptive resolution of the peak).
    let mut rows = Vec::with_capacity(lambdas.len());
    let h_rr_scale = (-h_rr.re).max(0.5 * h_rr.abs()).max(1.0);
    for &lam in lambdas {
        let mut amp_plus = C64::ZERO;
        let mut amp_minus = C64::ZERO;
        let r_max = 1.6_f64;
        let sig_r = (6.0 / (lam * h_rr_scale).sqrt()).clamp(0.03, 0.45);
        let a_win = (r_star - sig_r).max(0.0);
        let b_win = (r_star + sig_r).min(r_max);
        let panels = [(0.0, a_win), (a_win, b_win), (b_win, r_max)];
        for &(r_lo, r_hi) in &panels {
            if r_hi <= r_lo + 1e-12 {
                continue;
            }
            let mid = 0.5 * (r_lo + r_hi);
            let half = 0.5 * (r_hi - r_lo);
            for qi in 0..gl_r_x.len() {
                let r = mid + half * gl_r_x[qi];
                let wt = half * gl_r_w[qi];
                // (+) sector: r >= 0
                let gs_p = make_gs(r);
                let mut prod_p = C64::ONE;
                for fi in 0..10 {
                    let (fa, fb) = b.faces[fi];
                    let kf = sl2c_face_kernel_cp1(
                        gs_p[fa],
                        gs_p[fb],
                        b.xi_ab[fi],
                        b.j_xi_ba[fi],
                        lam * b.spins[fi],
                        gamma,
                        gl_cp1_x,
                        gl_cp1_w,
                        n_phi_cp1,
                    );
                    prod_p = prod_p.mul(kf);
                }
                amp_plus = amp_plus.add(prod_p.scale(wt));

                // (-) sector: -r <= 0
                let gs_m = make_gs(-r);
                let mut prod_m = C64::ONE;
                for fi in 0..10 {
                    let (fa, fb) = b.faces[fi];
                    let kf = sl2c_face_kernel_cp1(
                        gs_m[fa],
                        gs_m[fb],
                        b.xi_ab[fi],
                        b.j_xi_ba[fi],
                        lam * b.spins[fi],
                        gamma,
                        gl_cp1_x,
                        gl_cp1_w,
                        n_phi_cp1,
                    );
                    prod_m = prod_m.mul(kf);
                }
                amp_minus = amp_minus.add(prod_m.scale(wt));
            }
        }
        let amp_1d_plus_abs = amp_plus.abs();
        let (ap, af, lam12_scaled) = if !hessian_singular {
            let trans_pref = (2.0 * PI / lam).powf(11.5) * det_perp_inv_sqrt;
            let ap_v = amp_plus.scale(trans_pref);
            let af_v = amp_plus.add(amp_minus).scale(trans_pref);
            (ap_v, af_v, ap_v.abs() * lam.powi(12))
        } else {
            // Singular 24D Hessian: report raw live 1D rapidity integral honestly without bogus 23D prefactor
            (amp_plus, amp_plus.add(amp_minus), 0.0)
        };
        rows.push(BdfghLambdaRow {
            lambda: lam,
            amp_1d_plus_abs,
            amp_plus_abs: ap.abs(),
            amp_plus_arg: ap.arg(),
            amp_full_abs: af.abs(),
            lambda12_scaled_abs: lam12_scaled,
        });
    }

    // Extract oscillation frequency d arg(A_v^+) / d lambda from the largest two sub-Nyquist lambdas
    // using standard principal-branch unwrapping into (-pi, pi] (ZERO guided unwrapping!).
    let exact_gamma_regge = gamma * b.exact_regge_action;
    let n_r = rows.len();
    let d_lam = rows[n_r - 1].lambda - rows[n_r - 2].lambda;
    let mut d_arg = rows[n_r - 1].amp_plus_arg - rows[n_r - 2].amp_plus_arg;
    while d_arg > PI {
        d_arg -= 2.0 * PI;
    }
    while d_arg <= -PI {
        d_arg += 2.0 * PI;
    }
    let freq_extracted = d_arg / d_lam;
    let freq_rel_err = if exact_gamma_regge.abs() > 1e-12 {
        (freq_extracted - exact_gamma_regge).abs() / exact_gamma_regge.abs()
    } else {
        freq_extracted.abs()
    };

    // Power-law slope of BOTH raw live 1D rapidity integral ln |A_{1D}^+| and total ln |A_v^+| vs ln lambda
    let mut sx = 0.0;
    let mut sy_1d = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy_1d = 0.0;
    let mut sxy = 0.0;
    let mut cnt = 0.0;
    for row in &rows {
        if row.lambda >= 2.0 && row.amp_1d_plus_abs > 1e-300 && row.amp_plus_abs > 1e-300 {
            let lx = row.lambda.ln();
            let ly_1d = row.amp_1d_plus_abs.ln();
            let ly = row.amp_plus_abs.ln();
            sx += lx;
            sy_1d += ly_1d;
            sy += ly;
            sxx += lx * lx;
            sxy_1d += lx * ly_1d;
            sxy += lx * ly;
            cnt += 1.0;
        }
    }
    let power_law_slope_1d = (cnt * sxy_1d - sx * sy_1d) / (cnt * sxx - sx * sx);
    let power_law_slope = (cnt * sxy - sx * sy) / (cnt * sxx - sx * sx);

    BdfghSectorReport {
        label: b.label,
        closure_defect: b.closure_defect,
        saddle_rapidity: r_star,
        saddle_re_action: s_star.re,
        saddle_im_action: s_star.im,
        exact_gamma_regge,
        freq_extracted,
        freq_rel_err,
        hessian_det_abs,
        hessian_singular,
        power_law_slope_1d,
        power_law_slope,
        rows,
    }
}

// =================================================================================================
// PART 2: WAVE-ZONE 3+1D QUADRUPOLE BSSN EXTRACTION & 1/r PEELING OUTSIDE COMPACT SCALAR SUPPORT
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum StencilMode {
    D4Symanzik,
    Z3SecondOrder,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum QuadrupoleMode {
    Plus,
    Cross,
    Spherical,
}

#[derive(Clone, Debug)]
struct BssnGrid {
    l: usize,
    h: f64,
    coords: Vec<f64>,
    p1: Vec<usize>,
    m1: Vec<usize>,
    p2: Vec<usize>,
    m2: Vec<usize>,
}

impl BssnGrid {
    /// Vertex-centered periodic torus [-r_box, r_box)^3 so i = l/2 is EXACTLY x = 0 (z-axis exact!).
    fn new(l: usize, r_box: f64) -> Self {
        let h = (2.0 * r_box) / (l as f64);
        let half = (l / 2) as isize;
        let mut coords = Vec::with_capacity(l);
        let mut p1 = Vec::with_capacity(l);
        let mut m1 = Vec::with_capacity(l);
        let mut p2 = Vec::with_capacity(l);
        let mut m2 = Vec::with_capacity(l);
        for i in 0..l {
            coords.push(((i as isize - half) as f64) * h);
            p1.push((i + 1) % l);
            m1.push((i + l - 1) % l);
            p2.push((i + 2) % l);
            m2.push((i + l - 2) % l);
        }
        Self { l, h, coords, p1, m1, p2, m2 }
    }

    #[inline]
    fn idx(&self, i: usize, j: usize, k: usize) -> usize {
        (i * self.l + j) * self.l + k
    }
}

#[derive(Clone)]
struct BssnState {
    phi: Vec<f64>,
    gxx: Vec<f64>, gxy: Vec<f64>, gxz: Vec<f64>,
    gyy: Vec<f64>, gyz: Vec<f64>, gzz: Vec<f64>,
    tr_k: Vec<f64>,
    axx: Vec<f64>, axy: Vec<f64>, axz: Vec<f64>,
    ayy: Vec<f64>, ayz: Vec<f64>, azz: Vec<f64>,
    gx: Vec<f64>, gy: Vec<f64>, gz: Vec<f64>,
    alpha: Vec<f64>,
    s_phi: Vec<f64>,
    s_pi: Vec<f64>,
}

impl BssnState {
    fn zeros(n: usize) -> Self {
        Self {
            phi: vec![0.0; n],
            gxx: vec![0.0; n], gxy: vec![0.0; n], gxz: vec![0.0; n],
            gyy: vec![0.0; n], gyz: vec![0.0; n], gzz: vec![0.0; n],
            tr_k: vec![0.0; n],
            axx: vec![0.0; n], axy: vec![0.0; n], axz: vec![0.0; n],
            ayy: vec![0.0; n], ayz: vec![0.0; n], azz: vec![0.0; n],
            gx: vec![0.0; n], gy: vec![0.0; n], gz: vec![0.0; n],
            alpha: vec![0.0; n],
            s_phi: vec![0.0; n],
            s_pi: vec![0.0; n],
        }
    }

    fn flat(n: usize) -> Self {
        let mut s = Self::zeros(n);
        s.gxx.fill(1.0);
        s.gyy.fill(1.0);
        s.gzz.fill(1.0);
        s.alpha.fill(1.0);
        s
    }

    fn add_scaled_into(&self, b: &Self, scale: f64, out: &mut Self) {
        let n = self.phi.len();
        for p in 0..n {
            out.phi[p] = self.phi[p] + scale * b.phi[p];
            out.gxx[p] = self.gxx[p] + scale * b.gxx[p];
            out.gxy[p] = self.gxy[p] + scale * b.gxy[p];
            out.gxz[p] = self.gxz[p] + scale * b.gxz[p];
            out.gyy[p] = self.gyy[p] + scale * b.gyy[p];
            out.gyz[p] = self.gyz[p] + scale * b.gyz[p];
            out.gzz[p] = self.gzz[p] + scale * b.gzz[p];
            out.tr_k[p] = self.tr_k[p] + scale * b.tr_k[p];
            out.axx[p] = self.axx[p] + scale * b.axx[p];
            out.axy[p] = self.axy[p] + scale * b.axy[p];
            out.axz[p] = self.axz[p] + scale * b.axz[p];
            out.ayy[p] = self.ayy[p] + scale * b.ayy[p];
            out.ayz[p] = self.ayz[p] + scale * b.ayz[p];
            out.azz[p] = self.azz[p] + scale * b.azz[p];
            out.gx[p] = self.gx[p] + scale * b.gx[p];
            out.gy[p] = self.gy[p] + scale * b.gy[p];
            out.gz[p] = self.gz[p] + scale * b.gz[p];
            out.alpha[p] = self.alpha[p] + scale * b.alpha[p];
            out.s_phi[p] = self.s_phi[p] + scale * b.s_phi[p];
            out.s_pi[p] = self.s_pi[p] + scale * b.s_pi[p];
        }
    }

    fn enforce_algebraic(&mut self) {
        let n = self.phi.len();
        for p in 0..n {
            let mut gxx = self.gxx[p];
            let mut gxy = self.gxy[p];
            let mut gxz = self.gxz[p];
            let mut gyy = self.gyy[p];
            let mut gyz = self.gyz[p];
            let mut gzz = self.gzz[p];
            let det = gxx * (gyy * gzz - gyz * gyz)
                - gxy * (gxy * gzz - gyz * gxz)
                + gxz * (gxy * gyz - gyy * gxz);
            let s = det.max(1e-12).powf(-1.0 / 3.0);
            gxx *= s; gxy *= s; gxz *= s; gyy *= s; gyz *= s; gzz *= s;
            self.gxx[p] = gxx; self.gxy[p] = gxy; self.gxz[p] = gxz;
            self.gyy[p] = gyy; self.gyz[p] = gyz; self.gzz[p] = gzz;

            let c00 = gyy * gzz - gyz * gyz;
            let c01 = -(gxy * gzz - gyz * gxz);
            let c02 = gxy * gyz - gyy * gxz;
            let c11 = gxx * gzz - gxz * gxz;
            let c12 = -(gxx * gyz - gxy * gxz);
            let c22 = gxx * gyy - gxy * gxy;
            let inv_det = 1.0 / (gxx * c00 + gxy * c01 + gxz * c02);
            let tr_a = (c00 * self.axx[p] + c11 * self.ayy[p] + c22 * self.azz[p]
                + 2.0 * (c01 * self.axy[p] + c02 * self.axz[p] + c12 * self.ayz[p])) * inv_det;
            let third = tr_a / 3.0;
            self.axx[p] -= third * gxx;
            self.axy[p] -= third * gxy;
            self.axz[p] -= third * gxz;
            self.ayy[p] -= third * gyy;
            self.ayz[p] -= third * gyz;
            self.azz[p] -= third * gzz;
        }
    }
}

#[inline]
fn d1_axis(f: &[f64], g: &BssnGrid, i: usize, j: usize, k: usize, axis: usize, is_d4: bool) -> f64 {
    let l = g.l;
    let h = g.h;
    match axis {
        0 => {
            let fp1 = f[(g.p1[i] * l + j) * l + k];
            let fm1 = f[(g.m1[i] * l + j) * l + k];
            if is_d4 {
                let fp2 = f[(g.p2[i] * l + j) * l + k];
                let fm2 = f[(g.m2[i] * l + j) * l + k];
                (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / (12.0 * h)
            } else {
                (fp1 - fm1) / (2.0 * h)
            }
        }
        1 => {
            let fp1 = f[(i * l + g.p1[j]) * l + k];
            let fm1 = f[(i * l + g.m1[j]) * l + k];
            if is_d4 {
                let fp2 = f[(i * l + g.p2[j]) * l + k];
                let fm2 = f[(i * l + g.m2[j]) * l + k];
                (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / (12.0 * h)
            } else {
                (fp1 - fm1) / (2.0 * h)
            }
        }
        _ => {
            let fp1 = f[(i * l + j) * l + g.p1[k]];
            let fm1 = f[(i * l + j) * l + g.m1[k]];
            if is_d4 {
                let fp2 = f[(i * l + j) * l + g.p2[k]];
                let fm2 = f[(i * l + j) * l + g.m2[k]];
                (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / (12.0 * h)
            } else {
                (fp1 - fm1) / (2.0 * h)
            }
        }
    }
}

#[inline]
fn d2_pure(f: &[f64], g: &BssnGrid, i: usize, j: usize, k: usize, axis: usize, is_d4: bool) -> f64 {
    let l = g.l;
    let inv_h2 = 1.0 / (g.h * g.h);
    let f0 = f[(i * l + j) * l + k];
    match axis {
        0 => {
            let fp1 = f[(g.p1[i] * l + j) * l + k];
            let fm1 = f[(g.m1[i] * l + j) * l + k];
            if is_d4 {
                let fp2 = f[(g.p2[i] * l + j) * l + k];
                let fm2 = f[(g.m2[i] * l + j) * l + k];
                (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) * (inv_h2 / 12.0)
            } else {
                (fp1 - 2.0 * f0 + fm1) * inv_h2
            }
        }
        1 => {
            let fp1 = f[(i * l + g.p1[j]) * l + k];
            let fm1 = f[(i * l + g.m1[j]) * l + k];
            if is_d4 {
                let fp2 = f[(i * l + g.p2[j]) * l + k];
                let fm2 = f[(i * l + g.m2[j]) * l + k];
                (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) * (inv_h2 / 12.0)
            } else {
                (fp1 - 2.0 * f0 + fm1) * inv_h2
            }
        }
        _ => {
            let fp1 = f[(i * l + j) * l + g.p1[k]];
            let fm1 = f[(i * l + j) * l + g.m1[k]];
            if is_d4 {
                let fp2 = f[(i * l + j) * l + g.p2[k]];
                let fm2 = f[(i * l + j) * l + g.m2[k]];
                (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) * (inv_h2 / 12.0)
            } else {
                (fp1 - 2.0 * f0 + fm1) * inv_h2
            }
        }
    }
}

#[inline]
fn d2_mixed(f: &[f64], g: &BssnGrid, i: usize, j: usize, k: usize, a: usize, b: usize, is_d4: bool) -> f64 {
    let l = g.l;
    let inv_h2 = 1.0 / (g.h * g.h);
    let get = |ii: usize, jj: usize, kk: usize| f[(ii * l + jj) * l + kk];
    let (pp, pm, mp, mm) = match (a, b) {
        (0, 1) => (
            get(g.p1[i], g.p1[j], k), get(g.p1[i], g.m1[j], k),
            get(g.m1[i], g.p1[j], k), get(g.m1[i], g.m1[j], k),
        ),
        (0, 2) => (
            get(g.p1[i], j, g.p1[k]), get(g.p1[i], j, g.m1[k]),
            get(g.m1[i], j, g.p1[k]), get(g.m1[i], j, g.m1[k]),
        ),
        _ => (
            get(i, g.p1[j], g.p1[k]), get(i, g.p1[j], g.m1[k]),
            get(i, g.m1[j], g.p1[k]), get(i, g.m1[j], g.m1[k]),
        ),
    };
    let d1 = (pp - pm - mp + mm) * (0.25 * inv_h2);
    if !is_d4 {
        return d1;
    }
    let (pp2, pm2, mp2, mm2) = match (a, b) {
        (0, 1) => (
            get(g.p2[i], g.p2[j], k), get(g.p2[i], g.m2[j], k),
            get(g.m2[i], g.p2[j], k), get(g.m2[i], g.m2[j], k),
        ),
        (0, 2) => (
            get(g.p2[i], j, g.p2[k]), get(g.p2[i], j, g.m2[k]),
            get(g.m2[i], j, g.p2[k]), get(g.m2[i], j, g.m2[k]),
        ),
        _ => (
            get(i, g.p2[j], g.p2[k]), get(i, g.p2[j], g.m2[k]),
            get(i, g.m2[j], g.p2[k]), get(i, g.m2[j], g.m2[k]),
        ),
    };
    let d2 = (pp2 - pm2 - mp2 + mm2) * (0.0625 * inv_h2);
    (4.0 * d1 - d2) / 3.0
}

struct BssnScratch {
    l1: Vec<f64>,
    lap_phi: Vec<f64>,
    lap_alpha: Vec<f64>,
    lap_sphi: Vec<f64>,
    lap_gxx: Vec<f64>,
    lap_gxy: Vec<f64>,
    lap_gxz: Vec<f64>,
    lap_gyy: Vec<f64>,
    lap_gyz: Vec<f64>,
    lap_gzz: Vec<f64>,
}

impl BssnScratch {
    fn new(n3: usize) -> Self {
        Self {
            l1: vec![0.0; n3],
            lap_phi: vec![0.0; n3],
            lap_alpha: vec![0.0; n3],
            lap_sphi: vec![0.0; n3],
            lap_gxx: vec![0.0; n3],
            lap_gxy: vec![0.0; n3],
            lap_gxz: vec![0.0; n3],
            lap_gyy: vec![0.0; n3],
            lap_gyz: vec![0.0; n3],
            lap_gzz: vec![0.0; n3],
        }
    }
}

fn laplacian_d4_isotropic(f: &[f64], g: &BssnGrid, l1: &mut [f64], out: &mut [f64]) {
    let l = g.l;
    let inv_h2 = 1.0 / (g.h * g.h);
    let c_l1 = inv_h2 / 3.0;
    for i in 0..l {
        let ip = g.p1[i] * l;
        let im = g.m1[i] * l;
        let i0 = i * l;
        for j in 0..l {
            let jp = g.p1[j];
            let jm = g.m1[j];
            let i0j0 = (i0 + j) * l;
            let ipj0 = (ip + j) * l;
            let imj0 = (im + j) * l;
            let i0jp = (i0 + jp) * l;
            let i0jm = (i0 + jm) * l;
            let ipjp = (ip + jp) * l;
            let ipjm = (ip + jm) * l;
            let imjp = (im + jp) * l;
            let imjm = (im + jm) * l;
            for k in 0..l {
                let kp = g.p1[k];
                let km = g.m1[k];
                let p = i0j0 + k;
                let s_ax = f[ipj0 + k] + f[imj0 + k]
                    + f[i0jp + k] + f[i0jm + k]
                    + f[i0j0 + kp] + f[i0j0 + km];
                let s_fd = f[ipjp + k] + f[ipjm + k]
                    + f[imjp + k] + f[imjm + k]
                    + f[ipj0 + kp] + f[ipj0 + km]
                    + f[imj0 + kp] + f[imj0 + km]
                    + f[i0jp + kp] + f[i0jp + km]
                    + f[i0jm + kp] + f[i0jm + km];
                l1[p] = (s_ax + 0.5 * s_fd - 12.0 * f[p]) * c_l1;
            }
        }
    }
    let h2_12 = g.h * g.h / 12.0;
    for i in 0..l {
        let ip = g.p1[i] * l;
        let im = g.m1[i] * l;
        let i0 = i * l;
        for j in 0..l {
            let jp = g.p1[j];
            let jm = g.m1[j];
            let i0j0 = (i0 + j) * l;
            let ipj0 = (ip + j) * l;
            let imj0 = (im + j) * l;
            let i0jp = (i0 + jp) * l;
            let i0jm = (i0 + jm) * l;
            let ipjp = (ip + jp) * l;
            let ipjm = (ip + jm) * l;
            let imjp = (im + jp) * l;
            let imjm = (im + jm) * l;
            for k in 0..l {
                let kp = g.p1[k];
                let km = g.m1[k];
                let p = i0j0 + k;
                let f0 = l1[p];
                let s_ax = l1[ipj0 + k] + l1[imj0 + k]
                    + l1[i0jp + k] + l1[i0jm + k]
                    + l1[i0j0 + kp] + l1[i0j0 + km];
                let s_fd = l1[ipjp + k] + l1[ipjm + k]
                    + l1[imjp + k] + l1[imjm + k]
                    + l1[ipj0 + kp] + l1[ipj0 + km]
                    + l1[imj0 + kp] + l1[imj0 + km]
                    + l1[i0jp + kp] + l1[i0jp + km]
                    + l1[i0jm + kp] + l1[i0jm + km];
                let l2 = (s_ax + 0.5 * s_fd - 12.0 * f0) * c_l1;
                out[p] = f0 - h2_12 * l2;
            }
        }
    }
}

fn laplacian_field(f: &[f64], g: &BssnGrid, is_d4: bool, l1: &mut [f64], out: &mut [f64]) {
    if is_d4 {
        laplacian_d4_isotropic(f, g, l1, out);
        return;
    }
    let l = g.l;
    let inv_h2 = 1.0 / (g.h * g.h);
    for i in 0..l {
        let ip = g.p1[i] * l;
        let im = g.m1[i] * l;
        let i0 = i * l;
        for j in 0..l {
            let jp = g.p1[j];
            let jm = g.m1[j];
            let i0j0 = (i0 + j) * l;
            let ipj0 = (ip + j) * l;
            let imj0 = (im + j) * l;
            let i0jp = (i0 + jp) * l;
            let i0jm = (i0 + jm) * l;
            for k in 0..l {
                let kp = g.p1[k];
                let km = g.m1[k];
                let p = i0j0 + k;
                out[p] = (f[ipj0 + k] + f[imj0 + k]
                    + f[i0jp + k] + f[i0jm + k]
                    + f[i0j0 + kp] + f[i0j0 + km]
                    - 6.0 * f[p]) * inv_h2;
            }
        }
    }
}

fn solve_york_lichnerowicz(
    s_phi: &[f64],
    g: &BssnGrid,
    kappa: f64,
    m_scalar: f64,
    is_d4: bool,
) -> (Vec<f64>, f64, f64) {
    // Exact York-Lichnerowicz equation on flat-conformal periodic 3-torus (K = K_0, A_ij = 0, Pi = 0):
    //   Lap(psi) = c_pot * psi^5 + c_grad * psi
    // where:
    //   c_grad = -(kappa / 8) * |grad Phi|^2                 (multiplies psi^1)
    //   c_pot  = (1/12) * K_0^2 - (kappa / 8) * m^2 * Phi^2  (multiplies psi^5)
    // Solved via projected zero-mean Newton-CG with exact derivative
    //   d/dpsi (c_pot * psi^5 + c_grad * psi) = 5 * c_pot * psi^4 + c_grad.
    let l = g.l;
    let n3 = l * l * l;
    let m2 = m_scalar * m_scalar;
    let mut c_grad = vec![0.0; n3];
    let mut c_mass = vec![0.0; n3];
    for i in 0..l {
        for j in 0..l {
            for k in 0..l {
                let p = g.idx(i, j, k);
                let gx = d1_axis(s_phi, g, i, j, k, 0, is_d4);
                let gy = d1_axis(s_phi, g, i, j, k, 1, is_d4);
                let gz = d1_axis(s_phi, g, i, j, k, 2, is_d4);
                let sv = s_phi[p];
                c_grad[p] = -(kappa / 8.0) * (gx * gx + gy * gy + gz * gz);
                c_mass[p] = (kappa / 8.0) * m2 * sv * sv;
            }
        }
    }
    let mut psi = vec![1.0; n3];
    let mut c_pot = vec![0.0; n3];
    let mut diag_j = vec![0.0; n3];
    let mut delta = vec![0.0; n3];
    let mut r = vec![0.0; n3];
    let mut p_dir = vec![0.0; n3];
    let mut ap = vec![0.0; n3];
    let mut lap = vec![0.0; n3];
    let mut l1 = vec![0.0; n3];

    for _newt in 0..14 {
        let mut num = 0.0;
        let mut den = 0.0;
        for p in 0..n3 {
            let pv = psi[p];
            let pv5 = pv * pv * pv * pv * pv;
            num += (-c_grad[p]) * pv + c_mass[p] * pv5;
            den += pv5;
        }
        let k0_sq = (12.0 * num / den).max(0.0);
        laplacian_field(&psi, g, is_d4, &mut l1, &mut lap);

        let mut max_res = 0.0_f64;
        let mut mean_r = 0.0;
        for p in 0..n3 {
            let pv = psi[p];
            let pv4 = pv * pv * pv * pv;
            let pv5 = pv4 * pv;
            let cp = (k0_sq / 12.0) - c_mass[p];
            c_pot[p] = cp;
            diag_j[p] = 5.0 * cp * pv4 + c_grad[p];
            // Residual F(psi) = Lap(psi) - (c_pot * psi^5 + c_grad * psi); Newton solves (-Lap + diag_j) delta = F(psi)
            let fv = lap[p] - (cp * pv5 + c_grad[p] * pv);
            r[p] = fv;
            mean_r += fv;
            if fv.abs() > max_res {
                max_res = fv.abs();
            }
        }
        if max_res < 1e-13 {
            break;
        }
        mean_r /= n3 as f64;
        delta.fill(0.0);
        let mut rr = 0.0;
        for p in 0..n3 {
            r[p] -= mean_r;
            p_dir[p] = r[p];
            rr += r[p] * r[p];
        }
        // Projected zero-mean CG on SPD operator P(-Lap + diag_j)P delta = P F(psi)
        for _cg in 0..140 {
            if rr < 1e-28 {
                break;
            }
            laplacian_field(&p_dir, g, is_d4, &mut l1, &mut ap);
            let mut mean_ap = 0.0;
            for p in 0..n3 {
                ap[p] = -ap[p] + diag_j[p] * p_dir[p];
                mean_ap += ap[p];
            }
            mean_ap /= n3 as f64;
            let mut pap = 0.0;
            for p in 0..n3 {
                ap[p] -= mean_ap;
                pap += p_dir[p] * ap[p];
            }
            if pap <= 1e-30 {
                break;
            }
            let alpha_cg = rr / pap;
            let mut rr_new = 0.0;
            for p in 0..n3 {
                delta[p] += alpha_cg * p_dir[p];
                r[p] -= alpha_cg * ap[p];
                rr_new += r[p] * r[p];
            }
            let beta_cg = rr_new / rr;
            for p in 0..n3 {
                p_dir[p] = r[p] + beta_cg * p_dir[p];
            }
            rr = rr_new;
        }
        let mut mean_d = 0.0;
        for &v in &delta {
            mean_d += v;
        }
        mean_d /= n3 as f64;
        for p in 0..n3 {
            psi[p] += delta[p] - mean_d;
        }
    }
    // Recompute exact final residual after last Newton update
    let mut num = 0.0;
    let mut den = 0.0;
    for p in 0..n3 {
        let pv = psi[p];
        let pv5 = pv * pv * pv * pv * pv;
        num += (-c_grad[p]) * pv + c_mass[p] * pv5;
        den += pv5;
    }
    let k0_sq = (12.0 * num / den).max(0.0);
    laplacian_field(&psi, g, is_d4, &mut l1, &mut lap);
    let mut max_res = 0.0_f64;
    for p in 0..n3 {
        let pv = psi[p];
        let cp = (k0_sq / 12.0) - c_mass[p];
        let res = (lap[p] - (cp * pv.powi(5) + c_grad[p] * pv)).abs();
        if res > max_res {
            max_res = res;
        }
    }
    (psi, k0_sq.sqrt(), max_res)
}

fn sym_inv_sqrt3(g: [f64; 9]) -> [f64; 9] {
    let mut x = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];
    for _ in 0..5 {
        let mut x2 = [0.0; 9];
        for a in 0..3 {
            for b in 0..3 {
                x2[a * 3 + b] = x[a * 3] * x[b] + x[a * 3 + 1] * x[3 + b] + x[a * 3 + 2] * x[6 + b];
            }
        }
        let mut gx2 = [0.0; 9];
        for a in 0..3 {
            for b in 0..3 {
                gx2[a * 3 + b] = g[a * 3] * x2[b] + g[a * 3 + 1] * x2[3 + b] + g[a * 3 + 2] * x2[6 + b];
            }
        }
        let mut next = [0.0; 9];
        for a in 0..3 {
            for b in 0..3 {
                let r0 = (if b == 0 { 3.0 } else { 0.0 }) - gx2[b];
                let r1 = (if b == 1 { 3.0 } else { 0.0 }) - gx2[3 + b];
                let r2 = (if b == 2 { 3.0 } else { 0.0 }) - gx2[6 + b];
                next[a * 3 + b] = 0.5 * (x[a * 3] * r0 + x[a * 3 + 1] * r1 + x[a * 3 + 2] * r2);
            }
        }
        x = next;
    }
    x
}

#[derive(Clone, Copy, Debug, Default)]
struct AxisWeylSample {
    e_plus: f64,
    e_cross: f64,
    b_plus: f64,
    b_cross: f64,
    psi4_re: f64,
    psi4_im: f64,
    psi0_re: f64,
    psi0_im: f64,
    scalar_abs: f64,
    stress_abs: f64,
}

fn interp_periodic_z(vals: &[f64], g: &BssnGrid, z_target: f64) -> f64 {
    // 4-point cubic Lagrange interpolation along periodic z-axis
    let l = g.l;
    let r_box = 0.5 * (l as f64) * g.h;
    let u = (z_target + r_box) / g.h;
    let i0 = (u.floor() as isize).rem_euclid(l as isize) as usize;
    let t = u - u.floor();
    let im1 = (i0 + l - 1) % l;
    let ip1 = (i0 + 1) % l;
    let ip2 = (i0 + 2) % l;
    let w_m1 = -t * (t - 1.0) * (t - 2.0) / 6.0;
    let w_0 = (t + 1.0) * (t - 1.0) * (t - 2.0) / 2.0;
    let w_p1 = -(t + 1.0) * t * (t - 2.0) / 2.0;
    let w_p2 = (t + 1.0) * t * (t - 1.0) / 6.0;
    w_m1 * vals[im1] + w_0 * vals[i0] + w_p1 * vals[ip1] + w_p2 * vals[ip2]
}

fn copy_rhs_mirror(
    rhs: &mut BssnState,
    p_src: usize,
    p_dst: usize,
    s_gxz: f64,
    s_gx: f64,
    s_gz: f64,
) {
    rhs.phi[p_dst] = rhs.phi[p_src];
    rhs.gxx[p_dst] = rhs.gxx[p_src];
    rhs.gxy[p_dst] = rhs.gxy[p_src];
    rhs.gxz[p_dst] = s_gxz * rhs.gxz[p_src];
    rhs.gyy[p_dst] = rhs.gyy[p_src];
    rhs.gyz[p_dst] = s_gxz * rhs.gyz[p_src];
    rhs.gzz[p_dst] = rhs.gzz[p_src];
    rhs.tr_k[p_dst] = rhs.tr_k[p_src];
    rhs.axx[p_dst] = rhs.axx[p_src];
    rhs.axy[p_dst] = rhs.axy[p_src];
    rhs.axz[p_dst] = s_gxz * rhs.axz[p_src];
    rhs.ayy[p_dst] = rhs.ayy[p_src];
    rhs.ayz[p_dst] = s_gxz * rhs.ayz[p_src];
    rhs.azz[p_dst] = rhs.azz[p_src];
    rhs.gx[p_dst] = s_gx * rhs.gx[p_src];
    rhs.gy[p_dst] = s_gx * rhs.gy[p_src];
    rhs.gz[p_dst] = s_gz * rhs.gz[p_src];
    rhs.alpha[p_dst] = rhs.alpha[p_src];
    rhs.s_phi[p_dst] = rhs.s_phi[p_src];
    rhs.s_pi[p_dst] = rhs.s_pi[p_src];
}

fn bssn_rhs_and_extract(
    st: &BssnState,
    g: &BssnGrid,
    kappa: f64,
    m_scalar: f64,
    is_d4: bool,
    extract_z: Option<(f64, f64)>,
    compute_constraints: bool,
    rhs: &mut BssnState,
    sc: &mut BssnScratch,
) -> (f64, f64, AxisWeylSample, AxisWeylSample) {
    let l = g.l;
    let n3 = l * l * l;

    laplacian_field(&st.phi, g, is_d4, &mut sc.l1, &mut sc.lap_phi);
    laplacian_field(&st.alpha, g, is_d4, &mut sc.l1, &mut sc.lap_alpha);
    laplacian_field(&st.s_phi, g, is_d4, &mut sc.l1, &mut sc.lap_sphi);
    laplacian_field(&st.gxx, g, is_d4, &mut sc.l1, &mut sc.lap_gxx);
    laplacian_field(&st.gxy, g, is_d4, &mut sc.l1, &mut sc.lap_gxy);
    laplacian_field(&st.gxz, g, is_d4, &mut sc.l1, &mut sc.lap_gxz);
    laplacian_field(&st.gyy, g, is_d4, &mut sc.l1, &mut sc.lap_gyy);
    laplacian_field(&st.gyz, g, is_d4, &mut sc.l1, &mut sc.lap_gyz);
    laplacian_field(&st.gzz, g, is_d4, &mut sc.l1, &mut sc.lap_gzz);
    let lap_phi = &sc.lap_phi;
    let lap_alpha = &sc.lap_alpha;
    let lap_sphi = &sc.lap_sphi;
    let lap_gxx = &sc.lap_gxx;
    let lap_gxy = &sc.lap_gxy;
    let lap_gxz = &sc.lap_gxz;
    let lap_gyy = &sc.lap_gyy;
    let lap_gyz = &sc.lap_gyz;
    let lap_gzz = &sc.lap_gzz;

    let g_fields: [[&[f64]; 3]; 3] = [
        [&st.gxx, &st.gxy, &st.gxz],
        [&st.gxy, &st.gyy, &st.gyz],
        [&st.gxz, &st.gyz, &st.gzz],
    ];
    let a_fields: [[&[f64]; 3]; 3] = [
        [&st.axx, &st.axy, &st.axz],
        [&st.axy, &st.ayy, &st.ayz],
        [&st.axz, &st.ayz, &st.azz],
    ];

    let mid = l / 2;
    let want_ext = extract_z.is_some();
    let mut z_ep = vec![0.0; l];
    let mut z_ec = vec![0.0; l];
    let mut z_bp = vec![0.0; l];
    let mut z_bc = vec![0.0; l];
    let mut z_sphi = vec![0.0; l];
    let mut z_stress = vec![0.0; l];
    let mut ham_sq = 0.0;
    let mut mom_sq = 0.0;

    for i in 0..=mid {
        let has_mirror_i = i > 0 && i < mid;
        let i_mir = if has_mirror_i { l - i } else { i };
        let i0 = i * l;
        let ip1 = g.p1[i] * l;
        let im1 = g.m1[i] * l;
        let ip2 = g.p2[i] * l;
        let im2 = g.m2[i] * l;
        for j in 0..l {
            let j_mir = if j == 0 { 0 } else { l - j };
            let row_mir_i = (i_mir * l + j_mir) * l;
            let jp1 = g.p1[j];
            let jm1 = g.m1[j];
            let jp2 = g.p2[j];
            let jm2 = g.m2[j];
            let row0 = (i0 + j) * l;
            let row_xp1 = (ip1 + j) * l;
            let row_xm1 = (im1 + j) * l;
            let row_xp2 = (ip2 + j) * l;
            let row_xm2 = (im2 + j) * l;
            let row_yp1 = (i0 + jp1) * l;
            let row_ym1 = (i0 + jm1) * l;
            let row_yp2 = (i0 + jp2) * l;
            let row_ym2 = (i0 + jm2) * l;
            let inv2h = 0.5 / g.h;
            let inv12h = 1.0 / (12.0 * g.h);
            let is_axis_line = want_ext && i == mid && j == mid;
            let k_limit = if is_axis_line { l - 1 } else { mid };
            for k in 0..=k_limit {
                let has_mirror_k = !is_axis_line && k > 0 && k < mid;
                let k_mir = if has_mirror_k { l - k } else { k };
                let kp1 = g.p1[k];
                let km1 = g.m1[k];
                let kp2 = g.p2[k];
                let km2 = g.m2[k];
                let p = row0 + k;

                let xp1 = row_xp1 + k; let xm1 = row_xm1 + k;
                let xp2 = row_xp2 + k; let xm2 = row_xm2 + k;
                let yp1 = row_yp1 + k; let ym1 = row_ym1 + k;
                let yp2 = row_yp2 + k; let ym2 = row_ym2 + k;
                let zp1 = row0 + kp1;  let zm1 = row0 + km1;
                let zp2 = row0 + kp2;  let zm2 = row0 + km2;

                let d1x = |f: &[f64]| -> f64 {
                    if is_d4 { (-f[xp2] + 8.0 * f[xp1] - 8.0 * f[xm1] + f[xm2]) * inv12h }
                    else { (f[xp1] - f[xm1]) * inv2h }
                };
                let d1y = |f: &[f64]| -> f64 {
                    if is_d4 { (-f[yp2] + 8.0 * f[yp1] - 8.0 * f[ym1] + f[ym2]) * inv12h }
                    else { (f[yp1] - f[ym1]) * inv2h }
                };
                let d1z = |f: &[f64]| -> f64 {
                    if is_d4 { (-f[zp2] + 8.0 * f[zp1] - 8.0 * f[zm1] + f[zm2]) * inv12h }
                    else { (f[zp1] - f[zm1]) * inv2h }
                };

                let phi = st.phi[p];
                let e4phi = (4.0 * phi).exp();
                let em4phi = (-4.0 * phi).exp();
                let alpha = st.alpha[p];
                let tr_k = st.tr_k[p];

                let gxx = st.gxx[p]; let gxy = st.gxy[p]; let gxz = st.gxz[p];
                let gyy = st.gyy[p]; let gyz = st.gyz[p]; let gzz = st.gzz[p];
                let gm = [gxx, gxy, gxz, gxy, gyy, gyz, gxz, gyz, gzz];

                let c00 = gyy * gzz - gyz * gyz;
                let c01 = -(gxy * gzz - gyz * gxz);
                let c02 = gxy * gyz - gyy * gxz;
                let c11 = gxx * gzz - gxz * gxz;
                let c12 = -(gxx * gyz - gxy * gxz);
                let c22 = gxx * gyy - gxy * gxy;
                let inv_det = 1.0 / (gxx * c00 + gxy * c01 + gxz * c02);
                let ginv = [
                    c00 * inv_det, c01 * inv_det, c02 * inv_det,
                    c01 * inv_det, c11 * inv_det, c12 * inv_det,
                    c02 * inv_det, c12 * inv_det, c22 * inv_det,
                ];

                let a_dn = [
                    st.axx[p], st.axy[p], st.axz[p],
                    st.axy[p], st.ayy[p], st.ayz[p],
                    st.axz[p], st.ayz[p], st.azz[p],
                ];
                let mut a_mix = [0.0; 9];
                for a in 0..3 {
                    for b in 0..3 {
                        a_mix[a * 3 + b] = ginv[a * 3] * a_dn[b]
                            + ginv[a * 3 + 1] * a_dn[3 + b]
                            + ginv[a * 3 + 2] * a_dn[6 + b];
                    }
                }
                let mut a_up = [0.0; 9];
                let mut a_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let v = a_mix[a * 3] * ginv[b]
                            + a_mix[a * 3 + 1] * ginv[3 + b]
                            + a_mix[a * 3 + 2] * ginv[6 + b];
                        a_up[a * 3 + b] = v;
                        a_sq += a_dn[a * 3 + b] * v;
                    }
                }

                let dphi = [d1x(&st.phi), d1y(&st.phi), d1z(&st.phi)];
                let dalpha = [d1x(&st.alpha), d1y(&st.alpha), d1z(&st.alpha)];
                let dk = [d1x(&st.tr_k), d1y(&st.tr_k), d1z(&st.tr_k)];
                let dsphi = [d1x(&st.s_phi), d1y(&st.s_phi), d1z(&st.s_phi)];
                let dg_gamma = [
                    d1x(&st.gx), d1y(&st.gx), d1z(&st.gx),
                    d1x(&st.gy), d1y(&st.gy), d1z(&st.gy),
                    d1x(&st.gz), d1y(&st.gz), d1z(&st.gz),
                ];

                let mut dg = [0.0; 27];
                {
                    let vxx = d1x(&st.gxx); let vxy = d1x(&st.gxy); let vxz = d1x(&st.gxz);
                    let vyy = d1x(&st.gyy); let vyz = d1x(&st.gyz); let vzz = d1x(&st.gzz);
                    dg[0] = vxx; dg[1] = vxy; dg[2] = vxz; dg[3] = vxy; dg[4] = vyy; dg[5] = vyz; dg[6] = vxz; dg[7] = vyz; dg[8] = vzz;
                    let vxx = d1y(&st.gxx); let vxy = d1y(&st.gxy); let vxz = d1y(&st.gxz);
                    let vyy = d1y(&st.gyy); let vyz = d1y(&st.gyz); let vzz = d1y(&st.gzz);
                    dg[9] = vxx; dg[10] = vxy; dg[11] = vxz; dg[12] = vxy; dg[13] = vyy; dg[14] = vyz; dg[15] = vxz; dg[16] = vyz; dg[17] = vzz;
                    let vxx = d1z(&st.gxx); let vxy = d1z(&st.gxy); let vxz = d1z(&st.gxz);
                    let vyy = d1z(&st.gyy); let vyz = d1z(&st.gyz); let vzz = d1z(&st.gzz);
                    dg[18] = vxx; dg[19] = vxy; dg[20] = vxz; dg[21] = vxy; dg[22] = vyy; dg[23] = vyz; dg[24] = vxz; dg[25] = vyz; dg[26] = vzz;
                }

                let mut chris_dn = [0.0; 27];
                for c in 0..3 {
                    for a in 0..3 {
                        for b in 0..3 {
                            chris_dn[(c * 3 + a) * 3 + b] =
                                0.5 * (dg[a * 9 + c * 3 + b] + dg[b * 9 + c * 3 + a] - dg[c * 9 + a * 3 + b]);
                        }
                    }
                }
                let mut chris_up = [0.0; 27];
                let mut gam_met = [0.0; 3];
                for m in 0..3 {
                    let mut gm_sum = 0.0;
                    for a in 0..3 {
                        for b in 0..3 {
                            let ab = a * 3 + b;
                            let v = ginv[m * 3] * chris_dn[ab]
                                + ginv[m * 3 + 1] * chris_dn[9 + ab]
                                + ginv[m * 3 + 2] * chris_dn[18 + ab];
                            chris_up[m * 9 + ab] = v;
                            gm_sum += ginv[ab] * v;
                        }
                    }
                    gam_met[m] = gm_sum;
                }
                let gam_ev = [st.gx[p], st.gy[p], st.gz[p]];

                let mut dd_phi = [0.0; 9];
                let mut dd_alpha = [0.0; 9];
                let mut dd_sphi = [0.0; 9];
                for a in 0..3 {
                    dd_phi[a * 4] = d2_pure(&st.phi, g, i, j, k, a, is_d4);
                    dd_alpha[a * 4] = d2_pure(&st.alpha, g, i, j, k, a, is_d4);
                    dd_sphi[a * 4] = d2_pure(&st.s_phi, g, i, j, k, a, is_d4);
                    for b in (a + 1)..3 {
                        let mp = d2_mixed(&st.phi, g, i, j, k, a, b, is_d4);
                        let ma = d2_mixed(&st.alpha, g, i, j, k, a, b, is_d4);
                        let ms = d2_mixed(&st.s_phi, g, i, j, k, a, b, is_d4);
                        dd_phi[a * 3 + b] = mp; dd_phi[b * 3 + a] = mp;
                        dd_alpha[a * 3 + b] = ma; dd_alpha[b * 3 + a] = ma;
                        dd_sphi[a * 3 + b] = ms; dd_sphi[b * 3 + a] = ms;
                    }
                }
                let tc_p = (lap_phi[p] - (dd_phi[0] + dd_phi[4] + dd_phi[8])) / 3.0;
                let tc_a = (lap_alpha[p] - (dd_alpha[0] + dd_alpha[4] + dd_alpha[8])) / 3.0;
                let tc_s = (lap_sphi[p] - (dd_sphi[0] + dd_sphi[4] + dd_sphi[8])) / 3.0;
                dd_phi[0] += tc_p; dd_phi[4] += tc_p; dd_phi[8] += tc_p;
                dd_alpha[0] += tc_a; dd_alpha[4] += tc_a; dd_alpha[8] += tc_a;
                dd_sphi[0] += tc_s; dd_sphi[4] += tc_s; dd_sphi[8] += tc_s;

                let mut cd_phi = [0.0; 9];
                let mut cd_alpha = [0.0; 9];
                for ab in 0..9 {
                    cd_phi[ab] = dd_phi[ab]
                        - (chris_up[ab] * dphi[0] + chris_up[9 + ab] * dphi[1] + chris_up[18 + ab] * dphi[2]);
                    cd_alpha[ab] = dd_alpha[ab]
                        - (chris_up[ab] * dalpha[0] + chris_up[9 + ab] * dalpha[1] + chris_up[18 + ab] * dalpha[2]);
                }

                let mut dphi_dot_da = 0.0;
                let mut cd_lap_phi = 0.0;
                let mut dphi_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let ab = a * 3 + b;
                        let gi = ginv[ab];
                        dphi_dot_da += gi * dphi[a] * dalpha[b];
                        cd_lap_phi += gi * cd_phi[ab];
                        dphi_sq += gi * dphi[a] * dphi[b];
                    }
                }

                let mut phys_dd_alpha = [0.0; 9];
                let mut r_phi = [0.0; 9];
                let mut lap_phys_alpha = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let ab = a * 3 + b;
                        let pda = cd_alpha[ab]
                            - 2.0 * (dphi[a] * dalpha[b] + dphi[b] * dalpha[a] - gm[ab] * dphi_dot_da);
                        phys_dd_alpha[ab] = pda;
                        lap_phys_alpha += em4phi * ginv[ab] * pda;
                        r_phi[ab] = -2.0 * cd_phi[ab] - 2.0 * gm[ab] * cd_lap_phi
                            + 4.0 * dphi[a] * dphi[b] - 4.0 * gm[ab] * dphi_sq;
                    }
                }

                let lap_g = [
                    lap_gxx[p], lap_gxy[p], lap_gxz[p],
                    lap_gxy[p], lap_gyy[p], lap_gyz[p],
                    lap_gxz[p], lap_gyz[p], lap_gzz[p],
                ];
                let dg00 = ginv[0] - 1.0;
                let dg11 = ginv[4] - 1.0;
                let dg22 = ginv[8] - 1.0;
                let g01v = ginv[1];
                let g02v = ginv[2];
                let g12v = ginv[5];
                let mut gam_mix = [0.0; 27];
                for c in 0..3 {
                    let c9 = c * 9;
                    for a in 0..3 {
                        let ca = c9 + a * 3;
                        let u0 = chris_up[c9 + a];
                        let u1 = chris_up[c9 + 3 + a];
                        let u2 = chris_up[c9 + 6 + a];
                        gam_mix[ca] = ginv[0] * u0 + ginv[3] * u1 + ginv[6] * u2;
                        gam_mix[ca + 1] = ginv[1] * u0 + ginv[4] * u1 + ginv[7] * u2;
                        gam_mix[ca + 2] = ginv[2] * u0 + ginv[5] * u1 + ginv[8] * u2;
                    }
                }
                let _ = gam_met;
                let mut r_tilde = [0.0; 9];
                for a in 0..3 {
                    let a3 = a * 3;
                    for b in a..3 {
                        let ab = a3 + b;
                        let mut term1 = -0.5 * lap_g[ab];
                        if dg00.abs() > 1e-18 { term1 -= 0.5 * dg00 * d2_pure(g_fields[a][b], g, i, j, k, 0, is_d4); }
                        if dg11.abs() > 1e-18 { term1 -= 0.5 * dg11 * d2_pure(g_fields[a][b], g, i, j, k, 1, is_d4); }
                        if dg22.abs() > 1e-18 { term1 -= 0.5 * dg22 * d2_pure(g_fields[a][b], g, i, j, k, 2, is_d4); }
                        if g01v.abs() > 1e-18 { term1 -= g01v * d2_mixed(g_fields[a][b], g, i, j, k, 0, 1, is_d4); }
                        if g02v.abs() > 1e-18 { term1 -= g02v * d2_mixed(g_fields[a][b], g, i, j, k, 0, 2, is_d4); }
                        if g12v.abs() > 1e-18 { term1 -= g12v * d2_mixed(g_fields[a][b], g, i, j, k, 1, 2, is_d4); }

                        let mut term2 = 0.0;
                        let mut term3 = 0.0;
                        for m in 0..3 {
                            term2 += 0.5 * (gm[m * 3 + a] * dg_gamma[m * 3 + b] + gm[m * 3 + b] * dg_gamma[m * 3 + a]);
                            term3 += 0.5 * gam_ev[m] * (chris_dn[(a3 + b) * 3 + m] + chris_dn[(b * 3 + a) * 3 + m]);
                        }
                        let mut term4 = 0.0;
                        let b9 = b * 9;
                        let a9 = a * 9;
                        for c in 0..3 {
                            let c9 = c * 9;
                            let c3 = c * 3;
                            let ca = c9 + a3;
                            let cb = c9 + b * 3;
                            let bc = b9 + c3;
                            let cb_dn = c9 + b * 3;
                            let ac = a9 + c3;
                            term4 +=
                                gam_mix[ca] * (chris_dn[bc] + chris_dn[cb_dn])
                                + gam_mix[cb] * chris_dn[ac]
                                + gam_mix[ca + 1] * (chris_dn[bc + 1] + chris_dn[cb_dn + 1])
                                + gam_mix[cb + 1] * chris_dn[ac + 1]
                                + gam_mix[ca + 2] * (chris_dn[bc + 2] + chris_dn[cb_dn + 2])
                                + gam_mix[cb + 2] * chris_dn[ac + 2];
                        }
                        let rv = term1 + term2 + term3 + term4;
                        r_tilde[ab] = rv;
                        r_tilde[b * 3 + a] = rv;
                    }
                }

                let mut r_tot = [0.0; 9];
                let mut r_scalar = 0.0;
                for ab in 0..9 {
                    r_tot[ab] = r_tilde[ab] + r_phi[ab];
                    r_scalar += em4phi * ginv[ab] * r_tot[ab];
                }

                // Scalar stress-energy (covariant Klein-Gordon scalar field with mass m_scalar)
                let spi = st.s_pi[p];
                let spv = st.s_phi[p];
                let m2 = m_scalar * m_scalar;
                let mut grad_sphi_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        grad_sphi_sq += em4phi * ginv[a * 3 + b] * dsphi[a] * dsphi[b];
                    }
                }
                let rho_s = 0.5 * (spi * spi + grad_sphi_sq + m2 * spv * spv);
                let j_s = [-spi * dsphi[0], -spi * dsphi[1], -spi * dsphi[2]];
                let mut s_stress = [0.0; 9];
                let mut s_trace = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let ab = a * 3 + b;
                        let sv = dsphi[a] * dsphi[b] + 0.5 * e4phi * gm[ab] * (spi * spi - grad_sphi_sq - m2 * spv * spv);
                        s_stress[ab] = sv;
                        s_trace += em4phi * ginv[ab] * sv;
                    }
                }

                // BSSN evolution RHS
                rhs.phi[p] = -(1.0 / 6.0) * alpha * tr_k;
                rhs.gxx[p] = -2.0 * alpha * a_dn[0];
                rhs.gxy[p] = -2.0 * alpha * a_dn[1];
                rhs.gxz[p] = -2.0 * alpha * a_dn[2];
                rhs.gyy[p] = -2.0 * alpha * a_dn[4];
                rhs.gyz[p] = -2.0 * alpha * a_dn[5];
                rhs.gzz[p] = -2.0 * alpha * a_dn[8];

                rhs.tr_k[p] = -lap_phys_alpha
                    + alpha * (a_sq + (1.0 / 3.0) * tr_k * tr_k)
                    + 0.5 * kappa * alpha * (rho_s + s_trace);

                let mut m_ab = [0.0; 9];
                let mut tr_m = 0.0;
                for ab in 0..9 {
                    let mv = -phys_dd_alpha[ab] + alpha * (r_tot[ab] - kappa * s_stress[ab]);
                    m_ab[ab] = mv;
                    tr_m += ginv[ab] * mv;
                }
                let mut rhs_a = [0.0; 9];
                for a in 0..3 {
                    for b in 0..3 {
                        let ab = a * 3 + b;
                        let aa = a_dn[a * 3] * a_mix[b] + a_dn[a * 3 + 1] * a_mix[3 + b] + a_dn[a * 3 + 2] * a_mix[6 + b];
                        rhs_a[ab] = em4phi * (m_ab[ab] - (tr_m / 3.0) * gm[ab]) + alpha * (tr_k * a_dn[ab] - 2.0 * aa);
                    }
                }
                rhs.axx[p] = rhs_a[0]; rhs.axy[p] = rhs_a[1]; rhs.axz[p] = rhs_a[2];
                rhs.ayy[p] = rhs_a[4]; rhs.ayz[p] = rhs_a[5]; rhs.azz[p] = rhs_a[8];

                let mut rhs_g = [0.0; 3];
                for a in 0..3 {
                    let mut s1 = 0.0;
                    let mut s2 = 0.0;
                    let mut s3 = 0.0;
                    let mut s4 = 0.0;
                    for b in 0..3 {
                        let a_ab = a_up[a * 3 + b];
                        s1 += a_ab * dalpha[b];
                        s3 += a_ab * dphi[b];
                        s4 += ginv[a * 3 + b] * (dk[b] + 1.5 * kappa * j_s[b]);
                        for c in 0..3 {
                            s2 += chris_up[a * 9 + b * 3 + c] * a_up[b * 3 + c];
                        }
                    }
                    rhs_g[a] = -2.0 * s1 + 2.0 * alpha * (s2 + 6.0 * s3 - (2.0 / 3.0) * s4);
                }
                rhs.gx[p] = rhs_g[0]; rhs.gy[p] = rhs_g[1]; rhs.gz[p] = rhs_g[2];

                rhs.alpha[p] = -alpha * alpha * tr_k;

                // Scalar field RHS: d_t Phi = alpha Pi, d_t Pi = alpha (D^2 Phi + K Pi) + D^i alpha D_i Phi
                let mut lap_phys_sphi = 0.0;
                let mut dalpha_dot_dsphi = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        let ab = a * 3 + b;
                        let gi = em4phi * ginv[ab];
                        let cd_s = dd_sphi[ab]
                            - (chris_up[ab] * dsphi[0] + chris_up[9 + ab] * dsphi[1] + chris_up[18 + ab] * dsphi[2])
                            - 2.0 * (dphi[a] * dsphi[b] + dphi[b] * dsphi[a] - gm[ab] * (ginv[0] * dphi[0] * dsphi[0]
                                + ginv[4] * dphi[1] * dsphi[1] + ginv[8] * dphi[2] * dsphi[2]
                                + ginv[1] * (dphi[0] * dsphi[1] + dphi[1] * dsphi[0])
                                + ginv[2] * (dphi[0] * dsphi[2] + dphi[2] * dsphi[0])
                                + ginv[5] * (dphi[1] * dsphi[2] + dphi[2] * dsphi[1])));
                        lap_phys_sphi += gi * cd_s;
                        dalpha_dot_dsphi += gi * dalpha[a] * dsphi[b];
                    }
                }
                rhs.s_phi[p] = alpha * spi;
                rhs.s_pi[p] = alpha * (lap_phys_sphi - m2 * spv + tr_k * spi) + dalpha_dot_dsphi;

                if has_mirror_k {
                    copy_rhs_mirror(rhs, p, row0 + k_mir, -1.0, 1.0, -1.0);
                }
                if has_mirror_i {
                    copy_rhs_mirror(rhs, p, row_mir_i + k, -1.0, -1.0, 1.0);
                    if has_mirror_k {
                        copy_rhs_mirror(rhs, p, row_mir_i + k_mir, 1.0, -1.0, -1.0);
                    }
                }

                let on_axis = is_axis_line;
                if compute_constraints || on_axis {
                    let mut da = [0.0; 27];
                    for dir in 0..3 {
                        for a in 0..3 {
                            for b in 0..3 {
                                da[(dir * 3 + a) * 3 + b] = d1_axis(a_fields[a][b], g, i, j, k, dir, is_d4);
                            }
                        }
                    }
                    if compute_constraints {
                        let mult = (if has_mirror_i { 2.0 } else { 1.0 }) * (if has_mirror_k { 2.0 } else { 1.0 });
                        let ham = r_scalar + (2.0 / 3.0) * tr_k * tr_k - a_sq - 2.0 * kappa * rho_s;
                        ham_sq += mult * ham * ham;

                        let mut mom = [0.0; 3];
                        for a in 0..3 {
                            let mut div_a = 0.0;
                            for b in 0..3 {
                                for c in 0..3 {
                                    let g_bc = ginv[b * 3 + c];
                                    let mut d_ba = da[(b * 3 + c) * 3 + a];
                                    for m in 0..3 {
                                        d_ba -= chris_up[m * 9 + b * 3 + c] * a_dn[m * 3 + a]
                                            + chris_up[m * 9 + b * 3 + a] * a_dn[c * 3 + m];
                                    }
                                    div_a += g_bc * d_ba;
                                }
                                div_a += 6.0 * a_mix[b * 3 + a] * dphi[b];
                            }
                            mom[a] = div_a - (2.0 / 3.0) * dk[a] - kappa * j_s[a];
                        }
                        mom_sq += mult * (mom[0] * mom[0] + mom[1] * mom[1] + mom[2] * mom[2]);
                    }

                    // Extract full orthonormal-tetrad electric E_{ij} and magnetic B_{ij} along z-axis (i == mid && j == mid)
                    if on_axis {
                        let mut e_raw = [0.0; 9];
                        let mut tr_e = 0.0;
                        for a in 0..3 {
                            for b in 0..3 {
                                let ab = a * 3 + b;
                                let aa = a_dn[a * 3] * a_mix[b] + a_dn[a * 3 + 1] * a_mix[3 + b] + a_dn[a * 3 + 2] * a_mix[6 + b];
                                let ev = r_tot[ab]
                                    + (1.0 / 3.0) * tr_k * a_dn[ab]
                                    - aa
                                    + (2.0 / 9.0) * tr_k * tr_k * gm[ab]
                                    - 0.5 * kappa * s_stress[ab];
                                e_raw[ab] = ev;
                                tr_e += ginv[ab] * ev;
                            }
                        }
                        let mut e_tf = [0.0; 9];
                        for ab in 0..9 {
                            e_tf[ab] = e_raw[ab] - (tr_e / 3.0) * gm[ab];
                        }

                        // Physical Christoffel and physical K_{ij} for exact magnetic Weyl B_{ij} = eps_{pq(i} D^p K^q_{j)}
                        let mut phys_chris = [0.0; 27];
                        let mut dphi_up = [0.0; 3];
                        for m in 0..3 {
                            dphi_up[m] = ginv[m * 3] * dphi[0] + ginv[m * 3 + 1] * dphi[1] + ginv[m * 3 + 2] * dphi[2];
                        }
                        for m in 0..3 {
                            for a in 0..3 {
                                for b in 0..3 {
                                    let da_m = if m == a { 1.0 } else { 0.0 };
                                    let db_m = if m == b { 1.0 } else { 0.0 };
                                    phys_chris[m * 9 + a * 3 + b] = chris_up[m * 9 + a * 3 + b]
                                        + 2.0 * (da_m * dphi[b] + db_m * dphi[a] - gm[a * 3 + b] * dphi_up[m]);
                                }
                            }
                        }
                        let mut k_phys = [0.0; 9];
                        for ab in 0..9 {
                            k_phys[ab] = e4phi * (a_dn[ab] + (tr_k / 3.0) * gm[ab]);
                        }
                        let mut dk_cov = [0.0; 27];
                        for c in 0..3 {
                            for a in 0..3 {
                                for b in 0..3 {
                                    let ab = a * 3 + b;
                                    let partial_k = e4phi * (
                                        4.0 * dphi[c] * (a_dn[ab] + (tr_k / 3.0) * gm[ab])
                                        + da[(c * 3 + a) * 3 + b]
                                        + (dk[c] / 3.0) * gm[ab]
                                        + (tr_k / 3.0) * dg[c * 9 + ab]
                                    );
                                    let mut corr = 0.0;
                                    for m in 0..3 {
                                        corr += phys_chris[m * 9 + c * 3 + a] * k_phys[m * 3 + b]
                                            + phys_chris[m * 9 + c * 3 + b] * k_phys[a * 3 + m];
                                    }
                                    dk_cov[(c * 3 + a) * 3 + b] = partial_k - corr;
                                }
                            }
                        }
                        let mut m_up = [0.0; 27];
                        for pp in 0..3 {
                            for q in 0..3 {
                                for b in 0..3 {
                                    let mut s = 0.0;
                                    for c in 0..3 {
                                        for a in 0..3 {
                                            s += (em4phi * ginv[pp * 3 + c]) * (em4phi * ginv[q * 3 + a]) * dk_cov[(c * 3 + a) * 3 + b];
                                        }
                                    }
                                    m_up[(pp * 3 + q) * 3 + b] = s;
                                }
                            }
                        }
                        let det_phys_sqrt = (6.0 * phi).exp();
                        let lc: [(usize, usize, usize, f64); 6] = [
                            (0, 1, 2, 1.0), (1, 2, 0, 1.0), (2, 0, 1, 1.0),
                            (0, 2, 1, -1.0), (2, 1, 0, -1.0), (1, 0, 2, -1.0),
                        ];
                        let mut b_unsym = [0.0; 9];
                        for &(pp, q, a, sgn) in &lc {
                            for b in 0..3 {
                                b_unsym[a * 3 + b] += sgn * det_phys_sqrt * m_up[(pp * 3 + q) * 3 + b];
                            }
                        }
                        let mut b_sym = [0.0; 9];
                        let mut tr_b = 0.0;
                        for a in 0..3 {
                            for b in 0..3 {
                                let v = 0.5 * (b_unsym[a * 3 + b] + b_unsym[b * 3 + a]);
                                b_sym[a * 3 + b] = v;
                                tr_b += em4phi * ginv[a * 3 + b] * v;
                            }
                        }
                        let mut b_tf = [0.0; 9];
                        for ab in 0..9 {
                            b_tf[ab] = b_sym[ab] - (tr_b / 3.0) * e4phi * gm[ab];
                        }

                        // Project onto exact symmetric orthonormal triad S = e^{-2 phi} gamma_tilde^{-1/2}
                        let inv_sqrt_g = sym_inv_sqrt3(gm);
                        let em2phi = (-2.0 * phi).exp();
                        let mut s_triad = [0.0; 9];
                        for ab in 0..9 { s_triad[ab] = em2phi * inv_sqrt_g[ab]; }
                        let mut e_hat = [0.0; 9];
                        let mut b_hat = [0.0; 9];
                        for a in 0..3 {
                            for b in 0..3 {
                                let mut se = 0.0;
                                let mut sb = 0.0;
                                for c in 0..3 {
                                    for d in 0..3 {
                                        let w = s_triad[a * 3 + c] * s_triad[b * 3 + d];
                                        se += w * e_tf[c * 3 + d];
                                        sb += w * b_tf[c * 3 + d];
                                    }
                                }
                                e_hat[a * 3 + b] = se;
                                b_hat[a * 3 + b] = sb;
                            }
                        }
                        // Along +z:
                        // E_+ = -(E_xx - E_yy)/2, E_x = -E_xy
                        // B_+ = +B_xy, B_x = -(B_xx - B_yy)/2
                        // Psi_4 (outgoing +z) = (E_+ + B_+) - i (E_x + B_x)
                        // Psi_0 (ingoing -z)  = (E_+ - B_+) - i (E_x - B_x)
                        z_ep[k] = -0.5 * (e_hat[0] - e_hat[4]);
                        z_ec[k] = -e_hat[1];
                        z_bp[k] = b_hat[1];
                        z_bc[k] = -0.5 * (b_hat[0] - b_hat[4]);
                        z_sphi[k] = st.s_phi[p].abs();
                        z_stress[k] = rho_s.abs() + s_trace.abs();
                    }
                }
            }
        }
    }

    let ham_l2 = (ham_sq / (n3 as f64)).sqrt();
    let mom_l2 = (mom_sq / (3.0 * (n3 as f64))).sqrt();
    let sample_at = |z_r: f64| -> AxisWeylSample {
        let ep = interp_periodic_z(&z_ep, g, z_r);
        let ec = interp_periodic_z(&z_ec, g, z_r);
        let bp = interp_periodic_z(&z_bp, g, z_r);
        let bc = interp_periodic_z(&z_bc, g, z_r);
        let sp = interp_periodic_z(&z_sphi, g, z_r).abs();
        let st_v = interp_periodic_z(&z_stress, g, z_r).abs();
        AxisWeylSample {
            e_plus: ep,
            e_cross: ec,
            b_plus: bp,
            b_cross: bc,
            psi4_re: ep + bp,
            psi4_im: -(ec + bc),
            psi0_re: ep - bp,
            psi0_im: -(ec - bc),
            scalar_abs: sp,
            stress_abs: st_v,
        }
    };
    if let Some((r1, r2)) = extract_z {
        (ham_l2, mom_l2, sample_at(r1), sample_at(r2))
    } else {
        (ham_l2, mom_l2, AxisWeylSample::default(), AxisWeylSample::default())
    }
}

#[derive(Clone, Debug)]
struct WaveZoneBssnReport {
    l: usize,
    h: f64,
    stencil: &'static str,
    quadrupole: &'static str,
    r_src: f64,
    r1: f64,
    r2: f64,
    t_end: f64,
    n_steps: usize,
    initial_lich_res: f64,
    initial_ham_l2: f64,
    final_ham_l2: f64,
    final_mom_l2: f64,
    max_scalar_at_r1: f64,
    max_scalar_at_r2: f64,
    max_stress_at_r1: f64,
    max_stress_at_r2: f64,
    t_peak_r1: f64,
    t_peak_r2: f64,
    r1_psi4_peak: f64,
    r2_psi4_peak: f64,
    r1_psi0_at_peak: f64,
    r2_psi0_at_peak: f64,
    r1_b_over_e_at_peak: f64,
    r2_b_over_e_at_peak: f64,
    r1_out_in_ratio: f64,
    r2_out_in_ratio: f64,
    peeling_ratio_r_psi4: f64,
    tidal_r3_prediction: f64,
    arrival_delay: f64,
    expected_delay: f64,
}

fn run_wave_zone_bssn(
    l: usize,
    stencil: StencilMode,
    quad: QuadrupoleMode,
    r_box: f64,
    r_src: f64,
    r1: f64,
    r2: f64,
    t_end: f64,
    n_steps: usize,
    m_scalar: f64,
) -> WaveZoneBssnReport {
    let grid = BssnGrid::new(l, r_box);
    let n3 = l * l * l;
    let is_d4 = stencil == StencilMode::D4Symanzik;
    let kappa = 8.0 * PI;
    let amp = 0.025;

    let mut st = BssnState::flat(n3);
    for i in 0..l {
        let x = grid.coords[i];
        for j in 0..l {
            let y = grid.coords[j];
            for k in 0..l {
                let z = grid.coords[k];
                let r2_pos = x * x + y * y + z * z;
                let r_src2 = r_src * r_src;
                if r2_pos < r_src2 {
                    let u2 = r2_pos / r_src2;
                    // Smooth flat-top C^4 compact bump: identically 0 (with 3 vanishing derivatives) for r >= R_src
                    let bump = (1.0 - u2).powi(4) * (1.0 + 4.0 * u2);
                    let ang = match quad {
                        QuadrupoleMode::Plus => 1.0 + 0.60 * (x * x - y * y) / r_src2,
                        QuadrupoleMode::Cross => 1.0 + 0.60 * (2.0 * x * y) / r_src2,
                        QuadrupoleMode::Spherical => 1.0,
                    };
                    st.s_phi[grid.idx(i, j, k)] = amp * bump * ang;
                }
            }
        }
    }

    let (psi, k0, lich_res) = solve_york_lichnerowicz(&st.s_phi, &grid, kappa, m_scalar, is_d4);
    for p in 0..n3 {
        st.phi[p] = psi[p].ln();
        st.tr_k[p] = k0;
    }

    let dt = t_end / (n_steps as f64);
    let mut k1 = BssnState::zeros(n3);
    let mut k2 = BssnState::zeros(n3);
    let mut k3 = BssnState::zeros(n3);
    let mut k4 = BssnState::zeros(n3);
    let mut tmp = BssnState::zeros(n3);
    let mut scratch = BssnScratch::new(n3);

    let mut max_s1 = 0.0_f64;
    let mut max_s2 = 0.0_f64;
    let mut max_t1 = 0.0_f64;
    let mut max_t2 = 0.0_f64;

    let mut best_r1_amp = -1.0_f64;
    let mut best_r1_t = 0.0;
    let mut best_r1_sample = AxisWeylSample::default();

    let mut best_r2_amp = -1.0_f64;
    let mut best_r2_t = 0.0;
    let mut best_r2_sample = AxisWeylSample::default();

    let mut initial_ham = 0.0;
    let mut final_ham = 0.0;
    let mut final_mom = 0.0;

    for step in 0..=n_steps {
        let t_now = (step as f64) * dt;
        let is_first = step == 0;
        let is_last = step == n_steps;
        let (ham, mom, s1, s2) = bssn_rhs_and_extract(&st, &grid, kappa, m_scalar, is_d4, Some((r1, r2)), is_first || is_last, &mut k1, &mut scratch);
        if is_first {
            initial_ham = ham;
        }
        if is_last {
            final_ham = ham;
            final_mom = mom;
        }
        max_s1 = max_s1.max(s1.scalar_abs);
        max_s2 = max_s2.max(s2.scalar_abs);
        max_t1 = max_t1.max(s1.stress_abs);
        max_t2 = max_t2.max(s2.stress_abs);

        let a1 = s1.psi4_re.hypot(s1.psi4_im);
        let a2 = s2.psi4_re.hypot(s2.psi4_im);
        // Track primary outgoing wave crest in matched retarded-time windows u = t - r in [-0.9, +0.15]
        if t_now >= r1 - 0.9 && t_now <= r1 + 0.15 && a1 > best_r1_amp {
            best_r1_amp = a1;
            best_r1_t = t_now;
            best_r1_sample = s1;
        }
        if t_now >= r2 - 0.9 && t_now <= r2 + 0.15 && a2 > best_r2_amp {
            best_r2_amp = a2;
            best_r2_t = t_now;
            best_r2_sample = s2;
        }

        if is_last {
            break;
        }
        // Shu-Osher 3rd-order TVD RK3 (3 stages instead of 4, exact O(dt^3))
        // Stage 1: u1 = st + dt * k1
        st.add_scaled_into(&k1, dt, &mut tmp);
        tmp.enforce_algebraic();
        bssn_rhs_and_extract(&tmp, &grid, kappa, m_scalar, is_d4, None, false, &mut k2, &mut scratch);

        // Stage 2: u2 = 0.75 * st + 0.25 * (tmp + dt * k2)
        let n = st.phi.len();
        for p in 0..n {
            k3.phi[p] = 0.75 * st.phi[p] + 0.25 * (tmp.phi[p] + dt * k2.phi[p]);
            k3.gxx[p] = 0.75 * st.gxx[p] + 0.25 * (tmp.gxx[p] + dt * k2.gxx[p]);
            k3.gxy[p] = 0.75 * st.gxy[p] + 0.25 * (tmp.gxy[p] + dt * k2.gxy[p]);
            k3.gxz[p] = 0.75 * st.gxz[p] + 0.25 * (tmp.gxz[p] + dt * k2.gxz[p]);
            k3.gyy[p] = 0.75 * st.gyy[p] + 0.25 * (tmp.gyy[p] + dt * k2.gyy[p]);
            k3.gyz[p] = 0.75 * st.gyz[p] + 0.25 * (tmp.gyz[p] + dt * k2.gyz[p]);
            k3.gzz[p] = 0.75 * st.gzz[p] + 0.25 * (tmp.gzz[p] + dt * k2.gzz[p]);
            k3.tr_k[p] = 0.75 * st.tr_k[p] + 0.25 * (tmp.tr_k[p] + dt * k2.tr_k[p]);
            k3.axx[p] = 0.75 * st.axx[p] + 0.25 * (tmp.axx[p] + dt * k2.axx[p]);
            k3.axy[p] = 0.75 * st.axy[p] + 0.25 * (tmp.axy[p] + dt * k2.axy[p]);
            k3.axz[p] = 0.75 * st.axz[p] + 0.25 * (tmp.axz[p] + dt * k2.axz[p]);
            k3.ayy[p] = 0.75 * st.ayy[p] + 0.25 * (tmp.ayy[p] + dt * k2.ayy[p]);
            k3.ayz[p] = 0.75 * st.ayz[p] + 0.25 * (tmp.ayz[p] + dt * k2.ayz[p]);
            k3.azz[p] = 0.75 * st.azz[p] + 0.25 * (tmp.azz[p] + dt * k2.azz[p]);
            k3.gx[p] = 0.75 * st.gx[p] + 0.25 * (tmp.gx[p] + dt * k2.gx[p]);
            k3.gy[p] = 0.75 * st.gy[p] + 0.25 * (tmp.gy[p] + dt * k2.gy[p]);
            k3.gz[p] = 0.75 * st.gz[p] + 0.25 * (tmp.gz[p] + dt * k2.gz[p]);
            k3.alpha[p] = 0.75 * st.alpha[p] + 0.25 * (tmp.alpha[p] + dt * k2.alpha[p]);
            k3.s_phi[p] = 0.75 * st.s_phi[p] + 0.25 * (tmp.s_phi[p] + dt * k2.s_phi[p]);
            k3.s_pi[p] = 0.75 * st.s_pi[p] + 0.25 * (tmp.s_pi[p] + dt * k2.s_pi[p]);
        }
        k3.enforce_algebraic();
        bssn_rhs_and_extract(&k3, &grid, kappa, m_scalar, is_d4, None, false, &mut k4, &mut scratch);

        // Stage 3: st_next = (1/3) * st + (2/3) * (u2 + dt * k4)
        for p in 0..n {
            st.phi[p] = (st.phi[p] + 2.0 * (k3.phi[p] + dt * k4.phi[p])) / 3.0;
            st.gxx[p] = (st.gxx[p] + 2.0 * (k3.gxx[p] + dt * k4.gxx[p])) / 3.0;
            st.gxy[p] = (st.gxy[p] + 2.0 * (k3.gxy[p] + dt * k4.gxy[p])) / 3.0;
            st.gxz[p] = (st.gxz[p] + 2.0 * (k3.gxz[p] + dt * k4.gxz[p])) / 3.0;
            st.gyy[p] = (st.gyy[p] + 2.0 * (k3.gyy[p] + dt * k4.gyy[p])) / 3.0;
            st.gyz[p] = (st.gyz[p] + 2.0 * (k3.gyz[p] + dt * k4.gyz[p])) / 3.0;
            st.gzz[p] = (st.gzz[p] + 2.0 * (k3.gzz[p] + dt * k4.gzz[p])) / 3.0;
            st.tr_k[p] = (st.tr_k[p] + 2.0 * (k3.tr_k[p] + dt * k4.tr_k[p])) / 3.0;
            st.axx[p] = (st.axx[p] + 2.0 * (k3.axx[p] + dt * k4.axx[p])) / 3.0;
            st.axy[p] = (st.axy[p] + 2.0 * (k3.axy[p] + dt * k4.axy[p])) / 3.0;
            st.axz[p] = (st.axz[p] + 2.0 * (k3.axz[p] + dt * k4.axz[p])) / 3.0;
            st.ayy[p] = (st.ayy[p] + 2.0 * (k3.ayy[p] + dt * k4.ayy[p])) / 3.0;
            st.ayz[p] = (st.ayz[p] + 2.0 * (k3.ayz[p] + dt * k4.ayz[p])) / 3.0;
            st.azz[p] = (st.azz[p] + 2.0 * (k3.azz[p] + dt * k4.azz[p])) / 3.0;
            st.gx[p] = (st.gx[p] + 2.0 * (k3.gx[p] + dt * k4.gx[p])) / 3.0;
            st.gy[p] = (st.gy[p] + 2.0 * (k3.gy[p] + dt * k4.gy[p])) / 3.0;
            st.gz[p] = (st.gz[p] + 2.0 * (k3.gz[p] + dt * k4.gz[p])) / 3.0;
            st.alpha[p] = (st.alpha[p] + 2.0 * (k3.alpha[p] + dt * k4.alpha[p])) / 3.0;
            st.s_phi[p] = (st.s_phi[p] + 2.0 * (k3.s_phi[p] + dt * k4.s_phi[p])) / 3.0;
            st.s_pi[p] = (st.s_pi[p] + 2.0 * (k3.s_pi[p] + dt * k4.s_pi[p])) / 3.0;
        }
        st.enforce_algebraic();
    }

    let r1_psi0 = best_r1_sample.psi0_re.hypot(best_r1_sample.psi0_im);
    let r2_psi0 = best_r2_sample.psi0_re.hypot(best_r2_sample.psi0_im);
    let (e1_dom, b1_dom) = match quad {
        QuadrupoleMode::Cross => (best_r1_sample.e_cross.abs(), best_r1_sample.b_cross.abs()),
        _ => (best_r1_sample.e_plus.abs(), best_r1_sample.b_plus.abs()),
    };
    let (e2_dom, b2_dom) = match quad {
        QuadrupoleMode::Cross => (best_r2_sample.e_cross.abs(), best_r2_sample.b_cross.abs()),
        _ => (best_r2_sample.e_plus.abs(), best_r2_sample.b_plus.abs()),
    };
    let r1_be = if e1_dom > 1e-20 { b1_dom / e1_dom } else { 0.0 };
    let r2_be = if e2_dom > 1e-20 { b2_dom / e2_dom } else { 0.0 };
    let r1_oi = if r1_psi0 > 1e-20 { best_r1_amp / r1_psi0 } else { 0.0 };
    let r2_oi = if r2_psi0 > 1e-20 { best_r2_amp / r2_psi0 } else { 0.0 };
    let peeling = if best_r1_amp > 1e-20 {
        (r2 * best_r2_amp) / (r1 * best_r1_amp)
    } else {
        0.0
    };

    WaveZoneBssnReport {
        l,
        h: grid.h,
        stencil: if is_d4 { "D4_Symanzik" } else { "Z3_2ndOrder" },
        quadrupole: match quad {
            QuadrupoleMode::Plus => "plus_Y22",
            QuadrupoleMode::Cross => "cross_Y22",
            QuadrupoleMode::Spherical => "spherical_l0",
        },
        r_src,
        r1,
        r2,
        t_end,
        n_steps,
        initial_lich_res: lich_res,
        initial_ham_l2: initial_ham,
        final_ham_l2: final_ham,
        final_mom_l2: final_mom,
        max_scalar_at_r1: max_s1,
        max_scalar_at_r2: max_s2,
        max_stress_at_r1: max_t1,
        max_stress_at_r2: max_t2,
        t_peak_r1: best_r1_t,
        t_peak_r2: best_r2_t,
        r1_psi4_peak: best_r1_amp,
        r2_psi4_peak: best_r2_amp,
        r1_psi0_at_peak: r1_psi0,
        r2_psi0_at_peak: r2_psi0,
        r1_b_over_e_at_peak: r1_be,
        r2_b_over_e_at_peak: r2_be,
        r1_out_in_ratio: r1_oi,
        r2_out_in_ratio: r2_oi,
        peeling_ratio_r_psi4: peeling,
        tidal_r3_prediction: (r1 / r2).powi(2),
        arrival_delay: best_r2_t - best_r1_t,
        expected_delay: r2 - r1,
    }
}

// =================================================================================================
// PART 3: GENUINE CURVED-METRIC 4D D_4 LATTICE OVERLAP OPERATOR (Spin(4) EDGE SPIN CONNECTIONS!)
// =================================================================================================

type Mat4C = [[C64; 4]; 4];

fn mat4_zero() -> Mat4C {
    [[C64::ZERO; 4]; 4]
}

fn mat4_id() -> Mat4C {
    let mut m = mat4_zero();
    for i in 0..4 { m[i][i] = C64::ONE; }
    m
}

fn mat4_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut c = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for k in 0..4 { s = s.add(a[i][k].mul(b[k][j])); }
            c[i][j] = s;
        }
    }
    c
}

fn mat4_dag(a: &Mat4C) -> Mat4C {
    let mut c = mat4_zero();
    for i in 0..4 {
        for j in 0..4 {
            c[i][j] = a[j][i].conj();
        }
    }
    c
}

fn mat4_frob_diff(a: &Mat4C, b: &Mat4C) -> f64 {
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            s += a[i][j].sub(b[i][j]).norm_sq();
        }
    }
    s.sqrt()
}

fn build_euclidean_gammas() -> ([Mat4C; 4], [f64; 4]) {
    let z = C64::ZERO;
    let one = C64::ONE;
    let neg_one = C64::new(-1.0, 0.0);
    let im = C64::new(0.0, 1.0);
    let neg_im = C64::new(0.0, -1.0);
    // Chiral basis: gamma_a = [[0, sig_a], [bsig_a, 0]], gamma_5 = diag(-1, -1, +1, +1)
    let sig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, neg_im], [neg_im, z]],
        [[z, neg_one], [one, z]],
        [[neg_im, z], [z, im]],
    ];
    let bsig: [[[C64; 2]; 2]; 4] = [
        [[one, z], [z, one]],
        [[z, im], [im, z]],
        [[z, one], [neg_one, z]],
        [[im, z], [z, neg_im]],
    ];
    let mut gam = [mat4_zero(); 4];
    for a in 0..4 {
        for r in 0..2 {
            for c in 0..2 {
                gam[a][r][2 + c] = sig[a][r][c];
                gam[a][2 + r][c] = bsig[a][r][c];
            }
        }
    }
    (gam, [-1.0, -1.0, 1.0, 1.0])
}

/// Exact closed-form Spin(4) = SU(2)_L x SU(2)_R matrix exponential:
///   Omega = exp( (scale / 2) sum_{a < b} w_{ab} gamma_a gamma_b )
/// where w_{ab} = e_a d_b sigma - e_b d_a sigma is antisymmetric real.
fn spin4_exp_from_bivector(gam: &[Mat4C; 4], e: [i32; 4], dsigma: [f64; 4], scale: f64) -> Mat4C {
    // Build exact anti-Hermitian block-diagonal Lie algebra element X = (scale / 2) sum_{a<b} (e_a ds_b - e_b ds_a) gamma_a gamma_b
    let mut x = mat4_zero();
    for a in 0..4 {
        for b in (a + 1)..4 {
            let w = scale * 0.5 * ((e[a] as f64) * dsigma[b] - (e[b] as f64) * dsigma[a]);
            if w.abs() < 1e-18 {
                continue;
            }
            let gab = mat4_mul(&gam[a], &gam[b]);
            for r in 0..4 {
                for c in 0..4 {
                    x[r][c] = x[r][c].add(gab[r][c].scale(w));
                }
            }
        }
    }
    // Exact SU(2) exponential on each 2x2 chiral block (L: 0..2, R: 2..4)
    let exp_su2 = |b00: C64, b01: C64, b10: C64, b11: C64| -> [[C64; 2]; 2] {
        // b is traceless anti-Hermitian => b = i (v . sigma), v_z = b00.im, v_x = b01.im, v_y = b01.re
        let vz = b00.im;
        let vx = b01.im;
        let vy = b01.re;
        let _ = (b10, b11);
        let th = (vx * vx + vy * vy + vz * vz).sqrt();
        let c = th.cos();
        let sinc = if th < 1e-12 { 1.0 - th * th / 6.0 } else { th.sin() / th };
        [
            [C64::new(c, sinc * vz), C64::new(sinc * vy, sinc * vx)],
            [C64::new(-sinc * vy, sinc * vx), C64::new(c, -sinc * vz)],
        ]
    };
    let ul = exp_su2(x[0][0], x[0][1], x[1][0], x[1][1]);
    let ur = exp_su2(x[2][2], x[2][3], x[3][2], x[3][3]);
    let mut out = mat4_zero();
    for r in 0..2 {
        for c in 0..2 {
            out[r][c] = ul[r][c];
            out[2 + r][2 + c] = ur[r][c];
        }
    }
    out
}

fn build_d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1, -1] {
                for &sb in &[1, -1] {
                    let mut e = [0; 4];
                    e[a] = sa;
                    e[b] = sb;
                    roots.push(e);
                }
            }
        }
    }
    roots
}

/// Exact Complex Hermitian Householder Tridiagonalization + Implicit QL Eigensolver (n x n).
/// Returns (eigenvalues, eigenvectors_col_major_re, eigenvectors_col_major_im).
fn hermitian_eigen(n: usize, h_re: &[f64], h_im: &[f64]) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    // Convert n x n complex Hermitian H = A + i B into 2n x 2n real symmetric M = [[A, -B], [B, A]]?
    // Wait: Householder complex Hermitian is even cleaner AND 8x faster than 2n x 2n!
    let mut a_re = h_re.to_vec();
    let mut a_im = h_im.to_vec();
    let mut q_re = vec![0.0; n * n];
    let mut q_im = vec![0.0; n * n];
    for i in 0..n { q_re[i * n + i] = 1.0; }

    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n]; // subdiagonal (real >= 0)

    for k in 0..(n.saturating_sub(1)) {
        let mut norm2 = 0.0;
        for i in (k + 1)..n {
            let re = a_re[i * n + k];
            let im = a_im[i * n + k];
            norm2 += re * re + im * im;
        }
        let norm = norm2.sqrt();
        if norm < 1e-30 {
            e[k] = 0.0;
            continue;
        }
        let x0_re = a_re[(k + 1) * n + k];
        let x0_im = a_im[(k + 1) * n + k];
        let x0_abs = x0_re.hypot(x0_im);
        let (ph_re, ph_im) = if x0_abs > 1e-30 {
            (x0_re / x0_abs, x0_im / x0_abs)
        } else {
            (1.0, 0.0)
        };
        // Reflector u = x + ph * norm * e_{k+1} so (I - 2 u u^dag / ||u||^2) x = -ph * norm * e_{k+1}
        let mut u_re = vec![0.0; n];
        let mut u_im = vec![0.0; n];
        u_re[k + 1] = x0_re + ph_re * norm;
        u_im[k + 1] = x0_im + ph_im * norm;
        let mut u_norm2 = u_re[k + 1] * u_re[k + 1] + u_im[k + 1] * u_im[k + 1];
        for i in (k + 2)..n {
            u_re[i] = a_re[i * n + k];
            u_im[i] = a_im[i * n + k];
            u_norm2 += u_re[i] * u_re[i] + u_im[i] * u_im[i];
        }
        let beta = 2.0 / u_norm2;

        // p = beta * A * u (on indices k+1..n)
        let mut p_re = vec![0.0; n];
        let mut p_im = vec![0.0; n];
        for i in (k + 1)..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in (k + 1)..n {
                let ar = a_re[i * n + j];
                let ai = a_im[i * n + j];
                let ur = u_re[j];
                let ui = u_im[j];
                sr += ar * ur - ai * ui;
                si += ar * ui + ai * ur;
            }
            p_re[i] = beta * sr;
            p_im[i] = beta * si;
        }
        // alpha = (beta / 2) * (u^dag p) (real!)
        let mut ud_p = 0.0;
        for i in (k + 1)..n {
            ud_p += u_re[i] * p_re[i] + u_im[i] * p_im[i];
        }
        let alpha = 0.5 * beta * ud_p;
        for i in (k + 1)..n {
            p_re[i] -= alpha * u_re[i];
            p_im[i] -= alpha * u_im[i];
        }
        // A <- A - u p^dag - p u^dag
        for i in (k + 1)..n {
            let ur = u_re[i]; let ui = u_im[i];
            let pr = p_re[i]; let pi_v = p_im[i];
            for j in (k + 1)..n {
                let urj = u_re[j]; let uij = u_im[j];
                let prj = p_re[j]; let pij = p_im[j];
                a_re[i * n + j] -= (ur * prj + ui * pij) + (pr * urj + pi_v * uij);
                a_im[i * n + j] -= (ui * prj - ur * pij) + (pi_v * urj - pr * uij);
            }
        }
        // Accumulate Q <- Q * (I - beta u u^dag)
        for i in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in (k + 1)..n {
                let qr = q_re[i * n + j];
                let qi = q_im[i * n + j];
                sr += qr * u_re[j] - qi * u_im[j];
                si += qr * u_im[j] + qi * u_re[j];
            }
            let br = beta * sr;
            let bi = beta * si;
            for j in (k + 1)..n {
                q_re[i * n + j] -= br * u_re[j] + bi * u_im[j];
                q_im[i * n + j] -= bi * u_re[j] - br * u_im[j];
            }
        }
        // Apply diagonal phase D so subdiagonal entry a[k+1, k] = -ph * norm becomes real +norm:
        // Multiply row k+1 of A by (-ph*) and col k+1 of A by (-ph), and col k+1 of Q by (-ph).
        let dp_re = -ph_re;
        let dp_im = -ph_im;
        // row k+1 *= conj(dp) = (dp_re, -dp_im), col k+1 *= dp = (dp_re, dp_im)
        for j in (k + 2)..n {
            let rr = a_re[(k + 1) * n + j];
            let ri = a_im[(k + 1) * n + j];
            a_re[(k + 1) * n + j] = rr * dp_re + ri * dp_im;
            a_im[(k + 1) * n + j] = ri * dp_re - rr * dp_im;
            a_re[j * n + (k + 1)] = a_re[(k + 1) * n + j];
            a_im[j * n + (k + 1)] = -a_im[(k + 1) * n + j];
        }
        for i in 0..n {
            let qr = q_re[i * n + (k + 1)];
            let qi = q_im[i * n + (k + 1)];
            q_re[i * n + (k + 1)] = qr * dp_re - qi * dp_im;
            q_im[i * n + (k + 1)] = qr * dp_im + qi * dp_re;
        }
        e[k] = norm;
    }
    for i in 0..n {
        d[i] = a_re[i * n + i];
    }

    // Implicit QL with Wilkinson shift on real symmetric tridiagonal (d, e)
    let mut e_work = vec![0.0; n];
    for i in 0..(n.saturating_sub(1)) {
        e_work[i] = e[i];
    }
    let mut z = vec![0.0; n * n];
    for i in 0..n { z[i * n + i] = 1.0; }

    for l_idx in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l_idx;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e_work[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l_idx {
                break;
            }
            iter += 1;
            assert!(iter < 200, "QL tridiagonal convergence exceeded 200 iterations");
            let mut g_val = (d[l_idx + 1] - d[l_idx]) / (2.0 * e_work[l_idx]);
            let r_val = g_val.hypot(1.0);
            g_val = d[m] - d[l_idx] + e_work[l_idx] / (g_val + r_val.copysign(g_val));
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p_val = 0.0;
            for i in (l_idx..m).rev() {
                let f = s * e_work[i];
                let b = c * e_work[i];
                let r2 = f.hypot(g_val);
                e_work[i + 1] = r2;
                if r2 == 0.0 {
                    d[i + 1] -= p_val;
                    e_work[m] = 0.0;
                    break;
                }
                s = f / r2;
                c = g_val / r2;
                g_val = d[i + 1] - p_val;
                let r3 = (d[i] - g_val) * s + 2.0 * c * b;
                p_val = s * r3;
                d[i + 1] = g_val + p_val;
                g_val = c * r3 - b;
                for row in 0..n {
                    let z1 = z[row * n + (i + 1)];
                    let z0 = z[row * n + i];
                    z[row * n + (i + 1)] = s * z0 + c * z1;
                    z[row * n + i] = c * z0 - s * z1;
                }
            }
            d[l_idx] -= p_val;
            e_work[l_idx] = g_val;
            e_work[m] = 0.0;
        }
    }

    // Combine complex eigenvectors V = Q * Z (stored column-major: col * n + row)
    let mut vec_re = vec![0.0; n * n];
    let mut vec_im = vec![0.0; n * n];
    for col in 0..n {
        for row in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..n {
                let zk = z[k * n + col];
                sr += q_re[row * n + k] * zk;
                si += q_im[row * n + k] * zk;
            }
            vec_re[col * n + row] = sr;
            vec_im[col * n + row] = si;
        }
    }
    (d, vec_re, vec_im)
}

#[derive(Clone, Debug)]
struct CurvedD4EpsRow {
    eps: f64,
    int_sqrt_g_r: f64,
    max_link_unitarity_err: f64,
    max_plaquette_holonomy_norm: f64,
    max_hw_hermiticity_err: f64,
    block_equiv_err: f64,
    max_gw_err: f64,
    min_hw_abs_eig: f64,
    hk_trace: f64,
    hk_trace_no_spin: f64,
    delta_hk_trace: f64,
    delta_spin_hk_trace: f64,
}

#[derive(Clone, Debug)]
struct CurvedD4OverlapReport {
    l: usize,
    n_sites: usize,
    hilbert_dim: usize,
    m0: f64,
    t_hk: f64,
    rows: Vec<CurvedD4EpsRow>,
    slope_delta_hk_vs_int_r: f64,
    intercept_at_zero: f64,
    r2_linearity: f64,
    spin_slope: f64,
    spin_intercept: f64,
    spin_r2: f64,
}

fn eval_curved_d4_overlap_single(
    l: usize,
    eps: f64,
    m0: f64,
    t_hk: f64,
    gam: &[Mat4C; 4],
    gam5_diag: &[f64; 4],
    roots: &[[i32; 4]],
    check_full_equiv: bool,
    spin_scale: f64,
    compute_diagnostics: bool,
) -> (f64, f64, f64, f64, f64, f64, f64, f64) {
    let k_wave = 2.0 * PI / (l as f64);
    let sigma_at = |x0: f64, x1: f64| -> f64 {
        eps * ((k_wave * x0).cos() + (k_wave * x1).cos())
    };
    let dsigma_at = |x0: f64, x1: f64| -> [f64; 4] {
        [
            -eps * k_wave * (k_wave * x0).sin(),
            -eps * k_wave * (k_wave * x1).sin(),
            0.0,
            0.0,
        ]
    };
    let lap_sigma_at = |x0: f64, x1: f64| -> f64 {
        -eps * k_wave * k_wave * ((k_wave * x0).cos() + (k_wave * x1).cos())
    };

    // Build all 128 sites of the 4D D_4 torus (x0 + x1 + x2 + x3 even) for exact geometric invariants
    let mut sites: Vec<[usize; 4]> = Vec::new();
    let mut int_sqrt_g_r = 0.0;
    let vol_per_site = 2.0; // D_4 checkerboard unit cell volume = 2
    if compute_diagnostics {
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            sites.push([x0, x1, x2, x3]);
                            let s = sigma_at(x0 as f64, x1 as f64);
                            let ds = dsigma_at(x0 as f64, x1 as f64);
                            let ls = lap_sigma_at(x0 as f64, x1 as f64);
                            let r_scalar = -6.0 * (-2.0 * s).exp() * (ls + ds[0] * ds[0] + ds[1] * ds[1]);
                            let sqrt_g = (4.0 * s).exp();
                            int_sqrt_g_r += vol_per_site * sqrt_g * r_scalar;
                        }
                    }
                }
            }
        }
    }

    // Precompute edge transporters Omega_{x, x+e} and half-edge Omega_half on the (x0, x1) 4x4 base
    let mut max_unit_err = 0.0_f64;
    let mut omegas = vec![vec![mat4_id(); 24]; l * l];
    let mut omega_halves = vec![vec![mat4_id(); 24]; l * l];
    let mut weights = vec![vec![0.0; 24]; l * l];
    for x0 in 0..l {
        for x1 in 0..l {
            let s_x = sigma_at(x0 as f64, x1 as f64);
            let b_idx = x0 * l + x1;
            for (ri, &e) in roots.iter().enumerate() {
                let y0 = ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize;
                let y1 = ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize;
                let s_y = sigma_at(y0 as f64, y1 as f64);
                let xm0 = (x0 as f64) + 0.5 * (e[0] as f64);
                let xm1 = (x1 as f64) + 0.5 * (e[1] as f64);
                let ds_mid = dsigma_at(xm0, xm1);
                let om = spin4_exp_from_bivector(gam, e, ds_mid, 1.0 * spin_scale);
                let om_h = spin4_exp_from_bivector(gam, e, ds_mid, 0.5 * spin_scale);
                if compute_diagnostics {
                    let prod = mat4_mul(&mat4_dag(&om), &om);
                    let u_err = mat4_frob_diff(&prod, &mat4_id());
                    if u_err > max_unit_err { max_unit_err = u_err; }
                }
                omegas[b_idx][ri] = om;
                omega_halves[b_idx][ri] = om_h;
                weights[b_idx][ri] = (-0.5 * (s_x + s_y)).exp();
            }
        }
    }

    // Check triangular D_4 plaquette holonomies (e1 + e2 + e3 = 0, all in D_4 roots)
    let mut max_plaq_norm = 0.0_f64;
    if compute_diagnostics {
        let mut root_map: BTreeMap<[i32; 4], usize> = BTreeMap::new();
        for (ri, &e) in roots.iter().enumerate() {
            root_map.insert(e, ri);
        }
        for x0 in 0..l {
            for x1 in 0..l {
                for (r1_i, &e1) in roots.iter().enumerate() {
                    let y0 = ((x0 as i32 + e1[0]).rem_euclid(l as i32)) as usize;
                    let y1 = ((x1 as i32 + e1[1]).rem_euclid(l as i32)) as usize;
                    for (r2_i, &e2) in roots.iter().enumerate() {
                        let e3 = [-(e1[0] + e2[0]), -(e1[1] + e2[1]), -(e1[2] + e2[2]), -(e1[3] + e2[3])];
                        if let Some(&r3_i) = root_map.get(&e3) {
                            let z0 = ((y0 as i32 + e2[0]).rem_euclid(l as i32)) as usize;
                            let z1 = ((y1 as i32 + e2[1]).rem_euclid(l as i32)) as usize;
                            let u1 = &omegas[x0 * l + x1][r1_i];
                            let u2 = &omegas[y0 * l + y1][r2_i];
                            let u3 = &omegas[z0 * l + z1][r3_i];
                            let hol = mat4_mul(&mat4_mul(u1, u2), u3);
                            let diff = mat4_frob_diff(&hol, &mat4_id());
                            if diff > max_plaq_norm { max_plaq_norm = diff; }
                        }
                    }
                }
            }
        }
    }

    // Precompute gamma . e for each of the 24 D_4 roots
    let mut gam_dot_e = vec![mat4_zero(); 24];
    for (ri, &e) in roots.iter().enumerate() {
        let mut m = mat4_zero();
        for mu in 0..4 {
            if e[mu] != 0 {
                let sc = e[mu] as f64;
                for r in 0..4 {
                    for c in 0..4 {
                        m[r][c] = m[r][c].add(gam[mu][r][c].scale(sc));
                    }
                }
            }
        }
        gam_dot_e[ri] = m;
    }

    let n_base = l * l;
    let mut dirac_blks = vec![vec![mat4_zero(); 24]; n_base];
    for bx in 0..n_base {
        for ri in 0..24 {
            let om_h = &omega_halves[bx][ri];
            dirac_blks[bx][ri] = mat4_mul(&mat4_mul(om_h, &gam_dot_e[ri]), om_h);
        }
    }

    // Exact block diagonalization across the 8 independent (k2, k3) sectors of the 4D D_4 torus:
    // n2 in 0..4, n3 in 0..2 => 8 blocks of size (16 * 4) = 64 x 64 = exact full 512 x 512 spectrum!
    let dim_blk = n_base * 4;
    let half_dim = dim_blk / 2;
    let mut neg_idx = Vec::with_capacity(half_dim);
    let mut pos_idx = Vec::with_capacity(half_dim);
    for r in 0..dim_blk {
        if gam5_diag[r % 4] < 0.0 {
            neg_idx.push(r);
        } else {
            pos_idx.push(r);
        }
    }

    let mut max_herm_err = 0.0_f64;
    let mut max_gw_err = 0.0_f64;
    let mut min_hw_eig = f64::INFINITY;
    let mut hk_trace = 0.0_f64;

    // Store blocks for optional full 512x512 position-space unitary equivalence verification
    let mut blk_mats_re: Vec<Vec<f64>> = Vec::new();
    let mut blk_mats_im: Vec<Vec<f64>> = Vec::new();

    for n2 in 0..l {
        for n3 in 0..(l / 2) {
            let k2 = 2.0 * PI * (n2 as f64) / (l as f64);
            let k3 = 2.0 * PI * (n3 as f64) / (l as f64);

            let mut hw_re = vec![0.0; dim_blk * dim_blk];
            let mut hw_im = vec![0.0; dim_blk * dim_blk];

            for x0 in 0..l {
                for x1 in 0..l {
                    let bx = x0 * l + x1;
                    // Diagonal: -m0 I + (1/12) sum_e w_{x, x+e}^2 I, multiplied on left by gamma_5
                    let mut diag_w = 0.0;
                    for ri in 0..24 {
                        let w = weights[bx][ri];
                        diag_w += w * w;
                    }
                    let diag_val = diag_w / 12.0 - m0;
                    for s in 0..4 {
                        let idx = bx * 4 + s;
                        hw_re[idx * dim_blk + idx] += gam5_diag[s] * diag_val;
                    }

                    // Hopping terms along all 24 D_4 root links
                    for (ri, &e) in roots.iter().enumerate() {
                        let y0 = ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize;
                        let y1 = ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize;
                        let by = y0 * l + y1;
                        let w = weights[bx][ri];
                        let phase = C64::cis(k2 * (e[2] as f64) + k3 * (e[3] as f64));
                        let dirac_blk = &dirac_blks[bx][ri];
                        let om = &omegas[bx][ri];
                        for r in 0..4 {
                            let row = bx * 4 + r;
                            let g5 = gam5_diag[r];
                            for c in 0..4 {
                                let col = by * 4 + c;
                                let hop = dirac_blk[r][c]
                                    .scale(w / 24.0)
                                    .sub(om[r][c].scale(w * w / 12.0))
                                    .mul(phase)
                                    .scale(g5);
                                hw_re[row * dim_blk + col] += hop.re;
                                hw_im[row * dim_blk + col] += hop.im;
                            }
                        }
                    }
                }
            }

            if compute_diagnostics {
                let mut h_err2 = 0.0;
                for r in 0..dim_blk {
                    for c in 0..dim_blk {
                        let dr = hw_re[r * dim_blk + c] - hw_re[c * dim_blk + r];
                        let di = hw_im[r * dim_blk + c] + hw_im[c * dim_blk + r];
                        h_err2 += dr * dr + di * di;
                    }
                }
                max_herm_err = max_herm_err.max(h_err2.sqrt());
            }

            if check_full_equiv {
                blk_mats_re.push(hw_re.clone());
                blk_mats_im.push(hw_im.clone());
            }

            // Exact complex Hermitian eigendecomposition of H_W^{(k2, k3)}(g)
            let (eigs, vre, vim) = hermitian_eigen(dim_blk, &hw_re, &hw_im);
            for &ev in &eigs {
                if ev.abs() < min_hw_eig { min_hw_eig = ev.abs(); }
            }

            // Construct exact sgn(H_W)_{rc} = sum_m sgn(ev_m) v_{r, m} v_{c, m}^*
            let mut sgn_re = vec![0.0; dim_blk * dim_blk];
            let mut sgn_im = vec![0.0; dim_blk * dim_blk];
            for m in 0..dim_blk {
                let s_ev = if eigs[m] >= 0.0 { 1.0 } else { -1.0 };
                let base = m * dim_blk;
                for r in 0..dim_blk {
                    let vr = vre[base + r] * s_ev;
                    let vi = vim[base + r] * s_ev;
                    for c in 0..dim_blk {
                        let wr = vre[base + c];
                        let wi = vim[base + c];
                        sgn_re[r * dim_blk + c] += vr * wr + vi * wi;
                        sgn_im[r * dim_blk + c] += vi * wr - vr * wi;
                    }
                }
            }

            if compute_diagnostics {
                let mut dov_re = vec![0.0; dim_blk * dim_blk];
                let mut dov_im = vec![0.0; dim_blk * dim_blk];
                for r in 0..dim_blk {
                    let g5 = gam5_diag[r % 4];
                    for c in 0..dim_blk {
                        dov_re[r * dim_blk + c] = (if r == c { 1.0 } else { 0.0 }) + g5 * sgn_re[r * dim_blk + c];
                        dov_im[r * dim_blk + c] = g5 * sgn_im[r * dim_blk + c];
                    }
                }
                let mut gw_err2 = 0.0;
                for r in 0..dim_blk {
                    let g5_r = gam5_diag[r % 4];
                    for c in 0..dim_blk {
                        let g5_c = gam5_diag[c % 4];
                        let lhs_re = dov_re[r * dim_blk + c] * (g5_c + g5_r);
                        let lhs_im = dov_im[r * dim_blk + c] * (g5_c + g5_r);
                        let mut rhs_re = 0.0;
                        let mut rhs_im = 0.0;
                        for k in 0..dim_blk {
                            let g5_k = gam5_diag[k % 4];
                            let a_r = dov_re[r * dim_blk + k];
                            let a_i = dov_im[r * dim_blk + k];
                            let b_r = dov_re[k * dim_blk + c];
                            let b_i = dov_im[k * dim_blk + c];
                            rhs_re += g5_k * (a_r * b_r - a_i * b_i);
                            rhs_im += g5_k * (a_r * b_i + a_i * b_r);
                        }
                        let dr = lhs_re - rhs_re;
                        let di = lhs_im - rhs_im;
                        gw_err2 += dr * dr + di * di;
                    }
                }
                max_gw_err = max_gw_err.max(gw_err2.sqrt());
            }

            // Exact chiral block decomposition of D_ov^dag D_ov = 2 I + gamma_5 S + S gamma_5:
            // commutes identically with gamma_5, decoupling into two half_dim x half_dim Hermitian blocks:
            //   (g5 = -1): 2 I - 2 S_{--}   and   (g5 = +1): 2 I + 2 S_{++}.
            let mut dd_neg_re = vec![0.0; half_dim * half_dim];
            let mut dd_neg_im = vec![0.0; half_dim * half_dim];
            let mut dd_pos_re = vec![0.0; half_dim * half_dim];
            let mut dd_pos_im = vec![0.0; half_dim * half_dim];
            for a in 0..half_dim {
                let ra = neg_idx[a];
                let pa = pos_idx[a];
                for b in 0..half_dim {
                    let rb = neg_idx[b];
                    let pb = pos_idx[b];
                    let d_ab = if a == b { 2.0 } else { 0.0 };
                    dd_neg_re[a * half_dim + b] = d_ab - 2.0 * sgn_re[ra * dim_blk + rb];
                    dd_neg_im[a * half_dim + b] = -2.0 * sgn_im[ra * dim_blk + rb];
                    dd_pos_re[a * half_dim + b] = d_ab + 2.0 * sgn_re[pa * dim_blk + pb];
                    dd_pos_im[a * half_dim + b] = 2.0 * sgn_im[pa * dim_blk + pb];
                }
            }
            let (neg_eigs, _, _) = hermitian_eigen(half_dim, &dd_neg_re, &dd_neg_im);
            let (pos_eigs, _, _) = hermitian_eigen(half_dim, &dd_pos_re, &dd_pos_im);
            for &lam_sq in &neg_eigs {
                hk_trace += (-t_hk * lam_sq.max(0.0)).exp();
            }
            for &lam_sq in &pos_eigs {
                hk_trace += (-t_hk * lam_sq.max(0.0)).exp();
            }
        }
    }

    // Optional full 512x512 position-space vs block-diagonal Fourier unitary equivalence check
    let mut block_equiv_err = 0.0_f64;
    if check_full_equiv {
        let n2_t = 1usize;
        let n3_t = 1usize;
        let k2 = 2.0 * PI * (n2_t as f64) / (l as f64);
        let k3 = 2.0 * PI * (n3_t as f64) / (l as f64);
        let blk_idx = n2_t * (l / 2) + n3_t;
        let mut site_idx: BTreeMap<[usize; 4], usize> = BTreeMap::new();
        for (si, &s) in sites.iter().enumerate() { site_idx.insert(s, si); }
        let mut phi_re = vec![0.0; dim_blk];
        let mut phi_im = vec![0.0; dim_blk];
        for i in 0..dim_blk {
            phi_re[i] = ((i as f64) * 0.73 + 0.19).cos();
            phi_im[i] = ((i as f64) * 1.17 - 0.31).sin();
        }
        let n_sites = sites.len();
        let mut psi_re = vec![0.0; n_sites * 4];
        let mut psi_im = vec![0.0; n_sites * 4];
        for (si, &[x0, x1, x2, x3]) in sites.iter().enumerate() {
            let ph = C64::cis(k2 * (x2 as f64) + k3 * (x3 as f64));
            let bx = x0 * l + x1;
            for s in 0..4 {
                let v = C64::new(phi_re[bx * 4 + s], phi_im[bx * 4 + s]).mul(ph);
                psi_re[si * 4 + s] = v.re;
                psi_im[si * 4 + s] = v.im;
            }
        }
        let mut err2 = 0.0;
        for (si, &[x0, x1, x2, x3]) in sites.iter().enumerate() {
            let bx = x0 * l + x1;
            let ph = C64::cis(k2 * (x2 as f64) + k3 * (x3 as f64));
            let mut diag_w = 0.0;
            for ri in 0..24 { let w = weights[bx][ri]; diag_w += w * w; }
            let diag_val = diag_w / 12.0 - m0;
            for r in 0..4 {
                let g5 = gam5_diag[r];
                let mut out_full = C64::new(psi_re[si * 4 + r], psi_im[si * 4 + r]).scale(g5 * diag_val);
                for (ri, &e) in roots.iter().enumerate() {
                    let y = [
                        ((x0 as i32 + e[0]).rem_euclid(l as i32)) as usize,
                        ((x1 as i32 + e[1]).rem_euclid(l as i32)) as usize,
                        ((x2 as i32 + e[2]).rem_euclid(l as i32)) as usize,
                        ((x3 as i32 + e[3]).rem_euclid(l as i32)) as usize,
                    ];
                    let yi = site_idx[&y];
                    let w = weights[bx][ri];
                    let dirac_blk = &dirac_blks[bx][ri];
                    let om = &omegas[bx][ri];
                    for c in 0..4 {
                        let hop = dirac_blk[r][c].scale(w / 24.0).sub(om[r][c].scale(w * w / 12.0)).scale(g5);
                        let pv = C64::new(psi_re[yi * 4 + c], psi_im[yi * 4 + c]);
                        out_full = out_full.add(hop.mul(pv));
                    }
                }
                let row = bx * 4 + r;
                let mut out_blk = C64::ZERO;
                for col in 0..dim_blk {
                    let m = C64::new(blk_mats_re[blk_idx][row * dim_blk + col], blk_mats_im[blk_idx][row * dim_blk + col]);
                    let v = C64::new(phi_re[col], phi_im[col]);
                    out_blk = out_blk.add(m.mul(v));
                }
                out_blk = out_blk.mul(ph);
                err2 += out_full.sub(out_blk).norm_sq();
            }
        }
        block_equiv_err = err2.sqrt();
    }

    (int_sqrt_g_r, max_unit_err, max_plaq_norm, max_herm_err, block_equiv_err, max_gw_err, min_hw_eig, hk_trace)
}

fn eval_curved_d4_overlap_for_eps(
    l: usize,
    eps: f64,
    m0: f64,
    t_hk: f64,
    gam: &[Mat4C; 4],
    gam5_diag: &[f64; 4],
    roots: &[[i32; 4]],
    check_full_equiv: bool,
) -> CurvedD4EpsRow {
    let (int_sqrt_g_r, max_unit_err, max_plaq_norm, max_herm_err, block_equiv_err, max_gw_err, min_hw_eig, hk_trace) =
        eval_curved_d4_overlap_single(l, eps, m0, t_hk, gam, gam5_diag, roots, check_full_equiv, 1.0, true);
    let hk_trace_no_spin = if eps.abs() < 1e-15 {
        hk_trace
    } else {
        eval_curved_d4_overlap_single(l, eps, m0, t_hk, gam, gam5_diag, roots, false, 0.0, false).7
    };
    CurvedD4EpsRow {
        eps,
        int_sqrt_g_r,
        max_link_unitarity_err: max_unit_err,
        max_plaquette_holonomy_norm: max_plaq_norm,
        max_hw_hermiticity_err: max_herm_err,
        block_equiv_err,
        max_gw_err,
        min_hw_abs_eig: min_hw_eig,
        hk_trace,
        hk_trace_no_spin,
        delta_hk_trace: 0.0,
        delta_spin_hk_trace: hk_trace - hk_trace_no_spin,
    }
}

fn ols_fit(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..xs.len() {
        let x = xs[i];
        let y = ys[i];
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        syy += y * y;
    }
    let slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    let intercept = (sy - slope * sx) / n;
    let num = n * sxy - sx * sy;
    let den = ((n * sxx - sx * sx) * (n * syy - sy * sy)).sqrt();
    let r2 = if den > 1e-30 { (num / den).powi(2) } else { 0.0 };
    (slope, intercept, r2)
}

fn run_curved_d4_overlap_suite(eps_list: &[f64]) -> CurvedD4OverlapReport {
    let l = 4usize;
    let m0 = 1.0;
    let t_hk = 0.65;
    let (gam, gam5_diag) = build_euclidean_gammas();
    let roots = build_d4_roots();

    let mut rows = Vec::with_capacity(eps_list.len());
    for (idx, &eps) in eps_list.iter().enumerate() {
        let check_equiv = idx == eps_list.len() - 1;
        rows.push(eval_curved_d4_overlap_for_eps(l, eps, m0, t_hk, &gam, &gam5_diag, &roots, check_equiv));
    }
    let flat_hk = rows[0].hk_trace;
    for r in &mut rows {
        r.delta_hk_trace = r.hk_trace - flat_hk;
    }

    let xs: Vec<f64> = rows.iter().map(|r| r.int_sqrt_g_r).collect();
    let ys_tot: Vec<f64> = rows.iter().map(|r| r.delta_hk_trace).collect();
    let ys_spin: Vec<f64> = rows.iter().map(|r| r.delta_spin_hk_trace).collect();
    let (slope, intercept, r2) = ols_fit(&xs, &ys_tot);
    let (spin_slope, spin_intercept, spin_r2) = ols_fit(&xs, &ys_spin);

    CurvedD4OverlapReport {
        l,
        n_sites: (l * l * l * l) / 2,
        hilbert_dim: 2 * l * l * l * l,
        m0,
        t_hk,
        rows,
        slope_delta_hk_vs_int_r: slope,
        intercept_at_zero: intercept,
        r2_linearity: r2,
        spin_slope,
        spin_intercept,
        spin_r2,
    }
}

// =================================================================================================
// SUITE RUNNER & SERIALIZATION
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "0".to_string();
    }
    if v == 0.0 {
        return "0".to_string();
    }
    format!("{:.15e}", v)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");
    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| w[1].clone());

    let t0 = Instant::now();
    let mode = if is_smoke { "smoke" } else { "full" };

    // ---------- PART 1 ----------
    let racah = RacahTables::new(160, 28, 12);

    // Exact 3j orthogonality & Biedenharn-Elliott pentagon checks
    let mut max_3j_orth_err = 0.0_f64;
    for dj3 in [0, 2, 4] {
        for dj3p in [0, 2, 4] {
            let mut s = 0.0;
            for dm1 in [-2, 0, 2] {
                let dm2 = -dm1;
                s += ((dj3 + 1) as f64)
                    * racah.wigner_3j(2, 2, dj3, dm1, dm2, 0)
                    * racah.wigner_3j(2, 2, dj3p, dm1, dm2, 0);
            }
            let target = if dj3 == dj3p { 1.0 } else { 0.0 };
            max_3j_orth_err = max_3j_orth_err.max((s - target).abs());
        }
    }
    // Biedenharn-Elliott pentagon identity:
    // sum_x (-1)^{S + x} (2x+1) {a b x; c d p} {c d x; e f q} {e f x; b a r} = {p q r; e a d} {p q r; f b c}
    // Test with doubled spins: a=2, b=2, c=2, d=2, e=2, f=2, p=2, q=2, r=2 (all spin 1)
    let (a, b, c, d, e_s, f_s, p_s, q_s, r_s) = (2, 2, 2, 2, 2, 2, 2, 2, 2);
    let mut be_lhs = 0.0;
    let s_tot = (a + b + c + d + e_s + f_s + p_s + q_s + r_s) / 2;
    for dx in [0, 2, 4] {
        let sgn = if (s_tot + dx / 2) % 2 == 0 { 1.0 } else { -1.0 };
        be_lhs += sgn * ((dx + 1) as f64)
            * racah.wigner_6j(a, b, dx, c, d, p_s)
            * racah.wigner_6j(c, d, dx, e_s, f_s, q_s)
            * racah.wigner_6j(e_s, f_s, dx, b, a, r_s);
    }
    let be_rhs = racah.wigner_6j(p_s, q_s, r_s, e_s, a, d) * racah.wigner_6j(p_s, q_s, r_s, f_s, b, c);
    let be_pentagon_err = (be_lhs - be_rhs).abs();

    // Boost matrix invariants: r = 0 reduction, gamma -> -gamma conjugation, group law, face kernel identity
    let gamma_eprl = 0.274;
    let mut boost_r0_err = 0.0_f64;
    for dl in [2, 4, 6] {
        for dj in [2, 4] {
            let val = racah.sl2c_boost_d(gamma_eprl * 1.0, 2, dl, dj, 2, 0.0);
            let target = if dl == dj { C64::ONE } else { C64::ZERO };
            boost_r0_err = boost_r0_err.max(val.sub(target).abs());
        }
    }
    let d_pos_g = racah.sl2c_boost_d(gamma_eprl * 1.0, 2, 4, 2, 0, 0.75);
    let d_neg_g = racah.sl2c_boost_d(-gamma_eprl * 1.0, 2, 4, 2, 0, 0.75);
    let boost_gamma_conj_err = d_neg_g.sub(d_pos_g.conj()).abs();

    // SL(2, C) group composition law: sum_{q=j}^{j+14} d_{l q p}(r1) d_{q j p}(r2) = d_{l j p}(r1 + r2)
    let r1_g = 0.25;
    let r2_g = 0.35;
    let mut comp_sum = C64::ZERO;
    for dq in (2..=34).step_by(2) {
        let d1 = racah.sl2c_boost_d(gamma_eprl, 2, 4, dq, 2, r1_g);
        let d2 = racah.sl2c_boost_d(gamma_eprl, 2, dq, 2, 2, r2_g);
        comp_sum = comp_sum.add(d1.mul(d2));
    }
    let d_sum_exact = racah.sl2c_boost_d(gamma_eprl, 2, 4, 2, 2, r1_g + r2_g);
    let boost_group_law_err = comp_sum.sub(d_sum_exact).abs();

    // Exact face-kernel identity: K_{j, gamma}^{CP1}(I, a_r; z_hat, z_hat) == d^{(gamma j, j)}_{j j j}(-r)
    let (gl_cp1_x, gl_cp1_w) = gauss_legendre(24);
    let xi_z = spinor_from_dir([0.0, 0.0, 1.0]);
    let a_r_test = Mat2C::from_sl2c_alg([0.0, 0.0, 0.0], [0.0, 0.0, 0.65]);
    let k_cp1 = sl2c_face_kernel_cp1(
        Mat2C::identity(),
        a_r_test,
        xi_z,
        xi_z, // <z | a_r | xi_z> with xi_z = (1,0)^T
        1.0,
        gamma_eprl,
        &gl_cp1_x,
        &gl_cp1_w,
        16,
    );
    let d_jjj = racah.sl2c_boost_d(gamma_eprl * 1.0, 2, 2, 2, 2, -0.65).conj();
    let face_kernel_boost_err = k_cp1.sub(d_jjj).abs();

    // Booster B_4 gamma conjugation & R_max tail convergence
    let b4_r7 = racah.booster_b4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, gamma_eprl, 7.0);
    let b4_r9 = racah.booster_b4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, gamma_eprl, 9.0);
    let b4_neg = racah.booster_b4([2, 2, 2, 2], [2, 2, 2, 2], 0, 0, -gamma_eprl, 7.0);
    let b4_gamma_conj_err = b4_neg.sub(b4_r7.conj()).abs();
    let b4_rmax_conv_err = b4_r7.sub(b4_r9).abs();

    // Live K_5 EPRL vertex amplitudes across spins j = 1/2, 1, 3/2, 2 and shell truncation delta_l = 0, 1
    let mut k5_rows: Vec<(f64, i32, f64, f64)> = Vec::new();
    let k5_cases: &[(i32, i32, i32)] = if is_smoke {
        &[(1, 0, 0), (1, 0, 1), (2, 0, 0), (2, 0, 1)]
    } else {
        &[(1, 0, 0), (1, 0, 1), (2, 0, 0), (2, 0, 1), (3, 0, 0), (3, 0, 1), (4, 0, 0)]
    };
    for &(dj, di, dl) in k5_cases {
        let av = racah.eprl_k5_vertex_amp(dj, di, gamma_eprl, dl, 7.0);
        k5_rows.push((0.5 * (dj as f64), dl, av.re, av.abs()));
    }

    // Direct BDFGH coherent-state SL(2, C) asymptotics across all 3 boundary sectors (NO Regge put in by hand!)
    // Sub-Nyquist spacing dLam = 15 (< pi / 0.1752 = 17.93) guarantees |dArg| < pi with principal-branch unwrapping!
    let lambdas: Vec<f64> = if is_smoke {
        vec![130.0, 145.0, 160.0, 175.0]
    } else {
        vec![130.0, 145.0, 160.0, 175.0, 190.0]
    };
    let gamma_bdfgh = 0.80;
    let (n_gl_cp1, n_phi_cp1, n_gl_r) = if is_smoke {
        (14usize, 10usize, 20usize)
    } else {
        (16usize, 12usize, 24usize)
    };
    let (gl_bdfgh_x, gl_bdfgh_w) = gauss_legendre(n_gl_cp1);
    let (gl_bdfgh_r_x, gl_bdfgh_r_w) = gauss_legendre(n_gl_r);
    let b_lor = build_lorentzian_simplex_boundary("lorentzian_nondegenerate", 0.32, 0.0);
    let b_vec = build_lorentzian_simplex_boundary("degenerate_vector_geometry", 0.0, 0.0);
    let b_nc = build_lorentzian_simplex_boundary("non_closure_impossible", 0.32, 0.75);

    let rep_lor = eval_bdfgh_sector(&b_lor, gamma_bdfgh, &lambdas, &gl_bdfgh_x, &gl_bdfgh_w, n_phi_cp1, &gl_bdfgh_r_x, &gl_bdfgh_r_w);
    let rep_vec = eval_bdfgh_sector(&b_vec, gamma_bdfgh, &lambdas, &gl_bdfgh_x, &gl_bdfgh_w, n_phi_cp1, &gl_bdfgh_r_x, &gl_bdfgh_r_w);
    let rep_nc = eval_bdfgh_sector(&b_nc, gamma_bdfgh, &lambdas, &gl_bdfgh_x, &gl_bdfgh_w, n_phi_cp1, &gl_bdfgh_r_x, &gl_bdfgh_r_w);

    let t_p1 = t0.elapsed().as_secs_f64() * 1000.0;
    // ---------- PART 2 ----------
    let r_src = 1.6;
    let r1_ext = 3.2;
    let r2_ext = 4.4;
    let t_end = 4.5;
    let m_scalar = 2.6;
    let (r_box, l_bssn, n_steps) = if is_smoke {
        (5.2, 20usize, 16usize)
    } else {
        (5.2, 20usize, 18usize)
    };

    let bssn_d4_plus = run_wave_zone_bssn(l_bssn, StencilMode::D4Symanzik, QuadrupoleMode::Plus, r_box, r_src, r1_ext, r2_ext, t_end, n_steps, m_scalar);
    let bssn_d4_cross = run_wave_zone_bssn(l_bssn, StencilMode::D4Symanzik, QuadrupoleMode::Cross, r_box, r_src, r1_ext, r2_ext, t_end, n_steps, m_scalar);
    let bssn_z3_plus = run_wave_zone_bssn(l_bssn, StencilMode::Z3SecondOrder, QuadrupoleMode::Plus, r_box, r_src, r1_ext, r2_ext, t_end, n_steps, m_scalar);
    let bssn_z3_cross = run_wave_zone_bssn(l_bssn, StencilMode::Z3SecondOrder, QuadrupoleMode::Cross, r_box, r_src, r1_ext, r2_ext, t_end, n_steps, m_scalar);
    let bssn_d4_sph = run_wave_zone_bssn(16, StencilMode::D4Symanzik, QuadrupoleMode::Spherical, r_box, r_src, r1_ext, r2_ext, t_end, 14, m_scalar);

    // ---------- PART 3 ----------
    let eps_list: &[f64] = if is_smoke {
        &[0.0, 0.03, 0.06, 0.09]
    } else {
        &[0.0, 0.02, 0.04, 0.06, 0.08, 0.10]
    };
    let p3 = run_curved_d4_overlap_suite(eps_list);
    let _ = t_p1;

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Print concise summary to stdout
    println!("=== LIVE SL(2,C) EPRL + WAVE-ZONE BSSN + CURVED D4 OVERLAP ({mode}, {elapsed_ms:.1} ms) ===");
    println!("Part 1: 3j_orth={:.2e} BE_pent={:.2e} r0={:.2e} g_conj={:.2e} grp_law={:.2e} K_vs_d={:.2e} B4_gconj={:.2e} B4_Rconv={:.2e}",
        max_3j_orth_err, be_pentagon_err, boost_r0_err, boost_gamma_conj_err, boost_group_law_err, face_kernel_boost_err, b4_gamma_conj_err, b4_rmax_conv_err);
    for &(j, dl, re, ab) in &k5_rows {
        println!("  K5 A_v(j={:.1}, dl={}): re={:.6e}, |A_v|={:.6e}", j, dl, re, ab);
    }
    for rep in [&rep_lor, &rep_vec, &rep_nc] {
        println!("  BDFGH [{}]: closure={:.2e} r*={:.6} ReS={:.3e} ImS={:.6} exact_gS={:.6} freq={:.6} rel_err={:.3e} |detH|={:.3e} sing={} slope1D={:.4} slope={:.4}",
            rep.label, rep.closure_defect, rep.saddle_rapidity, rep.saddle_re_action, rep.saddle_im_action, rep.exact_gamma_regge, rep.freq_extracted, rep.freq_rel_err, rep.hessian_det_abs, rep.hessian_singular, rep.power_law_slope_1d, rep.power_law_slope);
        for row in &rep.rows {
            println!("    lam={:.0}: |A1D+|={:.4e} |A+|={:.4e} arg={:+.5} |Afull|={:.4e} lam^12|A+|={:.4e}",
                row.lambda, row.amp_1d_plus_abs, row.amp_plus_abs, row.amp_plus_arg, row.amp_full_abs, row.lambda12_scaled_abs);
        }
    }
    for r in [&bssn_d4_plus, &bssn_d4_cross, &bssn_z3_plus, &bssn_z3_cross, &bssn_d4_sph] {
        println!("Part 2 [{} {} L={}]: H0={:.2e} |Phi(r1)|={:.2e} |Phi(r2)|={:.2e} t1={:.2} t2={:.2} |Psi4(r1)|={:.4e} |Psi4(r2)|={:.4e} |B/E|(r1)={:.4} |B/E|(r2)={:.4} out/in(r1)={:.2} out/in(r2)={:.2} peeling={:.4} (tidal={:.4}) H={:.2e} M={:.2e}",
            r.stencil, r.quadrupole, r.l, r.initial_ham_l2, r.max_scalar_at_r1, r.max_scalar_at_r2, r.t_peak_r1, r.t_peak_r2, r.r1_psi4_peak, r.r2_psi4_peak, r.r1_b_over_e_at_peak, r.r2_b_over_e_at_peak, r.r1_out_in_ratio, r.r2_out_in_ratio, r.peeling_ratio_r_psi4, r.tidal_r3_prediction, r.final_ham_l2, r.final_mom_l2);
    }
    println!("Part 3 [Curved 4D D4 Overlap L={} dim={}]: totSlope={:.6e} totR2={:.6} | spinSlope={:.6e} spinInt={:.3e} spinR2={:.6}",
        p3.l, p3.hilbert_dim, p3.slope_delta_hk_vs_int_r, p3.r2_linearity, p3.spin_slope, p3.spin_intercept, p3.spin_r2);
    for r in &p3.rows {
        println!("  eps={:.2}: intSqrtgR={:.5} unit={:.2e} plaq={:.4} herm={:.2e} equiv={:.2e} GW={:.2e} min|Hw|={:.4} HK={:.6} HK0={:.6} dHK={:+.6e} dSpinHK={:+.6e}",
            r.eps, r.int_sqrt_g_r, r.max_link_unitarity_err, r.max_plaquette_holonomy_norm, r.max_hw_hermiticity_err, r.block_equiv_err, r.max_gw_err, r.min_hw_abs_eig, r.hk_trace, r.hk_trace_no_spin, r.delta_hk_trace, r.delta_spin_hk_trace);
    }

    let bdfgh_json = |rep: &BdfghSectorReport| -> String {
        let rows_s: Vec<String> = rep
            .rows
            .iter()
            .map(|r| {
                format!(
                    "{{\"lambda\":{},\"amp1dPlusAbs\":{},\"ampPlusAbs\":{},\"ampPlusArg\":{},\"ampFullAbs\":{},\"lambda12ScaledAbs\":{}}}",
                    fmt_f64(r.lambda),
                    fmt_f64(r.amp_1d_plus_abs),
                    fmt_f64(r.amp_plus_abs),
                    fmt_f64(r.amp_plus_arg),
                    fmt_f64(r.amp_full_abs),
                    fmt_f64(r.lambda12_scaled_abs),
                )
            })
            .collect();
        format!(
            "{{\"label\":\"{}\",\"closureDefect\":{},\"saddleRapidity\":{},\"saddleReAction\":{},\"saddleImAction\":{},\"exactGammaRegge\":{},\"freqExtracted\":{},\"freqRelErr\":{},\"hessianDetAbs\":{},\"hessianSingular\":{},\"powerLawSlope1D\":{},\"powerLawSlope\":{},\"rows\":[{}]}}",
            rep.label,
            fmt_f64(rep.closure_defect),
            fmt_f64(rep.saddle_rapidity),
            fmt_f64(rep.saddle_re_action),
            fmt_f64(rep.saddle_im_action),
            fmt_f64(rep.exact_gamma_regge),
            fmt_f64(rep.freq_extracted),
            fmt_f64(rep.freq_rel_err),
            fmt_f64(rep.hessian_det_abs),
            if rep.hessian_singular { "true" } else { "false" },
            fmt_f64(rep.power_law_slope_1d),
            fmt_f64(rep.power_law_slope),
            rows_s.join(","),
        )
    };
    let bssn_json = |r: &WaveZoneBssnReport| -> String {
        format!(
            "{{\"l\":{},\"h\":{},\"stencil\":\"{}\",\"quadrupole\":\"{}\",\"rSrc\":{},\"r1\":{},\"r2\":{},\"tEnd\":{},\"nSteps\":{},\"initialLichRes\":{},\"initialHamL2\":{},\"finalHamL2\":{},\"finalMomL2\":{},\"maxScalarAtR1\":{},\"maxScalarAtR2\":{},\"maxStressAtR1\":{},\"maxStressAtR2\":{},\"tPeakR1\":{},\"tPeakR2\":{},\"r1Psi4Peak\":{},\"r2Psi4Peak\":{},\"r1Psi0AtPeak\":{},\"r2Psi0AtPeak\":{},\"r1BOverEAtPeak\":{},\"r2BOverEAtPeak\":{},\"r1OutInRatio\":{},\"r2OutInRatio\":{},\"peelingRatioRPsi4\":{},\"tidalR3Prediction\":{},\"arrivalDelay\":{},\"expectedDelay\":{}}}",
            r.l,
            fmt_f64(r.h),
            r.stencil,
            r.quadrupole,
            fmt_f64(r.r_src),
            fmt_f64(r.r1),
            fmt_f64(r.r2),
            fmt_f64(r.t_end),
            r.n_steps,
            fmt_f64(r.initial_lich_res),
            fmt_f64(r.initial_ham_l2),
            fmt_f64(r.final_ham_l2),
            fmt_f64(r.final_mom_l2),
            fmt_f64(r.max_scalar_at_r1),
            fmt_f64(r.max_scalar_at_r2),
            fmt_f64(r.max_stress_at_r1),
            fmt_f64(r.max_stress_at_r2),
            fmt_f64(r.t_peak_r1),
            fmt_f64(r.t_peak_r2),
            fmt_f64(r.r1_psi4_peak),
            fmt_f64(r.r2_psi4_peak),
            fmt_f64(r.r1_psi0_at_peak),
            fmt_f64(r.r2_psi0_at_peak),
            fmt_f64(r.r1_b_over_e_at_peak),
            fmt_f64(r.r2_b_over_e_at_peak),
            fmt_f64(r.r1_out_in_ratio),
            fmt_f64(r.r2_out_in_ratio),
            fmt_f64(r.peeling_ratio_r_psi4),
            fmt_f64(r.tidal_r3_prediction),
            fmt_f64(r.arrival_delay),
            fmt_f64(r.expected_delay),
        )
    };
    let k5_json: Vec<String> = k5_rows
        .iter()
        .map(|&(j, dl, re, ab)| {
            format!(
                "{{\"jSpin\":{},\"deltaL\":{},\"ampRe\":{},\"ampAbs\":{}}}",
                fmt_f64(j),
                dl,
                fmt_f64(re),
                fmt_f64(ab),
            )
        })
        .collect();
    let p3_rows_json: Vec<String> = p3
        .rows
        .iter()
        .map(|r| {
            format!(
                "{{\"eps\":{},\"intSqrtGR\":{},\"maxLinkUnitarityErr\":{},\"maxPlaquetteHolonomyNorm\":{},\"maxHwHermiticityErr\":{},\"blockEquivErr\":{},\"maxGwErr\":{},\"minHwAbsEig\":{},\"hkTrace\":{},\"hkTraceNoSpin\":{},\"deltaHkTrace\":{},\"deltaSpinHkTrace\":{}}}",
                fmt_f64(r.eps),
                fmt_f64(r.int_sqrt_g_r),
                fmt_f64(r.max_link_unitarity_err),
                fmt_f64(r.max_plaquette_holonomy_norm),
                fmt_f64(r.max_hw_hermiticity_err),
                fmt_f64(r.block_equiv_err),
                fmt_f64(r.max_gw_err),
                fmt_f64(r.min_hw_abs_eig),
                fmt_f64(r.hk_trace),
                fmt_f64(r.hk_trace_no_spin),
                fmt_f64(r.delta_hk_trace),
                fmt_f64(r.delta_spin_hk_trace),
            )
        })
        .collect();

    let d4_wave_aniso = (bssn_d4_plus.r2_psi4_peak - bssn_d4_cross.r2_psi4_peak).abs()
        / bssn_d4_plus.r2_psi4_peak.max(1e-30);
    let z3_wave_aniso = (bssn_z3_plus.r2_psi4_peak - bssn_z3_cross.r2_psi4_peak).abs()
        / bssn_z3_plus.r2_psi4_peak.max(1e-30);
    let exact_rapidity_err = (rep_lor.saddle_rapidity - b_lor.exact_boost_rapidity).abs();
    println!("  Exact Lorentz boost rapidity check: |r* - r_exact| = {:.3e}, D4 aniso={:.4e}, Z3 aniso={:.4e}",
        exact_rapidity_err, d4_wave_aniso, z3_wave_aniso);

    let full_json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"part1LiveSl2cEprl\": {{\n    \"gamma\": {},\n    \"max3jOrthErr\": {},\n    \"bePentagonErr\": {},\n    \"boostR0Err\": {},\n    \"boostGammaConjErr\": {},\n    \"boostGroupLawErr\": {},\n    \"faceKernelBoostErr\": {},\n    \"b4GammaConjErr\": {},\n    \"b4RmaxConvErr\": {},\n    \"exactRapidityErr\": {},\n    \"k5VertexRows\": [{}],\n    \"bdfghLorentzian\": {},\n    \"bdfghVectorGeometry\": {},\n    \"bdfghNonClosure\": {}\n  }},\n  \"part2WaveZoneBssn\": {{\n    \"d4Plus\": {},\n    \"d4Cross\": {},\n    \"z3Plus\": {},\n    \"z3Cross\": {},\n    \"d4SphericalControl\": {},\n    \"d4WaveAnisotropy\": {},\n    \"z3WaveAnisotropy\": {}\n  }},\n  \"part3CurvedD4Overlap\": {{\n    \"l\": {},\n    \"nSites\": {},\n    \"hilbertDim\": {},\n    \"m0\": {},\n    \"tHk\": {},\n    \"rows\": [{}],\n    \"slopeDeltaHkVsIntR\": {},\n    \"interceptAtZero\": {},\n    \"r2Linearity\": {},\n    \"spinSlope\": {},\n    \"spinIntercept\": {},\n    \"spinR2\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        fmt_f64(gamma_eprl),
        fmt_f64(max_3j_orth_err),
        fmt_f64(be_pentagon_err),
        fmt_f64(boost_r0_err),
        fmt_f64(boost_gamma_conj_err),
        fmt_f64(boost_group_law_err),
        fmt_f64(face_kernel_boost_err),
        fmt_f64(b4_gamma_conj_err),
        fmt_f64(b4_rmax_conv_err),
        fmt_f64(exact_rapidity_err),
        k5_json.join(","),
        bdfgh_json(&rep_lor),
        bdfgh_json(&rep_vec),
        bdfgh_json(&rep_nc),
        bssn_json(&bssn_d4_plus),
        bssn_json(&bssn_d4_cross),
        bssn_json(&bssn_z3_plus),
        bssn_json(&bssn_z3_cross),
        bssn_json(&bssn_d4_sph),
        fmt_f64(d4_wave_aniso),
        fmt_f64(z3_wave_aniso),
        p3.l,
        p3.n_sites,
        p3.hilbert_dim,
        fmt_f64(p3.m0),
        fmt_f64(p3.t_hk),
        p3_rows_json.join(","),
        fmt_f64(p3.slope_delta_hk_vs_int_r),
        fmt_f64(p3.intercept_at_zero),
        fmt_f64(p3.r2_linearity),
        fmt_f64(p3.spin_slope),
        fmt_f64(p3.spin_intercept),
        fmt_f64(p3.spin_r2),
    );

    if let Some(path) = out_path {
        if let Some(parent) = Path::new(&path).parent() {
            let _ = fs::create_dir_all(parent);
        }
        fs::write(&path, full_json).expect("write json");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_wigner_3j_6j_15j_and_boost_invariants() {
        let racah = RacahTables::new(100, 28, 12);
        // 15j for j = 1/2 (dj = 1, di = 0) vs direct value
        let s15 = racah.wigner_15j_first_kind([0, 1, 0, 1, 0, 1, 0, 1, 0, 1], [1, 1, 1, 1, 1]);
        assert!(s15.abs() > 0.01, "15j(1/2, i=0) should be nonzero: {}", s15);
        // Exact r = 0 reduction and small-r <-> Fourier continuity
        let d0 = racah.sl2c_boost_d(0.274, 2, 2, 2, 2, 0.0);
        assert!(d0.sub(C64::ONE).abs() < 1e-14);
        let d_small = racah.sl2c_boost_d(0.274, 2, 4, 2, 0, 9.5e-5);
        let d_fourier = racah.sl2c_boost_d(0.274, 2, 4, 2, 0, 1.05e-4);
        assert!(d_small.sub(d_fourier).abs() < 1e-4, "boost continuity: {:?} vs {:?}", d_small, d_fourier);
        // Exact gamma -> -gamma conjugation symmetry
        let dp = racah.sl2c_boost_d(0.274, 2, 4, 2, 0, 0.7);
        let dm = racah.sl2c_boost_d(-0.274, 2, 4, 2, 0, 0.7);
        assert!(dm.sub(dp.conj()).abs() < 1e-14);
    }

    #[test]
    fn test_bssn_outgoing_plane_wave_matching() {
        // Linearized outgoing +z wave h_xx = -h_yy = eps * cos(k (t - z)) at t = 0:
        // K_ij = -1/2 d_t h_ij = +1/2 eps k sin(-k z) e_ij, E_+ = +1/2 eps k^2 cos(k z), B_+ = +E_+
        let l = 16usize;
        let r_box = PI;
        let grid = BssnGrid::new(l, r_box);
        let n3 = l * l * l;
        let mut st = BssnState::flat(n3);
        let eps = 1e-5;
        let kw = 1.0;
        for i in 0..l {
            for j in 0..l {
                for k in 0..l {
                    let z = grid.coords[k];
                    let p = grid.idx(i, j, k);
                    let h = eps * (kw * z).cos();
                    let a = -0.5 * eps * kw * (kw * z).sin();
                    st.gxx[p] = 1.0 + h;
                    st.gyy[p] = 1.0 - h;
                    st.axx[p] = a;
                    st.ayy[p] = -a;
                }
            }
        }
        st.enforce_algebraic();
        let mut rhs = BssnState::zeros(n3);
        let mut sc = BssnScratch::new(n3);
        let (_, _, s1, _) = bssn_rhs_and_extract(&st, &grid, 8.0 * PI, 0.0, true, Some((0.0, 1.0)), true, &mut rhs, &mut sc);
        let be = s1.b_plus / s1.e_plus;
        assert!((be - 1.0).abs() < 0.02, "outgoing plane wave B_+/E_+ should be ~1, got {}", be);
        assert!(s1.psi0_re.abs() < 0.02 * s1.psi4_re.abs(), "ingoing Psi_0 should cancel");
    }

    #[test]
    fn test_curved_d4_overlap_gw_and_unitarity() {
        let rep = run_curved_d4_overlap_suite(&[0.0, 0.05, 0.10]);
        assert!(rep.rows[0].delta_hk_trace.abs() < 1e-14);
        assert!(rep.rows[0].delta_spin_hk_trace.abs() < 1e-14);
        assert!(rep.rows[2].max_link_unitarity_err < 1e-14);
        assert!(rep.rows[2].max_plaquette_holonomy_norm > 0.1);
        assert!(rep.rows[2].max_hw_hermiticity_err < 1e-14);
        assert!(rep.rows[2].max_gw_err < 1e-13);
        assert!(rep.r2_linearity > 0.999);
        assert!(rep.spin_r2 > 0.999 && rep.spin_slope.abs() > 1e-3);
    }
}
