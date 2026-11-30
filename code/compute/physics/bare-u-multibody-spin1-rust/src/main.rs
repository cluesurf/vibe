use std::collections::HashMap;
use std::env;
use std::f64::consts::{FRAC_1_SQRT_2, PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// Bare-U Multi-Body Bound States & Zero-Parameter Spin-1 Obstruction
//
//   Part 1: Exact 4D {3,4,3,4} Coxeter Patch (B_2 smoke / B_3 full) k = 2 M_pair(zeta_18)
//           Cross-Line Scattering Defect, Survival Decay, Dyson-Volterra Match & Feshbach Width
//   Part 2: Exact k = 3 (Sym^3 Trion Z[omega][1/7] vs Alt^3 Control, Q = +1 Vector Current) and
//           k = 4 (Q = 0_V Neutral, All 4 Chiral Phi_odd 4-Line Classes, Sym^4 BIC Separation)
//   Part 3: Coupled Multi-Line D_4 Star Transverse Response Pi_T(q) (W_T(0) = 0, v_T = 0) &
//           1D Finite-Ring Longitudinal P-Odd Current Audits vs Two Distinct Positive Controls:
//           (i) Discrete GF(3) (Z_3) Covariant Plaquette QCA (gapped/confined in 3+1D, P_T > 0)
//           and (ii) Linearized Continuous U(1) 3D Lattice Maxwell Curl-Curl Control (omega_T = c_1 |q|)
//
// Pure Rust standard library + std::thread::scope (zero external crates, zero PRNG).
// Strictly deterministic exact integer O^+(4,1; Z[sqrt(2)]) + verified Float64 spectral algebra.
// CLI accepts ONLY: --mode smoke|full --out <path>
// =================================================================================================

const SQRT3: f64 = 1.7320508075688772;
const HOP_ALPHA_GF3: f64 = 0.55;
const B_BETA_GF3: f64 = 0.35;
const E_GAMMA_GF3: f64 = 0.45;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct Config {
    mode: RunMode,
    out_path: Option<String>,
    threads: usize,
}

fn parse_args() -> Config {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<RunMode> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires an argument (smoke|full)");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "smoke" => mode = Some(RunMode::Smoke),
                    "full" => mode = Some(RunMode::Full),
                    other => {
                        eprintln!("error: invalid --mode '{other}', expected 'smoke' or 'full'");
                        process::exit(2);
                    }
                }
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            unknown => {
                eprintln!(
                    "error: unsupported flag '{unknown}'; usage: --mode smoke|full --out <path>"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    let mode = match mode {
        Some(m) => m,
        None => {
            eprintln!("error: missing required --mode smoke|full");
            process::exit(2);
        }
    };

    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    Config {
        mode,
        out_path,
        threads,
    }
}

// =================================================================================================
// 0. ZERO-NEGATIVE-ZERO JSON FORMATTERS & COMPLEX LINEAR ALGEBRA
// =================================================================================================

#[track_caller]
fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        panic!(
            "non-finite float ({x}) encountered during JSON serialization at {}",
            std::panic::Location::caller()
        );
    }
    if x == 0.0 {
        return "0.0".to_string();
    }
    let s = if x.abs() >= 1e-4 && x.abs() < 1e9 {
        format!("{x:.12}")
    } else {
        format!("{x:.12e}")
    };
    if s.starts_with('-') {
        let mantissa = s[1..].split('e').next().unwrap_or("");
        if mantissa.chars().all(|c| c == '0' || c == '.') {
            return "0.0".to_string();
        }
    }
    s
}

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_usize_vec(xs: &[usize]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_i32_vec(xs: &[i32]) -> String {
    let parts: Vec<String> = xs.iter().map(|v| v.to_string()).collect();
    format!("[{}]", parts.join(", "))
}

#[derive(Clone, Copy, Debug)]
struct C {
    re: f64,
    im: f64,
}

impl C {
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    const ZERO: Self = Self::new(0.0, 0.0);
    const ONE: Self = Self::new(1.0, 0.0);

    #[inline]
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(self.re - o.re, self.im - o.im)
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self::new(
            self.re * o.re - self.im * o.im,
            self.re * o.im + self.im * o.re,
        )
    }

    #[inline]
    fn conj(self) -> Self {
        Self::new(self.re, -self.im)
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }

    #[inline]
    fn abs2(self) -> f64 {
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
    fn exp_i(theta: f64) -> Self {
        Self::new(theta.cos(), theta.sin())
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self::new(
            (self.re * o.re + self.im * o.im) / d,
            (self.im * o.re - self.re * o.im) / d,
        )
    }
}

#[inline]
fn w_c() -> C {
    C::new(-0.5, SQRT3 * 0.5)
}

#[inline]
fn w2_c() -> C {
    C::new(-0.5, -SQRT3 * 0.5)
}

#[inline]
fn z6_c() -> C {
    C::new(0.5, SQRT3 * 0.5)
}

#[inline]
fn z18_c() -> C {
    C::exp_i(PI / 9.0)
}

#[inline]
fn c_keep() -> C {
    C::new(0.25, SQRT3 * 0.25)
}

#[inline]
fn c_cross() -> C {
    C::new(0.75, -SQRT3 * 0.25)
}

#[derive(Clone)]
struct CMat {
    n: usize,
    re: Vec<f64>,
    im: Vec<f64>,
}

impl CMat {
    fn zero(n: usize) -> Self {
        Self {
            n,
            re: vec![0.0; n * n],
            im: vec![0.0; n * n],
        }
    }

    fn eye(n: usize) -> Self {
        let mut m = Self::zero(n);
        for i in 0..n {
            m.re[i * n + i] = 1.0;
        }
        m
    }

    fn mul(&self, other: &Self) -> Self {
        let n = self.n;
        let mut out = Self::zero(n);
        for i in 0..n {
            for k in 0..n {
                let ar = self.re[i * n + k];
                let ai = self.im[i * n + k];
                if ar == 0.0 && ai == 0.0 {
                    continue;
                }
                let row_i = i * n;
                let row_k = k * n;
                for j in 0..n {
                    let br = other.re[row_k + j];
                    let bi = other.im[row_k + j];
                    out.re[row_i + j] += ar * br - ai * bi;
                    out.im[row_i + j] += ar * bi + ai * br;
                }
            }
        }
        out
    }

    fn unitary_err(&self) -> f64 {
        let n = self.n;
        let mut max_e: f64 = 0.0;
        for i in 0..n {
            for j in i..n {
                let mut sr = 0.0;
                let mut si = 0.0;
                for k in 0..n {
                    let ar = self.re[k * n + i];
                    let ai = -self.im[k * n + i];
                    let br = self.re[k * n + j];
                    let bi = self.im[k * n + j];
                    sr += ar * br - ai * bi;
                    si += ar * bi + ai * br;
                }
                let target = if i == j { 1.0 } else { 0.0 };
                max_e = max_e.max((sr - target).hypot(si));
            }
        }
        max_e
    }
}

fn solve_complex_linear(
    n: usize,
    a_re: &[f64],
    a_im: &[f64],
    b_re: &[f64],
    b_im: &[f64],
) -> (Vec<f64>, Vec<f64>) {
    let mut ar = a_re.to_vec();
    let mut ai = a_im.to_vec();
    let mut xr = b_re.to_vec();
    let mut xi = b_im.to_vec();

    for col in 0..n {
        let mut piv = col;
        let mut best = ar[col * n + col].hypot(ai[col * n + col]);
        for r in (col + 1)..n {
            let v = ar[r * n + col].hypot(ai[r * n + col]);
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-30 {
            continue;
        }
        if piv != col {
            for j in col..n {
                ar.swap(col * n + j, piv * n + j);
                ai.swap(col * n + j, piv * n + j);
            }
            xr.swap(col, piv);
            xi.swap(col, piv);
        }
        let pr = ar[col * n + col];
        let pi = ai[col * n + col];
        let d = pr * pr + pi * pi;
        for r in (col + 1)..n {
            let fr0 = ar[r * n + col];
            let fi0 = ai[r * n + col];
            if fr0 == 0.0 && fi0 == 0.0 {
                continue;
            }
            let fr = (fr0 * pr + fi0 * pi) / d;
            let fi = (fi0 * pr - fr0 * pi) / d;
            ar[r * n + col] = 0.0;
            ai[r * n + col] = 0.0;
            for j in (col + 1)..n {
                let cr = ar[col * n + j];
                let ci = ai[col * n + j];
                ar[r * n + j] -= fr * cr - fi * ci;
                ai[r * n + j] -= fr * ci + fi * cr;
            }
            let br = xr[col];
            let bi = xi[col];
            xr[r] -= fr * br - fi * bi;
            xi[r] -= fr * bi + fi * br;
        }
    }
    for r in (0..n).rev() {
        let mut sr = xr[r];
        let mut si = xi[r];
        for j in (r + 1)..n {
            let cr = ar[r * n + j];
            let ci = ai[r * n + j];
            sr -= cr * xr[j] - ci * xi[j];
            si -= cr * xi[j] + ci * xr[j];
        }
        let pr = ar[r * n + r];
        let pi = ai[r * n + r];
        let d = pr * pr + pi * pi;
        xr[r] = (sr * pr + si * pi) / d;
        xi[r] = (si * pr - sr * pi) / d;
    }
    (xr, xi)
}

fn det_complex(m: &CMat) -> C {
    let n = m.n;
    let mut ar = m.re.clone();
    let mut ai = m.im.clone();
    let mut det = C::ONE;
    for col in 0..n {
        let mut piv = col;
        let mut best = ar[col * n + col].hypot(ai[col * n + col]);
        for r in (col + 1)..n {
            let v = ar[r * n + col].hypot(ai[r * n + col]);
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-15 {
            return C::ZERO;
        }
        if piv != col {
            det = C::new(-det.re, -det.im);
            for j in col..n {
                ar.swap(col * n + j, piv * n + j);
                ai.swap(col * n + j, piv * n + j);
            }
        }
        let pr = ar[col * n + col];
        let pi = ai[col * n + col];
        let d = pr * pr + pi * pi;
        det = det.mul(C::new(pr, pi));
        for r in (col + 1)..n {
            let fr0 = ar[r * n + col];
            let fi0 = ai[r * n + col];
            if fr0 == 0.0 && fi0 == 0.0 {
                continue;
            }
            let fr = (fr0 * pr + fi0 * pi) / d;
            let fi = (fi0 * pr - fr0 * pi) / d;
            for j in (col + 1)..n {
                let cr = ar[col * n + j];
                let ci = ai[col * n + j];
                ar[r * n + j] -= fr * cr - fi * ci;
                ai[r * n + j] -= fr * ci + fi * cr;
            }
        }
    }
    det
}

fn tridiag_ql(d: &mut [f64], e_in: &[f64], z: &mut [f64], n: usize) {
    let mut e = vec![0.0; n];
    for i in 1..n {
        e[i - 1] = e_in[i];
    }
    e[n - 1] = 0.0;
    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd.max(1e-30) {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 80 {
                break;
            }
            if e[l].abs() < 1e-30 {
                e[l] = 0.0;
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p = 0.0;
            let mut r_last = 1.0;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                r_last = r;
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let rr = (d[i] - g) * s + 2.0 * c * b;
                p = s * rr;
                d[i + 1] = g + p;
                g = c * rr - b;
                for k in 0..n {
                    let zki1 = z[k * n + (i + 1)];
                    let zki = z[k * n + i];
                    z[k * n + (i + 1)] = s * zki + c * zki1;
                    z[k * n + i] = c * zki - s * zki1;
                }
            }
            if r_last == 0.0 && m > l {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
}

struct HermEigen {
    values: Vec<f64>,
    vecs: CMat,
}

fn hermitian_eigen(h: &CMat) -> HermEigen {
    let n = h.n;
    if n == 1 {
        return HermEigen {
            values: vec![h.re[0]],
            vecs: CMat::eye(1),
        };
    }
    let mut hr = h.re.clone();
    let mut hi = h.im.clone();
    let mut qr = vec![0.0; n * n];
    let mut qi = vec![0.0; n * n];
    for i in 0..n {
        qr[i * n + i] = 1.0;
    }
    let mut c_sub_re = vec![0.0; n];
    let mut c_sub_im = vec![0.0; n];

    for k in 0..n.saturating_sub(2) {
        let m = n - k - 1;
        let mut norm2 = 0.0;
        for i in 0..m {
            let r = hr[(k + 1 + i) * n + k];
            let im = hi[(k + 1 + i) * n + k];
            norm2 += r * r + im * im;
        }
        let sigma = norm2.sqrt();
        if sigma < 1e-30 {
            continue;
        }
        let x0r = hr[(k + 1) * n + k];
        let x0i = hi[(k + 1) * n + k];
        let x0a = x0r.hypot(x0i);
        let ph_r = if x0a > 1e-30 { x0r / x0a } else { 1.0 };
        let ph_i = if x0a > 1e-30 { x0i / x0a } else { 0.0 };
        let mut vr = vec![0.0; m];
        let mut vi = vec![0.0; m];
        for i in 0..m {
            vr[i] = hr[(k + 1 + i) * n + k];
            vi[i] = hi[(k + 1 + i) * n + k];
        }
        vr[0] += ph_r * sigma;
        vi[0] += ph_i * sigma;
        let mut vn2 = 0.0;
        for i in 0..m {
            vn2 += vr[i] * vr[i] + vi[i] * vi[i];
        }
        if vn2 < 1e-30 {
            continue;
        }
        let beta = 2.0 / vn2;
        let mut ur = vec![0.0; m];
        let mut ui = vec![0.0; m];
        for i in 0..m {
            let mut sr = 0.0;
            let mut si = 0.0;
            let ro = (k + 1 + i) * n + (k + 1);
            for j in 0..m {
                let ar = hr[ro + j];
                let ai = hi[ro + j];
                sr += ar * vr[j] - ai * vi[j];
                si += ar * vi[j] + ai * vr[j];
            }
            ur[i] = beta * sr;
            ui[i] = beta * si;
        }
        let mut kappa = 0.0;
        for i in 0..m {
            kappa += vr[i] * ur[i] + vi[i] * ui[i];
        }
        kappa *= 0.5 * beta;
        let mut wr = vec![0.0; m];
        let mut wi = vec![0.0; m];
        for i in 0..m {
            wr[i] = ur[i] - kappa * vr[i];
            wi[i] = ui[i] - kappa * vi[i];
        }
        for i in 0..m {
            let vri = vr[i];
            let vii = vi[i];
            let wri = wr[i];
            let wii = wi[i];
            let ro = (k + 1 + i) * n + (k + 1);
            for j in 0..m {
                let vrj = vr[j];
                let vij = vi[j];
                let wrj = wr[j];
                let wij = wi[j];
                hr[ro + j] -= vri * wrj + vii * wij + (wri * vrj + wii * vij);
                hi[ro + j] -= vii * wrj - vri * wij + (wii * vrj - wri * vij);
            }
        }
        c_sub_re[k + 1] = -ph_r * sigma;
        c_sub_im[k + 1] = -ph_i * sigma;
        for r in 0..n {
            let mut dr = 0.0;
            let mut di = 0.0;
            let ro = r * n + (k + 1);
            for j in 0..m {
                let qr_v = qr[ro + j];
                let qi_v = qi[ro + j];
                dr += qr_v * vr[j] - qi_v * vi[j];
                di += qr_v * vi[j] + qi_v * vr[j];
            }
            dr *= beta;
            di *= beta;
            for j in 0..m {
                qr[ro + j] -= dr * vr[j] + di * vi[j];
                qi[ro + j] -= di * vr[j] - dr * vi[j];
            }
        }
    }
    c_sub_re[n - 1] = hr[(n - 1) * n + (n - 2)];
    c_sub_im[n - 1] = hi[(n - 1) * n + (n - 2)];

    let mut phi_r = vec![0.0; n];
    let mut phi_i = vec![0.0; n];
    phi_r[0] = 1.0;
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    d[0] = hr[0];
    for k in 1..n {
        d[k] = hr[k * n + k];
        let mag = c_sub_re[k].hypot(c_sub_im[k]);
        e[k] = mag;
        if mag > 1e-30 {
            let ur = c_sub_re[k] / mag;
            let ui = c_sub_im[k] / mag;
            phi_r[k] = phi_r[k - 1] * ur - phi_i[k - 1] * ui;
            phi_i[k] = phi_r[k - 1] * ui + phi_i[k - 1] * ur;
        } else {
            phi_r[k] = phi_r[k - 1];
            phi_i[k] = phi_i[k - 1];
        }
    }
    let mut z = vec![0.0; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    tridiag_ql(&mut d, &e, &mut z, n);

    for r in 0..n {
        for c in 0..n {
            let qr_v = qr[r * n + c];
            let qi_v = qi[r * n + c];
            let pr = phi_r[c];
            let pi = phi_i[c];
            qr[r * n + c] = qr_v * pr - qi_v * pi;
            qi[r * n + c] = qr_v * pi + qi_v * pr;
        }
    }
    let mut ord: Vec<usize> = (0..n).collect();
    ord.sort_by(|&a, &b| d[a].total_cmp(&d[b]));
    let mut values = vec![0.0; n];
    let mut vecs = CMat::zero(n);
    for col in 0..n {
        let src = ord[col];
        values[col] = d[src];
        for r in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            let ro = r * n;
            for k in 0..n {
                let zk = z[k * n + src];
                sr += qr[ro + k] * zk;
                si += qi[ro + k] * zk;
            }
            vecs.re[r * n + col] = sr;
            vecs.im[r * n + col] = si;
        }
    }
    HermEigen { values, vecs }
}

struct UnitaryEigen {
    phases: Vec<f64>,
    vecs: CMat,
    max_res: f64,
}

fn unitary_eigen(u: &CMat) -> UnitaryEigen {
    let n = u.n;
    let phi = 0.37192841_f64;
    let cp = phi.cos();
    let sp = phi.sin();
    let mut h = CMat::zero(n);
    for i in 0..n {
        for j in 0..n {
            let ur = u.re[i * n + j];
            let ui = u.im[i * n + j];
            let dr = u.re[j * n + i];
            let di = -u.im[j * n + i];
            let r1 = cp * ur - sp * ui;
            let i1 = cp * ui + sp * ur;
            let r2 = cp * dr + sp * di;
            let i2 = cp * di - sp * dr;
            h.re[i * n + j] = 0.5 * (r1 + r2);
            h.im[i * n + j] = 0.5 * (i1 + i2);
        }
    }
    let eig_h = hermitian_eigen(&h);
    let mut v = eig_h.vecs;

    let mut start = 0;
    while start < n {
        let mut end = start + 1;
        while end < n && (eig_h.values[end] - eig_h.values[start]).abs() < 1e-7 {
            end += 1;
        }
        let m = end - start;
        if m >= 2 {
            let mut sub = CMat::zero(m);
            let mut wr = vec![0.0; n * m];
            let mut wi = vec![0.0; n * m];
            for r in 0..n {
                for c in 0..m {
                    let mut sr = 0.0;
                    let mut si = 0.0;
                    for k in 0..n {
                        let ur = u.re[r * n + k];
                        let ui = u.im[r * n + k];
                        let dr = u.re[k * n + r];
                        let di = -u.im[k * n + r];
                        let r1 = cp * ur - sp * ui;
                        let i1 = cp * ui + sp * ur;
                        let r2 = cp * dr + sp * di;
                        let i2 = cp * di - sp * dr;
                        let hsr = 0.5 * (i1 - i2);
                        let hsi = -0.5 * (r1 - r2);
                        let vr_v = v.re[k * n + (start + c)];
                        let vi_v = v.im[k * n + (start + c)];
                        sr += hsr * vr_v - hsi * vi_v;
                        si += hsr * vi_v + hsi * vr_v;
                    }
                    wr[r * m + c] = sr;
                    wi[r * m + c] = si;
                }
            }
            for a in 0..m {
                for b in 0..m {
                    let mut sr = 0.0;
                    let mut si = 0.0;
                    for r in 0..n {
                        let vr_v = v.re[r * n + (start + a)];
                        let vi_v = v.im[r * n + (start + a)];
                        let xr = wr[r * m + b];
                        let xi = wi[r * m + b];
                        sr += vr_v * xr + vi_v * xi;
                        si += vr_v * xi - vi_v * xr;
                    }
                    sub.re[a * m + b] = sr;
                    sub.im[a * m + b] = si;
                }
            }
            let eig_s = hermitian_eigen(&sub);
            let mut tmp_r = vec![0.0; n * m];
            let mut tmp_i = vec![0.0; n * m];
            for r in 0..n {
                for c in 0..m {
                    let mut sr = 0.0;
                    let mut si = 0.0;
                    for k in 0..m {
                        let vr_v = v.re[r * n + (start + k)];
                        let vi_v = v.im[r * n + (start + k)];
                        let qr_v = eig_s.vecs.re[k * m + c];
                        let qi_v = eig_s.vecs.im[k * m + c];
                        sr += vr_v * qr_v - vi_v * qi_v;
                        si += vr_v * qi_v + vi_v * qr_v;
                    }
                    tmp_r[r * m + c] = sr;
                    tmp_i[r * m + c] = si;
                }
            }
            for r in 0..n {
                for c in 0..m {
                    v.re[r * n + (start + c)] = tmp_r[r * m + c];
                    v.im[r * n + (start + c)] = tmp_i[r * m + c];
                }
            }
        }
        start = end;
    }

    let mut phases = vec![0.0; n];
    let mut max_res: f64 = 0.0;
    for col in 0..n {
        let mut lr = 0.0;
        let mut li = 0.0;
        let mut uvr = vec![0.0; n];
        let mut uvi = vec![0.0; n];
        for r in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..n {
                let ur = u.re[r * n + k];
                let ui = u.im[r * n + k];
                let vr_v = v.re[k * n + col];
                let vi_v = v.im[k * n + col];
                sr += ur * vr_v - ui * vi_v;
                si += ur * vi_v + ui * vr_v;
            }
            uvr[r] = sr;
            uvi[r] = si;
            let vrc = v.re[r * n + col];
            let vic = v.im[r * n + col];
            lr += vrc * sr + vic * si;
            li += vrc * si - vic * sr;
        }
        phases[col] = li.atan2(lr);
        for r in 0..n {
            let vrc = v.re[r * n + col];
            let vic = v.im[r * n + col];
            let dr = uvr[r] - (lr * vrc - li * vic);
            let di = uvi[r] - (lr * vic + li * vrc);
            max_res = max_res.max(dr.hypot(di));
        }
    }
    UnitaryEigen {
        phases,
        vecs: v,
        max_res,
    }
}

struct ShiftInvertResult {
    e: f64,
    res: f64,
    ipr: f64,
}

fn shift_invert_refine(u: &CMat, target_e: f64, iters: usize) -> ShiftInvertResult {
    let dim = u.n;
    let mut lam = C::exp_i(target_e);
    let mut vr = vec![0.0; dim];
    let mut vi = vec![0.0; dim];
    let inv_sqrt_d = 1.0 / (dim as f64).sqrt();
    for i in 0..dim {
        vr[i] = ((i as f64) * 0.713 + 0.3).cos() * inv_sqrt_d;
    }
    for it in 0..iters {
        let scale = if it == 0 { 1.0005 } else { 1.0 + 1e-11 };
        let sh = lam.scale(scale);
        let mut ar = u.re.clone();
        let mut ai = u.im.clone();
        for i in 0..dim {
            ar[i * dim + i] -= sh.re;
            ai[i * dim + i] -= sh.im;
        }
        let (xr, xi) = solve_complex_linear(dim, &ar, &ai, &vr, &vi);
        let mut n2 = 0.0;
        for i in 0..dim {
            n2 += xr[i] * xr[i] + xi[i] * xi[i];
        }
        let inv = 1.0 / n2.sqrt();
        for i in 0..dim {
            vr[i] = xr[i] * inv;
            vi[i] = xi[i] * inv;
        }
        let mut lr = 0.0;
        let mut li = 0.0;
        for r in 0..dim {
            let mut sr = 0.0;
            let mut si = 0.0;
            for c in 0..dim {
                sr += u.re[r * dim + c] * vr[c] - u.im[r * dim + c] * vi[c];
                si += u.re[r * dim + c] * vi[c] + u.im[r * dim + c] * vr[c];
            }
            lr += vr[r] * sr + vi[r] * si;
            li += vr[r] * si - vi[r] * sr;
        }
        let la = lr.hypot(li);
        lam = C::new(lr / la, li / la);
    }
    let mut res2 = 0.0;
    let mut ipr = 0.0;
    for r in 0..dim {
        let mut sr = 0.0;
        let mut si = 0.0;
        for c in 0..dim {
            sr += u.re[r * dim + c] * vr[c] - u.im[r * dim + c] * vi[c];
            si += u.re[r * dim + c] * vi[c] + u.im[r * dim + c] * vr[c];
        }
        let dr = sr - (lam.re * vr[r] - lam.im * vi[r]);
        let di = si - (lam.re * vi[r] + lam.im * vr[r]);
        res2 += dr * dr + di * di;
        let p = vr[r] * vr[r] + vi[r] * vi[r];
        ipr += p * p;
    }
    ShiftInvertResult {
        e: lam.arg(),
        res: res2.sqrt(),
        ipr,
    }
}

// =================================================================================================
// 1. EXACT D_4 ROOT SYSTEM, W(F_4) (ORDER 1,152), AND O^+(4,1; Z[sqrt(2)]) {3,4,3,4} COXETER ENGINE
// =================================================================================================

type Root4 = [i64; 4];
type Q2 = (i128, i128);
type Vec5 = [Q2; 5];
type Mat5 = [[Q2; 5]; 5];

const Q2_ZERO: Q2 = (0, 0);

#[inline]
fn q2_add(u: Q2, v: Q2) -> Q2 {
    (u.0 + v.0, u.1 + v.1)
}

#[inline]
fn q2_sub(u: Q2, v: Q2) -> Q2 {
    (u.0 - v.0, u.1 - v.1)
}

#[inline]
fn q2_mul(u: Q2, v: Q2) -> Q2 {
    (u.0 * v.0 + 2 * u.1 * v.1, u.0 * v.1 + u.1 * v.0)
}

#[inline]
fn q2_to_f64(u: Q2) -> f64 {
    (u.0 as f64) + (u.1 as f64) * SQRT_2
}

fn dot_q2(u: &Vec5, v: &Vec5) -> Q2 {
    let mut s = Q2_ZERO;
    for i in 0..5 {
        s = q2_add(s, q2_mul(u[i], v[i]));
    }
    s
}

fn mat_vec_q2(m: &Mat5, v: &Vec5) -> Vec5 {
    let mut out = [Q2_ZERO; 5];
    for r in 0..5 {
        out[r] = dot_q2(&m[r], v);
    }
    out
}

fn mat_mul_q2(a: &Mat5, b: &Mat5) -> Mat5 {
    let mut out = [[Q2_ZERO; 5]; 5];
    for r in 0..5 {
        for c in 0..5 {
            let mut s = Q2_ZERO;
            for k in 0..5 {
                s = q2_add(s, q2_mul(a[r][k], b[k][c]));
            }
            out[r][c] = s;
        }
    }
    out
}

fn eye5() -> Mat5 {
    let mut m = [[Q2_ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = (1, 0);
    }
    m
}

fn twice_gram() -> Mat5 {
    let mut m = [[Q2_ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                m[i][j] = (2, 0);
            } else if i.abs_diff(j) == 1 {
                m[i][j] = if i.min(j) % 2 == 0 {
                    (-1, 0)
                } else {
                    (0, -1)
                };
            }
        }
    }
    m
}

fn twice_form(g2: &Mat5, u: &Vec5, v: &Vec5) -> Q2 {
    let gv = mat_vec_q2(g2, v);
    dot_q2(u, &gv)
}

fn reflect5(g2: &Mat5, normal: &Vec5) -> Mat5 {
    let dual = mat_vec_q2(g2, normal);
    let mut out = eye5();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = q2_sub(out[i][j], q2_mul(normal[i], dual[j]));
        }
    }
    out
}

const BASE_CENTER: Vec5 = [(2, 0), (4, 0), (0, 3), (0, 2), (1, 0)];

fn central_inversion() -> Mat5 {
    let mut m = [[Q2_ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * BASE_CENTER[i].0 } else { 0 })
                - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * BASE_CENTER[i].1 } else { 0 };
            m[i][j] = (a, b);
        }
    }
    m
}

struct D4Geometry {
    roots: [Root4; 24],
    opposite: [usize; 24],
    lines: [(usize, usize); 12],
    line_of_slot: [usize; 24],
    pos_roots: [Root4; 12],
    g2: Mat5,
    stab_refs: [Mat5; 4],
    transports: [Mat5; 24],
}

fn build_d4_geometry() -> D4Geometry {
    let mut roots = [[0i64; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[1i64, -1i64] {
                for &sj in &[1i64, -1i64] {
                    let mut c = [0i64; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    let mut opposite = [0usize; 24];
    for a in 0..24 {
        for b in 0..24 {
            if roots[a][0] == -roots[b][0]
                && roots[a][1] == -roots[b][1]
                && roots[a][2] == -roots[b][2]
                && roots[a][3] == -roots[b][3]
            {
                opposite[a] = b;
                break;
            }
        }
    }
    let mut lines = [(0usize, 0usize); 12];
    let mut l_idx = 0;
    for a in 0..24 {
        let b = opposite[a];
        if a < b {
            lines[l_idx] = (a, b);
            l_idx += 1;
        }
    }
    let mut line_of_slot = [0usize; 24];
    for (l, &(a, b)) in lines.iter().enumerate() {
        line_of_slot[a] = l;
        line_of_slot[b] = l;
    }
    let mut pos_roots = [[0i64; 4]; 12];
    let mut p_idx = 0;
    for r in &roots {
        let mut first_pos = false;
        for &x in r {
            if x != 0 {
                first_pos = x > 0;
                break;
            }
        }
        if first_pos {
            pos_roots[p_idx] = *r;
            p_idx += 1;
        }
    }

    let g2 = twice_gram();
    let e5 = eye5();
    let stab_refs = [
        reflect5(&g2, &e5[0]),
        reflect5(&g2, &e5[1]),
        reflect5(&g2, &e5[2]),
        reflect5(&g2, &e5[3]),
    ];

    let mut facet_normals: Vec<Vec5> = vec![e5[4]];
    let mut seen_n: HashMap<Vec5, usize> = HashMap::new();
    seen_n.insert(e5[4], 0);
    let mut head = 0;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for s_ref in &stab_refs {
            let nxt = mat_vec_q2(s_ref, &cur);
            if !seen_n.contains_key(&nxt) {
                let id = facet_normals.len();
                seen_n.insert(nxt, id);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i64 {
        let tf = twice_form(&g2, &facet_normals[a], &facet_normals[b]);
        ((tf.0 + 2) / 2) as i64
    };
    let mut ortho: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho.len() == 4 {
            break;
        }
        if ortho.iter().all(|&o| facet_dot(f, o) == 0) {
            ortho.push(f);
        }
    }
    assert_eq!(ortho.len(), 4);

    let mut facet_roots = [[0i64; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho[0]);
        let c1 = facet_dot(f, ortho[1]);
        let c2 = facet_dot(f, ortho[2]);
        let c3 = facet_dot(f, ortho[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }
    let cinv = central_inversion();
    let mut transports = [[[Q2_ZERO; 5]; 5]; 24];
    for s in 0..24 {
        let f_idx = facet_roots
            .iter()
            .position(|fr| *fr == roots[s])
            .expect("missing facet root match");
        transports[s] = mat_mul_q2(&reflect5(&g2, &facet_normals[f_idx]), &cinv);
    }

    D4Geometry {
        roots,
        opposite,
        lines,
        line_of_slot,
        pos_roots,
        g2,
        stab_refs,
        transports,
    }
}

struct WF4Group {
    elements: Vec<[u8; 24]>,
    det: Vec<i32>,
}

fn build_wf4_group(geom: &D4Geometry) -> WF4Group {
    let dot4 = |a: &Root4, b: &Root4| -> i64 {
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    };
    let simple_roots: [Root4; 4] = [[0, 1, -1, 0], [0, 0, 1, -1], [0, 0, 0, 1], [1, -1, -1, -1]];
    let mut simple_perms = [[0u8; 24]; 4];
    for (gi, alpha) in simple_roots.iter().enumerate() {
        let aa = dot4(alpha, alpha);
        for slot in 0..24 {
            let v = geom.roots[slot];
            let two_va = 2 * dot4(&v, alpha);
            let img: Root4 = [
                v[0] - (two_va * alpha[0]) / aa,
                v[1] - (two_va * alpha[1]) / aa,
                v[2] - (two_va * alpha[2]) / aa,
                v[3] - (two_va * alpha[3]) / aa,
            ];
            let dst = geom
                .roots
                .iter()
                .position(|r| *r == img)
                .expect("W(F_4) reflection closed on D_4");
            simple_perms[gi][slot] = dst as u8;
        }
    }

    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }
    let mut elements = vec![id];
    let mut det = vec![1i32];
    let mut seen: HashMap<[u8; 24], usize> = HashMap::new();
    seen.insert(id, 0);
    let mut head = 0;
    while head < elements.len() {
        let cur = elements[head];
        let next_det = -det[head];
        head += 1;
        for rperm in &simple_perms {
            let mut nxt = [0u8; 24];
            for d in 0..24 {
                nxt[d] = rperm[cur[d] as usize];
            }
            if !seen.contains_key(&nxt) {
                let idx = elements.len();
                seen.insert(nxt, idx);
                elements.push(nxt);
                det.push(next_det);
            }
        }
    }
    assert_eq!(elements.len(), 1152);
    WF4Group { elements, det }
}

#[inline]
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

fn chiral4_sign(
    c0: u32,
    c1: u32,
    c2: u32,
    c3: u32,
    wf4: &WF4Group,
    cache: &mut HashMap<u32, i32>,
) -> i32 {
    let self_key = lex_key4(c0, c1, c2, c3);
    if let Some(&v) = cache.get(&self_key) {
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
    let mut min_sign = 0i32;
    let mut chiral = true;
    for (p, &d) in wf4.elements.iter().zip(wf4.det.iter()) {
        let ps0 = (p[s0] as u32) << 1;
        let ps1 = (p[s1] as u32) << 1;
        let ps2 = (p[s2] as u32) << 1;
        let ps3 = (p[s3] as u32) << 1;
        let k_pos = lex_key4(ps0 + b0, ps1 + b1, ps2 + b2, ps3 + b3);
        if k_pos < min_key {
            min_key = k_pos;
            min_sign = d;
            chiral = true;
        } else if k_pos == min_key && d != min_sign {
            chiral = false;
        }
        let k_neg = lex_key4(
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
    cache.insert(self_key, sign);
    sign
}

struct CoxeterGraph<'a> {
    geom: &'a D4Geometry,
    frames: Vec<Mat5>,
    centers: Vec<Vec5>,
    rad: Vec<usize>,
    center_to_id: HashMap<Vec5, usize>,
    neighbors: Vec<[i32; 24]>,
}

impl<'a> CoxeterGraph<'a> {
    fn new(geom: &'a D4Geometry) -> Self {
        let mut center_to_id = HashMap::new();
        center_to_id.insert(BASE_CENTER, 0);
        Self {
            geom,
            frames: vec![eye5()],
            centers: vec![BASE_CENTER],
            rad: vec![0],
            center_to_id,
            neighbors: vec![[-1; 24]],
        }
    }

    fn step_dock(&mut self, dock: usize, slot: usize) -> usize {
        let cached = self.neighbors[dock][slot];
        if cached >= 0 {
            return cached as usize;
        }
        let next_frame = mat_mul_q2(&self.frames[dock], &self.geom.transports[slot]);
        let next_center = mat_vec_q2(&next_frame, &BASE_CENTER);
        let next_id = if let Some(&id) = self.center_to_id.get(&next_center) {
            id
        } else {
            let id = self.frames.len();
            self.center_to_id.insert(next_center, id);
            self.frames.push(next_frame);
            self.centers.push(next_center);
            self.rad.push(self.rad[dock] + 1);
            self.neighbors.push([-1; 24]);
            id
        };
        self.neighbors[dock][slot] = next_id as i32;
        self.neighbors[next_id][self.geom.opposite[slot]] = dock as i32;
        next_id
    }

    fn build_ball(&mut self, max_r: usize) -> (usize, Vec<usize>) {
        let mut h = 0;
        while h < self.frames.len() {
            if self.rad[h] < max_r {
                for s in 0..24 {
                    self.step_dock(h, s);
                }
            }
            h += 1;
        }
        let n_ball = self.frames.len();
        // Close internal boundary edges strictly inside B_{max_r}
        for d in 0..n_ball {
            if self.rad[d] == max_r {
                for s in 0..24 {
                    if self.neighbors[d][s] >= 0 {
                        continue;
                    }
                    let nf = mat_mul_q2(&self.frames[d], &self.geom.transports[s]);
                    let nc = mat_vec_q2(&nf, &BASE_CENTER);
                    if let Some(&hit) = self.center_to_id.get(&nc) {
                        if hit < n_ball {
                            self.neighbors[d][s] = hit as i32;
                            self.neighbors[hit][self.geom.opposite[s]] = d as i32;
                        }
                    }
                }
            }
        }
        let mut shells = vec![0usize; max_r + 1];
        for d in 0..n_ball {
            shells[self.rad[d]] += 1;
        }
        (n_ball, shells)
    }

    fn dominant_center_key(&self, center: Vec5) -> Vec5 {
        let e5 = eye5();
        let mut v = center;
        for _ in 0..60 {
            let mut changed = false;
            for i in 0..4 {
                let p = twice_form(&self.geom.g2, &v, &e5[i]);
                if q2_to_f64(p) < -1e-9 {
                    v = mat_vec_q2(&self.geom.stab_refs[i], &v);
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
}

// =================================================================================================
// PART 1: EXACT 4D {3,4,3,4} COXETER PATCH, k = 2 M_pair(zeta_18) & FESHBACH RESONANCE
// =================================================================================================

fn compute_z_1d(lam: C, p: f64) -> C {
    let cos_p = p.cos();
    let w = w_c();
    let w2 = w2_c();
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
        return lam.mul(lam).div(beta);
    }
    let rhs = lam
        .mul(lam)
        .add(alpha.mul(alpha).sub(beta.mul(beta)))
        .div(alpha.mul(lam));
    let disc = rhs.mul(rhs).sub(C::new(4.0, 0.0));
    let r = disc.abs();
    let th = disc.arg() * 0.5;
    let sq = C::new(r.sqrt() * th.cos(), r.sqrt() * th.sin());
    let u1 = rhs.add(sq).scale(0.5);
    let u2 = rhs.sub(sq).scale(0.5);
    let u = if u1.abs() <= u2.abs() { u1 } else { u2 };
    beta.div(C::ONE.sub(alpha.div(lam.mul(u))))
}

fn g0_hat_1d(p: f64, lam: C) -> C {
    let w2 = w2_c();
    let z = compute_z_1d(lam, p);
    w2.div(z.sub(w2))
}

fn solve_bethe_cavity_z12(lam: C, np: usize) -> C {
    let z18_m1 = z18_c().sub(C::ONE);
    let mut h_re = vec![0.0; np];
    let mut h_im = vec![0.0; np];
    let mut avg_r = 0.0;
    let mut avg_i = 0.0;
    for j in 0..np {
        let g = g0_hat_1d((2.0 * PI * (j as f64)) / (np as f64), lam);
        let h = z18_m1.mul(g).scale(1.0 / 12.0);
        h_re[j] = h.re;
        h_im[j] = h.im;
        avg_r += h.re;
        avg_i += h.im;
    }
    let inv_np = 1.0 / (np as f64);
    let mut sig = C::new(avg_r * inv_np, avg_i * inv_np);
    for _ in 0..160 {
        let wr = 1.0 - 11.0 * sig.re;
        let wi = -11.0 * sig.im;
        let mut gr = 0.0;
        let mut gi = 0.0;
        for j in 0..np {
            let inv = C::ONE.div(C::new(wr - h_re[j], wi - h_im[j]));
            gr += inv.re;
            gi += inv.im;
        }
        let inv_g = C::ONE.div(C::new(gr * inv_np, gi * inv_np));
        let next_sig = C::new((1.0 - inv_g.re) / 12.0, -inv_g.im / 12.0);
        let err = next_sig.sub(sig).abs();
        sig = C::new(0.5 * (sig.re + next_sig.re), 0.5 * (sig.im + next_sig.im));
        if err < 1e-13 {
            break;
        }
    }
    C::ONE.div(C::new(1.0 - 12.0 * sig.re, -12.0 * sig.im))
}

struct Part1Result {
    patch_radius: usize,
    patch_docks: usize,
    patch_shell_counts: Vec<usize>,
    patch_wf4_orbits: usize,
    orbit_sym_err: f64,
    mpair_unitarity_err: f64,
    mpair_hop_sq_exact: f64,
    mpair_keep_sq_exact: f64,
    mpair_cross_prob_11: f64,
    mpair_prob_sum_err: f64,
    g0_finite_chain_max_err: f64,
    all_p_gap_sup_t_hat: f64,
    cot_pi_over_18: f64,
    bethe_ne_grid: usize,
    bethe_sum_rule: f64,
    feshbach_peak_e: f64,
    feshbach_peak_rho: f64,
    feshbach_gamma_fwhm: f64,
    feshbach_tau_beats: f64,
    patch_fano_zero_rho: f64,
    patch_peak_rho_1e4: f64,
    patch_peak_rho_1e6: f64,
    coxeter_evolution_steps: usize,
    coxeter_max_norm_err: f64,
    coxeter_dv_max_match_err: f64,
    coxeter_survival_prob: Vec<f64>,
    elapsed_ms: f64,
}

fn run_part1(geom: &D4Geometry, mode: RunMode, threads: usize) -> Part1Result {
    let t0 = Instant::now();
    let z18 = z18_c();
    let z18_m1 = z18.sub(C::ONE);
    let hop = z18_m1.scale(1.0 / 12.0);
    let keep = C::ONE.add(hop);

    // Exact 12x12 M_pair(zeta_18) matrix unitarity check
    let mut mpair = CMat::zero(12);
    for i in 0..12 {
        for j in 0..12 {
            let v = if i == j { keep } else { hop };
            mpair.re[i * 12 + j] = v.re;
            mpair.im[i * 12 + j] = v.im;
        }
    }
    let mpair_unitarity_err = mpair.unitary_err();
    let mpair_hop_sq_exact = hop.abs2();
    let mpair_keep_sq_exact = keep.abs2();
    let mpair_cross_prob_11 = 11.0 * mpair_hop_sq_exact;
    let mpair_prob_sum_err = (mpair_keep_sq_exact + mpair_cross_prob_11 - 1.0).abs();

    // Cross-check closed-form g0_hat_1d(P, lam) against M = 40 finite-chain matrix inversion
    let check_finite_chain = |p: f64, e: f64| -> f64 {
        let m_sites = 40usize;
        let n = 1 + 4 * m_sites;
        let mut re = vec![0.0; n * n];
        let mut im = vec![0.0; n * n];
        let idx = |m: usize, s: usize| -> usize {
            if m == 0 {
                0
            } else {
                1 + 4 * (m - 1) + s
            }
        };
        let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
        let e_neg_p = C::exp_i(-p);
        let e_pos_p = C::exp_i(p);
        let w2 = w2_c();
        re[idx(1, 1) * n] = w2.re;
        im[idx(1, 1) * n] = w2.im;
        for m in 1..=m_sites {
            for s_in in 0..4 {
                let col = idx(m, s_in);
                for s_out in 0..4 {
                    let amp = c_mat[s_out >> 1][s_in >> 1].mul(c_mat[s_out & 1][s_in & 1]);
                    let (row, ph) = match s_out {
                        0 => (idx(m, 0), e_neg_p),
                        3 => (idx(m, 3), e_pos_p),
                        1 => {
                            if m < m_sites {
                                (idx(m + 1, 1), C::ONE)
                            } else {
                                (idx(m_sites, 2), C::ONE)
                            }
                        }
                        _ => {
                            if m > 1 {
                                (idx(m - 1, 2), C::ONE)
                            } else {
                                (0, C::ONE)
                            }
                        }
                    };
                    let v = ph.mul(amp);
                    re[row * n + col] += v.re;
                    im[row * n + col] += v.im;
                }
            }
        }
        let lam = C::exp_i(e).scale(1.15);
        let mut a_re = vec![0.0; n * n];
        let mut a_im = vec![0.0; n * n];
        for i in 0..(n * n) {
            a_re[i] = -re[i];
            a_im[i] = -im[i];
        }
        for i in 0..n {
            a_re[i * n + i] += lam.re;
            a_im[i * n + i] += lam.im;
        }
        let mut b_re = vec![0.0; n];
        let mut b_im = vec![0.0; n];
        for r in 0..n {
            b_re[r] = re[r * n];
            b_im[r] = im[r * n];
        }
        let (xr, xi) = solve_complex_linear(n, &a_re, &a_im, &b_re, &b_im);
        C::new(xr[0], xi[0]).sub(g0_hat_1d(p, lam)).abs()
    };
    let g0_finite_chain_max_err = check_finite_chain(0.0, 1.75)
        .max(check_finite_chain(0.7, 1.75))
        .max(check_finite_chain(0.9, 0.5))
        .max(check_finite_chain(1.2, -2.5));

    // All-P spectral gaps (0, pi/3) and (-pi, -2pi/3)
    let mut all_p_gap_sup_t_hat = f64::NEG_INFINITY;
    let de_grid = [
        1e-6,
        1e-4,
        1e-3,
        0.01,
        0.05,
        0.15,
        0.35,
        0.65,
        0.95,
        PI / 3.0 - 1e-4,
    ];
    for &de in &de_grid {
        for j in 0..=128 {
            let p = (PI * (j as f64)) / 128.0;
            let g1 = g0_hat_1d(p, C::exp_i(de));
            let g2 = g0_hat_1d(p, C::exp_i(-PI + de));
            all_p_gap_sup_t_hat = all_p_gap_sup_t_hat.max(-2.0 * g1.im).max(-2.0 * g2.im);
        }
    }
    let cot_pi_over_18 = 1.0 / (PI / 18.0).tan();

    // Build exact {3,4,3,4} Coxeter ball (B_2 = 481 docks / 6 orbits in smoke, B_3 = 8,857 / 31 in full)
    let patch_radius = match mode {
        RunMode::Smoke => 2,
        RunMode::Full => 3,
    };
    let r_max_geo = 2 * patch_radius;
    let t_cox = 2 * patch_radius;

    let mut graph = CoxeterGraph::new(geom);
    let (patch_docks, patch_shell_counts) = graph.build_ball(patch_radius);

    let mut orbit_key_to_id: HashMap<Vec5, usize> = HashMap::new();
    let mut orbit_members: Vec<Vec<usize>> = Vec::new();
    let mut dock_orbit = vec![0usize; patch_docks];
    for d in 0..patch_docks {
        let ok = graph.dominant_center_key(graph.centers[d]);
        let oid = if let Some(&id) = orbit_key_to_id.get(&ok) {
            id
        } else {
            let id = orbit_members.len();
            orbit_key_to_id.insert(ok, id);
            orbit_members.push(Vec::new());
            id
        };
        dock_orbit[d] = oid;
        orbit_members[oid].push(d);
    }
    let n_orb = orbit_members.len();

    let mut ar_orb: Vec<Vec<f64>> = Vec::with_capacity(r_max_geo);
    let mut orbit_sym_err: f64 = 0.0;
    for r in 1..=r_max_geo {
        let mut mat = vec![0.0; n_orb * n_orb];
        for i in 0..n_orb {
            let rep = orbit_members[i][0];
            let sz_i = orbit_members[i].len() as f64;
            for s in 0..24 {
                let mut cur = rep as i32;
                for _ in 0..r {
                    if cur < 0 || (cur as usize) >= patch_docks {
                        cur = -1;
                        break;
                    }
                    cur = graph.neighbors[cur as usize][s];
                }
                if cur >= 0 && (cur as usize) < patch_docks {
                    let j = dock_orbit[cur as usize];
                    let sz_j = orbit_members[j].len() as f64;
                    mat[j * n_orb + i] += (sz_i / sz_j).sqrt();
                }
            }
        }
        for i in 0..n_orb {
            for j in (i + 1)..n_orb {
                orbit_sym_err = orbit_sym_err.max((mat[i * n_orb + j] - mat[j * n_orb + i]).abs());
            }
        }
        ar_orb.push(mat);
    }

    // Exact B_r patch resolvent evaluator rho_s(E, eps)
    let eval_patch_rho = |e: f64, eps: f64| -> f64 {
        let lam = C::exp_i(e).scale(1.0 + eps);
        let np = 128usize;
        let mut gr_re = vec![0.0; r_max_geo + 1];
        let mut gr_im = vec![0.0; r_max_geo + 1];
        for j in 0..np {
            let p = (2.0 * PI * (j as f64)) / (np as f64);
            let g = g0_hat_1d(p, lam);
            for r in 0..=r_max_geo {
                let c = (p * (r as f64)).cos();
                gr_re[r] += (g.re * c) / (np as f64);
                gr_im[r] += (g.im * c) / (np as f64);
            }
        }
        let mut m_re = vec![0.0; n_orb * n_orb];
        let mut m_im = vec![0.0; n_orb * n_orb];
        let d0 = C::ONE.sub(z18_m1.mul(C::new(gr_re[0], gr_im[0])));
        for i in 0..n_orb {
            m_re[i * n_orb + i] = d0.re;
            m_im[i * n_orb + i] = d0.im;
        }
        for r in 1..=r_max_geo {
            let fac = z18_m1
                .mul(C::new(gr_re[r], gr_im[r]))
                .scale(-1.0 / 12.0);
            let ar = &ar_orb[r - 1];
            for k in 0..(n_orb * n_orb) {
                let a = ar[k];
                if a != 0.0 {
                    m_re[k] += fac.re * a;
                    m_im[k] += fac.im * a;
                }
            }
        }
        let mut b_re = vec![0.0; n_orb];
        let b_im = vec![0.0; n_orb];
        b_re[0] = 1.0;
        let (xr, xi) = solve_complex_linear(n_orb, &m_re, &m_im, &b_re, &b_im);
        let gs = z18.div(z18_m1).mul(C::new(xr[0] - 1.0, xi[0]));
        (gs.re + 0.5) / PI
    };

    let patch_fano_zero_rho = eval_patch_rho(1.609267355, 1e-6);
    let patch_peak_rho_1e4 = eval_patch_rho(1.658, 1e-4);
    let patch_peak_rho_1e6 = eval_patch_rho(1.658, 1e-6);

    // Parallel Z^{*12} Bethe cavity spectral density scan (NE = 240 smoke, 480 full)
    let bethe_ne_grid = match mode {
        RunMode::Smoke => 240usize,
        RunMode::Full => 480usize,
    };
    let bethe_np = match mode {
        RunMode::Smoke => 64usize,
        RunMode::Full => 96usize,
    };
    let n_workers = threads.min(bethe_ne_grid).max(1);
    let chunk = (bethe_ne_grid + n_workers - 1) / n_workers;
    let mut e_grid = vec![0.0; bethe_ne_grid];
    let mut rho_grid = vec![0.0; bethe_ne_grid];

    thread::scope(|s| {
        let mut handles = Vec::new();
        for w in 0..n_workers {
            let start = w * chunk;
            let end = ((w + 1) * chunk).min(bethe_ne_grid);
            if start >= end {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(end - start);
                for i in start..end {
                    let e = -PI + (2.0 * PI * ((i as f64) + 0.5)) / (bethe_ne_grid as f64);
                    let g = solve_bethe_cavity_z12(C::exp_i(e).scale(1.0 + 2e-4), bethe_np);
                    let gs = z18.div(z18_m1).mul(g.sub(C::ONE));
                    let rho = (gs.re + 0.5) / PI;
                    local.push((i, e, rho));
                }
                local
            }));
        }
        for h in handles {
            for (i, e, rho) in h.join().expect("Bethe cavity thread failed") {
                e_grid[i] = e;
                rho_grid[i] = rho;
            }
        }
    });

    let mut bethe_sum_rule = 0.0;
    let mut feshbach_peak_e = 0.0;
    let mut feshbach_peak_rho = 0.0;
    let mut peak_idx = 0usize;
    for i in 0..bethe_ne_grid {
        bethe_sum_rule += (rho_grid[i] * 2.0 * PI) / (bethe_ne_grid as f64);
        if e_grid[i] > 0.0 && rho_grid[i] > feshbach_peak_rho {
            feshbach_peak_rho = rho_grid[i];
            feshbach_peak_e = e_grid[i];
            peak_idx = i;
        }
    }
    let half_max = 0.5 * feshbach_peak_rho;
    // Linearly interpolate left half-maximum crossing rho[i] < half_max <= rho[i + 1]
    let mut fwhm_lo = feshbach_peak_e;
    for i in (0..peak_idx).rev() {
        if rho_grid[i] < half_max {
            let r0 = rho_grid[i];
            let r1 = rho_grid[i + 1];
            let frac = if (r1 - r0).abs() > 1e-15 {
                (half_max - r0) / (r1 - r0)
            } else {
                0.5
            };
            fwhm_lo = e_grid[i] + frac * (e_grid[i + 1] - e_grid[i]);
            break;
        }
    }
    // Linearly interpolate right half-maximum crossing rho[i - 1] >= half_max > rho[i]
    let mut fwhm_hi = feshbach_peak_e;
    for i in (peak_idx + 1)..bethe_ne_grid {
        if rho_grid[i] < half_max {
            let r0 = rho_grid[i - 1];
            let r1 = rho_grid[i];
            let frac = if (r0 - r1).abs() > 1e-15 {
                (r0 - half_max) / (r0 - r1)
            } else {
                0.5
            };
            fwhm_hi = e_grid[i - 1] + frac * (e_grid[i] - e_grid[i - 1]);
            break;
        }
    }
    let feshbach_gamma_fwhm = (fwhm_hi - fwhm_lo).max(1e-9);
    let feshbach_tau_beats = 1.0 / feshbach_gamma_fwhm;

    // Literal 4D {3,4,3,4} Coxeter M_pair evolution (t = 0..t_cox) vs exact orbit Dyson-Volterra
    let w2 = w2_c();
    let hop_w2 = w2.mul(hop);
    let keep_w2 = w2.mul(keep);
    let inv_s12 = 1.0 / (12.0_f64).sqrt();
    let mut st4d: HashMap<(usize, usize, usize, usize), C> = HashMap::new();
    for &(a, b) in &geom.lines {
        st4d.insert((0, a, 0, b), C::new(inv_s12, 0.0));
    }
    let mut cox_amp0 = vec![0.0; t_cox + 1];
    cox_amp0[0] = 1.0;
    let mut coxeter_survival_prob = vec![0.0; t_cox + 1];
    coxeter_survival_prob[0] = 1.0;
    let mut coxeter_max_norm_err: f64 = 0.0;

    let add_pair = |m: &mut HashMap<(usize, usize, usize, usize), C>,
                    d1: usize,
                    s1: usize,
                    d2: usize,
                    s2: usize,
                    v: C| {
        let key = if d1 < d2 || (d1 == d2 && s1 < s2) {
            (d1, s1, d2, s2)
        } else {
            (d2, s2, d1, s1)
        };
        let entry = m.entry(key).or_insert(C::ZERO);
        *entry = entry.add(v);
    };

    for t in 1..=t_cox {
        let mut nxt: HashMap<(usize, usize, usize, usize), C> = HashMap::new();
        for (&(d1, s1, d2, s2), &amp) in &st4d {
            if amp.abs2() < 1e-28 {
                continue;
            }
            if d1 == d2 && geom.opposite[s1] == s2 {
                let cur_l = geom.line_of_slot[s1];
                for l in 0..12 {
                    let (la, lb) = geom.lines[l];
                    let v = amp.mul(if l == cur_l { keep_w2 } else { hop_w2 });
                    let nd1 = graph.step_dock(d1, la);
                    let nd2 = graph.step_dock(d1, lb);
                    add_pair(&mut nxt, nd1, la, nd2, lb, v);
                }
            } else {
                let b1 = [(s1, c_keep()), (geom.opposite[s1], c_cross())];
                let b2 = [(s2, c_keep()), (geom.opposite[s2], c_cross())];
                for &(t1, a1) in &b1 {
                    let nd1 = graph.step_dock(d1, t1);
                    for &(t2, a2) in &b2 {
                        let nd2 = graph.step_dock(d2, t2);
                        let v = amp.mul(a1.mul(a2));
                        add_pair(&mut nxt, nd1, t1, nd2, t2, v);
                    }
                }
            }
        }
        st4d = nxt;
        let mut nrm = 0.0;
        let mut ov = C::ZERO;
        for &amp in st4d.values() {
            nrm += amp.abs2();
        }
        for &(a, b) in &geom.lines {
            if let Some(&v) = st4d.get(&(0, a, 0, b)) {
                ov = ov.add(v.scale(inv_s12));
            }
        }
        coxeter_max_norm_err = coxeter_max_norm_err.max((nrm - 1.0).abs());
        cox_amp0[t] = ov.abs();
        coxeter_survival_prob[t] = ov.abs2();
    }

    // Exact orbit Dyson-Volterra cross-check on t = 0..t_cox
    let mut g0_re = vec![vec![0.0; r_max_geo + 1]; t_cox + 1];
    let mut g0_im = vec![vec![0.0; r_max_geo + 1]; t_cox + 1];
    {
        let np = 32usize;
        let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
        for j in 0..np {
            let p = (2.0 * PI * (j as f64)) / (np as f64);
            let m_lim = t_cox + 2;
            let n = 1 + 4 * m_lim;
            let mut vr = vec![0.0; n];
            let mut vi = vec![0.0; n];
            vr[0] = 1.0;
            let e_neg = C::exp_i(-p);
            let e_pos = C::exp_i(p);
            for t in 1..=t_cox {
                let mut nr = vec![0.0; n];
                let mut ni = vec![0.0; n];
                let v0 = C::new(vr[0], vi[0]).mul(w2);
                nr[2] = v0.re;
                ni[2] = v0.im;
                for m in 1..=t {
                    let base = 1 + 4 * (m - 1);
                    let in_r = [vr[base], vr[base + 1], vr[base + 2], vr[base + 3]];
                    let in_i = [vi[base], vi[base + 1], vi[base + 2], vi[base + 3]];
                    for o in 0..4 {
                        let mut sr = 0.0;
                        let mut si = 0.0;
                        for k in 0..4 {
                            let cc = c_mat[o >> 1][k >> 1].mul(c_mat[o & 1][k & 1]);
                            sr += cc.re * in_r[k] - cc.im * in_i[k];
                            si += cc.re * in_i[k] + cc.im * in_r[k];
                        }
                        match o {
                            0 => {
                                let v = C::new(sr, si).mul(e_neg);
                                nr[base] += v.re;
                                ni[base] += v.im;
                            }
                            3 => {
                                let v = C::new(sr, si).mul(e_pos);
                                nr[base + 3] += v.re;
                                ni[base + 3] += v.im;
                            }
                            1 => {
                                let dst = 1 + 4 * m + 1;
                                nr[dst] += sr;
                                ni[dst] += si;
                            }
                            _ => {
                                let dst = if m > 1 { 1 + 4 * (m - 2) + 2 } else { 0 };
                                nr[dst] += sr;
                                ni[dst] += si;
                            }
                        }
                    }
                }
                vr = nr;
                vi = ni;
                for r in 0..=r_max_geo {
                    let c = (p * (r as f64)).cos();
                    g0_re[t][r] += (vr[0] * c) / (np as f64);
                    g0_im[t][r] += (vi[0] * c) / (np as f64);
                }
            }
        }
    }

    let mut f_orb_re = vec![vec![0.0; n_orb]; t_cox + 1];
    let mut f_orb_im = vec![vec![0.0; n_orb]; t_cox + 1];
    f_orb_re[0][0] = 1.0;

    let add_k_orb = |dt: usize,
                     sc: C,
                     vr: &[f64],
                     vi: &[f64],
                     or: &mut [f64],
                     oi: &mut [f64]| {
        let g0 = sc.mul(C::new(g0_re[dt][0], g0_im[dt][0]));
        for i in 0..n_orb {
            or[i] += g0.re * vr[i] - g0.im * vi[i];
            oi[i] += g0.re * vi[i] + g0.im * vr[i];
        }
        let r_lim = dt.min(r_max_geo);
        for r in 1..=r_lim {
            let gr = sc.mul(C::new(g0_re[dt][r], g0_im[dt][r])).scale(1.0 / 12.0);
            if gr.abs() < 1e-16 {
                continue;
            }
            let mat = &ar_orb[r - 1];
            for i in 0..n_orb {
                let mut sr = 0.0;
                let mut si = 0.0;
                for j in 0..n_orb {
                    let a = mat[i * n_orb + j];
                    if a != 0.0 {
                        sr += a * vr[j];
                        si += a * vi[j];
                    }
                }
                or[i] += gr.re * sr - gr.im * si;
                oi[i] += gr.re * si + gr.im * sr;
            }
        }
    };

    let mut coxeter_dv_max_match_err: f64 = 0.0;
    for t in 1..=t_cox {
        let mut cur_r = vec![0.0; n_orb];
        let mut cur_i = vec![0.0; n_orb];
        add_k_orb(t, z18, &f_orb_re[0], &f_orb_im[0], &mut cur_r, &mut cur_i);
        for tau in 1..t {
            add_k_orb(
                t - tau,
                z18_m1,
                &f_orb_re[tau],
                &f_orb_im[tau],
                &mut cur_r,
                &mut cur_i,
            );
        }
        let dv0 = cur_r[0].hypot(cur_i[0]);
        coxeter_dv_max_match_err = coxeter_dv_max_match_err.max((dv0 - cox_amp0[t]).abs());
        f_orb_re[t] = cur_r;
        f_orb_im[t] = cur_i;
    }

    Part1Result {
        patch_radius,
        patch_docks,
        patch_shell_counts,
        patch_wf4_orbits: n_orb,
        orbit_sym_err,
        mpair_unitarity_err,
        mpair_hop_sq_exact,
        mpair_keep_sq_exact,
        mpair_cross_prob_11,
        mpair_prob_sum_err,
        g0_finite_chain_max_err,
        all_p_gap_sup_t_hat,
        cot_pi_over_18,
        bethe_ne_grid,
        bethe_sum_rule,
        feshbach_peak_e,
        feshbach_peak_rho,
        feshbach_gamma_fwhm,
        feshbach_tau_beats,
        patch_fano_zero_rho,
        patch_peak_rho_1e4,
        patch_peak_rho_1e6,
        coxeter_evolution_steps: t_cox,
        coxeter_max_norm_err,
        coxeter_dv_max_match_err,
        coxeter_survival_prob,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 2: EXACT k = 3 (Sym^3 TRION vs Alt^3, Q = +1) & k = 4 (Q = 0_V, ALL 4 CHIRAL PHI_ODD CLASSES)
// =================================================================================================

fn build_sym_k_even(k_part: usize, m_sites: usize, pair_phase: C) -> (CMat, Vec<Vec<(usize, usize)>>) {
    let canon = |pts: &[(usize, usize)]| -> (Vec<(usize, usize)>, usize) {
        let mut best: Vec<(usize, usize)> = Vec::new();
        let mut sym_count = 0usize;
        for sh in 0..m_sites {
            let mut arr: Vec<(usize, usize)> = pts
                .iter()
                .map(|&(m, s)| ((m + sh) % m_sites, s))
                .collect();
            arr.sort_unstable();
            if best.is_empty() || arr < best {
                best = arr;
                sym_count = 1;
            } else if arr == best {
                sym_count += 1;
            }
        }
        (best, sym_count)
    };

    let mut key_to_idx: HashMap<Vec<(usize, usize)>, usize> = HashMap::new();
    let mut configs: Vec<Vec<(usize, usize)>> = Vec::new();
    let mut sym_counts: Vec<usize> = Vec::new();
    let mut chosen: Vec<usize> = Vec::new();

    fn gen_comb(
        start: usize,
        k_part: usize,
        m_sites: usize,
        chosen: &mut Vec<usize>,
        canon: &dyn Fn(&[(usize, usize)]) -> (Vec<(usize, usize)>, usize),
        key_to_idx: &mut HashMap<Vec<(usize, usize)>, usize>,
        configs: &mut Vec<Vec<(usize, usize)>>,
        sym_counts: &mut Vec<usize>,
    ) {
        if chosen.len() == k_part {
            let pts: Vec<(usize, usize)> = chosen.iter().map(|&c| (c >> 1, c & 1)).collect();
            let (best, sym_c) = canon(&pts);
            if !key_to_idx.contains_key(&best) {
                key_to_idx.insert(best.clone(), configs.len());
                configs.push(best);
                sym_counts.push(sym_c);
            }
            return;
        }
        for c in start..(2 * m_sites) {
            chosen.push(c);
            gen_comb(
                c + 1,
                k_part,
                m_sites,
                chosen,
                canon,
                key_to_idx,
                configs,
                sym_counts,
            );
            chosen.pop();
        }
    }

    gen_comb(
        0,
        k_part,
        m_sites,
        &mut chosen,
        &canon,
        &mut key_to_idx,
        &mut configs,
        &mut sym_counts,
    );

    let dim = configs.len();
    let mut u = CMat::zero(dim);
    let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    for col in 0..dim {
        let pts = &configs[col];
        let mut by_m: Vec<(usize, Vec<usize>)> = Vec::new();
        for &(m, s) in pts {
            if let Some(entry) = by_m.iter_mut().find(|e| e.0 == m) {
                entry.1.push(s);
            } else {
                by_m.push((m, vec![s]));
            }
        }
        let mut branches: Vec<(Vec<(usize, usize)>, C)> = vec![(Vec::new(), C::ONE)];
        for (m, spins) in by_m {
            if spins.len() == 2 {
                for b in &mut branches {
                    b.0.push((m, 0));
                    b.0.push((m, 1));
                    b.1 = b.1.mul(pair_phase);
                }
            } else {
                let s_in = spins[0];
                let mut nb = Vec::with_capacity(branches.len() * 2);
                for (bpts, bamp) in branches {
                    let mut p0 = bpts.clone();
                    p0.push((m, 0));
                    nb.push((p0, bamp.mul(c_mat[0][s_in])));
                    let mut p1 = bpts;
                    p1.push((m, 1));
                    nb.push((p1, bamp.mul(c_mat[1][s_in])));
                }
                branches = nb;
            }
        }
        for (bpts, bamp) in branches {
            let shifted: Vec<(usize, usize)> = bpts
                .into_iter()
                .map(|(m, s)| (if s == 0 { m } else { (m + m_sites - 1) % m_sites }, s))
                .collect();
            let (best, _) = canon(&shifted);
            if let Some(&row) = key_to_idx.get(&best) {
                let orb_scale = ((sym_counts[row] as f64) / (sym_counts[col] as f64)).sqrt();
                let val = bamp.scale(orb_scale);
                u.re[row * dim + col] += val.re;
                u.im[row * dim + col] += val.im;
            }
        }
    }
    (u, configs)
}

fn build_alt3_even(m_sites: usize) -> CMat {
    let canon_alt = |pts: [(usize, usize); 3]| -> ([(usize, usize); 3], f64) {
        let mut best: Option<[(usize, usize); 3]> = None;
        let mut best_sign = 1.0;
        for sh in 0..m_sites {
            let mut arr = [
                ((pts[0].0 + sh) % m_sites, pts[0].1),
                ((pts[1].0 + sh) % m_sites, pts[1].1),
                ((pts[2].0 + sh) % m_sites, pts[2].1),
            ];
            let mut sgn = 1.0;
            if arr[0] > arr[1] {
                arr.swap(0, 1);
                sgn = -sgn;
            }
            if arr[1] > arr[2] {
                arr.swap(1, 2);
                sgn = -sgn;
            }
            if arr[0] > arr[1] {
                arr.swap(0, 1);
                sgn = -sgn;
            }
            if best.is_none() || arr < best.unwrap() {
                best = Some(arr);
                best_sign = sgn;
            }
        }
        (best.unwrap(), best_sign)
    };

    let mut key_to_idx: HashMap<[(usize, usize); 3], usize> = HashMap::new();
    let mut configs: Vec<[(usize, usize); 3]> = Vec::new();
    let total = 2 * m_sites;
    for a in 0..total {
        for b in (a + 1)..total {
            for c in (b + 1)..total {
                let (best, _) = canon_alt([(a >> 1, a & 1), (b >> 1, b & 1), (c >> 1, c & 1)]);
                if !key_to_idx.contains_key(&best) {
                    key_to_idx.insert(best, configs.len());
                    configs.push(best);
                }
            }
        }
    }
    let dim = configs.len();
    let mut u = CMat::zero(dim);
    let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    let w = w_c();
    for col in 0..dim {
        let pts = configs[col];
        let mut by_m: Vec<(usize, Vec<usize>)> = Vec::new();
        for (i, &(m, _)) in pts.iter().enumerate() {
            if let Some(e) = by_m.iter_mut().find(|x| x.0 == m) {
                e.1.push(i);
            } else {
                by_m.push((m, vec![i]));
            }
        }
        let mut branches: Vec<([(usize, usize); 3], C)> = vec![(pts, C::ONE)];
        for (m, idxs) in by_m {
            if idxs.len() == 2 {
                for b in &mut branches {
                    b.1 = b.1.mul(w);
                }
            } else {
                let i = idxs[0];
                let s_in = pts[i].1;
                let mut nb = Vec::with_capacity(branches.len() * 2);
                for (bpts, bamp) in branches {
                    let mut p0 = bpts;
                    p0[i] = (m, 0);
                    nb.push((p0, bamp.mul(c_mat[0][s_in])));
                    let mut p1 = bpts;
                    p1[i] = (m, 1);
                    nb.push((p1, bamp.mul(c_mat[1][s_in])));
                }
                branches = nb;
            }
        }
        for (bpts, bamp) in branches {
            let shifted = [
                (
                    if bpts[0].1 == 0 {
                        bpts[0].0
                    } else {
                        (bpts[0].0 + m_sites - 1) % m_sites
                    },
                    bpts[0].1,
                ),
                (
                    if bpts[1].1 == 0 {
                        bpts[1].0
                    } else {
                        (bpts[1].0 + m_sites - 1) % m_sites
                    },
                    bpts[1].1,
                ),
                (
                    if bpts[2].1 == 0 {
                        bpts[2].0
                    } else {
                        (bpts[2].0 + m_sites - 1) % m_sites
                    },
                    bpts[2].1,
                ),
            ];
            let (best, sgn) = canon_alt(shifted);
            let row = key_to_idx[&best];
            let val = bamp.scale(sgn);
            u.re[row * dim + col] += val.re;
            u.im[row * dim + col] += val.im;
        }
    }
    u
}

// 1D finite-ring longitudinal P-odd current audit for k = 3 Q = +1 (+, +, -)
struct K3Q1Row {
    l: usize,
    dim: usize,
    p: f64,
    unitarity_err: f64,
    w_j_0: f64,
    min_abs_e_j: f64,
    quad_scale_l2_e: f64,
    pi_long_static: f64,
}

fn run_k3_q1(l_ring: usize, p: f64) -> K3Q1Row {
    let key_of = |sn: usize, x1: usize, s1: usize, x2: usize, s2: usize| -> [usize; 5] {
        if x2 < x1 || (x2 == x1 && s2 < s1) {
            [sn, x2, s2, x1, s1]
        } else {
            [sn, x1, s1, x2, s2]
        }
    };
    let mut configs: Vec<[usize; 5]> = Vec::new();
    let mut idx_map: HashMap<[usize; 5], usize> = HashMap::new();
    let s_tot = 2 * l_ring;
    for sn in 0..2 {
        for a in 0..s_tot {
            if a == sn {
                continue;
            }
            for b in (a + 1)..s_tot {
                if b == sn {
                    continue;
                }
                let k = key_of(sn, a >> 1, a & 1, b >> 1, b & 1);
                idx_map.insert(k, configs.len());
                configs.push(k);
            }
        }
    }
    let dim = configs.len();
    let mut u = CMat::zero(dim);
    let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    let w = w_c();
    let neg_w = C::new(-w.re, -w.im);
    let w2 = w2_c();

    for col in 0..dim {
        let [sn, x1, s1, x2, s2] = configs[col];
        let pts = [(0usize, sn, 0usize), (x1, s1, 1), (x2, s2, 2)];
        let mut by_x: Vec<(usize, Vec<(usize, usize, usize)>)> = Vec::new();
        for &pt in &pts {
            if let Some(e) = by_x.iter_mut().find(|v| v.0 == pt.0) {
                e.1.push(pt);
            } else {
                by_x.push((pt.0, vec![pt]));
            }
        }
        let mut branches: Vec<(Vec<(usize, usize, usize)>, C)> = vec![(Vec::new(), C::ONE)];
        for (x, list) in by_x {
            if list.len() == 1 {
                let (_, s_in, id) = list[0];
                let mut nb = Vec::with_capacity(branches.len() * 2);
                for (bps, bamp) in branches {
                    let mut p0 = bps.clone();
                    p0.push((x, 0, id));
                    nb.push((p0, bamp.mul(c_mat[0][s_in])));
                    let mut p1 = bps;
                    p1.push((x, 1, id));
                    nb.push((p1, bamp.mul(c_mat[1][s_in])));
                }
                branches = nb;
            } else {
                let pa = list[0];
                let pb = list[1];
                if (pa.2 == 0) != (pb.2 == 0) {
                    for b in &mut branches {
                        b.0.push((x, pb.1, pa.2));
                        b.0.push((x, pa.1, pb.2));
                        b.1 = b.1.mul(neg_w);
                    }
                } else {
                    for b in &mut branches {
                        b.0.push(pa);
                        b.0.push(pb);
                        b.1 = b.1.mul(w2);
                    }
                }
            }
        }
        for (bps, bamp) in branches {
            let mut nx0 = 0;
            let mut ns0 = 0;
            let mut nx1 = 0;
            let mut ns1 = 0;
            let mut nx2 = 0;
            let mut ns2 = 0;
            for (x, s, id) in bps {
                let nx = if s == 0 {
                    (x + 1) % l_ring
                } else {
                    (x + l_ring - 1) % l_ring
                };
                match id {
                    0 => {
                        nx0 = nx;
                        ns0 = s;
                    }
                    1 => {
                        nx1 = nx;
                        ns1 = s;
                    }
                    _ => {
                        nx2 = nx;
                        ns2 = s;
                    }
                }
            }
            let ph = C::exp_i(-p * if ns0 == 0 { 1.0 } else { -1.0 });
            let val = ph.mul(bamp);
            let k = key_of(
                ns0,
                (nx1 + l_ring - nx0) % l_ring,
                ns1,
                (nx2 + l_ring - nx0) % l_ring,
                ns2,
            );
            let row = idx_map[&k];
            u.re[row * dim + col] += val.re;
            u.im[row * dim + col] += val.im;
        }
    }

    let unitarity_err = u.unitary_err();
    let eig = unitary_eigen(&u);
    assert!(eig.max_res < 1e-10, "k3 Q=+1 eigen residual too large");
    let i_a = idx_map[&key_of(0, 0, 1, 1, 0)];
    let i_b = idx_map[&key_of(1, 0, 0, l_ring - 1, 1)];
    let mut w_j_0 = 0.0;
    let mut min_abs_e_j = f64::INFINITY;
    let mut pi_long_static = 0.0;
    for col in 0..dim {
        let e = eig.phases[col];
        let ov_r = FRAC_1_SQRT_2 * (eig.vecs.re[i_a * dim + col] - eig.vecs.re[i_b * dim + col]);
        let ov_i = FRAC_1_SQRT_2 * (-eig.vecs.im[i_a * dim + col] + eig.vecs.im[i_b * dim + col]);
        let wt = ov_r * ov_r + ov_i * ov_i;
        if e.abs() < 1e-4 {
            w_j_0 += wt;
        } else {
            let denom = 2.0 * (1.0 - e.cos());
            if denom > 1e-12 {
                pi_long_static += wt / denom;
            }
            if wt > 1e-4 && e.abs() < min_abs_e_j {
                min_abs_e_j = e.abs();
            }
        }
    }
    K3Q1Row {
        l: l_ring,
        dim,
        p,
        unitarity_err,
        w_j_0,
        min_abs_e_j,
        quad_scale_l2_e: ((l_ring * l_ring) as f64) * min_abs_e_j,
        pi_long_static,
    }
}

// 1D finite-ring longitudinal P-odd current audit for k = 4 Q = 0_V (+, +, -, -)
struct K4NeutralRow {
    l: usize,
    dim: usize,
    p: f64,
    unitarity_err: f64,
    w_j_0: f64,
    min_abs_e_j: f64,
    max_ipr: f64,
    pi_long_static: f64,
}

fn run_k4_neutral(l_ring: usize, p: f64) -> K4NeutralRow {
    let shift_slot = |c: usize, sh: usize| -> usize { (((c >> 1) + sh) % l_ring) * 2 + (c & 1) };
    let canon = |p0: usize, p1: usize, n0: usize, n1: usize| -> ([usize; 4], usize) {
        let mut best: Option<[usize; 4]> = None;
        let mut best_sh = 0usize;
        for sh in 0..l_ring {
            let mut a0 = shift_slot(p0, sh);
            let mut a1 = shift_slot(p1, sh);
            if a0 > a1 {
                std::mem::swap(&mut a0, &mut a1);
            }
            let mut b0 = shift_slot(n0, sh);
            let mut b1 = shift_slot(n1, sh);
            if b0 > b1 {
                std::mem::swap(&mut b0, &mut b1);
            }
            let cand = [a0, a1, b0, b1];
            if best.is_none() || cand < best.unwrap() {
                best = Some(cand);
                best_sh = sh;
            }
        }
        (best.unwrap(), best_sh)
    };

    let mut idx_map: HashMap<[usize; 4], usize> = HashMap::new();
    let mut configs: Vec<[usize; 4]> = Vec::new();
    let s_tot = 2 * l_ring;
    for p0 in 0..s_tot {
        for p1 in (p0 + 1)..s_tot {
            for n0 in 0..s_tot {
                if n0 == p0 || n0 == p1 {
                    continue;
                }
                for n1 in (n0 + 1)..s_tot {
                    if n1 == p0 || n1 == p1 {
                        continue;
                    }
                    let (vals, _) = canon(p0, p1, n0, n1);
                    if !idx_map.contains_key(&vals) {
                        idx_map.insert(vals, configs.len());
                        configs.push(vals);
                    }
                }
            }
        }
    }
    let dim = configs.len();
    let mut u = CMat::zero(dim);
    let c_mat = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    let w = w_c();
    let neg_w = C::new(-w.re, -w.im);
    let w2 = w2_c();

    for col in 0..dim {
        let [p0, p1, n0, n1] = configs[col];
        let pts = [
            (p0 >> 1, p0 & 1, 1i32),
            (p1 >> 1, p1 & 1, 1),
            (n0 >> 1, n0 & 1, -1),
            (n1 >> 1, n1 & 1, -1),
        ];
        let mut by_x: Vec<(usize, Vec<(usize, usize, i32)>)> = Vec::new();
        for &pt in &pts {
            if let Some(e) = by_x.iter_mut().find(|v| v.0 == pt.0) {
                e.1.push(pt);
            } else {
                by_x.push((pt.0, vec![pt]));
            }
        }
        let mut branches: Vec<(Vec<(usize, usize, i32)>, C)> = vec![(Vec::new(), C::ONE)];
        for (x, list) in by_x {
            if list.len() == 1 {
                let (_, s_in, t) = list[0];
                let mut nb = Vec::with_capacity(branches.len() * 2);
                for (bps, bamp) in branches {
                    let mut c0 = bps.clone();
                    c0.push((x, 0, t));
                    nb.push((c0, bamp.mul(c_mat[0][s_in])));
                    let mut c1 = bps;
                    c1.push((x, 1, t));
                    nb.push((c1, bamp.mul(c_mat[1][s_in])));
                }
                branches = nb;
            } else {
                let pa = list[0];
                let pb = list[1];
                if pa.2 != pb.2 {
                    for b in &mut branches {
                        b.0.push((x, pb.1, pa.2));
                        b.0.push((x, pa.1, pb.2));
                        b.1 = b.1.mul(neg_w);
                    }
                } else {
                    for b in &mut branches {
                        b.0.push(pa);
                        b.0.push(pb);
                        b.1 = b.1.mul(w2);
                    }
                }
            }
        }
        for (bps, bamp) in branches {
            let mut ps_p = Vec::with_capacity(2);
            let mut ps_n = Vec::with_capacity(2);
            for (x, s, t) in bps {
                let nx = if s == 0 {
                    (x + 1) % l_ring
                } else {
                    (x + l_ring - 1) % l_ring
                };
                let code = 2 * nx + s;
                if t > 0 {
                    ps_p.push(code);
                } else {
                    ps_n.push(code);
                }
            }
            let (vals, sh) = canon(ps_p[0], ps_p[1], ps_n[0], ps_n[1]);
            let ph = C::exp_i(p * (sh as f64));
            let val = ph.mul(bamp);
            let row = idx_map[&vals];
            u.re[row * dim + col] += val.re;
            u.im[row * dim + col] += val.im;
        }
    }

    let unitarity_err = u.unitary_err();
    let eig = unitary_eigen(&u);
    assert!(eig.max_res < 1e-10, "k4 Q=0_V eigen residual too large");
    let i_a = idx_map[&canon(0, 2, 1, 3).0];
    let i_b = idx_map[&canon(1, s_tot - 1, 0, s_tot - 2).0];
    let mut w_j_0 = 0.0;
    let mut min_abs_e_j = f64::INFINITY;
    let mut max_ipr: f64 = 0.0;
    let mut pi_long_static = 0.0;
    for col in 0..dim {
        let e = eig.phases[col];
        let mut ipr = 0.0;
        for r in 0..dim {
            let pr = eig.vecs.re[r * dim + col];
            let pi = eig.vecs.im[r * dim + col];
            let p2 = pr * pr + pi * pi;
            ipr += p2 * p2;
        }
        max_ipr = max_ipr.max(ipr);
        let ov_r = FRAC_1_SQRT_2 * (eig.vecs.re[i_a * dim + col] - eig.vecs.re[i_b * dim + col]);
        let ov_i = FRAC_1_SQRT_2 * (-eig.vecs.im[i_a * dim + col] + eig.vecs.im[i_b * dim + col]);
        let wt = ov_r * ov_r + ov_i * ov_i;
        if e.abs() < 1e-4 {
            w_j_0 += wt;
        } else {
            let denom = 2.0 * (1.0 - e.cos());
            if denom > 1e-12 {
                pi_long_static += wt / denom;
            }
            if wt > 1e-4 && e.abs() < min_abs_e_j {
                min_abs_e_j = e.abs();
            }
        }
    }
    K4NeutralRow {
        l: l_ring,
        dim,
        p,
        unitarity_err,
        w_j_0,
        min_abs_e_j,
        max_ipr,
        pi_long_static,
    }
}

struct Chiral4LineClassResult {
    label: String,
    lines: [usize; 4],
    tones: [i32; 4],
    active_masks: usize,
    unitarity_err: f64,
    min_det_abs: f64,
    min_det_e: f64,
    surv_on_16: f64,
    surv_off_16: f64,
    surv_on_32: f64,
    trap_boost_16: f64,
}

struct Part2Result {
    wf4_order: usize,
    trion_m_max: usize,
    trion_unitarity_err: f64,
    trion_e_exact: f64,
    trion_e_measured: f64,
    trion_e_err: f64,
    trion_ipr_exact: f64,
    trion_ipr_measured: f64,
    trion_ipr_err: f64,
    trion_p_pair_exact: f64,
    trion_p_pair_measured: f64,
    trion_p_pair_err: f64,
    trion_p_far: f64,
    alt3_max_unitarity_err: f64,
    alt3_max_iprs: Vec<f64>,
    k3_q1_rows: Vec<K3Q1Row>,
    k4_q0_l5_p0: K4NeutralRow,
    k4_q0_l5_p1: K4NeutralRow,
    chiral_max_unitarity_err: f64,
    chiral_4line_classes: Vec<Chiral4LineClassResult>,
    c4_t_sum_base: usize,
    c4_t_sum_ref: usize,
    c4_min_det_abs_tref: f64,
    c4_min_det_trunc_delta: f64,
    k4_q0_rho_j0_eps1e3: f64,
    k4_q0_rho_j0_eps1e4: f64,
    k4_q0_rho_j0_off: f64,
    k4_q0_mirror_rho_pos: f64,
    k4_q0_mirror_rho_neg: f64,
    k4_q0_mirror_split_ratio: f64,
    k4_sym4_bic_m: usize,
    k4_sym4_bic_unitarity_err: f64,
    k4_sym4_bic_e_cand: f64,
    k4_sym4_bic_e_measured: f64,
    k4_sym4_bic_res: f64,
    k4_sym4_bic_ipr: f64,
    elapsed_ms: f64,
}

fn build_g4_at_e_trunc(
    gd_re: &[f64],
    gd_im: &[f64],
    go_re: &[f64],
    go_im: &[f64],
    e: f64,
    eps: f64,
    t_lim: usize,
) -> CMat {
    let mut ch_re = [0.0; 5];
    let mut ch_im = [0.0; 5];
    let mut t = 2usize;
    while t <= t_lim {
        let z_pow = if eps > 0.0 {
            C::exp_i(-e * (t as f64)).scale((-eps * (t as f64)).exp())
        } else {
            C::exp_i(-e * (t as f64))
        };
        let d = C::new(gd_re[t], gd_im[t]);
        let o = C::new(go_re[t], go_im[t]);
        for h in 0..=4 {
            let mut p = z_pow;
            for _ in 0..(4 - h) {
                p = p.mul(d);
            }
            for _ in 0..h {
                p = p.mul(o);
            }
            ch_re[h] += p.re;
            ch_im[h] += p.im;
        }
        t += 2;
    }
    let mut g0 = CMat::zero(16);
    for r in 0..16usize {
        for c in 0..16usize {
            let h = (r ^ c).count_ones() as usize;
            g0.re[r * 16 + c] = ch_re[h];
            g0.im[r * 16 + c] = ch_im[h];
        }
    }
    g0
}

fn run_part2(geom: &D4Geometry, wf4: &WF4Group, mode: RunMode) -> Part2Result {
    let t0 = Instant::now();
    let w2 = w2_c();

    // 2A. Exact k = 3 Sym^3 Trion (M = 7 smoke, M = 10 full) vs Alt^3 negative control
    let trion_m_max = match mode {
        RunMode::Smoke => 7usize,
        RunMode::Full => 10usize,
    };
    let (u_sym3, cfg_sym3) = build_sym_k_even(3, trion_m_max, w2);
    let trion_unitarity_err = u_sym3.unitary_err();
    let eig_sym3 = unitary_eigen(&u_sym3);
    assert!(eig_sym3.max_res < 1e-10, "Sym^3 trion eigen residual too large");

    let dim3 = u_sym3.n;
    let mut best_col = 0usize;
    let mut best_ipr = 0.0;
    for col in 0..dim3 {
        let mut ipr = 0.0;
        for r in 0..dim3 {
            let p = eig_sym3.vecs.re[r * dim3 + col].powi(2)
                + eig_sym3.vecs.im[r * dim3 + col].powi(2);
            ipr += p * p;
        }
        if ipr > best_ipr {
            best_ipr = ipr;
            best_col = col;
        }
    }
    let mut trion_p_pair_measured = 0.0;
    let mut trion_p_far = 0.0;
    let max_d_trion = trion_m_max / 2;
    for r in 0..dim3 {
        let p = eig_sym3.vecs.re[r * dim3 + best_col].powi(2)
            + eig_sym3.vecs.im[r * dim3 + best_col].powi(2);
        let cfg = &cfg_sym3[r];
        if cfg[0].0 == cfg[1].0 || cfg[1].0 == cfg[2].0 || cfg[0].0 == cfg[2].0 {
            trion_p_pair_measured += p;
        }
        let d_m = |a: usize, b: usize| -> usize {
            let diff = a.abs_diff(b);
            diff.min(trion_m_max - diff)
        };
        let diam = d_m(cfg[0].0, cfg[1].0)
            .max(d_m(cfg[1].0, cfg[2].0))
            .max(d_m(cfg[0].0, cfg[2].0));
        if diam == max_d_trion {
            trion_p_far += p;
        }
    }
    let trion_e_exact = ((-3.0 * SQRT3) / 14.0).atan2(-13.0 / 14.0);
    let trion_e_measured = eig_sym3.phases[best_col];
    let trion_e_err = (trion_e_measured - trion_e_exact).abs();
    let trion_ipr_exact = 9.0 / 32.0;
    let trion_ipr_err = (best_ipr - trion_ipr_exact).abs();
    let trion_p_pair_exact = 6.0 / 7.0;
    let trion_p_pair_err = (trion_p_pair_measured - trion_p_pair_exact).abs();

    // Free-fermion Alt^3 negative control
    let alt_ms: Vec<usize> = match mode {
        RunMode::Smoke => vec![5, 7],
        RunMode::Full => vec![5, 7, 10],
    };
    let mut alt3_max_unitarity_err: f64 = 0.0;
    let mut alt3_max_iprs = Vec::with_capacity(alt_ms.len());
    for &m_alt in &alt_ms {
        let u_alt = build_alt3_even(m_alt);
        alt3_max_unitarity_err = alt3_max_unitarity_err.max(u_alt.unitary_err());
        let eig_alt = unitary_eigen(&u_alt);
        let d_a = u_alt.n;
        let mut m_ipr: f64 = 0.0;
        for col in 0..d_a {
            let mut ipr = 0.0;
            for r in 0..d_a {
                let p = eig_alt.vecs.re[r * d_a + col].powi(2)
                    + eig_alt.vecs.im[r * d_a + col].powi(2);
                ipr += p * p;
            }
            m_ipr = m_ipr.max(ipr);
        }
        alt3_max_iprs.push(m_ipr);
    }

    // 1D finite-ring longitudinal P-odd current audit for k = 3 Q = +1 (+, +, -) on odd L
    let q1_ls: Vec<usize> = match mode {
        RunMode::Smoke => vec![5, 7],
        RunMode::Full => vec![5, 7, 9],
    };
    let mut k3_q1_rows = Vec::new();
    for &l_ring in &q1_ls {
        k3_q1_rows.push(run_k3_q1(l_ring, 0.0));
        k3_q1_rows.push(run_k3_q1(l_ring, (2.0 * PI) / (l_ring as f64)));
    }

    // 1D finite-ring longitudinal P-odd current audit for k = 4 Q = 0_V (+, +, -, -) on L = 5
    let k4_q0_l5_p0 = run_k4_neutral(5, 0.0);
    let k4_q0_l5_p1 = run_k4_neutral(5, (2.0 * PI) / 5.0);

    // 2B. Infinite-volume 4D {3,4,3,4} k = 4 chiral Phi_odd 16x16 resolvent across ALL 4 chiral 4-line classes
    let t_sum = match mode {
        RunMode::Smoke => 180usize,
        RunMode::Full => 300usize,
    };
    let t_sum_ref = match mode {
        RunMode::Smoke => 360usize,
        RunMode::Full => 600usize,
    };
    let mut gd_re = vec![0.0; t_sum_ref + 1];
    let mut gd_im = vec![0.0; t_sum_ref + 1];
    let mut go_re = vec![0.0; t_sum_ref + 1];
    let mut go_im = vec![0.0; t_sum_ref + 1];
    {
        let half = t_sum_ref + 2;
        let len = 2 * half + 1;
        let mut r0 = vec![0.0; len];
        let mut i0 = vec![0.0; len];
        let mut r1 = vec![0.0; len];
        let mut i1 = vec![0.0; len];
        r0[half] = 1.0;
        gd_re[0] = 1.0;
        let ck = c_keep();
        let cc = c_cross();
        for t in 1..=t_sum_ref {
            let mut nr0 = vec![0.0; len];
            let mut ni0 = vec![0.0; len];
            let mut nr1 = vec![0.0; len];
            let mut ni1 = vec![0.0; len];
            for x in (half + 1 - t)..=(half + t - 1) {
                let a0r = r0[x];
                let a0i = i0[x];
                let a1r = r1[x];
                let a1i = i1[x];
                if a0r == 0.0 && a0i == 0.0 && a1r == 0.0 && a1i == 0.0 {
                    continue;
                }
                let o0r = ck.re * a0r - ck.im * a0i + cc.re * a1r - cc.im * a1i;
                let o0i = ck.re * a0i + ck.im * a0r + cc.re * a1i + cc.im * a1r;
                let o1r = cc.re * a0r - cc.im * a0i + ck.re * a1r - ck.im * a1i;
                let o1i = cc.re * a0i + cc.im * a0r + ck.re * a1i + ck.im * a1r;
                nr0[x + 1] += o0r;
                ni0[x + 1] += o0i;
                nr1[x - 1] += o1r;
                ni1[x - 1] += o1i;
            }
            r0 = nr0;
            i0 = ni0;
            r1 = nr1;
            i1 = ni1;
            gd_re[t] = r0[half];
            gd_im[t] = i0[half];
            go_re[t] = r1[half];
            go_im[t] = i1[half];
        }
    }

    let z6 = z6_c();
    let w = w_c();
    let z6_pow = [
        C::ONE,
        z6,
        w,
        C::new(-1.0, 0.0),
        C::new(-z6.re, -z6.im),
        C::new(-w.re, -w.im),
    ];
    let c1 = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    let mut c4 = CMat::zero(16);
    let mut c4_dag = CMat::zero(16);
    for r in 0..16 {
        for c in 0..16 {
            let mut amp = C::ONE;
            for j in 0..4 {
                amp = amp.mul(c1[(r >> j) & 1][(c >> j) & 1]);
            }
            c4.re[r * 16 + c] = amp.re;
            c4.im[r * 16 + c] = amp.im;
            c4_dag.re[c * 16 + r] = amp.re;
            c4_dag.im[c * 16 + r] = -amp.im;
        }
    }

    let build_g4_at_e = |e: f64, eps: f64| -> CMat {
        build_g4_at_e_trunc(&gd_re, &gd_im, &go_re, &go_im, e, eps, t_sum)
    };

    let n_e_grid = match mode {
        RunMode::Smoke => 72usize,
        RunMode::Full => 144usize,
    };
    let g4_grid: Vec<CMat> = (0..n_e_grid)
        .map(|ie| build_g4_at_e(-PI + (2.0 * PI * (ie as f64)) / (n_e_grid as f64), 0.0))
        .collect();
    let mut g4_t: Vec<CMat> = Vec::with_capacity(33);
    for t in 0..=32 {
        let mut m = CMat::zero(16);
        let d = C::new(gd_re[t], gd_im[t]);
        let o = C::new(go_re[t], go_im[t]);
        if d.abs() > 1e-16 || o.abs() > 1e-16 {
            for r in 0..16 {
                for c in 0..16 {
                    let mut amp = C::ONE;
                    for j in 0..4 {
                        amp = amp.mul(if ((r >> j) & 1) == ((c >> j) & 1) {
                            d
                        } else {
                            o
                        });
                    }
                    m.re[r * 16 + c] = amp.re;
                    m.im[r * 16 + c] = amp.im;
                }
            }
        }
        g4_t.push(m);
    }

    let build_m_chiral = |lines4: [usize; 4],
                          tones4: [i32; 4],
                          sigma: i32,
                          cache: &mut HashMap<u32, i32>|
     -> (CMat, [i32; 16], usize) {
        let mut phi = CMat::zero(16);
        let mut chis = [0i32; 16];
        let mut active = 0usize;
        for mask in 0..16 {
            let mut codes = [0u32; 4];
            for j in 0..4 {
                let (la, lb) = geom.lines[lines4[j]];
                let slot = if ((mask >> j) & 1) == 0 { la } else { lb };
                codes[j] = ((slot as u32) << 1) + if tones4[j] < 0 { 1 } else { 0 };
            }
            let ch = chiral4_sign(codes[0], codes[1], codes[2], codes[3], wf4, cache);
            chis[mask] = ch;
            if ch != 0 {
                active += 1;
            }
            let mod6 = (sigma * ch).rem_euclid(6) as usize;
            phi.re[mask * 16 + mask] = z6_pow[mod6].re;
            phi.im[mask * 16 + mask] = z6_pow[mod6].im;
        }
        let m = c4_dag.mul(&phi.mul(&c4.mul(&phi)));
        (m, chis, active)
    };

    let specs: [(&str, [usize; 4], [i32; 4]); 4] = [
        ("C1_Q4_0_1_2_5", [0, 1, 2, 5], [1, 1, 1, 1]),
        ("C2_Q0V_0_1_6_10", [0, 1, 6, 10], [1, 1, -1, -1]),
        ("C3_Q0V_0_1_2_4", [0, 1, 2, 4], [1, -1, 1, -1]),
        ("C4_Q4_0_1_2_8_FULL16", [0, 1, 2, 8], [1, 1, 1, 1]),
    ];

    let g4_grid_ref = &g4_grid;
    let g4_t_ref = &g4_t;
    let build_m_ref = &build_m_chiral;
    let build_g4_ref = &build_g4_at_e;

    let chiral_4line_classes: Vec<Chiral4LineClassResult> = thread::scope(|s| {
        let mut handles = Vec::new();
        for &(label, lines4, tones4) in &specs {
            handles.push(s.spawn(move || {
                let mut local_cache: HashMap<u32, i32> = HashMap::new();
                let (m_pos, chis, active) = build_m_ref(lines4, tones4, 1, &mut local_cache);
                let uni_err = m_pos.unitary_err();
                let mut v_mat = m_pos.clone();
                for i in 0..16 {
                    v_mat.re[i * 16 + i] -= 1.0;
                }
                let eval_det = |g0: &CMat| -> f64 {
                    let gv = g0.mul(&v_mat);
                    let mut a = CMat::zero(16);
                    for k in 0..256 {
                        a.re[k] = -gv.re[k];
                        a.im[k] = -gv.im[k];
                    }
                    for i in 0..16 {
                        a.re[i * 16 + i] += 1.0;
                    }
                    det_complex(&a).abs()
                };
                let mut min_det = f64::INFINITY;
                let mut min_e = 0.0;
                for ie in 0..n_e_grid {
                    let d_abs = eval_det(&g4_grid_ref[ie]);
                    if d_abs < min_det {
                        min_det = d_abs;
                        min_e = -PI + (2.0 * PI * (ie as f64)) / (n_e_grid as f64);
                    }
                }
                let step = (2.0 * PI) / (n_e_grid as f64);
                for k in -12..=12 {
                    let e = min_e + (step * (k as f64)) / 12.0;
                    let d_abs = eval_det(&build_g4_ref(e, 0.0));
                    if d_abs < min_det {
                        min_det = d_abs;
                        min_e = e;
                    }
                }
                // Exact 16x16 Dyson-Volterra survival P_0(t) up to t = 32
                let mut f_t: Vec<CMat> = Vec::with_capacity(33);
                f_t.push(CMat::eye(16));
                for t in 1..=32 {
                    let mut cur = g4_t_ref[t].mul(&m_pos);
                    for tau in 1..t {
                        let term = g4_t_ref[t - tau].mul(&v_mat.mul(&f_t[tau]));
                        for k in 0..256 {
                            cur.re[k] += term.re[k];
                            cur.im[k] += term.im[k];
                        }
                    }
                    f_t.push(cur);
                }
                let chi_idx = chis
                    .iter()
                    .position(|&x| x > 0)
                    .expect("chiral class must have positive chi mask");
                let surv = |arr: &[CMat], t: usize| -> f64 {
                    let mut acc = 0.0;
                    for r in 0..16 {
                        acc += arr[t].re[r * 16 + chi_idx].powi(2)
                            + arr[t].im[r * 16 + chi_idx].powi(2);
                    }
                    acc
                };
                let surv_on_16 = surv(&f_t, 16);
                let surv_off_16 = surv(g4_t_ref, 16);
                let surv_on_32 = surv(&f_t, 32);
                Chiral4LineClassResult {
                    label: label.to_string(),
                    lines: lines4,
                    tones: tones4,
                    active_masks: active,
                    unitarity_err: uni_err,
                    min_det_abs: min_det,
                    min_det_e: min_e,
                    surv_on_16,
                    surv_off_16,
                    surv_on_32,
                    trap_boost_16: surv_on_16 / surv_off_16,
                }
            }));
        }
        handles
            .into_iter()
            .map(|h| h.join().expect("chiral class thread failed"))
            .collect()
    });

    let chiral_max_unitarity_err = chiral_4line_classes
        .iter()
        .map(|c| c.unitarity_err)
        .fold(0.0_f64, f64::max);

    // C4 min_det_abs stability check at 2x longer return-series cutoff t_sum_ref (360 smoke / 600 full)
    let mut cache_c4: HashMap<u32, i32> = HashMap::new();
    let (m_c4, _, _) = build_m_chiral(specs[3].1, specs[3].2, 1, &mut cache_c4);
    let mut v_c4 = m_c4.clone();
    for i in 0..16 {
        v_c4.re[i * 16 + i] -= 1.0;
    }
    let c4_base_min_e = chiral_4line_classes[3].min_det_e;
    let c4_base_min_det = chiral_4line_classes[3].min_det_abs;
    let step_c4 = (2.0 * PI) / (n_e_grid as f64);
    let mut c4_min_det_abs_tref = f64::INFINITY;
    for k in -12..=12 {
        let e = c4_base_min_e + (step_c4 * (k as f64)) / 12.0;
        let g0 = build_g4_at_e_trunc(&gd_re, &gd_im, &go_re, &go_im, e, 0.0, t_sum_ref);
        let gv = g0.mul(&v_c4);
        let mut a = CMat::zero(16);
        for idx in 0..256 {
            a.re[idx] = -gv.re[idx];
            a.im[idx] = -gv.im[idx];
        }
        for i in 0..16 {
            a.re[i * 16 + i] += 1.0;
        }
        c4_min_det_abs_tref = c4_min_det_abs_tref.min(det_complex(&a).abs());
    }
    let c4_min_det_trunc_delta = (c4_min_det_abs_tref - c4_base_min_det).abs();

    // Q = 0_V vector-current spectral density rho_J(0) and P-mirror splitting
    let lines_q0 = [0usize, 1, 6, 10];
    let tones_q0 = [1i32, 1, -1, -1];
    let mut cache_q0: HashMap<u32, i32> = HashMap::new();
    let (m_q0_pos, chis_q0, _) = build_m_chiral(lines_q0, tones_q0, 1, &mut cache_q0);
    let (m_q0_neg, _, _) = build_m_chiral(lines_q0, tones_q0, -1, &mut cache_q0);
    let (m_q0_off, _, _) = build_m_chiral(lines_q0, tones_q0, 0, &mut cache_q0);

    let mut j_vec = [0.0; 16];
    let mut j_n2 = 0.0;
    for mask in 0..16 {
        let mut j0 = 0.0;
        for j in 0..4 {
            let (la, lb) = geom.lines[lines_q0[j]];
            let slot = if ((mask >> j) & 1) == 0 { la } else { lb };
            j0 += (tones_q0[j] as f64) * (geom.roots[slot][0] as f64);
        }
        j_vec[mask] = j0;
        j_n2 += j0 * j0;
    }
    let inv_jn = 1.0 / j_n2.sqrt();
    for v in &mut j_vec {
        *v *= inv_jn;
    }
    let chi_idx_q0 = chis_q0.iter().position(|&x| x > 0).unwrap();
    let mut v_chi = [0.0; 16];
    v_chi[chi_idx_q0] = 1.0;

    let eval_rho16 = |e: f64, m: &CMat, v_re: &[f64; 16], eps: f64| -> f64 {
        let g0 = build_g4_at_e(e, eps);
        let mut v_mat = m.clone();
        for i in 0..16 {
            v_mat.re[i * 16 + i] -= 1.0;
        }
        let gv = g0.mul(&v_mat);
        let gm = g0.mul(m);
        let mut a = CMat::zero(16);
        for k in 0..256 {
            a.re[k] = -gv.re[k];
            a.im[k] = -gv.im[k];
        }
        for i in 0..16 {
            a.re[i * 16 + i] += 1.0;
        }
        let mut b_r = [0.0; 16];
        let mut b_i = [0.0; 16];
        for r in 0..16 {
            for c in 0..16 {
                b_r[r] += gm.re[r * 16 + c] * v_re[c];
                b_i[r] += gm.im[r * 16 + c] * v_re[c];
            }
        }
        let (xr, _) = solve_complex_linear(16, &a.re, &a.im, &b_r, &b_i);
        let mut dot = 0.0;
        for i in 0..16 {
            dot += v_re[i] * xr[i];
        }
        (dot + 0.5) / PI
    };

    let k4_q0_rho_j0_eps1e3 = eval_rho16(0.0, &m_q0_pos, &j_vec, 1e-3);
    let k4_q0_rho_j0_eps1e4 = eval_rho16(0.0, &m_q0_pos, &j_vec, 1e-4);
    let k4_q0_rho_j0_off = eval_rho16(0.0, &m_q0_off, &j_vec, 1e-4);
    let k4_q0_mirror_rho_pos = eval_rho16(0.0, &m_q0_pos, &v_chi, 1e-4);
    let k4_q0_mirror_rho_neg = eval_rho16(0.0, &m_q0_neg, &v_chi, 1e-4);
    let k4_q0_mirror_split_ratio = k4_q0_mirror_rho_neg / k4_q0_mirror_rho_pos;

    // k = 4 Sym^4 single-line numerical BIC candidate (separate from chiral 4-line states)
    let k4_sym4_bic_m = match mode {
        RunMode::Smoke => 6usize,
        RunMode::Full => 8usize,
    };
    let k4_sym4_bic_e_cand = ((-39.0 * SQRT3) / 98.0).atan2(71.0 / 98.0);
    let (u_sym4, _) = build_sym_k_even(4, k4_sym4_bic_m, w2);
    let k4_sym4_bic_unitarity_err = u_sym4.unitary_err();
    let ref4 = shift_invert_refine(&u_sym4, k4_sym4_bic_e_cand, 5);

    Part2Result {
        wf4_order: wf4.elements.len(),
        trion_m_max,
        trion_unitarity_err,
        trion_e_exact,
        trion_e_measured,
        trion_e_err,
        trion_ipr_exact,
        trion_ipr_measured: best_ipr,
        trion_ipr_err,
        trion_p_pair_exact,
        trion_p_pair_measured,
        trion_p_pair_err,
        trion_p_far,
        alt3_max_unitarity_err,
        alt3_max_iprs,
        k3_q1_rows,
        k4_q0_l5_p0,
        k4_q0_l5_p1,
        chiral_max_unitarity_err,
        chiral_4line_classes,
        c4_t_sum_base: t_sum,
        c4_t_sum_ref: t_sum_ref,
        c4_min_det_abs_tref,
        c4_min_det_trunc_delta,
        k4_q0_rho_j0_eps1e3,
        k4_q0_rho_j0_eps1e4,
        k4_q0_rho_j0_off,
        k4_q0_mirror_rho_pos,
        k4_q0_mirror_rho_neg,
        k4_q0_mirror_split_ratio,
        k4_sym4_bic_m,
        k4_sym4_bic_unitarity_err,
        k4_sym4_bic_e_cand,
        k4_sym4_bic_e_measured: ref4.e,
        k4_sym4_bic_res: ref4.res,
        k4_sym4_bic_ipr: ref4.ipr,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// PART 3: COUPLED MULTI-LINE D_4 TRANSVERSE RESPONSE Pi_T(q), 1D FINITE-RING LONGITUDINAL AUDITS
//         & SEPARATE GF(3) PLAQUETTE QCA vs LINEARIZED CONTINUOUS U(1) 3D LATTICE MAXWELL CONTROLS
// =================================================================================================

#[derive(Clone, Copy)]
enum StarMode {
    BareNeutralK,
    BareIdenticalMPair,
    FreeControl,
}

fn step_mat_vec(m: &CMat, vr: &[f64], vi: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let n = m.n;
    let mut or = vec![0.0; n];
    let mut oi = vec![0.0; n];
    for r in 0..n {
        let mut sr = 0.0;
        let mut si = 0.0;
        for c in 0..n {
            sr += m.re[r * n + c] * vr[c] - m.im[r * n + c] * vi[c];
            si += m.re[r * n + c] * vi[c] + m.im[r * n + c] * vr[c];
        }
        or[r] = sr;
        oi[r] = si;
    }
    (or, oi)
}

fn mat_max_diff(a: &CMat, b: &CMat) -> f64 {
    assert_eq!(a.n, b.n);
    let mut max_d: f64 = 0.0;
    for i in 0..(a.n * a.n) {
        max_d = max_d.max((a.re[i] - b.re[i]).hypot(a.im[i] - b.im[i]));
    }
    max_d
}

fn build_coupled_star_u2(
    d_lines: usize,
    l_ring: usize,
    line_momenta: &[f64],
    mode: StarMode,
) -> CMat {
    let per_line = 4 * l_ring - 2;
    let dim = d_lines * per_line;
    let idx_of = |line: usize, r: usize, s1: usize, s2: usize| -> usize {
        let rm = r % l_ring;
        let base = line * per_line;
        if rm == 0 {
            if s1 == 0 && s2 == 1 {
                base
            } else {
                base + 1
            }
        } else {
            base + 2 + 4 * (rm - 1) + (s1 * 2 + s2)
        }
    };

    let mut l_mat = CMat::zero(dim);
    let w = w_c();
    let neg_w = C::new(-w.re, -w.im);
    let w2 = w2_c();
    let hop = z18_c().sub(C::ONE).scale(1.0 / (d_lines as f64));
    let keep = C::ONE.add(hop);

    for l in 0..d_lines {
        let c0 = idx_of(l, 0, 0, 1);
        let c1 = idx_of(l, 0, 1, 0);
        match mode {
            StarMode::BareNeutralK => {
                l_mat.re[c1 * dim + c0] = neg_w.re;
                l_mat.im[c1 * dim + c0] = neg_w.im;
                l_mat.re[c0 * dim + c1] = neg_w.re;
                l_mat.im[c0 * dim + c1] = neg_w.im;
            }
            StarMode::FreeControl => {
                l_mat.re[c0 * dim + c0] = w.re;
                l_mat.im[c0 * dim + c0] = w.im;
                l_mat.re[c1 * dim + c1] = w.re;
                l_mat.im[c1 * dim + c1] = w.im;
            }
            StarMode::BareIdenticalMPair => {
                for lp in 0..d_lines {
                    let r0 = idx_of(lp, 0, 0, 1);
                    let r1 = idx_of(lp, 0, 1, 0);
                    let ms = w2.mul(if lp == l { keep } else { hop });
                    let ma = if lp == l { w } else { C::ZERO };
                    let d_val = ms.add(ma).scale(0.5);
                    let o_val = ms.sub(ma).scale(0.5);
                    l_mat.re[r0 * dim + c0] = d_val.re;
                    l_mat.im[r0 * dim + c0] = d_val.im;
                    l_mat.re[r1 * dim + c0] = o_val.re;
                    l_mat.im[r1 * dim + c0] = o_val.im;
                    l_mat.re[r0 * dim + c1] = o_val.re;
                    l_mat.im[r0 * dim + c1] = o_val.im;
                    l_mat.re[r1 * dim + c1] = d_val.re;
                    l_mat.im[r1 * dim + c1] = d_val.im;
                }
            }
        }
    }

    let c2 = [[c_keep(), c_cross()], [c_cross(), c_keep()]];
    for l in 0..d_lines {
        for r in 1..l_ring {
            for s1 in 0..2 {
                for s2 in 0..2 {
                    let col = idx_of(l, r, s1, s2);
                    for t1 in 0..2 {
                        for t2 in 0..2 {
                            let row = idx_of(l, r, t1, t2);
                            let v = c2[t1][s1].mul(c2[t2][s2]);
                            l_mat.re[row * dim + col] = v.re;
                            l_mat.im[row * dim + col] = v.im;
                        }
                    }
                }
            }
        }
    }

    let mut s_mat = CMat::zero(dim);
    for l in 0..d_lines {
        let pl = line_momenta[l];
        for r in 0..l_ring {
            for s1 in 0..2 {
                for s2 in 0..2 {
                    if r == 0 && s1 == s2 {
                        continue;
                    }
                    let col = idx_of(l, r, s1, s2);
                    let d1: isize = if s1 == 0 { 1 } else { -1 };
                    let d2: isize = if s2 == 0 { 1 } else { -1 };
                    let r_next = ((r as isize + d1 - d2).rem_euclid(l_ring as isize)) as usize;
                    let row = idx_of(l, r_next, s1, s2);
                    let ph = C::exp_i(-pl * (d2 as f64));
                    s_mat.re[row * dim + col] = ph.re;
                    s_mat.im[row * dim + col] = ph.im;
                }
            }
        }
    }
    s_mat.mul(&l_mat)
}

// Multi-line coupled 12-line D_4 star transverse current-current response Pi_T(q) at small q
struct BarePiTRow {
    sector: String,
    l_star: usize,
    q: f64,
    w_t_0: f64,
    pi_t_static: f64,
    min_active_e: f64,
}

// 1D finite-ring longitudinal P-odd current audit (W_J(0) = 0 with finite-size 1/L^2 spacing)
struct LongitudinalRingRow {
    sector: String,
    l: usize,
    p_long: f64,
    w_j_0: f64,
    pi_long_static: f64,
    finite_size_min_e: f64,
    l2_scaled_e: f64,
}

// Discrete GF(3) (Z_3) covariant plaquette QCA control (gapped topological/confined phase in 3+1D)
struct Gf3PlaquetteAudit {
    dim: usize,
    unitarity_err: f64,
    gauss_comm_err: f64,
    reversal_err: f64,
    transverse_prob_t1: f64,
    transverse_prob_t2: f64,
    transverse_prob_max: f64,
}

fn run_gf3_plaquette_control(rev_steps: usize) -> Gf3PlaquetteAudit {
    const N_LINK: usize = 81;
    const POW3: [usize; 4] = [1, 3, 9, 27];
    const DIM1: usize = 8 * N_LINK;
    let w3 = C::exp_i((2.0 * PI) / 3.0);
    let w3c = w3.conj();

    let get_e = |link: usize, edge: usize| -> usize { (link / POW3[edge]) % 3 };
    let shift_e = |link: usize, edge: usize, delta: usize| -> usize {
        let cur = (link / POW3[edge]) % 3;
        let nxt = (cur + delta) % 3;
        link + nxt * POW3[edge] - cur * POW3[edge]
    };
    let idx1 = |v: usize, s: usize, l: usize| -> usize { (v * 2 + s) * N_LINK + l };

    let apply_coin = |re: &mut [f64], im: &mut [f64], inv: bool| {
        let sgn = if inv { -1.0 } else { 1.0 };
        let cc = 0.5;
        let cs = SQRT3 * 0.5;
        for v in 0..4 {
            for l in 0..N_LINK {
                let i0 = idx1(v, 0, l);
                let i1 = idx1(v, 1, l);
                let r0 = re[i0];
                let m0 = im[i0];
                let r1 = re[i1];
                let m1 = im[i1];
                re[i0] = cc * r0 - sgn * cs * r1;
                im[i0] = cc * m0 - sgn * cs * m1;
                re[i1] = sgn * cs * r0 + cc * r1;
                im[i1] = sgn * cs * m0 + cc * m1;
            }
        }
    };

    let apply_hop_edge = |re: &mut [f64], im: &mut [f64], edge: usize, inv: bool| {
        let s = edge & 1;
        let v0 = edge;
        let v1 = (edge + 1) & 3;
        let ca = HOP_ALPHA_GF3.cos();
        let sa = if inv {
            HOP_ALPHA_GF3.sin()
        } else {
            -HOP_ALPHA_GF3.sin()
        };
        for l in 0..N_LINK {
            let l2 = shift_e(l, edge, 2);
            let i0 = idx1(v0, s, l);
            let i1 = idx1(v1, s, l2);
            let r0 = re[i0];
            let m0 = im[i0];
            let r1 = re[i1];
            let m1 = im[i1];
            re[i0] = ca * r0 - sa * m1;
            im[i0] = ca * m0 + sa * r1;
            re[i1] = ca * r1 - sa * m0;
            im[i1] = ca * m1 + sa * r0;
        }
    };

    let apply_ub = |re: &mut [f64], im: &mut [f64], inv: bool| {
        let beta = if inv { -B_BETA_GF3 } else { B_BETA_GF3 };
        let e0 = C::exp_i(2.0 * beta);
        let e1 = C::exp_i(-beta);
        let d0 = e0.add(e1.scale(2.0)).scale(1.0 / 3.0);
        let d1 = e0.sub(e1).scale(1.0 / 3.0);
        let mut tmp_r = [0.0; N_LINK];
        let mut tmp_i = [0.0; N_LINK];
        for ms in 0..8 {
            let base = ms * N_LINK;
            for l in 0..N_LINK {
                let lp = shift_e(shift_e(shift_e(shift_e(l, 0, 1), 1, 1), 2, 1), 3, 1);
                let lm = shift_e(shift_e(shift_e(shift_e(l, 0, 2), 1, 2), 2, 2), 3, 2);
                let a0 = C::new(re[base + l], im[base + l]);
                let ap = C::new(re[base + lp], im[base + lp]);
                let am = C::new(re[base + lm], im[base + lm]);
                let s = d0.mul(a0).add(d1.mul(ap.add(am)));
                tmp_r[l] = s.re;
                tmp_i[l] = s.im;
            }
            re[base..(base + N_LINK)].copy_from_slice(&tmp_r);
            im[base..(base + N_LINK)].copy_from_slice(&tmp_i);
        }
    };

    let apply_ue = |re: &mut [f64], im: &mut [f64], inv: bool| {
        let g = if inv { E_GAMMA_GF3 } else { -E_GAMMA_GF3 };
        for l in 0..N_LINK {
            let mut e2 = 0usize;
            for e in 0..4 {
                if get_e(l, e) != 0 {
                    e2 += 1;
                }
            }
            let ph = C::exp_i(g * (e2 as f64));
            for ms in 0..8 {
                let i = ms * N_LINK + l;
                let r = re[i];
                let m = im[i];
                re[i] = ph.re * r - ph.im * m;
                im[i] = ph.re * m + ph.im * r;
            }
        }
    };

    let apply_u_qed = |re: &mut [f64], im: &mut [f64], inv: bool| {
        if !inv {
            apply_coin(re, im, false);
            for e in 0..4 {
                apply_hop_edge(re, im, e, false);
            }
            apply_ub(re, im, false);
            apply_ue(re, im, false);
        } else {
            apply_ue(re, im, true);
            apply_ub(re, im, true);
            for e in (0..4).rev() {
                apply_hop_edge(re, im, e, true);
            }
            apply_coin(re, im, true);
        }
    };

    let apply_gauss = |re: &mut [f64], im: &mut [f64], v: usize| {
        let e_out = v;
        let e_in = (v + 3) & 3;
        for pos in 0..4 {
            let qv = if pos == v { 1usize } else { 0usize };
            for s in 0..2 {
                for l in 0..N_LINK {
                    let g = (get_e(l, e_out) + 6 - get_e(l, e_in) - qv) % 3;
                    if g == 0 {
                        continue;
                    }
                    let ph = if g == 1 { w3 } else { w3c };
                    let i = idx1(pos, s, l);
                    let r = re[i];
                    let m = im[i];
                    re[i] = ph.re * r - ph.im * m;
                    im[i] = ph.re * m + ph.im * r;
                }
            }
        }
    };

    // Full 648-basis-vector unitarity & local Gauss-law commutation audit
    let mut unitarity_err: f64 = 0.0;
    let mut gauss_comm_err: f64 = 0.0;
    let mut buf_r = vec![0.0; DIM1];
    let mut buf_i = vec![0.0; DIM1];
    let mut buf2_r = vec![0.0; DIM1];
    let mut buf2_i = vec![0.0; DIM1];

    for b in 0..DIM1 {
        buf_r.fill(0.0);
        buf_i.fill(0.0);
        buf_r[b] = 1.0;
        apply_u_qed(&mut buf_r, &mut buf_i, false);
        apply_u_qed(&mut buf_r, &mut buf_i, true);
        let mut err2 = 0.0;
        for i in 0..DIM1 {
            let dr = buf_r[i] - if i == b { 1.0 } else { 0.0 };
            let di = buf_i[i];
            err2 += dr * dr + di * di;
        }
        unitarity_err = unitarity_err.max(err2.sqrt());

        for v in 0..4 {
            buf_r.fill(0.0);
            buf_i.fill(0.0);
            buf_r[b] = 1.0;
            apply_gauss(&mut buf_r, &mut buf_i, v);
            apply_u_qed(&mut buf_r, &mut buf_i, false);

            buf2_r.fill(0.0);
            buf2_i.fill(0.0);
            buf2_r[b] = 1.0;
            apply_u_qed(&mut buf2_r, &mut buf2_i, false);
            apply_gauss(&mut buf2_r, &mut buf2_i, v);

            let mut c2 = 0.0;
            for i in 0..DIM1 {
                let dr = buf_r[i] - buf2_r[i];
                let di = buf_i[i] - buf2_i[i];
                c2 += dr * dr + di * di;
            }
            gauss_comm_err = gauss_comm_err.max(c2.sqrt());
        }
    }

    // Single-particle transverse plaquette transport starting from |v = 0, s = 0, E = (0,0,0,0)>
    buf_r.fill(0.0);
    buf_i.fill(0.0);
    buf_r[idx1(0, 0, 0)] = 1.0;
    let mut transverse_prob_t1 = 0.0;
    let mut transverse_prob_t2 = 0.0;
    let mut transverse_prob_max: f64 = 0.0;
    for t in 1..=rev_steps {
        apply_u_qed(&mut buf_r, &mut buf_i, false);
        let mut p_v2 = 0.0;
        let mut p_v3 = 0.0;
        for s in 0..2 {
            for l in 0..N_LINK {
                let i2 = idx1(2, s, l);
                p_v2 += buf_r[i2] * buf_r[i2] + buf_i[i2] * buf_i[i2];
                let i3 = idx1(3, s, l);
                p_v3 += buf_r[i3] * buf_r[i3] + buf_i[i3] * buf_i[i3];
            }
        }
        if t == 1 {
            transverse_prob_t1 = p_v3 + p_v2;
        }
        if t == 2 {
            transverse_prob_t2 = p_v2;
        }
        transverse_prob_max = transverse_prob_max.max(p_v2);
    }
    for _ in 0..rev_steps {
        apply_u_qed(&mut buf_r, &mut buf_i, true);
    }
    let mut rev2 = 0.0;
    let init_i = idx1(0, 0, 0);
    for i in 0..DIM1 {
        let dr = buf_r[i] - if i == init_i { 1.0 } else { 0.0 };
        let di = buf_i[i];
        rev2 += dr * dr + di * di;
    }

    Gf3PlaquetteAudit {
        dim: DIM1,
        unitarity_err,
        gauss_comm_err,
        reversal_err: rev2.sqrt(),
        transverse_prob_t1,
        transverse_prob_t2,
        transverse_prob_max,
    }
}

// Linearized continuous U(1) 3D lattice Maxwell curl-curl operator
// K(q) = |q_hat|^2 I_3 - q_hat q_hat^dag (distinct from the discrete GF(3) plaquette QCA above,
// whose 3+1D bulk lies in a gapped topological or confined phase).
fn maxwell_curl_curl(qx: f64, qy: f64, qz: f64) -> (CMat, [C; 3], f64) {
    let q_hat = [
        C::ONE.sub(C::exp_i(-qx)),
        C::ONE.sub(C::exp_i(-qy)),
        C::ONE.sub(C::exp_i(-qz)),
    ];
    let q_hat_sq = q_hat[0].abs2() + q_hat[1].abs2() + q_hat[2].abs2();
    let mut k = CMat::zero(3);
    for i in 0..3 {
        for j in 0..3 {
            let prod = q_hat[i].mul(q_hat[j].conj());
            k.re[i * 3 + j] = (if i == j { q_hat_sq } else { 0.0 }) - prod.re;
            k.im[i * 3 + j] = -prod.im;
        }
    }
    (k, q_hat, q_hat_sq)
}

struct Part3Result {
    bare_k2_1mm_free_diff_max: f64,
    bare_k2_transverse_disp_drift_max: f64,
    bare_k2_w_t_0_max: f64,
    bare_k2_w_2pi3_l11: f64,
    bare_3d_star_unitarity_err: f64,
    bare_4d_d4_star_unitarity_err: f64,
    bare_4d_d4_w_t_0_max: f64,
    bare_4d_d4_min_gap_pole: f64,
    bare_pi_t_response: Vec<BarePiTRow>,
    bare_1d_longitudinal_ring_audits: Vec<LongitudinalRingRow>,
    gf3_plaquette: Gf3PlaquetteAudit,
    u1_maxwell_bz_n: usize,
    u1_maxwell_max_long_eig: f64,
    u1_maxwell_max_div_curl_err: f64,
    u1_maxwell_max_trans_split: f64,
    u1_maxwell_c_1_100: f64,
    u1_maxwell_c_1_110: f64,
    u1_maxwell_c_1_111: f64,
    u1_maxwell_linear_dispersion_rel_err: f64,
    tier_c_disclosure: String,
    elapsed_ms: f64,
}

fn run_part3(
    geom: &D4Geometry,
    part2: &Part2Result,
    mode: RunMode,
    threads: usize,
) -> Part3Result {
    let t0 = Instant::now();

    // 3A-1: Exact 1-line k = 2 1^{--} K-cancellation, flat inter-band W(2pi/3), and W_J(0) = 0
    let l_k2_list: Vec<usize> = match mode {
        RunMode::Smoke => vec![5, 7, 11],
        RunMode::Full => vec![3, 5, 7, 9, 11, 13],
    };
    let mut bare_k2_1mm_free_diff_max: f64 = 0.0;
    let mut bare_k2_transverse_disp_drift_max: f64 = 0.0;
    let mut bare_k2_w_t_0_max: f64 = 0.0;
    let mut bare_k2_w_2pi3_l11 = 0.0;
    let mut bare_k2_pi_long_l11 = 0.0;
    let mut bare_k2_min_e_l11 = f64::INFINITY;

    for &l_ring in &l_k2_list {
        let u_bare_q0 = build_coupled_star_u2(1, l_ring, &[0.0], StarMode::BareNeutralK);
        let u_free = build_coupled_star_u2(1, l_ring, &[0.0], StarMode::FreeControl);
        let dim = u_bare_q0.n;
        let mut v_br = vec![0.0; dim];
        let mut v_bi = vec![0.0; dim];
        v_br[0] = FRAC_1_SQRT_2;
        v_br[1] = -FRAC_1_SQRT_2;
        let mut v_fr = v_br.clone();
        let mut v_fi = v_bi.clone();
        for _ in 0..6 {
            let nb = step_mat_vec(&u_bare_q0, &v_br, &v_bi);
            v_br = nb.0;
            v_bi = nb.1;
            let nf = step_mat_vec(&u_free, &v_fr, &v_fi);
            v_fr = nf.0;
            v_fi = nf.1;
            for i in 0..dim {
                bare_k2_1mm_free_diff_max =
                    bare_k2_1mm_free_diff_max.max((v_br[i] - v_fr[i]).hypot(v_bi[i] - v_fi[i]));
            }
        }

        let eig = unitary_eigen(&u_bare_q0);
        let mut w0 = 0.0;
        let mut w_2pi3 = 0.0;
        let mut pi_s = 0.0;
        let mut min_e = f64::INFINITY;
        for col in 0..dim {
            let e = eig.phases[col];
            let sr = FRAC_1_SQRT_2 * (eig.vecs.re[col] - eig.vecs.re[dim + col]);
            let si = FRAC_1_SQRT_2 * (-eig.vecs.im[col] + eig.vecs.im[dim + col]);
            let wt = sr * sr + si * si;
            if e.abs() < 1e-4 {
                w0 += wt;
            } else {
                let denom = 2.0 * (1.0 - e.cos());
                if denom > 1e-12 {
                    pi_s += wt / denom;
                }
                if wt > 1e-6 && e.abs() < min_e {
                    min_e = e.abs();
                }
            }
            if (e - (2.0 * PI) / 3.0).abs() < 1e-4 {
                w_2pi3 += wt;
            }
        }
        bare_k2_w_t_0_max = bare_k2_w_t_0_max.max(w0);
        if l_ring == 11 {
            bare_k2_w_2pi3_l11 = w_2pi3;
            bare_k2_pi_long_l11 = pi_s;
            bare_k2_min_e_l11 = min_e;
        }
    }

    // 3A-2: Genuine multi-line coupled star transverse dispersion drift (q = 0 vs q = (2*pi/L, 0, ...))
    // across BOTH 3D 3-line star (d_lines = 3) and 4D D_4 12-line star (d_lines = 12), for BOTH
    // BareNeutralK and BareIdenticalMPair (with non-tautological operator-difference assertion).
    let mut bare_3d_star_unitarity_err: f64 = 0.0;
    let l3_list: Vec<usize> = match mode {
        RunMode::Smoke => vec![3, 5],
        RunMode::Full => vec![3, 5, 7],
    };
    for &l_ring in &l3_list {
        let qx = (2.0 * PI) / (l_ring as f64);
        let per_line = 4 * l_ring - 2;
        for &star_mode in &[StarMode::BareNeutralK, StarMode::BareIdenticalMPair] {
            let u_q0 = build_coupled_star_u2(3, l_ring, &[0.0, 0.0, 0.0], star_mode);
            let u_qx = build_coupled_star_u2(3, l_ring, &[qx, 0.0, 0.0], star_mode);
            bare_3d_star_unitarity_err = bare_3d_star_unitarity_err
                .max(u_q0.unitary_err())
                .max(u_qx.unitary_err());
            assert!(
                mat_max_diff(&u_q0, &u_qx) > 0.1,
                "3-line coupled star U(q=0) vs U(q=qx) must genuinely differ"
            );
            let dim = u_q0.n;
            let mut v0r = vec![0.0; dim];
            let mut v0i = vec![0.0; dim];
            // Transverse P-odd (1^{--}) vector current supported on transverse lines l = 1, 2
            for l in 1..3 {
                v0r[l * per_line] = 0.5;
                v0r[l * per_line + 1] = -0.5;
            }
            let mut vxr = v0r.clone();
            let mut vxi = v0i.clone();
            for _ in 0..6 {
                let n0 = step_mat_vec(&u_q0, &v0r, &v0i);
                v0r = n0.0;
                v0i = n0.1;
                let nx = step_mat_vec(&u_qx, &vxr, &vxi);
                vxr = nx.0;
                vxi = nx.1;
                for i in 0..dim {
                    bare_k2_transverse_disp_drift_max = bare_k2_transverse_disp_drift_max
                        .max((v0r[i] - vxr[i]).hypot(v0i[i] - vxi[i]));
                }
                // Longitudinal line l = 0 must receive zero leakage from transverse P-odd current
                for i in 0..per_line {
                    bare_k2_transverse_disp_drift_max =
                        bare_k2_transverse_disp_drift_max.max(vxr[i].hypot(vxi[i]));
                }
            }
        }
    }

    let d4_transverse_lines: Vec<usize> = geom
        .pos_roots
        .iter()
        .enumerate()
        .filter_map(|(i, r)| if r[0] == 0 { Some(i) } else { None })
        .collect();
    let d4_longitudinal_lines: Vec<usize> = geom
        .pos_roots
        .iter()
        .enumerate()
        .filter_map(|(i, r)| if r[0] != 0 { Some(i) } else { None })
        .collect();
    assert_eq!(d4_transverse_lines.len(), 6);
    assert_eq!(d4_longitudinal_lines.len(), 6);

    let l4_list: Vec<usize> = match mode {
        RunMode::Smoke => vec![3],
        RunMode::Full => vec![3, 5],
    };
    let mut bare_4d_d4_star_unitarity_err: f64 = 0.0;
    let mut bare_4d_d4_w_t_0_max: f64 = 0.0;
    let mut bare_4d_d4_min_gap_pole = f64::INFINITY;
    let mut bare_4d_d4_min_nonzero_e = f64::INFINITY;

    for &l_ring in &l4_list {
        let q0 = (2.0 * PI) / (l_ring as f64);
        let line_p_zero = [0.0_f64; 12];
        let line_p: Vec<f64> = geom.pos_roots.iter().map(|r| q0 * (r[0] as f64)).collect();
        let per_line = 4 * l_ring - 2;
        let amp = 1.0 / (12.0_f64).sqrt();

        // Check genuine 12-line D_4 transverse dispersion drift for BOTH BareNeutralK and BareIdenticalMPair
        for &star_mode in &[StarMode::BareNeutralK, StarMode::BareIdenticalMPair] {
            let u4_q0 = build_coupled_star_u2(12, l_ring, &line_p_zero, star_mode);
            let u4_qx = build_coupled_star_u2(12, l_ring, &line_p, star_mode);
            assert!(
                mat_max_diff(&u4_q0, &u4_qx) > 0.1,
                "12-line D_4 star U(q=0) vs U(q=q0) must genuinely differ"
            );
            let dim = u4_q0.n;
            let mut v0r = vec![0.0; dim];
            let mut v0i = vec![0.0; dim];
            for &l in &d4_transverse_lines {
                v0r[l * per_line] = amp;
                v0r[l * per_line + 1] = -amp;
            }
            let mut vxr = v0r.clone();
            let mut vxi = v0i.clone();
            for _ in 0..6 {
                let n0 = step_mat_vec(&u4_q0, &v0r, &v0i);
                v0r = n0.0;
                v0i = n0.1;
                let nx = step_mat_vec(&u4_qx, &vxr, &vxi);
                vxr = nx.0;
                vxi = nx.1;
                for i in 0..dim {
                    bare_k2_transverse_disp_drift_max = bare_k2_transverse_disp_drift_max
                        .max((v0r[i] - vxr[i]).hypot(v0i[i] - vxi[i]));
                }
                for &ll in &d4_longitudinal_lines {
                    let base = ll * per_line;
                    for off in 0..per_line {
                        bare_k2_transverse_disp_drift_max = bare_k2_transverse_disp_drift_max
                            .max(vxr[base + off].hypot(vxi[base + off]));
                    }
                }
            }
        }

        // Coupled 12-line D_4 M_pair(zeta_18) star spectral audit at q = (2*pi/L, 0, 0, 0)
        let u4 = build_coupled_star_u2(12, l_ring, &line_p, StarMode::BareIdenticalMPair);
        bare_4d_d4_star_unitarity_err = bare_4d_d4_star_unitarity_err.max(u4.unitary_err());
        let eig4 = unitary_eigen(&u4);
        assert!(eig4.max_res < 1e-10, "4D D_4 coupled star eigen residual too large");
        let dim = u4.n;
        let mut p_r = vec![0.0; dim];
        for &l in &d4_transverse_lines {
            p_r[l * per_line] = amp;
            p_r[l * per_line + 1] = amp;
        }
        let mut w0 = 0.0;
        for col in 0..dim {
            let e = eig4.phases[col];
            let mut sr = 0.0;
            let mut si = 0.0;
            for r in 0..dim {
                if p_r[r] != 0.0 {
                    sr += eig4.vecs.re[r * dim + col] * p_r[r];
                    si -= eig4.vecs.im[r * dim + col] * p_r[r];
                }
            }
            let wt = sr * sr + si * si;
            if e.abs() < 1e-4 {
                w0 += wt;
            } else if wt > 1e-3 {
                bare_4d_d4_min_nonzero_e = bare_4d_d4_min_nonzero_e.min(e.abs());
            }
            if wt > 1e-3 && e > 0.05 && e < (2.0 * PI) / 3.0 - 0.05 {
                bare_4d_d4_min_gap_pole = bare_4d_d4_min_gap_pole.min(e);
            }
        }
        bare_4d_d4_w_t_0_max = bare_4d_d4_w_t_0_max.max(w0);
    }
    if !bare_4d_d4_min_gap_pole.is_finite() {
        bare_4d_d4_min_gap_pole = bare_4d_d4_min_nonzero_e;
    }

    // 3A-3: Direct multi-line coupled 12-line D_4 star transverse current response Pi_T(q)
    // evaluated at small transverse momenta q = (q_val, 0, 0, 0) approaching q -> 0
    let l_star = *l4_list.last().expect("l4_list non-empty");
    let per_line_star = 4 * l_star - 2;
    let amp_star = 1.0 / (12.0_f64).sqrt();
    let q_probes: [(&str, f64); 3] = [
        ("d4_12line_k2_transverse_q005", 0.05),
        ("d4_12line_k2_transverse_q015", 0.15),
        (
            "d4_12line_k2_transverse_q2pi_l",
            (2.0 * PI) / (l_star as f64),
        ),
    ];
    let mut bare_pi_t_response = Vec::with_capacity(q_probes.len());
    for &(sector, q_val) in &q_probes {
        let line_p: Vec<f64> = geom.pos_roots.iter().map(|r| q_val * (r[0] as f64)).collect();
        let u4 = build_coupled_star_u2(12, l_star, &line_p, StarMode::BareIdenticalMPair);
        bare_4d_d4_star_unitarity_err = bare_4d_d4_star_unitarity_err.max(u4.unitary_err());
        let eig4 = unitary_eigen(&u4);
        assert!(
            eig4.max_res < 1e-10,
            "4D D_4 star Pi_T(q) eigen residual too large"
        );
        let dim = u4.n;
        let mut j_t = vec![0.0; dim];
        for &l in &d4_transverse_lines {
            j_t[l * per_line_star] = amp_star;
            j_t[l * per_line_star + 1] = -amp_star;
        }
        let mut w_t_0 = 0.0;
        let mut pi_t_static = 0.0;
        let mut min_active_e = f64::INFINITY;
        for col in 0..dim {
            let e = eig4.phases[col];
            let mut sr = 0.0;
            let mut si = 0.0;
            for r in 0..dim {
                if j_t[r] != 0.0 {
                    sr += eig4.vecs.re[r * dim + col] * j_t[r];
                    si -= eig4.vecs.im[r * dim + col] * j_t[r];
                }
            }
            let wt = sr * sr + si * si;
            if e.abs() < 1e-4 {
                w_t_0 += wt;
            } else {
                let denom = 2.0 * (1.0 - e.cos());
                if denom > 1e-12 {
                    pi_t_static += wt / denom;
                }
                if wt > 1e-5 && e.abs() < min_active_e {
                    min_active_e = e.abs();
                }
            }
        }
        bare_pi_t_response.push(BarePiTRow {
            sector: sector.to_string(),
            l_star,
            q: q_val,
            w_t_0,
            pi_t_static,
            min_active_e,
        });
    }

    // Separate table for 1D finite-ring longitudinal P-odd current audits (reporting W_J(0) = 0
    // and finite-size 1/L^2 spacing, NOT transverse response or thermodynamic gaps)
    let k3_last = part2.k3_q1_rows.last().expect("k3_q1_rows non-empty");
    let k4_l = part2.k4_q0_l5_p1.l;
    let bare_1d_longitudinal_ring_audits = vec![
        LongitudinalRingRow {
            sector: "k2_1d_ring_1mm".to_string(),
            l: 11,
            p_long: 0.0,
            w_j_0: bare_k2_w_t_0_max,
            pi_long_static: bare_k2_pi_long_l11,
            finite_size_min_e: bare_k2_min_e_l11,
            l2_scaled_e: 121.0 * bare_k2_min_e_l11,
        },
        LongitudinalRingRow {
            sector: "k3_1d_ring_q1".to_string(),
            l: k3_last.l,
            p_long: k3_last.p,
            w_j_0: k3_last.w_j_0,
            pi_long_static: k3_last.pi_long_static,
            finite_size_min_e: k3_last.min_abs_e_j,
            l2_scaled_e: k3_last.quad_scale_l2_e,
        },
        LongitudinalRingRow {
            sector: "k4_1d_ring_q0_v".to_string(),
            l: k4_l,
            p_long: part2.k4_q0_l5_p1.p,
            w_j_0: part2.k4_q0_l5_p1.w_j_0,
            pi_long_static: part2.k4_q0_l5_p1.pi_long_static,
            finite_size_min_e: part2.k4_q0_l5_p1.min_abs_e_j,
            l2_scaled_e: ((k4_l * k4_l) as f64) * part2.k4_q0_l5_p1.min_abs_e_j,
        },
    ];

    // 3B-1: Discrete GF(3) (Z_3) 4-vertex covariant plaquette QCA control
    // (dim = 648, exact local Gauss law, nonzero single-particle transverse transport P_T > 0;
    // discrete Z_3 gauge theory sits in a gapped topological or confined phase in 3+1D).
    let rev_steps = match mode {
        RunMode::Smoke => 10usize,
        RunMode::Full => 20usize,
    };
    let gf3_plaquette = run_gf3_plaquette_control(rev_steps);

    // 3B-2: Separate linearized continuous U(1) 3D lattice Maxwell curl-curl dispersion control
    // (omega_T(q) = c_1 |q|, zero longitudinal mode).
    let u1_maxwell_bz_n = match mode {
        RunMode::Smoke => 8usize,
        RunMode::Full => 12usize,
    };
    let n_bz = u1_maxwell_bz_n;
    let n_w = threads.min(n_bz).max(1);
    let chunk_x = (n_bz + n_w - 1) / n_w;
    let mut max_long_eig: f64 = 0.0;
    let mut max_div_curl_err: f64 = 0.0;
    let mut max_trans_split: f64 = 0.0;

    thread::scope(|s| {
        let mut handles = Vec::new();
        for w in 0..n_w {
            let x0 = w * chunk_x;
            let x1 = ((w + 1) * chunk_x).min(n_bz);
            if x0 >= x1 {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut loc_long: f64 = 0.0;
                let mut loc_div: f64 = 0.0;
                let mut loc_split: f64 = 0.0;
                for ix in x0..x1 {
                    for iy in 0..n_bz {
                        for iz in 0..n_bz {
                            if ix == n_bz / 2 && iy == n_bz / 2 && iz == n_bz / 2 {
                                continue;
                            }
                            let qx = (2.0 * PI * (ix as f64)) / (n_bz as f64) - PI;
                            let qy = (2.0 * PI * (iy as f64)) / (n_bz as f64) - PI;
                            let qz = (2.0 * PI * (iz as f64)) / (n_bz as f64) - PI;
                            let (k_mat, q_hat, q_hat_sq) = maxwell_curl_curl(qx, qy, qz);
                            let eig = hermitian_eigen(&k_mat);
                            loc_long = loc_long.max(eig.values[0].abs());
                            loc_split = loc_split
                                .max((eig.values[1] - eig.values[2]).abs())
                                .max((eig.values[1] - q_hat_sq).abs());
                            for j in 0..3 {
                                let mut sr = 0.0;
                                let mut si = 0.0;
                                for i in 0..3 {
                                    let prod = q_hat[i]
                                        .conj()
                                        .mul(C::new(k_mat.re[i * 3 + j], k_mat.im[i * 3 + j]));
                                    sr += prod.re;
                                    si += prod.im;
                                }
                                loc_div = loc_div.max(sr.hypot(si));
                            }
                        }
                    }
                }
                (loc_long, loc_div, loc_split)
            }));
        }
        for h in handles {
            let (ll, ld, ls) = h.join().expect("Maxwell BZ thread failed");
            max_long_eig = max_long_eig.max(ll);
            max_div_curl_err = max_div_curl_err.max(ld);
            max_trans_split = max_trans_split.max(ls);
        }
    });

    let q_probe = 1e-3_f64;
    let speed_along = |dx: f64, dy: f64, dz: f64| -> f64 {
        let (k_mat, _, _) = maxwell_curl_curl(q_probe * dx, q_probe * dy, q_probe * dz);
        let eig = hermitian_eigen(&k_mat);
        let omega = 4.0 * (0.5 * (0.25 * eig.values[1]).sqrt()).asin();
        omega / q_probe
    };
    let u1_maxwell_c_1_100 = speed_along(1.0, 0.0, 0.0);
    let u1_maxwell_c_1_110 = speed_along(FRAC_1_SQRT_2, FRAC_1_SQRT_2, 0.0);
    let u1_maxwell_c_1_111 = speed_along(1.0 / SQRT3, 1.0 / SQRT3, 1.0 / SQRT3);
    let u1_maxwell_linear_dispersion_rel_err = (u1_maxwell_c_1_100 - 1.0)
        .abs()
        .max((u1_maxwell_c_1_110 - 1.0).abs())
        .max((u1_maxwell_c_1_111 - 1.0).abs());

    Part3Result {
        bare_k2_1mm_free_diff_max,
        bare_k2_transverse_disp_drift_max,
        bare_k2_w_t_0_max,
        bare_k2_w_2pi3_l11,
        bare_3d_star_unitarity_err,
        bare_4d_d4_star_unitarity_err,
        bare_4d_d4_w_t_0_max,
        bare_4d_d4_min_gap_pole,
        bare_pi_t_response,
        bare_1d_longitudinal_ring_audits,
        gf3_plaquette,
        u1_maxwell_bz_n,
        u1_maxwell_max_long_eig: max_long_eig,
        u1_maxwell_max_div_curl_err: max_div_curl_err,
        u1_maxwell_max_trans_split: max_trans_split,
        u1_maxwell_c_1_100,
        u1_maxwell_c_1_110,
        u1_maxwell_c_1_111,
        u1_maxwell_linear_dispersion_rel_err,
        tier_c_disclosure: "Tier C boundary: finite-ball B_r and fixed-k (k <= 4) spectral tests cannot unconditionally rule out arbitrary finite-density thermodynamic string-net or dipole-condensate phases without an infinite-volume no-go theorem.".to_string(),
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO -0.0, ZERO NON-FINITE FLOATS)
// =================================================================================================

fn serialize_json(
    mode: RunMode,
    threads: usize,
    total_elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!(
        "  \"total_elapsed_ms\": {},\n",
        fmt_f64(total_elapsed_ms)
    ));

    // Part 1
    s.push_str("  \"part1_coxeter_mpair_feshbach\": {\n");
    s.push_str(&format!("    \"patch_radius\": {},\n", p1.patch_radius));
    s.push_str(&format!("    \"patch_docks\": {},\n", p1.patch_docks));
    s.push_str(&format!(
        "    \"patch_shell_counts\": {},\n",
        fmt_usize_vec(&p1.patch_shell_counts)
    ));
    s.push_str(&format!(
        "    \"patch_wf4_orbits\": {},\n",
        p1.patch_wf4_orbits
    ));
    s.push_str(&format!(
        "    \"orbit_sym_err\": {},\n",
        fmt_f64(p1.orbit_sym_err)
    ));
    s.push_str(&format!(
        "    \"mpair_unitarity_err\": {},\n",
        fmt_f64(p1.mpair_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"mpair_hop_sq_exact\": {},\n",
        fmt_f64(p1.mpair_hop_sq_exact)
    ));
    s.push_str(&format!(
        "    \"mpair_keep_sq_exact\": {},\n",
        fmt_f64(p1.mpair_keep_sq_exact)
    ));
    s.push_str(&format!(
        "    \"mpair_cross_prob_11\": {},\n",
        fmt_f64(p1.mpair_cross_prob_11)
    ));
    s.push_str(&format!(
        "    \"mpair_prob_sum_err\": {},\n",
        fmt_f64(p1.mpair_prob_sum_err)
    ));
    s.push_str(&format!(
        "    \"g0_finite_chain_max_err\": {},\n",
        fmt_f64(p1.g0_finite_chain_max_err)
    ));
    s.push_str(&format!(
        "    \"all_p_gap_sup_t_hat\": {},\n",
        fmt_f64(p1.all_p_gap_sup_t_hat)
    ));
    s.push_str(&format!(
        "    \"cot_pi_over_18\": {},\n",
        fmt_f64(p1.cot_pi_over_18)
    ));
    s.push_str(&format!("    \"bethe_ne_grid\": {},\n", p1.bethe_ne_grid));
    s.push_str(&format!(
        "    \"bethe_sum_rule\": {},\n",
        fmt_f64(p1.bethe_sum_rule)
    ));
    s.push_str(&format!(
        "    \"feshbach_peak_e\": {},\n",
        fmt_f64(p1.feshbach_peak_e)
    ));
    s.push_str(&format!(
        "    \"feshbach_peak_rho\": {},\n",
        fmt_f64(p1.feshbach_peak_rho)
    ));
    s.push_str(&format!(
        "    \"feshbach_gamma_fwhm\": {},\n",
        fmt_f64(p1.feshbach_gamma_fwhm)
    ));
    s.push_str(&format!(
        "    \"feshbach_tau_beats\": {},\n",
        fmt_f64(p1.feshbach_tau_beats)
    ));
    s.push_str(&format!(
        "    \"patch_fano_zero_rho\": {},\n",
        fmt_f64(p1.patch_fano_zero_rho)
    ));
    s.push_str(&format!(
        "    \"patch_peak_rho_1e4\": {},\n",
        fmt_f64(p1.patch_peak_rho_1e4)
    ));
    s.push_str(&format!(
        "    \"patch_peak_rho_1e6\": {},\n",
        fmt_f64(p1.patch_peak_rho_1e6)
    ));
    s.push_str(&format!(
        "    \"coxeter_evolution_steps\": {},\n",
        p1.coxeter_evolution_steps
    ));
    s.push_str(&format!(
        "    \"coxeter_max_norm_err\": {},\n",
        fmt_f64(p1.coxeter_max_norm_err)
    ));
    s.push_str(&format!(
        "    \"coxeter_dv_max_match_err\": {},\n",
        fmt_f64(p1.coxeter_dv_max_match_err)
    ));
    s.push_str(&format!(
        "    \"coxeter_survival_prob\": {},\n",
        fmt_f64_vec(&p1.coxeter_survival_prob)
    ));
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p1.elapsed_ms)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_k3_k4_chiral_clusters\": {\n");
    s.push_str(&format!("    \"wf4_order\": {},\n", p2.wf4_order));
    s.push_str(&format!("    \"trion_m_max\": {},\n", p2.trion_m_max));
    s.push_str(&format!(
        "    \"trion_unitarity_err\": {},\n",
        fmt_f64(p2.trion_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"trion_e_exact\": {},\n",
        fmt_f64(p2.trion_e_exact)
    ));
    s.push_str(&format!(
        "    \"trion_e_measured\": {},\n",
        fmt_f64(p2.trion_e_measured)
    ));
    s.push_str(&format!(
        "    \"trion_e_err\": {},\n",
        fmt_f64(p2.trion_e_err)
    ));
    s.push_str(&format!(
        "    \"trion_ipr_exact\": {},\n",
        fmt_f64(p2.trion_ipr_exact)
    ));
    s.push_str(&format!(
        "    \"trion_ipr_measured\": {},\n",
        fmt_f64(p2.trion_ipr_measured)
    ));
    s.push_str(&format!(
        "    \"trion_ipr_err\": {},\n",
        fmt_f64(p2.trion_ipr_err)
    ));
    s.push_str(&format!(
        "    \"trion_p_pair_exact\": {},\n",
        fmt_f64(p2.trion_p_pair_exact)
    ));
    s.push_str(&format!(
        "    \"trion_p_pair_measured\": {},\n",
        fmt_f64(p2.trion_p_pair_measured)
    ));
    s.push_str(&format!(
        "    \"trion_p_pair_err\": {},\n",
        fmt_f64(p2.trion_p_pair_err)
    ));
    s.push_str(&format!(
        "    \"trion_p_far\": {},\n",
        fmt_f64(p2.trion_p_far)
    ));
    s.push_str(&format!(
        "    \"alt3_max_unitarity_err\": {},\n",
        fmt_f64(p2.alt3_max_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"alt3_max_iprs\": {},\n",
        fmt_f64_vec(&p2.alt3_max_iprs)
    ));

    s.push_str("    \"k3_q1_rows\": [\n");
    for (idx, row) in p2.k3_q1_rows.iter().enumerate() {
        let comma = if idx + 1 < p2.k3_q1_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"l\": {}, \"dim\": {}, \"p\": {}, \"unitarity_err\": {}, \"w_j_0\": {}, \"min_abs_e_j\": {}, \"quad_scale_l2_e\": {}}}{comma}\n",
            row.l,
            row.dim,
            fmt_f64(row.p),
            fmt_f64(row.unitarity_err),
            fmt_f64(row.w_j_0),
            fmt_f64(row.min_abs_e_j),
            fmt_f64(row.quad_scale_l2_e)
        ));
    }
    s.push_str("    ],\n");

    let fmt_k4n = |r: &K4NeutralRow| -> String {
        format!(
            "{{\"l\": {}, \"dim\": {}, \"p\": {}, \"unitarity_err\": {}, \"w_j_0\": {}, \"min_abs_e_j\": {}, \"max_ipr\": {}}}",
            r.l,
            r.dim,
            fmt_f64(r.p),
            fmt_f64(r.unitarity_err),
            fmt_f64(r.w_j_0),
            fmt_f64(r.min_abs_e_j),
            fmt_f64(r.max_ipr)
        )
    };
    s.push_str(&format!(
        "    \"k4_q0_l5_p0\": {},\n",
        fmt_k4n(&p2.k4_q0_l5_p0)
    ));
    s.push_str(&format!(
        "    \"k4_q0_l5_p1\": {},\n",
        fmt_k4n(&p2.k4_q0_l5_p1)
    ));
    s.push_str(&format!(
        "    \"chiral_max_unitarity_err\": {},\n",
        fmt_f64(p2.chiral_max_unitarity_err)
    ));

    s.push_str("    \"chiral_4line_classes\": [\n");
    for (idx, c) in p2.chiral_4line_classes.iter().enumerate() {
        let comma = if idx + 1 < p2.chiral_4line_classes.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"lines\": {}, \"tones\": {}, \"active_masks\": {}, \"unitarity_err\": {}, \"min_det_abs\": {}, \"min_det_e\": {}, \"surv_on_16\": {}, \"surv_off_16\": {}, \"surv_on_32\": {}, \"trap_boost_16\": {}}}{comma}\n",
            c.label,
            fmt_usize_vec(&c.lines),
            fmt_i32_vec(&c.tones),
            c.active_masks,
            fmt_f64(c.unitarity_err),
            fmt_f64(c.min_det_abs),
            fmt_f64(c.min_det_e),
            fmt_f64(c.surv_on_16),
            fmt_f64(c.surv_off_16),
            fmt_f64(c.surv_on_32),
            fmt_f64(c.trap_boost_16)
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!(
        "    \"c4_t_sum_base\": {},\n",
        p2.c4_t_sum_base
    ));
    s.push_str(&format!(
        "    \"c4_t_sum_ref\": {},\n",
        p2.c4_t_sum_ref
    ));
    s.push_str(&format!(
        "    \"c4_min_det_abs_tref\": {},\n",
        fmt_f64(p2.c4_min_det_abs_tref)
    ));
    s.push_str(&format!(
        "    \"c4_min_det_trunc_delta\": {},\n",
        fmt_f64(p2.c4_min_det_trunc_delta)
    ));

    s.push_str(&format!(
        "    \"k4_q0_rho_j0_eps1e3\": {},\n",
        fmt_f64(p2.k4_q0_rho_j0_eps1e3)
    ));
    s.push_str(&format!(
        "    \"k4_q0_rho_j0_eps1e4\": {},\n",
        fmt_f64(p2.k4_q0_rho_j0_eps1e4)
    ));
    s.push_str(&format!(
        "    \"k4_q0_rho_j0_off\": {},\n",
        fmt_f64(p2.k4_q0_rho_j0_off)
    ));
    s.push_str(&format!(
        "    \"k4_q0_mirror_rho_pos\": {},\n",
        fmt_f64(p2.k4_q0_mirror_rho_pos)
    ));
    s.push_str(&format!(
        "    \"k4_q0_mirror_rho_neg\": {},\n",
        fmt_f64(p2.k4_q0_mirror_rho_neg)
    ));
    s.push_str(&format!(
        "    \"k4_q0_mirror_split_ratio\": {},\n",
        fmt_f64(p2.k4_q0_mirror_split_ratio)
    ));
    s.push_str(&format!("    \"k4_sym4_bic_m\": {},\n", p2.k4_sym4_bic_m));
    s.push_str(&format!(
        "    \"k4_sym4_bic_unitarity_err\": {},\n",
        fmt_f64(p2.k4_sym4_bic_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"k4_sym4_bic_e_cand\": {},\n",
        fmt_f64(p2.k4_sym4_bic_e_cand)
    ));
    s.push_str(&format!(
        "    \"k4_sym4_bic_e_measured\": {},\n",
        fmt_f64(p2.k4_sym4_bic_e_measured)
    ));
    s.push_str(&format!(
        "    \"k4_sym4_bic_res\": {},\n",
        fmt_f64(p2.k4_sym4_bic_res)
    ));
    s.push_str(&format!(
        "    \"k4_sym4_bic_ipr\": {},\n",
        fmt_f64(p2.k4_sym4_bic_ipr)
    ));
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p2.elapsed_ms)));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_transverse_spin1_and_gf3_control\": {\n");
    s.push_str(&format!(
        "    \"bare_k2_1mm_free_diff_max\": {},\n",
        fmt_f64(p3.bare_k2_1mm_free_diff_max)
    ));
    s.push_str(&format!(
        "    \"bare_k2_transverse_disp_drift_max\": {},\n",
        fmt_f64(p3.bare_k2_transverse_disp_drift_max)
    ));
    s.push_str(&format!(
        "    \"bare_k2_w_t_0_max\": {},\n",
        fmt_f64(p3.bare_k2_w_t_0_max)
    ));
    s.push_str(&format!(
        "    \"bare_k2_w_2pi3_l11\": {},\n",
        fmt_f64(p3.bare_k2_w_2pi3_l11)
    ));
    s.push_str(&format!(
        "    \"bare_3d_star_unitarity_err\": {},\n",
        fmt_f64(p3.bare_3d_star_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"bare_4d_d4_star_unitarity_err\": {},\n",
        fmt_f64(p3.bare_4d_d4_star_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"bare_4d_d4_w_t_0_max\": {},\n",
        fmt_f64(p3.bare_4d_d4_w_t_0_max)
    ));
    s.push_str(&format!(
        "    \"bare_4d_d4_min_gap_pole\": {},\n",
        fmt_f64(p3.bare_4d_d4_min_gap_pole)
    ));

    s.push_str("    \"bare_pi_t_response\": [\n");
    for (idx, row) in p3.bare_pi_t_response.iter().enumerate() {
        let comma = if idx + 1 < p3.bare_pi_t_response.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"sector\": \"{}\", \"l_star\": {}, \"q\": {}, \"w_t_0\": {}, \"pi_t_static\": {}, \"min_active_e\": {}}}{comma}\n",
            row.sector,
            row.l_star,
            fmt_f64(row.q),
            fmt_f64(row.w_t_0),
            fmt_f64(row.pi_t_static),
            fmt_f64(row.min_active_e)
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"bare_1d_longitudinal_ring_audits\": [\n");
    for (idx, row) in p3.bare_1d_longitudinal_ring_audits.iter().enumerate() {
        let comma = if idx + 1 < p3.bare_1d_longitudinal_ring_audits.len() {
            ","
        } else {
            ""
        };
        s.push_str(&format!(
            "      {{\"sector\": \"{}\", \"l\": {}, \"p_long\": {}, \"w_j_0\": {}, \"pi_long_static\": {}, \"finite_size_min_e\": {}, \"l2_scaled_e\": {}}}{comma}\n",
            row.sector,
            row.l,
            fmt_f64(row.p_long),
            fmt_f64(row.w_j_0),
            fmt_f64(row.pi_long_static),
            fmt_f64(row.finite_size_min_e),
            fmt_f64(row.l2_scaled_e)
        ));
    }
    s.push_str("    ],\n");

    s.push_str(&format!(
        "    \"gf3_plaquette_dim\": {},\n",
        p3.gf3_plaquette.dim
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_unitarity_err\": {},\n",
        fmt_f64(p3.gf3_plaquette.unitarity_err)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_gauss_comm_err\": {},\n",
        fmt_f64(p3.gf3_plaquette.gauss_comm_err)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_reversal_err\": {},\n",
        fmt_f64(p3.gf3_plaquette.reversal_err)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_transverse_prob_t1\": {},\n",
        fmt_f64(p3.gf3_plaquette.transverse_prob_t1)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_transverse_prob_t2\": {},\n",
        fmt_f64(p3.gf3_plaquette.transverse_prob_t2)
    ));
    s.push_str(&format!(
        "    \"gf3_plaquette_transverse_prob_max\": {},\n",
        fmt_f64(p3.gf3_plaquette.transverse_prob_max)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_bz_n\": {},\n",
        p3.u1_maxwell_bz_n
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_max_long_eig\": {},\n",
        fmt_f64(p3.u1_maxwell_max_long_eig)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_max_div_curl_err\": {},\n",
        fmt_f64(p3.u1_maxwell_max_div_curl_err)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_max_trans_split\": {},\n",
        fmt_f64(p3.u1_maxwell_max_trans_split)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_c_1_100\": {},\n",
        fmt_f64(p3.u1_maxwell_c_1_100)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_c_1_110\": {},\n",
        fmt_f64(p3.u1_maxwell_c_1_110)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_c_1_111\": {},\n",
        fmt_f64(p3.u1_maxwell_c_1_111)
    ));
    s.push_str(&format!(
        "    \"u1_maxwell_linear_dispersion_rel_err\": {},\n",
        fmt_f64(p3.u1_maxwell_linear_dispersion_rel_err)
    ));
    s.push_str(&format!(
        "    \"tier_c_disclosure\": \"{}\",\n",
        p3.tier_c_disclosure
    ));
    s.push_str(&format!("    \"elapsed_ms\": {}\n", fmt_f64(p3.elapsed_ms)));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_args();
    let t_total = Instant::now();

    let geom = build_d4_geometry();
    let wf4 = build_wf4_group(&geom);

    let p1 = run_part1(&geom, cfg.mode, cfg.threads);
    let p2 = run_part2(&geom, &wf4, cfg.mode);
    let p3 = run_part3(&geom, &p2, cfg.mode, cfg.threads);

    let total_elapsed_ms = t_total.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cfg.mode, cfg.threads, total_elapsed_ms, &p1, &p2, &p3);

    if let Some(ref path) = cfg.out_path {
        if let Some(parent) = std::path::Path::new(path).parent() {
            if !parent.as_os_str().is_empty() {
                std::fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes())
            .expect("failed to write output JSON");
        println!(
            "bare-u-multibody-spin1-rust ({}, {} threads) wrote {} in {:.1} ms",
            cfg.mode.as_str(),
            cfg.threads,
            path,
            total_elapsed_ms
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fmt_f64_eliminates_negative_zero_and_preserves_tiny_residuals() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(0.0), "0.0");
        assert_eq!(fmt_f64(1e-16), "1.000000000000e-16");
        assert_eq!(fmt_f64(-1e-16), "-1.000000000000e-16");
        assert_eq!(fmt_f64(0.5), "0.500000000000");
    }

    #[test]
    #[should_panic]
    fn test_fmt_f64_panics_on_non_finite() {
        let _ = fmt_f64(f64::NAN);
    }

    #[test]
    fn test_coupled_multiline_star_transverse_drift_nontautological() {
        let l_ring = 3usize;
        let qx = (2.0 * PI) / (l_ring as f64);
        let per_line = 4 * l_ring - 2;
        for &star_mode in &[StarMode::BareNeutralK, StarMode::BareIdenticalMPair] {
            let u_q0 = build_coupled_star_u2(3, l_ring, &[0.0, 0.0, 0.0], star_mode);
            let u_qx = build_coupled_star_u2(3, l_ring, &[qx, 0.0, 0.0], star_mode);
            assert!(mat_max_diff(&u_q0, &u_qx) > 0.1);
            let dim = u_q0.n;
            let mut v0r = vec![0.0; dim];
            let mut v0i = vec![0.0; dim];
            for l in 1..3 {
                v0r[l * per_line] = 0.5;
                v0r[l * per_line + 1] = -0.5;
            }
            let mut vxr = v0r.clone();
            let mut vxi = v0i.clone();
            let mut max_drift: f64 = 0.0;
            for _ in 0..4 {
                let n0 = step_mat_vec(&u_q0, &v0r, &v0i);
                v0r = n0.0;
                v0i = n0.1;
                let nx = step_mat_vec(&u_qx, &vxr, &vxi);
                vxr = nx.0;
                vxi = nx.1;
                for i in 0..dim {
                    max_drift = max_drift.max((v0r[i] - vxr[i]).hypot(v0i[i] - vxi[i]));
                }
            }
            assert!(max_drift < 1e-13);
        }
    }

    #[test]
    fn test_d4_geometry_and_wf4_order_1152() {
        let geom = build_d4_geometry();
        assert_eq!(geom.roots.len(), 24);
        assert_eq!(geom.lines.len(), 12);
        for s in 0..24 {
            assert_eq!(geom.opposite[geom.opposite[s]], s);
            assert_ne!(geom.opposite[s], s);
        }
        let wf4 = build_wf4_group(&geom);
        assert_eq!(wf4.elements.len(), 1152);
    }

    #[test]
    fn test_coxeter_b2_exact_shells_and_orbits() {
        let geom = build_d4_geometry();
        let mut graph = CoxeterGraph::new(&geom);
        let (n_b2, shells) = graph.build_ball(2);
        assert_eq!(n_b2, 481);
        assert_eq!(shells, vec![1, 24, 456]);
        let mut orbits: HashMap<Vec5, usize> = HashMap::new();
        for d in 0..n_b2 {
            let k = graph.dominant_center_key(graph.centers[d]);
            *orbits.entry(k).or_insert(0) += 1;
        }
        assert_eq!(orbits.len(), 6);
    }

    #[test]
    fn test_mpair_zeta18_unitarity_and_cross_leakage() {
        let z18 = z18_c();
        let hop = z18.sub(C::ONE).scale(1.0 / 12.0);
        let keep = C::ONE.add(hop);
        let expected_hop_sq = 4.0 * (PI / 18.0).sin().powi(2) / 144.0;
        assert!((hop.abs2() - expected_hop_sq).abs() < 1e-15);
        let p_cross = 11.0 * hop.abs2();
        assert!(p_cross > 0.008 && p_cross < 0.01);
        assert!((keep.abs2() + p_cross - 1.0).abs() < 1e-15);
        let mut m = CMat::zero(12);
        for i in 0..12 {
            for j in 0..12 {
                let v = if i == j { keep } else { hop };
                m.re[i * 12 + j] = v.re;
                m.im[i * 12 + j] = v.im;
            }
        }
        assert!(m.unitary_err() < 1e-14);
    }

    #[test]
    fn test_k3_sym3_trion_and_q1_zero_weight() {
        let (u3, _) = build_sym_k_even(3, 5, w2_c());
        assert!(u3.unitary_err() < 1e-14);
        let e_exact = ((-3.0 * SQRT3) / 14.0).atan2(-13.0 / 14.0);
        let ref3 = shift_invert_refine(&u3, e_exact, 5);
        assert!((ref3.e - e_exact).abs() < 1e-3);
        assert!(ref3.res < 1e-12);
        assert!(ref3.ipr > 0.25);

        let q1 = run_k3_q1(5, 0.0);
        assert!(q1.unitarity_err < 1e-14);
        assert!(q1.w_j_0 < 1e-12);
    }

    #[test]
    fn test_gf3_plaquette_unitarity_gauss_and_transverse_transport() {
        let aud = run_gf3_plaquette_control(4);
        assert_eq!(aud.dim, 648);
        assert!(aud.unitarity_err < 1e-13);
        assert!(aud.gauss_comm_err < 1e-13);
        assert!(aud.reversal_err < 1e-13);
        assert!(aud.transverse_prob_t1 > 0.1);
        assert!(aud.transverse_prob_t2 > 0.01);
    }

    #[test]
    fn test_maxwell_spin1_linear_dispersion_and_zero_longitudinal() {
        let (k_mat, q_hat, q_hat_sq) = maxwell_curl_curl(0.37, -0.51, 0.89);
        let eig = hermitian_eigen(&k_mat);
        assert!(eig.values[0].abs() < 1e-14);
        assert!((eig.values[1] - eig.values[2]).abs() < 1e-14);
        assert!((eig.values[1] - q_hat_sq).abs() < 1e-14);
        for j in 0..3 {
            let mut s = C::ZERO;
            for i in 0..3 {
                s = s.add(q_hat[i].conj().mul(C::new(k_mat.re[i * 3 + j], k_mat.im[i * 3 + j])));
            }
            assert!(s.abs() < 1e-14);
        }
    }
}
