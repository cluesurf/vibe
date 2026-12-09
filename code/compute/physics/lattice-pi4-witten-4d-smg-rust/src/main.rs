#![forbid(unsafe_code)]
#![deny(warnings)]

use std::f64::consts::PI;
use std::thread;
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
    fn new(re: f64, im: f64) -> Self { Self { re, im } }
    #[inline]
    fn add(self, o: Self) -> Self { Self { re: self.re + o.re, im: self.im + o.im } }
    #[inline]
    fn sub(self, o: Self) -> Self { Self { re: self.re - o.re, im: self.im - o.im } }
    #[inline]
    fn neg(self) -> Self { Self { re: -self.re, im: -self.im } }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
    #[inline]
    fn scale(self, s: f64) -> Self { Self { re: self.re * s, im: self.im * s } }
    #[inline]
    fn conj(self) -> Self { Self { re: self.re, im: -self.im } }
}

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ID: Quat = Quat { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 };
    #[inline]
    fn norm(self) -> f64 {
        (self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3).sqrt()
    }
    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        Self { a0: self.a0 / n, a1: self.a1 / n, a2: self.a2 / n, a3: self.a3 / n }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { a0: self.a0 + o.a0, a1: self.a1 + o.a1, a2: self.a2 + o.a2, a3: self.a3 + o.a3 }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { a0: self.a0 * s, a1: self.a1 * s, a2: self.a2 * s, a3: self.a3 * s }
    }
    #[inline]
    fn conj(self) -> Self {
        Self { a0: self.a0, a1: -self.a1, a2: -self.a2, a3: -self.a3 }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 - self.a2 * o.a3 + self.a3 * o.a2,
            a2: self.a0 * o.a2 + self.a1 * o.a3 + self.a2 * o.a0 - self.a3 * o.a1,
            a3: self.a0 * o.a3 - self.a1 * o.a2 + self.a2 * o.a1 + self.a3 * o.a0,
        }
    }
    #[inline]
    fn from_exp(v: [f64; 3]) -> Self {
        let th = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if th < 1e-12 {
            let s = 1.0 - th * th / 6.0;
            Quat { a0: 1.0 - 0.5 * th * th, a1: s * v[0], a2: s * v[1], a3: s * v[2] }.normalize()
        } else {
            let s = th.sin() / th;
            Quat { a0: th.cos(), a1: s * v[0], a2: s * v[1], a3: s * v[2] }
        }
    }
    #[inline]
    fn geodesic(u0: Quat, u1: Quat, s: f64) -> (Quat, f64) {
        let lin = u0.scale(1.0 - s).add(u1.scale(s));
        let lin_norm = lin.norm();
        let d = u0.conj().mul(u1).normalize();
        let vnorm = (d.a1 * d.a1 + d.a2 * d.a2 + d.a3 * d.a3).sqrt();
        let th = vnorm.atan2(d.a0);
        if vnorm < 1e-13 {
            (u0, lin_norm)
        } else {
            let step = Quat::from_exp([
                s * th * d.a1 / vnorm,
                s * th * d.a2 / vnorm,
                s * th * d.a3 / vnorm,
            ]);
            (u0.mul(step).normalize(), lin_norm)
        }
    }
    #[inline]
    fn to_mat2(self) -> [[C64; 2]; 2] {
        [
            [C64::new(self.a0, self.a3), C64::new(self.a2, self.a1)],
            [C64::new(-self.a2, self.a1), C64::new(self.a0, -self.a3)],
        ]
    }
}

fn tridiag_ql(d: &mut [f64], e_in: &[f64], z_t: &mut [f64], n: usize, need_vecs: bool) {
    let mut e = vec![0.0_f64; n];
    for i in 1..n {
        e[i - 1] = e_in[i];
    }
    e[n - 1] = 0.0;
    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd { break; }
                m += 1;
            }
            if m == l { break; }
            iter += 1;
            if iter > 60 { break; }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;
                if need_vecs {
                    let off0 = i * n;
                    let off1 = (i + 1) * n;
                    for k in 0..n {
                        let z0 = z_t[off0 + k];
                        let z1 = z_t[off1 + k];
                        z_t[off1 + k] = s * z0 + c * z1;
                        z_t[off0 + k] = c * z0 - s * z1;
                    }
                }
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

fn real_symmetric_eig(mat: &[f64], n: usize, need_vecs: bool) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat.to_vec();
    let mut u_store: Vec<Vec<f64>> = Vec::with_capacity(n);
    let mut betas = vec![0.0_f64; n];
    let mut p = vec![0.0_f64; n];
    for k in 0..n.saturating_sub(2) {
        let mut sigma = 0.0_f64;
        for j in (k + 1)..n {
            let x = a[j * n + k];
            sigma += x * x;
        }
        if sigma <= 1e-30 {
            u_store.push(Vec::new());
            betas[k] = 0.0;
            continue;
        }
        let norm = sigma.sqrt();
        let x0 = a[(k + 1) * n + k];
        let sgn = if x0 >= 0.0 { 1.0 } else { -1.0 };
        let m = n - k - 1;
        let mut u = vec![0.0_f64; m];
        u[0] = x0 + sgn * norm;
        for t in 1..m {
            u[t] = a[(k + 1 + t) * n + k];
        }
        let beta = 1.0 / (norm * (norm + x0.abs()));
        betas[k] = beta;
        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let mut s = 0.0_f64;
            for j in 0..m {
                s += a[row_off + j] * u[j];
            }
            p[i] = beta * s;
        }
        let mut u_dot_p = 0.0_f64;
        for i in 0..m { u_dot_p += u[i] * p[i]; }
        let alpha = 0.5 * beta * u_dot_p;
        for i in 0..m { p[i] -= alpha * u[i]; }
        for i in 0..m {
            let row_off = (k + 1 + i) * n + (k + 1);
            let ui = u[i];
            let qi = p[i];
            a[row_off + i] -= 2.0 * ui * qi;
            for j in (i + 1)..m {
                let nv = a[row_off + j] - (ui * p[j] + qi * u[j]);
                a[row_off + j] = nv;
                a[(k + 1 + j) * n + (k + 1 + i)] = nv;
            }
        }
        a[(k + 1) * n + k] = -sgn * norm;
        a[k * n + (k + 1)] = -sgn * norm;
        u_store.push(u);
    }
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];
    if n > 0 { d[0] = a[0]; }
    for i in 1..n {
        d[i] = a[i * n + i];
        e[i] = a[i * n + (i - 1)];
    }
    let mut z_t = if need_vecs {
        let mut z = vec![0.0_f64; n * n];
        for i in 0..n { z[i * n + i] = 1.0; }
        z
    } else {
        Vec::new()
    };
    tridiag_ql(&mut d, &e, &mut z_t, n, need_vecs);
    if need_vecs {
        for k in (0..u_store.len()).rev() {
            let beta = betas[k];
            if beta == 0.0 { continue; }
            let u = &u_store[k];
            let m = u.len();
            let k1 = k + 1;
            for c in 0..n {
                let c_off = c * n + k1;
                let mut dot = 0.0_f64;
                for i in 0..m { dot += u[i] * z_t[c_off + i]; }
                let sc = beta * dot;
                for i in 0..m { z_t[c_off + i] -= sc * u[i]; }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = if need_vecs { vec![0.0_f64; n * n] } else { Vec::new() };
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = d[idx];
        if need_vecs {
            vecs[k * n..(k + 1) * n].copy_from_slice(&z_t[idx * n..(idx + 1) * n]);
        }
    }
    (vals, vecs)
}

fn real_det_sign_and_log(mat: &[f64], n: usize) -> (f64, f64) {
    let mut a = mat.to_vec();
    let mut sign = 1.0_f64;
    let mut log_abs = 0.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v = a[col * n + col].abs();
        for r in (col + 1)..n {
            let v = a[r * n + col].abs();
            if v > max_v { max_v = v; piv = r; }
        }
        if max_v <= 1e-15 { return (0.0, f64::NEG_INFINITY); }
        if piv != col {
            for j in col..n { a.swap(col * n + j, piv * n + j); }
            sign = -sign;
        }
        let d = a[col * n + col];
        if d < 0.0 { sign = -sign; }
        log_abs += d.abs().ln();
        for r in (col + 1)..n {
            let f = a[r * n + col] / d;
            if f == 0.0 { continue; }
            for j in (col + 1)..n {
                a[r * n + j] -= f * a[col * n + j];
            }
        }
    }
    (sign, log_abs)
}

fn build_dirac_gammas_4d() -> [[[C64; 4]; 4]; 5] {
    let mut g = [[[C64::ZERO; 4]; 4]; 5];
    g[0][0][2] = C64::ONE; g[0][1][3] = C64::ONE; g[0][2][0] = C64::ONE; g[0][3][1] = C64::ONE;
    g[1][0][3] = C64::I; g[1][1][2] = C64::I; g[1][2][1] = C64::I.neg(); g[1][3][0] = C64::I.neg();
    g[2][0][3] = C64::ONE; g[2][1][2] = C64::ONE.neg(); g[2][2][1] = C64::ONE.neg(); g[2][3][0] = C64::ONE;
    g[3][0][2] = C64::I; g[3][1][3] = C64::I.neg(); g[3][2][0] = C64::I.neg(); g[3][3][1] = C64::I;
    g[4][0][0] = C64::ONE; g[4][1][1] = C64::ONE; g[4][2][2] = C64::ONE.neg(); g[4][3][3] = C64::ONE.neg();
    g
}

fn build_real_structure_basis_8() -> [[C64; 8]; 8] {
    let s = 1.0 / 2.0_f64.sqrt();
    let mut w = [[C64::ZERO; 8]; 8];
    for blk in 0..2 {
        let o = 4 * blk;
        w[o][o + 1] = C64::new(s, 0.0);
        w[o][o + 2] = C64::new(s, 0.0);
        w[o + 1][o] = C64::new(s, 0.0);
        w[o + 1][o + 3] = C64::new(-s, 0.0);
        w[o + 2][o + 1] = C64::new(0.0, s);
        w[o + 2][o + 2] = C64::new(0.0, -s);
        w[o + 3][o] = C64::new(0.0, s);
        w[o + 3][o + 3] = C64::new(0.0, s);
    }
    w
}

/// Real-analytic Hopf suspension g_W : S^4 -> SU(2) generating pi_4(SU(2)) = Z_2.
/// Maps y_4 = -1 (south pole / torus boundary) to +I, y_4 = +1 (north pole / torus center) to -I,
/// and the equator y_4 = 0 to i (n_H(y_0..y_3) . sigma).
fn hopf_suspension_s4_to_su2(y: [f64; 5]) -> Quat {
    let y4 = y[4].clamp(-1.0, 1.0);
    let a0 = -(0.5 * PI * y4).sin();
    let one_m_y4_sq = 1.0 - y4 * y4;
    let f = if one_m_y4_sq < 1e-10 {
        let eps = 1.0 - y4.abs();
        (PI / 4.0) * (1.0 + 0.5 * eps)
    } else {
        (0.5 * PI * y4).cos() / one_m_y4_sq
    };
    let n1 = 2.0 * (y[0] * y[2] + y[1] * y[3]);
    let n2 = 2.0 * (y[1] * y[2] - y[0] * y[3]);
    let n3 = y[0] * y[0] + y[1] * y[1] - y[2] * y[2] - y[3] * y[3];
    Quat { a0, a1: f * n1, a2: f * n2, a3: f * n3 }.normalize()
}

/// Smooth degree-1 map T^4 -> S^4 collapsing r >= r_cut to the south pole y_4 = -1,
/// sending the torus center c to the north pole y_4 = +1.
fn torus_to_s4(x: [usize; 4], dims: [usize; 4], center: [f64; 4], r_cut: f64) -> [f64; 5] {
    let mut d = [0.0_f64; 4];
    for mu in 0..4 {
        let l = dims[mu] as f64;
        let mut dm = (x[mu] as f64) - center[mu];
        while dm > 0.5 * l { dm -= l; }
        while dm <= -0.5 * l { dm += l; }
        d[mu] = dm;
    }
    let r = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]).sqrt();
    if r >= r_cut {
        return [0.0, 0.0, 0.0, 0.0, -1.0];
    }
    if r < 1e-14 {
        return [0.0, 0.0, 0.0, 0.0, 1.0];
    }
    let th = PI * (r / r_cut);
    let s = th.sin() / r;
    [d[0] * s, d[1] * s, d[2] * s, d[3] * s, th.cos()]
}

fn d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for &sa in &[-1, 1] {
                for &sb in &[-1, 1] {
                    let mut r = [0_i32; 4];
                    r[mu] = sa; r[nu] = sb;
                    roots.push(r);
                }
            }
        }
    }
    roots
}

struct D4Torus {
    dims: [usize; 4],
    sites: Vec<[usize; 4]>,
    site_of: Vec<Option<usize>>,
}

impl D4Torus {
    fn new(dims: [usize; 4]) -> Self {
        let total = dims[0] * dims[1] * dims[2] * dims[3];
        let mut sites = Vec::with_capacity(total / 2);
        let mut site_of = vec![None; total];
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let idx = Self::ambient_idx(dims, [x0, x1, x2, x3]);
                            site_of[idx] = Some(sites.len());
                            sites.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        Self { dims, sites, site_of }
    }
    fn ambient_idx(dims: [usize; 4], x: [usize; 4]) -> usize {
        ((x[0] * dims[1] + x[1]) * dims[2] + x[2]) * dims[3] + x[3]
    }
    fn shift_vec(&self, x: [usize; 4], e: [i32; 4]) -> [usize; 4] {
        let mut y = [0; 4];
        for mu in 0..4 {
            let l = self.dims[mu] as i32;
            y[mu] = ((x[mu] as i32 + e[mu]).rem_euclid(l)) as usize;
        }
        y
    }
    fn site_index(&self, x: [usize; 4]) -> usize {
        self.site_of[Self::ambient_idx(self.dims, x)].unwrap()
    }
}

fn build_d4_hw_real_direct(
    torus: &D4Torus,
    d4_links: &[Vec<Quat>], // [site_idx][24]
    ap_dir: usize,
    r_wilson: f64,
    m0: f64,
    gammas: &[[[C64; 4]; 4]; 5],
    w8: &[[C64; 8]; 8],
) -> Vec<f64> {
    let ns = torus.sites.len();
    let n = 8 * ns;
    let roots = d4_roots();
    let mut rmat = vec![0.0_f64; n * n];
    // Precompute 8x8 real block for diagonal: gamma_5 * (2 r - m0)
    let diag_val = 2.0 * r_wilson - m0;
    for s in 0..ns {
        for a in 0..8 {
            let g5 = if a < 4 { 1.0 } else { -1.0 };
            rmat[(8 * s + a) * n + (8 * s + a)] = g5 * diag_val;
        }
    }
    for (sx, &x) in torus.sites.iter().enumerate() {
        for (ri, &e) in roots.iter().enumerate() {
            let y = torus.shift_vec(x, e);
            let sy = torus.site_index(y);
            let next = (x[ap_dir] as i32) + e[ap_dir];
            let bc = if next < 0 || next >= (torus.dims[ap_dir] as i32) { -1.0 } else { 1.0 };
            let u2 = d4_links[sx][ri].to_mat2();
            // Build 8x8 complex block H_blk = gamma_5 * ((g.e - r)/12 * bc) otimes u2
            let mut blk = [[C64::ZERO; 8]; 8];
            for a in 0..4 {
                let g5 = if a < 2 { 1.0 } else { -1.0 };
                for b in 0..4 {
                    let mut ge = C64::ZERO;
                    for mu in 0..4 {
                        if e[mu] != 0 {
                            ge = ge.add(gammas[mu][a][b].scale(e[mu] as f64));
                        }
                    }
                    let w_ab = if a == b { ge.sub(C64::new(r_wilson, 0.0)) } else { ge };
                    if w_ab.re == 0.0 && w_ab.im == 0.0 { continue; }
                    let pref = w_ab.scale(g5 * bc / 12.0);
                    for ca in 0..2 {
                        for cb in 0..2 {
                            blk[2 * a + ca][2 * b + cb] = pref.mul(u2[ca][cb]);
                        }
                    }
                }
            }
            // Transform 8x8 block by W_8 * blk * W_8^dag
            for a in 0..8 {
                for b in 0..8 {
                    let mut acc = C64::ZERO;
                    for p in 0..8 {
                        let wap = w8[a][p];
                        if wap.re == 0.0 && wap.im == 0.0 { continue; }
                        for q in 0..8 {
                            let wbq = w8[b][q];
                            if wbq.re == 0.0 && wbq.im == 0.0 { continue; }
                            acc = acc.add(wap.mul(blk[p][q]).mul(wbq.conj()));
                        }
                    }
                    debug_assert!(acc.im.abs() < 1e-12);
                    rmat[(8 * sx + a) * n + (8 * sy + b)] += acc.re;
                }
            }
        }
    }
    rmat
}

fn main() {
    let t0 = Instant::now();
    let gammas = build_dirac_gammas_4d();
    let w8 = build_real_structure_basis_8();
    let dims = [4, 4, 4, 4];
    let torus = D4Torus::new(dims);
    let ns = torus.sites.len();
    let n = 8 * ns;
    let roots = d4_roots();
    println!("D4 torus {:?}: ns={}, dim={}", dims, ns, n);

    for &(label, power, center, r_cut, m0) in &[
        ("g_W (center 2, r=2.0, m0=1.0)", 1_u32, [2.0, 2.0, 2.0, 2.0], 2.0, 1.0),
        ("g_W (center 1.5, r=2.2, m0=1.0)", 1_u32, [1.5, 1.5, 1.5, 1.5], 2.2, 1.0),
        ("g_W (center 1.5, r=2.2, m0=1.4)", 1_u32, [1.5, 1.5, 1.5, 1.5], 2.2, 1.4),
        ("g_W^2 (center 1.5, r=2.2, m0=1.0)", 2_u32, [1.5, 1.5, 1.5, 1.5], 2.2, 1.0),
        ("g_W (center 1.5, r=2.0, m0=0.0)", 1_u32, [1.5, 1.5, 1.5, 1.5], 2.0, 0.0),
    ] {
        // Compute g_site on D4 sites
        let g_sites: Vec<Quat> = torus.sites.iter().map(|&x| {
            let y = torus_to_s4(x, dims, center, r_cut);
            let g1 = hopf_suspension_s4_to_su2(y);
            let mut acc = Quat::ID;
            for _ in 0..power { acc = acc.mul(g1).normalize(); }
            acc
        }).collect();

        // Check max spatial variation of g_sites
        let mut max_g_diff = 0.0_f64;
        for &g in &g_sites {
            let dm = [
                g.a0 - g_sites[0].a0,
                g.a1 - g_sites[0].a1,
                g.a2 - g_sites[0].a2,
                g.a3 - g_sites[0].a3,
            ];
            let f = (2.0 * (dm[0]*dm[0] + dm[1]*dm[1] + dm[2]*dm[2] + dm[3]*dm[3])).sqrt();
            max_g_diff = max_g_diff.max(f);
        }

        // Build base links U0 = I and gauge-transformed links U1 = g(x) U0 g(y)^dag on D4 edges
        let mut u0 = vec![vec![Quat::ID; 24]; ns];
        let mut u1 = vec![vec![Quat::ID; 24]; ns];
        let mut min_lin_norm_half = f64::INFINITY;
        for (sx, &x) in torus.sites.iter().enumerate() {
            for (ri, &e) in roots.iter().enumerate() {
                let y = torus.shift_vec(x, e);
                let sy = torus.site_index(y);
                u0[sx][ri] = Quat::ID;
                u1[sx][ri] = g_sites[sx].mul(u0[sx][ri]).mul(g_sites[sy].conj()).normalize();
                let (_, ln) = Quat::geodesic(u0[sx][ri], u1[sx][ri], 0.5);
                min_lin_norm_half = min_lin_norm_half.min(ln);
            }
        }

        // Scan s in [0, 1] with M = 8 steps in parallel
        let m_steps = 8_usize;
        let step_results: Vec<(usize, Vec<f64>, Vec<f64>)> = thread::scope(|sc| {
            let mut hs = Vec::new();
            for step in 0..=m_steps {
                let s = (step as f64) / (m_steps as f64);
                let u0_r = &u0;
                let u1_r = &u1;
                let torus_r = &torus;
                hs.push(sc.spawn(move || {
                    let mut us = vec![vec![Quat::ID; 24]; ns];
                    for sx in 0..ns {
                        for ri in 0..24 {
                            us[sx][ri] = Quat::geodesic(u0_r[sx][ri], u1_r[sx][ri], s).0;
                        }
                    }
                    let rmat = build_d4_hw_real_direct(torus_r, &us, 0, 1.0, m0, &gammas, &w8);
                    let (eigs, vecs) = real_symmetric_eig(&rmat, n, m0 > 0.0);
                    (step, eigs, vecs)
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).collect()
        });

        let mut min_abs_hw = f64::INFINITY;
        let mut n_negs = Vec::new();
        for (_, eigs, _) in &step_results {
            let me = eigs.iter().map(|v| v.abs()).fold(f64::INFINITY, f64::min);
            min_abs_hw = min_abs_hw.min(me);
            n_negs.push(eigs.iter().filter(|&&v| v < 0.0).count());
        }

        if m0 > 0.0 {
            let k0 = n_negs[0];
            let all_same_k = n_negs.iter().all(|&k| k == k0);
            let mut hol = 1.0_f64;
            if all_same_k {
                for step in 0..m_steps {
                    let v0 = &step_results[step].2;
                    let v1 = &step_results[step + 1].2;
                    let mut ov = vec![0.0_f64; k0 * k0];
                    for i in 0..k0 {
                        let vi = &v0[i * n..(i + 1) * n];
                        for j in 0..k0 {
                            let vj = &v1[j * n..(j + 1) * n];
                            let mut acc = 0.0;
                            for r in 0..n { acc += vi[r] * vj[r]; }
                            ov[i * k0 + j] = acc;
                        }
                    }
                    let (sg, _) = real_det_sign_and_log(&ov, k0);
                    hol *= sg;
                }
                // Apply G_W to V(0) in real basis: G_W_real = W_8 (I_4 otimes g_W(x)) W_8^dag
                let v0 = &step_results[0].2;
                let v1 = &step_results[m_steps].2;
                let mut gv0 = vec![0.0_f64; k0 * n];
                for sx in 0..ns {
                    let g2 = g_sites[sx].to_mat2();
                    let mut g_blk = [[C64::ZERO; 8]; 8];
                    for a in 0..4 {
                        for ca in 0..2 {
                            for cb in 0..2 {
                                g_blk[2 * a + ca][2 * a + cb] = g2[ca][cb];
                            }
                        }
                    }
                    let mut gr = [[0.0_f64; 8]; 8];
                    for a in 0..8 {
                        for b in 0..8 {
                            let mut acc = C64::ZERO;
                            for p in 0..8 {
                                let wap = w8[a][p];
                                if wap.re == 0.0 && wap.im == 0.0 { continue; }
                                for q in 0..8 {
                                    let wbq = w8[b][q];
                                    if wbq.re == 0.0 && wbq.im == 0.0 { continue; }
                                    acc = acc.add(wap.mul(g_blk[p][q]).mul(wbq.conj()));
                                }
                            }
                            gr[a][b] = acc.re;
                        }
                    }
                    for i in 0..k0 {
                        for a in 0..8 {
                            let mut s = 0.0;
                            for b in 0..8 {
                                s += gr[a][b] * v0[i * n + 8 * sx + b];
                            }
                            gv0[i * n + 8 * sx + a] = s;
                        }
                    }
                }
                let mut ov_end = vec![0.0_f64; k0 * k0];
                for i in 0..k0 {
                    let vi = &v1[i * n..(i + 1) * n];
                    for j in 0..k0 {
                        let vj = &gv0[j * n..(j + 1) * n];
                        let mut acc = 0.0;
                        for r in 0..n { acc += vi[r] * vj[r]; }
                        ov_end[i * k0 + j] = acc;
                    }
                }
                let (sg_end, ld_end) = real_det_sign_and_log(&ov_end, k0);
                hol *= sg_end;
                println!(
                    "{label}: max_g_diff={max_g_diff:.4}, min_lin_norm={min_lin_norm_half:.4}, min|HW|={min_abs_hw:.4}, k0={k0}, n_negs={n_negs:?}, det(O_Witten)={hol:+.0}, log|det_end|={ld_end:.2e}"
                );
            } else {
                println!(
                    "{label}: max_g_diff={max_g_diff:.4}, min_lin_norm={min_lin_norm_half:.4}, min|HW|={min_abs_hw:.4}, n_negs={n_negs:?} (H_W CROSSED ZERO!)"
                );
            }
        } else {
            println!(
                "{label}: max_g_diff={max_g_diff:.4}, min_lin_norm={min_lin_norm_half:.4}, min|HW|={min_abs_hw:.4}, n_negs={n_negs:?}"
            );
        }
    }
    println!("Elapsed: {:.2} s", t0.elapsed().as_secs_f64());
}
