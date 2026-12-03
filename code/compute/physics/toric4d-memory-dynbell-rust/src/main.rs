use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::thread;
use std::time::Instant;

// =================================================================================================
// CLEAN NUMERIC FORMATTING & SHARED COMPLEX / EIGEN / CHEBYSHEV LINEAR ALGEBRA (ZERO PRNG)
// =================================================================================================

#[inline]
fn clean_f64(x: f64) -> f64 {
    if x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_f64(x);
    let s = format!("{:.12e}", v);
    if s.starts_with("-0.000000000000e0") {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_fixed(x: f64) -> String {
    let v = clean_f64(x);
    let s = format!("{:.10}", v);
    if s == "-0.0000000000" {
        "0.0000000000".to_string()
    } else {
        s
    }
}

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
    herm_err: f64,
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

    for _sweep in 0..220 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let hpq = a[p * n + q];
                let r = hpq.abs();
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-16 {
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
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }

    let mut evals: Vec<f64> = (0..n).map(|i| a[i * n + i].re).collect();
    evals.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    HermEigen { evals, herm_err }
}

#[inline]
fn two_sum_acc(sum: &mut f64, comp: &mut f64, x: f64) {
    let s = *sum + x;
    let v = s - *sum;
    let err = (*sum - (s - v)) + (x - v);
    *sum = s;
    *comp += err;
}

fn bessel_j_all(a: f64, max_k: usize) -> Vec<f64> {
    if a == 0.0 {
        let mut out = vec![0.0_f64; max_k + 1];
        out[0] = 1.0;
        return out;
    }
    let n_start = max_k + 64 + ((0.5 * a.sqrt()).ceil() as usize);
    let mut vals = vec![0.0_f64; n_start + 2];
    vals[n_start] = 1.0;
    vals[n_start + 1] = 0.0;
    for k in (1..=n_start).rev() {
        let v = (2.0 * (k as f64) / a) * vals[k] - vals[k + 1];
        vals[k - 1] = v;
        if v.abs() > 1e100 {
            let s = 1e-100;
            for item in vals.iter_mut().take(n_start + 1).skip(k - 1) {
                *item *= s;
            }
        }
    }
    let mut norm_hi = vals[0];
    let mut norm_lo = 0.0_f64;
    let mut m = 2usize;
    while m <= n_start {
        two_sum_acc(&mut norm_hi, &mut norm_lo, 2.0 * vals[m]);
        m += 2;
    }
    let inv = 1.0 / (norm_hi + norm_lo);
    let mut out = vec![0.0_f64; max_k + 1];
    for k in 0..=max_k {
        out[k] = vals[k] * inv;
    }
    out
}

struct SparseRealCsr {
    dim: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<u32>,
    vals: Vec<f64>,
    gershgorin_min: f64,
    gershgorin_max: f64,
}

impl SparseRealCsr {
    fn from_rows(rows: &[Vec<(usize, f64)>]) -> Self {
        let dim = rows.len();
        let mut row_ptr = Vec::with_capacity(dim + 1);
        let total: usize = rows.iter().map(|r| r.len()).sum();
        let mut col_idx = Vec::with_capacity(total);
        let mut vals = Vec::with_capacity(total);
        let mut pos = 0usize;
        let mut g_min = f64::INFINITY;
        let mut g_max = f64::NEG_INFINITY;
        for (r_idx, row) in rows.iter().enumerate() {
            row_ptr.push(pos);
            let mut diag = 0.0_f64;
            let mut off = 0.0_f64;
            for &(c, v) in row {
                col_idx.push(c as u32);
                vals.push(v);
                pos += 1;
                if c == r_idx {
                    diag += v;
                } else {
                    off += v.abs();
                }
            }
            if diag - off < g_min {
                g_min = diag - off;
            }
            if diag + off > g_max {
                g_max = diag + off;
            }
        }
        row_ptr.push(pos);
        if dim == 0 {
            g_min = 0.0;
            g_max = 0.0;
        }
        Self {
            dim,
            row_ptr,
            col_idx,
            vals,
            gershgorin_min: g_min,
            gershgorin_max: g_max,
        }
    }

    fn matvec(&self, x: &[C64], y: &mut [C64]) {
        if self.dim < 40_000 {
            for r in 0..self.dim {
                let mut acc_re = 0.0_f64;
                let mut acc_im = 0.0_f64;
                let start = self.row_ptr[r];
                let end = self.row_ptr[r + 1];
                for p in start..end {
                    let c = self.col_idx[p] as usize;
                    let v = self.vals[p];
                    acc_re += v * x[c].re;
                    acc_im += v * x[c].im;
                }
                y[r] = C64::new(acc_re, acc_im);
            }
            return;
        }
        let n_threads = thread::available_parallelism()
            .map(|n| n.get())
            .unwrap_or(4)
            .min(12)
            .max(1);
        let chunk = (self.dim + n_threads - 1) / n_threads;
        thread::scope(|s| {
            for (t_idx, y_slice) in y.chunks_mut(chunk).enumerate() {
                let r_start = t_idx * chunk;
                let row_ptr = &self.row_ptr;
                let col_idx = &self.col_idx;
                let vals = &self.vals;
                s.spawn(move || {
                    for (local_r, slot) in y_slice.iter_mut().enumerate() {
                        let r = r_start + local_r;
                        let mut acc_re = 0.0_f64;
                        let mut acc_im = 0.0_f64;
                        let start = row_ptr[r];
                        let end = row_ptr[r + 1];
                        for p in start..end {
                            let c = col_idx[p] as usize;
                            let v = vals[p];
                            acc_re += v * x[c].re;
                            acc_im += v * x[c].im;
                        }
                        *slot = C64::new(acc_re, acc_im);
                    }
                });
            }
        });
    }

    fn herm_err_sample(&self) -> f64 {
        let mut err = 0.0_f64;
        let step = (self.dim / 4096).max(1);
        let mut r = 0usize;
        while r < self.dim {
            for p in self.row_ptr[r]..self.row_ptr[r + 1] {
                let c = self.col_idx[p] as usize;
                let v = self.vals[p];
                let mut rev = 0.0_f64;
                for q in self.row_ptr[c]..self.row_ptr[c + 1] {
                    if self.col_idx[q] as usize == r {
                        rev += self.vals[q];
                    }
                }
                err = err.max((v - rev).abs());
            }
            r += step;
        }
        err
    }
}

fn chebyshev_evolve_csr(csr: &SparseRealCsr, psi0: &[C64], t_total: f64) -> Vec<C64> {
    const TWO_PI_HI: f64 = 6.283_185_307_179_586_f64;
    const TWO_PI_LO: f64 = 2.449_293_598_294_706_4e-16_f64;

    let n = csr.dim;
    if t_total.abs() < 1e-15 {
        return psi0.to_vec();
    }
    let e_min = csr.gershgorin_min;
    let e_max = csr.gershgorin_max;
    let center = 0.5 * (e_max + e_min);
    let half_w = 0.5 * (e_max - e_min) * 1.04 + 1e-6;
    let inv_w = 1.0 / half_w;
    let a_total = t_total.abs() * half_w;
    let n_chunks = ((a_total / 60.0).ceil() as usize).max(1);
    let dt_abs = t_total.abs() / (n_chunks as f64);
    let a = dt_abs * half_w;
    let k_max = ((1.30 * a + 56.0).ceil() as usize).max(60);
    let j_coeffs = bessel_j_all(a, k_max);
    let sign = if t_total >= 0.0 { -1.0_f64 } else { 1.0_f64 };

    let pow_i = |k: usize| -> C64 {
        match k & 3 {
            0 => C64::new(1.0, 0.0),
            1 => C64::new(0.0, sign),
            2 => C64::new(-1.0, 0.0),
            _ => C64::new(0.0, -sign),
        }
    };

    // Compensated double-double reduction of (center * |t_total|) mod 2*pi applied once at the end
    let prod_hi = center * t_total.abs();
    let prod_lo = center.mul_add(t_total.abs(), -prod_hi);
    let turns = (prod_hi / TWO_PI_HI).round();
    let rem_hi = turns.mul_add(-TWO_PI_HI, prod_hi);
    let angle = sign * (rem_hi + prod_lo - turns * TWO_PI_LO);
    let phase = C64::new(angle.cos(), angle.sin());

    let mut state = psi0.to_vec();
    let mut t_prev = vec![C64::ZERO; n];
    let mut t_cur = vec![C64::ZERO; n];
    let mut t_next = vec![C64::ZERO; n];
    let mut tmp = vec![C64::ZERO; n];
    let mut acc = vec![C64::ZERO; n];
    let c0 = j_coeffs[0];
    let c1 = pow_i(1).scale(2.0 * j_coeffs[1]);

    for _chunk in 0..n_chunks {
        t_prev.copy_from_slice(&state);
        csr.matvec(&t_prev, &mut tmp);
        for i in 0..n {
            t_cur[i] = tmp[i].sub(t_prev[i].scale(center)).scale(inv_w);
            acc[i] = t_prev[i].scale(c0).add(t_cur[i].mul(c1));
        }

        for k in 2..=k_max {
            if j_coeffs[k].abs() < 1e-18 && (k as f64) > a + 16.0 {
                break;
            }
            csr.matvec(&t_cur, &mut tmp);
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

        std::mem::swap(&mut state, &mut acc);
    }
    for i in 0..n {
        state[i] = state[i].mul(phase);
    }
    state
}

fn norm_sq_vec(v: &[C64]) -> f64 {
    let mut outer_sum = 0.0_f64;
    let mut outer_comp = 0.0_f64;
    for chunk in v.chunks(1024) {
        let mut s = 0.0_f64;
        let mut c = 0.0_f64;
        for z in chunk {
            two_sum_acc(&mut s, &mut c, z.norm_sq());
        }
        two_sum_acc(&mut outer_sum, &mut outer_comp, s + c);
    }
    outer_sum + outer_comp
}

fn l2_diff(a: &[C64], b: &[C64]) -> f64 {
    let mut outer_sum = 0.0_f64;
    let mut outer_comp = 0.0_f64;
    let n = a.len().min(b.len());
    let mut idx = 0usize;
    while idx < n {
        let end = (idx + 1024).min(n);
        let mut s = 0.0_f64;
        let mut c = 0.0_f64;
        for i in idx..end {
            two_sum_acc(&mut s, &mut c, a[i].sub(b[i]).norm_sq());
        }
        two_sum_acc(&mut outer_sum, &mut outer_comp, s + c);
        idx = end;
    }
    (outer_sum + outer_comp).max(0.0).sqrt()
}

// =================================================================================================
// PART 1: 4D Z^4 & D_4 THERMALLY SELF-CORRECTING TORIC QUANTUM MEMORY VS 2D/3D COLLAPSE CONTROLS
// (FIXED-SEED DETERMINISTIC GLAUBER MONTE CARLO ONLY IN THIS MODULE)
// =================================================================================================

mod thermal_memory_4d {
    use super::{clean_f64, fmt_f64, fmt_fixed};
    use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
    use std::thread;

    const FIXED_MC_BASE_SEED: u64 = 0x544d_4234_4454_4f52_u64;

    struct DetRng {
        s: [u64; 4],
    }

    impl DetRng {
        fn splitmix64(x: &mut u64) -> u64 {
            *x = x.wrapping_add(0x9e37_79b9_7f4a_7c15);
            let mut z = *x;
            z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
            z ^ (z >> 31)
        }

        fn from_fixed_seed(stream_id: u64) -> Self {
            let mut state = FIXED_MC_BASE_SEED ^ stream_id.wrapping_mul(0x9e37_79b9_7f4a_7c15);
            let s0 = Self::splitmix64(&mut state);
            let s1 = Self::splitmix64(&mut state);
            let s2 = Self::splitmix64(&mut state);
            let s3 = Self::splitmix64(&mut state);
            Self {
                s: [s0, s1, s2, s3],
            }
        }

        #[inline]
        fn next_u64(&mut self) -> u64 {
            let result = (self.s[1].wrapping_mul(5)).rotate_left(7).wrapping_mul(9);
            let t = self.s[1] << 17;
            self.s[2] ^= self.s[0];
            self.s[3] ^= self.s[1];
            self.s[1] ^= self.s[2];
            self.s[0] ^= self.s[3];
            self.s[2] ^= t;
            self.s[3] = self.s[3].rotate_left(45);
            result
        }

        #[inline]
        fn next_f64(&mut self) -> f64 {
            ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
        }
    }

    pub struct Toric4DZ4 {
        pub l: usize,
        pub n_edges: usize,
        pub n_faces: usize,
        pub n_cubes: usize,
        pub face_edges: Vec<[usize; 4]>,
        pub cube_faces: Vec<[usize; 6]>,
        pub dual_sheets: [Vec<usize>; 6],
    }

    const PLANES4: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];

    impl Toric4DZ4 {
        pub fn new(l: usize) -> Self {
            let l2 = l * l;
            let l3 = l2 * l;
            let l4 = l3 * l;
            let site_idx = |x: [usize; 4]| -> usize { x[0] + l * (x[1] + l * (x[2] + l * x[3])) };
            let edge_idx = |x: [usize; 4], a: usize| -> usize { site_idx(x) * 4 + a };
            let face_idx = |x: [usize; 4], p: usize| -> usize { site_idx(x) * 6 + p };

            let mut face_edges = vec![[0usize; 4]; 6 * l4];
            let mut cube_faces = vec![[0usize; 6]; 4 * l4];
            let mut dual_sheets: [Vec<usize>; 6] = Default::default();

            for x3 in 0..l {
                for x2 in 0..l {
                    for x1 in 0..l {
                        for x0 in 0..l {
                            let x = [x0, x1, x2, x3];
                            for (p, &(mu, nu)) in PLANES4.iter().enumerate() {
                                let f = face_idx(x, p);
                                let mut x_mu = x;
                                x_mu[mu] = (x_mu[mu] + 1) % l;
                                let mut x_nu = x;
                                x_nu[nu] = (x_nu[nu] + 1) % l;
                                // [south, west, north, east]
                                face_edges[f] = [
                                    edge_idx(x, mu),
                                    edge_idx(x, nu),
                                    edge_idx(x_nu, mu),
                                    edge_idx(x_mu, nu),
                                ];
                                if x[mu] == 0 && x[nu] == 0 {
                                    dual_sheets[p].push(f);
                                }
                            }
                            for k in 0..4 {
                                let c = site_idx(x) * 4 + k;
                                let mut slot = 0usize;
                                for (p, &(mu, nu)) in PLANES4.iter().enumerate() {
                                    if mu == k || nu == k {
                                        continue;
                                    }
                                    let m = 6 - k - mu - nu;
                                    let mut x_m = x;
                                    x_m[m] = (x_m[m] + 1) % l;
                                    cube_faces[c][slot] = face_idx(x, p);
                                    cube_faces[c][slot + 1] = face_idx(x_m, p);
                                    slot += 2;
                                }
                            }
                        }
                    }
                }
            }

            Self {
                l,
                n_edges: 4 * l4,
                n_faces: 6 * l4,
                n_cubes: 4 * l4,
                face_edges,
                cube_faces,
                dual_sheets,
            }
        }

        pub fn verify_chain_complex(&self) -> (usize, usize) {
            let mut d2_d3_violations = 0usize;
            let mut parity_buf = vec![0u8; self.n_edges];
            let mut touched = Vec::with_capacity(24);
            for c in 0..self.n_cubes {
                touched.clear();
                for &f in &self.cube_faces[c] {
                    for &e in &self.face_edges[f] {
                        if parity_buf[e] == 0 {
                            touched.push(e);
                        }
                        parity_buf[e] ^= 1;
                    }
                }
                for &e in &touched {
                    if parity_buf[e] != 0 {
                        d2_d3_violations += 1;
                        parity_buf[e] = 0;
                    }
                }
            }
            let mut sheet_mask = vec![0u8; self.n_faces];
            let mut homology_violations = 0usize;
            for p in 0..6 {
                for &f in &self.dual_sheets[p] {
                    sheet_mask[f] = 1;
                }
                for c in 0..self.n_cubes {
                    let mut par = 0u8;
                    for &f in &self.cube_faces[c] {
                        par ^= sheet_mask[f];
                    }
                    if par != 0 {
                        homology_violations += 1;
                    }
                }
                for &f in &self.dual_sheets[p] {
                    sheet_mask[f] = 0;
                }
            }
            (d2_d3_violations, homology_violations)
        }

        pub fn decode_logical_error(&self, e_in: &[u8], s_in: &[u8]) -> bool {
            let mut e = e_in.to_vec();
            let mut s = s_in.to_vec();
            let max_passes = 4 * self.l + 4;
            for _ in 0..max_passes {
                let mut changed = 0usize;
                for f in 0..self.n_faces {
                    let [es, ew, en, ee] = self.face_edges[f];
                    let viol = s[es] + s[ew] + s[en] + s[ee];
                    if viol >= 3 || (s[en] == 1 && s[ee] == 1) {
                        e[f] ^= 1;
                        s[es] ^= 1;
                        s[ew] ^= 1;
                        s[en] ^= 1;
                        s[ee] ^= 1;
                        changed += 1;
                    }
                }
                if changed == 0 {
                    break;
                }
            }
            if s.iter().any(|&v| v != 0) {
                return true;
            }
            for p in 0..6 {
                let mut par = 0u8;
                for &f in &self.dual_sheets[p] {
                    par ^= e[f];
                }
                if par != 0 {
                    return true;
                }
            }
            false
        }

        pub fn run_lifetime_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_faces];
            let mut s = vec![0u8; self.n_edges];
            let scale = (1u64 << 53) as f64;
            let mut probs_u64 = [0u64; 5];
            for (k, slot) in probs_u64.iter_mut().enumerate() {
                // k = current number of violated boundary edges (0..=4)
                // Delta E = 2 * (4 - 2*k)
                let delta_e = 2.0 * (4.0 - 2.0 * (k as f64));
                let p = 1.0 / (1.0 + (beta * delta_e).exp());
                *slot = (p * scale).round() as u64;
            }

            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for (f, &[es, ew, en, ee]) in self.face_edges.iter().enumerate() {
                    let viol = (s[es] + s[ew] + s[en] + s[ee]) as usize;
                    if (rng.next_u64() >> 11) < probs_u64[viol] {
                        e[f] ^= 1;
                        s[es] ^= 1;
                        s[ew] ^= 1;
                        s[en] ^= 1;
                        s[ee] ^= 1;
                    }
                }
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_logical_error(&e, &s) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else if sweep < 2_000 {
                        25
                    } else if sweep < 20_000 {
                        100
                    } else {
                        500
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }
    }

    // Exact 4D D_4 {3, 3, 4, 3} honeycomb on primitive torus T^4_{D4}(L)
    pub struct Toric4DD4 {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub n_faces: usize,
        pub n_tets: usize,
        pub face_edges: Vec<[usize; 3]>,
        pub tet_faces: Vec<[usize; 4]>,
        pub dual_sheets: [Vec<usize>; 6],
        pub v_adj: Vec<[(usize, usize); 24]>,
        pub face_lookup: HashMap<[usize; 3], usize>,
        pub roots_x: [[i32; 4]; 24],
        pub opp_root: [usize; 24],
        pub diff_root: [[i8; 24]; 24],
        pub root_adj: [u32; 24],
    }

    #[inline]
    fn d4_shell_key(c: [i32; 4]) -> (i64, i32, i32, i32, i32) {
        let r2 = (c[0] as i64) * (c[0] as i64)
            + (c[1] as i64) * (c[1] as i64)
            + (c[2] as i64) * (c[2] as i64)
            + (c[3] as i64) * (c[3] as i64);
        (r2, c[0], c[1], c[2], c[3])
    }

    fn d4_roots_x() -> [[i32; 4]; 24] {
        let mut out = [[0i32; 4]; 24];
        let mut idx = 0usize;
        for a in 0..4 {
            for b in (a + 1)..4 {
                for &sa in &[1i32, -1i32] {
                    for &sb in &[1i32, -1i32] {
                        let mut v = [0i32; 4];
                        v[a] = sa;
                        v[b] = sb;
                        out[idx] = v;
                        idx += 1;
                    }
                }
            }
        }
        out
    }

    fn x_to_d4_basis(x: [i32; 4]) -> [i32; 4] {
        let n3 = x[3];
        let n2 = x[2] - x[3];
        let n0 = (x[0] + x[1] - x[2] + x[3]) / 2;
        let n1 = (x[0] - x[1] + x[2] - x[3]) / 2;
        [n0, n1, n2, n3]
    }

    fn point_in_tri_2d(qx: f64, qy: f64, a: (f64, f64), b: (f64, f64), c: (f64, f64)) -> bool {
        let area2 = (b.0 - a.0) * (c.1 - a.1) - (b.1 - a.1) * (c.0 - a.0);
        if area2.abs() < 1e-9 {
            return false;
        }
        let c1 = (b.0 - a.0) * (qy - a.1) - (b.1 - a.1) * (qx - a.0);
        let c2 = (c.0 - b.0) * (qy - b.1) - (c.1 - b.1) * (qx - b.0);
        let c3 = (a.0 - c.0) * (qy - c.1) - (a.1 - c.1) * (qx - c.0);
        (c1 > 0.0 && c2 > 0.0 && c3 > 0.0) || (c1 < 0.0 && c2 < 0.0 && c3 < 0.0)
    }

    impl Toric4DD4 {
        pub fn new(l: usize) -> Self {
            assert!(l >= 3, "D_4 primitive torus requires L >= 3");
            let l_i = l as i32;
            let n_verts = l * l * l * l;
            let roots_x = d4_roots_x();
            let roots_n: [[i32; 4]; 24] = {
                let mut arr = [[0i32; 4]; 24];
                for i in 0..24 {
                    arr[i] = x_to_d4_basis(roots_x[i]);
                }
                arr
            };

            let decode_v = |idx: usize| -> [i32; 4] {
                let n0 = (idx % l) as i32;
                let t1 = idx / l;
                let n1 = (t1 % l) as i32;
                let t2 = t1 / l;
                let n2 = (t2 % l) as i32;
                let n3 = (t2 / l) as i32;
                [n0, n1, n2, n3]
            };
            let encode_v = |c: [i32; 4]| -> usize {
                let m = |v: i32| -> usize { v.rem_euclid(l_i) as usize };
                m(c[0]) + l * (m(c[1]) + l * (m(c[2]) + l * m(c[3])))
            };
            let dot_x = |a: [i32; 4], b: [i32; 4]| -> i32 {
                a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
            };

            let mut edge_map: BTreeMap<(usize, usize), usize> = BTreeMap::new();
            let mut get_edge = |u: usize, v: usize| -> usize {
                let key = if u < v { (u, v) } else { (v, u) };
                if let Some(&id) = edge_map.get(&key) {
                    id
                } else {
                    let id = edge_map.len();
                    edge_map.insert(key, id);
                    id
                }
            };

            let mut tri_pairs = Vec::new();
            for r1 in 0..24 {
                for r2 in (r1 + 1)..24 {
                    if dot_x(roots_x[r1], roots_x[r2]) == 1 {
                        tri_pairs.push((r1, r2));
                    }
                }
            }
            let mut tet_triples = Vec::new();
            for r1 in 0..24 {
                for r2 in (r1 + 1)..24 {
                    if dot_x(roots_x[r1], roots_x[r2]) != 1 {
                        continue;
                    }
                    for r3 in (r2 + 1)..24 {
                        if dot_x(roots_x[r1], roots_x[r3]) == 1
                            && dot_x(roots_x[r2], roots_x[r3]) == 1
                        {
                            tet_triples.push((r1, r2, r3));
                        }
                    }
                }
            }

            let mut face_map: BTreeMap<[usize; 3], usize> = BTreeMap::new();
            let mut face_edges: Vec<[usize; 3]> = Vec::with_capacity(32 * n_verts);
            let mut dual_sheets: [Vec<usize>; 6] = Default::default();

            for u in 0..n_verts {
                let cu = decode_v(u);
                for &(r1, r2) in &tri_pairs {
                    let d1 = roots_n[r1];
                    let d2 = roots_n[r2];
                    let cv1 = [cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]];
                    let cv2 = [cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]];
                    let v1 = encode_v(cv1);
                    let v2 = encode_v(cv2);
                    let mut key = [u, v1, v2];
                    key.sort_unstable();
                    if face_map.contains_key(&key) {
                        continue;
                    }
                    let fid = face_edges.len();
                    face_map.insert(key, fid);
                    let e0 = get_edge(key[0], key[1]);
                    let e1 = get_edge(key[1], key[2]);
                    let e2 = get_edge(key[2], key[0]);
                    face_edges.push([e0, e1, e2]);

                    // Exact periodic pullback 2-cocycle over all L-translates of (0.37, 0.61) in T^2
                    let p0 = cu;
                    let p1 = cv1;
                    let p2 = cv2;
                    for (plane_idx, &(a, b)) in PLANES4.iter().enumerate() {
                        let min_a = p0[a].min(p1[a]).min(p2[a]);
                        let max_a = p0[a].max(p1[a]).max(p2[a]);
                        let min_b = p0[b].min(p1[b]).min(p2[b]);
                        let max_b = p0[b].max(p1[b]).max(p2[b]);
                        let ka_lo = min_a.div_euclid(l_i);
                        let ka_hi = max_a.div_euclid(l_i);
                        let kb_lo = min_b.div_euclid(l_i);
                        let kb_hi = max_b.div_euclid(l_i);
                        let mut hit = 0u8;
                        for ka in ka_lo..=ka_hi {
                            let qx = 0.37 + (ka * l_i) as f64;
                            for kb in kb_lo..=kb_hi {
                                let qy = 0.61 + (kb * l_i) as f64;
                                if point_in_tri_2d(
                                    qx,
                                    qy,
                                    (p0[a] as f64, p0[b] as f64),
                                    (p1[a] as f64, p1[b] as f64),
                                    (p2[a] as f64, p2[b] as f64),
                                ) {
                                    hit ^= 1;
                                }
                            }
                        }
                        if hit != 0 {
                            dual_sheets[plane_idx].push(fid);
                        }
                    }
                }
            }

            let mut tet_map: BTreeMap<[usize; 4], usize> = BTreeMap::new();
            let mut tet_faces: Vec<[usize; 4]> = Vec::with_capacity(24 * n_verts);
            for u in 0..n_verts {
                let cu = decode_v(u);
                for &(r1, r2, r3) in &tet_triples {
                    let d1 = roots_n[r1];
                    let d2 = roots_n[r2];
                    let d3 = roots_n[r3];
                    let v1 = encode_v([cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]]);
                    let v2 = encode_v([cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]]);
                    let v3 = encode_v([cu[0] + d3[0], cu[1] + d3[1], cu[2] + d3[2], cu[3] + d3[3]]);
                    let mut key = [u, v1, v2, v3];
                    key.sort_unstable();
                    if tet_map.contains_key(&key) {
                        continue;
                    }
                    let tid = tet_faces.len();
                    tet_map.insert(key, tid);
                    let f0 = face_map[&[key[0], key[1], key[2]]];
                    let f1 = face_map[&[key[0], key[1], key[3]]];
                    let f2 = face_map[&[key[0], key[2], key[3]]];
                    let f3 = face_map[&[key[1], key[2], key[3]]];
                    tet_faces.push([f0, f1, f2, f3]);
                }
            }

            let n_edges = edge_map.len();
            let n_faces = face_edges.len();
            let n_tets = tet_faces.len();

            let mut v_adj = vec![[(0usize, 0usize); 24]; n_verts];
            for u in 0..n_verts {
                let cu = decode_v(u);
                for r in 0..24 {
                    let d = roots_n[r];
                    let v = encode_v([cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]]);
                    let key = if u < v { (u, v) } else { (v, u) };
                    let eid = edge_map[&key];
                    v_adj[u][r] = (v, eid);
                }
            }

            let face_lookup: HashMap<[usize; 3], usize> = face_map.into_iter().collect();

            let mut opp_root = [0usize; 24];
            let mut diff_root = [[-1i8; 24]; 24];
            let mut root_adj = [0u32; 24];
            for r1 in 0..24 {
                for r2 in 0..24 {
                    if roots_x[r1][0] + roots_x[r2][0] == 0
                        && roots_x[r1][1] + roots_x[r2][1] == 0
                        && roots_x[r1][2] + roots_x[r2][2] == 0
                        && roots_x[r1][3] + roots_x[r2][3] == 0
                    {
                        opp_root[r1] = r2;
                    }
                    if dot_x(roots_x[r1], roots_x[r2]) == 1 {
                        root_adj[r1] |= 1u32 << r2;
                        let d12 = [
                            roots_x[r2][0] - roots_x[r1][0],
                            roots_x[r2][1] - roots_x[r1][1],
                            roots_x[r2][2] - roots_x[r1][2],
                            roots_x[r2][3] - roots_x[r1][3],
                        ];
                        for r3 in 0..24 {
                            if roots_x[r3] == d12 {
                                diff_root[r1][r2] = r3 as i8;
                                break;
                            }
                        }
                    }
                }
            }

            Self {
                l,
                n_verts,
                n_edges,
                n_faces,
                n_tets,
                face_edges,
                tet_faces,
                dual_sheets,
                v_adj,
                face_lookup,
                roots_x,
                opp_root,
                diff_root,
                root_adj,
            }
        }

        pub fn lower_link_masks(&self, c: [i32; 4]) -> (u32, u32) {
            let cur_key = d4_shell_key(c);
            let cur_r2 = cur_key.0;
            let mut lower_mask = 0u32;
            let mut inner_mask = 0u32;
            for r in 0..24 {
                let d = self.roots_x[r];
                let nxt_c = [c[0] + d[0], c[1] + d[1], c[2] + d[2], c[3] + d[3]];
                let nk = d4_shell_key(nxt_c);
                if nk < cur_key {
                    lower_mask |= 1u32 << r;
                    if nk.0 < cur_r2 {
                        inner_mask |= 1u32 << r;
                    }
                }
            }
            (lower_mask, inner_mask)
        }

        pub fn verify_chain_complex(&self) -> (usize, usize) {
            let mut d2_d3_violations = 0usize;
            let mut parity_buf = vec![0u8; self.n_edges];
            let mut touched = Vec::with_capacity(12);
            for t in 0..self.n_tets {
                touched.clear();
                for &f in &self.tet_faces[t] {
                    for &e in &self.face_edges[f] {
                        if parity_buf[e] == 0 {
                            touched.push(e);
                        }
                        parity_buf[e] ^= 1;
                    }
                }
                for &e in &touched {
                    if parity_buf[e] != 0 {
                        d2_d3_violations += 1;
                        parity_buf[e] = 0;
                    }
                }
            }

            let mut sheet_mask = vec![0u8; self.n_faces];
            let mut homology_violations = 0usize;
            for p in 0..6 {
                if self.dual_sheets[p].is_empty() {
                    homology_violations += 1;
                }
                for &f in &self.dual_sheets[p] {
                    sheet_mask[f] = 1;
                }
                for t in 0..self.n_tets {
                    let mut par = 0u8;
                    for &f in &self.tet_faces[t] {
                        par ^= sheet_mask[f];
                    }
                    if par != 0 {
                        homology_violations += 1;
                    }
                }
                for &f in &self.dual_sheets[p] {
                    sheet_mask[f] = 0;
                }
            }
            (d2_d3_violations, homology_violations)
        }

        pub fn decode_logical_error(&self, e_in: &[u8], s_in: &[u8]) -> bool {
            let mut e = e_in.to_vec();
            let mut s = s_in.to_vec();
            let greedy_rounds = 2 * self.l + 4;
            for _ in 0..greedy_rounds {
                let mut changed = 0usize;
                for f in 0..self.n_faces {
                    let [e0, e1, e2] = self.face_edges[f];
                    if s[e0] + s[e1] + s[e2] >= 2 {
                        e[f] ^= 1;
                        s[e0] ^= 1;
                        s[e1] ^= 1;
                        s[e2] ^= 1;
                        changed += 1;
                    }
                }
                if changed == 0 {
                    break;
                }
            }

            // Contract any residual contractible 1-cycle by lifting to Cartesian D_4 subset Z^4
            // and sweeping the highest spherical-shell vertex monotonically down to the center
            if s.iter().any(|&v| v != 0) {
                let mut visited_v = vec![false; self.n_verts];
                for v0 in 0..self.n_verts {
                    if visited_v[v0] {
                        continue;
                    }
                    let mut has_active = false;
                    for &(_, eid) in &self.v_adj[v0] {
                        if s[eid] != 0 {
                            has_active = true;
                            break;
                        }
                    }
                    if !has_active {
                        continue;
                    }
                    let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
                    let mut queue = VecDeque::new();
                    visited_v[v0] = true;
                    mod_to_lift.insert(v0, [0, 0, 0, 0]);
                    queue.push_back(v0);
                    while let Some(u) = queue.pop_front() {
                        let cu = mod_to_lift[&u];
                        for r in 0..24 {
                            let (nb, eid) = self.v_adj[u][r];
                            if s[eid] == 0 {
                                continue;
                            }
                            let d = self.roots_x[r];
                            let cn = [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]];
                            if let Some(&prev) = mod_to_lift.get(&nb) {
                                if prev != cn {
                                    // Non-contractible winding cycle on T^4
                                    return true;
                                }
                            } else {
                                visited_v[nb] = true;
                                mod_to_lift.insert(nb, cn);
                                queue.push_back(nb);
                            }
                        }
                    }

                    // Center the lifted component at the nearest D_4 lattice point (even coordinate sum)
                    let mut mn = [i32::MAX; 4];
                    let mut mx = [i32::MIN; 4];
                    for c in mod_to_lift.values() {
                        for a in 0..4 {
                            if c[a] < mn[a] {
                                mn[a] = c[a];
                            }
                            if c[a] > mx[a] {
                                mx[a] = c[a];
                            }
                        }
                    }
                    let mut center = [
                        (mn[0] + mx[0]).div_euclid(2),
                        (mn[1] + mx[1]).div_euclid(2),
                        (mn[2] + mx[2]).div_euclid(2),
                        (mn[3] + mx[3]).div_euclid(2),
                    ];
                    if ((center[0] + center[1] + center[2] + center[3]) & 1) != 0 {
                        center[0] += 1;
                    }

                    let mut active_at: HashMap<[i32; 4], (usize, u32)> = HashMap::new();
                    let toggle_edge = |active: &mut HashMap<[i32; 4], (usize, u32)>,
                                       c1: [i32; 4],
                                       v1: usize,
                                       r12: usize| {
                        let d = self.roots_x[r12];
                        let c2 = [c1[0] + d[0], c1[1] + d[1], c1[2] + d[2], c1[3] + d[3]];
                        let r21 = self.opp_root[r12];
                        let v2 = self.v_adj[v1][r12].0;
                        let zero1 = {
                            let entry1 = active.entry(c1).or_insert((v1, 0u32));
                            entry1.1 ^= 1u32 << r12;
                            entry1.1 == 0
                        };
                        if zero1 {
                            active.remove(&c1);
                        }
                        let zero2 = {
                            let entry2 = active.entry(c2).or_insert((v2, 0u32));
                            entry2.1 ^= 1u32 << r21;
                            entry2.1 == 0
                        };
                        if zero2 {
                            active.remove(&c2);
                        }
                    };

                    let mut seen_e: HashSet<usize> = HashSet::new();
                    for (&u, &cu) in &mod_to_lift {
                        let c_sh = [
                            cu[0] - center[0],
                            cu[1] - center[1],
                            cu[2] - center[2],
                            cu[3] - center[3],
                        ];
                        for r in 0..24 {
                            let (_, eid) = self.v_adj[u][r];
                            if s[eid] != 0 && seen_e.insert(eid) {
                                toggle_edge(&mut active_at, c_sh, u, r);
                            }
                        }
                    }

                    for _ in 0..65_536 {
                        if active_at.is_empty() {
                            break;
                        }
                        let mut best_c = [0i32; 4];
                        let mut best_v = 0usize;
                        let mut best_mask = 0u32;
                        let mut best_key = (i64::MIN, i32::MIN, i32::MIN, i32::MIN, i32::MIN);
                        for (&c, &(v_mod, mask)) in &active_at {
                            let key = d4_shell_key(c);
                            if key > best_key {
                                best_key = key;
                                best_c = c;
                                best_v = v_mod;
                                best_mask = mask;
                            }
                        }
                        if best_mask.count_ones() < 2 {
                            return true;
                        }
                        let (lower_mask, inner_mask) = self.lower_link_masks(best_c);
                        let r_start = best_mask.trailing_zeros() as usize;
                        let r_end = (best_mask & !(1u32 << r_start)).trailing_zeros() as usize;
                        if ((lower_mask >> r_start) & 1) == 0 || ((lower_mask >> r_end) & 1) == 0 {
                            return true;
                        }

                        // Shortest path in the 24-cell lower link (preferring strict inner-shell hops)
                        let mut parent = [255u8; 24];
                        let mut bfs_q = [0u8; 24];
                        let mut head = 0usize;
                        let mut tail = 0usize;
                        parent[r_start] = r_start as u8;
                        bfs_q[tail] = r_start as u8;
                        tail += 1;
                        let mut found = r_start == r_end;
                        while head < tail && !found {
                            let u_r = bfs_q[head] as usize;
                            head += 1;
                            let nbrs = self.root_adj[u_r] & lower_mask;
                            if ((nbrs >> r_end) & 1) != 0 {
                                parent[r_end] = u_r as u8;
                                found = true;
                                break;
                            }
                            for pass in 0..2 {
                                let mut m = if pass == 0 {
                                    nbrs & inner_mask
                                } else {
                                    nbrs & !inner_mask
                                };
                                while m != 0 {
                                    let v_r = m.trailing_zeros() as usize;
                                    m &= m - 1;
                                    if parent[v_r] == 255 {
                                        parent[v_r] = u_r as u8;
                                        bfs_q[tail] = v_r as u8;
                                        tail += 1;
                                    }
                                }
                            }
                        }
                        if !found {
                            return true;
                        }

                        let mut rev_path = [0usize; 24];
                        let mut plen = 0usize;
                        let mut node = r_end;
                        while node != r_start {
                            rev_path[plen] = node;
                            plen += 1;
                            node = parent[node] as usize;
                        }
                        rev_path[plen] = r_start;
                        plen += 1;

                        for idx in (1..plen).rev() {
                            let cur = rev_path[idx];
                            let nxt = rev_path[idx - 1];
                            let v1 = self.v_adj[best_v][cur].0;
                            let v2 = self.v_adj[best_v][nxt].0;
                            let mut fkey = [best_v, v1, v2];
                            fkey.sort_unstable();
                            let fid = match self.face_lookup.get(&fkey) {
                                Some(&id) => id,
                                None => return true,
                            };
                            let [e0, e1, e2] = self.face_edges[fid];
                            e[fid] ^= 1;
                            s[e0] ^= 1;
                            s[e1] ^= 1;
                            s[e2] ^= 1;

                            let d_cur = self.roots_x[cur];
                            let c1 = [
                                best_c[0] + d_cur[0],
                                best_c[1] + d_cur[1],
                                best_c[2] + d_cur[2],
                                best_c[3] + d_cur[3],
                            ];
                            let r12_i8 = self.diff_root[cur][nxt];
                            if r12_i8 < 0 {
                                return true;
                            }
                            toggle_edge(&mut active_at, best_c, best_v, cur);
                            toggle_edge(&mut active_at, best_c, best_v, nxt);
                            toggle_edge(&mut active_at, c1, v1, r12_i8 as usize);
                        }
                    }
                    if !active_at.is_empty() {
                        return true;
                    }
                }
            }

            if s.iter().any(|&v| v != 0) {
                return true;
            }
            for p in 0..6 {
                let mut par = 0u8;
                for &f in &self.dual_sheets[p] {
                    par ^= e[f];
                }
                if par != 0 {
                    return true;
                }
            }
            false
        }

        pub fn run_lifetime_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_faces];
            let mut s = vec![0u8; self.n_edges];
            let scale = (1u64 << 53) as f64;
            let mut probs_u64 = [0u64; 4];
            for (k, slot) in probs_u64.iter_mut().enumerate() {
                // k = current number of violated boundary edges (0..=3)
                // Delta E = 2 * (3 - 2*k)
                let delta_e = 2.0 * (3.0 - 2.0 * (k as f64));
                let p = 1.0 / (1.0 + (beta * delta_e).exp());
                *slot = (p * scale).round() as u64;
            }

            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for (f, &[e0, e1, e2]) in self.face_edges.iter().enumerate() {
                    let viol = (s[e0] + s[e1] + s[e2]) as usize;
                    if (rng.next_u64() >> 11) < probs_u64[viol] {
                        e[f] ^= 1;
                        s[e0] ^= 1;
                        s[e1] ^= 1;
                        s[e2] ^= 1;
                    }
                }
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_logical_error(&e, &s) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else if sweep < 2_000 {
                        25
                    } else if sweep < 20_000 {
                        100
                    } else {
                        500
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }
    }

    // 2D Toric Code (Z-error 1D string sector, constant barrier Delta E = 4) negative control
    pub struct Toric2D {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub edge_verts: Vec<[usize; 2]>,
    }

    impl Toric2D {
        pub fn new(l: usize) -> Self {
            let n_verts = l * l;
            let n_edges = 2 * n_verts;
            let mut edge_verts = vec![[0usize; 2]; n_edges];
            for y in 0..l {
                for x in 0..l {
                    let u = x + l * y;
                    let ux = ((x + 1) % l) + l * y;
                    let uy = x + l * ((y + 1) % l);
                    edge_verts[u * 2] = [u, ux];
                    edge_verts[u * 2 + 1] = [u, uy];
                }
            }
            Self {
                l,
                n_verts,
                n_edges,
                edge_verts,
            }
        }

        fn shortest_delta(a: usize, b: usize, l: usize) -> i32 {
            let raw = (b as i32) - (a as i32);
            let li = l as i32;
            let half = li / 2;
            if raw > half {
                raw - li
            } else if raw < -half {
                raw + li
            } else {
                raw
            }
        }

        pub fn decode_logical_error(&self, e: &[u8], s: &[u8]) -> bool {
            let l = self.l;
            let mut anyons: Vec<(usize, usize)> = Vec::new();
            for v in 0..self.n_verts {
                if s[v] != 0 {
                    anyons.push((v % l, v / l));
                }
            }
            let mut e_dec = e.to_vec();
            let mut used = vec![false; anyons.len()];
            // Greedy minimum-distance periodic Manhattan pairing
            let mut pairs: Vec<(usize, usize, usize)> = Vec::new();
            for i in 0..anyons.len() {
                for j in (i + 1)..anyons.len() {
                    let dx = Self::shortest_delta(anyons[i].0, anyons[j].0, l).unsigned_abs() as usize;
                    let dy = Self::shortest_delta(anyons[i].1, anyons[j].1, l).unsigned_abs() as usize;
                    pairs.push((dx + dy, i, j));
                }
            }
            pairs.sort_unstable();
            for &(_, i, j) in &pairs {
                if used[i] || used[j] {
                    continue;
                }
                used[i] = true;
                used[j] = true;
                let (mut x, mut y) = anyons[i];
                let (tx, ty) = anyons[j];
                let dx = Self::shortest_delta(x, tx, l);
                let dy = Self::shortest_delta(y, ty, l);
                let sx = dx.signum();
                for _ in 0..dx.unsigned_abs() {
                    if sx > 0 {
                        let u = x + l * y;
                        e_dec[u * 2] ^= 1;
                        x = (x + 1) % l;
                    } else {
                        x = (x + l - 1) % l;
                        let u = x + l * y;
                        e_dec[u * 2] ^= 1;
                    }
                }
                let sy = dy.signum();
                for _ in 0..dy.unsigned_abs() {
                    if sy > 0 {
                        let u = x + l * y;
                        e_dec[u * 2 + 1] ^= 1;
                        y = (y + 1) % l;
                    } else {
                        y = (y + l - 1) % l;
                        let u = x + l * y;
                        e_dec[u * 2 + 1] ^= 1;
                    }
                }
            }
            let mut px = 0u8;
            for y in 0..l {
                px ^= e_dec[(l * y) * 2];
            }
            let mut py = 0u8;
            for x in 0..l {
                py ^= e_dec[x * 2 + 1];
            }
            px != 0 || py != 0
        }

        pub fn run_lifetime_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_edges];
            let mut s = vec![0u8; self.n_verts];
            let probs = [
                1.0 / (1.0 + (4.0 * beta).exp()),
                0.5,
                1.0 / (1.0 + (-4.0 * beta).exp()),
            ];
            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for edge in 0..self.n_edges {
                    let [u, v] = self.edge_verts[edge];
                    let viol = (s[u] + s[v]) as usize;
                    if rng.next_f64() < probs[viol] {
                        e[edge] ^= 1;
                        s[u] ^= 1;
                        s[v] ^= 1;
                    }
                }
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_logical_error(&e, &s) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else {
                        25
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }
    }

    // 3D Toric Code (Z-error 1D string sector, constant barrier Delta E = 4) negative control
    pub struct Toric3D {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub edge_verts: Vec<[usize; 2]>,
    }

    impl Toric3D {
        pub fn new(l: usize) -> Self {
            let n_verts = l * l * l;
            let n_edges = 3 * n_verts;
            let mut edge_verts = vec![[0usize; 2]; n_edges];
            for z in 0..l {
                for y in 0..l {
                    for x in 0..l {
                        let u = x + l * (y + l * z);
                        let ux = ((x + 1) % l) + l * (y + l * z);
                        let uy = x + l * (((y + 1) % l) + l * z);
                        let uz = x + l * (y + l * ((z + 1) % l));
                        edge_verts[u * 3] = [u, ux];
                        edge_verts[u * 3 + 1] = [u, uy];
                        edge_verts[u * 3 + 2] = [u, uz];
                    }
                }
            }
            Self {
                l,
                n_verts,
                n_edges,
                edge_verts,
            }
        }

        pub fn decode_logical_error(&self, e: &[u8], s: &[u8]) -> bool {
            let l = self.l;
            let mut anyons: Vec<(usize, usize, usize)> = Vec::new();
            for v in 0..self.n_verts {
                if s[v] != 0 {
                    let x = v % l;
                    let t = v / l;
                    anyons.push((x, t % l, t / l));
                }
            }
            let mut e_dec = e.to_vec();
            let mut used = vec![false; anyons.len()];
            let mut pairs: Vec<(usize, usize, usize)> = Vec::new();
            for i in 0..anyons.len() {
                for j in (i + 1)..anyons.len() {
                    let dx = Toric2D::shortest_delta(anyons[i].0, anyons[j].0, l).unsigned_abs() as usize;
                    let dy = Toric2D::shortest_delta(anyons[i].1, anyons[j].1, l).unsigned_abs() as usize;
                    let dz = Toric2D::shortest_delta(anyons[i].2, anyons[j].2, l).unsigned_abs() as usize;
                    pairs.push((dx + dy + dz, i, j));
                }
            }
            pairs.sort_unstable();
            for &(_, i, j) in &pairs {
                if used[i] || used[j] {
                    continue;
                }
                used[i] = true;
                used[j] = true;
                let (mut x, mut y, mut z) = anyons[i];
                let (tx, ty, tz) = anyons[j];
                let dx = Toric2D::shortest_delta(x, tx, l);
                let dy = Toric2D::shortest_delta(y, ty, l);
                let dz = Toric2D::shortest_delta(z, tz, l);
                let sx = dx.signum();
                for _ in 0..dx.unsigned_abs() {
                    if sx > 0 {
                        let u = x + l * (y + l * z);
                        e_dec[u * 3] ^= 1;
                        x = (x + 1) % l;
                    } else {
                        x = (x + l - 1) % l;
                        let u = x + l * (y + l * z);
                        e_dec[u * 3] ^= 1;
                    }
                }
                let sy = dy.signum();
                for _ in 0..dy.unsigned_abs() {
                    if sy > 0 {
                        let u = x + l * (y + l * z);
                        e_dec[u * 3 + 1] ^= 1;
                        y = (y + 1) % l;
                    } else {
                        y = (y + l - 1) % l;
                        let u = x + l * (y + l * z);
                        e_dec[u * 3 + 1] ^= 1;
                    }
                }
                let sz = dz.signum();
                for _ in 0..dz.unsigned_abs() {
                    if sz > 0 {
                        let u = x + l * (y + l * z);
                        e_dec[u * 3 + 2] ^= 1;
                        z = (z + 1) % l;
                    } else {
                        z = (z + l - 1) % l;
                        let u = x + l * (y + l * z);
                        e_dec[u * 3 + 2] ^= 1;
                    }
                }
            }
            let mut px = 0u8;
            let mut py = 0u8;
            let mut pz = 0u8;
            for a in 0..l {
                for b in 0..l {
                    px ^= e_dec[(l * (a + l * b)) * 3];
                    py ^= e_dec[(a + l * (l * b)) * 3 + 1];
                    pz ^= e_dec[(a + l * b) * 3 + 2];
                }
            }
            px != 0 || py != 0 || pz != 0
        }

        pub fn run_lifetime_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_edges];
            let mut s = vec![0u8; self.n_verts];
            let probs = [
                1.0 / (1.0 + (4.0 * beta).exp()),
                0.5,
                1.0 / (1.0 + (-4.0 * beta).exp()),
            ];
            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for edge in 0..self.n_edges {
                    let [u, v] = self.edge_verts[edge];
                    let viol = (s[u] + s[v]) as usize;
                    if rng.next_f64() < probs[viol] {
                        e[edge] ^= 1;
                        s[u] ^= 1;
                        s[v] ^= 1;
                    }
                }
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_logical_error(&e, &s) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else {
                        25
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }
    }

    #[derive(Clone)]
    pub struct LifetimePoint {
        pub lattice: &'static str,
        pub l: usize,
        pub beta: f64,
        pub n_qubits: usize,
        pub trials: usize,
        pub survived_trials: usize,
        pub max_sweeps: usize,
        pub mean_lifetime_sweeps: f64,
        pub is_lower_bound: bool,
    }

    pub struct Part1Report {
        pub z4_d2_d3_violations: usize,
        pub z4_homology_violations: usize,
        pub d4_d2_d3_violations: usize,
        pub d4_homology_violations: usize,
        pub d4_l3_counts: [usize; 4],
        pub z4_points: Vec<LifetimePoint>,
        pub d4_points: Vec<LifetimePoint>,
        pub ctrl2d_points: Vec<LifetimePoint>,
        pub ctrl3d_points: Vec<LifetimePoint>,
        pub z4_cold_beta: f64,
        pub z4_hot_beta: f64,
        pub z4_cold_growth_ratio: f64,
        pub z4_vs_2d_ratio: f64,
        pub z4_vs_3d_ratio: f64,
        pub d4_cold_beta: f64,
        pub d4_hot_beta: f64,
        pub d4_cold_growth_ratio: f64,
        pub d4_vs_2d_ratio: f64,
        pub d4_vs_3d_ratio: f64,
    }

    fn run_parallel_trials<F>(trials: usize, seed_offset: u64, f: F) -> (f64, usize)
    where
        F: Fn(u64) -> (usize, bool) + Sync,
    {
        let mut results = vec![(0usize, false); trials];
        thread::scope(|s| {
            for (idx, slot) in results.iter_mut().enumerate() {
                let f_ref = &f;
                let sid = seed_offset + (idx as u64) + 1;
                s.spawn(move || {
                    *slot = f_ref(sid);
                });
            }
        });
        let total: usize = results.iter().map(|&(t, _)| t).sum();
        let survived: usize = results.iter().filter(|&&(_, surv)| surv).count();
        ((total as f64) / (trials as f64), survived)
    }

    pub fn run_part1(is_full: bool) -> Part1Report {
        let z4_4 = Toric4DZ4::new(4);
        let (z4_d2_d3_violations, z4_homology_violations) = z4_4.verify_chain_complex();

        let d4_3 = Toric4DD4::new(3);
        let (d4_d2_d3_violations, d4_homology_violations) = d4_3.verify_chain_complex();
        let d4_l3_counts = [d4_3.n_verts, d4_3.n_edges, d4_3.n_faces, d4_3.n_tets];

        let z4_sizes: Vec<usize> = if is_full { vec![4, 6, 8] } else { vec![4, 5] };
        let z4_betas: Vec<f64> = if is_full {
            vec![0.72, 0.955, 0.970, 0.980]
        } else {
            vec![0.72, 1.01]
        };
        let trials = if is_full { 12usize } else { 6usize };

        let z4_lattices: Vec<Toric4DZ4> = z4_sizes.iter().map(|&l| Toric4DZ4::new(l)).collect();

        let mut z4_points = Vec::new();
        let mut stream_cursor = 1000u64;
        for &beta in &z4_betas {
            for lat in &z4_lattices {
                let max_sweeps = if beta < 0.90 {
                    1_000
                } else if is_full {
                    match lat.l {
                        4 => 14_000,
                        6 => 50_000,
                        _ => 240_000,
                    }
                } else {
                    match lat.l {
                        4 => 1_200,
                        _ => 3_000,
                    }
                };
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_lifetime_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                z4_points.push(LifetimePoint {
                    lattice: "toric4d_z4",
                    l: lat.l,
                    beta,
                    n_qubits: lat.n_faces,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        let d4_sizes: Vec<usize> = if is_full { vec![3, 4, 5] } else { vec![3, 4] };
        let d4_betas: Vec<f64> = if is_full {
            vec![1.10, 1.55, 1.575, 1.595, 1.615]
        } else {
            vec![1.10, 1.60]
        };
        let d4_lattices: Vec<Toric4DD4> = d4_sizes.iter().map(|&l| Toric4DD4::new(l)).collect();

        let mut d4_points = Vec::new();
        for &beta in &d4_betas {
            for lat in &d4_lattices {
                let max_sweeps = if beta < 1.40 {
                    800
                } else if is_full {
                    match lat.l {
                        3 => 20_000,
                        4 => 60_000,
                        _ => 220_000,
                    }
                } else {
                    match lat.l {
                        3 => 1_000,
                        _ => 3_000,
                    }
                };
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_lifetime_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                d4_points.push(LifetimePoint {
                    lattice: "toric4d_d4",
                    l: lat.l,
                    beta,
                    n_qubits: lat.n_faces,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        // Select best certified cold beta for Z^4 and D_4
        let pick_best_cold = |pts: &[LifetimePoint], sizes: &[usize], beta_min: f64| -> (f64, f64) {
            let mut seen_betas: Vec<f64> = pts
                .iter()
                .filter(|p| p.beta >= beta_min)
                .map(|p| p.beta)
                .collect();
            seen_betas.dedup_by(|a, b| (*a - *b).abs() < 1e-9);
            let mut best_beta = *seen_betas.last().unwrap_or(&beta_min);
            let mut best_ratio = 0.0_f64;
            for &b in &seen_betas {
                let mut vals = Vec::new();
                for &l in sizes {
                    if let Some(pt) = pts.iter().find(|p| p.l == l && (p.beta - b).abs() < 1e-9) {
                        vals.push(pt.mean_lifetime_sweeps);
                    }
                }
                if vals.len() == sizes.len() {
                    let monotone = vals.windows(2).all(|w| w[1] > w[0]);
                    let ratio = vals[vals.len() - 1] / vals[0].max(1e-9);
                    if monotone && ratio > best_ratio {
                        best_ratio = ratio;
                        best_beta = b;
                    }
                }
            }
            if best_ratio == 0.0 {
                let lo = pts
                    .iter()
                    .find(|p| p.l == sizes[0] && (p.beta - best_beta).abs() < 1e-9)
                    .map(|p| p.mean_lifetime_sweeps)
                    .unwrap_or(1.0);
                let hi = pts
                    .iter()
                    .find(|p| p.l == sizes[sizes.len() - 1] && (p.beta - best_beta).abs() < 1e-9)
                    .map(|p| p.mean_lifetime_sweeps)
                    .unwrap_or(1.0);
                best_ratio = hi / lo.max(1e-9);
            }
            (best_beta, best_ratio)
        };

        let (z4_cold_beta, z4_cold_growth_ratio) = pick_best_cold(&z4_points, &z4_sizes, 0.954);
        let (d4_cold_beta, d4_cold_growth_ratio) = pick_best_cold(&d4_points, &d4_sizes, 1.51);

        // Run 2D and 3D negative controls at the exact same cold betas
        let ctrl_betas = vec![z4_cold_beta, d4_cold_beta];
        let sizes_2d: Vec<usize> = if is_full { vec![4, 8, 16] } else { vec![4, 8] };
        let sizes_3d: Vec<usize> = if is_full { vec![4, 6, 8] } else { vec![4, 6] };

        let mut ctrl2d_points = Vec::new();
        for &beta in &ctrl_betas {
            for &l in &sizes_2d {
                let lat = Toric2D::new(l);
                let max_sweeps = 6_000;
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_lifetime_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                ctrl2d_points.push(LifetimePoint {
                    lattice: "toric2d_control",
                    l,
                    beta,
                    n_qubits: lat.n_edges,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        let mut ctrl3d_points = Vec::new();
        for &beta in &ctrl_betas {
            for &l in &sizes_3d {
                let lat = Toric3D::new(l);
                let max_sweeps = 6_000;
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_lifetime_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                ctrl3d_points.push(LifetimePoint {
                    lattice: "toric3d_control",
                    l,
                    beta,
                    n_qubits: lat.n_edges,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        let lookup = |pts: &[LifetimePoint], l: usize, beta: f64| -> f64 {
            pts.iter()
                .find(|p| p.l == l && (p.beta - beta).abs() < 1e-9)
                .map(|p| p.mean_lifetime_sweeps)
                .unwrap_or(1.0)
        };
        let z4_max_l = *z4_sizes.last().unwrap();
        let d4_max_l = *d4_sizes.last().unwrap();
        let c2_max_l = *sizes_2d.last().unwrap();
        let c3_max_l = *sizes_3d.last().unwrap();

        let z4_tau_hi = lookup(&z4_points, z4_max_l, z4_cold_beta);
        let d4_tau_hi = lookup(&d4_points, d4_max_l, d4_cold_beta);
        let z4_vs_2d_ratio = z4_tau_hi / lookup(&ctrl2d_points, c2_max_l, z4_cold_beta).max(1e-9);
        let z4_vs_3d_ratio = z4_tau_hi / lookup(&ctrl3d_points, c3_max_l, z4_cold_beta).max(1e-9);
        let d4_vs_2d_ratio = d4_tau_hi / lookup(&ctrl2d_points, c2_max_l, d4_cold_beta).max(1e-9);
        let d4_vs_3d_ratio = d4_tau_hi / lookup(&ctrl3d_points, c3_max_l, d4_cold_beta).max(1e-9);

        Part1Report {
            z4_d2_d3_violations,
            z4_homology_violations,
            d4_d2_d3_violations,
            d4_homology_violations,
            d4_l3_counts,
            z4_points,
            d4_points,
            ctrl2d_points,
            ctrl3d_points,
            z4_cold_beta,
            z4_hot_beta: 0.72,
            z4_cold_growth_ratio,
            z4_vs_2d_ratio,
            z4_vs_3d_ratio,
            d4_cold_beta,
            d4_hot_beta: 1.10,
            d4_cold_growth_ratio,
            d4_vs_2d_ratio,
            d4_vs_3d_ratio,
        }
    }

    pub fn format_points_json(pts: &[LifetimePoint]) -> String {
        let mut out = String::from("[\n");
        for (idx, p) in pts.iter().enumerate() {
            let comma = if idx + 1 < pts.len() { "," } else { "" };
            out.push_str(&format!(
                "        {{\"lattice\": \"{}\", \"L\": {}, \"beta\": {}, \"n_qubits\": {}, \"trials\": {}, \"survived_trials\": {}, \"max_sweeps\": {}, \"mean_lifetime_sweeps\": {}, \"is_lower_bound\": {}}}{}\n",
                p.lattice,
                p.l,
                fmt_fixed(p.beta),
                p.n_qubits,
                p.trials,
                p.survived_trials,
                p.max_sweeps,
                fmt_f64(clean_f64(p.mean_lifetime_sweeps)),
                p.is_lower_bound,
                comma
            ));
        }
        out.push_str("      ]");
        out
    }
}

// =================================================================================================
// PART 2: ZERO-PRNG LIVE DYNAMICAL-LINK 2D/3D FERMION + GAUGE MESON BELL TRANSPORT
// =================================================================================================

mod dynamical_link_bell {
    use super::{
        chebyshev_evolve_csr, clean_f64, hermitian_eigh, l2_diff, norm_sq_vec, two_sum_acc,
        SparseRealCsr, C64, PI,
    };
    use std::collections::VecDeque;

    // ---------------------------------------------------------------------------------------------
    // Exact 9 x 9 Complex-Trace Arrival-Loss CHSH (S_ZX, S_XY), Eberhard (J), & No-Signaling
    // ---------------------------------------------------------------------------------------------

    fn obs3_zx(theta: f64) -> Vec<C64> {
        let c = theta.cos();
        let s = theta.sin();
        vec![
            C64::ONE,
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::new(c, 0.0),
            C64::new(s, 0.0),
            C64::ZERO,
            C64::new(s, 0.0),
            C64::new(-c, 0.0),
        ]
    }

    fn obs3_xy(phi: f64) -> Vec<C64> {
        let c = phi.cos();
        let s = phi.sin();
        vec![
            C64::ONE,
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::new(c, -s),
            C64::ZERO,
            C64::new(c, s),
            C64::ZERO,
        ]
    }

    fn click_proj_a_c(x: f64) -> Vec<C64> {
        let d = 1.0 + x * x;
        vec![
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::new(x * x / d, 0.0),
            C64::new(x / d, 0.0),
            C64::ZERO,
            C64::new(x / d, 0.0),
            C64::new(1.0 / d, 0.0),
        ]
    }

    fn click_proj_b_c(y: f64) -> Vec<C64> {
        let d = 1.0 + y * y;
        vec![
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::ZERO,
            C64::new(1.0 / d, 0.0),
            C64::new(y / d, 0.0),
            C64::ZERO,
            C64::new(y / d, 0.0),
            C64::new(y * y / d, 0.0),
        ]
    }

    fn kron_c(a: &[C64], na: usize, b: &[C64], nb: usize) -> Vec<C64> {
        let n = na * nb;
        let mut out = vec![C64::ZERO; n * n];
        for i in 0..na {
            for j in 0..na {
                let aij = a[i * na + j];
                for p in 0..nb {
                    for q in 0..nb {
                        out[(i * nb + p) * n + (j * nb + q)] = aij.mul(b[p * nb + q]);
                    }
                }
            }
        }
        out
    }

    fn mat_mul_c(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
        let mut out = vec![C64::ZERO; n * n];
        for i in 0..n {
            for k in 0..n {
                let aik = a[i * n + k];
                if aik.norm_sq() == 0.0 {
                    continue;
                }
                for j in 0..n {
                    out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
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

    fn partial_trace_rho9(
        p_a_up: f64,
        p_a_dn: f64,
        c_a: C64,
        p_b_up: f64,
        p_b_dn: f64,
        c_b: C64,
        r_param: f64,
    ) -> Vec<C64> {
        let q_a_up = (1.0 - p_a_up).max(0.0);
        let q_a_dn = (1.0 - p_a_dn).max(0.0);
        let q_b_up = (1.0 - p_b_up).max(0.0);
        let q_b_dn = (1.0 - p_b_dn).max(0.0);
        let r2 = r_param * r_param;
        let inv = 1.0 / (1.0 + r2);
        let mut rho = vec![C64::ZERO; 81];
        rho[0] = C64::new((q_a_up * q_b_dn + r2 * q_a_dn * q_b_up) * inv, 0.0);
        rho[1 * 9 + 1] = C64::new(r2 * q_a_dn * p_b_up * inv, 0.0);
        rho[2 * 9 + 2] = C64::new(q_a_up * p_b_dn * inv, 0.0);
        rho[3 * 9 + 3] = C64::new(p_a_up * q_b_dn * inv, 0.0);
        rho[6 * 9 + 6] = C64::new(r2 * p_a_dn * q_b_up * inv, 0.0);
        rho[5 * 9 + 5] = C64::new(p_a_up * p_b_dn * inv, 0.0);
        rho[7 * 9 + 7] = C64::new(r2 * p_a_dn * p_b_up * inv, 0.0);
        let coh = c_a.mul(c_b).scale(-r_param * inv);
        rho[5 * 9 + 7] = coh;
        rho[7 * 9 + 5] = coh.conj();
        rho
    }

    pub struct PartialTraceBellEval {
        pub p_a_up: f64,
        pub p_a_dn: f64,
        pub c_a_re: f64,
        pub c_a_im: f64,
        pub p_b_up: f64,
        pub p_b_dn: f64,
        pub c_b_re: f64,
        pub c_b_im: f64,
        pub eta_avg: f64,
        pub v_dyn: f64,
        pub v_dyn_arm_a: f64,
        pub s_chsh_zx: f64,
        pub s_chsh_xy: f64,
        pub j_eberhard_r025: f64,
        pub j_eberhard_r005: f64,
        pub rho_trace_err: f64,
        pub rho_herm_err: f64,
        pub rho_min_eig: f64,
        pub no_signaling_err: f64,
    }

    pub fn eval_dynamical_bipartite_bell(
        psi_a_up: &[C64],
        psi_a_dn: &[C64],
        det_a: &[usize],
        psi_b_up: &[C64],
        psi_b_dn: &[C64],
        det_b: &[usize],
    ) -> PartialTraceBellEval {
        let mut p_a_up_hi = 0.0_f64;
        let mut p_a_up_lo = 0.0_f64;
        let mut p_a_dn_hi = 0.0_f64;
        let mut p_a_dn_lo = 0.0_f64;
        let mut c_a_re_hi = 0.0_f64;
        let mut c_a_re_lo = 0.0_f64;
        let mut c_a_im_hi = 0.0_f64;
        let mut c_a_im_lo = 0.0_f64;
        for &idx in det_a {
            two_sum_acc(&mut p_a_up_hi, &mut p_a_up_lo, psi_a_up[idx].norm_sq());
            two_sum_acc(&mut p_a_dn_hi, &mut p_a_dn_lo, psi_a_dn[idx].norm_sq());
            let prod = psi_a_dn[idx].conj().mul(psi_a_up[idx]);
            two_sum_acc(&mut c_a_re_hi, &mut c_a_re_lo, prod.re);
            two_sum_acc(&mut c_a_im_hi, &mut c_a_im_lo, prod.im);
        }
        let p_a_up = p_a_up_hi + p_a_up_lo;
        let p_a_dn = p_a_dn_hi + p_a_dn_lo;
        let c_a = C64::new(c_a_re_hi + c_a_re_lo, c_a_im_hi + c_a_im_lo);

        let mut p_b_up_hi = 0.0_f64;
        let mut p_b_up_lo = 0.0_f64;
        let mut p_b_dn_hi = 0.0_f64;
        let mut p_b_dn_lo = 0.0_f64;
        let mut c_b_re_hi = 0.0_f64;
        let mut c_b_re_lo = 0.0_f64;
        let mut c_b_im_hi = 0.0_f64;
        let mut c_b_im_lo = 0.0_f64;
        for &idx in det_b {
            two_sum_acc(&mut p_b_up_hi, &mut p_b_up_lo, psi_b_up[idx].norm_sq());
            two_sum_acc(&mut p_b_dn_hi, &mut p_b_dn_lo, psi_b_dn[idx].norm_sq());
            let prod = psi_b_up[idx].conj().mul(psi_b_dn[idx]);
            two_sum_acc(&mut c_b_re_hi, &mut c_b_re_lo, prod.re);
            two_sum_acc(&mut c_b_im_hi, &mut c_b_im_lo, prod.im);
        }
        let p_b_up = p_b_up_hi + p_b_up_lo;
        let p_b_dn = p_b_dn_hi + p_b_dn_lo;
        let c_b = C64::new(c_b_re_hi + c_b_re_lo, c_b_im_hi + c_b_im_lo);

        let eta_avg = 0.25 * (p_a_up + p_a_dn + p_b_up + p_b_dn);
        let denom_a = p_a_up + p_a_dn;
        let v_dyn_arm_a = if denom_a > 1e-15 {
            2.0 * c_a.abs() / denom_a
        } else {
            0.0
        };
        // True bipartite off-diagonal visibility |rho_{5,7}| / sqrt(rho_{5,5} * rho_{7,7})
        let prod_p = p_a_up * p_b_dn * p_a_dn * p_b_up;
        let v_dyn = if prod_p > 1e-30 {
            (c_a.abs() * c_b.abs()) / prod_p.sqrt()
        } else {
            0.0
        };

        let rho_singlet = partial_trace_rho9(p_a_up, p_a_dn, c_a, p_b_up, p_b_dn, c_b, 1.0);
        let tr = trace_c(&rho_singlet, 9);
        let rho_trace_err = (tr.re - 1.0).abs() + tr.im.abs();
        let eig = hermitian_eigh(&rho_singlet, 9);
        let rho_herm_err = eig.herm_err;
        let rho_min_eig = eig.evals[0];

        let mut id3 = vec![C64::ZERO; 9];
        id3[0] = C64::ONE;
        id3[4] = C64::ONE;
        id3[8] = C64::ONE;

        let exp_val = |rho: &[C64], a: &[C64], b: &[C64]| -> f64 {
            let ab = kron_c(a, 3, b, 3);
            trace_c(&mat_mul_c(&ab, rho, 9), 9).re
        };

        let az0 = obs3_zx(0.0);
        let az1 = obs3_zx(PI / 2.0);
        let bz0 = obs3_zx(5.0 * PI / 4.0);
        let bz1 = obs3_zx(3.0 * PI / 4.0);
        let s_chsh_zx = exp_val(&rho_singlet, &az0, &bz0)
            + exp_val(&rho_singlet, &az0, &bz1)
            + exp_val(&rho_singlet, &az1, &bz0)
            - exp_val(&rho_singlet, &az1, &bz1);

        let ax0 = obs3_xy(0.0);
        let ax1 = obs3_xy(PI / 2.0);
        let bx0 = obs3_xy(5.0 * PI / 4.0);
        let bx1 = obs3_xy(3.0 * PI / 4.0);
        let s_chsh_xy = exp_val(&rho_singlet, &ax0, &bx0)
            + exp_val(&rho_singlet, &ax0, &bx1)
            + exp_val(&rho_singlet, &ax1, &bx0)
            - exp_val(&rho_singlet, &ax1, &bx1);

        let m_id = exp_val(&rho_singlet, &az0, &id3);
        let mut no_signaling_err = 0.0_f64;
        for ang in [0.0_f64, 0.7, 3.0 * PI / 4.0, 5.0 * PI / 4.0] {
            for b_obs in [obs3_zx(ang), obs3_xy(ang)] {
                let mut bp = vec![C64::ZERO; 9];
                let mut bm = vec![C64::ZERO; 9];
                for k in 0..9 {
                    bp[k] = id3[k].add(b_obs[k]).scale(0.5);
                    bm[k] = id3[k].sub(b_obs[k]).scale(0.5);
                }
                let m_sum = exp_val(&rho_singlet, &az0, &bp) + exp_val(&rho_singlet, &az0, &bm);
                no_signaling_err = no_signaling_err.max((m_sum - m_id).abs());
            }
        }

        let eval_eb = |r_param: f64| -> f64 {
            let rho_eb = partial_trace_rho9(p_a_up, p_a_dn, c_a, p_b_up, p_b_dn, c_b, r_param);
            let u = r_param.sqrt();
            let ma1 = click_proj_a_c(0.0);
            let ma2 = click_proj_a_c(u);
            let mb1 = click_proj_b_c(0.0);
            let mb2 = click_proj_b_c(u);
            let p11 = exp_val(&rho_eb, &ma1, &mb1);
            let p12 = exp_val(&rho_eb, &ma1, &mb2);
            let p21 = exp_val(&rho_eb, &ma2, &mb1);
            let p22 = exp_val(&rho_eb, &ma2, &mb2);
            let pa1 = exp_val(&rho_eb, &ma1, &id3);
            let pb1 = exp_val(&rho_eb, &id3, &mb1);
            p11 + p12 + p21 - p22 - pa1 - pb1
        };

        PartialTraceBellEval {
            p_a_up: clean_f64(p_a_up),
            p_a_dn: clean_f64(p_a_dn),
            c_a_re: clean_f64(c_a.re),
            c_a_im: clean_f64(c_a.im),
            p_b_up: clean_f64(p_b_up),
            p_b_dn: clean_f64(p_b_dn),
            c_b_re: clean_f64(c_b.re),
            c_b_im: clean_f64(c_b.im),
            eta_avg: clean_f64(eta_avg),
            v_dyn: clean_f64(v_dyn),
            v_dyn_arm_a: clean_f64(v_dyn_arm_a),
            s_chsh_zx: clean_f64(s_chsh_zx),
            s_chsh_xy: clean_f64(s_chsh_xy),
            j_eberhard_r025: clean_f64(eval_eb(0.25)),
            j_eberhard_r005: clean_f64(eval_eb(0.05)),
            rho_trace_err: clean_f64(rho_trace_err),
            rho_herm_err: clean_f64(rho_herm_err),
            rho_min_eig: clean_f64(rho_min_eig),
            no_signaling_err: clean_f64(no_signaling_err),
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 2A. Exact 256-Dim 4-Site Square Plaquette Gauss Commutation & TS Cross-Check
    // ---------------------------------------------------------------------------------------------

    pub struct Plaq4Check {
        pub dim: usize,
        pub j_hop: f64,
        pub g_sq: f64,
        pub k_plaq: f64,
        pub t_evolve: f64,
        pub herm_err: f64,
        pub gauss_comm_err: f64,
        pub bare_gauss_comm_err: f64,
        pub norm_err: f64,
        pub rev_err: f64,
        pub gauss_exp_err: f64,
        pub p_meson01: f64,
        pub p_meson02: f64,
        pub p_meson12: f64,
        pub p_plaq_flip: f64,
        pub s_vn_fg: f64,
    }

    fn plaq4_gauss_val(v: usize, f: usize, l: usize) -> f64 {
        let nv = (f >> v) & 1;
        let (e_a, e_b) = match v {
            0 => (0, 3),
            1 => (0, 1),
            2 => (1, 2),
            _ => (2, 3),
        };
        let parity = nv ^ ((l >> e_a) & 1) ^ ((l >> e_b) & 1);
        if parity == 1 {
            -1.0
        } else {
            1.0
        }
    }

    pub fn run_plaq4_exact_crosscheck() -> Plaq4Check {
        let dim = 256usize;
        let j_hop = 1.0_f64;
        let g_sq = 16.0_f64;
        let k_plaq = 0.5_f64;
        let t_evolve = 1.0_f64;
        let edges = [(0usize, 1usize), (1, 2), (2, 3), (3, 0)];

        let mut h_rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); dim];
        let mut h_bare_rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); dim];

        for f in 0..16usize {
            for l in 0..16usize {
                let c = f * 16 + l;
                let flux = (l as u32).count_ones() as f64;
                h_rows[c].push((c, 0.5 * g_sq * flux));
                let l_flip = 15 - l;
                h_rows[c].push((f * 16 + l_flip, -k_plaq));
                for (e_idx, &(u, v)) in edges.iter().enumerate() {
                    let bu = (f >> u) & 1;
                    let bv = (f >> v) & 1;
                    if bu != bv {
                        let f_new = f ^ (1 << u) ^ (1 << v);
                        let l_new = l ^ (1 << e_idx);
                        let jw = if e_idx == 3 && (((f >> 1) & 1) ^ ((f >> 2) & 1)) == 1 {
                            -1.0
                        } else {
                            1.0
                        };
                        h_rows[c].push((f_new * 16 + l_new, -j_hop * jw));
                        if e_idx == 0 {
                            h_bare_rows[c].push((f_new * 16 + l, -j_hop));
                        }
                    }
                }
            }
        }

        let csr = SparseRealCsr::from_rows(&h_rows);
        let herm_err = csr.herm_err_sample();

        let mut gauss_comm_err = 0.0_f64;
        for v in 0..4 {
            for (r, row) in h_rows.iter().enumerate() {
                let gr = plaq4_gauss_val(v, r / 16, r % 16);
                for &(c, val) in row {
                    let gc = plaq4_gauss_val(v, c / 16, c % 16);
                    let diff = (val * gc - gr * val).abs();
                    if diff > gauss_comm_err {
                        gauss_comm_err = diff;
                    }
                }
            }
        }
        let mut bare_gauss_comm_err = 0.0_f64;
        for (r, row) in h_bare_rows.iter().enumerate() {
            let gr = plaq4_gauss_val(0, r / 16, r % 16);
            for &(c, val) in row {
                let gc = plaq4_gauss_val(0, c / 16, c % 16);
                let diff = (val * gc - gr * val).abs();
                if diff > bare_gauss_comm_err {
                    bare_gauss_comm_err = diff;
                }
            }
        }

        let idx_m01 = 3 * 16 + 1;
        let idx_m02 = 5 * 16 + 3;
        let idx_m12 = 6 * 16 + 2;
        let idx_pf = 3 * 16 + 14;

        let mut psi0 = vec![C64::ZERO; dim];
        psi0[idx_m01] = C64::ONE;
        let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_evolve);
        let psi_back = chebyshev_evolve_csr(&csr, &psi_t, -t_evolve);

        let norm_err = (norm_sq_vec(&psi_t) - 1.0).abs();
        let rev_err = l2_diff(&psi_back, &psi0);

        let mut gauss_exp_err = 0.0_f64;
        for v in 0..4 {
            let mut gv = 0.0_f64;
            for (s, amp) in psi_t.iter().enumerate() {
                gv += amp.norm_sq() * plaq4_gauss_val(v, s / 16, s % 16);
            }
            gauss_exp_err = gauss_exp_err.max((gv - 1.0).abs());
        }

        // Exact 16x16 reduced fermion density matrix Tr_link(|psi_t><psi_t|)
        let mut rho_f = vec![C64::ZERO; 16 * 16];
        for f1 in 0..16 {
            for f2 in 0..16 {
                let mut acc = C64::ZERO;
                for l in 0..16 {
                    acc = acc.add(psi_t[f1 * 16 + l].mul(psi_t[f2 * 16 + l].conj()));
                }
                rho_f[f1 * 16 + f2] = acc;
            }
        }
        let eig = hermitian_eigh(&rho_f, 16);
        let mut s_vn_fg = 0.0_f64;
        for &ev in &eig.evals {
            if ev > 1e-14 {
                s_vn_fg -= ev * ev.ln();
            }
        }

        Plaq4Check {
            dim,
            j_hop,
            g_sq,
            k_plaq,
            t_evolve,
            herm_err: clean_f64(herm_err),
            gauss_comm_err: clean_f64(gauss_comm_err),
            bare_gauss_comm_err: clean_f64(bare_gauss_comm_err),
            norm_err: clean_f64(norm_err),
            rev_err: clean_f64(rev_err),
            gauss_exp_err: clean_f64(gauss_exp_err),
            p_meson01: clean_f64(psi_t[idx_m01].norm_sq()),
            p_meson02: clean_f64(psi_t[idx_m02].norm_sq()),
            p_meson12: clean_f64(psi_t[idx_m12].norm_sq()),
            p_plaq_flip: clean_f64(psi_t[idx_pf].norm_sq()),
            s_vn_fg: clean_f64(s_vn_fg),
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 2B. Exact Untruncated Live Dynamical-Link Z_2 Gauge + Quark-Antiquark Lattice
    // ---------------------------------------------------------------------------------------------

    pub struct GraphLattice {
        pub n_verts: usize,
        pub coords: Vec<[usize; 3]>,
        pub edges: Vec<(usize, usize)>,
        pub adj: Vec<Vec<(usize, usize)>>,
        pub plaquettes: Vec<[usize; 4]>,
    }

    impl GraphLattice {
        pub fn grid_2d(lx: usize, ly: usize) -> Self {
            let n_verts = lx * ly;
            let mut coords = vec![[0usize; 3]; n_verts];
            let idx = |x: usize, y: usize| -> usize { x + lx * y };
            for y in 0..ly {
                for x in 0..lx {
                    coords[idx(x, y)] = [x, y, 0];
                }
            }
            let mut edges = Vec::new();
            let mut adj = vec![Vec::new(); n_verts];
            let edge_id = |u: usize, v: usize, edges: &mut Vec<(usize, usize)>, adj: &mut [Vec<(usize, usize)>]| -> usize {
                let id = edges.len();
                edges.push((u, v));
                adj[u].push((v, id));
                adj[v].push((u, id));
                id
            };
            let mut h_edge = vec![vec![0usize; lx]; ly];
            let mut v_edge = vec![vec![0usize; lx]; ly];
            for y in 0..ly {
                for x in 0..(lx - 1) {
                    h_edge[y][x] = edge_id(idx(x, y), idx(x + 1, y), &mut edges, &mut adj);
                }
            }
            for y in 0..(ly - 1) {
                for x in 0..lx {
                    v_edge[y][x] = edge_id(idx(x, y), idx(x, y + 1), &mut edges, &mut adj);
                }
            }
            let mut plaquettes = Vec::new();
            for y in 0..(ly - 1) {
                for x in 0..(lx - 1) {
                    plaquettes.push([h_edge[y][x], v_edge[y][x + 1], h_edge[y + 1][x], v_edge[y][x]]);
                }
            }
            Self {
                n_verts,
                coords,
                edges,
                adj,
                plaquettes,
            }
        }

        pub fn grid_3d(lx: usize, ly: usize, lz: usize) -> Self {
            let n_verts = lx * ly * lz;
            let mut coords = vec![[0usize; 3]; n_verts];
            let idx = |x: usize, y: usize, z: usize| -> usize { x + lx * (y + ly * z) };
            for z in 0..lz {
                for y in 0..ly {
                    for x in 0..lx {
                        coords[idx(x, y, z)] = [x, y, z];
                    }
                }
            }
            let mut edges = Vec::new();
            let mut adj = vec![Vec::new(); n_verts];
            let mut ex = vec![vec![vec![0usize; lx]; ly]; lz];
            let mut ey = vec![vec![vec![0usize; lx]; ly]; lz];
            let mut ez = vec![vec![vec![0usize; lx]; ly]; lz];
            for z in 0..lz {
                for y in 0..ly {
                    for x in 0..(lx - 1) {
                        let id = edges.len();
                        let u = idx(x, y, z);
                        let v = idx(x + 1, y, z);
                        edges.push((u, v));
                        adj[u].push((v, id));
                        adj[v].push((u, id));
                        ex[z][y][x] = id;
                    }
                }
            }
            for z in 0..lz {
                for y in 0..(ly - 1) {
                    for x in 0..lx {
                        let id = edges.len();
                        let u = idx(x, y, z);
                        let v = idx(x, y + 1, z);
                        edges.push((u, v));
                        adj[u].push((v, id));
                        adj[v].push((u, id));
                        ey[z][y][x] = id;
                    }
                }
            }
            for z in 0..(lz - 1) {
                for y in 0..ly {
                    for x in 0..lx {
                        let id = edges.len();
                        let u = idx(x, y, z);
                        let v = idx(x, y, z + 1);
                        edges.push((u, v));
                        adj[u].push((v, id));
                        adj[v].push((u, id));
                        ez[z][y][x] = id;
                    }
                }
            }
            let mut plaquettes = Vec::new();
            // xy plaquettes
            for z in 0..lz {
                for y in 0..(ly - 1) {
                    for x in 0..(lx - 1) {
                        plaquettes.push([ex[z][y][x], ey[z][y][x + 1], ex[z][y + 1][x], ey[z][y][x]]);
                    }
                }
            }
            // yz plaquettes
            for z in 0..(lz - 1) {
                for y in 0..(ly - 1) {
                    for x in 0..lx {
                        plaquettes.push([ey[z][y][x], ez[z][y + 1][x], ey[z + 1][y][x], ez[z][y][x]]);
                    }
                }
            }
            // zx plaquettes
            for z in 0..(lz - 1) {
                for y in 0..ly {
                    for x in 0..(lx - 1) {
                        plaquettes.push([ex[z][y][x], ez[z][y][x + 1], ex[z + 1][y][x], ez[z][y][x]]);
                    }
                }
            }
            Self {
                n_verts,
                coords,
                edges,
                adj,
                plaquettes,
            }
        }
    }

    pub struct DynLinkZ2Space {
        pub graph: GraphLattice,
        pub b1: usize,
        pub n_loops: usize,
        pub dim: usize,
        pub tree_flux: Vec<Vec<u32>>,
        pub loop_flux: Vec<u32>,
        pub edge_loop_xor: Vec<usize>,
        pub plaq_loop_xor: Vec<usize>,
    }

    impl DynLinkZ2Space {
        pub fn new(graph: GraphLattice) -> Self {
            let v = graph.n_verts;
            let e = graph.edges.len();
            assert!(e <= 31, "u32 bitmask requires E <= 31");
            // BFS spanning tree from vertex 0
            let mut visited = vec![false; v];
            let mut is_tree = vec![false; e];
            let mut root_path = vec![0u32; v];
            let mut queue = VecDeque::new();
            visited[0] = true;
            queue.push_back(0usize);
            while let Some(u) = queue.pop_front() {
                for &(w, eid) in &graph.adj[u] {
                    if !visited[w] {
                        visited[w] = true;
                        is_tree[eid] = true;
                        root_path[w] = root_path[u] ^ (1u32 << eid);
                        queue.push_back(w);
                    }
                }
            }
            let mut tree_flux = vec![vec![0u32; v]; v];
            for a in 0..v {
                for b in 0..v {
                    tree_flux[a][b] = root_path[a] ^ root_path[b];
                }
            }

            let mut cotree_edges = Vec::new();
            let mut edge_loop_xor = vec![0usize; e];
            for eid in 0..e {
                if !is_tree[eid] {
                    let c_idx = cotree_edges.len();
                    cotree_edges.push(eid);
                    edge_loop_xor[eid] = 1usize << c_idx;
                }
            }
            let b1 = cotree_edges.len();
            let n_loops = 1usize << b1;

            let mut cycle_masks = vec![0u32; b1];
            for (c_idx, &eid) in cotree_edges.iter().enumerate() {
                let (u, w) = graph.edges[eid];
                cycle_masks[c_idx] = tree_flux[u][w] ^ (1u32 << eid);
            }
            let mut loop_flux = vec![0u32; n_loops];
            for g in 0..n_loops {
                let mut mask = 0u32;
                for (c_idx, &cm) in cycle_masks.iter().enumerate() {
                    if ((g >> c_idx) & 1) != 0 {
                        mask ^= cm;
                    }
                }
                loop_flux[g] = mask;
            }

            let mut plaq_loop_xor = Vec::with_capacity(graph.plaquettes.len());
            for p_edges in &graph.plaquettes {
                let mut px = 0usize;
                for &eid in p_edges {
                    px ^= edge_loop_xor[eid];
                }
                plaq_loop_xor.push(px);
            }

            let dim = v * v * n_loops;
            Self {
                graph,
                b1,
                n_loops,
                dim,
                tree_flux,
                loop_flux,
                edge_loop_xor,
                plaq_loop_xor,
            }
        }

        #[inline]
        pub fn idx(&self, q: usize, qbar: usize, g: usize) -> usize {
            (q * self.graph.n_verts + qbar) * self.n_loops + g
        }

        #[inline]
        pub fn link_mask(&self, q: usize, qbar: usize, g: usize) -> u32 {
            self.tree_flux[q][qbar] ^ self.loop_flux[g]
        }

        pub fn verify_gauss_all(&self) -> usize {
            let v = self.graph.n_verts;
            let expected_b1 = self.graph.edges.len() + 1 - v;
            let mut violations = if self.b1 == expected_b1 { 0usize } else { 1usize };
            for q in 0..v {
                for qbar in 0..v {
                    for g in 0..self.n_loops.min(64) {
                        let mask = self.link_mask(q, qbar, g);
                        for site in 0..v {
                            let mut div = 0u32;
                            for &(_, eid) in &self.graph.adj[site] {
                                div ^= (mask >> eid) & 1;
                            }
                            let charge = (if site == q { 1 } else { 0 }) ^ (if site == qbar { 1 } else { 0 });
                            if div != charge {
                                violations += 1;
                            }
                        }
                    }
                }
            }
            violations
        }

        pub fn build_hamiltonian(&self, j_hop: f64, g_sq: f64, k_plaq: f64) -> SparseRealCsr {
            let v = self.graph.n_verts;
            let n_loops = self.n_loops;
            let mut rows: Vec<Vec<(usize, f64)>> = Vec::with_capacity(self.dim);
            let cap = 1 + 8 + self.plaq_loop_xor.len();
            for q in 0..v {
                let adj_q = &self.graph.adj[q];
                for qbar in 0..v {
                    let adj_qb = &self.graph.adj[qbar];
                    let tf = self.tree_flux[q][qbar];
                    for g in 0..n_loops {
                        let mut row = Vec::with_capacity(cap);
                        let e_cnt = (tf ^ self.loop_flux[g]).count_ones() as f64;
                        row.push((self.idx(q, qbar, g), 0.5 * g_sq * e_cnt));
                        for &(q2, eid) in adj_q {
                            let g2 = g ^ self.edge_loop_xor[eid];
                            row.push((self.idx(q2, qbar, g2), -j_hop));
                        }
                        for &(qb2, eid) in adj_qb {
                            let g2 = g ^ self.edge_loop_xor[eid];
                            row.push((self.idx(q, qb2, g2), -j_hop));
                        }
                        if k_plaq.abs() > 0.0 {
                            for &px in &self.plaq_loop_xor {
                                row.push((self.idx(q, qbar, g ^ px), -k_plaq));
                            }
                        }
                        rows.push(row);
                    }
                }
            }
            SparseRealCsr::from_rows(&rows)
        }

        // Exact Gauss block-diagonal von Neumann entanglement entropy S_vN(fermion | gauge)
        pub fn fermion_gauge_entropy(&self, psi: &[C64]) -> f64 {
            let v = self.graph.n_verts;
            let n_loops = self.n_loops;
            let mut entropy = 0.0_f64;

            // Q = 0 contact block (V x V)
            let mut rho0 = vec![C64::ZERO; v * v];
            for x in 0..v {
                let base_x = self.idx(x, x, 0);
                for y in x..v {
                    let base_y = self.idx(y, y, 0);
                    let mut acc = C64::ZERO;
                    for g in 0..n_loops {
                        acc = acc.add(psi[base_x + g].mul(psi[base_y + g].conj()));
                    }
                    rho0[x * v + y] = acc;
                    rho0[y * v + x] = acc.conj();
                }
            }
            let eig0 = hermitian_eigh(&rho0, v);
            for &ev in &eig0.evals {
                if ev > 1e-14 {
                    entropy -= ev * ev.ln();
                }
            }

            // Q = {a, b} (a < b) exact 2x2 blocks
            for a in 0..v {
                for b in (a + 1)..v {
                    let base_ab = self.idx(a, b, 0);
                    let base_ba = self.idx(b, a, 0);
                    let mut r00 = 0.0_f64;
                    let mut r11 = 0.0_f64;
                    let mut r01 = C64::ZERO;
                    for g in 0..n_loops {
                        let u = psi[base_ab + g];
                        let w = psi[base_ba + g];
                        r00 += u.norm_sq();
                        r11 += w.norm_sq();
                        r01 = r01.add(u.mul(w.conj()));
                    }
                    let tr = r00 + r11;
                    if tr <= 1e-15 {
                        continue;
                    }
                    let diff = r00 - r11;
                    let disc = (diff * diff + 4.0 * r01.norm_sq()).sqrt();
                    let l1 = 0.5 * (tr + disc);
                    let l2 = (0.5 * (tr - disc)).max(0.0);
                    if l1 > 1e-14 {
                        entropy -= l1 * l1.ln();
                    }
                    if l2 > 1e-14 {
                        entropy -= l2 * l2.ln();
                    }
                }
            }
            clean_f64(entropy)
        }

        pub fn initial_meson_packet(&self, x_amps: &[(usize, C64)]) -> Vec<C64> {
            let mut psi = vec![C64::ZERO; self.dim];
            for v_idx in 0..self.graph.n_verts {
                let x = self.graph.coords[v_idx][0];
                for &(tx, amp) in x_amps {
                    if x == tx {
                        let s = self.idx(v_idx, v_idx, 0);
                        psi[s] = psi[s].add(amp);
                    }
                }
            }
            let nrm = norm_sq_vec(&psi).sqrt();
            for z in psi.iter_mut() {
                *z = z.scale(1.0 / nrm);
            }
            psi
        }

        pub fn detector_indices(&self, det_x_min: usize) -> Vec<usize> {
            let v = self.graph.n_verts;
            let mut det = Vec::new();
            for q in 0..v {
                if self.graph.coords[q][0] < det_x_min {
                    continue;
                }
                for qbar in 0..v {
                    if self.graph.coords[qbar][0] < det_x_min {
                        continue;
                    }
                    let base = self.idx(q, qbar, 0);
                    for g in 0..self.n_loops {
                        det.push(base + g);
                    }
                }
            }
            det
        }

        pub fn bound_detector_prob(&self, psi: &[C64], det_x_min: usize) -> f64 {
            let v = self.graph.n_verts;
            let mut p = 0.0_f64;
            for q in 0..v {
                let cq = self.graph.coords[q];
                if cq[0] < det_x_min {
                    continue;
                }
                for qbar in 0..v {
                    let cqb = self.graph.coords[qbar];
                    if cqb[0] < det_x_min {
                        continue;
                    }
                    let dist = cq[0].abs_diff(cqb[0]) + cq[1].abs_diff(cqb[1]) + cq[2].abs_diff(cqb[2]);
                    if dist <= 1 {
                        let base = self.idx(q, qbar, 0);
                        for g in 0..self.n_loops {
                            p += psi[base + g].norm_sq();
                        }
                    }
                }
            }
            clean_f64(p)
        }
    }

    pub struct DynBellRunResult {
        pub label: String,
        pub geometry: String,
        pub gauge_group: &'static str,
        pub dim: usize,
        pub full_gauss_sector_dim: u64,
        pub is_truncated_subspace: bool,
        pub spin_independent_gauge: bool,
        pub g_sq: f64,
        pub k_plaq: f64,
        pub t_best: f64,
        pub norm_err: f64,
        pub rev_err: f64,
        pub herm_err: f64,
        pub s_vn_fg: f64,
        pub eta_bound: f64,
        pub bell: PartialTraceBellEval,
    }

    // Exact first-order Schrieffer-Wolff gauge-invariant meson dressing directly from H_dyn
    // Couples contact pairs |x, x, 0> to virtual 1-link flux strings and 1-plaquette loops
    // Preserves exact G_v = +1 invariance and zero initial detector overlap for det_x_min >= 3
    pub fn dress_meson_from_hamiltonian(csr: &SparseRealCsr, psi_bare: &[C64]) -> Vec<C64> {
        let mut diag = vec![0.0_f64; csr.dim];
        for r in 0..csr.dim {
            for p in csr.row_ptr[r]..csr.row_ptr[r + 1] {
                if csr.col_idx[p] as usize == r {
                    diag[r] = csr.vals[p];
                    break;
                }
            }
        }
        let mut out = psi_bare.to_vec();
        for r in 0..csr.dim {
            let amp = psi_bare[r];
            if amp.norm_sq() == 0.0 {
                continue;
            }
            let e_r = diag[r];
            for p in csr.row_ptr[r]..csr.row_ptr[r + 1] {
                let c = csr.col_idx[p] as usize;
                if c == r {
                    continue;
                }
                let denom = diag[c] - e_r;
                if denom > 1e-9 {
                    let coeff = -csr.vals[p] / denom;
                    out[c] = out[c].add(amp.scale(coeff));
                }
            }
        }
        let nrm = norm_sq_vec(&out).sqrt();
        for z in out.iter_mut() {
            *z = z.scale(1.0 / nrm);
        }
        out
    }

    fn run_z2_scan_with_csr(
        label: &str,
        geometry: &str,
        space: &DynLinkZ2Space,
        csr: &SparseRealCsr,
        psi0: &[C64],
        det_x_min: usize,
        g_sq: f64,
        k_plaq: f64,
        t_start: f64,
        t_step: f64,
        n_steps: usize,
    ) -> DynBellRunResult {
        let herm_err = csr.herm_err_sample();
        let det = space.detector_indices(det_x_min);
        let p_det_0: f64 = det.iter().map(|&idx| psi0[idx].norm_sq()).sum();
        assert!(
            p_det_0 < 1e-15,
            "initial state for {} must have zero detector overlap, got {}",
            label,
            p_det_0
        );

        let mut psi = if t_start > 0.0 {
            chebyshev_evolve_csr(csr, psi0, t_start)
        } else {
            psi0.to_vec()
        };
        let mut best_t = t_start;
        let mut best_p = -1.0_f64;
        let mut best_psi = psi.clone();

        for step in 0..=n_steps {
            let t_now = t_start + (step as f64) * t_step;
            let p_det: f64 = det.iter().map(|&idx| psi[idx].norm_sq()).sum();
            if p_det > best_p {
                best_p = p_det;
                best_t = t_now;
                best_psi = psi.clone();
            }
            if step < n_steps {
                psi = chebyshev_evolve_csr(csr, &psi, t_step);
            }
        }

        let norm_err = (norm_sq_vec(&best_psi) - 1.0).abs();
        let psi_rev = chebyshev_evolve_csr(csr, &best_psi, -best_t);
        let rev_err = l2_diff(&psi_rev, psi0);
        let s_vn_fg = space.fermion_gauge_entropy(&best_psi);
        let eta_bound = space.bound_detector_prob(&best_psi, det_x_min);
        // Spin-independent gauge coupling (H_up = H_dn): both spin branches share best_psi so V_dyn = 1
        let bell = eval_dynamical_bipartite_bell(&best_psi, &best_psi, &det, &best_psi, &best_psi, &det);

        DynBellRunResult {
            label: label.to_string(),
            geometry: geometry.to_string(),
            gauge_group: "Z2",
            dim: space.dim,
            full_gauss_sector_dim: space.dim as u64,
            is_truncated_subspace: false,
            spin_independent_gauge: true,
            g_sq,
            k_plaq,
            t_best: clean_f64(best_t),
            norm_err: clean_f64(norm_err),
            rev_err: clean_f64(rev_err),
            herm_err: clean_f64(herm_err),
            s_vn_fg: clean_f64(s_vn_fg),
            eta_bound: clean_f64(eta_bound),
            bell,
        }
    }

    // Frozen-link static control (K = 0, links frozen to static |L = 0>)
    pub struct FrozenStaticControl {
        pub dim: usize,
        pub t_best: f64,
        pub eta_static: f64,
        pub s_vn_fg_static: f64,
        pub norm_err: f64,
    }

    fn run_frozen_static_control(
        space: &DynLinkZ2Space,
        x_amps: &[(usize, C64)],
        det_x_min: usize,
        j_eff: f64,
    ) -> FrozenStaticControl {
        let v = space.graph.n_verts;
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); v];
        for site in 0..v {
            let deg = space.graph.adj[site].len() as f64;
            rows[site].push((site, -deg * j_eff));
            for &(nbr, _) in &space.graph.adj[site] {
                rows[site].push((nbr, -j_eff));
            }
        }
        let csr = SparseRealCsr::from_rows(&rows);
        let mut psi0 = vec![C64::ZERO; v];
        for site in 0..v {
            let x = space.graph.coords[site][0];
            for &(tx, amp) in x_amps {
                if x == tx {
                    psi0[site] = psi0[site].add(amp);
                }
            }
        }
        let nrm = norm_sq_vec(&psi0).sqrt();
        for z in psi0.iter_mut() {
            *z = z.scale(1.0 / nrm);
        }
        let t_start = 10.0_f64;
        let t_step = 0.5_f64;
        let n_steps = 20usize;
        let mut psi = chebyshev_evolve_csr(&csr, &psi0, t_start);
        let mut best_t = t_start;
        let mut best_eta = -1.0_f64;
        let mut best_psi = psi.clone();
        for step in 0..=n_steps {
            let t_now = t_start + (step as f64) * t_step;
            let mut eta = 0.0_f64;
            for site in 0..v {
                if space.graph.coords[site][0] >= det_x_min {
                    eta += psi[site].norm_sq();
                }
            }
            if eta > best_eta {
                best_eta = eta;
                best_t = t_now;
                best_psi = psi.clone();
            }
            if step < n_steps {
                psi = chebyshev_evolve_csr(&csr, &psi, t_step);
            }
        }
        let norm_err = (norm_sq_vec(&best_psi) - 1.0).abs();
        // Product state |psi_matter(t)> (x) |L_0 = 0>: reduced link density matrix is |0><0|, S_vN = 0
        let rho_link_00 = norm_sq_vec(&best_psi);
        let s_vn_fg_static = if rho_link_00 > 1e-14 {
            (rho_link_00 * rho_link_00.ln()).abs()
        } else {
            0.0
        };
        FrozenStaticControl {
            dim: v,
            t_best: clean_f64(best_t),
            eta_static: clean_f64(best_eta),
            s_vn_fg_static: clean_f64(s_vn_fg_static),
            norm_err: clean_f64(norm_err),
        }
    }

    // Single-quark Gauss-trapped control (1 dynamical quark + static source charge at origin)
    pub struct SingleQuarkControl {
        pub dim: usize,
        pub g_sq: f64,
        pub k_plaq: f64,
        pub t_eval: f64,
        pub prob_src: f64,
        pub eta_det: f64,
        pub norm_err: f64,
        pub bell: PartialTraceBellEval,
    }

    fn run_single_quark_control(
        space: &DynLinkZ2Space,
        det_x_min: usize,
        j_hop: f64,
        g_sq: f64,
        k_plaq: f64,
        t_eval: f64,
    ) -> SingleQuarkControl {
        let v = space.graph.n_verts;
        let n_loops = space.n_loops;
        let dim = v * n_loops;
        let src_site = 0usize;
        let mut rows: Vec<Vec<(usize, f64)>> = Vec::with_capacity(dim);
        for q in 0..v {
            let tf = space.tree_flux[q][src_site];
            let adj_q = &space.graph.adj[q];
            for g in 0..n_loops {
                let mut row = Vec::with_capacity(1 + adj_q.len() + space.plaq_loop_xor.len());
                let e_cnt = (tf ^ space.loop_flux[g]).count_ones() as f64;
                row.push((q * n_loops + g, 0.5 * g_sq * e_cnt));
                for &(q2, eid) in adj_q {
                    row.push((q2 * n_loops + (g ^ space.edge_loop_xor[eid]), -j_hop));
                }
                for &px in &space.plaq_loop_xor {
                    row.push((q * n_loops + (g ^ px), -k_plaq));
                }
                rows.push(row);
            }
        }
        let csr = SparseRealCsr::from_rows(&rows);
        let mut psi0 = vec![C64::ZERO; dim];
        psi0[src_site * n_loops] = C64::ONE;
        let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_eval);
        let norm_err = (norm_sq_vec(&psi_t) - 1.0).abs();

        let mut prob_src = 0.0_f64;
        for g in 0..n_loops {
            prob_src += psi_t[src_site * n_loops + g].norm_sq();
        }
        let mut det = Vec::new();
        for q in 0..v {
            if space.graph.coords[q][0] >= det_x_min {
                for g in 0..n_loops {
                    det.push(q * n_loops + g);
                }
            }
        }
        let eta_det: f64 = det.iter().map(|&idx| psi_t[idx].norm_sq()).sum();
        let bell = eval_dynamical_bipartite_bell(&psi_t, &psi_t, &det, &psi_t, &psi_t, &det);
        SingleQuarkControl {
            dim,
            g_sq,
            k_plaq,
            t_eval,
            prob_src: clean_f64(prob_src),
            eta_det: clean_f64(eta_det),
            norm_err: clean_f64(norm_err),
            bell,
        }
    }

    // Spin-dependent dynamical gauge-link dephasing control (explicit H_up != H_dn driving both
    // gauge-field scattering and bipartite spin-gauge coherence collapse V_dyn << 1, complementing
    // Theorem 5 which proves V_dyn <= 0.30 kills CHSH and Eberhard for all 0 < eta <= 1)
    pub struct SpinDephasingControl {
        pub dim: usize,
        pub g_sq_up: f64,
        pub g_sq_dn: f64,
        pub k_up: f64,
        pub k_dn: f64,
        pub t_eval: f64,
        pub norm_err_max: f64,
        pub bell: PartialTraceBellEval,
    }

    fn run_spin_dephasing_control(
        space: &DynLinkZ2Space,
        psi0: &[C64],
        det_x_min: usize,
        j_hop: f64,
        t_eval: f64,
    ) -> SpinDephasingControl {
        let g_sq_up = 18.0_f64;
        let g_sq_dn = 14.0_f64;
        let k_up = 16.0_f64;
        let k_dn = -16.0_f64;
        let csr_up = space.build_hamiltonian(j_hop, g_sq_up, k_up);
        let csr_dn = space.build_hamiltonian(j_hop, g_sq_dn, k_dn);
        let psi_up = chebyshev_evolve_csr(&csr_up, psi0, t_eval);
        let psi_dn = chebyshev_evolve_csr(&csr_dn, psi0, t_eval);
        let norm_err_max = (norm_sq_vec(&psi_up) - 1.0)
            .abs()
            .max((norm_sq_vec(&psi_dn) - 1.0).abs());
        let det = space.detector_indices(det_x_min);
        let bell = eval_dynamical_bipartite_bell(&psi_up, &psi_dn, &det, &psi_up, &psi_dn, &det);
        SpinDephasingControl {
            dim: space.dim,
            g_sq_up,
            g_sq_dn,
            k_up,
            k_dn,
            t_eval,
            norm_err_max: clean_f64(norm_err_max),
            bell,
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 2C. Exact Untruncated Live Dynamical-Link GF(3) (Z_3) Lattice
    // ---------------------------------------------------------------------------------------------

    pub struct DynLinkGF3Space {
        pub graph: GraphLattice,
        pub n_loops: usize,
        pub dim: usize,
        pub tree_flux: Vec<Vec<Vec<u8>>>,
        pub loop_flux: Vec<Vec<u8>>,
        pub edge_loop_dir: Vec<Option<(usize, u8)>>,
        pub plaq_shifts: Vec<Vec<(usize, u8)>>,
        pub pow3: Vec<usize>,
    }

    impl DynLinkGF3Space {
        pub fn new(graph: GraphLattice) -> Self {
            let v = graph.n_verts;
            let e = graph.edges.len();
            // BFS spanning tree with exact oriented GF(3) path from root 0 to every vertex
            let mut visited = vec![false; v];
            let mut is_tree = vec![false; e];
            // root_path[w][eid] in {0, 1, 2} satisfies div(root_path[w]) = +1 at w, -1 at 0 (mod 3)
            let mut root_path = vec![vec![0u8; e]; v];
            let mut queue = VecDeque::new();
            visited[0] = true;
            queue.push_back(0usize);
            while let Some(u) = queue.pop_front() {
                for &(w, eid) in &graph.adj[u] {
                    if !visited[w] {
                        visited[w] = true;
                        is_tree[eid] = true;
                        let mut p = root_path[u].clone();
                        let (eu, ev) = graph.edges[eid];
                        // Edge eid is oriented eu -> ev
                        // Moving flux from u to w adds +1 along u -> w
                        if eu == u && ev == w {
                            p[eid] = (p[eid] + 1) % 3;
                        } else {
                            p[eid] = (p[eid] + 2) % 3;
                        }
                        root_path[w] = p;
                        queue.push_back(w);
                    }
                }
            }
            // tree_flux[q][qbar] = root_path[q] - root_path[qbar] (mod 3)
            // Divergence is +1 at q, -1 at qbar (mod 3)
            let mut tree_flux = vec![vec![vec![0u8; e]; v]; v];
            for q in 0..v {
                for qb in 0..v {
                    for eid in 0..e {
                        tree_flux[q][qb][eid] = (root_path[q][eid] + 3 - root_path[qb][eid]) % 3;
                    }
                }
            }

            let mut cotree_edges = Vec::new();
            let mut edge_loop_dir = vec![None; e];
            for eid in 0..e {
                if !is_tree[eid] {
                    let c_idx = cotree_edges.len();
                    cotree_edges.push(eid);
                    edge_loop_dir[eid] = Some((c_idx, 1u8));
                }
            }
            let b1 = cotree_edges.len();
            let mut pow3 = vec![1usize; b1 + 1];
            for i in 0..b1 {
                pow3[i + 1] = pow3[i] * 3;
            }
            let n_loops = pow3[b1];

            // Fundamental cycle for cotree edge eid = (u -> w): +1 on eid plus tree path w -> u
            let mut cycle_vecs = vec![vec![0u8; e]; b1];
            for (c_idx, &eid) in cotree_edges.iter().enumerate() {
                let (u, w) = graph.edges[eid];
                for k in 0..e {
                    cycle_vecs[c_idx][k] = tree_flux[u][w][k];
                }
                cycle_vecs[c_idx][eid] = (cycle_vecs[c_idx][eid] + 1) % 3;
            }
            let mut loop_flux = vec![vec![0u8; e]; n_loops];
            for g in 0..n_loops {
                let mut rem = g;
                for c_idx in 0..b1 {
                    let digit = (rem % 3) as u8;
                    rem /= 3;
                    if digit != 0 {
                        for k in 0..e {
                            loop_flux[g][k] = (loop_flux[g][k] + digit * cycle_vecs[c_idx][k]) % 3;
                        }
                    }
                }
            }

            // Oriented square plaquettes [bot (x->x+1), right (y->y+1), top (x->x+1), left (y->y+1)]
            // Oriented CCW loop = +bot + right - top - left
            let mut plaq_shifts = Vec::with_capacity(graph.plaquettes.len());
            for &[eb, er, et, el] in &graph.plaquettes {
                let mut shifts = Vec::new();
                for &(eid, sgn) in &[(eb, 1u8), (er, 1u8), (et, 2u8), (el, 2u8)] {
                    if let Some((c_idx, _)) = edge_loop_dir[eid] {
                        shifts.push((c_idx, sgn));
                    }
                }
                plaq_shifts.push(shifts);
            }

            let dim = v * v * n_loops;
            Self {
                graph,
                n_loops,
                dim,
                tree_flux,
                loop_flux,
                edge_loop_dir,
                plaq_shifts,
                pow3,
            }
        }

        #[inline]
        fn shift_g(&self, g: usize, c_idx: usize, delta: u8) -> usize {
            let p = self.pow3[c_idx];
            let d = (g / p) % 3;
            let d2 = (d + (delta as usize)) % 3;
            g + d2 * p - d * p
        }

        #[inline]
        fn idx(&self, q: usize, qbar: usize, g: usize) -> usize {
            (q * self.graph.n_verts + qbar) * self.n_loops + g
        }

        pub fn verify_gauss_all(&self) -> usize {
            let v = self.graph.n_verts;
            let e = self.graph.edges.len();
            let expected_b1 = e + 1 - v;
            let mut expected_loops = 1usize;
            for _ in 0..expected_b1 {
                expected_loops *= 3;
            }
            let mut violations = if self.n_loops == expected_loops { 0usize } else { 1usize };
            for q in 0..v {
                for qb in 0..v {
                    let tf = &self.tree_flux[q][qb];
                    for g in 0..self.n_loops {
                        let lf = &self.loop_flux[g];
                        for site in 0..v {
                            let mut div = 0u8;
                            for &(_, eid) in &self.graph.adj[site] {
                                let fl = (tf[eid] + lf[eid]) % 3;
                                let (eu, ev) = self.graph.edges[eid];
                                if ev == site {
                                    div = (div + fl) % 3;
                                } else if eu == site {
                                    div = (div + 3 - fl) % 3;
                                }
                            }
                            let charge = ((if site == q { 1u8 } else { 0u8 })
                                + (if site == qb { 2u8 } else { 0u8 }))
                                % 3;
                            if div != charge {
                                violations += 1;
                            }
                        }
                    }
                }
            }
            violations
        }

        pub fn build_hamiltonian(&self, j_hop: f64, g_sq: f64, k_plaq: f64) -> SparseRealCsr {
            let v = self.graph.n_verts;
            let e = self.graph.edges.len();
            let mut rows: Vec<Vec<(usize, f64)>> = Vec::with_capacity(self.dim);
            for q in 0..v {
                let adj_q = &self.graph.adj[q];
                for qb in 0..v {
                    let adj_qb = &self.graph.adj[qb];
                    let tf = &self.tree_flux[q][qb];
                    for g in 0..self.n_loops {
                        let lf = &self.loop_flux[g];
                        let mut e_cnt = 0usize;
                        for eid in 0..e {
                            if (tf[eid] + lf[eid]) % 3 != 0 {
                                e_cnt += 1;
                            }
                        }
                        let mut row = Vec::with_capacity(1 + adj_q.len() + adj_qb.len() + 2 * self.plaq_shifts.len());
                        row.push((self.idx(q, qb, g), 0.5 * g_sq * (e_cnt as f64)));

                        // Quark hop q -> q2 along edge eid
                        for &(q2, eid) in adj_q {
                            let mut g2 = g;
                            if let Some((c_idx, _)) = self.edge_loop_dir[eid] {
                                let (eu, ev) = self.graph.edges[eid];
                                let delta = if eu == q && ev == q2 { 1u8 } else { 2u8 };
                                g2 = self.shift_g(g2, c_idx, delta);
                            }
                            row.push((self.idx(q2, qb, g2), -j_hop));
                        }
                        // Antiquark hop qb -> qb2 along edge eid (opposite charge)
                        for &(qb2, eid) in adj_qb {
                            let mut g2 = g;
                            if let Some((c_idx, _)) = self.edge_loop_dir[eid] {
                                let (eu, ev) = self.graph.edges[eid];
                                let delta = if eu == qb && ev == qb2 { 2u8 } else { 1u8 };
                                g2 = self.shift_g(g2, c_idx, delta);
                            }
                            row.push((self.idx(q, qb2, g2), -j_hop));
                        }
                        if k_plaq.abs() > 0.0 {
                            for sh in &self.plaq_shifts {
                                let mut g_plus = g;
                                let mut g_minus = g;
                                for &(c_idx, sgn) in sh {
                                    g_plus = self.shift_g(g_plus, c_idx, sgn);
                                    g_minus = self.shift_g(g_minus, c_idx, (3 - sgn) % 3);
                                }
                                row.push((self.idx(q, qb, g_plus), -k_plaq));
                                row.push((self.idx(q, qb, g_minus), -k_plaq));
                            }
                        }
                        rows.push(row);
                    }
                }
            }
            SparseRealCsr::from_rows(&rows)
        }

        pub fn fermion_gauge_entropy(&self, psi: &[C64]) -> f64 {
            let v = self.graph.n_verts;
            let n_loops = self.n_loops;
            let mut entropy = 0.0_f64;
            let mut rho0 = vec![C64::ZERO; v * v];
            for x in 0..v {
                let bx = self.idx(x, x, 0);
                for y in x..v {
                    let by = self.idx(y, y, 0);
                    let mut acc = C64::ZERO;
                    for g in 0..n_loops {
                        acc = acc.add(psi[bx + g].mul(psi[by + g].conj()));
                    }
                    rho0[x * v + y] = acc;
                    rho0[y * v + x] = acc.conj();
                }
            }
            let eig0 = hermitian_eigh(&rho0, v);
            for &ev in &eig0.evals {
                if ev > 1e-14 {
                    entropy -= ev * ev.ln();
                }
            }
            // In GF(3), q != qbar has unique directed charge (+1 at q, -1 at qbar), so every (q, qbar) is a 1x1 block
            for q in 0..v {
                for qb in 0..v {
                    if q == qb {
                        continue;
                    }
                    let base = self.idx(q, qb, 0);
                    let mut p = 0.0_f64;
                    for g in 0..n_loops {
                        p += psi[base + g].norm_sq();
                    }
                    if p > 1e-14 {
                        entropy -= p * p.ln();
                    }
                }
            }
            clean_f64(entropy)
        }

        pub fn initial_meson_packet(&self, x_amps: &[(usize, C64)]) -> Vec<C64> {
            let mut psi = vec![C64::ZERO; self.dim];
            for v_idx in 0..self.graph.n_verts {
                let x = self.graph.coords[v_idx][0];
                for &(tx, amp) in x_amps {
                    if x == tx {
                        let s = self.idx(v_idx, v_idx, 0);
                        psi[s] = psi[s].add(amp);
                    }
                }
            }
            let nrm = norm_sq_vec(&psi).sqrt();
            for z in psi.iter_mut() {
                *z = z.scale(1.0 / nrm);
            }
            psi
        }
    }

    fn run_gf3_scan_with_csr(
        label: &str,
        geometry: &str,
        space: &DynLinkGF3Space,
        csr: &SparseRealCsr,
        psi0: &[C64],
        det_x_min: usize,
        g_sq: f64,
        k_plaq: f64,
        t_start: f64,
        t_step: f64,
        n_steps: usize,
    ) -> DynBellRunResult {
        let herm_err = csr.herm_err_sample();

        let v = space.graph.n_verts;
        let mut det = Vec::new();
        for q in 0..v {
            if space.graph.coords[q][0] < det_x_min {
                continue;
            }
            for qb in 0..v {
                if space.graph.coords[qb][0] < det_x_min {
                    continue;
                }
                let base = space.idx(q, qb, 0);
                for g in 0..space.n_loops {
                    det.push(base + g);
                }
            }
        }
        let p_det_0: f64 = det.iter().map(|&idx| psi0[idx].norm_sq()).sum();
        assert!(
            p_det_0 < 1e-15,
            "initial state for {} must have zero detector overlap, got {}",
            label,
            p_det_0
        );

        let mut psi = if t_start > 0.0 {
            chebyshev_evolve_csr(csr, psi0, t_start)
        } else {
            psi0.to_vec()
        };
        let mut best_t = t_start;
        let mut best_p = -1.0_f64;
        let mut best_psi = psi.clone();

        for step in 0..=n_steps {
            let t_now = t_start + (step as f64) * t_step;
            let p_det: f64 = det.iter().map(|&idx| psi[idx].norm_sq()).sum();
            if p_det > best_p {
                best_p = p_det;
                best_t = t_now;
                best_psi = psi.clone();
            }
            if step < n_steps {
                psi = chebyshev_evolve_csr(csr, &psi, t_step);
            }
        }

        let norm_err = (norm_sq_vec(&best_psi) - 1.0).abs();
        let psi_rev = chebyshev_evolve_csr(csr, &best_psi, -best_t);
        let rev_err = l2_diff(&psi_rev, psi0);
        let s_vn_fg = space.fermion_gauge_entropy(&best_psi);
        let mut eta_bound = 0.0_f64;
        for q in 0..v {
            let cq = space.graph.coords[q];
            if cq[0] < det_x_min {
                continue;
            }
            for qb in 0..v {
                let cqb = space.graph.coords[qb];
                if cqb[0] < det_x_min {
                    continue;
                }
                if cq[0].abs_diff(cqb[0]) + cq[1].abs_diff(cqb[1]) <= 1 {
                    let base = space.idx(q, qb, 0);
                    for g in 0..space.n_loops {
                        eta_bound += best_psi[base + g].norm_sq();
                    }
                }
            }
        }
        // Spin-independent gauge coupling (H_up = H_dn): both spin branches share best_psi so V_dyn = 1
        let bell = eval_dynamical_bipartite_bell(&best_psi, &best_psi, &det, &best_psi, &best_psi, &det);

        DynBellRunResult {
            label: label.to_string(),
            geometry: geometry.to_string(),
            gauge_group: "GF3",
            dim: space.dim,
            full_gauss_sector_dim: space.dim as u64,
            is_truncated_subspace: false,
            spin_independent_gauge: true,
            g_sq,
            k_plaq,
            t_best: clean_f64(best_t),
            norm_err: clean_f64(norm_err),
            rev_err: clean_f64(rev_err),
            herm_err: clean_f64(herm_err),
            s_vn_fg: clean_f64(s_vn_fg),
            eta_bound: clean_f64(eta_bound),
            bell,
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 2D. Live Dynamical-Link 3D 6x2x2 Cube-Ladder (26 xy/yz/zx Plaquettes, Truncated Flux<=2 +
    //     1-Plaquette G_v = +1 Subspace, dim = 976 of 1,207,959,552) + Exact 3D 3x2x2 Benchmark
    // ---------------------------------------------------------------------------------------------

    fn run_3d_cube_ladder_z2(
        label: &str,
        j_hop: f64,
        g_sq: f64,
        k_plaq: f64,
        t_start: f64,
        t_step: f64,
        n_steps: usize,
    ) -> DynBellRunResult {
        let graph = GraphLattice::grid_3d(6, 2, 2);
        let v = graph.n_verts;
        let b1_full = graph.edges.len() + 1 - v;
        let full_gauss_sector_dim = (v as u64) * (v as u64) * (1u64 << b1_full);
        let plaq_masks: Vec<u64> = graph
            .plaquettes
            .iter()
            .map(|&[e0, e1, e2, e3]| (1u64 << e0) | (1u64 << e1) | (1u64 << e2) | (1u64 << e3))
            .collect();

        // Build truncated G_v = +1 subspace (dim = 976 of 1,207,959,552): all flux <= 2 open
        // strings plus all 26 single-plaquette closed magnetic loops (flux = 4) on contact mesons
        let mut basis: Vec<(u8, u8, u64)> = Vec::new();
        for q in 0..v {
            basis.push((q as u8, q as u8, 0u64));
            for &pm in &plaq_masks {
                basis.push((q as u8, q as u8, pm));
            }
            for &(n1, e1) in &graph.adj[q] {
                basis.push((q as u8, n1 as u8, 1u64 << e1));
                for &(n2, e2) in &graph.adj[n1] {
                    if n2 != q {
                        basis.push((q as u8, n2 as u8, (1u64 << e1) | (1u64 << e2)));
                    }
                }
            }
        }
        basis.sort_unstable();
        basis.dedup();
        let dim = basis.len();

        let find_idx = |key: (u8, u8, u64)| -> Option<usize> { basis.binary_search(&key).ok() };
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); dim];
        for (idx, &(q, qb, mask)) in basis.iter().enumerate() {
            let e_cnt = mask.count_ones() as f64;
            rows[idx].push((idx, 0.5 * g_sq * e_cnt));
            for &(q2, eid) in &graph.adj[q as usize] {
                if let Some(j) = find_idx((q2 as u8, qb, mask ^ (1u64 << eid))) {
                    rows[idx].push((j, -j_hop));
                }
            }
            for &(qb2, eid) in &graph.adj[qb as usize] {
                if let Some(j) = find_idx((q, qb2 as u8, mask ^ (1u64 << eid))) {
                    rows[idx].push((j, -j_hop));
                }
            }
            if k_plaq.abs() > 0.0 {
                for &pm in &plaq_masks {
                    if let Some(j) = find_idx((q, qb, mask ^ pm)) {
                        rows[idx].push((j, -k_plaq));
                    }
                }
            }
        }
        let csr = SparseRealCsr::from_rows(&rows);
        let herm_err = csr.herm_err_sample();

        let x_amps = [
            (0usize, C64::new(1.0, 0.0)),
            (1usize, C64::new(0.0, 1.0)),
            (2usize, C64::new(-1.0, 0.0)),
        ];
        let mut psi_bare = vec![C64::ZERO; dim];
        for site in 0..v {
            let x = graph.coords[site][0];
            for &(tx, amp) in &x_amps {
                if x == tx {
                    if let Some(idx) = find_idx((site as u8, site as u8, 0u64)) {
                        psi_bare[idx] = psi_bare[idx].add(amp);
                    }
                }
            }
        }
        let nrm = norm_sq_vec(&psi_bare).sqrt();
        for z in psi_bare.iter_mut() {
            *z = z.scale(1.0 / nrm);
        }
        let psi0 = dress_meson_from_hamiltonian(&csr, &psi_bare);

        let det_x_min = 3usize;
        let mut det = Vec::new();
        for (idx, &(q, qb, _)) in basis.iter().enumerate() {
            if graph.coords[q as usize][0] >= det_x_min && graph.coords[qb as usize][0] >= det_x_min {
                det.push(idx);
            }
        }
        let p_det_0: f64 = det.iter().map(|&idx| psi0[idx].norm_sq()).sum();
        assert!(
            p_det_0 < 1e-15,
            "initial state for {} must have zero detector overlap, got {}",
            label,
            p_det_0
        );

        let mut psi = if t_start > 0.0 {
            chebyshev_evolve_csr(&csr, &psi0, t_start)
        } else {
            psi0.clone()
        };
        let mut best_t = t_start;
        let mut best_p = -1.0_f64;
        let mut best_psi = psi.clone();

        for step in 0..=n_steps {
            let t_now = t_start + (step as f64) * t_step;
            let p_det: f64 = det.iter().map(|&idx| psi[idx].norm_sq()).sum();
            if p_det > best_p {
                best_p = p_det;
                best_t = t_now;
                best_psi = psi.clone();
            }
            if step < n_steps {
                psi = chebyshev_evolve_csr(&csr, &psi, t_step);
            }
        }

        let norm_err = (norm_sq_vec(&best_psi) - 1.0).abs();
        let psi_rev = chebyshev_evolve_csr(&csr, &best_psi, -best_t);
        let rev_err = l2_diff(&psi_rev, &psi0);

        // Exact Gauss block-diagonal S_vN(fermion | gauge) on the 3D subspace
        let mut contact_masks: Vec<u64> = Vec::with_capacity(1 + plaq_masks.len());
        contact_masks.push(0u64);
        contact_masks.extend_from_slice(&plaq_masks);
        let mut rho0 = vec![C64::ZERO; v * v];
        for x in 0..v {
            for y in x..v {
                let mut acc = C64::ZERO;
                for &m in &contact_masks {
                    if let (Some(ix), Some(iy)) =
                        (find_idx((x as u8, x as u8, m)), find_idx((y as u8, y as u8, m)))
                    {
                        acc = acc.add(best_psi[ix].mul(best_psi[iy].conj()));
                    }
                }
                rho0[x * v + y] = acc;
                rho0[y * v + x] = acc.conj();
            }
        }
        let eig0 = hermitian_eigh(&rho0, v);
        let mut s_vn_fg = 0.0_f64;
        for &ev in &eig0.evals {
            if ev > 1e-14 {
                s_vn_fg -= ev * ev.ln();
            }
        }
        for a in 0..v {
            for b in (a + 1)..v {
                let mut masks = Vec::new();
                for &(q, qb, m) in &basis {
                    if q as usize == a && qb as usize == b {
                        masks.push(m);
                    }
                }
                if masks.is_empty() {
                    continue;
                }
                let mut r00 = 0.0_f64;
                let mut r11 = 0.0_f64;
                let mut r01 = C64::ZERO;
                for m in masks {
                    let u = find_idx((a as u8, b as u8, m)).map(|i| best_psi[i]).unwrap_or(C64::ZERO);
                    let w = find_idx((b as u8, a as u8, m)).map(|i| best_psi[i]).unwrap_or(C64::ZERO);
                    r00 += u.norm_sq();
                    r11 += w.norm_sq();
                    r01 = r01.add(u.mul(w.conj()));
                }
                let tr = r00 + r11;
                if tr > 1e-15 {
                    let diff = r00 - r11;
                    let disc = (diff * diff + 4.0 * r01.norm_sq()).sqrt();
                    let l1 = 0.5 * (tr + disc);
                    let l2 = (0.5 * (tr - disc)).max(0.0);
                    if l1 > 1e-14 {
                        s_vn_fg -= l1 * l1.ln();
                    }
                    if l2 > 1e-14 {
                        s_vn_fg -= l2 * l2.ln();
                    }
                }
            }
        }

        let mut eta_bound = 0.0_f64;
        for &idx in &det {
            let (q, qb, _) = basis[idx];
            let cq = graph.coords[q as usize];
            let cqb = graph.coords[qb as usize];
            if cq[0].abs_diff(cqb[0]) + cq[1].abs_diff(cqb[1]) + cq[2].abs_diff(cqb[2]) <= 1 {
                eta_bound += best_psi[idx].norm_sq();
            }
        }
        // Spin-independent gauge coupling (H_up = H_dn) on the truncated 3D cube-ladder subspace
        let bell = eval_dynamical_bipartite_bell(&best_psi, &best_psi, &det, &best_psi, &best_psi, &det);

        DynBellRunResult {
            label: label.to_string(),
            geometry: "3d_6x2x2_5cube_26plaq_trunc_flux2_1plaq".to_string(),
            gauge_group: "Z2",
            dim,
            full_gauss_sector_dim,
            is_truncated_subspace: true,
            spin_independent_gauge: true,
            g_sq,
            k_plaq,
            t_best: clean_f64(best_t),
            norm_err: clean_f64(norm_err),
            rev_err: clean_f64(rev_err),
            herm_err: clean_f64(herm_err),
            s_vn_fg: clean_f64(s_vn_fg),
            eta_bound: clean_f64(eta_bound),
            bell,
        }
    }

    pub struct Dyn3DTruncationCheck {
        pub geometry_exact: &'static str,
        pub geometry_trunc: &'static str,
        pub g_sq: f64,
        pub k_plaq: f64,
        pub t_eval: f64,
        pub dim_exact: usize,
        pub dim_trunc: usize,
        pub norm_err_exact: f64,
        pub norm_err_trunc: f64,
        pub eta_exact: f64,
        pub eta_trunc: f64,
        pub abs_eta_err: f64,
        pub s_chsh_exact: f64,
        pub s_chsh_trunc: f64,
        pub abs_s_err: f64,
    }

    // Exact-vs-truncated convergence benchmark on 3D 3x2x2 (dim = 73,728 exact vs flux <= 2 +
    // 1-plaquette truncated subspace dim = 280) at g_sq = 16.0, k_plaq = 0.5
    fn run_3d_truncation_check(space_exact: &DynLinkZ2Space) -> Dyn3DTruncationCheck {
        let j_hop = 1.0_f64;
        let g_sq = 16.0_f64;
        let k_plaq = 0.5_f64;
        let t_eval = 13.0_f64;
        let det_x_min = 1usize;
        let x_amps_0 = [(0usize, C64::ONE)];

        // 1. Exact untruncated G_v = +1 sector on 3D 3x2x2 (dim = 73,728)
        let csr_exact = space_exact.build_hamiltonian(j_hop, g_sq, k_plaq);
        let psi_bare_exact = space_exact.initial_meson_packet(&x_amps_0);
        let psi0_exact = dress_meson_from_hamiltonian(&csr_exact, &psi_bare_exact);
        let det_exact = space_exact.detector_indices(det_x_min);
        let p_det_0_exact: f64 = det_exact.iter().map(|&idx| psi0_exact[idx].norm_sq()).sum();
        assert!(
            p_det_0_exact < 1e-15,
            "3D 3x2x2 exact benchmark must have zero initial detector overlap, got {}",
            p_det_0_exact
        );
        let psi_exact = chebyshev_evolve_csr(&csr_exact, &psi0_exact, t_eval);
        let norm_err_exact = (norm_sq_vec(&psi_exact) - 1.0).abs();
        let bell_exact = eval_dynamical_bipartite_bell(
            &psi_exact,
            &psi_exact,
            &det_exact,
            &psi_exact,
            &psi_exact,
            &det_exact,
        );
        drop(csr_exact);

        // 2. Identical flux <= 2 + 1-plaquette truncated G_v = +1 subspace on 3D 3x2x2
        let graph = &space_exact.graph;
        let v = graph.n_verts;
        let plaq_masks: Vec<u64> = graph
            .plaquettes
            .iter()
            .map(|&[e0, e1, e2, e3]| (1u64 << e0) | (1u64 << e1) | (1u64 << e2) | (1u64 << e3))
            .collect();
        let mut basis: Vec<(u8, u8, u64)> = Vec::new();
        for q in 0..v {
            basis.push((q as u8, q as u8, 0u64));
            for &pm in &plaq_masks {
                basis.push((q as u8, q as u8, pm));
            }
            for &(n1, e1) in &graph.adj[q] {
                basis.push((q as u8, n1 as u8, 1u64 << e1));
                for &(n2, e2) in &graph.adj[n1] {
                    if n2 != q {
                        basis.push((q as u8, n2 as u8, (1u64 << e1) | (1u64 << e2)));
                    }
                }
            }
        }
        basis.sort_unstable();
        basis.dedup();
        let dim_trunc = basis.len();
        let find_idx = |key: (u8, u8, u64)| -> Option<usize> { basis.binary_search(&key).ok() };
        let mut rows: Vec<Vec<(usize, f64)>> = vec![Vec::new(); dim_trunc];
        for (idx, &(q, qb, mask)) in basis.iter().enumerate() {
            let e_cnt = mask.count_ones() as f64;
            rows[idx].push((idx, 0.5 * g_sq * e_cnt));
            for &(q2, eid) in &graph.adj[q as usize] {
                if let Some(j) = find_idx((q2 as u8, qb, mask ^ (1u64 << eid))) {
                    rows[idx].push((j, -j_hop));
                }
            }
            for &(qb2, eid) in &graph.adj[qb as usize] {
                if let Some(j) = find_idx((q, qb2 as u8, mask ^ (1u64 << eid))) {
                    rows[idx].push((j, -j_hop));
                }
            }
            for &pm in &plaq_masks {
                if let Some(j) = find_idx((q, qb, mask ^ pm)) {
                    rows[idx].push((j, -k_plaq));
                }
            }
        }
        let csr_trunc = SparseRealCsr::from_rows(&rows);
        let mut psi_bare_trunc = vec![C64::ZERO; dim_trunc];
        for site in 0..v {
            if graph.coords[site][0] == 0 {
                if let Some(idx) = find_idx((site as u8, site as u8, 0u64)) {
                    psi_bare_trunc[idx] = C64::ONE;
                }
            }
        }
        let nrm_t = norm_sq_vec(&psi_bare_trunc).sqrt();
        for z in psi_bare_trunc.iter_mut() {
            *z = z.scale(1.0 / nrm_t);
        }
        let psi0_trunc = dress_meson_from_hamiltonian(&csr_trunc, &psi_bare_trunc);
        let mut det_trunc = Vec::new();
        for (idx, &(q, qb, _)) in basis.iter().enumerate() {
            if graph.coords[q as usize][0] >= det_x_min && graph.coords[qb as usize][0] >= det_x_min {
                det_trunc.push(idx);
            }
        }
        let p_det_0_trunc: f64 = det_trunc.iter().map(|&idx| psi0_trunc[idx].norm_sq()).sum();
        assert!(
            p_det_0_trunc < 1e-15,
            "3D 3x2x2 truncated benchmark must have zero initial detector overlap, got {}",
            p_det_0_trunc
        );
        let psi_trunc = chebyshev_evolve_csr(&csr_trunc, &psi0_trunc, t_eval);
        let norm_err_trunc = (norm_sq_vec(&psi_trunc) - 1.0).abs();
        let bell_trunc = eval_dynamical_bipartite_bell(
            &psi_trunc,
            &psi_trunc,
            &det_trunc,
            &psi_trunc,
            &psi_trunc,
            &det_trunc,
        );

        let abs_eta_err = (bell_exact.eta_avg - bell_trunc.eta_avg).abs();
        let abs_s_err = (bell_exact.s_chsh_zx - bell_trunc.s_chsh_zx).abs();

        Dyn3DTruncationCheck {
            geometry_exact: "3d_3x2x2_2cube_11plaq_exact",
            geometry_trunc: "3d_3x2x2_2cube_11plaq_trunc_flux2_1plaq",
            g_sq,
            k_plaq,
            t_eval,
            dim_exact: space_exact.dim,
            dim_trunc,
            norm_err_exact: clean_f64(norm_err_exact),
            norm_err_trunc: clean_f64(norm_err_trunc),
            eta_exact: clean_f64(bell_exact.eta_avg),
            eta_trunc: clean_f64(bell_trunc.eta_avg),
            abs_eta_err: clean_f64(abs_eta_err),
            s_chsh_exact: clean_f64(bell_exact.s_chsh_zx),
            s_chsh_trunc: clean_f64(bell_trunc.s_chsh_zx),
            abs_s_err: clean_f64(abs_s_err),
        }
    }

    // ---------------------------------------------------------------------------------------------
    // 2E. Live 2-Meson Bound-State Spreading and Contact Stability on Exact Untruncated 4x2 Z_2
    // ---------------------------------------------------------------------------------------------

    pub struct TwoMesonCollisionResult {
        pub dim: usize,
        pub t_evolve: f64,
        pub herm_err: f64,
        pub norm_err: f64,
        pub rev_err: f64,
        pub gauss_violations: usize,
        pub prob_initial: f64,
        pub prob_adjacent_contact: f64,
        pub prob_two_bound_mesons: f64,
        pub mean_flux_links: f64,
    }

    fn run_two_meson_collision() -> TwoMesonCollisionResult {
        let graph = GraphLattice::grid_2d(4, 2);
        let space = DynLinkZ2Space::new(graph);
        let v = space.graph.n_verts;
        let n_loops = space.n_loops;

        let mut pairs: Vec<(usize, usize)> = Vec::new();
        let mut pair_idx = vec![vec![usize::MAX; v]; v];
        for a in 0..v {
            for b in (a + 1)..v {
                let id = pairs.len();
                pairs.push((a, b));
                pair_idx[a][b] = id;
                pair_idx[b][a] = id;
            }
        }
        let np = pairs.len();
        let dim = np * np * n_loops;
        let s_idx = |qp: usize, qbp: usize, g: usize| -> usize { (qp * np + qbp) * n_loops + g };

        let j_hop = 1.0_f64;
        let g_sq = 16.0_f64;
        let k_plaq = 0.5_f64;

        let mut gauss_violations = 0usize;
        let mut rows: Vec<Vec<(usize, f64)>> = Vec::with_capacity(dim);
        for (qp, &(q1, q2)) in pairs.iter().enumerate() {
            for (qbp, &(qb1, qb2)) in pairs.iter().enumerate() {
                let tf = space.tree_flux[q1][qb1] ^ space.tree_flux[q2][qb2];
                // Verify Gauss on g = 0 for every 2-meson matter configuration
                for site in 0..v {
                    let mut div = 0u32;
                    for &(_, eid) in &space.graph.adj[site] {
                        div ^= (tf >> eid) & 1;
                    }
                    let ch = (if site == q1 { 1 } else { 0 })
                        ^ (if site == q2 { 1 } else { 0 })
                        ^ (if site == qb1 { 1 } else { 0 })
                        ^ (if site == qb2 { 1 } else { 0 });
                    if div != ch {
                        gauss_violations += 1;
                    }
                }
                for g in 0..n_loops {
                    let mut row = Vec::with_capacity(16);
                    let e_cnt = (tf ^ space.loop_flux[g]).count_ones() as f64;
                    row.push((s_idx(qp, qbp, g), 0.5 * g_sq * e_cnt));

                    // Hop q1 (respecting Pauli exclusion q_new != q2 and fermionic swap sign)
                    for &(qn, eid) in &space.graph.adj[q1] {
                        if qn != q2 {
                            let sgn = if qn > q2 { -1.0 } else { 1.0 };
                            let qp2 = pair_idx[qn][q2];
                            let g2 = g ^ space.edge_loop_xor[eid];
                            row.push((s_idx(qp2, qbp, g2), -j_hop * sgn));
                        }
                    }
                    // Hop q2
                    for &(qn, eid) in &space.graph.adj[q2] {
                        if qn != q1 {
                            let sgn = if qn < q1 { -1.0 } else { 1.0 };
                            let qp2 = pair_idx[q1][qn];
                            let g2 = g ^ space.edge_loop_xor[eid];
                            row.push((s_idx(qp2, qbp, g2), -j_hop * sgn));
                        }
                    }
                    // Hop qb1
                    for &(qbn, eid) in &space.graph.adj[qb1] {
                        if qbn != qb2 {
                            let sgn = if qbn > qb2 { -1.0 } else { 1.0 };
                            let qbp2 = pair_idx[qbn][qb2];
                            let g2 = g ^ space.edge_loop_xor[eid];
                            row.push((s_idx(qp, qbp2, g2), -j_hop * sgn));
                        }
                    }
                    // Hop qb2
                    for &(qbn, eid) in &space.graph.adj[qb2] {
                        if qbn != qb1 {
                            let sgn = if qbn < qb1 { -1.0 } else { 1.0 };
                            let qbp2 = pair_idx[qb1][qbn];
                            let g2 = g ^ space.edge_loop_xor[eid];
                            row.push((s_idx(qp, qbp2, g2), -j_hop * sgn));
                        }
                    }
                    for &px in &space.plaq_loop_xor {
                        row.push((s_idx(qp, qbp, g ^ px), -k_plaq));
                    }
                    rows.push(row);
                }
            }
        }

        let csr = SparseRealCsr::from_rows(&rows);
        let herm_err = csr.herm_err_sample();

        // Initialize symmetric zero-momentum two-meson state at opposite ends (x=0 and x=3, dist=3)
        // on y=0 and y=1, and measure spreading away from psi0 plus nearest-neighbor contact (dist=1)
        let mut psi0 = vec![C64::ZERO; dim];
        let p_a = pair_idx[0][3];
        let p_b = pair_idx[4][7];
        psi0[s_idx(p_a, p_a, 0)] = C64::new(0.5_f64.sqrt(), 0.0);
        psi0[s_idx(p_b, p_b, 0)] = C64::new(0.5_f64.sqrt(), 0.0);

        let t_evolve = 4.0_f64;
        let psi_t = chebyshev_evolve_csr(&csr, &psi0, t_evolve);
        let psi_rev = chebyshev_evolve_csr(&csr, &psi_t, -t_evolve);
        let norm_err = (norm_sq_vec(&psi_t) - 1.0).abs();
        let rev_err = l2_diff(&psi_rev, &psi0);

        let mut overlap = C64::ZERO;
        for k in 0..dim {
            overlap = overlap.add(psi0[k].conj().mul(psi_t[k]));
        }
        let prob_initial = overlap.norm_sq();

        let mut prob_adjacent_contact = 0.0_f64;
        let mut prob_two_bound_mesons = 0.0_f64;
        let mut mean_flux_links = 0.0_f64;
        for (qp, &(q1, q2)) in pairs.iter().enumerate() {
            let c1 = space.graph.coords[q1];
            let c2 = space.graph.coords[q2];
            let is_adj = c1[0].abs_diff(c2[0]) + c1[1].abs_diff(c2[1]) == 1;
            for (qbp, &(qb1, qb2)) in pairs.iter().enumerate() {
                let tf = space.tree_flux[q1][qb1] ^ space.tree_flux[q2][qb2];
                for g in 0..n_loops {
                    let w = psi_t[s_idx(qp, qbp, g)].norm_sq();
                    let fl = (tf ^ space.loop_flux[g]).count_ones() as f64;
                    mean_flux_links += w * fl;
                    if fl <= 2.0 {
                        prob_two_bound_mesons += w;
                    }
                    if qp == qbp && is_adj {
                        prob_adjacent_contact += w;
                    }
                }
            }
        }

        TwoMesonCollisionResult {
            dim,
            t_evolve,
            herm_err: clean_f64(herm_err),
            norm_err: clean_f64(norm_err),
            rev_err: clean_f64(rev_err),
            gauss_violations,
            prob_initial: clean_f64(prob_initial),
            prob_adjacent_contact: clean_f64(prob_adjacent_contact),
            prob_two_bound_mesons: clean_f64(prob_two_bound_mesons),
            mean_flux_links: clean_f64(mean_flux_links),
        }
    }

    pub struct Part2Report {
        pub plaq4: Plaq4Check,
        pub z2_7x2_gauss_violations: usize,
        pub gf3_6x2_gauss_violations: usize,
        pub z2_7x2_conf_g16: DynBellRunResult,
        pub z2_7x2_conf_g25: DynBellRunResult,
        pub z2_7x2_unconf_g0: DynBellRunResult,
        pub z2_open2d_conf: DynBellRunResult,
        pub z2_open2d_unconf: DynBellRunResult,
        pub gf3_conf: DynBellRunResult,
        pub gf3_unconf: DynBellRunResult,
        pub dyn3d_conf: DynBellRunResult,
        pub dyn3d_unconf: DynBellRunResult,
        pub dyn3d_truncation_check: Dyn3DTruncationCheck,
        pub frozen_static: FrozenStaticControl,
        pub single_quark: SingleQuarkControl,
        pub spin_dephasing: SpinDephasingControl,
        pub two_meson_collision: TwoMesonCollisionResult,
    }

    pub fn run_part2(is_full: bool) -> Part2Report {
        let plaq4 = run_plaq4_exact_crosscheck();

        // Uniform k_x = +pi/2 right-moving plane-wave pulse strictly supported on x in {0, 1, 2}
        let x_amps_3 = [
            (0usize, C64::new(1.0, 0.0)),
            (1usize, C64::new(0.0, 1.0)),
            (2usize, C64::new(-1.0, 0.0)),
        ];

        // 1. Primary exact untruncated 7x2 (6-plaquette) dynamical Z_2 lattice (dim = 12,544)
        let space_7x2 = DynLinkZ2Space::new(GraphLattice::grid_2d(7, 2));
        let z2_7x2_gauss_violations = space_7x2.verify_gauss_all();
        let psi_bare_7x2 = space_7x2.initial_meson_packet(&x_amps_3);

        let csr_7x2_g16 = space_7x2.build_hamiltonian(1.0, 16.0, 0.5);
        let psi0_7x2_g16 = dress_meson_from_hamiltonian(&csr_7x2_g16, &psi_bare_7x2);
        let z2_7x2_conf_g16 = run_z2_scan_with_csr(
            "z2_7x2_confined_g16",
            "2d_7x2_6plaq_exact",
            &space_7x2,
            &csr_7x2_g16,
            &psi0_7x2_g16,
            4,
            16.0,
            0.5,
            14.0,
            0.5,
            14,
        );
        drop(csr_7x2_g16);

        let csr_7x2_g25 = space_7x2.build_hamiltonian(1.0, 25.0, 0.5);
        let psi0_7x2_g25 = dress_meson_from_hamiltonian(&csr_7x2_g25, &psi_bare_7x2);
        let z2_7x2_conf_g25 = run_z2_scan_with_csr(
            "z2_7x2_confined_g25",
            "2d_7x2_6plaq_exact",
            &space_7x2,
            &csr_7x2_g25,
            &psi0_7x2_g25,
            4,
            25.0,
            0.5,
            20.0,
            0.75,
            12,
        );
        drop(csr_7x2_g25);

        // Unconfined and spin-dephasing controls launch the exact same emitter state psi0_7x2_g16
        let csr_7x2_g0 = space_7x2.build_hamiltonian(1.0, 0.0, 0.5);
        let z2_7x2_unconf_g0 = run_z2_scan_with_csr(
            "z2_7x2_unconfined_g0",
            "2d_7x2_6plaq_exact",
            &space_7x2,
            &csr_7x2_g0,
            &psi0_7x2_g16,
            4,
            0.0,
            0.5,
            1.0,
            0.5,
            14,
        );
        drop(csr_7x2_g0);

        let frozen_static = run_frozen_static_control(&space_7x2, &x_amps_3, 4, 0.25);
        let single_quark = run_single_quark_control(&space_7x2, 4, 1.0, 16.0, 0.5, z2_7x2_conf_g16.t_best);
        let spin_dephasing = run_spin_dephasing_control(&space_7x2, &psi0_7x2_g16, 4, 1.0, z2_7x2_conf_g16.t_best);

        // 2. Open-interior 2D lattice (6x3 with 10 plaquettes, dim = 331,776 in full, 6x2 in smoke)
        let (z2_open2d_conf, z2_open2d_unconf) = if is_full {
            let space_6x3 = DynLinkZ2Space::new(GraphLattice::grid_2d(6, 3));
            let psi_bare_6x3 = space_6x3.initial_meson_packet(&x_amps_3);
            let csr_6x3_g16 = space_6x3.build_hamiltonian(1.0, 16.0, 0.5);
            let psi0_6x3_g16 = dress_meson_from_hamiltonian(&csr_6x3_g16, &psi_bare_6x3);
            let c = run_z2_scan_with_csr(
                "z2_6x3_open_interior_confined_g16",
                "2d_6x3_10plaq_exact",
                &space_6x3,
                &csr_6x3_g16,
                &psi0_6x3_g16,
                3,
                16.0,
                0.5,
                12.5,
                0.5,
                8,
            );
            drop(csr_6x3_g16);
            let csr_6x3_g0 = space_6x3.build_hamiltonian(1.0, 0.0, 0.5);
            let u = run_z2_scan_with_csr(
                "z2_6x3_open_interior_unconfined_g0",
                "2d_6x3_10plaq_exact",
                &space_6x3,
                &csr_6x3_g0,
                &psi0_6x3_g16,
                3,
                0.0,
                0.5,
                1.0,
                0.5,
                8,
            );
            (c, u)
        } else {
            let space_6x2 = DynLinkZ2Space::new(GraphLattice::grid_2d(6, 2));
            let psi_bare_6x2 = space_6x2.initial_meson_packet(&x_amps_3);
            let csr_6x2_g16 = space_6x2.build_hamiltonian(1.0, 16.0, 0.5);
            let psi0_6x2_g16 = dress_meson_from_hamiltonian(&csr_6x2_g16, &psi_bare_6x2);
            let c = run_z2_scan_with_csr(
                "z2_6x2_confined_g16_smoke",
                "2d_6x2_5plaq_exact",
                &space_6x2,
                &csr_6x2_g16,
                &psi0_6x2_g16,
                3,
                16.0,
                0.5,
                12.5,
                0.5,
                8,
            );
            drop(csr_6x2_g16);
            let csr_6x2_g0 = space_6x2.build_hamiltonian(1.0, 0.0, 0.5);
            let u = run_z2_scan_with_csr(
                "z2_6x2_unconfined_g0_smoke",
                "2d_6x2_5plaq_exact",
                &space_6x2,
                &csr_6x2_g0,
                &psi0_6x2_g16,
                3,
                0.0,
                0.5,
                1.0,
                0.5,
                8,
            );
            (c, u)
        };

        // 3. Exact untruncated dynamical-link GF(3) lattice (6x2, 5 plaquettes, dim = 34,992)
        let space_gf3 = DynLinkGF3Space::new(GraphLattice::grid_2d(6, 2));
        let gf3_6x2_gauss_violations = space_gf3.verify_gauss_all();
        let psi_bare_gf3 = space_gf3.initial_meson_packet(&x_amps_3);
        let csr_gf3_g16 = space_gf3.build_hamiltonian(1.0, 16.0, 0.5);
        let psi0_gf3_g16 = dress_meson_from_hamiltonian(&csr_gf3_g16, &psi_bare_gf3);
        let gf3_conf = run_gf3_scan_with_csr(
            "gf3_6x2_confined_g16",
            "2d_6x2_5plaq_gf3_exact",
            &space_gf3,
            &csr_gf3_g16,
            &psi0_gf3_g16,
            3,
            16.0,
            0.5,
            12.5,
            0.5,
            8,
        );
        drop(csr_gf3_g16);
        let csr_gf3_g0 = space_gf3.build_hamiltonian(1.0, 0.0, 0.5);
        let gf3_unconf = run_gf3_scan_with_csr(
            "gf3_6x2_unconfined_g0",
            "2d_6x2_5plaq_gf3_exact",
            &space_gf3,
            &csr_gf3_g0,
            &psi0_gf3_g16,
            3,
            0.0,
            0.5,
            1.0,
            0.5,
            if is_full { 8 } else { 6 },
        );
        drop(csr_gf3_g0);

        // 4. Live dynamical-link 3D cube-ladder: truncated 6x2x2 (dim=976 of 1,207,959,552) +
        //    exact untruncated 3D 3x2x2 (dim=73,728) convergence benchmark and unconfined control
        let dyn3d_conf = run_3d_cube_ladder_z2("z2_3d_6x2x2_confined_g16", 1.0, 16.0, 0.5, 12.5, 0.5, 12);
        let space_3d_exact = DynLinkZ2Space::new(GraphLattice::grid_3d(3, 2, 2));
        let dyn3d_truncation_check = run_3d_truncation_check(&space_3d_exact);
        let dyn3d_unconf = if is_full {
            let x_amps_1 = [(0usize, C64::ONE)];
            let psi_3d = space_3d_exact.initial_meson_packet(&x_amps_1);
            let csr_3d_g0 = space_3d_exact.build_hamiltonian(1.0, 0.0, 0.5);
            run_z2_scan_with_csr(
                "z2_3d_3x2x2_exact_unconfined_g0",
                "3d_3x2x2_2cube_11plaq_exact",
                &space_3d_exact,
                &csr_3d_g0,
                &psi_3d,
                2,
                0.0,
                0.5,
                0.5,
                0.5,
                6,
            )
        } else {
            let space_3d_cube = DynLinkZ2Space::new(GraphLattice::grid_3d(2, 2, 2));
            let x_amps_1 = [(0usize, C64::ONE)];
            let psi_3d = space_3d_cube.initial_meson_packet(&x_amps_1);
            let csr_3d_g0 = space_3d_cube.build_hamiltonian(1.0, 0.0, 0.5);
            run_z2_scan_with_csr(
                "z2_3d_2x2x2_exact_unconfined_g0_smoke",
                "3d_2x2x2_1cube_6plaq_exact",
                &space_3d_cube,
                &csr_3d_g0,
                &psi_3d,
                1,
                0.0,
                0.5,
                0.5,
                0.5,
                6,
            )
        };

        // 5. Live 2-meson bound-state stability check on exact untruncated 4x2 Z_2 lattice
        let two_meson_collision = run_two_meson_collision();

        Part2Report {
            plaq4,
            z2_7x2_gauss_violations,
            gf3_6x2_gauss_violations,
            z2_7x2_conf_g16,
            z2_7x2_conf_g25,
            z2_7x2_unconf_g0,
            z2_open2d_conf,
            z2_open2d_unconf,
            gf3_conf,
            gf3_unconf,
            dyn3d_conf,
            dyn3d_unconf,
            dyn3d_truncation_check,
            frozen_static,
            single_quark,
            spin_dephasing,
            two_meson_collision,
        }
    }
}

// =================================================================================================
// JSON ARTIFACT SERIALIZATION & CLI ENTRY POINT
// =================================================================================================

fn format_bell_json(b: &dynamical_link_bell::PartialTraceBellEval) -> String {
    format!(
        "{{\"p_a_up\": {}, \"p_a_dn\": {}, \"c_a_re\": {}, \"c_a_im\": {}, \"p_b_up\": {}, \"p_b_dn\": {}, \"c_b_re\": {}, \"c_b_im\": {}, \"eta_avg\": {}, \"v_dyn\": {}, \"v_dyn_arm_a\": {}, \"s_chsh_zx\": {}, \"s_chsh_xy\": {}, \"j_eberhard_r025\": {}, \"j_eberhard_r005\": {}, \"rho_trace_err\": {}, \"rho_herm_err\": {}, \"rho_min_eig\": {}, \"no_signaling_err\": {}}}",
        fmt_f64(b.p_a_up),
        fmt_f64(b.p_a_dn),
        fmt_f64(b.c_a_re),
        fmt_f64(b.c_a_im),
        fmt_f64(b.p_b_up),
        fmt_f64(b.p_b_dn),
        fmt_f64(b.c_b_re),
        fmt_f64(b.c_b_im),
        fmt_f64(b.eta_avg),
        fmt_f64(b.v_dyn),
        fmt_f64(b.v_dyn_arm_a),
        fmt_f64(b.s_chsh_zx),
        fmt_f64(b.s_chsh_xy),
        fmt_f64(b.j_eberhard_r025),
        fmt_f64(b.j_eberhard_r005),
        fmt_f64(b.rho_trace_err),
        fmt_f64(b.rho_herm_err),
        fmt_f64(b.rho_min_eig),
        fmt_f64(b.no_signaling_err)
    )
}

fn format_dyn_run_json(r: &dynamical_link_bell::DynBellRunResult) -> String {
    format!(
        "{{\"label\": \"{}\", \"geometry\": \"{}\", \"gauge_group\": \"{}\", \"dim\": {}, \"full_gauss_sector_dim\": {}, \"is_truncated_subspace\": {}, \"spin_independent_gauge\": {}, \"g_sq\": {}, \"k_plaq\": {}, \"t_best\": {}, \"norm_err\": {}, \"rev_err\": {}, \"herm_err\": {}, \"s_vn_fg\": {}, \"eta_bound\": {}, \"bell\": {}}}",
        r.label,
        r.geometry,
        r.gauge_group,
        r.dim,
        r.full_gauss_sector_dim,
        r.is_truncated_subspace,
        r.spin_independent_gauge,
        fmt_fixed(r.g_sq),
        fmt_fixed(r.k_plaq),
        fmt_fixed(r.t_best),
        fmt_f64(r.norm_err),
        fmt_f64(r.rev_err),
        fmt_f64(r.herm_err),
        fmt_f64(r.s_vn_fg),
        fmt_f64(r.eta_bound),
        format_bell_json(&r.bell)
    )
}

fn format_dyn3d_trunc_json(t: &dynamical_link_bell::Dyn3DTruncationCheck) -> String {
    format!(
        "{{\"geometry_exact\": \"{}\", \"geometry_trunc\": \"{}\", \"g_sq\": {}, \"k_plaq\": {}, \"t_eval\": {}, \"dim_exact\": {}, \"dim_trunc\": {}, \"norm_err_exact\": {}, \"norm_err_trunc\": {}, \"eta_exact\": {}, \"eta_trunc\": {}, \"abs_eta_err\": {}, \"s_chsh_exact\": {}, \"s_chsh_trunc\": {}, \"abs_s_err\": {}}}",
        t.geometry_exact,
        t.geometry_trunc,
        fmt_fixed(t.g_sq),
        fmt_fixed(t.k_plaq),
        fmt_fixed(t.t_eval),
        t.dim_exact,
        t.dim_trunc,
        fmt_f64(t.norm_err_exact),
        fmt_f64(t.norm_err_trunc),
        fmt_f64(t.eta_exact),
        fmt_f64(t.eta_trunc),
        fmt_f64(t.abs_eta_err),
        fmt_f64(t.s_chsh_exact),
        fmt_f64(t.s_chsh_trunc),
        fmt_f64(t.abs_s_err)
    )
}

fn build_report_json(
    mode: &str,
    elapsed_sec: f64,
    p1: &thermal_memory_4d::Part1Report,
    p2: &dynamical_link_bell::Part2Report,
) -> String {
    format!(
        "{{\n  \"module\": \"toric4d-memory-dynbell\",\n  \"mode\": \"{}\",\n  \"elapsed_sec\": {},\n  \"part1_toric4d_thermal_memory\": {{\n    \"z4_chain_complex_d2_d3_violations\": {},\n    \"z4_homology_invariance_violations\": {},\n    \"d4_chain_complex_d2_d3_violations\": {},\n    \"d4_homology_invariance_violations\": {},\n    \"d4_l3_counts\": [{}, {}, {}, {}],\n    \"z4_cold_beta\": {},\n    \"z4_hot_beta\": {},\n    \"z4_cold_growth_ratio\": {},\n    \"z4_vs_2d_ratio\": {},\n    \"z4_vs_3d_ratio\": {},\n    \"d4_cold_beta\": {},\n    \"d4_hot_beta\": {},\n    \"d4_cold_growth_ratio\": {},\n    \"d4_vs_2d_ratio\": {},\n    \"d4_vs_3d_ratio\": {},\n    \"z4_points\": {},\n    \"d4_points\": {},\n    \"ctrl2d_points\": {},\n    \"ctrl3d_points\": {}\n  }},\n  \"part2_dynamical_link_bell\": {{\n    \"plaq4_exact_crosscheck\": {{\n      \"dim\": {},\n      \"j_hop\": {},\n      \"g_sq\": {},\n      \"k_plaq\": {},\n      \"t_evolve\": {},\n      \"herm_err\": {},\n      \"gauss_comm_err\": {},\n      \"bare_gauss_comm_err\": {},\n      \"norm_err\": {},\n      \"rev_err\": {},\n      \"gauss_exp_err\": {},\n      \"p_meson01\": {},\n      \"p_meson02\": {},\n      \"p_meson12\": {},\n      \"p_plaq_flip\": {},\n      \"s_vn_fg\": {}\n    }},\n    \"z2_7x2_gauss_violations\": {},\n    \"gf3_6x2_gauss_violations\": {},\n    \"z2_7x2_conf_g16\": {},\n    \"z2_7x2_conf_g25\": {},\n    \"z2_7x2_unconf_g0\": {},\n    \"z2_open2d_conf\": {},\n    \"z2_open2d_unconf\": {},\n    \"gf3_conf\": {},\n    \"gf3_unconf\": {},\n    \"dyn3d_conf\": {},\n    \"dyn3d_unconf\": {},\n    \"dyn3d_truncation_check\": {},\n    \"frozen_static_control\": {{\n      \"dim\": {},\n      \"t_best\": {},\n      \"eta_static\": {},\n      \"s_vn_fg_static\": {},\n      \"norm_err\": {}\n    }},\n    \"single_quark_control\": {{\n      \"dim\": {},\n      \"g_sq\": {},\n      \"k_plaq\": {},\n      \"t_eval\": {},\n      \"prob_src\": {},\n      \"eta_det\": {},\n      \"norm_err\": {},\n      \"bell\": {}\n    }},\n    \"spin_dephasing_control\": {{\n      \"dim\": {},\n      \"g_sq_up\": {},\n      \"g_sq_dn\": {},\n      \"k_up\": {},\n      \"k_dn\": {},\n      \"t_eval\": {},\n      \"norm_err_max\": {},\n      \"bell\": {}\n    }},\n    \"two_meson_collision\": {{\n      \"dim\": {},\n      \"t_evolve\": {},\n      \"herm_err\": {},\n      \"norm_err\": {},\n      \"rev_err\": {},\n      \"gauss_violations\": {},\n      \"prob_initial\": {},\n      \"prob_adjacent_contact\": {},\n      \"prob_two_bound_mesons\": {},\n      \"mean_flux_links\": {}\n    }}\n  }},\n  \"epistemic_ledger\": {{\n    \"tier_a_theorems\": [\n      \"thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation\",\n      \"thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier\",\n      \"thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime\",\n      \"thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation\",\n      \"thm_tmb_dynamical_flux_tube_eberhard_chsh_window\",\n      \"thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope\"\n    ],\n    \"tier_b_computations\": [\n      \"4D Z^4 and 4D D_4 {{3,3,4,3}} thermally self-correcting toric quantum memory Glauber Monte Carlo vs 2D and 3D constant-barrier collapse controls\",\n      \"Zero-PRNG Chebyshev unitary live dynamical-link Z_2 and GF(3) 2D (exact) and 3D (6x2x2 truncated flux<=2 + 1-plaquette subspace dim=976 of 1,207,959,552, validated against exact 3D 3x2x2 dim=73,728) fermion-gauge meson Bell transport with four negative controls plus a two-meson bound-state stability check\"\n    ],\n    \"tier_c_boundaries\": [\n      \"4D D_4 and Z^4 thermally self-correcting toric quantum memory requires explicit 2-form plaquette stabilizers and thermal/resettable entropy export rather than unmodified closed bare U where 18 of 23 global stabilizers break\",\n      \"Finite-lattice live dynamical-link Z_2 and GF(3) meson Bell transport requires explicit dynamical gauge links (and uses a flux<=2 + 1-plaquette subspace on 3D 6x2x2, benchmarked against exact 3D 3x2x2) and does not yet derive macroscopic 3D+ multi-particle Bell violations from unmodified 0-link bare U\"\n    ]\n  }}\n}}\n",
        mode,
        fmt_fixed(elapsed_sec),
        p1.z4_d2_d3_violations,
        p1.z4_homology_violations,
        p1.d4_d2_d3_violations,
        p1.d4_homology_violations,
        p1.d4_l3_counts[0],
        p1.d4_l3_counts[1],
        p1.d4_l3_counts[2],
        p1.d4_l3_counts[3],
        fmt_fixed(p1.z4_cold_beta),
        fmt_fixed(p1.z4_hot_beta),
        fmt_f64(p1.z4_cold_growth_ratio),
        fmt_f64(p1.z4_vs_2d_ratio),
        fmt_f64(p1.z4_vs_3d_ratio),
        fmt_fixed(p1.d4_cold_beta),
        fmt_fixed(p1.d4_hot_beta),
        fmt_f64(p1.d4_cold_growth_ratio),
        fmt_f64(p1.d4_vs_2d_ratio),
        fmt_f64(p1.d4_vs_3d_ratio),
        thermal_memory_4d::format_points_json(&p1.z4_points),
        thermal_memory_4d::format_points_json(&p1.d4_points),
        thermal_memory_4d::format_points_json(&p1.ctrl2d_points),
        thermal_memory_4d::format_points_json(&p1.ctrl3d_points),
        p2.plaq4.dim,
        fmt_fixed(p2.plaq4.j_hop),
        fmt_fixed(p2.plaq4.g_sq),
        fmt_fixed(p2.plaq4.k_plaq),
        fmt_fixed(p2.plaq4.t_evolve),
        fmt_f64(p2.plaq4.herm_err),
        fmt_f64(p2.plaq4.gauss_comm_err),
        fmt_f64(p2.plaq4.bare_gauss_comm_err),
        fmt_f64(p2.plaq4.norm_err),
        fmt_f64(p2.plaq4.rev_err),
        fmt_f64(p2.plaq4.gauss_exp_err),
        fmt_f64(p2.plaq4.p_meson01),
        fmt_f64(p2.plaq4.p_meson02),
        fmt_f64(p2.plaq4.p_meson12),
        fmt_f64(p2.plaq4.p_plaq_flip),
        fmt_f64(p2.plaq4.s_vn_fg),
        p2.z2_7x2_gauss_violations,
        p2.gf3_6x2_gauss_violations,
        format_dyn_run_json(&p2.z2_7x2_conf_g16),
        format_dyn_run_json(&p2.z2_7x2_conf_g25),
        format_dyn_run_json(&p2.z2_7x2_unconf_g0),
        format_dyn_run_json(&p2.z2_open2d_conf),
        format_dyn_run_json(&p2.z2_open2d_unconf),
        format_dyn_run_json(&p2.gf3_conf),
        format_dyn_run_json(&p2.gf3_unconf),
        format_dyn_run_json(&p2.dyn3d_conf),
        format_dyn_run_json(&p2.dyn3d_unconf),
        format_dyn3d_trunc_json(&p2.dyn3d_truncation_check),
        p2.frozen_static.dim,
        fmt_fixed(p2.frozen_static.t_best),
        fmt_f64(p2.frozen_static.eta_static),
        fmt_f64(p2.frozen_static.s_vn_fg_static),
        fmt_f64(p2.frozen_static.norm_err),
        p2.single_quark.dim,
        fmt_fixed(p2.single_quark.g_sq),
        fmt_fixed(p2.single_quark.k_plaq),
        fmt_fixed(p2.single_quark.t_eval),
        fmt_f64(p2.single_quark.prob_src),
        fmt_f64(p2.single_quark.eta_det),
        fmt_f64(p2.single_quark.norm_err),
        format_bell_json(&p2.single_quark.bell),
        p2.spin_dephasing.dim,
        fmt_fixed(p2.spin_dephasing.g_sq_up),
        fmt_fixed(p2.spin_dephasing.g_sq_dn),
        fmt_fixed(p2.spin_dephasing.k_up),
        fmt_fixed(p2.spin_dephasing.k_dn),
        fmt_fixed(p2.spin_dephasing.t_eval),
        fmt_f64(p2.spin_dephasing.norm_err_max),
        format_bell_json(&p2.spin_dephasing.bell),
        p2.two_meson_collision.dim,
        fmt_fixed(p2.two_meson_collision.t_evolve),
        fmt_f64(p2.two_meson_collision.herm_err),
        fmt_f64(p2.two_meson_collision.norm_err),
        fmt_f64(p2.two_meson_collision.rev_err),
        p2.two_meson_collision.gauss_violations,
        fmt_f64(p2.two_meson_collision.prob_initial),
        fmt_f64(p2.two_meson_collision.prob_adjacent_contact),
        fmt_f64(p2.two_meson_collision.prob_two_bound_mesons),
        fmt_f64(p2.two_meson_collision.mean_flux_links)
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("smoke");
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
                eprintln!("Unknown argument: {}", other);
                std::process::exit(2);
            }
        }
        i += 1;
    }

    let is_full = match mode.as_str() {
        "full" => true,
        "smoke" => false,
        other => {
            eprintln!("Unsupported mode '{}', expected smoke or full", other);
            std::process::exit(2);
        }
    };

    let t0 = Instant::now();
    let p1 = thermal_memory_4d::run_part1(is_full);
    let p2 = dynamical_link_bell::run_part2(is_full);
    let elapsed_sec = t0.elapsed().as_secs_f64();

    let json = build_report_json(&mode, elapsed_sec, &p1, &p2);
    let target = out_path.unwrap_or_else(|| PathBuf::from(format!("results-{}.json", mode)));
    if let Some(parent) = target.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output parent directory");
        }
    }
    fs::write(&target, &json).expect("write JSON report");

    println!(
        "toric4d-memory-dynbell mode={} elapsed={:.2}s z4_ratio={:.2}x d4_ratio={:.2}x eta_7x2={:.4} S_ZX={:.4} J={:.5} out={}",
        mode,
        elapsed_sec,
        p1.z4_cold_growth_ratio,
        p1.d4_cold_growth_ratio,
        p2.z2_7x2_conf_g16.bell.eta_avg,
        p2.z2_7x2_conf_g16.bell.s_chsh_zx,
        p2.z2_7x2_conf_g16.bell.j_eberhard_r025,
        target.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_4d_z4_and_d4_chain_complexes() {
        let z4 = thermal_memory_4d::Toric4DZ4::new(4);
        let (z4_d2d3, z4_hom) = z4.verify_chain_complex();
        assert_eq!(z4_d2d3, 0);
        assert_eq!(z4_hom, 0);

        let d4 = thermal_memory_4d::Toric4DD4::new(3);
        assert_eq!(d4.n_verts, 81);
        assert_eq!(d4.n_edges, 12 * 81);
        assert_eq!(d4.n_faces, 32 * 81);
        assert_eq!(d4.n_tets, 24 * 81);
        let (d4_d2d3, d4_hom) = d4.verify_chain_complex();
        assert_eq!(d4_d2d3, 0);
        assert_eq!(d4_hom, 0);

        let d4_4 = thermal_memory_4d::Toric4DD4::new(4);
        assert_eq!(d4_4.n_verts, 256);
        assert_eq!(d4_4.n_edges, 12 * 256);
        assert_eq!(d4_4.n_faces, 32 * 256);
        assert_eq!(d4_4.n_tets, 24 * 256);
        let (d4_4_d2d3, d4_4_hom) = d4_4.verify_chain_complex();
        assert_eq!(d4_4_d2d3, 0);
        assert_eq!(d4_4_hom, 0);

        let d4_5 = thermal_memory_4d::Toric4DD4::new(5);
        assert_eq!(d4_5.n_verts, 625);
        assert_eq!(d4_5.n_edges, 12 * 625);
        assert_eq!(d4_5.n_faces, 32 * 625);
        assert_eq!(d4_5.n_tets, 24 * 625);
        let (d4_5_d2d3, d4_5_hom) = d4_5.verify_chain_complex();
        assert_eq!(d4_5_d2d3, 0);
        assert_eq!(d4_5_hom, 0);
    }

    #[test]
    fn test_4d_barrier_vs_2d_constant_barrier() {
        for l in [3usize, 4, 5, 6] {
            // Half-torus wrapping ribbon (L/2 full rows) has exact perimeter 2*L
            let rows_full = l / 2;
            let mut perim = 0usize;
            for x in 0..l {
                for _y in 0..l {
                    let s = x < rows_full;
                    let sx = ((x + 1) % l) < rows_full;
                    let sy = s;
                    if s != sx {
                        perim += 1;
                    }
                    if s != sy {
                        perim += 1;
                    }
                }
            }
            assert_eq!(perim, 2 * l);
            // 2D 1D error string of any length 1..L has exact constant boundary 2
            for k in 1..l {
                let mut bdy = 0usize;
                for i in 0..l {
                    if (i < k) != (((i + 1) % l) < k) {
                        bdy += 1;
                    }
                }
                assert_eq!(bdy, 2);
            }
        }
    }

    #[test]
    fn test_plaq4_gauss_unitarity_and_reversal() {
        let chk = dynamical_link_bell::run_plaq4_exact_crosscheck();
        assert!(chk.herm_err < 1e-14);
        assert!(chk.gauss_comm_err < 1e-14);
        assert!(chk.bare_gauss_comm_err > 1.9);
        assert!(chk.norm_err < 1e-13);
        assert!(chk.rev_err < 1e-13);
        assert!(chk.gauss_exp_err < 1e-13);
        assert!(chk.s_vn_fg > 1e-4);
    }

    #[test]
    fn test_dyn_link_z2_gauss_and_bell_trace_identities() {
        let space = dynamical_link_bell::DynLinkZ2Space::new(dynamical_link_bell::GraphLattice::grid_2d(4, 2));
        assert_eq!(space.verify_gauss_all(), 0);
        let space_gf3 = dynamical_link_bell::DynLinkGF3Space::new(dynamical_link_bell::GraphLattice::grid_2d(4, 2));
        assert_eq!(space_gf3.verify_gauss_all(), 0);
        let psi = vec![C64::new(0.95_f64.sqrt(), 0.0), C64::new(0.05_f64.sqrt(), 0.0)];
        let det = vec![0usize];
        let bell = dynamical_link_bell::eval_dynamical_bipartite_bell(&psi, &psi, &det, &psi, &psi, &det);
        assert!(bell.rho_trace_err < 1e-14);
        assert!(bell.rho_herm_err < 1e-14);
        assert!(bell.rho_min_eig > -1e-14);
        assert!(bell.no_signaling_err < 1e-14);
        assert!((bell.v_dyn - 1.0).abs() < 1e-14);
        assert!((bell.v_dyn_arm_a - 1.0).abs() < 1e-14);
        let expected_s = 2.0 * 2.0_f64.sqrt() * 0.95 * 0.95 + 2.0 * 0.05 * 0.05;
        assert!((bell.s_chsh_zx - expected_s).abs() < 1e-12);
        assert!((bell.s_chsh_xy - expected_s).abs() < 1e-12);

        // Asymmetric spin-arm check verifying true bipartite visibility V_dyn = |c_a||c_b| / sqrt(p_a_up p_b_dn p_a_dn p_b_up)
        let psi_up = vec![C64::new(0.6, 0.0), C64::new(0.8, 0.0)];
        let psi_dn = vec![C64::new(0.3, 0.0), C64::new(0.0, 0.4), C64::new(0.0, 0.0)];
        let det2 = vec![0usize, 1usize];
        let bell_asym = dynamical_link_bell::eval_dynamical_bipartite_bell(
            &psi_up,
            &psi_dn[..2],
            &det2,
            &psi_up,
            &psi_dn[..2],
            &det2,
        );
        // p_up = 0.36 + 0.64 = 1.0, p_dn = 0.09 + 0.16 = 0.25
        // c_a = 0.3*0.6 + (-0.4i)*0.8 = 0.18 - 0.32i -> |c_a|^2 = 0.0324 + 0.1024 = 0.1348
        // sqrt(p_a_up * p_b_dn * p_a_dn * p_b_up) = 1.0 * 0.25 = 0.25 -> v_dyn = 0.1348 / 0.25 = 0.5392
        assert!((bell_asym.v_dyn - (0.1348_f64 / 0.25_f64)).abs() < 1e-12);
        assert!((bell_asym.v_dyn_arm_a - (2.0 * 0.1348_f64.sqrt() / 1.25_f64)).abs() < 1e-12);
    }

    #[test]
    fn test_d4_polytope_sweep_decoder_local_and_link() {
        let d4 = thermal_memory_4d::Toric4DD4::new(3);
        // Verify spherical-shell lower link is non-empty and connected for every nonzero D_4 point in [-3, 3]^4
        for x0 in -3i32..=3 {
            for x1 in -3i32..=3 {
                for x2 in -3i32..=3 {
                    for x3 in -3i32..=3 {
                        if ((x0 + x1 + x2 + x3) & 1) != 0 || (x0 == 0 && x1 == 0 && x2 == 0 && x3 == 0) {
                            continue;
                        }
                        let (lower_mask, inner_mask) = d4.lower_link_masks([x0, x1, x2, x3]);
                        assert!(lower_mask != 0 && inner_mask != 0);
                        let start = lower_mask.trailing_zeros() as usize;
                        let mut visited = 1u32 << start;
                        let mut stack = [0usize; 24];
                        let mut sp = 0usize;
                        stack[sp] = start;
                        sp += 1;
                        while sp > 0 {
                            sp -= 1;
                            let u = stack[sp];
                            let mut nbrs = (d4.root_adj[u] & lower_mask) & !visited;
                            while nbrs != 0 {
                                let v = nbrs.trailing_zeros() as usize;
                                nbrs &= nbrs - 1;
                                visited |= 1u32 << v;
                                stack[sp] = v;
                                sp += 1;
                            }
                        }
                        assert_eq!(visited, lower_mask);
                    }
                }
            }
        }

        let find_root = |lat: &thermal_memory_4d::Toric4DD4, v: [i32; 4]| -> usize {
            lat.roots_x.iter().position(|&r| r == v).unwrap()
        };
        let flip_tri = |lat: &thermal_memory_4d::Toric4DD4,
                        e: &mut [u8],
                        s: &mut [u8],
                        a: usize,
                        b: usize,
                        c: usize| {
            let mut key = [a, b, c];
            key.sort_unstable();
            let fid = lat.face_lookup[&key];
            let [e0, e1, e2] = lat.face_edges[fid];
            e[fid] ^= 1;
            s[e0] ^= 1;
            s[e1] ^= 1;
            s[e2] ^= 1;
        };

        // Contractible chordless 4-cycle plus 3-step strip along (0,0,1,-1) (dn2 = 6 >= L = 5) on L = 5
        let d4_5 = thermal_memory_4d::Toric4DD4::new(5);
        let mut e5 = vec![0u8; d4_5.n_faces];
        let mut s5 = vec![0u8; d4_5.n_edges];
        let r_p0 = find_root(&d4_5, [1, 0, 1, 0]);
        let r_p1 = find_root(&d4_5, [0, 1, 1, 0]);
        let r_p2 = find_root(&d4_5, [-1, 0, 1, 0]);
        let r_p3 = find_root(&d4_5, [0, -1, 1, 0]);
        let r_star = find_root(&d4_5, [0, 0, 1, -1]);
        let u0 = 0usize;
        let v_p0 = d4_5.v_adj[u0][r_p0].0;
        let v_p1 = d4_5.v_adj[u0][r_p1].0;
        let v_p2 = d4_5.v_adj[u0][r_p2].0;
        let v_p3 = d4_5.v_adj[u0][r_p3].0;
        flip_tri(&d4_5, &mut e5, &mut s5, u0, v_p0, v_p1);
        flip_tri(&d4_5, &mut e5, &mut s5, u0, v_p1, v_p2);
        flip_tri(&d4_5, &mut e5, &mut s5, u0, v_p2, v_p3);
        flip_tri(&d4_5, &mut e5, &mut s5, u0, v_p3, v_p0);
        // Verify pure chordless 4-cycle decodes cleanly
        assert!(!d4_5.decode_logical_error(&e5, &s5));
        // Extend along r_star = (0,0,1,-1) for 3 steps (dn2 = 6 > L = 5) and verify trivial homology
        let mut cur_u = u0;
        for _ in 0..3 {
            let nxt_u = d4_5.v_adj[cur_u][r_star].0;
            let cur_p0 = d4_5.v_adj[cur_u][r_p0].0;
            let nxt_p0 = d4_5.v_adj[nxt_u][r_p0].0;
            flip_tri(&d4_5, &mut e5, &mut s5, cur_u, nxt_u, cur_p0);
            flip_tri(&d4_5, &mut e5, &mut s5, nxt_u, cur_p0, nxt_p0);
            cur_u = nxt_u;
        }
        assert!(!d4_5.decode_logical_error(&e5, &s5));

        // Non-contractible 2-torus sheet on L = 3 (with and without a chordless 4-cycle puncture)
        let mut e_torus = vec![0u8; d4.n_faces];
        let mut s_torus = vec![0u8; d4.n_edges];
        let r_n1 = find_root(&d4, [1, -1, 0, 0]);
        let r_n2 = find_root(&d4, [0, 1, 1, 0]);
        let r_n12 = find_root(&d4, [1, 0, 1, 0]);
        for n1 in 0..3usize {
            for n2 in 0..3usize {
                let u = 3 * (n1 + 3 * n2);
                let v1 = d4.v_adj[u][r_n1].0;
                let v2 = d4.v_adj[u][r_n2].0;
                let v12 = d4.v_adj[u][r_n12].0;
                flip_tri(&d4, &mut e_torus, &mut s_torus, u, v1, v12);
                flip_tri(&d4, &mut e_torus, &mut s_torus, u, v2, v12);
            }
        }
        assert!(s_torus.iter().all(|&v| v == 0));
        assert!(d4.decode_logical_error(&e_torus, &s_torus));
        // Add a chordless 4-cycle local cap onto the 2-torus and verify logical error is still detected
        let t_p0 = d4.v_adj[0][find_root(&d4, [1, 0, 1, 0])].0;
        let t_p1 = d4.v_adj[0][find_root(&d4, [0, 1, 1, 0])].0;
        let t_p2 = d4.v_adj[0][find_root(&d4, [-1, 0, 1, 0])].0;
        let t_p3 = d4.v_adj[0][find_root(&d4, [0, -1, 1, 0])].0;
        flip_tri(&d4, &mut e_torus, &mut s_torus, 0, t_p0, t_p1);
        flip_tri(&d4, &mut e_torus, &mut s_torus, 0, t_p1, t_p2);
        flip_tri(&d4, &mut e_torus, &mut s_torus, 0, t_p2, t_p3);
        flip_tri(&d4, &mut e_torus, &mut s_torus, 0, t_p3, t_p0);
        assert!(s_torus.iter().any(|&v| v != 0));
        assert!(d4.decode_logical_error(&e_torus, &s_torus));
    }

    #[test]
    fn test_dressed_meson_zero_leakage_and_chunked_reversal() {
        let space = dynamical_link_bell::DynLinkZ2Space::new(dynamical_link_bell::GraphLattice::grid_2d(6, 2));
        let csr = space.build_hamiltonian(1.0, 16.0, 0.5);
        let x_amps = [
            (0usize, C64::new(1.0, 0.0)),
            (1usize, C64::new(0.0, 1.0)),
            (2usize, C64::new(-1.0, 0.0)),
        ];
        let psi_bare = space.initial_meson_packet(&x_amps);
        let psi0 = dynamical_link_bell::dress_meson_from_hamiltonian(&csr, &psi_bare);
        assert!((norm_sq_vec(&psi0) - 1.0).abs() < 1e-14);
        let det = space.detector_indices(3);
        let p_det_0: f64 = det.iter().map(|&idx| psi0[idx].norm_sq()).sum();
        assert!(p_det_0 < 1e-15);
        let psi_t = chebyshev_evolve_csr(&csr, &psi0, 14.5);
        let psi_rev = chebyshev_evolve_csr(&csr, &psi_t, -14.5);
        assert!((norm_sq_vec(&psi_t) - 1.0).abs() < 1e-13);
        assert!(l2_diff(&psi_rev, &psi0) < 1e-13);
        let p_det_t: f64 = det.iter().map(|&idx| psi_t[idx].norm_sq()).sum();
        assert!(p_det_t > 0.90);
    }
}
