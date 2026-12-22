//! Overlap Dirac operator, exact Daleckii-Krein spectral projector derivatives,
//! fast curvature dual matrices, dual-order Gauss-Legendre homotopy measure current `j_eta`,
//! gauge-orbit phase transport, constant-flux `U(1)` sectors, and quaternionic Hopf `SU(2)` instantons.

use crate::lattice::{GaugeLattice, OVERLAP_MASS_M0, WILSON_PARAMETER_R};
use crate::linalg::{
    cmat_dag, cmat_frob_norm, cmat_mul, complex_lu_det, dirac_gammas_2d, dirac_gammas_4d,
    gauss_legendre_01, hermitian_eig, wrap_angle_rad, C64, Su2,
};
use faer::Mat;
use rayon::prelude::*;
use std::f64::consts::PI;

pub const OVERLAP_HW_GAP_FLOOR: f64 = 1e-6;
pub const OVERLAP_FRAME_FLOOR: f64 = 1e-8;

/// Precomputed forward and backward spin hopping matrices `hop_scale * (-r_W I +- gamma . e)`
/// for each positive direction on a 2D or 4D lattice.
pub struct SpinHopBlocks {
    pub fwd: Vec<Vec<C64>>, // dirs x (spin_dim * spin_dim)
    pub bwd: Vec<Vec<C64>>, // dirs x (spin_dim * spin_dim)
}

impl SpinHopBlocks {
    pub fn build(lat: &GaugeLattice) -> Self {
        let mut fwd = Vec::with_capacity(lat.dirs_per_site);
        let mut bwd = Vec::with_capacity(lat.dirs_per_site);
        if lat.spacetime_dimension == 2 {
            let g2 = dirac_gammas_2d();
            for vec in &lat.dir_vectors {
                let mut f = vec![C64::new(0.0, 0.0); 4];
                let mut b = vec![C64::new(0.0, 0.0); 4];
                for sr in 0..2 {
                    for sc in 0..2 {
                        let mut ge = C64::new(0.0, 0.0);
                        for mu in 0..2 {
                            if vec[mu] != 0 {
                                ge += g2[mu][sr][sc] * (vec[mu] as f64);
                            }
                        }
                        let ds = if sr == sc {
                            C64::new(-WILSON_PARAMETER_R, 0.0)
                        } else {
                            C64::new(0.0, 0.0)
                        };
                        f[sr * 2 + sc] = (ds + ge) * lat.hop_scale;
                        b[sr * 2 + sc] = (ds - ge) * lat.hop_scale;
                    }
                }
                fwd.push(f);
                bwd.push(b);
            }
        } else {
            let g4 = dirac_gammas_4d();
            for vec in &lat.dir_vectors {
                let mut f = vec![C64::new(0.0, 0.0); 16];
                let mut b = vec![C64::new(0.0, 0.0); 16];
                for sr in 0..4 {
                    for sc in 0..4 {
                        let mut ge = C64::new(0.0, 0.0);
                        for mu in 0..4 {
                            if vec[mu] != 0 {
                                ge += g4[mu][sr][sc] * (vec[mu] as f64);
                            }
                        }
                        let ds = if sr == sc {
                            C64::new(-WILSON_PARAMETER_R, 0.0)
                        } else {
                            C64::new(0.0, 0.0)
                        };
                        f[sr * 4 + sc] = (ds + ge) * lat.hop_scale;
                        b[sr * 4 + sc] = (ds - ge) * lat.hop_scale;
                    }
                }
                fwd.push(f);
                bwd.push(b);
            }
        }
        Self { fwd, bwd }
    }
}

/// Build the Hermitian Wilson-Dirac kernel `H_W = gamma_5 D_W` for an Abelian `U(1)` gauge field
/// of integer/real charge `q_charge` on any 2D or 4D `GaugeLattice`.
pub fn build_hw_abelian(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    u1_angles: &[f64],
    q_charge: f64,
    m0: f64,
) -> Vec<C64> {
    let sd = lat.spinor_components;
    let half_sd = sd / 2;
    let n = lat.site_count * sd;
    let mut hw = vec![C64::new(0.0, 0.0); n * n];
    let diag = lat.diag_wilson - m0;
    for site in 0..lat.site_count {
        for spin in 0..sd {
            let g5 = if spin < half_sd { 1.0 } else { -1.0 };
            let idx = site * sd + spin;
            hw[idx * n + idx] = C64::new(g5 * diag, 0.0);
        }
    }
    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let tgt = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let link_idx = site * lat.dirs_per_site + d;
            let th = q_charge * u1_angles[link_idx];
            let u1 = C64::new(bc * th.cos(), bc * th.sin());
            let u1c = u1.conj();
            let f_blk = &hops.fwd[d];
            let b_blk = &hops.bwd[d];
            for sr in 0..sd {
                let g5 = if sr < half_sd { 1.0 } else { -1.0 };
                let row_s = (site * sd + sr) * n + tgt * sd;
                let row_t = (tgt * sd + sr) * n + site * sd;
                for sc in 0..sd {
                    let fs = f_blk[sr * sd + sc];
                    if fs.norm_sqr() > 0.0 {
                        hw[row_s + sc] += fs * u1 * g5;
                    }
                    let bs = b_blk[sr * sd + sc];
                    if bs.norm_sqr() > 0.0 {
                        hw[row_t + sc] += bs * u1c * g5;
                    }
                }
            }
        }
    }
    hw
}

/// Build the Hermitian Wilson-Dirac kernel derivative `d H_W` along a real Abelian link tangent `eta_angles`.
pub fn build_dhw_abelian(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    u1_angles: &[f64],
    eta_angles: &[f64],
    q_charge: f64,
) -> Vec<C64> {
    let sd = lat.spinor_components;
    let half_sd = sd / 2;
    let n = lat.site_count * sd;
    let mut dhw = vec![C64::new(0.0, 0.0); n * n];
    let iq = C64::new(0.0, q_charge);
    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let link_idx = site * lat.dirs_per_site + d;
            let eta_l = eta_angles[link_idx];
            if eta_l == 0.0 {
                continue;
            }
            let tgt = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let th = q_charge * u1_angles[link_idx];
            let du1 = C64::new(bc * th.cos(), bc * th.sin()) * iq * eta_l;
            let du1c = du1.conj();
            let f_blk = &hops.fwd[d];
            let b_blk = &hops.bwd[d];
            for sr in 0..sd {
                let g5 = if sr < half_sd { 1.0 } else { -1.0 };
                let row_s = (site * sd + sr) * n + tgt * sd;
                let row_t = (tgt * sd + sr) * n + site * sd;
                for sc in 0..sd {
                    let fs = f_blk[sr * sd + sc];
                    if fs.norm_sqr() > 0.0 {
                        dhw[row_s + sc] += fs * du1 * g5;
                    }
                    let bs = b_blk[sr * sd + sc];
                    if bs.norm_sqr() > 0.0 {
                        dhw[row_t + sc] += bs * du1c * g5;
                    }
                }
            }
        }
    }
    dhw
}

/// Build the 4D Hermitian Wilson-Dirac kernel `H_W = gamma_5 D_W` for an `SU(2)_L x U(1)_Y` doublet (`nc = 2`).
/// Index layout: `(site * 4 + spin) * 2 + color`.
pub fn build_hw_su2_u1(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    su2_links: &[Su2],
    u1_angles: &[f64],
    q_y: f64,
    m0: f64,
) -> Vec<C64> {
    assert_eq!(lat.spacetime_dimension, 4);
    let n = lat.site_count * 8;
    let mut hw = vec![C64::new(0.0, 0.0); n * n];
    let diag = lat.diag_wilson - m0;
    for site in 0..lat.site_count {
        for spin in 0..4 {
            let g5 = if spin < 2 { 1.0 } else { -1.0 };
            for c in 0..2 {
                let idx = (site * 4 + spin) * 2 + c;
                hw[idx * n + idx] = C64::new(g5 * diag, 0.0);
            }
        }
    }
    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let tgt = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let link_idx = site * lat.dirs_per_site + d;
            let th = q_y * u1_angles[link_idx];
            let u1 = C64::new(bc * th.cos(), bc * th.sin());
            let u2 = su2_links[link_idx].to_mat2();
            let u_fwd = [
                [u2[0][0] * u1, u2[0][1] * u1],
                [u2[1][0] * u1, u2[1][1] * u1],
            ];
            let u_bwd = [
                [u_fwd[0][0].conj(), u_fwd[1][0].conj()],
                [u_fwd[0][1].conj(), u_fwd[1][1].conj()],
            ];
            let f_blk = &hops.fwd[d];
            let b_blk = &hops.bwd[d];
            for sr in 0..4 {
                let g5 = if sr < 2 { 1.0 } else { -1.0 };
                for sc in 0..4 {
                    let fs = f_blk[sr * 4 + sc] * g5;
                    let bs = b_blk[sr * 4 + sc] * g5;
                    if fs.norm_sqr() > 0.0 {
                        for ca in 0..2 {
                            let row = (site * 4 + sr) * 2 + ca;
                            let col_base = (tgt * 4 + sc) * 2;
                            hw[row * n + col_base] += fs * u_fwd[ca][0];
                            hw[row * n + col_base + 1] += fs * u_fwd[ca][1];
                        }
                    }
                    if bs.norm_sqr() > 0.0 {
                        for ca in 0..2 {
                            let row = (tgt * 4 + sr) * 2 + ca;
                            let col_base = (site * 4 + sc) * 2;
                            hw[row * n + col_base] += bs * u_bwd[ca][0];
                            hw[row * n + col_base + 1] += bs * u_bwd[ca][1];
                        }
                    }
                }
            }
        }
    }
    hw
}

/// Build the Hermitian derivative `d H_W` for an `SU(2)_L x U(1)_Y` doublet along
/// quaternion tangents `d_su2` and real `U(1)_Y` angle tangents `d_u1`.
pub fn build_dhw_su2_u1(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    su2_links: &[Su2],
    d_su2: &[Su2],
    u1_angles: &[f64],
    d_u1: &[f64],
    q_y: f64,
) -> Vec<C64> {
    assert_eq!(lat.spacetime_dimension, 4);
    let n = lat.site_count * 8;
    let mut dhw = vec![C64::new(0.0, 0.0); n * n];
    let iq = C64::new(0.0, q_y);
    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let link_idx = site * lat.dirs_per_site + d;
            let dq = d_su2[link_idx];
            let da = d_u1[link_idx];
            if dq.norm_sq() == 0.0 && da == 0.0 {
                continue;
            }
            let tgt = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let th = q_y * u1_angles[link_idx];
            let u1 = C64::new(bc * th.cos(), bc * th.sin());
            let du1 = u1 * iq * da;
            let u2 = su2_links[link_idx].to_mat2();
            let du2 = dq.to_mat2();
            let du_fwd = [
                [du2[0][0] * u1 + u2[0][0] * du1, du2[0][1] * u1 + u2[0][1] * du1],
                [du2[1][0] * u1 + u2[1][0] * du1, du2[1][1] * u1 + u2[1][1] * du1],
            ];
            let du_bwd = [
                [du_fwd[0][0].conj(), du_fwd[1][0].conj()],
                [du_fwd[0][1].conj(), du_fwd[1][1].conj()],
            ];
            let f_blk = &hops.fwd[d];
            let b_blk = &hops.bwd[d];
            for sr in 0..4 {
                let g5 = if sr < 2 { 1.0 } else { -1.0 };
                for sc in 0..4 {
                    let fs = f_blk[sr * 4 + sc] * g5;
                    let bs = b_blk[sr * 4 + sc] * g5;
                    if fs.norm_sqr() > 0.0 {
                        for ca in 0..2 {
                            let row = (site * 4 + sr) * 2 + ca;
                            let col_base = (tgt * 4 + sc) * 2;
                            dhw[row * n + col_base] += fs * du_fwd[ca][0];
                            dhw[row * n + col_base + 1] += fs * du_fwd[ca][1];
                        }
                    }
                    if bs.norm_sqr() > 0.0 {
                        for ca in 0..2 {
                            let row = (tgt * 4 + sr) * 2 + ca;
                            let col_base = (site * 4 + sc) * 2;
                            dhw[row * n + col_base] += bs * du_bwd[ca][0];
                            dhw[row * n + col_base + 1] += bs * du_bwd[ca][1];
                        }
                    }
                }
            }
        }
    }
    dhw
}

/// Complete spectral decomposition of `H_W` providing exact `sgn(H_W)`, `D_ov`, `P = (I + sgn(H_W))/2`,
/// exact Daleckii-Krein projector derivatives, and fast `O(1)`-per-link curvature contractions.
pub struct OverlapSpectrum {
    pub n: usize,
    pub spin_dim: usize,
    pub nc: usize,
    pub vals: Vec<f64>,
    pub vecs: Vec<C64>, // col-major: col k is vecs[k*n..(k+1)*n]
    pub k_neg: usize,
    pub k_pos: usize,
    pub min_abs_hw: f64,
    /// Exact Atiyah-Singer index `Ind(D_ov) = (1/2) Tr(sgn(H_W)) = (k_pos - k_neg) / 2`.
    pub top_q: i32,
}

impl OverlapSpectrum {
    pub fn solve(hw: &[C64], n: usize, spin_dim: usize, nc: usize) -> Option<Self> {
        let (vals, vecs) = hermitian_eig(hw, n);
        let mut min_abs = f64::INFINITY;
        let mut k_neg = 0usize;
        for &lam in &vals {
            min_abs = min_abs.min(lam.abs());
            if lam < 0.0 {
                k_neg += 1;
            }
        }
        if min_abs < OVERLAP_HW_GAP_FLOOR {
            return None;
        }
        let k_pos = n - k_neg;
        let top_q = ((k_pos as i32) - (k_neg as i32)) / 2;
        Some(Self {
            n,
            spin_dim,
            nc,
            vals,
            vecs,
            k_neg,
            k_pos,
            min_abs_hw: min_abs,
            top_q,
        })
    }

    #[inline]
    pub fn g5_at(&self, idx: usize) -> f64 {
        let stride = self.spin_dim * self.nc;
        let half = (self.spin_dim / 2) * self.nc;
        if (idx % stride) < half { 1.0 } else { -1.0 }
    }

    /// Exact chiral projector `P = (1/2)(I + sgn(H_W)) = V_+ V_+^dag` (`H_W > 0` subspace).
    pub fn projector_p(&self) -> Vec<C64> {
        let n = self.n;
        let kp = self.k_pos;
        let vp = Mat::from_fn(n, kp, |r, c| {
            let z = self.vecs[(self.k_neg + c) * n + r];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let vp_dag = Mat::from_fn(kp, n, |r, c| {
            let z = self.vecs[(self.k_neg + r) * n + c].conj();
            faer::complex_native::c64::new(z.re, z.im)
        });
        let prod = &vp * &vp_dag;
        let mut out = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            for j in 0..n {
                let z = prod[(i, j)];
                out[i * n + j] = C64::new(z.re, z.im);
            }
        }
        out
    }

    /// Exact `sgn(H_W) = 2 P - I` and `D_ov = I + gamma_5 sgn(H_W)`.
    pub fn sgn_and_dov(&self) -> (Vec<C64>, Vec<C64>) {
        let n = self.n;
        let p = self.projector_p();
        let mut sgn = vec![C64::new(0.0, 0.0); n * n];
        let mut dov = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            let gi = self.g5_at(i);
            for j in 0..n {
                let id = if i == j { 1.0 } else { 0.0 };
                let s = p[i * n + j] * 2.0 - C64::new(id, 0.0);
                sgn[i * n + j] = s;
                dov[i * n + j] = C64::new(id, 0.0) + s * gi;
            }
        }
        (sgn, dov)
    }

    /// Verify exact Ginsparg-Wilson identity `||D_ov + D_ov^dag - D_ov^dag D_ov||_F`,
    /// projector idempotence `||P^2 - P||_F`, and Hermiticity `||P - P^dag||_F`.
    pub fn verify_gw_and_projector(&self) -> (f64, f64, f64) {
        let n = self.n;
        let p = self.projector_p();
        let (_, dov) = self.sgn_and_dov();
        let d_dag = cmat_dag(&dov, n, n);
        let ddag_d = cmat_mul(&d_dag, n, n, &dov, n);
        let gw_res: Vec<C64> = (0..(n * n)).map(|k| dov[k] + d_dag[k] - ddag_d[k]).collect();
        let p2 = cmat_mul(&p, n, n, &p, n);
        let p2_res: Vec<C64> = (0..(n * n)).map(|k| p2[k] - p[k]).collect();
        let mut herm_sq = 0.0_f64;
        for i in 0..n {
            for j in 0..n {
                herm_sq += (p[i * n + j] - p[j * n + i].conj()).norm_sqr();
            }
        }
        (cmat_frob_norm(&gw_res), cmat_frob_norm(&p2_res), herm_sq.sqrt())
    }

    /// Site-local covariant gauge anomaly density `-(1/2) Tr_{spin,color}(q [sgn(H_W)]_{x,x})`
    /// (for Abelian `U(1)` site generator) computed directly from eigenvalues/vectors in `O(n^2)`!
    pub fn site_trace_sgn_diagonal(&self, site_count: usize) -> Vec<f64> {
        let n = self.n;
        let per_site = self.spin_dim * self.nc;
        assert_eq!(site_count * per_site, n);
        let mut out = vec![0.0_f64; site_count];
        for k in 0..n {
            let sk = if k < self.k_neg { -1.0 } else { 1.0 };
            let col = &self.vecs[k * n..(k + 1) * n];
            for s in 0..site_count {
                let mut acc = 0.0_f64;
                let base = s * per_site;
                for off in 0..per_site {
                    acc += col[base + off].norm_sqr();
                }
                out[s] += sk * acc;
            }
        }
        out
    }

    /// Exact Daleckii-Krein spectral projector derivative `d P` as an `n x n` dense matrix:
    /// `<i|dP|j> = <i|dH_W|j> / (|lam_i| + |lam_j|)` when `sgn(lam_i) != sgn(lam_j)`, else `0`.
    pub fn projector_deriv_dense(&self, d_hw: &[C64]) -> Vec<C64> {
        let n = self.n;
        let kp = self.k_pos;
        let kn = self.k_neg;
        let vp_dag = Mat::from_fn(kp, n, |i, r| {
            let z = self.vecs[(kn + i) * n + r].conj();
            faer::complex_native::c64::new(z.re, z.im)
        });
        let vm = Mat::from_fn(n, kn, |r, a| {
            let z = self.vecs[a * n + r];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let md = Mat::from_fn(n, n, |r, c| {
            let z = d_hw[r * n + c];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let tmp = &vp_dag * &md;
        let off = &tmp * &vm; // kp x kn: V_+^dag dH_W V_-
        let mut a_mat = Mat::zeros(kp, kn);
        for i in 0..kp {
            let lp = self.vals[kn + i].abs();
            for a in 0..kn {
                let inv = 1.0 / (lp + self.vals[a].abs());
                let z = off[(i, a)];
                a_mat[(i, a)] = faer::complex_native::c64::new(z.re * inv, z.im * inv);
            }
        }
        let vp = Mat::from_fn(n, kp, |r, i| {
            let z = self.vecs[(kn + i) * n + r];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let vm_dag = Mat::from_fn(kn, n, |a, c| {
            let z = self.vecs[a * n + c].conj();
            faer::complex_native::c64::new(z.re, z.im)
        });
        let upper = (&vp * &a_mat) * &vm_dag; // P_+ dP P_-
        let mut out = vec![C64::new(0.0, 0.0); n * n];
        for r in 0..n {
            for c in 0..n {
                let u_rc = upper[(r, c)];
                let u_cr = upper[(c, r)];
                out[r * n + c] = C64::new(u_rc.re + u_cr.re, u_rc.im - u_cr.im);
            }
        }
        out
    }

    /// Exact Berry curvature `Omega(d_1, d_2) = i Tr(P [d_1 P, d_2 P]) = -2 Im Tr(A_1 A_2^dag)`
    /// computed directly in the eigenbasis (`O(n^2)` once `A_1`, `A_2` are formed).
    pub fn berry_curvature_pair(&self, d_hw_1: &[C64], d_hw_2: &[C64]) -> f64 {
        let m1 = self.curvature_dual_matrix(d_hw_1);
        let n = self.n;
        let mut tr_im = 0.0_f64;
        for r in 0..n {
            for c in 0..n {
                let m = m1[r * n + c];
                let d = d_hw_2[c * n + r];
                tr_im += m.re * d.im + m.im * d.re;
            }
        }
        -2.0 * tr_im
    }

    /// Build the `n x n` curvature dual matrix `M_s = V_+ B_s V_-^dag` where
    /// `B_s[i, a] = (V_+^dag d_hw_s V_-)[i, a] / (|lam_{i_+}| + |lam_{a_-}|)^2`.
    /// For ANY Hermitian perturbation `d_hw_eta`, the exact Berry curvature is:
    /// `Omega(d_s, d_eta) = i Tr(P [d_s P, d_eta P]) = -2 Im Tr(M_s * d_hw_eta)`.
    pub fn curvature_dual_matrix(&self, d_hw_s: &[C64]) -> Vec<C64> {
        let n = self.n;
        let kp = self.k_pos;
        let kn = self.k_neg;
        let vp_dag = Mat::from_fn(kp, n, |i, r| {
            let z = self.vecs[(kn + i) * n + r].conj();
            faer::complex_native::c64::new(z.re, z.im)
        });
        let vm = Mat::from_fn(n, kn, |r, a| {
            let z = self.vecs[a * n + r];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let md = Mat::from_fn(n, n, |r, c| {
            let z = d_hw_s[r * n + c];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let off = (&vp_dag * &md) * &vm;
        let mut b_mat = Mat::zeros(kp, kn);
        for i in 0..kp {
            let lp = self.vals[kn + i].abs();
            for a in 0..kn {
                let denom = lp + self.vals[a].abs();
                let inv2 = 1.0 / (denom * denom);
                let z = off[(i, a)];
                b_mat[(i, a)] = faer::complex_native::c64::new(z.re * inv2, z.im * inv2);
            }
        }
        let vp = Mat::from_fn(n, kp, |r, i| {
            let z = self.vecs[(kn + i) * n + r];
            faer::complex_native::c64::new(z.re, z.im)
        });
        let vm_dag = Mat::from_fn(kn, n, |a, c| {
            let z = self.vecs[a * n + c].conj();
            faer::complex_native::c64::new(z.re, z.im)
        });
        let m_mat = (&vp * &b_mat) * &vm_dag;
        let mut out = vec![C64::new(0.0, 0.0); n * n];
        for r in 0..n {
            for c in 0..n {
                let z = m_mat[(r, c)];
                out[r * n + c] = C64::new(z.re, z.im);
            }
        }
        out
    }

    /// Contract a curvature dual matrix `m_dual` against EVERY single Abelian link derivative `d_l H_W`
    /// in `O(N_links * spin_dim^2)` time, returning `Omega(d_s, d_l)` for all links `l`.
    pub fn contract_dual_all_abelian_links(
        &self,
        lat: &GaugeLattice,
        hops: &SpinHopBlocks,
        m_dual: &[C64],
        u1_angles: &[f64],
        q_charge: f64,
        scale_factor: f64,
    ) -> Vec<f64> {
        let sd = lat.spinor_components;
        let half_sd = sd / 2;
        let n = self.n;
        let iq_sc = C64::new(0.0, q_charge * scale_factor);
        let mut out = vec![0.0_f64; lat.link_count()];
        for site in 0..lat.site_count {
            for d in 0..lat.dirs_per_site {
                let link_idx = site * lat.dirs_per_site + d;
                let tgt = lat.target[site][d];
                let bc = lat.bc_sign[site][d];
                let th = q_charge * u1_angles[link_idx];
                let du1 = C64::new(bc * th.cos(), bc * th.sin()) * iq_sc;
                let du1c = du1.conj();
                let f_blk = &hops.fwd[d];
                let b_blk = &hops.bwd[d];
                let mut tr_im = 0.0_f64;
                for sr in 0..sd {
                    let g5 = if sr < half_sd { 1.0 } else { -1.0 };
                    for sc in 0..sd {
                        let fs = f_blk[sr * sd + sc];
                        if fs.norm_sqr() > 0.0 {
                            let d_val = fs * du1 * g5; // D[site*sd+sr, tgt*sd+sc]
                            let m_val = m_dual[(tgt * sd + sc) * n + (site * sd + sr)];
                            tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                        }
                        let bs = b_blk[sr * sd + sc];
                        if bs.norm_sqr() > 0.0 {
                            let d_val = bs * du1c * g5; // D[tgt*sd+sr, site*sd+sc]
                            let m_val = m_dual[(site * sd + sc) * n + (tgt * sd + sr)];
                            tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                        }
                    }
                }
                out[link_idx] = -2.0 * tr_im;
            }
        }
        out
    }

    /// Contract a curvature dual matrix `m_dual` against EVERY single `SU(2)_L x U(1)_Y` link
    /// (both `U(1)_Y` derivative and all 3 `su(2)` Lie-algebra coordinates) in `O(N_links * 64)`.
    /// Returns `(u1_link_components, su2_link_components_3)`.
    pub fn contract_dual_all_electroweak_links(
        &self,
        lat: &GaugeLattice,
        hops: &SpinHopBlocks,
        m_dual: &[C64],
        su2_links: &[Su2],
        su2_log_vecs: &[[f64; 3]],
        u1_angles: &[f64],
        q_y: f64,
        s_homotopy: f64,
    ) -> (Vec<f64>, Vec<[f64; 3]>) {
        let n = self.n;
        let n_links = lat.link_count();
        let mut out_u1 = vec![0.0_f64; n_links];
        let mut out_su2 = vec![[0.0_f64; 3]; n_links];
        let iq_s = C64::new(0.0, q_y * s_homotopy);
        for site in 0..lat.site_count {
            for d in 0..lat.dirs_per_site {
                let link_idx = site * lat.dirs_per_site + d;
                let tgt = lat.target[site][d];
                let bc = lat.bc_sign[site][d];
                let th = q_y * u1_angles[link_idx];
                let u1 = C64::new(bc * th.cos(), bc * th.sin());
                let u2 = su2_links[link_idx].to_mat2();
                let f_blk = &hops.fwd[d];
                let b_blk = &hops.bwd[d];

                let contract_mat2 = |du_fwd: [[C64; 2]; 2]| -> f64 {
                    let du_bwd = [
                        [du_fwd[0][0].conj(), du_fwd[1][0].conj()],
                        [du_fwd[0][1].conj(), du_fwd[1][1].conj()],
                    ];
                    let mut tr_im = 0.0_f64;
                    for sr in 0..4 {
                        let g5 = if sr < 2 { 1.0 } else { -1.0 };
                        for sc in 0..4 {
                            let fs = f_blk[sr * 4 + sc] * g5;
                            let bs = b_blk[sr * 4 + sc] * g5;
                            if fs.norm_sqr() > 0.0 {
                                for ca in 0..2 {
                                    let row = (site * 4 + sr) * 2 + ca;
                                    let col_base = (tgt * 4 + sc) * 2;
                                    for cb in 0..2 {
                                        let d_val = fs * du_fwd[ca][cb];
                                        let m_val = m_dual[(col_base + cb) * n + row];
                                        tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                                    }
                                }
                            }
                            if bs.norm_sqr() > 0.0 {
                                for ca in 0..2 {
                                    let row = (tgt * 4 + sr) * 2 + ca;
                                    let col_base = (site * 4 + sc) * 2;
                                    for cb in 0..2 {
                                        let d_val = bs * du_bwd[ca][cb];
                                        let m_val = m_dual[(col_base + cb) * n + row];
                                        tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                                    }
                                }
                            }
                        }
                    }
                    -2.0 * tr_im
                };

                // U(1)_Y component:
                let du1 = u1 * iq_s;
                let du_fwd_y = [
                    [u2[0][0] * du1, u2[0][1] * du1],
                    [u2[1][0] * du1, u2[1][1] * du1],
                ];
                out_u1[link_idx] = contract_mat2(du_fwd_y);

                // SU(2)_L Lie-algebra components a in {0, 1, 2}:
                let vs = [
                    s_homotopy * su2_log_vecs[link_idx][0],
                    s_homotopy * su2_log_vecs[link_idx][1],
                    s_homotopy * su2_log_vecs[link_idx][2],
                ];
                for a in 0..3 {
                    let mut dv = [0.0_f64; 3];
                    dv[a] = s_homotopy;
                    let dq = Su2::dexp_tangent(vs, dv);
                    let du2 = dq.to_mat2();
                    let du_fwd_a = [
                        [du2[0][0] * u1, du2[0][1] * u1],
                        [du2[1][0] * u1, du2[1][1] * u1],
                    ];
                    out_su2[link_idx][a] = contract_mat2(du_fwd_a);
                }
            }
        }
        (out_u1, out_su2)
    }
}

/// Result of computing the exact homotopy measure current `j_eta^{hom}(U)` along the straight-line
/// homotopy `A(s) = A_0 + s * (A - A_0)` for `s in [0, 1]`.
#[derive(Clone, Debug)]
pub struct HomotopyCurrentResult {
    /// Measure current components `j_l^{hom}` for every link `l` (so `j_eta = sum_l j_l * eta_l`).
    pub j_links: Vec<f64>,
    /// Minimum spectral gap `min |lambda(H_W(U_s))|` across all quadrature nodes `s`.
    pub min_abs_hw_path: f64,
    /// Whether any `H_W` eigenvalue crossed zero (`top_q(U_s) != top_q_base`) along the homotopy.
    pub sector_crossing: bool,
    /// Site-integrated covariant anomaly integral `int_0^1 ds Tr_{spin}(sgn(H_W(U_s))_{x,x})` (for local cohomology).
    pub integrated_site_trace_sgn: Vec<f64>,
}

/// Compute the exact Abelian homotopy measure current `j_links` for a single left-handed fermion of charge `q_charge`
/// along `A(s) = base_angles + s * (angles - base_angles)` using Gauss-Legendre quadrature of order `gl_order` (`8` or `12`).
pub fn compute_abelian_homotopy_current(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    base_angles: &[f64],
    angles: &[f64],
    q_charge: f64,
    m0: f64,
    gl_order: usize,
    expected_top_q: i32,
) -> Option<HomotopyCurrentResult> {
    let n_links = lat.link_count();
    let delta: Vec<f64> = (0..n_links).map(|i| angles[i] - base_angles[i]).collect();
    let nodes = gauss_legendre_01(gl_order);

    let per_node: Vec<Option<(f64, Vec<f64>, Vec<f64>, f64, bool)>> = nodes
        .par_iter()
        .map(|&(s, w)| {
            let a_s: Vec<f64> = (0..n_links).map(|i| base_angles[i] + s * delta[i]).collect();
            let hw = build_hw_abelian(lat, hops, &a_s, q_charge, m0);
            let spec = OverlapSpectrum::solve(
                &hw,
                lat.site_count * lat.spinor_components,
                lat.spinor_components,
                1,
            )?;
            let crossed = spec.top_q != expected_top_q;
            let dhw_s = build_dhw_abelian(lat, hops, &a_s, &delta, q_charge);
            let m_dual = spec.curvature_dual_matrix(&dhw_s);
            let omega_l = spec.contract_dual_all_abelian_links(lat, hops, &m_dual, &a_s, q_charge, s);
            let tr_sgn = spec.site_trace_sgn_diagonal(lat.site_count);
            Some((w, omega_l, tr_sgn, spec.min_abs_hw, crossed))
        })
        .collect();

    let mut j_links = vec![0.0_f64; n_links];
    let mut int_sgn = vec![0.0_f64; lat.site_count];
    let mut min_hw = f64::INFINITY;
    let mut crossed = false;
    for item in per_node {
        match item {
            Some((w, omega_l, tr_sgn, hw_gap, cr)) => {
                min_hw = min_hw.min(hw_gap);
                if cr {
                    crossed = true;
                }
                for i in 0..n_links {
                    j_links[i] += w * omega_l[i];
                }
                for x in 0..lat.site_count {
                    int_sgn[x] += w * tr_sgn[x];
                }
            }
            None => {
                return Some(HomotopyCurrentResult {
                    j_links,
                    min_abs_hw_path: 0.0,
                    sector_crossing: true,
                    integrated_site_trace_sgn: int_sgn,
                });
            }
        }
    }

    Some(HomotopyCurrentResult {
        j_links,
        min_abs_hw_path: min_hw,
        sector_crossing: crossed,
        integrated_site_trace_sgn: int_sgn,
    })
}

/// Result of computing the non-Abelian `SU(2)_L x U(1)_Y` homotopy measure current.
pub struct ElectroweakHomotopyResult {
    pub j_u1_links: Vec<f64>,
    pub j_su2_log_links: Vec<[f64; 3]>,
    pub integrated_site_trace_sgn: Vec<f64>,
    pub min_abs_hw_path: f64,
    pub sector_crossing: bool,
}

/// Compute the exact non-Abelian `SU(2)_L x U(1)_Y` homotopy measure current along
/// `U_{SU(2)}(s) = base_su2 * exp(s * X)` and `A_Y(s) = base_u1 + s * (u1 - base_u1)`
/// for a doublet of hypercharge `q_y`.
pub fn compute_electroweak_homotopy_current(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    base_su2: &[Su2],
    su2_log_vecs: &[[f64; 3]],
    base_u1: &[f64],
    u1_angles: &[f64],
    q_y: f64,
    m0: f64,
    gl_order: usize,
    expected_top_q: i32,
) -> ElectroweakHomotopyResult {
    let n_links = lat.link_count();
    let d_u1: Vec<f64> = (0..n_links).map(|i| u1_angles[i] - base_u1[i]).collect();
    let nodes = gauss_legendre_01(gl_order);

    // Evaluate all Gauss-Legendre nodes in parallel, collecting in deterministic index order before sequential summation!
    let per_node: Vec<Option<(f64, Vec<f64>, Vec<[f64; 3]>, Vec<f64>, f64, bool)>> = nodes
        .par_iter()
        .map(|&(s, w)| {
            let a_s: Vec<f64> = (0..n_links).map(|i| base_u1[i] + s * d_u1[i]).collect();
            let mut u_s = Vec::with_capacity(n_links);
            let mut du_ds = Vec::with_capacity(n_links);
            for i in 0..n_links {
                let v = su2_log_vecs[i];
                let vs = [s * v[0], s * v[1], s * v[2]];
                let exp_vs = Su2::from_exp(vs);
                let q_s = base_su2[i].mul(exp_vs).normalized();
                let dq_s = base_su2[i].mul(Su2::dexp_tangent(vs, v));
                u_s.push(q_s);
                du_ds.push(dq_s);
            }
            let hw = build_hw_su2_u1(lat, hops, &u_s, &a_s, q_y, m0);
            let spec = OverlapSpectrum::solve(&hw, lat.site_count * 8, 4, 2)?;
            let crossed = spec.top_q != expected_top_q;
            let dhw_s = build_dhw_su2_u1(lat, hops, &u_s, &du_ds, &a_s, &d_u1, q_y);
            let m_dual = spec.curvature_dual_matrix(&dhw_s);
            let (ju, js) = contract_dual_electroweak_with_base(
                lat,
                hops,
                &spec,
                &m_dual,
                base_su2,
                &u_s,
                su2_log_vecs,
                &a_s,
                q_y,
                s,
            );
            let d_s = spec.site_trace_sgn_diagonal(lat.site_count);
            Some((w, ju, js, d_s, spec.min_abs_hw, crossed))
        })
        .collect();

    let mut j_u1 = vec![0.0_f64; n_links];
    let mut j_su2 = vec![[0.0_f64; 3]; n_links];
    let mut int_sgn = vec![0.0_f64; lat.site_count];
    let mut min_hw = f64::INFINITY;
    let mut crossed = false;
    for item in per_node {
        match item {
            Some((w, ju, js, d_s, hw_gap, cr)) => {
                min_hw = min_hw.min(hw_gap);
                if cr {
                    crossed = true;
                }
                for i in 0..n_links {
                    j_u1[i] += w * ju[i];
                    for a in 0..3 {
                        j_su2[i][a] += w * js[i][a];
                    }
                }
                for x in 0..lat.site_count {
                    int_sgn[x] += w * d_s[x];
                }
            }
            None => {
                return ElectroweakHomotopyResult {
                    j_u1_links: j_u1,
                    j_su2_log_links: j_su2,
                    integrated_site_trace_sgn: int_sgn,
                    min_abs_hw_path: 0.0,
                    sector_crossing: true,
                };
            }
        }
    }
    ElectroweakHomotopyResult {
        j_u1_links: j_u1,
        j_su2_log_links: j_su2,
        integrated_site_trace_sgn: int_sgn,
        min_abs_hw_path: min_hw,
        sector_crossing: crossed,
    }
}

fn contract_dual_electroweak_with_base(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    spec: &OverlapSpectrum,
    m_dual: &[C64],
    base_su2: &[Su2],
    u_s: &[Su2],
    su2_log_vecs: &[[f64; 3]],
    a_s: &[f64],
    q_y: f64,
    s_homotopy: f64,
) -> (Vec<f64>, Vec<[f64; 3]>) {
    let n = spec.n;
    let n_links = lat.link_count();
    let mut out_u1 = vec![0.0_f64; n_links];
    let mut out_su2 = vec![[0.0_f64; 3]; n_links];
    let iq_s = C64::new(0.0, q_y * s_homotopy);
    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let link_idx = site * lat.dirs_per_site + d;
            let tgt = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let th = q_y * a_s[link_idx];
            let u1 = C64::new(bc * th.cos(), bc * th.sin());
            let u2 = u_s[link_idx].to_mat2();
            let f_blk = &hops.fwd[d];
            let b_blk = &hops.bwd[d];

            let contract_mat2 = |du_fwd: [[C64; 2]; 2]| -> f64 {
                let du_bwd = [
                    [du_fwd[0][0].conj(), du_fwd[1][0].conj()],
                    [du_fwd[0][1].conj(), du_fwd[1][1].conj()],
                ];
                let mut tr_im = 0.0_f64;
                for sr in 0..4 {
                    let g5 = if sr < 2 { 1.0 } else { -1.0 };
                    for sc in 0..4 {
                        let fs = f_blk[sr * 4 + sc] * g5;
                        let bs = b_blk[sr * 4 + sc] * g5;
                        if fs.norm_sqr() > 0.0 {
                            for ca in 0..2 {
                                let row = (site * 4 + sr) * 2 + ca;
                                let col_base = (tgt * 4 + sc) * 2;
                                for cb in 0..2 {
                                    let d_val = fs * du_fwd[ca][cb];
                                    let m_val = m_dual[(col_base + cb) * n + row];
                                    tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                                }
                            }
                        }
                        if bs.norm_sqr() > 0.0 {
                            for ca in 0..2 {
                                let row = (tgt * 4 + sr) * 2 + ca;
                                let col_base = (site * 4 + sc) * 2;
                                for cb in 0..2 {
                                    let d_val = bs * du_bwd[ca][cb];
                                    let m_val = m_dual[(col_base + cb) * n + row];
                                    tr_im += m_val.re * d_val.im + m_val.im * d_val.re;
                                }
                            }
                        }
                    }
                }
                -2.0 * tr_im
            };

            let du1 = u1 * iq_s;
            out_u1[link_idx] = contract_mat2([
                [u2[0][0] * du1, u2[0][1] * du1],
                [u2[1][0] * du1, u2[1][1] * du1],
            ]);

            let vs = [
                s_homotopy * su2_log_vecs[link_idx][0],
                s_homotopy * su2_log_vecs[link_idx][1],
                s_homotopy * su2_log_vecs[link_idx][2],
            ];
            for a in 0..3 {
                let mut dv = [0.0_f64; 3];
                dv[a] = s_homotopy;
                let dq = base_su2[link_idx].mul(Su2::dexp_tangent(vs, dv));
                let du2 = dq.to_mat2();
                out_su2[link_idx][a] = contract_mat2([
                    [du2[0][0] * u1, du2[0][1] * u1],
                    [du2[1][0] * u1, du2[1][1] * u1],
                ]);
            }
        }
    }
    (out_u1, out_su2)
}

/// Orthonormal reference frames `(W_0, V_0)` for polar-projected chiral determinant phases on `Q = 0`.
pub struct ReferenceFrames {
    pub n_dim: usize,
    pub m_dim: usize,
    pub w0_dag: Vec<C64>,
    pub v0: Vec<C64>,
    pub v0_dag: Vec<C64>,
}

impl ReferenceFrames {
    /// Build canonical `Q = 0` reference frames (`W_0` spanning `P_+ = (I + gamma_5)/2`,
    /// `V_0` spanning `P_free = (I + sgn(H_W(0)))/2`) on any 2D or 4D `GaugeLattice`.
    pub fn build_abelian(lat: &GaugeLattice, hops: &SpinHopBlocks) -> Self {
        let zero = vec![0.0_f64; lat.link_count()];
        let hw = build_hw_abelian(lat, hops, &zero, 0.0, OVERLAP_MASS_M0);
        let sd = lat.spinor_components;
        let half_sd = sd / 2;
        let n = lat.site_count * sd;
        let m = n / 2;
        let spec = OverlapSpectrum::solve(&hw, n, sd, 1).expect("Free H_W must be gapped");
        assert_eq!(spec.top_q, 0);
        assert!(spec.min_abs_hw > 0.99, "Free H_W spectral gap must exceed 0.99");
        let (gw_err, p2_err, _) = spec.verify_gw_and_projector();
        assert!(gw_err < 1e-12 && p2_err < 1e-12, "Free overlap identities failed");
        let (_, dov) = spec.sgn_and_dov();

        let mut w0 = vec![C64::new(0.0, 0.0); n * m];
        let mut cw = 0usize;
        for site in 0..lat.site_count {
            for spin in 0..half_sd {
                w0[(site * sd + spin) * m + cw] = C64::new(1.0, 0.0);
                cw += 1;
            }
        }
        let mut v0 = vec![C64::new(0.0, 0.0); n * m];
        for c in 0..m {
            for r in 0..n {
                v0[r * m + c] = spec.vecs[(spec.k_neg + c) * n + r];
            }
        }
        let v0_dag = cmat_dag(&v0, n, m);
        let mut w0_dag = cmat_dag(&w0, n, m);
        let m_free = cmat_mul(&cmat_mul(&w0_dag, m, n, &dov, n), m, n, &v0, m);
        let (_, free_ph) = complex_lu_det(&m_free, m).expect("Free chiral block invertible");
        // Rotate column 0 of W_0 by e^{i free_ph} so the free chiral determinant phase is identically 0!
        let rot = C64::from_polar(1.0, free_ph);
        for r in 0..n {
            w0[r * m] *= rot;
        }
        w0_dag = cmat_dag(&w0, n, m);

        Self {
            n_dim: n,
            m_dim: m,
            w0_dag,
            v0,
            v0_dag,
        }
    }
}

pub struct ChiralPolarBlock {
    pub v_frame: Vec<C64>,
    pub phase: f64,
}

/// Evaluate polar-projected left-handed chiral determinant block `M = W_0^dag D_ov V_pol` (`Q = 0`)
/// directly from an already-computed `OverlapSpectrum`.
pub fn eval_polar_block_from_spectrum(
    spec: &OverlapSpectrum,
    frames: &ReferenceFrames,
) -> Option<ChiralPolarBlock> {
    if spec.top_q != 0 {
        return None;
    }
    let n = frames.n_dim;
    let m = frames.m_dim;
    let p = spec.projector_p();
    let (_, dov) = spec.sgn_and_dov();
    let p_v0 = cmat_mul(&p, n, n, &frames.v0, m);
    let g_mat = cmat_mul(&frames.v0_dag, m, n, &p_v0, m);
    let (g_vals, g_vecs) = hermitian_eig(&g_mat, m);
    if g_vals[0] < OVERLAP_FRAME_FLOOR {
        return None;
    }
    let mut g_inv_sqrt = vec![C64::new(0.0, 0.0); m * m];
    for k in 0..m {
        let sc = 1.0 / g_vals[k].sqrt();
        let k_off = k * m;
        for i in 0..m {
            let ui = g_vecs[k_off + i] * sc;
            for j in 0..m {
                g_inv_sqrt[i * m + j] += ui * g_vecs[k_off + j].conj();
            }
        }
    }
    let v_frame = cmat_mul(&p_v0, n, m, &g_inv_sqrt, m);
    let m_ov = cmat_mul(&cmat_mul(&frames.w0_dag, m, n, &dov, n), m, n, &v_frame, m);
    let (_, phase) = complex_lu_det(&m_ov, m)?;
    Some(ChiralPolarBlock { v_frame, phase })
}

/// Evaluate polar-projected left-handed chiral determinant block `M = W_0^dag D_ov V_pol` (`Q = 0`).
pub fn eval_abelian_polar_block(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
    q_charge: f64,
) -> Option<ChiralPolarBlock> {
    let hw = build_hw_abelian(lat, hops, u1_angles, q_charge, OVERLAP_MASS_M0);
    let sd = lat.spinor_components;
    let spec = OverlapSpectrum::solve(&hw, frames.n_dim, sd, 1)?;
    eval_polar_block_from_spectrum(&spec, frames)
}

/// Evaluate discrete Bargmann parallel-transport phase `arg det(V_a^dag V_b)` between two `n x m` frames.
pub fn frame_overlap_phase(va: &[C64], vb: &[C64], n: usize, m: usize) -> Option<f64> {
    let va_dag = cmat_dag(va, n, m);
    let ov = cmat_mul(&va_dag, m, n, vb, m);
    let (_, ph) = complex_lu_det(&ov, m)?;
    Some(ph)
}

/// Construct an exact constant-flux `U(1)` gauge connection on a 2D `Z^2` torus (`Q = m01`)
/// or 4D orthogonal `Z^4` / `D_4` torus (`Q = m01 * m23`) using exact Landau gauge on ambient `Z^4`
/// plus exact midpoint parallel transport onto `D_4` diagonal links.
pub fn build_constant_flux_u1(lat: &GaugeLattice, m01: i32, m23: i32) -> Vec<f64> {
    let dims = lat.ortho_dims.expect("Constant-flux U(1) requires orthogonal torus dimensions");
    let l0 = dims[0];
    let l1 = dims[1];
    let l2 = dims[2];
    let l3 = dims[3];
    let f01 = 2.0 * PI * (m01 as f64) / ((l0 * l1) as f64);
    let f23 = if lat.spacetime_dimension == 4 {
        2.0 * PI * (m23 as f64) / ((l2 * l3) as f64)
    } else {
        0.0
    };

    // Ambient Z^4 directed link angle from site x along signed axis step (mu, dir in {+1, -1}):
    let z4_step_angle = |x: [usize; 4], mu: usize, step: i32| -> (f64, [usize; 4]) {
        let mut y = x;
        if step > 0 {
            let ang = match mu {
                0 => {
                    if x[0] + 1 == l0 {
                        -f01 * (l0 as f64) * (x[1] as f64)
                    } else {
                        0.0
                    }
                }
                1 => f01 * (x[0] as f64),
                2 => {
                    if x[2] + 1 == l2 {
                        -f23 * (l2 as f64) * (x[3] as f64)
                    } else {
                        0.0
                    }
                }
                3 => f23 * (x[2] as f64),
                _ => 0.0,
            };
            y[mu] = (x[mu] + 1) % dims[mu];
            (ang, y)
        } else {
            y[mu] = (x[mu] + dims[mu] - 1) % dims[mu];
            let ang = match mu {
                0 => {
                    if y[0] + 1 == l0 {
                        -f01 * (l0 as f64) * (y[1] as f64)
                    } else {
                        0.0
                    }
                }
                1 => f01 * (y[0] as f64),
                2 => {
                    if y[2] + 1 == l2 {
                        -f23 * (l2 as f64) * (y[3] as f64)
                    } else {
                        0.0
                    }
                }
                3 => f23 * (y[2] as f64),
                _ => 0.0,
            };
            (-ang, y)
        }
    };

    let mut out = vec![0.0_f64; lat.link_count()];
    for s in 0..lat.site_count {
        let x = lat.site_coords[s];
        for d in 0..lat.dirs_per_site {
            let v = lat.dir_vectors[d];
            let mut nz = Vec::new();
            for mu in 0..lat.spacetime_dimension {
                if v[mu] != 0 {
                    nz.push((mu, v[mu]));
                }
            }
            let ang = if nz.len() == 1 {
                z4_step_angle(x, nz[0].0, nz[0].1).0
            } else {
                // D_4 diagonal link e = s_a e_a + s_b e_b: exact midpoint of the two L-paths (branch-cut safe!)
                let (a1, mid1) = z4_step_angle(x, nz[0].0, nz[0].1);
                let (a2, _) = z4_step_angle(mid1, nz[1].0, nz[1].1);
                let phi1 = a1 + a2;
                let (b1, mid2) = z4_step_angle(x, nz[1].0, nz[1].1);
                let (b2, _) = z4_step_angle(mid2, nz[0].0, nz[0].1);
                let phi2 = b1 + b2;
                phi1 + 0.5 * wrap_angle_rad(phi2 - phi1)
            };
            out[s * lat.dirs_per_site + d] = wrap_angle_rad(ang);
        }
    }
    out
}

/// Shortest periodic Cartesian 4D displacement `x(site) - center` in `R^4`
/// (in lattice-spacing units where nearest-neighbor distance is `sqrt(2)` on `D_4` and `1` on `Z^4`).
pub fn periodic_cartesian_displacement(lat: &GaugeLattice, site: usize, center: [f64; 4]) -> [f64; 4] {
    if let Some(l) = lat.isotropic_l {
        let ca = lat.site_coords[site];
        let lf = l as i32;
        let mut best = [0.0_f64; 4];
        let mut best_sq = f64::INFINITY;
        for s0 in -1..=1 {
            for s1 in -1..=1 {
                for s2 in -1..=1 {
                    for s3 in -1..=1 {
                        let d0 = (ca[0] as i32 + s0 * lf) as f64;
                        let d1 = (ca[1] as i32 + s1 * lf) as f64;
                        let d2 = (ca[2] as i32 + s2 * lf) as f64;
                        let d3 = (ca[3] as i32 + s3 * lf) as f64;
                        let x0 = d0 - center[0];
                        let x1 = (-d0 + d1) - center[1];
                        let x2 = (-d1 + d2 + d3) - center[2];
                        let x3 = (-d2 + d3) - center[3];
                        let sq = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3;
                        if sq < best_sq {
                            best_sq = sq;
                            best = [x0, x1, x2, x3];
                        }
                    }
                }
            }
        }
        best
    } else {
        let dims = lat.ortho_dims.expect("ortho_dims");
        let ca = lat.site_coords[site];
        let mut out = [0.0_f64; 4];
        for mu in 0..4 {
            let lf = dims[mu] as f64;
            let mut dm = (ca[mu] as f64) - center[mu];
            while dm > 0.5 * lf {
                dm -= lf;
            }
            while dm <= -0.5 * lf {
                dm += lf;
            }
            out[mu] = dm;
        }
        out
    }
}

/// Construct an exact periodic `Q = +1` (or `Q = -1` if `anti_instanton == true`) `SU(2)` BPST instanton
/// via the conformal stereographic quaternionic Hopf bundle `S^7 -> S^4` pulled back onto the 4-torus
/// with instanton radius `rho` and smooth boundary cutoff `r_cut` centered at Cartesian point `center`.
/// Works identically on 4D `D_4/(L D_4)`, orthogonal `D_4`, and 4D `Z^4` tori!
pub fn build_hopf_bpst_su2_instanton(
    lat: &GaugeLattice,
    center: [f64; 4],
    rho: f64,
    r_cut: f64,
    anti_instanton: bool,
) -> Vec<Su2> {
    assert_eq!(lat.spacetime_dimension, 4);
    let mut psi0 = vec![Su2::ZERO; lat.site_count];
    let mut psi1 = vec![Su2::ID; lat.site_count];
    for s in 0..lat.site_count {
        let d = periodic_cartesian_displacement(lat, s, center);
        let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3];
        let r = r2.sqrt();
        if r >= r_cut {
            psi0[s] = Su2::ZERO;
            psi1[s] = Su2::ID;
        } else {
            let u = r / r_cut;
            let r_eff = r / (1.0 - u * u);
            let rho2 = rho * rho;
            let re2 = r_eff * r_eff;
            let y4 = (rho2 - re2) / (rho2 + re2);
            let c_north = (0.5 * (1.0 + y4)).max(0.0).sqrt();
            let c_south = (0.5 * (1.0 - y4)).max(0.0).sqrt();
            let q_dir = if r < 1e-14 {
                Su2::ID
            } else {
                let raw = Su2::new(d[3] / r, d[0] / r, d[1] / r, d[2] / r).normalized();
                if anti_instanton { raw.conj() } else { raw }
            };
            psi0[s] = q_dir.conj().scale(c_north);
            psi1[s] = Su2::new(c_south, 0.0, 0.0, 0.0);
        }
    }

    let mut links = vec![Su2::ID; lat.link_count()];
    for s in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let t = lat.target[s][d];
            let p_link = psi0[s].conj().mul(psi0[t]).add(psi1[s].conj().mul(psi1[t]));
            links[s * lat.dirs_per_site + d] = p_link.normalized();
        }
    }
    links
}

/// Apply a site-local `SU(2)` gauge transformation `U_{x,d} -> g(x) U_{x,d} g(x + e_d)^dag`.
pub fn apply_su2_gauge_transform(lat: &GaugeLattice, links: &[Su2], g_site: &[Su2]) -> Vec<Su2> {
    let mut out = vec![Su2::ID; links.len()];
    for s in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let t = lat.target[s][d];
            let idx = s * lat.dirs_per_site + d;
            out[idx] = g_site[s].mul(links[idx]).mul(g_site[t].conj()).normalized();
        }
    }
    out
}

/// Real-analytic Hopf suspension `g_W : S^4 -> SU(2)` generating `pi_4(SU(2)) = Z_2`:
/// south pole `y_4 = -1` -> `+I`, north pole `y_4 = +1` -> `-I`, equator `y_4 = 0` -> `i (eta_H . sigma)`.
pub fn hopf_suspension_s4_to_su2(y: [f64; 5]) -> Su2 {
    let y4 = y[4].clamp(-1.0, 1.0);
    let w = -(0.5 * PI * y4).sin();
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
    Su2::new(w, f * n1, f * n2, f * n3).normalized()
}

/// Degree-1 map `T^4 -> S^4` with quadratic radial profile `theta(r) = pi (r / r_cut)^2`,
/// placing all 24 `D_4` nearest neighbors (`r = sqrt(2)`) directly onto the equator `y_4 = 0` when `r_cut = 2.0`.
pub fn torus_to_s4_quadratic(lat: &GaugeLattice, site: usize, origin: usize, r_cut: f64) -> [f64; 5] {
    let d = if let Some(l) = lat.isotropic_l {
        let ca = lat.site_coords[site];
        let cb = lat.site_coords[origin];
        let lf = l as i32;
        let mut best = [0.0_f64; 4];
        let mut best_sq = f64::INFINITY;
        for s0 in -1..=1 {
            for s1 in -1..=1 {
                for s2 in -1..=1 {
                    for s3 in -1..=1 {
                        let d0 = (ca[0] as i32 - cb[0] as i32 + s0 * lf) as f64;
                        let d1 = (ca[1] as i32 - cb[1] as i32 + s1 * lf) as f64;
                        let d2 = (ca[2] as i32 - cb[2] as i32 + s2 * lf) as f64;
                        let d3 = (ca[3] as i32 - cb[3] as i32 + s3 * lf) as f64;
                        let x0 = d0;
                        let x1 = -d0 + d1;
                        let x2 = -d1 + d2 + d3;
                        let x3 = -d2 + d3;
                        let sq = x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3;
                        if sq < best_sq {
                            best_sq = sq;
                            best = [x0, x1, x2, x3];
                        }
                    }
                }
            }
        }
        best
    } else {
        let dims = lat.ortho_dims.expect("ortho_dims");
        let ca = lat.site_coords[site];
        let cb = lat.site_coords[origin];
        let mut out = [0.0_f64; 4];
        for mu in 0..4 {
            let lf = dims[mu] as f64;
            let mut dm = (ca[mu] as f64) - (cb[mu] as f64);
            while dm > 0.5 * lf {
                dm -= lf;
            }
            while dm <= -0.5 * lf {
                dm += lf;
            }
            out[mu] = dm;
        }
        out
    };
    let r2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3];
    let r = r2.sqrt();
    if r >= r_cut {
        return [0.0, 0.0, 0.0, 0.0, -1.0];
    }
    if r < 1e-14 {
        return [0.0, 0.0, 0.0, 0.0, 1.0];
    }
    let th = PI * (r2 / (r_cut * r_cut));
    let s = th.sin() / r;
    [d[0] * s, d[1] * s, d[2] * s, d[3] * s, th.cos()]
}
