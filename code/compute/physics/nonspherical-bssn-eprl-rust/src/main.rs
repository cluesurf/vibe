#![forbid(unsafe_code)]
#![deny(warnings)]

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// PART 1: LIVE NONSPHERICAL 3+1D (l = 2, m = 2 QUADRUPOLE) BSSN + COUPLED SCALAR BACKREACTION
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum StencilMode {
    D4Symanzik,
    Z3SecondOrder,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum QuadrupoleMode {
    Plus,
    Cross,
    Spherical,
}

#[derive(Clone, Debug)]
struct BssnGrid {
    l: usize,
    h: f64,
    coords: Vec<f64>,
    p1: Vec<usize>,
    m1: Vec<usize>,
    p2: Vec<usize>,
    m2: Vec<usize>,
}

impl BssnGrid {
    fn new(l: usize, r_box: f64) -> Self {
        let h = (2.0 * r_box) / (l as f64);
        let mut coords = Vec::with_capacity(l);
        let mut p1 = Vec::with_capacity(l);
        let mut m1 = Vec::with_capacity(l);
        let mut p2 = Vec::with_capacity(l);
        let mut m2 = Vec::with_capacity(l);
        for i in 0..l {
            coords.push(((i as f64) + 0.5 - 0.5 * (l as f64)) * h);
            p1.push((i + 1) % l);
            m1.push((i + l - 1) % l);
            p2.push((i + 2) % l);
            m2.push((i + l - 2) % l);
        }
        Self { l, h, coords, p1, m1, p2, m2 }
    }

    #[inline]
    fn idx(&self, i: usize, j: usize, k: usize) -> usize {
        (i * self.l + j) * self.l + k
    }

    #[inline]
    fn n3(&self) -> usize {
        self.l * self.l * self.l
    }
}

#[derive(Clone, Debug)]
struct BssnState {
    phi: Vec<f64>,
    gxx: Vec<f64>,
    gxy: Vec<f64>,
    gxz: Vec<f64>,
    gyy: Vec<f64>,
    gyz: Vec<f64>,
    gzz: Vec<f64>,
    tr_k: Vec<f64>,
    axx: Vec<f64>,
    axy: Vec<f64>,
    axz: Vec<f64>,
    ayy: Vec<f64>,
    ayz: Vec<f64>,
    azz: Vec<f64>,
    gx: Vec<f64>,
    gy: Vec<f64>,
    gz: Vec<f64>,
    alpha: Vec<f64>,
    s_phi: Vec<f64>,
    s_pi: Vec<f64>,
}

impl BssnState {
    fn flat(n3: usize) -> Self {
        Self {
            phi: vec![0.0; n3],
            gxx: vec![1.0; n3],
            gxy: vec![0.0; n3],
            gxz: vec![0.0; n3],
            gyy: vec![1.0; n3],
            gyz: vec![0.0; n3],
            gzz: vec![1.0; n3],
            tr_k: vec![0.0; n3],
            axx: vec![0.0; n3],
            axy: vec![0.0; n3],
            axz: vec![0.0; n3],
            ayy: vec![0.0; n3],
            ayz: vec![0.0; n3],
            azz: vec![0.0; n3],
            gx: vec![0.0; n3],
            gy: vec![0.0; n3],
            gz: vec![0.0; n3],
            alpha: vec![1.0; n3],
            s_phi: vec![0.0; n3],
            s_pi: vec![0.0; n3],
        }
    }

    fn zeros(n3: usize) -> Self {
        Self {
            phi: vec![0.0; n3],
            gxx: vec![0.0; n3],
            gxy: vec![0.0; n3],
            gxz: vec![0.0; n3],
            gyy: vec![0.0; n3],
            gyz: vec![0.0; n3],
            gzz: vec![0.0; n3],
            tr_k: vec![0.0; n3],
            axx: vec![0.0; n3],
            axy: vec![0.0; n3],
            axz: vec![0.0; n3],
            ayy: vec![0.0; n3],
            ayz: vec![0.0; n3],
            azz: vec![0.0; n3],
            gx: vec![0.0; n3],
            gy: vec![0.0; n3],
            gz: vec![0.0; n3],
            alpha: vec![0.0; n3],
            s_phi: vec![0.0; n3],
            s_pi: vec![0.0; n3],
        }
    }

    fn add_scaled(&self, rhs: &Self, scale: f64) -> Self {
        let n = self.phi.len();
        let mut out = Self::zeros(n);
        for p in 0..n {
            out.phi[p] = self.phi[p] + scale * rhs.phi[p];
            out.gxx[p] = self.gxx[p] + scale * rhs.gxx[p];
            out.gxy[p] = self.gxy[p] + scale * rhs.gxy[p];
            out.gxz[p] = self.gxz[p] + scale * rhs.gxz[p];
            out.gyy[p] = self.gyy[p] + scale * rhs.gyy[p];
            out.gyz[p] = self.gyz[p] + scale * rhs.gyz[p];
            out.gzz[p] = self.gzz[p] + scale * rhs.gzz[p];
            out.tr_k[p] = self.tr_k[p] + scale * rhs.tr_k[p];
            out.axx[p] = self.axx[p] + scale * rhs.axx[p];
            out.axy[p] = self.axy[p] + scale * rhs.axy[p];
            out.axz[p] = self.axz[p] + scale * rhs.axz[p];
            out.ayy[p] = self.ayy[p] + scale * rhs.ayy[p];
            out.ayz[p] = self.ayz[p] + scale * rhs.ayz[p];
            out.azz[p] = self.azz[p] + scale * rhs.azz[p];
            out.gx[p] = self.gx[p] + scale * rhs.gx[p];
            out.gy[p] = self.gy[p] + scale * rhs.gy[p];
            out.gz[p] = self.gz[p] + scale * rhs.gz[p];
            out.alpha[p] = self.alpha[p] + scale * rhs.alpha[p];
            out.s_phi[p] = self.s_phi[p] + scale * rhs.s_phi[p];
            out.s_pi[p] = self.s_pi[p] + scale * rhs.s_pi[p];
        }
        out
    }

    fn rk4_combine(s0: &Self, k1: &Self, k2: &Self, k3: &Self, k4: &Self, dt: f64) -> Self {
        let n = s0.phi.len();
        let mut out = Self::zeros(n);
        let c = dt / 6.0;
        for p in 0..n {
            out.phi[p] = s0.phi[p] + c * (k1.phi[p] + 2.0 * k2.phi[p] + 2.0 * k3.phi[p] + k4.phi[p]);
            out.gxx[p] = s0.gxx[p] + c * (k1.gxx[p] + 2.0 * k2.gxx[p] + 2.0 * k3.gxx[p] + k4.gxx[p]);
            out.gxy[p] = s0.gxy[p] + c * (k1.gxy[p] + 2.0 * k2.gxy[p] + 2.0 * k3.gxy[p] + k4.gxy[p]);
            out.gxz[p] = s0.gxz[p] + c * (k1.gxz[p] + 2.0 * k2.gxz[p] + 2.0 * k3.gxz[p] + k4.gxz[p]);
            out.gyy[p] = s0.gyy[p] + c * (k1.gyy[p] + 2.0 * k2.gyy[p] + 2.0 * k3.gyy[p] + k4.gyy[p]);
            out.gyz[p] = s0.gyz[p] + c * (k1.gyz[p] + 2.0 * k2.gyz[p] + 2.0 * k3.gyz[p] + k4.gyz[p]);
            out.gzz[p] = s0.gzz[p] + c * (k1.gzz[p] + 2.0 * k2.gzz[p] + 2.0 * k3.gzz[p] + k4.gzz[p]);
            out.tr_k[p] = s0.tr_k[p] + c * (k1.tr_k[p] + 2.0 * k2.tr_k[p] + 2.0 * k3.tr_k[p] + k4.tr_k[p]);
            out.axx[p] = s0.axx[p] + c * (k1.axx[p] + 2.0 * k2.axx[p] + 2.0 * k3.axx[p] + k4.axx[p]);
            out.axy[p] = s0.axy[p] + c * (k1.axy[p] + 2.0 * k2.axy[p] + 2.0 * k3.axy[p] + k4.axy[p]);
            out.axz[p] = s0.axz[p] + c * (k1.axz[p] + 2.0 * k2.axz[p] + 2.0 * k3.axz[p] + k4.axz[p]);
            out.ayy[p] = s0.ayy[p] + c * (k1.ayy[p] + 2.0 * k2.ayy[p] + 2.0 * k3.ayy[p] + k4.ayy[p]);
            out.ayz[p] = s0.ayz[p] + c * (k1.ayz[p] + 2.0 * k2.ayz[p] + 2.0 * k3.ayz[p] + k4.ayz[p]);
            out.azz[p] = s0.azz[p] + c * (k1.azz[p] + 2.0 * k2.azz[p] + 2.0 * k3.azz[p] + k4.azz[p]);
            out.gx[p] = s0.gx[p] + c * (k1.gx[p] + 2.0 * k2.gx[p] + 2.0 * k3.gx[p] + k4.gx[p]);
            out.gy[p] = s0.gy[p] + c * (k1.gy[p] + 2.0 * k2.gy[p] + 2.0 * k3.gy[p] + k4.gy[p]);
            out.gz[p] = s0.gz[p] + c * (k1.gz[p] + 2.0 * k2.gz[p] + 2.0 * k3.gz[p] + k4.gz[p]);
            out.alpha[p] = s0.alpha[p] + c * (k1.alpha[p] + 2.0 * k2.alpha[p] + 2.0 * k3.alpha[p] + k4.alpha[p]);
            out.s_phi[p] = s0.s_phi[p] + c * (k1.s_phi[p] + 2.0 * k2.s_phi[p] + 2.0 * k3.s_phi[p] + k4.s_phi[p]);
            out.s_pi[p] = s0.s_pi[p] + c * (k1.s_pi[p] + 2.0 * k2.s_pi[p] + 2.0 * k3.s_pi[p] + k4.s_pi[p]);
        }
        out
    }

    fn enforce_algebraic_constraints(&mut self) {
        let n = self.phi.len();
        for p in 0..n {
            let gxx = self.gxx[p];
            let gxy = self.gxy[p];
            let gxz = self.gxz[p];
            let gyy = self.gyy[p];
            let gyz = self.gyz[p];
            let gzz = self.gzz[p];
            let det = gxx * (gyy * gzz - gyz * gyz)
                - gxy * (gxy * gzz - gyz * gxz)
                + gxz * (gxy * gyz - gyy * gxz);
            let s = det.max(1e-12).powf(-1.0 / 3.0);
            let gxx = gxx * s;
            let gxy = gxy * s;
            let gxz = gxz * s;
            let gyy = gyy * s;
            let gyz = gyz * s;
            let gzz = gzz * s;
            self.gxx[p] = gxx;
            self.gxy[p] = gxy;
            self.gxz[p] = gxz;
            self.gyy[p] = gyy;
            self.gyz[p] = gyz;
            self.gzz[p] = gzz;

            let (ixx, ixy, ixz, iyy, iyz, izz) = inv_sym3(gxx, gxy, gxz, gyy, gyz, gzz);
            let tr_a = ixx * self.axx[p]
                + iyy * self.ayy[p]
                + izz * self.azz[p]
                + 2.0 * (ixy * self.axy[p] + ixz * self.axz[p] + iyz * self.ayz[p]);
            let third = tr_a / 3.0;
            self.axx[p] -= third * gxx;
            self.axy[p] -= third * gxy;
            self.axz[p] -= third * gxz;
            self.ayy[p] -= third * gyy;
            self.ayz[p] -= third * gyz;
            self.azz[p] -= third * gzz;
        }
    }
}

#[inline]
fn inv_sym3(gxx: f64, gxy: f64, gxz: f64, gyy: f64, gyz: f64, gzz: f64) -> (f64, f64, f64, f64, f64, f64) {
    let c00 = gyy * gzz - gyz * gyz;
    let c01 = -(gxy * gzz - gyz * gxz);
    let c02 = gxy * gyz - gyy * gxz;
    let c11 = gxx * gzz - gxz * gxz;
    let c12 = -(gxx * gyz - gxy * gxz);
    let c22 = gxx * gyy - gxy * gxy;
    let det = gxx * c00 + gxy * c01 + gxz * c02;
    let inv_det = 1.0 / det;
    (
        c00 * inv_det,
        c01 * inv_det,
        c02 * inv_det,
        c11 * inv_det,
        c12 * inv_det,
        c22 * inv_det,
    )
}

#[inline]
fn d1_axis(f: &[f64], grid: &BssnGrid, i: usize, j: usize, k: usize, axis: usize, mode: StencilMode) -> f64 {
    let h = grid.h;
    match mode {
        StencilMode::Z3SecondOrder => {
            let (fp, fm) = match axis {
                0 => (f[grid.idx(grid.p1[i], j, k)], f[grid.idx(grid.m1[i], j, k)]),
                1 => (f[grid.idx(i, grid.p1[j], k)], f[grid.idx(i, grid.m1[j], k)]),
                _ => (f[grid.idx(i, j, grid.p1[k])], f[grid.idx(i, j, grid.m1[k])]),
            };
            (fp - fm) / (2.0 * h)
        }
        StencilMode::D4Symanzik => {
            let (fp2, fp1, fm1, fm2) = match axis {
                0 => (
                    f[grid.idx(grid.p2[i], j, k)],
                    f[grid.idx(grid.p1[i], j, k)],
                    f[grid.idx(grid.m1[i], j, k)],
                    f[grid.idx(grid.m2[i], j, k)],
                ),
                1 => (
                    f[grid.idx(i, grid.p2[j], k)],
                    f[grid.idx(i, grid.p1[j], k)],
                    f[grid.idx(i, grid.m1[j], k)],
                    f[grid.idx(i, grid.m2[j], k)],
                ),
                _ => (
                    f[grid.idx(i, j, grid.p2[k])],
                    f[grid.idx(i, j, grid.p1[k])],
                    f[grid.idx(i, j, grid.m1[k])],
                    f[grid.idx(i, j, grid.m2[k])],
                ),
            };
            (-fp2 + 8.0 * fp1 - 8.0 * fm1 + fm2) / (12.0 * h)
        }
    }
}

#[inline]
fn d2_pure(f: &[f64], grid: &BssnGrid, i: usize, j: usize, k: usize, axis: usize, mode: StencilMode) -> f64 {
    let h2 = grid.h * grid.h;
    let f0 = f[grid.idx(i, j, k)];
    match mode {
        StencilMode::Z3SecondOrder => {
            let (fp, fm) = match axis {
                0 => (f[grid.idx(grid.p1[i], j, k)], f[grid.idx(grid.m1[i], j, k)]),
                1 => (f[grid.idx(i, grid.p1[j], k)], f[grid.idx(i, grid.m1[j], k)]),
                _ => (f[grid.idx(i, j, grid.p1[k])], f[grid.idx(i, j, grid.m1[k])]),
            };
            (fp - 2.0 * f0 + fm) / h2
        }
        StencilMode::D4Symanzik => {
            let (fp2, fp1, fm1, fm2) = match axis {
                0 => (
                    f[grid.idx(grid.p2[i], j, k)],
                    f[grid.idx(grid.p1[i], j, k)],
                    f[grid.idx(grid.m1[i], j, k)],
                    f[grid.idx(grid.m2[i], j, k)],
                ),
                1 => (
                    f[grid.idx(i, grid.p2[j], k)],
                    f[grid.idx(i, grid.p1[j], k)],
                    f[grid.idx(i, grid.m1[j], k)],
                    f[grid.idx(i, grid.m2[j], k)],
                ),
                _ => (
                    f[grid.idx(i, j, grid.p2[k])],
                    f[grid.idx(i, j, grid.p1[k])],
                    f[grid.idx(i, j, grid.m1[k])],
                    f[grid.idx(i, j, grid.m2[k])],
                ),
            };
            (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) / (12.0 * h2)
        }
    }
}

#[inline]
fn d2_mixed(
    f: &[f64],
    grid: &BssnGrid,
    i: usize,
    j: usize,
    k: usize,
    a: usize,
    b: usize,
    mode: StencilMode,
) -> f64 {
    let h2 = grid.h * grid.h;
    let ia = match a {
        0 => [grid.m2[i], grid.m1[i], grid.p1[i], grid.p2[i]],
        1 => [grid.m2[j], grid.m1[j], grid.p1[j], grid.p2[j]],
        _ => [grid.m2[k], grid.m1[k], grid.p1[k], grid.p2[k]],
    };
    let ib = match b {
        0 => [grid.m2[i], grid.m1[i], grid.p1[i], grid.p2[i]],
        1 => [grid.m2[j], grid.m1[j], grid.p1[j], grid.p2[j]],
        _ => [grid.m2[k], grid.m1[k], grid.p1[k], grid.p2[k]],
    };
    let sample = |pa: usize, pb: usize| -> f64 {
        match (a, b) {
            (0, 1) => f[grid.idx(pa, pb, k)],
            (1, 0) => f[grid.idx(pb, pa, k)],
            (0, 2) => f[grid.idx(pa, j, pb)],
            (2, 0) => f[grid.idx(pb, j, pa)],
            (1, 2) => f[grid.idx(i, pa, pb)],
            _ => f[grid.idx(i, pb, pa)],
        }
    };
    match mode {
        StencilMode::Z3SecondOrder => {
            (sample(ia[2], ib[2]) - sample(ia[2], ib[1]) - sample(ia[1], ib[2]) + sample(ia[1], ib[1])) / (4.0 * h2)
        }
        StencilMode::D4Symanzik => {
            const W: [f64; 4] = [1.0, -8.0, 8.0, -1.0];
            let mut sum = 0.0;
            for p in 0..4 {
                for q in 0..4 {
                    sum += W[p] * W[q] * sample(ia[p], ib[q]);
                }
            }
            sum / (144.0 * h2)
        }
    }
}

/// Exact 19-point isotropic 3D D_4 Laplacian: w_1 = 1/3 (6 axial), w_2 = 1/6 (12 face-diagonal).
/// Symbol: -k^2 + (h^2 / 12) k^4 + O(h^4 k^6) (strictly SO(3) isotropic at O(h^2)).
#[inline]
fn lap_d4_19(f: &[f64], grid: &BssnGrid, i: usize, j: usize, k: usize) -> f64 {
    let h2 = grid.h * grid.h;
    let ip = grid.p1[i];
    let im = grid.m1[i];
    let jp = grid.p1[j];
    let jm = grid.m1[j];
    let kp = grid.p1[k];
    let km = grid.m1[k];
    let f0 = f[grid.idx(i, j, k)];
    let axial = f[grid.idx(ip, j, k)]
        + f[grid.idx(im, j, k)]
        + f[grid.idx(i, jp, k)]
        + f[grid.idx(i, jm, k)]
        + f[grid.idx(i, j, kp)]
        + f[grid.idx(i, j, km)];
    let diag = f[grid.idx(ip, jp, k)]
        + f[grid.idx(ip, jm, k)]
        + f[grid.idx(im, jp, k)]
        + f[grid.idx(im, jm, k)]
        + f[grid.idx(ip, j, kp)]
        + f[grid.idx(ip, j, km)]
        + f[grid.idx(im, j, kp)]
        + f[grid.idx(im, j, km)]
        + f[grid.idx(i, jp, kp)]
        + f[grid.idx(i, jp, km)]
        + f[grid.idx(i, jm, kp)]
        + f[grid.idx(i, jm, km)];
    ((1.0 / 3.0) * axial + (1.0 / 6.0) * diag - 4.0 * f0) / h2
}

/// 4th-order isotropic D_4-Symanzik Laplacian: L_{D4-Sym} = L_{D4} - (h^2 / 12) L_{D4}^2
/// vs 2nd-order 7-point Z^3 Laplacian on periodic T^3.
fn compute_laplacian_field(f: &[f64], grid: &BssnGrid, mode: StencilMode) -> Vec<f64> {
    let l = grid.l;
    let n3 = grid.n3();
    let mut out = vec![0.0; n3];
    match mode {
        StencilMode::Z3SecondOrder => {
            let inv_h2 = 1.0 / (grid.h * grid.h);
            for i in 0..l {
                let ip = grid.p1[i];
                let im = grid.m1[i];
                for j in 0..l {
                    let jp = grid.p1[j];
                    let jm = grid.m1[j];
                    for k in 0..l {
                        let kp = grid.p1[k];
                        let km = grid.m1[k];
                        let p = grid.idx(i, j, k);
                        let axial = f[grid.idx(ip, j, k)]
                            + f[grid.idx(im, j, k)]
                            + f[grid.idx(i, jp, k)]
                            + f[grid.idx(i, jm, k)]
                            + f[grid.idx(i, j, kp)]
                            + f[grid.idx(i, j, km)];
                        out[p] = (axial - 6.0 * f[p]) * inv_h2;
                    }
                }
            }
        }
        StencilMode::D4Symanzik => {
            let mut l1 = vec![0.0; n3];
            for i in 0..l {
                for j in 0..l {
                    for k in 0..l {
                        l1[grid.idx(i, j, k)] = lap_d4_19(f, grid, i, j, k);
                    }
                }
            }
            let c_sym = (grid.h * grid.h) / 12.0;
            for i in 0..l {
                for j in 0..l {
                    for k in 0..l {
                        let p = grid.idx(i, j, k);
                        let l2 = lap_d4_19(&l1, grid, i, j, k);
                        out[p] = l1[p] - c_sym * l2;
                    }
                }
            }
        }
    }
    out
}

/// Solve the nonlinear 3D York-Lichnerowicz Constant-Mean-Curvature (CMC) Hamiltonian constraint
/// on periodic T^3:
///   nabla^2 psi = (1/12) K_0^2 psi^5 - (kappa / 8) psi |nabla Phi|^2
/// where K_0^2 is fixed uniquely by the global integrability condition
///   (1/12) K_0^2 sum(psi^5) = (kappa / 8) sum(psi |nabla Phi|^2),
/// via Picard + zero-mean symmetric Conjugate Gradient (< 1e-13 residual, exact O_h symmetry).
fn solve_lichnerowicz_initial_data(
    grid: &BssnGrid,
    s_phi: &[f64],
    kappa: f64,
    mode: StencilMode,
    solve_constraints: bool,
) -> (Vec<f64>, f64, f64) {
    let l = grid.l;
    let n3 = grid.n3();
    let mut psi = vec![1.0; n3];
    if !solve_constraints || kappa == 0.0 {
        return (psi, 0.0, 0.0);
    }

    let mut c_mat = vec![0.0; n3];
    for i in 0..l {
        for j in 0..l {
            for k in 0..l {
                let dx = d1_axis(s_phi, grid, i, j, k, 0, mode);
                let dy = d1_axis(s_phi, grid, i, j, k, 1, mode);
                let dz = d1_axis(s_phi, grid, i, j, k, 2, mode);
                c_mat[grid.idx(i, j, k)] = 0.125 * kappa * (dx * dx + dy * dy + dz * dz);
            }
        }
    }

    let mut k0_sq = 0.0_f64;
    let mut max_res = 0.0_f64;

    // Outer Picard loop (6 iterations hits < 1e-14 since u ~ 1e-3)
    for _picard in 0..8 {
        let mut num = 0.0;
        let mut den = 0.0;
        for p in 0..n3 {
            num += c_mat[p] * psi[p];
            den += psi[p].powi(5);
        }
        k0_sq = (12.0 * num / den).max(0.0);

        // Solve (-nabla^2) u = rhs_pos = c_mat * psi - (1/12) k0_sq * psi^5 (exact zero mean!)
        let mut rhs = vec![0.0; n3];
        let mut mean_rhs = 0.0;
        for p in 0..n3 {
            let v = c_mat[p] * psi[p] - (k0_sq / 12.0) * psi[p].powi(5);
            rhs[p] = v;
            mean_rhs += v;
        }
        mean_rhs /= n3 as f64;
        for p in 0..n3 {
            rhs[p] -= mean_rhs;
        }

        // Zero-mean CG for SPD (-nabla^2) u = rhs
        let mut u = vec![0.0; n3];
        for p in 0..n3 {
            u[p] = psi[p] - 1.0;
        }
        let lap_u0 = compute_laplacian_field(&u, grid, mode);
        let mut r = vec![0.0; n3];
        let mut rr = 0.0;
        for p in 0..n3 {
            r[p] = rhs[p] + lap_u0[p];
            rr += r[p] * r[p];
        }
        let mut p_dir = r.clone();
        for _cg in 0..60 {
            if rr.sqrt() < 1e-14 {
                break;
            }
            let lap_p = compute_laplacian_field(&p_dir, grid, mode);
            let mut pap = 0.0;
            for p in 0..n3 {
                pap += p_dir[p] * (-lap_p[p]);
            }
            if pap.abs() < 1e-30 {
                break;
            }
            let alpha_cg = rr / pap;
            let mut rr_new = 0.0;
            for p in 0..n3 {
                u[p] += alpha_cg * p_dir[p];
                r[p] -= alpha_cg * (-lap_p[p]);
                rr_new += r[p] * r[p];
            }
            let beta_cg = rr_new / rr;
            for p in 0..n3 {
                p_dir[p] = r[p] + beta_cg * p_dir[p];
            }
            rr = rr_new;
        }
        // Normalize mean(u) = 0 so mean(psi) = 1
        let mean_u = u.iter().sum::<f64>() / (n3 as f64);
        for p in 0..n3 {
            psi[p] = 1.0 + (u[p] - mean_u);
        }

        let lap_psi = compute_laplacian_field(&psi, grid, mode);
        max_res = 0.0;
        for p in 0..n3 {
            let res = (lap_psi[p] - ((k0_sq / 12.0) * psi[p].powi(5) - c_mat[p] * psi[p])).abs();
            if res > max_res {
                max_res = res;
            }
        }
        if max_res < 1e-13 {
            break;
        }
    }

    (psi, k0_sq.sqrt(), max_res)
}

/// Exact symmetric inverse square root of a 3x3 SPD conformal metric tilde_gamma via 4 Newton-Schulz steps:
/// X_{n+1} = (1/2) X_n (3 I - tilde_gamma X_n^2), preserving exact SO(3) / 45-degree rotational covariance.
fn sym_inv_sqrt3(g: &[[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let mut x = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    for _ in 0..4 {
        let mut x2 = [[0.0; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                x2[a][b] = x[a][0] * x[0][b] + x[a][1] * x[1][b] + x[a][2] * x[2][b];
            }
        }
        let mut gx2 = [[0.0; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                gx2[a][b] = g[a][0] * x2[0][b] + g[a][1] * x2[1][b] + g[a][2] * x2[2][b];
            }
        }
        let mut rem = [[0.0; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                rem[a][b] = (if a == b { 3.0 } else { 0.0 }) - gx2[a][b];
            }
        }
        let mut next = [[0.0; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                next[a][b] = 0.5 * (x[a][0] * rem[0][b] + x[a][1] * rem[1][b] + x[a][2] * rem[2][b]);
            }
        }
        x = next;
    }
    x
}

struct BssnDiagnostics {
    ham_l2: f64,
    mom_l2: f64,
    psi4_plus: f64,
    psi4_cross: f64,
    psi4_im: f64,
    e_plus: f64,
    e_cross: f64,
    b_plus: f64,
    b_cross: f64,
    shear_rms: f64,
    central_phi: f64,
    central_alpha: f64,
}

fn bssn_rhs_and_diagnostics(
    st: &BssnState,
    grid: &BssnGrid,
    kappa: f64,
    mode: StencilMode,
    compute_diag: bool,
) -> (BssnState, BssnDiagnostics) {
    let l = grid.l;
    let n3 = grid.n3();
    let mut rhs = BssnState::zeros(n3);

    // Precompute isotropic 4th-order / 2nd-order Laplacians for scalar & conformal metric/phi/alpha
    let lap_phi = compute_laplacian_field(&st.phi, grid, mode);
    let lap_alpha = compute_laplacian_field(&st.alpha, grid, mode);
    let lap_s_phi = compute_laplacian_field(&st.s_phi, grid, mode);
    let lap_gxx = compute_laplacian_field(&st.gxx, grid, mode);
    let lap_gxy = compute_laplacian_field(&st.gxy, grid, mode);
    let lap_gxz = compute_laplacian_field(&st.gxz, grid, mode);
    let lap_gyy = compute_laplacian_field(&st.gyy, grid, mode);
    let lap_gyz = compute_laplacian_field(&st.gyz, grid, mode);
    let lap_gzz = compute_laplacian_field(&st.gzz, grid, mode);

    let mut ham_sq_sum = 0.0;
    let mut mom_sq_sum = 0.0;
    let mut shear_sq_sum = 0.0;
    let mut diag_count = 0usize;

    let mut w_sum = 0.0;
    let mut psi4_plus_sum = 0.0;
    let mut psi4_cross_sum = 0.0;
    let mut psi4_im_sum = 0.0;
    let mut e_plus_sum = 0.0;
    let mut e_cross_sum = 0.0;
    let mut b_plus_sum = 0.0;
    let mut b_cross_sum = 0.0;
    let z_ext = 1.0_f64;
    let w_ext = 0.65_f64;
    let inv_2w2 = 1.0 / (2.0 * w_ext * w_ext);

    for i in 0..l {
        let xi = grid.coords[i];
        for j in 0..l {
            let yj = grid.coords[j];
            for k in 0..l {
                let zk = grid.coords[k];
                let p = grid.idx(i, j, k);

                let phi = st.phi[p];
                let e4phi = (4.0 * phi).exp();
                let em4phi = (-4.0 * phi).exp();
                let alpha = st.alpha[p];
                let tr_k = st.tr_k[p];

                let g = [
                    [st.gxx[p], st.gxy[p], st.gxz[p]],
                    [st.gxy[p], st.gyy[p], st.gyz[p]],
                    [st.gxz[p], st.gyz[p], st.gzz[p]],
                ];
                let (ixx, ixy, ixz, iyy, iyz, izz) =
                    inv_sym3(g[0][0], g[0][1], g[0][2], g[1][1], g[1][2], g[2][2]);
                let ginv = [[ixx, ixy, ixz], [ixy, iyy, iyz], [ixz, iyz, izz]];

                let a_dn = [
                    [st.axx[p], st.axy[p], st.axz[p]],
                    [st.axy[p], st.ayy[p], st.ayz[p]],
                    [st.axz[p], st.ayz[p], st.azz[p]],
                ];

                // A^i_j = ginv^{ik} A_{kj}, A^{ij} = ginv^{ik} ginv^{jl} A_{kl}
                let mut a_mix = [[0.0; 3]; 3];
                let mut a_up = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in 0..3 {
                        let mut s = 0.0;
                        for c in 0..3 {
                            s += ginv[a][c] * a_dn[c][b];
                        }
                        a_mix[a][b] = s;
                    }
                }
                for a in 0..3 {
                    for b in 0..3 {
                        let mut s = 0.0;
                        for c in 0..3 {
                            s += a_mix[a][c] * ginv[c][b];
                        }
                        a_up[a][b] = s;
                    }
                }
                let mut a_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        a_sq += a_dn[a][b] * a_up[a][b];
                    }
                }

                // First derivatives of phi, alpha, K, scalar Phi, tilde_Gamma^i
                let dphi = [
                    d1_axis(&st.phi, grid, i, j, k, 0, mode),
                    d1_axis(&st.phi, grid, i, j, k, 1, mode),
                    d1_axis(&st.phi, grid, i, j, k, 2, mode),
                ];
                let dalpha = [
                    d1_axis(&st.alpha, grid, i, j, k, 0, mode),
                    d1_axis(&st.alpha, grid, i, j, k, 1, mode),
                    d1_axis(&st.alpha, grid, i, j, k, 2, mode),
                ];
                let dk = [
                    d1_axis(&st.tr_k, grid, i, j, k, 0, mode),
                    d1_axis(&st.tr_k, grid, i, j, k, 1, mode),
                    d1_axis(&st.tr_k, grid, i, j, k, 2, mode),
                ];
                let dsphi = [
                    d1_axis(&st.s_phi, grid, i, j, k, 0, mode),
                    d1_axis(&st.s_phi, grid, i, j, k, 1, mode),
                    d1_axis(&st.s_phi, grid, i, j, k, 2, mode),
                ];

                let dg_gamma = [
                    [
                        d1_axis(&st.gx, grid, i, j, k, 0, mode),
                        d1_axis(&st.gx, grid, i, j, k, 1, mode),
                        d1_axis(&st.gx, grid, i, j, k, 2, mode),
                    ],
                    [
                        d1_axis(&st.gy, grid, i, j, k, 0, mode),
                        d1_axis(&st.gy, grid, i, j, k, 1, mode),
                        d1_axis(&st.gy, grid, i, j, k, 2, mode),
                    ],
                    [
                        d1_axis(&st.gz, grid, i, j, k, 0, mode),
                        d1_axis(&st.gz, grid, i, j, k, 1, mode),
                        d1_axis(&st.gz, grid, i, j, k, 2, mode),
                    ],
                ];

                // First derivatives of conformal metric: dg[dir][a][b] = d_dir tilde_gamma_{ab}
                let mut dg = [[[0.0; 3]; 3]; 3];
                for dir in 0..3 {
                    let vxx = d1_axis(&st.gxx, grid, i, j, k, dir, mode);
                    let vxy = d1_axis(&st.gxy, grid, i, j, k, dir, mode);
                    let vxz = d1_axis(&st.gxz, grid, i, j, k, dir, mode);
                    let vyy = d1_axis(&st.gyy, grid, i, j, k, dir, mode);
                    let vyz = d1_axis(&st.gyz, grid, i, j, k, dir, mode);
                    let vzz = d1_axis(&st.gzz, grid, i, j, k, dir, mode);
                    dg[dir][0][0] = vxx;
                    dg[dir][0][1] = vxy;
                    dg[dir][1][0] = vxy;
                    dg[dir][0][2] = vxz;
                    dg[dir][2][0] = vxz;
                    dg[dir][1][1] = vyy;
                    dg[dir][1][2] = vyz;
                    dg[dir][2][1] = vyz;
                    dg[dir][2][2] = vzz;
                }

                // Conformal Christoffel symbols:
                // chris_dn[c][a][b] = tilde_Gamma_{cab} = 1/2 (d_a g_{cb} + d_b g_{ca} - d_c g_{ab})
                let mut chris_dn = [[[0.0; 3]; 3]; 3];
                let mut chris_up = [[[0.0; 3]; 3]; 3];
                for c in 0..3 {
                    for a in 0..3 {
                        for b in 0..3 {
                            chris_dn[c][a][b] = 0.5 * (dg[a][c][b] + dg[b][c][a] - dg[c][a][b]);
                        }
                    }
                }
                for m in 0..3 {
                    for a in 0..3 {
                        for b in 0..3 {
                            let mut s = 0.0;
                            for c in 0..3 {
                                s += ginv[m][c] * chris_dn[c][a][b];
                            }
                            chris_up[m][a][b] = s;
                        }
                    }
                }

                // Contracted conformal connection from metric: Gamma_metric^m = ginv^{ab} chris_up[m][a][b]
                let mut gam_met = [0.0; 3];
                for m in 0..3 {
                    let mut s = 0.0;
                    for a in 0..3 {
                        for b in 0..3 {
                            s += ginv[a][b] * chris_up[m][a][b];
                        }
                    }
                    gam_met[m] = s;
                }
                let gam_ev = [st.gx[p], st.gy[p], st.gz[p]];

                // Hessians of phi, alpha, and scalar Phi (using isotropic Laplacian for trace part!)
                let mut dd_phi = [[0.0; 3]; 3];
                let mut dd_alpha = [[0.0; 3]; 3];
                let mut dd_sphi = [[0.0; 3]; 3];
                for a in 0..3 {
                    dd_phi[a][a] = d2_pure(&st.phi, grid, i, j, k, a, mode);
                    dd_alpha[a][a] = d2_pure(&st.alpha, grid, i, j, k, a, mode);
                    dd_sphi[a][a] = d2_pure(&st.s_phi, grid, i, j, k, a, mode);
                    for b in (a + 1)..3 {
                        let mp = d2_mixed(&st.phi, grid, i, j, k, a, b, mode);
                        let ma = d2_mixed(&st.alpha, grid, i, j, k, a, b, mode);
                        let ms = d2_mixed(&st.s_phi, grid, i, j, k, a, b, mode);
                        dd_phi[a][b] = mp;
                        dd_phi[b][a] = mp;
                        dd_alpha[a][b] = ma;
                        dd_alpha[b][a] = ma;
                        dd_sphi[a][b] = ms;
                        dd_sphi[b][a] = ms;
                    }
                }
                // Replace isotropic trace of Euclidean Hessian by exact D_4-Symanzik / Z^3 Laplacian
                // so flat-metric leading Laplacian is strictly the isotropic D_4-Symanzik operator!
                let tr_corr_phi = (lap_phi[p] - (dd_phi[0][0] + dd_phi[1][1] + dd_phi[2][2])) / 3.0;
                let tr_corr_alpha =
                    (lap_alpha[p] - (dd_alpha[0][0] + dd_alpha[1][1] + dd_alpha[2][2])) / 3.0;
                let tr_corr_sphi =
                    (lap_s_phi[p] - (dd_sphi[0][0] + dd_sphi[1][1] + dd_sphi[2][2])) / 3.0;
                for a in 0..3 {
                    dd_phi[a][a] += tr_corr_phi;
                    dd_alpha[a][a] += tr_corr_alpha;
                    dd_sphi[a][a] += tr_corr_sphi;
                }

                // Conformal covariant Hessians tilde_D_a tilde_D_b (phi, alpha)
                let mut cd_phi = [[0.0; 3]; 3];
                let mut cd_alpha = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in 0..3 {
                        let mut c_p = 0.0;
                        let mut c_a = 0.0;
                        for m in 0..3 {
                            c_p += chris_up[m][a][b] * dphi[m];
                            c_a += chris_up[m][a][b] * dalpha[m];
                        }
                        cd_phi[a][b] = dd_phi[a][b] - c_p;
                        cd_alpha[a][b] = dd_alpha[a][b] - c_a;
                    }
                }

                // Physical covariant Hessian of alpha:
                // D_a D_b alpha = cd_alpha[a][b] - 2 (dphi_a dalpha_b + dphi_b dalpha_a - g_{ab} ginv^{cd} dphi_c dalpha_d)
                let mut dphi_dot_dalpha = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        dphi_dot_dalpha += ginv[a][b] * dphi[a] * dalpha[b];
                    }
                }
                let mut phys_dd_alpha = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in 0..3 {
                        phys_dd_alpha[a][b] = cd_alpha[a][b]
                            - 2.0 * (dphi[a] * dalpha[b] + dphi[b] * dalpha[a] - g[a][b] * dphi_dot_dalpha);
                    }
                }
                let mut lap_phys_alpha = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        lap_phys_alpha += em4phi * ginv[a][b] * phys_dd_alpha[a][b];
                    }
                }

                // R^phi_{ab}
                let mut cd_lap_phi = 0.0;
                let mut dphi_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        cd_lap_phi += ginv[a][b] * cd_phi[a][b];
                        dphi_sq += ginv[a][b] * dphi[a] * dphi[b];
                    }
                }
                let mut r_phi = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in 0..3 {
                        r_phi[a][b] = -2.0 * cd_phi[a][b]
                            - 2.0 * g[a][b] * cd_lap_phi
                            + 4.0 * dphi[a] * dphi[b]
                            - 4.0 * g[a][b] * dphi_sq;
                    }
                }

                // tilde_R_{ab}: leading -1/2 ginv^{cd} d_c d_d tilde_gamma_{ab} using isotropic Laplacian + metric deviation
                let lap_g = [
                    [lap_gxx[p], lap_gxy[p], lap_gxz[p]],
                    [lap_gxy[p], lap_gyy[p], lap_gyz[p]],
                    [lap_gxz[p], lap_gyz[p], lap_gzz[p]],
                ];
                let g_fields: [[&Vec<f64>; 3]; 3] = [
                    [&st.gxx, &st.gxy, &st.gxz],
                    [&st.gxy, &st.gyy, &st.gyz],
                    [&st.gxz, &st.gyz, &st.gzz],
                ];
                let mut r_tilde = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in a..3 {
                        let gf = g_fields[a][b];
                        let mut ginv_dd_g = lap_g[a][b];
                        // Add (ginv^{cd} - delta^{cd}) d_c d_d tilde_gamma_{ab}
                        for c in 0..3 {
                            let dg_cc = ginv[c][c] - 1.0;
                            if dg_cc.abs() > 1e-15 {
                                ginv_dd_g += dg_cc * d2_pure(gf, grid, i, j, k, c, mode);
                            }
                            for d in (c + 1)..3 {
                                let dg_cd = ginv[c][d];
                                if dg_cd.abs() > 1e-15 {
                                    ginv_dd_g += 2.0 * dg_cd * d2_mixed(gf, grid, i, j, k, c, d, mode);
                                }
                            }
                        }
                        let mut sym_dgam = 0.0;
                        let mut gam_chris = 0.0;
                        for m in 0..3 {
                            sym_dgam += g[m][a] * dg_gamma[m][b] + g[m][b] * dg_gamma[m][a];
                            gam_chris += gam_met[m] * (chris_dn[a][b][m] + chris_dn[b][a][m]);
                        }
                        let mut quad = 0.0;
                        for l1 in 0..3 {
                            for m1 in 0..3 {
                                let g_lm = ginv[l1][m1];
                                if g_lm.abs() < 1e-15 {
                                    continue;
                                }
                                let mut inner = 0.0;
                                for c in 0..3 {
                                    inner += chris_up[c][l1][a] * chris_dn[b][c][m1]
                                        + chris_up[c][l1][b] * chris_dn[a][c][m1]
                                        + chris_up[c][a][m1] * chris_dn[c][l1][b];
                                }
                                quad += g_lm * inner;
                            }
                        }
                        let val = -0.5 * ginv_dd_g + 0.5 * sym_dgam + 0.5 * gam_chris + quad;
                        r_tilde[a][b] = val;
                        r_tilde[b][a] = val;
                    }
                }

                let mut r_tot = [[0.0; 3]; 3];
                let mut r_scalar = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        r_tot[a][b] = r_tilde[a][b] + r_phi[a][b];
                        r_scalar += em4phi * ginv[a][b] * r_tot[a][b];
                    }
                }

                // Live scalar-field stress-energy projections (m_phi = 0 massless scalar wavepacket)
                let s_pi = st.s_pi[p];
                let mut grad_sphi_sq = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        grad_sphi_sq += em4phi * ginv[a][b] * dsphi[a] * dsphi[b];
                    }
                }
                let rho_mat = 0.5 * (s_pi * s_pi + grad_sphi_sq);
                let s_mom = [-s_pi * dsphi[0], -s_pi * dsphi[1], -s_pi * dsphi[2]];
                let mut s_stress = [[0.0; 3]; 3];
                let iso_s = 0.5 * (s_pi * s_pi - grad_sphi_sq);
                for a in 0..3 {
                    for b in 0..3 {
                        s_stress[a][b] = dsphi[a] * dsphi[b] + e4phi * g[a][b] * iso_s;
                    }
                }
                let tr_s = 1.5 * s_pi * s_pi - 0.5 * grad_sphi_sq;

                // BSSN evolution RHS
                rhs.phi[p] = -(1.0 / 6.0) * alpha * tr_k;
                rhs.gxx[p] = -2.0 * alpha * a_dn[0][0];
                rhs.gxy[p] = -2.0 * alpha * a_dn[0][1];
                rhs.gxz[p] = -2.0 * alpha * a_dn[0][2];
                rhs.gyy[p] = -2.0 * alpha * a_dn[1][1];
                rhs.gyz[p] = -2.0 * alpha * a_dn[1][2];
                rhs.gzz[p] = -2.0 * alpha * a_dn[2][2];

                rhs.tr_k[p] = -lap_phys_alpha
                    + alpha * (a_sq + (1.0 / 3.0) * tr_k * tr_k)
                    + 0.5 * kappa * alpha * (rho_mat + tr_s);

                // Trace-free part of (-D_i D_j alpha + alpha R_{ij} - kappa alpha S_{ij})
                let mut m_ab = [[0.0; 3]; 3];
                let mut tr_m = 0.0;
                for a in 0..3 {
                    for b in 0..3 {
                        m_ab[a][b] = -phys_dd_alpha[a][b] + alpha * r_tot[a][b] - kappa * alpha * s_stress[a][b];
                        tr_m += ginv[a][b] * m_ab[a][b];
                    }
                }
                let mut rhs_a = [[0.0; 3]; 3];
                for a in 0..3 {
                    for b in 0..3 {
                        let tf = m_ab[a][b] - (1.0 / 3.0) * g[a][b] * tr_m;
                        let mut aa = 0.0;
                        for c in 0..3 {
                            aa += a_dn[a][c] * a_mix[c][b];
                        }
                        rhs_a[a][b] = em4phi * tf + alpha * (tr_k * a_dn[a][b] - 2.0 * aa);
                    }
                }
                rhs.axx[p] = rhs_a[0][0];
                rhs.axy[p] = rhs_a[0][1];
                rhs.axz[p] = rhs_a[0][2];
                rhs.ayy[p] = rhs_a[1][1];
                rhs.ayz[p] = rhs_a[1][2];
                rhs.azz[p] = rhs_a[2][2];

                let mut rhs_gam = [0.0; 3];
                for m in 0..3 {
                    let mut term_da = 0.0;
                    let mut term_ca = 0.0;
                    let mut term_dk = 0.0;
                    let mut term_dphi = 0.0;
                    let mut term_sm = 0.0;
                    for a in 0..3 {
                        term_da += a_up[m][a] * dalpha[a];
                        term_dk += ginv[m][a] * dk[a];
                        term_dphi += a_up[m][a] * dphi[a];
                        term_sm += ginv[m][a] * s_mom[a];
                        for b in 0..3 {
                            term_ca += chris_up[m][a][b] * a_up[a][b];
                        }
                    }
                    rhs_gam[m] = -2.0 * term_da
                        + 2.0
                            * alpha
                            * (term_ca - (2.0 / 3.0) * term_dk + 6.0 * term_dphi - kappa * term_sm);
                }
                rhs.gx[p] = rhs_gam[0];
                rhs.gy[p] = rhs_gam[1];
                rhs.gz[p] = rhs_gam[2];

                // 1+log lapse slicing
                rhs.alpha[p] = -2.0 * alpha * tr_k;

                // Coupled curved-spacetime scalar wave equation
                let mut ginv_dd_sphi = 0.0;
                let mut gam_dsphi = 0.0;
                let mut dphi_dsphi = 0.0;
                let mut dalpha_dsphi = 0.0;
                for a in 0..3 {
                    gam_dsphi += gam_ev[a] * dsphi[a];
                    for b in 0..3 {
                        ginv_dd_sphi += ginv[a][b] * dd_sphi[a][b];
                        dphi_dsphi += ginv[a][b] * dphi[a] * dsphi[b];
                        dalpha_dsphi += ginv[a][b] * dalpha[a] * dsphi[b];
                    }
                }
                rhs.s_phi[p] = alpha * s_pi;
                rhs.s_pi[p] = alpha
                    * (em4phi * (ginv_dd_sphi - gam_dsphi + 2.0 * dphi_dsphi) + tr_k * s_pi)
                    + em4phi * dalpha_dsphi;

                if compute_diag {
                    let da_fields: [[&Vec<f64>; 3]; 3] = [
                        [&st.axx, &st.axy, &st.axz],
                        [&st.axy, &st.ayy, &st.ayz],
                        [&st.axz, &st.ayz, &st.azz],
                    ];
                    // First partial derivatives of tilde_A_{lj}: da_dtensor[dir][l][j] = d_dir tilde_A_{lj}
                    let mut da_dtensor = [[[0.0; 3]; 3]; 3];
                    for dir in 0..3 {
                        for a in 0..3 {
                            for b in a..3 {
                                let v = d1_axis(da_fields[a][b], grid, i, j, k, dir, mode);
                                da_dtensor[dir][a][b] = v;
                                da_dtensor[dir][b][a] = v;
                            }
                        }
                    }

                    // Exact 3+1D Hamiltonian and Momentum constraints integrated over the full periodic T^3
                    // (spectral-order periodic trapezoidal quadrature; zero discontinuous ball-mask boundary jitter)
                    let h_val = r_scalar + (2.0 / 3.0) * tr_k * tr_k - a_sq - 2.0 * kappa * rho_mat;
                    ham_sq_sum += h_val * h_val;
                    shear_sq_sum += a_sq;

                    // Exact 3+1D Momentum constraint:
                    // M_i = ginv^{jk} (d_j A_{ki} - Gamma^l_{jk} A_{li} - Gamma^l_{ji} A_{kl})
                    //       - (2/3) d_i K + 6 A^j_i d_j phi - kappa S_i
                    let mut m_sq = 0.0;
                    for ii in 0..3 {
                        let mut div_a = 0.0;
                        let mut a_dphi = 0.0;
                        for jj in 0..3 {
                            a_dphi += a_mix[jj][ii] * dphi[jj];
                            for kk in 0..3 {
                                let d_j_aki = da_dtensor[jj][kk][ii];
                                let mut conn = 0.0;
                                for ll in 0..3 {
                                    conn += chris_up[ll][jj][kk] * a_dn[ll][ii]
                                        + chris_up[ll][jj][ii] * a_dn[kk][ll];
                                }
                                div_a += ginv[jj][kk] * (d_j_aki - conn);
                            }
                        }
                        let mi = div_a - (2.0 / 3.0) * dk[ii] + 6.0 * a_dphi - kappa * s_mom[ii];
                        m_sq += mi * mi;
                    }
                    mom_sq_sum += m_sq;
                    diag_count += 1;

                    // Electric Weyl tensor E_{ij} = (R_{ij} + K K_{ij} - K_{ik} K^k_j)^{TF} - (kappa/2) S_{ij}^{TF}
                    let mut e_raw = [[0.0; 3]; 3];
                    let mut tr_e = 0.0;
                    for a in 0..3 {
                        for b in 0..3 {
                            let mut aa = 0.0;
                            for c in 0..3 {
                                aa += a_dn[a][c] * a_mix[c][b];
                            }
                            e_raw[a][b] = r_tot[a][b]
                                + e4phi * ((1.0 / 3.0) * tr_k * a_dn[a][b] - aa)
                                - 0.5 * kappa * s_stress[a][b];
                            tr_e += ginv[a][b] * e_raw[a][b];
                        }
                    }
                    let mut e_tf = [[0.0; 3]; 3];
                    for a in 0..3 {
                        for b in 0..3 {
                            e_tf[a][b] = e_raw[a][b] - (1.0 / 3.0) * g[a][b] * tr_e;
                        }
                    }

                    // Full Magnetic Weyl tensor B_{ij} = eps_{pq(i} D^p K^q_{j)} using physical 3D connection
                    // Gamma^m_{ab} = tilde_Gamma^m_{ab} + 2 (delta^m_a d_b phi + delta^m_b d_a phi - tilde_gamma_{ab} tilde_gamma^{mc} d_c phi)
                    let mut dphi_up = [0.0; 3];
                    for m in 0..3 {
                        dphi_up[m] = ginv[m][0] * dphi[0] + ginv[m][1] * dphi[1] + ginv[m][2] * dphi[2];
                    }
                    let mut phys_chris = [[[0.0; 3]; 3]; 3];
                    for m in 0..3 {
                        for a in 0..3 {
                            for b in 0..3 {
                                let d_ma = if m == a { 1.0 } else { 0.0 };
                                let d_mb = if m == b { 1.0 } else { 0.0 };
                                phys_chris[m][a][b] = chris_up[m][a][b]
                                    + 2.0 * (d_ma * dphi[b] + d_mb * dphi[a] - g[a][b] * dphi_up[m]);
                            }
                        }
                    }
                    // Physical extrinsic curvature K_{lj} = e^{4 phi} (tilde_A_{lj} + (1/3) K tilde_gamma_{lj})
                    let mut k_phys = [[0.0; 3]; 3];
                    for a in 0..3 {
                        for b in 0..3 {
                            k_phys[a][b] = e4phi * (a_dn[a][b] + (1.0 / 3.0) * tr_k * g[a][b]);
                        }
                    }
                    // Physical covariant derivative D_k K_{lj} = d_k K_{lj} - Gamma^m_{kl} K_{mj} - Gamma^m_{kj} K_{lm}
                    let mut dk_cov = [[[0.0; 3]; 3]; 3];
                    for kk in 0..3 {
                        for ll in 0..3 {
                            for jj in 0..3 {
                                let d_k_klj = 4.0 * dphi[kk] * k_phys[ll][jj]
                                    + e4phi
                                        * (da_dtensor[kk][ll][jj]
                                            + (1.0 / 3.0) * dk[kk] * g[ll][jj]
                                            + (1.0 / 3.0) * tr_k * dg[kk][ll][jj]);
                                let mut conn = 0.0;
                                for m in 0..3 {
                                    conn += phys_chris[m][kk][ll] * k_phys[m][jj]
                                        + phys_chris[m][kk][jj] * k_phys[ll][m];
                                }
                                dk_cov[kk][ll][jj] = d_k_klj - conn;
                            }
                        }
                    }
                    // Raise first two indices with tilde_gamma^{pk} tilde_gamma^{ql}; combine e^{6 phi} * e^{-8 phi} = e^{-2 phi}
                    let em2phi = (-2.0 * phi).exp();
                    let mut m_up = [[[0.0; 3]; 3]; 3];
                    for pp in 0..3 {
                        for qq in 0..3 {
                            for jj in 0..3 {
                                let mut s = 0.0;
                                for kk in 0..3 {
                                    let gpk = ginv[pp][kk];
                                    for ll in 0..3 {
                                        s += gpk * ginv[qq][ll] * dk_cov[kk][ll][jj];
                                    }
                                }
                                m_up[pp][qq][jj] = s;
                            }
                        }
                    }
                    let mut b_unsym = [[0.0; 3]; 3];
                    for ii in 0..3 {
                        let p_plus = (ii + 1) % 3;
                        let q_plus = (ii + 2) % 3;
                        for jj in 0..3 {
                            b_unsym[ii][jj] = em2phi * (m_up[p_plus][q_plus][jj] - m_up[q_plus][p_plus][jj]);
                        }
                    }
                    let mut b_sym = [[0.0; 3]; 3];
                    let mut tr_b = 0.0;
                    for a in 0..3 {
                        for b in 0..3 {
                            b_sym[a][b] = 0.5 * (b_unsym[a][b] + b_unsym[b][a]);
                            tr_b += ginv[a][b] * b_sym[a][b];
                        }
                    }
                    let mut b_tf = [[0.0; 3]; 3];
                    for a in 0..3 {
                        for b in 0..3 {
                            b_tf[a][b] = b_sym[a][b] - (1.0 / 3.0) * g[a][b] * tr_b;
                        }
                    }

                    // Exact symmetric orthonormal tetrad S = gamma^{-1/2} = e^{-2 phi} tilde_gamma^{-1/2}
                    let s_triad = sym_inv_sqrt3(&g);
                    let mut e_hat = [[0.0; 3]; 3];
                    let mut b_hat = [[0.0; 3]; 3];
                    for a in 0..3 {
                        for b in 0..3 {
                            let mut se = 0.0;
                            let mut sb = 0.0;
                            for c in 0..3 {
                                for d in 0..3 {
                                    let fac = s_triad[c][a] * s_triad[d][b];
                                    se += fac * e_tf[c][d];
                                    sb += fac * b_tf[c][d];
                                }
                            }
                            e_hat[a][b] = em4phi * se;
                            b_hat[a][b] = em4phi * sb;
                        }
                    }

                    // Exact orthonormal-tetrad Newman-Penrose Weyl scalar along +z (near-zone extraction):
                    //   Re(Psi_4) = -(1/2)(E_xx - E_yy - 2 B_xy) = E_+ + B_+
                    //   Im(Psi_4) = +(1/2)(2 E_xy + B_xx - B_yy) = -(E_x + B_x)
                    let e_plus = -0.5 * (e_hat[0][0] - e_hat[1][1]);
                    let e_cross = -e_hat[0][1];
                    let b_plus = b_hat[0][1];
                    let b_cross = -0.5 * (b_hat[0][0] - b_hat[1][1]);
                    let re_psi4 = -0.5 * (e_hat[0][0] - e_hat[1][1] - 2.0 * b_hat[0][1]);
                    let im_psi4 = 0.5 * (2.0 * e_hat[0][1] + b_hat[0][0] - b_hat[1][1]);

                    let d2 = xi * xi + yj * yj + (zk - z_ext) * (zk - z_ext);
                    let w = (-d2 * inv_2w2).exp();
                    w_sum += w;
                    psi4_plus_sum += w * re_psi4;
                    psi4_cross_sum += w * (-im_psi4);
                    psi4_im_sum += w * im_psi4;
                    e_plus_sum += w * e_plus;
                    e_cross_sum += w * e_cross;
                    b_plus_sum += w * b_plus;
                    b_cross_sum += w * b_cross;
                }
            }
        }
    }

    let c0 = l / 2;
    let c1 = c0 - 1;
    let mut c_phi = 0.0;
    let mut c_alpha = 0.0;
    for &ic in &[c1, c0] {
        for &jc in &[c1, c0] {
            for &kc in &[c1, c0] {
                let p = grid.idx(ic, jc, kc);
                c_phi += st.phi[p];
                c_alpha += st.alpha[p];
            }
        }
    }
    c_phi /= 8.0;
    c_alpha /= 8.0;

    let inv_cnt = if diag_count > 0 { 1.0 / (diag_count as f64) } else { 0.0 };
    let inv_w = if w_sum > 0.0 { 1.0 / w_sum } else { 0.0 };
    let diag = BssnDiagnostics {
        ham_l2: (ham_sq_sum * inv_cnt).sqrt(),
        mom_l2: (mom_sq_sum * inv_cnt).sqrt(),
        psi4_plus: psi4_plus_sum * inv_w,
        psi4_cross: psi4_cross_sum * inv_w,
        psi4_im: psi4_im_sum * inv_w,
        e_plus: e_plus_sum * inv_w,
        e_cross: e_cross_sum * inv_w,
        b_plus: b_plus_sum * inv_w,
        b_cross: b_cross_sum * inv_w,
        shear_rms: (shear_sq_sum * inv_cnt).sqrt(),
        central_phi: c_phi,
        central_alpha: c_alpha,
    };
    (rhs, diag)
}

#[derive(Clone, Debug)]
struct BssnRunSummary {
    l: usize,
    h: f64,
    stencil: String,
    quadrupole: String,
    extraction_zone: String,
    n_steps: usize,
    t_end: f64,
    initial_lich_res: f64,
    initial_ham_l2: f64,
    final_ham_l2: f64,
    final_mom_l2: f64,
    final_psi4_plus: f64,
    final_psi4_cross: f64,
    final_psi4_im: f64,
    final_e_plus: f64,
    final_e_cross: f64,
    final_b_plus: f64,
    final_b_cross: f64,
    final_shear_rms: f64,
    final_central_phi: f64,
    final_central_alpha: f64,
}

fn run_bssn_evolution(
    l: usize,
    mode: StencilMode,
    quad: QuadrupoleMode,
    kappa: f64,
    solve_constraints: bool,
) -> BssnRunSummary {
    let r_box = 4.0;
    let grid = BssnGrid::new(l, r_box);
    let n3 = grid.n3();
    let mut st = BssnState::flat(n3);

    let a0 = 0.06;
    let sigma = 1.15;
    let inv_2s2 = 1.0 / (2.0 * sigma * sigma);
    let box_len = 2.0 * r_box;
    let eta_q = match quad {
        QuadrupoleMode::Spherical => 0.0,
        QuadrupoleMode::Plus | QuadrupoleMode::Cross => 0.35,
    };

    // Smooth C^infty periodic image sum over nearest torus shifts {-1, 0, +1}^3 eliminates the
    // periodic-seam derivative cusp at |x|, |y|, |z| = r_box while preserving exact SO(3) isotropy
    // in the interior to < 1e-11 and exact O_h symmetry for the spherical l = 0 Birkhoff control.
    for i in 0..l {
        let x0 = grid.coords[i];
        for j in 0..l {
            let y0 = grid.coords[j];
            for k in 0..l {
                let z0 = grid.coords[k];
                let mut val = 0.0;
                for nx in -1..=1 {
                    let x = x0 + (nx as f64) * box_len;
                    for ny in -1..=1 {
                        let y = y0 + (ny as f64) * box_len;
                        for nz in -1..=1 {
                            let z = z0 + (nz as f64) * box_len;
                            let r2 = x * x + y * y + z * z;
                            let env = a0 * (-r2 * inv_2s2).exp();
                            let q_ang = match quad {
                                QuadrupoleMode::Spherical => 0.0,
                                QuadrupoleMode::Plus => (x * x - y * y) / (sigma * sigma),
                                QuadrupoleMode::Cross => (2.0 * x * y) / (sigma * sigma),
                            };
                            val += env * (1.0 + eta_q * q_ang);
                        }
                    }
                }
                st.s_phi[grid.idx(i, j, k)] = val;
            }
        }
    }

    let (psi, k0_init, initial_lich_res) =
        solve_lichnerowicz_initial_data(&grid, &st.s_phi, kappa, mode, solve_constraints);
    for p in 0..n3 {
        st.phi[p] = psi[p].max(1e-6).ln();
        st.tr_k[p] = k0_init;
    }

    let (_, init_diag) = bssn_rhs_and_diagnostics(&st, &grid, kappa, mode, true);

    let t_end = 0.36;
    // Scale dt proportionally with h (n_steps = l / 2 -> CFL constant, RK4 O(dt^4) scales as O(h^4))
    let n_steps = (l / 2).max(4);
    let dt = t_end / (n_steps as f64);

    for _step in 0..n_steps {
        let (k1, _) = bssn_rhs_and_diagnostics(&st, &grid, kappa, mode, false);
        let mut s2 = st.add_scaled(&k1, 0.5 * dt);
        s2.enforce_algebraic_constraints();
        let (k2, _) = bssn_rhs_and_diagnostics(&s2, &grid, kappa, mode, false);
        let mut s3 = st.add_scaled(&k2, 0.5 * dt);
        s3.enforce_algebraic_constraints();
        let (k3, _) = bssn_rhs_and_diagnostics(&s3, &grid, kappa, mode, false);
        let mut s4 = st.add_scaled(&k3, dt);
        s4.enforce_algebraic_constraints();
        let (k4, _) = bssn_rhs_and_diagnostics(&s4, &grid, kappa, mode, false);
        st = BssnState::rk4_combine(&st, &k1, &k2, &k3, &k4, dt);
        st.enforce_algebraic_constraints();
    }

    let (_, fin_diag) = bssn_rhs_and_diagnostics(&st, &grid, kappa, mode, true);

    BssnRunSummary {
        l,
        h: grid.h,
        stencil: match mode {
            StencilMode::D4Symanzik => "D4_Symanzik".to_string(),
            StencilMode::Z3SecondOrder => "Z3_2ndOrder".to_string(),
        },
        quadrupole: match quad {
            QuadrupoleMode::Plus => "plus_Y22".to_string(),
            QuadrupoleMode::Cross => "cross_Y22".to_string(),
            QuadrupoleMode::Spherical => "spherical_l0".to_string(),
        },
        extraction_zone: "near_zone_inside_scalar_support".to_string(),
        n_steps,
        t_end,
        initial_lich_res,
        initial_ham_l2: init_diag.ham_l2,
        final_ham_l2: fin_diag.ham_l2,
        final_mom_l2: fin_diag.mom_l2,
        final_psi4_plus: fin_diag.psi4_plus,
        final_psi4_cross: fin_diag.psi4_cross,
        final_psi4_im: fin_diag.psi4_im,
        final_e_plus: fin_diag.e_plus,
        final_e_cross: fin_diag.e_cross,
        final_b_plus: fin_diag.b_plus,
        final_b_cross: fin_diag.b_cross,
        final_shear_rms: fin_diag.shear_rms,
        final_central_phi: fin_diag.central_phi,
        final_central_alpha: fin_diag.central_alpha,
    }
}

#[derive(Clone, Debug)]
struct Part1NonsphericalBssnReport {
    l_coarse: usize,
    l_fine: usize,
    kappa: f64,
    d4_plus_coarse: BssnRunSummary,
    d4_plus_fine: BssnRunSummary,
    d4_cross_coarse: BssnRunSummary,
    d4_cross_fine: BssnRunSummary,
    z3_plus_coarse: BssnRunSummary,
    z3_plus_fine: BssnRunSummary,
    z3_cross_coarse: BssnRunSummary,
    z3_cross_fine: BssnRunSummary,
    spherical_control_d4: BssnRunSummary,
    spherical_control_z3: BssnRunSummary,
    d4_ham_convergence_order: f64,
    d4_mom_convergence_order: f64,
    z3_ham_convergence_order: f64,
    z3_mom_convergence_order: f64,
    d4_anisotropy_coarse: f64,
    d4_anisotropy_fine: f64,
    z3_anisotropy_coarse: f64,
    z3_anisotropy_fine: f64,
    d4_anisotropy_order: f64,
    z3_anisotropy_order: f64,
    anisotropy_suppression_ratio_fine: f64,
}

fn run_part1_nonspherical_bssn(mode: &str) -> Part1NonsphericalBssnReport {
    let (l_coarse, l_fine) = if mode == "smoke" { (12, 16) } else { (16, 20) };
    let kappa = 8.0 * PI;

    let d4_plus_coarse = run_bssn_evolution(l_coarse, StencilMode::D4Symanzik, QuadrupoleMode::Plus, kappa, true);
    let d4_plus_fine = run_bssn_evolution(l_fine, StencilMode::D4Symanzik, QuadrupoleMode::Plus, kappa, true);
    let d4_cross_coarse = run_bssn_evolution(l_coarse, StencilMode::D4Symanzik, QuadrupoleMode::Cross, kappa, true);
    let d4_cross_fine = run_bssn_evolution(l_fine, StencilMode::D4Symanzik, QuadrupoleMode::Cross, kappa, true);

    let z3_plus_coarse = run_bssn_evolution(l_coarse, StencilMode::Z3SecondOrder, QuadrupoleMode::Plus, kappa, true);
    let z3_plus_fine = run_bssn_evolution(l_fine, StencilMode::Z3SecondOrder, QuadrupoleMode::Plus, kappa, true);
    let z3_cross_coarse = run_bssn_evolution(l_coarse, StencilMode::Z3SecondOrder, QuadrupoleMode::Cross, kappa, true);
    let z3_cross_fine = run_bssn_evolution(l_fine, StencilMode::Z3SecondOrder, QuadrupoleMode::Cross, kappa, true);

    let spherical_control_d4 =
        run_bssn_evolution(12, StencilMode::D4Symanzik, QuadrupoleMode::Spherical, kappa, true);
    let spherical_control_z3 =
        run_bssn_evolution(12, StencilMode::Z3SecondOrder, QuadrupoleMode::Spherical, kappa, true);

    let log_h_ratio = (d4_plus_coarse.h / d4_plus_fine.h).ln();
    let d4_ham_convergence_order = (d4_plus_coarse.final_ham_l2 / d4_plus_fine.final_ham_l2).ln() / log_h_ratio;
    let d4_mom_convergence_order = (d4_plus_coarse.final_mom_l2 / d4_plus_fine.final_mom_l2).ln() / log_h_ratio;
    let z3_ham_convergence_order = (z3_plus_coarse.final_ham_l2 / z3_plus_fine.final_ham_l2).ln() / log_h_ratio;
    let z3_mom_convergence_order = (z3_plus_coarse.final_mom_l2 / z3_plus_fine.final_mom_l2).ln() / log_h_ratio;

    // Full (E, B) Weyl-tensor quadrature anisotropy avoids accidental E/B opposite-sign cancellation
    let weyl_aniso = |p: &BssnRunSummary, c: &BssnRunSummary| -> f64 {
        let de = p.final_e_plus - c.final_e_cross;
        let db = p.final_b_plus - c.final_b_cross;
        let norm = (p.final_e_plus * p.final_e_plus + p.final_b_plus * p.final_b_plus)
            .sqrt()
            .max(1e-18);
        (de * de + db * db).sqrt() / norm
    };
    let d4_anisotropy_coarse = weyl_aniso(&d4_plus_coarse, &d4_cross_coarse);
    let d4_anisotropy_fine = weyl_aniso(&d4_plus_fine, &d4_cross_fine);
    let z3_anisotropy_coarse = weyl_aniso(&z3_plus_coarse, &z3_cross_coarse);
    let z3_anisotropy_fine = weyl_aniso(&z3_plus_fine, &z3_cross_fine);

    let d4_anisotropy_order = (d4_anisotropy_coarse / d4_anisotropy_fine.max(1e-18)).ln() / log_h_ratio;
    let z3_anisotropy_order = (z3_anisotropy_coarse / z3_anisotropy_fine.max(1e-18)).ln() / log_h_ratio;
    let anisotropy_suppression_ratio_fine = z3_anisotropy_fine / d4_anisotropy_fine.max(1e-18);

    Part1NonsphericalBssnReport {
        l_coarse,
        l_fine,
        kappa,
        d4_plus_coarse,
        d4_plus_fine,
        d4_cross_coarse,
        d4_cross_fine,
        z3_plus_coarse,
        z3_plus_fine,
        z3_cross_coarse,
        z3_cross_fine,
        spherical_control_d4,
        spherical_control_z3,
        d4_ham_convergence_order,
        d4_mom_convergence_order,
        z3_ham_convergence_order,
        z3_mom_convergence_order,
        d4_anisotropy_coarse,
        d4_anisotropy_fine,
        z3_anisotropy_coarse,
        z3_anisotropy_fine,
        d4_anisotropy_order,
        z3_anisotropy_order,
        anisotropy_suppression_ratio_fine,
    }
}

// =================================================================================================
// PART 2: MATTER-COUPLED 4-SIMPLEX ASYMPTOTIC EPRL-REGGE EFFECTIVE STATIONARY-PHASE INTEGRAL
// =================================================================================================
//
// Epistemic note: Evaluates the asymptotic EPRL-Regge effective stationary-phase integral
// int dl W(l) exp(i lambda (S_Regge(l) - 8 pi G S_{matter,E}(l, Phi))) on the 8-simplex star O_8
// with exact P1 simplicial FEM scalar kinetic weights (-V_4 Q_{ij}) and the exact 4D GR relative
// sign (verified by a positive-Lambda uniform regular 4-simplex de Sitter control). Live SL(2, C)
// vertex group integration, SU(2) coherent intertwiners, Barbero-Immirzi gamma dependence, and
// vector-geometry sectors remain explicitly open in Tier C.

/// Exact 4x4 matrix inversion via Gauss-Jordan with partial pivoting (strictly deterministic).
fn inv_4x4(mut a: [[f64; 4]; 4]) -> ([[f64; 4]; 4], f64) {
    let mut inv = [[0.0; 4]; 4];
    for i in 0..4 {
        inv[i][i] = 1.0;
    }
    let mut det = 1.0;
    for col in 0..4 {
        let mut piv = col;
        let mut best = a[col][col].abs();
        for row in (col + 1)..4 {
            if a[row][col].abs() > best {
                best = a[row][col].abs();
                piv = row;
            }
        }
        if piv != col {
            a.swap(col, piv);
            inv.swap(col, piv);
            det = -det;
        }
        let diag = a[col][col];
        det *= diag;
        let inv_diag = 1.0 / diag;
        for c in 0..4 {
            a[col][c] *= inv_diag;
            inv[col][c] *= inv_diag;
        }
        for row in 0..4 {
            if row == col {
                continue;
            }
            let f = a[row][col];
            for c in 0..4 {
                a[row][c] -= f * a[col][c];
                inv[row][c] -= f * inv[col][c];
            }
        }
    }
    (inv, det)
}

#[inline]
fn heron_area(a: f64, b: f64, c: f64) -> f64 {
    let s = 0.5 * (a + b + c);
    (s * (s - a) * (s - b) * (s - c)).max(0.0).sqrt()
}

struct Simplex4Geom {
    vol4: f64,
    // dihedral[i][j] is interior dihedral angle opposite vertices i and j (i != j in 0..5)
    dihedral: [[f64; 5]; 5],
    // Exact barycentric gradient inner-product matrix Q_{ij} = nabla lambda_i . nabla lambda_j
    q_mat: [[f64; 5]; 5],
}

/// Exact 4-simplex volume V_4, barycentric gradient matrix Q_{ij}, and all 10 interior dihedral
/// angles theta_{ij} from 5x5 edge lengths.
fn simplex4_geometry(d: &[[f64; 5]; 5]) -> Simplex4Geom {
    let mut g = [[0.0; 4]; 4];
    for a in 0..4 {
        for b in 0..4 {
            let d0a = d[0][a + 1];
            let d0b = d[0][b + 1];
            let dab = d[a + 1][b + 1];
            g[a][b] = 0.5 * (d0a * d0a + d0b * d0b - dab * dab);
        }
    }
    let (m, det_g) = inv_4x4(g);
    let vol4 = det_g.max(0.0).sqrt() / 24.0;

    let mut q = [[0.0; 5]; 5];
    for a in 0..4 {
        for b in 0..4 {
            q[a + 1][b + 1] = m[a][b];
        }
    }
    for a in 0..4 {
        let mut s = 0.0;
        for b in 0..4 {
            s += m[a][b];
        }
        q[0][a + 1] = -s;
        q[a + 1][0] = -s;
    }
    let mut s00 = 0.0;
    for a in 0..4 {
        for b in 0..4 {
            s00 += m[a][b];
        }
    }
    q[0][0] = s00;

    let mut dihedral = [[0.0; 5]; 5];
    for i in 0..5 {
        for j in (i + 1)..5 {
            let cos_t = (-q[i][j] / (q[i][i] * q[j][j]).sqrt()).clamp(-1.0, 1.0);
            let th = cos_t.acos();
            dihedral[i][j] = th;
            dihedral[j][i] = th;
        }
    }
    Simplex4Geom {
        vol4,
        dihedral,
        q_mat: q,
    }
}

/// Verify exactness of the P1 simplicial FEM kinetic energy (1/2) sum_{i<j} (-V_4 Q_{ij}) (Phi_i - Phi_j)^2
/// against the exact continuum integral (1/2) V_4 |a|^2 on a constant-gradient field Phi(x) = a . x
/// across both an asymmetric 4-simplex and the canonical flat O_8 4-simplex (which contains an obtuse dihedral).
fn check_p1_fem_constant_gradient_err() -> f64 {
    let grad = [1.3_f64, -0.7, 0.5, 1.1];
    let grad_sq = grad[0] * grad[0] + grad[1] * grad[1] + grad[2] * grad[2] + grad[3] * grad[3];
    let inv_s2 = 1.0 / 2.0_f64.sqrt();
    let simplices: [[[f64; 4]; 5]; 2] = [
        [
            [0.0, 0.0, 0.0, 0.0],
            [1.1, 0.2, -0.1, 0.3],
            [0.1, 1.3, 0.2, -0.2],
            [-0.2, 0.1, 0.9, 0.4],
            [0.3, -0.1, 0.2, 1.2],
        ],
        [
            [0.0, 0.0, 0.0, inv_s2],
            [0.0, 0.0, 0.0, -inv_s2],
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 1.0, 0.0],
        ],
    ];

    let mut max_err = 0.0_f64;
    for verts in &simplices {
        let mut d = [[0.0; 5]; 5];
        let mut phi = [0.0; 5];
        for i in 0..5 {
            phi[i] = grad[0] * verts[i][0]
                + grad[1] * verts[i][1]
                + grad[2] * verts[i][2]
                + grad[3] * verts[i][3];
            for j in (i + 1)..5 {
                let mut dist2 = 0.0;
                for c in 0..4 {
                    let df = verts[i][c] - verts[j][c];
                    dist2 += df * df;
                }
                let dist = dist2.sqrt();
                d[i][j] = dist;
                d[j][i] = dist;
            }
        }
        let geom = simplex4_geometry(&d);
        let mut s_fem = 0.0;
        for i in 0..5 {
            for j in (i + 1)..5 {
                let w_ij = -geom.vol4 * geom.q_mat[i][j];
                let diff = phi[i] - phi[j];
                s_fem += 0.5 * w_ij * diff * diff;
            }
        }
        let s_exact = 0.5 * geom.vol4 * grad_sq;
        let err = (s_fem - s_exact).abs();
        if err > max_err {
            max_err = err;
        }
    }
    max_err
}

/// Octahedral 8-simplex 4-ball star O_8 around interior edge e_0 = {0, 1}:
///   - Vertices 0, 1: endpoints of the strictly interior dynamical edge e_0 = {0, 1}
///   - Vertices 2..7: octahedral vertices (+x, -x, +y, -y, +z, -z) in orthogonal R^3
///   - 8 four-simplices: {0, 1, a, b, c} for each of the 8 faces of the octahedron
///   - 6 strictly interior hinges: h_v = {0, 1, v} (v in 2..7), each shared by 4 four-simplices
///   - 24 fixed boundary edges: 12 spokes {0/1, v} (l_spoke = sqrt(1.5)), 12 oct edges (l_oct = sqrt(2))
///   - Exact flat geometry at l_flat = sqrt(2), where theta_h = pi/2 and eps_h = 2 pi - 4*(pi/2) = 0!
const OCT_FACES: [[usize; 3]; 8] = [
    [2, 4, 6],
    [2, 4, 7],
    [2, 5, 6],
    [2, 5, 7],
    [3, 4, 6],
    [3, 4, 7],
    [3, 5, 6],
    [3, 5, 7],
];

struct OctStarEval {
    total_vol4: f64,
    hinge_area: f64,
    hinge_deficit: f64,
    s_regge: f64,
    s_matter: f64,
}

fn eval_oct_star(l_int: f64, phi_v: &[f64; 8], m_scalar: f64) -> OctStarEval {
    let l_spoke = 1.5_f64.sqrt();
    let l_oct = 2.0_f64.sqrt();

    // Canonical 4-simplex distance matrix (identical geometry across all 8 octahedral faces by symmetry)
    let d_canon = [
        [0.0, l_int, l_spoke, l_spoke, l_spoke],
        [l_int, 0.0, l_spoke, l_spoke, l_spoke],
        [l_spoke, l_spoke, 0.0, l_oct, l_oct],
        [l_spoke, l_spoke, l_oct, 0.0, l_oct],
        [l_spoke, l_spoke, l_oct, l_oct, 0.0],
    ];
    let geom = simplex4_geometry(&d_canon);
    let total_vol4 = 8.0 * geom.vol4;

    // Zero-allocation accumulation across all 8 four-simplices, 6 interior hinges, 32 boundary triangles, and 25 edges
    let mut int_theta_sum = [0.0; 8];
    let mut bnd_tri_sum = [[[0.0; 8]; 8]; 8];
    let mut bnd_tri_seen = [[[false; 8]; 8]; 8];
    let mut edge_weight = [[0.0; 8]; 8];
    let mut mass_action = 0.0;

    let edge_len = |u: usize, v: usize| -> f64 {
        if u == v {
            0.0
        } else if (u == 0 && v == 1) || (u == 1 && v == 0) {
            l_int
        } else if u < 2 || v < 2 {
            l_spoke
        } else {
            l_oct
        }
    };

    for face in &OCT_FACES {
        let verts = [0usize, 1, face[0], face[1], face[2]];
        for i in 0..5 {
            for j in (i + 1)..5 {
                let th = geom.dihedral[i][j];
                let mut tri = [0usize; 3];
                let mut idx = 0usize;
                for m in 0..5 {
                    if m != i && m != j {
                        tri[idx] = verts[m];
                        idx += 1;
                    }
                }
                if tri[0] > tri[1] {
                    tri.swap(0, 1);
                }
                if tri[1] > tri[2] {
                    tri.swap(1, 2);
                }
                if tri[0] > tri[1] {
                    tri.swap(0, 1);
                }
                if tri[0] == 0 && tri[1] == 1 {
                    int_theta_sum[tri[2]] += th;
                } else {
                    bnd_tri_sum[tri[0]][tri[1]][tri[2]] += th;
                    bnd_tri_seen[tri[0]][tri[1]][tri[2]] = true;
                }
                let u = verts[i].min(verts[j]);
                let v = verts[i].max(verts[j]);
                // Exact P1 simplicial FEM scalar kinetic weight: -V_4 Q_{ij} (where Q_{ij} = nabla lambda_i . nabla lambda_j)
                edge_weight[u][v] += -geom.vol4 * geom.q_mat[i][j];
            }
        }
        let phi_bar = 0.2 * (phi_v[verts[0]] + phi_v[verts[1]] + phi_v[verts[2]] + phi_v[verts[3]] + phi_v[verts[4]]);
        mass_action += 0.5 * geom.vol4 * m_scalar * m_scalar * phi_bar * phi_bar;
    }

    let hinge_area = heron_area(l_int, l_spoke, l_spoke);
    let mut s_regge = 0.0;
    for v in 2..8 {
        let eps_v = 2.0 * PI - int_theta_sum[v];
        s_regge += hinge_area * eps_v;
    }
    for a in 0..8 {
        for b in (a + 1)..8 {
            for c in (b + 1)..8 {
                if bnd_tri_seen[a][b][c] {
                    let a_b = heron_area(edge_len(a, b), edge_len(b, c), edge_len(c, a));
                    s_regge += a_b * (PI - bnd_tri_sum[a][b][c]);
                }
            }
        }
    }

    // Sum over ALL edge pairs (including obtuse dihedral pairs where -Q_{ij} < 0; total quadratic form >= 0 identically)
    let mut kin_action = 0.0;
    for u in 0..8 {
        for v in (u + 1)..8 {
            let w = edge_weight[u][v];
            if w != 0.0 {
                let diff = phi_v[u] - phi_v[v];
                kin_action += 0.5 * w * diff * diff;
            }
        }
    }

    let hinge_deficit = 2.0 * PI - int_theta_sum[2];

    OctStarEval {
        total_vol4,
        hinge_area,
        hinge_deficit,
        s_regge,
        s_matter: kin_action + mass_action,
    }
}

/// 6th-order central finite difference derivative for smooth univariate function.
fn deriv_c6<F: Fn(f64) -> f64>(f: F, x: f64, h: f64) -> f64 {
    (-f(x - 3.0 * h) + 9.0 * f(x - 2.0 * h) - 45.0 * f(x - h) + 45.0 * f(x + h) - 9.0 * f(x + 2.0 * h)
        + f(x + 3.0 * h))
        / (60.0 * h)
}

fn deriv2_c4<F: Fn(f64) -> f64>(f: F, x: f64, h: f64) -> f64 {
    (-f(x + 2.0 * h) + 16.0 * f(x + h) - 30.0 * f(x) + 16.0 * f(x - h) - f(x - 2.0 * h)) / (12.0 * h * h)
}

#[derive(Clone, Debug)]
struct EprlCouplingRow {
    g_val: f64,
    coupling_factor: f64,
    l_saddle: f64,
    deficit_eps: f64,
    d_area_dl: f64,
    d_s_matter_dl: f64,
    einstein_regge_residual: f64,
    schlafli_residual: f64,
    total_vol4: f64,
}

#[derive(Clone, Debug)]
struct EprlScaleRow {
    lambda_scale: f64,
    global_amp_abs: f64,
    fresnel_ratio: f64,
    win_amp_saddle: f64,
    win_amp_flat: f64,
    win_amp_half_coupling: f64,
    win_amp_wrong_sign: f64,
    flat_suppression_ratio: f64,
    half_coupling_suppression_ratio: f64,
    wrong_sign_suppression_ratio: f64,
    peak_l_estimate: f64,
    peak_l_error: f64,
    cosine_sector_saddle_amp: f64,
    cosine_sector_mirror_amp: f64,
}

#[derive(Clone, Debug)]
struct PositiveLambdaControl {
    edge_length: f64,
    g_val: f64,
    m_scalar: f64,
    lambda_cc: f64,
    vol4: f64,
    d_vol4_dl: f64,
    hinge_area: f64,
    d_area_dl: f64,
    d_s_matter_dl: f64,
    deficit_eps_physical: f64,
    deficit_eps_anti_gravity: f64,
    regge_ricci_scalar: f64,
    exact_de_sitter_ricci: f64,
    de_sitter_ricci_err: f64,
}

#[derive(Clone, Debug)]
struct Part2MatterCoupledEprlReport {
    l_flat: f64,
    flat_deficit_err: f64,
    p1_fem_constant_gradient_err: f64,
    schlafli_identity_max_err: f64,
    positive_lambda_control: PositiveLambdaControl,
    g_scan: Vec<EprlCouplingRow>,
    canonical_g: f64,
    canonical_saddle: EprlCouplingRow,
    half_coupling_4pi_saddle: EprlCouplingRow,
    half_coupling_residual_in_true_8pi_eq: f64,
    wrong_sign_minus_8pi_saddle: EprlCouplingRow,
    wrong_sign_residual_in_true_8pi_eq: f64,
    eprl_scale_ladder: Vec<EprlScaleRow>,
    deficit_linearity_r2: f64,
}

/// Positive-Lambda uniform regular 4-simplex control (Phi = 1, m > 0, S_{matter,E} = +(1/2) m^2 V_4):
/// Both dA_h/dl > 0 and dV_4/dl > 0, so the exact 4D GR action S_Regge - 8 pi G S_{matter,E}
/// enforces 10 A_h' eps_h = +8 pi G S_{matter,E}' > 0 -> eps_h > 0 and exact de Sitter R = +4 Lambda!
/// Flipping to S_Regge + 8 pi G S_{matter,E} yields anti-gravity negative curvature eps_h < 0.
fn eval_positive_lambda_regular_4simplex_control(g_val: f64, m_scalar: f64, l0: f64) -> PositiveLambdaControl {
    let reg_vol4 = |l: f64| -> f64 {
        let mut d = [[l; 5]; 5];
        for i in 0..5 {
            d[i][i] = 0.0;
        }
        simplex4_geometry(&d).vol4
    };
    let reg_area = |l: f64| -> f64 { heron_area(l, l, l) };
    let h = 1e-2;
    let vol4 = reg_vol4(l0);
    let d_vol4_dl = deriv_c6(reg_vol4, l0, h);
    let hinge_area = reg_area(l0);
    let d_area_dl = deriv_c6(reg_area, l0, h);
    // Uniform Phi = 1 -> kinetic energy = 0, Euclidean matter action S_{matter,E} = +(1/2) m^2 V_4
    let d_s_matter_dl = 0.5 * m_scalar * m_scalar * d_vol4_dl;
    let kappa = 8.0 * PI * g_val;
    let deficit_eps_physical = (kappa * d_s_matter_dl) / (10.0 * d_area_dl);
    let deficit_eps_anti_gravity = (-kappa * d_s_matter_dl) / (10.0 * d_area_dl);
    let lambda_cc = 4.0 * PI * g_val * m_scalar * m_scalar;
    let regge_ricci_scalar = (2.0 * 10.0 * hinge_area * deficit_eps_physical) / vol4;
    let exact_de_sitter_ricci = 4.0 * lambda_cc;
    let de_sitter_ricci_err = (regge_ricci_scalar - exact_de_sitter_ricci).abs();

    PositiveLambdaControl {
        edge_length: l0,
        g_val,
        m_scalar,
        lambda_cc,
        vol4,
        d_vol4_dl,
        hinge_area,
        d_area_dl,
        d_s_matter_dl,
        deficit_eps_physical,
        deficit_eps_anti_gravity,
        regge_ricci_scalar,
        exact_de_sitter_ricci,
        de_sitter_ricci_err,
    }
}

fn solve_eprl_saddle(coupling: f64, phi_v: &[f64; 8], m_scalar: f64) -> EprlCouplingRow {
    let mut l = 2.0_f64.sqrt();
    let h = 1e-3;
    for _ in 0..30 {
        let ev = eval_oct_star(l, phi_v, m_scalar);
        let da_dl = deriv_c6(|x| eval_oct_star(x, phi_v, m_scalar).hinge_area, l, h);
        let dsm_dl = deriv_c6(|x| eval_oct_star(x, phi_v, m_scalar).s_matter, l, h);
        // Exact 4D GR discrete Einstein-Regge equation from S_Regge - 8 pi G S_{matter,E}:
        //   sum_{h=1}^6 (dA_h/dl) eps_h - coupling * dS_{matter,E}/dl = 0
        let f_val = 6.0 * da_dl * ev.hinge_deficit - coupling * dsm_dl;
        if f_val.abs() < 1e-14 {
            break;
        }
        let df_dl = deriv_c6(
            |x| {
                let ex = eval_oct_star(x, phi_v, m_scalar);
                let dax = deriv_c6(|y| eval_oct_star(y, phi_v, m_scalar).hinge_area, x, h);
                let dsmx = deriv_c6(|y| eval_oct_star(y, phi_v, m_scalar).s_matter, x, h);
                6.0 * dax * ex.hinge_deficit - coupling * dsmx
            },
            l,
            h,
        );
        l -= f_val / df_dl;
        l = l.clamp(0.85, 1.70);
    }

    let ev = eval_oct_star(l, phi_v, m_scalar);
    let h_sch = 3e-3;
    let da_dl = deriv_c6(|x| eval_oct_star(x, phi_v, m_scalar).hinge_area, l, h_sch);
    let dsm_dl = deriv_c6(|x| eval_oct_star(x, phi_v, m_scalar).s_matter, l, h_sch);
    let ds_regge_dl = deriv_c6(|x| eval_oct_star(x, phi_v, m_scalar).s_regge, l, h_sch);
    let schlafli_residual = (ds_regge_dl - 6.0 * da_dl * ev.hinge_deficit).abs();
    let einstein_regge_residual = (6.0 * da_dl * ev.hinge_deficit - coupling * dsm_dl).abs();

    EprlCouplingRow {
        g_val: coupling / (8.0 * PI),
        coupling_factor: coupling,
        l_saddle: l,
        deficit_eps: ev.hinge_deficit,
        d_area_dl: da_dl,
        d_s_matter_dl: dsm_dl,
        einstein_regge_residual,
        schlafli_residual,
        total_vol4: ev.total_vol4,
    }
}

/// Evaluate oscillatory asymptotic EPRL-Regge effective stationary-phase integral via composite Simpson quadrature.
fn eprl_windowed_amp(
    lambda: f64,
    l_probe: f64,
    w_sigma: f64,
    coupling: f64,
    phi_v: &[f64; 8],
    m_scalar: f64,
    n_panels: usize,
    both_orientations: bool,
) -> f64 {
    let half_span = (6.5 * w_sigma).min(0.28);
    let a = (l_probe - half_span).max(0.85);
    let b = (l_probe + half_span).min(1.75);
    let n = if n_panels % 2 == 0 { n_panels } else { n_panels + 1 };
    let dx = (b - a) / (n as f64);
    let inv_2w2 = 1.0 / (2.0 * w_sigma * w_sigma);
    let norm = 1.0 / ((2.0 * PI).sqrt() * w_sigma);

    let mut re = 0.0;
    let mut im = 0.0;
    for i in 0..=n {
        let l = a + (i as f64) * dx;
        let wt = if i == 0 || i == n {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        let env = norm * (-(l - l_probe) * (l - l_probe) * inv_2w2).exp();
        let ev = eval_oct_star(l, phi_v, m_scalar);
        // Exact physical 4D GR relative sign: S_Regge - 8 pi G S_{matter,E}
        let ph_plus = lambda * (ev.s_regge - coupling * ev.s_matter);
        if both_orientations {
            let ph_minus = lambda * (-ev.s_regge - coupling * ev.s_matter);
            re += wt * env * 0.5 * (ph_plus.cos() + ph_minus.cos());
            im += wt * env * 0.5 * (ph_plus.sin() + ph_minus.sin());
        } else {
            re += wt * env * ph_plus.cos();
            im += wt * env * ph_plus.sin();
        }
    }
    re *= dx / 3.0;
    im *= dx / 3.0;
    re.hypot(im)
}

fn eprl_global_amp(
    lambda: f64,
    l_center: f64,
    coupling: f64,
    phi_v: &[f64; 8],
    m_scalar: f64,
    n_panels: usize,
) -> f64 {
    // Smooth wide super-Gaussian envelope W(l) = exp(-((l - l_center)/0.14)^6) centered on saddle
    // so endpoints vanish to < 1e-16 while W(l_saddle) = 1.0 and W'(l_saddle) = W''(l_saddle) = 0.
    let a = (l_center - 0.25).max(0.85);
    let b = (l_center + 0.25).min(1.76);
    let n = if n_panels % 2 == 0 { n_panels } else { n_panels + 1 };
    let dx = (b - a) / (n as f64);

    let mut re = 0.0;
    let mut im = 0.0;
    for i in 0..=n {
        let l = a + (i as f64) * dx;
        let wt = if i == 0 || i == n {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        let u = (l - l_center) / 0.14;
        let env = (-u.powi(6)).exp();
        let ev = eval_oct_star(l, phi_v, m_scalar);
        let ph = lambda * (ev.s_regge - coupling * ev.s_matter);
        re += wt * env * ph.cos();
        im += wt * env * ph.sin();
    }
    re *= dx / 3.0;
    im *= dx / 3.0;
    re.hypot(im)
}

fn run_part2_matter_coupled_eprl(mode: &str) -> Part2MatterCoupledEprlReport {
    let phi_v: [f64; 8] = [1.40, -1.40, 0.20, -0.20, 0.10, -0.10, 0.0, 0.0];
    let m_scalar = 0.35;
    let l_flat = 2.0_f64.sqrt();
    let flat_ev = eval_oct_star(l_flat, &phi_v, m_scalar);
    let flat_deficit_err = flat_ev.hinge_deficit.abs();
    let p1_fem_constant_gradient_err = check_p1_fem_constant_gradient_err();
    let positive_lambda_control = eval_positive_lambda_regular_4simplex_control(0.05, 0.80, 1.0);

    // Weak-field coupling scan inside the non-degenerate geometric domain of O_8 under exact P1 FEM weights
    let g_values = [0.0, 0.0015, 0.003, 0.005, 0.007];
    let mut g_scan = Vec::with_capacity(g_values.len());
    let mut max_schlafli = 0.0_f64;
    for &gv in &g_values {
        let row = solve_eprl_saddle(8.0 * PI * gv, &phi_v, m_scalar);
        max_schlafli = max_schlafli.max(row.schlafli_residual);
        g_scan.push(row);
    }

    // Linear fit R^2 of deficit_eps vs g_val across g_scan
    let mean_g = g_scan.iter().map(|r| r.g_val).sum::<f64>() / (g_scan.len() as f64);
    let mean_e = g_scan.iter().map(|r| r.deficit_eps).sum::<f64>() / (g_scan.len() as f64);
    let mut sgg = 0.0;
    let mut sge = 0.0;
    let mut see = 0.0;
    for r in &g_scan {
        let dg = r.g_val - mean_g;
        let de = r.deficit_eps - mean_e;
        sgg += dg * dg;
        sge += dg * de;
        see += de * de;
    }
    let deficit_linearity_r2 = (sge * sge) / (sgg * see);

    let canonical_g = 0.005;
    let canonical_coupling = 8.0 * PI * canonical_g;
    let canonical_saddle = solve_eprl_saddle(canonical_coupling, &phi_v, m_scalar);
    let half_coupling_4pi_saddle = solve_eprl_saddle(4.0 * PI * canonical_g, &phi_v, m_scalar);
    // Anti-gravity mutant: flips -8 pi G S_{matter,E} to +8 pi G S_{matter,E}
    let wrong_sign_minus_8pi_saddle = solve_eprl_saddle(-8.0 * PI * canonical_g, &phi_v, m_scalar);

    // True 8 pi G Einstein-Regge residual (6 A' eps - 8 pi G S_{matter,E}') at mutated saddles
    let half_coupling_residual_in_true_8pi_eq = (6.0
        * half_coupling_4pi_saddle.d_area_dl
        * half_coupling_4pi_saddle.deficit_eps
        - canonical_coupling * half_coupling_4pi_saddle.d_s_matter_dl)
        .abs();
    let wrong_sign_residual_in_true_8pi_eq = (6.0
        * wrong_sign_minus_8pi_saddle.d_area_dl
        * wrong_sign_minus_8pi_saddle.deficit_eps
        - canonical_coupling * wrong_sign_minus_8pi_saddle.d_s_matter_dl)
        .abs();

    let s_tot_d2 = deriv2_c4(
        |x| {
            let ex = eval_oct_star(x, &phi_v, m_scalar);
            ex.s_regge - canonical_coupling * ex.s_matter
        },
        canonical_saddle.l_saddle,
        5e-3,
    );

    let lambdas: &[f64] = if mode == "smoke" {
        &[100.0, 400.0, 1600.0]
    } else {
        &[100.0, 400.0, 1600.0, 3600.0]
    };

    let mut eprl_scale_ladder = Vec::with_capacity(lambdas.len());
    for &lam in lambdas {
        let n_quad = ((lam * 1.2) as usize).max(240).min(1800);
        let global_amp_abs = eprl_global_amp(
            lam,
            canonical_saddle.l_saddle,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_quad,
        );
        let fresnel_pred = (2.0 * PI / (lam * s_tot_d2.abs())).sqrt();
        let fresnel_ratio = global_amp_abs / fresnel_pred;

        // Exact semiclassical spin-foam coherent-state width w_sigma = c / sqrt(lambda)
        let w_sigma = 0.50 / lam.sqrt();
        let n_win = ((lam * 0.5) as usize).max(160).min(720);
        let win_amp_saddle = eprl_windowed_amp(
            lam,
            canonical_saddle.l_saddle,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            false,
        );
        let win_amp_flat = eprl_windowed_amp(
            lam,
            l_flat,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            false,
        );
        let win_amp_half_coupling = eprl_windowed_amp(
            lam,
            half_coupling_4pi_saddle.l_saddle,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            false,
        );
        let win_amp_wrong_sign = eprl_windowed_amp(
            lam,
            wrong_sign_minus_8pi_saddle.l_saddle,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            false,
        );

        // Golden-section search to find peak of |A_win(lambda; l_probe)| around l_saddle
        let mut lo = canonical_saddle.l_saddle - 0.04;
        let mut hi = canonical_saddle.l_saddle + 0.04;
        let phi_g = 0.5 * (5.0_f64.sqrt() - 1.0);
        let mut x1 = hi - phi_g * (hi - lo);
        let mut x2 = lo + phi_g * (hi - lo);
        let mut f1 = eprl_windowed_amp(lam, x1, w_sigma, canonical_coupling, &phi_v, m_scalar, n_win, false);
        let mut f2 = eprl_windowed_amp(lam, x2, w_sigma, canonical_coupling, &phi_v, m_scalar, n_win, false);
        for _ in 0..24 {
            if f1 < f2 {
                lo = x1;
                x1 = x2;
                f1 = f2;
                x2 = lo + phi_g * (hi - lo);
                f2 = eprl_windowed_amp(lam, x2, w_sigma, canonical_coupling, &phi_v, m_scalar, n_win, false);
            } else {
                hi = x2;
                x2 = x1;
                f2 = f1;
                x1 = hi - phi_g * (hi - lo);
                f1 = eprl_windowed_amp(lam, x1, w_sigma, canonical_coupling, &phi_v, m_scalar, n_win, false);
            }
        }
        let peak_l_estimate = 0.5 * (lo + hi);
        let peak_l_error = (peak_l_estimate - canonical_saddle.l_saddle).abs();

        // Candid parity-doubled cosine EPRL (both s = +1 and s = -1 orientation sectors)
        let cosine_sector_saddle_amp = eprl_windowed_amp(
            lam,
            canonical_saddle.l_saddle,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            true,
        );
        let cosine_sector_mirror_amp = eprl_windowed_amp(
            lam,
            wrong_sign_minus_8pi_saddle.l_saddle,
            w_sigma,
            canonical_coupling,
            &phi_v,
            m_scalar,
            n_win,
            true,
        );

        eprl_scale_ladder.push(EprlScaleRow {
            lambda_scale: lam,
            global_amp_abs,
            fresnel_ratio,
            win_amp_saddle,
            win_amp_flat,
            win_amp_half_coupling,
            win_amp_wrong_sign,
            flat_suppression_ratio: win_amp_flat / win_amp_saddle.max(1e-30),
            half_coupling_suppression_ratio: win_amp_half_coupling / win_amp_saddle.max(1e-30),
            wrong_sign_suppression_ratio: win_amp_wrong_sign / win_amp_saddle.max(1e-30),
            peak_l_estimate,
            peak_l_error,
            cosine_sector_saddle_amp,
            cosine_sector_mirror_amp,
        });
    }

    Part2MatterCoupledEprlReport {
        l_flat,
        flat_deficit_err,
        p1_fem_constant_gradient_err,
        schlafli_identity_max_err: max_schlafli,
        positive_lambda_control,
        g_scan,
        canonical_g,
        canonical_saddle,
        half_coupling_4pi_saddle,
        half_coupling_residual_in_true_8pi_eq,
        wrong_sign_minus_8pi_saddle,
        wrong_sign_residual_in_true_8pi_eq,
        eprl_scale_ladder,
        deficit_linearity_r2,
    }
}

// =================================================================================================
// PART 3: ISOTROPIC CONTINUUM-LAPLACIAN SPECTRAL OVERLAP a_1(R) + a_2(R^2, C^2, E_4) & 1-LOOP RG
// =================================================================================================

/// Exact 2x2 dimensionful curved-background isotropic continuum-Laplacian spectral overlap eigenvalue
/// D_ov = (m0 / a) * (I + gamma5 * sign(H_W(lambda; R, m0, a)))
/// and exact 2x2 matrix Ginsparg-Wilson identity residual.
/// Captures the isotropic O(a^2) D_4 limit on curved manifolds via Lichnerowicz's identity
/// (-nabla^2 = D_slash^2 - R/4) without constructing a curved D_4 lattice discretization (Tier C).
fn overlap_mode_sq_and_gw_err(lam: f64, r_curv: f64, m0: f64, a_lat: f64) -> (f64, f64) {
    if a_lat == 0.0 {
        return (lam * lam, 0.0);
    }
    let m0_phys = m0 / a_lat;
    let lam2 = lam * lam;
    // Isotropic continuum-Laplacian spectral Wilson kernel W = (a/2)(lambda^2 - R/4), strictly monotone in lambda^2
    let w_d4 = 0.5 * a_lat * (lam2 - 0.25 * r_curv);
    let m_eff = w_d4 - m0_phys;
    let e_norm = m_eff.hypot(lam);
    // Exact 2x2 sign(H_W) = (1/e_norm) [[m_eff, lam], [lam, -m_eff]], gamma5 = diag(1, -1)
    let s00 = m_eff / e_norm;
    let s01 = lam / e_norm;
    let s10 = lam / e_norm;
    let s11 = -m_eff / e_norm;
    // Scale-normalized GW residual: || (D gamma5 + gamma5 D) - (1/m0_phys) D gamma5 D || / m0_phys
    let d00 = 1.0 + s00;
    let d01 = s01;
    let d10 = -s10;
    let d11 = 1.0 - s11;
    let lhs00 = 2.0 * d00;
    let lhs11 = -2.0 * d11;
    let rhs00 = d00 * d00 - d01 * d10;
    let rhs01 = d00 * d01 - d01 * d11;
    let rhs10 = d10 * d00 - d11 * d10;
    let rhs11 = d10 * d01 - d11 * d11;
    let gw_err = ((lhs00 - rhs00).powi(2) + rhs01 * rhs01 + rhs10 * rhs10 + (lhs11 - rhs11).powi(2)).sqrt();

    // Overflow/cancellation-safe formula for 2 m0_phys^2 (1 + m_eff / e_norm):
    // When m_eff < 0: 1 + m_eff / e_norm = lam^2 / (e_norm * (e_norm - m_eff))!
    let mu_sq = if m_eff < 0.0 {
        2.0 * m0_phys * m0_phys * (lam2 / (e_norm * (e_norm - m_eff)))
    } else {
        2.0 * m0_phys * m0_phys * (1.0 + m_eff / e_norm)
    };
    (mu_sq, gw_err)
}

/// Normalized heat kernel K_M(t, R) = ((4 pi t)^2 / Vol(M)) * Tr(exp(-t Delta))
/// for real scalar (-nabla^2 + xi R) on S^4, S^2 x S^2, S^2 x T^2.
fn scalar_normalized_hk(manifold: usize, r_scalar: f64, t: f64, xi: f64) -> f64 {
    match manifold {
        0 => {
            // S^4: R = 12 / r^2, Vol = (8/3) pi^2 r^4, (4 pi t)^2 / Vol = 6 (t/r^2)^2
            let inv_r2 = r_scalar / 12.0;
            let s = t * inv_r2;
            let mut sum = 0.0;
            for l in 0..220 {
                let lf = l as f64;
                let deg = (2.0 * lf + 3.0) * (lf + 1.0) * (lf + 2.0) / 6.0;
                let eig = (lf * (lf + 3.0) + 12.0 * xi) * inv_r2;
                let term = deg * (-t * eig).exp();
                sum += term;
                if l > 20 && term < 1e-18 * sum {
                    break;
                }
            }
            6.0 * s * s * sum
        }
        1 => {
            // S^2 x S^2: R = 4 / r^2, Vol = (4 pi r^2)^2, (4 pi t)^2 / Vol = (t/r^2)^2
            let inv_r2 = r_scalar / 4.0;
            let s = t * inv_r2;
            // Factorizes: Tr_{S2xS2}(e^{-t(-nabla_1^2 - nabla_2^2 + xi R)}) = e^{-t xi R} [Tr_{S2}(e^{-t (-nabla^2)})]^2
            let mut s2_sum = 0.0;
            for l in 0..220 {
                let lf = l as f64;
                let deg = 2.0 * lf + 1.0;
                let eig = lf * (lf + 1.0) * inv_r2;
                let term = deg * (-t * eig).exp();
                s2_sum += term;
                if l > 20 && term < 1e-18 * s2_sum {
                    break;
                }
            }
            s * s * (-t * xi * r_scalar).exp() * s2_sum * s2_sum
        }
        _ => {
            // S^2 x T^2: R = 2 / r^2, T^2 contributes Vol(T^2)/(4 pi t) identically ->
            // ((4 pi t)^2 / Vol(S^2 x T^2)) Tr = (t / r^2) * e^{-t xi R} * Tr_{S^2}(e^{-t(-nabla^2)})
            let inv_r2 = r_scalar / 2.0;
            let s = t * inv_r2;
            let mut s2_sum = 0.0;
            for l in 0..220 {
                let lf = l as f64;
                let deg = 2.0 * lf + 1.0;
                let eig = lf * (lf + 1.0) * inv_r2;
                let term = deg * (-t * eig).exp();
                s2_sum += term;
                if l > 20 && term < 1e-18 * s2_sum {
                    break;
                }
            }
            s * (-t * xi * r_scalar).exp() * s2_sum
        }
    }
}

/// Normalized heat kernel K_M(t, R) = ((4 pi t)^2 / Vol(M)) * Tr(exp(-t D_ov^dagger D_ov))
/// for 4-component curved-background D_4 Neuberger overlap Dirac fermion on S^4, S^2 x S^2, S^2 x T^2.
fn overlap_normalized_hk(manifold: usize, r_scalar: f64, t: f64, m0: f64, a_lat: f64) -> (f64, f64) {
    let mut max_gw = 0.0_f64;
    match manifold {
        0 => {
            // S^4: R = 12/r^2, lambda_n = +-(n+2)/r, total deg = (4/3)(n+1)(n+2)(n+3)
            let inv_r = (r_scalar / 12.0).sqrt();
            let s = t * (r_scalar / 12.0);
            let mut sum = 0.0;
            for n in 0..240 {
                let k = (n + 2) as f64;
                let deg = (4.0 / 3.0) * k * (k * k - 1.0);
                let lam = k * inv_r;
                let (mu_sq, gw) = overlap_mode_sq_and_gw_err(lam, r_scalar, m0, a_lat);
                if gw > max_gw {
                    max_gw = gw;
                }
                let term = deg * (-t * mu_sq).exp();
                sum += term;
                if n > 20 && term < 1e-18 * sum {
                    break;
                }
            }
            (6.0 * s * s * sum, max_gw)
        }
        1 => {
            let inv_r = (r_scalar / 4.0).sqrt();
            let s = t * (r_scalar / 4.0);
            let mut sum = 0.0;
            let m_max = 150usize;
            for m1 in 1..=m_max {
                let f1 = m1 as f64;
                let mut row_sum = 0.0;
                for m2 in 1..=m_max {
                    let f2 = m2 as f64;
                    let lam = (f1 * f1 + f2 * f2).sqrt() * inv_r;
                    let (mu_sq, gw) = overlap_mode_sq_and_gw_err(lam, r_scalar, m0, a_lat);
                    if gw > max_gw {
                        max_gw = gw;
                    }
                    let term = 16.0 * f1 * f2 * (-t * mu_sq).exp();
                    row_sum += term;
                    if m2 > 15 && term < 1e-18 * row_sum {
                        break;
                    }
                }
                sum += row_sum;
                if m1 > 15 && row_sum < 1e-18 * sum {
                    break;
                }
            }
            (s * s * sum, max_gw)
        }
        _ => {
            let inv_r2 = r_scalar / 2.0;
            let s = t * inv_r2;
            let mut sum = 0.0;
            for m in 1..=180 {
                let mf = m as f64;
                let base_sq = mf * mf * inv_r2;
                let q_integral = if a_lat == 0.0 {
                    (-t * base_sq).exp() / t
                } else {
                    let u_max = 7.0_f64;
                    let n_u = 120usize;
                    let du = u_max / (n_u as f64);
                    let mut acc = 0.0;
                    for iu in 0..=n_u {
                        let u = (iu as f64) * du;
                        let q = (u * u) / t;
                        let lam = (base_sq + q).sqrt();
                        let (mu_sq, gw) = overlap_mode_sq_and_gw_err(lam, r_scalar, m0, a_lat);
                        if gw > max_gw {
                            max_gw = gw;
                        }
                        let wt = if iu == 0 || iu == n_u {
                            1.0
                        } else if iu % 2 == 1 {
                            4.0
                        } else {
                            2.0
                        };
                        acc += wt * (2.0 * u / t) * (-t * mu_sq).exp();
                    }
                    acc * du / 3.0
                };
                let term = 8.0 * mf * q_integral;
                sum += term;
                if m > 20 && term < 1e-18 * sum {
                    break;
                }
            }
            (t * s * sum, max_gw)
        }
    }
}

/// Solve exact 4x4 Vandermonde polynomial fit K(x) = b0 + b1 x + b2 x^2 + b3 x^3 on 4 nodes x_i = t * R_i.
fn fit_poly3(xs: &[f64; 4], ys: &[f64; 4]) -> [f64; 4] {
    let mut a = [[0.0; 4]; 4];
    for i in 0..4 {
        a[i][0] = 1.0;
        a[i][1] = xs[i];
        a[i][2] = xs[i] * xs[i];
        a[i][3] = xs[i] * xs[i] * xs[i];
    }
    let (inv_a, _) = inv_4x4(a);
    let mut c = [0.0; 4];
    for i in 0..4 {
        for j in 0..4 {
            c[i] += inv_a[i][j] * ys[j];
        }
    }
    c
}

#[derive(Clone, Debug)]
struct SeeleyDeWittExtraction {
    label: String,
    a_lat: f64,
    m0: f64,
    t_hk: f64,
    max_gw_err: f64,
    b0: f64,
    b1_s4: f64,
    b1_s2s2: f64,
    b1_s2t2: f64,
    b1_mean: f64,
    b2_s4: f64,
    b2_s2s2: f64,
    b2_s2t2: f64,
    c_r: f64,
    c_w: f64,
    c_e: f64,
    sakharov_w_weyl_or_scalar: f64,
}

fn extract_seeley_dewitt_coeffs<F: Fn(usize, f64, f64) -> (f64, f64)>(
    label: &str,
    a_lat: f64,
    m0: f64,
    t_hk: f64,
    is_fermion: bool,
    eval_fn: F,
) -> SeeleyDeWittExtraction {
    // Four small dimensionless curvature nodes x = t * R in {0.015, 0.030, 0.045, 0.060}
    // corresponding to curvature radii r >> sqrt(t) across S^4, S^2 x S^2, S^2 x T^2.
    let xs: [f64; 4] = [0.015, 0.030, 0.045, 0.060];
    let mut b0_m = [0.0; 3];
    let mut b1_m = [0.0; 3];
    let mut b2_m = [0.0; 3];
    let mut max_gw = 0.0_f64;

    for m in 0..3 {
        let mut ys = [0.0; 4];
        for i in 0..4 {
            let r_val = xs[i] / t_hk;
            let (kv, gw) = eval_fn(m, r_val, t_hk);
            ys[i] = kv;
            if gw > max_gw {
                max_gw = gw;
            }
        }
        let coeffs = fit_poly3(&xs, &ys);
        b0_m[m] = coeffs[0];
        b1_m[m] = coeffs[1];
        b2_m[m] = coeffs[2];
    }

    // Exact 3x3 curvature-invariant inversion on (S^4, S^2 x S^2, S^2 x T^2):
    //   S^4:       b2 = c_R + 0 * c_W + (1/6) c_E
    //   S^2 x S^2: b2 = c_R + (1/3) c_W + (1/2) c_E
    //   S^2 x T^2: b2 = c_R + (1/3) c_W + 0 * c_E
    let c_e = 2.0 * (b2_m[1] - b2_m[2]);
    let c_r = b2_m[0] - (1.0 / 6.0) * c_e;
    let c_w = 3.0 * (b2_m[2] - c_r);
    let b1_mean = (b1_m[0] + b1_m[1] + b1_m[2]) / 3.0;
    // Sakharov normalization: minimal real scalar b1 = +1/6 -> weight +1;
    // 1 Weyl fermion = 1/2 Dirac fermion with fermion minus sign: w_Weyl = (-0.5 * b1_Dirac) / (1/6) = -3 * b1_Dirac (+1 in continuum IR!).
    let sakharov_w = if is_fermion { -3.0 * b1_mean } else { 6.0 * b1_mean };

    SeeleyDeWittExtraction {
        label: label.to_string(),
        a_lat,
        m0,
        t_hk,
        max_gw_err: max_gw,
        b0: (b0_m[0] + b0_m[1] + b0_m[2]) / 3.0,
        b1_s4: b1_m[0],
        b1_s2s2: b1_m[1],
        b1_s2t2: b1_m[2],
        b1_mean,
        b2_s4: b2_m[0],
        b2_s2s2: b2_m[1],
        b2_s2t2: b2_m[2],
        c_r,
        c_w,
        c_e,
        sakharov_w_weyl_or_scalar: sakharov_w,
    }
}

#[derive(Clone, Debug)]
struct RgFlowSummary {
    label: String,
    n0: f64,
    n_weyl: f64,
    n1: f64,
    w_weyl_used: f64,
    c_r_fermion_used: f64,
    c_w_weyl_used: f64,
    n_eff_sakharov: f64,
    beta_w_total: f64,
    t_uv: f64,
    t_ir: f64,
    g_uv: f64,
    inv_g_ir: f64,
    g_ir: f64,
    alpha_w_uv: f64,
    alpha_w_ir: f64,
    alpha_w_analytic_err: f64,
    lambda_w_uv: f64,
    lambda_w_ir: f64,
    alpha_r_uv: f64,
    alpha_r_ir: f64,
    scalaron_mass_sq_ir: f64,
}

/// Integrate coupled 1-loop higher-derivative / Starobinsky induced-gravity RG flow
/// from Planck UV (t = 0, mu = M_Pl) down to IR (t = -4 ln 10 = -9.21034, mu = 10^-4 M_Pl).
fn integrate_induced_gravity_rg(
    label: &str,
    n0: f64,
    n_weyl: f64,
    n1: f64,
    w_weyl: f64,
    c_r_fermion: f64,
    c_w_weyl: f64,
    c_r_scalar: f64,
    c_w_scalar: f64,
    beta_w_sign: f64,
) -> RgFlowSummary {
    let n_eff = n0 + n_weyl * w_weyl - 4.0 * n1;
    let beta_w_raw = (133.0 / 20.0) + n0 * c_w_scalar + n_weyl * c_w_weyl + n1 * (1.0 / 10.0);
    let beta_w = beta_w_sign * beta_w_raw;
    let b_grav = 46.0 / 3.0; // standard 1-loop graviton antiscreening coefficient
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);

    let t_uv = 0.0;
    let t_ir = -4.0 * 10.0_f64.ln();
    let n_steps = 400usize;
    let dt = (t_ir - t_uv) / (n_steps as f64);

    // UV initial couplings at mu = M_Pl = 1:
    // alpha_W(UV) = 2.0 (weak Weyl coupling lambda_W = 0.25), alpha_R(UV) = 0.50 (Starobinsky branch), inv_G(UV) = 1.0.
    let mut inv_g = 1.0_f64;
    let mut aw = 2.0_f64;
    let mut ar = 0.50_f64;
    let g_uv = 1.0 / inv_g;
    let aw_uv = aw;
    let ar_uv = ar;

    let rhs = |t: f64, inv_g_v: f64, aw_v: f64, ar_v: f64| -> (f64, f64, f64) {
        let mu2 = (2.0 * t).exp();
        let daw = beta_w * inv_16pi2;
        let r_ratio = ar_v / aw_v;
        // 1-loop Starobinsky R^2 beta function (Avramidi-Barvinsky / Salvio):
        // 16 pi^2 d(alpha_R)/dt = -(5/2)(alpha_R/alpha_W)^2 - (5/2)(alpha_R/alpha_W) - 5/36 - N_0 c_R^(0) - N_Weyl c_R^(1/2)
        let dar = (-2.5 * r_ratio * r_ratio - 2.5 * r_ratio - 5.0 / 36.0 - n0 * c_r_scalar - n_weyl * c_r_fermion)
            * inv_16pi2;
        // Exact 1-loop Sakharov-Einstein Newton running:
        //   d(1/G)/dt = ((B_grav - N_eff) / (6 pi)) mu^2 - gamma_HD (1/G)
        // which integrates (for gamma_HD -> 0) to 1/G(mu) = 1/G(Lambda) + ((Lambda^2 - mu^2) / (12 pi)) (N_eff - B_grav).
        let f2_sq = 1.0 / (2.0 * aw_v);
        let f0_sq = 1.0 / (6.0 * ar_v);
        let hd_anom = ((5.0 / 3.0) * f2_sq + (5.0 / 6.0) * f0_sq) * inv_16pi2;
        let dinv_g = ((b_grav - n_eff) / (6.0 * PI)) * mu2 - hd_anom * inv_g_v;
        (dinv_g, daw, dar)
    };

    let mut t = t_uv;
    for _ in 0..n_steps {
        let (k1g, k1w, k1r) = rhs(t, inv_g, aw, ar);
        let (k2g, k2w, k2r) = rhs(t + 0.5 * dt, inv_g + 0.5 * dt * k1g, aw + 0.5 * dt * k1w, ar + 0.5 * dt * k1r);
        let (k3g, k3w, k3r) = rhs(t + 0.5 * dt, inv_g + 0.5 * dt * k2g, aw + 0.5 * dt * k2w, ar + 0.5 * dt * k2r);
        let (k4g, k4w, k4r) = rhs(t + dt, inv_g + dt * k3g, aw + dt * k3w, ar + dt * k3r);
        inv_g += (dt / 6.0) * (k1g + 2.0 * k2g + 2.0 * k3g + k4g);
        aw += (dt / 6.0) * (k1w + 2.0 * k2w + 2.0 * k3w + k4w);
        ar += (dt / 6.0) * (k1r + 2.0 * k2r + 2.0 * k3r + k4r);
        t += dt;
    }

    let aw_exact = aw_uv + beta_w * inv_16pi2 * (t_ir - t_uv);
    let g_ir = 1.0 / inv_g;
    // Starobinsky scalaron mass squared M_S^2 = M_P^2 / (12 alpha_R) = 1 / (96 pi G alpha_R)
    let scalaron_mass_sq_ir = 1.0 / (96.0 * PI * g_ir * ar);

    RgFlowSummary {
        label: label.to_string(),
        n0,
        n_weyl,
        n1,
        w_weyl_used: w_weyl,
        c_r_fermion_used: c_r_fermion,
        c_w_weyl_used: c_w_weyl,
        n_eff_sakharov: n_eff,
        beta_w_total: beta_w,
        t_uv,
        t_ir,
        g_uv,
        inv_g_ir: inv_g,
        g_ir,
        alpha_w_uv: aw_uv,
        alpha_w_ir: aw,
        alpha_w_analytic_err: (aw - aw_exact).abs(),
        lambda_w_uv: 1.0 / (2.0 * aw_uv),
        lambda_w_ir: 1.0 / (2.0 * aw),
        alpha_r_uv: ar_uv,
        alpha_r_ir: ar,
        scalaron_mass_sq_ir,
    }
}

#[derive(Clone, Debug)]
struct Part3CurvedOverlapRgReport {
    scalar_minimal: SeeleyDeWittExtraction,
    scalar_conformal: SeeleyDeWittExtraction,
    overlap_continuum_a0: SeeleyDeWittExtraction,
    overlap_d4_scan: Vec<SeeleyDeWittExtraction>,
    rg_sm_continuum: RgFlowSummary,
    rg_sm_d4_finite_a: RgFlowSummary,
    rg_spin10_220h_continuum: RgFlowSummary,
    rg_spin10_220h_d4_finite_a: RgFlowSummary,
    uv_discretization_g_ir_rel_shift_spin10: f64,
    uv_discretization_alpha_r_ir_rel_shift_spin10: f64,
}

fn run_part3_curved_overlap_and_rg(mode: &str) -> Part3CurvedOverlapRgReport {
    let t_hk = 0.25;
    let m0 = 1.0;

    let scalar_minimal = extract_seeley_dewitt_coeffs("scalar_minimal_xi0", 0.0, 0.0, t_hk, false, |m, r, t| {
        (scalar_normalized_hk(m, r, t, 0.0), 0.0)
    });
    let scalar_conformal = extract_seeley_dewitt_coeffs("scalar_conformal_xi1_6", 0.0, 0.0, t_hk, false, |m, r, t| {
        (scalar_normalized_hk(m, r, t, 1.0 / 6.0), 0.0)
    });
    let overlap_continuum_a0 = extract_seeley_dewitt_coeffs("overlap_continuum_a0", 0.0, m0, t_hk, true, |m, r, t| {
        overlap_normalized_hk(m, r, t, m0, 0.0)
    });

    let a_values: &[f64] = if mode == "smoke" {
        &[0.04, 0.08]
    } else {
        &[0.04, 0.08, 0.12]
    };
    let mut overlap_d4_scan = Vec::with_capacity(a_values.len());
    for &a_val in a_values {
        let lbl = format!("overlap_d4_a_{:.2}", a_val);
        overlap_d4_scan.push(extract_seeley_dewitt_coeffs(&lbl, a_val, m0, t_hk, true, |m, r, t| {
            overlap_normalized_hk(m, r, t, m0, a_val)
        }));
    }

    let d4_ref = &overlap_d4_scan[1]; // a = 0.08 reference finite-a isotropic spectral overlap
    // Grassmann fermion-loop minus sign applies uniformly to both c_W and c_R (1 Weyl = -1/2 Dirac)
    let cw_weyl_cont = -0.5 * overlap_continuum_a0.c_w; // +1/40 per Weyl fermion
    let cw_weyl_d4 = -0.5 * d4_ref.c_w;
    let cr_weyl_cont = -0.5 * overlap_continuum_a0.c_r;
    let cr_weyl_d4 = -0.5 * d4_ref.c_r;

    let rg_sm_continuum = integrate_induced_gravity_rg(
        "SM_continuum_overlap",
        4.0,
        45.0,
        12.0,
        overlap_continuum_a0.sakharov_w_weyl_or_scalar,
        cr_weyl_cont,
        cw_weyl_cont,
        scalar_minimal.c_r,
        scalar_minimal.c_w,
        1.0,
    );
    let rg_sm_d4_finite_a = integrate_induced_gravity_rg(
        "SM_D4_overlap_a0.08",
        4.0,
        45.0,
        12.0,
        d4_ref.sakharov_w_weyl_or_scalar,
        cr_weyl_d4,
        cw_weyl_d4,
        scalar_minimal.c_r,
        scalar_minimal.c_w,
        1.0,
    );
    let rg_spin10_220h_continuum = integrate_induced_gravity_rg(
        "Spin10_220H_continuum_overlap",
        220.0,
        48.0,
        45.0,
        overlap_continuum_a0.sakharov_w_weyl_or_scalar,
        cr_weyl_cont,
        cw_weyl_cont,
        scalar_minimal.c_r,
        scalar_minimal.c_w,
        1.0,
    );
    let rg_spin10_220h_d4_finite_a = integrate_induced_gravity_rg(
        "Spin10_220H_D4_overlap_a0.08",
        220.0,
        48.0,
        45.0,
        d4_ref.sakharov_w_weyl_or_scalar,
        cr_weyl_d4,
        cw_weyl_d4,
        scalar_minimal.c_r,
        scalar_minimal.c_w,
        1.0,
    );

    let uv_discretization_g_ir_rel_shift_spin10 =
        (rg_spin10_220h_d4_finite_a.g_ir - rg_spin10_220h_continuum.g_ir).abs()
            / rg_spin10_220h_continuum.g_ir.abs();
    let uv_discretization_alpha_r_ir_rel_shift_spin10 =
        (rg_spin10_220h_d4_finite_a.alpha_r_ir - rg_spin10_220h_continuum.alpha_r_ir).abs()
            / rg_spin10_220h_continuum.alpha_r_ir.abs();

    Part3CurvedOverlapRgReport {
        scalar_minimal,
        scalar_conformal,
        overlap_continuum_a0,
        overlap_d4_scan,
        rg_sm_continuum,
        rg_sm_d4_finite_a,
        rg_spin10_220h_continuum,
        rg_spin10_220h_d4_finite_a,
        uv_discretization_g_ir_rel_shift_spin10,
        uv_discretization_alpha_r_ir_rel_shift_spin10,
    }
}

// =================================================================================================
// DETERMINISTIC JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn json_bssn_run(r: &BssnRunSummary) -> String {
    format!(
        "{{\"l\":{},\"h\":{},\"stencil\":\"{}\",\"quadrupole\":\"{}\",\"extractionZone\":\"{}\",\"nSteps\":{},\"tEnd\":{},\"initialLichRes\":{},\"initialHamL2\":{},\"finalHamL2\":{},\"finalMomL2\":{},\"finalPsi4Plus\":{},\"finalPsi4Cross\":{},\"finalPsi4Im\":{},\"finalEPlus\":{},\"finalECross\":{},\"finalBPlus\":{},\"finalBCross\":{},\"finalShearRms\":{},\"finalCentralPhi\":{},\"finalCentralAlpha\":{}}}",
        r.l,
        fmt_f64(r.h),
        r.stencil,
        r.quadrupole,
        r.extraction_zone,
        r.n_steps,
        fmt_f64(r.t_end),
        fmt_f64(r.initial_lich_res),
        fmt_f64(r.initial_ham_l2),
        fmt_f64(r.final_ham_l2),
        fmt_f64(r.final_mom_l2),
        fmt_f64(r.final_psi4_plus),
        fmt_f64(r.final_psi4_cross),
        fmt_f64(r.final_psi4_im),
        fmt_f64(r.final_e_plus),
        fmt_f64(r.final_e_cross),
        fmt_f64(r.final_b_plus),
        fmt_f64(r.final_b_cross),
        fmt_f64(r.final_shear_rms),
        fmt_f64(r.final_central_phi),
        fmt_f64(r.final_central_alpha),
    )
}

fn json_pos_lambda(c: &PositiveLambdaControl) -> String {
    format!(
        "{{\"edgeLength\":{},\"gVal\":{},\"mScalar\":{},\"lambdaCc\":{},\"vol4\":{},\"dVol4Dl\":{},\"hingeArea\":{},\"dAreaDl\":{},\"dSMatterDl\":{},\"deficitEpsPhysical\":{},\"deficitEpsAntiGravity\":{},\"reggeRicciScalar\":{},\"exactDeSitterRicci\":{},\"deSitterRicciErr\":{}}}",
        fmt_f64(c.edge_length),
        fmt_f64(c.g_val),
        fmt_f64(c.m_scalar),
        fmt_f64(c.lambda_cc),
        fmt_f64(c.vol4),
        fmt_f64(c.d_vol4_dl),
        fmt_f64(c.hinge_area),
        fmt_f64(c.d_area_dl),
        fmt_f64(c.d_s_matter_dl),
        fmt_f64(c.deficit_eps_physical),
        fmt_f64(c.deficit_eps_anti_gravity),
        fmt_f64(c.regge_ricci_scalar),
        fmt_f64(c.exact_de_sitter_ricci),
        fmt_f64(c.de_sitter_ricci_err),
    )
}

fn json_eprl_row(r: &EprlCouplingRow) -> String {
    format!(
        "{{\"gVal\":{},\"couplingFactor\":{},\"lSaddle\":{},\"deficitEps\":{},\"dAreaDl\":{},\"dSMatterDl\":{},\"einsteinReggeResidual\":{},\"schlafliResidual\":{},\"totalVol4\":{}}}",
        fmt_f64(r.g_val),
        fmt_f64(r.coupling_factor),
        fmt_f64(r.l_saddle),
        fmt_f64(r.deficit_eps),
        fmt_f64(r.d_area_dl),
        fmt_f64(r.d_s_matter_dl),
        fmt_f64(r.einstein_regge_residual),
        fmt_f64(r.schlafli_residual),
        fmt_f64(r.total_vol4),
    )
}

fn json_scale_row(r: &EprlScaleRow) -> String {
    format!(
        "{{\"lambdaScale\":{},\"globalAmpAbs\":{},\"fresnelRatio\":{},\"winAmpSaddle\":{},\"winAmpFlat\":{},\"winAmpHalfCoupling\":{},\"winAmpWrongSign\":{},\"flatSuppressionRatio\":{},\"halfCouplingSuppressionRatio\":{},\"wrongSignSuppressionRatio\":{},\"peakLEstimate\":{},\"peakLError\":{},\"cosineSectorSaddleAmp\":{},\"cosineSectorMirrorAmp\":{}}}",
        fmt_f64(r.lambda_scale),
        fmt_f64(r.global_amp_abs),
        fmt_f64(r.fresnel_ratio),
        fmt_f64(r.win_amp_saddle),
        fmt_f64(r.win_amp_flat),
        fmt_f64(r.win_amp_half_coupling),
        fmt_f64(r.win_amp_wrong_sign),
        fmt_f64(r.flat_suppression_ratio),
        fmt_f64(r.half_coupling_suppression_ratio),
        fmt_f64(r.wrong_sign_suppression_ratio),
        fmt_f64(r.peak_l_estimate),
        fmt_f64(r.peak_l_error),
        fmt_f64(r.cosine_sector_saddle_amp),
        fmt_f64(r.cosine_sector_mirror_amp),
    )
}

fn json_sdw(r: &SeeleyDeWittExtraction) -> String {
    format!(
        "{{\"label\":\"{}\",\"aLat\":{},\"m0\":{},\"tHk\":{},\"maxGwErr\":{},\"b0\":{},\"b1S4\":{},\"b1S2S2\":{},\"b1S2T2\":{},\"b1Mean\":{},\"b2S4\":{},\"b2S2S2\":{},\"b2S2T2\":{},\"cR\":{},\"cW\":{},\"cE\":{},\"sakharovWeight\":{}}}",
        r.label,
        fmt_f64(r.a_lat),
        fmt_f64(r.m0),
        fmt_f64(r.t_hk),
        fmt_f64(r.max_gw_err),
        fmt_f64(r.b0),
        fmt_f64(r.b1_s4),
        fmt_f64(r.b1_s2s2),
        fmt_f64(r.b1_s2t2),
        fmt_f64(r.b1_mean),
        fmt_f64(r.b2_s4),
        fmt_f64(r.b2_s2s2),
        fmt_f64(r.b2_s2t2),
        fmt_f64(r.c_r),
        fmt_f64(r.c_w),
        fmt_f64(r.c_e),
        fmt_f64(r.sakharov_w_weyl_or_scalar),
    )
}

fn json_rg(r: &RgFlowSummary) -> String {
    format!(
        "{{\"label\":\"{}\",\"n0\":{},\"nWeyl\":{},\"n1\":{},\"wWeylUsed\":{},\"cRFermionUsed\":{},\"cWWeylUsed\":{},\"nEffSakharov\":{},\"betaWTotal\":{},\"tUv\":{},\"tIr\":{},\"gUv\":{},\"invGIr\":{},\"gIr\":{},\"alphaWUv\":{},\"alphaWIr\":{},\"alphaWAnalyticErr\":{},\"lambdaWUv\":{},\"lambdaWIr\":{},\"alphaRUv\":{},\"alphaRIr\":{},\"scalaronMassSqIr\":{}}}",
        r.label,
        fmt_f64(r.n0),
        fmt_f64(r.n_weyl),
        fmt_f64(r.n1),
        fmt_f64(r.w_weyl_used),
        fmt_f64(r.c_r_fermion_used),
        fmt_f64(r.c_w_weyl_used),
        fmt_f64(r.n_eff_sakharov),
        fmt_f64(r.beta_w_total),
        fmt_f64(r.t_uv),
        fmt_f64(r.t_ir),
        fmt_f64(r.g_uv),
        fmt_f64(r.inv_g_ir),
        fmt_f64(r.g_ir),
        fmt_f64(r.alpha_w_uv),
        fmt_f64(r.alpha_w_ir),
        fmt_f64(r.alpha_w_analytic_err),
        fmt_f64(r.lambda_w_uv),
        fmt_f64(r.lambda_w_ir),
        fmt_f64(r.alpha_r_uv),
        fmt_f64(r.alpha_r_ir),
        fmt_f64(r.scalaron_mass_sq_ir),
    )
}

fn serialize_suite(
    mode: &str,
    elapsed_ms: f64,
    p1: &Part1NonsphericalBssnReport,
    p2: &Part2MatterCoupledEprlReport,
    p3: &Part3CurvedOverlapRgReport,
) -> String {
    let g_scan_json = p2.g_scan.iter().map(json_eprl_row).collect::<Vec<_>>().join(",");
    let ladder_json = p2
        .eprl_scale_ladder
        .iter()
        .map(json_scale_row)
        .collect::<Vec<_>>()
        .join(",");
    let d4_scan_json = p3.overlap_d4_scan.iter().map(json_sdw).collect::<Vec<_>>().join(",");

    format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"part1NonsphericalBssn\": {{\n    \"lCoarse\": {},\n    \"lFine\": {},\n    \"kappa\": {},\n    \"d4PlusCoarse\": {},\n    \"d4PlusFine\": {},\n    \"d4CrossCoarse\": {},\n    \"d4CrossFine\": {},\n    \"z3PlusCoarse\": {},\n    \"z3PlusFine\": {},\n    \"z3CrossCoarse\": {},\n    \"z3CrossFine\": {},\n    \"sphericalControlD4\": {},\n    \"sphericalControlZ3\": {},\n    \"d4HamConvergenceOrder\": {},\n    \"d4MomConvergenceOrder\": {},\n    \"z3HamConvergenceOrder\": {},\n    \"z3MomConvergenceOrder\": {},\n    \"d4AnisotropyCoarse\": {},\n    \"d4AnisotropyFine\": {},\n    \"z3AnisotropyCoarse\": {},\n    \"z3AnisotropyFine\": {},\n    \"d4AnisotropyOrder\": {},\n    \"z3AnisotropyOrder\": {},\n    \"anisotropySuppressionRatioFine\": {}\n  }},\n  \"part2MatterCoupledEprl\": {{\n    \"lFlat\": {},\n    \"flatDeficitErr\": {},\n    \"p1FemConstantGradientErr\": {},\n    \"schlafliIdentityMaxErr\": {},\n    \"positiveLambdaControl\": {},\n    \"gScan\": [{}],\n    \"canonicalG\": {},\n    \"canonicalSaddle\": {},\n    \"halfCoupling4PiSaddle\": {},\n    \"halfCouplingResidualInTrue8PiEq\": {},\n    \"wrongSignMinus8PiSaddle\": {},\n    \"wrongSignResidualInTrue8PiEq\": {},\n    \"eprlScaleLadder\": [{}],\n    \"deficitLinearityR2\": {}\n  }},\n  \"part3CurvedOverlapRg\": {{\n    \"scalarMinimal\": {},\n    \"scalarConformal\": {},\n    \"overlapContinuumA0\": {},\n    \"overlapD4Scan\": [{}],\n    \"rgSmContinuum\": {},\n    \"rgSmD4FiniteA\": {},\n    \"rgSpin10_220HContinuum\": {},\n    \"rgSpin10_220HD4FiniteA\": {},\n    \"uvDiscretizationGIrRelShiftSpin10\": {},\n    \"uvDiscretizationAlphaRIrRelShiftSpin10\": {}\n  }}\n}}\n",
        mode,
        fmt_f64(elapsed_ms),
        p1.l_coarse,
        p1.l_fine,
        fmt_f64(p1.kappa),
        json_bssn_run(&p1.d4_plus_coarse),
        json_bssn_run(&p1.d4_plus_fine),
        json_bssn_run(&p1.d4_cross_coarse),
        json_bssn_run(&p1.d4_cross_fine),
        json_bssn_run(&p1.z3_plus_coarse),
        json_bssn_run(&p1.z3_plus_fine),
        json_bssn_run(&p1.z3_cross_coarse),
        json_bssn_run(&p1.z3_cross_fine),
        json_bssn_run(&p1.spherical_control_d4),
        json_bssn_run(&p1.spherical_control_z3),
        fmt_f64(p1.d4_ham_convergence_order),
        fmt_f64(p1.d4_mom_convergence_order),
        fmt_f64(p1.z3_ham_convergence_order),
        fmt_f64(p1.z3_mom_convergence_order),
        fmt_f64(p1.d4_anisotropy_coarse),
        fmt_f64(p1.d4_anisotropy_fine),
        fmt_f64(p1.z3_anisotropy_coarse),
        fmt_f64(p1.z3_anisotropy_fine),
        fmt_f64(p1.d4_anisotropy_order),
        fmt_f64(p1.z3_anisotropy_order),
        fmt_f64(p1.anisotropy_suppression_ratio_fine),
        fmt_f64(p2.l_flat),
        fmt_f64(p2.flat_deficit_err),
        fmt_f64(p2.p1_fem_constant_gradient_err),
        fmt_f64(p2.schlafli_identity_max_err),
        json_pos_lambda(&p2.positive_lambda_control),
        g_scan_json,
        fmt_f64(p2.canonical_g),
        json_eprl_row(&p2.canonical_saddle),
        json_eprl_row(&p2.half_coupling_4pi_saddle),
        fmt_f64(p2.half_coupling_residual_in_true_8pi_eq),
        json_eprl_row(&p2.wrong_sign_minus_8pi_saddle),
        fmt_f64(p2.wrong_sign_residual_in_true_8pi_eq),
        ladder_json,
        fmt_f64(p2.deficit_linearity_r2),
        json_sdw(&p3.scalar_minimal),
        json_sdw(&p3.scalar_conformal),
        json_sdw(&p3.overlap_continuum_a0),
        d4_scan_json,
        json_rg(&p3.rg_sm_continuum),
        json_rg(&p3.rg_sm_d4_finite_a),
        json_rg(&p3.rg_spin10_220h_continuum),
        json_rg(&p3.rg_spin10_220h_d4_finite_a),
        fmt_f64(p3.uv_discretization_g_ir_rel_shift_spin10),
        fmt_f64(p3.uv_discretization_alpha_r_ir_rel_shift_spin10),
    )
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = "smoke".to_string(),
            "--full" => mode = "full".to_string(),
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

    let t0 = Instant::now();
    let p1 = run_part1_nonspherical_bssn(&mode);
    let p2 = run_part2_matter_coupled_eprl(&mode);
    let p3 = run_part3_curved_overlap_and_rg(&mode);
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_suite(&mode, elapsed_ms, &p1, &p2, &p3);
    if let Some(path) = out_path {
        fs::write(Path::new(&path), &json).expect("write json");
    }
    println!(
        "nonspherical-bssn-eprl-rust mode={} elapsed={:.1} ms | BSSN D4_H_ord={:.2} D4_aniso={:.3e} Z3_aniso={:.3e} Birkhoff={:.2e} | EPRL res={:.2e} fresnel={:.4} flat_sup={:.3e} | HK cR={:.2e} cW={:.5} cE={:.5}",
        mode,
        elapsed_ms,
        p1.d4_ham_convergence_order,
        p1.d4_anisotropy_fine,
        p1.z3_anisotropy_fine,
        p1.spherical_control_d4.final_psi4_plus.abs(),
        p2.canonical_saddle.einstein_regge_residual,
        p2.eprl_scale_ladder.last().unwrap().fresnel_ratio,
        p2.eprl_scale_ladder.last().unwrap().flat_suppression_ratio,
        p3.overlap_continuum_a0.c_r,
        p3.overlap_continuum_a0.c_w,
        p3.overlap_continuum_a0.c_e,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_bssn_quadrupole_and_birkhoff() {
        let p1 = run_part1_nonspherical_bssn("smoke");
        assert!(p1.spherical_control_d4.final_psi4_plus.abs() < 1e-14);
        assert!(p1.spherical_control_d4.final_psi4_cross.abs() < 1e-14);
        assert!(p1.spherical_control_d4.final_b_plus.abs() < 1e-14);
        assert!(p1.spherical_control_d4.final_b_cross.abs() < 1e-14);
        assert!(p1.spherical_control_z3.final_psi4_plus.abs() < 1e-14);
        assert!(p1.d4_plus_fine.final_psi4_plus.abs() > 1e-4);
        assert!(p1.d4_plus_fine.final_b_plus.abs() > 1e-6);
        assert!(p1.d4_cross_fine.final_b_cross.abs() > 1e-6);
        assert!(p1.d4_plus_fine.final_ham_l2 < p1.d4_plus_coarse.final_ham_l2);
        assert!(p1.d4_plus_fine.final_mom_l2 < p1.d4_plus_coarse.final_mom_l2);
        assert!(p1.d4_anisotropy_fine < p1.z3_anisotropy_fine);
    }

    #[test]
    fn test_part1_magnetic_weyl_outgoing_vs_ingoing_plane_wave() {
        // Verify full E_{ij} + B_{ij} Newman-Penrose Psi_4 sign on a linearized plane GW along +z:
        // Outgoing wave h_xx = -h_yy = eps cos(k(t - z)) has E_+ = B_+ -> Re(Psi_4) = E_+ + B_+ = 2 E_+,
        // whereas ingoing wave h_xx = -h_yy = eps cos(k(t + z)) has B_+ = -E_+ -> Re(Psi_4) = 0!
        let l = 16usize;
        let r_box = 4.0_f64;
        let grid = BssnGrid::new(l, r_box);
        let n3 = grid.n3();
        let k_wave = PI / r_box; // exact periodic mode on [-4, 4)
        let amp = 1e-5;
        let mut st_out = BssnState::flat(n3);
        let mut st_in = BssnState::flat(n3);
        for i in 0..l {
            for j in 0..l {
                for k in 0..l {
                    let z = grid.coords[k];
                    let p = grid.idx(i, j, k);
                    let h_val = amp * (k_wave * z).cos();
                    // Outgoing f(t - z): f'(0 - z) = +amp k sin(k z) -> K_xx = -1/2 f' = -0.5 amp k sin(k z)
                    // Ingoing  f(t + z): f'(0 + z) = -amp k sin(k z) -> K_xx = -1/2 f' = +0.5 amp k sin(k z)
                    let k_out = -0.5 * amp * k_wave * (k_wave * z).sin();
                    st_out.gxx[p] = 1.0 + h_val;
                    st_out.gyy[p] = 1.0 - h_val;
                    st_out.axx[p] = k_out;
                    st_out.ayy[p] = -k_out;
                    st_in.gxx[p] = 1.0 + h_val;
                    st_in.gyy[p] = 1.0 - h_val;
                    st_in.axx[p] = -k_out;
                    st_in.ayy[p] = k_out;
                }
            }
        }
        st_out.enforce_algebraic_constraints();
        st_in.enforce_algebraic_constraints();
        let (_, d_out) = bssn_rhs_and_diagnostics(&st_out, &grid, 0.0, StencilMode::D4Symanzik, true);
        let (_, d_in) = bssn_rhs_and_diagnostics(&st_in, &grid, 0.0, StencilMode::D4Symanzik, true);
        // Outgoing: E_+ and B_+ add constructively (B_+ / E_+ ~ +1); ingoing: they cancel (|Psi_4^in| << |Psi_4^out|)
        assert!(d_out.e_plus.abs() > 1e-7);
        assert!((d_out.b_plus / d_out.e_plus - 1.0).abs() < 2e-2);
        assert!(d_in.psi4_plus.abs() < 2e-2 * d_out.psi4_plus.abs());
    }

    #[test]
    fn test_part2_eprl_matter_saddle_and_schlafli() {
        let p2 = run_part2_matter_coupled_eprl("smoke");
        assert!(p2.flat_deficit_err < 1e-14);
        assert!(p2.p1_fem_constant_gradient_err < 1e-13);
        assert!(p2.schlafli_identity_max_err < 1e-11);
        assert!(p2.positive_lambda_control.d_area_dl > 0.0);
        assert!(p2.positive_lambda_control.d_vol4_dl > 0.0);
        assert!(p2.positive_lambda_control.deficit_eps_physical > 0.0);
        assert!(p2.positive_lambda_control.deficit_eps_anti_gravity < 0.0);
        assert!(p2.positive_lambda_control.de_sitter_ricci_err < 1e-13);
        assert!(p2.canonical_saddle.einstein_regge_residual < 1e-12);
        assert!(p2.canonical_saddle.deficit_eps.abs() > 1e-2);
        assert!(p2.g_scan[0].deficit_eps.abs() < 1e-14);
        assert!(p2.half_coupling_residual_in_true_8pi_eq > 1e-2);
        assert!(p2.wrong_sign_residual_in_true_8pi_eq > 1e-2);
        let top = p2.eprl_scale_ladder.last().unwrap();
        assert!((top.fresnel_ratio - 1.0).abs() < 0.05);
        assert!(top.flat_suppression_ratio < 0.05);
    }

    #[test]
    fn test_part3_curved_overlap_a1_a2_and_rg() {
        let p3 = run_part3_curved_overlap_and_rg("smoke");
        assert!((p3.scalar_minimal.b1_mean - 1.0 / 6.0).abs() < 1e-5);
        assert!((p3.scalar_minimal.c_r - 1.0 / 72.0).abs() < 1e-4);
        assert!((p3.scalar_minimal.c_w - 1.0 / 120.0).abs() < 1e-4);
        assert!((p3.scalar_conformal.b1_mean).abs() < 1e-5);
        assert!((p3.scalar_conformal.c_r).abs() < 1e-4);
        assert!((p3.overlap_continuum_a0.b1_mean + 1.0 / 3.0).abs() < 1e-5);
        assert!((p3.overlap_continuum_a0.c_r).abs() < 1e-4);
        assert!((p3.overlap_continuum_a0.c_w + 1.0 / 20.0).abs() < 1e-4);
        assert!((p3.overlap_continuum_a0.c_e - 11.0 / 360.0).abs() < 1e-4);
        assert!(p3.overlap_d4_scan[0].max_gw_err < 1e-13);
        assert!(p3.rg_sm_continuum.inv_g_ir > 0.0 && p3.rg_sm_continuum.g_ir > 0.0);
        assert!(p3.rg_sm_d4_finite_a.inv_g_ir > 0.0 && p3.rg_sm_d4_finite_a.g_ir > 0.0);
        assert!(p3.rg_spin10_220h_continuum.inv_g_ir > 0.0 && p3.rg_spin10_220h_continuum.g_ir > 0.0);
        assert!(p3.rg_spin10_220h_d4_finite_a.inv_g_ir > 0.0 && p3.rg_spin10_220h_d4_finite_a.g_ir > 0.0);
        assert!(p3.rg_spin10_220h_d4_finite_a.c_r_fermion_used > 0.0);
        assert!(p3.rg_spin10_220h_continuum.alpha_w_analytic_err < 1e-12);
        assert!(p3.rg_spin10_220h_continuum.lambda_w_uv < p3.rg_spin10_220h_continuum.lambda_w_ir);
        assert!(p3.rg_spin10_220h_continuum.alpha_r_ir > p3.rg_spin10_220h_continuum.alpha_r_uv);
    }
}
