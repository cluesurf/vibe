// Exact dynamical non-Abelian SU(2) and Q_8 < 2T quantum-link unitary QCA engine,
// microscopic 2-link SU(2) branching-suppression check, and effective 1D flux-tube
// detuning-channel Bell threshold sweep.
//
// Zero external dependencies (std only), strictly deterministic (zero PRNG),
// exact complex matrix exponentials via scaling-and-squaring Taylor series.

use std::f64::consts::PI;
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
    const I: C64 = C64 { re: 0.0, im: 1.0 };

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

    fn add(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let data = self
            .data
            .iter()
            .zip(o.data.iter())
            .map(|(&a, &b)| a.add(b))
            .collect();
        MatC { n: self.n, data }
    }

    fn sub(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let data = self
            .data
            .iter()
            .zip(o.data.iter())
            .map(|(&a, &b)| a.sub(b))
            .collect();
        MatC { n: self.n, data }
    }

    fn scale_c(&self, s: C64) -> Self {
        let data = self.data.iter().map(|&a| a.mul(s)).collect();
        MatC { n: self.n, data }
    }

    fn conj_transpose(&self) -> Self {
        let mut out = MatC::zeros(self.n);
        for r in 0..self.n {
            for c in 0..self.n {
                out.set(c, r, self.get(r, c).conj());
            }
        }
        out
    }

    fn mul(&self, o: &Self) -> Self {
        assert_eq!(self.n, o.n);
        let n = self.n;
        let mut out = MatC::zeros(n);
        for i in 0..n {
            let row_i = i * n;
            for k in 0..n {
                let a = self.data[row_i + k];
                if a.re == 0.0 && a.im == 0.0 {
                    continue;
                }
                let row_k = k * n;
                for j in 0..n {
                    let b = o.data[row_k + j];
                    if b.re == 0.0 && b.im == 0.0 {
                        continue;
                    }
                    out.data[row_i + j] = out.data[row_i + j].add(a.mul(b));
                }
            }
        }
        out
    }

    fn comm(&self, o: &Self) -> Self {
        self.mul(o).sub(&o.mul(self))
    }

    fn trace(&self) -> C64 {
        let mut s = C64::ZERO;
        for i in 0..self.n {
            s = s.add(self.get(i, i));
        }
        s
    }

    fn frob_norm(&self) -> f64 {
        let s: f64 = self.data.iter().map(|v| v.norm_sq()).sum();
        s.sqrt()
    }

    fn mat_vec(&self, v: &[C64]) -> Vec<C64> {
        assert_eq!(self.n, v.len());
        let mut out = vec![C64::ZERO; self.n];
        for i in 0..self.n {
            let mut acc = C64::ZERO;
            let row = i * self.n;
            for j in 0..self.n {
                let a = self.data[row + j];
                if a.re != 0.0 || a.im != 0.0 {
                    acc = acc.add(a.mul(v[j]));
                }
            }
            out[i] = acc;
        }
        out
    }

    fn unitarity_err(&self) -> f64 {
        let prod = self.conj_transpose().mul(self);
        prod.sub(&MatC::eye(self.n)).frob_norm()
    }

    /// Exact matrix exponential exp(-i * dt * H) via trace shift + scaling-and-squaring Taylor.
    fn expm_neg_i_dt(&self, dt: f64) -> Self {
        let mu = self.trace().re / (self.n as f64);
        let mut h0 = self.clone();
        for i in 0..self.n {
            let v = h0.get(i, i).sub(C64::from_re(mu));
            h0.set(i, i, v);
        }
        let a = h0.scale_c(C64::new(0.0, -dt));
        let norm = a.frob_norm();
        let mut s: u32 = 0;
        let mut scaled_norm = norm;
        while scaled_norm > 0.125 {
            scaled_norm *= 0.5;
            s += 1;
        }
        let inv_pow = 0.5_f64.powi(s as i32);
        let b = a.scale_c(C64::from_re(inv_pow));
        let mut acc = MatC::eye(self.n);
        let mut term = MatC::eye(self.n);
        for k in 1..=26 {
            term = term.mul(&b).scale_c(C64::from_re(1.0 / (k as f64)));
            acc = acc.add(&term);
            if term.frob_norm() < 1e-16 {
                break;
            }
        }
        for _ in 0..s {
            acc = acc.mul(&acc);
        }
        let phase_arg = -dt * mu;
        let phase = C64::new(phase_arg.cos(), phase_arg.sin());
        acc.scale_c(phase)
    }
}

fn vec_inner(u: &[C64], v: &[C64]) -> C64 {
    assert_eq!(u.len(), v.len());
    let mut s = C64::ZERO;
    for i in 0..u.len() {
        s = s.add(u[i].conj().mul(v[i]));
    }
    s
}

fn vec_norm(u: &[C64]) -> f64 {
    vec_inner(u, u).re.max(0.0).sqrt()
}

fn expect_herm(op: &MatC, psi: &[C64]) -> f64 {
    let op_psi = op.mat_vec(psi);
    vec_inner(psi, &op_psi).re
}

// =========================================================================
// PART 1: Chandrasekharan-Wiese 4x4 SU(2)_L x SU(2)_R Spin-1/2 Rishon Link
// =========================================================================

fn pauli2(a: usize) -> [[C64; 2]; 2] {
    match a {
        0 => [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        1 => [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        2 => [[C64::ONE, C64::ZERO], [C64::ZERO, C64::from_re(-1.0)]],
        _ => panic!("invalid Pauli index"),
    }
}

struct RishonReport {
    su2_left_comm_err: f64,
    su2_right_comm_err: f64,
    lr_comm_err: f64,
    hermiticity_err: f64,
    casimir_left_err: f64,
    casimir_right_err: f64,
    swap_unitarity_err: f64,
    swap_intertwine_err: f64,
    total_casimir_err: f64,
}

fn run_su2_rishon_check() -> RishonReport {
    let mut left_gens = Vec::with_capacity(3);
    let mut right_gens = Vec::with_capacity(3);
    for a in 0..3 {
        let sig = pauli2(a);
        let mut l = MatC::zeros(4);
        let mut r = MatC::zeros(4);
        for i in 0..2 {
            for j in 0..2 {
                let s = sig[i][j].scale(0.5);
                for k in 0..2 {
                    l.set(2 * i + k, 2 * j + k, s);
                    r.set(2 * k + i, 2 * k + j, s);
                }
            }
        }
        left_gens.push(l);
        right_gens.push(r);
    }

    let mut swap = MatC::zeros(4);
    for a in 0..2 {
        for b in 0..2 {
            swap.set(2 * b + a, 2 * a + b, C64::ONE);
        }
    }

    let cyclic = [(0, 1, 2), (1, 2, 0), (2, 0, 1)];
    let mut su2_left_comm_err = 0.0_f64;
    let mut su2_right_comm_err = 0.0_f64;
    for &(a, b, c) in &cyclic {
        let e_l = left_gens[a]
            .comm(&left_gens[b])
            .sub(&left_gens[c].scale_c(C64::I))
            .frob_norm();
        let e_r = right_gens[a]
            .comm(&right_gens[b])
            .sub(&right_gens[c].scale_c(C64::I))
            .frob_norm();
        su2_left_comm_err = su2_left_comm_err.max(e_l);
        su2_right_comm_err = su2_right_comm_err.max(e_r);
    }

    let mut lr_comm_err = 0.0_f64;
    for a in 0..3 {
        for b in 0..3 {
            lr_comm_err = lr_comm_err.max(left_gens[a].comm(&right_gens[b]).frob_norm());
        }
    }

    let mut hermiticity_err = 0.0_f64;
    for a in 0..3 {
        hermiticity_err =
            hermiticity_err.max(left_gens[a].conj_transpose().sub(&left_gens[a]).frob_norm());
        hermiticity_err = hermiticity_err
            .max(right_gens[a].conj_transpose().sub(&right_gens[a]).frob_norm());
    }

    let target_cas = MatC::eye(4).scale_c(C64::from_re(0.75));
    let cas_l = left_gens[0]
        .mul(&left_gens[0])
        .add(&left_gens[1].mul(&left_gens[1]))
        .add(&left_gens[2].mul(&left_gens[2]));
    let cas_r = right_gens[0]
        .mul(&right_gens[0])
        .add(&right_gens[1].mul(&right_gens[1]))
        .add(&right_gens[2].mul(&right_gens[2]));
    let casimir_left_err = cas_l.sub(&target_cas).frob_norm();
    let casimir_right_err = cas_r.sub(&target_cas).frob_norm();

    let swap_unitarity_err = swap.unitarity_err();
    let mut swap_intertwine_err = 0.0_f64;
    for a in 0..3 {
        let conj = swap.mul(&left_gens[a]).mul(&swap.conj_transpose());
        swap_intertwine_err = swap_intertwine_err.max(conj.sub(&right_gens[a]).frob_norm());
    }

    let mut tot_cas = MatC::zeros(4);
    for a in 0..3 {
        let s = left_gens[a].add(&right_gens[a]);
        tot_cas = tot_cas.add(&s.mul(&s));
    }
    let total_casimir_err = tot_cas.sub(&MatC::eye(4).add(&swap)).frob_norm();

    assert!(su2_left_comm_err < 1e-14);
    assert!(su2_right_comm_err < 1e-14);
    assert!(lr_comm_err < 1e-14);
    assert!(hermiticity_err < 1e-14);
    assert!(casimir_left_err < 1e-14);
    assert!(casimir_right_err < 1e-14);
    assert!(swap_unitarity_err < 1e-14);
    assert!(swap_intertwine_err < 1e-14);
    assert!(total_casimir_err < 1e-14);

    RishonReport {
        su2_left_comm_err,
        su2_right_comm_err,
        lr_comm_err,
        hermiticity_err,
        casimir_left_err,
        casimir_right_err,
        swap_unitarity_err,
        swap_intertwine_err,
        total_casimir_err,
    }
}

// =========================================================================
// PART 2: Microscopic j in {0, 1/2} SU(2) Quantum Link Operators (dim = 5)
//   Basis: 0 = |0> (E^2 = 0), 1 + 2*a + b = |a, b> (E^2 = 3/4)
//   L^a = +(1/2) sigma^a on left index a
//   R^a = -(1/2) sigma^{a T} on right index b
//   U_{a,b} |0> = |a, b>,  U_{a,b} |c, d> = eps_{ac} eps_{bd} |0>
// =========================================================================

fn eps2(i: usize, j: usize) -> f64 {
    match (i, j) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

fn link5_left(a: usize) -> MatC {
    let sig = pauli2(a);
    let mut m = MatC::zeros(5);
    for r in 0..2 {
        for c in 0..2 {
            let v = sig[r][c].scale(0.5);
            for b in 0..2 {
                m.set(1 + 2 * r + b, 1 + 2 * c + b, v);
            }
        }
    }
    m
}

fn link5_right(a: usize) -> MatC {
    let sig = pauli2(a);
    let mut m = MatC::zeros(5);
    for r in 0..2 {
        for c in 0..2 {
            // -(1/2) (sigma^a)^T_{r,c} = -(1/2) sigma^a_{c,r}
            let v = sig[c][r].scale(-0.5);
            for al in 0..2 {
                m.set(1 + 2 * al + r, 1 + 2 * al + c, v);
            }
        }
    }
    m
}

fn link5_u(alpha: usize, beta: usize) -> MatC {
    let mut m = MatC::zeros(5);
    m.set(1 + 2 * alpha + beta, 0, C64::ONE);
    for g in 0..2 {
        for d in 0..2 {
            let e = eps2(alpha, g) * eps2(beta, d);
            if e != 0.0 {
                m.set(0, 1 + 2 * g + d, C64::from_re(e));
            }
        }
    }
    m
}

fn link5_e_sq() -> MatC {
    let mut m = MatC::zeros(5);
    for s in 1..5 {
        m.set(s, s, C64::from_re(0.75));
    }
    m
}

struct SingleLinkQcaReport {
    hilbert_dim: usize,
    unitarity_err: f64,
    max_gauss_comm_err: f64,
    min_gauss_gen_norm: f64,
    nonabelian_gauss_comm_err: f64,
    static_gauss_violation: f64,
    t_steps: usize,
    dyn_e_sq_t0: f64,
    dyn_e_sq_max: f64,
    dyn_e_sq_mean: f64,
    dyn_pv_max: f64,
    static_e_sq_max: f64,
    dyn_trace: Vec<(usize, f64, f64)>,
}

fn run_single_link_full_qca() -> SingleLinkQcaReport {
    // 4 matter states: (site in {0=u, 1=v}, spin in {0, 1}) -> m = 2*site + spin
    // 5 link states: l in 0..5
    // total dim = 20, idx(m, l) = m * 5 + l
    let dim = 20;
    let idx = |site: usize, spin: usize, l: usize| -> usize { (2 * site + spin) * 5 + l };

    // Build 6 non-Abelian SU(2) Gauss generators G_u^a and G_v^a
    let mut g_u = Vec::with_capacity(3);
    let mut g_v = Vec::with_capacity(3);
    for a in 0..3 {
        let sig = pauli2(a);
        let l_op = link5_left(a);
        let r_op = link5_right(a);
        let mut gu = MatC::zeros(dim);
        let mut gv = MatC::zeros(dim);
        for site in 0..2 {
            for s_out in 0..2 {
                for s_in in 0..2 {
                    let qv = sig[s_out][s_in].scale(0.5);
                    if qv.re != 0.0 || qv.im != 0.0 {
                        for l in 0..5 {
                            if site == 0 {
                                gu.add_at(idx(0, s_out, l), idx(0, s_in, l), qv);
                            } else {
                                gv.add_at(idx(1, s_out, l), idx(1, s_in, l), qv);
                            }
                        }
                    }
                }
            }
            for spin in 0..2 {
                for l_out in 0..5 {
                    for l_in in 0..5 {
                        let lv = l_op.get(l_out, l_in);
                        if lv.re != 0.0 || lv.im != 0.0 {
                            gu.add_at(idx(site, spin, l_out), idx(site, spin, l_in), lv);
                        }
                        let rv = r_op.get(l_out, l_in);
                        if rv.re != 0.0 || rv.im != 0.0 {
                            gv.add_at(idx(site, spin, l_out), idx(site, spin, l_in), rv);
                        }
                    }
                }
            }
        }
        g_u.push(gu);
        g_v.push(gv);
    }

    let min_gauss_gen_norm = g_u
        .iter()
        .chain(g_v.iter())
        .map(|g| g.frob_norm())
        .fold(f64::INFINITY, f64::min);
    let nonabelian_gauss_comm_err = g_u[0]
        .comm(&g_u[1])
        .sub(&g_u[2].scale_c(C64::I))
        .frob_norm();

    // Electric-flux Hamiltonian H_E = (g_E^2 / 2) E_e^2
    let g_e = 1.1;
    let e_op = link5_e_sq();
    let mut e_sq_full = MatC::zeros(dim);
    let mut h_e = MatC::zeros(dim);
    for m in 0..4 {
        for l in 0..5 {
            let ev = e_op.get(l, l);
            e_sq_full.set(m * 5 + l, m * 5 + l, ev);
            h_e.set(m * 5 + l, m * 5 + l, ev.scale(0.5 * g_e * g_e));
        }
    }

    // Covariant matter-link hopping H_hop = -t_h sum_{a,b} (|v,b><u,a| otimes U_{a,b} + h.c.)
    let t_h = 1.0;
    let mut h_hop = MatC::zeros(dim);
    for al in 0..2 {
        for be in 0..2 {
            let u_ab = link5_u(al, be);
            let u_ab_dag = u_ab.conj_transpose();
            for l_out in 0..5 {
                for l_in in 0..5 {
                    let v1 = u_ab.get(l_out, l_in).scale(-t_h);
                    if v1.re != 0.0 || v1.im != 0.0 {
                        h_hop.add_at(idx(1, be, l_out), idx(0, al, l_in), v1);
                    }
                    let v2 = u_ab_dag.get(l_out, l_in).scale(-t_h);
                    if v2.re != 0.0 || v2.im != 0.0 {
                        h_hop.add_at(idx(0, al, l_out), idx(1, be, l_in), v2);
                    }
                }
            }
        }
    }

    // Static background-field negative control: classical SU(2) link U_bg = (I + i sigma_2) / sqrt(2)
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let u_bg = [
        [C64::from_re(inv_s2), C64::from_re(inv_s2)],
        [C64::from_re(-inv_s2), C64::from_re(inv_s2)],
    ];
    let mut h_static = MatC::zeros(dim);
    for al in 0..2 {
        for be in 0..2 {
            let c = u_bg[al][be].scale(-t_h);
            for l in 0..5 {
                h_static.add_at(idx(1, be, l), idx(0, al, l), c);
                h_static.add_at(idx(0, al, l), idx(1, be, l), c.conj());
            }
        }
    }

    let dt_e = 0.35;
    let dt_h = 0.45;
    let u_e = h_e.expm_neg_i_dt(dt_e);
    let u_h = h_hop.expm_neg_i_dt(dt_h);
    let u_dyn = u_e.mul(&u_h);
    let u_static = h_static.expm_neg_i_dt(dt_h);

    let unitarity_err = u_dyn.unitarity_err();
    let mut max_gauss_comm_err = 0.0_f64;
    for a in 0..3 {
        max_gauss_comm_err = max_gauss_comm_err.max(u_dyn.comm(&g_u[a]).frob_norm());
        max_gauss_comm_err = max_gauss_comm_err.max(u_dyn.comm(&g_v[a]).frob_norm());
    }
    let mut static_gauss_violation = 0.0_f64;
    for a in 0..3 {
        static_gauss_violation = static_gauss_violation.max(u_static.comm(&g_u[a]).frob_norm());
        static_gauss_violation = static_gauss_violation.max(u_static.comm(&g_v[a]).frob_norm());
    }

    // Time evolution from |u, up; E = 0>
    let mut psi_dyn = vec![C64::ZERO; dim];
    psi_dyn[idx(0, 0, 0)] = C64::ONE;
    let mut psi_stat = psi_dyn.clone();

    let t_steps = 40;
    let mut dyn_e_sq_max = 0.0_f64;
    let mut dyn_e_sq_sum = 0.0_f64;
    let mut dyn_pv_max = 0.0_f64;
    let mut static_e_sq_max = 0.0_f64;
    let mut dyn_trace = Vec::new();
    let dyn_e_sq_t0 = expect_herm(&e_sq_full, &psi_dyn);

    for t in 0..=t_steps {
        let e_dyn = expect_herm(&e_sq_full, &psi_dyn);
        let e_stat = expect_herm(&e_sq_full, &psi_stat);
        let mut p_v = 0.0;
        for spin in 0..2 {
            for l in 0..5 {
                p_v += psi_dyn[idx(1, spin, l)].norm_sq();
            }
        }
        dyn_e_sq_max = dyn_e_sq_max.max(e_dyn);
        dyn_e_sq_sum += e_dyn;
        dyn_pv_max = dyn_pv_max.max(p_v);
        static_e_sq_max = static_e_sq_max.max(e_stat);
        if t <= 10 || t % 5 == 0 {
            dyn_trace.push((t, e_dyn, p_v));
        }
        assert!((vec_norm(&psi_dyn) - 1.0).abs() < 1e-12);
        psi_dyn = u_dyn.mat_vec(&psi_dyn);
        psi_stat = u_static.mat_vec(&psi_stat);
    }

    let dyn_e_sq_mean = dyn_e_sq_sum / ((t_steps + 1) as f64);

    assert!(unitarity_err < 1e-13);
    assert!(max_gauss_comm_err < 1e-13);
    assert!(min_gauss_gen_norm > 1.0);
    assert!(nonabelian_gauss_comm_err < 1e-13);
    assert!(static_gauss_violation > 0.5);
    assert!(dyn_e_sq_t0.abs() < 1e-15);
    assert!(dyn_e_sq_max > 0.5);
    assert!(static_e_sq_max < 1e-15);

    SingleLinkQcaReport {
        hilbert_dim: dim,
        unitarity_err,
        max_gauss_comm_err,
        min_gauss_gen_norm,
        nonabelian_gauss_comm_err,
        static_gauss_violation,
        t_steps,
        dyn_e_sq_t0,
        dyn_e_sq_max,
        dyn_e_sq_mean,
        dyn_pv_max,
        static_e_sq_max,
        dyn_trace,
    }
}

// =========================================================================
// PART 3: Closed 3-Vertex Triangular Plaquette (|V|=3, |E|=3) SU(2) QCA
//   3A: Full 125-dim pure-gauge plaquette (verifies all 9 G_v^a directly)
//   3B: Exact 21-dim Gauss-singlet coupled quark+antiquark+3-link QCA
//       projected microscopically from the 4500-state space (0 leakage)
// =========================================================================

struct TrianglePlaquetteReport {
    pure_gauge_dim: usize,
    pure_gauge_unitarity_err: f64,
    pure_gauge_max_gauss_comm_err: f64,
    pure_gauge_min_gauss_norm: f64,
    pure_gauge_e_sq_t0: f64,
    pure_gauge_e_sq_max: f64,
    pure_gauge_plaq_t0: f64,
    pure_gauge_plaq_min: f64,
    pure_gauge_plaq_max: f64,
    coupled_microscopic_dim: usize,
    coupled_singlet_dim: usize,
    coupled_orthonorm_err: f64,
    coupled_max_gauss_state_err: f64,
    coupled_subspace_leak_err: f64,
    coupled_unitarity_err: f64,
    coupled_e_sq_t0: f64,
    coupled_e_sq_max: f64,
    coupled_e_sq_mean: f64,
    coupled_sep_prob_max: f64,
    coupled_plaq_min: f64,
    coupled_plaq_max: f64,
    coupled_trace: Vec<(usize, f64, f64, f64)>,
}

fn run_triangle_plaquette_su2_qca() -> TrianglePlaquetteReport {
    // 3A: Pure-gauge closed triangular plaquette (3 links of dim 5 -> 125 states)
    let pg_dim = 125;
    let pg_idx = |l0: usize, l1: usize, l2: usize| -> usize { l0 * 25 + l1 * 5 + l2 };

    // Edges: e0=(0->1), e1=(1->2), e2=(2->0)
    // G_0^a = L_0^a + R_2^a, G_1^a = L_1^a + R_0^a, G_2^a = L_2^a + R_1^a
    let mut g_pg: Vec<MatC> = Vec::with_capacity(9);
    for v in 0..3 {
        let e_out = v;
        let e_in = (v + 2) % 3;
        for a in 0..3 {
            let l_op = link5_left(a);
            let r_op = link5_right(a);
            let mut g = MatC::zeros(pg_dim);
            for l0 in 0..5 {
                for l1 in 0..5 {
                    for l2 in 0..5 {
                        let ls = [l0, l1, l2];
                        let col = pg_idx(l0, l1, l2);
                        for k in 0..5 {
                            let lv = l_op.get(k, ls[e_out]);
                            if lv.re != 0.0 || lv.im != 0.0 {
                                let mut nl = ls;
                                nl[e_out] = k;
                                g.add_at(pg_idx(nl[0], nl[1], nl[2]), col, lv);
                            }
                            let rv = r_op.get(k, ls[e_in]);
                            if rv.re != 0.0 || rv.im != 0.0 {
                                let mut nl = ls;
                                nl[e_in] = k;
                                g.add_at(pg_idx(nl[0], nl[1], nl[2]), col, rv);
                            }
                        }
                    }
                }
            }
            g_pg.push(g);
        }
    }

    let pure_gauge_min_gauss_norm = g_pg
        .iter()
        .map(|g| g.frob_norm())
        .fold(f64::INFINITY, f64::min);

    let e_op = link5_e_sq();
    let mut e_tot_pg = MatC::zeros(pg_dim);
    let mut h_e_pg = MatC::zeros(pg_dim);
    let g_e = 0.9;
    for l0 in 0..5 {
        for l1 in 0..5 {
            for l2 in 0..5 {
                let id = pg_idx(l0, l1, l2);
                let ev = e_op.get(l0, l0).re + e_op.get(l1, l1).re + e_op.get(l2, l2).re;
                e_tot_pg.set(id, id, C64::from_re(ev));
                h_e_pg.set(id, id, C64::from_re(0.5 * g_e * g_e * ev));
            }
        }
    }

    // Magnetic plaquette operator W_p = Tr(U_01 U_12 U_20)
    let mut u_mat = Vec::with_capacity(4);
    for al in 0..2 {
        for be in 0..2 {
            u_mat.push(link5_u(al, be));
        }
    }
    let get_u = |al: usize, be: usize| -> &MatC { &u_mat[al * 2 + be] };

    let mut w_p = MatC::zeros(pg_dim);
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                let u0 = get_u(a, b);
                let u1 = get_u(b, c);
                let u2 = get_u(c, a);
                for l0_in in 0..5 {
                    for l0_out in 0..5 {
                        let v0 = u0.get(l0_out, l0_in);
                        if v0.re == 0.0 && v0.im == 0.0 {
                            continue;
                        }
                        for l1_in in 0..5 {
                            for l1_out in 0..5 {
                                let v1 = u1.get(l1_out, l1_in);
                                if v1.re == 0.0 && v1.im == 0.0 {
                                    continue;
                                }
                                let v01 = v0.mul(v1);
                                for l2_in in 0..5 {
                                    for l2_out in 0..5 {
                                        let v2 = u2.get(l2_out, l2_in);
                                        if v2.re == 0.0 && v2.im == 0.0 {
                                            continue;
                                        }
                                        w_p.add_at(
                                            pg_idx(l0_out, l1_out, l2_out),
                                            pg_idx(l0_in, l1_in, l2_in),
                                            v01.mul(v2),
                                        );
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    let plaq_herm = w_p.add(&w_p.conj_transpose()).scale_c(C64::from_re(0.5));
    let g_b = 0.75;
    let h_b_pg = plaq_herm.scale_c(C64::from_re(-2.0 * g_b));

    let dt_e = 0.30;
    let dt_b = 0.40;
    let u_pg = h_e_pg.expm_neg_i_dt(dt_e).mul(&h_b_pg.expm_neg_i_dt(dt_b));
    let pure_gauge_unitarity_err = u_pg.unitarity_err();
    let mut pure_gauge_max_gauss_comm_err = 0.0_f64;
    for g in &g_pg {
        pure_gauge_max_gauss_comm_err = pure_gauge_max_gauss_comm_err.max(u_pg.comm(g).frob_norm());
    }

    let mut psi_pg = vec![C64::ZERO; pg_dim];
    psi_pg[pg_idx(0, 0, 0)] = C64::ONE;
    let pure_gauge_e_sq_t0 = expect_herm(&e_tot_pg, &psi_pg);
    let pure_gauge_plaq_t0 = expect_herm(&plaq_herm, &psi_pg);
    let mut pure_gauge_e_sq_max = pure_gauge_e_sq_t0;
    let mut pure_gauge_plaq_min = pure_gauge_plaq_t0;
    let mut pure_gauge_plaq_max = pure_gauge_plaq_t0;
    for _ in 0..=40 {
        let ev = expect_herm(&e_tot_pg, &psi_pg);
        let pv = expect_herm(&plaq_herm, &psi_pg);
        pure_gauge_e_sq_max = pure_gauge_e_sq_max.max(ev);
        pure_gauge_plaq_min = pure_gauge_plaq_min.min(pv);
        pure_gauge_plaq_max = pure_gauge_plaq_max.max(pv);
        psi_pg = u_pg.mat_vec(&psi_pg);
    }

    assert!(pure_gauge_unitarity_err < 1e-13);
    assert!(pure_gauge_max_gauss_comm_err < 1e-13);
    assert!(pure_gauge_min_gauss_norm > 1.0);
    assert!(pure_gauge_e_sq_max > 0.5);
    assert!((pure_gauge_plaq_max - pure_gauge_plaq_min) > 0.5);

    // 3B: Exact 21-dim Gauss-singlet coupled quark + antiquark + 3 SU(2) links
    // Microscopic space: (vq in 0..3, aq in 0..2, vqb in 0..3, bqb in 0..2, l0, l1, l2 in 0..5)
    // dim = 3 * 2 * 3 * 2 * 125 = 4500
    let micro_dim = 4500usize;
    let m_idx = |vq: usize, aq: usize, vqb: usize, bqb: usize, l0: usize, l1: usize, l2: usize| {
        ((((vq * 2 + aq) * 3 + vqb) * 2 + bqb) * 125) + pg_idx(l0, l1, l2)
    };
    let m_decode = |id: usize| -> (usize, usize, usize, usize, usize, usize, usize) {
        let l_part = id % 125;
        let m_part = id / 125;
        let l2 = l_part % 5;
        let l1 = (l_part / 5) % 5;
        let l0 = l_part / 25;
        let bqb = m_part % 2;
        let vqb = (m_part / 2) % 3;
        let aq = (m_part / 6) % 2;
        let vq = m_part / 12;
        (vq, aq, vqb, bqb, l0, l1, l2)
    };

    // Build all 21 exact microscopic Gauss-singlet basis states (sparse Vec<(usize, C64)>):
    //   0..3:   3 same-site vacuum-link mesons |v, v; vac>
    //   3..6:   3 same-site singlet-loop mesons |v, v; loop_0>  ((q x qb = 0) x (L x R = 0))
    //   6..9:   3 same-site adjoint-loop mesons |v, v; loop_1>  ((q x qb = 1) x (L x R = 1) -> 0)
    //   9..15:  6 short-string separated mesons (1-edge flux string)
    //   15..21: 6 long-string separated mesons (2-edge flux string)
    let singlet_dim = 21usize;
    let mut basis: Vec<Vec<(usize, C64)>> = Vec::with_capacity(singlet_dim);
    let mut is_separated: Vec<bool> = Vec::with_capacity(singlet_dim);

    // 0..3: |v, v; vac>
    for v in 0..3 {
        let mut st = Vec::new();
        let amp = C64::from_re(1.0 / 2.0_f64.sqrt());
        for a in 0..2 {
            st.push((m_idx(v, a, v, a, 0, 0, 0), amp));
        }
        basis.push(st);
        is_separated.push(false);
    }
    // 3..6: |v, v; loop_0>
    for v in 0..3 {
        let mut st = Vec::new();
        let amp = C64::from_re(0.25); // 1 / sqrt(2 * 8) = 1/4
        for q_spin in 0..2 {
            for a in 0..2 {
                for b in 0..2 {
                    for c in 0..2 {
                        let l0 = 1 + 2 * a + b;
                        let l1 = 1 + 2 * b + c;
                        let l2 = 1 + 2 * c + a;
                        st.push((m_idx(v, q_spin, v, q_spin, l0, l1, l2), amp));
                    }
                }
            }
        }
        basis.push(st);
        is_separated.push(false);
    }
    // 6..9: |v, v; loop_1> (color-triplet quark-antiquark fused with color-triplet flux corner)
    for v in 0..3 {
        let mut st = Vec::new();
        let norm = 1.0 / 48.0_f64.sqrt();
        // Outgoing edge e_out = v, incoming edge e_in = (v + 2) % 3, third edge e_mid = (v + 1) % 3
        let e_out = v;
        let e_mid = (v + 1) % 3;
        let e_in = (v + 2) % 3;
        for aq in 0..2 {
            for bqb in 0..2 {
                for l_out in 0..2 {
                    for r_in in 0..2 {
                        let c1 = if aq == r_in && l_out == bqb { 2.0 } else { 0.0 };
                        let c2 = if aq == bqb && l_out == r_in { 1.0 } else { 0.0 };
                        let w = c1 - c2;
                        if w == 0.0 {
                            continue;
                        }
                        for p in 0..2 {
                            for q in 0..2 {
                                let mut ls = [0usize; 3];
                                ls[e_out] = 1 + 2 * l_out + p;
                                ls[e_mid] = 1 + 2 * p + q;
                                ls[e_in] = 1 + 2 * q + r_in;
                                st.push((
                                    m_idx(v, aq, v, bqb, ls[0], ls[1], ls[2]),
                                    C64::from_re(w * norm),
                                ));
                            }
                        }
                    }
                }
            }
        }
        basis.push(st);
        is_separated.push(false);
    }
    // 9..15: 6 short-string separated mesons (vq != vqb)
    let ordered_pairs = [(0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)];
    for &(vq, vqb) in &ordered_pairs {
        let mut st = Vec::new();
        if (vq + 1) % 3 == vqb {
            // Forward single edge e = vq (vq -> vqb)
            let amp = C64::from_re(0.5);
            for aq in 0..2 {
                for al in 0..2 {
                    let e1 = eps2(aq, al);
                    if e1 == 0.0 {
                        continue;
                    }
                    for bqb in 0..2 {
                        for be in 0..2 {
                            let e2 = eps2(bqb, be);
                            if e2 == 0.0 {
                                continue;
                            }
                            let mut ls = [0usize; 3];
                            ls[vq] = 1 + 2 * al + be;
                            st.push((
                                m_idx(vq, aq, vqb, bqb, ls[0], ls[1], ls[2]),
                                amp.scale(e1 * e2),
                            ));
                        }
                    }
                }
            }
        } else {
            // Reverse single edge e = vqb (vqb -> vq)
            let amp = C64::from_re(0.5);
            for al in 0..2 {
                for be in 0..2 {
                    let mut ls = [0usize; 3];
                    ls[vqb] = 1 + 2 * al + be;
                    st.push((m_idx(vq, be, vqb, al, ls[0], ls[1], ls[2]), amp));
                }
            }
        }
        basis.push(st);
        is_separated.push(true);
    }
    // 15..21: 6 long-string separated mesons (vq != vqb via the 2-edge complement path)
    for &(vq, vqb) in &ordered_pairs {
        let mut st = Vec::new();
        let amp = C64::from_re(1.0 / 8.0_f64.sqrt());
        if (vq + 2) % 3 == vqb {
            // 2 forward edges: e1 = vq (vq -> w), e2 = w (w -> vqb)
            let w = (vq + 1) % 3;
            for aq in 0..2 {
                for al in 0..2 {
                    let e1 = eps2(aq, al);
                    if e1 == 0.0 {
                        continue;
                    }
                    for mid in 0..2 {
                        for bqb in 0..2 {
                            for ga in 0..2 {
                                let e2 = eps2(bqb, ga);
                                if e2 == 0.0 {
                                    continue;
                                }
                                let mut ls = [0usize; 3];
                                ls[vq] = 1 + 2 * al + mid;
                                ls[w] = 1 + 2 * mid + ga;
                                st.push((
                                    m_idx(vq, aq, vqb, bqb, ls[0], ls[1], ls[2]),
                                    amp.scale(e1 * e2),
                                ));
                            }
                        }
                    }
                }
            }
        } else {
            // 2 reverse edges: e1 = vqb (vqb -> w), e2 = w (w -> vq)
            let w = (vqb + 1) % 3;
            for al in 0..2 {
                for mid in 0..2 {
                    for ga in 0..2 {
                        let mut ls = [0usize; 3];
                        ls[vqb] = 1 + 2 * al + mid;
                        ls[w] = 1 + 2 * mid + ga;
                        st.push((m_idx(vq, ga, vqb, al, ls[0], ls[1], ls[2]), amp));
                    }
                }
            }
        }
        basis.push(st);
        is_separated.push(true);
    }

    let to_dense = |sp: &[(usize, C64)]| -> Vec<C64> {
        let mut v = vec![C64::ZERO; micro_dim];
        for &(i, a) in sp {
            v[i] = v[i].add(a);
        }
        v
    };
    let dense_basis: Vec<Vec<C64>> = basis.iter().map(|s| to_dense(s)).collect();

    // Verify exact orthonormality
    let mut coupled_orthonorm_err = 0.0_f64;
    for i in 0..singlet_dim {
        for j in 0..singlet_dim {
            let ip = vec_inner(&dense_basis[i], &dense_basis[j]);
            let target = if i == j { C64::ONE } else { C64::ZERO };
            coupled_orthonorm_err = coupled_orthonorm_err.max(ip.sub(target).norm_sq().sqrt());
        }
    }

    // Microscopic Gauss generator action G_v^a |psi> on all 21 singlet states
    let mut coupled_max_gauss_state_err = 0.0_f64;
    for v in 0..3 {
        let e_out = v;
        let e_in = (v + 2) % 3;
        for a in 0..3 {
            let sig = pauli2(a);
            let l_op = link5_left(a);
            let r_op = link5_right(a);
            for k in 0..singlet_dim {
                let mut out = vec![C64::ZERO; micro_dim];
                for &(id, amp) in &basis[k] {
                    let (vq, aq, vqb, bqb, l0, l1, l2) = m_decode(id);
                    let ls = [l0, l1, l2];
                    if vq == v {
                        for aq2 in 0..2 {
                            let c = sig[aq2][aq].scale(0.5);
                            if c.re != 0.0 || c.im != 0.0 {
                                let dst = m_idx(vq, aq2, vqb, bqb, l0, l1, l2);
                                out[dst] = out[dst].add(c.mul(amp));
                            }
                        }
                    }
                    if vqb == v {
                        for bqb2 in 0..2 {
                            // Q_qb^a = -(1/2) sigma^{a T}
                            let c = sig[bqb][bqb2].scale(-0.5);
                            if c.re != 0.0 || c.im != 0.0 {
                                let dst = m_idx(vq, aq, vqb, bqb2, l0, l1, l2);
                                out[dst] = out[dst].add(c.mul(amp));
                            }
                        }
                    }
                    for nl in 0..5 {
                        let lv = l_op.get(nl, ls[e_out]);
                        if lv.re != 0.0 || lv.im != 0.0 {
                            let mut nls = ls;
                            nls[e_out] = nl;
                            let dst = m_idx(vq, aq, vqb, bqb, nls[0], nls[1], nls[2]);
                            out[dst] = out[dst].add(lv.mul(amp));
                        }
                        let rv = r_op.get(nl, ls[e_in]);
                        if rv.re != 0.0 || rv.im != 0.0 {
                            let mut nls = ls;
                            nls[e_in] = nl;
                            let dst = m_idx(vq, aq, vqb, bqb, nls[0], nls[1], nls[2]);
                            out[dst] = out[dst].add(rv.mul(amp));
                        }
                    }
                }
                coupled_max_gauss_state_err = coupled_max_gauss_state_err.max(vec_norm(&out));
            }
        }
    }

    // Apply microscopic operators H_E, W_p_herm, H_hop to each of the 21 basis vectors
    // and check 0 leakage into the 4479-dim G != 0 complement!
    let mut e_tot_21 = MatC::zeros(singlet_dim);
    let mut h_e_21 = MatC::zeros(singlet_dim);
    let mut plaq_21 = MatC::zeros(singlet_dim);
    let mut h_hop_21 = MatC::zeros(singlet_dim);
    let mut coupled_subspace_leak_err = 0.0_f64;

    let project_21 = |vec_m: &[C64], col: usize, mat: &mut MatC| -> f64 {
        let mut recon = vec![C64::ZERO; micro_dim];
        for row in 0..singlet_dim {
            let coeff = vec_inner(&dense_basis[row], vec_m);
            mat.set(row, col, coeff);
            for &(id, a) in &basis[row] {
                recon[id] = recon[id].add(coeff.mul(a));
            }
        }
        let mut diff_sq = 0.0;
        for i in 0..micro_dim {
            diff_sq += vec_m[i].sub(recon[i]).norm_sq();
        }
        diff_sq.sqrt()
    };

    let mut u_dag_mat = Vec::with_capacity(4);
    for al in 0..2 {
        for be in 0..2 {
            u_dag_mat.push(link5_u(al, be).conj_transpose());
        }
    }
    let get_u_dag = |al: usize, be: usize| -> &MatC { &u_dag_mat[al * 2 + be] };

    for col in 0..singlet_dim {
        // 1. E_tot^2
        let mut v_e = vec![C64::ZERO; micro_dim];
        for &(id, amp) in &basis[col] {
            let (_, _, _, _, l0, l1, l2) = m_decode(id);
            let ev = e_op.get(l0, l0).re + e_op.get(l1, l1).re + e_op.get(l2, l2).re;
            v_e[id] = v_e[id].add(amp.scale(ev));
        }
        coupled_subspace_leak_err =
            coupled_subspace_leak_err.max(project_21(&v_e, col, &mut e_tot_21));

        // 2. Plaquette Hermitian operator (W_p + W_p^dag) / 2
        let mut v_p = vec![C64::ZERO; micro_dim];
        for &(id, amp) in &basis[col] {
            let (vq, aq, vqb, bqb, l0, l1, l2) = m_decode(id);
            let l_in = pg_idx(l0, l1, l2);
            for l_out in 0..125 {
                let c = plaq_herm.get(l_out, l_in);
                if c.re != 0.0 || c.im != 0.0 {
                    let nl2 = l_out % 5;
                    let nl1 = (l_out / 5) % 5;
                    let nl0 = l_out / 25;
                    let dst = m_idx(vq, aq, vqb, bqb, nl0, nl1, nl2);
                    v_p[dst] = v_p[dst].add(c.mul(amp));
                }
            }
        }
        coupled_subspace_leak_err =
            coupled_subspace_leak_err.max(project_21(&v_p, col, &mut plaq_21));

        // 3. Covariant quark + antiquark hopping H_hop across all 3 edges
        let mut v_h = vec![C64::ZERO; micro_dim];
        for &(id, amp) in &basis[col] {
            let (vq, aq, vqb, bqb, l0, l1, l2) = m_decode(id);
            let ls = [l0, l1, l2];
            for e in 0..3 {
                let u_v = e;
                let v_v = (e + 1) % 3;
                // Quark forward u_v -> v_v with U_{aq, be}
                if vq == u_v {
                    for be in 0..2 {
                        let op = get_u(aq, be);
                        for nl in 0..5 {
                            let c = op.get(nl, ls[e]);
                            if c.re != 0.0 || c.im != 0.0 {
                                let mut nls = ls;
                                nls[e] = nl;
                                let dst = m_idx(v_v, be, vqb, bqb, nls[0], nls[1], nls[2]);
                                v_h[dst] = v_h[dst].add(c.mul(amp).scale(-1.0));
                            }
                        }
                    }
                }
                // Quark backward v_v -> u_v with U_{al, aq}^dag
                if vq == v_v {
                    for al in 0..2 {
                        let op = get_u_dag(al, aq);
                        for nl in 0..5 {
                            let c = op.get(nl, ls[e]);
                            if c.re != 0.0 || c.im != 0.0 {
                                let mut nls = ls;
                                nls[e] = nl;
                                let dst = m_idx(u_v, al, vqb, bqb, nls[0], nls[1], nls[2]);
                                v_h[dst] = v_h[dst].add(c.mul(amp).scale(-1.0));
                            }
                        }
                    }
                }
                // Antiquark forward u_v -> v_v with U_{bqb, be}^dag
                if vqb == u_v {
                    for be in 0..2 {
                        let op = get_u_dag(bqb, be);
                        for nl in 0..5 {
                            let c = op.get(nl, ls[e]);
                            if c.re != 0.0 || c.im != 0.0 {
                                let mut nls = ls;
                                nls[e] = nl;
                                let dst = m_idx(vq, aq, v_v, be, nls[0], nls[1], nls[2]);
                                v_h[dst] = v_h[dst].add(c.mul(amp).scale(-1.0));
                            }
                        }
                    }
                }
                // Antiquark backward v_v -> u_v with U_{al, bqb}
                if vqb == v_v {
                    for al in 0..2 {
                        let op = get_u(al, bqb);
                        for nl in 0..5 {
                            let c = op.get(nl, ls[e]);
                            if c.re != 0.0 || c.im != 0.0 {
                                let mut nls = ls;
                                nls[e] = nl;
                                let dst = m_idx(vq, aq, u_v, al, nls[0], nls[1], nls[2]);
                                v_h[dst] = v_h[dst].add(c.mul(amp).scale(-1.0));
                            }
                        }
                    }
                }
            }
        }
        coupled_subspace_leak_err =
            coupled_subspace_leak_err.max(project_21(&v_h, col, &mut h_hop_21));
    }

    for r in 0..singlet_dim {
        for c in 0..singlet_dim {
            h_e_21.set(r, c, e_tot_21.get(r, c).scale(0.5 * g_e * g_e));
        }
    }
    let h_b_21 = plaq_21.scale_c(C64::from_re(-2.0 * g_b));
    assert!(h_hop_21.conj_transpose().sub(&h_hop_21).frob_norm() < 1e-13);
    assert!(h_b_21.conj_transpose().sub(&h_b_21).frob_norm() < 1e-13);

    let dt_h = 0.35;
    let u_tri = h_e_21
        .expm_neg_i_dt(dt_e)
        .mul(&h_b_21.expm_neg_i_dt(dt_b))
        .mul(&h_hop_21.expm_neg_i_dt(dt_h));
    let coupled_unitarity_err = u_tri.unitarity_err();

    // Start from zero-flux meson |0, 0; vac> (index 0)
    let mut psi_21 = vec![C64::ZERO; singlet_dim];
    psi_21[0] = C64::ONE;
    let coupled_e_sq_t0 = expect_herm(&e_tot_21, &psi_21);
    let mut coupled_e_sq_max = coupled_e_sq_t0;
    let mut coupled_e_sq_sum = 0.0;
    let mut coupled_sep_prob_max = 0.0_f64;
    let mut coupled_plaq_min = f64::INFINITY;
    let mut coupled_plaq_max = f64::NEG_INFINITY;
    let mut coupled_trace = Vec::new();

    for t in 0..=40 {
        let ev = expect_herm(&e_tot_21, &psi_21);
        let pv = expect_herm(&plaq_21, &psi_21);
        let sep_p: f64 = (0..singlet_dim)
            .filter(|&k| is_separated[k])
            .map(|k| psi_21[k].norm_sq())
            .sum();
        coupled_e_sq_max = coupled_e_sq_max.max(ev);
        coupled_e_sq_sum += ev;
        coupled_sep_prob_max = coupled_sep_prob_max.max(sep_p);
        coupled_plaq_min = coupled_plaq_min.min(pv);
        coupled_plaq_max = coupled_plaq_max.max(pv);
        if t <= 10 || t % 5 == 0 {
            coupled_trace.push((t, ev, pv, sep_p));
        }
        assert!((vec_norm(&psi_21) - 1.0).abs() < 1e-12);
        psi_21 = u_tri.mat_vec(&psi_21);
    }

    let coupled_e_sq_mean = coupled_e_sq_sum / 41.0;

    assert!(coupled_orthonorm_err < 1e-14);
    assert!(coupled_max_gauss_state_err < 1e-14);
    assert!(coupled_subspace_leak_err < 1e-13);
    assert!(coupled_unitarity_err < 1e-13);
    assert!(coupled_e_sq_t0.abs() < 1e-15);
    assert!(coupled_e_sq_max > 0.75);
    assert!(coupled_sep_prob_max > 0.4);
    assert!((coupled_plaq_max - coupled_plaq_min) > 0.4);

    TrianglePlaquetteReport {
        pure_gauge_dim: pg_dim,
        pure_gauge_unitarity_err,
        pure_gauge_max_gauss_comm_err,
        pure_gauge_min_gauss_norm,
        pure_gauge_e_sq_t0,
        pure_gauge_e_sq_max,
        pure_gauge_plaq_t0,
        pure_gauge_plaq_min,
        pure_gauge_plaq_max,
        coupled_microscopic_dim: micro_dim,
        coupled_singlet_dim: singlet_dim,
        coupled_orthonorm_err,
        coupled_max_gauss_state_err,
        coupled_subspace_leak_err,
        coupled_unitarity_err,
        coupled_e_sq_t0,
        coupled_e_sq_max,
        coupled_e_sq_mean,
        coupled_sep_prob_max,
        coupled_plaq_min,
        coupled_plaq_max,
        coupled_trace,
    }
}

// =========================================================================
// PART 4: 6-Vertex 24-Cell Octahedron (|V|=6, |E|=12, |F|=8) Q_8 < 2T Gauge
//         + Exact 8x8 Dynamical Q_8 Plaquette QCA on L^2(Q_8)
// =========================================================================

fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (flip, res) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    2 * res + ((sg + sh + flip) % 2)
}

fn q8_inv(g: usize) -> usize {
    match g {
        0 => 0,
        1 => 1,
        2 => 3,
        3 => 2,
        4 => 5,
        5 => 4,
        6 => 7,
        _ => 6,
    }
}

fn q8_mat(g: usize) -> MatC {
    let mut m = MatC::zeros(2);
    match g {
        0 => {
            m.set(0, 0, C64::ONE);
            m.set(1, 1, C64::ONE);
        }
        1 => {
            m.set(0, 0, C64::from_re(-1.0));
            m.set(1, 1, C64::from_re(-1.0));
        }
        2 => {
            m.set(0, 0, C64::I);
            m.set(1, 1, C64::new(0.0, -1.0));
        }
        3 => {
            m.set(0, 0, C64::new(0.0, -1.0));
            m.set(1, 1, C64::I);
        }
        4 => {
            m.set(0, 1, C64::ONE);
            m.set(1, 0, C64::from_re(-1.0));
        }
        5 => {
            m.set(0, 1, C64::from_re(-1.0));
            m.set(1, 0, C64::ONE);
        }
        6 => {
            m.set(0, 1, C64::I);
            m.set(1, 0, C64::I);
        }
        _ => {
            m.set(0, 1, C64::new(0.0, -1.0));
            m.set(1, 0, C64::new(0.0, -1.0));
        }
    }
    m
}

struct OctahedronQ8Report {
    vertices: usize,
    edges: usize,
    faces: usize,
    euler_characteristic: i64,
    q8_closure_pairs: usize,
    q8_unitarity_err: f64,
    q8_nonabelian_comm_norm: f64,
    max_plaquette_trace_invariance_err: f64,
    max_covariant_bilinear_err: f64,
    non_covariant_bilinear_err: f64,
    closed_s2_bianchi_err: f64,
    open_7face_bianchi_defect: f64,
    q8_plaq_qca_unitarity_err: f64,
    q8_plaq_qca_e_sq_t0: f64,
    q8_plaq_qca_e_sq_max: f64,
    q8_plaq_qca_retr_min: f64,
    q8_plaq_qca_retr_max: f64,
}

fn run_octahedron_q8_gauge() -> OctahedronQ8Report {
    let mats: Vec<MatC> = (0..8).map(q8_mat).collect();
    let mut closure_ok = 0usize;
    for g in 0..8 {
        for h in 0..8 {
            let err = mats[g].mul(&mats[h]).sub(&mats[q8_mul(g, h)]).frob_norm();
            assert!(err < 1e-14);
            closure_ok += 1;
        }
    }
    let q8_unitarity_err = mats.iter().map(|m| m.unitarity_err()).fold(0.0_f64, f64::max);
    let q8_nonabelian_comm_norm = mats[2].comm(&mats[4]).frob_norm();
    assert!(q8_nonabelian_comm_norm > 2.5);

    // 6 vertices of the 24-cell octahedral facet:
    // 0: +x, 1: -x, 2: +y, 3: -y, 4: +z, 5: -z
    // 12 oriented edges (u < v):
    let edges: [(usize, usize); 12] = [
        (0, 2), (0, 3), (0, 4), (0, 5),
        (1, 2), (1, 3), (1, 4), (1, 5),
        (2, 4), (2, 5), (3, 4), (3, 5),
    ];
    // 8 coherently oriented triangular faces (outward normal via right-hand rule):
    let faces: [(usize, usize, usize); 8] = [
        (0, 2, 4), // +x +y +z
        (2, 1, 4), // -x +y +z
        (1, 3, 4), // -x -y +z
        (3, 0, 4), // +x -y +z
        (2, 0, 5), // +x +y -z
        (1, 2, 5), // -x +y -z
        (3, 1, 5), // -x -y -z
        (0, 3, 5), // +x -y -z
    ];

    // Helper: lookup directed edge (u -> v) in Q_8 link field
    let edge_val = |links: &[usize; 12], u: usize, v: usize| -> usize {
        for (idx, &(a, b)) in edges.iter().enumerate() {
            if a == u && b == v {
                return links[idx];
            }
            if a == v && b == u {
                return q8_inv(links[idx]);
            }
        }
        panic!("edge not found")
    };

    // Deterministic nontrivial non-Abelian Q_8 link configuration on the 12 edges
    let links: [usize; 12] = [2, 4, 6, 0, 3, 5, 2, 4, 6, 2, 4, 6];

    // Compute plaquette holonomies W_f = U_{ab} U_{bc} U_{ca}
    let face_hol = |lks: &[usize; 12], f: (usize, usize, usize)| -> usize {
        let u1 = edge_val(lks, f.0, f.1);
        let u2 = edge_val(lks, f.1, f.2);
        let u3 = edge_val(lks, f.2, f.0);
        q8_mul(q8_mul(u1, u2), u3)
    };

    // Check local Q_8 gauge invariance across nontrivial deterministic vertex maps
    let gauge_profiles: [[usize; 6]; 4] = [
        [2, 4, 6, 3, 5, 7],
        [4, 6, 2, 1, 7, 3],
        [6, 3, 5, 2, 4, 1],
        [7, 2, 4, 6, 1, 5],
    ];
    let matter_doublets: [[C64; 2]; 6] = [
        [C64::new(0.8, 0.2), C64::new(-0.3, 0.5)],
        [C64::new(0.1, -0.7), C64::new(0.6, 0.4)],
        [C64::new(-0.5, 0.3), C64::new(0.2, -0.8)],
        [C64::new(0.4, 0.6), C64::new(-0.7, -0.1)],
        [C64::new(-0.2, -0.5), C64::new(0.9, 0.1)],
        [C64::new(0.7, -0.2), C64::new(0.1, 0.7)],
    ];

    let mut max_plaq_err = 0.0_f64;
    let mut max_cov_err = 0.0_f64;
    let mut non_cov_err = 0.0_f64;

    for g_vert in &gauge_profiles {
        let mut links_t = [0usize; 12];
        for (ei, &(u, v)) in edges.iter().enumerate() {
            links_t[ei] = q8_mul(q8_mul(g_vert[u], links[ei]), q8_inv(g_vert[v]));
        }
        for &f in &faces {
            let tr0 = mats[face_hol(&links, f)].trace();
            let tr1 = mats[face_hol(&links_t, f)].trace();
            max_plaq_err = max_plaq_err.max(tr0.sub(tr1).norm_sq().sqrt());
        }
        for (ei, &(u, v)) in edges.iter().enumerate() {
            let psi_u = &matter_doublets[u];
            let psi_v = &matter_doublets[v];
            let psi_u_t = mats[g_vert[u]].mat_vec(psi_u);
            let psi_v_t = mats[g_vert[v]].mat_vec(psi_v);
            let u_v = mats[links[ei]].mat_vec(psi_v);
            let bil_0 = vec_inner(psi_u, &u_v);
            let u_t_v = mats[links_t[ei]].mat_vec(&psi_v_t);
            let bil_1 = vec_inner(&psi_u_t, &u_t_v);
            max_cov_err = max_cov_err.max(bil_0.sub(bil_1).norm_sq().sqrt());

            // Non-covariant control: fixed link without gauge transport
            let u_bad_v = mats[links[ei]].mat_vec(&psi_v_t);
            let bil_bad = vec_inner(&psi_u_t, &u_bad_v);
            non_cov_err = non_cov_err.max(bil_0.sub(bil_bad).norm_sq().sqrt());
        }
    }

    // Exact non-Abelian S^2 Bianchi identity on the closed octahedron boundary:
    // Basepoint v0 = 0; every face loop is conjugated to v0 along a spanning-tree path P(0 -> start):
    // Spanning tree rooted at 0: 0->2, 0->3, 0->4, 0->5, 0->2->1.
    // Verified exact product around S^2 cancels every oriented edge exactly once with its inverse:
    // F0(0,2,4) * [0->2] F1(2,1,4) [2->0] * [0->2->1] F2(1,3,4) [1->2->0] * [0->3] F3(3,0,4)...
    // Explicitly form the exact peeling sequence of the 8 faces around the closed S^2 boundary:
    //   P0: 0 -> 2 -> 4 -> 0
    //   P1: (0->2) [2 -> 1 -> 4 -> 2] (2->0)  => cancels (2,4) & (4,2)? Wait: let's order carefully!
    // Exact boundary peeling starting from basepoint 0:
    //   L0 = (0,2,4)          : 0 -> 2 -> 4 -> 0
    //   L1 = (0,4)(4,2,1)(1,4)(4,0)? Let's build the exact topological path conjugation!
    // Upper hemisphere around pole 4 (basepoint 0):
    //   U_N = (0->2->4->0) * (0->4->2->1->4->0) * (0->4->1->3->4->0) * (0->4->3->0)
    //       = (0->2->1->3->0)  [the exact equator loop!]
    // Lower hemisphere around pole 5 (basepoint 0), traversed in reverse equator order (0->3->1->2->0):
    //   U_S = (0->3->5->0) * (0->5->3->1->5->0) * (0->5->1->2->5->0) * (0->5->2->0)
    //       = (0->3->1->2->0) = (U_N)^{-1}!
    // Check: EVERY single one of the 8 factors is a basepoint-conjugated face holonomy of one of the 8 faces!
    let path = |vs: &[usize]| -> usize {
        let mut acc = 0usize;
        for w in vs.windows(2) {
            acc = q8_mul(acc, edge_val(&links, w[0], w[1]));
        }
        acc
    };
    let face_loops: [usize; 8] = [
        path(&[0, 2, 4, 0]),             // F0: (0,2,4)
        path(&[0, 4, 2, 1, 4, 0]),       // conj(0->4) of F1: (4,2,1) = (2,1,4)
        path(&[0, 4, 1, 3, 4, 0]),       // conj(0->4) of F2: (4,1,3) = (1,3,4)
        path(&[0, 4, 3, 0]),             // F3: (0,4,3) = (3,0,4)
        path(&[0, 3, 5, 0]),             // F7: (0,3,5)
        path(&[0, 5, 3, 1, 5, 0]),       // conj(0->5) of F6: (5,3,1) = (3,1,5)
        path(&[0, 5, 1, 2, 5, 0]),       // conj(0->5) of F5: (5,1,2) = (1,2,5)
        path(&[0, 5, 2, 0]),             // F4: (0,5,2) = (2,0,5)
    ];
    let mut prod_all = 0usize;
    for &fl in &face_loops {
        prod_all = q8_mul(prod_all, fl);
    }
    let closed_s2_bianchi_err = mats[prod_all].sub(&MatC::eye(2)).frob_norm();

    let mut prod_open7 = 0usize;
    for &fl in &face_loops[..7] {
        prod_open7 = q8_mul(prod_open7, fl);
    }
    let open_7face_bianchi_defect = mats[prod_open7].sub(&MatC::eye(2)).frob_norm();

    // Exact 8x8 dynamical Q_8 plaquette QCA on L^2(Q_8):
    // Group-basis |g> (g in 0..7):
    //   H_B = -g_B Re Tr(U(g)) diagonal in group basis
    //   H_E = electric Casimir in Peter-Weyl basis of Q_8:
    //     4 1D irreps (1: C=0, 1_i, 1_j, 1_k: C=1) + 2D spinor irrep (4 matrix entries, C=3/4)
    //   Build exact 8x8 unitary Fourier transform F from group basis to Peter-Weyl basis!
    let mut f_pw = MatC::zeros(8);
    let s8 = 1.0 / 8.0_f64.sqrt();
    let s4 = 0.5;
    for g in 0..8 {
        let axis = g / 2;
        // Row 0: trivial irrep 1
        f_pw.set(0, g, C64::from_re(s8));
        // Row 1: 1_i (+1 on {1, i}, -1 on {j, k})
        let c_i = if axis == 0 || axis == 1 { 1.0 } else { -1.0 };
        f_pw.set(1, g, C64::from_re(s8 * c_i));
        // Row 2: 1_j (+1 on {1, j}, -1 on {i, k})
        let c_j = if axis == 0 || axis == 2 { 1.0 } else { -1.0 };
        f_pw.set(2, g, C64::from_re(s8 * c_j));
        // Row 3: 1_k (+1 on {1, k}, -1 on {i, j})
        let c_k = if axis == 0 || axis == 3 { 1.0 } else { -1.0 };
        f_pw.set(3, g, C64::from_re(s8 * c_k));
        // Rows 4..8: 2D spinor irrep sqrt(2/8) * rho_2(g)_{r,c} = (1/2) * mats[g]_{r,c}
        f_pw.set(4, g, mats[g].get(0, 0).scale(s4));
        f_pw.set(5, g, mats[g].get(0, 1).scale(s4));
        f_pw.set(6, g, mats[g].get(1, 0).scale(s4));
        f_pw.set(7, g, mats[g].get(1, 1).scale(s4));
    }
    assert!(f_pw.unitarity_err() < 1e-14);

    // Electric Casimir diagonal in Peter-Weyl basis: 0 on trivial, 1.0 on 1_i,1_j,1_k, 0.75 on spinor 2
    let mut e_diag_pw = MatC::zeros(8);
    for r in 1..4 {
        e_diag_pw.set(r, r, C64::from_re(1.0));
    }
    for r in 4..8 {
        e_diag_pw.set(r, r, C64::from_re(0.75));
    }
    let e_op_q8 = f_pw.conj_transpose().mul(&e_diag_pw).mul(&f_pw);
    let h_e_q8 = e_op_q8.scale_c(C64::from_re(0.6));

    let mut retr_op = MatC::zeros(8);
    for g in 0..8 {
        retr_op.set(g, g, C64::from_re(mats[g].trace().re));
    }
    let h_b_q8 = retr_op.scale_c(C64::from_re(-0.7));

    let u_q8 = h_e_q8.expm_neg_i_dt(0.35).mul(&h_b_q8.expm_neg_i_dt(0.45));
    let q8_plaq_qca_unitarity_err = u_q8.unitarity_err();

    // Start in electric-flux vacuum |E = 0> = (1/sqrt(8)) sum_g |g>
    let mut psi_q8 = vec![C64::from_re(s8); 8];
    let raw_q8_e0 = expect_herm(&e_op_q8, &psi_q8);
    assert!(raw_q8_e0.abs() < 1e-14);
    let q8_plaq_qca_e_sq_t0 = if raw_q8_e0.abs() < 1e-15 { 0.0 } else { raw_q8_e0 };
    let mut q8_plaq_qca_e_sq_max = q8_plaq_qca_e_sq_t0;
    let mut q8_plaq_qca_retr_min = f64::INFINITY;
    let mut q8_plaq_qca_retr_max = f64::NEG_INFINITY;
    for _ in 0..=40 {
        let ev = expect_herm(&e_op_q8, &psi_q8);
        let rv = expect_herm(&retr_op, &psi_q8);
        q8_plaq_qca_e_sq_max = q8_plaq_qca_e_sq_max.max(ev);
        q8_plaq_qca_retr_min = q8_plaq_qca_retr_min.min(rv);
        q8_plaq_qca_retr_max = q8_plaq_qca_retr_max.max(rv);
        psi_q8 = u_q8.mat_vec(&psi_q8);
    }

    assert!(q8_unitarity_err < 1e-14);
    assert!(max_plaq_err < 1e-14);
    assert!(max_cov_err < 1e-14);
    assert!(non_cov_err > 1.0);
    assert!(closed_s2_bianchi_err < 1e-14);
    assert!(open_7face_bianchi_defect > 1.0);
    assert!(q8_plaq_qca_unitarity_err < 1e-14);
    assert!(q8_plaq_qca_e_sq_t0.abs() < 1e-14);
    assert!(q8_plaq_qca_e_sq_max > 0.3);
    assert!((q8_plaq_qca_retr_max - q8_plaq_qca_retr_min) > 0.5);

    OctahedronQ8Report {
        vertices: 6,
        edges: 12,
        faces: 8,
        euler_characteristic: 2,
        q8_closure_pairs: closure_ok,
        q8_unitarity_err,
        q8_nonabelian_comm_norm,
        max_plaquette_trace_invariance_err: max_plaq_err,
        max_covariant_bilinear_err: max_cov_err,
        non_covariant_bilinear_err: non_cov_err,
        closed_s2_bianchi_err,
        open_7face_bianchi_defect,
        q8_plaq_qca_unitarity_err,
        q8_plaq_qca_e_sq_t0,
        q8_plaq_qca_e_sq_max,
        q8_plaq_qca_retr_min,
        q8_plaq_qca_retr_max,
    }
}

// =========================================================================
// PART 5: Microscopic 100-dim SU(2) 2-Link Branching-Junction Suppression
//         & Effective Pre-Existing 1D Flux-Tube Detuning-Channel Bell Sweep
//
// Scope honesty:
//   5A runs the live microscopic 100-dim non-Abelian SU(2) matter + 2-link
//      Hamiltonian H(g^2) = H_hop + (g^2 / 2)(E_1^2 + E_2^2) directly,
//      proving that increasing g^2 suppresses transverse off-string branching
//      via the SU(2) spin-1/2 Casimir gap C_2 = 3/4 with exact Gauss invariance.
//   5B models an effective pre-existing 1D electric flux-tube detuning channel
//      whose transverse branching penalty sigma = (g^2 / 2) C_2 comes from the
//      off-tube electric-string creation energy. Full multi-hop dynamical
//      SU(2)/Q_8 gauge-QCA Bell propagation without pre-existing flux-tube
//      geometry remains explicitly open in Tier C.
// =========================================================================

struct Su2BranchingRow {
    g_sq: f64,
    sigma_eff: f64,
    sigma_over_j_eff: f64,
    unitarity_err: f64,
    p_branch_sim: f64,
    p_branch_analytic: f64,
    p_branch_err: f64,
    e2_sq_peak: f64,
}

struct Su2BranchingReport {
    hilbert_dim: usize,
    casimir_c2: f64,
    j_eff: f64,
    max_gauss_comm_hop_err: f64,
    max_gauss_comm_e_err: f64,
    nonabelian_gauss_comm_err: f64,
    min_gauss_gen_norm: f64,
    singlet_state_gauss_err: f64,
    subspace_leak_err: f64,
    rows: Vec<Su2BranchingRow>,
}

fn run_su2_gauge_branching_suppression() -> Su2BranchingReport {
    // 4 matter states on {v_1 = on-tube junction (site 0), v_2 = transverse branch (site 1)}
    // x 5 link states on incoming flux-tube link e_1 = (v_0 -> v_1)
    // x 5 link states on transverse branch link e_2 = (v_1 -> v_2)
    // Total Hilbert space dim = 4 * 5 * 5 = 100.
    let dim = 100usize;
    let idx = |site: usize, spin: usize, l1: usize, l2: usize| -> usize {
        ((2 * site + spin) * 5 + l1) * 5 + l2
    };

    // 6 non-Abelian SU(2) Gauss generators:
    //   G_{v_1}^a = Q_{v_1}^a + R_{e_1}^a + L_{e_2}^a
    //   G_{v_2}^a = Q_{v_2}^a + R_{e_2}^a
    let mut g_v1 = Vec::with_capacity(3);
    let mut g_v2 = Vec::with_capacity(3);
    for a in 0..3 {
        let sig = pauli2(a);
        let r1_op = link5_right(a);
        let l2_op = link5_left(a);
        let r2_op = link5_right(a);
        let mut gv1 = MatC::zeros(dim);
        let mut gv2 = MatC::zeros(dim);
        for s_out in 0..2 {
            for s_in in 0..2 {
                let qv = sig[s_out][s_in].scale(0.5);
                if qv.re != 0.0 || qv.im != 0.0 {
                    for l1 in 0..5 {
                        for l2 in 0..5 {
                            gv1.add_at(idx(0, s_out, l1, l2), idx(0, s_in, l1, l2), qv);
                            gv2.add_at(idx(1, s_out, l1, l2), idx(1, s_in, l1, l2), qv);
                        }
                    }
                }
            }
        }
        for site in 0..2 {
            for spin in 0..2 {
                for l1_out in 0..5 {
                    for l1_in in 0..5 {
                        let rv1 = r1_op.get(l1_out, l1_in);
                        if rv1.re != 0.0 || rv1.im != 0.0 {
                            for l2 in 0..5 {
                                gv1.add_at(
                                    idx(site, spin, l1_out, l2),
                                    idx(site, spin, l1_in, l2),
                                    rv1,
                                );
                            }
                        }
                    }
                }
                for l2_out in 0..5 {
                    for l2_in in 0..5 {
                        let lv2 = l2_op.get(l2_out, l2_in);
                        let rv2 = r2_op.get(l2_out, l2_in);
                        if lv2.re != 0.0 || lv2.im != 0.0 {
                            for l1 in 0..5 {
                                gv1.add_at(
                                    idx(site, spin, l1, l2_out),
                                    idx(site, spin, l1, l2_in),
                                    lv2,
                                );
                            }
                        }
                        if rv2.re != 0.0 || rv2.im != 0.0 {
                            for l1 in 0..5 {
                                gv2.add_at(
                                    idx(site, spin, l1, l2_out),
                                    idx(site, spin, l1, l2_in),
                                    rv2,
                                );
                            }
                        }
                    }
                }
            }
        }
        g_v1.push(gv1);
        g_v2.push(gv2);
    }

    let min_gauss_gen_norm = g_v1
        .iter()
        .chain(g_v2.iter())
        .map(|g| g.frob_norm())
        .fold(f64::INFINITY, f64::min);
    let nonabelian_gauss_comm_err = g_v1[0]
        .comm(&g_v1[1])
        .sub(&g_v1[2].scale_c(C64::I))
        .frob_norm();

    // Covariant matter hopping across transverse branch link e_2 = (v_1 -> v_2):
    //   H_hop = -t_h sum_{al, be} (|v_2, be><v_1, al| otimes I_{e_1} otimes U_{e_2; al, be} + h.c.)
    let t_h = 1.0_f64;
    let mut h_hop = MatC::zeros(dim);
    for al in 0..2 {
        for be in 0..2 {
            let u_ab = link5_u(al, be);
            let u_ab_dag = u_ab.conj_transpose();
            for l2_out in 0..5 {
                for l2_in in 0..5 {
                    let v1 = u_ab.get(l2_out, l2_in).scale(-t_h);
                    let v2 = u_ab_dag.get(l2_out, l2_in).scale(-t_h);
                    if v1.re != 0.0 || v1.im != 0.0 {
                        for l1 in 0..5 {
                            h_hop.add_at(idx(1, be, l1, l2_out), idx(0, al, l1, l2_in), v1);
                        }
                    }
                    if v2.re != 0.0 || v2.im != 0.0 {
                        for l1 in 0..5 {
                            h_hop.add_at(idx(0, al, l1, l2_out), idx(1, be, l1, l2_in), v2);
                        }
                    }
                }
            }
        }
    }

    // Electric-flux operators E_1^2 + E_2^2 and E_2^2 (with Casimir C_2 = 3/4 on excited links)
    let e_op = link5_e_sq();
    let mut e_tot_op = MatC::zeros(dim);
    let mut e2_op = MatC::zeros(dim);
    for site in 0..2 {
        for spin in 0..2 {
            for l1 in 0..5 {
                for l2 in 0..5 {
                    let k = idx(site, spin, l1, l2);
                    let e1v = e_op.get(l1, l1).re;
                    let e2v = e_op.get(l2, l2).re;
                    e_tot_op.set(k, k, C64::from_re(e1v + e2v));
                    e2_op.set(k, k, C64::from_re(e2v));
                }
            }
        }
    }

    let mut max_gauss_comm_hop_err = 0.0_f64;
    let mut max_gauss_comm_e_err = 0.0_f64;
    for g in g_v1.iter().chain(g_v2.iter()) {
        max_gauss_comm_hop_err = max_gauss_comm_hop_err.max(h_hop.comm(g).frob_norm());
        max_gauss_comm_e_err = max_gauss_comm_e_err.max(e_tot_op.comm(g).frob_norm());
    }

    // Exact Gauss-invariant states:
    //   |A> (on-tube at v_1, flux on e_1, vacuum on e_2): (1/sqrt(2)) sum_s |v_1, s> |0, s>_{e_1} |0>_{e_2}
    //   |B> (branched to v_2, flux on e_1 & e_2):         (1/2) sum_{s,b} |v_2, b> |0, s>_{e_1} |s, b>_{e_2}
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let mut state_a = vec![C64::ZERO; dim];
    let mut state_b = vec![C64::ZERO; dim];
    for s in 0..2 {
        state_a[idx(0, s, 1 + s, 0)] = C64::from_re(inv_s2);
        for b in 0..2 {
            state_b[idx(1, b, 1 + s, 1 + 2 * s + b)] = C64::from_re(0.5);
        }
    }

    let mut singlet_state_gauss_err = 0.0_f64;
    for g in g_v1.iter().chain(g_v2.iter()) {
        singlet_state_gauss_err = singlet_state_gauss_err.max(vec_norm(&g.mat_vec(&state_a)));
        singlet_state_gauss_err = singlet_state_gauss_err.max(vec_norm(&g.mat_vec(&state_b)));
    }

    // Verify zero leakage of H_hop |A> and H_hop |B> outside span{|A>, |B>} in the 100-dim space
    let ha = h_hop.mat_vec(&state_a);
    let hb = h_hop.mat_vec(&state_b);
    let proj_err = |v: &[C64]| -> f64 {
        let ca = vec_inner(&state_a, v);
        let cb = vec_inner(&state_b, v);
        let mut s = 0.0;
        for i in 0..dim {
            let r = ca.mul(state_a[i]).add(cb.mul(state_b[i]));
            s += v[i].sub(r).norm_sq();
        }
        s.sqrt()
    };
    let subspace_leak_err = proj_err(&ha).max(proj_err(&hb));

    let casimir_c2 = 0.75_f64;
    let j_eff = 2.0_f64.sqrt() * t_h;
    let g_sq_list = [0.0_f64, 4.0, 16.0, 40.0, 100.0];
    let mut rows = Vec::with_capacity(g_sq_list.len());

    for &g_sq in &g_sq_list {
        // Full 100x100 Hamiltonian H(g^2) = H_hop + (g^2 / 2)(E_1^2 + E_2^2)
        let mut h_full = h_hop.clone();
        for k in 0..dim {
            let ev = e_tot_op.get(k, k).re;
            h_full.add_at(k, k, C64::from_re(0.5 * g_sq * ev));
        }

        let sigma_eff = 0.5 * g_sq * casimir_c2;
        let omega = (sigma_eff * sigma_eff + 4.0 * j_eff * j_eff).sqrt();
        let t_peak = PI / omega;

        let u_peak = h_full.expm_neg_i_dt(t_peak);
        let unitarity_err = u_peak.unitarity_err();
        let psi_peak = u_peak.mat_vec(&state_a);
        assert!((vec_norm(&psi_peak) - 1.0).abs() < 1e-12);

        // Total probability of leaving on-tube site v_1 onto transverse branch site v_2
        let mut p_branch_sim = 0.0_f64;
        for spin in 0..2 {
            for l1 in 0..5 {
                for l2 in 0..5 {
                    p_branch_sim += psi_peak[idx(1, spin, l1, l2)].norm_sq();
                }
            }
        }
        let p_branch_analytic =
            (4.0 * j_eff * j_eff) / (sigma_eff * sigma_eff + 4.0 * j_eff * j_eff);
        let p_branch_err = (p_branch_sim - p_branch_analytic).abs();
        let e2_sq_peak = expect_herm(&e2_op, &psi_peak);

        assert!(unitarity_err < 1e-12);
        assert!(p_branch_err < 1e-11);
        assert!((e2_sq_peak - casimir_c2 * p_branch_sim).abs() < 1e-11);

        rows.push(Su2BranchingRow {
            g_sq,
            sigma_eff,
            sigma_over_j_eff: sigma_eff / j_eff,
            unitarity_err,
            p_branch_sim,
            p_branch_analytic,
            p_branch_err,
            e2_sq_peak,
        });
    }

    assert!(max_gauss_comm_hop_err < 1e-13);
    assert!(max_gauss_comm_e_err < 1e-13);
    assert!(nonabelian_gauss_comm_err < 1e-13);
    assert!(min_gauss_gen_norm > 1.0);
    assert!(singlet_state_gauss_err < 1e-14);
    assert!(subspace_leak_err < 1e-13);
    // Monotonic suppression from 1.0 at g^2 = 0 down to < 0.01 at g^2 = 100
    assert!((rows[0].p_branch_sim - 1.0).abs() < 1e-12);
    assert!(rows[rows.len() - 1].p_branch_sim < 0.01);
    for w in rows.windows(2) {
        assert!(w[1].p_branch_sim < w[0].p_branch_sim);
    }

    Su2BranchingReport {
        hilbert_dim: dim,
        casimir_c2,
        j_eff,
        max_gauss_comm_hop_err,
        max_gauss_comm_e_err,
        nonabelian_gauss_comm_err,
        min_gauss_gen_norm,
        singlet_state_gauss_err,
        subspace_leak_err,
        rows,
    }
}

struct BellSweepRow {
    hops: usize,
    sigma_over_j: f64,
    g_sq_from_su2_c2: f64,
    step_unitarity_err: f64,
    eta_sim: f64,
    eta_analytic: f64,
    eta_err: f64,
    s_raw: f64,
    s_uncond_gm_density: f64,
    s_uncond_gm_analytic: f64,
    eberhard_r: f64,
    s_eberhard: f64,
    j_eberhard: f64,
    clears_eberhard: bool,
    clears_garg_mermin: bool,
}

struct FixedBeatRow {
    hops: usize,
    sigma_over_j: f64,
    eta_fixed_beat: f64,
    s_uncond_fixed_beat: f64,
    clears_garg_mermin: bool,
}

fn chsh_uncond_from_9dim_bell(eta: f64) -> f64 {
    // Exact 3x3 single-arm qutrit measurement operator with outcomes:
    //   {|0>, |1>} -> cos(theta) sigma_z + sin(theta) sigma_x
    //   |loss> (index 2) -> deterministic +1 assignment!
    let make_obs = |theta: f64| -> MatC {
        let mut m = MatC::zeros(3);
        let c = theta.cos();
        let s = theta.sin();
        m.set(0, 0, C64::from_re(c));
        m.set(0, 1, C64::from_re(s));
        m.set(1, 0, C64::from_re(s));
        m.set(1, 1, C64::from_re(-c));
        m.set(2, 2, C64::ONE);
        m
    };

    let kron3 = |a: &MatC, b: &MatC| -> MatC {
        let mut out = MatC::zeros(9);
        for i in 0..3 {
            for j in 0..3 {
                for k in 0..3 {
                    for l in 0..3 {
                        out.set(3 * i + k, 3 * j + l, a.get(i, j).mul(b.get(k, l)));
                    }
                }
            }
        }
        out
    };

    // Exact 9x9 density matrix rho_out of |Phi+> passed through independent arm survival channel
    // (each arm survives with probability eta into qubit subspace and leaks into orthogonal
    // transverse branch |loss> with probability 1 - eta, traced over transverse branch index):
    //   rho_out = eta^2 |Phi+><Phi+|
    //           + eta (1 - eta) ( (I_2/2) otimes |loss><loss| + |loss><loss| otimes (I_2/2) )
    //           + (1 - eta)^2 |loss, loss><loss, loss|
    let mut rho = MatC::zeros(9);
    let p_dd = eta * eta;
    let p_dl = eta * (1.0 - eta);
    let p_ll = (1.0 - eta) * (1.0 - eta);
    // |Phi+> = (|0,0> + |1,1>) / sqrt(2) -> indices 0 and 4
    rho.add_at(0, 0, C64::from_re(0.5 * p_dd));
    rho.add_at(0, 4, C64::from_re(0.5 * p_dd));
    rho.add_at(4, 0, C64::from_re(0.5 * p_dd));
    rho.add_at(4, 4, C64::from_re(0.5 * p_dd));
    // Alice detected, Bob lost: |0,2><0,2| (idx 2) and |1,2><1,2| (idx 5)
    rho.add_at(2, 2, C64::from_re(0.5 * p_dl));
    rho.add_at(5, 5, C64::from_re(0.5 * p_dl));
    // Alice lost, Bob detected: |2,0><2,0| (idx 6) and |2,1><2,1| (idx 7)
    rho.add_at(6, 6, C64::from_re(0.5 * p_dl));
    rho.add_at(7, 7, C64::from_re(0.5 * p_dl));
    // Both lost: |2,2><2,2| (idx 8)
    rho.add_at(8, 8, C64::from_re(p_ll));

    let a0 = make_obs(0.0);
    let a1 = make_obs(0.5 * PI);
    let b0 = make_obs(0.25 * PI);
    let b1 = make_obs(-0.25 * PI);

    let corr = |a: &MatC, b: &MatC| -> f64 { kron3(a, b).mul(&rho).trace().re };
    corr(&a0, &b0) + corr(&a0, &b1) + corr(&a1, &b0) - corr(&a1, &b1)
}

fn simulate_flux_tube_arm(hops: usize, sigma_over_j: f64, dt_opt: Option<f64>) -> (f64, f64) {
    // 2*(hops + 1) Hilbert space:
    //   0..=hops: tube sites |tube, x>
    //   (hops+1)..(2*hops+2): transverse off-tube branch sites |branch, x>
    let j = 1.0;
    let sigma = sigma_over_j * j;
    let n_sites = hops + 1;
    let dim = 2 * n_sites;

    let mut u_branch = MatC::eye(dim);
    let omega = (sigma * sigma + 4.0 * j * j).sqrt();
    let dt = dt_opt.unwrap_or(PI / omega);
    let mut h_loc = MatC::zeros(2);
    h_loc.set(0, 1, C64::from_re(j));
    h_loc.set(1, 0, C64::from_re(j));
    h_loc.set(1, 1, C64::from_re(sigma));
    // Exact SU(2) exponential exp(-i dt H_loc) = exp(-i dt sigma/2) * [cos(theta) I - i sin(theta) (2/omega) H_0]
    let theta = 0.5 * omega * dt;
    let phase_arg = -0.5 * sigma * dt;
    let phase = C64::new(phase_arg.cos(), phase_arg.sin());
    let c = theta.cos();
    let s_norm = theta.sin() / (0.5 * omega);
    let mut u_loc = MatC::zeros(2);
    u_loc.set(0, 0, C64::new(c, s_norm * (0.5 * sigma)).mul(phase));
    u_loc.set(0, 1, C64::new(0.0, -s_norm * j).mul(phase));
    u_loc.set(1, 0, C64::new(0.0, -s_norm * j).mul(phase));
    u_loc.set(1, 1, C64::new(c, -s_norm * (0.5 * sigma)).mul(phase));
    // Cross-check exact Rodrigues exponential against scaling-and-squaring Taylor expm
    assert!(u_loc.sub(&h_loc.expm_neg_i_dt(dt)).frob_norm() < 1e-11);
    for x in 0..hops {
        let t_idx = x;
        let b_idx = n_sites + x;
        u_branch.set(t_idx, t_idx, u_loc.get(0, 0));
        u_branch.set(t_idx, b_idx, u_loc.get(0, 1));
        u_branch.set(b_idx, t_idx, u_loc.get(1, 0));
        u_branch.set(b_idx, b_idx, u_loc.get(1, 1));
    }

    // Exact unitary cyclic shift on tube sites (0 -> 1 -> ... -> hops -> 0), identity on branches
    let mut s_shift = MatC::zeros(dim);
    for x in 0..n_sites {
        s_shift.set((x + 1) % n_sites, x, C64::ONE);
        s_shift.set(n_sites + x, n_sites + x, C64::ONE);
    }

    let u_step = s_shift.mul(&u_branch);
    let step_unitarity_err = u_step.unitarity_err();
    assert!(step_unitarity_err < 1e-13);

    let mut psi = vec![C64::ZERO; dim];
    psi[0] = C64::ONE;
    for _ in 0..hops {
        psi = u_step.mat_vec(&psi);
    }
    assert!((vec_norm(&psi) - 1.0).abs() < 1e-12);
    let eta = psi[hops].norm_sq();
    (eta, step_unitarity_err)
}

fn run_flux_tube_bell_sweep() -> (Vec<BellSweepRow>, Vec<FixedBeatRow>) {
    let hops_list = [1usize, 2, 4, 8, 12];
    let sigma_list = [0.0, 1.0, 2.0, 5.0, 10.0, 20.0, 40.0];
    let eta_gm = 2.0 * (2.0_f64.sqrt() - 1.0);
    let eta_eb = 2.0 / 3.0;

    let mut rows = Vec::new();
    for &hops in &hops_list {
        for &sigma in &sigma_list {
            let (eta_sim, step_unitarity_err) = simulate_flux_tube_arm(hops, sigma, None);
            let p_stay = (sigma * sigma) / (sigma * sigma + 4.0);
            let eta_analytic = p_stay.powi(hops as i32);
            let eta_err = (eta_sim - eta_analytic).abs();
            assert!(eta_err < 1e-12);

            let s_raw = 2.0 * 2.0_f64.sqrt() * eta_sim * eta_sim;
            let s_uncond_gm_density = chsh_uncond_from_9dim_bell(eta_sim);
            let s_uncond_gm_analytic =
                2.0 * 2.0_f64.sqrt() * eta_sim * eta_sim + 2.0 * (1.0 - eta_sim) * (1.0 - eta_sim);
            assert!((s_uncond_gm_density - s_uncond_gm_analytic).abs() < 1e-13);

            let eberhard_r = if eta_sim > eta_eb {
                ((3.0 * eta_sim - 2.0) / 4.0).max(1e-4)
            } else {
                0.25
            };
            let s_eberhard = 2.0
                + 4.0
                    * (eta_sim * eberhard_r * eberhard_r / (1.0 + eberhard_r * eberhard_r))
                    * (eta_sim * (3.0 + eberhard_r) / (1.0 + eberhard_r) - 2.0);
            let j_eberhard = 0.25 * (s_eberhard - 2.0);

            let clears_eberhard = eta_sim > eta_eb && s_eberhard > 2.0;
            let clears_garg_mermin = eta_sim > eta_gm && s_uncond_gm_density > 2.0;

            rows.push(BellSweepRow {
                hops,
                sigma_over_j: sigma,
                g_sq_from_su2_c2: (2.0 * sigma) / 0.75,
                step_unitarity_err,
                eta_sim,
                eta_analytic,
                eta_err,
                s_raw,
                s_uncond_gm_density,
                s_uncond_gm_analytic,
                eberhard_r,
                s_eberhard,
                j_eberhard,
                clears_eberhard,
                clears_garg_mermin,
            });
        }
    }

    // Fixed universal beat dt = pi/2 control at L = 8
    let mut fixed_rows = Vec::new();
    for &sigma in &[0.0, 2.0, 10.0, 20.0, 40.0] {
        let (eta_fixed, _) = simulate_flux_tube_arm(8, sigma, Some(0.5 * PI));
        let s_fixed = chsh_uncond_from_9dim_bell(eta_fixed);
        fixed_rows.push(FixedBeatRow {
            hops: 8,
            sigma_over_j: sigma,
            eta_fixed_beat: eta_fixed,
            s_uncond_fixed_beat: s_fixed,
            clears_garg_mermin: eta_fixed > eta_gm && s_fixed > 2.0,
        });
    }

    (rows, fixed_rows)
}

fn fmt_f(x: f64) -> String {
    if x.abs() < 1e-300 {
        "0.0".to_string()
    } else if x.abs() < 1e-4 || x.abs() >= 1e6 {
        format!("{:.12e}", x)
    } else {
        format!("{:.12}", x)
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().collect();
    let mut is_smoke = false;
    let mut custom_out: Option<PathBuf> = None;
    let mut ai = 1usize;
    while ai < args.len() {
        match args[ai].as_str() {
            "--smoke" => {
                is_smoke = true;
                ai += 1;
            }
            "--mode" if ai + 1 < args.len() => {
                is_smoke = args[ai + 1] == "smoke";
                ai += 2;
            }
            "--out" if ai + 1 < args.len() => {
                custom_out = Some(PathBuf::from(&args[ai + 1]));
                ai += 2;
            }
            _ => {
                ai += 1;
            }
        }
    }

    if is_smoke {
        let rishon = run_su2_rishon_check();
        let single_link = run_single_link_full_qca();
        let octa = run_octahedron_q8_gauge();
        let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
        let smoke_json = format!(
            "{{\n\
  \"schema\": \"vibe-dynamical-quantum-link-qca-v1\",\n\
  \"mode\": \"smoke\",\n\
  \"deterministic\": true,\n\
  \"wall_ms\": {:.3},\n\
  \"su2_rishon_algebra\": {{\n\
    \"su2_left_comm_err\": {},\n\
    \"su2_right_comm_err\": {},\n\
    \"lr_comm_err\": {},\n\
    \"hermiticity_err\": {}\n\
  }},\n\
  \"single_link_full_qca\": {{\n\
    \"hilbert_dim\": {},\n\
    \"unitarity_err\": {},\n\
    \"max_gauss_comm_err\": {}\n\
  }},\n\
  \"octahedron_q8_gauge\": {{\n\
    \"closed_s2_bianchi_err\": {}\n\
  }}\n\
}}\n",
            wall_ms,
            fmt_f(rishon.su2_left_comm_err),
            fmt_f(rishon.su2_right_comm_err),
            fmt_f(rishon.lr_comm_err),
            fmt_f(rishon.hermiticity_err),
            single_link.hilbert_dim,
            fmt_f(single_link.unitarity_err),
            fmt_f(single_link.max_gauss_comm_err),
            fmt_f(octa.closed_s2_bianchi_err),
        );
        let out_path = custom_out.unwrap_or_else(|| {
            if let Ok(manifest_dir) = std::env::var("CARGO_MANIFEST_DIR") {
                PathBuf::from(manifest_dir).join("results-smoke.json")
            } else {
                PathBuf::from("results-smoke.json")
            }
        });
        if let Some(parent) = out_path.parent() {
            if !parent.as_os_str().is_empty() {
                let _ = std::fs::create_dir_all(parent);
            }
        }
        let mut f = File::create(&out_path).expect("failed to create smoke JSON");
        f.write_all(smoke_json.as_bytes())
            .expect("failed to write smoke JSON");
        println!(
            "dynamical-quantum-link-rust SMOKE DONE in {:.1} ms | 20d Gauss err={:.2e}, Q8 S2 Bianchi err={:.2e}",
            wall_ms, single_link.max_gauss_comm_err, octa.closed_s2_bianchi_err
        );
        return;
    }

    let rishon = run_su2_rishon_check();
    let single_link = run_single_link_full_qca();
    let triangle = run_triangle_plaquette_su2_qca();
    let octa = run_octahedron_q8_gauge();
    let su2_branching = run_su2_gauge_branching_suppression();
    let (bell_rows, fixed_rows) = run_flux_tube_bell_sweep();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Build deterministic JSON output
    let mut json = String::with_capacity(32768);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe-dynamical-quantum-link-qca-v1\",\n");
    json.push_str("  \"mode\": \"full\",\n");
    json.push_str("  \"deterministic\": true,\n");
    json.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Section 1: SU(2)_L x SU(2)_R rishon algebra
    json.push_str("  \"su2_rishon_algebra\": {\n");
    json.push_str("    \"link_dim\": 4,\n");
    json.push_str(&format!(
        "    \"su2_left_comm_err\": {},\n",
        fmt_f(rishon.su2_left_comm_err)
    ));
    json.push_str(&format!(
        "    \"su2_right_comm_err\": {},\n",
        fmt_f(rishon.su2_right_comm_err)
    ));
    json.push_str(&format!(
        "    \"lr_comm_err\": {},\n",
        fmt_f(rishon.lr_comm_err)
    ));
    json.push_str(&format!(
        "    \"hermiticity_err\": {},\n",
        fmt_f(rishon.hermiticity_err)
    ));
    json.push_str(&format!(
        "    \"casimir_left_err\": {},\n",
        fmt_f(rishon.casimir_left_err)
    ));
    json.push_str(&format!(
        "    \"casimir_right_err\": {},\n",
        fmt_f(rishon.casimir_right_err)
    ));
    json.push_str(&format!(
        "    \"swap_unitarity_err\": {},\n",
        fmt_f(rishon.swap_unitarity_err)
    ));
    json.push_str(&format!(
        "    \"swap_intertwine_err\": {},\n",
        fmt_f(rishon.swap_intertwine_err)
    ));
    json.push_str(&format!(
        "    \"total_casimir_err\": {}\n",
        fmt_f(rishon.total_casimir_err)
    ));
    json.push_str("  },\n");

    // Section 2: 20-dim full-space single-link matter+gauge QCA
    json.push_str("  \"single_link_full_qca\": {\n");
    json.push_str(&format!("    \"hilbert_dim\": {},\n", single_link.hilbert_dim));
    json.push_str(&format!(
        "    \"unitarity_err\": {},\n",
        fmt_f(single_link.unitarity_err)
    ));
    json.push_str(&format!(
        "    \"max_gauss_comm_err\": {},\n",
        fmt_f(single_link.max_gauss_comm_err)
    ));
    json.push_str(&format!(
        "    \"min_gauss_gen_norm\": {},\n",
        fmt_f(single_link.min_gauss_gen_norm)
    ));
    json.push_str(&format!(
        "    \"nonabelian_gauss_comm_err\": {},\n",
        fmt_f(single_link.nonabelian_gauss_comm_err)
    ));
    json.push_str(&format!(
        "    \"static_gauss_violation\": {},\n",
        fmt_f(single_link.static_gauss_violation)
    ));
    json.push_str(&format!("    \"t_steps\": {},\n", single_link.t_steps));
    json.push_str(&format!(
        "    \"dyn_e_sq_t0\": {},\n",
        fmt_f(single_link.dyn_e_sq_t0)
    ));
    json.push_str(&format!(
        "    \"dyn_e_sq_max\": {},\n",
        fmt_f(single_link.dyn_e_sq_max)
    ));
    json.push_str(&format!(
        "    \"dyn_e_sq_mean\": {},\n",
        fmt_f(single_link.dyn_e_sq_mean)
    ));
    json.push_str(&format!(
        "    \"dyn_pv_max\": {},\n",
        fmt_f(single_link.dyn_pv_max)
    ));
    json.push_str(&format!(
        "    \"static_e_sq_max\": {},\n",
        fmt_f(single_link.static_e_sq_max)
    ));
    json.push_str("    \"dyn_trace\": [\n");
    for (i, &(t, e, pv)) in single_link.dyn_trace.iter().enumerate() {
        let comma = if i + 1 < single_link.dyn_trace.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"t\": {}, \"e_sq\": {}, \"p_v\": {}}}{}\n",
            t,
            fmt_f(e),
            fmt_f(pv),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 3: Closed 3-vertex triangular plaquette SU(2) QCA
    json.push_str("  \"triangle_plaquette_su2_qca\": {\n");
    json.push_str("    \"vertices\": 3,\n");
    json.push_str("    \"edges\": 3,\n");
    json.push_str(&format!("    \"pure_gauge_dim\": {},\n", triangle.pure_gauge_dim));
    json.push_str(&format!(
        "    \"pure_gauge_unitarity_err\": {},\n",
        fmt_f(triangle.pure_gauge_unitarity_err)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_max_gauss_comm_err\": {},\n",
        fmt_f(triangle.pure_gauge_max_gauss_comm_err)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_min_gauss_norm\": {},\n",
        fmt_f(triangle.pure_gauge_min_gauss_norm)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_e_sq_t0\": {},\n",
        fmt_f(triangle.pure_gauge_e_sq_t0)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_e_sq_max\": {},\n",
        fmt_f(triangle.pure_gauge_e_sq_max)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_plaq_t0\": {},\n",
        fmt_f(triangle.pure_gauge_plaq_t0)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_plaq_min\": {},\n",
        fmt_f(triangle.pure_gauge_plaq_min)
    ));
    json.push_str(&format!(
        "    \"pure_gauge_plaq_max\": {},\n",
        fmt_f(triangle.pure_gauge_plaq_max)
    ));
    json.push_str(&format!(
        "    \"coupled_microscopic_dim\": {},\n",
        triangle.coupled_microscopic_dim
    ));
    json.push_str(&format!(
        "    \"coupled_singlet_dim\": {},\n",
        triangle.coupled_singlet_dim
    ));
    json.push_str(&format!(
        "    \"coupled_orthonorm_err\": {},\n",
        fmt_f(triangle.coupled_orthonorm_err)
    ));
    json.push_str(&format!(
        "    \"coupled_max_gauss_state_err\": {},\n",
        fmt_f(triangle.coupled_max_gauss_state_err)
    ));
    json.push_str(&format!(
        "    \"coupled_subspace_leak_err\": {},\n",
        fmt_f(triangle.coupled_subspace_leak_err)
    ));
    json.push_str(&format!(
        "    \"coupled_unitarity_err\": {},\n",
        fmt_f(triangle.coupled_unitarity_err)
    ));
    json.push_str(&format!(
        "    \"coupled_e_sq_t0\": {},\n",
        fmt_f(triangle.coupled_e_sq_t0)
    ));
    json.push_str(&format!(
        "    \"coupled_e_sq_max\": {},\n",
        fmt_f(triangle.coupled_e_sq_max)
    ));
    json.push_str(&format!(
        "    \"coupled_e_sq_mean\": {},\n",
        fmt_f(triangle.coupled_e_sq_mean)
    ));
    json.push_str(&format!(
        "    \"coupled_sep_prob_max\": {},\n",
        fmt_f(triangle.coupled_sep_prob_max)
    ));
    json.push_str(&format!(
        "    \"coupled_plaq_min\": {},\n",
        fmt_f(triangle.coupled_plaq_min)
    ));
    json.push_str(&format!(
        "    \"coupled_plaq_max\": {},\n",
        fmt_f(triangle.coupled_plaq_max)
    ));
    json.push_str("    \"coupled_trace\": [\n");
    for (i, &(t, e, p, s)) in triangle.coupled_trace.iter().enumerate() {
        let comma = if i + 1 < triangle.coupled_trace.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"t\": {}, \"e_sq\": {}, \"plaq\": {}, \"sep_prob\": {}}}{}\n",
            t,
            fmt_f(e),
            fmt_f(p),
            fmt_f(s),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 4: 6-vertex 24-cell octahedron Q_8 < 2T gauge + 8x8 dynamical Q_8 plaquette QCA
    json.push_str("  \"octahedron_q8_gauge\": {\n");
    json.push_str(&format!("    \"vertices\": {},\n", octa.vertices));
    json.push_str(&format!("    \"edges\": {},\n", octa.edges));
    json.push_str(&format!("    \"faces\": {},\n", octa.faces));
    json.push_str(&format!(
        "    \"euler_characteristic\": {},\n",
        octa.euler_characteristic
    ));
    json.push_str(&format!("    \"q8_closure_pairs\": {},\n", octa.q8_closure_pairs));
    json.push_str(&format!(
        "    \"q8_unitarity_err\": {},\n",
        fmt_f(octa.q8_unitarity_err)
    ));
    json.push_str(&format!(
        "    \"q8_nonabelian_comm_norm\": {},\n",
        fmt_f(octa.q8_nonabelian_comm_norm)
    ));
    json.push_str(&format!(
        "    \"max_plaquette_trace_invariance_err\": {},\n",
        fmt_f(octa.max_plaquette_trace_invariance_err)
    ));
    json.push_str(&format!(
        "    \"max_covariant_bilinear_err\": {},\n",
        fmt_f(octa.max_covariant_bilinear_err)
    ));
    json.push_str(&format!(
        "    \"non_covariant_bilinear_err\": {},\n",
        fmt_f(octa.non_covariant_bilinear_err)
    ));
    json.push_str(&format!(
        "    \"closed_s2_bianchi_err\": {},\n",
        fmt_f(octa.closed_s2_bianchi_err)
    ));
    json.push_str(&format!(
        "    \"open_7face_bianchi_defect\": {},\n",
        fmt_f(octa.open_7face_bianchi_defect)
    ));
    json.push_str(&format!(
        "    \"q8_plaq_qca_unitarity_err\": {},\n",
        fmt_f(octa.q8_plaq_qca_unitarity_err)
    ));
    json.push_str(&format!(
        "    \"q8_plaq_qca_e_sq_t0\": {},\n",
        fmt_f(octa.q8_plaq_qca_e_sq_t0)
    ));
    json.push_str(&format!(
        "    \"q8_plaq_qca_e_sq_max\": {},\n",
        fmt_f(octa.q8_plaq_qca_e_sq_max)
    ));
    json.push_str(&format!(
        "    \"q8_plaq_qca_retr_min\": {},\n",
        fmt_f(octa.q8_plaq_qca_retr_min)
    ));
    json.push_str(&format!(
        "    \"q8_plaq_qca_retr_max\": {}\n",
        fmt_f(octa.q8_plaq_qca_retr_max)
    ));
    json.push_str("  },\n");

    // Section 5: Effective pre-existing 1D electric flux-tube detuning channel
    //            + live microscopic 100-dim SU(2) 2-link branching-suppression check
    json.push_str("  \"flux_tube_bell_sweep\": {\n");
    json.push_str("    \"effective_preexisting_string_detuning_channel\": true,\n");
    json.push_str("    \"full_multi_hop_dynamical_gauge_qca_bell_open\": true,\n");
    json.push_str("    \"su2_spin_half_casimir_c2\": 0.75,\n");
    json.push_str(&format!("    \"eberhard_eta_threshold\": {},\n", fmt_f(2.0 / 3.0)));
    json.push_str(&format!(
        "    \"garg_mermin_eta_threshold\": {},\n",
        fmt_f(2.0 * (2.0_f64.sqrt() - 1.0))
    ));
    json.push_str("    \"su2_gauge_branching_suppression\": {\n");
    json.push_str(&format!(
        "      \"hilbert_dim\": {},\n",
        su2_branching.hilbert_dim
    ));
    json.push_str(&format!(
        "      \"casimir_c2\": {},\n",
        fmt_f(su2_branching.casimir_c2)
    ));
    json.push_str(&format!(
        "      \"j_eff\": {},\n",
        fmt_f(su2_branching.j_eff)
    ));
    json.push_str(&format!(
        "      \"max_gauss_comm_hop_err\": {},\n",
        fmt_f(su2_branching.max_gauss_comm_hop_err)
    ));
    json.push_str(&format!(
        "      \"max_gauss_comm_e_err\": {},\n",
        fmt_f(su2_branching.max_gauss_comm_e_err)
    ));
    json.push_str(&format!(
        "      \"nonabelian_gauss_comm_err\": {},\n",
        fmt_f(su2_branching.nonabelian_gauss_comm_err)
    ));
    json.push_str(&format!(
        "      \"min_gauss_gen_norm\": {},\n",
        fmt_f(su2_branching.min_gauss_gen_norm)
    ));
    json.push_str(&format!(
        "      \"singlet_state_gauss_err\": {},\n",
        fmt_f(su2_branching.singlet_state_gauss_err)
    ));
    json.push_str(&format!(
        "      \"subspace_leak_err\": {},\n",
        fmt_f(su2_branching.subspace_leak_err)
    ));
    json.push_str("      \"rows\": [\n");
    for (i, r) in su2_branching.rows.iter().enumerate() {
        let comma = if i + 1 < su2_branching.rows.len() { "," } else { "" };
        json.push_str(&format!(
            "        {{\"g_sq\": {}, \"sigma_eff\": {}, \"sigma_over_j_eff\": {}, \"unitarity_err\": {}, \"p_branch_sim\": {}, \"p_branch_analytic\": {}, \"p_branch_err\": {}, \"e2_sq_peak\": {}}}{}\n",
            fmt_f(r.g_sq),
            fmt_f(r.sigma_eff),
            fmt_f(r.sigma_over_j_eff),
            fmt_f(r.unitarity_err),
            fmt_f(r.p_branch_sim),
            fmt_f(r.p_branch_analytic),
            fmt_f(r.p_branch_err),
            fmt_f(r.e2_sq_peak),
            comma
        ));
    }
    json.push_str("      ]\n");
    json.push_str("    },\n");
    json.push_str("    \"rows\": [\n");
    for (i, r) in bell_rows.iter().enumerate() {
        let comma = if i + 1 < bell_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"hops\": {}, \"sigma_over_j\": {}, \"g_sq_from_su2_c2\": {}, \"step_unitarity_err\": {}, \"eta_sim\": {}, \"eta_analytic\": {}, \"eta_err\": {}, \"s_raw\": {}, \"s_uncond_gm_density\": {}, \"s_uncond_gm_analytic\": {}, \"eberhard_r\": {}, \"s_eberhard\": {}, \"j_eberhard\": {}, \"clears_eberhard\": {}, \"clears_garg_mermin\": {}}}{}\n",
            r.hops,
            fmt_f(r.sigma_over_j),
            fmt_f(r.g_sq_from_su2_c2),
            fmt_f(r.step_unitarity_err),
            fmt_f(r.eta_sim),
            fmt_f(r.eta_analytic),
            fmt_f(r.eta_err),
            fmt_f(r.s_raw),
            fmt_f(r.s_uncond_gm_density),
            fmt_f(r.s_uncond_gm_analytic),
            fmt_f(r.eberhard_r),
            fmt_f(r.s_eberhard),
            fmt_f(r.j_eberhard),
            r.clears_eberhard,
            r.clears_garg_mermin,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"fixed_beat_control_l8\": [\n");
    for (i, r) in fixed_rows.iter().enumerate() {
        let comma = if i + 1 < fixed_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"hops\": {}, \"sigma_over_j\": {}, \"eta_fixed_beat\": {}, \"s_uncond_fixed_beat\": {}, \"clears_garg_mermin\": {}}}{}\n",
            r.hops,
            fmt_f(r.sigma_over_j),
            fmt_f(r.eta_fixed_beat),
            fmt_f(r.s_uncond_fixed_beat),
            r.clears_garg_mermin,
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 6: Tier-C finite quantum-link vs continuum Kogut-Susskind Casimir boundary
    json.push_str("  \"tier_c_ks_boundary\": {\n");
    json.push_str("    \"q8_regular_dim\": 8,\n");
    json.push_str("    \"q8_irrep_dims\": [1, 1, 1, 1, 2],\n");
    json.push_str("    \"su2_peter_weyl_tower\": [\n");
    for two_j in 0..=6usize {
        let dim = (two_j + 1) * (two_j + 1);
        let cas = (two_j as f64) * ((two_j as f64) + 2.0) / 4.0;
        let comma = if two_j < 6 { "," } else { "" };
        json.push_str(&format!(
            "      {{\"two_j\": {}, \"block_dim\": {}, \"casimir\": {}, \"ceiling_at_block_dim\": {}}}{}\n",
            two_j,
            dim,
            fmt_f(cas),
            fmt_f(((dim as f64) - 1.0) / 4.0),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    // Write JSON output to --out or results-full.json alongside Cargo.toml
    let out_path = custom_out.unwrap_or_else(|| {
        if let Ok(manifest_dir) = std::env::var("CARGO_MANIFEST_DIR") {
            PathBuf::from(manifest_dir).join("results-full.json")
        } else {
            PathBuf::from("results-full.json")
        }
    });
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            let _ = std::fs::create_dir_all(parent);
        }
    }
    let mut f = File::create(&out_path).expect("failed to create results-full.json");
    f.write_all(json.as_bytes())
        .expect("failed to write results-full.json");

    println!(
        "dynamical-quantum-link-rust DONE in {:.1} ms | 20d Gauss err={:.2e}, 125d plaq Gauss err={:.2e}, 21d coupled leak={:.2e}, Q8 S2 Bianchi err={:.2e}, L=8 sigma/J=20 S_uncond={:.4}",
        wall_ms,
        single_link.max_gauss_comm_err,
        triangle.pure_gauge_max_gauss_comm_err,
        triangle.coupled_subspace_leak_err,
        octa.closed_s2_bianchi_err,
        bell_rows
            .iter()
            .find(|r| r.hops == 8 && (r.sigma_over_j - 20.0).abs() < 1e-9)
            .map(|r| r.s_uncond_gm_density)
            .unwrap_or(0.0)
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn su2_rishon_algebra_is_exact() {
        let r = run_su2_rishon_check();
        assert!(r.su2_left_comm_err < 1e-12);
        assert!(r.su2_right_comm_err < 1e-12);
        assert!(r.lr_comm_err < 1e-12);
        assert!(r.hermiticity_err < 1e-12);
        assert!(r.casimir_left_err < 1e-12);
        assert!(r.casimir_right_err < 1e-12);
        assert!(r.swap_unitarity_err < 1e-12);
    }

    #[test]
    fn single_link_qca_preserves_unitarity_and_gauss_law() {
        let s = run_single_link_full_qca();
        assert_eq!(s.hilbert_dim, 20);
        assert!(s.unitarity_err < 1e-12);
        assert!(s.max_gauss_comm_err < 1e-12);
        assert!(s.static_gauss_violation > 1e-3);
    }
}
