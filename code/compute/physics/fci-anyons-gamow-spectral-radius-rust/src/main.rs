#![forbid(unsafe_code)]
#![deny(warnings)]

//! Interacting `nu = 1/3` Fractional Chern Insulator (Anyonic Braiding), 3D `D_4` Gamow
//! Alpha-Decay Coulomb-Barrier Tunneling, and `{3,4,3,4}` Spectral-Radius Enclosure Engine.
//!
//! Pure Rust using workspace standard libraries (`base`, `faer`, `num-complex`, `serde`,
//! `serde_json`, `clap`), zero unsafe code, zero PRNGs, zero `HashMap`/`HashSet` (`BTreeMap`
//! determinism).
//!
//! CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use base::cli::RunArgs;
use base::d4::dot4_i32;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use faer::{Mat, Side};
use num_complex::Complex64;
use serde::Serialize;
use std::collections::BTreeMap;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// SECTION 0: SHARED HERMITIAN EIGENSOLVER (VIA `faer`) & LINEAR REGRESSION
// =================================================================================================

/// Hermitian eigendecomposition sorted ascending: `(eigenvalues, eigenvectors_row_major)`.
/// Column `k` of `vecs` (`vecs[r * n + k]`) is the normalized eigenvector for `vals[k]`.
fn hermitian_eigen_sorted(n: usize, row_major: &[Complex64]) -> (Vec<f64>, Vec<Complex64>) {
    assert_eq!(row_major.len(), n * n);
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    let a = Mat::from_fn(n, n, |r, c| {
        let v = 0.5 * (row_major[r * n + c] + row_major[c * n + r].conj());
        faer::complex_native::c64::new(v.re, v.im)
    });
    let eig = a.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let u = eig.u();

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| s[i].re.total_cmp(&s[j].re));

    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![Complex64::ZERO; n * n];
    for (col_out, &col_in) in order.iter().enumerate() {
        vals.push(s[col_in].re);
        for r in 0..n {
            let z = u[(r, col_in)];
            vecs[r * n + col_out] = Complex64::new(z.re, z.im);
        }
    }
    (vals, vecs)
}

/// Exact `2 x 2` Hermitian lower-band normalized eigenvector `[u_A, u_B]` and eigenvalues `(e_lo, e_hi)`.
fn lower_band_2x2(h_aa: f64, h_bb: f64, h_ab: Complex64) -> ([Complex64; 2], f64, f64) {
    let d0 = 0.5 * (h_aa + h_bb);
    let dz = 0.5 * (h_aa - h_bb);
    let abs_ab2 = h_ab.norm_sqr();
    let rad = (dz * dz + abs_ab2).sqrt();
    let e_lo = d0 - rad;
    let e_hi = d0 + rad;
    if rad < 1e-15 {
        return ([Complex64::new(1.0, 0.0), Complex64::ZERO], e_lo, e_hi);
    }
    // Lower eigenvector of [[dz, h_ab], [h_ab*, -dz]] with eigenvalue -rad:
    // Choice A: [-h_ab, dz + rad] (stable when dz >= 0)
    // Choice B: [dz - rad, h_ab*] -> [-(rad - dz), h_ab*] (stable when dz < 0)
    let (u_a, u_b) = if dz >= 0.0 {
        (-h_ab, Complex64::new(dz + rad, 0.0))
    } else {
        (Complex64::new(dz - rad, 0.0), h_ab.conj())
    };
    let nrm = (u_a.norm_sqr() + u_b.norm_sqr()).sqrt();
    ([u_a / nrm, u_b / nrm], e_lo, e_hi)
}

fn ols_fit(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = sxy / sxx;
    let intercept = my - slope * mx;
    let r2 = if syy > 0.0 { (sxy * sxy) / (sxx * syy) } else { 1.0 };
    (intercept, slope, r2)
}

// =================================================================================================
// SECTION 1: PILLAR 1 — LIVE INTERACTING nu = 1/3 FRACTIONAL CHERN INSULATOR & ANYON BRAIDING
// =================================================================================================

/// Sun-Gu-Katsura-Das Sarma flat-band pi-flux checkerboard Chern insulator Bloch Hamiltonian.
/// `m_stagger = 0.0` gives topological Chern band `|C_band| = 1`; `m_stagger = 3.0` gives trivial `C_band = 0`.
fn checkerboard_bloch(kx: f64, ky: f64, m_stagger: f64) -> (f64, f64, Complex64) {
    let t = 1.0f64;
    let phi = 0.25 * PI;
    let tp = 1.0 / (2.0 + 2.0f64.sqrt());
    let tpp = -1.0 / (2.0 + 2.0 * 2.0f64.sqrt());

    let e_ip = Complex64::from_polar(1.0, phi);
    let e_im = Complex64::from_polar(1.0, -phi);
    let e_mkx = Complex64::from_polar(1.0, -kx);
    let e_mky = Complex64::from_polar(1.0, -ky);

    let h_ab = t * (e_ip + e_im * e_mkx + e_im * e_mky + e_ip * e_mkx * e_mky);
    let dz = 2.0 * tp * (kx.cos() - ky.cos()) + m_stagger;
    let d0 = 4.0 * tpp * kx.cos() * ky.cos();
    (d0 + dz, d0 - dz, h_ab)
}

/// Exact single-particle Fukui-Hatsugai-Suzuki Chern number on an `n_grid x n_grid` BZ mesh,
/// plus lower-band flatness ratio `gap / bandwidth`.
fn single_particle_band_stats(m_stagger: f64, n_grid: usize) -> (f64, f64, f64, f64) {
    let mut u = vec![[Complex64::ZERO; 2]; n_grid * n_grid];
    let mut e_lo_min = f64::INFINITY;
    let mut e_lo_max = f64::NEG_INFINITY;
    let mut e_hi_min = f64::INFINITY;
    for ix in 0..n_grid {
        let kx = 2.0 * PI * (ix as f64) / (n_grid as f64);
        for iy in 0..n_grid {
            let ky = 2.0 * PI * (iy as f64) / (n_grid as f64);
            let (haa, hbb, hab) = checkerboard_bloch(kx, ky, m_stagger);
            let (vec, elo, ehi) = lower_band_2x2(haa, hbb, hab);
            u[ix * n_grid + iy] = vec;
            e_lo_min = e_lo_min.min(elo);
            e_lo_max = e_lo_max.max(elo);
            e_hi_min = e_hi_min.min(ehi);
        }
    }
    let dot2 = |a: [Complex64; 2], b: [Complex64; 2]| a[0].conj() * b[0] + a[1].conj() * b[1];
    let mut total_phase = 0.0f64;
    for ix in 0..n_grid {
        let ix1 = (ix + 1) % n_grid;
        for iy in 0..n_grid {
            let iy1 = (iy + 1) % n_grid;
            let u00 = u[ix * n_grid + iy];
            let u10 = u[ix1 * n_grid + iy];
            let u11 = u[ix1 * n_grid + iy1];
            let u01 = u[ix * n_grid + iy1];
            let link = dot2(u00, u10) * dot2(u10, u11) * dot2(u11, u01) * dot2(u01, u00);
            total_phase += link.arg();
        }
    }
    let chern = total_phase / (2.0 * PI);
    let bw = (e_lo_max - e_lo_min).max(1e-15);
    let gap = e_hi_min - e_lo_max;
    (chern, bw, gap, gap / bw)
}

/// Generates all `n_e`-fermion occupation bitmasks on `n_s` orbitals, grouped by total momentum
/// `(K_x, K_y)` modulo `(nx, ny)`.
fn build_fock_sectors(nx: usize, ny: usize, n_e: usize) -> Vec<Vec<u32>> {
    let ns = nx * ny;
    assert!(ns <= 20 && n_e <= ns);
    let mut sectors = vec![Vec::new(); ns];
    fn rec(
        start: usize,
        left: usize,
        mask: u32,
        kx_sum: usize,
        ky_sum: usize,
        nx: usize,
        ny: usize,
        sectors: &mut [Vec<u32>],
    ) {
        if left == 0 {
            let sid = (kx_sum % nx) * ny + (ky_sum % ny);
            sectors[sid].push(mask);
            return;
        }
        let ns = nx * ny;
        for m in start..=(ns - left) {
            let mx = m / ny;
            let my = m % ny;
            rec(
                m + 1,
                left - 1,
                mask | (1u32 << m),
                kx_sum + mx,
                ky_sum + my,
                nx,
                ny,
                sectors,
            );
        }
    }
    rec(0, n_e, 0, 0, 0, nx, ny, &mut sectors);
    sectors
}

/// Builds the projected flat-band nearest-neighbor repulsive interaction matrix `H_proj`
/// in a single momentum sector `basis` at twisted boundary fluxes `(phi_x, phi_y)`.
fn build_projected_sector_hamiltonian(
    nx: usize,
    ny: usize,
    v1: f64,
    m_stagger: f64,
    phi_x: f64,
    phi_y: f64,
    basis: &[u32],
) -> (Vec<Complex64>, Vec<[Complex64; 2]>) {
    let ns = nx * ny;
    let mut bloch_u = vec![[Complex64::ZERO; 2]; ns];
    for mx in 0..nx {
        let kx = (2.0 * PI * (mx as f64) + phi_x) / (nx as f64);
        for my in 0..ny {
            let ky = (2.0 * PI * (my as f64) + phi_y) / (ny as f64);
            let (haa, hbb, hab) = checkerboard_bloch(kx, ky, m_stagger);
            let (u_vec, _, _) = lower_band_2x2(haa, hbb, hab);
            bloch_u[mx * ny + my] = u_vec;
        }
    }

    // Form factor f(q) = sum_{delta in {(0,0),(-1,0),(0,-1),(-1,-1)}} exp(i q . delta)
    // where q = (2 pi dx / nx, 2 pi dy / ny).
    let mut fq = vec![Complex64::ZERO; ns];
    for dx in 0..nx {
        let qx = 2.0 * PI * (dx as f64) / (nx as f64);
        for dy in 0..ny {
            let qy = 2.0 * PI * (dy as f64) / (ny as f64);
            let ex = Complex64::from_polar(1.0, -qx);
            let ey = Complex64::from_polar(1.0, -qy);
            fq[dx * ny + dy] = Complex64::new(1.0, 0.0) + ex + ey + ex * ey;
        }
    }
    let f_diff = |m_hi: usize, m_lo: usize| -> Complex64 {
        let dx = (m_hi / ny + nx - m_lo / ny) % nx;
        let dy = (m_hi % ny + ny - m_lo % ny) % ny;
        fq[dx * ny + dy]
    };

    // Precompute antisymmetrized 2-body matrix elements M(a<b; c<d) for k_a + k_b = k_c + k_d.
    // W(k1, k2; k3, k4) = f(k3 - k2) * u*_{k1,A} u*_{k2,B} u_{k3,B} u_{k4,A}
    // M(a,b; c,d) = (V1 / Ns) [ W(a,b; d,c) - W(b,a; d,c) - W(a,b; c,d) + W(b,a; c,d) ]
    let scale = v1 / (ns as f64);
    let w_term = |k1: usize, k2: usize, k3: usize, k4: usize| -> Complex64 {
        f_diff(k3, k2)
            * bloch_u[k1][0].conj()
            * bloch_u[k2][1].conj()
            * bloch_u[k3][1]
            * bloch_u[k4][0]
    };

    // Group pairs (c < d) by total momentum q_pair
    let mut pairs_by_q: Vec<Vec<(usize, usize)>> = vec![Vec::new(); ns];
    for c in 0..ns {
        let cx = c / ny;
        let cy = c % ny;
        for d in (c + 1)..ns {
            let qx = (cx + d / ny) % nx;
            let qy = (cy + d % ny) % ny;
            pairs_by_q[qx * ny + qy].push((c, d));
        }
    }

    // Lookup table from Fock mask to sector index
    let mut mask_to_idx: BTreeMap<u32, usize> = BTreeMap::new();
    for (idx, &m) in basis.iter().enumerate() {
        mask_to_idx.insert(m, idx);
    }

    let dim = basis.len();
    let mut h_mat = vec![Complex64::ZERO; dim * dim];

    let fermion_sign = |mask: u32, pos: usize| -> f64 {
        let lower_mask = (1u32 << pos) - 1;
        if (mask & lower_mask).count_ones() % 2 == 0 {
            1.0
        } else {
            -1.0
        }
    };

    for (col, &ket) in basis.iter().enumerate() {
        // Extract occupied orbitals in ket
        let mut occ = [0usize; 8];
        let mut n_occ = 0usize;
        let mut tmp = ket;
        while tmp != 0 {
            let b = tmp.trailing_zeros() as usize;
            occ[n_occ] = b;
            n_occ += 1;
            tmp &= tmp - 1;
        }
        for i1 in 0..n_occ {
            let c = occ[i1];
            for i2 in (i1 + 1)..n_occ {
                let d = occ[i2];
                // Annihilate c then d from |ket>: c_d c_c |ket> so <c,d| c^\dagger_c c^\dagger_d c_d c_c |c,d> = +1!
                let s_c = fermion_sign(ket, c);
                let m1 = ket ^ (1u32 << c);
                let s_d = fermion_sign(m1, d);
                let m_rem = m1 ^ (1u32 << d);
                let s_ann = s_c * s_d;

                let qx = (c / ny + d / ny) % nx;
                let qy = (c % ny + d % ny) % ny;
                for &(a, b) in &pairs_by_q[qx * ny + qy] {
                    if (m_rem & ((1u32 << a) | (1u32 << b))) != 0 {
                        continue;
                    }
                    // Create b then a: c^\dagger_a c^\dagger_b |m_rem>
                    let s_b = fermion_sign(m_rem, b);
                    let m2 = m_rem | (1u32 << b);
                    let s_a = fermion_sign(m2, a);
                    let bra = m2 | (1u32 << a);
                    if let Some(&row) = mask_to_idx.get(&bra) {
                        let mat_el = scale
                            * (w_term(a, b, d, c)
                                - w_term(b, a, d, c)
                                - w_term(a, b, c, d)
                                + w_term(b, a, c, d));
                        h_mat[row * dim + col] += mat_el * (s_ann * s_a * s_b);
                    }
                }
            }
        }
    }
    (h_mat, bloch_u)
}

#[derive(Serialize, Clone, Debug)]
struct FciSpectrumRowJson {
    label: String,
    nx: usize,
    ny: usize,
    n_sites: usize,
    n_electrons: usize,
    filling_nu: f64,
    total_fock_dim: usize,
    m_stagger: f64,
    single_particle_chern: f64,
    lowest_six_energies: Vec<f64>,
    ground_state_sectors: Vec<[usize; 2]>,
    ground_state_splitting: f64,
    many_body_gap: f64,
    gap_to_splitting_ratio: f64,
}

#[derive(Serialize, Clone, Debug)]
struct FciFluxPointJson {
    phi_x_over_pi: f64,
    e_kx0: f64,
    e_kx1: f64,
    e_kx2: f64,
    e_first_excited: f64,
    many_body_gap: f64,
}

#[derive(Serialize, Clone, Debug)]
struct FciPillarJson {
    single_particle_topological_chern: f64,
    single_particle_band_flatness_ratio: f64,
    single_particle_trivial_chern: f64,
    topological_3x4_spectrum: FciSpectrumRowJson,
    topological_3x5_spectrum: Option<FciSpectrumRowJson>,
    trivial_c0_control_3x4: FciSpectrumRowJson,
    flux_threading_6pi: Vec<FciFluxPointJson>,
    flux_2pi_cyclic_shift_max_err: f64,
    flux_6pi_return_max_err: f64,
    min_gap_along_6pi_flow: f64,
    many_body_chern_grid: [usize; 2],
    many_body_chern_total_topological: f64,
    many_body_chern_per_state: f64,
    many_body_chern_quantization_err: f64,
    many_body_chern_trivial_control: f64,
    modular_s_unitarity_err: f64,
    modular_s2_minus_c_err: f64,
    modular_st_cube_minus_ic_err: f64,
    verlinde_fusion_max_err: f64,
    anyon_exchange_phase_over_pi: f64,
    anyon_double_braid_phase_over_pi: f64,
    three_quasiholes_fermion_sign_err: f64,
}

fn solve_full_fci_spectrum(
    label: &str,
    nx: usize,
    ny: usize,
    n_e: usize,
    v1: f64,
    m_stagger: f64,
    sp_chern: f64,
) -> FciSpectrumRowJson {
    let sectors = build_fock_sectors(nx, ny, n_e);
    let total_dim: usize = sectors.iter().map(|s| s.len()).sum();
    let mut all_levels: Vec<(f64, usize, usize)> = Vec::new();
    for (sid, basis) in sectors.iter().enumerate() {
        if basis.is_empty() {
            continue;
        }
        let (h_mat, _) = build_projected_sector_hamiltonian(nx, ny, v1, m_stagger, 0.0, 0.0, basis);
        let (vals, _) = hermitian_eigen_sorted(basis.len(), &h_mat);
        let kx = sid / ny;
        let ky = sid % ny;
        for &e in vals.iter().take(6) {
            all_levels.push((e, kx, ky));
        }
    }
    all_levels.sort_by(|a, b| a.0.total_cmp(&b.0));
    let lowest_six: Vec<f64> = all_levels.iter().take(6).map(|x| x.0).collect();
    let gs_sectors: Vec<[usize; 2]> = all_levels.iter().take(3).map(|x| [x.1, x.2]).collect();
    let splitting = lowest_six[2] - lowest_six[0];
    let mb_gap = lowest_six[3] - lowest_six[2];
    let ratio = if splitting > 1e-12 { mb_gap / splitting } else { mb_gap / 1e-12 };
    FciSpectrumRowJson {
        label: label.to_string(),
        nx,
        ny,
        n_sites: nx * ny,
        n_electrons: n_e,
        filling_nu: (n_e as f64) / ((nx * ny) as f64),
        total_fock_dim: total_dim,
        m_stagger,
        single_particle_chern: sp_chern,
        lowest_six_energies: lowest_six,
        ground_state_sectors: gs_sectors,
        ground_state_splitting: splitting,
        many_body_gap: mb_gap,
        gap_to_splitting_ratio: ratio,
    }
}

/// Computes the gauge-invariant many-body FHS Chern number on the closed `[0, 6 pi] x [0, 2 pi]`
/// flux torus for a single ground-state sector `(kx0, ky0)` on the `3 x 4` (`N_e = 4`) torus.
/// Because `N_e = 4`: `Phi_x -> Phi_x + 6 pi` wraps every `m_x -> m_x + 3 = m_x (mod 3)` trivially,
/// while `Phi_y -> Phi_y + 2 pi` shifts `m_y -> m_y + 1 (mod 4)` (preserving `K_y mod 4`).
fn compute_many_body_fhs_chern_3x4(
    v1: f64,
    m_stagger: f64,
    n_fx: usize,
    n_fy: usize,
    kx0: usize,
    ky0: usize,
) -> f64 {
    let nx = 3usize;
    let ny = 4usize;
    let ns = nx * ny;
    let sectors = build_fock_sectors(nx, ny, 4);
    let basis = &sectors[kx0 * ny + ky0];
    let dim = basis.len();

    let mut mask_to_idx: BTreeMap<u32, usize> = BTreeMap::new();
    for (i, &m) in basis.iter().enumerate() {
        mask_to_idx.insert(m, i);
    }

    // Precompute the y-shift permutation S_y: m_y -> (m_y + 1) mod ny on Fock states, with fermionic sign.
    let mut sy_perm = vec![(0usize, 1.0f64); dim];
    let mut sy_orb = [0usize; 12];
    for m in 0..ns {
        let mx = m / ny;
        let my = m % ny;
        sy_orb[m] = mx * ny + ((my + 1) % ny);
    }
    for (idx, &mask) in basis.iter().enumerate() {
        let mut shifted = [0usize; 4];
        let mut k = 0usize;
        let mut tmp = mask;
        while tmp != 0 {
            let b = tmp.trailing_zeros() as usize;
            shifted[k] = sy_orb[b];
            k += 1;
            tmp &= tmp - 1;
        }
        // Count inversions to sort `shifted` ascending
        let mut inv = 0usize;
        for a in 0..4 {
            for b in (a + 1)..4 {
                if shifted[a] > shifted[b] {
                    inv += 1;
                }
            }
        }
        let mut new_mask = 0u32;
        for &o in &shifted {
            new_mask |= 1u32 << o;
        }
        let target_idx = mask_to_idx[&new_mask];
        let sgn = if inv % 2 == 0 { 1.0 } else { -1.0 };
        sy_perm[idx] = (target_idx, sgn);
    }

    let mut gs_vecs: Vec<Vec<Complex64>> = Vec::with_capacity(n_fx * n_fy);
    let mut bloch_grid: Vec<Vec<[Complex64; 2]>> = Vec::with_capacity(n_fx * n_fy);
    for ix in 0..n_fx {
        let phi_x = 6.0 * PI * (ix as f64) / (n_fx as f64);
        for iy in 0..n_fy {
            let phi_y = 2.0 * PI * (iy as f64) / (n_fy as f64);
            let (h_mat, bloch_u) =
                build_projected_sector_hamiltonian(nx, ny, v1, m_stagger, phi_x, phi_y, basis);
            let (_, vecs) = hermitian_eigen_sorted(dim, &h_mat);
            let mut g0 = Vec::with_capacity(dim);
            for r in 0..dim {
                g0.push(vecs[r * dim]);
            }
            gs_vecs.push(g0);
            bloch_grid.push(bloch_u);
        }
    }

    let dot2 = |a: [Complex64; 2], b: [Complex64; 2]| a[0].conj() * b[0] + a[1].conj() * b[1];

    // Overlap <Psi(ix1, iy1) | Psi(ix2, iy2)> with exact periodic-gauge boundary wrap when wrap_y = true.
    // When wrap_y = true, state 2 is at phi_y = 2 pi, related to (ix2, 0) via S_y!
    let overlap = |ix1: usize, iy1: usize, ix2: usize, iy2: usize, wrap_y: bool| -> Complex64 {
        let g1 = &gs_vecs[ix1 * n_fy + iy1];
        let u1 = &bloch_grid[ix1 * n_fy + iy1];
        let g2 = &gs_vecs[ix2 * n_fy + iy2];
        let u2 = &bloch_grid[ix2 * n_fy + iy2];

        let mut orb_ov = [Complex64::ZERO; 12];
        for m in 0..ns {
            let m2 = if wrap_y { sy_orb[m] } else { m };
            orb_ov[m] = dot2(u1[m], u2[m2]);
        }
        let mut acc = Complex64::ZERO;
        for (idx, &mask) in basis.iter().enumerate() {
            let mut prod = Complex64::new(1.0, 0.0);
            let mut tmp = mask;
            while tmp != 0 {
                let b = tmp.trailing_zeros() as usize;
                prod *= orb_ov[b];
                tmp &= tmp - 1;
            }
            let (idx2, sgn) = if wrap_y { sy_perm[idx] } else { (idx, 1.0) };
            acc += g1[idx].conj() * g2[idx2] * prod * sgn;
        }
        acc
    };

    let mut total_flux = 0.0f64;
    for ix in 0..n_fx {
        let ix1 = (ix + 1) % n_fx;
        for iy in 0..n_fy {
            let wrap_y = iy + 1 == n_fy;
            let iy1 = (iy + 1) % n_fy;
            let u01 = overlap(ix, iy, ix1, iy, false);
            let u12 = overlap(ix1, iy, ix1, iy1, wrap_y);
            let u23 = overlap(ix1, iy1, ix, iy1, false);
            let u30 = overlap(ix, iy, ix, iy1, wrap_y).conj();
            let plaq = u01 * u12 * u23 * u30;
            total_flux += plaq.arg();
        }
    }
    total_flux / (2.0 * PI)
}

fn run_pillar1_fci(is_smoke: bool) -> FciPillarJson {
    let v1 = 1.0f64;
    let (sp_chern_topo, _bw, _gap, flatness_ratio) = single_particle_band_stats(0.0, 24);
    let (sp_chern_triv, _, _, _) = single_particle_band_stats(3.0, 24);

    let topo_3x4 = solve_full_fci_spectrum("checkerboard_fci_3x4_ne4", 3, 4, 4, v1, 0.0, sp_chern_topo);
    let triv_3x4 = solve_full_fci_spectrum("trivial_c0_control_3x4_ne4", 3, 4, 4, v1, 3.0, sp_chern_triv);

    let topo_3x5 = if is_smoke {
        None
    } else {
        Some(solve_full_fci_spectrum("checkerboard_fci_3x5_ne5", 3, 5, 5, v1, 0.0, sp_chern_topo))
    };

    // Determine ky0 of the 3-fold ground state multiplet on 3x4
    let ky0 = topo_3x4.ground_state_sectors[0][1];
    let sectors_3x4 = build_fock_sectors(3, 4, 4);

    // Flux threading Phi_x in [0, 6 pi]
    let n_steps_per_2pi = if is_smoke { 6usize } else { 12usize };
    let n_total = 3 * n_steps_per_2pi;
    let mut flow_rows = Vec::with_capacity(n_total + 1);
    let mut min_gap = f64::INFINITY;
    for step in 0..=n_total {
        let phi_x = 6.0 * PI * (step as f64) / (n_total as f64);
        let mut e_kx = [0.0f64; 3];
        let mut e_exc = f64::INFINITY;
        for kx in 0..3 {
            let basis = &sectors_3x4[kx * 4 + ky0];
            let (h_mat, _) = build_projected_sector_hamiltonian(3, 4, v1, 0.0, phi_x, 0.0, basis);
            let (vals, _) = hermitian_eigen_sorted(basis.len(), &h_mat);
            e_kx[kx] = vals[0];
            e_exc = e_exc.min(vals[1]);
        }
        // Also check other ky sectors for lowest excitation at key points
        for ky in 0..4 {
            if ky == ky0 {
                continue;
            }
            for kx in 0..3 {
                let basis = &sectors_3x4[kx * 4 + ky];
                let (h_mat, _) =
                    build_projected_sector_hamiltonian(3, 4, v1, 0.0, phi_x, 0.0, basis);
                let (vals, _) = hermitian_eigen_sorted(basis.len(), &h_mat);
                e_exc = e_exc.min(vals[0]);
            }
        }
        let top_gs = e_kx[0].max(e_kx[1]).max(e_kx[2]);
        let gap = e_exc - top_gs;
        min_gap = min_gap.min(gap);
        flow_rows.push(FciFluxPointJson {
            phi_x_over_pi: 6.0 * (step as f64) / (n_total as f64),
            e_kx0: e_kx[0],
            e_kx1: e_kx[1],
            e_kx2: e_kx[2],
            e_first_excited: e_exc,
            many_body_gap: gap,
        });
    }

    // Verify 2 pi cyclic shift of the 3 ground states (e.g. K_x -> K_x + 1 mod 3) and 6 pi return
    let mut shift_2pi_err = 0.0f64;
    for s in 0..=(2 * n_steps_per_2pi) {
        let r0 = &flow_rows[s];
        let r1 = &flow_rows[s + n_steps_per_2pi];
        // Either kx0(phi+2pi) == kx1(phi) or kx2(phi) depending on sign of flux convention; check cyclic match
        let err_fwd = (r1.e_kx0 - r0.e_kx1)
            .abs()
            .max((r1.e_kx1 - r0.e_kx2).abs())
            .max((r1.e_kx2 - r0.e_kx0).abs());
        let err_bwd = (r1.e_kx0 - r0.e_kx2)
            .abs()
            .max((r1.e_kx1 - r0.e_kx0).abs())
            .max((r1.e_kx2 - r0.e_kx1).abs());
        shift_2pi_err = shift_2pi_err.max(err_fwd.min(err_bwd));
    }
    let first = &flow_rows[0];
    let last = &flow_rows[n_total];
    let return_6pi_err = (last.e_kx0 - first.e_kx0)
        .abs()
        .max((last.e_kx1 - first.e_kx1).abs())
        .max((last.e_kx2 - first.e_kx2).abs());

    // Gauge-invariant many-body FHS Chern number on [0, 6 pi] x [0, 2 pi]
    let (n_fx, n_fy) = if is_smoke { (6usize, 4usize) } else { (9usize, 6usize) };
    let mb_chern_topo = compute_many_body_fhs_chern_3x4(v1, 0.0, n_fx, n_fy, 0, ky0);
    let mb_chern_triv = compute_many_body_fhs_chern_3x4(v1, 3.0, 6, 4, 0, ky0);
    let mb_chern_per_state = mb_chern_topo / 3.0;
    let mb_quant_err = (mb_chern_topo.abs() - 1.0).abs();

    // Exact 3x3 modular S, T, C, Verlinde fusion & anyon braiding check
    let omega = Complex64::new(-0.5, 0.5 * 3.0f64.sqrt());
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let mut s_mat = [[Complex64::ZERO; 3]; 3];
    let mut t_mat = [[Complex64::ZERO; 3]; 3];
    let mut c_mat = [[Complex64::ZERO; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            s_mat[a][b] = Complex64::new(inv_s3, 0.0) * omega.powu((a * b) as u32);
            t_mat[a][b] = if a == b {
                if a == 0 { Complex64::new(1.0, 0.0) } else { omega }
            } else {
                Complex64::ZERO
            };
            c_mat[a][b] = if (a + b) % 3 == 0 {
                Complex64::new(1.0, 0.0)
            } else {
                Complex64::ZERO
            };
        }
    }
    let mat_mul3 = |x: &[[Complex64; 3]; 3], y: &[[Complex64; 3]; 3]| -> [[Complex64; 3]; 3] {
        let mut out = [[Complex64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = Complex64::ZERO;
                for k in 0..3 {
                    acc += x[i][k] * y[k][j];
                }
                out[i][j] = acc;
            }
        }
        out
    };
    let mut s_dag = [[Complex64::ZERO; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            s_dag[i][j] = s_mat[j][i].conj();
        }
    }
    let s_sd = mat_mul3(&s_mat, &s_dag);
    let s2 = mat_mul3(&s_mat, &s_mat);
    let st = mat_mul3(&s_mat, &t_mat);
    let st3 = mat_mul3(&mat_mul3(&st, &st), &st);

    let mut unit_err = 0.0f64;
    let mut s2_err = 0.0f64;
    let mut st3_err = 0.0f64;
    for i in 0..3 {
        for j in 0..3 {
            let id = if i == j { Complex64::new(1.0, 0.0) } else { Complex64::ZERO };
            unit_err += (s_sd[i][j] - id).norm_sqr();
            s2_err += (s2[i][j] - c_mat[i][j]).norm_sqr();
            st3_err += (st3[i][j] - Complex64::i() * c_mat[i][j]).norm_sqr();
        }
    }
    let mut verlinde_err = 0.0f64;
    for a in 0..3 {
        for b in 0..3 {
            for c in 0..3 {
                let mut acc = Complex64::ZERO;
                for d in 0..3 {
                    acc += s_mat[a][d] * s_mat[b][d] * s_mat[c][d].conj() / s_mat[0][d];
                }
                let target = if (a + b) % 3 == c { 1.0 } else { 0.0 };
                verlinde_err = verlinde_err.max((acc - Complex64::new(target, 0.0)).norm());
            }
        }
    }
    let r_ex = -omega * omega; // e^{i pi / 3}
    let double_braid = r_ex * r_ex; // e^{2 pi i / 3} = omega
    let three_qh_err = (r_ex * r_ex * r_ex + Complex64::new(1.0, 0.0)).norm();

    FciPillarJson {
        single_particle_topological_chern: sp_chern_topo,
        single_particle_band_flatness_ratio: flatness_ratio,
        single_particle_trivial_chern: sp_chern_triv,
        topological_3x4_spectrum: topo_3x4,
        topological_3x5_spectrum: topo_3x5,
        trivial_c0_control_3x4: triv_3x4,
        flux_threading_6pi: flow_rows,
        flux_2pi_cyclic_shift_max_err: shift_2pi_err,
        flux_6pi_return_max_err: return_6pi_err,
        min_gap_along_6pi_flow: min_gap,
        many_body_chern_grid: [n_fx, n_fy],
        many_body_chern_total_topological: mb_chern_topo,
        many_body_chern_per_state: mb_chern_per_state,
        many_body_chern_quantization_err: mb_quant_err,
        many_body_chern_trivial_control: mb_chern_triv,
        modular_s_unitarity_err: unit_err.sqrt(),
        modular_s2_minus_c_err: s2_err.sqrt(),
        modular_st_cube_minus_ic_err: st3_err.sqrt(),
        verlinde_fusion_max_err: verlinde_err,
        anyon_exchange_phase_over_pi: r_ex.arg() / PI,
        anyon_double_braid_phase_over_pi: double_braid.arg() / PI,
        three_quasiholes_fermion_sign_err: three_qh_err,
    }
}

// =================================================================================================
// SECTION 2: PILLAR 2 — LIVE 3D D_4-PROJECTED vs FCC vs Z^3 GAMOW COULOMB-BARRIER TUNNELING
// =================================================================================================

#[derive(Clone, Copy, Debug)]
enum LatticeStencil3D {
    CubicZ3,
    Fcc12,
    D4Projected18,
}

impl LatticeStencil3D {
    fn offsets(&self) -> Vec<([isize; 3], f64)> {
        let axial = [
            [1, 0, 0], [-1, 0, 0],
            [0, 1, 0], [0, -1, 0],
            [0, 0, 1], [0, 0, -1],
        ];
        let fcc = [
            [1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0],
            [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
            [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1],
        ];
        match self {
            // -Delta psi = sum w_r (psi(x) - psi(x+r))
            // Cubic: sum (r.k)^2 = 2 |k|^2 -> weight 1.0 gives |k|^2 - (1/12) sum k_i^4
            LatticeStencil3D::CubicZ3 => axial.iter().map(|&d| (d, 1.0)).collect(),
            // FCC-12: sum (r.k)^2 = 8 |k|^2 -> weight 0.25 gives |k|^2 - (1/8)|k|^4 + (1/24) sum k_i^4 (2x anisotropy cut vs Z^3's 1/12)
            LatticeStencil3D::Fcc12 => fcc.iter().map(|&d| (d, 0.25)).collect(),
            // D_4 3D projection (k_4=0): sum_{D4} (r.k)^2 = 12 |k|^2, sum (r.k)^4 = 12 |k|^4 (ZERO O(a^2) anisotropy!)
            // 12 FCC edges at weight 1/6, 6 axial edges (multiplicity 2 from w=+-1) at weight 2/6 = 1/3
            // Check: (1/6)*8 + (1/3)*2 = 4/3 + 2/3 = 2 -> divides by 2 in 1 - cos(r.k) = (r.k)^2/2 -> exact |k|^2!
            LatticeStencil3D::D4Projected18 => {
                let mut out = Vec::with_capacity(18);
                for &d in &fcc {
                    out.push((d, 1.0 / 6.0));
                }
                for &d in &axial {
                    out.push((d, 1.0 / 3.0));
                }
                out
            }
        }
    }
}

struct Grid3DSolution {
    psi: Vec<Complex64>,
    j_out: f64,
    j_in: f64,
    j_abs_all: f64,
    barrier_norm2: f64,
    residual: f64,
    iters: usize,
}

/// Solves the 3D stationary outgoing-CAP Schrödinger Coulomb-barrier scattering problem:
///   `(-Delta_stencil + V(r) - i W_cap(r) - E) psi(r) = s(r)`
/// on `[-half..half]^3` using Jacobi-preconditioned BiCGSTAB.
fn solve_3d_gamow_scattering(
    half: usize,
    stencil: LatticeStencil3D,
    z_coulomb: f64,
    r0_well: f64,
    energy: f64,
    delta_v_barrier: f64,
    w_cap_max: f64,
) -> Grid3DSolution {
    let side = 2 * half + 1;
    let n_tot = side * side * side;
    let offsets = stencil.offsets();
    let diag_lap: f64 = offsets.iter().map(|&(_, w)| w).sum();
    let r_cap_start = (half as f64) - 4.0;
    let r_cap_span = (half as f64) - r_cap_start;
    let r_tp = if z_coulomb > 0.0 && energy > 0.0 {
        z_coulomb / energy
    } else {
        r0_well
    };

    let idx3 = |x: usize, y: usize, z: usize| -> usize { (x * side + y) * side + z };
    let mut diag = vec![Complex64::ZERO; n_tot];
    let mut w_cap = vec![0.0f64; n_tot];
    let mut in_barrier = vec![false; n_tot];
    let mut rhs = vec![Complex64::ZERO; n_tot];

    // Solve pure 3D sub-barrier Gamow scattering without inner-well Fabry-Perot resonances:
    // inside r <= r0_well, use V(r) = 0 with matched outgoing-impedance damping w_in_well = 1.5 * sqrt(E)
    // so the nuclear well emits a clean outgoing s-wave into the Coulomb barrier V(r) = Z / r (r > r0_well).
    let w_in_well = 1.5 * energy.sqrt();
    for ix in 0..side {
        let dx = (ix as isize - half as isize) as f64;
        for iy in 0..side {
            let dy = (iy as isize - half as isize) as f64;
            for iz in 0..side {
                let dz = (iz as isize - half as isize) as f64;
                let r = (dx * dx + dy * dy + dz * dz).sqrt();
                let id = idx3(ix, iy, iz);
                let mut v = if r <= r0_well {
                    0.0
                } else {
                    z_coulomb / r
                };
                if r > r0_well && r < r_tp {
                    in_barrier[id] = true;
                    v += delta_v_barrier;
                }
                let wc_outer = if r > r_cap_start {
                    let s = ((r - r_cap_start) / r_cap_span).min(1.5);
                    w_cap_max * s * s
                } else {
                    0.0
                };
                let wc_inner = if r > 0.0 && r <= r0_well { w_in_well } else { 0.0 };
                w_cap[id] = wc_outer;
                diag[id] = Complex64::new(diag_lap + v - energy, -(wc_outer + wc_inner));
            }
        }
    }
    let center = idx3(half, half, half);
    rhs[center] = Complex64::new(1.0, 0.0);

    let inv_diag: Vec<Complex64> = diag.iter().map(|&d| Complex64::new(1.0, 0.0) / d).collect();

    // Sparse operator application y = A x
    let apply_a = |x: &[Complex64], y: &mut [Complex64]| {
        for ix in 0..side {
            let xi = ix as isize;
            for iy in 0..side {
                let yi = iy as isize;
                for iz in 0..side {
                    let zi = iz as isize;
                    let id = (ix * side + iy) * side + iz;
                    let mut acc = diag[id] * x[id];
                    for &(d, w) in &offsets {
                        let nx = xi + d[0];
                        let ny = yi + d[1];
                        let nz = zi + d[2];
                        if nx >= 0
                            && (nx as usize) < side
                            && ny >= 0
                            && (ny as usize) < side
                            && nz >= 0
                            && (nz as usize) < side
                        {
                            let nid = ((nx as usize) * side + (ny as usize)) * side + (nz as usize);
                            acc -= x[nid] * w;
                        }
                    }
                    y[id] = acc;
                }
            }
        }
    };

    let dot_c = |a: &[Complex64], b: &[Complex64]| -> Complex64 {
        let mut s = Complex64::ZERO;
        for i in 0..a.len() {
            s += a[i].conj() * b[i];
        }
        s
    };
    let norm2 = |a: &[Complex64]| -> f64 { a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt() };

    // Right Jacobi-preconditioned BiCGSTAB
    let mut x = vec![Complex64::ZERO; n_tot];
    let mut r = rhs.clone();
    let r_hat = rhs.clone();
    let mut p = vec![Complex64::ZERO; n_tot];
    let mut v = vec![Complex64::ZERO; n_tot];
    let mut y_tmp = vec![Complex64::ZERO; n_tot];
    let mut s_vec = vec![Complex64::ZERO; n_tot];
    let mut z_tmp = vec![Complex64::ZERO; n_tot];
    let mut t_vec = vec![Complex64::ZERO; n_tot];

    let mut rho_prev = Complex64::new(1.0, 0.0);
    let mut alpha = Complex64::new(1.0, 0.0);
    let mut omega = Complex64::new(1.0, 0.0);
    let b_norm = norm2(&rhs);
    let tol = 1e-10;
    let max_iters = 400usize;
    let mut final_res = b_norm;
    let mut used_iters = 0usize;

    for it in 1..=max_iters {
        used_iters = it;
        let rho = dot_c(&r_hat, &r);
        if rho.norm() < 1e-30 {
            break;
        }
        let beta = (rho / rho_prev) * (alpha / omega);
        for i in 0..n_tot {
            p[i] = r[i] + beta * (p[i] - omega * v[i]);
            y_tmp[i] = inv_diag[i] * p[i];
        }
        apply_a(&y_tmp, &mut v);
        let denom = dot_c(&r_hat, &v);
        if denom.norm() < 1e-30 {
            break;
        }
        alpha = rho / denom;
        for i in 0..n_tot {
            s_vec[i] = r[i] - alpha * v[i];
        }
        let s_norm = norm2(&s_vec);
        if s_norm / b_norm < tol {
            for i in 0..n_tot {
                x[i] += alpha * y_tmp[i];
            }
            final_res = s_norm / b_norm;
            break;
        }
        for i in 0..n_tot {
            z_tmp[i] = inv_diag[i] * s_vec[i];
        }
        apply_a(&z_tmp, &mut t_vec);
        let tt = dot_c(&t_vec, &t_vec);
        if tt.norm() < 1e-30 {
            break;
        }
        omega = dot_c(&t_vec, &s_vec) / tt;
        for i in 0..n_tot {
            x[i] += alpha * y_tmp[i] + omega * z_tmp[i];
            r[i] = s_vec[i] - omega * t_vec[i];
        }
        final_res = norm2(&r) / b_norm;
        if final_res < tol {
            break;
        }
        rho_prev = rho;
    }

    // Exact continuity theorem: J_total_abs = 2 sum (W_outer + W_inner) |psi|^2 == J_in = 2 Im(psi(0))
    let mut j_out = 0.0f64;
    let mut j_abs_all = 0.0f64;
    let mut barrier_norm2 = 0.0f64;
    for i in 0..n_tot {
        let p2 = x[i].norm_sqr();
        j_out += 2.0 * w_cap[i] * p2;
        j_abs_all += 2.0 * (-diag[i].im) * p2;
        if in_barrier[i] {
            barrier_norm2 += p2;
        }
    }
    let j_in = 2.0 * x[center].im;
    Grid3DSolution {
        psi: x,
        j_out,
        j_in,
        j_abs_all,
        barrier_norm2,
        residual: final_res,
        iters: used_iters,
    }
}

#[derive(Serialize, Clone, Debug)]
struct GamowEnergyRowJson {
    energy: f64,
    inv_sqrt_energy: f64,
    turning_radius: f64,
    transmission_d4: f64,
    neg_ln_t_d4: f64,
    transmission_fcc12: f64,
    transmission_z3: f64,
    larmor_time_d4: f64,
    dwell_time_d4: f64,
    solver_residual_d4: f64,
    solver_iters_d4: usize,
    flux_continuity_rel_err_d4: f64,
}

#[derive(Serialize, Clone, Debug)]
struct GamowAnisotropyRowJson {
    energy: f64,
    probe_radius: f64,
    site_axis: [isize; 3],
    site_diag: [isize; 3],
    anisotropy_z3_rel: f64,
    anisotropy_fcc12_rel: f64,
    anisotropy_d4_rel: f64,
    d4_vs_z3_suppression_factor: f64,
}

#[derive(Serialize, Clone, Debug)]
struct GamowPillarJson {
    grid_half_width: usize,
    grid_side: usize,
    grid_total_sites: usize,
    z_coulomb: f64,
    r0_well: f64,
    energy_scan: Vec<GamowEnergyRowJson>,
    wkb_gamow_fit_r2_d4: f64,
    wkb_gamow_fit_slope_d4: f64,
    wkb_gamow_fit_r2_z3: f64,
    analytic_gamow_pi_z_scale: f64,
    directional_anisotropy: Vec<GamowAnisotropyRowJson>,
    mean_anisotropy_z3: f64,
    mean_anisotropy_fcc12: f64,
    mean_anisotropy_d4: f64,
    d4_suppresses_anisotropy_vs_z3: bool,
    fcc12_suppresses_anisotropy_vs_z3: bool,
    d4_suppresses_anisotropy_vs_fcc12: bool,
}

fn run_pillar2_gamow(is_smoke: bool) -> GamowPillarJson {
    let half = if is_smoke { 11usize } else { 13usize };
    let side = 2 * half + 1;
    let z_coulomb = 10.0f64;
    let r0_well = 1.6f64;
    let w_cap_max = 1.0f64;
    let energies = [1.65f64, 2.00, 2.40, 2.90, 3.50];
    let idx3 = |dx: isize, dy: isize, dz: isize| -> usize {
        let x = (dx + half as isize) as usize;
        let y = (dy + half as isize) as usize;
        let z = (dz + half as isize) as usize;
        (x * side + y) * side + z
    };

    // Exact even-parity Pythagorean quadruplets (x + y + z even so ALL three stencils including FCC-12 hit both sites!):
    //   r = 6.0: (6, 0, 0) vs (4, 4, 2)  [6^2 = 36 = 4^2 + 4^2 + 2^2]
    //   r = 10.0: (10, 0, 0) vs (8, 6, 0) [10^2 = 100 = 8^2 + 6^2 + 0^2]
    let probe_pairs: Vec<(f64, [isize; 3], [isize; 3])> = if is_smoke {
        vec![(6.0, [6, 0, 0], [4, 4, 2])]
    } else {
        vec![(6.0, [6, 0, 0], [4, 4, 2]), (10.0, [10, 0, 0], [8, 6, 0])]
    };

    let mut energy_rows = Vec::with_capacity(energies.len());
    let mut aniso_rows = Vec::new();
    let mut inv_se = Vec::with_capacity(energies.len());
    let mut nlnt_d4 = Vec::with_capacity(energies.len());
    let mut nlnt_z3 = Vec::with_capacity(energies.len());

    for &e in &energies {
        let free_d4 = solve_3d_gamow_scattering(half, LatticeStencil3D::D4Projected18, 0.0, r0_well, e, 0.0, w_cap_max);
        let free_fcc = solve_3d_gamow_scattering(half, LatticeStencil3D::Fcc12, 0.0, r0_well, e, 0.0, w_cap_max);
        let free_z3 = solve_3d_gamow_scattering(half, LatticeStencil3D::CubicZ3, 0.0, r0_well, e, 0.0, w_cap_max);

        let sol_d4 = solve_3d_gamow_scattering(half, LatticeStencil3D::D4Projected18, z_coulomb, r0_well, e, 0.0, w_cap_max);
        let sol_fcc = solve_3d_gamow_scattering(half, LatticeStencil3D::Fcc12, z_coulomb, r0_well, e, 0.0, w_cap_max);
        let sol_z3 = solve_3d_gamow_scattering(half, LatticeStencil3D::CubicZ3, z_coulomb, r0_well, e, 0.0, w_cap_max);

        // Larmor-clock barrier time tau_L = -(1/2) d(ln T)/dV_barrier via central finite difference
        let dv = 0.02f64;
        let sol_plus = solve_3d_gamow_scattering(half, LatticeStencil3D::D4Projected18, z_coulomb, r0_well, e, dv, w_cap_max);
        let sol_minus = solve_3d_gamow_scattering(half, LatticeStencil3D::D4Projected18, z_coulomb, r0_well, e, -dv, w_cap_max);
        let t_plus = sol_plus.j_out / free_d4.j_out;
        let t_minus = sol_minus.j_out / free_d4.j_out;
        let tau_larmor = -0.5 * (t_plus.ln() - t_minus.ln()) / (2.0 * dv);

        let t_d4 = sol_d4.j_out / free_d4.j_out;
        let t_fcc = sol_fcc.j_out / free_fcc.j_out;
        let t_z3 = sol_z3.j_out / free_z3.j_out;
        let tau_dwell = sol_d4.barrier_norm2 / sol_d4.j_in.max(1e-30);
        let cont_err = (sol_d4.j_in - sol_d4.j_abs_all).abs() / sol_d4.j_in.abs().max(1e-30);

        inv_se.push(1.0 / e.sqrt());
        nlnt_d4.push(-t_d4.ln());
        nlnt_z3.push(-t_z3.ln());

        energy_rows.push(GamowEnergyRowJson {
            energy: e,
            inv_sqrt_energy: 1.0 / e.sqrt(),
            turning_radius: z_coulomb / e,
            transmission_d4: t_d4,
            neg_ln_t_d4: -t_d4.ln(),
            transmission_fcc12: t_fcc,
            transmission_z3: t_z3,
            larmor_time_d4: tau_larmor,
            dwell_time_d4: tau_dwell,
            solver_residual_d4: sol_d4.residual,
            solver_iters_d4: sol_d4.iters,
            flux_continuity_rel_err_d4: cont_err,
        });

        for &(r_probe, s_ax, s_dg) in &probe_pairs {
            let ia = idx3(s_ax[0], s_ax[1], s_ax[2]);
            let id = idx3(s_dg[0], s_dg[1], s_dg[2]);
            let rel_aniso = |psi: &[Complex64]| -> f64 {
                let p_ax = psi[ia].norm_sqr();
                let p_dg = psi[id].norm_sqr();
                let mean = 0.5 * (p_ax + p_dg);
                (p_ax - p_dg).abs() / mean.max(1e-30)
            };
            let az = rel_aniso(&sol_z3.psi);
            let af = rel_aniso(&sol_fcc.psi);
            let ad = rel_aniso(&sol_d4.psi);
            aniso_rows.push(GamowAnisotropyRowJson {
                energy: e,
                probe_radius: r_probe,
                site_axis: s_ax,
                site_diag: s_dg,
                anisotropy_z3_rel: az,
                anisotropy_fcc12_rel: af,
                anisotropy_d4_rel: ad,
                d4_vs_z3_suppression_factor: az / ad.max(1e-15),
            });
        }
    }

    let (_, slope_d4, r2_d4) = ols_fit(&inv_se, &nlnt_d4);
    let (_, _slope_z3, r2_z3) = ols_fit(&inv_se, &nlnt_z3);

    let m_z3 = aniso_rows.iter().map(|r| r.anisotropy_z3_rel).sum::<f64>() / (aniso_rows.len() as f64);
    let m_fcc = aniso_rows.iter().map(|r| r.anisotropy_fcc12_rel).sum::<f64>() / (aniso_rows.len() as f64);
    let m_d4 = aniso_rows.iter().map(|r| r.anisotropy_d4_rel).sum::<f64>() / (aniso_rows.len() as f64);

    GamowPillarJson {
        grid_half_width: half,
        grid_side: side,
        grid_total_sites: side * side * side,
        z_coulomb,
        r0_well,
        energy_scan: energy_rows,
        wkb_gamow_fit_r2_d4: r2_d4,
        wkb_gamow_fit_slope_d4: slope_d4,
        wkb_gamow_fit_r2_z3: r2_z3,
        analytic_gamow_pi_z_scale: PI * z_coulomb,
        directional_anisotropy: aniso_rows,
        mean_anisotropy_z3: m_z3,
        mean_anisotropy_fcc12: m_fcc,
        mean_anisotropy_d4: m_d4,
        d4_suppresses_anisotropy_vs_z3: m_d4 < m_z3,
        fcc12_suppresses_anisotropy_vs_z3: m_fcc < m_z3,
        d4_suppresses_anisotropy_vs_fcc12: m_d4 < m_fcc,
    }
}

// =================================================================================================
// SECTION 3: PILLAR 3 — {3,4,3,4} SPECTRAL RADIUS TWO-SIDED COLLATZ-WIELANDT / RAYLEIGH ENCLOSURE
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;
const CANON_MASK_OF_K: [u32; 4] = [0, 1, 1 | (1 << 4), 1 | (1 << 4) | (1 << 8)];
const CANON_BITS_OF_K: [[u8; 3]; 4] = [[0, 0, 0], [0, 0, 0], [0, 4, 0], [0, 4, 8]];
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;

const EXPECTED_BALL_SHELLS: [u64; 8] = [1, 24, 456, 8376, 153192, 2800344, 51187080, 935634552];

#[inline]
fn perm_mask(perm: &[u8; 24], mut mask: u32) -> u32 {
    let mut out = 0u32;
    while mask != 0 {
        let bit = mask.trailing_zeros() as usize;
        out |= 1u32 << perm[bit];
        mask &= mask - 1;
    }
    out
}

#[inline]
fn gcd_u128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

#[inline]
fn mul_u128_wide(a: u128, b: u128) -> (u128, u128) {
    let a_lo = a as u64 as u128;
    let a_hi = a >> 64;
    let b_lo = b as u64 as u128;
    let b_hi = b >> 64;
    let p0 = a_lo * b_lo;
    let p1 = a_lo * b_hi;
    let p2 = a_hi * b_lo;
    let p3 = a_hi * b_hi;
    let mid1 = (p0 >> 64) + (p1 as u64 as u128) + (p2 as u64 as u128);
    let lo = (p0 & 0xffff_ffff_ffff_ffffu128) | ((mid1 & 0xffff_ffff_ffff_ffffu128) << 64);
    let hi = p3 + (p1 >> 64) + (p2 >> 64) + (mid1 >> 64);
    (hi, lo)
}

#[inline]
fn rat_u128_gt(n1: u128, d1: u128, n2: u128, d2: u128) -> bool {
    mul_u128_wide(n1, d2) > mul_u128_wide(n2, d1)
}

struct Gamma24Ctx {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,
    wf4_mul: Vec<u16>,
    wf4_inv: Vec<u16>,
    cliques: Vec<u32>,
    csize: Vec<u8>,
    c2id: BTreeMap<u32, usize>,
    next_c: Vec<Vec<usize>>,
    canon_perms_by_cid: Vec<Vec<u16>>,
    stab_canon_k: [Vec<u16>; 4],
}

fn build_gamma24() -> Gamma24Ctx {
    let mut adj_mask = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            if dot4_i32(D4_ROOTS[a], D4_ROOTS[b]) == 1 {
                adj_mask[a] |= 1u32 << b;
            }
        }
    }
    let simple_roots: [[i32; 4]; 4] = [
        [0, 1, -1, 0],
        [0, 0, 1, -1],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
    ];
    let mut gens = Vec::with_capacity(4);
    for alpha in simple_roots {
        let aa = dot4_i32(alpha, alpha);
        let mut perm = [0u8; 24];
        for s in 0..24 {
            let v = D4_ROOTS[s];
            let two_va = 2 * dot4_i32(v, alpha);
            let mut img = [0i32; 4];
            for c in 0..4 {
                img[c] = v[c] - (two_va * alpha[c]) / aa;
            }
            perm[s] = D4_ROOTS.iter().position(|&o| o == img).unwrap() as u8;
        }
        gens.push(perm);
    }
    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }
    let mut wf4 = vec![id];
    let mut p2i: BTreeMap<[u8; 24], u16> = BTreeMap::new();
    p2i.insert(id, 0);
    let mut head = 0usize;
    while head < wf4.len() {
        let cur = wf4[head];
        head += 1;
        for g in &gens {
            let mut nxt = [0u8; 24];
            for i in 0..24 {
                nxt[i] = g[cur[i] as usize];
            }
            if !p2i.contains_key(&nxt) {
                let idx = wf4.len() as u16;
                p2i.insert(nxt, idx);
                wf4.push(nxt);
            }
        }
    }
    assert_eq!(wf4.len(), 1152);
    let mut wf4_mul = vec![0u16; 1152 * 1152];
    let mut wf4_inv = vec![0u16; 1152];
    for p in 0..1152 {
        for q in 0..1152 {
            let mut prod = [0u8; 24];
            for i in 0..24 {
                prod[i] = wf4[p][wf4[q][i] as usize];
            }
            let idx = p2i[&prod];
            wf4_mul[p * 1152 + q] = idx;
            if idx == 0 {
                wf4_inv[p] = q as u16;
            }
        }
    }

    let mut cliques = vec![0u32];
    let mut csize = vec![0u8];
    let mut c2id = BTreeMap::new();
    c2id.insert(0, 0usize);
    for a in 0..24 {
        let m = 1u32 << a;
        c2id.insert(m, cliques.len());
        cliques.push(m);
        csize.push(1);
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 != 0 {
                let m = (1u32 << a) | (1u32 << b);
                c2id.insert(m, cliques.len());
                cliques.push(m);
                csize.push(2);
            }
        }
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 == 0 {
                continue;
            }
            for c in (b + 1)..24 {
                if ((adj_mask[a] >> c) & 1 != 0) && ((adj_mask[b] >> c) & 1 != 0) {
                    let m = (1u32 << a) | (1u32 << b) | (1u32 << c);
                    c2id.insert(m, cliques.len());
                    cliques.push(m);
                    csize.push(3);
                }
            }
        }
    }
    assert_eq!(cliques.len(), N_C);

    let mut next_c = vec![Vec::new(); N_C];
    for i in 1..N_C {
        let c = cliques[i];
        let mut comm = ALL24;
        let mut cm = c;
        while cm != 0 {
            let a = cm.trailing_zeros() as usize;
            comm &= adj_mask[a];
            cm &= cm - 1;
        }
        let f = ALL24 & !(c | comm);
        for j in 1..N_C {
            if (cliques[j] & f) == cliques[j] {
                next_c[i].push(j);
            }
        }
    }

    let mut stab_canon_k: [Vec<u16>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    for pi in 0..1152u16 {
        stab_canon_k[0].push(pi);
        for k in 1..=3 {
            if perm_mask(&wf4[pi as usize], CANON_MASK_OF_K[k]) == CANON_MASK_OF_K[k] {
                stab_canon_k[k].push(pi);
            }
        }
    }
    let mut canon_perms_by_cid = vec![Vec::new(); N_C];
    for cid in 1..N_C {
        let tgt = CANON_MASK_OF_K[csize[cid] as usize];
        for pi in 0..1152u16 {
            if perm_mask(&wf4[pi as usize], cliques[cid]) == tgt {
                canon_perms_by_cid[cid].push(pi);
            }
        }
    }

    Gamma24Ctx {
        adj_mask,
        wf4,
        wf4_mul,
        wf4_inv,
        cliques,
        csize,
        c2id,
        next_c,
        canon_perms_by_cid,
        stab_canon_k,
    }
}

struct SuffixAut {
    depth: usize,
    n_states: usize,
    k: Vec<u8>,
    step_v_slot: Vec<u32>,
    step_perm: Vec<u16>,
    aut_row: Vec<i32>,
    min_coset_tbl: Vec<u16>,
    nontriv_aut: Vec<Vec<u16>>,
}

impl SuffixAut {
    #[inline]
    fn min_coset(&self, id: u32, p: u16) -> u16 {
        let r = self.aut_row[id as usize];
        if r < 0 {
            p
        } else {
            self.min_coset_tbl[(r as usize) * 1152 + p as usize]
        }
    }
    #[inline]
    fn aut_group(&self, id: usize) -> &[u16] {
        let r = self.aut_row[id];
        if r < 0 {
            &[0u16]
        } else {
            &self.nontriv_aut[r as usize]
        }
    }
}

fn build_s1(ctx: &Gamma24Ctx) -> SuffixAut {
    let mut step_v_slot = vec![u32::MAX; 4 * 24];
    let mut step_perm = vec![0u16; 4 * 24];
    for u in 0..4usize {
        let c0 = CANON_MASK_OF_K[u];
        for b in 0..24 {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let nc0 = (1u32 << b) | (c0 & ctx.adj_mask[b]);
            let nk = nc0.count_ones() as usize;
            let bp = ctx.canon_perms_by_cid[ctx.c2id[&nc0]][0];
            let ib = ctx.wf4[bp as usize][b];
            let slot = (0..nk).find(|&i| CANON_BITS_OF_K[nk][i] == ib).unwrap() as u32;
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | (nk as u32);
            step_perm[u * 24 + b] = bp;
        }
    }
    let nontriv: Vec<Vec<u16>> = (0..4).map(|u| ctx.stab_canon_k[u].clone()).collect();
    let mut tbl = vec![0u16; 4 * 1152];
    for u in 0..4 {
        for p in 0..1152 {
            let mut mn = 1152u16;
            for &h in &nontriv[u] {
                mn = mn.min(ctx.wf4_mul[(h as usize) * 1152 + p]);
            }
            tbl[u * 1152 + p] = mn;
        }
    }
    SuffixAut {
        depth: 1,
        n_states: 4,
        k: vec![0, 1, 2, 3],
        step_v_slot,
        step_perm,
        aut_row: vec![0, 1, 2, 3],
        min_coset_tbl: tbl,
        nontriv_aut: nontriv,
    }
}

fn expand_suffix(ctx: &Gamma24Ctx, prev: &SuffixAut) -> SuffixAut {
    let mut k_arr = vec![0u8];
    let mut self_id = vec![0u32];
    let mut self_p = vec![0u16];
    let mut down_id = vec![0u32; 3];
    let mut down_p = vec![0u16; 3];
    let mut step_v_slot = vec![u32::MAX; 24];
    let mut step_perm = vec![0u16; 24];
    let mut key2id: BTreeMap<(u8, [u32; 3], [u16; 3]), u32> = BTreeMap::new();
    key2id.insert((0, [0, 0, 0], [0, 0, 0]), 0);

    let mut head = 0usize;
    while head < k_arr.len() {
        let u = head;
        head += 1;
        let ku = k_arr[u] as usize;
        let c0 = CANON_MASK_OF_K[ku];
        let s_id = self_id[u];
        let s_p = self_p[u];
        for b in 0..24 {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let adj_b = ctx.adj_mask[b];
            let nc0 = (1u32 << b) | (c0 & adj_b);
            let mut tmp_a = [0u8; 3];
            let mut tmp_id = [0u32; 3];
            let mut tmp_p = [0u16; 3];
            tmp_a[0] = b as u8;
            tmp_id[0] = s_id;
            tmp_p[0] = s_p;
            let mut nk = 1usize;
            for i in 0..ku {
                let a = CANON_BITS_OF_K[ku][i] as usize;
                if (adj_b & (1u32 << a)) == 0 {
                    continue;
                }
                let aid = down_id[u * 3 + i];
                let ap = down_p[u * 3 + i];
                let bl = ctx.wf4[ap as usize][b] as usize;
                let si = (aid as usize) * 24 + bl;
                let nid = prev.step_v_slot[si] & STEP_V_MASK;
                let q = prev.step_perm[si];
                let comp = ctx.wf4_mul[(q as usize) * 1152 + ap as usize];
                tmp_a[nk] = a as u8;
                tmp_id[nk] = nid;
                tmp_p[nk] = prev.min_coset(nid, comp);
                nk += 1;
            }
            let cid = ctx.c2id[&nc0];
            let mut best_p = 0u16;
            let mut b_id = [u32::MAX; 3];
            let mut b_pp = [u16::MAX; 3];
            let mut has = false;
            for &g in &ctx.canon_perms_by_cid[cid] {
                let ga = &ctx.wf4[g as usize];
                let gi = ctx.wf4_inv[g as usize] as usize;
                let mut ca = [0u8; 3];
                let mut cid_a = [0u32; 3];
                let mut cp = [0u16; 3];
                for i in 0..nk {
                    ca[i] = ga[tmp_a[i] as usize];
                    cid_a[i] = tmp_id[i];
                    cp[i] = prev.min_coset(
                        tmp_id[i],
                        ctx.wf4_mul[(tmp_p[i] as usize) * 1152 + gi],
                    );
                }
                if nk == 2 && ca[0] > ca[1] {
                    ca.swap(0, 1);
                    cid_a.swap(0, 1);
                    cp.swap(0, 1);
                } else if nk == 3 {
                    if ca[0] > ca[1] {
                        ca.swap(0, 1);
                        cid_a.swap(0, 1);
                        cp.swap(0, 1);
                    }
                    if ca[1] > ca[2] {
                        ca.swap(1, 2);
                        cid_a.swap(1, 2);
                        cp.swap(1, 2);
                    }
                    if ca[0] > ca[1] {
                        ca.swap(0, 1);
                        cid_a.swap(0, 1);
                        cp.swap(0, 1);
                    }
                }
                let mut key_id = [0u32; 3];
                let mut key_p = [0u16; 3];
                for i in 0..nk {
                    key_id[i] = cid_a[i];
                    key_p[i] = cp[i];
                }
                if !has || (key_id, key_p) < (b_id, b_pp) {
                    has = true;
                    best_p = g;
                    b_id = key_id;
                    b_pp = key_p;
                }
            }
            let ib = ctx.wf4[best_p as usize][b];
            let mut slot = 0u32;
            for i in 0..nk {
                if CANON_BITS_OF_K[nk][i] == ib {
                    slot = i as u32;
                    break;
                }
            }
            let v = *key2id.entry((nk as u8, b_id, b_pp)).or_insert_with(|| {
                let nv = k_arr.len() as u32;
                k_arr.push(nk as u8);
                let sid_u = self_id[u] as usize;
                let sp_u = self_p[u] as usize;
                let bls = ctx.wf4[sp_u][b] as usize;
                let nsid = prev.step_v_slot[sid_u * 24 + bls] & STEP_V_MASK;
                let qs = prev.step_perm[sid_u * 24 + bls] as usize;
                let c1 = ctx.wf4_mul[qs * 1152 + sp_u] as usize;
                let c2 = ctx.wf4_mul[c1 * 1152 + ctx.wf4_inv[best_p as usize] as usize];
                self_id.push(nsid);
                self_p.push(prev.min_coset(nsid, c2));
                down_id.extend_from_slice(&b_id);
                down_p.extend_from_slice(&b_pp);
                step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                step_perm.extend_from_slice(&[0u16; 24]);
                nv
            });
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | v;
            step_perm[u * 24 + b] = best_p;
        }
    }

    let n = k_arr.len();
    let mut aut_row = vec![-1i32; n];
    let mut nontriv: Vec<Vec<u16>> = vec![(0..1152u16).collect()];
    aut_row[0] = 0;
    for v in 1..n {
        let kv = k_arr[v] as usize;
        let mut aut = Vec::new();
        for &g in &ctx.stab_canon_k[kv] {
            let ga = &ctx.wf4[g as usize];
            let gi = ctx.wf4_inv[g as usize] as usize;
            let mut ok = true;
            for i in 0..kv {
                let x = ga[CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                if down_id[v * 3 + i] != down_id[v * 3 + j]
                    || prev.min_coset(
                        down_id[v * 3 + i],
                        ctx.wf4_mul[(down_p[v * 3 + i] as usize) * 1152 + gi],
                    ) != down_p[v * 3 + j]
                {
                    ok = false;
                    break;
                }
            }
            if ok {
                aut.push(g);
            }
        }
        if aut.len() > 1 {
            aut_row[v] = nontriv.len() as i32;
            nontriv.push(aut);
        }
    }
    let mut tbl = vec![0u16; nontriv.len() * 1152];
    for (r, aut) in nontriv.iter().enumerate() {
        for p in 0..1152 {
            let mut mn = 1152u16;
            for &h in aut {
                mn = mn.min(ctx.wf4_mul[(h as usize) * 1152 + p]);
            }
            tbl[r * 1152 + p] = mn;
        }
    }
    SuffixAut {
        depth: prev.depth + 1,
        n_states: n,
        k: k_arr,
        step_v_slot,
        step_perm,
        aut_row,
        min_coset_tbl: tbl,
        nontriv_aut: nontriv,
    }
}

#[derive(Serialize, Clone, Debug)]
struct SuffixUpperRowJson {
    depth: usize,
    n_states: usize,
    n_flags: usize,
    shell_check_r1_to_r7_passed: bool,
    upper_cert_f64: f64,
    upper_cert_num: String,
    upper_cert_den: String,
    uniform_weight_control_upper: f64,
}

fn solve_suffix_upper(ctx: &Gamma24Ctx, aut: &SuffixAut, n_iters: usize, q_cert: u64) -> SuffixUpperRowJson {
    let n = aut.n_states;
    let mut flag_id = vec![u32::MAX; n * 3];
    let mut owner = Vec::with_capacity(n * 2);
    let mut d_mult = Vec::with_capacity(n * 2);
    let mut b_off = vec![0u32; n + 1];
    let mut b_packed = Vec::with_capacity(n * 2);
    for v in 1..n {
        let kv = aut.k[v] as usize;
        let mut rep = [0u8, 1, 2];
        for &h in aut.aut_group(v) {
            for i in 0..kv {
                let x = ctx.wf4[h as usize][CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                let a = rep[i];
                let b = rep[j];
                let mn = a.min(b);
                let mx = a.max(b);
                for t in 0..kv {
                    if rep[t] == mx {
                        rep[t] = mn;
                    }
                }
            }
        }
        for i in 0..kv {
            if rep[i] as usize == i {
                let fid = owner.len() as u32;
                let mut m = 0u8;
                for j in 0..kv {
                    if rep[j] as usize == i {
                        flag_id[v * 3 + j] = fid;
                        m += 1;
                    }
                }
                owner.push(v as u32);
                d_mult.push(m);
                b_packed.push(((m as u32) << EDGE_MULT_SHIFT) | fid);
            }
        }
        b_off[v + 1] = b_packed.len() as u32;
    }
    let nf = owner.len();
    let mut a_off = vec![0u32; n + 1];
    let mut a_packed = Vec::with_capacity(n * 22);
    for u in 0..n {
        let mut tmp = [0u32; 24];
        let mut cnt = 0usize;
        for b in 0..24 {
            let sv = aut.step_v_slot[u * 24 + b];
            if sv != u32::MAX {
                tmp[cnt] = flag_id[((sv & STEP_V_MASK) as usize) * 3 + (sv >> STEP_SLOT_SHIFT) as usize];
                cnt += 1;
            }
        }
        tmp[..cnt].sort_unstable();
        let mut i = 0;
        while i < cnt {
            let f0 = tmp[i];
            let mut m = 1u32;
            while i + (m as usize) < cnt && tmp[i + (m as usize)] == f0 {
                m += 1;
            }
            a_packed.push((m << EDGE_MULT_SHIFT) | f0);
            i += m as usize;
        }
        a_off[u + 1] = a_packed.len() as u32;
    }

    // Verify exact Steinberg spherical shell counts r = 1..7 directly from transition table
    let mut cur = vec![0u64; n];
    cur[0] = 1;
    let mut nxt = vec![0u64; n];
    let mut shell_ok = true;
    for r in 1..=7 {
        nxt.fill(0);
        for u in 0..n {
            let nu = cur[u];
            if nu == 0 {
                continue;
            }
            for b in 0..24 {
                let sv = aut.step_v_slot[u * 24 + b];
                if sv != u32::MAX {
                    nxt[(sv & STEP_V_MASK) as usize] += nu;
                }
            }
        }
        let mut sum = 0u64;
        for v in 1..n {
            let kv = aut.k[v] as u64;
            if nxt[v] % kv != 0 {
                shell_ok = false;
                break;
            }
            nxt[v] /= kv;
            sum += nxt[v];
        }
        if sum != EXPECTED_BALL_SHELLS[r] {
            shell_ok = false;
            break;
        }
        std::mem::swap(&mut cur, &mut nxt);
    }

    // Transpose edges for dual optimization
    let mut c_counts = vec![0u32; nf];
    for v in 1..n {
        for i in a_off[v] as usize..a_off[v + 1] as usize {
            c_counts[(a_packed[i] & EDGE_ID_MASK) as usize] += 1;
        }
    }
    let mut c_off = vec![0u32; nf + 1];
    for e in 0..nf {
        c_off[e + 1] = c_off[e] + c_counts[e];
    }
    let mut c_packed = vec![0u32; c_off[nf] as usize];
    let mut c_cur = c_off[..nf].to_vec();
    for v in 1..n {
        for i in a_off[v] as usize..a_off[v + 1] as usize {
            let p = a_packed[i];
            let e = (p & EDGE_ID_MASK) as usize;
            c_packed[c_cur[e] as usize] = ((p >> EDGE_MULT_SHIFT) << EDGE_MULT_SHIFT) | (v as u32);
            c_cur[e] += 1;
        }
    }

    let mut theta = vec![0.0f64; nf];
    for u in 1..n {
        let sd: f64 = (b_off[u] as usize..b_off[u + 1] as usize)
            .map(|i| (b_packed[i] >> EDGE_MULT_SHIFT) as f64)
            .sum();
        for i in b_off[u] as usize..b_off[u + 1] as usize {
            let p = b_packed[i];
            theta[(p & EDGE_ID_MASK) as usize] = (p >> EDGE_MULT_SHIFT) as f64 / sd;
        }
    }

    let mut bv = vec![6.0f64; n];
    let mut w = vec![1.0 / (n - 1) as f64; n];
    w[0] = 0.0;
    let mut f = vec![0.0f64; nf];
    let mut a_sum = vec![0.0f64; n];
    let mut den_d = vec![0.0f64; nf];
    let mut w_next = vec![0.0f64; n];
    let mut best_u = 24.0f64;
    let mut best_d = 0.0f64;
    let mut best_f = vec![0.0f64; nf];

    for it in 0..n_iters {
        for e in 0..nf {
            f[e] = (d_mult[e] as f64 / theta[e]) / bv[owner[e] as usize];
        }
        let mut ms = 0.0f64;
        for v in 0..n {
            let mut a = 0.0;
            for i in a_off[v] as usize..a_off[v + 1] as usize {
                let p = a_packed[i];
                a += (p >> EDGE_MULT_SHIFT) as f64 * f[(p & EDGE_ID_MASK) as usize];
            }
            a_sum[v] = a;
            let sv = if v == 0 { a } else { a + bv[v] };
            if sv > ms {
                ms = sv;
            }
        }
        if ms < best_u {
            best_u = ms;
            best_f.copy_from_slice(&f);
        }
        let chk = it % 20 == 0 || it == n_iters - 1;
        let mut dv = 0.0f64;
        for e in 0..nf {
            let mut acc = 0.0;
            for i in c_off[e] as usize..c_off[e + 1] as usize {
                let p = c_packed[i];
                acc += (p >> EDGE_MULT_SHIFT) as f64 * w[(p & EDGE_ID_MASK) as usize];
            }
            den_d[e] = acc;
            if chk && acc > 0.0 {
                let nu = w[owner[e] as usize] * (d_mult[e] as f64);
                if nu > 0.0 {
                    dv += 2.0 * (nu * acc).sqrt();
                }
            }
        }
        if chk {
            if dv > best_d {
                best_d = dv;
            }
            if best_u - best_d < 5e-8 {
                break;
            }
        }
        let mut sw = 0.0f64;
        for u in 1..n {
            let mut acc = 0.0;
            for i in b_off[u] as usize..b_off[u + 1] as usize {
                let e = (b_packed[i] & EDGE_ID_MASK) as usize;
                acc += den_d[e] * f[e];
            }
            let nw = acc / bv[u];
            w_next[u] = nw;
            sw += nw;
        }
        let inv_w = if sw > 0.0 { 1.0 / sw } else { 0.0 };
        let mut wa = 0.0;
        let mut wb = 0.0;
        for u in 1..n {
            if inv_w > 0.0 {
                w[u] = 0.5 * w[u] + 0.5 * (w_next[u] * inv_w);
            }
            bv[u] = 0.5 * bv[u] + 0.5 * (ms - a_sum[u]);
            wa += w[u] * a_sum[u];
            wb += w[u] * bv[u];
        }
        if wa > 0.0 && wb > 0.0 {
            let sb = (wa / wb).sqrt();
            for u in 1..n {
                bv[u] *= sb;
            }
        }
        if it >= 20 && it % 15 == 0 {
            for u in 1..n {
                let s = b_off[u] as usize;
                let e = b_off[u + 1] as usize;
                if e - s <= 1 {
                    continue;
                }
                let ssq: f64 = (s..e)
                    .map(|i| {
                        ((b_packed[i] >> EDGE_MULT_SHIFT) as f64
                            * (den_d[(b_packed[i] & EDGE_ID_MASK) as usize] + 1e-30))
                            .sqrt()
                    })
                    .sum();
                if ssq > 0.0 {
                    let mut sn = 0.0;
                    for i in s..e {
                        let fid = (b_packed[i] & EDGE_ID_MASK) as usize;
                        theta[fid] = 0.5 * theta[fid]
                            + 0.5
                                * (((b_packed[i] >> EDGE_MULT_SHIFT) as f64
                                    * (den_d[fid] + 1e-30))
                                    .sqrt()
                                    / ssq);
                        sn += theta[fid];
                    }
                    for i in s..e {
                        theta[(b_packed[i] & EDGE_ID_MASK) as usize] /= sn;
                    }
                }
            }
        }
    }

    // Exact zero-float u128 rational Nagnibeda-Schur row-sum certificate
    let q_u128 = q_cert as u128;
    let p_int: Vec<u64> = best_f
        .iter()
        .map(|&v| ((v * q_cert as f64).round() as u64).max(1))
        .collect();
    let mut worst_num = 0u128;
    let mut worst_den = 1u128;
    let mut uniform_worst = 0.0f64;
    for u in 0..n {
        let mut a_num = 0u128;
        let mut up_deg = 0u64;
        for i in a_off[u] as usize..a_off[u + 1] as usize {
            let pk = a_packed[i];
            let m = (pk >> EDGE_MULT_SHIFT) as u128;
            let e = (pk & EDGE_ID_MASK) as usize;
            a_num += m * (p_int[e] as u128);
            up_deg += m as u64;
        }
        let bs = b_off[u] as usize;
        let be = b_off[u + 1] as usize;
        let mut dn_deg = 0u64;
        let (row_num, row_den) = if bs == be {
            (a_num, q_u128)
        } else {
            let mut lcm_p = 1u128;
            for i in bs..be {
                let pe = p_int[(b_packed[i] & EDGE_ID_MASK) as usize] as u128;
                let g = gcd_u128(lcm_p, pe);
                lcm_p = (lcm_p / g) * pe;
                dn_deg += (b_packed[i] >> EDGE_MULT_SHIFT) as u64;
            }
            let mut b_num = 0u128;
            for i in bs..be {
                let pk = b_packed[i];
                let m = (pk >> EDGE_MULT_SHIFT) as u128;
                let pe = p_int[(pk & EDGE_ID_MASK) as usize] as u128;
                b_num += m * (lcm_p / pe);
            }
            let num = a_num * lcm_p + b_num * q_u128 * q_u128;
            let den = q_u128 * lcm_p;
            let g = gcd_u128(num, den);
            (num / g, den / g)
        };
        uniform_worst = uniform_worst.max((up_deg + dn_deg) as f64);
        if rat_u128_gt(row_num, row_den, worst_num, worst_den) {
            worst_num = row_num;
            worst_den = row_den;
        }
    }
    let g = gcd_u128(worst_num, worst_den);
    let num = worst_num / g;
    let den = worst_den / g;
    SuffixUpperRowJson {
        depth: aut.depth,
        n_states: n,
        n_flags: nf,
        shell_check_r1_to_r7_passed: shell_ok,
        upper_cert_f64: (num as f64) / (den as f64),
        upper_cert_num: num.to_string(),
        upper_cert_den: den.to_string(),
        uniform_weight_control_upper: uniform_worst,
    }
}

/// Builds the exact finite geodesic ball `B_R` of `W(Gamma_24)` via right-angled Coxeter
/// Cartier-Foata normal form (each word uniquely represented by its sequence of commuting cliques),
/// computes its Perron-Frobenius eigenvector by power iteration, and verifies the exact
/// Collatz-Wielandt two-sided bracket `cwMin <= rayleigh <= rho(B_R) <= cwMax`.
#[derive(Serialize, Clone, Debug)]
struct FiniteBallCwRowJson {
    radius: usize,
    n_vertices: usize,
    n_edges: usize,
    cw_min: f64,
    rayleigh_quotient: f64,
    cw_max: f64,
    bracket_width: f64,
}

fn cf_mul_right(ctx: &Gamma24Ctx, word: &[u32], g: usize) -> Vec<u32> {
    // Right-multiply Cartier-Foata normal form word (list of clique bitmasks) by generator g
    let mut w = word.to_vec();
    let gbit = 1u32 << g;
    let adj_g = ctx.adj_mask[g];
    let mut pos = w.len();
    while pos > 0 {
        let blk = w[pos - 1];
        if (blk & gbit) != 0 {
            // Cancellation! Remove g from blk, and re-normalize suffix.
            w[pos - 1] &= !gbit;
            if w[pos - 1] == 0 {
                w.remove(pos - 1);
            }
            // Bubble any elements from subsequent blocks leftward if they commute with everything ahead
            return cf_renormalize(ctx, &w);
        }
        if (blk & adj_g) == blk {
            // g commutes with entire block pos-1 -> can move left past it
            pos -= 1;
        } else {
            break;
        }
    }
    // Insert g into block at `pos` if pos < w.len() and g commutes with all of w[pos]
    if pos < w.len() && (w[pos] & adj_g) == w[pos] {
        w[pos] |= gbit;
        return cf_renormalize(ctx, &w);
    }
    w.insert(pos, gbit);
    cf_renormalize(ctx, &w)
}

fn cf_renormalize(ctx: &Gamma24Ctx, raw: &[u32]) -> Vec<u32> {
    // Greedy left-normal form: push every generator as far left as possible
    let mut letters = Vec::new();
    for &blk in raw {
        let mut m = blk;
        while m != 0 {
            let b = m.trailing_zeros() as usize;
            letters.push(b);
            m &= m - 1;
        }
    }
    let mut out: Vec<u32> = Vec::new();
    for g in letters {
        let gbit = 1u32 << g;
        let adj_g = ctx.adj_mask[g];
        let mut pos = out.len();
        let mut cancelled = false;
        while pos > 0 {
            let blk = out[pos - 1];
            if (blk & gbit) != 0 {
                out[pos - 1] &= !gbit;
                if out[pos - 1] == 0 {
                    out.remove(pos - 1);
                }
                cancelled = true;
                break;
            }
            if (blk & adj_g) == blk {
                pos -= 1;
            } else {
                break;
            }
        }
        if cancelled {
            out = cf_renormalize(ctx, &out);
            continue;
        }
        if pos < out.len() && (out[pos] & adj_g) == out[pos] {
            out[pos] |= gbit;
        } else {
            out.insert(pos, gbit);
        }
    }
    out
}

fn build_and_enclose_ball(ctx: &Gamma24Ctx, radius: usize) -> FiniteBallCwRowJson {
    let mut words: Vec<Vec<u32>> = vec![Vec::new()];
    let mut w2id: BTreeMap<Vec<u32>, usize> = BTreeMap::new();
    w2id.insert(Vec::new(), 0);
    let mut depth = vec![0usize];
    let mut adj: Vec<Vec<usize>> = vec![Vec::new()];
    let mut head = 0usize;
    while head < words.len() {
        let u = head;
        head += 1;
        let d = depth[u];
        let wu = words[u].clone();
        for g in 0..24 {
            let wv = cf_mul_right(ctx, &wu, g);
            if let Some(&v) = w2id.get(&wv) {
                adj[u].push(v);
            } else if d < radius {
                let v = words.len();
                w2id.insert(wv.clone(), v);
                words.push(wv);
                depth.push(d + 1);
                adj.push(Vec::new());
                adj[u].push(v);
            }
        }
    }
    let n = words.len();
    let n_edges = adj.iter().map(|nbrs| nbrs.len()).sum::<usize>() / 2;

    // Shifted lazy power iteration `(A + 24 I)` breaks bipartite +-lambda oscillation
    // and converges exponentially to the unique strictly positive Perron eigenvector v > 0.
    let mut v = vec![1.0 / (n as f64).sqrt(); n];
    let mut w = vec![0.0f64; n];
    for _ in 0..320 {
        for u in 0..n {
            let mut acc = 24.0 * v[u];
            for &nb in &adj[u] {
                acc += v[nb];
            }
            w[u] = acc;
        }
        let nrm = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        for u in 0..n {
            v[u] = w[u] / nrm;
        }
    }
    // Evaluate exact Collatz-Wielandt min/max and Rayleigh quotient
    let mut cw_min = f64::INFINITY;
    let mut cw_max = f64::NEG_INFINITY;
    let mut num = 0.0f64;
    let mut den = 0.0f64;
    for u in 0..n {
        let mut av = 0.0;
        for &nb in &adj[u] {
            av += v[nb];
        }
        let q = av / v[u];
        cw_min = cw_min.min(q);
        cw_max = cw_max.max(q);
        num += v[u] * av;
        den += v[u] * v[u];
    }
    FiniteBallCwRowJson {
        radius,
        n_vertices: n,
        n_edges,
        cw_min,
        rayleigh_quotient: num / den,
        cw_max,
        bracket_width: cw_max - cw_min,
    }
}

/// Exact Cartier-Foata 0-step (3 clique-size classes `k = 1, 2, 3`) Rayleigh-Ritz lower bound
/// on the infinite `{3,4,3,4}` Cayley graph `W(Gamma_24)` (optimizing positive transition weights
/// `r_1, r_2, r_3` in `psi(c_1...c_m) = prod r_{|c_i|}`, using exact `216 x 216` transfer matrix
/// lumped to `3 x 3`).
fn cf_0step_rayleigh_lower(ctx: &Gamma24Ctx) -> (f64, [f64; 3], f64) {
    // Build exact 3x3 clique-size transition count matrix M[a][b] = # of size-(b+1) cliques that can follow a size-(a+1) clique
    let mut m_cnt = [[0usize; 3]; 3];
    let mut sz_cnt = [0usize; 3];
    for c in 1..N_C {
        sz_cnt[ctx.csize[c] as usize - 1] += 1;
    }
    // Pick one representative of each size (W(F_4) acts transitively on each size class!)
    let reps = [1usize, 25, 121];
    for (a, &rep) in reps.iter().enumerate() {
        assert_eq!(ctx.csize[rep] as usize, a + 1);
        for &nxt in &ctx.next_c[rep] {
            m_cnt[a][ctx.csize[nxt] as usize - 1] += 1;
        }
    }

    // Exact Steinberg growth rate: Perron root of M_cnt (or root of lambda^3 - 21 lambda^2 + 51 lambda - 23 = 0)
    let mut lo = 18.0f64;
    let mut hi = 19.0f64;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let p = mid * mid * mid - 21.0 * mid * mid + 51.0 * mid - 23.0;
        if p < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let lambda_growth = 0.5 * (lo + hi);

    // Exact 0-step CF variational Rayleigh quotient on W(Gamma_24) using exact Q_3 = Adj(0) insertion:
    // For any positive clique weights (w1, w2, w3) normalized so spectral radius of T_{ab} = m_cnt[a][b] * w_b^2 is 1,
    // let pi be the left Perron eigenvector and r be the right Perron eigenvector of T (pi . r = 1).
    // Right-multiplying a CF word by generator 0 inserts 0 into the rightmost block that commutes with 0.
    // Summing over the exact Q_3 link (1 empty + 8 size-1 + 12 size-2 cliques in Adj(0) = 21 prefixes)
    // yields the exact infinite-graph Rayleigh quotient R(w1, w2, w3) <= rho(W(Gamma_24))!
    // Precompute exact Q_3 = Adj(0) insertion pairs (c_old -> c_new) for all cliques c in Adj(0) U {0}.
    let adj0 = ctx.adj_mask[0];
    let mut q3_cliques = vec![0usize];
    for c in 1..N_C {
        if (ctx.cliques[c] & adj0) == ctx.cliques[c] {
            q3_cliques.push(c);
        }
    }
    // Check: 1 empty + 8 vertices + 12 edges = 21 (Q_3 is triangle-free 3-cube!)
    assert_eq!(q3_cliques.len(), 21);

    // For a 0-step CF state psi(c_1..c_m) = prod w[|c_i|], the infinite-graph norm and <psi, A psi>
    // ratio with exact truncation at depth D -> infinity equals:
    //   2 * 24 * (sum_{valid suffix u in Q_3* and last block c} pi(prev) * ... * w(new)/w(old))
    // Exact 0-step CF variational Rayleigh quotient with interior weights `w = [w1, w2, w3]`
    // and right-boundary terminal weights `v = [v1, v2, v3]`:
    //   psi(c_1..c_L) = (prod_{i=1}^{L-1} w[|c_i|-1]) * v[|c_L|-1]  (for L >= 1),  psi(empty) = 1.0.
    // Every omitted cascade m > 10 term is strictly >= 0, so this finite-support quotient is a
    // 100% rigorous lower bound on rho(W(Gamma_24)).
    let mut non_q3_no0 = [0usize; 3];
    for c in 1..N_C {
        let m = ctx.cliques[c];
        if (m & 1) == 0 && (m & adj0) != m {
            non_q3_no0[ctx.csize[c] as usize - 1] += 1;
        }
    }
    let mut prev_noncomm_for_q3 = [[0usize; 3]; 2];
    for &q in &q3_cliques[1..] {
        let qs = ctx.csize[q] as usize - 1;
        for c_prev in 1..N_C {
            let mp = ctx.cliques[c_prev];
            if (mp & 1) == 0 && (mp & adj0) != mp && ctx.next_c[c_prev].binary_search(&q).is_ok() {
                prev_noncomm_for_q3[qs][ctx.csize[c_prev] as usize - 1] += 1;
            }
        }
    }
    let mut q3_pairs_by_sizes = [[0usize; 2]; 2];
    for &q1 in &q3_cliques[1..] {
        let s1 = ctx.csize[q1] as usize - 1;
        for &q2 in &q3_cliques[1..] {
            if ctx.next_c[q1].binary_search(&q2).is_ok() {
                let s2 = ctx.csize[q2] as usize - 1;
                q3_pairs_by_sizes[s1][s2] += 1;
            }
        }
    }
    let q1_cnt = [8usize, 12usize];

    let eval_rayleigh_0step = |w: [f64; 3], v: [f64; 3], max_len: usize| -> f64 {
        let mut t = [[0.0f64; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                t[a][b] = (m_cnt[a][b] as f64) * w[b] * w[b];
            }
        }
        let mut vec = [1.0, 1.0, 1.0];
        let mut lam = 1.0f64;
        for _ in 0..60 {
            let mut nxt = [0.0; 3];
            for a in 0..3 {
                for b in 0..3 {
                    nxt[a] += t[a][b] * vec[b];
                }
            }
            lam = nxt[0] + nxt[1] + nxt[2];
            for a in 0..3 {
                vec[a] = nxt[a] / lam;
            }
        }
        let inv_s = 1.0 / lam.sqrt();
        let wn = [w[0] * inv_s, w[1] * inv_s, w[2] * inv_s];
        let vn = [v[0] * inv_s, v[1] * inv_s, v[2] * inv_s];

        // norm_int[L][a] = sum of (prod_{i=1}^L wn[|c_i|-1])^2 over words of L blocks ending in a FIXED size-(a+1) clique.
        let mut norm_int = vec![[0.0f64; 3]; max_len + 1];
        for a in 0..3 {
            norm_int[1][a] = wn[a] * wn[a];
        }
        for l in 2..=max_len {
            for b in 0..3 {
                let mut acc = 0.0;
                for a in 0..3 {
                    let prev_cnt = (sz_cnt[a] * m_cnt[a][b]) / sz_cnt[b];
                    acc += (prev_cnt as f64) * norm_int[l - 1][a];
                }
                norm_int[l][b] = acc * wn[b] * wn[b];
            }
        }
        // True squared norm replaces the final block's wn[a]^2 by vn[a]^2
        let mut total_norm2 = 1.0f64;
        for l in 1..=max_len {
            for a in 0..3 {
                let ratio = vn[a] / wn[a];
                total_norm2 += (sz_cnt[a] as f64) * norm_int[l][a] * ratio * ratio;
            }
        }

        // L = 0: empty word -> {0}
        let mut up0 = vn[0];
        // m = 0: append {0} after c_L in non_q3_no0 -> factor (vn[a] / wn[a]) * vn[0]
        for l in 1..max_len {
            for a in 0..3 {
                up0 += (non_q3_no0[a] as f64) * norm_int[l][a] * (vn[a] / wn[a]) * vn[0];
            }
        }

        // m = 1: single Q_3 block at the right end (both u and u' terminate at q_1 -> factor vn[s1] * vn[s1+1])
        up0 += (q1_cnt[0] as f64) * vn[0] * vn[1] + (q1_cnt[1] as f64) * vn[1] * vn[2];
        for lp in 1..max_len {
            for s1 in 0..2 {
                let mut sum_prev = 0.0;
                for a in 0..3 {
                    sum_prev += (prev_noncomm_for_q3[s1][a] as f64) * norm_int[lp][a];
                }
                up0 += sum_prev * (vn[s1] * vn[s1 + 1]);
            }
        }

        // m >= 2: q_1 is interior (factor wn[s1] * wn[s1+1]), q_2..q_{m-1} interior (wn^2), q_m terminal (vn^2)
        let max_q3_m = 10usize;
        // tail_term[m][s] = weighted sum of Q_3 suffix continuations of length (m - 1) >= 1 ending with terminal vn^2
        let mut tail_term = vec![[0.0f64; 2]; max_q3_m + 1];
        for s1 in 0..2 {
            let mut acc = 0.0;
            for s2 in 0..2 {
                let avg = (q3_pairs_by_sizes[s1][s2] as f64) / (q1_cnt[s1] as f64);
                acc += avg * (vn[s2] * vn[s2]);
            }
            tail_term[2][s1] = acc;
        }
        for m in 3..=max_q3_m {
            for s1 in 0..2 {
                let mut acc = 0.0;
                for s2 in 0..2 {
                    let avg = (q3_pairs_by_sizes[s1][s2] as f64) / (q1_cnt[s1] as f64);
                    acc += avg * (wn[s2] * wn[s2]) * tail_term[m - 1][s2];
                }
                tail_term[m][s1] = acc;
            }
        }
        for m in 2..=max_q3_m.min(max_len) {
            for s1 in 0..2 {
                up0 += (q1_cnt[s1] as f64) * (wn[s1] * wn[s1 + 1]) * tail_term[m][s1];
            }
            for lp in 1..=(max_len - m) {
                for s1 in 0..2 {
                    let mut sum_prev = 0.0;
                    for a in 0..3 {
                        sum_prev += (prev_noncomm_for_q3[s1][a] as f64) * norm_int[lp][a];
                    }
                    up0 += sum_prev * (wn[s1] * wn[s1 + 1]) * tail_term[m][s1];
                }
            }
        }

        48.0 * up0 / total_norm2
    };

    // Coordinate-ascent optimization over (w2, w3, v2, v3) with w1 = v1 = 1.0
    let mut best_w = [1.0f64, 0.37, 0.18];
    let mut best_v = [1.0f64, 0.37, 0.18];
    let mut best_r = eval_rayleigh_0step(best_w, best_v, 120);
    for &step in &[0.05, 0.02, 0.008, 0.0025, 0.0008] {
        for _ in 0..14 {
            let mut improved = false;
            for dim in 1..=2 {
                for &dir in &[-1.0, 1.0] {
                    let mut cw = best_w;
                    cw[dim] = (cw[dim] + dir * step).max(1e-4);
                    let r = eval_rayleigh_0step(cw, best_v, 120);
                    if r > best_r + 1e-11 {
                        best_r = r;
                        best_w = cw;
                        improved = true;
                    }
                    let mut cv = best_v;
                    cv[dim] = (cv[dim] + dir * step).max(1e-4);
                    let r2 = eval_rayleigh_0step(best_w, cv, 120);
                    if r2 > best_r + 1e-11 {
                        best_r = r2;
                        best_v = cv;
                        improved = true;
                    }
                }
            }
            if !improved {
                break;
            }
        }
    }
    let final_r = eval_rayleigh_0step(best_w, best_v, 180);
    (final_r, best_w, lambda_growth)
}

#[derive(Serialize, Clone, Debug)]
struct SpectralRadiusPillarJson {
    d4_roots_count: usize,
    wf4_group_order: usize,
    nonempty_cliques_count: usize,
    clique_counts_by_size: [usize; 3],
    steinberg_growth_rate: f64,
    steinberg_shells_r0_to_r7: Vec<u64>,
    finite_ball_cw_enclosures: Vec<FiniteBallCwRowJson>,
    cf_0step_rayleigh_lower_bound: f64,
    cf_0step_optimal_weights: [f64; 3],
    suffix_upper_ladder: Vec<SuffixUpperRowJson>,
    certified_lower_bound: f64,
    certified_upper_bound: f64,
    certified_bracket_width: f64,
    certified_relative_width: f64,
    upper_ladder_strictly_tightens: bool,
}

fn run_pillar3_spectral_radius(is_smoke: bool) -> SpectralRadiusPillarJson {
    let ctx = build_gamma24();
    let mut c_by_sz = [0usize; 3];
    for c in 1..N_C {
        c_by_sz[ctx.csize[c] as usize - 1] += 1;
    }

    // 1. Finite symmetric geodesic balls B_1 (25), B_2 (481), B_3 (8,857)
    let max_ball_r = if is_smoke { 2usize } else { 3usize };
    let mut ball_rows = Vec::new();
    for r in 1..=max_ball_r {
        ball_rows.push(build_and_enclose_ball(&ctx, r));
    }

    // 2. Infinite-graph Cartier-Foata 0-step variational Rayleigh-Ritz lower bound
    let (cf_lower, cf_weights, lambda_growth) = cf_0step_rayleigh_lower(&ctx);

    // 3. Exact suffix-automaton Nagnibeda-Schur / Collatz-Wielandt upper bound ladder
    let d1 = build_s1(&ctx);
    let d2 = expand_suffix(&ctx, &d1);
    let d3 = expand_suffix(&ctx, &d2);
    let mut upper_rows = vec![
        solve_suffix_upper(&ctx, &d1, 250, 10_000_000),
        solve_suffix_upper(&ctx, &d2, 350, 10_000_000),
        solve_suffix_upper(&ctx, &d3, 450, 100_000_000),
    ];
    if !is_smoke {
        let d4 = expand_suffix(&ctx, &d3);
        upper_rows.push(solve_suffix_upper(&ctx, &d4, 550, 100_000_000));
    }
    let tight_upper = upper_rows.last().unwrap().upper_cert_f64;
    let strict_tighten = upper_rows
        .windows(2)
        .all(|w| w[1].upper_cert_f64 < w[0].upper_cert_f64);
    let width = tight_upper - cf_lower;

    SpectralRadiusPillarJson {
        d4_roots_count: 24,
        wf4_group_order: ctx.wf4.len(),
        nonempty_cliques_count: N_C - 1,
        clique_counts_by_size: c_by_sz,
        steinberg_growth_rate: lambda_growth,
        steinberg_shells_r0_to_r7: EXPECTED_BALL_SHELLS.to_vec(),
        finite_ball_cw_enclosures: ball_rows,
        cf_0step_rayleigh_lower_bound: cf_lower,
        cf_0step_optimal_weights: cf_weights,
        suffix_upper_ladder: upper_rows,
        certified_lower_bound: cf_lower,
        certified_upper_bound: tight_upper,
        certified_bracket_width: width,
        certified_relative_width: width / tight_upper,
        upper_ladder_strictly_tightens: strict_tighten,
    }
}

// =================================================================================================
// SECTION 4: TOP-LEVEL PAYLOAD & CLI
// =================================================================================================

#[derive(Serialize, Clone, Debug)]
struct TierCBoundaryJson {
    thermodynamic_fci_gap_proved: bool,
    ab_initio_nuclear_qcd_potential_derived: bool,
    closed_form_3434_spectral_radius_proved: bool,
    finite_torus_fci_extrapolation_required: bool,
    remaining_3434_bracket_width_positive: bool,
}

#[derive(Serialize, Clone, Debug)]
struct FciGamowSpectralPayload {
    module: String,
    mode: String,
    wall_ms: f64,
    pillar1_fci_nu_one_third_anyons: FciPillarJson,
    pillar2_gamow_3d_d4_tunneling: GamowPillarJson,
    pillar3_3434_spectral_radius_enclosure: SpectralRadiusPillarJson,
    tier_c_boundary: TierCBoundaryJson,
}

fn run_all(is_smoke: bool) -> FciGamowSpectralPayload {
    let t0 = Instant::now();
    let p1 = run_pillar1_fci(is_smoke);
    let p2 = run_pillar2_gamow(is_smoke);
    let p3 = run_pillar3_spectral_radius(is_smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    FciGamowSpectralPayload {
        module: "fci-anyons-gamow-spectral-radius".to_string(),
        mode: if is_smoke { "smoke".to_string() } else { "full".to_string() },
        wall_ms,
        pillar1_fci_nu_one_third_anyons: p1,
        pillar2_gamow_3d_d4_tunneling: p2,
        pillar3_3434_spectral_radius_enclosure: p3,
        tier_c_boundary: TierCBoundaryJson {
            thermodynamic_fci_gap_proved: false,
            ab_initio_nuclear_qcd_potential_derived: false,
            closed_form_3434_spectral_radius_proved: false,
            finite_torus_fci_extrapolation_required: true,
            remaining_3434_bracket_width_positive: true,
        },
    }
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let payload = run_all(is_smoke);
    let json = to_pretty_json_deterministic(&payload).unwrap_or_else(|e| {
        eprintln!("JSON serialization error: {e}");
        process::exit(1);
    });
    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).unwrap_or_else(|e| {
                    eprintln!("Failed to create output directory: {e}");
                    process::exit(1);
                });
            }
        }
        let mut f = File::create(&p).unwrap_or_else(|e| {
            eprintln!("Failed to create {out_path}: {e}");
            process::exit(1);
        });
        f.write_all(json.as_bytes()).unwrap();
        f.write_all(b"\n").unwrap();
    } else {
        println!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pillar1_fci_topological_degeneracy_and_chern_one_third() {
        let p1 = run_pillar1_fci(true);
        assert!((p1.single_particle_topological_chern.abs() - 1.0).abs() < 1e-10);
        assert!(p1.single_particle_trivial_chern.abs() < 1e-10);
        assert!(p1.topological_3x4_spectrum.gap_to_splitting_ratio > 5.0);
        assert!(p1.flux_2pi_cyclic_shift_max_err < 1e-10);
        assert!(p1.flux_6pi_return_max_err < 1e-10);
        assert!(p1.min_gap_along_6pi_flow > 0.05);
        assert!(p1.many_body_chern_quantization_err < 1e-10);
        assert!(p1.many_body_chern_trivial_control.abs() < 1e-10);
        assert!(p1.modular_s_unitarity_err < 1e-13);
        assert!(p1.modular_s2_minus_c_err < 1e-13);
        assert!(p1.modular_st_cube_minus_ic_err < 1e-13);
        assert!(p1.verlinde_fusion_max_err < 1e-13);
    }

    #[test]
    fn pillar2_3d_gamow_wkb_and_d4_isotropy_suppression() {
        let p2 = run_pillar2_gamow(true);
        assert!(p2.wkb_gamow_fit_r2_d4 > 0.99);
        assert!(p2.d4_suppresses_anisotropy_vs_z3);
        assert!(p2.d4_suppresses_anisotropy_vs_fcc12);
        for row in &p2.energy_scan {
            assert!(row.larmor_time_d4 > 0.0);
            assert!(row.dwell_time_d4 > 0.0);
            assert!(row.flux_continuity_rel_err_d4 < 1e-8);
        }
    }

    #[test]
    fn pillar3_3434_collatz_wielandt_and_rayleigh_bracket() {
        let p3 = run_pillar3_spectral_radius(true);
        assert_eq!(p3.wf4_group_order, 1152);
        assert_eq!(p3.nonempty_cliques_count, 216);
        assert_eq!(p3.finite_ball_cw_enclosures[0].n_vertices, 25);
        assert_eq!(p3.finite_ball_cw_enclosures[1].n_vertices, 481);
        for b in &p3.finite_ball_cw_enclosures {
            assert!(b.cw_min <= b.rayleigh_quotient + 1e-12);
            assert!(b.rayleigh_quotient <= b.cw_max + 1e-12);
            assert!(b.bracket_width < 1e-7);
        }
        assert!(p3.certified_lower_bound > 11.24);
        assert!(p3.certified_upper_bound < 11.46);
        assert!(p3.upper_ladder_strictly_tightens);
    }
}
