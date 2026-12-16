#![forbid(unsafe_code)]
#![deny(warnings)]

//! Nested `D_3` Horosphere `O(a_D^2)` / `O(a_D^4)` Norm-Resolvent Convergence and
//! Interacting 1-Loop `φ⁴` Self-Energy (Pauli-Villars Tadpole) and 4-Point Bubble Convergence
//! with Smooth `O_h` Inscribed-Sphere + Flat-Face-Pyramid Full-BZ Quadrature.

use std::f64::consts::PI;

use nalgebra::DMatrix;
use serde::Serialize;

pub fn horosphere_lambda() -> f64 {
    3.0 + 2.0 * std::f64::consts::SQRT_2
}

const D3_NN: [[f64; 3]; 12] = [
    [1.0, 1.0, 0.0],
    [1.0, -1.0, 0.0],
    [-1.0, 1.0, 0.0],
    [-1.0, -1.0, 0.0],
    [1.0, 0.0, 1.0],
    [1.0, 0.0, -1.0],
    [-1.0, 0.0, 1.0],
    [-1.0, 0.0, -1.0],
    [0.0, 1.0, 1.0],
    [0.0, 1.0, -1.0],
    [0.0, -1.0, 1.0],
    [0.0, -1.0, -1.0],
];

const D3_NNN: [[f64; 3]; 6] = [
    [2.0, 0.0, 0.0],
    [-2.0, 0.0, 0.0],
    [0.0, 2.0, 0.0],
    [0.0, -2.0, 0.0],
    [0.0, 0.0, 2.0],
    [0.0, 0.0, -2.0],
];

#[derive(Clone, Copy)]
pub enum Stencil {
    Continuum,
    Z3,
    D3_12,
    D3_18,
    D3_18Imp,
}

pub fn eval_laplacian(stencil: Stencil, k: [f64; 3], a: f64) -> f64 {
    match stencil {
        Stencil::Continuum => k[0] * k[0] + k[1] * k[1] + k[2] * k[2],
        Stencil::Z3 => {
            let mut s = 0.0;
            for ki in k {
                let h = 0.5 * a * ki;
                s += 4.0 * h.sin().powi(2);
            }
            s / (a * a)
        }
        Stencil::D3_12 => {
            let mut s = 0.0;
            for r in D3_NN {
                let dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2];
                let h = 0.5 * a * dot;
                s += 2.0 * h.sin().powi(2);
            }
            s / (4.0 * a * a)
        }
        Stencil::D3_18 => {
            let mut s_nn = 0.0;
            for r in D3_NN {
                let dot = r[0] * k[0] + r[1] * k[1] + r[2] * k[2];
                let h = 0.5 * a * dot;
                s_nn += 2.0 * h.sin().powi(2);
            }
            let mut s_nnn = 0.0;
            for w in D3_NNN {
                let dot = w[0] * k[0] + w[1] * k[1] + w[2] * k[2];
                let h = 0.5 * a * dot;
                s_nnn += 2.0 * h.sin().powi(2);
            }
            (8.0 * s_nn + s_nnn) / (36.0 * a * a)
        }
        Stencil::D3_18Imp => {
            let l18 = eval_laplacian(Stencil::D3_18, k, a);
            l18 + (a * a / 9.0) * l18 * l18
        }
    }
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut j = DMatrix::<f64>::zeros(n, n);
    for i in 0..(n - 1) {
        let idx = (i + 1) as f64;
        let beta = idx / (4.0 * idx * idx - 1.0).sqrt();
        j[(i, i + 1)] = beta;
        j[(i + 1, i)] = beta;
    }
    let eig = j.symmetric_eigen();
    let mut pairs: Vec<(f64, f64)> = (0..n)
        .map(|k| {
            let x = eig.eigenvalues[k];
            let v0 = eig.eigenvectors[(0, k)];
            (x, 2.0 * v0 * v0)
        })
        .collect();
    pairs.sort_by(|a, b| a.0.total_cmp(&b.0));
    let nodes = pairs.iter().map(|p| p.0).collect();
    let weights = pairs.iter().map(|p| p.1).collect();
    (nodes, weights)
}

pub fn continuum_tadpole_pv(m: f64, big_m: f64) -> f64 {
    (big_m - m) / (4.0 * PI)
}

pub fn continuum_tadpole_ball(m: f64, big_m: f64, lambda_cut: f64) -> f64 {
    (big_m * (lambda_cut / big_m).atan() - m * (lambda_cut / m).atan()) / (2.0 * PI * PI)
}

pub fn continuum_bubble_3d(p_mag: f64, m: f64) -> f64 {
    if p_mag < 1e-12 {
        1.0 / (8.0 * PI * m)
    } else {
        (p_mag / (2.0 * m)).atan() / (4.0 * PI * p_mag)
    }
}

fn integrate_ball<F: Fn([f64; 3]) -> f64>(
    lambda_cut: f64,
    gl_r: &(Vec<f64>, Vec<f64>),
    gl_c: &(Vec<f64>, Vec<f64>),
    n_phi: usize,
    f: F,
) -> f64 {
    let inv_8pi3 = 1.0 / (8.0 * PI * PI * PI);
    let dphi = 2.0 * PI / (n_phi as f64);
    let mut cos_phi = Vec::with_capacity(n_phi);
    let mut sin_phi = Vec::with_capacity(n_phi);
    for j in 0..n_phi {
        let phi = ((j as f64) + 0.5) * dphi;
        cos_phi.push(phi.cos());
        sin_phi.push(phi.sin());
    }

    let mut total = 0.0;
    for (&xr, &wr) in gl_r.0.iter().zip(gl_r.1.iter()) {
        let r = 0.5 * lambda_cut * (xr + 1.0);
        let jac_r = 0.5 * lambda_cut * wr * r * r;
        for (&cos_t, &wt) in gl_c.0.iter().zip(gl_c.1.iter()) {
            let sin_t = (1.0 - cos_t * cos_t).max(0.0).sqrt();
            let kz = r * cos_t;
            let r_sin = r * sin_t;
            let mut phi_sum = 0.0;
            for j in 0..n_phi {
                let k = [r_sin * cos_phi[j], r_sin * sin_phi[j], kz];
                phi_sum += f(k);
            }
            total += jac_r * wt * dphi * phi_sum;
        }
    }
    total * inv_8pi3
}

struct SmoothBzRule {
    gl_r_ir: (Vec<f64>, Vec<f64>),
    gl_r_uv: (Vec<f64>, Vec<f64>),
    gl_r_cap: (Vec<f64>, Vec<f64>),
    gl_hemi_cos_t: (Vec<f64>, Vec<f64>),
    n_phi: usize,
    gl_sq_uv: (Vec<f64>, Vec<f64>),
    gl_tri_uv: (Vec<f64>, Vec<f64>),
}

impl SmoothBzRule {
    fn new(
        n_r_ir: usize,
        n_r_uv: usize,
        n_r_cap: usize,
        n_hemi_cos_t: usize,
        n_phi: usize,
        n_sq_uv: usize,
        n_tri_uv: usize,
    ) -> Self {
        Self {
            gl_r_ir: gauss_legendre(n_r_ir),
            gl_r_uv: gauss_legendre(n_r_uv),
            gl_r_cap: gauss_legendre(n_r_cap),
            gl_hemi_cos_t: gauss_legendre(n_hemi_cos_t),
            n_phi,
            gl_sq_uv: gauss_legendre(n_sq_uv),
            gl_tri_uv: gauss_legendre(n_tri_uv),
        }
    }
}

#[inline]
fn positive_cube_face_point(face_idx: usize, axis_val: f64, a_val: f64, b_val: f64) -> [f64; 3] {
    match face_idx {
        0 => [axis_val, a_val, b_val],
        1 => [a_val, axis_val, b_val],
        _ => [a_val, b_val, axis_val],
    }
}

fn integrate_full_bz<F: Fn([f64; 3]) -> f64>(
    is_d3: bool,
    a: f64,
    r_split: f64,
    rule: &SmoothBzRule,
    f: F,
) -> f64 {
    let inv_8pi3 = 1.0 / (8.0 * PI * PI * PI);
    let pi_over_a = PI / a;
    let r_in = if is_d3 {
        0.5 * 3.0f64.sqrt() * pi_over_a
    } else {
        pi_over_a
    };
    let r0 = r_split.min(0.5 * r_in);
    let half_r0 = 0.5 * r0;
    let s_min = r0.ln();
    let s_max = r_in.ln();
    let half_ds = 0.5 * (s_max - s_min);
    let mid_s = 0.5 * (s_max + s_min);

    let mut half_total = 0.0;

    // 1. Smooth inscribed sphere |k| <= r_in
    let dphi = 2.0 * PI / (rule.n_phi as f64);
    let mut cos_phi = Vec::with_capacity(rule.n_phi);
    let mut sin_phi = Vec::with_capacity(rule.n_phi);
    for j in 0..rule.n_phi {
        let phi = ((j as f64) + 0.5) * dphi;
        cos_phi.push(phi.cos());
        sin_phi.push(phi.sin());
    }
    for (&xt, &wt_raw) in rule.gl_hemi_cos_t.0.iter().zip(rule.gl_hemi_cos_t.1.iter()) {
        let cos_t = 0.5 * (xt + 1.0);
        let wt = 0.5 * wt_raw;
        let sin_t = (1.0 - cos_t * cos_t).max(0.0).sqrt();
        let mut phi_acc = 0.0;
        for j in 0..rule.n_phi {
            let u_hat = [sin_t * cos_phi[j], sin_t * sin_phi[j], cos_t];
            let mut rad_sum = 0.0;
            for (&xr, &wr) in rule.gl_r_ir.0.iter().zip(rule.gl_r_ir.1.iter()) {
                let r = half_r0 * (xr + 1.0);
                rad_sum += (half_r0 * wr * r * r) * f([r * u_hat[0], r * u_hat[1], r * u_hat[2]]);
            }
            for (&xs, &ws) in rule.gl_r_uv.0.iter().zip(rule.gl_r_uv.1.iter()) {
                let r = (mid_s + half_ds * xs).exp();
                rad_sum += (half_ds * ws * r * r * r) * f([r * u_hat[0], r * u_hat[1], r * u_hat[2]]);
            }
            phi_acc += rad_sum;
        }
        half_total += wt * dphi * phi_acc;
    }

    // 2. Smooth outer flat-face pyramids r ∈ [r_in, |q|]
    if !is_d3 {
        for &su in &[-1.0f64, 1.0] {
            for &sv in &[-1.0f64, 1.0] {
                for (&xu, &wu_raw) in rule.gl_sq_uv.0.iter().zip(rule.gl_sq_uv.1.iter()) {
                    let u = su * 0.5 * (xu + 1.0);
                    let wu = 0.5 * wu_raw;
                    for (&xv, &wv_raw) in rule.gl_sq_uv.0.iter().zip(rule.gl_sq_uv.1.iter()) {
                        let v = sv * 0.5 * (xv + 1.0);
                        let wv = 0.5 * wv_raw;
                        let r2 = 1.0 + u * u + v * v;
                        let r_unit = r2.sqrt();
                        let inv_r = r_unit.recip();
                        let d_omega = wu * wv * inv_r * inv_r * inv_r;
                        let r_max = pi_over_a * r_unit;
                        let half_dr = 0.5 * (r_max - r_in);
                        let mid_r = 0.5 * (r_max + r_in);
                        let mut face_sum = 0.0;
                        for face_idx in 0..3 {
                            let p = positive_cube_face_point(face_idx, 1.0, u, v);
                            let u_hat = [p[0] * inv_r, p[1] * inv_r, p[2] * inv_r];
                            let mut rad_sum = 0.0;
                            for (&xr, &wr) in rule.gl_r_cap.0.iter().zip(rule.gl_r_cap.1.iter()) {
                                let r = mid_r + half_dr * xr;
                                rad_sum += (half_dr * wr * r * r)
                                    * f([r * u_hat[0], r * u_hat[1], r * u_hat[2]]);
                            }
                            face_sum += rad_sum;
                        }
                        half_total += d_omega * face_sum;
                    }
                }
            }
        }
    } else {
        let quarter_pi_a = 0.25 * pi_over_a;
        let sq_da_fac = 0.125 * pi_over_a * pi_over_a;
        for (&s, &ws) in rule.gl_sq_uv.0.iter().zip(rule.gl_sq_uv.1.iter()) {
            for (&t, &wt) in rule.gl_sq_uv.0.iter().zip(rule.gl_sq_uv.1.iter()) {
                let ka = quarter_pi_a * (s + t);
                let kb = quarter_pi_a * (s - t);
                let r_max = (pi_over_a * pi_over_a + ka * ka + kb * kb).sqrt();
                let inv_r = r_max.recip();
                let d_omega = (pi_over_a * inv_r * inv_r * inv_r) * (sq_da_fac * ws * wt);
                let half_dr = 0.5 * (r_max - r_in);
                let mid_r = 0.5 * (r_max + r_in);
                let mut face_sum = 0.0;
                for face_idx in 0..3 {
                    let q = positive_cube_face_point(face_idx, pi_over_a, ka, kb);
                    let u_hat = [q[0] * inv_r, q[1] * inv_r, q[2] * inv_r];
                    let mut rad_sum = 0.0;
                    for (&xr, &wr) in rule.gl_r_cap.0.iter().zip(rule.gl_r_cap.1.iter()) {
                        let r = mid_r + half_dr * xr;
                        rad_sum +=
                            (half_dr * wr * r * r) * f([r * u_hat[0], r * u_hat[1], r * u_hat[2]]);
                    }
                    face_sum += rad_sum;
                }
                half_total += d_omega * face_sum;
            }
        }

        let c0 = 0.5 * pi_over_a;
        let hex_verts: [[f64; 3]; 6] = [
            [pi_over_a, c0, 0.0],
            [c0, pi_over_a, 0.0],
            [0.0, pi_over_a, c0],
            [0.0, c0, pi_over_a],
            [c0, 0.0, pi_over_a],
            [pi_over_a, 0.0, c0],
        ];
        let tri_cross_norm = 0.25 * 3.0f64.sqrt() * pi_over_a * pi_over_a;
        for tri_idx in 0..6 {
            let v1 = hex_verts[tri_idx];
            let v2 = hex_verts[(tri_idx + 1) % 6];
            let e1 = [v1[0] - c0, v1[1] - c0, v1[2] - c0];
            let e2 = [v2[0] - c0, v2[1] - c0, v2[2] - c0];
            for (&xu, &wu) in rule.gl_tri_uv.0.iter().zip(rule.gl_tri_uv.1.iter()) {
                let u = 0.5 * (xu + 1.0);
                let du = 0.5 * wu;
                for (&xv, &wv) in rule.gl_tri_uv.0.iter().zip(rule.gl_tri_uv.1.iter()) {
                    let v = 0.5 * (xv + 1.0);
                    let dv = 0.5 * wv;
                    let w1 = u * (1.0 - v);
                    let w2 = u * v;
                    let q0 = [
                        c0 + w1 * e1[0] + w2 * e2[0],
                        c0 + w1 * e1[1] + w2 * e2[1],
                        c0 + w1 * e1[2] + w2 * e2[2],
                    ];
                    let r_max = (q0[0] * q0[0] + q0[1] * q0[1] + q0[2] * q0[2]).sqrt();
                    let inv_r = r_max.recip();
                    let d_area = u * tri_cross_norm * du * dv;
                    let d_omega = (r_in * inv_r * inv_r * inv_r) * d_area;
                    let half_dr = 0.5 * (r_max - r_in);
                    let mid_r = 0.5 * (r_max + r_in);
                    let u0 = [q0[0] * inv_r, q0[1] * inv_r, q0[2] * inv_r];
                    let mut oct_sum = 0.0;
                    for sx in [-1.0, 1.0] {
                        for sy in [-1.0, 1.0] {
                            let u_hat = [sx * u0[0], sy * u0[1], u0[2]];
                            let mut rad_sum = 0.0;
                            for (&xr, &wr) in rule.gl_r_cap.0.iter().zip(rule.gl_r_cap.1.iter()) {
                                let r = mid_r + half_dr * xr;
                                rad_sum += (half_dr * wr * r * r)
                                    * f([r * u_hat[0], r * u_hat[1], r * u_hat[2]]);
                            }
                            oct_sum += rad_sum;
                        }
                    }
                    half_total += d_omega * oct_sum;
                }
            }
        }
    }

    (2.0 * half_total) * inv_8pi3
}

#[derive(Debug, Clone, Serialize)]
pub struct ResolventDepthRow {
    pub depth_d: usize,
    pub spacing_a_d: f64,
    pub err_z3_resolvent: f64,
    pub err_d3_18_resolvent: f64,
    pub err_d3_18_imp_resolvent: f64,
    pub lean_bound_d3_18: f64,
    pub lean_bound_d3_18_imp: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct BallDepthRow {
    pub depth_d: usize,
    pub spacing_a_d: f64,
    pub g_eff_d: f64,
    pub tadpole_err_z3: f64,
    pub tadpole_err_d3_18: f64,
    pub tadpole_err_d3_18_imp: f64,
    pub tadpole_lean_bound_d3_18: f64,
    pub tadpole_lean_bound_d3_18_imp: f64,
    pub bubble_err_z3: f64,
    pub bubble_err_d3_18: f64,
    pub bubble_err_d3_18_imp: f64,
    pub bubble_lean_bound_d3_18: f64,
    pub bubble_lean_bound_d3_18_imp: f64,
    pub bubble_aniso_z3: f64,
    pub bubble_aniso_d3_18: f64,
    pub isotropy_gain_d3_18_over_z3: Option<f64>,
}

#[derive(Debug, Clone, Serialize)]
pub struct FullBzDepthRow {
    pub depth_d: usize,
    pub spacing_a_d: f64,
    pub tadpole_pv_z3: f64,
    pub tadpole_pv_d3_18: f64,
    pub tadpole_pv_err_d3_18: f64,
    pub tadpole_pv2_err_z3: f64,
    pub tadpole_pv2_err_d3_18: f64,
    pub bubble_p100_d3_18: f64,
    pub bubble_p111_d3_18: f64,
    pub bubble_err_d3_18: f64,
    pub bubble_sub_err_z3: f64,
    pub bubble_sub_err_d3_18: f64,
    pub bubble_full_bz_aniso_z3: f64,
    pub bubble_full_bz_aniso_d3_18: f64,
    pub full_bz_isotropy_gain_d3_18_over_z3: Option<f64>,
    pub one_loop_g_ren_d3_18: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct InteractingHorosphereAudit {
    pub lambda_3434: f64,
    pub a_0: f64,
    pub mass_m: f64,
    pub pv_mass_m1: f64,
    pub pv_mass_m2: f64,
    pub external_p_mag: f64,
    pub ball_cutoff_lambda: f64,
    pub bare_coupling_g0: f64,
    pub tad_fac_exact: f64,
    pub continuum_tadpole_pv_exact: f64,
    pub continuum_tadpole_pv2_exact: f64,
    pub continuum_tadpole_ball_exact: f64,
    pub continuum_bubble_exact: f64,
    pub continuum_bubble_sub_exact: f64,
    pub continuum_bubble_ball_ref: f64,
    pub ball_quadrature_check_err: f64,
    pub full_bz_volume_check_err: f64,
    pub full_bz_quadrature_check_err: f64,
    pub full_bz_aniso_d1_refinement_rel_err: f64,
    pub full_bz_aniso_d2_refinement_rel_err: f64,
    pub all_resolvent_d3_18_within_lean_bound: bool,
    pub all_resolvent_d3_18_imp_within_lean_bound: bool,
    pub all_ball_d3_18_within_lean_bound: bool,
    pub all_ball_d3_18_imp_within_lean_bound: bool,
    pub resolvent_rows: Vec<ResolventDepthRow>,
    pub ball_rows: Vec<BallDepthRow>,
    pub full_bz_rows: Vec<FullBzDepthRow>,
    pub passed: bool,
}

pub fn run_interacting_horosphere_audit(smoke: bool) -> InteractingHorosphereAudit {
    let lam = horosphere_lambda();
    let a_0 = 0.25;
    let m = 1.0;
    let m_sq = m * m;
    let big_m = 2.0;
    let big_m_sq = big_m * big_m;
    let m2 = 3.0;
    let m2_sq = m2 * m2;
    let p_mag: f64 = 1.0;
    let lambda_cut: f64 = 2.0;
    let g0: f64 = 0.6;
    let tad_fac = 1.0 / (m_sq * m_sq) + 1.0 / (big_m_sq * big_m_sq);

    // 1. Direct O(a_D^2) & O(a_D^4) norm-resolvent convergence on |k| <= Λ
    let raw_dirs: [[f64; 3]; 5] = [
        [1.0, 0.0, 0.0],
        [1.0, 1.0, 0.0],
        [1.0, 1.0, 1.0],
        [2.0, 1.0, 0.0],
        [3.0, 2.0, 1.0],
    ];
    let unit_dirs: Vec<[f64; 3]> = raw_dirs
        .iter()
        .map(|d| {
            let n = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
            [d[0] / n, d[1] / n, d[2] / n]
        })
        .collect();
    let radii = [0.5, 1.0, 1.5, 2.0];
    let mut resolvent_rows = Vec::new();
    let mut all_res_18_ok = true;
    let mut all_res_imp_ok = true;
    let max_res_d = if smoke { 4usize } else { 8usize };
    for depth in 0..=max_res_d {
        let a_d = a_0 * lam.powi(-(depth as i32));
        let mut ez3 = 0.0f64;
        let mut e18 = 0.0f64;
        let mut eimp = 0.0f64;
        for &r in &radii {
            let exact = 1.0 / (r * r + m_sq);
            for &u in &unit_dirs {
                let k = [r * u[0], r * u[1], r * u[2]];
                ez3 = ez3.max((1.0 / (eval_laplacian(Stencil::Z3, k, a_d) + m_sq) - exact).abs());
                e18 = e18.max((1.0 / (eval_laplacian(Stencil::D3_18, k, a_d) + m_sq) - exact).abs());
                eimp = eimp.max((1.0 / (eval_laplacian(Stencil::D3_18Imp, k, a_d) + m_sq) - exact).abs());
            }
        }
        let b18 = (lambda_cut.powi(4) / (9.0 * m_sq * m_sq)) * a_d * a_d;
        let bimp = (2.0 * lambda_cut.powi(6) / (81.0 * m_sq * m_sq)) * a_d.powi(4);
        if e18 > b18 + 1e-15 {
            all_res_18_ok = false;
        }
        if eimp > bimp + 1e-15 {
            all_res_imp_ok = false;
        }
        resolvent_rows.push(ResolventDepthRow {
            depth_d: depth,
            spacing_a_d: a_d,
            err_z3_resolvent: ez3,
            err_d3_18_resolvent: e18,
            err_d3_18_imp_resolvent: eimp,
            lean_bound_d3_18: b18,
            lean_bound_d3_18_imp: bimp,
        });
    }

    // 2. Interacting 1-loop phi^4 momentum-ball & smooth O_h full-BZ convergence
    let c1 = (m2_sq - m_sq) / (m2_sq - big_m_sq);
    let c2 = (m_sq - big_m_sq) / (m2_sq - big_m_sq);

    let cont_tad_pv = continuum_tadpole_pv(m, big_m);
    let cont_tad_pv2 = (c1 * big_m + c2 * m2 - m) / (4.0 * PI);
    let cont_tad_ball = continuum_tadpole_ball(m, big_m, lambda_cut);
    let cont_bub = continuum_bubble_3d(p_mag, m);
    let cont_bub_sub = cont_bub - continuum_bubble_3d(0.0, m);

    let p_100 = [p_mag, 0.0, 0.0];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let p_111 = [p_mag * inv_s3, p_mag * inv_s3, p_mag * inv_s3];

    let gl_r = gauss_legendre(24);
    let gl_c = gauss_legendre(22);
    let n_phi = 24usize;

    let cont_tad_ball_num = integrate_ball(lambda_cut, &gl_r, &gl_c, n_phi, |k| {
        let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2];
        1.0 / (k2 + m_sq) - 1.0 / (k2 + big_m_sq)
    });
    let ball_quadrature_check_err = (cont_tad_ball_num - cont_tad_ball).abs();

    let bubble_ball_fn = |st: Stencil, a: f64, p: [f64; 3]| -> f64 {
        integrate_ball(lambda_cut, &gl_r, &gl_c, n_phi, |k| {
            let kp = [k[0] + p[0], k[1] + p[1], k[2] + p[2]];
            1.0 / ((eval_laplacian(st, k, a) + m_sq) * (eval_laplacian(st, kp, a) + m_sq))
        })
    };
    let tadpole_ball_fn = |st: Stencil, a: f64| -> f64 {
        integrate_ball(lambda_cut, &gl_r, &gl_c, n_phi, |k| {
            let l = eval_laplacian(st, k, a);
            1.0 / (l + m_sq) - 1.0 / (l + big_m_sq)
        })
    };
    let cont_bub_ball_100 = bubble_ball_fn(Stencil::Continuum, 1.0, p_100);
    let cont_bub_ball_111 = bubble_ball_fn(Stencil::Continuum, 1.0, p_111);
    let ball_quadrature_check_err =
        ball_quadrature_check_err.max((cont_bub_ball_100 - cont_bub_ball_111).abs());

    let ball_vol_norm = (4.0 / 3.0) * PI * lambda_cut.powi(3) / (8.0 * PI * PI * PI);
    let lambda_p = lambda_cut + p_mag;

    let mut ball_rows = Vec::new();
    let mut all_d3_18_ok = true;
    let mut all_d3_18_imp_ok = true;
    let max_ball_d = if smoke { 2usize } else { 6usize };

    for depth in 0..=max_ball_d {
        let a_d = a_0 * lam.powi(-(depth as i32));
        let g_eff_d = g0 * a_d;

        let t_z3 = (tadpole_ball_fn(Stencil::Z3, a_d) - cont_tad_ball).abs();
        let t_18 = (tadpole_ball_fn(Stencil::D3_18, a_d) - cont_tad_ball).abs();
        let t_imp = (tadpole_ball_fn(Stencil::D3_18Imp, a_d) - cont_tad_ball).abs();

        let tad_bound_18 = ball_vol_norm * tad_fac * (lambda_cut.powi(4) / 9.0) * a_d * a_d;
        let tad_bound_imp =
            ball_vol_norm * tad_fac * (2.0 * lambda_cut.powi(6) / 81.0) * a_d.powi(4);

        let b_z3_100 = bubble_ball_fn(Stencil::Z3, a_d, p_100);
        let b_z3_111 = bubble_ball_fn(Stencil::Z3, a_d, p_111);
        let b_18_100 = bubble_ball_fn(Stencil::D3_18, a_d, p_100);
        let b_18_111 = bubble_ball_fn(Stencil::D3_18, a_d, p_111);
        let b_imp_100 = bubble_ball_fn(Stencil::D3_18Imp, a_d, p_100);

        let b_err_z3 = (b_z3_100 - cont_bub_ball_100).abs();
        let b_err_18 = (b_18_100 - cont_bub_ball_100).abs();
        let b_err_imp = (b_imp_100 - cont_bub_ball_100).abs();

        let bub_bound_18 = ball_vol_norm
            * ((lambda_cut.powi(4) + lambda_p.powi(4)) / (9.0 * m_sq.powi(3)))
            * a_d
            * a_d;
        let bub_bound_imp = ball_vol_norm
            * ((2.0 * (lambda_cut.powi(6) + lambda_p.powi(6))) / (81.0 * m_sq.powi(3)))
            * a_d.powi(4);

        if t_18 > tad_bound_18 + 1e-13 || b_err_18 > bub_bound_18 + 1e-13 {
            all_d3_18_ok = false;
        }
        if t_imp > tad_bound_imp + 1e-13 || b_err_imp > bub_bound_imp + 1e-13 {
            all_d3_18_imp_ok = false;
        }

        let aniso_z3 = (b_z3_100 - b_z3_111).abs();
        let aniso_18 = (b_18_100 - b_18_111).abs();
        let gain = if aniso_18 > 1e-15 {
            Some(aniso_z3 / aniso_18)
        } else {
            None
        };

        ball_rows.push(BallDepthRow {
            depth_d: depth,
            spacing_a_d: a_d,
            g_eff_d,
            tadpole_err_z3: t_z3,
            tadpole_err_d3_18: t_18,
            tadpole_err_d3_18_imp: t_imp,
            tadpole_lean_bound_d3_18: tad_bound_18,
            tadpole_lean_bound_d3_18_imp: tad_bound_imp,
            bubble_err_z3: b_err_z3,
            bubble_err_d3_18: b_err_18,
            bubble_err_d3_18_imp: b_err_imp,
            bubble_lean_bound_d3_18: bub_bound_18,
            bubble_lean_bound_d3_18_imp: bub_bound_imp,
            bubble_aniso_z3: aniso_z3,
            bubble_aniso_d3_18: aniso_18,
            isotropy_gain_d3_18_over_z3: gain,
        });
    }

    let bz_rule = SmoothBzRule::new(28, 44, 10, 18, 36, 12, 12);
    let bz_rule_ref = if smoke {
        SmoothBzRule::new(32, 48, 12, 20, 40, 14, 14)
    } else {
        SmoothBzRule::new(36, 56, 14, 24, 44, 16, 16)
    };

    let vol_z3_err = (integrate_full_bz(false, 1.0, 1.5, &bz_rule, |_| 1.0) - 1.0).abs();
    let vol_d3_err = (integrate_full_bz(true, 1.0, 1.5, &bz_rule, |_| 1.0) - 0.5).abs();
    let full_bz_volume_check_err = vol_z3_err.max(vol_d3_err);

    let a_chk = a_0 * lam.powi(-2);
    let chk_1 = integrate_full_bz(true, a_chk, 2.0, &bz_rule, |k| {
        let l = eval_laplacian(Stencil::D3_18, k, a_chk);
        1.0 / (l + m_sq) - 1.0 / (l + big_m_sq)
    });
    let chk_2 = integrate_full_bz(true, a_chk, 2.0, &bz_rule_ref, |k| {
        let l = eval_laplacian(Stencil::D3_18, k, a_chk);
        1.0 / (l + m_sq) - 1.0 / (l + big_m_sq)
    });
    let full_bz_quadrature_check_err = (chk_1 - chk_2).abs();

    let eval_bz_bubble = |is_d3: bool, st: Stencil, a_val: f64, p: [f64; 3], rule: &SmoothBzRule| -> f64 {
        let half_p = [0.5 * p[0], 0.5 * p[1], 0.5 * p[2]];
        integrate_full_bz(is_d3, a_val, 2.0, rule, |q| {
            let km = [q[0] - half_p[0], q[1] - half_p[1], q[2] - half_p[2]];
            let kp = [q[0] + half_p[0], q[1] + half_p[1], q[2] + half_p[2]];
            1.0 / ((eval_laplacian(st, km, a_val) + m_sq) * (eval_laplacian(st, kp, a_val) + m_sq))
        })
    };

    let a_d1 = a_0 * lam.powi(-1);
    let aniso_d1_ref = (eval_bz_bubble(true, Stencil::D3_18, a_d1, p_100, &bz_rule_ref)
        - eval_bz_bubble(true, Stencil::D3_18, a_d1, p_111, &bz_rule_ref))
    .abs();
    let aniso_d2_ref = (eval_bz_bubble(true, Stencil::D3_18, a_chk, p_100, &bz_rule_ref)
        - eval_bz_bubble(true, Stencil::D3_18, a_chk, p_111, &bz_rule_ref))
    .abs();

    let mut full_bz_rows = Vec::new();
    let max_bz_d = if smoke { 2usize } else { 5usize };
    for depth in 0..=max_bz_d {
        let a_d = a_0 * lam.powi(-(depth as i32));
        let tad_z3 = integrate_full_bz(false, a_d, 2.0, &bz_rule, |k| {
            let l = eval_laplacian(Stencil::Z3, k, a_d);
            1.0 / (l + m_sq) - 1.0 / (l + big_m_sq)
        });
        let tad_18 = integrate_full_bz(true, a_d, 2.0, &bz_rule, |k| {
            let l = eval_laplacian(Stencil::D3_18, k, a_d);
            1.0 / (l + m_sq) - 1.0 / (l + big_m_sq)
        });

        let tad2_z3 = integrate_full_bz(false, a_d, 2.0, &bz_rule, |k| {
            let l = eval_laplacian(Stencil::Z3, k, a_d);
            1.0 / (l + m_sq) - c1 / (l + big_m_sq) - c2 / (l + m2_sq)
        });
        let tad2_18 = integrate_full_bz(true, a_d, 2.0, &bz_rule, |k| {
            let l = eval_laplacian(Stencil::D3_18, k, a_d);
            1.0 / (l + m_sq) - c1 / (l + big_m_sq) - c2 / (l + m2_sq)
        });

        let b_z3_0 = eval_bz_bubble(false, Stencil::Z3, a_d, [0.0; 3], &bz_rule);
        let b_z3_100 = eval_bz_bubble(false, Stencil::Z3, a_d, p_100, &bz_rule);
        let b_z3_111 = eval_bz_bubble(false, Stencil::Z3, a_d, p_111, &bz_rule);

        let b_18_0 = eval_bz_bubble(true, Stencil::D3_18, a_d, [0.0; 3], &bz_rule);
        let b_18_100 = eval_bz_bubble(true, Stencil::D3_18, a_d, p_100, &bz_rule);
        let b_18_111 = eval_bz_bubble(true, Stencil::D3_18, a_d, p_111, &bz_rule);

        let aniso_z3 = (b_z3_100 - b_z3_111).abs();
        let aniso_18 = (b_18_100 - b_18_111).abs();
        let gain = if aniso_18 > 1e-15 {
            Some(aniso_z3 / aniso_18)
        } else {
            None
        };

        let one_loop_g_ren_d3_18 = g0 - 1.5 * g0 * g0 * b_18_100;

        full_bz_rows.push(FullBzDepthRow {
            depth_d: depth,
            spacing_a_d: a_d,
            tadpole_pv_z3: tad_z3,
            tadpole_pv_d3_18: tad_18,
            tadpole_pv_err_d3_18: (tad_18 - cont_tad_pv).abs(),
            tadpole_pv2_err_z3: (tad2_z3 - cont_tad_pv2).abs(),
            tadpole_pv2_err_d3_18: (tad2_18 - cont_tad_pv2).abs(),
            bubble_p100_d3_18: b_18_100,
            bubble_p111_d3_18: b_18_111,
            bubble_err_d3_18: (b_18_100 - cont_bub).abs(),
            bubble_sub_err_z3: ((b_z3_100 - b_z3_0) - cont_bub_sub).abs(),
            bubble_sub_err_d3_18: ((b_18_100 - b_18_0) - cont_bub_sub).abs(),
            bubble_full_bz_aniso_z3: aniso_z3,
            bubble_full_bz_aniso_d3_18: aniso_18,
            full_bz_isotropy_gain_d3_18_over_z3: gain,
            one_loop_g_ren_d3_18,
        });
    }

    let full_bz_aniso_d1_refinement_rel_err =
        (full_bz_rows[1].bubble_full_bz_aniso_d3_18 - aniso_d1_ref).abs() / aniso_d1_ref.max(1e-30);
    let full_bz_aniso_d2_refinement_rel_err =
        (full_bz_rows[2].bubble_full_bz_aniso_d3_18 - aniso_d2_ref).abs() / aniso_d2_ref.max(1e-30);

    let passed = ball_quadrature_check_err < 1e-11
        && full_bz_volume_check_err < 1e-13
        && full_bz_quadrature_check_err < 1e-11
        && full_bz_aniso_d1_refinement_rel_err < 0.01
        && full_bz_aniso_d2_refinement_rel_err < 0.01
        && all_res_18_ok
        && all_res_imp_ok
        && all_d3_18_ok
        && all_d3_18_imp_ok
        && full_bz_rows[0]
            .full_bz_isotropy_gain_d3_18_over_z3
            .is_some_and(|g| g > 25.0)
        && full_bz_rows[1]
            .full_bz_isotropy_gain_d3_18_over_z3
            .is_some_and(|g| g > 900.0)
        && full_bz_rows[2]
            .full_bz_isotropy_gain_d3_18_over_z3
            .is_some_and(|g| g > 30_000.0);

    InteractingHorosphereAudit {
        lambda_3434: lam,
        a_0,
        mass_m: m,
        pv_mass_m1: big_m,
        pv_mass_m2: m2,
        external_p_mag: p_mag,
        ball_cutoff_lambda: lambda_cut,
        bare_coupling_g0: g0,
        tad_fac_exact: tad_fac,
        continuum_tadpole_pv_exact: cont_tad_pv,
        continuum_tadpole_pv2_exact: cont_tad_pv2,
        continuum_tadpole_ball_exact: cont_tad_ball,
        continuum_bubble_exact: cont_bub,
        continuum_bubble_sub_exact: cont_bub_sub,
        continuum_bubble_ball_ref: cont_bub_ball_100,
        ball_quadrature_check_err,
        full_bz_volume_check_err,
        full_bz_quadrature_check_err,
        full_bz_aniso_d1_refinement_rel_err,
        full_bz_aniso_d2_refinement_rel_err,
        all_resolvent_d3_18_within_lean_bound: all_res_18_ok,
        all_resolvent_d3_18_imp_within_lean_bound: all_res_imp_ok,
        all_ball_d3_18_within_lean_bound: all_d3_18_ok,
        all_ball_d3_18_imp_within_lean_bound: all_d3_18_imp_ok,
        resolvent_rows,
        ball_rows,
        full_bz_rows,
        passed,
    }
}
