#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

const T_HOP: f64 = 0.5;
const G_COUL: f64 = 3.1;
const ELL_PLANCK_M: f64 = 1.616255e-35;
const A_BOHR_M: f64 = 5.29177210903e-11;
const M_PLANCK_GEV: f64 = 1.22089e19;
const ALPHA_EM_IR: f64 = 1.0 / 137.035999084;
const M_ELECTRON_GEV: f64 = 0.00051099895;
const N_RG_STEPS: usize = 84;

#[derive(Clone, Copy, PartialEq, Eq)]
enum StencilKind {
    D4,
    Z3,
}

#[derive(Clone, Copy)]
struct Neighbor {
    dx: isize,
    dy: isize,
    dz: isize,
    w: f64,
}

fn stencil_neighbors(kind: StencilKind) -> Vec<Neighbor> {
    let mut out = Vec::new();
    match kind {
        StencilKind::Z3 => {
            for s in [-1isize, 1] {
                out.push(Neighbor { dx: s, dy: 0, dz: 0, w: 1.0 });
                out.push(Neighbor { dx: 0, dy: s, dz: 0, w: 1.0 });
                out.push(Neighbor { dx: 0, dy: 0, dz: s, w: 1.0 });
            }
        }
        StencilKind::D4 => {
            // Exact k_4 = 0 projection of all 24 4D D_4 roots onto the 3D horosphere slice:
            // 6 axial links (each lifted from 2 roots with r_4 = +-1) with weight 1/3,
            // 12 face-diagonal FCC links (r_4 = 0) with weight 1/6.
            // Symbol: L_D4(k) = |k|^2 - (1/12) |k|^4 + O(k^6) (zero O(a^2) rotational defect).
            for s in [-1isize, 1] {
                out.push(Neighbor { dx: s, dy: 0, dz: 0, w: 1.0 / 3.0 });
                out.push(Neighbor { dx: 0, dy: s, dz: 0, w: 1.0 / 3.0 });
                out.push(Neighbor { dx: 0, dy: 0, dz: s, w: 1.0 / 3.0 });
            }
            for sx in [-1isize, 1] {
                for sy in [-1isize, 1] {
                    out.push(Neighbor { dx: sx, dy: sy, dz: 0, w: 1.0 / 6.0 });
                    out.push(Neighbor { dx: sx, dy: 0, dz: sy, w: 1.0 / 6.0 });
                    out.push(Neighbor { dx: 0, dy: sx, dz: sy, w: 1.0 / 6.0 });
                }
            }
        }
    }
    out
}

fn laplacian_symbol(kind: StencilKind, kx: f64, ky: f64, kz: f64) -> f64 {
    let cx = kx.cos();
    let cy = ky.cos();
    let cz = kz.cos();
    match kind {
        StencilKind::Z3 => 2.0 * (1.0 - cx) + 2.0 * (1.0 - cy) + 2.0 * (1.0 - cz),
        StencilKind::D4 => {
            let axial = (2.0 / 3.0) * ((1.0 - cx) + (1.0 - cy) + (1.0 - cz));
            let diag = (2.0 / 3.0) * ((1.0 - cx * cy) + (1.0 - cy * cz) + (1.0 - cz * cx));
            axial + diag
        }
    }
}

fn bare_stencil_anisotropy(kind: StencilKind, k_mag: f64) -> f64 {
    let lam_axis = laplacian_symbol(kind, k_mag, 0.0, 0.0);
    let kd = k_mag / 3.0f64.sqrt();
    let lam_diag = laplacian_symbol(kind, kd, kd, kd);
    (lam_axis - lam_diag).abs() / (k_mag * k_mag)
}

#[inline]
fn mod_pos(a: isize, l: usize) -> usize {
    let m = l as isize;
    let r = a % m;
    (if r < 0 { r + m } else { r }) as usize
}

#[inline]
fn site_idx(x: usize, y: usize, z: usize, l: usize) -> usize {
    (x * l + y) * l + z
}

#[inline]
fn signed_coord(u: usize, l: usize) -> f64 {
    let half = l / 2;
    if u <= half {
        u as f64
    } else {
        (u as isize - l as isize) as f64
    }
}

fn min_image_radius(x: usize, y: usize, z: usize, l: usize) -> f64 {
    let dx = signed_coord(x, l);
    let dy = signed_coord(y, l);
    let dz = signed_coord(z, l);
    (dx * dx + dy * dy + dz * dz).sqrt()
}

fn diatomic_midpoint_radius(x: usize, y: usize, z: usize, r_bond: usize, l: usize) -> f64 {
    let lf = l as f64;
    let half_l = 0.5 * lf;
    let mut dx = (x as f64) - 0.5 * (r_bond as f64);
    while dx > half_l {
        dx -= lf;
    }
    while dx <= -half_l {
        dx += lf;
    }
    let dy = signed_coord(y, l);
    let dz = signed_coord(z, l);
    (dx * dx + dy * dy + dz * dz).sqrt()
}

// =================================================================================================
// DETERMINISTIC DENSE SYMMETRIC EIGENSOLVER (HOUSEHOLDER + IMPLICIT QL)
// =================================================================================================

fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    if n == 0 {
        return (d, z);
    }
    if n == 1 {
        d[0] = z[0];
        z[0] = 1.0;
        return (d, z);
    }

    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0;
        let mut scale = 0.0;
        if l > 0 {
            for k in 0..=l {
                scale += z[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i * n + l];
            } else {
                for k in 0..=l {
                    z[i * n + k] /= scale;
                    h += z[i * n + k] * z[i * n + k];
                }
                let f = z[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i * n + l] = f - g;
                let mut f_acc = 0.0;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0;
                    for k in 0..=j {
                        g_acc += z[j * n + k] * z[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += z[k * n + j] * z[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * z[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j * n + k] -= f_j * e[k] + g_j * z[i * n + k];
                    }
                }
            }
        } else {
            e[i] = z[i * n + l];
        }
        d[i] = h;
    }
    d[0] = 0.0;
    e[0] = 0.0;

    for i in 0..n {
        if d[i] != 0.0 {
            for j in 0..i {
                let mut g = 0.0;
                for k in 0..i {
                    g += z[i * n + k] * z[k * n + j];
                }
                for k in 0..i {
                    z[k * n + j] -= g * z[k * n + i];
                }
            }
        }
        d[i] = z[i * n + i];
        z[i * n + i] = 1.0;
        for j in 0..i {
            z[j * n + i] = 0.0;
            z[i * n + j] = 0.0;
        }
    }

    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 200 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p = 0.0;
            let mut broke = false;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    broke = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;
                for k in 0..n {
                    let fk = z[k * n + (i + 1)];
                    let ck = z[k * n + i];
                    z[k * n + (i + 1)] = s * ck + c * fk;
                    z[k * n + i] = c * ck - s * fk;
                }
            }
            if !broke {
                d[l] -= p;
                e[l] = g;
                e[m] = 0.0;
            }
        }
    }

    // Sort ascending by eigenvalue
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut d_sorted = vec![0.0; n];
    let mut z_sorted = vec![0.0; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        d_sorted[col_new] = d[col_old];
        for row in 0..n {
            z_sorted[row * n + col_new] = z[row * n + col_old];
        }
    }
    (d_sorted, z_sorted)
}

/// Solve A X = B for X (n x m_rhs) using Gaussian elimination with partial pivoting.
fn solve_linear_system(a_in: &[f64], b_in: &[f64], n: usize, m_rhs: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv_row = k;
        let mut piv_val = a[k * n + k].abs();
        for r in (k + 1)..n {
            let v = a[r * n + k].abs();
            if v > piv_val {
                piv_val = v;
                piv_row = r;
            }
        }
        if piv_row != k {
            for c in k..n {
                a.swap(k * n + c, piv_row * n + c);
            }
            for c in 0..m_rhs {
                b.swap(k * m_rhs + c, piv_row * m_rhs + c);
            }
        }
        let diag = a[k * n + k];
        for r in (k + 1)..n {
            let factor = a[r * n + k] / diag;
            a[r * n + k] = 0.0;
            for c in (k + 1)..n {
                a[r * n + c] -= factor * a[k * n + c];
            }
            for c in 0..m_rhs {
                b[r * m_rhs + c] -= factor * b[k * m_rhs + c];
            }
        }
    }
    let mut x = vec![0.0; n * m_rhs];
    for k in (0..n).rev() {
        let diag = a[k * n + k];
        for c in 0..m_rhs {
            let mut sum = b[k * m_rhs + c];
            for j in (k + 1)..n {
                sum -= a[k * n + j] * x[j * m_rhs + c];
            }
            x[k * m_rhs + c] = sum / diag;
        }
    }
    x
}

fn invert_matrix(a_in: &[f64], n: usize) -> Vec<f64> {
    let mut eye = vec![0.0; n * n];
    for i in 0..n {
        eye[i * n + i] = 1.0;
    }
    solve_linear_system(a_in, &eye, n, n)
}

/// Exact Schur-complement block decimation: S = M_AA - M_AB M_BB^{-1} M_BA.
fn schur_complement(mat: &[f64], n: usize, keep: &[usize], elim: &[usize]) -> Vec<f64> {
    let na = keep.len();
    let nb = elim.len();
    let mut m_bb = vec![0.0; nb * nb];
    for i in 0..nb {
        for j in 0..nb {
            m_bb[i * nb + j] = mat[elim[i] * n + elim[j]];
        }
    }
    let mut m_ba = vec![0.0; nb * na];
    for i in 0..nb {
        for j in 0..na {
            m_ba[i * na + j] = mat[elim[i] * n + keep[j]];
        }
    }
    let x_ba = solve_linear_system(&m_bb, &m_ba, nb, na);
    let mut s = vec![0.0; na * na];
    for i in 0..na {
        for j in 0..na {
            let mut val = mat[keep[i] * n + keep[j]];
            for k in 0..nb {
                val -= mat[keep[i] * n + elim[k]] * x_ba[k * na + j];
            }
            s[i * na + j] = val;
        }
    }
    for i in 0..na {
        for j in (i + 1)..na {
            let avg = 0.5 * (s[i * na + j] + s[j * na + i]);
            s[i * na + j] = avg;
            s[j * na + i] = avg;
        }
    }
    s
}

// =================================================================================================
// EXACT 3D COSINE-DFT GAUSS-LAW POISSON SOLVER & FAST 3D CONVOLUTION
// =================================================================================================

struct PoissonKernel3D {
    l: usize,
    kind: StencilKind,
    phi_point: Vec<f64>, // Exact point-source Gauss-law kernel 4 pi (G(r) - G(half))
    phi: Vec<f64>,       // Exact finite-core Gauss-law kernel (2-shell isotropic nuclear charge Q=1)
    phi_hat: Vec<f64>,   // Real 3D DFT of phi(r), strictly positive for every k
    cos_tab: Vec<f64>,
    sin_tab: Vec<f64>,
    max_residual: f64,
    max_core_gauss_residual: f64,
    iso_r3_axial: f64,
    iso_r3_offaxis: f64,
    iso_r3_rel_anisotropy: f64,
}

fn solve_3d_gauss_poisson(l: usize, kind: StencilKind) -> PoissonKernel3D {
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let two_pi_over_l = 2.0 * PI / (l as f64);
    let mut cos_tab = vec![0.0; l * l];
    let mut sin_tab = vec![0.0; l * l];
    for a in 0..l {
        for b in 0..l {
            let ang = two_pi_over_l * ((a * b) as f64);
            cos_tab[a * l + b] = ang.cos();
            sin_tab[a * l + b] = ang.sin();
        }
    }

    let mut g_hat = vec![0.0; n3];
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                g_hat[site_idx(kx, ky, kz, l)] = inv_n3 / lam;
            }
        }
    }

    // Separable 3D inverse cosine transform (exact because g_hat is even in kx, ky, kz)
    let mut t1 = vec![0.0; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut s = 0.0;
                for kx in 0..l {
                    s += g_hat[site_idx(kx, ky, kz, l)] * cos_tab[x * l + kx];
                }
                t1[site_idx(x, ky, kz, l)] = s;
            }
        }
    }
    let mut t2 = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut s = 0.0;
                for ky in 0..l {
                    s += t1[site_idx(x, ky, kz, l)] * cos_tab[y * l + ky];
                }
                t2[site_idx(x, y, kz, l)] = s;
            }
        }
    }
    let mut g_raw = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut s = 0.0;
                for kz in 0..l {
                    s += t2[site_idx(x, y, kz, l)] * cos_tab[z * l + kz];
                }
                g_raw[site_idx(x, y, z, l)] = s;
            }
        }
    }

    // Exact Gauss-law residual check
    let nbrs = stencil_neighbors(kind);
    let mut max_res = 0.0f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let p0 = g_raw[idx];
                let mut div_e = 0.0;
                for nb in &nbrs {
                    let nx = mod_pos(x as isize + nb.dx, l);
                    let ny = mod_pos(y as isize + nb.dy, l);
                    let nz = mod_pos(z as isize + nb.dz, l);
                    div_e += nb.w * (p0 - g_raw[site_idx(nx, ny, nz, l)]);
                }
                let rho = if x == 0 && y == 0 && z == 0 {
                    1.0 - inv_n3
                } else {
                    -inv_n3
                };
                max_res = max_res.max((div_e - rho).abs());
            }
        }
    }

    let half = l / 2;
    let g_corner = g_raw[site_idx(half, half, half, l)];
    let mut phi_point = vec![0.0; n3];
    for i in 0..n3 {
        phi_point[i] = 4.0 * PI * (g_raw[i] - g_corner);
    }

    // Exact finite-core Gauss-law Coulomb kernel:
    // Solve L_{kind} phi_core = 4 pi (rho_core - 1/L^3) using a positive-definite Gaussian form factor
    // rho_hat(k) = exp(-sigma_c^2 * L_{kind}(k)), sigma_c^2 = 0.65 (isotropic to O(a^4) on D_4,
    // exact total charge rho_hat(0) = 1.0, strictly positive Fourier modes => Bochner positive-definite!).
    let sigma2 = 0.65;
    let mut g_core_hat = vec![0.0; n3];
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                let form_f = (-sigma2 * lam).exp();
                g_core_hat[site_idx(kx, ky, kz, l)] = (inv_n3 * form_f) / lam;
            }
        }
    }
    // Separable 3D inverse cosine transform for g_core and rho_core
    let inv_cos_3d = |f_hat: &[f64]| -> Vec<f64> {
        let mut a = vec![0.0; n3];
        for x in 0..l {
            for ky in 0..l {
                for kz in 0..l {
                    let mut s = 0.0;
                    for kx in 0..l {
                        s += f_hat[site_idx(kx, ky, kz, l)] * cos_tab[x * l + kx];
                    }
                    a[site_idx(x, ky, kz, l)] = s;
                }
            }
        }
        let mut b = vec![0.0; n3];
        for x in 0..l {
            for y in 0..l {
                for kz in 0..l {
                    let mut s = 0.0;
                    for ky in 0..l {
                        s += a[site_idx(x, ky, kz, l)] * cos_tab[y * l + ky];
                    }
                    b[site_idx(x, y, kz, l)] = s;
                }
            }
        }
        let mut out = vec![0.0; n3];
        for x in 0..l {
            for y in 0..l {
                for z in 0..l {
                    let mut s = 0.0;
                    for kz in 0..l {
                        s += b[site_idx(x, y, kz, l)] * cos_tab[z * l + kz];
                    }
                    out[site_idx(x, y, z, l)] = s;
                }
            }
        }
        out
    };

    let g_core_raw = inv_cos_3d(&g_core_hat);
    let mut rho_core_hat = vec![0.0; n3];
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                rho_core_hat[site_idx(kx, ky, kz, l)] = inv_n3 * (-sigma2 * lam).exp();
            }
        }
    }
    let rho_core = inv_cos_3d(&rho_core_hat);

    let mut max_core_gauss_res = 0.0f64;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let p0 = g_core_raw[idx];
                let mut div_e = 0.0;
                for nb in &nbrs {
                    let nx = mod_pos(x as isize + nb.dx, l);
                    let ny = mod_pos(y as isize + nb.dy, l);
                    let nz = mod_pos(z as isize + nb.dz, l);
                    div_e += nb.w * (p0 - g_core_raw[site_idx(nx, ny, nz, l)]);
                }
                max_core_gauss_res = max_core_gauss_res.max((div_e - (rho_core[idx] - inv_n3)).abs());
            }
        }
    }

    let g_core_corner = g_core_raw[site_idx(half, half, half, l)];
    let mut phi = vec![0.0; n3];
    for i in 0..n3 {
        phi[i] = 4.0 * PI * (g_core_raw[i] - g_core_corner);
    }

    // Exact 3D DFT of phi(r): strictly positive for every k
    let mut phi_hat = vec![0.0; n3];
    phi_hat[0] = 4.0 * PI * (-g_core_corner) * (n3 as f64);
    for kx in 0..l {
        let px = two_pi_over_l * (kx as f64);
        for ky in 0..l {
            let py = two_pi_over_l * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi_over_l * (kz as f64);
                let lam = laplacian_symbol(kind, px, py, pz);
                phi_hat[site_idx(kx, ky, kz, l)] = (4.0 * PI * (-sigma2 * lam).exp()) / lam;
            }
        }
    }

    // Equal-radius isotropy of the bare point-source Gauss-law potential at r = 3: (3,0,0) vs (2,2,1)
    let iso_r3_axial = phi_point[site_idx(3, 0, 0, l)];
    let iso_r3_offaxis = phi_point[site_idx(2, 2, 1, l)];
    let iso_r3_rel_anisotropy =
        (iso_r3_axial - iso_r3_offaxis).abs() / (0.5 * (iso_r3_axial + iso_r3_offaxis));

    PoissonKernel3D {
        l,
        kind,
        phi_point,
        phi,
        phi_hat,
        cos_tab,
        sin_tab,
        max_residual: max_res,
        max_core_gauss_residual: max_core_gauss_res,
        iso_r3_axial,
        iso_r3_offaxis,
        iso_r3_rel_anisotropy,
    }
}

/// Exact periodic 3D convolution: out(r) = sum_{r'} phi(r - r') f(r') via separable 3D DFT.
fn convolve_phi_3d(kernel: &PoissonKernel3D, f: &[f64]) -> Vec<f64> {
    let l = kernel.l;
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let c = &kernel.cos_tab;
    let s = &kernel.sin_tab;

    // Forward 3D DFT: f -> (re, im)
    let mut a_re = vec![0.0; n3];
    let mut a_im = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut sr = 0.0;
                let mut si = 0.0;
                for z in 0..l {
                    let v = f[site_idx(x, y, z, l)];
                    let idx_cs = kz * l + z;
                    sr += v * c[idx_cs];
                    si -= v * s[idx_cs];
                }
                let idx = site_idx(x, y, kz, l);
                a_re[idx] = sr;
                a_im[idx] = si;
            }
        }
    }
    let mut b_re = vec![0.0; n3];
    let mut b_im = vec![0.0; n3];
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sr = 0.0;
                let mut si = 0.0;
                for y in 0..l {
                    let idx_in = site_idx(x, y, kz, l);
                    let vr = a_re[idx_in];
                    let vi = a_im[idx_in];
                    let idx_cs = ky * l + y;
                    let cc = c[idx_cs];
                    let ss = s[idx_cs];
                    sr += vr * cc + vi * ss;
                    si += vi * cc - vr * ss;
                }
                let idx = site_idx(x, ky, kz, l);
                b_re[idx] = sr;
                b_im[idx] = si;
            }
        }
    }
    let mut k_re = vec![0.0; n3];
    let mut k_im = vec![0.0; n3];
    for kx in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sr = 0.0;
                let mut si = 0.0;
                for x in 0..l {
                    let idx_in = site_idx(x, ky, kz, l);
                    let vr = b_re[idx_in];
                    let vi = b_im[idx_in];
                    let idx_cs = kx * l + x;
                    let cc = c[idx_cs];
                    let ss = s[idx_cs];
                    sr += vr * cc + vi * ss;
                    si += vi * cc - vr * ss;
                }
                let idx = site_idx(kx, ky, kz, l);
                let ph = kernel.phi_hat[idx] * inv_n3;
                k_re[idx] = sr * ph;
                k_im[idx] = si * ph;
            }
        }
    }

    // Inverse 3D DFT: (k_re, k_im) -> real out
    for x in 0..l {
        for ky in 0..l {
            for kz in 0..l {
                let mut sr = 0.0;
                let mut si = 0.0;
                for kx in 0..l {
                    let idx_in = site_idx(kx, ky, kz, l);
                    let vr = k_re[idx_in];
                    let vi = k_im[idx_in];
                    let idx_cs = x * l + kx;
                    let cc = c[idx_cs];
                    let ss = s[idx_cs];
                    sr += vr * cc - vi * ss;
                    si += vi * cc + vr * ss;
                }
                let idx = site_idx(x, ky, kz, l);
                b_re[idx] = sr;
                b_im[idx] = si;
            }
        }
    }
    for x in 0..l {
        for y in 0..l {
            for kz in 0..l {
                let mut sr = 0.0;
                let mut si = 0.0;
                for ky in 0..l {
                    let idx_in = site_idx(x, ky, kz, l);
                    let vr = b_re[idx_in];
                    let vi = b_im[idx_in];
                    let idx_cs = y * l + ky;
                    let cc = c[idx_cs];
                    let ss = s[idx_cs];
                    sr += vr * cc - vi * ss;
                    si += vi * cc + vr * ss;
                }
                let idx = site_idx(x, y, kz, l);
                a_re[idx] = sr;
                a_im[idx] = si;
            }
        }
    }
    let mut out = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let mut sr = 0.0;
                for kz in 0..l {
                    let idx_in = site_idx(x, y, kz, l);
                    let vr = a_re[idx_in];
                    let vi = a_im[idx_in];
                    let idx_cs = z * l + kz;
                    sr += vr * c[idx_cs] - vi * s[idx_cs];
                }
                out[site_idx(x, y, z, l)] = sr;
            }
        }
    }
    out
}

/// Apply sparse 3D Hamiltonian H = t_hop * L_{kind} + diag(v_pot) to a full 3D vector.
fn apply_h3d(
    l: usize,
    kind: StencilKind,
    t_hop: f64,
    v_pot: &[f64],
    psi: &[f64],
) -> Vec<f64> {
    let n3 = l * l * l;
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|n| n.w).sum();
    let mut out = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let mut acc = (t_hop * w_sum + v_pot[idx]) * psi[idx];
                for nb in &nbrs {
                    let nx = mod_pos(x as isize + nb.dx, l);
                    let ny = mod_pos(y as isize + nb.dy, l);
                    let nz = mod_pos(z as isize + nb.dz, l);
                    acc -= t_hop * nb.w * psi[site_idx(nx, ny, nz, l)];
                }
                out[idx] = acc;
            }
        }
    }
    out
}

fn h3d_residual(
    l: usize,
    kind: StencilKind,
    t_hop: f64,
    v_pot: &[f64],
    psi: &[f64],
    energy: f64,
) -> f64 {
    let h_psi = apply_h3d(l, kind, t_hop, v_pot, psi);
    let mut sq = 0.0;
    for i in 0..psi.len() {
        let d = h_psi[i] - energy * psi[i];
        sq += d * d;
    }
    sq.sqrt()
}

fn expectation_r(l: usize, psi: &[f64]) -> f64 {
    let mut sum = 0.0;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let p = psi[site_idx(x, y, z, l)];
                sum += p * p * min_image_radius(x, y, z, l);
            }
        }
    }
    sum
}

/// Deterministic sign canonicalization for 3D orbitals so TS and Rust match sign-for-sign.
fn canonicalize_sign(psi: &mut [f64], ref_probe: impl Fn(usize, usize, usize) -> f64, l: usize) {
    let mut dot = 0.0;
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                dot += psi[site_idx(x, y, z, l)] * ref_probe(x, y, z);
            }
        }
    }
    if dot < 0.0 {
        for v in psi.iter_mut() {
            *v = -*v;
        }
    }
}

// =================================================================================================
// O_h SYMMETRY-ADAPTED 3D BASIS (A1g, T1u_x/y/z, Eg_z2, Eg_x2y2, T2g_xy)
// =================================================================================================

#[derive(Clone, Copy)]
enum OhIrrep {
    A1g,
    T1uX,
    T1uY,
    T1uZ,
    EgZ2,
    EgX2Y2,
    T2gXY,
}

type SparseBasisVec = Vec<(usize, f64)>;

fn build_oh_basis(l: usize, irrep: OhIrrep) -> Vec<SparseBasisVec> {
    let half = l / 2;
    let refl = |u: usize| (l - u) % l;
    let mut basis: Vec<SparseBasisVec> = Vec::new();

    let push_vec = |basis: &mut Vec<SparseBasisVec>, raw: &BTreeMap<usize, f64>| {
        // Gram-Schmidt against existing basis vectors that overlap
        let mut cur: BTreeMap<usize, f64> = raw
            .iter()
            .filter(|(_, v)| v.abs() > 1e-14)
            .map(|(&k, &v)| (k, v))
            .collect();
        if cur.is_empty() {
            return;
        }
        for prev in basis.iter() {
            let mut dot = 0.0;
            for &(s, c) in prev {
                if let Some(&v) = cur.get(&s) {
                    dot += c * v;
                }
            }
            if dot.abs() > 1e-15 {
                for &(s, c) in prev {
                    *cur.entry(s).or_insert(0.0) -= dot * c;
                }
            }
        }
        let mut norm_sq = 0.0;
        for v in cur.values() {
            norm_sq += v * v;
        }
        if norm_sq > 1e-12 {
            let inv = 1.0 / norm_sq.sqrt();
            let entries: SparseBasisVec = cur
                .into_iter()
                .filter(|(_, v)| v.abs() > 1e-14)
                .map(|(s, v)| (s, v * inv))
                .collect();
            basis.push(entries);
        }
    };

    let add_even_signs = |map: &mut BTreeMap<usize, f64>, a: usize, b: usize, c: usize, w: f64| {
        for sx in 0..2 {
            let x = if sx == 0 { a } else { refl(a) };
            for sy in 0..2 {
                let y = if sy == 0 { b } else { refl(b) };
                for sz in 0..2 {
                    let z = if sz == 0 { c } else { refl(c) };
                    *map.entry(site_idx(x, y, z, l)).or_insert(0.0) += w;
                }
            }
        }
    };

    match irrep {
        OhIrrep::A1g => {
            for a in 0..=half {
                for b in a..=half {
                    for c in b..=half {
                        let perms = [
                            (a, b, c),
                            (a, c, b),
                            (b, a, c),
                            (b, c, a),
                            (c, a, b),
                            (c, b, a),
                        ];
                        let mut acc = BTreeMap::new();
                        for (px, py, pz) in perms {
                            add_even_signs(&mut acc, px, py, pz, 1.0);
                        }
                        push_vec(&mut basis, &acc);
                    }
                }
            }
        }
        OhIrrep::T1uX | OhIrrep::T1uY | OhIrrep::T1uZ => {
            for a in 1..half {
                for b in 0..=half {
                    for c in b..=half {
                        let mut acc = BTreeMap::new();
                        for (p1, p2) in [(b, c), (c, b)] {
                            for (aa, sgn) in [(a, 1.0), (refl(a), -1.0)] {
                                for s1 in 0..2 {
                                    let u1 = if s1 == 0 { p1 } else { refl(p1) };
                                    for s2 in 0..2 {
                                        let u2 = if s2 == 0 { p2 } else { refl(p2) };
                                        let (x, y, z) = match irrep {
                                            OhIrrep::T1uX => (aa, u1, u2),
                                            OhIrrep::T1uY => (u1, aa, u2),
                                            OhIrrep::T1uZ => (u1, u2, aa),
                                            _ => unreachable!(),
                                        };
                                        *acc.entry(site_idx(x, y, z, l)).or_insert(0.0) += sgn;
                                    }
                                }
                            }
                        }
                        push_vec(&mut basis, &acc);
                    }
                }
            }
        }
        OhIrrep::EgZ2 => {
            // Pure E_g (2 z^2 - x^2 - y^2) partner: even in x,y,z; even under x<->y; zero cyclic sum
            for a in 0..=half {
                for b in a..=half {
                    for c in b..=half {
                        if a == b && b == c {
                            continue;
                        }
                        let seeds = [(a, b, c), (b, c, a)];
                        for (p0, p1, p2) in seeds {
                            let mut acc = BTreeMap::new();
                            // T(p0,p1,p2) = |p0,p1,p2> + |p1,p0,p2>
                            // Z = 2 T(p0,p1,p2) - T(p1,p2,p0) - T(p2,p0,p1)
                            add_even_signs(&mut acc, p0, p1, p2, 2.0);
                            add_even_signs(&mut acc, p1, p0, p2, 2.0);
                            add_even_signs(&mut acc, p1, p2, p0, -1.0);
                            add_even_signs(&mut acc, p2, p1, p0, -1.0);
                            add_even_signs(&mut acc, p2, p0, p1, -1.0);
                            add_even_signs(&mut acc, p0, p2, p1, -1.0);
                            push_vec(&mut basis, &acc);
                        }
                    }
                }
            }
        }
        OhIrrep::EgX2Y2 => {
            // Pure E_g (x^2 - y^2) partner: even in x,y,z; odd under x<->y; zero cyclic sum
            for a in 0..=half {
                for b in a..=half {
                    for c in b..=half {
                        if a == b && b == c {
                            continue;
                        }
                        let seeds = [(a, b, c), (b, c, a)];
                        for (p0, p1, p2) in seeds {
                            let mut acc = BTreeMap::new();
                            // S(p0,p1,p2) = |p0,p1,p2> - |p1,p0,p2>
                            // E = 2 S(p0,p1,p2) - S(p1,p2,p0) - S(p2,p0,p1)
                            add_even_signs(&mut acc, p0, p1, p2, 2.0);
                            add_even_signs(&mut acc, p1, p0, p2, -2.0);
                            add_even_signs(&mut acc, p1, p2, p0, -1.0);
                            add_even_signs(&mut acc, p2, p1, p0, 1.0);
                            add_even_signs(&mut acc, p2, p0, p1, -1.0);
                            add_even_signs(&mut acc, p0, p2, p1, 1.0);
                            push_vec(&mut basis, &acc);
                        }
                    }
                }
            }
        }
        OhIrrep::T2gXY => {
            // Pure T_2g (xy) partner: odd in x, odd in y, even in z, symmetric under x<->y
            for a in 1..half {
                for b in a..half {
                    for c in 0..=half {
                        let mut acc = BTreeMap::new();
                        for (px, py) in [(a, b), (b, a)] {
                            for (x, sx) in [(px, 1.0), (refl(px), -1.0)] {
                                for (y, sy) in [(py, 1.0), (refl(py), -1.0)] {
                                    for sz in 0..2 {
                                        let z = if sz == 0 { c } else { refl(c) };
                                        *acc.entry(site_idx(x, y, z, l)).or_insert(0.0) += sx * sy;
                                    }
                                }
                            }
                        }
                        push_vec(&mut basis, &acc);
                    }
                }
            }
        }
    }
    basis
}

fn project_and_solve_subspace(
    l: usize,
    kind: StencilKind,
    t_hop: f64,
    v_pot: &[f64],
    basis: &[SparseBasisVec],
    num_states: usize,
) -> (Vec<f64>, Vec<Vec<f64>>, f64) {
    let dim = basis.len();
    let n3 = l * l * l;
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|n| n.w).sum();

    // Build reverse map: site -> Vec<(basis_idx, coeff)> (supports multiple overlapping basis vecs in Eg)
    let mut site_to_basis: Vec<Vec<(usize, f64)>> = vec![Vec::new(); n3];
    for (b_idx, vec_b) in basis.iter().enumerate() {
        for &(s, c) in vec_b {
            site_to_basis[s].push((b_idx, c));
        }
    }

    let mut h_red = vec![0.0; dim * dim];
    for col in 0..dim {
        for &(s, c_col) in &basis[col] {
            let x = s / (l * l);
            let rem = s % (l * l);
            let y = rem / l;
            let z = rem % l;
            let diag_val = (t_hop * w_sum + v_pot[s]) * c_col;
            for &(row, c_row) in &site_to_basis[s] {
                h_red[row * dim + col] += c_row * diag_val;
            }
            for nb in &nbrs {
                let nx = mod_pos(x as isize + nb.dx, l);
                let ny = mod_pos(y as isize + nb.dy, l);
                let nz = mod_pos(z as isize + nb.dz, l);
                let ns = site_idx(nx, ny, nz, l);
                let hop_val = -t_hop * nb.w * c_col;
                for &(row, c_row) in &site_to_basis[ns] {
                    h_red[row * dim + col] += c_row * hop_val;
                }
            }
        }
    }
    // Symmetrize numerically
    for i in 0..dim {
        for j in (i + 1)..dim {
            let avg = 0.5 * (h_red[i * dim + j] + h_red[j * dim + i]);
            h_red[i * dim + j] = avg;
            h_red[j * dim + i] = avg;
        }
    }

    let (vals, vecs) = symmetric_eigen(&h_red, dim);
    let take = num_states.min(dim);
    let mut energies = Vec::with_capacity(take);
    let mut states_3d = Vec::with_capacity(take);
    let mut max_res = 0.0f64;

    for k in 0..take {
        let e_k = vals[k];
        let mut psi = vec![0.0; n3];
        for b in 0..dim {
            let cb = vecs[b * dim + k];
            if cb.abs() > 1e-16 {
                for &(s, c_site) in &basis[b] {
                    psi[s] += cb * c_site;
                }
            }
        }
        let norm: f64 = psi.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut psi {
            *v /= norm;
        }
        let res = h3d_residual(l, kind, t_hop, v_pot, &psi, e_k);
        max_res = max_res.max(res);
        energies.push(e_k);
        states_3d.push(psi);
    }
    (energies, states_3d, max_res)
}

// =================================================================================================
// PART 1A: 3D HYDROGEN SHELL SPECTRUM (D_4 VS Z^3)
// =================================================================================================

struct HydrogenSpectrum {
    e_1s: f64,
    e_2s: f64,
    e_2px: f64,
    e_2py: f64,
    e_2pz: f64,
    e_3dz2: f64,
    e_3dx2y2: f64,
    e_3dxy: f64,
    r_1s: f64,
    r_2s: f64,
    r_2p: f64,
    r_3d_eg: f64,
    r_3d_t2g: f64,
    degeneracy_2p_err: f64,
    degeneracy_3d_eg_err: f64,
    crystal_field_3d_split: f64,
    max_3d_residual: f64,
    psi_1s: Vec<f64>,
    psi_2s: Vec<f64>,
    psi_2px: Vec<f64>,
    psi_2pz: Vec<f64>,
    psi_3dz2: Vec<f64>,
    psi_3dxy: Vec<f64>,
}

fn solve_hydrogen_3d(kernel: &PoissonKernel3D) -> HydrogenSpectrum {
    let l = kernel.l;
    let kind = kernel.kind;
    let v_pot: Vec<f64> = kernel.phi.iter().map(|&p| -G_COUL * p).collect();

    let b_a1g = build_oh_basis(l, OhIrrep::A1g);
    let b_t1ux = build_oh_basis(l, OhIrrep::T1uX);
    let b_t1uy = build_oh_basis(l, OhIrrep::T1uY);
    let b_t1uz = build_oh_basis(l, OhIrrep::T1uZ);
    let b_egz2 = build_oh_basis(l, OhIrrep::EgZ2);
    let b_egx2y2 = build_oh_basis(l, OhIrrep::EgX2Y2);
    let b_t2gxy = build_oh_basis(l, OhIrrep::T2gXY);

    let (e_s, mut v_s, r_s) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_a1g, 2);
    let (e_px, mut v_px, r_px) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_t1ux, 1);
    let (e_py, _v_py, r_py) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_t1uy, 1);
    let (e_pz, mut v_pz, r_pz) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_t1uz, 1);
    let (e_dz2, mut v_dz2, r_dz2) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_egz2, 1);
    let (e_dx2y2, _v_dx2y2, r_dx2y2) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_egx2y2, 1);
    let (e_dxy, mut v_dxy, r_dxy) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &b_t2gxy, 1);

    let mut psi_1s = v_s.remove(0);
    let mut psi_2s = v_s.remove(0);
    let mut psi_2px = v_px.remove(0);
    let mut psi_2pz = v_pz.remove(0);
    let mut psi_3dz2 = v_dz2.remove(0);
    let mut psi_3dxy = v_dxy.remove(0);

    canonicalize_sign(&mut psi_1s, |x, y, z| if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }, l);
    canonicalize_sign(&mut psi_2s, |x, y, z| if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }, l);
    canonicalize_sign(&mut psi_2px, |x, _, _| signed_coord(x, l), l);
    canonicalize_sign(&mut psi_2pz, |_, _, z| signed_coord(z, l), l);
    canonicalize_sign(
        &mut psi_3dz2,
        |x, y, z| {
            let sx = signed_coord(x, l);
            let sy = signed_coord(y, l);
            let sz = signed_coord(z, l);
            2.0 * sz * sz - sx * sx - sy * sy
        },
        l,
    );
    canonicalize_sign(&mut psi_3dxy, |x, y, _| signed_coord(x, l) * signed_coord(y, l), l);

    let degeneracy_2p_err = (e_px[0] - e_py[0])
        .abs()
        .max((e_px[0] - e_pz[0]).abs())
        .max((e_py[0] - e_pz[0]).abs());
    let degeneracy_3d_eg_err = (e_dz2[0] - e_dx2y2[0]).abs();
    let crystal_field_3d_split = (e_dz2[0] - e_dxy[0]).abs();
    let max_3d_residual = r_s
        .max(r_px)
        .max(r_py)
        .max(r_pz)
        .max(r_dz2)
        .max(r_dx2y2)
        .max(r_dxy);

    HydrogenSpectrum {
        e_1s: e_s[0],
        e_2s: e_s[1],
        e_2px: e_px[0],
        e_2py: e_py[0],
        e_2pz: e_pz[0],
        e_3dz2: e_dz2[0],
        e_3dx2y2: e_dx2y2[0],
        e_3dxy: e_dxy[0],
        r_1s: expectation_r(l, &psi_1s),
        r_2s: expectation_r(l, &psi_2s),
        r_2p: expectation_r(l, &psi_2pz),
        r_3d_eg: expectation_r(l, &psi_3dz2),
        r_3d_t2g: expectation_r(l, &psi_3dxy),
        degeneracy_2p_err,
        degeneracy_3d_eg_err,
        crystal_field_3d_split,
        max_3d_residual,
        psi_1s,
        psi_2s,
        psi_2px,
        psi_2pz,
        psi_3dz2,
        psi_3dxy,
    }
}

// =================================================================================================
// EXACT 3D A_1g COULOMB INTERACTION MATRIX M_{ab} FOR FAST MACHINE-PRECISION RHF / ROHF SCF
// =================================================================================================

struct A1gAtomWorkspace {
    l: usize,
    dim: usize,
    basis: Vec<SparseBasisVec>,
    t_mat: Vec<f64>,   // Kinetic matrix in A1g
    v1_mat: Vec<f64>,  // Unit nuclear attraction matrix (-g_coul * phi(r)) in A1g
    m_coul: Vec<f64>,  // Exact symmetric A1g Coulomb matrix M_{ab}
}

fn build_a1g_workspace(kernel: &PoissonKernel3D) -> A1gAtomWorkspace {
    let l = kernel.l;
    let kind = kernel.kind;
    let basis = build_oh_basis(l, OhIrrep::A1g);
    let dim = basis.len();
    let n3 = l * l * l;
    let nbrs = stencil_neighbors(kind);
    let w_sum: f64 = nbrs.iter().map(|n| n.w).sum();

    let mut site_to_row = vec![usize::MAX; n3];
    let mut site_to_c = vec![0.0; n3];
    for (b_idx, vec_b) in basis.iter().enumerate() {
        for &(s, c) in vec_b {
            site_to_row[s] = b_idx;
            site_to_c[s] = c;
        }
    }

    let mut t_mat = vec![0.0; dim * dim];
    let mut v1_mat = vec![0.0; dim * dim];
    for col in 0..dim {
        for &(s, c_col) in &basis[col] {
            let x = s / (l * l);
            let rem = s % (l * l);
            let y = rem / l;
            let z = rem % l;
            t_mat[col * dim + col] += T_HOP * w_sum * c_col * c_col;
            v1_mat[col * dim + col] += (-G_COUL * kernel.phi[s]) * c_col * c_col;
            for nb in &nbrs {
                let nx = mod_pos(x as isize + nb.dx, l);
                let ny = mod_pos(y as isize + nb.dy, l);
                let nz = mod_pos(z as isize + nb.dz, l);
                let ns = site_idx(nx, ny, nz, l);
                let row = site_to_row[ns];
                t_mat[row * dim + col] -= T_HOP * nb.w * c_col * site_to_c[ns];
            }
        }
    }

    // Exact A1g Coulomb interaction matrix:
    // M_{ab} = (g_coul / |orbit_b|) * sum_{y in orbit_b} phi(x_0 - y), x_0 in orbit_a.
    let mut m_coul = vec![0.0; dim * dim];
    for a in 0..dim {
        let s0 = basis[a][0].0;
        let x0 = (s0 / (l * l)) as isize;
        let y0 = ((s0 % (l * l)) / l) as isize;
        let z0 = (s0 % l) as isize;
        for b in 0..dim {
            let mut sum_phi = 0.0;
            for &(sb, _) in &basis[b] {
                let xb = (sb / (l * l)) as isize;
                let yb = ((sb % (l * l)) / l) as isize;
                let zb = (sb % l) as isize;
                let dx = mod_pos(x0 - xb, l);
                let dy = mod_pos(y0 - yb, l);
                let dz = mod_pos(z0 - zb, l);
                sum_phi += kernel.phi[site_idx(dx, dy, dz, l)];
            }
            m_coul[a * dim + b] = G_COUL * sum_phi / (basis[b].len() as f64);
        }
    }
    // Symmetrize numerically
    for a in 0..dim {
        for b in (a + 1)..dim {
            let avg = 0.5 * (m_coul[a * dim + b] + m_coul[b * dim + a]);
            m_coul[a * dim + b] = avg;
            m_coul[b * dim + a] = avg;
        }
    }

    A1gAtomWorkspace { l, dim, basis, t_mat, v1_mat, m_coul }
}

fn expand_a1g_vec(ws: &A1gAtomWorkspace, u: &[f64]) -> Vec<f64> {
    let n3 = ws.l * ws.l * ws.l;
    let mut psi = vec![0.0; n3];
    for (b, vec_b) in ws.basis.iter().enumerate() {
        let ub = u[b];
        for &(s, c) in vec_b {
            psi[s] += ub * c;
        }
    }
    if psi[0] < 0.0 {
        for v in &mut psi {
            *v = -*v;
        }
    }
    psi
}

/// Exact 3D two-electron integral (pq|rs) = sum_{x,y} psi_p(x) psi_q(x) g_coul phi(x-y) psi_r(y) psi_s(y).
fn eri_3d(
    kernel: &PoissonKernel3D,
    psi_p: &[f64],
    psi_q: &[f64],
    psi_r: &[f64],
    psi_s: &[f64],
) -> f64 {
    let n3 = psi_p.len();
    let mut rho_rs = vec![0.0; n3];
    for i in 0..n3 {
        rho_rs[i] = psi_r[i] * psi_s[i];
    }
    let v_rs = convolve_phi_3d(kernel, &rho_rs);
    let mut sum = 0.0;
    for i in 0..n3 {
        sum += psi_p[i] * psi_q[i] * v_rs[i];
    }
    G_COUL * sum
}

/// Solve closed-shell 1s^n RHF (n=2 for He / Li^+, n=3 for Bosonic Li 1s^3) to < 1e-13 SCF residual.
fn solve_closed_1s_scf(
    ws: &A1gAtomWorkspace,
    z_nuc: f64,
    n_elec: f64,
) -> (f64, Vec<f64>, Vec<f64>, f64) {
    let d = ws.dim;
    let mut h1 = vec![0.0; d * d];
    for i in 0..(d * d) {
        h1[i] = ws.t_mat[i] + z_nuc * ws.v1_mat[i];
    }
    let (_, vecs0) = symmetric_eigen(&h1, d);
    let mut u = vec![0.0; d];
    for i in 0..d {
        u[i] = vecs0[i * d];
    }
    let mut scf_res = 1.0;
    let j_factor = n_elec - 1.0; // 1.0 for 2-electron singlet (1s^2), 2.0 for 3-boson (1s^3)
    for _iter in 0..120 {
        let mut f_mat = h1.clone();
        for a in 0..d {
            let mut j_a = 0.0;
            for b in 0..d {
                j_a += ws.m_coul[a * d + b] * u[b] * u[b];
            }
            f_mat[a * d + a] += j_factor * j_a;
        }
        // Check residual ||F u - eps u||
        let mut fu = vec![0.0; d];
        for i in 0..d {
            let mut s = 0.0;
            for j in 0..d {
                s += f_mat[i * d + j] * u[j];
            }
            fu[i] = s;
        }
        let eps: f64 = (0..d).map(|i| u[i] * fu[i]).sum();
        scf_res = (0..d).map(|i| (fu[i] - eps * u[i]).powi(2)).sum::<f64>().sqrt();
        if scf_res < 1e-13 {
            break;
        }
        let (_, evecs) = symmetric_eigen(&f_mat, d);
        let mut u_new = vec![0.0; d];
        let mut ov = 0.0;
        for i in 0..d {
            u_new[i] = evecs[i * d];
            ov += u[i] * u_new[i];
        }
        let sgn = if ov < 0.0 { -1.0 } else { 1.0 };
        let mix = 0.5;
        let mut norm_sq = 0.0;
        for i in 0..d {
            u[i] = (1.0 - mix) * u[i] + mix * sgn * u_new[i];
            norm_sq += u[i] * u[i];
        }
        let inv = 1.0 / norm_sq.sqrt();
        for v in &mut u {
            *v *= inv;
        }
    }

    // Total energy E = n_elec * <u|h1|u> + (n_elec * (n_elec - 1) / 2) * J_{11}
    let mut h_exp = 0.0;
    for i in 0..d {
        for j in 0..d {
            h_exp += u[i] * h1[i * d + j] * u[j];
        }
    }
    let mut j11 = 0.0;
    for a in 0..d {
        for b in 0..d {
            j11 += u[a] * u[a] * ws.m_coul[a * d + b] * u[b] * u[b];
        }
    }
    let e_tot = n_elec * h_exp + 0.5 * n_elec * (n_elec - 1.0) * j11;
    let psi_3d = expand_a1g_vec(ws, &u);
    (e_tot, u, psi_3d, scf_res)
}

// =================================================================================================
// PART 1B: 3D D_4 HELIUM (Z = 2) RHF + FULL 3D 2-ELECTRON CI + HUND SPLITTING + FERMI HOLE
// =================================================================================================

struct HeliumResult {
    e_he_plus_1s: f64,
    e_he_rhf: f64,
    e_he_ci_singlet_ground: f64,
    e_he_corr: f64,
    ie1_he: f64,
    j_1s2s: f64,
    k_1s2s: f64,
    e_he_1s2s_ortho_triplet: f64,
    e_he_1s2s_para_singlet: f64,
    hund_ortho_para_split: f64,
    e_he_ci_triplet_lowest: f64,
    e_he_ci_singlet_excited: f64,
    he_r_1s2: f64,
    he_r_ortho: f64,
    he_r_para: f64,
    fermi_hole_same_spin_coinc: f64,
    fermi_hole_opp_spin_coinc: f64,
    rhf_scf_residual: f64,
    psi_1s: Vec<f64>,
    psi_2s: Vec<f64>,
}

fn solve_helium_3d(kernel: &PoissonKernel3D, ws: &A1gAtomWorkspace) -> HeliumResult {
    let l = kernel.l;
    let kind = kernel.kind;
    let n3 = l * l * l;
    let v_he: Vec<f64> = kernel.phi.iter().map(|&p| -2.0 * G_COUL * p).collect();

    // He^+ (Z = 2, 1 electron) exact 3D ground state
    let b_a1g = build_oh_basis(l, OhIrrep::A1g);
    let b_t1ux = build_oh_basis(l, OhIrrep::T1uX);
    let b_t1uy = build_oh_basis(l, OhIrrep::T1uY);
    let b_t1uz = build_oh_basis(l, OhIrrep::T1uZ);

    let (e_s_bare, _, _) = project_and_solve_subspace(l, kind, T_HOP, &v_he, &b_a1g, 1);
    let e_he_plus_1s = e_s_bare[0];

    // Closed-shell He RHF (1s^2) SCF
    let (e_he_rhf, u_rhf, psi_rhf_1s, rhf_scf_residual) = solve_closed_1s_scf(ws, 2.0, 2.0);

    // Build orthonormal 3D MO basis from the converged He RHF Fock operator F = h1 + J(1s_RHF)
    // so |1s_RHF^2> is strictly in the CI space -> guaranteed E_CI < E_RHF (E_corr < 0)!
    let mut rho_1s = vec![0.0; n3];
    for i in 0..n3 {
        rho_1s[i] = psi_rhf_1s[i] * psi_rhf_1s[i];
    }
    let j_1s_3d = convolve_phi_3d(kernel, &rho_1s);
    let mut v_fock_he = vec![0.0; n3];
    for i in 0..n3 {
        v_fock_he[i] = v_he[i] + G_COUL * j_1s_3d[i];
    }

    let (_, mut v_s, _) = project_and_solve_subspace(l, kind, T_HOP, &v_fock_he, &b_a1g, 3);
    let (_, mut v_px, _) = project_and_solve_subspace(l, kind, T_HOP, &v_fock_he, &b_t1ux, 1);
    let (_, mut v_py, _) = project_and_solve_subspace(l, kind, T_HOP, &v_fock_he, &b_t1uy, 1);
    let (_, mut v_pz, _) = project_and_solve_subspace(l, kind, T_HOP, &v_fock_he, &b_t1uz, 1);
    let _ = u_rhf;

    // 6 exact orthonormal 3D spatial orbitals from He Fock operator: [1s, 2s, 3s, 2px, 2py, 2pz]
    let mut orbs: Vec<Vec<f64>> = vec![
        v_s.remove(0),
        v_s.remove(0),
        v_s.remove(0),
        v_px.remove(0),
        v_py.remove(0),
        v_pz.remove(0),
    ];
    canonicalize_sign(&mut orbs[0], |x, y, z| if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }, l);
    canonicalize_sign(&mut orbs[1], |x, y, z| if x == 0 && y == 0 && z == 0 { 1.0 } else { 0.0 }, l);

    // Exact 1-electron core Hamiltonian matrix elements h_{pq} = <p | T + V_He | q>
    let m = orbs.len();
    let mut h1_mo = vec![0.0; m * m];
    for q in 0..m {
        let hq = apply_h3d(l, kind, T_HOP, &v_he, &orbs[q]);
        for p in 0..m {
            let mut acc = 0.0;
            for i in 0..n3 {
                acc += orbs[p][i] * hq[i];
            }
            h1_mo[p * m + q] = acc;
        }
    }

    // Precompute exact 3D Coulomb potentials V_{pq}(r) for all p <= q (21 convolutions)
    let mut v_pair: Vec<Vec<f64>> = vec![Vec::new(); m * m];
    for p in 0..m {
        for q in p..m {
            let mut rho = vec![0.0; n3];
            for i in 0..n3 {
                rho[i] = orbs[p][i] * orbs[q][i];
            }
            let vp = convolve_phi_3d(kernel, &rho);
            v_pair[p * m + q] = vp.clone();
            v_pair[q * m + p] = vp;
        }
    }
    let get_eri = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        let vrs = &v_pair[r * m + s];
        let mut acc = 0.0;
        for i in 0..n3 {
            acc += orbs[p][i] * orbs[q][i] * vrs[i];
        }
        G_COUL * acc
    };

    // Exact 1s 2s Slater integrals J_{12}, K_{12}
    let j_1s2s = get_eri(0, 0, 1, 1);
    let k_1s2s = get_eri(0, 1, 0, 1);
    let e_he_1s2s_ortho_triplet = h1_mo[0] + h1_mo[m + 1] + j_1s2s - k_1s2s;
    let e_he_1s2s_para_singlet = h1_mo[0] + h1_mo[m + 1] + j_1s2s + k_1s2s;
    let hund_ortho_para_split = e_he_1s2s_para_singlet - e_he_1s2s_ortho_triplet;

    // Exact 2-electron Singlet CI (symmetric spatial states |a b>_S, a <= b; dim = 21)
    let mut s_pairs = Vec::new();
    for a in 0..m {
        for b in a..m {
            s_pairs.push((a, b));
        }
    }
    let dim_s = s_pairs.len();
    let mut h_s = vec![0.0; dim_s * dim_s];
    for i in 0..dim_s {
        let (a, b) = s_pairs[i];
        for j in i..dim_s {
            let (c, d) = s_pairs[j];
            // 1-body matrix element <ab_S | h(1) + h(2) | cd_S>
            let h1_term = |p: usize, q: usize, r: usize, s: usize| -> f64 {
                (if q == s { h1_mo[p * m + r] } else { 0.0 })
                    + (if p == r { h1_mo[q * m + s] } else { 0.0 })
            };
            let one_body = if a == b && c == d {
                h1_term(a, a, c, c)
            } else if a == b && c != d {
                (h1_term(a, a, c, d) + h1_term(a, a, d, c)) / 2.0f64.sqrt()
            } else if a != b && c == d {
                (h1_term(a, b, c, c) + h1_term(b, a, c, c)) / 2.0f64.sqrt()
            } else {
                0.5 * (h1_term(a, b, c, d)
                    + h1_term(a, b, d, c)
                    + h1_term(b, a, c, d)
                    + h1_term(b, a, d, c))
            };
            let two_body = if a == b && c == d {
                get_eri(a, c, a, c)
            } else if a == b && c != d {
                2.0f64.sqrt() * get_eri(a, c, a, d)
            } else if a != b && c == d {
                2.0f64.sqrt() * get_eri(a, c, b, c)
            } else {
                get_eri(a, c, b, d) + get_eri(a, d, b, c)
            };
            let val = one_body + two_body;
            h_s[i * dim_s + j] = val;
            h_s[j * dim_s + i] = val;
        }
    }
    let (s_vals, s_vecs) = symmetric_eigen(&h_s, dim_s);
    let e_he_ci_singlet_ground = s_vals[0];
    let e_he_ci_singlet_excited = s_vals[1];

    // Exact 2-electron Triplet CI (antisymmetric spatial states |a b>_A, a < b; dim = 15)
    let mut t_pairs = Vec::new();
    for a in 0..m {
        for b in (a + 1)..m {
            t_pairs.push((a, b));
        }
    }
    let dim_t = t_pairs.len();
    let mut h_t = vec![0.0; dim_t * dim_t];
    for i in 0..dim_t {
        let (a, b) = t_pairs[i];
        for j in i..dim_t {
            let (c, d) = t_pairs[j];
            let h1_term = |p: usize, q: usize, r: usize, s: usize| -> f64 {
                (if q == s { h1_mo[p * m + r] } else { 0.0 })
                    + (if p == r { h1_mo[q * m + s] } else { 0.0 })
            };
            let one_body = 0.5
                * (h1_term(a, b, c, d)
                    - h1_term(a, b, d, c)
                    - h1_term(b, a, c, d)
                    + h1_term(b, a, d, c));
            let two_body = get_eri(a, c, b, d) - get_eri(a, d, b, c);
            let val = one_body + two_body;
            h_t[i * dim_t + j] = val;
            h_t[j * dim_t + i] = val;
        }
    }
    let (t_vals, t_vecs) = symmetric_eigen(&h_t, dim_t);
    let e_he_ci_triplet_lowest = t_vals[0];

    // Exact 3D one-electron mean radii <r> = 0.5 * <Psi | r_1 + r_2 | Psi> from the solved He CI states
    let mut r_mo = vec![0.0; m * m];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let rr = min_image_radius(x, y, z, l);
                for p in 0..m {
                    let vp = orbs[p][idx] * rr;
                    for q in p..m {
                        r_mo[p * m + q] += vp * orbs[q][idx];
                    }
                }
            }
        }
    }
    for p in 0..m {
        for q in (p + 1)..m {
            r_mo[q * m + p] = r_mo[p * m + q];
        }
    }
    let r1_term = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        (if q == s { r_mo[p * m + r] } else { 0.0 })
            + (if p == r { r_mo[q * m + s] } else { 0.0 })
    };
    let eval_singlet_r = |col: usize| -> f64 {
        let mut acc = 0.0;
        for i in 0..dim_s {
            let ci = s_vecs[i * dim_s + col];
            let (a, b) = s_pairs[i];
            for j in 0..dim_s {
                let cj = s_vecs[j * dim_s + col];
                let (c, d) = s_pairs[j];
                let ob = if a == b && c == d {
                    r1_term(a, a, c, c)
                } else if a == b && c != d {
                    (r1_term(a, a, c, d) + r1_term(a, a, d, c)) / 2.0f64.sqrt()
                } else if a != b && c == d {
                    (r1_term(a, b, c, c) + r1_term(b, a, c, c)) / 2.0f64.sqrt()
                } else {
                    0.5 * (r1_term(a, b, c, d)
                        + r1_term(a, b, d, c)
                        + r1_term(b, a, c, d)
                        + r1_term(b, a, d, c))
                };
                acc += ci * cj * ob;
            }
        }
        0.5 * acc
    };
    let eval_triplet_r = |col: usize| -> f64 {
        let mut acc = 0.0;
        for i in 0..dim_t {
            let ci = t_vecs[i * dim_t + col];
            let (a, b) = t_pairs[i];
            for j in 0..dim_t {
                let cj = t_vecs[j * dim_t + col];
                let (c, d) = t_pairs[j];
                let ob = 0.5
                    * (r1_term(a, b, c, d)
                        - r1_term(a, b, d, c)
                        - r1_term(b, a, c, d)
                        + r1_term(b, a, d, c));
                acc += ci * cj * ob;
            }
        }
        0.5 * acc
    };
    let he_r_1s2 = eval_singlet_r(0);
    let he_r_para = eval_singlet_r(1);
    let he_r_ortho = eval_triplet_r(0);

    // Exact Fermi exchange hole on the 3D D_4 lattice for 1s2s triplet vs singlet:
    // psi_T(r1, r2) = (phi1(r1)phi2(r2) - phi2(r1)phi1(r2))/sqrt(2) -> sum_r |psi_T(r,r)|^2 = 0
    // psi_S(r1, r2) = (phi1(r1)phi2(r2) + phi2(r1)phi1(r2))/sqrt(2) -> sum_r |psi_S(r,r)|^2 = 2 sum_r phi1(r)^2 phi2(r)^2 > 0
    let mut same_spin_coinc = 0.0;
    let mut opp_spin_coinc = 0.0;
    for r in 0..n3 {
        let a_term = (orbs[0][r] * orbs[1][r] - orbs[1][r] * orbs[0][r]) / 2.0f64.sqrt();
        let s_term = (orbs[0][r] * orbs[1][r] + orbs[1][r] * orbs[0][r]) / 2.0f64.sqrt();
        same_spin_coinc += a_term * a_term;
        opp_spin_coinc += s_term * s_term;
    }

    HeliumResult {
        e_he_plus_1s,
        e_he_rhf,
        e_he_ci_singlet_ground,
        e_he_corr: e_he_ci_singlet_ground - e_he_rhf,
        ie1_he: e_he_plus_1s - e_he_ci_singlet_ground,
        j_1s2s,
        k_1s2s,
        e_he_1s2s_ortho_triplet,
        e_he_1s2s_para_singlet,
        hund_ortho_para_split,
        e_he_ci_triplet_lowest,
        e_he_ci_singlet_excited,
        he_r_1s2,
        he_r_ortho,
        he_r_para,
        fermi_hole_same_spin_coinc: same_spin_coinc,
        fermi_hole_opp_spin_coinc: opp_spin_coinc,
        rhf_scf_residual,
        psi_1s: psi_rhf_1s,
        psi_2s: orbs[1].clone(),
    }
}

// =================================================================================================
// PART 1C: 3D D_4 LITHIUM (Z = 3) ROHF (1s^2 2s) VS BOSONIC 1s^3 NEGATIVE CONTROL
// =================================================================================================

struct LithiumResult {
    e_li_plus_1s2: f64,
    e_li_pauli_rohf: f64,
    e_li_boson_1s3: f64,
    pauli_stability_gap: f64,
    ie1_li: f64,
    r_1s_core: f64,
    r_2s_valence: f64,
    r_1s_boson: f64,
    shell_radius_ratio_2s_over_1s: f64,
    rohf_scf_residual: f64,
    rohf_full_3d_verify_err: f64,
    boson_scf_residual: f64,
    psi_1s_core: Vec<f64>,
    psi_2s_valence: Vec<f64>,
    psi_boson_1s: Vec<f64>,
}

fn solve_lithium_3d(kernel: &PoissonKernel3D, ws: &A1gAtomWorkspace) -> LithiumResult {
    let l = kernel.l;
    let d = ws.dim;
    let mut h1 = vec![0.0; d * d];
    for i in 0..(d * d) {
        h1[i] = ws.t_mat[i] + 3.0 * ws.v1_mat[i];
    }

    // Li^+ (1s^2) closed-shell RHF
    let (e_li_plus_1s2, _, _, _) = solve_closed_1s_scf(ws, 3.0, 2.0);
    // Bosonic Li (1s^3) unphysical collapse control
    let (e_li_boson_1s3, _, psi_boson_1s, boson_scf_residual) = solve_closed_1s_scf(ws, 3.0, 3.0);

    // Initialize u1 (1s) and u2 (2s) from bare Z=3 Hamiltonian
    let (_, vecs0) = symmetric_eigen(&h1, d);
    let mut u1 = vec![0.0; d];
    let mut u2 = vec![0.0; d];
    for i in 0..d {
        u1[i] = vecs0[i * d];
        u2[i] = vecs0[i * d + 1];
    }

    // Exact Guest-Saunders unified ROHF SCF for 1s^2 2s:
    // E(u1, u2) = 2 h11 + h22 + J11 + 2 J12 - K12
    // F_c = h1 + J1 + J2 - 0.5 K2
    // F_o = h1 + 2 J1 - K1
    let mut rohf_res = 1.0;
    for _iter in 0..250 {
        let mut fc = h1.clone();
        let mut fo = h1.clone();
        for a in 0..d {
            let mut j1_a = 0.0;
            let mut j2_a = 0.0;
            for b in 0..d {
                let mab = ws.m_coul[a * d + b];
                j1_a += mab * u1[b] * u1[b];
                j2_a += mab * u2[b] * u2[b];
            }
            fc[a * d + a] += j1_a + j2_a;
            fo[a * d + a] += 2.0 * j1_a;
            for b in 0..d {
                let mab = ws.m_coul[a * d + b];
                fc[a * d + b] -= 0.5 * u2[a] * u2[b] * mab;
                fo[a * d + b] -= u1[a] * u1[b] * mab;
            }
        }

        // Compute exact ROHF gradients:
        // g_c = (I - P12) Fc u1, g_o = (I - P12) Fo u2, g_co = <u2 | 2 Fc - Fo | u1>
        let mut fc_u1 = vec![0.0; d];
        let mut fo_u2 = vec![0.0; d];
        let mut fo_u1 = vec![0.0; d];
        for i in 0..d {
            let mut s1 = 0.0;
            let mut s2 = 0.0;
            let mut s3 = 0.0;
            for j in 0..d {
                s1 += fc[i * d + j] * u1[j];
                s2 += fo[i * d + j] * u2[j];
                s3 += fo[i * d + j] * u1[j];
            }
            fc_u1[i] = s1;
            fo_u2[i] = s2;
            fo_u1[i] = s3;
        }
        let fc11: f64 = (0..d).map(|i| u1[i] * fc_u1[i]).sum();
        let fc21: f64 = (0..d).map(|i| u2[i] * fc_u1[i]).sum();
        let fo12: f64 = (0..d).map(|i| u1[i] * fo_u2[i]).sum();
        let fo22: f64 = (0..d).map(|i| u2[i] * fo_u2[i]).sum();
        let fo21: f64 = (0..d).map(|i| u2[i] * fo_u1[i]).sum();

        let mut g_cv_sq = 0.0;
        let mut g_ov_sq = 0.0;
        for i in 0..d {
            let rc = fc_u1[i] - fc11 * u1[i] - fc21 * u2[i];
            let ro = fo_u2[i] - fo12 * u1[i] - fo22 * u2[i];
            g_cv_sq += rc * rc;
            g_ov_sq += ro * ro;
        }
        let g_co = (2.0 * fc21 - fo21).abs();
        rohf_res = g_cv_sq.sqrt().max(g_ov_sq.sqrt()).max(g_co);
        if rohf_res < 1e-12 {
            break;
        }

        // Build unified Guest-Saunders ROHF Fock matrix F_eff:
        // F_eff = P_c Fc P_c + P_o Fo P_o + P_v Fc P_v
        //       + (P_c Fc P_v + h.c.) + (P_o Fo P_v + h.c.) + (P_c (2Fc - Fo) P_o + h.c.)
        // Since P_v = I - P_c - P_o, build F_eff cleanly in the original basis.
        let mut f_eff = vec![0.0; d * d];
        let mut fc_u2 = vec![0.0; d];
        for i in 0..d {
            let mut s = 0.0;
            for j in 0..d {
                s += fc[i * d + j] * u2[j];
            }
            fc_u2[i] = s;
        }
        let fc22: f64 = (0..d).map(|i| u2[i] * fc_u2[i]).sum();

        for i in 0..d {
            for j in 0..d {
                // P_v Fc P_v = Fc - P_c Fc - Fc P_c - P_o Fc - Fc P_o
                //              + P_c Fc P_c + P_o Fc P_o + P_c Fc P_o + P_o Fc P_c
                let pv_fc_pv = fc[i * d + j]
                    - u1[i] * fc_u1[j]
                    - fc_u1[i] * u1[j]
                    - u2[i] * fc_u2[j]
                    - fc_u2[i] * u2[j]
                    + u1[i] * u1[j] * fc11
                    + u2[i] * u2[j] * fc22
                    + (u1[i] * u2[j] + u2[i] * u1[j]) * fc21;

                // c-v + v-c: u1 (Fc u1 - fc11 u1 - fc21 u2)^T + sym
                let rc_j = fc_u1[j] - fc11 * u1[j] - fc21 * u2[j];
                let rc_i = fc_u1[i] - fc11 * u1[i] - fc21 * u2[i];
                let cv = u1[i] * rc_j + rc_i * u1[j];

                // o-v + v-o: u2 (Fo u2 - fo12 u1 - fo22 u2)^T + sym
                let ro_j = fo_u2[j] - fo12 * u1[j] - fo22 * u2[j];
                let ro_i = fo_u2[i] - fo12 * u1[i] - fo22 * u2[i];
                let ov = u2[i] * ro_j + ro_i * u2[j];

                // c-o + o-c: (2 fc21 - fo21) * (u1 u2^T + u2 u1^T)
                let co = (2.0 * fc21 - fo21) * (u1[i] * u2[j] + u2[i] * u1[j]);

                // c-c and o-o blocks (level-shifted slightly if needed, no shift at convergence)
                let cc = fc11 * u1[i] * u1[j];
                let oo = fo22 * u2[i] * u2[j];

                // Virtual level shift (+0.5 * P_v) stabilizes open-shell convergence without changing fixed point
                let pv_ij = (if i == j { 1.0 } else { 0.0 }) - u1[i] * u1[j] - u2[i] * u2[j];
                f_eff[i * d + j] = pv_fc_pv + 0.5 * pv_ij + cv + ov + co + cc + oo;
            }
        }

        // Symmetrize
        for i in 0..d {
            for j in (i + 1)..d {
                let avg = 0.5 * (f_eff[i * d + j] + f_eff[j * d + i]);
                f_eff[i * d + j] = avg;
                f_eff[j * d + i] = avg;
            }
        }

        let (_, evecs) = symmetric_eigen(&f_eff, d);
        let mut n1 = vec![0.0; d];
        let mut n2 = vec![0.0; d];
        let mut ov1 = 0.0;
        let mut ov2 = 0.0;
        for i in 0..d {
            n1[i] = evecs[i * d];
            n2[i] = evecs[i * d + 1];
            ov1 += u1[i] * n1[i];
            ov2 += u2[i] * n2[i];
        }
        let s1 = if ov1 < 0.0 { -1.0 } else { 1.0 };
        let s2 = if ov2 < 0.0 { -1.0 } else { 1.0 };
        let mix = 0.55;
        for i in 0..d {
            u1[i] = (1.0 - mix) * u1[i] + mix * s1 * n1[i];
            u2[i] = (1.0 - mix) * u2[i] + mix * s2 * n2[i];
        }
        // Re-orthonormalize (u1, u2)
        let norm1 = u1.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut u1 {
            *v /= norm1;
        }
        let dot12: f64 = (0..d).map(|i| u1[i] * u2[i]).sum();
        for i in 0..d {
            u2[i] -= dot12 * u1[i];
        }
        let norm2 = u2.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut u2 {
            *v /= norm2;
        }
    }

    // Compute exact ROHF energy in A1g basis AND independently cross-verify via full 3D convolution!
    let mut h11 = 0.0;
    let mut h22 = 0.0;
    for i in 0..d {
        for j in 0..d {
            h11 += u1[i] * h1[i * d + j] * u1[j];
            h22 += u2[i] * h1[i * d + j] * u2[j];
        }
    }
    let mut j11 = 0.0;
    let mut j12 = 0.0;
    let mut k12 = 0.0;
    for a in 0..d {
        for b in 0..d {
            let mab = ws.m_coul[a * d + b];
            j11 += u1[a] * u1[a] * mab * u1[b] * u1[b];
            j12 += u1[a] * u1[a] * mab * u2[b] * u2[b];
            k12 += u1[a] * u2[a] * mab * u1[b] * u2[b];
        }
    }
    let e_li_pauli_rohf = 2.0 * h11 + h22 + j11 + 2.0 * j12 - k12;

    let psi_1s_core = expand_a1g_vec(ws, &u1);
    let psi_2s_valence = expand_a1g_vec(ws, &u2);

    // Full 3D independent energy verification via exact 3D cosine-DFT ERIs
    let v_li: Vec<f64> = kernel.phi.iter().map(|&p| -3.0 * G_COUL * p).collect();
    let h_psi1 = apply_h3d(l, kernel.kind, T_HOP, &v_li, &psi_1s_core);
    let h_psi2 = apply_h3d(l, kernel.kind, T_HOP, &v_li, &psi_2s_valence);
    let h11_3d: f64 = (0..psi_1s_core.len()).map(|i| psi_1s_core[i] * h_psi1[i]).sum();
    let h22_3d: f64 = (0..psi_2s_valence.len()).map(|i| psi_2s_valence[i] * h_psi2[i]).sum();
    let j11_3d = eri_3d(kernel, &psi_1s_core, &psi_1s_core, &psi_1s_core, &psi_1s_core);
    let j12_3d = eri_3d(kernel, &psi_1s_core, &psi_1s_core, &psi_2s_valence, &psi_2s_valence);
    let k12_3d = eri_3d(kernel, &psi_1s_core, &psi_2s_valence, &psi_1s_core, &psi_2s_valence);
    let e_3d_check = 2.0 * h11_3d + h22_3d + j11_3d + 2.0 * j12_3d - k12_3d;
    let rohf_full_3d_verify_err = (e_li_pauli_rohf - e_3d_check).abs();

    let r_1s_core = expectation_r(l, &psi_1s_core);
    let r_2s_valence = expectation_r(l, &psi_2s_valence);
    let r_1s_boson = expectation_r(l, &psi_boson_1s);

    LithiumResult {
        e_li_plus_1s2,
        e_li_pauli_rohf,
        e_li_boson_1s3,
        pauli_stability_gap: e_li_pauli_rohf - e_li_boson_1s3,
        ie1_li: e_li_plus_1s2 - e_li_pauli_rohf,
        r_1s_core,
        r_2s_valence,
        r_1s_boson,
        shell_radius_ratio_2s_over_1s: r_2s_valence / r_1s_core,
        rohf_scf_residual: rohf_res,
        rohf_full_3d_verify_err,
        boson_scf_residual,
        psi_1s_core,
        psi_2s_valence,
        psi_boson_1s,
    }
}

// =================================================================================================
// PART 1D: 3D D_4 MOLECULAR BONDING (H_2^+ AND H_2 FULL 3D CI) + ORIENTATION ISOTROPY
// =================================================================================================

fn build_d4h_axial_basis(l: usize, r_bond: usize, gerade: bool) -> Vec<SparseBasisVec> {
    let half = l / 2;
    let refl = |u: usize| (l - u) % l;
    let inv_x = |x: usize| (r_bond + l - (x % l)) % l;
    let sgn_inv = if gerade { 1.0 } else { -1.0 };

    let mut visited_x = vec![false; l];
    let mut x_pairs = Vec::new();
    for x in 0..l {
        if visited_x[x] {
            continue;
        }
        let xp = inv_x(x);
        visited_x[x] = true;
        visited_x[xp] = true;
        x_pairs.push((x, xp));
    }

    let mut basis = Vec::new();
    for &(x1, x2) in &x_pairs {
        for b in 0..=half {
            for c in b..=half {
                let mut acc = BTreeMap::new();
                for (yy, zz) in [(b, c), (c, b)] {
                    for sy in 0..2 {
                        let y = if sy == 0 { yy } else { refl(yy) };
                        for sz in 0..2 {
                            let z = if sz == 0 { zz } else { refl(zz) };
                            *acc.entry(site_idx(x1, y, z, l)).or_insert(0.0) += 1.0;
                            *acc.entry(site_idx(x2, y, z, l)).or_insert(0.0) += sgn_inv;
                        }
                    }
                }
                let norm_sq: f64 = acc.values().map(|v| v * v).sum();
                if norm_sq > 1e-12 {
                    let inv = 1.0 / norm_sq.sqrt();
                    let entries: SparseBasisVec = acc
                        .into_iter()
                        .filter(|(_, v)| v.abs() > 1e-14)
                        .map(|(s, v)| (s, v * inv))
                        .collect();
                    basis.push(entries);
                }
            }
        }
    }
    basis
}

/// General 3D Lanczos (full reorthogonalization) for arbitrary nuclear geometry (e.g., (2,2,1), (2,2,0)).
fn solve_3d_lanczos_lowest(
    l: usize,
    kind: StencilKind,
    v_pot: &[f64],
    seed_vec: &[f64],
    num_steps: usize,
    num_states: usize,
) -> (Vec<f64>, Vec<Vec<f64>>, f64) {
    let n3 = l * l * l;
    let m = num_steps.min(n3);
    let mut q: Vec<Vec<f64>> = Vec::with_capacity(m);
    let mut q0 = seed_vec.to_vec();
    let n0 = q0.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in &mut q0 {
        *v /= n0;
    }
    q.push(q0);

    let mut alpha = Vec::with_capacity(m);
    let mut beta = Vec::with_capacity(m);

    for k in 0..m {
        let mut w = apply_h3d(l, kind, T_HOP, v_pot, &q[k]);
        if k > 0 {
            let b_prev = beta[k - 1];
            for i in 0..n3 {
                w[i] -= b_prev * q[k - 1][i];
            }
        }
        let a_k: f64 = (0..n3).map(|i| q[k][i] * w[i]).sum();
        alpha.push(a_k);
        for i in 0..n3 {
            w[i] -= a_k * q[k][i];
        }
        // Double Gram-Schmidt full reorthogonalization
        for _ in 0..2 {
            for j in 0..=k {
                let dot: f64 = (0..n3).map(|i| q[j][i] * w[i]).sum();
                for i in 0..n3 {
                    w[i] -= dot * q[j][i];
                }
            }
        }
        let b_k = w.iter().map(|v| v * v).sum::<f64>().sqrt();
        if k + 1 < m {
            if b_k < 1e-14 {
                break;
            }
            beta.push(b_k);
            let inv = 1.0 / b_k;
            for v in &mut w {
                *v *= inv;
            }
            q.push(w);
        }
    }

    let dim = alpha.len();
    let mut t_mat = vec![0.0; dim * dim];
    for i in 0..dim {
        t_mat[i * dim + i] = alpha[i];
        if i + 1 < dim {
            t_mat[i * dim + (i + 1)] = beta[i];
            t_mat[(i + 1) * dim + i] = beta[i];
        }
    }
    let (vals, vecs) = symmetric_eigen(&t_mat, dim);
    let take = num_states.min(dim);
    let mut out_e = Vec::with_capacity(take);
    let mut out_v = Vec::with_capacity(take);
    let mut max_res = 0.0f64;
    for s in 0..take {
        let mut psi = vec![0.0; n3];
        for j in 0..dim {
            let cj = vecs[j * dim + s];
            for i in 0..n3 {
                psi[i] += cj * q[j][i];
            }
        }
        let norm = psi.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut psi {
            *v /= norm;
        }
        let res = h3d_residual(l, kind, T_HOP, v_pot, &psi, vals[s]);
        max_res = max_res.max(res);
        out_e.push(vals[s]);
        out_v.push(psi);
    }
    (out_e, out_v, max_res)
}

fn diatomic_nuclear_pot(kernel: &PoissonKernel3D, r_b: (usize, usize, usize)) -> Vec<f64> {
    let l = kernel.l;
    let n3 = l * l * l;
    let (bx, by, bz) = r_b;
    let mut v = vec![0.0; n3];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let dx = mod_pos(x as isize - bx as isize, l);
                let dy = mod_pos(y as isize - by as isize, l);
                let dz = mod_pos(z as isize - bz as isize, l);
                let idx_b = site_idx(dx, dy, dz, l);
                v[idx] = -G_COUL * (kernel.phi[idx] + kernel.phi[idx_b]);
            }
        }
    }
    v
}

struct DiatomicPoint {
    r: usize,
    v_nn: f64,
    e_h2_plus_sigma_g: f64,
    e_h2_plus_sigma_u: f64,
    e_h2_singlet: f64,
    e_h2_triplet: f64,
    r_mean_sg: f64,
    r_mean_su: f64,
    r_mean_singlet: f64,
    r_mean_triplet: f64,
    singlet_double_occ: f64,
    triplet_double_occ: f64,
    psi_sigma_g: Vec<f64>,
    psi_sigma_u: Vec<f64>,
}

fn solve_diatomic_axial_point(kernel: &PoissonKernel3D, r_bond: usize) -> DiatomicPoint {
    let l = kernel.l;
    let kind = kernel.kind;
    let n3 = l * l * l;
    let v_pot = diatomic_nuclear_pot(kernel, (r_bond, 0, 0));
    let v_nn = G_COUL * kernel.phi[site_idx(r_bond, 0, 0, l)];

    let bg = build_d4h_axial_basis(l, r_bond, true);
    let bu = build_d4h_axial_basis(l, r_bond, false);
    let ng = 4usize.min(bg.len());
    let nu = 3usize.min(bu.len());

    let (eg, mut vg, _) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &bg, ng);
    let (eu, mut vu, _) = project_and_solve_subspace(l, kind, T_HOP, &v_pot, &bu, nu);

    // Canonicalize signs of 1sigma_g and 1sigma_u
    if !vg.is_empty() && vg[0][0] < 0.0 {
        for v in &mut vg[0] {
            *v = -*v;
        }
    }
    if !vu.is_empty() {
        let probe_x = if r_bond == 0 { 1 } else { 0 };
        if vu[0][site_idx(probe_x, 0, 0, l)] < 0.0 {
            for v in &mut vu[0] {
                *v = -*v;
            }
        }
    }

    let e_h2_plus_sigma_g = eg[0] + v_nn;
    let e_h2_plus_sigma_u = eu[0] + v_nn;

    // Combine MOs: [0..ng) are gerade, [ng..ng+nu) are ungerade
    let m = ng + nu;
    let mut eps = Vec::with_capacity(m);
    let mut mos: Vec<Vec<f64>> = Vec::with_capacity(m);
    for i in 0..ng {
        eps.push(eg[i]);
        mos.push(vg[i].clone());
    }
    for i in 0..nu {
        eps.push(eu[i]);
        mos.push(vu[i].clone());
    }

    // Precompute exact 3D Coulomb potentials for needed MO pairs
    let mut v_pair: Vec<Vec<f64>> = vec![Vec::new(); m * m];
    for p in 0..m {
        for q in p..m {
            let mut rho = vec![0.0; n3];
            for i in 0..n3 {
                rho[i] = mos[p][i] * mos[q][i];
            }
            let vp = convolve_phi_3d(kernel, &rho);
            v_pair[p * m + q] = vp.clone();
            v_pair[q * m + p] = vp;
        }
    }
    let get_eri = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        let vrs = &v_pair[r * m + s];
        let mut acc = 0.0;
        for i in 0..n3 {
            acc += mos[p][i] * mos[q][i] * vrs[i];
        }
        G_COUL * acc
    };

    // Gerade singlet CI (^1 Sigma_g^+): g x g and u x u pairs
    let mut s_pairs = Vec::new();
    for a in 0..ng {
        for b in a..ng {
            s_pairs.push((a, b));
        }
    }
    for a in ng..m {
        for b in a..m {
            s_pairs.push((a, b));
        }
    }
    let dim_s = s_pairs.len();
    let mut h_s = vec![0.0; dim_s * dim_s];
    for i in 0..dim_s {
        let (a, b) = s_pairs[i];
        for j in i..dim_s {
            let (c, d) = s_pairs[j];
            let mut val = if i == j { eps[a] + eps[b] + v_nn } else { 0.0 };
            let raw = if a == b && c == d {
                get_eri(a, c, a, c)
            } else if a == b && c != d {
                2.0f64.sqrt() * get_eri(a, c, a, d)
            } else if a != b && c == d {
                2.0f64.sqrt() * get_eri(a, c, b, c)
            } else {
                get_eri(a, c, b, d) + get_eri(a, d, b, c)
            };
            val += raw;
            h_s[i * dim_s + j] = val;
            h_s[j * dim_s + i] = val;
        }
    }
    let (s_vals, s_vecs) = symmetric_eigen(&h_s, dim_s);
    let e_h2_singlet = s_vals[0];

    // Measure singlet same-site double occupancy sum_r |Psi_S(r,r)|^2
    let mut sing_double_occ = 0.0;
    for r in 0..n3 {
        let mut amp = 0.0;
        for idx in 0..dim_s {
            let c0 = s_vecs[idx * dim_s];
            let (a, b) = s_pairs[idx];
            if a == b {
                amp += c0 * mos[a][r] * mos[a][r];
            } else {
                amp += c0 * 2.0f64.sqrt() * mos[a][r] * mos[b][r];
            }
        }
        sing_double_occ += amp * amp;
    }

    // Ungerade triplet CI (^3 Sigma_u^+): g x u antisymmetric pairs
    let mut t_pairs = Vec::new();
    for a in 0..ng {
        for b in ng..m {
            t_pairs.push((a, b));
        }
    }
    let dim_t = t_pairs.len();
    let mut h_t = vec![0.0; dim_t * dim_t];
    for i in 0..dim_t {
        let (a, b) = t_pairs[i];
        for j in i..dim_t {
            let (c, d) = t_pairs[j];
            let mut val = if i == j { eps[a] + eps[b] + v_nn } else { 0.0 };
            val += get_eri(a, c, b, d) - get_eri(a, d, b, c);
            h_t[i * dim_t + j] = val;
            h_t[j * dim_t + i] = val;
        }
    }
    let (t_vals, t_vecs) = symmetric_eigen(&h_t, dim_t);
    let e_h2_triplet = t_vals[0];

    // Measure triplet same-site double occupancy directly from the solved triplet CI eigenvector
    let mut triplet_double_occ = 0.0;
    for r in 0..n3 {
        let mut amp = 0.0;
        for idx in 0..dim_t {
            let c0 = t_vecs[idx * dim_t];
            let (a, b) = t_pairs[idx];
            let ma = mos[a][r];
            let mb = mos[b][r];
            amp += c0 * (ma * mb - mb * ma) / 2.0f64.sqrt();
        }
        triplet_double_occ += amp * amp;
    }

    // Exact 3D mean radii <r> measured from the bond midpoint (r_bond/2, 0, 0)
    let mut r_mo = vec![0.0; m * m];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let idx = site_idx(x, y, z, l);
                let rr = diatomic_midpoint_radius(x, y, z, r_bond, l);
                for p in 0..m {
                    let vp = mos[p][idx] * rr;
                    for q in p..m {
                        r_mo[p * m + q] += vp * mos[q][idx];
                    }
                }
            }
        }
    }
    for p in 0..m {
        for q in (p + 1)..m {
            r_mo[q * m + p] = r_mo[p * m + q];
        }
    }
    let r_mean_sg = r_mo[0];
    let r_mean_su = r_mo[ng * m + ng];
    let r1_term = |p: usize, q: usize, r: usize, s: usize| -> f64 {
        (if q == s { r_mo[p * m + r] } else { 0.0 })
            + (if p == r { r_mo[q * m + s] } else { 0.0 })
    };
    let mut r_sing_acc = 0.0;
    for i in 0..dim_s {
        let ci = s_vecs[i * dim_s];
        let (a, b) = s_pairs[i];
        for j in 0..dim_s {
            let cj = s_vecs[j * dim_s];
            let (c, d) = s_pairs[j];
            let ob = if a == b && c == d {
                r1_term(a, a, c, c)
            } else if a == b && c != d {
                (r1_term(a, a, c, d) + r1_term(a, a, d, c)) / 2.0f64.sqrt()
            } else if a != b && c == d {
                (r1_term(a, b, c, c) + r1_term(b, a, c, c)) / 2.0f64.sqrt()
            } else {
                0.5 * (r1_term(a, b, c, d)
                    + r1_term(a, b, d, c)
                    + r1_term(b, a, c, d)
                    + r1_term(b, a, d, c))
            };
            r_sing_acc += ci * cj * ob;
        }
    }
    let r_mean_singlet = 0.5 * r_sing_acc;

    let mut r_trip_acc = 0.0;
    for i in 0..dim_t {
        let ci = t_vecs[i * dim_t];
        let (a, b) = t_pairs[i];
        for j in 0..dim_t {
            let cj = t_vecs[j * dim_t];
            let (c, d) = t_pairs[j];
            let ob = 0.5
                * (r1_term(a, b, c, d)
                    - r1_term(a, b, d, c)
                    - r1_term(b, a, c, d)
                    + r1_term(b, a, d, c));
            r_trip_acc += ci * cj * ob;
        }
    }
    let r_mean_triplet = 0.5 * r_trip_acc;

    DiatomicPoint {
        r: r_bond,
        v_nn,
        e_h2_plus_sigma_g,
        e_h2_plus_sigma_u,
        e_h2_singlet,
        e_h2_triplet,
        r_mean_sg,
        r_mean_su,
        r_mean_singlet,
        r_mean_triplet,
        singlet_double_occ: sing_double_occ,
        triplet_double_occ,
        psi_sigma_g: vg[0].clone(),
        psi_sigma_u: vu[0].clone(),
    }
}

struct MolecularResult {
    points: Vec<DiatomicPoint>,
    h2_plus_r_eq: usize,
    h2_plus_e_min: f64,
    h2_plus_de: f64,
    h2_r_eq: usize,
    h2_e_min: f64,
    h2_de: f64,
    h2_inner_wall_excess: f64,
    h2_triplet_min_above_2h_bond_region: f64,
    h2_triplet_min_above_2h_all_r: f64,
    // Orientation isotropy: exact equal-radius |R|=3 axial (3,0,0) vs off-axis (2,2,1), plus diagonal (1,1,0)
    h2_plus_r3_axial_d4: f64,
    h2_plus_r3_offaxis_d4: f64,
    h2_plus_r3_iso_err_d4: f64,
    h2_plus_r3_axial_z3: f64,
    h2_plus_r3_offaxis_z3: f64,
    h2_plus_r3_iso_err_z3: f64,
    h2_plus_r3_iso_gain: f64,
    h2_plus_diag_110_d4: f64,
    h2_plus_diag_110_z3: f64,
    h2_plus_axial_interp_2sqrt2_d4: f64,
    h2_plus_axial_interp_2sqrt2_z3: f64,
    h2_plus_110_iso_err_d4: f64,
    h2_plus_110_iso_err_z3: f64,
    h2_plus_110_iso_gain: f64,
    lanczos_max_residual: f64,
}

fn solve_molecular_3d(
    k_d4: &PoissonKernel3D,
    k_z3: &PoissonKernel3D,
    h_d4: &HydrogenSpectrum,
) -> MolecularResult {
    let l = k_d4.l;
    let max_r = (l / 2).min(5);
    let mut points = Vec::new();
    for r in 0..=max_r {
        points.push(solve_diatomic_axial_point(k_d4, r));
    }

    // Equilibrium for H_2^+ (over r >= 1) and H_2 (over r >= 1)
    let mut h2_plus_r_eq = 1usize;
    let mut h2_plus_e_min = points[1].e_h2_plus_sigma_g;
    let mut h2_r_eq = 1usize;
    let mut h2_e_min = points[1].e_h2_singlet;
    for pt in points.iter().skip(1) {
        if pt.e_h2_plus_sigma_g < h2_plus_e_min {
            h2_plus_e_min = pt.e_h2_plus_sigma_g;
            h2_plus_r_eq = pt.r;
        }
        if pt.e_h2_singlet < h2_e_min {
            h2_e_min = pt.e_h2_singlet;
            h2_r_eq = pt.r;
        }
    }

    // Dissociation reference: periodic box at max_r (and isolated H 1s)
    let h2_plus_dissoc = h_d4.e_1s.min(points[max_r].e_h2_plus_sigma_g);
    let h2_plus_de = h2_plus_dissoc - h2_plus_e_min;
    let two_e_h = 2.0 * h_d4.e_1s;
    let h2_dissoc = two_e_h.min(points[max_r].e_h2_singlet);
    let h2_de = h2_dissoc - h2_e_min;
    let h2_inner_wall_excess = points[0].e_h2_singlet - h2_e_min;

    let mut h2_triplet_min_above_2h_bond_region = f64::INFINITY;
    for pt in points.iter().skip(1).take(3) {
        let diff = pt.e_h2_triplet - two_e_h;
        if diff < h2_triplet_min_above_2h_bond_region {
            h2_triplet_min_above_2h_bond_region = diff;
        }
    }
    let mut h2_triplet_min_above_2h_all_r = f64::INFINITY;
    for pt in points.iter().skip(1) {
        let diff = pt.e_h2_triplet - two_e_h;
        if diff < h2_triplet_min_above_2h_all_r {
            h2_triplet_min_above_2h_all_r = diff;
        }
    }

    // Orientation isotropy via exact 3D Lanczos (ground sigma_g energy + V_nn)
    let solve_h2_plus_geom = |kern: &PoissonKernel3D, rb: (usize, usize, usize)| -> (f64, f64) {
        let v_pot = diatomic_nuclear_pot(kern, rb);
        let v_nn = G_COUL * kern.phi[site_idx(rb.0, rb.1, rb.2, l)];
        // Symmetric seed concentrated on the two nuclei
        let mut seed = vec![0.01; l * l * l];
        seed[0] = 1.0;
        seed[site_idx(rb.0, rb.1, rb.2, l)] = 1.0;
        let (es, _, res) = solve_3d_lanczos_lowest(l, kern.kind, &v_pot, &seed, 42, 1);
        (es[0] + v_nn, res)
    };

    let (h2p_r3_ax_d4, r1) = solve_h2_plus_geom(k_d4, (3, 0, 0));
    let (h2p_r3_off_d4, r2) = solve_h2_plus_geom(k_d4, (2, 2, 1));
    let (h2p_r3_ax_z3, r3) = solve_h2_plus_geom(k_z3, (3, 0, 0));
    let (h2p_r3_off_z3, r4) = solve_h2_plus_geom(k_z3, (2, 2, 1));

    let err_r3_d4 = (h2p_r3_ax_d4 - h2p_r3_off_d4).abs();
    let err_r3_z3 = (h2p_r3_ax_z3 - h2p_r3_off_z3).abs();
    let gain_r3 = err_r3_z3 / err_r3_d4.max(1e-15);

    // Diagonal (1,1,0) axis at R = (2,2,0) (|R| = 2 sqrt(2) = 2.8284, interior of axial [1,2,3,4])
    // vs cubic Lagrange interpolation of axial (1,0,0) curve at R = 2 sqrt(2)
    let (h2p_110_d4, r5) = solve_h2_plus_geom(k_d4, (2, 2, 0));
    let (h2p_110_z3, r6) = solve_h2_plus_geom(k_z3, (2, 2, 0));

    let mut z3_ax = Vec::new();
    let mut r_z3_max = 0.0f64;
    for r in 1..=4 {
        let (e, res) = solve_h2_plus_geom(k_z3, (r, 0, 0));
        z3_ax.push(e);
        r_z3_max = r_z3_max.max(res);
    }
    let d4_ax = [
        points[1].e_h2_plus_sigma_g,
        points[2].e_h2_plus_sigma_g,
        points[3].e_h2_plus_sigma_g,
        points[4].e_h2_plus_sigma_g,
    ];
    let lagrange4 = |ys: &[f64], x: f64| -> f64 {
        let xs = [1.0, 2.0, 3.0, 4.0];
        let mut s = 0.0;
        for i in 0..4 {
            let mut prod = ys[i];
            for j in 0..4 {
                if i != j {
                    prod *= (x - xs[j]) / (xs[i] - xs[j]);
                }
            }
            s += prod;
        }
        s
    };
    let r_diag = 2.0 * 2.0f64.sqrt();
    let interp_d4 = lagrange4(&d4_ax, r_diag);
    let interp_z3 = lagrange4(&z3_ax, r_diag);
    let err_110_d4 = (h2p_110_d4 - interp_d4).abs();
    let err_110_z3 = (h2p_110_z3 - interp_z3).abs();
    let gain_110 = err_110_z3 / err_110_d4.max(1e-15);

    let lanczos_max_residual = r1.max(r2).max(r3).max(r4).max(r5).max(r6).max(r_z3_max);

    MolecularResult {
        points,
        h2_plus_r_eq,
        h2_plus_e_min,
        h2_plus_de,
        h2_r_eq,
        h2_e_min,
        h2_de,
        h2_inner_wall_excess,
        h2_triplet_min_above_2h_bond_region,
        h2_triplet_min_above_2h_all_r,
        h2_plus_r3_axial_d4: h2p_r3_ax_d4,
        h2_plus_r3_offaxis_d4: h2p_r3_off_d4,
        h2_plus_r3_iso_err_d4: err_r3_d4,
        h2_plus_r3_axial_z3: h2p_r3_ax_z3,
        h2_plus_r3_offaxis_z3: h2p_r3_off_z3,
        h2_plus_r3_iso_err_z3: err_r3_z3,
        h2_plus_r3_iso_gain: gain_r3,
        h2_plus_diag_110_d4: h2p_110_d4,
        h2_plus_diag_110_z3: h2p_110_z3,
        h2_plus_axial_interp_2sqrt2_d4: interp_d4,
        h2_plus_axial_interp_2sqrt2_z3: interp_z3,
        h2_plus_110_iso_err_d4: err_110_d4,
        h2_plus_110_iso_err_z3: err_110_z3,
        h2_plus_110_iso_gain: gain_110,
        lanczos_max_residual,
    }
}

// =================================================================================================
// PART 1E: LIVE UNITARY 2p_z <-> 1s RADIATIVE DIPOLE DYNAMICS ON b=3, D=5 {3,4,3,4} BULK TREE
// =================================================================================================

fn bessel_j(n: usize, x: f64) -> f64 {
    // Accurate convergent power series for small/moderate x (here x <= 4.0)
    let mut sum = 0.0;
    let half_x = 0.5 * x;
    let mut term = half_x.powi(n as i32);
    for k in 1..=n {
        term /= k as f64;
    }
    let neg_x2_4 = -half_x * half_x;
    for k in 0..45usize {
        sum += term;
        if term.abs() < 1e-17 * sum.abs().max(1e-30) {
            break;
        }
        term *= neg_x2_4 / (((k + 1) * (n + k + 1)) as f64);
    }
    sum
}

struct SparseGraph {
    n: usize,
    diag: Vec<f64>,
    edges: Vec<Vec<(usize, f64)>>,
}

impl SparseGraph {
    fn apply(&self, re: &[f64], im: &[f64], out_re: &mut [f64], out_im: &mut [f64]) {
        for i in 0..self.n {
            let mut sr = self.diag[i] * re[i];
            let mut si = self.diag[i] * im[i];
            for &(j, w) in &self.edges[i] {
                sr += w * re[j];
                si += w * im[j];
            }
            out_re[i] = sr;
            out_im[i] = si;
        }
    }

    fn energy(&self, re: &[f64], im: &[f64]) -> f64 {
        let mut hr = vec![0.0; self.n];
        let mut hi = vec![0.0; self.n];
        self.apply(re, im, &mut hr, &mut hi);
        let mut e = 0.0;
        for i in 0..self.n {
            e += re[i] * hr[i] + im[i] * hi[i];
        }
        e
    }
}

fn chebyshev_step(
    g: &SparseGraph,
    re: &mut [f64],
    im: &mut [f64],
    dt: f64,
    e_center: f64,
    e_half: f64,
    order: usize,
) {
    let n = g.n;
    let x = e_half * dt;
    let inv_half = 1.0 / e_half;

    let mut t_prev_re = re.to_vec();
    let mut t_prev_im = im.to_vec();
    let mut t_curr_re = vec![0.0; n];
    let mut t_curr_im = vec![0.0; n];
    g.apply(&t_prev_re, &t_prev_im, &mut t_curr_re, &mut t_curr_im);
    for i in 0..n {
        t_curr_re[i] = (t_curr_re[i] - e_center * t_prev_re[i]) * inv_half;
        t_curr_im[i] = (t_curr_im[i] - e_center * t_prev_im[i]) * inv_half;
    }

    let j0 = bessel_j(0, x);
    let j1 = bessel_j(1, x);
    let mut acc_re = vec![0.0; n];
    let mut acc_im = vec![0.0; n];
    // (-i)^0 = 1, (-i)^1 = -i => (-i)(a + i b) = b - i a
    for i in 0..n {
        acc_re[i] = j0 * t_prev_re[i] + 2.0 * j1 * t_curr_im[i];
        acc_im[i] = j0 * t_prev_im[i] - 2.0 * j1 * t_curr_re[i];
    }

    let mut h_re = vec![0.0; n];
    let mut h_im = vec![0.0; n];
    let mut t_next_re = vec![0.0; n];
    let mut t_next_im = vec![0.0; n];

    for k in 2..=order {
        g.apply(&t_curr_re, &t_curr_im, &mut h_re, &mut h_im);
        for i in 0..n {
            let sr = (h_re[i] - e_center * t_curr_re[i]) * inv_half;
            let si = (h_im[i] - e_center * t_curr_im[i]) * inv_half;
            t_next_re[i] = 2.0 * sr - t_prev_re[i];
            t_next_im[i] = 2.0 * si - t_prev_im[i];
        }
        let c = 2.0 * bessel_j(k, x);
        match k % 4 {
            0 => {
                for i in 0..n {
                    acc_re[i] += c * t_next_re[i];
                    acc_im[i] += c * t_next_im[i];
                }
            }
            1 => {
                for i in 0..n {
                    acc_re[i] += c * t_next_im[i];
                    acc_im[i] -= c * t_next_re[i];
                }
            }
            2 => {
                for i in 0..n {
                    acc_re[i] -= c * t_next_re[i];
                    acc_im[i] -= c * t_next_im[i];
                }
            }
            _ => {
                for i in 0..n {
                    acc_re[i] -= c * t_next_im[i];
                    acc_im[i] += c * t_next_re[i];
                }
            }
        }
        std::mem::swap(&mut t_prev_re, &mut t_curr_re);
        std::mem::swap(&mut t_prev_im, &mut t_curr_im);
        std::mem::swap(&mut t_curr_re, &mut t_next_re);
        std::mem::swap(&mut t_curr_im, &mut t_next_im);
    }

    // Multiply by global phase e^{-i e_center dt}
    let ph = -e_center * dt;
    let cp = ph.cos();
    let sp = ph.sin();
    for i in 0..n {
        re[i] = acc_re[i] * cp - acc_im[i] * sp;
        im[i] = acc_re[i] * sp + acc_im[i] * cp;
    }
}

fn build_bulk_tree_graph(
    omega: f64,
    g_rad: f64,
    t_bath: f64,
    branching: usize,
    depth: usize,
    dephase_w: f64,
) -> SparseGraph {
    // Site 0 = atom |2p_z, 0_bulk> at energy omega.
    // Sites 1..N = rooted branching tree (b = 3, D = 5 -> 364 sites) with onsite energy omega.
    // Root (d=0) and d=1 stay strictly resonant for clean FGR decay; depths d >= 2 carry
    // deterministic golden-ratio branch dephasing (dephase_w = 0.78) when enabled.
    let mut diag = vec![omega, omega];
    let mut edges: Vec<Vec<(usize, f64)>> = vec![vec![(1, g_rad)], vec![(0, g_rad)]];
    let hop_edge = t_bath / (branching as f64).sqrt();
    let mut level_start = 1usize;
    let mut level_count = 1usize;
    for d in 0..depth {
        let next_start = diag.len();
        for k in 0..level_count {
            let parent = level_start + k;
            for c_idx in 0..branching {
                let child = diag.len();
                let detune = if dephase_w != 0.0 && d >= 1 {
                    dephase_w * (1.618033988749895 * PI * (child as f64 * 1.37 + c_idx as f64 * 0.73)).sin()
                } else {
                    0.0
                };
                diag.push(omega + detune);
                edges.push(vec![(parent, hop_edge)]);
                edges[parent].push((child, hop_edge));
            }
        }
        level_start = next_start;
        level_count *= branching;
    }
    let n_sites = diag.len();
    SparseGraph { n: n_sites, diag, edges }
}

fn build_closed_cavity_graph(omega: f64, g_rad: f64, t_bath: f64, depth: usize, dephase_w: f64) -> SparseGraph {
    build_bulk_tree_graph(omega, g_rad, t_bath, 1, depth, dephase_w)
}

struct RadiativeSample {
    t: f64,
    p2_bulk: f64,
    p2_cavity: f64,
    dipole_z_bulk: f64,
    dipole_z_cavity: f64,
    c2_re_bulk: f64,
    c2_im_bulk: f64,
    c2_re_cavity: f64,
    c2_im_cavity: f64,
}

struct RadiativeResult {
    omega_21: f64,
    dipole_z_matrix_elem: f64,
    dipole_x_selection_zero: f64,
    dipole_y_selection_zero: f64,
    g_rad: f64,
    tree_sites: usize,
    cavity_sites: usize,
    max_norm_err_bulk: f64,
    max_energy_err_bulk: f64,
    max_norm_err_cavity: f64,
    p2_final_bulk: f64,
    p2_late_mean_bulk: f64,
    p2_late_mean_cavity: f64,
    p2_late_peak_bulk: f64,
    p2_late_peak_cavity: f64,
    revival_suppression_ratio: f64,
    unphased_tree_p2_late_mean: f64,
    unphased_tree_p2_late_peak: f64,
    unphased_tree_vs_cavity_max_diff: f64,
    detuned_cavity_p2_late_mean: f64,
    detuned_cavity_p2_late_peak: f64,
    bulk_vs_detuned_cavity_ratio: f64,
    dipole_peak_early: f64,
    dipole_peak_late_bulk: f64,
    dipole_peak_late_cavity: f64,
    time_reversal_err_bulk: f64,
    samples: Vec<RadiativeSample>,
}

fn solve_radiative_dipole_3d(kernel: &PoissonKernel3D, h_d4: &HydrogenSpectrum) -> RadiativeResult {
    let l = kernel.l;
    let mut d_z = 0.0;
    let mut d_x = 0.0;
    let mut d_y = 0.0;
    for x in 0..l {
        let sx = signed_coord(x, l);
        for y in 0..l {
            let sy = signed_coord(y, l);
            for z in 0..l {
                let sz = signed_coord(z, l);
                let prod = h_d4.psi_1s[site_idx(x, y, z, l)] * h_d4.psi_2pz[site_idx(x, y, z, l)];
                d_x += sx * prod;
                d_y += sy * prod;
                d_z += sz * prod;
            }
        }
    }

    let omega_21 = h_d4.e_2pz - h_d4.e_1s;
    let t_bath = 1.0;
    let dephase_w = 0.78;
    // Genuine linear dipole coupling: vanishes identically when d_z = 0 and scales linearly with |d_z|
    let g_rad = 0.53 * d_z.abs();

    let tree_phased = build_bulk_tree_graph(omega_21, g_rad, t_bath, 3, 5, dephase_w);
    let cavity = build_closed_cavity_graph(omega_21, g_rad, t_bath, 5, 0.0);
    let tree_unphased = build_bulk_tree_graph(omega_21, g_rad, t_bath, 3, 5, 0.0);
    let cavity_detuned = build_closed_cavity_graph(omega_21, g_rad, t_bath, 5, dephase_w);
    let e_half = 3.8;

    let n_steps = 96usize;
    let dt = 0.25;
    let mut b_re = vec![0.0; tree_phased.n];
    let mut b_im = vec![0.0; tree_phased.n];
    b_re[0] = 1.0;

    let mut c_re = vec![0.0; cavity.n];
    let mut c_im = vec![0.0; cavity.n];
    c_re[0] = 1.0;

    let mut u_re = vec![0.0; tree_unphased.n];
    let mut u_im = vec![0.0; tree_unphased.n];
    u_re[0] = 1.0;

    let mut d_re = vec![0.0; cavity_detuned.n];
    let mut d_im = vec![0.0; cavity_detuned.n];
    d_re[0] = 1.0;

    let e0_bulk = tree_phased.energy(&b_re, &b_im);
    let mut max_norm_err_bulk = 0.0f64;
    let mut max_energy_err_bulk = 0.0f64;
    let mut max_norm_err_cavity = 0.0f64;
    let mut p2_late_peak_bulk = 0.0f64;
    let mut p2_late_peak_cavity = 0.0f64;
    let mut p2_late_sum_bulk = 0.0f64;
    let mut p2_late_sum_cavity = 0.0f64;
    let mut unphased_late_sum = 0.0f64;
    let mut unphased_late_peak = 0.0f64;
    let mut unphased_vs_cavity_max_diff = 0.0f64;
    let mut detuned_late_sum = 0.0f64;
    let mut detuned_late_peak = 0.0f64;
    let mut late_count = 0usize;
    let mut dipole_peak_early = 0.0f64;
    let mut dipole_peak_late_bulk = 0.0f64;
    let mut dipole_peak_late_cavity = 0.0f64;

    let mut samples = Vec::with_capacity(n_steps + 1);
    for step in 0..=n_steps {
        let t = (step as f64) * dt;
        let p2_b: f64 = b_re[0] * b_re[0] + b_im[0] * b_im[0];
        let p2_c: f64 = c_re[0] * c_re[0] + c_im[0] * c_im[0];
        let p2_u: f64 = u_re[0] * u_re[0] + u_im[0] * u_im[0];
        let p2_d: f64 = d_re[0] * d_re[0] + d_im[0] * d_im[0];
        unphased_vs_cavity_max_diff = unphased_vs_cavity_max_diff.max((p2_u - p2_c).abs());

        let dip_b = d_z * b_re[0];
        let dip_c = d_z * c_re[0];

        let norm_b: f64 = b_re.iter().zip(b_im.iter()).map(|(r, i)| r * r + i * i).sum();
        let norm_c: f64 = c_re.iter().zip(c_im.iter()).map(|(r, i)| r * r + i * i).sum();
        max_norm_err_bulk = max_norm_err_bulk.max((norm_b - 1.0).abs());
        max_norm_err_cavity = max_norm_err_cavity.max((norm_c - 1.0).abs());
        let eb = tree_phased.energy(&b_re, &b_im);
        max_energy_err_bulk = max_energy_err_bulk.max((eb - e0_bulk).abs());

        if t <= 4.0 {
            dipole_peak_early = dipole_peak_early.max(dip_b.abs());
        }
        if t >= 10.0 {
            p2_late_peak_bulk = p2_late_peak_bulk.max(p2_b);
            p2_late_peak_cavity = p2_late_peak_cavity.max(p2_c);
            p2_late_sum_bulk += p2_b;
            p2_late_sum_cavity += p2_c;
            unphased_late_sum += p2_u;
            unphased_late_peak = unphased_late_peak.max(p2_u);
            detuned_late_sum += p2_d;
            detuned_late_peak = detuned_late_peak.max(p2_d);
            late_count += 1;
            dipole_peak_late_bulk = dipole_peak_late_bulk.max(dip_b.abs());
            dipole_peak_late_cavity = dipole_peak_late_cavity.max(dip_c.abs());
        }

        samples.push(RadiativeSample {
            t,
            p2_bulk: p2_b,
            p2_cavity: p2_c,
            dipole_z_bulk: dip_b,
            dipole_z_cavity: dip_c,
            c2_re_bulk: b_re[0],
            c2_im_bulk: b_im[0],
            c2_re_cavity: c_re[0],
            c2_im_cavity: c_im[0],
        });

        if step < n_steps {
            chebyshev_step(&tree_phased, &mut b_re, &mut b_im, dt, omega_21, e_half, 26);
            chebyshev_step(&cavity, &mut c_re, &mut c_im, dt, omega_21, e_half, 26);
            chebyshev_step(&tree_unphased, &mut u_re, &mut u_im, dt, omega_21, e_half, 26);
            chebyshev_step(&cavity_detuned, &mut d_re, &mut d_im, dt, omega_21, e_half, 26);
        }
    }

    let p2_final_bulk = samples.last().map(|s| s.p2_bulk).unwrap_or(0.0);
    let late_f = late_count.max(1) as f64;
    let p2_late_mean_bulk = p2_late_sum_bulk / late_f;
    let p2_late_mean_cavity = p2_late_sum_cavity / late_f;
    let unphased_tree_p2_late_mean = unphased_late_sum / late_f;
    let detuned_cavity_p2_late_mean = detuned_late_sum / late_f;
    let bulk_vs_detuned_cavity_ratio = detuned_cavity_p2_late_mean / p2_late_mean_bulk.max(1e-15);

    // Exact unitary time-reversal check: evolve backwards n_steps * (-dt)
    for _ in 0..n_steps {
        chebyshev_step(&tree_phased, &mut b_re, &mut b_im, -dt, omega_21, e_half, 26);
    }
    let mut rev_sq = (b_re[0] - 1.0).powi(2) + b_im[0].powi(2);
    for i in 1..tree_phased.n {
        rev_sq += b_re[i].powi(2) + b_im[i].powi(2);
    }
    let time_reversal_err_bulk = rev_sq.sqrt();

    RadiativeResult {
        omega_21,
        dipole_z_matrix_elem: d_z,
        dipole_x_selection_zero: d_x,
        dipole_y_selection_zero: d_y,
        g_rad,
        tree_sites: tree_phased.n - 1,
        cavity_sites: cavity.n - 1,
        max_norm_err_bulk,
        max_energy_err_bulk,
        max_norm_err_cavity,
        p2_final_bulk,
        p2_late_mean_bulk,
        p2_late_mean_cavity,
        p2_late_peak_bulk,
        p2_late_peak_cavity,
        revival_suppression_ratio: p2_late_peak_cavity / p2_late_peak_bulk.max(1e-15),
        unphased_tree_p2_late_mean,
        unphased_tree_p2_late_peak: unphased_late_peak,
        unphased_tree_vs_cavity_max_diff: unphased_vs_cavity_max_diff,
        detuned_cavity_p2_late_mean,
        detuned_cavity_p2_late_peak: detuned_late_peak,
        bulk_vs_detuned_cavity_ratio,
        dipole_peak_early,
        dipole_peak_late_bulk,
        dipole_peak_late_cavity,
        time_reversal_err_bulk,
        samples,
    }
}

// =================================================================================================
// PART 1F: 6-SCALE CONTINUOUS MULTISCALE BRIDGE (10^-35 m -> 10^-9 m, n = 0..84)
// =================================================================================================

fn active_quark_flavors(mu_gev: f64) -> f64 {
    if mu_gev >= 172.5 {
        6.0
    } else if mu_gev >= 4.18 {
        5.0
    } else if mu_gev >= 1.27 {
        4.0
    } else {
        3.0
    }
}

fn qcd_two_loop_beta(alpha_s: f64, nf: f64) -> f64 {
    let b0 = 11.0 - (2.0 / 3.0) * nf;
    let b1 = 102.0 - (38.0 / 3.0) * nf;
    -((b0 / (2.0 * PI)) * alpha_s * alpha_s + (b1 / (4.0 * PI * PI)) * alpha_s * alpha_s * alpha_s)
}

fn qed_1loop_step(alpha_start: f64, mu_start: f64, mu_end: f64) -> f64 {
    let thresholds = [
        (M_ELECTRON_GEV, 1.0),
        (0.10566, 1.0),
        (0.3, 3.0 * (4.0 / 9.0 + 1.0 / 9.0 + 1.0 / 9.0)),
        (1.27, 3.0 * (4.0 / 9.0)),
        (1.77686, 1.0),
        (4.18, 3.0 * (1.0 / 9.0)),
        (172.5, 3.0 * (4.0 / 9.0)),
    ];
    let lo = mu_start.min(mu_end);
    let hi = mu_start.max(mu_end);
    let sign = if mu_end >= mu_start { 1.0 } else { -1.0 };
    let mut delta_inv = 0.0;
    for &(m_th, w) in &thresholds {
        if hi > m_th {
            let a = lo.max(m_th);
            delta_inv -= sign * (2.0 / (3.0 * PI)) * w * (hi / a).ln();
        }
    }
    1.0 / (1.0 / alpha_start + delta_inv)
}

fn rk4_integrate(y0: f64, t0: f64, t1: f64, substeps: usize, f: impl Fn(f64, f64) -> f64) -> f64 {
    let h = (t1 - t0) / (substeps as f64);
    let mut y = y0;
    let mut t = t0;
    for _ in 0..substeps {
        let k1 = f(t, y);
        let k2 = f(t + 0.5 * h, y + 0.5 * h * k1);
        let k3 = f(t + 0.5 * h, y + 0.5 * h * k2);
        let k4 = f(t + h, y + h * k3);
        y += (h / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
        t += h;
    }
    y
}

struct SchurStepRecord {
    n: usize,
    active_sites: usize,
    eliminated_sites: usize,
    eigenvalue_err: f64,
    greens_err: f64,
}

struct ScaleBridgeStep {
    n: usize,
    length_m: f64,
    energy_gev: f64,
    regime: &'static str,
    certified: bool,
    alpha_s: f64,
    alpha_em: f64,
    d4_over_z3_advantage: f64,
}

struct MultiscaleBridgeResult {
    n_steps: usize,
    n_nodes: usize,
    certified_schur_steps: usize,
    perturbative_rg_steps: usize,
    uncertified_qcd_seam_steps: usize,
    qcd_seam_start: usize,
    qcd_seam_end: usize,
    schur_decimation_steps: usize,
    schur_initial_sites: usize,
    schur_final_sites: usize,
    schur_ground_eigenvalue: f64,
    schur_max_eigenvalue_err: f64,
    schur_max_greens_err: f64,
    schur_trace: Vec<SchurStepRecord>,
    d4_over_z3_advantage_84: f64,
    c_aniso_d4_0: f64,
    c_aniso_z3_0: f64,
    length_n84_m: f64,
    bohr_ratio_n84: f64,
    steps: Vec<ScaleBridgeStep>,
}

/// Live 4-step nested Schur-complement block decimation on the 4x4x4 (64-site) 3D D_4 operator:
/// 64 -> 32 -> 16 -> 8 -> 4 sites via S = H_AA - H_AB H_BB^{-1} H_BA, verifying exact low-energy
/// eigenvalue preservation and exact Green's function preservation across n = 0..4.
fn run_4step_d4_schur_decimation() -> (f64, f64, f64, Vec<SchurStepRecord>) {
    let l = 4usize;
    let n0 = l * l * l; // 64 sites
    let nbrs = stencil_neighbors(StencilKind::D4);
    let w_sum: f64 = nbrs.iter().map(|nb| nb.w).sum();

    let mut h0 = vec![0.0; n0 * n0];
    for x in 0..l {
        for y in 0..l {
            for z in 0..l {
                let s = site_idx(x, y, z, l);
                let v_loc = if x == 0 && y == 0 && z == 0 { -1.2 } else { 0.0 };
                h0[s * n0 + s] += T_HOP * w_sum + v_loc;
                for nb in &nbrs {
                    let nx = mod_pos(x as isize + nb.dx, l);
                    let ny = mod_pos(y as isize + nb.dy, l);
                    let nz = mod_pos(z as isize + nb.dz, l);
                    let ns = site_idx(nx, ny, nz, l);
                    h0[s * n0 + ns] -= T_HOP * nb.w;
                }
            }
        }
    }

    let (eigs0, _) = symmetric_eigen(&h0, n0);
    let e0 = eigs0[0];

    let mut k_cur = h0.clone();
    let mut m_cur = h0.clone();
    for i in 0..n0 {
        k_cur[i * n0 + i] -= e0;
        m_cur[i * n0 + i] += 2.0;
    }
    let g0 = invert_matrix(&m_cur, n0);

    let mut active_global: Vec<usize> = (0..n0).collect();
    let mut cur_n = n0;
    let mut trace = vec![SchurStepRecord {
        n: 0,
        active_sites: n0,
        eliminated_sites: 0,
        eigenvalue_err: 0.0,
        greens_err: 0.0,
    }];
    let mut max_eig_err = 0.0f64;
    let mut max_g_err = 0.0f64;

    for step in 1..=4usize {
        let mut keep_local = Vec::new();
        let mut elim_local = Vec::new();
        let mut next_global = Vec::new();
        for (loc_idx, &g_idx) in active_global.iter().enumerate() {
            let x = g_idx / (l * l);
            let rem = g_idx % (l * l);
            let y = rem / l;
            let z = rem % l;
            let keep_flag = match step {
                1 => (x + y + z) % 2 == 0,
                2 => x % 2 == 0,
                3 => y % 2 == 0,
                _ => ((x / 2) + (y / 2) + (z / 2)) % 2 == 0,
            };
            if keep_flag {
                keep_local.push(loc_idx);
                next_global.push(g_idx);
            } else {
                elim_local.push(loc_idx);
            }
        }
        let na = keep_local.len();
        let nb = elim_local.len();
        k_cur = schur_complement(&k_cur, cur_n, &keep_local, &elim_local);
        m_cur = schur_complement(&m_cur, cur_n, &keep_local, &elim_local);
        cur_n = na;
        active_global = next_global;

        let (k_vals, _) = symmetric_eigen(&k_cur, cur_n);
        let eig_err = k_vals[0].abs();
        let m_inv = invert_matrix(&m_cur, cur_n);
        let mut g_err = 0.0f64;
        for i in 0..cur_n {
            let gi = active_global[i];
            for j in 0..cur_n {
                let gj = active_global[j];
                g_err = g_err.max((m_inv[i * cur_n + j] - g0[gi * n0 + gj]).abs());
            }
        }
        max_eig_err = max_eig_err.max(eig_err);
        max_g_err = max_g_err.max(g_err);
        trace.push(SchurStepRecord {
            n: step,
            active_sites: cur_n,
            eliminated_sites: nb,
            eigenvalue_err: eig_err,
            greens_err: g_err,
        });
    }

    (e0, max_eig_err, max_g_err, trace)
}

fn compute_multiscale_bridge() -> MultiscaleBridgeResult {
    let t_pl = M_PLANCK_GEV.ln();
    let m_z: f64 = 91.1876;
    let alpha_s_uv = rk4_integrate(0.118, m_z.ln(), t_pl, 640, |t, a| {
        qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
    });
    let alpha_em_uv = qed_1loop_step(ALPHA_EM_IR, M_ELECTRON_GEV, M_PLANCK_GEV);
    let c_d4_0 = bare_stencil_anisotropy(StencilKind::D4, 0.5);
    let c_z3_0 = bare_stencil_anisotropy(StencilKind::Z3, 0.5);

    let measure_aniso_order = |kind: StencilKind| -> i32 {
        let a_hi = bare_stencil_anisotropy(kind, 0.5);
        let a_lo = bare_stencil_anisotropy(kind, 0.25);
        (a_hi / a_lo.max(1e-18)).log2().round() as i32
    };
    let p_d4 = measure_aniso_order(StencilKind::D4);
    let p_z3 = measure_aniso_order(StencilKind::Z3);
    let delta_p = p_d4 - p_z3;

    let (schur_ground_eigenvalue, schur_max_eigenvalue_err, schur_max_greens_err, schur_trace) =
        run_4step_d4_schur_decimation();

    let mut steps = Vec::with_capacity(N_RG_STEPS + 1);
    let mut alpha_s = alpha_s_uv;
    let mut alpha_em = alpha_em_uv;
    let ln2 = 2.0f64.ln();
    let mut cert_schur = 0usize;
    let mut pert_rg = 0usize;
    let mut uncert_qcd = 0usize;

    for n in 0..=N_RG_STEPS {
        let scale = 2.0f64.powi(n as i32);
        let length_m = ELL_PLANCK_M * scale;
        let energy_gev = M_PLANCK_GEV / scale;
        if n > 0 {
            let mu_prev = M_PLANCK_GEV / 2.0f64.powi((n - 1) as i32);
            alpha_em = qed_1loop_step(alpha_em, mu_prev, energy_gev);
            if n <= 63 {
                let t_prev = mu_prev.ln();
                let t_curr = t_prev - ln2;
                let next_a = rk4_integrate(alpha_s, t_prev, t_curr, 16, |t, a| {
                    qcd_two_loop_beta(a, active_quark_flavors(t.exp()))
                });
                alpha_s = if next_a.is_finite() && next_a < 1.0 { next_a } else { 1.0 };
            } else {
                alpha_s = 1.0;
            }
        }
        let (regime, certified) = if n <= 4 {
            cert_schur += 1;
            ("exact_schur", true)
        } else if (64..=68).contains(&n) {
            uncert_qcd += 1;
            ("uncertified_nonperturbative_qcd_seam", false)
        } else {
            pert_rg += 1;
            ("perturbative_rg", false)
        };
        let d4_over_z3_advantage = 2.0f64.powi(delta_p * (n as i32));
        steps.push(ScaleBridgeStep {
            n,
            length_m,
            energy_gev,
            regime,
            certified,
            alpha_s,
            alpha_em,
            d4_over_z3_advantage,
        });
    }
    let last = steps.last().unwrap();
    MultiscaleBridgeResult {
        n_steps: N_RG_STEPS,
        n_nodes: N_RG_STEPS + 1,
        certified_schur_steps: cert_schur,
        perturbative_rg_steps: pert_rg,
        uncertified_qcd_seam_steps: uncert_qcd,
        qcd_seam_start: 64,
        qcd_seam_end: 68,
        schur_decimation_steps: 4,
        schur_initial_sites: 64,
        schur_final_sites: 4,
        schur_ground_eigenvalue,
        schur_max_eigenvalue_err,
        schur_max_greens_err,
        schur_trace,
        d4_over_z3_advantage_84: last.d4_over_z3_advantage,
        c_aniso_d4_0: c_d4_0,
        c_aniso_z3_0: c_z3_0,
        length_n84_m: last.length_m,
        bohr_ratio_n84: last.length_m / A_BOHR_M,
        steps,
    }
}

// =================================================================================================
// BASE64 QUANTIZED 3D ORBITAL ENCODER FOR STANDALONE INTERACTIVE VISUALIZER
// =================================================================================================

fn encode_base64(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    let mut i = 0;
    while i < bytes.len() {
        let b0 = bytes[i] as u32;
        let b1 = if i + 1 < bytes.len() { bytes[i + 1] as u32 } else { 0 };
        let b2 = if i + 2 < bytes.len() { bytes[i + 2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((triple >> 18) & 0x3f) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3f) as usize] as char);
        if i + 1 < bytes.len() {
            out.push(TABLE[((triple >> 6) & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        if i + 2 < bytes.len() {
            out.push(TABLE[(triple & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        i += 3;
    }
    out
}

fn fnv1a_64_bytes(bytes: &[u8]) -> String {
    let mut h: u64 = 0xcbf29ce484222325;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    format!("{:016x}", h)
}

/// Center origin at (half, half, half) for direct 3D visualization, quantize to i8 in [-127, 127].
fn quantize_orbital_centered(l: usize, psi: &[f64]) -> (f64, String, String) {
    let half = l / 2;
    let mut max_abs = 0.0f64;
    for &v in psi {
        max_abs = max_abs.max(v.abs());
    }
    let scale = if max_abs > 1e-15 { max_abs } else { 1.0 };
    let mut bytes = Vec::with_capacity(l * l * l);
    for gx in 0..l {
        let x = mod_pos(gx as isize - half as isize, l);
        for gy in 0..l {
            let y = mod_pos(gy as isize - half as isize, l);
            for gz in 0..l {
                let z = mod_pos(gz as isize - half as isize, l);
                let v = psi[site_idx(x, y, z, l)] / scale;
                let q = (v * 127.0).round().clamp(-127.0, 127.0) as i8;
                bytes.push(q as u8);
            }
        }
    }
    let hash = fnv1a_64_bytes(&bytes);
    let b64 = encode_base64(&bytes);
    (scale, hash, b64)
}

// =================================================================================================
// FULL SUITE RUNNER & DETERMINISTIC JSON SERIALIZER
// =================================================================================================

struct FullRunOutput {
    mode: String,
    lattice_side: usize,
    wall_ms: f64,
    k_d4: PoissonKernel3D,
    k_z3: PoissonKernel3D,
    h_d4: HydrogenSpectrum,
    h_z3: HydrogenSpectrum,
    he_d4: HeliumResult,
    li_d4: LithiumResult,
    mol: MolecularResult,
    rad: RadiativeResult,
    bridge: MultiscaleBridgeResult,
}

fn run_all(smoke: bool) -> FullRunOutput {
    let t0 = Instant::now();
    let l = if smoke { 8 } else { 12 };
    let k_d4 = solve_3d_gauss_poisson(l, StencilKind::D4);
    let k_z3 = solve_3d_gauss_poisson(l, StencilKind::Z3);
    let h_d4 = solve_hydrogen_3d(&k_d4);
    let h_z3 = solve_hydrogen_3d(&k_z3);
    let ws_d4 = build_a1g_workspace(&k_d4);
    let he_d4 = solve_helium_3d(&k_d4, &ws_d4);
    let li_d4 = solve_lithium_3d(&k_d4, &ws_d4);
    let mol = solve_molecular_3d(&k_d4, &k_z3, &h_d4);
    let rad = solve_radiative_dipole_3d(&k_d4, &h_d4);
    let bridge = compute_multiscale_bridge();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    FullRunOutput {
        mode: if smoke { "smoke".to_string() } else { "full".to_string() },
        lattice_side: l,
        wall_ms,
        k_d4,
        k_z3,
        h_d4,
        h_z3,
        he_d4,
        li_d4,
        mol,
        rad,
        bridge,
    }
}

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "null".to_string()
    } else if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn serialize_json(out: &FullRunOutput, include_orbitals: bool) -> String {
    let l = out.lattice_side;
    let pot_iso_gain = out.k_z3.iso_r3_rel_anisotropy / out.k_d4.iso_r3_rel_anisotropy.max(1e-15);
    let cf_gain = out.h_z3.crystal_field_3d_split / out.h_d4.crystal_field_3d_split.max(1e-15);

    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", out.mode));
    s.push_str(&format!("  \"lattice_side\": {},\n", l));
    s.push_str(&format!("  \"t_hop\": {},\n", fmt_f64(T_HOP)));
    s.push_str(&format!("  \"g_coul\": {},\n", fmt_f64(G_COUL)));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", out.wall_ms));

    // Poisson
    s.push_str("  \"poisson\": {\n");
    s.push_str(&format!("    \"d4_max_residual\": {},\n", fmt_f64(out.k_d4.max_residual)));
    s.push_str(&format!("    \"z3_max_residual\": {},\n", fmt_f64(out.k_z3.max_residual)));
    s.push_str(&format!("    \"d4_core_gauss_residual\": {},\n", fmt_f64(out.k_d4.max_core_gauss_residual)));
    s.push_str(&format!("    \"z3_core_gauss_residual\": {},\n", fmt_f64(out.k_z3.max_core_gauss_residual)));
    s.push_str(&format!("    \"d4_phi_point_origin\": {},\n", fmt_f64(out.k_d4.phi_point[0])));
    s.push_str(&format!("    \"d4_phi_origin\": {},\n", fmt_f64(out.k_d4.phi[0])));
    s.push_str(&format!("    \"z3_phi_origin\": {},\n", fmt_f64(out.k_z3.phi[0])));
    s.push_str(&format!("    \"d4_r3_axial\": {},\n", fmt_f64(out.k_d4.iso_r3_axial)));
    s.push_str(&format!("    \"d4_r3_offaxis\": {},\n", fmt_f64(out.k_d4.iso_r3_offaxis)));
    s.push_str(&format!("    \"d4_r3_rel_anisotropy\": {},\n", fmt_f64(out.k_d4.iso_r3_rel_anisotropy)));
    s.push_str(&format!("    \"z3_r3_axial\": {},\n", fmt_f64(out.k_z3.iso_r3_axial)));
    s.push_str(&format!("    \"z3_r3_offaxis\": {},\n", fmt_f64(out.k_z3.iso_r3_offaxis)));
    s.push_str(&format!("    \"z3_r3_rel_anisotropy\": {},\n", fmt_f64(out.k_z3.iso_r3_rel_anisotropy)));
    s.push_str(&format!("    \"potential_isotropy_gain\": {}\n", fmt_f64(pot_iso_gain)));
    s.push_str("  },\n");

    // Hydrogen
    s.push_str("  \"hydrogen\": {\n");
    s.push_str(&format!("    \"d4_e_1s\": {},\n", fmt_f64(out.h_d4.e_1s)));
    s.push_str(&format!("    \"d4_e_2s\": {},\n", fmt_f64(out.h_d4.e_2s)));
    s.push_str(&format!("    \"d4_e_2px\": {},\n", fmt_f64(out.h_d4.e_2px)));
    s.push_str(&format!("    \"d4_e_2py\": {},\n", fmt_f64(out.h_d4.e_2py)));
    s.push_str(&format!("    \"d4_e_2pz\": {},\n", fmt_f64(out.h_d4.e_2pz)));
    s.push_str(&format!("    \"d4_e_3dz2\": {},\n", fmt_f64(out.h_d4.e_3dz2)));
    s.push_str(&format!("    \"d4_e_3dx2y2\": {},\n", fmt_f64(out.h_d4.e_3dx2y2)));
    s.push_str(&format!("    \"d4_e_3dxy\": {},\n", fmt_f64(out.h_d4.e_3dxy)));
    s.push_str(&format!("    \"d4_r_1s\": {},\n", fmt_f64(out.h_d4.r_1s)));
    s.push_str(&format!("    \"d4_r_2s\": {},\n", fmt_f64(out.h_d4.r_2s)));
    s.push_str(&format!("    \"d4_r_2p\": {},\n", fmt_f64(out.h_d4.r_2p)));
    s.push_str(&format!("    \"d4_r_3d_eg\": {},\n", fmt_f64(out.h_d4.r_3d_eg)));
    s.push_str(&format!("    \"d4_r_3d_t2g\": {},\n", fmt_f64(out.h_d4.r_3d_t2g)));
    s.push_str(&format!("    \"d4_degeneracy_2p_err\": {},\n", fmt_f64(out.h_d4.degeneracy_2p_err)));
    s.push_str(&format!("    \"d4_degeneracy_3d_eg_err\": {},\n", fmt_f64(out.h_d4.degeneracy_3d_eg_err)));
    s.push_str(&format!("    \"d4_crystal_field_3d_split\": {},\n", fmt_f64(out.h_d4.crystal_field_3d_split)));
    s.push_str(&format!("    \"d4_max_3d_residual\": {},\n", fmt_f64(out.h_d4.max_3d_residual)));
    s.push_str(&format!("    \"z3_e_1s\": {},\n", fmt_f64(out.h_z3.e_1s)));
    s.push_str(&format!("    \"z3_e_3dz2\": {},\n", fmt_f64(out.h_z3.e_3dz2)));
    s.push_str(&format!("    \"z3_e_3dxy\": {},\n", fmt_f64(out.h_z3.e_3dxy)));
    s.push_str(&format!("    \"z3_r_1s\": {},\n", fmt_f64(out.h_z3.r_1s)));
    s.push_str(&format!("    \"z3_r_2s\": {},\n", fmt_f64(out.h_z3.r_2s)));
    s.push_str(&format!("    \"z3_r_2p\": {},\n", fmt_f64(out.h_z3.r_2p)));
    s.push_str(&format!("    \"z3_r_3dz2\": {},\n", fmt_f64(out.h_z3.r_3d_eg)));
    s.push_str(&format!("    \"z3_r_3dxy\": {},\n", fmt_f64(out.h_z3.r_3d_t2g)));
    s.push_str(&format!("    \"z3_crystal_field_3d_split\": {},\n", fmt_f64(out.h_z3.crystal_field_3d_split)));
    s.push_str(&format!("    \"crystal_field_suppression_gain\": {}\n", fmt_f64(cf_gain)));
    s.push_str("  },\n");

    // Helium
    s.push_str("  \"helium\": {\n");
    s.push_str(&format!("    \"e_he_plus_1s\": {},\n", fmt_f64(out.he_d4.e_he_plus_1s)));
    s.push_str(&format!("    \"e_he_rhf\": {},\n", fmt_f64(out.he_d4.e_he_rhf)));
    s.push_str(&format!("    \"e_he_ci_singlet_ground\": {},\n", fmt_f64(out.he_d4.e_he_ci_singlet_ground)));
    s.push_str(&format!("    \"e_he_corr\": {},\n", fmt_f64(out.he_d4.e_he_corr)));
    s.push_str(&format!("    \"ie1_he\": {},\n", fmt_f64(out.he_d4.ie1_he)));
    s.push_str(&format!("    \"j_1s2s\": {},\n", fmt_f64(out.he_d4.j_1s2s)));
    s.push_str(&format!("    \"k_1s2s\": {},\n", fmt_f64(out.he_d4.k_1s2s)));
    s.push_str(&format!("    \"e_he_1s2s_ortho_triplet\": {},\n", fmt_f64(out.he_d4.e_he_1s2s_ortho_triplet)));
    s.push_str(&format!("    \"e_he_1s2s_para_singlet\": {},\n", fmt_f64(out.he_d4.e_he_1s2s_para_singlet)));
    s.push_str(&format!("    \"hund_ortho_para_split\": {},\n", fmt_f64(out.he_d4.hund_ortho_para_split)));
    s.push_str(&format!("    \"e_he_ci_triplet_lowest\": {},\n", fmt_f64(out.he_d4.e_he_ci_triplet_lowest)));
    s.push_str(&format!("    \"e_he_ci_singlet_excited\": {},\n", fmt_f64(out.he_d4.e_he_ci_singlet_excited)));
    s.push_str(&format!("    \"he_r_1s2\": {},\n", fmt_f64(out.he_d4.he_r_1s2)));
    s.push_str(&format!("    \"he_r_ortho\": {},\n", fmt_f64(out.he_d4.he_r_ortho)));
    s.push_str(&format!("    \"he_r_para\": {},\n", fmt_f64(out.he_d4.he_r_para)));
    s.push_str(&format!("    \"fermi_hole_same_spin_coinc\": {},\n", fmt_f64(out.he_d4.fermi_hole_same_spin_coinc)));
    s.push_str(&format!("    \"fermi_hole_opp_spin_coinc\": {},\n", fmt_f64(out.he_d4.fermi_hole_opp_spin_coinc)));
    s.push_str(&format!("    \"rhf_scf_residual\": {}\n", fmt_f64(out.he_d4.rhf_scf_residual)));
    s.push_str("  },\n");

    // Lithium
    s.push_str("  \"lithium\": {\n");
    s.push_str(&format!("    \"e_li_plus_1s2\": {},\n", fmt_f64(out.li_d4.e_li_plus_1s2)));
    s.push_str(&format!("    \"e_li_pauli_rohf\": {},\n", fmt_f64(out.li_d4.e_li_pauli_rohf)));
    s.push_str(&format!("    \"e_li_boson_1s3\": {},\n", fmt_f64(out.li_d4.e_li_boson_1s3)));
    s.push_str(&format!("    \"pauli_stability_gap\": {},\n", fmt_f64(out.li_d4.pauli_stability_gap)));
    s.push_str(&format!("    \"ie1_li\": {},\n", fmt_f64(out.li_d4.ie1_li)));
    s.push_str(&format!("    \"r_1s_core\": {},\n", fmt_f64(out.li_d4.r_1s_core)));
    s.push_str(&format!("    \"r_2s_valence\": {},\n", fmt_f64(out.li_d4.r_2s_valence)));
    s.push_str(&format!("    \"r_1s_boson\": {},\n", fmt_f64(out.li_d4.r_1s_boson)));
    s.push_str(&format!("    \"shell_radius_ratio_2s_over_1s\": {},\n", fmt_f64(out.li_d4.shell_radius_ratio_2s_over_1s)));
    s.push_str(&format!("    \"rohf_scf_residual\": {},\n", fmt_f64(out.li_d4.rohf_scf_residual)));
    s.push_str(&format!("    \"rohf_full_3d_verify_err\": {},\n", fmt_f64(out.li_d4.rohf_full_3d_verify_err)));
    s.push_str(&format!("    \"boson_scf_residual\": {}\n", fmt_f64(out.li_d4.boson_scf_residual)));
    s.push_str("  },\n");

    // Molecular
    s.push_str("  \"molecular\": {\n");
    s.push_str(&format!("    \"h2_plus_r_eq\": {},\n", out.mol.h2_plus_r_eq));
    s.push_str(&format!("    \"h2_plus_e_min\": {},\n", fmt_f64(out.mol.h2_plus_e_min)));
    s.push_str(&format!("    \"h2_plus_de\": {},\n", fmt_f64(out.mol.h2_plus_de)));
    s.push_str(&format!("    \"h2_r_eq\": {},\n", out.mol.h2_r_eq));
    s.push_str(&format!("    \"h2_e_min\": {},\n", fmt_f64(out.mol.h2_e_min)));
    s.push_str(&format!("    \"h2_de\": {},\n", fmt_f64(out.mol.h2_de)));
    s.push_str(&format!("    \"h2_inner_wall_excess\": {},\n", fmt_f64(out.mol.h2_inner_wall_excess)));
    s.push_str(&format!("    \"h2_triplet_min_above_2h_bond_region\": {},\n", fmt_f64(out.mol.h2_triplet_min_above_2h_bond_region)));
    s.push_str(&format!("    \"h2_triplet_min_above_2h_all_r\": {},\n", fmt_f64(out.mol.h2_triplet_min_above_2h_all_r)));
    s.push_str(&format!("    \"h2_plus_r3_axial_d4\": {},\n", fmt_f64(out.mol.h2_plus_r3_axial_d4)));
    s.push_str(&format!("    \"h2_plus_r3_offaxis_d4\": {},\n", fmt_f64(out.mol.h2_plus_r3_offaxis_d4)));
    s.push_str(&format!("    \"h2_plus_r3_iso_err_d4\": {},\n", fmt_f64(out.mol.h2_plus_r3_iso_err_d4)));
    s.push_str(&format!("    \"h2_plus_r3_axial_z3\": {},\n", fmt_f64(out.mol.h2_plus_r3_axial_z3)));
    s.push_str(&format!("    \"h2_plus_r3_offaxis_z3\": {},\n", fmt_f64(out.mol.h2_plus_r3_offaxis_z3)));
    s.push_str(&format!("    \"h2_plus_r3_iso_err_z3\": {},\n", fmt_f64(out.mol.h2_plus_r3_iso_err_z3)));
    s.push_str(&format!("    \"h2_plus_r3_iso_gain\": {},\n", fmt_f64(out.mol.h2_plus_r3_iso_gain)));
    s.push_str(&format!("    \"h2_plus_diag_110_d4\": {},\n", fmt_f64(out.mol.h2_plus_diag_110_d4)));
    s.push_str(&format!("    \"h2_plus_diag_110_z3\": {},\n", fmt_f64(out.mol.h2_plus_diag_110_z3)));
    s.push_str(&format!("    \"h2_plus_axial_interp_2sqrt2_d4\": {},\n", fmt_f64(out.mol.h2_plus_axial_interp_2sqrt2_d4)));
    s.push_str(&format!("    \"h2_plus_axial_interp_2sqrt2_z3\": {},\n", fmt_f64(out.mol.h2_plus_axial_interp_2sqrt2_z3)));
    s.push_str(&format!("    \"h2_plus_110_iso_err_d4\": {},\n", fmt_f64(out.mol.h2_plus_110_iso_err_d4)));
    s.push_str(&format!("    \"h2_plus_110_iso_err_z3\": {},\n", fmt_f64(out.mol.h2_plus_110_iso_err_z3)));
    s.push_str(&format!("    \"h2_plus_110_iso_gain\": {},\n", fmt_f64(out.mol.h2_plus_110_iso_gain)));
    s.push_str(&format!("    \"lanczos_max_residual\": {},\n", fmt_f64(out.mol.lanczos_max_residual)));
    s.push_str("    \"curve\": [\n");
    for (i, pt) in out.mol.points.iter().enumerate() {
        let comma = if i + 1 < out.mol.points.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"r\": {}, \"v_nn\": {}, \"e_h2_plus_sigma_g\": {}, \"e_h2_plus_sigma_u\": {}, \"e_h2_singlet\": {}, \"e_h2_triplet\": {}, \"r_mean_sg\": {}, \"r_mean_su\": {}, \"r_mean_singlet\": {}, \"r_mean_triplet\": {}, \"singlet_double_occ\": {}, \"triplet_double_occ\": {} }}{}\n",
            pt.r,
            fmt_f64(pt.v_nn),
            fmt_f64(pt.e_h2_plus_sigma_g),
            fmt_f64(pt.e_h2_plus_sigma_u),
            fmt_f64(pt.e_h2_singlet),
            fmt_f64(pt.e_h2_triplet),
            fmt_f64(pt.r_mean_sg),
            fmt_f64(pt.r_mean_su),
            fmt_f64(pt.r_mean_singlet),
            fmt_f64(pt.r_mean_triplet),
            fmt_f64(pt.singlet_double_occ),
            fmt_f64(pt.triplet_double_occ),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Radiative
    s.push_str("  \"radiative\": {\n");
    s.push_str(&format!("    \"omega_21\": {},\n", fmt_f64(out.rad.omega_21)));
    s.push_str(&format!("    \"dipole_z_matrix_elem\": {},\n", fmt_f64(out.rad.dipole_z_matrix_elem)));
    s.push_str(&format!("    \"dipole_x_selection_zero\": {},\n", fmt_f64(out.rad.dipole_x_selection_zero)));
    s.push_str(&format!("    \"dipole_y_selection_zero\": {},\n", fmt_f64(out.rad.dipole_y_selection_zero)));
    s.push_str(&format!("    \"g_rad\": {},\n", fmt_f64(out.rad.g_rad)));
    s.push_str(&format!("    \"tree_sites\": {},\n", out.rad.tree_sites));
    s.push_str(&format!("    \"cavity_sites\": {},\n", out.rad.cavity_sites));
    s.push_str(&format!("    \"max_norm_err_bulk\": {},\n", fmt_f64(out.rad.max_norm_err_bulk)));
    s.push_str(&format!("    \"max_energy_err_bulk\": {},\n", fmt_f64(out.rad.max_energy_err_bulk)));
    s.push_str(&format!("    \"max_norm_err_cavity\": {},\n", fmt_f64(out.rad.max_norm_err_cavity)));
    s.push_str(&format!("    \"p2_final_bulk\": {},\n", fmt_f64(out.rad.p2_final_bulk)));
    s.push_str(&format!("    \"p2_late_mean_bulk\": {},\n", fmt_f64(out.rad.p2_late_mean_bulk)));
    s.push_str(&format!("    \"p2_late_mean_cavity\": {},\n", fmt_f64(out.rad.p2_late_mean_cavity)));
    s.push_str(&format!("    \"p2_late_peak_bulk\": {},\n", fmt_f64(out.rad.p2_late_peak_bulk)));
    s.push_str(&format!("    \"p2_late_peak_cavity\": {},\n", fmt_f64(out.rad.p2_late_peak_cavity)));
    s.push_str(&format!("    \"revival_suppression_ratio\": {},\n", fmt_f64(out.rad.revival_suppression_ratio)));
    s.push_str(&format!("    \"unphased_tree_p2_late_mean\": {},\n", fmt_f64(out.rad.unphased_tree_p2_late_mean)));
    s.push_str(&format!("    \"unphased_tree_p2_late_peak\": {},\n", fmt_f64(out.rad.unphased_tree_p2_late_peak)));
    s.push_str(&format!("    \"unphased_tree_vs_cavity_max_diff\": {},\n", fmt_f64(out.rad.unphased_tree_vs_cavity_max_diff)));
    s.push_str(&format!("    \"detuned_cavity_p2_late_mean\": {},\n", fmt_f64(out.rad.detuned_cavity_p2_late_mean)));
    s.push_str(&format!("    \"detuned_cavity_p2_late_peak\": {},\n", fmt_f64(out.rad.detuned_cavity_p2_late_peak)));
    s.push_str(&format!("    \"bulk_vs_detuned_cavity_ratio\": {},\n", fmt_f64(out.rad.bulk_vs_detuned_cavity_ratio)));
    s.push_str(&format!("    \"dipole_peak_early\": {},\n", fmt_f64(out.rad.dipole_peak_early)));
    s.push_str(&format!("    \"dipole_peak_late_bulk\": {},\n", fmt_f64(out.rad.dipole_peak_late_bulk)));
    s.push_str(&format!("    \"dipole_peak_late_cavity\": {},\n", fmt_f64(out.rad.dipole_peak_late_cavity)));
    s.push_str(&format!("    \"time_reversal_err_bulk\": {},\n", fmt_f64(out.rad.time_reversal_err_bulk)));
    s.push_str("    \"samples\": [\n");
    for (i, sp) in out.rad.samples.iter().enumerate() {
        let comma = if i + 1 < out.rad.samples.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"t\": {}, \"p2_bulk\": {}, \"p2_cavity\": {}, \"dipole_z_bulk\": {}, \"dipole_z_cavity\": {}, \"c2_re_bulk\": {}, \"c2_im_bulk\": {}, \"c2_re_cavity\": {}, \"c2_im_cavity\": {} }}{}\n",
            fmt_f64(sp.t),
            fmt_f64(sp.p2_bulk),
            fmt_f64(sp.p2_cavity),
            fmt_f64(sp.dipole_z_bulk),
            fmt_f64(sp.dipole_z_cavity),
            fmt_f64(sp.c2_re_bulk),
            fmt_f64(sp.c2_im_bulk),
            fmt_f64(sp.c2_re_cavity),
            fmt_f64(sp.c2_im_cavity),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Multiscale bridge
    s.push_str("  \"multiscale_bridge\": {\n");
    s.push_str(&format!("    \"n_steps\": {},\n", out.bridge.n_steps));
    s.push_str(&format!("    \"n_nodes\": {},\n", out.bridge.n_nodes));
    s.push_str(&format!("    \"certified_schur_steps\": {},\n", out.bridge.certified_schur_steps));
    s.push_str(&format!("    \"perturbative_rg_steps\": {},\n", out.bridge.perturbative_rg_steps));
    s.push_str(&format!("    \"uncertified_qcd_seam_steps\": {},\n", out.bridge.uncertified_qcd_seam_steps));
    s.push_str(&format!("    \"qcd_seam_start\": {},\n", out.bridge.qcd_seam_start));
    s.push_str(&format!("    \"qcd_seam_end\": {},\n", out.bridge.qcd_seam_end));
    s.push_str(&format!("    \"schur_decimation_steps\": {},\n", out.bridge.schur_decimation_steps));
    s.push_str(&format!("    \"schur_initial_sites\": {},\n", out.bridge.schur_initial_sites));
    s.push_str(&format!("    \"schur_final_sites\": {},\n", out.bridge.schur_final_sites));
    s.push_str(&format!("    \"schur_ground_eigenvalue\": {},\n", fmt_f64(out.bridge.schur_ground_eigenvalue)));
    s.push_str(&format!("    \"schur_max_eigenvalue_err\": {},\n", fmt_f64(out.bridge.schur_max_eigenvalue_err)));
    s.push_str(&format!("    \"schur_max_greens_err\": {},\n", fmt_f64(out.bridge.schur_max_greens_err)));
    s.push_str("    \"schur_trace\": [\n");
    for (idx, tr) in out.bridge.schur_trace.iter().enumerate() {
        let comma = if idx + 1 < out.bridge.schur_trace.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"n\": {}, \"active_sites\": {}, \"eliminated_sites\": {}, \"eigenvalue_err\": {}, \"greens_err\": {} }}{}\n",
            tr.n,
            tr.active_sites,
            tr.eliminated_sites,
            fmt_f64(tr.eigenvalue_err),
            fmt_f64(tr.greens_err),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"d4_over_z3_advantage_84\": {},\n", fmt_f64(out.bridge.d4_over_z3_advantage_84)));
    s.push_str(&format!("    \"c_aniso_d4_0\": {},\n", fmt_f64(out.bridge.c_aniso_d4_0)));
    s.push_str(&format!("    \"c_aniso_z3_0\": {},\n", fmt_f64(out.bridge.c_aniso_z3_0)));
    s.push_str(&format!("    \"length_n84_m\": {},\n", fmt_f64(out.bridge.length_n84_m)));
    s.push_str(&format!("    \"bohr_ratio_n84\": {},\n", fmt_f64(out.bridge.bohr_ratio_n84)));
    s.push_str("    \"key_steps\": [\n");
    let key_ns = [0usize, 4, 20, 40, 56, 63, 64, 66, 68, 69, 80, 84];
    for (idx, &kn) in key_ns.iter().enumerate() {
        let st = &out.bridge.steps[kn];
        let comma = if idx + 1 < key_ns.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"n\": {}, \"length_m\": {}, \"energy_gev\": {}, \"regime\": \"{}\", \"certified\": {}, \"alpha_s\": {}, \"alpha_em\": {}, \"d4_over_z3_advantage\": {} }}{}\n",
            st.n,
            fmt_f64(st.length_m),
            fmt_f64(st.energy_gev),
            st.regime,
            st.certified,
            fmt_f64(st.alpha_s),
            fmt_f64(st.alpha_em),
            fmt_f64(st.d4_over_z3_advantage),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic ledger
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"qcd_confinement_seam_certified\": false,\n");
    s.push_str("    \"zero_param_alpha_em_derived\": false,\n");
    s.push_str("    \"zero_param_electron_mass_derived\": false,\n");
    s.push_str("    \"full_4d_many_body_3434_dynamics_solved\": false\n");
    s.push_str("  }");

    if include_orbitals {
        let mut orb_map: BTreeMap<String, (f64, String, String)> = BTreeMap::new();
        orb_map.insert("h_1s_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_1s));
        orb_map.insert("h_1s_z3".into(), quantize_orbital_centered(l, &out.h_z3.psi_1s));
        orb_map.insert("h_2s_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_2s));
        orb_map.insert("h_2pz_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_2pz));
        orb_map.insert("h_2px_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_2px));
        orb_map.insert("h_3dz2_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_3dz2));
        orb_map.insert("h_3dz2_z3".into(), quantize_orbital_centered(l, &out.h_z3.psi_3dz2));
        orb_map.insert("h_3dxy_d4".into(), quantize_orbital_centered(l, &out.h_d4.psi_3dxy));
        orb_map.insert("h_3dxy_z3".into(), quantize_orbital_centered(l, &out.h_z3.psi_3dxy));
        orb_map.insert("he_1s_d4".into(), quantize_orbital_centered(l, &out.he_d4.psi_1s));
        orb_map.insert("he_2s_d4".into(), quantize_orbital_centered(l, &out.he_d4.psi_2s));
        orb_map.insert("li_1s_core_d4".into(), quantize_orbital_centered(l, &out.li_d4.psi_1s_core));
        orb_map.insert("li_2s_valence_d4".into(), quantize_orbital_centered(l, &out.li_d4.psi_2s_valence));
        orb_map.insert("li_boson_1s_d4".into(), quantize_orbital_centered(l, &out.li_d4.psi_boson_1s));
        for pt in &out.mol.points {
            orb_map.insert(
                format!("h2_sg_r{}", pt.r),
                quantize_orbital_centered(l, &pt.psi_sigma_g),
            );
            orb_map.insert(
                format!("h2_su_r{}", pt.r),
                quantize_orbital_centered(l, &pt.psi_sigma_u),
            );
        }

        s.push_str(",\n  \"orbitals_i8_b64\": {\n");
        let total = orb_map.len();
        for (idx, (name, (scale, hash, b64))) in orb_map.into_iter().enumerate() {
            let comma = if idx + 1 < total { "," } else { "" };
            s.push_str(&format!(
                "    \"{}\": {{ \"max_abs\": {}, \"fnv1a\": \"{}\", \"b64\": \"{}\" }}{}\n",
                name,
                fmt_f64(scale),
                hash,
                b64,
                comma
            ));
        }
        s.push_str("  }\n");
    } else {
        s.push('\n');
    }

    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<String> = None;
    let mut include_orbitals = true;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--full" => smoke = false,
            "--no-orbitals" => include_orbitals = false,
            "--out" => {
                if i + 1 < args.len() {
                    out_path = Some(args[i + 1].clone());
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }

    let result = run_all(smoke);
    let json = serialize_json(&result, include_orbitals && !smoke);
    if let Some(p) = out_path {
        fs::write(&p, json).expect("failed to write json output");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_3d_d4_poisson_and_hydrogen_shells() {
        let out = run_all(false);
        assert!(out.k_d4.max_residual < 1e-14);
        assert!(out.k_z3.max_residual < 1e-14);
        let pot_gain = out.k_z3.iso_r3_rel_anisotropy / out.k_d4.iso_r3_rel_anisotropy;
        assert!(pot_gain > 5.0, "pot_gain={}", pot_gain);

        assert!(out.h_d4.max_3d_residual < 1e-12);
        assert!(out.h_d4.degeneracy_2p_err < 1e-12);
        assert!(out.h_d4.degeneracy_3d_eg_err < 1e-12);
        assert!(out.h_d4.e_1s < out.h_d4.e_2s && out.h_d4.e_1s < out.h_d4.e_2pz);
        assert!(out.h_d4.r_1s < out.h_d4.r_2s);
        assert!(out.h_d4.r_1s < out.h_d4.r_2p);
        assert!(out.h_d4.r_2p < out.h_d4.r_3d_eg && out.h_d4.r_2p < out.h_d4.r_3d_t2g);
        let cf_gain = out.h_z3.crystal_field_3d_split / out.h_d4.crystal_field_3d_split;
        assert!(cf_gain > 1.5, "cf_gain={}", cf_gain);
    }

    #[test]
    fn test_3d_he_and_li_pauli_shell_filling() {
        let out = run_all(false);
        assert!(out.he_d4.ie1_he > 0.0);
        assert!(out.he_d4.e_he_corr < 0.0);
        assert!(out.he_d4.k_1s2s > 0.0);
        assert!(out.he_d4.e_he_1s2s_ortho_triplet < out.he_d4.e_he_1s2s_para_singlet);
        assert!(out.he_d4.fermi_hole_same_spin_coinc == 0.0);
        assert!(out.he_d4.fermi_hole_opp_spin_coinc > 0.0);

        assert!(out.li_d4.rohf_scf_residual < 1e-11);
        assert!(out.li_d4.rohf_full_3d_verify_err < 1e-11);
        assert!(out.li_d4.shell_radius_ratio_2s_over_1s > 1.8);
        assert!(out.li_d4.r_1s_boson > 0.0 && out.li_d4.r_1s_boson < out.li_d4.r_2s_valence);
        assert!(out.li_d4.ie1_li > 0.0 && out.li_d4.ie1_li < out.he_d4.ie1_he);
        assert!(out.li_d4.pauli_stability_gap > 0.0);
        assert!(out.he_d4.he_r_1s2 > 0.0 && out.he_d4.he_r_1s2 < out.he_d4.he_r_ortho);
        assert!(out.he_d4.he_r_para > out.he_d4.he_r_1s2);
    }

    #[test]
    fn test_3d_h2_covalent_bonding_and_isotropy() {
        let out = run_all(false);
        assert!(out.mol.h2_plus_de > 0.0);
        assert!(out.mol.h2_de > 0.0);
        assert!(out.mol.h2_inner_wall_excess > 0.0);
        assert!(out.mol.h2_triplet_min_above_2h_bond_region > 0.0);
        assert!(out.mol.h2_plus_r3_iso_gain > 2.0);
        assert!(out.mol.lanczos_max_residual < 1e-11);
        for pt in &out.mol.points {
            assert!(pt.r_mean_sg > 0.0 && pt.r_mean_su > 0.0);
            assert!(pt.r_mean_singlet > 0.0 && pt.r_mean_triplet > 0.0);
            assert_eq!(pt.triplet_double_occ, 0.0);
        }
    }

    #[test]
    fn test_unitary_radiative_dipole_and_bridge() {
        let out = run_all(false);
        assert!(out.rad.dipole_z_matrix_elem.abs() > 0.1);
        assert!(out.rad.dipole_x_selection_zero.abs() < 1e-13);
        assert!(out.rad.dipole_y_selection_zero.abs() < 1e-13);
        assert!((out.rad.g_rad - 0.53 * out.rad.dipole_z_matrix_elem.abs()).abs() < 1e-15);
        assert!(out.rad.max_norm_err_bulk < 1e-13);
        assert!(out.rad.max_energy_err_bulk < 1e-13);
        assert!(out.rad.time_reversal_err_bulk < 1e-13);
        assert!(out.rad.p2_late_peak_bulk < 0.15);
        assert!(out.rad.p2_late_peak_cavity > 0.45);
        assert!(out.rad.revival_suppression_ratio > 3.0);
        assert!(out.rad.unphased_tree_vs_cavity_max_diff < 1e-13);
        assert!(out.rad.bulk_vs_detuned_cavity_ratio > 2.0);

        assert_eq!(out.bridge.n_steps, 84);
        assert_eq!(out.bridge.n_nodes, 85);
        assert_eq!(out.bridge.certified_schur_steps, 5);
        assert_eq!(out.bridge.uncertified_qcd_seam_steps, 5);
        assert_eq!(out.bridge.perturbative_rg_steps, 75);
        assert_eq!(out.bridge.schur_decimation_steps, 4);
        assert!(out.bridge.schur_max_eigenvalue_err < 1e-12);
        assert!(out.bridge.schur_max_greens_err < 1e-12);
    }
}
