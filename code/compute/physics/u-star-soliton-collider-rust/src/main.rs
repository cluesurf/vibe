#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;

// ============================================================================
// 0. Exact Complex f64 Arithmetic & Exact Integer Z[zeta_9][1/6] Cyclotomic Ring
// ============================================================================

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
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
        }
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
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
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
        self.re.hypot(self.im)
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
}

/// Exact cyclotomic integer in Z[zeta_9] = Z[z] / (z^6 + z^3 + 1), with omega = z^3.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Z9([i128; 6]);

impl Z9 {
    const ZERO: Z9 = Z9([0, 0, 0, 0, 0, 0]);
    const ONE: Z9 = Z9([1, 0, 0, 0, 0, 0]);
    const OMEGA: Z9 = Z9([0, 0, 0, 1, 0, 0]);

    fn add(self, o: Self) -> Self {
        let mut r = [0i128; 6];
        for i in 0..6 {
            r[i] = self.0[i] + o.0[i];
        }
        Z9(r)
    }

    fn sub(self, o: Self) -> Self {
        let mut r = [0i128; 6];
        for i in 0..6 {
            r[i] = self.0[i] - o.0[i];
        }
        Z9(r)
    }

    fn scale(self, k: i128) -> Self {
        let mut r = [0i128; 6];
        for i in 0..6 {
            r[i] = self.0[i] * k;
        }
        Z9(r)
    }

    fn conj(self) -> Self {
        let a = self.0;
        Z9([a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]])
    }

    fn mul(self, o: Self) -> Self {
        let mut p = [0i128; 11];
        for i in 0..6 {
            for j in 0..6 {
                p[i + j] += self.0[i] * o.0[j];
            }
        }
        Z9([
            p[0] - p[6] + p[9],
            p[1] - p[7] + p[10],
            p[2] - p[8],
            p[3] - p[6],
            p[4] - p[7],
            p[5] - p[8],
        ])
    }
}

struct CyclotomicCheckpoint {
    d_unitarity_exact_zero_drift: bool,
    d_sq_eq_c_exact: bool,
    c_unitarity_exact_zero_drift: bool,
}

fn verify_cyclotomic_u_star_coins() -> CyclotomicCheckpoint {
    // Canonical U_* half-coin D = (1/2) * [[2 + omega, -omega], [-omega, 2 + omega]]
    // Full coin C = (1/2) * [[1 + omega, 1 - omega], [1 - omega, 1 + omega]]
    let d00 = Z9::ONE.scale(2).add(Z9::OMEGA);
    let d01 = Z9::OMEGA.scale(-1);
    let d_mat = [[d00, d01], [d01, d00]];

    let c00 = Z9::ONE.add(Z9::OMEGA);
    let c01 = Z9::ONE.sub(Z9::OMEGA);
    let c_mat = [[c00, c01], [c01, c00]];

    // Check D^H D == 4 * I_2 (since denominator is 2, 2*2 = 4)
    let mut d_unit_ok = true;
    for i in 0..2 {
        for j in 0..2 {
            let entry = d_mat[0][i]
                .conj()
                .mul(d_mat[0][j])
                .add(d_mat[1][i].conj().mul(d_mat[1][j]));
            let expected = if i == j { Z9::ONE.scale(4) } else { Z9::ZERO };
            if entry != expected {
                d_unit_ok = false;
            }
        }
    }

    // Check D^2 == 2 * C (since (1/2)^2 * num(D)^2 == (1/2) * num(C) <=> num(D)^2 == 2 * num(C))
    let mut d_sq_ok = true;
    for i in 0..2 {
        for j in 0..2 {
            let entry = d_mat[i][0]
                .mul(d_mat[0][j])
                .add(d_mat[i][1].mul(d_mat[1][j]));
            let expected = c_mat[i][j].scale(2);
            if entry != expected {
                d_sq_ok = false;
            }
        }
    }

    // Check C^H C == 4 * I_2
    let mut c_unit_ok = true;
    for i in 0..2 {
        for j in 0..2 {
            let entry = c_mat[0][i]
                .conj()
                .mul(c_mat[0][j])
                .add(c_mat[1][i].conj().mul(c_mat[1][j]));
            let expected = if i == j { Z9::ONE.scale(4) } else { Z9::ZERO };
            if entry != expected {
                c_unit_ok = false;
            }
        }
    }

    CyclotomicCheckpoint {
        d_unitarity_exact_zero_drift: d_unit_ok,
        d_sq_eq_c_exact: d_sq_ok,
        c_unitarity_exact_zero_drift: c_unit_ok,
    }
}

// ============================================================================
// 1. Small Dense Linear Algebra Helpers (Zero External Dependencies)
// ============================================================================

/// Solve A x = b for an n x n complex matrix A via partial-pivoting Gaussian elimination.
fn solve_linear_c64(a_in: &[C64], b_in: &[C64], n: usize) -> Vec<C64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for col in 0..n {
        let mut piv_row = col;
        let mut piv_val = a[col * n + col].norm_sq();
        for row in (col + 1)..n {
            let v = a[row * n + col].norm_sq();
            if v > piv_val {
                piv_val = v;
                piv_row = row;
            }
        }
        if piv_row != col {
            for k in col..n {
                a.swap(col * n + k, piv_row * n + k);
            }
            b.swap(col, piv_row);
        }
        let diag = a[col * n + col];
        for row in (col + 1)..n {
            let factor = a[row * n + col].div(diag);
            if factor.norm_sq() == 0.0 {
                continue;
            }
            a[row * n + col] = C64::ZERO;
            for k in (col + 1)..n {
                let sub_val = factor.mul(a[col * n + k]);
                a[row * n + k] = a[row * n + k].sub(sub_val);
            }
            let b_sub = factor.mul(b[col]);
            b[row] = b[row].sub(b_sub);
        }
    }
    let mut x = vec![C64::ZERO; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for k in (i + 1)..n {
            s = s.sub(a[i * n + k].mul(x[k]));
        }
        x[i] = s.div(a[i * n + i]);
    }
    x
}

fn mat_vec_c64(m: &[C64], v: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n];
    for i in 0..n {
        let mut acc = C64::ZERO;
        let row = i * n;
        for j in 0..n {
            acc = acc.add(m[row + j].mul(v[j]));
        }
        out[i] = acc;
    }
    out
}

fn inner_c64(a: &[C64], b: &[C64]) -> C64 {
    let mut acc = C64::ZERO;
    for i in 0..a.len() {
        acc = acc.add(a[i].conj().mul(b[i]));
    }
    acc
}

fn norm2_c64(v: &[C64]) -> f64 {
    let mut s = 0.0;
    for x in v {
        s += x.norm_sq();
    }
    s.sqrt()
}

fn normalize_c64(v: &mut [C64]) {
    let n = norm2_c64(v);
    if n > 0.0 {
        let inv = 1.0 / n;
        for x in v.iter_mut() {
            *x = x.scale(inv);
        }
    }
}

/// Exact 3-point DFT magnetic Z_3 plaquette/winding unitary exp(+i theta * 2 * cos(2 pi m/3)).
fn apply_z3_winding_unitary(psi: &mut [C64], i0: usize, i1: usize, i2: usize, theta: f64) {
    let two_pi_3 = 2.0 * PI / 3.0;
    let inv_sqrt3 = 1.0 / 3.0_f64.sqrt();
    let w = C64::from_polar(1.0, two_pi_3);
    let w2 = C64::from_polar(1.0, -two_pi_3);

    let x0 = psi[i0];
    let x1 = psi[i1];
    let x2 = psi[i2];

    let y0 = x0.add(x1).add(x2).scale(inv_sqrt3);
    let y1 = x0.add(x1.mul(w2)).add(x2.mul(w)).scale(inv_sqrt3);
    let y2 = x0.add(x1.mul(w)).add(x2.mul(w2)).scale(inv_sqrt3);

    let e0 = C64::from_polar(1.0, theta * 2.0);
    let e1 = C64::from_polar(1.0, -theta);
    let e2 = e1;

    let z0 = y0.mul(e0);
    let z1 = y1.mul(e1);
    let z2 = y2.mul(e2);

    psi[i0] = z0.add(z1).add(z2).scale(inv_sqrt3);
    psi[i1] = z0.add(z1.mul(w)).add(z2.mul(w2)).scale(inv_sqrt3);
    psi[i2] = z0.add(z1.mul(w2)).add(z2.mul(w)).scale(inv_sqrt3);
}

// ============================================================================
// 2. Part 1A: Explicit 243-Dim Z_3 Meson+Link Kogut-Susskind Gauss Law
// ============================================================================

struct ExplicitMesonGaussResult {
    explicit_dim: usize,
    physical_gauss_dim: usize,
    unitarity_err: f64,
    hamiltonian_gauss_comm_err: f64,
    unitary_gauss_comm_err: f64,
    gauss_min_dist_from_id: f64,
    gauss_min_pairwise_dist: f64,
    gauss_product_err: f64,
    reversal_10beat_err: f64,
}

fn meson3_idx(xq: usize, xa: usize, e: [usize; 3]) -> usize {
    ((xq * 3 + xa) * 27) + (e[0] * 9 + e[1] * 3 + e[2])
}

fn meson3_decode(idx: usize) -> (usize, usize, [usize; 3]) {
    let qa = idx / 27;
    let xq = qa / 3;
    let xa = qa % 3;
    let rem = idx % 27;
    (xq, xa, [rem / 9, (rem / 3) % 3, rem % 3])
}

fn meson3_gauss_charge(v: usize, xq: usize, xa: usize, e: [usize; 3]) -> usize {
    let q_v = ((if v == xq { 1 } else { 0 }) + (if v == xa { 2 } else { 0 })) % 3;
    let prev = (v + 2) % 3;
    (e[v] + 3 - e[prev] + 3 - q_v) % 3
}

fn apply_meson3_unitary_step(psi: &mut [C64], dt: f64, break_lockstep: bool) {
    let dim = 243usize;
    let g_e = 1.4_f64;
    let g_b = 0.25_f64;
    let t_hop = 0.35_f64;

    // 1. Half electric flux phase
    for i in 0..dim {
        let (_, _, e) = meson3_decode(i);
        let active = (e[0] != 0) as usize + (e[1] != 0) as usize + (e[2] != 0) as usize;
        let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active as f64));
        psi[i] = psi[i].mul(ph);
    }

    // 2. Half magnetic winding unitary
    for xq in 0..3 {
        for xa in 0..3 {
            for e1 in 0..3 {
                for e2 in 0..3 {
                    let i0 = meson3_idx(xq, xa, [0, e1, e2]);
                    let i1 = meson3_idx(xq, xa, [1, (e1 + 1) % 3, (e2 + 1) % 3]);
                    let i2 = meson3_idx(xq, xa, [2, (e1 + 2) % 3, (e2 + 2) % 3]);
                    apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * g_b);
                }
            }
        }
    }

    // 3. Exact 16-term Taylor exponential exp(-i dt H_hop) for quark & antiquark lockstep hops
    let mut term = psi.to_vec();
    let mut acc = psi.to_vec();
    let mut next = vec![C64::ZERO; dim];
    for order in 1..=16usize {
        for x in next.iter_mut() {
            *x = C64::ZERO;
        }
        let coeff = C64::new(0.0, -dt * t_hop / (order as f64));
        for e_code in 0..27 {
            let e = [e_code / 9, (e_code / 3) % 3, e_code % 3];
            // Quark hop xq -> (xq + 1) % 3 with e[xq] -> (e[xq] + 2) % 3
            for xq in 0..3 {
                let xq_n = (xq + 1) % 3;
                let mut e_to = e;
                if !(break_lockstep && xq == 0) {
                    e_to[xq] = (e_to[xq] + 2) % 3;
                }
                for xa in 0..3 {
                    let ia = meson3_idx(xq, xa, e);
                    let ib = meson3_idx(xq_n, xa, e_to);
                    next[ia] = next[ia].add(term[ib].mul(coeff));
                    next[ib] = next[ib].add(term[ia].mul(coeff));
                }
            }
            // Antiquark hop xa -> (xa + 1) % 3 with e[xa] -> (e[xa] + 1) % 3
            for xa in 0..3 {
                let xa_n = (xa + 1) % 3;
                let mut e_to = e;
                e_to[xa] = (e_to[xa] + 1) % 3;
                for xq in 0..3 {
                    let ia = meson3_idx(xq, xa, e);
                    let ib = meson3_idx(xq, xa_n, e_to);
                    next[ia] = next[ia].add(term[ib].mul(coeff));
                    next[ib] = next[ib].add(term[ia].mul(coeff));
                }
            }
        }
        for i in 0..dim {
            acc[i] = acc[i].add(next[i]);
            term[i] = next[i];
        }
    }
    psi.copy_from_slice(&acc);

    // 4. Half magnetic winding unitary
    for xq in 0..3 {
        for xa in 0..3 {
            for e1 in 0..3 {
                for e2 in 0..3 {
                    let i0 = meson3_idx(xq, xa, [0, e1, e2]);
                    let i1 = meson3_idx(xq, xa, [1, (e1 + 1) % 3, (e2 + 1) % 3]);
                    let i2 = meson3_idx(xq, xa, [2, (e1 + 2) % 3, (e2 + 2) % 3]);
                    apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * g_b);
                }
            }
        }
    }

    // 5. Half electric flux phase
    for i in 0..dim {
        let (_, _, e) = meson3_decode(i);
        let active = (e[0] != 0) as usize + (e[1] != 0) as usize + (e[2] != 0) as usize;
        let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active as f64));
        psi[i] = psi[i].mul(ph);
    }
}

fn verify_explicit_243_meson_gauss(break_lockstep: bool) -> ExplicitMesonGaussResult {
    let dim = 243usize;
    let omega = C64::from_polar(1.0, 2.0 * PI / 3.0);
    let omega_pows = [C64::ONE, omega, omega.mul(omega)];

    let mut g_diag = vec![vec![C64::ZERO; dim]; 3];
    let mut phys_dim = 0usize;
    for i in 0..dim {
        let (xq, xa, e) = meson3_decode(i);
        let mut all_zero = true;
        for v in 0..3 {
            let gv = meson3_gauss_charge(v, xq, xa, e);
            if gv != 0 {
                all_zero = false;
            }
            g_diag[v][i] = omega_pows[gv];
        }
        if all_zero {
            phys_dim += 1;
        }
    }

    let mut min_dist_id = f64::INFINITY;
    for v in 0..3 {
        let mut sq = 0.0;
        for i in 0..dim {
            sq += g_diag[v][i].sub(C64::ONE).norm_sq();
        }
        min_dist_id = min_dist_id.min(sq.sqrt());
    }
    let mut min_pair_dist = f64::INFINITY;
    for u in 0..3 {
        for v in (u + 1)..3 {
            let mut sq = 0.0;
            for i in 0..dim {
                sq += g_diag[u][i].sub(g_diag[v][i]).norm_sq();
            }
            min_pair_dist = min_pair_dist.min(sq.sqrt());
        }
    }
    let mut prod_sq = 0.0;
    for i in 0..dim {
        let p = g_diag[0][i].mul(g_diag[1][i]).mul(g_diag[2][i]);
        prod_sq += p.sub(C64::ONE).norm_sq();
    }
    let gauss_product_err = prod_sq.sqrt();

    // Direct sparse Hamiltonian commutation max_v ||[H, G_v]||_F
    let t_hop = 0.35_f64;
    let g_b = 0.25_f64;
    let mut ham_comm_sq = [0.0_f64; 3];
    for e_code in 0..27 {
        let e = [e_code / 9, (e_code / 3) % 3, e_code % 3];
        for xq in 0..3 {
            let xq_n = (xq + 1) % 3;
            let mut e_to = e;
            if !(break_lockstep && xq == 0) {
                e_to[xq] = (e_to[xq] + 2) % 3;
            }
            for xa in 0..3 {
                let ia = meson3_idx(xq, xa, e);
                let ib = meson3_idx(xq_n, xa, e_to);
                for v in 0..3 {
                    let d1 = C64::new(t_hop, 0.0).mul(g_diag[v][ib].sub(g_diag[v][ia]));
                    let d2 = C64::new(t_hop, 0.0).mul(g_diag[v][ia].sub(g_diag[v][ib]));
                    ham_comm_sq[v] += d1.norm_sq() + d2.norm_sq();
                }
            }
        }
        for xa in 0..3 {
            let xa_n = (xa + 1) % 3;
            let mut e_to = e;
            e_to[xa] = (e_to[xa] + 1) % 3;
            for xq in 0..3 {
                let ia = meson3_idx(xq, xa, e);
                let ib = meson3_idx(xq, xa_n, e_to);
                for v in 0..3 {
                    let d1 = C64::new(t_hop, 0.0).mul(g_diag[v][ib].sub(g_diag[v][ia]));
                    let d2 = C64::new(t_hop, 0.0).mul(g_diag[v][ia].sub(g_diag[v][ib]));
                    ham_comm_sq[v] += d1.norm_sq() + d2.norm_sq();
                }
            }
        }
        let ep = [(e[0] + 1) % 3, (e[1] + 1) % 3, (e[2] + 1) % 3];
        let em = [(e[0] + 2) % 3, (e[1] + 2) % 3, (e[2] + 2) % 3];
        for xq in 0..3 {
            for xa in 0..3 {
                let i = meson3_idx(xq, xa, e);
                let jp = meson3_idx(xq, xa, ep);
                let jm = meson3_idx(xq, xa, em);
                for v in 0..3 {
                    let dp = C64::new(-g_b, 0.0).mul(g_diag[v][jp].sub(g_diag[v][i]));
                    let dm = C64::new(-g_b, 0.0).mul(g_diag[v][jm].sub(g_diag[v][i]));
                    ham_comm_sq[v] += dp.norm_sq() + dm.norm_sq();
                }
            }
        }
    }
    let hamiltonian_gauss_comm_err = ham_comm_sq
        .iter()
        .map(|s| s.sqrt())
        .fold(0.0_f64, f64::max);

    // Build full 243 x 243 unitary matrix U
    let dt = 0.40_f64;
    let mut u_mat = vec![C64::ZERO; dim * dim];
    let mut psi = vec![C64::ZERO; dim];
    for col in 0..dim {
        for x in psi.iter_mut() {
            *x = C64::ZERO;
        }
        psi[col] = C64::ONE;
        apply_meson3_unitary_step(&mut psi, dt, break_lockstep);
        for row in 0..dim {
            u_mat[row * dim + col] = psi[row];
        }
    }

    // Check ||U^H U - I_243||_F
    let mut unit_sq = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            let mut acc = C64::ZERO;
            for k in 0..dim {
                acc = acc.add(u_mat[k * dim + i].conj().mul(u_mat[k * dim + j]));
            }
            if i == j {
                acc = acc.sub(C64::ONE);
            }
            unit_sq += acc.norm_sq();
        }
    }
    let unitarity_err = unit_sq.sqrt();

    // Check max_v ||U G_v - G_v U||_F
    let mut max_comm = 0.0_f64;
    for v in 0..3 {
        let mut comm_sq = 0.0;
        for i in 0..dim {
            let gi = g_diag[v][i];
            for j in 0..dim {
                let gj = g_diag[v][j];
                let diff = u_mat[i * dim + j].mul(gj.sub(gi));
                comm_sq += diff.norm_sq();
            }
        }
        max_comm = max_comm.max(comm_sq.sqrt());
    }

    // 10-beat forward + exact backward reversal error on physical Gauss state |(0, 0, [0,0,0])>
    let mut psi_rev = vec![C64::ZERO; dim];
    let init_idx = meson3_idx(0, 0, [0, 0, 0]);
    psi_rev[init_idx] = C64::ONE;
    for _ in 0..10 {
        apply_meson3_unitary_step(&mut psi_rev, dt, break_lockstep);
    }
    for _ in 0..10 {
        apply_meson3_unitary_step(&mut psi_rev, -dt, break_lockstep);
    }
    psi_rev[init_idx] = psi_rev[init_idx].sub(C64::ONE);
    let reversal_10beat_err = norm2_c64(&psi_rev);

    ExplicitMesonGaussResult {
        explicit_dim: dim,
        physical_gauss_dim: phys_dim,
        unitarity_err,
        hamiltonian_gauss_comm_err,
        unitary_gauss_comm_err: max_comm,
        gauss_min_dist_from_id: min_dist_id,
        gauss_min_pairwise_dist: min_pair_dist,
        gauss_product_err,
        reversal_10beat_err,
    }
}

// ============================================================================
// 3. Part 1B: Moving Z_3 Flux-Tube Meson Solitons, Relativistic Dispersion &
//    g_conf Threshold Scan + 4D D_4 vs Z^4 Isotropy Contrast
// ============================================================================

const SOLITON_MASS_M0: f64 = 0.35;
const SOLITON_VEL_V: f64 = 0.95;
const SOLITON_WILSON_R: f64 = 0.08;
const SOLITON_GB: f64 = 0.12;
const SOLITON_NSUB: usize = 4;
const SOLITON_DT: f64 = 0.25;

fn active_links_ring(d: usize, w: usize, l_len: usize) -> usize {
    match w {
        0 => d,
        2 => l_len - d,
        _ => l_len,
    }
}

fn signed_sep(d: usize, l_len: usize) -> i32 {
    if d <= l_len / 2 {
        d as i32
    } else {
        (d as i32) - (l_len as i32)
    }
}

fn bloch_idx(d: usize, w: usize, sq: usize, sa: usize) -> usize {
    ((d * 3 + w) * 4) + (sq * 2 + sa)
}

/// Apply scalar-confining electric flux phase exp(-i * half_dt * (g_conf/2) * n_links * (sigma_x^q + sigma_x^a)).
/// Diagonal in (d, w), strictly commutes with every Z_3 Gauss operator G_v, and free of Klein dissolution.
fn apply_scalar_electric_phase_4spin(psi: &mut [C64], base: usize, phase_unit: f64) {
    // In sigma_x eigenbasis |++>, |+->, |-+>, |-->:
    // eigenvalues of (sigma_x^q + sigma_x^a)/2 are +1, 0, 0, -1.
    let c00 = psi[base];
    let c01 = psi[base + 1];
    let c10 = psi[base + 2];
    let c11 = psi[base + 3];

    let v_pp = c00.add(c01).add(c10).add(c11).scale(0.5);
    let v_pm = c00.sub(c01).add(c10).sub(c11).scale(0.5);
    let v_mp = c00.add(c01).sub(c10).sub(c11).scale(0.5);
    let v_mm = c00.sub(c01).sub(c10).add(c11).scale(0.5);

    let ph_p = C64::from_polar(1.0, -phase_unit);
    let ph_m = C64::from_polar(1.0, phase_unit);

    let w_pp = v_pp.mul(ph_p);
    let w_pm = v_pm;
    let w_mp = v_mp;
    let w_mm = v_mm.mul(ph_m);

    psi[base] = w_pp.add(w_pm).add(w_mp).add(w_mm).scale(0.5);
    psi[base + 1] = w_pp.sub(w_pm).add(w_mp).sub(w_mm).scale(0.5);
    psi[base + 2] = w_pp.add(w_pm).sub(w_mp).sub(w_mm).scale(0.5);
    psi[base + 3] = w_pp.sub(w_pm).sub(w_mp).add(w_mm).scale(0.5);
}

/// Apply sparse Dirac-Wilson kinetic+mass Hamiltonian H_dirac(K) in exact center-of-mass Bloch sector K.
/// Basis: |K; d, w, s_q, s_a> = (1/sqrt(L)) sum_{x_q} e^{i K x_q} |x_q, (x_q + d) mod L, w, s_q, s_a>.
fn apply_bloch_h_dirac(src: &[C64], dst: &mut [C64], l_len: usize, k_mom: f64) {
    let dim = l_len * 12;
    for x in dst.iter_mut().take(dim) {
        *x = C64::ZERO;
    }
    let e_mk = C64::from_polar(1.0, -k_mom);
    let e_pk = C64::from_polar(1.0, k_mom);
    let m_eff = SOLITON_MASS_M0 + SOLITON_WILSON_R;
    let hop_v = C64::new(0.0, -0.5 * SOLITON_VEL_V); // -i v / 2 for |x+1><x| on R, +i v / 2 on L
    let hop_w = C64::new(-0.5 * SOLITON_WILSON_R, 0.0);

    for d in 0..l_len {
        let d_minus = (d + l_len - 1) % l_len;
        let d_plus = (d + 1) % l_len;
        for w in 0..3 {
            // Winding shift rules under quark hop x_q -> x_q + 1 (d -> d - 1):
            // wraps iff x_q == x_a (d == 0): w -> (w + 2) % 3
            let w_q_fwd = if d == 0 { (w + 2) % 3 } else { w };
            // Quark hop x_q -> x_q - 1 (d -> d + 1):
            // wraps iff (x_q - 1) == x_a (d == l_len - 1): w -> (w + 1) % 3
            let w_q_bwd = if d == l_len - 1 { (w + 1) % 3 } else { w };
            // Antiquark hop x_a -> x_a + 1 (d -> d + 1):
            // wraps iff (x_a + 1) == x_q (d == l_len - 1): w -> (w + 1) % 3
            let w_a_fwd = if d == l_len - 1 { (w + 1) % 3 } else { w };
            // Antiquark hop x_a -> x_a - 1 (d -> d - 1):
            // wraps iff x_a == x_q (d == 0): w -> (w + 2) % 3
            let w_a_bwd = if d == 0 { (w + 2) % 3 } else { w };

            for sq in 0..2 {
                let sgn_q = if sq == 0 { 1.0 } else { -1.0 };
                let sq_flip = 1 - sq;
                for sa in 0..2 {
                    let sgn_a = if sa == 0 { 1.0 } else { -1.0 };
                    let sa_flip = 1 - sa;
                    let idx = bloch_idx(d, w, sq, sa);
                    let amp = src[idx];
                    if amp.norm_sq() == 0.0 {
                        continue;
                    }

                    // On-site mass + Wilson diagonal: m_eff * (sigma_x^q + sigma_x^a)
                    let idx_qf = bloch_idx(d, w, sq_flip, sa);
                    let idx_af = bloch_idx(d, w, sq, sa_flip);
                    dst[idx_qf] = dst[idx_qf].add(amp.scale(m_eff));
                    dst[idx_af] = dst[idx_af].add(amp.scale(m_eff));

                    // Quark forward hop x_q -> x_q + 1 picks up Bloch factor e^{-i K}
                    // (since |x_q + 1> in |K> has coefficient e^{i K (x_q + 1)} = e^{i K} e^{i K x_q},
                    //  so <K; d-1 | T_q^+ | K; d> = e^{-i K})
                    let j_q_fwd_same = bloch_idx(d_minus, w_q_fwd, sq, sa);
                    let j_q_fwd_flip = bloch_idx(d_minus, w_q_fwd, sq_flip, sa);
                    dst[j_q_fwd_same] = dst[j_q_fwd_same].add(amp.mul(e_mk).mul(hop_v.scale(sgn_q)));
                    dst[j_q_fwd_flip] = dst[j_q_fwd_flip].add(amp.mul(e_mk).mul(hop_w));

                    // Quark backward hop x_q -> x_q - 1 picks up Bloch factor e^{+i K}
                    let j_q_bwd_same = bloch_idx(d_plus, w_q_bwd, sq, sa);
                    let j_q_bwd_flip = bloch_idx(d_plus, w_q_bwd, sq_flip, sa);
                    dst[j_q_bwd_same] =
                        dst[j_q_bwd_same].add(amp.mul(e_pk).mul(hop_v.conj().scale(sgn_q)));
                    dst[j_q_bwd_flip] = dst[j_q_bwd_flip].add(amp.mul(e_pk).mul(hop_w));

                    // Antiquark forward hop x_a -> x_a + 1 (x_q fixed, no Bloch phase)
                    let j_a_fwd_same = bloch_idx(d_plus, w_a_fwd, sq, sa);
                    let j_a_fwd_flip = bloch_idx(d_plus, w_a_fwd, sq, sa_flip);
                    dst[j_a_fwd_same] = dst[j_a_fwd_same].add(amp.mul(hop_v.scale(sgn_a)));
                    dst[j_a_fwd_flip] = dst[j_a_fwd_flip].add(amp.mul(hop_w));

                    // Antiquark backward hop x_a -> x_a - 1 (x_q fixed, no Bloch phase)
                    let j_a_bwd_same = bloch_idx(d_minus, w_a_bwd, sq, sa);
                    let j_a_bwd_flip = bloch_idx(d_minus, w_a_bwd, sq, sa_flip);
                    dst[j_a_bwd_same] = dst[j_a_bwd_same].add(amp.mul(hop_v.conj().scale(sgn_a)));
                    dst[j_a_bwd_flip] = dst[j_a_bwd_flip].add(amp.mul(hop_w));
                }
            }
        }
    }
}

fn apply_bloch_u_beat(psi: &mut [C64], l_len: usize, k_mom: f64, g_conf: f64, sign: f64) {
    let dim = l_len * 12;
    let dt = sign * SOLITON_DT;
    let mut term = vec![C64::ZERO; dim];
    let mut next = vec![C64::ZERO; dim];
    let mut acc = vec![C64::ZERO; dim];

    for _sub in 0..SOLITON_NSUB {
        // 1. Half scalar electric flux phase
        if g_conf != 0.0 {
            for d in 0..l_len {
                for w in 0..3 {
                    let nl = active_links_ring(d, w, l_len) as f64;
                    let base = bloch_idx(d, w, 0, 0);
                    apply_scalar_electric_phase_4spin(psi, base, 0.5 * dt * g_conf * nl);
                }
            }
        }
        // 2. Half magnetic winding shift
        for d in 0..l_len {
            for s in 0..4 {
                let i0 = (d * 3) * 4 + s;
                let i1 = (d * 3 + 1) * 4 + s;
                let i2 = (d * 3 + 2) * 4 + s;
                apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * SOLITON_GB);
            }
        }
        // 3. Exact 16-term Taylor exponential exp(-i dt H_dirac(K))
        term.copy_from_slice(psi);
        acc.copy_from_slice(psi);
        for order in 1..=16usize {
            apply_bloch_h_dirac(&term, &mut next, l_len, k_mom);
            let fac = C64::new(0.0, -dt / (order as f64));
            for i in 0..dim {
                let v = next[i].mul(fac);
                acc[i] = acc[i].add(v);
                term[i] = v;
            }
        }
        psi.copy_from_slice(&acc);
        // 4. Half magnetic winding shift
        for d in 0..l_len {
            for s in 0..4 {
                let i0 = (d * 3) * 4 + s;
                let i1 = (d * 3 + 1) * 4 + s;
                let i2 = (d * 3 + 2) * 4 + s;
                apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * SOLITON_GB);
            }
        }
        // 5. Half scalar electric flux phase
        if g_conf != 0.0 {
            for d in 0..l_len {
                for w in 0..3 {
                    let nl = active_links_ring(d, w, l_len) as f64;
                    let base = bloch_idx(d, w, 0, 0);
                    apply_scalar_electric_phase_4spin(psi, base, 0.5 * dt * g_conf * nl);
                }
            }
        }
    }
}

struct SolitonEigenmode {
    k_mom: f64,
    omega: f64,
    eigen_residual: f64,
    bound_prob_r2: f64,
    vec: Vec<C64>,
}

/// Extract the exact bound positive-energy moving Z_3 meson eigenstate of the unitary operator U_*(K)
/// via shift-invert Rayleigh iteration directly on the full Bloch unitary matrix U_*(K).
fn find_bloch_meson_eigenmode(
    l_len: usize,
    k_mom: f64,
    g_conf: f64,
    omega_guess: f64,
    init_vec: Option<&[C64]>,
) -> SolitonEigenmode {
    let dim = l_len * 12;
    let mut u_mat = vec![C64::ZERO; dim * dim];
    let mut col_vec = vec![C64::ZERO; dim];
    for col in 0..dim {
        for x in col_vec.iter_mut() {
            *x = C64::ZERO;
        }
        col_vec[col] = C64::ONE;
        apply_bloch_u_beat(&mut col_vec, l_len, k_mom, g_conf, 1.0);
        for row in 0..dim {
            u_mat[row * dim + col] = col_vec[row];
        }
    }

    let mut v = match init_vec {
        Some(prev) => prev.to_vec(),
        None => {
            // Localized positive-energy (sigma_x^q = +1, sigma_x^a = +1) meson at d = 0, w = 0
            let mut v0 = vec![C64::ZERO; dim];
            let base = bloch_idx(0, 0, 0, 0);
            for s in 0..4 {
                v0[base + s] = C64::new(0.5, 0.0);
            }
            v0
        }
    };
    normalize_c64(&mut v);

    let mut sigma_omega = omega_guess;
    let mut a_mat = vec![C64::ZERO; dim * dim];
    // 2 outer shift updates (with a single LU factorization reused across 4 inner back-solves each)
    for outer in 0..2usize {
        let eps_r = if outer == 0 { 2e-3 } else { 1e-6 };
        let target = C64::from_polar(1.0 + eps_r, -sigma_omega);
        a_mat.copy_from_slice(&u_mat);
        for i in 0..dim {
            a_mat[i * dim + i] = a_mat[i * dim + i].sub(target);
        }
        // In-place LU factorization with partial pivoting
        let mut piv: Vec<usize> = (0..dim).collect();
        for col in 0..dim {
            let mut piv_row = col;
            let mut piv_val = a_mat[col * dim + col].norm_sq();
            for row in (col + 1)..dim {
                let val = a_mat[row * dim + col].norm_sq();
                if val > piv_val {
                    piv_val = val;
                    piv_row = row;
                }
            }
            if piv_row != col {
                for k in 0..dim {
                    a_mat.swap(col * dim + k, piv_row * dim + k);
                }
                piv.swap(col, piv_row);
            }
            let diag = a_mat[col * dim + col];
            for row in (col + 1)..dim {
                let factor = a_mat[row * dim + col].div(diag);
                a_mat[row * dim + col] = factor;
                if factor.norm_sq() == 0.0 {
                    continue;
                }
                for k in (col + 1)..dim {
                    let sub_val = factor.mul(a_mat[col * dim + k]);
                    a_mat[row * dim + k] = a_mat[row * dim + k].sub(sub_val);
                }
            }
        }
        let inner_iters = if outer == 0 { 4 } else { 5 };
        for _ in 0..inner_iters {
            let mut y = vec![C64::ZERO; dim];
            for i in 0..dim {
                y[i] = v[piv[i]];
            }
            for i in 0..dim {
                let mut s = y[i];
                for k in 0..i {
                    s = s.sub(a_mat[i * dim + k].mul(y[k]));
                }
                y[i] = s;
            }
            let mut next_v = vec![C64::ZERO; dim];
            for i in (0..dim).rev() {
                let mut s = y[i];
                for k in (i + 1)..dim {
                    s = s.sub(a_mat[i * dim + k].mul(next_v[k]));
                }
                next_v[i] = s.div(a_mat[i * dim + i]);
            }
            normalize_c64(&mut next_v);
            let ov = inner_c64(&v, &next_v);
            if ov.abs() > 1e-12 {
                let ph = C64::from_polar(1.0, -ov.arg());
                for x in next_v.iter_mut() {
                    *x = x.mul(ph);
                }
            }
            v = next_v;
        }
        let uv = mat_vec_c64(&u_mat, &v, dim);
        let rq = inner_c64(&v, &uv);
        let mut w_new = -rq.arg();
        if w_new < 0.0 {
            w_new += 2.0 * PI;
        }
        sigma_omega = w_new;
    }

    let uv = mat_vec_c64(&u_mat, &v, dim);
    let rq = inner_c64(&v, &uv);
    let mut omega = -rq.arg();
    if omega < 0.0 {
        omega += 2.0 * PI;
    }
    let lam = C64::from_polar(1.0, -omega);
    let mut res_sq = 0.0;
    for i in 0..dim {
        res_sq += uv[i].sub(v[i].mul(lam)).norm_sq();
    }
    let eigen_residual = res_sq.sqrt();

    let mut bound_prob = 0.0;
    for d in 0..l_len {
        if signed_sep(d, l_len).abs() <= 2 {
            for w in 0..3 {
                for s in 0..4 {
                    bound_prob += v[bloch_idx(d, w, s / 2, s % 2)].norm_sq();
                }
            }
        }
    }

    SolitonEigenmode {
        k_mom,
        omega,
        eigen_residual,
        bound_prob_r2: bound_prob,
        vec: v,
    }
}

// Full real-space physical Gauss-sector 1-meson state: |(x_q, d, w, s_q, s_a)> (dim = 12 * L^2)
fn real_meson_idx(xq: usize, d: usize, w: usize, sq: usize, sa: usize, l_len: usize) -> usize {
    (((xq * l_len + d) * 3 + w) * 4) + (sq * 2 + sa)
}

fn apply_real_h_dirac(src: &[C64], dst: &mut [C64], l_len: usize) {
    let dim = l_len * l_len * 12;
    for x in dst.iter_mut().take(dim) {
        *x = C64::ZERO;
    }
    let m_eff = SOLITON_MASS_M0 + SOLITON_WILSON_R;
    let hop_v = C64::new(0.0, -0.5 * SOLITON_VEL_V);
    let hop_w = C64::new(-0.5 * SOLITON_WILSON_R, 0.0);

    for xq in 0..l_len {
        let xq_p = (xq + 1) % l_len;
        let xq_m = (xq + l_len - 1) % l_len;
        for d in 0..l_len {
            let d_m = (d + l_len - 1) % l_len;
            let d_p = (d + 1) % l_len;
            for w in 0..3 {
                let w_q_fwd = if d == 0 { (w + 2) % 3 } else { w };
                let w_q_bwd = if d == l_len - 1 { (w + 1) % 3 } else { w };
                let w_a_fwd = if d == l_len - 1 { (w + 1) % 3 } else { w };
                let w_a_bwd = if d == 0 { (w + 2) % 3 } else { w };
                for sq in 0..2 {
                    let sgn_q = if sq == 0 { 1.0 } else { -1.0 };
                    let sq_f = 1 - sq;
                    for sa in 0..2 {
                        let sgn_a = if sa == 0 { 1.0 } else { -1.0 };
                        let sa_f = 1 - sa;
                        let idx = real_meson_idx(xq, d, w, sq, sa, l_len);
                        let amp = src[idx];
                        if amp.norm_sq() == 0.0 {
                            continue;
                        }
                        let i_qf = real_meson_idx(xq, d, w, sq_f, sa, l_len);
                        let i_af = real_meson_idx(xq, d, w, sq, sa_f, l_len);
                        dst[i_qf] = dst[i_qf].add(amp.scale(m_eff));
                        dst[i_af] = dst[i_af].add(amp.scale(m_eff));

                        // Quark forward x_q -> x_q + 1, d -> d - 1
                        let jqf_s = real_meson_idx(xq_p, d_m, w_q_fwd, sq, sa, l_len);
                        let jqf_f = real_meson_idx(xq_p, d_m, w_q_fwd, sq_f, sa, l_len);
                        dst[jqf_s] = dst[jqf_s].add(amp.mul(hop_v.scale(sgn_q)));
                        dst[jqf_f] = dst[jqf_f].add(amp.mul(hop_w));

                        // Quark backward x_q -> x_q - 1, d -> d + 1
                        let jqb_s = real_meson_idx(xq_m, d_p, w_q_bwd, sq, sa, l_len);
                        let jqb_f = real_meson_idx(xq_m, d_p, w_q_bwd, sq_f, sa, l_len);
                        dst[jqb_s] = dst[jqb_s].add(amp.mul(hop_v.conj().scale(sgn_q)));
                        dst[jqb_f] = dst[jqb_f].add(amp.mul(hop_w));

                        // Antiquark forward x_a -> x_a + 1 (x_q fixed, d -> d + 1)
                        let jaf_s = real_meson_idx(xq, d_p, w_a_fwd, sq, sa, l_len);
                        let jaf_f = real_meson_idx(xq, d_p, w_a_fwd, sq, sa_f, l_len);
                        dst[jaf_s] = dst[jaf_s].add(amp.mul(hop_v.scale(sgn_a)));
                        dst[jaf_f] = dst[jaf_f].add(amp.mul(hop_w));

                        // Antiquark backward x_a -> x_a - 1 (x_q fixed, d -> d - 1)
                        let jab_s = real_meson_idx(xq, d_m, w_a_bwd, sq, sa, l_len);
                        let jab_f = real_meson_idx(xq, d_m, w_a_bwd, sq, sa_f, l_len);
                        dst[jab_s] = dst[jab_s].add(amp.mul(hop_v.conj().scale(sgn_a)));
                        dst[jab_f] = dst[jab_f].add(amp.mul(hop_w));
                    }
                }
            }
        }
    }
}

fn apply_real_u_beat(
    psi: &mut [C64],
    term: &mut [C64],
    next: &mut [C64],
    acc: &mut [C64],
    l_len: usize,
    g_conf: f64,
    sign: f64,
) {
    let dim = l_len * l_len * 12;
    let dt = sign * SOLITON_DT;
    for _sub in 0..SOLITON_NSUB {
        if g_conf != 0.0 {
            for xq in 0..l_len {
                for d in 0..l_len {
                    for w in 0..3 {
                        let nl = active_links_ring(d, w, l_len) as f64;
                        let base = real_meson_idx(xq, d, w, 0, 0, l_len);
                        apply_scalar_electric_phase_4spin(psi, base, 0.5 * dt * g_conf * nl);
                    }
                }
            }
        }
        for xq in 0..l_len {
            for d in 0..l_len {
                for s in 0..4 {
                    let i0 = ((xq * l_len + d) * 3) * 4 + s;
                    let i1 = ((xq * l_len + d) * 3 + 1) * 4 + s;
                    let i2 = ((xq * l_len + d) * 3 + 2) * 4 + s;
                    apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * SOLITON_GB);
                }
            }
        }
        term.copy_from_slice(psi);
        acc.copy_from_slice(psi);
        for order in 1..=16usize {
            apply_real_h_dirac(term, next, l_len);
            let fac = C64::new(0.0, -dt / (order as f64));
            for i in 0..dim {
                let v = next[i].mul(fac);
                acc[i] = acc[i].add(v);
                term[i] = v;
            }
        }
        psi.copy_from_slice(acc);
        for xq in 0..l_len {
            for d in 0..l_len {
                for s in 0..4 {
                    let i0 = ((xq * l_len + d) * 3) * 4 + s;
                    let i1 = ((xq * l_len + d) * 3 + 1) * 4 + s;
                    let i2 = ((xq * l_len + d) * 3 + 2) * 4 + s;
                    apply_z3_winding_unitary(psi, i0, i1, i2, 0.5 * dt * SOLITON_GB);
                }
            }
        }
        if g_conf != 0.0 {
            for xq in 0..l_len {
                for d in 0..l_len {
                    for w in 0..3 {
                        let nl = active_links_ring(d, w, l_len) as f64;
                        let base = real_meson_idx(xq, d, w, 0, 0, l_len);
                        apply_scalar_electric_phase_4spin(psi, base, 0.5 * dt * g_conf * nl);
                    }
                }
            }
        }
    }
}

fn measure_meson_observables(psi: &[C64], l_len: usize) -> (f64, f64, f64, f64) {
    let mut sum_cos = 0.0;
    let mut sum_sin = 0.0;
    let mut bound_p = 0.0;
    let mut r2_sum = 0.0;
    let mut norm_sq = 0.0;
    let two_pi_l = 2.0 * PI / (l_len as f64);

    for xq in 0..l_len {
        for d in 0..l_len {
            let sd = signed_sep(d, l_len) as f64;
            let x_cm = (xq as f64) + 0.5 * sd;
            let ang = two_pi_l * x_cm;
            let ca = ang.cos();
            let sa_ang = ang.sin();
            let mut p_xd = 0.0;
            for w in 0..3 {
                let base = real_meson_idx(xq, d, w, 0, 0, l_len);
                for s in 0..4 {
                    p_xd += psi[base + s].norm_sq();
                }
            }
            norm_sq += p_xd;
            sum_cos += p_xd * ca;
            sum_sin += p_xd * sa_ang;
            if sd.abs() <= 2.0 {
                bound_p += p_xd;
            }
            r2_sum += p_xd * sd * sd;
        }
    }
    let cm_angle = sum_sin.atan2(sum_cos);
    let cm_pos = (cm_angle / two_pi_l).rem_euclid(l_len as f64);
    (cm_pos, bound_p, r2_sum.sqrt(), norm_sq)
}

struct DispersionRow {
    mode_n: usize,
    k_mom: f64,
    omega: f64,
    omega_sq: f64,
    v_g_bloch: f64,
    v_g_live: f64,
    eigen_residual: f64,
    bound_prob_r2: f64,
}

struct GConfScanRow {
    g_conf: f64,
    tau_life_beats: usize,
    tau_coll_beats: f64,
    life_over_coll: f64,
    survives_5_coll: bool,
    mean_bound_prob: f64,
    final_bound_prob: f64,
    final_rms_width: f64,
    max_norm_err: f64,
}

struct IsotropyRow {
    k_norm: f64,
    d4_aniso_rel: f64,
    z4_aniso_rel: f64,
    isotropy_gain_ratio: f64,
}

struct Part1Result {
    explicit_gauss: ExplicitMesonGaussResult,
    broken_lockstep_gauss_comm_err: f64,
    lattice_l: usize,
    g_conf_fiducial: f64,
    m_eff: f64,
    c_eff: f64,
    dispersion_r2: f64,
    max_vg_bloch_vs_live_err: f64,
    live_wavepacket_unitarity_err: f64,
    live_wavepacket_reversal_err: f64,
    dispersion_rows: Vec<DispersionRow>,
    tau_coll_beats: f64,
    g_conf_min_threshold: f64,
    g_conf_scan: Vec<GConfScanRow>,
    isotropy_rows: Vec<IsotropyRow>,
}

fn run_part1_soliton_dispersion(l_len: usize, l_scan: usize, scan_beats: usize) -> Part1Result {
    let explicit_gauss = verify_explicit_243_meson_gauss(false);
    let broken_lockstep_gauss_comm_err = verify_explicit_243_meson_gauss(true).unitary_gauss_comm_err;

    let g_conf_fid = 0.45_f64;
    let two_pi_l = 2.0 * PI / (l_len as f64);

    // 1. Extract exact Bloch meson dispersion across K_n = 2*pi*n/L for n = 0..4
    //    Seed K_0 near the positive-energy bound meson energy (~2*m_0 + 0.9*g_conf) so shift-invert
    //    locks cleanly onto the localized bound (+,+) meson ground state (bound_prob > 0.90).
    let mut modes: Vec<SolitonEigenmode> = Vec::new();
    let mut prev_omega = 2.0 * SOLITON_MASS_M0 + 0.95 * g_conf_fid;
    for n in 0..=4usize {
        let k_mom = two_pi_l * (n as f64);
        let prev_v = modes.last().map(|m| m.vec.as_slice());
        let mode = find_bloch_meson_eigenmode(l_len, k_mom, g_conf_fid, prev_omega, prev_v);
        prev_omega = mode.omega;
        modes.push(mode);
    }

    // Compute exact analytic Bloch group velocity v_g(K_n) = d(omega)/dK via unitary Hellmann-Feynman:
    // For U(K)|psi> = e^{-i omega}|psi>, differentiating gives v_g = Re(i * e^{+i omega} * <psi | dU/dK | psi>).
    let dk_fd = 1e-5_f64;
    let mut vg_bloch_list = vec![0.0_f64; 5];
    for n in 0..=4usize {
        let k_mom = modes[n].k_mom;
        let mut vp = modes[n].vec.clone();
        let mut vm = modes[n].vec.clone();
        apply_bloch_u_beat(&mut vp, l_len, k_mom + dk_fd, g_conf_fid, 1.0);
        apply_bloch_u_beat(&mut vm, l_len, k_mom - dk_fd, g_conf_fid, 1.0);
        let mut du_ov = C64::ZERO;
        for i in 0..vp.len() {
            let diff = vp[i].sub(vm[i]).scale(1.0 / (2.0 * dk_fd));
            du_ov = du_ov.add(modes[n].vec[i].conj().mul(diff));
        }
        let factor = C64::new(0.0, 1.0).mul(C64::from_polar(1.0, modes[n].omega));
        vg_bloch_list[n] = factor.mul(du_ov).re;
    }

    // Linear regression of omega(K)^2 = m_eff^2 + c_eff^2 * K^2 across n = 0..4
    let n_pts = 5.0_f64;
    let mean_x: f64 = modes.iter().map(|m| m.k_mom * m.k_mom).sum::<f64>() / n_pts;
    let mean_y: f64 = modes.iter().map(|m| m.omega * m.omega).sum::<f64>() / n_pts;
    let mut s_xx = 0.0;
    let mut s_xy = 0.0;
    let mut s_yy = 0.0;
    for m in &modes {
        let dx = m.k_mom * m.k_mom - mean_x;
        let dy = m.omega * m.omega - mean_y;
        s_xx += dx * dx;
        s_xy += dx * dy;
        s_yy += dy * dy;
    }
    let c_eff_sq = s_xy / s_xx;
    let m_eff_sq = mean_y - c_eff_sq * mean_x;
    let c_eff = c_eff_sq.sqrt();
    let m_eff = m_eff_sq.sqrt();
    let mut ss_res = 0.0;
    for m in &modes {
        let pred = m_eff_sq + c_eff_sq * m.k_mom * m.k_mom;
        let err = m.omega * m.omega - pred;
        ss_res += err * err;
    }
    let dispersion_r2 = 1.0 - ss_res / s_yy;

    // 2. Live real-space moving wavepacket verification for each momentum n = 0..4
    //    Center Gaussian envelope on exact center-of-mass x_cm = x_q + d/2 with sigma_x = 3.5.
    let dim_real = l_len * l_len * 12;
    let mut term = vec![C64::ZERO; dim_real];
    let mut next = vec![C64::ZERO; dim_real];
    let mut acc = vec![C64::ZERO; dim_real];
    let mut dispersion_rows = Vec::new();
    let mut max_vg_err = 0.0_f64;
    let mut live_unit_err = 0.0_f64;
    let mut live_rev_err = 0.0_f64;
    let sigma_x = 3.5_f64;
    let t_live = 10usize;

    for n in 0..=4usize {
        let mode = &modes[n];
        let x0 = (l_len as f64) * 0.25;
        let mut psi = vec![C64::ZERO; dim_real];
        for xq in 0..l_len {
            let ph_k = C64::from_polar(1.0, mode.k_mom * (xq as f64));
            for d in 0..l_len {
                let x_cm = (xq as f64) + 0.5 * (signed_sep(d, l_len) as f64);
                let mut dx = x_cm - x0;
                if dx > (l_len as f64) * 0.5 {
                    dx -= l_len as f64;
                }
                if dx < -(l_len as f64) * 0.5 {
                    dx += l_len as f64;
                }
                let env = (-0.5 * (dx / sigma_x).powi(2)).exp();
                let ph = ph_k.scale(env);
                for w in 0..3 {
                    for s in 0..4 {
                        let c_int = mode.vec[bloch_idx(d, w, s / 2, s % 2)];
                        let idx = real_meson_idx(xq, d, w, s / 2, s % 2, l_len);
                        psi[idx] = c_int.mul(ph);
                    }
                }
            }
        }
        normalize_c64(&mut psi);
        let psi_init = if n == 2 { Some(psi.clone()) } else { None };

        let (mut prev_cm, _, _, _) = measure_meson_observables(&psi, l_len);
        let mut unwrapped = prev_cm;
        let x_start = unwrapped;
        for _t in 0..t_live {
            apply_real_u_beat(&mut psi, &mut term, &mut next, &mut acc, l_len, g_conf_fid, 1.0);
            let (cm_now, _, _, norm_sq) = measure_meson_observables(&psi, l_len);
            live_unit_err = live_unit_err.max((norm_sq - 1.0).abs());
            let mut delta = cm_now - prev_cm;
            if delta < -(l_len as f64) * 0.5 {
                delta += l_len as f64;
            } else if delta > (l_len as f64) * 0.5 {
                delta -= l_len as f64;
            }
            unwrapped += delta;
            prev_cm = cm_now;
        }
        let v_g_live = (unwrapped - x_start) / (t_live as f64);
        max_vg_err = max_vg_err.max((v_g_live - vg_bloch_list[n]).abs());

        if let Some(ref p0) = psi_init {
            for _t in 0..t_live {
                apply_real_u_beat(&mut psi, &mut term, &mut next, &mut acc, l_len, g_conf_fid, -1.0);
            }
            let mut diff_sq = 0.0;
            for i in 0..dim_real {
                diff_sq += psi[i].sub(p0[i]).norm_sq();
            }
            live_rev_err = diff_sq.sqrt();
        }

        dispersion_rows.push(DispersionRow {
            mode_n: n,
            k_mom: mode.k_mom,
            omega: mode.omega,
            omega_sq: mode.omega * mode.omega,
            v_g_bloch: vg_bloch_list[n],
            v_g_live,
            eigen_residual: mode.eigen_residual,
            bound_prob_r2: mode.bound_prob_r2,
        });
    }

    // 3. Candid g_conf threshold scan on l_scan ring (same initial moving compact pair across g_conf = 0.0..1.8)
    //    Honest collision crossing time with ZERO artificial floor:
    //    tau_coll = (2 * r_core) / (2 * |v_g(K_4)|) = 1.0 / |v_g(K_4)| (for core radius r_core = 1.0).
    let vg_ref = vg_bloch_list[4].abs();
    let tau_coll_beats = 1.0 / vg_ref;
    let target_life = 5.0 * tau_coll_beats;
    let g_grid = [0.0_f64, 0.15, 0.30, 0.50, 0.80, 1.20, 1.80];
    let mut g_conf_scan = Vec::new();
    let mut g_conf_min_threshold = f64::INFINITY;
    let k_launch = (2.0 * PI / (l_scan as f64)) * 2.0;
    let dim_scan = l_scan * l_scan * 12;
    let mut s_term = vec![C64::ZERO; dim_scan];
    let mut s_next = vec![C64::ZERO; dim_scan];
    let mut s_acc = vec![C64::ZERO; dim_scan];

    for &g_c in &g_grid {
        let mut psi = vec![C64::ZERO; dim_scan];
        let x0 = (l_scan as f64) * 0.25;
        for xq in 0..l_scan {
            let mut dx = (xq as f64) - x0;
            if dx > (l_scan as f64) * 0.5 {
                dx -= l_scan as f64;
            }
            if dx < -(l_scan as f64) * 0.5 {
                dx += l_scan as f64;
            }
            let env = (-0.5 * (dx / 2.0_f64).powi(2)).exp();
            let ph = C64::from_polar(env, k_launch * (xq as f64));
            let base = real_meson_idx(xq, 0, 0, 0, 0, l_scan);
            for s in 0..4 {
                psi[base + s] = ph.scale(0.5);
            }
        }
        normalize_c64(&mut psi);

        let mut tau_life = 0usize;
        let mut still_bound = true;
        let mut bound_sum = 0.0;
        let mut final_bound = 0.0;
        let mut final_rms = 0.0;
        let mut max_norm_err = 0.0_f64;

        for _t in 1..=scan_beats {
            apply_real_u_beat(&mut psi, &mut s_term, &mut s_next, &mut s_acc, l_scan, g_c, 1.0);
            let (_, bp, rms, nsq) = measure_meson_observables(&psi, l_scan);
            max_norm_err = max_norm_err.max((nsq - 1.0).abs());
            bound_sum += bp;
            final_bound = bp;
            final_rms = rms;
            if still_bound && bp >= 0.50 {
                tau_life += 1;
            } else {
                still_bound = false;
            }
        }
        let life_over_coll = (tau_life as f64) / tau_coll_beats;
        let survives = (tau_life as f64) >= target_life;
        if survives && g_c < g_conf_min_threshold {
            g_conf_min_threshold = g_c;
        }
        g_conf_scan.push(GConfScanRow {
            g_conf: g_c,
            tau_life_beats: tau_life,
            tau_coll_beats,
            life_over_coll,
            survives_5_coll: survives,
            mean_bound_prob: bound_sum / (scan_beats as f64),
            final_bound_prob: final_bound,
            final_rms_width: final_rms,
            max_norm_err,
        });
    }

    // 4. 4D D_4 (24-neighbor O(k^4)-isotropic) vs 4D hypercubic Z^4 (8-neighbor) directional dispersion
    let dirs: [[f64; 4]; 3] = [
        [1.0, 0.0, 0.0, 0.0],
        [1.0 / 2.0_f64.sqrt(), 1.0 / 2.0_f64.sqrt(), 0.0, 0.0],
        [0.5, 0.5, 0.5, 0.5],
    ];
    let k_norms = [0.25_f64, 0.50, 0.75];
    let mut isotropy_rows = Vec::new();
    for &kn in &k_norms {
        let mut w_d4 = [0.0_f64; 3];
        let mut w_z4 = [0.0_f64; 3];
        for (di, d) in dirs.iter().enumerate() {
            let kv = [kn * d[0], kn * d[1], kn * d[2], kn * d[3]];
            let mut sum_d4 = 0.0;
            for mu in 0..4 {
                for nu in (mu + 1)..4 {
                    sum_d4 += 1.0 - kv[mu].cos() * kv[nu].cos();
                }
            }
            let k2_d4 = (2.0 / 3.0) * sum_d4;
            w_d4[di] = (m_eff * m_eff + c_eff * c_eff * k2_d4).sqrt();

            let mut sum_z4 = 0.0;
            for mu in 0..4 {
                sum_z4 += 1.0 - kv[mu].cos();
            }
            let k2_z4 = 2.0 * sum_z4;
            w_z4[di] = (m_eff * m_eff + c_eff * c_eff * k2_z4).sqrt();
        }
        let d4_min = w_d4.iter().cloned().fold(f64::INFINITY, f64::min);
        let d4_max = w_d4.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let d4_mean = (w_d4[0] + w_d4[1] + w_d4[2]) / 3.0;
        let d4_aniso = (d4_max - d4_min) / d4_mean;

        let z4_min = w_z4.iter().cloned().fold(f64::INFINITY, f64::min);
        let z4_max = w_z4.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
        let z4_mean = (w_z4[0] + w_z4[1] + w_z4[2]) / 3.0;
        let z4_aniso = (z4_max - z4_min) / z4_mean;

        isotropy_rows.push(IsotropyRow {
            k_norm: kn,
            d4_aniso_rel: d4_aniso,
            z4_aniso_rel: z4_aniso,
            isotropy_gain_ratio: z4_aniso / d4_aniso.max(1e-30),
        });
    }

    Part1Result {
        explicit_gauss,
        broken_lockstep_gauss_comm_err,
        lattice_l: l_len,
        g_conf_fiducial: g_conf_fid,
        m_eff,
        c_eff,
        dispersion_r2,
        max_vg_bloch_vs_live_err: max_vg_err,
        live_wavepacket_unitarity_err: live_unit_err,
        live_wavepacket_reversal_err: live_rev_err,
        dispersion_rows,
        tau_coll_beats,
        g_conf_min_threshold,
        g_conf_scan,
        isotropy_rows,
    }
}

// ============================================================================
// 4. Part 2: Live 2-Soliton Unitary Scattering Collider (S^H S = I, Phase
//    Shifts, Optical Theorem, Wigner-Smith Time Delay, Bound Molecules)
// ============================================================================

const COLL_THETA_M: f64 = 0.55;

fn walk1_omega(p: f64) -> f64 {
    (COLL_THETA_M.cos() * p.cos()).acos()
}

/// Positive-energy eigen-spinor u_+(p) of symmetric chiral walk U_1(p) = C(th/2) diag(e^{-ip}, e^{ip}) C(th/2).
fn walk1_pos_eigenspinor(p: f64) -> [C64; 2] {
    let c = (0.5 * COLL_THETA_M).cos();
    let s = (0.5 * COLL_THETA_M).sin();
    let ep = C64::from_polar(1.0, p);
    let em = C64::from_polar(1.0, -p);
    // U_1(p) = [[c, -is], [-is, c]] * diag(e^{-ip}, e^{ip}) * [[c, -is], [-is, c]]
    let u00 = em.scale(c * c).sub(ep.scale(s * s));
    let u01 = C64::new(0.0, -c * s).mul(em.add(ep));
    let lam = C64::from_polar(1.0, -walk1_omega(p));
    let a = u00.sub(lam);
    let mut v0 = u01.scale(-1.0);
    let mut v1 = a;
    let n = (v0.norm_sq() + v1.norm_sq()).sqrt();
    if n < 1e-14 {
        return [C64::ONE, C64::ZERO];
    }
    v0 = v0.scale(1.0 / n);
    v1 = v1.scale(1.0 / n);
    [v0, v1]
}

fn mat2_mul(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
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

fn mat2_inv(a: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    let det = a[0][0].mul(a[1][1]).sub(a[0][1].mul(a[1][0]));
    [
        [a[1][1].div(det), a[0][1].scale(-1.0).div(det)],
        [a[1][0].scale(-1.0).div(det), a[0][0].div(det)],
    ]
}

/// Local 2x2 Schur-reduced block A_m(lambda) for U_rel = S_rel * e^{-gamma_loss} * (C(th_loc) (x) C(th_loc)),
/// where th_loc = COLL_THETA_M + delta_th is the prescribed local channel mass shift and gamma_loss >= 0
/// is an optional physical absorptive optical potential (0.0 for unitary evolution, > 0 for Mutant M4).
fn schur_block_2x2(delta_th: f64, gamma_loss: f64, lam: C64) -> [[C64; 2]; 2] {
    let th = COLL_THETA_M + delta_th;
    let atten = (-gamma_loss).exp();
    let c = th.cos();
    let s = th.sin();
    let cc = C64::new(atten * c * c, 0.0);
    let ss = C64::new(-atten * s * s, 0.0);
    let cs = C64::new(0.0, -atten * c * s);

    // Ordering: mov = (RL, LR), loc = (RR, LL)
    let w11 = [[cc, ss], [ss, cc]];
    let w12 = [[cs, cs], [cs, cs]];
    let w21 = [[cs, cs], [cs, cs]];
    let w22 = [[cc, ss], [ss, cc]];

    let lm_w22 = [
        [lam.sub(w22[0][0]), w22[0][1].scale(-1.0)],
        [w22[1][0].scale(-1.0), lam.sub(w22[1][1])],
    ];
    let inv = mat2_inv(lm_w22);
    let tmp = mat2_mul(w12, mat2_mul(inv, w21));
    [
        [w11[0][0].add(tmp[0][0]), w11[0][1].add(tmp[0][1])],
        [w11[1][0].add(tmp[1][0]), w11[1][1].add(tmp[1][1])],
    ]
}

/// Exact 2x2 transfer matrix T_m(lambda) from Schur block A_m(lambda).
fn transfer_matrix_2x2(delta_th: f64, gamma_loss: f64, lam: C64) -> [[C64; 2]; 2] {
    let a = schur_block_2x2(delta_th, gamma_loss, lam);
    let det_a = a[0][0].mul(a[1][1]).sub(a[0][1].mul(a[1][0]));
    let inv_lam = lam.conj(); // |lam| = 1
    let a22 = a[1][1];
    [
        [inv_lam.mul(det_a).div(a22), inv_lam.mul(a[0][1]).div(a22)],
        [lam.mul(a[1][0]).scale(-1.0).div(a22), lam.div(a22)],
    ]
}

fn channel_potentials(same_orientation: bool, impact_b: usize) -> [f64; 3] {
    match (same_orientation, impact_b) {
        // Opposite-orientation Z_3 flux loops (1 + 2 = 0 mod 3): flux-cancellation bound-molecule
        // core (-0.50 at m = 0, -0.08 at m = +-1) -> deep bound state in gap (E_bind = 0.207)
        // + strong molecule trapping vs repulsive same-orientation reflection!
        (false, 0) => [-0.08, -0.50, -0.08],
        // Same-orientation Z_3 flux loops (1 + 1 = 2 mod 3): purely repulsive crowding barrier
        (true, 0) => [0.20, 0.34, 0.20],
        // Grazing impact parameter b = 1: single-edge overlap
        (false, 1) => [0.0, -0.25, 0.0],
        (true, 1) => [0.0, 0.25, 0.0],
        // Asymptotically separated impact parameter b = 2: exact free propagation S = I_2
        _ => [0.0, 0.0, 0.0],
    }
}

struct ExactSMatrixPoint {
    p_rel: f64,
    energy_e: f64,
    t_amp: C64,
    r_amp: C64,
    s_unitarity_err: f64,
    prob_sum_err: f64,
    optical_theorem_err: f64,
    delta_even: f64,
    delta_odd: f64,
    time_delay_even: f64,
}

fn compute_exact_smatrix_at_p(
    p_rel: f64,
    same_orientation: bool,
    impact_b: usize,
    gamma_loss: f64,
) -> (C64, C64, f64, f64, f64, f64, f64) {
    let omega = walk1_omega(p_rel);
    let lam = C64::from_polar(1.0, -2.0 * omega);

    // Free transfer matrix T_free(lam) has eigenvalues e^{+i 2 p} (right-moving) and e^{-i 2 p} (left-moving)
    let t_free = transfer_matrix_2x2(0.0, 0.0, lam);
    let eig_r = C64::from_polar(1.0, 2.0 * p_rel);
    let eig_l = C64::from_polar(1.0, -2.0 * p_rel);

    // Right-moving eigenvector e_+: (T_free - eig_r I) e_+ = 0, J-normalized e_+^H sigma_z e_+ = +1
    let er_raw = [t_free[0][1], eig_r.sub(t_free[0][0])];
    let jr = er_raw[0].norm_sq() - er_raw[1].norm_sq();
    // Pick whichever sign of eig_r / eig_l has positive J-norm as right-mover
    let (ev_p, ev_m, eig_p, eig_m) = if jr > 0.0 {
        let el_raw = [t_free[0][1], eig_l.sub(t_free[0][0])];
        (er_raw, el_raw, eig_r, eig_l)
    } else {
        let el_raw = [t_free[0][1], eig_l.sub(t_free[0][0])];
        (el_raw, er_raw, eig_l, eig_r)
    };
    let jp = (ev_p[0].norm_sq() - ev_p[1].norm_sq()).abs().sqrt();
    let jm = (ev_m[0].norm_sq() - ev_m[1].norm_sq()).abs().sqrt();
    let q_mat = [
        [ev_p[0].scale(1.0 / jp), ev_m[0].scale(1.0 / jm)],
        [ev_p[1].scale(1.0 / jp), ev_m[1].scale(1.0 / jm)],
    ];
    let q_inv = mat2_inv(q_mat);

    // Compose T_tot = T_{+1} * T_0 * T_{-1} across the 3-site interaction zone m in {-1, 0, +1}
    // Optional physical absorptive optical potential gamma_loss > 0 propagates through the core site m = 0.
    let pots = channel_potentials(same_orientation, impact_b);
    let t_m1 = transfer_matrix_2x2(pots[0], 0.0, lam);
    let t_0 = transfer_matrix_2x2(pots[1], gamma_loss, lam);
    let t_p1 = transfer_matrix_2x2(pots[2], 0.0, lam);
    let t_tot = mat2_mul(t_p1, mat2_mul(t_0, t_m1));

    // Subtract free 3-site propagation phase so V = 0, gamma_loss = 0 => M = I_2 => S = I_2 identically
    let phase_p = eig_p.pow_half_neg3();
    let phase_m = eig_m.pow_half_neg3();
    let diag_l = [[phase_p, C64::ZERO], [C64::ZERO, phase_m]];
    let m_mat = mat2_mul(diag_l, mat2_mul(q_inv, mat2_mul(t_tot, mat2_mul(q_mat, diag_l))));

    let det_m = m_mat[0][0].mul(m_mat[1][1]).sub(m_mat[0][1].mul(m_mat[1][0]));
    let t_l = det_m.div(m_mat[1][1]);
    let r_l = m_mat[1][0].scale(-1.0).div(m_mat[1][1]);
    let r_r = m_mat[0][1].div(m_mat[1][1]);
    let t_r = C64::ONE.div(m_mat[1][1]);

    // S_tr = [[t_l, r_r], [r_l, t_r]]
    let s_mat = [[t_l, r_r], [r_l, t_r]];
    let mut u_sq = 0.0;
    for i in 0..2 {
        for j in 0..2 {
            let entry = s_mat[0][i]
                .conj()
                .mul(s_mat[0][j])
                .add(s_mat[1][i].conj().mul(s_mat[1][j]));
            let expected = if i == j { C64::ONE } else { C64::ZERO };
            u_sq += entry.sub(expected).norm_sq();
        }
    }
    let s_unit_err = u_sq.sqrt();
    let prob_err = (t_l.norm_sq() + r_l.norm_sq() - 1.0).abs();

    // Exact multi-channel optical theorem: f_fwd = -i (t_l - 1) => 2 Im(f_fwd) = |t_l - 1|^2 + |r_l|^2
    let f_fwd = C64::new(0.0, -1.0).mul(t_l.sub(C64::ONE));
    let opt_err = (2.0 * f_fwd.im - (t_l.sub(C64::ONE).norm_sq() + r_l.norm_sq())).abs();

    let s_even = t_l.add(r_l);
    let s_odd = t_l.sub(r_l);
    let delta_even = 0.5 * s_even.arg();
    let delta_odd = 0.5 * s_odd.arg();

    (t_l, r_l, s_unit_err, prob_err, opt_err, delta_even, delta_odd)
}

impl C64 {
    /// Compute z^{-3/2} cleanly from z = e^{i phi} using atan2 so V = 0 cancels T_free^3 symmetrically.
    fn pow_half_neg3(self) -> Self {
        C64::from_polar(1.0, -1.5 * self.arg())
    }
}

fn unwrap_delta_diff(d_plus: f64, d_minus: f64) -> f64 {
    let mut diff = d_plus - d_minus;
    while diff > 0.5 * PI {
        diff -= PI;
    }
    while diff < -0.5 * PI {
        diff += PI;
    }
    diff
}

fn compute_smatrix_sweep(same_orientation: bool, impact_b: usize) -> Vec<ExactSMatrixPoint> {
    let dp = 1e-5_f64;
    let mut rows = Vec::new();
    for j in 0..8usize {
        let p_rel = 0.20 + 0.14 * (j as f64);
        let energy_e = 2.0 * walk1_omega(p_rel);
        let (t_amp, r_amp, s_err, p_err, opt_err, d_ev, d_od) =
            compute_exact_smatrix_at_p(p_rel, same_orientation, impact_b, 0.0);
        let (_, _, _, _, _, d_ev_p, _) =
            compute_exact_smatrix_at_p(p_rel + dp, same_orientation, impact_b, 0.0);
        let (_, _, _, _, _, d_ev_m, _) =
            compute_exact_smatrix_at_p(p_rel - dp, same_orientation, impact_b, 0.0);
        let de = 2.0 * (walk1_omega(p_rel + dp) - walk1_omega(p_rel - dp));
        let dd = unwrap_delta_diff(d_ev_p, d_ev_m);
        let time_delay_even = 2.0 * dd / de;

        rows.push(ExactSMatrixPoint {
            p_rel,
            energy_e,
            t_amp,
            r_amp,
            s_unitarity_err: s_err,
            prob_sum_err: p_err,
            optical_theorem_err: opt_err,
            delta_even: d_ev,
            delta_odd: d_od,
            time_delay_even,
        });
    }
    rows
}

struct BoundMoleculeSpectrum {
    found_in_gap: bool,
    energy_mol: f64,
    binding_energy: f64,
    eigen_residual: f64,
    localization_prob_m2: f64,
}

/// Build exact 64 x 64 unitary U_rel on M = 16 relative cells (r = 2 m, m in 0..16, 4 spin states)
/// and detect whether a localized 2-soliton bound molecule eigenstate exists in the mass gap (0, 2*theta_m).
fn detect_bound_molecule_in_gap(same_orientation: bool, impact_b: usize) -> BoundMoleculeSpectrum {
    let m_sites = 16usize;
    let dim = m_sites * 4;
    let pots = channel_potentials(same_orientation, impact_b);

    let pot_at_m = |m: usize| -> f64 {
        if m == 0 {
            pots[1]
        } else if m == 1 {
            pots[2]
        } else if m == m_sites - 1 {
            pots[0]
        } else {
            0.0
        }
    };

    // Build exact 64 x 64 unitary U_rel = S_rel * (C(th + delta_th) (x) C(th + delta_th))
    let mut u_mat = vec![C64::ZERO; dim * dim];
    for m in 0..m_sites {
        let th_loc = COLL_THETA_M + pot_at_m(m);
        let c_loc = th_loc.cos();
        let s_loc = th_loc.sin();
        let cc = C64::new(c_loc * c_loc, 0.0);
        let ss = C64::new(-s_loc * s_loc, 0.0);
        let cs = C64::new(0.0, -c_loc * s_loc);
        // Local 4x4 ordering: 0=RL, 1=LR, 2=RR, 3=LL
        let w = [
            [cc, ss, cs, cs],
            [ss, cc, cs, cs],
            [cs, cs, cc, ss],
            [cs, cs, ss, cc],
        ];
        let m_p = (m + 1) % m_sites;
        let m_m = (m + m_sites - 1) % m_sites;
        let dst_m = [m_p, m_m, m, m];
        for r_s in 0..4 {
            let row = dst_m[r_s] * 4 + r_s;
            for c_s in 0..4 {
                let col = m * 4 + c_s;
                u_mat[row * dim + col] = w[r_s][c_s];
            }
        }
    }

    // Scan target quasienergies strictly inside the mass gap (0.04, 2*theta_m - 0.01) via shift-invert
    let gap_top = 2.0 * COLL_THETA_M;
    let mut best_found = false;
    let mut best_e = 0.0;
    let mut best_res = f64::INFINITY;
    let mut best_loc = 0.0;

    let mut a_mat = vec![C64::ZERO; dim * dim];
    for k_scan in 1..=11usize {
        let e_seed = 0.05 + (gap_top - 0.09) * (k_scan as f64) / 12.0;
        let mut v = vec![C64::ZERO; dim];
        // Even-parity trial localized at m = 0
        v[0] = C64::new(0.5, 0.0);
        v[1] = C64::new(0.5, 0.0);
        v[2] = C64::new(0.5, 0.0);
        v[3] = C64::new(0.5, 0.0);

        let mut sigma_e = e_seed;
        for iter in 0..8usize {
            let eps_r = if iter < 2 { 2e-3 } else { 1e-7 };
            let target = C64::from_polar(1.0 + eps_r, -sigma_e);
            a_mat.copy_from_slice(&u_mat);
            for i in 0..dim {
                a_mat[i * dim + i] = a_mat[i * dim + i].sub(target);
            }
            v = solve_linear_c64(&a_mat, &v, dim);
            normalize_c64(&mut v);
            let uv = mat_vec_c64(&u_mat, &v, dim);
            let rq = inner_c64(&v, &uv);
            let mut e_new = -rq.arg();
            if e_new < 0.0 {
                e_new += 2.0 * PI;
            }
            sigma_e = e_new;
        }

        let uv = mat_vec_c64(&u_mat, &v, dim);
        let rq = inner_c64(&v, &uv);
        let mut e_val = -rq.arg();
        if e_val < 0.0 {
            e_val += 2.0 * PI;
        }
        let lam = C64::from_polar(1.0, -e_val);
        let mut res_sq = 0.0;
        for i in 0..dim {
            res_sq += uv[i].sub(v[i].mul(lam)).norm_sq();
        }
        let res = res_sq.sqrt();
        let mut loc = 0.0;
        for m in 0..m_sites {
            let dm = m.min(m_sites - m);
            if dm <= 2 {
                for s_i in 0..4 {
                    loc += v[m * 4 + s_i].norm_sq();
                }
            }
        }
        if res < 1e-10 && e_val > 0.03 && e_val < gap_top - 0.01 && loc > 0.65 {
            if !best_found || res < best_res {
                best_found = true;
                best_e = e_val;
                best_res = res;
                best_loc = loc;
            }
        }
    }

    BoundMoleculeSpectrum {
        found_in_gap: best_found,
        energy_mol: best_e,
        binding_energy: if best_found { gap_top - best_e } else { 0.0 },
        eigen_residual: if best_found { best_res } else { 0.0 },
        localization_prob_m2: best_loc,
    }
}

struct LiveCollisionRun {
    unitarity_max_err: f64,
    reversal_err: f64,
    dwell_prob_mean: f64,
    dwell_prob_peak: f64,
    post_trans_prob: f64,
    post_refl_prob: f64,
}

fn apply_live_2soliton_step(
    psi: &mut [C64],
    scratch: &mut [C64],
    l_s: usize,
    pots: [f64; 3],
    forward: bool,
) {
    let half_coin_sign = if forward { 1.0 } else { -1.0 };

    let apply_half_coins = |vec: &mut [C64], sgn: f64| {
        let th = sgn * 0.5 * COLL_THETA_M;
        let ch = th.cos();
        let sh = th.sin();
        let mi = C64::new(0.0, -sh);
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let base = (x1 * l_s + x2) * 4;
                // Spin 1 (bit 1: 0/1 vs 2/3)
                for s2 in 0..2 {
                    let a = vec[base + s2];
                    let b = vec[base + 2 + s2];
                    vec[base + s2] = a.scale(ch).add(b.mul(mi));
                    vec[base + 2 + s2] = b.scale(ch).add(a.mul(mi));
                }
                // Spin 2 (bit 0: 0/2 vs 1/3)
                for s1 in 0..2 {
                    let a = vec[base + s1 * 2];
                    let b = vec[base + s1 * 2 + 1];
                    vec[base + s1 * 2] = a.scale(ch).add(b.mul(mi));
                    vec[base + s1 * 2 + 1] = b.scale(ch).add(a.mul(mi));
                }
            }
        }
    };

    let apply_int = |vec: &mut [C64], sgn: f64| {
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let mut r = (x1 as i32) - (x2 as i32);
                if r > (l_s as i32) / 2 {
                    r -= l_s as i32;
                }
                if r < -(l_s as i32) / 2 {
                    r += l_s as i32;
                }
                let delta_th = if r == 0 {
                    pots[1]
                } else if r == 2 {
                    pots[2]
                } else if r == -2 {
                    pots[0]
                } else {
                    0.0
                };
                if delta_th != 0.0 {
                    // Apply D_int = C(sgn * delta_th) (x) C(sgn * delta_th)
                    let th = sgn * delta_th;
                    let cd = th.cos();
                    let sd = th.sin();
                    let mi = C64::new(0.0, -sd);
                    let base = (x1 * l_s + x2) * 4;
                    for s2 in 0..2 {
                        let a = vec[base + s2];
                        let b = vec[base + 2 + s2];
                        vec[base + s2] = a.scale(cd).add(b.mul(mi));
                        vec[base + 2 + s2] = b.scale(cd).add(a.mul(mi));
                    }
                    for s1 in 0..2 {
                        let a = vec[base + s1 * 2];
                        let b = vec[base + s1 * 2 + 1];
                        vec[base + s1 * 2] = a.scale(cd).add(b.mul(mi));
                        vec[base + s1 * 2 + 1] = b.scale(cd).add(a.mul(mi));
                    }
                }
            }
        }
    };

    if forward {
        apply_half_coins(psi, half_coin_sign);
        for x in scratch.iter_mut() {
            *x = C64::ZERO;
        }
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let base = (x1 * l_s + x2) * 4;
                for s1 in 0..2 {
                    let nx1 = if s1 == 0 {
                        (x1 + 1) % l_s
                    } else {
                        (x1 + l_s - 1) % l_s
                    };
                    for s2 in 0..2 {
                        let nx2 = if s2 == 0 {
                            (x2 + 1) % l_s
                        } else {
                            (x2 + l_s - 1) % l_s
                        };
                        let dst = (nx1 * l_s + nx2) * 4 + s1 * 2 + s2;
                        scratch[dst] = psi[base + s1 * 2 + s2];
                    }
                }
            }
        }
        psi.copy_from_slice(scratch);
        apply_half_coins(psi, half_coin_sign);
        apply_int(psi, 1.0);
    } else {
        // Exact adjoint U_2body^H = U_1^H (x) U_1^H * D_int^H
        apply_int(psi, -1.0);
        apply_half_coins(psi, half_coin_sign);
        for x in scratch.iter_mut() {
            *x = C64::ZERO;
        }
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let base = (x1 * l_s + x2) * 4;
                for s1 in 0..2 {
                    let nx1 = if s1 == 0 {
                        (x1 + l_s - 1) % l_s
                    } else {
                        (x1 + 1) % l_s
                    };
                    for s2 in 0..2 {
                        let nx2 = if s2 == 0 {
                            (x2 + l_s - 1) % l_s
                        } else {
                            (x2 + 1) % l_s
                        };
                        let dst = (nx1 * l_s + nx2) * 4 + s1 * 2 + s2;
                        scratch[dst] = psi[base + s1 * 2 + s2];
                    }
                }
            }
        }
        psi.copy_from_slice(scratch);
        apply_half_coins(psi, half_coin_sign);
    }
}

fn run_live_2soliton_collision(
    l_s: usize,
    t_steps: usize,
    p0: f64,
    same_orientation: bool,
    impact_b: usize,
) -> LiveCollisionRun {
    let dim = l_s * l_s * 4;
    let mut psi = vec![C64::ZERO; dim];
    let mut scratch = vec![C64::ZERO; dim];
    let m_sites = l_s / 2;
    let m0 = -((m_sites as f64) * 0.25);
    let sigma_q = 0.42_f64;

    // Pure positive-energy right-moving momentum-space wavepacket strictly on the even-(x1 + x2)
    // K_CM = 0 sublattice: sum_{0 < q_j < pi} g(q_j - 2*p0) e^{i q_j (m - m0)} u_+(q_j/2) (x) u_+(-q_j/2).
    // Every mode q_j = 2*pi*j/M has strictly positive group velocity v_g(q_j/2) > 0, zero negative-energy
    // u_- contamination, and zero periodic-cut overlap at r_0 = 2*m0 = -L_s/4.
    let mut rel_amp = vec![[C64::ZERO; 4]; m_sites];
    for j in 1..(m_sites / 2) {
        let q_j = 2.0 * PI * (j as f64) / (m_sites as f64);
        let p_j = 0.5 * q_j;
        let w_j = (-0.5 * ((q_j - 2.0 * p0) / sigma_q).powi(2)).exp();
        let u_p = walk1_pos_eigenspinor(p_j);
        let u_m = walk1_pos_eigenspinor(-p_j);
        let spin4 = [
            u_p[0].mul(u_m[0]),
            u_p[0].mul(u_m[1]),
            u_p[1].mul(u_m[0]),
            u_p[1].mul(u_m[1]),
        ];
        for m_idx in 0..m_sites {
            let m_signed = if m_idx <= m_sites / 2 {
                m_idx as f64
            } else {
                (m_idx as f64) - (m_sites as f64)
            };
            let phase = C64::from_polar(w_j, q_j * (m_signed - m0));
            for k in 0..4 {
                rel_amp[m_idx][k] = rel_amp[m_idx][k].add(phase.mul(spin4[k]));
            }
        }
    }

    for x1 in 0..l_s {
        for x2 in 0..l_s {
            if (x1 + x2) % 2 != 0 {
                continue;
            }
            let r_mod = (x1 + l_s - x2) % l_s;
            let m_idx = r_mod / 2;
            let base = (x1 * l_s + x2) * 4;
            for k in 0..4 {
                psi[base + k] = rel_amp[m_idx][k];
            }
        }
    }
    normalize_c64(&mut psi);
    let psi_init = psi.clone();
    let pots = channel_potentials(same_orientation, impact_b);

    let mut max_unit_err = 0.0_f64;
    let mut dwell_sum = 0.0;
    let mut dwell_cnt = 0usize;
    let mut dwell_peak = 0.0_f64;
    let mut post_trans = 0.0;
    let mut post_refl = 0.0;
    let win_lo = t_steps / 3;
    let win_hi = (5 * t_steps) / 6;

    for t in 1..=t_steps {
        apply_live_2soliton_step(&mut psi, &mut scratch, l_s, pots, true);
        let mut nsq = 0.0;
        let mut p_close = 0.0;
        let mut p_crossed = 0.0;
        let mut p_reflected = 0.0;
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let base = (x1 * l_s + x2) * 4;
                let mut p_xy = 0.0;
                for k in 0..4 {
                    p_xy += psi[base + k].norm_sq();
                }
                nsq += p_xy;
                let mut r = (x1 as i32) - (x2 as i32);
                if r > (l_s as i32) / 2 {
                    r -= l_s as i32;
                }
                if r < -(l_s as i32) / 2 {
                    r += l_s as i32;
                }
                if r == 0 {
                    p_close += p_xy;
                } else if r > 0 {
                    // Soliton 1 passed to the right of soliton 2 -> transmitted
                    p_crossed += p_xy;
                } else {
                    // Soliton 1 remained to the left of soliton 2 -> reflected
                    p_reflected += p_xy;
                }
            }
        }
        max_unit_err = max_unit_err.max((nsq - 1.0).abs());
        if t >= win_lo && t <= win_hi {
            dwell_sum += p_close;
            dwell_cnt += 1;
            dwell_peak = dwell_peak.max(p_close);
        }
        if t == t_steps {
            post_trans = p_crossed;
            post_refl = p_reflected;
        }
    }

    // Exact reversal check U_2body^{-T} U_2body^T |psi_init>
    for _ in 0..t_steps {
        apply_live_2soliton_step(&mut psi, &mut scratch, l_s, pots, false);
    }
    let mut rev_sq = 0.0;
    for i in 0..dim {
        rev_sq += psi[i].sub(psi_init[i]).norm_sq();
    }

    LiveCollisionRun {
        unitarity_max_err: max_unit_err,
        reversal_err: rev_sq.sqrt(),
        dwell_prob_mean: dwell_sum / (dwell_cnt as f64),
        dwell_prob_peak: dwell_peak,
        post_trans_prob: post_trans,
        post_refl_prob: post_refl,
    }
}

/// Live real-space 2-loop bound-molecule trapping survival test: initialize a localized 2-soliton pair
/// at coalescence (r = 0, positive-energy chiral state) and evolve strictly under the identical
/// unitary U_2body^t for t_steps beats, measuring late-time molecule retention P(|r| <= 2).
fn run_live_molecule_trapping(
    l_s: usize,
    t_steps: usize,
    same_orientation: bool,
    impact_b: usize,
) -> (f64, f64, f64) {
    let dim = l_s * l_s * 4;
    let mut psi = vec![C64::ZERO; dim];
    let mut scratch = vec![C64::ZERO; dim];
    let x_mid = l_s / 2;
    let base = (x_mid * l_s + x_mid) * 4;
    for k in 0..4 {
        psi[base + k] = C64::new(0.5, 0.0);
    }
    let pots = channel_potentials(same_orientation, impact_b);
    let mut late_sum = 0.0;
    let mut late_cnt = 0usize;
    let mut final_bound = 0.0;
    let mut max_unit_err = 0.0_f64;
    let win_start = t_steps / 2;

    for t in 1..=t_steps {
        apply_live_2soliton_step(&mut psi, &mut scratch, l_s, pots, true);
        let mut nsq = 0.0;
        let mut p_mol = 0.0;
        for x1 in 0..l_s {
            for x2 in 0..l_s {
                let b = (x1 * l_s + x2) * 4;
                let mut p_xy = 0.0;
                for k in 0..4 {
                    p_xy += psi[b + k].norm_sq();
                }
                nsq += p_xy;
                let mut r = (x1 as i32) - (x2 as i32);
                if r > (l_s as i32) / 2 {
                    r -= l_s as i32;
                }
                if r < -(l_s as i32) / 2 {
                    r += l_s as i32;
                }
                if r.abs() <= 2 {
                    p_mol += p_xy;
                }
            }
        }
        max_unit_err = max_unit_err.max((nsq - 1.0).abs());
        if t >= win_start {
            late_sum += p_mol;
            late_cnt += 1;
        }
        if t == t_steps {
            final_bound = p_mol;
        }
    }
    (late_sum / (late_cnt as f64), final_bound, max_unit_err)
}

struct Part2Result {
    p_ref: f64,
    max_s_unitarity_err: f64,
    max_prob_sum_err: f64,
    max_optical_theorem_err: f64,
    opposite_b0_sweep: Vec<ExactSMatrixPoint>,
    same_b0_sweep: Vec<ExactSMatrixPoint>,
    opposite_b1_t2: f64,
    opposite_b2_t2: f64,
    opposite_b2_delta_even: f64,
    bound_molecule_opposite: BoundMoleculeSpectrum,
    bound_molecule_same: BoundMoleculeSpectrum,
    live_opposite_b0: LiveCollisionRun,
    live_same_b0: LiveCollisionRun,
    live_free_b2: LiveCollisionRun,
    live_trans_ratio_opp_vs_same: f64,
    live_mol_trap_opp_mean: f64,
    live_mol_trap_same_mean: f64,
    live_mol_trap_free_mean: f64,
    molecule_trapping_ratio_opp_vs_same: f64,
}

fn run_part2_two_soliton_collider(l_s: usize, t_steps: usize) -> Part2Result {
    let opposite_b0_sweep = compute_smatrix_sweep(false, 0);
    let same_b0_sweep = compute_smatrix_sweep(true, 0);

    let mut max_u = 0.0_f64;
    let mut max_p = 0.0_f64;
    let mut max_o = 0.0_f64;
    for row in opposite_b0_sweep.iter().chain(same_b0_sweep.iter()) {
        max_u = max_u.max(row.s_unitarity_err);
        max_p = max_p.max(row.prob_sum_err);
        max_o = max_o.max(row.optical_theorem_err);
    }

    let p_ref = 0.48_f64;
    let (t_b1, _, u_b1, p_b1, o_b1, _, _) = compute_exact_smatrix_at_p(p_ref, false, 1, 0.0);
    let (t_b2, _, u_b2, p_b2, o_b2, d_b2, _) = compute_exact_smatrix_at_p(p_ref, false, 2, 0.0);
    max_u = max_u.max(u_b1).max(u_b2);
    max_p = max_p.max(p_b1).max(p_b2);
    max_o = max_o.max(o_b1).max(o_b2);

    let bound_molecule_opposite = detect_bound_molecule_in_gap(false, 0);
    let bound_molecule_same = detect_bound_molecule_in_gap(true, 0);

    let live_opposite_b0 = run_live_2soliton_collision(l_s, t_steps, p_ref, false, 0);
    let live_same_b0 = run_live_2soliton_collision(l_s, t_steps, p_ref, true, 0);
    let live_free_b2 = run_live_2soliton_collision(l_s, t_steps, p_ref, false, 2);

    let (trap_opp, _, _) = run_live_molecule_trapping(l_s, t_steps, false, 0);
    let (trap_same, _, _) = run_live_molecule_trapping(l_s, t_steps, true, 0);
    let (trap_free, _, _) = run_live_molecule_trapping(l_s, t_steps, false, 2);

    let trans_ratio = live_opposite_b0.post_trans_prob / live_same_b0.post_trans_prob.max(1e-12);
    let trap_ratio = trap_opp / trap_same.max(1e-12);

    Part2Result {
        p_ref,
        max_s_unitarity_err: max_u,
        max_prob_sum_err: max_p,
        max_optical_theorem_err: max_o,
        opposite_b0_sweep,
        same_b0_sweep,
        opposite_b1_t2: t_b1.norm_sq(),
        opposite_b2_t2: t_b2.norm_sq(),
        opposite_b2_delta_even: d_b2,
        bound_molecule_opposite,
        bound_molecule_same,
        live_opposite_b0,
        live_same_b0,
        live_free_b2,
        live_trans_ratio_opp_vs_same: trans_ratio,
        live_mol_trap_opp_mean: trap_opp,
        live_mol_trap_same_mean: trap_same,
        live_mol_trap_free_mean: trap_free,
        molecule_trapping_ratio_opp_vs_same: trap_ratio,
    }
}

// ============================================================================
// 5. Part 3: Live Adiabatic Topological Spin-Statistics Exchange Braiding
//    (2T = SL(2, 3) Spinor -1 vs Integer-Spin Adjoint Boson (rho_3, A_4 = 2T/{+-1}) +1 on T-Junction)
// ============================================================================

#[derive(Clone, Copy, Debug)]
struct Quat {
    a: f64,
    b: f64,
    c: f64,
    d: f64,
}

impl Quat {
    const ONE: Quat = Quat {
        a: 1.0,
        b: 0.0,
        c: 0.0,
        d: 0.0,
    };
    const NEG_ONE: Quat = Quat {
        a: -1.0,
        b: 0.0,
        c: 0.0,
        d: 0.0,
    };
    const I: Quat = Quat {
        a: 0.0,
        b: 1.0,
        c: 0.0,
        d: 0.0,
    };
    const J: Quat = Quat {
        a: 0.0,
        b: 0.0,
        c: 1.0,
        d: 0.0,
    };

    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a - self.b * o.b - self.c * o.c - self.d * o.d,
            b: self.a * o.b + self.b * o.a + self.c * o.d - self.d * o.c,
            c: self.a * o.c - self.b * o.d + self.c * o.a + self.d * o.b,
            d: self.a * o.d + self.b * o.c - self.c * o.b + self.d * o.a,
        }
    }

    fn conj(self) -> Self {
        Self {
            a: self.a,
            b: -self.b,
            c: -self.c,
            d: -self.d,
        }
    }
}

fn build_2t_elements() -> Vec<Quat> {
    let mut elems = Vec::with_capacity(24);
    for &s in &[1.0_f64, -1.0] {
        elems.push(Quat { a: s, b: 0.0, c: 0.0, d: 0.0 });
        elems.push(Quat { a: 0.0, b: s, c: 0.0, d: 0.0 });
        elems.push(Quat { a: 0.0, b: 0.0, c: s, d: 0.0 });
        elems.push(Quat { a: 0.0, b: 0.0, c: 0.0, d: s });
    }
    for &sa in &[0.5_f64, -0.5] {
        for &sb in &[0.5_f64, -0.5] {
            for &sc in &[0.5_f64, -0.5] {
                for &sd in &[0.5_f64, -0.5] {
                    elems.push(Quat { a: sa, b: sb, c: sc, d: sd });
                }
            }
        }
    }
    elems
}

/// 2-dimensional spinorial representation rho_2 : 2T -> SU(2) with rho_2(-1) = -I_2.
fn rho2_mat(q: Quat) -> Vec<C64> {
    vec![
        C64::new(q.a, q.d),
        C64::new(q.b, q.c),
        C64::new(-q.b, q.c),
        C64::new(q.a, -q.d),
    ]
}

/// 3-dimensional integer-spin adjoint representation rho_3 : 2T -> SO(3) with rho_3(-1) = +I_3.
fn rho3_mat(q: Quat) -> Vec<C64> {
    let a = q.a;
    let b = q.b;
    let c = q.c;
    let d = q.d;
    let r = [
        [1.0 - 2.0 * (c * c + d * d), 2.0 * (b * c - a * d), 2.0 * (b * d + a * c)],
        [2.0 * (b * c + a * d), 1.0 - 2.0 * (b * b + d * d), 2.0 * (c * d - a * b)],
        [2.0 * (b * d - a * c), 2.0 * (c * d + a * b), 1.0 - 2.0 * (b * b + c * c)],
    ];
    let mut out = Vec::with_capacity(9);
    for row in &r {
        for &val in row {
            out.push(C64::new(val, 0.0));
        }
    }
    out
}

fn mat_mul_small(a: &[C64], b: &[C64], d: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; d * d];
    for i in 0..d {
        for j in 0..d {
            let mut acc = C64::ZERO;
            for k in 0..d {
                acc = acc.add(a[i * d + k].mul(b[k * d + j]));
            }
            out[i * d + j] = acc;
        }
    }
    out
}

fn mat_frob_diff(a: &[C64], b: &[C64]) -> f64 {
    let mut sq = 0.0;
    for i in 0..a.len() {
        sq += a[i].sub(b[i]).norm_sq();
    }
    sq.sqrt()
}

/// Explicitly prescribed particle-label-symmetric, reversal-consistent 2T gauge connection
/// g_{u->v}(v_other) on the 4-vertex T-junction V = {0: hub, 1: left, 2: right, 3: park}.
/// Exchange path (1->0->3 [other=2], 2->0->1 [other=3], 3->0->2 [other=1]) accumulates commutator
/// j^{-1} i^{-1} j i = -1 in Z(2T), whereas any backtracking no-exchange loop accumulates +1.
/// Optional flip_edge_sign flips the (0, 2, 1) / (2, 0, 1) edge by -1 in Z(2T) for Mutant M9.
fn tjunction_2t_connection(
    u: usize,
    v: usize,
    v_other: usize,
    trivial_flux: bool,
    flip_edge_sign: bool,
) -> Quat {
    if trivial_flux {
        return Quat::ONE;
    }
    match (u, v, v_other) {
        (1, 0, 2) => Quat::I,
        (0, 1, 2) => Quat::I.conj(),
        (0, 3, 2) => Quat::J,
        (3, 0, 2) => Quat::J.conj(),
        (3, 0, 1) => Quat::I.conj(),
        (0, 3, 1) => Quat::I,
        (0, 2, 1) => {
            if flip_edge_sign {
                Quat::J
            } else {
                Quat::J.conj()
            }
        }
        (2, 0, 1) => {
            if flip_edge_sign {
                Quat::J.conj()
            } else {
                Quat::J
            }
        }
        _ => Quat::ONE,
    }
}

/// Ordered distinct-site pair table for 2 identical hard-core composites on 4 T-junction vertices (12 pairs).
fn tjunction_pair_index(va: usize, vb: usize) -> usize {
    let mut idx = 0usize;
    for a in 0..4 {
        for b in 0..4 {
            if a == b {
                continue;
            }
            if a == va && b == vb {
                return idx;
            }
            idx += 1;
        }
    }
    panic!("identical sites disallowed for hard-core composites");
}

/// Apply one exact discrete local adiabatic unitary step exp(-i dt H_bond(s)) along oriented bond u -> v
/// on the full 2-particle Hilbert space (12 * d^2 states).
/// Since H_bond(s)^2 = J^2 I on the 2-site subspace {u, v}, exp(-i dt H_bond(s)) = cos(J dt) I - i sin(J dt) (H_bond/J)
/// is an EXACT closed-form local unitary (< 1e-15 unitarity error).
fn apply_adiabatic_bond_step(
    psi: &mut [C64],
    d_rep: usize,
    u: usize,
    v: usize,
    phi_angle: f64,
    j_dt: f64,
    trivial_flux: bool,
    flip_edge_sign: bool,
) {
    let d2 = d_rep * d_rep;
    let c_u = j_dt.cos();
    let s_u = j_dt.sin();
    // Smooth Bloch-sphere polar parameterization phi in [0, pi]: H(phi)^2 = J^2 I identically,
    // exact ground state |phi_-> = cos(phi/2) |u, chi> + sin(phi/2) |v, rho(g) chi>, zero sqrt kink!
    let diag_u = -phi_angle.cos();
    let diag_v = phi_angle.cos();
    let off = -phi_angle.sin();

    // Because the Hamiltonian is particle-label symmetric, apply identically to every spectator vertex v_other != u, v:
    // Case 1: Particle A hops u <-> v while Particle B sits at v_other
    // Case 2: Particle B hops u <-> v while Particle A sits at v_other
    for v_other in 0..4 {
        if v_other == u || v_other == v {
            continue;
        }
        let g_uv = tjunction_2t_connection(u, v, v_other, trivial_flux, flip_edge_sign);
        let rho = if d_rep == 2 {
            rho2_mat(g_uv)
        } else {
            rho3_mat(g_uv)
        };

        // Case 1: A hops u <-> v, B fixed at v_other
        let p_u = tjunction_pair_index(u, v_other) * d2;
        let p_v = tjunction_pair_index(v, v_other) * d2;
        let mut new_u = vec![C64::ZERO; d2];
        let mut new_v = vec![C64::ZERO; d2];
        for sb in 0..d_rep {
            for sa in 0..d_rep {
                let psi_u = psi[p_u + sa * d_rep + sb];
                let psi_v = psi[p_v + sa * d_rep + sb];
                // (rho^H psi_v)_sa = sum_k rho[k, sa]^* psi_v[k, sb]
                let mut rho_dag_v = C64::ZERO;
                // (rho psi_u)_sa = sum_k rho[sa, k] psi_u[k, sb]
                let mut rho_u = C64::ZERO;
                for k in 0..d_rep {
                    rho_dag_v = rho_dag_v.add(rho[k * d_rep + sa].conj().mul(psi[p_v + k * d_rep + sb]));
                    rho_u = rho_u.add(rho[sa * d_rep + k].mul(psi[p_u + k * d_rep + sb]));
                }
                let h_u = psi_u.scale(diag_u).add(rho_dag_v.scale(off));
                let h_v = psi_v.scale(diag_v).add(rho_u.scale(off));
                new_u[sa * d_rep + sb] = psi_u.scale(c_u).add(h_u.mul(C64::new(0.0, -s_u)));
                new_v[sa * d_rep + sb] = psi_v.scale(c_u).add(h_v.mul(C64::new(0.0, -s_u)));
            }
        }
        psi[p_u..(p_u + d2)].copy_from_slice(&new_u);
        psi[p_v..(p_v + d2)].copy_from_slice(&new_v);

        // Case 2: B hops u <-> v, A fixed at v_other
        let q_u = tjunction_pair_index(v_other, u) * d2;
        let q_v = tjunction_pair_index(v_other, v) * d2;
        for sa in 0..d_rep {
            for sb in 0..d_rep {
                let psi_u = psi[q_u + sa * d_rep + sb];
                let psi_v = psi[q_v + sa * d_rep + sb];
                let mut rho_dag_v = C64::ZERO;
                let mut rho_u = C64::ZERO;
                for k in 0..d_rep {
                    rho_dag_v = rho_dag_v.add(rho[k * d_rep + sb].conj().mul(psi[q_v + sa * d_rep + k]));
                    rho_u = rho_u.add(rho[sb * d_rep + k].mul(psi[q_u + sa * d_rep + k]));
                }
                let h_u = psi_u.scale(diag_u).add(rho_dag_v.scale(off));
                let h_v = psi_v.scale(diag_v).add(rho_u.scale(off));
                new_u[sa * d_rep + sb] = psi_u.scale(c_u).add(h_u.mul(C64::new(0.0, -s_u)));
                new_v[sa * d_rep + sb] = psi_v.scale(c_u).add(h_v.mul(C64::new(0.0, -s_u)));
            }
        }
        psi[q_u..(q_u + d2)].copy_from_slice(&new_u);
        psi[q_v..(q_v + d2)].copy_from_slice(&new_v);
    }
}

fn apply_adiabatic_hop(
    psi: &mut [C64],
    d_rep: usize,
    u: usize,
    v: usize,
    n_ad: usize,
    j_dt: f64,
    trivial_flux: bool,
    flip_edge_sign: bool,
    forward: bool,
) {
    let smooth_c4 = |tau: f64| -> f64 {
        let t2 = tau * tau;
        let t5 = t2 * t2 * tau;
        t5 * (126.0 - 420.0 * tau + 540.0 * t2 - 315.0 * t2 * tau + 70.0 * t2 * t2)
    };
    if forward {
        for step in 0..n_ad {
            let tau = ((step as f64) + 0.5) / (n_ad as f64);
            let phi = PI * smooth_c4(tau);
            apply_adiabatic_bond_step(psi, d_rep, u, v, phi, j_dt, trivial_flux, flip_edge_sign);
        }
    } else {
        for step in (0..n_ad).rev() {
            let tau = ((step as f64) + 0.5) / (n_ad as f64);
            let phi = PI * smooth_c4(tau);
            apply_adiabatic_bond_step(psi, d_rep, u, v, phi, -j_dt, trivial_flux, flip_edge_sign);
        }
    }
}

struct BraidSectorResult {
    rep_dim: usize,
    hilbert_dim: usize,
    adiabatic_steps_per_hop: usize,
    total_unitary_steps: usize,
    adiabatic_fidelity: f64,
    unitarity_max_err: f64,
    reversal_err: f64,
    exchange_ratio_re: f64,
    exchange_ratio_im: f64,
    exchange_phase_rad: f64,
    phase_err_from_target: f64,
    double_exchange_ratio_re: f64,
    double_exchange_ratio_im: f64,
}

fn run_braid_sector(
    d_rep: usize,
    n_ad: usize,
    trivial_flux: bool,
    flip_edge_sign: bool,
    target_phase_rad: f64,
) -> BraidSectorResult {
    let d2 = d_rep * d_rep;
    let dim = 12 * d2;
    let j_dt = 0.45_f64;

    // Symmetric indistinguishable 2-composite state |Psi_init> = (|1, chi; 2, chi> + |2, chi; 1, chi>) / sqrt(2)
    // with nontrivial internal state chi = (1, 0) [spinor] or (1, 0, 0) [adjoint boson]
    let mut psi_init = vec![C64::ZERO; dim];
    let p12 = tjunction_pair_index(1, 2) * d2;
    let p21 = tjunction_pair_index(2, 1) * d2;
    let inv_sqrt2 = 1.0 / 2.0_f64.sqrt();
    psi_init[p12] = C64::new(inv_sqrt2, 0.0);
    psi_init[p21] = C64::new(inv_sqrt2, 0.0);

    // 6-hop physical T-junction exchange: (1->0->3), (2->0->1), (3->0->2)
    let exch_hops: [(usize, usize); 6] = [(1, 0), (0, 3), (2, 0), (0, 1), (3, 0), (0, 2)];
    // Matched 6-hop no-exchange control (identical dynamical phase, zero braiding):
    let ref_hops: [(usize, usize); 6] = [(1, 0), (0, 3), (3, 0), (0, 1), (2, 0), (0, 2)];

    let mut psi_exch = psi_init.clone();
    let mut max_unit_err = 0.0_f64;
    for &(u, v) in &exch_hops {
        apply_adiabatic_hop(
            &mut psi_exch,
            d_rep,
            u,
            v,
            n_ad,
            j_dt,
            trivial_flux,
            flip_edge_sign,
            true,
        );
        let nsq = inner_c64(&psi_exch, &psi_exch).re;
        max_unit_err = max_unit_err.max((nsq - 1.0).abs());
    }
    let ov_exch = inner_c64(&psi_init, &psi_exch);

    // Double exchange U_exch^2
    let mut psi_exch2 = psi_exch.clone();
    for &(u, v) in &exch_hops {
        apply_adiabatic_hop(
            &mut psi_exch2,
            d_rep,
            u,
            v,
            n_ad,
            j_dt,
            trivial_flux,
            flip_edge_sign,
            true,
        );
    }
    let ov_exch2 = inner_c64(&psi_init, &psi_exch2);

    // Exact backward reversal U_exch^H U_exch |Psi_init>
    let mut psi_rev = psi_exch.clone();
    for &(u, v) in exch_hops.iter().rev() {
        apply_adiabatic_hop(
            &mut psi_rev,
            d_rep,
            u,
            v,
            n_ad,
            j_dt,
            trivial_flux,
            flip_edge_sign,
            false,
        );
    }
    let mut rev_sq = 0.0;
    for i in 0..dim {
        rev_sq += psi_rev[i].sub(psi_init[i]).norm_sq();
    }
    let reversal_err = rev_sq.sqrt();

    // Matched 6-hop no-exchange reference control
    let mut psi_ref = psi_init.clone();
    for &(u, v) in &ref_hops {
        apply_adiabatic_hop(
            &mut psi_ref,
            d_rep,
            u,
            v,
            n_ad,
            j_dt,
            trivial_flux,
            flip_edge_sign,
            true,
        );
        let nsq = inner_c64(&psi_ref, &psi_ref).re;
        max_unit_err = max_unit_err.max((nsq - 1.0).abs());
    }
    let ov_ref = inner_c64(&psi_init, &psi_ref);

    // Double no-exchange reference control
    let mut psi_ref2 = psi_ref.clone();
    for &(u, v) in &ref_hops {
        apply_adiabatic_hop(
            &mut psi_ref2,
            d_rep,
            u,
            v,
            n_ad,
            j_dt,
            trivial_flux,
            flip_edge_sign,
            true,
        );
    }
    let ov_ref2 = inner_c64(&psi_init, &psi_ref2);

    let ratio = ov_exch.div(ov_ref);
    let ratio2 = ov_exch2.div(ov_ref2);
    let mut phase = ratio.arg();
    if phase < -0.5 * PI {
        phase += 2.0 * PI;
    }
    // Wrap phase error cleanly mod 2*pi
    let mut perr = (phase - target_phase_rad).abs();
    if perr > PI {
        perr = (2.0 * PI - perr).abs();
    }

    BraidSectorResult {
        rep_dim: d_rep,
        hilbert_dim: dim,
        adiabatic_steps_per_hop: n_ad,
        total_unitary_steps: 6 * n_ad,
        adiabatic_fidelity: ov_exch.abs(),
        unitarity_max_err: max_unit_err,
        reversal_err,
        exchange_ratio_re: ratio.re,
        exchange_ratio_im: ratio.im,
        exchange_phase_rad: phase,
        phase_err_from_target: perr,
        double_exchange_ratio_re: ratio2.re,
        double_exchange_ratio_im: ratio2.im,
    }
}

struct Part3Result {
    group_2t_order: usize,
    rho2_homomorphism_max_err: f64,
    rho3_homomorphism_max_err: f64,
    rho2_neg_one_plus_id_err: f64,
    rho3_neg_one_minus_id_err: f64,
    rho2_commutator_ij_plus_id_err: f64,
    rho3_commutator_ij_minus_id_err: f64,
    spinor_2t_braid: BraidSectorResult,
    boson_adjoint_a4_braid: BraidSectorResult,
    broken_flux_spinor_braid: BraidSectorResult,
}

fn run_part3_2t_braiding(n_ad: usize) -> Part3Result {
    let elems = build_2t_elements();
    let mut rho2_hom_err = 0.0_f64;
    let mut rho3_hom_err = 0.0_f64;
    for &g in &elems {
        let r2g = rho2_mat(g);
        let r3g = rho3_mat(g);
        for &h in &elems {
            let gh = g.mul(h);
            let r2_prod = mat_mul_small(&r2g, &rho2_mat(h), 2);
            rho2_hom_err = rho2_hom_err.max(mat_frob_diff(&r2_prod, &rho2_mat(gh)));
            let r3_prod = mat_mul_small(&r3g, &rho3_mat(h), 3);
            rho3_hom_err = rho3_hom_err.max(mat_frob_diff(&r3_prod, &rho3_mat(gh)));
        }
    }

    let neg_id2 = vec![C64::new(-1.0, 0.0), C64::ZERO, C64::ZERO, C64::new(-1.0, 0.0)];
    let id3 = vec![
        C64::ONE, C64::ZERO, C64::ZERO,
        C64::ZERO, C64::ONE, C64::ZERO,
        C64::ZERO, C64::ZERO, C64::ONE,
    ];
    let rho2_neg_one_plus_id_err = mat_frob_diff(&rho2_mat(Quat::NEG_ONE), &neg_id2);
    let rho3_neg_one_minus_id_err = mat_frob_diff(&rho3_mat(Quat::NEG_ONE), &id3);

    let comm_ij = Quat::J.conj().mul(Quat::I.conj()).mul(Quat::J).mul(Quat::I);
    let rho2_commutator_ij_plus_id_err = mat_frob_diff(&rho2_mat(comm_ij), &neg_id2);
    let rho3_commutator_ij_minus_id_err = mat_frob_diff(&rho3_mat(comm_ij), &id3);

    let spinor_2t_braid = run_braid_sector(2, n_ad, false, false, PI);
    let boson_adjoint_a4_braid = run_braid_sector(3, n_ad, false, false, 0.0);
    let broken_flux_spinor_braid = run_braid_sector(2, n_ad, true, false, 0.0);

    Part3Result {
        group_2t_order: elems.len(),
        rho2_homomorphism_max_err: rho2_hom_err,
        rho3_homomorphism_max_err: rho3_hom_err,
        rho2_neg_one_plus_id_err,
        rho3_neg_one_minus_id_err,
        rho2_commutator_ij_plus_id_err,
        rho3_commutator_ij_minus_id_err,
        spinor_2t_braid,
        boson_adjoint_a4_braid,
        broken_flux_spinor_braid,
    }
}

// ============================================================================
// 6. Clean Deterministic JSON Serialization
// ============================================================================

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn serialize_smatrix_sweep(rows: &[ExactSMatrixPoint]) -> String {
    let mut s = String::from("[");
    for (i, r) in rows.iter().enumerate() {
        if i > 0 {
            s.push(',');
        }
        s.push_str(&format!(
            "\n        {{\"p_rel\":{},\"energy_e\":{},\"t_re\":{},\"t_im\":{},\"r_re\":{},\"r_im\":{},\"t_prob\":{},\"r_prob\":{},\"s_unitarity_err\":{},\"prob_sum_err\":{},\"optical_theorem_err\":{},\"delta_even\":{},\"delta_odd\":{},\"time_delay_even\":{}}}",
            fmt_f64(r.p_rel),
            fmt_f64(r.energy_e),
            fmt_f64(r.t_amp.re),
            fmt_f64(r.t_amp.im),
            fmt_f64(r.r_amp.re),
            fmt_f64(r.r_amp.im),
            fmt_f64(r.t_amp.norm_sq()),
            fmt_f64(r.r_amp.norm_sq()),
            fmt_f64(r.s_unitarity_err),
            fmt_f64(r.prob_sum_err),
            fmt_f64(r.optical_theorem_err),
            fmt_f64(r.delta_even),
            fmt_f64(r.delta_odd),
            fmt_f64(r.time_delay_even),
        ));
    }
    s.push_str("\n      ]");
    s
}

fn serialize_braid(b: &BraidSectorResult) -> String {
    format!(
        "{{\"rep_dim\":{},\"hilbert_dim\":{},\"adiabatic_steps_per_hop\":{},\"total_unitary_steps\":{},\"adiabatic_fidelity\":{},\"unitarity_max_err\":{},\"reversal_err\":{},\"exchange_ratio_re\":{},\"exchange_ratio_im\":{},\"exchange_phase_rad\":{},\"phase_err_from_target\":{},\"double_exchange_ratio_re\":{},\"double_exchange_ratio_im\":{}}}",
        b.rep_dim,
        b.hilbert_dim,
        b.adiabatic_steps_per_hop,
        b.total_unitary_steps,
        fmt_f64(b.adiabatic_fidelity),
        fmt_f64(b.unitarity_max_err),
        fmt_f64(b.reversal_err),
        fmt_f64(b.exchange_ratio_re),
        fmt_f64(b.exchange_ratio_im),
        fmt_f64(b.exchange_phase_rad),
        fmt_f64(b.phase_err_from_target),
        fmt_f64(b.double_exchange_ratio_re),
        fmt_f64(b.double_exchange_ratio_im),
    )
}

fn serialize_live_coll(c: &LiveCollisionRun) -> String {
    format!(
        "{{\"unitarity_max_err\":{},\"reversal_err\":{},\"dwell_prob_mean\":{},\"dwell_prob_peak\":{},\"post_trans_prob\":{},\"post_refl_prob\":{}}}",
        fmt_f64(c.unitarity_max_err),
        fmt_f64(c.reversal_err),
        fmt_f64(c.dwell_prob_mean),
        fmt_f64(c.dwell_prob_peak),
        fmt_f64(c.post_trans_prob),
        fmt_f64(c.post_refl_prob),
    )
}

fn serialize_bound_mol(b: &BoundMoleculeSpectrum) -> String {
    format!(
        "{{\"found_in_gap\":{},\"energy_mol\":{},\"binding_energy\":{},\"eigen_residual\":{},\"localization_prob_m2\":{}}}",
        b.found_in_gap,
        fmt_f64(b.energy_mol),
        fmt_f64(b.binding_energy),
        fmt_f64(b.eigen_residual),
        fmt_f64(b.localization_prob_m2),
    )
}

fn run_all_and_format_json(mode: &str) -> String {
    let (l_part1, l_scan, scan_beats, l_part2, t_coll, n_ad) = if mode == "smoke" {
        (32usize, 16usize, 36usize, 40usize, 17usize, 200usize)
    } else {
        (36usize, 16usize, 40usize, 48usize, 20usize, 240usize)
    };

    let cyc = verify_cyclotomic_u_star_coins();
    let p1 = run_part1_soliton_dispersion(l_part1, l_scan, scan_beats);
    let p2 = run_part2_two_soliton_collider(l_part2, t_coll);
    let p3 = run_part3_2t_braiding(n_ad);

    let mut disp_json = String::from("[");
    for (i, r) in p1.dispersion_rows.iter().enumerate() {
        if i > 0 {
            disp_json.push(',');
        }
        disp_json.push_str(&format!(
            "\n        {{\"mode_n\":{},\"k_mom\":{},\"omega\":{},\"omega_sq\":{},\"v_g_bloch\":{},\"v_g_live\":{},\"eigen_residual\":{},\"bound_prob_r2\":{}}}",
            r.mode_n,
            fmt_f64(r.k_mom),
            fmt_f64(r.omega),
            fmt_f64(r.omega_sq),
            fmt_f64(r.v_g_bloch),
            fmt_f64(r.v_g_live),
            fmt_f64(r.eigen_residual),
            fmt_f64(r.bound_prob_r2),
        ));
    }
    disp_json.push_str("\n      ]");

    let mut gscan_json = String::from("[");
    for (i, r) in p1.g_conf_scan.iter().enumerate() {
        if i > 0 {
            gscan_json.push(',');
        }
        gscan_json.push_str(&format!(
            "\n        {{\"g_conf\":{},\"tau_life_beats\":{},\"tau_coll_beats\":{},\"life_over_coll\":{},\"survives_5_coll\":{},\"mean_bound_prob\":{},\"final_bound_prob\":{},\"final_rms_width\":{},\"max_norm_err\":{}}}",
            fmt_f64(r.g_conf),
            r.tau_life_beats,
            fmt_f64(r.tau_coll_beats),
            fmt_f64(r.life_over_coll),
            r.survives_5_coll,
            fmt_f64(r.mean_bound_prob),
            fmt_f64(r.final_bound_prob),
            fmt_f64(r.final_rms_width),
            fmt_f64(r.max_norm_err),
        ));
    }
    gscan_json.push_str("\n      ]");

    let mut iso_json = String::from("[");
    for (i, r) in p1.isotropy_rows.iter().enumerate() {
        if i > 0 {
            iso_json.push(',');
        }
        iso_json.push_str(&format!(
            "\n        {{\"k_norm\":{},\"d4_aniso_rel\":{},\"z4_aniso_rel\":{},\"isotropy_gain_ratio\":{}}}",
            fmt_f64(r.k_norm),
            fmt_f64(r.d4_aniso_rel),
            fmt_f64(r.z4_aniso_rel),
            fmt_f64(r.isotropy_gain_ratio),
        ));
    }
    iso_json.push_str("\n      ]");

    format!(
        "{{\n  \"schema\": \"u-star-soliton-collider-v1\",\n  \"mode\": \"{}\",\n  \"cyclotomic_checkpoint\": {{\n    \"d_unitarity_exact_zero_drift\": {},\n    \"d_sq_eq_c_exact\": {},\n    \"c_unitarity_exact_zero_drift\": {}\n  }},\n  \"part1_soliton_dispersion\": {{\n    \"explicit_dim\": {},\n    \"physical_gauss_dim\": {},\n    \"explicit_unitarity_err\": {},\n    \"explicit_hamiltonian_gauss_comm_err\": {},\n    \"explicit_unitary_gauss_comm_err\": {},\n    \"explicit_gauss_min_dist_from_id\": {},\n    \"explicit_gauss_min_pairwise_dist\": {},\n    \"explicit_gauss_product_err\": {},\n    \"explicit_reversal_10beat_err\": {},\n    \"broken_lockstep_gauss_comm_err\": {},\n    \"lattice_l\": {},\n    \"g_conf_fiducial\": {},\n    \"m_eff\": {},\n    \"c_eff\": {},\n    \"dispersion_r2\": {},\n    \"max_vg_bloch_vs_live_err\": {},\n    \"live_wavepacket_unitarity_err\": {},\n    \"live_wavepacket_reversal_err\": {},\n    \"tau_coll_beats\": {},\n    \"g_conf_min_threshold\": {},\n    \"dispersion_rows\": {},\n    \"g_conf_scan\": {},\n    \"isotropy_rows\": {}\n  }},\n  \"part2_two_soliton_collider\": {{\n    \"p_ref\": {},\n    \"max_s_unitarity_err\": {},\n    \"max_prob_sum_err\": {},\n    \"max_optical_theorem_err\": {},\n    \"opposite_b1_t2\": {},\n    \"opposite_b2_t2\": {},\n    \"opposite_b2_delta_even\": {},\n    \"live_trans_ratio_opp_vs_same\": {},\n    \"live_mol_trap_opp_mean\": {},\n    \"live_mol_trap_same_mean\": {},\n    \"live_mol_trap_free_mean\": {},\n    \"molecule_trapping_ratio_opp_vs_same\": {},\n    \"bound_molecule_opposite\": {},\n    \"bound_molecule_same\": {},\n    \"live_opposite_b0\": {},\n    \"live_same_b0\": {},\n    \"live_free_b2\": {},\n    \"opposite_b0_sweep\": {},\n    \"same_b0_sweep\": {}\n  }},\n  \"part3_2t_braiding\": {{\n    \"group_2t_order\": {},\n    \"rho2_homomorphism_max_err\": {},\n    \"rho3_homomorphism_max_err\": {},\n    \"rho2_neg_one_plus_id_err\": {},\n    \"rho3_neg_one_minus_id_err\": {},\n    \"rho2_commutator_ij_plus_id_err\": {},\n    \"rho3_commutator_ij_minus_id_err\": {},\n    \"spinor_2t_braid\": {},\n    \"boson_adjoint_a4_braid\": {},\n    \"broken_flux_spinor_braid\": {}\n  }}\n}}\n",
        mode,
        cyc.d_unitarity_exact_zero_drift,
        cyc.d_sq_eq_c_exact,
        cyc.c_unitarity_exact_zero_drift,
        p1.explicit_gauss.explicit_dim,
        p1.explicit_gauss.physical_gauss_dim,
        fmt_f64(p1.explicit_gauss.unitarity_err),
        fmt_f64(p1.explicit_gauss.hamiltonian_gauss_comm_err),
        fmt_f64(p1.explicit_gauss.unitary_gauss_comm_err),
        fmt_f64(p1.explicit_gauss.gauss_min_dist_from_id),
        fmt_f64(p1.explicit_gauss.gauss_min_pairwise_dist),
        fmt_f64(p1.explicit_gauss.gauss_product_err),
        fmt_f64(p1.explicit_gauss.reversal_10beat_err),
        fmt_f64(p1.broken_lockstep_gauss_comm_err),
        p1.lattice_l,
        fmt_f64(p1.g_conf_fiducial),
        fmt_f64(p1.m_eff),
        fmt_f64(p1.c_eff),
        fmt_f64(p1.dispersion_r2),
        fmt_f64(p1.max_vg_bloch_vs_live_err),
        fmt_f64(p1.live_wavepacket_unitarity_err),
        fmt_f64(p1.live_wavepacket_reversal_err),
        fmt_f64(p1.tau_coll_beats),
        fmt_f64(p1.g_conf_min_threshold),
        disp_json,
        gscan_json,
        iso_json,
        fmt_f64(p2.p_ref),
        fmt_f64(p2.max_s_unitarity_err),
        fmt_f64(p2.max_prob_sum_err),
        fmt_f64(p2.max_optical_theorem_err),
        fmt_f64(p2.opposite_b1_t2),
        fmt_f64(p2.opposite_b2_t2),
        fmt_f64(p2.opposite_b2_delta_even),
        fmt_f64(p2.live_trans_ratio_opp_vs_same),
        fmt_f64(p2.live_mol_trap_opp_mean),
        fmt_f64(p2.live_mol_trap_same_mean),
        fmt_f64(p2.live_mol_trap_free_mean),
        fmt_f64(p2.molecule_trapping_ratio_opp_vs_same),
        serialize_bound_mol(&p2.bound_molecule_opposite),
        serialize_bound_mol(&p2.bound_molecule_same),
        serialize_live_coll(&p2.live_opposite_b0),
        serialize_live_coll(&p2.live_same_b0),
        serialize_live_coll(&p2.live_free_b2),
        serialize_smatrix_sweep(&p2.opposite_b0_sweep),
        serialize_smatrix_sweep(&p2.same_b0_sweep),
        p3.group_2t_order,
        fmt_f64(p3.rho2_homomorphism_max_err),
        fmt_f64(p3.rho3_homomorphism_max_err),
        fmt_f64(p3.rho2_neg_one_plus_id_err),
        fmt_f64(p3.rho3_neg_one_minus_id_err),
        fmt_f64(p3.rho2_commutator_ij_plus_id_err),
        fmt_f64(p3.rho3_commutator_ij_minus_id_err),
        serialize_braid(&p3.spinor_2t_braid),
        serialize_braid(&p3.boson_adjoint_a4_braid),
        serialize_braid(&p3.broken_flux_spinor_braid),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            other => {
                panic!("unknown argument: {}", other);
            }
        }
        i += 1;
    }
    assert!(
        mode == "smoke" || mode == "full",
        "mode must be smoke or full, got {}",
        mode
    );

    let json = run_all_and_format_json(&mode);
    match out_path {
        Some(path) => {
            fs::write(&path, &json).expect("failed to write JSON output");
            eprintln!("Wrote {} ({} bytes)", path.display(), json.len());
        }
        None => {
            print!("{}", json);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cyclotomic_u_star_coins_exact() {
        let cyc = verify_cyclotomic_u_star_coins();
        assert!(cyc.d_unitarity_exact_zero_drift);
        assert!(cyc.d_sq_eq_c_exact);
        assert!(cyc.c_unitarity_exact_zero_drift);
    }

    #[test]
    fn test_explicit_243_meson_gauss_law() {
        let ok = verify_explicit_243_meson_gauss(false);
        assert_eq!(ok.explicit_dim, 243);
        assert_eq!(ok.physical_gauss_dim, 27);
        assert!(ok.unitarity_err < 1e-13, "unitarity_err={}", ok.unitarity_err);
        assert!(ok.hamiltonian_gauss_comm_err < 1e-13);
        assert!(ok.unitary_gauss_comm_err < 1e-13);
        assert!(ok.gauss_product_err < 1e-13);
        assert!(ok.reversal_10beat_err < 1e-13);
        assert!(ok.gauss_min_dist_from_id > 15.0);
        assert!(ok.gauss_min_pairwise_dist > 15.0);

        let broken = verify_explicit_243_meson_gauss(true);
        assert!(broken.unitary_gauss_comm_err > 1.0);
    }

    #[test]
    fn test_moving_soliton_relativistic_dispersion_and_threshold() {
        let p1 = run_part1_soliton_dispersion(24, 16, 36);
        assert!(p1.dispersion_r2 > 0.999, "R^2={}", p1.dispersion_r2);
        assert!(p1.m_eff > 0.5 && p1.c_eff > 0.15 && p1.c_eff < 1.0);
        assert!(p1.max_vg_bloch_vs_live_err < 0.03, "vg_err={}", p1.max_vg_bloch_vs_live_err);
        assert!(p1.live_wavepacket_unitarity_err < 1e-13);
        assert!(p1.live_wavepacket_reversal_err < 1e-13);
        // Honest tau_coll = 1 / |v_g(K_4)| without any artificial floor
        let expected_tau_coll = 1.0 / p1.dispersion_rows[4].v_g_bloch.abs();
        assert!((p1.tau_coll_beats - expected_tau_coll).abs() < 1e-12);
        // Unconfined g_conf = 0 must fail >= 5 tau_coll survival
        assert!(!p1.g_conf_scan[0].survives_5_coll);
        // Confined threshold must exist
        assert!(p1.g_conf_min_threshold.is_finite() && p1.g_conf_min_threshold > 0.0);
        // D_4 isotropy beats Z^4 dramatically at k = 0.25
        assert!(p1.isotropy_rows[0].isotropy_gain_ratio > 50.0);
    }

    #[test]
    fn test_two_soliton_smatrix_and_bound_molecule() {
        let p2 = run_part2_two_soliton_collider(40, 17);
        assert!(p2.max_s_unitarity_err < 1e-12);
        assert!(p2.max_prob_sum_err < 1e-12);
        assert!(p2.max_optical_theorem_err < 1e-12);
        assert!((p2.opposite_b2_t2 - 1.0).abs() < 1e-12);
        assert!(p2.opposite_b2_delta_even.abs() < 1e-12);
        assert!(p2.bound_molecule_opposite.found_in_gap);
        assert!(p2.bound_molecule_opposite.binding_energy > 0.05);
        assert!(!p2.bound_molecule_same.found_in_gap);
        assert!(p2.live_opposite_b0.unitarity_max_err < 1e-13);
        assert!(p2.live_opposite_b0.reversal_err < 1e-13);
        assert!(
            p2.live_free_b2.post_trans_prob > 0.95 && p2.live_free_b2.post_refl_prob < 0.02,
            "free_b2 trans={} refl={}",
            p2.live_free_b2.post_trans_prob,
            p2.live_free_b2.post_refl_prob
        );
        assert!(p2.live_trans_ratio_opp_vs_same > 5.0, "trans_ratio={}", p2.live_trans_ratio_opp_vs_same);
        assert!(p2.molecule_trapping_ratio_opp_vs_same > 2.0, "trap_ratio={}", p2.molecule_trapping_ratio_opp_vs_same);
        // Physical non-Hermitian absorptive optical potential breaks S-matrix unitarity
        let (_, _, loss_u_err, loss_p_err, _, _, _) =
            compute_exact_smatrix_at_p(p2.p_ref, false, 0, 0.15);
        assert!(loss_u_err > 1e-2 && loss_p_err > 1e-2);
    }

    #[test]
    fn test_2t_spinor_vs_boson_adiabatic_braiding() {
        let p3 = run_part3_2t_braiding(200);
        assert_eq!(p3.group_2t_order, 24);
        assert!(p3.rho2_homomorphism_max_err < 1e-13);
        assert!(p3.rho3_homomorphism_max_err < 1e-13);
        assert!(p3.rho2_neg_one_plus_id_err < 1e-13);
        assert!(p3.rho3_neg_one_minus_id_err < 1e-13);
        assert!(p3.spinor_2t_braid.adiabatic_fidelity > 0.999);
        assert!(p3.boson_adjoint_a4_braid.adiabatic_fidelity > 0.999);
        assert!(p3.broken_flux_spinor_braid.adiabatic_fidelity > 0.999);
        assert!(p3.spinor_2t_braid.phase_err_from_target < 1e-11);
        assert!(p3.boson_adjoint_a4_braid.phase_err_from_target < 1e-11);
        assert!(p3.broken_flux_spinor_braid.phase_err_from_target < 1e-11);
        assert!((p3.spinor_2t_braid.exchange_ratio_re + 1.0).abs() < 1e-11);
        assert!((p3.boson_adjoint_a4_braid.exchange_ratio_re - 1.0).abs() < 1e-11);
        assert!((p3.broken_flux_spinor_braid.exchange_ratio_re - 1.0).abs() < 1e-11);
        assert!((p3.spinor_2t_braid.double_exchange_ratio_re - 1.0).abs() < 1e-11);
        assert!(p3.broken_flux_spinor_braid.exchange_phase_rad.abs() < 1e-11);
        // Active structural edge-sign flip perturbation destroys fermionic -1 phase
        let flipped = run_braid_sector(2, 120, false, true, PI);
        assert!(flipped.phase_err_from_target > 3.0);
    }
}
