use std::collections::{HashMap, VecDeque};
use std::f64::consts::{PI, SQRT_2};

// =================================================================================================
// 1. EXACT O^+(4, 1; Z[sqrt(2)]) {3,4,3,4} COXETER BALLS (B_1, B_2, B_3) & CENTERED D_4 BOX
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

pub fn build_reflecting_finite_box(roots: &[[i128; 4]; 24], side: usize) -> DockGraph {
    assert!(side >= 3 && side % 2 == 1, "Centered D_4 box requires odd side >= 3");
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
    assert_eq!(origin_interior_ports, 24);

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
// 2. HAYWARD-VAIDYA DIFFERENTIAL GEOMETRY, SURFACE GRAVITY & CLOSED-LOOP BACKREACTION
// =================================================================================================

#[inline]
pub fn hayward_crit_mass(l0: f64) -> f64 {
    (3.0 * 3.0_f64.sqrt() / 4.0) * l0
}

#[inline]
pub fn hayward_lapse(m: f64, l0: f64, r: f64) -> f64 {
    let r2 = r * r;
    1.0 - (2.0 * m * r2) / (r2 * r + 2.0 * m * l0 * l0)
}

#[inline]
pub fn hayward_lapse_dr(m: f64, l0: f64, r: f64) -> f64 {
    let r3 = r * r * r;
    let b = 2.0 * m * l0 * l0;
    let d = r3 + b;
    (2.0 * m * r * (r3 - 2.0 * b)) / (d * d)
}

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

pub fn hayward_einstein_flux_exact(m: f64, dm_du: f64, l0: f64, r: f64) -> (f64, f64, f64, f64) {
    let r2 = r * r;
    let r3 = r2 * r;
    let d = r3 + 2.0 * m * l0 * l0;
    let dm_du_eff = (r3 * r3 / (d * d)) * dm_du;
    let dm_dr_eff = (6.0 * m * m * l0 * l0 * r2) / (d * d);
    let f = hayward_lapse(m, l0, r);
    let g_ur = 2.0 * dm_dr_eff / r2;
    let g_null = -2.0 * dm_du_eff / r2;
    let g_uu = g_null + f * g_ur;
    let t_null_rad = g_null / (8.0 * PI);
    (g_uu, g_ur, g_null, t_null_rad)
}

pub struct HorizonGeometry {
    pub has_horizons: bool,
    pub r_in: f64,
    pub r_out: f64,
    pub t_hawking: f64,
    pub three_horizon_admissible: bool,
}

pub fn solve_hayward_geometry(m: f64, l0: f64) -> HorizonGeometry {
    let m_crit = hayward_crit_mass(l0);
    let r_ext = 3.0_f64.sqrt() * l0;
    if m <= m_crit + 1e-12 {
        return HorizonGeometry {
            has_horizons: false,
            r_in: r_ext,
            r_out: r_ext,
            t_hawking: 0.0,
            three_horizon_admissible: false,
        };
    }
    let r_min = (4.0 * m * l0 * l0).cbrt();
    if hayward_lapse(m, l0, r_min) >= 0.0 {
        return HorizonGeometry {
            has_horizons: false,
            r_in: r_ext,
            r_out: r_ext,
            t_hawking: 0.0,
            three_horizon_admissible: false,
        };
    }

    let mut lo1 = l0;
    let mut hi1 = r_min;
    for _ in 0..90 {
        let mid = 0.5 * (lo1 + hi1);
        if hayward_lapse(m, l0, mid) > 0.0 {
            lo1 = mid;
        } else {
            hi1 = mid;
        }
    }
    let r_in = 0.5 * (lo1 + hi1);

    let mut lo2 = r_min;
    let mut hi2 = 2.0 * m;
    for _ in 0..90 {
        let mid = 0.5 * (lo2 + hi2);
        if hayward_lapse(m, l0, mid) < 0.0 {
            lo2 = mid;
        } else {
            hi2 = mid;
        }
    }
    let r_out = 0.5 * (lo2 + hi2);

    let kappa_h = 0.5 * hayward_lapse_dr(m, l0, r_out).max(0.0);
    let t_hawking = kappa_h / (2.0 * PI);
    let admissible = 0.0 < l0 && l0 < r_in && r_in < r_out && r_out < 2.0 * m;

    HorizonGeometry {
        has_horizons: true,
        r_in,
        r_out,
        t_hawking,
        three_horizon_admissible: admissible,
    }
}

/// Live closed-loop regularized Hawking luminosity driven strictly by the current horizon geometry:
/// `L_live(M) = alpha_h * (4 * pi * R_out(M)^2) * T_H(M)^2`.
/// Vanishes smoothly linearly in `(M - M_crit)` as `M -> M_crit^+` because `T_H(M) ~ sqrt(M - M_crit)`.
#[inline]
pub fn live_hayward_luminosity(m: f64, l0: f64, alpha_h: f64) -> f64 {
    if alpha_h <= 0.0 {
        return 0.0;
    }
    let g = solve_hayward_geometry(m, l0);
    if !g.has_horizons {
        return 0.0;
    }
    alpha_h * (4.0 * PI * g.r_out * g.r_out) * g.t_hawking * g.t_hawking
}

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

        let mut dg = [[[0.0_f64; 4]; 4]; 4];
        for a in 0..4 {
            for b in 0..4 {
                dg[0][a][b] = (-g_up2[a][b] + 8.0 * g_up1[a][b] - 8.0 * g_um1[a][b] + g_um2[a][b])
                    / (12.0 * hu);
                dg[1][a][b] = (-g_rp2[a][b] + 8.0 * g_rp1[a][b] - 8.0 * g_rm1[a][b] + g_rm2[a][b])
                    / (12.0 * hr);
                dg[2][a][b] = (-g_tp2[a][b] + 8.0 * g_tp1[a][b] - 8.0 * g_tm1[a][b] + g_tm2[a][b])
                    / (12.0 * hth);
                dg[3][a][b] = 0.0;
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

    let mut dgam = [[[[0.0_f64; 4]; 4]; 4]; 4];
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
                        if g_inv[a][e] == 0.0 {
                            continue;
                        }
                        for f in 0..4 {
                            if g_inv[b][f] == 0.0 {
                                continue;
                            }
                            for p in 0..4 {
                                if g_inv[c][p] == 0.0 {
                                    continue;
                                }
                                for q in 0..4 {
                                    if g_inv[d][q] == 0.0 {
                                        continue;
                                    }
                                    ru += g_inv[a][e]
                                        * g_inv[b][f]
                                        * g_inv[c][p]
                                        * g_inv[d][q]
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

    let k_vec = [1.0_f64, -0.5 * f0, 0.0_f64, 0.0_f64];
    let mut g_null_num = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            g_null_num += ein[a][b] * k_vec[a] * k_vec[b];
        }
    }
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

#[derive(Clone)]
pub struct BackreactionBeatSample {
    pub beat: usize,
    pub u: f64,
    pub m_dyn: f64,
    pub e_bath: f64,
    pub phi_out: f64,
    pub energy_err: f64,
    pub norm_err: f64,
    pub r_in: f64,
    pub r_out: f64,
    pub t_hawking: f64,
    pub k_core: f64,
    pub has_horizons: bool,
    pub emit_fraction: f64,
    pub origin_energy_frac: f64,
    pub outer_shell_energy_frac: f64,
}

pub struct BackreactionBathResult {
    pub label: String,
    pub bath_kind: String,
    pub boundary_mode: String,
    pub num_docks: usize,
    pub origin_interior_ports: usize,
    pub shell_counts: Vec<usize>,
    pub m0: f64,
    pub l0: f64,
    pub m_crit: f64,
    pub alpha_h: f64,
    pub du: f64,
    pub steps: usize,
    pub max_norm_err: f64,
    pub max_energy_err: f64,
    pub k_core_max: f64,
    pub peak_t_hawking: f64,
    pub final_t_hawking: f64,
    pub initial_m_dyn: f64,
    pub final_m_dyn: f64,
    pub final_excess_mass: f64,
    pub final_r_in: f64,
    pub final_r_out: f64,
    pub final_horizon_gap: f64,
    pub supercritical_beats: usize,
    pub supercritical_admissible_ok: usize,
    pub monotonic_mass_decay: bool,
    pub echo_reabsorption_beats: usize,
    pub max_echo_mass_kick: f64,
    pub beat1_origin_return_frac: f64,
    pub mean_origin_return_frac: f64,
    pub final_outer_shell_energy_frac: f64,
    pub samples: Vec<BackreactionBeatSample>,
}

/// Runs closed-loop dynamically backreacting Hayward-Vaidya evaporation coupled to an exact
/// 24-port unitary bath walk:
/// - Available evaporable mass `M_avail = M_0 - M_crit` is carried by `|psi_hor|^2`, so
///   `M(t) = M_crit + (M_0 - M_crit) |psi_hor(t)|^2` and `E_bath(t) = (M_0 - M_crit) ||psi_bath(t)||^2`.
/// - On each beat, live `M(t)` solves live `(R_in(t), R_out(t), T_H(t))`, computes closed-loop
///   Hawking luminosity `L_live(M(t))`, applies exact unitary Givens emission `U_emit(theta(M(t)))`,
///   and shifts `psi_bath` by the exact orthogonal `W(F_4)` coin + graph shift.
/// - Outgoing bath flux `Phi_out(t) = (E_bath(t+1) - E_bath(t)) / du` dynamically updates
///   `M(t+1) = max(M_crit, M(t) - du * Phi_out(t))` beat by beat!
pub fn run_closed_loop_backreacting_bath(
    label: &str,
    bath_kind: &str,
    graph: &DockGraph,
    opp: &[usize; 24],
    coin: &[[f64; 24]; 24],
    use_quadratic_phase_bdy: bool,
    m0: f64,
    l0: f64,
    alpha_h: f64,
    du: f64,
    steps: usize,
) -> BackreactionBathResult {
    let n = graph.num_docks;
    let dim = 24 * n;
    let m_crit = hayward_crit_mass(l0);
    let m_avail = (m0 - m_crit).max(0.0);
    let k_core_exact = 24.0 / (l0 * l0 * l0 * l0);

    let m_bdy = graph.num_boundary_ports;
    let mut bdy_cos = Vec::with_capacity(m_bdy);
    let mut bdy_sin = Vec::with_capacity(m_bdy);
    if use_quadratic_phase_bdy && m_bdy > 0 {
        let m_u = m_bdy as u128;
        let angle_scale = if m_bdy % 2 == 0 {
            PI / (m_bdy as f64)
        } else {
            2.0 * PI / (m_bdy as f64)
        };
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

    let mut hor_re = 1.0_f64;
    let mut hor_im = 0.0_f64;
    let mut bath_re = vec![0.0_f64; dim];
    let mut bath_im = vec![0.0_f64; dim];
    let mut next_re = vec![0.0_f64; dim];
    let mut next_im = vec![0.0_f64; dim];
    let inv_sqrt24 = (1.0 / 24.0_f64).sqrt();

    let mut m_dyn = m0;
    let mut prev_e_bath = 0.0_f64;
    let mut hawk_phase = 0.0_f64;
    let mut max_norm_err = 0.0_f64;
    let mut max_energy_err = 0.0_f64;
    let mut k_core_max = 0.0_f64;
    let mut peak_t_hawking = 0.0_f64;
    let mut super_beats = 0usize;
    let mut super_admiss = 0usize;
    let mut echo_reabs = 0usize;
    let mut max_echo_kick = 0.0_f64;
    let mut sum_origin_ret = 0.0_f64;
    let mut origin_samples = 0usize;
    let mut samples = Vec::with_capacity(steps + 1);

    let measure_bath = |b_re: &[f64], b_im: &[f64]| -> (f64, f64, f64) {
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
        (p_bath, p_origin, p_outer)
    };

    // Beat 0 snapshot
    {
        let hz0 = solve_hayward_geometry(m_dyn, l0);
        let k_core = hayward_kretschmann(m_dyn, l0, 0.0);
        k_core_max = k_core_max.max(k_core);
        peak_t_hawking = peak_t_hawking.max(hz0.t_hawking);
        if hz0.has_horizons {
            super_beats += 1;
            if hz0.three_horizon_admissible {
                super_admiss += 1;
            }
        }
        samples.push(BackreactionBeatSample {
            beat: 0,
            u: 0.0,
            m_dyn,
            e_bath: 0.0,
            phi_out: 0.0,
            energy_err: 0.0,
            norm_err: 0.0,
            r_in: hz0.r_in,
            r_out: hz0.r_out,
            t_hawking: hz0.t_hawking,
            k_core,
            has_horizons: hz0.has_horizons,
            emit_fraction: 0.0,
            origin_energy_frac: 0.0,
            outer_shell_energy_frac: 0.0,
        });
    }

    for step in 1..=steps {
        // Closed-loop emission coupling strictly from LIVE horizon mass M(t)
        let excess = (m_dyn - m_crit).max(0.0);
        let lum = live_hayward_luminosity(m_dyn, l0, alpha_h);
        let frac = if alpha_h > 0.0 && excess > 1e-12 {
            ((du * lum) / excess).clamp(0.0, 0.55)
        } else {
            0.0
        };
        hawk_phase += du * (PI / m_dyn.max(0.4));

        // 1. Exact unitary 2x2 Givens emitter coupling |hor> <-> |dock 0, s-wave>
        if frac > 0.0 {
            let sin_t = frac.sqrt();
            let cos_t = (1.0 - frac).sqrt();
            let cp = hawk_phase.cos();
            let sp = hawk_phase.sin();

            let mut sw_re = 0.0_f64;
            let mut sw_im = 0.0_f64;
            for s in 0..24 {
                sw_re += bath_re[s];
                sw_im += bath_im[s];
            }
            sw_re *= inv_sqrt24;
            sw_im *= inv_sqrt24;

            let em_sw_re = cp * sw_re + sp * sw_im;
            let em_sw_im = cp * sw_im - sp * sw_re;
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

        // 2. Exact unitary 24-port W(F_4) branching coin + graph shift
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

        // 3. Measure outgoing bath energy flux Phi_out(t) and update M(t+1) = max(M_crit, M(t) - du * Phi_out(t))
        let p_hor = hor_re * hor_re + hor_im * hor_im;
        let (p_bath, p_origin, p_outer) = measure_bath(&bath_re, &bath_im);
        let norm_err = (p_hor + p_bath - 1.0).abs();
        let e_bath = m_avail * p_bath;
        let phi_out = (e_bath - prev_e_bath) / du;
        let prev_m = m_dyn;
        let m_next = (prev_m - du * phi_out).max(m_crit);
        let m_unitary = m_crit + m_avail * p_hor;
        let energy_err = (m_next + e_bath - m0).abs().max((m_next - m_unitary).abs());

        m_dyn = m_next;
        prev_e_bath = e_bath;

        let hz = solve_hayward_geometry(m_dyn, l0);
        let k_core = hayward_kretschmann(m_dyn, l0, 0.0);
        assert!(
            (k_core - k_core_exact).abs() < 1e-11,
            "Hayward core curvature must remain finite 24/l0^4"
        );

        max_norm_err = max_norm_err.max(norm_err);
        max_energy_err = max_energy_err.max(energy_err);
        k_core_max = k_core_max.max(k_core);
        peak_t_hawking = peak_t_hawking.max(hz.t_hawking);

        let kick = m_dyn - prev_m;
        if kick > 1e-12 {
            echo_reabs += 1;
            if kick > max_echo_kick {
                max_echo_kick = kick;
            }
        }
        if hz.has_horizons {
            super_beats += 1;
            if hz.three_horizon_admissible {
                super_admiss += 1;
            }
        }

        let orig_frac = if p_bath > 1e-14 { p_origin / p_bath } else { 0.0 };
        let outer_frac = if p_bath > 1e-14 { p_outer / p_bath } else { 0.0 };
        if alpha_h > 0.0 {
            sum_origin_ret += orig_frac;
            origin_samples += 1;
        }
        let emit_fraction = if m_avail > 1e-12 {
            ((m0 - m_dyn) / m_avail).clamp(0.0, 1.0)
        } else {
            0.0
        };

        samples.push(BackreactionBeatSample {
            beat: step,
            u: (step as f64) * du,
            m_dyn,
            e_bath,
            phi_out,
            energy_err,
            norm_err,
            r_in: hz.r_in,
            r_out: hz.r_out,
            t_hawking: hz.t_hawking,
            k_core,
            has_horizons: hz.has_horizons,
            emit_fraction,
            origin_energy_frac: orig_frac,
            outer_shell_energy_frac: outer_frac,
        });
    }

    let last = samples.last().unwrap();
    let beat1_origin_return_frac = samples.get(1).map(|s| s.origin_energy_frac).unwrap_or(0.0);
    let boundary_mode = if use_quadratic_phase_bdy {
        "quadratic_gauss_phase"
    } else {
        "reflecting_plus_one"
    };

    BackreactionBathResult {
        label: label.to_string(),
        bath_kind: bath_kind.to_string(),
        boundary_mode: boundary_mode.to_string(),
        num_docks: graph.num_docks,
        origin_interior_ports: graph.origin_interior_ports,
        shell_counts: graph.shell_counts.clone(),
        m0,
        l0,
        m_crit,
        alpha_h,
        du,
        steps,
        max_norm_err,
        max_energy_err,
        k_core_max,
        peak_t_hawking,
        final_t_hawking: last.t_hawking,
        initial_m_dyn: m0,
        final_m_dyn: last.m_dyn,
        final_excess_mass: (last.m_dyn - m_crit).max(0.0),
        final_r_in: last.r_in,
        final_r_out: last.r_out,
        final_horizon_gap: (last.r_out - last.r_in).max(0.0),
        supercritical_beats: super_beats,
        supercritical_admissible_ok: super_admiss,
        monotonic_mass_decay: echo_reabs == 0,
        echo_reabsorption_beats: echo_reabs,
        max_echo_mass_kick: max_echo_kick,
        beat1_origin_return_frac,
        mean_origin_return_frac: if origin_samples > 0 {
            sum_origin_ret / (origin_samples as f64)
        } else {
            0.0
        },
        final_outer_shell_energy_frac: last.outer_shell_energy_frac,
        samples,
    }
}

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

// =================================================================================================
// 3. EXACT UNITARY BH + BATH QUANTUM REGISTER: LIVE PAGE CURVE & HAYDEN-PRESKILL PETZ RECOVERY
// =================================================================================================

#[derive(Clone, Copy, Debug, Default)]
pub struct C64 {
    pub re: f64,
    pub im: f64,
}

impl C64 {
    #[inline]
    pub const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    pub const fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    pub fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }
    #[inline]
    pub fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
    }
    #[inline]
    pub fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    #[inline]
    pub fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }
    #[inline]
    pub fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }
    #[inline]
    pub fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    pub fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
    #[inline]
    pub fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }
}

/// Exact complex Hermitian Jacobi eigendecomposition: returns `(eigenvalues, eigenvectors_by_col)`
/// where `A = V diag(vals) V^\dagger` and `v[row][col]` is entry `row` of eigenvector `col`.
pub fn hermitian_jacobi_eigs(mat: &[Vec<C64>]) -> (Vec<f64>, Vec<Vec<C64>>) {
    let n = mat.len();
    let mut a: Vec<Vec<C64>> = mat.to_vec();
    let mut v: Vec<Vec<C64>> = vec![vec![C64::zero(); n]; n];
    for i in 0..n {
        v[i][i] = C64::new(1.0, 0.0);
    }
    if n <= 1 {
        let vals = if n == 1 { vec![a[0][0].re] } else { vec![] };
        return (vals, v);
    }

    for _sweep in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p][q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                let r = apq.abs();
                if r < 1e-15 {
                    continue;
                }
                let app = a[p][p].re;
                let aqq = a[q][q].re;
                let phase = C64::new(apq.re / r, apq.im / r); // apq = r * phase
                let phase_conj = phase.conj();

                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;

                // Unitary rotation J on (p, q):
                // J_{pp} = c, J_{pq} = s * phase, J_{qp} = -s * phase_conj, J_{qq} = c
                // A' = J^\dagger A J
                let sp = phase.scale(s);
                let spc = phase_conj.scale(s);

                // Update off-diagonal rows/cols k != p, q
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k][p];
                    let akq = a[k][q];
                    let nkp = akp.scale(c).sub(akq.mul(spc));
                    let nkq = akp.mul(sp).add(akq.scale(c));
                    a[k][p] = nkp;
                    a[p][k] = nkp.conj();
                    a[k][q] = nkq;
                    a[q][k] = nkq.conj();
                }

                a[p][p] = C64::new(app - t * r, 0.0);
                a[q][q] = C64::new(aqq + t * r, 0.0);
                a[p][q] = C64::zero();
                a[q][p] = C64::zero();

                for k in 0..n {
                    let vkp = v[k][p];
                    let vkq = v[k][q];
                    v[k][p] = vkp.scale(c).sub(vkq.mul(spc));
                    v[k][q] = vkp.mul(sp).add(vkq.scale(c));
                }
            }
        }
    }

    let vals: Vec<f64> = (0..n).map(|i| a[i][i].re).collect();
    (vals, v)
}

fn von_neumann_bits(eigs: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for &lam in eigs {
        if lam > 1e-14 {
            s -= lam * lam.log2();
        }
    }
    s.max(0.0)
}

/// Apply exact deterministic single-qubit unitary `R_z(phi) R_y(theta) R_z(lam)` to qubit `q`
/// of an `n_qubits` statevector.
fn apply_1q_unitary(state: &mut [C64], q: usize, theta: f64, phi: f64, lam: f64) {
    let bit = 1usize << q;
    let c = (0.5 * theta).cos();
    let s = (0.5 * theta).sin();
    let e_pp = C64::cis(0.5 * (phi + lam));
    let e_pm = C64::cis(0.5 * (phi - lam));
    let u00 = e_pp.conj().scale(c);
    let u01 = e_pm.conj().scale(-s);
    let u10 = e_pm.scale(s);
    let u11 = e_pp.scale(c);

    let dim = state.len();
    let mut i = 0usize;
    while i < dim {
        if (i & bit) == 0 {
            let j = i | bit;
            let a = state[i];
            let b = state[j];
            state[i] = u00.mul(a).add(u01.mul(b));
            state[j] = u10.mul(a).add(u11.mul(b));
        }
        i += 1;
    }
}

/// Apply exact 2-qubit controlled-phase `diag(1, 1, 1, exp(i * chi))` on `(q0, q1)`.
fn apply_2q_cphase(state: &mut [C64], q0: usize, q1: usize, chi: f64) {
    let m = (1usize << q0) | (1usize << q1);
    let ph = C64::cis(chi);
    for (idx, amp) in state.iter_mut().enumerate() {
        if (idx & m) == m {
            *amp = amp.mul(ph);
        }
    }
}

/// Apply exact 2-qubit partial-SWAP unitary `exp(-i alpha (SWAP - I)/2)`? Even simpler and exact:
/// `U_pswap(alpha)` acts as identity on `|00>, |11>` and as unitary rotation
/// `[[cos(alpha), -i sin(alpha)], [-i sin(alpha), cos(alpha)]]` on `{|01>, |10>}`.
/// At `alpha = 0`: identity. At `alpha = pi/2`: `-i * SWAP` on `{|01>, |10>}` (moves excitation
/// completely from `q_a` into `q_b` with `|0>` left in `q_a` when `q_b` started in `|0>`!).
fn apply_partial_swap(state: &mut [C64], qa: usize, qb: usize, alpha: f64) {
    let ba = 1usize << qa;
    let bb = 1usize << qb;
    let c = alpha.cos();
    let ms = C64::new(0.0, -alpha.sin());
    let dim = state.len();
    for idx in 0..dim {
        if (idx & ba) != 0 && (idx & bb) == 0 {
            let partner = (idx ^ ba) | bb; // |0_a 1_b>
            let a = state[idx];
            let b = state[partner];
            state[idx] = a.scale(c).add(ms.mul(b));
            state[partner] = ms.mul(a).add(b.scale(c));
        }
    }
}

/// Deterministic algebraic unitary scrambler on active qubits `active[..]` (zero PRNG, pure prime-indexed
/// balanced superposition angles + brickwall controlled-Z + non-local pair entanglers, exact unitarity < 1e-14).
fn apply_deterministic_scrambler(state: &mut [C64], active: &[usize], round_tag: usize, depth: usize) {
    let m = active.len();
    if m == 0 {
        return;
    }
    let primes: [f64; 12] = [2.0, 3.0, 5.0, 7.0, 11.0, 13.0, 17.0, 19.0, 23.0, 29.0, 31.0, 37.0];
    for d in 0..depth {
        for (idx, &q) in active.iter().enumerate() {
            let k = round_tag * 37 + d * 13 + idx * 5 + 1;
            let p1 = primes[k % primes.len()];
            let p2 = primes[(k + 3) % primes.len()];
            let p3 = primes[(k + 7) % primes.len()];
            // Balanced superposition angle near pi/2 so |0...0> rapidly reaches near-Haar Page entropy
            let theta = 0.5 * PI + 0.35 * (p1.sqrt()).sin();
            let phi = 0.3819660112501051 * PI * p2.sqrt();
            let lam = 0.2718281828459045 * PI * p3.sqrt();
            apply_1q_unitary(state, q, theta, phi, lam);
        }
        if m >= 2 {
            let stride = 1 + (d % (m - 1));
            for i in 0..m {
                let j = (i + stride) % m;
                if i < j {
                    apply_2q_cphase(state, active[i], active[j], PI);
                }
            }
        }
    }
}

/// Exact bipartite von Neumann entropy `S(A)` (in bits) of a pure state `psi` on `n_qubits`
/// for subsystem `mask_a` (computed via the smaller of `A` or `B` by Schmidt symmetry!).
fn exact_bipartite_entropy_bits(psi: &[C64], n_qubits: usize, mask_a: usize) -> (f64, f64) {
    let bits_a: Vec<usize> = (0..n_qubits).filter(|&q| (mask_a & (1 << q)) != 0).collect();
    let bits_b: Vec<usize> = (0..n_qubits).filter(|&q| (mask_a & (1 << q)) == 0).collect();
    if bits_a.is_empty() || bits_b.is_empty() {
        return (0.0, 1.0);
    }
    let (small_bits, large_bits) = if bits_a.len() <= bits_b.len() {
        (&bits_a, &bits_b)
    } else {
        (&bits_b, &bits_a)
    };
    let d_s = 1usize << small_bits.len();
    let d_l = 1usize << large_bits.len();
    let mut amp = vec![vec![C64::zero(); d_l]; d_s];
    for (idx, &val) in psi.iter().enumerate() {
        let mut s_idx = 0usize;
        for (k, &q) in small_bits.iter().enumerate() {
            if (idx & (1 << q)) != 0 {
                s_idx |= 1 << k;
            }
        }
        let mut l_idx = 0usize;
        for (k, &q) in large_bits.iter().enumerate() {
            if (idx & (1 << q)) != 0 {
                l_idx |= 1 << k;
            }
        }
        amp[s_idx][l_idx] = val;
    }

    let mut rho = vec![vec![C64::zero(); d_s]; d_s];
    let mut tr_rho2 = 0.0_f64;
    for i in 0..d_s {
        for j in i..d_s {
            let mut sum = C64::zero();
            for l in 0..d_l {
                sum = sum.add(amp[i][l].mul(amp[j][l].conj()));
            }
            rho[i][j] = sum;
            rho[j][i] = sum.conj();
            if i == j {
                tr_rho2 += sum.re * sum.re;
            } else {
                tr_rho2 += 2.0 * sum.norm_sq();
            }
        }
    }
    let (eigs, _) = hermitian_jacobi_eigs(&rho);
    (von_neumann_bits(&eigs), tr_rho2)
}

#[derive(Clone)]
pub struct PageCurveBeatSample {
    pub beat: usize,
    pub u: f64,
    pub m_dyn: f64,
    pub r_out: f64,
    pub n_rad_eff: f64,
    pub n_bh_eff: f64,
    pub s_rad_unitary: f64,
    pub s_bh_unitary: f64,
    pub s_page_bound: f64,
    pub s_hawking_traceout: f64,
    pub hawking_purity: f64,
    pub global_purity: f64,
    pub subadditivity_ok: bool,
}

pub struct PageCurveResult {
    pub n_total_qubits: usize,
    pub remnant_area_fraction: f64,
    pub final_n_bh_remnant_qubits: f64,
    pub peak_beat: usize,
    pub peak_s_rad: f64,
    pub final_s_rad_unitary: f64,
    pub final_s_bh_remnant: f64,
    pub final_s_hawking_traceout: f64,
    pub final_hawking_purity: f64,
    pub max_purity_err: f64,
    pub max_schmidt_gap: f64,
    pub all_subadditivity_ok: bool,
    pub turnover_verified: bool,
    pub complete_evap_peak_beat: usize,
    pub complete_evap_peak_s_rad: f64,
    pub complete_evap_final_s_rad_unitary: f64,
    pub complete_evap_final_s_hawking_traceout: f64,
    pub complete_evap_final_hawking_purity: f64,
    pub complete_evap_turnover_verified: bool,
    pub samples: Vec<PageCurveBeatSample>,
}

/// Computes the explicit non-unitary Hawking thermal trace-out entropy and purity from
/// reduced density matrices: each of the `m_floor` fully emitted modes carries the `2 x 2`
/// maximally mixed state `rho_full = Tr_partner(|Phi+><Phi+|) = I_2 / 2`, while a partially
/// emitted mode with swap angle `alpha = (pi / 2) * frac` is constructed as a live 3-qubit
/// pair-creation state `|Psi_{P,M,A}(alpha)>` traced over `(P, M)` via exact Jacobi
/// eigendecomposition of its reduced density matrix.
fn hawking_mixed_traceout_entropy_and_purity(m_floor: usize, frac: f64) -> (f64, f64) {
    let rho_full = vec![
        vec![C64::new(0.5, 0.0), C64::zero()],
        vec![C64::zero(), C64::new(0.5, 0.0)],
    ];
    let (eigs_full, _) = hermitian_jacobi_eigs(&rho_full);
    let s_full = von_neumann_bits(&eigs_full);
    let p_full: f64 = eigs_full.iter().map(|e| e * e).sum();

    let mut s_tot = (m_floor as f64) * s_full;
    let mut p_tot = p_full.powi(m_floor as i32);

    if frac > 1e-12 {
        // 3 qubits: q0 = interior partner P, q1 = horizon mode M, q2 = exterior mode A.
        // Start in |Phi+>_{PM} |0>_A = (|000> + |110>) / sqrt(2), then apply U_pswap(M, A; alpha).
        let mut psi3 = vec![C64::zero(); 8];
        let inv_s2 = 1.0 / SQRT_2;
        psi3[0] = C64::new(inv_s2, 0.0); // |0_P 0_M 0_A>
        psi3[3] = C64::new(inv_s2, 0.0); // |1_P 1_M 0_A>
        apply_partial_swap(&mut psi3, 1, 2, 0.5 * PI * frac);
        let (s_part, p_part) = exact_bipartite_entropy_bits(&psi3, 3, 1 << 2);
        s_tot += s_part;
        p_tot *= p_part;
    }

    (s_tot, p_tot)
}

/// Evaluates an `N = 8` (+ 1 emission auxiliary = 9 qubits, `dim = 512`) deterministic unitary
/// BH + Radiation quantum register driven by the dynamical Hayward trajectory `R_out(t)`:
/// 1. **Primary Hayward extremal-remnant trajectory**: scales remaining BH qubit capacity by
///    the horizon area ratio `A(t) / A(0) = (R_out(t) / R_out(0))^2`, retaining the nonzero
///    extremal Hayward core (`M_crit = 1.299`, `R_ext = 1.732`) so `S_rad(t)` turns over past
///    Page time and plateaus at the nonzero remnant entanglement entropy `S_rad(end) = S_BH(end) > 0`.
/// 2. **Stylized complete-evaporation (`M -> 0`, zero-remnant) unitary Page benchmark**:
///    driven by normalized excess-mass progress `emit_fraction / max_emit` so `S_rad(end) -> 0`.
/// Both compare against an explicit mixed-state Hawking thermal trace-out reduced density matrix.
/// Note: the 9-qubit register uses the `{3,4,3,4}` bath geometry trajectory as a coupling dial
/// rather than extracting qubits directly from the single-particle bath wavefunction.
pub fn run_coupled_unitary_page_curve(bath_run: &BackreactionBathResult) -> PageCurveResult {
    let n_sys = 8usize;
    let aux_q = 8usize;
    let n_tot = n_sys + 1; // 9 qubits, dim = 512
    let dim = 1usize << n_tot;

    // Precompute exact unitary checkpoint states |Psi_m> after m = 0..8 complete emissions,
    // each time scrambling ONLY the remaining BH qubits {m, ..., 7} before emitting mode m.
    let mut checkpoints: Vec<Vec<C64>> = Vec::with_capacity(n_sys + 1);
    let mut psi = vec![C64::zero(); dim];
    psi[0] = C64::new(1.0, 0.0);
    let all_bh: Vec<usize> = (0..n_sys).collect();
    apply_deterministic_scrambler(&mut psi, &all_bh, 0, 5);
    checkpoints.push(psi.clone());

    for m in 0..n_sys {
        let rem_bh: Vec<usize> = ((m + 1)..n_sys).collect();
        if rem_bh.len() >= 2 {
            apply_deterministic_scrambler(&mut psi, &rem_bh, m + 1, 4);
        }
        checkpoints.push(psi.clone());
    }

    let eval_at = |n_rad_eff: f64| -> (f64, f64, f64, f64, f64, f64, bool) {
        let m_floor = (n_rad_eff.floor() as usize).min(n_sys);
        let frac = (n_rad_eff - (m_floor as f64)).clamp(0.0, 1.0);

        let mut st = checkpoints[m_floor].clone();
        let mut rad_mask = 0usize;
        for q in 0..m_floor {
            rad_mask |= 1 << q;
        }
        if m_floor < n_sys && frac > 1e-12 {
            let alpha = 0.5 * PI * frac;
            apply_partial_swap(&mut st, m_floor, aux_q, alpha);
            rad_mask |= 1 << aux_q;
        }

        let norm_sq: f64 = st.iter().map(|z| z.norm_sq()).sum();
        let global_purity = norm_sq * norm_sq;
        let (s_rad, _) = exact_bipartite_entropy_bits(&st, n_tot, rad_mask);
        let bh_mask = ((1usize << n_tot) - 1) ^ rad_mask;
        let (s_bh, _) = exact_bipartite_entropy_bits(&st, n_tot, bh_mask);
        let (s_hawk, p_hawk) = hawking_mixed_traceout_entropy_and_purity(m_floor, frac);

        let cut_bound = if m_floor < n_sys && frac > 1e-12 {
            ((m_floor + 1).min(n_sys - m_floor)) as f64
        } else {
            (m_floor.min(n_sys - m_floor)) as f64
        };
        let sub_ok = s_rad <= cut_bound + 1e-9 && s_rad >= -1e-12;
        (s_rad, s_bh, cut_bound, s_hawk, p_hawk, global_purity, sub_ok)
    };

    // 1. Primary Hayward extremal-remnant trajectory scaled by actual horizon area A(t) / A(0)
    let r_out_init = bath_run
        .samples
        .first()
        .map(|s| s.r_out)
        .unwrap_or(1.0)
        .max(1e-9);
    let area_init = r_out_init * r_out_init;
    let r_ext = 3.0_f64.sqrt() * bath_run.l0;
    let remnant_area_fraction = ((r_ext * r_ext) / area_init).clamp(0.0, 1.0);

    let mut samples = Vec::with_capacity(bath_run.samples.len());
    let mut max_purity_err = 0.0_f64;
    let mut max_schmidt_gap = 0.0_f64;
    let mut all_sub_ok = true;
    let mut peak_s_rad = -1.0_f64;
    let mut peak_beat = 0usize;

    for s in &bath_run.samples {
        let area_frac = ((s.r_out * s.r_out) / area_init).clamp(0.0, 1.0);
        let n_bh_eff = (n_sys as f64) * area_frac;
        let n_rad_eff = (n_sys as f64) - n_bh_eff;

        let (s_rad, s_bh, s_page_bound, s_hawk, p_hawk, global_purity, sub_ok) = eval_at(n_rad_eff);
        max_purity_err = max_purity_err.max((global_purity - 1.0).abs());
        max_schmidt_gap = max_schmidt_gap.max((s_rad - s_bh).abs());
        if !sub_ok {
            all_sub_ok = false;
        }
        if s_rad > peak_s_rad {
            peak_s_rad = s_rad;
            peak_beat = s.beat;
        }

        samples.push(PageCurveBeatSample {
            beat: s.beat,
            u: s.u,
            m_dyn: s.m_dyn,
            r_out: s.r_out,
            n_rad_eff,
            n_bh_eff,
            s_rad_unitary: s_rad,
            s_bh_unitary: s_bh,
            s_page_bound,
            s_hawking_traceout: s_hawk,
            hawking_purity: p_hawk,
            global_purity,
            subadditivity_ok: sub_ok,
        });
    }

    let last_rem = samples.last().expect("page curve samples non-empty");
    let final_s = last_rem.s_rad_unitary;
    let final_s_bh = last_rem.s_bh_unitary;
    let final_h = last_rem.s_hawking_traceout;
    let final_hp = last_rem.hawking_purity;
    let final_n_bh_remnant_qubits = last_rem.n_bh_eff;
    let turnover_verified = peak_s_rad > 3.0
        && peak_beat > 0
        && peak_beat < samples.len() - 1
        && final_s > 0.05
        && final_s < 0.5 * peak_s_rad
        && (final_s - final_s_bh).abs() < 1e-11
        && final_h > final_s + 5.0;

    // 2. Stylized complete-evaporation (M -> 0, zero-remnant) unitary Page benchmark
    let max_emit = bath_run
        .samples
        .iter()
        .map(|s| s.emit_fraction)
        .fold(0.0_f64, f64::max)
        .max(1e-9);
    let mut ce_peak_s = -1.0_f64;
    let mut ce_peak_beat = 0usize;
    let mut ce_final_s = 0.0_f64;
    let mut ce_final_h = 0.0_f64;
    let mut ce_final_hp = 1.0_f64;
    for s in &bath_run.samples {
        let progress = (s.emit_fraction / max_emit).clamp(0.0, 1.0);
        let n_rad_ce = (n_sys as f64) * progress;
        let (s_rad, s_bh, _, s_hawk, p_hawk, global_purity, sub_ok) = eval_at(n_rad_ce);
        max_purity_err = max_purity_err.max((global_purity - 1.0).abs());
        max_schmidt_gap = max_schmidt_gap.max((s_rad - s_bh).abs());
        if !sub_ok {
            all_sub_ok = false;
        }
        if s_rad > ce_peak_s {
            ce_peak_s = s_rad;
            ce_peak_beat = s.beat;
        }
        ce_final_s = s_rad;
        ce_final_h = s_hawk;
        ce_final_hp = p_hawk;
    }
    let ce_turnover_verified = ce_peak_s > 3.0
        && ce_peak_beat > 0
        && ce_peak_beat < bath_run.samples.len() - 1
        && ce_final_s < 1e-9
        && ce_final_h > 7.99;

    PageCurveResult {
        n_total_qubits: n_sys,
        remnant_area_fraction,
        final_n_bh_remnant_qubits,
        peak_beat,
        peak_s_rad,
        final_s_rad_unitary: final_s,
        final_s_bh_remnant: final_s_bh,
        final_s_hawking_traceout: final_h,
        final_hawking_purity: final_hp,
        max_purity_err,
        max_schmidt_gap,
        all_subadditivity_ok: all_sub_ok,
        turnover_verified,
        complete_evap_peak_beat: ce_peak_beat,
        complete_evap_peak_s_rad: ce_peak_s,
        complete_evap_final_s_rad_unitary: ce_final_s,
        complete_evap_final_s_hawking_traceout: ce_final_h,
        complete_evap_final_hawking_purity: ce_final_hp,
        complete_evap_turnover_verified: ce_turnover_verified,
        samples,
    }
}

#[derive(Clone)]
pub struct PetzStepSample {
    pub k_late_qubits: usize,
    pub f_petz_old_bh: f64,
    pub coherent_info_old_bh: f64,
    pub f_petz_young_bh: f64,
    pub coherent_info_young_bh: f64,
    pub f_petz_nonunitary_hawking: f64,
}

pub struct HaydenPreskillPetzResult {
    pub n_bh_qubits: usize,
    pub n_early_qubits: usize,
    pub scrambler_unitarity_err: f64,
    pub steps: Vec<PetzStepSample>,
}

/// Computes exact Hayden-Preskill Petz transpose recovery fidelity `F_Petz(k)` and coherent
/// information `I_c(R > Out)` for a 1-qubit diary `D` maximally entangled with reference `R`
/// dropped into:
/// - An **Old BH** (`n_E = 3` early radiation qubits maximally entangled with `n_B = 3` BH qubits,
///   total 8 qubits `dim = 256`),
/// - A **Young BH** control (`n_E = 0` early radiation, `n_B = 3` pure BH qubits, total 5 qubits),
/// - A **Non-unitary Hawking trace-out control** (`F_Petz = 0.25` constant).
///
/// Uses the exact Kraus Gram identity `V^\dagger rho_out^{-1/2} V = 2 G^{1/2}` where
/// `G = (1/2) V^\dagger V` has size at most `32 x 32`, yielding machine-precision exact `F_Petz`.
fn compute_exact_petz_from_pure_state(
    psi: &[C64],
    n_qubits: usize,
    ref_q: usize,
    b_rem_qubits: &[usize],
) -> (f64, f64) {
    let d_b = 1usize << b_rem_qubits.len();
    let out_qubits: Vec<usize> = (0..n_qubits)
        .filter(|&q| q != ref_q && !b_rem_qubits.contains(&q))
        .collect();
    let d_out = 1usize << out_qubits.len();
    let n_cols = 2 * d_b; // columns indexed by (a in 0..d_b, i in 0..2)

    // |Psi> = (1/sqrt(2)) sum_{i=0..1} |i>_R (sum_{a, out} (K_a)_{out, i} |out> |a>_Brem)
    // Hence (K_a)_{out, i} = sqrt(2) * psi[idx(i, out, a)]
    let mut v_cols: Vec<Vec<C64>> = vec![vec![C64::zero(); d_out]; n_cols];
    for (idx, &amp) in psi.iter().enumerate() {
        let i = if (idx & (1 << ref_q)) != 0 { 1usize } else { 0usize };
        let mut a = 0usize;
        for (k, &q) in b_rem_qubits.iter().enumerate() {
            if (idx & (1 << q)) != 0 {
                a |= 1 << k;
            }
        }
        let mut o = 0usize;
        for (k, &q) in out_qubits.iter().enumerate() {
            if (idx & (1 << q)) != 0 {
                o |= 1 << k;
            }
        }
        v_cols[2 * a + i][o] = amp.scale(SQRT_2);
    }

    // Gram matrix G = (1/2) V^\dagger V (Hermitian n_cols x n_cols)
    let mut gram = vec![vec![C64::zero(); n_cols]; n_cols];
    for c1 in 0..n_cols {
        for c2 in c1..n_cols {
            let mut sum = C64::zero();
            for o in 0..d_out {
                sum = sum.add(v_cols[c1][o].conj().mul(v_cols[c2][o]));
            }
            let val = sum.scale(0.5);
            gram[c1][c2] = val;
            gram[c2][c1] = val.conj();
        }
    }

    let (eigs, vecs) = hermitian_jacobi_eigs(&gram);
    // S(Out) = S(rho_out) = S(G) since rho_out = (1/2) V V^\dagger shares nonzero eigenvalues with G = (1/2) V^\dagger V
    let s_out = von_neumann_bits(&eigs);

    // M = 2 * G^{1/2} = 2 * W diag(sqrt(lam)) W^\dagger
    let mut m_mat = vec![vec![C64::zero(); n_cols]; n_cols];
    for r in 0..n_cols {
        for c in 0..n_cols {
            let mut s = C64::zero();
            for k in 0..n_cols {
                let lam = eigs[k];
                if lam > 1e-14 {
                    s = s.add(vecs[r][k].mul(vecs[c][k].conj()).scale(2.0 * lam.sqrt()));
                }
            }
            m_mat[r][c] = s;
        }
    }

    // F_Petz = (1/8) sum_{a, b} | sum_{i=0..1} M_{(b,i), (a,i)} |^2
    let mut sum_sq = 0.0_f64;
    for b in 0..d_b {
        for a in 0..d_b {
            let tr = m_mat[2 * b][2 * a].add(m_mat[2 * b + 1][2 * a + 1]);
            sum_sq += tr.norm_sq();
        }
    }
    let f_petz = (sum_sq / 8.0).clamp(0.0, 1.0);

    // S(R, Out) = S(B_rem) by global purity
    let mut b_mask = 0usize;
    for &q in b_rem_qubits {
        b_mask |= 1 << q;
    }
    let (s_brem, _) = exact_bipartite_entropy_bits(psi, n_qubits, b_mask);
    let coherent_info = s_out - s_brem;

    (f_petz, coherent_info)
}

pub fn run_hayden_preskill_petz_recovery() -> HaydenPreskillPetzResult {
    // Old BH layout (8 qubits):
    //   q0 = R (reference)
    //   q1 = D (diary), maximally entangled with R
    //   q2, q3, q4 = B (3 BH qubits), maximally entangled pairwise with q5, q6, q7 = E (early radiation)
    // Total BH' = {q1, q2, q3, q4} (4 qubits, dim = 16).
    let n_old = 8usize;
    let dim_old = 1usize << n_old;
    let mut psi_old = vec![C64::zero(); dim_old];
    let norm = 1.0 / 4.0_f64; // (1/sqrt(2))^4 = 1/4 for 4 Bell pairs
    for b0 in 0..2usize {
        for b1 in 0..2usize {
            for b2 in 0..2usize {
                for b3 in 0..2usize {
                    let idx = b0 | (b0 << 1) | (b1 << 2) | (b2 << 3) | (b3 << 4) | (b1 << 5) | (b2 << 6) | (b3 << 7);
                    psi_old[idx] = C64::new(norm, 0.0);
                }
            }
        }
    }
    let bh_qubits = [1usize, 2, 3, 4];
    apply_deterministic_scrambler(&mut psi_old, &bh_qubits, 77, 8);

    // Verify exact 16x16 unitarity of the deterministic scrambler directly on basis states
    let mut u_cols = Vec::with_capacity(16);
    for basis in 0..16usize {
        let mut st = vec![C64::zero(); 16];
        st[basis] = C64::new(1.0, 0.0);
        apply_deterministic_scrambler(&mut st, &[0, 1, 2, 3], 77, 8);
        u_cols.push(st);
    }
    let mut u_err_sq = 0.0_f64;
    for i in 0..16 {
        for j in 0..16 {
            let mut dot = C64::zero();
            for r in 0..16 {
                dot = dot.add(u_cols[i][r].conj().mul(u_cols[j][r]));
            }
            let target = if i == j { 1.0 } else { 0.0 };
            let diff = C64::new(dot.re - target, dot.im);
            u_err_sq += diff.norm_sq();
        }
    }
    let scrambler_unitarity_err = u_err_sq.sqrt();
    assert!(scrambler_unitarity_err < 1e-13, "Scrambler must be unitary");

    // Young BH control (5 qubits):
    //   q0 = R, q1 = D (Bell pair), q2, q3, q4 = pure |000> BH (no early radiation E)
    let n_young = 5usize;
    let mut psi_young = vec![C64::zero(); 1usize << n_young];
    let inv_s2 = 1.0 / SQRT_2;
    psi_young[0] = C64::new(inv_s2, 0.0); // |0_R 0_D 000>
    psi_young[3] = C64::new(inv_s2, 0.0); // |1_R 1_D 000>
    apply_deterministic_scrambler(&mut psi_young, &bh_qubits, 77, 8);

    let mut steps = Vec::with_capacity(5);
    for k in 0..=4usize {
        // Emit first k qubits of bh_qubits into Rad_late; remaining BH is bh_qubits[k..]
        let b_rem = &bh_qubits[k..];
        let (f_old, ic_old) = compute_exact_petz_from_pure_state(&psi_old, n_old, 0, b_rem);
        let (f_young, ic_young) = compute_exact_petz_from_pure_state(&psi_young, n_young, 0, b_rem);
        steps.push(PetzStepSample {
            k_late_qubits: k,
            f_petz_old_bh: f_old,
            coherent_info_old_bh: ic_old,
            f_petz_young_bh: f_young,
            coherent_info_young_bh: ic_young,
            f_petz_nonunitary_hawking: 0.25,
        });
    }

    HaydenPreskillPetzResult {
        n_bh_qubits: 4,
        n_early_qubits: 3,
        scrambler_unitarity_err,
        steps,
    }
}

// =================================================================================================
// 4. CURVED-OVERLAP LICHNEROWICZ INDUCED-GRAVITY SIGN AUDIT (m_0 IN [0.25, 1.50] + Spin(10))
// =================================================================================================

#[inline]
fn perm_mult4(a: usize, b: usize, c: usize, d: usize) -> f64 {
    let e01 = a == b;
    let e12 = b == c;
    let e23 = c == d;
    if e01 && e12 && e23 {
        1.0
    } else if (e01 && e12) || (e12 && e23) {
        4.0
    } else if e01 && e23 {
        6.0
    } else if e01 || e12 || e23 {
        12.0
    } else {
        24.0
    }
}

fn neville(pts: &[(f64, f64)]) -> f64 {
    let k = pts.len();
    let xs: Vec<f64> = pts.iter().map(|p| p.0).collect();
    let mut tab: Vec<f64> = pts.iter().map(|p| p.1).collect();
    for m in 1..k {
        for i in (m..k).rev() {
            tab[i] = (xs[i - m] * tab[i] - xs[i] * tab[i - 1]) / (xs[i - m] - xs[i]);
        }
    }
    tab[k - 1]
}

fn integrate_d4_bz_batch<F>(l: usize, n_cols: usize, mut accum_point: F) -> Vec<f64>
where
    F: FnMut(f64, f64, f64, &mut [f64]),
{
    let half = l / 2;
    let mut cos_tab = vec![0.0; half + 1];
    let mut sin_tab = vec![0.0; half + 1];
    let mut mult_tab = vec![0.0; half + 1];
    for i in 0..=half {
        let th = 2.0 * PI * (i as f64) / (l as f64);
        cos_tab[i] = th.cos();
        sin_tab[i] = th.sin();
        mult_tab[i] = if i == 0 || i == half { 1.0 } else { 2.0 };
    }
    let mut acc = vec![0.0; n_cols];
    for i0 in 0..=half {
        let c0 = cos_tab[i0];
        let s0 = sin_tab[i0];
        let m0 = mult_tab[i0];
        for i1 in i0..=half {
            let c1 = cos_tab[i1];
            let s1 = sin_tab[i1];
            let m01 = m0 * mult_tab[i1];
            let c01_sum = c0 + c1;
            let c01_prod = c0 * c1;
            for i2 in i1..=half {
                let c2 = cos_tab[i2];
                let s2 = sin_tab[i2];
                let m012 = m01 * mult_tab[i2];
                let c012_sum = c01_sum + c2;
                let pair012 = c01_prod + c01_sum * c2;
                for i3 in i2..=half {
                    if (i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0)
                        || (i0 == half && i1 == half && i2 == half && i3 == half)
                    {
                        continue;
                    }
                    let c3 = cos_tab[i3];
                    let s3 = sin_tab[i3];
                    let w = m012 * mult_tab[i3] * perm_mult4(i0, i1, i2, i3);
                    let lap_d4 = 4.0 - (2.0 / 3.0) * (pair012 + c012_sum * c3);
                    let sd0 = (1.0 / 3.0) * s0 * (c1 + c2 + c3);
                    let sd1 = (1.0 / 3.0) * s1 * (c0 + c2 + c3);
                    let sd2 = (1.0 / 3.0) * s2 * (c0 + c1 + c3);
                    let sd3 = (1.0 / 3.0) * s3 * (c0 + c1 + c2);
                    let s2_d = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;
                    accum_point(lap_d4, s2_d, w, &mut acc);
                }
            }
        }
    }
    let scale = 0.5 / (l as f64).powi(4);
    acc.into_iter().map(|v| v * scale).collect()
}

#[inline]
fn overlap_delta_and_klich(m0: f64, b: f64, s2: f64) -> (f64, f64) {
    let r2 = b * b + s2;
    let r = r2.sqrt();
    if b < 0.0 {
        let r_minus_b = r - b;
        let r_plus_b = s2 / r_minus_b;
        let delta_ov = 2.0 * m0 * m0 * (r_plus_b / r);
        let k_lich = if s2 > 1e-30 {
            (-b) * r_minus_b / (2.0 * r2 * s2)
        } else {
            0.0
        };
        (delta_ov, k_lich)
    } else {
        let r_plus_b = r + b;
        let delta_ov = 2.0 * m0 * m0 * (r_plus_b / r);
        let k_lich = -b / (2.0 * r2 * r_plus_b);
        (delta_ov, k_lich)
    }
}

/// 4D Seeley-DeWitt Weyl fermion induced-gravity weight under the continuum covariant-Laplacian
/// geometric term (`w_geom = -2`) plus the measured lattice Lichnerowicz scalar shift (`+3 * r_lich`):
/// `w_Weyl(r_lich) = -2 + 3 * r_lich`.
/// Calibration check: in the continuum IR (`r_lich = +1`), `-2 + 3 = +1`.
/// Note: computing the lattice covariant-Laplacian geometric curvature term `w_geom` on a genuinely
/// curved background remains an explicit Tier C open boundary.
#[inline]
pub fn weyl_seeley_dewitt_weight(r_lich: f64) -> f64 {
    -2.0 + 3.0 * r_lich
}

#[inline]
pub fn sakharov_neff(n0: f64, n_weyl: f64, n1: f64, xi: f64, r_lich: f64) -> f64 {
    n0 * (1.0 - 6.0 * xi) + n_weyl * weyl_seeley_dewitt_weight(r_lich) - 4.0 * n1
}

/// Exact minimum real scalar multiplicity `N_0,min(r_lich)` required for attractive `N_eff > 0`
/// in `Spin(10)` (`N_Weyl = 48`, `N_1 = 45`, `xi = 0`) under `w_Weyl = -2 + 3 * r_lich`:
/// `N_0,min = 4 * 45 - 48 * (-2 + 3 * r_lich) = 276 - 144 * r_lich`.
#[inline]
pub fn spin10_min_scalars_for_attractive(r_lich: f64) -> f64 {
    4.0 * 45.0 - 48.0 * weyl_seeley_dewitt_weight(r_lich)
}

#[derive(Clone)]
pub struct CurvedOverlapM0Row {
    pub m0: f64,
    pub r_lich_ov: f64,
    pub w_weyl: f64,
    pub spin10_n0_min: f64,
    pub neff_bare_fermion_16: f64,
    pub neff_bare_fermion_48: f64,
    pub neff_sm_plus_3nur: f64,
    pub neff_spin10_10h: f64,
    pub neff_spin10_220h: f64,
    pub neff_spin10_307h: f64,
    pub neff_spin10_472h: f64,
}

pub struct CurvedOverlapSpin10Audit {
    pub i0_coord: f64,
    pub max_fd_err: f64,
    pub m0_scan: Vec<CurvedOverlapM0Row>,
    pub m0_eq_1_r_lich: f64,
    pub m0_eq_1_w_weyl: f64,
    pub m0_eq_1_spin10_n0_min: f64,
    pub m0_eq_1_bare_fermion_repulsive: bool,
    pub m0_eq_1_sm_repulsive: bool,
    pub spin10_220h_repulsive_everywhere: bool,
    pub spin10_307h_repulsive_everywhere: bool,
    pub spin10_220h_positive_m0_window: Option<[f64; 2]>,
    pub spin10_307h_positive_m0_window: Option<[f64; 2]>,
    pub spin10_472h_positive_m0_window: Option<[f64; 2]>,
}

pub fn run_curved_overlap_spin10_m0_audit(is_smoke: bool) -> CurvedOverlapSpin10Audit {
    let grids: &[usize] = if is_smoke { &[16, 24, 32] } else { &[16, 24, 32, 48] };
    let m0_vals: [f64; 10] = [0.25, 0.40, 0.55, 0.70, 0.85, 1.00, 1.15, 1.30, 1.40, 1.50];

    // Finite-difference cross-check of K_lich at m_0 = 1.0 on L = 16
    let eps = 1e-6;
    let fd = integrate_d4_bz_batch(16, 2, |lap, s2, w, acc| {
        let b = 0.5 * lap - 1.0;
        let (_, k_an) = overlap_delta_and_klich(1.0, b, s2);
        let (dp, _) = overlap_delta_and_klich(1.0, b, s2 + eps);
        let (dm, _) = overlap_delta_and_klich(1.0, b, (s2 - eps).max(1e-18));
        let k_fd = if s2 > 10.0 * eps {
            (dp.ln() - dm.ln()) / (2.0 * eps)
        } else {
            k_an
        };
        acc[0] += w * k_an;
        acc[1] += w * k_fd;
    });
    let max_fd_err = (fd[0] - fd[1]).abs();

    let n_cols = 1 + m0_vals.len();
    let grid_rows: Vec<(usize, Vec<f64>)> = grids
        .iter()
        .map(|&l| {
            let vals = integrate_d4_bz_batch(l, n_cols, |lap, s2, w, acc| {
                acc[0] += w / lap;
                let half_lap = 0.5 * lap;
                for (j, &m0) in m0_vals.iter().enumerate() {
                    let b = half_lap - m0;
                    let (_, k_lich) = overlap_delta_and_klich(m0, b, s2);
                    acc[1 + j] += w * k_lich;
                }
            });
            (l, vals)
        })
        .collect();

    let mut extrap = Vec::with_capacity(n_cols);
    for c in 0..n_cols {
        let pts: Vec<(f64, f64)> = grid_rows
            .iter()
            .map(|(l, vals)| (1.0 / ((*l as f64) * (*l as f64)), vals[c]))
            .collect();
        extrap.push(neville(&pts));
    }

    let i0_coord = extrap[0];
    let mut m0_scan = Vec::with_capacity(m0_vals.len());
    let mut m0_eq_1_r_lich = 0.0_f64;

    let mut win220: Option<[f64; 2]> = None;
    let mut win307: Option<[f64; 2]> = None;
    let mut win472: Option<[f64; 2]> = None;

    let update_win = |win: &mut Option<[f64; 2]>, m0: f64| match win {
        None => *win = Some([m0, m0]),
        Some([lo, hi]) => {
            *lo = lo.min(m0);
            *hi = hi.max(m0);
        }
    };

    for (j, &m0) in m0_vals.iter().enumerate() {
        let r_lich = extrap[1 + j] / i0_coord;
        let w_weyl = weyl_seeley_dewitt_weight(r_lich);
        let spin10_n0_min = spin10_min_scalars_for_attractive(r_lich);
        if (m0 - 1.0).abs() < 1e-12 {
            m0_eq_1_r_lich = r_lich;
        }
        let n_b16 = sakharov_neff(0.0, 16.0, 0.0, 0.0, r_lich);
        let n_b48 = sakharov_neff(0.0, 48.0, 0.0, 0.0, r_lich);
        let n_sm = sakharov_neff(4.0, 48.0, 12.0, 0.0, r_lich);
        let n_10 = sakharov_neff(10.0, 48.0, 45.0, 0.0, r_lich);
        let n_220 = sakharov_neff(220.0, 48.0, 45.0, 0.0, r_lich);
        let n_307 = sakharov_neff(307.0, 48.0, 45.0, 0.0, r_lich);
        let n_472 = sakharov_neff(472.0, 48.0, 45.0, 0.0, r_lich);
        if n_220 > 0.0 {
            update_win(&mut win220, m0);
        }
        if n_307 > 0.0 {
            update_win(&mut win307, m0);
        }
        if n_472 > 0.0 {
            update_win(&mut win472, m0);
        }
        m0_scan.push(CurvedOverlapM0Row {
            m0,
            r_lich_ov: r_lich,
            w_weyl,
            spin10_n0_min,
            neff_bare_fermion_16: n_b16,
            neff_bare_fermion_48: n_b48,
            neff_sm_plus_3nur: n_sm,
            neff_spin10_10h: n_10,
            neff_spin10_220h: n_220,
            neff_spin10_307h: n_307,
            neff_spin10_472h: n_472,
        });
    }

    let spin10_220h_repulsive_everywhere = m0_scan.iter().all(|r| r.neff_spin10_220h < 0.0);
    let spin10_307h_repulsive_everywhere = m0_scan.iter().all(|r| r.neff_spin10_307h < 0.0);

    CurvedOverlapSpin10Audit {
        i0_coord,
        max_fd_err,
        m0_scan,
        m0_eq_1_r_lich,
        m0_eq_1_w_weyl: weyl_seeley_dewitt_weight(m0_eq_1_r_lich),
        m0_eq_1_spin10_n0_min: spin10_min_scalars_for_attractive(m0_eq_1_r_lich),
        m0_eq_1_bare_fermion_repulsive: sakharov_neff(0.0, 48.0, 0.0, 0.0, m0_eq_1_r_lich) < 0.0,
        m0_eq_1_sm_repulsive: sakharov_neff(4.0, 48.0, 12.0, 0.0, m0_eq_1_r_lich) < 0.0,
        spin10_220h_repulsive_everywhere,
        spin10_307h_repulsive_everywhere,
        spin10_220h_positive_m0_window: win220,
        spin10_307h_positive_m0_window: win307,
        spin10_472h_positive_m0_window: win472,
    }
}
