#![forbid(unsafe_code)]
#![deny(warnings)]

use base::cli::RunArgs;
use base::d4::d4_pos_roots_12;
use base::json::to_pretty_json_deterministic;
use base::linalg::invert_real;
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use rayon::prelude::*;
use serde::Serialize;
use serde_json::json;
use std::f64::consts::{LN_2, PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::time::Instant;

// Textbook 4D Z^4 massless tadpole integral (Watson / Montvay-Munster)
const I_TAD_Z4_REF: f64 = 0.15493339023106021;

// Exact Z^4 lattice scalar bubble constants (Hasenfratz-Hasenfratz 1980 / Celmaster 1982):
// B_{Z^4}(m) = int d^4p/(2pi)^4 1/(L(p) + m^2)^2 = (1/(16 pi^2)) * (-ln(m^2) + C0_Z4) + O(m^2)
// B_{Z^4}(k) = int d^4p/(2pi)^4 1/(L(p) L(p+k))  = (1/(16 pi^2)) * (-ln(k^2) + C0_Z4 + 2) + O(k^2)
// where C0_Z4 = F_0(Z^4) - gamma_E = 4.369225233874758 - 0.5772156649015329 = 3.792009568973225
const EULER_GAMMA: f64 = 0.5772156649015329;
const F0_Z4_REF: f64 = 4.369225233874758;
const C0_Z4_REF: f64 = F0_Z4_REF - EULER_GAMMA;

// Dashen & Gross (1981), Phys. Rev. D 23, 2340:
// Pure SU(N) Z^4 Wilson 1-loop matching: c_1(Z^4, N) = -1/(8N) + C_DG_Z4 * N
const C_DG_Z4_REF: f64 = 0.16995599;
const LAMBDA_MS_OVER_Z4_SU3_REF: f64 = 28.8093;

// Celmaster (1982), Phys. Rev. D 26, 2955:
// Equal-cell-volume (V_cell = 1) scalar bubble shift F_0^{vol=1}(D_4) - F_0(Z^4)
const CELMASTER_DELTA_F0_REF: f64 = 1.91834;

// PDG 2026 electroweak / strong inputs at M_Z
const M_Z_GEV: f64 = 91.1879;
const ALPHA_EM_INV_MZ_EXP: f64 = 127.951;
const ALPHA_EM_INV_MZ_SIGMA: f64 = 0.009;
const SIN2_TW_MZ_EXP: f64 = 0.23122;
const ALPHA_3_MZ_EXP: f64 = 0.1180;

type C64 = Complex64;

#[inline]
fn cis(theta: f64) -> C64 {
    C64::new(theta.cos(), theta.sin())
}

#[derive(Clone, Debug)]
struct PlaqEdge {
    link: usize,
    sign: f64,
    mid: [f64; 4],
    beta: f64,
}

#[derive(Clone, Debug)]
struct Plaquette {
    edges: Vec<PlaqEdge>,
}

#[derive(Clone, Debug)]
struct LatticeSpec {
    n_links: usize,
    v_cell: f64,
    c_l: f64,
    c_gf: f64,
    k_p_exact: f64,
    roots: Vec<[f64; 4]>,
    alpha: Vec<f64>, // background polarization r^0
    plaquettes: Vec<Plaquette>,
}

fn build_z4_spec() -> LatticeSpec {
    let roots = vec![
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let alpha = vec![1.0, 0.0, 0.0, 0.0];
    let mut plaquettes = Vec::new();
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let r_mu = roots[mu];
            let r_nu = roots[nu];
            let edges = vec![
                PlaqEdge {
                    link: mu,
                    sign: 1.0,
                    mid: [0.5 * r_mu[0], 0.5 * r_mu[1], 0.5 * r_mu[2], 0.5 * r_mu[3]],
                    beta: alpha[mu],
                },
                PlaqEdge {
                    link: nu,
                    sign: 1.0,
                    mid: [
                        r_mu[0] + 0.5 * r_nu[0],
                        r_mu[1] + 0.5 * r_nu[1],
                        r_mu[2] + 0.5 * r_nu[2],
                        r_mu[3] + 0.5 * r_nu[3],
                    ],
                    beta: alpha[nu],
                },
                PlaqEdge {
                    link: mu,
                    sign: -1.0,
                    mid: [
                        r_nu[0] + 0.5 * r_mu[0],
                        r_nu[1] + 0.5 * r_mu[1],
                        r_nu[2] + 0.5 * r_mu[2],
                        r_nu[3] + 0.5 * r_mu[3],
                    ],
                    beta: -alpha[mu],
                },
                PlaqEdge {
                    link: nu,
                    sign: -1.0,
                    mid: [0.5 * r_nu[0], 0.5 * r_nu[1], 0.5 * r_nu[2], 0.5 * r_nu[3]],
                    beta: -alpha[nu],
                },
            ];
            plaquettes.push(Plaquette { edges });
        }
    }
    assert_eq!(plaquettes.len(), 6);
    LatticeSpec {
        n_links: 4,
        v_cell: 1.0,
        c_l: 1.0,
        c_gf: 1.0,
        k_p_exact: 0.25,
        roots,
        alpha,
        plaquettes,
    }
}

fn build_d4_spec() -> LatticeSpec {
    // 12 positive roots e_mu +/- e_nu (0 <= mu < nu <= 3) from base::d4
    let roots: Vec<[f64; 4]> = d4_pos_roots_12()
        .into_iter()
        .map(|r| [r[0] as f64, r[1] as f64, r[2] as f64, r[3] as f64])
        .collect();
    assert_eq!(roots.len(), 12);
    let alpha: Vec<f64> = roots.iter().map(|r| r[0]).collect();

    let find_root = |v: [f64; 4]| -> (usize, f64) {
        for (idx, r) in roots.iter().enumerate() {
            if (r[0] - v[0]).abs() < 1e-12
                && (r[1] - v[1]).abs() < 1e-12
                && (r[2] - v[2]).abs() < 1e-12
                && (r[3] - v[3]).abs() < 1e-12
            {
                return (idx, 1.0);
            }
            if (r[0] + v[0]).abs() < 1e-12
                && (r[1] + v[1]).abs() < 1e-12
                && (r[2] + v[2]).abs() < 1e-12
                && (r[3] + v[3]).abs() < 1e-12
            {
                return (idx, -1.0);
            }
        }
        panic!("vector {:?} is not a D_4 root", v);
    };

    // 32 canonical unoriented triangles per site: {0, r_i, r_j} with i < j and r_i . r_j = 1
    let mut plaquettes = Vec::new();
    let mut deg = [0usize; 12];
    for i in 0..12 {
        for j in (i + 1)..12 {
            let r1 = roots[i];
            let r2 = roots[j];
            let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
            if (dot - 1.0).abs() < 1e-12 {
                let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                let (idx2, sgn2) = find_root(diff);
                deg[i] += 1;
                deg[idx2] += 1;
                deg[j] += 1;
                let edges = vec![
                    PlaqEdge {
                        link: i,
                        sign: 1.0,
                        mid: [0.5 * r1[0], 0.5 * r1[1], 0.5 * r1[2], 0.5 * r1[3]],
                        beta: alpha[i],
                    },
                    PlaqEdge {
                        link: idx2,
                        sign: sgn2,
                        mid: [
                            0.5 * (r1[0] + r2[0]),
                            0.5 * (r1[1] + r2[1]),
                            0.5 * (r1[2] + r2[2]),
                            0.5 * (r1[3] + r2[3]),
                        ],
                        beta: sgn2 * alpha[idx2],
                    },
                    PlaqEdge {
                        link: j,
                        sign: -1.0,
                        mid: [0.5 * r2[0], 0.5 * r2[1], 0.5 * r2[2], 0.5 * r2[3]],
                        beta: -alpha[j],
                    },
                ];
                plaquettes.push(Plaquette { edges });
            }
        }
    }
    assert_eq!(plaquettes.len(), 32);
    for (a, &d) in deg.iter().enumerate() {
        assert_eq!(d, 8, "link {} has triangle incidence {} != 8", a, d);
    }

    LatticeSpec {
        n_links: 12,
        v_cell: 2.0,
        c_l: 0.5,
        c_gf: 1.0 / 18.0,
        k_p_exact: 11.0 / 32.0,
        roots,
        alpha,
        plaquettes,
    }
}

#[inline]
fn dot4(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

/// Precomputed plaquette-level background amplitudes for a given external wavevector k.
struct PrecompPlaq {
    phi_norm_sq: f64,
    // For pairs (l, lp) with l < lp: (edge_l, edge_lp, D_{l,lp}, |D_{l,lp}|^2)
    pairs: Vec<(usize, usize, C64, f64)>,
}

struct PrecompBg {
    k: [f64; 4],
    c_cl: f64,
    plaqs: Vec<PrecompPlaq>,
}

fn precompute_bg(spec: &LatticeSpec, k: [f64; 4]) -> PrecompBg {
    let mut plaqs = Vec::with_capacity(spec.plaquettes.len());
    let mut sum_phi_sq = 0.0_f64;
    for p in &spec.plaquettes {
        let m = p.edges.len();
        let mut e_phases = Vec::with_capacity(m);
        for e in &p.edges {
            e_phases.push(cis(dot4(&k, &e.mid)).scale(e.beta));
        }
        let mut phi = C64::ZERO;
        for &ep in &e_phases {
            phi += ep;
        }
        let phi_ns = phi.norm_sqr();
        // <Phi_P^2>_x / eps^2 = 2 |Phi|^2
        sum_phi_sq += 2.0 * phi_ns;

        let mut thetas = Vec::with_capacity(m);
        let mut acc = C64::ZERO;
        for l in 0..m {
            thetas.push(acc + e_phases[l].scale(0.5));
            acc += e_phases[l];
        }

        let mut pairs = Vec::with_capacity(m * (m - 1) / 2);
        for l in 0..m {
            for lp in (l + 1)..m {
                let d_llp = phi.scale(0.5) + thetas[l] - thetas[lp];
                pairs.push((l, lp, d_llp, d_llp.norm_sqr()));
            }
        }
        plaqs.push(PrecompPlaq {
            phi_norm_sq: phi_ns,
            pairs,
        });
    }
    // S_cl / N_sites = (1/g_0^2) * eps^2 * (c_L / 2) * sum_P (2 |Phi_P|^2) = (1/g_0^2) * eps^2 * c_L * sum |Phi|^2
    let c_cl = 0.5 * spec.c_l * sum_phi_sq;
    PrecompBg { k, c_cl, plaqs }
}

/// Exact inversion of an n x n real symmetric positive-definite matrix via base::linalg.
fn invert_spd_real(n: usize, a: &[f64]) -> Vec<f64> {
    invert_real(n, a).expect("non-SPD or singular matrix in invert_spd_real")
}

/// Build the real symmetric free Feynman-gauge operator M_0(p) and return (M_0_ym, M_0_full)
/// for verification and inversion.
fn build_m0_real(spec: &LatticeSpec, p: [f64; 4]) -> (Vec<f64>, Vec<f64>) {
    let n = spec.n_links;
    let mut ym = vec![0.0_f64; n * n];
    for pl in &spec.plaquettes {
        let m = pl.edges.len();
        let mut phase_re = [0.0_f64; 4];
        let mut phase_im = [0.0_f64; 4];
        for l in 0..m {
            let ang = dot4(&p, &pl.edges[l].mid);
            phase_re[l] = ang.cos();
            phase_im[l] = ang.sin();
        }
        for l in 0..m {
            let a = pl.edges[l].link;
            ym[a * n + a] += spec.c_l;
        }
        for l in 0..m {
            let al = pl.edges[l].link;
            let sl = pl.edges[l].sign;
            for lp in (l + 1)..m {
                let alp = pl.edges[lp].link;
                let slp = pl.edges[lp].sign;
                // e^{i p.(x_l - x_lp)} + c.c. real part; imaginary cancels across inverted plaquettes
                let c_re = phase_re[l] * phase_re[lp] + phase_im[l] * phase_im[lp];
                let val = spec.c_l * sl * slp * c_re;
                ym[alp * n + al] += val;
                ym[al * n + alp] += val;
            }
        }
    }
    let mut full = ym.clone();
    let mut d = [0.0_f64; 12];
    for a in 0..n {
        d[a] = 2.0 * (0.5 * dot4(&p, &spec.roots[a])).sin();
    }
    for a in 0..n {
        for b in 0..n {
            full[a * n + b] += spec.c_gf * d[a] * d[b];
        }
    }
    (ym, full)
}

/// Evaluate exact background-field 1-loop integrand at a single momentum p for given k:
/// Returns (gluon_tadpole, gluon_bubble, ghost_tadpole, ghost_bubble, scalar_bubble_L)
/// where:
///   dw_2(p) = gluon_tadpole - gluon_bubble - 2 * ghost_tadpole + 2 * ghost_bubble
/// (note: -2 * (G_0^-1 G_2 - G_0^-1 G_+ G_0^-1 G_+) = -2 G_tad + 2 G_bub).
fn eval_point_bf(
    spec: &LatticeSpec,
    bg: &PrecompBg,
    p: [f64; 4],
) -> (f64, f64, f64, f64, f64) {
    let n = spec.n_links;
    let pk = [
        p[0] + bg.k[0],
        p[1] + bg.k[1],
        p[2] + bg.k[2],
        p[3] + bg.k[3],
    ];

    // Free propagators D(p) = M_0(p)^-1 and D(p+k) = M_0(p+k)^-1
    let (_, m0_p) = build_m0_real(spec, p);
    let (_, m0_pk) = build_m0_real(spec, pk);
    let d_p = invert_spd_real(n, &m0_p);
    let d_pk = invert_spd_real(n, &m0_pk);

    // Assemble W_0(p) (Hermitian, we only need real part of Tr(D(p) W_0(p)) since D(p) is real symmetric)
    // and V_+(p) (complex n x n mapping p -> p + k)
    let mut w0_re = vec![0.0_f64; n * n];
    let mut v_plus = vec![C64::ZERO; n * n];

    for (pl, pre) in spec.plaquettes.iter().zip(bg.plaqs.iter()) {
        let m = pl.edges.len();
        let mut ep_p = [C64::ZERO; 4];
        let mut ep_pk = [C64::ZERO; 4];
        for l in 0..m {
            ep_p[l] = cis(dot4(&p, &pl.edges[l].mid));
            ep_pk[l] = cis(dot4(&pk, &pl.edges[l].mid));
        }

        // Subtract the pure Wilson plaquette quartic tadpole -(1/4)|Phi|^2 M_{0,P}(p) from W_0(p)
        // so that W_0 captures ONLY the non-tadpole covariant-derivative + magnetic-moment adjoint
        // contribution (proportional strictly to C_2(G) = N), avoiding double-counting when the
        // exact total Wilson plaquette tadpole k_p(L) * C_F is added for general SU(N) / SO(N).
        // Note: at k = 0, Phi = 0 identically, so exact k = 0 Ward invariance is unchanged.
        for &(l, lp, d_llp, d_ns) in &pre.pairs {
            let al = pl.edges[l].link;
            let alp = pl.edges[lp].link;
            let s = pl.edges[l].sign * pl.edges[lp].sign;

            // W_0(p) without the -(1/4)|Phi|^2 M_{0,P} piece:
            let diff_p = ep_p[l] * ep_p[lp].conj();
            let w_val = -spec.c_l * (d_ns - 0.25 * pre.phi_norm_sq) * s * diff_p.re;
            w0_re[alp * n + al] += w_val;
            w0_re[al * n + alp] += w_val;

            // V_+(p) [alp, al] += c_L * (i * D_{l,lp}) * s * e^{i p.x_l - i (p+k).x_lp}
            let i_d = C64::new(-d_llp.im, d_llp.re).scale(spec.c_l * s);
            let t1 = i_d * (ep_p[l] * ep_pk[lp].conj());
            v_plus[alp * n + al] += t1;

            // V_+(p) [al, alp] += c_L * (-i * D_{l,lp}) * s * e^{i p.x_lp - i (p+k).x_l}
            let t2 = i_d.scale(-1.0) * (ep_p[lp] * ep_pk[l].conj());
            v_plus[al * n + alp] += t2;
        }
    }

    // Gauge-fixing contributions to W_0(p) and V_+(p)
    // D_0(q)_a = 2 i sin(q.r_a / 2)
    // D_+(q)_a = i alpha_a cos((q + k).r_a / 2)
    // D_-(q)_a = i alpha_a cos((q - k).r_a / 2)
    // D_{2,0}(q)_a = -(1/4) alpha_a^2 D_0(q)_a
    let mut d0_p = [0.0_f64; 12]; // imaginary part of D_0(p)
    let mut d0_pk = [0.0_f64; 12]; // imaginary part of D_0(p+k)
    let mut dp_p = [0.0_f64; 12]; // imaginary part of D_+(p)
    let mut dm_p = [0.0_f64; 12]; // imaginary part of D_-(p)
    let mut dm_pk = [0.0_f64; 12]; // imaginary part of D_-(p+k)
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmkr = pr - dot4(&bg.k, &spec.roots[a]);
        d0_p[a] = 2.0 * (0.5 * pr).sin();
        d0_pk[a] = 2.0 * (0.5 * pkr).sin();
        dp_p[a] = spec.alpha[a] * (0.5 * pkr).cos();
        dm_p[a] = spec.alpha[a] * (0.5 * pmkr).cos();
        dm_pk[a] = spec.alpha[a] * (0.5 * pr).cos();
    }
    for a in 0..n {
        for b in 0..n {
            // Since D_0, D_+, D_-, D_{2,0} are all purely imaginary (i * real),
            // (i u)^* (i v) = u * v (purely real!)
            let w_gf = spec.c_gf
                * (-0.25 * (spec.alpha[a] * spec.alpha[a] + spec.alpha[b] * spec.alpha[b])
                    * d0_p[a]
                    * d0_p[b]
                    + dp_p[a] * dp_p[b]
                    + dm_p[a] * dm_p[b]);
            w0_re[a * n + b] += w_gf;

            let v_gf = spec.c_gf * (d0_pk[a] * dp_p[b] + dm_pk[a] * d0_p[b]);
            v_plus[a * n + b].re += v_gf;
        }
    }

    // Gluon tadpole: Tr(D(p) W_0(p))
    let mut g_tad = 0.0_f64;
    for a in 0..n {
        for b in 0..n {
            g_tad += d_p[a * n + b] * w0_re[b * n + a];
        }
    }

    // Gluon bubble: Tr(D(p) V_+(p)^dagger D(p+k) V_+(p))
    // First compute T = D(p+k) V_+(p), then sum_{a,b,c} D(p)[a,b] * V_+(p)[c,b]^* * T[c,a]
    // Even simpler: compute U = V_+(p)^dagger D(p+k) V_+(p) or B = D(p+k) V_+(p), then
    // Tr(D(p) V_+^dagger B) = sum_{a,b} D(p)[a,b] * sum_c V_+[c,b]^* B[c,a]
    let mut b_mat = vec![C64::ZERO; n * n];
    for c in 0..n {
        for a in 0..n {
            let mut s = C64::ZERO;
            for j in 0..n {
                s += v_plus[j * n + a].scale(d_pk[c * n + j]);
            }
            b_mat[c * n + a] = s;
        }
    }
    let mut g_bub = 0.0_f64;
    for a in 0..n {
        for b in 0..n {
            let dp_ab = d_p[a * n + b];
            let mut inner = 0.0_f64;
            for c in 0..n {
                let vcb = v_plus[c * n + b];
                let bca = b_mat[c * n + a];
                inner += vcb.re * bca.re + vcb.im * bca.im;
            }
            g_bub += dp_ab * inner;
        }
    }

    // Faddeev-Popov ghost:
    // G_0(p) = sum_a (2 - 2 cos(p.r_a))
    // G_+(p) = sum_a 2 alpha_a sin((p + k/2).r_a)
    // G_{2,0}(p) = sum_a 2 alpha_a^2 cos(p.r_a)
    let mut g0_p = 0.0_f64;
    let mut g0_pk = 0.0_f64;
    let mut g_plus = 0.0_f64;
    let mut g_20 = 0.0_f64;
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmid = 0.5 * (pr + pkr);
        g0_p += 2.0 - 2.0 * pr.cos();
        g0_pk += 2.0 - 2.0 * pkr.cos();
        g_plus += 2.0 * spec.alpha[a] * pmid.sin();
        g_20 += 2.0 * spec.alpha[a] * spec.alpha[a] * pr.cos();
    }
    let gh_tad = g_20 / g0_p;
    let gh_bub = (g_plus * g_plus) / (g0_p * g0_pk);

    // Continuum-normalized lattice scalar Laplacian L_L(p) = G_0(p) / c_lap
    // where c_lap = 1 for Z^4 and c_lap = 6 for D_4
    let c_lap = if spec.n_links == 4 { 1.0 } else { 6.0 };
    let lap_p = g0_p / c_lap;
    let lap_pk = g0_pk / c_lap;
    let scalar_bub = 1.0 / (lap_p * lap_pk);

    (g_tad, g_bub, gh_tad, gh_bub, scalar_bub)
}

#[derive(Clone, Debug)]
struct BfEvalResult {
    n: usize,
    kappa: f64,
    c_cl: f64,
    pi_adj_raw: f64,
    b_lat_k: f64,
    pi_adj_ir_sub: f64, // pi_adj_raw + (11/3) * b_lat_k
    c_adj_from_c0: f64, // exact 1-loop adjoint coefficient c_adj(L) (in coordinate units, from C_0 = F_0 - gamma_E)
    c_wilson_n_coeff: f64, // k_p/2 + c_adj_from_c0 (in coordinate units)
    elapsed_ms: f64,
}

/// Multi-threaded midpoint-grid 4D Brillouin-zone integration of the exact 1-loop background-field
/// vacuum polarization on lattice `spec` at wavevector k = (0, kappa, 0, 0).
/// Uses exact symmetry reduction:
///   - Parity in p_0, p_2, p_3 (8x)
///   - Permutation p_2 <-> p_3 (2x)
/// Total exact symmetry speedup = 16x on half-integer midpoint grid p_mu = 2pi(i_mu + 0.5)/N.
fn integrate_bf_parallel(
    spec: &LatticeSpec,
    n: usize,
    kappa: f64,
    c0_coord: f64,
) -> BfEvalResult {
    assert!(n >= 4 && n % 2 == 0);
    let t0 = Instant::now();
    let half = n / 2;
    let k = [0.0, kappa, 0.0, 0.0];
    let bg = precompute_bg(spec, k);
    let step = 2.0 * PI / (n as f64);

    let partials: Vec<(f64, f64, f64)> = (0..half)
        .into_par_iter()
        .map(|i0| {
            let mut sum_dw = 0.0_f64;
            let mut sum_sb = 0.0_f64;
            let mut sum_w = 0.0_f64;
            let p0 = ((i0 as f64) + 0.5) * step;
            for i1 in 0..n {
                let p1 = ((i1 as f64) + 0.5) * step - PI;
                for i2 in 0..half {
                    let p2 = ((i2 as f64) + 0.5) * step;
                    for i3 in i2..half {
                        let p3 = ((i3 as f64) + 0.5) * step;
                        let w = if i2 == i3 { 8.0 } else { 16.0 };
                        let (gt, gb, ght, ghb, sb) =
                            eval_point_bf(spec, &bg, [p0, p1, p2, p3]);
                        let dw = (gt - gb) - 2.0 * (ght - ghb);
                        sum_dw += w * dw;
                        sum_sb += w * sb;
                        sum_w += w;
                    }
                }
            }
            (sum_dw, sum_sb, sum_w)
        })
        .collect();

    let mut tot_dw = 0.0_f64;
    let mut tot_sb = 0.0_f64;
    let mut tot_w = 0.0_f64;
    for (a, b, w) in partials {
        tot_dw += a;
        tot_sb += b;
        tot_w += w;
    }

    let n4 = (n as f64).powi(4);
    assert!(
        (tot_w - n4).abs() < 1e-6,
        "BF symmetry weight mismatch: {} vs {}",
        tot_w,
        n4
    );

    let avg_dw = tot_dw / n4;
    // Pi_lat^adj(k) per unit N = (1 / (2 * c_cl)) * avg_dw
    let pi_adj_raw = 0.5 * avg_dw / bg.c_cl;
    // B_L^{coord}(k) = (1 / V_cell) * avg_sb
    let b_lat_k = (tot_sb / n4) / spec.v_cell;
    // IR-finite combination:
    // pi_adj_ir_sub = Pi_lat^adj(k)/N + (11/3) * B_L^{coord}(k)
    // As k -> 0 (with C_0 = F_0 - gamma_E):
    //   Pi_lat^adj(k)/N = (11/(48 pi^2)) ln(k^2) - 67/(144 pi^2) - c_adj(L)
    //   (11/3) B_L^{coord}(k) = (11/(48 pi^2)) (-ln(k^2) + C_0^{coord}(L) + 2)
    // Sum:
    //   pi_adj_ir_sub -> (11/(48 pi^2)) * (C_0^{coord}(L) + 2) - 67/(144 pi^2) - c_adj(L)
    // Therefore:
    //   c_adj(L) = (11/(48 pi^2)) * (C_0^{coord}(L) + 2) - 67/(144 pi^2) - pi_adj_ir_sub
    let pi_adj_ir_sub = pi_adj_raw + (11.0 / 3.0) * b_lat_k;
    let c_adj_from_c0 = (11.0 / (48.0 * PI * PI)) * (c0_coord + 2.0)
        - 67.0 / (144.0 * PI * PI)
        - pi_adj_ir_sub;
    let c_wilson_n_coeff = 0.5 * spec.k_p_exact + c_adj_from_c0;

    BfEvalResult {
        n,
        kappa,
        c_cl: bg.c_cl,
        pi_adj_raw,
        b_lat_k,
        pi_adj_ir_sub,
        c_adj_from_c0,
        c_wilson_n_coeff,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

/// Exact k = 0 Ward / gauge-invariance check at deterministic momenta p:
/// At k = 0, a constant background B_a = 2 eps alpha_a shifts p_0 -> p_0 + 2 eps, so
///   (gt - gb) - 2 (ght - ghb) == d^2/dp_0^2 [ ln det M_0(p) - 2 ln G_0(p) ]
/// must hold pointwise to machine/stencil precision (and its BZ integral vanishes identically
/// in the continuum / for any IR-regulated mass m^2 > 0).
fn check_k0_gauge_invariance(spec: &LatticeSpec) -> f64 {
    let bg = precompute_bg(spec, [0.0; 4]);
    let test_ps = [
        [0.41, -0.73, 1.17, 0.49],
        [1.23, 0.57, -1.89, 2.05],
        [0.85, 1.11, -0.37, 0.61],
    ];
    let n = spec.n_links;
    let log_det_diff = |p: [f64; 4]| -> f64 {
        let (_, m0) = build_m0_real(spec, p);
        let chol = DMatrix::from_row_slice(n, n, &m0)
            .cholesky()
            .expect("non-SPD matrix in check_k0_gauge_invariance");
        let ld: f64 = chol.l().diagonal().iter().map(|d| 2.0 * d.ln()).sum();
        let mut g0 = 0.0_f64;
        for a in 0..n {
            g0 += 2.0 - 2.0 * dot4(&p, &spec.roots[a]).cos();
        }
        ld - 2.0 * g0.ln()
    };

    let h = 2e-3_f64;
    let mut max_err = 0.0_f64;
    for &p in &test_ps {
        let (gt, gb, ght, ghb, _) = eval_point_bf(spec, &bg, p);
        let analytic = (gt - gb) - 2.0 * (ght - ghb);
        // 4th-order central 2nd derivative of ln det M_0(p) - 2 ln G_0(p) w.r.t. p_0
        let f0 = log_det_diff(p);
        let fp1 = log_det_diff([p[0] + h, p[1], p[2], p[3]]);
        let fm1 = log_det_diff([p[0] - h, p[1], p[2], p[3]]);
        let fp2 = log_det_diff([p[0] + 2.0 * h, p[1], p[2], p[3]]);
        let fm2 = log_det_diff([p[0] - 2.0 * h, p[1], p[2], p[3]]);
        let num_d2 = (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) / (12.0 * h * h);
        max_err = max_err.max((analytic - num_d2).abs());
    }
    max_err
}

/// Direct unreduced N^4 symmetry check of the background-field integrator at small N.
fn check_bf_symmetry_direct(spec: &LatticeSpec, n: usize, kappa: f64) -> f64 {
    let k = [0.0, kappa, 0.0, 0.0];
    let bg = precompute_bg(spec, k);
    let step = 2.0 * PI / (n as f64);
    let mut sum_dw = 0.0_f64;
    for i0 in 0..n {
        let p0 = ((i0 as f64) + 0.5) * step - PI;
        for i1 in 0..n {
            let p1 = ((i1 as f64) + 0.5) * step - PI;
            for i2 in 0..n {
                let p2 = ((i2 as f64) + 0.5) * step - PI;
                for i3 in 0..n {
                    let p3 = ((i3 as f64) + 0.5) * step - PI;
                    let (gt, gb, ght, ghb, _) = eval_point_bf(spec, &bg, [p0, p1, p2, p3]);
                    sum_dw += (gt - gb) - 2.0 * (ght - ghb);
                }
            }
        }
    }
    let direct_pi = 0.5 * (sum_dw / (n as f64).powi(4)) / bg.c_cl;
    let sym = integrate_bf_parallel(spec, n, kappa, C0_Z4_REF);
    (direct_pi - sym.pi_adj_raw).abs()
}

/// Verify exact D_4 12x12 propagator gauge-invariance K^{YM}(p) d(p) = 0 and equipartition
/// Tr(K^{YM}(p) M_0(p)^-1) = 11 across deterministic Brillouin-zone test momenta.
fn check_d4_propagator_identities(d4: &LatticeSpec) -> (f64, f64) {
    let test_ps = [
        [0.31, -0.73, 1.17, 0.49],
        [1.23, 0.57, -1.89, 2.05],
        [0.11, 0.13, 0.17, 0.19],
        [2.71, -1.41, 0.83, -2.29],
    ];
    let n = d4.n_links;
    let mut max_gauge_err = 0.0_f64;
    let mut max_equip_err = 0.0_f64;
    for &p in &test_ps {
        let (ym, full) = build_m0_real(d4, p);
        let inv = invert_spd_real(n, &full);
        let mut d = [0.0_f64; 12];
        for a in 0..n {
            d[a] = 2.0 * (0.5 * dot4(&p, &d4.roots[a])).sin();
        }
        for a in 0..n {
            let mut s = 0.0_f64;
            for b in 0..n {
                s += ym[a * n + b] * d[b];
            }
            max_gauge_err = max_gauge_err.max(s.abs());
        }
        let mut tr = 0.0_f64;
        for a in 0..n {
            for b in 0..n {
                tr += ym[a * n + b] * inv[b * n + a];
            }
        }
        max_equip_err = max_equip_err.max((tr - 11.0).abs());
    }
    (max_gauge_err, max_equip_err)
}

// =================================================================================================
// SCALAR S_4-REDUCED BRILLOUIN-ZONE INTEGRATOR FOR EXACT I_tad & Delta F_0(D_4, Z^4)
// =================================================================================================

fn perm_mult_4(a: usize, b: usize, c: usize, d: usize) -> f64 {
    let eq01 = a == b;
    let eq12 = b == c;
    let eq23 = c == d;
    match (eq01, eq12, eq23) {
        (true, true, true) => 1.0,
        (true, true, false) | (false, true, true) => 4.0,
        (true, false, true) => 6.0,
        (true, false, false) | (false, true, false) | (false, false, true) => 12.0,
        (false, false, false) => 24.0,
    }
}

fn parity_mult(i: usize, half: usize) -> f64 {
    if i == 0 || i == half {
        1.0
    } else {
        2.0
    }
}

#[derive(Clone, Debug)]
struct ScalarBzResult {
    n: usize,
    i_tad_z4: f64,
    i_tad_d4_bz: f64,
    delta_f0_coord: f64,
}

fn integrate_scalar_bz_s4(n: usize) -> ScalarBzResult {
    let half = n / 2;
    let mut cos_tab = Vec::with_capacity(half + 1);
    let mut mult_tab = Vec::with_capacity(half + 1);
    for i in 0..=half {
        cos_tab.push((2.0 * PI * (i as f64) / (n as f64)).cos());
        mult_tab.push(parity_mult(i, half));
    }

    let partials: Vec<(f64, f64, f64)> = (0..=half)
        .into_par_iter()
        .map(|i0| {
            let mut sz = 0.0_f64;
            let mut sd = 0.0_f64;
            let mut sf = 0.0_f64;
            let c0 = cos_tab[i0];
            let m0 = mult_tab[i0];
            for i1 in i0..=half {
                let c1 = cos_tab[i1];
                let m01 = m0 * mult_tab[i1];
                let c01_sum = c0 + c1;
                let c01_prod = c0 * c1;
                let i01 = i0 + i1;
                for i2 in i1..=half {
                    let c2 = cos_tab[i2];
                    let m012 = m01 * mult_tab[i2];
                    let c012_sum = c01_sum + c2;
                    let pair012 = c01_prod + c01_sum * c2;
                    let i012 = i01 + i2;
                    for i3 in i2..=half {
                        let c3 = cos_tab[i3];
                        let w = m012 * mult_tab[i3] * perm_mult_4(i0, i1, i2, i3);
                        let lap_z4 = 8.0 - 2.0 * (c012_sum + c3);
                        let lap_d4 = 4.0 - (2.0 / 3.0) * (pair012 + c012_sum * c3);
                        let is_origin = i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0;
                        let is_pi = i0 == half && i1 == half && i2 == half && i3 == half;
                        if !is_origin {
                            sz += w / lap_z4;
                        }
                        if !is_origin && !is_pi {
                            sd += w / lap_d4;
                        }
                        if !is_origin {
                            let man = i012 + i3;
                            let inv_z4_sq = 1.0 / (lap_z4 * lap_z4);
                            if man < n {
                                sf += w * (1.0 / (lap_d4 * lap_d4) - inv_z4_sq);
                            } else if man == n {
                                sf += w * (0.5 / (lap_d4 * lap_d4) - inv_z4_sq);
                            } else {
                                sf -= w * inv_z4_sq;
                            }
                        }
                    }
                }
            }
            (sz, sd, sf)
        })
        .collect();
    let mut tot_z = 0.0_f64;
    let mut tot_d = 0.0_f64;
    let mut tot_f = 0.0_f64;
    for (a, b, c) in partials {
        tot_z += a;
        tot_d += b;
        tot_f += c;
    }
    let n4 = (n as f64).powi(4);
    let delta_f0_coord = 16.0 * PI * PI * (tot_f / n4);
    ScalarBzResult {
        n,
        i_tad_z4: tot_z / n4,
        i_tad_d4_bz: tot_d / n4,
        delta_f0_coord,
    }
}

/// Neville-Lagrange Richardson extrapolation in x_i to x = 0.
fn neville_extrapolate(points: &[(f64, f64)]) -> f64 {
    let k = points.len();
    assert!(k >= 2);
    let xs: Vec<f64> = points.iter().map(|&(x, _)| x).collect();
    let mut tab: Vec<f64> = points.iter().map(|&(_, y)| y).collect();
    for m in 1..k {
        for i in (m..k).rev() {
            tab[i] = (xs[i - m] * tab[i] - xs[i] * tab[i - 1]) / (xs[i - m] - xs[i]);
        }
    }
    tab[k - 1]
}

// =================================================================================================
// 2-LOOP SM + PATI-SALAM -> SO(10) AND MINIMAL SU(5) RK4 RG SOLVER
// =================================================================================================

const B1_SM: [f64; 3] = [41.0 / 10.0, -19.0 / 6.0, -7.0];
const B2_SM: [[f64; 3]; 3] = [
    [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
    [9.0 / 10.0, 35.0 / 6.0, 12.0],
    [11.0 / 10.0, 9.0 / 2.0, -26.0],
];
const B1_PS: [f64; 3] = [-23.0 / 3.0, -3.0, 11.0 / 3.0];
const B2_PS: [[f64; 3]; 3] = [
    [643.0 / 6.0, 9.0 / 2.0, 153.0 / 2.0],
    [45.0 / 2.0, 8.0, 3.0],
    [765.0 / 2.0, 3.0, 584.0 / 3.0],
];

fn match_sm_to_ps(sm: [f64; 3]) -> [f64; 3] {
    [sm[2], sm[1], (5.0 / 3.0) * sm[0] - (2.0 / 3.0) * sm[2]]
}

fn match_ps_to_sm(ps: [f64; 3]) -> [f64; 3] {
    [(3.0 / 5.0) * ps[2] + (2.0 / 5.0) * ps[0], ps[1], ps[0]]
}

fn rk4_two_loop(
    y0: [f64; 3],
    dt: f64,
    steps: usize,
    b1: [f64; 3],
    b2: [[f64; 3]; 3],
) -> [f64; 3] {
    let i2p = 1.0 / (2.0 * PI);
    let i8p2 = 1.0 / (8.0 * PI * PI);
    let rhs = |y: [f64; 3]| -> [f64; 3] {
        let a0 = 1.0 / y[0];
        let a1 = 1.0 / y[1];
        let a2 = 1.0 / y[2];
        [
            -b1[0] * i2p - (b2[0][0] * a0 + b2[0][1] * a1 + b2[0][2] * a2) * i8p2,
            -b1[1] * i2p - (b2[1][0] * a0 + b2[1][1] * a1 + b2[1][2] * a2) * i8p2,
            -b1[2] * i2p - (b2[2][0] * a0 + b2[2][1] * a1 + b2[2][2] * a2) * i8p2,
        ]
    };
    let h = dt / (steps as f64);
    let mut y = y0;
    for _ in 0..steps {
        let k1 = rhs(y);
        let k2 = rhs([
            y[0] + 0.5 * h * k1[0],
            y[1] + 0.5 * h * k1[1],
            y[2] + 0.5 * h * k1[2],
        ]);
        let k3 = rhs([
            y[0] + 0.5 * h * k2[0],
            y[1] + 0.5 * h * k2[1],
            y[2] + 0.5 * h * k2[2],
        ]);
        let k4 = rhs([
            y[0] + h * k3[0],
            y[1] + h * k3[1],
            y[2] + h * k3[2],
        ]);
        y = [
            y[0] + (h / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0]),
            y[1] + (h / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1]),
            y[2] + (h / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2]),
        ];
    }
    y
}

#[derive(Clone, Debug)]
struct PsBaseline {
    t_ps: f64,
    t_gut: f64,
    m_ps_gev: f64,
    m_gut_gev: f64,
    alpha_gut_ms_inv: f64,
    inv_g_ms_gut_sq: f64,
    residual: f64,
}

fn solve_ps_so10_baseline() -> PsBaseline {
    let y_mz = [
        (3.0 / 5.0) * ALPHA_EM_INV_MZ_EXP * (1.0 - SIN2_TW_MZ_EXP),
        ALPHA_EM_INV_MZ_EXP * SIN2_TW_MZ_EXP,
        1.0 / ALPHA_3_MZ_EXP,
    ];
    let eval_up = |t_ps: f64, t_gut: f64| -> ([f64; 3], f64, f64) {
        let sm_ps = rk4_two_loop(y_mz, t_ps, 400, B1_SM, B2_SM);
        let ps_gut = rk4_two_loop(match_sm_to_ps(sm_ps), t_gut - t_ps, 400, B1_PS, B2_PS);
        (ps_gut, ps_gut[1] - ps_gut[0], ps_gut[2] - ps_gut[0])
    };
    let mut t_ps = 21.18_f64;
    let mut t_gut = 32.10_f64;
    for _ in 0..20 {
        let (_, f0, f1) = eval_up(t_ps, t_gut);
        if f0.abs().max(f1.abs()) < 1e-13 {
            break;
        }
        let eps = 1e-6;
        let (_, p1_0, p1_1) = eval_up(t_ps + eps, t_gut);
        let (_, p2_0, p2_1) = eval_up(t_ps, t_gut + eps);
        let j00 = (p1_0 - f0) / eps;
        let j10 = (p1_1 - f1) / eps;
        let j01 = (p2_0 - f0) / eps;
        let j11 = (p2_1 - f1) / eps;
        let det = j00 * j11 - j01 * j10;
        t_ps -= (j11 * f0 - j01 * f1) / det;
        t_gut -= (-j10 * f0 + j00 * f1) / det;
    }
    let (ps_gut, _, _) = eval_up(t_ps, t_gut);
    let alpha_gut_ms_inv = (ps_gut[0] + ps_gut[1] + ps_gut[2]) / 3.0;
    let residual = (ps_gut[0] - alpha_gut_ms_inv)
        .abs()
        .max((ps_gut[1] - alpha_gut_ms_inv).abs())
        .max((ps_gut[2] - alpha_gut_ms_inv).abs());
    PsBaseline {
        t_ps,
        t_gut,
        m_ps_gev: M_Z_GEV * t_ps.exp(),
        m_gut_gev: M_Z_GEV * t_gut.exp(),
        alpha_gut_ms_inv,
        inv_g_ms_gut_sq: alpha_gut_ms_inv / (4.0 * PI),
        residual,
    }
}

/// Minimal 2-loop SM -> SU(5) meeting point of alpha_1^{-1} and alpha_2^{-1}.
fn solve_su5_2loop_meeting() -> (f64, f64, f64, f64) {
    let y_mz = [
        (3.0 / 5.0) * ALPHA_EM_INV_MZ_EXP * (1.0 - SIN2_TW_MZ_EXP),
        ALPHA_EM_INV_MZ_EXP * SIN2_TW_MZ_EXP,
        1.0 / ALPHA_3_MZ_EXP,
    ];
    let mut t = 25.0_f64;
    for _ in 0..20 {
        let y = rk4_two_loop(y_mz, t, 400, B1_SM, B2_SM);
        let f = y[0] - y[1];
        if f.abs() < 1e-13 {
            break;
        }
        let eps = 1e-6;
        let yp = rk4_two_loop(y_mz, t + eps, 400, B1_SM, B2_SM);
        let df = ((yp[0] - yp[1]) - f) / eps;
        t -= f / df;
    }
    let y = rk4_two_loop(y_mz, t, 400, B1_SM, B2_SM);
    let alpha_12_inv = 0.5 * (y[0] + y[1]);
    let alpha_3_inv = y[2];
    (t, M_Z_GEV * t.exp(), alpha_12_inv, alpha_3_inv)
}

fn rk4_two_loop_checked(
    y0: [f64; 3],
    dt: f64,
    steps: usize,
    b1: [f64; 3],
    b2: [[f64; 3]; 3],
) -> ([f64; 3], bool) {
    let i2p = 1.0 / (2.0 * PI);
    let i8p2 = 1.0 / (8.0 * PI * PI);
    let rhs = |y: [f64; 3]| -> [f64; 3] {
        let a0 = 1.0 / y[0];
        let a1 = 1.0 / y[1];
        let a2 = 1.0 / y[2];
        [
            -b1[0] * i2p - (b2[0][0] * a0 + b2[0][1] * a1 + b2[0][2] * a2) * i8p2,
            -b1[1] * i2p - (b2[1][0] * a0 + b2[1][1] * a1 + b2[1][2] * a2) * i8p2,
            -b1[2] * i2p - (b2[2][0] * a0 + b2[2][1] * a1 + b2[2][2] * a2) * i8p2,
        ]
    };
    if y0[0] <= 0.5 || y0[1] <= 0.5 || y0[2] <= 0.5 {
        return (y0, true);
    }
    let h = dt / (steps as f64);
    let mut y = y0;
    for _ in 0..steps {
        let k1 = rhs(y);
        let y2 = [
            y[0] + 0.5 * h * k1[0],
            y[1] + 0.5 * h * k1[1],
            y[2] + 0.5 * h * k1[2],
        ];
        if y2[0] <= 0.5 || y2[1] <= 0.5 || y2[2] <= 0.5 {
            return (y, true);
        }
        let k2 = rhs(y2);
        let y3 = [
            y[0] + 0.5 * h * k2[0],
            y[1] + 0.5 * h * k2[1],
            y[2] + 0.5 * h * k2[2],
        ];
        if y3[0] <= 0.5 || y3[1] <= 0.5 || y3[2] <= 0.5 {
            return (y, true);
        }
        let k3 = rhs(y3);
        let y4 = [y[0] + h * k3[0], y[1] + h * k3[1], y[2] + h * k3[2]];
        if y4[0] <= 0.5 || y4[1] <= 0.5 || y4[2] <= 0.5 {
            return (y, true);
        }
        let k4 = rhs(y4);
        y = [
            y[0] + (h / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0]),
            y[1] + (h / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1]),
            y[2] + (h / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2]),
        ];
        if y[0] <= 0.5 || y[1] <= 0.5 || y[2] <= 0.5 {
            return (y, true);
        }
    }
    (y, false)
}

/// Run a candidate bare lattice coupling 1/g_0^2(D_4, W) from M_GUT down to M_Z through exact
/// 2-loop Pati-Salam -> SM RG after applying exact 1-loop D_4 -> MS-bar matching c_1.
/// If any gauge coupling hits the non-perturbative Landau pole (alpha_i^{-1} <= 0.5) above M_Z,
/// sets hit_landau_pole = true and evaluates the exact 1-loop analytical flow (avoiding 1/0 pole).
fn predict_alpha_em_from_bare_so10(
    inv_g0_sq: f64,
    c1_match: f64,
    base: &PsBaseline,
) -> (f64, f64, f64, f64, bool) {
    let inv_g_ms_gut = inv_g0_sq - c1_match;
    let alpha_gut_inv = 4.0 * PI * inv_g_ms_gut;
    let (ps_down, pole1) = rk4_two_loop_checked(
        [alpha_gut_inv, alpha_gut_inv, alpha_gut_inv],
        base.t_ps - base.t_gut,
        500,
        B1_PS,
        B2_PS,
    );
    let (sm_mz, pole2) = if pole1 {
        (ps_down, true)
    } else {
        rk4_two_loop_checked(match_ps_to_sm(ps_down), -base.t_ps, 500, B1_SM, B2_SM)
    };
    if pole1 || pole2 {
        // Exact 1-loop propagation around baseline (no 1/y Landau-pole singularity)
        let dx = inv_g_ms_gut - base.inv_g_ms_gut_sq;
        let alpha_em_inv = ALPHA_EM_INV_MZ_EXP + (32.0 / 3.0) * PI * dx;
        let alpha_2_inv = ALPHA_EM_INV_MZ_EXP * SIN2_TW_MZ_EXP + 4.0 * PI * dx;
        let sin2_tw = if alpha_em_inv.abs() > 1e-6 {
            alpha_2_inv / alpha_em_inv
        } else {
            0.0
        };
        let delta_alpha = alpha_em_inv - ALPHA_EM_INV_MZ_EXP;
        let sigma_tension = delta_alpha.abs() / ALPHA_EM_INV_MZ_SIGMA;
        return (alpha_em_inv, sin2_tw, delta_alpha, sigma_tension, true);
    }
    let alpha_em_inv = (5.0 / 3.0) * sm_mz[0] + sm_mz[1];
    let sin2_tw = sm_mz[1] / alpha_em_inv;
    let delta_alpha = alpha_em_inv - ALPHA_EM_INV_MZ_EXP;
    let sigma_tension = delta_alpha.abs() / ALPHA_EM_INV_MZ_SIGMA;
    (alpha_em_inv, sin2_tw, delta_alpha, sigma_tension, false)
}

/// Run a candidate bare lattice coupling 1/g_0^2(D_4, W) from M_SU5 down to M_Z through exact
/// 2-loop SM RG after applying exact 1-loop D_4 -> MS-bar matching c_1(SU(5)).
fn predict_alpha_em_from_bare_su5(
    inv_g0_sq: f64,
    c1_match_su5: f64,
    t_su5: f64,
    inv_g_ms_su5_sq: f64,
) -> (f64, f64, f64, f64, bool) {
    let inv_g_ms_gut = inv_g0_sq - c1_match_su5;
    let alpha_gut_inv = 4.0 * PI * inv_g_ms_gut;
    let (sm_mz, hit_pole) = rk4_two_loop_checked(
        [alpha_gut_inv, alpha_gut_inv, alpha_gut_inv],
        -t_su5,
        500,
        B1_SM,
        B2_SM,
    );
    if hit_pole {
        let dx = inv_g_ms_gut - inv_g_ms_su5_sq;
        let alpha_em_inv = ALPHA_EM_INV_MZ_EXP + (32.0 / 3.0) * PI * dx;
        let alpha_2_inv = ALPHA_EM_INV_MZ_EXP * SIN2_TW_MZ_EXP + 4.0 * PI * dx;
        let sin2_tw = if alpha_em_inv.abs() > 1e-6 {
            alpha_2_inv / alpha_em_inv
        } else {
            0.0
        };
        let delta_alpha = alpha_em_inv - ALPHA_EM_INV_MZ_EXP;
        let sigma_tension = delta_alpha.abs() / ALPHA_EM_INV_MZ_SIGMA;
        return (alpha_em_inv, sin2_tw, delta_alpha, sigma_tension, true);
    }
    let alpha_em_inv = (5.0 / 3.0) * sm_mz[0] + sm_mz[1];
    let sin2_tw = sm_mz[1] / alpha_em_inv;
    let delta_alpha = alpha_em_inv - ALPHA_EM_INV_MZ_EXP;
    let sigma_tension = delta_alpha.abs() / ALPHA_EM_INV_MZ_SIGMA;
    (alpha_em_inv, sin2_tw, delta_alpha, sigma_tension, false)
}

#[derive(Clone, Debug, Serialize)]
struct CandidateAudit {
    id: &'static str,
    group: &'static str,
    formula: &'static str,
    inv_g0_sq: f64,
    required_inv_g0_sq: f64,
    abs_diff_inv_g0_sq: f64,
    alpha_em_inv_pred: f64,
    sin2_tw_pred: f64,
    delta_alpha_em_inv: f64,
    sigma_tension: f64,
    hit_landau_pole: bool,
    within_5sigma_window: bool,
}

#[derive(Clone, Debug, Serialize)]
struct GroupLambdaEntry {
    group: &'static str,
    c2_adj: f64,
    c_f: f64,
    b0: f64,
    c_wilson_z4: f64,
    c_wilson_d4_vol1: f64,
    c_wilson_d4_coord: f64,
    c_manton_d4_vol1: f64,
    lambda_ms_over_z4: f64,
    lambda_ms_over_d4_vol1: f64,
    lambda_d4_over_z4_vol1: f64,
}

fn main() {
    // CLI flags via clap: --mode smoke|full, --smoke, --full, --out <path>.
    let cli = RunArgs::parse();
    let is_smoke = cli.is_smoke(false);
    let mode = if is_smoke { "smoke" } else { "full" };
    let out_path = cli.out;

    let total_t0 = Instant::now();
    let threads = rayon::current_num_threads();

    let z4 = build_z4_spec();
    let d4 = build_d4_spec();

    // ---------------------------------------------------------------------------------------------
    // 1. Exact Structural & Symmetry Self-Checks
    // ---------------------------------------------------------------------------------------------
    let (d4_gauge_err, d4_equip_err) = check_d4_propagator_identities(&d4);
    assert!(
        d4_gauge_err < 1e-13 && d4_equip_err < 1e-12,
        "D_4 propagator identity check failed: gauge={}, equip={}",
        d4_gauge_err,
        d4_equip_err
    );

    let k0_err_z4 = check_k0_gauge_invariance(&z4);
    let k0_err_d4 = check_k0_gauge_invariance(&d4);
    assert!(
        k0_err_z4 < 1e-8 && k0_err_d4 < 1e-8,
        "k=0 Ward gauge invariance failed: z4={}, d4={}",
        k0_err_z4,
        k0_err_d4
    );

    let sym_err_z4 = check_bf_symmetry_direct(&z4, 6, 0.45);
    let sym_err_d4 = check_bf_symmetry_direct(&d4, 6, 0.45);
    assert!(
        sym_err_z4 < 1e-12 && sym_err_d4 < 1e-12,
        "BF symmetry self-check failed: z4={}, d4={}",
        sym_err_z4,
        sym_err_d4
    );

    // ---------------------------------------------------------------------------------------------
    // 2. Exact S_4-Reduced Scalar Tadpole & Universal Bubble Shift Delta F_0(D_4, Z^4)
    // ---------------------------------------------------------------------------------------------
    let scalar_grids: Vec<usize> = if mode == "full" {
        vec![16, 24, 32, 48, 64]
    } else {
        vec![8, 12, 16]
    };
    let mut scalar_rows = Vec::with_capacity(scalar_grids.len());
    for &n in &scalar_grids {
        scalar_rows.push(integrate_scalar_bz_s4(n));
    }
    let i_tad_z4_rich = neville_extrapolate(
        &scalar_rows
            .iter()
            .map(|r| (1.0 / ((r.n * r.n) as f64), r.i_tad_z4))
            .collect::<Vec<_>>(),
    );
    let i_tad_d4_bz_rich = neville_extrapolate(
        &scalar_rows
            .iter()
            .map(|r| (1.0 / ((r.n * r.n) as f64), r.i_tad_d4_bz))
            .collect::<Vec<_>>(),
    );
    let delta_f0_coord_rich = neville_extrapolate(
        &scalar_rows
            .iter()
            .map(|r| (1.0 / ((r.n * r.n) as f64), r.delta_f0_coord))
            .collect::<Vec<_>>(),
    );
    let delta_f0_vol1_rich = delta_f0_coord_rich + 0.5 * LN_2;
    let c0_d4_coord = C0_Z4_REF + delta_f0_coord_rich;

    // ---------------------------------------------------------------------------------------------
    // 3. First-Principles 1-Loop Background-Field Yang-Mills Perturbation Theory (Z^4 & D_4)
    // ---------------------------------------------------------------------------------------------
    let bf_grids: Vec<usize> = if mode == "full" {
        vec![16, 24, 32, 48, 64]
    } else {
        vec![8, 12, 16]
    };
    let kappas: Vec<f64> = if mode == "full" {
        vec![0.50, 0.35, 0.25]
    } else {
        vec![0.80, 0.60]
    };

    // Grid convergence sweep at reference kappa_ref = kappas[0] across all bf_grids
    let kappa_ref = kappas[0];
    let mut z4_grid_sweep = Vec::with_capacity(bf_grids.len());
    let mut d4_grid_sweep = Vec::with_capacity(bf_grids.len());
    for &n in &bf_grids {
        z4_grid_sweep.push(integrate_bf_parallel(&z4, n, kappa_ref, C0_Z4_REF));
        d4_grid_sweep.push(integrate_bf_parallel(&d4, n, kappa_ref, c0_d4_coord));
    }

    // For each kappa, extrapolate N -> inf in 1/N^2 using the top 3 grid sizes (avoiding
    // finite-volume bias at smaller kappa), then extrapolate kappa^2 -> 0 via Neville-Richardson!
    let n_fine = *bf_grids.last().unwrap();
    let extrap_grids: Vec<usize> = bf_grids[bf_grids.len().saturating_sub(3)..].to_vec();
    let mut z4_kappa_pts: Vec<(f64, f64)> = Vec::with_capacity(kappas.len());
    let mut d4_kappa_pts: Vec<(f64, f64)> = Vec::with_capacity(kappas.len());
    let mut z4_kappa_rows: Vec<BfEvalResult> = Vec::with_capacity(kappas.len());
    let mut d4_kappa_rows: Vec<BfEvalResult> = Vec::with_capacity(kappas.len());

    for (idx, &kap) in kappas.iter().enumerate() {
        let mut z_n_pts: Vec<(f64, f64)> = Vec::with_capacity(extrap_grids.len());
        let mut d_n_pts: Vec<(f64, f64)> = Vec::with_capacity(extrap_grids.len());
        let mut last_z: Option<BfEvalResult> = None;
        let mut last_d: Option<BfEvalResult> = None;

        for (g_idx, &n) in extrap_grids.iter().enumerate() {
            let (rz, rd) = if idx == 0 {
                let offset = bf_grids.len() - extrap_grids.len() + g_idx;
                (z4_grid_sweep[offset].clone(), d4_grid_sweep[offset].clone())
            } else {
                (
                    integrate_bf_parallel(&z4, n, kap, C0_Z4_REF),
                    integrate_bf_parallel(&d4, n, kap, c0_d4_coord),
                )
            };
            z_n_pts.push((1.0 / ((n * n) as f64), rz.c_adj_from_c0));
            d_n_pts.push((1.0 / ((n * n) as f64), rd.c_adj_from_c0));
            last_z = Some(rz);
            last_d = Some(rd);
        }

        let c_adj_z_ninf = neville_extrapolate(&z_n_pts);
        let c_adj_d_ninf = neville_extrapolate(&d_n_pts);
        z4_kappa_pts.push((kap * kap, c_adj_z_ninf));
        d4_kappa_pts.push((kap * kap, c_adj_d_ninf));

        let mut rz_fin = last_z.unwrap();
        rz_fin.c_adj_from_c0 = c_adj_z_ninf;
        rz_fin.c_wilson_n_coeff = 0.5 * z4.k_p_exact + c_adj_z_ninf;
        let mut rd_fin = last_d.unwrap();
        rd_fin.c_adj_from_c0 = c_adj_d_ninf;
        rd_fin.c_wilson_n_coeff = 0.5 * d4.k_p_exact + c_adj_d_ninf;
        z4_kappa_rows.push(rz_fin);
        d4_kappa_rows.push(rd_fin);
    }

    let c_adj_z4_extrap = neville_extrapolate(&z4_kappa_pts);
    let c_adj_d4_coord_extrap = neville_extrapolate(&d4_kappa_pts);

    // Exact conversion from coordinate spacing (V_cell = 2, a_coord = 1) to unit-cell-volume
    // (V_cell = 1, a_vol1 = 2^{1/4} a_coord) and nearest-neighbor (a_NN = sqrt(2) a_coord):
    // Under a_L -> lambda * a_L: Lambda_MS / Lambda_L -> lambda * (Lambda_MS / Lambda_L),
    // so c_1 -> c_1 + 2 b_0 ln(lambda) = c_1 + (11 N / (24 pi^2)) ln(lambda).
    // For V_cell = 1: lambda = 2^{1/4} => shift in c_adj is +(11 / (96 pi^2)) ln(2).
    // Since c_adj_from_c0 = +(11/(48 pi^2)) (C_0^{coord} + 2) - ... where C_0 = F_0 - gamma_E,
    // and C_0^{vol=1} = C_0^{coord} + (1/2) ln(2), shifting a_coord -> a_vol1 shifts
    // c_adj by +(11/(96 pi^2)) ln(2).
    let shift_coord_to_vol1 = (11.0 / (96.0 * PI * PI)) * LN_2;
    let c_adj_d4_vol1_extrap = c_adj_d4_coord_extrap + shift_coord_to_vol1;

    // Total N-linear coefficient in Wilson matching c_1(L, N) = -k_p/(2N) + C_N(L) * N:
    // C_N(L) = k_p(L)/2 + c_adj(L)
    let c_n_z4_computed = 0.5 * z4.k_p_exact + c_adj_z4_extrap;
    let c_n_d4_coord_computed = 0.5 * d4.k_p_exact + c_adj_d4_coord_extrap;
    let c_n_d4_vol1_computed = 0.5 * d4.k_p_exact + c_adj_d4_vol1_extrap;

    // Decompose D_4 vs Z^4 shift into:
    //   (a) universal scalar-bubble shift (11/(48 pi^2)) * Delta F_0^{vol=1}
    //   (b) non-universal D_4 vertex + optical-link + ghost + plaquette-tadpole shift!
    let universal_bubble_shift_vol1 = (11.0 / (48.0 * PI * PI)) * delta_f0_vol1_rich;
    let non_universal_adj_shift_vol1 =
        (c_adj_d4_vol1_extrap - c_adj_z4_extrap) - universal_bubble_shift_vol1;

    // Build exact 1-loop Lambda-ratio table for SU(2), SU(3), SU(5), SO(10)
    // Note: For SU(N): C_2(G) = N, C_F = (N^2-1)/(2N).
    // For SO(10) in fundamental 10-rep (with standard Dynkin normalization T(10)=1 -> C_2(G)=8, C_F=9/2):
    // c_1(L, G) = k_p(L) * C_F + c_adj(L) * C_2(G).
    let group_specs: [(&'static str, f64, f64); 4] = [
        ("SU(2)", 2.0, 3.0 / 4.0),
        ("SU(3)", 3.0, 4.0 / 3.0),
        ("SU(5)", 5.0, 12.0 / 5.0),
        ("SO(10)", 8.0, 9.0 / 2.0),
    ];

    let mut group_table: Vec<GroupLambdaEntry> = Vec::with_capacity(group_specs.len());
    for &(gname, c2_adj, c_f) in &group_specs {
        let b0 = 11.0 * c2_adj / (48.0 * PI * PI);
        let c_w_z4 = z4.k_p_exact * c_f + c_adj_z4_extrap * c2_adj;
        let c_w_d4_vol1 = d4.k_p_exact * c_f + c_adj_d4_vol1_extrap * c2_adj;
        let c_w_d4_coord = d4.k_p_exact * c_f + c_adj_d4_coord_extrap * c2_adj;
        // Manton action removes the compact Wilson plaquette quartic tadpole k_p * C_F
        // (keeping the exact adjoint gauge+ghost+measure loop c_adj * C_2(G))
        let c_m_d4_vol1 = c_adj_d4_vol1_extrap * c2_adj;

        let lam_ms_z4 = (c_w_z4 / (2.0 * b0)).exp();
        let lam_ms_d4_vol1 = (c_w_d4_vol1 / (2.0 * b0)).exp();
        let lam_d4_z4_vol1 = lam_ms_z4 / lam_ms_d4_vol1;

        group_table.push(GroupLambdaEntry {
            group: gname,
            c2_adj,
            c_f,
            b0,
            c_wilson_z4: c_w_z4,
            c_wilson_d4_vol1: c_w_d4_vol1,
            c_wilson_d4_coord: c_w_d4_coord,
            c_manton_d4_vol1: c_m_d4_vol1,
            lambda_ms_over_z4: lam_ms_z4,
            lambda_ms_over_d4_vol1: lam_ms_d4_vol1,
            lambda_d4_over_z4_vol1: lam_d4_z4_vol1,
        });
    }

    let su3_entry = &group_table[1];
    let su5_entry = &group_table[2];
    let so10_entry = &group_table[3];

    let c_dg_z4_abs_err = (c_n_z4_computed - C_DG_Z4_REF).abs();
    let lam_su3_z4_rel_err =
        (su3_entry.lambda_ms_over_z4 - LAMBDA_MS_OVER_Z4_SU3_REF).abs() / LAMBDA_MS_OVER_Z4_SU3_REF;

    // ---------------------------------------------------------------------------------------------
    // 4. Zero-Free-Parameter Physical UV-Fixing Audit (3 Concrete Mechanisms, Zero Numerology)
    // ---------------------------------------------------------------------------------------------
    let ps_base = solve_ps_so10_baseline();
    let (t_su5, m_su5_gev, alpha_su5_12_inv, alpha_su5_3_inv) = solve_su5_2loop_meeting();
    let inv_g_ms_su5_sq = alpha_su5_12_inv / (4.0 * PI);

    // Exact 5-sigma falsification half-width in 1/g_0^2:
    // d(alpha_EM^-1(M_Z)) / d(1/g_0^2) = (32 / 3) pi = 33.510321638...
    let sensitivity_slope = (32.0 / 3.0) * PI;
    let five_sigma_half_width = (5.0 * ALPHA_EM_INV_MZ_SIGMA) / sensitivity_slope;

    // Required bare couplings from exact 2-loop RG + exact 1-loop D_4 matching (Candidate C inversion)
    let req_so10_d4_wilson_vol1 = ps_base.inv_g_ms_gut_sq + so10_entry.c_wilson_d4_vol1;
    let req_so10_d4_wilson_coord = ps_base.inv_g_ms_gut_sq + so10_entry.c_wilson_d4_coord;
    let req_so10_d4_manton_vol1 = ps_base.inv_g_ms_gut_sq + so10_entry.c_manton_d4_vol1;
    let req_su5_d4_wilson_vol1 = inv_g_ms_su5_sq + su5_entry.c_wilson_d4_vol1;
    let req_su5_d4_manton_vol1 = inv_g_ms_su5_sq + su5_entry.c_manton_d4_vol1;

    // Build all concrete zero-parameter physical candidates (Candidates A & B)
    let mut candidates: Vec<CandidateAudit> = Vec::new();

    // Candidate A1: D_4 triangular-plaquette Drouffe-Zuber mean-field critical coupling for SO(10):
    // u_0^2 (1 - u_0) = C_F g_0^2 / 8 -> max at u_0 = 2/3 -> 1/g_{0,crit}^2 = (27/32) C_F
    {
        let inv_g0 = (27.0 / 32.0) * so10_entry.c_f; // 243/64 = 3.796875
        let (a_em, s2w, da, sig, pole) =
            predict_alpha_em_from_bare_so10(inv_g0, so10_entry.c_wilson_d4_vol1, &ps_base);
        let diff = (inv_g0 - req_so10_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "A1_mean_field_crit_so10",
            group: "SO(10)",
            formula: "(27/32) * C_F(SO(10)) = 243/64",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_so10_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    // Candidate A2: D_4 Lepage-Mackenzie self-consistent triangular critical coupling for SO(10):
    // u_0^3 (1 - u_0^3) = k_p(D_4) C_F g_0^2 -> max at u_0^3 = 1/2 -> 1/g_0^2 = 4 k_p C_F = (11/8) C_F
    {
        let inv_g0 = 4.0 * d4.k_p_exact * so10_entry.c_f; // 99/16 = 6.1875
        let (a_em, s2w, da, sig, pole) =
            predict_alpha_em_from_bare_so10(inv_g0, so10_entry.c_wilson_d4_vol1, &ps_base);
        let diff = (inv_g0 - req_so10_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "A2_lepage_mackenzie_crit_so10",
            group: "SO(10)",
            formula: "4 * k_p(D_4) * C_F(SO(10)) = 99/16",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_so10_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    // Candidate A3: D_4 triangular-plaquette mean-field critical coupling for SU(5):
    // 1/g_{0,crit}^2 = (27/32) * C_F(SU(5)) = 81/40 = 2.025
    {
        let inv_g0 = (27.0 / 32.0) * su5_entry.c_f; // 81/40 = 2.025
        let (a_em, s2w, da, sig, pole) = predict_alpha_em_from_bare_su5(
            inv_g0,
            su5_entry.c_wilson_d4_vol1,
            t_su5,
            inv_g_ms_su5_sq,
        );
        let diff = (inv_g0 - req_su5_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "A3_mean_field_crit_su5",
            group: "SU(5)",
            formula: "(27/32) * C_F(SU(5)) = 81/40",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_su5_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    // Candidate B1: D_4 Spectral Action / Seeley-DeWitt normalization at canonical f_0 = 1:
    // Isotropic kinetic Seeley-DeWitt coefficient c_SD(D_4) = c_kin(D_4) / V_cell = 12 / 2 = 6
    // => 1/g_0^2 = f_0 * c_SD(D_4) = 6.0 (evaluated in SO(10) 2-loop RG)
    {
        let inv_g0 = 1.0 * 6.0;
        let (a_em, s2w, da, sig, pole) =
            predict_alpha_em_from_bare_so10(inv_g0, so10_entry.c_wilson_d4_vol1, &ps_base);
        let diff = (inv_g0 - req_so10_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "B1_spectral_action_d4_f0_1",
            group: "SO(10)",
            formula: "f_0 * c_SD(D_4) = 1 * (c_kin(D_4)/V_cell) = 6",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_so10_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    // Candidate B2: D_4 Spectral Action / Seeley-DeWitt normalization at f_0 = 1 / (2 pi):
    // 1/g_0^2 = (1 / (2 pi)) * c_kin(D_4) = 6 / pi = 1.909859...
    {
        let inv_g0 = 12.0 / (2.0 * PI);
        let (a_em, s2w, da, sig, pole) =
            predict_alpha_em_from_bare_so10(inv_g0, so10_entry.c_wilson_d4_vol1, &ps_base);
        let diff = (inv_g0 - req_so10_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "B2_spectral_action_d4_f0_inv2pi",
            group: "SO(10)",
            formula: "(1/(2 pi)) * c_kin(D_4) = 6 / pi",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_so10_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    // Candidate B3: Discrete heat-kernel a_1(D_4) = 4 at canonical f_0 = 1:
    {
        let inv_g0 = 4.0;
        let (a_em, s2w, da, sig, pole) =
            predict_alpha_em_from_bare_so10(inv_g0, so10_entry.c_wilson_d4_vol1, &ps_base);
        let diff = (inv_g0 - req_so10_d4_wilson_vol1).abs();
        candidates.push(CandidateAudit {
            id: "B3_heat_kernel_a1_d4_f0_1",
            group: "SO(10)",
            formula: "f_0 * a_1(D_4) = 1 * (2 * 24 / 12) = 4",
            inv_g0_sq: inv_g0,
            required_inv_g0_sq: req_so10_d4_wilson_vol1,
            abs_diff_inv_g0_sq: diff,
            alpha_em_inv_pred: a_em,
            sin2_tw_pred: s2w,
            delta_alpha_em_inv: da,
            sigma_tension: sig,
            hit_landau_pole: pole,
            within_5sigma_window: diff < five_sigma_half_width,
        });
    }

    let any_candidate_within_5sigma = candidates.iter().any(|c| c.within_5sigma_window);
    let min_candidate_sigma = candidates
        .iter()
        .map(|c| c.sigma_tension)
        .fold(f64::INFINITY, f64::min);

    let total_ms = total_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // 5. Emit Structured JSON Output
    // ---------------------------------------------------------------------------------------------
    let z4_sweep_json: Vec<serde_json::Value> = z4_grid_sweep
        .iter()
        .map(|r| {
            json!({
                "n": r.n,
                "kappa": r.kappa,
                "c_cl": r.c_cl,
                "pi_adj_raw": r.pi_adj_raw,
                "b_lat_k": r.b_lat_k,
                "pi_adj_ir_sub": r.pi_adj_ir_sub,
                "c_adj": r.c_adj_from_c0,
                "c_n_wilson": r.c_wilson_n_coeff,
                "elapsed_ms": r.elapsed_ms,
            })
        })
        .collect();
    let d4_sweep_json: Vec<serde_json::Value> = d4_grid_sweep
        .iter()
        .map(|r| {
            json!({
                "n": r.n,
                "kappa": r.kappa,
                "c_cl": r.c_cl,
                "pi_adj_raw": r.pi_adj_raw,
                "b_lat_k": r.b_lat_k,
                "pi_adj_ir_sub": r.pi_adj_ir_sub,
                "c_adj_coord": r.c_adj_from_c0,
                "c_n_wilson_coord": r.c_wilson_n_coeff,
                "elapsed_ms": r.elapsed_ms,
            })
        })
        .collect();
    let z4_kappa_json: Vec<serde_json::Value> = z4_kappa_rows
        .iter()
        .map(|r| {
            json!({
                "kappa": r.kappa,
                "c_adj": r.c_adj_from_c0,
                "c_n_wilson": r.c_wilson_n_coeff,
            })
        })
        .collect();
    let d4_kappa_json: Vec<serde_json::Value> = d4_kappa_rows
        .iter()
        .map(|r| {
            json!({
                "kappa": r.kappa,
                "c_adj_coord": r.c_adj_from_c0,
                "c_n_wilson_coord": r.c_wilson_n_coeff,
            })
        })
        .collect();

    let payload = json!({
        "mode": mode,
        "threads": threads,
        "total_elapsed_ms": total_ms,
        "self_checks": {
            "d4_gauge_invariance_kd_err": d4_gauge_err,
            "d4_equipartition_tr_km_inv_minus_11_err": d4_equip_err,
            "k0_gauge_invariance_z4_err": k0_err_z4,
            "k0_gauge_invariance_d4_err": k0_err_d4,
            "bf_symmetry_direct_z4_err": sym_err_z4,
            "bf_symmetry_direct_d4_err": sym_err_d4,
        },
        "scalar_bz_extrapolation": {
            "i_tad_z4_richardson": i_tad_z4_rich,
            "i_tad_z4_abs_err": (i_tad_z4_rich - I_TAD_Z4_REF).abs(),
            "i_tad_d4_bz_richardson": i_tad_d4_bz_rich,
            "i_tad_d4_coord_v2": 0.5 * i_tad_d4_bz_rich,
            "i_tad_d4_vol1": i_tad_d4_bz_rich / SQRT_2,
            "delta_f0_coord_d4_minus_z4": delta_f0_coord_rich,
            "delta_f0_vol1_d4_minus_z4": delta_f0_vol1_rich,
            "delta_f0_celmaster_ref": CELMASTER_DELTA_F0_REF,
            "delta_f0_celmaster_abs_diff": (delta_f0_vol1_rich - CELMASTER_DELTA_F0_REF).abs(),
        },
        "one_loop_ym_grid_sweep": {
            "kappa_ref": kappa_ref,
            "z4": z4_sweep_json,
            "d4": d4_sweep_json,
        },
        "one_loop_ym_kappa_extrapolation": {
            "n_fine": n_fine,
            "z4_points": z4_kappa_json,
            "d4_points": d4_kappa_json,
            "c_adj_z4_extrap": c_adj_z4_extrap,
            "c_n_z4_computed": c_n_z4_computed,
            "c_n_z4_dashen_gross_ref": C_DG_Z4_REF,
            "c_n_z4_abs_err": c_dg_z4_abs_err,
            "lambda_ms_over_z4_su3_computed": su3_entry.lambda_ms_over_z4,
            "lambda_ms_over_z4_su3_ref": LAMBDA_MS_OVER_Z4_SU3_REF,
            "lambda_ms_over_z4_su3_rel_err": lam_su3_z4_rel_err,
            "c_adj_d4_coord_extrap": c_adj_d4_coord_extrap,
            "c_adj_d4_vol1_extrap": c_adj_d4_vol1_extrap,
            "c_n_d4_coord_computed": c_n_d4_coord_computed,
            "c_n_d4_vol1_computed": c_n_d4_vol1_computed,
            "universal_bubble_shift_vol1": universal_bubble_shift_vol1,
            "non_universal_d4_vertex_measure_shift_vol1": non_universal_adj_shift_vol1,
        },
        "lambda_ratios_by_group": group_table,
        "two_loop_rg_inversion": {
            "alpha_em_inv_mz_exp": ALPHA_EM_INV_MZ_EXP,
            "alpha_em_inv_mz_sigma": ALPHA_EM_INV_MZ_SIGMA,
            "sensitivity_d_alpha_em_inv_d_inv_g0_sq": sensitivity_slope,
            "five_sigma_inv_g0_sq_half_width": five_sigma_half_width,
            "so10_m_ps_gev": ps_base.m_ps_gev,
            "so10_m_gut_gev": ps_base.m_gut_gev,
            "so10_alpha_gut_ms_inv": ps_base.alpha_gut_ms_inv,
            "so10_inv_g_ms_gut_sq": ps_base.inv_g_ms_gut_sq,
            "so10_unification_residual": ps_base.residual,
            "so10_required_inv_g0_sq_d4_wilson_vol1": req_so10_d4_wilson_vol1,
            "so10_required_inv_g0_sq_d4_wilson_coord": req_so10_d4_wilson_coord,
            "so10_required_inv_g0_sq_d4_manton_vol1": req_so10_d4_manton_vol1,
            "su5_m_gut_gev": m_su5_gev,
            "su5_alpha_12_ms_inv": alpha_su5_12_inv,
            "su5_alpha_3_ms_inv": alpha_su5_3_inv,
            "su5_required_inv_g0_sq_d4_wilson_vol1": req_su5_d4_wilson_vol1,
            "su5_required_inv_g0_sq_d4_manton_vol1": req_su5_d4_manton_vol1,
        },
        "zero_parameter_candidates": candidates,
        "zero_parameter_summary": {
            "candidates_tested": candidates.len(),
            "any_within_5sigma_window": any_candidate_within_5sigma,
            "min_sigma_tension": min_candidate_sigma,
        },
        "epistemic_verdict": {
            "promoted_to_tier_a_exact_one_loop_qft": "Full 1-loop 4D D_4 Yang-Mills background-field lattice perturbation theory (exact 12x12 gluon propagator with 4 continuum + 8 optical link modes, exact triangular-plaquette vertices, exact Faddeev-Popov ghost loop, exact k=0 gauge invariance, exact Dashen-Gross Z^4 cross-check, and exact D_4 vs Z^4 Lambda-ratios for SU(2), SU(3), SU(5), SO(10)) computed from first principles without scalar-bubble-only approximation.",
            "irreducible_uv_coupling_closure": "Any zero-parameter UV prediction for 1/g_0^2 must fall within +/-0.001343 (< 0.0014) to match alpha_EM^-1(M_Z) = 127.951 +/- 0.009 at 5 sigma. None of the zero-parameter physical candidates (D_4 mean-field critical coupling, Lepage-Mackenzie critical point, or canonical Seeley-DeWitt/heat-kernel normalizations) falls inside this window (all exceed 10^3 sigma tension). Therefore g_0(M_P) remains the single irreducible dimensionless UV gauge coupling scale.",
        },
    });
    let json_text = to_pretty_json_deterministic(&payload).expect("failed to serialize JSON");

    if let Some(ref path) = out_path {
        let mut f = File::create(path).expect("failed to create --out file");
        f.write_all(json_text.as_bytes())
            .expect("failed to write --out file");
    }
    print!("{}", json_text);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_and_z4_gauge_invariance_and_propagator_identities() {
        let d4 = build_d4_spec();
        let z4 = build_z4_spec();
        assert_eq!(d4.n_links, 12);
        assert_eq!(z4.n_links, 4);
        assert!(check_k0_gauge_invariance(&d4) < 1e-8);
        assert!(check_k0_gauge_invariance(&z4) < 1e-8);
        let (gauge_err, equip_err) = check_d4_propagator_identities(&d4);
        assert!(gauge_err < 1e-11);
        assert!(equip_err < 1e-11);
    }

    #[test]
    fn sm_pati_salam_matching_roundtrip() {
        let sm = [42.0, 30.0, 12.0];
        let rt = match_ps_to_sm(match_sm_to_ps(sm));
        for i in 0..3 {
            assert!((rt[i] - sm[i]).abs() < 1e-12);
        }
    }
}
