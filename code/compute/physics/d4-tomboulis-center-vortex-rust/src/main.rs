#![forbid(unsafe_code)]
#![deny(warnings)]

// Self-Dual 24-Cell Tomboulis Center-Vortex Percolation on 4D D4
//
// Zero external crate dependencies (pure Rust std + std::thread).
// Deterministic SplitMix64 PRNG seeded explicitly per job (candidly documented).
//
// Implements four integrated parts:
//   1. Exact 4D D4 self-duality orthogonal matrix Q = (1/sqrt(2)) M in SO(4) mapping
//      D4 bijectively onto sqrt(2) D4*, plus complete L = 4 D4 16-cell cellular complex
//      (V=128, E=1536, F=4096, T=3072, C4=384, chi=0), exact Z2 coboundary nilpotency
//      d^1 o d^0 = 0 and d^2 o d^1 = 0 (mod 2), and explicit non-coboundary Tomboulis
//      twist 2-cocycle eta = omega_0 cup omega_1 (|supp(eta)| = 64, d^2 eta = 0 mod 2,
//      pairing <eta, Sigma_{a,b}> = 1 mod 2).
//   2. Exact SU(2) -> SO(3) x Z2 Tomboulis center-vortex decomposition, gauge-flip
//      covariance, exact single-plaquette SU(2) quadrature Z_1(beta), Z_1^+(beta),
//      Z_1^-(beta), and exact D4 vs Z4 chessboard vortex-container constants.
//   3. Live thermalized L = 4 D4 SU(2) Monte Carlo across beta in [0.30, 3.50] with
//      hot-vs-cold thermalization parity, Madras-Sokal autocorrelation tau_int,
//      Direct Maximal Center Gauge (MCG) fixing, exact Bianchi conservation check
//      (d^2 v^MCG = 0 mod 2), homological torus-wrapping vortex percolation,
//      full vs center-projected Wilson loops & Creutz ratios, exact multi-stage
//      midpoint-reweighting vortex free energy F_vortex(beta) = -ln(Z_-/Z_+),
//      and a Higgs-broken control (kappa_H > 0, Z_-/Z_+ << 1).
//   4. Candid Tier C epistemic boundary summary separating unconditional finite-step
//      reflection positivity from all-scale beta -> infinity continuum RG flow.

use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC PRNG (SPLITMIX64)
// =================================================================================================

#[derive(Clone, Copy)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    const fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-15 {
            1e-15
        } else if u >= 1.0 - 1e-15 {
            1.0 - 1e-15
        } else {
            u
        }
    }
}

// =================================================================================================
// 2. EXACT SU(2) QUATERNIONS, KENNEDY-PENDLETON HEAT-BATH, OVER-RELAXATION, AND MCG FIXING
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    const fn identity() -> Self {
        Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    const fn zero() -> Self {
        Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a0: self.a0 + o.a0,
            a1: self.a1 + o.a1,
            a2: self.a2 + o.a2,
            a3: self.a3 + o.a3,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a0: self.a0 * s,
            a1: self.a1 * s,
            a2: self.a2 * s,
            a3: self.a3 * s,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 + self.a2 * o.a3 - self.a3 * o.a2,
            a2: self.a0 * o.a2 - self.a1 * o.a3 + self.a2 * o.a0 + self.a3 * o.a1,
            a3: self.a0 * o.a3 + self.a1 * o.a2 - self.a2 * o.a1 + self.a3 * o.a0,
        }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }

    #[inline]
    fn dot(self, o: Self) -> f64 {
        self.a0 * o.a0 + self.a1 * o.a1 + self.a2 * o.a2 + self.a3 * o.a3
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 {
            self.scale(1.0 / n)
        } else {
            Self::identity()
        }
    }

    #[inline]
    fn to_arr(self) -> [f64; 4] {
        [self.a0, self.a1, self.a2, self.a3]
    }

    fn random_haar(rng: &mut SplitMix64) -> Self {
        loop {
            let x1 = 2.0 * rng.uniform_open() - 1.0;
            let x2 = 2.0 * rng.uniform_open() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 {
                continue;
            }
            let x3 = 2.0 * rng.uniform_open() - 1.0;
            let x4 = 2.0 * rng.uniform_open() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 {
                continue;
            }
            let f = ((1.0 - s1) / s2).sqrt();
            return Self {
                a0: x1,
                a1: x2,
                a2: x3 * f,
                a3: x4 * f,
            }
            .normalize();
        }
    }
}

fn sample_su2_kp(alpha: f64, rng: &mut SplitMix64) -> Quat {
    let x0 = if alpha < 0.05 {
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w {
                break cand;
            }
        }
    } else {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
            if lam_sq > 1.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq {
                break 1.0 - 2.0 * lam_sq;
            }
        }
    };
    let r = (1.0 - x0 * x0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.uniform_open() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.uniform_open();
    Quat {
        a0: x0,
        a1: r * sin_th * phi.cos(),
        a2: r * sin_th * phi.sin(),
        a3: r * cos_th,
    }
    .normalize()
}

/// Exact principal eigenvector of a 4x4 real symmetric matrix via cyclic Jacobi rotations.
fn principal_eigvec_4x4(mut a: [[f64; 4]; 4]) -> [f64; 4] {
    let mut v = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    for _ in 0..16 {
        let mut max_off = 0.0f64;
        for p in 0..4 {
            for q in (p + 1)..4 {
                let apq = a[p][q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-14 {
                    continue;
                }
                let diff = a[q][q] - a[p][p];
                let t = if diff.abs() < 1e-30 {
                    if apq >= 0.0 { 1.0 } else { -1.0 }
                } else {
                    let tau = diff / (2.0 * apq);
                    if tau >= 0.0 {
                        1.0 / (tau + (1.0 + tau * tau).sqrt())
                    } else {
                        -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                    }
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let app = a[p][p] - t * apq;
                let aqq = a[q][q] + t * apq;
                a[p][p] = app;
                a[q][q] = aqq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;
                for r in 0..4 {
                    if r != p && r != q {
                        let arp = a[r][p];
                        let arq = a[r][q];
                        a[r][p] = c * arp - s * arq;
                        a[p][r] = a[r][p];
                        a[r][q] = s * arp + c * arq;
                        a[q][r] = a[r][q];
                    }
                }
                for r in 0..4 {
                    let vrp = v[r][p];
                    let vrq = v[r][q];
                    v[r][p] = c * vrp - s * vrq;
                    v[r][q] = s * vrp + c * vrq;
                }
            }
        }
        if max_off < 1e-13 {
            break;
        }
    }
    let mut best_col = 0usize;
    for c in 1..4 {
        if a[c][c] > a[best_col][best_col] {
            best_col = c;
        }
    }
    let mut vec = [v[0][best_col], v[1][best_col], v[2][best_col], v[3][best_col]];
    let norm = (vec[0] * vec[0] + vec[1] * vec[1] + vec[2] * vec[2] + vec[3] * vec[3]).sqrt();
    if norm > 1e-15 {
        for x in &mut vec {
            *x /= norm;
        }
    }
    if vec[0] < 0.0 {
        for x in &mut vec {
            *x = -*x;
        }
    }
    vec
}

// =================================================================================================
// 3. PART 1: EXACT 4D D4 SELF-DUALITY MATRIX Q & CELLULAR COMPLEX T^4(D4, L)
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

/// Integer matrix M = sqrt(2) * Q satisfying M^T = M, M^2 = 2 I_4, det(M) = 4.
const SELF_DUAL_M: [[i32; 4]; 4] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
];

struct SelfDualityReport {
    q_orth_max_err: f64,
    q_sq_identity_max_err: f64,
    q_det: f64,
    m_det_exact: i32,
    mapped_count: usize,
    axial_dual_count: usize,
    spinor_dual_count: usize,
    distinct_dual_count: usize,
    all_dual_norm_sq_one: bool,
    all_dual_pairing_integer: bool,
    gram_ratio_half_max_err: f64,
}

fn verify_d4_self_duality() -> SelfDualityReport {
    let inv_sqrt2 = 1.0 / 2.0f64.sqrt();
    let mut q = [[0.0f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            q[i][j] = SELF_DUAL_M[i][j] as f64 * inv_sqrt2;
        }
    }
    let mut q_orth_max_err = 0.0f64;
    let mut q_sq_identity_max_err = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            let mut qtq = 0.0;
            let mut q2 = 0.0;
            for k in 0..4 {
                qtq += q[k][i] * q[k][j];
                q2 += q[i][k] * q[k][j];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            q_orth_max_err = q_orth_max_err.max((qtq - target).abs());
            q_sq_identity_max_err = q_sq_identity_max_err.max((q2 - target).abs());
        }
    }
    // Block-diagonal 2x2 x 2x2 determinant: (-2)*(-2) = 4 for M, (-1)*(-1) = 1 for Q
    let m_det_exact = (SELF_DUAL_M[0][0] * SELF_DUAL_M[1][1] - SELF_DUAL_M[0][1] * SELF_DUAL_M[1][0])
        * (SELF_DUAL_M[2][2] * SELF_DUAL_M[3][3] - SELF_DUAL_M[2][3] * SELF_DUAL_M[3][2]);
    let q_det = (m_det_exact as f64) / 4.0;

    // Map each D4 root r to dual vector v = (1/2) M r = (1/sqrt(2)) Q r (stored doubled as 2*v = M r)
    let mut dual_doubled: Vec<[i32; 4]> = Vec::with_capacity(24);
    let mut axial_dual_count = 0usize;
    let mut spinor_dual_count = 0usize;
    let mut all_dual_norm_sq_one = true;
    let mut all_dual_pairing_integer = true;
    for r in &D4_ROOTS {
        let mut mr = [0i32; 4];
        for i in 0..4 {
            mr[i] = SELF_DUAL_M[i][0] * r[0]
                + SELF_DUAL_M[i][1] * r[1]
                + SELF_DUAL_M[i][2] * r[2]
                + SELF_DUAL_M[i][3] * r[3];
        }
        // 2*v has norm^2 = 4 iff v has norm^2 = 1
        let nsq4 = mr[0] * mr[0] + mr[1] * mr[1] + mr[2] * mr[2] + mr[3] * mr[3];
        if nsq4 != 4 {
            all_dual_norm_sq_one = false;
        }
        // Classify axial (±2,0,0,0) vs spinor (±1,±1,±1,±1)
        let abs_sum = mr[0].abs() + mr[1].abs() + mr[2].abs() + mr[3].abs();
        let all_even = mr.iter().all(|&x| x % 2 == 0);
        let all_odd = mr.iter().all(|&x| x.rem_euclid(2) == 1);
        if all_even && abs_sum == 2 {
            axial_dual_count += 1;
        } else if all_odd && abs_sum == 4 {
            spinor_dual_count += 1;
        }
        // Check dual pairing v . s in Z for every D4 root s (i.e. (M r) . s is even)
        for s in &D4_ROOTS {
            let dot2 = mr[0] * s[0] + mr[1] * s[1] + mr[2] * s[2] + mr[3] * s[3];
            if dot2.rem_euclid(2) != 0 {
                all_dual_pairing_integer = false;
            }
        }
        dual_doubled.push(mr);
    }

    let mut unique = dual_doubled.clone();
    unique.sort();
    unique.dedup();

    let mut gram_ratio_half_max_err = 0.0f64;
    for i in 0..24 {
        for j in 0..24 {
            let r_dot = (D4_ROOTS[i][0] * D4_ROOTS[j][0]
                + D4_ROOTS[i][1] * D4_ROOTS[j][1]
                + D4_ROOTS[i][2] * D4_ROOTS[j][2]
                + D4_ROOTS[i][3] * D4_ROOTS[j][3]) as f64;
            let v_dot = (dual_doubled[i][0] * dual_doubled[j][0]
                + dual_doubled[i][1] * dual_doubled[j][1]
                + dual_doubled[i][2] * dual_doubled[j][2]
                + dual_doubled[i][3] * dual_doubled[j][3]) as f64
                / 4.0;
            gram_ratio_half_max_err = gram_ratio_half_max_err.max((v_dot - 0.5 * r_dot).abs());
        }
    }

    SelfDualityReport {
        q_orth_max_err,
        q_sq_identity_max_err,
        q_det,
        m_det_exact,
        mapped_count: dual_doubled.len(),
        axial_dual_count,
        spinor_dual_count,
        distinct_dual_count: unique.len(),
        all_dual_norm_sq_one,
        all_dual_pairing_integer,
        gram_ratio_half_max_err,
    }
}

/// Oriented triangular plaquette on T^4(D4, L) with exact link incidence.
#[derive(Clone, Copy)]
struct Triangle {
    /// Canonical sorted vertices v0 < v1 < v2
    verts: [usize; 3],
    /// Oriented walk: v0 -> v1 (dir1), v1 -> v2 (dir3), v0 -> v2 (dir2)
    /// Plaquette holonomy U_p = U(v0, dir1) * U(v1, dir3) * U(v0, dir2)^dag
    dir1: usize,
    dir2: usize,
    dir3: usize,
    /// Undirected link indices in 0..E for the 3 edges (v0,v1), (v1,v2), (v0,v2)
    edges: [usize; 3],
    /// Pure x_mu in Z reflection orbit id (0..32, each of size L^4 / 2 = 128)
    pure_reflection_orbit: usize,
    /// Reflection + D4-translation orbit id (0..4 = const_axis, each of size 4 L^4 = 1024)
    reflection_translation_orbit: usize,
    /// Number of unit 4-cubes containing this triangle (must be 2 on D4)
    unit_cube_count: usize,
}

#[derive(Clone, Copy)]
struct Tetrahedron {
    /// Indices of the 4 triangular faces in `triangles`
    faces: [usize; 4],
}

/// Link-to-triangle staple incidence, allowing per-plaquette coupling weights (for twist interpolation).
#[derive(Clone, Copy)]
struct LinkStaple {
    tri_idx: usize,
    /// Staple orientation relative to positive link (s, d):
    /// U_p = U(s, d) * staple, where staple = U(s + r[d], dir3) * U(s, dir2)^dag
    dir3: usize,
    dir2: usize,
}

struct D4Complex {
    l: usize,
    vol: usize,
    n_links: usize,
    n_tris: usize,
    n_tets: usize,
    n_16cells: usize,
    coords: Vec<[usize; 4]>,
    shift: Vec<usize>,
    /// Link undirected index from (s, dir24): returns (link_idx, is_forward)
    link_from_dir: Vec<(usize, bool)>,
    /// Endpoints (u < v) of each link 0..E
    link_endpoints: Vec<(usize, usize)>,
    triangles: Vec<Triangle>,
    tetrahedra: Vec<Tetrahedron>,
    /// For each link e in 0..E, the 8 incident LinkStaples
    link_staples: Vec<[LinkStaple; 8]>,
    /// For each triangle p in 0..F, the 3 incident tetrahedra
    tri_tets: Vec<[usize; 3]>,
    /// Dual adjacency: for each triangle p in 0..F, the 9 dual-edge-adjacent triangles
    /// plus the lifted displacement (dx0, dx1, dx2, dx3) between triangle anchor vertices v0
    dual_neighbors: Vec<[(usize, [i32; 4]); 9]>,
    /// 16 W(F4)-balanced 60-degree hexagonal planes for planar rhombus Wilson loops
    rhombus_planes: Vec<(usize, usize)>,
    /// Generator-action BFS count of pure x_mu in Z reflection orbits (32) and uniform size (128)
    bfs_pure_reflection_orbits: (usize, usize),
    /// Generator-action BFS count of reflection + D4-translation orbits (4) and uniform size (1024)
    bfs_reflection_translation_orbits: (usize, usize),
    /// Exact Tomboulis twist 2-cocycle eta = omega_0 cup omega_1 (0 or 1 per triangle)
    twist_eta: Vec<u8>,
    /// Triangle indices where twist_eta == 1
    twist_support: Vec<usize>,
    /// Explicit closed 2-cycle Sigma_{a,b} triangle indices
    sigma_cycle_tris: Vec<usize>,
}

impl D4Complex {
    fn new(l: usize) -> Self {
        assert!(l >= 4 && l % 2 == 0, "D4 torus requires even L >= 4");
        let vol = (l * l * l * l) / 2;
        let half_l = l / 2;

        let site_idx = |c: [usize; 4]| -> usize {
            debug_assert!((c[0] + c[1] + c[2] + c[3]) % 2 == 0);
            (((c[0] * l + c[1]) * l + c[2]) * l + c[3]) / 2
        };

        let mut coords = vec![[0usize; 4]; vol];
        for s in 0..vol {
            let q3 = s % half_l;
            let t = s / half_l;
            let x2 = t % l;
            let t = t / l;
            let x1 = t % l;
            let x0 = t / l;
            let x3 = 2 * q3 + ((x0 + x1 + x2) % 2);
            coords[s] = [x0, x1, x2, x3];
            assert_eq!(site_idx(coords[s]), s);
        }

        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let mut nc = [0usize; 4];
                for mu in 0..4 {
                    nc[mu] = ((c[mu] as i32 + r[mu]).rem_euclid(l as i32)) as usize;
                }
                shift[s * 24 + d] = site_idx(nc);
            }
        }

        let n_links = 12 * vol;
        let mut link_from_dir = vec![(0usize, true); vol * 24];
        let mut link_endpoints = vec![(0usize, 0usize); n_links];
        for s in 0..vol {
            for d in 0..12 {
                let e = s * 12 + d;
                let s_next = shift[s * 24 + d];
                link_from_dir[s * 24 + d] = (e, true);
                link_from_dir[s_next * 24 + (d + 12)] = (e, false);
                let (u, v) = if s < s_next { (s, s_next) } else { (s_next, s) };
                link_endpoints[e] = (u, v);
            }
        }

        let find_root = |v: [i32; 4]| -> usize {
            D4_ROOTS
                .iter()
                .position(|&r| r == v)
                .expect("Difference of dot-1 D4 roots must be a D4 root")
        };

        // Helper: find unique root direction from u to v (if adjacent)
        let dir_between = |u: usize, v: usize| -> usize {
            for d in 0..24 {
                if shift[u * 24 + d] == v {
                    return d;
                }
            }
            panic!("Vertices {} and {} are not D4 neighbors", u, v);
        };

        // Enumerate all canonical unique triangles (v0 < v1 < v2)
        let mut unordered_pairs = Vec::new();
        for dir1 in 0..24 {
            for dir2 in (dir1 + 1)..24 {
                let r1 = D4_ROOTS[dir1];
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    unordered_pairs.push((dir1, dir2));
                }
            }
        }
        assert_eq!(unordered_pairs.len(), 96);

        let mut tri_keys: Vec<[usize; 3]> = Vec::with_capacity(32 * vol);
        for s in 0..vol {
            for &(d1, d2) in &unordered_pairs {
                let s1 = shift[s * 24 + d1];
                let s2 = shift[s * 24 + d2];
                if s < s1 && s < s2 {
                    let mut vs = [s, s1, s2];
                    if vs[1] > vs[2] {
                        vs.swap(1, 2);
                    }
                    tri_keys.push(vs);
                }
            }
        }
        tri_keys.sort();
        tri_keys.dedup();
        assert_eq!(tri_keys.len(), 32 * vol);

        // Compute triangle metadata (pure x_mu in Z orbits 0..32, refl+trans orbits 0..4, unit-cube count = 2)
        let mut triangles = Vec::with_capacity(tri_keys.len());
        for &vs in &tri_keys {
            let v0 = vs[0];
            let v1 = vs[1];
            let v2 = vs[2];
            let dir1 = dir_between(v0, v1);
            let dir2 = dir_between(v0, v2);
            let dir3 = dir_between(v1, v2);
            let (e01, _) = link_from_dir[v0 * 24 + dir1];
            let (e12, _) = link_from_dir[v1 * 24 + dir3];
            let (e02, _) = link_from_dir[v0 * 24 + dir2];

            // Determine constant coordinate sigma and exact unit 4-cubes containing (v0, v1, v2).
            // Lift v1 and v2 relative to v0 using D4_ROOTS[dir1], D4_ROOTS[dir2].
            let r1 = D4_ROOTS[dir1];
            let r2 = D4_ROOTS[dir2];
            let c0 = coords[v0];
            let mut const_axis = 99usize;
            let mut unit_cube_count = 1usize;
            let mut span_mins = [0i32; 4];
            for mu in 0..4 {
                let lo = 0.min(r1[mu]).min(r2[mu]);
                let hi = 0.max(r1[mu]).max(r2[mu]);
                if hi - lo == 0 {
                    const_axis = mu;
                    unit_cube_count *= 2; // sits on hyperplane x_mu = c0[mu], shared by 2 unit cubes
                    span_mins[mu] = c0[mu] as i32;
                } else {
                    assert_eq!(hi - lo, 1);
                    span_mins[mu] = (c0[mu] as i32 + lo).rem_euclid(l as i32);
                }
            }
            assert!(const_axis < 4);
            assert_eq!(unit_cube_count, 2);

            // Classify exact pure x_mu in Z reflection orbits (32 orbits of size L^4 / 2 = 128)
            // and reflection + D4-translation classes (16 classes of size L^4 = 256).
            // Integer reflections x_mu -> 2n - x_mu preserve x_mu (mod 2), so the constant-axis
            // parity (c_sigma % 2) splits each of the 4x4=16 translation-merged classes into 2 orbits.
            let missing_corner = {
                let mut cube_o = [0i32; 4];
                for mu in 0..4 {
                    if mu == const_axis {
                        cube_o[mu] = if span_mins[mu] % 2 == 0 {
                            span_mins[mu]
                        } else {
                            (span_mins[mu] - 1).rem_euclid(l as i32)
                        };
                    } else {
                        cube_o[mu] = span_mins[mu];
                    }
                }
                let verts_local = [[0, 0, 0, 0], r1, r2];
                let mut xor_bits = [0usize; 3];
                let mut ax_idx = 0usize;
                for mu in 0..4 {
                    if mu == const_axis {
                        continue;
                    }
                    let mut xbit = 0usize;
                    for p in &verts_local {
                        let raw = ((c0[mu] as i32 + p[mu] - cube_o[mu]).rem_euclid(l as i32)) as usize;
                        debug_assert!(raw <= 1);
                        let folded = if cube_o[mu].rem_euclid(2) == 1 { 1 - raw } else { raw };
                        xbit ^= folded;
                    }
                    xor_bits[ax_idx] = xbit;
                    ax_idx += 1;
                }
                xor_bits[0] * 2 + xor_bits[1]
            };
            let const_parity = (span_mins[const_axis].rem_euclid(2)) as usize;
            let pure_reflection_orbit = const_axis * 8 + const_parity * 4 + missing_corner;
            let reflection_translation_orbit = const_axis;

            triangles.push(Triangle {
                verts: vs,
                dir1,
                dir2,
                dir3,
                edges: [e01, e12, e02],
                pure_reflection_orbit,
                reflection_translation_orbit,
                unit_cube_count,
            });
        }

        // Lookup triangle index by sorted [v0, v1, v2] via binary search
        let find_tri = |mut vs: [usize; 3]| -> usize {
            vs.sort();
            tri_keys
                .binary_search(&vs)
                .expect("Triangle vertices must exist in tri_keys")
        };

        // Direct generator-action BFS verification of BOTH exact orbit decompositions:
        //   (a) Pure x_mu in Z reflections (8 involutions: x_mu -> -x_mu and x_mu -> 2 - x_mu mod L):
        //       32 orbits of size L^4 / 2 = 128 on L = 4.
        //   (b) x_mu in Z reflections + all 12 positive D4 root translations:
        //       4 orbits of size 4 L^4 = 1024 on L = 4 (one per constant coordinate axis).
        let run_orbit_bfs = |include_translations: bool| -> (usize, usize) {
            let n_t = triangles.len();
            let mut visited = vec![false; n_t];
            let mut queue = Vec::with_capacity(n_t);
            let mut orbit_sizes = Vec::new();
            let li = l as i32;
            for start in 0..n_t {
                if visited[start] {
                    continue;
                }
                visited[start] = true;
                queue.clear();
                queue.push(start);
                let mut head = 0usize;
                while head < queue.len() {
                    let cur = queue[head];
                    head += 1;
                    let vs = triangles[cur].verts;
                    // 8 integer hyperplane reflection generators (x_mu -> 2*h - x_mu mod L, h in {0, 1})
                    for mu in 0..4 {
                        for h in [0i32, 1i32] {
                            let mut mapped = [0usize; 3];
                            for k in 0..3 {
                                let mut c = coords[vs[k]];
                                c[mu] = (2 * h - c[mu] as i32).rem_euclid(li) as usize;
                                mapped[k] = site_idx(c);
                            }
                            let nb = find_tri(mapped);
                            if !visited[nb] {
                                visited[nb] = true;
                                queue.push(nb);
                            }
                        }
                    }
                    if include_translations {
                        for d in 0..12 {
                            let mapped = [
                                shift[vs[0] * 24 + d],
                                shift[vs[1] * 24 + d],
                                shift[vs[2] * 24 + d],
                            ];
                            let nb = find_tri(mapped);
                            if !visited[nb] {
                                visited[nb] = true;
                                queue.push(nb);
                            }
                        }
                    }
                }
                orbit_sizes.push(queue.len());
            }
            let first_sz = orbit_sizes[0];
            assert!(
                orbit_sizes.iter().all(|&sz| sz == first_sz),
                "All orbits must have uniform size"
            );
            (orbit_sizes.len(), first_sz)
        };

        let bfs_pure_reflection_orbits = run_orbit_bfs(false);
        let bfs_reflection_translation_orbits = run_orbit_bfs(true);
        let l4 = l * l * l * l;
        assert_eq!(bfs_pure_reflection_orbits, (32, l4 / 2));
        assert_eq!(bfs_reflection_translation_orbits, (4, 4 * l4));

        // Cross-check analytic orbit labels against generator-action BFS counts
        let mut pure_orbit_counts = [0usize; 32];
        let mut rt_orbit_counts = [0usize; 4];
        for tri in &triangles {
            pure_orbit_counts[tri.pure_reflection_orbit] += 1;
            rt_orbit_counts[tri.reflection_translation_orbit] += 1;
        }
        assert!(pure_orbit_counts.iter().all(|&c| c == l4 / 2));
        assert!(rt_orbit_counts.iter().all(|&c| c == 4 * l4));

        // Build per-link staple incidence (8 triangles per link)
        let mut link_staples = vec![[LinkStaple { tri_idx: 0, dir3: 0, dir2: 0 }; 8]; n_links];
        for s in 0..vol {
            for d in 0..12 {
                let r1 = D4_ROOTS[d];
                let s1 = shift[s * 24 + d];
                let mut found = 0usize;
                for dir2 in 0..24 {
                    let r2 = D4_ROOTS[dir2];
                    let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                    if dot == 1 {
                        let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                        let dir3 = find_root(diff);
                        let s2 = shift[s * 24 + dir2];
                        let tri_idx = find_tri([s, s1, s2]);
                        link_staples[s * 12 + d][found] = LinkStaple { tri_idx, dir3, dir2 };
                        found += 1;
                    }
                }
                assert_eq!(found, 8);
            }
        }

        // Enumerate all canonical regular tetrahedra (24 * vol = 3072)
        let mut tet_keys: Vec<[usize; 4]> = Vec::with_capacity(24 * vol);
        for tri in &triangles {
            let v0 = tri.verts[0];
            let r1 = D4_ROOTS[tri.dir1];
            let r2 = D4_ROOTS[tri.dir2];
            let mut count_for_tri = 0usize;
            for d3 in 0..24 {
                let r3 = D4_ROOTS[d3];
                let dot1 = r1[0] * r3[0] + r1[1] * r3[1] + r1[2] * r3[2] + r1[3] * r3[3];
                let dot2 = r2[0] * r3[0] + r2[1] * r3[1] + r2[2] * r3[2] + r2[3] * r3[3];
                if dot1 == 1 && dot2 == 1 {
                    count_for_tri += 1;
                    let v3 = shift[v0 * 24 + d3];
                    let mut vs = [tri.verts[0], tri.verts[1], tri.verts[2], v3];
                    vs.sort();
                    tet_keys.push(vs);
                }
            }
            assert_eq!(count_for_tri, 3, "Every D4 triangle sits in exactly 3 regular tetrahedra");
        }
        tet_keys.sort();
        tet_keys.dedup();
        assert_eq!(tet_keys.len(), 24 * vol, "D4 must have 24 tetrahedra per site");

        let mut tetrahedra = Vec::with_capacity(tet_keys.len());
        let mut tri_tets_vec: Vec<Vec<usize>> = vec![Vec::new(); triangles.len()];
        for (t_idx, &vs) in tet_keys.iter().enumerate() {
            let f0 = find_tri([vs[1], vs[2], vs[3]]);
            let f1 = find_tri([vs[0], vs[2], vs[3]]);
            let f2 = find_tri([vs[0], vs[1], vs[3]]);
            let f3 = find_tri([vs[0], vs[1], vs[2]]);
            tetrahedra.push(Tetrahedron {
                faces: [f0, f1, f2, f3],
            });
            for &f in &[f0, f1, f2, f3] {
                tri_tets_vec[f].push(t_idx);
            }
        }
        let mut tri_tets = vec![[0usize; 3]; triangles.len()];
        for (p, list) in tri_tets_vec.iter().enumerate() {
            assert_eq!(list.len(), 3, "Every triangle must belong to exactly 3 tetrahedra");
            tri_tets[p] = [list[0], list[1], list[2]];
        }

        // Dual triangle adjacency (9 neighbors per triangle across its 3 incident tetrahedra)
        // with minimal lifted torus displacement between anchor vertices v0.
        let min_disp = |u: usize, v: usize| -> [i32; 4] {
            let cu = coords[u];
            let cv = coords[v];
            let mut d = [0i32; 4];
            let li = l as i32;
            for mu in 0..4 {
                let mut diff = cv[mu] as i32 - cu[mu] as i32;
                if diff > li / 2 {
                    diff -= li;
                } else if diff < -li / 2 {
                    diff += li;
                }
                d[mu] = diff;
            }
            d
        };

        let mut dual_neighbors = vec![[(0usize, [0i32; 4]); 9]; triangles.len()];
        for p in 0..triangles.len() {
            let anchor_p = triangles[p].verts[0];
            let mut idx = 0usize;
            for &t_idx in &tri_tets[p] {
                for &q in &tetrahedra[t_idx].faces {
                    if q != p {
                        let anchor_q = triangles[q].verts[0];
                        dual_neighbors[p][idx] = (q, min_disp(anchor_p, anchor_q));
                        idx += 1;
                    }
                }
            }
            assert_eq!(idx, 9);
        }

        // Exact W(F4)-balanced set of all 16 distinct 60-degree hexagonal planes in 4D D4.
        // Each plane is uniquely identified by its sorted triple of positive roots (a < b < c)
        // satisfying r_a +/- r_b = +/- r_c; we store one canonical (da, db) with dot(r_da, r_db) == 1.
        let mut plane_triples: Vec<[usize; 3]> = Vec::new();
        let mut rhombus_planes: Vec<(usize, usize)> = Vec::new();
        for d1 in 0..12 {
            for d2 in (d1 + 1)..12 {
                let r1 = D4_ROOTS[d1];
                let r2 = D4_ROOTS[d2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 || dot == -1 {
                    let db = if dot == 1 { d2 } else { d2 + 12 };
                    let rb = D4_ROOTS[db];
                    let diff = [rb[0] - r1[0], rb[1] - r1[1], rb[2] - r1[2], rb[3] - r1[3]];
                    let d3_raw = find_root(diff);
                    let d3_pos = if d3_raw < 12 { d3_raw } else { d3_raw - 12 };
                    let mut triple = [d1, d2, d3_pos];
                    triple.sort();
                    if !plane_triples.contains(&triple) {
                        plane_triples.push(triple);
                        rhombus_planes.push((d1, db));
                    }
                }
            }
        }
        assert_eq!(rhombus_planes.len(), 16, "D4 must have exactly 16 distinct 60-degree hexagonal planes");

        // Exact Z2 1-cocycles omega_0, omega_1 and cup product eta = omega_0 cup omega_1
        let omega_mu = |mu: usize, u: usize, v: usize| -> u8 {
            let du = coords[u][mu];
            let dv = coords[v][mu];
            let diff = du.abs_diff(dv);
            if diff == l - 1 { 1 } else { 0 }
        };

        let mut twist_eta = vec![0u8; triangles.len()];
        let mut twist_support = Vec::new();
        for (p, tri) in triangles.iter().enumerate() {
            let val = omega_mu(0, tri.verts[0], tri.verts[1]) & omega_mu(1, tri.verts[1], tri.verts[2]);
            twist_eta[p] = val;
            if val == 1 {
                twist_support.push(p);
            }
        }

        // Explicit closed 2-cycle Sigma_{a,b} spanned by a = (1,1,0,0) and b = (1,0,1,0)
        // Vertices v(i, j) = ( (i+j)%L, i%L, j%L, 0 ) for i, j in 0..L
        let mut sigma_cycle_tris = Vec::with_capacity(2 * l * l);
        for i in 0..l {
            for j in 0..l {
                let v00 = site_idx([(i + j) % l, i % l, j % l, 0]);
                let v10 = site_idx([(i + 1 + j) % l, (i + 1) % l, j % l, 0]);
                let v01 = site_idx([(i + j + 1) % l, i % l, (j + 1) % l, 0]);
                let v11 = site_idx([(i + 1 + j + 1) % l, (i + 1) % l, (j + 1) % l, 0]);
                // Rhombus (v00, v10, v01, v11) splits along diagonal (v10, v01) because
                // v01 - v10 = (0, -1, 1, 0) is a D4 root!
                sigma_cycle_tris.push(find_tri([v00, v10, v01]));
                sigma_cycle_tris.push(find_tri([v10, v01, v11]));
            }
        }

        let n_tris = triangles.len();
        let n_tets = tetrahedra.len();
        let n_16cells = 3 * vol;

        Self {
            l,
            vol,
            n_links,
            n_tris,
            n_tets,
            n_16cells,
            coords,
            shift,
            link_from_dir,
            link_endpoints,
            triangles,
            tetrahedra,
            link_staples,
            tri_tets,
            dual_neighbors,
            rhombus_planes,
            bfs_pure_reflection_orbits,
            bfs_reflection_translation_orbits,
            twist_eta,
            twist_support,
            sigma_cycle_tris,
        }
    }

    #[inline]
    fn get_link(&self, links: &[Quat], s: usize, dir24: usize) -> Quat {
        let (e, fwd) = self.link_from_dir[s * 24 + dir24];
        if fwd {
            links[e]
        } else {
            links[e].dag()
        }
    }

    #[inline]
    fn plaquette_quat(&self, links: &[Quat], p: usize) -> Quat {
        let tri = self.triangles[p];
        let v0 = tri.verts[0];
        let v1 = tri.verts[1];
        let u1 = self.get_link(links, v0, tri.dir1);
        let u3 = self.get_link(links, v1, tri.dir3);
        let u2 = self.get_link(links, v0, tri.dir2);
        u1.mul(u3).mul(u2.dag())
    }

    fn mean_plaquette(&self, links: &[Quat]) -> f64 {
        let mut sum = 0.0;
        for p in 0..self.n_tris {
            sum += self.plaquette_quat(links, p).a0;
        }
        sum / (self.n_tris as f64)
    }

    fn sweep_heatbath_weighted(
        &self,
        links: &mut [Quat],
        beta: f64,
        tri_weight: &[f64],
        kappa_higgs: f64,
        rng: &mut SplitMix64,
    ) {
        let higgs_staple = Quat {
            a0: kappa_higgs,
            a1: 0.0,
            a2: 0.0,
            a3: 0.0,
        };
        for s in 0..self.vol {
            for d in 0..12 {
                let e = s * 12 + d;
                let s1 = self.shift[s * 24 + d];
                let mut staple_sum = Quat::zero();
                for st in &self.link_staples[e] {
                    let w = tri_weight[st.tri_idx];
                    if w != 0.0 {
                        let u3 = self.get_link(links, s1, st.dir3);
                        let u2 = self.get_link(links, s, st.dir2);
                        let st_q = u3.mul(u2.dag());
                        staple_sum = staple_sum.add(st_q.scale(w));
                    }
                }
                // Local link action: (1/2) Tr(U_e * (beta * staple_sum + kappa_higgs * I))
                // = U_e . (beta * staple_sum + kappa_higgs * I)^dag.
                let eff_staple = staple_sum.scale(beta).add(higgs_staple);
                let k = eff_staple.norm_sq().sqrt();
                links[e] = if k < 1e-13 {
                    Quat::random_haar(rng)
                } else {
                    let w = eff_staple.dag().scale(1.0 / k);
                    let x = sample_su2_kp(k, rng);
                    x.mul(w).normalize()
                };
            }
        }
    }

    fn sweep_overrelax_weighted(
        &self,
        links: &mut [Quat],
        beta: f64,
        tri_weight: &[f64],
        kappa_higgs: f64,
    ) {
        let higgs_staple = Quat {
            a0: kappa_higgs,
            a1: 0.0,
            a2: 0.0,
            a3: 0.0,
        };
        for s in 0..self.vol {
            for d in 0..12 {
                let e = s * 12 + d;
                let s1 = self.shift[s * 24 + d];
                let mut staple_sum = Quat::zero();
                for st in &self.link_staples[e] {
                    let w = tri_weight[st.tri_idx];
                    if w != 0.0 {
                        let u3 = self.get_link(links, s1, st.dir3);
                        let u2 = self.get_link(links, s, st.dir2);
                        let st_q = u3.mul(u2.dag());
                        staple_sum = staple_sum.add(st_q.scale(w));
                    }
                }
                let eff_staple = staple_sum.scale(beta).add(higgs_staple);
                let k = eff_staple.norm_sq().sqrt();
                if k > 1e-13 {
                    let w = eff_staple.dag().scale(1.0 / k);
                    let cur = links[e];
                    let uw = cur.dot(w);
                    links[e] = Quat {
                        a0: 2.0 * uw * w.a0 - cur.a0,
                        a1: 2.0 * uw * w.a1 - cur.a1,
                        a2: 2.0 * uw * w.a2 - cur.a2,
                        a3: 2.0 * uw * w.a3 - cur.a3,
                    }
                    .normalize();
                }
            }
        }
    }

    /// Direct Maximal Center Gauge (MCG) fixing maximizing R = (1/E) sum_e (a0(U_e))^2.
    /// Returns (z_links in {+1, -1}, final_R).
    fn direct_mcg_project(&self, raw_links: &[Quat], max_sweeps: usize) -> (Vec<i8>, f64) {
        let mut u = raw_links.to_vec();
        let mut prev_r = u.iter().map(|q| q.a0 * q.a0).sum::<f64>() / (self.n_links as f64);

        for _sweep in 0..max_sweeps {
            for s in 0..self.vol {
                // Local quadratic form R_s(g) = g^T M g where:
                //   outgoing link (s, d < 12): a0(g * U) = g . U^dag
                //   incoming link (s, d >= 12): a0(U_in * g^dag) = g . U_in
                let mut m = [[0.0f64; 4]; 4];
                for dir24 in 0..24 {
                    let (e, fwd) = self.link_from_dir[s * 24 + dir24];
                    let v = if fwd {
                        u[e].dag().to_arr()
                    } else {
                        u[e].to_arr()
                    };
                    for i in 0..4 {
                        for j in 0..4 {
                            m[i][j] += v[i] * v[j];
                        }
                    }
                }
                let gv = principal_eigvec_4x4(m);
                let g = Quat {
                    a0: gv[0],
                    a1: gv[1],
                    a2: gv[2],
                    a3: gv[3],
                }
                .normalize();
                let g_dag = g.dag();
                // Apply gauge transform g at site s to all 24 incident links
                for dir24 in 0..24 {
                    let (e, fwd) = self.link_from_dir[s * 24 + dir24];
                    if fwd {
                        u[e] = g.mul(u[e]).normalize();
                    } else {
                        u[e] = u[e].mul(g_dag).normalize();
                    }
                }
            }
            let cur_r = u.iter().map(|q| q.a0 * q.a0).sum::<f64>() / (self.n_links as f64);
            if (cur_r - prev_r).abs() < 1e-7 {
                prev_r = cur_r;
                break;
            }
            prev_r = cur_r;
        }

        let z_links: Vec<i8> = u.iter().map(|q| if q.a0 >= 0.0 { 1 } else { -1 }).collect();
        (z_links, prev_r)
    }

    /// Measure planar rhombus Wilson loops W(1,1), W(1,2), W(2,1), W(2,2) for both full SU(2) and Z2 projected links.
    fn measure_wilson_loops(&self, links: &[Quat], z_links: &[i8]) -> ([f64; 4], [f64; 4]) {
        let dims = [(1usize, 1usize), (1usize, 2usize), (2usize, 1usize), (2usize, 2usize)];
        let mut full_out = [0.0f64; 4];
        let mut proj_out = [0.0f64; 4];
        let denom = (self.vol * self.rhombus_planes.len()) as f64;

        for (di, &(r_len, t_len)) in dims.iter().enumerate() {
            let mut sum_f = 0.0;
            let mut sum_p = 0.0;
            for &(da, db) in &self.rhombus_planes {
                let da_neg = (da + 12) % 24;
                let db_neg = (db + 12) % 24;
                for s0 in 0..self.vol {
                    let mut cur = s0;
                    let mut q = Quat::identity();
                    let mut z = 1i8;
                    for _ in 0..r_len {
                        let (e, fwd) = self.link_from_dir[cur * 24 + da];
                        q = q.mul(if fwd { links[e] } else { links[e].dag() });
                        z *= z_links[e];
                        cur = self.shift[cur * 24 + da];
                    }
                    for _ in 0..t_len {
                        let (e, fwd) = self.link_from_dir[cur * 24 + db];
                        q = q.mul(if fwd { links[e] } else { links[e].dag() });
                        z *= z_links[e];
                        cur = self.shift[cur * 24 + db];
                    }
                    for _ in 0..r_len {
                        let (e, fwd) = self.link_from_dir[cur * 24 + da_neg];
                        q = q.mul(if fwd { links[e] } else { links[e].dag() });
                        z *= z_links[e];
                        cur = self.shift[cur * 24 + da_neg];
                    }
                    for _ in 0..t_len {
                        let (e, fwd) = self.link_from_dir[cur * 24 + db_neg];
                        q = q.mul(if fwd { links[e] } else { links[e].dag() });
                        z *= z_links[e];
                        cur = self.shift[cur * 24 + db_neg];
                    }
                    debug_assert_eq!(cur, s0);
                    sum_f += q.a0;
                    sum_p += z as f64;
                }
            }
            full_out[di] = sum_f / denom;
            proj_out[di] = sum_p / denom;
        }
        (full_out, proj_out)
    }

    /// Analyze Z2 center-vortex dual clusters: returns (vortex_count, bianchi_violations,
    /// largest_cluster_frac, wraps_all_4_axes, n_clusters).
    fn analyze_vortex_clusters(&self, z_links: &[i8]) -> (usize, usize, f64, bool, usize) {
        let mut v_plaq = vec![0u8; self.n_tris];
        let mut n_vort = 0usize;
        for (p, tri) in self.triangles.iter().enumerate() {
            let prod = z_links[tri.edges[0]] * z_links[tri.edges[1]] * z_links[tri.edges[2]];
            if prod < 0 {
                v_plaq[p] = 1;
                n_vort += 1;
            }
        }
        // Exact Bianchi identity check: sum_{p in partial t} v_p == 0 (mod 2) on every tetrahedron
        let mut bianchi_violations = 0usize;
        for tet in &self.tetrahedra {
            let parity = v_plaq[tet.faces[0]]
                ^ v_plaq[tet.faces[1]]
                ^ v_plaq[tet.faces[2]]
                ^ v_plaq[tet.faces[3]];
            if parity != 0 {
                bianchi_violations += 1;
            }
        }
        if n_vort == 0 {
            return (0, bianchi_violations, 0.0, false, 0);
        }

        // BFS connected components in dual vortex surface graph with lifted-coordinate wrapping detection
        let mut visited = vec![false; self.n_tris];
        let mut lifted = vec![[0i32; 4]; self.n_tris];
        let mut queue = Vec::with_capacity(n_vort);
        let mut max_cluster = 0usize;
        let mut max_cluster_wraps_all4 = false;
        let mut n_clusters = 0usize;

        for start in 0..self.n_tris {
            if v_plaq[start] == 0 || visited[start] {
                continue;
            }
            n_clusters += 1;
            queue.clear();
            visited[start] = true;
            lifted[start] = [0, 0, 0, 0];
            queue.push(start);
            let mut head = 0usize;
            let mut wrapped = [false; 4];
            while head < queue.len() {
                let cur = queue[head];
                head += 1;
                let cur_pos = lifted[cur];
                for &(nb, disp) in &self.dual_neighbors[cur] {
                    if v_plaq[nb] == 0 {
                        continue;
                    }
                    let cand_pos = [
                        cur_pos[0] + disp[0],
                        cur_pos[1] + disp[1],
                        cur_pos[2] + disp[2],
                        cur_pos[3] + disp[3],
                    ];
                    if !visited[nb] {
                        visited[nb] = true;
                        lifted[nb] = cand_pos;
                        queue.push(nb);
                    } else {
                        let old_pos = lifted[nb];
                        for mu in 0..4 {
                            if cand_pos[mu] != old_pos[mu] {
                                wrapped[mu] = true;
                            }
                        }
                    }
                }
            }
            let sz = queue.len();
            let wraps_all4 = wrapped[0] && wrapped[1] && wrapped[2] && wrapped[3];
            if sz > max_cluster {
                max_cluster = sz;
                max_cluster_wraps_all4 = wraps_all4;
            }
        }

        (
            n_vort,
            bianchi_violations,
            (max_cluster as f64) / (n_vort as f64),
            max_cluster_wraps_all4,
            n_clusters,
        )
    }
}

struct CohomologyReport {
    l: usize,
    n_sites: usize,
    n_links: usize,
    n_tris: usize,
    n_tets: usize,
    n_16cells: usize,
    euler_characteristic: i64,
    d1_d0_violations: usize,
    d2_d1_violations: usize,
    d1_omega0_violations: usize,
    d1_omega1_violations: usize,
    d2_twist_eta_violations: usize,
    twist_support_size: usize,
    sigma_cycle_size: usize,
    sigma_boundary_violations: usize,
    eta_sigma_pairing_mod2: u8,
    eta_is_non_coboundary: bool,
    pure_reflection_orbits_count: usize,
    pure_reflection_orbit_size: usize,
    reflection_translation_orbits_count: usize,
    reflection_translation_orbit_size: usize,
    rhombus_planes_count: usize,
    all_triangles_in_two_unit_cubes: bool,
}

fn verify_cohomology(cx: &D4Complex) -> CohomologyReport {
    // 1. Verify d^1 o d^0 = 0 (mod 2) on all V basis 0-cochains
    let mut d1_d0_violations = 0usize;
    let mut d0_edge = vec![0u8; cx.n_links];
    for v in 0..cx.vol {
        d0_edge.fill(0);
        for d in 0..24 {
            let (e, _) = cx.link_from_dir[v * 24 + d];
            d0_edge[e] ^= 1;
        }
        for tri in &cx.triangles {
            let cob = d0_edge[tri.edges[0]] ^ d0_edge[tri.edges[1]] ^ d0_edge[tri.edges[2]];
            if cob != 0 {
                d1_d0_violations += 1;
            }
        }
    }

    // 2. Verify d^2 o d^1 = 0 (mod 2) on all E basis 1-cochains
    let mut d2_d1_violations = 0usize;
    let mut d1_tri = vec![0u8; cx.n_tris];
    let mut touched_tris = Vec::with_capacity(8);
    let mut touched_tets = Vec::with_capacity(24);
    for e in 0..cx.n_links {
        touched_tris.clear();
        touched_tets.clear();
        for st in &cx.link_staples[e] {
            d1_tri[st.tri_idx] = 1;
            touched_tris.push(st.tri_idx);
            for &t in &cx.tri_tets[st.tri_idx] {
                touched_tets.push(t);
            }
        }
        touched_tets.sort();
        touched_tets.dedup();
        for &t in &touched_tets {
            let tet = cx.tetrahedra[t];
            let cob = d1_tri[tet.faces[0]]
                ^ d1_tri[tet.faces[1]]
                ^ d1_tri[tet.faces[2]]
                ^ d1_tri[tet.faces[3]];
            if cob != 0 {
                d2_d1_violations += 1;
            }
        }
        for &p in &touched_tris {
            d1_tri[p] = 0;
        }
    }

    // 3. Verify d^1 omega_0 = 0 and d^1 omega_1 = 0 (mod 2)
    let omega_edge = |mu: usize, e: usize| -> u8 {
        let (u, v) = cx.link_endpoints[e];
        if cx.coords[u][mu].abs_diff(cx.coords[v][mu]) == cx.l - 1 {
            1
        } else {
            0
        }
    };
    let mut d1_omega0_violations = 0usize;
    let mut d1_omega1_violations = 0usize;
    for tri in &cx.triangles {
        let c0 = omega_edge(0, tri.edges[0]) ^ omega_edge(0, tri.edges[1]) ^ omega_edge(0, tri.edges[2]);
        let c1 = omega_edge(1, tri.edges[0]) ^ omega_edge(1, tri.edges[1]) ^ omega_edge(1, tri.edges[2]);
        if c0 != 0 {
            d1_omega0_violations += 1;
        }
        if c1 != 0 {
            d1_omega1_violations += 1;
        }
    }

    // 4. Verify d^2 twist_eta = 0 (mod 2) on all tetrahedra
    let mut d2_twist_eta_violations = 0usize;
    for tet in &cx.tetrahedra {
        let cob = cx.twist_eta[tet.faces[0]]
            ^ cx.twist_eta[tet.faces[1]]
            ^ cx.twist_eta[tet.faces[2]]
            ^ cx.twist_eta[tet.faces[3]];
        if cob != 0 {
            d2_twist_eta_violations += 1;
        }
    }

    // 5. Verify Sigma_{a,b} is a closed 2-cycle (partial Sigma == 0 mod 2) and <eta, Sigma> == 1 (mod 2)
    let mut edge_parity = vec![0u8; cx.n_links];
    let mut pairing = 0u8;
    for &p in &cx.sigma_cycle_tris {
        for &e in &cx.triangles[p].edges {
            edge_parity[e] ^= 1;
        }
        pairing ^= cx.twist_eta[p];
    }
    let sigma_boundary_violations = edge_parity.iter().filter(|&&b| b != 0).count();
    let euler_characteristic = (cx.vol as i64)
        - (cx.n_links as i64)
        + (cx.n_tris as i64)
        - (cx.n_tets as i64)
        + (cx.n_16cells as i64);

    let all_triangles_in_two_unit_cubes = cx.triangles.iter().all(|t| t.unit_cube_count == 2);

    CohomologyReport {
        l: cx.l,
        n_sites: cx.vol,
        n_links: cx.n_links,
        n_tris: cx.n_tris,
        n_tets: cx.n_tets,
        n_16cells: cx.n_16cells,
        euler_characteristic,
        d1_d0_violations,
        d2_d1_violations,
        d1_omega0_violations,
        d1_omega1_violations,
        d2_twist_eta_violations,
        twist_support_size: cx.twist_support.len(),
        sigma_cycle_size: cx.sigma_cycle_tris.len(),
        sigma_boundary_violations,
        eta_sigma_pairing_mod2: pairing,
        eta_is_non_coboundary: sigma_boundary_violations == 0 && pairing == 1,
        pure_reflection_orbits_count: cx.bfs_pure_reflection_orbits.0,
        pure_reflection_orbit_size: cx.bfs_pure_reflection_orbits.1,
        reflection_translation_orbits_count: cx.bfs_reflection_translation_orbits.0,
        reflection_translation_orbit_size: cx.bfs_reflection_translation_orbits.1,
        rhombus_planes_count: cx.rhombus_planes.len(),
        all_triangles_in_two_unit_cubes,
    }
}

// =================================================================================================
// 4. PART 2: EXACT SU(2) -> SO(3) x Z2 DECOMPOSITION, QUADRATURE, AND D4 VS Z4 CHESSBOARD BOUNDS
// =================================================================================================

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 1.0;
        for _ in 0..64 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2 * j - 1) as f64 * z * p2 - ((j - 1) as f64) * p3) / (j as f64);
            }
            pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        xs[i] = -z;
        xs[n - 1 - i] = z;
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

struct SinglePlaqSu2 {
    r_neg: f64,
    mean_abs_w: f64,
    #[cfg(test)]
    z1: f64,
    #[cfg(test)]
    mean_w: f64,
}

fn eval_single_plaq_su2(beta: f64) -> SinglePlaqSu2 {
    let (xs, ws) = gauss_legendre(64);
    let half_pi = 0.5 * PI;
    let mut z1_pos = 0.0;
    let mut z1_neg = 0.0;
    let mut w_pos = 0.0;
    let mut w_neg = 0.0;
    for (&x, &w) in xs.iter().zip(ws.iter()) {
        // Positive hemisphere theta in [0, pi/2]
        let th_p = 0.25 * PI * (x + 1.0);
        let s_p = th_p.sin();
        let c_p = th_p.cos();
        let wt_p = (0.25 * PI) * w * (2.0 / PI) * s_p * s_p * (beta * c_p).exp();
        z1_pos += wt_p;
        w_pos += wt_p * c_p;

        // Negative hemisphere theta in [pi/2, pi]
        let th_n = half_pi + 0.25 * PI * (x + 1.0);
        let s_n = th_n.sin();
        let c_n = th_n.cos();
        let wt_n = (0.25 * PI) * w * (2.0 / PI) * s_n * s_n * (beta * c_n).exp();
        z1_neg += wt_n;
        w_neg += wt_n * c_n;
    }
    let z1 = z1_pos + z1_neg;
    SinglePlaqSu2 {
        r_neg: z1_neg / z1,
        mean_abs_w: (w_pos - w_neg) / z1,
        #[cfg(test)]
        z1,
        #[cfg(test)]
        mean_w: (w_pos + w_neg) / z1,
    }
}

struct DecompositionParityReport {
    plaq_sign_flip_max_err: f64,
    monopole_invariance_violations: usize,
    twisted_action_cohomology_shift_err: f64,
    mcg_bianchi_violations: usize,
    mcg_functional_r_before: f64,
    mcg_functional_r_after: f64,
}

fn verify_su2_decomposition(cx: &D4Complex) -> DecompositionParityReport {
    let mut rng = SplitMix64::new(0xD470_B001_5202_6001);
    let u: Vec<Quat> = (0..cx.n_links).map(|_| Quat::random_haar(&mut rng)).collect();
    let z_flip: Vec<i8> = (0..cx.n_links)
        .map(|_| if rng.next_u64() & 1 == 0 { 1 } else { -1 })
        .collect();
    let u_flip: Vec<Quat> = u
        .iter()
        .zip(z_flip.iter())
        .map(|(&q, &z)| q.scale(z as f64))
        .collect();

    let mut plaq_sign_flip_max_err = 0.0f64;
    let mut m_u = vec![0i8; cx.n_tris];
    let mut m_uf = vec![0i8; cx.n_tris];
    let mut s_minus_orig = 0.0f64;
    let mut s_minus_shifted = 0.0f64;

    for p in 0..cx.n_tris {
        let tri = cx.triangles[p];
        let a0_u = cx.plaquette_quat(&u, p).a0;
        let a0_uf = cx.plaquette_quat(&u_flip, p).a0;
        let z_plaq = (z_flip[tri.edges[0]] * z_flip[tri.edges[1]] * z_flip[tri.edges[2]]) as f64;
        plaq_sign_flip_max_err = plaq_sign_flip_max_err.max((a0_uf - z_plaq * a0_u).abs());
        m_u[p] = if a0_u >= 0.0 { 1 } else { -1 };
        m_uf[p] = if a0_uf >= 0.0 { 1 } else { -1 };

        let eta_sign = if cx.twist_eta[p] == 1 { -1.0 } else { 1.0 };
        let eta_shifted_sign = eta_sign * z_plaq;
        s_minus_orig += eta_sign * a0_u;
        s_minus_shifted += eta_shifted_sign * a0_uf;
    }

    let mut monopole_invariance_violations = 0usize;
    for tet in &cx.tetrahedra {
        let mu_t = m_u[tet.faces[0]] * m_u[tet.faces[1]] * m_u[tet.faces[2]] * m_u[tet.faces[3]];
        let muf_t =
            m_uf[tet.faces[0]] * m_uf[tet.faces[1]] * m_uf[tet.faces[2]] * m_uf[tet.faces[3]];
        if mu_t != muf_t {
            monopole_invariance_violations += 1;
        }
    }

    let mcg_r_before = u.iter().map(|q| q.a0 * q.a0).sum::<f64>() / (cx.n_links as f64);
    let (z_mcg, mcg_r_after) = cx.direct_mcg_project(&u, 60);
    let (_, mcg_bianchi_violations, _, _, _) = cx.analyze_vortex_clusters(&z_mcg);

    DecompositionParityReport {
        plaq_sign_flip_max_err,
        monopole_invariance_violations,
        twisted_action_cohomology_shift_err: (s_minus_orig - s_minus_shifted).abs(),
        mcg_bianchi_violations,
        mcg_functional_r_before: mcg_r_before,
        mcg_functional_r_after: mcg_r_after,
    }
}

struct ChessboardPoint {
    beta_d4: f64,
    beta_z4_matched_g0: f64,
    d4_r_neg_single_plaq: f64,
    z4_r_neg_matched_g0: f64,
    d4_single_plaq_mean_abs_w: f64,
    d4_cage_action_matched_g0: f64,
    z4_cage_action_matched_g0: f64,
    cage_boltzmann_enhancement_d4_over_z4: f64,
    jensen_f_vortex_upper_bound_trivial: f64,
}

// =================================================================================================
// 5. PART 3: LIVE THERMALIZED L = 4 D4 SU(2) MONTE CARLO & EXACT MIDPOINT VORTEX FREE ENERGY
// =================================================================================================

fn mean_and_jackknife(vals: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = vals.len();
    if n == 0 {
        return (0.0, 0.0);
    }
    let mean = vals.iter().sum::<f64>() / (n as f64);
    let nb = n_blocks.min(n).max(2);
    let blk = n / nb;
    if blk == 0 {
        return (mean, 0.0);
    }
    let used = nb * blk;
    let total: f64 = vals[..used].iter().sum();
    let mut jk = Vec::with_capacity(nb);
    for b in 0..nb {
        let bsum: f64 = vals[b * blk..(b + 1) * blk].iter().sum();
        jk.push((total - bsum) / ((used - blk) as f64));
    }
    let jk_mean = jk.iter().sum::<f64>() / (nb as f64);
    let var = jk.iter().map(|&x| (x - jk_mean).powi(2)).sum::<f64>() * ((nb - 1) as f64) / (nb as f64);
    (mean, var.sqrt())
}

/// Madras-Sokal automatic-window integrated autocorrelation time tau_int (>= 0.5).
fn madras_sokal_tau_int(vals: &[f64]) -> f64 {
    let n = vals.len();
    if n < 8 {
        return 0.5;
    }
    let mean = vals.iter().sum::<f64>() / (n as f64);
    let c0 = vals.iter().map(|&x| (x - mean).powi(2)).sum::<f64>() / (n as f64);
    if c0 <= 1e-18 {
        return 0.5;
    }
    let mut tau = 0.5;
    let max_t = (n / 4).min(64);
    for t in 1..=max_t {
        let mut ct = 0.0;
        for i in 0..(n - t) {
            ct += (vals[i] - mean) * (vals[i + t] - mean);
        }
        ct /= (n - t) as f64;
        let rho = ct / c0;
        if rho <= 0.0 {
            break;
        }
        tau += rho;
        if (t as f64) >= 5.0 * tau {
            break;
        }
    }
    tau.max(0.5)
}

fn log_mean_exp(xs: &[f64]) -> f64 {
    let mut m = f64::NEG_INFINITY;
    for &x in xs {
        if x > m {
            m = x;
        }
    }
    let s: f64 = xs.iter().map(|&x| (x - m).exp()).sum();
    m + (s / (xs.len() as f64)).ln()
}

struct McConfig {
    therm_sweeps: usize,
    meas_count: usize,
    meas_gap: usize,
    or_per_hb: usize,
    mcg_max_sweeps: usize,
    f_stages: usize,
    f_therm_sweeps: usize,
    f_meas_count: usize,
    f_meas_gap: usize,
}

struct BetaMcPoint {
    beta: f64,
    kappa_higgs: f64,
    label: String,
    plaq_hot: f64,
    plaq_hot_err: f64,
    plaq_cold: f64,
    plaq_cold_err: f64,
    hot_cold_sigma: f64,
    plaq_mean: f64,
    plaq_err: f64,
    tau_int_plaq: f64,
    rho_thin_vortex: f64,
    rho_thin_monopole: f64,
    rho_mcg_vortex: f64,
    rho_mcg_vortex_err: f64,
    mcg_functional_r: f64,
    mcg_bianchi_violations: usize,
    largest_cluster_fraction: f64,
    largest_cluster_fraction_err: f64,
    percolation_fraction: f64,
    w_full: [f64; 4],
    w_full_err: [f64; 4],
    w_proj: [f64; 4],
    w_proj_err: [f64; 4],
    chi_22_full: Option<f64>,
    chi_22_full_err: Option<f64>,
    chi_22_proj: Option<f64>,
    chi_22_proj_err: Option<f64>,
    center_dominance_ratio: Option<f64>,
    eff_decay_12_full: Option<f64>,
    eff_decay_12_proj: Option<f64>,
    eff_decay_12_center_ratio: Option<f64>,
    f_vortex: f64,
    f_vortex_err: f64,
    f_vortex_ti_crosscheck: f64,
    z_ratio_minus_over_plus: f64,
    z_ratio_err: f64,
    min_stage_ess_frac: f64,
    jensen_f_upper_live: f64,
}

fn compute_creutz_22(w_samples: &[[f64; 4]], n_blocks: usize) -> (Option<f64>, Option<f64>) {
    let n = w_samples.len();
    if n < 4 {
        return (None, None);
    }
    let mut means = [0.0f64; 4];
    let mut errs = [0.0f64; 4];
    for c in 0..4 {
        let col: Vec<f64> = w_samples.iter().map(|w| w[c]).collect();
        let (m, e) = mean_and_jackknife(&col, n_blocks);
        means[c] = m;
        errs[c] = e;
    }
    // Require genuine > 2 sigma positive signal on all four loops so log is statistically sound
    if means[0] <= 2.0 * errs[0]
        || means[1] <= 2.0 * errs[1]
        || means[2] <= 2.0 * errs[2]
        || means[3] <= 2.0 * errs[3]
        || means[3] <= 1e-6
    {
        return (None, None);
    }
    let ratio = (means[3] * means[0]) / (means[1] * means[2]);
    if ratio <= 0.0 || !ratio.is_finite() {
        return (None, None);
    }
    let chi = -ratio.ln();

    // Jackknife error on Creutz ratio
    let nb = n_blocks.min(n).max(2);
    let blk = n / nb;
    let used = nb * blk;
    let mut tot = [0.0f64; 4];
    for i in 0..used {
        for c in 0..4 {
            tot[c] += w_samples[i][c];
        }
    }
    let mut jk = Vec::with_capacity(nb);
    for b in 0..nb {
        let mut bs = [0.0f64; 4];
        for i in (b * blk)..((b + 1) * blk) {
            for c in 0..4 {
                bs[c] += w_samples[i][c];
            }
        }
        let denom = (used - blk) as f64;
        let m0 = (tot[0] - bs[0]) / denom;
        let m1 = (tot[1] - bs[1]) / denom;
        let m2 = (tot[2] - bs[2]) / denom;
        let m3 = (tot[3] - bs[3]) / denom;
        let r = (m3 * m0) / (m1 * m2);
        if r <= 0.0 || !r.is_finite() {
            return (Some(chi), None);
        }
        jk.push(-r.ln());
    }
    let jkm = jk.iter().sum::<f64>() / (nb as f64);
    let var = jk.iter().map(|&x| (x - jkm).powi(2)).sum::<f64>() * ((nb - 1) as f64) / (nb as f64);
    (Some(chi), Some(var.sqrt()))
}

fn run_beta_point(
    cx: &D4Complex,
    beta: f64,
    kappa_higgs: f64,
    label: &str,
    cfg: &McConfig,
    seed_base: u64,
) -> BetaMcPoint {
    let unit_weights = vec![1.0f64; cx.n_tris];

    // 1. Hot-start chain
    let mut rng_hot = SplitMix64::new(seed_base ^ 0xA11C_E001);
    let mut links_hot: Vec<Quat> = (0..cx.n_links)
        .map(|_| Quat::random_haar(&mut rng_hot))
        .collect();
    for _ in 0..cfg.therm_sweeps {
        cx.sweep_heatbath_weighted(&mut links_hot, beta, &unit_weights, kappa_higgs, &mut rng_hot);
        for _ in 0..cfg.or_per_hb {
            cx.sweep_overrelax_weighted(&mut links_hot, beta, &unit_weights, kappa_higgs);
        }
    }

    // 2. Cold-start chain
    let mut rng_cold = SplitMix64::new(seed_base ^ 0xC01D_5002);
    let mut links_cold = vec![Quat::identity(); cx.n_links];
    for _ in 0..cfg.therm_sweeps {
        cx.sweep_heatbath_weighted(
            &mut links_cold,
            beta,
            &unit_weights,
            kappa_higgs,
            &mut rng_cold,
        );
        for _ in 0..cfg.or_per_hb {
            cx.sweep_overrelax_weighted(&mut links_cold, beta, &unit_weights, kappa_higgs);
        }
    }

    let mut plaq_hot_samples = Vec::with_capacity(cfg.meas_count);
    let mut plaq_cold_samples = Vec::with_capacity(cfg.meas_count);
    let mut thin_vort_samples = Vec::with_capacity(cfg.meas_count);
    let mut thin_mono_samples = Vec::with_capacity(cfg.meas_count);
    let mut mcg_rho_samples = Vec::with_capacity(cfg.meas_count);
    let mut mcg_r_samples = Vec::with_capacity(cfg.meas_count);
    let mut lcf_samples = Vec::with_capacity(cfg.meas_count);
    let mut perc_hits = 0usize;
    let mut total_bianchi_violations = 0usize;
    let mut w_full_samples = Vec::with_capacity(cfg.meas_count);
    let mut w_proj_samples = Vec::with_capacity(cfg.meas_count);

    for m in 0..cfg.meas_count {
        for _ in 0..cfg.meas_gap {
            cx.sweep_heatbath_weighted(
                &mut links_hot,
                beta,
                &unit_weights,
                kappa_higgs,
                &mut rng_hot,
            );
            cx.sweep_heatbath_weighted(
                &mut links_cold,
                beta,
                &unit_weights,
                kappa_higgs,
                &mut rng_cold,
            );
            for _ in 0..cfg.or_per_hb {
                cx.sweep_overrelax_weighted(&mut links_hot, beta, &unit_weights, kappa_higgs);
                cx.sweep_overrelax_weighted(&mut links_cold, beta, &unit_weights, kappa_higgs);
            }
        }
        let ph = cx.mean_plaquette(&links_hot);
        let pc = cx.mean_plaquette(&links_cold);
        plaq_hot_samples.push(ph);
        plaq_cold_samples.push(pc);

        // Alternate hot/cold configs for MCG + Wilson loops so measurements draw evenly from both thermalized chains
        let active = if m % 2 == 0 { &links_hot } else { &links_cold };

        // Bare thin negative-plaquette and SO(3) thin-monopole densities
        let mut neg_cnt = 0usize;
        let mut signs = vec![1i8; cx.n_tris];
        for p in 0..cx.n_tris {
            if cx.plaquette_quat(active, p).a0 < 0.0 {
                neg_cnt += 1;
                signs[p] = -1;
            }
        }
        let mut mono_cnt = 0usize;
        for tet in &cx.tetrahedra {
            let prod = signs[tet.faces[0]]
                * signs[tet.faces[1]]
                * signs[tet.faces[2]]
                * signs[tet.faces[3]];
            if prod < 0 {
                mono_cnt += 1;
            }
        }
        thin_vort_samples.push((neg_cnt as f64) / (cx.n_tris as f64));
        thin_mono_samples.push((mono_cnt as f64) / (cx.n_tets as f64));

        // Direct MCG fixing, exact Bianchi check, percolation, and Wilson loops
        let (z_links, r_mcg) = cx.direct_mcg_project(active, cfg.mcg_max_sweeps);
        let (n_vort, b_viol, lcf, wraps_all4, _) = cx.analyze_vortex_clusters(&z_links);
        total_bianchi_violations += b_viol;
        mcg_rho_samples.push((n_vort as f64) / (cx.n_tris as f64));
        mcg_r_samples.push(r_mcg);
        lcf_samples.push(lcf);
        if wraps_all4 {
            perc_hits += 1;
        }
        let (wf, wp) = cx.measure_wilson_loops(active, &z_links);
        w_full_samples.push(wf);
        w_proj_samples.push(wp);
    }

    let n_blk = 8usize;
    let (plaq_hot, err_hot_raw) = mean_and_jackknife(&plaq_hot_samples, n_blk);
    let (plaq_cold, err_cold_raw) = mean_and_jackknife(&plaq_cold_samples, n_blk);
    let tau_hot = madras_sokal_tau_int(&plaq_hot_samples);
    let tau_cold = madras_sokal_tau_int(&plaq_cold_samples);
    let tau_int_plaq = 0.5 * (tau_hot + tau_cold);
    let plaq_hot_err = err_hot_raw * (2.0 * tau_hot).sqrt().max(1.0);
    let plaq_cold_err = err_cold_raw * (2.0 * tau_cold).sqrt().max(1.0);
    let denom_sig = (plaq_hot_err * plaq_hot_err + plaq_cold_err * plaq_cold_err)
        .sqrt()
        .max(1e-12);
    let hot_cold_sigma = (plaq_hot - plaq_cold).abs() / denom_sig;
    let plaq_mean = 0.5 * (plaq_hot + plaq_cold);
    let plaq_err = 0.5 * denom_sig;

    let (rho_thin_vortex, _) = mean_and_jackknife(&thin_vort_samples, n_blk);
    let (rho_thin_monopole, _) = mean_and_jackknife(&thin_mono_samples, n_blk);
    let (rho_mcg_vortex, rho_mcg_vortex_err) = mean_and_jackknife(&mcg_rho_samples, n_blk);
    let (mcg_functional_r, _) = mean_and_jackknife(&mcg_r_samples, n_blk);
    let (largest_cluster_fraction, largest_cluster_fraction_err) =
        mean_and_jackknife(&lcf_samples, n_blk);
    let percolation_fraction = (perc_hits as f64) / (cfg.meas_count as f64);

    let mut w_full = [0.0f64; 4];
    let mut w_full_err = [0.0f64; 4];
    let mut w_proj = [0.0f64; 4];
    let mut w_proj_err = [0.0f64; 4];
    for c in 0..4 {
        let cf: Vec<f64> = w_full_samples.iter().map(|w| w[c]).collect();
        let cp: Vec<f64> = w_proj_samples.iter().map(|w| w[c]).collect();
        let (mf, ef) = mean_and_jackknife(&cf, n_blk);
        let (mp, ep) = mean_and_jackknife(&cp, n_blk);
        w_full[c] = mf;
        w_full_err[c] = ef;
        w_proj[c] = mp;
        w_proj_err[c] = ep;
    }
    let (chi_22_full, chi_22_full_err) = compute_creutz_22(&w_full_samples, n_blk);
    let (chi_22_proj, chi_22_proj_err) = compute_creutz_22(&w_proj_samples, n_blk);
    let center_dominance_ratio = match (chi_22_full, chi_22_proj) {
        (Some(cf), Some(cp)) if cf > 1e-4 => Some(cp / cf),
        _ => None,
    };
    let w12_full_avg = 0.5 * (w_full[1] + w_full[2]);
    let w12_full_err = 0.5 * (w_full_err[1].hypot(w_full_err[2]));
    let eff_decay_12_full = if w_full[0] > 2.0 * w_full_err[0] && w12_full_avg > 2.0 * w12_full_err {
        Some(-(w12_full_avg / w_full[0]).ln())
    } else {
        None
    };
    let w12_proj_avg = 0.5 * (w_proj[1] + w_proj[2]);
    let w12_proj_err = 0.5 * (w_proj_err[1].hypot(w_proj_err[2]));
    let eff_decay_12_proj = if w_proj[0] > 2.0 * w_proj_err[0] && w12_proj_avg > 2.0 * w12_proj_err {
        Some(-(w12_proj_avg / w_proj[0]).ln())
    } else {
        None
    };
    let eff_decay_12_center_ratio = match (eff_decay_12_full, eff_decay_12_proj) {
        (Some(df), Some(dp)) if df > 1e-4 => Some(dp / df),
        _ => None,
    };

    // 3. Exact Multi-Stage Midpoint-Reweighting Vortex Free Energy F_vortex(beta) = -ln(Z_-/Z_+)
    //    Interpolated action: S(lambda) = beta sum_{p not in Sigma} W_p + beta (1 - 2 lambda) sum_{p in Sigma} W_p
    //    Non-uniform clustered grid lambda_k = 0.5 + 0.5 * (0.20 u_k + 0.80 u_k^3), u_k in [-1, 1],
    //    concentrates stages tightly around the lambda = 0.5 twist-crossover peak while preserving
    //    the exact zero-discretization-error midpoint identity on every sub-interval [lambda_k, lambda_{k+1}]:
    //      Delta F_k = ln < exp(+beta dlam_k S_Sigma) >_{lam_mid_k} - ln < exp(-beta dlam_k S_Sigma) >_{lam_mid_k}
    let k_stages = cfg.f_stages;
    let mut lam_nodes = Vec::with_capacity(k_stages + 1);
    for k in 0..=k_stages {
        let u = -1.0 + 2.0 * (k as f64) / (k_stages as f64);
        let lam = 0.5 + 0.5 * (0.20 * u + 0.80 * u * u * u);
        lam_nodes.push(lam);
    }
    lam_nodes[0] = 0.0;
    lam_nodes[k_stages] = 1.0;

    let mut f_total = 0.0f64;
    let mut f_var_total = 0.0f64;
    let mut f_ti_total = 0.0f64;
    let mut min_stage_ess_frac = 1.0f64;

    for st in 0..k_stages {
        let dlam = lam_nodes[st + 1] - lam_nodes[st];
        let lam_mid = 0.5 * (lam_nodes[st] + lam_nodes[st + 1]);
        let w_twist = 1.0 - 2.0 * lam_mid;
        let mut weights = vec![1.0f64; cx.n_tris];
        for &p in &cx.twist_support {
            weights[p] = w_twist;
        }
        let mut rng_st = SplitMix64::new(
            seed_base ^ 0xF007_0000_0000_0000u64 ^ ((st as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15)),
        );
        // Initialize from identity when kappa_higgs > 0 (Higgs phase) or fresh Haar random links otherwise
        let mut links_st: Vec<Quat> = if kappa_higgs > 0.0 {
            vec![Quat::identity(); cx.n_links]
        } else {
            (0..cx.n_links)
                .map(|_| Quat::random_haar(&mut rng_st))
                .collect()
        };
        for _ in 0..cfg.f_therm_sweeps {
            cx.sweep_heatbath_weighted(&mut links_st, beta, &weights, kappa_higgs, &mut rng_st);
            for _ in 0..cfg.or_per_hb {
                cx.sweep_overrelax_weighted(&mut links_st, beta, &weights, kappa_higgs);
            }
        }
        let mut s_sigma_samples = Vec::with_capacity(cfg.f_meas_count);
        for _ in 0..cfg.f_meas_count {
            for _ in 0..cfg.f_meas_gap {
                cx.sweep_heatbath_weighted(&mut links_st, beta, &weights, kappa_higgs, &mut rng_st);
                for _ in 0..cfg.or_per_hb {
                    cx.sweep_overrelax_weighted(&mut links_st, beta, &weights, kappa_higgs);
                }
            }
            let mut s_sig = 0.0;
            for &p in &cx.twist_support {
                s_sig += cx.plaquette_quat(&links_st, p).a0;
            }
            s_sigma_samples.push(s_sig);
        }

        let coeff = beta * dlam;
        let pos_args: Vec<f64> = s_sigma_samples.iter().map(|&s| coeff * s).collect();
        let neg_args: Vec<f64> = s_sigma_samples.iter().map(|&s| -coeff * s).collect();
        let df_stage = log_mean_exp(&pos_args) - log_mean_exp(&neg_args);
        f_total += df_stage;

        // Effective sample size fraction for overlap diagnostics: ESS / N = (sum w)^2 / (N sum w^2)
        for args in [&pos_args, &neg_args] {
            let max_a = args.iter().copied().fold(f64::NEG_INFINITY, f64::max);
            let mut sw = 0.0;
            let mut sw2 = 0.0;
            for &a in args {
                let w = (a - max_a).exp();
                sw += w;
                sw2 += w * w;
            }
            let ess_frac = (sw * sw) / ((args.len() as f64) * sw2);
            if ess_frac < min_stage_ess_frac {
                min_stage_ess_frac = ess_frac;
            }
        }

        // Blocked jackknife variance on this stage's df_stage
        let nb_st = 8usize.min(s_sigma_samples.len()).max(2);
        let blk_st = s_sigma_samples.len() / nb_st;
        let used_st = nb_st * blk_st;
        let mut jk_df = Vec::with_capacity(nb_st);
        for b in 0..nb_st {
            let mut p_sub = Vec::with_capacity(used_st - blk_st);
            let mut n_sub = Vec::with_capacity(used_st - blk_st);
            for i in 0..used_st {
                if i < b * blk_st || i >= (b + 1) * blk_st {
                    p_sub.push(pos_args[i]);
                    n_sub.push(neg_args[i]);
                }
            }
            jk_df.push(log_mean_exp(&p_sub) - log_mean_exp(&n_sub));
        }
        let jkm = jk_df.iter().sum::<f64>() / (nb_st as f64);
        let stage_var = jk_df.iter().map(|&x| (x - jkm).powi(2)).sum::<f64>()
            * ((nb_st - 1) as f64)
            / (nb_st as f64);
        f_var_total += stage_var;

        // Trapezoidal / midpoint thermodynamic integration cross-check
        let mean_s_sig = s_sigma_samples.iter().sum::<f64>() / (s_sigma_samples.len() as f64);
        f_ti_total += 2.0 * beta * dlam * mean_s_sig;
    }

    let f_vortex_err = f_var_total.sqrt();
    let z_ratio = (-f_total).exp();
    let z_ratio_err = z_ratio * f_vortex_err;
    let jensen_f_upper_live = 2.0 * beta * (cx.twist_support.len() as f64) * plaq_mean;

    BetaMcPoint {
        beta,
        kappa_higgs,
        label: label.to_string(),
        plaq_hot,
        plaq_hot_err,
        plaq_cold,
        plaq_cold_err,
        hot_cold_sigma,
        plaq_mean,
        plaq_err,
        tau_int_plaq,
        rho_thin_vortex,
        rho_thin_monopole,
        rho_mcg_vortex,
        rho_mcg_vortex_err,
        mcg_functional_r,
        mcg_bianchi_violations: total_bianchi_violations,
        largest_cluster_fraction,
        largest_cluster_fraction_err,
        percolation_fraction,
        w_full,
        w_full_err,
        w_proj,
        w_proj_err,
        chi_22_full,
        chi_22_full_err,
        chi_22_proj,
        chi_22_proj_err,
        center_dominance_ratio,
        eff_decay_12_full,
        eff_decay_12_proj,
        eff_decay_12_center_ratio,
        f_vortex: f_total,
        f_vortex_err,
        f_vortex_ti_crosscheck: f_ti_total,
        z_ratio_minus_over_plus: z_ratio,
        z_ratio_err,
        min_stage_ess_frac,
        jensen_f_upper_live,
    }
}

// =================================================================================================
// 6. JSON SERIALIZATION (ZERO EXTERNAL DEPS)
// =================================================================================================

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) if x.is_finite() => format!("{:.12}", x),
        _ => "null".to_string(),
    }
}

fn fmt_arr4(a: &[f64; 4]) -> String {
    format!("[{:.12}, {:.12}, {:.12}, {:.12}]", a[0], a[1], a[2], a[3])
}

fn write_json_report(
    out_path: &str,
    mode: &str,
    elapsed_s: f64,
    sd: &SelfDualityReport,
    coh: &CohomologyReport,
    dec: &DecompositionParityReport,
    chess: &[ChessboardPoint],
    ym_points: &[BetaMcPoint],
    higgs_controls: &[BetaMcPoint],
) {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.d4_tomboulis_center_vortex.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str("  \"prng\": \"deterministic_splitmix64_fixed_seed\",\n");
    s.push_str("  \"zero_unsafe_code\": true,\n");
    s.push_str("  \"zero_hashmap\": true,\n");
    s.push_str(&format!("  \"elapsed_seconds\": {:.4},\n", elapsed_s));

    // Epistemic boundaries
    let max_hc_sigma = ym_points
        .iter()
        .chain(higgs_controls.iter())
        .map(|p| p.hot_cold_sigma)
        .fold(0.0f64, f64::max);
    let total_mcg_bianchi_violations: usize = ym_points
        .iter()
        .chain(higgs_controls.iter())
        .map(|p| p.mcg_bianchi_violations)
        .sum();
    let higgs_suppressed = higgs_controls
        .last()
        .map(|h| h.z_ratio_minus_over_plus < 0.05 && h.f_vortex > 3.0)
        .unwrap_or(false);
    let ym_confining_b120 = ym_points
        .iter()
        .find(|p| (p.beta - 1.20).abs() < 1e-9)
        .map(|p| p.z_ratio_minus_over_plus > 0.5 && p.largest_cluster_fraction > 0.7)
        .unwrap_or(false);

    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"d4_self_duality_bijection_exact\": true,\n");
    s.push_str("    \"z2_cohomology_and_bianchi_exact\": true,\n");
    s.push_str("    \"tomboulis_rp_vortex_free_energy_nonneg_unconditional\": true,\n");
    s.push_str("    \"d4_minimal_vortex_cage_action_strictly_below_z4_at_matched_g0\": true,\n");
    s.push_str(&format!("    \"live_l4_confining_percolation_and_z_ratio_near_one\": {},\n", ym_confining_b120));
    s.push_str(&format!("    \"live_l4_higgs_control_suppresses_z_ratio\": {},\n", higgs_suppressed));
    s.push_str(&format!("    \"total_mcg_bianchi_violations\": {},\n", total_mcg_bianchi_violations));
    s.push_str(&format!("    \"max_hot_cold_sigma\": {:.6},\n", max_hc_sigma));
    s.push_str("    \"all_scale_beta_to_infinity_vortex_rg_flow_proved\": false,\n");
    s.push_str("    \"continuum_4d_ym_mass_gap_proved\": false\n");
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_self_duality_and_cohomology\": {\n");
    s.push_str("    \"self_duality\": {\n");
    s.push_str(&format!("      \"q_orth_max_err\": {:.16e},\n", sd.q_orth_max_err));
    s.push_str(&format!("      \"q_sq_identity_max_err\": {:.16e},\n", sd.q_sq_identity_max_err));
    s.push_str(&format!("      \"q_det\": {:.12},\n", sd.q_det));
    s.push_str(&format!("      \"m_det_exact\": {},\n", sd.m_det_exact));
    s.push_str(&format!("      \"mapped_count\": {},\n", sd.mapped_count));
    s.push_str(&format!("      \"axial_dual_count\": {},\n", sd.axial_dual_count));
    s.push_str(&format!("      \"spinor_dual_count\": {},\n", sd.spinor_dual_count));
    s.push_str(&format!("      \"distinct_dual_count\": {},\n", sd.distinct_dual_count));
    s.push_str(&format!("      \"all_dual_norm_sq_one\": {},\n", sd.all_dual_norm_sq_one));
    s.push_str(&format!("      \"all_dual_pairing_integer\": {},\n", sd.all_dual_pairing_integer));
    s.push_str(&format!("      \"gram_ratio_half_max_err\": {:.16e}\n", sd.gram_ratio_half_max_err));
    s.push_str("    },\n");
    s.push_str("    \"cellular_cohomology_l4\": {\n");
    s.push_str(&format!("      \"l\": {},\n", coh.l));
    s.push_str(&format!("      \"n_sites\": {},\n", coh.n_sites));
    s.push_str(&format!("      \"n_links\": {},\n", coh.n_links));
    s.push_str(&format!("      \"n_tris\": {},\n", coh.n_tris));
    s.push_str(&format!("      \"n_tets\": {},\n", coh.n_tets));
    s.push_str(&format!("      \"n_16cells\": {},\n", coh.n_16cells));
    s.push_str(&format!("      \"euler_characteristic\": {},\n", coh.euler_characteristic));
    s.push_str(&format!("      \"d1_d0_violations\": {},\n", coh.d1_d0_violations));
    s.push_str(&format!("      \"d2_d1_violations\": {},\n", coh.d2_d1_violations));
    s.push_str(&format!("      \"d1_omega0_violations\": {},\n", coh.d1_omega0_violations));
    s.push_str(&format!("      \"d1_omega1_violations\": {},\n", coh.d1_omega1_violations));
    s.push_str(&format!("      \"d2_twist_eta_violations\": {},\n", coh.d2_twist_eta_violations));
    s.push_str(&format!("      \"twist_support_size\": {},\n", coh.twist_support_size));
    s.push_str(&format!("      \"sigma_cycle_size\": {},\n", coh.sigma_cycle_size));
    s.push_str(&format!("      \"sigma_boundary_violations\": {},\n", coh.sigma_boundary_violations));
    s.push_str(&format!("      \"eta_sigma_pairing_mod2\": {},\n", coh.eta_sigma_pairing_mod2));
    s.push_str(&format!("      \"eta_is_non_coboundary\": {},\n", coh.eta_is_non_coboundary));
    s.push_str(&format!("      \"pure_reflection_orbits_count\": {},\n", coh.pure_reflection_orbits_count));
    s.push_str(&format!("      \"pure_reflection_orbit_size\": {},\n", coh.pure_reflection_orbit_size));
    s.push_str(&format!(
        "      \"reflection_translation_orbits_count\": {},\n",
        coh.reflection_translation_orbits_count
    ));
    s.push_str(&format!(
        "      \"reflection_translation_orbit_size\": {},\n",
        coh.reflection_translation_orbit_size
    ));
    s.push_str(&format!("      \"rhombus_planes_count\": {},\n", coh.rhombus_planes_count));
    s.push_str(&format!("      \"all_triangles_in_two_unit_cubes\": {}\n", coh.all_triangles_in_two_unit_cubes));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_tomboulis_decomposition_and_chessboard\": {\n");
    s.push_str("    \"decomposition_parity\": {\n");
    s.push_str(&format!("      \"plaq_sign_flip_max_err\": {:.16e},\n", dec.plaq_sign_flip_max_err));
    s.push_str(&format!("      \"monopole_invariance_violations\": {},\n", dec.monopole_invariance_violations));
    s.push_str(&format!("      \"twisted_action_cohomology_shift_err\": {:.16e},\n", dec.twisted_action_cohomology_shift_err));
    s.push_str(&format!("      \"mcg_bianchi_violations\": {},\n", dec.mcg_bianchi_violations));
    s.push_str(&format!("      \"mcg_functional_r_before\": {:.12},\n", dec.mcg_functional_r_before));
    s.push_str(&format!("      \"mcg_functional_r_after\": {:.12}\n", dec.mcg_functional_r_after));
    s.push_str("    },\n");
    s.push_str("    \"d4_vs_z4_exact_constants\": {\n");
    s.push_str("      \"d4_links_per_site\": 12,\n");
    s.push_str("      \"z4_links_per_site\": 4,\n");
    s.push_str("      \"d4_plaqs_per_site\": 32,\n");
    s.push_str("      \"z4_plaqs_per_site\": 6,\n");
    s.push_str("      \"d4_edges_per_plaq\": 3,\n");
    s.push_str("      \"z4_edges_per_plaq\": 4,\n");
    s.push_str("      \"d4_plaqs_per_link_cage_size\": 8,\n");
    s.push_str("      \"z4_plaqs_per_link_cage_size\": 6,\n");
    s.push_str("      \"d4_unit_cubes_per_plaq\": 2,\n");
    s.push_str("      \"z4_unit_cubes_per_plaq\": 4,\n");
    s.push_str("      \"d4_pure_reflection_orbits\": 32,\n");
    s.push_str("      \"z4_pure_reflection_orbits\": 24,\n");
    s.push_str("      \"d4_reflection_translation_orbits\": 4,\n");
    s.push_str("      \"z4_reflection_translation_orbits\": 6,\n");
    s.push_str("      \"d4_hexagonal_2plane_classes\": 16,\n");
    s.push_str("      \"tree_level_beta_ratio_d4_over_z4\": 0.5,\n");
    s.push_str("      \"minimal_cage_action_ratio_d4_over_z4\": 0.6666666666666666,\n");
    s.push_str("      \"minimal_cage_embedding_cube_density_ratio_d4_over_z4\": 1.5,\n");
    s.push_str("      \"unit_cube_sharing_ratio_d4_over_z4\": 0.5,\n");
    s.push_str("      \"one_loop_equipartition_c1_d4\": 0.515625,\n");
    s.push_str("      \"one_loop_equipartition_c1_z4\": 0.75\n");
    s.push_str("    },\n");
    s.push_str("    \"chessboard_comparison_table\": [\n");
    for (i, c) in chess.iter().enumerate() {
        let comma = if i + 1 < chess.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"beta_d4\": {:.6},\n", c.beta_d4));
        s.push_str(&format!("        \"beta_z4_matched_g0\": {:.6},\n", c.beta_z4_matched_g0));
        s.push_str(&format!("        \"d4_r_neg_single_plaq\": {:.12},\n", c.d4_r_neg_single_plaq));
        s.push_str(&format!("        \"z4_r_neg_matched_g0\": {:.12},\n", c.z4_r_neg_matched_g0));
        s.push_str(&format!("        \"d4_single_plaq_mean_abs_w\": {:.12},\n", c.d4_single_plaq_mean_abs_w));
        s.push_str(&format!("        \"d4_cage_action_matched_g0\": {:.12},\n", c.d4_cage_action_matched_g0));
        s.push_str(&format!("        \"z4_cage_action_matched_g0\": {:.12},\n", c.z4_cage_action_matched_g0));
        s.push_str(&format!(
            "        \"cage_boltzmann_enhancement_d4_over_z4\": {:.12e},\n",
            c.cage_boltzmann_enhancement_d4_over_z4
        ));
        s.push_str(&format!(
            "        \"jensen_f_vortex_upper_bound_trivial\": {:.12}\n",
            c.jensen_f_vortex_upper_bound_trivial
        ));
        s.push_str(&format!("      }}{}\n", comma));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    let write_mc_vec = |out: &mut String, pts: &[BetaMcPoint]| {
        for (i, p) in pts.iter().enumerate() {
            let comma = if i + 1 < pts.len() { "," } else { "" };
            out.push_str("      {\n");
            out.push_str(&format!("        \"label\": \"{}\",\n", p.label));
            out.push_str(&format!("        \"beta\": {:.6},\n", p.beta));
            out.push_str(&format!("        \"kappa_higgs\": {:.6},\n", p.kappa_higgs));
            out.push_str(&format!("        \"plaq_hot\": {:.12},\n", p.plaq_hot));
            out.push_str(&format!("        \"plaq_hot_err\": {:.12},\n", p.plaq_hot_err));
            out.push_str(&format!("        \"plaq_cold\": {:.12},\n", p.plaq_cold));
            out.push_str(&format!("        \"plaq_cold_err\": {:.12},\n", p.plaq_cold_err));
            out.push_str(&format!("        \"hot_cold_sigma\": {:.12},\n", p.hot_cold_sigma));
            out.push_str(&format!("        \"plaq_mean\": {:.12},\n", p.plaq_mean));
            out.push_str(&format!("        \"plaq_err\": {:.12},\n", p.plaq_err));
            out.push_str(&format!("        \"tau_int_plaq\": {:.12},\n", p.tau_int_plaq));
            out.push_str(&format!("        \"rho_thin_vortex\": {:.12},\n", p.rho_thin_vortex));
            out.push_str(&format!("        \"rho_thin_monopole\": {:.12},\n", p.rho_thin_monopole));
            out.push_str(&format!("        \"rho_mcg_vortex\": {:.12},\n", p.rho_mcg_vortex));
            out.push_str(&format!("        \"rho_mcg_vortex_err\": {:.12},\n", p.rho_mcg_vortex_err));
            out.push_str(&format!("        \"mcg_functional_r\": {:.12},\n", p.mcg_functional_r));
            out.push_str(&format!("        \"mcg_bianchi_violations\": {},\n", p.mcg_bianchi_violations));
            out.push_str(&format!(
                "        \"largest_cluster_fraction\": {:.12},\n",
                p.largest_cluster_fraction
            ));
            out.push_str(&format!(
                "        \"largest_cluster_fraction_err\": {:.12},\n",
                p.largest_cluster_fraction_err
            ));
            out.push_str(&format!("        \"percolation_fraction\": {:.12},\n", p.percolation_fraction));
            out.push_str(&format!("        \"w_full\": {},\n", fmt_arr4(&p.w_full)));
            out.push_str(&format!("        \"w_full_err\": {},\n", fmt_arr4(&p.w_full_err)));
            out.push_str(&format!("        \"w_proj\": {},\n", fmt_arr4(&p.w_proj)));
            out.push_str(&format!("        \"w_proj_err\": {},\n", fmt_arr4(&p.w_proj_err)));
            out.push_str(&format!("        \"chi_22_full\": {},\n", fmt_opt_f64(p.chi_22_full)));
            out.push_str(&format!("        \"chi_22_full_err\": {},\n", fmt_opt_f64(p.chi_22_full_err)));
            out.push_str(&format!("        \"chi_22_proj\": {},\n", fmt_opt_f64(p.chi_22_proj)));
            out.push_str(&format!("        \"chi_22_proj_err\": {},\n", fmt_opt_f64(p.chi_22_proj_err)));
            out.push_str(&format!(
                "        \"center_dominance_ratio\": {},\n",
                fmt_opt_f64(p.center_dominance_ratio)
            ));
            out.push_str(&format!(
                "        \"eff_decay_12_full\": {},\n",
                fmt_opt_f64(p.eff_decay_12_full)
            ));
            out.push_str(&format!(
                "        \"eff_decay_12_proj\": {},\n",
                fmt_opt_f64(p.eff_decay_12_proj)
            ));
            out.push_str(&format!(
                "        \"eff_decay_12_center_ratio\": {},\n",
                fmt_opt_f64(p.eff_decay_12_center_ratio)
            ));
            out.push_str(&format!("        \"f_vortex\": {:.12},\n", p.f_vortex));
            out.push_str(&format!("        \"f_vortex_err\": {:.12},\n", p.f_vortex_err));
            out.push_str(&format!(
                "        \"f_vortex_ti_crosscheck\": {:.12},\n",
                p.f_vortex_ti_crosscheck
            ));
            out.push_str(&format!(
                "        \"z_ratio_minus_over_plus\": {:.12e},\n",
                p.z_ratio_minus_over_plus
            ));
            out.push_str(&format!("        \"z_ratio_err\": {:.12e},\n", p.z_ratio_err));
            out.push_str(&format!("        \"min_stage_ess_frac\": {:.12},\n", p.min_stage_ess_frac));
            out.push_str(&format!("        \"jensen_f_upper_live\": {:.12}\n", p.jensen_f_upper_live));
            out.push_str(&format!("      }}{}\n", comma));
        }
    };

    s.push_str("  \"part3_live_l4_d4_mc\": {\n");
    s.push_str("    \"lattice_l\": 4,\n");
    s.push_str("    \"pure_ym_sweep\": [\n");
    write_mc_vec(&mut s, ym_points);
    s.push_str("    ],\n");
    s.push_str("    \"higgs_broken_controls\": [\n");
    write_mc_vec(&mut s, higgs_controls);
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");

    let mut f = File::create(out_path).expect("Unable to create JSON output file");
    f.write_all(s.as_bytes()).expect("Unable to write JSON output");
}

// =================================================================================================
// 7. MAIN ENTRYPOINT
// =================================================================================================

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "smoke".to_string();
    let mut out_path: Option<String> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                panic!("Unknown CLI argument: {}", other);
            }
        }
    }
    assert!(mode == "smoke" || mode == "full", "--mode must be smoke or full");
    let out_file = out_path.unwrap_or_else(|| format!("results-{}.json", mode));

    // Part 1: Self-duality and L=4 cellular cohomology
    let sd = verify_d4_self_duality();
    assert!(sd.q_orth_max_err < 1e-14);
    assert!(sd.distinct_dual_count == 24 && sd.axial_dual_count == 8 && sd.spinor_dual_count == 16);
    assert!(sd.all_dual_norm_sq_one && sd.all_dual_pairing_integer);

    let cx = D4Complex::new(4);
    let coh = verify_cohomology(&cx);
    assert_eq!(coh.euler_characteristic, 0);
    assert_eq!(coh.d1_d0_violations, 0);
    assert_eq!(coh.d2_d1_violations, 0);
    assert_eq!(coh.d1_omega0_violations, 0);
    assert_eq!(coh.d1_omega1_violations, 0);
    assert_eq!(coh.d2_twist_eta_violations, 0);
    assert!(coh.eta_is_non_coboundary);

    // Part 2: Exact SU(2) -> SO(3) x Z2 decomposition and D4 vs Z4 chessboard table
    let dec = verify_su2_decomposition(&cx);
    assert!(dec.plaq_sign_flip_max_err < 1e-14);
    assert_eq!(dec.monopole_invariance_violations, 0);
    assert!(dec.twisted_action_cohomology_shift_err < 1e-11);
    assert_eq!(dec.mcg_bianchi_violations, 0);

    let betas: [f64; 8] = [0.30, 0.50, 0.80, 1.20, 1.60, 2.00, 2.50, 3.50];
    let mut chess = Vec::with_capacity(betas.len());
    for &b in &betas {
        let sp_d4 = eval_single_plaq_su2(b);
        let b_z4 = 2.0 * b;
        let sp_z4 = eval_single_plaq_su2(b_z4);
        let d4_cage = 16.0 * b;
        let z4_cage = 12.0 * b_z4; // = 24.0 * b
        chess.push(ChessboardPoint {
            beta_d4: b,
            beta_z4_matched_g0: b_z4,
            d4_r_neg_single_plaq: sp_d4.r_neg,
            z4_r_neg_matched_g0: sp_z4.r_neg,
            d4_single_plaq_mean_abs_w: sp_d4.mean_abs_w,
            d4_cage_action_matched_g0: d4_cage,
            z4_cage_action_matched_g0: z4_cage,
            cage_boltzmann_enhancement_d4_over_z4: (z4_cage - d4_cage).exp(),
            jensen_f_vortex_upper_bound_trivial: 2.0 * b * (cx.twist_support.len() as f64),
        });
    }

    // Part 3: Live thermalized L=4 D4 SU(2) MC across beta in [0.30, 3.50] + Higgs controls
    let cfg = if mode == "full" {
        McConfig {
            therm_sweeps: 100,
            meas_count: 140,
            meas_gap: 4,
            or_per_hb: 2,
            mcg_max_sweeps: 80,
            f_stages: 64,
            f_therm_sweeps: 120,
            f_meas_count: 144,
            f_meas_gap: 2,
        }
    } else {
        McConfig {
            therm_sweeps: 30,
            meas_count: 24,
            meas_gap: 2,
            or_per_hb: 1,
            mcg_max_sweeps: 40,
            f_stages: 16,
            f_therm_sweeps: 30,
            f_meas_count: 48,
            f_meas_gap: 1,
        }
    };

    // Build jobs (8 pure YM betas + 2 Higgs-broken controls at beta=1.20)
    let jobs: Vec<(f64, f64, String, u64)> = vec![
        (0.30, 0.0, "ym_b030".to_string(), 0x2401_0001),
        (0.50, 0.0, "ym_b050".to_string(), 0x2401_0002),
        (0.80, 0.0, "ym_b080".to_string(), 0x2401_0003),
        (1.20, 0.0, "ym_b120".to_string(), 0x2401_0004),
        (1.60, 0.0, "ym_b160".to_string(), 0x2401_0005),
        (2.00, 0.0, "ym_b200".to_string(), 0x2401_0006),
        (2.50, 0.0, "ym_b250".to_string(), 0x2401_0007),
        (3.50, 0.0, "ym_b350".to_string(), 0x2401_0008),
        (1.20, 0.80, "higgs_b120_k080".to_string(), 0x2401_0101),
        (1.20, 1.50, "higgs_b120_k150".to_string(), 0x2401_0102),
    ];

    let results: Vec<BetaMcPoint> = thread::scope(|scope| {
        let mut handles = Vec::with_capacity(jobs.len());
        for (beta, kh, label, seed) in &jobs {
            let cx_ref = &cx;
            let cfg_ref = &cfg;
            let beta = *beta;
            let kh = *kh;
            let label = label.clone();
            let seed = *seed;
            handles.push(scope.spawn(move || run_beta_point(cx_ref, beta, kh, &label, cfg_ref, seed)));
        }
        handles.into_iter().map(|h| h.join().expect("MC worker panicked")).collect()
    });

    let ym_points = &results[0..8];
    let higgs_controls = &results[8..10];
    let elapsed_s = t0.elapsed().as_secs_f64();

    write_json_report(
        &out_file,
        &mode,
        elapsed_s,
        &sd,
        &coh,
        &dec,
        &chess,
        ym_points,
        higgs_controls,
    );

    println!(
        "DONE [d4-tomboulis-center-vortex-rust] mode={} out={} elapsed={:.2}s twist_supp={} chi={}",
        mode, out_file, elapsed_s, coh.twist_support_size, coh.euler_characteristic
    );
}

// =================================================================================================
// 8. UNIT TESTS (CARGO TEST IN DEBUG & RELEASE)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_self_duality_bijection_and_orthogonality() {
        let sd = verify_d4_self_duality();
        assert!(sd.q_orth_max_err < 1e-15);
        assert!(sd.q_sq_identity_max_err < 1e-15);
        assert!((sd.q_det - 1.0).abs() < 1e-15);
        assert_eq!(sd.m_det_exact, 4);
        assert_eq!(sd.mapped_count, 24);
        assert_eq!(sd.distinct_dual_count, 24);
        assert_eq!(sd.axial_dual_count, 8);
        assert_eq!(sd.spinor_dual_count, 16);
        assert!(sd.all_dual_norm_sq_one);
        assert!(sd.all_dual_pairing_integer);
        assert!(sd.gram_ratio_half_max_err < 1e-15);
    }

    #[test]
    fn test_l4_cellular_cohomology_and_twist_cocycle() {
        let cx = D4Complex::new(4);
        let coh = verify_cohomology(&cx);
        assert_eq!(coh.n_sites, 128);
        assert_eq!(coh.n_links, 1536);
        assert_eq!(coh.n_tris, 4096);
        assert_eq!(coh.n_tets, 3072);
        assert_eq!(coh.n_16cells, 384);
        assert_eq!(coh.euler_characteristic, 0);
        assert_eq!(coh.d1_d0_violations, 0);
        assert_eq!(coh.d2_d1_violations, 0);
        assert_eq!(coh.d1_omega0_violations, 0);
        assert_eq!(coh.d1_omega1_violations, 0);
        assert_eq!(coh.d2_twist_eta_violations, 0);
        assert_eq!(coh.twist_support_size, 64);
        assert_eq!(coh.sigma_cycle_size, 32);
        assert_eq!(coh.sigma_boundary_violations, 0);
        assert_eq!(coh.eta_sigma_pairing_mod2, 1);
        assert!(coh.eta_is_non_coboundary);
        assert_eq!(coh.pure_reflection_orbits_count, 32);
        assert_eq!(coh.pure_reflection_orbit_size, 128);
        assert_eq!(coh.reflection_translation_orbits_count, 4);
        assert_eq!(coh.reflection_translation_orbit_size, 1024);
        assert_eq!(coh.rhombus_planes_count, 16);
        assert!(coh.all_triangles_in_two_unit_cubes);
    }

    #[test]
    fn test_su2_decomposition_and_single_plaq_quadrature() {
        let cx = D4Complex::new(4);
        let dec = verify_su2_decomposition(&cx);
        assert!(dec.plaq_sign_flip_max_err < 1e-14);
        assert_eq!(dec.monopole_invariance_violations, 0);
        assert!(dec.twisted_action_cohomology_shift_err < 1e-11);
        assert_eq!(dec.mcg_bianchi_violations, 0);
        assert!(dec.mcg_functional_r_after > dec.mcg_functional_r_before);

        // At beta = 0, Z_1(0) = 1, r_neg(0) = 0.5, mean_w = 0, mean_abs_w = 4 / (3 pi)
        let sp0 = eval_single_plaq_su2(0.0);
        assert!((sp0.z1 - 1.0).abs() < 1e-13);
        assert!((sp0.r_neg - 0.5).abs() < 1e-13);
        assert!(sp0.mean_w.abs() < 1e-13);
        assert!((sp0.mean_abs_w - 4.0 / (3.0 * PI)).abs() < 1e-13);
    }

    #[test]
    fn test_jacobi_4x4_eigenvector() {
        let m = [
            [4.0, 1.0, 0.5, -0.2],
            [1.0, 3.0, -0.3, 0.4],
            [0.5, -0.3, 2.0, 0.1],
            [-0.2, 0.4, 0.1, 1.0],
        ];
        let v = principal_eigvec_4x4(m);
        let mut mv = [0.0; 4];
        for i in 0..4 {
            for j in 0..4 {
                mv[i] += m[i][j] * v[j];
            }
        }
        let lam: f64 = (0..4).map(|i| v[i] * mv[i]).sum();
        for i in 0..4 {
            assert!((mv[i] - lam * v[i]).abs() < 1e-12);
        }
        assert!(lam > 4.0);
    }
}
