use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// COMPLEX ARITHMETIC & EXACT HERMITIAN EIGENSOLVER (ZERO EXTERNAL CRATES, ZERO PRNG)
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

    for _sweep in 0..120 {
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

fn mat_dag_c(a: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn mat_frob_sq_c(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sq()).sum()
}

fn mat_max_diff_c(a: &[C64], b: &[C64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| x.sub(*y).abs())
        .fold(0.0_f64, f64::max)
}

// =================================================================================================
// PART 1: EXACT Z[zeta_9][1/6] i128 UNIFIED LINK-BEARING QCA BEAT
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
    const ZETA9: Ninth = Ninth {
        c: [0, 1, 0, 0, 0, 0],
    };
    const OMEGA: Ninth = Ninth {
        c: [0, 0, 0, 1, 0, 0],
    };

    fn add(self, o: Self) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i] + o.c[i];
        }
        Self { c }
    }

    fn scale(self, k: i128) -> Self {
        let mut c = [0_i128; 6];
        for i in 0..6 {
            c[i] = self.c[i] * k;
        }
        Self { c }
    }

    fn mul(self, o: Self) -> Self {
        let x = self.c;
        let y = o.c;
        let p0 = x[0] * y[0];
        let p1 = x[0] * y[1] + x[1] * y[0];
        let p2 = x[0] * y[2] + x[1] * y[1] + x[2] * y[0];
        let p3 = x[0] * y[3] + x[1] * y[2] + x[2] * y[1] + x[3] * y[0];
        let p4 = x[0] * y[4] + x[1] * y[3] + x[2] * y[2] + x[3] * y[1] + x[4] * y[0];
        let p5 =
            x[0] * y[5] + x[1] * y[4] + x[2] * y[3] + x[3] * y[2] + x[4] * y[1] + x[5] * y[0];
        let p6 = x[1] * y[5] + x[2] * y[4] + x[3] * y[3] + x[4] * y[2] + x[5] * y[1];
        let p7 = x[2] * y[5] + x[3] * y[4] + x[4] * y[3] + x[5] * y[2];
        let p8 = x[3] * y[5] + x[4] * y[4] + x[5] * y[3];
        let p9 = x[4] * y[5] + x[5] * y[4];
        let p10 = x[5] * y[5];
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

    fn pow(self, n: usize) -> Self {
        let mut acc = Self::ONE;
        for _ in 0..n {
            acc = acc.mul(self);
        }
        acc
    }

    fn to_c64(self) -> C64 {
        let mut acc = C64::ZERO;
        for k in 0..6 {
            let ang = 2.0 * PI * (k as f64) / 9.0;
            acc = acc.add(C64::exp_i(ang).scale(self.c[k] as f64));
        }
        acc
    }
}

#[derive(Clone, Copy, Debug)]
struct NinthLoc2 {
    // Represents num / 2^exp inside Z[zeta_9][1/6] (dyadic subring for exact half-coin + omega phases)
    num: Ninth,
    exp: u32,
}

impl NinthLoc2 {
    const ZERO: Self = Self {
        num: Ninth::ZERO,
        exp: 0,
    };
    const ONE: Self = Self {
        num: Ninth::ONE,
        exp: 0,
    };

    fn normalize(mut self) -> Self {
        if self.num == Ninth::ZERO {
            self.exp = 0;
            return self;
        }
        while self.exp > 0 && self.num.c.iter().all(|&v| v % 2 == 0) {
            for v in &mut self.num.c {
                *v /= 2;
            }
            self.exp -= 1;
        }
        self
    }

    fn eq_exact(self, o: Self) -> bool {
        let a = self.normalize();
        let b = o.normalize();
        a.exp == b.exp && a.num == b.num
    }

    fn add(self, o: Self) -> Self {
        if self.exp == o.exp {
            Self {
                num: self.num.add(o.num),
                exp: self.exp,
            }
            .normalize()
        } else if self.exp > o.exp {
            let shift = 1_i128 << (self.exp - o.exp);
            Self {
                num: self.num.add(o.num.scale(shift)),
                exp: self.exp,
            }
            .normalize()
        } else {
            let shift = 1_i128 << (o.exp - self.exp);
            Self {
                num: self.num.scale(shift).add(o.num),
                exp: o.exp,
            }
            .normalize()
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            num: self.num.mul(o.num),
            exp: self.exp + o.exp,
        }
        .normalize()
    }

    fn conj(self) -> Self {
        Self {
            num: self.num.conj(),
            exp: self.exp,
        }
    }

    fn to_c64(self) -> C64 {
        let denom = (1_u128 << self.exp) as f64;
        self.num.to_c64().scale(1.0 / denom)
    }
}

fn omega_pow_ninth(k: usize) -> NinthLoc2 {
    let m = k % 3;
    let num = match m {
        0 => Ninth::ONE,
        1 => Ninth::OMEGA,
        _ => Ninth::OMEGA.conj(),
    };
    NinthLoc2 { num, exp: 0 }
}

fn coin_diag() -> NinthLoc2 {
    // (2 + omega) / 2 in Z[zeta_9][1/6]
    NinthLoc2 {
        num: Ninth {
            c: [2, 0, 0, 1, 0, 0],
        },
        exp: 1,
    }
}

fn coin_off() -> NinthLoc2 {
    // (-omega) / 2 in Z[zeta_9][1/6]
    NinthLoc2 {
        num: Ninth {
            c: [0, 0, 0, -1, 0, 0],
        },
        exp: 1,
    }
}

fn elec_sq_gf3(e: usize) -> usize {
    if e % 3 == 0 {
        0
    } else {
        1
    }
}

// 6-state exact Z[zeta_9][1/6] covariant 2-site GF(3)-link beat on Fin 2 x ZMod 3
// idx = 3 * m + e (m in {0, 1} is particle site, e in {0, 1, 2} is GF(3) link electric flux).
// Local Gauss invariant: G(m, e) = (e + 3 - m) % 3 in {0, 1, 2}.
fn apply_cyc_link_beat(psi: &[NinthLoc2; 6], p_elec: usize) -> [NinthLoc2; 6] {
    let mut after_elec = [NinthLoc2::ZERO; 6];
    for m in 0..2 {
        for e in 0..3 {
            let phase = omega_pow_ninth(p_elec * elec_sq_gf3(e));
            after_elec[3 * m + e] = phase.mul(psi[3 * m + e]);
        }
    }
    let cd = coin_diag();
    let co = coin_off();
    let mut out = [NinthLoc2::ZERO; 6];
    for e in 0..3 {
        let ep1 = (e + 1) % 3;
        let em1 = (e + 2) % 3;
        out[e] = cd.mul(after_elec[e]).add(co.mul(after_elec[3 + ep1]));
        out[3 + e] = co.mul(after_elec[em1]).add(cd.mul(after_elec[3 + e]));
    }
    out
}

fn apply_cyc_link_beat_inv(psi: &[NinthLoc2; 6], p_elec: usize) -> [NinthLoc2; 6] {
    let cd = coin_diag().conj();
    let co = coin_off().conj();
    let mut after_hop = [NinthLoc2::ZERO; 6];
    for e in 0..3 {
        let ep1 = (e + 1) % 3;
        let em1 = (e + 2) % 3;
        after_hop[e] = cd.mul(psi[e]).add(co.mul(psi[3 + ep1]));
        after_hop[3 + e] = co.mul(psi[em1]).add(cd.mul(psi[3 + e]));
    }
    let mut out = [NinthLoc2::ZERO; 6];
    let inv_p = (3 - (p_elec % 3)) % 3;
    for m in 0..2 {
        for e in 0..3 {
            let phase = omega_pow_ninth(inv_p * elec_sq_gf3(e));
            out[3 * m + e] = phase.mul(after_hop[3 * m + e]);
        }
    }
    out
}

fn apply_cyc_gauss_op(psi: &[NinthLoc2; 6]) -> [NinthLoc2; 6] {
    // Unitary Z_3 Gauss operator U_G |m, e> = omega^{(e - m) mod 3} |m, e>
    let mut out = [NinthLoc2::ZERO; 6];
    for m in 0..2 {
        for e in 0..3 {
            let g = (e + 3 - m) % 3;
            out[3 * m + e] = omega_pow_ninth(g).mul(psi[3 * m + e]);
        }
    }
    out
}

fn exact_norm_sq(psi: &[NinthLoc2; 6]) -> NinthLoc2 {
    let mut acc = NinthLoc2::ZERO;
    for &z in psi {
        acc = acc.add(z.conj().mul(z));
    }
    acc.normalize()
}

struct Part1Result {
    beats_tested: usize,
    omega_equals_zeta9_cubed: bool,
    exact_norm_preserved_all_beats: bool,
    exact_reversal_zero_drift: bool,
    max_float_norm_err: f64,
    max_float_reversal_err: f64,
    nonsinglet_probe_g1_norm: f64,
    nonsinglet_probe_g2_norm: f64,
    nonsinglet_gauss_comm_exact_zero: bool,
    nonsinglet_gauss_comm_float_err: f64,
    covariant_hop_prob_t1: f64,
    zero_link_frozen_hop_prob: f64,
    delta27_xz_equals_omega_zx_exact: bool,
    mat12_unitarity_err: f64,
    mat12_gauss0_comm_err: f64,
    mat12_gauss1_comm_err: f64,
    mat12_bare_control_gauss0_violation: f64,
    mat12_nonsinglet_hop_prob: f64,
}

fn run_part1(beats: usize) -> Part1Result {
    // Verify omega^k = zeta_9^{3k} in Z[zeta_9]
    let omega_eq = (0..3).all(|k| {
        let lhs = omega_pow_ninth(k);
        let rhs = NinthLoc2 {
            num: Ninth::ZETA9.pow(3 * k),
            exp: 0,
        };
        lhs.eq_exact(rhs)
    });

    // Test on non-singlet G = 1 state |m=0, e=1> (idx 1) and superposition across G=0,1,2
    let mut psi_g1 = [NinthLoc2::ZERO; 6];
    psi_g1[1] = NinthLoc2::ONE; // m=0, e=1 -> G = (1 - 0) mod 3 = 1 (non-singlet)

    let mut psi_g2 = [NinthLoc2::ZERO; 6];
    psi_g2[2] = NinthLoc2::ONE; // m=0, e=2 -> G = 2 (non-singlet)

    // Probe norms ||(U_G - I) |probe>|| > 0.5
    let ug_g1 = apply_cyc_gauss_op(&psi_g1);
    let nonsinglet_probe_g1_norm: f64 = psi_g1
        .iter()
        .zip(ug_g1.iter())
        .map(|(a, b)| b.to_c64().sub(a.to_c64()).norm_sq())
        .sum::<f64>()
        .sqrt();
    let ug_g2 = apply_cyc_gauss_op(&psi_g2);
    let nonsinglet_probe_g2_norm: f64 = psi_g2
        .iter()
        .zip(ug_g2.iter())
        .map(|(a, b)| b.to_c64().sub(a.to_c64()).norm_sq())
        .sum::<f64>()
        .sqrt();

    // Check [U_link, U_G] = 0 exactly on all 6 basis states (including non-singlet G=1 and G=2)
    let mut gauss_exact_zero = true;
    let mut gauss_float_err = 0.0_f64;
    for basis in 0..6 {
        let mut e_vec = [NinthLoc2::ZERO; 6];
        e_vec[basis] = NinthLoc2::ONE;
        let lhs = apply_cyc_link_beat(&apply_cyc_gauss_op(&e_vec), 1);
        let rhs = apply_cyc_gauss_op(&apply_cyc_link_beat(&e_vec, 1));
        for k in 0..6 {
            if !lhs[k].eq_exact(rhs[k]) {
                gauss_exact_zero = false;
            }
            let d = lhs[k].to_c64().sub(rhs[k].to_c64()).abs();
            if d > gauss_float_err {
                gauss_float_err = d;
            }
        }
    }

    // Evolve for `beats` steps and reverse in exact Z[zeta_9][1/6]
    let mut cur = psi_g1;
    let norm0 = exact_norm_sq(&cur);
    let mut norm_preserved = true;
    let mut max_float_norm_err = 0.0_f64;
    let mut hop_prob_t1 = 0.0_f64;
    for step in 1..=beats {
        cur = apply_cyc_link_beat(&cur, 1);
        if step == 1 {
            // m=1, e=0 (idx 3) has G = (0 - 1) mod 3 = 2; wait: (0,1) hops to (1,2) (idx 5)
            // Let's sum total weight on m = 1 (indices 3, 4, 5):
            hop_prob_t1 = (3..6).map(|k| cur[k].to_c64().norm_sq()).sum();
        }
        let nk = exact_norm_sq(&cur);
        if !nk.eq_exact(norm0) {
            norm_preserved = false;
        }
        let nf = nk.to_c64().re;
        let ferr = (nf - 1.0).abs();
        if ferr > max_float_norm_err {
            max_float_norm_err = ferr;
        }
    }
    for _ in 0..beats {
        cur = apply_cyc_link_beat_inv(&cur, 1);
    }
    let exact_rev = (0..6).all(|k| cur[k].eq_exact(psi_g1[k]));
    let max_float_reversal_err = (0..6)
        .map(|k| cur[k].to_c64().sub(psi_g1[k].to_c64()).abs())
        .fold(0.0_f64, f64::max);

    // Exact Delta(27) X Z = omega Z X inside Z[zeta_9]
    let mut x_mat = [[Ninth::ZERO; 3]; 3];
    let mut z_mat = [[Ninth::ZERO; 3]; 3];
    x_mat[0][1] = Ninth::ONE;
    x_mat[1][2] = Ninth::ONE;
    x_mat[2][0] = Ninth::ONE;
    z_mat[0][0] = Ninth::ONE;
    z_mat[1][1] = Ninth::OMEGA;
    z_mat[2][2] = Ninth::OMEGA.conj();
    let mul3 = |a: &[[Ninth; 3]; 3], b: &[[Ninth; 3]; 3]| -> [[Ninth; 3]; 3] {
        let mut o = [[Ninth::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = Ninth::ZERO;
                for k in 0..3 {
                    acc = acc.add(a[i][k].mul(b[k][j]));
                }
                o[i][j] = acc;
            }
        }
        o
    };
    let xz = mul3(&x_mat, &z_mat);
    let zx = mul3(&z_mat, &x_mat);
    let mut d27_exact = true;
    for i in 0..3 {
        for j in 0..3 {
            if xz[i][j] != Ninth::OMEGA.mul(zx[i][j]) {
                d27_exact = false;
            }
        }
    }

    // Also build the 12x12 complex covariant beat U_link(theta, phi) matching Lean Theorem 1
    let theta = 0.7_f64;
    let phi = 1.3_f64;
    let u_link = build_mat12_link_beat(theta, phi);
    let u_link_frozen = build_mat12_link_beat(0.0, phi);
    let u_bare = build_mat12_bare_beat(theta);
    let g0 = build_mat12_gauss0();
    let g1 = build_mat12_gauss1();
    let id12 = eye_c(12);
    let mat12_unitarity_err = mat_max_diff_c(&mat_mul_c(&mat_dag_c(&u_link, 12), &u_link, 12), &id12)
        .max(mat_max_diff_c(&mat_mul_c(&u_link, &mat_dag_c(&u_link, 12), 12), &id12));
    let mat12_gauss0_comm_err = mat_max_diff_c(&mat_mul_c(&u_link, &g0, 12), &mat_mul_c(&g0, &u_link, 12));
    let mat12_gauss1_comm_err = mat_max_diff_c(&mat_mul_c(&u_link, &g1, 12), &mat_mul_c(&g1, &u_link, 12));
    let mat12_bare_control_gauss0_violation =
        mat_max_diff_c(&mat_mul_c(&u_bare, &g0, 12), &mat_mul_c(&g0, &u_bare, 12));
    // Non-singlet transition (idx 4 -> idx 8) in G0 = 1 sector, plus decoupled theta = 0 frozen control
    let mat12_nonsinglet_hop_prob = u_link[8 * 12 + 4].norm_sq();
    let zero_link_frozen_hop_prob = u_link_frozen[8 * 12 + 4].norm_sq();

    Part1Result {
        beats_tested: beats,
        omega_equals_zeta9_cubed: omega_eq,
        exact_norm_preserved_all_beats: norm_preserved,
        exact_reversal_zero_drift: exact_rev,
        max_float_norm_err,
        max_float_reversal_err,
        nonsinglet_probe_g1_norm,
        nonsinglet_probe_g2_norm,
        nonsinglet_gauss_comm_exact_zero: gauss_exact_zero,
        nonsinglet_gauss_comm_float_err: gauss_float_err,
        covariant_hop_prob_t1: hop_prob_t1,
        zero_link_frozen_hop_prob,
        delta27_xz_equals_omega_zx_exact: d27_exact,
        mat12_unitarity_err,
        mat12_gauss0_comm_err,
        mat12_gauss1_comm_err,
        mat12_bare_control_gauss0_violation,
        mat12_nonsinglet_hop_prob,
    }
}

fn eye_c(n: usize) -> Vec<C64> {
    let mut m = vec![C64::ZERO; n * n];
    for i in 0..n {
        m[i * n + i] = C64::ONE;
    }
    m
}

fn build_mat12_link_beat(theta: f64, phi: f64) -> Vec<C64> {
    // 12x12 = Fin 4 (JW 2-site Fock) x Fin 3 (GF(3) link), idx = 3*f + e
    // Pairs (3<->7), (4<->8), (5<->6)
    let mut u_hop = eye_c(12);
    let c = C64::new(theta.cos(), 0.0);
    let neg_is = C64::new(0.0, -theta.sin());
    for &(a, b) in &[(3usize, 7usize), (4, 8), (5, 6)] {
        u_hop[a * 12 + a] = c;
        u_hop[b * 12 + b] = c;
        u_hop[a * 12 + b] = neg_is;
        u_hop[b * 12 + a] = neg_is;
    }
    let mut u_elec = vec![C64::ZERO; 144];
    for idx in 0..12 {
        let e = idx % 3;
        u_elec[idx * 12 + idx] = C64::exp_i(-phi * (elec_sq_gf3(e) as f64));
    }
    mat_mul_c(&u_hop, &u_elec, 12)
}

fn build_mat12_bare_beat(theta: f64) -> Vec<C64> {
    // Non-covariant bare hop (c0^dag c1 + c1^dag c0) x I_3 pairs (3<->6), (4<->7), (5<->8)
    let mut u = eye_c(12);
    let c = C64::new(theta.cos(), 0.0);
    let neg_is = C64::new(0.0, -theta.sin());
    for &(a, b) in &[(3usize, 6usize), (4, 7), (5, 8)] {
        u[a * 12 + a] = c;
        u[b * 12 + b] = c;
        u[a * 12 + b] = neg_is;
        u[b * 12 + a] = neg_is;
    }
    u
}

fn build_mat12_gauss0() -> Vec<C64> {
    let mut g = vec![C64::ZERO; 144];
    for idx in 0..12 {
        let f = idx / 3;
        let e = idx % 3;
        let n0 = f / 2;
        g[idx * 12 + idx] = C64::new(((e + 3 - n0) % 3) as f64, 0.0);
    }
    g
}

fn build_mat12_gauss1() -> Vec<C64> {
    let mut g = vec![C64::ZERO; 144];
    for idx in 0..12 {
        let f = idx / 3;
        let e = idx % 3;
        let n1 = f % 2;
        g[idx * 12 + idx] = C64::new(((3 - e + 3 - n1) % 3) as f64, 0.0);
    }
    g
}

// =================================================================================================
// PART 2: 2D MULTI-PLAQUETTE ANCHORED FLUX-STRING CHANNELING & UNCONDITIONED BELL TRANSPORT
// =================================================================================================
//
// Uniform-hopping (J = 1.0), zero-site-potential (V(x) = 0) 2D 7-vertex, 8-edge, 2-square-plaquette
// GF(3) quantum-link lattice (identical hopping J = 1.0 and electric coupling g^2/2 on every
// horizontal and vertical edge, with no pre-carved waveguide):
//
//     (0,+1) [3] --e3--> (1,+1) [4]
//       ^                  |
//     e2|                  |e4
//       |                  v
//     (0, 0) [0] --e0--> (1, 0) [1] --e1--> (2, 0) [2]
//                          |                  ^
//                        e5|                  |e7
//                          v                  |
//                        (1,-1) [5] --e6--> (2,-1) [6]
//
// Primary anchored geometry: pinned static emitter-receiver Gauss charges (q_bg[src] = +1,
// q_bg[dst] = +1) anchor a stretched geodesic electric flux string along spine 0 -> 1 -> 2
// (min_E2 = [2, 2, 2, 3, 3, 3, 3]), contrasted against:
//   (a) the identical anchored q_bg at g^2 = 0 (unconfined control; fails Bell S < 2, J < 0), and
//   (b) the source-only receiver-free negative control (q_bg = [2, 0, ..., 0], vacuum initial links,
//       min_E2 = [0, 1, 2, 1, 2, 2, 3]), where linear string tension traps the excitation at vertex 0
//       at large g^2 (eta_dst -> 0, S < 2, J < 0), proving the receiver anchor charge is necessary.
// Two symmetric arms form an L = 5 central spine (-2, -1, 0, +1, +2) with 4 closed plaquettes
// (dim = 7 * 3^2 = 63 per arm). We also cross-check an L = 4 anchored 8-vertex, 9-edge,
// 2-plaquette arm (dim = 8 * 3^2 = 72).

#[derive(Clone)]
struct Lattice2D {
    n_verts: usize,
    edges: Vec<(usize, usize)>,
    plaquettes: Vec<Vec<(usize, i32)>>, // list of (edge_idx, +1/-1 orientation)
    q_bg: Vec<usize>,                   // pinned static background Gauss charges mod 3
    src_vert: usize,
    dst_vert: usize,
    init_links: Vec<u8>,
}

fn make_7v_2plaq_arm() -> Lattice2D {
    Lattice2D {
        n_verts: 7,
        edges: vec![
            (0, 1), // e0: spine 0->1
            (1, 2), // e1: spine 1->2
            (0, 3), // e2: up plaquette left
            (3, 4), // e3: up plaquette top
            (4, 1), // e4: up plaquette right
            (1, 5), // e5: down plaquette left
            (5, 6), // e6: down plaquette bottom
            (6, 2), // e7: down plaquette right
        ],
        plaquettes: vec![
            vec![(2, 1), (3, 1), (4, 1), (0, -1)], // P_up: 0->3->4->1->0
            vec![(5, 1), (6, 1), (7, 1), (1, -1)], // P_dn: 1->5->6->2->1
        ],
        q_bg: vec![1, 0, 1, 0, 0, 0, 0],
        src_vert: 0,
        dst_vert: 2,
        init_links: vec![2, 2, 0, 0, 0, 0, 0, 0],
    }
}

fn make_7v_2plaq_source_only_control() -> Lattice2D {
    // Source-only receiver-free negative control on the identical 7-vertex, 8-edge, 2-plaquette
    // lattice: q_bg = [2, 0, 0, 0, 0, 0, 0] (total charge 2 + 1 = 0 mod 3), pure vacuum initial
    // links [0, ..., 0], zero static receiver anchor charge at dst_vert = 2.
    Lattice2D {
        n_verts: 7,
        edges: vec![
            (0, 1),
            (1, 2),
            (0, 3),
            (3, 4),
            (4, 1),
            (1, 5),
            (5, 6),
            (6, 2),
        ],
        plaquettes: vec![
            vec![(2, 1), (3, 1), (4, 1), (0, -1)],
            vec![(5, 1), (6, 1), (7, 1), (1, -1)],
        ],
        q_bg: vec![2, 0, 0, 0, 0, 0, 0],
        src_vert: 0,
        dst_vert: 2,
        init_links: vec![0, 0, 0, 0, 0, 0, 0, 0],
    }
}

fn make_8v_2plaq_l4_arm() -> Lattice2D {
    // 8-vertex, 9-edge, 2-plaquette lattice with L = 4 spine 0-1-2-3:
    //        (1,+1) [4] --e4--> (2,+1) [5]
    //          ^                  |
    //        e3|                  |e5
    //          |                  v
    // [0] -e0-> [1] ----e1----> [2] -e2-> [3]
    //          |                  ^
    //        e6|                  |e8
    //          v                  |
    //        (1,-1) [6] --e7--> (2,-1) [7]
    Lattice2D {
        n_verts: 8,
        edges: vec![
            (0, 1), // e0
            (1, 2), // e1
            (2, 3), // e2
            (1, 4), // e3
            (4, 5), // e4
            (5, 2), // e5
            (1, 6), // e6
            (6, 7), // e7
            (7, 2), // e8
        ],
        plaquettes: vec![
            vec![(3, 1), (4, 1), (5, 1), (1, -1)],
            vec![(6, 1), (7, 1), (8, 1), (1, -1)],
        ],
        q_bg: vec![1, 0, 0, 1, 0, 0, 0, 0],
        src_vert: 0,
        dst_vert: 3,
        init_links: vec![2, 2, 2, 0, 0, 0, 0, 0, 0],
    }
}

fn encode_links(links: &[u8]) -> usize {
    let mut code = 0_usize;
    let mut pow3 = 1_usize;
    for &l in links {
        code += (l as usize) * pow3;
        pow3 *= 3;
    }
    code
}

fn decode_links(mut code: usize, n_edges: usize) -> Vec<u8> {
    let mut out = vec![0_u8; n_edges];
    for e in 0..n_edges {
        out[e] = (code % 3) as u8;
        code /= 3;
    }
    out
}

fn vert_div_mod3(lat: &Lattice2D, links: &[u8], v: usize) -> usize {
    let mut acc: i32 = 0;
    for (e, &(u, w)) in lat.edges.iter().enumerate() {
        let ev = links[e] as i32;
        if u == v {
            acc += ev;
        }
        if w == v {
            acc -= ev;
        }
    }
    acc.rem_euclid(3) as usize
}

fn gauss_residual_mod3(lat: &Lattice2D, x: usize, links: &[u8], v: usize) -> usize {
    let div_v = vert_div_mod3(lat, links, v) as i32;
    let q_v = (lat.q_bg[v] + if x == v { 1 } else { 0 }) as i32;
    (div_v - q_v).rem_euclid(3) as usize
}

struct GaussBasis {
    states: Vec<(usize, usize)>, // (vertex, link_code)
    index_map: Vec<Option<usize>>, // size n_verts * 3^n_edges
    n_link_configs: usize,
}

fn build_gauss_basis(lat: &Lattice2D) -> GaussBasis {
    let n_edges = lat.edges.len();
    let n_link_configs = 3_usize.pow(n_edges as u32);
    let mut states = Vec::new();
    let mut index_map = vec![None; lat.n_verts * n_link_configs];

    for x in 0..lat.n_verts {
        for lc in 0..n_link_configs {
            let links = decode_links(lc, n_edges);
            let mut ok = true;
            for v in 0..lat.n_verts {
                if gauss_residual_mod3(lat, x, &links, v) != 0 {
                    ok = false;
                    break;
                }
            }
            if ok {
                let idx = states.len();
                states.push((x, lc));
                index_map[x * n_link_configs + lc] = Some(idx);
            }
        }
    }

    GaussBasis {
        states,
        index_map,
        n_link_configs,
    }
}

fn build_lattice_hamiltonian(
    lat: &Lattice2D,
    basis: &GaussBasis,
    j_hop: f64,
    g_sq: f64,
    beta: f64,
    chiral_phase: f64,
) -> Vec<C64> {
    let dim = basis.states.len();
    let n_edges = lat.edges.len();
    let mut h = vec![C64::ZERO; dim * dim];
    let wp_coeff = C64::exp_i(chiral_phase).scale(-beta);
    let wp_dag_coeff = C64::exp_i(-chiral_phase).scale(-beta);

    for (idx, &(x, lc)) in basis.states.iter().enumerate() {
        let links = decode_links(lc, n_edges);

        // Uniform electric energy (g^2 / 2) * sum_e E_e^2
        let mut e_sq_sum = 0.0_f64;
        for &l in &links {
            if l != 0 {
                e_sq_sum += 1.0;
            }
        }
        h[idx * dim + idx] = h[idx * dim + idx].add(C64::new(0.5 * g_sq * e_sq_sum, 0.0));

        // Uniform covariant hopping -J on EVERY edge (horizontal and vertical alike!)
        for (e, &(u, w)) in lat.edges.iter().enumerate() {
            if x == u {
                let mut nl = links.clone();
                nl[e] = (nl[e] + 2) % 3; // E_e -> E_e - 1 (mod 3)
                let nlc = encode_links(&nl);
                if let Some(jdx) = basis.index_map[w * basis.n_link_configs + nlc] {
                    h[jdx * dim + idx] = h[jdx * dim + idx].add(C64::new(-j_hop, 0.0));
                }
            } else if x == w {
                let mut nl = links.clone();
                nl[e] = (nl[e] + 1) % 3; // E_e -> E_e + 1 (mod 3)
                let nlc = encode_links(&nl);
                if let Some(jdx) = basis.index_map[u * basis.n_link_configs + nlc] {
                    h[jdx * dim + idx] = h[jdx * dim + idx].add(C64::new(-j_hop, 0.0));
                }
            }
        }

        // Magnetic Wilson plaquettes -beta * (e^{i phi} W_p + e^{-i phi} W_p^dag)
        for plaq in &lat.plaquettes {
            let mut nl_plus = links.clone();
            let mut nl_minus = links.clone();
            for &(e, sgn) in plaq {
                if sgn > 0 {
                    nl_plus[e] = (nl_plus[e] + 1) % 3;
                    nl_minus[e] = (nl_minus[e] + 2) % 3;
                } else {
                    nl_plus[e] = (nl_plus[e] + 2) % 3;
                    nl_minus[e] = (nl_minus[e] + 1) % 3;
                }
            }
            let lc_p = encode_links(&nl_plus);
            if let Some(jdx) = basis.index_map[x * basis.n_link_configs + lc_p] {
                h[jdx * dim + idx] = h[jdx * dim + idx].add(wp_coeff);
            }
            let lc_m = encode_links(&nl_minus);
            if let Some(jdx) = basis.index_map[x * basis.n_link_configs + lc_m] {
                h[jdx * dim + idx] = h[jdx * dim + idx].add(wp_dag_coeff);
            }
        }
    }

    h
}

// Explicit FULL-SPACE non-singlet Gauss commutation audit (no singlet projection!)
fn audit_nonsinglet_microscopic_gauss(
    lat: &Lattice2D,
    j_hop: f64,
    g_sq: f64,
    beta: f64,
    chiral_phase: f64,
) -> (f64, f64, f64) {
    let n_edges = lat.edges.len();
    let omega = |k: usize| C64::exp_i(2.0 * PI * ((k % 3) as f64) / 3.0);

    // Apply full-space microscopic H_micro to a single basis ket |x, links> -> sparse terms
    let apply_h_micro = |x: usize, links: &[u8], covariant: bool| -> Vec<((usize, Vec<u8>), C64)> {
        let mut terms = Vec::new();
        let e_sq_sum: f64 = links.iter().map(|&l| if l != 0 { 1.0 } else { 0.0 }).sum();
        terms.push(((x, links.to_vec()), C64::new(0.5 * g_sq * e_sq_sum, 0.0)));

        for (e, &(u, w)) in lat.edges.iter().enumerate() {
            if x == u {
                let mut nl = links.to_vec();
                if covariant {
                    nl[e] = (nl[e] + 2) % 3;
                }
                terms.push(((w, nl), C64::new(-j_hop, 0.0)));
            } else if x == w {
                let mut nl = links.to_vec();
                if covariant {
                    nl[e] = (nl[e] + 1) % 3;
                }
                terms.push(((u, nl), C64::new(-j_hop, 0.0)));
            }
        }

        if covariant {
            let wp_coeff = C64::exp_i(chiral_phase).scale(-beta);
            let wp_dag_coeff = C64::exp_i(-chiral_phase).scale(-beta);
            for plaq in &lat.plaquettes {
                let mut nl_p = links.to_vec();
                let mut nl_m = links.to_vec();
                for &(e, sgn) in plaq {
                    if sgn > 0 {
                        nl_p[e] = (nl_p[e] + 1) % 3;
                        nl_m[e] = (nl_m[e] + 2) % 3;
                    } else {
                        nl_p[e] = (nl_p[e] + 2) % 3;
                        nl_m[e] = (nl_m[e] + 1) % 3;
                    }
                }
                terms.push(((x, nl_p), wp_coeff));
                terms.push(((x, nl_m), wp_dag_coeff));
            }
        }
        terms
    };

    // Build deterministic non-singlet probes covering EVERY vertex v with G_v != 0
    let mut min_probe_violation = f64::INFINITY;
    let mut max_cov_comm_err = 0.0_f64;
    let mut max_bare_comm_violation = 0.0_f64;

    for v_probe in 0..lat.n_verts {
        // Choose a basis state |x, links> where gauss_residual_mod3(..., v_probe) != 0
        let x = v_probe;
        let mut links = vec![0_u8; n_edges];
        links[v_probe % n_edges] = 1;
        if gauss_residual_mod3(lat, x, &links, v_probe) == 0 {
            links[v_probe % n_edges] = 2;
        }
        let gv = gauss_residual_mod3(lat, x, &links, v_probe);
        let probe_norm = omega(gv).sub(C64::ONE).abs(); // sqrt(3) ~ 1.732 > 0.5
        if probe_norm < min_probe_violation {
            min_probe_violation = probe_norm;
        }

        // Check [H_micro, U_G(v_probe)] |x, links> = sum_k c_k (omega(gv) - omega(gv_k)) |k>
        for &cov in &[true, false] {
            let terms = apply_h_micro(x, &links, cov);
            let mut norm_sq = 0.0_f64;
            for ((nx, nl), coeff) in terms {
                let gv_after = gauss_residual_mod3(lat, nx, &nl, v_probe);
                let comm_coeff = coeff.mul(omega(gv).sub(omega(gv_after)));
                norm_sq += comm_coeff.norm_sq();
            }
            let err = norm_sq.sqrt();
            if cov {
                if err > max_cov_comm_err {
                    max_cov_comm_err = err;
                }
            } else if err > max_bare_comm_violation {
                max_bare_comm_violation = err;
            }
        }
    }

    (
        min_probe_violation,
        max_cov_comm_err,
        max_bare_comm_violation,
    )
}

// Compute exact 9x9 reduced 2-party density matrix rho_AB on {|empty>, |up>, |dn>}_A x {|empty>, |up>, |dn>}_B
// by EXPLICIT partial trace over all gauge link configurations and all non-receiver vertices!
// Initial 2-party spin state: |psi_r> = (|up, dn> - r |dn, up>) / sqrt(1 + r^2)
// (r = 1.0 gives maximally entangled singlet |Psi^->).
fn build_reduced_rho_ab(
    basis: &GaussBasis,
    dst_vert: usize,
    phi_up: &[C64],
    phi_dn: &[C64],
    r_ent: f64,
) -> Vec<C64> {
    let norm2 = 1.0 + r_ent * r_ent;
    let c_ud = 1.0 / norm2.sqrt();
    let c_du = -r_ent / norm2.sqrt();

    // Compute exact partial-trace moments on a single arm over all gauge links:
    // eta_s = sum_{l} |<dst, l | phi_s>|^2
    // coh_ud = sum_{l} <dst, l | phi_up> * conj(<dst, l | phi_dn>)   (rho_arm[up, dn] at receiver)
    // loss_s = sum_{v != dst, l} |<v, l | phi_s>|^2 = 1 - eta_s
    let mut eta_up = 0.0_f64;
    let mut eta_dn = 0.0_f64;
    let mut coh_ud = C64::ZERO;
    let mut loss_up = 0.0_f64;
    let mut loss_dn = 0.0_f64;

    for (idx, &(v, _lc)) in basis.states.iter().enumerate() {
        let a_u = phi_up[idx];
        let a_d = phi_dn[idx];
        if v == dst_vert {
            eta_up += a_u.norm_sq();
            eta_dn += a_d.norm_sq();
            coh_ud = coh_ud.add(a_u.mul(a_d.conj()));
        } else {
            loss_up += a_u.norm_sq();
            loss_dn += a_d.norm_sq();
        }
    }

    // Local detector basis: 0 = |empty>, 1 = |up>, 2 = |dn>
    // Composite basis idx = 3 * a + b in 0..9
    let mut rho = vec![C64::ZERO; 81];

    // Weight of (|up_A, dn_B>) term = c_ud^2, (|dn_A, up_B>) term = c_du^2, cross = c_ud * c_du
    let w_ud = c_ud * c_ud;
    let w_du = c_du * c_du;
    let w_cross = c_ud * c_du;

    // 1. Both arrive:
    //   |1, 2><1, 2| : w_ud * eta_up_A * eta_dn_B
    //   |2, 1><2, 1| : w_du * eta_dn_A * eta_up_B
    //   |1, 2><2, 1| : w_cross * coh_ud_A * conj(coh_ud_B)
    //   |2, 1><1, 2| : conj of above
    let idx_12 = 3 * 1 + 2;
    let idx_21 = 3 * 2 + 1;
    rho[idx_12 * 9 + idx_12] = C64::new(w_ud * eta_up * eta_dn, 0.0);
    rho[idx_21 * 9 + idx_21] = C64::new(w_du * eta_dn * eta_up, 0.0);
    let off_12_21 = coh_ud.mul(coh_ud.conj()).scale(w_cross);
    rho[idx_12 * 9 + idx_21] = off_12_21;
    rho[idx_21 * 9 + idx_12] = off_12_21.conj();

    // 2. Alice arrives, Bob absent (|1, 0><1, 0| and |2, 0><2, 0|):
    //    No cross term between |up_A> and |dn_A> because Bob's spin states |dn_B> and |up_B> are orthogonal!
    let idx_10 = 3 * 1;
    let idx_20 = 3 * 2;
    rho[idx_10 * 9 + idx_10] = C64::new(w_ud * eta_up * loss_dn, 0.0);
    rho[idx_20 * 9 + idx_20] = C64::new(w_du * eta_dn * loss_up, 0.0);

    // 3. Alice absent, Bob arrives (|0, 1><0, 1| and |0, 2><0, 2|):
    let idx_01 = 1;
    let idx_02 = 2;
    rho[idx_02 * 9 + idx_02] = C64::new(w_ud * loss_up * eta_dn, 0.0);
    rho[idx_01 * 9 + idx_01] = C64::new(w_du * loss_dn * eta_up, 0.0);

    // 4. Neither arrives (|0, 0><0, 0|):
    rho[0] = C64::new(w_ud * loss_up * loss_dn + w_du * loss_dn * loss_up, 0.0);

    rho
}

fn obs_angle_3x3(theta: f64) -> Vec<C64> {
    // 3x3 unconditioned Bell observable on {|empty>, |up>, |dn>}:
    // |empty> assigned +1 (ZERO post-selection!), {|up>, |dn>} gets cos(theta) sigma_z + sin(theta) sigma_x
    let mut m = vec![C64::ZERO; 9];
    m[0] = C64::ONE;
    m[4] = C64::new(theta.cos(), 0.0);
    m[5] = C64::new(theta.sin(), 0.0);
    m[7] = C64::new(theta.sin(), 0.0);
    m[8] = C64::new(-theta.cos(), 0.0);
    m
}

fn kron_3x3(a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; 81];
    for ia in 0..3 {
        for ja in 0..3 {
            for ib in 0..3 {
                for jb in 0..3 {
                    let r = 3 * ia + ib;
                    let c = 3 * ja + jb;
                    out[r * 9 + c] = a[ia * 3 + ja].mul(b[ib * 3 + jb]);
                }
            }
        }
    }
    out
}

fn expect_9x9(op: &[C64], rho: &[C64]) -> f64 {
    let mut acc = C64::ZERO;
    for i in 0..9 {
        for j in 0..9 {
            acc = acc.add(op[i * 9 + j].mul(rho[j * 9 + i]));
        }
    }
    acc.re
}

fn eberhard_proj_alice(x: f64) -> Vec<C64> {
    // |a(x)> = (x |up> + |dn>) / sqrt(1 + x^2) projected on {|empty>, |up>, |dn>} (|empty> -> 0)
    let inv = 1.0 / (1.0 + x * x);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(x * x * inv, 0.0);
    m[5] = C64::new(x * inv, 0.0);
    m[7] = C64::new(x * inv, 0.0);
    m[8] = C64::new(inv, 0.0);
    m
}

fn eberhard_proj_bob(y: f64) -> Vec<C64> {
    // |b(y)> = (|up> + y |dn>) / sqrt(1 + y^2) projected on {|empty>, |up>, |dn>} (|empty> -> 0)
    let inv = 1.0 / (1.0 + y * y);
    let mut m = vec![C64::ZERO; 9];
    m[4] = C64::new(inv, 0.0);
    m[5] = C64::new(y * inv, 0.0);
    m[7] = C64::new(y * inv, 0.0);
    m[8] = C64::new(y * y * inv, 0.0);
    m
}

struct ChannelSweepRow {
    g_sq: f64,
    eta_single_arm: f64,
    eta_joint_pair: f64,
    transverse_leak_prob: f64,
    visibility_dyn: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    rho_min_eig: f64,
    no_signaling_err: f64,
    jacobi_resid: f64,
    eig_unitarity_err: f64,
}

fn compute_min_e2_per_vertex(lat: &Lattice2D, basis: &GaussBasis) -> Vec<usize> {
    let n_edges = lat.edges.len();
    let mut mins = vec![usize::MAX; lat.n_verts];
    for &(x, lc) in &basis.states {
        let links = decode_links(lc, n_edges);
        let e2 = links.iter().filter(|&&l| l != 0).count();
        if e2 < mins[x] {
            mins[x] = e2;
        }
    }
    mins
}

struct L4CheckRow {
    g_sq: f64,
    eta_single_arm: f64,
    transverse_leak_prob: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
}

struct SourceOnlyControlRow {
    g_sq: f64,
    prob_src: f64,
    eta_dst: f64,
    transverse_leak_prob: f64,
    s_uncond_chsh: f64,
    j_eberhard_r025: f64,
}

struct Part2Result {
    arm_verts: usize,
    arm_edges: usize,
    arm_plaquettes: usize,
    arm_gauss_dim: usize,
    anchored_q_bg: Vec<usize>,
    anchored_min_e2_per_vertex: Vec<usize>,
    t_arrival_ballistic: f64,
    beta_magnetic: f64,
    chiral_phase_rad: f64,
    nonsinglet_min_probe_norm: f64,
    nonsinglet_cov_gauss_comm_err: f64,
    nonsinglet_bare_gauss_violation: f64,
    garg_mermin_threshold: f64,
    eberhard_threshold: f64,
    bare_u_control_eta: f64,
    bare_u_control_s_uncond: f64,
    bare_u_control_j_eberhard_r025: f64,
    sweep: Vec<ChannelSweepRow>,
    source_only_q_bg: Vec<usize>,
    source_only_gauss_dim: usize,
    source_only_min_e2_per_vertex: Vec<usize>,
    source_only_sweep: Vec<SourceOnlyControlRow>,
    l4_arm_gauss_dim: usize,
    l4_t_arrival: f64,
    l4_min_e2_per_vertex: Vec<usize>,
    l4_sweep: Vec<L4CheckRow>,
}

fn eval_chsh_and_eberhard_full(
    basis: &GaussBasis,
    dst_vert: usize,
    spine_count: usize,
    phi_up: &[C64],
    phi_dn: &[C64],
) -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
    let rho_singlet = build_reduced_rho_ab(basis, dst_vert, phi_up, phi_dn, 1.0);
    let mut trace_re = 0.0_f64;
    for i in 0..9 {
        trace_re += rho_singlet[i * 9 + i].re;
    }
    let rho_trace_err = (trace_re - 1.0).abs();
    let rho_eig = hermitian_eigh(&rho_singlet, 9);
    let rho_herm_err = rho_eig.herm_err;
    let rho_min_eig = rho_eig.evals[0];

    let a0 = obs_angle_3x3(0.0);
    let a1 = obs_angle_3x3(PI / 2.0);
    let b0 = obs_angle_3x3(5.0 * PI / 4.0);
    let b1 = obs_angle_3x3(3.0 * PI / 4.0);
    let id3 = eye_c(3);

    let e00 = expect_9x9(&kron_3x3(&a0, &b0), &rho_singlet);
    let e01 = expect_9x9(&kron_3x3(&a0, &b1), &rho_singlet);
    let e10 = expect_9x9(&kron_3x3(&a1, &b0), &rho_singlet);
    let e11 = expect_9x9(&kron_3x3(&a1, &b1), &rho_singlet);
    let s_uncond = e00 + e01 + e10 - e11;

    let make_povm = |b: &[C64]| -> (Vec<C64>, Vec<C64>) {
        let mut p_plus = vec![C64::ZERO; 9];
        let mut p_minus = vec![C64::ZERO; 9];
        for i in 0..9 {
            p_plus[i] = id3[i].add(b[i]).scale(0.5);
            p_minus[i] = id3[i].sub(b[i]).scale(0.5);
        }
        (p_plus, p_minus)
    };
    let (bp0, bm0) = make_povm(&b0);
    let (bp1, bm1) = make_povm(&b1);
    let mut ns_err = 0.0_f64;
    for a_op in [&a0, &a1] {
        let marg_b0 = expect_9x9(&kron_3x3(a_op, &bp0), &rho_singlet)
            + expect_9x9(&kron_3x3(a_op, &bm0), &rho_singlet);
        let marg_b1 = expect_9x9(&kron_3x3(a_op, &bp1), &rho_singlet)
            + expect_9x9(&kron_3x3(a_op, &bm1), &rho_singlet);
        let marg_direct = expect_9x9(&kron_3x3(a_op, &id3), &rho_singlet);
        ns_err = ns_err
            .max((marg_b0 - marg_b1).abs())
            .max((marg_b0 - marg_direct).abs());
    }

    let mut eta_up = 0.0_f64;
    let mut eta_dn = 0.0_f64;
    let mut coh = C64::ZERO;
    let mut trans_leak = 0.0_f64;
    for (idx, &(v, _)) in basis.states.iter().enumerate() {
        let au = phi_up[idx];
        let ad = phi_dn[idx];
        if v == dst_vert {
            eta_up += au.norm_sq();
            eta_dn += ad.norm_sq();
            coh = coh.add(au.mul(ad.conj()));
        } else if v >= spine_count {
            trans_leak += 0.5 * (au.norm_sq() + ad.norm_sq());
        }
    }
    let eta_single = 0.5 * (eta_up + eta_dn);
    let vis_dyn = if eta_up * eta_dn > 1e-15 {
        coh.norm_sq() / (eta_up * eta_dn)
    } else {
        0.0
    };

    let eval_j = |r_val: f64| -> f64 {
        let rho_r = build_reduced_rho_ab(basis, dst_vert, phi_up, phi_dn, r_val);
        let u = r_val.sqrt();
        let ma1 = eberhard_proj_alice(0.0);
        let ma2 = eberhard_proj_alice(u);
        let mb1 = eberhard_proj_bob(0.0);
        let mb2 = eberhard_proj_bob(u);
        let p11 = expect_9x9(&kron_3x3(&ma1, &mb1), &rho_r);
        let p12 = expect_9x9(&kron_3x3(&ma1, &mb2), &rho_r);
        let p21 = expect_9x9(&kron_3x3(&ma2, &mb1), &rho_r);
        let p22 = expect_9x9(&kron_3x3(&ma2, &mb2), &rho_r);
        let pa1 = expect_9x9(&kron_3x3(&ma1, &id3), &rho_r);
        let pb1 = expect_9x9(&kron_3x3(&id3, &mb1), &rho_r);
        p11 + p12 + p21 - p22 - pa1 - pb1
    };

    (
        eta_single,
        eta_up * eta_dn,
        trans_leak,
        vis_dyn,
        s_uncond,
        eval_j(0.25),
        eval_j(0.05),
        rho_trace_err,
        rho_herm_err,
        rho_min_eig,
        ns_err,
    )
}

fn run_part2(smoke: bool) -> Part2Result {
    let lat = make_7v_2plaq_arm();
    let basis = build_gauss_basis(&lat);
    let dim = basis.states.len();
    let init_lc = encode_links(&lat.init_links);
    let init_idx = basis.index_map[lat.src_vert * basis.n_link_configs + init_lc]
        .expect("initial state must lie in Gauss sector");
    let mut psi0 = vec![C64::ZERO; dim];
    psi0[init_idx] = C64::ONE;

    let j_hop = 1.0_f64;
    let beta = 0.4_f64;
    let chiral_phase = 0.35_f64;
    let t_ballistic = PI / 2.0_f64.sqrt(); // exact 1D P_3 arrival time pi/sqrt(2)

    let (min_probe, cov_comm_err, bare_comm_viol) =
        audit_nonsinglet_microscopic_gauss(&lat, j_hop, 8.0, beta, chiral_phase);

    let g_sq_values: &[f64] = if smoke {
        &[0.0, 8.0, 50.0]
    } else {
        &[0.0, 2.0, 8.0, 20.0, 50.0]
    };

    let mut sweep = Vec::new();
    for &g_sq in g_sq_values {
        let h_up = build_lattice_hamiltonian(&lat, &basis, j_hop, g_sq, beta, chiral_phase);
        let h_dn = build_lattice_hamiltonian(&lat, &basis, j_hop, g_sq, beta, -chiral_phase);
        let eig_up = hermitian_eigh(&h_up, dim);
        let eig_dn = hermitian_eigh(&h_dn, dim);
        let phi_up = evolve_exact(&eig_up, &psi0, t_ballistic);
        let phi_dn = evolve_exact(&eig_dn, &psi0, t_ballistic);

        let (
            eta_single,
            eta_joint,
            trans_leak,
            vis_dyn,
            s_uncond,
            j_r025,
            j_r005,
            rho_trace_err,
            rho_herm_err,
            rho_min_eig,
            ns_err,
        ) = eval_chsh_and_eberhard_full(&basis, lat.dst_vert, 3, &phi_up, &phi_dn);

        sweep.push(ChannelSweepRow {
            g_sq,
            eta_single_arm: eta_single,
            eta_joint_pair: eta_joint,
            transverse_leak_prob: trans_leak,
            visibility_dyn: vis_dyn,
            s_uncond_chsh: s_uncond,
            j_eberhard_r025: j_r025,
            j_eberhard_r005: j_r005,
            rho_trace_err,
            rho_herm_err,
            rho_min_eig,
            no_signaling_err: ns_err,
            jacobi_resid: eig_up.max_resid.max(eig_dn.max_resid),
            eig_unitarity_err: eig_up.unitarity_err.max(eig_dn.unitarity_err),
        });
    }

    let anchored_min_e2 = compute_min_e2_per_vertex(&lat, &basis);

    // Source-only receiver-free negative control on identical 7-vertex 2-plaquette lattice
    let lat_src = make_7v_2plaq_source_only_control();
    let basis_src = build_gauss_basis(&lat_src);
    let dim_src = basis_src.states.len();
    let src_min_e2 = compute_min_e2_per_vertex(&lat_src, &basis_src);
    let init_lc_src = encode_links(&lat_src.init_links);
    let init_idx_src = basis_src.index_map[lat_src.src_vert * basis_src.n_link_configs + init_lc_src]
        .expect("source-only initial vacuum state must lie in Gauss sector");
    let mut psi0_src = vec![C64::ZERO; dim_src];
    psi0_src[init_idx_src] = C64::ONE;

    let src_g_vals: &[f64] = if smoke {
        &[0.0, 50.0]
    } else {
        &[0.0, 8.0, 20.0, 50.0]
    };
    let mut source_only_sweep = Vec::new();
    for &g_sq in src_g_vals {
        let h_up = build_lattice_hamiltonian(&lat_src, &basis_src, j_hop, g_sq, beta, chiral_phase);
        let h_dn = build_lattice_hamiltonian(&lat_src, &basis_src, j_hop, g_sq, beta, -chiral_phase);
        let eig_up = hermitian_eigh(&h_up, dim_src);
        let eig_dn = hermitian_eigh(&h_dn, dim_src);
        let phi_up = evolve_exact(&eig_up, &psi0_src, t_ballistic);
        let phi_dn = evolve_exact(&eig_dn, &psi0_src, t_ballistic);
        let mut prob_src = 0.0_f64;
        for (idx, &(v, _)) in basis_src.states.iter().enumerate() {
            if v == lat_src.src_vert {
                prob_src += 0.5 * (phi_up[idx].norm_sq() + phi_dn[idx].norm_sq());
            }
        }
        let (eta_dst, _, trans_leak, _, s_uncond, j_r025, _, _, _, _, _) =
            eval_chsh_and_eberhard_full(&basis_src, lat_src.dst_vert, 3, &phi_up, &phi_dn);
        source_only_sweep.push(SourceOnlyControlRow {
            g_sq,
            prob_src,
            eta_dst,
            transverse_leak_prob: trans_leak,
            s_uncond_chsh: s_uncond,
            j_eberhard_r025: j_r025,
        });
    }

    // Secondary cross-check on L = 4 anchored 8-vertex, 9-edge, 2-plaquette lattice (dim = 72)
    let lat4 = make_8v_2plaq_l4_arm();
    let basis4 = build_gauss_basis(&lat4);
    let dim4 = basis4.states.len();
    let l4_min_e2 = compute_min_e2_per_vertex(&lat4, &basis4);
    let init_lc4 = encode_links(&lat4.init_links);
    let init_idx4 = basis4.index_map[lat4.src_vert * basis4.n_link_configs + init_lc4]
        .expect("L4 initial state must lie in Gauss sector");
    let mut psi0_4 = vec![C64::ZERO; dim4];
    psi0_4[init_idx4] = C64::ONE;
    let phi_gold = 0.5 * (1.0 + 5.0_f64.sqrt());
    let t_l4 = (PI / 2.0) * phi_gold; // first ballistic peak of 1D P_4 chain (~2.5416)

    let l4_g_vals: &[f64] = if smoke {
        &[0.0, 50.0]
    } else {
        &[0.0, 8.0, 20.0, 50.0]
    };
    let mut l4_sweep = Vec::new();
    for &g_sq in l4_g_vals {
        let h_up = build_lattice_hamiltonian(&lat4, &basis4, j_hop, g_sq, 0.25, 0.25);
        let h_dn = build_lattice_hamiltonian(&lat4, &basis4, j_hop, g_sq, 0.25, -0.25);
        let eig_up = hermitian_eigh(&h_up, dim4);
        let eig_dn = hermitian_eigh(&h_dn, dim4);
        let phi_up = evolve_exact(&eig_up, &psi0_4, t_l4);
        let phi_dn = evolve_exact(&eig_dn, &psi0_4, t_l4);
        let (eta_single, _, trans_leak, _, s_uncond, j_r025, _, _, _, _, _) =
            eval_chsh_and_eberhard_full(&basis4, lat4.dst_vert, 4, &phi_up, &phi_dn);
        l4_sweep.push(L4CheckRow {
            g_sq,
            eta_single_arm: eta_single,
            transverse_leak_prob: trans_leak,
            s_uncond_chsh: s_uncond,
            j_eberhard_r025: j_r025,
        });
    }

    let bare_eta = 1.0 / 16.0;
    let bare_s = 2.0 * 2.0_f64.sqrt() * bare_eta * bare_eta + 2.0 * (1.0 - bare_eta) * (1.0 - bare_eta);
    let r_b = 0.25_f64;
    let bare_j = (r_b * r_b * bare_eta / ((1.0 + r_b * r_b) * (1.0 + r_b)))
        * (bare_eta * (3.0 + r_b) - 2.0 * (1.0 + r_b));

    Part2Result {
        arm_verts: lat.n_verts,
        arm_edges: lat.edges.len(),
        arm_plaquettes: lat.plaquettes.len(),
        arm_gauss_dim: dim,
        anchored_q_bg: lat.q_bg,
        anchored_min_e2_per_vertex: anchored_min_e2,
        t_arrival_ballistic: t_ballistic,
        beta_magnetic: beta,
        chiral_phase_rad: chiral_phase,
        nonsinglet_min_probe_norm: min_probe,
        nonsinglet_cov_gauss_comm_err: cov_comm_err,
        nonsinglet_bare_gauss_violation: bare_comm_viol,
        garg_mermin_threshold: 2.0 * (2.0_f64.sqrt() - 1.0),
        eberhard_threshold: 2.0 / 3.0,
        bare_u_control_eta: bare_eta,
        bare_u_control_s_uncond: bare_s,
        bare_u_control_j_eberhard_r025: bare_j,
        sweep,
        source_only_q_bg: lat_src.q_bg,
        source_only_gauss_dim: dim_src,
        source_only_min_e2_per_vertex: src_min_e2,
        source_only_sweep,
        l4_arm_gauss_dim: dim4,
        l4_t_arrival: t_l4,
        l4_min_e2_per_vertex: l4_min_e2,
        l4_sweep,
    }
}

// =================================================================================================
// PART 3: NON-ABELIAN Q_8 < SU(2) & DELTA(27) < SU(3) PLAQUETTE LINK UPGRADE VERIFICATION
// =================================================================================================

fn q8_mat(g: usize) -> Vec<C64> {
    let z = C64::ZERO;
    let one = C64::ONE;
    let neg1 = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let negi = C64::new(0.0, -1.0);
    match g % 8 {
        0 => vec![one, z, z, one],
        1 => vec![neg1, z, z, neg1],
        2 => vec![i, z, z, negi],
        3 => vec![negi, z, z, i],
        4 => vec![z, one, neg1, z],
        5 => vec![z, neg1, one, z],
        6 => vec![z, i, i, z],
        _ => vec![z, negi, negi, z],
    }
}

fn delta27_mat(g: usize) -> Vec<C64> {
    // g = 9*a + 3*b + c -> omega^c * X^a * Z^b
    let a = (g / 9) % 3;
    let b = (g / 3) % 3;
    let c = g % 3;
    let mut m = vec![C64::ZERO; 9];
    for i in 0..3 {
        let j = (i + a) % 3;
        let phase_exp = (c + b * j) % 3;
        m[i * 3 + j] = C64::exp_i(2.0 * PI * (phase_exp as f64) / 3.0);
    }
    m
}

struct JunctionRow {
    g_sq: f64,
    delta_e_su2: f64,
    a_side_sq_su2: f64,
    schur_bound_su2: f64,
    delta_e_su3: f64,
    a_side_sq_su3: f64,
    schur_bound_su3: f64,
    rabi_side_peak_su2: f64,
    rabi_side_peak_su3: f64,
}

struct Part3Result {
    q8_group_order: usize,
    q8_comm_ij_frob_sq: f64,
    q8_nonsinglet_min_probe_norm: f64,
    q8_max_cov_intertwine_err: f64,
    q8_max_plaq_trace_inv_err: f64,
    delta27_group_order: usize,
    delta27_comm_xz_frob_sq: f64,
    delta27_xz_minus_omega_zx_err: f64,
    delta27_nonsinglet_min_probe_norm: f64,
    delta27_max_cov_intertwine_err: f64,
    delta27_max_plaq_trace_inv_err: f64,
    c2_su2_fund: f64,
    c2_su3_fund: f64,
    unconfined_side_eig_weight: f64,
    junction_sweep: Vec<JunctionRow>,
}

fn build_block_cov_beat(theta: f64, u_link: &[C64], n: usize) -> Vec<C64> {
    let m = 2 * n;
    let mut out = vec![C64::ZERO; m * m];
    let c = C64::new(theta.cos(), 0.0);
    let neg_is = C64::new(0.0, -theta.sin());
    let u_dag = mat_dag_c(u_link, n);
    for i in 0..n {
        out[i * m + i] = c;
        out[(n + i) * m + (n + i)] = c;
        for j in 0..n {
            out[i * m + (n + j)] = neg_is.mul(u_link[i * n + j]);
            out[(n + i) * m + j] = neg_is.mul(u_dag[i * n + j]);
        }
    }
    out
}

fn build_block_gauge(gu: &[C64], gv: &[C64], n: usize) -> Vec<C64> {
    let m = 2 * n;
    let mut out = vec![C64::ZERO; m * m];
    for i in 0..n {
        for j in 0..n {
            out[i * m + j] = gu[i * n + j];
            out[(n + i) * m + (n + j)] = gv[i * n + j];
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

fn solve_branching_junction(j_hop: f64, delta_e: f64) -> (f64, f64) {
    // 3x3 symmetric branching junction H = [[0, J, J], [J, dE, 0], [J, 0, dE]]
    let h = vec![
        C64::new(0.0, 0.0),
        C64::new(j_hop, 0.0),
        C64::new(j_hop, 0.0),
        C64::new(j_hop, 0.0),
        C64::new(delta_e, 0.0),
        C64::new(0.0, 0.0),
        C64::new(j_hop, 0.0),
        C64::new(0.0, 0.0),
        C64::new(delta_e, 0.0),
    ];
    let eig = hermitian_eigh(&h, 3);
    // Ground state is col 0
    let a_side_sq = eig.evecs[1 * 3 + 0].norm_sq();
    // Peak real-time Rabi side leakage from |main> = (1, 0, 0) at t_peak = pi / sqrt(dE^2 + 8 J^2)
    let omega = (delta_e * delta_e + 8.0 * j_hop * j_hop).sqrt();
    let psi0 = vec![C64::ONE, C64::ZERO, C64::ZERO];
    let psi_peak = evolve_exact(&eig, &psi0, PI / omega);
    let rabi_side_peak = psi_peak[1].norm_sq();
    (a_side_sq, rabi_side_peak)
}

fn run_part3() -> Part3Result {
    let theta = 0.65_f64;

    // 1. Q_8 < SU(2) verification
    let q_i = q8_mat(2);
    let q_j = q8_mat(4);
    let ij = mat_mul_c(&q_i, &q_j, 2);
    let ji = mat_mul_c(&q_j, &q_i, 2);
    let comm_ij: Vec<C64> = ij.iter().zip(ji.iter()).map(|(a, b)| a.sub(*b)).collect();
    let q8_comm_ij_frob_sq = mat_frob_sq_c(&comm_ij);

    let u1_q8 = q8_mat(2);
    let u2_q8 = q8_mat(4);
    let u3_q8 = q8_mat(6);
    let orig_tr_q8 = trace_c(&mat_mul_c(&mat_mul_c(&u1_q8, &u2_q8, 2), &u3_q8, 2), 2);
    let mut q8_max_intertwine = 0.0_f64;
    let mut q8_max_plaq = 0.0_f64;
    let mut q8_min_probe = f64::INFINITY;
    let id4 = eye_c(4);

    for gu_idx in 0..8 {
        let gu = q8_mat(gu_idx);
        for gv_idx in 0..8 {
            let gv = q8_mat(gv_idx);
            let gv_dag = mat_dag_c(&gv, 2);
            let u_tr = mat_mul_c(&mat_mul_c(&gu, &u1_q8, 2), &gv_dag, 2);
            let beat_orig = build_block_cov_beat(theta, &u1_q8, 2);
            let beat_tr = build_block_cov_beat(theta, &u_tr, 2);
            let g_blk = build_block_gauge(&gu, &gv, 2);
            let lhs = mat_mul_c(&g_blk, &beat_orig, 4);
            let rhs = mat_mul_c(&beat_tr, &g_blk, 4);
            let err = mat_max_diff_c(&lhs, &rhs);
            if err > q8_max_intertwine {
                q8_max_intertwine = err;
            }
            if gu_idx != 0 {
                // Non-singlet color probe |v> = (1, 0, 0, 0) under non-identity G
                let diff_norm: f64 = (0..4)
                    .map(|r| g_blk[r * 4].sub(id4[r * 4]).norm_sq())
                    .sum::<f64>()
                    .sqrt();
                if diff_norm < q8_min_probe {
                    q8_min_probe = diff_norm;
                }
            }
            for gk_idx in 0..8 {
                let gk = q8_mat(gk_idx);
                let gk_dag = mat_dag_c(&gk, 2);
                let gu_dag = mat_dag_c(&gu, 2);
                let w1 = mat_mul_c(&mat_mul_c(&gu, &u1_q8, 2), &gv_dag, 2);
                let w2 = mat_mul_c(&mat_mul_c(&gv, &u2_q8, 2), &gk_dag, 2);
                let w3 = mat_mul_c(&mat_mul_c(&gk, &u3_q8, 2), &gu_dag, 2);
                let tr = trace_c(&mat_mul_c(&mat_mul_c(&w1, &w2, 2), &w3, 2), 2);
                let derr = tr.sub(orig_tr_q8).abs();
                if derr > q8_max_plaq {
                    q8_max_plaq = derr;
                }
            }
        }
    }

    // 2. Delta(27) < SU(3) verification
    let d_x = delta27_mat(9);
    let d_z = delta27_mat(3);
    let xz = mat_mul_c(&d_x, &d_z, 3);
    let zx = mat_mul_c(&d_z, &d_x, 3);
    let omega_c = C64::exp_i(2.0 * PI / 3.0);
    let comm_xz: Vec<C64> = xz.iter().zip(zx.iter()).map(|(a, b)| a.sub(*b)).collect();
    let d27_comm_xz_frob_sq = mat_frob_sq_c(&comm_xz);
    let d27_xz_rel_err = xz
        .iter()
        .zip(zx.iter())
        .map(|(a, b)| a.sub(b.mul(omega_c)).abs())
        .fold(0.0_f64, f64::max);

    let u1_d27 = delta27_mat(9);
    let u2_d27 = delta27_mat(3);
    let u3_d27 = delta27_mat(14);
    let orig_tr_d27 = trace_c(&mat_mul_c(&mat_mul_c(&u1_d27, &u2_d27, 3), &u3_d27, 3), 3);
    let mut d27_max_intertwine = 0.0_f64;
    let mut d27_max_plaq = 0.0_f64;
    let mut d27_min_probe = f64::INFINITY;
    let id6 = eye_c(6);

    for gu_idx in 0..27 {
        let gu = delta27_mat(gu_idx);
        for gv_idx in 0..27 {
            let gv = delta27_mat(gv_idx);
            let gv_dag = mat_dag_c(&gv, 3);
            let u_tr = mat_mul_c(&mat_mul_c(&gu, &u1_d27, 3), &gv_dag, 3);
            let beat_orig = build_block_cov_beat(theta, &u1_d27, 3);
            let beat_tr = build_block_cov_beat(theta, &u_tr, 3);
            let g_blk = build_block_gauge(&gu, &gv, 3);
            let lhs = mat_mul_c(&g_blk, &beat_orig, 6);
            let rhs = mat_mul_c(&beat_tr, &g_blk, 6);
            let err = mat_max_diff_c(&lhs, &rhs);
            if err > d27_max_intertwine {
                d27_max_intertwine = err;
            }
            if gu_idx != 0 {
                // Non-singlet color triplet probe |v> = (1, 2, 0, 0, 0, 0) / sqrt(5):
                // not an eigenstate of any nontrivial element of Delta(27) -> ||(G - I)|v>|| >= sqrt(3/5) > 0.77
                let inv_s5 = 1.0 / 5.0_f64.sqrt();
                let probe_w = [1.0 * inv_s5, 2.0 * inv_s5, 0.0];
                let mut diff_sq = 0.0_f64;
                for r in 0..6 {
                    let mut gv_r = C64::ZERO;
                    for c in 0..3 {
                        gv_r = gv_r.add(g_blk[r * 6 + c].sub(id6[r * 6 + c]).scale(probe_w[c]));
                    }
                    diff_sq += gv_r.norm_sq();
                }
                let diff_norm = diff_sq.sqrt();
                if diff_norm < d27_min_probe {
                    d27_min_probe = diff_norm;
                }
            }
        }
        // Plaquette trace invariance check over all 27 triples sampled deterministically across all 27 gu
        let gv = delta27_mat((gu_idx * 7 + 3) % 27);
        let gk = delta27_mat((gu_idx * 11 + 9) % 27);
        let gu_dag = mat_dag_c(&gu, 3);
        let gv_dag = mat_dag_c(&gv, 3);
        let gk_dag = mat_dag_c(&gk, 3);
        let w1 = mat_mul_c(&mat_mul_c(&gu, &u1_d27, 3), &gv_dag, 3);
        let w2 = mat_mul_c(&mat_mul_c(&gv, &u2_d27, 3), &gk_dag, 3);
        let w3 = mat_mul_c(&mat_mul_c(&gk, &u3_d27, 3), &gu_dag, 3);
        let tr = trace_c(&mat_mul_c(&mat_mul_c(&w1, &w2, 3), &w3, 3), 3);
        let derr = tr.sub(orig_tr_d27).abs();
        if derr > d27_max_plaq {
            d27_max_plaq = derr;
        }
    }

    // 3. Branching junction sweep for SU(2) (C_2 = 3/4) and SU(3) (C_2 = 4/3)
    let c2_su2 = 0.75_f64;
    let c2_su3 = 4.0_f64 / 3.0_f64;
    let j_hop = 1.0_f64;
    let (unconfined_side_eig_weight, _) = solve_branching_junction(j_hop, 0.0);

    let mut junction_sweep = Vec::new();
    for &g_sq in &[0.0_f64, 2.0, 8.0, 20.0, 50.0] {
        let de_su2 = 0.5 * g_sq * c2_su2;
        let de_su3 = 0.5 * g_sq * c2_su3;
        let (a_su2, rabi_su2) = solve_branching_junction(j_hop, de_su2);
        let (a_su3, rabi_su3) = solve_branching_junction(j_hop, de_su3);
        let b_su2 = (j_hop * j_hop) / (de_su2 * de_su2 + j_hop * j_hop);
        let b_su3 = (j_hop * j_hop) / (de_su3 * de_su3 + j_hop * j_hop);
        junction_sweep.push(JunctionRow {
            g_sq,
            delta_e_su2: de_su2,
            a_side_sq_su2: a_su2,
            schur_bound_su2: b_su2,
            delta_e_su3: de_su3,
            a_side_sq_su3: a_su3,
            schur_bound_su3: b_su3,
            rabi_side_peak_su2: rabi_su2,
            rabi_side_peak_su3: rabi_su3,
        });
    }

    Part3Result {
        q8_group_order: 8,
        q8_comm_ij_frob_sq,
        q8_nonsinglet_min_probe_norm: q8_min_probe,
        q8_max_cov_intertwine_err: q8_max_intertwine,
        q8_max_plaq_trace_inv_err: q8_max_plaq,
        delta27_group_order: 27,
        delta27_comm_xz_frob_sq: d27_comm_xz_frob_sq,
        delta27_xz_minus_omega_zx_err: d27_xz_rel_err,
        delta27_nonsinglet_min_probe_norm: d27_min_probe,
        delta27_max_cov_intertwine_err: d27_max_intertwine,
        delta27_max_plaq_trace_inv_err: d27_max_plaq,
        c2_su2_fund: c2_su2,
        c2_su3_fund: c2_su3,
        unconfined_side_eig_weight,
        junction_sweep,
    }
}

// =================================================================================================
// JSON SERIALIZER & CLI
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        return "0.0".to_string();
    }
    if x == 0.0 {
        return "0.0".to_string();
    }
    let ax = x.abs();
    if ax < 1e-4 || ax >= 1e9 {
        format!("{x:.12e}")
    } else {
        format!("{x:.12}")
    }
}

fn fmt_usize_vec(xs: &[usize]) -> String {
    let inner: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    format!("[{}]", inner.join(", "))
}

fn build_json(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    s.push_str("  \"part1_exact_cyclotomic_link_beat\": {\n");
    s.push_str(&format!("    \"beats_tested\": {},\n", p1.beats_tested));
    s.push_str(&format!(
        "    \"omega_equals_zeta9_cubed\": {},\n",
        p1.omega_equals_zeta9_cubed
    ));
    s.push_str(&format!(
        "    \"exact_norm_preserved_all_beats\": {},\n",
        p1.exact_norm_preserved_all_beats
    ));
    s.push_str(&format!(
        "    \"exact_reversal_zero_drift\": {},\n",
        p1.exact_reversal_zero_drift
    ));
    s.push_str(&format!(
        "    \"max_float_norm_err\": {},\n",
        fmt_f64(p1.max_float_norm_err)
    ));
    s.push_str(&format!(
        "    \"max_float_reversal_err\": {},\n",
        fmt_f64(p1.max_float_reversal_err)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_probe_g1_norm\": {},\n",
        fmt_f64(p1.nonsinglet_probe_g1_norm)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_probe_g2_norm\": {},\n",
        fmt_f64(p1.nonsinglet_probe_g2_norm)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_gauss_comm_exact_zero\": {},\n",
        p1.nonsinglet_gauss_comm_exact_zero
    ));
    s.push_str(&format!(
        "    \"nonsinglet_gauss_comm_float_err\": {},\n",
        fmt_f64(p1.nonsinglet_gauss_comm_float_err)
    ));
    s.push_str(&format!(
        "    \"covariant_hop_prob_t1\": {},\n",
        fmt_f64(p1.covariant_hop_prob_t1)
    ));
    s.push_str(&format!(
        "    \"zero_link_frozen_hop_prob\": {},\n",
        fmt_f64(p1.zero_link_frozen_hop_prob)
    ));
    s.push_str(&format!(
        "    \"delta27_xz_equals_omega_zx_exact\": {},\n",
        p1.delta27_xz_equals_omega_zx_exact
    ));
    s.push_str(&format!(
        "    \"mat12_unitarity_err\": {},\n",
        fmt_f64(p1.mat12_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"mat12_gauss0_comm_err\": {},\n",
        fmt_f64(p1.mat12_gauss0_comm_err)
    ));
    s.push_str(&format!(
        "    \"mat12_gauss1_comm_err\": {},\n",
        fmt_f64(p1.mat12_gauss1_comm_err)
    ));
    s.push_str(&format!(
        "    \"mat12_bare_control_gauss0_violation\": {},\n",
        fmt_f64(p1.mat12_bare_control_gauss0_violation)
    ));
    s.push_str(&format!(
        "    \"mat12_nonsinglet_hop_prob\": {}\n",
        fmt_f64(p1.mat12_nonsinglet_hop_prob)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_dynamical_flux_channeling_bell\": {\n");
    s.push_str(&format!("    \"arm_verts\": {},\n", p2.arm_verts));
    s.push_str(&format!("    \"arm_edges\": {},\n", p2.arm_edges));
    s.push_str(&format!("    \"arm_plaquettes\": {},\n", p2.arm_plaquettes));
    s.push_str(&format!("    \"arm_gauss_dim\": {},\n", p2.arm_gauss_dim));
    s.push_str(&format!(
        "    \"anchored_q_bg\": {},\n",
        fmt_usize_vec(&p2.anchored_q_bg)
    ));
    s.push_str(&format!(
        "    \"anchored_min_e2_per_vertex\": {},\n",
        fmt_usize_vec(&p2.anchored_min_e2_per_vertex)
    ));
    s.push_str(&format!(
        "    \"t_arrival_ballistic\": {},\n",
        fmt_f64(p2.t_arrival_ballistic)
    ));
    s.push_str(&format!(
        "    \"beta_magnetic\": {},\n",
        fmt_f64(p2.beta_magnetic)
    ));
    s.push_str(&format!(
        "    \"chiral_phase_rad\": {},\n",
        fmt_f64(p2.chiral_phase_rad)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_min_probe_norm\": {},\n",
        fmt_f64(p2.nonsinglet_min_probe_norm)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_cov_gauss_comm_err\": {},\n",
        fmt_f64(p2.nonsinglet_cov_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_bare_gauss_violation\": {},\n",
        fmt_f64(p2.nonsinglet_bare_gauss_violation)
    ));
    s.push_str(&format!(
        "    \"garg_mermin_threshold\": {},\n",
        fmt_f64(p2.garg_mermin_threshold)
    ));
    s.push_str(&format!(
        "    \"eberhard_threshold\": {},\n",
        fmt_f64(p2.eberhard_threshold)
    ));
    s.push_str(&format!(
        "    \"bare_u_control_eta\": {},\n",
        fmt_f64(p2.bare_u_control_eta)
    ));
    s.push_str(&format!(
        "    \"bare_u_control_s_uncond\": {},\n",
        fmt_f64(p2.bare_u_control_s_uncond)
    ));
    s.push_str(&format!(
        "    \"bare_u_control_j_eberhard_r025\": {},\n",
        fmt_f64(p2.bare_u_control_j_eberhard_r025)
    ));
    s.push_str("    \"sweep\": [\n");
    for (idx, row) in p2.sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"eta_single_arm\": {}, \"eta_joint_pair\": {}, \"transverse_leak_prob\": {}, \"visibility_dyn\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}, \"j_eberhard_r005\": {}, \"rho_trace_err\": {}, \"rho_herm_err\": {}, \"rho_min_eig\": {}, \"no_signaling_err\": {}, \"jacobi_resid\": {}, \"eig_unitarity_err\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.eta_single_arm),
            fmt_f64(row.eta_joint_pair),
            fmt_f64(row.transverse_leak_prob),
            fmt_f64(row.visibility_dyn),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
            fmt_f64(row.j_eberhard_r005),
            fmt_f64(row.rho_trace_err),
            fmt_f64(row.rho_herm_err),
            fmt_f64(row.rho_min_eig),
            fmt_f64(row.no_signaling_err),
            fmt_f64(row.jacobi_resid),
            fmt_f64(row.eig_unitarity_err),
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"source_only_q_bg\": {},\n",
        fmt_usize_vec(&p2.source_only_q_bg)
    ));
    s.push_str(&format!(
        "    \"source_only_gauss_dim\": {},\n",
        p2.source_only_gauss_dim
    ));
    s.push_str(&format!(
        "    \"source_only_min_e2_per_vertex\": {},\n",
        fmt_usize_vec(&p2.source_only_min_e2_per_vertex)
    ));
    s.push_str("    \"source_only_sweep\": [\n");
    for (idx, row) in p2.source_only_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.source_only_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"prob_src\": {}, \"eta_dst\": {}, \"transverse_leak_prob\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.prob_src),
            fmt_f64(row.eta_dst),
            fmt_f64(row.transverse_leak_prob),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"l4_arm_gauss_dim\": {},\n", p2.l4_arm_gauss_dim));
    s.push_str(&format!("    \"l4_t_arrival\": {},\n", fmt_f64(p2.l4_t_arrival)));
    s.push_str(&format!(
        "    \"l4_min_e2_per_vertex\": {},\n",
        fmt_usize_vec(&p2.l4_min_e2_per_vertex)
    ));
    s.push_str("    \"l4_sweep\": [\n");
    for (idx, row) in p2.l4_sweep.iter().enumerate() {
        let comma = if idx + 1 < p2.l4_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"eta_single_arm\": {}, \"transverse_leak_prob\": {}, \"s_uncond_chsh\": {}, \"j_eberhard_r025\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.eta_single_arm),
            fmt_f64(row.transverse_leak_prob),
            fmt_f64(row.s_uncond_chsh),
            fmt_f64(row.j_eberhard_r025),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_nonabelian_q8_delta27_upgrade\": {\n");
    s.push_str(&format!("    \"q8_group_order\": {},\n", p3.q8_group_order));
    s.push_str(&format!(
        "    \"q8_comm_ij_frob_sq\": {},\n",
        fmt_f64(p3.q8_comm_ij_frob_sq)
    ));
    s.push_str(&format!(
        "    \"q8_nonsinglet_min_probe_norm\": {},\n",
        fmt_f64(p3.q8_nonsinglet_min_probe_norm)
    ));
    s.push_str(&format!(
        "    \"q8_max_cov_intertwine_err\": {},\n",
        fmt_f64(p3.q8_max_cov_intertwine_err)
    ));
    s.push_str(&format!(
        "    \"q8_max_plaq_trace_inv_err\": {},\n",
        fmt_f64(p3.q8_max_plaq_trace_inv_err)
    ));
    s.push_str(&format!(
        "    \"delta27_group_order\": {},\n",
        p3.delta27_group_order
    ));
    s.push_str(&format!(
        "    \"delta27_comm_xz_frob_sq\": {},\n",
        fmt_f64(p3.delta27_comm_xz_frob_sq)
    ));
    s.push_str(&format!(
        "    \"delta27_xz_minus_omega_zx_err\": {},\n",
        fmt_f64(p3.delta27_xz_minus_omega_zx_err)
    ));
    s.push_str(&format!(
        "    \"delta27_nonsinglet_min_probe_norm\": {},\n",
        fmt_f64(p3.delta27_nonsinglet_min_probe_norm)
    ));
    s.push_str(&format!(
        "    \"delta27_max_cov_intertwine_err\": {},\n",
        fmt_f64(p3.delta27_max_cov_intertwine_err)
    ));
    s.push_str(&format!(
        "    \"delta27_max_plaq_trace_inv_err\": {},\n",
        fmt_f64(p3.delta27_max_plaq_trace_inv_err)
    ));
    s.push_str(&format!("    \"c2_su2_fund\": {},\n", fmt_f64(p3.c2_su2_fund)));
    s.push_str(&format!("    \"c2_su3_fund\": {},\n", fmt_f64(p3.c2_su3_fund)));
    s.push_str(&format!(
        "    \"unconfined_side_eig_weight\": {},\n",
        fmt_f64(p3.unconfined_side_eig_weight)
    ));
    s.push_str("    \"junction_sweep\": [\n");
    for (idx, row) in p3.junction_sweep.iter().enumerate() {
        let comma = if idx + 1 < p3.junction_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_sq\": {}, \"delta_e_su2\": {}, \"a_side_sq_su2\": {}, \"schur_bound_su2\": {}, \"delta_e_su3\": {}, \"a_side_sq_su3\": {}, \"schur_bound_su3\": {}, \"rabi_side_peak_su2\": {}, \"rabi_side_peak_su3\": {}}}{comma}\n",
            fmt_f64(row.g_sq),
            fmt_f64(row.delta_e_su2),
            fmt_f64(row.a_side_sq_su2),
            fmt_f64(row.schur_bound_su2),
            fmt_f64(row.delta_e_su3),
            fmt_f64(row.a_side_sq_su3),
            fmt_f64(row.schur_bound_su3),
            fmt_f64(row.rabi_side_peak_su2),
            fmt_f64(row.rabi_side_peak_su3),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/UnifiedLinkBeatAndBellTransport.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/unified-link-bell-qca-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Finite-lattice GF(3), Q_8, and Delta(27) quantum-link beats are strictly separated from 0-link bare U (d_link = 1, Z_2^216 frozen) and from infinite-dimensional continuum L^2(SU(3)) 4D Yang-Mills scaling. Geodesic flux-tube Bell channeling here operates on a uniform-hopping (J = 1), zero-site-potential (V(x) = 0) 2D multi-plaquette lattice using pinned static emitter-receiver Gauss charges (q_bg[src] = +1, q_bg[dst] = +1) anchoring an initial electric string (whereas the source-only receiver-free control traps the excitation at the emitter). Autonomous receiver-free string formation and formal adoption of a link register into the minimal base rule remain explicit open boundaries.\"\n");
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
    let p1 = run_part1(if smoke { 6 } else { 12 });
    let p2 = run_part2(smoke);
    let p3 = run_part3();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(&mode, wall_ms, &p1, &p2, &p3);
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
    fn test_exact_cyclotomic_link_beat_unitarity_and_reversal() {
        let p1 = run_part1(10);
        assert!(p1.omega_equals_zeta9_cubed);
        assert!(p1.exact_norm_preserved_all_beats);
        assert!(p1.exact_reversal_zero_drift);
        assert!(p1.nonsinglet_gauss_comm_exact_zero);
        assert!(p1.nonsinglet_probe_g1_norm > 0.5);
        assert!(p1.nonsinglet_probe_g2_norm > 0.5);
        assert!(p1.covariant_hop_prob_t1 > 0.2);
        assert_eq!(p1.zero_link_frozen_hop_prob, 0.0);
        assert!(p1.delta27_xz_equals_omega_zx_exact);
        assert!(p1.mat12_unitarity_err < 1e-14);
        assert!(p1.mat12_gauss0_comm_err < 1e-14);
        assert!(p1.mat12_gauss1_comm_err < 1e-14);
        assert!(p1.mat12_bare_control_gauss0_violation > 0.5);
    }

    #[test]
    fn test_dynamical_flux_channeling_bell_chsh_and_eberhard() {
        let p2 = run_part2(false);
        assert_eq!(p2.arm_gauss_dim, 63);
        assert_eq!(p2.source_only_gauss_dim, 63);
        assert_eq!(p2.l4_arm_gauss_dim, 72);
        assert_eq!(p2.anchored_min_e2_per_vertex, vec![2, 2, 2, 3, 3, 3, 3]);
        assert_eq!(p2.source_only_min_e2_per_vertex, vec![0, 1, 2, 1, 2, 2, 3]);
        assert_eq!(p2.l4_min_e2_per_vertex, vec![3, 3, 3, 3, 4, 4, 4, 4]);
        assert!(p2.nonsinglet_min_probe_norm > 0.5);
        assert!(p2.nonsinglet_cov_gauss_comm_err < 1e-14);
        assert!(p2.nonsinglet_bare_gauss_violation > 0.5);

        let g0 = &p2.sweep[0];
        let g8 = &p2.sweep[2];
        let g50 = p2.sweep.last().expect("nonempty sweep");
        assert!(g0.eta_single_arm < 2.0 / 3.0);
        assert!(g0.s_uncond_chsh < 2.0);
        assert!(g0.j_eberhard_r025 < 0.0);

        // Eberhard-vs-Garg-Mermin window at g^2 = 8.0: J > 0 while CHSH < 2.0
        assert!(g8.eta_single_arm > 2.0 / 3.0 && g8.eta_single_arm < p2.garg_mermin_threshold);
        assert!(g8.s_uncond_chsh < 2.0);
        assert!(g8.j_eberhard_r025 > 0.0);

        assert!(g50.eta_single_arm > 0.90);
        assert!(g50.s_uncond_chsh > 2.35);
        assert!(g50.j_eberhard_r025 > 0.01);
        assert!(g50.rho_trace_err < 1e-12);
        assert!(g50.rho_herm_err < 1e-14);
        assert!(g50.rho_min_eig > -1e-13);
        assert!(g50.no_signaling_err < 1e-14);
        assert!(g50.eig_unitarity_err < 1e-12);

        let l4_g0 = &p2.l4_sweep[0];
        let l4_g50 = p2.l4_sweep.last().expect("nonempty L4 sweep");
        assert!(l4_g0.s_uncond_chsh < 2.0 && l4_g0.j_eberhard_r025 < 0.0);
        assert!(l4_g50.eta_single_arm > 0.89 && l4_g50.s_uncond_chsh > 2.25 && l4_g50.j_eberhard_r025 > 0.01);

        // Source-only receiver-free negative control: linear tension traps excitation at vertex 0
        for row in &p2.source_only_sweep {
            assert!(row.s_uncond_chsh < 2.0);
            assert!(row.j_eberhard_r025 < 0.0);
        }
        let src_g50 = p2.source_only_sweep.last().expect("nonempty source-only sweep");
        assert!(src_g50.prob_src > 0.90);
        assert!(src_g50.eta_dst < 0.01);
    }

    #[test]
    fn test_bare_u_control_fails_bell_and_eberhard() {
        let p2 = run_part2(true);
        assert!((p2.bare_u_control_eta - 1.0 / 16.0).abs() < 1e-15);
        assert!(p2.bare_u_control_s_uncond < 2.0);
        assert!(p2.bare_u_control_j_eberhard_r025 < 0.0);
    }

    #[test]
    fn test_nonabelian_q8_and_delta27_gauge_covariance() {
        let p3 = run_part3();
        assert!((p3.q8_comm_ij_frob_sq - 8.0).abs() < 1e-12);
        assert!((p3.delta27_comm_xz_frob_sq - 9.0).abs() < 1e-12);
        assert!(p3.delta27_xz_minus_omega_zx_err < 1e-14);
        assert!(p3.q8_nonsinglet_min_probe_norm > 0.5);
        assert!(p3.delta27_nonsinglet_min_probe_norm > 0.5);
        assert!(p3.q8_max_cov_intertwine_err < 1e-14);
        assert!(p3.q8_max_plaq_trace_inv_err < 1e-14);
        assert!(p3.delta27_max_cov_intertwine_err < 1e-14);
        assert!(p3.delta27_max_plaq_trace_inv_err < 1e-14);
    }

    #[test]
    fn test_branching_junction_schur_suppression_su2_vs_su3() {
        let p3 = run_part3();
        assert!((p3.unconfined_side_eig_weight - 0.25).abs() < 1e-12);
        for row in &p3.junction_sweep {
            assert!(row.a_side_sq_su2 <= row.schur_bound_su2 + 1e-12);
            assert!(row.a_side_sq_su3 <= row.schur_bound_su3 + 1e-12);
            if row.g_sq > 0.0 {
                assert!(row.a_side_sq_su3 < row.a_side_sq_su2);
                assert!(row.rabi_side_peak_su3 < row.rabi_side_peak_su2);
            }
        }
    }
}
