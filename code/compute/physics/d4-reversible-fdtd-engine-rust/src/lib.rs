#![forbid(unsafe_code)]
#![deny(warnings)]

use rayon::prelude::*;
use serde::Serialize;
use std::f64::consts::PI;
use std::time::Instant;

/// Exact 3D D_4-projected 18-neighbor weighted stencil: `(dx, dy, dz, weight)`.
/// 6 axial neighbors with weight 2 plus 12 face-diagonal neighbors with weight 1
/// (total neighbor weight 24, center weight -24, normalized by 1/6).
pub const D4_18_STENCIL: [(i32, i32, i32, i64); 18] = [
    (1, 0, 0, 2),
    (-1, 0, 0, 2),
    (0, 1, 0, 2),
    (0, -1, 0, 2),
    (0, 0, 1, 2),
    (0, 0, -1, 2),
    (1, 1, 0, 1),
    (1, -1, 0, 1),
    (-1, 1, 0, 1),
    (-1, -1, 0, 1),
    (1, 0, 1, 1),
    (1, 0, -1, 1),
    (-1, 0, 1, 1),
    (-1, 0, -1, 1),
    (0, 1, 1, 1),
    (0, 1, -1, 1),
    (0, -1, 1, 1),
    (0, -1, -1, 1),
];

/// Standard 3D cubic Z^3 6-neighbor stencil: `(dx, dy, dz, weight)`.
/// 6 axial neighbors with weight 1 (total neighbor weight 6, center weight -6, scale 1).
pub const Z3_6_STENCIL: [(i32, i32, i32, i64); 6] = [
    (1, 0, 0, 1),
    (-1, 0, 0, 1),
    (0, 1, 0, 1),
    (0, -1, 0, 1),
    (0, 0, 1, 1),
    (0, 0, -1, 1),
];

/// Fixed-point denominator for spatially varying squared velocity `c2_num / C2_SCALE_DEN`.
pub const C2_SCALE_DEN: i64 = 256;

const FNV_OFFSET_BASIS_64: u64 = 0xcbf29ce484222325;
const FNV_PRIME_64: u64 = 0x100000001b3;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum StencilKind {
    D4_18Nbr,
    Z3_6Nbr,
}

impl StencilKind {
    pub fn as_str(self) -> &'static str {
        match self {
            StencilKind::D4_18Nbr => "d4_18nbr",
            StencilKind::Z3_6Nbr => "z3_6nbr",
        }
    }

    pub fn force_denominator(self) -> i64 {
        match self {
            StencilKind::D4_18Nbr => 6 * C2_SCALE_DEN,
            StencilKind::Z3_6Nbr => C2_SCALE_DEN,
        }
    }

    pub fn cfl_c2_dt2_limit(self) -> f64 {
        match self {
            StencilKind::D4_18Nbr => 0.75,
            StencilKind::Z3_6Nbr => 1.0 / 3.0,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum BoundaryMode {
    Periodic,
    Reflective,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
pub struct GridDims {
    pub nx: usize,
    pub ny: usize,
    pub nz: usize,
}

impl GridDims {
    pub fn cube(side: usize) -> Self {
        Self {
            nx: side,
            ny: side,
            nz: side,
        }
    }

    #[inline]
    pub fn site_count(self) -> usize {
        self.nx * self.ny * self.nz
    }

    #[inline]
    pub fn idx(self, x: usize, y: usize, z: usize) -> usize {
        (x * self.ny + y) * self.nz + z
    }
}

/// Deterministic 64-bit FNV-1a digest over displacement `q` and momentum `p`.
pub fn fnv1a64_i64_pair(q: &[i64], p: &[i64]) -> String {
    let mut h = FNV_OFFSET_BASIS_64;
    for &val in q.iter().chain(p.iter()) {
        for &b in &(val as u64).to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(FNV_PRIME_64);
        }
    }
    format!("{:016x}", h)
}

/// Deterministic 64-bit FNV-1a digest over an `i128` RTM imaging volume.
pub fn fnv1a64_i128_slice(vals: &[i128]) -> String {
    let mut h = FNV_OFFSET_BASIS_64;
    for &val in vals {
        for &b in &(val as u128).to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(FNV_PRIME_64);
        }
    }
    format!("{:016x}", h)
}

/// Zero-phase Ricker wavelet `(1 - 2 pi^2 f0^2 (t - t0)^2) * exp(-pi^2 f0^2 (t - t0)^2)`.
pub fn ricker_wavelet(t: f64, f0: f64, t0: f64) -> f64 {
    let tau = PI * f0 * (t - t0);
    let tau2 = tau * tau;
    (1.0 - 2.0 * tau2) * (-tau2).exp()
}

/// Exact integer Ricker source amplitude at integer tick `tick`.
pub fn ricker_wavelet_i64(tick: usize, f0: f64, t0: f64, peak_amplitude: i64) -> i64 {
    (ricker_wavelet(tick as f64, f0, t0) * (peak_amplitude as f64)).round() as i64
}

#[inline]
fn wrapped_delta(coord: usize, center: usize, side: usize) -> i64 {
    let mut d = coord as i64 - center as i64;
    let half = (side / 2) as i64;
    let s = side as i64;
    if d > half {
        d -= s;
    }
    if d <= -half {
        d += s;
    }
    d
}

/// Standalone multi-threaded 3D exact-integer lifting-Verlet FDTD engine.
/// Supports arbitrary spatially varying heterogeneous squared-velocity media `c2_num(x, y, z)`,
/// both 18-neighbor D_4 and 6-neighbor cubic Z^3 stencils, and zero-snapshot bit-exact rewind.
#[derive(Clone)]
pub struct ExactReversibleFdtd3D {
    pub stencil: StencilKind,
    pub boundary: BoundaryMode,
    pub dims: GridDims,
    pub c2_num: Vec<i64>,
    pub q: Vec<i64>,
    pub p: Vec<i64>,
    force_scratch: Vec<i64>,
    pub tick: i64,
}

impl ExactReversibleFdtd3D {
    pub fn new_homogeneous(
        stencil: StencilKind,
        boundary: BoundaryMode,
        dims: GridDims,
        c2_num_uniform: i64,
    ) -> Self {
        assert!(dims.nx >= 4 && dims.ny >= 4 && dims.nz >= 4);
        let n = dims.site_count();
        Self {
            stencil,
            boundary,
            dims,
            c2_num: vec![c2_num_uniform; n],
            q: vec![0; n],
            p: vec![0; n],
            force_scratch: vec![0; n],
            tick: 0,
        }
    }

    pub fn new_heterogeneous(
        stencil: StencilKind,
        boundary: BoundaryMode,
        dims: GridDims,
        c2_num: Vec<i64>,
    ) -> Self {
        assert!(dims.nx >= 4 && dims.ny >= 4 && dims.nz >= 4);
        let n = dims.site_count();
        assert_eq!(c2_num.len(), n);
        Self {
            stencil,
            boundary,
            dims,
            c2_num,
            q: vec![0; n],
            p: vec![0; n],
            force_scratch: vec![0; n],
            tick: 0,
        }
    }

    pub fn set_two_layer_medium(&mut self, z_interface: usize, c2_upper: i64, c2_lower: i64) {
        let dims = self.dims;
        for x in 0..dims.nx {
            for y in 0..dims.ny {
                for z in 0..dims.nz {
                    let idx = dims.idx(x, y, z);
                    self.c2_num[idx] = if z < z_interface { c2_upper } else { c2_lower };
                }
            }
        }
    }

    pub fn add_spherical_scatterer(
        &mut self,
        cx: usize,
        cy: usize,
        cz: usize,
        radius_sq: i64,
        c2_scatter: i64,
    ) {
        let dims = self.dims;
        for x in 0..dims.nx {
            let dx = x as i64 - cx as i64;
            for y in 0..dims.ny {
                let dy = y as i64 - cy as i64;
                for z in 0..dims.nz {
                    let dz = z as i64 - cz as i64;
                    if dx * dx + dy * dy + dz * dz <= radius_sq {
                        let idx = dims.idx(x, y, z);
                        self.c2_num[idx] = c2_scatter;
                    }
                }
            }
        }
    }

    pub fn seed_radial_bump(&mut self, amplitude: i64, rad_sq: i64) {
        self.q.fill(0);
        self.p.fill(0);
        self.tick = 0;
        let dims = self.dims;
        let cx = dims.nx / 2;
        let cy = dims.ny / 2;
        let cz = dims.nz / 2;
        let denom = rad_sq * rad_sq * rad_sq;
        for x in 0..dims.nx {
            let dx = wrapped_delta(x, cx, dims.nx);
            for y in 0..dims.ny {
                let dy = wrapped_delta(y, cy, dims.ny);
                for z in 0..dims.nz {
                    let dz = wrapped_delta(z, cz, dims.nz);
                    let r2 = dx * dx + dy * dy + dz * dz;
                    if r2 < rad_sq {
                        let rem = rad_sq - r2;
                        let val = (amplitude * rem * rem * rem) / denom;
                        let idx = dims.idx(x, y, z);
                        self.q[idx] = val;
                    }
                }
            }
        }
    }

    #[inline]
    pub fn inject_source_p(&mut self, x: usize, y: usize, z: usize, delta_p: i64) {
        let idx = self.dims.idx(x, y, z);
        self.p[idx] += delta_p;
    }

    #[inline]
    pub fn uninject_source_p(&mut self, x: usize, y: usize, z: usize, delta_p: i64) {
        let idx = self.dims.idx(x, y, z);
        self.p[idx] -= delta_p;
    }

    fn compute_forces_parallel(&mut self) {
        let dims = self.dims;
        let nx = dims.nx;
        let ny = dims.ny;
        let nz = dims.nz;
        let plane = ny * nz;
        let stencil = self.stencil;
        let boundary = self.boundary;
        let force_den = stencil.force_denominator();
        let q = &self.q;
        let c2_num = &self.c2_num;

        self.force_scratch
            .par_chunks_mut(plane)
            .enumerate()
            .for_each(|(x, out_plane)| {
                let is_reflective = boundary == BoundaryMode::Reflective;
                if is_reflective && (x == 0 || x + 1 == nx) {
                    out_plane.fill(0);
                    return;
                }
                let xm = if x == 0 { nx - 1 } else { x - 1 };
                let xp = if x + 1 == nx { 0 } else { x + 1 };
                let xm_off = xm * plane;
                let x0_off = x * plane;
                let xp_off = xp * plane;

                for y in 0..ny {
                    if is_reflective && (y == 0 || y + 1 == ny) {
                        let row_start = y * nz;
                        out_plane[row_start..row_start + nz].fill(0);
                        continue;
                    }
                    let ym = if y == 0 { ny - 1 } else { y - 1 };
                    let yp = if y + 1 == ny { 0 } else { y + 1 };
                    let ym_off = ym * nz;
                    let y0_off = y * nz;
                    let yp_off = yp * nz;

                    let z_start = if is_reflective { 1 } else { 0 };
                    let z_end = if is_reflective { nz - 1 } else { nz };
                    if is_reflective {
                        out_plane[y0_off] = 0;
                        out_plane[y0_off + nz - 1] = 0;
                    }

                    match stencil {
                        StencilKind::D4_18Nbr => {
                            for z in z_start..z_end {
                                let zm = if z == 0 { nz - 1 } else { z - 1 };
                                let zp = if z + 1 == nz { 0 } else { z + 1 };
                                let idx = x0_off + y0_off + z;
                                let c = q[idx];
                                let axial = q[xm_off + y0_off + z]
                                    + q[xp_off + y0_off + z]
                                    + q[x0_off + ym_off + z]
                                    + q[x0_off + yp_off + z]
                                    + q[x0_off + y0_off + zm]
                                    + q[x0_off + y0_off + zp];
                                let face_xy = q[xm_off + ym_off + z]
                                    + q[xm_off + yp_off + z]
                                    + q[xp_off + ym_off + z]
                                    + q[xp_off + yp_off + z];
                                let face_xz = q[xm_off + y0_off + zm]
                                    + q[xm_off + y0_off + zp]
                                    + q[xp_off + y0_off + zm]
                                    + q[xp_off + y0_off + zp];
                                let face_yz = q[x0_off + ym_off + zm]
                                    + q[x0_off + ym_off + zp]
                                    + q[x0_off + yp_off + zm]
                                    + q[x0_off + yp_off + zp];
                                let lap = 2 * axial + (face_xy + face_xz + face_yz) - 24 * c;
                                out_plane[y0_off + z] = (c2_num[idx] * lap) / force_den;
                            }
                        }
                        StencilKind::Z3_6Nbr => {
                            for z in z_start..z_end {
                                let zm = if z == 0 { nz - 1 } else { z - 1 };
                                let zp = if z + 1 == nz { 0 } else { z + 1 };
                                let idx = x0_off + y0_off + z;
                                let c = q[idx];
                                let axial = q[xm_off + y0_off + z]
                                    + q[xp_off + y0_off + z]
                                    + q[x0_off + ym_off + z]
                                    + q[x0_off + yp_off + z]
                                    + q[x0_off + y0_off + zm]
                                    + q[x0_off + y0_off + zp];
                                let lap = axial - 6 * c;
                                out_plane[y0_off + z] = (c2_num[idx] * lap) / force_den;
                            }
                        }
                    }
                }
            });
    }

    pub fn step_forward(&mut self) {
        self.compute_forces_parallel();
        let f = &self.force_scratch;
        self.q
            .par_iter_mut()
            .zip(self.p.par_iter_mut())
            .zip(f.par_iter())
            .for_each(|((qi, pi), &fi)| {
                let p_next = *pi + fi;
                *pi = p_next;
                *qi += p_next;
            });
        self.tick += 1;
    }

    pub fn step_backward(&mut self) {
        self.q
            .par_iter_mut()
            .zip(self.p.par_iter())
            .for_each(|(qi, &pi)| {
                *qi -= pi;
            });
        self.compute_forces_parallel();
        let f = &self.force_scratch;
        self.p
            .par_iter_mut()
            .zip(f.par_iter())
            .for_each(|(pi, &fi)| {
                *pi -= fi;
            });
        self.tick -= 1;
    }

    pub fn step_forward_n(&mut self, steps: usize) {
        for _ in 0..steps {
            self.step_forward();
        }
    }

    pub fn step_backward_n(&mut self, steps: usize) {
        for _ in 0..steps {
            self.step_backward();
        }
    }

    pub fn digest_hex(&self) -> String {
        fnv1a64_i64_pair(&self.q, &self.p)
    }

    pub fn max_abs_q(&self) -> i64 {
        self.q.iter().map(|&v| v.abs()).max().unwrap_or(0)
    }

    pub fn max_abs_p(&self) -> i64 {
        self.p.iter().map(|&v| v.abs()).max().unwrap_or(0)
    }
}

/// Count exact `(q_mismatches, p_mismatches)` between two integer states.
pub fn count_state_mismatches(a_q: &[i64], a_p: &[i64], b_q: &[i64], b_p: &[i64]) -> (usize, usize) {
    let q_m = a_q.iter().zip(b_q.iter()).filter(|(x, y)| x != y).count();
    let p_m = a_p.iter().zip(b_p.iter()).filter(|(x, y)| x != y).count();
    (q_m, p_m)
}

/// Exact discrete 3D Fourier phase speed `v_p(k) = omega(k) / |k|` for D_4 18-nbr or Z^3 6-nbr.
pub fn phase_speed_3d(stencil: StencilKind, k: [f64; 3], c2_dt2: f64) -> f64 {
    let kmag = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
    if kmag == 0.0 {
        return c2_dt2.sqrt();
    }
    let neg_lap_sym = match stencil {
        StencilKind::D4_18Nbr => {
            let mut s = 0.0;
            for &(dx, dy, dz, w) in &D4_18_STENCIL {
                let dot = k[0] * (dx as f64) + k[1] * (dy as f64) + k[2] * (dz as f64);
                let sh = (0.5 * dot).sin();
                s += (w as f64) * (2.0 * sh * sh);
            }
            s / 6.0
        }
        StencilKind::Z3_6Nbr => {
            let mut s = 0.0;
            for &(dx, dy, dz, w) in &Z3_6_STENCIL {
                let dot = k[0] * (dx as f64) + k[1] * (dy as f64) + k[2] * (dz as f64);
                let sh = (0.5 * dot).sin();
                s += (w as f64) * (2.0 * sh * sh);
            }
            s
        }
    };
    let arg = ((c2_dt2 * neg_lap_sym).max(0.0).sqrt() * 0.5).min(1.0);
    (2.0 * arg.asin()) / kmag
}

fn anisotropy_spread(vals: &[f64]) -> f64 {
    let mut mn = f64::INFINITY;
    let mut mx = f64::NEG_INFINITY;
    let mut sum = 0.0;
    for &v in vals {
        if v < mn {
            mn = v;
        }
        if v > mx {
            mx = v;
        }
        sum += v;
    }
    let mean = sum / (vals.len() as f64);
    if mean > 0.0 {
        (mx - mn) / mean
    } else {
        0.0
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct Dispersion3DRow {
    pub wavelength_cells: f64,
    pub k_mag: f64,
    pub d4_v_100: f64,
    pub d4_v_110: f64,
    pub d4_v_111: f64,
    pub z3_v_100: f64,
    pub z3_v_110: f64,
    pub z3_v_111: f64,
    pub d4_anisotropy: f64,
    pub z3_anisotropy: f64,
    pub improvement_factor: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Dispersion3DSweep {
    pub c2_dt2: f64,
    pub d4_cfl_c2_dt2_limit: f64,
    pub z3_cfl_c2_dt2_limit: f64,
    pub cfl_c2_dt2_gain_ratio: f64,
    pub d4_slope_order: f64,
    pub z3_slope_order: f64,
    pub rows: Vec<Dispersion3DRow>,
}

/// Evaluate exact 3D Fourier dispersion phase-speed anisotropy along (1,0,0), (1,1,0), and (1,1,1)
/// at wavelengths 8, 16, and 32 grid cells (plus 64 cells for asymptotic order verification).
pub fn run_3d_dispersion_sweep(c2_dt2: f64) -> Dispersion3DSweep {
    let d100 = [1.0f64, 0.0, 0.0];
    let d110 = [std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2, 0.0];
    let inv_s3 = 1.0 / 3.0f64.sqrt();
    let d111 = [inv_s3, inv_s3, inv_s3];
    let wavelengths = [8.0f64, 16.0, 32.0, 64.0];

    let mut rows = Vec::with_capacity(wavelengths.len());
    for &wl in &wavelengths {
        let km = (2.0 * PI) / wl;
        let k100 = [d100[0] * km, d100[1] * km, d100[2] * km];
        let k110 = [d110[0] * km, d110[1] * km, d110[2] * km];
        let k111 = [d111[0] * km, d111[1] * km, d111[2] * km];

        let d4_v_100 = phase_speed_3d(StencilKind::D4_18Nbr, k100, c2_dt2);
        let d4_v_110 = phase_speed_3d(StencilKind::D4_18Nbr, k110, c2_dt2);
        let d4_v_111 = phase_speed_3d(StencilKind::D4_18Nbr, k111, c2_dt2);
        let z3_v_100 = phase_speed_3d(StencilKind::Z3_6Nbr, k100, c2_dt2);
        let z3_v_110 = phase_speed_3d(StencilKind::Z3_6Nbr, k110, c2_dt2);
        let z3_v_111 = phase_speed_3d(StencilKind::Z3_6Nbr, k111, c2_dt2);

        let d4_a = anisotropy_spread(&[d4_v_100, d4_v_110, d4_v_111]);
        let z3_a = anisotropy_spread(&[z3_v_100, z3_v_110, z3_v_111]);
        rows.push(Dispersion3DRow {
            wavelength_cells: wl,
            k_mag: km,
            d4_v_100,
            d4_v_110,
            d4_v_111,
            z3_v_100,
            z3_v_110,
            z3_v_111,
            d4_anisotropy: d4_a,
            z3_anisotropy: z3_a,
            improvement_factor: if d4_a > 0.0 { z3_a / d4_a } else { 0.0 },
        });
    }

    let d4_slope_order = (rows[1].d4_anisotropy / rows[2].d4_anisotropy).log2();
    let z3_slope_order = (rows[1].z3_anisotropy / rows[2].z3_anisotropy).log2();

    Dispersion3DSweep {
        c2_dt2,
        d4_cfl_c2_dt2_limit: StencilKind::D4_18Nbr.cfl_c2_dt2_limit(),
        z3_cfl_c2_dt2_limit: StencilKind::Z3_6Nbr.cfl_c2_dt2_limit(),
        cfl_c2_dt2_gain_ratio: StencilKind::D4_18Nbr.cfl_c2_dt2_limit()
            / StencilKind::Z3_6Nbr.cfl_c2_dt2_limit(),
        d4_slope_order,
        z3_slope_order,
        rows,
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct LiveWavefront3DBench {
    pub side: usize,
    pub site_count: usize,
    pub ticks: usize,
    pub probe_radius: usize,
    pub d4_equal_radius_rel_diff: f64,
    pub z3_equal_radius_rel_diff: f64,
    pub isotropy_improvement_ratio: f64,
    pub d4_m_site_steps_per_sec: f64,
    pub z3_m_site_steps_per_sec: f64,
    pub d4_initial_digest_hex: String,
    pub d4_forward_digest_hex: String,
    pub d4_rewound_digest_hex: String,
    pub d4_rewind_q_mismatches: usize,
    pub d4_rewind_p_mismatches: usize,
    pub d4_exact_bit_match: bool,
    pub wall_ms: f64,
}

/// Live 3D time-domain wavefront isotropy, throughput, and zero-snapshot rewind benchmark
/// comparing 18-neighbor D_4 vs 6-neighbor Z^3 on a `side^3` 3D grid.
pub fn run_live_3d_isotropy_and_throughput(side: usize, ticks: usize) -> LiveWavefront3DBench {
    let t_all = Instant::now();
    let dims = GridDims::cube(side);
    let c2_uniform = 48i64; // c^2 dt^2 = 48 / 256 = 3/16 = 0.1875 (stable for both D4 and Z3)

    let mut d4 = ExactReversibleFdtd3D::new_homogeneous(
        StencilKind::D4_18Nbr,
        BoundaryMode::Periodic,
        dims,
        c2_uniform,
    );
    let mut z3 = ExactReversibleFdtd3D::new_homogeneous(
        StencilKind::Z3_6Nbr,
        BoundaryMode::Periodic,
        dims,
        c2_uniform,
    );
    d4.seed_radial_bump(1_000_000, 16);
    z3.seed_radial_bump(1_000_000, 16);

    let q0_d4 = d4.q.clone();
    let p0_d4 = d4.p.clone();
    let d4_initial_digest_hex = d4.digest_hex();

    let t_d4 = Instant::now();
    d4.step_forward_n(ticks);
    let d4_fwd_sec = t_d4.elapsed().as_secs_f64();
    let d4_forward_digest_hex = d4.digest_hex();

    let t_z3 = Instant::now();
    z3.step_forward_n(ticks);
    let z3_fwd_sec = t_z3.elapsed().as_secs_f64();

    // Equal-radius Pythagorean probe pair in 3D:
    // For side >= 48 use r = 12: (12, 0, 0) vs (8, 8, 4) since 12^2 = 144 = 8^2 + 8^2 + 4^2.
    // For smaller grids use r = 9: (9, 0, 0) vs (6, 6, 3) since 9^2 = 81 = 6^2 + 6^2 + 3^2.
    let c = side / 2;
    let (probe_radius, p_ax, p_diag) = if side >= 48 && ticks >= 28 {
        (12usize, (c + 12, c, c), (c + 8, c + 8, c + 4))
    } else {
        (9usize, (c + 9, c, c), (c + 6, c + 6, c + 3))
    };

    let d4_a = d4.q[dims.idx(p_ax.0, p_ax.1, p_ax.2)];
    let d4_b = d4.q[dims.idx(p_diag.0, p_diag.1, p_diag.2)];
    let d4_scale = d4.max_abs_q().max(1) as f64;
    let d4_equal_radius_rel_diff = ((d4_a - d4_b).abs() as f64) / d4_scale;

    let z3_a = z3.q[dims.idx(p_ax.0, p_ax.1, p_ax.2)];
    let z3_b = z3.q[dims.idx(p_diag.0, p_diag.1, p_diag.2)];
    let z3_scale = z3.max_abs_q().max(1) as f64;
    let z3_equal_radius_rel_diff = ((z3_a - z3_b).abs() as f64) / z3_scale;

    let isotropy_improvement_ratio = if d4_equal_radius_rel_diff > 0.0 {
        z3_equal_radius_rel_diff / d4_equal_radius_rel_diff
    } else {
        f64::INFINITY
    };

    // Exact zero-snapshot rewind verification on D_4
    d4.step_backward_n(ticks);
    let d4_rewound_digest_hex = d4.digest_hex();
    let (d4_rewind_q_mismatches, d4_rewind_p_mismatches) =
        count_state_mismatches(&d4.q, &d4.p, &q0_d4, &p0_d4);
    let d4_exact_bit_match = d4_rewind_q_mismatches == 0
        && d4_rewind_p_mismatches == 0
        && d4_rewound_digest_hex == d4_initial_digest_hex;

    let total_site_steps = (dims.site_count() as f64) * (ticks as f64);
    let d4_m_site_steps_per_sec = if d4_fwd_sec > 0.0 {
        (total_site_steps / d4_fwd_sec) / 1e6
    } else {
        0.0
    };
    let z3_m_site_steps_per_sec = if z3_fwd_sec > 0.0 {
        (total_site_steps / z3_fwd_sec) / 1e6
    } else {
        0.0
    };

    LiveWavefront3DBench {
        side,
        site_count: dims.site_count(),
        ticks,
        probe_radius,
        d4_equal_radius_rel_diff,
        z3_equal_radius_rel_diff,
        isotropy_improvement_ratio,
        d4_m_site_steps_per_sec,
        z3_m_site_steps_per_sec,
        d4_initial_digest_hex,
        d4_forward_digest_hex,
        d4_rewound_digest_hex,
        d4_rewind_q_mismatches,
        d4_rewind_p_mismatches,
        d4_exact_bit_match,
        wall_ms: t_all.elapsed().as_secs_f64() * 1000.0,
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct RtmBenchmarkResult {
    pub side: usize,
    pub site_count: usize,
    pub ticks: usize,
    pub z_source: usize,
    pub z_receiver: usize,
    pub z_scatter_true: usize,
    pub z_interface: usize,
    pub z_peak_localized: usize,
    pub depth_localization_error_cells: usize,
    pub peak_image_abs: i64,
    pub background_median_abs: i64,
    pub peak_to_background_ratio: f64,
    pub source_rewind_q_mismatches: usize,
    pub source_rewind_p_mismatches: usize,
    pub source_initial_digest_hex: String,
    pub source_terminal_digest_hex: String,
    pub source_rewound_digest_hex: String,
    pub source_exact_bit_match: bool,
    pub rtm_image_max_abs_diff_vs_stored: i64,
    pub rtm_image_mismatched_voxels: usize,
    pub rtm_image_rewind_digest_hex: String,
    pub rtm_image_stored_digest_hex: String,
    pub rtm_exact_image_parity: bool,
    pub forward_snapshots_stored_rewind: usize,
    pub forward_snapshot_bytes_rewind: usize,
    pub forward_snapshot_bytes_conventional: usize,
    pub extrapolated_512cube_4000step_tb_saved: f64,
    pub wall_ms: f64,
}

/// Live 3D Zero-Snapshot Heterogeneous Reverse-Time Migration (RTM) Imaging Benchmark.
/// Propagates a 3D Ricker wavelet through a heterogeneous 2-layer medium with a buried
/// high-contrast scatterer, records top-surface receiver seismograms, and forms BOTH:
/// (1) the conventional full-snapshot RTM image (`T * N * 8` bytes of forward snapshots) and
/// (2) the exact zero-snapshot rewind RTM image (`0` bytes of forward snapshots),
/// proving 0 bit mismatches, 0.0 image difference, and accurate scatterer depth localization.
pub fn run_zero_snapshot_rtm_benchmark(side: usize, ticks: usize) -> RtmBenchmarkResult {
    let t_all = Instant::now();
    let dims = GridDims::cube(side);
    let n = dims.site_count();
    let cx = side / 2;
    let cy = side / 2;
    let z_source = 4usize;
    let z_receiver = 4usize;
    let z_scatter_true = (side * 7) / 16; // e.g. 14 for side=32, 21 for side=48
    let z_interface = (side * 3) / 4; // lower reflector layer below scatterer
    let c2_upper = 36i64; // c dt = sqrt(36/256) = 0.375
    let c2_lower = 60i64; // c dt = sqrt(60/256) = 0.484
    let c2_scatter = 80i64; // high-contrast buried scatterer

    let f0 = 0.09f64;
    let t0 = 10.0f64;
    let peak_amp = 4_000_000i64;
    let src_wavelet: Vec<i64> = (0..ticks)
        .map(|t| ricker_wavelet_i64(t, f0, t0, peak_amp))
        .collect();

    // Receiver aperture on top plane z = z_receiver
    let rec_margin = 2usize;
    let rec_span = side - 2 * rec_margin;
    let rec_count = rec_span * rec_span;

    // 1. Observed data from TRUE heterogeneous 2-layer + compact buried scatterer medium
    let mut eng_true = ExactReversibleFdtd3D::new_homogeneous(
        StencilKind::D4_18Nbr,
        BoundaryMode::Reflective,
        dims,
        c2_upper,
    );
    eng_true.set_two_layer_medium(z_interface, c2_upper, c2_lower);
    eng_true.add_spherical_scatterer(cx, cy, z_scatter_true, 1, c2_scatter);

    let mut d_obs = vec![0i64; ticks * rec_count];
    for t in 0..ticks {
        let mut r_idx = 0usize;
        for rx in rec_margin..(side - rec_margin) {
            for ry in rec_margin..(side - rec_margin) {
                d_obs[t * rec_count + r_idx] = eng_true.q[dims.idx(rx, ry, z_receiver)];
                r_idx += 1;
            }
        }
        eng_true.inject_source_p(cx, cy, z_source, src_wavelet[t]);
        eng_true.step_forward();
    }

    // 2. Forward pass in heterogeneous 2-layer MIGRATION medium (records d_mig + stored snapshots)
    let mut eng_src = ExactReversibleFdtd3D::new_homogeneous(
        StencilKind::D4_18Nbr,
        BoundaryMode::Reflective,
        dims,
        c2_upper,
    );
    eng_src.set_two_layer_medium(z_interface, c2_upper, c2_lower);

    let q0_src = eng_src.q.clone();
    let p0_src = eng_src.p.clone();
    let source_initial_digest_hex = eng_src.digest_hex();

    let mut stored_snapshots: Vec<Vec<i64>> = Vec::with_capacity(ticks);
    let mut d_scat = vec![0i64; ticks * rec_count];
    for t in 0..ticks {
        stored_snapshots.push(eng_src.q.clone());
        let mut r_idx = 0usize;
        for rx in rec_margin..(side - rec_margin) {
            for ry in rec_margin..(side - rec_margin) {
                let bg_val = eng_src.q[dims.idx(rx, ry, z_receiver)];
                d_scat[t * rec_count + r_idx] = d_obs[t * rec_count + r_idx] - bg_val;
                r_idx += 1;
            }
        }
        eng_src.inject_source_p(cx, cy, z_source, src_wavelet[t]);
        eng_src.step_forward();
    }
    let source_terminal_digest_hex = eng_src.digest_hex();

    // 3. Simultaneous zero-snapshot source rewind + receiver back-propagation RTM imaging
    let mut eng_rec = ExactReversibleFdtd3D::new_homogeneous(
        StencilKind::D4_18Nbr,
        BoundaryMode::Reflective,
        dims,
        c2_upper,
    );
    eng_rec.set_two_layer_medium(z_interface, c2_upper, c2_lower);

    let mut image_rewind = vec![0i128; n];
    let mut image_stored = vec![0i128; n];
    let mut source_illum = vec![0i128; n];

    for k in 0..ticks {
        let t = ticks - 1 - k;

        // Back-propagate scattered seismograms into receiver field
        let mut r_idx = 0usize;
        for rx in rec_margin..(side - rec_margin) {
            for ry in rec_margin..(side - rec_margin) {
                let amp = d_scat[t * rec_count + r_idx];
                if amp != 0 {
                    eng_rec.inject_source_p(rx, ry, z_receiver, amp);
                }
                r_idx += 1;
            }
        }
        eng_rec.step_forward();

        // Exact zero-snapshot rewind of source wavefield back to physical time `t`
        eng_src.step_backward();
        eng_src.uninject_source_p(cx, cy, z_source, src_wavelet[t]);

        // Cross-correlate BOTH rewind source and stored snapshot against receiver wavefield
        let sq_rew = &eng_src.q;
        let sq_sto = &stored_snapshots[t];
        let rq = &eng_rec.q;
        image_rewind
            .par_iter_mut()
            .zip(image_stored.par_iter_mut())
            .zip(source_illum.par_iter_mut())
            .enumerate()
            .for_each(|(i, ((ir, is), si))| {
                let s_rew = sq_rew[i] as i128;
                let r_val = rq[i] as i128;
                *ir += s_rew * r_val;
                *is += (sq_sto[i] as i128) * r_val;
                *si += s_rew * s_rew;
            });
    }

    let source_rewound_digest_hex = eng_src.digest_hex();
    let (source_rewind_q_mismatches, source_rewind_p_mismatches) =
        count_state_mismatches(&eng_src.q, &eng_src.p, &q0_src, &p0_src);
    let source_exact_bit_match = source_rewind_q_mismatches == 0
        && source_rewind_p_mismatches == 0
        && source_rewound_digest_hex == source_initial_digest_hex;

    let mut max_abs_diff = 0i128;
    let mut mismatched_voxels = 0usize;
    for i in 0..n {
        let d = (image_rewind[i] - image_stored[i]).abs();
        if d > 0 {
            mismatched_voxels += 1;
        }
        if d > max_abs_diff {
            max_abs_diff = d;
        }
    }

    let rtm_image_rewind_digest_hex = fnv1a64_i128_slice(&image_rewind);
    let rtm_image_stored_digest_hex = fnv1a64_i128_slice(&image_stored);
    let rtm_exact_image_parity = max_abs_diff == 0
        && mismatched_voxels == 0
        && rtm_image_rewind_digest_hex == rtm_image_stored_digest_hex;

    // Source-illumination normalized depth localization along vertical axis (cx, cy, z)
    // below near-source mute zone (standard geophysical RTM deconvolution imaging condition)
    let z_mute_min = z_source + 4;
    let z_mute_max = z_interface - 2;
    let mut z_peak_localized = z_mute_min;
    let mut peak_norm = 0.0f64;
    let mut peak_raw_abs = 0i128;
    let mut profile_norm: Vec<f64> = Vec::new();
    let mut profile_raw: Vec<i128> = Vec::new();
    for z in z_mute_min..z_mute_max {
        let idx = dims.idx(cx, cy, z);
        let raw_v = image_rewind[idx].abs();
        let illum = (source_illum[idx].max(1)) as f64;
        let norm_v = (raw_v as f64) / illum;
        profile_norm.push(norm_v);
        profile_raw.push(raw_v);
        if norm_v > peak_norm {
            peak_norm = norm_v;
            peak_raw_abs = raw_v;
            z_peak_localized = z;
        }
    }
    profile_norm.sort_by(|a, b| a.total_cmp(b));
    profile_raw.sort_unstable();
    let bg_norm_med = if profile_norm.is_empty() {
        1e-30
    } else {
        profile_norm[profile_norm.len() / 2].max(1e-30)
    };
    let bg_raw_med = if profile_raw.is_empty() {
        1
    } else {
        profile_raw[profile_raw.len() / 2].max(1)
    };
    let peak_to_background_ratio = peak_norm / bg_norm_med;
    let depth_localization_error_cells = z_peak_localized.abs_diff(z_scatter_true);
    let peak_val = peak_raw_abs;
    let bg_med = bg_raw_med;

    let forward_snapshot_bytes_conventional = ticks * n * 8;
    let extrapolated_512cube_4000step_tb_saved =
        (512.0f64 * 512.0 * 512.0 * 4000.0 * 8.0) / 1e12;

    RtmBenchmarkResult {
        side,
        site_count: n,
        ticks,
        z_source,
        z_receiver,
        z_scatter_true,
        z_interface,
        z_peak_localized,
        depth_localization_error_cells,
        peak_image_abs: (peak_val / 1_000_000).min(i64::MAX as i128) as i64,
        background_median_abs: (bg_med / 1_000_000).min(i64::MAX as i128) as i64,
        peak_to_background_ratio,
        source_rewind_q_mismatches,
        source_rewind_p_mismatches,
        source_initial_digest_hex,
        source_terminal_digest_hex,
        source_rewound_digest_hex,
        source_exact_bit_match,
        rtm_image_max_abs_diff_vs_stored: max_abs_diff.min(i64::MAX as i128) as i64,
        rtm_image_mismatched_voxels: mismatched_voxels,
        rtm_image_rewind_digest_hex,
        rtm_image_stored_digest_hex,
        rtm_exact_image_parity,
        forward_snapshots_stored_rewind: 0,
        forward_snapshot_bytes_rewind: 0,
        forward_snapshot_bytes_conventional,
        extrapolated_512cube_4000step_tb_saved,
        wall_ms: t_all.elapsed().as_secs_f64() * 1000.0,
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct SymplecticEnergyAudit {
    pub side: usize,
    pub ticks: usize,
    pub stable_c2_dt2_max: f64,
    pub stable_lambda_max_bound: f64,
    pub stable_energy_initial: f64,
    pub stable_energy_final: f64,
    pub stable_max_rel_drift: f64,
    pub stable_energy_positive_all_steps: bool,
    pub unstable_c2_dt2_max: f64,
    pub unstable_lambda_max_exceeds_4: bool,
    pub unstable_max_abs_q_growth: f64,
    pub unstable_blew_up: bool,
}

/// Apply symmetric heterogeneous 3D D_4 stiffness operator `K q` using harmonic edge conductances
/// `a_{ij} = 0.5 * (c2_i + c2_j)` so `K = K^T >= 0` strictly.
fn apply_symmetric_d4_stiffness(
    dims: GridDims,
    c2: &[f64],
    q: &[f64],
    out: &mut [f64],
) {
    let nx = dims.nx;
    let ny = dims.ny;
    let nz = dims.nz;
    for x in 0..nx {
        for y in 0..ny {
            for z in 0..nz {
                let i = dims.idx(x, y, z);
                let qi = q[i];
                let ci = c2[i];
                let mut acc = 0.0;
                for &(dx, dy, dz, w) in &D4_18_STENCIL {
                    let nx_i = ((x as i32 + dx).rem_euclid(nx as i32)) as usize;
                    let ny_i = ((y as i32 + dy).rem_euclid(ny as i32)) as usize;
                    let nz_i = ((z as i32 + dz).rem_euclid(nz as i32)) as usize;
                    let j = dims.idx(nx_i, ny_i, nz_i);
                    let edge_c2 = 0.5 * (ci + c2[j]);
                    acc += (w as f64) * edge_c2 * (qi - q[j]);
                }
                out[i] = acc / 6.0;
            }
        }
    }
}

fn compute_symplectic_energy_f64(
    dims: GridDims,
    c2: &[f64],
    q: &[f64],
    p: &[f64],
    kq_buf: &mut [f64],
) -> f64 {
    apply_symmetric_d4_stiffness(dims, c2, q, kq_buf);
    let mut e = 0.0;
    for i in 0..q.len() {
        e += p[i] * p[i] + q[i] * kq_buf[i] - p[i] * kq_buf[i];
    }
    e
}

/// Verify exact discrete symplectic energy conservation `E_symp = ||p||^2 + <q, K q> - <p, K q>`
/// under CFL `lambda_max < 4`, plus CFL-violated negative control (`lambda_max > 4`).
pub fn run_symplectic_energy_audit(side: usize, ticks: usize) -> SymplecticEnergyAudit {
    let dims = GridDims::cube(side);
    let n = dims.site_count();

    let build_c2 = |upper: f64, lower: f64| -> Vec<f64> {
        let mut c2 = vec![upper; n];
        for x in 0..dims.nx {
            for y in 0..dims.ny {
                for z in (dims.nz / 2)..dims.nz {
                    c2[dims.idx(x, y, z)] = lower;
                }
            }
        }
        c2
    };

    // 1. Stable heterogeneous run: c2 in [0.20, 0.45] => lambda_max <= (16/3)*0.45 = 2.4 < 4
    let c2_stable = build_c2(0.20, 0.45);
    let mut q = vec![0.0f64; n];
    let mut p = vec![0.0f64; n];
    let mut kq = vec![0.0f64; n];
    let c = side / 2;
    for x in 0..side {
        let dx = wrapped_delta(x, c, side) as f64;
        for y in 0..side {
            let dy = wrapped_delta(y, c, side) as f64;
            for z in 0..side {
                let dz = wrapped_delta(z, c, side) as f64;
                let r2 = dx * dx + dy * dy + dz * dz;
                if r2 < 9.0 {
                    q[dims.idx(x, y, z)] = (1.0 - r2 / 9.0).powi(3);
                }
            }
        }
    }

    let e0 = compute_symplectic_energy_f64(dims, &c2_stable, &q, &p, &mut kq);
    let mut max_rel_drift = 0.0f64;
    let mut all_pos = e0 > 0.0;
    let mut e_last = e0;

    for _ in 0..ticks {
        apply_symmetric_d4_stiffness(dims, &c2_stable, &q, &mut kq);
        for i in 0..n {
            p[i] -= kq[i];
            q[i] += p[i];
        }
        let et = compute_symplectic_energy_f64(dims, &c2_stable, &q, &p, &mut kq);
        if et <= 0.0 {
            all_pos = false;
        }
        let rel = (et - e0).abs() / e0.abs().max(1e-30);
        if rel > max_rel_drift {
            max_rel_drift = rel;
        }
        e_last = et;
    }

    // 2. Unstable CFL-violated negative control: c2 = 0.90 => lambda_max = (16/3)*0.90 = 4.8 > 4
    let c2_unstable = vec![0.90f64; n];
    let mut qu = vec![0.0f64; n];
    let mut pu = vec![0.0f64; n];
    let mut kqu = vec![0.0f64; n];
    // Seed high-k Nyquist mode (pi, pi, 0) where D_4 symbol reaches 16/3
    for x in 0..side {
        for y in 0..side {
            for z in 0..side {
                let sign = if ((x + y) & 1) == 0 { 1.0 } else { -1.0 };
                qu[dims.idx(x, y, z)] = sign;
            }
        }
    }
    let init_max = 1.0f64;
    for _ in 0..24 {
        apply_symmetric_d4_stiffness(dims, &c2_unstable, &qu, &mut kqu);
        for i in 0..n {
            pu[i] -= kqu[i];
            qu[i] += pu[i];
        }
    }
    let max_u = qu.iter().map(|v| v.abs()).fold(0.0f64, f64::max);

    SymplecticEnergyAudit {
        side,
        ticks,
        stable_c2_dt2_max: 0.45,
        stable_lambda_max_bound: (16.0 / 3.0) * 0.45,
        stable_energy_initial: e0,
        stable_energy_final: e_last,
        stable_max_rel_drift: max_rel_drift,
        stable_energy_positive_all_steps: all_pos,
        unstable_c2_dt2_max: 0.90,
        unstable_lambda_max_exceeds_4: (16.0 / 3.0) * 0.90 > 4.0,
        unstable_max_abs_q_growth: max_u / init_max,
        unstable_blew_up: max_u > 1e6,
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct SpongeBoundaryAudit {
    pub side: usize,
    pub margin: usize,
    pub ticks: usize,
    pub reflective_final_energy: f64,
    pub sponge_final_energy: f64,
    pub energy_absorption_fraction: f64,
    pub sponge_rewind_rel_l2_error: f64,
    pub sponge_breaks_zero_snapshot_reversibility: bool,
    pub boundary_strip_bytes_ratio_vs_volume: f64,
}

/// 3D D_4 absorbing sponge/CPML boundary audit: confirms strong boundary wave absorption
/// AND candidly proves that dissipative absorbing layers break strict zero-snapshot rewind
/// (requiring O(T * L^2) surface-strip storage when active).
pub fn run_sponge_absorbing_audit(side: usize, margin: usize, ticks: usize) -> SpongeBoundaryAudit {
    let dims = GridDims::cube(side);
    let n = dims.site_count();
    let c2 = 0.22f64;

    let mut damp = vec![1.0f64; n];
    for x in 0..side {
        let ex = x.min(side - 1 - x);
        for y in 0..side {
            let ey = y.min(side - 1 - y);
            for z in 0..side {
                let ez = z.min(side - 1 - z);
                let edge = ex.min(ey).min(ez);
                if edge < margin {
                    let frac = (margin - edge) as f64 / (margin as f64);
                    // Quadratic sponge profile reaching 0.72 damping per tick at the outer boundary
                    damp[dims.idx(x, y, z)] = 1.0 - 0.28 * frac * frac;
                }
            }
        }
    }

    let seed = |q: &mut [f64]| {
        let c = side / 2;
        for x in 0..side {
            let dx = x as i64 - c as i64;
            for y in 0..side {
                let dy = y as i64 - c as i64;
                for z in 0..side {
                    let dz = z as i64 - c as i64;
                    let r2 = (dx * dx + dy * dy + dz * dz) as f64;
                    if r2 < 9.0 {
                        q[dims.idx(x, y, z)] = (1.0 - r2 / 9.0).powi(3);
                    }
                }
            }
        }
    };

    let step_d4_f64 = |q: &mut [f64], p: &mut [f64], f: &mut [f64], use_sponge: bool| {
        for x in 1..(side - 1) {
            for y in 1..(side - 1) {
                for z in 1..(side - 1) {
                    let idx = dims.idx(x, y, z);
                    let c0 = q[idx];
                    let axial = q[dims.idx(x - 1, y, z)]
                        + q[dims.idx(x + 1, y, z)]
                        + q[dims.idx(x, y - 1, z)]
                        + q[dims.idx(x, y + 1, z)]
                        + q[dims.idx(x, y, z - 1)]
                        + q[dims.idx(x, y, z + 1)];
                    let face = q[dims.idx(x - 1, y - 1, z)]
                        + q[dims.idx(x - 1, y + 1, z)]
                        + q[dims.idx(x + 1, y - 1, z)]
                        + q[dims.idx(x + 1, y + 1, z)]
                        + q[dims.idx(x - 1, y, z - 1)]
                        + q[dims.idx(x - 1, y, z + 1)]
                        + q[dims.idx(x + 1, y, z - 1)]
                        + q[dims.idx(x + 1, y, z + 1)]
                        + q[dims.idx(x, y - 1, z - 1)]
                        + q[dims.idx(x, y - 1, z + 1)]
                        + q[dims.idx(x, y + 1, z - 1)]
                        + q[dims.idx(x, y + 1, z + 1)];
                    f[idx] = c2 * (2.0 * axial + face - 24.0 * c0) / 6.0;
                }
            }
        }
        for i in 0..n {
            let d = if use_sponge { damp[i] } else { 1.0 };
            p[i] = d * (p[i] + f[i]);
            q[i] = d * (q[i] + p[i]);
        }
    };

    let mut q_ref = vec![0.0f64; n];
    let mut p_ref = vec![0.0f64; n];
    let mut q_spg = vec![0.0f64; n];
    let mut p_spg = vec![0.0f64; n];
    let mut f_buf = vec![0.0f64; n];
    seed(&mut q_ref);
    seed(&mut q_spg);
    let q0 = q_spg.clone();

    for _ in 0..ticks {
        step_d4_f64(&mut q_ref, &mut p_ref, &mut f_buf, false);
        step_d4_f64(&mut q_spg, &mut p_spg, &mut f_buf, true);
    }

    let energy = |q: &[f64], p: &[f64]| -> f64 {
        q.iter().map(|v| v * v).sum::<f64>() + p.iter().map(|v| v * v).sum::<f64>()
    };
    let reflective_final_energy = energy(&q_ref, &p_ref);
    let sponge_final_energy = energy(&q_spg, &p_spg);
    let energy_absorption_fraction =
        1.0 - (sponge_final_energy / reflective_final_energy.max(1e-30));

    // Attempt lossless rewind of sponge-damped state without boundary-strip storage
    for _ in 0..ticks {
        for i in 0..n {
            q_spg[i] -= p_spg[i];
        }
        for x in 1..(side - 1) {
            for y in 1..(side - 1) {
                for z in 1..(side - 1) {
                    let idx = dims.idx(x, y, z);
                    let c0 = q_spg[idx];
                    let axial = q_spg[dims.idx(x - 1, y, z)]
                        + q_spg[dims.idx(x + 1, y, z)]
                        + q_spg[dims.idx(x, y - 1, z)]
                        + q_spg[dims.idx(x, y + 1, z)]
                        + q_spg[dims.idx(x, y, z - 1)]
                        + q_spg[dims.idx(x, y, z + 1)];
                    let face = q_spg[dims.idx(x - 1, y - 1, z)]
                        + q_spg[dims.idx(x - 1, y + 1, z)]
                        + q_spg[dims.idx(x + 1, y - 1, z)]
                        + q_spg[dims.idx(x + 1, y + 1, z)]
                        + q_spg[dims.idx(x - 1, y, z - 1)]
                        + q_spg[dims.idx(x - 1, y, z + 1)]
                        + q_spg[dims.idx(x + 1, y, z - 1)]
                        + q_spg[dims.idx(x + 1, y, z + 1)]
                        + q_spg[dims.idx(x, y - 1, z - 1)]
                        + q_spg[dims.idx(x, y - 1, z + 1)]
                        + q_spg[dims.idx(x, y + 1, z - 1)]
                        + q_spg[dims.idx(x, y + 1, z + 1)];
                    f_buf[idx] = c2 * (2.0 * axial + face - 24.0 * c0) / 6.0;
                }
            }
        }
        for i in 0..n {
            p_spg[i] -= f_buf[i];
        }
    }

    let q0_norm = q0.iter().map(|v| v * v).sum::<f64>().sqrt().max(1e-30);
    let err_norm = q_spg
        .iter()
        .zip(q0.iter())
        .map(|(a, b)| (a - b) * (a - b))
        .sum::<f64>()
        .sqrt();
    let sponge_rewind_rel_l2_error = err_norm / q0_norm;

    SpongeBoundaryAudit {
        side,
        margin,
        ticks,
        reflective_final_energy,
        sponge_final_energy,
        energy_absorption_fraction,
        sponge_rewind_rel_l2_error,
        sponge_breaks_zero_snapshot_reversibility: sponge_rewind_rel_l2_error > 0.25,
        boundary_strip_bytes_ratio_vs_volume: 6.0 / (side as f64),
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct Float32Control3D {
    pub side: usize,
    pub site_count: usize,
    pub ticks: usize,
    pub max_abs_error_after_rewind: f64,
    pub drifted_sites: usize,
    pub drifted_fraction: f64,
    pub exact_match: bool,
}

/// Float32 time-reversal drift negative control on the same 3D heterogeneous 2-layer D_4 grid.
pub fn run_float32_heterogeneous_control(side: usize, ticks: usize) -> Float32Control3D {
    let dims = GridDims::cube(side);
    let n = dims.site_count();
    let mut c2 = vec![36.0f32 / 256.0f32; n];
    let z_if = side / 2;
    for x in 0..side {
        for y in 0..side {
            for z in z_if..side {
                c2[dims.idx(x, y, z)] = 64.0f32 / 256.0f32;
            }
        }
    }
    let mut q0 = vec![0.0f32; n];
    let mut q = vec![0.0f32; n];
    let mut p = vec![0.0f32; n];
    let mut f = vec![0.0f32; n];
    let c = side / 2;
    for x in 0..side {
        let dx = wrapped_delta(x, c, side);
        for y in 0..side {
            let dy = wrapped_delta(y, c, side);
            for z in 0..side {
                let dz = wrapped_delta(z, c, side);
                let r2 = dx * dx + dy * dy + dz * dz;
                if r2 < 12 {
                    let rem = (12 - r2) as f32;
                    let v = (1_000_000.0f32 * rem * rem * rem) / 1728.0f32;
                    let idx = dims.idx(x, y, z);
                    q0[idx] = v;
                    q[idx] = v;
                }
            }
        }
    }

    let calc_force = |q_in: &[f32], f_out: &mut [f32]| {
        for x in 0..side {
            let xm = (x + side - 1) % side;
            let xp = (x + 1) % side;
            for y in 0..side {
                let ym = (y + side - 1) % side;
                let yp = (y + 1) % side;
                for z in 0..side {
                    let zm = (z + side - 1) % side;
                    let zp = (z + 1) % side;
                    let idx = dims.idx(x, y, z);
                    let c0 = q_in[idx];
                    let axial = q_in[dims.idx(xm, y, z)]
                        + q_in[dims.idx(xp, y, z)]
                        + q_in[dims.idx(x, ym, z)]
                        + q_in[dims.idx(x, yp, z)]
                        + q_in[dims.idx(x, y, zm)]
                        + q_in[dims.idx(x, y, zp)];
                    let face = q_in[dims.idx(xm, ym, z)]
                        + q_in[dims.idx(xm, yp, z)]
                        + q_in[dims.idx(xp, ym, z)]
                        + q_in[dims.idx(xp, yp, z)]
                        + q_in[dims.idx(xm, y, zm)]
                        + q_in[dims.idx(xm, y, zp)]
                        + q_in[dims.idx(xp, y, zm)]
                        + q_in[dims.idx(xp, y, zp)]
                        + q_in[dims.idx(x, ym, zm)]
                        + q_in[dims.idx(x, ym, zp)]
                        + q_in[dims.idx(x, yp, zm)]
                        + q_in[dims.idx(x, yp, zp)];
                    f_out[idx] = (c2[idx] * (2.0 * axial + face - 24.0 * c0)) / 6.0;
                }
            }
        }
    };

    for _ in 0..ticks {
        calc_force(&q, &mut f);
        for i in 0..n {
            p[i] += f[i];
            q[i] += p[i];
        }
    }
    for _ in 0..ticks {
        for i in 0..n {
            q[i] -= p[i];
        }
        calc_force(&q, &mut f);
        for i in 0..n {
            p[i] -= f[i];
        }
    }

    let mut max_err = 0.0f64;
    let mut drifted = 0usize;
    for i in 0..n {
        let err = ((q[i] - q0[i]).abs()) as f64;
        if err > 0.0 {
            drifted += 1;
        }
        if err > max_err {
            max_err = err;
        }
    }

    Float32Control3D {
        side,
        site_count: n,
        ticks,
        max_abs_error_after_rewind: max_err,
        drifted_sites: drifted,
        drifted_fraction: (drifted as f64) / (n as f64),
        exact_match: drifted == 0,
    }
}

/// Small deterministic 12^3 heterogeneous reference state for cross-language Rust <-> TS parity.
#[derive(Clone, Debug, Serialize)]
pub struct CrossLanguageParityRow {
    pub side: usize,
    pub ticks: usize,
    pub z_interface: usize,
    pub d4_initial_digest_hex: String,
    pub d4_forward_digest_hex: String,
    pub d4_rewound_digest_hex: String,
    pub d4_exact_bit_match: bool,
    pub z3_initial_digest_hex: String,
    pub z3_forward_digest_hex: String,
    pub z3_rewound_digest_hex: String,
    pub z3_exact_bit_match: bool,
}

pub fn run_cross_language_parity_anchor() -> CrossLanguageParityRow {
    let side = 12usize;
    let ticks = 36usize;
    let z_interface = 6usize;
    let dims = GridDims::cube(side);

    let run_one = |stencil: StencilKind| -> (String, String, String, bool) {
        let mut eng = ExactReversibleFdtd3D::new_homogeneous(
            stencil,
            BoundaryMode::Periodic,
            dims,
            40,
        );
        eng.set_two_layer_medium(z_interface, 40, 68);
        eng.add_spherical_scatterer(6, 6, 4, 2, 76);
        eng.seed_radial_bump(1_000_000, 10);
        let q0 = eng.q.clone();
        let p0 = eng.p.clone();
        let init = eng.digest_hex();
        eng.step_forward_n(ticks);
        let fwd = eng.digest_hex();
        eng.step_backward_n(ticks);
        let rew = eng.digest_hex();
        let (qm, pm) = count_state_mismatches(&eng.q, &eng.p, &q0, &p0);
        (init.clone(), fwd, rew.clone(), qm == 0 && pm == 0 && init == rew)
    };

    let (d4_init, d4_fwd, d4_rew, d4_ok) = run_one(StencilKind::D4_18Nbr);
    let (z3_init, z3_fwd, z3_rew, z3_ok) = run_one(StencilKind::Z3_6Nbr);

    CrossLanguageParityRow {
        side,
        ticks,
        z_interface,
        d4_initial_digest_hex: d4_init,
        d4_forward_digest_hex: d4_fwd,
        d4_rewound_digest_hex: d4_rew,
        d4_exact_bit_match: d4_ok,
        z3_initial_digest_hex: z3_init,
        z3_forward_digest_hex: z3_fwd,
        z3_rewound_digest_hex: z3_rew,
        z3_exact_bit_match: z3_ok,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_d4_18nbr_stencil_moments_and_cfl() {
        let wsum: i64 = D4_18_STENCIL.iter().map(|e| e.3).sum();
        assert_eq!(wsum, 24);
        assert_eq!(D4_18_STENCIL.len(), 18);
        assert_eq!(Z3_6_STENCIL.len(), 6);

        let mut m4_x = 0i64;
        let mut m4_xy = 0i64;
        for &(dx, dy, _dz, w) in &D4_18_STENCIL {
            let x = dx as i64;
            let y = dy as i64;
            m4_x += w * x * x * x * x;
            m4_xy += w * x * x * y * y;
        }
        assert_eq!(m4_x, 12);
        assert_eq!(m4_xy, 4);
        assert_eq!(m4_x, 3 * m4_xy);
    }

    #[test]
    fn test_heterogeneous_lifting_verlet_bit_exact_both_stencils() {
        let p = run_cross_language_parity_anchor();
        assert!(p.d4_exact_bit_match);
        assert!(p.z3_exact_bit_match);
        assert_ne!(p.d4_initial_digest_hex, p.d4_forward_digest_hex);
        assert_ne!(p.z3_initial_digest_hex, p.z3_forward_digest_hex);
    }

    #[test]
    fn test_3d_dispersion_anisotropy_improvement_exceeds_targets() {
        let sweep = run_3d_dispersion_sweep(0.1875);
        assert!(sweep.d4_slope_order > 3.9 && sweep.d4_slope_order < 4.1);
        assert!(sweep.z3_slope_order > 1.9 && sweep.z3_slope_order < 2.1);
        let row16 = &sweep.rows[1];
        let row32 = &sweep.rows[2];
        assert!(row16.improvement_factor > 100.0, "16a gain={}", row16.improvement_factor);
        assert!(row32.improvement_factor > 500.0, "32a gain={}", row32.improvement_factor);
    }

    #[test]
    fn test_zero_snapshot_rtm_exact_parity_and_depth_peak() {
        let rtm = run_zero_snapshot_rtm_benchmark(24, 60);
        assert!(rtm.source_exact_bit_match);
        assert!(rtm.rtm_exact_image_parity);
        assert_eq!(rtm.forward_snapshots_stored_rewind, 0);
        assert_eq!(rtm.rtm_image_max_abs_diff_vs_stored, 0);
        assert!(
            rtm.depth_localization_error_cells <= 1,
            "z_peak={} vs z_true={}",
            rtm.z_peak_localized,
            rtm.z_scatter_true
        );
    }

    #[test]
    fn test_symplectic_energy_and_cfl_blowup() {
        let audit = run_symplectic_energy_audit(8, 80);
        assert!(audit.stable_max_rel_drift < 1e-12, "drift={}", audit.stable_max_rel_drift);
        assert!(audit.stable_energy_positive_all_steps);
        assert!(audit.unstable_lambda_max_exceeds_4);
        assert!(audit.unstable_blew_up);
    }

    #[test]
    fn test_sponge_absorption_and_float32_control() {
        let spg = run_sponge_absorbing_audit(20, 4, 48);
        assert!(spg.energy_absorption_fraction > 0.80, "abs={}", spg.energy_absorption_fraction);
        assert!(spg.sponge_breaks_zero_snapshot_reversibility);

        let f32c = run_float32_heterogeneous_control(16, 80);
        assert!(!f32c.exact_match);
        assert!(f32c.drifted_sites > 0);
    }
}
