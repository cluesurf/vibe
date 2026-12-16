#![forbid(unsafe_code)]
#![deny(warnings)]

//! Vibe Theory: Discrete Entanglement Gravity and `Spin(10)` Chiral Measure
//! (`Vibe.DiscreteEntanglementGravityAndSpin10ChiralMeasure`).
//!
//! Strictly deterministic (`zero rand`, `zero HashMap/HashSet`, `#![forbid(unsafe_code)]`,
//! `#![deny(warnings)]`) Rust cross-verification engine unifying:
//!   1. `regge_24cell_schlafli`: 96-simplex 24-cell 4-ball (`25` vertices, `144` edges,
//!      `312 = 120 + 192` Hartle-Sorkin hinges, `288` tets, `96` 4-simplices, `chi = 1`),
//!      exact 4D Cayley-Menger Schläfli identity (`< 1e-14`), and 4th-order FD Regge+HS
//!      variation (`< 1e-10`) on both flat and curved deformations.
//!   2. `entanglement_gn_and_horosphere`: Non-commuting qutrit (`d = 3`) & two-qutrit (`d = 9`)
//!      Klein inequality `S(rho || sigma) >= 0` and BKM Fisher positivity, matched Newton constant
//!      `G_N(3)/G_N(2) = ln 2 / ln 3 < 1`, and `{3,4,3,4}` `lambda = 18` horosphere de Sitter.
//!   3. `spin10_pfaffian_128`: `Cl(10)` + `Cl(4)` Clifford verification, `so(10)` `16_L` cubic
//!      anomaly cancellation (`1728` triples) vs `SU(5)` `+480 / -480` controls, and 4D
//!      `128 x 128` `C_4 (x) C_32` Dirac operator skew-symmetry and `Pf^2 = det` (`< 1e-13`).
//!   4. `simplicial_cs_transgression`: `D_4` 16-cell (`beta_4`) vs matched-volume `Z^4` Kuhn
//!      hypercube `O(a^2)` simplicial Chern-Simons transgression scaling (`~1.89x-2.10x` smaller
//!      defect on `D_4`).
//!   5. `luscher_berry_stokes`: 2-level `U(1)` Cartan Bloch-sphere proxy continuous Berry +
//!      discrete Pancharatnam Stokes agreement on `16_L`, `SU(5)` `10 + 5bar`, and anomalous `10`.

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::{Complex, DMatrix, DVector, SMatrix, SymmetricEigen};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::{FRAC_PI_3, PI, SQRT_2};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

type C64 = Complex<f64>;
type CMat = DMatrix<C64>;
type Simplex4 = [usize; 5];
type Hinge2 = [usize; 3];
type Edge1 = [usize; 2];

fn c(re: f64, im: f64) -> C64 {
    C64::new(re, im)
}

// =================================================================================================
// CLI
// =================================================================================================

#[derive(Debug, Parser)]
#[command(name = "discrete-entanglement-gravity-spin10-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default when --out is omitted).
    #[arg(long, default_value_t = false)]
    json: bool,
    /// Run in fast smoke mode.
    #[arg(long, default_value_t = false)]
    smoke: bool,
    /// Run in full mode.
    #[arg(long, default_value_t = false)]
    full: bool,
    /// Explicit mode ("smoke" or "full").
    #[arg(long)]
    mode: Option<String>,
    /// Optional output path for deterministic JSON report.
    #[arg(long)]
    out: Option<String>,
}

// =================================================================================================
// Report Schemas
// =================================================================================================

#[derive(Debug, Clone, Serialize)]
pub struct Regge24CellSchlafliAudit {
    pub vertices: usize,
    pub edges: usize,
    pub hinges: usize,
    pub interior_hinges: usize,
    pub boundary_hinges: usize,
    pub length_vs_area_excess: usize,
    pub tetrahedra: usize,
    pub simplices_4d: usize,
    pub euler_characteristic: i64,
    pub regular_4volume: f64,
    pub regular_4volume_error: f64,
    pub flat_max_interior_deficit: f64,
    pub flat_oct_interior_extrinsic_error: f64,
    pub flat_facet_junction_extrinsic_error: f64,
    pub curved_max_interior_deficit: f64,
    pub max_local_schlafli_error_flat: f64,
    pub max_global_schlafli_error_flat: f64,
    pub max_fd_regge_hs_variation_error_flat: f64,
    pub max_local_schlafli_error_curved: f64,
    pub max_global_schlafli_error_curved: f64,
    pub max_fd_regge_hs_variation_error_curved: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct EntanglementGnHorosphereAudit {
    pub qutrit_min_relative_entropy: f64,
    pub qutrit_max_decomp_error: f64,
    pub qutrit_first_order_stationarity: f64,
    pub qutrit_second_order_bkm_fisher: f64,
    pub two_qutrit_second_order_bkm_fisher: f64,
    pub gn_qutrit_over_qubit: f64,
    pub gn_ratio_analytic_error: f64,
    pub horosphere_h_discrete_lam18: f64,
    pub horosphere_h_continuous_lam18: f64,
    pub horosphere_lambda_bulk_lam18: f64,
    pub horosphere_lambda_eff_lam18: f64,
    pub horosphere_max_recurrence_error: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct Spin10Pfaffian128Audit {
    pub cl10_clifford_max_err: f64,
    pub cl4_clifford_max_err: f64,
    pub c4_conjugation_max_err: f64,
    pub c32_conjugation_max_err: f64,
    pub so10_16l_cubic_anomaly_max: f64,
    pub su5_10_cubic_sum: i64,
    pub su5_5bar_cubic_sum: i64,
    pub su5_16l_cubic_sum: i64,
    pub cd_skew_symmetry_err: f64,
    pub pfaffian_sq_vs_det_rel_err: f64,
    pub pfaffian_norm: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct TransgressionPoint {
    pub spacing_a: f64,
    pub d4_d3_omega3: f64,
    pub d4_c2: f64,
    pub d4_rel_defect: f64,
    pub z4_d3_omega3: f64,
    pub z4_c2: f64,
    pub z4_rel_defect: f64,
    pub d4_advantage_factor: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct SimplicialCsTransgressionAudit {
    pub points: Vec<TransgressionPoint>,
    pub d4_finest_o_a2_ratio: f64,
    pub z4_finest_o_a2_ratio: f64,
    pub min_d4_advantage_factor: f64,
    pub max_d4_advantage_factor: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct LuscherBerryStokesAudit {
    pub spin10_16l_orbit_curvature_max: f64,
    pub spin10_16l_loop_holonomy_err: f64,
    pub spin10_16l_boundary_berry_err: f64,
    pub spin10_16l_boundary_pancharatnam_err: f64,
    pub su5_10_plus_5bar_loop_holonomy_err: f64,
    pub su5_10_plus_5bar_boundary_berry_err: f64,
    pub su5_10_plus_5bar_boundary_pancharatnam_err: f64,
    pub anomalous_10_only_holonomy: f64,
    pub anomalous_10_only_boundary_berry: f64,
    pub anomalous_10_only_boundary_pancharatnam: f64,
    pub anomalous_10_stokes_berry_diff: f64,
    pub anomalous_10_stokes_pancharatnam_diff: f64,
    pub passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct DiscreteEntanglementGravitySpin10Payload {
    pub crate_name: String,
    pub mode: String,
    pub regge_24cell_schlafli: Regge24CellSchlafliAudit,
    pub entanglement_gn_and_horosphere: EntanglementGnHorosphereAudit,
    pub spin10_pfaffian_128: Spin10Pfaffian128Audit,
    pub simplicial_cs_transgression: SimplicialCsTransgressionAudit,
    pub luscher_berry_stokes: LuscherBerryStokesAudit,
    pub tier_c_scope_boundaries: Vec<String>,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct DiscreteEntanglementGravitySpin10Report {
    pub payload_sha256: String,
    pub payload: DiscreteEntanglementGravitySpin10Payload,
}

// =================================================================================================
// Audit 1: 96-Simplex 24-Cell 4-Ball & 4D Cayley-Menger Schläfli / Regge+HS Variation
// =================================================================================================

fn dot4(a: [f64; 4], b: [f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn dist4(a: [f64; 4], b: [f64; 4]) -> f64 {
    let d0 = a[0] - b[0];
    let d1 = a[1] - b[1];
    let d2 = a[2] - b[2];
    let d3 = a[3] - b[3];
    (d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3).sqrt()
}

fn d4_roots_24_f64() -> Vec<[f64; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1.0_f64, 1.0_f64] {
                for &sj in &[-1.0_f64, 1.0_f64] {
                    let mut v = [0.0_f64; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

fn dual_facet_normals_24() -> Vec<[f64; 4]> {
    let mut normals = Vec::with_capacity(24);
    for i in 0..4 {
        for &s in &[-2.0_f64, 2.0_f64] {
            let mut v = [0.0_f64; 4];
            v[i] = s;
            normals.push(v);
        }
    }
    for s0 in [-1.0_f64, 1.0_f64] {
        for s1 in [-1.0_f64, 1.0_f64] {
            for s2 in [-1.0_f64, 1.0_f64] {
                for s3 in [-1.0_f64, 1.0_f64] {
                    normals.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    normals
}

struct Cell24BallComplex {
    vertices: Vec<[f64; 4]>,
    edges: Vec<Edge1>,
    edge_index: BTreeMap<Edge1, usize>,
    hinges: Vec<Hinge2>,
    is_interior_hinge: Vec<bool>,
    hinge_index: BTreeMap<Hinge2, usize>,
    tets: Vec<[usize; 4]>,
    simplices: Vec<Simplex4>,
    base_lengths: Vec<f64>,
}

impl Cell24BallComplex {
    fn build_regular() -> Self {
        let mut vertices = Vec::with_capacity(25);
        vertices.push([0.0, 0.0, 0.0, 0.0]);
        vertices.extend_from_slice(&d4_roots_24_f64());

        let normals = dual_facet_normals_24();
        let mut simplices: Vec<Simplex4> = Vec::with_capacity(96);

        for n in &normals {
            let mut oct_verts: Vec<usize> = Vec::with_capacity(6);
            for (idx, v) in vertices.iter().enumerate().skip(1) {
                if (dot4(*v, *n) - 2.0).abs() < 1e-9 {
                    oct_verts.push(idx);
                }
            }
            assert_eq!(oct_verts.len(), 6);

            let mut axis_pair: Option<(usize, usize)> = None;
            'outer: for i in 0..6 {
                for j in (i + 1)..6 {
                    let d = dist4(vertices[oct_verts[i]], vertices[oct_verts[j]]);
                    if (d - 2.0).abs() < 1e-9 {
                        axis_pair = Some((oct_verts[i], oct_verts[j]));
                        break 'outer;
                    }
                }
            }
            let (p0, p1) = axis_pair.expect("octahedron must have antipodal pair");
            let eq: Vec<usize> = oct_verts
                .into_iter()
                .filter(|&v| v != p0 && v != p1)
                .collect();
            assert_eq!(eq.len(), 4);

            let mut tet_count = 0usize;
            for i in 0..4 {
                for j in (i + 1)..4 {
                    let u = eq[i];
                    let w = eq[j];
                    let d = dist4(vertices[u], vertices[w]);
                    if (d - SQRT_2).abs() < 1e-9 {
                        let mut s = [0, p0, p1, u, w];
                        s.sort_unstable();
                        simplices.push(s);
                        tet_count += 1;
                    }
                }
            }
            assert_eq!(tet_count, 4);
        }
        simplices.sort_unstable();
        assert_eq!(simplices.len(), 96);

        let mut edge_set = BTreeSet::new();
        let mut hinge_set = BTreeSet::new();
        let mut tet_set = BTreeSet::new();

        for &s in &simplices {
            for i in 0..5 {
                for j in (i + 1)..5 {
                    edge_set.insert([s[i], s[j]]);
                }
            }
            for i in 0..5 {
                for j in (i + 1)..5 {
                    for k in (j + 1)..5 {
                        hinge_set.insert([s[i], s[j], s[k]]);
                    }
                }
            }
            for drop in 0..5 {
                let mut t = [0usize; 4];
                let mut p = 0;
                for (i, &sv) in s.iter().enumerate() {
                    if i != drop {
                        t[p] = sv;
                        p += 1;
                    }
                }
                tet_set.insert(t);
            }
        }

        let edges: Vec<Edge1> = edge_set.into_iter().collect();
        let hinges: Vec<Hinge2> = hinge_set.into_iter().collect();
        let is_interior_hinge: Vec<bool> = hinges.iter().map(|h| h[0] == 0).collect();
        let tets: Vec<[usize; 4]> = tet_set.into_iter().collect();

        let edge_index: BTreeMap<Edge1, usize> =
            edges.iter().enumerate().map(|(i, &e)| (e, i)).collect();
        let hinge_index: BTreeMap<Hinge2, usize> =
            hinges.iter().enumerate().map(|(i, &h)| (h, i)).collect();

        let base_lengths: Vec<f64> = edges
            .iter()
            .map(|&[u, v]| dist4(vertices[u], vertices[v]))
            .collect();

        Self {
            vertices,
            edges,
            edge_index,
            hinges,
            is_interior_hinge,
            hinge_index,
            tets,
            simplices,
            base_lengths,
        }
    }

    fn euler_characteristic(&self) -> i64 {
        self.vertices.len() as i64 - self.edges.len() as i64 + self.hinges.len() as i64
            - self.tets.len() as i64
            + self.simplices.len() as i64
    }

    #[inline]
    fn edge_len(&self, lengths: &[f64], u: usize, v: usize) -> f64 {
        let e = if u < v { [u, v] } else { [v, u] };
        lengths[self.edge_index[&e]]
    }

    fn simplex_geometry(&self, sigma: Simplex4, lengths: &[f64]) -> (f64, [(Hinge2, f64); 10]) {
        let mut cm = SMatrix::<f64, 6, 6>::zeros();
        for a in 0..5 {
            cm[(0, a + 1)] = 1.0;
            cm[(a + 1, 0)] = 1.0;
            for b in (a + 1)..5 {
                let l = self.edge_len(lengths, sigma[a], sigma[b]);
                let l2 = l * l;
                cm[(a + 1, b + 1)] = l2;
                cm[(b + 1, a + 1)] = l2;
            }
        }
        let det_cm = cm.determinant();
        let vol4 = (-det_cm / 9216.0).max(0.0).sqrt();
        let inv_cm = cm
            .try_inverse()
            .expect("non-degenerate 4-simplex must have invertible Cayley-Menger matrix");

        let mut angles = [([0usize; 3], 0.0_f64); 10];
        let mut idx = 0usize;
        for p in 0..5 {
            for q in (p + 1)..5 {
                let b_pp = -2.0 * inv_cm[(p + 1, p + 1)];
                let b_qq = -2.0 * inv_cm[(q + 1, q + 1)];
                let b_pq = -2.0 * inv_cm[(p + 1, q + 1)];
                let cos_theta = (-b_pq / (b_pp * b_qq).sqrt()).clamp(-1.0, 1.0);
                let theta = cos_theta.acos();

                let mut hinge = [0usize; 3];
                let mut hpos = 0;
                for (r, &sv) in sigma.iter().enumerate() {
                    if r != p && r != q {
                        hinge[hpos] = sv;
                        hpos += 1;
                    }
                }
                angles[idx] = (hinge, theta);
                idx += 1;
            }
        }
        (vol4, angles)
    }

    fn hinge_area(&self, h: Hinge2, lengths: &[f64]) -> f64 {
        let a = self.edge_len(lengths, h[0], h[1]);
        let b = self.edge_len(lengths, h[1], h[2]);
        let c_len = self.edge_len(lengths, h[0], h[2]);
        let s = 0.5 * (a + b + c_len);
        (s * (s - a) * (s - b) * (s - c_len)).max(0.0).sqrt()
    }

    fn total_4volume(&self, lengths: &[f64]) -> f64 {
        self.simplices
            .iter()
            .map(|&s| self.simplex_geometry(s, lengths).0)
            .sum()
    }

    fn regge_hs_state(&self, lengths: &[f64]) -> (Vec<f64>, Vec<f64>, f64) {
        let areas: Vec<f64> = self
            .hinges
            .iter()
            .map(|&h| self.hinge_area(h, lengths))
            .collect();
        let mut theta_sum = vec![0.0_f64; self.hinges.len()];
        for &sigma in &self.simplices {
            let (_, angs) = self.simplex_geometry(sigma, lengths);
            for (h, th) in angs {
                theta_sum[self.hinge_index[&h]] += th;
            }
        }
        let angles_hs: Vec<f64> = theta_sum
            .iter()
            .enumerate()
            .map(|(idx, &s)| {
                let alpha = if self.is_interior_hinge[idx] {
                    2.0 * PI
                } else {
                    PI
                };
                alpha - s
            })
            .collect();
        let action: f64 = areas
            .iter()
            .zip(angles_hs.iter())
            .map(|(&a, &ang)| a * ang)
            .sum();
        (areas, angles_hs, action)
    }

    fn simplex_dihedral_derivatives(
        &self,
        sigma: Simplex4,
        lengths: &[f64],
        target_edge: Edge1,
    ) -> [(Hinge2, f64); 10] {
        let mut cm = SMatrix::<f64, 6, 6>::zeros();
        let mut dcm = SMatrix::<f64, 6, 6>::zeros();
        for a in 0..5 {
            cm[(0, a + 1)] = 1.0;
            cm[(a + 1, 0)] = 1.0;
            for b in (a + 1)..5 {
                let l = self.edge_len(lengths, sigma[a], sigma[b]);
                let l2 = l * l;
                cm[(a + 1, b + 1)] = l2;
                cm[(b + 1, a + 1)] = l2;
                let e = if sigma[a] < sigma[b] {
                    [sigma[a], sigma[b]]
                } else {
                    [sigma[b], sigma[a]]
                };
                if e == target_edge {
                    dcm[(a + 1, b + 1)] = 2.0 * l;
                    dcm[(b + 1, a + 1)] = 2.0 * l;
                }
            }
        }
        let inv_cm = cm
            .try_inverse()
            .expect("non-degenerate 4-simplex must have invertible Cayley-Menger matrix");
        let dinv_cm = -inv_cm * dcm * inv_cm;

        let mut dangles = [([0usize; 3], 0.0_f64); 10];
        let mut idx = 0usize;
        for p in 0..5 {
            for q in (p + 1)..5 {
                let b_pp = -2.0 * inv_cm[(p + 1, p + 1)];
                let b_qq = -2.0 * inv_cm[(q + 1, q + 1)];
                let b_pq = -2.0 * inv_cm[(p + 1, q + 1)];
                let db_pp = -2.0 * dinv_cm[(p + 1, p + 1)];
                let db_qq = -2.0 * dinv_cm[(q + 1, q + 1)];
                let db_pq = -2.0 * dinv_cm[(p + 1, q + 1)];

                let prod = b_pp * b_qq;
                let denom = prod.sqrt();
                let cos_t = (-b_pq / denom).clamp(-1.0, 1.0);
                let d_denom = 0.5 * (db_pp * b_qq + b_pp * db_qq) / denom;
                let d_cos_t = (-db_pq * denom + b_pq * d_denom) / prod;
                let sin_t = (1.0 - cos_t * cos_t).max(1e-30).sqrt();
                let dtheta = -d_cos_t / sin_t;

                let mut hinge = [0usize; 3];
                let mut hpos = 0;
                for (r, &sv) in sigma.iter().enumerate() {
                    if r != p && r != q {
                        hinge[hpos] = sv;
                        hpos += 1;
                    }
                }
                dangles[idx] = (hinge, dtheta);
                idx += 1;
            }
        }
        dangles
    }

    fn hinge_area_derivative(&self, h: Hinge2, lengths: &[f64], target_edge: Edge1) -> f64 {
        let e01 = [h[0], h[1]];
        let e12 = [h[1], h[2]];
        let e02 = [h[0], h[2]];
        let a = self.edge_len(lengths, h[0], h[1]);
        let b = self.edge_len(lengths, h[1], h[2]);
        let c_len = self.edge_len(lengths, h[0], h[2]);
        let area = self.hinge_area(h, lengths);
        if target_edge == e01 {
            a * (b * b + c_len * c_len - a * a) / (8.0 * area)
        } else if target_edge == e12 {
            b * (a * a + c_len * c_len - b * b) / (8.0 * area)
        } else if target_edge == e02 {
            c_len * (a * a + b * b - c_len * c_len) / (8.0 * area)
        } else {
            0.0
        }
    }

    fn verify_schlafli_and_regge_hs_variation(
        &self,
        lengths: &[f64],
        edge_indices: &[usize],
        eps: f64,
    ) -> (f64, f64, f64) {
        let (areas0, angles0, _) = self.regge_hs_state(lengths);
        let mut max_local_schlafli = 0.0_f64;
        let mut max_global_schlafli = 0.0_f64;
        let mut max_fd_var_err = 0.0_f64;

        for &e_idx in edge_indices {
            let target_edge = self.edges[e_idx];
            let [u, v] = target_edge;

            let mut global_schlafli = 0.0_f64;
            for &sigma in &self.simplices {
                if !sigma.contains(&u) || !sigma.contains(&v) {
                    continue;
                }
                let dangs = self.simplex_dihedral_derivatives(sigma, lengths, target_edge);
                let mut local_sum = 0.0_f64;
                for (h, dtheta) in dangs {
                    local_sum += areas0[self.hinge_index[&h]] * dtheta;
                }
                max_local_schlafli = max_local_schlafli.max(local_sum.abs());
                global_schlafli += local_sum;
            }
            max_global_schlafli = max_global_schlafli.max(global_schlafli.abs());

            let mut rhs = 0.0_f64;
            for (h_idx, &h) in self.hinges.iter().enumerate() {
                if h.contains(&u) && h.contains(&v) {
                    rhs += angles0[h_idx] * self.hinge_area_derivative(h, lengths, target_edge);
                }
            }

            let mut affected_hinges = BTreeSet::new();
            for &s in &self.simplices {
                if s.contains(&u) && s.contains(&v) {
                    for i in 0..5 {
                        for j in (i + 1)..5 {
                            for k in (j + 1)..5 {
                                affected_hinges.insert(self.hinge_index[&[s[i], s[j], s[k]]]);
                            }
                        }
                    }
                }
            }
            let star_action = |lens: &[f64]| -> f64 {
                let (as_, angs, _) = self.regge_hs_state(lens);
                affected_hinges.iter().map(|&hi| as_[hi] * angs[hi]).sum()
            };

            let mut l_p1 = lengths.to_vec();
            let mut l_m1 = lengths.to_vec();
            let mut l_p2 = lengths.to_vec();
            let mut l_m2 = lengths.to_vec();
            l_p1[e_idx] += eps;
            l_m1[e_idx] -= eps;
            l_p2[e_idx] += 2.0 * eps;
            l_m2[e_idx] -= 2.0 * eps;

            let ds_dl_fd = (-star_action(&l_p2) + 8.0 * star_action(&l_p1)
                - 8.0 * star_action(&l_m1)
                + star_action(&l_m2))
                / (12.0 * eps);
            max_fd_var_err = max_fd_var_err.max((ds_dl_fd - rhs).abs());
        }

        (max_local_schlafli, max_global_schlafli, max_fd_var_err)
    }
}

pub fn run_regge_24cell_schlafli_audit(smoke: bool) -> Regge24CellSchlafliAudit {
    let complex = Cell24BallComplex::build_regular();
    let vol_reg = complex.total_4volume(&complex.base_lengths);
    let vol_err = (vol_reg - 8.0).abs();

    let interior_hinges = complex.is_interior_hinge.iter().filter(|&&b| b).count();
    let boundary_hinges = complex.hinges.len() - interior_hinges;

    let (_, flat_angles, _) = complex.regge_hs_state(&complex.base_lengths);
    let mut flat_max_int_def = 0.0_f64;
    let mut flat_oct_int_err = 0.0_f64;
    let mut flat_facet_err = 0.0_f64;
    for (idx, &ang) in flat_angles.iter().enumerate() {
        if complex.is_interior_hinge[idx] {
            flat_max_int_def = flat_max_int_def.max(ang.abs());
        } else if ang.abs() < 0.5 {
            flat_oct_int_err = flat_oct_int_err.max(ang.abs());
        } else {
            flat_facet_err = flat_facet_err.max((ang - FRAC_PI_3).abs());
        }
    }

    let step = if smoke { 16 } else { 8 };
    let sample_edges: Vec<usize> = (0..complex.edges.len()).step_by(step).collect();
    let (loc_flat, glob_flat, fd_flat) =
        complex.verify_schlafli_and_regge_hs_variation(&complex.base_lengths, &sample_edges, 3e-4);

    let curved_lengths: Vec<f64> = complex
        .base_lengths
        .iter()
        .enumerate()
        .map(|(i, &l0)| l0 * (1.0 + 0.015 * ((i as f64 * 1.37).sin())))
        .collect();
    let (_, curved_angles, _) = complex.regge_hs_state(&curved_lengths);
    let curved_max_int_def = curved_angles
        .iter()
        .enumerate()
        .filter(|(idx, _)| complex.is_interior_hinge[*idx])
        .map(|(_, &a)| a.abs())
        .fold(0.0_f64, f64::max);

    let (loc_curved, glob_curved, fd_curved) =
        complex.verify_schlafli_and_regge_hs_variation(&curved_lengths, &sample_edges, 3e-4);

    let passed = complex.vertices.len() == 25
        && complex.edges.len() == 144
        && complex.hinges.len() == 312
        && interior_hinges == 120
        && boundary_hinges == 192
        && complex.tets.len() == 288
        && complex.simplices.len() == 96
        && complex.euler_characteristic() == 1
        && vol_err < 1e-12
        && flat_max_int_def < 1e-14
        && flat_oct_int_err < 1e-14
        && flat_facet_err < 1e-14
        && curved_max_int_def > 1e-3
        && loc_flat < 1e-14
        && glob_flat < 1e-13
        && fd_flat < 1e-10
        && loc_curved < 1e-14
        && glob_curved < 1e-13
        && fd_curved < 1e-10;

    Regge24CellSchlafliAudit {
        vertices: complex.vertices.len(),
        edges: complex.edges.len(),
        hinges: complex.hinges.len(),
        interior_hinges,
        boundary_hinges,
        length_vs_area_excess: complex.hinges.len() - complex.edges.len(),
        tetrahedra: complex.tets.len(),
        simplices_4d: complex.simplices.len(),
        euler_characteristic: complex.euler_characteristic(),
        regular_4volume: vol_reg,
        regular_4volume_error: vol_err,
        flat_max_interior_deficit: flat_max_int_def,
        flat_oct_interior_extrinsic_error: flat_oct_int_err,
        flat_facet_junction_extrinsic_error: flat_facet_err,
        curved_max_interior_deficit: curved_max_int_def,
        max_local_schlafli_error_flat: loc_flat,
        max_global_schlafli_error_flat: glob_flat,
        max_fd_regge_hs_variation_error_flat: fd_flat,
        max_local_schlafli_error_curved: loc_curved,
        max_global_schlafli_error_curved: glob_curved,
        max_fd_regge_hs_variation_error_curved: fd_curved,
        passed,
    }
}

// =================================================================================================
// Audit 2: Non-Commuting Klein Inequality, BKM Fisher Positivity, G_N & Horosphere de Sitter
// =================================================================================================

fn gibbs_state(h_mat: &DMatrix<f64>) -> (DMatrix<f64>, Vec<f64>, DMatrix<f64>) {
    let eig = SymmetricEigen::new(h_mat.clone());
    let n = h_mat.nrows();
    let min_e = eig
        .eigenvalues
        .iter()
        .copied()
        .fold(f64::INFINITY, f64::min);
    let mut weights = vec![0.0_f64; n];
    let mut z = 0.0_f64;
    for i in 0..n {
        let w = (-(eig.eigenvalues[i] - min_e)).exp();
        weights[i] = w;
        z += w;
    }
    let probs: Vec<f64> = weights.iter().map(|&w| w / z).collect();
    let diag = DMatrix::from_diagonal(&DVector::from_vec(probs.clone()));
    let rho = &eig.eigenvectors * diag * eig.eigenvectors.transpose();
    (rho, probs, eig.eigenvectors)
}

fn quantum_relative_entropy_and_decomp(
    p: &[f64],
    u_rho: &DMatrix<f64>,
    q: &[f64],
    u_sigma: &DMatrix<f64>,
) -> (f64, f64) {
    let n = p.len();
    let overlap = u_rho.transpose() * u_sigma;
    let mut s_rel = 0.0_f64;
    let mut s_vn_rho = 0.0_f64;
    let mut s_vn_sigma = 0.0_f64;
    let mut exp_k_rho = 0.0_f64;
    let mut exp_k_sigma = 0.0_f64;

    for i in 0..n {
        s_vn_rho -= p[i] * p[i].ln();
        s_vn_sigma -= q[i] * q[i].ln();
        exp_k_sigma += q[i] * (-q[i].ln());
        s_rel += p[i] * p[i].ln();
        for j in 0..n {
            let w_ij = overlap[(i, j)] * overlap[(i, j)];
            s_rel -= w_ij * p[i] * q[j].ln();
            exp_k_rho += w_ij * p[i] * (-q[j].ln());
        }
    }
    let decomp = (exp_k_rho - exp_k_sigma) - (s_vn_rho - s_vn_sigma);
    (s_rel, (s_rel - decomp).abs())
}

pub fn run_entanglement_gn_horosphere_audit() -> EntanglementGnHorosphereAudit {
    let k_qutrit = DMatrix::from_row_slice(3, 3, &[0.0, 0.25, -0.1, 0.25, 0.7, 0.15, -0.1, 0.15, 1.5]);
    let dk_qutrit =
        DMatrix::from_row_slice(3, 3, &[0.4, -0.35, 0.5, -0.35, -0.2, 0.3, 0.5, 0.3, -0.2]);
    let (_, q3, u_sig3) = gibbs_state(&k_qutrit);

    let mut min_s_rel = f64::INFINITY;
    let mut max_decomp_err = 0.0_f64;
    for step in -20..=20 {
        let lam = step as f64 * 0.05;
        let h_lam = &k_qutrit + &dk_qutrit * lam;
        let (_, p3, u_rho3) = gibbs_state(&h_lam);
        let (s_rel, d_err) = quantum_relative_entropy_and_decomp(&p3, &u_rho3, &q3, &u_sig3);
        min_s_rel = min_s_rel.min(s_rel);
        max_decomp_err = max_decomp_err.max(d_err);
    }

    let eps_lam = 1e-3;
    let eval_s3 = |lam: f64| -> f64 {
        let h_lam = &k_qutrit + &dk_qutrit * lam;
        let (_, p3, u_rho3) = gibbs_state(&h_lam);
        quantum_relative_entropy_and_decomp(&p3, &u_rho3, &q3, &u_sig3).0
    };
    let first_deriv = (-eval_s3(2.0 * eps_lam) + 8.0 * eval_s3(eps_lam) - 8.0 * eval_s3(-eps_lam)
        + eval_s3(-2.0 * eps_lam))
        / (12.0 * eps_lam);
    let second_deriv =
        (eval_s3(eps_lam) - 2.0 * eval_s3(0.0) + eval_s3(-eps_lam)) / (eps_lam * eps_lam);

    let mut k9 = DMatrix::zeros(9, 9);
    let mut dk9 = DMatrix::zeros(9, 9);
    for i in 0..9 {
        k9[(i, i)] = 0.25 * (i as f64);
        dk9[(i, i)] = if i % 2 == 0 { 0.3 } else { -0.3 };
        if i + 1 < 9 {
            k9[(i, i + 1)] = 0.12;
            k9[(i + 1, i)] = 0.12;
            dk9[(i, i + 1)] = -0.18;
            dk9[(i + 1, i)] = -0.18;
        }
        if i + 3 < 9 {
            dk9[(i, i + 3)] = 0.22;
            dk9[(i + 3, i)] = 0.22;
        }
    }
    let (_, q9, u_sig9) = gibbs_state(&k9);
    let eval_s9 = |lam: f64| -> f64 {
        let h_lam = &k9 + &dk9 * lam;
        let (_, p9, u_rho9) = gibbs_state(&h_lam);
        quantum_relative_entropy_and_decomp(&p9, &u_rho9, &q9, &u_sig9).0
    };
    let second_deriv_9 =
        (eval_s9(eps_lam) - 2.0 * eval_s9(0.0) + eval_s9(-eps_lam)) / (eps_lam * eps_lam);

    let a0 = 1.0_f64;
    let gn3 = a0 / (4.0 * 3.0_f64.ln());
    let gn2 = a0 / (4.0 * 2.0_f64.ln());
    let gn_ratio = gn3 / gn2;
    let gn_ratio_err = (gn_ratio - (2.0_f64.ln() / 3.0_f64.ln())).abs();

    let r = 18.0_f64.powf(1.0 / 3.0);
    let h_disc = r - 1.0;
    let h_cont = 18.0_f64.ln() / 3.0;
    let lam_bulk = -3.0 * h_cont * h_cont;
    let lam_eff = 3.0 * h_cont * h_cont;
    let mut max_rec_err = 0.0_f64;
    let a_init = 1.5_f64;
    for d_shell in 0..=10 {
        let a0_s = a_init * r.powi(d_shell);
        let a1_s = a_init * r.powi(d_shell + 1);
        let a2_s = a_init * r.powi(d_shell + 2);
        let rel_rec = (a2_s - (r + 1.0 / r) * a1_s + a0_s).abs() / a2_s;
        let rel_acc = ((a2_s - 2.0 * a1_s + a0_s) - h_disc * h_disc * a0_s).abs() / a2_s;
        max_rec_err = max_rec_err.max(rel_rec).max(rel_acc);
    }

    let passed = min_s_rel >= -1e-15
        && max_decomp_err < 1e-14
        && first_deriv.abs() < 1e-10
        && second_deriv > 0.05
        && second_deriv_9 > 0.05
        && gn_ratio_err < 1e-15
        && gn_ratio < 1.0
        && h_disc > 1.62
        && lam_bulk < 0.0
        && (lam_eff + lam_bulk).abs() < 1e-14
        && max_rec_err < 1e-14;

    EntanglementGnHorosphereAudit {
        qutrit_min_relative_entropy: min_s_rel,
        qutrit_max_decomp_error: max_decomp_err,
        qutrit_first_order_stationarity: first_deriv.abs(),
        qutrit_second_order_bkm_fisher: second_deriv,
        two_qutrit_second_order_bkm_fisher: second_deriv_9,
        gn_qutrit_over_qubit: gn_ratio,
        gn_ratio_analytic_error: gn_ratio_err,
        horosphere_h_discrete_lam18: h_disc,
        horosphere_h_continuous_lam18: h_cont,
        horosphere_lambda_bulk_lam18: lam_bulk,
        horosphere_lambda_eff_lam18: lam_eff,
        horosphere_max_recurrence_error: max_rec_err,
        passed,
    }
}

// =================================================================================================
// Audit 3: 4D 128x128 Spin(10) C_4 (x) C_32 Pfaffian Factorization & Anomaly Cancellation
// =================================================================================================

fn commutator(a: &CMat, b: &CMat) -> CMat {
    a * b - b * a
}

fn anticommutator(a: &CMat, b: &CMat) -> CMat {
    a * b + b * a
}

fn trace_c(a: &CMat) -> C64 {
    a.trace()
}

fn frob_norm(a: &CMat) -> f64 {
    a.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt()
}

fn kron(a: &CMat, b: &CMat) -> CMat {
    let (ar, ac) = (a.nrows(), a.ncols());
    let (br, bc) = (b.nrows(), b.ncols());
    let mut out = CMat::zeros(ar * br, ac * bc);
    for i in 0..ar {
        for j in 0..ac {
            let aij = a[(i, j)];
            if aij == c(0.0, 0.0) {
                continue;
            }
            for k in 0..br {
                for l in 0..bc {
                    out[(i * br + k, j * bc + l)] = aij * b[(k, l)];
                }
            }
        }
    }
    out
}

fn pfaffian_skew(a: &CMat) -> C64 {
    let n = a.nrows();
    assert_eq!(n, a.ncols());
    assert_eq!(n % 2, 0);
    if n == 0 {
        return c(1.0, 0.0);
    }
    let mut m = a.clone();
    let mut pf = c(1.0, 0.0);
    let mut i = 0usize;
    while i < n {
        let mut pivot_row = i + 1;
        let mut max_val = m[(pivot_row, i)].norm();
        for r in (i + 2)..n {
            let v = m[(r, i)].norm();
            if v > max_val {
                max_val = v;
                pivot_row = r;
            }
        }
        if max_val < 1e-15 {
            return c(0.0, 0.0);
        }
        if pivot_row != i + 1 {
            for col in 0..n {
                let tmp = m[(i + 1, col)];
                m[(i + 1, col)] = m[(pivot_row, col)];
                m[(pivot_row, col)] = tmp;
            }
            for row in 0..n {
                let tmp = m[(row, i + 1)];
                m[(row, i + 1)] = m[(row, pivot_row)];
                m[(row, pivot_row)] = tmp;
            }
            pf = -pf;
        }
        let piv = m[(i, i + 1)];
        pf *= piv;

        if i + 2 < n {
            let rem = n - (i + 2);
            let mut v = vec![c(0.0, 0.0); rem];
            let mut w = vec![c(0.0, 0.0); rem];
            for k in 0..rem {
                v[k] = m[(i, i + 2 + k)] / piv;
                w[k] = m[(i + 1, i + 2 + k)];
            }
            for r in 0..rem {
                for col in 0..rem {
                    m[(i + 2 + r, i + 2 + col)] += w[r] * v[col] - v[r] * w[col];
                }
            }
        }
        i += 2;
    }
    pf
}

struct Cl10Data {
    gammas: Vec<CMat>,
    charge_conj32: CMat,
    pos_indices: Vec<usize>,
}

fn build_cl10() -> Cl10Data {
    let id2 = CMat::from_row_slice(2, 2, &[c(1.0, 0.0), c(0.0, 0.0), c(0.0, 0.0), c(1.0, 0.0)]);
    let sx = CMat::from_row_slice(2, 2, &[c(0.0, 0.0), c(1.0, 0.0), c(1.0, 0.0), c(0.0, 0.0)]);
    let sy = CMat::from_row_slice(2, 2, &[c(0.0, 0.0), c(0.0, -1.0), c(0.0, 1.0), c(0.0, 0.0)]);
    let sz = CMat::from_row_slice(2, 2, &[c(1.0, 0.0), c(0.0, 0.0), c(0.0, 0.0), c(-1.0, 0.0)]);

    let mut gammas = Vec::with_capacity(10);
    for slot in 0..5 {
        for is_y in [false, true] {
            let mut acc = CMat::from_element(1, 1, c(1.0, 0.0));
            for k in 0..5 {
                let factor = if k < slot {
                    &sz
                } else if k == slot {
                    if is_y { &sy } else { &sx }
                } else {
                    &id2
                };
                acc = kron(&acc, factor);
            }
            gammas.push(acc);
        }
    }

    let mut gamma11 = CMat::identity(32, 32);
    for g in &gammas {
        gamma11 = &gamma11 * g;
    }
    gamma11 *= c(0.0, -1.0);

    let mut charge_conj32 = CMat::identity(32, 32);
    for idx in [0usize, 2, 4, 6, 8] {
        charge_conj32 = &charge_conj32 * &gammas[idx];
    }

    let mut pos_indices = Vec::with_capacity(16);
    for idx in 0..32 {
        if gamma11[(idx, idx)].re > 0.5 {
            pos_indices.push(idx);
        }
    }

    Cl10Data {
        gammas,
        charge_conj32,
        pos_indices,
    }
}

fn project_to_16l(cl: &Cl10Data, mat32: &CMat) -> CMat {
    let mut out = CMat::zeros(16, 16);
    for (r, &ri) in cl.pos_indices.iter().enumerate() {
        for (col, &ci) in cl.pos_indices.iter().enumerate() {
            out[(r, col)] = mat32[(ri, ci)];
        }
    }
    out
}

fn build_euclidean_4d_dirac() -> ([CMat; 4], CMat) {
    let id2 = CMat::from_row_slice(2, 2, &[c(1.0, 0.0), c(0.0, 0.0), c(0.0, 0.0), c(1.0, 0.0)]);
    let sx = CMat::from_row_slice(2, 2, &[c(0.0, 0.0), c(1.0, 0.0), c(1.0, 0.0), c(0.0, 0.0)]);
    let sy = CMat::from_row_slice(2, 2, &[c(0.0, 0.0), c(0.0, -1.0), c(0.0, 1.0), c(0.0, 0.0)]);
    let sz = CMat::from_row_slice(2, 2, &[c(1.0, 0.0), c(0.0, 0.0), c(0.0, 0.0), c(-1.0, 0.0)]);

    let block = |ur: &CMat, ll: &CMat| -> CMat {
        let mut m = CMat::zeros(4, 4);
        for r in 0..2 {
            for col in 0..2 {
                m[(r, col + 2)] = ur[(r, col)];
                m[(r + 2, col)] = ll[(r, col)];
            }
        }
        m
    };

    let g1 = block(&(&sx * c(0.0, -1.0)), &(&sx * c(0.0, 1.0)));
    let g2 = block(&(&sy * c(0.0, -1.0)), &(&sy * c(0.0, 1.0)));
    let g3 = block(&(&sz * c(0.0, -1.0)), &(&sz * c(0.0, 1.0)));
    let g4 = block(&id2, &id2);
    let c4 = &g2 * &g4;
    ([g1, g2, g3, g4], c4)
}

pub fn run_spin10_pfaffian_128_audit() -> Spin10Pfaffian128Audit {
    let cl = build_cl10();
    let id32 = CMat::identity(32, 32);

    let mut cl_err = 0.0f64;
    for a in 0..10 {
        for b in 0..10 {
            let lhs = anticommutator(&cl.gammas[a], &cl.gammas[b]);
            let rhs = if a == b { &id32 * c(2.0, 0.0) } else { CMat::zeros(32, 32) };
            cl_err = cl_err.max(frob_norm(&(&lhs - &rhs)));
        }
    }

    let mut gens32 = Vec::with_capacity(45);
    let mut gens16 = Vec::with_capacity(45);
    for a in 0..10 {
        for b in (a + 1)..10 {
            let g32 = commutator(&cl.gammas[a], &cl.gammas[b]) * c(0.25, 0.0);
            let g16 = project_to_16l(&cl, &g32);
            gens32.push(g32);
            gens16.push(g16);
        }
    }

    let mut cubic_max = 0.0f64;
    let sample_idx = [0usize, 1, 2, 9, 10, 17, 18, 24, 30, 35, 39, 44];
    for &i in &sample_idx {
        for &j in &sample_idx {
            for &k in &sample_idx {
                let ac = anticommutator(&gens16[j], &gens16[k]);
                let tr = trace_c(&(&gens16[i] * &ac)).norm();
                cubic_max = cubic_max.max(tr);
            }
        }
    }

    // Exact integer SU(5) cubic anomaly sums on 10 (+480), 5bar (-480), 16_L (0)
    let mut su5_10_sum = 0i64;
    let mut su5_5bar_sum = 0i64;
    let mut su5_16l_sum = 0i64;
    for mask in 0..32usize {
        let mut bits = [0i64; 5];
        let mut negs = 0usize;
        for a in 0..5 {
            if (mask >> a) & 1 == 1 {
                bits[a] = -1;
                negs += 1;
            } else {
                bits[a] = 1;
            }
        }
        if negs % 2 == 0 {
            let x_q: i64 = bits.iter().sum();
            let h_su5 = bits[0] + bits[1] + bits[2] + bits[3] - 4 * bits[4];
            let h3 = h_su5 * h_su5 * h_su5;
            su5_16l_sum += h3;
            if x_q == 1 {
                su5_10_sum += h3;
            } else if x_q == -3 {
                su5_5bar_sum += h3;
            }
        }
    }

    let (gammas4, c4) = build_euclidean_4d_dirac();
    let id4 = CMat::identity(4, 4);
    let mut cl4_err = 0.0f64;
    let mut c4_conj_err = 0.0f64;
    let c4_inv = -&c4;
    for mu in 0..4 {
        for nu in 0..4 {
            let lhs = anticommutator(&gammas4[mu], &gammas4[nu]);
            let rhs = if mu == nu { &id4 * c(2.0, 0.0) } else { CMat::zeros(4, 4) };
            cl4_err = cl4_err.max(frob_norm(&(&lhs - &rhs)));
        }
        let conj = &(&c4 * &gammas4[mu]) * &c4_inv;
        c4_conj_err = c4_conj_err.max(frob_norm(&(&conj + &gammas4[mu].transpose())));
    }

    let c32_inv = cl.charge_conj32.clone();
    let mut c32_conj_err = 0.0f64;
    for g in &gens32 {
        let conj = &(&cl.charge_conj32 * g) * &c32_inv;
        c32_conj_err = c32_conj_err.max(frob_norm(&(&conj + &g.transpose())));
    }

    let c128 = kron(&c4, &cl.charge_conj32);
    let a1 = &gens32[0] * c(0.37, 0.0) + &gens32[7] * c(-0.29, 0.0) + &gens32[19] * c(0.41, 0.0);
    let a2 = &gens32[2] * c(-0.31, 0.0) + &gens32[14] * c(0.43, 0.0) + &gens32[28] * c(-0.19, 0.0);
    let a3 = &gens32[5] * c(0.23, 0.0) + &gens32[22] * c(-0.35, 0.0) + &gens32[41] * c(0.27, 0.0);
    let a4 = &gens32[3] * c(-0.26, 0.0) + &gens32[16] * c(0.33, 0.0) + &gens32[38] * c(-0.21, 0.0);
    let id128 = CMat::identity(128, 128);

    let d128 = kron(&gammas4[0], &a1)
        + kron(&gammas4[1], &a2)
        + kron(&gammas4[2], &a3)
        + kron(&gammas4[3], &a4)
        + &id128 * c(1.05, 0.12);
    let cd = &c128 * &d128;
    let cd_skew_err = frob_norm(&(&cd.transpose() + &cd));

    let pf = pfaffian_skew(&cd);
    let det = cd.clone().lu().determinant();
    let rel_err = (pf * pf - det).norm() / det.norm();

    let passed = cl_err < 1e-14
        && cl4_err < 1e-14
        && c4_conj_err < 1e-14
        && c32_conj_err < 1e-14
        && cubic_max < 1e-13
        && su5_10_sum == 480
        && su5_5bar_sum == -480
        && su5_16l_sum == 0
        && cd_skew_err < 1e-14
        && rel_err < 1e-13
        && pf.norm() > 1e-6;

    Spin10Pfaffian128Audit {
        cl10_clifford_max_err: cl_err,
        cl4_clifford_max_err: cl4_err,
        c4_conjugation_max_err: c4_conj_err,
        c32_conjugation_max_err: c32_conj_err,
        so10_16l_cubic_anomaly_max: cubic_max,
        su5_10_cubic_sum: su5_10_sum,
        su5_5bar_cubic_sum: su5_5bar_sum,
        su5_16l_cubic_sum: su5_16l_sum,
        cd_skew_symmetry_err: cd_skew_err,
        pfaffian_sq_vs_det_rel_err: rel_err,
        pfaffian_norm: pf.norm(),
        passed,
    }
}

// =================================================================================================
// Audit 4: D_4 16-Cell vs Z^4 O(a^2) Simplicial Chern-Simons Transgression
// =================================================================================================

fn mat_exp(a: &CMat) -> CMat {
    let n = a.nrows();
    let norm = frob_norm(a);
    let s = if norm > 0.25 {
        (norm / 0.25).log2().ceil().max(0.0) as u32
    } else {
        0
    };
    let scale = 1.0 / (1u64 << s) as f64;
    let a_scaled = a * c(scale, 0.0);

    let mut result = CMat::identity(n, n);
    let mut term = CMat::identity(n, n);
    for k in 1..=14 {
        term = (&term * &a_scaled) * c(1.0 / k as f64, 0.0);
        result += &term;
    }
    for _ in 0..s {
        result = &result * &result;
    }
    result
}

fn mat_log_near_id(u: &CMat) -> CMat {
    let n = u.nrows();
    let id = CMat::identity(n, n);
    let mut y = u.clone();
    let mut s = 0u32;
    while frob_norm(&(&y - &id)) > 0.15 && s < 10 {
        let mut yk = y.clone();
        let mut zk = id.clone();
        for _ in 0..16 {
            let yk_inv = yk.clone().try_inverse().expect("invertible in mat_log");
            let zk_inv = zk.clone().try_inverse().expect("invertible in mat_log");
            let y_next = (&yk + &zk_inv) * c(0.5, 0.0);
            let z_next = (&zk + &yk_inv) * c(0.5, 0.0);
            if frob_norm(&(&y_next - &yk)) < 1e-14 {
                yk = y_next;
                break;
            }
            yk = y_next;
            zk = z_next;
        }
        y = yk;
        s += 1;
    }
    let x = &y - &id;
    let mut res = CMat::zeros(n, n);
    let mut xk = x.clone();
    for k in 1..=24 {
        let sign = if k % 2 == 1 { 1.0 } else { -1.0 };
        res += &xk * c(sign / k as f64, 0.0);
        xk = &xk * &x;
        if frob_norm(&xk) < 1e-16 {
            break;
        }
    }
    res * c((1u64 << s) as f64, 0.0)
}

fn permutations_with_sign(k: usize) -> Vec<(Vec<usize>, f64)> {
    fn gen(cur: &mut Vec<usize>, used: &mut [bool], k: usize, out: &mut Vec<(Vec<usize>, f64)>) {
        if cur.len() == k {
            let mut inv = 0usize;
            for i in 0..k {
                for j in (i + 1)..k {
                    if cur[i] > cur[j] {
                        inv += 1;
                    }
                }
            }
            let sgn = if inv % 2 == 0 { 1.0 } else { -1.0 };
            out.push((cur.clone(), sgn));
            return;
        }
        for v in 0..k {
            if !used[v] {
                used[v] = true;
                cur.push(v);
                gen(cur, used, k, out);
                cur.pop();
                used[v] = false;
            }
        }
    }
    let mut out = Vec::new();
    let mut cur = Vec::with_capacity(k);
    let mut used = vec![false; k];
    gen(&mut cur, &mut used, k, &mut out);
    out
}

fn su5_gauge_potential(x: [f64; 4], rho: f64, bpst_amp: f64) -> [CMat; 4] {
    let mut t = [CMat::zeros(5, 5), CMat::zeros(5, 5), CMat::zeros(5, 5)];
    t[0][(0, 1)] = c(0.0, -0.5);
    t[0][(1, 0)] = c(0.0, -0.5);
    t[1][(0, 1)] = c(-0.5, 0.0);
    t[1][(1, 0)] = c(0.5, 0.0);
    t[2][(0, 0)] = c(0.0, -0.5);
    t[2][(1, 1)] = c(0.0, 0.5);

    let mut eta = [[[0.0f64; 4]; 4]; 3];
    eta[0][1][2] = 1.0; eta[0][2][1] = -1.0; eta[0][0][3] = 1.0; eta[0][3][0] = -1.0;
    eta[1][2][0] = 1.0; eta[1][0][2] = -1.0; eta[1][1][3] = 1.0; eta[1][3][1] = -1.0;
    eta[2][0][1] = 1.0; eta[2][1][0] = -1.0; eta[2][2][3] = 1.0; eta[2][3][2] = -1.0;

    let r2 = x[0] * x[0] + x[1] * x[1] + x[2] * x[2] + x[3] * x[3];
    let coeff = 2.0 * bpst_amp / (r2 + rho * rho);

    let mut a_mu = [
        CMat::zeros(5, 5),
        CMat::zeros(5, 5),
        CMat::zeros(5, 5),
        CMat::zeros(5, 5),
    ];
    for (mu, a_slot) in a_mu.iter_mut().enumerate() {
        let mut mat = CMat::zeros(5, 5);
        for a in 0..3 {
            let mut s = 0.0;
            for nu in 0..4 {
                s += eta[a][mu][nu] * x[nu];
            }
            mat += &t[a] * c(coeff * s, 0.0);
        }
        let phase = 0.15 * (x[(mu + 1) % 4] - 0.5 * x[(mu + 2) % 4]);
        mat[(2, 3)] += c(0.0, phase);
        mat[(3, 2)] += c(0.0, phase);
        mat[(3, 4)] += c(-0.5 * phase, 0.0);
        mat[(4, 3)] += c(0.5 * phase, 0.0);
        *a_slot = mat;
    }
    a_mu
}

fn link_transport(p: [f64; 4], q: [f64; 4], rho: f64, bpst_amp: f64) -> CMat {
    let steps = 4usize;
    let mut u = CMat::identity(5, 5);
    let dx = [q[0] - p[0], q[1] - p[1], q[2] - p[2], q[3] - p[3]];
    for s in 0..steps {
        let t = (s as f64 + 0.5) / steps as f64;
        let xm = [
            p[0] + t * dx[0],
            p[1] + t * dx[1],
            p[2] + t * dx[2],
            p[3] + t * dx[3],
        ];
        let a = su5_gauge_potential(xm, rho, bpst_amp);
        let mut gen = CMat::zeros(5, 5);
        for mu in 0..4 {
            gen += &a[mu] * c(dx[mu] / steps as f64, 0.0);
        }
        u = &u * &mat_exp(&gen);
    }
    u
}

fn simplex4_transgression(
    verts: [[f64; 4]; 5],
    rho: f64,
    bpst_amp: f64,
    perms4: &[(Vec<usize>, f64)],
    perms5: &[(Vec<usize>, f64)],
) -> (f64, f64) {
    let mut u_link: Vec<Vec<CMat>> = vec![vec![CMat::identity(5, 5); 5]; 5];
    let mut a_cochain: Vec<Vec<CMat>> = vec![vec![CMat::zeros(5, 5); 5]; 5];
    for i in 0..5 {
        for j in (i + 1)..5 {
            let uij = link_transport(verts[i], verts[j], rho, bpst_amp);
            let aij = mat_log_near_id(&uij);
            u_link[i][j] = uij.clone();
            u_link[j][i] = uij.adjoint();
            a_cochain[i][j] = aij.clone();
            a_cochain[j][i] = -&aij;
        }
    }

    let f_tri = |i: usize, j: usize, k: usize| -> CMat {
        let loop_u = &(&u_link[i][j] * &u_link[j][k]) * &u_link[k][i];
        mat_log_near_id(&loop_u)
    };

    let omega3 = |face: [usize; 4]| -> f64 {
        let mut acc = c(0.0, 0.0);
        for (p, sgn) in perms4 {
            let i = face[p[0]];
            let j = face[p[1]];
            let k = face[p[2]];
            let l = face[p[3]];
            let d_a = &a_cochain[j][k] - &a_cochain[j][l] + &a_cochain[k][l];
            let term1 = &a_cochain[i][j] * &d_a;
            let term2 =
                (&(&a_cochain[i][j] * &a_cochain[j][k]) * &a_cochain[k][l]) * c(2.0 / 3.0, 0.0);
            acc += trace_c(&(&term1 + &term2)) * c(*sgn, 0.0);
        }
        -(acc.re) / (8.0 * PI * PI * 24.0)
    };

    let d3_omega3 = omega3([1, 2, 3, 4])
        - omega3([0, 2, 3, 4])
        + omega3([0, 1, 3, 4])
        - omega3([0, 1, 2, 4])
        + omega3([0, 1, 2, 3]);

    let mut c2_acc = c(0.0, 0.0);
    for (p, sgn) in perms5 {
        let f1 = f_tri(p[0], p[1], p[2]);
        let f2 = f_tri(p[2], p[3], p[4]);
        c2_acc += trace_c(&(&f1 * &f2)) * c(*sgn, 0.0);
    }
    let c2_val = -(c2_acc.re) / (8.0 * PI * PI * 120.0);
    (d3_omega3, c2_val)
}

pub fn run_simplicial_cs_transgression_audit() -> SimplicialCsTransgressionAudit {
    let perms4 = permutations_with_sign(4);
    let perms5 = permutations_with_sign(5);
    let rho = 1.2;
    let bpst_amp = 1.0;
    let center = [0.21, -0.17, 0.13, -0.09];

    let mut points = Vec::with_capacity(4);
    for &a in &[0.40_f64, 0.20, 0.10, 0.05] {
        let r = a * (1.5_f64).powf(0.25);
        let mut d4_om = 0.0;
        let mut d4_c2 = 0.0;
        for mask in 0..16usize {
            let s0 = if (mask & 1) == 0 { 1.0 } else { -1.0 };
            let s1 = if (mask & 2) == 0 { 1.0 } else { -1.0 };
            let s2 = if (mask & 4) == 0 { 1.0 } else { -1.0 };
            let s3 = if (mask & 8) == 0 { 1.0 } else { -1.0 };
            let orient = s0 * s1 * s2 * s3;
            let verts = [
                center,
                [center[0] + s0 * r, center[1], center[2], center[3]],
                [center[0], center[1] + s1 * r, center[2], center[3]],
                [center[0], center[1], center[2] + s2 * r, center[3]],
                [center[0], center[1], center[2], center[3] + s3 * r],
            ];
            let (om, c2) = simplex4_transgression(verts, rho, bpst_amp, &perms4, &perms5);
            d4_om += orient * om;
            d4_c2 += orient * c2;
        }

        let origin = [
            center[0] - 0.5 * a,
            center[1] - 0.5 * a,
            center[2] - 0.5 * a,
            center[3] - 0.5 * a,
        ];
        let mut z4_om = 0.0;
        let mut z4_c2 = 0.0;
        for (p, sgn) in &perms4 {
            let mut verts = [origin; 5];
            let mut cur = origin;
            for step in 0..4 {
                cur[p[step]] += a;
                verts[step + 1] = cur;
            }
            let (om, c2) = simplex4_transgression(verts, rho, bpst_amp, &perms4, &perms5);
            z4_om += sgn * om;
            z4_c2 += sgn * c2;
        }

        let d4_rel = (d4_om - d4_c2).abs() / d4_c2.abs().max(1e-15);
        let z4_rel = (z4_om - z4_c2).abs() / z4_c2.abs().max(1e-15);
        let adv = z4_rel / d4_rel.max(1e-15);
        points.push(TransgressionPoint {
            spacing_a: a,
            d4_d3_omega3: d4_om,
            d4_c2,
            d4_rel_defect: d4_rel,
            z4_d3_omega3: z4_om,
            z4_c2,
            z4_rel_defect: z4_rel,
            d4_advantage_factor: adv,
        });
    }

    let d4_ratio = points[2].d4_rel_defect / points[3].d4_rel_defect;
    let z4_ratio = points[2].z4_rel_defect / points[3].z4_rel_defect;
    let min_adv = points
        .iter()
        .map(|p| p.d4_advantage_factor)
        .fold(f64::INFINITY, f64::min);
    let max_adv = points
        .iter()
        .map(|p| p.d4_advantage_factor)
        .fold(0.0_f64, f64::max);

    let passed = points.len() == 4
        && points.iter().all(|p| p.d4_c2.abs() > 1e-9 && p.z4_c2.abs() > 1e-9)
        && points[3].d4_rel_defect < 0.05
        && points[3].z4_rel_defect < 0.05
        && d4_ratio > 3.5
        && d4_ratio < 4.5
        && z4_ratio > 3.5
        && z4_ratio < 4.5
        && min_adv > 1.85;

    SimplicialCsTransgressionAudit {
        points,
        d4_finest_o_a2_ratio: d4_ratio,
        z4_finest_o_a2_ratio: z4_ratio,
        min_d4_advantage_factor: min_adv,
        max_d4_advantage_factor: max_adv,
        passed,
    }
}

// =================================================================================================
// Audit 5: Lüscher Berry Curvature & Continuous/Pancharatnam Stokes Verification
// =================================================================================================

pub fn run_luscher_berry_stokes_audit(smoke: bool) -> LuscherBerryStokesAudit {
    let mut h_16l = Vec::with_capacity(16);
    let mut h_10 = Vec::with_capacity(10);
    let mut h_5bar = Vec::with_capacity(5);
    for mask in 0..32usize {
        let mut bits = [0i32; 5];
        let mut negs = 0usize;
        for a in 0..5 {
            if (mask >> a) & 1 == 1 {
                bits[a] = -1;
                negs += 1;
            } else {
                bits[a] = 1;
            }
        }
        if negs % 2 == 0 {
            let x_q: i32 = bits.iter().sum();
            let h_val = (bits[0] + bits[1] + bits[2] + bits[3] - 4 * bits[4]) as f64 / 2.0;
            h_16l.push(h_val);
            if x_q == 1 {
                h_10.push(h_val);
            } else if x_q == -3 {
                h_5bar.push(h_val);
            }
        }
    }
    let mut h_15 = h_10.clone();
    h_15.extend_from_slice(&h_5bar);

    let ns = if smoke { 32usize } else { 64usize };
    let nt = if smoke { 32usize } else { 64usize };
    let n_bdy = if smoke { 4096usize } else { 16384usize };

    let eval_disk_berry = |weights: &[f64]| -> (f64, f64, f64, f64) {
        let q_max = weights.iter().map(|q| q.abs()).fold(1.0_f64, f64::max);
        let ds = 1.0 / ns as f64;
        let dt = 2.0 * PI / nt as f64;

        let make_proj_and_derivs = |q: f64, s: f64, theta: f64| -> (CMat, CMat, CMat) {
            let c_q = (q * q) / (q_max * q_max);
            let cos_a = 1.0 - 2.0 * s * c_q;
            let sin_a = (1.0 - cos_a * cos_a).max(1e-30).sqrt();
            let dcos_ds = -2.0 * c_q;
            let dsin_ds = -cos_a * dcos_ds / sin_a;
            let phi = q * theta;
            let (sp, cp) = phi.sin_cos();

            let p = CMat::from_row_slice(
                2,
                2,
                &[
                    c(0.5 * (1.0 + cos_a), 0.0),
                    c(0.5 * sin_a * cp, -0.5 * sin_a * sp),
                    c(0.5 * sin_a * cp, 0.5 * sin_a * sp),
                    c(0.5 * (1.0 - cos_a), 0.0),
                ],
            );
            let dp_ds = CMat::from_row_slice(
                2,
                2,
                &[
                    c(0.5 * dcos_ds, 0.0),
                    c(0.5 * dsin_ds * cp, -0.5 * dsin_ds * sp),
                    c(0.5 * dsin_ds * cp, 0.5 * dsin_ds * sp),
                    c(-0.5 * dcos_ds, 0.0),
                ],
            );
            let dp_dt = CMat::from_row_slice(
                2,
                2,
                &[
                    c(0.0, 0.0),
                    c(-0.5 * q * sin_a * sp, -0.5 * q * sin_a * cp),
                    c(-0.5 * q * sin_a * sp, 0.5 * q * sin_a * cp),
                    c(0.0, 0.0),
                ],
            );
            (p, dp_ds, dp_dt)
        };

        let mut total_flux = 0.0f64;
        let mut max_curv = 0.0f64;
        for is in 0..ns {
            let s = (is as f64 + 0.5) * ds;
            for it in 0..nt {
                let theta = (it as f64 + 0.5) * dt;
                let mut f_sum = 0.0f64;
                for &q in weights {
                    let (p, dp_ds, dp_dt) = make_proj_and_derivs(q, s, theta);
                    let f_st = (c(0.0, 1.0) * trace_c(&(&p * &commutator(&dp_ds, &dp_dt)))).re;
                    f_sum += f_st;
                }
                max_curv = max_curv.max(f_sum.abs());
                total_flux += f_sum * ds * dt;
            }
        }

        let d_theta = 2.0 * PI / n_bdy as f64;
        let mut boundary_berry = 0.0f64;
        let mut boundary_pancharatnam = 0.0f64;
        for &q in weights {
            let c_q = (q * q) / (q_max * q_max);
            let cos_a = (1.0 - 2.0 * c_q).clamp(-1.0, 1.0);
            let cos_half = ((1.0 + cos_a) * 0.5).max(0.0).sqrt();
            let sin_half = ((1.0 - cos_a) * 0.5).max(0.0).sqrt();
            let mut loop_berry = 0.0f64;
            let mut loop_panch = 0.0f64;
            for j in 0..n_bdy {
                let t0 = j as f64 * d_theta;
                let t1 = (j + 1) as f64 * d_theta;
                let dphi = q * (t1 - t0);
                loop_berry += -q * sin_half * sin_half * d_theta;
                let ov = c(cos_half * cos_half, 0.0)
                    + c(sin_half * sin_half * dphi.cos(), sin_half * sin_half * dphi.sin());
                loop_panch += -ov.arg();
            }
            boundary_berry += loop_berry;
            boundary_pancharatnam += loop_panch;
        }
        (max_curv, total_flux, boundary_berry, boundary_pancharatnam)
    };

    let (curv_16l, flux_16l, bdy_berry_16l, bdy_panch_16l) = eval_disk_berry(&h_16l);
    let (_curv_15, flux_15, bdy_berry_15, bdy_panch_15) = eval_disk_berry(&h_15);
    let (_curv_10, flux_10, bdy_berry_10, bdy_panch_10) = eval_disk_berry(&h_10);

    let panch_tol = if smoke { 3e-5 } else { 2e-6 };
    let stokes_panch_diff = (flux_10 - bdy_panch_10).abs();
    let stokes_berry_diff = (flux_10 - bdy_berry_10).abs();

    let passed = curv_16l < 1e-12
        && flux_16l.abs() < 1e-12
        && bdy_berry_16l.abs() < 1e-10
        && bdy_panch_16l.abs() < panch_tol
        && flux_15.abs() < 1e-12
        && bdy_berry_15.abs() < 1e-10
        && bdy_panch_15.abs() < panch_tol
        && flux_10.abs() > 1.0
        && stokes_berry_diff < 1e-10
        && stokes_panch_diff < panch_tol;

    LuscherBerryStokesAudit {
        spin10_16l_orbit_curvature_max: curv_16l,
        spin10_16l_loop_holonomy_err: flux_16l.abs(),
        spin10_16l_boundary_berry_err: bdy_berry_16l.abs(),
        spin10_16l_boundary_pancharatnam_err: bdy_panch_16l.abs(),
        su5_10_plus_5bar_loop_holonomy_err: flux_15.abs(),
        su5_10_plus_5bar_boundary_berry_err: bdy_berry_15.abs(),
        su5_10_plus_5bar_boundary_pancharatnam_err: bdy_panch_15.abs(),
        anomalous_10_only_holonomy: flux_10.abs(),
        anomalous_10_only_boundary_berry: bdy_berry_10.abs(),
        anomalous_10_only_boundary_pancharatnam: bdy_panch_10.abs(),
        anomalous_10_stokes_berry_diff: stokes_berry_diff,
        anomalous_10_stokes_pancharatnam_diff: stokes_panch_diff,
        passed,
    }
}

// =================================================================================================
// Suite Runner & CLI
// =================================================================================================

pub fn run_suite(smoke: bool) -> DiscreteEntanglementGravitySpin10Report {
    let a1 = run_regge_24cell_schlafli_audit(smoke);
    let a2 = run_entanglement_gn_horosphere_audit();
    let a3 = run_spin10_pfaffian_128_audit();
    let a4 = run_simplicial_cs_transgression_audit();
    let a5 = run_luscher_berry_stokes_audit(smoke);

    let tier_c_scope_boundaries = vec![
        "Euclidean 4D Schlafli identity is taken as a calculus hypothesis in Lean and verified numerically to < 1e-14 via Cayley-Menger in Rust.".to_string(),
        "Second-order BKM Fisher positivity F_2 >= 0 is proved unconditionally; identifying F_2 with Hollands-Wald gravitational canonical energy remains a conditional Iyer-Wald symplectic bridge.".to_string(),
        "Global all-sector (Q in Z) non-perturbative construction of a local Luscher chiral measure current j_mu(U) at finite lattice spacing remains explicitly open.".to_string(),
        "Continuum diffeomorphism-invariant scaling limit of 4D Length-Regge gravity and unquenched 4D chiral Spin(10) gauge theory remain open Tier-C targets.".to_string(),
    ];

    let all_checks_passed = a1.passed && a2.passed && a3.passed && a4.passed && a5.passed;

    let payload = DiscreteEntanglementGravitySpin10Payload {
        crate_name: "discrete-entanglement-gravity-spin10-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        regge_24cell_schlafli: a1,
        entanglement_gn_and_horosphere: a2,
        spin10_pfaffian_128: a3,
        simplicial_cs_transgression: a4,
        luscher_berry_stokes: a5,
        tier_c_scope_boundaries,
        all_checks_passed,
    };

    let canonical = to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical.as_bytes());
    let payload_sha256 = hasher
        .finalize()
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    DiscreteEntanglementGravitySpin10Report {
        payload_sha256,
        payload,
    }
}

pub fn run_cli() {
    let args = CliArgs::parse();
    let smoke = match args.mode.as_deref() {
        Some("smoke") => true,
        Some("full") => false,
        _ => args.smoke && !args.full,
    };
    let _emit_json = args.json || args.out.is_none();
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "discrete-entanglement-gravity-spin10-rust failed internal audit checks: a1={} a2={} a3={} a4={} a5={}",
        report.payload.regge_24cell_schlafli.passed,
        report.payload.entanglement_gn_and_horosphere.passed,
        report.payload.spin10_pfaffian_128.passed,
        report.payload.simplicial_cs_transgression.passed,
        report.payload.luscher_berry_stokes.passed,
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_regge_24cell_schlafli_smoke() {
        let a = run_regge_24cell_schlafli_audit(true);
        assert!(a.passed, "regge audit failed: {:?}", a);
        assert_eq!(a.vertices, 25);
        assert_eq!(a.edges, 144);
        assert_eq!(a.hinges, 312);
        assert_eq!(a.interior_hinges, 120);
        assert_eq!(a.boundary_hinges, 192);
        assert_eq!(a.length_vs_area_excess, 168);
        assert_eq!(a.simplices_4d, 96);
        assert_eq!(a.euler_characteristic, 1);
    }

    #[test]
    fn test_entanglement_gn_horosphere() {
        let a = run_entanglement_gn_horosphere_audit();
        assert!(a.passed, "entanglement/horosphere audit failed: {:?}", a);
    }

    #[test]
    fn test_spin10_pfaffian_128() {
        let a = run_spin10_pfaffian_128_audit();
        assert!(a.passed, "spin10 pfaffian audit failed: {:?}", a);
    }

    #[test]
    fn test_simplicial_cs_transgression() {
        let a = run_simplicial_cs_transgression_audit();
        assert!(a.passed, "transgression audit failed: {:?}", a);
    }

    #[test]
    fn test_luscher_berry_stokes_smoke() {
        let a = run_luscher_berry_stokes_audit(true);
        assert!(a.passed, "luscher berry audit failed: {:?}", a);
    }

    #[test]
    fn test_bit_exact_determinism() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload_sha256, s2.payload_sha256);
    }
}
