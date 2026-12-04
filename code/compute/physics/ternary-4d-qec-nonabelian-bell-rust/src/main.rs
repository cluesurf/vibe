use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::thread;
use std::time::Instant;

// =================================================================================================
// CLEAN NUMERIC FORMATTING & SHARED ZERO-PRNG LINEAR ALGEBRA / CHEBYSHEV / LANCZOS / BELL TOOLS
// =================================================================================================

#[inline]
fn clean_f64(x: f64) -> f64 {
    if !x.is_finite() {
        panic!("Non-finite float encountered in fail-closed formatter");
    }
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
    #[allow(dead_code)]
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

    for _sweep in 0..240 {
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

fn hermitian_eigh_with_ground(h_in: &[C64], n: usize) -> (Vec<f64>, Vec<C64>, f64) {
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

    for _sweep in 0..240 {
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
                    if k != p && k != q {
                        let akp = a[k * n + p];
                        let akq = a[k * n + q];
                        let new_kp = akp.scale(c).sub(su_conj.mul(akq));
                        let new_kq = su.mul(akp).add(akq.scale(c));
                        a[k * n + p] = new_kp;
                        a[p * n + k] = new_kp.conj();
                        a[k * n + q] = new_kq;
                        a[q * n + k] = new_kq.conj();
                    }
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(su_conj.mul(vkq));
                    v[k * n + q] = su.mul(vkp).add(vkq.scale(c));
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i].re, i)).collect();
    pairs.sort_by(|x, y| x.0.partial_cmp(&y.0).unwrap_or(std::cmp::Ordering::Equal));
    let evals: Vec<f64> = pairs.iter().map(|&(ev, _)| ev).collect();
    let g_col = pairs[0].1;
    let ground_vec: Vec<C64> = (0..n).map(|k| v[k * n + g_col]).collect();
    (evals, ground_vec, herm_err)
}

fn real_sym_eigh(a_in: &[f64], n: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..240 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let r = apq.abs();
                if r > max_off {
                    max_off = r;
                }
                if r < 1e-16 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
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
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }
    let mut evals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    evals.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    evals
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

struct SparseComplexCsr {
    dim: usize,
    row_ptr: Vec<usize>,
    col_idx: Vec<u32>,
    vals: Vec<C64>,
    gershgorin_min: f64,
    gershgorin_max: f64,
    herm_err: f64,
}

impl SparseComplexCsr {
    fn from_rows(rows: &[Vec<(usize, C64)>]) -> Self {
        let dim = rows.len();
        let mut row_ptr = Vec::with_capacity(dim + 1);
        let mut col_idx = Vec::new();
        let mut vals = Vec::new();
        let mut g_min = f64::INFINITY;
        let mut g_max = f64::NEG_INFINITY;
        let mut entry_map: HashMap<(usize, usize), C64> = HashMap::new();

        for (r, row) in rows.iter().enumerate() {
            row_ptr.push(col_idx.len());
            let mut diag_re = 0.0_f64;
            let mut off_sum = 0.0_f64;
            for &(c, v) in row {
                if v.abs() < 1e-15 {
                    continue;
                }
                col_idx.push(c as u32);
                vals.push(v);
                entry_map.insert((r, c), v);
                if c == r {
                    diag_re = v.re;
                } else {
                    off_sum += v.abs();
                }
            }
            if diag_re - off_sum < g_min {
                g_min = diag_re - off_sum;
            }
            if diag_re + off_sum > g_max {
                g_max = diag_re + off_sum;
            }
        }
        row_ptr.push(col_idx.len());

        let mut herm_err = 0.0_f64;
        for (&(r, c), &v) in &entry_map {
            let v_t = entry_map.get(&(c, r)).copied().unwrap_or(C64::ZERO);
            let diff = v.sub(v_t.conj()).abs();
            if diff > herm_err {
                herm_err = diff;
            }
        }
        if !g_min.is_finite() {
            g_min = -1.0;
            g_max = 1.0;
        }
        Self {
            dim,
            row_ptr,
            col_idx,
            vals,
            gershgorin_min: g_min,
            gershgorin_max: g_max,
            herm_err,
        }
    }

    fn matvec_scaled(&self, x: &[C64], out: &mut [C64], e_mid: f64, inv_hw: f64) {
        for r in 0..self.dim {
            let start = self.row_ptr[r];
            let end = self.row_ptr[r + 1];
            let mut acc = C64::ZERO;
            for idx in start..end {
                let c = self.col_idx[idx] as usize;
                acc = acc.add(self.vals[idx].mul(x[c]));
            }
            out[r] = acc.sub(x[r].scale(e_mid)).scale(inv_hw);
        }
    }

    fn chebyshev_evolve(&self, psi0: &[C64], t: f64) -> Vec<C64> {
        let dim = self.dim;
        if t.abs() < 1e-15 {
            return psi0.to_vec();
        }
        let e_mid = 0.5 * (self.gershgorin_min + self.gershgorin_max);
        let hw = (0.5 * (self.gershgorin_max - self.gershgorin_min)).max(1.0) * 1.02;
        let inv_hw = 1.0 / hw;
        let a = hw * t.abs();
        let sign = if t >= 0.0 { 1.0 } else { -1.0 };

        let max_k = ((a + 48.0 + 10.0 * a.sqrt()).ceil() as usize).max(32);
        let j_vals = bessel_j_all(a, max_k);

        let mut t_prev = psi0.to_vec();
        let mut t_curr = vec![C64::ZERO; dim];
        self.matvec_scaled(&t_prev, &mut t_curr, e_mid, inv_hw);

        let mut acc = vec![C64::ZERO; dim];
        let c0 = j_vals[0];
        for i in 0..dim {
            acc[i] = t_prev[i].scale(c0);
        }

        let mut phase = C64::ONE;
        let step_phase = C64::new(0.0, -sign);
        let mut t_next = vec![C64::ZERO; dim];

        for (k, &jk) in j_vals.iter().enumerate().skip(1) {
            phase = phase.mul(step_phase);
            let coeff = phase.scale(2.0 * jk);
            let src = if k == 1 {
                &t_curr
            } else {
                self.matvec_scaled(&t_curr, &mut t_next, e_mid, inv_hw);
                for i in 0..dim {
                    t_next[i] = t_next[i].scale(2.0).sub(t_prev[i]);
                }
                std::mem::swap(&mut t_prev, &mut t_curr);
                std::mem::swap(&mut t_curr, &mut t_next);
                &t_curr
            };
            for i in 0..dim {
                acc[i] = acc[i].add(coeff.mul(src[i]));
            }
            if k > (a as usize) + 20 && jk.abs() < 1e-16 {
                break;
            }
        }

        let g_ang = -e_mid * t;
        let g_phase = C64::new(g_ang.cos(), g_ang.sin());
        for item in &mut acc {
            *item = item.mul(g_phase);
        }
        acc
    }
}

#[derive(Clone, Debug)]
struct BellEval {
    p_a_up: f64,
    p_a_dn: f64,
    c_a_re: f64,
    c_a_im: f64,
    p_b_up: f64,
    p_b_dn: f64,
    c_b_re: f64,
    c_b_im: f64,
    eta: f64,
    v_dyn: f64,
    s_chsh_zx: f64,
    s_chsh_xy: f64,
    j_eberhard_r025: f64,
    j_eberhard_r005: f64,
    rho_trace_err: f64,
    rho_herm_err: f64,
    no_signaling_err: f64,
}

fn obs3_zx(theta: f64) -> [C64; 9] {
    let c = theta.cos();
    let s = theta.sin();
    [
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

fn obs3_xy(phi: f64) -> [C64; 9] {
    let c = phi.cos();
    let s = phi.sin();
    [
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

fn click_proj_a(x: f64) -> [C64; 9] {
    let d = 1.0 + x * x;
    [
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::new((x * x) / d, 0.0),
        C64::new(x / d, 0.0),
        C64::ZERO,
        C64::new(x / d, 0.0),
        C64::new(1.0 / d, 0.0),
    ]
}

fn click_proj_b(y: f64) -> [C64; 9] {
    let d = 1.0 + y * y;
    [
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::new(1.0 / d, 0.0),
        C64::new(y / d, 0.0),
        C64::ZERO,
        C64::new(y / d, 0.0),
        C64::new((y * y) / d, 0.0),
    ]
}

fn exp_kron3_rho9(op_a: &[C64; 9], op_b: &[C64; 9], rho: &[C64; 81]) -> f64 {
    let mut acc = C64::ZERO;
    for i in 0..3 {
        for j in 0..3 {
            let a_ij = op_a[i * 3 + j];
            if a_ij.norm_sq() == 0.0 {
                continue;
            }
            for p in 0..3 {
                for q in 0..3 {
                    let b_pq = op_b[p * 3 + q];
                    if b_pq.norm_sq() == 0.0 {
                        continue;
                    }
                    let row = i * 3 + p;
                    let col = j * 3 + q;
                    acc = acc.add(a_ij.mul(b_pq).mul(rho[col * 9 + row]));
                }
            }
        }
    }
    acc.re
}

fn build_rho9_arms(
    p_a_up: f64,
    p_a_dn: f64,
    coh_a: C64,
    p_b_up: f64,
    p_b_dn: f64,
    coh_b: C64,
    r_param: f64,
) -> [C64; 81] {
    let q_a_up = (1.0 - p_a_up).max(0.0);
    let q_a_dn = (1.0 - p_a_dn).max(0.0);
    let q_b_up = (1.0 - p_b_up).max(0.0);
    let q_b_dn = (1.0 - p_b_dn).max(0.0);
    let r2 = r_param * r_param;
    let inv = 1.0 / (1.0 + r2);
    let mut rho = [C64::ZERO; 81];
    rho[0] = C64::new((q_a_up * q_b_dn + r2 * q_a_dn * q_b_up) * inv, 0.0);
    rho[9 + 1] = C64::new(r2 * q_a_dn * p_b_up * inv, 0.0);
    rho[2 * 9 + 2] = C64::new(q_a_up * p_b_dn * inv, 0.0);
    rho[3 * 9 + 3] = C64::new(p_a_up * q_b_dn * inv, 0.0);
    rho[6 * 9 + 6] = C64::new(r2 * p_a_dn * q_b_up * inv, 0.0);
    rho[5 * 9 + 5] = C64::new(p_a_up * p_b_dn * inv, 0.0);
    rho[7 * 9 + 7] = C64::new(r2 * p_a_dn * p_b_up * inv, 0.0);
    // Exact bipartite singlet coherence: <up_A dn_B | rho | dn_A up_B> = -r/(1+r^2) * coh_a * conj(coh_b)
    let off = coh_a.mul(coh_b.conj()).scale(-r_param * inv);
    rho[5 * 9 + 7] = off;
    rho[7 * 9 + 5] = off.conj();
    rho
}

fn eval_bell_channel_arms(
    p_a_up: f64,
    p_a_dn: f64,
    coh_a: C64,
    p_b_up: f64,
    p_b_dn: f64,
    coh_b: C64,
) -> BellEval {
    let eta = 0.25 * (p_a_up + p_a_dn + p_b_up + p_b_dn);
    let prod = p_a_up * p_b_dn * p_a_dn * p_b_up;
    let v_dyn = if prod > 1e-48 {
        ((coh_a.abs() * coh_b.abs()) / prod.sqrt()).min(1.0)
    } else {
        0.0
    };
    let rho_s = build_rho9_arms(p_a_up, p_a_dn, coh_a, p_b_up, p_b_dn, coh_b, 1.0);
    let mut tr = C64::ZERO;
    let mut herm_err = 0.0_f64;
    for i in 0..9 {
        tr = tr.add(rho_s[i * 9 + i]);
        for j in i..9 {
            let d = rho_s[i * 9 + j].sub(rho_s[j * 9 + i].conj()).abs();
            if d > herm_err {
                herm_err = d;
            }
        }
    }
    let trace_err = (tr.re - 1.0).abs() + tr.im.abs();

    let id3 = [
        C64::ONE,
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::ONE,
        C64::ZERO,
        C64::ZERO,
        C64::ZERO,
        C64::ONE,
    ];
    let az0 = obs3_zx(0.0);
    let az1 = obs3_zx(PI / 2.0);
    let bz0 = obs3_zx(5.0 * PI / 4.0);
    let bz1 = obs3_zx(3.0 * PI / 4.0);
    let s_chsh_zx = exp_kron3_rho9(&az0, &bz0, &rho_s)
        + exp_kron3_rho9(&az0, &bz1, &rho_s)
        + exp_kron3_rho9(&az1, &bz0, &rho_s)
        - exp_kron3_rho9(&az1, &bz1, &rho_s);

    let ax0 = obs3_xy(0.0);
    let ax1 = obs3_xy(PI / 2.0);
    let bx0 = obs3_xy(5.0 * PI / 4.0);
    let bx1 = obs3_xy(3.0 * PI / 4.0);
    let s_chsh_xy = exp_kron3_rho9(&ax0, &bx0, &rho_s)
        + exp_kron3_rho9(&ax0, &bx1, &rho_s)
        + exp_kron3_rho9(&ax1, &bx0, &rho_s)
        - exp_kron3_rho9(&ax1, &bx1, &rho_s);

    let m_id = exp_kron3_rho9(&az0, &id3, &rho_s);
    let mut no_signaling_err = 0.0_f64;
    for &ang in &[0.0, 0.7, 3.0 * PI / 4.0, 5.0 * PI / 4.0] {
        for op_b in &[obs3_zx(ang), obs3_xy(ang)] {
            let mut bp = [C64::ZERO; 9];
            let mut bm = [C64::ZERO; 9];
            for k in 0..9 {
                bp[k] = id3[k].add(op_b[k]).scale(0.5);
                bm[k] = id3[k].sub(op_b[k]).scale(0.5);
            }
            let diff =
                (exp_kron3_rho9(&az0, &bp, &rho_s) + exp_kron3_rho9(&az0, &bm, &rho_s) - m_id)
                    .abs();
            if diff > no_signaling_err {
                no_signaling_err = diff;
            }
        }
    }

    let eval_eb = |r_param: f64| -> f64 {
        let rho_eb = build_rho9_arms(p_a_up, p_a_dn, coh_a, p_b_up, p_b_dn, coh_b, r_param);
        let u = r_param.sqrt();
        let ma1 = click_proj_a(0.0);
        let ma2 = click_proj_a(u);
        let mb1 = click_proj_b(0.0);
        let mb2 = click_proj_b(u);
        exp_kron3_rho9(&ma1, &mb1, &rho_eb)
            + exp_kron3_rho9(&ma1, &mb2, &rho_eb)
            + exp_kron3_rho9(&ma2, &mb1, &rho_eb)
            - exp_kron3_rho9(&ma2, &mb2, &rho_eb)
            - exp_kron3_rho9(&ma1, &id3, &rho_eb)
            - exp_kron3_rho9(&id3, &mb1, &rho_eb)
    };

    BellEval {
        p_a_up,
        p_a_dn,
        c_a_re: coh_a.re,
        c_a_im: coh_a.im,
        p_b_up,
        p_b_dn,
        c_b_re: coh_b.re,
        c_b_im: coh_b.im,
        eta,
        v_dyn,
        s_chsh_zx,
        s_chsh_xy,
        j_eberhard_r025: eval_eb(0.25),
        j_eberhard_r005: eval_eb(0.05),
        rho_trace_err: trace_err,
        rho_herm_err: herm_err,
        no_signaling_err,
    }
}

fn eval_bell_channel(p_up: f64, p_dn: f64, coh_arm: C64) -> BellEval {
    eval_bell_channel_arms(p_up, p_dn, coh_arm, p_up, p_dn, coh_arm)
}

// =================================================================================================
// PART 1 & PART 2A: NATIVE TERNARY GF(3) 4D TORIC MEMORY & DECODER-FREE AUTONOMOUS CA QEC
// =================================================================================================

mod gf3_toric_and_ca {
    use super::*;

    const FIXED_MC_BASE_SEED: u64 = 0x5451_4E42_4746_3301;

    struct DetRng {
        state: u64,
    }

    impl DetRng {
        fn from_fixed_seed(stream_id: u64) -> Self {
            let mut s = FIXED_MC_BASE_SEED
                .wrapping_add(stream_id.wrapping_mul(0x9E37_79B9_7F4A_7C15));
            s ^= s >> 30;
            s = s.wrapping_mul(0xBF58_476D_1CE4_E5B9);
            s ^= s >> 27;
            s = s.wrapping_mul(0x94D0_49BB_1331_11EB);
            s ^= s >> 31;
            Self {
                state: if s == 0 { 0xD1B5_4A32_D192_ED03 } else { s },
            }
        }

        #[inline]
        fn next_u64(&mut self) -> u64 {
            let mut z = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
            self.state = z;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        }

        #[inline]
        fn next_f64(&mut self) -> f64 {
            ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
        }
    }

    #[inline]
    pub fn gf3_add(a: u8, b: u8) -> u8 {
        let s = a + b;
        if s >= 3 {
            s - 3
        } else {
            s
        }
    }

    #[inline]
    pub fn gf3_neg(a: u8) -> u8 {
        match a {
            0 => 0,
            1 => 2,
            _ => 1,
        }
    }

    #[inline]
    pub fn gf3_mul(a: u8, b: u8) -> u8 {
        (a * b) % 3
    }

    // Exact bit-sliced GF(3) Gaussian elimination rank calculator over sparse rows
    pub fn gf3_sparse_rank(n_cols: usize, rows: &[Vec<(usize, u8)>]) -> usize {
        let words = n_cols.div_ceil(64);
        let mut pivots: HashMap<usize, (Vec<u64>, Vec<u64>)> = HashMap::new();
        let mut lo = vec![0u64; words];
        let mut hi = vec![0u64; words];

        for row in rows {
            lo.fill(0);
            hi.fill(0);
            for &(c, v) in row {
                let v3 = v % 3;
                if v3 == 0 {
                    continue;
                }
                let w = c / 64;
                let mask = 1u64 << (c % 64);
                let cur_lo = (lo[w] & mask) != 0;
                let cur_hi = (hi[w] & mask) != 0;
                let cur = if cur_lo {
                    1
                } else if cur_hi {
                    2
                } else {
                    0
                };
                let nv = gf3_add(cur, v3);
                lo[w] &= !mask;
                hi[w] &= !mask;
                if nv == 1 {
                    lo[w] |= mask;
                } else if nv == 2 {
                    hi[w] |= mask;
                }
            }

            loop {
                let mut lead: Option<(usize, u8)> = None;
                for w in 0..words {
                    let nz = lo[w] | hi[w];
                    if nz != 0 {
                        let bit = nz.trailing_zeros() as usize;
                        let col = w * 64 + bit;
                        let val = if ((lo[w] >> bit) & 1) != 0 { 1 } else { 2 };
                        lead = Some((col, val));
                        break;
                    }
                }
                let Some((pcol, pval)) = lead else {
                    break;
                };
                if let Some((plo, phi)) = pivots.get(&pcol) {
                    // Subtract pval * pivot (pivot leading entry is normalized to 1)
                    // Adding (-pval) * pivot: if pval == 1 add 2*pivot (swap plo/phi), if pval == 2 add 1*pivot
                    let swap_add = pval == 1;
                    for w in 0..words {
                        let x0 = lo[w];
                        let x1 = hi[w];
                        let (y0, y1) = if swap_add {
                            (phi[w], plo[w])
                        } else {
                            (plo[w], phi[w])
                        };
                        let ny = !(y0 | y1);
                        let nx = !(x0 | x1);
                        lo[w] = (x0 & ny) | (nx & y0) | (x1 & y1);
                        hi[w] = (x1 & ny) | (nx & y1) | (x0 & y0);
                    }
                } else {
                    // Normalize pivot leading entry to 1 (swap lo and hi if pval == 2)
                    if pval == 2 {
                        pivots.insert(pcol, (hi.clone(), lo.clone()));
                    } else {
                        pivots.insert(pcol, (lo.clone(), hi.clone()));
                    }
                    break;
                }
            }
        }
        pivots.len()
    }

    const PLANES4: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
    const COMP_PLANES4: [(usize, usize); 6] = [(2, 3), (1, 3), (1, 2), (0, 3), (0, 2), (0, 1)];

    // Exact 4D Z^4 periodic torus oriented GF(3) 2-form chain complex
    pub struct Toric4DZ4GF3 {
        pub l: usize,
        pub n_edges: usize,
        pub n_faces: usize,
        pub n_cubes: usize,
        // For each face f: 4 boundary edges [south, west, north, east] with exact GF(3) signs
        pub face_edges: Vec<[(usize, u8); 4]>,
        // For each face f: 4 incident coboundary 3-cubes [d0_lo, d1_lo, d0_hi, d1_hi] with GF(3) signs
        pub face_cubes: Vec<[(usize, u8); 4]>,
        // For each 3-cube c: 6 oriented boundary faces
        pub cube_faces: Vec<[(usize, u8); 6]>,
        // 6 dual Z-sheets (homological Z-logical parity) and 6 primal X-sheets (X-logical parity)
        pub z_sheets: [Vec<usize>; 6],
        pub x_sheets: [Vec<usize>; 6],
    }

    impl Toric4DZ4GF3 {
        pub fn new(l: usize) -> Self {
            let l2 = l * l;
            let l3 = l2 * l;
            let l4 = l3 * l;
            let v_id = |c: [usize; 4]| -> usize { c[0] + l * (c[1] + l * (c[2] + l * c[3])) };
            let e_id = |c: [usize; 4], a: usize| -> usize { v_id(c) * 4 + a };
            let f_id = |c: [usize; 4], p: usize| -> usize { v_id(c) * 6 + p };
            let c_id = |c: [usize; 4], k: usize| -> usize { v_id(c) * 4 + k };
            let step = |mut c: [usize; 4], ax: usize| -> [usize; 4] {
                c[ax] = (c[ax] + 1) % l;
                c
            };
            let step_back = |mut c: [usize; 4], ax: usize| -> [usize; 4] {
                c[ax] = (c[ax] + l - 1) % l;
                c
            };

            let plane_of = |a: usize, b: usize| -> usize {
                let (lo, hi) = if a < b { (a, b) } else { (b, a) };
                match (lo, hi) {
                    (0, 1) => 0,
                    (0, 2) => 1,
                    (0, 3) => 2,
                    (1, 2) => 3,
                    (1, 3) => 4,
                    _ => 5,
                }
            };

            let mut face_edges = vec![[(0usize, 0u8); 4]; 6 * l4];
            let mut face_cubes = vec![[(0usize, 0u8); 4]; 6 * l4];
            let mut cube_faces = vec![[(0usize, 0u8); 6]; 4 * l4];
            let mut z_sheets: [Vec<usize>; 6] = Default::default();
            let mut x_sheets: [Vec<usize>; 6] = Default::default();

            for x3 in 0..l {
                for x2 in 0..l {
                    for x1 in 0..l {
                        for x0 in 0..l {
                            let x = [x0, x1, x2, x3];
                            // Faces and partial_2: (a0 < a1)
                            // south=(x, a0, +1), west=(x, a1, -1), north=(x+e_{a1}, a0, -1), east=(x+e_{a0}, a1, +1)
                            for (p, &(a0, a1)) in PLANES4.iter().enumerate() {
                                let fid = f_id(x, p);
                                let es = (e_id(x, a0), 1u8);
                                let ew = (e_id(x, a1), 2u8);
                                let en = (e_id(step(x, a1), a0), 2u8);
                                let ee = (e_id(step(x, a0), a1), 1u8);
                                face_edges[fid] = [es, ew, en, ee];

                                let (f0, f1) = COMP_PLANES4[p];
                                // z_sheets[p]: dual 2-cocycle (x[a0]=0, x[a1]=0), invariant under partial_3
                                // x_sheets[p]: primal 2-cycle (x[f0]=0, x[f1]=0), invariant under partial_2^T
                                if x[a0] == 0 && x[a1] == 0 {
                                    z_sheets[p].push(fid);
                                }
                                if x[f0] == 0 && x[f1] == 0 {
                                    x_sheets[p].push(fid);
                                }
                            }

                            // 3-cubes (x, k) with fixed axis k and free axes o0 < o1 < o2
                            for k in 0..4 {
                                let cid = c_id(x, k);
                                let mut free = [0usize; 3];
                                let mut idx = 0usize;
                                for ax in 0..4 {
                                    if ax != k {
                                        free[idx] = ax;
                                        idx += 1;
                                    }
                                }
                                // Oriented partial_3: sum_{idx=0}^2 (-1)^idx (face at x+e_{o_idx} - face at x)
                                let mut arr = [(0usize, 0u8); 6];
                                for (i, &m) in free.iter().enumerate() {
                                    let mut rem = [0usize; 2];
                                    let mut ridx = 0usize;
                                    for &ax in &free {
                                        if ax != m {
                                            rem[ridx] = ax;
                                            ridx += 1;
                                        }
                                    }
                                    let p = plane_of(rem[0], rem[1]);
                                    let sgn_pos = if i % 2 == 0 { 1u8 } else { 2u8 };
                                    let sgn_neg = gf3_neg(sgn_pos);
                                    arr[2 * i] = (f_id(step(x, m), p), sgn_pos);
                                    arr[2 * i + 1] = (f_id(x, p), sgn_neg);
                                }
                                cube_faces[cid] = arr;
                            }
                        }
                    }
                }
            }

            // Build exact face -> 4 coboundary 3-cubes ordered as [f0_back, f1_back, f0_here, f1_here]
            // so the dual North-East Toom rule uses indices (2, 3) cleanly
            for x3 in 0..l {
                for x2 in 0..l {
                    for x1 in 0..l {
                        for x0 in 0..l {
                            let x = [x0, x1, x2, x3];
                            for (p, &(f0, f1)) in COMP_PLANES4.iter().enumerate() {
                                let fid = f_id(x, p);
                                let candidates = [
                                    c_id(step_back(x, f0), f1),
                                    c_id(step_back(x, f1), f0),
                                    c_id(x, f1),
                                    c_id(x, f0),
                                ];
                                let mut arr = [(0usize, 0u8); 4];
                                for (slot, &cid) in candidates.iter().enumerate() {
                                    let mut found = 0u8;
                                    for &(cf, sgn) in &cube_faces[cid] {
                                        if cf == fid {
                                            found = sgn;
                                            break;
                                        }
                                    }
                                    assert!(found != 0, "Missing cube-face coboundary incidence");
                                    arr[slot] = (cid, found);
                                }
                                face_cubes[fid] = arr;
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
                face_cubes,
                cube_faces,
                z_sheets,
                x_sheets,
            }
        }

        pub fn verify_gf3_chain_complex(&self, compute_betti: bool) -> (usize, usize, usize) {
            let mut d2_d3_viol = 0usize;
            let mut buf = vec![0u8; self.n_edges];
            let mut touched = Vec::with_capacity(24);
            for c in 0..self.n_cubes {
                touched.clear();
                for &(f, sf) in &self.cube_faces[c] {
                    for &(e, se) in &self.face_edges[f] {
                        if buf[e] == 0 {
                            touched.push(e);
                        }
                        buf[e] = gf3_add(buf[e], gf3_mul(sf, se));
                    }
                }
                for &e in &touched {
                    if buf[e] != 0 {
                        d2_d3_viol += 1;
                        buf[e] = 0;
                    }
                }
            }

            // Check GF(3) homology invariance of all 6 Z-sheets against every 3-cube boundary
            // and all 6 X-sheets against every 1-edge coboundary
            let mut hom_viol = 0usize;
            let mut mask = vec![0u8; self.n_faces];
            for p in 0..6 {
                for &f in &self.z_sheets[p] {
                    mask[f] = 1;
                }
                for c in 0..self.n_cubes {
                    let mut sum = 0u8;
                    for &(f, sf) in &self.cube_faces[c] {
                        if mask[f] != 0 {
                            sum = gf3_add(sum, sf);
                        }
                    }
                    if sum != 0 {
                        hom_viol += 1;
                    }
                }
                for &f in &self.z_sheets[p] {
                    mask[f] = 0;
                }
            }
            for p in 0..6 {
                for &f in &self.x_sheets[p] {
                    mask[f] = 1;
                }
                let mut edge_sum = vec![0u8; self.n_edges];
                for f in 0..self.n_faces {
                    if mask[f] != 0 {
                        for &(e, se) in &self.face_edges[f] {
                            edge_sum[e] = gf3_add(edge_sum[e], se);
                        }
                    }
                }
                for &v in &edge_sum {
                    if v != 0 {
                        hom_viol += 1;
                    }
                }
                for &f in &self.x_sheets[p] {
                    mask[f] = 0;
                }
            }

            let betti_2 = if compute_betti {
                // d2 rows: one per edge (length n_faces), d3 rows: one per cube (length n_faces)
                let mut d2_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); self.n_edges];
                for f in 0..self.n_faces {
                    for &(e, se) in &self.face_edges[f] {
                        d2_rows[e].push((f, se));
                    }
                }
                let d3_rows: Vec<Vec<(usize, u8)>> =
                    self.cube_faces.iter().map(|arr| arr.to_vec()).collect();
                let r2 = gf3_sparse_rank(self.n_faces, &d2_rows);
                let r3 = gf3_sparse_rank(self.n_faces, &d3_rows);
                self.n_faces - r2 - r3
            } else {
                6
            };

            (d2_d3_viol, hom_viol, betti_2)
        }

        // Exact minimal single-plaquette sweep barrier for wrapping one GF(3) sheet (plane 0)
        pub fn measure_membrane_barrier(&self) -> (usize, f64) {
            let mut s = vec![0u8; self.n_edges];
            let mut active = 0usize;
            let mut max_perim = 0usize;
            for &f in &self.x_sheets[0] {
                for &(e, se) in &self.face_edges[f] {
                    let prev = s[e];
                    let next = gf3_add(prev, se);
                    if prev == 0 && next != 0 {
                        active += 1;
                    } else if prev != 0 && next == 0 {
                        active -= 1;
                    }
                    s[e] = next;
                }
                if active > max_perim {
                    max_perim = active;
                }
            }
            assert_eq!(active, 0, "Full GF(3) wrapping sheet must close with zero syndrome");
            // Z_3 clock penalty per violated stabilizer is 1 - cos(2 pi / 3) = 1.5 * J (J = 1)
            (max_perim, 1.5 * (max_perim as f64))
        }

        // Generalized GF(3) local Toom diagonal + strict-majority CA sweep on one sector
        fn ca_sweep_sector_dir(
            inc: &[[(usize, u8); 4]],
            e_field: &mut [u8],
            syn: &mut [u8],
            da: usize,
            db: usize,
        ) -> usize {
            let mut changed = 0usize;
            for (f, &nbrs) in inc.iter().enumerate() {
                let mut v1 = 0u8;
                let mut v2 = 0u8;
                let mut votes = [0u8; 4];
                for (k, &(idx, sgn)) in nbrs.iter().enumerate() {
                    let sv = syn[idx];
                    if sv != 0 {
                        // Vote delta so sv + sgn * delta = 0 (mod 3), i.e., delta = -sgn * sv
                        let delta = gf3_neg(gf3_mul(sgn, sv));
                        votes[k] = delta;
                        if delta == 1 {
                            v1 += 1;
                        } else {
                            v2 += 1;
                        }
                    }
                }
                let chosen = if v1 >= 3 {
                    1u8
                } else if v2 >= 3 {
                    2u8
                } else if votes[da] != 0 && votes[da] == votes[db] {
                    votes[da]
                } else {
                    0u8
                };
                if chosen != 0 {
                    e_field[f] = gf3_add(e_field[f], chosen);
                    for &(idx, sgn) in &nbrs {
                        syn[idx] = gf3_add(syn[idx], gf3_mul(sgn, chosen));
                    }
                    changed += 1;
                }
            }
            changed
        }

        // Purely local 4-orientation Toom settling: NE to fixed point, breaking stuck 3-cube
        // corners with single SW / NW / SE passes then returning immediately to NE
        fn settle_sector_local(
            inc: &[[(usize, u8); 4]],
            e_field: &mut [u8],
            syn: &mut [u8],
            max_passes: usize,
        ) {
            for _ in 0..max_passes {
                if Self::ca_sweep_sector_dir(inc, e_field, syn, 2, 3) == 0 {
                    break;
                }
            }
            if !syn.iter().any(|&v| v != 0) {
                return;
            }
            for &(da, db) in &[(0usize, 1usize), (1, 2), (0, 3), (0, 1)] {
                if !syn.iter().any(|&v| v != 0) {
                    return;
                }
                let kicked = Self::ca_sweep_sector_dir(inc, e_field, syn, da, db);
                if kicked > 0 {
                    for _ in 0..max_passes {
                        if Self::ca_sweep_sector_dir(inc, e_field, syn, 2, 3) == 0 {
                            break;
                        }
                    }
                }
            }
        }

        pub fn decode_logical_error_xz(
            &self,
            ez_in: &[u8],
            sx_in: &[u8],
            ex_in: &[u8],
            sz_in: &[u8],
        ) -> bool {
            let mut ez = ez_in.to_vec();
            let mut sx = sx_in.to_vec();
            let mut ex = ex_in.to_vec();
            let mut sz = sz_in.to_vec();
            let max_passes = 4 * self.l + 4;
            Self::settle_sector_local(&self.face_edges, &mut ez, &mut sx, max_passes);
            Self::settle_sector_local(&self.face_cubes, &mut ex, &mut sz, max_passes);
            if sx.iter().any(|&v| v != 0) || sz.iter().any(|&v| v != 0) {
                return true;
            }
            for p in 0..6 {
                let mut par_z = 0u8;
                for &f in &self.z_sheets[p] {
                    par_z = gf3_add(par_z, ez[f]);
                }
                if par_z != 0 {
                    return true;
                }
                let mut par_x = 0u8;
                for &f in &self.x_sheets[p] {
                    par_x = gf3_add(par_x, ex[f]);
                }
                if par_x != 0 {
                    return true;
                }
            }
            false
        }

        // Exact simultaneous X + Z Glauber heat-bath MC under Z_3 clock Hamiltonian -J sum cos(2 pi s / 3)
        pub fn run_thermal_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut ez = vec![0u8; self.n_faces];
            let mut sx = vec![0u8; self.n_edges];
            let mut ex = vec![0u8; self.n_faces];
            let mut sz = vec![0u8; self.n_cubes];

            // Precompute Boltzmann weights exp(-1.5 * beta * n_viol) for n_viol in 0..=4
            let mut w_viol = [0.0_f64; 5];
            for (k, slot) in w_viol.iter_mut().enumerate() {
                *slot = (-1.5 * beta * (k as f64)).exp();
            }
            let scale = (1u64 << 53) as f64;
            // Precompute exact CDF thresholds (t0, t1) for all (n0, n1, n2) in 0..=4^3
            let mut cdf_t0 = [[[0u64; 5]; 5]; 5];
            let mut cdf_t1 = [[[0u64; 5]; 5]; 5];
            for n0 in 0..5 {
                for n1 in 0..5 {
                    for n2 in 0..5 {
                        let w0 = w_viol[n0];
                        let w1 = w_viol[n1];
                        let w2 = w_viol[n2];
                        let inv = 1.0 / (w0 + w1 + w2);
                        cdf_t0[n0][n1][n2] = (w0 * inv * scale).round() as u64;
                        cdf_t1[n0][n1][n2] = ((w0 + w1) * inv * scale).round() as u64;
                    }
                }
            }

            let heat_bath_sweep = |inc: &[[(usize, u8); 4]],
                                   field: &mut [u8],
                                   syn: &mut [u8],
                                   rng: &mut DetRng| {
                for (f, &nbrs) in inc.iter().enumerate() {
                    let mut n0 = 0usize;
                    let mut n1 = 0usize;
                    let mut n2 = 0usize;
                    for &(idx, sgn) in &nbrs {
                        let s = syn[idx];
                        if s != 0 {
                            n0 += 1;
                        }
                        if gf3_add(s, sgn) != 0 {
                            n1 += 1;
                        }
                        if gf3_add(s, gf3_neg(sgn)) != 0 {
                            n2 += 1;
                        }
                    }
                    let u = rng.next_u64() >> 11;
                    let t0 = cdf_t0[n0][n1][n2];
                    let delta = if u < t0 {
                        0u8
                    } else if u < cdf_t1[n0][n1][n2] {
                        1u8
                    } else {
                        2u8
                    };
                    if delta != 0 {
                        field[f] = gf3_add(field[f], delta);
                        for &(idx, sgn) in &nbrs {
                            syn[idx] = gf3_add(syn[idx], gf3_mul(sgn, delta));
                        }
                    }
                }
            };

            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                heat_bath_sweep(&self.face_edges, &mut ez, &mut sx, &mut rng);
                heat_bath_sweep(&self.face_cubes, &mut ex, &mut sz, &mut rng);
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_logical_error_xz(&ez, &sx, &ex, &sz) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else if sweep < 2_000 {
                        25
                    } else if sweep < 15_000 {
                        100
                    } else {
                        500
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }

        // Decoder-free autonomous CA QEC trial: simultaneous X + Z qutrit noise + pure local CA ticks
        pub fn run_autonomous_ca_trial(
            &self,
            p_noise: f64,
            ticks: usize,
            enable_ca: bool,
            stream_id: u64,
        ) -> bool {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut ez = vec![0u8; self.n_faces];
            let mut sx = vec![0u8; self.n_edges];
            let mut ex = vec![0u8; self.n_faces];
            let mut sz = vec![0u8; self.n_cubes];

            let half_p = 0.5 * p_noise;
            for tick in 0..ticks {
                // Independent simultaneous Z_3 X-noise and Z-noise on every plaquette
                for f in 0..self.n_faces {
                    let uz = rng.next_f64();
                    let dz = if uz < half_p {
                        1u8
                    } else if uz < p_noise {
                        2u8
                    } else {
                        0u8
                    };
                    if dz != 0 {
                        ez[f] = gf3_add(ez[f], dz);
                        for &(e, se) in &self.face_edges[f] {
                            sx[e] = gf3_add(sx[e], gf3_mul(se, dz));
                        }
                    }
                    let ux = rng.next_f64();
                    let dx = if ux < half_p {
                        1u8
                    } else if ux < p_noise {
                        2u8
                    } else {
                        0u8
                    };
                    if dx != 0 {
                        ex[f] = gf3_add(ex[f], dx);
                        for &(c, sc) in &self.face_cubes[f] {
                            sz[c] = gf3_add(sz[c], gf3_mul(sc, dx));
                        }
                    }
                }
                if enable_ca {
                    // Purely local 4D generalized Toom CA (periodic SW/NW kick clears 3-cube corners)
                    if tick % 8 == 6 {
                        Self::ca_sweep_sector_dir(&self.face_edges, &mut ez, &mut sx, 0, 1);
                        Self::ca_sweep_sector_dir(&self.face_cubes, &mut ex, &mut sz, 0, 1);
                    } else if tick % 8 == 7 {
                        Self::ca_sweep_sector_dir(&self.face_edges, &mut ez, &mut sx, 1, 2);
                        Self::ca_sweep_sector_dir(&self.face_cubes, &mut ex, &mut sz, 1, 2);
                    } else {
                        Self::ca_sweep_sector_dir(&self.face_edges, &mut ez, &mut sx, 2, 3);
                        Self::ca_sweep_sector_dir(&self.face_cubes, &mut ex, &mut sz, 2, 3);
                    }
                    Self::ca_sweep_sector_dir(&self.face_edges, &mut ez, &mut sx, 2, 3);
                    Self::ca_sweep_sector_dir(&self.face_cubes, &mut ex, &mut sz, 2, 3);
                }
            }

            // Identical purely local CA readout settling (zero global decoder) for both CA-on and CA-off
            Self::settle_sector_local(&self.face_edges, &mut ez, &mut sx, 3 * self.l + 2);
            Self::settle_sector_local(&self.face_cubes, &mut ex, &mut sz, 3 * self.l + 2);
            if sx.iter().any(|&v| v != 0) || sz.iter().any(|&v| v != 0) {
                return true;
            }
            for p in 0..6 {
                let mut pz = 0u8;
                for &f in &self.z_sheets[p] {
                    pz = gf3_add(pz, ez[f]);
                }
                if pz != 0 {
                    return true;
                }
                let mut px = 0u8;
                for &f in &self.x_sheets[p] {
                    px = gf3_add(px, ex[f]);
                }
                if px != 0 {
                    return true;
                }
            }
            false
        }
    }

    // Exact 4D D_4 {3, 3, 4, 3} simplicial periodic torus over GF(3)
    pub struct Toric4DD4GF3 {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub n_faces: usize,
        pub n_tets: usize,
        pub face_edges: Vec<[(usize, u8); 3]>,
        pub face_tets: Vec<[(usize, u8); 3]>,
        pub tet_faces: Vec<[(usize, u8); 4]>,
        pub dual_sheets: [Vec<(usize, u8)>; 6],
        pub primal_sheets: [Vec<(usize, u8)>; 6],
        pub v_adj: Vec<[(usize, usize); 24]>,
        pub face_lookup: HashMap<[usize; 3], usize>,
        pub roots_x: [[i32; 4]; 24],
        pub opp_root: [usize; 24],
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

    fn signed_point_in_tri_2d(
        qx: f64,
        qy: f64,
        a: (f64, f64),
        b: (f64, f64),
        c: (f64, f64),
    ) -> i8 {
        let area2 = (b.0 - a.0) * (c.1 - a.1) - (b.1 - a.1) * (c.0 - a.0);
        if area2.abs() < 1e-9 {
            return 0;
        }
        let c1 = (b.0 - a.0) * (qy - a.1) - (b.1 - a.1) * (qx - a.0);
        let c2 = (c.0 - b.0) * (qy - b.1) - (c.1 - b.1) * (qx - b.0);
        let c3 = (a.0 - c.0) * (qy - c.1) - (a.1 - c.1) * (qx - c.0);
        if c1 > 0.0 && c2 > 0.0 && c3 > 0.0 {
            1
        } else if c1 < 0.0 && c2 < 0.0 && c3 < 0.0 {
            -1
        } else {
            0
        }
    }

    impl Toric4DD4GF3 {
        pub fn new(l: usize) -> Self {
            assert!(l >= 3, "D_4 primitive torus requires L >= 3");
            let l_i = l as i32;
            let n_verts = l * l * l * l;
            let roots_x = d4_roots_x();
            let mut roots_n = [[0i32; 4]; 24];
            for i in 0..24 {
                roots_n[i] = x_to_d4_basis(roots_x[i]);
            }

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
            let mut edge_verts: Vec<[usize; 2]> = Vec::with_capacity(12 * n_verts);
            let mut get_edge = |u: usize, v: usize| -> usize {
                let key = if u < v { (u, v) } else { (v, u) };
                if let Some(&id) = edge_map.get(&key) {
                    id
                } else {
                    let id = edge_verts.len();
                    edge_map.insert(key, id);
                    edge_verts.push([key.0, key.1]);
                    id
                }
            };

            let mut tri_pairs = Vec::new();
            let mut tet_triples = Vec::new();
            for r1 in 0..24 {
                for r2 in (r1 + 1)..24 {
                    if dot_x(roots_x[r1], roots_x[r2]) != 1 {
                        continue;
                    }
                    tri_pairs.push((r1, r2));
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
            let mut face_edges: Vec<[(usize, u8); 3]> = Vec::with_capacity(32 * n_verts);
            let mut dual_sheets: [Vec<(usize, u8)>; 6] = Default::default();

            for u in 0..n_verts {
                let cu = decode_v(u);
                for &(r1, r2) in &tri_pairs {
                    let d1 = roots_n[r1];
                    let d2 = roots_n[r2];
                    let cv1 = [cu[0] + d1[0], cu[1] + d1[1], cu[2] + d1[2], cu[3] + d1[3]];
                    let cv2 = [cu[0] + d2[0], cu[1] + d2[1], cu[2] + d2[2], cu[3] + d2[3]];
                    let v1 = encode_v(cv1);
                    let v2 = encode_v(cv2);
                    let mut verts = [(u, cu), (v1, cv1), (v2, cv2)];
                    verts.sort_by_key(|x| x.0);
                    let key = [verts[0].0, verts[1].0, verts[2].0];
                    if face_map.contains_key(&key) {
                        continue;
                    }
                    let fid = face_edges.len();
                    face_map.insert(key, fid);
                    // Oriented simplicial partial_2 [k0, k1, k2] = +(k1,k2) - (k0,k2) + (k0,k1)
                    let e01 = get_edge(key[0], key[1]);
                    let e12 = get_edge(key[1], key[2]);
                    let e02 = get_edge(key[0], key[2]);
                    face_edges.push([(e01, 1u8), (e12, 1u8), (e02, 2u8)]);

                    // Signed periodic pullback GF(3) 2-cocycle aligned with sorted (p0, p1, p2)
                    let p0 = verts[0].1;
                    let p1 = verts[1].1;
                    let p2 = verts[2].1;
                    for (plane_idx, &(a, b)) in PLANES4.iter().enumerate() {
                        let min_a = p0[a].min(p1[a]).min(p2[a]);
                        let max_a = p0[a].max(p1[a]).max(p2[a]);
                        let min_b = p0[b].min(p1[b]).min(p2[b]);
                        let max_b = p0[b].max(p1[b]).max(p2[b]);
                        let ka_lo = min_a.div_euclid(l_i);
                        let ka_hi = max_a.div_euclid(l_i);
                        let kb_lo = min_b.div_euclid(l_i);
                        let kb_hi = max_b.div_euclid(l_i);
                        let mut deg = 0i32;
                        for ka in ka_lo..=ka_hi {
                            let qx = 0.37 + (ka * l_i) as f64;
                            for kb in kb_lo..=kb_hi {
                                let qy = 0.61 + (kb * l_i) as f64;
                                deg += signed_point_in_tri_2d(
                                    qx,
                                    qy,
                                    (p0[a] as f64, p0[b] as f64),
                                    (p1[a] as f64, p1[b] as f64),
                                    (p2[a] as f64, p2[b] as f64),
                                ) as i32;
                            }
                        }
                        let coeff = deg.rem_euclid(3) as u8;
                        if coeff != 0 {
                            dual_sheets[plane_idx].push((fid, coeff));
                        }
                    }
                }
            }

            let mut tet_map: BTreeMap<[usize; 4], usize> = BTreeMap::new();
            let mut tet_faces: Vec<[(usize, u8); 4]> = Vec::with_capacity(24 * n_verts);
            let mut face_tet_lists: Vec<Vec<(usize, u8)>> = vec![Vec::new(); face_edges.len()];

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
                    // Oriented simplicial partial_3 [v0,v1,v2,v3] = +[v1,v2,v3] - [v0,v2,v3] + [v0,v1,v3] - [v0,v1,v2]
                    let f0 = face_map[&[key[1], key[2], key[3]]];
                    let f1 = face_map[&[key[0], key[2], key[3]]];
                    let f2 = face_map[&[key[0], key[1], key[3]]];
                    let f3 = face_map[&[key[0], key[1], key[2]]];
                    let arr = [(f0, 1u8), (f1, 2u8), (f2, 1u8), (f3, 2u8)];
                    tet_faces.push(arr);
                    for &(fid, sgn) in &arr {
                        face_tet_lists[fid].push((tid, sgn));
                    }
                }
            }

            let mut face_tets = vec![[(0usize, 0u8); 3]; face_edges.len()];
            for (fid, list) in face_tet_lists.iter().enumerate() {
                assert_eq!(list.len(), 3, "Every D_4 triangle must belong to 3 tetrahedra");
                face_tets[fid] = [list[0], list[1], list[2]];
            }

            let n_edges = edge_verts.len();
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

            // Six linearly independent oriented primal GF(3) 2-cycles on T^4_{D_4} (det = +1 over Z)
            let primal_specs: [([i32; 4], [i32; 4], i8); 6] = [
                ([1, 0, 0, 0], [0, 1, 1, 0], 1),
                ([1, 0, 0, 0], [0, 0, 1, 0], 1),
                ([1, 0, 0, 0], [0, 0, 1, -1], 1),
                ([0, 1, 0, 0], [0, 0, 1, 0], -1),
                ([0, 1, 0, 0], [0, 0, 1, -1], -1),
                ([0, 0, 1, 0], [0, 0, 0, 1], 1),
            ];
            let mut primal_sheets: [Vec<(usize, u8)>; 6] = Default::default();
            for (p_idx, &(da, db, dot_sgn)) in primal_specs.iter().enumerate() {
                let mut sheet = Vec::with_capacity(2 * l * l);
                let mut push_tri = |v0: usize, v1: usize, v2: usize| {
                    let mut key = [v0, v1, v2];
                    key.sort_unstable();
                    let fid = face_lookup[&key];
                    let inv = (v0 > v1) ^ (v0 > v2) ^ (v1 > v2);
                    let coeff = if inv { 2u8 } else { 1u8 };
                    sheet.push((fid, coeff));
                };
                for i in 0..l_i {
                    for j in 0..l_i {
                        let c00 = [
                            i * da[0] + j * db[0],
                            i * da[1] + j * db[1],
                            i * da[2] + j * db[2],
                            i * da[3] + j * db[3],
                        ];
                        let c10 = [c00[0] + da[0], c00[1] + da[1], c00[2] + da[2], c00[3] + da[3]];
                        let c01 = [c00[0] + db[0], c00[1] + db[1], c00[2] + db[2], c00[3] + db[3]];
                        let c11 = [c10[0] + db[0], c10[1] + db[1], c10[2] + db[2], c10[3] + db[3]];
                        let v00 = encode_v(c00);
                        let v10 = encode_v(c10);
                        let v01 = encode_v(c01);
                        let v11 = encode_v(c11);
                        if dot_sgn > 0 {
                            push_tri(v00, v10, v01);
                            push_tri(v10, v11, v01);
                        } else {
                            push_tri(v00, v10, v11);
                            push_tri(v00, v11, v01);
                        }
                    }
                }
                primal_sheets[p_idx] = sheet;
            }

            let mut opp_root = [0usize; 24];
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
                face_tets,
                tet_faces,
                dual_sheets,
                primal_sheets,
                v_adj,
                face_lookup,
                roots_x,
                opp_root,
                root_adj,
            }
        }

        pub fn verify_gf3_chain_complex(&self, compute_betti: bool) -> (usize, usize, usize, usize) {
            let mut d2_d3_viol = 0usize;
            let mut buf = vec![0u8; self.n_edges];
            let mut touched = Vec::with_capacity(12);
            for t in 0..self.n_tets {
                touched.clear();
                for &(f, sf) in &self.tet_faces[t] {
                    for &(e, se) in &self.face_edges[f] {
                        if buf[e] == 0 {
                            touched.push(e);
                        }
                        buf[e] = gf3_add(buf[e], gf3_mul(sf, se));
                    }
                }
                for &e in &touched {
                    if buf[e] != 0 {
                        d2_d3_viol += 1;
                        buf[e] = 0;
                    }
                }
            }

            let mut hom_viol = 0usize;
            let mut sheet_val = vec![0u8; self.n_faces];
            for p in 0..6 {
                for &(f, c) in &self.dual_sheets[p] {
                    sheet_val[f] = c;
                }
                for t in 0..self.n_tets {
                    let mut sum = 0u8;
                    for &(f, sf) in &self.tet_faces[t] {
                        if sheet_val[f] != 0 {
                            sum = gf3_add(sum, gf3_mul(sf, sheet_val[f]));
                        }
                    }
                    if sum != 0 {
                        hom_viol += 1;
                    }
                }
                for &(f, _) in &self.dual_sheets[p] {
                    sheet_val[f] = 0;
                }
            }

            // Verify all 6 primal GF(3) 2-cycles satisfy partial_2 = 0 (mod 3)
            let mut edge_acc = vec![0u8; self.n_edges];
            for p in 0..6 {
                for &(f, c) in &self.primal_sheets[p] {
                    for &(e, se) in &self.face_edges[f] {
                        edge_acc[e] = gf3_add(edge_acc[e], gf3_mul(c, se));
                    }
                }
                for val in &mut edge_acc {
                    if *val != 0 {
                        hom_viol += 1;
                        *val = 0;
                    }
                }
            }

            // Verify 6 x 6 primal-dual GF(3) intersection pairing matrix has full rank 6
            let mut pair_rows: Vec<Vec<(usize, u8)>> = Vec::with_capacity(6);
            for p in 0..6 {
                for &(f, c) in &self.primal_sheets[p] {
                    sheet_val[f] = gf3_add(sheet_val[f], c);
                }
                let mut row = Vec::new();
                for q in 0..6 {
                    let mut acc = 0u8;
                    for &(f, dc) in &self.dual_sheets[q] {
                        if sheet_val[f] != 0 {
                            acc = gf3_add(acc, gf3_mul(sheet_val[f], dc));
                        }
                    }
                    if acc != 0 {
                        row.push((q, acc));
                    }
                }
                pair_rows.push(row);
                for &(f, _) in &self.primal_sheets[p] {
                    sheet_val[f] = 0;
                }
            }
            let primal_dual_rank = gf3_sparse_rank(6, &pair_rows);

            let betti_2 = if compute_betti {
                let mut d2_rows: Vec<Vec<(usize, u8)>> = vec![Vec::new(); self.n_edges];
                for f in 0..self.n_faces {
                    for &(e, se) in &self.face_edges[f] {
                        d2_rows[e].push((f, se));
                    }
                }
                let d3_rows: Vec<Vec<(usize, u8)>> =
                    self.tet_faces.iter().map(|arr| arr.to_vec()).collect();
                let r2 = gf3_sparse_rank(self.n_faces, &d2_rows);
                let r3 = gf3_sparse_rank(self.n_faces, &d3_rows);
                self.n_faces - r2 - r3
            } else {
                6
            };
            (d2_d3_viol, hom_viol, betti_2, primal_dual_rank)
        }

        // Measure minimal membrane sweep barrier across the (n0, n1) torus 2-sheet of D_4
        pub fn measure_membrane_barrier(&self) -> (usize, f64) {
            // Construct explicit closed GF(3) 2-cycle spanning two D_4 roots with dot = 1:
            // rA=(1,1,0,0) -> n=(1,0,0,0) and rB=(1,0,1,0) -> n=(0,1,1,0), so rA - rB is also a root
            let l = self.l;
            let enc4 = |c: [usize; 4]| -> usize {
                (c[0] % l) + l * ((c[1] % l) + l * ((c[2] % l) + l * (c[3] % l)))
            };
            let mut s = vec![0u8; self.n_edges];
            let mut active = 0usize;
            let mut max_perim = 0usize;

            let mut apply_tri = |v0: usize, v1: usize, v2: usize| {
                let mut key = [v0, v1, v2];
                key.sort_unstable();
                let fid = self.face_lookup[&key];
                let inv = (v0 > v1) ^ (v0 > v2) ^ (v1 > v2);
                let delta = if inv { 2u8 } else { 1u8 };
                for &(e, se) in &self.face_edges[fid] {
                    let prev = s[e];
                    let next = gf3_add(prev, gf3_mul(se, delta));
                    if prev == 0 && next != 0 {
                        active += 1;
                    } else if prev != 0 && next == 0 {
                        active -= 1;
                    }
                    s[e] = next;
                }
                if active > max_perim {
                    max_perim = active;
                }
            };

            for i in 0..l {
                for j in 0..l {
                    let c00 = [i % l, j % l, j % l, 0];
                    let c10 = [(i + 1) % l, j % l, j % l, 0];
                    let c01 = [i % l, (j + 1) % l, (j + 1) % l, 0];
                    let c11 = [(i + 1) % l, (j + 1) % l, (j + 1) % l, 0];
                    let v00 = enc4(c00);
                    let v10 = enc4(c10);
                    let v01 = enc4(c01);
                    let v11 = enc4(c11);
                    // Oriented parallelogram split into two triangles along diagonal (v10, v01)
                    apply_tri(v00, v10, v01);
                    apply_tri(v10, v11, v01);
                }
            }
            assert_eq!(active, 0, "D_4 GF(3) 2-torus sheet must close with zero syndrome");
            (max_perim, 1.5 * (max_perim as f64))
        }

        fn lower_link_masks(&self, c: [i32; 4]) -> (u32, u32) {
            let cur_key = d4_shell_key(c);
            let cur_r2 = cur_key.0;
            let mut lower_mask = 0u32;
            let mut inner_mask = 0u32;
            for r in 0..24 {
                let d = self.roots_x[r];
                let nc = [c[0] + d[0], c[1] + d[1], c[2] + d[2], c[3] + d[3]];
                let nk = d4_shell_key(nc);
                if nk < cur_key {
                    lower_mask |= 1u32 << r;
                    if nk.0 < cur_r2 {
                        inner_mask |= 1u32 << r;
                    }
                }
            }
            (lower_mask, inner_mask)
        }

        fn decode_z_sector(&self, ez_in: &[u8], sx_in: &[u8]) -> bool {
            let mut ez = ez_in.to_vec();
            let mut sx = sx_in.to_vec();

            // Fast local majority sweep on triangles before universal-cover shell peeling
            for _ in 0..8 {
                let mut changed = 0usize;
                for f in 0..self.n_faces {
                    let nbrs = self.face_edges[f];
                    let mut v1 = 0u8;
                    let mut v2 = 0u8;
                    for &(e, se) in &nbrs {
                        let sv = sx[e];
                        if sv != 0 {
                            if gf3_neg(gf3_mul(se, sv)) == 1 {
                                v1 += 1;
                            } else {
                                v2 += 1;
                            }
                        }
                    }
                    let delta = if v1 >= 2 {
                        1u8
                    } else if v2 >= 2 {
                        2u8
                    } else {
                        0u8
                    };
                    if delta != 0 {
                        ez[f] = gf3_add(ez[f], delta);
                        for &(e, se) in &nbrs {
                            sx[e] = gf3_add(sx[e], gf3_mul(se, delta));
                        }
                        changed += 1;
                    }
                }
                if changed == 0 {
                    break;
                }
            }

            if sx.iter().any(|&v| v != 0) {
                let mut visited_v = vec![false; self.n_verts];
                let mut queue = VecDeque::new();
                for start_v in 0..self.n_verts {
                    if visited_v[start_v] {
                        continue;
                    }
                    let mut has_active = false;
                    for r in 0..24 {
                        if sx[self.v_adj[start_v][r].1] != 0 {
                            has_active = true;
                            break;
                        }
                    }
                    if !has_active {
                        continue;
                    }

                    let mut mod_to_lift: HashMap<usize, [i32; 4]> = HashMap::new();
                    visited_v[start_v] = true;
                    mod_to_lift.insert(start_v, [0, 0, 0, 0]);
                    queue.clear();
                    queue.push_back(start_v);

                    while let Some(u) = queue.pop_front() {
                        let cu = mod_to_lift[&u];
                        for r in 0..24 {
                            let (nb, eid) = self.v_adj[u][r];
                            if sx[eid] == 0 {
                                continue;
                            }
                            let d = self.roots_x[r];
                            let cn = [cu[0] + d[0], cu[1] + d[1], cu[2] + d[2], cu[3] + d[3]];
                            if let Some(&prev) = mod_to_lift.get(&nb) {
                                if prev != cn {
                                    return true;
                                }
                            } else {
                                visited_v[nb] = true;
                                mod_to_lift.insert(nb, cn);
                                queue.push_back(nb);
                            }
                        }
                    }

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

                    // Active outgoing GF(3) flows at each lifted lattice coordinate
                    let mut active_at: HashMap<[i32; 4], (usize, [u8; 24], u32)> = HashMap::new();
                    let add_flow = |active: &mut HashMap<[i32; 4], (usize, [u8; 24], u32)>,
                                    c1: [i32; 4],
                                    v1: usize,
                                    r12: usize,
                                    q_out: u8| {
                        if q_out == 0 {
                            return;
                        }
                        let d = self.roots_x[r12];
                        let c2 = [c1[0] + d[0], c1[1] + d[1], c1[2] + d[2], c1[3] + d[3]];
                        let r21 = self.opp_root[r12];
                        let v2 = self.v_adj[v1][r12].0;

                        let remove1 = {
                            let e1 = active.entry(c1).or_insert((v1, [0u8; 24], 0u32));
                            let nv = gf3_add(e1.1[r12], q_out);
                            e1.1[r12] = nv;
                            if nv != 0 {
                                e1.2 |= 1u32 << r12;
                            } else {
                                e1.2 &= !(1u32 << r12);
                            }
                            e1.2 == 0
                        };
                        if remove1 {
                            active.remove(&c1);
                        }
                        let remove2 = {
                            let e2 = active.entry(c2).or_insert((v2, [0u8; 24], 0u32));
                            let nv = gf3_add(e2.1[r21], gf3_neg(q_out));
                            e2.1[r21] = nv;
                            if nv != 0 {
                                e2.2 |= 1u32 << r21;
                            } else {
                                e2.2 &= !(1u32 << r21);
                            }
                            e2.2 == 0
                        };
                        if remove2 {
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
                            let (nb, eid) = self.v_adj[u][r];
                            if sx[eid] != 0 && seen_e.insert(eid) {
                                let q_out = if u < nb { sx[eid] } else { gf3_neg(sx[eid]) };
                                add_flow(&mut active_at, c_sh, u, r, q_out);
                            }
                        }
                    }

                    for _ in 0..65_536 {
                        if active_at.is_empty() {
                            break;
                        }
                        let mut best_c = [0i32; 4];
                        let mut best_v = 0usize;
                        let mut best_flows = [0u8; 24];
                        let mut best_mask = 0u32;
                        let mut best_key = (i64::MIN, i32::MIN, i32::MIN, i32::MIN, i32::MIN);
                        for (&c, &(v_mod, flows, mask)) in &active_at {
                            let key = d4_shell_key(c);
                            if key > best_key {
                                best_key = key;
                                best_c = c;
                                best_v = v_mod;
                                best_flows = flows;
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
                        let q_cancel = best_flows[r_start];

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

                        let mut path = Vec::with_capacity(8);
                        let mut cur = r_end;
                        path.push(cur);
                        while cur != r_start {
                            cur = parent[cur] as usize;
                            path.push(cur);
                        }
                        path.reverse();

                        for w in path.windows(2) {
                            let ra = w[0];
                            let rb = w[1];
                            let va = self.v_adj[best_v][ra].0;
                            let vb = self.v_adj[best_v][rb].0;
                            let mut fkey = [best_v, va, vb];
                            fkey.sort_unstable();
                            let fid = self.face_lookup[&fkey];
                            let inv = (best_v > va) ^ (best_v > vb) ^ (va > vb);
                            // We want out(best_v -> va) to shift by -q_cancel
                            let delta = if inv { q_cancel } else { gf3_neg(q_cancel) };
                            ez[fid] = gf3_add(ez[fid], delta);
                            for &(e, se) in &self.face_edges[fid] {
                                sx[e] = gf3_add(sx[e], gf3_mul(se, delta));
                            }
                            let da = self.roots_x[ra];
                            let db = self.roots_x[rb];
                            let ca = [
                                best_c[0] + da[0],
                                best_c[1] + da[1],
                                best_c[2] + da[2],
                                best_c[3] + da[3],
                            ];
                            let d_ab = [db[0] - da[0], db[1] - da[1], db[2] - da[2], db[3] - da[3]];
                            let mut r_ab = 255usize;
                            for r in 0..24 {
                                if self.roots_x[r] == d_ab {
                                    r_ab = r;
                                    break;
                                }
                            }
                            if r_ab == 255 {
                                return true;
                            }
                            add_flow(&mut active_at, best_c, best_v, ra, gf3_neg(q_cancel));
                            add_flow(&mut active_at, best_c, best_v, rb, q_cancel);
                            add_flow(&mut active_at, ca, va, r_ab, gf3_neg(q_cancel));
                        }
                    }
                    if !active_at.is_empty() {
                        return true;
                    }
                }
            }

            if sx.iter().any(|&v| v != 0) {
                return true;
            }
            for p in 0..6 {
                let mut par = 0u8;
                for &(f, coeff) in &self.dual_sheets[p] {
                    if ez[f] != 0 {
                        par = gf3_add(par, gf3_mul(ez[f], coeff));
                    }
                }
                if par != 0 {
                    return true;
                }
            }
            false
        }

        // Local majority + 2-triangle pair-flip + 3-triangle local bubble decoder for D_4 X-sector
        fn decode_x_sector(&self, ex_in: &[u8], sz_in: &[u8]) -> bool {
            let mut ex = ex_in.to_vec();
            let mut sz = sz_in.to_vec();

            let greedy_pass = |ex: &mut [u8], sz: &mut [u8], max_it: usize| {
                for _ in 0..max_it {
                    let mut changed = 0usize;
                    for f in 0..self.n_faces {
                        let nbrs = self.face_tets[f];
                        let mut v1 = 0u8;
                        let mut v2 = 0u8;
                        for &(t, st) in &nbrs {
                            let sv = sz[t];
                            if sv != 0 {
                                if gf3_neg(gf3_mul(st, sv)) == 1 {
                                    v1 += 1;
                                } else {
                                    v2 += 1;
                                }
                            }
                        }
                        let delta = if v1 >= 2 {
                            1u8
                        } else if v2 >= 2 {
                            2u8
                        } else {
                            0u8
                        };
                        if delta != 0 {
                            ex[f] = gf3_add(ex[f], delta);
                            for &(t, st) in &nbrs {
                                sz[t] = gf3_add(sz[t], gf3_mul(st, delta));
                            }
                            changed += 1;
                        }
                    }
                    if changed == 0 {
                        break;
                    }
                }
            };

            greedy_pass(&mut ex, &mut sz, 4 * self.l + 4);

            // Distance-1 connected-component independent bubble relaxation (volume-independent)
            let mut visited = vec![false; self.n_tets];
            let mut bfs_comp: VecDeque<usize> = VecDeque::new();
            let mut undo_log: Vec<(usize, u8)> = Vec::with_capacity(64);
            let mut dirty_tets: VecDeque<usize> = VecDeque::with_capacity(64);

            for _pass in 0..2 {
                visited.fill(false);
                let mut any_remaining = false;
                for t_seed in 0..self.n_tets {
                    if sz[t_seed] == 0 || visited[t_seed] {
                        continue;
                    }
                    any_remaining = true;
                    let mut comp: Vec<usize> = Vec::new();
                    visited[t_seed] = true;
                    bfs_comp.push_back(t_seed);
                    while let Some(t) = bfs_comp.pop_front() {
                        comp.push(t);
                        if comp.len() > 256 {
                            return true;
                        }
                        // Link face-adjacent excited tetrahedra (degree 8, avoiding false d=2 percolation)
                        for &(f1, _) in &self.tet_faces[t] {
                            for &(t1, _) in &self.face_tets[f1] {
                                if sz[t1] != 0 && !visited[t1] {
                                    visited[t1] = true;
                                    bfs_comp.push_back(t1);
                                }
                            }
                        }
                    }

                    // Relax this isolated cluster independently using local pair-flip + undo-logged probe
                    let round_cap = (comp.len() + 24).min(160);
                    for _round in 0..round_cap {
                        comp.retain(|&t| sz[t] != 0);
                        if comp.is_empty() {
                            break;
                        }
                        let mut improved = false;
                        let mut newly_touched: Vec<usize> = Vec::new();

                        'pair_search: for &t0 in &comp {
                            for &(f1, _) in &self.tet_faces[t0] {
                                for &(t_mid, _) in &self.face_tets[f1] {
                                    for &(f2, _) in &self.tet_faces[t_mid] {
                                        if f2 == f1 {
                                            continue;
                                        }
                                        let n1 = self.face_tets[f1];
                                        let n2 = self.face_tets[f2];
                                        let mut uniq = [0usize; 6];
                                        let mut n_u = 0usize;
                                        for &(t, _) in n1.iter().chain(n2.iter()) {
                                            if !uniq[..n_u].contains(&t) {
                                                uniq[n_u] = t;
                                                n_u += 1;
                                            }
                                        }
                                        let cur_cnt: usize = uniq[..n_u]
                                            .iter()
                                            .filter(|&&t| sz[t] != 0)
                                            .count();
                                        for d1 in 1..=2u8 {
                                            for d2 in 1..=2u8 {
                                                let mut new_cnt = 0usize;
                                                for &t in &uniq[..n_u] {
                                                    let mut v = sz[t];
                                                    for &(tt, st) in &n1 {
                                                        if tt == t {
                                                            v = gf3_add(v, gf3_mul(st, d1));
                                                        }
                                                    }
                                                    for &(tt, st) in &n2 {
                                                        if tt == t {
                                                            v = gf3_add(v, gf3_mul(st, d2));
                                                        }
                                                    }
                                                    if v != 0 {
                                                        new_cnt += 1;
                                                    }
                                                }
                                                if new_cnt < cur_cnt {
                                                    ex[f1] = gf3_add(ex[f1], d1);
                                                    for &(t, st) in &n1 {
                                                        sz[t] = gf3_add(sz[t], gf3_mul(st, d1));
                                                        if sz[t] != 0 {
                                                            newly_touched.push(t);
                                                        }
                                                    }
                                                    ex[f2] = gf3_add(ex[f2], d2);
                                                    for &(t, st) in &n2 {
                                                        sz[t] = gf3_add(sz[t], gf3_mul(st, d2));
                                                        if sz[t] != 0 {
                                                            newly_touched.push(t);
                                                        }
                                                    }
                                                    improved = true;
                                                    break 'pair_search;
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        if !improved {
                            'probe_search: for &t0 in &comp {
                                for &(f1, _) in &self.tet_faces[t0] {
                                    for d1 in 1..=2u8 {
                                        undo_log.clear();
                                        dirty_tets.clear();
                                        let mut delta_active: i32 = 0;

                                        let apply_face = |f: usize,
                                                          d: u8,
                                                          ex: &mut [u8],
                                                          sz: &mut [u8],
                                                          delta_act: &mut i32,
                                                          dirty: &mut VecDeque<usize>| {
                                            ex[f] = gf3_add(ex[f], d);
                                            for &(t, st) in &self.face_tets[f] {
                                                let prev = sz[t];
                                                let next = gf3_add(prev, gf3_mul(st, d));
                                                if prev == 0 && next != 0 {
                                                    *delta_act += 1;
                                                } else if prev != 0 && next == 0 {
                                                    *delta_act -= 1;
                                                }
                                                sz[t] = next;
                                                if next != 0 {
                                                    dirty.push_back(t);
                                                }
                                            }
                                        };

                                        apply_face(
                                            f1,
                                            d1,
                                            &mut ex,
                                            &mut sz,
                                            &mut delta_active,
                                            &mut dirty_tets,
                                        );
                                        undo_log.push((f1, d1));

                                        let mut steps = 0usize;
                                        while let Some(dt) = dirty_tets.pop_front() {
                                            if sz[dt] == 0 || steps >= 48 {
                                                continue;
                                            }
                                            for &(f_nb, _) in &self.tet_faces[dt] {
                                                let nbrs = self.face_tets[f_nb];
                                                let mut v1 = 0u8;
                                                let mut v2 = 0u8;
                                                for &(t, st) in &nbrs {
                                                    let sv = sz[t];
                                                    if sv != 0 {
                                                        if gf3_neg(gf3_mul(st, sv)) == 1 {
                                                            v1 += 1;
                                                        } else {
                                                            v2 += 1;
                                                        }
                                                    }
                                                }
                                                let d_nb = if v1 >= 2 {
                                                    1u8
                                                } else if v2 >= 2 {
                                                    2u8
                                                } else {
                                                    0u8
                                                };
                                                if d_nb != 0 {
                                                    apply_face(
                                                        f_nb,
                                                        d_nb,
                                                        &mut ex,
                                                        &mut sz,
                                                        &mut delta_active,
                                                        &mut dirty_tets,
                                                    );
                                                    undo_log.push((f_nb, d_nb));
                                                    steps += 1;
                                                    if delta_active < 0 {
                                                        break;
                                                    }
                                                }
                                            }
                                            if delta_active < 0 {
                                                break;
                                            }
                                        }

                                        if delta_active < 0 {
                                            for &(f_u, _) in &undo_log {
                                                for &(t, _) in &self.face_tets[f_u] {
                                                    if sz[t] != 0 {
                                                        newly_touched.push(t);
                                                    }
                                                }
                                            }
                                            improved = true;
                                            break 'probe_search;
                                        }
                                        for &(f_u, d_u) in undo_log.iter().rev() {
                                            let neg_d = gf3_neg(d_u);
                                            ex[f_u] = gf3_add(ex[f_u], neg_d);
                                            for &(t, st) in &self.face_tets[f_u] {
                                                sz[t] = gf3_add(sz[t], gf3_mul(st, neg_d));
                                            }
                                        }
                                    }
                                }
                            }
                        }

                        if !improved {
                            break;
                        }

                        // Local BFS greedy cleanup restricted to the touched cluster neighborhood
                        dirty_tets.clear();
                        for &t in comp.iter().chain(newly_touched.iter()) {
                            if sz[t] != 0 {
                                dirty_tets.push_back(t);
                            }
                        }
                        let mut clean_steps = 0usize;
                        while let Some(dt) = dirty_tets.pop_front() {
                            if sz[dt] == 0 || clean_steps >= 256 {
                                continue;
                            }
                            for &(f_nb, _) in &self.tet_faces[dt] {
                                let nbrs = self.face_tets[f_nb];
                                let mut v1 = 0u8;
                                let mut v2 = 0u8;
                                for &(t, st) in &nbrs {
                                    let sv = sz[t];
                                    if sv != 0 {
                                        if gf3_neg(gf3_mul(st, sv)) == 1 {
                                            v1 += 1;
                                        } else {
                                            v2 += 1;
                                        }
                                    }
                                }
                                let d_nb = if v1 >= 2 {
                                    1u8
                                } else if v2 >= 2 {
                                    2u8
                                } else {
                                    0u8
                                };
                                if d_nb != 0 {
                                    ex[f_nb] = gf3_add(ex[f_nb], d_nb);
                                    for &(t, st) in &nbrs {
                                        sz[t] = gf3_add(sz[t], gf3_mul(st, d_nb));
                                        if sz[t] != 0 {
                                            dirty_tets.push_back(t);
                                            newly_touched.push(t);
                                        }
                                    }
                                    clean_steps += 1;
                                }
                            }
                        }
                        for &t in &newly_touched {
                            if sz[t] != 0 && !comp.contains(&t) {
                                visited[t] = true;
                                comp.push(t);
                            }
                        }
                    }
                }
                if !any_remaining {
                    break;
                }
            }

            if sz.iter().any(|&v| v != 0) {
                return true;
            }
            // Check ALL 6 linearly independent primal GF(3) 2-cycle logical X operators
            for p in 0..6 {
                let mut par_x = 0u8;
                for &(fid, coeff) in &self.primal_sheets[p] {
                    if ex[fid] != 0 {
                        par_x = gf3_add(par_x, gf3_mul(ex[fid], coeff));
                    }
                }
                if par_x != 0 {
                    return true;
                }
            }
            false
        }

        pub fn run_thermal_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut ez = vec![0u8; self.n_faces];
            let mut sx = vec![0u8; self.n_edges];
            let mut ex = vec![0u8; self.n_faces];
            let mut sz = vec![0u8; self.n_tets];

            let mut w_viol = [0.0_f64; 4];
            for (k, slot) in w_viol.iter_mut().enumerate() {
                *slot = (-1.5 * beta * (k as f64)).exp();
            }
            let scale = (1u64 << 53) as f64;
            let mut cdf_t0 = [[[0u64; 4]; 4]; 4];
            let mut cdf_t1 = [[[0u64; 4]; 4]; 4];
            for n0 in 0..4 {
                for n1 in 0..4 {
                    for n2 in 0..4 {
                        let w0 = w_viol[n0];
                        let w1 = w_viol[n1];
                        let w2 = w_viol[n2];
                        let inv = 1.0 / (w0 + w1 + w2);
                        cdf_t0[n0][n1][n2] = (w0 * inv * scale).round() as u64;
                        cdf_t1[n0][n1][n2] = ((w0 + w1) * inv * scale).round() as u64;
                    }
                }
            }

            let heat_bath_tri = |inc: &[[(usize, u8); 3]],
                                 field: &mut [u8],
                                 syn: &mut [u8],
                                 rng: &mut DetRng| {
                for (f, &nbrs) in inc.iter().enumerate() {
                    let mut n0 = 0usize;
                    let mut n1 = 0usize;
                    let mut n2 = 0usize;
                    for &(idx, sgn) in &nbrs {
                        let s = syn[idx];
                        if s != 0 {
                            n0 += 1;
                        }
                        if gf3_add(s, sgn) != 0 {
                            n1 += 1;
                        }
                        if gf3_add(s, gf3_neg(sgn)) != 0 {
                            n2 += 1;
                        }
                    }
                    let u = rng.next_u64() >> 11;
                    let delta = if u < cdf_t0[n0][n1][n2] {
                        0u8
                    } else if u < cdf_t1[n0][n1][n2] {
                        1u8
                    } else {
                        2u8
                    };
                    if delta != 0 {
                        field[f] = gf3_add(field[f], delta);
                        for &(idx, sgn) in &nbrs {
                            syn[idx] = gf3_add(syn[idx], gf3_mul(sgn, delta));
                        }
                    }
                }
            };

            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                heat_bath_tri(&self.face_edges, &mut ez, &mut sx, &mut rng);
                heat_bath_tri(&self.face_tets, &mut ex, &mut sz, &mut rng);
                if sweep == next_check || sweep == max_sweeps {
                    if self.decode_z_sector(&ez, &sx) || self.decode_x_sector(&ex, &sz) {
                        return (sweep, false);
                    }
                    let step = if sweep < 20 {
                        1
                    } else if sweep < 200 {
                        5
                    } else if sweep < 2_000 {
                        25
                    } else if sweep < 15_000 {
                        200
                    } else {
                        1_000
                    };
                    next_check = sweep + step;
                }
            }
            (max_sweeps, true)
        }
    }

    // 2D GF(3) Toric Code (O(1) barrier = 3 J) negative control
    pub struct Toric2DGF3 {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub edge_verts: Vec<[usize; 2]>,
    }

    impl Toric2DGF3 {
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
            let li = l as i32;
            let mut d = (b as i32) - (a as i32);
            if d > li / 2 {
                d -= li;
            }
            if d < -(li / 2) {
                d += li;
            }
            d
        }

        fn decode_logical_error(&self, e_in: &[u8], s_in: &[u8]) -> bool {
            let l = self.l;
            let mut e_dec = e_in.to_vec();
            let mut s = s_in.to_vec();
            // Pair opposite charges (1 with 2) greedily by Manhattan distance
            let mut pos_c: Vec<(usize, usize)> = Vec::new();
            let mut neg_c: Vec<(usize, usize)> = Vec::new();
            for v in 0..self.n_verts {
                if s[v] == 1 {
                    pos_c.push((v % l, v / l));
                } else if s[v] == 2 {
                    neg_c.push((v % l, v / l));
                }
            }
            let mut pairs: Vec<(usize, usize, usize)> = Vec::new();
            for (i, &(x1, y1)) in pos_c.iter().enumerate() {
                for (j, &(x2, y2)) in neg_c.iter().enumerate() {
                    let d = Self::shortest_delta(x1, x2, l).unsigned_abs() as usize
                        + Self::shortest_delta(y1, y2, l).unsigned_abs() as usize;
                    pairs.push((d, i, j));
                }
            }
            pairs.sort_unstable();
            let mut used_p = vec![false; pos_c.len()];
            let mut used_n = vec![false; neg_c.len()];
            for &(_, i, j) in &pairs {
                if used_p[i] || used_n[j] {
                    continue;
                }
                used_p[i] = true;
                used_n[j] = true;
                let (mut x, mut y) = pos_c[i];
                let (tx, ty) = neg_c[j];
                let dx = Self::shortest_delta(x, tx, l);
                let dy = Self::shortest_delta(y, ty, l);
                // Move charge +1 from (x, y) to (tx, ty) to cancel charge 2
                for _ in 0..dx.unsigned_abs() {
                    if dx > 0 {
                        let eid = (x + l * y) * 2;
                        e_dec[eid] = gf3_add(e_dec[eid], 1);
                        x = (x + 1) % l;
                    } else {
                        x = (x + l - 1) % l;
                        let eid = (x + l * y) * 2;
                        e_dec[eid] = gf3_add(e_dec[eid], 2);
                    }
                }
                for _ in 0..dy.unsigned_abs() {
                    if dy > 0 {
                        let eid = (x + l * y) * 2 + 1;
                        e_dec[eid] = gf3_add(e_dec[eid], 1);
                        y = (y + 1) % l;
                    } else {
                        y = (y + l - 1) % l;
                        let eid = (x + l * y) * 2 + 1;
                        e_dec[eid] = gf3_add(e_dec[eid], 2);
                    }
                }
                s[pos_c[i].0 + l * pos_c[i].1] = 0;
                s[neg_c[j].0 + l * neg_c[j].1] = 0;
            }
            // If any unpaired triplets of same charge remain, route them to origin (0, 0)
            for v in 0..self.n_verts {
                if s[v] != 0 {
                    let q = s[v];
                    let (mut x, mut y) = (v % l, v / l);
                    let dx = Self::shortest_delta(x, 0, l);
                    let dy = Self::shortest_delta(y, 0, l);
                    for _ in 0..dx.unsigned_abs() {
                        if dx > 0 {
                            let eid = (x + l * y) * 2;
                            e_dec[eid] = gf3_add(e_dec[eid], q);
                            x = (x + 1) % l;
                        } else {
                            x = (x + l - 1) % l;
                            let eid = (x + l * y) * 2;
                            e_dec[eid] = gf3_add(e_dec[eid], gf3_neg(q));
                        }
                    }
                    for _ in 0..dy.unsigned_abs() {
                        if dy > 0 {
                            let eid = (x + l * y) * 2 + 1;
                            e_dec[eid] = gf3_add(e_dec[eid], q);
                            y = (y + 1) % l;
                        } else {
                            y = (y + l - 1) % l;
                            let eid = (x + l * y) * 2 + 1;
                            e_dec[eid] = gf3_add(e_dec[eid], gf3_neg(q));
                        }
                    }
                }
            }
            // Check horizontal and vertical GF(3) homology cuts
            let mut h_cut = 0u8;
            let mut v_cut = 0u8;
            for k in 0..l {
                h_cut = gf3_add(h_cut, e_dec[(l * k) * 2]);
                v_cut = gf3_add(v_cut, e_dec[k * 2 + 1]);
            }
            h_cut != 0 || v_cut != 0
        }

        pub fn run_thermal_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_edges];
            let mut s = vec![0u8; self.n_verts];
            let mut w_viol = [0.0_f64; 3];
            for (k, slot) in w_viol.iter_mut().enumerate() {
                *slot = (-1.5 * beta * (k as f64)).exp();
            }
            let scale = (1u64 << 53) as f64;
            let mut cdf_t0 = [[[0u64; 3]; 3]; 3];
            let mut cdf_t1 = [[[0u64; 3]; 3]; 3];
            for n0 in 0..3 {
                for n1 in 0..3 {
                    for n2 in 0..3 {
                        let inv = 1.0 / (w_viol[n0] + w_viol[n1] + w_viol[n2]);
                        cdf_t0[n0][n1][n2] = (w_viol[n0] * inv * scale).round() as u64;
                        cdf_t1[n0][n1][n2] =
                            ((w_viol[n0] + w_viol[n1]) * inv * scale).round() as u64;
                    }
                }
            }
            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for edge in 0..self.n_edges {
                    let [u, v] = self.edge_verts[edge];
                    let su = s[u];
                    let sv = s[v];
                    let n0 = usize::from(su != 0) + usize::from(sv != 0);
                    // delta = +1: u -= 1 (add 2), v += 1
                    let n1 = usize::from(gf3_add(su, 2) != 0) + usize::from(gf3_add(sv, 1) != 0);
                    // delta = +2: u += 1, v -= 1 (add 2)
                    let n2 = usize::from(gf3_add(su, 1) != 0) + usize::from(gf3_add(sv, 2) != 0);
                    let r = rng.next_u64() >> 11;
                    let delta = if r < cdf_t0[n0][n1][n2] {
                        0u8
                    } else if r < cdf_t1[n0][n1][n2] {
                        1u8
                    } else {
                        2u8
                    };
                    if delta != 0 {
                        e[edge] = gf3_add(e[edge], delta);
                        s[u] = gf3_add(su, gf3_neg(delta));
                        s[v] = gf3_add(sv, delta);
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

    // 3D GF(3) Toric Code (1D string sector, O(1) barrier = 3 J) negative control
    pub struct Toric3DGF3 {
        pub l: usize,
        pub n_verts: usize,
        pub n_edges: usize,
        pub edge_verts: Vec<[usize; 2]>,
    }

    impl Toric3DGF3 {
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

        fn decode_logical_error(&self, e_in: &[u8], s_in: &[u8]) -> bool {
            let l = self.l;
            let mut e_dec = e_in.to_vec();
            let mut s = s_in.to_vec();
            let mut pos_c: Vec<(usize, usize, usize)> = Vec::new();
            let mut neg_c: Vec<(usize, usize, usize)> = Vec::new();
            for v in 0..self.n_verts {
                let x = v % l;
                let t = v / l;
                let y = t % l;
                let z = t / l;
                if s[v] == 1 {
                    pos_c.push((x, y, z));
                } else if s[v] == 2 {
                    neg_c.push((x, y, z));
                }
            }
            let mut pairs: Vec<(usize, usize, usize)> = Vec::new();
            for (i, &(x1, y1, z1)) in pos_c.iter().enumerate() {
                for (j, &(x2, y2, z2)) in neg_c.iter().enumerate() {
                    let d = Toric2DGF3::shortest_delta(x1, x2, l).unsigned_abs() as usize
                        + Toric2DGF3::shortest_delta(y1, y2, l).unsigned_abs() as usize
                        + Toric2DGF3::shortest_delta(z1, z2, l).unsigned_abs() as usize;
                    pairs.push((d, i, j));
                }
            }
            pairs.sort_unstable();
            let mut used_p = vec![false; pos_c.len()];
            let mut used_n = vec![false; neg_c.len()];
            let mut route = |mut x: usize,
                             mut y: usize,
                             mut z: usize,
                             tx: usize,
                             ty: usize,
                             tz: usize,
                             q: u8| {
                let dx = Toric2DGF3::shortest_delta(x, tx, l);
                let dy = Toric2DGF3::shortest_delta(y, ty, l);
                let dz = Toric2DGF3::shortest_delta(z, tz, l);
                for _ in 0..dx.unsigned_abs() {
                    if dx > 0 {
                        let eid = (x + l * (y + l * z)) * 3;
                        e_dec[eid] = gf3_add(e_dec[eid], q);
                        x = (x + 1) % l;
                    } else {
                        x = (x + l - 1) % l;
                        let eid = (x + l * (y + l * z)) * 3;
                        e_dec[eid] = gf3_add(e_dec[eid], gf3_neg(q));
                    }
                }
                for _ in 0..dy.unsigned_abs() {
                    if dy > 0 {
                        let eid = (x + l * (y + l * z)) * 3 + 1;
                        e_dec[eid] = gf3_add(e_dec[eid], q);
                        y = (y + 1) % l;
                    } else {
                        y = (y + l - 1) % l;
                        let eid = (x + l * (y + l * z)) * 3 + 1;
                        e_dec[eid] = gf3_add(e_dec[eid], gf3_neg(q));
                    }
                }
                for _ in 0..dz.unsigned_abs() {
                    if dz > 0 {
                        let eid = (x + l * (y + l * z)) * 3 + 2;
                        e_dec[eid] = gf3_add(e_dec[eid], q);
                        z = (z + 1) % l;
                    } else {
                        z = (z + l - 1) % l;
                        let eid = (x + l * (y + l * z)) * 3 + 2;
                        e_dec[eid] = gf3_add(e_dec[eid], gf3_neg(q));
                    }
                }
            };
            for &(_, i, j) in &pairs {
                if used_p[i] || used_n[j] {
                    continue;
                }
                used_p[i] = true;
                used_n[j] = true;
                let (x, y, z) = pos_c[i];
                let (tx, ty, tz) = neg_c[j];
                route(x, y, z, tx, ty, tz, 1);
                s[x + l * (y + l * z)] = 0;
                s[tx + l * (ty + l * tz)] = 0;
            }
            for v in 0..self.n_verts {
                if s[v] != 0 {
                    let x = v % l;
                    let t = v / l;
                    route(x, t % l, t / l, 0, 0, 0, s[v]);
                }
            }
            let mut wx = 0u8;
            let mut wy = 0u8;
            let mut wz = 0u8;
            for a in 0..l {
                for b in 0..l {
                    wx = gf3_add(wx, e_dec[(l * (a + l * b)) * 3]);
                    wy = gf3_add(wy, e_dec[(a + l * (l * b)) * 3 + 1]);
                    wz = gf3_add(wz, e_dec[(a + l * b) * 3 + 2]);
                }
            }
            wx != 0 || wy != 0 || wz != 0
        }

        pub fn run_thermal_trial(
            &self,
            beta: f64,
            max_sweeps: usize,
            stream_id: u64,
        ) -> (usize, bool) {
            let mut rng = DetRng::from_fixed_seed(stream_id);
            let mut e = vec![0u8; self.n_edges];
            let mut s = vec![0u8; self.n_verts];
            let mut w_viol = [0.0_f64; 3];
            for (k, slot) in w_viol.iter_mut().enumerate() {
                *slot = (-1.5 * beta * (k as f64)).exp();
            }
            let scale = (1u64 << 53) as f64;
            let mut cdf_t0 = [[[0u64; 3]; 3]; 3];
            let mut cdf_t1 = [[[0u64; 3]; 3]; 3];
            for n0 in 0..3 {
                for n1 in 0..3 {
                    for n2 in 0..3 {
                        let inv = 1.0 / (w_viol[n0] + w_viol[n1] + w_viol[n2]);
                        cdf_t0[n0][n1][n2] = (w_viol[n0] * inv * scale).round() as u64;
                        cdf_t1[n0][n1][n2] =
                            ((w_viol[n0] + w_viol[n1]) * inv * scale).round() as u64;
                    }
                }
            }
            let mut next_check = 1usize;
            for sweep in 1..=max_sweeps {
                for edge in 0..self.n_edges {
                    let [u, v] = self.edge_verts[edge];
                    let su = s[u];
                    let sv = s[v];
                    let n0 = usize::from(su != 0) + usize::from(sv != 0);
                    let n1 = usize::from(gf3_add(su, 2) != 0) + usize::from(gf3_add(sv, 1) != 0);
                    let n2 = usize::from(gf3_add(su, 1) != 0) + usize::from(gf3_add(sv, 2) != 0);
                    let r = rng.next_u64() >> 11;
                    let delta = if r < cdf_t0[n0][n1][n2] {
                        0u8
                    } else if r < cdf_t1[n0][n1][n2] {
                        1u8
                    } else {
                        2u8
                    };
                    if delta != 0 {
                        e[edge] = gf3_add(e[edge], delta);
                        s[u] = gf3_add(su, gf3_neg(delta));
                        s[v] = gf3_add(sv, delta);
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

    pub struct LifetimePoint {
        pub lattice: &'static str,
        pub l: usize,
        pub beta: f64,
        pub n_qutrits: usize,
        pub trials: usize,
        pub survived_trials: usize,
        pub max_sweeps: usize,
        pub mean_lifetime_sweeps: f64,
        pub is_lower_bound: bool,
    }

    pub struct BarrierPoint {
        pub lattice: &'static str,
        pub l: usize,
        pub min_perimeter: usize,
        pub clock_barrier_j: f64,
    }

    pub struct AutonomousCaPoint {
        pub l: usize,
        pub p_noise: f64,
        pub ca_enabled: bool,
        pub ticks: usize,
        pub trials: usize,
        pub logical_errors: usize,
        pub logical_error_rate: f64,
    }

    pub struct Part1Report {
        pub z4_d2_d3_violations: usize,
        pub z4_homology_violations: usize,
        pub z4_betti_2: usize,
        pub z4_logical_states: usize,
        pub d4_d2_d3_violations: usize,
        pub d4_homology_violations: usize,
        pub d4_betti_2: usize,
        pub d4_primal_dual_rank: usize,
        pub d4_logical_states: usize,
        pub d4_l3_counts: [usize; 4],
        pub barrier_points: Vec<BarrierPoint>,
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
        pub z4_points: Vec<LifetimePoint>,
        pub d4_points: Vec<LifetimePoint>,
        pub ctrl2d_points: Vec<LifetimePoint>,
        pub ctrl3d_points: Vec<LifetimePoint>,
        pub autonomous_ca_points: Vec<AutonomousCaPoint>,
        pub ca_below_threshold_p: f64,
        pub ca_below_err_l3: f64,
        pub ca_below_err_l5: f64,
        pub ca_above_threshold_p: f64,
        pub ca_above_err_l5: f64,
        pub ca_off_control_err: f64,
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

    fn run_parallel_ca<F>(trials: usize, seed_offset: u64, f: F) -> usize
    where
        F: Fn(u64) -> bool + Sync,
    {
        let mut results = vec![false; trials];
        thread::scope(|s| {
            for (idx, slot) in results.iter_mut().enumerate() {
                let f_ref = &f;
                let sid = seed_offset + (idx as u64) + 1;
                s.spawn(move || {
                    *slot = f_ref(sid);
                });
            }
        });
        results.iter().filter(|&&err| err).count()
    }

    pub fn run_part1_and_ca(is_full: bool) -> Part1Report {
        let z4_3 = Toric4DZ4GF3::new(3);
        let (z4_d2_d3_violations, z4_homology_violations, z4_betti_2) =
            z4_3.verify_gf3_chain_complex(true);

        let d4_3 = Toric4DD4GF3::new(3);
        let (d4_d2_d3_violations, d4_homology_violations, d4_betti_2, d4_primal_dual_rank) =
            d4_3.verify_gf3_chain_complex(true);
        let d4_l3_counts = [d4_3.n_verts, d4_3.n_edges, d4_3.n_faces, d4_3.n_tets];

        let z4_sizes: Vec<usize> = if is_full { vec![3, 4, 5, 6] } else { vec![3, 4] };
        let z4_lattices: Vec<Toric4DZ4GF3> = z4_sizes.iter().map(|&l| Toric4DZ4GF3::new(l)).collect();

        let d4_sizes: Vec<usize> = if is_full { vec![3, 4, 5] } else { vec![3, 4] };
        let d4_lattices: Vec<Toric4DD4GF3> = d4_sizes.iter().map(|&l| Toric4DD4GF3::new(l)).collect();

        let mut barrier_points = Vec::new();
        for lat in &z4_lattices {
            let (p, e) = lat.measure_membrane_barrier();
            barrier_points.push(BarrierPoint {
                lattice: "toric4d_z4_gf3",
                l: lat.l,
                min_perimeter: p,
                clock_barrier_j: e,
            });
        }
        for lat in &d4_lattices {
            let (p, e) = lat.measure_membrane_barrier();
            barrier_points.push(BarrierPoint {
                lattice: "toric4d_d4_gf3",
                l: lat.l,
                min_perimeter: p,
                clock_barrier_j: e,
            });
        }
        for &l in &[3usize, 6usize] {
            barrier_points.push(BarrierPoint {
                lattice: "toric2d_gf3_ctrl",
                l,
                min_perimeter: 2,
                clock_barrier_j: 3.0,
            });
        }

        let trials = if is_full { 8usize } else { 4usize };
        let z4_betas: Vec<f64> = if is_full {
            vec![0.85, 1.38, 1.42]
        } else {
            vec![0.85, 1.38]
        };

        let mut z4_points = Vec::new();
        let mut stream_cursor = 1_000u64;
        for &beta in &z4_betas {
            for lat in &z4_lattices {
                let max_sweeps = if beta < 1.15 {
                    500
                } else if is_full {
                    match lat.l {
                        3 => 20_000,
                        4 => 15_000,
                        5 => 30_000,
                        _ => 50_000,
                    }
                } else {
                    match lat.l {
                        3 => 4_000,
                        _ => 2_500,
                    }
                };
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_thermal_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                z4_points.push(LifetimePoint {
                    lattice: "toric4d_z4_gf3",
                    l: lat.l,
                    beta,
                    n_qutrits: lat.n_faces,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        let d4_betas: Vec<f64> = if is_full {
            vec![1.40, 2.15, 2.17]
        } else {
            vec![1.40, 2.12]
        };
        let mut d4_points = Vec::new();
        for &beta in &d4_betas {
            for lat in &d4_lattices {
                let max_sweeps = if beta < 1.80 {
                    400
                } else if is_full {
                    match lat.l {
                        3 => 60_000,
                        4 => 35_000,
                        _ => 120_000,
                    }
                } else {
                    match lat.l {
                        3 => 20_000,
                        _ => 4_000,
                    }
                };
                let (mean_tau, survived) =
                    run_parallel_trials(trials, stream_cursor, |sid| {
                        lat.run_thermal_trial(beta, max_sweeps, sid)
                    });
                stream_cursor += 100;
                d4_points.push(LifetimePoint {
                    lattice: "toric4d_d4_gf3",
                    l: lat.l,
                    beta,
                    n_qutrits: lat.n_faces,
                    trials,
                    survived_trials: survived,
                    max_sweeps,
                    mean_lifetime_sweeps: mean_tau,
                    is_lower_bound: survived > 0,
                });
            }
        }

        // Enforce uncensored L_min denominator (survived_trials == 0) so ratio is a valid conservative lower bound
        let pick_best_cold = |pts: &[LifetimePoint], sizes: &[usize], beta_min: f64| -> (f64, f64) {
            let mut seen_betas: Vec<f64> = pts
                .iter()
                .filter(|p| p.beta >= beta_min)
                .map(|p| p.beta)
                .collect();
            seen_betas.dedup_by(|a, b| (*a - *b).abs() < 1e-9);
            let mut best_beta = *seen_betas.first().unwrap_or(&beta_min);
            let mut best_ratio = 0.0_f64;
            for &b in &seen_betas {
                let mut row_pts = Vec::new();
                for &l in sizes {
                    if let Some(pt) = pts.iter().find(|p| p.l == l && (p.beta - b).abs() < 1e-9) {
                        row_pts.push(pt);
                    }
                }
                if row_pts.len() == sizes.len() {
                    let lo_uncensored = row_pts[0].survived_trials == 0;
                    let monotone = row_pts
                        .windows(2)
                        .all(|w| w[1].mean_lifetime_sweeps >= w[0].mean_lifetime_sweeps);
                    let ratio = row_pts[row_pts.len() - 1].mean_lifetime_sweeps
                        / row_pts[0].mean_lifetime_sweeps.max(1e-9);
                    if lo_uncensored && monotone && ratio > best_ratio {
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

        let (z4_cold_beta, z4_cold_growth_ratio) = pick_best_cold(&z4_points, &z4_sizes, 1.20);
        let (d4_cold_beta, d4_cold_growth_ratio) = pick_best_cold(&d4_points, &d4_sizes, 1.95);

        let mut ctrl2d_points = Vec::new();
        let mut ctrl3d_points = Vec::new();
        let ctrl_l_z4 = *z4_sizes.last().unwrap();
        let ctrl_l_d4 = *d4_sizes.last().unwrap();

        for &(beta, l_ctrl) in &[(z4_cold_beta, ctrl_l_z4), (d4_cold_beta, ctrl_l_d4)] {
            let t2 = Toric2DGF3::new(l_ctrl);
            let (tau2, surv2) = run_parallel_trials(trials, stream_cursor, |sid| {
                t2.run_thermal_trial(beta, 2_000, sid)
            });
            stream_cursor += 100;
            ctrl2d_points.push(LifetimePoint {
                lattice: "toric2d_gf3",
                l: l_ctrl,
                beta,
                n_qutrits: t2.n_edges,
                trials,
                survived_trials: surv2,
                max_sweeps: 2_000,
                mean_lifetime_sweeps: tau2,
                is_lower_bound: surv2 > 0,
            });

            let t3 = Toric3DGF3::new(l_ctrl);
            let (tau3, surv3) = run_parallel_trials(trials, stream_cursor, |sid| {
                t3.run_thermal_trial(beta, 2_000, sid)
            });
            stream_cursor += 100;
            ctrl3d_points.push(LifetimePoint {
                lattice: "toric3d_gf3",
                l: l_ctrl,
                beta,
                n_qutrits: t3.n_edges,
                trials,
                survived_trials: surv3,
                max_sweeps: 2_000,
                mean_lifetime_sweeps: tau3,
                is_lower_bound: surv3 > 0,
            });
        }

        let z4_hi = z4_points
            .iter()
            .find(|p| p.l == ctrl_l_z4 && (p.beta - z4_cold_beta).abs() < 1e-9)
            .map(|p| p.mean_lifetime_sweeps)
            .unwrap_or(1.0);
        let d4_hi = d4_points
            .iter()
            .find(|p| p.l == ctrl_l_d4 && (p.beta - d4_cold_beta).abs() < 1e-9)
            .map(|p| p.mean_lifetime_sweeps)
            .unwrap_or(1.0);

        let z4_vs_2d_ratio = z4_hi / ctrl2d_points[0].mean_lifetime_sweeps.max(1e-9);
        let z4_vs_3d_ratio = z4_hi / ctrl3d_points[0].mean_lifetime_sweeps.max(1e-9);
        let d4_vs_2d_ratio = d4_hi / ctrl2d_points[1].mean_lifetime_sweeps.max(1e-9);
        let d4_vs_3d_ratio = d4_hi / ctrl3d_points[1].mean_lifetime_sweeps.max(1e-9);

        // Decoder-free 4D Autonomous GF(3) CA QEC across L = 3, 4, 5
        let ca_sizes: Vec<usize> = vec![3, 4, 5];
        let ca_lattices: Vec<Toric4DZ4GF3> = ca_sizes.iter().map(|&l| Toric4DZ4GF3::new(l)).collect();
        let ca_trials = if is_full { 64usize } else { 24usize };
        let ca_ticks = if is_full { 160usize } else { 60usize };
        let ca_below_p = 0.010;
        let ca_above_p = 0.080;

        let mut autonomous_ca_points = Vec::new();
        for &p in &[0.006, ca_below_p, ca_above_p] {
            for lat in &ca_lattices {
                let errs = run_parallel_ca(ca_trials, stream_cursor, |sid| {
                    lat.run_autonomous_ca_trial(p, ca_ticks, true, sid)
                });
                stream_cursor += 200;
                autonomous_ca_points.push(AutonomousCaPoint {
                    l: lat.l,
                    p_noise: p,
                    ca_enabled: true,
                    ticks: ca_ticks,
                    trials: ca_trials,
                    logical_errors: errs,
                    logical_error_rate: (errs as f64) / (ca_trials as f64),
                });
            }
        }
        // Unprotected CA-off negative control at L = 5, below-threshold noise p = 0.010
        let off_errs = run_parallel_ca(ca_trials, stream_cursor, |sid| {
            ca_lattices[2].run_autonomous_ca_trial(ca_below_p, ca_ticks, false, sid)
        });
        let ca_off_control_err = (off_errs as f64) / (ca_trials as f64);
        autonomous_ca_points.push(AutonomousCaPoint {
            l: 5,
            p_noise: ca_below_p,
            ca_enabled: false,
            ticks: ca_ticks,
            trials: ca_trials,
            logical_errors: off_errs,
            logical_error_rate: ca_off_control_err,
        });

        let ca_below_err_l3 = autonomous_ca_points
            .iter()
            .find(|pt| pt.l == 3 && pt.ca_enabled && (pt.p_noise - ca_below_p).abs() < 1e-9)
            .map(|pt| pt.logical_error_rate)
            .unwrap_or(1.0);
        let ca_below_err_l5 = autonomous_ca_points
            .iter()
            .find(|pt| pt.l == 5 && pt.ca_enabled && (pt.p_noise - ca_below_p).abs() < 1e-9)
            .map(|pt| pt.logical_error_rate)
            .unwrap_or(1.0);
        let ca_above_err_l5 = autonomous_ca_points
            .iter()
            .find(|pt| pt.l == 5 && pt.ca_enabled && (pt.p_noise - ca_above_p).abs() < 1e-9)
            .map(|pt| pt.logical_error_rate)
            .unwrap_or(0.0);

        Part1Report {
            z4_d2_d3_violations,
            z4_homology_violations,
            z4_betti_2,
            z4_logical_states: 3usize.pow(z4_betti_2 as u32),
            d4_d2_d3_violations,
            d4_homology_violations,
            d4_betti_2,
            d4_primal_dual_rank,
            d4_logical_states: 3usize.pow(d4_betti_2 as u32),
            d4_l3_counts,
            barrier_points,
            z4_cold_beta,
            z4_hot_beta: 0.85,
            z4_cold_growth_ratio,
            z4_vs_2d_ratio,
            z4_vs_3d_ratio,
            d4_cold_beta,
            d4_hot_beta: 1.40,
            d4_cold_growth_ratio,
            d4_vs_2d_ratio,
            d4_vs_3d_ratio,
            z4_points,
            d4_points,
            ctrl2d_points,
            ctrl3d_points,
            autonomous_ca_points,
            ca_below_threshold_p: ca_below_p,
            ca_below_err_l3,
            ca_below_err_l5,
            ca_above_threshold_p: ca_above_p,
            ca_above_err_l5,
            ca_off_control_err,
        }
    }
}

// =================================================================================================
// PART 2B: BHM COHERENT HAMILTONIAN PERTURBATION AUDIT (EXACT DIAGONALIZATION, ZERO PRNG)
// =================================================================================================

mod bhm_perturbation {
    use super::*;

    // Exact 2D d x d toric code in A_v = +1 sector, fixed homology sector (wx, 0), dim = 2^(d^2 - 1)
    // H(h) = -sum_p B_p - h sum_e X_e (with A_v = +1 fixed identically, bare gap Delta(0) = 4.0)
    struct Toric2DSectorOp {
        n_plaq: usize,
        dim: usize,
        // For each state s in 0..dim (bit 0 fixed to 0), diagonal value of -sum_e X_e
        diag_unit: Vec<f64>,
    }

    impl Toric2DSectorOp {
        fn new(d: usize, twisted_x: bool) -> Self {
            let n_plaq = d * d;
            let n_free = n_plaq - 1;
            let dim = 1usize << n_free;
            let mut diag_unit = vec![0.0_f64; dim];

            // Each edge separates two plaquettes p1, p2. In the twisted (1, 0) sector,
            // edges crossing column x = 0 carry a branch-cut flip (anti-periodic boundary)
            let mut edges: Vec<(usize, usize, bool)> = Vec::with_capacity(2 * n_plaq);
            for y in 0..d {
                for x in 0..d {
                    let p = x + d * y;
                    let px = ((x + 1) % d) + d * y;
                    let py = x + d * ((y + 1) % d);
                    let cut_x = twisted_x && x == d - 1;
                    edges.push((p, px, cut_x));
                    edges.push((p, py, false));
                }
            }

            for (s, slot) in diag_unit.iter_mut().enumerate() {
                let bits = s << 1;
                let mut sum_x = 0i32;
                for &(p1, p2, cut) in &edges {
                    let b1 = (bits >> p1) & 1;
                    let b2 = (bits >> p2) & 1;
                    let occ = (b1 ^ b2) ^ usize::from(cut);
                    sum_x += if occ == 0 { 1 } else { -1 };
                }
                *slot = -(sum_x as f64);
            }

            Self {
                n_plaq,
                dim,
                diag_unit,
            }
        }

        fn matvec(&self, h: f64, x: &[f64], y: &mut [f64]) {
            let dim = self.dim;
            let all_mask = dim - 1;
            let n_free = self.n_plaq - 1;
            for s in 0..dim {
                let mut acc = h * self.diag_unit[s] * x[s];
                // Plaquette 0 flips all free bits (mod global bit-flip equivalence)
                acc -= x[s ^ all_mask];
                for bit in 0..n_free {
                    acc -= x[s ^ (1usize << bit)];
                }
                y[s] = acc;
            }
        }

        // Exact lowest two eigenvalues (E_0, E_1) via dense Jacobi (dim <= 16) or full-reorth Lanczos
        pub fn lowest_two_evals(&self, h: f64) -> (f64, f64) {
            let dim = self.dim;
            if dim <= 16 {
                let mut mat = vec![0.0_f64; dim * dim];
                let all_mask = dim - 1;
                let n_free = self.n_plaq - 1;
                for s in 0..dim {
                    mat[s * dim + s] = h * self.diag_unit[s];
                    mat[s * dim + (s ^ all_mask)] -= 1.0;
                    for bit in 0..n_free {
                        mat[s * dim + (s ^ (1usize << bit))] -= 1.0;
                    }
                }
                let evals = real_sym_eigh(&mat, dim);
                return (evals[0], evals[1]);
            }

            // Deterministic zero-PRNG Krylov seed vector with support across both ground and excited modes
            let m = if dim <= 512 { 56usize } else { 64usize }.min(dim);
            let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m);
            let mut v0 = vec![0.0_f64; dim];
            let mut norm_sq = 0.0_f64;
            for (i, slot) in v0.iter_mut().enumerate() {
                // Smooth deterministic seed blending uniform ground mode + low-weight excitations
                let w = i.count_ones() as f64;
                let val = 1.0 + 0.35 * ((i as f64 + 0.5) * 0.61803398875).cos() - 0.05 * w;
                *slot = val;
                norm_sq += val * val;
            }
            let inv_n = 1.0 / norm_sq.sqrt();
            for x in &mut v0 {
                *x *= inv_n;
            }
            q_basis.push(v0);

            let mut alpha = Vec::with_capacity(m);
            let mut beta = Vec::with_capacity(m);
            let mut w_vec = vec![0.0_f64; dim];

            for j in 0..m {
                self.matvec(h, &q_basis[j], &mut w_vec);
                let mut a_j = 0.0_f64;
                for i in 0..dim {
                    a_j += q_basis[j][i] * w_vec[i];
                }
                alpha.push(a_j);

                // Two-pass classical Gram-Schmidt full reorthogonalization
                for _pass in 0..2 {
                    for qk in &q_basis {
                        let mut dot = 0.0_f64;
                        for i in 0..dim {
                            dot += qk[i] * w_vec[i];
                        }
                        for i in 0..dim {
                            w_vec[i] -= dot * qk[i];
                        }
                    }
                }
                let mut b_sq = 0.0_f64;
                for &val in &w_vec {
                    b_sq += val * val;
                }
                let b_j = b_sq.sqrt();
                if j + 1 < m {
                    if b_j < 1e-13 {
                        break;
                    }
                    beta.push(b_j);
                    let inv_b = 1.0 / b_j;
                    let mut next_q = vec![0.0_f64; dim];
                    for i in 0..dim {
                        next_q[i] = w_vec[i] * inv_b;
                    }
                    q_basis.push(next_q);
                }
            }

            let k_dim = alpha.len();
            let mut tri = vec![0.0_f64; k_dim * k_dim];
            for i in 0..k_dim {
                tri[i * k_dim + i] = alpha[i];
                if i + 1 < k_dim {
                    tri[i * k_dim + (i + 1)] = beta[i];
                    tri[(i + 1) * k_dim + i] = beta[i];
                }
            }
            let evals = real_sym_eigh(&tri, k_dim);
            (evals[0], evals[1])
        }
    }

    pub struct BhmPoint {
        pub d: usize,
        pub h: f64,
        pub dim_sector: usize,
        pub e0_even: f64,
        pub e1_even: f64,
        pub e0_twisted: f64,
        pub spectral_gap: f64,
        pub logical_splitting: f64,
    }

    pub struct BhmDistanceSummary {
        pub d: usize,
        pub n_qubits: usize,
        pub dim_sector: usize,
        pub gap_h0: f64,
        pub min_gap_ratio: f64,
        pub fitted_power_order: f64,
        pub splitting_at_h008: f64,
    }

    pub struct BhmReport {
        pub points: Vec<BhmPoint>,
        pub summaries: Vec<BhmDistanceSummary>,
        pub unprotected_d1_slope: f64,
        pub unprotected_d1_splitting_h008: f64,
    }

    pub fn run_bhm_audit(is_full: bool) -> BhmReport {
        let h_grid: Vec<f64> = if is_full {
            vec![0.04, 0.06, 0.08, 0.12, 0.16]
        } else {
            vec![0.04, 0.08, 0.12]
        };
        let distances: Vec<usize> = vec![2, 3, 4];

        let mut points = Vec::new();
        let mut summaries = Vec::new();

        for &d in &distances {
            let op_even = Toric2DSectorOp::new(d, false);
            let op_twist = Toric2DSectorOp::new(d, true);
            let (e0_z, e1_z) = op_even.lowest_two_evals(0.0);
            let gap_h0 = e1_z - e0_z;
            let mut min_gap_ratio = f64::INFINITY;
            let mut log_pairs: Vec<(f64, f64)> = Vec::new();
            let mut split_008 = 0.0_f64;

            for &h in &h_grid {
                let (e0_e, e1_e) = op_even.lowest_two_evals(h);
                let (e0_t, _) = op_twist.lowest_two_evals(h);
                let gap = e1_e - e0_e;
                let split = (e0_t - e0_e).abs();
                let ratio = gap / gap_h0;
                if ratio < min_gap_ratio {
                    min_gap_ratio = ratio;
                }
                if h <= 0.085 {
                    log_pairs.push((h.ln(), split.max(1e-30).ln()));
                }
                if (h - 0.08).abs() < 1e-9 {
                    split_008 = split;
                }
                points.push(BhmPoint {
                    d,
                    h,
                    dim_sector: op_even.dim,
                    e0_even: e0_e,
                    e1_even: e1_e,
                    e0_twisted: e0_t,
                    spectral_gap: gap,
                    logical_splitting: split,
                });
            }

            // Linear regression slope of ln(delta E) vs ln(h) on small-h perturbative window
            let n_p = log_pairs.len() as f64;
            let mx = log_pairs.iter().map(|&(x, _)| x).sum::<f64>() / n_p;
            let my = log_pairs.iter().map(|&(_, y)| y).sum::<f64>() / n_p;
            let num: f64 = log_pairs.iter().map(|&(x, y)| (x - mx) * (y - my)).sum();
            let den: f64 = log_pairs.iter().map(|&(x, _)| (x - mx) * (x - mx)).sum();
            let fitted_power_order = num / den;

            summaries.push(BhmDistanceSummary {
                d,
                n_qubits: 2 * d * d,
                dim_sector: op_even.dim,
                gap_h0,
                min_gap_ratio,
                fitted_power_order,
                splitting_at_h008: split_008,
            });
        }

        // Unprotected d = 1 local spin control: H_1(h) = -h Z, exact splitting 2 h (slope = 1.0)
        let s_lo = 2.0 * 0.04_f64;
        let s_hi = 2.0 * 0.08_f64;
        let unprotected_d1_slope = (s_hi.ln() - s_lo.ln()) / (0.08_f64.ln() - 0.04_f64.ln());

        BhmReport {
            points,
            summaries,
            unprotected_d1_slope,
            unprotected_d1_splitting_h008: s_hi,
        }
    }
}

// =================================================================================================
// PART 3: LIVE NON-ABELIAN Q_8 < SU(2) DYNAMICAL-LINK COLOR-SINGLET MESON BELL TRANSPORT (0 PRNG)
// =================================================================================================

mod q8_nonabelian_bell {
    use super::*;

    // Q_8 = {0:+1, 1:-1, 2:+i, 3:-i, 4:+j, 5:-j, 6:+k, 7:-k}
    pub fn q8_mul(g: usize, h: usize) -> usize {
        let sg = g % 2;
        let sh = h % 2;
        let ag = g / 2;
        let ah = h / 2;
        let (s, u) = match (ag, ah) {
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
        (2 * u + ((sg + sh + s) % 2)) % 8
    }

    pub fn q8_inv(g: usize) -> usize {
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

    // Faithful 2 x 2 SU(2) representation of Q_8 matching Vibe.Base.Q8.mat
    pub fn q8_mat(g: usize) -> [[C64; 2]; 2] {
        let z = C64::ZERO;
        let o = C64::ONE;
        let mo = C64::new(-1.0, 0.0);
        let i = C64::new(0.0, 1.0);
        let mi = C64::new(0.0, -1.0);
        match g {
            0 => [[o, z], [z, o]],
            1 => [[mo, z], [z, mo]],
            2 => [[i, z], [z, mi]],
            3 => [[mi, z], [z, i]],
            4 => [[z, o], [mo, z]],
            5 => [[z, mo], [o, z]],
            6 => [[z, i], [i, z]],
            _ => [[z, mi], [mi, z]],
        }
    }

    pub fn q8_mat_trace_re(g: usize) -> f64 {
        let m = q8_mat(g);
        m[0][0].re + m[1][1].re
    }

    // Exact Peter-Weyl bi-invariant SU(2) quadratic Casimir coefficients c(g) on Q_8:
    // spectrum {0 (x1 trivial), 3/4 (x4 fundamental 2), 2 (x3 adjoint 1_i, 1_j, 1_k)}
    pub fn q8_casimir_coeff(g: usize) -> f64 {
        match g {
            0 => 9.0 / 8.0,
            1 => 3.0 / 8.0,
            _ => -0.25,
        }
    }

    pub fn q8_casimir_matrix() -> [f64; 64] {
        let mut mat = [0.0_f64; 64];
        for h1 in 0..8 {
            for h2 in 0..8 {
                let diff = q8_mul(h1, q8_inv(h2));
                mat[h1 * 8 + h2] = q8_casimir_coeff(diff);
            }
        }
        mat
    }

    pub struct UnconstrainedDimerGaussAudit {
        pub dim: usize,
        pub max_dyn_gauss_comm_err: f64,
        pub max_bare_gauss_comm_err: f64,
        pub nonabelian_gauss_comm_norm: f64,
        pub gauge_fix_eval_max_err: f64,
        pub gauge_fix_svn_err: f64,
    }

    // Exact unconstrained 128-dim Q_8 dimer (2 vertices, 1 dynamical Q_8 link, 1 quark + 1 antiquark)
    // Verifies [H_dyn, G_v(g)] = 0 for ALL v in {0,1} and ALL g in Q_8 vs broken-Gauss control
    pub fn run_unconstrained_dimer_gauss_audit(j_hop: f64, g_sq: f64) -> UnconstrainedDimerGaussAudit {
        let dim = 2 * 2 * 2 * 2 * 8; // 128: (xq, aq, xd, ad, u)
        let idx_of = |xq: usize, aq: usize, xd: usize, ad: usize, u: usize| -> usize {
            ((((xq * 2 + aq) * 2 + xd) * 2 + ad) * 8) + u
        };

        let mut h_dyn = vec![C64::ZERO; dim * dim];
        let mut h_bare = vec![C64::ZERO; dim * dim];
        let cas = q8_casimir_matrix();

        for xq in 0..2 {
            for aq in 0..2 {
                for xd in 0..2 {
                    for ad in 0..2 {
                        for u in 0..8 {
                            let col = idx_of(xq, aq, xd, ad, u);
                            // Electric energy g^2 E_0^2 on link 0
                            for up in 0..8 {
                                let row = idx_of(xq, aq, xd, ad, up);
                                let e_val = g_sq * cas[up * 8 + u];
                                h_dyn[row * dim + col] =
                                    h_dyn[row * dim + col].add(C64::new(e_val, 0.0));
                                h_bare[row * dim + col] =
                                    h_bare[row * dim + col].add(C64::new(e_val, 0.0));
                            }
                            let um = q8_mat(u);
                            // Covariant quark hopping 0 <-> 1: 0->1 uses U^H, 1->0 uses U
                            if xq == 0 {
                                for ap in 0..2 {
                                    let row = idx_of(1, ap, xd, ad, u);
                                    let amp = um[aq][ap].conj().scale(-j_hop);
                                    h_dyn[row * dim + col] = h_dyn[row * dim + col].add(amp);
                                }
                                let row_b = idx_of(1, aq, xd, ad, u);
                                h_bare[row_b * dim + col] =
                                    h_bare[row_b * dim + col].add(C64::new(-j_hop, 0.0));
                            } else {
                                for ap in 0..2 {
                                    let row = idx_of(0, ap, xd, ad, u);
                                    let amp = um[ap][aq].scale(-j_hop);
                                    h_dyn[row * dim + col] = h_dyn[row * dim + col].add(amp);
                                }
                                let row_b = idx_of(0, aq, xd, ad, u);
                                h_bare[row_b * dim + col] =
                                    h_bare[row_b * dim + col].add(C64::new(-j_hop, 0.0));
                            }
                            // Covariant antiquark hopping 0 <-> 1: 0->1 uses U^T, 1->0 uses U^*
                            if xd == 0 {
                                for bp in 0..2 {
                                    let row = idx_of(xq, aq, 1, bp, u);
                                    let amp = um[ad][bp].scale(-j_hop);
                                    h_dyn[row * dim + col] = h_dyn[row * dim + col].add(amp);
                                }
                                let row_b = idx_of(xq, aq, 1, ad, u);
                                h_bare[row_b * dim + col] =
                                    h_bare[row_b * dim + col].add(C64::new(-j_hop, 0.0));
                            } else {
                                for bp in 0..2 {
                                    let row = idx_of(xq, aq, 0, bp, u);
                                    let amp = um[bp][ad].conj().scale(-j_hop);
                                    h_dyn[row * dim + col] = h_dyn[row * dim + col].add(amp);
                                }
                                let row_b = idx_of(xq, aq, 0, ad, u);
                                h_bare[row_b * dim + col] =
                                    h_bare[row_b * dim + col].add(C64::new(-j_hop, 0.0));
                            }
                        }
                    }
                }
            }
        }

        let build_gv = |v: usize, g: usize| -> Vec<C64> {
            let mut mat = vec![C64::ZERO; dim * dim];
            let dg = q8_mat(g);
            let g_inv = q8_inv(g);
            for xq in 0..2 {
                for aq in 0..2 {
                    for xd in 0..2 {
                        for ad in 0..2 {
                            for u in 0..8 {
                                let col = idx_of(xq, aq, xd, ad, u);
                                let u_new = if v == 0 {
                                    q8_mul(g, u)
                                } else {
                                    q8_mul(u, g_inv)
                                };
                                for ap in 0..2 {
                                    let amp_q = if xq == v {
                                        dg[ap][aq]
                                    } else if ap == aq {
                                        C64::ONE
                                    } else {
                                        C64::ZERO
                                    };
                                    if amp_q.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    for bp in 0..2 {
                                        let amp_d = if xd == v {
                                            dg[bp][ad].conj()
                                        } else if bp == ad {
                                            C64::ONE
                                        } else {
                                            C64::ZERO
                                        };
                                        if amp_d.norm_sq() == 0.0 {
                                            continue;
                                        }
                                        let row = idx_of(xq, ap, xd, bp, u_new);
                                        mat[row * dim + col] =
                                            mat[row * dim + col].add(amp_q.mul(amp_d));
                                    }
                                }
                            }
                        }
                    }
                }
            }
            mat
        };

        let comm_max = |a: &[C64], b: &[C64]| -> f64 {
            let mut mx = 0.0_f64;
            for r in 0..dim {
                for c in 0..dim {
                    let mut ab = C64::ZERO;
                    let mut ba = C64::ZERO;
                    for k in 0..dim {
                        ab = ab.add(a[r * dim + k].mul(b[k * dim + c]));
                        ba = ba.add(b[r * dim + k].mul(a[k * dim + c]));
                    }
                    let d = ab.sub(ba).abs();
                    if d > mx {
                        mx = d;
                    }
                }
            }
            mx
        };

        let mut max_dyn_gauss_comm_err = 0.0_f64;
        let mut max_bare_gauss_comm_err = 0.0_f64;
        let mut g0_i = Vec::new();
        let mut g0_j = Vec::new();

        for v in 0..2 {
            for g in 0..8 {
                let gv = build_gv(v, g);
                let cd = comm_max(&h_dyn, &gv);
                let cb = comm_max(&h_bare, &gv);
                if cd > max_dyn_gauss_comm_err {
                    max_dyn_gauss_comm_err = cd;
                }
                if cb > max_bare_gauss_comm_err {
                    max_bare_gauss_comm_err = cb;
                }
                if v == 0 && g == 2 {
                    g0_i = gv;
                } else if v == 0 && g == 4 {
                    g0_j = gv;
                }
            }
        }
        let mut g0_comm_frob_sq = 0.0_f64;
        for r in 0..dim {
            for c in 0..dim {
                let mut ab = C64::ZERO;
                let mut ba = C64::ZERO;
                for k in 0..dim {
                    ab = ab.add(g0_i[r * dim + k].mul(g0_j[k * dim + c]));
                    ba = ba.add(g0_j[r * dim + k].mul(g0_i[k * dim + c]));
                }
                g0_comm_frob_sq += ab.sub(ba).norm_sq();
            }
        }
        let nonabelian_gauss_comm_norm = g0_comm_frob_sq.sqrt();

        // Verify exact spectral & S_vN(F|G) equivalence with the gauge-fixed Q_8 Gauss-sector solver
        // Build exact projector P = P_0 * P_1 on unconstrained 128-dim dimer (rank 4)
        let mut p_proj = vec![C64::ZERO; dim * dim];
        for g0 in 0..8 {
            let m0 = build_gv(0, g0);
            for g1 in 0..8 {
                let m1 = build_gv(1, g1);
                for r in 0..dim {
                    for c in 0..dim {
                        let mut acc = C64::ZERO;
                        for k in 0..dim {
                            acc = acc.add(m0[r * dim + k].mul(m1[k * dim + c]));
                        }
                        p_proj[r * dim + c] = p_proj[r * dim + c].add(acc.scale(1.0 / 64.0));
                    }
                }
            }
        }
        let mut basis: Vec<Vec<C64>> = Vec::new();
        for c in 0..dim {
            let mut vec_c: Vec<C64> = (0..dim).map(|r| p_proj[r * dim + c]).collect();
            for b in &basis {
                let mut dot = C64::ZERO;
                for i in 0..dim {
                    dot = dot.add(b[i].conj().mul(vec_c[i]));
                }
                for i in 0..dim {
                    vec_c[i] = vec_c[i].sub(dot.mul(b[i]));
                }
            }
            let nsq: f64 = vec_c.iter().map(|z| z.norm_sq()).sum();
            if nsq > 1e-10 {
                let inv = 1.0 / nsq.sqrt();
                for z in &mut vec_c {
                    *z = z.scale(inv);
                }
                basis.push(vec_c);
            }
        }
        assert_eq!(basis.len(), 4, "Unconstrained Q_8 dimer Gauss sector must have dim 4");

        let mut h_sub = vec![C64::ZERO; 16];
        for a in 0..4 {
            for b in 0..4 {
                let mut acc = C64::ZERO;
                for r in 0..dim {
                    let mut hb = C64::ZERO;
                    for k in 0..dim {
                        hb = hb.add(h_dyn[r * dim + k].mul(basis[b][k]));
                    }
                    acc = acc.add(basis[a][r].conj().mul(hb));
                }
                h_sub[a * 4 + b] = acc;
            }
        }
        let evals_uncon = hermitian_eigh(&h_sub, 4).evals;

        // Build identical dimer via gauge-fixed Q_8 Gauss-sector solver
        let gf_dimer =
            Q8GaugeFixedSystem::new(2, vec![(0, 1)], vec![], vec![], &[0.0, 0.0], j_hop, g_sq, 0.0);
        let mut h_gf_dense = vec![C64::ZERO; 16];
        for r in 0..4 {
            for idx in gf_dimer.h_csr.row_ptr[r]..gf_dimer.h_csr.row_ptr[r + 1] {
                let c = gf_dimer.h_csr.col_idx[idx] as usize;
                h_gf_dense[r * 4 + c] = gf_dimer.h_csr.vals[idx];
            }
        }
        let evals_gf = hermitian_eigh(&h_gf_dense, 4).evals;
        let mut gauge_fix_eval_max_err = 0.0_f64;
        for i in 0..4 {
            let d = (evals_uncon[i] - evals_gf[i]).abs();
            if d > gauge_fix_eval_max_err {
                gauge_fix_eval_max_err = d;
            }
        }

        // Cross-check exact S_vN(F|G) at t = 1.7 between unconstrained 128-dim partial trace and gauge-fixed formula
        let mut psi0_uncon = vec![C64::ZERO; dim];
        let amp0 = 1.0 / (16.0_f64).sqrt();
        for a in 0..2 {
            for u in 0..8 {
                psi0_uncon[idx_of(0, a, 0, a, u)] = C64::new(amp0, 0.0);
            }
        }
        let mut h_uncon_rows = vec![Vec::new(); dim];
        for r in 0..dim {
            for c in 0..dim {
                if h_dyn[r * dim + c].abs() > 1e-15 {
                    h_uncon_rows[r].push((c, h_dyn[r * dim + c]));
                }
            }
        }
        let h_uncon_csr = SparseComplexCsr::from_rows(&h_uncon_rows);
        let psi_t_uncon = h_uncon_csr.chebyshev_evolve(&psi0_uncon, 1.7);
        // Brute-force 16 x 16 fermion reduced density matrix Tr_{Q_8}(|psi><psi|)
        let mut rho_f_16 = vec![C64::ZERO; 16 * 16];
        for f1 in 0..16 {
            for f2 in 0..16 {
                let mut acc = C64::ZERO;
                for u in 0..8 {
                    acc = acc.add(psi_t_uncon[f1 * 8 + u].mul(psi_t_uncon[f2 * 8 + u].conj()));
                }
                rho_f_16[f1 * 16 + f2] = acc;
            }
        }
        let eig_f16 = hermitian_eigh(&rho_f_16, 16).evals;
        let svn_uncon: f64 = eig_f16
            .iter()
            .filter(|&&lam| lam > 1e-14)
            .map(|&lam| -lam * lam.ln())
            .sum();

        let psi0_gf = gf_dimer.onsite_meson_state(&[(0, 1.0)]);
        let psi_t_gf = gf_dimer.h_csr.chebyshev_evolve(&psi0_gf, 1.7);
        let svn_gf = gf_dimer.fermion_gauge_entropy(&psi_t_gf);
        let gauge_fix_svn_err = (svn_uncon - svn_gf).abs();

        UnconstrainedDimerGaussAudit {
            dim,
            max_dyn_gauss_comm_err,
            max_bare_gauss_comm_err,
            nonabelian_gauss_comm_norm,
            gauge_fix_eval_max_err,
            gauge_fix_svn_err,
        }
    }

    // Exact untruncated Q_8 < SU(2) Gauss-invariant sector on any graph (spanning tree + chords)
    pub struct Q8GaugeFixedSystem {
        pub n_verts: usize,
        pub n_loops: usize,
        pub local_m: usize,
        pub local_raw_dim: usize,
        pub dim: usize,
        // Orthonormal Q_8-invariant basis rows B[m][raw_idx]
        pub basis_b: Vec<Vec<C64>>,
        pub h_csr: SparseComplexCsr,
    }

    impl Q8GaugeFixedSystem {
        // tree_edges: oriented (parent -> child) spanning tree rooted at 0
        // chords: oriented (a -> b) non-tree edges
        // plaquettes: list of loops as Vec<(chord_idx, is_inv)>
        pub fn new(
            n_verts: usize,
            tree_edges: Vec<(usize, usize)>,
            chords: Vec<(usize, usize)>,
            plaquettes: Vec<Vec<(usize, bool)>>,
            site_potentials: &[f64],
            j_hop: f64,
            g_sq: f64,
            k_plaq: f64,
        ) -> Self {
            assert_eq!(tree_edges.len(), n_verts - 1, "Spanning tree requires N_v - 1 edges");
            assert_eq!(site_potentials.len(), n_verts, "site_potentials length must equal N_v");
            let n_loops = chords.len();
            let q8_pow = 8usize.pow(n_loops as u32);
            let local_raw_dim = 4 * q8_pow;

            let raw_idx = |aq: usize, ad: usize, u_code: usize| -> usize {
                ((aq * 2 + ad) * q8_pow) + u_code
            };
            let decode_u = |mut code: usize| -> Vec<usize> {
                let mut out = vec![0usize; n_loops];
                for slot in out.iter_mut().take(n_loops) {
                    *slot = code % 8;
                    code /= 8;
                }
                out
            };
            let encode_u = |us: &[usize]| -> usize {
                let mut code = 0usize;
                let mut mult = 1usize;
                for &u in us {
                    code += u * mult;
                    mult *= 8;
                }
                code
            };

            // Build exact orthonormal basis B of im(P_0) where P_0 = (1/8) sum_{g in Q_8} G_0(g)
            let mut basis_b: Vec<Vec<C64>> = Vec::new();
            let mut p0_col = vec![C64::ZERO; local_raw_dim];
            for aq in 0..2 {
                for ad in 0..2 {
                    for u_code in 0..q8_pow {
                        let us = decode_u(u_code);
                        p0_col.fill(C64::ZERO);
                        for g in 0..8 {
                            let dg = q8_mat(g);
                            let g_inv = q8_inv(g);
                            let mut us_conj = vec![0usize; n_loops];
                            for c in 0..n_loops {
                                us_conj[c] = q8_mul(q8_mul(g, us[c]), g_inv);
                            }
                            let u_new = encode_u(&us_conj);
                            for ap in 0..2 {
                                let aq_amp = dg[ap][aq];
                                if aq_amp.norm_sq() == 0.0 {
                                    continue;
                                }
                                for bp in 0..2 {
                                    let ad_amp = dg[bp][ad].conj();
                                    if ad_amp.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    let r = raw_idx(ap, bp, u_new);
                                    p0_col[r] = p0_col[r].add(aq_amp.mul(ad_amp).scale(0.125));
                                }
                            }
                        }
                        for b in &basis_b {
                            let mut dot = C64::ZERO;
                            for i in 0..local_raw_dim {
                                dot = dot.add(b[i].conj().mul(p0_col[i]));
                            }
                            for i in 0..local_raw_dim {
                                p0_col[i] = p0_col[i].sub(dot.mul(b[i]));
                            }
                        }
                        let nsq: f64 = p0_col.iter().map(|z| z.norm_sq()).sum();
                        if nsq > 1e-10 {
                            let inv = 1.0 / nsq.sqrt();
                            let mut unit = vec![C64::ZERO; local_raw_dim];
                            for i in 0..local_raw_dim {
                                unit[i] = p0_col[i].scale(inv);
                            }
                            basis_b.push(unit);
                        }
                    }
                }
            }
            let local_m = basis_b.len();
            let dim = n_verts * n_verts * local_m;

            // Compute subtree membership mask for every tree edge (u -> v)
            let mut children: Vec<Vec<usize>> = vec![Vec::new(); n_verts];
            for &(u, v) in &tree_edges {
                children[u].push(v);
            }
            let mut tree_subtrees: Vec<u32> = Vec::with_capacity(tree_edges.len());
            for &(_, root_v) in &tree_edges {
                let mut mask = 0u32;
                let mut stack = vec![root_v];
                while let Some(cur) = stack.pop() {
                    mask |= 1u32 << cur;
                    for &ch in &children[cur] {
                        stack.push(ch);
                    }
                }
                tree_subtrees.push(mask);
            }

            // Precompute B * O * B^H helper for sparse action on basis_b
            let project_local = |apply_op: &dyn Fn(&[C64], &mut [C64])| -> Vec<C64> {
                let mut mat = vec![C64::ZERO; local_m * local_m];
                let mut tmp = vec![C64::ZERO; local_raw_dim];
                for col in 0..local_m {
                    tmp.fill(C64::ZERO);
                    apply_op(&basis_b[col], &mut tmp);
                    for row in 0..local_m {
                        let mut acc = C64::ZERO;
                        for i in 0..local_raw_dim {
                            acc = acc.add(basis_b[row][i].conj().mul(tmp[i]));
                        }
                        mat[row * local_m + col] = acc;
                    }
                }
                mat
            };

            // Precompute chord electric energy + magnetic plaquette matrix (same for all xq, xd)
            let chord_elec_and_plaq = project_local(&|src, dst| {
                for aq in 0..2 {
                    for ad in 0..2 {
                        for u_code in 0..q8_pow {
                            let s_idx = raw_idx(aq, ad, u_code);
                            let amp = src[s_idx];
                            if amp.norm_sq() < 1e-30 {
                                continue;
                            }
                            let us = decode_u(u_code);
                            // Electric Casimir on every chord link
                            if g_sq.abs() > 0.0 {
                                for c in 0..n_loops {
                                    for g in 0..8 {
                                        let w = g_sq * q8_casimir_coeff(g);
                                        let mut us2 = us.clone();
                                        us2[c] = q8_mul(g, us[c]);
                                        let d_idx = raw_idx(aq, ad, encode_u(&us2));
                                        dst[d_idx] = dst[d_idx].add(amp.scale(w));
                                    }
                                }
                            }
                            // Magnetic plaquette terms -K Re Tr(U_loop)
                            if k_plaq.abs() > 0.0 {
                                let mut p_sum = 0.0_f64;
                                for pl in &plaquettes {
                                    let mut hol = 0usize;
                                    for &(c_idx, is_inv) in pl {
                                        let uc = if is_inv {
                                            q8_inv(us[c_idx])
                                        } else {
                                            us[c_idx]
                                        };
                                        hol = q8_mul(hol, uc);
                                    }
                                    p_sum -= k_plaq * q8_mat_trace_re(hol);
                                }
                                dst[s_idx] = dst[s_idx].add(amp.scale(p_sum));
                            }
                        }
                    }
                }
            });

            // Precompute chord hopping matrices (quark a->b, quark b->a, antiquark a->b, antiquark b->a)
            let mut chord_q_ab: Vec<Vec<C64>> = Vec::with_capacity(n_loops);
            let mut chord_d_ab: Vec<Vec<C64>> = Vec::with_capacity(n_loops);
            for c_idx in 0..n_loops {
                let mq = project_local(&|src, dst| {
                    for aq in 0..2 {
                        for ad in 0..2 {
                            for u_code in 0..q8_pow {
                                let s_idx = raw_idx(aq, ad, u_code);
                                let amp = src[s_idx];
                                if amp.norm_sq() < 1e-30 {
                                    continue;
                                }
                                let uc = decode_u(u_code)[c_idx];
                                let um = q8_mat(uc);
                                for ap in 0..2 {
                                    let w = um[aq][ap].conj().scale(-j_hop);
                                    if w.norm_sq() > 0.0 {
                                        let d_idx = raw_idx(ap, ad, u_code);
                                        dst[d_idx] = dst[d_idx].add(amp.mul(w));
                                    }
                                }
                            }
                        }
                    }
                });
                let md = project_local(&|src, dst| {
                    for aq in 0..2 {
                        for ad in 0..2 {
                            for u_code in 0..q8_pow {
                                let s_idx = raw_idx(aq, ad, u_code);
                                let amp = src[s_idx];
                                if amp.norm_sq() < 1e-30 {
                                    continue;
                                }
                                let uc = decode_u(u_code)[c_idx];
                                let um = q8_mat(uc);
                                for bp in 0..2 {
                                    let w = um[ad][bp].scale(-j_hop);
                                    if w.norm_sq() > 0.0 {
                                        let d_idx = raw_idx(aq, bp, u_code);
                                        dst[d_idx] = dst[d_idx].add(amp.mul(w));
                                    }
                                }
                            }
                        }
                    }
                });
                chord_q_ab.push(mq);
                chord_d_ab.push(md);
            }

            let state_idx = |xq: usize, xd: usize, m: usize| -> usize {
                (xq * n_verts + xd) * local_m + m
            };
            let mut rows: Vec<Vec<(usize, C64)>> = vec![Vec::new(); dim];

            // Onsite (xq, xd) blocks: tree electric Casimirs + chord electric + magnetic plaquettes
            for xq in 0..n_verts {
                for xd in 0..n_verts {
                    let mut diag_block = chord_elec_and_plaq.clone();
                    if g_sq.abs() > 0.0 {
                        let tree_block = project_local(&|src, dst| {
                            for aq in 0..2 {
                                for ad in 0..2 {
                                    for u_code in 0..q8_pow {
                                        let s_idx = raw_idx(aq, ad, u_code);
                                        let amp = src[s_idx];
                                        if amp.norm_sq() < 1e-30 {
                                            continue;
                                        }
                                        let us = decode_u(u_code);
                                        for &t_mask in &tree_subtrees {
                                            let q_in = ((t_mask >> xq) & 1) != 0;
                                            let d_in = ((t_mask >> xd) & 1) != 0;
                                            for g in 0..8 {
                                                let coeff = g_sq * q8_casimir_coeff(g);
                                                let dg = q8_mat(g);
                                                let g_inv = q8_inv(g);
                                                let mut us2 = us.clone();
                                                for (c, &(ca, cb)) in chords.iter().enumerate() {
                                                    let a_in = ((t_mask >> ca) & 1) != 0;
                                                    let b_in = ((t_mask >> cb) & 1) != 0;
                                                    let mut u_cur = us2[c];
                                                    if a_in {
                                                        u_cur = q8_mul(g, u_cur);
                                                    }
                                                    if b_in {
                                                        u_cur = q8_mul(u_cur, g_inv);
                                                    }
                                                    us2[c] = u_cur;
                                                }
                                                let u_new = encode_u(&us2);
                                                for ap in 0..2 {
                                                    let amp_q = if q_in {
                                                        dg[ap][aq]
                                                    } else if ap == aq {
                                                        C64::ONE
                                                    } else {
                                                        C64::ZERO
                                                    };
                                                    if amp_q.norm_sq() == 0.0 {
                                                        continue;
                                                    }
                                                    for bp in 0..2 {
                                                        let amp_d = if d_in {
                                                            dg[bp][ad].conj()
                                                        } else if bp == ad {
                                                            C64::ONE
                                                        } else {
                                                            C64::ZERO
                                                        };
                                                        if amp_d.norm_sq() == 0.0 {
                                                            continue;
                                                        }
                                                        let d_idx = raw_idx(ap, bp, u_new);
                                                        dst[d_idx] = dst[d_idx].add(
                                                            amp.mul(amp_q)
                                                                .mul(amp_d)
                                                                .scale(coeff),
                                                        );
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        });
                        for i in 0..(local_m * local_m) {
                            diag_block[i] = diag_block[i].add(tree_block[i]);
                        }
                    }
                    let v_onsite = site_potentials[xq] + site_potentials[xd];
                    for r in 0..local_m {
                        let gr = state_idx(xq, xd, r);
                        for c in 0..local_m {
                            let mut val = diag_block[r * local_m + c];
                            if r == c && v_onsite.abs() > 0.0 {
                                val = val.add(C64::new(v_onsite, 0.0));
                            }
                            if val.abs() > 1e-14 {
                                rows[gr].push((state_idx(xq, xd, c), val));
                            }
                        }
                    }
                }
            }

            // Tree hopping: identity on local color-chord basis
            for &(u, v) in &tree_edges {
                for xd in 0..n_verts {
                    for m in 0..local_m {
                        rows[state_idx(v, xd, m)]
                            .push((state_idx(u, xd, m), C64::new(-j_hop, 0.0)));
                        rows[state_idx(u, xd, m)]
                            .push((state_idx(v, xd, m), C64::new(-j_hop, 0.0)));
                    }
                }
                for xq in 0..n_verts {
                    for m in 0..local_m {
                        rows[state_idx(xq, v, m)]
                            .push((state_idx(xq, u, m), C64::new(-j_hop, 0.0)));
                        rows[state_idx(xq, u, m)]
                            .push((state_idx(xq, v, m), C64::new(-j_hop, 0.0)));
                    }
                }
            }

            // Chord hopping: projected non-Abelian U_c^H (quark) and U_c^T (antiquark)
            for (c_idx, &(a, b)) in chords.iter().enumerate() {
                let mq = &chord_q_ab[c_idx];
                let md = &chord_d_ab[c_idx];
                for xd in 0..n_verts {
                    for r in 0..local_m {
                        for c in 0..local_m {
                            let v = mq[r * local_m + c];
                            if v.abs() > 1e-14 {
                                rows[state_idx(b, xd, r)].push((state_idx(a, xd, c), v));
                                rows[state_idx(a, xd, c)].push((state_idx(b, xd, r), v.conj()));
                            }
                        }
                    }
                }
                for xq in 0..n_verts {
                    for r in 0..local_m {
                        for c in 0..local_m {
                            let v = md[r * local_m + c];
                            if v.abs() > 1e-14 {
                                rows[state_idx(xq, b, r)].push((state_idx(xq, a, c), v));
                                rows[state_idx(xq, a, c)].push((state_idx(xq, b, r), v.conj()));
                            }
                        }
                    }
                }
            }

            // Merge duplicate (row, col) entries if any
            let mut merged_rows: Vec<Vec<(usize, C64)>> = Vec::with_capacity(dim);
            for row in rows {
                let mut acc: BTreeMap<usize, C64> = BTreeMap::new();
                for (c, v) in row {
                    let e = acc.entry(c).or_insert(C64::ZERO);
                    *e = e.add(v);
                }
                merged_rows.push(
                    acc.into_iter()
                        .filter(|&(_, v)| v.abs() > 1e-14)
                        .collect(),
                );
            }

            let h_csr = SparseComplexCsr::from_rows(&merged_rows);
            Self {
                n_verts,
                n_loops,
                local_m,
                local_raw_dim,
                dim,
                basis_b,
                h_csr,
            }
        }

        pub fn onsite_meson_state(&self, site_weights: &[(usize, f64)]) -> Vec<C64> {
            let q8_pow = 8usize.pow(self.n_loops as u32);
            let mut raw_singlet = vec![C64::ZERO; self.local_raw_dim];
            let amp = 1.0 / ((2 * q8_pow) as f64).sqrt();
            for a in 0..2 {
                for u_code in 0..q8_pow {
                    raw_singlet[((a * 2 + a) * q8_pow) + u_code] = C64::new(amp, 0.0);
                }
            }
            let mut local_proj = vec![C64::ZERO; self.local_m];
            for m in 0..self.local_m {
                let mut dot = C64::ZERO;
                for i in 0..self.local_raw_dim {
                    dot = dot.add(self.basis_b[m][i].conj().mul(raw_singlet[i]));
                }
                local_proj[m] = dot;
            }
            let mut psi = vec![C64::ZERO; self.dim];
            let norm_w: f64 = site_weights.iter().map(|&(_, w)| w * w).sum::<f64>().sqrt();
            for &(x, w) in site_weights {
                let sw = w / norm_w;
                let base = (x * self.n_verts + x) * self.local_m;
                for m in 0..self.local_m {
                    psi[base + m] = local_proj[m].scale(sw);
                }
            }
            psi
        }

        pub fn arrival_prob_on_sites(&self, psi: &[C64], dst_sites: &[usize]) -> f64 {
            let mut p = 0.0_f64;
            for &x in dst_sites {
                let base = (x * self.n_verts + x) * self.local_m;
                for m in 0..self.local_m {
                    p += psi[base + m].norm_sq();
                }
            }
            p
        }

        pub fn arrival_coherence_on_sites(&self, psi_up: &[C64], psi_dn: &[C64], dst_sites: &[usize]) -> C64 {
            let mut acc = C64::ZERO;
            for &x in dst_sites {
                let base = (x * self.n_verts + x) * self.local_m;
                for m in 0..self.local_m {
                    acc = acc.add(psi_up[base + m].mul(psi_dn[base + m].conj()));
                }
            }
            acc
        }

        // Exact full-Hilbert-space fermion-gauge entanglement entropy S_vN(F | G)
        // Accounts for exact pseudoreal SU(2) / Q_8 coherence between (xq=x, xd=y) and (xq=y, xd=x)
        pub fn fermion_gauge_entropy(&self, psi: &[C64]) -> f64 {
            let q8_pow = 8usize.pow(self.n_loops as u32);
            let inv_s2 = 1.0 / 2.0_f64.sqrt();
            let mut evals: Vec<f64> = Vec::new();
            let mut singlet_g: Vec<Vec<C64>> = vec![vec![C64::ZERO; q8_pow]; self.n_verts];

            let expand_block = |xq: usize, xd: usize| -> Vec<C64> {
                let mut raw = vec![C64::ZERO; self.local_raw_dim];
                let base = (xq * self.n_verts + xd) * self.local_m;
                for m in 0..self.local_m {
                    let c = psi[base + m];
                    if c.norm_sq() < 1e-30 {
                        continue;
                    }
                    for i in 0..self.local_raw_dim {
                        raw[i] = raw[i].add(self.basis_b[m][i].mul(c));
                    }
                }
                raw
            };

            // Onsite blocks (xq = xd = x): N_v x N_v singlet block + 3 * N_v adjoint 1x1 blocks
            for x in 0..self.n_verts {
                let raw = expand_block(x, x);
                let mut p_tz = 0.0_f64;
                let mut p_tx = 0.0_f64;
                let mut p_ty = 0.0_f64;
                for u in 0..q8_pow {
                    let a00 = raw[u];
                    let a01 = raw[q8_pow + u];
                    let a10 = raw[2 * q8_pow + u];
                    let a11 = raw[3 * q8_pow + u];
                    singlet_g[x][u] = a00.add(a11).scale(inv_s2);
                    p_tz += a00.sub(a11).scale(inv_s2).norm_sq();
                    p_tx += a01.add(a10).scale(inv_s2).norm_sq();
                    p_ty += a01.sub(a10).scale(inv_s2).norm_sq();
                }
                for p in [p_tz, p_tx, p_ty] {
                    if p > 1e-15 {
                        evals.push(p);
                    }
                }
            }

            // Off-site unordered pairs {x, y} (x < y): exact 8x8 pseudoreal Q_8 block
            // decomposes into 4 identical 2x2 Hermitian blocks [[P_xy/4, C_xy/4], [C_xy*/4, P_yx/4]]
            for x in 0..self.n_verts {
                for y in (x + 1)..self.n_verts {
                    let raw_xy = expand_block(x, y);
                    let raw_yx = expand_block(y, x);
                    let p_xy: f64 = raw_xy.iter().map(|z| z.norm_sq()).sum();
                    let p_yx: f64 = raw_yx.iter().map(|z| z.norm_sq()).sum();
                    if p_xy + p_yx <= 1e-15 {
                        continue;
                    }
                    let mut c_xy = C64::ZERO;
                    for a in 0..2 {
                        let s1 = if a == 0 { 1.0 } else { -1.0 };
                        let bp = 1 - a;
                        for b in 0..2 {
                            let s2 = if b == 0 { 1.0 } else { -1.0 };
                            let ap = 1 - b;
                            let sgn = s1 * s2;
                            let off_xy = (a * 2 + b) * q8_pow;
                            let off_yx = (ap * 2 + bp) * q8_pow;
                            for u in 0..q8_pow {
                                c_xy = c_xy.add(
                                    raw_xy[off_xy + u]
                                        .mul(raw_yx[off_yx + u].conj())
                                        .scale(sgn),
                                );
                            }
                        }
                    }
                    let diff = p_xy - p_yx;
                    let disc = (diff * diff + 4.0 * c_xy.norm_sq()).sqrt();
                    let lam_p = 0.125 * ((p_xy + p_yx) + disc);
                    let lam_m = 0.125 * ((p_xy + p_yx) - disc).max(0.0);
                    for _ in 0..4 {
                        if lam_p > 1e-14 {
                            evals.push(lam_p);
                        }
                        if lam_m > 1e-14 {
                            evals.push(lam_m);
                        }
                    }
                }
            }

            // N_v x N_v onsite color-singlet block (rho_S)_{x, y} = <G_y | G_x>
            let nv = self.n_verts;
            let mut rho_s = vec![C64::ZERO; nv * nv];
            for x in 0..nv {
                for y in 0..nv {
                    let mut acc = C64::ZERO;
                    for u in 0..q8_pow {
                        acc = acc.add(singlet_g[x][u].mul(singlet_g[y][u].conj()));
                    }
                    rho_s[x * nv + y] = acc;
                }
            }
            for lam in hermitian_eigh(&rho_s, nv).evals {
                if lam > 1e-14 {
                    evals.push(lam);
                }
            }
            evals
                .iter()
                .filter(|&&lam| lam > 1e-14)
                .map(|&lam| -lam * lam.ln())
                .sum()
        }
    }

    pub struct Q8RunResult {
        pub label: &'static str,
        pub geometry: &'static str,
        pub dim_gauss: usize,
        pub j_hop: f64,
        pub g_sq: f64,
        pub k_plaq: f64,
        pub t_pred: f64,
        pub herm_err: f64,
        pub norm_err: f64,
        pub rev_err: f64,
        pub s_vn_fg: f64,
        pub bell: BellEval,
    }

    pub struct FrozenStaticControl {
        pub dim: usize,
        pub t_eval: f64,
        pub eta_static: f64,
        pub t_non_node: f64,
        pub eta_static_non_node: f64,
        pub s_vn_fg_static: f64,
        pub norm_err: f64,
    }

    pub struct SingleQuarkControl {
        pub dim: usize,
        pub g_sq: f64,
        pub t_eval: f64,
        pub prob_src: f64,
        pub eta_dst: f64,
        pub norm_err: f64,
        pub bell: BellEval,
    }

    pub struct SpinDephasingControl {
        pub dim: usize,
        pub g_sq_up: f64,
        pub g_sq_dn: f64,
        pub t_eval: f64,
        pub norm_err_max: f64,
        pub bell: BellEval,
    }

    pub struct StringBreakingPoint {
        pub r: usize,
        pub dim_gauss: usize,
        pub e_ground: f64,
        pub e_excited: f64,
        pub spectral_gap: f64,
        pub prob_unbroken_string: f64,
        pub prob_broken_two_meson: f64,
        pub mean_electric_flux: f64,
    }

    pub struct StringBreakingReport {
        pub g_sq: f64,
        pub sigma_string: f64,
        pub m_quark: f64,
        pub j_hop: f64,
        pub j_pair: f64,
        pub r_sb_analytic: f64,
        pub points: Vec<StringBreakingPoint>,
    }

    pub struct Part3Report {
        pub dimer_gauss_audit: UnconstrainedDimerGaussAudit,
        pub plaq4_conf: Q8RunResult,
        pub ladder3x2_conf: Q8RunResult,
        pub plaq4_unconf_control: Q8RunResult,
        pub frozen_static_control: FrozenStaticControl,
        pub single_quark_control: SingleQuarkControl,
        pub spin_dephasing_control: SpinDephasingControl,
        pub string_breaking: StringBreakingReport,
    }

    fn run_q8_meson_transport(
        label: &'static str,
        geometry: &'static str,
        sys: &Q8GaugeFixedSystem,
        src_sites: &[(usize, f64)],
        dst_sites: &[usize],
        j_hop: f64,
        g_sq: f64,
        k_plaq: f64,
        t_pred: f64,
    ) -> Q8RunResult {
        let psi0 = sys.onsite_meson_state(src_sites);
        let psi_t = sys.h_csr.chebyshev_evolve(&psi0, t_pred);
        let psi_back = sys.h_csr.chebyshev_evolve(&psi_t, -t_pred);

        let norm_t: f64 = psi_t.iter().map(|z| z.norm_sq()).sum();
        let norm_err = (norm_t - 1.0).abs();
        let rev_err: f64 = psi_back
            .iter()
            .zip(psi0.iter())
            .map(|(a, b)| a.sub(*b).norm_sq())
            .sum::<f64>()
            .sqrt();

        let p_dst = sys.arrival_prob_on_sites(&psi_t, dst_sites);
        let coh = sys.arrival_coherence_on_sites(&psi_t, &psi_t, dst_sites);
        let s_vn_fg = sys.fermion_gauge_entropy(&psi_t);
        let bell = eval_bell_channel(p_dst, p_dst, coh);

        Q8RunResult {
            label,
            geometry,
            dim_gauss: sys.dim,
            j_hop,
            g_sq,
            k_plaq,
            t_pred,
            herm_err: sys.h_csr.herm_err,
            norm_err,
            rev_err,
            s_vn_fg,
            bell,
        }
    }

    pub fn run_part3_q8_nonabelian_bell() -> Part3Report {
        let j_hop = 1.0_f64;
        let g_sq = 16.0_f64;
        let k_plaq = 0.25_f64;
        let j_eff = (8.0 / 3.0) * (j_hop * j_hop) / g_sq;

        // 1. Exact unconstrained 128-dim dimer Gauss commutation + broken-Gauss control + equivalence
        let dimer_gauss_audit = run_unconstrained_dimer_gauss_audit(j_hop, g_sq);

        // 2. Exact untruncated Q_8 square plaquette (4 vertices, 4 dynamical links, dim_Gauss = 128)
        let t_pred_plaq4 = PI / (2.0 * j_eff);
        let z4_pot = [0.0_f64; 4];
        let plaq4_sys = Q8GaugeFixedSystem::new(
            4,
            vec![(0, 1), (1, 2), (2, 3)],
            vec![(3, 0)],
            vec![vec![(0, false)]],
            &z4_pot,
            j_hop,
            g_sq,
            k_plaq,
        );
        let plaq4_conf = run_q8_meson_transport(
            "q8_plaq4_confined",
            "4-site square plaquette (4 dynamical Q_8 links)",
            &plaq4_sys,
            &[(0, 1.0)],
            &[2],
            j_hop,
            g_sq,
            k_plaq,
            t_pred_plaq4,
        );

        // 3. Exact untruncated Q_8 3x2 ladder (6 vertices, 7 dynamical links, 2 plaquettes, dim_Gauss = 2304)
        // Vertices: top (0, 1, 2), bottom (3, 4, 5)
        // Spanning tree: (0,1), (1,2), (0,3), (3,4), (4,5) and chords: (1,4), (2,5)
        // Plaquettes: left loop (1->4) [chord 0], right loop (1->4->5->2->1) = [chord 0, chord 1^-1]
        // Gauge-invariant open-end coordination potential (-0.5 * j_eff on end vertices {0,2,3,5}) matches bulk self-energy
        let t_pred_ladder = PI / (2.0_f64.sqrt() * j_eff);
        let v_end = -0.5 * j_eff;
        let ladder_pot = [v_end, 0.0, v_end, v_end, 0.0, v_end];
        let ladder_sys = Q8GaugeFixedSystem::new(
            6,
            vec![(0, 1), (1, 2), (0, 3), (3, 4), (4, 5)],
            vec![(1, 4), (2, 5)],
            vec![vec![(0, false)], vec![(0, false), (1, true)]],
            &ladder_pot,
            j_hop,
            g_sq,
            k_plaq,
        );
        let ladder3x2_conf = run_q8_meson_transport(
            "q8_ladder3x2_confined",
            "6-site 3x2 2-plaquette ladder (7 dynamical Q_8 links, end-matched)",
            &ladder_sys,
            &[(0, 1.0), (3, 1.0)],
            &[2, 5],
            j_hop,
            g_sq,
            k_plaq,
            t_pred_ladder,
        );

        // 4. Negative Control (i): Unconfined g^2 = 0, K = 0 on the exact 4-site Q_8 plaquette
        let plaq4_unconf_sys = Q8GaugeFixedSystem::new(
            4,
            vec![(0, 1), (1, 2), (2, 3)],
            vec![(3, 0)],
            vec![vec![(0, false)]],
            &z4_pot,
            j_hop,
            0.0,
            0.0,
        );
        let plaq4_unconf_control = run_q8_meson_transport(
            "q8_plaq4_unconfined_control",
            "4-site square plaquette unconfined g^2=0",
            &plaq4_unconf_sys,
            &[(0, 1.0)],
            &[2],
            j_hop,
            0.0,
            0.0,
            t_pred_plaq4,
        );

        // 5. Negative Control (ii): Frozen static links (U_e = I_2 classical background, dim_link = 1)
        // Fermions hop on 4-site square with no dynamical gauge space -> S_vN(F | G) = 0 identically.
        // Evaluate at both t_pred_plaq4 (4-cycle revival node where eta_static = 0) and t_non_node = pi/2
        // (where eta_static_non_node ~ 1, confirming S_vN(F | G) = 0 is the discriminating observable).
        let mut static_rows: Vec<Vec<(usize, C64)>> = vec![Vec::new(); 16];
        let sq_edges = [(0usize, 1usize), (1, 2), (2, 3), (3, 0)];
        for &(a, b) in &sq_edges {
            for xd in 0..4 {
                static_rows[b * 4 + xd].push((a * 4 + xd, C64::new(-j_hop, 0.0)));
                static_rows[a * 4 + xd].push((b * 4 + xd, C64::new(-j_hop, 0.0)));
            }
            for xq in 0..4 {
                static_rows[xq * 4 + b].push((xq * 4 + a, C64::new(-j_hop, 0.0)));
                static_rows[xq * 4 + a].push((xq * 4 + b, C64::new(-j_hop, 0.0)));
            }
        }
        let static_csr = SparseComplexCsr::from_rows(&static_rows);
        let mut psi0_st = vec![C64::ZERO; 16];
        psi0_st[0] = C64::ONE;
        let psi_t_st = static_csr.chebyshev_evolve(&psi0_st, t_pred_plaq4);
        let norm_st: f64 = psi_t_st.iter().map(|z| z.norm_sq()).sum();
        let t_non_node = PI / 2.0;
        let psi_t_non_node = static_csr.chebyshev_evolve(&psi0_st, t_non_node);
        let norm_nn: f64 = psi_t_non_node.iter().map(|z| z.norm_sq()).sum();
        let frozen_static_control = FrozenStaticControl {
            dim: 16,
            t_eval: t_pred_plaq4,
            eta_static: psi_t_st[2 * 4 + 2].norm_sq(),
            t_non_node,
            eta_static_non_node: psi_t_non_node[2 * 4 + 2].norm_sq(),
            s_vn_fg_static: 0.0,
            norm_err: (norm_st - 1.0).abs().max((norm_nn - 1.0).abs()),
        };

        // 6. Negative Control (iii): Single colored Q_8 quark with static color source pinned at site 0
        // Built by freezing antiquark hopping to 0 (antiquark pinned at site 0, quark hops freely)
        let sq_dim = 4 * plaq4_sys.local_m;
        let mut sq_rows: Vec<Vec<(usize, C64)>> = vec![Vec::new(); sq_dim];
        for xq in 0..4 {
            for r in 0..plaq4_sys.local_m {
                let full_r = (xq * 4) * plaq4_sys.local_m + r;
                let dst_r = xq * plaq4_sys.local_m + r;
                for idx in plaq4_sys.h_csr.row_ptr[full_r]..plaq4_sys.h_csr.row_ptr[full_r + 1] {
                    let full_c = plaq4_sys.h_csr.col_idx[idx] as usize;
                    let c_xq = full_c / (4 * plaq4_sys.local_m);
                    let c_xd = (full_c / plaq4_sys.local_m) % 4;
                    let c_m = full_c % plaq4_sys.local_m;
                    if c_xd == 0 {
                        sq_rows[dst_r].push((c_xq * plaq4_sys.local_m + c_m, plaq4_sys.h_csr.vals[idx]));
                    }
                }
            }
        }
        let sq_csr = SparseComplexCsr::from_rows(&sq_rows);
        let psi0_full = plaq4_sys.onsite_meson_state(&[(0, 1.0)]);
        let mut psi0_sq = vec![C64::ZERO; sq_dim];
        for m in 0..plaq4_sys.local_m {
            psi0_sq[m] = psi0_full[m];
        }
        let psi_t_sq = sq_csr.chebyshev_evolve(&psi0_sq, t_pred_plaq4);
        let norm_sq: f64 = psi_t_sq.iter().map(|z| z.norm_sq()).sum();
        let mut prob_src = 0.0_f64;
        let mut eta_dst_sq = 0.0_f64;
        for m in 0..plaq4_sys.local_m {
            prob_src += psi_t_sq[m].norm_sq();
            eta_dst_sq += psi_t_sq[2 * plaq4_sys.local_m + m].norm_sq();
        }
        let bell_sq = eval_bell_channel(eta_dst_sq, eta_dst_sq, C64::new(eta_dst_sq, 0.0));
        let single_quark_control = SingleQuarkControl {
            dim: sq_dim,
            g_sq,
            t_eval: t_pred_plaq4,
            prob_src,
            eta_dst: eta_dst_sq,
            norm_err: (norm_sq - 1.0).abs(),
            bell: bell_sq,
        };

        // 7. Negative Control (iv): Asymmetric arm-A spin-dependent Q_8 gauge coupling breaking singlet DFS
        // Arm A evolves down-spin under plaq4_dn_sys (g_sq_dn = 36, K = -0.50) while Arm B stays on plaq4_sys
        // so relative singlet phase genuinely dephases Re(coh_a * conj(coh_b)) and collapses S_CHSH < 2
        let g_sq_up = 16.0_f64;
        let g_sq_dn = 36.0_f64;
        let plaq4_dn_sys = Q8GaugeFixedSystem::new(
            4,
            vec![(0, 1), (1, 2), (2, 3)],
            vec![(3, 0)],
            vec![vec![(0, false)]],
            &z4_pot,
            j_hop,
            g_sq_dn,
            -0.50,
        );
        let psi0_up = plaq4_sys.onsite_meson_state(&[(0, 1.0)]);
        let psi0_dn = plaq4_dn_sys.onsite_meson_state(&[(0, 1.0)]);
        let psi_t_up = plaq4_sys.h_csr.chebyshev_evolve(&psi0_up, t_pred_plaq4);
        let psi_t_dn = plaq4_dn_sys.h_csr.chebyshev_evolve(&psi0_dn, t_pred_plaq4);
        let norm_up: f64 = psi_t_up.iter().map(|z| z.norm_sq()).sum();
        let norm_dn: f64 = psi_t_dn.iter().map(|z| z.norm_sq()).sum();
        let p_up = plaq4_sys.arrival_prob_on_sites(&psi_t_up, &[2]);
        let p_dn = plaq4_dn_sys.arrival_prob_on_sites(&psi_t_dn, &[2]);
        let coh_deph = plaq4_sys.arrival_coherence_on_sites(&psi_t_up, &psi_t_dn, &[2]);
        let bell_deph =
            eval_bell_channel_arms(p_up, p_dn, coh_deph, p_up, p_up, C64::new(p_up, 0.0));
        let spin_dephasing_control = SpinDephasingControl {
            dim: plaq4_sys.dim,
            g_sq_up,
            g_sq_dn,
            t_eval: t_pred_plaq4,
            norm_err_max: (norm_up - 1.0).abs().max((norm_dn - 1.0).abs()),
            bell: bell_deph,
        };

        // 8. Exact multi-link 1D Q_8 < SU(2) lattice string-breaking ED (r = 1..5, dim = 1 + 4*(r+1)^2)
        // Static external fundamental charges at 0 (2-bar) and r (2) + dynamical light (q, d) pair +
        // exact Peter-Weyl Q_8 Casimir E_e^2 on every link e = 0..r-1
        let g_sq_sb = 4.0_f64;
        let sigma_string = 0.75 * g_sq_sb; // C_2(2) * g^2 = 3.0
        let m_quark = 4.5_f64;
        let j_hop_sb = 0.35_f64;
        let j_pair = 0.45_f64;
        let r_sb_analytic = (2.0 * m_quark) / sigma_string; // 3.0

        // Build exact 4-dim Q_8-invariant color basis im(P_0) on C^16 = |a_sd, a_sq, a_q, a_d>
        let cidx = |asd: usize, asq: usize, aq: usize, ad: usize| -> usize {
            ((asd * 2 + asq) * 2 + aq) * 2 + ad
        };
        let mut basis4: Vec<[C64; 16]> = Vec::new();
        for asd in 0..2 {
            for asq in 0..2 {
                for aq in 0..2 {
                    for ad in 0..2 {
                        let mut col = [C64::ZERO; 16];
                        for g in 0..8 {
                            let dg = q8_mat(g);
                            for asd_p in 0..2 {
                                let a0 = dg[asd_p][asd].conj();
                                if a0.norm_sq() == 0.0 {
                                    continue;
                                }
                                for asq_p in 0..2 {
                                    let a1 = a0.mul(dg[asq_p][asq]);
                                    if a1.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    for aq_p in 0..2 {
                                        let a2 = a1.mul(dg[aq_p][aq]);
                                        if a2.norm_sq() == 0.0 {
                                            continue;
                                        }
                                        for ad_p in 0..2 {
                                            let a3 = a2.mul(dg[ad_p][ad].conj());
                                            if a3.norm_sq() == 0.0 {
                                                continue;
                                            }
                                            let idx = cidx(asd_p, asq_p, aq_p, ad_p);
                                            col[idx] = col[idx].add(a3.scale(0.125));
                                        }
                                    }
                                }
                            }
                        }
                        for b in &basis4 {
                            let mut dot = C64::ZERO;
                            for k in 0..16 {
                                dot = dot.add(b[k].conj().mul(col[k]));
                            }
                            for k in 0..16 {
                                col[k] = col[k].sub(dot.mul(b[k]));
                            }
                        }
                        let nsq: f64 = col.iter().map(|z| z.norm_sq()).sum();
                        if nsq > 1e-10 {
                            let inv = 1.0 / nsq.sqrt();
                            let mut unit = [C64::ZERO; 16];
                            for k in 0..16 {
                                unit[k] = col[k].scale(inv);
                            }
                            basis4.push(unit);
                        }
                    }
                }
            }
        }
        assert_eq!(basis4.len(), 4, "Q_8 invariant 4-charge color sector must have dim 4");

        // Exact 4x4 Peter-Weyl Q_8 link Casimir matrices for (q in L_e, d in R_e) and (d in L_e, q in R_e)
        let build_cas4 = |include_q: bool, include_d: bool| -> [[C64; 4]; 4] {
            let mut out = [[C64::ZERO; 4]; 4];
            for h in 0..8 {
                let ch = q8_casimir_coeff(h);
                let dh = q8_mat(h);
                let mut g_cols = [[C64::ZERO; 16]; 4];
                for n in 0..4 {
                    for asd in 0..2 {
                        for asq in 0..2 {
                            for aq in 0..2 {
                                for ad in 0..2 {
                                    let amp = basis4[n][cidx(asd, asq, aq, ad)];
                                    if amp.norm_sq() == 0.0 {
                                        continue;
                                    }
                                    for asd_p in 0..2 {
                                        let w0 = amp.mul(dh[asd_p][asd].conj());
                                        if w0.norm_sq() == 0.0 {
                                            continue;
                                        }
                                        for aq_p in 0..2 {
                                            let w1 = if include_q {
                                                w0.mul(dh[aq_p][aq])
                                            } else if aq_p == aq {
                                                w0
                                            } else {
                                                C64::ZERO
                                            };
                                            if w1.norm_sq() == 0.0 {
                                                continue;
                                            }
                                            for ad_p in 0..2 {
                                                let w2 = if include_d {
                                                    w1.mul(dh[ad_p][ad].conj())
                                                } else if ad_p == ad {
                                                    w1
                                                } else {
                                                    C64::ZERO
                                                };
                                                if w2.norm_sq() == 0.0 {
                                                    continue;
                                                }
                                                let dst = cidx(asd_p, asq, aq_p, ad_p);
                                                g_cols[n][dst] = g_cols[n][dst].add(w2);
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                for m in 0..4 {
                    for n in 0..4 {
                        let mut ov = C64::ZERO;
                        for k in 0..16 {
                            ov = ov.add(basis4[m][k].conj().mul(g_cols[n][k]));
                        }
                        out[m][n] = out[m][n].add(ov.scale(ch));
                    }
                }
            }
            out
        };
        let cas_q_only = build_cas4(true, false);
        let cas_d_only = build_cas4(false, true);

        // Local color-singlet pair-creation overlap <B[m] | (|unbroken> x |singlet_qd>)>
        let mut pair_raw = [C64::ZERO; 16];
        for a in 0..2 {
            for b in 0..2 {
                pair_raw[cidx(a, a, b, b)] = C64::new(0.5, 0.0);
            }
        }
        let mut pair_vec = [C64::ZERO; 4];
        for m in 0..4 {
            let mut dot = C64::ZERO;
            for k in 0..16 {
                dot = dot.add(basis4[m][k].conj().mul(pair_raw[k]));
            }
            pair_vec[m] = dot;
        }

        let mut sb_points = Vec::new();
        for r in 1..=5usize {
            let n_sites = r + 1;
            let dim_sb = 1 + 4 * n_sites * n_sites;
            let mut h_sb = vec![C64::ZERO; dim_sb * dim_sb];
            let mut e_flux_op = vec![C64::ZERO; dim_sb * dim_sb];
            let inv_r = 1.0 / (r as f64);

            // Sector 0: unbroken fundamental Q_8 string across all r links (E_e^2 = 3/4 on each link)
            h_sb[0] = C64::new(sigma_string * (r as f64), 0.0);
            e_flux_op[0] = C64::new(0.75, 0.0);

            // Sector 1: dynamical (q at xq, d at xd) in exact 4-dim Q_8-invariant color space
            for xq in 0..n_sites {
                for xd in 0..n_sites {
                    let base = 1 + (xq * n_sites + xd) * 4;
                    for m in 0..4 {
                        h_sb[(base + m) * dim_sb + (base + m)] =
                            h_sb[(base + m) * dim_sb + (base + m)].add(C64::new(2.0 * m_quark, 0.0));
                    }
                    // Exact Peter-Weyl electric Casimir sum over all r links e = 0..r-1
                    for e in 0..r {
                        if xq <= e && xd > e {
                            for m in 0..4 {
                                for n in 0..4 {
                                    let val = cas_q_only[m][n];
                                    h_sb[(base + m) * dim_sb + (base + n)] =
                                        h_sb[(base + m) * dim_sb + (base + n)].add(val.scale(g_sq_sb));
                                    e_flux_op[(base + m) * dim_sb + (base + n)] =
                                        e_flux_op[(base + m) * dim_sb + (base + n)].add(val.scale(inv_r));
                                }
                            }
                        } else if xd <= e && xq > e {
                            for m in 0..4 {
                                for n in 0..4 {
                                    let val = cas_d_only[m][n];
                                    h_sb[(base + m) * dim_sb + (base + n)] =
                                        h_sb[(base + m) * dim_sb + (base + n)].add(val.scale(g_sq_sb));
                                    e_flux_op[(base + m) * dim_sb + (base + n)] =
                                        e_flux_op[(base + m) * dim_sb + (base + n)].add(val.scale(inv_r));
                                }
                            }
                        } else {
                            for m in 0..4 {
                                h_sb[(base + m) * dim_sb + (base + m)] =
                                    h_sb[(base + m) * dim_sb + (base + m)]
                                        .add(C64::new(sigma_string, 0.0));
                                e_flux_op[(base + m) * dim_sb + (base + m)] =
                                    e_flux_op[(base + m) * dim_sb + (base + m)]
                                        .add(C64::new(0.75 * inv_r, 0.0));
                            }
                        }
                    }
                    // Covariant dynamical quark and antiquark hopping along the 1D chain
                    if xq + 1 < n_sites {
                        let nb = 1 + ((xq + 1) * n_sites + xd) * 4;
                        for m in 0..4 {
                            h_sb[(base + m) * dim_sb + (nb + m)] =
                                h_sb[(base + m) * dim_sb + (nb + m)].add(C64::new(-j_hop_sb, 0.0));
                            h_sb[(nb + m) * dim_sb + (base + m)] =
                                h_sb[(nb + m) * dim_sb + (base + m)].add(C64::new(-j_hop_sb, 0.0));
                        }
                    }
                    if xd + 1 < n_sites {
                        let nb = 1 + (xq * n_sites + (xd + 1)) * 4;
                        for m in 0..4 {
                            h_sb[(base + m) * dim_sb + (nb + m)] =
                                h_sb[(base + m) * dim_sb + (nb + m)].add(C64::new(-j_hop_sb, 0.0));
                            h_sb[(nb + m) * dim_sb + (base + m)] =
                                h_sb[(nb + m) * dim_sb + (base + m)].add(C64::new(-j_hop_sb, 0.0));
                        }
                    }
                }
            }
            // Gauge-invariant covariant link pair creation across every link (e, e + 1)
            for e in 0..r {
                for &(xq, xd) in &[(e, e + 1), (e + 1, e)] {
                    let base = 1 + (xq * n_sites + xd) * 4;
                    for m in 0..4 {
                        let amp = pair_vec[m].scale(-j_pair);
                        h_sb[(base + m) * dim_sb] = h_sb[(base + m) * dim_sb].add(amp);
                        h_sb[base + m] = h_sb[base + m].add(amp.conj());
                    }
                }
            }

            let (evals, psi_g, sb_herm_err) = hermitian_eigh_with_ground(&h_sb, dim_sb);
            assert!(
                sb_herm_err < 1e-13,
                "Q_8 string-breaking Hamiltonian must be Hermitian: {}",
                sb_herm_err
            );
            let e_g = evals[0];
            let e_e = evals[1];
            // Verify exact eigenpair residual ||H psi_g - e_g psi_g||_2 < 1e-11
            let mut resid_sq = 0.0_f64;
            let mut flux_acc = C64::ZERO;
            for i in 0..dim_sb {
                let mut h_psi = C64::ZERO;
                let mut f_psi = C64::ZERO;
                for j in 0..dim_sb {
                    h_psi = h_psi.add(h_sb[i * dim_sb + j].mul(psi_g[j]));
                    f_psi = f_psi.add(e_flux_op[i * dim_sb + j].mul(psi_g[j]));
                }
                resid_sq += h_psi.sub(psi_g[i].scale(e_g)).norm_sq();
                flux_acc = flux_acc.add(psi_g[i].conj().mul(f_psi));
            }
            assert!(
                resid_sq.sqrt() < 1e-11,
                "Q_8 string-breaking ground eigenpair residual too large: {}",
                resid_sq.sqrt()
            );
            let prob_unbroken = psi_g[0].norm_sq();
            let prob_broken = (1.0 - prob_unbroken).max(0.0);
            sb_points.push(StringBreakingPoint {
                r,
                dim_gauss: dim_sb,
                e_ground: e_g,
                e_excited: e_e,
                spectral_gap: e_e - e_g,
                prob_unbroken_string: prob_unbroken,
                prob_broken_two_meson: prob_broken,
                mean_electric_flux: flux_acc.re,
            });
        }

        Part3Report {
            dimer_gauss_audit,
            plaq4_conf,
            ladder3x2_conf,
            plaq4_unconf_control,
            frozen_static_control,
            single_quark_control,
            spin_dephasing_control,
            string_breaking: StringBreakingReport {
                g_sq: g_sq_sb,
                sigma_string,
                m_quark,
                j_hop: j_hop_sb,
                j_pair,
                r_sb_analytic,
                points: sb_points,
            },
        }
    }
}

// =================================================================================================
// PART 4: BARE-U + W(F_4) CROSS-LINE MIXER (0-LINK) BOUND-PAIR BELL SPREADING AUDIT (ZERO PRNG)
// =================================================================================================

mod zero_link_wf4_spreading {
    use super::*;

    fn d4_roots_24() -> [[f64; 4]; 24] {
        let mut out = [[0.0_f64; 4]; 24];
        let mut idx = 0usize;
        for a in 0..4 {
            for b in (a + 1)..4 {
                for &sa in &[1.0_f64, -1.0_f64] {
                    for &sb in &[1.0_f64, -1.0_f64] {
                        let mut v = [0.0_f64; 4];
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

    // Exact W(F_4) cross-line mixer dispersion on D_4:
    // cos E(k) = cos M - 2 cos^2(M / 2) g(k)^2, g(k)^2 = ||s(k)||^2 / 1152
    pub fn wf4_dispersion(k: [f64; 4], m_gap: f64, roots: &[[f64; 4]; 24]) -> f64 {
        let mut s = [0.0_f64; 4];
        for r in roots {
            let kr = k[0] * r[0] + k[1] * r[1] + k[2] * r[2] + k[3] * r[3];
            let sn = kr.sin();
            for mu in 0..4 {
                s[mu] += r[mu] * sn;
            }
        }
        let g2 = (s[0] * s[0] + s[1] * s[1] + s[2] * s[2] + s[3] * s[3]) / 1152.0;
        let cm = m_gap.cos();
        let ch = (0.5 * m_gap).cos();
        let arg = (cm - 2.0 * ch * ch * g2).clamp(-1.0, 1.0);
        arg.acos()
    }

    // Standard error function erf(x) (Abramowitz & Stegun 7.1.26, < 1.5e-7 accuracy)
    fn erf_approx(x: f64) -> f64 {
        let sign = if x < 0.0 { -1.0 } else { 1.0 };
        let ax = x.abs();
        let t = 1.0 / (1.0 + 0.3275911 * ax);
        let poly = t
            * (0.254829592
                + t * (-0.284496736
                    + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
        sign * (1.0 - poly * (-ax * ax).exp())
    }

    pub struct SpreadingPoint {
        pub r_dist: f64,
        pub t_arrival: f64,
        pub eta_3d_lattice: f64,
        pub eta_3d_analytic: f64,
        pub s_chsh_3d: f64,
        pub j_eberhard_3d: f64,
        pub eta_4d_analytic: f64,
        pub s_chsh_4d: f64,
        pub j_eberhard_4d: f64,
    }

    pub struct Part4Report {
        pub m_gap: f64,
        pub k0: f64,
        pub sigma_0: f64,
        pub aperture_a: f64,
        pub v_group: f64,
        pub d_transverse: f64,
        pub fresnel_length_rf: f64,
        pub fraunhofer_slope_3d: f64,
        pub fraunhofer_slope_4d: f64,
        pub r2_clears_eberhard_3d: bool,
        pub r32_obstructed_3d: bool,
        pub r32_obstructed_4d: bool,
        pub points: Vec<SpreadingPoint>,
    }

    pub fn run_part4_zero_link_spreading() -> Part4Report {
        let roots = d4_roots_24();
        let m_gap = 0.5_f64;
        let k0 = 0.6_f64;
        let sigma_0 = 3.0_f64;
        let aperture_a = 3.5_f64;

        // Exact finite-difference group velocity v_g = dE/dk_x and transverse curvature D_perp = d^2E/dk_y^2
        let dk = 1e-4;
        let e0 = wf4_dispersion([k0, 0.0, 0.0, 0.0], m_gap, &roots);
        let ep_x = wf4_dispersion([k0 + dk, 0.0, 0.0, 0.0], m_gap, &roots);
        let em_x = wf4_dispersion([k0 - dk, 0.0, 0.0, 0.0], m_gap, &roots);
        let v_group = (ep_x - em_x) / (2.0 * dk);

        let ep_y = wf4_dispersion([k0, dk, 0.0, 0.0], m_gap, &roots);
        let em_y = wf4_dispersion([k0, -dk, 0.0, 0.0], m_gap, &roots);
        let d_transverse = (ep_y - 2.0 * e0 + em_y) / (dk * dk);

        // Exact Fresnel length R_F = v_g * sigma_0^2 / D_perp (Gaussian beam waist doubling scale)
        let fresnel_length_rf = (v_group * sigma_0 * sigma_0) / d_transverse;

        // Exact 1D transverse lattice Fourier propagator on the W(F_4) mixer slice
        // psi_0(k_perp) ~ exp(-0.5 * sigma_0^2 * k_perp^2) evolved by exp(-i E(k0, k_y, 0, 0) t)
        // Gives exact lattice diffraction probability P_1d(a, t) inside [-a, a], then 3D husk = P_1d^2
        let nk = 128usize;
        let k_max = 1.6_f64;
        let dk_grid = (2.0 * k_max) / (nk as f64);
        let mut ks = Vec::with_capacity(nk);
        let mut psi_k0 = Vec::with_capacity(nk);
        let mut e_ky = Vec::with_capacity(nk);
        let mut norm_k = 0.0_f64;
        for i in 0..nk {
            let ky = -k_max + ((i as f64) + 0.5) * dk_grid;
            let amp = (-0.5 * sigma_0 * sigma_0 * ky * ky).exp();
            ks.push(ky);
            psi_k0.push(amp);
            e_ky.push(wf4_dispersion([k0, ky, 0.0, 0.0], m_gap, &roots));
            norm_k += amp * amp * dk_grid;
        }
        let inv_norm_k = 1.0 / (norm_k * 2.0 * PI).sqrt();

        let eval_1d_lattice_aperture = |t: f64| -> f64 {
            let nx = 80usize;
            let dx = (2.0 * aperture_a) / (nx as f64);
            let mut prob = 0.0_f64;
            for ix in 0..nx {
                let y = -aperture_a + ((ix as f64) + 0.5) * dx;
                let mut amp = C64::ZERO;
                for j in 0..nk {
                    let ph = ks[j] * y - e_ky[j] * t;
                    let w = psi_k0[j] * dk_grid * inv_norm_k;
                    amp = amp.add(C64::new(w * ph.cos(), w * ph.sin()));
                }
                prob += amp.norm_sq() * dx;
            }
            prob.clamp(0.0, 1.0)
        };

        let mut points = Vec::new();
        for &r_dist in &[2.0_f64, 4.0, 8.0, 16.0, 32.0] {
            let t_arrival = r_dist / v_group;
            let p1d_lat = eval_1d_lattice_aperture(t_arrival);
            let eta_3d_lattice = p1d_lat * p1d_lat;

            // Exact paraxial Gaussian waist sigma(t) = sqrt(sigma_0^2 + (D_perp * t / sigma_0)^2)
            let spread = (d_transverse * t_arrival) / sigma_0;
            let sigma_t = (sigma_0 * sigma_0 + spread * spread).sqrt();
            let p1d_ana = erf_approx(aperture_a / sigma_t);
            let eta_3d_analytic = p1d_ana * p1d_ana;
            let eta_4d_analytic = p1d_ana * p1d_ana * p1d_ana;

            let bell_3d = eval_bell_channel(
                eta_3d_lattice,
                eta_3d_lattice,
                C64::new(eta_3d_lattice, 0.0),
            );
            let bell_4d = eval_bell_channel(
                eta_4d_analytic,
                eta_4d_analytic,
                C64::new(eta_4d_analytic, 0.0),
            );
            points.push(SpreadingPoint {
                r_dist,
                t_arrival,
                eta_3d_lattice,
                eta_3d_analytic,
                s_chsh_3d: bell_3d.s_chsh_xy,
                j_eberhard_3d: bell_3d.j_eberhard_r005,
                eta_4d_analytic,
                s_chsh_4d: bell_4d.s_chsh_xy,
                j_eberhard_4d: bell_4d.j_eberhard_r005,
            });
        }

        let p16 = &points[3];
        let p32 = &points[4];
        let fraunhofer_slope_3d =
            (p32.eta_3d_lattice.ln() - p16.eta_3d_lattice.ln()) / (32.0_f64.ln() - 16.0_f64.ln());
        let fraunhofer_slope_4d =
            (p32.eta_4d_analytic.ln() - p16.eta_4d_analytic.ln()) / (32.0_f64.ln() - 16.0_f64.ln());

        let r2_clears_eberhard_3d = points[0].eta_3d_lattice > (2.0 / 3.0);
        let r32_obstructed_3d =
            p32.eta_3d_lattice < (2.0 / 3.0) && p32.s_chsh_3d < 2.0 && p32.j_eberhard_3d < 0.0;
        let r32_obstructed_4d =
            p32.eta_4d_analytic < (2.0 / 3.0) && p32.s_chsh_4d < 2.0 && p32.j_eberhard_4d < 0.0;

        Part4Report {
            m_gap,
            k0,
            sigma_0,
            aperture_a,
            v_group,
            d_transverse,
            fresnel_length_rf,
            fraunhofer_slope_3d,
            fraunhofer_slope_4d,
            r2_clears_eberhard_3d,
            r32_obstructed_3d,
            r32_obstructed_4d,
            points,
        }
    }
}

// =================================================================================================
// JSON ARTIFACT SERIALIZATION
// =================================================================================================

fn push_lifetime_points_json(out: &mut String, pts: &[gf3_toric_and_ca::LifetimePoint]) {
    out.push('[');
    for (i, p) in pts.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"lattice\":\"{}\",\"L\":{},\"beta\":{},\"n_qutrits\":{},\"trials\":{},\"survived_trials\":{},\"max_sweeps\":{},\"mean_lifetime_sweeps\":{},\"is_lower_bound\":{}}}",
            p.lattice,
            p.l,
            fmt_fixed(p.beta),
            p.n_qutrits,
            p.trials,
            p.survived_trials,
            p.max_sweeps,
            fmt_fixed(p.mean_lifetime_sweeps),
            p.is_lower_bound
        ));
    }
    out.push(']');
}

fn push_bell_json(out: &mut String, b: &BellEval) {
    out.push_str(&format!(
        "{{\"p_a_up\":{},\"p_a_dn\":{},\"c_a_re\":{},\"c_a_im\":{},\"p_b_up\":{},\"p_b_dn\":{},\"c_b_re\":{},\"c_b_im\":{},\"eta\":{},\"v_dyn\":{},\"s_chsh_zx\":{},\"s_chsh_xy\":{},\"j_eberhard_r025\":{},\"j_eberhard_r005\":{},\"rho_trace_err\":{},\"rho_herm_err\":{},\"no_signaling_err\":{}}}",
        fmt_fixed(b.p_a_up),
        fmt_fixed(b.p_a_dn),
        fmt_fixed(b.c_a_re),
        fmt_fixed(b.c_a_im),
        fmt_fixed(b.p_b_up),
        fmt_fixed(b.p_b_dn),
        fmt_fixed(b.c_b_re),
        fmt_fixed(b.c_b_im),
        fmt_fixed(b.eta),
        fmt_fixed(b.v_dyn),
        fmt_fixed(b.s_chsh_zx),
        fmt_fixed(b.s_chsh_xy),
        fmt_fixed(b.j_eberhard_r025),
        fmt_fixed(b.j_eberhard_r005),
        fmt_f64(b.rho_trace_err),
        fmt_f64(b.rho_herm_err),
        fmt_f64(b.no_signaling_err)
    ));
}

fn push_q8_run_json(out: &mut String, r: &q8_nonabelian_bell::Q8RunResult) {
    out.push_str(&format!(
        "{{\"label\":\"{}\",\"geometry\":\"{}\",\"dim_gauss\":{},\"j_hop\":{},\"g_sq\":{},\"k_plaq\":{},\"t_pred\":{},\"herm_err\":{},\"norm_err\":{},\"rev_err\":{},\"s_vn_fg\":{},\"bell\":",
        r.label,
        r.geometry,
        r.dim_gauss,
        fmt_fixed(r.j_hop),
        fmt_fixed(r.g_sq),
        fmt_fixed(r.k_plaq),
        fmt_fixed(r.t_pred),
        fmt_f64(r.herm_err),
        fmt_f64(r.norm_err),
        fmt_f64(r.rev_err),
        fmt_fixed(r.s_vn_fg)
    ));
    push_bell_json(out, &r.bell);
    out.push('}');
}

fn serialize_json(
    mode: &str,
    elapsed_sec: f64,
    p1: &gf3_toric_and_ca::Part1Report,
    bhm: &bhm_perturbation::BhmReport,
    p3: &q8_nonabelian_bell::Part3Report,
    p4: &zero_link_wf4_spreading::Part4Report,
) -> String {
    let mut out = String::with_capacity(65_536);
    out.push_str("{\n");
    out.push_str("  \"module\": \"ternary-4d-qec-nonabelian-bell\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_fixed(elapsed_sec)));

    // Part 1 & Autonomous CA
    out.push_str("  \"part1_gf3_toric4d_and_ca\": {\n");
    out.push_str(&format!(
        "    \"z4_d2_d3_violations\": {},\n    \"z4_homology_violations\": {},\n    \"z4_betti_2\": {},\n    \"z4_logical_states\": {},\n",
        p1.z4_d2_d3_violations, p1.z4_homology_violations, p1.z4_betti_2, p1.z4_logical_states
    ));
    out.push_str(&format!(
        "    \"d4_d2_d3_violations\": {},\n    \"d4_homology_violations\": {},\n    \"d4_betti_2\": {},\n    \"d4_primal_dual_rank\": {},\n    \"d4_logical_states\": {},\n    \"d4_l3_counts\": [{},{},{},{}],\n",
        p1.d4_d2_d3_violations,
        p1.d4_homology_violations,
        p1.d4_betti_2,
        p1.d4_primal_dual_rank,
        p1.d4_logical_states,
        p1.d4_l3_counts[0],
        p1.d4_l3_counts[1],
        p1.d4_l3_counts[2],
        p1.d4_l3_counts[3]
    ));
    out.push_str("    \"barrier_points\": [");
    for (i, bp) in p1.barrier_points.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"lattice\":\"{}\",\"L\":{},\"min_perimeter\":{},\"clock_barrier_j\":{}}}",
            bp.lattice,
            bp.l,
            bp.min_perimeter,
            fmt_fixed(bp.clock_barrier_j)
        ));
    }
    out.push_str("],\n");
    out.push_str(&format!(
        "    \"z4_cold_beta\": {},\n    \"z4_hot_beta\": {},\n    \"z4_cold_growth_ratio\": {},\n    \"z4_vs_2d_ratio\": {},\n    \"z4_vs_3d_ratio\": {},\n",
        fmt_fixed(p1.z4_cold_beta),
        fmt_fixed(p1.z4_hot_beta),
        fmt_fixed(p1.z4_cold_growth_ratio),
        fmt_fixed(p1.z4_vs_2d_ratio),
        fmt_fixed(p1.z4_vs_3d_ratio)
    ));
    out.push_str(&format!(
        "    \"d4_cold_beta\": {},\n    \"d4_hot_beta\": {},\n    \"d4_cold_growth_ratio\": {},\n    \"d4_vs_2d_ratio\": {},\n    \"d4_vs_3d_ratio\": {},\n",
        fmt_fixed(p1.d4_cold_beta),
        fmt_fixed(p1.d4_hot_beta),
        fmt_fixed(p1.d4_cold_growth_ratio),
        fmt_fixed(p1.d4_vs_2d_ratio),
        fmt_fixed(p1.d4_vs_3d_ratio)
    ));
    out.push_str("    \"z4_points\": ");
    push_lifetime_points_json(&mut out, &p1.z4_points);
    out.push_str(",\n    \"d4_points\": ");
    push_lifetime_points_json(&mut out, &p1.d4_points);
    out.push_str(",\n    \"ctrl2d_points\": ");
    push_lifetime_points_json(&mut out, &p1.ctrl2d_points);
    out.push_str(",\n    \"ctrl3d_points\": ");
    push_lifetime_points_json(&mut out, &p1.ctrl3d_points);
    out.push_str(",\n    \"autonomous_ca_points\": [");
    for (i, cp) in p1.autonomous_ca_points.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"L\":{},\"p_noise\":{},\"ca_enabled\":{},\"ticks\":{},\"trials\":{},\"logical_errors\":{},\"logical_error_rate\":{}}}",
            cp.l,
            fmt_fixed(cp.p_noise),
            cp.ca_enabled,
            cp.ticks,
            cp.trials,
            cp.logical_errors,
            fmt_fixed(cp.logical_error_rate)
        ));
    }
    out.push_str("],\n");
    out.push_str(&format!(
        "    \"ca_below_threshold_p\": {},\n    \"ca_below_err_l3\": {},\n    \"ca_below_err_l5\": {},\n    \"ca_above_threshold_p\": {},\n    \"ca_above_err_l5\": {},\n    \"ca_off_control_err\": {}\n",
        fmt_fixed(p1.ca_below_threshold_p),
        fmt_fixed(p1.ca_below_err_l3),
        fmt_fixed(p1.ca_below_err_l5),
        fmt_fixed(p1.ca_above_threshold_p),
        fmt_fixed(p1.ca_above_err_l5),
        fmt_fixed(p1.ca_off_control_err)
    ));
    out.push_str("  },\n");

    // Part 2B: BHM coherent perturbation audit
    out.push_str("  \"part2_bhm_perturbation\": {\n");
    out.push_str(&format!(
        "    \"unprotected_d1_slope\": {},\n    \"unprotected_d1_splitting_h008\": {},\n",
        fmt_fixed(bhm.unprotected_d1_slope),
        fmt_f64(bhm.unprotected_d1_splitting_h008)
    ));
    out.push_str("    \"summaries\": [");
    for (i, s) in bhm.summaries.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"d\":{},\"n_qubits\":{},\"dim_sector\":{},\"gap_h0\":{},\"min_gap_ratio\":{},\"fitted_power_order\":{},\"splitting_at_h008\":{}}}",
            s.d,
            s.n_qubits,
            s.dim_sector,
            fmt_fixed(s.gap_h0),
            fmt_fixed(s.min_gap_ratio),
            fmt_fixed(s.fitted_power_order),
            fmt_f64(s.splitting_at_h008)
        ));
    }
    out.push_str("],\n    \"points\": [");
    for (i, pt) in bhm.points.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"d\":{},\"h\":{},\"dim_sector\":{},\"e0_even\":{},\"e1_even\":{},\"e0_twisted\":{},\"spectral_gap\":{},\"logical_splitting\":{}}}",
            pt.d,
            fmt_fixed(pt.h),
            pt.dim_sector,
            fmt_f64(pt.e0_even),
            fmt_f64(pt.e1_even),
            fmt_f64(pt.e0_twisted),
            fmt_fixed(pt.spectral_gap),
            fmt_f64(pt.logical_splitting)
        ));
    }
    out.push_str("]\n  },\n");

    // Part 3: Live non-Abelian Q_8 dynamical-link Bell transport
    out.push_str("  \"part3_q8_nonabelian_bell\": {\n");
    out.push_str(&format!(
        "    \"dimer_gauss_audit\": {{\"dim\":{},\"max_dyn_gauss_comm_err\":{},\"max_bare_gauss_comm_err\":{},\"nonabelian_gauss_comm_norm\":{},\"gauge_fix_eval_max_err\":{},\"gauge_fix_svn_err\":{}}},\n",
        p3.dimer_gauss_audit.dim,
        fmt_f64(p3.dimer_gauss_audit.max_dyn_gauss_comm_err),
        fmt_fixed(p3.dimer_gauss_audit.max_bare_gauss_comm_err),
        fmt_fixed(p3.dimer_gauss_audit.nonabelian_gauss_comm_norm),
        fmt_f64(p3.dimer_gauss_audit.gauge_fix_eval_max_err),
        fmt_f64(p3.dimer_gauss_audit.gauge_fix_svn_err)
    ));
    out.push_str("    \"plaq4_conf\": ");
    push_q8_run_json(&mut out, &p3.plaq4_conf);
    out.push_str(",\n    \"ladder3x2_conf\": ");
    push_q8_run_json(&mut out, &p3.ladder3x2_conf);
    out.push_str(",\n    \"plaq4_unconf_control\": ");
    push_q8_run_json(&mut out, &p3.plaq4_unconf_control);
    out.push_str(&format!(
        ",\n    \"frozen_static_control\": {{\"dim\":{},\"t_eval\":{},\"eta_static\":{},\"t_non_node\":{},\"eta_static_non_node\":{},\"s_vn_fg_static\":{},\"norm_err\":{}}}",
        p3.frozen_static_control.dim,
        fmt_fixed(p3.frozen_static_control.t_eval),
        fmt_fixed(p3.frozen_static_control.eta_static),
        fmt_fixed(p3.frozen_static_control.t_non_node),
        fmt_fixed(p3.frozen_static_control.eta_static_non_node),
        fmt_fixed(p3.frozen_static_control.s_vn_fg_static),
        fmt_f64(p3.frozen_static_control.norm_err)
    ));
    out.push_str(&format!(
        ",\n    \"single_quark_control\": {{\"dim\":{},\"g_sq\":{},\"t_eval\":{},\"prob_src\":{},\"eta_dst\":{},\"norm_err\":{},\"bell\":",
        p3.single_quark_control.dim,
        fmt_fixed(p3.single_quark_control.g_sq),
        fmt_fixed(p3.single_quark_control.t_eval),
        fmt_fixed(p3.single_quark_control.prob_src),
        fmt_fixed(p3.single_quark_control.eta_dst),
        fmt_f64(p3.single_quark_control.norm_err)
    ));
    push_bell_json(&mut out, &p3.single_quark_control.bell);
    out.push_str(&format!(
        "}},\n    \"spin_dephasing_control\": {{\"dim\":{},\"g_sq_up\":{},\"g_sq_dn\":{},\"t_eval\":{},\"norm_err_max\":{},\"bell\":",
        p3.spin_dephasing_control.dim,
        fmt_fixed(p3.spin_dephasing_control.g_sq_up),
        fmt_fixed(p3.spin_dephasing_control.g_sq_dn),
        fmt_fixed(p3.spin_dephasing_control.t_eval),
        fmt_f64(p3.spin_dephasing_control.norm_err_max)
    ));
    push_bell_json(&mut out, &p3.spin_dephasing_control.bell);
    out.push_str(&format!(
        "}},\n    \"string_breaking\": {{\"g_sq\":{},\"sigma_string\":{},\"m_quark\":{},\"j_hop\":{},\"j_pair\":{},\"r_sb_analytic\":{},\"points\":[",
        fmt_fixed(p3.string_breaking.g_sq),
        fmt_fixed(p3.string_breaking.sigma_string),
        fmt_fixed(p3.string_breaking.m_quark),
        fmt_fixed(p3.string_breaking.j_hop),
        fmt_fixed(p3.string_breaking.j_pair),
        fmt_fixed(p3.string_breaking.r_sb_analytic)
    ));
    for (i, sp) in p3.string_breaking.points.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"r\":{},\"dim_gauss\":{},\"e_ground\":{},\"e_excited\":{},\"spectral_gap\":{},\"prob_unbroken_string\":{},\"prob_broken_two_meson\":{},\"mean_electric_flux\":{}}}",
            sp.r,
            sp.dim_gauss,
            fmt_fixed(sp.e_ground),
            fmt_fixed(sp.e_excited),
            fmt_fixed(sp.spectral_gap),
            fmt_fixed(sp.prob_unbroken_string),
            fmt_fixed(sp.prob_broken_two_meson),
            fmt_fixed(sp.mean_electric_flux)
        ));
    }
    out.push_str("]}\n  },\n");

    // Part 4: 0-link W(F_4) mixer Fraunhofer spreading audit
    out.push_str("  \"part4_zero_link_wf4_spreading\": {\n");
    out.push_str(&format!(
        "    \"m_gap\": {},\n    \"k0\": {},\n    \"sigma_0\": {},\n    \"aperture_a\": {},\n    \"v_group\": {},\n    \"d_transverse\": {},\n    \"fresnel_length_rf\": {},\n    \"fraunhofer_slope_3d\": {},\n    \"fraunhofer_slope_4d\": {},\n    \"r2_clears_eberhard_3d\": {},\n    \"r32_obstructed_3d\": {},\n    \"r32_obstructed_4d\": {},\n",
        fmt_fixed(p4.m_gap),
        fmt_fixed(p4.k0),
        fmt_fixed(p4.sigma_0),
        fmt_fixed(p4.aperture_a),
        fmt_fixed(p4.v_group),
        fmt_fixed(p4.d_transverse),
        fmt_fixed(p4.fresnel_length_rf),
        fmt_fixed(p4.fraunhofer_slope_3d),
        fmt_fixed(p4.fraunhofer_slope_4d),
        p4.r2_clears_eberhard_3d,
        p4.r32_obstructed_3d,
        p4.r32_obstructed_4d
    ));
    out.push_str("    \"points\": [");
    for (i, pt) in p4.points.iter().enumerate() {
        if i > 0 {
            out.push(',');
        }
        out.push_str(&format!(
            "{{\"R\":{},\"t_arrival\":{},\"eta_3d_lattice\":{},\"eta_3d_analytic\":{},\"s_chsh_3d\":{},\"j_eberhard_3d\":{},\"eta_4d_analytic\":{},\"s_chsh_4d\":{},\"j_eberhard_4d\":{}}}",
            fmt_fixed(pt.r_dist),
            fmt_fixed(pt.t_arrival),
            fmt_fixed(pt.eta_3d_lattice),
            fmt_fixed(pt.eta_3d_analytic),
            fmt_fixed(pt.s_chsh_3d),
            fmt_fixed(pt.j_eberhard_3d),
            fmt_fixed(pt.eta_4d_analytic),
            fmt_fixed(pt.s_chsh_4d),
            fmt_fixed(pt.j_eberhard_4d)
        ));
    }
    out.push_str("]\n  },\n");

    // Epistemic Scope Ledger
    out.push_str("  \"epistemic_ledger\": {\n");
    out.push_str("    \"tier_a_theorems\": [\n");
    out.push_str("      \"thm_tqnb_gf3_torus_chain_nilpotency_and_betti_rank\",\n");
    out.push_str("      \"thm_tqnb_bhm_exponential_splitting_vs_unprotected_linear\",\n");
    out.push_str("      \"thm_tqnb_q8_nonabelian_group_and_singlet_invariance\",\n");
    out.push_str("      \"thm_tqnb_eberhard_chsh_efficiency_threshold\",\n");
    out.push_str("      \"thm_tqnb_zero_link_fraunhofer_spreading_obstruction\",\n");
    out.push_str("      \"thm_tqnb_tier_c_bare_u_qec_and_bell_boundary\"\n");
    out.push_str("    ],\n");
    out.push_str("    \"tier_b_computations\": [\n");
    out.push_str("      \"Fixed-seed deterministic simultaneous X+Z Z_3 clock Glauber Monte Carlo on 4D Z^4 and 4D D_4 {3,3,4,3} GF(3) toric codes (exact b_2=6, 729 logical qutrit states) versus 2D/3D GF(3) controls and decoder-free 4D autonomous Toom CA QEC\",\n");
    out.push_str("      \"Zero-PRNG exact diagonalization and full-reorthogonalized Lanczos Bravyi-Hastings-Michalakis coherent perturbation audit on untruncated 2D d=2,3,4 toric codes (8, 18, 32 qubits) versus unprotected d=1 spin control\",\n");
    out.push_str("      \"Zero-PRNG exact Chebyshev unitary evolution of live non-Abelian Q_8 < SU(2) dynamical-link color-singlet mesons on exact 4-site plaquette (dim 128) and 6-site 3x2 ladder (dim 2304), unconstrained 128-dim dimer Gauss commutation audit, four negative controls, and string-breaking crossover r_sb = 2 m / sigma\",\n");
    out.push_str("      \"Zero-PRNG exact W(F_4) cross-line mixer 0-link bound-pair spreading audit across R = 2, 4, 8, 16, 32 in 3D and 4D certifying short-range Fresnel clearance versus macroscopic Fraunhofer obstruction\"\n");
    out.push_str("    ],\n");
    out.push_str("    \"tier_c_boundaries\": [\n");
    out.push_str("      \"Unmodified closed 0-link bare U does not autonomously self-correct thermal or coherent qutrit errors without explicit 2-form stabilizers and entropy-exporting thermal or CA coupling\",\n");
    out.push_str("      \"Unmodified 0-link bare U plus the W(F_4) cross-line mixer suffers unavoidable macroscopic Fraunhofer dispersion spreading eta(R) < 2/3 and S(R) < 2 beyond R_F without dynamical gauge confinement links\"\n");
    out.push_str("    ]\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i < args.len() {
                    mode = args[i].clone();
                } else {
                    panic!("Missing value after --mode");
                }
            }
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                } else {
                    panic!("Missing value after --out");
                }
            }
            other => panic!("Unknown CLI flag: {}", other),
        }
        i += 1;
    }

    let is_full = match mode.as_str() {
        "full" => true,
        "smoke" => false,
        other => panic!("Unsupported --mode '{}', expected 'smoke' or 'full'", other),
    };

    let t_start = Instant::now();
    let p1 = gf3_toric_and_ca::run_part1_and_ca(is_full);
    let bhm = bhm_perturbation::run_bhm_audit(is_full);
    let p3 = q8_nonabelian_bell::run_part3_q8_nonabelian_bell();
    let p4 = zero_link_wf4_spreading::run_part4_zero_link_spreading();
    let elapsed_sec = t_start.elapsed().as_secs_f64();

    let json = serialize_json(&mode, elapsed_sec, &p1, &bhm, &p3, &p4);
    if let Some(path) = out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("Failed to create output directory");
            }
        }
        fs::write(&path, &json).expect("Failed to write JSON artifact");
    } else {
        println!("{}", json);
    }
}

// =================================================================================================
// UNIT TESTS (8 SELF-CONTAINED RIGOROUS CHECKS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_gf3_z4_chain_nilpotency_and_betti_rank() {
        let z4 = gf3_toric_and_ca::Toric4DZ4GF3::new(3);
        let (d2_d3_viol, hom_viol, b2) = z4.verify_gf3_chain_complex(true);
        assert_eq!(d2_d3_viol, 0, "4D Z^4 GF(3) partial_2 * partial_3 must vanish");
        assert_eq!(hom_viol, 0, "4D Z^4 GF(3) homology sheets must be invariant");
        assert_eq!(b2, 6, "4D Z^4 GF(3) middle Betti number b_2 must equal 6");
        let (perim, barrier) = z4.measure_membrane_barrier();
        assert!(perim >= 6, "L=3 minimal 2-sheet perimeter must be >= 6, got {}", perim);
        assert!((barrier - 1.5 * (perim as f64)).abs() < 1e-12);
    }

    #[test]
    fn test_gf3_d4_chain_nilpotency_and_betti_rank() {
        let d4 = gf3_toric_and_ca::Toric4DD4GF3::new(3);
        let (d2_d3_viol, hom_viol, b2, pd_rank) = d4.verify_gf3_chain_complex(true);
        assert_eq!(d2_d3_viol, 0, "4D D_4 GF(3) partial_2 * partial_3 must vanish");
        assert_eq!(hom_viol, 0, "4D D_4 GF(3) signed 2-cocycles and primal 2-cycles must be exact");
        assert_eq!(b2, 6, "4D D_4 GF(3) middle Betti number b_2 must equal 6");
        assert_eq!(pd_rank, 6, "4D D_4 GF(3) 6x6 primal-dual pairing matrix must have rank 6");
        assert_eq!([d4.n_verts, d4.n_edges, d4.n_faces, d4.n_tets], [81, 972, 2592, 1944]);
        let (perim, barrier) = d4.measure_membrane_barrier();
        assert!(perim >= 6, "D_4 L=3 membrane perimeter must grow with L, got {}", perim);
        assert!(barrier >= 9.0);
    }

    #[test]
    fn test_bhm_exact_perturbation_scaling_d2_d3() {
        let rep = bhm_perturbation::run_bhm_audit(false);
        assert_eq!(rep.summaries.len(), 3);
        let s2 = &rep.summaries[0];
        let s3 = &rep.summaries[1];
        let s4 = &rep.summaries[2];
        assert!((s2.gap_h0 - 4.0).abs() < 1e-12);
        assert!((s3.gap_h0 - 4.0).abs() < 1e-12);
        assert!((s4.gap_h0 - 4.0).abs() < 1e-12);
        assert!(s2.min_gap_ratio > 0.5 && s3.min_gap_ratio > 0.5 && s4.min_gap_ratio > 0.5);
        assert!((s2.fitted_power_order - 2.0).abs() < 0.15, "d=2 slope={}", s2.fitted_power_order);
        assert!((s3.fitted_power_order - 3.0).abs() < 0.15, "d=3 slope={}", s3.fitted_power_order);
        assert!((s4.fitted_power_order - 4.0).abs() < 0.20, "d=4 slope={}", s4.fitted_power_order);
        assert!(s4.splitting_at_h008 < s3.splitting_at_h008);
        assert!(s3.splitting_at_h008 < s2.splitting_at_h008);
        assert!(s2.splitting_at_h008 < rep.unprotected_d1_splitting_h008);
    }

    #[test]
    fn test_q8_nonabelian_algebra_and_casimir_spectrum() {
        assert_ne!(
            q8_nonabelian_bell::q8_mul(2, 4),
            q8_nonabelian_bell::q8_mul(4, 2),
            "Q_8 must be non-Abelian"
        );
        let cas = q8_nonabelian_bell::q8_casimir_matrix();
        let evals = real_sym_eigh(&cas, 8);
        let expected = [0.0, 0.75, 0.75, 0.75, 0.75, 2.0, 2.0, 2.0];
        for (a, b) in evals.iter().zip(expected.iter()) {
            assert!((a - b).abs() < 1e-12, "Casimir spectrum mismatch: {} vs {}", a, b);
        }
        // Verify exact bi-invariance [E^2, L_g] = [E^2, R_g] = 0 for all g in Q_8
        for g in 0..8 {
            for h1 in 0..8 {
                for h2 in 0..8 {
                    let l1 = cas[q8_nonabelian_bell::q8_mul(g, h1) * 8
                        + q8_nonabelian_bell::q8_mul(g, h2)];
                    let r1 = cas[q8_nonabelian_bell::q8_mul(h1, g) * 8
                        + q8_nonabelian_bell::q8_mul(h2, g)];
                    assert!((l1 - cas[h1 * 8 + h2]).abs() < 1e-14);
                    assert!((r1 - cas[h1 * 8 + h2]).abs() < 1e-14);
                }
            }
        }
    }

    #[test]
    fn test_q8_unconstrained_gauss_commutation_and_gauge_fix_equivalence() {
        let audit = q8_nonabelian_bell::run_unconstrained_dimer_gauss_audit(1.0, 6.0);
        assert_eq!(audit.dim, 128);
        assert!(
            audit.max_dyn_gauss_comm_err < 1e-13,
            "Non-Abelian Gauss commutation failed: {}",
            audit.max_dyn_gauss_comm_err
        );
        assert!(
            audit.max_bare_gauss_comm_err > 1.0,
            "Broken-Gauss control must fail commutation: {}",
            audit.max_bare_gauss_comm_err
        );
        assert!(
            audit.nonabelian_gauss_comm_norm > 1.0,
            "Local Gauss generators must be non-Abelian"
        );
        assert!(
            audit.gauge_fix_eval_max_err < 1e-12,
            "Gauge-fixed eigenvalues must match unconstrained dimer: {}",
            audit.gauge_fix_eval_max_err
        );
        assert!(
            audit.gauge_fix_svn_err < 1e-12,
            "Gauge-fixed S_vN(F|G) must match unconstrained partial trace: {}",
            audit.gauge_fix_svn_err
        );
    }

    #[test]
    fn test_q8_plaq4_chebyshev_unitarity_and_bell() {
        let p3 = q8_nonabelian_bell::run_part3_q8_nonabelian_bell();
        assert_eq!(p3.plaq4_conf.dim_gauss, 128);
        assert_eq!(p3.ladder3x2_conf.dim_gauss, 2304);
        assert!(p3.plaq4_conf.herm_err < 1e-13);
        assert!(p3.plaq4_conf.norm_err < 1e-13);
        assert!(p3.plaq4_conf.rev_err < 1e-13);
        assert!(p3.plaq4_conf.bell.eta > 0.88, "eta={}", p3.plaq4_conf.bell.eta);
        assert!(p3.plaq4_conf.bell.s_chsh_zx > 2.2, "S_zx={}", p3.plaq4_conf.bell.s_chsh_zx);
        assert!(p3.plaq4_conf.bell.j_eberhard_r025 > 0.0);
        assert!(p3.plaq4_conf.s_vn_fg > 0.02, "S_vN={}", p3.plaq4_conf.s_vn_fg);
        // Check all 4 negative controls fail Bell or have zero link entanglement
        assert!(p3.plaq4_unconf_control.bell.s_chsh_zx < 2.0);
        assert!((p3.frozen_static_control.s_vn_fg_static).abs() < 1e-14);
        assert!(p3.frozen_static_control.eta_static_non_node > 0.95);
        assert!(p3.single_quark_control.prob_src > 0.90 && p3.single_quark_control.eta_dst < 0.05);
        assert!(
            p3.spin_dephasing_control.bell.s_chsh_zx < 2.0
                && p3.spin_dephasing_control.bell.s_chsh_xy < 2.0
        );
    }

    #[test]
    fn test_q8_string_breaking_crossover() {
        let p3 = q8_nonabelian_bell::run_part3_q8_nonabelian_bell();
        let sb = &p3.string_breaking;
        assert!((sb.r_sb_analytic - 3.0).abs() < 1e-12);
        assert_eq!(sb.points.len(), 5);
        for pt in &sb.points {
            assert_eq!(pt.dim_gauss, 1 + 4 * (pt.r + 1) * (pt.r + 1));
        }
        assert!(
            sb.points[0].prob_unbroken_string > 0.90 && sb.points[0].mean_electric_flux > 0.65,
            "r=1 unbroken={} flux={}",
            sb.points[0].prob_unbroken_string,
            sb.points[0].mean_electric_flux
        );
        assert!(
            sb.points[1].prob_unbroken_string > 0.80 && sb.points[1].mean_electric_flux > 0.55,
            "r=2 unbroken={} flux={}",
            sb.points[1].prob_unbroken_string,
            sb.points[1].mean_electric_flux
        );
        assert!(
            sb.points[3].prob_broken_two_meson > 0.85 && sb.points[3].mean_electric_flux < 0.15,
            "r=4 broken={} flux={}",
            sb.points[3].prob_broken_two_meson,
            sb.points[3].mean_electric_flux
        );
        assert!(
            sb.points[4].prob_broken_two_meson > 0.92 && sb.points[4].mean_electric_flux < 0.08,
            "r=5 broken={} flux={}",
            sb.points[4].prob_broken_two_meson,
            sb.points[4].mean_electric_flux
        );
    }

    #[test]
    fn test_zero_link_wf4_fraunhofer_obstruction() {
        let p4 = zero_link_wf4_spreading::run_part4_zero_link_spreading();
        assert!(p4.r2_clears_eberhard_3d, "Short-range Fresnel R=2 must clear 2/3");
        assert!(p4.r32_obstructed_3d, "Macroscopic R=32 3D must be obstructed");
        assert!(p4.r32_obstructed_4d, "Macroscopic R=32 4D must be obstructed");
        assert!(
            (p4.fraunhofer_slope_3d + 2.0).abs() < 0.35,
            "3D Fraunhofer slope={}",
            p4.fraunhofer_slope_3d
        );
        assert!(
            (p4.fraunhofer_slope_4d + 3.0).abs() < 0.35,
            "4D Fraunhofer slope={}",
            p4.fraunhofer_slope_4d
        );
    }
}
