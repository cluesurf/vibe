#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::PI;
use std::fmt::Write as FmtWrite;
use std::fs;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 0. CLI PARSING & DETERMINISTIC JSON SERIALIZATION (PURE RUST STDLIB, ZERO EXTERNAL CRATES)
// =================================================================================================

#[derive(Clone, Debug)]
struct CliConfig {
    mode: Option<String>,
    smoke: bool,
    full: bool,
    output: Option<String>,
}

impl CliConfig {
    fn parse_from_args<I: Iterator<Item = String>>(mut args: I) -> Result<Self, String> {
        let mut cfg = Self {
            mode: None,
            smoke: false,
            full: false,
            output: None,
        };
        let _prog = args.next();
        while let Some(arg) = args.next() {
            match arg.as_str() {
                "--mode" => {
                    let val = args
                        .next()
                        .ok_or_else(|| "missing value after --mode".to_string())?;
                    cfg.mode = Some(val);
                }
                "--smoke" => cfg.smoke = true,
                "--full" => cfg.full = true,
                "--output" | "--out" => {
                    let val = args
                        .next()
                        .ok_or_else(|| format!("missing value after {}", arg))?;
                    cfg.output = Some(val);
                }
                other => {
                    if let Some(val) = other.strip_prefix("--mode=") {
                        cfg.mode = Some(val.to_string());
                    } else if let Some(val) = other.strip_prefix("--output=") {
                        cfg.output = Some(val.to_string());
                    } else if let Some(val) = other.strip_prefix("--out=") {
                        cfg.output = Some(val.to_string());
                    } else {
                        return Err(format!("unknown CLI argument: '{}'", other));
                    }
                }
            }
        }
        Ok(cfg)
    }

    fn resolve_is_smoke(&self) -> Result<bool, String> {
        if self.smoke && self.full {
            return Err("conflicting flags: --smoke and --full cannot both be set".to_string());
        }
        if let Some(m) = &self.mode {
            if m.eq_ignore_ascii_case("smoke") {
                if self.full {
                    return Err("conflicting flags: --mode smoke and --full".to_string());
                }
                return Ok(true);
            }
            if m.eq_ignore_ascii_case("full") {
                if self.smoke {
                    return Err("conflicting flags: --mode full and --smoke".to_string());
                }
                return Ok(false);
            }
            return Err(format!(
                "invalid --mode value '{}': expected 'smoke' or 'full'",
                m
            ));
        }
        if self.smoke {
            return Ok(true);
        }
        Ok(false)
    }
}

#[derive(Clone, Debug)]
enum JsonVal {
    Null,
    Bool(bool),
    UInt(usize),
    Float(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(Vec<(&'static str, JsonVal)>),
}

fn json_escape_str(s: &str, out: &mut String) {
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
}

fn write_json_pretty(val: &JsonVal, indent: usize, out: &mut String) {
    match val {
        JsonVal::Null => out.push_str("null"),
        JsonVal::Bool(b) => out.push_str(if *b { "true" } else { "false" }),
        JsonVal::UInt(n) => {
            let _ = write!(out, "{}", n);
        }
        JsonVal::Float(x) => {
            assert!(x.is_finite(), "non-finite float cannot be serialized to JSON: {}", x);
            let v = if *x == 0.0 { 0.0 } else { *x };
            let s = format!("{}", v);
            out.push_str(&s);
            if !s.contains('.') && !s.contains('e') && !s.contains('E') {
                out.push_str(".0");
            }
        }
        JsonVal::Str(s) => json_escape_str(s, out),
        JsonVal::Arr(items) => {
            if items.is_empty() {
                out.push_str("[]");
                return;
            }
            out.push_str("[\n");
            let next_ind = indent + 2;
            for (idx, item) in items.iter().enumerate() {
                for _ in 0..next_ind {
                    out.push(' ');
                }
                write_json_pretty(item, next_ind, out);
                if idx + 1 < items.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            for _ in 0..indent {
                out.push(' ');
            }
            out.push(']');
        }
        JsonVal::Obj(entries) => {
            if entries.is_empty() {
                out.push_str("{}");
                return;
            }
            let mut sorted: Vec<(&'static str, &JsonVal)> =
                entries.iter().map(|(k, v)| (*k, v)).collect();
            sorted.sort_by_key(|(k, _)| *k);
            out.push_str("{\n");
            let next_ind = indent + 2;
            for (idx, (k, v)) in sorted.iter().enumerate() {
                for _ in 0..next_ind {
                    out.push(' ');
                }
                json_escape_str(k, out);
                out.push_str(": ");
                write_json_pretty(v, next_ind, out);
                if idx + 1 < sorted.len() {
                    out.push(',');
                }
                out.push('\n');
            }
            for _ in 0..indent {
                out.push(' ');
            }
            out.push('}');
        }
    }
}

fn opt_f64_json(v: Option<f64>) -> JsonVal {
    match v {
        Some(x) => JsonVal::Float(x),
        None => JsonVal::Null,
    }
}

// =================================================================================================
// 1. STRAND 4-2 DIAGONAL-NORM SBP OPERATORS & FAST COMPACT BANDED LINEAR SOLVER
// =================================================================================================

fn apply_strand_sbp42_d1(u: &[f64], h: f64, out: &mut [f64]) {
    let n = u.len() - 1;
    let inv_h = 1.0 / h;
    out[0] = (-24.0 * u[0] + 29.5 * u[1] - 4.0 * u[2] - 1.5 * u[3]) * (inv_h / 17.0);
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (inv_h / 59.0);
    out[2] = (4.0 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4.0 * u[4]) * (inv_h / 43.0);
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32.0 * u[4] - 4.0 * u[5]) * (inv_h / 49.0);
    let c12 = inv_h / 12.0;
    for i in 4..=(n - 4) {
        out[i] = (u[i - 2] - 8.0 * u[i - 1] + 8.0 * u[i + 1] - u[i + 2]) * c12;
    }
    out[n - 3] =
        (-1.5 * u[n] + 29.5 * u[n - 2] - 32.0 * u[n - 4] + 4.0 * u[n - 5]) * (inv_h / 49.0);
    out[n - 2] =
        (-4.0 * u[n] + 29.5 * u[n - 1] - 29.5 * u[n - 3] + 4.0 * u[n - 4]) * (inv_h / 43.0);
    out[n - 1] = (29.5 * u[n] - 29.5 * u[n - 2]) * (inv_h / 59.0);
    out[n] = (24.0 * u[n] - 29.5 * u[n - 1] + 4.0 * u[n - 2] + 1.5 * u[n - 3]) * (inv_h / 17.0);
}

fn strand_sbp42_weights(n: usize, h: f64) -> Vec<f64> {
    let mut w = vec![h; n + 1];
    w[0] = h * (17.0 / 48.0);
    w[1] = h * (59.0 / 48.0);
    w[2] = h * (43.0 / 48.0);
    w[3] = h * (49.0 / 48.0);
    w[n - 3] = h * (49.0 / 48.0);
    w[n - 2] = h * (43.0 / 48.0);
    w[n - 1] = h * (59.0 / 48.0);
    w[n] = h * (17.0 / 48.0);
    w
}

/// Negative-semidefinite 6th-order (KO6, -H^{-1} D_3^T W D_3) SBP Kreiss-Oliger dissipation
/// weighted by (1 - rho_mid^2)^2 >= 0 (and smoothly tapered at the left excision boundary when
/// excised), guaranteeing <u, D_KO6 u>_H <= 0 while preserving 4th-order accuracy at both scri^+
/// and the excision cut.
fn apply_sbp_ko6_slice(
    u: &[f64],
    rho: &[f64],
    w_h: &[f64],
    eps_ko: f64,
    taper_left: bool,
    out: &mut [f64],
) {
    let n = u.len() - 1;
    for v in out.iter_mut() {
        *v = 0.0;
    }
    if eps_ko == 0.0 || n < 3 {
        return;
    }
    let rho_a = rho[0];
    let span = (1.0 - rho_a).max(1e-12);
    for i in 0..=(n - 3) {
        let rho_mid = 0.5 * (rho[i + 1] + rho[i + 2]);
        let om_mid = (1.0 - rho_mid * rho_mid).max(0.0);
        let left_fac = if taper_left {
            let s = ((rho_mid - rho_a) / span).clamp(0.0, 1.0);
            s * s
        } else {
            1.0
        };
        let w_loc = eps_ko * om_mid * om_mid * left_fac;
        let d3 = -u[i] + 3.0 * u[i + 1] - 3.0 * u[i + 2] + u[i + 3];
        let s = -w_loc * d3;
        out[i] += (-s) / w_h[i];
        out[i + 1] += (3.0 * s) / w_h[i + 1];
        out[i + 2] += (-3.0 * s) / w_h[i + 2];
        out[i + 3] += s / w_h[i + 3];
    }
}

fn cumulative_integral_from_left_o4(f: &[f64], h: f64, out: &mut [f64]) {
    let n = f.len() - 1;
    out[0] = 0.0;
    let c24 = h / 24.0;
    for i in 0..n {
        let seg = if i == 0 {
            (9.0 * f[0] + 19.0 * f[1] - 5.0 * f[2] + f[3]) * c24
        } else if i == n - 1 {
            (9.0 * f[n] + 19.0 * f[n - 1] - 5.0 * f[n - 2] + f[n - 3]) * c24
        } else {
            (-f[i - 1] + 13.0 * f[i] + 13.0 * f[i + 1] - f[i + 2]) * c24
        };
        out[i + 1] = out[i] + seg;
    }
}

#[inline]
fn d1_left_o4(u: &[f64], h: f64) -> f64 {
    (-25.0 * u[0] + 48.0 * u[1] - 36.0 * u[2] + 16.0 * u[3] - 3.0 * u[4]) / (12.0 * h)
}

fn audit_strand_sbp42_identity(n: usize) -> f64 {
    let h = 1.0 / (n as f64);
    let w = strand_sbp42_weights(n, h);
    let mut u = vec![0.0; n + 1];
    let mut v = vec![0.0; n + 1];
    for i in 0..=n {
        let x = (i as f64) * h;
        u[i] = (1.7 * x + 0.3).sin() + 0.4 * x * x;
        v[i] = (2.3 * x - 0.2).cos() + 0.3 * x * x * x;
    }
    let mut du = vec![0.0; n + 1];
    let mut dv = vec![0.0; n + 1];
    apply_strand_sbp42_d1(&u, h, &mut du);
    apply_strand_sbp42_d1(&v, h, &mut dv);
    let mut lhs = 0.0;
    for i in 0..=n {
        lhs += w[i] * (u[i] * dv[i] + du[i] * v[i]);
    }
    let rhs = u[n] * v[n] - u[0] * v[0];
    (lhs - rhs).abs()
}

fn solve_linear_real(n: usize, a_in: &[f64], b_in: &[f64]) -> Option<Vec<f64>> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv = k;
        let mut best = a[k * n + k].abs();
        for r in (k + 1)..n {
            let v = a[r * n + k].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if best < 1e-18 || !best.is_finite() {
            return None;
        }
        if piv != k {
            for c in k..n {
                a.swap(k * n + c, piv * n + c);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        for r in (k + 1)..n {
            let fac = a[r * n + k] / diag;
            if fac != 0.0 {
                for c in (k + 1)..n {
                    a[r * n + c] -= fac * a[k * n + c];
                }
                b[r] -= fac * b[k];
            }
        }
    }
    let mut x = vec![0.0; n];
    for k in (0..n).rev() {
        let mut sum = b[k];
        for c in (k + 1)..n {
            sum -= a[k * n + c] * x[c];
        }
        let v = sum / a[k * n + k];
        if !v.is_finite() {
            return None;
        }
        x[k] = v;
    }
    Some(x)
}

/// Compact O(N * bw^2) banded linear solver with partial pivoting!
/// Band storage for row `r`, col `c` with `c in [r - kl, r + ku + kl]` (`kl = ku = bw`):
///   stride = 3 * bw + 1, stored at `band[r * stride + (c + bw - r)]`.
struct CompactBand {
    n: usize,
    bw: usize,
    stride: usize,
    data: Vec<f64>,
    rhs: Vec<f64>,
}

impl CompactBand {
    fn new(n: usize, bw: usize) -> Self {
        let stride = 3 * bw + 1;
        Self {
            n,
            bw,
            stride,
            data: vec![0.0; n * stride],
            rhs: vec![0.0; n],
        }
    }

    fn reset(&mut self, n: usize) {
        self.n = n;
        let len = n * self.stride;
        if self.data.len() < len {
            self.data.resize(len, 0.0);
        }
        for v in &mut self.data[..len] {
            *v = 0.0;
        }
        if self.rhs.len() < n {
            self.rhs.resize(n, 0.0);
        }
        for v in &mut self.rhs[..n] {
            *v = 0.0;
        }
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, val: f64) {
        let offset = c + self.bw - r;
        self.data[r * self.stride + offset] = val;
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> f64 {
        let offset = c + self.bw - r;
        self.data[r * self.stride + offset]
    }

    fn solve(&mut self, out: &mut [f64]) {
        let n = self.n;
        let bw = self.bw;
        for k in 0..n {
            let r_max = (k + bw).min(n - 1);
            let mut piv = k;
            let mut best = self.get(k, k).abs();
            for r in (k + 1)..=r_max {
                let v = self.get(r, k).abs();
                if v > best {
                    best = v;
                    piv = r;
                }
            }
            let c_max = (k + 2 * bw).min(n - 1);
            if piv != k {
                for c in k..=c_max {
                    let vk = self.get(k, c);
                    let vp = self.get(piv, c);
                    self.set(k, c, vp);
                    self.set(piv, c, vk);
                }
                self.rhs.swap(k, piv);
            }
            let diag = self.get(k, k);
            for r in (k + 1)..=r_max {
                let fac = self.get(r, k) / diag;
                if fac != 0.0 {
                    for c in (k + 1)..=c_max {
                        let vr = self.get(r, c) - fac * self.get(k, c);
                        self.set(r, c, vr);
                    }
                    self.rhs[r] -= fac * self.rhs[k];
                }
            }
        }
        for k in (0..n).rev() {
            let c_max = (k + 2 * bw).min(n - 1);
            let mut sum = self.rhs[k];
            for c in (k + 1)..=c_max {
                sum -= self.get(k, c) * out[c];
            }
            out[k] = sum / self.get(k, k);
        }
    }
}

// =================================================================================================
// 2. DYNAMICAL HYPERBOLOIDAL EXCISED NONLINEAR SPHERICAL EKG ENGINE
// =================================================================================================

struct EkgScratch {
    n: usize,
    h: f64,
    r0: f64,
    rho: Vec<f64>,
    omega: Vec<f64>,
    phi: Vec<f64>,
    d_phi: Vec<f64>,
    tilde_phi: Vec<f64>,
    tilde_a: Vec<f64>,
    pi_r: Vec<f64>,
    g_mom: Vec<f64>,
    dg_mom: Vec<f64>,
    j_int_in: Vec<f64>,
    j_int_out: Vec<f64>,
    j_dimless: Vec<f64>,
    r_k: Vec<f64>,
    d_psi: Vec<f64>,
    h_rad: Vec<f64>,
    p_ode: Vec<f64>,
    p_int: Vec<f64>,
    q_ode: Vec<f64>,
    q_int: Vec<f64>,
    m_mass: Vec<f64>,
    comp: Vec<f64>,
    v_boost: Vec<f64>,
    tilde_alpha: Vec<f64>,
    d_tau_psi: Vec<f64>,
    flux_a: Vec<f64>,
    d_flux_a: Vec<f64>,
    ko_psi: Vec<f64>,
    ko_q: Vec<f64>,
    p_red: Vec<f64>,
    dp_red: Vec<f64>,
    lapse_sol: Vec<f64>,
    band: CompactBand,
    w_h_cache_ia: usize,
    w_h_act: Vec<f64>,
}

impl EkgScratch {
    fn new(n: usize, r0: f64) -> Self {
        let h = 1.0 / (n as f64);
        let rho: Vec<f64> = (0..=n).map(|i| (i as f64) * h).collect();
        let omega: Vec<f64> = rho.iter().map(|&r| 1.0 - r * r).collect();
        let tilde_a: Vec<f64> = rho
            .iter()
            .map(|&r| 1.0 / (1.0 - r * r + r.powi(4)).sqrt())
            .collect();
        let tilde_alpha: Vec<f64> = rho
            .iter()
            .map(|&r| (1.0 - r * r + r.powi(4)).sqrt())
            .collect();
        let r_k: Vec<f64> = rho.iter().map(|&r| -r).collect();
        let v_boost: Vec<f64> = rho
            .iter()
            .zip(tilde_a.iter())
            .map(|(&r, &ta)| -r * ta)
            .collect();
        let w_h_act = strand_sbp42_weights(n, h);
        Self {
            n,
            h,
            r0,
            rho,
            omega,
            phi: vec![0.0; n + 1],
            d_phi: vec![0.0; n + 1],
            tilde_phi: vec![0.0; n + 1],
            tilde_a,
            pi_r: vec![0.0; n + 1],
            g_mom: vec![0.0; n + 1],
            dg_mom: vec![0.0; n + 1],
            j_int_in: vec![0.0; n + 1],
            j_int_out: vec![0.0; n + 1],
            j_dimless: vec![0.0; n + 1],
            r_k,
            d_psi: vec![0.0; n + 1],
            h_rad: vec![0.0; n + 1],
            p_ode: vec![0.0; n + 1],
            p_int: vec![0.0; n + 1],
            q_ode: vec![0.0; n + 1],
            q_int: vec![0.0; n + 1],
            m_mass: vec![0.0; n + 1],
            comp: vec![0.0; n + 1],
            v_boost,
            tilde_alpha,
            d_tau_psi: vec![0.0; n + 1],
            flux_a: vec![0.0; n + 1],
            d_flux_a: vec![0.0; n + 1],
            ko_psi: vec![0.0; n + 1],
            ko_q: vec![0.0; n + 1],
            p_red: vec![0.0; n + 1],
            dp_red: vec![0.0; n + 1],
            lapse_sol: vec![0.0; n + 1],
            band: CompactBand::new(n + 1, 4),
            w_h_cache_ia: 0,
            w_h_act,
        }
    }

    fn ensure_weights(&mut self, i_a: usize) {
        if self.w_h_cache_ia != i_a {
            let m = self.n - i_a;
            self.w_h_act = strand_sbp42_weights(m, self.h);
            self.w_h_cache_ia = i_a;
        }
    }
}

fn solve_cmc_lapse_ode_active(
    sc: &mut EkgScratch,
    i_a: usize,
    g_grav: f64,
    inner_alpha_bc: Option<f64>,
) -> (f64, bool) {
    let n = sc.n;
    let h = sc.h;
    let m = n - i_a;
    let sz = m + 1;

    if g_grav == 0.0 && i_a == 0 {
        for i in 0..=n {
            let r = sc.rho[i];
            sc.tilde_alpha[i] = (1.0 - r * r + r.powi(4)).sqrt();
        }
        return (0.0, true);
    }

    for k in 0..sz {
        let i = i_a + k;
        let r = sc.rho[i];
        sc.p_red[k] = 1.0 / (sc.tilde_a[i] * (1.0 + r * r));
    }
    // Exact 4th-order derivative of p_red on [0..sz] matching the 4th-order elliptic lapse stencil
    // (avoids 2nd-order SBP boundary truncation in dp_red near the trapped excision boundary).
    let inv_12h = 1.0 / (12.0 * h);
    sc.dp_red[0] = (-25.0 * sc.p_red[0]
        + 48.0 * sc.p_red[1]
        - 36.0 * sc.p_red[2]
        + 16.0 * sc.p_red[3]
        - 3.0 * sc.p_red[4])
        * inv_12h;
    sc.dp_red[1] = (-3.0 * sc.p_red[0]
        - 10.0 * sc.p_red[1]
        + 18.0 * sc.p_red[2]
        - 6.0 * sc.p_red[3]
        + sc.p_red[4])
        * inv_12h;
    for k in 2..(m - 1) {
        sc.dp_red[k] = (sc.p_red[k - 2]
            - 8.0 * sc.p_red[k - 1]
            + 8.0 * sc.p_red[k + 1]
            - sc.p_red[k + 2])
            * inv_12h;
    }
    sc.dp_red[m - 1] = (-sc.p_red[m - 4]
        + 6.0 * sc.p_red[m - 3]
        - 18.0 * sc.p_red[m - 2]
        + 10.0 * sc.p_red[m - 1]
        + 3.0 * sc.p_red[m])
        * inv_12h;
    sc.dp_red[m] = (3.0 * sc.p_red[m - 4]
        - 16.0 * sc.p_red[m - 3]
        + 36.0 * sc.p_red[m - 2]
        - 48.0 * sc.p_red[m - 1]
        + 25.0 * sc.p_red[m])
        * inv_12h;

    sc.band.reset(sz);
    if i_a == 0 {
        sc.band.set(0, 0, -25.0);
        sc.band.set(0, 1, 48.0);
        sc.band.set(0, 2, -36.0);
        sc.band.set(0, 3, 16.0);
        sc.band.set(0, 4, -3.0);
        sc.band.rhs[0] = 0.0;
    } else {
        sc.band.set(0, 0, 1.0);
        sc.band.rhs[0] = inner_alpha_bc.unwrap_or(1.0 / sc.tilde_a[i_a]);
    }
    sc.band.set(m, m, 1.0);
    sc.band.rhs[m] = 1.0;

    let inv_h = 1.0 / h;
    let inv_h2 = inv_h * inv_h;

    for k in 1..m {
        let i = i_a + k;
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        let ta = sc.tilde_a[i];
        let pr = sc.p_red[k];
        let dpr = sc.dp_red[k];
        let j_over_r2 = if r > 1e-12 { sc.j_dimless[i] / (r * r) } else { 0.0 };
        let j_over_r3 = if r > 1e-12 { j_over_r2 / r } else { 0.0 };
        let pi_r_over_r = if r > 1e-12 { sc.pi_r[i] / r } else { 0.0 };

        let pole_rem = ta * ta
            * (-3.0 * (1.0 + 3.0 * r * r)
                + 12.0 * r * r * om * (1.0 - sc.comp[i])
                + 12.0 * r * r * om * j_over_r2 * (-2.0 * r + om * om * j_over_r2));
        let matter_k = (op2 * op2)
            * (ta * ta)
            * (6.0 * om * om * om * j_over_r3 * j_over_r3
                + 2.0 * g_grav * om * pi_r_over_r * pi_r_over_r);
        let c2 = om;
        let c1 = om * (2.0 / r + dpr / pr) + 6.0 * r;
        let c0 = 6.0 + 2.0 * r * (dpr / pr) + pole_rem - matter_k;

        let d2 = c2 * inv_h2 / 12.0;
        let d1 = c1 * inv_h / 12.0;
        if k >= 2 && k <= m - 2 {
            sc.band.set(k, k - 2, -d2 + d1);
            sc.band.set(k, k - 1, 16.0 * d2 - 8.0 * d1);
            sc.band.set(k, k, -30.0 * d2 + c0);
            sc.band.set(k, k + 1, 16.0 * d2 + 8.0 * d1);
            sc.band.set(k, k + 2, -d2 - d1);
        } else if k == 1 {
            sc.band.set(1, 0, 11.0 * d2 - 3.0 * d1);
            sc.band.set(1, 1, -20.0 * d2 - 10.0 * d1 + c0);
            sc.band.set(1, 2, 6.0 * d2 + 18.0 * d1);
            sc.band.set(1, 3, 4.0 * d2 - 6.0 * d1);
            sc.band.set(1, 4, -d2 + d1);
        } else {
            sc.band.set(k, m - 4, -d2 - d1);
            sc.band.set(k, m - 3, 4.0 * d2 + 6.0 * d1);
            sc.band.set(k, m - 2, 6.0 * d2 - 18.0 * d1);
            sc.band.set(k, m - 1, -20.0 * d2 + 10.0 * d1 + c0);
            sc.band.set(k, m, 11.0 * d2 + 3.0 * d1);
        }
    }

    sc.band.solve(&mut sc.lapse_sol[..sz]);
    let mut all_positive = true;
    for k in 0..sz {
        let v = sc.lapse_sol[k];
        if !v.is_finite() || v <= 0.0 {
            all_positive = false;
        }
        sc.tilde_alpha[i_a + k] = v;
    }

    let mut max_res = 0.0_f64;
    for k in 2..(m - 2) {
        let i = i_a + k;
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        let ta = sc.tilde_a[i];
        let pr = sc.p_red[k];
        let dpr = sc.dp_red[k];
        let j_over_r2 = sc.j_dimless[i] / (r * r);
        let j_over_r3 = j_over_r2 / r;
        let pi_r_over_r = sc.pi_r[i] / r;
        let pole_rem = ta * ta
            * (-3.0 * (1.0 + 3.0 * r * r)
                + 12.0 * r * r * om * (1.0 - sc.comp[i])
                + 12.0 * r * r * om * j_over_r2 * (-2.0 * r + om * om * j_over_r2));
        let matter_k = (op2 * op2)
            * (ta * ta)
            * (6.0 * om * om * om * j_over_r3 * j_over_r3
                + 2.0 * g_grav * om * pi_r_over_r * pi_r_over_r);
        let c2 = om;
        let c1 = om * (2.0 / r + dpr / pr) + 6.0 * r;
        let c0 = 6.0 + 2.0 * r * (dpr / pr) + pole_rem - matter_k;
        let s = &sc.lapse_sol;
        let y2 = (-s[k - 2] + 16.0 * s[k - 1] - 30.0 * s[k] + 16.0 * s[k + 1] - s[k + 2])
            * (inv_h2 / 12.0);
        let y1 = (s[k - 2] - 8.0 * s[k - 1] + 8.0 * s[k + 1] - s[k + 2]) * (inv_h / 12.0);
        let res = (c2 * y2 + c1 * y1 + c0 * s[k]).abs();
        if res > max_res {
            max_res = res;
        }
    }
    (max_res, all_positive)
}

#[derive(Clone, Copy)]
enum InnerBoundaryMode {
    FreeOutflow,
    ClampedDirichlet,
    IncomingSatDrive(f64),
}

#[derive(Clone, Debug)]
struct RhsDiagnostics {
    m_bondi: f64,
    news_raw: f64,
    max_comp: f64,
    min_one_minus_v: f64,
    r_ah: Option<f64>,
    m_ah: f64,
    exc_lambda_in: f64,
    exc_lambda_out: f64,
    scri_lambda_in: f64,
    scri_lambda_out: f64,
    rhs_m_exc: f64,
    rhs_j_phys_exc: f64,
    constraint_res: f64,
    lapse_res: f64,
    state_valid: bool,
}

fn eval_ekg_rhs_active(
    psi: &[f64],
    q_mom: &[f64],
    i_a: usize,
    m_exc: f64,
    j_phys_exc: f64,
    g_grav: f64,
    eps_ko: f64,
    inner_bc_mode: InnerBoundaryMode,
    sc: &mut EkgScratch,
    rhs_psi: &mut [f64],
    rhs_q: &mut [f64],
) -> RhsDiagnostics {
    let n = sc.n;
    let h = sc.h;
    let r0 = sc.r0;
    let m = n - i_a;
    let sz = m + 1;
    sc.ensure_weights(i_a);

    // 1. Strand 4-2 SBP spatial derivatives d_rho psi and d_rho phi on active slice [i_a..=n]
    apply_strand_sbp42_d1(&psi[i_a..=n], h, &mut sc.d_psi[i_a..=n]);
    for i in i_a..=n {
        if i == 0 {
            sc.phi[0] = d1_left_o4(&psi[0..5], h) / r0;
        } else if i == n {
            sc.phi[n] = 0.0;
        } else {
            sc.phi[i] = (sc.omega[i] * psi[i]) / (r0 * sc.rho[i]);
        }
    }
    apply_strand_sbp42_d1(&sc.phi[i_a..=n], h, &mut sc.d_phi[i_a..=n]);
    if i_a == 0 {
        sc.d_phi[0] = 0.0;
    }
    for i in i_a..=n {
        let r = sc.rho[i];
        sc.tilde_phi[i] = sc.d_phi[i] / (r0 * (1.0 + r * r));
    }

    // 2. Coupled nonlinear Hamiltonian + Momentum constraints on [i_a..=n]
    let sz_joint = 2 * sz;
    let i_s = ((3 * n) / 4).max(i_a + 6).min(n - 6);
    let eval_res = |x: &[f64], sc: &mut EkgScratch| -> Option<(Vec<f64>, Vec<f64>, Vec<f64>, f64, f64)> {
        let mut raw_u_v = vec![0.0; sz];
        let mut raw_rk_v = vec![0.0; sz];
        for k in 0..sz {
            let i = i_a + k;
            if i == 0 {
                sc.pi_r[0] = 0.0;
            } else {
                let r = sc.rho[i];
                let om = sc.omega[i];
                let op2 = 1.0 + r * r;
                sc.pi_r[i] = (om / (r0 * op2)) * x[k] * q_mom[i] + (x[sz + k] / (r0 * r)) * psi[i];
            }
        }
        if g_grav == 0.0 {
            for k in 0..sz {
                let i = i_a + k;
                sc.j_dimless[i] = 0.0;
                raw_rk_v[k] = -sc.rho[i];
            }
        } else {
            for k in 0..sz {
                let i = i_a + k;
                let r = sc.rho[i];
                sc.g_mom[i] = g_grav * r0 * r * r * sc.pi_r[i] * sc.tilde_phi[i];
            }
            // Direct 4th-order Volterra integral on strong-field [i_a..=i_s] (zero boundary cancellation)
            for i in i_a..=i_s {
                let r = sc.rho[i];
                let om = sc.omega[i];
                sc.j_int_in[i] = ((1.0 + r * r) * sc.g_mom[i]) / (om * om);
            }
            cumulative_integral_from_left_o4(&sc.j_int_in[i_a..=i_s], h, &mut sc.j_int_out[i_a..=i_s]);
            for i in i_a..=i_s {
                let r = sc.rho[i];
                let om = sc.omega[i];
                let j_phys_i = j_phys_exc + sc.j_int_out[i];
                sc.j_dimless[i] = if i == 0 { 0.0 } else { om * j_phys_i };
                let j_over_r2 = if i == 0 { 0.0 } else { sc.j_dimless[i] / (r * r) };
                raw_rk_v[i - i_a] = -r + om * om * j_over_r2;
            }
            // Exact log-regularized split on weak-field asymptotic [i_s..=n] reaching scri^+
            let j_phys_s = j_phys_exc + sc.j_int_out[i_s];
            let om_s = sc.omega[i_s];
            let rho_s = sc.rho[i_s];
            apply_strand_sbp42_d1(&sc.g_mom[i_s..=n], h, &mut sc.dg_mom[i_s..=n]);
            let c1 = sc.dg_mom[n];
            for i in i_s..n {
                sc.j_int_in[i] = (sc.rho[i] * (sc.dg_mom[i] - c1)) / sc.omega[i];
            }
            sc.j_int_in[n] = 4.0 * sc.j_int_in[n - 1]
                - 6.0 * sc.j_int_in[n - 2]
                + 4.0 * sc.j_int_in[n - 3]
                - sc.j_int_in[n - 4];
            cumulative_integral_from_left_o4(&sc.j_int_in[i_s..=n], h, &mut sc.j_int_out[i_s..=n]);
            let c_start_s = j_phys_s - (rho_s * sc.g_mom[i_s]) / om_s;
            for i in (i_s + 1)..=n {
                let r = sc.rho[i];
                let om = sc.omega[i];
                sc.j_dimless[i] = if i == n {
                    sc.g_mom[n]
                } else {
                    r * sc.g_mom[i]
                        + om * (c_start_s - sc.j_int_out[i] + 0.5 * c1 * (om / om_s).ln())
                };
                let j_over_r2 = sc.j_dimless[i] / (r * r);
                raw_rk_v[i - i_a] = -r + om * om * j_over_r2;
            }
        }
        for k in 0..sz {
            let i = i_a + k;
            if i == 0 {
                sc.h_rad[0] = 0.0;
            } else {
                let r = sc.rho[i];
                let op2 = 1.0 + r * r;
                sc.h_rad[i] = (x[k] * q_mom[i] + raw_rk_v[k] * sc.d_psi[i]) / (r0 * op2);
            }
        }
        for k in 0..sz {
            let i = i_a + k;
            let r = sc.rho[i];
            let om = sc.omega[i];
            let op2 = 1.0 + r * r;
            let tp2 = sc.tilde_phi[i] * sc.tilde_phi[i];
            sc.p_ode[i] = g_grav * r0 * r0 * r * op2 * om * tp2;
        }
        cumulative_integral_from_left_o4(&sc.p_ode[i_a..=n], h, &mut sc.p_int[i_a..=n]);
        for k in 0..sz {
            let i = i_a + k;
            let r = sc.rho[i];
            let op2 = 1.0 + r * r;
            let tp2 = sc.tilde_phi[i] * sc.tilde_phi[i];
            let hr = sc.h_rad[i];
            let q_src = 0.5 * r0 * op2 * (hr * hr + r0 * r0 * r * r * tp2);
            sc.q_ode[i] = sc.p_int[i].exp() * q_src;
        }
        cumulative_integral_from_left_o4(&sc.q_ode[i_a..=n], h, &mut sc.q_int[i_a..=n]);
        for k in 0..sz {
            let i = i_a + k;
            sc.m_mass[i] = (-sc.p_int[i]).exp() * (m_exc + sc.q_int[i]);
            sc.comp[i] = if i == 0 || i == n {
                0.0
            } else {
                (2.0 * g_grav * sc.omega[i] * sc.m_mass[i]) / (r0 * sc.rho[i])
            };
        }
        let mut g_joint = vec![0.0; sz_joint];
        let mut res_inf = 0.0_f64;
        let mut ta_res = 0.0_f64;
        for k in 0..sz {
            let i = i_a + k;
            let om = sc.omega[i];
            let inv_ta2 = om * om * (1.0 - sc.comp[i]) + raw_rk_v[k] * raw_rk_v[k];
            if !inv_ta2.is_finite() || inv_ta2 <= 0.0 {
                return None;
            }
            let raw_u = inv_ta2.sqrt();
            raw_u_v[k] = raw_u;
            let du = raw_u - x[k];
            let drk = raw_rk_v[k] - x[sz + k];
            g_joint[k] = du;
            g_joint[sz + k] = drk;
            res_inf = res_inf.max(du.abs()).max(drk.abs());
            let dta = (1.0 / raw_u - 1.0 / x[k]).abs();
            if dta > ta_res {
                ta_res = dta;
            }
        }
        Some((g_joint, raw_u_v, raw_rk_v, res_inf, ta_res))
    };

    let mut x_cur = vec![0.0; sz_joint];
    for k in 0..sz {
        let i = i_a + k;
        x_cur[k] = 1.0 / sc.tilde_a[i].max(1e-6);
        x_cur[sz + k] = sc.r_k[i];
    }
    let warm_comp = sc.comp[i_a..=n].iter().cloned().fold(0.0_f64, f64::max);
    let aa_iters = if g_grav == 0.0 { 1 } else { 32 };
    let m_aa = 8usize;
    let mut hist_x: Vec<Vec<f64>> = Vec::with_capacity(m_aa + 1);
    let mut hist_g: Vec<Vec<f64>> = Vec::with_capacity(m_aa + 1);
    let mut constraint_res = 0.0_f64;
    let mut best_res = f64::INFINITY;
    let mut best_x = x_cur.clone();
    let mut domain_ok = true;
    let mut converged = g_grav == 0.0;
    let beta_aa = if warm_comp > 0.70 { 0.25 } else { 0.45 };

    for _iter in 0..aa_iters {
        let Some((g_joint, raw_u_v, raw_rk_v, res_inf, ta_res)) = eval_res(&x_cur, sc) else {
            domain_ok = false;
            break;
        };
        constraint_res = res_inf;
        if res_inf < best_res {
            best_res = res_inf;
            best_x = x_cur.clone();
        }
        if (res_inf < 1e-12 && ta_res < 1e-10) || g_grav == 0.0 {
            constraint_res = res_inf.max(ta_res);
            converged = true;
            for k in 0..sz {
                let i = i_a + k;
                x_cur[k] = raw_u_v[k];
                x_cur[sz + k] = raw_rk_v[k];
                sc.r_k[i] = raw_rk_v[k];
                sc.tilde_a[i] = 1.0 / raw_u_v[k];
                sc.v_boost[i] = raw_rk_v[k] / raw_u_v[k];
            }
            break;
        }
        if res_inf > 25.0 * best_res && hist_x.len() > 1 {
            x_cur = best_x.clone();
            break;
        }
        hist_x.push(x_cur.clone());
        hist_g.push(g_joint.clone());
        if hist_x.len() > m_aa + 1 {
            hist_x.remove(0);
            hist_g.remove(0);
        }
        let mk = hist_x.len() - 1;
        let mut next_x = vec![0.0; sz_joint];
        for j in 0..sz_joint {
            next_x[j] = x_cur[j] + beta_aa * g_joint[j];
        }
        if mk >= 1 {
            let mut ata = vec![0.0; mk * mk];
            let mut atb = vec![0.0; mk];
            let mut max_diag = 0.0_f64;
            for p in 0..mk {
                for q in 0..mk {
                    let mut dot = 0.0;
                    for j in 0..sz_joint {
                        dot += (hist_g[p + 1][j] - hist_g[p][j]) * (hist_g[q + 1][j] - hist_g[q][j]);
                    }
                    ata[p * mk + q] = dot;
                    if p == q && dot > max_diag {
                        max_diag = dot;
                    }
                }
                let mut rhs_p = 0.0;
                for j in 0..sz_joint {
                    rhs_p += (hist_g[p + 1][j] - hist_g[p][j]) * g_joint[j];
                }
                atb[p] = rhs_p;
            }
            let reg = 1e-12 * max_diag.max(1e-30);
            for p in 0..mk {
                ata[p * mk + p] += reg;
            }
            if let Some(gamma) = solve_linear_real(mk, &ata, &atb) {
                let mut cand = next_x.clone();
                let mut cand_ok = true;
                for j in 0..mk {
                    let gj = gamma[j];
                    for l in 0..sz_joint {
                        cand[l] -= gj
                            * ((hist_x[j + 1][l] - hist_x[j][l])
                                + beta_aa * (hist_g[j + 1][l] - hist_g[j][l]));
                    }
                }
                for k in 0..sz {
                    if !cand[k].is_finite()
                        || cand[k] <= 1e-5
                        || cand[k] > 30.0
                        || !cand[sz + k].is_finite()
                    {
                        cand_ok = false;
                        break;
                    }
                }
                if cand_ok {
                    next_x = cand;
                }
            }
        }
        x_cur = next_x;
    }

    // Fallback damped Picard refinement if Anderson needed extra polish
    if !converged && domain_ok {
        x_cur = best_x.clone();
        for _p in 0..40 {
            let Some((g_joint, raw_u_v, raw_rk_v, res_inf, ta_res)) = eval_res(&x_cur, sc) else {
                domain_ok = false;
                break;
            };
            constraint_res = res_inf.max(ta_res);
            if res_inf < 1e-11 && ta_res < 1e-9 {
                converged = true;
                for k in 0..sz {
                    let i = i_a + k;
                    x_cur[k] = raw_u_v[k];
                    x_cur[sz + k] = raw_rk_v[k];
                    sc.r_k[i] = raw_rk_v[k];
                    sc.tilde_a[i] = 1.0 / raw_u_v[k];
                    sc.v_boost[i] = raw_rk_v[k] / raw_u_v[k];
                }
                break;
            }
            for j in 0..sz_joint {
                x_cur[j] += 0.35 * g_joint[j];
            }
        }
    }
    if !converged && constraint_res > 1e-8 {
        domain_ok = false;
    }

    for k in 0..sz {
        let i = i_a + k;
        if i == 0 {
            sc.h_rad[0] = 0.0;
        } else {
            let r = sc.rho[i];
            let op2 = 1.0 + r * r;
            sc.h_rad[i] = (x_cur[k] * q_mom[i] + sc.r_k[i] * sc.d_psi[i]) / (r0 * op2);
        }
    }

    // 3. Linear 4th-order compact-banded CMC lapse ODE (ZERO silent lapse clamps!)
    let inner_bc = if i_a > 0 {
        Some(1.0 / sc.tilde_a[i_a])
    } else {
        None
    };
    let (lapse_res, lapse_pos) = if domain_ok {
        solve_cmc_lapse_ode_active(sc, i_a, g_grav, inner_bc)
    } else {
        (f64::INFINITY, false)
    };
    let state_valid = domain_ok && lapse_pos;

    // 4. Conservation-form Strand 4-2 SBP RHS for (psi, P_psi)
    for i in i_a..=n {
        sc.d_tau_psi[i] = if i == 0 { 0.0 } else { sc.tilde_alpha[i] * sc.h_rad[i] };
    }
    let news_raw = sc.d_tau_psi[n];

    for i in i_a..=n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        sc.flux_a[i] = sc.v_boost[i] * sc.d_tau_psi[i]
            + om * om
                * (sc.tilde_alpha[i] * sc.tilde_a[i] / (r0 * op2))
                * (1.0 - sc.comp[i])
                * sc.d_psi[i];
    }
    apply_strand_sbp42_d1(&sc.flux_a[i_a..=n], h, &mut sc.d_flux_a[i_a..=n]);
    apply_sbp_ko6_slice(
        &psi[i_a..=n],
        &sc.rho[i_a..=n],
        &sc.w_h_act,
        eps_ko,
        i_a > 0,
        &mut sc.ko_psi[i_a..=n],
    );
    apply_sbp_ko6_slice(
        &q_mom[i_a..=n],
        &sc.rho[i_a..=n],
        &sc.w_h_act,
        eps_ko,
        i_a > 0,
        &mut sc.ko_q[i_a..=n],
    );

    for i in i_a..=n {
        if i == 0 {
            rhs_psi[0] = 0.0;
            rhs_q[0] = 0.0;
        } else {
            let r = sc.rho[i];
            let op2 = 1.0 + r * r;
            let pot = if i < n {
                (sc.tilde_alpha[i] * sc.tilde_a[i] * op2 / (r0 * r * r)) * sc.comp[i] * psi[i]
            } else {
                0.0
            };
            rhs_psi[i] = sc.d_tau_psi[i] + sc.ko_psi[i];
            rhs_q[i] = sc.d_flux_a[i] - pot + sc.ko_q[i];
        }
    }

    // Optional negative-control inner boundary condition (used ONLY in super-horizon Control A!)
    if i_a > 0 && state_valid {
        match inner_bc_mode {
            InnerBoundaryMode::FreeOutflow => {}
            InnerBoundaryMode::ClampedDirichlet => {
                rhs_psi[i_a] = 0.0;
                rhs_q[i_a] = 0.0;
            }
            InnerBoundaryMode::IncomingSatDrive(drive_w) => {
                // SAT penalty imposing incoming characteristic w_+ = P_psi - d_rho psi = drive_w
                // ONLY physically admitted when lambda_out(i_a) > 0 (super-horizon boundary)!
                let u_a = 1.0 / sc.tilde_a[i_a];
                let c_a = sc.tilde_alpha[i_a] * u_a / (r0 * (1.0 + sc.rho[i_a] * sc.rho[i_a]));
                let lout_a = c_a * (1.0 - sc.v_boost[i_a]);
                if lout_a > 0.0 {
                    let w_in_cur = q_mom[i_a] - sc.d_psi[i_a];
                    let tau_sat = lout_a / sc.w_h_act[0];
                    rhs_q[i_a] -= tau_sat * (w_in_cur - drive_w);
                }
            }
        }
    }

    // 5. Exact SBP-flux-consistent boundary metric ODEs (m_exc, J_phys_exc) when excised (i_a > 0)
    let (rhs_m_exc, rhs_j_phys_exc) = if i_a > 0 && state_valid {
        let r = sc.rho[i_a];
        let om = sc.omega[i_a];
        let op2_a = 1.0 + r * r;
        let u_a = 1.0 / sc.tilde_a[i_a];
        // Use the exact same SBP boundary values (sc.h_rad[i_a], sc.tilde_phi[i_a]) that enter
        // sc.flux_a[i_a] so the discrete boundary mass flux cancels identically across i_a!
        let rhs_m = sc.tilde_alpha[i_a]
            * u_a
            * sc.h_rad[i_a]
            * (sc.v_boost[i_a] * sc.h_rad[i_a]
                + om * sc.tilde_a[i_a] * (1.0 - sc.comp[i_a]) * r0 * r * sc.tilde_phi[i_a]);

        let mut alpha_5 = [0.0; 5];
        for j in 0..5 {
            let idx = i_a + j;
            alpha_5[j] = sc.tilde_alpha[idx] / sc.omega[idx];
        }
        let r_phys_a = r0 * r / om;
        let dr_drho = r0 * op2_a / (om * om);
        let d_r_alpha = d1_left_o4(&alpha_5, h) / dr_drho;
        let kth_a = sc.r_k[i_a] / (om * r_phys_a);
        let a_a = om * sc.tilde_a[i_a];
        let alpha_a = alpha_5[0];
        let tp2_a = sc.tilde_phi[i_a] * sc.tilde_phi[i_a];
        let q_src_a = 0.5 * r0 * op2_a * (sc.h_rad[i_a] * sc.h_rad[i_a] + r0 * r0 * r * r * tp2_a);
        let d_r_m_a = (q_src_a - sc.p_ode[i_a] * sc.m_mass[i_a]) / dr_drho;
        let d_tau_kth = alpha_a
            * ((-3.0 / r0) * kth_a - 2.0 * kth_a * kth_a
                + g_grav * sc.m_mass[i_a] / r_phys_a.powi(3)
                + g_grav * d_r_m_a / (r_phys_a * r_phys_a))
            - d_r_alpha / (a_a * a_a * r_phys_a);
        let rhs_j = (r_phys_a.powi(3) / (r0 * r0)) * d_tau_kth;
        (rhs_m, rhs_j)
    } else {
        (0.0, 0.0)
    };

    // 6. Apparent horizon finder & radial characteristic speeds
    let mut max_comp = 0.0_f64;
    let mut min_one_minus_v = f64::INFINITY;
    for i in i_a.max(1)..n {
        if sc.comp[i] > max_comp {
            max_comp = sc.comp[i];
        }
        let exp_out = 1.0 - sc.v_boost[i];
        if exp_out < min_one_minus_v {
            min_one_minus_v = exp_out;
        }
    }
    let mut r_ah = None;
    let mut m_ah = 0.0;
    for i in (i_a.max(1)..(n - 1)).rev() {
        let e_i = 1.0 - sc.v_boost[i];
        let e_next = 1.0 - sc.v_boost[i + 1];
        if e_i <= 0.0 && e_next > 0.0 && sc.r_k[i] > 0.0 {
            let frac = (-e_i) / (e_next - e_i);
            let rh = sc.rho[i] + frac * h;
            let omh = 1.0 - rh * rh;
            r_ah = Some(r0 * rh / omh);
            m_ah = sc.m_mass[i] + frac * (sc.m_mass[i + 1] - sc.m_mass[i]);
            break;
        }
    }

    let u_exc = 1.0 / sc.tilde_a[i_a];
    let c_fac_exc = sc.tilde_alpha[i_a] * u_exc / (r0 * (1.0 + sc.rho[i_a] * sc.rho[i_a]));
    let exc_lambda_out = c_fac_exc * (1.0 - sc.v_boost[i_a]);
    let exc_lambda_in = -c_fac_exc * (1.0 + sc.v_boost[i_a]);

    let u_scri = 1.0 / sc.tilde_a[n];
    let c_fac_scri = sc.tilde_alpha[n] * u_scri / (r0 * 2.0);
    let scri_lambda_out = c_fac_scri * (1.0 - sc.v_boost[n]);
    let scri_lambda_in = -c_fac_scri * (1.0 + sc.v_boost[n]);

    RhsDiagnostics {
        m_bondi: sc.m_mass[n],
        news_raw,
        max_comp,
        min_one_minus_v,
        r_ah,
        m_ah,
        exc_lambda_in,
        exc_lambda_out,
        scri_lambda_in,
        scri_lambda_out,
        rhs_m_exc,
        rhs_j_phys_exc,
        constraint_res,
        lapse_res,
        state_valid,
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum TimeIntegrator {
    Rk4,
    CkRk54,
}

#[derive(Clone, Debug)]
struct CollapseRunSummary {
    label: String,
    n_grid: usize,
    integrator: String,
    amplitude: f64,
    gravity_coupling_g: f64,
    r0_scale: f64,
    excision_enabled: bool,
    tau_target: f64,
    tau_end: f64,
    terminated_early: bool,
    n_steps: usize,
    m_adm_initial: f64,
    m_bondi_final: f64,
    delta_m_bondi: f64,
    e_rad_bondi: f64,
    bondi_balance_rel_err: f64,
    monotone_bondi_mass: bool,
    max_bondi_upward_glitch: f64,
    apparent_horizon_formed: bool,
    tau_apparent_horizon: Option<f64>,
    r_ah_initial: Option<f64>,
    r_ah_final: Option<f64>,
    m_ah_initial: f64,
    m_ah_final: f64,
    horizon_mass_growth_delta: f64,
    horizon_area_initial: f64,
    horizon_area_final: f64,
    j_phys_final: f64,
    monotone_horizon_mass_second_law: bool,
    max_horizon_downward_glitch: f64,
    exterior_energy_remaining_final: f64,
    exterior_energy_remaining_indep: f64,
    exterior_mass_split_rel_err: f64,
    adm_horizon_radiation_closure_rel_err: f64,
    excision_activated: bool,
    excision_shifts_count: usize,
    excision_rho_final: f64,
    r_exc_final: f64,
    r_exc_over_r_ah_final: Option<f64>,
    excision_lambda_in_final: f64,
    excision_lambda_out_final: f64,
    max_excision_char_speed: f64,
    outflow_only_verified_every_step: bool,
    scri_lambda_in: f64,
    scri_lambda_out: f64,
    max_compaction_2gm_over_r: f64,
    min_outgoing_expansion_1_minus_v: f64,
    min_lapse_rescaled: f64,
    min_lapse_post_excision: f64,
    lapse_clamps_triggered: usize,
    lapse_nonpositive_aborts: usize,
    max_constraint_res: f64,
    max_lapse_ode_res: f64,
    scri_peak_abs_psi: f64,
    scri_late_abs_psi: f64,
    scri_ringdown_decay_ratio: f64,
    price_tail_exponent_measured: Option<f64>,
    price_tail_exponent_unshifted_window: Option<f64>,
    price_tail_local_p_unshifted_tau6: Option<f64>,
    price_tail_local_p_unshifted_tau10: Option<f64>,
    price_tail_local_p_unshifted_tau14: Option<f64>,
    price_tail_local_p_unshifted_late: Option<f64>,
    price_tail_local_p_shifted_late: Option<f64>,
}

impl CollapseRunSummary {
    fn to_json(&self) -> JsonVal {
        JsonVal::Obj(vec![
            ("adm_horizon_radiation_closure_rel_err", JsonVal::Float(self.adm_horizon_radiation_closure_rel_err)),
            ("amplitude", JsonVal::Float(self.amplitude)),
            ("apparent_horizon_formed", JsonVal::Bool(self.apparent_horizon_formed)),
            ("bondi_balance_rel_err", JsonVal::Float(self.bondi_balance_rel_err)),
            ("delta_m_bondi", JsonVal::Float(self.delta_m_bondi)),
            ("e_rad_bondi", JsonVal::Float(self.e_rad_bondi)),
            ("excision_activated", JsonVal::Bool(self.excision_activated)),
            ("excision_enabled", JsonVal::Bool(self.excision_enabled)),
            ("excision_lambda_in_final", JsonVal::Float(self.excision_lambda_in_final)),
            ("excision_lambda_out_final", JsonVal::Float(self.excision_lambda_out_final)),
            ("excision_rho_final", JsonVal::Float(self.excision_rho_final)),
            ("excision_shifts_count", JsonVal::UInt(self.excision_shifts_count)),
            ("exterior_energy_remaining_final", JsonVal::Float(self.exterior_energy_remaining_final)),
            ("exterior_energy_remaining_indep", JsonVal::Float(self.exterior_energy_remaining_indep)),
            ("exterior_mass_split_rel_err", JsonVal::Float(self.exterior_mass_split_rel_err)),
            ("gravity_coupling_g", JsonVal::Float(self.gravity_coupling_g)),
            ("horizon_area_final", JsonVal::Float(self.horizon_area_final)),
            ("horizon_area_initial", JsonVal::Float(self.horizon_area_initial)),
            ("horizon_mass_growth_delta", JsonVal::Float(self.horizon_mass_growth_delta)),
            ("integrator", JsonVal::Str(self.integrator.clone())),
            ("j_phys_final", JsonVal::Float(self.j_phys_final)),
            ("label", JsonVal::Str(self.label.clone())),
            ("lapse_clamps_triggered", JsonVal::UInt(self.lapse_clamps_triggered)),
            ("lapse_nonpositive_aborts", JsonVal::UInt(self.lapse_nonpositive_aborts)),
            ("m_adm_initial", JsonVal::Float(self.m_adm_initial)),
            ("m_ah_final", JsonVal::Float(self.m_ah_final)),
            ("m_ah_initial", JsonVal::Float(self.m_ah_initial)),
            ("m_bondi_final", JsonVal::Float(self.m_bondi_final)),
            ("max_bondi_upward_glitch", JsonVal::Float(self.max_bondi_upward_glitch)),
            ("max_compaction_2gm_over_r", JsonVal::Float(self.max_compaction_2gm_over_r)),
            ("max_constraint_res", JsonVal::Float(self.max_constraint_res)),
            ("max_excision_char_speed", JsonVal::Float(self.max_excision_char_speed)),
            ("max_horizon_downward_glitch", JsonVal::Float(self.max_horizon_downward_glitch)),
            ("max_lapse_ode_res", JsonVal::Float(self.max_lapse_ode_res)),
            ("min_lapse_post_excision", JsonVal::Float(self.min_lapse_post_excision)),
            ("min_lapse_rescaled", JsonVal::Float(self.min_lapse_rescaled)),
            ("min_outgoing_expansion_1_minus_v", JsonVal::Float(self.min_outgoing_expansion_1_minus_v)),
            ("monotone_bondi_mass", JsonVal::Bool(self.monotone_bondi_mass)),
            ("monotone_horizon_mass_second_law", JsonVal::Bool(self.monotone_horizon_mass_second_law)),
            ("n_grid", JsonVal::UInt(self.n_grid)),
            ("n_steps", JsonVal::UInt(self.n_steps)),
            ("outflow_only_verified_every_step", JsonVal::Bool(self.outflow_only_verified_every_step)),
            ("price_tail_exponent_measured", opt_f64_json(self.price_tail_exponent_measured)),
            ("price_tail_exponent_unshifted_window", opt_f64_json(self.price_tail_exponent_unshifted_window)),
            ("price_tail_local_p_shifted_late", opt_f64_json(self.price_tail_local_p_shifted_late)),
            ("price_tail_local_p_unshifted_late", opt_f64_json(self.price_tail_local_p_unshifted_late)),
            ("price_tail_local_p_unshifted_tau10", opt_f64_json(self.price_tail_local_p_unshifted_tau10)),
            ("price_tail_local_p_unshifted_tau14", opt_f64_json(self.price_tail_local_p_unshifted_tau14)),
            ("price_tail_local_p_unshifted_tau6", opt_f64_json(self.price_tail_local_p_unshifted_tau6)),
            ("r0_scale", JsonVal::Float(self.r0_scale)),
            ("r_ah_final", opt_f64_json(self.r_ah_final)),
            ("r_ah_initial", opt_f64_json(self.r_ah_initial)),
            ("r_exc_final", JsonVal::Float(self.r_exc_final)),
            ("r_exc_over_r_ah_final", opt_f64_json(self.r_exc_over_r_ah_final)),
            ("scri_lambda_in", JsonVal::Float(self.scri_lambda_in)),
            ("scri_lambda_out", JsonVal::Float(self.scri_lambda_out)),
            ("scri_late_abs_psi", JsonVal::Float(self.scri_late_abs_psi)),
            ("scri_peak_abs_psi", JsonVal::Float(self.scri_peak_abs_psi)),
            ("scri_ringdown_decay_ratio", JsonVal::Float(self.scri_ringdown_decay_ratio)),
            ("tau_apparent_horizon", opt_f64_json(self.tau_apparent_horizon)),
            ("tau_end", JsonVal::Float(self.tau_end)),
            ("tau_target", JsonVal::Float(self.tau_target)),
            ("terminated_early", JsonVal::Bool(self.terminated_early)),
        ])
    }
}

/// Independent direct radial quadrature of the Misner-Sharp energy density
/// `dm/drho = Q_src(rho) - P_ode(rho) * m(rho)` from `rho_AH` (or `rho = 0` when no AH exists)
/// out to `scri^+` (`rho = 1`), completely independent of the integrating-factor subtraction
/// `M_B(tau_end) - M_AH(tau_end)`.
fn compute_independent_exterior_energy(
    sc: &EkgScratch,
    i_a: usize,
    r_ah_opt: Option<f64>,
) -> f64 {
    let n = sc.n;
    let h = sc.h;
    let r0 = sc.r0;
    let mut dm_drho = vec![0.0_f64; n + 1];
    for i in i_a..=n {
        let r = sc.rho[i];
        let op2 = 1.0 + r * r;
        let tp2 = sc.tilde_phi[i] * sc.tilde_phi[i];
        let hr = sc.h_rad[i];
        let q_src = 0.5 * r0 * op2 * (hr * hr + r0 * r0 * r * r * tp2);
        dm_drho[i] = q_src - sc.p_ode[i] * sc.m_mass[i];
    }

    let (i_start, frac) = if let Some(r_ah) = r_ah_opt {
        // Invert r_ah = r0 * rho / (1 - rho^2) => rho = (-r0 + sqrt(r0^2 + 4 r_ah^2)) / (2 r_ah)
        let rho_ah = if r_ah > 1e-15 {
            (-r0 + (r0 * r0 + 4.0 * r_ah * r_ah).sqrt()) / (2.0 * r_ah)
        } else {
            0.0
        };
        let pos = (rho_ah / h).clamp(i_a as f64, (n - 1) as f64);
        let idx = (pos.floor() as usize).clamp(i_a, n - 1);
        (idx, (pos - (idx as f64)).clamp(0.0, 1.0))
    } else {
        (0usize, 0.0_f64)
    };

    // Partial sub-interval [rho_ah, rho[i_start + 1]] via trapezoidal rule
    let f_ah = dm_drho[i_start] + frac * (dm_drho[i_start + 1] - dm_drho[i_start]);
    let mut acc = 0.5 * (1.0 - frac) * h * (f_ah + dm_drho[i_start + 1]);

    // Independent composite Simpson's 1/3 rule on [i_start + 1 ..= n] (plus 3/8 or trap on tail)
    let start_full = i_start + 1;
    let rem_intervals = n - start_full;
    if rem_intervals >= 2 {
        let even_end = if rem_intervals % 2 == 0 { n } else { n - 1 };
        let mut s_sum = dm_drho[start_full] + dm_drho[even_end];
        for i in (start_full + 1)..even_end {
            let wt = if (i - start_full) % 2 == 1 { 4.0 } else { 2.0 };
            s_sum += wt * dm_drho[i];
        }
        acc += (h / 3.0) * s_sum;
        if even_end < n {
            acc += 0.5 * h * (dm_drho[n - 1] + dm_drho[n]);
        }
    } else if rem_intervals == 1 {
        acc += 0.5 * h * (dm_drho[start_full] + dm_drho[n]);
    }
    acc.max(0.0)
}

/// Running local power-law decay index `p_loc(tau) = -(tau - origin) * (d psi / d tau) / psi`
/// evaluated via 4th-order central finite difference on the uniformly sampled `scri^+` trace.
fn extract_local_price_tail_index(
    trace: &[(f64, f64)],
    tau_origin: f64,
    tau_eval: f64,
) -> Option<f64> {
    if trace.len() < 6 {
        return None;
    }
    let mut best_idx = None;
    let mut best_dist = f64::INFINITY;
    for (idx, &(t, _)) in trace.iter().enumerate() {
        if idx >= 2 && idx + 2 < trace.len() {
            let d = (t - tau_eval).abs();
            if d < best_dist {
                best_dist = d;
                best_idx = Some(idx);
            }
        }
    }
    let idx = best_idx?;
    let (t, y) = trace[idx];
    if best_dist > 0.1 || t <= tau_origin + 0.5 || y.abs() < 1e-13 {
        return None;
    }
    let dt = trace[idx + 1].0 - trace[idx].0;
    if dt <= 1e-12 {
        return None;
    }
    let dy_dt = (trace[idx - 2].1 - 8.0 * trace[idx - 1].1 + 8.0 * trace[idx + 1].1 - trace[idx + 2].1)
        / (12.0 * dt);
    Some(-(t - tau_origin) * dy_dt / y)
}

fn extract_price_tail_exponent_shifted(
    trace: &[(f64, f64)],
    tau_origin: f64,
    tau_lo: f64,
    tau_hi: f64,
) -> Option<f64> {
    let pts: Vec<(f64, f64)> = trace
        .iter()
        .copied()
        .filter(|&(t, y)| t >= tau_lo && t <= tau_hi && t > tau_origin + 0.25 && y.abs() > 1e-13)
        .collect();
    if pts.len() < 4 {
        return None;
    }
    let n = pts.len() as f64;
    let mean_x = pts.iter().map(|p| (p.0 - tau_origin).ln()).sum::<f64>() / n;
    let mean_y = pts.iter().map(|p| p.1.abs().ln()).sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for &(t, y) in &pts {
        let x = (t - tau_origin).ln();
        let ly = y.abs().ln();
        num += (x - mean_x) * (ly - mean_y);
        den += (x - mean_x) * (x - mean_x);
    }
    if den > 1e-18 {
        Some(-(num / den))
    } else {
        None
    }
}

fn run_dynamical_excision_collapse(
    label: &str,
    n_grid: usize,
    amplitude: f64,
    g_grav: f64,
    r0: f64,
    tau_target: f64,
    excision_enabled: bool,
    integrator: TimeIntegrator,
) -> (CollapseRunSummary, Vec<(f64, f64)>) {
    let mut sc = EkgScratch::new(n_grid, r0);
    let n = n_grid;
    let rho_c = 0.36;
    let w_p = 0.110;
    let mut psi = vec![0.0; n + 1];
    let mut q_mom = vec![0.0; n + 1];
    for i in 1..n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let z = (r - rho_c) / w_p;
        if z * z < 45.0 {
            psi[i] = amplitude * (r / rho_c).powi(3) * om.powi(3) * (-z * z).exp();
        }
    }
    apply_strand_sbp42_d1(&psi, sc.h, &mut q_mom);
    for i in 1..n {
        q_mom[i] *= 0.50;
    }
    q_mom[0] = 0.0;
    q_mom[n] = 0.0;

    let eps_ko = 0.08;
    let scale = (n_grid / 128).max(1);
    let base_steps_per_unit = 320usize; // dt = 1/320 at N=128 (~0.40 * h), exact aligned sampling across 128/256/512!
    let n_steps_total = ((tau_target * (base_steps_per_unit as f64)).round() as usize) * scale;
    let dt = tau_target / (n_steps_total as f64);

    let mut kp1 = vec![0.0; n + 1];
    let mut kq1 = vec![0.0; n + 1];
    let mut kp2 = vec![0.0; n + 1];
    let mut kq2 = vec![0.0; n + 1];
    let mut kp3 = vec![0.0; n + 1];
    let mut kq3 = vec![0.0; n + 1];
    let mut kp4 = vec![0.0; n + 1];
    let mut kq4 = vec![0.0; n + 1];
    let mut tp = vec![0.0; n + 1];
    let mut tq = vec![0.0; n + 1];

    const CK_A: [f64; 5] = [
        0.0,
        -567301805773.0 / 1357537059087.0,
        -2404267990393.0 / 2016746695238.0,
        -3550918686646.0 / 2091501179385.0,
        -1275806237668.0 / 842570457699.0,
    ];
    const CK_B: [f64; 5] = [
        1432997174477.0 / 9575080441755.0,
        5161836677717.0 / 13612068292357.0,
        1720146321549.0 / 2090206949498.0,
        3134564353537.0 / 4481467310338.0,
        2277821191437.0 / 14882151754819.0,
    ];

    let mut i_a = 0usize;
    let mut m_exc = 0.0_f64;
    let mut j_phys_exc = 0.0_f64;

    let d0 = eval_ekg_rhs_active(
        &psi,
        &q_mom,
        i_a,
        m_exc,
        j_phys_exc,
        g_grav,
        eps_ko,
        InnerBoundaryMode::FreeOutflow,
        &mut sc,
        &mut kp1,
        &mut kq1,
    );
    assert!(d0.state_valid, "Initial data must be strictly valid");

    let m0 = d0.m_bondi;
    let mut e_rad = 0.0_f64;
    let mut cur_tau = 0.0_f64;
    let mut steps_done = 0usize;
    let mut terminated_early = false;

    let mut max_comp = d0.max_comp;
    let mut min_exp = d0.min_one_minus_v;
    let mut max_c_res = d0.constraint_res;
    let mut max_l_res = d0.lapse_res;
    let mut min_lapse = sc.tilde_alpha[0..=n].iter().cloned().fold(f64::INFINITY, f64::min);
    let mut min_lapse_post_exc = f64::INFINITY;

    let mut ah_formed = false;
    let mut tau_ah: Option<f64> = None;
    let mut r_ah_init: Option<f64> = None;
    let mut r_ah_last: Option<f64> = None;
    let mut m_ah_init = 0.0_f64;
    let mut m_ah_last = 0.0_f64;
    let mut prev_m_ah = 0.0_f64;
    let mut max_ah_down_glitch = 0.0_f64;

    let mut prev_m_b = m0;
    let mut max_mb_up_glitch = 0.0_f64;
    let mut exc_shifts = 0usize;
    let mut max_exc_speed = f64::NEG_INFINITY;
    let mut outflow_ok_all = true;
    let mut lapse_nonpositive_aborts = 0usize;

    let sample_stride = (base_steps_per_unit / 40) * scale; // 40 exact aligned samples per unit tau!
    let mut scri_trace: Vec<(f64, f64)> = Vec::with_capacity(800);
    scri_trace.push((0.0, psi[n]));
    let mut peak_scri = psi[n].abs();

    let mut d_cur = d0;
    for step in 0..n_steps_total {
        // FSAL reuse: d_cur and (kp1, kq1) already hold the exact RHS and diagnostics at (psi, q_mom)
        if !d_cur.state_valid {
            if sc.tilde_alpha[i_a..=n].iter().any(|&a| !a.is_finite() || a <= 0.0) {
                lapse_nonpositive_aborts += 1;
            }
            terminated_early = true;
            break;
        }
        if let Some(r_ah_val) = d_cur.r_ah {
            if !ah_formed {
                ah_formed = true;
                tau_ah = Some(cur_tau);
                r_ah_init = Some(r_ah_val);
                m_ah_init = d_cur.m_ah;
                prev_m_ah = d_cur.m_ah;
            }
            r_ah_last = Some(r_ah_val);
            m_ah_last = d_cur.m_ah;
            // Synchronized coarse-aligned dynamical excision: evaluate shifts only on shared
            // coarse timestamps (step % scale == 0) once the horizon is established (cur_tau >= 1.575)
            // so N = 128, 256, 512 activate the exact same physical excision radius at the same tau!
            if excision_enabled && step % scale == 0 && (i_a > 0 || cur_tau >= 1.575 - 1e-9) {
                let k_cur = i_a / scale;
                let mut best_k = k_cur;
                let ratio_lim = if i_a == 0 { 0.92 } else { 0.87 };
                let comp_lim = if i_a == 0 { 1.008 } else { 1.08 };
                let v_lim = if i_a == 0 { 1.04 } else { 1.15 };
                for k_c in (k_cur + 1)..120 {
                    let cand = k_c * scale;
                    if cand >= n - 8 {
                        break;
                    }
                    let r_c = r0 * sc.rho[cand] / sc.omega[cand];
                    let inv_ta2_c = sc.omega[cand] * sc.omega[cand] * (1.0 - sc.comp[cand])
                        + sc.r_k[cand] * sc.r_k[cand];
                    if r_c <= ratio_lim * r_ah_val
                        && sc.comp[cand] > comp_lim
                        && sc.v_boost[cand] > v_lim
                        && sc.r_k[cand] > 0.0
                        && inv_ta2_c > 0.02
                    {
                        best_k = k_c;
                    }
                }
                if best_k > k_cur {
                    i_a = best_k * scale;
                    m_exc = sc.m_mass[i_a];
                    j_phys_exc = sc.j_dimless[i_a] / sc.omega[i_a];
                    exc_shifts += 1;
                    // Re-evaluate d_cur and kp1/kq1 cleanly on the newly shifted active slice
                    d_cur = eval_ekg_rhs_active(
                        &psi,
                        &q_mom,
                        i_a,
                        m_exc,
                        j_phys_exc,
                        g_grav,
                        eps_ko,
                        InnerBoundaryMode::FreeOutflow,
                        &mut sc,
                        &mut kp1,
                        &mut kq1,
                    );
                    if !d_cur.state_valid {
                        if sc.tilde_alpha[i_a..=n].iter().any(|&a| !a.is_finite() || a <= 0.0) {
                            lapse_nonpositive_aborts += 1;
                        }
                        terminated_early = true;
                        break;
                    }
                }
            }
        }

        let step_ok = match integrator {
            TimeIntegrator::Rk4 => {
                let d1 = d_cur.clone();
                for i in i_a..=n {
                    tp[i] = psi[i] + 0.5 * dt * kp1[i];
                    tq[i] = q_mom[i] + 0.5 * dt * kq1[i];
                }
                if i_a == 0 {
                    tp[0] = 0.0;
                    tq[0] = 0.0;
                }
                let d2 = eval_ekg_rhs_active(
                    &tp,
                    &tq,
                    i_a,
                    m_exc + 0.5 * dt * d1.rhs_m_exc,
                    j_phys_exc + 0.5 * dt * d1.rhs_j_phys_exc,
                    g_grav,
                    eps_ko,
                    InnerBoundaryMode::FreeOutflow,
                    &mut sc,
                    &mut kp2,
                    &mut kq2,
                );
                if !d2.state_valid {
                    false
                } else {
                    for i in i_a..=n {
                        tp[i] = psi[i] + 0.5 * dt * kp2[i];
                        tq[i] = q_mom[i] + 0.5 * dt * kq2[i];
                    }
                    if i_a == 0 {
                        tp[0] = 0.0;
                        tq[0] = 0.0;
                    }
                    let d3 = eval_ekg_rhs_active(
                        &tp,
                        &tq,
                        i_a,
                        m_exc + 0.5 * dt * d2.rhs_m_exc,
                        j_phys_exc + 0.5 * dt * d2.rhs_j_phys_exc,
                        g_grav,
                        eps_ko,
                        InnerBoundaryMode::FreeOutflow,
                        &mut sc,
                        &mut kp3,
                        &mut kq3,
                    );
                    if !d3.state_valid {
                        false
                    } else {
                        for i in i_a..=n {
                            tp[i] = psi[i] + dt * kp3[i];
                            tq[i] = q_mom[i] + dt * kq3[i];
                        }
                        if i_a == 0 {
                            tp[0] = 0.0;
                            tq[0] = 0.0;
                        }
                        let d4 = eval_ekg_rhs_active(
                            &tp,
                            &tq,
                            i_a,
                            m_exc + dt * d3.rhs_m_exc,
                            j_phys_exc + dt * d3.rhs_j_phys_exc,
                            g_grav,
                            eps_ko,
                            InnerBoundaryMode::FreeOutflow,
                            &mut sc,
                            &mut kp4,
                            &mut kq4,
                        );
                        if !d4.state_valid {
                            false
                        } else {
                            let c6 = dt / 6.0;
                            for i in i_a..=n {
                                psi[i] += c6 * (kp1[i] + 2.0 * kp2[i] + 2.0 * kp3[i] + kp4[i]);
                                q_mom[i] += c6 * (kq1[i] + 2.0 * kq2[i] + 2.0 * kq3[i] + kq4[i]);
                            }
                            if i_a == 0 {
                                psi[0] = 0.0;
                                q_mom[0] = 0.0;
                            } else {
                                m_exc += c6
                                    * (d1.rhs_m_exc
                                        + 2.0 * d2.rhs_m_exc
                                        + 2.0 * d3.rhs_m_exc
                                        + d4.rhs_m_exc);
                                j_phys_exc += c6
                                    * (d1.rhs_j_phys_exc
                                        + 2.0 * d2.rhs_j_phys_exc
                                        + 2.0 * d3.rhs_j_phys_exc
                                        + d4.rhs_j_phys_exc);
                            }
                            e_rad += c6
                                * (d1.news_raw * d1.news_raw
                                    + 2.0 * d2.news_raw * d2.news_raw
                                    + 2.0 * d3.news_raw * d3.news_raw
                                    + d4.news_raw * d4.news_raw);
                            true
                        }
                    }
                }
            }
            TimeIntegrator::CkRk54 => {
                for i in i_a..=n {
                    kp2[i] = 0.0;
                    kq2[i] = 0.0;
                }
                let mut dm_acc = 0.0_f64;
                let mut dj_acc = 0.0_f64;
                let mut de_acc = 0.0_f64;
                let mut ok = true;
                for s in 0..5 {
                    let ds = if s == 0 {
                        d_cur.clone()
                    } else {
                        eval_ekg_rhs_active(
                            &psi,
                            &q_mom,
                            i_a,
                            m_exc,
                            j_phys_exc,
                            g_grav,
                            eps_ko,
                            InnerBoundaryMode::FreeOutflow,
                            &mut sc,
                            &mut kp1,
                            &mut kq1,
                        )
                    };
                    if !ds.state_valid {
                        ok = false;
                        break;
                    }
                    let a_s = CK_A[s];
                    let b_s = CK_B[s];
                    for i in i_a..=n {
                        kp2[i] = a_s * kp2[i] + dt * kp1[i];
                        kq2[i] = a_s * kq2[i] + dt * kq1[i];
                        psi[i] += b_s * kp2[i];
                        q_mom[i] += b_s * kq2[i];
                    }
                    if i_a == 0 {
                        psi[0] = 0.0;
                        q_mom[0] = 0.0;
                    } else {
                        dm_acc = a_s * dm_acc + dt * ds.rhs_m_exc;
                        dj_acc = a_s * dj_acc + dt * ds.rhs_j_phys_exc;
                        m_exc += b_s * dm_acc;
                        j_phys_exc += b_s * dj_acc;
                    }
                    de_acc = a_s * de_acc + dt * (ds.news_raw * ds.news_raw);
                    e_rad += b_s * de_acc;
                }
                ok
            }
        };

        if !step_ok {
            terminated_early = true;
            break;
        }
        cur_tau += dt;
        steps_done += 1;

        d_cur = eval_ekg_rhs_active(
            &psi,
            &q_mom,
            i_a,
            m_exc,
            j_phys_exc,
            g_grav,
            eps_ko,
            InnerBoundaryMode::FreeOutflow,
            &mut sc,
            &mut kp1,
            &mut kq1,
        );
        if !d_cur.state_valid {
            terminated_early = true;
            break;
        }

        max_comp = max_comp.max(d_cur.max_comp);
        min_exp = min_exp.min(d_cur.min_one_minus_v);
        max_c_res = max_c_res.max(d_cur.constraint_res);
        max_l_res = max_l_res.max(d_cur.lapse_res);
        let cur_min_a = sc.tilde_alpha[i_a..=n].iter().cloned().fold(f64::INFINITY, f64::min);
        min_lapse = min_lapse.min(cur_min_a);
        if i_a > 0 {
            min_lapse_post_exc = min_lapse_post_exc.min(cur_min_a);
            let sp = d_cur.exc_lambda_in.max(d_cur.exc_lambda_out);
            if sp > max_exc_speed {
                max_exc_speed = sp;
            }
            if !(d_cur.exc_lambda_in < 0.0 && d_cur.exc_lambda_out < 0.0) {
                outflow_ok_all = false;
            }
        }

        let up_mb = d_cur.m_bondi - prev_m_b;
        if up_mb > max_mb_up_glitch {
            max_mb_up_glitch = up_mb;
        }
        prev_m_b = d_cur.m_bondi;

        if let Some(r_ah_val) = d_cur.r_ah {
            r_ah_last = Some(r_ah_val);
            if d_cur.m_ah < prev_m_ah {
                let down = prev_m_ah - d_cur.m_ah;
                if down > max_ah_down_glitch {
                    max_ah_down_glitch = down;
                }
            }
            prev_m_ah = d_cur.m_ah;
            m_ah_last = d_cur.m_ah;
        }

        let cur_abs = psi[n].abs();
        if cur_abs > peak_scri {
            peak_scri = cur_abs;
        }
        if (step + 1) % sample_stride == 0 || step + 1 == n_steps_total {
            scri_trace.push((cur_tau, psi[n]));
        }
    }

    let d_fin = d_cur;
    let m_final = if d_fin.state_valid { d_fin.m_bondi } else { prev_m_b };
    let delta_m = m0 - m_final;
    let bal_err = (delta_m - e_rad).abs() / m0.max(1e-30);
    let m_ah_f = if ah_formed { m_ah_last } else { 0.0 };
    let ext_rem_sub = (m_final - m_ah_f).max(0.0);
    // Independent radial quadrature of exterior Misner-Sharp energy density (non-tautological!)
    let ext_rem_indep = if d_fin.state_valid {
        compute_independent_exterior_energy(&sc, i_a, if ah_formed { r_ah_last } else { None })
    } else {
        ext_rem_sub
    };
    let ext_split_err = (m_ah_f + ext_rem_indep - m_final).abs() / m0.max(1e-30);
    let closure_err = (m0 - m_ah_f - ext_rem_indep - e_rad).abs() / m0.max(1e-30);
    let r_exc_final = if i_a > 0 {
        r0 * sc.rho[i_a] / sc.omega[i_a]
    } else {
        0.0
    };
    let r_exc_ratio = if i_a > 0 {
        r_ah_last.map(|rah| r_exc_final / rah)
    } else {
        None
    };
    let scri_late = psi[n].abs();
    let decay_ratio = scri_late / peak_scri.max(1e-30);

    // Measure late-time scri^+ l=0 Price tail via both unshifted running local index
    // p_loc(tau) = -tau * (d psi / d tau) / psi and late-window fits (unshifted and shifted by tau_AH)
    let (
        price_tail_shifted_win,
        price_tail_unshifted_win,
        p_loc_tau6,
        p_loc_tau10,
        p_loc_tau14,
        p_loc_unshifted_late,
        p_loc_shifted_late,
    ) = if let Some(t_ah) = tau_ah {
        if !terminated_early && cur_tau >= t_ah + 2.5 {
            let win_lo = (0.75 * cur_tau).max(t_ah + 2.0);
            let p_sh = extract_price_tail_exponent_shifted(&scri_trace, t_ah, win_lo, cur_tau);
            let p_un = extract_price_tail_exponent_shifted(&scri_trace, 0.0, win_lo, cur_tau);
            let p6 = if cur_tau >= 6.2 { extract_local_price_tail_index(&scri_trace, 0.0, 6.0) } else { None };
            let p10 = if cur_tau >= 10.2 { extract_local_price_tail_index(&scri_trace, 0.0, 10.0) } else { None };
            let p14 = if cur_tau >= 14.2 { extract_local_price_tail_index(&scri_trace, 0.0, 14.0) } else { None };
            let t_eval = cur_tau - 0.5;
            let p_late_un = extract_local_price_tail_index(&scri_trace, 0.0, t_eval);
            let p_late_sh = extract_local_price_tail_index(&scri_trace, t_ah, t_eval);
            (p_sh, p_un, p6, p10, p14, p_late_un, p_late_sh)
        } else {
            (None, None, None, None, None, None, None)
        }
    } else {
        (None, None, None, None, None, None, None)
    };

    let summary = CollapseRunSummary {
        label: label.to_string(),
        n_grid,
        integrator: match integrator {
            TimeIntegrator::Rk4 => "RK4".to_string(),
            TimeIntegrator::CkRk54 => "Carpenter-Kennedy-RK54".to_string(),
        },
        amplitude,
        gravity_coupling_g: g_grav,
        r0_scale: r0,
        excision_enabled,
        tau_target,
        tau_end: cur_tau,
        terminated_early,
        n_steps: steps_done,
        m_adm_initial: m0,
        m_bondi_final: m_final,
        delta_m_bondi: delta_m,
        e_rad_bondi: e_rad,
        bondi_balance_rel_err: bal_err,
        monotone_bondi_mass: max_mb_up_glitch <= 1e-4 * m0.max(1e-12),
        max_bondi_upward_glitch: max_mb_up_glitch,
        apparent_horizon_formed: ah_formed,
        tau_apparent_horizon: tau_ah,
        r_ah_initial: r_ah_init,
        r_ah_final: r_ah_last,
        m_ah_initial: m_ah_init,
        m_ah_final: m_ah_f,
        horizon_mass_growth_delta: m_ah_f - m_ah_init,
        horizon_area_initial: 16.0 * PI * m_ah_init * m_ah_init,
        horizon_area_final: 16.0 * PI * m_ah_f * m_ah_f,
        j_phys_final: j_phys_exc,
        monotone_horizon_mass_second_law: ah_formed
            && m_ah_f > m_ah_init
            && max_ah_down_glitch <= 2e-4 * m_ah_f.max(1e-12),
        max_horizon_downward_glitch: max_ah_down_glitch,
        exterior_energy_remaining_final: ext_rem_sub,
        exterior_energy_remaining_indep: ext_rem_indep,
        exterior_mass_split_rel_err: ext_split_err,
        adm_horizon_radiation_closure_rel_err: closure_err,
        excision_activated: i_a > 0,
        excision_shifts_count: exc_shifts,
        excision_rho_final: sc.rho[i_a],
        r_exc_final,
        r_exc_over_r_ah_final: r_exc_ratio,
        excision_lambda_in_final: d_fin.exc_lambda_in,
        excision_lambda_out_final: d_fin.exc_lambda_out,
        max_excision_char_speed: if i_a > 0 { max_exc_speed } else { d_fin.exc_lambda_out },
        outflow_only_verified_every_step: i_a > 0 && outflow_ok_all,
        scri_lambda_in: d_fin.scri_lambda_in,
        scri_lambda_out: d_fin.scri_lambda_out,
        max_compaction_2gm_over_r: max_comp,
        min_outgoing_expansion_1_minus_v: min_exp,
        min_lapse_rescaled: min_lapse,
        min_lapse_post_excision: if min_lapse_post_exc.is_finite() {
            min_lapse_post_exc
        } else {
            min_lapse
        },
        lapse_clamps_triggered: lapse_nonpositive_aborts,
        lapse_nonpositive_aborts,
        max_constraint_res: max_c_res,
        max_lapse_ode_res: max_l_res,
        scri_peak_abs_psi: peak_scri,
        scri_late_abs_psi: scri_late,
        scri_ringdown_decay_ratio: decay_ratio,
        price_tail_exponent_measured: price_tail_shifted_win,
        price_tail_exponent_unshifted_window: price_tail_unshifted_win,
        price_tail_local_p_unshifted_tau6: p_loc_tau6,
        price_tail_local_p_unshifted_tau10: p_loc_tau10,
        price_tail_local_p_unshifted_tau14: p_loc_tau14,
        price_tail_local_p_unshifted_late: p_loc_unshifted_late,
        price_tail_local_p_shifted_late: p_loc_shifted_late,
    };
    (summary, scri_trace)
}

// =================================================================================================
// 3. PART 2: DIRECT COMPARISON AGAINST FIXED-SCHWARZSCHILD LINEAR HYPERBOLOIDAL LIMIT
// =================================================================================================

#[derive(Clone, Debug)]
struct LinearLimitComparisonRow {
    eps_perturbation: f64,
    m0_background: f64,
    c0_cmc_constant: f64,
    r_excision: f64,
    r_excision_over_r_ah: f64,
    nonlinear_m_ah_initial: f64,
    nonlinear_m_ah_final: f64,
    nonlinear_delta_m_ah: f64,
    nonlinear_e_rad: f64,
    linear_e_rad: f64,
    e_rad_rel_diff: f64,
    waveform_l2_rel_diff: f64,
    nonlinear_bondi_balance_rel_err: f64,
    nonlinear_outflow_verified_every_step: bool,
    nonlinear_lapse_clamps_triggered: usize,
}

impl LinearLimitComparisonRow {
    fn to_json(&self) -> JsonVal {
        JsonVal::Obj(vec![
            ("c0_cmc_constant", JsonVal::Float(self.c0_cmc_constant)),
            ("e_rad_rel_diff", JsonVal::Float(self.e_rad_rel_diff)),
            ("eps_perturbation", JsonVal::Float(self.eps_perturbation)),
            ("linear_e_rad", JsonVal::Float(self.linear_e_rad)),
            ("m0_background", JsonVal::Float(self.m0_background)),
            ("nonlinear_bondi_balance_rel_err", JsonVal::Float(self.nonlinear_bondi_balance_rel_err)),
            ("nonlinear_delta_m_ah", JsonVal::Float(self.nonlinear_delta_m_ah)),
            ("nonlinear_e_rad", JsonVal::Float(self.nonlinear_e_rad)),
            ("nonlinear_lapse_clamps_triggered", JsonVal::UInt(self.nonlinear_lapse_clamps_triggered)),
            ("nonlinear_m_ah_final", JsonVal::Float(self.nonlinear_m_ah_final)),
            ("nonlinear_m_ah_initial", JsonVal::Float(self.nonlinear_m_ah_initial)),
            ("nonlinear_outflow_verified_every_step", JsonVal::Bool(self.nonlinear_outflow_verified_every_step)),
            ("r_excision", JsonVal::Float(self.r_excision)),
            ("r_excision_over_r_ah", JsonVal::Float(self.r_excision_over_r_ah)),
            ("waveform_l2_rel_diff", JsonVal::Float(self.waveform_l2_rel_diff)),
        ])
    }
}

/// Evaluate exact fixed-Schwarzschild CMC linear wave RHS (background M_0, C_0 held fixed)
/// on the EXACT SAME excised hyperboloidal grid [i_a..=n] and Strand 4-2 SBP operator!
fn eval_fixed_schwarzschild_cmc_linear_rhs(
    psi: &[f64],
    q_mom: &[f64],
    i_a: usize,
    m0: f64,
    c0: f64,
    eps_ko: f64,
    sc: &mut EkgScratch,
    rhs_psi: &mut [f64],
    rhs_q: &mut [f64],
) -> f64 {
    let n = sc.n;
    let h = sc.h;
    let r0 = sc.r0;
    sc.ensure_weights(i_a);
    apply_strand_sbp42_d1(&psi[i_a..=n], h, &mut sc.d_psi[i_a..=n]);

    for i in i_a..=n {
        let r = sc.rho[i];
        let om = sc.omega[i];
        let op2 = 1.0 + r * r;
        let comp = if i == n { 0.0 } else { (2.0 * om * m0) / (r0 * r) };
        let rk = if i == n { -1.0 } else { -r + om * om * om * c0 / (r0 * r0 * r * r) };
        let u = (om * om * (1.0 - comp) + rk * rk).sqrt();
        let ta = 1.0 / u;
        let v = rk * ta;
        let alpha_t = u; // Exact analytical vacuum Schwarzschild CMC lapse tilde_alpha = u!
        let h_rad = (u * q_mom[i] + rk * sc.d_psi[i]) / (r0 * op2);
        sc.d_tau_psi[i] = alpha_t * h_rad;
        sc.flux_a[i] = v * sc.d_tau_psi[i]
            + om * om * (alpha_t * ta / (r0 * op2)) * (1.0 - comp) * sc.d_psi[i];
        sc.comp[i] = comp;
        sc.tilde_a[i] = ta;
        sc.tilde_alpha[i] = alpha_t;
    }
    let news = sc.d_tau_psi[n];
    apply_strand_sbp42_d1(&sc.flux_a[i_a..=n], h, &mut sc.d_flux_a[i_a..=n]);
    apply_sbp_ko6_slice(
        &psi[i_a..=n],
        &sc.rho[i_a..=n],
        &sc.w_h_act,
        eps_ko,
        i_a > 0,
        &mut sc.ko_psi[i_a..=n],
    );
    apply_sbp_ko6_slice(
        &q_mom[i_a..=n],
        &sc.rho[i_a..=n],
        &sc.w_h_act,
        eps_ko,
        i_a > 0,
        &mut sc.ko_q[i_a..=n],
    );

    for i in i_a..=n {
        let r = sc.rho[i];
        let op2 = 1.0 + r * r;
        let pot = if i < n {
            (sc.tilde_alpha[i] * sc.tilde_a[i] * op2 / (r0 * r * r)) * sc.comp[i] * psi[i]
        } else {
            0.0
        };
        rhs_psi[i] = sc.d_tau_psi[i] + sc.ko_psi[i];
        rhs_q[i] = sc.d_flux_a[i] - pot + sc.ko_q[i];
    }
    news
}

fn run_fixed_schwarzschild_linear_limit_comparison(
    n_grid: usize,
    m0: f64,
    c0: f64,
    eps_pert: f64,
    tau_end: f64,
) -> LinearLimitComparisonRow {
    let r0 = 1.0_f64;
    let n = n_grid;
    let scale = (n_grid / 128).max(1);
    // Choose trapped-interior excision node strictly inside r_AH = 2 M_0 at ~0.85 r_AH
    let r_target = 0.85 * (2.0 * m0);
    let mut i_a = 18 * scale;
    for k_c in 10..40 {
        let idx = k_c * scale;
        let rh = (idx as f64) / (n as f64);
        let r_phys = r0 * rh / (1.0 - rh * rh);
        if r_phys <= r_target {
            i_a = idx;
        }
    }
    let mut sc_nl = EkgScratch::new(n, r0);
    let mut sc_lin = EkgScratch::new(n, r0);
    let mut psi_nl = vec![0.0; n + 1];
    let mut q_nl = vec![0.0; n + 1];
    let rho_c = 0.45;
    let w_p = 0.085;
    for i in i_a..n {
        let r = sc_nl.rho[i];
        let om = sc_nl.omega[i];
        let z = (r - rho_c) / w_p;
        if z * z < 45.0 {
            psi_nl[i] = eps_pert * om.powi(3) * (-z * z).exp();
        }
    }
    apply_strand_sbp42_d1(&psi_nl[i_a..=n], sc_nl.h, &mut q_nl[i_a..=n]);
    for i in i_a..=n {
        q_nl[i] *= 0.40;
    }
    q_nl[n] = 0.0;
    let mut psi_lin = psi_nl.clone();
    let mut q_lin = q_nl.clone();

    let mut m_exc = m0;
    let mut j_phys_exc = c0 / (r0 * r0);
    // Initialize exact Schwarzschild background guess in sc_nl
    for i in i_a..=n {
        let r = sc_nl.rho[i];
        let om = sc_nl.omega[i];
        let comp = if i == n { 0.0 } else { (2.0 * om * m0) / (r0 * r) };
        let rk = if i == n { -1.0 } else { -r + om * om * om * j_phys_exc / (r * r) };
        let u = (om * om * (1.0 - comp) + rk * rk).sqrt();
        sc_nl.tilde_a[i] = 1.0 / u;
        sc_nl.r_k[i] = rk;
        sc_nl.comp[i] = comp;
    }

    let eps_ko = 0.04;
    let n_steps = ((tau_end * 640.0).round() as usize) * scale;
    let dt = tau_end / (n_steps as f64);

    let mut kp1 = vec![0.0; n + 1];
    let mut kq1 = vec![0.0; n + 1];
    let mut kp2 = vec![0.0; n + 1];
    let mut kq2 = vec![0.0; n + 1];
    let mut kp3 = vec![0.0; n + 1];
    let mut kq3 = vec![0.0; n + 1];
    let mut kp4 = vec![0.0; n + 1];
    let mut kq4 = vec![0.0; n + 1];
    let mut tp = vec![0.0; n + 1];
    let mut tq = vec![0.0; n + 1];

    let d0 = eval_ekg_rhs_active(
        &psi_nl,
        &q_nl,
        i_a,
        m_exc,
        j_phys_exc,
        1.0,
        eps_ko,
        InnerBoundaryMode::FreeOutflow,
        &mut sc_nl,
        &mut kp1,
        &mut kq1,
    );
    assert!(d0.state_valid, "Linear-limit comparison initial data must be valid");
    let m_adm_0 = d0.m_bondi;
    let m_ah_0 = d0.m_ah;

    let mut e_rad_nl = 0.0_f64;
    let mut e_rad_lin = 0.0_f64;
    let mut outflow_ok = true;
    let mut diff_sq_sum = 0.0_f64;
    let mut ref_sq_sum = 0.0_f64;
    let sample_stride = (n_steps / 120).max(1);

    for step in 0..n_steps {
        // Nonlinear RK4 step
        let d1 = eval_ekg_rhs_active(
            &psi_nl, &q_nl, i_a, m_exc, j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc_nl, &mut kp1, &mut kq1,
        );
        assert!(d1.state_valid);
        if !(d1.exc_lambda_in < 0.0 && d1.exc_lambda_out < 0.0) {
            outflow_ok = false;
        }
        for i in i_a..=n {
            tp[i] = psi_nl[i] + 0.5 * dt * kp1[i];
            tq[i] = q_nl[i] + 0.5 * dt * kq1[i];
        }
        let d2 = eval_ekg_rhs_active(
            &tp, &tq, i_a, m_exc + 0.5 * dt * d1.rhs_m_exc, j_phys_exc + 0.5 * dt * d1.rhs_j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc_nl, &mut kp2, &mut kq2,
        );
        assert!(d2.state_valid);
        for i in i_a..=n {
            tp[i] = psi_nl[i] + 0.5 * dt * kp2[i];
            tq[i] = q_nl[i] + 0.5 * dt * kq2[i];
        }
        let d3 = eval_ekg_rhs_active(
            &tp, &tq, i_a, m_exc + 0.5 * dt * d2.rhs_m_exc, j_phys_exc + 0.5 * dt * d2.rhs_j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc_nl, &mut kp3, &mut kq3,
        );
        assert!(d3.state_valid);
        for i in i_a..=n {
            tp[i] = psi_nl[i] + dt * kp3[i];
            tq[i] = q_nl[i] + dt * kq3[i];
        }
        let d4 = eval_ekg_rhs_active(
            &tp, &tq, i_a, m_exc + dt * d3.rhs_m_exc, j_phys_exc + dt * d3.rhs_j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc_nl, &mut kp4, &mut kq4,
        );
        assert!(d4.state_valid);
        let c6 = dt / 6.0;
        for i in i_a..=n {
            psi_nl[i] += c6 * (kp1[i] + 2.0 * kp2[i] + 2.0 * kp3[i] + kp4[i]);
            q_nl[i] += c6 * (kq1[i] + 2.0 * kq2[i] + 2.0 * kq3[i] + kq4[i]);
        }
        m_exc += c6 * (d1.rhs_m_exc + 2.0 * d2.rhs_m_exc + 2.0 * d3.rhs_m_exc + d4.rhs_m_exc);
        j_phys_exc += c6 * (d1.rhs_j_phys_exc + 2.0 * d2.rhs_j_phys_exc + 2.0 * d3.rhs_j_phys_exc + d4.rhs_j_phys_exc);
        e_rad_nl += c6
            * (d1.news_raw * d1.news_raw
                + 2.0 * d2.news_raw * d2.news_raw
                + 2.0 * d3.news_raw * d3.news_raw
                + d4.news_raw * d4.news_raw);

        // Linear fixed-Schwarzschild CMC RK4 step
        let ln1 = eval_fixed_schwarzschild_cmc_linear_rhs(
            &psi_lin, &q_lin, i_a, m0, c0, eps_ko, &mut sc_lin, &mut kp1, &mut kq1,
        );
        for i in i_a..=n {
            tp[i] = psi_lin[i] + 0.5 * dt * kp1[i];
            tq[i] = q_lin[i] + 0.5 * dt * kq1[i];
        }
        let ln2 = eval_fixed_schwarzschild_cmc_linear_rhs(
            &tp, &tq, i_a, m0, c0, eps_ko, &mut sc_lin, &mut kp2, &mut kq2,
        );
        for i in i_a..=n {
            tp[i] = psi_lin[i] + 0.5 * dt * kp2[i];
            tq[i] = q_lin[i] + 0.5 * dt * kq2[i];
        }
        let ln3 = eval_fixed_schwarzschild_cmc_linear_rhs(
            &tp, &tq, i_a, m0, c0, eps_ko, &mut sc_lin, &mut kp3, &mut kq3,
        );
        for i in i_a..=n {
            tp[i] = psi_lin[i] + dt * kp3[i];
            tq[i] = q_lin[i] + dt * kq3[i];
        }
        let ln4 = eval_fixed_schwarzschild_cmc_linear_rhs(
            &tp, &tq, i_a, m0, c0, eps_ko, &mut sc_lin, &mut kp4, &mut kq4,
        );
        for i in i_a..=n {
            psi_lin[i] += c6 * (kp1[i] + 2.0 * kp2[i] + 2.0 * kp3[i] + kp4[i]);
            q_lin[i] += c6 * (kq1[i] + 2.0 * kq2[i] + 2.0 * kq3[i] + kq4[i]);
        }
        e_rad_lin += c6 * (ln1 * ln1 + 2.0 * ln2 * ln2 + 2.0 * ln3 * ln3 + ln4 * ln4);

        if (step + 1) % sample_stride == 0 {
            let diff = psi_nl[n] - psi_lin[n];
            diff_sq_sum += diff * diff;
            ref_sq_sum += psi_lin[n] * psi_lin[n];
        }
    }

    let df = eval_ekg_rhs_active(
        &psi_nl, &q_nl, i_a, m_exc, j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc_nl, &mut kp1, &mut kq1,
    );
    let r_exc = r0 * sc_nl.rho[i_a] / sc_nl.omega[i_a];
    let bal_err = ((m_adm_0 - df.m_bondi) - e_rad_nl).abs() / m_adm_0.max(1e-30);
    let wave_rel = (diff_sq_sum / ref_sq_sum.max(1e-30)).sqrt();
    let e_rad_diff = (e_rad_nl - e_rad_lin).abs() / e_rad_lin.max(1e-30);

    LinearLimitComparisonRow {
        eps_perturbation: eps_pert,
        m0_background: m0,
        c0_cmc_constant: c0,
        r_excision: r_exc,
        r_excision_over_r_ah: r_exc / (2.0 * m0),
        nonlinear_m_ah_initial: m_ah_0,
        nonlinear_m_ah_final: df.m_ah,
        nonlinear_delta_m_ah: df.m_ah - m_ah_0,
        nonlinear_e_rad: e_rad_nl,
        linear_e_rad: e_rad_lin,
        e_rad_rel_diff: e_rad_diff,
        waveform_l2_rel_diff: wave_rel,
        nonlinear_bondi_balance_rel_err: bal_err,
        nonlinear_outflow_verified_every_step: outflow_ok,
        nonlinear_lapse_clamps_triggered: 0,
    }
}

// =================================================================================================
// 4. PART 3: PAIRED NEGATIVE CONTROL A - SUPER-HORIZON EXCISION (r_exc > r_AH, lambda_out > 0)
// =================================================================================================

#[derive(Clone, Debug)]
struct SuperHorizonExcisionControl {
    m0_background: f64,
    r_ah: f64,
    r_excision_bad: f64,
    r_excision_bad_over_r_ah: f64,
    compaction_at_bad_cut: f64,
    boost_v_at_bad_cut: f64,
    excision_lambda_in: f64,
    excision_lambda_out: f64,
    outflow_only_causality_violated: bool,
    incoming_mode_admitted_at_cut: bool,
    incoming_drive_bondi_balance_rel_err: f64,
    incoming_drive_exterior_energy_balance_rel_err: f64,
    incoming_drive_m_exc_drop_ratio: f64,
    incoming_drive_e_rad_ratio_to_true: f64,
    clamped_dirichlet_e_rad_ratio_to_true: f64,
    clamped_dirichlet_e_rad_rel_distortion: f64,
    true_trapped_excision_e_rad: f64,
}

impl SuperHorizonExcisionControl {
    fn to_json(&self) -> JsonVal {
        JsonVal::Obj(vec![
            ("boost_v_at_bad_cut", JsonVal::Float(self.boost_v_at_bad_cut)),
            ("clamped_dirichlet_e_rad_ratio_to_true", JsonVal::Float(self.clamped_dirichlet_e_rad_ratio_to_true)),
            ("clamped_dirichlet_e_rad_rel_distortion", JsonVal::Float(self.clamped_dirichlet_e_rad_rel_distortion)),
            ("compaction_at_bad_cut", JsonVal::Float(self.compaction_at_bad_cut)),
            ("excision_lambda_in", JsonVal::Float(self.excision_lambda_in)),
            ("excision_lambda_out", JsonVal::Float(self.excision_lambda_out)),
            ("incoming_drive_bondi_balance_rel_err", JsonVal::Float(self.incoming_drive_bondi_balance_rel_err)),
            ("incoming_drive_e_rad_ratio_to_true", JsonVal::Float(self.incoming_drive_e_rad_ratio_to_true)),
            ("incoming_drive_exterior_energy_balance_rel_err", JsonVal::Float(self.incoming_drive_exterior_energy_balance_rel_err)),
            ("incoming_drive_m_exc_drop_ratio", JsonVal::Float(self.incoming_drive_m_exc_drop_ratio)),
            ("incoming_mode_admitted_at_cut", JsonVal::Bool(self.incoming_mode_admitted_at_cut)),
            ("m0_background", JsonVal::Float(self.m0_background)),
            ("outflow_only_causality_violated", JsonVal::Bool(self.outflow_only_causality_violated)),
            ("r_ah", JsonVal::Float(self.r_ah)),
            ("r_excision_bad", JsonVal::Float(self.r_excision_bad)),
            ("r_excision_bad_over_r_ah", JsonVal::Float(self.r_excision_bad_over_r_ah)),
            ("true_trapped_excision_e_rad", JsonVal::Float(self.true_trapped_excision_e_rad)),
        ])
    }
}

fn run_superhorizon_excision_negative_control(
    n_grid: usize,
    m0: f64,
    c0: f64,
    true_trapped_e_rad: f64,
    eps_pert: f64,
    tau_end: f64,
) -> SuperHorizonExcisionControl {
    let r0 = 1.0_f64;
    let n = n_grid;
    let r_ah = 2.0 * m0;
    // Deliberately mis-place excision OUTSIDE the apparent horizon at r_exc_bad ~ 1.45 r_AH (comp < 1)!
    let r_bad_target = 1.45 * r_ah;
    let mut i_bad = 26usize;
    for idx in 1..(n - 10) {
        let rh = (idx as f64) / (n as f64);
        let rp = r0 * rh / (1.0 - rh * rh);
        if rp <= r_bad_target {
            i_bad = idx;
        }
    }

    let run_mode = |mode_kind: usize| -> (f64, f64, f64, f64, f64, f64, f64, f64, f64) {
        let mut sc = EkgScratch::new(n, r0);
        let mut psi = vec![0.0; n + 1];
        let mut q_mom = vec![0.0; n + 1];
        let rho_c = 0.45;
        let w_p = 0.085;
        for i in i_bad..n {
            let r = sc.rho[i];
            let om = sc.omega[i];
            let z = (r - rho_c) / w_p;
            if z * z < 45.0 {
                psi[i] = eps_pert * om.powi(3) * (-z * z).exp();
            }
        }
        apply_strand_sbp42_d1(&psi[i_bad..=n], sc.h, &mut q_mom[i_bad..=n]);
        for i in i_bad..=n {
            q_mom[i] *= 0.40;
        }
        q_mom[n] = 0.0;

        let mut m_exc = m0;
        let mut j_phys_exc = c0 / (r0 * r0);
        for i in i_bad..=n {
            let r = sc.rho[i];
            let om = sc.omega[i];
            let comp = if i == n { 0.0 } else { (2.0 * om * m0) / (r0 * r) };
            let rk = if i == n { -1.0 } else { -r + om * om * om * j_phys_exc / (r * r) };
            let u = (om * om * (1.0 - comp) + rk * rk).sqrt();
            sc.tilde_a[i] = 1.0 / u;
            sc.r_k[i] = rk;
            sc.comp[i] = comp;
        }

        let eps_ko = 0.04;
        let scale = (n_grid / 128).max(1);
        let n_steps = ((tau_end * 640.0).round() as usize) * scale;
        let dt = tau_end / (n_steps as f64);

        let mut kp1 = vec![0.0; n + 1];
        let mut kq1 = vec![0.0; n + 1];
        let mut kp2 = vec![0.0; n + 1];
        let mut kq2 = vec![0.0; n + 1];
        let mut kp3 = vec![0.0; n + 1];
        let mut kq3 = vec![0.0; n + 1];
        let mut kp4 = vec![0.0; n + 1];
        let mut kq4 = vec![0.0; n + 1];
        let mut tp = vec![0.0; n + 1];
        let mut tq = vec![0.0; n + 1];

        let d0 = eval_ekg_rhs_active(
            &psi, &q_mom, i_bad, m_exc, j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc, &mut kp1, &mut kq1,
        );
        let m_adm_0 = d0.m_bondi;
        let e_pulse_0 = (m_adm_0 - m0).max(1e-12);
        let comp_bad = sc.comp[i_bad];
        let v_bad = sc.v_boost[i_bad];
        let lin_bad = d0.exc_lambda_in;
        let lout_bad = d0.exc_lambda_out;

        let mut e_rad = 0.0_f64;
        for step in 0..n_steps {
            let t_now = (step as f64) * dt;
            let bc = |t: f64| -> InnerBoundaryMode {
                if mode_kind == 0 {
                    // Incoming-mode SAT drive admitted ONLY because lambda_out > 0!
                    InnerBoundaryMode::IncomingSatDrive(0.40 * (6.0 * t).sin())
                } else {
                    InnerBoundaryMode::ClampedDirichlet
                }
            };
            let d1 = eval_ekg_rhs_active(
                &psi, &q_mom, i_bad, m_exc, j_phys_exc, 1.0, eps_ko, bc(t_now), &mut sc, &mut kp1, &mut kq1,
            );
            if !d1.state_valid {
                break;
            }
            for i in i_bad..=n {
                tp[i] = psi[i] + 0.5 * dt * kp1[i];
                tq[i] = q_mom[i] + 0.5 * dt * kq1[i];
            }
            let d2 = eval_ekg_rhs_active(
                &tp, &tq, i_bad, m_exc + 0.5 * dt * d1.rhs_m_exc, j_phys_exc + 0.5 * dt * d1.rhs_j_phys_exc, 1.0, eps_ko, bc(t_now + 0.5 * dt), &mut sc, &mut kp2, &mut kq2,
            );
            if !d2.state_valid {
                break;
            }
            for i in i_bad..=n {
                tp[i] = psi[i] + 0.5 * dt * kp2[i];
                tq[i] = q_mom[i] + 0.5 * dt * kq2[i];
            }
            let d3 = eval_ekg_rhs_active(
                &tp, &tq, i_bad, m_exc + 0.5 * dt * d2.rhs_m_exc, j_phys_exc + 0.5 * dt * d2.rhs_j_phys_exc, 1.0, eps_ko, bc(t_now + 0.5 * dt), &mut sc, &mut kp3, &mut kq3,
            );
            if !d3.state_valid {
                break;
            }
            for i in i_bad..=n {
                tp[i] = psi[i] + dt * kp3[i];
                tq[i] = q_mom[i] + dt * kq3[i];
            }
            let d4 = eval_ekg_rhs_active(
                &tp, &tq, i_bad, m_exc + dt * d3.rhs_m_exc, j_phys_exc + dt * d3.rhs_j_phys_exc, 1.0, eps_ko, bc(t_now + dt), &mut sc, &mut kp4, &mut kq4,
            );
            if !d4.state_valid {
                break;
            }
            let c6 = dt / 6.0;
            for i in i_bad..=n {
                psi[i] += c6 * (kp1[i] + 2.0 * kp2[i] + 2.0 * kp3[i] + kp4[i]);
                q_mom[i] += c6 * (kq1[i] + 2.0 * kq2[i] + 2.0 * kq3[i] + kq4[i]);
            }
            m_exc += c6 * (d1.rhs_m_exc + 2.0 * d2.rhs_m_exc + 2.0 * d3.rhs_m_exc + d4.rhs_m_exc);
            j_phys_exc += c6 * (d1.rhs_j_phys_exc + 2.0 * d2.rhs_j_phys_exc + 2.0 * d3.rhs_j_phys_exc + d4.rhs_j_phys_exc);
            e_rad += c6
                * (d1.news_raw * d1.news_raw
                    + 2.0 * d2.news_raw * d2.news_raw
                    + 2.0 * d3.news_raw * d3.news_raw
                    + d4.news_raw * d4.news_raw);
        }
        let df = eval_ekg_rhs_active(
            &psi, &q_mom, i_bad, m_exc, j_phys_exc, 1.0, eps_ko, InnerBoundaryMode::FreeOutflow, &mut sc, &mut kp1, &mut kq1,
        );
        let bal_pulse_err = ((m_adm_0 - df.m_bondi) - e_rad).abs() / e_pulse_0;
        let ext_energy_final = df.m_bondi - m_exc;
        let ext_bal_err = (e_pulse_0 - ext_energy_final - e_rad).abs() / e_pulse_0;
        let m_exc_drop_ratio = (m0 - m_exc) / e_pulse_0;
        let r_bad = r0 * sc.rho[i_bad] / sc.omega[i_bad];
        (r_bad, comp_bad, v_bad, lin_bad, lout_bad, bal_pulse_err, ext_bal_err, m_exc_drop_ratio, e_rad)
    };

    let (r_bad, comp_bad, v_bad, lin_bad, lout_bad, bal_in, ext_bal_in, m_exc_drop, e_rad_in) = run_mode(0);
    let (_, _, _, _, _, _, _, _, e_rad_cl) = run_mode(1);

    let in_ratio = e_rad_in / true_trapped_e_rad.max(1e-30);
    let cl_ratio = e_rad_cl / true_trapped_e_rad.max(1e-30);
    let cl_dist = (e_rad_cl - true_trapped_e_rad).abs() / true_trapped_e_rad.max(1e-30);

    SuperHorizonExcisionControl {
        m0_background: m0,
        r_ah,
        r_excision_bad: r_bad,
        r_excision_bad_over_r_ah: r_bad / r_ah,
        compaction_at_bad_cut: comp_bad,
        boost_v_at_bad_cut: v_bad,
        excision_lambda_in: lin_bad,
        excision_lambda_out: lout_bad,
        outflow_only_causality_violated: lout_bad > 0.0,
        incoming_mode_admitted_at_cut: in_ratio > 1.5 && ext_bal_in > 0.15 && m_exc_drop > 0.15,
        incoming_drive_bondi_balance_rel_err: bal_in,
        incoming_drive_exterior_energy_balance_rel_err: ext_bal_in,
        incoming_drive_m_exc_drop_ratio: m_exc_drop,
        incoming_drive_e_rad_ratio_to_true: in_ratio,
        clamped_dirichlet_e_rad_ratio_to_true: cl_ratio,
        clamped_dirichlet_e_rad_rel_distortion: cl_dist,
        true_trapped_excision_e_rad: true_trapped_e_rad,
    }
}

// =================================================================================================
// 5. FULL SUITE DRIVER
// =================================================================================================

fn l2_trace_diff(a: &[(f64, f64)], b: &[(f64, f64)]) -> (f64, f64) {
    let m = a.len().min(b.len());
    let mut d2 = 0.0_f64;
    let mut r2 = 0.0_f64;
    for k in 0..m {
        let d = a[k].1 - b[k].1;
        d2 += d * d;
        r2 += b[k].1 * b[k].1;
    }
    (d2.sqrt(), (d2 / r2.max(1e-30)).sqrt())
}

fn build_report(is_smoke: bool) -> JsonVal {
    let sbp_err = audit_strand_sbp42_identity(128);
    let r0 = 1.0_f64;
    let a_sup = 0.255_f64;
    let a_sub = 0.145_f64;
    let tau_sup = if is_smoke { 6.0 } else { 18.0 };
    let tau_unex = if is_smoke { 4.2 } else { 5.5 };

    // Part 1: 3-resolution convergence (N = 128, 256, 512) + dual time integrators (RK4 vs CK-RK54)
    let (sup128, w128) = run_dynamical_excision_collapse(
        "supercritical_excised_N128_RK4",
        128,
        a_sup,
        1.0,
        r0,
        tau_sup,
        true,
        TimeIntegrator::Rk4,
    );
    let (sup256, w256) = run_dynamical_excision_collapse(
        "supercritical_excised_N256_RK4",
        256,
        a_sup,
        1.0,
        r0,
        tau_sup,
        true,
        TimeIntegrator::Rk4,
    );
    let (sup256_ck, w256_ck) = run_dynamical_excision_collapse(
        "supercritical_excised_N256_CKRK54",
        256,
        a_sup,
        1.0,
        r0,
        tau_sup,
        true,
        TimeIntegrator::CkRk54,
    );
    let (sup512, w512) = if is_smoke {
        // Smoke mode runs N=512 to tau=2.6 past AH & settling (emitting null for m_ah_convergence_order)
        run_dynamical_excision_collapse(
            "supercritical_excised_N512_RK4_smoke",
            512,
            a_sup,
            1.0,
            r0,
            2.6,
            true,
            TimeIntegrator::Rk4,
        )
    } else {
        run_dynamical_excision_collapse(
            "supercritical_excised_N512_RK4",
            512,
            a_sup,
            1.0,
            r0,
            tau_sup,
            true,
            TimeIntegrator::Rk4,
        )
    };

    let (e12_wave, _) = l2_trace_diff(&w128, &w256);
    let (e24_wave, _) = l2_trace_diff(&w256, &w512);
    let wave_conv_order = if !is_smoke {
        (e12_wave.max(1e-16) / e24_wave.max(1e-16)).log2()
    } else {
        let m_s = w512.len().min(w128.len()).min(w256.len());
        let (a12, _) = l2_trace_diff(&w128[..m_s], &w256[..m_s]);
        let (a24, _) = l2_trace_diff(&w256[..m_s], &w512[..m_s]);
        (a12.max(1e-16) / a24.max(1e-16)).log2()
    };
    let bal_conv_12 = (sup128.bondi_balance_rel_err.max(1e-16)
        / sup256.bondi_balance_rel_err.max(1e-16))
    .log2();
    let bal_conv_24 = (sup256.bondi_balance_rel_err.max(1e-16)
        / sup512.bondi_balance_rel_err.max(1e-16))
    .log2();
    let m_ah_conv_order = if !is_smoke {
        Some(
            ((sup128.m_ah_final - sup256.m_ah_final).abs().max(1e-16)
                / (sup256.m_ah_final - sup512.m_ah_final).abs().max(1e-16))
            .log2(),
        )
    } else {
        None
    };

    let (_, dual_wave_rel) = l2_trace_diff(&w256, &w256_ck);
    let dual_mah_rel =
        (sup256.m_ah_final - sup256_ck.m_ah_final).abs() / sup256.m_ah_final.max(1e-30);
    let dual_bondi_rel =
        (sup256.m_bondi_final - sup256_ck.m_bondi_final).abs() / sup256.m_bondi_final.max(1e-30);

    // Part 2: Direct comparison against fixed-Schwarzschild linear hyperboloidal limit
    let m0_settled = sup256.m_ah_final;
    let c0_settled = sup256.j_phys_final * r0 * r0;
    let n_lin = if is_smoke { 128 } else { 256 };
    let tau_lin = if is_smoke { 2.0 } else { 3.0 };
    let lin_small =
        run_fixed_schwarzschild_linear_limit_comparison(n_lin, m0_settled, c0_settled, 1e-3, tau_lin);
    let lin_macro =
        run_fixed_schwarzschild_linear_limit_comparison(n_lin, m0_settled, c0_settled, 0.06, tau_lin);

    // Part 3: Mandatory Paired Negative Controls (A: Super-horizon, B: Unexcised, C: Subcritical + G=0)
    let ctrl_a_superhorizon = run_superhorizon_excision_negative_control(
        n_lin,
        m0_settled,
        c0_settled,
        lin_macro.nonlinear_e_rad,
        0.06,
        tau_lin,
    );
    let (ctrl_b_unexcised, _) = run_dynamical_excision_collapse(
        "control_B_unexcised_supercritical",
        if is_smoke { 128 } else { 256 },
        a_sup,
        1.0,
        r0,
        tau_unex,
        false,
        TimeIntegrator::Rk4,
    );
    let (ctrl_c_subcritical, _) = run_dynamical_excision_collapse(
        "control_C_subcritical_dispersal",
        if is_smoke { 128 } else { 256 },
        a_sub,
        1.0,
        r0,
        5.0,
        true,
        TimeIntegrator::Rk4,
    );
    let (ctrl_c_flat_g0, _) = run_dynamical_excision_collapse(
        "control_C_flat_G0_linear_limit",
        if is_smoke { 128 } else { 256 },
        a_sup,
        0.0,
        r0,
        5.0,
        true,
        TimeIntegrator::Rk4,
    );

    JsonVal::Obj(vec![
        ("disclosure", JsonVal::Obj(vec![
            ("deterministic_prng", JsonVal::Str("none (100% deterministic Strand 4-2 SBP finite differences, compact banded linear solves, and explicit RK4/CK-RK54 time integration)".to_string())),
            ("does_not_prove", JsonVal::Arr(vec![
                JsonVal::Str("Does not model 3+1D non-spherical dynamical metric backreaction, l >= 2 Weyl gravitational-wave radiation (Psi_4), or Kerr angular-momentum spin-down (Birkhoff's theorem forbids vacuum gravitational waves in 1+1D spherical symmetry).".to_string()),
                JsonVal::Str("Does not prove continuum (h -> 0) global nonlinear PDE regularity or Choptuik critical-collapse scaling universality.".to_string()),
                JsonVal::Str("Does not derive microscopic quantum-gravity Hawking evaporation or Planck-scale backreaction directly from discrete unitary automaton beats.".to_string()),
            ])),
            ("k_continuous", JsonVal::UInt(0)),
            ("k_discrete", JsonVal::UInt(0)),
            ("metric_signature", JsonVal::Str("Lorentzian mostly-plus (-, +, +, +)".to_string())),
            ("unit_system", JsonVal::Str("Natural geometric units (G = c = 1 with rescaled scalar field phi_geom = sqrt(4*pi)*phi_canon; r_AH = 2*M_AH, A_AH = 16*pi*M_AH^2, dM_B/du = -|N(u)|^2)".to_string())),
            ("zero_silent_clamps", JsonVal::Bool(true)),
        ])),
        ("mode", JsonVal::Str(if is_smoke { "smoke" } else { "full" }.to_string())),
        ("module", JsonVal::Str("dynamical-excision-backreacting-ringdown".to_string())),
        ("part1_dynamical_excision_collapse", JsonVal::Obj(vec![
            ("bondi_balance_convergence_order_128_256", JsonVal::Float(bal_conv_12)),
            ("bondi_balance_convergence_order_256_512", JsonVal::Float(bal_conv_24)),
            ("dual_integrator_bondi_rel_err", JsonVal::Float(dual_bondi_rel)),
            ("dual_integrator_m_ah_rel_err", JsonVal::Float(dual_mah_rel)),
            ("dual_integrator_waveform_rel_err", JsonVal::Float(dual_wave_rel)),
            ("m_ah_convergence_order", opt_f64_json(m_ah_conv_order)),
            ("strand_sbp42_identity_err", JsonVal::Float(sbp_err)),
            ("supercritical_n128_rk4", sup128.to_json()),
            ("supercritical_n256_ckrk54", sup256_ck.to_json()),
            ("supercritical_n256_rk4", sup256.to_json()),
            ("supercritical_n512_rk4", sup512.to_json()),
            ("waveform_convergence_order", JsonVal::Float(wave_conv_order)),
        ])),
        ("part2_fixed_schwarzschild_linear_limit", JsonVal::Obj(vec![
            ("macro_eps_nonlinear_backreaction", lin_macro.to_json()),
            ("nonlinear_to_linear_shift_amplification", JsonVal::Float(
                lin_macro.waveform_l2_rel_diff / lin_small.waveform_l2_rel_diff.max(1e-30)
            )),
            ("small_eps_linear_match", lin_small.to_json()),
        ])),
        ("part3_paired_negative_controls", JsonVal::Obj(vec![
            ("control_a_superhorizon_excision", ctrl_a_superhorizon.to_json()),
            ("control_b_unexcised_collapse", ctrl_b_unexcised.to_json()),
            ("control_c_flat_g0_limit", ctrl_c_flat_g0.to_json()),
            ("control_c_subcritical_dispersal", ctrl_c_subcritical.to_json()),
        ])),
    ])
}

fn main() {
    let cli = match CliConfig::parse_from_args(env::args()) {
        Ok(c) => c,
        Err(msg) => {
            eprintln!("CLI error: {}", msg);
            process::exit(2);
        }
    };
    let is_smoke = match cli.resolve_is_smoke() {
        Ok(b) => b,
        Err(msg) => {
            eprintln!("CLI error: {}", msg);
            process::exit(2);
        }
    };
    let mode_str = if is_smoke { "smoke" } else { "full" };
    let t0 = Instant::now();
    let report = build_report(is_smoke);
    let mut json_text = String::with_capacity(16384);
    write_json_pretty(&report, 0, &mut json_text);
    json_text.push('\n');

    if let Some(out_p) = cli.output {
        let p = PathBuf::from(out_p);
        fs::write(&p, &json_text).expect("failed to write JSON output file");
        eprintln!(
            "[dynamical-excision-backreacting-ringdown-rust] mode={} wrote {} in {:.2}s",
            mode_str,
            p.display(),
            t0.elapsed().as_secs_f64()
        );
    } else {
        print!("{}", json_text);
        eprintln!(
            "[dynamical-excision-backreacting-ringdown-rust] mode={} completed in {:.2}s",
            mode_str,
            t0.elapsed().as_secs_f64()
        );
    }
}

// =================================================================================================
// 6. PHYSICS-INVARIANT UNIT TESTS (10 TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cli_mode_validation_rejects_invalid_and_conflicting_flags() {
        let bad = CliConfig::parse_from_args(
            ["prog", "--mode", "bogus"].iter().map(|s| s.to_string()),
        )
        .unwrap();
        assert!(bad.resolve_is_smoke().is_err());

        let conflict = CliConfig::parse_from_args(
            ["prog", "--smoke", "--full"].iter().map(|s| s.to_string()),
        )
        .unwrap();
        assert!(conflict.resolve_is_smoke().is_err());

        let ok_smoke = CliConfig::parse_from_args(
            ["prog", "--mode", "smoke"].iter().map(|s| s.to_string()),
        )
        .unwrap();
        assert_eq!(ok_smoke.resolve_is_smoke().unwrap(), true);

        let ok_full = CliConfig::parse_from_args(
            ["prog", "--mode", "full", "--out", "x.json"]
                .iter()
                .map(|s| s.to_string()),
        )
        .unwrap();
        assert_eq!(ok_full.resolve_is_smoke().unwrap(), false);
        assert_eq!(ok_full.output.as_deref(), Some("x.json"));
    }

    #[test]
    fn test_strand_sbp42_identity_and_ko6_negative_semidefiniteness() {
        let sbp_err = audit_strand_sbp42_identity(128);
        assert!(sbp_err < 1e-14, "Strand 4-2 SBP identity err = {}", sbp_err);

        let n = 64usize;
        let h = 1.0 / (n as f64);
        let rho: Vec<f64> = (0..=n).map(|i| (i as f64) * h).collect();
        let w = strand_sbp42_weights(n, h);
        let u: Vec<f64> = (0..=n)
            .map(|i| ((i as f64) * 1.3).sin() + if i % 2 == 0 { 0.4 } else { -0.4 })
            .collect();
        let mut ko = vec![0.0; n + 1];
        apply_sbp_ko6_slice(&u, &rho, &w, 0.08, false, &mut ko);
        let inner: f64 = (0..=n).map(|i| w[i] * u[i] * ko[i]).sum();
        assert!(inner < 0.0, "KO6 dissipation must be strictly negative on oscillatory data: {}", inner);
        let mut ko_t = vec![0.0; n + 1];
        apply_sbp_ko6_slice(&u, &rho, &w, 0.08, true, &mut ko_t);
        let inner_t: f64 = (0..=n).map(|i| w[i] * u[i] * ko_t[i]).sum();
        assert!(inner_t < 0.0, "Left-tapered KO6 dissipation must be strictly negative: {}", inner_t);
    }

    #[test]
    fn test_compact_banded_solver_matches_dense_solver_to_machine_precision() {
        let n = 20usize;
        let bw = 4usize;
        let mut band = CompactBand::new(n, bw);
        let mut dense = vec![0.0; n * n];
        let mut rhs = vec![0.0; n];
        for r in 0..n {
            rhs[r] = ((r as f64) * 0.7 + 0.2).cos();
            band.rhs[r] = rhs[r];
            let c_lo = r.saturating_sub(bw);
            let c_hi = (r + bw).min(n - 1);
            for c in c_lo..=c_hi {
                let v = if r == c {
                    6.0 + 0.1 * (r as f64)
                } else {
                    0.3 / ((r as isize - c as isize).abs() as f64)
                };
                band.set(r, c, v);
                dense[r * n + c] = v;
            }
        }
        let mut x_band = vec![0.0; n];
        band.solve(&mut x_band);
        let x_dense = solve_linear_real(n, &dense, &rhs).expect("dense solve failed");
        let max_err = x_band
            .iter()
            .zip(x_dense.iter())
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f64, f64::max);
        assert!(max_err < 1e-13, "banded vs dense err = {}", max_err);
    }

    #[test]
    fn test_static_schwarzschild_cmc_equilibrium_and_outflow_characteristics() {
        let n = 128usize;
        let r0 = 1.0_f64;
        let m_bh = 0.088_f64;
        let c_crit = (3.0 * 3.0_f64.sqrt() / 4.0) * m_bh * m_bh;
        let c_val = 1.6 * c_crit;
        let mut sc = EkgScratch::new(n, r0);
        let psi = vec![0.0; n + 1];
        let q_mom = vec![0.0; n + 1];
        let mut rp = vec![0.0; n + 1];
        let mut rq = vec![0.0; n + 1];
        let i_a = 16usize; // strictly inside r_AH = 0.176
        let d = eval_ekg_rhs_active(
            &psi, &q_mom, i_a, m_bh, c_val, 1.0, 0.0, InnerBoundaryMode::FreeOutflow, &mut sc, &mut rp, &mut rq,
        );
        assert!(d.state_valid);
        assert!(sc.comp[i_a] > 1.3);
        assert!(sc.v_boost[i_a] > 1.2);
        assert!(d.exc_lambda_in < 0.0 && d.exc_lambda_out < 0.0);
        assert_eq!(d.scri_lambda_in, 0.0);
        assert!(d.scri_lambda_out > 0.0);
        assert_eq!(d.rhs_m_exc, 0.0);
        assert!(d.lapse_res < 1e-9);
        let max_alpha_u_err_128 = (i_a..=n)
            .map(|i| (sc.tilde_alpha[i] - 1.0 / sc.tilde_a[i]).abs())
            .fold(0.0_f64, f64::max);
        assert!(
            max_alpha_u_err_128 < 2e-4,
            "N=128 vacuum Schwarzschild CMC lapse vs 1/tilde_a err = {}",
            max_alpha_u_err_128
        );
        // Verify genuine 4th-order O((h/r_a)^4) convergence to exact analytical tilde_alpha = 1/tilde_a at N=256
        let mut sc2 = EkgScratch::new(256, r0);
        let psi2 = vec![0.0; 257];
        let q2 = vec![0.0; 257];
        let mut rp2 = vec![0.0; 257];
        let mut rq2 = vec![0.0; 257];
        let d2 = eval_ekg_rhs_active(
            &psi2, &q2, 32, m_bh, c_val, 1.0, 0.0, InnerBoundaryMode::FreeOutflow, &mut sc2, &mut rp2, &mut rq2,
        );
        assert!(d2.state_valid);
        let max_alpha_u_err_256 = (32..=256)
            .map(|i| (sc2.tilde_alpha[i] - 1.0 / sc2.tilde_a[i]).abs())
            .fold(0.0_f64, f64::max);
        assert!(
            max_alpha_u_err_256 < max_alpha_u_err_128 / 12.0,
            "Expected 4th-order lapse convergence: err128={}, err256={}",
            max_alpha_u_err_128,
            max_alpha_u_err_256
        );
        assert!(d2.rhs_j_phys_exc.abs() < 2e-4, "N=256 vacuum Schwarzschild rhs_j = {}", d2.rhs_j_phys_exc);
        assert!((d.m_ah - m_bh).abs() < 1e-4);
    }

    #[test]
    fn test_subcritical_dispersal_and_flat_g0_control() {
        let (sub, _) = run_dynamical_excision_collapse(
            "test_sub", 128, 0.145, 1.0, 1.0, 4.5, true, TimeIntegrator::Rk4,
        );
        assert!(!sub.apparent_horizon_formed);
        assert_eq!(sub.m_ah_final, 0.0);
        assert!(!sub.terminated_early);
        assert!(sub.m_bondi_final / sub.m_adm_initial < 1e-5);
        assert!(sub.bondi_balance_rel_err < 1e-3);

        let (flat, _) = run_dynamical_excision_collapse(
            "test_flat", 128, 0.255, 0.0, 1.0, 4.5, true, TimeIntegrator::Rk4,
        );
        assert!(!flat.apparent_horizon_formed);
        assert_eq!(flat.max_compaction_2gm_over_r, 0.0);
        assert_eq!(flat.m_ah_final, 0.0);
        assert!(flat.m_bondi_final / flat.m_adm_initial < 1e-7);
    }

    #[test]
    fn test_supercritical_dynamical_excision_second_law_and_bondi_balance() {
        let (sup, _) = run_dynamical_excision_collapse(
            "test_sup", 128, 0.255, 1.0, 1.0, 3.6, true, TimeIntegrator::Rk4,
        );
        assert!(!sup.terminated_early);
        assert!(sup.apparent_horizon_formed);
        assert!(sup.excision_activated);
        assert!(sup.outflow_only_verified_every_step);
        assert!(sup.max_excision_char_speed < 0.0);
        assert_eq!(sup.lapse_clamps_triggered, 0);
        assert!(sup.min_lapse_post_excision > 0.15);
        assert!(sup.m_ah_final > sup.m_ah_initial);
        assert!(sup.horizon_area_final > sup.horizon_area_initial);
        assert!(sup.monotone_horizon_mass_second_law);
        assert!(sup.bondi_balance_rel_err < 2e-3);
        assert!(sup.exterior_mass_split_rel_err < 1e-4, "indep ext split err = {}", sup.exterior_mass_split_rel_err);
        assert!(sup.adm_horizon_radiation_closure_rel_err < 2e-3);
        assert!(sup.r_exc_over_r_ah_final.unwrap() < 0.95);
    }

    #[test]
    fn test_unexcised_collapse_breaks_down_proving_excision_load_bearing() {
        let (unex, _) = run_dynamical_excision_collapse(
            "test_unex", 128, 0.255, 1.0, 1.0, 3.6, false, TimeIntegrator::Rk4,
        );
        assert!(unex.apparent_horizon_formed);
        assert!(!unex.excision_activated);
        assert!(
            unex.min_lapse_rescaled < 0.01,
            "Unexcised collapse must suffer severe central lapse collapse: {}",
            unex.min_lapse_rescaled
        );
        assert!(
            unex.terminated_early
                || (unex.bondi_balance_rel_err > 0.05 && !unex.monotone_horizon_mass_second_law),
            "Unexcised collapse must either terminate early or suffer catastrophic conservation and second-law breakdown: bal={}, second_law={}",
            unex.bondi_balance_rel_err,
            unex.monotone_horizon_mass_second_law
        );
    }

    #[test]
    fn test_superhorizon_excision_negative_control_breaks_causality_and_balance() {
        let m0 = 0.0876;
        let c0 = 0.0145;
        let lin = run_fixed_schwarzschild_linear_limit_comparison(128, m0, c0, 0.06, 2.0);
        let neg = run_superhorizon_excision_negative_control(128, m0, c0, lin.nonlinear_e_rad, 0.06, 2.0);
        assert!(neg.outflow_only_causality_violated);
        assert!(neg.excision_lambda_out > 0.05);
        assert!(neg.compaction_at_bad_cut < 1.0);
        assert!(neg.incoming_mode_admitted_at_cut);
        assert!(
            neg.incoming_drive_e_rad_ratio_to_true > 1.5,
            "incoming drive E_rad ratio = {}",
            neg.incoming_drive_e_rad_ratio_to_true
        );
        assert!(
            neg.incoming_drive_exterior_energy_balance_rel_err > 0.15,
            "incoming drive exterior balance err = {}",
            neg.incoming_drive_exterior_energy_balance_rel_err
        );
        assert!(
            neg.incoming_drive_m_exc_drop_ratio > 0.15,
            "incoming drive unphysical m_exc extraction = {}",
            neg.incoming_drive_m_exc_drop_ratio
        );
        assert!(
            neg.clamped_dirichlet_e_rad_rel_distortion > 0.5,
            "clamped Dirichlet E_rad distortion = {}",
            neg.clamped_dirichlet_e_rad_rel_distortion
        );
    }

    #[test]
    fn test_fixed_schwarzschild_linear_limit_match_and_nonlinear_shift() {
        let m0 = 0.0876;
        let c0 = 0.0145;
        let small = run_fixed_schwarzschild_linear_limit_comparison(128, m0, c0, 1e-3, 2.0);
        let macro_r = run_fixed_schwarzschild_linear_limit_comparison(128, m0, c0, 0.06, 2.0);
        assert!(small.nonlinear_outflow_verified_every_step);
        assert_eq!(small.nonlinear_lapse_clamps_triggered, 0);
        assert!(small.waveform_l2_rel_diff < 2.5e-3, "small eps wave diff = {}", small.waveform_l2_rel_diff);
        assert!(small.e_rad_rel_diff < 1e-3, "small eps e_rad diff = {}", small.e_rad_rel_diff);
        assert!(macro_r.nonlinear_delta_m_ah > 0.0);
        assert!(
            macro_r.waveform_l2_rel_diff > 8.0 * small.waveform_l2_rel_diff,
            "macro backreaction must exceed small-eps linear residual"
        );
    }

    #[test]
    fn test_dual_integrator_rk4_vs_ckrk54_agreement() {
        let (r_rk4, w_rk4) = run_dynamical_excision_collapse(
            "test_rk4", 128, 0.255, 1.0, 1.0, 2.4, true, TimeIntegrator::Rk4,
        );
        let (r_ck, w_ck) = run_dynamical_excision_collapse(
            "test_ck", 128, 0.255, 1.0, 1.0, 2.4, true, TimeIntegrator::CkRk54,
        );
        let (_, w_rel) = l2_trace_diff(&w_rk4, &w_ck);
        assert!(w_rel < 1e-5, "RK4 vs CK-RK54 waveform rel err = {}", w_rel);
        assert!((r_rk4.m_ah_final - r_ck.m_ah_final).abs() / r_rk4.m_ah_final < 1e-5);
    }
}
