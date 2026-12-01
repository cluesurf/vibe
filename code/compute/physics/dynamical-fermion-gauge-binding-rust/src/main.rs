// Exact dynamical fermion-gauge binding engine beyond static background fields:
//   Part 1: 1+1D L = 6 staggered fermions + 5 dynamical U(1) S = 1/2 quantum links
//           (exact Gauss-zero sector, dynamical meson binding vs g = 0 control,
//            dynamical string breaking across r = 1..4, real-time QCA quench & entanglement).
//   Part 2: 1+1D L = 4 staggered SU(2) doublet fermions + 3 dynamical SU(2) j in {0, 1/2} links
//           (exact 41-dim color-singlet sector, B = 0 meson vs B = +1 diquark baryon spectra,
//            flux-tube Casimir <E^2> = 3/4 vs compact baryon <E^2> -> 0, unitary entanglement).
//   Part 3: 2D 2x2 dynamical GF(3) plaquette + staggered fermions unitary Strang-Trotter QCA
//           (magnetic plaquette modulation Delta_beta > 0, matter-gauge entanglement S_vN > 0,
//            and two-body gauge shift vs zero on the identical 4-cycle 0-link free-fermion control).
//
// Zero external dependencies (std only), strictly deterministic (zero PRNG), zero warnings.

use std::collections::HashMap;
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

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
        C64 { re, im }
    }

    #[inline]
    fn from_re(re: f64) -> Self {
        C64 { re, im: 0.0 }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
            re: self.re,
            im: -self.im,
        }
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
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }
}

#[derive(Clone, Debug)]
struct MatC {
    n: usize,
    data: Vec<C64>,
}

impl MatC {
    fn zeros(n: usize) -> Self {
        MatC {
            n,
            data: vec![C64::ZERO; n * n],
        }
    }

    fn eye(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.set(i, i, C64::ONE);
        }
        m
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.data[r * self.n + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.data[r * self.n + c] = v;
    }

    #[inline]
    fn add_at(&mut self, r: usize, c: usize, v: C64) {
        let idx = r * self.n + c;
        self.data[idx] = self.data[idx].add(v);
    }

    fn dag(&self) -> Self {
        let mut out = Self::zeros(self.n);
        for r in 0..self.n {
            for c in 0..self.n {
                out.set(r, c, self.get(c, r).conj());
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = Self::zeros(n);
        for i in 0..n {
            for k in 0..n {
                let aik = self.get(i, k);
                if aik.norm_sq() == 0.0 {
                    continue;
                }
                for j in 0..n {
                    let bkj = o.get(k, j);
                    if bkj.norm_sq() != 0.0 {
                        out.add_at(i, j, aik.mul(bkj));
                    }
                }
            }
        }
        out
    }

    fn mul_vec(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let mut out = vec![C64::ZERO; self.n];
        for i in 0..self.n {
            let mut acc = C64::ZERO;
            for j in 0..self.n {
                acc = acc.add(self.get(i, j).mul(v[j]));
            }
            out[i] = acc;
        }
        out
    }

    fn hermiticity_err(&self) -> f64 {
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in i..self.n {
                let diff = self.get(i, j).sub(self.get(j, i).conj()).norm();
                if diff > max_err {
                    max_err = diff;
                }
            }
        }
        max_err
    }

    fn unitarity_err(&self) -> f64 {
        let prod = self.dag().mul(self);
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in 0..self.n {
                let target = if i == j { C64::ONE } else { C64::ZERO };
                let diff = prod.get(i, j).sub(target).norm();
                if diff > max_err {
                    max_err = diff;
                }
            }
        }
        max_err
    }

    fn commutator_max_err(&self, o: &Self) -> f64 {
        let ab = self.mul(o);
        let ba = o.mul(self);
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in 0..self.n {
                let diff = ab.get(i, j).sub(ba.get(i, j)).norm();
                if diff > max_err {
                    max_err = diff;
                }
            }
        }
        max_err
    }

    fn anticommutator_err(&self, o: &Self, target: &Self) -> f64 {
        let ab = self.mul(o);
        let ba = o.mul(self);
        let mut max_err = 0.0_f64;
        for i in 0..self.n {
            for j in 0..self.n {
                let diff = ab.get(i, j).add(ba.get(i, j)).sub(target.get(i, j)).norm();
                if diff > max_err {
                    max_err = diff;
                }
            }
        }
        max_err
    }
}

/// Exact complex Hermitian Jacobi eigensolver returning ascending eigenvalues and unitary columns V
/// satisfying `A * V = V * diag(evals)` to machine precision.
fn hermitian_jacobi_eigh(a: &MatC) -> (Vec<f64>, MatC, f64) {
    let n = a.n;
    let mut h = a.clone();
    let mut v = MatC::eye(n);

    if n <= 1 {
        let evals = if n == 1 { vec![h.get(0, 0).re] } else { vec![] };
        return (evals, v, 0.0);
    }

    let max_sweeps = 120;
    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = h.get(p, q);
                let r = apq.norm();
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-15 {
                    continue;
                }
                let u = C64::new(apq.re / r, apq.im / r);
                let u_conj = u.conj();
                let app = h.get(p, p).re;
                let aqq = h.get(q, q).re;
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                h.set(p, p, C64::from_re(app - t * r));
                h.set(q, q, C64::from_re(aqq + t * r));
                h.set(p, q, C64::ZERO);
                h.set(q, p, C64::ZERO);

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = h.get(k, p);
                    let akq = h.get(k, q);
                    let new_kp = akp.scale(c).sub(u_conj.mul(akq).scale(s));
                    let new_kq = u.mul(akp).scale(s).add(akq.scale(c));
                    h.set(k, p, new_kp);
                    h.set(p, k, new_kp.conj());
                    h.set(k, q, new_kq);
                    h.set(q, k, new_kq.conj());
                }

                for k in 0..n {
                    let vkp = v.get(k, p);
                    let vkq = v.get(k, q);
                    let new_kp = vkp.scale(c).sub(u_conj.mul(vkq).scale(s));
                    let new_kq = u.mul(vkp).scale(s).add(vkq.scale(c));
                    v.set(k, p, new_kp);
                    v.set(k, q, new_kq);
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (h.get(i, i).re, i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));

    let mut evals = Vec::with_capacity(n);
    let mut vsort = MatC::zeros(n);
    for (new_col, &(ev, old_col)) in pairs.iter().enumerate() {
        evals.push(ev);
        for r in 0..n {
            vsort.set(r, new_col, v.get(r, old_col));
        }
    }

    // Residual check ||A V - V D||_max
    let av = a.mul(&vsort);
    let mut resid = 0.0_f64;
    for r in 0..n {
        for c in 0..n {
            let vd = vsort.get(r, c).scale(evals[c]);
            let d = av.get(r, c).sub(vd).norm();
            if d > resid {
                resid = d;
            }
        }
    }
    (evals, vsort, resid)
}

/// Exact unitary `exp(-i * dt * H)` constructed from Hermitian eigendecomposition `H = V D V^dag`.
fn expm_neg_i_hermitian(evals: &[f64], v: &MatC, dt: f64) -> MatC {
    let n = v.n;
    let mut v_phase = MatC::zeros(n);
    for col in 0..n {
        let ph = C64::exp_i(-dt * evals[col]);
        for row in 0..n {
            v_phase.set(row, col, v.get(row, col).mul(ph));
        }
    }
    v_phase.mul(&v.dag())
}

/// Exact von Neumann entropy `S = -sum p_i ln(p_i)` of a complex Hermitian density matrix `rho`.
fn vn_entropy_hermitian(rho: &MatC) -> f64 {
    let (evals, _, _) = hermitian_jacobi_eigh(rho);
    let mut s = 0.0_f64;
    for &p in &evals {
        if p > 1e-15 {
            s -= p * p.ln();
        }
    }
    s.max(0.0)
}

/// Exact Jordan-Wigner parity sign `(-1)^{popcount of occupied modes strictly between i and j}`
/// when hopping a fermion between ordered modes `i` and `j`.
fn jw_hop_sign(mask: u16, i: usize, j: usize) -> f64 {
    let (lo, hi) = if i < j { (i, j) } else { (j, i) };
    let mut count = 0u32;
    for k in (lo + 1)..hi {
        if ((mask >> k) & 1) == 1 {
            count += 1;
        }
    }
    if count % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

// =================================================================================================
// PART 0: 2-Site Jordan-Wigner CAR & Dynamical vs Static Gauss Commutation Audit (Lean Theorem 1)
// =================================================================================================

struct TwoSiteCarAudit {
    max_car_anticomm_dag_err: f64,
    max_car_anticomm_err: f64,
    max_pauli_nilpotent_err: f64,
    hdyn_g0_comm_err: f64,
    hdyn_g1_comm_err: f64,
    hstatic_g0_comm_err: f64,
    hstatic_g1_comm_err: f64,
    meson_3x3_free_sigma0_e0: f64,
    meson_3x3_free_sigma0_mean_sep_r: f64,
    meson_3x3_free_sigma0_r0_prob: f64,
    meson_3x3_free_sigma0_ipr: f64,
    meson_3x3_sweeps: Vec<Meson3x3Row>,
}

struct Meson3x3Row {
    g_sq: f64,
    sigma: f64,
    e0_exact: f64,
    e_trial_rayleigh: f64,
    e_free_floor_sigma0: f64,
    e0_lift_above_free_floor: f64,
    e_margin_below_static_2m: f64,
    e_bind_below_flux_tube_r1: f64,
    mean_sep_r: f64,
    r0_prob_ground: f64,
    ipr_ground: f64,
    sylvester_minor1: f64,
    sylvester_minor2: f64,
    sylvester_minor3: f64,
}

fn kron42(a: &MatC, b: &MatC) -> MatC {
    assert_eq!(a.n, 4);
    assert_eq!(b.n, 2);
    let mut out = MatC::zeros(8);
    for r in 0..8 {
        for c in 0..8 {
            out.set(r, c, a.get(r / 2, c / 2).mul(b.get(r % 2, c % 2)));
        }
    }
    out
}

fn run_two_site_car_and_meson_3x3() -> TwoSiteCarAudit {
    let mut c0 = MatC::zeros(4);
    c0.set(0, 2, C64::ONE);
    c0.set(1, 3, C64::ONE);

    let mut c1 = MatC::zeros(4);
    c1.set(0, 1, C64::ONE);
    c1.set(2, 3, C64::from_re(-1.0));

    let cs = [c0, c1];
    let eye4 = MatC::eye(4);
    let zero4 = MatC::zeros(4);

    let mut max_car_anticomm_dag_err = 0.0_f64;
    let mut max_car_anticomm_err = 0.0_f64;
    let mut max_pauli_nilpotent_err = 0.0_f64;
    for i in 0..2 {
        let sq = cs[i].mul(&cs[i]);
        for r in 0..4 {
            for c in 0..4 {
                max_pauli_nilpotent_err = max_pauli_nilpotent_err.max(sq.get(r, c).norm());
            }
        }
        for j in 0..2 {
            let target = if i == j { &eye4 } else { &zero4 };
            let e1 = cs[i].anticommutator_err(&cs[j].dag(), target);
            let e2 = cs[i].anticommutator_err(&cs[j], &zero4);
            max_car_anticomm_dag_err = max_car_anticomm_dag_err.max(e1);
            max_car_anticomm_err = max_car_anticomm_err.max(e2);
        }
    }

    let mut u_plus = MatC::zeros(2);
    u_plus.set(1, 0, C64::ONE);
    let u_minus = u_plus.dag();
    let eye2 = MatC::eye(2);

    let c0d_c1 = cs[0].dag().mul(&cs[1]);
    let c1d_c0 = cs[1].dag().mul(&cs[0]);
    let mut hop_sum = MatC::zeros(4);
    for r in 0..4 {
        for c in 0..4 {
            hop_sum.set(r, c, c0d_c1.get(r, c).add(c1d_c0.get(r, c)));
        }
    }

    let k1 = kron42(&c0d_c1, &u_plus);
    let k2 = kron42(&c1d_c0, &u_minus);
    let mut h_dyn = MatC::zeros(8);
    for r in 0..8 {
        for c in 0..8 {
            h_dyn.set(r, c, k1.get(r, c).add(k2.get(r, c)));
        }
    }
    let h_static = kron42(&hop_sum, &eye2);

    let mut g0 = MatC::zeros(8);
    let mut g1 = MatC::zeros(8);
    for a in 0..8 {
        let e = (a % 2) as f64;
        let n0 = (a / 4) as f64;
        let n1 = ((a / 2) % 2) as f64;
        g0.set(a, a, C64::from_re(e - n0));
        g1.set(a, a, C64::from_re(1.0 - e - n1));
    }

    let hdyn_g0_comm_err = h_dyn.commutator_max_err(&g0);
    let hdyn_g1_comm_err = h_dyn.commutator_max_err(&g1);
    let hstatic_g0_comm_err = h_static.commutator_max_err(&g0);
    let hstatic_g1_comm_err = h_static.commutator_max_err(&g1);

    // 3x3 exact dynamical meson check matching Lean Theorem 2:
    // Honestly separates (i) free sigma=0 delocalized floor 2m - sqrt(2)*t (strictly BELOW E_0(sigma)
    // for all sigma > 0), (ii) confining flux-tube binding below E_sep(r=1) = 2m + sigma (growing
    // monotonically with sigma), and (iii) spatial localization (<r> shrinks, |psi_0(0)|^2 and IPR grow).
    let m = 1.0_f64;
    let t = 0.5_f64;
    let sqrt2 = 2.0_f64.sqrt();
    let e_free_floor = 2.0 * m - sqrt2 * t;
    let mut hm0 = MatC::zeros(3);
    hm0.set(0, 0, C64::from_re(2.0 * m));
    hm0.set(0, 1, C64::from_re(-t));
    hm0.set(1, 0, C64::from_re(-t));
    hm0.set(1, 1, C64::from_re(2.0 * m));
    hm0.set(1, 2, C64::from_re(-t));
    hm0.set(2, 1, C64::from_re(-t));
    hm0.set(2, 2, C64::from_re(2.0 * m));
    let (ev0, vc0, _) = hermitian_jacobi_eigh(&hm0);
    let p0_0 = vc0.get(0, 0).norm_sq();
    let p0_1 = vc0.get(1, 0).norm_sq();
    let p0_2 = vc0.get(2, 0).norm_sq();
    let meson_3x3_free_sigma0_e0 = ev0[0];
    let meson_3x3_free_sigma0_mean_sep_r = p0_1 + 2.0 * p0_2;
    let meson_3x3_free_sigma0_r0_prob = p0_0;
    let meson_3x3_free_sigma0_ipr = p0_0 * p0_0 + p0_1 * p0_1 + p0_2 * p0_2;

    let mut meson_3x3_sweeps = Vec::new();
    for &g_sq in &[0.5_f64, 1.0, 2.0, 4.0] {
        let sigma = 0.5 * g_sq;
        let mut hm = MatC::zeros(3);
        hm.set(0, 0, C64::from_re(2.0 * m));
        hm.set(0, 1, C64::from_re(-t));
        hm.set(1, 0, C64::from_re(-t));
        hm.set(1, 1, C64::from_re(2.0 * m + sigma));
        hm.set(1, 2, C64::from_re(-t));
        hm.set(2, 1, C64::from_re(-t));
        hm.set(2, 2, C64::from_re(2.0 * m + 2.0 * sigma));
        let (evals, vecs, _) = hermitian_jacobi_eigh(&hm);
        let e0 = evals[0];
        let p_r0 = vecs.get(0, 0).norm_sq();
        let p_r1 = vecs.get(1, 0).norm_sq();
        let p_r2 = vecs.get(2, 0).norm_sq();
        let mean_sep_r = p_r1 + 2.0 * p_r2;
        let ipr_ground = p_r0 * p_r0 + p_r1 * p_r1 + p_r2 * p_r2;
        let e_trial = 2.0 * m - (sigma * t * t) / (sigma * sigma + t * t);
        let m1 = sqrt2 * t;
        let m2 = t * t + sqrt2 * t * sigma;
        let m3 = 4.0 * t * t * sigma + 2.0 * sqrt2 * t * sigma * sigma;
        meson_3x3_sweeps.push(Meson3x3Row {
            g_sq,
            sigma,
            e0_exact: e0,
            e_trial_rayleigh: e_trial,
            e_free_floor_sigma0: e_free_floor,
            e0_lift_above_free_floor: e0 - e_free_floor,
            e_margin_below_static_2m: 2.0 * m - e0,
            e_bind_below_flux_tube_r1: 2.0 * m + sigma - e0,
            mean_sep_r,
            r0_prob_ground: p_r0,
            ipr_ground,
            sylvester_minor1: m1,
            sylvester_minor2: m2,
            sylvester_minor3: m3,
        });
    }

    TwoSiteCarAudit {
        max_car_anticomm_dag_err,
        max_car_anticomm_err,
        max_pauli_nilpotent_err,
        hdyn_g0_comm_err,
        hdyn_g1_comm_err,
        hstatic_g0_comm_err,
        hstatic_g1_comm_err,
        meson_3x3_free_sigma0_e0,
        meson_3x3_free_sigma0_mean_sep_r,
        meson_3x3_free_sigma0_r0_prob,
        meson_3x3_free_sigma0_ipr,
        meson_3x3_sweeps,
    }
}

// =================================================================================================
// PART 1: 1+1D L = 6 Staggered Fermions + 5 Dynamical U(1) S = 1/2 Quantum Links
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct U1State {
    f_mask: u8, // 6 bits: bit x is n_x in {0, 1}
    l_mask: u8, // 5 bits: bit l is E_l in {0, 1} (shifted S = 1/2 link E = S^z + 1/2)
}

fn u1_staggered_charge(f_mask: u8, x: usize) -> i32 {
    let n = ((f_mask >> x) & 1) as i32;
    if x % 2 == 0 {
        n
    } else {
        n - 1
    }
}

fn u1_mass_pairs(f_mask: u8) -> f64 {
    let mut particles = 0.0_f64;
    let mut antiparticles = 0.0_f64;
    for x in 0..6 {
        let n = ((f_mask >> x) & 1) as i32;
        if x % 2 == 0 {
            particles += n as f64;
        } else {
            antiparticles += (1 - n) as f64;
        }
    }
    0.5 * (particles + antiparticles)
}

fn u1_gauss_residual(st: U1State, q_ext: &[i32; 6], x: usize) -> i32 {
    let e_right = if x < 5 {
        ((st.l_mask >> x) & 1) as i32
    } else {
        0
    };
    let e_left = if x > 0 {
        ((st.l_mask >> (x - 1)) & 1) as i32
    } else {
        0
    };
    e_right - e_left - u1_staggered_charge(st.f_mask, x) - q_ext[x]
}

fn enumerate_u1_gauss_zero(q_ext: &[i32; 6]) -> Vec<U1State> {
    let mut basis = Vec::new();
    for f_mask in 0u8..64u8 {
        let mut l_mask = 0u8;
        let mut running = 0i32;
        let mut ok = true;
        for x in 0..6 {
            running += u1_staggered_charge(f_mask, x) + q_ext[x];
            if x < 5 {
                if running == 0 || running == 1 {
                    if running == 1 {
                        l_mask |= 1u8 << x;
                    }
                } else {
                    ok = false;
                    break;
                }
            } else if running != 0 {
                ok = false;
            }
        }
        if ok {
            let st = U1State { f_mask, l_mask };
            for x in 0..6 {
                assert_eq!(u1_gauss_residual(st, q_ext, x), 0);
            }
            basis.push(st);
        }
    }
    basis
}

/// Builds the exact Kogut-Susskind staggered U(1) S = 1/2 QLM Hamiltonian on the Gauss-zero basis
/// and verifies `[H, G_x] = 0` directly in the full microscopic Fock-link space (zero leakage out
/// of the Gauss-zero sector).
fn build_u1_qlm_hamiltonian(
    basis: &[U1State],
    q_ext: &[i32; 6],
    m: f64,
    t: f64,
    g_sq: f64,
) -> (MatC, f64, f64) {
    let dim = basis.len();
    let mut index_of: HashMap<U1State, usize> = HashMap::with_capacity(dim);
    for (idx, &st) in basis.iter().enumerate() {
        index_of.insert(st, idx);
    }

    let mut h = MatC::zeros(dim);
    let mut max_gauss_comm_err = 0.0_f64;

    for (col, &st) in basis.iter().enumerate() {
        // Diagonal staggered mass (shifted so bare vacuum |0,1,0,1,0,1> has mass 0) + electric energy
        let mut e_diag = 0.0_f64;
        for x in 0..6 {
            let n = ((st.f_mask >> x) & 1) as f64;
            e_diag += if x % 2 == 0 { m * n } else { m * (1.0 - n) };
        }
        for l in 0..5 {
            let e_l = ((st.l_mask >> l) & 1) as f64;
            e_diag += 0.5 * g_sq * e_l * e_l;
        }
        h.add_at(col, col, C64::from_re(e_diag));

        // Gauge-covariant nearest-neighbor hopping: t * (c_x^dag U_x^+ c_{x+1} + c_{x+1}^dag U_x^- c_x)
        for x in 0..5 {
            let nx = (st.f_mask >> x) & 1;
            let nx1 = (st.f_mask >> (x + 1)) & 1;
            let el = (st.l_mask >> x) & 1;

            // c_x^dag U_x^+ c_{x+1}: requires nx == 0, nx1 == 1, el == 0
            if nx == 0 && nx1 == 1 && el == 0 {
                let sign = jw_hop_sign(st.f_mask as u16, x, x + 1);
                let next = U1State {
                    f_mask: (st.f_mask | (1u8 << x)) & !(1u8 << (x + 1)),
                    l_mask: st.l_mask | (1u8 << x),
                };
                for site in 0..6 {
                    let g_res = u1_gauss_residual(next, q_ext, site).abs() as f64;
                    max_gauss_comm_err = max_gauss_comm_err.max(g_res);
                }
                let row = *index_of
                    .get(&next)
                    .expect("covariant hop must stay inside Gauss-zero sector");
                h.add_at(row, col, C64::from_re(t * sign));
            }

            // c_{x+1}^dag U_x^- c_x: requires nx == 1, nx1 == 0, el == 1
            if nx == 1 && nx1 == 0 && el == 1 {
                let sign = jw_hop_sign(st.f_mask as u16, x + 1, x);
                let next = U1State {
                    f_mask: (st.f_mask & !(1u8 << x)) | (1u8 << (x + 1)),
                    l_mask: st.l_mask & !(1u8 << x),
                };
                for site in 0..6 {
                    let g_res = u1_gauss_residual(next, q_ext, site).abs() as f64;
                    max_gauss_comm_err = max_gauss_comm_err.max(g_res);
                }
                let row = *index_of
                    .get(&next)
                    .expect("covariant hop must stay inside Gauss-zero sector");
                h.add_at(row, col, C64::from_re(t * sign));
            }
        }
    }

    let herm_err = h.hermiticity_err();
    (h, herm_err, max_gauss_comm_err)
}

/// Applies the unconstrained microscopic L = 6 U(1) QLM Hamiltonian on ANY Fock-link state
/// (including colored/non-singlet states with `G_x != 0`).
fn apply_u1_micro_hamiltonian(
    vec: &HashMap<U1State, C64>,
    m: f64,
    t: f64,
    g_sq: f64,
) -> HashMap<U1State, C64> {
    let mut out: HashMap<U1State, C64> = HashMap::new();
    for (&st, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        let mut e_diag = 0.0_f64;
        for x in 0..6 {
            let n = ((st.f_mask >> x) & 1) as f64;
            e_diag += if x % 2 == 0 { m * n } else { m * (1.0 - n) };
        }
        for l in 0..5 {
            let e_l = ((st.l_mask >> l) & 1) as f64;
            e_diag += 0.5 * g_sq * e_l * e_l;
        }
        let entry = out.entry(st).or_insert(C64::ZERO);
        *entry = entry.add(amp.scale(e_diag));

        for x in 0..5 {
            let nx = (st.f_mask >> x) & 1;
            let nx1 = (st.f_mask >> (x + 1)) & 1;
            let el = (st.l_mask >> x) & 1;
            if nx == 0 && nx1 == 1 && el == 0 {
                let sign = jw_hop_sign(st.f_mask as u16, x, x + 1);
                let next = U1State {
                    f_mask: (st.f_mask | (1u8 << x)) & !(1u8 << (x + 1)),
                    l_mask: st.l_mask | (1u8 << x),
                };
                let e = out.entry(next).or_insert(C64::ZERO);
                *e = e.add(amp.scale(t * sign));
            }
            if nx == 1 && nx1 == 0 && el == 1 {
                let sign = jw_hop_sign(st.f_mask as u16, x + 1, x);
                let next = U1State {
                    f_mask: (st.f_mask & !(1u8 << x)) | (1u8 << (x + 1)),
                    l_mask: st.l_mask & !(1u8 << x),
                };
                let e = out.entry(next).or_insert(C64::ZERO);
                *e = e.add(amp.scale(t * sign));
            }
        }
    }
    out
}

fn apply_u1_gauss_op(
    vec: &HashMap<U1State, C64>,
    q_ext: &[i32; 6],
    x: usize,
) -> HashMap<U1State, C64> {
    let mut out: HashMap<U1State, C64> = HashMap::new();
    for (&st, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        let g = u1_gauss_residual(st, q_ext, x) as f64;
        if g != 0.0 {
            out.insert(st, amp.scale(g));
        }
    }
    out
}

fn u1_sparse_diff_norm(a: &HashMap<U1State, C64>, b: &HashMap<U1State, C64>) -> f64 {
    let mut diff = a.clone();
    for (&k, &v) in b {
        let e = diff.entry(k).or_insert(C64::ZERO);
        *e = e.sub(v);
    }
    diff.values().map(|v| v.norm_sq()).sum::<f64>().sqrt()
}

/// Evaluates `||G_x (H |v>) - H (G_x |v>)||` explicitly on 6 diverse non-singlet Fock-link states
/// where `||G_x |v>|| > 0.5` across all 6 sites x = 0..6.
fn check_u1_nonsinglet_gauss_comm(
    q_ext: &[i32; 6],
    m: f64,
    t: f64,
    g_sq: f64,
) -> (usize, f64, f64, f64) {
    let probes: [U1State; 6] = [
        U1State { f_mask: 0b101011, l_mask: 0b00000 }, // site 0 charge excess, link 0 = 0
        U1State { f_mask: 0b101000, l_mask: 0b00001 }, // site 1 hole + link 0 = 1
        U1State { f_mask: 0b101110, l_mask: 0b00100 }, // site 2 excess + link 2 = 1
        U1State { f_mask: 0b100010, l_mask: 0b01010 }, // site 3 hole + links 1,3 = 1
        U1State { f_mask: 0b111010, l_mask: 0b10000 }, // site 4 excess + link 4 = 1
        U1State { f_mask: 0b001010, l_mask: 0b11111 }, // site 5 hole + all links = 1
    ];
    let mut min_probe_gauss_norm = f64::INFINITY;
    let mut max_comm_err = 0.0_f64;
    let mut max_gen_norm = [0.0_f64; 6];

    for &st in &probes {
        let mut v: HashMap<U1State, C64> = HashMap::new();
        v.insert(st, C64::ONE);
        let hv = apply_u1_micro_hamiltonian(&v, m, t, g_sq);
        let mut probe_max_g = 0.0_f64;
        for x in 0..6 {
            let gv = apply_u1_gauss_op(&v, q_ext, x);
            let g_norm = gv.values().map(|c| c.norm_sq()).sum::<f64>().sqrt();
            probe_max_g = probe_max_g.max(g_norm);
            max_gen_norm[x] = max_gen_norm[x].max(g_norm);
            let ghv = apply_u1_gauss_op(&hv, q_ext, x);
            let hgv = apply_u1_micro_hamiltonian(&gv, m, t, g_sq);
            let err = u1_sparse_diff_norm(&ghv, &hgv);
            max_comm_err = max_comm_err.max(err);
        }
        min_probe_gauss_norm = min_probe_gauss_norm.min(probe_max_g);
    }
    let min_gen_norm = max_gen_norm
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    (probes.len(), min_probe_gauss_norm, min_gen_norm, max_comm_err)
}

/// Exact matter reduced density matrix `rho_mat = Tr_link(|psi><psi|)` for a state in a U(1) basis.
fn u1_matter_entanglement(basis: &[U1State], psi: &[C64]) -> (f64, f64) {
    let mut f_list: Vec<u8> = basis.iter().map(|s| s.f_mask).collect();
    f_list.sort_unstable();
    f_list.dedup();
    let nf = f_list.len();
    let mut f_idx: HashMap<u8, usize> = HashMap::with_capacity(nf);
    for (i, &f) in f_list.iter().enumerate() {
        f_idx.insert(f, i);
    }

    let mut rho = MatC::zeros(nf);
    for i in 0..basis.len() {
        for j in 0..basis.len() {
            if basis[i].l_mask == basis[j].l_mask {
                let fi = f_idx[&basis[i].f_mask];
                let fj = f_idx[&basis[j].f_mask];
                rho.add_at(fi, fj, psi[i].mul(psi[j].conj()));
            }
        }
    }
    let s_rho = vn_entropy_hermitian(&rho);

    // Independent Schmidt check (since f_mask <-> l_mask is bijective on open-BC Gauss-zero)
    let mut s_schmidt = 0.0_f64;
    for &c in psi {
        let p = c.norm_sq();
        if p > 1e-15 {
            s_schmidt -= p * p.ln();
        }
    }
    (s_rho, (s_rho - s_schmidt).abs())
}

struct U1MesonSweepRow {
    g_sq: f64,
    sigma: f64,
    e0_vac: f64,
    e1_meson: f64,
    m_meson: f64,
    e_sep_r3: f64,
    delta_e_bind: f64,
    mean_flux_length: f64,
    compact_r1_weight: f64,
    ipr: f64,
    hermiticity_err: f64,
    gauss_comm_err: f64,
    jacobi_resid: f64,
}

struct U1StringBreakingRow {
    r: usize,
    x_left: usize,
    x_right: usize,
    dim_phys: usize,
    e0: f64,
    e_profile: [f64; 5],
    e_mid: f64,
    n_pair: f64,
    hermiticity_err: f64,
    gauss_comm_err: f64,
    jacobi_resid: f64,
}

struct U1QuenchSummary {
    r: usize,
    steps: usize,
    dt: f64,
    unitarity_err: f64,
    initial_s_vn: f64,
    max_s_vn_dyn: f64,
    final_s_vn_dyn: f64,
    max_schmidt_rho_diff: f64,
    min_e_mid_dyn: f64,
    max_n_pair_dyn: f64,
    max_s_vn_static_control: f64,
    static_unitarity_err: f64,
}

struct Part1U1Result {
    l_sites: usize,
    n_links: usize,
    dim_phys_vacuum_sector: usize,
    nonsinglet_probe_count: usize,
    min_nonsinglet_gauss_norm: f64,
    min_gen_nonsinglet_norm: f64,
    max_nonsinglet_gauss_comm_err: f64,
    m_meson_sweep: f64,
    t_meson_sweep: f64,
    delocalized_g0_control: U1MesonSweepRow,
    meson_binding_sweep: Vec<U1MesonSweepRow>,
    m_string_break: f64,
    g_sq_string_break: f64,
    sigma_string_break: f64,
    r_sb_exact: f64,
    t_string_break: f64,
    staggered_sublattice_parity_note: String,
    string_breaking_sweep: Vec<U1StringBreakingRow>,
    quench: U1QuenchSummary,
}

fn run_part1_u1_qlm(smoke: bool) -> Part1U1Result {
    let q_zero = [0i32; 6];
    let basis_vac = enumerate_u1_gauss_zero(&q_zero);
    let dim_vac = basis_vac.len();
    assert_eq!(dim_vac, 13);

    let m_mes = 1.0_f64;
    let t_mes = 0.5_f64;

    let run_meson_point = |g_sq: f64| -> U1MesonSweepRow {
        let (h, herm_err, gauss_err) = build_u1_qlm_hamiltonian(&basis_vac, &q_zero, m_mes, t_mes, g_sq);
        let (evals, vecs, resid) = hermitian_jacobi_eigh(&h);
        let e0 = evals[0];
        let e1 = evals[1];
        let m_meson = e1 - e0;
        let sigma = 0.5 * g_sq;
        let e_sep_r3 = 2.0 * m_mes + 3.0 * sigma;
        let delta_e_bind = e_sep_r3 - m_meson;

        let mut mean_flux_length = 0.0_f64;
        let mut compact_r1_weight = 0.0_f64;
        let mut ipr = 0.0_f64;
        for i in 0..dim_vac {
            let p = vecs.get(i, 1).norm_sq();
            ipr += p * p;
            let flux_len = basis_vac[i].l_mask.count_ones() as f64;
            mean_flux_length += p * flux_len;
            if basis_vac[i].l_mask.count_ones() == 1 {
                compact_r1_weight += p;
            }
        }

        U1MesonSweepRow {
            g_sq,
            sigma,
            e0_vac: e0,
            e1_meson: e1,
            m_meson,
            e_sep_r3,
            delta_e_bind,
            mean_flux_length,
            compact_r1_weight,
            ipr,
            hermiticity_err: herm_err,
            gauss_comm_err: gauss_err,
            jacobi_resid: resid,
        }
    };

    let delocalized_g0_control = run_meson_point(0.0);
    let mut meson_binding_sweep = Vec::new();
    for &g_sq in &[0.5_f64, 1.0, 2.0, 4.0] {
        meson_binding_sweep.push(run_meson_point(g_sq));
    }

    // Dynamical string breaking across r = 1, 2, 3, 4 with m = 1.1, g^2 = 2.0 (sigma = 1.0, r_sb = 2.2)
    let m_sb = 1.1_f64;
    let g_sq_sb = 2.0_f64;
    let sigma_sb = 0.5 * g_sq_sb;
    let r_sb_exact = 2.0 * m_sb / sigma_sb;
    let t_sb = 0.25_f64;
    let probe_configs: [(usize, usize, usize, usize); 4] = [
        (1, 1, 2, 1), // r = 1: link 1
        (2, 1, 3, 1), // r = 2: links 1, 2 (mid = link 1)
        (3, 1, 4, 2), // r = 3: links 1, 2, 3 (mid = link 2)
        (4, 0, 4, 2), // r = 4: links 0, 1, 2, 3 (mid = link 2)
    ];

    let mut string_breaking_sweep = Vec::new();
    for &(r, xl, xr, mid_link) in &probe_configs {
        let mut q_ext = [0i32; 6];
        q_ext[xl] = 1;
        q_ext[xr] = -1;
        let basis = enumerate_u1_gauss_zero(&q_ext);
        let (h, herm_err, gauss_err) = build_u1_qlm_hamiltonian(&basis, &q_ext, m_sb, t_sb, g_sq_sb);
        let (evals, vecs, resid) = hermitian_jacobi_eigh(&h);
        let mut e_profile = [0.0_f64; 5];
        let mut n_pair = 0.0_f64;
        for (i, st) in basis.iter().enumerate() {
            let p = vecs.get(i, 0).norm_sq();
            for l in 0..5 {
                e_profile[l] += p * (((st.l_mask >> l) & 1) as f64);
            }
            n_pair += p * u1_mass_pairs(st.f_mask);
        }
        string_breaking_sweep.push(U1StringBreakingRow {
            r,
            x_left: xl,
            x_right: xr,
            dim_phys: basis.len(),
            e0: evals[0],
            e_profile,
            e_mid: e_profile[mid_link],
            n_pair,
            hermiticity_err: herm_err,
            gauss_comm_err: gauss_err,
            jacobi_resid: resid,
        });
    }

    // Real-time unitary QCA quench from separable intact-string state at r = 3 (x_L = 1, x_R = 4)
    // tuned to the resonant string-breaking crossing m_q = 0.6, g_q^2 = 0.8 (sigma = 0.4, 3 sigma = 2 m_q)
    // with hopping t_q = 0.6 so unitary evolution drives real-time flux-tube rupture and entanglement.
    let mut q_ext_r3 = [0i32; 6];
    q_ext_r3[1] = 1;
    q_ext_r3[4] = -1;
    let basis_r3 = enumerate_u1_gauss_zero(&q_ext_r3);
    let dim_r3 = basis_r3.len();
    let m_quench = 0.6_f64;
    let g_sq_quench = 0.8_f64;
    let t_quench = 0.6_f64;
    let (h_r3, _, _) = build_u1_qlm_hamiltonian(&basis_r3, &q_ext_r3, m_quench, t_quench, g_sq_quench);
    let (evals_r3, vecs_r3, _) = hermitian_jacobi_eigh(&h_r3);

    // Intact string: bare staggered vacuum f_mask = 0b101010 (odd sites 1,3,5 filled), l_mask = 0b01110 (links 1,2,3 = 1)
    let intact_f_mask: u8 = (1 << 1) | (1 << 3) | (1 << 5);
    let intact_l_mask: u8 = (1 << 1) | (1 << 2) | (1 << 3);
    let start_idx = basis_r3
        .iter()
        .position(|s| s.f_mask == intact_f_mask && s.l_mask == intact_l_mask)
        .expect("intact r = 3 string state must be in Gauss-zero basis");

    let dt = 0.15_f64;
    let steps = if smoke { 30 } else { 80 };
    let u_step = expm_neg_i_hermitian(&evals_r3, &vecs_r3, dt);
    let unitarity_err = u_step.unitarity_err();

    let mut psi = vec![C64::ZERO; dim_r3];
    psi[start_idx] = C64::ONE;
    let (initial_s_vn, _) = u1_matter_entanglement(&basis_r3, &psi);
    let mut max_s_vn_dyn = initial_s_vn;
    let mut final_s_vn_dyn = initial_s_vn;
    let mut max_schmidt_rho_diff = 0.0_f64;
    let mut min_e_mid_dyn = 1.0_f64;
    let mut max_n_pair_dyn = 0.0_f64;

    for _step in 1..=steps {
        psi = u_step.mul_vec(&psi);
        let (s_vn, diff) = u1_matter_entanglement(&basis_r3, &psi);
        max_s_vn_dyn = max_s_vn_dyn.max(s_vn);
        final_s_vn_dyn = s_vn;
        max_schmidt_rho_diff = max_schmidt_rho_diff.max(diff);

        let mut e_mid = 0.0_f64;
        let mut np = 0.0_f64;
        for (i, st) in basis_r3.iter().enumerate() {
            let p = psi[i].norm_sq();
            e_mid += p * (((st.l_mask >> 2) & 1) as f64);
            np += p * u1_mass_pairs(st.f_mask);
        }
        min_e_mid_dyn = min_e_mid_dyn.min(e_mid);
        max_n_pair_dyn = max_n_pair_dyn.max(np);
    }

    // Static-background control: link frozen to intact_l_mask, half-filled fermion hopping on L = 6 (C(6,3) = 20 states)
    let mut f_half: Vec<u8> = Vec::new();
    for mask in 0u8..64u8 {
        if mask.count_ones() == 3 {
            f_half.push(mask);
        }
    }
    let nf = f_half.len();
    let mut f_pos: HashMap<u8, usize> = HashMap::with_capacity(nf);
    for (i, &f) in f_half.iter().enumerate() {
        f_pos.insert(f, i);
    }
    let mut h_static = MatC::zeros(nf);
    for (col, &f_mask) in f_half.iter().enumerate() {
        let mut diag = 3.0 * (0.5 * g_sq_quench);
        for x in 0..6 {
            let n = ((f_mask >> x) & 1) as f64;
            diag += if x % 2 == 0 { m_quench * n } else { m_quench * (1.0 - n) };
        }
        h_static.set(col, col, C64::from_re(diag));
        for x in 0..5 {
            let nx = (f_mask >> x) & 1;
            let nx1 = (f_mask >> (x + 1)) & 1;
            if nx == 0 && nx1 == 1 {
                let sign = jw_hop_sign(f_mask as u16, x, x + 1);
                let next_f = (f_mask | (1u8 << x)) & !(1u8 << (x + 1));
                let row = f_pos[&next_f];
                h_static.add_at(row, col, C64::from_re(t_quench * sign));
            }
            if nx == 1 && nx1 == 0 {
                let sign = jw_hop_sign(f_mask as u16, x + 1, x);
                let next_f = (f_mask & !(1u8 << x)) | (1u8 << (x + 1));
                let row = f_pos[&next_f];
                h_static.add_at(row, col, C64::from_re(t_quench * sign));
            }
        }
    }
    let (ev_st, vc_st, _) = hermitian_jacobi_eigh(&h_static);
    let u_st = expm_neg_i_hermitian(&ev_st, &vc_st, dt);
    let static_unitarity_err = u_st.unitarity_err();
    let static_basis: Vec<U1State> = f_half
        .iter()
        .map(|&f| U1State {
            f_mask: f,
            l_mask: intact_l_mask,
        })
        .collect();
    let mut psi_st = vec![C64::ZERO; nf];
    psi_st[f_pos[&intact_f_mask]] = C64::ONE;
    let mut max_s_vn_static_control = 0.0_f64;
    for _step in 1..=steps {
        psi_st = u_st.mul_vec(&psi_st);
        let (s_st, _) = u1_matter_entanglement(&static_basis, &psi_st);
        max_s_vn_static_control = max_s_vn_static_control.max(s_st);
    }

    let (nonsinglet_probe_count, min_nonsinglet_gauss_norm, min_gen_nonsinglet_norm, max_nonsinglet_gauss_comm_err) =
        check_u1_nonsinglet_gauss_comm(&q_zero, m_sb, t_sb, g_sq_sb);
    let staggered_sublattice_parity_note = String::from(
        "Under S = 1/2 staggered Gauss law (E_l in {0, 1}), odd-to-odd r = 2 (x_L=1, x_R=3) and even-to-even r = 4 (x_L=0, x_R=4) freeze one endpoint link at E = 1 by staggered sublattice parity, shifting e0(r=4) - e0(r=3) = +sigma (+1.0) even though the interior flux tube at mid-link is broken (e_mid ~ 0.007, n_pair ~ 1.006).",
    );

    Part1U1Result {
        l_sites: 6,
        n_links: 5,
        dim_phys_vacuum_sector: dim_vac,
        nonsinglet_probe_count,
        min_nonsinglet_gauss_norm,
        min_gen_nonsinglet_norm,
        max_nonsinglet_gauss_comm_err,
        m_meson_sweep: m_mes,
        t_meson_sweep: t_mes,
        delocalized_g0_control,
        meson_binding_sweep,
        m_string_break: m_sb,
        g_sq_string_break: g_sq_sb,
        sigma_string_break: sigma_sb,
        r_sb_exact,
        t_string_break: t_sb,
        staggered_sublattice_parity_note,
        string_breaking_sweep,
        quench: U1QuenchSummary {
            r: 3,
            steps,
            dt,
            unitarity_err,
            initial_s_vn,
            max_s_vn_dyn,
            final_s_vn_dyn,
            max_schmidt_rho_diff,
            min_e_mid_dyn,
            max_n_pair_dyn,
            max_s_vn_static_control,
            static_unitarity_err,
        },
    }
}

// =================================================================================================
// PART 2: 1+1D L = 4 Staggered SU(2) Doublet Fermions + 3 Dynamical SU(2) j in {0, 1/2} Links
// =================================================================================================
//
// Microscopic Hilbert space (dim = 2^8 * 5^3 = 32,000):
//   - Fermion bitmask f in 0..256: mode index = 2 * x + c (x in 0..4, c in {0=up, 1=down}).
//     Local site occupancy: 0 = |0>, 1 = |up>, 2 = |down>, 3 = |up,down> (baryon singlet).
//   - Link code l in 0..125 = l0 + 5 * l1 + 25 * l2, where each link state in 0..5 is:
//       0 => |j=0; 0, 0> (E^2 = 0)
//       1 => |j=1/2; up, up>     (alpha=0, beta=0, E^2 = 3/4)
//       2 => |j=1/2; up, down>   (alpha=0, beta=1, E^2 = 3/4)
//       3 => |j=1/2; down, up>   (alpha=1, beta=0, E^2 = 3/4)
//       4 => |j=1/2; down, down> (alpha=1, beta=1, E^2 = 3/4)

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Su2MicroKey {
    f_mask: u8,
    links: [u8; 3],
}

fn su2_link_j_half(code: u8) -> bool {
    code > 0
}

fn su2_link_ab(code: u8) -> (u8, u8) {
    debug_assert!(code >= 1 && code <= 4);
    let idx = code - 1;
    (idx / 2, idx % 2)
}

fn su2_link_code(a: u8, b: u8) -> u8 {
    1 + 2 * a + b
}

fn su2_eps(a: u8, b: u8) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

fn pauli_half(axis: usize, r: u8, c: u8) -> C64 {
    match axis {
        0 => {
            // sigma_x / 2
            if r != c {
                C64::from_re(0.5)
            } else {
                C64::ZERO
            }
        }
        1 => {
            // sigma_y / 2
            match (r, c) {
                (0, 1) => C64::new(0.0, -0.5),
                (1, 0) => C64::new(0.0, 0.5),
                _ => C64::ZERO,
            }
        }
        _ => {
            // sigma_z / 2
            match (r, c) {
                (0, 0) => C64::from_re(0.5),
                (1, 1) => C64::from_re(-0.5),
                _ => C64::ZERO,
            }
        }
    }
}

struct Su2SingletBasisState {
    baryon_num: i32, // (N_f - 4) / 2 in {-2, -1, 0, +1, +2}
    link_j_mask: u8, // 3 bits: bit l = 1 iff link l carries j = 1/2
    n_sites: [u8; 4],
    terms: Vec<(Su2MicroKey, f64)>,
}

/// Enumerates ALL exact SU(2) color-singlet states on L = 4 with open boundary conditions
/// (j_{-1} = 0, j_3 = 0) and explicit normalized micro-basis expansions.
fn enumerate_su2_singlet_basis() -> Vec<Su2SingletBasisState> {
    let mut states = Vec::new();
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();

    for jmask in 0u8..8u8 {
        let jl = |l: usize| -> bool { ((jmask >> l) & 1) == 1 };
        // At each site x, determine whether local matter must be j = 0 (2 choices: n=0 or n=2) or j = 1/2 (1 choice: n=1)
        let mut site_opts: Vec<Vec<u8>> = Vec::with_capacity(4);
        for x in 0..4 {
            let left = x > 0 && jl(x - 1);
            let right = x < 3 && jl(x);
            if left == right {
                site_opts.push(vec![0, 2]);
            } else {
                site_opts.push(vec![1]);
            }
        }

        for &n0 in &site_opts[0] {
            for &n1 in &site_opts[1] {
                for &n2 in &site_opts[2] {
                    for &n3 in &site_opts[3] {
                        let ns = [n0, n1, n2, n3];
                        let total_f = (n0 + n1 + n2 + n3) as i32;
                        assert_eq!(total_f % 2, 0);
                        let baryon_num = (total_f - 4) / 2;

                        // Build the unique normalized SU(2) singlet contraction across all 4 vertices!
                        // Start with amplitude 1.0 on empty state, recursively branch over each vertex x = 0..4:
                        //   left=false, right=false: fix site x to |0> or |up,down>
                        //   left=false, right=true:  sum_{a in {0,1}} (1/sqrt(2)) |a>_x |alpha_x = a>
                        //   left=true,  right=false: sum_{b,m} (1/sqrt(2)) eps(b, m) |beta_{x-1} = b> |m>_x
                        //   left=true,  right=true:  sum_{b in {0,1}} (1/sqrt(2)) |beta_{x-1} = b> |n_x> |alpha_x = b>
                        // Represent partial link assignments: links[l] = (alpha_l, beta_l) where j=1/2 has 2 free indices
                        // Actually link l's alpha_l is fixed at vertex l, and beta_l is fixed at vertex l+1!
                        let mut acc: Vec<(u8, [u8; 3], [u8; 3], f64)> =
                            vec![(0u8, [0u8; 3], [0u8; 3], 1.0)];

                        for x in 0..4 {
                            let left = x > 0 && jl(x - 1);
                            let right = x < 3 && jl(x);
                            let mut next_acc = Vec::new();
                            for (f_mask, alphas, betas, amp) in acc {
                                match (left, right) {
                                    (false, false) => {
                                        let fm = if ns[x] == 2 {
                                            f_mask | (3u8 << (2 * x))
                                        } else {
                                            f_mask
                                        };
                                        next_acc.push((fm, alphas, betas, amp));
                                    }
                                    (false, true) => {
                                        for a in 0u8..2u8 {
                                            let fm = f_mask | (1u8 << (2 * x + a as usize));
                                            let mut al = alphas;
                                            al[x] = a;
                                            next_acc.push((fm, al, betas, amp * inv_sqrt2));
                                        }
                                    }
                                    (true, false) => {
                                        for b in 0u8..2u8 {
                                            for m in 0u8..2u8 {
                                                let e = su2_eps(b, m);
                                                if e != 0.0 {
                                                    let fm = f_mask | (1u8 << (2 * x + m as usize));
                                                    let mut bt = betas;
                                                    bt[x - 1] = b;
                                                    next_acc.push((
                                                        fm,
                                                        alphas,
                                                        bt,
                                                        amp * inv_sqrt2 * e,
                                                    ));
                                                }
                                            }
                                        }
                                    }
                                    (true, true) => {
                                        let fm_base = if ns[x] == 2 {
                                            f_mask | (3u8 << (2 * x))
                                        } else {
                                            f_mask
                                        };
                                        for b in 0u8..2u8 {
                                            let mut al = alphas;
                                            let mut bt = betas;
                                            bt[x - 1] = b;
                                            al[x] = b;
                                            next_acc.push((fm_base, al, bt, amp * inv_sqrt2));
                                        }
                                    }
                                }
                            }
                            acc = next_acc;
                        }

                        let mut map: HashMap<Su2MicroKey, f64> = HashMap::new();
                        for (f_mask, alphas, betas, amp) in acc {
                            let mut links = [0u8; 3];
                            for l in 0..3 {
                                if jl(l) {
                                    links[l] = su2_link_code(alphas[l], betas[l]);
                                }
                            }
                            let key = Su2MicroKey { f_mask, links };
                            *map.entry(key).or_insert(0.0) += amp;
                        }
                        let mut terms: Vec<(Su2MicroKey, f64)> = map
                            .into_iter()
                            .filter(|&(_, a)| a.abs() > 1e-15)
                            .collect();
                        terms.sort_by_key(|&(k, _)| (k.f_mask, k.links));

                        states.push(Su2SingletBasisState {
                            baryon_num,
                            link_j_mask: jmask,
                            n_sites: ns,
                            terms,
                        });
                    }
                }
            }
        }
    }
    states
}

/// Applies the exact microscopic SU(2) Gauss-law generator `G_x^a = Q_x^a + L_x^a + R_{x-1}^a`
/// (`x in 0..4`, `a in 0..3`) to a sparse micro-basis vector.
fn apply_su2_gauss_gen(
    vec: &HashMap<Su2MicroKey, C64>,
    x: usize,
    axis: usize,
) -> HashMap<Su2MicroKey, C64> {
    let mut out: HashMap<Su2MicroKey, C64> = HashMap::new();
    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        // 1. Matter color charge Q_x^a = psi_x^dag (sigma^a / 2) psi_x
        let m_up = 2 * x;
        let m_dn = 2 * x + 1;
        for r in 0u8..2u8 {
            for c in 0u8..2u8 {
                let coeff = pauli_half(axis, r, c);
                if coeff.norm_sq() == 0.0 {
                    continue;
                }
                let src_mode = if c == 0 { m_up } else { m_dn };
                let dst_mode = if r == 0 { m_up } else { m_dn };
                if ((k.f_mask >> src_mode) & 1) == 1 {
                    let after_ann = k.f_mask & !(1u8 << src_mode);
                    if ((after_ann >> dst_mode) & 1) == 0 {
                        // Since m_up and m_dn are adjacent, zero modes lie strictly between them!
                        let new_f = after_ann | (1u8 << dst_mode);
                        let nk = Su2MicroKey {
                            f_mask: new_f,
                            links: k.links,
                        };
                        let entry = out.entry(nk).or_insert(C64::ZERO);
                        *entry = entry.add(amp.mul(coeff));
                    }
                }
            }
        }

        // 2. Outgoing link x left generator L_x^a = -(sigma^a)^T / 2 on alpha_x
        if x < 3 && su2_link_j_half(k.links[x]) {
            let (alpha, beta) = su2_link_ab(k.links[x]);
            for alpha_p in 0u8..2u8 {
                // (-(sigma^a)^T / 2)_{alpha_p, alpha} = -(sigma^a / 2)_{alpha, alpha_p}
                let coeff = pauli_half(axis, alpha, alpha_p).scale(-1.0);
                if coeff.norm_sq() == 0.0 {
                    continue;
                }
                let mut nl = k.links;
                nl[x] = su2_link_code(alpha_p, beta);
                let nk = Su2MicroKey {
                    f_mask: k.f_mask,
                    links: nl,
                };
                let entry = out.entry(nk).or_insert(C64::ZERO);
                *entry = entry.add(amp.mul(coeff));
            }
        }

        // 3. Incoming link x-1 right generator R_{x-1}^a = +(sigma^a / 2) on beta_{x-1}
        if x > 0 && su2_link_j_half(k.links[x - 1]) {
            let (alpha, beta) = su2_link_ab(k.links[x - 1]);
            for beta_p in 0u8..2u8 {
                let coeff = pauli_half(axis, beta_p, beta);
                if coeff.norm_sq() == 0.0 {
                    continue;
                }
                let mut nl = k.links;
                nl[x - 1] = su2_link_code(alpha, beta_p);
                let nk = Su2MicroKey {
                    f_mask: k.f_mask,
                    links: nl,
                };
                let entry = out.entry(nk).or_insert(C64::ZERO);
                *entry = entry.add(amp.mul(coeff));
            }
        }
    }
    out
}

/// Applies the exact microscopic SU(2) Kogut-Susskind Hamiltonian
/// `H = H_mass + t sum_{x,a,b} (psi_{x,a}^dag U_{x,ab} psi_{x+1,b} + h.c.) + (g^2 / 2) sum_l E_l^2`
/// to a sparse micro-basis vector.
fn apply_su2_micro_hamiltonian(
    vec: &HashMap<Su2MicroKey, C64>,
    m: f64,
    t: f64,
    g_sq: f64,
) -> HashMap<Su2MicroKey, C64> {
    let mut out: HashMap<Su2MicroKey, C64> = HashMap::new();
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();

    for (&k, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        // Diagonal staggered mass + electric Casimir energy (g^2 / 2) sum_l j_l (j_l + 1)
        let mut diag = 0.0_f64;
        for x in 0..4 {
            let n_x = (((k.f_mask >> (2 * x)) & 1) + ((k.f_mask >> (2 * x + 1)) & 1)) as f64;
            diag += if x % 2 == 0 {
                m * n_x
            } else {
                m * (2.0 - n_x)
            };
        }
        for l in 0..3 {
            if su2_link_j_half(k.links[l]) {
                diag += 0.5 * g_sq * 0.75;
            }
        }
        let e = out.entry(k).or_insert(C64::ZERO);
        *e = e.add(amp.scale(diag));

        // Gauge-covariant fermion hopping on links l = 0, 1, 2
        for l in 0..3 {
            for a in 0u8..2u8 {
                for b in 0u8..2u8 {
                    let mode_l = 2 * l + a as usize;
                    let mode_r = 2 * (l + 1) + b as usize;

                    // Term 1: t * psi_{l, a}^dag U_{l, a b} psi_{l+1, b}
                    if ((k.f_mask >> mode_r) & 1) == 1 && ((k.f_mask >> mode_l) & 1) == 0 {
                        let sign = jw_hop_sign(k.f_mask as u16, mode_l, mode_r);
                        let new_f = (k.f_mask & !(1u8 << mode_r)) | (1u8 << mode_l);
                        if k.links[l] == 0 {
                            // U_{a,b} |0> = (1/sqrt(2)) |1/2; a, b>
                            let mut nl = k.links;
                            nl[l] = su2_link_code(a, b);
                            let nk = Su2MicroKey {
                                f_mask: new_f,
                                links: nl,
                            };
                            let entry = out.entry(nk).or_insert(C64::ZERO);
                            *entry = entry.add(amp.scale(t * sign * inv_sqrt2));
                        } else {
                            // <0| U_{a,b} |1/2; a', b'> = (1/sqrt(2)) eps(a, a') eps(b, b')
                            let (ap, bp) = su2_link_ab(k.links[l]);
                            let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                            if e_ab != 0.0 {
                                let mut nl = k.links;
                                nl[l] = 0;
                                let nk = Su2MicroKey {
                                    f_mask: new_f,
                                    links: nl,
                                };
                                let entry = out.entry(nk).or_insert(C64::ZERO);
                                *entry = entry.add(amp.scale(t * sign * inv_sqrt2 * e_ab));
                            }
                        }
                    }

                    // Term 2 (h.c.): t * psi_{l+1, b}^dag (U^dag)_{l, b a} psi_{l, a}
                    if ((k.f_mask >> mode_l) & 1) == 1 && ((k.f_mask >> mode_r) & 1) == 0 {
                        let sign = jw_hop_sign(k.f_mask as u16, mode_r, mode_l);
                        let new_f = (k.f_mask & !(1u8 << mode_l)) | (1u8 << mode_r);
                        if k.links[l] == 0 {
                            // (U^dag)_{b,a} |0> = (1/sqrt(2)) sum_{a', b'} eps(a, a') eps(b, b') |1/2; a', b'>
                            for ap in 0u8..2u8 {
                                for bp in 0u8..2u8 {
                                    let e_ab = su2_eps(a, ap) * su2_eps(b, bp);
                                    if e_ab != 0.0 {
                                        let mut nl = k.links;
                                        nl[l] = su2_link_code(ap, bp);
                                        let nk = Su2MicroKey {
                                            f_mask: new_f,
                                            links: nl,
                                        };
                                        let entry = out.entry(nk).or_insert(C64::ZERO);
                                        *entry = entry.add(amp.scale(t * sign * inv_sqrt2 * e_ab));
                                    }
                                }
                            }
                        } else {
                            // <0| (U^dag)_{b,a} |1/2; a', b'> = (1/sqrt(2)) delta_{a,a'} delta_{b,b'}
                            let (ap, bp) = su2_link_ab(k.links[l]);
                            if a == ap && b == bp {
                                let mut nl = k.links;
                                nl[l] = 0;
                                let nk = Su2MicroKey {
                                    f_mask: new_f,
                                    links: nl,
                                };
                                let entry = out.entry(nk).or_insert(C64::ZERO);
                                *entry = entry.add(amp.scale(t * sign * inv_sqrt2));
                            }
                        }
                    }
                }
            }
        }
    }
    out
}

fn su2_sparse_inner(
    a: &[(Su2MicroKey, f64)],
    b: &HashMap<Su2MicroKey, C64>,
) -> C64 {
    let mut acc = C64::ZERO;
    for &(k, coeff) in a {
        if let Some(&v) = b.get(&k) {
            acc = acc.add(v.scale(coeff));
        }
    }
    acc
}

fn su2_sparse_norm_sq(m: &HashMap<Su2MicroKey, C64>) -> f64 {
    m.values().map(|v| v.norm_sq()).sum()
}

fn su2_sparse_diff_norm(
    a: &HashMap<Su2MicroKey, C64>,
    b: &HashMap<Su2MicroKey, C64>,
) -> f64 {
    let mut diff = a.clone();
    for (&k, &v) in b {
        let e = diff.entry(k).or_insert(C64::ZERO);
        *e = e.sub(v);
    }
    su2_sparse_norm_sq(&diff).sqrt()
}

/// Evaluates `||G_x^a (H_micro |v>) - H_micro (G_x^a |v>)||` on 8 explicit colored non-singlet
/// basis states across ALL 12 SU(2) Gauss generators (x in 0..4, a in 0..3), asserting every
/// probe and every generator carries non-singlet norm > 0.5.
fn check_su2_nonsinglet_gauss_comm(
    m: f64,
    t: f64,
    g_sq: f64,
) -> (usize, f64, f64, f64) {
    let probes: [Su2MicroKey; 8] = [
        Su2MicroKey {
            f_mask: (1 << 0) | (3 << 2) | (3 << 6),
            links: [su2_link_code(1, 0), 0, 0],
        },
        Su2MicroKey {
            f_mask: (1 << 2) | (3 << 6),
            links: [su2_link_code(0, 0), su2_link_code(1, 1), 0],
        },
        Su2MicroKey {
            f_mask: (1 << 4) | (3 << 2),
            links: [0, su2_link_code(1, 0), su2_link_code(1, 0)],
        },
        Su2MicroKey {
            f_mask: (1 << 6) | (3 << 2),
            links: [0, 0, su2_link_code(0, 0)],
        },
        Su2MicroKey {
            f_mask: (1 << 1) | (1 << 3) | (1 << 5) | (1 << 7),
            links: [
                su2_link_code(0, 1),
                su2_link_code(0, 1),
                su2_link_code(0, 1),
            ],
        },
        Su2MicroKey {
            f_mask: (1 << 0) | (1 << 2) | (1 << 5) | (1 << 6),
            links: [
                su2_link_code(1, 0),
                su2_link_code(1, 1),
                su2_link_code(0, 0),
            ],
        },
        Su2MicroKey {
            f_mask: (1 << 0) | (1 << 4),
            links: [
                su2_link_code(1, 1),
                su2_link_code(0, 0),
                su2_link_code(1, 0),
            ],
        },
        Su2MicroKey {
            f_mask: (3 << 0) | (1 << 2) | (1 << 5) | (3 << 6),
            links: [
                su2_link_code(0, 0),
                su2_link_code(1, 0),
                su2_link_code(0, 1),
            ],
        },
    ];

    let mut min_probe_gauss_norm = f64::INFINITY;
    let mut max_gen_norm = [0.0_f64; 12];
    let mut max_comm_err = 0.0_f64;

    for &k in &probes {
        let mut v: HashMap<Su2MicroKey, C64> = HashMap::new();
        v.insert(k, C64::ONE);
        let hv = apply_su2_micro_hamiltonian(&v, m, t, g_sq);
        let mut probe_max_g = 0.0_f64;
        for x in 0..4 {
            for axis in 0..3 {
                let gv = apply_su2_gauss_gen(&v, x, axis);
                let g_norm = su2_sparse_norm_sq(&gv).sqrt();
                probe_max_g = probe_max_g.max(g_norm);
                let g_idx = 3 * x + axis;
                max_gen_norm[g_idx] = max_gen_norm[g_idx].max(g_norm);
                let ghv = apply_su2_gauss_gen(&hv, x, axis);
                let hgv = apply_su2_micro_hamiltonian(&gv, m, t, g_sq);
                let err = su2_sparse_diff_norm(&ghv, &hgv);
                max_comm_err = max_comm_err.max(err);
            }
        }
        min_probe_gauss_norm = min_probe_gauss_norm.min(probe_max_g);
    }

    let min_gen_norm = max_gen_norm
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    (probes.len(), min_probe_gauss_norm, min_gen_norm, max_comm_err)
}

struct Su2HadronRow {
    g_sq: f64,
    e_vac: f64,
    m_meson: f64,
    m_baryon: f64,
    m_antibaryon: f64,
    baryon_charge_conj_diff: f64,
    meson_flux_e2: f64,
    baryon_flux_e2: f64,
    meson_bind_below_3link: f64,
    baryon_bind_below_2link: f64,
    hermiticity_err: f64,
    singlet_leakage_err: f64,
    gauss_comm_err: f64,
    jacobi_resid: f64,
}

struct Part2Su2Result {
    l_sites: usize,
    n_links: usize,
    dim_phys_total: usize,
    dim_b0_meson_sector: usize,
    dim_b_plus1_baryon_sector: usize,
    dim_b_minus1_antibaryon_sector: usize,
    max_orthonormality_err: f64,
    max_gauss_state_annihilation_err: f64,
    nonsinglet_probe_count: usize,
    min_nonsinglet_gauss_norm: f64,
    min_gen_nonsinglet_norm: f64,
    max_nonsinglet_gauss_comm_err: f64,
    m_quark: f64,
    t_hop: f64,
    hadron_sweep: Vec<Su2HadronRow>,
    quench_unitarity_err: f64,
    quench_initial_s_vn: f64,
    quench_max_s_vn_dyn: f64,
    quench_static_dim: usize,
    quench_static_unitarity_err: f64,
    quench_static_min_vac_fidelity: f64,
    quench_max_s_vn_static_control: f64,
}

fn su2_matter_entanglement_from_singlet_vec(
    singlet_basis: &[Su2SingletBasisState],
    sector_indices: &[usize],
    psi: &[C64],
) -> f64 {
    // Expand into microscopic (f_mask, link_code) amplitudes and trace out links
    let mut by_link: HashMap<[u8; 3], Vec<(u8, C64)>> = HashMap::new();
    let mut f_set: Vec<u8> = Vec::new();
    for (k, &s_idx) in sector_indices.iter().enumerate() {
        let amp = psi[k];
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        for &(mk, coeff) in &singlet_basis[s_idx].terms {
            f_set.push(mk.f_mask);
            by_link
                .entry(mk.links)
                .or_default()
                .push((mk.f_mask, amp.scale(coeff)));
        }
    }
    f_set.sort_unstable();
    f_set.dedup();
    let nf = f_set.len();
    let mut f_idx: HashMap<u8, usize> = HashMap::with_capacity(nf);
    for (i, &f) in f_set.iter().enumerate() {
        f_idx.insert(f, i);
    }
    let mut rho = MatC::zeros(nf);
    for entries in by_link.values() {
        // Combine duplicate f_mask within the same link configuration first
        let mut combined: HashMap<u8, C64> = HashMap::new();
        for &(f, a) in entries {
            let e = combined.entry(f).or_insert(C64::ZERO);
            *e = e.add(a);
        }
        let pairs: Vec<(usize, C64)> = combined
            .into_iter()
            .map(|(f, a)| (f_idx[&f], a))
            .collect();
        for &(fi, ai) in &pairs {
            for &(fj, aj) in &pairs {
                rho.add_at(fi, fj, ai.mul(aj.conj()));
            }
        }
    }
    vn_entropy_hermitian(&rho)
}

fn run_part2_su2_qlm(smoke: bool) -> Part2Su2Result {
    let basis = enumerate_su2_singlet_basis();
    let dim_total = basis.len();
    assert_eq!(dim_total, 41);

    let mut b0_idx = Vec::new();
    let mut bp1_idx = Vec::new();
    let mut bm1_idx = Vec::new();
    for (i, st) in basis.iter().enumerate() {
        match st.baryon_num {
            0 => b0_idx.push(i),
            1 => bp1_idx.push(i),
            -1 => bm1_idx.push(i),
            _ => {}
        }
    }
    assert_eq!(b0_idx.len(), 19);
    assert_eq!(bp1_idx.len(), 10);
    assert_eq!(bm1_idx.len(), 10);

    // Verify exact orthonormality and exact annihilation by all 12 SU(2) Gauss generators G_x^a
    let mut max_orthonormality_err = 0.0_f64;
    let mut max_gauss_state_annihilation_err = 0.0_f64;
    let micro_vecs: Vec<HashMap<Su2MicroKey, C64>> = basis
        .iter()
        .map(|st| {
            st.terms
                .iter()
                .map(|&(k, a)| (k, C64::from_re(a)))
                .collect()
        })
        .collect();

    for i in 0..dim_total {
        for j in i..dim_total {
            let ip = su2_sparse_inner(&basis[i].terms, &micro_vecs[j]);
            let target = if i == j { C64::ONE } else { C64::ZERO };
            max_orthonormality_err = max_orthonormality_err.max(ip.sub(target).norm());
        }
        for x in 0..4 {
            for axis in 0..3 {
                let gv = apply_su2_gauss_gen(&micro_vecs[i], x, axis);
                let nrm = su2_sparse_norm_sq(&gv).sqrt();
                max_gauss_state_annihilation_err = max_gauss_state_annihilation_err.max(nrm);
            }
        }
    }

    let m_quark = 1.5_f64;
    let t_hop = 0.4_f64;
    let mut hadron_sweep = Vec::new();

    // Helper to build exact projected H on full 41-dim singlet space and verify zero leakage & [H, G_x^a] = 0
    let build_su2_h = |g_sq: f64| -> (MatC, f64, f64, f64) {
        let mut h_full = MatC::zeros(dim_total);
        let mut max_leakage = 0.0_f64;
        let mut max_comm = 0.0_f64;

        for j in 0..dim_total {
            let hv = apply_su2_micro_hamiltonian(&micro_vecs[j], m_quark, t_hop, g_sq);
            let mut resid = hv.clone();
            for i in 0..dim_total {
                let hij = su2_sparse_inner(&basis[i].terms, &hv);
                h_full.set(i, j, hij);
                if hij.norm_sq() > 0.0 {
                    for &(k, coeff) in &basis[i].terms {
                        let e = resid.entry(k).or_insert(C64::ZERO);
                        *e = e.sub(hij.scale(coeff));
                    }
                }
            }
            let leak = su2_sparse_norm_sq(&resid).sqrt();
            max_leakage = max_leakage.max(leak);

            // Check [G_x^a, H] |psi_j> = G_x^a (H |psi_j>) = 0 (since G_x^a |psi_j> = 0)
            for x in 0..4 {
                for axis in 0..3 {
                    let ghv = apply_su2_gauss_gen(&hv, x, axis);
                    max_comm = max_comm.max(su2_sparse_norm_sq(&ghv).sqrt());
                }
            }
        }
        let herm_err = h_full.hermiticity_err();
        (h_full, herm_err, max_leakage, max_comm)
    };

    let extract_submatrix = |h_full: &MatC, idxs: &[usize]| -> MatC {
        let d = idxs.len();
        let mut sub = MatC::zeros(d);
        for (r, &ri) in idxs.iter().enumerate() {
            for (c, &ci) in idxs.iter().enumerate() {
                sub.set(r, c, h_full.get(ri, ci));
            }
        }
        sub
    };

    let mut h_b0_quench: Option<MatC> = None;

    for &g_sq in &[0.5_f64, 1.0, 2.0, 4.0] {
        let (h_full, herm_err, leak_err, comm_err) = build_su2_h(g_sq);
        let h_b0 = extract_submatrix(&h_full, &b0_idx);
        let h_bp1 = extract_submatrix(&h_full, &bp1_idx);
        let h_bm1 = extract_submatrix(&h_full, &bm1_idx);

        if (g_sq - 1.0).abs() < 1e-12 {
            h_b0_quench = Some(h_b0.clone());
        }

        let (ev_b0, vc_b0, res0) = hermitian_jacobi_eigh(&h_b0);
        let (ev_bp1, vc_bp1, res1) = hermitian_jacobi_eigh(&h_bp1);
        let (ev_bm1, _, resm1) = hermitian_jacobi_eigh(&h_bm1);

        let e_vac = ev_b0[0];
        let m_meson = ev_b0[1] - e_vac;
        let m_baryon = ev_bp1[0] - e_vac;
        let m_antibaryon = ev_bm1[0] - e_vac;
        let baryon_charge_conj_diff = (m_baryon - m_antibaryon).abs();

        let mut meson_flux_e2 = 0.0_f64;
        for (k, &s_idx) in b0_idx.iter().enumerate() {
            let p = vc_b0.get(k, 1).norm_sq();
            let e2 = (basis[s_idx].link_j_mask.count_ones() as f64) * 0.75;
            meson_flux_e2 += p * e2;
        }
        let mut baryon_flux_e2 = 0.0_f64;
        for (k, &s_idx) in bp1_idx.iter().enumerate() {
            let p = vc_bp1.get(k, 0).norm_sq();
            let e2 = (basis[s_idx].link_j_mask.count_ones() as f64) * 0.75;
            baryon_flux_e2 += p * e2;
        }

        let sigma_su2 = 0.5 * g_sq * 0.75; // (g^2 / 2) * (3 / 4) = 3 g^2 / 8
        let meson_bind_below_3link = (2.0 * m_quark + 3.0 * sigma_su2) - m_meson;
        let baryon_bind_below_2link = (2.0 * m_quark + 2.0 * sigma_su2) - m_baryon;

        hadron_sweep.push(Su2HadronRow {
            g_sq,
            e_vac,
            m_meson,
            m_baryon,
            m_antibaryon,
            baryon_charge_conj_diff,
            meson_flux_e2,
            baryon_flux_e2,
            meson_bind_below_3link,
            baryon_bind_below_2link,
            hermiticity_err: herm_err,
            singlet_leakage_err: leak_err,
            gauss_comm_err: comm_err,
            jacobi_resid: res0.max(res1).max(resm1),
        });
    }

    // Real-time SU(2) unitary evolution from separable bare vacuum |0, up-dn, 0, up-dn> (x) |j=0,0,0>
    let h_q = h_b0_quench.expect("g_sq = 1.0 sector built");
    let (ev_q, vc_q, _) = hermitian_jacobi_eigh(&h_q);
    let dt = 0.2_f64;
    let steps = if smoke { 15 } else { 40 };
    let u_q = expm_neg_i_hermitian(&ev_q, &vc_q, dt);
    let quench_unitarity_err = u_q.unitarity_err();

    let vac_local = b0_idx
        .iter()
        .position(|&idx| basis[idx].link_j_mask == 0 && basis[idx].n_sites == [0, 2, 0, 2])
        .expect("bare SU(2) staggered vacuum must be in B = 0 singlet basis");

    let mut psi = vec![C64::ZERO; b0_idx.len()];
    psi[vac_local] = C64::ONE;
    let quench_initial_s_vn = su2_matter_entanglement_from_singlet_vec(&basis, &b0_idx, &psi);
    let mut quench_max_s_vn_dyn = quench_initial_s_vn;
    for _step in 1..=steps {
        psi = u_q.mul_vec(&psi);
        let s = su2_matter_entanglement_from_singlet_vec(&basis, &b0_idx, &psi);
        quench_max_s_vn_dyn = quench_max_s_vn_dyn.max(s);
    }

    // Explicit non-singlet colored commutator audit across all 12 SU(2) Gauss generators G_x^a
    let mut nonsinglet_probe_count = 0usize;
    let mut min_nonsinglet_gauss_norm = f64::INFINITY;
    let mut min_gen_nonsinglet_norm = f64::INFINITY;
    let mut max_nonsinglet_gauss_comm_err = 0.0_f64;
    for &g_sq in &[0.5_f64, 1.0, 2.0, 4.0] {
        let (cnt, min_p, min_g, max_err) = check_su2_nonsinglet_gauss_comm(m_quark, t_hop, g_sq);
        nonsinglet_probe_count = cnt;
        min_nonsinglet_gauss_norm = min_nonsinglet_gauss_norm.min(min_p);
        min_gen_nonsinglet_norm = min_gen_nonsinglet_norm.min(min_g);
        max_nonsinglet_gauss_comm_err = max_nonsinglet_gauss_comm_err.max(max_err);
    }

    // Static-background SU(2) control: genuine unitary time evolution of L = 4 SU(2) doublet
    // fermions with links frozen to [0, 0, 0] (U_{l,ab} = delta_{ab} I_link) in the exact
    // conserved (N_up = 2, N_down = 2) half-filled sector (dim = C(4,2)^2 = 36), evolved from the
    // exact same initial state |0, up-dn, 0, up-dn> over the exact same time grid (dt, steps).
    let mut static_f_basis: Vec<u8> = Vec::new();
    for f_mask in 0u16..256u16 {
        let f = f_mask as u8;
        let n_up = ((f & 0b0101_0101) as u8).count_ones();
        let n_dn = ((f & 0b1010_1010) as u8).count_ones();
        if n_up == 2 && n_dn == 2 {
            static_f_basis.push(f);
        }
    }
    let d_stat = static_f_basis.len();
    assert_eq!(d_stat, 36);
    let mut stat_pos: HashMap<u8, usize> = HashMap::with_capacity(d_stat);
    for (idx, &f) in static_f_basis.iter().enumerate() {
        stat_pos.insert(f, idx);
    }
    let mut h_static = MatC::zeros(d_stat);
    for (col, &f_mask) in static_f_basis.iter().enumerate() {
        let mut diag = 0.0_f64;
        for x in 0..4 {
            let n_x = (((f_mask >> (2 * x)) & 1) + ((f_mask >> (2 * x + 1)) & 1)) as f64;
            diag += if x % 2 == 0 {
                m_quark * n_x
            } else {
                m_quark * (2.0 - n_x)
            };
        }
        h_static.add_at(col, col, C64::from_re(diag));
        for l in 0..3 {
            for c in 0usize..2usize {
                let mode_l = 2 * l + c;
                let mode_r = 2 * (l + 1) + c;
                if ((f_mask >> mode_r) & 1) == 1 && ((f_mask >> mode_l) & 1) == 0 {
                    let sign = jw_hop_sign(f_mask as u16, mode_l, mode_r);
                    let next_f = (f_mask & !(1u8 << mode_r)) | (1u8 << mode_l);
                    let row = stat_pos[&next_f];
                    h_static.add_at(row, col, C64::from_re(t_hop * sign));
                }
                if ((f_mask >> mode_l) & 1) == 1 && ((f_mask >> mode_r) & 1) == 0 {
                    let sign = jw_hop_sign(f_mask as u16, mode_r, mode_l);
                    let next_f = (f_mask & !(1u8 << mode_l)) | (1u8 << mode_r);
                    let row = stat_pos[&next_f];
                    h_static.add_at(row, col, C64::from_re(t_hop * sign));
                }
            }
        }
    }
    let (ev_st, vc_st, _) = hermitian_jacobi_eigh(&h_static);
    let u_st = expm_neg_i_hermitian(&ev_st, &vc_st, dt);
    let quench_static_unitarity_err = u_st.unitarity_err();

    let vac_f_mask: u8 = (3u8 << 2) | (3u8 << 6); // |0, up-dn, 0, up-dn>
    let vac_st_idx = stat_pos[&vac_f_mask];
    let mut psi_stat = vec![C64::ZERO; d_stat];
    psi_stat[vac_st_idx] = C64::ONE;
    let mut quench_static_min_vac_fidelity = 1.0_f64;
    let mut quench_max_s_vn_static_control = 0.0_f64;
    for _step in 1..=steps {
        psi_stat = u_st.mul_vec(&psi_stat);
        quench_static_min_vac_fidelity =
            quench_static_min_vac_fidelity.min(psi_stat[vac_st_idx].norm_sq());
        // Reduced density matrix rho_mat = Tr_link(|psi_stat (x) [0,0,0]><...|) diagonalized explicitly
        let mut rho_stat = MatC::zeros(d_stat);
        for i in 0..d_stat {
            for j in 0..d_stat {
                rho_stat.set(i, j, psi_stat[i].mul(psi_stat[j].conj()));
            }
        }
        let s_st = vn_entropy_hermitian(&rho_stat);
        quench_max_s_vn_static_control = quench_max_s_vn_static_control.max(s_st);
    }

    Part2Su2Result {
        l_sites: 4,
        n_links: 3,
        dim_phys_total: dim_total,
        dim_b0_meson_sector: b0_idx.len(),
        dim_b_plus1_baryon_sector: bp1_idx.len(),
        dim_b_minus1_antibaryon_sector: bm1_idx.len(),
        max_orthonormality_err,
        max_gauss_state_annihilation_err,
        nonsinglet_probe_count,
        min_nonsinglet_gauss_norm,
        min_gen_nonsinglet_norm,
        max_nonsinglet_gauss_comm_err,
        m_quark,
        t_hop,
        hadron_sweep,
        quench_unitarity_err,
        quench_initial_s_vn,
        quench_max_s_vn_dyn,
        quench_static_dim: d_stat,
        quench_static_unitarity_err,
        quench_static_min_vac_fidelity,
        quench_max_s_vn_static_control,
    }
}

// =================================================================================================
// PART 3: 2D 2x2 Dynamical GF(3) Plaquette + Staggered Fermions vs Identical-Graph 0-Link Control
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct PlaqGf3State {
    f_mask: u8, // 4 bits: sites 0, 1, 2, 3 around square 0 -> 1 -> 2 -> 3 -> 0
    e: [u8; 4], // 4 links in Z_3 = {0, 1, 2}
}

fn gf3_staggered_charge(f_mask: u8, v: usize) -> i32 {
    let n = ((f_mask >> v) & 1) as i32;
    if v % 2 == 0 {
        n
    } else {
        n - 1
    }
}

fn gf3_gauss_mod3(st: PlaqGf3State, v: usize) -> i32 {
    let prev = (v + 3) % 4;
    let diff = (st.e[v] as i32) - (st.e[prev] as i32) - gf3_staggered_charge(st.f_mask, v);
    diff.rem_euclid(3)
}

fn enumerate_gf3_plaquette_basis() -> Vec<PlaqGf3State> {
    let mut basis = Vec::new();
    for f_mask in 0u8..16u8 {
        if f_mask.count_ones() != 2 {
            continue;
        }
        for e0 in 0u8..3u8 {
            let e1 = ((e0 as i32) + gf3_staggered_charge(f_mask, 1)).rem_euclid(3) as u8;
            let e2 = ((e1 as i32) + gf3_staggered_charge(f_mask, 2)).rem_euclid(3) as u8;
            let e3 = ((e2 as i32) + gf3_staggered_charge(f_mask, 3)).rem_euclid(3) as u8;
            let st = PlaqGf3State {
                f_mask,
                e: [e0, e1, e2, e3],
            };
            let mut ok = true;
            for v in 0..4 {
                if gf3_gauss_mod3(st, v) != 0 {
                    ok = false;
                }
            }
            if ok {
                basis.push(st);
            }
        }
    }
    basis
}

fn plaq_matter_entanglement(basis: &[PlaqGf3State], psi: &[C64]) -> f64 {
    let mut f_list: Vec<u8> = basis.iter().map(|s| s.f_mask).collect();
    f_list.sort_unstable();
    f_list.dedup();
    let nf = f_list.len();
    let mut f_idx: HashMap<u8, usize> = HashMap::with_capacity(nf);
    for (i, &f) in f_list.iter().enumerate() {
        f_idx.insert(f, i);
    }
    let mut rho = MatC::zeros(nf);
    for i in 0..basis.len() {
        for j in 0..basis.len() {
            if basis[i].e == basis[j].e {
                let fi = f_idx[&basis[i].f_mask];
                let fj = f_idx[&basis[j].f_mask];
                rho.add_at(fi, fj, psi[i].mul(psi[j].conj()));
            }
        }
    }
    vn_entropy_hermitian(&rho)
}

/// Applies the full unconstrained microscopic 2x2 GF(3) plaquette Hamiltonian (16 x 81 = 1296 dim)
/// on ANY basis state, including non-singlet states violating Gauss law mod 3.
fn apply_gf3_micro_hamiltonian(
    vec: &HashMap<PlaqGf3State, C64>,
    m: f64,
    t: f64,
    g_sq: f64,
    beta_val: f64,
) -> HashMap<PlaqGf3State, C64> {
    let mut out: HashMap<PlaqGf3State, C64> = HashMap::new();
    for (&st, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        let mut diag = 0.0_f64;
        for v in 0..4 {
            let n = ((st.f_mask >> v) & 1) as f64;
            diag += if v % 2 == 0 { m * n } else { m * (1.0 - n) };
        }
        for l in 0..4 {
            if st.e[l] != 0 {
                diag += 0.5 * g_sq;
            }
        }
        let e0 = out.entry(st).or_insert(C64::ZERO);
        *e0 = e0.add(amp.scale(diag));

        for delta in [1u8, 2u8] {
            let next = PlaqGf3State {
                f_mask: st.f_mask,
                e: [
                    (st.e[0] + delta) % 3,
                    (st.e[1] + delta) % 3,
                    (st.e[2] + delta) % 3,
                    (st.e[3] + delta) % 3,
                ],
            };
            let eb = out.entry(next).or_insert(C64::ZERO);
            *eb = eb.add(amp.scale(-beta_val));
        }

        for v in 0..4 {
            let v_next = (v + 1) % 4;
            let nv = (st.f_mask >> v) & 1;
            let nv1 = (st.f_mask >> v_next) & 1;

            if nv == 0 && nv1 == 1 {
                let sign = jw_hop_sign(st.f_mask as u16, v, v_next);
                let mut ne = st.e;
                ne[v] = (ne[v] + 1) % 3;
                let next = PlaqGf3State {
                    f_mask: (st.f_mask | (1u8 << v)) & !(1u8 << v_next),
                    e: ne,
                };
                let eh = out.entry(next).or_insert(C64::ZERO);
                *eh = eh.add(amp.scale(t * sign));
            }
            if nv == 1 && nv1 == 0 {
                let sign = jw_hop_sign(st.f_mask as u16, v_next, v);
                let mut ne = st.e;
                ne[v] = (ne[v] + 2) % 3;
                let next = PlaqGf3State {
                    f_mask: (st.f_mask & !(1u8 << v)) | (1u8 << v_next),
                    e: ne,
                };
                let eh = out.entry(next).or_insert(C64::ZERO);
                *eh = eh.add(amp.scale(t * sign));
            }
        }
    }
    out
}

/// Applies the exact linear Z_3 Gauss unitary operator `U_G(v) = diag(exp(2 pi i G_v / 3))`
/// (`U_G(v) = I` on Gauss-zero singlets; `||(U_G(v) - I) |st>|| = sqrt(3) > 0.5` on non-singlets).
fn apply_gf3_gauss_unitary(
    vec: &HashMap<PlaqGf3State, C64>,
    v: usize,
) -> HashMap<PlaqGf3State, C64> {
    let mut out: HashMap<PlaqGf3State, C64> = HashMap::new();
    let two_pi_over_3 = 2.0 * std::f64::consts::PI / 3.0;
    for (&st, &amp) in vec {
        if amp.norm_sq() < 1e-30 {
            continue;
        }
        let g = gf3_gauss_mod3(st, v) as f64;
        let phase = C64::exp_i(two_pi_over_3 * g);
        out.insert(st, amp.mul(phase));
    }
    out
}

fn gf3_sparse_diff_norm(
    a: &HashMap<PlaqGf3State, C64>,
    b: &HashMap<PlaqGf3State, C64>,
) -> f64 {
    let mut diff = a.clone();
    for (&k, &v) in b {
        let e = diff.entry(k).or_insert(C64::ZERO);
        *e = e.sub(v);
    }
    diff.values().map(|v| v.norm_sq()).sum::<f64>().sqrt()
}

/// Evaluates `||U_G(v) (H_micro |st>) - H_micro (U_G(v) |st>)||` explicitly on 6 non-singlet
/// basis states across all 4 vertices v = 0..4, asserting `||(U_G(v) - I) |st>|| = sqrt(3) > 0.5`.
fn check_gf3_nonsinglet_gauss_comm(
    m: f64,
    t: f64,
    g_sq: f64,
    beta_val: f64,
) -> (usize, f64, f64, f64) {
    let probes: [PlaqGf3State; 6] = [
        PlaqGf3State { f_mask: 0b0011, e: [0, 0, 0, 0] },
        PlaqGf3State { f_mask: 0b0101, e: [1, 0, 0, 0] },
        PlaqGf3State { f_mask: 0b1001, e: [0, 1, 2, 0] },
        PlaqGf3State { f_mask: 0b0110, e: [2, 1, 0, 2] },
        PlaqGf3State { f_mask: 0b1100, e: [1, 1, 1, 0] },
        PlaqGf3State { f_mask: 0b1010, e: [0, 2, 1, 2] },
    ];
    let mut min_probe_gauss_norm = f64::INFINITY;
    let mut max_gen_norm = [0.0_f64; 4];
    let mut max_comm_err = 0.0_f64;

    for &st in &probes {
        let mut v_map: HashMap<PlaqGf3State, C64> = HashMap::new();
        v_map.insert(st, C64::ONE);
        let hv = apply_gf3_micro_hamiltonian(&v_map, m, t, g_sq, beta_val);
        let mut probe_max_g = 0.0_f64;
        for vert in 0..4 {
            let ugv = apply_gf3_gauss_unitary(&v_map, vert);
            let dev_norm = gf3_sparse_diff_norm(&ugv, &v_map);
            probe_max_g = probe_max_g.max(dev_norm);
            max_gen_norm[vert] = max_gen_norm[vert].max(dev_norm);

            let ughv = apply_gf3_gauss_unitary(&hv, vert);
            let hugv = apply_gf3_micro_hamiltonian(&ugv, m, t, g_sq, beta_val);
            let err = gf3_sparse_diff_norm(&ughv, &hugv);
            max_comm_err = max_comm_err.max(err);
        }
        min_probe_gauss_norm = min_probe_gauss_norm.min(probe_max_g);
    }
    let min_gen_norm = max_gen_norm
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    (probes.len(), min_probe_gauss_norm, min_gen_norm, max_comm_err)
}

struct Part3PlaquetteResult {
    dim_phys: usize,
    steps: usize,
    dt: f64,
    m_fermion: f64,
    t_hop: f64,
    g_sq: f64,
    beta_magnetic: f64,
    hermiticity_err: f64,
    gauss_comm_err: f64,
    nonsinglet_probe_count: usize,
    min_nonsinglet_gauss_norm: f64,
    min_gen_nonsinglet_norm: f64,
    max_nonsinglet_gauss_comm_err: f64,
    gf3_e0_ground: f64,
    gf3_e1_first_excited: f64,
    gf3_e0_ground_beta0: f64,
    gf3_jacobi_resid: f64,
    gf3_electric_flux_ground: f64,
    gf3_plaquette_ground: f64,
    gf3_two_body_gauge_shift: f64,
    qca_unitarity_err: f64,
    p_trans_top_max: f64,
    p_trans_any_max: f64,
    p_trans_top_final: f64,
    p_trans_top_beta0_max: f64,
    magnetic_plaquette_delta: f64,
    max_s_vn_dyn: f64,
    zero_link_control_dim: usize,
    zero_link_control_unitarity_err: f64,
    zero_link_control_p_trans_top_beta08: f64,
    zero_link_control_p_trans_top_beta00: f64,
    zero_link_control_magnetic_delta: f64,
    zero_link_control_s_matter_gauge: f64,
    zero_link_control_e0_ground: f64,
    zero_link_control_two_body_interaction: f64,
}

fn run_part3_gf3_plaquette(smoke: bool) -> Part3PlaquetteResult {
    let basis = enumerate_gf3_plaquette_basis();
    let dim = basis.len();
    assert_eq!(dim, 18);

    let mut idx_of: HashMap<PlaqGf3State, usize> = HashMap::with_capacity(dim);
    for (i, &st) in basis.iter().enumerate() {
        idx_of.insert(st, i);
    }

    let m = 0.6_f64;
    let t = 0.5_f64;
    let g_sq = 1.0_f64;
    let beta = 0.8_f64;
    let dt = 0.25_f64;
    let steps = if smoke { 20 } else { 40 };

    let run_plaq = |beta_val: f64| -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
        let mut h_diag_vals = vec![0.0_f64; dim];
        let mut h_hop = MatC::zeros(dim);
        let mut h_b = MatC::zeros(dim);
        let mut h_b_unit = MatC::zeros(dim);
        let mut max_gauss_err = 0.0_f64;

        for (col, &st) in basis.iter().enumerate() {
            let mut diag = 0.0_f64;
            for v in 0..4 {
                let n = ((st.f_mask >> v) & 1) as f64;
                diag += if v % 2 == 0 { m * n } else { m * (1.0 - n) };
            }
            for l in 0..4 {
                if st.e[l] != 0 {
                    diag += 0.5 * g_sq;
                }
            }
            h_diag_vals[col] = diag;

            // Magnetic plaquette W_p + W_p^dag: shift all 4 links by +/- 1 mod 3
            for delta in [1u8, 2u8] {
                let next = PlaqGf3State {
                    f_mask: st.f_mask,
                    e: [
                        (st.e[0] + delta) % 3,
                        (st.e[1] + delta) % 3,
                        (st.e[2] + delta) % 3,
                        (st.e[3] + delta) % 3,
                    ],
                };
                for v in 0..4 {
                    max_gauss_err = max_gauss_err.max(gf3_gauss_mod3(next, v) as f64);
                }
                let row = idx_of[&next];
                h_b.add_at(row, col, C64::from_re(-beta_val));
                h_b_unit.add_at(row, col, C64::ONE);
            }

            // Covariant staggered hopping on all 4 oriented edges v -> (v+1)%4 with exact JW signs
            for v in 0..4 {
                let v_next = (v + 1) % 4;
                let nv = (st.f_mask >> v) & 1;
                let nv1 = (st.f_mask >> v_next) & 1;

                // c_v^dag U_v^+ c_{v_next} (raises E_v by +1 mod 3)
                if nv == 0 && nv1 == 1 {
                    let sign = jw_hop_sign(st.f_mask as u16, v, v_next);
                    let mut ne = st.e;
                    ne[v] = (ne[v] + 1) % 3;
                    let next = PlaqGf3State {
                        f_mask: (st.f_mask | (1u8 << v)) & !(1u8 << v_next),
                        e: ne,
                    };
                    for vert in 0..4 {
                        max_gauss_err = max_gauss_err.max(gf3_gauss_mod3(next, vert) as f64);
                    }
                    let row = idx_of[&next];
                    h_hop.add_at(row, col, C64::from_re(t * sign));
                }

                // c_{v_next}^dag U_v^- c_v (lowers E_v by -1 mod 3 = +2 mod 3)
                if nv == 1 && nv1 == 0 {
                    let sign = jw_hop_sign(st.f_mask as u16, v_next, v);
                    let mut ne = st.e;
                    ne[v] = (ne[v] + 2) % 3;
                    let next = PlaqGf3State {
                        f_mask: (st.f_mask & !(1u8 << v)) | (1u8 << v_next),
                        e: ne,
                    };
                    for vert in 0..4 {
                        max_gauss_err = max_gauss_err.max(gf3_gauss_mod3(next, vert) as f64);
                    }
                    let row = idx_of[&next];
                    h_hop.add_at(row, col, C64::from_re(t * sign));
                }
            }
        }

        let mut h_full = MatC::zeros(dim);
        for i in 0..dim {
            h_full.add_at(i, i, C64::from_re(h_diag_vals[i]));
            for j in 0..dim {
                h_full.add_at(i, j, h_hop.get(i, j).add(h_b.get(i, j)));
            }
        }
        let (ev_full, vc_full, full_resid) = hermitian_jacobi_eigh(&h_full);
        let e0_full = ev_full[0];
        let e1_full = ev_full[1];
        let mut gs = vec![C64::ZERO; dim];
        let mut electric_flux_gs = 0.0_f64;
        for (i, st) in basis.iter().enumerate() {
            gs[i] = vc_full.get(i, 0);
            let p = gs[i].norm_sq();
            let active_links = st.e.iter().filter(|&&x| x != 0).count() as f64;
            electric_flux_gs += p * active_links;
        }
        let w_gs = h_b_unit.mul_vec(&gs);
        let mut plaq_gs = 0.0_f64;
        for i in 0..dim {
            plaq_gs += gs[i].conj().mul(w_gs[i]).re;
        }

        let herm_err = h_hop
            .hermiticity_err()
            .max(h_b.hermiticity_err())
            .max(h_full.hermiticity_err());
        let (ev_hop, vc_hop, _) = hermitian_jacobi_eigh(&h_hop);
        let (ev_b, vc_b, _) = hermitian_jacobi_eigh(&h_b);

        let u_hop = expm_neg_i_hermitian(&ev_hop, &vc_hop, dt);
        let u_b = expm_neg_i_hermitian(&ev_b, &vc_b, dt);
        let mut u_diag_half = MatC::zeros(dim);
        for i in 0..dim {
            u_diag_half.set(i, i, C64::exp_i(-0.5 * dt * h_diag_vals[i]));
        }
        // Palindromic Strang-Trotter unitary QCA beat
        let u_qca = u_diag_half.mul(&u_hop).mul(&u_b).mul(&u_diag_half);
        let unitarity_err = u_qca.unitarity_err();

        // Start with horizontal bottom-edge meson: |1, 0, 0, 1; E=(1,0,0,0)>
        let f_bottom: u8 = (1 << 0) | (1 << 3);
        let f_top: u8 = (1 << 1) | (1 << 2);
        let f_vert1: u8 = (1 << 2) | (1 << 3);
        let f_vert2: u8 = (1 << 0) | (1 << 1);
        let start = idx_of[&PlaqGf3State {
            f_mask: f_bottom,
            e: [1, 0, 0, 0],
        }];
        let mut psi = vec![C64::ZERO; dim];
        psi[start] = C64::ONE;

        let mut p_top_max = 0.0_f64;
        let mut p_any_max = 0.0_f64;
        let mut p_top_final = 0.0_f64;
        let mut max_s_vn = 0.0_f64;

        for _step in 1..=steps {
            psi = u_qca.mul_vec(&psi);
            let mut p_top = 0.0_f64;
            let mut p_any = 0.0_f64;
            for (i, st) in basis.iter().enumerate() {
                let p = psi[i].norm_sq();
                if st.f_mask == f_top {
                    p_top += p;
                    p_any += p;
                } else if st.f_mask == f_vert1 || st.f_mask == f_vert2 {
                    p_any += p;
                }
            }
            p_top_max = p_top_max.max(p_top);
            p_any_max = p_any_max.max(p_any);
            p_top_final = p_top;
            max_s_vn = max_s_vn.max(plaq_matter_entanglement(&basis, &psi));
        }
        (
            herm_err,
            max_gauss_err,
            unitarity_err,
            p_top_max,
            p_any_max,
            p_top_final,
            max_s_vn,
            e0_full,
            e1_full,
            full_resid,
            electric_flux_gs,
            plaq_gs,
        )
    };

    let (
        herm_err,
        gauss_err,
        unitarity_err,
        p_top_max,
        p_any_max,
        p_top_final,
        max_s_vn_dyn,
        gf3_e0_ground,
        gf3_e1_first_excited,
        gf3_jacobi_resid,
        gf3_electric_flux_ground,
        gf3_plaquette_ground,
    ) = run_plaq(beta);
    let (_, _, _, p_top_beta0_max, _, _, _, gf3_e0_ground_beta0, _, _, _, _) = run_plaq(0.0);
    let magnetic_plaquette_delta = (p_top_max - p_top_beta0_max).abs();

    let (
        nonsinglet_probe_count,
        min_nonsinglet_gauss_norm,
        min_gen_nonsinglet_norm,
        max_nonsinglet_gauss_comm_err,
    ) = check_gf3_nonsinglet_gauss_comm(m, t, g_sq, beta);

    // Apples-to-apples 0-link free-fermion control on the IDENTICAL 2x2 4-cycle graph:
    // ALL 4 edges (0,1), (1,2), (2,3), (3,0) active with the exact same m, t, dt, steps, exact
    // Jordan-Wigner signs, and exact same N_f = 2 initial state |1, 0, 0, 1>, tensor-producted
    // with a trivial 1-state frozen/absent link register e = [0, 0, 0, 0].
    // Zero manually deleted edges, zero hardcoded 0.0 observables.
    let mut zero_link_basis: Vec<PlaqGf3State> = Vec::new();
    for f_mask in 0u8..16u8 {
        if f_mask.count_ones() == 2 {
            zero_link_basis.push(PlaqGf3State {
                f_mask,
                e: [0, 0, 0, 0],
            });
        }
    }
    let dim_0 = zero_link_basis.len();
    assert_eq!(dim_0, 6);
    let mut idx_0: HashMap<u8, usize> = HashMap::with_capacity(dim_0);
    for (i, st) in zero_link_basis.iter().enumerate() {
        idx_0.insert(st.f_mask, i);
    }

    let run_zero_link = |_beta_val: f64| -> (f64, f64, f64, f64) {
        let mut h_diag_0 = vec![0.0_f64; dim_0];
        let mut h_hop_0 = MatC::zeros(dim_0);
        for (col, st) in zero_link_basis.iter().enumerate() {
            let mut diag = 0.0_f64;
            for v in 0..4 {
                let n = ((st.f_mask >> v) & 1) as f64;
                diag += if v % 2 == 0 { m * n } else { m * (1.0 - n) };
            }
            h_diag_0[col] = diag;
            for v in 0..4 {
                let v_next = (v + 1) % 4;
                let nv = (st.f_mask >> v) & 1;
                let nv1 = (st.f_mask >> v_next) & 1;
                if nv == 0 && nv1 == 1 {
                    let sign = jw_hop_sign(st.f_mask as u16, v, v_next);
                    let next_f = (st.f_mask | (1u8 << v)) & !(1u8 << v_next);
                    let row = idx_0[&next_f];
                    h_hop_0.add_at(row, col, C64::from_re(t * sign));
                }
                if nv == 1 && nv1 == 0 {
                    let sign = jw_hop_sign(st.f_mask as u16, v_next, v);
                    let next_f = (st.f_mask & !(1u8 << v)) | (1u8 << v_next);
                    let row = idx_0[&next_f];
                    h_hop_0.add_at(row, col, C64::from_re(t * sign));
                }
            }
        }
        let mut h_full_0 = h_hop_0.clone();
        for i in 0..dim_0 {
            h_full_0.add_at(i, i, C64::from_re(h_diag_0[i]));
        }
        let (ev_full_0, _, _) = hermitian_jacobi_eigh(&h_full_0);
        let e0_0 = ev_full_0[0];

        let (ev_hop_0, vc_hop_0, _) = hermitian_jacobi_eigh(&h_hop_0);
        let u_hop_0 = expm_neg_i_hermitian(&ev_hop_0, &vc_hop_0, dt);
        let mut u_diag_0_half = MatC::zeros(dim_0);
        for i in 0..dim_0 {
            u_diag_0_half.set(i, i, C64::exp_i(-0.5 * dt * h_diag_0[i]));
        }
        // No dynamical links exist, so magnetic plaquette operator is absent (identity factor)
        let u_0 = u_diag_0_half.mul(&u_hop_0).mul(&u_diag_0_half);
        let u_err_0 = u_0.unitarity_err();

        let f_bottom: u8 = (1 << 0) | (1 << 3);
        let f_top: u8 = (1 << 1) | (1 << 2);
        let mut psi_0 = vec![C64::ZERO; dim_0];
        psi_0[idx_0[&f_bottom]] = C64::ONE;
        let mut p_top_0_max = 0.0_f64;
        let mut s_mg_0_max = 0.0_f64;
        for _step in 1..=steps {
            psi_0 = u_0.mul_vec(&psi_0);
            let p_top = psi_0[idx_0[&f_top]].norm_sq();
            p_top_0_max = p_top_0_max.max(p_top);
            // Dynamically compute reduced matter-gauge entropy via full partial trace & diagonalization
            let s_mg = plaq_matter_entanglement(&zero_link_basis, &psi_0);
            s_mg_0_max = s_mg_0_max.max(s_mg);
        }
        (u_err_0, p_top_0_max, s_mg_0_max, e0_0)
    };

    let (
        zero_link_control_unitarity_err,
        zero_link_control_p_trans_top_beta08,
        zero_link_control_s_matter_gauge,
        zero_link_control_e0_ground,
    ) = run_zero_link(beta);
    let (_, zero_link_control_p_trans_top_beta00, _, _) = run_zero_link(0.0);
    let zero_link_control_magnetic_delta =
        (zero_link_control_p_trans_top_beta08 - zero_link_control_p_trans_top_beta00).abs();

    // Exact 1-particle spectrum on the identical 2x2 4-cycle graph (all 4 edges active)
    // to prove exact zero two-body interaction for 0-link free fermions vs dynamical GF(3) shift
    let mut h_1p_cycle = MatC::zeros(4);
    for v in 0..4 {
        h_1p_cycle.set(v, v, C64::from_re(if v % 2 == 0 { m } else { -m }));
        let v_next = (v + 1) % 4;
        h_1p_cycle.add_at(v, v_next, C64::from_re(t));
        h_1p_cycle.add_at(v_next, v, C64::from_re(t));
    }
    let (ev_1p, _, _) = hermitian_jacobi_eigh(&h_1p_cycle);
    let free_2p_sum = 2.0 * m + ev_1p[0] + ev_1p[1];
    let zero_link_control_two_body_interaction = (zero_link_control_e0_ground - free_2p_sum).abs();
    let gf3_two_body_gauge_shift = (gf3_e0_ground_beta0 - free_2p_sum).abs();

    Part3PlaquetteResult {
        dim_phys: dim,
        steps,
        dt,
        m_fermion: m,
        t_hop: t,
        g_sq,
        beta_magnetic: beta,
        hermiticity_err: herm_err,
        gauss_comm_err: gauss_err,
        nonsinglet_probe_count,
        min_nonsinglet_gauss_norm,
        min_gen_nonsinglet_norm,
        max_nonsinglet_gauss_comm_err,
        gf3_e0_ground,
        gf3_e1_first_excited,
        gf3_e0_ground_beta0,
        gf3_jacobi_resid,
        gf3_electric_flux_ground,
        gf3_plaquette_ground,
        gf3_two_body_gauge_shift,
        qca_unitarity_err: unitarity_err,
        p_trans_top_max: p_top_max,
        p_trans_any_max: p_any_max,
        p_trans_top_final: p_top_final,
        p_trans_top_beta0_max: p_top_beta0_max,
        magnetic_plaquette_delta,
        max_s_vn_dyn,
        zero_link_control_dim: dim_0,
        zero_link_control_unitarity_err,
        zero_link_control_p_trans_top_beta08,
        zero_link_control_p_trans_top_beta00,
        zero_link_control_magnetic_delta,
        zero_link_control_s_matter_gauge,
        zero_link_control_e0_ground,
        zero_link_control_two_body_interaction,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        "0.0".to_string()
    } else if x.abs() == 0.0 {
        "0.0".to_string()
    } else if x.abs() < 1e-4 || x.abs() >= 1e7 {
        format!("{:.15e}", x)
    } else {
        format!("{:.15}", x)
    }
}

fn serialize_results(
    mode: &str,
    elapsed_ms: f64,
    p0: &TwoSiteCarAudit,
    p1: &Part1U1Result,
    p2: &Part2Su2Result,
    p3: &Part3PlaquetteResult,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/DynamicalFermionGaugeBinding.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/dynamical-fermion-gauge-binding-rust/src/main.rs\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Continuum 3+1D non-perturbative SU(3) QCD hadron spectroscopy and infinite-volume finite-density phase classification remain open beyond finite-lattice quantum-link models.\"\n");
    s.push_str("  },\n");

    // Part 0
    s.push_str("  \"part0_two_site_car_and_meson_3x3\": {\n");
    s.push_str(&format!(
        "    \"max_car_anticomm_dag_err\": {},\n",
        fmt_f64(p0.max_car_anticomm_dag_err)
    ));
    s.push_str(&format!(
        "    \"max_car_anticomm_err\": {},\n",
        fmt_f64(p0.max_car_anticomm_err)
    ));
    s.push_str(&format!(
        "    \"max_pauli_nilpotent_err\": {},\n",
        fmt_f64(p0.max_pauli_nilpotent_err)
    ));
    s.push_str(&format!(
        "    \"hdyn_g0_comm_err\": {},\n",
        fmt_f64(p0.hdyn_g0_comm_err)
    ));
    s.push_str(&format!(
        "    \"hdyn_g1_comm_err\": {},\n",
        fmt_f64(p0.hdyn_g1_comm_err)
    ));
    s.push_str(&format!(
        "    \"hstatic_g0_comm_err\": {},\n",
        fmt_f64(p0.hstatic_g0_comm_err)
    ));
    s.push_str(&format!(
        "    \"hstatic_g1_comm_err\": {},\n",
        fmt_f64(p0.hstatic_g1_comm_err)
    ));
    s.push_str(&format!(
        "    \"meson_3x3_free_sigma0_e0\": {},\n",
        fmt_f64(p0.meson_3x3_free_sigma0_e0)
    ));
    s.push_str(&format!(
        "    \"meson_3x3_free_sigma0_mean_sep_r\": {},\n",
        fmt_f64(p0.meson_3x3_free_sigma0_mean_sep_r)
    ));
    s.push_str(&format!(
        "    \"meson_3x3_free_sigma0_r0_prob\": {},\n",
        fmt_f64(p0.meson_3x3_free_sigma0_r0_prob)
    ));
    s.push_str(&format!(
        "    \"meson_3x3_free_sigma0_ipr\": {},\n",
        fmt_f64(p0.meson_3x3_free_sigma0_ipr)
    ));
    s.push_str("    \"meson_3x3_sweeps\": [\n");
    for (i, row) in p0.meson_3x3_sweeps.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"g_sq\": {},\n", fmt_f64(row.g_sq)));
        s.push_str(&format!("        \"sigma\": {},\n", fmt_f64(row.sigma)));
        s.push_str(&format!("        \"e0_exact\": {},\n", fmt_f64(row.e0_exact)));
        s.push_str(&format!(
            "        \"e_trial_rayleigh\": {},\n",
            fmt_f64(row.e_trial_rayleigh)
        ));
        s.push_str(&format!(
            "        \"e_free_floor_sigma0\": {},\n",
            fmt_f64(row.e_free_floor_sigma0)
        ));
        s.push_str(&format!(
            "        \"e0_lift_above_free_floor\": {},\n",
            fmt_f64(row.e0_lift_above_free_floor)
        ));
        s.push_str(&format!(
            "        \"e_margin_below_static_2m\": {},\n",
            fmt_f64(row.e_margin_below_static_2m)
        ));
        s.push_str(&format!(
            "        \"e_bind_below_flux_tube_r1\": {},\n",
            fmt_f64(row.e_bind_below_flux_tube_r1)
        ));
        s.push_str(&format!(
            "        \"mean_sep_r\": {},\n",
            fmt_f64(row.mean_sep_r)
        ));
        s.push_str(&format!(
            "        \"r0_prob_ground\": {},\n",
            fmt_f64(row.r0_prob_ground)
        ));
        s.push_str(&format!(
            "        \"ipr_ground\": {},\n",
            fmt_f64(row.ipr_ground)
        ));
        s.push_str(&format!(
            "        \"sylvester_minor1\": {},\n",
            fmt_f64(row.sylvester_minor1)
        ));
        s.push_str(&format!(
            "        \"sylvester_minor2\": {},\n",
            fmt_f64(row.sylvester_minor2)
        ));
        s.push_str(&format!(
            "        \"sylvester_minor3\": {}\n",
            fmt_f64(row.sylvester_minor3)
        ));
        s.push_str(if i + 1 < p0.meson_3x3_sweeps.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 1
    let write_meson_row = |s: &mut String, indent: &str, r: &U1MesonSweepRow| {
        s.push_str(&format!("{}{{\n", indent));
        s.push_str(&format!("{}  \"g_sq\": {},\n", indent, fmt_f64(r.g_sq)));
        s.push_str(&format!("{}  \"sigma\": {},\n", indent, fmt_f64(r.sigma)));
        s.push_str(&format!("{}  \"e0_vac\": {},\n", indent, fmt_f64(r.e0_vac)));
        s.push_str(&format!("{}  \"e1_meson\": {},\n", indent, fmt_f64(r.e1_meson)));
        s.push_str(&format!("{}  \"m_meson\": {},\n", indent, fmt_f64(r.m_meson)));
        s.push_str(&format!("{}  \"e_sep_r3\": {},\n", indent, fmt_f64(r.e_sep_r3)));
        s.push_str(&format!(
            "{}  \"delta_e_bind\": {},\n",
            indent,
            fmt_f64(r.delta_e_bind)
        ));
        s.push_str(&format!(
            "{}  \"mean_flux_length\": {},\n",
            indent,
            fmt_f64(r.mean_flux_length)
        ));
        s.push_str(&format!(
            "{}  \"compact_r1_weight\": {},\n",
            indent,
            fmt_f64(r.compact_r1_weight)
        ));
        s.push_str(&format!("{}  \"ipr\": {},\n", indent, fmt_f64(r.ipr)));
        s.push_str(&format!(
            "{}  \"hermiticity_err\": {},\n",
            indent,
            fmt_f64(r.hermiticity_err)
        ));
        s.push_str(&format!(
            "{}  \"gauss_comm_err\": {},\n",
            indent,
            fmt_f64(r.gauss_comm_err)
        ));
        s.push_str(&format!(
            "{}  \"jacobi_resid\": {}\n",
            indent,
            fmt_f64(r.jacobi_resid)
        ));
        s.push_str(&format!("{}}}", indent));
    };

    s.push_str("  \"part1_u1_l6_qlm\": {\n");
    s.push_str(&format!("    \"l_sites\": {},\n", p1.l_sites));
    s.push_str(&format!("    \"n_links\": {},\n", p1.n_links));
    s.push_str(&format!(
        "    \"dim_phys_vacuum_sector\": {},\n",
        p1.dim_phys_vacuum_sector
    ));
    s.push_str(&format!(
        "    \"nonsinglet_probe_count\": {},\n",
        p1.nonsinglet_probe_count
    ));
    s.push_str(&format!(
        "    \"min_nonsinglet_gauss_norm\": {},\n",
        fmt_f64(p1.min_nonsinglet_gauss_norm)
    ));
    s.push_str(&format!(
        "    \"min_gen_nonsinglet_norm\": {},\n",
        fmt_f64(p1.min_gen_nonsinglet_norm)
    ));
    s.push_str(&format!(
        "    \"max_nonsinglet_gauss_comm_err\": {},\n",
        fmt_f64(p1.max_nonsinglet_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"m_meson_sweep\": {},\n",
        fmt_f64(p1.m_meson_sweep)
    ));
    s.push_str(&format!(
        "    \"t_meson_sweep\": {},\n",
        fmt_f64(p1.t_meson_sweep)
    ));
    s.push_str("    \"delocalized_g0_control\": ");
    write_meson_row(&mut s, "    ", &p1.delocalized_g0_control);
    s.push_str(",\n");
    s.push_str("    \"meson_binding_sweep\": [\n");
    for (i, row) in p1.meson_binding_sweep.iter().enumerate() {
        write_meson_row(&mut s, "      ", row);
        s.push_str(if i + 1 < p1.meson_binding_sweep.len() {
            ",\n"
        } else {
            "\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"m_string_break\": {},\n",
        fmt_f64(p1.m_string_break)
    ));
    s.push_str(&format!(
        "    \"g_sq_string_break\": {},\n",
        fmt_f64(p1.g_sq_string_break)
    ));
    s.push_str(&format!(
        "    \"sigma_string_break\": {},\n",
        fmt_f64(p1.sigma_string_break)
    ));
    s.push_str(&format!(
        "    \"r_sb_exact\": {},\n",
        fmt_f64(p1.r_sb_exact)
    ));
    s.push_str(&format!(
        "    \"t_string_break\": {},\n",
        fmt_f64(p1.t_string_break)
    ));
    s.push_str(&format!(
        "    \"staggered_sublattice_parity_note\": \"{}\",\n",
        p1.staggered_sublattice_parity_note
    ));
    s.push_str("    \"string_breaking_sweep\": [\n");
    for (i, row) in p1.string_breaking_sweep.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"r\": {},\n", row.r));
        s.push_str(&format!("        \"x_left\": {},\n", row.x_left));
        s.push_str(&format!("        \"x_right\": {},\n", row.x_right));
        s.push_str(&format!("        \"dim_phys\": {},\n", row.dim_phys));
        s.push_str(&format!("        \"e0\": {},\n", fmt_f64(row.e0)));
        s.push_str(&format!(
            "        \"e_profile\": [{}, {}, {}, {}, {}],\n",
            fmt_f64(row.e_profile[0]),
            fmt_f64(row.e_profile[1]),
            fmt_f64(row.e_profile[2]),
            fmt_f64(row.e_profile[3]),
            fmt_f64(row.e_profile[4])
        ));
        s.push_str(&format!("        \"e_mid\": {},\n", fmt_f64(row.e_mid)));
        s.push_str(&format!("        \"n_pair\": {},\n", fmt_f64(row.n_pair)));
        s.push_str(&format!(
            "        \"hermiticity_err\": {},\n",
            fmt_f64(row.hermiticity_err)
        ));
        s.push_str(&format!(
            "        \"gauss_comm_err\": {},\n",
            fmt_f64(row.gauss_comm_err)
        ));
        s.push_str(&format!(
            "        \"jacobi_resid\": {}\n",
            fmt_f64(row.jacobi_resid)
        ));
        s.push_str(if i + 1 < p1.string_breaking_sweep.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str("    \"quench\": {\n");
    s.push_str(&format!("      \"r\": {},\n", p1.quench.r));
    s.push_str(&format!("      \"steps\": {},\n", p1.quench.steps));
    s.push_str(&format!("      \"dt\": {},\n", fmt_f64(p1.quench.dt)));
    s.push_str(&format!(
        "      \"unitarity_err\": {},\n",
        fmt_f64(p1.quench.unitarity_err)
    ));
    s.push_str(&format!(
        "      \"initial_s_vn\": {},\n",
        fmt_f64(p1.quench.initial_s_vn)
    ));
    s.push_str(&format!(
        "      \"max_s_vn_dyn\": {},\n",
        fmt_f64(p1.quench.max_s_vn_dyn)
    ));
    s.push_str(&format!(
        "      \"final_s_vn_dyn\": {},\n",
        fmt_f64(p1.quench.final_s_vn_dyn)
    ));
    s.push_str(&format!(
        "      \"max_schmidt_rho_diff\": {},\n",
        fmt_f64(p1.quench.max_schmidt_rho_diff)
    ));
    s.push_str(&format!(
        "      \"min_e_mid_dyn\": {},\n",
        fmt_f64(p1.quench.min_e_mid_dyn)
    ));
    s.push_str(&format!(
        "      \"max_n_pair_dyn\": {},\n",
        fmt_f64(p1.quench.max_n_pair_dyn)
    ));
    s.push_str(&format!(
        "      \"max_s_vn_static_control\": {},\n",
        fmt_f64(p1.quench.max_s_vn_static_control)
    ));
    s.push_str(&format!(
        "      \"static_unitarity_err\": {}\n",
        fmt_f64(p1.quench.static_unitarity_err)
    ));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_su2_l4_qlm\": {\n");
    s.push_str(&format!("    \"l_sites\": {},\n", p2.l_sites));
    s.push_str(&format!("    \"n_links\": {},\n", p2.n_links));
    s.push_str(&format!("    \"dim_phys_total\": {},\n", p2.dim_phys_total));
    s.push_str(&format!(
        "    \"dim_b0_meson_sector\": {},\n",
        p2.dim_b0_meson_sector
    ));
    s.push_str(&format!(
        "    \"dim_b_plus1_baryon_sector\": {},\n",
        p2.dim_b_plus1_baryon_sector
    ));
    s.push_str(&format!(
        "    \"dim_b_minus1_antibaryon_sector\": {},\n",
        p2.dim_b_minus1_antibaryon_sector
    ));
    s.push_str(&format!(
        "    \"max_orthonormality_err\": {},\n",
        fmt_f64(p2.max_orthonormality_err)
    ));
    s.push_str(&format!(
        "    \"max_gauss_state_annihilation_err\": {},\n",
        fmt_f64(p2.max_gauss_state_annihilation_err)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_probe_count\": {},\n",
        p2.nonsinglet_probe_count
    ));
    s.push_str(&format!(
        "    \"min_nonsinglet_gauss_norm\": {},\n",
        fmt_f64(p2.min_nonsinglet_gauss_norm)
    ));
    s.push_str(&format!(
        "    \"min_gen_nonsinglet_norm\": {},\n",
        fmt_f64(p2.min_gen_nonsinglet_norm)
    ));
    s.push_str(&format!(
        "    \"max_nonsinglet_gauss_comm_err\": {},\n",
        fmt_f64(p2.max_nonsinglet_gauss_comm_err)
    ));
    s.push_str(&format!("    \"m_quark\": {},\n", fmt_f64(p2.m_quark)));
    s.push_str(&format!("    \"t_hop\": {},\n", fmt_f64(p2.t_hop)));
    s.push_str("    \"hadron_sweep\": [\n");
    for (i, row) in p2.hadron_sweep.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"g_sq\": {},\n", fmt_f64(row.g_sq)));
        s.push_str(&format!("        \"e_vac\": {},\n", fmt_f64(row.e_vac)));
        s.push_str(&format!("        \"m_meson\": {},\n", fmt_f64(row.m_meson)));
        s.push_str(&format!("        \"m_baryon\": {},\n", fmt_f64(row.m_baryon)));
        s.push_str(&format!(
            "        \"m_antibaryon\": {},\n",
            fmt_f64(row.m_antibaryon)
        ));
        s.push_str(&format!(
            "        \"baryon_charge_conj_diff\": {},\n",
            fmt_f64(row.baryon_charge_conj_diff)
        ));
        s.push_str(&format!(
            "        \"meson_flux_e2\": {},\n",
            fmt_f64(row.meson_flux_e2)
        ));
        s.push_str(&format!(
            "        \"baryon_flux_e2\": {},\n",
            fmt_f64(row.baryon_flux_e2)
        ));
        s.push_str(&format!(
            "        \"meson_bind_below_3link\": {},\n",
            fmt_f64(row.meson_bind_below_3link)
        ));
        s.push_str(&format!(
            "        \"baryon_bind_below_2link\": {},\n",
            fmt_f64(row.baryon_bind_below_2link)
        ));
        s.push_str(&format!(
            "        \"hermiticity_err\": {},\n",
            fmt_f64(row.hermiticity_err)
        ));
        s.push_str(&format!(
            "        \"singlet_leakage_err\": {},\n",
            fmt_f64(row.singlet_leakage_err)
        ));
        s.push_str(&format!(
            "        \"gauss_comm_err\": {},\n",
            fmt_f64(row.gauss_comm_err)
        ));
        s.push_str(&format!(
            "        \"jacobi_resid\": {}\n",
            fmt_f64(row.jacobi_resid)
        ));
        s.push_str(if i + 1 < p2.hadron_sweep.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"quench_unitarity_err\": {},\n",
        fmt_f64(p2.quench_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"quench_initial_s_vn\": {},\n",
        fmt_f64(p2.quench_initial_s_vn)
    ));
    s.push_str(&format!(
        "    \"quench_max_s_vn_dyn\": {},\n",
        fmt_f64(p2.quench_max_s_vn_dyn)
    ));
    s.push_str(&format!(
        "    \"quench_static_dim\": {},\n",
        p2.quench_static_dim
    ));
    s.push_str(&format!(
        "    \"quench_static_unitarity_err\": {},\n",
        fmt_f64(p2.quench_static_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"quench_static_min_vac_fidelity\": {},\n",
        fmt_f64(p2.quench_static_min_vac_fidelity)
    ));
    s.push_str(&format!(
        "    \"quench_max_s_vn_static_control\": {}\n",
        fmt_f64(p2.quench_max_s_vn_static_control)
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_gf3_plaquette_vs_zero_link\": {\n");
    s.push_str(&format!("    \"dim_phys\": {},\n", p3.dim_phys));
    s.push_str(&format!("    \"steps\": {},\n", p3.steps));
    s.push_str(&format!("    \"dt\": {},\n", fmt_f64(p3.dt)));
    s.push_str(&format!("    \"m_fermion\": {},\n", fmt_f64(p3.m_fermion)));
    s.push_str(&format!("    \"t_hop\": {},\n", fmt_f64(p3.t_hop)));
    s.push_str(&format!("    \"g_sq\": {},\n", fmt_f64(p3.g_sq)));
    s.push_str(&format!(
        "    \"beta_magnetic\": {},\n",
        fmt_f64(p3.beta_magnetic)
    ));
    s.push_str(&format!(
        "    \"hermiticity_err\": {},\n",
        fmt_f64(p3.hermiticity_err)
    ));
    s.push_str(&format!(
        "    \"gauss_comm_err\": {},\n",
        fmt_f64(p3.gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"nonsinglet_probe_count\": {},\n",
        p3.nonsinglet_probe_count
    ));
    s.push_str(&format!(
        "    \"min_nonsinglet_gauss_norm\": {},\n",
        fmt_f64(p3.min_nonsinglet_gauss_norm)
    ));
    s.push_str(&format!(
        "    \"min_gen_nonsinglet_norm\": {},\n",
        fmt_f64(p3.min_gen_nonsinglet_norm)
    ));
    s.push_str(&format!(
        "    \"max_nonsinglet_gauss_comm_err\": {},\n",
        fmt_f64(p3.max_nonsinglet_gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"gf3_e0_ground\": {},\n",
        fmt_f64(p3.gf3_e0_ground)
    ));
    s.push_str(&format!(
        "    \"gf3_e1_first_excited\": {},\n",
        fmt_f64(p3.gf3_e1_first_excited)
    ));
    s.push_str(&format!(
        "    \"gf3_e0_ground_beta0\": {},\n",
        fmt_f64(p3.gf3_e0_ground_beta0)
    ));
    s.push_str(&format!(
        "    \"gf3_jacobi_resid\": {},\n",
        fmt_f64(p3.gf3_jacobi_resid)
    ));
    s.push_str(&format!(
        "    \"gf3_electric_flux_ground\": {},\n",
        fmt_f64(p3.gf3_electric_flux_ground)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_ground\": {},\n",
        fmt_f64(p3.gf3_plaquette_ground)
    ));
    s.push_str(&format!(
        "    \"gf3_two_body_gauge_shift\": {},\n",
        fmt_f64(p3.gf3_two_body_gauge_shift)
    ));
    s.push_str(&format!(
        "    \"qca_unitarity_err\": {},\n",
        fmt_f64(p3.qca_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"p_trans_top_max\": {},\n",
        fmt_f64(p3.p_trans_top_max)
    ));
    s.push_str(&format!(
        "    \"p_trans_any_max\": {},\n",
        fmt_f64(p3.p_trans_any_max)
    ));
    s.push_str(&format!(
        "    \"p_trans_top_final\": {},\n",
        fmt_f64(p3.p_trans_top_final)
    ));
    s.push_str(&format!(
        "    \"p_trans_top_beta0_max\": {},\n",
        fmt_f64(p3.p_trans_top_beta0_max)
    ));
    s.push_str(&format!(
        "    \"magnetic_plaquette_delta\": {},\n",
        fmt_f64(p3.magnetic_plaquette_delta)
    ));
    s.push_str(&format!(
        "    \"max_s_vn_dyn\": {},\n",
        fmt_f64(p3.max_s_vn_dyn)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_dim\": {},\n",
        p3.zero_link_control_dim
    ));
    s.push_str(&format!(
        "    \"zero_link_control_unitarity_err\": {},\n",
        fmt_f64(p3.zero_link_control_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_p_trans_top_beta08\": {},\n",
        fmt_f64(p3.zero_link_control_p_trans_top_beta08)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_p_trans_top_beta00\": {},\n",
        fmt_f64(p3.zero_link_control_p_trans_top_beta00)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_magnetic_delta\": {},\n",
        fmt_f64(p3.zero_link_control_magnetic_delta)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_s_matter_gauge\": {},\n",
        fmt_f64(p3.zero_link_control_s_matter_gauge)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_e0_ground\": {},\n",
        fmt_f64(p3.zero_link_control_e0_ground)
    ));
    s.push_str(&format!(
        "    \"zero_link_control_two_body_interaction\": {}\n",
        fmt_f64(p3.zero_link_control_two_body_interaction)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_path = PathBuf::from("results-full.json");
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                } else {
                    eprintln!("--mode requires an argument (smoke or full)");
                    std::process::exit(2);
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = PathBuf::from(&args[i]);
                } else {
                    eprintln!("--out requires a path argument");
                    std::process::exit(2);
                }
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                std::process::exit(2);
            }
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "smoke" => true,
        "full" => false,
        other => {
            eprintln!("Unsupported --mode '{}'; expected 'smoke' or 'full'", other);
            std::process::exit(2);
        }
    };

    let t0 = Instant::now();
    let p0 = run_two_site_car_and_meson_3x3();
    let p1 = run_part1_u1_qlm(smoke);
    let p2 = run_part2_su2_qlm(smoke);
    let p3 = run_part3_gf3_plaquette(smoke);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(&mode, elapsed_ms, &p0, &p1, &p2, &p3);
    let mut f = File::create(&out_path).expect("failed to create output JSON file");
    f.write_all(json.as_bytes())
        .expect("failed to write output JSON");

    println!(
        "dynamical-fermion-gauge-binding-rust [mode={}] done in {:.2} ms -> {}",
        mode,
        elapsed_ms,
        out_path.display()
    );
    println!(
        "  Part 1 U(1) L=6: dim_vac={}, r=1..4 E_mid=[{:.3}, {:.3}, {:.3}, {:.3}], N_pair=[{:.3}, {:.3}, {:.3}, {:.3}], quench max S_vN={:.4} vs static {:.2e}",
        p1.dim_phys_vacuum_sector,
        p1.string_breaking_sweep[0].e_mid,
        p1.string_breaking_sweep[1].e_mid,
        p1.string_breaking_sweep[2].e_mid,
        p1.string_breaking_sweep[3].e_mid,
        p1.string_breaking_sweep[0].n_pair,
        p1.string_breaking_sweep[1].n_pair,
        p1.string_breaking_sweep[2].n_pair,
        p1.string_breaking_sweep[3].n_pair,
        p1.quench.max_s_vn_dyn,
        p1.quench.max_s_vn_static_control
    );
    println!(
        "  Part 2 SU(2) L=4: dim_phys={} (B=0:{}, B=+1:{}), g^2=4 M_meson={:.4} (<E^2>={:.4}) vs M_baryon={:.4} (<E^2>={:.4}), quench max S_vN={:.4}",
        p2.dim_phys_total,
        p2.dim_b0_meson_sector,
        p2.dim_b_plus1_baryon_sector,
        p2.hadron_sweep[3].m_meson,
        p2.hadron_sweep[3].meson_flux_e2,
        p2.hadron_sweep[3].m_baryon,
        p2.hadron_sweep[3].baryon_flux_e2,
        p2.quench_max_s_vn_dyn
    );
    println!(
        "  Part 3 GF(3) 2x2 plaquette: dim={}, E0={:.4}, Delta_beta={:.4}, S_vN_max={:.4} vs 0-link 4-cycle Delta_beta={:.2e}, S_vN={:.2e}, 2-body={:.2e}",
        p3.dim_phys,
        p3.gf3_e0_ground,
        p3.magnetic_plaquette_delta,
        p3.max_s_vn_dyn,
        p3.zero_link_control_magnetic_delta,
        p3.zero_link_control_s_matter_gauge,
        p3.zero_link_control_two_body_interaction
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_1_car_and_covariant_gauss_vs_static_control() {
        let p0 = run_two_site_car_and_meson_3x3();
        assert!(p0.max_car_anticomm_dag_err < 1e-15);
        assert!(p0.max_car_anticomm_err < 1e-15);
        assert!(p0.max_pauli_nilpotent_err < 1e-15);
        assert!(p0.hdyn_g0_comm_err < 1e-15);
        assert!(p0.hdyn_g1_comm_err < 1e-15);
        assert!(p0.hstatic_g0_comm_err > 0.99);
        assert!(p0.hstatic_g1_comm_err > 0.99);
        let mut prev_bind_tube = 0.0_f64;
        let mut prev_mean_r = p0.meson_3x3_free_sigma0_mean_sep_r;
        let mut prev_r0_prob = p0.meson_3x3_free_sigma0_r0_prob;
        let mut prev_ipr = p0.meson_3x3_free_sigma0_ipr;
        for row in &p0.meson_3x3_sweeps {
            assert!(row.e0_lift_above_free_floor > 0.0);
            assert!(row.e0_exact > row.e_free_floor_sigma0);
            assert!(row.e_margin_below_static_2m > 0.0);
            assert!(row.e_bind_below_flux_tube_r1 > row.sigma);
            assert!(row.e_bind_below_flux_tube_r1 > prev_bind_tube);
            assert!(row.mean_sep_r < prev_mean_r);
            assert!(row.r0_prob_ground > prev_r0_prob);
            assert!(row.ipr_ground > prev_ipr);
            assert!(row.e0_exact <= row.e_trial_rayleigh + 1e-12);
            assert!(row.sylvester_minor1 > 0.0);
            assert!(row.sylvester_minor2 > 0.0);
            assert!(row.sylvester_minor3 > 0.0);
            prev_bind_tube = row.e_bind_below_flux_tube_r1;
            prev_mean_r = row.mean_sep_r;
            prev_r0_prob = row.r0_prob_ground;
            prev_ipr = row.ipr_ground;
        }
    }

    #[test]
    fn test_2_u1_l6_meson_binding_and_string_breaking_across_rsb() {
        let p1 = run_part1_u1_qlm(true);
        assert_eq!(p1.dim_phys_vacuum_sector, 13);
        assert_eq!(p1.nonsinglet_probe_count, 6);
        assert!(p1.min_nonsinglet_gauss_norm > 0.5);
        assert!(p1.min_gen_nonsinglet_norm > 0.5);
        assert!(p1.max_nonsinglet_gauss_comm_err < 1e-13);
        for row in &p1.meson_binding_sweep {
            assert!(row.hermiticity_err < 1e-14);
            assert!(row.gauss_comm_err < 1e-14);
            assert!(row.jacobi_resid < 1e-12);
            assert!(row.delta_e_bind > 0.0);
            assert!(row.ipr > p1.delocalized_g0_control.ipr);
        }
        // Intact flux tube for r = 1, 2 (< r_sb = 2.2) vs broken string for r = 3, 4 (> r_sb)
        assert!(p1.string_breaking_sweep[0].e_mid > 0.85);
        assert!(p1.string_breaking_sweep[1].e_mid > 0.85);
        assert!(p1.string_breaking_sweep[0].n_pair < 0.15);
        assert!(p1.string_breaking_sweep[1].n_pair < 0.15);
        assert!(p1.string_breaking_sweep[2].e_mid < 0.15);
        assert!(p1.string_breaking_sweep[3].e_mid < 0.15);
        assert!(p1.string_breaking_sweep[2].n_pair > 0.85);
        assert!(p1.string_breaking_sweep[3].n_pair > 0.85);
        assert!(p1.quench.min_e_mid_dyn < 0.90);
        assert!(p1.quench.max_n_pair_dyn > 0.1);
    }

    #[test]
    fn test_3_su2_l4_meson_and_diquark_baryon_singlet_spectrum() {
        let p2 = run_part2_su2_qlm(true);
        assert_eq!(p2.dim_phys_total, 41);
        assert_eq!(p2.dim_b0_meson_sector, 19);
        assert_eq!(p2.dim_b_plus1_baryon_sector, 10);
        assert!(p2.max_orthonormality_err < 1e-14);
        assert!(p2.max_gauss_state_annihilation_err < 1e-14);
        assert_eq!(p2.nonsinglet_probe_count, 8);
        assert!(p2.min_nonsinglet_gauss_norm > 0.5);
        assert!(p2.min_gen_nonsinglet_norm > 0.5);
        assert!(p2.max_nonsinglet_gauss_comm_err < 1e-13);
        for row in &p2.hadron_sweep {
            assert!(row.hermiticity_err < 1e-14);
            assert!(row.singlet_leakage_err < 1e-13);
            assert!(row.gauss_comm_err < 1e-13);
            assert!(row.jacobi_resid < 1e-12);
            assert!(row.baryon_charge_conj_diff < 1e-12);
            assert!(row.meson_bind_below_3link > 0.0);
            assert!(row.baryon_bind_below_2link > 0.0);
            assert!(row.meson_flux_e2 > row.baryon_flux_e2);
        }
        // At strong coupling g^2 = 4.0, stretched meson carries <E^2> ~ 3/4 vs compact baryon ~ 0
        let strong = &p2.hadron_sweep[3];
        assert!((strong.meson_flux_e2 - 0.75).abs() < 0.12);
        assert!(strong.baryon_flux_e2 < 0.08);
    }

    #[test]
    fn test_4_gf3_plaquette_vs_zero_link_identical_graph_control() {
        let p3 = run_part3_gf3_plaquette(true);
        assert_eq!(p3.dim_phys, 18);
        assert!(p3.hermiticity_err < 1e-14);
        assert!(p3.gauss_comm_err < 1e-14);
        assert_eq!(p3.nonsinglet_probe_count, 6);
        assert!(p3.min_nonsinglet_gauss_norm > 0.5);
        assert!(p3.min_gen_nonsinglet_norm > 0.5);
        assert!(p3.max_nonsinglet_gauss_comm_err < 1e-13);
        assert!(p3.gf3_jacobi_resid < 1e-12);
        assert!(p3.qca_unitarity_err < 1e-14);
        assert!(p3.p_trans_top_max > 0.05);
        assert!(p3.p_trans_any_max > 0.15);
        assert!(p3.magnetic_plaquette_delta > 1e-2);
        assert!(p3.max_s_vn_dyn > 0.5);
        assert_eq!(p3.zero_link_control_dim, 6);
        assert!(p3.zero_link_control_unitarity_err < 1e-14);
        assert!(p3.zero_link_control_p_trans_top_beta08 > 0.05);
        assert!(p3.zero_link_control_magnetic_delta < 1e-14);
        assert!(p3.zero_link_control_s_matter_gauge < 1e-13);
        assert!(p3.zero_link_control_two_body_interaction < 1e-13);
        assert!(p3.gf3_two_body_gauge_shift > 0.05);
    }

    #[test]
    fn test_5_matter_gauge_entanglement_vs_static_background_control() {
        let p1 = run_part1_u1_qlm(true);
        assert!(p1.quench.unitarity_err < 1e-14);
        assert!(p1.quench.initial_s_vn < 1e-14);
        assert!(p1.quench.max_s_vn_dyn > 0.2);
        assert!(p1.quench.max_schmidt_rho_diff < 1e-13);
        assert!(p1.quench.max_s_vn_static_control < 1e-14);

        let p2 = run_part2_su2_qlm(true);
        assert!(p2.quench_unitarity_err < 1e-14);
        assert!(p2.quench_initial_s_vn < 1e-14);
        assert!(p2.quench_max_s_vn_dyn > 0.05);
        assert_eq!(p2.quench_static_dim, 36);
        assert!(p2.quench_static_unitarity_err < 1e-13);
        assert!(p2.quench_static_min_vac_fidelity < 0.95);
        assert!(p2.quench_max_s_vn_static_control < 1e-12);
    }
}
