//! Lattice geometries for 2D `Z^2`, 4D strictly-simple `D_4/(L D_4)`, 4D orthogonal `D_4` tori,
//! and 4D hypercubic `Z^4` tori, including topology audits, `W(F_4)` rank-4 isotropy checks,
//! Landau gauge fixing, admissible `U(1)` Metropolis sampling, and discrete Hodge Poisson solving.

use crate::linalg::wrap_angle_rad;
use base::d4::{d4_pos_roots_12, d4_roots_24, dot4_i32};
use base::rng::DetRng;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::f64::consts::PI;

pub const WILSON_PARAMETER_R: f64 = 1.0;
pub const OVERLAP_MASS_M0: f64 = 1.0;

pub type PlaquetteTerms = Vec<(usize, f64)>;

#[derive(Clone, Debug, Serialize)]
pub struct TorusTopologyAudit {
    pub name: String,
    pub lattice_family: String,
    pub spacetime_dimension: usize,
    pub volume_sites: usize,
    pub degree_directed: usize,
    pub distinct_neighbors_per_site_minimum: usize,
    pub distinct_neighbors_per_site_maximum: usize,
    pub self_loops_total: usize,
    pub two_cycle_collisions_total: usize,
    pub strictly_simple_two_cycle_free: bool,
    pub shortest_cycle_length: usize,
    pub plaquette_count: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct Wf4Rank4IsotropyAudit {
    pub vector_count: usize,
    pub rank2_max_error: f64,
    pub rank4_max_error: f64,
    pub z4_rank4_anisotropy_max_error: f64,
    pub exact_rank4_isotropic: bool,
}

/// Verify the exact `W(F_4)` spherical 5-design rank-2 and rank-4 tensor identities on the 24 `D_4` vectors
/// (`sum e_mu e_nu = 12 delta_{mu,nu}`, `sum e_mu e_nu e_rho e_sigma = 8 (delta delta + delta delta + delta delta)`)
/// contrasted against the 8 `Z^4` unit vectors (`sum e_mu e_nu e_rho e_sigma = 2 delta_{mu,nu,rho,sigma}`).
pub fn audit_wf4_rank4_isotropy() -> Wf4Rank4IsotropyAudit {
    let vecs = d4_roots_24();
    let mut rank2_err = 0.0_f64;
    let mut rank4_err = 0.0_f64;
    let z4_vecs: [[i32; 4]; 8] = [
        [1, 0, 0, 0],
        [-1, 0, 0, 0],
        [0, 1, 0, 0],
        [0, -1, 0, 0],
        [0, 0, 1, 0],
        [0, 0, -1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, -1],
    ];
    let mut z4_aniso_err = 0.0_f64;
    for mu in 0..4 {
        for nu in 0..4 {
            let s2: i32 = vecs.iter().map(|v| v[mu] * v[nu]).sum();
            let target2 = if mu == nu { 12 } else { 0 };
            rank2_err = rank2_err.max((s2 - target2).abs() as f64);
            for rho in 0..4 {
                for sig in 0..4 {
                    let s4: i32 = vecs.iter().map(|v| v[mu] * v[nu] * v[rho] * v[sig]).sum();
                    let d = |a: usize, b: usize| if a == b { 1 } else { 0 };
                    let iso = d(mu, nu) * d(rho, sig)
                        + d(mu, rho) * d(nu, sig)
                        + d(mu, sig) * d(nu, rho);
                    let target4 = 8 * iso;
                    rank4_err = rank4_err.max((s4 - target4).abs() as f64);

                    // Compare Z^4 rank-4 tensor (normalized by rank-2 norm = 2) against isotropic 4D tensor:
                    let z4_s4: f64 = z4_vecs
                        .iter()
                        .map(|v| (v[mu] * v[nu] * v[rho] * v[sig]) as f64)
                        .sum();
                    // Best isotropic fit c * iso has c = 2/3 matching off-diagonal vs diagonal:
                    let z4_iso_target = (2.0 / 3.0) * (iso as f64);
                    z4_aniso_err = z4_aniso_err.max((z4_s4 - z4_iso_target).abs());
                }
            }
        }
    }
    Wf4Rank4IsotropyAudit {
        vector_count: vecs.len(),
        rank2_max_error: rank2_err,
        rank4_max_error: rank4_err,
        z4_rank4_anisotropy_max_error: z4_aniso_err,
        exact_rank4_isotropic: rank2_err == 0.0 && rank4_err == 0.0,
    }
}

/// Unified lattice descriptor supporting 2D `Z^2` and 4D `D_4` / `Z^4` tori.
#[derive(Clone, Debug)]
pub struct GaugeLattice {
    pub name: String,
    pub lattice_family: String,
    pub spacetime_dimension: usize,
    pub spinor_components: usize,
    pub site_count: usize,
    pub dirs_per_site: usize,
    pub dir_vectors: Vec<[i32; 4]>,
    pub hop_scale: f64,
    pub diag_wilson: f64,
    pub plaquette_area: f64,
    /// Optional ambient box dimensions for orthogonal `Z^2`, `Z^4`, or `D_4` tori (`None` for isotropic `D_4/(L D_4)`).
    pub ortho_dims: Option<[usize; 4]>,
    /// Site integer coordinates (ambient `Z^4` for ortho tori, or primitive `D_4` basis `[c0,c1,c2,c3]` for `D_4/(L D_4)`).
    pub site_coords: Vec<[usize; 4]>,
    /// Period modulus `L` if isotropic `D_4/(L D_4)`.
    pub isotropic_l: Option<usize>,
    pub target: Vec<Vec<usize>>,
    pub bc_sign: Vec<Vec<f64>>,
    pub plaquettes: Vec<PlaquetteTerms>,
    pub link_to_plaquettes: Vec<Vec<usize>>,
    pub site_in_links: Vec<Vec<usize>>,
}

impl GaugeLattice {
    pub fn link_count(&self) -> usize {
        self.site_count * self.dirs_per_site
    }

    /// 2D `Z^2` square torus `[l0, l1]` with antiperiodic boundary condition along axis 0.
    pub fn from_z2(l0: usize, l1: usize) -> Self {
        assert!(l0 >= 3 && l1 >= 3);
        let vol = l0 * l1;
        let idx_of = |x0: usize, x1: usize| x1 * l0 + x0;
        let mut site_coords = vec![[0usize; 4]; vol];
        let mut target = vec![vec![0usize; 2]; vol];
        let mut bc_sign = vec![vec![1.0_f64; 2]; vol];
        for x1 in 0..l1 {
            for x0 in 0..l0 {
                let s = idx_of(x0, x1);
                site_coords[s] = [x0, x1, 0, 0];
                target[s][0] = idx_of((x0 + 1) % l0, x1);
                bc_sign[s][0] = if x0 + 1 == l0 { -1.0 } else { 1.0 };
                target[s][1] = idx_of(x0, (x1 + 1) % l1);
                bc_sign[s][1] = 1.0;
            }
        }
        let mut plaquettes = Vec::with_capacity(vol);
        for s in 0..vol {
            let s0 = target[s][0];
            let s1 = target[s][1];
            plaquettes.push(vec![
                (s * 2, 1.0),
                (s0 * 2 + 1, 1.0),
                (s1 * 2, -1.0),
                (s * 2 + 1, -1.0),
            ]);
        }
        let n_links = vol * 2;
        let mut link_to_plaquettes = vec![Vec::new(); n_links];
        for (p_idx, terms) in plaquettes.iter().enumerate() {
            for &(l_idx, _) in terms {
                link_to_plaquettes[l_idx].push(p_idx);
            }
        }
        let mut site_in_links = vec![Vec::new(); vol];
        for s in 0..vol {
            for d in 0..2 {
                site_in_links[target[s][d]].push(s * 2 + d);
            }
        }
        Self {
            name: format!("Z2 [{l0}, {l1}] [V={vol}]"),
            lattice_family: "Z2".to_string(),
            spacetime_dimension: 2,
            spinor_components: 2,
            site_count: vol,
            dirs_per_site: 2,
            dir_vectors: vec![[1, 0, 0, 0], [0, 1, 0, 0]],
            hop_scale: 0.5,
            diag_wilson: 2.0 * WILSON_PARAMETER_R,
            plaquette_area: 1.0,
            ortho_dims: Some([l0, l1, 1, 1]),
            site_coords,
            isotropic_l: None,
            target,
            bc_sign,
            plaquettes,
            link_to_plaquettes,
            site_in_links,
        }
    }

    /// Isotropic 4D `D_4 / (L * D_4)` quotient of exact volume `L^4` sites (`L = 3` -> `V = 81`,
    /// strictly simple, 0 self-loops, 0 two-cycles, 24 distinct neighbors per site).
    pub fn from_d4_isotropic(l: usize) -> Self {
        assert!(l >= 2);
        let vol = l * l * l * l;
        let pos_vecs = d4_pos_roots_12();
        let mut vec_prim = [[0i32; 4]; 12];
        for (idx, &v) in pos_vecs.iter().enumerate() {
            let sum_all = v[0] + v[1] + v[2] + v[3];
            let c0 = v[0];
            let c1 = v[0] + v[1];
            let c3 = sum_all / 2;
            let c2 = (v[0] + v[1] + v[2] - v[3]) / 2;
            vec_prim[idx] = [c0, c1, c2, c3];
        }
        let site_idx = |c: [usize; 4]| ((c[0] * l + c[1]) * l + c[2]) * l + c[3];
        let mut site_coords = vec![[0usize; 4]; vol];
        let mut target = vec![vec![0usize; 12]; vol];
        let mut bc_sign = vec![vec![1.0_f64; 12]; vol];
        for c0 in 0..l {
            for c1 in 0..l {
                for c2 in 0..l {
                    for c3 in 0..l {
                        let s = site_idx([c0, c1, c2, c3]);
                        site_coords[s] = [c0, c1, c2, c3];
                        let base_c = [c0 as i32, c1 as i32, c2 as i32, c3 as i32];
                        for d in 0..12 {
                            let vp = vec_prim[d];
                            let raw0 = base_c[0] + vp[0];
                            let wrap0 = raw0 < 0 || raw0 >= (l as i32);
                            let nc = [
                                raw0.rem_euclid(l as i32) as usize,
                                (base_c[1] + vp[1]).rem_euclid(l as i32) as usize,
                                (base_c[2] + vp[2]).rem_euclid(l as i32) as usize,
                                (base_c[3] + vp[3]).rem_euclid(l as i32) as usize,
                            ];
                            target[s][d] = site_idx(nc);
                            assert_ne!(target[s][d], s, "D_4/(L D_4) must be self-loop-free");
                            bc_sign[s][d] = if wrap0 { -1.0 } else { 1.0 };
                        }
                    }
                }
            }
        }
        Self::finish_d4(
            format!("D4/({l} D4) [V={vol}]"),
            vol,
            None,
            Some(l),
            site_coords,
            target,
            bc_sign,
        )
    }

    /// Orthogonal 4D `D_4` sublattice embedded in `[L0, L1, L2, L3]` (`sum x_mu even`, volume `prod(L)/2`).
    pub fn from_d4_ortho(dims: [usize; 4]) -> Self {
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
        let pos_vecs = d4_pos_roots_12();
        let mut target = vec![vec![0usize; 12]; vol];
        let mut bc_sign = vec![vec![1.0_f64; 12]; vol];
        for (s, &c) in coords.iter().enumerate() {
            for d in 0..12 {
                let v = pos_vecs[d];
                let raw0 = c[0] as i32 + v[0];
                let wrap0 = raw0 < 0 || raw0 >= (dims[0] as i32);
                let nc = [
                    raw0.rem_euclid(dims[0] as i32) as usize,
                    (c[1] as i32 + v[1]).rem_euclid(dims[1] as i32) as usize,
                    (c[2] as i32 + v[2]).rem_euclid(dims[2] as i32) as usize,
                    (c[3] as i32 + v[3]).rem_euclid(dims[3] as i32) as usize,
                ];
                target[s][d] = *map.get(&nc).expect("D_4 parity closure");
                assert_ne!(target[s][d], s);
                bc_sign[s][d] = if wrap0 { -1.0 } else { 1.0 };
            }
        }
        Self::finish_d4(
            format!("D4 {:?} [V={vol}]", dims),
            vol,
            Some(dims),
            None,
            coords,
            target,
            bc_sign,
        )
    }

    fn finish_d4(
        name: String,
        vol: usize,
        ortho_dims: Option<[usize; 4]>,
        isotropic_l: Option<usize>,
        site_coords: Vec<[usize; 4]>,
        target: Vec<Vec<usize>>,
        bc_sign: Vec<Vec<f64>>,
    ) -> Self {
        let pos_vecs = d4_pos_roots_12();
        let mut all_vecs = Vec::with_capacity(24);
        for &v in &pos_vecs {
            all_vecs.push(v);
        }
        for &v in &pos_vecs {
            all_vecs.push([-v[0], -v[1], -v[2], -v[3]]);
        }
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
        let find_vec = |diff: [i32; 4]| -> Option<usize> {
            all_vecs.iter().position(|&v| v == diff)
        };

        let mut seen = BTreeSet::new();
        let mut plaquettes: Vec<PlaquetteTerms> = Vec::new();
        for s in 0..vol {
            for d1 in 0..12 {
                let v1 = all_vecs[d1];
                let s1 = full_target[s][d1];
                for d2 in 0..24 {
                    if dot4_i32(v1, all_vecs[d2]) != 1 {
                        continue;
                    }
                    let diff = [
                        all_vecs[d2][0] - v1[0],
                        all_vecs[d2][1] - v1[1],
                        all_vecs[d2][2] - v1[2],
                        all_vecs[d2][3] - v1[3],
                    ];
                    if let Some(d3) = find_vec(diff) {
                        let t1 = dir_link(s, d1);
                        let t2 = dir_link(s1, d3);
                        let t3 = dir_link(s, d2);
                        let terms = vec![(t1.0, t1.1), (t2.0, t2.1), (t3.0, -t3.1)];
                        let mut canon = [t1.0, t2.0, t3.0];
                        canon.sort_unstable();
                        if seen.insert(canon) {
                            plaquettes.push(terms);
                        }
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
                site_in_links[target[s][d]].push(s * 12 + d);
            }
        }
        Self {
            name,
            lattice_family: "D4".to_string(),
            spacetime_dimension: 4,
            spinor_components: 4,
            site_count: vol,
            dirs_per_site: 12,
            dir_vectors: pos_vecs,
            hop_scale: 1.0 / 12.0,
            diag_wilson: 2.0 * WILSON_PARAMETER_R,
            plaquette_area: 3.0_f64.sqrt() / 2.0,
            ortho_dims,
            site_coords,
            isotropic_l,
            target,
            bc_sign,
            plaquettes,
            link_to_plaquettes,
            site_in_links,
        }
    }

    /// 4D hypercubic `Z^4` torus `[L0, L1, L2, L3]` with antiperiodic boundary condition along axis 0.
    pub fn from_z4(dims: [usize; 4]) -> Self {
        let vol = dims[0] * dims[1] * dims[2] * dims[3];
        let idx_of = |x: [usize; 4]| ((x[3] * dims[2] + x[2]) * dims[1] + x[1]) * dims[0] + x[0];
        let mut site_coords = vec![[0usize; 4]; vol];
        let mut target = vec![vec![0usize; 4]; vol];
        let mut bc_sign = vec![vec![1.0_f64; 4]; vol];
        for x3 in 0..dims[3] {
            for x2 in 0..dims[2] {
                for x1 in 0..dims[1] {
                    for x0 in 0..dims[0] {
                        let s = idx_of([x0, x1, x2, x3]);
                        site_coords[s] = [x0, x1, x2, x3];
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
                site_in_links[target[s][d]].push(s * 4 + d);
            }
        }
        Self {
            name: format!("Z4 {:?} [V={vol}]", dims),
            lattice_family: "Z4".to_string(),
            spacetime_dimension: 4,
            spinor_components: 4,
            site_count: vol,
            dirs_per_site: 4,
            dir_vectors: vec![[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
            hop_scale: 0.5,
            diag_wilson: 4.0 * WILSON_PARAMETER_R,
            plaquette_area: 1.0,
            ortho_dims: Some(dims),
            site_coords,
            isotropic_l: None,
            target,
            bc_sign,
            plaquettes,
            link_to_plaquettes,
            site_in_links,
        }
    }

    /// Map a site index to an unwrapped 4D Cartesian coordinate (for `D_4/(L D_4)` uses primitive basis
    /// `b_0 = (1,-1,0,0), b_1 = (0,1,-1,0), b_2 = (0,0,1,-1), b_3 = (0,0,1,1)`).
    pub fn site_cartesian_4d(&self, site: usize) -> [f64; 4] {
        let c = self.site_coords[site];
        if self.isotropic_l.is_some() {
            let c0 = c[0] as f64;
            let c1 = c[1] as f64;
            let c2 = c[2] as f64;
            let c3 = c[3] as f64;
            [c0, -c0 + c1, -c1 + c2 + c3, -c2 + c3]
        } else {
            [c[0] as f64, c[1] as f64, c[2] as f64, c[3] as f64]
        }
    }

    /// Shortest periodic Euclidean distance in `R^4` between site `a` and site `b`
    /// (normalized by nearest-neighbor link length: `sqrt(2)` on `D_4`, `1` on `Z^4` / `Z^2`).
    pub fn periodic_euclidean_distance(&self, a: usize, b: usize) -> f64 {
        if let Some(l) = self.isotropic_l {
            let ca = self.site_coords[a];
            let cb = self.site_coords[b];
            let lf = l as i32;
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
                            }
                        }
                    }
                }
            }
            (best_sq / 2.0).sqrt()
        } else {
            let dims = self.ortho_dims.expect("ortho_dims present");
            let ca = self.site_coords[a];
            let cb = self.site_coords[b];
            let mut sq = 0.0_f64;
            for mu in 0..self.spacetime_dimension {
                let lf = dims[mu] as f64;
                let mut d = (ca[mu] as f64) - (cb[mu] as f64);
                while d > 0.5 * lf {
                    d -= lf;
                }
                while d <= -0.5 * lf {
                    d += lf;
                }
                sq += d * d;
            }
            if self.lattice_family == "D4" {
                (sq / 2.0).sqrt()
            } else {
                sq.sqrt()
            }
        }
    }

    /// Shortest undirected graph hop distances from `origin` to all sites via BFS.
    pub fn graph_distances_from(&self, origin: usize) -> Vec<usize> {
        let mut adj = vec![Vec::with_capacity(2 * self.dirs_per_site); self.site_count];
        for s in 0..self.site_count {
            for d in 0..self.dirs_per_site {
                let t = self.target[s][d];
                adj[s].push(t);
                adj[t].push(s);
            }
        }
        let mut dist = vec![usize::MAX; self.site_count];
        let mut q = VecDeque::new();
        dist[origin] = 0;
        q.push_back(origin);
        while let Some(u) = q.pop_front() {
            for &v in &adj[u] {
                if dist[v] == usize::MAX {
                    dist[v] = dist[u] + 1;
                    q.push_back(v);
                }
            }
        }
        dist
    }

    /// Deterministic graph simplicity audit (exact self-loops, 2-cycle collisions, girth).
    pub fn audit_topology(&self) -> TorusTopologyAudit {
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
        let shortest_cycle = if self_loops > 0 {
            1
        } else if two_cycles > 0 {
            2
        } else {
            let mut dist = vec![usize::MAX; self.site_count];
            let mut parent = vec![usize::MAX; self.site_count];
            let mut q = VecDeque::new();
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
        TorusTopologyAudit {
            name: self.name.clone(),
            lattice_family: self.lattice_family.clone(),
            spacetime_dimension: self.spacetime_dimension,
            volume_sites: self.site_count,
            degree_directed: deg,
            distinct_neighbors_per_site_minimum: min_dist_nbrs,
            distinct_neighbors_per_site_maximum: max_dist_nbrs,
            self_loops_total: self_loops,
            two_cycle_collisions_total: two_cycles,
            strictly_simple_two_cycle_free: self_loops == 0 && two_cycles == 0,
            shortest_cycle_length: shortest_cycle,
            plaquette_count: self.plaquettes.len(),
        }
    }

    /// Plaquette norm statistics at fundamental hypercharge `q_scale` (e.g., `6.0` for `Y=1` on `SM 16_L` where angles store `A/6`,
    /// so `|1 - e^{i q_scale F_p}| = 2 |sin(0.5 * q_scale * F_p)|`).
    pub fn plaquette_norm_stats(&self, u1_angles: &[f64], q_scale: f64) -> (f64, f64, f64) {
        let mut max_n = 0.0_f64;
        let mut sum_sq = 0.0_f64;
        let mut sum_fa_sq = 0.0_f64;
        for terms in &self.plaquettes {
            let mut f_p = 0.0_f64;
            for &(l_idx, sgn) in terms {
                f_p += sgn * u1_angles[l_idx];
            }
            let s_half = (0.5 * q_scale * f_p).sin().abs().min(1.0);
            let norm = 2.0 * s_half;
            let flux_angle = 2.0 * s_half.asin();
            let fa = flux_angle / self.plaquette_area;
            if norm > max_n {
                max_n = norm;
            }
            sum_sq += norm * norm;
            sum_fa_sq += fa * fa;
        }
        let inv_np = 1.0 / (self.plaquettes.len() as f64);
        (max_n, (sum_sq * inv_np).sqrt(), (sum_fa_sq * inv_np).sqrt())
    }

    pub fn fix_landau_gauge(&self, u1_angles: &[f64], q_scale: f64) -> (Vec<f64>, f64, f64) {
        let (max_before, _, _) = self.plaquette_norm_stats(u1_angles, q_scale);
        let mut ang: Vec<f64> = u1_angles.iter().map(|&a| wrap_angle_rad(a)).collect();
        let omega = 1.55_f64;
        let mut max_div = f64::INFINITY;
        for _sweep in 0..800usize {
            let mut cur_max_div = 0.0_f64;
            for s in 0..self.site_count {
                let mut sum_sin = 0.0_f64;
                let mut sum_cos = 0.0_f64;
                for d in 0..self.dirs_per_site {
                    let th = q_scale * ang[s * self.dirs_per_site + d];
                    sum_sin += th.sin();
                    sum_cos += th.cos();
                }
                for &li in &self.site_in_links[s] {
                    let th = q_scale * ang[li];
                    sum_sin -= th.sin();
                    sum_cos += th.cos();
                }
                cur_max_div = cur_max_div.max(sum_sin.abs());
                let delta = (-sum_sin).atan2(sum_cos);
                let step_alpha = (omega * delta) / q_scale;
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
        let (max_after, _, _) = self.plaquette_norm_stats(&ang, q_scale);
        assert!(
            (max_after - max_before).abs() < 1e-10,
            "Landau gauge fixing changed max plaquette norm: {max_before} -> {max_after}"
        );
        let rms_link = (ang
            .iter()
            .map(|&a| {
                let w = wrap_angle_rad(q_scale * a);
                w * w
            })
            .sum::<f64>()
            / (ang.len() as f64))
            .sqrt();
        (ang, rms_link, max_div)
    }

    pub fn sample_admissible_u1_metropolis(
        &self,
        eps_adm: f64,
        q_scale: f64,
        sweeps: usize,
        rng: &mut DetRng,
    ) -> (Vec<f64>, f64, f64, f64) {
        let n_links = self.link_count();
        let mut angles = vec![0.0_f64; n_links];
        let step = (0.50 * eps_adm / q_scale).min(PI);
        for _ in 0..sweeps {
            for l_idx in 0..n_links {
                let old = angles[l_idx];
                let prop = wrap_angle_rad(old + step * (2.0 * rng.next_f64() - 1.0));
                angles[l_idx] = prop;
                let mut ok = true;
                for &p_idx in &self.link_to_plaquettes[l_idx] {
                    let mut f_p = 0.0_f64;
                    for &(li, sgn) in &self.plaquettes[p_idx] {
                        f_p += sgn * angles[li];
                    }
                    let norm = 2.0 * (0.5 * q_scale * f_p).sin().abs();
                    if norm >= eps_adm {
                        ok = false;
                        break;
                    }
                }
                if !ok {
                    angles[l_idx] = old;
                }
            }
        }
        let (max_n, rms_n, rms_fa) = self.plaquette_norm_stats(&angles, q_scale);
        assert!(
            max_n < eps_adm,
            "Admissibility hard wall violated: {max_n} >= {eps_adm}"
        );
        (angles, max_n, rms_n, rms_fa)
    }

    /// Apply Abelian gauge transformation `A_{x,d} -> A_{x,d} + alpha(x) - alpha(x + e_d)`.
    pub fn apply_u1_gauge_transform(&self, angles: &[f64], alpha_site: &[f64]) -> Vec<f64> {
        let mut out = vec![0.0_f64; angles.len()];
        for s in 0..self.site_count {
            for d in 0..self.dirs_per_site {
                let tgt = self.target[s][d];
                let idx = s * self.dirs_per_site + d;
                out[idx] = angles[idx] + alpha_site[s] - alpha_site[tgt];
            }
        }
        out
    }

    /// Gauge-orbit link tangent `(d alpha)_{x,d} = alpha(x) - alpha(x + e_d)`.
    pub fn u1_gauge_tangent(&self, alpha_site: &[f64]) -> Vec<f64> {
        let mut out = vec![0.0_f64; self.link_count()];
        for s in 0..self.site_count {
            for d in 0..self.dirs_per_site {
                out[s * self.dirs_per_site + d] = alpha_site[s] - alpha_site[self.target[s][d]];
            }
        }
        out
    }

    /// Solve the exact zero-mean discrete graph Poisson equation `L phi = rhs` on the torus
    /// (where `(L phi)(x) = sum_d [(phi(x)-phi(x+e_d)) + (phi(x)-phi(x-e_d))]`), failing closed
    /// with `None` if `|sum_x rhs(x)| >= 1e-9` (i.e. global topological anomaly obstruction).
    /// Returns the link 1-form `k_{x,d} = phi(x) - phi(x + e_d)` satisfying `(d^* k)(x) = rhs(x)`.
    pub fn solve_hodge_cohomology_current(&self, rhs: &[f64]) -> Option<(Vec<f64>, f64)> {
        let n = self.site_count;
        assert_eq!(rhs.len(), n);
        let zero_mode: f64 = rhs.iter().sum();
        if zero_mode.abs() >= 1e-9 {
            return None;
        }
        // Build (n x n) graph Laplacian + rank-1 projection onto constant vector so it is SPD:
        let mut mat = nalgebra::DMatrix::<f64>::zeros(n, n);
        let deg_total = (2 * self.dirs_per_site) as f64;
        for s in 0..n {
            mat[(s, s)] += deg_total;
            for d in 0..self.dirs_per_site {
                let t = self.target[s][d];
                mat[(s, t)] -= 1.0;
                mat[(t, s)] -= 1.0;
            }
        }
        // Add (1/n) 1 1^T to pin the zero mode to 0:
        let inv_n = 1.0 / (n as f64);
        for i in 0..n {
            for j in 0..n {
                mat[(i, j)] += inv_n;
            }
        }
        let b = nalgebra::DVector::from_row_slice(rhs);
        let chol = mat.cholesky()?;
        let phi = chol.solve(&b);
        let mut k_link = vec![0.0_f64; self.link_count()];
        for s in 0..n {
            for d in 0..self.dirs_per_site {
                k_link[s * self.dirs_per_site + d] = phi[s] - phi[self.target[s][d]];
            }
        }
        // Verify exact divergence (d^* k)(x) = rhs(x):
        let mut max_res = 0.0_f64;
        for s in 0..n {
            let mut div = 0.0_f64;
            for d in 0..self.dirs_per_site {
                div += k_link[s * self.dirs_per_site + d];
            }
            for &li in &self.site_in_links[s] {
                div -= k_link[li];
            }
            max_res = max_res.max((div - rhs[s]).abs());
        }
        Some((k_link, max_res))
    }
}
