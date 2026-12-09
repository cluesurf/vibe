#![forbid(unsafe_code)]

use std::collections::HashMap;
use std::env;
use std::f64::consts::{FRAC_1_SQRT_2, FRAC_PI_2, FRAC_PI_4, PI, SQRT_2};
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. EXACT Z[zeta_9][1/6] CYCLOTOMIC ARITHMETIC (ZERO FLOATS, i128)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Cyc9 {
    c: [i128; 6],
    d: i128,
}

fn gcd_i128(mut a: i128, mut b: i128) -> i128 {
    if a < 0 {
        a = -a;
    }
    if b < 0 {
        b = -b;
    }
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn make_cyc9(raw: &[i128], denom: i128) -> Cyc9 {
    assert!(denom != 0, "Cyc9 zero denominator");
    let mut a = raw.to_vec();
    if a.len() < 6 {
        a.resize(6, 0);
    }
    let mut k = a.len();
    while k > 6 {
        k -= 1;
        let x = a[k];
        if x != 0 {
            a[k] = 0;
            a[k - 3] -= x;
            a[k - 6] -= x;
        }
    }
    let mut g = denom.abs();
    for v in &a[..6] {
        g = gcd_i128(g, *v);
    }
    let sign = if denom < 0 { -1 } else { 1 };
    Cyc9 {
        c: [
            (sign * a[0]) / g,
            (sign * a[1]) / g,
            (sign * a[2]) / g,
            (sign * a[3]) / g,
            (sign * a[4]) / g,
            (sign * a[5]) / g,
        ],
        d: (sign * denom) / g,
    }
}

const CYC9_ZERO: Cyc9 = Cyc9 { c: [0; 6], d: 1 };
const CYC9_ONE: Cyc9 = Cyc9 { c: [1, 0, 0, 0, 0, 0], d: 1 };
const CYC9_INV3: Cyc9 = Cyc9 { c: [1, 0, 0, 0, 0, 0], d: 3 };
const CYC9_INV9: Cyc9 = Cyc9 { c: [1, 0, 0, 0, 0, 0], d: 9 };
// alpha = +i / sqrt(3) = (1 + 2 omega) / 3 in Z[zeta_9][1/6]
const CYC9_ALPHA: Cyc9 = Cyc9 { c: [1, 0, 0, 2, 0, 0], d: 3 };
const CYC9_MINUS_ALPHA: Cyc9 = Cyc9 { c: [-1, 0, 0, -2, 0, 0], d: 3 };

fn cyc9_zeta_pow(k: i32) -> Cyc9 {
    let e = k.rem_euclid(9) as usize;
    let mut a = [0i128; 9];
    a[e] = 1;
    make_cyc9(&a, 1)
}

fn cyc9_omega_pow(k: i32) -> Cyc9 {
    cyc9_zeta_pow(3 * k.rem_euclid(3))
}

fn cyc9_add(a: Cyc9, b: Cyc9) -> Cyc9 {
    let raw = [
        a.c[0] * b.d + b.c[0] * a.d,
        a.c[1] * b.d + b.c[1] * a.d,
        a.c[2] * b.d + b.c[2] * a.d,
        a.c[3] * b.d + b.c[3] * a.d,
        a.c[4] * b.d + b.c[4] * a.d,
        a.c[5] * b.d + b.c[5] * a.d,
    ];
    make_cyc9(&raw, a.d * b.d)
}

fn cyc9_scale_int(k: i128, a: Cyc9) -> Cyc9 {
    let raw = [
        k * a.c[0],
        k * a.c[1],
        k * a.c[2],
        k * a.c[3],
        k * a.c[4],
        k * a.c[5],
    ];
    make_cyc9(&raw, a.d)
}

fn cyc9_mul(a: Cyc9, b: Cyc9) -> Cyc9 {
    let mut prod = [0i128; 11];
    for i in 0..6 {
        let ai = a.c[i];
        if ai == 0 {
            continue;
        }
        for j in 0..6 {
            prod[i + j] += ai * b.c[j];
        }
    }
    make_cyc9(&prod, a.d * b.d)
}

fn cyc9_conj(a: Cyc9) -> Cyc9 {
    let mut out = [0i128; 9];
    for k in 0..6 {
        let idx = (9 - k) % 9;
        out[idx] += a.c[k];
    }
    make_cyc9(&out, a.d)
}

fn is_in_zeta9_sixth_ring(a: Cyc9) -> bool {
    let mut d = a.d;
    while d % 2 == 0 {
        d /= 2;
    }
    while d % 3 == 0 {
        d /= 3;
    }
    d == 1
}

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }
    fn abs_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    fn exp_i(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }
}

fn cyc9_to_c64(a: Cyc9) -> C64 {
    let mut re = 0.0;
    let mut im = 0.0;
    let inv_d = 1.0 / (a.d as f64);
    for k in 0..6 {
        let ck = a.c[k] as f64;
        if ck == 0.0 {
            continue;
        }
        let ang = (2.0 * PI * (k as f64)) / 9.0;
        re += ck * ang.cos();
        im += ck * ang.sin();
    }
    C64::new(re * inv_d, im * inv_d)
}

// =================================================================================================
// 1. BELL / EBERHARD / CGLMP_3 FUNCTIONALS AND EXHAUSTIVE LHV CEILINGS
// =================================================================================================

fn cglmp3_optimal_tilt_gamma() -> f64 {
    (11.0_f64.sqrt() - 3.0_f64.sqrt()) * 0.5
}

fn cglmp3_quantum_max() -> f64 {
    1.0 + (11.0_f64 / 3.0_f64).sqrt()
}

fn chsh_with_loss(eta: f64, visibility: f64) -> f64 {
    2.0 * SQRT_2 * visibility * eta * eta + 2.0 * (1.0 - eta) * (1.0 - eta)
}

fn eberhard_j_analytic(eta: f64, visibility: f64, tilt_r: f64) -> f64 {
    let r2 = tilt_r * tilt_r;
    let r4 = r2 * r2;
    let u = 1.0 - tilt_r + r2;
    let pre = (r2 * eta) / ((1.0 + r2) * u * u);
    let deph_term = (2.0 * eta * (1.0 - visibility) * (1.0 + r4)) / ((1.0 + tilt_r) * (1.0 + tilt_r));
    pre * (eta * (3.0 - 4.0 * tilt_r + 3.0 * r2) - 2.0 * u - deph_term)
}

fn audit_lhv_ceilings() -> (usize, i32, usize, i32) {
    let mut chsh_max = i32::MIN;
    let mut chsh_cnt = 0;
    for a0 in [-1i32, 1i32] {
        for a1 in [-1i32, 1i32] {
            for b0 in [-1i32, 1i32] {
                for b1 in [-1i32, 1i32] {
                    let v = (a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1).abs();
                    if v > chsh_max {
                        chsh_max = v;
                    }
                    chsh_cnt += 1;
                }
            }
        }
    }
    let mut cglmp_max = i32::MIN;
    let mut cglmp_cnt = 0;
    for a1 in 0..3 {
        for a2 in 0..3 {
            for b1 in 0..3 {
                for b2 in 0..3 {
                    let xs = [
                        (a1 - b1 + 3) % 3,
                        (b1 - a2 + 3) % 3,
                        (a2 - b2 + 1 + 3) % 3,
                        (b2 - a1 + 3) % 3,
                    ];
                    let mut score = 0;
                    for x in xs {
                        if x == 0 {
                            score += 1;
                        } else if x == 1 {
                            score -= 1;
                        }
                    }
                    if score > cglmp_max {
                        cglmp_max = score;
                    }
                    cglmp_cnt += 1;
                }
            }
        }
    }
    (chsh_cnt, chsh_max, cglmp_cnt, cglmp_max)
}

fn qubit_gate_y(theta: f64) -> [[C64; 2]; 2] {
    let c = (theta * 0.5).cos();
    let s = (theta * 0.5).sin();
    [
        [C64::new(c, 0.0), C64::new(-s, 0.0)],
        [C64::new(s, 0.0), C64::new(c, 0.0)],
    ]
}

fn qubit_gate_xy(phi: f64) -> [[C64; 2]; 2] {
    let e = C64::exp_i(-phi);
    [
        [C64::new(FRAC_1_SQRT_2, 0.0), C64::new(FRAC_1_SQRT_2 * e.re, FRAC_1_SQRT_2 * e.im)],
        [C64::new(FRAC_1_SQRT_2, 0.0), C64::new(-FRAC_1_SQRT_2 * e.re, -FRAC_1_SQRT_2 * e.im)],
    ]
}

fn qutrit_cglmp_gate(offset: f64, sign: f64) -> [[C64; 3]; 3] {
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let mut out = [[C64::ZERO; 3]; 3];
    for k in 0..3 {
        for j in 0..3 {
            let ph = -((2.0 * PI) / 3.0) * (j as f64) * (sign * (k as f64) + offset);
            let e = C64::exp_i(ph);
            out[k][j] = C64::new(e.re * inv_s3, e.im * inv_s3);
        }
    }
    out
}

fn mat_unit_err_2(u: &[[C64; 2]; 2]) -> f64 {
    let mut err2 = 0.0;
    for i in 0..2 {
        for j in 0..2 {
            let mut sum = C64::ZERO;
            for k in 0..2 {
                sum = sum.add(u[k][i].conj().mul(u[k][j]));
            }
            let tgt = if i == j { 1.0 } else { 0.0 };
            err2 += (sum.re - tgt) * (sum.re - tgt) + sum.im * sum.im;
        }
    }
    err2.sqrt()
}

fn mat_unit_err_3(u: &[[C64; 3]; 3]) -> f64 {
    let mut err2 = 0.0;
    for i in 0..3 {
        for j in 0..3 {
            let mut sum = C64::ZERO;
            for k in 0..3 {
                sum = sum.add(u[k][i].conj().mul(u[k][j]));
            }
            let tgt = if i == j { 1.0 } else { 0.0 };
            err2 += (sum.re - tgt) * (sum.re - tgt) + sum.im * sum.im;
        }
    }
    err2.sqrt()
}

struct ExactJoint2 {
    rho_both: [[C64; 4]; 4],
    diag_only_a: [f64; 2],
    diag_only_b: [f64; 2],
    p_none: f64,
}

struct ExactJoint3 {
    rho_both: [[C64; 9]; 9],
    diag_only_a: [f64; 3],
    diag_only_b: [f64; 3],
    p_none: f64,
}

fn measure_qubit_joint(
    rho4: &[[C64; 4]; 4],
    eta_a: f64,
    eta_b: f64,
    ua: &[[C64; 2]; 2],
    ub: &[[C64; 2]; 2],
    exact_joint: Option<&ExactJoint2>,
) -> [f64; 4] {
    let rho_use = match exact_joint {
        Some(ej) => &ej.rho_both,
        None => rho4,
    };
    let mut p_mat = [0.0; 4];
    for a_out in 0..2 {
        for b_out in 0..2 {
            let mut prob = 0.0;
            for i in 0..4 {
                let bra = ua[a_out][i >> 1].mul(ub[b_out][i & 1]);
                for j in 0..4 {
                    let ket = ua[a_out][j >> 1].mul(ub[b_out][j & 1]).conj();
                    prob += bra.mul(rho_use[i][j].mul(ket)).re;
                }
            }
            p_mat[a_out * 2 + b_out] = prob;
        }
    }
    if let Some(ej) = exact_joint {
        let mut poa = [0.0; 2];
        let mut pob = [0.0; 2];
        for out in 0..2 {
            for s in 0..2 {
                poa[out] += ua[out][s].abs_sq() * ej.diag_only_a[s];
                pob[out] += ub[out][s].abs_sq() * ej.diag_only_b[s];
            }
        }
        return [
            p_mat[0] + poa[0] + pob[0] + ej.p_none,
            p_mat[1] + pob[1],
            p_mat[2] + poa[1],
            p_mat[3],
        ];
    }
    let pa0 = p_mat[0] + p_mat[1];
    let pa1 = p_mat[2] + p_mat[3];
    let pb0 = p_mat[0] + p_mat[2];
    let pb1 = p_mat[1] + p_mat[3];
    let pb = eta_a * eta_b;
    let poa = eta_a * (1.0 - eta_b);
    let pob = (1.0 - eta_a) * eta_b;
    let pn = (1.0 - eta_a) * (1.0 - eta_b);
    [
        pb * p_mat[0] + poa * pa0 + pob * pb0 + pn,
        pb * p_mat[1] + pob * pb1,
        pb * p_mat[2] + poa * pa1,
        pb * p_mat[3],
    ]
}

fn eval_chsh(
    rho4: &[[C64; 4]; 4],
    eta_a: f64,
    eta_b: f64,
    xy_plane: bool,
    exact_joint: Option<&ExactJoint2>,
) -> (f64, f64) {
    let (a0, a1, b0, b1) = if xy_plane {
        (
            qubit_gate_xy(0.0),
            qubit_gate_xy(FRAC_PI_2),
            qubit_gate_xy(-FRAC_PI_4),
            qubit_gate_xy(FRAC_PI_4),
        )
    } else {
        (
            qubit_gate_y(0.0),
            qubit_gate_y(FRAC_PI_2),
            qubit_gate_y(FRAC_PI_4),
            qubit_gate_y(-FRAC_PI_4),
        )
    };
    let u_err = mat_unit_err_2(&a0)
        .max(mat_unit_err_2(&a1))
        .max(mat_unit_err_2(&b0))
        .max(mat_unit_err_2(&b1));
    let corr = |p: [f64; 4]| p[0] - p[1] - p[2] + p[3];
    let s = corr(measure_qubit_joint(rho4, eta_a, eta_b, &a0, &b0, exact_joint))
        + corr(measure_qubit_joint(rho4, eta_a, eta_b, &a0, &b1, exact_joint))
        + corr(measure_qubit_joint(rho4, eta_a, eta_b, &a1, &b0, exact_joint))
        - corr(measure_qubit_joint(rho4, eta_a, eta_b, &a1, &b1, exact_joint));
    (s, u_err)
}

fn eval_eberhard(
    rho4: &[[C64; 4]; 4],
    eta_a: f64,
    eta_b: f64,
    tilt_r: f64,
    exact_joint: Option<&ExactJoint2>,
) -> f64 {
    let t2 = tilt_r.sqrt().atan();
    let t1 = -(tilt_r.powf(1.5)).atan();
    let gate_a = |t: f64| -> [[C64; 2]; 2] {
        [
            [C64::new(t.sin(), 0.0), C64::new(t.cos(), 0.0)],
            [C64::new(t.cos(), 0.0), C64::new(-t.sin(), 0.0)],
        ]
    };
    let gate_b = |t: f64| -> [[C64; 2]; 2] {
        [
            [C64::new(t.sin(), 0.0), C64::new(-t.cos(), 0.0)],
            [C64::new(t.cos(), 0.0), C64::new(t.sin(), 0.0)],
        ]
    };
    let rho_use = match exact_joint {
        Some(ej) => &ej.rho_both,
        None => rho4,
    };
    let eval_pair = |ua: &[[C64; 2]; 2], ub: &[[C64; 2]; 2]| -> (f64, f64, f64, f64, f64) {
        let mut pc = [0.0; 4];
        for ao in 0..2 {
            for bo in 0..2 {
                let mut prob = 0.0;
                for i in 0..4 {
                    let bra = ua[ao][i >> 1].mul(ub[bo][i & 1]);
                    for j in 0..4 {
                        let ket = ua[ao][j >> 1].mul(ub[bo][j & 1]).conj();
                        prob += bra.mul(rho_use[i][j].mul(ket)).re;
                    }
                }
                pc[ao * 2 + bo] = prob;
            }
        }
        if let Some(ej) = exact_joint {
            let mut p0u = 0.0;
            let mut pu0 = 0.0;
            for s in 0..2 {
                p0u += ua[0][s].abs_sq() * ej.diag_only_a[s];
                pu0 += ub[0][s].abs_sq() * ej.diag_only_b[s];
            }
            return (pc[0], pc[1], pc[2], p0u, pu0);
        }
        let pa0 = pc[0] + pc[1];
        let pb0 = pc[0] + pc[2];
        (
            eta_a * eta_b * pc[0],
            eta_a * eta_b * pc[1],
            eta_a * eta_b * pc[2],
            eta_a * (1.0 - eta_b) * pa0,
            (1.0 - eta_a) * eta_b * pb0,
        )
    };
    let a1 = gate_a(t1);
    let a2 = gate_a(t2);
    let b1 = gate_b(t1);
    let b2 = gate_b(t2);
    let m11 = eval_pair(&a1, &b1);
    let m12 = eval_pair(&a1, &b2);
    let m21 = eval_pair(&a2, &b1);
    let m22 = eval_pair(&a2, &b2);
    m11.0 - m12.1 - m21.2 - m22.0 - m12.3 - m21.4
}

fn eval_cglmp3(
    rho9: &[[C64; 9]; 9],
    eta_a: f64,
    eta_b: f64,
    exact_joint: Option<&ExactJoint3>,
) -> (f64, f64) {
    let ua1 = qutrit_cglmp_gate(0.0, 1.0);
    let ua2 = qutrit_cglmp_gate(0.5, 1.0);
    let ub1 = qutrit_cglmp_gate(-0.25, -1.0);
    let ub2 = qutrit_cglmp_gate(0.25, -1.0);
    let u_err = mat_unit_err_3(&ua1)
        .max(mat_unit_err_3(&ua2))
        .max(mat_unit_err_3(&ub1))
        .max(mat_unit_err_3(&ub2));

    let rho_use = match exact_joint {
        Some(ej) => &ej.rho_both,
        None => rho9,
    };
    let joint = |ua: &[[C64; 3]; 3], ub: &[[C64; 3]; 3]| -> [[f64; 3]; 3] {
        let mut pc = [[0.0; 3]; 3];
        for ao in 0..3 {
            for bo in 0..3 {
                let mut prob = 0.0;
                for i in 0..9 {
                    let bra = ua[ao][i / 3].mul(ub[bo][i % 3]);
                    for j in 0..9 {
                        let ket = ua[ao][j / 3].mul(ub[bo][j % 3]).conj();
                        prob += bra.mul(rho_use[i][j].mul(ket)).re;
                    }
                }
                pc[ao][bo] = prob;
            }
        }
        let mut pt = [[0.0; 3]; 3];
        if let Some(ej) = exact_joint {
            let mut poa = [0.0; 3];
            let mut pob = [0.0; 3];
            for out in 0..3 {
                for s in 0..3 {
                    poa[out] += ua[out][s].abs_sq() * ej.diag_only_a[s];
                    pob[out] += ub[out][s].abs_sq() * ej.diag_only_b[s];
                }
            }
            for k in 0..3 {
                for l in 0..3 {
                    let mut v = pc[k][l];
                    if l == 0 {
                        v += poa[k];
                    }
                    if k == 0 {
                        v += pob[l];
                    }
                    if k == 0 && l == 0 {
                        v += ej.p_none;
                    }
                    pt[k][l] = v;
                }
            }
            return pt;
        }
        let mut pa = [0.0; 3];
        let mut pb = [0.0; 3];
        for k in 0..3 {
            for l in 0..3 {
                pa[k] += pc[k][l];
                pb[l] += pc[k][l];
            }
        }
        for k in 0..3 {
            for l in 0..3 {
                let mut v = eta_a * eta_b * pc[k][l];
                if l == 0 {
                    v += eta_a * (1.0 - eta_b) * pa[k];
                }
                if k == 0 {
                    v += (1.0 - eta_a) * eta_b * pb[l];
                }
                if k == 0 && l == 0 {
                    v += (1.0 - eta_a) * (1.0 - eta_b);
                }
                pt[k][l] = v;
            }
        }
        pt
    };
    let pdiff = |g: &[[f64; 3]; 3], b_minus_a: bool, tgt: usize| -> f64 {
        let mut s = 0.0;
        for a in 0..3 {
            for b in 0..3 {
                let d = if b_minus_a {
                    (b + 3 - a) % 3
                } else {
                    (a + 3 - b) % 3
                };
                if d == tgt {
                    s += g[a][b];
                }
            }
        }
        s
    };
    let g11 = joint(&ua1, &ub1);
    let g21 = joint(&ua2, &ub1);
    let g22 = joint(&ua2, &ub2);
    let g12 = joint(&ua1, &ub2);
    let pos = pdiff(&g11, false, 0)
        + pdiff(&g21, true, 0)
        + pdiff(&g22, false, 2)
        + pdiff(&g12, true, 0);
    let neg = pdiff(&g11, false, 1)
        + pdiff(&g21, true, 1)
        + pdiff(&g22, false, 0)
        + pdiff(&g12, true, 1);
    (pos - neg, u_err)
}

// =================================================================================================
// 2. 3D {4,3,4} AND 4D D_4 DYNAMICAL UNITARY BELL TRANSPORT
// =================================================================================================

struct ArmWave {
    re: Vec<f64>,
    im: Vec<f64>,
    max_norm_drift: f64,
    light_cone_violation: f64,
}

#[derive(Clone, Debug)]
struct TransportReport {
    lattice: &'static str,
    regime: &'static str,
    sites: usize,
    ports_per_site: usize,
    steps_per_arm: usize,
    total_hop_separation: usize,
    max_norm_drift: f64,
    light_cone_violation: f64,
    arrival_eta_a: f64,
    arrival_eta_b: f64,
    dynamic_visibility: f64,
    chsh_zx: f64,
    chsh_xy: f64,
    eberhard_j: f64,
    cglmp3_max_entangled: f64,
    cglmp3_tilted: f64,
    max_analyzer_unit_err: f64,
    clears_bell: bool,
}

const DIRS_3D: [(i32, i32, i32); 6] = [
    (1, 0, 0),
    (-1, 0, 0),
    (0, 1, 0),
    (0, -1, 0),
    (0, 0, 1),
    (0, 0, -1),
];

fn evolve_3d_arm(
    lx: usize,
    ly: usize,
    lz: usize,
    steps: usize,
    fwd: usize,
    guided: bool,
    theta_leak: f64,
    spin_phase: f64,
) -> ArmWave {
    let cx = lx / 2;
    let cy = ly / 2;
    let cz = lz / 2;
    let total = lx * ly * lz * 6;
    let idx_of = |x: usize, y: usize, z: usize, p: usize| -> usize {
        (((x * ly + y) * lz + z) * 6) + p
    };
    let mut cur_r = vec![0.0; total];
    let mut cur_i = vec![0.0; total];
    let mut nxt_r = vec![0.0; total];
    let mut nxt_i = vec![0.0; total];

    if guided {
        cur_r[idx_of(cx, cy, cz, fwd)] = 1.0;
    } else {
        let amp = 1.0 / 6.0_f64.sqrt();
        for p in 0..6 {
            cur_r[idx_of(cx, cy, cz, p)] = amp;
        }
    }
    let bwd = if fwd == 0 { 1 } else { 0 };
    let cos_t = theta_leak.cos();
    let sin_t = theta_leak.sin();
    let cos_p = spin_phase.cos();
    let sin_p = spin_phase.sin();

    let mut max_norm_drift = 0.0_f64;
    let mut light_cone_violation = 0.0_f64;

    for step in 1..=steps {
        nxt_r.fill(0.0);
        nxt_i.fill(0.0);
        for x in 0..lx {
            for y in 0..ly {
                for z in 0..lz {
                    let base = ((x * ly + y) * lz + z) * 6;
                    let mut active = false;
                    for p in 0..6 {
                        if cur_r[base + p] != 0.0 || cur_i[base + p] != 0.0 {
                            active = true;
                            break;
                        }
                    }
                    if !active {
                        continue;
                    }
                    let mut out_r = [0.0; 6];
                    let mut out_i = [0.0; 6];
                    if guided && y == cy && z == cz {
                        let ar = cur_r[base + fwd];
                        let ai = cur_i[base + fwd];
                        let mut sr = 0.0;
                        let mut si = 0.0;
                        for p in 2..6 {
                            sr += cur_r[base + p];
                            si += cur_i[base + p];
                        }
                        let br = 0.5 * sr;
                        let bi = 0.5 * si;
                        let rar = cos_t * ar - sin_t * br;
                        let rai = cos_t * ai - sin_t * bi;
                        let rbr = sin_t * ar + cos_t * br;
                        let rbi = sin_t * ai + cos_t * bi;
                        let par = cos_p * rar - sin_p * rai;
                        let pai = cos_p * rai + sin_p * rar;
                        let pbr = cos_p * rbr - sin_p * rbi;
                        let pbi = cos_p * rbi + sin_p * rbr;
                        out_r[fwd] = par;
                        out_i[fwd] = pai;
                        out_r[bwd] = cur_r[base + bwd];
                        out_i[bwd] = cur_i[base + bwd];
                        let dr = 0.5 * (pbr - br);
                        let di = 0.5 * (pbi - bi);
                        for p in 2..6 {
                            out_r[p] = cur_r[base + p] + dr;
                            out_i[p] = cur_i[base + p] + di;
                        }
                    } else {
                        let mut sr = 0.0;
                        let mut si = 0.0;
                        for p in 0..6 {
                            sr += cur_r[base + p];
                            si += cur_i[base + p];
                        }
                        let mr = sr / 3.0;
                        let mi = si / 3.0;
                        for p in 0..6 {
                            out_r[p] = mr - cur_r[base + p];
                            out_i[p] = mi - cur_i[base + p];
                        }
                    }
                    for (p, &(dx, dy, dz)) in DIRS_3D.iter().enumerate() {
                        let nx = ((x as i32 + dx).rem_euclid(lx as i32)) as usize;
                        let ny = ((y as i32 + dy).rem_euclid(ly as i32)) as usize;
                        let nz = ((z as i32 + dz).rem_euclid(lz as i32)) as usize;
                        let dst = idx_of(nx, ny, nz, p);
                        nxt_r[dst] += out_r[p];
                        nxt_i[dst] += out_i[p];
                    }
                }
            }
        }
        std::mem::swap(&mut cur_r, &mut nxt_r);
        std::mem::swap(&mut cur_i, &mut nxt_i);

        let mut norm_sq = 0.0;
        for x in 0..lx {
            for y in 0..ly {
                for z in 0..lz {
                    let dist = x.abs_diff(cx) + y.abs_diff(cy) + z.abs_diff(cz);
                    let base = ((x * ly + y) * lz + z) * 6;
                    let mut sp = 0.0;
                    for p in 0..6 {
                        sp += cur_r[base + p] * cur_r[base + p] + cur_i[base + p] * cur_i[base + p];
                    }
                    norm_sq += sp;
                    if dist > step && sp > light_cone_violation {
                        light_cone_violation = sp;
                    }
                }
            }
        }
        max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());
    }
    ArmWave {
        re: cur_r,
        im: cur_i,
        max_norm_drift,
        light_cone_violation,
    }
}

fn d4_roots_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for si in [1, -1] {
                for sj in [1, -1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    out[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    out
}

fn d4_antipodes(roots: &[[i32; 4]; 24]) -> [usize; 24] {
    let mut opp = [0usize; 24];
    for p in 0..24 {
        for q in 0..24 {
            if roots[p][0] == -roots[q][0]
                && roots[p][1] == -roots[q][1]
                && roots[p][2] == -roots[q][2]
                && roots[p][3] == -roots[q][3]
            {
                opp[p] = q;
            }
        }
    }
    opp
}

struct D4Lattice {
    coords: Vec<[i32; 4]>,
    neighbors: Vec<i32>,
    on_tube: Vec<bool>,
    roots: [[i32; 4]; 24],
    opp: [usize; 24],
}

fn build_d4_lattice(radius: usize) -> D4Lattice {
    let roots = d4_roots_24();
    let opp = d4_antipodes(&roots);
    let mut coords = vec![[0, 0, 0, 0]];
    let mut dists = vec![0usize];
    let mut map: HashMap<[i32; 4], usize> = HashMap::new();
    map.insert([0, 0, 0, 0], 0);

    let mut head = 0;
    while head < coords.len() {
        let cur = coords[head];
        let d = dists[head];
        head += 1;
        if d >= radius {
            continue;
        }
        for r in &roots {
            let nxt = [cur[0] + r[0], cur[1] + r[1], cur[2] + r[2], cur[3] + r[3]];
            if !map.contains_key(&nxt) {
                let id = coords.len();
                map.insert(nxt, id);
                coords.push(nxt);
                dists.push(d + 1);
            }
        }
    }
    let n = coords.len();
    let mut neighbors = vec![-1i32; n * 24];
    let mut on_tube = vec![false; n];
    for (s, c) in coords.iter().enumerate() {
        if c[0] == c[1] && c[2] == 0 && c[3] == 0 {
            on_tube[s] = true;
        }
        for (p, r) in roots.iter().enumerate() {
            let nxt = [c[0] + r[0], c[1] + r[1], c[2] + r[2], c[3] + r[3]];
            if let Some(&id) = map.get(&nxt) {
                neighbors[s * 24 + p] = id as i32;
            }
        }
    }
    D4Lattice {
        coords,
        neighbors,
        on_tube,
        roots,
        opp,
    }
}

fn evolve_4d_arm(
    lat: &D4Lattice,
    steps: usize,
    fwd: usize,
    guided: bool,
    theta_leak: f64,
    spin_phase: f64,
) -> ArmWave {
    let n = lat.coords.len();
    let total = n * 24;
    let mut cur_r = vec![0.0; total];
    let mut cur_i = vec![0.0; total];
    let mut nxt_r = vec![0.0; total];
    let mut nxt_i = vec![0.0; total];

    if guided {
        cur_r[fwd] = 1.0;
    } else {
        let amp = 1.0 / 24.0_f64.sqrt();
        for p in 0..24 {
            cur_r[p] = amp;
        }
    }
    let bwd = lat.opp[fwd];
    let cos_t = theta_leak.cos();
    let sin_t = theta_leak.sin();
    let cos_p = spin_phase.cos();
    let sin_p = spin_phase.sin();
    let inv_s22 = 1.0 / 22.0_f64.sqrt();

    let mut max_norm_drift = 0.0_f64;
    let mut light_cone_violation = 0.0_f64;
    let mut out_r = [0.0; 24];
    let mut out_i = [0.0; 24];

    for step in 1..=steps {
        nxt_r.fill(0.0);
        nxt_i.fill(0.0);
        for s in 0..n {
            let base = s * 24;
            let mut active = false;
            for p in 0..24 {
                if cur_r[base + p] != 0.0 || cur_i[base + p] != 0.0 {
                    active = true;
                    break;
                }
            }
            if !active {
                continue;
            }
            if guided && lat.on_tube[s] {
                let ar = cur_r[base + fwd];
                let ai = cur_i[base + fwd];
                let mut sr = 0.0;
                let mut si = 0.0;
                for p in 0..24 {
                    if p == fwd || p == bwd {
                        continue;
                    }
                    sr += cur_r[base + p];
                    si += cur_i[base + p];
                }
                let br = sr * inv_s22;
                let bi = si * inv_s22;
                let rar = cos_t * ar - sin_t * br;
                let rai = cos_t * ai - sin_t * bi;
                let rbr = sin_t * ar + cos_t * br;
                let rbi = sin_t * ai + cos_t * bi;
                let par = cos_p * rar - sin_p * rai;
                let pai = cos_p * rai + sin_p * rar;
                let pbr = cos_p * rbr - sin_p * rbi;
                let pbi = cos_p * rbi + sin_p * rbr;
                out_r[fwd] = par;
                out_i[fwd] = pai;
                out_r[bwd] = cur_r[base + bwd];
                out_i[bwd] = cur_i[base + bwd];
                let dr = (pbr - br) * inv_s22;
                let di = (pbi - bi) * inv_s22;
                for p in 0..24 {
                    if p == fwd || p == bwd {
                        continue;
                    }
                    out_r[p] = cur_r[base + p] + dr;
                    out_i[p] = cur_i[base + p] + di;
                }
            } else {
                let mut sr = 0.0;
                let mut si = 0.0;
                for p in 0..24 {
                    sr += cur_r[base + p];
                    si += cur_i[base + p];
                }
                let mr = sr / 12.0;
                let mi = si / 12.0;
                for p in 0..24 {
                    out_r[p] = mr - cur_r[base + p];
                    out_i[p] = mi - cur_i[base + p];
                }
            }
            for p in 0..24 {
                let dst_s = lat.neighbors[base + p];
                let dst = if dst_s >= 0 {
                    (dst_s as usize) * 24 + p
                } else {
                    base + lat.opp[p]
                };
                nxt_r[dst] += out_r[p];
                nxt_i[dst] += out_i[p];
            }
        }
        std::mem::swap(&mut cur_r, &mut nxt_r);
        std::mem::swap(&mut cur_i, &mut nxt_i);

        let mut norm_sq = 0.0;
        for (s, c) in lat.coords.iter().enumerate() {
            let l1_half = (c[0].abs() + c[1].abs() + c[2].abs() + c[3].abs()) as usize / 2;
            let l_inf = c[0].abs().max(c[1].abs()).max(c[2].abs()).max(c[3].abs()) as usize;
            let min_hops = l1_half.max(l_inf);
            let base = s * 24;
            let mut sp = 0.0;
            for p in 0..24 {
                sp += cur_r[base + p] * cur_r[base + p] + cur_i[base + p] * cur_i[base + p];
            }
            norm_sq += sp;
            if min_hops > step && sp > light_cone_violation {
                light_cone_violation = sp;
            }
        }
        max_norm_drift = max_norm_drift.max((norm_sq - 1.0).abs());
    }
    let _ = lat.roots[0];
    ArmWave {
        re: cur_r,
        im: cur_i,
        max_norm_drift,
        light_cone_violation,
    }
}

fn win_inner(a: &ArmWave, b: &ArmWave, win: &[usize]) -> C64 {
    let mut re = 0.0;
    let mut im = 0.0;
    for &idx in win {
        let ar = a.re[idx];
        let ai = a.im[idx];
        let br = b.re[idx];
        let bi = b.im[idx];
        re += ar * br + ai * bi;
        im += ar * bi - ai * br;
    }
    C64::new(re, im)
}

fn build_pair_density_2(
    coeffs: [f64; 2],
    arms_a: &[ArmWave],
    arms_b: &[ArmWave],
    win_a: &[usize],
    win_b: &[usize],
    dephase_v: f64,
) -> ([[C64; 4]; 4], ExactJoint2, f64, f64, f64) {
    let mut ga = [[C64::ZERO; 2]; 2];
    let mut gb = [[C64::ZERO; 2]; 2];
    for s in 0..2 {
        for t in 0..2 {
            ga[s][t] = win_inner(&arms_a[t], &arms_a[s], win_a);
            gb[s][t] = win_inner(&arms_b[t], &arms_b[s], win_b);
        }
    }
    let mut eta_a = 0.0;
    let mut eta_b = 0.0;
    let mut p_both = 0.0;
    let mut p_none = 0.0;
    let mut diag_only_a = [0.0; 2];
    let mut diag_only_b = [0.0; 2];
    for s in 0..2 {
        let w = coeffs[s] * coeffs[s];
        let pas = ga[s][s].re;
        let pbs = gb[s][s].re;
        let qas = (1.0 - pas).max(0.0);
        let qbs = (1.0 - pbs).max(0.0);
        eta_a += w * pas;
        eta_b += w * pbs;
        p_both += w * pas * pbs;
        diag_only_a[s] = w * pas * qbs;
        diag_only_b[s] = w * qas * pbs;
        p_none += w * qas * qbs;
    }
    let mut rho = [[C64::ZERO; 4]; 4];
    let mut rho_both = [[C64::ZERO; 4]; 4];
    for s in 0..2 {
        for t in 0..2 {
            let ov = ga[s][t].mul(gb[s][t]);
            let fac = if s == t { 1.0 } else { dephase_v };
            let raw_re = coeffs[s] * coeffs[t] * ov.re * fac;
            let raw_im = coeffs[s] * coeffs[t] * ov.im * fac;
            rho_both[s * 2 + s][t * 2 + t] = C64::new(raw_re, raw_im);
            if p_both > 0.0 {
                rho[s * 2 + s][t * 2 + t] = C64::new(raw_re / p_both, raw_im / p_both);
            }
        }
    }
    let d00 = rho[0][0].re;
    let d11 = rho[3][3].re;
    let vis = if d00 > 0.0 && d11 > 0.0 {
        rho[0][3].re.max(0.0) / (d00 * d11).sqrt()
    } else {
        0.0
    };
    (
        rho,
        ExactJoint2 {
            rho_both,
            diag_only_a,
            diag_only_b,
            p_none,
        },
        eta_a,
        eta_b,
        vis,
    )
}

fn build_pair_density_3(
    coeffs: [f64; 3],
    arms_a: &[ArmWave],
    arms_b: &[ArmWave],
    win_a: &[usize],
    win_b: &[usize],
    dephase_v: f64,
) -> ([[C64; 9]; 9], ExactJoint3, f64, f64) {
    let mut ga = [[C64::ZERO; 3]; 3];
    let mut gb = [[C64::ZERO; 3]; 3];
    for s in 0..3 {
        for t in 0..3 {
            ga[s][t] = win_inner(&arms_a[t], &arms_a[s], win_a);
            gb[s][t] = win_inner(&arms_b[t], &arms_b[s], win_b);
        }
    }
    let mut eta_a = 0.0;
    let mut eta_b = 0.0;
    let mut p_both = 0.0;
    let mut p_none = 0.0;
    let mut diag_only_a = [0.0; 3];
    let mut diag_only_b = [0.0; 3];
    for s in 0..3 {
        let w = coeffs[s] * coeffs[s];
        let pas = ga[s][s].re;
        let pbs = gb[s][s].re;
        let qas = (1.0 - pas).max(0.0);
        let qbs = (1.0 - pbs).max(0.0);
        eta_a += w * pas;
        eta_b += w * pbs;
        p_both += w * pas * pbs;
        diag_only_a[s] = w * pas * qbs;
        diag_only_b[s] = w * qas * pbs;
        p_none += w * qas * qbs;
    }
    let mut rho = [[C64::ZERO; 9]; 9];
    let mut rho_both = [[C64::ZERO; 9]; 9];
    for s in 0..3 {
        for t in 0..3 {
            let ov = ga[s][t].mul(gb[s][t]);
            let fac = if s == t { 1.0 } else { dephase_v };
            let raw_re = coeffs[s] * coeffs[t] * ov.re * fac;
            let raw_im = coeffs[s] * coeffs[t] * ov.im * fac;
            rho_both[s * 3 + s][t * 3 + t] = C64::new(raw_re, raw_im);
            if p_both > 0.0 {
                rho[s * 3 + s][t * 3 + t] = C64::new(raw_re / p_both, raw_im / p_both);
            }
        }
    }
    (
        rho,
        ExactJoint3 {
            rho_both,
            diag_only_a,
            diag_only_b,
            p_none,
        },
        eta_a,
        eta_b,
    )
}

fn run_transport_benchmark(
    is_4d: bool,
    regime: &'static str,
    d4_cache: &D4Lattice,
) -> TransportReport {
    let guided = regime != "unguided_isotropic";
    let dephase_v = if regime == "dephased_control" { 0.25 } else { 1.0 };
    let base_leak = 0.055;
    let detune = 0.018;
    let leaks = [base_leak, base_leak + detune, base_leak + 0.5 * detune];
    let phases = [0.0, 0.012, -0.012];

    let (sites, ports_per_site, steps, win_a, win_b, arms_a, arms_b) = if !is_4d {
        let (lx, ly, lz, steps) = (15usize, 5usize, 5usize, 5usize);
        let (cx, cy, cz) = (7, 2, 2);
        let idx_of = |x: usize, y: usize, z: usize, p: usize| (((x * ly + y) * lz + z) * 6) + p;
        let wa: Vec<usize> = (0..6).map(|p| idx_of(cx - steps, cy, cz, p)).collect();
        let wb: Vec<usize> = (0..6).map(|p| idx_of(cx + steps, cy, cz, p)).collect();
        let mut aa = Vec::new();
        let mut ab = Vec::new();
        for s in 0..3 {
            aa.push(evolve_3d_arm(lx, ly, lz, steps, 1, guided, leaks[s], phases[s]));
            ab.push(evolve_3d_arm(lx, ly, lz, steps, 0, guided, leaks[s], phases[s]));
        }
        (lx * ly * lz, 6usize, steps, wa, wb, aa, ab)
    } else {
        let steps = 4usize;
        let mut site_a = 0usize;
        let mut site_b = 0usize;
        for (s, c) in d4_cache.coords.iter().enumerate() {
            if c[0] == -(steps as i32) && c[1] == -(steps as i32) && c[2] == 0 && c[3] == 0 {
                site_a = s;
            }
            if c[0] == (steps as i32) && c[1] == (steps as i32) && c[2] == 0 && c[3] == 0 {
                site_b = s;
            }
        }
        let wa: Vec<usize> = (0..24).map(|p| site_a * 24 + p).collect();
        let wb: Vec<usize> = (0..24).map(|p| site_b * 24 + p).collect();
        let mut aa = Vec::new();
        let mut ab = Vec::new();
        for s in 0..3 {
            aa.push(evolve_4d_arm(d4_cache, steps, 3, guided, leaks[s], phases[s]));
            ab.push(evolve_4d_arm(d4_cache, steps, 0, guided, leaks[s], phases[s]));
        }
        (d4_cache.coords.len(), 24usize, steps, wa, wb, aa, ab)
    };

    let mut max_norm_drift = 0.0_f64;
    let mut light_cone_violation = 0.0_f64;
    for s in 0..3 {
        max_norm_drift = max_norm_drift
            .max(arms_a[s].max_norm_drift)
            .max(arms_b[s].max_norm_drift);
        light_cone_violation = light_cone_violation
            .max(arms_a[s].light_cone_violation)
            .max(arms_b[s].light_cone_violation);
    }

    let (rho2, ej2, eta_a, eta_b, vis) = build_pair_density_2(
        [FRAC_1_SQRT_2, FRAC_1_SQRT_2],
        &arms_a,
        &arms_b,
        &win_a,
        &win_b,
        dephase_v,
    );
    let (chsh_zx, u1) = eval_chsh(&rho2, eta_a, eta_b, false, Some(&ej2));
    let (chsh_xy, u2) = eval_chsh(&rho2, eta_a, eta_b, true, Some(&ej2));

    let tilt_r = 0.25;
    let nr = 1.0_f64.hypot(tilt_r);
    let (rho_t2, ej_t2, eta_ta, eta_tb, _) = build_pair_density_2(
        [1.0 / nr, tilt_r / nr],
        &arms_a,
        &arms_b,
        &win_a,
        &win_b,
        dephase_v,
    );
    let eberhard_j = eval_eberhard(&rho_t2, eta_ta, eta_tb, tilt_r, Some(&ej_t2));

    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let (rho3, ej3, e3a, e3b) = build_pair_density_3(
        [inv_s3, inv_s3, inv_s3],
        &arms_a,
        &arms_b,
        &win_a,
        &win_b,
        dephase_v,
    );
    let (cglmp_max, u3) = eval_cglmp3(&rho3, e3a, e3b, Some(&ej3));

    let g = cglmp3_optimal_tilt_gamma();
    let ng = (2.0 + g * g).sqrt();
    let (rho_t3, ej_t3, e3ta, e3tb) = build_pair_density_3(
        [1.0 / ng, g / ng, 1.0 / ng],
        &arms_a,
        &arms_b,
        &win_a,
        &win_b,
        dephase_v,
    );
    let (cglmp_tilt, u4) = eval_cglmp3(&rho_t3, e3ta, e3tb, Some(&ej_t3));

    TransportReport {
        lattice: if is_4d { "4D_D4" } else { "3D_434" },
        regime,
        sites,
        ports_per_site,
        steps_per_arm: steps,
        total_hop_separation: 2 * steps,
        max_norm_drift,
        light_cone_violation,
        arrival_eta_a: eta_a,
        arrival_eta_b: eta_b,
        dynamic_visibility: vis,
        chsh_zx,
        chsh_xy,
        eberhard_j,
        cglmp3_max_entangled: cglmp_max,
        cglmp3_tilted: cglmp_tilt,
        max_analyzer_unit_err: u1.max(u2).max(u3).max(u4),
        clears_bell: chsh_zx > 2.0
            && chsh_xy > 2.0
            && eberhard_j > 0.0
            && cglmp_max > 2.0
            && cglmp_tilt > 2.0,
    }
}

// =================================================================================================
// 3. EXACT O^+(4,1; Z) HOROSPHERE ORBITS, CUSP SHELLS, AND CYCLOTOMIC QUTRIT PROTOCOLS
// =================================================================================================

fn lorentz5(x: [i128; 5], y: [i128; 5]) -> i128 {
    x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] - x[4] * y[4]
}

fn reflect5(n: [i128; 5], x: [i128; 5]) -> [i128; 5] {
    let t = 2 * lorentz5(n, x);
    [
        x[0] - t * n[0],
        x[1] - t * n[1],
        x[2] - t * n[2],
        x[3] - t * n[3],
        x[4] - t * n[4],
    ]
}

fn cusp_shells_exact(max_d: usize) -> Vec<u128> {
    let mut hist: Vec<[u128; 4]> = vec![[1, 0, 0, 0]];
    for r in 1..=max_d {
        let v1 = hist[r - 1];
        let v2 = if r >= 2 { hist[r - 2] } else { [0; 4] };
        let v3 = if r >= 3 { hist[r - 3] } else { [0; 4] };
        hist.push([
            0,
            v1[0] + 15 * v1[1] + 44 * v1[2] + 36 * v1[3],
            v2[0] + 19 * v2[1] + 63 * v2[2] + 54 * v2[3],
            v3[0] + 21 * v3[1] + 75 * v3[2] + 68 * v3[3],
        ]);
    }
    hist.iter()
        .map(|v| v[0] + 18 * v[1] + 60 * v[2] + 52 * v[3])
        .collect()
}

fn qutrit_bell_exact(m: usize, n: usize) -> [Cyc9; 9] {
    let mut ket = [CYC9_ZERO; 9];
    for j in 0..3 {
        let k = (j + m) % 3;
        ket[j * 3 + k] = cyc9_mul(CYC9_ALPHA, cyc9_omega_pow((n * j) as i32));
    }
    ket
}

fn pauli_weyl_exact(ket: &[Cyc9; 3], z_pow: usize, x_pow: usize) -> [Cyc9; 3] {
    let mut out = [CYC9_ZERO; 3];
    for j in 0..3 {
        let dst = (j + x_pow) % 3;
        out[dst] = cyc9_mul(cyc9_omega_pow((z_pow * dst) as i32), ket[j]);
    }
    out
}

fn build_bell_disentangler() -> [[Cyc9; 9]; 9] {
    let mut mat = [[CYC9_ZERO; 9]; 9];
    for m in 0..3 {
        for n in 0..3 {
            let b = qutrit_bell_exact(m, n);
            for col in 0..9 {
                mat[m * 3 + n][col] = cyc9_conj(b[col]);
            }
        }
    }
    mat
}

struct ExactCyclotomicResults {
    teleport_in_ring: bool,
    teleport_bell_orthonormal: bool,
    teleport_all_nine_exact: bool,
    teleport_all_prob_one_ninth: bool,
    teleport_uncorrected_i3_over_3: bool,
    superdense_unitary_exact: bool,
    superdense_decoded_exact: usize,
    swap_uncond_i9_over_9: bool,
    swap_uncond_cglmp3: f64,
    swap_all_nine_max_entangled: bool,
    swap_cond_cglmp3_min: f64,
    swap_cond_cglmp3_max: f64,
    swap_cond_qubit_chsh: f64,
    delayed_choice_cyc9_diffs: usize,
    delayed_choice_max_prob_diff: f64,
    delayed_choice_marginal_drift: f64,
    ame43_unit_norm: bool,
    ame43_all_three_cuts_max_mixed: bool,
    ame43_entropy_bits: f64,
}

fn audit_exact_cyclotomic_protocols() -> ExactCyclotomicResults {
    // 1. Teleportation
    let psi = [
        CYC9_ALPHA,
        cyc9_mul(CYC9_ALPHA, cyc9_zeta_pow(1)),
        cyc9_mul(CYC9_ALPHA, cyc9_zeta_pow(4)),
    ];
    let mut in_ring = psi.iter().all(|&x| is_in_zeta9_sixth_ring(x));
    let mut bells = [[CYC9_ZERO; 9]; 9];
    for m in 0..3 {
        for n in 0..3 {
            bells[m * 3 + n] = qutrit_bell_exact(m, n);
        }
    }
    let mut bell_ortho = true;
    for i in 0..9 {
        for j in 0..9 {
            let mut acc = CYC9_ZERO;
            for k in 0..9 {
                acc = cyc9_add(acc, cyc9_mul(cyc9_conj(bells[i][k]), bells[j][k]));
            }
            if acc != (if i == j { CYC9_ONE } else { CYC9_ZERO }) {
                bell_ortho = false;
            }
        }
    }
    let phi00 = qutrit_bell_exact(0, 0);
    let mut state_abc = [CYC9_ZERO; 27];
    for a in 0..3 {
        for b in 0..3 {
            for c in 0..3 {
                state_abc[(a * 3 + b) * 3 + c] = cyc9_mul(psi[a], phi00[b * 3 + c]);
            }
        }
    }
    let mut rho_uncorr = [[CYC9_ZERO; 3]; 3];
    let mut all_nine_exact = true;
    let mut all_prob_ninth = true;
    for m in 0..3 {
        for n in 0..3 {
            let b = qutrit_bell_exact(m, n);
            let mut post_c = [CYC9_ZERO; 3];
            for c in 0..3 {
                let mut acc = CYC9_ZERO;
                for a in 0..3 {
                    for bb in 0..3 {
                        acc = cyc9_add(
                            acc,
                            cyc9_mul(cyc9_conj(b[a * 3 + bb]), state_abc[(a * 3 + bb) * 3 + c]),
                        );
                    }
                }
                post_c[c] = acc;
                if !is_in_zeta9_sixth_ring(acc) {
                    in_ring = false;
                }
            }
            let mut prob = CYC9_ZERO;
            for c in 0..3 {
                prob = cyc9_add(prob, cyc9_mul(cyc9_conj(post_c[c]), post_c[c]));
            }
            if prob != CYC9_INV9 {
                all_prob_ninth = false;
            }
            for r in 0..3 {
                for col in 0..3 {
                    rho_uncorr[r][col] =
                        cyc9_add(rho_uncorr[r][col], cyc9_mul(post_c[r], cyc9_conj(post_c[col])));
                }
            }
            let corr = pauli_weyl_exact(&post_c, n, (3 - m) % 3);
            for c in 0..3 {
                if cyc9_scale_int(3, corr[c]) != psi[c] {
                    all_nine_exact = false;
                }
            }
        }
    }
    let mut uncorr_i3 = true;
    for r in 0..3 {
        for col in 0..3 {
            if rho_uncorr[r][col] != (if r == col { CYC9_INV3 } else { CYC9_ZERO }) {
                uncorr_i3 = false;
            }
        }
    }

    // 2. Superdense coding
    let u_bell = build_bell_disentangler();
    let mut sd_unitary = true;
    for i in 0..9 {
        for j in 0..9 {
            let mut acc = CYC9_ZERO;
            for k in 0..9 {
                acc = cyc9_add(acc, cyc9_mul(cyc9_conj(u_bell[k][i]), u_bell[k][j]));
            }
            if acc != (if i == j { CYC9_ONE } else { CYC9_ZERO }) {
                sd_unitary = false;
            }
        }
    }
    let mut sd_decoded = 0usize;
    for m in 0..3 {
        for n in 0..3 {
            let mut enc = [CYC9_ZERO; 9];
            for b in 0..3 {
                let col_a = [phi00[b], phi00[3 + b], phi00[6 + b]];
                let rot_a = pauli_weyl_exact(&col_a, n, (3 - m) % 3);
                for a in 0..3 {
                    enc[a * 3 + b] = rot_a[a];
                }
            }
            let tgt = m * 3 + n;
            let mut ok = true;
            for row in 0..9 {
                let mut amp = CYC9_ZERO;
                for col in 0..9 {
                    amp = cyc9_add(amp, cyc9_mul(u_bell[row][col], enc[col]));
                }
                if amp != (if row == tgt { CYC9_ONE } else { CYC9_ZERO }) {
                    ok = false;
                }
            }
            if ok {
                sd_decoded += 1;
            }
        }
    }

    // 3. 81-dim Entanglement Swapping & Delayed-Choice Branch Sorting
    let mut psi_init = [CYC9_ZERO; 81];
    for a in 0..3 {
        for c in 0..3 {
            for d in 0..3 {
                for b in 0..3 {
                    psi_init[((a * 3 + c) * 3 + d) * 3 + b] =
                        cyc9_mul(phi00[a * 3 + c], phi00[d * 3 + b]);
                }
            }
        }
    }
    let mut swap_uncond_i9 = true;
    let mut rho_ab_c = [[C64::ZERO; 9]; 9];
    for a1 in 0..3 {
        for b1 in 0..3 {
            for a2 in 0..3 {
                for b2 in 0..3 {
                    let mut acc = CYC9_ZERO;
                    for c in 0..3 {
                        for d in 0..3 {
                            let i1 = ((a1 * 3 + c) * 3 + d) * 3 + b1;
                            let i2 = ((a2 * 3 + c) * 3 + d) * 3 + b2;
                            acc = cyc9_add(acc, cyc9_mul(psi_init[i1], cyc9_conj(psi_init[i2])));
                        }
                    }
                    let r = a1 * 3 + b1;
                    let col = a2 * 3 + b2;
                    if acc != (if r == col { CYC9_INV9 } else { CYC9_ZERO }) {
                        swap_uncond_i9 = false;
                    }
                    rho_ab_c[r][col] = cyc9_to_c64(acc);
                }
            }
        }
    }
    let (swap_uncond_cglmp3, _) = eval_cglmp3(&rho_ab_c, 1.0, 1.0, None);

    let mut swap_all_max = true;
    let mut swap_min = f64::INFINITY;
    let mut swap_max = f64::NEG_INFINITY;
    for m in 0..3 {
        for n in 0..3 {
            let b_cd = qutrit_bell_exact(m, n);
            let mut br = [CYC9_ZERO; 9];
            for a in 0..3 {
                for b in 0..3 {
                    let mut acc = CYC9_ZERO;
                    for c in 0..3 {
                        for d in 0..3 {
                            acc = cyc9_add(
                                acc,
                                cyc9_mul(cyc9_conj(b_cd[c * 3 + d]), psi_init[((a * 3 + c) * 3 + d) * 3 + b]),
                            );
                        }
                    }
                    br[a * 3 + b] = acc;
                }
            }
            let exp_b = qutrit_bell_exact(m, (3 - n) % 3);
            for k in 0..9 {
                if cyc9_scale_int(3, br[k]) != exp_b[k] {
                    swap_all_max = false;
                }
            }
            let mut canon = [CYC9_ZERO; 9];
            for a in 0..3 {
                let slice = [
                    cyc9_scale_int(3, br[a * 3]),
                    cyc9_scale_int(3, br[a * 3 + 1]),
                    cyc9_scale_int(3, br[a * 3 + 2]),
                ];
                let rot = pauli_weyl_exact(&slice, n, (3 - m) % 3);
                for b in 0..3 {
                    canon[a * 3 + b] = rot[b];
                }
            }
            let mut rho_br = [[C64::ZERO; 9]; 9];
            for r in 0..9 {
                let kr = cyc9_to_c64(canon[r]);
                for col in 0..9 {
                    rho_br[r][col] = kr.mul(cyc9_to_c64(canon[col]).conj());
                }
            }
            let (i3, _) = eval_cglmp3(&rho_br, 1.0, 1.0, None);
            swap_min = swap_min.min(i3);
            swap_max = swap_max.max(i3);
        }
    }
    let mut rho_q = [[C64::ZERO; 4]; 4];
    rho_q[0][0] = C64::new(0.5, 0.0);
    rho_q[0][3] = C64::new(0.5, 0.0);
    rho_q[3][0] = C64::new(0.5, 0.0);
    rho_q[3][3] = C64::new(0.5, 0.0);
    let (swap_cond_qubit_chsh, _) = eval_chsh(&rho_q, 1.0, 1.0, false, None);

    // Delayed-choice unitary commutation (exact Cyc9 + f64 CGLMP_3)
    let mut h3 = [[CYC9_ZERO; 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            h3[j][k] = cyc9_mul(CYC9_MINUS_ALPHA, cyc9_omega_pow((j * k) as i32));
        }
    }
    let mut ua_ex = [[CYC9_ZERO; 3]; 3];
    let mut ub_ex = [[CYC9_ZERO; 3]; 3];
    for j in 0..3 {
        ua_ex[j] = [h3[j][0], cyc9_mul(h3[j][1], cyc9_zeta_pow(1)), cyc9_mul(h3[j][2], cyc9_zeta_pow(8))];
        ub_ex[j] = [h3[j][0], cyc9_mul(h3[j][1], cyc9_zeta_pow(2)), cyc9_mul(h3[j][2], cyc9_zeta_pow(7))];
    }
    let apply_ab_ex = |v: &[Cyc9; 81]| -> [Cyc9; 81] {
        let mut tmp = [CYC9_ZERO; 81];
        for c in 0..3 {
            for d in 0..3 {
                for b in 0..3 {
                    for ao in 0..3 {
                        let mut acc = CYC9_ZERO;
                        for ai in 0..3 {
                            acc = cyc9_add(acc, cyc9_mul(ua_ex[ao][ai], v[((ai * 3 + c) * 3 + d) * 3 + b]));
                        }
                        tmp[((ao * 3 + c) * 3 + d) * 3 + b] = acc;
                    }
                }
            }
        }
        let mut out = [CYC9_ZERO; 81];
        for a in 0..3 {
            for c in 0..3 {
                for d in 0..3 {
                    for bo in 0..3 {
                        let mut acc = CYC9_ZERO;
                        for bi in 0..3 {
                            acc = cyc9_add(acc, cyc9_mul(ub_ex[bo][bi], tmp[((a * 3 + c) * 3 + d) * 3 + bi]));
                        }
                        out[((a * 3 + c) * 3 + d) * 3 + bo] = acc;
                    }
                }
            }
        }
        out
    };
    let apply_cd_ex = |v: &[Cyc9; 81]| -> [Cyc9; 81] {
        let mut out = [CYC9_ZERO; 81];
        for a in 0..3 {
            for b in 0..3 {
                for cdo in 0..9 {
                    let mut acc = CYC9_ZERO;
                    for cdi in 0..9 {
                        acc = cyc9_add(
                            acc,
                            cyc9_mul(u_bell[cdo][cdi], v[((a * 3 + (cdi / 3)) * 3 + (cdi % 3)) * 3 + b]),
                        );
                    }
                    out[((a * 3 + (cdo / 3)) * 3 + (cdo % 3)) * 3 + b] = acc;
                }
            }
        }
        out
    };
    let o1_ex = apply_cd_ex(&apply_ab_ex(&psi_init));
    let o2_ex = apply_ab_ex(&apply_cd_ex(&psi_init));
    let mut dc_cyc9_diffs = 0usize;
    for i in 0..81 {
        if o1_ex[i] != o2_ex[i] {
            dc_cyc9_diffs += 1;
        }
    }

    let mut psi_c = [C64::ZERO; 81];
    for i in 0..81 {
        psi_c[i] = cyc9_to_c64(psi_init[i]);
    }
    let mut ubell_c = [[C64::ZERO; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            ubell_c[i][j] = cyc9_to_c64(u_bell[i][j]);
        }
    }
    let uac = qutrit_cglmp_gate(0.5, 1.0);
    let ubc = qutrit_cglmp_gate(-0.25, -1.0);
    let apply_ab_c = |v: &[C64; 81]| -> [C64; 81] {
        let mut tmp = [C64::ZERO; 81];
        for c in 0..3 {
            for d in 0..3 {
                for b in 0..3 {
                    for ao in 0..3 {
                        let mut acc = C64::ZERO;
                        for ai in 0..3 {
                            acc = acc.add(uac[ao][ai].mul(v[((ai * 3 + c) * 3 + d) * 3 + b]));
                        }
                        tmp[((ao * 3 + c) * 3 + d) * 3 + b] = acc;
                    }
                }
            }
        }
        let mut out = [C64::ZERO; 81];
        for a in 0..3 {
            for c in 0..3 {
                for d in 0..3 {
                    for bo in 0..3 {
                        let mut acc = C64::ZERO;
                        for bi in 0..3 {
                            acc = acc.add(ubc[bo][bi].mul(tmp[((a * 3 + c) * 3 + d) * 3 + bi]));
                        }
                        out[((a * 3 + c) * 3 + d) * 3 + bo] = acc;
                    }
                }
            }
        }
        out
    };
    let apply_cd_c = |v: &[C64; 81]| -> [C64; 81] {
        let mut out = [C64::ZERO; 81];
        for a in 0..3 {
            for b in 0..3 {
                for cdo in 0..9 {
                    let mut acc = C64::ZERO;
                    for cdi in 0..9 {
                        acc = acc.add(
                            ubell_c[cdo][cdi].mul(v[((a * 3 + (cdi / 3)) * 3 + (cdi % 3)) * 3 + b]),
                        );
                    }
                    out[((a * 3 + (cdo / 3)) * 3 + (cdo % 3)) * 3 + b] = acc;
                }
            }
        }
        out
    };
    let o1_c = apply_cd_c(&apply_ab_c(&psi_c));
    let o2_c = apply_ab_c(&apply_cd_c(&psi_c));
    let mut dc_max_prob_diff = 0.0_f64;
    for i in 0..81 {
        dc_max_prob_diff = dc_max_prob_diff.max((o1_c[i].abs_sq() - o2_c[i].abs_sq()).abs());
    }
    let no_swap = apply_ab_c(&psi_c);
    let mut dc_marg_drift = 0.0_f64;
    for a in 0..3 {
        for b in 0..3 {
            let mut p1 = 0.0;
            let mut p2 = 0.0;
            for c in 0..3 {
                for d in 0..3 {
                    let idx = ((a * 3 + c) * 3 + d) * 3 + b;
                    p1 += o1_c[idx].abs_sq();
                    p2 += no_swap[idx].abs_sq();
                }
            }
            dc_marg_drift = dc_marg_drift.max((p1 - p2).abs());
        }
    }

    // 4. Exact AME(4, 3) 4-qutrit state
    let mut ame = [CYC9_ZERO; 81];
    for i in 0..3 {
        for j in 0..3 {
            let k = (i + j) % 3;
            let l = (i + 2 * j) % 3;
            ame[((i * 3 + j) * 3 + k) * 3 + l] = CYC9_INV3;
        }
    }
    let mut norm_ame = CYC9_ZERO;
    for &x in &ame {
        norm_ame = cyc9_add(norm_ame, cyc9_mul(cyc9_conj(x), x));
    }
    let cuts = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]];
    let mut all_three_cuts = true;
    for cut in cuts {
        let [p0, p1, q0, q1] = cut;
        for u0 in 0..3 {
            for u1 in 0..3 {
                for v0 in 0..3 {
                    for v1 in 0..3 {
                        let mut acc = CYC9_ZERO;
                        for t0 in 0..3 {
                            for t1 in 0..3 {
                                let mut c1 = [0usize; 4];
                                let mut c2 = [0usize; 4];
                                c1[p0] = u0;
                                c1[p1] = u1;
                                c1[q0] = t0;
                                c1[q1] = t1;
                                c2[p0] = v0;
                                c2[p1] = v1;
                                c2[q0] = t0;
                                c2[q1] = t1;
                                let i1 = ((c1[0] * 3 + c1[1]) * 3 + c1[2]) * 3 + c1[3];
                                let i2 = ((c2[0] * 3 + c2[1]) * 3 + c2[2]) * 3 + c2[3];
                                acc = cyc9_add(acc, cyc9_mul(ame[i1], cyc9_conj(ame[i2])));
                            }
                        }
                        let tgt = if u0 == v0 && u1 == v1 { CYC9_INV9 } else { CYC9_ZERO };
                        if acc != tgt {
                            all_three_cuts = false;
                        }
                    }
                }
            }
        }
    }

    ExactCyclotomicResults {
        teleport_in_ring: in_ring,
        teleport_bell_orthonormal: bell_ortho,
        teleport_all_nine_exact: all_nine_exact,
        teleport_all_prob_one_ninth: all_prob_ninth,
        teleport_uncorrected_i3_over_3: uncorr_i3,
        superdense_unitary_exact: sd_unitary,
        superdense_decoded_exact: sd_decoded,
        swap_uncond_i9_over_9: swap_uncond_i9,
        swap_uncond_cglmp3,
        swap_all_nine_max_entangled: swap_all_max,
        swap_cond_cglmp3_min: swap_min,
        swap_cond_cglmp3_max: swap_max,
        swap_cond_qubit_chsh,
        delayed_choice_cyc9_diffs: dc_cyc9_diffs,
        delayed_choice_max_prob_diff: dc_max_prob_diff,
        delayed_choice_marginal_drift: dc_marg_drift,
        ame43_unit_norm: norm_ame == CYC9_ONE,
        ame43_all_three_cuts_max_mixed: all_three_cuts,
        ame43_entropy_bits: 9.0_f64.log2(),
    }
}

// =================================================================================================
// 4. CKW MONOGAMY & PARTIAL-TRACE NO-SIGNALING AUDIT
// =================================================================================================

fn wootters_concurrence_real(rho: &[[f64; 4]; 4]) -> f64 {
    let sy = [
        [0.0, 0.0, 0.0, -1.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
    ];
    let mul4 = |a: &[[f64; 4]; 4], b: &[[f64; 4]; 4]| -> [[f64; 4]; 4] {
        let mut o = [[0.0; 4]; 4];
        for i in 0..4 {
            for j in 0..4 {
                for k in 0..4 {
                    o[i][j] += a[i][k] * b[k][j];
                }
            }
        }
        o
    };
    let rt = mul4(&mul4(&sy, rho), &sy);
    let prod = mul4(rho, &rt);
    let tr1 = prod[0][0] + prod[1][1] + prod[2][2] + prod[3][3];
    let prod2 = mul4(&prod, &prod);
    let tr2 = prod2[0][0] + prod2[1][1] + prod2[2][2] + prod2[3][3];
    let e1e2 = (0.5 * (tr1 * tr1 - tr2)).max(0.0);
    (tr1 - 2.0 * e1e2.sqrt()).max(0.0).sqrt()
}

fn eval_ckw(psi: &[f64; 8]) -> (f64, f64, f64, f64) {
    let mut ra = [[0.0; 2]; 2];
    for a1 in 0..2 {
        for a2 in 0..2 {
            for b in 0..2 {
                for c in 0..2 {
                    ra[a1][a2] += psi[a1 * 4 + b * 2 + c] * psi[a2 * 4 + b * 2 + c];
                }
            }
        }
    }
    let tau_abc = (4.0 * (ra[0][0] * ra[1][1] - ra[0][1] * ra[1][0])).max(0.0);

    let mut rab = [[0.0; 4]; 4];
    let mut rac = [[0.0; 4]; 4];
    for a1 in 0..2 {
        for x1 in 0..2 {
            for a2 in 0..2 {
                for x2 in 0..2 {
                    for y in 0..2 {
                        rab[a1 * 2 + x1][a2 * 2 + x2] +=
                            psi[a1 * 4 + x1 * 2 + y] * psi[a2 * 4 + x2 * 2 + y];
                        rac[a1 * 2 + x1][a2 * 2 + x2] +=
                            psi[a1 * 4 + y * 2 + x1] * psi[a2 * 4 + y * 2 + x2];
                    }
                }
            }
        }
    }
    let cab = wootters_concurrence_real(&rab);
    let cac = wootters_concurrence_real(&rac);
    let tab = cab * cab;
    let tac = cac * cac;
    (tab, tac, tau_abc, tau_abc - tab - tac)
}

fn audit_no_signaling(angles: usize) -> (f64, f64, usize, bool) {
    let mut rho2 = [[C64::ZERO; 4]; 4];
    rho2[1][1] = C64::new(0.5, 0.0);
    rho2[1][2] = C64::new(-0.5, 0.0);
    rho2[2][1] = C64::new(-0.5, 0.0);
    rho2[2][2] = C64::new(0.5, 0.0);

    let pt2 = |r: &[[C64; 4]; 4]| -> [[C64; 2]; 2] {
        let mut o = [[C64::ZERO; 2]; 2];
        for b1 in 0..2 {
            for b2 in 0..2 {
                o[b1][b2] = r[b1][b2].add(r[2 + b1][2 + b2]);
            }
        }
        o
    };
    let base2 = pt2(&rho2);
    let mut max_d2 = 0.0_f64;
    for k in 0..angles {
        let th = (2.0 * PI * (k as f64)) / (angles as f64);
        let ph = (PI * (k as f64)) / (angles as f64);
        let c = (th * 0.5).cos();
        let s = (th * 0.5).sin();
        let e = C64::exp_i(ph);
        let ua = [
            [C64::new(c, 0.0), C64::new(-s * e.re, -s * e.im)],
            [C64::new(s * e.re, -s * e.im), C64::new(c, 0.0)],
        ];
        let mut tmp = [[C64::ZERO; 4]; 4];
        for a in 0..2 {
            for b1 in 0..2 {
                for col in 0..4 {
                    for a1 in 0..2 {
                        tmp[a * 2 + b1][col] =
                            tmp[a * 2 + b1][col].add(ua[a][a1].mul(rho2[a1 * 2 + b1][col]));
                    }
                }
            }
        }
        let mut out = [[C64::ZERO; 4]; 4];
        for row in 0..4 {
            for a in 0..2 {
                for b2 in 0..2 {
                    for a2 in 0..2 {
                        out[row][a * 2 + b2] =
                            out[row][a * 2 + b2].add(tmp[row][a2 * 2 + b2].mul(ua[a][a2].conj()));
                    }
                }
            }
        }
        let b_after = pt2(&out);
        for i in 0..2 {
            for j in 0..2 {
                let d = (b_after[i][j].re - base2[i][j].re)
                    .hypot(b_after[i][j].im - base2[i][j].im);
                max_d2 = max_d2.max(d);
            }
        }
    }

    let g = cglmp3_optimal_tilt_gamma();
    let inv_n = 1.0 / (2.0 + g * g).sqrt();
    let mut ket3 = [C64::ZERO; 9];
    ket3[0] = C64::new(inv_n, 0.0);
    ket3[4] = C64::new(g * inv_n, 0.0);
    ket3[8] = C64::new(inv_n, 0.0);
    let mut rho3 = [[C64::ZERO; 9]; 9];
    for r in 0..9 {
        for c in 0..9 {
            rho3[r][c] = ket3[r].mul(ket3[c].conj());
        }
    }
    let pt3 = |r: &[[C64; 9]; 9]| -> [[C64; 3]; 3] {
        let mut o = [[C64::ZERO; 3]; 3];
        for b1 in 0..3 {
            for b2 in 0..3 {
                for a in 0..3 {
                    o[b1][b2] = o[b1][b2].add(r[a * 3 + b1][a * 3 + b2]);
                }
            }
        }
        o
    };
    let base3 = pt3(&rho3);
    let mut max_d3 = 0.0_f64;
    for k in 0..angles {
        let ua = qutrit_cglmp_gate((k as f64) / (angles as f64), 1.0);
        let mut tmp = [[C64::ZERO; 9]; 9];
        for a in 0..3 {
            for b1 in 0..3 {
                for col in 0..9 {
                    for a1 in 0..3 {
                        tmp[a * 3 + b1][col] =
                            tmp[a * 3 + b1][col].add(ua[a][a1].mul(rho3[a1 * 3 + b1][col]));
                    }
                }
            }
        }
        let mut out = [[C64::ZERO; 9]; 9];
        for row in 0..9 {
            for a in 0..3 {
                for b2 in 0..3 {
                    for a2 in 0..3 {
                        out[row][a * 3 + b2] =
                            out[row][a * 3 + b2].add(tmp[row][a2 * 3 + b2].mul(ua[a][a2].conj()));
                    }
                }
            }
        }
        let b_after = pt3(&out);
        for i in 0..3 {
            for j in 0..3 {
                let d = (b_after[i][j].re - base3[i][j].re)
                    .hypot(b_after[i][j].im - base3[i][j].im);
                max_d3 = max_d3.max(d);
            }
        }
    }

    // Exact 12-gate Z[zeta_9][1/6] partial-trace no-signaling
    let phi00 = qutrit_bell_exact(0, 0);
    let mut rho_ex = [[CYC9_ZERO; 9]; 9];
    for r in 0..9 {
        for c in 0..9 {
            rho_ex[r][c] = cyc9_mul(phi00[r], cyc9_conj(phi00[c]));
        }
    }
    let mut base_ex = [[CYC9_ZERO; 3]; 3];
    for b1 in 0..3 {
        for b2 in 0..3 {
            for a in 0..3 {
                base_ex[b1][b2] = cyc9_add(base_ex[b1][b2], rho_ex[a * 3 + b1][a * 3 + b2]);
            }
        }
    }
    let mut gates: Vec<[[Cyc9; 3]; 3]> = Vec::new();
    for m in 0..3 {
        for n in 0..3 {
            let mut mat = [[CYC9_ZERO; 3]; 3];
            for j in 0..3 {
                let dst = (j + m) % 3;
                mat[dst][j] = cyc9_omega_pow((n * dst) as i32);
            }
            gates.push(mat);
        }
    }
    let mut h3 = [[CYC9_ZERO; 3]; 3];
    for j in 0..3 {
        for k in 0..3 {
            h3[j][k] = cyc9_mul(CYC9_MINUS_ALPHA, cyc9_omega_pow((j * k) as i32));
        }
    }
    gates.push(h3);
    let mut ht1 = h3;
    let mut ht2 = h3;
    for j in 0..3 {
        ht1[j][1] = cyc9_mul(h3[j][1], cyc9_zeta_pow(1));
        ht1[j][2] = cyc9_mul(h3[j][2], cyc9_zeta_pow(8));
        ht2[j][1] = cyc9_mul(h3[j][1], cyc9_zeta_pow(2));
        ht2[j][2] = cyc9_mul(h3[j][2], cyc9_zeta_pow(7));
    }
    gates.push(ht1);
    gates.push(ht2);

    let mut exact_zero = true;
    for gmat in &gates {
        for b1 in 0..3 {
            for b2 in 0..3 {
                let mut acc = CYC9_ZERO;
                for a in 0..3 {
                    for a1 in 0..3 {
                        for a2 in 0..3 {
                            acc = cyc9_add(
                                acc,
                                cyc9_mul(
                                    cyc9_mul(gmat[a][a1], rho_ex[a1 * 3 + b1][a2 * 3 + b2]),
                                    cyc9_conj(gmat[a][a2]),
                                ),
                            );
                        }
                    }
                }
                if acc != base_ex[b1][b2] {
                    exact_zero = false;
                }
            }
        }
    }

    (max_d2, max_d3, gates.len(), exact_zero)
}

fn format_transport_json(t: &TransportReport) -> String {
    format!(
        concat!(
            "{{\"lattice\":\"{}\",\"regime\":\"{}\",\"sites\":{},\"portsPerSite\":{},",
            "\"stepsPerArm\":{},\"totalHopSeparation\":{},\"maxNormDrift\":{:.16e},",
            "\"lightConeViolation\":{:.16e},\"arrivalEtaA\":{:.15},\"arrivalEtaB\":{:.15},",
            "\"dynamicVisibility\":{:.15},\"chshZX\":{:.15},\"chshXY\":{:.15},",
            "\"eberhardJ\":{:.15},\"cglmp3MaxEntangled\":{:.15},\"cglmp3Tilted\":{:.15},",
            "\"maxAnalyzerUnitErr\":{:.16e},\"clearsBell\":{}}}"
        ),
        t.lattice,
        t.regime,
        t.sites,
        t.ports_per_site,
        t.steps_per_arm,
        t.total_hop_separation,
        t.max_norm_drift,
        t.light_cone_violation,
        t.arrival_eta_a,
        t.arrival_eta_b,
        t.dynamic_visibility,
        t.chsh_zx,
        t.chsh_xy,
        t.eberhard_j,
        t.cglmp3_max_entangled,
        t.cglmp3_tilted,
        t.max_analyzer_unit_err,
        t.clears_bell
    )
}

fn run_suite(mode: &str) -> String {
    let t0 = Instant::now();
    let is_full = mode == "full";
    let (chsh_cnt, chsh_max, cglmp_cnt, cglmp_max) = audit_lhv_ceilings();
    let eta12 = 1.0 / 12.0;
    let eta24 = 1.0 / 24.0;
    let chsh12 = chsh_with_loss(eta12, 1.0);
    let chsh24 = chsh_with_loss(eta24, 1.0);
    let eb12 = eberhard_j_analytic(eta12, 1.0, 0.25);
    let eb24 = eberhard_j_analytic(eta24, 1.0, 0.25);
    let cg12 = eta12 * eta12 * cglmp3_quantum_max() + 2.0 * (1.0 - eta12) * (1.0 - eta12);
    let cg24 = eta24 * eta24 * cglmp3_quantum_max() + 2.0 * (1.0 - eta24) * (1.0 - eta24);

    let d4 = build_d4_lattice(4);
    let t3_ung = run_transport_benchmark(false, "unguided_isotropic", &d4);
    let t3_gui = run_transport_benchmark(false, "guided_flux_tube", &d4);
    let t3_dep = run_transport_benchmark(false, "dephased_control", &d4);
    let t4_ung = run_transport_benchmark(true, "unguided_isotropic", &d4);
    let t4_gui = run_transport_benchmark(true, "guided_flux_tube", &d4);
    let t4_dep = run_transport_benchmark(true, "dephased_control", &d4);

    // Exact O^+(4,1; Z) horosphere orbits
    let c0 = [0, 0, 0, 0, 1];
    let n0 = [1, 1, 0, 0, 1];
    let n1 = [1, -1, 0, 0, 1];
    let cusp = [1, 0, 0, 0, 1];
    let cusp_fixed = reflect5(n0, cusp) == cusp && reflect5(n1, cusp) == cusp;
    let ks: Vec<usize> = if is_full {
        vec![1, 2, 4, 8, 16, 32, 64, 128, 256]
    } else {
        vec![1, 2, 4, 8, 16, 32, 64, 128]
    };
    let max_k = *ks.last().unwrap_or(&1);
    let mut cur = c0;
    let mut chord_entries: Vec<String> = Vec::new();
    let d_cell = 3.0_f64.acosh();
    for k in 1..=max_k {
        cur = reflect5(n0, reflect5(n1, cur));
        if ks.contains(&k) {
            let ki = k as i128;
            let exp = [8 * ki * ki, 4 * ki, 0, 0, 8 * ki * ki + 1];
            let closed_ok = cur == exp;
            let hyp_ok = lorentz5(cur, cur) == -1;
            let neg_in = -lorentz5(cur, c0);
            let dh = (neg_in as f64).acosh();
            let r_husk = 2 * k;
            let hops = (dh / d_cell).ceil() as usize;
            chord_entries.push(format!(
                concat!(
                    "{{\"k\":{},\"huskMirrorsR\":{},\"exactNegInner\":{},\"closedFormExact\":{},",
                    "\"hyperboloidInvariant\":{},\"exactHyperbolicChord\":{:.15},",
                    "\"discreteBulkHopsEst\":{},\"compressionRatio\":{:.15}}}"
                ),
                k,
                r_husk,
                neg_in,
                closed_ok,
                hyp_ok,
                dh,
                hops,
                (r_husk as f64) / dh
            ));
        }
    }
    let cusp_shells = cusp_shells_exact(if is_full { 8 } else { 6 });
    let mut cusp_ge_18 = true;
    let mut p18: u128 = 1;
    for &sh in &cusp_shells {
        if sh < p18 {
            cusp_ge_18 = false;
        }
        p18 *= 18;
    }

    let cyc = audit_exact_cyclotomic_protocols();

    let ghz = [FRAC_1_SQRT_2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, FRAC_1_SQRT_2];
    let s3 = 1.0 / 3.0_f64.sqrt();
    let w_st = [0.0, s3, s3, 0.0, s3, 0.0, 0.0, 0.0];
    let bell_p = [FRAC_1_SQRT_2, 0.0, 0.0, 0.0, 0.0, 0.0, FRAC_1_SQRT_2, 0.0];
    let ckw_ghz = eval_ckw(&ghz);
    let ckw_w = eval_ckw(&w_st);
    let ckw_bp = eval_ckw(&bell_p);
    let sweep_n = if is_full { 181usize } else { 25usize };
    let mut sweep_ok = true;
    let mut min_slack = f64::INFINITY;
    for i in 0..sweep_n {
        let th = FRAC_PI_2 * (i as f64) / ((sweep_n - 1) as f64);
        let c = th.cos();
        let s = th.sin();
        let mut mix = [0.0; 8];
        for j in 0..8 {
            mix[j] = c * ghz[j] + s * w_st[j];
        }
        let (_, _, _, t3) = eval_ckw(&mix);
        if t3 < -1e-12 {
            sweep_ok = false;
        }
        min_slack = min_slack.min(t3);
    }

    let ns_angles = if is_full { 360usize } else { 36usize };
    let (ns_d2, ns_d3, ns_ex_n, ns_ex_ok) = audit_no_signaling(ns_angles);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let shells_json = cusp_shells
        .iter()
        .map(|v| v.to_string())
        .collect::<Vec<_>>()
        .join(",");

    format!(
        concat!(
            "{{\n",
            "  \"mode\": \"{}\",\n",
            "  \"elapsedMs\": {:.3},\n",
            "  \"lhvCeilings\": {{\"chshStrategiesTested\": {}, \"chshMaxLhv\": {}, \"cglmp3StrategiesTested\": {}, \"cglmp3MaxLhv\": {}}},\n",
            "  \"bareUDilution\": {{\"eta12\": {:.15}, \"chsh12\": {:.15}, \"eberhard12\": {:.15}, \"cglmp3_12\": {:.15}, \"eta24\": {:.15}, \"chsh24\": {:.15}, \"eberhard24\": {:.15}, \"cglmp3_24\": {:.15}}},\n",
            "  \"transport3DUnguided\": {},\n",
            "  \"transport3DGuided\": {},\n",
            "  \"transport3DDephased\": {},\n",
            "  \"transport4DUnguided\": {},\n",
            "  \"transport4DGuided\": {},\n",
            "  \"transport4DDephased\": {},\n",
            "  \"bulkChords\": {{\"cuspIdealFixedByMirrors\": {}, \"cellStepCoshExact\": 3, \"cellStepDistance\": {:.15}, \"cuspShellCounts\": [{}], \"cuspLowerBoundHolds\": {}, \"samples\": [{}]}},\n",
            "  \"teleportation\": {{\"allEntriesInZeta9SixthRing\": {}, \"bellBasisOrthonormalExact\": {}, \"outcomesVerified\": 9, \"allNineBranchesExactRecovery\": {}, \"allNineBranchProbOneNinth\": {}, \"uncorrectedReducedMatrixEqualsI3Over3\": {}}},\n",
            "  \"superdense\": {{\"bellDisentanglerUnitaryExact\": {}, \"pairsEncoded\": 9, \"pairsDecodedExact\": {}}},\n",
            "  \"swappingAndDelayedChoice\": {{\"unconditionalRhoABEqualsI9Over9Exact\": {}, \"unconditionalCglmp3\": {:.15}, \"allNineSwapBranchesMaximallyEntangledExact\": {}, \"conditionalCglmp3Min\": {:.15}, \"conditionalCglmp3Max\": {:.15}, \"conditionalQubitChsh\": {:.15}, \"delayedChoiceExactCyc9OrderDiffs\": {}, \"delayedChoiceMaxProbTableDiff\": {:.16e}, \"delayedChoiceMarginalABMaxDrift\": {:.16e}}},\n",
            "  \"ame43AndMonogamy\": {{\"ame43ExactUnitNorm\": {}, \"ame43AllThreeCutsMaximallyMixedExact\": {}, \"ame43EntropyBits\": {:.15}, \"ckwGhZ\": {{\"tauAB\": {:.15}, \"tauAC\": {:.15}, \"tauABC\": {:.15}, \"tau3\": {:.15}}}, \"ckwW\": {{\"tauAB\": {:.15}, \"tauAC\": {:.15}, \"tauABC\": {:.15}, \"tau3\": {:.15}}}, \"ckwBellProd\": {{\"tauAB\": {:.15}, \"tauAC\": {:.15}, \"tauABC\": {:.15}, \"tau3\": {:.15}}}, \"ckwSweepSamples\": {}, \"ckwSweepAllSatisfyMonogamy\": {}, \"ckwMinSlack\": {:.15}}},\n",
            "  \"noSignaling\": {{\"anglesTested\": {}, \"maxFloat64QubitBobDrift\": {:.16e}, \"maxFloat64QutritBobDrift\": {:.16e}, \"exactCyc9GatesTested\": {}, \"exactCyc9ZeroDriftAllGates\": {}}}\n",
            "}}\n"
        ),
        mode,
        elapsed_ms,
        chsh_cnt,
        chsh_max,
        cglmp_cnt,
        cglmp_max,
        eta12,
        chsh12,
        eb12,
        cg12,
        eta24,
        chsh24,
        eb24,
        cg24,
        format_transport_json(&t3_ung),
        format_transport_json(&t3_gui),
        format_transport_json(&t3_dep),
        format_transport_json(&t4_ung),
        format_transport_json(&t4_gui),
        format_transport_json(&t4_dep),
        cusp_fixed,
        d_cell,
        shells_json,
        cusp_ge_18,
        chord_entries.join(","),
        cyc.teleport_in_ring,
        cyc.teleport_bell_orthonormal,
        cyc.teleport_all_nine_exact,
        cyc.teleport_all_prob_one_ninth,
        cyc.teleport_uncorrected_i3_over_3,
        cyc.superdense_unitary_exact,
        cyc.superdense_decoded_exact,
        cyc.swap_uncond_i9_over_9,
        cyc.swap_uncond_cglmp3,
        cyc.swap_all_nine_max_entangled,
        cyc.swap_cond_cglmp3_min,
        cyc.swap_cond_cglmp3_max,
        cyc.swap_cond_qubit_chsh,
        cyc.delayed_choice_cyc9_diffs,
        cyc.delayed_choice_max_prob_diff,
        cyc.delayed_choice_marginal_drift,
        cyc.ame43_unit_norm,
        cyc.ame43_all_three_cuts_max_mixed,
        cyc.ame43_entropy_bits,
        ckw_ghz.0,
        ckw_ghz.1,
        ckw_ghz.2,
        ckw_ghz.3,
        ckw_w.0,
        ckw_w.1,
        ckw_w.2,
        ckw_w.3,
        ckw_bp.0,
        ckw_bp.1,
        ckw_bp.2,
        ckw_bp.3,
        sweep_n,
        sweep_ok,
        min_slack,
        ns_angles,
        ns_d2,
        ns_d3,
        ns_ex_n,
        ns_ex_ok
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "both".to_string();
    let mut out_dir = ".".to_string();
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out-dir" if i + 1 < args.len() => {
                out_dir = args[i + 1].clone();
                i += 2;
            }
            _ => i += 1,
        }
    }

    if mode == "both" || mode == "smoke" {
        let json = run_suite("smoke");
        let path = Path::new(&out_dir).join("results-smoke.json");
        fs::write(&path, &json).expect("write results-smoke.json");
        println!("wrote {}", path.display());
    }
    if mode == "both" || mode == "full" {
        let json = run_suite("full");
        let path = Path::new(&out_dir).join("results-full.json");
        fs::write(&path, &json).expect("write results-full.json");
        println!("wrote {}", path.display());
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lhv_ceilings_and_bare_u_dilution() {
        let (c_n, c_max, q_n, q_max) = audit_lhv_ceilings();
        assert_eq!(c_n, 16);
        assert_eq!(c_max, 2);
        assert_eq!(q_n, 81);
        assert_eq!(q_max, 2);
        assert!((chsh_with_loss(1.0 / 12.0, 1.0) - 1.700197).abs() < 1e-4);
        assert!((chsh_with_loss(1.0 / 24.0, 1.0) - 1.841716).abs() < 1e-4);
        assert!(eberhard_j_analytic(1.0 / 24.0, 1.0, 0.25) < 0.0);

        // Verify exact closed-form Eberhard POVM parity (< 1e-12) across guided and low-eta regimes
        for &(eta, vis, r) in &[(0.9834, 0.9954, 0.25), (0.70, 1.0, 0.10), (1.0 / 24.0, 1.0, 0.25)] {
            let norm2 = 1.0 + r * r;
            let mut rho = [[C64::ZERO; 4]; 4];
            rho[0][0] = C64::new(1.0 / norm2, 0.0);
            rho[3][3] = C64::new((r * r) / norm2, 0.0);
            rho[0][3] = C64::new((vis * r) / norm2, 0.0);
            rho[3][0] = C64::new((vis * r) / norm2, 0.0);
            let j_exact = eval_eberhard(&rho, eta, eta, r, None);
            let j_ana = eberhard_j_analytic(eta, vis, r);
            assert!(
                (j_exact - j_ana).abs() < 1e-12,
                "Eberhard mismatch at eta={} vis={} r={}: {} vs {}",
                eta,
                vis,
                r,
                j_exact,
                j_ana
            );
        }
        assert!(eberhard_j_analytic(0.70, 1.0, 0.10) > 0.0);
    }

    #[test]
    fn test_3d_and_4d_dynamical_transport_three_regimes() {
        let d4 = build_d4_lattice(4);
        for is_4d in [false, true] {
            let ung = run_transport_benchmark(is_4d, "unguided_isotropic", &d4);
            let gui = run_transport_benchmark(is_4d, "guided_flux_tube", &d4);
            let dep = run_transport_benchmark(is_4d, "dephased_control", &d4);

            assert!(ung.max_norm_drift < 1e-13);
            assert_eq!(ung.light_cone_violation, 0.0);
            assert!(!ung.clears_bell);
            assert!(ung.chsh_zx < 2.0 && ung.eberhard_j < 0.0);

            assert!(gui.max_norm_drift < 1e-13);
            assert_eq!(gui.light_cone_violation, 0.0);
            assert!(gui.max_analyzer_unit_err < 1e-14);
            assert!(gui.arrival_eta_a > 0.90 && gui.arrival_eta_b > 0.90);
            assert!(gui.chsh_zx > 2.65 && gui.chsh_xy > 2.65);
            assert!(gui.eberhard_j > 0.0);
            assert!(gui.cglmp3_max_entangled > 2.65 && gui.cglmp3_tilted > 2.65);
            assert!(gui.clears_bell);

            assert!(!dep.clears_bell);
            assert!(dep.chsh_zx < 2.0 && dep.chsh_xy < 2.0 && dep.eberhard_j < 0.0);
        }
    }

    #[test]
    fn test_exact_cyclotomic_qutrit_protocols() {
        let r = audit_exact_cyclotomic_protocols();
        assert!(r.teleport_in_ring);
        assert!(r.teleport_bell_orthonormal);
        assert!(r.teleport_all_nine_exact);
        assert!(r.teleport_all_prob_one_ninth);
        assert!(r.teleport_uncorrected_i3_over_3);
        assert!(r.superdense_unitary_exact);
        assert_eq!(r.superdense_decoded_exact, 9);
        assert!(r.swap_uncond_i9_over_9);
        assert!(r.swap_uncond_cglmp3.abs() < 1e-12);
        assert!(r.swap_all_nine_max_entangled);
        assert!((r.swap_cond_cglmp3_min - (12.0 + 8.0 * 3.0_f64.sqrt()) / 9.0).abs() < 1e-12);
        assert!((r.swap_cond_qubit_chsh - 2.0 * SQRT_2).abs() < 1e-12);
        assert_eq!(r.delayed_choice_cyc9_diffs, 0);
        assert!(r.delayed_choice_max_prob_diff < 1e-15);
        assert!(r.delayed_choice_marginal_drift < 1e-15);
        assert!(r.ame43_unit_norm);
        assert!(r.ame43_all_three_cuts_max_mixed);
    }

    #[test]
    fn test_ckw_monogamy_and_no_signaling() {
        let ghz = [FRAC_1_SQRT_2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, FRAC_1_SQRT_2];
        let s3 = 1.0 / 3.0_f64.sqrt();
        let w_st = [0.0, s3, s3, 0.0, s3, 0.0, 0.0, 0.0];
        let (gab, gac, gabc, g3) = eval_ckw(&ghz);
        assert!(gab < 1e-12 && gac < 1e-12 && (gabc - 1.0).abs() < 1e-12 && (g3 - 1.0).abs() < 1e-12);
        let (wab, wac, wabc, w3) = eval_ckw(&w_st);
        assert!((wab - 4.0 / 9.0).abs() < 1e-12 && (wac - 4.0 / 9.0).abs() < 1e-12);
        assert!((wabc - 8.0 / 9.0).abs() < 1e-12 && w3.abs() < 1e-12);

        let (d2, d3, n_ex, ok_ex) = audit_no_signaling(36);
        assert!(d2 < 1e-15);
        assert!(d3 < 1e-15);
        assert_eq!(n_ex, 12);
        assert!(ok_ex);
    }
}
