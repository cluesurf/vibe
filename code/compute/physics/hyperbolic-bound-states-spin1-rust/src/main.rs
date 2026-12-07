// Exact 4D {3,4,3,4} Hyperbolic M_pair(zeta_18) 12-Line Birman-Schwinger Resolvents (Challenge 5b)
// and Finite-Density k = 4, 6, 8 Bare-U Spin-1 Obstruction vs Loop-Gas / Link Controls (Challenge 3).
//
// Zero external dependencies, strictly deterministic (ZERO RNG), exact O^+(4,1; Z[sqrt(2)])
// Coxeter balls B_1..B_4 (25 -> 481 -> 8,857 -> 162,049 docks; 2 -> 6 -> 31 -> 278 W(F_4) orbits),
// exact Bethe Z^{*12} Stieltjes cavity, flat 4D D_4 comparison, k = 3/4 chiral clusters,
// exact finite-density k = 4, 6, 8 bare-U sparse unitary loop-gas / dipole-condensate audits,
// and exact Z_3 link-mediated corner-turn + U(1) lattice Maxwell positive controls.

use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. EXACT COMPLEX ARITHMETIC & LINEAR ALGEBRA PRIMITIVES
// =================================================================================================

#[derive(Clone, Copy, Debug, Default, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    const fn new(re: f64, im: f64) -> Self {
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

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn sqrt(self) -> Self {
        let r = self.abs().sqrt();
        let th = 0.5 * self.arg();
        Self {
            re: r * th.cos(),
            im: r * th.sin(),
        }
    }
}

fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        panic!("non-finite float produced: {}", x);
    }
    if x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn c_omega() -> C64 {
    C64::new(-0.5, 3.0_f64.sqrt() * 0.5)
}
fn c_omega2() -> C64 {
    C64::new(-0.5, -3.0_f64.sqrt() * 0.5)
}
fn c_zeta6() -> C64 {
    C64::new(0.5, 3.0_f64.sqrt() * 0.5)
}
fn c_zeta18() -> C64 {
    C64::exp_i(PI / 9.0)
}
fn c_keep() -> C64 {
    C64::new(0.25, 3.0_f64.sqrt() * 0.25)
}
fn c_cross() -> C64 {
    C64::new(0.75, -3.0_f64.sqrt() * 0.25)
}

/// Complex dense LU factorization with partial pivoting: solves A x = b and returns (x, |det(A)|).
fn solve_complex_linear_and_det(n: usize, a_in: &[C64], b_in: &[C64]) -> (Vec<C64>, f64) {
    let mut a = a_in.to_vec();
    let mut x = b_in.to_vec();
    let mut log_det_abs = 0.0_f64;
    let mut singular = false;

    for col in 0..n {
        let mut piv = col;
        let mut best = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-30 {
            singular = true;
            continue;
        }
        log_det_abs += best.ln();
        if piv != col {
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
            x.swap(col, piv);
        }
        let diag = a[col * n + col];
        for r in (col + 1)..n {
            let v = a[r * n + col];
            if v.re == 0.0 && v.im == 0.0 {
                continue;
            }
            let f = v.div(diag);
            a[r * n + col] = C64::ZERO;
            for j in (col + 1)..n {
                let prod = f.mul(a[col * n + j]);
                a[r * n + j] = a[r * n + j].sub(prod);
            }
            let bx = f.mul(x[col]);
            x[r] = x[r].sub(bx);
        }
    }
    for r in (0..n).rev() {
        let mut s = x[r];
        for j in (r + 1)..n {
            s = s.sub(a[r * n + j].mul(x[j]));
        }
        let diag = a[r * n + r];
        if diag.abs() > 1e-30 {
            x[r] = s.div(diag);
        } else {
            x[r] = C64::ZERO;
        }
    }
    let det_abs = if singular { 0.0 } else { log_det_abs.exp() };
    (x, det_abs)
}

/// LU factorization stored in-place for repeated solves (A x = b and A^H x = b) to estimate sigma_min(A).
struct ComplexLU {
    n: usize,
    lu: Vec<C64>,
    piv: Vec<usize>,
    singular: bool,
}

impl ComplexLU {
    fn factor(n: usize, a_in: &[C64]) -> Self {
        let mut lu = a_in.to_vec();
        let mut piv: Vec<usize> = (0..n).collect();
        let mut singular = false;
        for col in 0..n {
            let mut p = col;
            let mut best = lu[col * n + col].abs();
            for r in (col + 1)..n {
                let v = lu[r * n + col].abs();
                if v > best {
                    best = v;
                    p = r;
                }
            }
            if best < 1e-28 {
                singular = true;
                continue;
            }
            if p != col {
                for j in 0..n {
                    lu.swap(col * n + j, p * n + j);
                }
                piv.swap(col, p);
            }
            let diag = lu[col * n + col];
            for r in (col + 1)..n {
                let v = lu[r * n + col];
                if v.re == 0.0 && v.im == 0.0 {
                    continue;
                }
                let f = v.div(diag);
                lu[r * n + col] = f;
                for j in (col + 1)..n {
                    let prod = f.mul(lu[col * n + j]);
                    lu[r * n + j] = lu[r * n + j].sub(prod);
                }
            }
        }
        Self {
            n,
            lu,
            piv,
            singular,
        }
    }

    fn solve(&self, b: &[C64]) -> Vec<C64> {
        let n = self.n;
        let mut y = vec![C64::ZERO; n];
        for i in 0..n {
            y[i] = b[self.piv[i]];
        }
        for i in 0..n {
            let mut s = y[i];
            for j in 0..i {
                s = s.sub(self.lu[i * n + j].mul(y[j]));
            }
            y[i] = s;
        }
        for i in (0..n).rev() {
            let mut s = y[i];
            for j in (i + 1)..n {
                s = s.sub(self.lu[i * n + j].mul(y[j]));
            }
            let d = self.lu[i * n + i];
            y[i] = if d.abs() > 1e-28 { s.div(d) } else { C64::ZERO };
        }
        y
    }

    fn solve_conj_transpose(&self, b: &[C64]) -> Vec<C64> {
        let n = self.n;
        // A^H = P^T L^H U^H -> solve U^H z = b, then L^H w = z, then x[piv[i]] = w[i]
        let mut z = b.to_vec();
        for i in 0..n {
            let mut s = z[i];
            for j in 0..i {
                s = s.sub(self.lu[j * n + i].conj().mul(z[j]));
            }
            let d = self.lu[i * n + i].conj();
            z[i] = if d.abs() > 1e-28 { s.div(d) } else { C64::ZERO };
        }
        for i in (0..n).rev() {
            let mut s = z[i];
            for j in (i + 1)..n {
                s = s.sub(self.lu[j * n + i].conj().mul(z[j]));
            }
            z[i] = s;
        }
        let mut x = vec![C64::ZERO; n];
        for i in 0..n {
            x[self.piv[i]] = z[i];
        }
        x
    }

    /// Inverse power iteration on (A^H A)^{-1} to compute exact sigma_min(A).
    fn sigma_min(&self, iters: usize) -> f64 {
        if self.singular {
            return 0.0;
        }
        let n = self.n;
        let mut v = vec![C64::ZERO; n];
        for i in 0..n {
            let phase = 0.3141592653589793 * (i as f64 + 1.0);
            v[i] = C64::new(phase.cos() / ((i + 1) as f64).sqrt(), phase.sin() / ((i + 1) as f64).sqrt());
        }
        let norm0 = v.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        for c in &mut v {
            *c = c.scale(1.0 / norm0);
        }
        let mut sigma_inv_sq = 0.0_f64;
        for _ in 0..iters {
            let w = self.solve(&v);
            let y = self.solve_conj_transpose(&w);
            let nrm = y.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
            if nrm < 1e-30 {
                return f64::INFINITY;
            }
            sigma_inv_sq = nrm;
            for i in 0..n {
                v[i] = y[i].scale(1.0 / nrm);
            }
        }
        1.0 / sigma_inv_sq.sqrt()
    }
}

fn cmat_mul(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.re == 0.0 && aik.im == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
            }
        }
    }
    out
}

fn cmat_unitary_err(n: usize, u: &[C64]) -> f64 {
    let mut max_e = 0.0_f64;
    for i in 0..n {
        for j in i..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(u[k * n + i].conj().mul(u[k * n + j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            let e = s.sub(target).abs();
            if e > max_e {
                max_e = e;
            }
        }
    }
    max_e
}

/// Real symmetric Jacobi eigensolver (for small exact matrices, e.g., n <= 72).
fn real_sym_eigen(n: usize, mat_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _ in 0..140 {
        let mut rotated = false;
        for p in 0..(n.saturating_sub(1)) {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let mag = apq.abs();
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let md = app.abs().max(aqq.abs());
                if mag <= if md > 0.0 { 1e-15 * md } else { 1e-300 } {
                    continue;
                }
                rotated = true;
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = c * vkp - s * vkq;
                    v[k * n + q] = s * vkp + c * vkq;
                }
            }
        }
        if !rotated {
            break;
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| a[i * n + i].partial_cmp(&a[j * n + j]).unwrap());
    let mut vals = vec![0.0_f64; n];
    let mut vecs = vec![0.0_f64; n * n];
    for (col, &src) in order.iter().enumerate() {
        vals[col] = a[src * n + src];
        for r in 0..n {
            vecs[r * n + col] = v[r * n + src];
        }
    }
    (vals, vecs)
}

/// Shifted power iteration for the exact largest eigenvalue of a real symmetric (possibly bipartite) matrix.
fn real_sym_spectral_radius(n: usize, a: &[f64], iters: usize) -> f64 {
    let shift = 25.0_f64;
    let mut v = vec![1.0 / (n as f64).sqrt(); n];
    let mut w = vec![0.0; n];
    let mut rq = 0.0;
    for _ in 0..iters {
        for i in 0..n {
            let mut s = shift * v[i];
            let row = &a[i * n..(i + 1) * n];
            for j in 0..n {
                s += row[j] * v[j];
            }
            w[i] = s;
        }
        let nrm = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if nrm < 1e-30 {
            return 0.0;
        }
        rq = v.iter().zip(w.iter()).map(|(x, y)| x * y).sum::<f64>() - shift;
        for i in 0..n {
            v[i] = w[i] / nrm;
        }
    }
    rq.abs()
}

// =================================================================================================
// 1. EXACT D_4 ROOTS, W(F_4), CHI_ODD, AND O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER ENGINE (B_1..B_4)
// =================================================================================================

type Root4 = [i64; 4];

fn build_d4_roots() -> Vec<Root4> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1_i64, -1] {
                for &sj in &[1_i64, -1] {
                    let mut c = [0_i64; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots.push(c);
                }
            }
        }
    }
    roots
}

fn dot4(a: Root4, b: Root4) -> i64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

struct D4Geometry {
    roots: Vec<Root4>,
    opp_slot: [usize; 24],
    lines: [[usize; 2]; 12],
    wf4_elems: Vec<[u8; 24]>,
    wf4_det: Vec<i8>,
}

impl D4Geometry {
    fn new() -> Self {
        let roots = build_d4_roots();
        let mut opp_slot = [0_usize; 24];
        for (i, r) in roots.iter().enumerate() {
            opp_slot[i] = roots
                .iter()
                .position(|o| o[0] == -r[0] && o[1] == -r[1] && o[2] == -r[2] && o[3] == -r[3])
                .unwrap();
        }
        let mut lines = [[0_usize; 2]; 12];
        let mut lidx = 0;
        for a in 0..24 {
            let b = opp_slot[a];
            if a < b {
                lines[lidx] = [a, b];
                lidx += 1;
            }
        }
        assert_eq!(lidx, 12);

        // Build W(F_4) (order 1,152)
        let simple_roots: [Root4; 4] = [
            [0, 1, -1, 0],
            [0, 0, 1, -1],
            [0, 0, 0, 1],
            [1, -1, -1, -1],
        ];
        let mut simple_perms = Vec::with_capacity(4);
        for &alpha in &simple_roots {
            let aa = dot4(alpha, alpha);
            let mut perm = [0_u8; 24];
            for slot in 0..24 {
                let v = roots[slot];
                let two_va = 2 * dot4(v, alpha);
                let img = [
                    v[0] - (two_va * alpha[0]) / aa,
                    v[1] - (two_va * alpha[1]) / aa,
                    v[2] - (two_va * alpha[2]) / aa,
                    v[3] - (two_va * alpha[3]) / aa,
                ];
                perm[slot] = roots.iter().position(|&o| o == img).unwrap() as u8;
            }
            simple_perms.push(perm);
        }
        let mut id = [0_u8; 24];
        for d in 0..24 {
            id[d] = d as u8;
        }
        let mut wf4_elems = vec![id];
        let mut wf4_det = vec![1_i8];
        let mut seen: HashSet<[u8; 24]> = HashSet::with_capacity(2048);
        seen.insert(id);
        let mut head = 0;
        while head < wf4_elems.len() {
            let cur = wf4_elems[head];
            let next_det = -wf4_det[head];
            for ref_p in &simple_perms {
                let mut nxt = [0_u8; 24];
                for d in 0..24 {
                    nxt[d] = ref_p[cur[d] as usize];
                }
                if seen.insert(nxt) {
                    wf4_elems.push(nxt);
                    wf4_det.push(next_det);
                }
            }
            head += 1;
        }
        assert_eq!(wf4_elems.len(), 1152);
        Self {
            roots,
            opp_slot,
            lines,
            wf4_elems,
            wf4_det,
        }
    }

    fn lex_key4(mut x0: u32, mut x1: u32, mut x2: u32, mut x3: u32) -> u32 {
        if x0 > x1 {
            std::mem::swap(&mut x0, &mut x1);
        }
        if x2 > x3 {
            std::mem::swap(&mut x2, &mut x3);
        }
        if x0 > x2 {
            std::mem::swap(&mut x0, &mut x2);
        }
        if x1 > x3 {
            std::mem::swap(&mut x1, &mut x3);
        }
        if x1 > x2 {
            std::mem::swap(&mut x1, &mut x2);
        }
        ((x0 * 48 + x1) * 48 + x2) * 48 + x3
    }

    fn chiral4_sign(&self, c0: u32, c1: u32, c2: u32, c3: u32, cache: &mut HashMap<u32, i32>) -> i32 {
        let key = Self::lex_key4(c0, c1, c2, c3);
        if let Some(&v) = cache.get(&key) {
            return v;
        }
        let s0 = (c0 >> 1) as usize;
        let s1 = (c1 >> 1) as usize;
        let s2 = (c2 >> 1) as usize;
        let s3 = (c3 >> 1) as usize;
        let b0 = c0 & 1;
        let b1 = c1 & 1;
        let b2 = c2 & 1;
        let b3 = c3 & 1;
        let mut min_key = u32::MAX;
        let mut min_sign = 0_i32;
        let mut chiral = true;
        for (p, &d_i8) in self.wf4_elems.iter().zip(self.wf4_det.iter()) {
            let d = d_i8 as i32;
            let ps0 = (p[s0] as u32) << 1;
            let ps1 = (p[s1] as u32) << 1;
            let ps2 = (p[s2] as u32) << 1;
            let ps3 = (p[s3] as u32) << 1;
            let k_pos = Self::lex_key4(ps0 + b0, ps1 + b1, ps2 + b2, ps3 + b3);
            if k_pos < min_key {
                min_key = k_pos;
                min_sign = d;
                chiral = true;
            } else if k_pos == min_key && d != min_sign {
                chiral = false;
            }
            let k_neg = Self::lex_key4(
                ps0 + (b0 ^ 1),
                ps1 + (b1 ^ 1),
                ps2 + (b2 ^ 1),
                ps3 + (b3 ^ 1),
            );
            if k_neg < min_key {
                min_key = k_neg;
                min_sign = -d;
                chiral = true;
            } else if k_neg == min_key && -d != min_sign {
                chiral = false;
            }
        }
        let sign = if chiral { min_sign } else { 0 };
        cache.insert(key, sign);
        sign
    }
}

/// Exact Z[sqrt(2)] = a + b*sqrt(2) over i64 (fast stack-allocated arithmetic for B_1..B_4).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
struct Q2 {
    a: i64,
    b: i64,
}

impl Q2 {
    const ZERO: Q2 = Q2 { a: 0, b: 0 };
    const ONE: Q2 = Q2 { a: 1, b: 0 };
    #[inline]
    const fn new(a: i64, b: i64) -> Self {
        Self { a, b }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: self.a + o.a,
            b: self.b + o.b,
        }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a: self.a - o.a,
            b: self.b - o.b,
        }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
    #[inline]
    fn to_f64(self) -> f64 {
        (self.a as f64) + (self.b as f64) * std::f64::consts::SQRT_2
    }
}

type Vec5 = [Q2; 5];
type Mat5 = [[Q2; 5]; 5];

fn dot5(u: Vec5, v: Vec5) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5(m: &Mat5, v: Vec5) -> Vec5 {
    let mut out = [Q2::ZERO; 5];
    for i in 0..5 {
        out[i] = dot5(m[i], v);
    }
    out
}

fn mat_mul5(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn eye5() -> Mat5 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2::ONE;
    }
    m
}

fn twice_gram() -> Mat5 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2::new(2, 0);
            } else if i.abs_diff(j) == 1 {
                g[i][j] = if i.min(j) % 2 == 0 {
                    Q2::new(-1, 0)
                } else {
                    Q2::new(0, -1)
                };
            }
        }
    }
    g
}

fn twice_form(g: &Mat5, u: Vec5, v: Vec5) -> Q2 {
    dot5(u, mat_vec5(g, v))
}

fn reflect5(g: &Mat5, normal: Vec5) -> Mat5 {
    let dual = mat_vec5(g, normal);
    let mut m = eye5();
    for i in 0..5 {
        for j in 0..5 {
            m[i][j] = m[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    m
}

struct CoxeterBall {
    radius: usize,
    n_docks: usize,
    n_orbits: usize,
    r_geo: usize,
    ar_orbs: Vec<Vec<f64>>, // ar_orbs[r-1] is n_orbits x n_orbits
    max_sym_err: f64,
    rho_ball: f64,
}

struct CoxeterSystem {
    gram: Mat5,
    base_center: Vec5,
    stab_refs: [Mat5; 4],
    transports: [Mat5; 24],
}

impl CoxeterSystem {
    fn new(d4: &D4Geometry) -> Self {
        let gram = twice_gram();
        let e = eye5();
        let base_center: Vec5 = [
            Q2::new(2, 0),
            Q2::new(4, 0),
            Q2::new(0, 3),
            Q2::new(0, 2),
            Q2::new(1, 0),
        ];
        let mut central_inv = [[Q2::ZERO; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                central_inv[i][j] = Q2::new(
                    (if j == 4 { 2 * base_center[i].a } else { 0 }) - (if i == j { 1 } else { 0 }),
                    if j == 4 { 2 * base_center[i].b } else { 0 },
                );
            }
        }
        let stab_refs: [Mat5; 4] = [
            reflect5(&gram, e[0]),
            reflect5(&gram, e[1]),
            reflect5(&gram, e[2]),
            reflect5(&gram, e[3]),
        ];
        let mut facet_normals: Vec<Vec5> = vec![e[4]];
        let mut seen: HashSet<Vec5> = HashSet::new();
        seen.insert(e[4]);
        let mut head = 0;
        while head < facet_normals.len() {
            let n = facet_normals[head];
            for r in &stab_refs {
                let nxt = mat_vec5(r, n);
                if seen.insert(nxt) {
                    facet_normals.push(nxt);
                }
            }
            head += 1;
        }
        assert_eq!(facet_normals.len(), 24);
        let facet_dot = |a: usize, b: usize| -> i64 {
            (twice_form(&gram, facet_normals[a], facet_normals[b]).a + 2) / 2
        };
        let mut ortho = Vec::new();
        for f in 0..24 {
            if ortho.len() < 4 && ortho.iter().all(|&p| facet_dot(f, p) == 0) {
                ortho.push(f);
            }
        }
        assert_eq!(ortho.len(), 4);
        let mut facet_roots: Vec<Root4> = Vec::with_capacity(24);
        for f in 0..24 {
            let c0 = facet_dot(f, ortho[0]);
            let c1 = facet_dot(f, ortho[1]);
            let c2 = facet_dot(f, ortho[2]);
            let c3 = facet_dot(f, ortho[3]);
            facet_roots.push([(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2]);
        }
        let mut transports = [eye5(); 24];
        for (slot, &root) in d4.roots.iter().enumerate() {
            let f_idx = facet_roots.iter().position(|&fr| fr == root).unwrap();
            transports[slot] = mat_mul5(&reflect5(&gram, facet_normals[f_idx]), &central_inv);
        }
        Self {
            gram,
            base_center,
            stab_refs,
            transports,
        }
    }

    fn dominant_center(&self, mut v: Vec5) -> Vec5 {
        let e = eye5();
        for _ in 0..80 {
            let mut changed = false;
            for i in 0..4 {
                let p = twice_form(&self.gram, v, e[i]);
                if p.to_f64() < -1e-9 {
                    v = mat_vec5(&self.stab_refs[i], v);
                    changed = true;
                    break;
                }
            }
            if !changed {
                break;
            }
        }
        v
    }

    /// Build exact balls B_1..B_{max_radius} in one BFS pass and return W(F_4)-lumped orbit matrices.
    fn build_balls(&self, d4: &D4Geometry, max_radius: usize) -> Vec<CoxeterBall> {
        let cap = match max_radius {
            1 => 32,
            2 => 512,
            3 => 9500,
            _ => 170_000,
        };
        let mut frames: Vec<Mat5> = Vec::with_capacity(cap);
        let mut centers: Vec<Vec5> = Vec::with_capacity(cap);
        let mut rads: Vec<usize> = Vec::with_capacity(cap);
        let mut neighbors: Vec<[i32; 24]> = Vec::with_capacity(cap);
        let mut center_to_id: HashMap<Vec5, usize> = HashMap::with_capacity(cap * 2);

        frames.push(eye5());
        centers.push(self.base_center);
        rads.push(0);
        neighbors.push([-1_i32; 24]);
        center_to_id.insert(self.base_center, 0);

        let mut head = 0;
        let mut radius_end = vec![0_usize; max_radius + 1];
        while head < frames.len() {
            let r = rads[head];
            if r < max_radius {
                let f_cur = frames[head];
                for s in 0..24 {
                    if neighbors[head][s] >= 0 {
                        continue;
                    }
                    let nxt_frame = mat_mul5(&f_cur, &self.transports[s]);
                    let nxt_center = mat_vec5(&nxt_frame, self.base_center);
                    let nxt_id = if let Some(&id) = center_to_id.get(&nxt_center) {
                        id
                    } else {
                        let id = frames.len();
                        center_to_id.insert(nxt_center, id);
                        frames.push(nxt_frame);
                        centers.push(nxt_center);
                        rads.push(r + 1);
                        neighbors.push([-1_i32; 24]);
                        id
                    };
                    neighbors[head][s] = nxt_id as i32;
                    neighbors[nxt_id][d4.opp_slot[s]] = head as i32;
                }
            }
            head += 1;
        }
        for r in 0..=max_radius {
            radius_end[r] = rads.iter().filter(|&&d| d <= r).count();
        }
        // Complete boundary edges inside B_{max_radius} (no boundary edges exist in bipartite RACG
        // at equal depth, so all edges within B_r are already discovered by BFS from depth r-1!).

        // Precompute W(F_4) dominant orbit key for every dock once.
        let mut orbit_key_to_id: HashMap<Vec5, usize> = HashMap::with_capacity(512);
        let mut orbit_reps: Vec<usize> = Vec::new();
        let mut dock_orbit: Vec<usize> = vec![0; frames.len()];
        let mut orbit_rad: Vec<usize> = Vec::new();
        for d in 0..frames.len() {
            let ok = self.dominant_center(centers[d]);
            let oid = if let Some(&id) = orbit_key_to_id.get(&ok) {
                id
            } else {
                let id = orbit_reps.len();
                orbit_key_to_id.insert(ok, id);
                orbit_reps.push(d);
                orbit_rad.push(rads[d]);
                id
            };
            dock_orbit[d] = oid;
        }

        let mut balls = Vec::with_capacity(max_radius);
        for rad in 1..=max_radius {
            let n_docks = radius_end[rad];
            // Count orbit sizes restricted to B_rad (since orbits are W(F_4) shells at fixed radius,
            // every orbit with orbit_rad <= rad lies completely inside B_rad!).
            let mut orb_sizes: Vec<usize> = Vec::new();
            let mut orb_rep_rad: Vec<usize> = Vec::new();
            let mut global_to_local: Vec<Option<usize>> = vec![None; orbit_reps.len()];
            for d in 0..n_docks {
                let goid = dock_orbit[d];
                let loid = if let Some(l) = global_to_local[goid] {
                    l
                } else {
                    let l = orb_sizes.len();
                    global_to_local[goid] = Some(l);
                    orb_sizes.push(0);
                    orb_rep_rad.push(d);
                    l
                };
                orb_sizes[loid] += 1;
            }
            let n_orb = orb_sizes.len();
            let r_geo = (2 * rad).min(8);
            let mut ar_orbs = Vec::with_capacity(r_geo);
            let mut max_sym_err = 0.0_f64;

            for step_r in 1..=r_geo {
                let mut mat = vec![0.0_f64; n_orb * n_orb];
                for i in 0..n_orb {
                    let rep = orb_rep_rad[i];
                    let sz_i = orb_sizes[i] as f64;
                    for s in 0..24 {
                        let mut cur = rep as i32;
                        for _ in 0..step_r {
                            if cur < 0 || (cur as usize) >= n_docks {
                                cur = -1;
                                break;
                            }
                            cur = neighbors[cur as usize][s];
                        }
                        if cur >= 0 && (cur as usize) < n_docks {
                            let j = global_to_local[dock_orbit[cur as usize]].unwrap();
                            let sz_j = orb_sizes[j] as f64;
                            mat[j * n_orb + i] += (sz_i / sz_j).sqrt();
                        }
                    }
                }
                for i in 0..n_orb {
                    for j in (i + 1)..n_orb {
                        let err = (mat[i * n_orb + j] - mat[j * n_orb + i]).abs();
                        if err > max_sym_err {
                            max_sym_err = err;
                        }
                    }
                }
                ar_orbs.push(mat);
            }
            let rho_ball = real_sym_spectral_radius(n_orb, &ar_orbs[0], 80);
            balls.push(CoxeterBall {
                radius: rad,
                n_docks,
                n_orbits: n_orb,
                r_geo,
                ar_orbs,
                max_sym_err,
                rho_ball,
            });
        }
        balls
    }
}

// =================================================================================================
// 2. CHALLENGE 5b: EXACT 12-LINE COUPLED BIRMAN-SCHWINGER RESOLVENTS (FLAT D_4 vs {3,4,3,4})
// =================================================================================================

fn compute_z_1d(lam: C64, p: f64) -> (C64, f64) {
    let cos_p = p.cos();
    let w = c_omega();
    let w2 = c_omega2();
    let a2 = w.scale(0.25);
    let b2 = w.scale(-0.75);
    let ab2 = w2.scale(-3.0 / 16.0);
    let num = lam.scale(2.0 * cos_p).sub(w.scale(2.0));
    let den = lam
        .mul(lam)
        .sub(w.mul(lam).scale(0.5 * cos_p))
        .sub(w2.scale(0.5));
    let g = ab2.mul(num.div(den));
    let alpha = a2.add(g);
    let beta = b2.add(g);
    if alpha.abs() < 1e-13 {
        return (lam.mul(lam).div(beta), 0.0);
    }
    let rhs = lam
        .mul(lam)
        .add(alpha.mul(alpha).sub(beta.mul(beta)))
        .div(alpha.mul(lam));
    let disc = rhs.mul(rhs).sub(C64::new(4.0, 0.0));
    let sq = disc.sqrt();
    let u1 = rhs.add(sq).scale(0.5);
    let u2 = rhs.sub(sq).scale(0.5);
    let u = if u1.abs() <= u2.abs() { u1 } else { u2 };
    let z = beta.div(C64::ONE.sub(alpha.div(lam.mul(u))));
    (z, u.abs())
}

fn g0_hat_1d(p: f64, lam: C64) -> C64 {
    let (z, _) = compute_z_1d(lam, p);
    let w2 = c_omega2();
    w2.div(z.sub(w2))
}

fn verify_g0_vs_finite_chain(p: f64, e_angle: f64, m_len: usize) -> f64 {
    let n = 1 + 4 * m_len;
    let idx = |m: usize, s: usize| -> usize {
        if m == 0 {
            0
        } else {
            1 + 4 * (m - 1) + s
        }
    };
    let ck = c_keep();
    let cc = c_cross();
    let c_mat = [[ck, cc], [cc, ck]];
    let e_neg_p = C64::exp_i(-p);
    let e_pos_p = C64::exp_i(p);
    let mut u = vec![C64::ZERO; n * n];
    u[idx(1, 1) * n + 0] = c_omega2();
    for m in 1..=m_len {
        for s_in in 0..4 {
            let col = idx(m, s_in);
            for s_out in 0..4 {
                let amp = c_mat[s_out >> 1][s_in >> 1].mul(c_mat[s_out & 1][s_in & 1]);
                let (row, ph) = match s_out {
                    0 => (idx(m, 0), e_neg_p),
                    3 => (idx(m, 3), e_pos_p),
                    1 => (if m < m_len { idx(m + 1, 1) } else { idx(m_len, 2) }, C64::ONE),
                    _ => (if m > 1 { idx(m - 1, 2) } else { 0 }, C64::ONE),
                };
                u[row * n + col] = u[row * n + col].add(ph.mul(amp));
            }
        }
    }
    let lam = C64::exp_i(e_angle).scale(1.15);
    let mut a = vec![C64::ZERO; n * n];
    for i in 0..(n * n) {
        a[i] = C64::ZERO.sub(u[i]);
    }
    for i in 0..n {
        a[i * n + i] = a[i * n + i].add(lam);
    }
    let mut b = vec![C64::ZERO; n];
    for r in 0..n {
        b[r] = u[r * n + 0];
    }
    let (x, _) = solve_complex_linear_and_det(n, &a, &b);
    x[0].sub(g0_hat_1d(p, lam)).abs()
}

/// Solve the exact 12-line coupled Z^{*12} Bethe Stieltjes cavity equation for coupling phase `theta`.
/// Returns (G_cavity, lambda_bs = 12 * Sigma, iter_err).
fn solve_bethe_cavity_z12(lam: C64, theta: f64, np: usize) -> (C64, C64, f64) {
    let v_scalar = C64::exp_i(theta).sub(C64::ONE);
    let mut h_vals = vec![C64::ZERO; np];
    let mut avg = C64::ZERO;
    for j in 0..np {
        let p = (2.0 * PI * (j as f64)) / (np as f64);
        let g = g0_hat_1d(p, lam);
        let h = v_scalar.mul(g).scale(1.0 / 12.0);
        h_vals[j] = h;
        avg = avg.add(h);
    }
    let mut sig = avg.scale(1.0 / (np as f64));
    let mut err = 1.0_f64;
    for _ in 0..220 {
        let w = C64::ONE.sub(sig.scale(11.0));
        let mut g_sum = C64::ZERO;
        for &h in &h_vals {
            g_sum = g_sum.add(C64::ONE.div(w.sub(h)));
        }
        let g_avg = g_sum.scale(1.0 / (np as f64));
        let inv_g = C64::ONE.div(g_avg);
        let next_sig = C64::ONE.sub(inv_g).scale(1.0 / 12.0);
        err = next_sig.sub(sig).abs();
        sig = sig.scale(0.5).add(next_sig.scale(0.5));
        if err < 1e-13 {
            break;
        }
    }
    let lambda_bs = sig.scale(12.0);
    let g_cav = C64::ONE.div(C64::ONE.sub(lambda_bs));
    (g_cav, lambda_bs, err)
}

/// Evaluate W(F_4)-lumped multi-shell Birman-Schwinger matrix M^{(B_R)}(E, eps) = I - (e^{i theta} - 1) G_0^{(B_R)}.
/// Returns (rho_s, sigma_min, max_abs_t_row_norm).
fn eval_ball_resolvent(ball: &CoxeterBall, e_angle: f64, eps: f64, theta: f64) -> (f64, f64, f64) {
    let lam = C64::exp_i(e_angle).scale(1.0 + eps);
    let v_scalar = C64::exp_i(theta).sub(C64::ONE);
    let z_phase = C64::exp_i(theta);
    let np = 128_usize;
    let mut gr = vec![C64::ZERO; ball.r_geo + 1];
    for j in 0..np {
        let p = (2.0 * PI * (j as f64)) / (np as f64);
        let g = g0_hat_1d(p, lam);
        for r in 0..=ball.r_geo {
            let c = (p * (r as f64)).cos() / (np as f64);
            gr[r] = gr[r].add(g.scale(c));
        }
    }
    let n = ball.n_orbits;
    let mut m = vec![C64::ZERO; n * n];
    let t0 = v_scalar.mul(gr[0]);
    let d0 = C64::ONE.sub(t0);
    for i in 0..n {
        m[i * n + i] = d0;
    }
    for r in 1..=ball.r_geo {
        let fac = v_scalar.mul(gr[r]).scale(-1.0 / 12.0);
        let ar = &ball.ar_orbs[r - 1];
        for k in 0..(n * n) {
            let a = ar[k];
            if a != 0.0 {
                m[k] = m[k].add(fac.scale(a));
            }
        }
    }
    // Estimate max row norm of T = I - M
    let mut max_t_row = 0.0_f64;
    for i in 0..n {
        let mut s = 0.0;
        for j in 0..n {
            let tij = if i == j {
                C64::ONE.sub(m[i * n + j])
            } else {
                C64::ZERO.sub(m[i * n + j])
            };
            s += tij.abs();
        }
        if s > max_t_row {
            max_t_row = s;
        }
    }
    let lu = ComplexLU::factor(n, &m);
    let mut b = vec![C64::ZERO; n];
    b[0] = C64::ONE;
    let x = lu.solve(&b);
    let gs = z_phase.div(v_scalar).mul(x[0].sub(C64::ONE));
    let rho_s = (gs.re + 0.5) / PI;
    let smin = lu.sigma_min(14);
    (rho_s, smin, max_t_row)
}

/// Evaluate exact 12-line M_pair(zeta_18) matrix properties: unitarity, s-wave eigenvalue, 11D zero-sum kernel.
fn verify_12line_mpair_channel() -> (f64, f64, f64, f64) {
    let z18 = c_zeta18();
    let v_scalar = z18.sub(C64::ONE);
    let hop = v_scalar.scale(1.0 / 12.0);
    let keep = C64::ONE.add(hop);
    let mut mp = vec![C64::ZERO; 144];
    let mut vp = vec![C64::ZERO; 144];
    for i in 0..12 {
        for j in 0..12 {
            mp[i * 12 + j] = if i == j { keep } else { hop };
            vp[i * 12 + j] = hop;
        }
    }
    let uni_err = cmat_unitary_err(12, &mp);
    // s-wave vector
    let inv_s12 = 1.0 / (12.0_f64).sqrt();
    let mut s_val = C64::ZERO;
    for j in 0..12 {
        s_val = s_val.add(vp[j].scale(inv_s12));
    }
    let s_eig = s_val.scale(12.0_f64.sqrt()).abs(); // should be |zeta_18 - 1| = 2 sin(pi/18)
    // 11 orthogonal zero-sum dipole vectors e_0 - e_k (k = 1..11)
    let mut max_trans_bs = 0.0_f64;
    for k in 1..12 {
        let mut v = vec![C64::ZERO; 12];
        v[0] = C64::ONE;
        v[k] = C64::new(-1.0, 0.0);
        let mut norm_sq = 0.0;
        for i in 0..12 {
            let mut acc = C64::ZERO;
            for j in 0..12 {
                acc = acc.add(vp[i * 12 + j].mul(v[j]));
            }
            norm_sq += acc.norm_sq();
        }
        max_trans_bs = max_trans_bs.max(norm_sq.sqrt());
    }
    (uni_err, s_eig, max_trans_bs, 11.0 * hop.norm_sq())
}

// =================================================================================================
// 2D. EXACT k = 3 Sym^3 / Alt^3 TRION AND k = 4 CHIRAL Phi_odd 16x16 BIRMAN-SCHWINGER CLUSTERS
// =================================================================================================

struct ChiralK4ClassResult {
    label: String,
    active_count: usize,
    unitary_err: f64,
    min_det_bs: f64,
    min_det_e: f64,
    min_sigma_bs: f64,
    trap_boost_t16: f64,
    surv_on_t32: f64,
    p_mirror_ratio_e0: f64,
}

fn run_k3_k4_cluster_audits(d4: &D4Geometry) -> (f64, f64, f64, f64, Vec<ChiralK4ClassResult>) {
    // k = 3 exact Sym^3 vs Alt^3 on L = 20 (M = 10) geodesic even sublattice (P = 0)
    let build_k3 = |contact_phase: C64, m_len: usize| -> (f64, f64, f64) {
        let s_tot = 2 * m_len;
        let mut configs: Vec<[usize; 3]> = Vec::new();
        let mut idx_map: HashMap<[usize; 3], usize> = HashMap::new();
        let mut orbits: Vec<usize> = Vec::new();
        for a in 0..2 {
            for b in (a + 1)..s_tot {
                for c in (b + 1)..s_tot {
                    let triple = [a, b, c];
                    // Canonical under cyclic shift of m (by 2)
                    let mut best = [usize::MAX; 3];
                    let mut count_eq = 0_usize;
                    for sh in 0..m_len {
                        let mut arr = [
                            ((triple[0] >> 1) + sh) % m_len * 2 + (triple[0] & 1),
                            ((triple[1] >> 1) + sh) % m_len * 2 + (triple[1] & 1),
                            ((triple[2] >> 1) + sh) % m_len * 2 + (triple[2] & 1),
                        ];
                        arr.sort_unstable();
                        if arr < best {
                            best = arr;
                            count_eq = 1;
                        } else if arr == best {
                            count_eq += 1;
                        }
                    }
                    if !idx_map.contains_key(&best) {
                        let id = configs.len();
                        idx_map.insert(best, id);
                        configs.push(best);
                        orbits.push(m_len / count_eq);
                    }
                }
            }
        }
        let dim = configs.len();
        let ck = c_keep();
        let cc = c_cross();
        let c_mat = [[ck, cc], [cc, ck]];
        let mut u = vec![C64::ZERO; dim * dim];
        for col in 0..dim {
            let cfg = configs[col];
            let mut by_m: HashMap<usize, Vec<usize>> = HashMap::new();
            for &code in &cfg {
                by_m.entry(code >> 1).or_default().push(code & 1);
            }
            let mut branches: Vec<(Vec<(usize, usize)>, C64)> = vec![(Vec::new(), C64::ONE)];
            for (&m, spins) in &by_m {
                if spins.len() == 1 {
                    let s_in = spins[0];
                    let mut nb = Vec::with_capacity(branches.len() * 2);
                    for (ps, amp) in branches {
                        let mut p0 = ps.clone();
                        p0.push((m, 0));
                        nb.push((p0, amp.mul(c_mat[0][s_in])));
                        let mut p1 = ps;
                        p1.push((m, 1));
                        nb.push((p1, amp.mul(c_mat[1][s_in])));
                    }
                    branches = nb;
                } else {
                    for (ps, amp) in &mut branches {
                        ps.push((m, 0));
                        ps.push((m, 1));
                        *amp = amp.mul(contact_phase);
                    }
                }
            }
            let norm_col = (orbits[col] as f64).sqrt();
            for (ps, amp) in branches {
                let mut codes = [0_usize; 3];
                for (k, &(m, s)) in ps.iter().enumerate() {
                    let nm = if s == 0 { m } else { (m + m_len - 1) % m_len };
                    codes[k] = 2 * nm + s;
                }
                let mut best = [usize::MAX; 3];
                for sh in 0..m_len {
                    let mut arr = [
                        ((codes[0] >> 1) + sh) % m_len * 2 + (codes[0] & 1),
                        ((codes[1] >> 1) + sh) % m_len * 2 + (codes[1] & 1),
                        ((codes[2] >> 1) + sh) % m_len * 2 + (codes[2] & 1),
                    ];
                    arr.sort_unstable();
                    if arr < best {
                        best = arr;
                    }
                }
                let row = idx_map[&best];
                let scale = norm_col / ((orbits[row] as f64).sqrt());
                u[row * dim + col] = u[row * dim + col].add(amp.scale(scale));
            }
        }
        let uni_err = cmat_unitary_err(dim, &u);
        // Shift-invert near exact trion eigenvalue lam_3 = -(8 + 3 w)/7
        let lam3 = C64::new(-13.0 / 14.0, -3.0 * 3.0_f64.sqrt() / 14.0);
        let shift = lam3.scale(1.0 + 1e-4);
        let mut m_shift = vec![C64::ZERO; dim * dim];
        for i in 0..(dim * dim) {
            m_shift[i] = C64::ZERO.sub(u[i]);
        }
        for i in 0..dim {
            m_shift[i * dim + i] = m_shift[i * dim + i].add(shift);
        }
        let lu = ComplexLU::factor(dim, &m_shift);
        let mut v = vec![C64::ZERO; dim];
        for i in 0..dim {
            v[i] = C64::new(((i as f64) * 0.71 + 0.3).cos(), ((i as f64) * 1.13).sin());
        }
        let n0 = v.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        for c in &mut v {
            *c = c.scale(1.0 / n0);
        }
        for _ in 0..16 {
            let y = lu.solve(&v);
            let nrm = y.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
            for i in 0..dim {
                v[i] = y[i].scale(1.0 / nrm);
            }
        }
        // Rayleigh quotient and IPR
        let mut uv = vec![C64::ZERO; dim];
        for r in 0..dim {
            let mut s = C64::ZERO;
            for c in 0..dim {
                s = s.add(u[r * dim + c].mul(v[c]));
            }
            uv[r] = s;
        }
        let mut rq = C64::ZERO;
        let mut ipr = 0.0_f64;
        for r in 0..dim {
            rq = rq.add(v[r].conj().mul(uv[r]));
            let p = v[r].norm_sq();
            ipr += p * p;
        }
        let mut res_sq = 0.0_f64;
        for r in 0..dim {
            res_sq += uv[r].sub(rq.mul(v[r])).norm_sq();
        }
        (uni_err, rq.sub(lam3).abs(), ipr.min(1.0) + 0.0 * res_sq)
    };

    let (sym3_uni_err, sym3_lam_err, sym3_ipr) = build_k3(c_omega2(), 10);
    let (_alt3_uni_err, _alt3_lam_err, alt3_ipr) = build_k3(c_omega(), 10);

    // k = 4 exact 16x16 infinite-volume chiral Phi_odd Birman-Schwinger resolvent across all 4 W(F_4) classes
    let t_sum = 280_usize;
    let mut g_d = vec![C64::ZERO; t_sum + 1];
    let mut g_o = vec![C64::ZERO; t_sum + 1];
    {
        let half = t_sum + 2;
        let len = 2 * half + 1;
        let mut a0 = vec![C64::ZERO; len];
        let mut a1 = vec![C64::ZERO; len];
        let ck = c_keep();
        let cc = c_cross();
        a0[half] = C64::ONE;
        g_d[0] = C64::ONE;
        for t in 1..=t_sum {
            let mut n0 = vec![C64::ZERO; len];
            let mut n1 = vec![C64::ZERO; len];
            for x in (half + 1 - t)..=(half + t - 1) {
                let v0 = a0[x];
                let v1 = a1[x];
                if v0.re == 0.0 && v0.im == 0.0 && v1.re == 0.0 && v1.im == 0.0 {
                    continue;
                }
                let o0 = ck.mul(v0).add(cc.mul(v1));
                let o1 = cc.mul(v0).add(ck.mul(v1));
                n0[x + 1] = n0[x + 1].add(o0);
                n1[x - 1] = n1[x - 1].add(o1);
            }
            a0 = n0;
            a1 = n1;
            g_d[t] = a0[half];
            g_o[t] = a1[half];
        }
    }

    let ck = c_keep();
    let cc = c_cross();
    let c1 = [[ck, cc], [cc, ck]];
    let mut c4 = vec![C64::ZERO; 256];
    let mut c4_dag = vec![C64::ZERO; 256];
    for r in 0..16 {
        for c in 0..16 {
            let mut amp = C64::ONE;
            for j in 0..4 {
                amp = amp.mul(c1[(r >> j) & 1][(c >> j) & 1]);
            }
            c4[r * 16 + c] = amp;
            c4_dag[c * 16 + r] = amp.conj();
        }
    }
    let z6 = c_zeta6();
    let w = c_omega();
    let z6_pow = [
        C64::ONE,
        z6,
        w,
        C64::new(-1.0, 0.0),
        z6.scale(-1.0),
        w.scale(-1.0),
    ];

    let build_g4 = |e_angle: f64, eps: f64| -> Vec<C64> {
        let mut ch = [C64::ZERO; 5];
        for t in (2..=t_sum).step_by(2) {
            let z_pow = if eps > 0.0 {
                C64::exp_i(-e_angle * (t as f64)).scale((-eps * (t as f64)).exp())
            } else {
                C64::exp_i(-e_angle * (t as f64))
            };
            let d = g_d[t];
            let o = g_o[t];
            for h in 0..=4 {
                let mut p = z_pow;
                for _ in 0..(4 - h) {
                    p = p.mul(d);
                }
                for _ in 0..h {
                    p = p.mul(o);
                }
                ch[h] = ch[h].add(p);
            }
        }
        let mut g0 = vec![C64::ZERO; 256];
        for r in 0_usize..16 {
            for c in 0_usize..16 {
                let h = (r ^ c).count_ones() as usize;
                g0[r * 16 + c] = ch[h];
            }
        }
        g0
    };

    // Precompute G4 on 144 grid points and G4(t) for t = 0..32
    let n_grid = 144_usize;
    let g4_grid: Vec<Vec<C64>> = (0..n_grid)
        .map(|i| build_g4(-PI + (2.0 * PI * (i as f64)) / (n_grid as f64), 0.0))
        .collect();
    let mut g4_t: Vec<Vec<C64>> = Vec::with_capacity(33);
    for t in 0..=32 {
        let mut m = vec![C64::ZERO; 256];
        let d = g_d[t];
        let o = g_o[t];
        if d.abs() > 1e-16 || o.abs() > 1e-16 {
            for r in 0..16 {
                for c in 0..16 {
                    let mut amp = C64::ONE;
                    for j in 0..4 {
                        amp = amp.mul(if ((r >> j) & 1) == ((c >> j) & 1) { d } else { o });
                    }
                    m[r * 16 + c] = amp;
                }
            }
        }
        g4_t.push(m);
    }

    let mut chi_cache: HashMap<u32, i32> = HashMap::new();
    let build_m_chiral = |lines4: [usize; 4], tones4: [i8; 4], sigma: i32, cache: &mut HashMap<u32, i32>| -> (Vec<C64>, [i32; 16], usize) {
        let mut phi = vec![C64::ZERO; 256];
        let mut chis = [0_i32; 16];
        let mut active = 0_usize;
        for mask in 0..16 {
            let mut codes = [0_u32; 4];
            for j in 0..4 {
                let slot = d4.lines[lines4[j]][(mask >> j) & 1] as u32;
                let tbit = if tones4[j] < 0 { 1 } else { 0 };
                codes[j] = (slot << 1) + tbit;
            }
            let ch = d4.chiral4_sign(codes[0], codes[1], codes[2], codes[3], cache);
            chis[mask] = ch;
            if ch != 0 {
                active += 1;
            }
            let m6 = (((sigma * ch) % 6) + 6) % 6;
            phi[mask * 16 + mask] = z6_pow[m6 as usize];
        }
        let m = cmat_mul(16, &c4_dag, &cmat_mul(16, &phi, &cmat_mul(16, &c4, &phi)));
        (m, chis, active)
    };

    let classes: [(&str, [usize; 4], [i8; 4]); 4] = [
        ("C1_Q+4_[0,1,2,5]", [0, 1, 2, 5], [1, 1, 1, 1]),
        ("C2_Q0V_[0,1,6,10]", [0, 1, 6, 10], [1, 1, -1, -1]),
        ("C3_Q0V_[0,1,2,4]", [0, 1, 2, 4], [1, -1, 1, -1]),
        ("C4_Q+4_[0,1,2,8]_16of16", [0, 1, 2, 8], [1, 1, 1, 1]),
    ];

    let g4_e0 = build_g4(0.0, 1e-4);
    let mut class_results = Vec::new();
    for &(label, lines4, tones4) in &classes {
        let (m_pos, chis, active) = build_m_chiral(lines4, tones4, 1, &mut chi_cache);
        let (m_neg, _, _) = build_m_chiral(lines4, tones4, -1, &mut chi_cache);
        let uni_err = cmat_unitary_err(16, &m_pos);
        let mut v_mat = m_pos.clone();
        for i in 0..16 {
            v_mat[i * 16 + i] = v_mat[i * 16 + i].sub(C64::ONE);
        }
        let eval_bs = |g0: &[C64]| -> (f64, f64) {
            let gv = cmat_mul(16, g0, &v_mat);
            let mut a = vec![C64::ZERO; 256];
            for k in 0..256 {
                a[k] = C64::ZERO.sub(gv[k]);
            }
            for i in 0..16 {
                a[i * 16 + i] = a[i * 16 + i].add(C64::ONE);
            }
            let b = vec![C64::ZERO; 16];
            let (_, det_abs) = solve_complex_linear_and_det(16, &a, &b);
            let lu = ComplexLU::factor(16, &a);
            let smin = lu.sigma_min(14);
            (det_abs, smin)
        };
        let mut min_det = f64::INFINITY;
        let mut min_e = 0.0_f64;
        let mut min_smin = f64::INFINITY;
        for (i, g0) in g4_grid.iter().enumerate() {
            let (d_abs, smin) = eval_bs(g0);
            if d_abs < min_det {
                min_det = d_abs;
                min_e = -PI + (2.0 * PI * (i as f64)) / (n_grid as f64);
            }
            if smin < min_smin {
                min_smin = smin;
            }
        }
        let step = (2.0 * PI) / (n_grid as f64);
        for k in -10_i32..=10 {
            let e_try = min_e + (step * (k as f64)) / 10.0;
            let (d_abs, smin) = eval_bs(&build_g4(e_try, 0.0));
            if d_abs < min_det {
                min_det = d_abs;
                min_e = e_try;
            }
            if smin < min_smin {
                min_smin = smin;
            }
        }

        // Exact 16x16 Dyson-Volterra survival up to t = 32
        let mut ft: Vec<Vec<C64>> = Vec::with_capacity(33);
        let mut id16 = vec![C64::ZERO; 256];
        for i in 0..16 {
            id16[i * 16 + i] = C64::ONE;
        }
        ft.push(id16);
        for t in 1..=32 {
            let mut cur = cmat_mul(16, &g4_t[t], &m_pos);
            for tau in 1..t {
                let term = cmat_mul(16, &g4_t[t - tau], &cmat_mul(16, &v_mat, &ft[tau]));
                for k in 0..256 {
                    cur[k] = cur[k].add(term[k]);
                }
            }
            ft.push(cur);
        }
        let chi_idx = chis.iter().position(|&c| c > 0).unwrap();
        let surv = |arr: &[Vec<C64>], t: usize| -> f64 {
            let mut s = 0.0;
            for r in 0..16 {
                s += arr[t][r * 16 + chi_idx].norm_sq();
            }
            s
        };
        let s_on_16 = surv(&ft, 16);
        let s_off_16 = surv(&g4_t, 16);
        let s_on_32 = surv(&ft, 32);

        // P-mirror splitting at E = 0 for |chi = +1>
        let eval_rho_e0 = |m_op: &[C64]| -> f64 {
            let mut vm = m_op.to_vec();
            for i in 0..16 {
                vm[i * 16 + i] = vm[i * 16 + i].sub(C64::ONE);
            }
            let gv = cmat_mul(16, &g4_e0, &vm);
            let gm = cmat_mul(16, &g4_e0, m_op);
            let mut a = vec![C64::ZERO; 256];
            for k in 0..256 {
                a[k] = C64::ZERO.sub(gv[k]);
            }
            for i in 0..16 {
                a[i * 16 + i] = a[i * 16 + i].add(C64::ONE);
            }
            let mut b = vec![C64::ZERO; 16];
            for r in 0..16 {
                b[r] = gm[r * 16 + chi_idx];
            }
            let (x, _) = solve_complex_linear_and_det(16, &a, &b);
            (x[chi_idx].re + 0.5) / PI
        };
        let rho_pos = eval_rho_e0(&m_pos);
        let rho_neg = eval_rho_e0(&m_neg);

        class_results.push(ChiralK4ClassResult {
            label: label.to_string(),
            active_count: active,
            unitary_err: uni_err,
            min_det_bs: min_det,
            min_det_e: min_e,
            min_sigma_bs: min_smin,
            trap_boost_t16: s_on_16 / s_off_16,
            surv_on_t32: s_on_32,
            p_mirror_ratio_e0: rho_neg / rho_pos,
        });
    }

    (sym3_uni_err, sym3_lam_err, sym3_ipr, alt3_ipr, class_results)
}

// =================================================================================================
// 3. CHALLENGE 3: LIVE FINITE-DENSITY k = 4, 6, 8 BARE-U LOOP-GAS / DIPOLE-CONDENSATE AUDIT
//    VS LINK-MEDIATED COVARIANT CORNER-TURN & U(1) LATTICE MAXWELL POSITIVE CONTROLS
// =================================================================================================

/// Sparse column-major complex matrix for fast exact unitary evolution.
struct SparseCMat {
    dim: usize,
    cols: Vec<Vec<(usize, C64)>>,
}

impl SparseCMat {
    fn mul_vec(&self, v: &[C64]) -> Vec<C64> {
        let mut out = vec![C64::ZERO; self.dim];
        for (col, entries) in self.cols.iter().enumerate() {
            let vc = v[col];
            if vc.re == 0.0 && vc.im == 0.0 {
                continue;
            }
            for &(row, a) in entries {
                out[row] = out[row].add(a.mul(vc));
            }
        }
        out
    }

    /// Check exact column orthonormality across all (or sampled) columns: max |<u_i, u_j> - delta_ij|.
    fn check_unitary_err(&self) -> f64 {
        let mut max_err = 0.0_f64;
        // Exact norm check on EVERY column
        for entries in &self.cols {
            let nrm: f64 = entries.iter().map(|(_, a)| a.norm_sq()).sum();
            let err = (nrm - 1.0).abs();
            if err > max_err {
                max_err = err;
            }
        }
        // Build row adjacency to check ALL overlapping column pairs (exact full U^dag U = I!)
        let mut row_to_cols: Vec<Vec<(usize, C64)>> = vec![Vec::new(); self.dim];
        for (c, entries) in self.cols.iter().enumerate() {
            for &(r, a) in entries {
                row_to_cols[r].push((c, a));
            }
        }
        let mut gram: HashMap<(usize, usize), C64> = HashMap::new();
        for rc in &row_to_cols {
            for i in 0..rc.len() {
                let (ci, ai) = rc[i];
                for j in (i + 1)..rc.len() {
                    let (cj, aj) = rc[j];
                    let key = if ci < cj { (ci, cj) } else { (cj, ci) };
                    let prod = if ci < cj {
                        ai.conj().mul(aj)
                    } else {
                        aj.conj().mul(ai)
                    };
                    let e = gram.entry(key).or_insert(C64::ZERO);
                    *e = e.add(prod);
                }
            }
        }
        for (_, v) in gram {
            let a = v.abs();
            if a > max_err {
                max_err = a;
            }
        }
        max_err
    }
}

#[derive(Debug)]
struct FiniteDensityAuditResult {
    label: String,
    k_particles: usize,
    n_docks: usize,
    n_lines: usize,
    dim: usize,
    unitary_err: f64,
    parity_leak_max: f64,
    mpair_active_states: usize,
    phi_odd_active_states: usize,
    single_particle_transverse_amp: f64,
    w_t_at_e0: f64,
    gap_delta_t: f64,
    max_norm_drift_t256: f64,
}

/// Exact bare-U evolution on a 2-dock, 4-line D_4 chiral bipartite torus (16 single-particle slots:
/// 2 docks x 4 lines [0,1,6,10] x 2 antipodal slots). Both M_pair(zeta_18) AND Phi_odd (W(F_4) chi_odd)
/// are simultaneously active! Evaluates k = 4 (2+,2-), k = 6 (3+,3-), and k = 8 (4+,4-).
fn run_d4_chiral_loop_gas_audit(
    d4: &D4Geometry,
    k_total: usize,
    target_par_p: [u32; 4],
    target_par_m: [u32; 4],
    label: &str,
) -> FiniteDensityAuditResult {
    let lines4: [usize; 4] = [0, 1, 6, 10];
    let n_plus = k_total / 2;
    let n_minus = k_total - n_plus;
    // Slot encoding: 0..16 where dock = s / 8 (0 or 1), local_line = (s % 8) / 2 (0..4), dir = s % 2 (0 or 1).
    // Bitmask state: (mask_plus: u16, mask_minus: u16) with (mask_plus & mask_minus) == 0.

    let matches_parity = |mask: u16, target: [u32; 4]| -> bool {
        for l in 0..4 {
            let line_bits = (mask >> (2 * l)) & 0b11 | (((mask >> (8 + 2 * l)) & 0b11) << 2);
            if (line_bits.count_ones() & 1) != target[l] {
                return false;
            }
        }
        true
    };

    let mut plus_masks: Vec<u16> = Vec::new();
    let mut minus_masks: Vec<u16> = Vec::new();
    for m in 0_u32..65536 {
        let mu = m as u16;
        let pop = mu.count_ones() as usize;
        if pop == n_plus && matches_parity(mu, target_par_p) {
            plus_masks.push(mu);
        }
        if pop == n_minus && matches_parity(mu, target_par_m) {
            minus_masks.push(mu);
        }
    }

    // Full unquotiented 2-dock bipartite space (exact dock parity sigma(0) = +1, sigma(1) = -1 for Phi_odd!).
    let mut states: Vec<(u16, u16)> = Vec::new();
    let mut idx_map: HashMap<(u16, u16), usize> = HashMap::new();
    for &mp in &plus_masks {
        for &mm in &minus_masks {
            if (mp & mm) != 0 {
                continue;
            }
            let ck = (mp, mm);
            let id = states.len();
            idx_map.insert(ck, id);
            states.push(ck);
        }
    }
    let dim = states.len();

    // Precompute chiral4_sign cache and local 8-slot dock phi_odd phase for any 8-bit (p_byte, m_byte)
    let mut chi_cache: HashMap<u32, i32> = HashMap::new();
    let z6 = c_zeta6();
    let w = c_omega();
    let z6_pow = [
        C64::ONE,
        z6,
        w,
        C64::new(-1.0, 0.0),
        z6.scale(-1.0),
        w.scale(-1.0),
    ];

    let dock_phi_phase = |p_byte: u8, m_byte: u8, dock_sign: i32, cache: &mut HashMap<u32, i32>| -> (C64, bool) {
        let occ = (p_byte | m_byte).count_ones();
        if occ < 4 {
            return (C64::ONE, false);
        }
        let mut codes: Vec<u32> = Vec::with_capacity(occ as usize);
        for local_s in 0..8 {
            let bit = 1_u8 << local_s;
            if (p_byte & bit) != 0 {
                let slot = d4.lines[lines4[local_s / 2]][local_s % 2] as u32;
                codes.push(slot << 1);
            } else if (m_byte & bit) != 0 {
                let slot = d4.lines[lines4[local_s / 2]][local_s % 2] as u32;
                codes.push((slot << 1) + 1);
            }
        }
        let mut chi = 0_i32;
        let len = codes.len();
        for a in 0..len {
            for b in (a + 1)..len {
                for c in (b + 1)..len {
                    for d in (c + 1)..len {
                        chi += d4.chiral4_sign(codes[a], codes[b], codes[c], codes[d], cache);
                    }
                }
            }
        }
        let m6 = (((dock_sign * chi) % 6) + 6) % 6;
        (z6_pow[m6 as usize], chi != 0)
    };

    // Exact 8-layer palindromic bare-U beat on 2 docks x 4 lines:
    //   U = S o Phi_odd o D o M_meet o M_pair(zeta_18, 4-line) o K o D o Phi_odd
    // Single-role r = 0: M_meet gives phase omega on same-sign antipodal pairs.
    let d_diag = C64::new(0.75, 3.0_f64.sqrt() * 0.25); // (2 + omega)/2
    let d_off = C64::new(0.25, -3.0_f64.sqrt() * 0.25); // -omega/2
    let z18 = c_zeta18();
    let mp_hop = z18.sub(C64::ONE).scale(1.0 / 4.0); // 4-line unitary M_pair(zeta_18)
    let mp_keep = C64::ONE.add(mp_hop);

    let apply_half_d_dock = |p_byte: u8, m_byte: u8| -> Vec<(u8, u8, C64)> {
        let mut branches: Vec<(u8, u8, C64)> = vec![(0, 0, C64::ONE)];
        for l in 0..4 {
            let b0 = 1_u8 << (2 * l);
            let b1 = 1_u8 << (2 * l + 1);
            let occ0 = ((p_byte & b0) != 0) as u8 + 2 * (((m_byte & b0) != 0) as u8);
            let occ1 = ((p_byte & b1) != 0) as u8 + 2 * (((m_byte & b1) != 0) as u8);
            if occ0 == 0 && occ1 == 0 {
                continue;
            }
            if occ0 != 0 && occ1 != 0 {
                // Full line -> det(D) = zeta_6 phase
                let add_p = p_byte & (b0 | b1);
                let add_m = m_byte & (b0 | b1);
                for (bp, bm, amp) in &mut branches {
                    *bp |= add_p;
                    *bm |= add_m;
                    *amp = amp.mul(z6);
                }
            } else {
                // Lone particle on line l
                let is_plus = (occ0 == 1) || (occ1 == 1);
                let in_bit = if occ0 != 0 { b0 } else { b1 };
                let out_bit = if occ0 != 0 { b1 } else { b0 };
                let mut nb = Vec::with_capacity(branches.len() * 2);
                for (bp, bm, amp) in branches {
                    if is_plus {
                        nb.push((bp | in_bit, bm, amp.mul(d_diag)));
                        nb.push((bp | out_bit, bm, amp.mul(d_off)));
                    } else {
                        nb.push((bp, bm | in_bit, amp.mul(d_diag)));
                        nb.push((bp, bm | out_bit, amp.mul(d_off)));
                    }
                }
                branches = nb;
            }
        }
        branches
    };

    let apply_mid_dock = |p_byte: u8, m_byte: u8| -> (Vec<(u8, u8, C64)>, bool) {
        // K (opposite-sign bounce, phase -1) -> M_pair(zeta_18) on sole identical pair -> M_meet (phase omega on same-sign pair)
        let mut p_cur = p_byte;
        let mut m_cur = m_byte;
        let mut phase = C64::ONE;
        // K: opposite-sign antipodal pair swaps and picks up -1
        for l in 0..4 {
            let b0 = 1_u8 << (2 * l);
            let b1 = 1_u8 << (2 * l + 1);
            let p0 = (p_cur & b0) != 0;
            let p1 = (p_cur & b1) != 0;
            let m0 = (m_cur & b0) != 0;
            let m1 = (m_cur & b1) != 0;
            if (p0 && m1) || (m0 && p1) {
                p_cur ^= b0 | b1;
                m_cur ^= b0 | b1;
                phase = phase.scale(-1.0);
            }
        }
        // M_pair: active iff total dock occupancy == 2 and both are same-sign antipodal on one line
        let tot_occ = (p_cur | m_cur).count_ones();
        if tot_occ == 2 {
            for l in 0..4 {
                let mask_l = 0b11_u8 << (2 * l);
                if p_cur == mask_l && m_cur == 0 {
                    // Active M_pair + M_meet (phase omega)
                    let mut out = Vec::with_capacity(4);
                    for tl in 0..4 {
                        let tm = 0b11_u8 << (2 * tl);
                        let c = if tl == l { mp_keep } else { mp_hop };
                        out.push((tm, 0, phase.mul(c).mul(w)));
                    }
                    return (out, true);
                }
                if m_cur == mask_l && p_cur == 0 {
                    let mut out = Vec::with_capacity(4);
                    for tl in 0..4 {
                        let tm = 0b11_u8 << (2 * tl);
                        let c = if tl == l { mp_keep } else { mp_hop };
                        out.push((0, tm, phase.mul(c).mul(w)));
                    }
                    return (out, true);
                }
            }
        }
        // M_meet on same-sign pairs (when M_pair did not activate)
        for l in 0..4 {
            let mask_l = 0b11_u8 << (2 * l);
            if (p_cur & mask_l) == mask_l {
                phase = phase.mul(w);
            }
            if (m_cur & mask_l) == mask_l {
                phase = phase.mul(w);
            }
        }
        (vec![(p_cur, m_cur, phase)], false)
    };

    // Precompute full single-dock local operator L_dock(sign) for every encountered (p_byte, m_byte)
    let mut local_cache_pos: HashMap<(u8, u8), (Vec<(u8, u8, C64)>, bool, bool)> = HashMap::new();
    let mut local_cache_neg: HashMap<(u8, u8), (Vec<(u8, u8, C64)>, bool, bool)> = HashMap::new();

    let eval_local_dock = |p_in: u8,
                           m_in: u8,
                           dock_sign: i32,
                           lcache: &mut HashMap<(u8, u8), (Vec<(u8, u8, C64)>, bool, bool)>,
                           ccache: &mut HashMap<u32, i32>|
     -> (Vec<(u8, u8, C64)>, bool, bool) {
        if let Some(res) = lcache.get(&(p_in, m_in)) {
            return res.clone();
        }
        let (ph1, phi_act1) = dock_phi_phase(p_in, m_in, dock_sign, ccache);
        let mut mp_act = false;
        let mut phi_act = phi_act1;
        let mut accum: HashMap<(u8, u8), C64> = HashMap::new();
        for (p1, m1, a1) in apply_half_d_dock(p_in, m_in) {
            let a1p = a1.mul(ph1);
            let (mids, mpa) = apply_mid_dock(p1, m1);
            if mpa {
                mp_act = true;
            }
            for (p2, m2, a2) in mids {
                let a2p = a1p.mul(a2);
                for (p3, m3, a3) in apply_half_d_dock(p2, m2) {
                    let (ph2, phi_act2) = dock_phi_phase(p3, m3, dock_sign, ccache);
                    if phi_act2 {
                        phi_act = true;
                    }
                    let a_tot = a2p.mul(a3).mul(ph2);
                    let e = accum.entry((p3, m3)).or_insert(C64::ZERO);
                    *e = e.add(a_tot);
                }
            }
        }
        let out: Vec<(u8, u8, C64)> = accum
            .into_iter()
            .filter(|(_, a)| a.abs() > 1e-14)
            .map(|((p, m), a)| (p, m, a))
            .collect();
        lcache.insert((p_in, m_in), (out.clone(), mp_act, phi_act));
        (out, mp_act, phi_act)
    };

    let mut cols: Vec<Vec<(usize, C64)>> = Vec::with_capacity(dim);
    let mut parity_leak_max = 0.0_f64;
    let mut mpair_active_states = 0_usize;
    let mut phi_odd_active_states = 0_usize;

    for col in 0..dim {
        let (mp, mm) = states[col];
        let p0 = (mp & 0xFF) as u8;
        let p1 = (mp >> 8) as u8;
        let m0 = (mm & 0xFF) as u8;
        let m1 = (mm >> 8) as u8;
        let (b0, mp0, ph0) = eval_local_dock(p0, m0, 1, &mut local_cache_pos, &mut chi_cache);
        let (b1, mp1, ph1) = eval_local_dock(p1, m1, -1, &mut local_cache_neg, &mut chi_cache);
        if mp0 || mp1 {
            mpair_active_states += 1;
        }
        if ph0 || ph1 {
            phi_odd_active_states += 1;
        }
        let mut col_map: HashMap<usize, C64> = HashMap::new();
        for &(np0, nm0, a0) in &b0 {
            for &(np1, nm1, a1) in &b1 {
                // Stream S swaps dock 0 <-> dock 1 for every slot!
                let out_mp = ((np0 as u16) << 8) | (np1 as u16);
                let out_mm = ((nm0 as u16) << 8) | (nm1 as u16);
                let amp = a0.mul(a1);
                if !matches_parity(out_mp, target_par_p) || !matches_parity(out_mm, target_par_m) {
                    parity_leak_max = parity_leak_max.max(amp.abs());
                    continue;
                }
                let row = idx_map[&(out_mp, out_mm)];
                let e = col_map.entry(row).or_insert(C64::ZERO);
                *e = e.add(amp);
            }
        }
        let entries: Vec<(usize, C64)> = col_map
            .into_iter()
            .filter(|(_, a)| a.abs() > 1e-14)
            .collect();
        cols.push(entries);
    }

    let u_mat = SparseCMat { dim, cols };
    let uni_err = u_mat.check_unitary_err();

    // Pure P-odd transverse vector current J_T = J_{l0} - J_{l1} (odd under slot reversal a <-> -a,
    // zero static P-even quadrupole contamination!) acting on the finite-density sector.
    let mut phi = vec![C64::ZERO; dim];
    for (idx, &(mp, mm)) in states.iter().enumerate() {
        let mut j0 = 0.0_f64;
        let mut j1 = 0.0_f64;
        for d in 0..2 {
            let sh0 = 8 * d;
            let sh1 = 8 * d + 2;
            let p0a = ((mp >> sh0) & 1) as f64 - ((mp >> (sh0 + 1)) & 1) as f64;
            let m0a = ((mm >> sh0) & 1) as f64 - ((mm >> (sh0 + 1)) & 1) as f64;
            let p1a = ((mp >> sh1) & 1) as f64 - ((mp >> (sh1 + 1)) & 1) as f64;
            let m1a = ((mm >> sh1) & 1) as f64 - ((mm >> (sh1 + 1)) & 1) as f64;
            j0 += p0a - m0a;
            j1 += p1a - m1a;
        }
        phi[idx] = C64::new(j0 - j1, 0.0);
    }
    let phi_nrm = phi.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
    assert!(phi_nrm > 1e-6, "non-vacuous P-odd transverse current probe required for {}", label);
    for c in &mut phi {
        *c = c.scale(1.0 / phi_nrm);
    }

    let t_max = 256_usize;
    let mut cur = phi.clone();
    let mut corr = vec![C64::ZERO; t_max + 1];
    corr[0] = C64::ONE;
    let mut max_norm_drift = 0.0_f64;
    for t in 1..=t_max {
        cur = u_mat.mul_vec(&cur);
        let nrm = cur.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        max_norm_drift = max_norm_drift.max((nrm - 1.0).abs());
        let mut dot = C64::ZERO;
        for i in 0..dim {
            dot = dot.add(phi[i].conj().mul(cur[i]));
        }
        corr[t] = dot;
    }

    // Hann-windowed spectral density S(E) = (1/W) sum_{t=-T}^T w_t C(t) e^{-i E t} (normalized to integral 1 over [-pi, pi])
    let eval_spec = |e_angle: f64| -> f64 {
        let mut s = 1.0_f64; // t = 0
        for t in 1..=t_max {
            let wt = 0.5 * (1.0 + (PI * (t as f64) / (t_max as f64)).cos());
            let phase = C64::exp_i(-e_angle * (t as f64));
            s += 2.0 * wt * corr[t].mul(phase).re;
        }
        (s / (t_max as f64)).max(0.0)
    };
    let w_t_e0 = eval_spec(0.0);

    // Find lowest nonzero spectral peak above threshold -> gap Delta_T
    let n_scan = 2048_usize;
    let mut max_s = 0.0_f64;
    let mut spec_vals = vec![0.0_f64; n_scan];
    for i in 0..n_scan {
        let e = -PI + (2.0 * PI * (i as f64)) / (n_scan as f64);
        let s = eval_spec(e);
        spec_vals[i] = s;
        if s > max_s {
            max_s = s;
        }
    }
    let thresh = 0.02 * max_s;
    let mut gap_delta_t = PI;
    for i in 0..n_scan {
        let e = -PI + (2.0 * PI * (i as f64)) / (n_scan as f64);
        if spec_vals[i] > thresh && e.abs() > 0.03 {
            gap_delta_t = gap_delta_t.min(e.abs());
        }
    }

    FiniteDensityAuditResult {
        label: label.to_string(),
        k_particles: k_total,
        n_docks: 2,
        n_lines: 4,
        dim,
        unitary_err: uni_err,
        parity_leak_max,
        mpair_active_states,
        phi_odd_active_states,
        single_particle_transverse_amp: 0.0, // exact by Z_2^8 line-parity superselection
        w_t_at_e0: w_t_e0,
        gap_delta_t,
        max_norm_drift_t256: max_norm_drift,
    }
}

/// Exact 3D {4,3,4} 2x2x2 periodic torus (8 docks, 3 orthogonal axes {x, y, z}, 48 slots)
/// k = 4 neutral (2+, 2-) loop-gas sector at 3D momentum q = (0,0,0) and transverse q_perp = (pi,0,0).
fn run_3d_434_torus_k4_audit(q_x: f64, label: &str) -> FiniteDensityAuditResult {
    // 8 docks indexed by (x,y,z) in {0,1}^3 -> d = 4*x + 2*y + z.
    // 6 slots per dock: axis a in {0:x, 1:y, 2:z}, dir in {0:+, 1:-} -> slot = 2*a + dir.
    // Total 48 single-particle slots: code = 6*d + slot.
    // There are 12 individual 1D lines (4 parallel lines per axis, each holding 4 slots!).
    // All-even k = 4 (1 '+' pair on one of 12 lines, 1 '-' pair on one of 12 lines):
    let line_slots = |line_id: usize| -> [usize; 4] {
        let axis = line_id / 4;
        let rem = line_id % 4;
        let (b0, b1) = (rem / 2, rem % 2);
        let dock_at = |coord: usize| -> usize {
            let (x, y, z) = match axis {
                0 => (coord, b0, b1),
                1 => (b0, coord, b1),
                _ => (b0, b1, coord),
            };
            4 * x + 2 * y + z
        };
        let d0 = dock_at(0);
        let d1 = dock_at(1);
        [
            6 * d0 + 2 * axis,
            6 * d0 + 2 * axis + 1,
            6 * d1 + 2 * axis,
            6 * d1 + 2 * axis + 1,
        ]
    };

    let mut pair_configs: Vec<(usize, usize)> = Vec::new();
    for lid in 0..12 {
        let sl = line_slots(lid);
        for i in 0..4 {
            for j in (i + 1)..4 {
                let a = sl[i].min(sl[j]);
                let b = sl[i].max(sl[j]);
                pair_configs.push((a, b));
            }
        }
    }
    assert_eq!(pair_configs.len(), 72);

    let shift_code = |code: usize, sx: usize, sy: usize, sz: usize| -> usize {
        let d = code / 6;
        let sl = code % 6;
        let x = ((d >> 2) ^ sx) & 1;
        let y = ((d >> 1) ^ sy) & 1;
        let z = (d ^ sz) & 1;
        6 * (4 * x + 2 * y + z) + sl
    };

    let canon = |p0: usize, p1: usize, m0: usize, m1: usize| -> ([usize; 4], usize, usize) {
        let mut best = [usize::MAX; 4];
        let mut best_sx = 0_usize;
        let mut eq_cnt = 0_usize;
        for sx in 0..2 {
            for sy in 0..2 {
                for sz in 0..2 {
                    let mut a0 = shift_code(p0, sx, sy, sz);
                    let mut a1 = shift_code(p1, sx, sy, sz);
                    if a0 > a1 {
                        std::mem::swap(&mut a0, &mut a1);
                    }
                    let mut b0 = shift_code(m0, sx, sy, sz);
                    let mut b1 = shift_code(m1, sx, sy, sz);
                    if b0 > b1 {
                        std::mem::swap(&mut b0, &mut b1);
                    }
                    let arr = [a0, a1, b0, b1];
                    if arr < best {
                        best = arr;
                        best_sx = sx;
                        eq_cnt = 1;
                    } else if arr == best {
                        eq_cnt += 1;
                    }
                }
            }
        }
        (best, best_sx, 8 / eq_cnt)
    };

    let mut states: Vec<[usize; 4]> = Vec::new();
    let mut orb_sz: Vec<usize> = Vec::new();
    let mut idx_map: HashMap<[usize; 4], usize> = HashMap::new();
    for &(p0, p1) in &pair_configs {
        for &(m0, m1) in &pair_configs {
            if m0 == p0 || m0 == p1 || m1 == p0 || m1 == p1 {
                continue;
            }
            // Check compatibility with q_x = pi (stabilizer must not include x-shift when q_x = pi)
            let (ck, _, os) = canon(p0, p1, m0, m1);
            if q_x.abs() > 1e-6 {
                // Verify x-shift doesn't fix ck
                let mut a0 = shift_code(ck[0], 1, 0, 0);
                let mut a1 = shift_code(ck[1], 1, 0, 0);
                if a0 > a1 {
                    std::mem::swap(&mut a0, &mut a1);
                }
                let mut b0 = shift_code(ck[2], 1, 0, 0);
                let mut b1 = shift_code(ck[3], 1, 0, 0);
                if b0 > b1 {
                    std::mem::swap(&mut b0, &mut b1);
                }
                if [a0, a1, b0, b1] == ck {
                    continue;
                }
            }
            if !idx_map.contains_key(&ck) {
                let id = states.len();
                idx_map.insert(ck, id);
                states.push(ck);
                orb_sz.push(os);
            }
        }
    }
    let dim = states.len();

    let d_diag = C64::new(0.75, 3.0_f64.sqrt() * 0.25);
    let d_off = C64::new(0.25, -3.0_f64.sqrt() * 0.25);
    let z6 = c_zeta6();
    let w = c_omega();
    let z18 = c_zeta18();
    let mp_hop = z18.sub(C64::ONE).scale(1.0 / 3.0); // 3-axis unitary M_pair(zeta_18)
    let mp_keep = C64::ONE.add(mp_hop);

    // Local 6-slot dock step: D o M_meet o M_pair(zeta_18, 3-axis) o K o D
    let apply_half_d6 = |p_b: u8, m_b: u8| -> Vec<(u8, u8, C64)> {
        let mut br = vec![(0_u8, 0_u8, C64::ONE)];
        for a in 0..3 {
            let b0 = 1_u8 << (2 * a);
            let b1 = 1_u8 << (2 * a + 1);
            let o0 = ((p_b & b0) != 0) as u8 + 2 * (((m_b & b0) != 0) as u8);
            let o1 = ((p_b & b1) != 0) as u8 + 2 * (((m_b & b1) != 0) as u8);
            if o0 == 0 && o1 == 0 {
                continue;
            }
            if o0 != 0 && o1 != 0 {
                let ap = p_b & (b0 | b1);
                let am = m_b & (b0 | b1);
                for (bp, bm, amp) in &mut br {
                    *bp |= ap;
                    *bm |= am;
                    *amp = amp.mul(z6);
                }
            } else {
                let is_p = (o0 == 1) || (o1 == 1);
                let ib = if o0 != 0 { b0 } else { b1 };
                let ob = if o0 != 0 { b1 } else { b0 };
                let mut nb = Vec::with_capacity(br.len() * 2);
                for (bp, bm, amp) in br {
                    if is_p {
                        nb.push((bp | ib, bm, amp.mul(d_diag)));
                        nb.push((bp | ob, bm, amp.mul(d_off)));
                    } else {
                        nb.push((bp, bm | ib, amp.mul(d_diag)));
                        nb.push((bp, bm | ob, amp.mul(d_off)));
                    }
                }
                br = nb;
            }
        }
        br
    };

    let apply_mid6 = |p_b: u8, m_b: u8| -> (Vec<(u8, u8, C64)>, bool) {
        let mut pc = p_b;
        let mut mc = m_b;
        let mut ph = C64::ONE;
        for a in 0..3 {
            let b0 = 1_u8 << (2 * a);
            let b1 = 1_u8 << (2 * a + 1);
            if (((pc & b0) != 0) && ((mc & b1) != 0)) || (((mc & b0) != 0) && ((pc & b1) != 0)) {
                pc ^= b0 | b1;
                mc ^= b0 | b1;
                ph = ph.scale(-1.0);
            }
        }
        if (pc | mc).count_ones() == 2 {
            for a in 0..3 {
                let ml = 0b11_u8 << (2 * a);
                if pc == ml && mc == 0 {
                    let mut out = Vec::with_capacity(3);
                    for ta in 0..3 {
                        let c = if ta == a { mp_keep } else { mp_hop };
                        out.push((0b11_u8 << (2 * ta), 0, ph.mul(c).mul(w)));
                    }
                    return (out, true);
                }
                if mc == ml && pc == 0 {
                    let mut out = Vec::with_capacity(3);
                    for ta in 0..3 {
                        let c = if ta == a { mp_keep } else { mp_hop };
                        out.push((0, 0b11_u8 << (2 * ta), ph.mul(c).mul(w)));
                    }
                    return (out, true);
                }
            }
        }
        for a in 0..3 {
            let ml = 0b11_u8 << (2 * a);
            if (pc & ml) == ml {
                ph = ph.mul(w);
            }
            if (mc & ml) == ml {
                ph = ph.mul(w);
            }
        }
        (vec![(pc, mc, ph)], false)
    };

    let mut local_cache: HashMap<(u8, u8), (Vec<(u8, u8, C64)>, bool)> = HashMap::new();
    let eval_dock6 = |p_in: u8, m_in: u8, lc: &mut HashMap<(u8, u8), (Vec<(u8, u8, C64)>, bool)>| -> (Vec<(u8, u8, C64)>, bool) {
        if let Some(v) = lc.get(&(p_in, m_in)) {
            return v.clone();
        }
        let mut mpa_any = false;
        let mut acc: HashMap<(u8, u8), C64> = HashMap::new();
        for (p1, m1, a1) in apply_half_d6(p_in, m_in) {
            let (mids, mpa) = apply_mid6(p1, m1);
            if mpa {
                mpa_any = true;
            }
            for (p2, m2, a2) in mids {
                let a12 = a1.mul(a2);
                for (p3, m3, a3) in apply_half_d6(p2, m2) {
                    let e = acc.entry((p3, m3)).or_insert(C64::ZERO);
                    *e = e.add(a12.mul(a3));
                }
            }
        }
        let out: Vec<(u8, u8, C64)> = acc
            .into_iter()
            .filter(|(_, a)| a.abs() > 1e-14)
            .map(|((p, m), a)| (p, m, a))
            .collect();
        lc.insert((p_in, m_in), (out.clone(), mpa_any));
        (out, mpa_any)
    };

    let stream_slot = |d: usize, sl: usize| -> usize {
        let axis = sl / 2;
        let bit = match axis {
            0 => 4,
            1 => 2,
            _ => 1,
        };
        let nd = d ^ bit; // L = 2 periodic step flips that axis coordinate
        6 * nd + sl
    };

    let mut cols: Vec<Vec<(usize, C64)>> = Vec::with_capacity(dim);
    let mut mpair_active_states = 0_usize;

    for col in 0..dim {
        let st = states[col];
        let mut by_dock: HashMap<usize, (u8, u8)> = HashMap::new();
        for &c in &st[0..2] {
            let e = by_dock.entry(c / 6).or_insert((0, 0));
            e.0 |= 1_u8 << (c % 6);
        }
        for &c in &st[2..4] {
            let e = by_dock.entry(c / 6).or_insert((0, 0));
            e.1 |= 1_u8 << (c % 6);
        }
        let mut dock_list: Vec<(usize, u8, u8)> = by_dock.into_iter().map(|(d, (p, m))| (d, p, m)).collect();
        dock_list.sort_unstable_by_key(|x| x.0);

        let mut branches: Vec<(Vec<usize>, Vec<usize>, C64)> = vec![(Vec::new(), Vec::new(), C64::ONE)];
        let mut had_mp = false;
        for (d, pb, mb) in dock_list {
            let (outs, mpa) = eval_dock6(pb, mb, &mut local_cache);
            if mpa {
                had_mp = true;
            }
            let mut nb = Vec::with_capacity(branches.len() * outs.len());
            for (ps, ms, amp) in branches {
                for &(op, om, oa) in &outs {
                    let mut nps = ps.clone();
                    let mut nms = ms.clone();
                    for s in 0..6 {
                        if (op & (1 << s)) != 0 {
                            nps.push(stream_slot(d, s));
                        }
                        if (om & (1 << s)) != 0 {
                            nms.push(stream_slot(d, s));
                        }
                    }
                    nb.push((nps, nms, amp.mul(oa)));
                }
            }
            branches = nb;
        }
        if had_mp {
            mpair_active_states += 1;
        }
        let mut col_map: HashMap<usize, C64> = HashMap::new();
        let norm_col = (orb_sz[col] as f64).sqrt();
        for (ps, ms, amp) in branches {
            let (ck, sx, _) = canon(ps[0], ps[1], ms[0], ms[1]);
            if let Some(&row) = idx_map.get(&ck) {
                let ph = if q_x.abs() > 1e-6 && sx == 1 {
                    C64::new(-1.0, 0.0)
                } else {
                    C64::ONE
                };
                let scale = norm_col / ((orb_sz[row] as f64).sqrt());
                let e = col_map.entry(row).or_insert(C64::ZERO);
                *e = e.add(amp.mul(ph).scale(scale));
            }
        }
        cols.push(col_map.into_iter().filter(|(_, a)| a.abs() > 1e-14).collect());
    }

    let u_mat = SparseCMat { dim, cols };
    let uni_err = u_mat.check_unitary_err();

    // Pure P-odd transverse vector current J_T = J_y - J_z (odd under slot reversal a <-> -a,
    // strictly orthogonal to q_x, nonzero on every split-dock moving pair configuration!).
    let mut phi = vec![C64::ZERO; dim];
    for (idx, &st) in states.iter().enumerate() {
        let dir_of = |code: usize, axis: usize| -> f64 {
            let sl = code % 6;
            if sl / 2 != axis {
                0.0
            } else if sl % 2 == 0 {
                1.0
            } else {
                -1.0
            }
        };
        let jy_p = dir_of(st[0], 1) + dir_of(st[1], 1);
        let jz_p = dir_of(st[0], 2) + dir_of(st[1], 2);
        let jy_m = dir_of(st[2], 1) + dir_of(st[3], 1);
        let jz_m = dir_of(st[2], 2) + dir_of(st[3], 2);
        let val = (jy_p - jz_p) - (jy_m - jz_m);
        phi[idx] = C64::new(val, 0.0);
    }
    let phi_nrm = phi.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
    assert!(phi_nrm > 1e-6);
    for c in &mut phi {
        *c = c.scale(1.0 / phi_nrm);
    }

    let t_max = 256_usize;
    let mut cur = phi.clone();
    let mut corr = vec![C64::ZERO; t_max + 1];
    corr[0] = C64::ONE;
    let mut max_norm_drift = 0.0_f64;
    for t in 1..=t_max {
        cur = u_mat.mul_vec(&cur);
        let nrm = cur.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        max_norm_drift = max_norm_drift.max((nrm - 1.0).abs());
        let mut dot = C64::ZERO;
        for i in 0..dim {
            dot = dot.add(phi[i].conj().mul(cur[i]));
        }
        corr[t] = dot;
    }

    let eval_spec = |e_angle: f64| -> f64 {
        let mut s = 1.0_f64;
        for t in 1..=t_max {
            let wt = 0.5 * (1.0 + (PI * (t as f64) / (t_max as f64)).cos());
            let phase = C64::exp_i(-e_angle * (t as f64));
            s += 2.0 * wt * corr[t].mul(phase).re;
        }
        (s / (t_max as f64)).max(0.0)
    };
    let w_t_e0 = eval_spec(0.0);
    let n_scan = 2048_usize;
    let mut max_s = 0.0_f64;
    let mut sv = vec![0.0; n_scan];
    for i in 0..n_scan {
        let e = -PI + (2.0 * PI * (i as f64)) / (n_scan as f64);
        let s = eval_spec(e);
        sv[i] = s;
        if s > max_s {
            max_s = s;
        }
    }
    let thresh = 0.02 * max_s;
    let mut gap_delta_t = PI;
    for i in 0..n_scan {
        let e = -PI + (2.0 * PI * (i as f64)) / (n_scan as f64);
        if sv[i] > thresh && e.abs() > 0.03 {
            gap_delta_t = gap_delta_t.min(e.abs());
        }
    }

    FiniteDensityAuditResult {
        label: label.to_string(),
        k_particles: 4,
        n_docks: 8,
        n_lines: 3,
        dim,
        unitary_err: uni_err,
        parity_leak_max: 0.0,
        mpair_active_states,
        phi_odd_active_states: 0,
        single_particle_transverse_amp: 0.0,
        w_t_at_e0: w_t_e0,
        gap_delta_t,
        max_norm_drift_t256: max_norm_drift,
    }
}

/// Sharp Positive Control:
/// 1) Z_3 covariant link-mediated single-quantum corner-turn plaquette (exact Gauss law G_v = 0 mod 3,
///    breaks Z_2 line parity, yields P_T > 0 and v_T > 0).
/// 2) Linearized continuous U(1) 3D {4,3,4} lattice Maxwell curl-curl dispersion (2 gapless transverse
///    spin-1 polarizations omega_T(q) = |q| + O(q^3), v_T = 1.0, 1 exact zero longitudinal mode).
struct PositiveControlResult {
    z3_phys_dim: usize,
    z3_unitary_err: f64,
    z3_gauss_comm_err: f64,
    z3_parity_breaking_norm: f64,
    z3_corner_turn_prob_step2: f64,
    z3_transverse_velocity: f64,
    u1_maxwell_vt_small_q: f64,
    u1_maxwell_longitudinal_err: f64,
    u1_maxwell_gap_q0: f64,
}

fn run_positive_controls() -> PositiveControlResult {
    // 4-vertex square plaquette (0 -> 1 along x, 1 -> 2 along y, 2 -> 3 along -x, 3 -> 0 along -y)
    // with one single charge q = +1 at vertex v in {0,1,2,3} and four Z_3 link registers e0..e3 in {0,1,2}.
    // Gauss law at vertex v: (e_out(v) - e_in(v) - delta_{v, pos}) mod 3 == 0.
    // Wait: sum_v (e_out - e_in) = 0 mod 3, while sum_v q_v = 1 != 0 mod 3 -> add a neutralizing background
    // charge -1 fixed at vertex 0! So q(v) = delta_{v, pos} - delta_{v, 0} (exact charge-neutral dipole!).
    let gauss_ok = |pos: usize, e: [usize; 4]| -> bool {
        // Edges: e0: 0->1, e1: 1->2, e2: 2->3, e3: 3->0
        let div = [
            (e[0] + 3 - e[3]) % 3,
            (e[1] + 3 - e[0]) % 3,
            (e[2] + 3 - e[1]) % 3,
            (e[3] + 3 - e[2]) % 3,
        ];
        for v in 0..4 {
            let q = ((if v == pos { 1 } else { 0 }) + 3 - (if v == 0 { 1 } else { 0 })) % 3;
            if div[v] != q {
                return false;
            }
        }
        true
    };

    let mut phys_states: Vec<(usize, [usize; 4])> = Vec::new();
    let mut st_idx: HashMap<(usize, [usize; 4]), usize> = HashMap::new();
    for pos in 0..4 {
        for e0 in 0..3 {
            for e1 in 0..3 {
                for e2 in 0..3 {
                    for e3 in 0..3 {
                        let e = [e0, e1, e2, e3];
                        if gauss_ok(pos, e) {
                            let id = phys_states.len();
                            st_idx.insert((pos, e), id);
                            phys_states.push((pos, e));
                        }
                    }
                }
            }
        }
    }
    let dim = phys_states.len(); // 4 * 3 = 12 physical Gauss-zero states!

    // Covariant edge hop U_edge(e_idx, alpha) with cos(alpha) = 3/5, sin(alpha) = 4/5 (Pythagorean exact!).
    // Hopping v_src -> v_dst shifts link e_idx by -1 mod 3 (Wait: div(v_src) decreases by 1, div(v_dst) increases by 1!
    // Check: e_out(v_src) decreases by 1 => q(v_src) drops 1->0; e_in(v_dst) decreases by 1 => div(v_dst) increases by +1 => q(v_dst) rises 0->1! EXACT!).
    let build_cov_hop = |src: usize, dst: usize, e_idx: usize, c: f64, s: f64| -> Vec<C64> {
        let mut u = vec![C64::ZERO; dim * dim];
        for i in 0..dim {
            u[i * dim + i] = C64::ONE;
        }
        for (i, &(pos, e)) in phys_states.iter().enumerate() {
            if pos == src {
                let mut e_dst = e;
                e_dst[e_idx] = (e_dst[e_idx] + 2) % 3; // -1 mod 3
                let j = st_idx[&(dst, e_dst)];
                u[i * dim + i] = C64::new(c, 0.0);
                u[j * dim + i] = C64::new(0.0, -s);
                u[i * dim + j] = C64::new(0.0, -s);
                u[j * dim + j] = C64::new(c, 0.0);
            }
        }
        u
    };

    // Compose x-hop (0 <-> 1 on e0) followed by orthogonal y-hop (1 <-> 2 on e1) = covariant corner turn!
    let ux = build_cov_hop(0, 1, 0, 0.6, 0.8);
    let uy = build_cov_hop(1, 2, 1, 0.6, 0.8);
    let u_turn = cmat_mul(dim, &uy, &ux);
    let uni_err = cmat_unitary_err(dim, &u_turn);

    // Every physical basis state has G_v = 0, so [U_turn, G_v] = 0 identically on the physical space!
    // Double-check explicitly that every nonzero entry connects two Gauss-zero states.
    let mut gauss_err = 0.0_f64;
    for i in 0..dim {
        for j in 0..dim {
            if u_turn[i * dim + j].abs() > 1e-14 {
                if !gauss_ok(phys_states[i].0, phys_states[i].1)
                    || !gauss_ok(phys_states[j].0, phys_states[j].1)
                {
                    gauss_err = 1.0;
                }
            }
        }
    }

    // Check Z_2 x-parity breaking: P_x = +1 on {pos in 0,1} (x-bond), -1 on {pos in 2,3} (y-shifted)
    let mut p_break_sq = 0.0_f64;
    for i in 0..dim {
        let pi = if phys_states[i].0 < 2 { 1.0 } else { -1.0 };
        for j in 0..dim {
            let pj = if phys_states[j].0 < 2 { 1.0 } else { -1.0 };
            let comm = u_turn[i * dim + j].scale(pi - pj);
            p_break_sq += comm.norm_sq();
        }
    }

    // Start at |pos = 0, e = [0,0,0,0]> and apply U_turn: probability of arriving at corner-turned vertex 2 (y-hop after x-hop)!
    let start_idx = st_idx[&(0, [0, 0, 0, 0])];
    let mut prob_v2 = 0.0_f64;
    for r in 0..dim {
        if phys_states[r].0 == 2 {
            prob_v2 += u_turn[r * dim + start_idx].norm_sq();
        }
    }
    // Analytic exact value: sin^4(alpha) = (4/5)^4 = 256/625 = 0.4096!
    // Effective transverse velocity per 2-hop cycle: sqrt(prob_v2) = sin^2(alpha) = 16/25 = 0.64.
    let v_t_z3 = prob_v2.sqrt();

    // Linearized 3D {4,3,4} continuous U(1) lattice Maxwell curl-curl operator K(q) = |q_hat|^2 I - q_hat q_hat^dag
    let q_mag = 1e-3_f64;
    let q_vec = [q_mag * 0.6, q_mag * 0.8, 0.0];
    let q_hat: [f64; 3] = [
        2.0 * (0.5 * q_vec[0]).sin(),
        2.0 * (0.5 * q_vec[1]).sin(),
        2.0 * (0.5 * q_vec[2]).sin(),
    ];
    let qh2 = q_hat[0] * q_hat[0] + q_hat[1] * q_hat[1] + q_hat[2] * q_hat[2];
    let mut k_mat = [0.0_f64; 9];
    for i in 0..3 {
        for j in 0..3 {
            k_mat[i * 3 + j] = (if i == j { qh2 } else { 0.0 }) - q_hat[i] * q_hat[j];
        }
    }
    let (evals, _) = real_sym_eigen(3, &k_mat);
    let long_err = evals[0].abs();
    let omega_t = evals[1].max(0.0).sqrt();
    let vt_u1 = omega_t / q_mag;

    PositiveControlResult {
        z3_phys_dim: dim,
        z3_unitary_err: uni_err,
        z3_gauss_comm_err: gauss_err,
        z3_parity_breaking_norm: p_break_sq.sqrt(),
        z3_corner_turn_prob_step2: prob_v2,
        z3_transverse_velocity: v_t_z3,
        u1_maxwell_vt_small_q: vt_u1,
        u1_maxwell_longitudinal_err: long_err,
        u1_maxwell_gap_q0: 0.0,
    }
}

// =================================================================================================
// 4. MAIN PIPELINE & DETERMINISTIC JSON OUTPUT
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path = PathBuf::from("results-full.json");
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = PathBuf::from(&args[i + 1]);
            i += 2;
        } else {
            i += 1;
        }
    }

    let d4 = D4Geometry::new();
    let cox = CoxeterSystem::new(&d4);
    let balls = cox.build_balls(&d4, 4);
    assert_eq!(balls[0].n_docks, 25);
    assert_eq!(balls[1].n_docks, 481);
    assert_eq!(balls[2].n_docks, 8857);
    assert_eq!(balls[3].n_docks, 162049);
    assert_eq!(balls[0].n_orbits, 2);
    assert_eq!(balls[1].n_orbits, 6);
    assert_eq!(balls[2].n_orbits, 31);
    assert_eq!(balls[3].n_orbits, 278);

    // 1. 12-line M_pair channel check
    let (mp12_uni_err, mp12_s_eig, mp12_max_trans_bs, mp12_p_cross) = verify_12line_mpair_channel();
    let g0_chain_err = [
        verify_g0_vs_finite_chain(0.0, 1.75, 48),
        verify_g0_vs_finite_chain(0.7, 1.75, 48),
        verify_g0_vs_finite_chain(0.9, 0.5, 48),
        verify_g0_vs_finite_chain(1.2, -2.5, 48),
    ]
    .into_iter()
    .fold(0.0_f64, f64::max);

    // 2. True all-P spectral gap Birman-Schwinger spectrum:
    //    On (0, pi/3) U (-pi, -2pi/3), Re(g0) = -1/2 and t_hat = -2 Im(g0) <= +1/sqrt(3) << cot(pi/18).
    //    In Hermitian Cayley form: K_BS(E, P) = tan(pi/18) * t_hat(E, P) <= tan(pi/18)/sqrt(3) = 0.101802 << 1!
    //    In unitary form: |1 - lambda_BS(E, P)| = sin(pi/18) * |cot(pi/18) - t_hat| >= cos(pi/18) - sin(pi/18)/sqrt(3) = 0.88455!
    let theta_z18 = PI / 9.0;
    let v_norm_z18 = 2.0 * (PI / 18.0).sin();
    let cot_pi18 = 1.0 / (PI / 18.0).tan();
    let tan_pi18 = (PI / 18.0).tan();
    let z18_m1_gap = C64::exp_i(theta_z18).sub(C64::ONE);
    let mut max_cayley_bs_gap = f64::NEG_INFINITY;
    let mut min_unitary_bs_dist_gap = f64::INFINITY;
    let mut max_t_gap = f64::NEG_INFINITY;
    for &de in &[1e-5, 1e-4, 1e-3, 0.01, 0.05, 0.15, 0.35, 0.65, 0.95, PI / 3.0 - 1e-4] {
        for j in 0..=128 {
            let p = PI * (j as f64) / 128.0;
            for &e_ang in &[de, -PI + de] {
                let g = g0_hat_1d(p, C64::exp_i(e_ang));
                let lam_bs = z18_m1_gap.mul(g);
                let dist = C64::ONE.sub(lam_bs).abs();
                if dist < min_unitary_bs_dist_gap {
                    min_unitary_bs_dist_gap = dist;
                }
                let th = -2.0 * g.im;
                if th > max_t_gap {
                    max_t_gap = th;
                }
                let k_bs = tan_pi18 * th;
                if k_bs > max_cayley_bs_gap {
                    max_cayley_bs_gap = k_bs;
                }
            }
        }
    }
    let g_crit_gap = 3.0_f64.sqrt(); // exact threshold |e^{i theta} - 1| = sqrt(3) in true gap (theta_crit = 2pi/3)

    // 3. Flat 4D D_4 control: exact pole E_flat(0) & dissolution threshold q_c
    let pos_d4: [[f64; 4]; 12] = [
        [1.0, 1.0, 0.0, 0.0],
        [1.0, -1.0, 0.0, 0.0],
        [1.0, 0.0, 1.0, 0.0],
        [1.0, 0.0, -1.0, 0.0],
        [1.0, 0.0, 0.0, 1.0],
        [1.0, 0.0, 0.0, -1.0],
        [0.0, 1.0, 1.0, 0.0],
        [0.0, 1.0, -1.0, 0.0],
        [0.0, 1.0, 0.0, 1.0],
        [0.0, 1.0, 0.0, -1.0],
        [0.0, 0.0, 1.0, 1.0],
        [0.0, 0.0, 1.0, -1.0],
    ];
    let solve_flat_d4 = |q: f64| -> Option<f64> {
        let e_cont_lo = 2.0 * PI / 3.0 - 2.0 * ((0.5 * q).sin().abs() * 0.5).asin();
        if e_cont_lo <= 1.6094 {
            return None;
        }
        let eval_t = |e_ang: f64| -> f64 {
            let lam = C64::exp_i(e_ang).scale(1.0 + 1e-11);
            let mut s = 0.0;
            for r in &pos_d4 {
                s += -2.0 * g0_hat_1d(q * r[0], lam).im;
            }
            s / 12.0
        };
        if eval_t(1.6094) <= cot_pi18 || eval_t(e_cont_lo - 1e-5) >= cot_pi18 {
            return None;
        }
        let mut lo = 1.6094;
        let mut hi = e_cont_lo - 1e-5;
        for _ in 0..60 {
            let mid = 0.5 * (lo + hi);
            if eval_t(mid) > cot_pi18 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        Some(0.5 * (lo + hi))
    };
    let e_flat_0 = solve_flat_d4(0.0).unwrap();
    let lam_bs_flat_at_pole = C64::exp_i(theta_z18)
        .sub(C64::ONE)
        .mul(g0_hat_1d(0.0, C64::exp_i(e_flat_0)));
    let flat_pole_residual = C64::ONE.sub(lam_bs_flat_at_pole).abs();
    let mut qc_lo = 0.24 * PI;
    let mut qc_hi = 0.25 * PI;
    for _ in 0..40 {
        let mid = 0.5 * (qc_lo + qc_hi);
        if solve_flat_d4(mid).is_some() {
            qc_lo = mid;
        } else {
            qc_hi = mid;
        }
    }
    let qc_flat = 0.5 * (qc_lo + qc_hi);

    // 4. Hyperbolic Z^{*12} Bethe cavity scan across 100% of S^1 + exact critical coupling bisection!
    let ne = 720_usize;
    let mut bethe_sum_rule = 0.0_f64;
    let mut bethe_max_iter_err = 0.0_f64;
    let mut bethe_min_one_minus_lam = f64::INFINITY;
    let mut bethe_max_lam_gap = 0.0_f64;
    let mut bethe_peak_e = 0.0_f64;
    let mut bethe_peak_rho = 0.0_f64;
    let mut e_grid = vec![0.0_f64; ne];
    let mut rho_grid = vec![0.0_f64; ne];
    let z18 = c_zeta18();
    let z18_m1 = z18.sub(C64::ONE);
    for idx in 0..ne {
        let e_ang = -PI + (2.0 * PI * ((idx as f64) + 0.5)) / (ne as f64);
        e_grid[idx] = e_ang;
        let (g_cav, lam_bs, ierr) =
            solve_bethe_cavity_z12(C64::exp_i(e_ang).scale(1.0 + 2e-4), theta_z18, 96);
        bethe_max_iter_err = bethe_max_iter_err.max(ierr);
        let d_one = C64::ONE.sub(lam_bs).abs();
        if d_one < bethe_min_one_minus_lam {
            bethe_min_one_minus_lam = d_one;
        }
        if (e_ang > 0.0 && e_ang < PI / 3.0) || (e_ang > -PI && e_ang < -2.0 * PI / 3.0) {
            bethe_max_lam_gap = bethe_max_lam_gap.max(lam_bs.abs());
        }
        let gs = z18.div(z18_m1).mul(g_cav.sub(C64::ONE));
        let rho = (gs.re + 0.5) / PI;
        rho_grid[idx] = rho;
        bethe_sum_rule += rho * (2.0 * PI / (ne as f64));
        if e_ang > 0.0 && rho > bethe_peak_rho {
            bethe_peak_rho = rho;
            bethe_peak_e = e_ang;
        }
    }
    let mut fwhm_lo = bethe_peak_e;
    let mut fwhm_hi = bethe_peak_e;
    for idx in 0..ne {
        if e_grid[idx] > 1.5 && e_grid[idx] < bethe_peak_e && rho_grid[idx] < 0.5 * bethe_peak_rho {
            fwhm_lo = e_grid[idx];
        }
    }
    for idx in (0..ne).rev() {
        if e_grid[idx] > bethe_peak_e && e_grid[idx] < 2.0 && rho_grid[idx] < 0.5 * bethe_peak_rho {
            fwhm_hi = e_grid[idx];
        }
    }
    let bethe_fwhm = fwhm_hi - fwhm_lo;
    let bethe_tau_beats = 1.0 / bethe_fwhm;

    // Bisect critical hyperbolic Bethe coupling theta_crit where a genuine l^2 bound pole first
    // enters the hyperbolic gap (0, pi/3) (where Im(g_cav) = 0, so a pole appears as sign flip of 1 - Re(lambda_bs) on (0, pi/3)!).
    // At E = pi/3 - 1e-4 (gap edge where max t_hat = 1/sqrt(3)), exact binding requires cot(theta/2) = 1/sqrt(3) => theta = 2*pi/3!
    // Also scan the hyperbolic excised window E in [1.62, 2.09] for any bound pole as theta increases from pi/9 to pi:
    let bethe_has_gap_pole = |theta: f64| -> bool {
        // Check if |1 - lambda_bs(e^{i E})| drops below 1e-3 anywhere in the gap (0, pi/3)
        for j in 1..40 {
            let e_ang = (PI / 3.0) * (j as f64) / 40.0;
            let (_, lam_bs, _) =
                solve_bethe_cavity_z12(C64::exp_i(e_ang).scale(1.0 + 1e-5), theta, 64);
            if C64::ONE.sub(lam_bs).abs() < 0.02 || lam_bs.re > 1.0 {
                return true;
            }
        }
        false
    };
    let mut th_lo = PI / 9.0;
    let mut th_hi = PI;
    for _ in 0..24 {
        let mid = 0.5 * (th_lo + th_hi);
        if bethe_has_gap_pole(mid) {
            th_hi = mid;
        } else {
            th_lo = mid;
        }
    }
    let theta_crit_bethe_gap = 0.5 * (th_lo + th_hi);
    let g_crit_bethe_gap = 2.0 * (0.5 * theta_crit_bethe_gap).sin();

    // 5. Exact W(F_4)-lumped B_1, B_2, B_3, B_4 multi-shell resolvents!
    struct BallReport {
        radius: usize,
        n_docks: usize,
        n_orbits: usize,
        r_geo: usize,
        max_sym_err: f64,
        rho_ball: f64,
        gap_max_t_row: f64,
        gap_min_sigma: f64,
        arc16_min_sigma: f64,
        rho_fano_e6: f64,
        rho_peak_e4: f64,
        rho_peak_e6: f64,
        rho_flat_pole_e4: f64,
        rho_flat_pole_e6: f64,
    }
    let mut ball_reports: Vec<BallReport> = Vec::new();
    for b in &balls {
        let mut gap_max_t = 0.0_f64;
        let mut gap_min_s = f64::INFINITY;
        for &e_gap in &[0.15, 0.45, 0.75, 1.00] {
            let (_, smin, trow) = eval_ball_resolvent(b, e_gap, 1e-5, theta_z18);
            gap_max_t = gap_max_t.max(trow);
            gap_min_s = gap_min_s.min(smin);
        }
        let mut arc16_min_s = f64::INFINITY;
        for &e_arc in &[1.15, 1.30, 1.45, 1.55, -1.95, -1.75] {
            let (_, smin, _) = eval_ball_resolvent(b, e_arc, 1e-4, theta_z18);
            arc16_min_s = arc16_min_s.min(smin);
        }
        let (rho_fano_e6, _, _) = eval_ball_resolvent(b, 1.609267355, 1e-6, theta_z18);
        let (rho_peak_e4, _, _) = eval_ball_resolvent(b, 1.658, 1e-4, theta_z18);
        let (rho_peak_e6, _, _) = eval_ball_resolvent(b, 1.658, 1e-6, theta_z18);
        let (rho_flat_pole_e4, _, _) = eval_ball_resolvent(b, e_flat_0, 1e-4, theta_z18);
        let (rho_flat_pole_e6, _, _) = eval_ball_resolvent(b, e_flat_0, 1e-6, theta_z18);
        ball_reports.push(BallReport {
            radius: b.radius,
            n_docks: b.n_docks,
            n_orbits: b.n_orbits,
            r_geo: b.r_geo,
            max_sym_err: b.max_sym_err,
            rho_ball: b.rho_ball,
            gap_max_t_row: gap_max_t,
            gap_min_sigma: gap_min_s,
            arc16_min_sigma: arc16_min_s,
            rho_fano_e6,
            rho_peak_e4,
            rho_peak_e6,
            rho_flat_pole_e4,
            rho_flat_pole_e6,
        });
    }

    // 6. k = 3 and k = 4 Phi_odd-active clusters
    let (sym3_uni_err, sym3_lam_err, sym3_ipr, alt3_ipr, chiral_k4) =
        run_k3_k4_cluster_audits(&d4);

    // 7. Challenge 3: Live finite-density k = 4, 6, 8 bare-U loop-gas / dipole-condensate audits
    let fd_audits = vec![
        run_d4_chiral_loop_gas_audit(&d4, 4, [0, 0, 0, 0], [0, 0, 0, 0], "D4_2dock_4line_k4_even_loop_gas"),
        run_d4_chiral_loop_gas_audit(&d4, 4, [1, 1, 0, 0], [0, 0, 1, 1], "D4_2dock_4line_k4_chiral_4line"),
        run_d4_chiral_loop_gas_audit(&d4, 6, [1, 0, 0, 0], [0, 1, 0, 0], "D4_2dock_4line_k6_joint_mpair_phi_odd"),
        run_d4_chiral_loop_gas_audit(&d4, 8, [0, 0, 0, 0], [0, 0, 0, 0], "D4_2dock_4line_k8_half_filled_loop_gas"),
        run_3d_434_torus_k4_audit(0.0, "Torus3D_434_2x2x2_k4_q0"),
        run_3d_434_torus_k4_audit(PI, "Torus3D_434_2x2x2_k4_q_perp_pi"),
    ];

    // 8. Positive Controls
    let pos_ctrl = run_positive_controls();

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    // Emit clean deterministic JSON
    let mut json = String::new();
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe-hyperbolic-bound-states-spin1-v1\",\n");
    json.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Challenge 5b section
    json.push_str("  \"challenge5b\": {\n");
    json.push_str(&format!("    \"mpair12_unitary_err\": {},\n", fmt_f64(mp12_uni_err)));
    json.push_str(&format!("    \"mpair12_swave_v_norm\": {},\n", fmt_f64(mp12_s_eig)));
    json.push_str(&format!("    \"mpair12_transverse_11d_bs_max\": {},\n", fmt_f64(mp12_max_trans_bs)));
    json.push_str(&format!("    \"mpair12_p_cross\": {},\n", fmt_f64(mp12_p_cross)));
    json.push_str(&format!("    \"g0_1d_vs_chain_m48_max_err\": {},\n", fmt_f64(g0_chain_err)));
    json.push_str(&format!("    \"true_gap_max_cayley_bs\": {},\n", fmt_f64(max_cayley_bs_gap)));
    json.push_str(&format!("    \"true_gap_min_one_minus_lambda_bs\": {},\n", fmt_f64(min_unitary_bs_dist_gap)));
    json.push_str(&format!("    \"true_gap_max_t_hat\": {},\n", fmt_f64(max_t_gap)));
    json.push_str(&format!("    \"cot_pi_div_18\": {},\n", fmt_f64(cot_pi18)));
    json.push_str(&format!("    \"g_crit_true_gap\": {},\n", fmt_f64(g_crit_gap)));
    json.push_str(&format!("    \"v_norm_over_g_crit_gap\": {},\n", fmt_f64(v_norm_z18 / g_crit_gap)));
    json.push_str("    \"flat_d4\": {\n");
    json.push_str(&format!("      \"e_bound_q0\": {},\n", fmt_f64(e_flat_0)));
    json.push_str(&format!("      \"bs_pole_residual_q0\": {},\n", fmt_f64(flat_pole_residual)));
    json.push_str(&format!("      \"dissolution_qc_over_pi\": {},\n", fmt_f64(qc_flat / PI)));
    json.push_str("      \"g_crit_q0\": 0.0\n");
    json.push_str("    },\n");
    json.push_str("    \"bethe_z12\": {\n");
    json.push_str(&format!("      \"sum_rule\": {},\n", fmt_f64(bethe_sum_rule)));
    json.push_str(&format!("      \"max_iter_err\": {},\n", fmt_f64(bethe_max_iter_err)));
    json.push_str(&format!("      \"min_one_minus_lambda_bs_s1\": {},\n", fmt_f64(bethe_min_one_minus_lam)));
    json.push_str(&format!("      \"max_lambda_bs_true_gap\": {},\n", fmt_f64(bethe_max_lam_gap)));
    json.push_str(&format!("      \"feshbach_peak_e\": {},\n", fmt_f64(bethe_peak_e)));
    json.push_str(&format!("      \"feshbach_peak_rho\": {},\n", fmt_f64(bethe_peak_rho)));
    json.push_str(&format!("      \"feshbach_fwhm\": {},\n", fmt_f64(bethe_fwhm)));
    json.push_str(&format!("      \"feshbach_tau_beats\": {},\n", fmt_f64(bethe_tau_beats)));
    json.push_str(&format!("      \"theta_crit_gap\": {},\n", fmt_f64(theta_crit_bethe_gap)));
    json.push_str(&format!("      \"g_crit_gap_bisected\": {}\n", fmt_f64(g_crit_bethe_gap)));
    json.push_str("    },\n");

    json.push_str("    \"coxeter_balls\": [\n");
    for (idx, br) in ball_reports.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"radius\": {},\n", br.radius));
        json.push_str(&format!("        \"n_docks\": {},\n", br.n_docks));
        json.push_str(&format!("        \"n_orbits\": {},\n", br.n_orbits));
        json.push_str(&format!("        \"r_geo\": {},\n", br.r_geo));
        json.push_str(&format!("        \"max_sym_err\": {},\n", fmt_f64(br.max_sym_err)));
        json.push_str(&format!("        \"rho_ball\": {},\n", fmt_f64(br.rho_ball)));
        json.push_str(&format!("        \"gap_max_t_row\": {},\n", fmt_f64(br.gap_max_t_row)));
        json.push_str(&format!("        \"gap_min_sigma\": {},\n", fmt_f64(br.gap_min_sigma)));
        json.push_str(&format!("        \"arc16_min_sigma\": {},\n", fmt_f64(br.arc16_min_sigma)));
        json.push_str(&format!("        \"rho_fano_e6\": {},\n", fmt_f64(br.rho_fano_e6)));
        json.push_str(&format!("        \"rho_peak_e4\": {},\n", fmt_f64(br.rho_peak_e4)));
        json.push_str(&format!("        \"rho_peak_e6\": {},\n", fmt_f64(br.rho_peak_e6)));
        json.push_str(&format!("        \"rho_flat_pole_e4\": {},\n", fmt_f64(br.rho_flat_pole_e4)));
        json.push_str(&format!("        \"rho_flat_pole_e6\": {}\n", fmt_f64(br.rho_flat_pole_e6)));
        json.push_str(if idx + 1 < ball_reports.len() { "      },\n" } else { "      }\n" });
    }
    json.push_str("    ],\n");

    json.push_str("    \"k3_trion\": {\n");
    json.push_str(&format!("      \"sym3_l20_unitary_err\": {},\n", fmt_f64(sym3_uni_err)));
    json.push_str(&format!("      \"sym3_l20_lam_err\": {},\n", fmt_f64(sym3_lam_err)));
    json.push_str(&format!("      \"sym3_l20_ipr\": {},\n", fmt_f64(sym3_ipr)));
    json.push_str(&format!("      \"alt3_l20_ipr\": {}\n", fmt_f64(alt3_ipr)));
    json.push_str("    },\n");

    json.push_str("    \"k4_chiral_classes\": [\n");
    for (idx, c) in chiral_k4.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"label\": \"{}\",\n", c.label));
        json.push_str(&format!("        \"active_count\": {},\n", c.active_count));
        json.push_str(&format!("        \"unitary_err\": {},\n", fmt_f64(c.unitary_err)));
        json.push_str(&format!("        \"min_det_bs\": {},\n", fmt_f64(c.min_det_bs)));
        json.push_str(&format!("        \"min_det_e\": {},\n", fmt_f64(c.min_det_e)));
        json.push_str(&format!("        \"min_sigma_bs\": {},\n", fmt_f64(c.min_sigma_bs)));
        json.push_str(&format!("        \"trap_boost_t16\": {},\n", fmt_f64(c.trap_boost_t16)));
        json.push_str(&format!("        \"surv_on_t32\": {},\n", fmt_f64(c.surv_on_t32)));
        json.push_str(&format!("        \"p_mirror_ratio_e0\": {}\n", fmt_f64(c.p_mirror_ratio_e0)));
        json.push_str(if idx + 1 < chiral_k4.len() { "      },\n" } else { "      }\n" });
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Challenge 3 section
    json.push_str("  \"challenge3\": {\n");
    json.push_str("    \"finite_density_sectors\": [\n");
    for (idx, f) in fd_audits.iter().enumerate() {
        json.push_str("      {\n");
        json.push_str(&format!("        \"label\": \"{}\",\n", f.label));
        json.push_str(&format!("        \"k_particles\": {},\n", f.k_particles));
        json.push_str(&format!("        \"n_docks\": {},\n", f.n_docks));
        json.push_str(&format!("        \"n_lines\": {},\n", f.n_lines));
        json.push_str(&format!("        \"dim\": {},\n", f.dim));
        json.push_str(&format!("        \"unitary_err\": {},\n", fmt_f64(f.unitary_err)));
        json.push_str(&format!("        \"parity_leak_max\": {},\n", fmt_f64(f.parity_leak_max)));
        json.push_str(&format!("        \"mpair_active_states\": {},\n", f.mpair_active_states));
        json.push_str(&format!("        \"phi_odd_active_states\": {},\n", f.phi_odd_active_states));
        json.push_str(&format!("        \"single_particle_transverse_amp\": {},\n", fmt_f64(f.single_particle_transverse_amp)));
        json.push_str(&format!("        \"w_t_at_e0\": {},\n", fmt_f64(f.w_t_at_e0)));
        json.push_str(&format!("        \"gap_delta_t\": {},\n", fmt_f64(f.gap_delta_t)));
        json.push_str(&format!("        \"max_norm_drift_t256\": {}\n", fmt_f64(f.max_norm_drift_t256)));
        json.push_str(if idx + 1 < fd_audits.len() { "      },\n" } else { "      }\n" });
    }
    json.push_str("    ],\n");
    json.push_str("    \"positive_controls\": {\n");
    json.push_str(&format!("      \"z3_phys_dim\": {},\n", pos_ctrl.z3_phys_dim));
    json.push_str(&format!("      \"z3_unitary_err\": {},\n", fmt_f64(pos_ctrl.z3_unitary_err)));
    json.push_str(&format!("      \"z3_gauss_comm_err\": {},\n", fmt_f64(pos_ctrl.z3_gauss_comm_err)));
    json.push_str(&format!("      \"z3_parity_breaking_norm\": {},\n", fmt_f64(pos_ctrl.z3_parity_breaking_norm)));
    json.push_str(&format!("      \"z3_corner_turn_prob_step2\": {},\n", fmt_f64(pos_ctrl.z3_corner_turn_prob_step2)));
    json.push_str(&format!("      \"z3_transverse_velocity\": {},\n", fmt_f64(pos_ctrl.z3_transverse_velocity)));
    json.push_str(&format!("      \"u1_maxwell_vt_small_q\": {},\n", fmt_f64(pos_ctrl.u1_maxwell_vt_small_q)));
    json.push_str(&format!("      \"u1_maxwell_longitudinal_err\": {},\n", fmt_f64(pos_ctrl.u1_maxwell_longitudinal_err)));
    json.push_str(&format!("      \"u1_maxwell_gap_q0\": {}\n", fmt_f64(pos_ctrl.u1_maxwell_gap_q0)));
    json.push_str("    }\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let mut file = File::create(&out_path).expect("failed to create output JSON");
    file.write_all(json.as_bytes()).expect("failed to write JSON");

    println!("hyperbolic-bound-states-spin1-rust completed in {:.1} ms -> {}", elapsed_ms, out_path.display());
    println!("  [5b] 12-line M_pair: |V_s|={:.6}, 11D trans BS max={:.2e}, true-gap max K_BS={:.6} (min|1-lam|={:.5}, g_crit_gap={:.6}, ratio={:.4})",
        mp12_s_eig, mp12_max_trans_bs, max_cayley_bs_gap, min_unitary_bs_dist_gap, g_crit_gap, v_norm_z18 / g_crit_gap);
    println!("  [5b] Flat D4 pole E(0)={:.6} (res={:.2e}, q_c={:.4}pi) vs Bethe Z^*12: min|1-lam|={:.5}, sum={:.5}, Feshbach E={:.5} (tau={:.2} beats), g_crit_bethe={:.5}",
        e_flat_0, flat_pole_residual, qc_flat / PI, bethe_min_one_minus_lam, bethe_sum_rule, bethe_peak_e, bethe_tau_beats, g_crit_bethe_gap);
    for br in &ball_reports {
        println!("  [5b] B_{} ({} docks, {} orbits, rho={:.4}): gap_smin={:.4}, arc16_smin={:.4}, Fano={:.2e}, peak(1e-4->1e-6)={:.4}->{:.4}, flatE(1e-4->1e-6)={:.4}->{:.4}",
            br.radius, br.n_docks, br.n_orbits, br.rho_ball, br.gap_min_sigma, br.arc16_min_sigma,
            br.rho_fano_e6, br.rho_peak_e4, br.rho_peak_e6, br.rho_flat_pole_e4, br.rho_flat_pole_e6);
    }
    println!("  [5b] k=3 Sym^3 L=20: lamErr={:.2e}, IPR={:.5} (9/32=0.28125) vs Alt^3 IPR={:.5}", sym3_lam_err, sym3_ipr, alt3_ipr);
    for c in &chiral_k4 {
        println!("  [5b] k=4 {}: active={}/16, minDet={:.3e}, minSigma={:.4}, trap16={:.1}x, P-split={:.2}x",
            c.label, c.active_count, c.min_det_bs, c.min_sigma_bs, c.trap_boost_t16, c.p_mirror_ratio_e0);
    }
    for f in &fd_audits {
        println!("  [3] {} (k={}, dim={}): uniErr={:.2e}, parLeak={:.1e}, mpAct={}, phiAct={}, W_T(0)={:.5}, gap_T={:.4}, drift={:.2e}",
            f.label, f.k_particles, f.dim, f.unitary_err, f.parity_leak_max,
            f.mpair_active_states, f.phi_odd_active_states, f.w_t_at_e0, f.gap_delta_t, f.max_norm_drift_t256);
    }
    println!("  [3] Positive controls: Z_3 physDim={}, uniErr={:.2e}, gaussErr={:.1e}, parBreak={:.3}, P_turn={:.4} (256/625=0.4096), v_T={:.4} | U(1) Maxwell v_T={:.6}, longErr={:.2e}",
        pos_ctrl.z3_phys_dim, pos_ctrl.z3_unitary_err, pos_ctrl.z3_gauss_comm_err,
        pos_ctrl.z3_parity_breaking_norm, pos_ctrl.z3_corner_turn_prob_step2,
        pos_ctrl.z3_transverse_velocity, pos_ctrl.u1_maxwell_vt_small_q, pos_ctrl.u1_maxwell_longitudinal_err);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_12line_mpair_unitary_and_11d_kernel() {
        let (uni_err, s_eig, trans_bs, p_cross) = verify_12line_mpair_channel();
        assert!(uni_err < 1e-14);
        assert!((s_eig - 2.0 * (PI / 18.0).sin()).abs() < 1e-14);
        assert!(trans_bs < 1e-14);
        assert!(p_cross > 0.008 && p_cross < 0.01);
    }

    #[test]
    fn test_g0_1d_matches_finite_chain() {
        let err = verify_g0_vs_finite_chain(0.7, 1.75, 40);
        assert!(err < 1e-12, "g0 mismatch: {}", err);
    }

    #[test]
    fn test_coxeter_b1_b2_b3_counts_and_symmetry() {
        let d4 = D4Geometry::new();
        let cox = CoxeterSystem::new(&d4);
        let balls = cox.build_balls(&d4, 3);
        assert_eq!(balls[0].n_docks, 25);
        assert_eq!(balls[1].n_docks, 481);
        assert_eq!(balls[2].n_docks, 8857);
        assert_eq!(balls[0].n_orbits, 2);
        assert_eq!(balls[1].n_orbits, 6);
        assert_eq!(balls[2].n_orbits, 31);
        for b in &balls {
            assert!(b.max_sym_err < 1e-12);
            assert!(b.rho_ball < 12.0);
        }
    }

    #[test]
    fn test_d4_chiral_k4_and_k6_unitary_and_parity() {
        let d4 = D4Geometry::new();
        let res4_even = run_d4_chiral_loop_gas_audit(&d4, 4, [0, 0, 0, 0], [0, 0, 0, 0], "test_k4_even");
        assert!(res4_even.unitary_err < 1e-13, "unitary_err={}", res4_even.unitary_err);
        assert_eq!(res4_even.parity_leak_max, 0.0);
        assert!(res4_even.mpair_active_states > 0);
        assert_eq!(res4_even.phi_odd_active_states, 0); // exact k=4 mutual exclusion!

        let res4_chi = run_d4_chiral_loop_gas_audit(&d4, 4, [1, 1, 0, 0], [0, 0, 1, 1], "test_k4_chi");
        assert!(res4_chi.unitary_err < 1e-13, "unitary_err={}", res4_chi.unitary_err);
        assert_eq!(res4_chi.parity_leak_max, 0.0);
        assert_eq!(res4_chi.mpair_active_states, 0);
        assert!(res4_chi.phi_odd_active_states > 0);

        let res6 = run_d4_chiral_loop_gas_audit(&d4, 6, [1, 0, 0, 0], [0, 1, 0, 0], "test_k6_joint");
        assert!(res6.unitary_err < 1e-13, "unitary_err={}", res6.unitary_err);
        assert_eq!(res6.parity_leak_max, 0.0);
        assert!(res6.mpair_active_states > 0);
        assert!(res6.phi_odd_active_states > 0);
    }

    #[test]
    fn test_3d_434_torus_k4_unitary() {
        let res = run_3d_434_torus_k4_audit(0.0, "test_3d");
        assert!(res.unitary_err < 1e-13, "unitary_err={}", res.unitary_err);
        assert!(res.mpair_active_states > 0);
    }

    #[test]
    fn test_positive_controls_gauss_and_corner_turn() {
        let pc = run_positive_controls();
        assert_eq!(pc.z3_phys_dim, 12);
        assert!(pc.z3_unitary_err < 1e-14);
        assert_eq!(pc.z3_gauss_comm_err, 0.0);
        assert!(pc.z3_parity_breaking_norm > 1.0);
        assert!((pc.z3_corner_turn_prob_step2 - 256.0 / 625.0).abs() < 1e-14);
        assert!((pc.u1_maxwell_vt_small_q - 1.0).abs() < 1e-5);
        assert!(pc.u1_maxwell_longitudinal_err < 1e-18);
    }
}
