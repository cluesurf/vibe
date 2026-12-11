use serde::Serialize;
use std::collections::{HashMap, VecDeque};
use std::f64::consts::PI;

// =================================================================================================
// 1. EXACT O^+(4, 1; Z[sqrt(2)]) {3,4,3,4} COXETER BALLS (B_1, B_2, B_3) & D_4 FINITE BOX
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
struct Q2 {
    a: i128,
    b: i128,
}

impl Q2 {
    const ZERO: Q2 = Q2 { a: 0, b: 0 };
    const ONE: Q2 = Q2 { a: 1, b: 0 };

    #[inline]
    fn new(a: i128, b: i128) -> Self {
        Self { a, b }
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { a: self.a + o.a, b: self.b + o.b }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { a: self.a - o.a, b: self.b - o.b }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a: self.a * o.a + 2 * self.b * o.b,
            b: self.a * o.b + self.b * o.a,
        }
    }
}

type Vec5Q2 = [Q2; 5];
type Mat5Q2 = [[Q2; 5]; 5];

fn eye5_q2() -> Mat5Q2 {
    let mut m = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        m[i][i] = Q2::ONE;
    }
    m
}

fn dot5_q2(u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    let mut s = Q2::ZERO;
    for i in 0..5 {
        s = s.add(u[i].mul(v[i]));
    }
    s
}

fn mat_vec5_q2(m: &Mat5Q2, v: &Vec5Q2) -> Vec5Q2 {
    let mut out = [Q2::ZERO; 5];
    for i in 0..5 {
        out[i] = dot5_q2(&m[i], v);
    }
    out
}

fn mat_mul5_q2(a: &Mat5Q2, b: &Mat5Q2) -> Mat5Q2 {
    let mut out = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let mut s = Q2::ZERO;
            for k in 0..5 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn build_twice_gram() -> Mat5Q2 {
    let mut g = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            if i == j {
                g[i][j] = Q2::new(2, 0);
            } else if i.abs_diff(j) == 1 {
                let mn = i.min(j);
                g[i][j] = if mn % 2 == 0 { Q2::new(-1, 0) } else { Q2::new(0, -1) };
            }
        }
    }
    g
}

fn twice_form(g: &Mat5Q2, u: &Vec5Q2, v: &Vec5Q2) -> Q2 {
    dot5_q2(u, &mat_vec5_q2(g, v))
}

fn reflect5_q2(g: &Mat5Q2, normal: &Vec5Q2) -> Mat5Q2 {
    let dual = mat_vec5_q2(g, normal);
    let mut out = eye5_q2();
    for i in 0..5 {
        for j in 0..5 {
            out[i][j] = out[i][j].sub(normal[i].mul(dual[j]));
        }
    }
    out
}

fn build_d4_roots() -> [[i128; 4]; 24] {
    let mut roots = [[0i128; 4]; 24];
    let mut idx = 0usize;
    let signs = [1i128, -1i128];
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &signs {
                for &sj in &signs {
                    let mut c = [0i128; 4];
                    c[i] = si;
                    c[j] = sj;
                    roots[idx] = c;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

fn build_opposite_slot(roots: &[[i128; 4]; 24]) -> [usize; 24] {
    let mut opp = [0usize; 24];
    for i in 0..24 {
        for j in 0..24 {
            if roots[j][0] == -roots[i][0]
                && roots[j][1] == -roots[i][1]
                && roots[j][2] == -roots[i][2]
                && roots[j][3] == -roots[i][3]
            {
                opp[i] = j;
                break;
            }
        }
    }
    opp
}

pub struct Coxeter3434Generators {
    pub roots: [[i128; 4]; 24],
    pub opp: [usize; 24],
    base_center: Vec5Q2,
    transports: [Mat5Q2; 24],
}

pub fn build_coxeter_generators() -> Coxeter3434Generators {
    let roots = build_d4_roots();
    let opp = build_opposite_slot(&roots);
    let g = build_twice_gram();
    let eye = eye5_q2();
    let base_center: Vec5Q2 = [
        Q2::new(2, 0),
        Q2::new(4, 0),
        Q2::new(0, 3),
        Q2::new(0, 2),
        Q2::new(1, 0),
    ];

    let mut central_inv = [[Q2::ZERO; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let a = (if j == 4 { 2 * base_center[i].a } else { 0 }) - (if i == j { 1 } else { 0 });
            let b = if j == 4 { 2 * base_center[i].b } else { 0 };
            central_inv[i][j] = Q2::new(a, b);
        }
    }

    let stab_gens: [Mat5Q2; 4] = [
        reflect5_q2(&g, &eye[0]),
        reflect5_q2(&g, &eye[1]),
        reflect5_q2(&g, &eye[2]),
        reflect5_q2(&g, &eye[3]),
    ];

    let mut facet_normals: Vec<Vec5Q2> = vec![eye[4]];
    let mut seen: HashMap<Vec5Q2, usize> = HashMap::new();
    seen.insert(eye[4], 0);
    let mut head = 0usize;
    while head < facet_normals.len() {
        let cur = facet_normals[head];
        head += 1;
        for gen in &stab_gens {
            let nxt = mat_vec5_q2(gen, &cur);
            if !seen.contains_key(&nxt) {
                let id = facet_normals.len();
                seen.insert(nxt, id);
                facet_normals.push(nxt);
            }
        }
    }
    assert_eq!(facet_normals.len(), 24);

    let facet_dot = |a: usize, b: usize| -> i128 {
        let tf = twice_form(&g, &facet_normals[a], &facet_normals[b]);
        assert_eq!(tf.b, 0);
        (tf.a + 2) / 2
    };

    let mut ortho_basis: Vec<usize> = Vec::new();
    for f in 0..24 {
        if ortho_basis.len() == 4 {
            break;
        }
        if ortho_basis.iter().all(|&prev| facet_dot(f, prev) == 0) {
            ortho_basis.push(f);
        }
    }
    assert_eq!(ortho_basis.len(), 4);

    let mut facet_roots = [[0i128; 4]; 24];
    for f in 0..24 {
        let c0 = facet_dot(f, ortho_basis[0]);
        let c1 = facet_dot(f, ortho_basis[1]);
        let c2 = facet_dot(f, ortho_basis[2]);
        let c3 = facet_dot(f, ortho_basis[3]);
        facet_roots[f] = [(c0 + c1) / 2, (c0 - c1) / 2, (c2 + c3) / 2, (c2 - c3) / 2];
    }

    let mut transports = [eye; 24];
    for (s, root) in roots.iter().enumerate() {
        let f_idx = facet_roots.iter().position(|fr| fr == root).expect("exact D_4 root match");
        transports[s] = mat_mul5_q2(&reflect5_q2(&g, &facet_normals[f_idx]), &central_inv);
    }
    for s in 0..24 {
        assert_eq!(mat_mul5_q2(&transports[s], &transports[opp[s]]), eye);
    }

    Coxeter3434Generators {
        roots,
        opp,
        base_center,
        transports,
    }
}

pub struct DockGraph {
    pub num_docks: usize,
    pub neighbors: Vec<[i32; 24]>,
    pub shell_of: Vec<usize>,
    pub shell_counts: Vec<usize>,
    pub num_boundary_ports: usize,
    pub origin_interior_ports: usize,
    pub max_shell: usize,
}

pub fn build_coxeter_ball(gens: &Coxeter3434Generators, radius: usize) -> DockGraph {
    let eye = eye5_q2();
    let mut frames: Vec<Mat5Q2> = vec![eye];
    let mut shell_of: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1i32; 24]];
    let mut center_to_id: HashMap<Vec5Q2, usize> = HashMap::new();
    center_to_id.insert(gens.base_center, 0);

    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);
    let mut shell_counts = vec![0usize; radius + 1];
    shell_counts[0] = 1;

    while let Some(u) = queue.pop_front() {
        let r_u = shell_of[u];
        if r_u >= radius {
            continue;
        }
        let u_frame = frames[u];
        for s in 0..24 {
            if neighbors[u][s] >= 0 {
                continue;
            }
            let next_frame = mat_mul5_q2(&u_frame, &gens.transports[s]);
            let next_center = mat_vec5_q2(&next_frame, &gens.base_center);
            let next_id = if let Some(&id) = center_to_id.get(&next_center) {
                assert_eq!(frames[id], next_frame, "O^+(4,1) holonomy consistency");
                id
            } else {
                let id = frames.len();
                center_to_id.insert(next_center, id);
                frames.push(next_frame);
                shell_of.push(r_u + 1);
                shell_counts[r_u + 1] += 1;
                neighbors.push([-1i32; 24]);
                if r_u + 1 < radius {
                    queue.push_back(id);
                }
                id
            };
            neighbors[u][s] = next_id as i32;
            neighbors[next_id][gens.opp[s]] = u as i32;
        }
    }

    let num_docks = frames.len();
    let mut num_boundary_ports = 0usize;
    for v in 0..num_docks {
        for s in 0..24 {
            if neighbors[v][s] < 0 {
                assert_eq!(shell_of[v], radius);
                num_boundary_ports += 1;
            }
        }
    }

    let origin_interior_ports = (0..24).filter(|&s| neighbors[0][s] >= 0).count();
    DockGraph {
        num_docks,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports,
        origin_interior_ports,
        max_shell: radius,
    }
}

/// Builds the connected Euclidean `D_4` finite box inside `[0, side - 1]^4` centered at
/// `(side / 2, side / 2, side / 2, side / 2)` (assigned dock ID `0`).
/// For any odd `side >= 3` (such as `side = 3`, origin `(1, 1, 1, 1)`), ALL `24 / 24` ports of
/// dock `0` connect to genuine interior neighbors in shell 1, eliminating corner-dock beat-1
/// self-reflection (`0.0%` beat-1 origin return, identical to `{3,4,3,4}` Coxeter balls).
pub fn build_reflecting_finite_box(roots: &[[i128; 4]; 24], side: usize) -> DockGraph {
    assert!(
        side >= 3 && side % 2 == 1,
        "Centered D_4 finite box requires odd side >= 3 so origin has 24/24 interior ports"
    );
    let s1 = side as i128;
    let c = (side / 2) as i128;
    let origin = [c, c, c, c];

    let mut coords: Vec<[i128; 4]> = vec![origin];
    let mut shell_of: Vec<usize> = vec![0];
    let mut neighbors: Vec<[i32; 24]> = vec![[-1i32; 24]];
    let mut coord_to_id: HashMap<[i128; 4], usize> = HashMap::new();
    coord_to_id.insert(origin, 0);

    let mut queue: VecDeque<usize> = VecDeque::new();
    queue.push_back(0);

    while let Some(u) = queue.pop_front() {
        let p = coords[u];
        let sh_u = shell_of[u];
        for s in 0..24 {
            let nxt = [
                p[0] + roots[s][0],
                p[1] + roots[s][1],
                p[2] + roots[s][2],
                p[3] + roots[s][3],
            ];
            if nxt[0] >= 0
                && nxt[0] < s1
                && nxt[1] >= 0
                && nxt[1] < s1
                && nxt[2] >= 0
                && nxt[2] < s1
                && nxt[3] >= 0
                && nxt[3] < s1
            {
                let v = if let Some(&id) = coord_to_id.get(&nxt) {
                    id
                } else {
                    let id = coords.len();
                    coord_to_id.insert(nxt, id);
                    coords.push(nxt);
                    shell_of.push(sh_u + 1);
                    neighbors.push([-1i32; 24]);
                    queue.push_back(id);
                    id
                };
                neighbors[u][s] = v as i32;
            }
        }
    }

    let num_docks = coords.len();
    let max_shell = shell_of.iter().copied().max().unwrap_or(0);
    let mut shell_counts = vec![0usize; max_shell + 1];
    for &sh in &shell_of {
        shell_counts[sh] += 1;
    }
    let mut num_boundary_ports = 0usize;
    for v in 0..num_docks {
        for s in 0..24 {
            if neighbors[v][s] < 0 {
                num_boundary_ports += 1;
            }
        }
    }
    let origin_interior_ports = (0..24).filter(|&s| neighbors[0][s] >= 0).count();
    assert_eq!(origin_interior_ports, 24, "Centered D_4 origin must have 24/24 interior ports");

    DockGraph {
        num_docks,
        neighbors,
        shell_of,
        shell_counts,
        num_boundary_ports,
        origin_interior_ports,
        max_shell,
    }
}

pub fn build_wf4_branching_coin(roots: &[[i128; 4]; 24]) -> ([[f64; 24]; 24], f64) {
    let mut c = [[0.0_f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            let dot = roots[i][0] * roots[j][0]
                + roots[i][1] * roots[j][1]
                + roots[i][2] * roots[j][2]
                + roots[i][3] * roots[j][3];
            c[i][j] = match dot {
                2 => -1.0 / 12.0,
                1 => -2.0 / 12.0,
                0 => 3.0 / 12.0,
                -1 => 2.0 / 12.0,
                -2 => -5.0 / 12.0,
                _ => panic!("unexpected D_4 root dot {dot}"),
            };
        }
    }
    let mut err_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut sum = 0.0;
            for k in 0..24 {
                sum += c[k][i] * c[k][j];
            }
            let diff = sum - if i == j { 1.0 } else { 0.0 };
            err_sq += diff * diff;
        }
    }
    (c, err_sq.sqrt())
}

// =================================================================================================
// 2. OUTGOING-VAIDYA / HAYWARD REGULAR BLACK HOLE DIFFERENTIAL GEOMETRY & HORIZON ROOT SOLVER
// =================================================================================================

#[inline]
pub fn hayward_crit_mass(l0: f64) -> f64 {
    (3.0 * 3.0_f64.sqrt() / 4.0) * l0
}

#[inline]
pub fn hayward_lapse(m: f64, l0: f64, r: f64) -> f64 {
    let r2 = r * r;
    let r3 = r2 * r;
    1.0 - (2.0 * m * r2) / (r3 + 2.0 * m * l0 * l0)
}

/// Exact Kretschmann scalar `K_H(M, l_0, r) = R_{abcd} R^{abcd}` of outgoing Hayward-Vaidya.
/// Satisfies `0 < K_H(M, l_0, r) <= 24 / l_0^4 = K_H(M, l_0, 0)` for all `r >= 0, M > 0, l_0 > 0`,
/// and reduces identically to `48 M^2 / r^6` when `l_0 = 0`.
#[inline]
pub fn hayward_kretschmann(m: f64, l0: f64, r: f64) -> f64 {
    let x = r * r * r;
    let b = 2.0 * m * l0 * l0;
    let d = x + b;
    let poly = x * x * x * x
        - 4.0 * x * x * x * b
        + 18.0 * x * x * b * b
        - 2.0 * x * b * b * b
        + 2.0 * b * b * b * b;
    48.0 * m * m * poly / (d * d * d * d * d * d)
}

/// Exact covariant `G_{uu}` and null radiation flux `G_{mu nu} k^mu k^nu = 8 pi T_{rad}`
/// for outgoing Hayward-Vaidya `ds^2 = -f_H(u, r) du^2 - 2 du dr + r^2 dOmega^2`.
pub fn hayward_einstein_flux_exact(m: f64, dm_du: f64, l0: f64, r: f64) -> (f64, f64, f64, f64) {
    let r2 = r * r;
    let r3 = r2 * r;
    let d = r3 + 2.0 * m * l0 * l0;
    let dm_du_eff = (r3 * r3 / (d * d)) * dm_du;
    let dm_dr_eff = (6.0 * m * m * l0 * l0 * r2) / (d * d);
    let f = hayward_lapse(m, l0, r);
    let g_ur = 2.0 * dm_dr_eff / r2;
    let g_null = -2.0 * dm_du_eff / r2; // G_{mu nu} k^mu k^nu = -G^r_u = 8 pi T_null^rad
    let g_uu = g_null + f * g_ur;
    let t_null_rad = g_null / (8.0 * PI);
    (g_uu, g_ur, g_null, t_null_rad)
}

/// Direct independent numerical 4D differential-geometry check of the outgoing Vaidya-Hayward
/// Einstein tensor `G_{uu}`, `G_{ur}`, `G_{mu nu} k^mu k^nu`, and full Riemann contraction
/// `K = R_{abcd} R^{abcd}` evaluated purely from central finite differences of `metric_at(u, r, th)`
/// with Christoffel symbols `Gamma^a_{bc} = (1/2) g^{ad} (d_b g_{dc} + d_c g_{bd} - d_d g_{bc})`.
#[derive(Serialize)]
pub struct EinsteinNumericCheck {
    pub r: f64,
    pub l0: f64,
    pub g_uu_exact: f64,
    pub g_uu_numeric: f64,
    pub g_null_exact: f64,
    pub g_null_numeric: f64,
    pub k_exact: f64,
    pub k_numeric: f64,
    pub max_abs_einstein_err: f64,
    pub rel_kretschmann_err: f64,
}

pub fn check_vaidya_einstein_and_kretschmann_numeric(
    m0: f64,
    dm_du: f64,
    l0: f64,
    r: f64,
) -> EinsteinNumericCheck {
    // Linearized mass trajectory M(du) = m0 + dm_du * du around du = 0 (exact 1st u-derivative).
    let f_at = |du: f64, rv: f64| -> f64 { hayward_lapse(m0 + dm_du * du, l0, rv) };
    let metric_at = |du: f64, rv: f64, th: f64| -> [[f64; 4]; 4] {
        let fv = f_at(du, rv);
        let r2 = rv * rv;
        let s = th.sin();
        let mut g = [[0.0_f64; 4]; 4];
        g[0][0] = -fv;
        g[0][1] = -1.0;
        g[1][0] = -1.0;
        g[2][2] = r2;
        g[3][3] = r2 * s * s;
        g
    };
    let metric_inv_at = |du: f64, rv: f64, th: f64| -> [[f64; 4]; 4] {
        let fv = f_at(du, rv);
        let r2 = rv * rv;
        let s = th.sin();
        let mut gi = [[0.0_f64; 4]; 4];
        gi[0][1] = -1.0;
        gi[1][0] = -1.0;
        gi[1][1] = fv;
        gi[2][2] = 1.0 / r2;
        gi[3][3] = 1.0 / (r2 * s * s);
        gi
    };

    let th0 = 0.5 * PI;
    let f0 = f_at(0.0, r);
    let g = metric_at(0.0, r, th0);
    let g_inv = metric_inv_at(0.0, r, th0);

    // Verify g * g^{-1} = I directly
    for a in 0..4 {
        for b in 0..4 {
            let mut prod = 0.0;
            for c in 0..4 {
                prod += g[a][c] * g_inv[c][b];
            }
            let target = if a == b { 1.0 } else { 0.0 };
            assert!((prod - target).abs() < 1e-14, "metric inverse mismatch at ({a},{b})");
        }
    }

    // Genuine metric-only central finite-difference Christoffel symbols:
    // Gamma^a_{bc} = (1/2) g^{ad} (d_b g_{dc} + d_c g_{bd} - d_d g_{bc})
    let christoffel_at = |du: f64, rv: f64, th: f64| -> [[[f64; 4]; 4]; 4] {
        let hu = 1e-4_f64;
        let hr = 1e-4_f64 * rv.max(0.1);
        let hth = 1e-4_f64;
        let gi = metric_inv_at(du, rv, th);

        let g_up2 = metric_at(du + 2.0 * hu, rv, th);
        let g_up1 = metric_at(du + hu, rv, th);
        let g_um1 = metric_at(du - hu, rv, th);
        let g_um2 = metric_at(du - 2.0 * hu, rv, th);

        let g_rp2 = metric_at(du, rv + 2.0 * hr, th);
        let g_rp1 = metric_at(du, rv + hr, th);
        let g_rm1 = metric_at(du, rv - hr, th);
        let g_rm2 = metric_at(du, rv - 2.0 * hr, th);

        let g_tp2 = metric_at(du, rv, th + 2.0 * hth);
        let g_tp1 = metric_at(du, rv, th + hth);
        let g_tm1 = metric_at(du, rv, th - hth);
        let g_tm2 = metric_at(du, rv, th - 2.0 * hth);

        let mut dg = [[[0.0_f64; 4]; 4]; 4]; // dg[dir][a][b] = d_{dir} g_{ab}
        for a in 0..4 {
            for b in 0..4 {
                dg[0][a][b] = (-g_up2[a][b] + 8.0 * g_up1[a][b] - 8.0 * g_um1[a][b] + g_um2[a][b])
                    / (12.0 * hu);
                dg[1][a][b] = (-g_rp2[a][b] + 8.0 * g_rp1[a][b] - 8.0 * g_rm1[a][b] + g_rm2[a][b])
                    / (12.0 * hr);
                dg[2][a][b] = (-g_tp2[a][b] + 8.0 * g_tp1[a][b] - 8.0 * g_tm1[a][b] + g_tm2[a][b])
                    / (12.0 * hth);
                dg[3][a][b] = 0.0; // Killing azimuth phi
            }
        }

        let mut gam = [[[0.0_f64; 4]; 4]; 4];
        for a in 0..4 {
            for b in 0..4 {
                for c in 0..4 {
                    let mut sum = 0.0;
                    for d in 0..4 {
                        if gi[a][d] != 0.0 {
                            sum += gi[a][d] * (dg[b][d][c] + dg[c][b][d] - dg[d][b][c]);
                        }
                    }
                    gam[a][b][c] = 0.5 * sum;
                }
            }
        }
        gam
    };

    let h2_u = 1e-3_f64;
    let h2_r = 1e-3_f64 * r.max(0.1);
    let h2_th = 1e-3_f64;
    let gam0 = christoffel_at(0.0, r, th0);
    let gam_up2 = christoffel_at(2.0 * h2_u, r, th0);
    let gam_up1 = christoffel_at(h2_u, r, th0);
    let gam_um1 = christoffel_at(-h2_u, r, th0);
    let gam_um2 = christoffel_at(-2.0 * h2_u, r, th0);
    let gam_rp2 = christoffel_at(0.0, r + 2.0 * h2_r, th0);
    let gam_rp1 = christoffel_at(0.0, r + h2_r, th0);
    let gam_rm1 = christoffel_at(0.0, r - h2_r, th0);
    let gam_rm2 = christoffel_at(0.0, r - 2.0 * h2_r, th0);
    let gam_tp2 = christoffel_at(0.0, r, th0 + 2.0 * h2_th);
    let gam_tp1 = christoffel_at(0.0, r, th0 + h2_th);
    let gam_tm1 = christoffel_at(0.0, r, th0 - h2_th);
    let gam_tm2 = christoffel_at(0.0, r, th0 - 2.0 * h2_th);

    let mut dgam = [[[[0.0_f64; 4]; 4]; 4]; 4]; // dgam[deriv_idx][a][b][c]
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                dgam[0][a][b][c] = (-gam_up2[a][b][c] + 8.0 * gam_up1[a][b][c]
                    - 8.0 * gam_um1[a][b][c] + gam_um2[a][b][c])
                    / (12.0 * h2_u);
                dgam[1][a][b][c] = (-gam_rp2[a][b][c] + 8.0 * gam_rp1[a][b][c]
                    - 8.0 * gam_rm1[a][b][c] + gam_rm2[a][b][c])
                    / (12.0 * h2_r);
                dgam[2][a][b][c] = (-gam_tp2[a][b][c] + 8.0 * gam_tp1[a][b][c]
                    - 8.0 * gam_tm1[a][b][c] + gam_tm2[a][b][c])
                    / (12.0 * h2_th);
                dgam[3][a][b][c] = 0.0;
            }
        }
    }

    // Full Riemann R^a_{b c d} = d_c Gamma^a_{bd} - d_d Gamma^a_{bc} + Gamma^a_{ec} Gamma^e_{bd} - Gamma^a_{ed} Gamma^e_{bc}
    let mut riem = [[[[0.0_f64; 4]; 4]; 4]; 4];
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    let mut val = dgam[c][a][b][d] - dgam[d][a][b][c];
                    for e in 0..4 {
                        val += gam0[a][e][c] * gam0[e][b][d] - gam0[a][e][d] * gam0[e][b][c];
                    }
                    riem[a][b][c][d] = val;
                }
            }
        }
    }

    // Ricci R_{bd} = sum_a R^a_{b a d}, Ricci scalar R = g^{bd} R_{bd}, Einstein G_{bd} = R_{bd} - 0.5 g_{bd} R
    let mut ric = [[0.0_f64; 4]; 4];
    for b in 0..4 {
        for d in 0..4 {
            let mut s = 0.0;
            for a in 0..4 {
                s += riem[a][b][a][d];
            }
            ric[b][d] = s;
        }
    }
    let mut r_scalar = 0.0;
    for b in 0..4 {
        for d in 0..4 {
            r_scalar += g_inv[b][d] * ric[b][d];
        }
    }
    let mut ein = [[0.0_f64; 4]; 4];
    for b in 0..4 {
        for d in 0..4 {
            ein[b][d] = ric[b][d] - 0.5 * g[b][d] * r_scalar;
        }
    }

    // Lower first index R_{abcd} = g_{ae} R^e_{bcd}, raise all four R^{abcd}
    let mut r_down = [[[[0.0_f64; 4]; 4]; 4]; 4];
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    let mut s = 0.0;
                    for e in 0..4 {
                        s += g[a][e] * riem[e][b][c][d];
                    }
                    r_down[a][b][c][d] = s;
                }
            }
        }
    }
    let mut k_num = 0.0;
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    let rd = r_down[a][b][c][d];
                    if rd.abs() < 1e-18 {
                        continue;
                    }
                    let mut ru = 0.0;
                    for e in 0..4 {
                        if g_inv[a][e] == 0.0 { continue; }
                        for f in 0..4 {
                            if g_inv[b][f] == 0.0 { continue; }
                            for p in 0..4 {
                                if g_inv[c][p] == 0.0 { continue; }
                                for q in 0..4 {
                                    if g_inv[d][q] == 0.0 { continue; }
                                    ru += g_inv[a][e] * g_inv[b][f] * g_inv[c][p] * g_inv[d][q]
                                        * r_down[e][f][p][q];
                                }
                            }
                        }
                    }
                    k_num += rd * ru;
                }
            }
        }
    }

    // Contract numerical Einstein tensor directly with ingoing radial null vector k = d_u - (f_H/2) d_r
    let k_vec = [1.0_f64, -0.5 * f0, 0.0_f64, 0.0_f64];
    let mut g_kk = 0.0_f64;
    let mut g_null_num = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            g_kk += g[a][b] * k_vec[a] * k_vec[b];
            g_null_num += ein[a][b] * k_vec[a] * k_vec[b];
        }
    }
    assert!(g_kk.abs() < 1e-15, "Ingoing radial vector k must be null: g(k,k)={g_kk}");
    let g_uu_num = ein[0][0];
    let g_ur_num = ein[0][1];

    let (g_uu_ex, g_ur_ex, g_null_ex, _) = hayward_einstein_flux_exact(m0, dm_du, l0, r);
    let k_ex = hayward_kretschmann(m0, l0, r);
    let max_abs_einstein_err = (g_uu_num - g_uu_ex)
        .abs()
        .max((g_ur_num - g_ur_ex).abs())
        .max((g_null_num - g_null_ex).abs());
    let rel_kretschmann_err = (k_num - k_ex).abs() / k_ex.abs().max(1e-15);

    EinsteinNumericCheck {
        r,
        l0,
        g_uu_exact: g_uu_ex,
        g_uu_numeric: g_uu_num,
        g_null_exact: g_null_ex,
        g_null_numeric: g_null_num,
        k_exact: k_ex,
        k_numeric: k_num,
        max_abs_einstein_err,
        rel_kretschmann_err,
    }
}

pub struct HorizonState {
    pub has_horizons: bool,
    pub r_bounce: f64,
    pub r_inner: Option<f64>,
    pub r_outer: Option<f64>,
    pub r_schwarzschild: f64,
    #[allow(dead_code)]
    pub f_min: f64,
    pub three_horizon_admissible: bool,
}

pub fn solve_hayward_horizons(m: f64, l0: f64) -> HorizonState {
    let m_crit = hayward_crit_mass(l0);
    let r_min = (4.0 * m * l0 * l0).cbrt();
    let f_min = hayward_lapse(m, l0, r_min);
    let r_s = 2.0 * m;

    if m <= m_crit + 1e-12 || f_min >= 0.0 {
        return HorizonState {
            has_horizons: false,
            r_bounce: l0,
            r_inner: None,
            r_outer: None,
            r_schwarzschild: r_s,
            f_min,
            three_horizon_admissible: false,
        };
    }

    // Bisect R_inner in (l0, r_min) where f_H(l0) > 0 > f_H(r_min)
    let mut lo = l0;
    let mut hi = r_min;
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if hayward_lapse(m, l0, mid) > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let r_in = 0.5 * (lo + hi);

    // Bisect R_outer in (r_min, 2 M) where f_H(r_min) < 0 < f_H(2 M)
    let mut lo2 = r_min;
    let mut hi2 = r_s;
    for _ in 0..90 {
        let mid = 0.5 * (lo2 + hi2);
        if hayward_lapse(m, l0, mid) < 0.0 {
            lo2 = mid;
        } else {
            hi2 = mid;
        }
    }
    let r_out = 0.5 * (lo2 + hi2);

    let admissible = 0.0 < l0 && l0 < r_in && r_in < r_out && r_out < r_s;
    HorizonState {
        has_horizons: true,
        r_bounce: l0,
        r_inner: Some(r_in),
        r_outer: Some(r_out),
        r_schwarzschild: r_s,
        f_min,
        three_horizon_admissible: admissible,
    }
}

// =================================================================================================
// 3. COUPLED OUTGOING-VAIDYA / HAYWARD + DYNAMICAL UNITARY 24-PORT {3,4,3,4} BATH WALK
// =================================================================================================

#[inline]
pub fn hawking_luminosity(m: f64, alpha_h: f64, m_reg: f64) -> f64 {
    if alpha_h <= 0.0 || m <= 0.0 {
        return 0.0;
    }
    alpha_h * m / (m * m * m + m_reg * m_reg * m_reg)
}

fn rk4_vaidya_step(m: f64, du: f64, alpha_h: f64, m_reg: f64) -> f64 {
    let f = |mv: f64| -hawking_luminosity(mv, alpha_h, m_reg);
    let k1 = f(m);
    let k2 = f((m + 0.5 * du * k1).max(1e-6));
    let k3 = f((m + 0.5 * du * k2).max(1e-6));
    let k4 = f((m + du * k3).max(1e-6));
    (m + (du / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)).max(1e-6)
}

#[derive(Clone, Serialize)]
pub struct CoupledBeatSample {
    pub beat: usize,
    pub u: f64,
    pub m_ode: f64,
    pub m_dyn: f64,
    pub e_bath: f64,
    pub energy_err: f64,
    pub norm_err: f64,
    pub t_null_rad_outer: f64,
    pub delta_m_dyn_du: f64,
    pub t_null_dyn_outer: f64,
    pub has_horizons: bool,
    pub r_bounce: f64,
    pub r_inner: Option<f64>,
    pub r_outer: Option<f64>,
    pub r_schwarzschild: f64,
    pub k_core: f64,
    pub origin_energy_frac: f64,
    pub outer_shell_energy_frac: f64,
}

#[derive(Serialize)]
pub struct CoupledVaidyaBathResult {
    pub label: String,
    pub bath_kind: String,
    pub boundary_mode: String,
    pub num_docks: usize,
    pub origin_interior_ports: usize,
    pub shell_counts: Vec<usize>,
    pub outer_shell_site_fraction: f64,
    pub m0: f64,
    pub l0: f64,
    pub m_crit: f64,
    pub alpha_h: f64,
    pub m_reg: f64,
    pub du: f64,
    pub steps: usize,
    pub max_norm_err: f64,
    pub max_energy_conservation_err: f64,
    pub max_ode_tracking_drift: f64,
    pub k_core_max: f64,
    pub supercritical_beats: usize,
    pub supercritical_three_horizon_ok: usize,
    pub subcritical_beats: usize,
    pub subcritical_zero_horizon_ok: usize,
    pub horizon_disappearance_beat: Option<usize>,
    pub monotonic_mass_decay: bool,
    pub echo_reabsorption_beats: usize,
    pub max_echo_mass_kick: f64,
    pub beat1_origin_return_frac: f64,
    pub mean_origin_return_frac: f64,
    pub peak_origin_return_frac: f64,
    pub final_outer_shell_energy_frac: f64,
    pub final_m_dyn: f64,
    pub final_e_bath: f64,
    pub samples: Vec<CoupledBeatSample>,
}

pub fn run_coupled_vaidya_bath(
    label: &str,
    bath_kind: &str,
    graph: &DockGraph,
    opp: &[usize; 24],
    coin: &[[f64; 24]; 24],
    use_quadratic_phase_bdy: bool,
    m0: f64,
    l0: f64,
    alpha_h: f64,
    m_reg: f64,
    du: f64,
    steps: usize,
) -> CoupledVaidyaBathResult {
    let n = graph.num_docks;
    let dim = 24 * n;
    let m_crit = hayward_crit_mass(l0);
    let k_core_exact = 24.0 / (l0 * l0 * l0 * l0);

    // Build boundary phase table (unitary quadratic Gauss-phase on {3,4,3,4}, +1 reflection on box control)
    let m_bdy = graph.num_boundary_ports;
    let mut bdy_cos = Vec::with_capacity(m_bdy);
    let mut bdy_sin = Vec::with_capacity(m_bdy);
    if use_quadratic_phase_bdy && m_bdy > 0 {
        let m_u = m_bdy as u128;
        let angle_scale = if m_bdy % 2 == 0 { PI / (m_bdy as f64) } else { 2.0 * PI / (m_bdy as f64) };
        let mod_val = if m_bdy % 2 == 0 { 2 * m_u } else { m_u };
        for k in 0..m_bdy {
            let ku = k as u128;
            let k2 = (ku * ku) % mod_val;
            let phi = angle_scale * (k2 as f64);
            bdy_cos.push(phi.cos());
            bdy_sin.push(phi.sin());
        }
    } else {
        bdy_cos.resize(m_bdy, 1.0);
        bdy_sin.resize(m_bdy, 0.0);
    }

    let mut bdy_idx_of = vec![usize::MAX; dim];
    let mut b_counter = 0usize;
    for v in 0..n {
        for s in 0..24 {
            if graph.neighbors[v][s] < 0 {
                bdy_idx_of[v * 24 + s] = b_counter;
                b_counter += 1;
            }
        }
    }
    assert_eq!(b_counter, m_bdy);

    // State vector: horizon reservoir amplitude (psi_hor_re, psi_hor_im) + 24*n bath amplitudes.
    let mut hor_re = 1.0_f64;
    let mut hor_im = 0.0_f64;
    let mut bath_re = vec![0.0_f64; dim];
    let mut bath_im = vec![0.0_f64; dim];
    let mut next_re = vec![0.0_f64; dim];
    let mut next_im = vec![0.0_f64; dim];
    let inv_sqrt24 = (1.0 / 24.0_f64).sqrt();

    let mut m_ode = m0;
    let mut prev_m_dyn = m0;
    let mut hawk_phase = 0.0_f64;
    let mut max_norm_err = 0.0_f64;
    let mut max_energy_err = 0.0_f64;
    let mut max_ode_drift = 0.0_f64;
    let mut k_core_max = 0.0_f64;
    let mut super_beats = 0usize;
    let mut super_admiss = 0usize;
    let mut sub_beats = 0usize;
    let mut sub_zero_h = 0usize;
    let mut disappearance_beat: Option<usize> = None;
    let mut echo_reabs = 0usize;
    let mut max_echo_kick = 0.0_f64;
    let mut sum_origin_ret = 0.0_f64;
    let mut peak_origin_ret = 0.0_f64;
    let mut origin_samples = 0usize;
    let mut samples = Vec::with_capacity(steps + 1);

    let record_sample = |beat: usize,
                         u: f64,
                         m_ode_v: f64,
                         prev_m: Option<f64>,
                         h_re: f64,
                         h_im: f64,
                         b_re: &[f64],
                         b_im: &[f64]| -> (CoupledBeatSample, HorizonState) {
        let p_hor = h_re * h_re + h_im * h_im;
        let mut p_bath = 0.0_f64;
        let mut p_origin = 0.0_f64;
        let mut p_outer = 0.0_f64;
        for v in 0..n {
            let base = v * 24;
            let mut pv = 0.0_f64;
            for s in 0..24 {
                pv += b_re[base + s] * b_re[base + s] + b_im[base + s] * b_im[base + s];
            }
            p_bath += pv;
            if v == 0 {
                p_origin = pv;
            }
            if graph.shell_of[v] == graph.max_shell {
                p_outer += pv;
            }
        }
        let norm_err = (p_hor + p_bath - 1.0).abs();
        let m_dyn = m0 * p_hor;
        let e_bath = m0 * p_bath;
        let energy_err = (m_dyn + e_bath - m0).abs();
        let hz = solve_hayward_horizons(m_dyn, l0);
        let dm_du = -hawking_luminosity(m_dyn, alpha_h, m_reg);
        let r_probe = hz.r_outer.unwrap_or(2.0 * m_dyn.max(l0));
        let (_, _, _, t_null) = hayward_einstein_flux_exact(m_dyn, dm_du, l0, r_probe);
        let delta_m_dyn_du = match prev_m {
            Some(pm) => (m_dyn - pm) / du,
            None => 0.0,
        };
        let t_null_dyn_outer = if prev_m.is_some() {
            hayward_einstein_flux_exact(m_dyn, delta_m_dyn_du, l0, r_probe).3
        } else {
            0.0
        };
        let k_core = hayward_kretschmann(m_dyn, l0, 0.0);
        let orig_frac = if p_bath > 1e-14 { p_origin / p_bath } else { 0.0 };
        let outer_frac = if p_bath > 1e-14 { p_outer / p_bath } else { 0.0 };
        (
            CoupledBeatSample {
                beat,
                u,
                m_ode: m_ode_v,
                m_dyn,
                e_bath,
                energy_err,
                norm_err,
                t_null_rad_outer: t_null,
                delta_m_dyn_du,
                t_null_dyn_outer,
                has_horizons: hz.has_horizons,
                r_bounce: hz.r_bounce,
                r_inner: hz.r_inner,
                r_outer: hz.r_outer,
                r_schwarzschild: hz.r_schwarzschild,
                k_core,
                origin_energy_frac: orig_frac,
                outer_shell_energy_frac: outer_frac,
            },
            hz,
        )
    };

    // Beat 0 snapshot
    let (s0, hz0) = record_sample(0, 0.0, m_ode, None, hor_re, hor_im, &bath_re, &bath_im);
    max_norm_err = max_norm_err.max(s0.norm_err);
    max_energy_err = max_energy_err.max(s0.energy_err);
    k_core_max = k_core_max.max(s0.k_core);
    if s0.m_dyn > m_crit {
        super_beats += 1;
        if hz0.three_horizon_admissible {
            super_admiss += 1;
        }
    } else {
        sub_beats += 1;
        if !hz0.has_horizons {
            sub_zero_h += 1;
        }
    }
    samples.push(s0);

    for step in 1..=steps {
        let m_ode_next = rk4_vaidya_step(m_ode, du, alpha_h, m_reg);
        let frac = if alpha_h > 0.0 {
            ((m_ode - m_ode_next) / m_ode).clamp(0.0, 0.999999)
        } else {
            0.0
        };
        // Advance deterministic Hawking oscillation phase (omega_H(u) ~ 1 / (2 M) + pi/2 chirp)
        // so sequential emitted wavepackets do not artificially phase-lock on local shell-1 backscatter.
        let m_mid = 0.5 * (m_ode + m_ode_next);
        hawk_phase += du * (PI / m_mid.max(0.3));
        m_ode = m_ode_next;

        // 1. Exact unitary 2x2 Givens emission gate U_emit(theta, phi) coupling |hor> <-> |dock 0, s-wave>.
        if frac > 0.0 {
            let sin_t = frac.sqrt();
            let cos_t = (1.0 - frac).sqrt();
            let cp = hawk_phase.cos();
            let sp = hawk_phase.sin();
            // Project origin dock onto isotropic s-wave mode v_0 = (1,...,1)/sqrt(24)
            let mut sw_re = 0.0_f64;
            let mut sw_im = 0.0_f64;
            for s in 0..24 {
                sw_re += bath_re[s];
                sw_im += bath_im[s];
            }
            sw_re *= inv_sqrt24;
            sw_im *= inv_sqrt24;

            // e^{-i phi} * sw = (cp - i sp)(sw_re + i sw_im)
            let em_sw_re = cp * sw_re + sp * sw_im;
            let em_sw_im = cp * sw_im - sp * sw_re;
            // e^{+i phi} * hor = (cp + i sp)(hor_re + i hor_im)
            let ep_hor_re = cp * hor_re - sp * hor_im;
            let ep_hor_im = cp * hor_im + sp * hor_re;

            let new_hor_re = cos_t * hor_re - sin_t * em_sw_re;
            let new_hor_im = cos_t * hor_im - sin_t * em_sw_im;
            let new_sw_re = sin_t * ep_hor_re + cos_t * sw_re;
            let new_sw_im = sin_t * ep_hor_im + cos_t * sw_im;

            let d_sw_re = (new_sw_re - sw_re) * inv_sqrt24;
            let d_sw_im = (new_sw_im - sw_im) * inv_sqrt24;
            for s in 0..24 {
                bath_re[s] += d_sw_re;
                bath_im[s] += d_sw_im;
            }
            hor_re = new_hor_re;
            hor_im = new_hor_im;
        }

        // 2. Exact unitary 24-port W(F_4) branching coin + shift on bath graph
        for v in 0..n {
            let base = v * 24;
            let nbs = &graph.neighbors[v];
            for s in 0..24 {
                let row = &coin[s];
                let mut cr = 0.0_f64;
                let mut ci = 0.0_f64;
                for j in 0..24 {
                    let w = row[j];
                    cr += w * bath_re[base + j];
                    ci += w * bath_im[base + j];
                }
                let nb = nbs[s];
                if nb >= 0 {
                    let dst = (nb as usize) * 24 + opp[s];
                    next_re[dst] = cr;
                    next_im[dst] = ci;
                } else {
                    let bk = bdy_idx_of[base + s];
                    let cp = bdy_cos[bk];
                    let sp = bdy_sin[bk];
                    next_re[base + s] = cp * cr - sp * ci;
                    next_im[base + s] = sp * cr + cp * ci;
                }
            }
        }
        std::mem::swap(&mut bath_re, &mut next_re);
        std::mem::swap(&mut bath_im, &mut next_im);

        let u_now = (step as f64) * du;
        let (samp, hz) = record_sample(
            step,
            u_now,
            m_ode,
            Some(prev_m_dyn),
            hor_re,
            hor_im,
            &bath_re,
            &bath_im,
        );
        max_norm_err = max_norm_err.max(samp.norm_err);
        max_energy_err = max_energy_err.max(samp.energy_err);
        max_ode_drift = max_ode_drift.max((samp.m_dyn - samp.m_ode).abs());
        k_core_max = k_core_max.max(samp.k_core);
        assert!(
            (samp.k_core - k_core_exact).abs() < 1e-11,
            "Hayward core Kretschmann invariant must stay exactly 24 / l0^4"
        );

        let kick = samp.m_dyn - prev_m_dyn;
        if kick > 1e-12 {
            echo_reabs += 1;
            if kick > max_echo_kick {
                max_echo_kick = kick;
            }
        }
        prev_m_dyn = samp.m_dyn;

        if samp.m_dyn > m_crit {
            super_beats += 1;
            if hz.three_horizon_admissible {
                super_admiss += 1;
            }
        } else {
            sub_beats += 1;
            if !hz.has_horizons {
                sub_zero_h += 1;
            }
            if disappearance_beat.is_none() {
                disappearance_beat = Some(step);
            }
        }
        if alpha_h > 0.0 {
            sum_origin_ret += samp.origin_energy_frac;
            if samp.origin_energy_frac > peak_origin_ret {
                peak_origin_ret = samp.origin_energy_frac;
            }
            origin_samples += 1;
        }
        samples.push(samp);
    }

    let last = samples.last().unwrap();
    let beat1_origin_return_frac = samples.get(1).map(|s| s.origin_energy_frac).unwrap_or(0.0);
    let outer_site_frac = (graph.shell_counts[graph.max_shell] as f64) / (graph.num_docks as f64);
    let boundary_mode = if use_quadratic_phase_bdy {
        "quadratic_gauss_phase"
    } else {
        "reflecting_plus_one"
    };

    CoupledVaidyaBathResult {
        label: label.to_string(),
        bath_kind: bath_kind.to_string(),
        boundary_mode: boundary_mode.to_string(),
        num_docks: graph.num_docks,
        origin_interior_ports: graph.origin_interior_ports,
        shell_counts: graph.shell_counts.clone(),
        outer_shell_site_fraction: outer_site_frac,
        m0,
        l0,
        m_crit,
        alpha_h,
        m_reg,
        du,
        steps,
        max_norm_err,
        max_energy_conservation_err: max_energy_err,
        max_ode_tracking_drift: max_ode_drift,
        k_core_max,
        supercritical_beats: super_beats,
        supercritical_three_horizon_ok: super_admiss,
        subcritical_beats: sub_beats,
        subcritical_zero_horizon_ok: sub_zero_h,
        horizon_disappearance_beat: disappearance_beat,
        monotonic_mass_decay: echo_reabs == 0,
        echo_reabsorption_beats: echo_reabs,
        max_echo_mass_kick: max_echo_kick,
        beat1_origin_return_frac,
        mean_origin_return_frac: if origin_samples > 0 { sum_origin_ret / (origin_samples as f64) } else { 0.0 },
        peak_origin_return_frac: peak_origin_ret,
        final_outer_shell_energy_frac: last.outer_shell_energy_frac,
        final_m_dyn: last.m_dyn,
        final_e_bath: last.e_bath,
        samples,
    }
}

#[derive(Serialize)]
pub struct SingularControlPoint {
    pub r: f64,
    pub k_schwarzschild: f64,
    pub k_hayward: f64,
    pub blowup_ratio: f64,
}

pub fn run_singular_schwarzschild_control(m: f64, l0: f64) -> Vec<SingularControlPoint> {
    let radii = [1.0, 0.3, 0.1, 0.03, 0.01, 0.001, 0.0001];
    radii
        .iter()
        .map(|&r| {
            let ks = hayward_kretschmann(m, 0.0, r);
            let kh = hayward_kretschmann(m, l0, r);
            SingularControlPoint {
                r,
                k_schwarzschild: ks,
                k_hayward: kh,
                blowup_ratio: ks / kh,
            }
        })
        .collect()
}
