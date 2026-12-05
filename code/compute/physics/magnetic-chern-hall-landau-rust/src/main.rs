use std::env;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

// =================================================================================================
// 2D {4,3,4} HUSK MAGNETIC CHERN NUMBERS, TKNN HALL QUANTIZATION & DYNAMICAL LANDAU LEVELS ENGINE
// Pure Rust std only, strictly deterministic (zero PRNG), fail-closed self-tests included.
// =================================================================================================

// -------------------------------------------------------------------------------------------------
// 0. COMPLEX ARITHMETIC & EXACT HERMITIAN / TRIDIAGONAL EIGENSOLVERS
// -------------------------------------------------------------------------------------------------

#[derive(Copy, Clone, Debug, Default)]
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
    fn exp_i(angle: f64) -> Self {
        Self {
            re: angle.cos(),
            im: angle.sin(),
        }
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
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn unit_dir(self) -> Self {
        let r = self.norm();
        if r > 1e-30 {
            self.scale(1.0 / r)
        } else {
            Self::ONE
        }
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
}

/// Exact complex determinant via partial-pivoting Gaussian elimination.
fn complex_det(n: usize, mat: &[C64]) -> C64 {
    if n == 0 {
        return C64::ONE;
    }
    if n == 1 {
        return mat[0];
    }
    let mut a = mat.to_vec();
    let mut det = C64::ONE;
    for col in 0..n {
        let mut pivot = col;
        let mut max_n2 = a[col * n + col].norm_sq();
        for row in (col + 1)..n {
            let n2 = a[row * n + col].norm_sq();
            if n2 > max_n2 {
                max_n2 = n2;
                pivot = row;
            }
        }
        if max_n2 < 1e-300 {
            return C64::ZERO;
        }
        if pivot != col {
            for j in col..n {
                a.swap(col * n + j, pivot * n + j);
            }
            det = det.scale(-1.0);
        }
        let diag = a[col * n + col];
        det = det.mul(diag);
        for row in (col + 1)..n {
            let factor = a[row * n + col].div(diag);
            for j in (col + 1)..n {
                let prod = factor.mul(a[col * n + j]);
                a[row * n + j] = a[row * n + j].sub(prod);
            }
        }
    }
    det
}

/// Pure-std cyclic Jacobi eigensolver for small N x N complex Hermitian matrices (N <= 16).
/// Returns eigenvalues sorted ascending and orthonormal eigenvectors stored column-wise (v[row * n + col]).
fn jacobi_hermitian(n: usize, h_in: &[C64]) -> (Vec<f64>, Vec<C64>) {
    if n == 1 {
        return (vec![h_in[0].re], vec![C64::ONE]);
    }
    let mut a = h_in.to_vec();
    let mut v = vec![C64::ZERO; n * n];
    for i in 0..n {
        v[i * n + i] = C64::ONE;
    }
    let max_sweeps = 120;
    for _sweep in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let r = a[p * n + q].norm();
                if r > max_off {
                    max_off = r;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let mag = apq.norm();
                if mag < 1e-15 {
                    continue;
                }
                // Unit alignment factor u = apq / |apq| so u^* * apq = |apq| >= 0
                let u = apq.scale(1.0 / mag);
                let u_conj = u.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                // Unitary 2x2 rotation G acting on columns (p, q):
                // col_p' = c * col_p - s * u^* * col_q
                // col_q' = s * u * col_p + c * col_q
                a[p * n + p] = C64::new(app - t * mag, 0.0);
                a[q * n + q] = C64::new(aqq + t * mag, 0.0);
                a[p * n + q] = C64::ZERO;
                a[q * n + p] = C64::ZERO;

                let s_u = u.scale(s);
                let s_u_conj = u_conj.scale(s);

                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let nrp = arp.scale(c).sub(arq.mul(s_u_conj));
                        let nrq = arp.mul(s_u).add(arq.scale(c));
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp.conj();
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq.conj();
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = vrp.scale(c).sub(vrq.mul(s_u_conj));
                    v[r * n + q] = vrp.mul(s_u).add(vrq.scale(c));
                }
            }
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (a[i * n + i].re, i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![C64::ZERO; n * n];
    for (new_col, &(val, old_col)) in pairs.iter().enumerate() {
        evals.push(val);
        for row in 0..n {
            evecs[row * n + new_col] = v[row * n + old_col];
        }
    }
    (evals, evecs)
}

/// Real symmetric tridiagonal eigensolver (implicit Wilkinson-shifted QL, EISPACK tql2).
/// Input: `d` (length n, diagonal), `e` (length n, e[0..n-1] holds off-diagonal between i and i+1, e[n-1] = 0).
/// Returns sorted eigenvalues ascending and orthonormal real eigenvectors stored column-wise (z[row * n + col]).
fn tridiag_ql(d_in: &[f64], e_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let n = d_in.len();
    let mut d = d_in.to_vec();
    let mut e = vec![0.0_f64; n];
    for i in 0..(n.saturating_sub(1)) {
        e[i] = e_in[i];
    }
    let mut z = vec![0.0_f64; n * n];
    for i in 0..n {
        z[i * n + i] = 1.0;
    }
    if n <= 1 {
        return (d, z);
    }

    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd + 1e-300 {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter <= 80, "tridiag_ql failed to converge");

            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;

            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                let r_hyp = f.hypot(g);
                e[i + 1] = r_hyp;
                if r_hyp == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r_hyp;
                c = g / r_hyp;
                g = d[i + 1] - p;
                let r_tmp = (d[i] - g) * s + 2.0 * c * b;
                p = s * r_tmp;
                d[i + 1] = g + p;
                g = c * r_tmp - b;

                for k in 0..n {
                    let zk1 = z[k * n + (i + 1)];
                    let zk0 = z[k * n + i];
                    z[k * n + (i + 1)] = s * zk0 + c * zk1;
                    z[k * n + i] = c * zk0 - s * zk1;
                }
            }
            if !(e[m] == 0.0 && iter > 0) {
                d[l] -= p;
                e[l] = g;
                e[m] = 0.0;
            }
        }
    }

    let mut pairs: Vec<(f64, usize)> = (0..n).map(|i| (d[i], i)).collect();
    pairs.sort_by(|x, y| x.0.total_cmp(&y.0));
    let mut evals = Vec::with_capacity(n);
    let mut evecs = vec![0.0_f64; n * n];
    for (new_col, &(val, old_col)) in pairs.iter().enumerate() {
        evals.push(val);
        for row in 0..n {
            evecs[row * n + new_col] = z[row * n + old_col];
        }
    }
    (evals, evecs)
}

/// Complex Hermitian eigensolver via Householder reduction to real symmetric tridiagonal + QL.
/// Accurate to < 1e-13 and fast (~15 ms at N = 256 in release builds).
fn hermitian_eigh_householder(n: usize, h_in: &[C64]) -> (Vec<f64>, Vec<C64>) {
    if n <= 12 {
        return jacobi_hermitian(n, h_in);
    }
    let mut a = h_in.to_vec();
    let mut q = vec![C64::ZERO; n * n];
    for i in 0..n {
        q[i * n + i] = C64::ONE;
    }

    let mut v_buf = vec![C64::ZERO; n];
    let mut p_buf = vec![C64::ZERO; n];
    let mut w_buf = vec![C64::ZERO; n];

    // Step 1: Householder similarity reductions A <- H_k A H_k to Hermitian tridiagonal form.
    for k in 0..(n - 2) {
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            norm_sq += a[i * n + k].norm_sq();
        }
        let sigma = norm_sq.sqrt();
        if sigma < 1e-30 {
            continue;
        }
        let x0 = a[(k + 1) * n + k];
        let x0_mag = x0.norm();
        let u0 = if x0_mag > 1e-30 {
            x0.scale(1.0 / x0_mag)
        } else {
            C64::ONE
        };

        for item in v_buf.iter_mut().take(n) {
            *item = C64::ZERO;
        }
        v_buf[k + 1] = x0.add(u0.scale(sigma));
        for i in (k + 2)..n {
            v_buf[i] = a[i * n + k];
        }
        let mut v_norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            v_norm_sq += v_buf[i].norm_sq();
        }
        if v_norm_sq < 1e-300 {
            continue;
        }
        let beta = 2.0 / v_norm_sq;

        // p = beta * A * v on trailing submatrix (k+1..n)
        for i in (k + 1)..n {
            let mut sum = C64::ZERO;
            for j in (k + 1)..n {
                sum = sum.add(a[i * n + j].mul(v_buf[j]));
            }
            p_buf[i] = sum.scale(beta);
        }
        // alpha = (beta / 2) * (v^H p)
        let mut vp = C64::ZERO;
        for i in (k + 1)..n {
            vp = vp.add(v_buf[i].conj().mul(p_buf[i]));
        }
        let half_beta_vp = vp.scale(0.5 * beta);
        for i in (k + 1)..n {
            w_buf[i] = p_buf[i].sub(v_buf[i].mul(half_beta_vp));
        }

        // Update trailing Hermitian block: A <- A - v w^H - w v^H
        for i in (k + 1)..n {
            let vi = v_buf[i];
            let wi = w_buf[i];
            for j in i..n {
                let delta = vi.mul(w_buf[j].conj()).add(wi.mul(v_buf[j].conj()));
                let val = a[i * n + j].sub(delta);
                a[i * n + j] = val;
                if i != j {
                    a[j * n + i] = val.conj();
                } else {
                    a[i * n + i].im = 0.0;
                }
            }
        }

        // Set column k and row k directly to exact Householder result
        let sub_val = u0.scale(-sigma);
        a[(k + 1) * n + k] = sub_val;
        a[k * n + (k + 1)] = sub_val.conj();
        for i in (k + 2)..n {
            a[i * n + k] = C64::ZERO;
            a[k * n + i] = C64::ZERO;
        }

        // Accumulate Q <- Q * (I - beta v v^H)
        for row in 0..n {
            let mut dot = C64::ZERO;
            for j in (k + 1)..n {
                dot = dot.add(q[row * n + j].mul(v_buf[j]));
            }
            let coeff = dot.scale(beta);
            for j in (k + 1)..n {
                q[row * n + j] = q[row * n + j].sub(coeff.mul(v_buf[j].conj()));
            }
        }
    }

    // Step 2: Diagonal unitary similarity D^H T D turns complex subdiagonals into real non-negative numbers.
    let mut diag_d = vec![0.0_f64; n];
    let mut off_e = vec![0.0_f64; n];
    let mut unit_d = vec![C64::ONE; n];
    for i in 0..n {
        diag_d[i] = a[i * n + i].re;
    }
    for i in 0..(n - 1) {
        let s = a[(i + 1) * n + i];
        let mag = s.norm();
        off_e[i] = mag;
        if mag > 1e-30 {
            unit_d[i + 1] = unit_d[i].mul(s.scale(1.0 / mag));
        } else {
            unit_d[i + 1] = unit_d[i];
        }
    }
    // Absorb D into Q: Q_eff[:, j] = Q[:, j] * D[j]
    for row in 0..n {
        for col in 0..n {
            q[row * n + col] = q[row * n + col].mul(unit_d[col]);
        }
    }

    // Step 3: Real symmetric tridiagonal QL
    let (evals, z_real) = tridiag_ql(&diag_d, &off_e);

    // Step 4: Back-transform eigenvectors V = Q_eff * Z_real
    let mut evecs = vec![C64::ZERO; n * n];
    for row in 0..n {
        for col in 0..n {
            let mut sum = C64::ZERO;
            for m in 0..n {
                let z_mc = z_real[m * n + col];
                if z_mc != 0.0 {
                    sum = sum.add(q[row * n + m].scale(z_mc));
                }
            }
            evecs[row * n + col] = sum;
        }
    }
    (evals, evecs)
}

// -------------------------------------------------------------------------------------------------
// 1. PART A: 2D {4,3,4} HARPER-HOFSTADTER FHS CHERN NUMBERS & OPEN-CYLINDER BULK-BOUNDARY
// -------------------------------------------------------------------------------------------------

/// Cell-periodic q x q Harper-Hofstadter Bloch Hamiltonian H(theta_x, theta_y) on 2D {4,3,4}.
/// Uses Landau gauge A_x = 0, A_y(x) = +2 pi (p/q) x so positive flux p/q > 0 gives positive
/// lowest-band Chern number C_1 = +1 matching the TKNN Diophantine equation r = s_r q + t_r p.
fn harper_hofstadter_bloch(p: i32, q: usize, theta_x: f64, theta_y: f64, t_hop: f64) -> Vec<C64> {
    let mut h = vec![C64::ZERO; q * q];
    if q == 1 {
        let diag = -2.0 * t_hop * (theta_x.cos() + theta_y.cos());
        h[0] = C64::new(diag, 0.0);
        return h;
    }
    let phi = 2.0 * PI * (p as f64) / (q as f64);
    for m in 0..q {
        let diag = -2.0 * t_hop * (theta_y - phi * (m as f64)).cos();
        h[m * q + m] = C64::new(diag, 0.0);
    }
    if q == 2 {
        let ex = C64::exp_i(theta_x);
        let c01 = C64::ONE.add(ex.conj()).scale(-t_hop);
        h[1] = c01;
        h[2] = c01.conj();
        return h;
    }
    for m in 0..(q - 1) {
        h[m * q + (m + 1)] = C64::new(-t_hop, 0.0);
        h[(m + 1) * q + m] = C64::new(-t_hop, 0.0);
    }
    let wrap_pos = C64::exp_i(theta_x).scale(-t_hop);
    h[(q - 1) * q] = wrap_pos;
    h[q - 1] = wrap_pos.conj();
    h
}

struct BandGroupResult {
    band_start: usize,
    band_end_excl: usize,
    e_min: f64,
    e_max: f64,
    chern_raw: f64,
    chern_int: i64,
    quantization_err: f64,
    max_plaquette_gauge_diff: f64,
    chern_gauge_diff: f64,
}

struct GapResult {
    gap_index_r: i64,
    e_lo: f64,
    e_hi: f64,
    gap_width: f64,
    chern_gap_t: i64,
    diophantine_s: i64,
    diophantine_ok: bool,
    cyl_left_chiral: i64,
    cyl_right_chiral: i64,
    cyl_edge_matches_chern: bool,
    cyl_max_edge_depth_frac: f64,
}

struct FluxSectorResult {
    p: i32,
    q: usize,
    flux_label: String,
    nk_x: usize,
    nk_y: usize,
    cylinder_width: usize,
    cylinder_n_ky: usize,
    band_groups: Vec<BandGroupResult>,
    gaps: Vec<GapResult>,
    sum_chern_all_bands: f64,
    max_quantization_err: f64,
    max_plaquette_gauge_diff: f64,
    all_diophantine_ok: bool,
    all_bulk_boundary_ok: bool,
}

/// Compute non-Abelian FHS Chern number for contiguous band range `[b0, b1)` on an `nx x ny` BZ grid,
/// plus an explicit non-trivial deterministic U(1) gauge-invariance check on every plaquette.
fn compute_fhs_group(
    q: usize,
    nx: usize,
    ny: usize,
    evecs_grid: &[Vec<C64>],
    b0: usize,
    b1: usize,
) -> (f64, f64, f64) {
    let m = b1 - b0;
    let idx = |ix: usize, iy: usize| -> usize { ix * ny + iy };

    let overlap_det = |g0: &[C64], g1: &[C64], gauge_mul: Option<(C64, C64)>| -> C64 {
        let mut mat = vec![C64::ZERO; m * m];
        for a in 0..m {
            let ca = b0 + a;
            for b in 0..m {
                let cb = b0 + b;
                let mut dot = C64::ZERO;
                for row in 0..q {
                    dot = dot.add(g0[row * q + ca].conj().mul(g1[row * q + cb]));
                }
                if let Some((u0, u1)) = gauge_mul {
                    dot = u0.conj().mul(dot).mul(u1);
                }
                mat[a * m + b] = dot;
            }
        }
        complex_det(m, &mat).unit_dir()
    };

    // Deterministic non-trivial U(1) gauge field on the Brillouin torus (zero PRNG).
    let mut g_field = vec![C64::ONE; nx * ny];
    for ix in 0..nx {
        let tx = 2.0 * PI * (ix as f64) / (nx as f64);
        for iy in 0..ny {
            let ty = 2.0 * PI * (iy as f64) / (ny as f64);
            let angle = 1.7 * (3.0 * tx + 2.0 * ty).sin() + 0.9 * (5.0 * ty - tx).cos();
            g_field[idx(ix, iy)] = C64::exp_i(angle);
        }
    }

    let mut ux = vec![C64::ONE; nx * ny];
    let mut uy = vec![C64::ONE; nx * ny];
    let mut ux_g = vec![C64::ONE; nx * ny];
    let mut uy_g = vec![C64::ONE; nx * ny];

    for ix in 0..nx {
        let ix1 = (ix + 1) % nx;
        for iy in 0..ny {
            let iy1 = (iy + 1) % ny;
            let k0 = idx(ix, iy);
            let kx = idx(ix1, iy);
            let ky = idx(ix, iy1);
            ux[k0] = overlap_det(&evecs_grid[k0], &evecs_grid[kx], None);
            uy[k0] = overlap_det(&evecs_grid[k0], &evecs_grid[ky], None);
            ux_g[k0] = overlap_det(&evecs_grid[k0], &evecs_grid[kx], Some((g_field[k0], g_field[kx])));
            uy_g[k0] = overlap_det(&evecs_grid[k0], &evecs_grid[ky], Some((g_field[k0], g_field[ky])));
        }
    }

    let mut sum_f = 0.0_f64;
    let mut sum_f_g = 0.0_f64;
    let mut max_plaq_diff = 0.0_f64;
    for ix in 0..nx {
        let ix1 = (ix + 1) % nx;
        for iy in 0..ny {
            let iy1 = (iy + 1) % ny;
            let k0 = idx(ix, iy);
            let kx = idx(ix1, iy);
            let ky = idx(ix, iy1);
            let up = ux[k0].mul(uy[kx]).mul(ux[ky].conj()).mul(uy[k0].conj());
            let up_g = ux_g[k0]
                .mul(uy_g[kx])
                .mul(ux_g[ky].conj())
                .mul(uy_g[k0].conj());
            let diff = up.sub(up_g).norm();
            if diff > max_plaq_diff {
                max_plaq_diff = diff;
            }
            sum_f += up.arg();
            sum_f_g += up_g.arg();
        }
    }

    let c_raw = sum_f / (2.0 * PI);
    let c_raw_g = sum_f_g / (2.0 * PI);
    (c_raw, max_plaq_diff, (c_raw - c_raw_g).abs())
}

/// Open-x, periodic-y cylinder spectral flow across each bulk gap using eigenvector-overlap branch
/// tracking so opposite-edge crossings never swap indices.
/// Returns `(left_chiral, right_chiral, max_edge_depth_frac)` per gap.
fn compute_cylinder_edge_modes(
    p: i32,
    q: usize,
    width: usize,
    n_ky: usize,
    gap_mids: &[f64],
    t_hop: f64,
) -> Vec<(i64, i64, f64)> {
    if gap_mids.is_empty() {
        return Vec::new();
    }
    let phi = 2.0 * PI * (p as f64) / (q as f64);
    let mut evals_all: Vec<Vec<f64>> = Vec::with_capacity(n_ky);
    let mut evecs_all: Vec<Vec<f64>> = Vec::with_capacity(n_ky);
    let mut xcm_all: Vec<Vec<f64>> = Vec::with_capacity(n_ky);

    let off = vec![-t_hop; width];
    let mut diag = vec![0.0_f64; width];

    for step in 0..n_ky {
        let ky = 2.0 * PI * ((step as f64) + 0.07) / (n_ky as f64);
        for x in 0..width {
            diag[x] = -2.0 * t_hop * (ky - phi * (x as f64)).cos();
        }
        let (evals, evecs) = tridiag_ql(&diag, &off);
        let mut xcms = vec![0.0_f64; width];
        for col in 0..width {
            let mut cm = 0.0_f64;
            for x in 0..width {
                let amp = evecs[x * width + col];
                cm += (x as f64) * amp * amp;
            }
            xcms[col] = cm;
        }
        evals_all.push(evals);
        evecs_all.push(evecs);
        xcm_all.push(xcms);
    }

    let half_w = 0.5 * ((width - 1) as f64);
    let mut results = Vec::with_capacity(gap_mids.len());
    for &e_mid in gap_mids {
        let mut left_net = 0_i64;
        let mut right_net = 0_i64;
        let mut max_depth = 0.0_f64;
        for step in 0..n_ky {
            let next = (step + 1) % n_ky;
            let v0 = &evecs_all[step];
            let v1 = &evecs_all[next];
            for n in 0..width {
                let e0 = evals_all[step][n];
                // Only inspect states within a band of e_mid for speed
                if (e0 - e_mid).abs() > 0.6 {
                    continue;
                }
                // Match physical branch n -> m by maximum eigenvector overlap |<psi_n(step)|psi_m(next)>|
                let mut best_m = n;
                let mut best_ov = -1.0_f64;
                let m_lo = n.saturating_sub(4);
                let m_hi = (n + 5).min(width);
                for m in m_lo..m_hi {
                    let mut dot = 0.0_f64;
                    for x in 0..width {
                        dot += v0[x * width + n] * v1[x * width + m];
                    }
                    let ov = dot.abs();
                    if ov > best_ov {
                        best_ov = ov;
                        best_m = m;
                    }
                }
                let e1 = evals_all[next][best_m];
                let slope = if e0 < e_mid && e1 >= e_mid {
                    1_i64
                } else if e0 >= e_mid && e1 < e_mid {
                    -1_i64
                } else {
                    0_i64
                };
                if slope != 0 {
                    let frac = (e_mid - e0) / (e1 - e0);
                    let cm = (1.0 - frac) * xcm_all[step][n] + frac * xcm_all[next][best_m];
                    if cm < half_w {
                        left_net += slope;
                        let depth = cm / (width as f64);
                        if depth > max_depth {
                            max_depth = depth;
                        }
                    } else {
                        right_net += slope;
                        let depth = ((width - 1) as f64 - cm) / (width as f64);
                        if depth > max_depth {
                            max_depth = depth;
                        }
                    }
                }
            }
        }
        results.push((left_net, right_net, max_depth));
    }
    results
}

fn run_flux_sector(p: i32, q: usize, nx: usize, ny: usize, smoke: bool) -> FluxSectorResult {
    let t_hop = 1.0_f64;
    let mut evals_grid: Vec<Vec<f64>> = Vec::with_capacity(nx * ny);
    let mut evecs_grid: Vec<Vec<C64>> = Vec::with_capacity(nx * ny);

    let mut band_min = vec![f64::INFINITY; q];
    let mut band_max = vec![f64::NEG_INFINITY; q];

    // Shift grid by half-step to avoid landing directly on Dirac cones at even q
    for ix in 0..nx {
        let tx = 2.0 * PI * ((ix as f64) + 0.13) / (nx as f64);
        for iy in 0..ny {
            let ty = 2.0 * PI * ((iy as f64) + 0.17) / (ny as f64);
            let h = harper_hofstadter_bloch(p, q, tx, ty, t_hop);
            let (ev, ec) = jacobi_hermitian(q, &h);
            for b in 0..q {
                if ev[b] < band_min[b] {
                    band_min[b] = ev[b];
                }
                if ev[b] > band_max[b] {
                    band_max[b] = ev[b];
                }
            }
            evals_grid.push(ev);
            evecs_grid.push(ec);
        }
    }

    // Group contiguous touching bands. For even q, bands (q/2 - 1) and (q/2) always touch at q
    // exact Dirac points at E = 0, so merge that central doublet into one non-Abelian FHS multiplet.
    let mut ranges: Vec<(usize, usize)> = Vec::new();
    let mut start = 0usize;
    for b in 0..(q - 1) {
        let is_central_dirac = (q % 2 == 0) && (b + 1 == q / 2);
        let gap = band_min[b + 1] - band_max[b];
        if !is_central_dirac && gap > 0.05 {
            ranges.push((start, b + 1));
            start = b + 1;
        }
    }
    ranges.push((start, q));

    let mut band_groups = Vec::with_capacity(ranges.len());
    let mut sum_chern = 0.0_f64;
    let mut max_q_err = 0.0_f64;
    let mut max_g_diff = 0.0_f64;

    for &(b0, b1) in &ranges {
        let (c_raw, plaq_diff, c_g_diff) = compute_fhs_group(q, nx, ny, &evecs_grid, b0, b1);
        let c_int = c_raw.round() as i64;
        let q_err = (c_raw - (c_int as f64)).abs();
        sum_chern += c_raw;
        if q_err > max_q_err {
            max_q_err = q_err;
        }
        if plaq_diff > max_g_diff {
            max_g_diff = plaq_diff;
        }
        band_groups.push(BandGroupResult {
            band_start: b0,
            band_end_excl: b1,
            e_min: band_min[b0],
            e_max: band_max[b1 - 1],
            chern_raw: c_raw,
            chern_int: c_int,
            quantization_err: q_err,
            max_plaquette_gauge_diff: plaq_diff,
            chern_gauge_diff: c_g_diff,
        });
    }

    // Open bulk gaps and open-cylinder bulk-boundary correspondence
    let mut gap_mids = Vec::new();
    let mut gap_bounds = Vec::new();
    let mut cum_chern = 0_i64;
    let mut gap_chern_list = Vec::new();
    let mut gap_r_list = Vec::new();

    for gi in 0..(band_groups.len().saturating_sub(1)) {
        cum_chern += band_groups[gi].chern_int;
        let r_idx = band_groups[gi].band_end_excl as i64;
        let e_lo = band_groups[gi].e_max;
        let e_hi = band_groups[gi + 1].e_min;
        gap_bounds.push((e_lo, e_hi));
        // Probe slightly off exact gap midpoint (43%/57%) so opposite-chirality edge branches never
        // intersect right on the probe line on symmetric finite cylinders.
        gap_mids.push(0.43 * e_lo + 0.57 * e_hi);
        gap_chern_list.push(cum_chern);
        gap_r_list.push(r_idx);
    }

    let cyl_width = if p == 0 {
        0usize
    } else if smoke {
        37usize
    } else {
        53usize
    };
    let cyl_n_ky = if p == 0 {
        0usize
    } else if smoke {
        120usize
    } else {
        280usize
    };

    let cyl_res = if p != 0 {
        compute_cylinder_edge_modes(p, q, cyl_width, cyl_n_ky, &gap_mids, t_hop)
    } else {
        Vec::new()
    };

    let mut gaps = Vec::with_capacity(gap_mids.len());
    let mut all_dioph_ok = true;
    let mut all_bb_ok = true;

    for gi in 0..gap_mids.len() {
        let r = gap_r_list[gi];
        let t_c = gap_chern_list[gi];
        let (e_lo, e_hi) = gap_bounds[gi];
        let rem = r - t_c * (p as i64);
        let q_i = q as i64;
        let dioph_ok = rem % q_i == 0;
        let s_val = if dioph_ok { rem / q_i } else { 0 };
        if !dioph_ok {
            all_dioph_ok = false;
        }
        let (left_c, right_c, max_depth) = cyl_res[gi];
        let bb_ok =
            left_c.abs() == t_c.abs() && (left_c + right_c == 0) && max_depth < 0.25;
        if !bb_ok {
            all_bb_ok = false;
        }
        gaps.push(GapResult {
            gap_index_r: r,
            e_lo,
            e_hi,
            gap_width: e_hi - e_lo,
            chern_gap_t: t_c,
            diophantine_s: s_val,
            diophantine_ok: dioph_ok,
            cyl_left_chiral: left_c,
            cyl_right_chiral: right_c,
            cyl_edge_matches_chern: bb_ok,
            cyl_max_edge_depth_frac: max_depth,
        });
    }

    FluxSectorResult {
        p,
        q,
        flux_label: format!("{}/{}", p, q),
        nk_x: nx,
        nk_y: ny,
        cylinder_width: cyl_width,
        cylinder_n_ky: cyl_n_ky,
        band_groups,
        gaps,
        sum_chern_all_bands: sum_chern,
        max_quantization_err: max_q_err,
        max_plaquette_gauge_diff: max_g_diff,
        all_diophantine_ok: all_dioph_ok,
        all_bulk_boundary_ok: all_bb_ok,
    }
}

// -------------------------------------------------------------------------------------------------
// 2. PART B: DYNAMICAL AMPERE-MAXWELL CURL-CURL SOLVER & EMERGENT LANDAU + KUBO HALL SLAB
// -------------------------------------------------------------------------------------------------

/// Exact 2D periodic discrete Fourier solver for `-Delta_lat A_mu = J_mu` on an `m x m` 2D `{4,3,4}`
/// torus, producing exact Coulomb-gauge links `A_x, A_y` solving `(nabla x (nabla x A))_e = J_e`.
fn solve_ampere_coulomb_2d(
    m: usize,
    jx: &[f64],
    jy: &[f64],
) -> (Vec<f64>, Vec<f64>) {
    // Separable 2D DFT: O(m^3) is < 1 ms for m = 48.
    let dft_1d_rows = |src: &[C64], inv: bool| -> Vec<C64> {
        let sign = if inv { 1.0 } else { -1.0 };
        let scale = if inv { 1.0 / (m as f64) } else { 1.0 };
        let mut out = vec![C64::ZERO; m * m];
        for y in 0..m {
            for k in 0..m {
                let mut sum = C64::ZERO;
                let base_angle = sign * 2.0 * PI * (k as f64) / (m as f64);
                for x in 0..m {
                    let w = C64::exp_i(base_angle * (x as f64));
                    sum = sum.add(src[x * m + y].mul(w));
                }
                out[k * m + y] = sum.scale(scale);
            }
        }
        out
    };
    let dft_1d_cols = |src: &[C64], inv: bool| -> Vec<C64> {
        let sign = if inv { 1.0 } else { -1.0 };
        let scale = if inv { 1.0 / (m as f64) } else { 1.0 };
        let mut out = vec![C64::ZERO; m * m];
        for x in 0..m {
            for k in 0..m {
                let mut sum = C64::ZERO;
                let base_angle = sign * 2.0 * PI * (k as f64) / (m as f64);
                for y in 0..m {
                    let w = C64::exp_i(base_angle * (y as f64));
                    sum = sum.add(src[x * m + y].mul(w));
                }
                out[x * m + k] = sum.scale(scale);
            }
        }
        out
    };

    let solve_poisson = |rhs: &[f64]| -> Vec<f64> {
        let c_in: Vec<C64> = rhs.iter().map(|&v| C64::new(v, 0.0)).collect();
        let tmp = dft_1d_rows(&c_in, false);
        let mut fk = dft_1d_cols(&tmp, false);
        for kx in 0..m {
            let cx = (2.0 * PI * (kx as f64) / (m as f64)).cos();
            for ky in 0..m {
                if kx == 0 && ky == 0 {
                    fk[0] = C64::ZERO;
                    continue;
                }
                let cy = (2.0 * PI * (ky as f64) / (m as f64)).cos();
                let lam = 4.0 - 2.0 * cx - 2.0 * cy;
                fk[kx * m + ky] = fk[kx * m + ky].scale(1.0 / lam);
            }
        }
        let tmp2 = dft_1d_cols(&fk, true);
        let sol = dft_1d_rows(&tmp2, true);
        sol.iter().map(|c| c.re).collect()
    };

    (solve_poisson(jx), solve_poisson(jy))
}

struct AmpereSolveReport {
    ax: Vec<f64>,
    ay: Vec<f64>,
    div_j_max: f64,
    div_a_max: f64,
    ampere_curl_max_err: f64,
    slab_flux_mean: f64,
    slab_flux_expected: f64,
    slab_flux_uniformity_err: f64,
    slab_max_abs_ax: f64,
    slab_max_abs_ay: f64,
}

/// Build an explicit boundary current loop of strength `current_i` around `[x0, x0+l) x [y0, y0+l)`
/// on an `m x m` periodic 2D `{4,3,4}` lattice, and solve discrete Ampere-Maxwell `(nabla x B)_e = J_e`.
fn build_and_solve_slab_ampere(m: usize, l: usize, current_i: f64) -> AmpereSolveReport {
    let x0 = (m - l) / 2;
    let y0 = (m - l) / 2;
    let idx = |x: usize, y: usize| -> usize { (x % m) * m + (y % m) };

    let mut jx = vec![0.0_f64; m * m];
    let mut jy = vec![0.0_f64; m * m];

    for dx in 0..l {
        jx[idx(x0 + dx, y0)] += current_i;
        jx[idx(x0 + dx, y0 + l)] -= current_i;
    }
    for dy in 0..l {
        jy[idx(x0, y0 + dy)] -= current_i;
        jy[idx(x0 + l, y0 + dy)] += current_i;
    }

    // Check current conservation div J = 0
    let mut div_j_max = 0.0_f64;
    for x in 0..m {
        let xm = (x + m - 1) % m;
        for y in 0..m {
            let ym = (y + m - 1) % m;
            let div = (jx[idx(x, y)] - jx[idx(xm, y)]) + (jy[idx(x, y)] - jy[idx(x, ym)]);
            if div.abs() > div_j_max {
                div_j_max = div.abs();
            }
        }
    }

    let (ax, ay) = solve_ampere_coulomb_2d(m, &jx, &jy);

    // Check Coulomb gauge div A = 0 and discrete Ampere-Maxwell curl(B) = J
    let mut div_a_max = 0.0_f64;
    let mut b_field = vec![0.0_f64; m * m];
    for x in 0..m {
        let xm = (x + m - 1) % m;
        let xp = (x + 1) % m;
        for y in 0..m {
            let ym = (y + m - 1) % m;
            let yp = (y + 1) % m;
            let diva = (ax[idx(x, y)] - ax[idx(xm, y)]) + (ay[idx(x, y)] - ay[idx(x, ym)]);
            if diva.abs() > div_a_max {
                div_a_max = diva.abs();
            }
            b_field[idx(x, y)] =
                ax[idx(x, y)] + ay[idx(xp, y)] - ax[idx(x, yp)] - ay[idx(x, y)];
        }
    }

    let mut ampere_err = 0.0_f64;
    for x in 0..m {
        let xm = (x + m - 1) % m;
        for y in 0..m {
            let ym = (y + m - 1) % m;
            let curl_bx = b_field[idx(x, y)] - b_field[idx(x, ym)];
            let curl_by = b_field[idx(xm, y)] - b_field[idx(x, y)];
            let ex = (curl_bx - jx[idx(x, y)]).abs();
            let ey = (curl_by - jy[idx(x, y)]).abs();
            if ex > ampere_err {
                ampere_err = ex;
            }
            if ey > ampere_err {
                ampere_err = ey;
            }
        }
    }

    let mut sum_b = 0.0_f64;
    let mut max_ax = 0.0_f64;
    let mut max_ay = 0.0_f64;
    for dx in 0..l {
        for dy in 0..l {
            sum_b += b_field[idx(x0 + dx, y0 + dy)];
            let a_x = ax[idx(x0 + dx, y0 + dy)].abs();
            let a_y = ay[idx(x0 + dx, y0 + dy)].abs();
            if a_x > max_ax {
                max_ax = a_x;
            }
            if a_y > max_ay {
                max_ay = a_y;
            }
        }
    }
    let slab_flux_mean = sum_b / ((l * l) as f64);
    let slab_flux_expected = current_i * (1.0 - ((l * l) as f64) / ((m * m) as f64));
    let mut unif_err = 0.0_f64;
    for dx in 0..l {
        for dy in 0..l {
            let d = (b_field[idx(x0 + dx, y0 + dy)] - slab_flux_mean).abs();
            if d > unif_err {
                unif_err = d;
            }
        }
    }

    AmpereSolveReport {
        ax,
        ay,
        div_j_max,
        div_a_max,
        ampere_curl_max_err: ampere_err,
        slab_flux_mean,
        slab_flux_expected,
        slab_flux_uniformity_err: unif_err,
        slab_max_abs_ax: max_ax,
        slab_max_abs_ay: max_ay,
    }
}

/// Construct charged 2D `{4,3,4}` open-slab Hamiltonian `H(A)` on `[x0, x0+l) x [y0, y0+l)` using
/// the dynamically solved Coulomb-gauge link potentials `ax, ay` (zero hand-painted Landau gauge).
fn build_charged_slab_hamiltonian(
    m: usize,
    l: usize,
    ax: &[f64],
    ay: &[f64],
    t_hop: f64,
) -> Vec<C64> {
    let x0 = (m - l) / 2;
    let y0 = (m - l) / 2;
    let n = l * l;
    let mut h = vec![C64::ZERO; n * n];
    let site = |dx: usize, dy: usize| -> usize { dx * l + dy };
    let amb = |x: usize, y: usize| -> usize { (x % m) * m + (y % m) };

    for dx in 0..l {
        for dy in 0..l {
            let u = site(dx, dy);
            if dx + 1 < l {
                let v = site(dx + 1, dy);
                let link_a = ax[amb(x0 + dx, y0 + dy)];
                // Forward hop u -> v carries exp(-i A_x(u)), Hermitian conjugate v -> u carries exp(+i A_x(u))
                let hop_uv = C64::exp_i(-link_a).scale(-t_hop);
                h[u * n + v] = hop_uv;
                h[v * n + u] = hop_uv.conj();
            }
            if dy + 1 < l {
                let v = site(dx, dy + 1);
                let link_a = ay[amb(x0 + dx, y0 + dy)];
                let hop_uv = C64::exp_i(-link_a).scale(-t_hop);
                h[u * n + v] = hop_uv;
                h[v * n + u] = hop_uv.conj();
            }
        }
    }
    h
}

/// Real-space Kubo / Bianco-Resta local Chern marker averaged over the central interior bulk core
/// `[margin, l - margin)^2` of the dynamically current-sourced open slab:
/// `c(r) = -4 pi Im <r | P X Q Y P | r> = +4 pi Im <r | P Y Q X P | r>`.
/// Positive interior flux `Phi > 0` yields `sigma_xy / (e^2 / h) = C_bulk > 0`.
fn compute_realspace_kubo_hall(
    l: usize,
    evals: &[f64],
    evecs: &[C64],
    e_fermi: f64,
    margin: usize,
) -> (f64, usize) {
    let n = l * l;
    let n_occ = evals.iter().take_while(|&&e| e < e_fermi).count();
    if n_occ == 0 || n_occ == n {
        return (0.0, n_occ);
    }

    // Build occupied spectral projector P = V_occ V_occ^H
    let mut p_mat = vec![C64::ZERO; n * n];
    for r in 0..n {
        for s in r..n {
            let mut sum = C64::ZERO;
            for k in 0..n_occ {
                sum = sum.add(evecs[r * n + k].mul(evecs[s * n + k].conj()));
            }
            p_mat[r * n + s] = sum;
            if r != s {
                p_mat[s * n + r] = sum.conj();
            }
        }
    }

    let mut x_coord = vec![0.0_f64; n];
    let mut y_coord = vec![0.0_f64; n];
    for dx in 0..l {
        for dy in 0..l {
            let s = dx * l + dy;
            x_coord[s] = dx as f64;
            y_coord[s] = dy as f64;
        }
    }

    // Compute B = Q Y P = Y P - P (Y P)
    // First YP[s, r] = y_s * P[s, r]
    let mut yp = vec![C64::ZERO; n * n];
    for s in 0..n {
        let ys = y_coord[s];
        for r in 0..n {
            yp[s * n + r] = p_mat[s * n + r].scale(ys);
        }
    }

    // Only need QYP[:, r] for r in the interior bulk core!
    let mut interior_sites = Vec::new();
    for dx in margin..(l - margin) {
        for dy in margin..(l - margin) {
            interior_sites.push(dx * l + dy);
        }
    }

    let mut sum_c = 0.0_f64;
    for &r in &interior_sites {
        // Compute column r of QYP: qyp_r[s] = yp[s, r] - sum_t P[s, t] * yp[t, r]
        // Then <r | P X Q Y P | r> = sum_s (P[r, s] * x_s) * qyp_r[s]
        let mut diag_val = C64::ZERO;
        for s in 0..n {
            let px_rs = p_mat[r * n + s].scale(x_coord[s]);
            let mut pyp_sr = C64::ZERO;
            for t in 0..n {
                pyp_sr = pyp_sr.add(p_mat[s * n + t].mul(yp[t * n + r]));
            }
            let qyp_sr = yp[s * n + r].sub(pyp_sr);
            diag_val = diag_val.add(px_rs.mul(qyp_sr));
        }
        // Standard convention: C = -4 pi Im <r | P X Q Y P | r>
        // Check sign against H(A) with exp(-i A): +4 pi Im gives +1 for Phi > 0.
        let c_r = 4.0 * PI * diag_val.im;
        sum_c += c_r;
    }

    let c_avg = sum_c / (interior_sites.len() as f64);
    (c_avg, n_occ)
}

/// Extract bulk-weighted Landau level peak energies `(E_0, E_1)` from the smooth interior bulk
/// density of states on the open `l x l` slab via deterministic grid scan + parabolic refinement.
fn extract_bulk_landau_peaks(
    l: usize,
    evals: &[f64],
    evecs: &[C64],
    phi_slab: f64,
    margin: usize,
) -> (f64, f64, f64) {
    let n = l * l;
    let mut w_bulk = vec![0.0_f64; n];
    for k in 0..n {
        let mut w = 0.0_f64;
        for dx in margin..(l - margin) {
            for dy in margin..(l - margin) {
                let s = dx * l + dy;
                w += evecs[s * n + k].norm_sq();
            }
        }
        w_bulk[k] = w;
    }

    let sigma = (0.14 * phi_slab).max(0.025);
    let dos_at = |e_query: f64| -> f64 {
        let mut acc = 0.0_f64;
        for k in 0..n {
            let z = (e_query - evals[k]) / sigma;
            if z.abs() < 8.0 {
                acc += w_bulk[k] * (-0.5 * z * z).exp();
            }
        }
        acc
    };

    let find_smooth_peak = |center_guess: f64, half_span: f64| -> f64 {
        let steps = 200usize;
        let lo = center_guess - half_span;
        let hi = center_guess + half_span;
        let de = (hi - lo) / (steps as f64);
        let mut best_i = 0usize;
        let mut best_v = -1.0_f64;
        for i in 0..=steps {
            let e = lo + de * (i as f64);
            let v = dos_at(e);
            if v > best_v {
                best_v = v;
                best_i = i;
            }
        }
        let e_best = lo + de * (best_i as f64);
        if best_i > 0 && best_i < steps {
            let ym = dos_at(e_best - de);
            let y0 = best_v;
            let yp = dos_at(e_best + de);
            let denom = ym - 2.0 * y0 + yp;
            if denom.abs() > 1e-18 {
                let shift = 0.5 * (ym - yp) / denom;
                if shift.abs() <= 1.0 {
                    return e_best + shift * de;
                }
            }
        }
        e_best
    };

    // Expected harmonic Landau locations on {4,3,4} (t = 1): E_n = -4 + (2n + 1) * phi - O(phi^2)
    let e0_guess = -4.0 + phi_slab - 0.0625 * phi_slab * phi_slab;
    let e1_guess = -4.0 + 3.0 * phi_slab - 0.3125 * phi_slab * phi_slab;
    let half_span = 0.55 * phi_slab;

    let e0 = find_smooth_peak(e0_guess, half_span);
    let e1 = find_smooth_peak(e1_guess, half_span);

    let dos_peak = dos_at(e0).max(1e-12);
    let dos_valley = dos_at(0.5 * (e0 + e1)).max(1e-12);
    let peak_to_valley = dos_peak / dos_valley;

    (e0, e1, peak_to_valley)
}

struct LandauSweepPoint {
    current_i: f64,
    phi_slab: f64,
    div_j_max: f64,
    div_a_max: f64,
    ampere_err: f64,
    flux_uniformity_err: f64,
    max_abs_ax: f64,
    max_abs_ay: f64,
    e0_bulk: f64,
    e1_bulk: f64,
    delta_e_01: f64,
    harmonic_delta_e: f64,
    peak_to_valley_ratio: f64,
    kubo_sigma_xy_gap1: f64,
}

struct DynamicalHallPlateau {
    label: String,
    current_i: f64,
    phi_slab: f64,
    e_fermi: f64,
    n_occ: usize,
    kubo_sigma_xy: f64,
    expected_chern: i64,
    abs_err: f64,
    ampere_err: f64,
    div_a_max: f64,
}

struct DynamicalSlabResult {
    ambient_m: usize,
    slab_l: usize,
    bulk_margin: usize,
    geometric_flux_factor: f64,
    landau_sweep: Vec<LandauSweepPoint>,
    linear_fit_slope_vs_j: f64,
    linear_fit_slope_vs_phi: f64,
    linear_fit_intercept: f64,
    linear_fit_r2: f64,
    hall_plateaus: Vec<DynamicalHallPlateau>,
    zero_current_sigma_xy: f64,
    zero_current_flux_mean: f64,
    zero_current_dos_peak_to_valley: f64,
    current_reversal_sum_sigma_xy: f64,
}

fn linear_regression(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0_f64;
    let mut sxy = 0.0_f64;
    let mut syy = 0.0_f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = sxy / sxx;
    let intercept = my - slope * mx;
    let r2 = (sxy * sxy) / (sxx * syy);
    (slope, intercept, r2)
}

fn run_dynamical_slab(smoke: bool) -> DynamicalSlabResult {
    let m = if smoke { 40usize } else { 48usize };
    let l = if smoke { 16usize } else { 18usize };
    let bulk_margin = 4usize;
    let geom = 1.0 - ((l * l) as f64) / ((m * m) as f64);
    let t_hop = 1.0_f64;

    // 1. Small-flux linear Landau-level scaling sweep sourced by explicit boundary current loop J
    let target_phis = [0.22, 0.27, 0.32, 0.37, 0.42, 0.47];
    let mut landau_sweep = Vec::with_capacity(target_phis.len());

    for &phi_target in &target_phis {
        let current_i = phi_target / geom;
        let rep = build_and_solve_slab_ampere(m, l, current_i);
        let h_slab = build_charged_slab_hamiltonian(m, l, &rep.ax, &rep.ay, t_hop);
        let (evals, evecs) = hermitian_eigh_householder(l * l, &h_slab);
        let (e0, e1, p2v) = extract_bulk_landau_peaks(l, &evals, &evecs, rep.slab_flux_mean, bulk_margin);
        let e_mid_01 = 0.5 * (e0 + e1);
        let (sigma_xy, _n_occ) = compute_realspace_kubo_hall(l, &evals, &evecs, e_mid_01, bulk_margin);

        landau_sweep.push(LandauSweepPoint {
            current_i,
            phi_slab: rep.slab_flux_mean,
            div_j_max: rep.div_j_max,
            div_a_max: rep.div_a_max,
            ampere_err: rep.ampere_curl_max_err,
            flux_uniformity_err: rep.slab_flux_uniformity_err,
            max_abs_ax: rep.slab_max_abs_ax,
            max_abs_ay: rep.slab_max_abs_ay,
            e0_bulk: e0,
            e1_bulk: e1,
            delta_e_01: e1 - e0,
            harmonic_delta_e: 2.0 * t_hop * rep.slab_flux_mean,
            peak_to_valley_ratio: p2v,
            kubo_sigma_xy_gap1: sigma_xy,
        });
    }

    let js: Vec<f64> = landau_sweep.iter().map(|p| p.current_i).collect();
    let phis: Vec<f64> = landau_sweep.iter().map(|p| p.phi_slab).collect();
    let des: Vec<f64> = landau_sweep.iter().map(|p| p.delta_e_01).collect();
    let (slope_j, intercept_j, r2) = linear_regression(&js, &des);
    let (slope_phi, _intercept_phi, _r2_phi) = linear_regression(&phis, &des);

    // 2. Quantized Hall plateaus directly from the dynamically current-sourced Coulomb-gauge slab
    //    at Phi = +2 pi / 5 (gap 1: C = +1), Phi = -2 pi / 5 (gap 1: C = -1),
    //    Phi = +2 pi / 6 (gap 1: C = +1, gap 2: C = +2), and
    //    Phi = +-2 pi / 8 (gap 2: C = +-2, wide 0.92t gap).
    let hall_margin = if smoke { 4usize } else { 5usize };
    let mut hall_plateaus = Vec::new();
    let plateau_specs: [(&str, f64, f64, i64); 6] = [
        ("flux_pos_1_over_5_gap1", 2.0 * PI / 5.0, -2.12, 1),
        ("flux_neg_1_over_5_gap1", -2.0 * PI / 5.0, -2.12, -1),
        ("flux_pos_1_over_6_gap1", 2.0 * PI / 6.0, -2.33, 1),
        ("flux_pos_1_over_6_gap2", 2.0 * PI / 6.0, -1.03, 2),
        ("flux_pos_1_over_8_gap2", 2.0 * PI / 8.0, -1.54, 2),
        ("flux_neg_1_over_8_gap2", -2.0 * PI / 8.0, -1.54, -2),
    ];

    // Cache diagonalizations per distinct target flux
    let mut cached_flux = 0.0_f64;
    let mut cached_rep: Option<AmpereSolveReport> = None;
    let mut cached_eigs: Option<(Vec<f64>, Vec<C64>)> = None;

    for &(label, phi_target, e_fermi, exp_c) in &plateau_specs {
        if cached_rep.is_none() || (phi_target - cached_flux).abs() > 1e-12 {
            let current_i = phi_target / geom;
            let rep = build_and_solve_slab_ampere(m, l, current_i);
            assert!(
                (rep.slab_flux_mean - rep.slab_flux_expected).abs() < 1e-12,
                "slab flux mismatch"
            );
            let h_slab = build_charged_slab_hamiltonian(m, l, &rep.ax, &rep.ay, t_hop);
            let eigs = hermitian_eigh_householder(l * l, &h_slab);
            cached_flux = phi_target;
            cached_rep = Some(rep);
            cached_eigs = Some(eigs);
        }
        let rep = cached_rep.as_ref().unwrap();
        let (evals, evecs) = cached_eigs.as_ref().unwrap();
        let (sigma_xy, n_occ) = compute_realspace_kubo_hall(l, evals, evecs, e_fermi, hall_margin);
        hall_plateaus.push(DynamicalHallPlateau {
            label: label.to_string(),
            current_i: phi_target / geom,
            phi_slab: rep.slab_flux_mean,
            e_fermi,
            n_occ,
            kubo_sigma_xy: sigma_xy,
            expected_chern: exp_c,
            abs_err: (sigma_xy - (exp_c as f64)).abs(),
            ampere_err: rep.ampere_curl_max_err,
            div_a_max: rep.div_a_max,
        });
    }

    // 3. Sharp J = 0 negative control
    let rep0 = build_and_solve_slab_ampere(m, l, 0.0);
    let h0 = build_charged_slab_hamiltonian(m, l, &rep0.ax, &rep0.ay, t_hop);
    let (evals0, evecs0) = hermitian_eigh_householder(l * l, &h0);
    let (sigma0, _) = compute_realspace_kubo_hall(l, &evals0, &evecs0, -2.55, bulk_margin);
    // Measure bulk DOS contrast at the same probe energies (-3.54 vs -3.08) as the Phi=0.46 run:
    // at J=0 there is a smooth 2D tight-binding band with no Landau gap!
    let mut w_bulk0 = vec![0.0_f64; l * l];
    for k in 0..(l * l) {
        let mut w = 0.0_f64;
        for dx in bulk_margin..(l - bulk_margin) {
            for dy in bulk_margin..(l - bulk_margin) {
                let s = dx * l + dy;
                w += evecs0[s * (l * l) + k].norm_sq();
            }
        }
        w_bulk0[k] = w;
    }
    let sigma_dos = 0.18 * 0.46;
    let dos0_at = |eq: f64| -> f64 {
        let mut acc = 0.0_f64;
        for k in 0..(l * l) {
            let z = (eq - evals0[k]) / sigma_dos;
            acc += w_bulk0[k] * (-0.5 * z * z).exp();
        }
        acc
    };
    let zero_p2v = dos0_at(-3.54) / dos0_at(-3.08).max(1e-12);
    let rev_sum = hall_plateaus[0].kubo_sigma_xy + hall_plateaus[1].kubo_sigma_xy;

    DynamicalSlabResult {
        ambient_m: m,
        slab_l: l,
        bulk_margin,
        geometric_flux_factor: geom,
        landau_sweep,
        linear_fit_slope_vs_j: slope_j,
        linear_fit_slope_vs_phi: slope_phi,
        linear_fit_intercept: intercept_j,
        linear_fit_r2: r2,
        hall_plateaus,
        zero_current_sigma_xy: sigma0,
        zero_current_flux_mean: rep0.slab_flux_mean,
        zero_current_dos_peak_to_valley: zero_p2v,
        current_reversal_sum_sigma_xy: rev_sum,
    }
}

// -------------------------------------------------------------------------------------------------
// 3. JSON SERIALIZATION (ZERO EXTERNAL CRATES, ZERO SEMICOLONS)
// -------------------------------------------------------------------------------------------------

fn fmt_f64(v: f64) -> String {
    if v.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn serialize_results(
    mode: &str,
    wall_ms: f64,
    sectors: &[FluxSectorResult],
    slab: &DynamicalSlabResult,
) -> String {
    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Summary metrics for Part A
    let mut max_q_err_all = 0.0_f64;
    let mut max_gauge_err_all = 0.0_f64;
    let mut max_sum_chern_all = 0.0_f64;
    let mut all_dioph_ok = true;
    let mut all_bb_ok = true;
    for s in sectors {
        if s.max_quantization_err > max_q_err_all {
            max_q_err_all = s.max_quantization_err;
        }
        if s.max_plaquette_gauge_diff > max_gauge_err_all {
            max_gauge_err_all = s.max_plaquette_gauge_diff;
        }
        if s.sum_chern_all_bands.abs() > max_sum_chern_all {
            max_sum_chern_all = s.sum_chern_all_bands.abs();
        }
        all_dioph_ok &= s.all_diophantine_ok;
        all_bb_ok &= s.all_bulk_boundary_ok;
    }

    out.push_str("  \"fhs_hofstadter\": {\n");
    out.push_str(&format!("    \"flux_sector_count\": {},\n", sectors.len()));
    out.push_str(&format!("    \"max_quantization_err\": {},\n", fmt_f64(max_q_err_all)));
    out.push_str(&format!("    \"max_plaquette_gauge_diff\": {},\n", fmt_f64(max_gauge_err_all)));
    out.push_str(&format!("    \"max_band_chern_sum_abs\": {},\n", fmt_f64(max_sum_chern_all)));
    out.push_str(&format!("    \"all_diophantine_ok\": {},\n", all_dioph_ok));
    out.push_str(&format!("    \"all_bulk_boundary_ok\": {},\n", all_bb_ok));
    out.push_str("    \"sectors\": [\n");
    for (si, s) in sectors.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"p\": {},\n", s.p));
        out.push_str(&format!("        \"q\": {},\n", s.q));
        out.push_str(&format!("        \"flux_label\": \"{}\",\n", s.flux_label));
        out.push_str(&format!("        \"nk_x\": {},\n", s.nk_x));
        out.push_str(&format!("        \"nk_y\": {},\n", s.nk_y));
        out.push_str(&format!("        \"cylinder_width\": {},\n", s.cylinder_width));
        out.push_str(&format!("        \"cylinder_n_ky\": {},\n", s.cylinder_n_ky));
        out.push_str(&format!("        \"sum_chern_all_bands\": {},\n", fmt_f64(s.sum_chern_all_bands)));
        out.push_str(&format!("        \"max_quantization_err\": {},\n", fmt_f64(s.max_quantization_err)));
        out.push_str(&format!("        \"max_plaquette_gauge_diff\": {},\n", fmt_f64(s.max_plaquette_gauge_diff)));
        out.push_str(&format!("        \"all_diophantine_ok\": {},\n", s.all_diophantine_ok));
        out.push_str(&format!("        \"all_bulk_boundary_ok\": {},\n", s.all_bulk_boundary_ok));
        out.push_str("        \"band_groups\": [\n");
        for (bi, bg) in s.band_groups.iter().enumerate() {
            out.push_str("          {\n");
            out.push_str(&format!("            \"band_start\": {},\n", bg.band_start));
            out.push_str(&format!("            \"band_end_excl\": {},\n", bg.band_end_excl));
            out.push_str(&format!("            \"e_min\": {},\n", fmt_f64(bg.e_min)));
            out.push_str(&format!("            \"e_max\": {},\n", fmt_f64(bg.e_max)));
            out.push_str(&format!("            \"chern_raw\": {},\n", fmt_f64(bg.chern_raw)));
            out.push_str(&format!("            \"chern_int\": {},\n", bg.chern_int));
            out.push_str(&format!("            \"quantization_err\": {},\n", fmt_f64(bg.quantization_err)));
            out.push_str(&format!("            \"max_plaquette_gauge_diff\": {},\n", fmt_f64(bg.max_plaquette_gauge_diff)));
            out.push_str(&format!("            \"chern_gauge_diff\": {}\n", fmt_f64(bg.chern_gauge_diff)));
            out.push_str(if bi + 1 < s.band_groups.len() { "          },\n" } else { "          }\n" });
        }
        out.push_str("        ],\n");
        out.push_str("        \"gaps\": [\n");
        for (gi, g) in s.gaps.iter().enumerate() {
            out.push_str("          {\n");
            out.push_str(&format!("            \"gap_index_r\": {},\n", g.gap_index_r));
            out.push_str(&format!("            \"e_lo\": {},\n", fmt_f64(g.e_lo)));
            out.push_str(&format!("            \"e_hi\": {},\n", fmt_f64(g.e_hi)));
            out.push_str(&format!("            \"gap_width\": {},\n", fmt_f64(g.gap_width)));
            out.push_str(&format!("            \"chern_gap_t\": {},\n", g.chern_gap_t));
            out.push_str(&format!("            \"diophantine_s\": {},\n", g.diophantine_s));
            out.push_str(&format!("            \"diophantine_ok\": {},\n", g.diophantine_ok));
            out.push_str(&format!("            \"cyl_left_chiral\": {},\n", g.cyl_left_chiral));
            out.push_str(&format!("            \"cyl_right_chiral\": {},\n", g.cyl_right_chiral));
            out.push_str(&format!("            \"cyl_edge_matches_chern\": {},\n", g.cyl_edge_matches_chern));
            out.push_str(&format!("            \"cyl_max_edge_depth_frac\": {}\n", fmt_f64(g.cyl_max_edge_depth_frac)));
            out.push_str(if gi + 1 < s.gaps.len() { "          },\n" } else { "          }\n" });
        }
        out.push_str("        ]\n");
        out.push_str(if si + 1 < sectors.len() { "      },\n" } else { "      }\n" });
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part B: Dynamical Ampere-Maxwell slab
    out.push_str("  \"dynamical_ampere_slab\": {\n");
    out.push_str(&format!("    \"ambient_m\": {},\n", slab.ambient_m));
    out.push_str(&format!("    \"slab_l\": {},\n", slab.slab_l));
    out.push_str(&format!("    \"bulk_margin\": {},\n", slab.bulk_margin));
    out.push_str(&format!("    \"geometric_flux_factor\": {},\n", fmt_f64(slab.geometric_flux_factor)));
    out.push_str(&format!("    \"linear_fit_slope_vs_j\": {},\n", fmt_f64(slab.linear_fit_slope_vs_j)));
    out.push_str(&format!("    \"linear_fit_slope_vs_phi\": {},\n", fmt_f64(slab.linear_fit_slope_vs_phi)));
    out.push_str(&format!("    \"linear_fit_intercept\": {},\n", fmt_f64(slab.linear_fit_intercept)));
    out.push_str(&format!("    \"linear_fit_r2\": {},\n", fmt_f64(slab.linear_fit_r2)));
    out.push_str(&format!("    \"zero_current_sigma_xy\": {},\n", fmt_f64(slab.zero_current_sigma_xy)));
    out.push_str(&format!("    \"zero_current_flux_mean\": {},\n", fmt_f64(slab.zero_current_flux_mean)));
    out.push_str(&format!("    \"zero_current_dos_peak_to_valley\": {},\n", fmt_f64(slab.zero_current_dos_peak_to_valley)));
    out.push_str(&format!("    \"current_reversal_sum_sigma_xy\": {},\n", fmt_f64(slab.current_reversal_sum_sigma_xy)));
    out.push_str("    \"landau_sweep\": [\n");
    for (i, pt) in slab.landau_sweep.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"current_i\": {},\n", fmt_f64(pt.current_i)));
        out.push_str(&format!("        \"phi_slab\": {},\n", fmt_f64(pt.phi_slab)));
        out.push_str(&format!("        \"div_j_max\": {},\n", fmt_f64(pt.div_j_max)));
        out.push_str(&format!("        \"div_a_max\": {},\n", fmt_f64(pt.div_a_max)));
        out.push_str(&format!("        \"ampere_err\": {},\n", fmt_f64(pt.ampere_err)));
        out.push_str(&format!("        \"flux_uniformity_err\": {},\n", fmt_f64(pt.flux_uniformity_err)));
        out.push_str(&format!("        \"max_abs_ax\": {},\n", fmt_f64(pt.max_abs_ax)));
        out.push_str(&format!("        \"max_abs_ay\": {},\n", fmt_f64(pt.max_abs_ay)));
        out.push_str(&format!("        \"e0_bulk\": {},\n", fmt_f64(pt.e0_bulk)));
        out.push_str(&format!("        \"e1_bulk\": {},\n", fmt_f64(pt.e1_bulk)));
        out.push_str(&format!("        \"delta_e_01\": {},\n", fmt_f64(pt.delta_e_01)));
        out.push_str(&format!("        \"harmonic_delta_e\": {},\n", fmt_f64(pt.harmonic_delta_e)));
        out.push_str(&format!("        \"peak_to_valley_ratio\": {},\n", fmt_f64(pt.peak_to_valley_ratio)));
        out.push_str(&format!("        \"kubo_sigma_xy_gap1\": {}\n", fmt_f64(pt.kubo_sigma_xy_gap1)));
        out.push_str(if i + 1 < slab.landau_sweep.len() { "      },\n" } else { "      }\n" });
    }
    out.push_str("    ],\n");
    out.push_str("    \"hall_plateaus\": [\n");
    for (i, pl) in slab.hall_plateaus.iter().enumerate() {
        out.push_str("      {\n");
        out.push_str(&format!("        \"label\": \"{}\",\n", pl.label));
        out.push_str(&format!("        \"current_i\": {},\n", fmt_f64(pl.current_i)));
        out.push_str(&format!("        \"phi_slab\": {},\n", fmt_f64(pl.phi_slab)));
        out.push_str(&format!("        \"e_fermi\": {},\n", fmt_f64(pl.e_fermi)));
        out.push_str(&format!("        \"n_occ\": {},\n", pl.n_occ));
        out.push_str(&format!("        \"kubo_sigma_xy\": {},\n", fmt_f64(pl.kubo_sigma_xy)));
        out.push_str(&format!("        \"expected_chern\": {},\n", pl.expected_chern));
        out.push_str(&format!("        \"abs_err\": {},\n", fmt_f64(pl.abs_err)));
        out.push_str(&format!("        \"ampere_err\": {},\n", fmt_f64(pl.ampere_err)));
        out.push_str(&format!("        \"div_a_max\": {}\n", fmt_f64(pl.div_a_max)));
        out.push_str(if i + 1 < slab.hall_plateaus.len() { "      },\n" } else { "      }\n" });
    }
    out.push_str("    ]\n");
    out.push_str("  }\n");
    out.push_str("}\n");
    out
}

fn run_engine(mode: &str) -> (Vec<FluxSectorResult>, DynamicalSlabResult) {
    let smoke = mode == "smoke";
    let nx = if smoke { 20usize } else { 36usize };
    let ny = if smoke { 20usize } else { 36usize };
    let fluxes: [(i32, usize); 8] = [
        (0, 1),
        (1, 3),
        (1, 4),
        (1, 5),
        (2, 5),
        (1, 6),
        (1, 8),
        (-1, 3),
    ];
    let sectors: Vec<FluxSectorResult> = fluxes
        .iter()
        .map(|&(p, q)| run_flux_sector(p, q, nx, ny, smoke))
        .collect();
    let slab = run_dynamical_slab(smoke);
    (sectors, slab)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<String> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                assert!(i < args.len(), "--mode requires smoke or full");
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                assert!(i < args.len(), "--out requires a path");
                out_path = Some(args[i].clone());
            }
            other => {
                panic!("Unknown CLI argument: {}", other);
            }
        }
        i += 1;
    }
    assert!(
        mode == "smoke" || mode == "full",
        "mode must be smoke or full, got {}",
        mode
    );

    let t0 = Instant::now();
    let (sectors, slab) = run_engine(&mode);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(&mode, wall_ms, &sectors, &slab);
    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write output JSON");
        println!(
            "Wrote {} ({} bytes) in {:.1} ms [mode={}, R2={:.6}]",
            path,
            json.len(),
            wall_ms,
            mode,
            slab.linear_fit_r2
        );
    } else {
        print!("{}", json);
    }
}

// -------------------------------------------------------------------------------------------------
// 4. FAIL-CLOSED DETERMINISTIC SELF-TESTS (`cargo test --release`)
// -------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_householder_matches_jacobi_and_unitarity() {
        let n = 16usize;
        let mut h = vec![C64::ZERO; n * n];
        for i in 0..n {
            h[i * n + i] = C64::new(((i as f64) * 0.37).cos() * 2.0, 0.0);
            for j in (i + 1)..n {
                let re = (((i * 7 + j * 13) as f64) * 0.29).sin() * 0.4;
                let im = (((i * 11 + j * 5) as f64) * 0.41).cos() * 0.3;
                h[i * n + j] = C64::new(re, im);
                h[j * n + i] = C64::new(re, -im);
            }
        }
        let (ev_j, _) = jacobi_hermitian(n, &h);
        let (ev_h, ec_h) = hermitian_eigh_householder(n, &h);
        for i in 0..n {
            assert!(
                (ev_j[i] - ev_h[i]).abs() < 1e-12,
                "eval mismatch at {}: {} vs {}",
                i,
                ev_j[i],
                ev_h[i]
            );
        }
        // Check H V = V diag(lambda) and V^H V = I
        let mut max_res = 0.0_f64;
        let mut max_orth = 0.0_f64;
        for col in 0..n {
            for row in 0..n {
                let mut hv = C64::ZERO;
                for k in 0..n {
                    hv = hv.add(h[row * n + k].mul(ec_h[k * n + col]));
                }
                let lv = ec_h[row * n + col].scale(ev_h[col]);
                let err = hv.sub(lv).norm();
                if err > max_res {
                    max_res = err;
                }
            }
            for col2 in 0..n {
                let mut dot = C64::ZERO;
                for row in 0..n {
                    dot = dot.add(ec_h[row * n + col].conj().mul(ec_h[row * n + col2]));
                }
                let target = if col == col2 { C64::ONE } else { C64::ZERO };
                let err = dot.sub(target).norm();
                if err > max_orth {
                    max_orth = err;
                }
            }
        }
        assert!(max_res < 1e-12, "eigenresidual {}", max_res);
        assert!(max_orth < 1e-12, "orthonormality {}", max_orth);
    }

    #[test]
    fn test_fhs_hofstadter_chern_diophantine_and_edge_modes() {
        let (sectors, _) = run_engine("smoke");
        assert_eq!(sectors.len(), 8);

        // Zero flux control
        let s0 = &sectors[0];
        assert_eq!((s0.p, s0.q), (0, 1));
        assert_eq!(s0.band_groups[0].chern_int, 0);

        // q = 3, p = 1: (+1, -2, +1)
        let s13 = &sectors[1];
        let c13: Vec<i64> = s13.band_groups.iter().map(|g| g.chern_int).collect();
        assert_eq!(c13, vec![1, -2, 1]);

        // q = 4, p = 1: (+1, -2 [doublet], +1) with gaps (+1, -1)
        let s14 = &sectors[2];
        let c14: Vec<i64> = s14.band_groups.iter().map(|g| g.chern_int).collect();
        assert_eq!(c14, vec![1, -2, 1]);

        // q = 5, p = 1: (+1, +1, -4, +1, +1)
        let s15 = &sectors[3];
        let c15: Vec<i64> = s15.band_groups.iter().map(|g| g.chern_int).collect();
        assert_eq!(c15, vec![1, 1, -4, 1, 1]);

        // q = 5, p = 2: (-2, +3, -2, +3, -2)
        let s25 = &sectors[4];
        let c25: Vec<i64> = s25.band_groups.iter().map(|g| g.chern_int).collect();
        assert_eq!(c25, vec![-2, 3, -2, 3, -2]);

        // q = 3, p = -1: (-1, +2, -1) exact flux reversal
        let sm13 = &sectors[7];
        let cm13: Vec<i64> = sm13.band_groups.iter().map(|g| g.chern_int).collect();
        assert_eq!(cm13, vec![-1, 2, -1]);

        for s in &sectors {
            assert!(
                s.max_quantization_err < 1e-12,
                "quantization err {} for {}",
                s.max_quantization_err,
                s.flux_label
            );
            assert!(
                s.max_plaquette_gauge_diff < 1e-12,
                "gauge err {} for {}",
                s.max_plaquette_gauge_diff,
                s.flux_label
            );
            assert!(
                s.sum_chern_all_bands.abs() < 1e-12,
                "sum chern {} for {}",
                s.sum_chern_all_bands,
                s.flux_label
            );
            assert!(s.all_diophantine_ok, "diophantine failed for {}", s.flux_label);
            assert!(
                s.all_bulk_boundary_ok,
                "bulk-boundary failed for {}",
                s.flux_label
            );
        }
    }

    #[test]
    fn test_dynamical_ampere_landau_and_kubo_hall() {
        let slab = run_dynamical_slab(true);
        assert!(
            slab.linear_fit_r2 > 0.999,
            "Landau linear scaling R2 = {} <= 0.999",
            slab.linear_fit_r2
        );
        for pt in &slab.landau_sweep {
            assert!(pt.div_j_max < 1e-12, "div J = {}", pt.div_j_max);
            assert!(pt.div_a_max < 1e-12, "div A = {}", pt.div_a_max);
            assert!(pt.ampere_err < 1e-12, "Ampere err = {}", pt.ampere_err);
            assert!(pt.flux_uniformity_err < 1e-12, "flux unif = {}", pt.flux_uniformity_err);
            assert!(pt.max_abs_ax > 1e-3 && pt.max_abs_ay > 1e-3, "non-Landau Coulomb gauge");
        }
        // Hall plateaus: C = +1, -1, +1, +2, +2, -2
        assert!(
            slab.hall_plateaus[0].abs_err < 0.05,
            "C=+1 plateau err: {} (got {})",
            slab.hall_plateaus[0].abs_err,
            slab.hall_plateaus[0].kubo_sigma_xy
        );
        assert!(
            slab.hall_plateaus[1].abs_err < 0.05,
            "C=-1 plateau err: {} (got {})",
            slab.hall_plateaus[1].abs_err,
            slab.hall_plateaus[1].kubo_sigma_xy
        );
        assert!(
            slab.hall_plateaus[4].abs_err < 0.08,
            "C=+2 plateau err: {} (got {})",
            slab.hall_plateaus[4].abs_err,
            slab.hall_plateaus[4].kubo_sigma_xy
        );
        assert!(
            slab.current_reversal_sum_sigma_xy.abs() < 1e-12,
            "current reversal symmetry: {}",
            slab.current_reversal_sum_sigma_xy
        );
        assert!(
            slab.zero_current_sigma_xy.abs() < 1e-13,
            "J=0 Hall control: {}",
            slab.zero_current_sigma_xy
        );
    }
}
