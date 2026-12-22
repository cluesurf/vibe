#![forbid(unsafe_code)]
#![deny(warnings)]

// Zero-Momentum 0++ Time-Slice Glueball Correlator Reflection-Positive Hankel SDP &
// Strictly-Simple 2-Cycle-Free Large-Volume (V_lat = 81) Admissible |6Y| = 6 Neuberger Overlap
// and Luscher Curvature Scaling Audit (4D D_4 vs Z^4).
//
// Strictly deterministic, pure safe Rust:
//   - Zero ambient RNG, zero wall-clock timestamps in outputs, zero silent clamp sentinels.
//   - Part 1: True zero-momentum spatial-summed 0++ time-slice operator O_{0++}(t) on strictly-simple
//     [8, 4, 4, 4] D_4 (256 sites, 8,192 triangles, 0 self-loops, 0 2-cycles, 0 straddling triangles
//     on x_0 = 0 and x_0 = T/2 = 4) for SU(2) and SU(3) MC across the crossover (both raw and
//     strictly intra-slice APE-smeared channels), 3x3 H_0 Hankel H^(0) and 2x2 shifted H^(1)
//     eigenvalue audits, paired live-MC broken-time-slice non-RP negative controls, and exact
//     BigRational LDL^T dual SDP certificates coupling W(F_4) Schwinger-Dyson equations, 3x3 H_0
//     Hankel PSD, and exact vertex-disjoint perfect-matching independent-set Schur contractions.
//   - Part 2: Strictly-simple 2-cycle-free isotropic V_lat = 81 D_4/(3 D_4) vs matched-volume
//     2-cycle-free Z^4/(3 Z^4) compared directly against V_lat = 32 (with 2-cycles) under exact
//     U(1) Landau gauge fixing and hard-wall |6Y| = 6 admissibility, with dual-method overlap
//     verification (Hermitian eigendecomposition vs polar iteration, LU vs QR) and multi-loop
//     frame-independent Luscher gauge-variation curvature (F_L) and curved Berry holonomy scaling.

use base::d4::{d4_pos_roots_12, dot4_i32 as dot4};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use faer::{Mat, Side};
use nalgebra::{DMatrix, DVector};
use num_bigint::BigInt;
use num_complex::Complex64;
use num_rational::BigRational;
use num_traits::{Signed, ToPrimitive, Zero};
use rayon::prelude::*;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::sync::OnceLock;

type C64 = Complex64;

const OVERLAP_MASS_M0: f64 = 1.0;
const OVERLAP_WILSON_R: f64 = 1.0;
const OVERLAP_HW_GAP_FLOOR: f64 = 1e-8;
const OVERLAP_FRAME_FLOOR: f64 = 1e-8;

#[derive(Parser, Debug)]
#[command(name = "zero-momentum-glueball-sdp-large-vol-overlap-rust")]
struct CliArguments {
    /// Execution mode (--mode full or --mode smoke)
    #[arg(long, default_value = "full")]
    mode: String,
    /// Optional deterministic JSON output path
    #[arg(long, alias = "out")]
    output: Option<PathBuf>,
}

// ================================================================================================
// SECTION 1: EXACT ARBITRARY-PRECISION RATIONAL ARITHMETIC & DETERMINISTIC PRNG
// ================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigRat(BigRational);

impl BigRat {
    fn zero() -> Self {
        Self(BigRational::zero())
    }

    fn from_i128(n: i128, d: i128) -> Self {
        assert!(d != 0, "BigRat zero denominator");
        Self(BigRational::new(BigInt::from(n), BigInt::from(d)))
    }

    fn from_int(n: i128) -> Self {
        Self(BigRational::from_integer(BigInt::from(n)))
    }

    fn is_zero(&self) -> bool {
        self.0.is_zero()
    }

    fn is_pos(&self) -> bool {
        self.0.is_positive()
    }

    fn neg(&self) -> Self {
        Self(-&self.0)
    }

    fn add(&self, other: &Self) -> Self {
        Self(&self.0 + &other.0)
    }

    fn sub(&self, other: &Self) -> Self {
        Self(&self.0 - &other.0)
    }

    fn mul(&self, other: &Self) -> Self {
        Self(&self.0 * &other.0)
    }

    fn div(&self, other: &Self) -> Self {
        assert!(!other.is_zero(), "BigRat division by zero");
        Self(&self.0 / &other.0)
    }

    fn to_f64(&self) -> f64 {
        self.0.to_f64().unwrap_or_else(|| {
            let b_num = self.0.numer().bits() as i32;
            let b_den = self.0.denom().bits() as i32;
            let shift = (b_num.max(b_den) - 900).max(0) as u32;
            let n = (self.0.numer() >> shift).to_f64().unwrap_or(0.0);
            let d = (self.0.denom() >> shift).to_f64().unwrap_or(1.0);
            n / d
        })
    }

    fn to_num_den_strings(&self) -> (String, String) {
        (self.0.numer().to_string(), self.0.denom().to_string())
    }
}

fn exact_rational_ldlt_verify(
    m: &[Vec<BigRat>],
) -> Result<(Vec<Vec<BigRat>>, Vec<BigRat>), String> {
    let n = m.len();
    let mut l = vec![vec![BigRat::zero(); n]; n];
    let mut d = vec![BigRat::zero(); n];
    for i in 0..n {
        l[i][i] = BigRat::from_int(1);
    }
    for j in 0..n {
        let mut sum = m[j][j].clone();
        for k in 0..j {
            let term = l[j][k].mul(&l[j][k]).mul(&d[k]);
            sum = sum.sub(&term);
        }
        if !sum.is_pos() {
            return Err(format!("Non-positive pivot at index {j}: {}", sum.to_f64()));
        }
        d[j] = sum;
        for i in (j + 1)..n {
            let mut s = m[i][j].clone();
            for k in 0..j {
                let term = l[i][k].mul(&l[j][k]).mul(&d[k]);
                s = s.sub(&term);
            }
            l[i][j] = s.div(&d[j]);
        }
    }
    for i in 0..n {
        for j in 0..n {
            let mut acc = BigRat::zero();
            for k in 0..=i.min(j) {
                acc = acc.add(&l[i][k].mul(&d[k]).mul(&l[j][k]));
            }
            if acc != m[i][j] {
                return Err(format!("Exact LDL^T mismatch at ({i},{j})"));
            }
        }
    }
    Ok((l, d))
}

#[derive(Clone, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_open_unit(&mut self) -> f64 {
        (((self.next_u64() >> 11) as f64) + 0.5) * (1.0 / 9_007_199_254_740_992.0)
    }

    #[inline]
    fn next_standard_normal(&mut self) -> f64 {
        let u1 = self.next_open_unit();
        let u2 = self.next_open_unit();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }
}

// ================================================================================================
// SECTION 2: D4 ROOT SYSTEM, H_0 TIME-SLICE GEOMETRY, MATCHING PACKING & TORUS 2-CYCLE AUDIT
// ================================================================================================

fn d4_roots() -> &'static [[i32; 4]; 24] {
    static ROOTS: OnceLock<[[i32; 4]; 24]> = OnceLock::new();
    ROOTS.get_or_init(|| {
        let mut pos = d4_pos_roots_12();
        for pair in pos.chunks_exact_mut(2) {
            pair.swap(0, 1);
        }
        let mut out = [[0i32; 4]; 24];
        for (i, &r) in pos.iter().enumerate() {
            out[i] = r;
            out[i + 12] = [-r[0], -r[1], -r[2], -r[3]];
        }
        out
    })
}

fn d4_positive_roots() -> [[i32; 4]; 12] {
    let mut out = [[0i32; 4]; 12];
    let roots = d4_roots();
    out.copy_from_slice(&roots[0..12]);
    out
}

fn find_d4_root(v: [i32; 4]) -> Option<usize> {
    d4_roots().iter().position(|&r| r == v)
}

#[derive(Clone, Debug, Serialize)]
struct TorusTopologyAuditJson {
    name: String,
    lattice_family: String,
    volume_sites: usize,
    degree_directed: usize,
    distinct_neighbors_per_site_min: usize,
    distinct_neighbors_per_site_max: usize,
    self_loops_total: usize,
    two_cycle_collisions_total: usize,
    strictly_simple_2cycle_free: bool,
    shortest_cycle_length: usize,
    plaquette_count: usize,
}

#[derive(Clone, Debug, Serialize)]
struct GeometryAuditJson {
    root_count: usize,
    mc_lattice_dims: [usize; 4],
    mc_sites: usize,
    mc_triangles: usize,
    mc_self_loops: usize,
    mc_two_cycles: usize,
    mc_spatial_triangles_per_slice: usize,
    mc_straddling_triangles_t0: usize,
    mc_straddling_triangles_t_half: usize,
    mc_matching_independent_links: usize,
    mc_matching_shared_vertices: usize,
    mc_matching_shared_triangles_4d: usize,
    mc_matching_packing_fraction_num: usize,
    mc_matching_packing_fraction_den: usize,
    spatial_staple_gram_coeffs_w4a_w4b_w4r: [usize; 3],
    torus_audits: Vec<TorusTopologyAuditJson>,
    sm16_anomaly_linear: i32,
    sm16_anomaly_cubic: i32,
    anom14_anomaly_linear: i32,
    anom14_anomaly_cubic: i32,
}

fn audit_spatial_staple_gram() -> [usize; 3] {
    // Fix spatial link r0 = (0, 1, 1, 0) in x_0 = 0 and inspect its 4 spatial triangle staples.
    let r0 = [0i32, 1, 1, 0];
    let roots = d4_roots();
    let mut apices: Vec<[i32; 4]> = Vec::new();
    for &s in roots {
        if s[0] == 0 && dot4(r0, s) == 1 {
            apices.push(s);
        }
    }
    assert_eq!(apices.len(), 4, "Spatial link must belong to exactly 4 spatial triangles");
    let mut c_w4a = 0usize;
    let mut c_w4b = 0usize;
    let mut c_w4r = 0usize;
    for i in 0..apices.len() {
        for j in 0..apices.len() {
            if i == j {
                continue;
            }
            let dp = dot4(apices[i], apices[j]);
            match dp {
                1 => c_w4a += 1,
                0 => c_w4b += 1,
                -1 => c_w4r += 1,
                _ => panic!("Unexpected spatial apex dot product: {dp}"),
            }
        }
    }
    assert_eq!([c_w4a, c_w4b, c_w4r], [4, 4, 4]);
    [c_w4a, c_w4b, c_w4r]
}

// ================================================================================================
// SECTION 3: SELF-CONTAINED PRIMAL-DUAL HRVW SDP SOLVER & EXACT RATIONAL LDL^T CERTIFICATES
// ================================================================================================

#[derive(Clone, Debug)]
struct SymMat {
    n: usize,
    a: Vec<f64>,
}

impl SymMat {
    fn zeros(n: usize) -> Self {
        Self { n, a: vec![0.0; n * n] }
    }

    fn identity(n: usize) -> Self {
        let mut out = Self::zeros(n);
        for i in 0..n {
            out.a[i * n + i] = 1.0;
        }
        out
    }

    #[inline]
    fn get(&self, i: usize, j: usize) -> f64 {
        self.a[i * self.n + j]
    }

    #[inline]
    fn set(&mut self, i: usize, j: usize, v: f64) {
        self.a[i * self.n + j] = v;
        self.a[j * self.n + i] = v;
    }

    fn inner(&self, other: &Self) -> f64 {
        self.a.iter().zip(other.a.iter()).map(|(x, y)| x * y).sum()
    }

    fn cholesky(&self) -> Option<Vec<f64>> {
        let n = self.n;
        let mut l = vec![0.0; n * n];
        for i in 0..n {
            for j in 0..=i {
                let mut sum = self.get(i, j);
                for k in 0..j {
                    sum -= l[i * n + k] * l[j * n + k];
                }
                if i == j {
                    if sum <= 1e-15 || !sum.is_finite() {
                        return None;
                    }
                    l[i * n + j] = sum.sqrt();
                } else {
                    l[i * n + j] = sum / l[j * n + j];
                }
            }
        }
        Some(l)
    }

    fn is_pd(&self) -> bool {
        self.cholesky().is_some()
    }

    fn invert_pd(&self) -> Option<Self> {
        let n = self.n;
        let l = self.cholesky()?;
        let mut inv = vec![0.0; n * n];
        for col in 0..n {
            let mut y = vec![0.0; n];
            for i in 0..n {
                let mut s = if i == col { 1.0 } else { 0.0 };
                for k in 0..i {
                    s -= l[i * n + k] * y[k];
                }
                y[i] = s / l[i * n + i];
            }
            let mut x = vec![0.0; n];
            for i in (0..n).rev() {
                let mut s = y[i];
                for k in (i + 1)..n {
                    s -= l[k * n + i] * x[k];
                }
                x[i] = s / l[i * n + i];
            }
            for i in 0..n {
                inv[i * n + col] = x[i];
            }
        }
        let mut out = Self::zeros(n);
        for i in 0..n {
            for j in i..n {
                out.set(i, j, 0.5 * (inv[i * n + j] + inv[j * n + i]));
            }
        }
        Some(out)
    }

    fn ldlt_with_lift(&self, min_pivot: f64) -> (Vec<Vec<f64>>, Vec<f64>) {
        let n = self.n;
        let mut lift = 0.0f64;
        loop {
            let mut m = self.clone();
            if lift > 0.0 {
                for i in 0..n {
                    m.a[i * n + i] += lift;
                }
            }
            let mut l = vec![vec![0.0; n]; n];
            let mut d = vec![0.0; n];
            let mut ok = true;
            for i in 0..n {
                l[i][i] = 1.0;
            }
            for j in 0..n {
                let mut s = m.get(j, j);
                for k in 0..j {
                    s -= l[j][k] * l[j][k] * d[k];
                }
                if s <= min_pivot || !s.is_finite() {
                    ok = false;
                    break;
                }
                d[j] = s;
                for i in (j + 1)..n {
                    let mut v = m.get(i, j);
                    for k in 0..j {
                        v -= l[i][k] * l[j][k] * d[k];
                    }
                    l[i][j] = v / d[j];
                }
            }
            if ok {
                return (l, d);
            }
            lift = if lift == 0.0 { min_pivot * 4.0 } else { lift * 4.0 };
        }
    }
}

fn real_sym_eigs_sorted(m: &[Vec<f64>]) -> Vec<f64> {
    let n = m.len();
    let mat = DMatrix::from_fn(n, n, |r, c| 0.5 * (m[r][c] + m[c][r]));
    let mut vals: Vec<f64> = mat.symmetric_eigen().eigenvalues.iter().copied().collect();
    vals.sort_by(|a, b| a.total_cmp(b));
    vals
}

fn mat_mul_raw(n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut c = vec![0.0; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                c[i * n + j] += aik * b[k * n + j];
            }
        }
    }
    c
}

fn solve_linear_system(m: Vec<Vec<f64>>, rhs: Vec<f64>) -> Option<Vec<f64>> {
    let n = rhs.len();
    let mat = DMatrix::from_fn(n, n, |r, c| m[r][c]);
    let b = DVector::from_vec(rhs);
    let sol = mat.lu().solve(&b)?;
    let out: Vec<f64> = sol.iter().copied().collect();
    if out.iter().all(|v| v.is_finite()) { Some(out) } else { None }
}

fn empty_rat_mat(dim: usize) -> Vec<Vec<BigRat>> {
    vec![vec![BigRat::zero(); dim]; dim]
}

fn set_sym_rat(m: &mut [Vec<BigRat>], i: usize, j: usize, v: BigRat) {
    m[i][j] = v.clone();
    m[j][i] = v;
}

#[derive(Clone, Debug)]
struct SdpBlock {
    name: String,
    dim: usize,
    f0_rat: Vec<Vec<BigRat>>,
    fi_rat: Vec<Vec<Vec<BigRat>>>,
    f0: SymMat,
    fi: Vec<SymMat>,
    active_vars: Vec<usize>,
}

impl SdpBlock {
    fn from_rational(
        name: &str,
        n_vars: usize,
        dim: usize,
        f0_rat: Vec<Vec<BigRat>>,
        fi_rat: Vec<Vec<Vec<BigRat>>>,
    ) -> Self {
        let mut f0 = SymMat::zeros(dim);
        for i in 0..dim {
            for j in 0..dim {
                f0.a[i * dim + j] = f0_rat[i][j].to_f64();
            }
        }
        let mut fi = Vec::with_capacity(n_vars);
        let mut active_vars = Vec::new();
        for v in 0..n_vars {
            let mut m = SymMat::zeros(dim);
            let mut nz = false;
            for i in 0..dim {
                for j in 0..dim {
                    let val = fi_rat[v][i][j].to_f64();
                    if val != 0.0 {
                        nz = true;
                    }
                    m.a[i * dim + j] = val;
                }
            }
            if nz {
                active_vars.push(v);
            }
            fi.push(m);
        }
        Self { name: name.to_string(), dim, f0_rat, fi_rat, f0, fi, active_vars }
    }

    fn eval(&self, x: &[f64]) -> SymMat {
        let mut out = self.f0.clone();
        for &v in &self.active_vars {
            let xv = x[v];
            if xv == 0.0 {
                continue;
            }
            for k in 0..out.a.len() {
                out.a[k] += xv * self.fi[v].a[k];
            }
        }
        out
    }
}

#[derive(Clone, Debug)]
struct SdpProblem {
    n_vars: usize,
    c: Vec<f64>,
    c_rat: Vec<BigRat>,
    a_eq: Vec<Vec<f64>>,
    b_eq: Vec<f64>,
    a_eq_rat: Vec<Vec<BigRat>>,
    b_eq_rat: Vec<BigRat>,
    blocks: Vec<SdpBlock>,
    box_lo: Vec<BigRat>,
    box_hi: Vec<BigRat>,
}

#[derive(Clone, Debug)]
struct SdpSolution {
    x: Vec<f64>,
    nu: Vec<f64>,
    y_blocks: Vec<SymMat>,
    primal_res: f64,
    dual_res: f64,
    gap: f64,
}

fn max_psd_step(cur: &SymMat, delta: &SymMat) -> f64 {
    let check = |alpha: f64| -> bool {
        let mut cand = cur.clone();
        for k in 0..cand.a.len() {
            cand.a[k] += alpha * delta.a[k];
        }
        cand.is_pd()
    };
    if check(1.0) {
        return 1.0;
    }
    let mut lo = 0.0f64;
    let mut hi = 1.0f64;
    for _ in 0..32 {
        let mid = 0.5 * (lo + hi);
        if check(mid) { lo = mid; } else { hi = mid; }
    }
    lo
}

fn solve_sdp_hrvw(prob: &SdpProblem, max_iterations: usize) -> SdpSolution {
    let n = prob.n_vars;
    let m = prob.a_eq.len();
    let mut all_blocks: Vec<SdpBlock> = prob.blocks.clone();
    for i in 0..n {
        let mut fi_hi = vec![vec![vec![BigRat::zero()]]; n];
        fi_hi[i][0][0] = BigRat::from_int(-1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_hi_{i}"), n, 1, vec![vec![prob.box_hi[i].clone()]], fi_hi,
        ));
        let mut fi_lo = vec![vec![vec![BigRat::zero()]]; n];
        fi_lo[i][0][0] = BigRat::from_int(1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_lo_{i}"), n, 1, vec![vec![prob.box_lo[i].neg()]], fi_lo,
        ));
    }
    let n_blocks = all_blocks.len();
    let total_dim: usize = all_blocks.iter().map(|b| b.dim).sum();

    let mut x = vec![0.0f64; n];
    let mut nu = vec![0.0f64; m];
    let mut s_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();
    let mut y_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();

    for _iter in 0..max_iterations {
        let mut r_p = vec![0.0f64; m];
        for r in 0..m {
            let mut ax = 0.0;
            for i in 0..n {
                ax += prob.a_eq[r][i] * x[i];
            }
            r_p[r] = prob.b_eq[r] - ax;
        }
        let mut r_d = vec![0.0f64; n];
        for i in 0..n {
            let mut at_nu = 0.0;
            for r in 0..m {
                at_nu += prob.a_eq[r][i] * nu[r];
            }
            r_d[i] = prob.c[i] - at_nu;
        }
        for k in 0..n_blocks {
            for &i in &all_blocks[k].active_vars {
                r_d[i] -= all_blocks[k].fi[i].inner(&y_blocks[k]);
            }
        }
        let mut r_s: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut s_res_norm = 0.0f64;
        for k in 0..n_blocks {
            let fk = all_blocks[k].eval(&x);
            let mut diff = SymMat::zeros(all_blocks[k].dim);
            for idx in 0..diff.a.len() {
                let d = fk.a[idx] - s_blocks[k].a[idx];
                diff.a[idx] = d;
                s_res_norm = s_res_norm.max(d.abs());
            }
            r_s.push(diff);
        }

        let p_norm = r_p.iter().fold(0.0f64, |acc, v| acc.max(v.abs())).max(s_res_norm);
        let d_norm = r_d.iter().fold(0.0f64, |acc, v| acc.max(v.abs()));
        let mut comp = 0.0;
        for k in 0..n_blocks {
            comp += s_blocks[k].inner(&y_blocks[k]);
        }
        let mu_cur = comp / (total_dim as f64);
        if p_norm < 1e-10 && d_norm < 1e-10 && mu_cur < 1e-10 {
            break;
        }

        let sigma = if p_norm > 1e-4 || d_norm > 1e-4 {
            0.35
        } else if mu_cur > 1e-6 {
            0.18
        } else {
            0.08
        };
        let mu = (sigma * mu_cur).max(1e-14);

        let mut s_inv: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            match s_blocks[k].invert_pd() {
                Some(inv) => s_inv.push(inv),
                None => break,
            }
        }
        if s_inv.len() < n_blocks {
            break;
        }

        let mut h = vec![vec![0.0f64; n]; n];
        let mut rhs_x = vec![0.0f64; n];
        for i in 0..n {
            rhs_x[i] = -r_d[i];
        }

        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let si = &s_inv[k].a;
            let yk = &y_blocks[k].a;
            let active = &all_blocks[k].active_vars;

            if dim == 1 {
                let s0 = si[0];
                let y0 = yk[0];
                let msy0 = mu * s0 - y0;
                let sry0 = s0 * r_s[k].a[0] * y0;
                let sy0 = s0 * y0;
                for (ai, &i) in active.iter().enumerate() {
                    let fi0 = all_blocks[k].fi[i].a[0];
                    rhs_x[i] += fi0 * (msy0 - sry0);
                    for &j in &active[ai..] {
                        let fj0 = all_blocks[k].fi[j].a[0];
                        let tr = sy0 * fi0 * fj0;
                        h[i][j] += tr;
                        if i != j {
                            h[j][i] += tr;
                        }
                    }
                }
            } else {
                let sry = mat_mul_raw(dim, &mat_mul_raw(dim, si, &r_s[k].a), yk);
                let mut msy_minus_sry = vec![0.0; dim * dim];
                for idx in 0..(dim * dim) {
                    msy_minus_sry[idx] = mu * si[idx] - yk[idx] - sry[idx];
                }
                let mut si_fi_y: Vec<Vec<f64>> = Vec::with_capacity(active.len());
                for &i in active {
                    let fi_a = &all_blocks[k].fi[i].a;
                    let mut dot_rhs = 0.0;
                    for idx in 0..(dim * dim) {
                        dot_rhs += fi_a[idx] * msy_minus_sry[idx];
                    }
                    rhs_x[i] += dot_rhs;
                    let sifi = mat_mul_raw(dim, si, fi_a);
                    si_fi_y.push(mat_mul_raw(dim, &sifi, yk));
                }
                for (ai, &i) in active.iter().enumerate() {
                    let fi_a = &all_blocks[k].fi[i].a;
                    for (aj, &j) in active.iter().enumerate().skip(ai) {
                        let mj = &si_fi_y[aj];
                        let mut tr = 0.0;
                        for idx in 0..(dim * dim) {
                            tr += fi_a[idx] * mj[idx];
                        }
                        h[i][j] += tr;
                        if i != j {
                            h[j][i] += tr;
                        }
                    }
                }
            }
        }
        for i in 0..n {
            h[i][i] += 1e-12;
        }
        let dim_kkt = n + m;
        let mut kkt = vec![vec![0.0f64; dim_kkt]; dim_kkt];
        let mut kkt_rhs = vec![0.0f64; dim_kkt];
        for i in 0..n {
            for j in 0..n {
                kkt[i][j] = h[i][j];
            }
            for r in 0..m {
                kkt[i][n + r] = -prob.a_eq[r][i];
                kkt[n + r][i] = prob.a_eq[r][i];
            }
            kkt_rhs[i] = rhs_x[i];
        }
        for r in 0..m {
            kkt[n + r][n + r] = -1e-12;
            kkt_rhs[n + r] = r_p[r];
        }
        let sol = match solve_linear_system(kkt, kkt_rhs) {
            Some(v) => v,
            None => break,
        };
        let dx = &sol[0..n];
        let dnu = &sol[n..(n + m)];

        let mut ds_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut dy_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let mut ds = r_s[k].clone();
            for &i in &all_blocks[k].active_vars {
                let dxi = dx[i];
                if dxi == 0.0 {
                    continue;
                }
                for idx in 0..ds.a.len() {
                    ds.a[idx] += dxi * all_blocks[k].fi[i].a[idx];
                }
            }
            let mut dy = SymMat::zeros(dim);
            if dim == 1 {
                dy.a[0] = mu * s_inv[k].a[0] - y_blocks[k].a[0]
                    - s_inv[k].a[0] * ds.a[0] * y_blocks[k].a[0];
            } else {
                let sids = mat_mul_raw(dim, &s_inv[k].a, &ds.a);
                let sidsy = mat_mul_raw(dim, &sids, &y_blocks[k].a);
                for r in 0..dim {
                    for c_idx in r..dim {
                        let sym_term = 0.5 * (sidsy[r * dim + c_idx] + sidsy[c_idx * dim + r]);
                        let val = mu * s_inv[k].get(r, c_idx) - y_blocks[k].get(r, c_idx) - sym_term;
                        dy.set(r, c_idx, val);
                    }
                }
            }
            ds_blocks.push(ds);
            dy_blocks.push(dy);
        }

        let mut alpha_p = 1.0f64;
        let mut alpha_d = 1.0f64;
        for k in 0..n_blocks {
            alpha_p = alpha_p.min(max_psd_step(&s_blocks[k], &ds_blocks[k]));
            alpha_d = alpha_d.min(max_psd_step(&y_blocks[k], &dy_blocks[k]));
        }
        let step_p = (0.98 * alpha_p).min(1.0);
        let step_d = (0.98 * alpha_d).min(1.0);
        if step_p < 1e-12 && step_d < 1e-12 {
            break;
        }
        for i in 0..n {
            x[i] += step_p * dx[i];
        }
        for r in 0..m {
            nu[r] += step_d * dnu[r];
        }
        for k in 0..n_blocks {
            for idx in 0..s_blocks[k].a.len() {
                s_blocks[k].a[idx] += step_p * ds_blocks[k].a[idx];
                y_blocks[k].a[idx] += step_d * dy_blocks[k].a[idx];
            }
        }
    }

    let primal_obj: f64 = prob.c.iter().zip(x.iter()).map(|(a, b)| a * b).sum();
    let mut dual_obj: f64 = prob.b_eq.iter().zip(nu.iter()).map(|(a, b)| a * b).sum();
    for k in 0..n_blocks {
        dual_obj -= all_blocks[k].f0.inner(&y_blocks[k]);
    }
    let mut primal_res = 0.0f64;
    for r in 0..m {
        let mut ax = 0.0;
        for i in 0..n {
            ax += prob.a_eq[r][i] * x[i];
        }
        primal_res = primal_res.max((prob.b_eq[r] - ax).abs());
    }
    let mut dual_res = 0.0f64;
    for i in 0..n {
        let mut at_nu = 0.0;
        for r in 0..m {
            at_nu += prob.a_eq[r][i] * nu[r];
        }
        let mut fy = 0.0;
        for k in 0..n_blocks {
            fy += all_blocks[k].fi[i].inner(&y_blocks[k]);
        }
        dual_res = dual_res.max((prob.c[i] - at_nu - fy).abs());
    }

    SdpSolution {
        x,
        nu,
        y_blocks: y_blocks[0..prob.blocks.len()].to_vec(),
        primal_res,
        dual_res,
        gap: (primal_obj - dual_obj).abs(),
    }
}

#[derive(Clone, Debug, Serialize)]
struct CertBlockJson {
    name: String,
    dim: usize,
    d_num: Vec<i64>,
    l_num: Vec<Vec<i64>>,
}

#[derive(Clone, Debug, Serialize)]
struct SparseRatTripleJson {
    row: usize,
    col: usize,
    num: String,
    den: String,
}

#[derive(Clone, Debug, Serialize)]
struct SparseBlockSpecJson {
    name: String,
    dim: usize,
    f0_entries: Vec<SparseRatTripleJson>,
    fi_entries: Vec<(usize, Vec<SparseRatTripleJson>)>,
}

#[derive(Clone, Debug, Serialize)]
struct SparseProblemSpecJson {
    n_vars: usize,
    c_entries: Vec<(usize, String, String)>,
    box_lo: Vec<(String, String)>,
    box_hi: Vec<(String, String)>,
    eq_rows: Vec<(Vec<(usize, String, String)>, String, String)>,
    blocks: Vec<SparseBlockSpecJson>,
}

#[derive(Clone, Debug, Serialize)]
struct CertJson {
    bound_num: String,
    bound_den: String,
    bound_f64: f64,
    exact_ldlt_verified: bool,
    max_abs_unabsorbed_residual: f64,
    min_pivot_rat_f64: f64,
    nu_den: i64,
    nu_num: Vec<i64>,
    l_scale: i64,
    d_scale: i64,
    blocks: Vec<CertBlockJson>,
}

fn serialize_problem_spec(prob: &SdpProblem) -> SparseProblemSpecJson {
    let mut c_entries = Vec::new();
    for i in 0..prob.n_vars {
        if !prob.c_rat[i].is_zero() {
            let (n_s, d_s) = prob.c_rat[i].to_num_den_strings();
            c_entries.push((i, n_s, d_s));
        }
    }
    let box_lo = prob.box_lo.iter().map(|r| r.to_num_den_strings()).collect();
    let box_hi = prob.box_hi.iter().map(|r| r.to_num_den_strings()).collect();
    let mut eq_rows = Vec::with_capacity(prob.a_eq_rat.len());
    for r in 0..prob.a_eq_rat.len() {
        let mut terms = Vec::new();
        for i in 0..prob.n_vars {
            if !prob.a_eq_rat[r][i].is_zero() {
                let (n_s, d_s) = prob.a_eq_rat[r][i].to_num_den_strings();
                terms.push((i, n_s, d_s));
            }
        }
        let (bn, bd) = prob.b_eq_rat[r].to_num_den_strings();
        eq_rows.push((terms, bn, bd));
    }
    let mut blocks = Vec::with_capacity(prob.blocks.len());
    for blk in &prob.blocks {
        let mut f0_entries = Vec::new();
        for p in 0..blk.dim {
            for q in 0..blk.dim {
                if !blk.f0_rat[p][q].is_zero() {
                    let (n_s, d_s) = blk.f0_rat[p][q].to_num_den_strings();
                    f0_entries.push(SparseRatTripleJson { row: p, col: q, num: n_s, den: d_s });
                }
            }
        }
        let mut fi_entries = Vec::new();
        for i in 0..prob.n_vars {
            let mut entries = Vec::new();
            for p in 0..blk.dim {
                for q in 0..blk.dim {
                    if !blk.fi_rat[i][p][q].is_zero() {
                        let (n_s, d_s) = blk.fi_rat[i][p][q].to_num_den_strings();
                        entries.push(SparseRatTripleJson { row: p, col: q, num: n_s, den: d_s });
                    }
                }
            }
            if !entries.is_empty() {
                fi_entries.push((i, entries));
            }
        }
        blocks.push(SparseBlockSpecJson {
            name: blk.name.clone(),
            dim: blk.dim,
            f0_entries,
            fi_entries,
        });
    }
    SparseProblemSpecJson {
        n_vars: prob.n_vars,
        c_entries,
        box_lo,
        box_hi,
        eq_rows,
        blocks,
    }
}

fn extract_exact_rational_dual_certificate(
    prob: &SdpProblem,
    sol: &SdpSolution,
    nu_scale: i64,
    l_scale: i64,
    d_scale: i64,
) -> CertJson {
    let n = prob.n_vars;
    let m = prob.a_eq.len();
    let mut blocks_json = Vec::new();
    let mut y_rat_all: Vec<Vec<Vec<BigRat>>> = Vec::new();
    let mut min_pivot_rat_f64 = f64::INFINITY;
    let mut all_ldlt_ok = true;

    for (k, blk) in prob.blocks.iter().enumerate() {
        let dim = blk.dim;
        let (l_f, d_f) = sol.y_blocks[k].ldlt_with_lift(1e-10);

        let mut l_int = vec![vec![0i64; dim]; dim];
        let mut l_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            l_int[i][i] = l_scale;
            l_rat[i][i] = BigRat::from_int(1);
            for j in 0..i {
                let q = (l_f[i][j] * (l_scale as f64)).round() as i64;
                l_int[i][j] = q;
                l_rat[i][j] = BigRat::from_i128(q as i128, l_scale as i128);
            }
        }
        let mut d_int = vec![0i64; dim];
        let mut d_rat = vec![BigRat::zero(); dim];
        for i in 0..dim {
            let q = ((d_f[i] * (d_scale as f64)).round() as i64).max(1);
            d_int[i] = q;
            let r = BigRat::from_i128(q as i128, d_scale as i128);
            min_pivot_rat_f64 = min_pivot_rat_f64.min(r.to_f64());
            d_rat[i] = r;
        }
        let mut y_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            for j in 0..dim {
                let mut acc = BigRat::zero();
                for p in 0..=i.min(j) {
                    acc = acc.add(&l_rat[i][p].mul(&d_rat[p]).mul(&l_rat[j][p]));
                }
                y_rat[i][j] = acc;
            }
        }
        match exact_rational_ldlt_verify(&y_rat) {
            Ok((lv, dv)) => {
                assert_eq!(lv, l_rat);
                assert_eq!(dv, d_rat);
            }
            Err(_) => {
                all_ldlt_ok = false;
            }
        }
        blocks_json.push(CertBlockJson {
            name: blk.name.clone(),
            dim,
            d_num: d_int,
            l_num: l_int,
        });
        y_rat_all.push(y_rat);
    }

    let eval_nu_bound_f64 = |v: &[f64]| -> f64 {
        let mut b = 0.0f64;
        for r in 0..m {
            b += prob.b_eq[r] * v[r];
        }
        for (k, blk) in prob.blocks.iter().enumerate() {
            for i in 0..blk.dim {
                for j in 0..blk.dim {
                    if !blk.f0_rat[i][j].is_zero() {
                        b -= blk.f0_rat[i][j].to_f64() * y_rat_all[k][i][j].to_f64();
                    }
                }
            }
        }
        for i in 0..n {
            let mut r_i = prob.c[i];
            for r in 0..m {
                r_i -= prob.a_eq[r][i] * v[r];
            }
            for (k, blk) in prob.blocks.iter().enumerate() {
                for row in 0..blk.dim {
                    for col in 0..blk.dim {
                        if !blk.fi_rat[i][row][col].is_zero() {
                            r_i -= blk.fi_rat[i][row][col].to_f64() * y_rat_all[k][row][col].to_f64();
                        }
                    }
                }
            }
            b += if r_i >= 0.0 {
                r_i * prob.box_lo[i].to_f64()
            } else {
                r_i * prob.box_hi[i].to_f64()
            };
        }
        b
    };

    let mut nu_refined = sol.nu.clone();
    if m > 0 {
        let mut target = vec![0.0f64; n];
        for i in 0..n {
            let mut fy = 0.0;
            for (k, blk) in prob.blocks.iter().enumerate() {
                for row in 0..blk.dim {
                    for col in 0..blk.dim {
                        if !blk.fi_rat[i][row][col].is_zero() {
                            fy += blk.fi_rat[i][row][col].to_f64() * y_rat_all[k][row][col].to_f64();
                        }
                    }
                }
            }
            target[i] = prob.c[i] - fy;
        }
        let mut aat = vec![vec![0.0f64; m]; m];
        let mut at_rhs = vec![0.0f64; m];
        for r1 in 0..m {
            for i in 0..n {
                at_rhs[r1] += prob.a_eq[r1][i] * target[i];
                for r2 in 0..m {
                    aat[r1][r2] += prob.a_eq[r1][i] * prob.a_eq[r2][i];
                }
            }
            aat[r1][r1] += 1e-12;
        }
        if let Some(nu_ls) = solve_linear_system(aat, at_rhs) {
            if eval_nu_bound_f64(&nu_ls) > eval_nu_bound_f64(&nu_refined) {
                nu_refined = nu_ls;
            }
        }
    }

    let nu_num: Vec<i64> = nu_refined
        .iter()
        .map(|&v| (v * (nu_scale as f64)).round() as i64)
        .collect();
    let nu_rat: Vec<BigRat> = nu_num
        .iter()
        .map(|&p| BigRat::from_i128(p as i128, nu_scale as i128))
        .collect();

    let mut bound = BigRat::zero();
    for r in 0..m {
        bound = bound.add(&prob.b_eq_rat[r].mul(&nu_rat[r]));
    }
    for (k, blk) in prob.blocks.iter().enumerate() {
        for i in 0..blk.dim {
            for j in 0..blk.dim {
                if !blk.f0_rat[i][j].is_zero() {
                    bound = bound.sub(&blk.f0_rat[i][j].mul(&y_rat_all[k][i][j]));
                }
            }
        }
    }

    let mut max_res = 0.0f64;
    for i in 0..n {
        let mut res = prob.c_rat[i].clone();
        for r in 0..m {
            if !prob.a_eq_rat[r][i].is_zero() {
                res = res.sub(&prob.a_eq_rat[r][i].mul(&nu_rat[r]));
            }
        }
        for (k, blk) in prob.blocks.iter().enumerate() {
            for row in 0..blk.dim {
                for col in 0..blk.dim {
                    if !blk.fi_rat[i][row][col].is_zero() {
                        res = res.sub(&blk.fi_rat[i][row][col].mul(&y_rat_all[k][row][col]));
                    }
                }
            }
        }
        max_res = max_res.max(res.to_f64().abs());
        let term = if res.is_pos() {
            res.mul(&prob.box_lo[i])
        } else {
            res.mul(&prob.box_hi[i])
        };
        bound = bound.add(&term);
    }

    let (bound_num, bound_den) = bound.to_num_den_strings();
    CertJson {
        bound_num,
        bound_den,
        bound_f64: bound.to_f64(),
        exact_ldlt_verified: all_ldlt_ok,
        max_abs_unabsorbed_residual: max_res,
        min_pivot_rat_f64,
        nu_den: nu_scale,
        nu_num,
        l_scale,
        d_scale,
        blocks: blocks_json,
    }
}

// ================================================================================================
// SECTION 4: PART 1: ZERO-MOMENTUM 0++ TIME-SLICE HANKEL SDP & LIVE STRICTLY-SIMPLE D4 [8,4,4,4] MC
// ================================================================================================

fn bessel_i2_over_i1(x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    let mut cf = 0.0f64;
    let terms = (64usize).max((4.0 * x) as usize + 40);
    for k in (2..=terms).rev() {
        cf = 1.0 / ((2 * k) as f64 / x + cf);
    }
    cf
}

fn heatbath_f_and_df(beta: f64, z: f64) -> (f64, f64) {
    if z <= 0.0 {
        return (0.0, 0.25 * beta);
    }
    let s = z.sqrt();
    let x = beta * s;
    let r = bessel_i2_over_i1(x);
    (s * r, 0.5 * beta * (1.0 - 2.0 * r / x - r * r))
}

fn su2_cond_var_par(beta: f64, z: f64) -> f64 {
    if z <= 1e-12 {
        return 0.25;
    }
    let x = beta * z.sqrt();
    let r = bessel_i2_over_i1(x);
    1.0 - 3.0 * r / x - r * r
}

fn certified_su2_var_par_at_8beta(beta: f64) -> BigRat {
    let v = su2_cond_var_par(beta, 64.0);
    let scale = 1_000_000_000i128;
    let num = ((v - 1e-8) * (scale as f64)).floor() as i128;
    BigRat::from_i128(num.max(1), scale)
}

fn bessel_in_scaled(n_max: usize, x: f64) -> Vec<f64> {
    if x <= 0.0 {
        let mut out = vec![0.0; n_max + 1];
        out[0] = 1.0;
        return out;
    }
    let m_top = (n_max + 40).max((2.0 * x) as usize + n_max + 40);
    let mut vals = vec![0.0f64; m_top + 2];
    vals[m_top] = 1e-30;
    vals[m_top + 1] = 0.0;
    for k in (1..=m_top).rev() {
        vals[k - 1] = vals[k + 1] + (2.0 * (k as f64) / x) * vals[k];
        if vals[k - 1] > 1e100 {
            for v in vals.iter_mut().take(m_top + 1) {
                *v *= 1e-100;
            }
        }
    }
    let mut norm = vals[0];
    for &v in vals.iter().take(m_top + 1).skip(1) {
        norm += 2.0 * v;
    }
    (0..=n_max).map(|k| vals[k] / norm).collect()
}

fn su3_single_link_ln_z_and_r(alpha: f64) -> (f64, f64) {
    if alpha <= 1e-12 {
        return (0.0, 0.0);
    }
    let z = alpha / 3.0;
    let q_max = 18usize.max((2.0 * z) as usize + 14);
    let i_sc = bessel_in_scaled(q_max + 4, z);
    let get_i = |idx: i32| -> f64 { i_sc[idx.unsigned_abs() as usize] };
    let get_di = |idx: i32| -> f64 { 0.5 * (get_i(idx - 1) + get_i(idx + 1)) };
    let det3 = |m: [[f64; 3]; 3]| -> f64 {
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
            - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
            + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    };
    let mut z_sc = 0.0f64;
    let mut dz_sc = 0.0f64;
    for q in -(q_max as i32)..=(q_max as i32) {
        let mut m = [[0.0f64; 3]; 3];
        let mut dm = [[0.0f64; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let idx = (r as i32) - (c as i32) + q;
                m[r][c] = get_i(idx);
                dm[r][c] = get_di(idx);
            }
        }
        z_sc += det3(m);
        for row_rep in 0..3 {
            let mut mr = m;
            mr[row_rep] = dm[row_rep];
            dz_sc += det3(mr);
        }
    }
    (alpha + z_sc.ln(), (dz_sc / z_sc) / 3.0)
}

fn d4_su2_gibbs_bogoliubov_f_lower(beta: f64) -> f64 {
    let mut best_f = 0.0f64;
    let max_alpha = (6.0 * beta).max(4.0).min(80.0);
    let steps = 400usize;
    let da = max_alpha / (steps as f64);
    let mut left_riemann = 0.0f64;
    for k in 0..=steps {
        let alpha = (k as f64) * da;
        let r = bessel_i2_over_i1(alpha);
        if k > 0 {
            let kl_ub = alpha * r - left_riemann;
            let f_lb = beta * r * r * r - 0.375 * kl_ub;
            if f_lb > best_f {
                best_f = f_lb;
            }
        }
        left_riemann += da * r;
    }
    (best_f - 1e-6).max(0.0)
}

fn d4_su3_gibbs_bogoliubov_f_lower(beta: f64) -> f64 {
    let disjoint_density = 27.0 / 256.0;
    let (ln_z_beta, _) = su3_single_link_ln_z_and_r(beta);
    let mut best_f = disjoint_density * ln_z_beta;
    let max_alpha = (6.0 * beta).max(6.0).min(60.0);
    let steps = 300usize;
    let da = max_alpha / (steps as f64);
    for k in 1..=steps {
        let alpha = (k as f64) * da;
        let (ln_z, r) = su3_single_link_ln_z_and_r(alpha);
        let kl = (alpha * r - ln_z).max(0.0);
        let f_lb = beta * r * r * r - 0.375 * kl;
        if f_lb > best_f {
            best_f = f_lb;
        }
    }
    (best_f - 1e-6).max(0.0)
}

/// Build the 27-variable coupled D_4 SU(2) W(F_4) Schwinger-Dyson + Zero-Momentum 0++
/// Time-Slice Reflection-Positive Hankel SDP on the strictly-simple [8, 4, 4, 4] lattice (N_sp = 256).
///
/// Variables:
///   0..18: 19 W(F_4) loop moments (u_P, w4_a, w4_b, w4_rhomb, w_p2, w6_*, w_p3, w_p2_s_*, w5_*, w7_*, w4_sq, w8_2x2)
///   19: u2 (= u_P^2)
///   20: C_loc(0) (= (1 + w_p2)/2 - u2)
///   21: s_sp_scaled (= (1 + w4_a + w4_b + w4_rhomb) / 4 = E[(1/2) Tr(Sigma_sp^dag Sigma_sp)] / 16)
///   22..26: g_0, g_1, g_2, g_3, g_4 (= G_{0++}(tau) / N_sp for tau = 0..4, N_sp = 256)
///
/// Mathematically proved constraints:
///   - W(F_4) Makeenko-Migdal SD equalities, 6x6 closed-loop Gram, H_0 5x5 & 3x3 RP, H_23 RP,
///     heat-bath Bessel secant/tangents, u2 Schur+McCormick, exact C_loc(0) & s_sp_scaled equalities.
///   - Exact 3x3 H_0 site-reflection-positive Hankel block H^(0)(g_0..g_4) >= 0 (0 straddling triangles!).
///   - Exact finite-slice Cauchy-Schwarz upper bound g_0 <= C_loc(0) (G_{0++}(0) <= N_sp * C_loc(0)).
///   - Exact vertex-disjoint perfect-matching (I_0, |I_0|=V_3/2, rho_I=1/16) conditional-variance
///     Schur contractions [[g_0, g_1], [g_1, g_0 - v_g]] >= 0 and [[g_0, g_2], [g_2, g_0 - v_g]] >= 0
///     with v_g = (Var_par(8*beta) / N_sp) * s_sp_scaled.
#[allow(clippy::too_many_arguments)]
fn build_d4_su2_zero_momentum_hankel_sdp(
    beta_num: i128,
    beta_den: i128,
    n_sp: i128,
    u_bounds: Option<(BigRat, BigRat)>,
    c_rat: Vec<BigRat>,
    break_hankel: bool,
    break_contraction: bool,
) -> SdpProblem {
    let n = 27usize;
    assert_eq!(c_rat.len(), n);
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    // Exact Schwinger-Dyson + Variance + Spatial Staple Gram equalities
    let mut eq0 = vec![BigRat::zero(); n]; // SD(P)
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-3));
    eq0[2] = b8.mul(&BigRat::from_int(-3));
    eq0[3] = b8.mul(&BigRat::from_int(-1));
    eq0[4] = b8.clone();
    eq0[5] = b8.mul(&BigRat::from_int(3));
    eq0[6] = b8.mul(&BigRat::from_int(3));
    eq0[7] = b8.clone();

    let mut eq1 = vec![BigRat::zero(); n]; // SD(P^2)
    eq1[0] = b8.mul(&BigRat::from_int(-1));
    eq1[4] = BigRat::from_int(1);
    eq1[8] = b8.clone();
    eq1[9] = b8.mul(&BigRat::from_int(-7));
    eq1[10] = b8.mul(&BigRat::from_int(7));

    let mut a_eq_rat = vec![eq0, eq1];
    let mut b_eq_rat = vec![b8.clone(), BigRat::from_i128(-1, 2)];

    for &(w4_idx, tm, l5_idx, l7_idx) in &[
        (1usize, 2i128, 11usize, 12usize),
        (2usize, 1i128, 13usize, 14usize),
        (3usize, 1i128, 15usize, 16usize),
    ] {
        let mut eq = vec![BigRat::zero(); n];
        eq[w4_idx] = BigRat::from_i128(3, 4);
        eq[0] = b8.mul(&BigRat::from_int(-tm));
        eq[l5_idx] = b8.mul(&BigRat::from_int(-(8 - tm)));
        eq[l7_idx] = b8.mul(&BigRat::from_int(8));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }

    // C_loc(0) - (1/2) w_p2 + u2 = 1/2
    {
        let mut eq = vec![BigRat::zero(); n];
        eq[20] = BigRat::from_int(1);
        eq[4] = BigRat::from_i128(-1, 2);
        eq[19] = BigRat::from_int(1);
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::from_i128(1, 2));
    }

    // s_sp_scaled - (1/4)(w4_a + w4_b + w4_rhomb) = 1/4
    {
        let mut eq = vec![BigRat::zero(); n];
        eq[21] = BigRat::from_int(1);
        eq[1] = BigRat::from_i128(-1, 4);
        eq[2] = BigRat::from_i128(-1, 4);
        eq[3] = BigRat::from_i128(-1, 4);
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::from_i128(1, 4));
    }

    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();

    // 6x6 closed-loop Gram
    {
        let mut f0 = empty_rat_mat(6);
        let mut fi = vec![empty_rat_mat(6); n];
        for i in 0..4 {
            set_sym_rat(&mut f0, i, i, BigRat::from_int(1));
        }
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[4], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 4, 5, BigRat::from_i128(1, 7));
        set_sym_rat(&mut fi[8], 2, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 5, 5, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(5usize, 3i128), (6, 3), (7, 1)] {
            set_sym_rat(&mut fi[v], 1, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 5, BigRat::from_i128(6 * mlt, 49));
        }
        set_sym_rat(&mut fi[9], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[10], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m6_closed_gram", n, 6, f0, fi));
    }

    // H_0 5x5 matrix RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 {
            set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m_rp_h0_5x5", n, 5, f0, fi));
    }

    // H_0 3x3 scalar RP
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[6], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[6], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[7], 1, 2, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("m_rp_h0_scalar", n, 3, f0, fi));
    }

    // H_23 RP: [[1, u_P], [u_P, w4_a]] >= 0 and w4_rhomb >= 0
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m_rp_h23_w4a", n, 2, f0, fi));
    }
    {
        let mut fi = vec![empty_rat_mat(1); n];
        fi[3][0][0] = BigRat::from_int(1);
        blocks.push(SdpBlock::from_rational("m_rp_h23_w4r_nonneg", n, 1, empty_rat_mat(1), fi));
    }

    // Heat-bath lower secant + concave upper tangents
    let beta_f = beta.to_f64();
    let scale = 1_000_000i128;
    {
        let c_hb_num = ((bessel_i2_over_i1(8.0 * beta_f) / 8.0 * (scale as f64)).floor() as i128 - 2).max(0);
        let c_hb = BigRat::from_i128(c_hb_num, scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[2][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[3][0][0] = c_hb.neg();
        blocks.push(SdpBlock::from_rational("hb_lower_secant", n, 1, f0, fi));
    }
    for &(idx_t, z0) in &[(0usize, 0.01f64), (1, 1.0), (2, 12.0), (3, 32.0), (4, 56.0)] {
        let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
        let a0_f = fz - dfz * z0;
        let a0 = BigRat::from_i128(((a0_f * (scale as f64)).ceil() as i128) + 2, scale);
        let a1 = BigRat::from_i128(((dfz * (scale as f64)).ceil() as i128) + 2, scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = a0.add(&a1.mul(&BigRat::from_int(8)));
        fi[0][0][0] = BigRat::from_int(-8);
        fi[1][0][0] = a1.mul(&BigRat::from_int(24));
        fi[2][0][0] = a1.mul(&BigRat::from_int(24));
        fi[3][0][0] = a1.mul(&BigRat::from_int(8));
        blocks.push(SdpBlock::from_rational(&format!("hb_upper_tan_{idx_t}"), n, 1, f0, fi));
    }

    // u2 Schur block [[1, u_P], [u_P, u2]] >= 0 and s_sp_scaled >= u2
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[19], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("u2_schur_lower", n, 2, f0, fi));
    }
    {
        let mut fi = vec![empty_rat_mat(1); n];
        fi[21][0][0] = BigRat::from_int(1);
        fi[19][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("s_sp_ge_u2", n, 1, empty_rat_mat(1), fi));
    }

    let mut box_lo = vec![BigRat::from_int(-1); n];
    let mut box_hi = vec![BigRat::from_int(1); n];
    box_lo[19] = BigRat::zero(); // u2 >= 0
    box_lo[20] = BigRat::zero(); // C_loc(0) >= 0
    box_lo[21] = BigRat::zero(); // s_sp_scaled >= 0
    box_lo[22] = BigRat::zero(); // g_0 >= 0
    box_lo[24] = BigRat::zero(); // g_2 >= 0 (even slice under H_0 RP!)
    box_lo[26] = BigRat::zero(); // g_4 >= 0 (even slice under H_0 RP!)

    if let Some((u_lo, u_hi)) = u_bounds {
        box_lo[0] = u_lo.clone();
        box_hi[0] = u_hi.clone();
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = u_lo.mul(&u_hi).neg();
        fi[0][0][0] = u_lo.add(&u_hi);
        fi[19][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("u2_mccormick_upper", n, 1, f0, fi));
    }

    // Exact 3x3 H_0 site-reflection-positive zero-momentum 0++ Hankel PSD block:
    //   H^(0) = [[g_0, g_1, g_2], [g_1, g_2, g_3], [g_2, g_3, g_4]] >= 0
    {
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut fi[22], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[23], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[24], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[24], 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[25], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[26], 2, 2, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("zero_mom_h0_hankel_3x3", n, 3, empty_rat_mat(3), fi));
    }

    // Exact finite-slice Cauchy-Schwarz upper bound: C_loc(0) - g_0 >= 0
    {
        let mut fi = vec![empty_rat_mat(1); n];
        fi[20][0][0] = BigRat::from_int(1);
        fi[22][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("zero_mom_g0_le_cloc0", n, 1, empty_rat_mat(1), fi));
    }

    // Exact vertex-disjoint perfect-matching independent-set Schur contractions:
    //   [[g_0, g_1], [g_1, g_0 - v_g]] >= 0  and  [[g_0, g_2], [g_2, g_0 - v_g]] >= 0
    // where v_g = (Var_par(8*beta) / n_sp) * s_sp_scaled (exact linear function of s_sp_scaled!)
    let v_coeff = certified_su2_var_par_at_8beta(beta_f).div(&BigRat::from_int(n_sp));
    for &(tau, g_idx, name) in &[
        (1usize, 23usize, "zero_mom_indep_schur_tau1"),
        (2usize, 24usize, "zero_mom_indep_schur_tau2"),
    ] {
        let _ = tau;
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut fi[22], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[g_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[22], 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[21], 1, 1, v_coeff.neg());
        blocks.push(SdpBlock::from_rational(name, n, 2, empty_rat_mat(2), fi));
    }

    if break_hankel {
        // Negative control: allow g_2 negative and force g_2 <= -1/20 contradicting H^(0) >= 0
        box_lo[24] = BigRat::from_int(-1);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_i128(-1, 20);
        fi[24][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("broken_hankel_violation", n, 1, f0, fi));
    }

    if break_contraction {
        // Negative control: force g_1 >= g_0 + 1/20 contradicting independent-set Schur contraction
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_i128(-1, 20);
        fi[23][0][0] = BigRat::from_int(1);
        fi[22][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("broken_contraction_violation", n, 1, f0, fi));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi,
    }
}

/// Build the 18-variable coupled D_4 SU(3) W(F_4) SD + Zero-Momentum 0++ Hankel SDP.
/// Variables:
///   0..11: u_P, w4_a, w4_b, w4_rhomb, w_p2, w6_a, w6_b, w6_rhomb, h_pp, d_disc_p, u2, C_loc(0)
///   12: im2, 13..17: g_0, g_1, g_2, g_3, g_4 (= G_{0++}(tau) / N_sp)
fn build_d4_su3_zero_momentum_hankel_sdp(
    beta_num: i128,
    beta_den: i128,
    u_bounds: Option<(BigRat, BigRat)>,
    v_g_floor: BigRat,
    c_rat: Vec<BigRat>,
) -> SdpProblem {
    let n = 18usize;
    assert_eq!(c_rat.len(), n);
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b12 = beta.div(&BigRat::from_int(12));
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(4, 3).sub(&b12.mul(&BigRat::from_i128(2, 3)));
    eq0[1] = b12.mul(&BigRat::from_int(-3));
    eq0[2] = b12.mul(&BigRat::from_int(-3));
    eq0[3] = b12.mul(&BigRat::from_int(-1));
    eq0[4] = b12.mul(&BigRat::from_i128(2, 3));
    eq0[5] = b12.mul(&BigRat::from_int(3));
    eq0[6] = b12.mul(&BigRat::from_int(3));
    eq0[7] = b12.clone();
    eq0[8] = b12.clone();
    eq0[9] = b12.mul(&BigRat::from_int(-7));

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[11] = BigRat::from_int(1);
    eq1[8] = BigRat::from_i128(-1, 2);
    eq1[4] = BigRat::from_i128(-1, 6);
    eq1[0] = BigRat::from_i128(-1, 3);
    eq1[10] = BigRat::from_int(1);

    let mut eq2 = vec![BigRat::zero(); n];
    eq2[12] = BigRat::from_int(1);
    eq2[8] = BigRat::from_i128(-1, 2);
    eq2[4] = BigRat::from_i128(1, 6);
    eq2[0] = BigRat::from_i128(1, 3);

    let a_eq_rat = vec![eq0, eq1, eq2];
    let b_eq_rat = vec![b12, BigRat::zero(), BigRat::zero()];
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();

    // 5x5 closed-loop Gram
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 3), (0, 4)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[4], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 3, 4, BigRat::from_i128(1, 7));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 1, 3, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(5usize, 3i128), (6, 3), (7, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 3, 4, BigRat::from_i128(6 * mlt, 49));
        }
        blocks.push(SdpBlock::from_rational("su3_m5_gram", n, 5, f0, fi));
    }

    // H_0 5x5 matrix RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 {
            set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_rp_h0_5x5", n, 5, f0, fi));
    }

    // H_23 RP
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_rp_h23", n, 2, f0, fi));
    }

    // |d_disc_p| <= 2 im2
    {
        let mut fi_p = vec![empty_rat_mat(1); n];
        fi_p[12][0][0] = BigRat::from_int(2);
        fi_p[9][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("su3_cs_im_pos", n, 1, empty_rat_mat(1), fi_p));
        let mut fi_m = vec![empty_rat_mat(1); n];
        fi_m[12][0][0] = BigRat::from_int(2);
        fi_m[9][0][0] = BigRat::from_int(1);
        blocks.push(SdpBlock::from_rational("su3_cs_im_neg", n, 1, empty_rat_mat(1), fi_m));
    }

    // u2 Schur
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[10], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_u2_schur", n, 2, f0, fi));
    }

    let mut box_lo = vec![BigRat::from_i128(-1, 2); n];
    let mut box_hi = vec![BigRat::from_int(1); n];
    box_lo[8] = BigRat::zero();
    box_lo[9] = BigRat::from_int(-2);
    box_hi[9] = BigRat::from_int(2);
    box_lo[10] = BigRat::zero();
    box_lo[11] = BigRat::zero();
    box_lo[12] = BigRat::zero();
    box_lo[13] = BigRat::zero(); // g_0 >= 0
    box_lo[14] = BigRat::from_int(-1); // g_1 unconstrained sign
    box_lo[15] = BigRat::zero(); // g_2 >= 0
    box_lo[16] = BigRat::from_int(-1); // g_3 unconstrained sign
    box_lo[17] = BigRat::zero(); // g_4 >= 0

    if let Some((u_lo, u_hi)) = u_bounds {
        box_lo[0] = u_lo.clone();
        box_hi[0] = u_hi.clone();
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = u_lo.mul(&u_hi).neg();
        fi[0][0][0] = u_lo.add(&u_hi);
        fi[10][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("su3_u2_mccormick", n, 1, f0, fi));
    }

    // Exact 3x3 H_0 zero-momentum Hankel block H^(0)(g_0..g_4) >= 0
    {
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut fi[13], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[14], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[15], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[15], 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[16], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[17], 2, 2, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_zero_mom_h0_hankel_3x3", n, 3, empty_rat_mat(3), fi));
    }

    // g_0 <= C_loc(0)
    {
        let mut fi = vec![empty_rat_mat(1); n];
        fi[11][0][0] = BigRat::from_int(1);
        fi[13][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("su3_zero_mom_g0_le_cloc0", n, 1, empty_rat_mat(1), fi));
    }

    // Independent-set Schur contraction [[g_0, g_1], [g_1, g_0 - v_g_floor]] >= 0
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 1, 1, v_g_floor.neg());
        set_sym_rat(&mut fi[13], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[14], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[13], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_zero_mom_indep_schur_tau1", n, 2, f0, fi));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi,
    }
}

/// Find tightest rational ratio r_cert = p / den for which an exact BigRat LDL^T dual certificate
/// proves `r_cert * x[idx_den] - x[idx_num] >= 0`.
fn certify_upper_ratio_bisect<F>(
    build_prob: F,
    n_vars: usize,
    idx_num: usize,
    idx_den: usize,
    den: i64,
    lo_init: i64,
    hi_init: i64,
) -> Option<(i64, CertJson, SparseProblemSpecJson)>
where
    F: Fn(Vec<BigRat>) -> SdpProblem,
{
    let try_f64 = |num: i64| -> Option<(SdpProblem, SdpSolution)> {
        let mut c_rat = vec![BigRat::zero(); n_vars];
        let obj_scale = 1_000i128;
        c_rat[idx_den] = BigRat::from_i128((num as i128) * obj_scale, den as i128);
        c_rat[idx_num] = BigRat::from_int(-obj_scale);
        let prob = build_prob(c_rat);
        let sol = solve_sdp_hrvw(&prob, 180);
        if sol.primal_res > 1e-3 || sol.dual_res > 1e-3 {
            return None;
        }
        let mut dual_obj: f64 = prob.b_eq.iter().zip(sol.nu.iter()).map(|(a, b)| a * b).sum();
        for (k, blk) in prob.blocks.iter().enumerate() {
            dual_obj -= blk.f0.inner(&sol.y_blocks[k]);
        }
        if dual_obj >= 1e-5 {
            Some((prob, sol))
        } else {
            None
        }
    };

    let verify_cert = |num: i64| -> Option<(CertJson, SparseProblemSpecJson)> {
        let (prob, sol) = try_f64(num)?;
        let cert = extract_exact_rational_dual_certificate(
            &prob,
            &sol,
            1_000_000,
            1_000_000,
            10_000_000,
        );
        if cert.exact_ldlt_verified && cert.bound_f64 >= 0.0 {
            Some((cert, serialize_problem_spec(&prob)))
        } else {
            None
        }
    };

    let mut lo = lo_init;
    let mut hi = hi_init;
    let _ = try_f64(hi)?;
    while lo + 2 < hi {
        let mid = lo + (hi - lo) / 2;
        if try_f64(mid).is_some() {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    // Now extract exact BigRat LDL^T certificate at hi (stepping up slightly if rational rounding needs margin)
    for bump in [0i64, 5, 20, 100, 500] {
        let cand = (hi + bump).min(hi_init);
        if let Some((cert, spec)) = verify_cert(cand) {
            return Some((cand, cert, spec));
        }
    }
    verify_cert(hi_init).map(|(c, s)| (hi_init, c, s))
}

// ================================================================================================
// LIVE STRICTLY-SIMPLE 4D D4 [8, 4, 4, 4] MC WITH RAW + INTRA-SLICE APE-SMEARED 0++ OPERATORS
// ================================================================================================

#[derive(Clone, Copy, Debug)]
struct Quat {
    w: f64,
    x: f64,
    y: f64,
    z: f64,
}

impl Quat {
    const ID: Self = Self { w: 1.0, x: 0.0, y: 0.0, z: 0.0 };
    const ZERO: Self = Self { w: 0.0, x: 0.0, y: 0.0, z: 0.0 };

    #[inline]
    fn new(w: f64, x: f64, y: f64, z: f64) -> Self {
        Self { w, x, y, z }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { w: self.w, x: -self.x, y: -self.y, z: -self.z }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.w * self.w + self.x * self.x + self.y * self.y + self.z * self.z
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n < 1e-15 {
            Self::ID
        } else {
            let inv = 1.0 / n;
            Self { w: self.w * inv, x: self.x * inv, y: self.y * inv, z: self.z * inv }
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { w: self.w + o.w, x: self.x + o.x, y: self.y + o.y, z: self.z + o.z }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { w: self.w * s, x: self.x * s, y: self.y * s, z: self.z * s }
    }

    #[inline]
    fn dot(self, o: Self) -> f64 {
        self.w * o.w + self.x * o.x + self.y * o.y + self.z * o.z
    }

    #[inline]
    fn mul(self, b: Self) -> Self {
        Self {
            w: self.w * b.w - self.x * b.x - self.y * b.y - self.z * b.z,
            x: self.w * b.x + self.x * b.w + self.y * b.z - self.z * b.y,
            y: self.w * b.y - self.x * b.z + self.y * b.w + self.z * b.x,
            z: self.w * b.z + self.x * b.y - self.y * b.x + self.z * b.w,
        }
    }
}

fn sample_haar_su2(rng: &mut SplitMix64) -> Quat {
    Quat::new(
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
    )
    .normalize()
}

fn sample_su2_kp(alpha: f64, rng: &mut SplitMix64) -> Quat {
    if alpha < 1e-12 {
        return sample_haar_su2(rng);
    }
    let a0 = if alpha < 1.5 {
        let lower = (-2.0 * alpha).exp();
        loop {
            let u = lower + (1.0 - lower) * rng.next_open_unit();
            let cand = 1.0 + u.ln() / alpha;
            if (-1.0..=1.0).contains(&cand) {
                let r = (1.0 - cand * cand).sqrt();
                if rng.next_open_unit() <= r {
                    break cand;
                }
            }
        }
    } else {
        loop {
            let u1 = rng.next_open_unit();
            let u2 = rng.next_open_unit();
            let u3 = rng.next_open_unit();
            let c = (2.0 * PI * u2).cos();
            let lam2 = -(u1.ln() + c * c * u3.ln()) / (2.0 * alpha);
            if lam2 > 1.0 {
                continue;
            }
            let acc = rng.next_open_unit();
            if acc * acc <= 1.0 - lam2 {
                break 1.0 - 2.0 * lam2;
            }
        }
    };
    let st = (1.0 - a0 * a0).max(0.0).sqrt();
    let cp = 2.0 * rng.next_open_unit() - 1.0;
    let sp = (1.0 - cp * cp).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.next_open_unit();
    Quat::new(a0, st * sp * phi.cos(), st * sp * phi.sin(), st * cp).normalize()
}

#[derive(Clone, Copy, Debug)]
struct Mat3C {
    re: [f64; 9],
    im: [f64; 9],
}

impl Mat3C {
    fn identity() -> Self {
        Self {
            re: [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0],
            im: [0.0; 9],
        }
    }

    fn zero() -> Self {
        Self { re: [0.0; 9], im: [0.0; 9] }
    }

    fn add(&self, o: &Self) -> Self {
        let mut r = [0.0; 9];
        let mut im = [0.0; 9];
        for i in 0..9 {
            r[i] = self.re[i] + o.re[i];
            im[i] = self.im[i] + o.im[i];
        }
        Self { re: r, im }
    }

    fn scale(&self, s: f64) -> Self {
        let mut r = [0.0; 9];
        let mut im = [0.0; 9];
        for i in 0..9 {
            r[i] = self.re[i] * s;
            im[i] = self.im[i] * s;
        }
        Self { re: r, im }
    }

    fn dag(&self) -> Self {
        let mut r = [0.0; 9];
        let mut im = [0.0; 9];
        for i in 0..3 {
            for j in 0..3 {
                r[i * 3 + j] = self.re[j * 3 + i];
                im[i * 3 + j] = -self.im[j * 3 + i];
            }
        }
        Self { re: r, im }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut r = [0.0; 9];
        let mut im = [0.0; 9];
        for i in 0..3 {
            for j in 0..3 {
                let mut sr = 0.0;
                let mut si = 0.0;
                for k in 0..3 {
                    let ar = self.re[i * 3 + k];
                    let ai = self.im[i * 3 + k];
                    let br = o.re[k * 3 + j];
                    let bi = o.im[k * 3 + j];
                    sr += ar * br - ai * bi;
                    si += ar * bi + ai * br;
                }
                r[i * 3 + j] = sr;
                im[i * 3 + j] = si;
            }
        }
        Self { re: r, im }
    }

    fn tr_re(&self) -> f64 {
        self.re[0] + self.re[4] + self.re[8]
    }

    fn project_su3(&self) -> Self {
        let mut n0 = 0.0;
        for c in 0..3 {
            n0 += self.re[c] * self.re[c] + self.im[c] * self.im[c];
        }
        let inv0 = 1.0 / n0.sqrt().max(1e-15);
        let mut r0r = [0.0; 3];
        let mut r0i = [0.0; 3];
        for c in 0..3 {
            r0r[c] = self.re[c] * inv0;
            r0i[c] = self.im[c] * inv0;
        }
        let mut dot_r = 0.0;
        let mut dot_i = 0.0;
        for c in 0..3 {
            dot_r += r0r[c] * self.re[3 + c] + r0i[c] * self.im[3 + c];
            dot_i += r0r[c] * self.im[3 + c] - r0i[c] * self.re[3 + c];
        }
        let mut r1r = [0.0; 3];
        let mut r1i = [0.0; 3];
        let mut n1 = 0.0;
        for c in 0..3 {
            r1r[c] = self.re[3 + c] - (dot_r * r0r[c] - dot_i * r0i[c]);
            r1i[c] = self.im[3 + c] - (dot_r * r0i[c] + dot_i * r0r[c]);
            n1 += r1r[c] * r1r[c] + r1i[c] * r1i[c];
        }
        let inv1 = 1.0 / n1.sqrt().max(1e-15);
        for c in 0..3 {
            r1r[c] *= inv1;
            r1i[c] *= inv1;
        }
        let mut r2r = [0.0; 3];
        let mut r2i = [0.0; 3];
        for c in 0..3 {
            let a = (c + 1) % 3;
            let b = (c + 2) % 3;
            let pr = (r0r[a] * r1r[b] - r0i[a] * r1i[b]) - (r0r[b] * r1r[a] - r0i[b] * r1i[a]);
            let pi = (r0r[a] * r1i[b] + r0i[a] * r1r[b]) - (r0r[b] * r1i[a] + r0i[b] * r1r[a]);
            r2r[c] = pr;
            r2i[c] = -pi;
        }
        Self {
            re: [r0r[0], r0r[1], r0r[2], r1r[0], r1r[1], r1r[2], r2r[0], r2r[1], r2r[2]],
            im: [r0i[0], r0i[1], r0i[2], r1i[0], r1i[1], r1i[2], r2i[0], r2i[1], r2i[2]],
        }
    }

    fn from_su2_sub(q: Quat, p: usize, q_idx: usize) -> Self {
        let mut m = Self::identity();
        m.re[p * 3 + p] = q.w;
        m.im[p * 3 + p] = q.z;
        m.re[p * 3 + q_idx] = q.y;
        m.im[p * 3 + q_idx] = q.x;
        m.re[q_idx * 3 + p] = -q.y;
        m.im[q_idx * 3 + p] = q.x;
        m.re[q_idx * 3 + q_idx] = q.w;
        m.im[q_idx * 3 + q_idx] = -q.z;
        m
    }

    fn random_haar(rng: &mut SplitMix64) -> Self {
        let r01 = Self::from_su2_sub(sample_haar_su2(rng), 0, 1);
        let r02 = Self::from_su2_sub(sample_haar_su2(rng), 0, 2);
        let r12 = Self::from_su2_sub(sample_haar_su2(rng), 1, 2);
        r01.mul(&r02).mul(&r12).project_su3()
    }
}

struct SimpleTimeSliceD4Torus {
    dims: [usize; 4],
    vol: usize,
    lt: usize,
    self_loops: usize,
    two_cycles: usize,
    straddling_t0: usize,
    straddling_t_half: usize,
    matching_links_t0: usize,
    matching_shared_vertices: usize,
    matching_shared_triangles_4d: usize,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    /// Positive spatial directions (d in 0..12 with root[0] == 0): 6 spatial dirs
    spatial_pos_dirs: Vec<usize>,
    /// For each positive spatial dir d, the 4 intra-slice spatial staples (d3, d2) strictly inside x_0 = t
    spatial_staples: BTreeMap<usize, [(usize, usize); 4]>,
    triangles: Vec<(usize, usize, usize, usize)>,
    spatial_tris_by_t: Vec<Vec<(usize, usize, usize, usize)>>,
}

impl SimpleTimeSliceD4Torus {
    fn new(dims: [usize; 4]) -> Self {
        assert!(dims.iter().all(|&l| l >= 4 && l % 2 == 0));
        let mut coords: Vec<[usize; 4]> = Vec::new();
        let mut coord_to_idx: BTreeMap<[usize; 4], usize> = BTreeMap::new();
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let idx = coords.len();
                            let c = [x0, x1, x2, x3];
                            coords.push(c);
                            coord_to_idx.insert(c, idx);
                        }
                    }
                }
            }
        }
        let vol = coords.len();
        let lt = dims[0];
        let site_t: Vec<usize> = coords.iter().map(|c| c[0]).collect();

        let mut shift = vec![0usize; vol * 24];
        let mut self_loops = 0usize;
        let mut two_cycles = 0usize;
        for (s, &c) in coords.iter().enumerate() {
            let mut seen_nbrs = BTreeSet::new();
            for d in 0..24 {
                let r = d4_roots()[d];
                let nc = [
                    (c[0] as i32 + r[0]).rem_euclid(dims[0] as i32) as usize,
                    (c[1] as i32 + r[1]).rem_euclid(dims[1] as i32) as usize,
                    (c[2] as i32 + r[2]).rem_euclid(dims[2] as i32) as usize,
                    (c[3] as i32 + r[3]).rem_euclid(dims[3] as i32) as usize,
                ];
                let tgt = *coord_to_idx.get(&nc).expect("D4 shift must land on D4");
                if tgt == s {
                    self_loops += 1;
                }
                if !seen_nbrs.insert(tgt) {
                    two_cycles += 1;
                }
                shift[s * 24 + d] = tgt;
            }
        }
        assert_eq!(self_loops, 0, "MC lattice must have 0 self-loops");
        assert_eq!(two_cycles, 0, "MC lattice must have 0 2-cycles");

        let mut staples = [[(0usize, 0usize); 8]; 12];
        let mut spatial_pos_dirs = Vec::new();
        let mut spatial_staples = BTreeMap::new();
        for d in 0..12 {
            let r1 = d4_roots()[d];
            if r1[0] == 0 {
                spatial_pos_dirs.push(d);
            }
            let mut found = Vec::new();
            let mut found_sp = Vec::new();
            for dir2 in 0..24 {
                let r2 = d4_roots()[dir2];
                if dot4(r1, r2) == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let d3 = find_d4_root(diff).unwrap();
                    found.push((d3, dir2));
                    if r1[0] == 0 && r2[0] == 0 {
                        found_sp.push((d3, dir2));
                    }
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
            if r1[0] == 0 {
                assert_eq!(found_sp.len(), 4);
                spatial_staples.insert(d, [found_sp[0], found_sp[1], found_sp[2], found_sp[3]]);
            }
        }
        assert_eq!(spatial_pos_dirs.len(), 6);

        let mut seen = BTreeSet::new();
        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t = vec![Vec::new(); lt];
        let mut straddling_t0 = 0usize;
        let mut straddling_t_half = 0usize;
        let half_t = lt / 2;

        for s in 0..vol {
            for d1 in 0..12 {
                let s1 = shift[s * 24 + d1];
                for &(d3, d2) in &staples[d1] {
                    let s2 = shift[s * 24 + d2];
                    let mut verts = [s, s1, s2];
                    verts.sort_unstable();
                    if seen.insert(verts) {
                        let tri = (s, d1, d2, d3);
                        triangles.push(tri);
                        let ts = [site_t[s], site_t[s1], site_t[s2]];
                        if ts[0] == ts[1] && ts[1] == ts[2] {
                            spatial_tris_by_t[ts[0]].push(tri);
                        }
                        // Check straddling x_0 = 0: vertices on BOTH side {1..half_t-1} and {half_t+1..lt-1}
                        let has_pos = ts.iter().any(|&t| t > 0 && t < half_t);
                        let has_neg = ts.iter().any(|&t| t > half_t);
                        if has_pos && has_neg {
                            straddling_t0 += 1;
                            straddling_t_half += 1;
                        }
                        // Also check direct jump across t = 0 (t = lt-1 and t = 1) or t = half_t (half_t-1 and half_t+1)
                        if ts.contains(&(lt - 1)) && ts.contains(&1) {
                            straddling_t0 += 1;
                        }
                        if ts.contains(&(half_t - 1)) && ts.contains(&(half_t + 1)) {
                            straddling_t_half += 1;
                        }
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);
        assert_eq!(straddling_t0, 0, "Zero triangles may straddle x_0 = 0");
        assert_eq!(straddling_t_half, 0, "Zero triangles may straddle x_0 = T/2");
        let expected_sp = 8 * (vol / lt);
        for t in 0..lt {
            assert_eq!(spatial_tris_by_t[t].len(), expected_sp);
        }

        // Construct and verify exact vertex-disjoint perfect matching I_0 in T_0 = {x_0 = 0}:
        // Links (x, x + (0, 1, 1, 0)) for sites x in T_0 with x_1 in {0, 2, ..., L1-2}.
        let d_match = find_d4_root([0, 1, 1, 0]).unwrap();
        assert!(d_match < 12);
        let mut match_links: Vec<(usize, usize)> = Vec::new();
        let mut match_verts: BTreeSet<usize> = BTreeSet::new();
        let mut matching_shared_vertices = 0usize;
        for (s, &c) in coords.iter().enumerate() {
            if c[0] == 0 && (c[1] % 2 == 0) {
                let tgt = shift[s * 24 + d_match];
                if !match_verts.insert(s) {
                    matching_shared_vertices += 1;
                }
                if !match_verts.insert(tgt) {
                    matching_shared_vertices += 1;
                }
                match_links.push((s, tgt));
            }
        }
        assert_eq!(match_links.len(), (vol / lt) / 2);
        assert_eq!(matching_shared_vertices, 0);
        // Verify ZERO 4D triangles (spatial OR temporal!) contain >= 2 links from I_0
        let match_edge_set: BTreeSet<(usize, usize)> = match_links
            .iter()
            .map(|&(a, b)| if a < b { (a, b) } else { (b, a) })
            .collect();
        let mut matching_shared_triangles_4d = 0usize;
        for &(s, d1, d2, _) in &triangles {
            let s1 = shift[s * 24 + d1];
            let s2 = shift[s * 24 + d2];
            let edges = [
                if s < s1 { (s, s1) } else { (s1, s) },
                if s < s2 { (s, s2) } else { (s2, s) },
                if s1 < s2 { (s1, s2) } else { (s2, s1) },
            ];
            let count = edges.iter().filter(|e| match_edge_set.contains(e)).count();
            if count >= 2 {
                matching_shared_triangles_4d += 1;
            }
        }
        assert_eq!(matching_shared_triangles_4d, 0);

        Self {
            dims,
            vol,
            lt,
            self_loops,
            two_cycles,
            straddling_t0,
            straddling_t_half,
            matching_links_t0: match_links.len(),
            matching_shared_vertices,
            matching_shared_triangles_4d,
            shift,
            staples,
            spatial_pos_dirs,
            spatial_staples,
            triangles,
            spatial_tris_by_t,
        }
    }

    #[inline]
    fn get_su2(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        if d < 12 {
            links[s * 12 + d]
        } else {
            let sp = self.shift[s * 24 + d];
            links[sp * 12 + (d - 12)].conj()
        }
    }

    #[inline]
    fn tri_w_su2(&self, links: &[Quat], tri: (usize, usize, usize, usize)) -> f64 {
        let (s, d1, d2, d3) = tri;
        let s1 = self.shift[s * 24 + d1];
        self.get_su2(links, s, d1)
            .mul(self.get_su2(links, s1, d3))
            .mul(self.get_su2(links, s, d2).conj())
            .w
    }

    fn staple_sum_su2(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        let s1 = self.shift[s * 24 + d];
        let mut sum = Quat::ZERO;
        for &(d3, d2) in &self.staples[d] {
            let st = self.get_su2(links, s1, d3).mul(self.get_su2(links, s, d2).conj());
            sum = sum.add(st);
        }
        sum
    }

    /// Strictly intra-slice spatial APE smearing (touches ONLY spatial links inside x_0 = t;
    /// ZERO temporal links touched -> preserves exact H_0 site-reflection positivity!).
    fn ape_smear_spatial_su2(&self, links: &[Quat], alpha: f64, steps: usize) -> Vec<Quat> {
        let mut cur = links.to_vec();
        let mut next = links.to_vec();
        for _ in 0..steps {
            for s in 0..self.vol {
                for &d in &self.spatial_pos_dirs {
                    let s1 = self.shift[s * 24 + d];
                    let mut st_sum = Quat::ZERO;
                    for &(d3, d2) in &self.spatial_staples[&d] {
                        // Oriented staple matching U_d: U_{s, d2} * U_{s1, d3}^dag
                        let st = self.get_su2(&cur, s, d2).mul(self.get_su2(&cur, s1, d3).conj());
                        st_sum = st_sum.add(st);
                    }
                    let u = cur[s * 12 + d];
                    next[s * 12 + d] = u.scale(1.0 - alpha).add(st_sum.scale(alpha * 0.25)).normalize();
                }
            }
            std::mem::swap(&mut cur, &mut next);
        }
        cur
    }

    fn sweep_su2_hb_or(&self, links: &mut [Quat], beta: f64, rng: &mut SplitMix64) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su2(links, s, d);
                let k = st.norm_sq().sqrt();
                links[s * 12 + d] = if k < 1e-13 {
                    sample_haar_su2(rng)
                } else {
                    let w = st.conj().scale(1.0 / k);
                    sample_su2_kp(beta * k, rng).mul(w).normalize()
                };
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su2(links, s, d);
                let k = st.norm_sq().sqrt();
                if k > 1e-13 {
                    let w = st.conj().scale(1.0 / k);
                    let u = links[s * 12 + d];
                    let uw = u.dot(w);
                    links[s * 12 + d] = Quat::new(
                        2.0 * uw * w.w - u.w,
                        2.0 * uw * w.x - u.x,
                        2.0 * uw * w.y - u.y,
                        2.0 * uw * w.z - u.z,
                    )
                    .normalize();
                }
            }
        }
    }

    #[inline]
    fn get_su3(&self, links: &[Mat3C], s: usize, d: usize) -> Mat3C {
        if d < 12 {
            links[s * 12 + d]
        } else {
            let sp = self.shift[s * 24 + d];
            links[sp * 12 + (d - 12)].dag()
        }
    }

    #[inline]
    fn tri_w_su3(&self, links: &[Mat3C], tri: (usize, usize, usize, usize)) -> f64 {
        let (s, d1, d2, d3) = tri;
        let s1 = self.shift[s * 24 + d1];
        self.get_su3(links, s, d1)
            .mul(&self.get_su3(links, s1, d3))
            .mul(&self.get_su3(links, s, d2).dag())
            .tr_re()
            / 3.0
    }

    fn staple_sum_su3(&self, links: &[Mat3C], s: usize, d: usize) -> Mat3C {
        let s1 = self.shift[s * 24 + d];
        let mut sum = Mat3C::zero();
        for &(d3, d2) in &self.staples[d] {
            let st = self.get_su3(links, s1, d3).mul(&self.get_su3(links, s, d2).dag());
            sum = sum.add(&st);
        }
        sum
    }

    fn ape_smear_spatial_su3(&self, links: &[Mat3C], alpha: f64, steps: usize) -> Vec<Mat3C> {
        let mut cur = links.to_vec();
        let mut next = links.to_vec();
        for _ in 0..steps {
            for s in 0..self.vol {
                for &d in &self.spatial_pos_dirs {
                    let s1 = self.shift[s * 24 + d];
                    let mut st_sum = Mat3C::zero();
                    for &(d3, d2) in &self.spatial_staples[&d] {
                        let st = self.get_su3(&cur, s, d2).mul(&self.get_su3(&cur, s1, d3).dag());
                        st_sum = st_sum.add(&st);
                    }
                    let u = cur[s * 12 + d];
                    next[s * 12 + d] = u.scale(1.0 - alpha).add(&st_sum.scale(alpha * 0.25)).project_su3();
                }
            }
            std::mem::swap(&mut cur, &mut next);
        }
        cur
    }

    fn sweep_su3_cm_hb_or(&self, links: &mut [Mat3C], beta: f64, rng: &mut SplitMix64) {
        let subs = [(0usize, 1usize), (0, 2), (1, 2)];
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su3(links, s, d);
                let mut u = links[s * 12 + d];
                for &(p, q_idx) in &subs {
                    let w = u.mul(&st);
                    let q_st = Quat::new(
                        0.5 * (w.re[p * 3 + p] + w.re[q_idx * 3 + q_idx]),
                        0.5 * (w.im[p * 3 + q_idx] + w.im[q_idx * 3 + p]),
                        0.5 * (w.re[p * 3 + q_idx] - w.re[q_idx * 3 + p]),
                        0.5 * (w.im[p * 3 + p] - w.im[q_idx * 3 + q_idx]),
                    );
                    let k = q_st.norm_sq().sqrt();
                    let r_q = if k < 1e-13 {
                        sample_haar_su2(rng)
                    } else {
                        let v = q_st.conj().scale(1.0 / k);
                        sample_su2_kp((2.0 * beta / 3.0) * k, rng).mul(v).normalize()
                    };
                    u = Mat3C::from_su2_sub(r_q, p, q_idx).mul(&u);
                }
                links[s * 12 + d] = u.project_su3();
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su3(links, s, d);
                let mut u = links[s * 12 + d];
                for &(p, q_idx) in &subs {
                    let w = u.mul(&st);
                    let q_st = Quat::new(
                        0.5 * (w.re[p * 3 + p] + w.re[q_idx * 3 + q_idx]),
                        0.5 * (w.im[p * 3 + q_idx] + w.im[q_idx * 3 + p]),
                        0.5 * (w.re[p * 3 + q_idx] - w.re[q_idx * 3 + p]),
                        0.5 * (w.im[p * 3 + p] - w.im[q_idx * 3 + q_idx]),
                    );
                    let k = q_st.norm_sq().sqrt();
                    if k > 1e-13 {
                        let v = q_st.conj().scale(1.0 / k);
                        let r_q = Quat::new(
                            2.0 * v.w * v.w - 1.0,
                            2.0 * v.w * v.x,
                            2.0 * v.w * v.y,
                            2.0 * v.w * v.z,
                        )
                        .normalize();
                        u = Mat3C::from_su2_sub(r_q, p, q_idx).mul(&u);
                    }
                }
                links[s * 12 + d] = u.project_su3();
            }
        }
    }
}

#[derive(Clone, Debug)]
struct ZeroMomSample {
    u_p: f64,
    w_p_sq: f64,
    slice_raw: Vec<f64>,
    slice_smear: Vec<f64>,
}

fn measure_zero_mom_su2(lat: &SimpleTimeSliceD4Torus, links: &[Quat]) -> ZeroMomSample {
    let mut u_sum = 0.0;
    let mut u_sq_sum = 0.0;
    for &tri in &lat.triangles {
        let w = lat.tri_w_su2(links, tri);
        u_sum += w;
        u_sq_sum += w * w;
    }
    let inv_nt = 1.0 / (lat.triangles.len() as f64);
    let mut slice_raw = vec![0.0f64; lat.lt];
    for t in 0..lat.lt {
        let mut s = 0.0;
        for &tri in &lat.spatial_tris_by_t[t] {
            s += lat.tri_w_su2(links, tri);
        }
        slice_raw[t] = s / (lat.spatial_tris_by_t[t].len() as f64);
    }
    let smeared = lat.ape_smear_spatial_su2(links, 0.50, 3);
    let mut slice_smear = vec![0.0f64; lat.lt];
    for t in 0..lat.lt {
        let mut s = 0.0;
        for &tri in &lat.spatial_tris_by_t[t] {
            s += lat.tri_w_su2(&smeared, tri);
        }
        slice_smear[t] = s / (lat.spatial_tris_by_t[t].len() as f64);
    }
    ZeroMomSample { u_p: u_sum * inv_nt, w_p_sq: u_sq_sum * inv_nt, slice_raw, slice_smear }
}

fn measure_zero_mom_su3(lat: &SimpleTimeSliceD4Torus, links: &[Mat3C]) -> ZeroMomSample {
    let mut u_sum = 0.0;
    let mut u_sq_sum = 0.0;
    for &tri in &lat.triangles {
        let w = lat.tri_w_su3(links, tri);
        u_sum += w;
        u_sq_sum += w * w;
    }
    let inv_nt = 1.0 / (lat.triangles.len() as f64);
    let mut slice_raw = vec![0.0f64; lat.lt];
    for t in 0..lat.lt {
        let mut s = 0.0;
        for &tri in &lat.spatial_tris_by_t[t] {
            s += lat.tri_w_su3(links, tri);
        }
        slice_raw[t] = s / (lat.spatial_tris_by_t[t].len() as f64);
    }
    let smeared = lat.ape_smear_spatial_su3(links, 0.50, 3);
    let mut slice_smear = vec![0.0f64; lat.lt];
    for t in 0..lat.lt {
        let mut s = 0.0;
        for &tri in &lat.spatial_tris_by_t[t] {
            s += lat.tri_w_su3(&smeared, tri);
        }
        slice_smear[t] = s / (lat.spatial_tris_by_t[t].len() as f64);
    }
    ZeroMomSample { u_p: u_sum * inv_nt, w_p_sq: u_sq_sum * inv_nt, slice_raw, slice_smear }
}

#[derive(Clone, Debug, Serialize)]
struct HankelChannelJson {
    g_0pp: [f64; 5],
    g_0pp_se: [f64; 5],
    r1_0pp: f64,
    r1_0pp_se: f64,
    r2_0pp: f64,
    r2_0pp_se: f64,
    hankel_h0_3x3_eigs: [f64; 3],
    hankel_h0_psd_within_3se: bool,
    hankel_h1_2x2_eigs: [f64; 2],
    hankel_h1_psd_within_3se: bool,
    m_eff_0: Option<f64>,
    m_eff_0_se: Option<f64>,
    m_eff_1: Option<f64>,
    m_eff_1_se: Option<f64>,
    m_eff_2: Option<f64>,
    m_eff_2_se: Option<f64>,
    m_eff_monotone_where_resolved: bool,
    // Paired live-MC negative controls on the exact same ensemble:
    broken_shift_hankel_h0_min_eig: f64,
    broken_shift_hankel_fails_psd: bool,
    staggered_alt_h0_min_eig: f64,
    staggered_alt_h1_min_eig: f64,
    staggered_alt_h1_fails_psd: bool,
}

#[derive(Clone, Debug, Serialize)]
struct McZeroMomSummaryJson {
    lattice_dims: [usize; 4],
    sites: usize,
    triangles: usize,
    spatial_triangles_per_slice: usize,
    u_p_mean: f64,
    u_p_se: f64,
    c_loc_0_mean: f64,
    c_loc_0_se: f64,
    hot_cold_diff: f64,
    raw_0pp: HankelChannelJson,
    smeared_0pp: HankelChannelJson,
}

fn summarize_hankel_channel(
    lat: &SimpleTimeSliceD4Torus,
    all: &[&ZeroMomSample],
    use_smear: bool,
) -> HankelChannelJson {
    let n_tot = all.len();
    let n_blocks = 10usize.min(n_tot);
    let blk_sz = n_tot / n_blocks;
    let used = n_blocks * blk_sz;
    let slice_n = lat.spatial_tris_by_t[0].len() as f64;

    let eval_g = |items: &[&ZeroMomSample]| -> [f64; 5] {
        let mut mean = 0.0;
        for s in items {
            let v = if use_smear { &s.slice_smear } else { &s.slice_raw };
            for &x in v {
                mean += x;
            }
        }
        mean /= (items.len() * lat.lt) as f64;
        let mut g = [0.0f64; 5];
        for tau in 0..5 {
            let mut acc = 0.0;
            for s in items {
                let v = if use_smear { &s.slice_smear } else { &s.slice_raw };
                for t in 0..lat.lt {
                    acc += (v[t] - mean) * (v[(t + tau) % lat.lt] - mean);
                }
            }
            g[tau] = slice_n * acc / ((items.len() * lat.lt) as f64);
        }
        g
    };

    let g_full = eval_g(&all[..used]);
    let mut jk_g: [Vec<f64>; 5] = [Vec::new(), Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    let mut jk_r1 = Vec::new();
    let mut jk_r2 = Vec::new();
    let mut jk_m0 = Vec::new();
    let mut jk_m1 = Vec::new();
    let mut jk_m2 = Vec::new();

    for b in 0..n_blocks {
        let mut sub: Vec<&ZeroMomSample> = Vec::with_capacity(used - blk_sz);
        sub.extend_from_slice(&all[0..(b * blk_sz)]);
        sub.extend_from_slice(&all[((b + 1) * blk_sz)..used]);
        let g = eval_g(&sub);
        for tau in 0..5 {
            jk_g[tau].push(g[tau]);
        }
        jk_r1.push(g[1] / g[0].max(1e-15));
        jk_r2.push(g[2] / g[0].max(1e-15));
        if g[0] > 1e-12 && g[1] > 1e-12 {
            jk_m0.push(-(g[1] / g[0]).ln());
        }
        if g[1] > 1e-12 && g[2] > 1e-12 {
            jk_m1.push(-(g[2] / g[1]).ln());
        }
        if g[2] > 1e-12 && g[3] > 1e-12 {
            jk_m2.push(-(g[3] / g[2]).ln());
        }
    }

    let jk_se = |vals: &[f64]| -> f64 {
        let nb = vals.len();
        if nb < 2 {
            return 0.0;
        }
        let m = vals.iter().sum::<f64>() / (nb as f64);
        let f = ((nb - 1) as f64) / (nb as f64);
        (f * vals.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()).sqrt()
    };

    let g_se = [
        jk_se(&jk_g[0]),
        jk_se(&jk_g[1]),
        jk_se(&jk_g[2]),
        jk_se(&jk_g[3]),
        jk_se(&jk_g[4]),
    ];

    let h0_mat = vec![
        vec![g_full[0], g_full[1], g_full[2]],
        vec![g_full[1], g_full[2], g_full[3]],
        vec![g_full[2], g_full[3], g_full[4]],
    ];
    let h0_eigs_v = real_sym_eigs_sorted(&h0_mat);
    let h0_eigs = [h0_eigs_v[0], h0_eigs_v[1], h0_eigs_v[2]];
    let max_se = g_se.iter().copied().fold(0.0f64, f64::max);
    let h0_psd_ok = h0_eigs[0] >= -3.0 * max_se - 1e-9;

    let h1_mat = vec![vec![g_full[1], g_full[2]], vec![g_full[2], g_full[3]]];
    let h1_eigs_v = real_sym_eigs_sorted(&h1_mat);
    let h1_eigs = [h1_eigs_v[0], h1_eigs_v[1]];
    let h1_psd_ok = h1_eigs[0] >= -3.0 * max_se - 1e-9;

    let m_eff_0 = if g_full[0] > 1e-12 && g_full[1] > 1e-12 {
        Some(-(g_full[1] / g_full[0]).ln())
    } else {
        None
    };
    let m_eff_0_se = if m_eff_0.is_some() && jk_m0.len() == n_blocks {
        Some(jk_se(&jk_m0))
    } else {
        None
    };
    let m_eff_1 = if g_full[1] > 1e-12 && g_full[2] > 1e-12 {
        Some(-(g_full[2] / g_full[1]).ln())
    } else {
        None
    };
    let m_eff_1_se = if m_eff_1.is_some() && jk_m1.len() == n_blocks {
        Some(jk_se(&jk_m1))
    } else {
        None
    };
    let m_eff_2 = if g_full[2] > 1e-12 && g_full[3] > 1e-12 {
        Some(-(g_full[3] / g_full[2]).ln())
    } else {
        None
    };
    let m_eff_2_se = if m_eff_2.is_some() && jk_m2.len() == n_blocks {
        Some(jk_se(&jk_m2))
    } else {
        None
    };

    // Monotonicity check where consecutive effective masses are both resolved (> 2-sigma positive correlators)
    let mut mono_ok = true;
    if let (Some(m0), Some(m1)) = (m_eff_0, m_eff_1) {
        if g_full[2] > 2.0 * g_se[2] {
            let tol = 2.0 * m_eff_0_se.unwrap_or(0.0).hypot(m_eff_1_se.unwrap_or(0.0)) + 1e-6;
            if m1 > m0 + tol {
                mono_ok = false;
            }
        }
    }
    if let (Some(m1), Some(m2)) = (m_eff_1, m_eff_2) {
        if g_full[3] > 2.0 * g_se[3] {
            let tol = 2.0 * m_eff_1_se.unwrap_or(0.0).hypot(m_eff_2_se.unwrap_or(0.0)) + 1e-6;
            if m2 > m1 + tol {
                mono_ok = false;
            }
        }
    }

    // Paired live-MC negative control 1: 1-slice broken time-reflection cross-correlator
    // G_bad(tau) = <O(t) O(t + tau - 1)> = G(|tau - 1|): [G(1), G(0), G(1), G(2), G(3)]
    let bad_h0 = vec![
        vec![g_full[1], g_full[0], g_full[1]],
        vec![g_full[0], g_full[1], g_full[2]],
        vec![g_full[1], g_full[2], g_full[3]],
    ];
    let bad_h0_min_eig = real_sym_eigs_sorted(&bad_h0)[0];

    // Paired live-MC negative control 2: staggered alternating-sign operator O_alt(t) = (-1)^t O(t)
    // G_alt(tau) = (-1)^tau G(tau): H^(0)_alt stays congruent to H^(0) (PSD), while H^(1)_alt flips negative!
    let alt_h0 = vec![
        vec![g_full[0], -g_full[1], g_full[2]],
        vec![-g_full[1], g_full[2], -g_full[3]],
        vec![g_full[2], -g_full[3], g_full[4]],
    ];
    let alt_h0_min_eig = real_sym_eigs_sorted(&alt_h0)[0];
    let alt_h1 = vec![vec![-g_full[1], g_full[2]], vec![g_full[2], -g_full[3]]];
    let alt_h1_min_eig = real_sym_eigs_sorted(&alt_h1)[0];

    HankelChannelJson {
        g_0pp: g_full,
        g_0pp_se: g_se,
        r1_0pp: g_full[1] / g_full[0].max(1e-15),
        r1_0pp_se: jk_se(&jk_r1),
        r2_0pp: g_full[2] / g_full[0].max(1e-15),
        r2_0pp_se: jk_se(&jk_r2),
        hankel_h0_3x3_eigs: h0_eigs,
        hankel_h0_psd_within_3se: h0_psd_ok,
        hankel_h1_2x2_eigs: h1_eigs,
        hankel_h1_psd_within_3se: h1_psd_ok,
        m_eff_0,
        m_eff_0_se,
        m_eff_1,
        m_eff_1_se,
        m_eff_2,
        m_eff_2_se,
        m_eff_monotone_where_resolved: mono_ok,
        broken_shift_hankel_h0_min_eig: bad_h0_min_eig,
        broken_shift_hankel_fails_psd: bad_h0_min_eig < -0.5 * g_full[0],
        staggered_alt_h0_min_eig: alt_h0_min_eig,
        staggered_alt_h1_min_eig: alt_h1_min_eig,
        staggered_alt_h1_fails_psd: alt_h1_min_eig < 0.0,
    }
}

fn summarize_mc_samples(
    lat: &SimpleTimeSliceD4Torus,
    cold: &[ZeroMomSample],
    hot: &[ZeroMomSample],
) -> McZeroMomSummaryJson {
    let u_cold = cold.iter().map(|s| s.u_p).sum::<f64>() / (cold.len() as f64);
    let u_hot = hot.iter().map(|s| s.u_p).sum::<f64>() / (hot.len() as f64);
    let mut all: Vec<&ZeroMomSample> = Vec::with_capacity(cold.len() + hot.len());
    all.extend(cold.iter());
    all.extend(hot.iter());
    let n_tot = all.len();
    let n_blocks = 10usize.min(n_tot);
    let blk_sz = n_tot / n_blocks;
    let used = n_blocks * blk_sz;

    let eval_uc = |items: &[&ZeroMomSample]| -> (f64, f64) {
        let inv = 1.0 / (items.len() as f64);
        let u = items.iter().map(|s| s.u_p).sum::<f64>() * inv;
        let w2 = items.iter().map(|s| s.w_p_sq).sum::<f64>() * inv;
        (u, w2 - u * u)
    };
    let (u_full, c0_full) = eval_uc(&all[..used]);
    let mut jk_u = Vec::with_capacity(n_blocks);
    let mut jk_c0 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let mut sub: Vec<&ZeroMomSample> = Vec::with_capacity(used - blk_sz);
        sub.extend_from_slice(&all[0..(b * blk_sz)]);
        sub.extend_from_slice(&all[((b + 1) * blk_sz)..used]);
        let (u, c0) = eval_uc(&sub);
        jk_u.push(u);
        jk_c0.push(c0);
    }
    let jk_se = |vals: &[f64]| -> f64 {
        let nb = vals.len();
        let m = vals.iter().sum::<f64>() / (nb as f64);
        let f = ((nb - 1) as f64) / (nb as f64);
        (f * vals.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()).sqrt()
    };

    McZeroMomSummaryJson {
        lattice_dims: lat.dims,
        sites: lat.vol,
        triangles: lat.triangles.len(),
        spatial_triangles_per_slice: lat.spatial_tris_by_t[0].len(),
        u_p_mean: u_full,
        u_p_se: jk_se(&jk_u),
        c_loc_0_mean: c0_full,
        c_loc_0_se: jk_se(&jk_c0),
        hot_cold_diff: (u_cold - u_hot).abs(),
        raw_0pp: summarize_hankel_channel(lat, &all, false),
        smeared_0pp: summarize_hankel_channel(lat, &all, true),
    }
}

fn run_su2_zero_mom_mc(
    lat: &SimpleTimeSliceD4Torus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> McZeroMomSummaryJson {
    let run_branch = |hot: bool, s: u64| -> Vec<ZeroMomSample> {
        let mut rng = SplitMix64::new(s);
        let mut links = if hot {
            (0..(lat.vol * 12)).map(|_| sample_haar_su2(&mut rng)).collect()
        } else {
            vec![Quat::ID; lat.vol * 12]
        };
        for _ in 0..n_therm {
            lat.sweep_su2_hb_or(&mut links, beta, &mut rng);
        }
        let mut out = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep_su2_hb_or(&mut links, beta, &mut rng);
            out.push(measure_zero_mom_su2(lat, &links));
        }
        out
    };
    let cold = run_branch(false, seed ^ 0xA5A5_1111);
    let hot = run_branch(true, seed ^ 0x5A5A_2222);
    summarize_mc_samples(lat, &cold, &hot)
}

fn run_su3_zero_mom_mc(
    lat: &SimpleTimeSliceD4Torus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> McZeroMomSummaryJson {
    let run_branch = |hot: bool, s: u64| -> Vec<ZeroMomSample> {
        let mut rng = SplitMix64::new(s);
        let mut links = if hot {
            (0..(lat.vol * 12)).map(|_| Mat3C::random_haar(&mut rng)).collect()
        } else {
            vec![Mat3C::identity(); lat.vol * 12]
        };
        for _ in 0..n_therm {
            lat.sweep_su3_cm_hb_or(&mut links, beta, &mut rng);
        }
        let mut out = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep_su3_cm_hb_or(&mut links, beta, &mut rng);
            out.push(measure_zero_mom_su3(lat, &links));
        }
        out
    };
    let cold = run_branch(false, seed ^ 0xC3C3_3333);
    let hot = run_branch(true, seed ^ 0x3C3C_4444);
    summarize_mc_samples(lat, &cold, &hot)
}

#[derive(Clone, Debug, Serialize)]
struct ZeroMomSweepRowJson {
    beta_num: i64,
    beta_den: i64,
    beta: f64,
    // SU(2) 27-var Zero-Momentum 0++ SDP + MC
    su2_u_p_bracket: [f64; 2],
    su2_c0_hi: f64,
    su2_s_sp_scaled_lo: f64,
    su2_v_0pp_floor: f64,
    su2_r1_0pp_rat_num: String,
    su2_r1_0pp_rat_den: String,
    su2_r1_0pp_upper: f64,
    su2_m_eff_0pp_0_lower: f64,
    su2_mc: McZeroMomSummaryJson,
    su2_mc_u_inside: bool,
    su2_mc_g0_inside: bool,
    su2_mc_r1_inside: bool,
    su2_mc_r2_inside: bool,
    // SU(3) 18-var Zero-Momentum 0++ SDP + MC
    su3_u_p_bracket: [f64; 2],
    su3_c0_hi: f64,
    su3_v_0pp_floor: f64,
    su3_v_0pp_num: i64,
    su3_v_0pp_den: i64,
    su3_r1_0pp_rat_num: String,
    su3_r1_0pp_rat_den: String,
    su3_r1_0pp_upper: f64,
    su3_m_eff_0pp_0_lower: f64,
    su3_mc: McZeroMomSummaryJson,
    su3_mc_u_inside: bool,
    su3_mc_g0_inside: bool,
    su3_mc_r1_inside: bool,
    su3_mc_r2_inside: bool,
}

#[derive(Clone, Debug, Serialize)]
struct ZeroMomLeanCertEntryJson {
    beta_num: i64,
    beta_den: i64,
    beta: f64,
    n_sp: i64,
    // Direct 27-variable SU(2) SDP rational LDL^T dual certificates with active 3x3 H_0 Hankel block
    su2_direct_r1_num: i64,
    su2_direct_r1_den: i64,
    su2_direct_r1_spec: SparseProblemSpecJson,
    su2_direct_r1_cert: CertJson,
    su2_direct_r2_num: i64,
    su2_direct_r2_den: i64,
    su2_direct_r2_spec: SparseProblemSpecJson,
    su2_direct_r2_cert: CertJson,
    // Exact SU(2) C_loc(0)_hi + s_sp_lo rational certs + exact Schur contraction
    su2_c0_hi_spec: SparseProblemSpecJson,
    su2_c0_hi_cert: CertJson,
    su2_s_sp_lo_spec: SparseProblemSpecJson,
    su2_s_sp_lo_cert: CertJson,
    // Exact SU(3) 18-var C_loc(0)_hi rational cert (with 3x3 H_0 Hankel block) + exact Schur contraction
    su3_c0_hi_spec: SparseProblemSpecJson,
    su3_c0_hi_cert: CertJson,
    su3_v_0pp_num: i64,
    su3_v_0pp_den: i64,
    su3_r1_0pp_upper_num: String,
    su3_r1_0pp_upper_den: String,
}

#[derive(Clone, Debug, Serialize)]
struct Part1NegativeControlsJson {
    broken_hankel_sdp_primal_res: f64,
    broken_hankel_sdp_infeasible: bool,
    broken_contraction_sdp_primal_res: f64,
    broken_contraction_sdp_infeasible: bool,
    all_live_mc_broken_shift_hankel_fail_psd: bool,
    all_live_mc_staggered_h1_fail_psd: bool,
    power_law_countermodel_m_eff_0: f64,
    power_law_countermodel_m_eff_1: f64,
    power_law_countermodel_m_eff_100: f64,
}

#[derive(Clone, Debug, Serialize)]
struct Part1ResultJson {
    sweep: Vec<ZeroMomSweepRowJson>,
    lean_certificates: Vec<ZeroMomLeanCertEntryJson>,
    negative_controls: Part1NegativeControlsJson,
    all_mc_inside_certified_brackets: bool,
    all_mc_h0_hankel_psd_within_3se: bool,
    all_mc_m_eff_monotone_where_resolved: bool,
}

fn run_part_1(lat: &SimpleTimeSliceD4Torus, mode: &str) -> Part1ResultJson {
    let is_smoke = mode == "smoke";
    let n_sp = lat.spatial_tris_by_t[0].len() as i128; // 256 on [8,4,4,4]
    let betas: Vec<(i128, i128)> = if is_smoke {
        vec![(1, 2), (1, 1), (2, 1), (4, 1)]
    } else {
        vec![(1, 2), (1, 1), (3, 2), (2, 1), (3, 1), (4, 1), (5, 1), (6, 1)]
    };

    // Sequential rigorous convex Gibbs-Bogoliubov u_P brackets (zero Griffiths assumption)
    let mut su2_u_bounds_all: Vec<(f64, f64)> = Vec::new();
    let mut su3_u_bounds_all: Vec<(f64, f64)> = Vec::new();
    let mut su2_f_hi = 0.0f64;
    let mut su3_f_hi = 0.0f64;
    let mut prev_beta = 0.0f64;

    for &(bn, bd) in &betas {
        let beta = (bn as f64) / (bd as f64);
        let mut c_min = vec![BigRat::zero(); 27];
        c_min[0] = BigRat::from_int(1);
        let p_min = build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, None, c_min, false, false);
        let s_min = solve_sdp_hrvw(&p_min, 150);
        let cert_min = extract_exact_rational_dual_certificate(
            &p_min, &s_min, 1_000_000, 1_000_000, 10_000_000,
        );
        assert!(cert_min.exact_ldlt_verified);

        let mut c_max = vec![BigRat::zero(); 27];
        c_max[0] = BigRat::from_int(-1);
        let p_max = build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, None, c_max, false, false);
        let s_max = solve_sdp_hrvw(&p_max, 150);
        let cert_max = extract_exact_rational_dual_certificate(
            &p_max, &s_max, 1_000_000, 1_000_000, 10_000_000,
        );
        assert!(cert_max.exact_ldlt_verified);

        let u_hi = (-cert_max.bound_f64).min(1.0);
        let u_lo_sdp = cert_min.bound_f64.max(0.0);
        let f_var = d4_su2_gibbs_bogoliubov_f_lower(beta);
        let u_lo_gb_global = (f_var / beta - 1e-5).max(0.0);
        let u_lo_gb_step = if beta > prev_beta {
            ((f_var - su2_f_hi) / (beta - prev_beta) - 1e-5).max(0.0)
        } else {
            0.0
        };
        let u_lo = u_lo_sdp.max(u_lo_gb_global).max(u_lo_gb_step).min(u_hi - 1e-4);
        su2_f_hi += u_hi * (beta - prev_beta);
        su2_u_bounds_all.push((u_lo, u_hi));

        let mut c3_max = vec![BigRat::zero(); 18];
        c3_max[0] = BigRat::from_int(-1);
        let p3_max = build_d4_su3_zero_momentum_hankel_sdp(
            bn, bd, None, BigRat::from_i128(1, 100_000_000_000), c3_max,
        );
        let s3_max = solve_sdp_hrvw(&p3_max, 150);
        let cert3_max = extract_exact_rational_dual_certificate(
            &p3_max, &s3_max, 1_000_000, 1_000_000, 1_000_000,
        );
        assert!(cert3_max.exact_ldlt_verified);
        let u3_hi = (-cert3_max.bound_f64).min(1.0);

        let f3_var = d4_su3_gibbs_bogoliubov_f_lower(beta);
        let u3_lo_gb_global = (f3_var / beta - 1e-5).max(0.0);
        let u3_lo_gb_step = if beta > prev_beta {
            ((f3_var - su3_f_hi) / (beta - prev_beta) - 1e-5).max(0.0)
        } else {
            0.0
        };
        let u3_lo = u3_lo_gb_global.max(u3_lo_gb_step).min(u3_hi - 1e-4);
        su3_f_hi += u3_hi * (beta - prev_beta);
        su3_u_bounds_all.push((u3_lo, u3_hi));

        prev_beta = beta;
    }

    let su2_therm = if is_smoke { 30 } else { 60 };
    let su2_meas = if is_smoke { 120 } else { 400 };
    let su3_therm = if is_smoke { 20 } else { 40 };
    let su3_meas = if is_smoke { 60 } else { 180 };

    let results: Vec<(ZeroMomSweepRowJson, Option<ZeroMomLeanCertEntryJson>)> = betas
        .par_iter()
        .enumerate()
        .map(|(idx, &(bn, bd))| {
            let beta = (bn as f64) / (bd as f64);
            let scale = 1_000_000i128;
            let (u2_lo_f, u2_hi_f) = su2_u_bounds_all[idx];
            let u2_lo_r = BigRat::from_i128(((u2_lo_f * (scale as f64)).floor() as i128 - 2).max(0), scale);
            let u2_hi_r = BigRat::from_i128(((u2_hi_f * (scale as f64)).ceil() as i128 + 2).min(scale), scale);
            let u2_pair = Some((u2_lo_r.clone(), u2_hi_r.clone()));

            // SU(2): exact rational upper bound on C_loc(0) (hence g_0 <= C_loc(0))
            let mut c_c0_hi = vec![BigRat::zero(); 27];
            c_c0_hi[20] = BigRat::from_int(-1);
            let p_c0_hi = build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, u2_pair.clone(), c_c0_hi, false, false);
            let s_c0_hi = solve_sdp_hrvw(&p_c0_hi, 150);
            let cert_c0_hi = extract_exact_rational_dual_certificate(
                &p_c0_hi, &s_c0_hi, 1_000_000, 1_000_000, 10_000_000,
            );
            assert!(cert_c0_hi.exact_ldlt_verified);
            let c0_hi_n = BigInt::parse_bytes(cert_c0_hi.bound_num.as_bytes(), 10).unwrap();
            let c0_hi_d = BigInt::parse_bytes(cert_c0_hi.bound_den.as_bytes(), 10).unwrap();
            let su2_c0_hi_rat = BigRat(BigRational::new(-c0_hi_n, c0_hi_d));
            assert!(su2_c0_hi_rat.is_pos());

            // SU(2): exact rational lower bound on s_sp_scaled = (1 + w4_a + w4_b + w4_rhomb)/4
            let mut c_s_lo = vec![BigRat::zero(); 27];
            c_s_lo[21] = BigRat::from_int(1);
            let p_s_lo = build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, u2_pair.clone(), c_s_lo, false, false);
            let s_s_lo = solve_sdp_hrvw(&p_s_lo, 150);
            let cert_s_lo = extract_exact_rational_dual_certificate(
                &p_s_lo, &s_s_lo, 1_000_000, 1_000_000, 10_000_000,
            );
            assert!(cert_s_lo.exact_ldlt_verified);
            let s_lo_n = BigInt::parse_bytes(cert_s_lo.bound_num.as_bytes(), 10).unwrap();
            let s_lo_d = BigInt::parse_bytes(cert_s_lo.bound_den.as_bytes(), 10).unwrap();
            let s_lo_sdp_rat = BigRat(BigRational::new(s_lo_n, s_lo_d));
            // Also s_sp_scaled >= u_P^2 >= u2_lo_r^2 strictly positive!
            let s_lo_u2 = u2_lo_r.mul(&u2_lo_r);
            let su2_s_lo_rat = if s_lo_sdp_rat.sub(&s_lo_u2).is_pos() { s_lo_sdp_rat } else { s_lo_u2 };
            assert!(su2_s_lo_rat.is_pos());

            // Exact rational SU(2) zero-momentum independent-set variance floor:
            //   v_0pp = Var_par(8 * beta) * s_sp_scaled,  v_g = v_0pp / N_sp
            let var_par_rat = certified_su2_var_par_at_8beta(beta);
            let su2_v_0pp_rat = var_par_rat.mul(&su2_s_lo_rat);
            let su2_v_g_rat = su2_v_0pp_rat.div(&BigRat::from_int(n_sp));
            // Exact Schur contraction: r_{0++}^2 <= 1 - v_g / C0_hi => r_{0++} <= 1 - v_g / (2 * C0_hi) < 1
            let su2_r1_schur_rat = BigRat::from_int(1).sub(
                &su2_v_g_rat.div(&su2_c0_hi_rat.mul(&BigRat::from_int(2))),
            );
            assert!(BigRat::from_int(1).sub(&su2_r1_schur_rat).is_pos());
            let (su2_r1_num_s, su2_r1_den_s) = su2_r1_schur_rat.to_num_den_strings();
            let su2_r1_hi = su2_r1_schur_rat.to_f64();
            let su2_m_eff_lo = -su2_r1_hi.ln();

            // SU(3): exact rational zero-momentum independent-set floor:
            //   E[Var(S_sp(e) | I_0^c)] >= max(
            //     (1/18) exp(-16 beta) * (16 u3_lo^2),
            //     16 * u3_lo^2 / (36 * (beta^2 + (4/3) beta)^2)
            //   )
            //   and rho_I = 1/16 => v_0pp = (1/16) * E[Var(S_sp)] >= max(
            //     (1/18) exp(-16 beta) * u3_lo^2,
            //     u3_lo^2 / (36 * (beta^2 + (4/3) beta)^2)
            //   )
            let (u3_lo_f, u3_hi_f) = su3_u_bounds_all[idx];
            let u3_lo_r = BigRat::from_i128(((u3_lo_f * (scale as f64)).floor() as i128 - 2).max(0), scale);
            let u3_hi_r = BigRat::from_i128(((u3_hi_f * (scale as f64)).ceil() as i128 + 2).min(scale), scale);
            let u3_pair = Some((u3_lo_r.clone(), u3_hi_r.clone()));
            let v3_haar = (1.0 / 18.0) * (-16.0 * beta).exp() * (u3_lo_f * u3_lo_f);
            let v3_cas = (u3_lo_f * u3_lo_f) / (36.0 * (beta * beta + (4.0 / 3.0) * beta).powi(2));
            let v3_0pp_f = v3_haar.max(v3_cas);
            let v3_scale = 1_000_000_000_000i128;
            let v3_num = ((v3_0pp_f * (v3_scale as f64)).floor() as i128).max(1);
            let v3_0pp_rat = BigRat::from_i128(v3_num, v3_scale);
            let v3_g_rat = v3_0pp_rat.div(&BigRat::from_int(n_sp));

            let mut c3_c0_hi = vec![BigRat::zero(); 18];
            c3_c0_hi[11] = BigRat::from_int(-1);
            let p3_c0_hi = build_d4_su3_zero_momentum_hankel_sdp(bn, bd, u3_pair.clone(), v3_g_rat.clone(), c3_c0_hi);
            let s3_c0_hi = solve_sdp_hrvw(&p3_c0_hi, 150);
            let cert3_c0_hi = extract_exact_rational_dual_certificate(
                &p3_c0_hi, &s3_c0_hi, 1_000_000, 1_000_000, 1_000_000,
            );
            assert!(cert3_c0_hi.exact_ldlt_verified);
            let c3_n = BigInt::parse_bytes(cert3_c0_hi.bound_num.as_bytes(), 10).unwrap();
            let c3_d = BigInt::parse_bytes(cert3_c0_hi.bound_den.as_bytes(), 10).unwrap();
            let su3_c0_hi_rat = BigRat(BigRational::new(-c3_n, c3_d));
            assert!(su3_c0_hi_rat.is_pos());
            let su3_r1_schur_rat = BigRat::from_int(1).sub(
                &v3_g_rat.div(&su3_c0_hi_rat.mul(&BigRat::from_int(2))),
            );
            assert!(BigRat::from_int(1).sub(&su3_r1_schur_rat).is_pos());
            let (su3_r1_num_s, su3_r1_den_s) = su3_r1_schur_rat.to_num_den_strings();
            let su3_r1_hi = su3_r1_schur_rat.to_f64();
            let su3_m_eff_lo = -su3_r1_hi.ln();

            // Live [8, 4, 4, 4] MC (both raw and intra-slice APE-smeared 0++ channels)
            let su2_mc = run_su2_zero_mom_mc(lat, beta, su2_therm, su2_meas, 0x8100_0001 + (idx as u64) * 7919);
            let su3_mc = run_su3_zero_mom_mc(lat, beta, su3_therm, su3_meas, 0x8200_0001 + (idx as u64) * 7919);

            let su2_u_in = su2_mc.u_p_mean >= u2_lo_f - 3.0 * su2_mc.u_p_se - 1e-4
                && su2_mc.u_p_mean <= u2_hi_f + 3.0 * su2_mc.u_p_se + 1e-4;
            let su2_g0_in = su2_mc.raw_0pp.g_0pp[0] >= su2_v_0pp_rat.to_f64() - 3.0 * su2_mc.raw_0pp.g_0pp_se[0] - 1e-4
                && su2_mc.raw_0pp.g_0pp[0] <= (n_sp as f64) * su2_c0_hi_rat.to_f64() + 3.0 * su2_mc.raw_0pp.g_0pp_se[0];
            let su2_r1_in = su2_mc.raw_0pp.r1_0pp <= su2_r1_hi + 3.0 * su2_mc.raw_0pp.r1_0pp_se + 1e-4;
            let su2_r2_in = su2_mc.raw_0pp.r2_0pp <= su2_r1_hi + 3.0 * su2_mc.raw_0pp.r2_0pp_se + 1e-4;

            let su3_u_in = su3_mc.u_p_mean >= u3_lo_f - 3.0 * su3_mc.u_p_se - 1e-4
                && su3_mc.u_p_mean <= u3_hi_f + 3.0 * su3_mc.u_p_se + 1e-4;
            let su3_g0_in = su3_mc.raw_0pp.g_0pp[0] >= v3_0pp_rat.to_f64() - 3.0 * su3_mc.raw_0pp.g_0pp_se[0] - 1e-4
                && su3_mc.raw_0pp.g_0pp[0] <= (n_sp as f64) * su3_c0_hi_rat.to_f64() + 3.0 * su3_mc.raw_0pp.g_0pp_se[0];
            let su3_r1_in = su3_mc.raw_0pp.r1_0pp <= su3_r1_hi + 3.0 * su3_mc.raw_0pp.r1_0pp_se + 1e-4;
            let su3_r2_in = su3_mc.raw_0pp.r2_0pp <= su3_r1_hi + 3.0 * su3_mc.raw_0pp.r2_0pp_se + 1e-4;

            // For anchor couplings (beta = 0.5 in smoke; beta in {0.5, 1.0, 2.0} in full),
            // extract direct 27-variable SU(2) rational LDL^T dual certificates with active 3x3 H_0 Hankel block.
            let is_anchor = (bn == 1 && bd == 2) || (!is_smoke && ((bn == 1 && bd == 1) || (bn == 2 && bd == 1)));
            let lean_entry = if is_anchor {
                let den_r = 10_000_000i64;
                let (r1_num, r1_cert, r1_spec) = certify_upper_ratio_bisect(
                    |c_vec| build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, u2_pair.clone(), c_vec, false, false),
                    27,
                    23, // g_1
                    22, // g_0
                    den_r,
                    9_990_000,
                    9_999_999,
                )
                .expect("Direct 27-var SU(2) zero-momentum r1 < 1 certificate must succeed");
                let (r2_num, r2_cert, r2_spec) = certify_upper_ratio_bisect(
                    |c_vec| build_d4_su2_zero_momentum_hankel_sdp(bn, bd, n_sp, u2_pair.clone(), c_vec, false, false),
                    27,
                    24, // g_2
                    22, // g_0
                    den_r,
                    9_990_000,
                    9_999_999,
                )
                .expect("Direct 27-var SU(2) zero-momentum r2 < 1 certificate must succeed");
                Some(ZeroMomLeanCertEntryJson {
                    beta_num: bn as i64,
                    beta_den: bd as i64,
                    beta,
                    n_sp: n_sp as i64,
                    su2_direct_r1_num: r1_num,
                    su2_direct_r1_den: den_r,
                    su2_direct_r1_spec: r1_spec,
                    su2_direct_r1_cert: r1_cert,
                    su2_direct_r2_num: r2_num,
                    su2_direct_r2_den: den_r,
                    su2_direct_r2_spec: r2_spec,
                    su2_direct_r2_cert: r2_cert,
                    su2_c0_hi_spec: serialize_problem_spec(&p_c0_hi),
                    su2_c0_hi_cert: cert_c0_hi,
                    su2_s_sp_lo_spec: serialize_problem_spec(&p_s_lo),
                    su2_s_sp_lo_cert: cert_s_lo,
                    su3_c0_hi_spec: serialize_problem_spec(&p3_c0_hi),
                    su3_c0_hi_cert: cert3_c0_hi,
                    su3_v_0pp_num: v3_num as i64,
                    su3_v_0pp_den: v3_scale as i64,
                    su3_r1_0pp_upper_num: su3_r1_num_s.clone(),
                    su3_r1_0pp_upper_den: su3_r1_den_s.clone(),
                })
            } else {
                None
            };

            let row = ZeroMomSweepRowJson {
                beta_num: bn as i64,
                beta_den: bd as i64,
                beta,
                su2_u_p_bracket: [u2_lo_f, u2_hi_f],
                su2_c0_hi: su2_c0_hi_rat.to_f64(),
                su2_s_sp_scaled_lo: su2_s_lo_rat.to_f64(),
                su2_v_0pp_floor: su2_v_0pp_rat.to_f64(),
                su2_r1_0pp_rat_num: su2_r1_num_s,
                su2_r1_0pp_rat_den: su2_r1_den_s,
                su2_r1_0pp_upper: su2_r1_hi,
                su2_m_eff_0pp_0_lower: su2_m_eff_lo,
                su2_mc,
                su2_mc_u_inside: su2_u_in,
                su2_mc_g0_inside: su2_g0_in,
                su2_mc_r1_inside: su2_r1_in,
                su2_mc_r2_inside: su2_r2_in,
                su3_u_p_bracket: [u3_lo_f, u3_hi_f],
                su3_c0_hi: su3_c0_hi_rat.to_f64(),
                su3_v_0pp_floor: v3_0pp_rat.to_f64(),
                su3_v_0pp_num: v3_num as i64,
                su3_v_0pp_den: v3_scale as i64,
                su3_r1_0pp_rat_num: su3_r1_num_s,
                su3_r1_0pp_rat_den: su3_r1_den_s,
                su3_r1_0pp_upper: su3_r1_hi,
                su3_m_eff_0pp_0_lower: su3_m_eff_lo,
                su3_mc,
                su3_mc_u_inside: su3_u_in,
                su3_mc_g0_inside: su3_g0_in,
                su3_mc_r1_inside: su3_r1_in,
                su3_mc_r2_inside: su3_r2_in,
            };
            (row, lean_entry)
        })
        .collect();

    let mut sweep = Vec::with_capacity(results.len());
    let mut lean_certificates = Vec::new();
    for (row, cert_opt) in results {
        sweep.push(row);
        if let Some(c) = cert_opt {
            lean_certificates.push(c);
        }
    }

    // SDP negative controls at beta = 1.0
    let mut c_zero = vec![BigRat::zero(); 27];
    c_zero[22] = BigRat::from_int(1);
    let p_bh = build_d4_su2_zero_momentum_hankel_sdp(1, 1, n_sp, None, c_zero.clone(), true, false);
    let s_bh = solve_sdp_hrvw(&p_bh, 120);
    let bh_infeasible = s_bh.primal_res > 1e-2 || s_bh.gap > 1e-2 || s_bh.x[24] > -0.01;

    let p_bc = build_d4_su2_zero_momentum_hankel_sdp(1, 1, n_sp, None, c_zero, false, true);
    let s_bc = solve_sdp_hrvw(&p_bc, 120);
    let bc_infeasible = s_bc.primal_res > 1e-2 || s_bc.gap > 1e-2 || s_bc.x[23] < s_bc.x[22] + 0.01;

    let all_broken_shift = sweep.iter().all(|r| {
        r.su2_mc.raw_0pp.broken_shift_hankel_fails_psd
            && r.su2_mc.smeared_0pp.broken_shift_hankel_fails_psd
            && r.su3_mc.raw_0pp.broken_shift_hankel_fails_psd
            && r.su3_mc.smeared_0pp.broken_shift_hankel_fails_psd
    });
    let all_stag_h1 = sweep.iter().all(|r| {
        r.su2_mc.smeared_0pp.staggered_alt_h1_fails_psd
            && r.su3_mc.smeared_0pp.staggered_alt_h1_fails_psd
    });

    let pl_c = |t: f64| -> f64 { (1.0 + t).powi(-4) };
    let negative_controls = Part1NegativeControlsJson {
        broken_hankel_sdp_primal_res: s_bh.primal_res,
        broken_hankel_sdp_infeasible: bh_infeasible,
        broken_contraction_sdp_primal_res: s_bc.primal_res,
        broken_contraction_sdp_infeasible: bc_infeasible,
        all_live_mc_broken_shift_hankel_fail_psd: all_broken_shift,
        all_live_mc_staggered_h1_fail_psd: all_stag_h1,
        power_law_countermodel_m_eff_0: -(pl_c(1.0) / pl_c(0.0)).ln(),
        power_law_countermodel_m_eff_1: -(pl_c(2.0) / pl_c(1.0)).ln(),
        power_law_countermodel_m_eff_100: -(pl_c(101.0) / pl_c(100.0)).ln(),
    };

    let all_mc_inside = sweep.iter().all(|r| {
        r.su2_mc_u_inside
            && r.su2_mc_g0_inside
            && r.su2_mc_r1_inside
            && r.su2_mc_r2_inside
            && r.su3_mc_u_inside
            && r.su3_mc_g0_inside
            && r.su3_mc_r1_inside
            && r.su3_mc_r2_inside
    });
    let all_h0_psd = sweep.iter().all(|r| {
        r.su2_mc.raw_0pp.hankel_h0_psd_within_3se
            && r.su2_mc.smeared_0pp.hankel_h0_psd_within_3se
            && r.su3_mc.raw_0pp.hankel_h0_psd_within_3se
            && r.su3_mc.smeared_0pp.hankel_h0_psd_within_3se
    });
    let all_mono = sweep.iter().all(|r| {
        r.su2_mc.raw_0pp.m_eff_monotone_where_resolved
            && r.su2_mc.smeared_0pp.m_eff_monotone_where_resolved
            && r.su3_mc.raw_0pp.m_eff_monotone_where_resolved
            && r.su3_mc.smeared_0pp.m_eff_monotone_where_resolved
    });

    Part1ResultJson {
        sweep,
        lean_certificates,
        negative_controls,
        all_mc_inside_certified_brackets: all_mc_inside,
        all_mc_h0_hankel_psd_within_3se: all_h0_psd,
        all_mc_m_eff_monotone_where_resolved: all_mono,
    }
}

// ================================================================================================
// SECTION 5: PART 2: STRICTLY-SIMPLE 2-CYCLE-FREE V_lat = 81 (D4 vs Z4) OVERLAP & LUSCHER SCALING
// ================================================================================================

fn wrap_angle_rad(x: f64) -> f64 {
    let mut a = (x + PI).rem_euclid(2.0 * PI) - PI;
    if a <= -PI {
        a += 2.0 * PI;
    }
    a
}

fn circular_phase_distance(a: f64, b: f64) -> f64 {
    wrap_angle_rad(a - b).abs()
}

fn cmat_mul(a: &[C64], m: usize, k: usize, b: &[C64], n: usize) -> Vec<C64> {
    let ma = Mat::from_fn(m, k, |r, c| {
        let z = a[r * k + c];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let mb = Mat::from_fn(k, n, |r, c| {
        let z = b[r * n + c];
        faer::complex_native::c64::new(z.re, z.im)
    });
    let mc = &ma * &mb;
    let mut out = vec![C64::new(0.0, 0.0); m * n];
    for r in 0..m {
        for c in 0..n {
            let z = mc[(r, c)];
            out[r * n + c] = C64::new(z.re, z.im);
        }
    }
    out
}

fn cmat_dag(a: &[C64], m: usize, n: usize) -> Vec<C64> {
    let mut out = vec![C64::new(0.0, 0.0); n * m];
    for r in 0..m {
        for c in 0..n {
            out[c * m + r] = a[r * n + c].conj();
        }
    }
    out
}

fn cmat_frob_norm(a: &[C64]) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn hermitian_eig(h: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut max_herm_err = 0.0f64;
    for i in 0..n {
        for j in (i + 1)..n {
            let diff = h[i * n + j] - h[j * n + i].conj();
            max_herm_err = max_herm_err.max(diff.norm());
        }
        max_herm_err = max_herm_err.max(h[i * n + i].im.abs());
    }
    assert!(
        max_herm_err < 1e-10,
        "Hermiticity check failed in overlap solver: {max_herm_err:.3e}"
    );
    let mat = Mat::from_fn(n, n, |r, c| {
        let z = 0.5 * (h[r * n + c] + h[c * n + r].conj());
        faer::complex_native::c64::new(z.re, z.im)
    });
    let eig = mat.selfadjoint_eigendecomposition(Side::Lower);
    let vals: Vec<f64> = (0..n).map(|k| eig.s().column_vector()[k].re).collect();
    let u = eig.u();
    let mut vecs = vec![C64::new(0.0, 0.0); n * n];
    for k in 0..n {
        for r in 0..n {
            let z = u[(r, k)];
            vecs[k * n + r] = C64::new(z.re, z.im);
        }
    }
    (vals, vecs)
}

/// Independent dual-method matrix sign function via Frobenius-scaled Higham polar iteration
/// X_{k+1} = 0.5 * (gamma_k * X_k + (gamma_k * X_k)^{-1}) using LU inversion (zero eigendecomposition!).
fn hermitian_sign_polar(h: &[C64], n: usize) -> Option<Vec<C64>> {
    use faer::prelude::SolverCore;
    let mut x = Mat::from_fn(n, n, |r, c| {
        let z = 0.5 * (h[r * n + c] + h[c * n + r].conj());
        faer::complex_native::c64::new(z.re, z.im)
    });
    for _iter in 0..24 {
        let lu = x.partial_piv_lu();
        let x_inv = lu.inverse();
        let mut norm_x = 0.0f64;
        let mut norm_inv = 0.0f64;
        for r in 0..n {
            for c in 0..n {
                let zx = x[(r, c)];
                let zi = x_inv[(r, c)];
                norm_x += zx.re * zx.re + zx.im * zx.im;
                norm_inv += zi.re * zi.re + zi.im * zi.im;
            }
        }
        if !norm_inv.is_finite() || norm_inv <= 0.0 {
            return None;
        }
        let gamma = (norm_inv / norm_x).powf(0.25);
        let inv_g = 1.0 / gamma;
        let mut diff_sq = 0.0f64;
        let mut x_next = Mat::zeros(n, n);
        for r in 0..n {
            for c in 0..n {
                let a = x[(r, c)];
                let b = x_inv[(r, c)];
                let nr = 0.5 * (gamma * a.re + inv_g * b.re);
                let ni = 0.5 * (gamma * a.im + inv_g * b.im);
                let dr = nr - a.re;
                let di = ni - a.im;
                diff_sq += dr * dr + di * di;
                x_next[(r, c)] = faer::complex_native::c64::new(nr, ni);
            }
        }
        x = x_next;
        if diff_sq.sqrt() < 1e-13 * (n as f64).sqrt() {
            break;
        }
    }
    let mut out = vec![C64::new(0.0, 0.0); n * n];
    for r in 0..n {
        for c in 0..n {
            let z = x[(r, c)];
            out[r * n + c] = C64::new(z.re, z.im);
        }
    }
    Some(out)
}

fn complex_lu_det(a: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut u = a.to_vec();
    let mut sign_phase = 0.0f64;
    let mut log_abs = 0.0f64;
    let mut phase = 0.0f64;
    for k in 0..n {
        let mut piv_row = k;
        let mut piv_mag = u[k * n + k].norm();
        for i in (k + 1)..n {
            let m = u[i * n + k].norm();
            if m > piv_mag {
                piv_mag = m;
                piv_row = i;
            }
        }
        if piv_mag < 1e-14 || !piv_mag.is_finite() {
            return None;
        }
        if piv_row != k {
            for j in k..n {
                u.swap(k * n + j, piv_row * n + j);
            }
            sign_phase += PI;
        }
        let piv = u[k * n + k];
        log_abs += piv_mag.ln();
        phase += piv.im.atan2(piv.re);
        for i in (k + 1)..n {
            let factor = u[i * n + k] / piv;
            if factor.norm_sqr() == 0.0 {
                continue;
            }
            for j in (k + 1)..n {
                let ukj = u[k * n + j];
                u[i * n + j] -= factor * ukj;
            }
        }
    }
    Some((log_abs, wrap_angle_rad(phase + sign_phase)))
}

fn complex_qr_det(a: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut r_mat = a.to_vec();
    let mut q_phase = 0.0f64;
    for k in 0..n {
        let mut norm_sq = 0.0f64;
        for i in k..n {
            norm_sq += r_mat[i * n + k].norm_sqr();
        }
        let norm = norm_sq.sqrt();
        if norm < 1e-14 || !norm.is_finite() {
            return None;
        }
        let x0 = r_mat[k * n + k];
        let alpha = if x0.norm() > 1e-15 {
            -C64::from_polar(norm, x0.arg())
        } else {
            C64::new(-norm, 0.0)
        };
        let mut v = vec![C64::new(0.0, 0.0); n - k];
        v[0] = x0 - alpha;
        for i in (k + 1)..n {
            v[i - k] = r_mat[i * n + k];
        }
        let v_norm_sq: f64 = v.iter().map(|z| z.norm_sqr()).sum();
        if v_norm_sq < 1e-30 {
            continue;
        }
        let beta = 2.0 / v_norm_sq;
        q_phase += PI;
        for j in k..n {
            let mut dot = C64::new(0.0, 0.0);
            for i in k..n {
                dot += v[i - k].conj() * r_mat[i * n + j];
            }
            let sc = dot * beta;
            for i in k..n {
                r_mat[i * n + j] -= sc * v[i - k];
            }
        }
    }
    let mut log_abs = 0.0f64;
    let mut phase = q_phase;
    for k in 0..n {
        let d = r_mat[k * n + k];
        let m = d.norm();
        if m < 1e-14 {
            return None;
        }
        log_abs += m.ln();
        phase += d.arg();
    }
    Some((log_abs, wrap_angle_rad(phase)))
}

fn dirac_gammas() -> [[[C64; 4]; 4]; 4] {
    let z = C64::new(0.0, 0.0);
    let o = C64::new(1.0, 0.0);
    let mo = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let mi = C64::new(0.0, -1.0);
    [
        [[z, z, z, mi], [z, z, mi, z], [z, i, z, z], [i, z, z, z]],
        [[z, z, z, mo], [z, z, o, z], [z, o, z, z], [mo, z, z, z]],
        [[z, z, mi, z], [z, z, z, i], [i, z, z, z], [z, mi, z, z]],
        [[z, z, o, z], [z, z, z, o], [o, z, z, z], [z, o, z, z]],
    ]
}

type PlaquetteTerms = Vec<(usize, f64)>;

struct OverlapLattice {
    name: String,
    lattice_family: String,
    site_count: usize,
    dirs_per_site: usize,
    dir_vectors: Vec<[i32; 4]>,
    hop_scale: f64,
    diag_wilson: f64,
    plaquette_area: f64,
    target: Vec<Vec<usize>>,
    bc_sign: Vec<Vec<f64>>,
    plaquettes: Vec<PlaquetteTerms>,
    link_to_plaquettes: Vec<Vec<usize>>,
    site_in_links: Vec<Vec<usize>>,
}

impl OverlapLattice {
    /// Isotropic 4D D_4 / (L * D_4) quotient of exact volume L^4 sites:
    ///   - L = 2: V_lat = 16 (self-loop-free, has 2-cycles r == -r mod 2 D_4)
    ///   - L = 3: V_lat = 81 (STRICTLY SIMPLE: 0 self-loops, 0 2-cycles, 24 distinct neighbors/site!)
    fn from_d4_isotropic(l: usize) -> Self {
        assert!(l >= 2);
        let vol = l * l * l * l;
        let pos_roots = d4_positive_roots();
        let mut root_prim = [[0i32; 4]; 12];
        for (idx, &r) in pos_roots.iter().enumerate() {
            let sum_all = r[0] + r[1] + r[2] + r[3];
            let c0 = r[0];
            let c1 = r[0] + r[1];
            let c3 = sum_all / 2;
            let c2 = (r[0] + r[1] + r[2] - r[3]) / 2;
            root_prim[idx] = [c0, c1, c2, c3];
        }
        let site_idx = |c: [usize; 4]| ((c[0] * l + c[1]) * l + c[2]) * l + c[3];
        let mut target = vec![vec![0usize; 12]; vol];
        let mut bc_sign = vec![vec![1.0f64; 12]; vol];
        for c0 in 0..l {
            for c1 in 0..l {
                for c2 in 0..l {
                    for c3 in 0..l {
                        let s = site_idx([c0, c1, c2, c3]);
                        let base = [c0 as i32, c1 as i32, c2 as i32, c3 as i32];
                        for d in 0..12 {
                            let rp = root_prim[d];
                            let raw0 = base[0] + rp[0];
                            let wrap0 = raw0 < 0 || raw0 >= (l as i32);
                            let nc = [
                                raw0.rem_euclid(l as i32) as usize,
                                (base[1] + rp[1]).rem_euclid(l as i32) as usize,
                                (base[2] + rp[2]).rem_euclid(l as i32) as usize,
                                (base[3] + rp[3]).rem_euclid(l as i32) as usize,
                            ];
                            target[s][d] = site_idx(nc);
                            assert_ne!(target[s][d], s, "D_4/(L D_4) must be self-loop-free");
                            bc_sign[s][d] = if wrap0 { -1.0 } else { 1.0 };
                        }
                    }
                }
            }
        }
        Self::finish_d4(format!("D4/( {l} D4 ) [V={vol}]"), vol, target, bc_sign)
    }

    fn from_d4_ortho(dims: [usize; 4]) -> Self {
        let mut coords = Vec::new();
        let mut map = BTreeMap::new();
        for x0 in 0..dims[0] {
            for x1 in 0..dims[1] {
                for x2 in 0..dims[2] {
                    for x3 in 0..dims[3] {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let idx = coords.len();
                            coords.push([x0, x1, x2, x3]);
                            map.insert([x0, x1, x2, x3], idx);
                        }
                    }
                }
            }
        }
        let vol = coords.len();
        let pos_roots = d4_positive_roots();
        let mut target = vec![vec![0usize; 12]; vol];
        let mut bc_sign = vec![vec![1.0f64; 12]; vol];
        for (s, &c) in coords.iter().enumerate() {
            for d in 0..12 {
                let r = pos_roots[d];
                let raw0 = c[0] as i32 + r[0];
                let wrap0 = raw0 < 0 || raw0 >= (dims[0] as i32);
                let nc = [
                    raw0.rem_euclid(dims[0] as i32) as usize,
                    (c[1] as i32 + r[1]).rem_euclid(dims[1] as i32) as usize,
                    (c[2] as i32 + r[2]).rem_euclid(dims[2] as i32) as usize,
                    (c[3] as i32 + r[3]).rem_euclid(dims[3] as i32) as usize,
                ];
                target[s][d] = *map.get(&nc).unwrap();
                assert_ne!(target[s][d], s);
                bc_sign[s][d] = if wrap0 { -1.0 } else { 1.0 };
            }
        }
        Self::finish_d4(
            format!("D4 {:?} [V={vol}]", dims),
            vol,
            target,
            bc_sign,
        )
    }

    fn finish_d4(
        name: String,
        vol: usize,
        target: Vec<Vec<usize>>,
        bc_sign: Vec<Vec<f64>>,
    ) -> Self {
        let pos_roots = d4_positive_roots();
        let roots = d4_roots();
        let mut full_target = vec![[0usize; 24]; vol];
        for s in 0..vol {
            for d in 0..12 {
                let t = target[s][d];
                full_target[s][d] = t;
                full_target[t][d + 12] = s;
            }
        }
        let dir_link = |s: usize, d: usize| -> (usize, f64) {
            if d < 12 {
                (s * 12 + d, 1.0)
            } else {
                let sp = full_target[s][d];
                (sp * 12 + (d - 12), -1.0)
            }
        };

        let mut seen = BTreeSet::new();
        let mut plaquettes: Vec<PlaquetteTerms> = Vec::new();
        for s in 0..vol {
            for d1 in 0..12 {
                let r1 = roots[d1];
                let s1 = full_target[s][d1];
                for d2 in 0..24 {
                    if dot4(r1, roots[d2]) != 1 {
                        continue;
                    }
                    let diff = [
                        roots[d2][0] - r1[0],
                        roots[d2][1] - r1[1],
                        roots[d2][2] - r1[2],
                        roots[d2][3] - r1[3],
                    ];
                    let d3 = find_d4_root(diff).unwrap();
                    let t1 = dir_link(s, d1);
                    let t2 = dir_link(s1, d3);
                    let t3 = dir_link(s, d2);
                    let terms = vec![(t1.0, t1.1), (t2.0, t2.1), (t3.0, -t3.1)];
                    let mut canon_links = [t1.0, t2.0, t3.0];
                    canon_links.sort_unstable();
                    if seen.insert(canon_links) {
                        plaquettes.push(terms);
                    }
                }
            }
        }
        let n_links = vol * 12;
        let mut link_to_plaquettes = vec![Vec::new(); n_links];
        for (p_idx, terms) in plaquettes.iter().enumerate() {
            for &(l_idx, _) in terms {
                link_to_plaquettes[l_idx].push(p_idx);
            }
        }
        let mut site_in_links = vec![Vec::new(); vol];
        for s in 0..vol {
            for d in 0..12 {
                let t = target[s][d];
                site_in_links[t].push(s * 12 + d);
            }
        }
        Self {
            name,
            lattice_family: "D4".to_string(),
            site_count: vol,
            dirs_per_site: 12,
            dir_vectors: pos_roots.to_vec(),
            hop_scale: 1.0 / 12.0,
            diag_wilson: 2.0 * OVERLAP_WILSON_R,
            plaquette_area: 3.0_f64.sqrt() / 2.0,
            target,
            bc_sign,
            plaquettes,
            link_to_plaquettes,
            site_in_links,
        }
    }

    fn from_z4(dims: [usize; 4]) -> Self {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        let idx_of = |x: [usize; 4]| ((x[3] * dims[2] + x[2]) * dims[1] + x[1]) * dims[0] + x[0];
        let mut target = vec![vec![0usize; 4]; vol];
        let mut bc_sign = vec![vec![1.0f64; 4]; vol];
        for x3 in 0..dims[3] {
            for x2 in 0..dims[2] {
                for x1 in 0..dims[1] {
                    for x0 in 0..dims[0] {
                        let s = idx_of([x0, x1, x2, x3]);
                        target[s][0] = idx_of([(x0 + 1) % dims[0], x1, x2, x3]);
                        bc_sign[s][0] = if x0 + 1 == dims[0] { -1.0 } else { 1.0 };
                        target[s][1] = idx_of([x0, (x1 + 1) % dims[1], x2, x3]);
                        target[s][2] = idx_of([x0, x1, (x2 + 1) % dims[2], x3]);
                        target[s][3] = idx_of([x0, x1, x2, (x3 + 1) % dims[3]]);
                        for d in 0..4 {
                            assert_ne!(target[s][d], s);
                        }
                    }
                }
            }
        }
        let mut plaquettes = Vec::with_capacity(6 * vol);
        for s in 0..vol {
            for mu in 0..4 {
                for nu in (mu + 1)..4 {
                    let s_mu = target[s][mu];
                    let s_nu = target[s][nu];
                    plaquettes.push(vec![
                        (s * 4 + mu, 1.0),
                        (s_mu * 4 + nu, 1.0),
                        (s_nu * 4 + mu, -1.0),
                        (s * 4 + nu, -1.0),
                    ]);
                }
            }
        }
        let n_links = vol * 4;
        let mut link_to_plaquettes = vec![Vec::new(); n_links];
        for (p_idx, terms) in plaquettes.iter().enumerate() {
            for &(l_idx, _) in terms {
                link_to_plaquettes[l_idx].push(p_idx);
            }
        }
        let mut site_in_links = vec![Vec::new(); vol];
        for s in 0..vol {
            for d in 0..4 {
                let t = target[s][d];
                site_in_links[t].push(s * 4 + d);
            }
        }
        Self {
            name: format!("Z4 {:?} [V={vol}]", dims),
            lattice_family: "Z4".to_string(),
            site_count: vol,
            dirs_per_site: 4,
            dir_vectors: vec![[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
            hop_scale: 0.5,
            diag_wilson: 4.0 * OVERLAP_WILSON_R,
            plaquette_area: 1.0,
            target,
            bc_sign,
            plaquettes,
            link_to_plaquettes,
            site_in_links,
        }
    }

    /// Deterministic graph simplicity audit: counts exact self-loops, exact 2-cycle parallel-edge
    /// collisions across all 2*dirs_per_site undirected incident edges, and exact shortest cycle length.
    fn audit_topology(&self) -> TorusTopologyAuditJson {
        let deg = 2 * self.dirs_per_site;
        let mut adj: Vec<Vec<usize>> = vec![Vec::with_capacity(deg); self.site_count];
        for s in 0..self.site_count {
            for d in 0..self.dirs_per_site {
                let t = self.target[s][d];
                adj[s].push(t);
                adj[t].push(s);
            }
        }
        let mut self_loops = 0usize;
        let mut two_cycles = 0usize;
        let mut min_dist_nbrs = usize::MAX;
        let mut max_dist_nbrs = 0usize;
        for s in 0..self.site_count {
            let mut seen = BTreeSet::new();
            for &nbr in &adj[s] {
                if nbr == s {
                    self_loops += 1;
                }
                if !seen.insert(nbr) {
                    two_cycles += 1;
                }
            }
            min_dist_nbrs = min_dist_nbrs.min(seen.len());
            max_dist_nbrs = max_dist_nbrs.max(seen.len());
        }
        // Shortest cycle length from site 0 via BFS on the undirected multigraph
        let shortest_cycle = if self_loops > 0 {
            1
        } else if two_cycles > 0 {
            2
        } else {
            let mut dist = vec![usize::MAX; self.site_count];
            let mut parent = vec![usize::MAX; self.site_count];
            let mut q = std::collections::VecDeque::new();
            dist[0] = 0;
            q.push_back(0usize);
            let mut girth = usize::MAX;
            while let Some(u) = q.pop_front() {
                for &v in &adj[u] {
                    if dist[v] == usize::MAX {
                        dist[v] = dist[u] + 1;
                        parent[v] = u;
                        q.push_back(v);
                    } else if parent[u] != v {
                        girth = girth.min(dist[u] + dist[v] + 1);
                    }
                }
            }
            girth
        };
        TorusTopologyAuditJson {
            name: self.name.clone(),
            lattice_family: self.lattice_family.clone(),
            volume_sites: self.site_count,
            degree_directed: deg,
            distinct_neighbors_per_site_min: min_dist_nbrs,
            distinct_neighbors_per_site_max: max_dist_nbrs,
            self_loops_total: self_loops,
            two_cycle_collisions_total: two_cycles,
            strictly_simple_2cycle_free: self_loops == 0 && two_cycles == 0,
            shortest_cycle_length: shortest_cycle,
            plaquette_count: self.plaquettes.len(),
        }
    }

    fn plaquette_norm_stats_y1(&self, u1_angles: &[f64]) -> (f64, f64, f64) {
        let mut max_n = 0.0f64;
        let mut sum_sq = 0.0f64;
        let mut sum_flux_area_sq = 0.0f64;
        for terms in &self.plaquettes {
            let mut f_p = 0.0f64;
            for &(l_idx, sgn) in terms {
                f_p += sgn * u1_angles[l_idx];
            }
            let s3 = (3.0 * f_p).sin().abs().min(1.0);
            let n = 2.0 * s3;
            let flux_angle = 2.0 * s3.asin();
            let fa = flux_angle / self.plaquette_area;
            if n > max_n {
                max_n = n;
            }
            sum_sq += n * n;
            sum_flux_area_sq += fa * fa;
        }
        let inv_np = 1.0 / (self.plaquettes.len() as f64);
        (max_n, (sum_sq * inv_np).sqrt(), (sum_flux_area_sq * inv_np).sqrt())
    }

    fn max_plaquette_norm_y1(&self, u1_angles: &[f64]) -> f64 {
        self.plaquette_norm_stats_y1(u1_angles).0
    }

    fn fix_landau_gauge(&self, u1_angles: &[f64]) -> (Vec<f64>, f64, f64) {
        let (max_before, _, _) = self.plaquette_norm_stats_y1(u1_angles);
        let mut ang: Vec<f64> = u1_angles.iter().map(|&a| wrap_angle_rad(a)).collect();
        let omega = 1.55f64;
        let mut max_div = f64::INFINITY;
        for _sweep in 0..800usize {
            let mut cur_max_div = 0.0f64;
            for s in 0..self.site_count {
                let mut sum_sin = 0.0f64;
                let mut sum_cos = 0.0f64;
                for d in 0..self.dirs_per_site {
                    let th = 6.0 * ang[s * self.dirs_per_site + d];
                    sum_sin += th.sin();
                    sum_cos += th.cos();
                }
                for &li in &self.site_in_links[s] {
                    let th = 6.0 * ang[li];
                    sum_sin -= th.sin();
                    sum_cos += th.cos();
                }
                cur_max_div = cur_max_div.max(sum_sin.abs());
                let delta6 = (-sum_sin).atan2(sum_cos);
                let step_alpha = (omega * delta6) / 6.0;
                for d in 0..self.dirs_per_site {
                    let idx = s * self.dirs_per_site + d;
                    ang[idx] = wrap_angle_rad(ang[idx] + step_alpha);
                }
                for &li in &self.site_in_links[s] {
                    ang[li] = wrap_angle_rad(ang[li] - step_alpha);
                }
            }
            max_div = cur_max_div;
            if max_div < 1e-12 {
                break;
            }
        }
        let (max_after, _, _) = self.plaquette_norm_stats_y1(&ang);
        assert!(
            (max_after - max_before).abs() < 1e-10,
            "Landau gauge fixing changed max plaquette norm: {max_before} -> {max_after}"
        );
        let rms_link = (ang
            .iter()
            .map(|&a| {
                let w = wrap_angle_rad(6.0 * a);
                w * w
            })
            .sum::<f64>()
            / (ang.len() as f64))
            .sqrt();
        (ang, rms_link, max_div)
    }

    fn sample_admissible_u1_metropolis(
        &self,
        eps_adm: f64,
        sweeps: usize,
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, f64, f64, f64) {
        let n_links = self.site_count * self.dirs_per_site;
        let mut angles = vec![0.0f64; n_links];
        let step = (0.50 * eps_adm / 6.0).min(PI);
        for _ in 0..sweeps {
            for l_idx in 0..n_links {
                let old = angles[l_idx];
                let prop = wrap_angle_rad(old + step * (2.0 * rng.next_open_unit() - 1.0));
                angles[l_idx] = prop;
                let mut ok = true;
                for &p_idx in &self.link_to_plaquettes[l_idx] {
                    let mut f_p = 0.0f64;
                    for &(li, sgn) in &self.plaquettes[p_idx] {
                        f_p += sgn * angles[li];
                    }
                    let n = 2.0 * (3.0 * f_p).sin().abs();
                    if n >= eps_adm {
                        ok = false;
                        break;
                    }
                }
                if !ok {
                    angles[l_idx] = old;
                }
            }
        }
        let (max_n, rms_n, rms_fa) = self.plaquette_norm_stats_y1(&angles);
        assert!(max_n < eps_adm, "Admissibility hard wall violated: {max_n} >= {eps_adm}");
        (angles, max_n, rms_n, rms_fa)
    }

    fn apply_u1_gauge_transform(&self, angles: &[f64], alpha_site: &[f64]) -> Vec<f64> {
        let mut out = vec![0.0f64; angles.len()];
        for s in 0..self.site_count {
            for d in 0..self.dirs_per_site {
                let tgt = self.target[s][d];
                let idx = s * self.dirs_per_site + d;
                out[idx] = angles[idx] + alpha_site[s] - alpha_site[tgt];
            }
        }
        out
    }
}

struct OverlapOp {
    dim: usize,
    d_ov: Vec<C64>,
    sgn_hw: Vec<C64>,
    p_hat_l: Vec<C64>,
    min_abs_hw: f64,
    top_q: i32,
    gw_err: f64,
    gh5_sq_err: f64,
    chiral_err: f64,
}

fn build_hermitian_wilson_kernel(lat: &OverlapLattice, u1_angles: &[f64], q6y: i32) -> Vec<C64> {
    let n = lat.site_count * 4;
    let mut dw = vec![C64::new(0.0, 0.0); n * n];
    let diag = lat.diag_wilson - OVERLAP_MASS_M0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag, 0.0);
    }
    let gammas = dirac_gammas();
    let mut fwd_spin = vec![[[C64::new(0.0, 0.0); 4]; 4]; lat.dirs_per_site];
    let mut bwd_spin = vec![[[C64::new(0.0, 0.0); 4]; 4]; lat.dirs_per_site];
    for (d, vec) in lat.dir_vectors.iter().enumerate() {
        for sr in 0..4 {
            for sc in 0..4 {
                let mut g_dot_r = C64::new(0.0, 0.0);
                for mu in 0..4 {
                    if vec[mu] != 0 {
                        g_dot_r += gammas[mu][sr][sc] * (vec[mu] as f64);
                    }
                }
                let diag_s = if sr == sc { C64::new(-OVERLAP_WILSON_R, 0.0) } else { C64::new(0.0, 0.0) };
                fwd_spin[d][sr][sc] = (diag_s + g_dot_r) * lat.hop_scale;
                bwd_spin[d][sr][sc] = (diag_s - g_dot_r) * lat.hop_scale;
            }
        }
    }

    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let target = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let link_idx = site * lat.dirs_per_site + d;
            let theta = (q6y as f64) * u1_angles[link_idx];
            let u1 = C64::new(bc * theta.cos(), bc * theta.sin());
            let u1c = u1.conj();
            for sr in 0..4 {
                for sc in 0..4 {
                    let fs = fwd_spin[d][sr][sc];
                    let bs = bwd_spin[d][sr][sc];
                    if fs.norm_sqr() > 0.0 {
                        dw[(site * 4 + sr) * n + (target * 4 + sc)] += fs * u1;
                    }
                    if bs.norm_sqr() > 0.0 {
                        dw[(target * 4 + sr) * n + (site * 4 + sc)] += bs * u1c;
                    }
                }
            }
        }
    }

    let mut hw = vec![C64::new(0.0, 0.0); n * n];
    for site in 0..lat.site_count {
        for spin in 0..4 {
            let g5 = if spin < 2 { 1.0 } else { -1.0 };
            let row = site * 4 + spin;
            for col in 0..n {
                hw[row * n + col] = dw[row * n + col] * g5;
            }
        }
    }
    hw
}

fn build_overlap_op(lat: &OverlapLattice, u1_angles: &[f64], q6y: i32, verify_ids: bool) -> Option<OverlapOp> {
    let hw = build_hermitian_wilson_kernel(lat, u1_angles, q6y);
    let n = lat.site_count * 4;
    let (vals, vecs) = hermitian_eig(&hw, n);
    let mut min_abs = f64::INFINITY;
    let mut trace_sgn = 0i32;
    for &lam in &vals {
        min_abs = min_abs.min(lam.abs());
        trace_sgn += if lam >= 0.0 { 1 } else { -1 };
    }
    if min_abs < OVERLAP_HW_GAP_FLOOR {
        return None;
    }

    let v_scaled = Mat::from_fn(n, n, |r, k| {
        let sk = if vals[k] >= 0.0 { 1.0 } else { -1.0 };
        let z = vecs[k * n + r] * sk;
        faer::complex_native::c64::new(z.re, z.im)
    });
    let v_dag = Mat::from_fn(n, n, |k, c| {
        let z = vecs[k * n + c].conj();
        faer::complex_native::c64::new(z.re, z.im)
    });
    let prod = &v_scaled * &v_dag;
    let mut sgn_mat = vec![C64::new(0.0, 0.0); n * n];
    for i in 0..n {
        for j in 0..n {
            let e = prod[(i, j)];
            sgn_mat[i * n + j] = C64::new(e.re, e.im);
        }
    }

    let g5_of = |idx: usize| if (idx & 3) < 2 { 1.0 } else { -1.0 };
    let mut d_ov = vec![C64::new(0.0, 0.0); n * n];
    let mut gamma_hat_5 = vec![C64::new(0.0, 0.0); n * n];
    let mut p_hat_l = vec![C64::new(0.0, 0.0); n * n];
    for i in 0..n {
        let gi = g5_of(i);
        for j in 0..n {
            let id = if i == j { 1.0 } else { 0.0 };
            let d = C64::new(id, 0.0) + sgn_mat[i * n + j] * gi;
            d_ov[i * n + j] = d;
            let gh = (C64::new(id, 0.0) - d) * gi;
            gamma_hat_5[i * n + j] = gh;
            p_hat_l[i * n + j] = (C64::new(id, 0.0) - gh) * 0.5;
        }
    }

    let (gw_err, gh5_sq_err, chiral_err) = if verify_ids {
        // Exact Ginsparg-Wilson identity: D_ov + D_ov^dag - D_ov^dag * D_ov = 0
        let d_dag = cmat_dag(&d_ov, n, n);
        let ddag_d = cmat_mul(&d_dag, n, n, &d_ov, n);
        let mut gw_res = vec![C64::new(0.0, 0.0); n * n];
        for k in 0..(n * n) {
            gw_res[k] = d_ov[k] + d_dag[k] - ddag_d[k];
        }
        let mut gh_sq = cmat_mul(&gamma_hat_5, n, n, &gamma_hat_5, n);
        for i in 0..n {
            gh_sq[i * n + i] -= C64::new(1.0, 0.0);
        }
        let d_phl = cmat_mul(&d_ov, n, n, &p_hat_l, n);
        let mut ch_res = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            let pr = if g5_of(i) > 0.0 { 1.0 } else { 0.0 };
            for j in 0..n {
                ch_res[i * n + j] = d_phl[i * n + j] - d_ov[i * n + j] * pr;
            }
        }
        (cmat_frob_norm(&gw_res), cmat_frob_norm(&gh_sq), cmat_frob_norm(&ch_res))
    } else {
        (0.0, 0.0, 0.0)
    };

    Some(OverlapOp {
        dim: n,
        d_ov,
        sgn_hw: sgn_mat,
        p_hat_l,
        min_abs_hw: min_abs,
        top_q: trace_sgn / 2,
        gw_err,
        gh5_sq_err,
        chiral_err,
    })
}

struct ReferenceFrames {
    n_dim: usize,
    m_dim: usize,
    w0_dag: Vec<C64>,
    v0: Vec<C64>,
    v0_dag: Vec<C64>,
    free_gw_err: f64,
    free_gh5_sq_err: f64,
    free_chiral_err: f64,
}

fn build_reference_frames(lat: &OverlapLattice) -> ReferenceFrames {
    let zero_u1 = vec![0.0f64; lat.site_count * lat.dirs_per_site];
    let free = build_overlap_op(lat, &zero_u1, 0, true).expect("Free overlap must have nonzero gap");
    assert_eq!(free.top_q, 0);
    let n = free.dim;
    let m = n / 2;

    let mut w0 = vec![C64::new(0.0, 0.0); n * m];
    let mut cw = 0usize;
    for site in 0..lat.site_count {
        for spin in 0..2 {
            w0[(site * 4 + spin) * m + cw] = C64::new(1.0, 0.0);
            cw += 1;
        }
    }

    let apply_kramers = |u: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::new(0.0, 0.0); n];
        for site in 0..lat.site_count {
            let b = site * 4;
            out[b] = u[b + 1].conj();
            out[b + 1] = -u[b].conj();
            out[b + 2] = u[b + 3].conj();
            out[b + 3] = -u[b + 2].conj();
        }
        out
    };

    let (p_vals, p_vecs) = hermitian_eig(&free.p_hat_l, n);
    let mut pool: Vec<Vec<C64>> = Vec::new();
    for k in 0..n {
        if (p_vals[k] - 1.0).abs() < 1e-10 {
            pool.push(p_vecs[k * n..(k + 1) * n].to_vec());
        }
    }
    assert_eq!(pool.len(), m);

    let mut chosen: Vec<Vec<C64>> = Vec::with_capacity(m);
    for _ in 0..(m / 2) {
        let mut best_norm = -1.0f64;
        let mut best_vec = None;
        for cand_orig in &pool {
            let mut cand = cand_orig.clone();
            for _ in 0..2 {
                for b in &chosen {
                    let mut dot = C64::new(0.0, 0.0);
                    for i in 0..n {
                        dot += b[i].conj() * cand[i];
                    }
                    for i in 0..n {
                        cand[i] -= dot * b[i];
                    }
                }
            }
            let nm = cand.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
            if nm > best_norm {
                best_norm = nm;
                best_vec = Some(cand);
            }
        }
        let mut v = best_vec.unwrap();
        for z in &mut v {
            *z /= best_norm;
        }
        let partner = apply_kramers(&v);
        chosen.push(v);
        chosen.push(partner);
    }

    let mut v0 = vec![C64::new(0.0, 0.0); n * m];
    for c in 0..m {
        for r in 0..n {
            v0[r * m + c] = chosen[c][r];
        }
    }
    let v0_dag = cmat_dag(&v0, n, m);
    let mut w0_dag = cmat_dag(&w0, n, m);
    let m_free = cmat_mul(&cmat_mul(&w0_dag, m, n, &free.d_ov, n), m, n, &v0, m);
    let (_, free_ph) = complex_lu_det(&m_free, m).unwrap();
    if free_ph.cos() < 0.0 {
        for r in 0..n {
            w0[r * m] = -w0[r * m];
        }
        w0_dag = cmat_dag(&w0, n, m);
    }

    assert!(free.min_abs_hw > 0.99, "Free H_W gap must be >= 1.0");
    ReferenceFrames {
        n_dim: n,
        m_dim: m,
        w0_dag,
        v0,
        v0_dag,
        free_gw_err: free.gw_err,
        free_gh5_sq_err: free.gh5_sq_err,
        free_chiral_err: free.chiral_err,
    }
}

struct ProjectedChiralBlock {
    m_ov: Vec<C64>,
    v_frame: Vec<C64>,
    log_det: f64,
    phase: f64,
    min_abs_hw: f64,
    gw_err: f64,
}

fn eval_chiral_block(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
    q6y: i32,
    verify_ids: bool,
) -> Option<ProjectedChiralBlock> {
    let op = build_overlap_op(lat, u1_angles, q6y, verify_ids)?;
    if op.top_q != 0 {
        return None;
    }
    let n = frames.n_dim;
    let m = frames.m_dim;
    let p_v0 = cmat_mul(&op.p_hat_l, n, n, &frames.v0, m);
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
    let w0d_dov = cmat_mul(&frames.w0_dag, m, n, &op.d_ov, n);
    let m_ov = cmat_mul(&w0d_dov, m, n, &v_frame, m);
    let (log_det, phase) = complex_lu_det(&m_ov, m)?;
    Some(ProjectedChiralBlock {
        m_ov,
        v_frame,
        log_det,
        phase,
        min_abs_hw: op.min_abs_hw,
        gw_err: op.gw_err,
    })
}

fn eval_rep_phases(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
) -> Option<(f64, f64, f64, f64, f64)> {
    let b1 = eval_chiral_block(lat, frames, u1_angles, 1, false)?;
    let bm4 = eval_chiral_block(lat, frames, u1_angles, -4, false)?;
    let b2 = eval_chiral_block(lat, frames, u1_angles, 2, false)?;
    let bm3 = eval_chiral_block(lat, frames, u1_angles, -3, false)?;
    let b6 = eval_chiral_block(lat, frames, u1_angles, 6, false)?;
    let bm6 = eval_chiral_block(lat, frames, u1_angles, -6, false)?;

    let min_hw = b1.min_abs_hw
        .min(bm4.min_abs_hw)
        .min(b2.min_abs_hw)
        .min(bm3.min_abs_hw)
        .min(b6.min_abs_hw)
        .min(bm6.min_abs_hw);
    let th_sm16 = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 3.0 * b2.phase + 2.0 * bm3.phase + b6.phase,
    );
    let th_14l = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 3.0 * b2.phase + 2.0 * bm3.phase,
    );
    let th_single = wrap_angle_rad(b6.phase);
    let th_vl = wrap_angle_rad(b6.phase + bm6.phase);
    Some((th_sm16, th_14l, th_single, th_vl, min_hw))
}

fn eval_berry_loop_holonomy(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    loop_configs: &[Vec<f64>],
) -> Option<(f64, f64, f64, f64, f64, f64)> {
    let k_pts = loop_configs.len();
    let n = frames.n_dim;
    let m = frames.m_dim;
    let charges = [1i32, -4, 2, -3, 6, -6];
    let mut charge_hol = [0.0f64; 6];
    let mut min_hw = f64::INFINITY;
    let mut max_plaq = 0.0f64;
    for cfg in loop_configs {
        max_plaq = max_plaq.max(lat.max_plaquette_norm_y1(cfg));
    }

    let charge_results: Vec<Option<(f64, f64)>> = charges
        .par_iter()
        .map(|&q6y| {
            let mut local_min_hw = f64::INFINITY;
            let mut v_list: Vec<Vec<C64>> = Vec::with_capacity(k_pts);
            for cfg in loop_configs {
                let blk = eval_chiral_block(lat, frames, cfg, q6y, false)?;
                local_min_hw = local_min_hw.min(blk.min_abs_hw);
                v_list.push(blk.v_frame);
            }
            let mut total_ph = 0.0f64;
            for k in 0..k_pts {
                let v_cur_dag = cmat_dag(&v_list[k], n, m);
                let v_next = &v_list[(k + 1) % k_pts];
                let ov = cmat_mul(&v_cur_dag, m, n, v_next, m);
                let (_, ph) = complex_lu_det(&ov, m)?;
                total_ph += ph;
            }
            Some((wrap_angle_rad(total_ph), local_min_hw))
        })
        .collect();
    for (ci, res) in charge_results.into_iter().enumerate() {
        let (hol, hw) = res?;
        charge_hol[ci] = hol;
        min_hw = min_hw.min(hw);
    }

    let h_sm16 = wrap_angle_rad(
        6.0 * charge_hol[0]
            + 3.0 * charge_hol[1]
            + 3.0 * charge_hol[2]
            + 2.0 * charge_hol[3]
            + charge_hol[4],
    );
    let h_14l = wrap_angle_rad(
        6.0 * charge_hol[0] + 3.0 * charge_hol[1] + 3.0 * charge_hol[2] + 2.0 * charge_hol[3],
    );
    let h_single = wrap_angle_rad(charge_hol[4]);
    let h_vl = wrap_angle_rad(charge_hol[4] + charge_hol[5]);
    Some((h_sm16, h_14l, h_single, h_vl, max_plaq, min_hw))
}

fn build_2param_square_loop(
    lat: &OverlapLattice,
    base: &[f64],
    delta1: &[f64],
    delta2_or_gauge: &[f64],
    is_gauge_dir2: bool,
    steps_per_side: usize,
) -> Vec<Vec<f64>> {
    let n_links = base.len();
    let eval_pt = |s1: f64, s2: f64| -> Vec<f64> {
        let mut u: Vec<f64> = (0..n_links).map(|i| base[i] + s1 * delta1[i]).collect();
        if is_gauge_dir2 {
            let alpha: Vec<f64> = delta2_or_gauge.iter().map(|&a| s2 * a).collect();
            lat.apply_u1_gauge_transform(&u, &alpha)
        } else {
            for i in 0..n_links {
                u[i] += s2 * delta2_or_gauge[i];
            }
            u
        }
    };
    let mut pts = Vec::with_capacity(4 * steps_per_side);
    for k in 0..steps_per_side {
        let t = (k as f64) / (steps_per_side as f64);
        pts.push(eval_pt(t, 0.0));
    }
    for k in 0..steps_per_side {
        let t = (k as f64) / (steps_per_side as f64);
        pts.push(eval_pt(1.0, t));
    }
    for k in 0..steps_per_side {
        let t = 1.0 - (k as f64) / (steps_per_side as f64);
        pts.push(eval_pt(t, 1.0));
    }
    for k in 0..steps_per_side {
        let t = 1.0 - (k as f64) / (steps_per_side as f64);
        pts.push(eval_pt(0.0, t));
    }
    pts
}

fn jackknife_rms_and_se(vals: &[f64]) -> (f64, f64) {
    let n = vals.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let nf = n as f64;
    let sum_sq: f64 = vals.iter().map(|&v| v * v).sum();
    let rms = (sum_sq / nf).sqrt();
    if n < 2 {
        return (rms, 0.0);
    }
    let jk: Vec<f64> = vals.iter().map(|&v| ((sum_sq - v * v).max(0.0) / (nf - 1.0)).sqrt()).collect();
    let jm = jk.iter().sum::<f64>() / nf;
    let se = (jk.iter().map(|&v| (v - jm) * (v - jm)).sum::<f64>() * ((nf - 1.0) / nf)).sqrt();
    (rms, se)
}

#[derive(Clone, Debug, Serialize)]
struct LargeVolIdentityCheckJson {
    d4_v16_interacting_gw_err: f64,
    d4_v16_polar_vs_eig_sign_err: f64,
    d4_v81_free_gw_err: f64,
    d4_v81_interacting_gw_err: f64,
    d4_v81_free_gh5_sq_err: f64,
    d4_v81_free_chiral_err: f64,
    d4_v81_interacting_gh5_sq_err: f64,
    d4_v81_interacting_chiral_err: f64,
    d4_v81_polar_vs_eig_sign_err: f64,
    d4_v81_lu_vs_qr_log_err: f64,
    d4_v81_lu_vs_qr_phase_err: f64,
    z4_v81_free_gw_err: f64,
    z4_v81_interacting_gw_err: f64,
}

#[derive(Clone, Debug, Serialize)]
struct LargeVolSweepRowJson {
    volume_n: usize,
    strictly_simple_2cycle_free: bool,
    singlet_dim: usize,
    eps_adm_label: String,
    d4_eps_used: Option<f64>,
    z4_eps_used: Option<f64>,
    d4_accepted: usize,
    d4_max_plaq_observed: f64,
    d4_rms_f_over_area: f64,
    d4_rms_link_landau: f64,
    d4_max_landau_div: f64,
    d4_min_abs_hw: f64,
    d4_sm16_rms: f64,
    d4_sm16_rms_se: f64,
    d4_anom14_rms: f64,
    d4_single_weyl_rms: f64,
    d4_vector_like_rms: f64,
    z4_accepted: usize,
    z4_max_plaq_observed: f64,
    z4_rms_f_over_area: f64,
    z4_rms_link_landau: f64,
    z4_max_landau_div: f64,
    z4_min_abs_hw: f64,
    z4_sm16_rms: f64,
    z4_sm16_rms_se: f64,
    z4_anom14_rms: f64,
    z4_vector_like_rms: f64,
    rms_ratio_d4_over_z4: f64,
    // Multi-loop ensemble RMS of frame-independent Luscher GV curvature F_L (D4 vs Z4)
    n_loops: usize,
    d4_luscher_gv_sm16_rms: f64,
    d4_luscher_gv_14l_rms: f64,
    d4_luscher_gv_single_weyl_rms: f64,
    d4_luscher_gv_vector_like_rms: f64,
    d4_luscher_gv_suppression_14l_over_16l: f64,
    z4_luscher_gv_sm16_rms: f64,
    z4_luscher_gv_14l_rms: f64,
    z4_luscher_gv_vector_like_rms: f64,
    z4_luscher_gv_suppression_14l_over_16l: f64,
    luscher_gv_ratio_d4_over_z4: f64,
    // Multi-loop ensemble RMS of frame-independent curved Berry holonomy (D4 vs Z4)
    d4_berry_curved_sm16_rms: f64,
    d4_berry_curved_14l_rms: f64,
    d4_berry_curved_vector_like_rms: f64,
    d4_berry_curved_suppression_14l_over_16l: f64,
    z4_berry_curved_sm16_rms: f64,
    z4_berry_curved_14l_rms: f64,
    z4_berry_curved_vector_like_rms: f64,
    z4_berry_curved_suppression_14l_over_16l: f64,
    berry_curved_ratio_d4_over_z4: f64,
}

#[derive(Clone, Debug, Serialize)]
struct VolumeScalingVerdictJson {
    eps005_v32_with_2cycles_gv_ratio_d4_over_z4: f64,
    eps005_v81_2cycle_free_gv_ratio_d4_over_z4: f64,
    eps005_v81_flux_matched_gv_ratio_d4_over_z4: f64,
    eps005_v32_z4_14l_over_16l_gv_suppression: f64,
    eps005_v81_z4_14l_over_16l_gv_suppression: f64,
    eps005_v81_d4_14l_over_16l_gv_suppression: f64,
    eps005_v32_over_v81_gv_ratio_reduction_factor: f64,
    weak_flux_penalty_was_small_torus_2cycle_artifact: bool,
    verdict_summary: String,
}

#[derive(Clone, Debug, Serialize)]
struct Part2LargeVolResultJson {
    overlap_mass_m0: f64,
    wilson_r: f64,
    landau_gauge_fixed: bool,
    identity_check: LargeVolIdentityCheckJson,
    sweep_v32_with_2cycles: Vec<LargeVolSweepRowJson>,
    sweep_v81_2cycle_free: Vec<LargeVolSweepRowJson>,
    matched_flux_v81_2cycle_free: Vec<LargeVolSweepRowJson>,
    volume_scaling_verdict: VolumeScalingVerdictJson,
}

fn eval_multi_loop_holonomy(
    lat: &OverlapLattice,
    fr: &ReferenceFrames,
    eps_opt: Option<f64>,
    n_loops: usize,
    metro_sweeps: usize,
    seed_base: u64,
) -> (
    (f64, f64, f64, f64, f64), // gv: sm16, 14l, sgl, vl, supp
    (f64, f64, f64, f64),      // cv: sm16, 14l, vl, supp
) {
    let mut gv16 = Vec::new();
    let mut gv14 = Vec::new();
    let mut gvsg = Vec::new();
    let mut gvvl = Vec::new();
    let mut cv16 = Vec::new();
    let mut cv14 = Vec::new();
    let mut cvvl = Vec::new();

    for l_idx in 0..n_loops {
        let mut l_rng = SplitMix64::new(seed_base.wrapping_add((l_idx as u64).wrapping_mul(17_389)));
        let (base_fix, d1_fix, d2_fix) = match eps_opt {
            Some(eps) => {
                let (b_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.60 * eps, metro_sweeps, &mut l_rng);
                let (d1_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.18 * eps, metro_sweeps / 2 + 10, &mut l_rng);
                let (d2_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.18 * eps, metro_sweeps / 2 + 10, &mut l_rng);
                (
                    lat.fix_landau_gauge(&b_raw).0,
                    lat.fix_landau_gauge(&d1_raw).0,
                    lat.fix_landau_gauge(&d2_raw).0,
                )
            }
            None => {
                let b_raw: Vec<f64> = (0..(lat.site_count * lat.dirs_per_site))
                    .map(|_| (2.0 * l_rng.next_open_unit() - 1.0) * PI)
                    .collect();
                let (d1_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.08, 30, &mut l_rng);
                let (d2_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.08, 30, &mut l_rng);
                (
                    lat.fix_landau_gauge(&b_raw).0,
                    lat.fix_landau_gauge(&d1_raw).0,
                    lat.fix_landau_gauge(&d2_raw).0,
                )
            }
        };
        let alpha_site: Vec<f64> = (0..lat.site_count)
            .map(|_| 0.08 * (2.0 * l_rng.next_open_unit() - 1.0))
            .collect();

        let gv_loop = build_2param_square_loop(lat, &base_fix, &d1_fix, &alpha_site, true, 1);
        if let Some((g16, g14, gsg, gvl, mp, _)) = eval_berry_loop_holonomy(lat, fr, &gv_loop) {
            if let Some(eps) = eps_opt {
                assert!(mp < eps, "GV loop exceeded eps_adm={eps}: {mp}");
            }
            gv16.push(g16);
            gv14.push(g14);
            gvsg.push(gsg);
            gvvl.push(gvl);
        }

        let cv_loop = build_2param_square_loop(lat, &base_fix, &d1_fix, &d2_fix, false, 1);
        if let Some((c16, c14, _, cvl, mp, _)) = eval_berry_loop_holonomy(lat, fr, &cv_loop) {
            if let Some(eps) = eps_opt {
                assert!(mp < eps, "Berry loop exceeded eps_adm={eps}: {mp}");
            }
            cv16.push(c16);
            cv14.push(c14);
            cvvl.push(cvl);
        }
    }

    let rms = |v: &[f64]| -> f64 {
        if v.is_empty() {
            f64::NAN
        } else {
            (v.iter().map(|x| x * x).sum::<f64>() / (v.len() as f64)).sqrt()
        }
    };
    let g16_r = rms(&gv16);
    let g14_r = rms(&gv14);
    let gsg_r = rms(&gvsg);
    let gvl_r = rms(&gvvl);
    let c16_r = rms(&cv16);
    let c14_r = rms(&cv14);
    let cvl_r = rms(&cvvl);
    (
        (g16_r, g14_r, gsg_r, gvl_r, g14_r / g16_r.max(1e-15)),
        (c16_r, c14_r, cvl_r, c14_r / c16_r.max(1e-15)),
    )
}

fn run_part_2(
    lat_d4_16: &OverlapLattice,
    lat_d4_32: &OverlapLattice,
    lat_z4_32: &OverlapLattice,
    lat_d4_81: &OverlapLattice,
    lat_z4_81: &OverlapLattice,
    mode: &str,
) -> Part2LargeVolResultJson {
    let is_smoke = mode == "smoke";
    let ((fr_d4_32, fr_z4_32), (fr_d4_81, fr_z4_81)) = rayon::join(
        || rayon::join(|| build_reference_frames(lat_d4_32), || build_reference_frames(lat_z4_32)),
        || rayon::join(|| build_reference_frames(lat_d4_81), || build_reference_frames(lat_z4_81)),
    );

    // Dual-method exact identity verification on V=16 and strictly-simple 2-cycle-free V=81
    let mut id_rng = SplitMix64::new(0x9016_0001);
    let (u1_16_raw, _, _, _) = lat_d4_16.sample_admissible_u1_metropolis(0.20, 40, &mut id_rng);
    let (u1_16, _, _) = lat_d4_16.fix_landau_gauge(&u1_16_raw);
    let mut id_rng81 = SplitMix64::new(0x9081_0001);
    let (u1_81_raw, mp81, _, _) = lat_d4_81.sample_admissible_u1_metropolis(0.20, 40, &mut id_rng81);
    assert!(mp81 < 0.20);
    let (u1_81, _, _) = lat_d4_81.fix_landau_gauge(&u1_81_raw);
    let (u1_z81_raw, _, _, _) = lat_z4_81.sample_admissible_u1_metropolis(0.20, 40, &mut id_rng81);
    let (u1_z81, _, _) = lat_z4_81.fix_landau_gauge(&u1_z81_raw);

    let ((op_16, d4_v16_polar_err), ((op_81, d4_v81_polar_err), (cal_blk_81, (qr_log_81, qr_ph_81), cal_blk_z81))) =
        rayon::join(
            || {
                let op = build_overlap_op(lat_d4_16, &u1_16, 6, true).unwrap();
                let hw = build_hermitian_wilson_kernel(lat_d4_16, &u1_16, 6);
                let polar = hermitian_sign_polar(&hw, op.dim).unwrap();
                let diff: Vec<C64> = op.sgn_hw.iter().zip(polar.iter()).map(|(a, b)| a - b).collect();
                (op, cmat_frob_norm(&diff))
            },
            || {
                rayon::join(
                    || {
                        let op = build_overlap_op(lat_d4_81, &u1_81, 6, true).unwrap();
                        let hw = build_hermitian_wilson_kernel(lat_d4_81, &u1_81, 6);
                        let polar = hermitian_sign_polar(&hw, op.dim).unwrap();
                        let diff: Vec<C64> = op.sgn_hw.iter().zip(polar.iter()).map(|(a, b)| a - b).collect();
                        (op, cmat_frob_norm(&diff))
                    },
                    || {
                        let (blk81, blkz81) = rayon::join(
                            || eval_chiral_block(lat_d4_81, &fr_d4_81, &u1_81, 6, true).unwrap(),
                            || eval_chiral_block(lat_z4_81, &fr_z4_81, &u1_z81, 6, true).unwrap(),
                        );
                        let qr = complex_qr_det(&blk81.m_ov, fr_d4_81.m_dim).unwrap();
                        (blk81, qr, blkz81)
                    },
                )
            },
        );

    let identity_check = LargeVolIdentityCheckJson {
        d4_v16_interacting_gw_err: op_16.gw_err,
        d4_v16_polar_vs_eig_sign_err: d4_v16_polar_err,
        d4_v81_free_gw_err: fr_d4_81.free_gw_err,
        d4_v81_interacting_gw_err: cal_blk_81.gw_err,
        d4_v81_free_gh5_sq_err: fr_d4_81.free_gh5_sq_err,
        d4_v81_free_chiral_err: fr_d4_81.free_chiral_err,
        d4_v81_interacting_gh5_sq_err: op_81.gh5_sq_err,
        d4_v81_interacting_chiral_err: op_81.chiral_err,
        d4_v81_polar_vs_eig_sign_err: d4_v81_polar_err,
        d4_v81_lu_vs_qr_log_err: (cal_blk_81.log_det - qr_log_81).abs(),
        d4_v81_lu_vs_qr_phase_err: circular_phase_distance(cal_blk_81.phase, qr_ph_81),
        z4_v81_free_gw_err: fr_z4_81.free_gw_err,
        z4_v81_interacting_gw_err: cal_blk_z81.gw_err,
    };

    let run_sweep = |lat_d4: &OverlapLattice,
                     fr_d4: &ReferenceFrames,
                     lat_z4: &OverlapLattice,
                     fr_z4: &ReferenceFrames,
                     is_2cycle_free: bool,
                     spec_rows: &[(&str, Option<f64>, Option<f64>)],
                     target_samples: usize,
                     n_loops: usize,
                     metro_sweeps: usize,
                     seed_base: u64|
     -> Vec<LargeVolSweepRowJson> {
        spec_rows
            .par_iter()
            .enumerate()
            .map(|(t_idx, &(label, eps_d4_opt, eps_z4_opt))| {
                let eval_ens = |lat: &OverlapLattice, fr: &ReferenceFrames, eps_opt: Option<f64>, e_seed: u64| {
                    let mut sm16s = Vec::with_capacity(target_samples);
                    let mut a14s = Vec::with_capacity(target_samples);
                    let mut sgls = Vec::with_capacity(target_samples);
                    let mut vls = Vec::with_capacity(target_samples);
                    let mut min_hw = f64::INFINITY;
                    let mut max_plaq = 0.0f64;
                    let mut rms_fa_sum = 0.0f64;
                    let mut rms_link_sum = 0.0f64;
                    let mut max_div = 0.0f64;

                    for draw in 0..(target_samples * 3) {
                        if sm16s.len() >= target_samples {
                            break;
                        }
                        let mut rng = SplitMix64::new(e_seed.wrapping_add((draw as u64).wrapping_mul(10_007)));
                        let (ang_raw, mp, _, rfa) = match eps_opt {
                            Some(eps) => lat.sample_admissible_u1_metropolis(eps, metro_sweeps, &mut rng),
                            None => {
                                let a: Vec<f64> = (0..(lat.site_count * lat.dirs_per_site))
                                    .map(|_| (2.0 * rng.next_open_unit() - 1.0) * PI)
                                    .collect();
                                let (mp, rp, rfa) = lat.plaquette_norm_stats_y1(&a);
                                (a, mp, rp, rfa)
                            }
                        };
                        let (ang_fix, rlink, ldiv) = lat.fix_landau_gauge(&ang_raw);
                        if let Some((sm, a14, sg, vl, hw)) = eval_rep_phases(lat, fr, &ang_fix) {
                            sm16s.push(sm);
                            a14s.push(a14);
                            sgls.push(sg);
                            vls.push(vl);
                            min_hw = min_hw.min(hw);
                            max_plaq = max_plaq.max(mp);
                            rms_fa_sum += rfa;
                            rms_link_sum += rlink;
                            max_div = max_div.max(ldiv);
                        }
                    }
                    let (sm_rms, sm_se) = jackknife_rms_and_se(&sm16s);
                    let (a14_rms, _) = jackknife_rms_and_se(&a14s);
                    let (sg_rms, _) = jackknife_rms_and_se(&sgls);
                    let (vl_rms, _) = jackknife_rms_and_se(&vls);
                    let denom = sm16s.len().max(1) as f64;
                    (
                        sm16s.len(),
                        max_plaq,
                        rms_fa_sum / denom,
                        rms_link_sum / denom,
                        max_div,
                        min_hw,
                        sm_rms,
                        sm_se,
                        a14_rms,
                        sg_rms,
                        vl_rms,
                    )
                };

                let ((d4, z4), ((d4_gv, d4_cv), (z4_gv, z4_cv))) = rayon::join(
                    || {
                        rayon::join(
                            || eval_ens(lat_d4, fr_d4, eps_d4_opt, seed_base + (t_idx as u64) * 100_003),
                            || eval_ens(lat_z4, fr_z4, eps_z4_opt, seed_base + 50_000_000 + (t_idx as u64) * 100_003),
                        )
                    },
                    || {
                        rayon::join(
                            || eval_multi_loop_holonomy(
                                lat_d4, fr_d4, eps_d4_opt, n_loops, metro_sweeps, seed_base + 90_000_000 + (t_idx as u64) * 4099,
                            ),
                            || eval_multi_loop_holonomy(
                                lat_z4, fr_z4, eps_z4_opt, n_loops, metro_sweeps, seed_base + 95_000_000 + (t_idx as u64) * 4099,
                            ),
                        )
                    },
                );

                LargeVolSweepRowJson {
                    volume_n: lat_d4.site_count,
                    strictly_simple_2cycle_free: is_2cycle_free,
                    singlet_dim: fr_d4.n_dim,
                    eps_adm_label: label.to_string(),
                    d4_eps_used: eps_d4_opt,
                    z4_eps_used: eps_z4_opt,
                    d4_accepted: d4.0,
                    d4_max_plaq_observed: d4.1,
                    d4_rms_f_over_area: d4.2,
                    d4_rms_link_landau: d4.3,
                    d4_max_landau_div: d4.4,
                    d4_min_abs_hw: d4.5,
                    d4_sm16_rms: d4.6,
                    d4_sm16_rms_se: d4.7,
                    d4_anom14_rms: d4.8,
                    d4_single_weyl_rms: d4.9,
                    d4_vector_like_rms: d4.10,
                    z4_accepted: z4.0,
                    z4_max_plaq_observed: z4.1,
                    z4_rms_f_over_area: z4.2,
                    z4_rms_link_landau: z4.3,
                    z4_max_landau_div: z4.4,
                    z4_min_abs_hw: z4.5,
                    z4_sm16_rms: z4.6,
                    z4_sm16_rms_se: z4.7,
                    z4_anom14_rms: z4.8,
                    z4_vector_like_rms: z4.10,
                    rms_ratio_d4_over_z4: d4.6 / z4.6.max(1e-15),
                    n_loops,
                    d4_luscher_gv_sm16_rms: d4_gv.0,
                    d4_luscher_gv_14l_rms: d4_gv.1,
                    d4_luscher_gv_single_weyl_rms: d4_gv.2,
                    d4_luscher_gv_vector_like_rms: d4_gv.3,
                    d4_luscher_gv_suppression_14l_over_16l: d4_gv.4,
                    z4_luscher_gv_sm16_rms: z4_gv.0,
                    z4_luscher_gv_14l_rms: z4_gv.1,
                    z4_luscher_gv_vector_like_rms: z4_gv.3,
                    z4_luscher_gv_suppression_14l_over_16l: z4_gv.4,
                    luscher_gv_ratio_d4_over_z4: d4_gv.0 / z4_gv.0.max(1e-15),
                    d4_berry_curved_sm16_rms: d4_cv.0,
                    d4_berry_curved_14l_rms: d4_cv.1,
                    d4_berry_curved_vector_like_rms: d4_cv.2,
                    d4_berry_curved_suppression_14l_over_16l: d4_cv.3,
                    z4_berry_curved_sm16_rms: z4_cv.0,
                    z4_berry_curved_14l_rms: z4_cv.1,
                    z4_berry_curved_vector_like_rms: z4_cv.2,
                    z4_berry_curved_suppression_14l_over_16l: z4_cv.3,
                    berry_curved_ratio_d4_over_z4: d4_cv.0 / z4_cv.0.max(1e-15),
                }
            })
            .collect()
    };

    let thresholds_v32: Vec<(&str, Option<f64>, Option<f64>)> = if is_smoke {
        vec![("0.05", Some(0.05), Some(0.05)), ("rough_Haar", None, None)]
    } else {
        vec![
            ("0.05", Some(0.05), Some(0.05)),
            ("0.10", Some(0.10), Some(0.10)),
            ("0.20", Some(0.20), Some(0.20)),
            ("0.40", Some(0.40), Some(0.40)),
            ("0.80", Some(0.80), Some(0.80)),
            ("rough_Haar", None, None),
        ]
    };

    let thresholds_v81: Vec<(&str, Option<f64>, Option<f64>)> = if is_smoke {
        vec![("0.05", Some(0.05), Some(0.05)), ("rough_Haar", None, None)]
    } else {
        vec![
            ("0.05", Some(0.05), Some(0.05)),
            ("0.10", Some(0.10), Some(0.10)),
            ("0.20", Some(0.20), Some(0.20)),
            ("0.40", Some(0.40), Some(0.40)),
            ("0.80", Some(0.80), Some(0.80)),
            ("rough_Haar", None, None),
        ]
    };

    let area_ratio = 3.0_f64.sqrt() / 2.0;
    let flux_v81: Vec<(&str, Option<f64>, Option<f64>)> = if is_smoke {
        vec![("0.05_flux", Some(0.05 * area_ratio), Some(0.05))]
    } else {
        vec![
            ("0.05_flux", Some(0.05 * area_ratio), Some(0.05)),
            ("0.10_flux", Some(0.10 * area_ratio), Some(0.10)),
            ("0.20_flux", Some(0.20 * area_ratio), Some(0.20)),
            ("0.40_flux", Some(0.40 * area_ratio), Some(0.40)),
        ]
    };

    let v32_samples = if is_smoke { 2 } else { 8 };
    let v32_loops = if is_smoke { 1 } else { 4 };
    let v81_samples = if is_smoke { 1 } else { 6 };
    let v81_loops = if is_smoke { 1 } else { 3 };

    let (sweep_v32, (sweep_v81, matched_flux_v81)) = rayon::join(
        || run_sweep(lat_d4_32, &fr_d4_32, lat_z4_32, &fr_z4_32, false, &thresholds_v32, v32_samples, v32_loops, 60, 0x9100_0001),
        || {
            rayon::join(
                || run_sweep(lat_d4_81, &fr_d4_81, lat_z4_81, &fr_z4_81, true, &thresholds_v81, v81_samples, v81_loops, 50, 0x9200_0001),
                || run_sweep(lat_d4_81, &fr_d4_81, lat_z4_81, &fr_z4_81, true, &flux_v81, v81_samples, v81_loops, 50, 0x9300_0001),
            )
        },
    );

    let r05_32 = &sweep_v32[0];
    let r05_81 = &sweep_v81[0];
    let f05_81 = &matched_flux_v81[0];
    let flux_gv_ratios: Vec<String> = matched_flux_v81
        .iter()
        .map(|r| format!("{}={:.2}x", r.eps_adm_label, r.luscher_gv_ratio_d4_over_z4))
        .collect();
    let reduction = r05_32.luscher_gv_ratio_d4_over_z4 / r05_81.luscher_gv_ratio_d4_over_z4.max(1e-15);
    let was_artifact = r05_81.luscher_gv_ratio_d4_over_z4 < 2.0 || reduction > 3.0;
    let verdict_summary = format!(
        "At eps_adm=0.05: V=32 (with 2-cycles) D4/Z4 Luscher GV ratio={:.2}x (Z4 14L/16L supp={:.1}x); strictly-simple 2-cycle-free V=81 D4/Z4 Luscher GV ratio={:.2}x (reduction={:.2}x, D4 14L/16L supp={:.1}x, Z4 14L/16L supp={:.1}x); V=81 matched-flux GV ratios ({} loops/row): [{}].",
        r05_32.luscher_gv_ratio_d4_over_z4,
        r05_32.z4_luscher_gv_suppression_14l_over_16l,
        r05_81.luscher_gv_ratio_d4_over_z4,
        reduction,
        r05_81.d4_luscher_gv_suppression_14l_over_16l,
        r05_81.z4_luscher_gv_suppression_14l_over_16l,
        v81_loops,
        flux_gv_ratios.join(", "),
    );

    let volume_scaling_verdict = VolumeScalingVerdictJson {
        eps005_v32_with_2cycles_gv_ratio_d4_over_z4: r05_32.luscher_gv_ratio_d4_over_z4,
        eps005_v81_2cycle_free_gv_ratio_d4_over_z4: r05_81.luscher_gv_ratio_d4_over_z4,
        eps005_v81_flux_matched_gv_ratio_d4_over_z4: f05_81.luscher_gv_ratio_d4_over_z4,
        eps005_v32_z4_14l_over_16l_gv_suppression: r05_32.z4_luscher_gv_suppression_14l_over_16l,
        eps005_v81_z4_14l_over_16l_gv_suppression: r05_81.z4_luscher_gv_suppression_14l_over_16l,
        eps005_v81_d4_14l_over_16l_gv_suppression: r05_81.d4_luscher_gv_suppression_14l_over_16l,
        eps005_v32_over_v81_gv_ratio_reduction_factor: reduction,
        weak_flux_penalty_was_small_torus_2cycle_artifact: was_artifact,
        verdict_summary,
    };

    Part2LargeVolResultJson {
        overlap_mass_m0: OVERLAP_MASS_M0,
        wilson_r: OVERLAP_WILSON_R,
        landau_gauge_fixed: true,
        identity_check,
        sweep_v32_with_2cycles: sweep_v32,
        sweep_v81_2cycle_free: sweep_v81,
        matched_flux_v81_2cycle_free: matched_flux_v81,
        volume_scaling_verdict,
    }
}

// ================================================================================================
// SECTION 6: MAIN REPORT & CLI DRIVER
// ================================================================================================

#[derive(Serialize)]
struct DisclosureJson {
    k_continuous: usize,
    k_discrete: usize,
    zero_silent_clamps: bool,
    deterministic_seeds: bool,
    scope_boundary: &'static str,
}

#[derive(Serialize)]
struct FullReportJson {
    module: &'static str,
    mode: String,
    disclosure: DisclosureJson,
    geometry_audit: GeometryAuditJson,
    part_1_zero_momentum_glueball_sdp_and_mc: Part1ResultJson,
    part_2_large_vol_admissible_overlap: Part2LargeVolResultJson,
}

fn main() {
    let cli = CliArguments::parse();
    let mode = cli.mode;
    assert!(mode == "full" || mode == "smoke", "Unsupported mode: {mode}");

    let mc_lat = SimpleTimeSliceD4Torus::new([8, 4, 4, 4]);
    let lat_d4_16 = OverlapLattice::from_d4_isotropic(2);
    let lat_d4_32 = OverlapLattice::from_d4_ortho([4, 4, 2, 2]);
    let lat_z4_32 = OverlapLattice::from_z4([4, 2, 2, 2]);
    let lat_d4_81 = OverlapLattice::from_d4_isotropic(3);
    let lat_z4_81 = OverlapLattice::from_z4([3, 3, 3, 3]);

    let spatial_coeffs = audit_spatial_staple_gram();
    let torus_audits = vec![
        lat_d4_16.audit_topology(),
        lat_d4_32.audit_topology(),
        lat_z4_32.audit_topology(),
        lat_d4_81.audit_topology(),
        lat_z4_81.audit_topology(),
    ];
    assert!(torus_audits[3].strictly_simple_2cycle_free && torus_audits[3].volume_sites == 81);
    assert!(torus_audits[4].strictly_simple_2cycle_free && torus_audits[4].volume_sites == 81);
    assert!(!torus_audits[1].strictly_simple_2cycle_free);

    let sm16 = [1i32, 1, 1, 1, 1, 1, -4, -4, -4, 2, 2, 2, -3, -3, 6, 0];
    let anom14 = &sm16[0..14];

    let geometry_audit = GeometryAuditJson {
        root_count: 24,
        mc_lattice_dims: mc_lat.dims,
        mc_sites: mc_lat.vol,
        mc_triangles: mc_lat.triangles.len(),
        mc_self_loops: mc_lat.self_loops,
        mc_two_cycles: mc_lat.two_cycles,
        mc_spatial_triangles_per_slice: mc_lat.spatial_tris_by_t[0].len(),
        mc_straddling_triangles_t0: mc_lat.straddling_t0,
        mc_straddling_triangles_t_half: mc_lat.straddling_t_half,
        mc_matching_independent_links: mc_lat.matching_links_t0,
        mc_matching_shared_vertices: mc_lat.matching_shared_vertices,
        mc_matching_shared_triangles_4d: mc_lat.matching_shared_triangles_4d,
        mc_matching_packing_fraction_num: 1,
        mc_matching_packing_fraction_den: 16,
        spatial_staple_gram_coeffs_w4a_w4b_w4r: spatial_coeffs,
        torus_audits,
        sm16_anomaly_linear: sm16.iter().sum(),
        sm16_anomaly_cubic: sm16.iter().map(|&q| q * q * q).sum(),
        anom14_anomaly_linear: anom14.iter().sum(),
        anom14_anomaly_cubic: anom14.iter().map(|&q| q * q * q).sum(),
    };

    let part_1 = run_part_1(&mc_lat, &mode);
    let part_2 = run_part_2(&lat_d4_16, &lat_d4_32, &lat_z4_32, &lat_d4_81, &lat_z4_81, &mode);

    let report = FullReportJson {
        module: "zero-momentum-glueball-sdp-large-vol-overlap",
        mode,
        disclosure: DisclosureJson {
            k_continuous: 0,
            k_discrete: 0,
            zero_silent_clamps: true,
            deterministic_seeds: true,
            scope_boundary: "Part 1 certifies exact 3x3 H_0 site-reflection-positive Hankel PSD and finite-volume zero-momentum 0++ decay ratios r_{0++} < 1 on [8,4,4,4] D_4 (N_sp = 256) via exact BigRational LDL^T dual certificates, but the finite-slice Cauchy-Schwarz upper bound G_{0++}(0) <= N_sp C_loc(0) scales with spatial volume V_3 and finite-tau SDP bounds do NOT prove the Clay continuum infinite-volume Yang-Mills mass gap lim_{tau->inf, V->inf, a->0+} m_eff(tau)/a > 0. Part 2 resolves small-torus 2-cycle artifacts at strictly-simple V_lat = 81 under smooth abelian |6Y| = 6 admissibility, but does NOT construct a non-perturbative rough-orbit or non-Abelian chiral lattice gauge theory.",
        },
        geometry_audit,
        part_1_zero_momentum_glueball_sdp_and_mc: part_1,
        part_2_large_vol_admissible_overlap: part_2,
    };

    let json_text = to_pretty_json_deterministic(&report).expect("serialize deterministic json");
    if let Some(out_path) = cli.output {
        let mut f = File::create(&out_path).expect("create output json");
        f.write_all(json_text.as_bytes()).expect("write output json");
        f.write_all(b"\n").expect("write newline");
    } else {
        println!("{json_text}");
    }
}

// ================================================================================================
// SECTION 7: PHYSICS-INVARIANT UNIT TESTS (>= 6 TESTS)
// ================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_v81_d4_and_z4_strictly_simple_zero_2cycles() {
        let d4_81 = OverlapLattice::from_d4_isotropic(3).audit_topology();
        let z4_81 = OverlapLattice::from_z4([3, 3, 3, 3]).audit_topology();
        let d4_32 = OverlapLattice::from_d4_ortho([4, 4, 2, 2]).audit_topology();
        let z4_32 = OverlapLattice::from_z4([4, 2, 2, 2]).audit_topology();

        assert_eq!(d4_81.volume_sites, 81);
        assert_eq!(d4_81.self_loops_total, 0);
        assert_eq!(d4_81.two_cycle_collisions_total, 0);
        assert!(d4_81.strictly_simple_2cycle_free);
        assert_eq!(d4_81.distinct_neighbors_per_site_min, 24);
        assert_eq!(d4_81.distinct_neighbors_per_site_max, 24);
        assert_eq!(d4_81.shortest_cycle_length, 3);

        assert_eq!(z4_81.volume_sites, 81);
        assert_eq!(z4_81.self_loops_total, 0);
        assert_eq!(z4_81.two_cycle_collisions_total, 0);
        assert!(z4_81.strictly_simple_2cycle_free);
        assert_eq!(z4_81.distinct_neighbors_per_site_min, 8);
        assert_eq!(z4_81.shortest_cycle_length, 3);

        // Contrast: V=32 tori DO have 2-cycle parallel-edge collisions
        assert!(d4_32.two_cycle_collisions_total > 0);
        assert!(!d4_32.strictly_simple_2cycle_free);
        assert!(z4_32.two_cycle_collisions_total > 0);
        assert!(!z4_32.strictly_simple_2cycle_free);
    }

    #[test]
    fn test_h0_zero_straddling_triangles_and_independent_matching() {
        let lat = SimpleTimeSliceD4Torus::new([8, 4, 4, 4]);
        assert_eq!(lat.vol, 256);
        assert_eq!(lat.self_loops, 0);
        assert_eq!(lat.two_cycles, 0);
        assert_eq!(lat.straddling_t0, 0);
        assert_eq!(lat.straddling_t_half, 0);
        assert_eq!(lat.spatial_tris_by_t[0].len(), 256);
        assert_eq!(lat.matching_links_t0, 16);
        assert_eq!(lat.matching_shared_vertices, 0);
        assert_eq!(lat.matching_shared_triangles_4d, 0);
        assert_eq!(audit_spatial_staple_gram(), [4, 4, 4]);
    }

    #[test]
    fn test_exact_rational_ldlt_reconstruction_and_negative_control() {
        // Valid strictly PD 3x3 Hankel matrix for 3-exponential G(t) = (1/2)^t + (1/3)^t + (1/5)^t
        let g = |t: u32| {
            BigRat::from_i128(1, 2i128.pow(t))
                .add(&BigRat::from_i128(1, 3i128.pow(t)))
                .add(&BigRat::from_i128(1, 5i128.pow(t)))
        };
        let good = vec![
            vec![g(0), g(1), g(2)],
            vec![g(1), g(2), g(3)],
            vec![g(2), g(3), g(4)],
        ];
        let (l, d) = exact_rational_ldlt_verify(&good).expect("PD Hankel must pass exact LDL^T");
        assert!(d.iter().all(|p| p.is_pos()));
        assert_eq!(l[0][0], BigRat::from_int(1));

        // Negative control: indefinite 3x3 Hankel matrix with G(1)^2 > G(0) * G(2)
        let bad = vec![
            vec![BigRat::from_int(1), BigRat::from_i128(4, 5), BigRat::from_i128(1, 2)],
            vec![BigRat::from_i128(4, 5), BigRat::from_i128(1, 2), BigRat::from_i128(1, 4)],
            vec![BigRat::from_i128(1, 2), BigRat::from_i128(1, 4), BigRat::from_i128(1, 8)],
        ];
        assert!(exact_rational_ldlt_verify(&bad).is_err(), "Indefinite Hankel must fail LDL^T");
    }

    #[test]
    fn test_broken_rp_hankel_negative_control() {
        // Exponentially decaying RP correlator G(tau) = exp(-0.8 * tau) + 0.3 * exp(-1.7 * tau)
        let g: Vec<f64> = (0..5).map(|t| (-0.8 * (t as f64)).exp() + 0.3 * (-1.7 * (t as f64)).exp()).collect();
        let h0 = vec![
            vec![g[0], g[1], g[2]],
            vec![g[1], g[2], g[3]],
            vec![g[2], g[3], g[4]],
        ];
        let h1 = vec![vec![g[1], g[2]], vec![g[2], g[3]]];
        assert!(real_sym_eigs_sorted(&h0)[0] > 0.0);
        assert!(real_sym_eigs_sorted(&h1)[0] > 0.0);

        // Broken 1-slice shift G_bad(tau) = G(|tau - 1|) fails H^(0) PSD
        let h0_bad = vec![
            vec![g[1], g[0], g[1]],
            vec![g[0], g[1], g[2]],
            vec![g[1], g[2], g[3]],
        ];
        assert!(real_sym_eigs_sorted(&h0_bad)[0] < -0.5);

        // Staggered alternating-sign operator keeps H^(0) PSD but flips H^(1) strictly negative
        let h0_alt = vec![
            vec![g[0], -g[1], g[2]],
            vec![-g[1], g[2], -g[3]],
            vec![g[2], -g[3], g[4]],
        ];
        let h1_alt = vec![vec![-g[1], g[2]], vec![g[2], -g[3]]];
        assert!(real_sym_eigs_sorted(&h0_alt)[0] > 0.0);
        assert!(real_sym_eigs_sorted(&h1_alt)[0] < -0.1);
    }

    #[test]
    fn test_overlap_gw_identity_polar_dual_method_and_frame_invariance() {
        let lat = OverlapLattice::from_d4_isotropic(2);
        let fr = build_reference_frames(&lat);
        let mut rng = SplitMix64::new(0x1234_5678);
        let (ang_raw, mp, _, _) = lat.sample_admissible_u1_metropolis(0.20, 40, &mut rng);
        assert!(mp < 0.20);
        let (ang, _, ldiv) = lat.fix_landau_gauge(&ang_raw);
        assert!(ldiv < 1e-11);

        let op = build_overlap_op(&lat, &ang, 6, true).unwrap();
        assert!(op.gw_err < 1e-12, "GW residual too large: {}", op.gw_err);
        assert!(op.gh5_sq_err < 1e-12);
        assert!(op.chiral_err < 1e-12);

        // Dual-method: polar iteration matches exact eigendecomposition sign(H_W) to < 1e-12
        let hw = build_hermitian_wilson_kernel(&lat, &ang, 6);
        let sgn_polar = hermitian_sign_polar(&hw, op.dim).unwrap();
        let diff: Vec<C64> = op.sgn_hw.iter().zip(sgn_polar.iter()).map(|(a, b)| a - b).collect();
        assert!(cmat_frob_norm(&diff) < 1e-12);

        // Negative control: perturbing D_ov breaks the Ginsparg-Wilson identity cleanly
        let mut d_bad = op.d_ov.clone();
        d_bad[0] += C64::new(0.1, 0.0);
        let d_bad_dag = cmat_dag(&d_bad, op.dim, op.dim);
        let prod = cmat_mul(&d_bad_dag, op.dim, op.dim, &d_bad, op.dim);
        let gw_bad: Vec<C64> = (0..(op.dim * op.dim)).map(|k| d_bad[k] + d_bad_dag[k] - prod[k]).collect();
        assert!(cmat_frob_norm(&gw_bad) > 1e-2);

        // Frame-invariance of closed-loop Pancharatnam holonomy under random per-point U(1) rephasings
        let (d1_raw, _, _, _) = lat.sample_admissible_u1_metropolis(0.05, 30, &mut rng);
        let (d1, _, _) = lat.fix_landau_gauge(&d1_raw);
        let alpha: Vec<f64> = (0..lat.site_count).map(|_| 0.08 * (2.0 * rng.next_open_unit() - 1.0)).collect();
        let loop_cfgs = build_2param_square_loop(&lat, &ang, &d1, &alpha, true, 2);
        let n = fr.n_dim;
        let m = fr.m_dim;
        let mut v_list: Vec<Vec<C64>> = loop_cfgs
            .iter()
            .map(|c| eval_chiral_block(&lat, &fr, c, 6, false).unwrap().v_frame)
            .collect();
        let calc_hol = |vs: &[Vec<C64>]| -> f64 {
            let mut ph = 0.0;
            for k in 0..vs.len() {
                let ov = cmat_mul(&cmat_dag(&vs[k], n, m), m, n, &vs[(k + 1) % vs.len()], m);
                ph += complex_lu_det(&ov, m).unwrap().1;
            }
            wrap_angle_rad(ph)
        };
        let hol_before = calc_hol(&v_list);
        for v in &mut v_list {
            let rand_th = 2.0 * PI * rng.next_open_unit();
            let rot = C64::from_polar(1.0, rand_th);
            for z in v.iter_mut() {
                *z *= rot;
            }
        }
        let hol_after = calc_hol(&v_list);
        assert!(circular_phase_distance(hol_before, hol_after) < 1e-12);
    }

    #[test]
    fn test_u1y_anomaly_cancellation_and_vector_like_control_v81() {
        let sm16 = [1i32, 1, 1, 1, 1, 1, -4, -4, -4, 2, 2, 2, -3, -3, 6, 0];
        let anom14 = &sm16[0..14];
        assert_eq!(sm16.iter().sum::<i32>(), 0);
        assert_eq!(sm16.iter().map(|&q| q * q * q).sum::<i32>(), 0);
        assert_eq!(anom14.iter().sum::<i32>(), -6);
        assert_eq!(anom14.iter().map(|&q| q * q * q).sum::<i32>(), -216);

        // Live V_lat = 81 strictly-simple 2-cycle-free D_4/(3 D_4) vector-like control (+6, -6) == 0
        let lat = OverlapLattice::from_d4_isotropic(3);
        let fr = build_reference_frames(&lat);
        let mut rng = SplitMix64::new(0x8181_0001);
        let (ang_raw, mp, _, _) = lat.sample_admissible_u1_metropolis(0.10, 30, &mut rng);
        assert!(mp < 0.10);
        let (ang, _, _) = lat.fix_landau_gauge(&ang_raw);
        let (th_sm16, th_14l, _, th_vl, min_hw) = eval_rep_phases(&lat, &fr, &ang).unwrap();
        assert!(min_hw > 0.90);
        assert!(th_vl.abs() < 1e-11, "Vector-like phase must vanish: {th_vl}");
        assert!(th_sm16.abs() < th_14l.abs(), "Anomaly-free 16_L must beat anomalous 14_L at eps=0.10");
    }
}
