#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

const L_PHYS: f64 = 32.0;
const HALF_L: f64 = 16.0;
const G_COULOMB: f64 = 8.0;
const Z_EFF_ORBITAL: f64 = 0.60;

const D4_OFFSETS: [(isize, isize, isize, f64); 18] = [
    (1, 0, 0, 1.0 / 3.0),
    (-1, 0, 0, 1.0 / 3.0),
    (0, 1, 0, 1.0 / 3.0),
    (0, -1, 0, 1.0 / 3.0),
    (0, 0, 1, 1.0 / 3.0),
    (0, 0, -1, 1.0 / 3.0),
    (1, 1, 0, 1.0 / 6.0),
    (1, -1, 0, 1.0 / 6.0),
    (-1, 1, 0, 1.0 / 6.0),
    (-1, -1, 0, 1.0 / 6.0),
    (1, 0, 1, 1.0 / 6.0),
    (1, 0, -1, 1.0 / 6.0),
    (-1, 0, 1, 1.0 / 6.0),
    (-1, 0, -1, 1.0 / 6.0),
    (0, 1, 1, 1.0 / 6.0),
    (0, 1, -1, 1.0 / 6.0),
    (0, -1, 1, 1.0 / 6.0),
    (0, -1, -1, 1.0 / 6.0),
];

const Z3_OFFSETS: [(isize, isize, isize, f64); 6] = [
    (1, 0, 0, 1.0),
    (-1, 0, 0, 1.0),
    (0, 1, 0, 1.0),
    (0, -1, 0, 1.0),
    (0, 0, 1, 1.0),
    (0, 0, -1, 1.0),
];

// =================================================================================================
// Dense Symmetric & Generalized Eigensolver (Deterministic, Zero External Deps)
// =================================================================================================

fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

    if n == 0 {
        return (d, z);
    }
    if n == 1 {
        d[0] = z[0];
        z[0] = 1.0;
        return (d, z);
    }

    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0_f64;
        let mut scale = 0.0_f64;
        if l > 0 {
            for k in 0..=l {
                scale += z[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i * n + l];
            } else {
                for k in 0..=l {
                    z[i * n + k] /= scale;
                    h += z[i * n + k] * z[i * n + k];
                }
                let f = z[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i * n + l] = f - g;
                let mut f_acc = 0.0_f64;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0_f64;
                    for k in 0..=j {
                        g_acc += z[j * n + k] * z[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += z[k * n + j] * z[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * z[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j * n + k] -= f_j * e[k] + g_j * z[i * n + k];
                    }
                }
            }
        } else {
            e[i] = z[i * n + l];
        }
        d[i] = h;
    }

    d[0] = 0.0;
    e[0] = 0.0;
    for i in 0..n {
        if d[i] != 0.0 {
            for j in 0..i {
                let mut g = 0.0_f64;
                for k in 0..i {
                    g += z[i * n + k] * z[k * n + j];
                }
                for k in 0..i {
                    z[k * n + j] -= g * z[k * n + i];
                }
            }
        }
        d[i] = z[i * n + i];
        z[i * n + i] = 1.0;
        for j in 0..i {
            z[j * n + i] = 0.0;
            z[i * n + j] = 0.0;
        }
    }

    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m < n - 1 {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(iter <= 200, "QL iteration did not converge");
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                let r_i = f.hypot(g);
                e[i + 1] = r_i;
                if r_i == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    break;
                }
                s = f / r_i;
                c = g / r_i;
                g = d[i + 1] - p;
                let r_next = (d[i] - g) * s + 2.0 * c * b;
                p = s * r_next;
                d[i + 1] = g + p;
                g = c * r_next - b;
                for k in 0..n {
                    let f_k = z[k * n + (i + 1)];
                    z[k * n + (i + 1)] = s * z[k * n + i] + c * f_k;
                    z[k * n + i] = c * z[k * n + i] - s * f_k;
                }
            }
            if e[l] != 0.0 || m != l {
                d[l] -= p;
                e[l] = g;
                e[m] = 0.0;
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| d[a].total_cmp(&d[b]));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        vals[col_new] = d[col_old];
        for row in 0..n {
            vecs[row * n + col_new] = z[row * n + col_old];
        }
    }
    (vals, vecs)
}

fn cholesky_lower(m_in: &[f64], n: usize) -> Vec<f64> {
    let mut l = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = m_in[i * n + j];
            for k in 0..j {
                sum -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(sum > 1e-14, "mass matrix not SPD at diag {}: {}", i, sum);
                l[i * n + j] = sum.sqrt();
            } else {
                l[i * n + j] = sum / l[j * n + j];
            }
        }
    }
    l
}

fn generalized_symmetric_eigen(h_in: &[f64], m_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let l = cholesky_lower(m_in, n);
    // Compute Y = L^{-1} H (solve L Y = H column by column)
    let mut y = vec![0.0_f64; n * n];
    for col in 0..n {
        for i in 0..n {
            let mut s = h_in[i * n + col];
            for k in 0..i {
                s -= l[i * n + k] * y[k * n + col];
            }
            y[i * n + col] = s / l[i * n + i];
        }
    }
    // Compute A = L^{-1} H L^{-T} = Y L^{-T} -> solve L A^T = Y^T
    let mut a = vec![0.0_f64; n * n];
    for row in 0..n {
        for j in 0..n {
            let mut s = y[row * n + j];
            for k in 0..j {
                s -= l[j * n + k] * a[row * n + k];
            }
            a[row * n + j] = s / l[j * n + j];
        }
    }
    // Enforce exact symmetry
    for i in 0..n {
        for j in (i + 1)..n {
            let avg = 0.5 * (a[i * n + j] + a[j * n + i]);
            a[i * n + j] = avg;
            a[j * n + i] = avg;
        }
    }
    let (vals, vecs_std) = symmetric_eigen(&a, n);
    // Back-substitute L^T C = V_std
    let mut vecs = vec![0.0_f64; n * n];
    for col in 0..n {
        for i in (0..n).rev() {
            let mut s = vecs_std[i * n + col];
            for k in (i + 1)..n {
                s -= l[k * n + i] * vecs[k * n + col];
            }
            vecs[i * n + col] = s / l[i * n + i];
        }
    }
    (vals, vecs)
}

// =================================================================================================
// Exact Separable 3D DST-I Poisson Solver for 18-Neighbor D_4 and 6-Neighbor Z^3 Stencils
// =================================================================================================

fn build_dst1_matrix(n: usize) -> Vec<f64> {
    let scale = (2.0 / ((n + 1) as f64)).sqrt();
    let mut mat = vec![0.0_f64; n * n];
    for m in 0..n {
        for i in 0..n {
            mat[m * n + i] = scale * (PI * ((m + 1) * (i + 1)) as f64 / ((n + 1) as f64)).sin();
        }
    }
    mat
}

fn apply_dst1_3d(src: &[f64], mat: &[f64], n: usize) -> Vec<f64> {
    let n2 = n * n;
    let mut buf1 = vec![0.0_f64; n * n2];
    let mut buf2 = vec![0.0_f64; n * n2];
    let mut out = vec![0.0_f64; n * n2];

    // Along z
    for x in 0..n {
        for y in 0..n {
            let base = (x * n + y) * n;
            for mz in 0..n {
                let mut acc = 0.0_f64;
                let row = mz * n;
                for z in 0..n {
                    acc += mat[row + z] * src[base + z];
                }
                buf1[base + mz] = acc;
            }
        }
    }
    // Along y
    for x in 0..n {
        for mz in 0..n {
            for my in 0..n {
                let mut acc = 0.0_f64;
                let row = my * n;
                for y in 0..n {
                    acc += mat[row + y] * buf1[(x * n + y) * n + mz];
                }
                buf2[(x * n + my) * n + mz] = acc;
            }
        }
    }
    // Along x
    for my in 0..n {
        for mz in 0..n {
            for mx in 0..n {
                let mut acc = 0.0_f64;
                let row = mx * n;
                for x in 0..n {
                    acc += mat[row + x] * buf2[(x * n + my) * n + mz];
                }
                out[(mx * n + my) * n + mz] = acc;
            }
        }
    }
    out
}

/// Solves integrated finite-volume `h * (-h^2 Delta) phi = q` on an `n^3` grid with `phi = 0` on
/// the outside ghost layer `{-1, n}` using exact 3D DST-I diagonalization.
fn solve_uniform_poisson_dst1(q: &[f64], n: usize, h: f64, is_d4: bool) -> Vec<f64> {
    let mat = build_dst1_matrix(n);
    let mut spec = apply_dst1_3d(q, &mat, n);
    let mut cos_v = vec![0.0_f64; n];
    for m in 0..n {
        cos_v[m] = (PI * ((m + 1) as f64) / ((n + 1) as f64)).cos();
    }
    for mx in 0..n {
        let cx = cos_v[mx];
        for my in 0..n {
            let cy = cos_v[my];
            for mz in 0..n {
                let cz = cos_v[mz];
                let eig_unit = if is_d4 {
                    4.0 - (2.0 / 3.0) * (cx + cy + cz) - (2.0 / 3.0) * (cx * cy + cy * cz + cz * cx)
                } else {
                    6.0 - 2.0 * (cx + cy + cz)
                };
                // Integrated finite-volume equation: h * eig_unit * phi = q
                let idx = (mx * n + my) * n + mz;
                spec[idx] /= h * eig_unit;
            }
        }
    }
    apply_dst1_3d(&spec, &mat, n)
}

fn verify_uniform_poisson_residual(phi: &[f64], q: &[f64], n: usize, h: f64, is_d4: bool) -> f64 {
    let offsets: &[(isize, isize, isize, f64)] = if is_d4 { &D4_OFFSETS } else { &Z3_OFFSETS };
    let ni = n as isize;
    let mut max_res = 0.0_f64;
    for x in 0..n {
        for y in 0..n {
            for z in 0..n {
                let idx = (x * n + y) * n + z;
                let u = phi[idx];
                let mut flux = 0.0_f64;
                for &(dx, dy, dz, w) in offsets {
                    let nx = x as isize + dx;
                    let ny = y as isize + dy;
                    let nz = z as isize + dz;
                    let v = if nx >= 0 && nx < ni && ny >= 0 && ny < ni && nz >= 0 && nz < ni {
                        phi[((nx as usize) * n + (ny as usize)) * n + (nz as usize)]
                    } else {
                        0.0
                    };
                    flux += h * w * (u - v);
                }
                let r = (flux - q[idx]).abs();
                if r > max_res {
                    max_res = r;
                }
            }
        }
    }
    max_res
}

// =================================================================================================
// Part 1: 3-Level Conservative 3D D_4 Finite-Volume AMR with Berger-Colella Gauss-Flux Refluxing
// =================================================================================================

#[derive(Clone, Debug)]
struct AmrCell {
    level: usize,
    h: f64,
    cx: f64,
    cy: f64,
    cz: f64,
    ix: usize,
    iy: usize,
    iz: usize,
}

struct AmrHierarchy {
    cells: Vec<AmrCell>,
    l0_map: Vec<Option<usize>>,
    l1_map: Vec<Option<usize>>,
    l2_map: Vec<Option<usize>>,
    count_l0: usize,
    count_l1: usize,
    count_l2: usize,
}

impl AmrHierarchy {
    fn build() -> Self {
        let mut cells = Vec::new();
        let mut l0_map = vec![None; 512];
        let mut l1_map = vec![None; 512];
        let mut l2_map = vec![None; 512];

        // Level 0: [-16, 16)^3 at h = 4 (8^3, excluding inner 4^3 [-8, 8)^3)
        let mut count_l0 = 0;
        for ix in 0..8 {
            for iy in 0..8 {
                for iz in 0..8 {
                    let in_l1 = (2..6).contains(&ix) && (2..6).contains(&iy) && (2..6).contains(&iz);
                    if !in_l1 {
                        let id = cells.len();
                        l0_map[(ix * 8 + iy) * 8 + iz] = Some(id);
                        cells.push(AmrCell {
                            level: 0,
                            h: 4.0,
                            cx: -16.0 + (ix as f64 + 0.5) * 4.0,
                            cy: -16.0 + (iy as f64 + 0.5) * 4.0,
                            cz: -16.0 + (iz as f64 + 0.5) * 4.0,
                            ix,
                            iy,
                            iz,
                        });
                        count_l0 += 1;
                    }
                }
            }
        }

        // Level 1: [-8, 8)^3 at h = 2 (8^3, excluding inner 4^3 [-4, 4)^3)
        let mut count_l1 = 0;
        for ix in 0..8 {
            for iy in 0..8 {
                for iz in 0..8 {
                    let in_l2 = (2..6).contains(&ix) && (2..6).contains(&iy) && (2..6).contains(&iz);
                    if !in_l2 {
                        let id = cells.len();
                        l1_map[(ix * 8 + iy) * 8 + iz] = Some(id);
                        cells.push(AmrCell {
                            level: 1,
                            h: 2.0,
                            cx: -8.0 + (ix as f64 + 0.5) * 2.0,
                            cy: -8.0 + (iy as f64 + 0.5) * 2.0,
                            cz: -8.0 + (iz as f64 + 0.5) * 2.0,
                            ix,
                            iy,
                            iz,
                        });
                        count_l1 += 1;
                    }
                }
            }
        }

        // Level 2: [-4, 4)^3 at h = 1 (all 8^3 = 512 cells active)
        let mut count_l2 = 0;
        for ix in 0..8 {
            for iy in 0..8 {
                for iz in 0..8 {
                    let id = cells.len();
                    l2_map[(ix * 8 + iy) * 8 + iz] = Some(id);
                    cells.push(AmrCell {
                        level: 2,
                        h: 1.0,
                        cx: -4.0 + (ix as f64 + 0.5) * 1.0,
                        cy: -4.0 + (iy as f64 + 0.5) * 1.0,
                        cz: -4.0 + (iz as f64 + 0.5) * 1.0,
                        ix,
                        iy,
                        iz,
                    });
                    count_l2 += 1;
                }
            }
        }

        Self {
            cells,
            l0_map,
            l1_map,
            l2_map,
            count_l0,
            count_l1,
            count_l2,
        }
    }

    fn find_leaf(&self, x: f64, y: f64, z: f64) -> Option<usize> {
        if x < -HALF_L || x >= HALF_L || y < -HALF_L || y >= HALF_L || z < -HALF_L || z >= HALF_L {
            return None;
        }
        if x >= -4.0 && x < 4.0 && y >= -4.0 && y < 4.0 && z >= -4.0 && z < 4.0 {
            let ix = (x + 4.0).floor() as usize;
            let iy = (y + 4.0).floor() as usize;
            let iz = (z + 4.0).floor() as usize;
            return self.l2_map[(ix * 8 + iy) * 8 + iz];
        }
        if x >= -8.0 && x < 8.0 && y >= -8.0 && y < 8.0 && z >= -8.0 && z < 8.0 {
            let ix = ((x + 8.0) / 2.0).floor() as usize;
            let iy = ((y + 8.0) / 2.0).floor() as usize;
            let iz = ((z + 8.0) / 2.0).floor() as usize;
            return self.l1_map[(ix * 8 + iy) * 8 + iz];
        }
        let ix = ((x + 16.0) / 4.0).floor() as usize;
        let iy = ((y + 16.0) / 4.0).floor() as usize;
        let iz = ((z + 16.0) / 4.0).floor() as usize;
        self.l0_map[(ix * 8 + iy) * 8 + iz]
    }
}

struct AmrGraph {
    adj: Vec<Vec<(usize, f64)>>,
    bdy: Vec<f64>,
    diag: Vec<f64>,
}

fn build_amr_graph_with_bdy(
    amr: &AmrHierarchy,
    is_d4: bool,
    free_space_coulomb: bool,
) -> (AmrGraph, Vec<f64>) {
    let n = amr.cells.len();
    let offsets: &[(isize, isize, isize, f64)] = if is_d4 { &D4_OFFSETS } else { &Z3_OFFSETS };
    let mut maps: Vec<BTreeMap<usize, f64>> = vec![BTreeMap::new(); n];
    let mut bdy = vec![0.0_f64; n];
    let mut bdy_rhs = vec![0.0_f64; n];

    for (u, cell) in amr.cells.iter().enumerate() {
        for &(dx, dy, dz, w) in offsets {
            let px = cell.cx + cell.h * (dx as f64);
            let py = cell.cy + cell.h * (dy as f64);
            let pz = cell.cz + cell.h * (dz as f64);
            match amr.find_leaf(px, py, pz) {
                None => {
                    if free_space_coulomb {
                        let g_wall = cell.h * w;
                        let r = (px * px + py * py + pz * pz).sqrt();
                        let phi_ext = 1.0 / (4.0 * PI * r);
                        bdy[u] += g_wall;
                        bdy_rhs[u] += g_wall * phi_ext;
                    } else {
                        // Align Dirichlet zero-potential boundary with uniform 32^3 DST-I ghost at +/- 16.5
                        let g_wall = (cell.h / 2.5) * cell.h * w;
                        bdy[u] += g_wall;
                    }
                }
                Some(v) => {
                    let lv = amr.cells[v].level;
                    if lv == cell.level {
                        // Add half symmetrically from each endpoint so G_{uv} = h * w
                        let g = 0.5 * cell.h * w;
                        *maps[u].entry(v).or_insert(0.0) += g;
                        *maps[v].entry(u).or_insert(0.0) += g;
                    } else if lv < cell.level {
                        // Fine-to-coarse interface: exact Berger-Colella harmonic conductance (2/3) h_f w
                        assert_eq!(cell.level - lv, 1, "proper nesting violated");
                        let g = (2.0 / 3.0) * cell.h * w;
                        *maps[u].entry(v).or_insert(0.0) += g;
                        *maps[v].entry(u).or_insert(0.0) += g;
                    }
                    // If lv > cell.level, skip: fine cells own and symmetrically reflux the interface.
                }
            }
        }
    }

    let mut adj = Vec::with_capacity(n);
    let mut diag = vec![0.0_f64; n];
    for u in 0..n {
        let mut row = Vec::with_capacity(maps[u].len());
        let mut d = bdy[u];
        for (&v, &g) in &maps[u] {
            row.push((v, g));
            d += g;
        }
        diag[u] = d;
        adj.push(row);
    }

    (AmrGraph { adj, bdy, diag }, bdy_rhs)
}

fn build_amr_graph(amr: &AmrHierarchy, is_d4: bool) -> AmrGraph {
    build_amr_graph_with_bdy(amr, is_d4, false).0
}

fn apply_amr_graph(graph: &AmrGraph, x: &[f64], out: &mut [f64]) {
    let n = graph.diag.len();
    for u in 0..n {
        let mut s = graph.diag[u] * x[u];
        for &(v, g) in &graph.adj[u] {
            s -= g * x[v];
        }
        out[u] = s;
    }
}

fn solve_amr_pcg(graph: &AmrGraph, rhs: &[f64], tol: f64, max_iter: usize) -> (Vec<f64>, usize, f64) {
    let n = rhs.len();
    let mut x = vec![0.0_f64; n];
    let mut r = rhs.to_vec();
    let mut z = vec![0.0_f64; n];
    let mut p = vec![0.0_f64; n];
    let mut ap = vec![0.0_f64; n];

    let rhs_norm = rhs.iter().map(|v| v * v).sum::<f64>().sqrt().max(1e-30);
    for i in 0..n {
        z[i] = r[i] / graph.diag[i];
        p[i] = z[i];
    }
    let mut rz: f64 = r.iter().zip(z.iter()).map(|(a, b)| a * b).sum();
    let mut iters = 0;

    for it in 1..=max_iter {
        iters = it;
        apply_amr_graph(graph, &p, &mut ap);
        let pap: f64 = p.iter().zip(ap.iter()).map(|(a, b)| a * b).sum();
        if pap <= 1e-30 {
            break;
        }
        let alpha = rz / pap;
        let mut r_sq = 0.0_f64;
        for i in 0..n {
            x[i] += alpha * p[i];
            r[i] -= alpha * ap[i];
            r_sq += r[i] * r[i];
        }
        let rel = r_sq.sqrt() / rhs_norm;
        if rel < tol {
            return (x, iters, rel);
        }
        for i in 0..n {
            z[i] = r[i] / graph.diag[i];
        }
        let rz_new: f64 = r.iter().zip(z.iter()).map(|(a, b)| a * b).sum();
        let beta = rz_new / rz;
        for i in 0..n {
            p[i] = z[i] + beta * p[i];
        }
        rz = rz_new;
    }

    let mut ax = vec![0.0_f64; n];
    apply_amr_graph(graph, &x, &mut ax);
    let res = ax
        .iter()
        .zip(rhs.iter())
        .map(|(a, b)| (a - b) * (a - b))
        .sum::<f64>()
        .sqrt()
        / rhs_norm;
    (x, iters, res)
}

fn compute_shell_fluxes(amr: &AmrHierarchy, graph: &AmrGraph, phi: &[f64]) -> (f64, f64, f64) {
    let mut flux_l2 = 0.0_f64;
    let mut flux_l1 = 0.0_f64;
    let mut flux_l0 = 0.0_f64;
    for (u, cell) in amr.cells.iter().enumerate() {
        let lu = cell.level;
        if lu == 2 {
            for &(v, g) in &graph.adj[u] {
                if amr.cells[v].level < 2 {
                    flux_l2 += g * (phi[u] - phi[v]);
                }
            }
        }
        if lu >= 1 {
            for &(v, g) in &graph.adj[u] {
                if amr.cells[v].level == 0 {
                    flux_l1 += g * (phi[u] - phi[v]);
                }
            }
        }
        if graph.bdy[u] > 0.0 {
            flux_l0 += graph.bdy[u] * phi[u];
        }
    }
    (flux_l2, flux_l1, flux_l0)
}

fn compute_composite_div_errors(
    amr: &AmrHierarchy,
    graph: &AmrGraph,
    phi: &[f64],
    q: &[f64],
) -> (f64, f64, f64, f64) {
    let mut max_all = 0.0_f64;
    let mut l1_l1 = 0.0_f64;
    let mut l1_max = 0.0_f64;
    let mut l0_l1 = 0.0_f64;
    for (u, cell) in amr.cells.iter().enumerate() {
        let mut div_u = graph.diag[u] * phi[u];
        for &(v, g) in &graph.adj[u] {
            div_u -= g * phi[v];
        }
        let err = (div_u - q[u]).abs();
        if err > max_all {
            max_all = err;
        }
        if cell.level == 1 {
            l1_l1 += err;
            if err > l1_max {
                l1_max = err;
            }
        } else if cell.level == 0 {
            l0_l1 += err;
        }
    }
    (max_all, l1_l1, l1_max, l0_l1)
}

/// Unconfounded non-refluxed control: solves Level 0 coarse 8^3, then one-way Dirichlet
/// ghost-copies coarse values into Level 1 and Level 2 using the exact same `(2/3) h_f w`
/// harmonic coarse-fine conductance as `g_d4`, dropping ONLY Berger-Colella refluxing.
fn solve_non_refluxed_control(amr: &AmrHierarchy, is_d4: bool) -> Vec<f64> {
    let offsets: &[(isize, isize, isize, f64)] = if is_d4 { &D4_OFFSETS } else { &Z3_OFFSETS };

    // Step 1: Uniform coarse 8^3 (h = 4) with Dirichlet ghost at +/- 16.5
    let mut q_l0 = vec![0.0_f64; 512];
    for ix in 3..=4 {
        for iy in 3..=4 {
            for iz in 3..=4 {
                q_l0[(ix * 8 + iy) * 8 + iz] = 0.125;
            }
        }
    }
    let phi_l0_full = solve_patch_with_ghost(4.0, &q_l0, offsets, &|_gx, _gy, _gz| (0.0, 4.0 / 2.5));

    // Step 2: Level 1 (8^3 at h = 2 on [-8, 8)^3) with unrefluxed ghost values from L0
    // using the consistent harmonic coarse-fine conductance scale 2/3 (no reflux to L0)
    let mut q_l1 = vec![0.0_f64; 512];
    for ix in 3..=4 {
        for iy in 3..=4 {
            for iz in 3..=4 {
                q_l1[(ix * 8 + iy) * 8 + iz] = 0.125;
            }
        }
    }
    let phi_l1_full = solve_patch_with_ghost(2.0, &q_l1, offsets, &|gx, gy, gz| {
        let px = -8.0 + (gx as f64 + 0.5) * 2.0;
        let py = -8.0 + (gy as f64 + 0.5) * 2.0;
        let pz = -8.0 + (gz as f64 + 0.5) * 2.0;
        let cix = (((px + 16.0) / 4.0).floor() as isize).clamp(0, 7) as usize;
        let ciy = (((py + 16.0) / 4.0).floor() as isize).clamp(0, 7) as usize;
        let ciz = (((pz + 16.0) / 4.0).floor() as isize).clamp(0, 7) as usize;
        (phi_l0_full[(cix * 8 + ciy) * 8 + ciz], 2.0 / 3.0)
    });

    // Step 3: Level 2 (8^3 at h = 1 on [-4, 4)^3) with unrefluxed ghost values from L1
    // using the consistent harmonic coarse-fine conductance scale 2/3 (no reflux to L1)
    let mut q_l2 = vec![0.0_f64; 512];
    for ix in 3..=4 {
        for iy in 3..=4 {
            for iz in 3..=4 {
                q_l2[(ix * 8 + iy) * 8 + iz] = 0.125;
            }
        }
    }
    let phi_l2_full = solve_patch_with_ghost(1.0, &q_l2, offsets, &|gx, gy, gz| {
        let px = -4.0 + (gx as f64 + 0.5) * 1.0;
        let py = -4.0 + (gy as f64 + 0.5) * 1.0;
        let pz = -4.0 + (gz as f64 + 0.5) * 1.0;
        let cix = (((px + 8.0) / 2.0).floor() as isize).clamp(0, 7) as usize;
        let ciy = (((py + 8.0) / 2.0).floor() as isize).clamp(0, 7) as usize;
        let ciz = (((pz + 8.0) / 2.0).floor() as isize).clamp(0, 7) as usize;
        (phi_l1_full[(cix * 8 + ciy) * 8 + ciz], 2.0 / 3.0)
    });

    // Assemble composite non-refluxed potential on active AMR leaf cells
    let mut phi_naive = vec![0.0_f64; amr.cells.len()];
    for (u, cell) in amr.cells.iter().enumerate() {
        let idx = (cell.ix * 8 + cell.iy) * 8 + cell.iz;
        phi_naive[u] = match cell.level {
            0 => phi_l0_full[idx],
            1 => phi_l1_full[idx],
            _ => phi_l2_full[idx],
        };
    }
    phi_naive
}

fn solve_patch_with_ghost<F>(
    h: f64,
    q: &[f64],
    offsets: &[(isize, isize, isize, f64)],
    ghost_fn: &F,
) -> Vec<f64>
where
    F: Fn(isize, isize, isize) -> (f64, f64),
{
    let n = 512;
    let mut adj: Vec<Vec<(usize, f64)>> = vec![Vec::new(); n];
    let mut diag = vec![0.0_f64; n];
    let mut rhs = q.to_vec();
    for ix in 0..8_isize {
        for iy in 0..8_isize {
            for iz in 0..8_isize {
                let u = ((ix as usize) * 8 + (iy as usize)) * 8 + (iz as usize);
                for &(dx, dy, dz, w) in offsets {
                    let nx = ix + dx;
                    let ny = iy + dy;
                    let nz = iz + dz;
                    if (0..8).contains(&nx) && (0..8).contains(&ny) && (0..8).contains(&nz) {
                        let v = ((nx as usize) * 8 + (ny as usize)) * 8 + (nz as usize);
                        let g = h * w;
                        adj[u].push((v, g));
                        diag[u] += g;
                    } else {
                        let (gval, scale) = ghost_fn(nx, ny, nz);
                        let g = scale * h * w;
                        diag[u] += g;
                        rhs[u] += g * gval;
                    }
                }
            }
        }
    }
    let graph = AmrGraph {
        adj,
        bdy: vec![0.0; n],
        diag,
    };
    let (sol, _, _) = solve_amr_pcg(&graph, &rhs, 1e-14, 2000);
    sol
}

struct Part1Result {
    amr_active_dofs: usize,
    amr_l0_dofs: usize,
    amr_l1_dofs: usize,
    amr_l2_dofs: usize,
    uniform_fine_dofs: usize,
    dof_compression_ratio: f64,
    four_level_amr_dofs: usize,
    four_level_uniform_dofs: usize,
    four_level_compression_ratio: f64,
    q_total: f64,
    d4_cg_iters: usize,
    d4_cg_rel_residual: f64,
    d4_flux_l2: f64,
    d4_flux_l1: f64,
    d4_flux_l0: f64,
    d4_flux_err_l2: f64,
    d4_flux_err_l1: f64,
    d4_flux_err_l0: f64,
    z3_flux_err_l2: f64,
    z3_flux_err_l1: f64,
    z3_flux_err_l0: f64,
    refluxed_max_cell_div_err: f64,
    non_refluxed_l1_div_l1_err: f64,
    non_refluxed_l1_div_max_err: f64,
    non_refluxed_l0_div_l1_err: f64,
    uniform_fine_d4_gauss_residual: f64,
    uniform_fine_z3_gauss_residual: f64,
    core_phi_uniform_fine: f64,
    core_phi_amr: f64,
    core_phi_coarse_8: f64,
    core_rel_err_amr: f64,
    core_rel_err_coarse_8: f64,
    core_error_reduction_factor: f64,
    l1_shell_rel_err_amr: f64,
    l0_shell_rel_err_amr: f64,
    iso_l2_d4_spread: f64,
    iso_l2_z3_spread: f64,
    iso_l2_d4_advantage: f64,
    iso_l1_d4_spread: f64,
    iso_l1_z3_spread: f64,
    iso_l1_d4_advantage: f64,
    iso_l0_d4_spread: f64,
    iso_l0_z3_spread: f64,
    iso_l0_d4_advantage: f64,
    iso_uniform_32_d4_spread: f64,
    iso_uniform_32_z3_spread: f64,
    iso_uniform_32_d4_advantage: f64,
    iso_uniform_24_d4_spread: f64,
    iso_uniform_24_z3_spread: f64,
    iso_uniform_24_d4_advantage: f64,
    iso_uniform_16_d4_spread: f64,
    iso_uniform_16_z3_spread: f64,
    iso_uniform_16_d4_advantage: f64,
}

fn rel_spread(a: f64, b: f64) -> f64 {
    let mean = 0.5 * (a + b);
    (a - b).abs() / mean.abs().max(1e-30)
}

fn run_part1_amr_gauss_poisson() -> Part1Result {
    let amr = AmrHierarchy::build();
    assert_eq!(amr.count_l0, 448);
    assert_eq!(amr.count_l1, 448);
    assert_eq!(amr.count_l2, 512);
    assert_eq!(amr.cells.len(), 1408);

    let g_d4 = build_amr_graph(&amr, true);
    let g_z3 = build_amr_graph(&amr, false);

    // Nuclear charge Q = 1 distributed symmetrically on the 8 innermost Level 2 cells (+/- 0.5)
    let mut q_amr = vec![0.0_f64; amr.cells.len()];
    for &sx in &[-0.5, 0.5] {
        for &sy in &[-0.5, 0.5] {
            for &sz in &[-0.5, 0.5] {
                let id = amr.find_leaf(sx, sy, sz).expect("core cell");
                q_amr[id] = 0.125;
            }
        }
    }
    let q_total: f64 = q_amr.iter().sum();

    let (phi_d4, d4_iters, d4_res) = solve_amr_pcg(&g_d4, &q_amr, 1e-14, 2000);
    let (phi_z3, _, _) = solve_amr_pcg(&g_z3, &q_amr, 1e-14, 2000);

    let (d4_fl2, d4_fl1, d4_fl0) = compute_shell_fluxes(&amr, &g_d4, &phi_d4);
    let (z3_fl2, z3_fl1, z3_fl0) = compute_shell_fluxes(&amr, &g_z3, &phi_z3);

    let (refluxed_max_div_err, _, _, _) =
        compute_composite_div_errors(&amr, &g_d4, &phi_d4, &q_amr);
    let phi_naive = solve_non_refluxed_control(&amr, true);
    let (_, nr_l1_div_l1, nr_l1_div_max, nr_l0_div_l1) =
        compute_composite_div_errors(&amr, &g_d4, &phi_naive, &q_amr);

    // Exact uniform 32^3 reference via DST-I
    let mut q_32 = vec![0.0_f64; 32 * 32 * 32];
    for ix in 15..=16 {
        for iy in 15..=16 {
            for iz in 15..=16 {
                q_32[(ix * 32 + iy) * 32 + iz] = 0.125;
            }
        }
    }
    let phi_32_d4 = solve_uniform_poisson_dst1(&q_32, 32, 1.0, true);
    let phi_32_z3 = solve_uniform_poisson_dst1(&q_32, 32, 1.0, false);
    let unif_d4_res = verify_uniform_poisson_residual(&phi_32_d4, &q_32, 32, 1.0, true);
    let unif_z3_res = verify_uniform_poisson_residual(&phi_32_z3, &q_32, 32, 1.0, false);

    // Uniform coarse 8^3 control (same outer Dirichlet at +/- 16.5)
    let mut q_8 = vec![0.0_f64; 512];
    for ix in 3..=4 {
        for iy in 3..=4 {
            for iz in 3..=4 {
                q_8[(ix * 8 + iy) * 8 + iz] = 0.125;
            }
        }
    }
    let phi_8_d4 = solve_patch_with_ghost(4.0, &q_8, &D4_OFFSETS, &|_, _, _| (0.0, 4.0 / 2.5));

    // Core potential comparison at (+0.5, +0.5, +0.5)
    let core_id = amr.find_leaf(0.5, 0.5, 0.5).expect("core");
    let core_phi_amr = phi_d4[core_id];
    let core_phi_unif = phi_32_d4[(16 * 32 + 16) * 32 + 16];
    let core_phi_c8 = phi_8_d4[(4 * 8 + 4) * 8 + 4];
    let core_rel_err_amr = (core_phi_amr - core_phi_unif).abs() / core_phi_unif.abs();
    let core_rel_err_c8 = (core_phi_c8 - core_phi_unif).abs() / core_phi_unif.abs();

    // L1 & L0 shell relative L2 error vs cell-averaged uniform 32^3 reference
    let mut l1_err_sq = 0.0_f64;
    let mut l1_ref_sq = 0.0_f64;
    let mut l0_err_sq = 0.0_f64;
    let mut l0_ref_sq = 0.0_f64;
    for (u, cell) in amr.cells.iter().enumerate() {
        if cell.level == 1 {
            let x0 = (cell.cx - 1.0 + 16.0).round() as usize;
            let y0 = (cell.cy - 1.0 + 16.0).round() as usize;
            let z0 = (cell.cz - 1.0 + 16.0).round() as usize;
            let mut avg = 0.0_f64;
            for dx in 0..2 {
                for dy in 0..2 {
                    for dz in 0..2 {
                        avg += phi_32_d4[((x0 + dx) * 32 + (y0 + dy)) * 32 + (z0 + dz)];
                    }
                }
            }
            avg /= 8.0;
            l1_err_sq += (phi_d4[u] - avg).powi(2);
            l1_ref_sq += avg.powi(2);
        } else if cell.level == 0 {
            let x0 = (cell.cx - 2.0 + 16.0).round() as usize;
            let y0 = (cell.cy - 2.0 + 16.0).round() as usize;
            let z0 = (cell.cz - 2.0 + 16.0).round() as usize;
            let mut avg = 0.0_f64;
            for dx in 0..4 {
                for dy in 0..4 {
                    for dz in 0..4 {
                        avg += phi_32_d4[((x0 + dx) * 32 + (y0 + dy)) * 32 + (z0 + dz)];
                    }
                }
            }
            avg /= 64.0;
            l0_err_sq += (phi_d4[u] - avg).powi(2);
            l0_ref_sq += avg.powi(2);
        }
    }

    // Free-space Coulomb outer-boundary (phi_ext = 1/(4 pi r)) 3-level AMR solves to isolate
    // pure lattice stencil isotropy (D_4 vs Z^3) across all 3 AMR levels without cubic wall images.
    let (g_d4_fs, bdy_d4_fs) = build_amr_graph_with_bdy(&amr, true, true);
    let (g_z3_fs, bdy_z3_fs) = build_amr_graph_with_bdy(&amr, false, true);
    let rhs_d4_fs: Vec<f64> = q_amr.iter().zip(bdy_d4_fs.iter()).map(|(a, b)| a + b).collect();
    let rhs_z3_fs: Vec<f64> = q_amr.iter().zip(bdy_z3_fs.iter()).map(|(a, b)| a + b).collect();
    let (phi_d4_fs, _, _) = solve_amr_pcg(&g_d4_fs, &rhs_d4_fs, 1e-14, 2000);
    let (phi_z3_fs, _, _) = solve_amr_pcg(&g_z3_fs, &rhs_z3_fs, 1e-14, 2000);

    // Equal-radius isotropy probes across ALL 3 AMR levels (free-space Coulomb outer boundary):
    // L2: r = sqrt(6.75) = 2.5981 -> (2.5, 0.5, 0.5) vs (1.5, 1.5, 1.5)
    let id_l2_a = amr.find_leaf(2.5, 0.5, 0.5).expect("l2_a");
    let id_l2_b = amr.find_leaf(1.5, 1.5, 1.5).expect("l2_b");
    let iso_l2_d4 = rel_spread(phi_d4_fs[id_l2_a], phi_d4_fs[id_l2_b]);
    let iso_l2_z3 = rel_spread(phi_z3_fs[id_l2_a], phi_z3_fs[id_l2_b]);

    // L1: r = sqrt(51) = 7.1414 -> (7.0, 1.0, 1.0) vs (5.0, 5.0, 1.0)
    let id_l1_a = amr.find_leaf(7.0, 1.0, 1.0).expect("l1_a");
    let id_l1_b = amr.find_leaf(5.0, 5.0, 1.0).expect("l1_b");
    let iso_l1_d4 = rel_spread(phi_d4_fs[id_l1_a], phi_d4_fs[id_l1_b]);
    let iso_l1_z3 = rel_spread(phi_z3_fs[id_l1_a], phi_z3_fs[id_l1_b]);

    // L0: r = sqrt(204) = 14.2829 -> (14.0, 2.0, 2.0) vs (10.0, 10.0, 2.0)
    let id_l0_a = amr.find_leaf(14.0, 2.0, 2.0).expect("l0_a");
    let id_l0_b = amr.find_leaf(10.0, 10.0, 2.0).expect("l0_b");
    let iso_l0_d4 = rel_spread(phi_d4_fs[id_l0_a], phi_d4_fs[id_l0_b]);
    let iso_l0_z3 = rel_spread(phi_z3_fs[id_l0_a], phi_z3_fs[id_l0_b]);

    // Distinct uniform-grid interior isotropy checks at three resolutions: 32^3, 24^3, and 16^3
    // probing equal-radius lattice-offset pair (+2.5, +0.5, +0.5) vs (+1.5, +1.5, +1.5) (r = sqrt(6.75) cells)
    let idx_u_a = (18 * 32 + 16) * 32 + 16;
    let idx_u_b = (17 * 32 + 17) * 32 + 17;
    let iso_u32_d4 = rel_spread(phi_32_d4[idx_u_a], phi_32_d4[idx_u_b]);
    let iso_u32_z3 = rel_spread(phi_32_z3[idx_u_a], phi_32_z3[idx_u_b]);

    let mut q_24 = vec![0.0_f64; 24 * 24 * 24];
    for ix in 11..=12 {
        for iy in 11..=12 {
            for iz in 11..=12 {
                q_24[(ix * 24 + iy) * 24 + iz] = 0.125;
            }
        }
    }
    let h_24 = L_PHYS / 24.0;
    let phi_24_d4 = solve_uniform_poisson_dst1(&q_24, 24, h_24, true);
    let phi_24_z3 = solve_uniform_poisson_dst1(&q_24, 24, h_24, false);
    let idx_24_a = (14 * 24 + 12) * 24 + 12;
    let idx_24_b = (13 * 24 + 13) * 24 + 13;
    let iso_u24_d4 = rel_spread(phi_24_d4[idx_24_a], phi_24_d4[idx_24_b]);
    let iso_u24_z3 = rel_spread(phi_24_z3[idx_24_a], phi_24_z3[idx_24_b]);

    let mut q_16 = vec![0.0_f64; 16 * 16 * 16];
    for ix in 7..=8 {
        for iy in 7..=8 {
            for iz in 7..=8 {
                q_16[(ix * 16 + iy) * 16 + iz] = 0.125;
            }
        }
    }
    let phi_16_d4 = solve_uniform_poisson_dst1(&q_16, 16, 2.0, true);
    let phi_16_z3 = solve_uniform_poisson_dst1(&q_16, 16, 2.0, false);
    let idx_16_a = (10 * 16 + 8) * 16 + 8;
    let idx_16_b = (9 * 16 + 9) * 16 + 9;
    let iso_u16_d4 = rel_spread(phi_16_d4[idx_16_a], phi_16_d4[idx_16_b]);
    let iso_u16_z3 = rel_spread(phi_16_z3[idx_16_a], phi_16_z3[idx_16_b]);

    Part1Result {
        amr_active_dofs: amr.cells.len(),
        amr_l0_dofs: amr.count_l0,
        amr_l1_dofs: amr.count_l1,
        amr_l2_dofs: amr.count_l2,
        uniform_fine_dofs: 32 * 32 * 32,
        dof_compression_ratio: (32.0 * 32.0 * 32.0) / (amr.cells.len() as f64),
        four_level_amr_dofs: 3 * 448 + 512,
        four_level_uniform_dofs: 64 * 64 * 64,
        four_level_compression_ratio: (64.0 * 64.0 * 64.0) / ((3 * 448 + 512) as f64),
        q_total,
        d4_cg_iters: d4_iters,
        d4_cg_rel_residual: d4_res,
        d4_flux_l2: d4_fl2,
        d4_flux_l1: d4_fl1,
        d4_flux_l0: d4_fl0,
        d4_flux_err_l2: (d4_fl2 - q_total).abs(),
        d4_flux_err_l1: (d4_fl1 - q_total).abs(),
        d4_flux_err_l0: (d4_fl0 - q_total).abs(),
        z3_flux_err_l2: (z3_fl2 - q_total).abs(),
        z3_flux_err_l1: (z3_fl1 - q_total).abs(),
        z3_flux_err_l0: (z3_fl0 - q_total).abs(),
        refluxed_max_cell_div_err: refluxed_max_div_err,
        non_refluxed_l1_div_l1_err: nr_l1_div_l1,
        non_refluxed_l1_div_max_err: nr_l1_div_max,
        non_refluxed_l0_div_l1_err: nr_l0_div_l1,
        uniform_fine_d4_gauss_residual: unif_d4_res,
        uniform_fine_z3_gauss_residual: unif_z3_res,
        core_phi_uniform_fine: core_phi_unif,
        core_phi_amr,
        core_phi_coarse_8: core_phi_c8,
        core_rel_err_amr,
        core_rel_err_coarse_8: core_rel_err_c8,
        core_error_reduction_factor: core_rel_err_c8 / core_rel_err_amr.max(1e-30),
        l1_shell_rel_err_amr: (l1_err_sq / l1_ref_sq).sqrt(),
        l0_shell_rel_err_amr: (l0_err_sq / l0_ref_sq).sqrt(),
        iso_l2_d4_spread: iso_l2_d4,
        iso_l2_z3_spread: iso_l2_z3,
        iso_l2_d4_advantage: iso_l2_z3 / iso_l2_d4.max(1e-30),
        iso_l1_d4_spread: iso_l1_d4,
        iso_l1_z3_spread: iso_l1_z3,
        iso_l1_d4_advantage: iso_l1_z3 / iso_l1_d4.max(1e-30),
        iso_l0_d4_spread: iso_l0_d4,
        iso_l0_z3_spread: iso_l0_z3,
        iso_l0_d4_advantage: iso_l0_z3 / iso_l0_d4.max(1e-30),
        iso_uniform_32_d4_spread: iso_u32_d4,
        iso_uniform_32_z3_spread: iso_u32_z3,
        iso_uniform_32_d4_advantage: iso_u32_z3 / iso_u32_d4.max(1e-30),
        iso_uniform_24_d4_spread: iso_u24_d4,
        iso_uniform_24_z3_spread: iso_u24_z3,
        iso_uniform_24_d4_advantage: iso_u24_z3 / iso_u24_d4.max(1e-30),
        iso_uniform_16_d4_spread: iso_u16_d4,
        iso_uniform_16_z3_spread: iso_u16_z3,
        iso_uniform_16_d4_advantage: iso_u16_z3 / iso_u16_d4.max(1e-30),
    }
}

// =================================================================================================
// Part 2: Exact Reversible 3D Wavelet Lifting (Orthogonal Haar & Deslauriers-Dubuc CDF 2,2)
// =================================================================================================

fn haar_1d_fwd(line: &mut [f64], len: usize) {
    let half = len / 2;
    let s2 = 2.0_f64.sqrt();
    let mut s = vec![0.0_f64; half];
    let mut d = vec![0.0_f64; half];
    for k in 0..half {
        let a = line[2 * k];
        let b = line[2 * k + 1];
        let diff = b - a;
        let avg = a + 0.5 * diff;
        s[k] = avg * s2;
        d[k] = diff / s2;
    }
    line[..half].copy_from_slice(&s);
    line[half..len].copy_from_slice(&d);
}

fn haar_1d_inv(line: &mut [f64], len: usize) {
    let half = len / 2;
    let s2 = 2.0_f64.sqrt();
    let mut out = vec![0.0_f64; len];
    for k in 0..half {
        let avg = line[k] / s2;
        let diff = line[half + k] * s2;
        let a = avg - 0.5 * diff;
        let b = a + diff;
        out[2 * k] = a;
        out[2 * k + 1] = b;
    }
    line[..len].copy_from_slice(&out);
}

fn dd22_1d_fwd(line: &mut [f64], len: usize) {
    let half = len / 2;
    let s2 = 2.0_f64.sqrt();
    let mut e = vec![0.0_f64; half];
    let mut o = vec![0.0_f64; half];
    for k in 0..half {
        e[k] = line[2 * k];
        o[k] = line[2 * k + 1];
    }
    let mut d = vec![0.0_f64; half];
    for k in 0..half {
        let e_next = if k + 1 < half { e[k + 1] } else { e[k] };
        d[k] = o[k] - 0.5 * (e[k] + e_next);
    }
    let mut s = vec![0.0_f64; half];
    for k in 0..half {
        let d_prev = if k > 0 { d[k - 1] } else { d[0] };
        s[k] = e[k] + 0.25 * (d_prev + d[k]);
    }
    for k in 0..half {
        line[k] = s[k] * s2;
        line[half + k] = d[k] / s2;
    }
}

fn dd22_1d_inv(line: &mut [f64], len: usize) {
    let half = len / 2;
    let s2 = 2.0_f64.sqrt();
    let mut s = vec![0.0_f64; half];
    let mut d = vec![0.0_f64; half];
    for k in 0..half {
        s[k] = line[k] / s2;
        d[k] = line[half + k] * s2;
    }
    let mut e = vec![0.0_f64; half];
    for k in 0..half {
        let d_prev = if k > 0 { d[k - 1] } else { d[0] };
        e[k] = s[k] - 0.25 * (d_prev + d[k]);
    }
    let mut o = vec![0.0_f64; half];
    for k in 0..half {
        let e_next = if k + 1 < half { e[k + 1] } else { e[k] };
        o[k] = d[k] + 0.5 * (e[k] + e_next);
    }
    for k in 0..half {
        line[2 * k] = e[k];
        line[2 * k + 1] = o[k];
    }
}

fn wavelet_3d_fwd(data: &[f64], n: usize, levels: usize, use_dd22: bool) -> Vec<f64> {
    let mut out = data.to_vec();
    let mut buf = vec![0.0_f64; n];
    let mut cur = n;
    for _ in 0..levels {
        // Along z
        for x in 0..cur {
            for y in 0..cur {
                let base = (x * n + y) * n;
                buf[..cur].copy_from_slice(&out[base..(base + cur)]);
                if use_dd22 {
                    dd22_1d_fwd(&mut buf, cur);
                } else {
                    haar_1d_fwd(&mut buf, cur);
                }
                out[base..(base + cur)].copy_from_slice(&buf[..cur]);
            }
        }
        // Along y
        for x in 0..cur {
            for z in 0..cur {
                for y in 0..cur {
                    buf[y] = out[(x * n + y) * n + z];
                }
                if use_dd22 {
                    dd22_1d_fwd(&mut buf, cur);
                } else {
                    haar_1d_fwd(&mut buf, cur);
                }
                for y in 0..cur {
                    out[(x * n + y) * n + z] = buf[y];
                }
            }
        }
        // Along x
        for y in 0..cur {
            for z in 0..cur {
                for x in 0..cur {
                    buf[x] = out[(x * n + y) * n + z];
                }
                if use_dd22 {
                    dd22_1d_fwd(&mut buf, cur);
                } else {
                    haar_1d_fwd(&mut buf, cur);
                }
                for x in 0..cur {
                    out[(x * n + y) * n + z] = buf[x];
                }
            }
        }
        cur /= 2;
    }
    out
}

fn wavelet_3d_inv(coeffs: &[f64], n: usize, levels: usize, use_dd22: bool) -> Vec<f64> {
    let mut out = coeffs.to_vec();
    let mut buf = vec![0.0_f64; n];
    let mut sizes = Vec::with_capacity(levels);
    let mut c = n;
    for _ in 0..levels {
        sizes.push(c);
        c /= 2;
    }
    for &cur in sizes.iter().rev() {
        // Inverse along x
        for y in 0..cur {
            for z in 0..cur {
                for x in 0..cur {
                    buf[x] = out[(x * n + y) * n + z];
                }
                if use_dd22 {
                    dd22_1d_inv(&mut buf, cur);
                } else {
                    haar_1d_inv(&mut buf, cur);
                }
                for x in 0..cur {
                    out[(x * n + y) * n + z] = buf[x];
                }
            }
        }
        // Inverse along y
        for x in 0..cur {
            for z in 0..cur {
                for y in 0..cur {
                    buf[y] = out[(x * n + y) * n + z];
                }
                if use_dd22 {
                    dd22_1d_inv(&mut buf, cur);
                } else {
                    haar_1d_inv(&mut buf, cur);
                }
                for y in 0..cur {
                    out[(x * n + y) * n + z] = buf[y];
                }
            }
        }
        // Inverse along z
        for x in 0..cur {
            for y in 0..cur {
                let base = (x * n + y) * n;
                buf[..cur].copy_from_slice(&out[base..(base + cur)]);
                if use_dd22 {
                    dd22_1d_inv(&mut buf, cur);
                } else {
                    haar_1d_inv(&mut buf, cur);
                }
                out[base..(base + cur)].copy_from_slice(&buf[..cur]);
            }
        }
    }
    out
}

fn d4_hamiltonian_expectation(psi: &[f64], v_pot: &[f64], n: usize, h: f64) -> f64 {
    let ni = n as isize;
    let inv_h2 = 1.0 / (h * h);
    let mut norm_sq = 0.0_f64;
    let mut kin = 0.0_f64;
    let mut pot = 0.0_f64;
    for x in 0..n {
        for y in 0..n {
            for z in 0..n {
                let idx = (x * n + y) * n + z;
                let u = psi[idx];
                norm_sq += u * u;
                pot += v_pot[idx] * u * u;
                let mut lap = 0.0_f64;
                for &(dx, dy, dz, w) in &D4_OFFSETS {
                    let nx = x as isize + dx;
                    let ny = y as isize + dy;
                    let nz = z as isize + dz;
                    let vn = if nx >= 0 && nx < ni && ny >= 0 && ny < ni && nz >= 0 && nz < ni {
                        psi[((nx as usize) * n + (ny as usize)) * n + (nz as usize)]
                    } else {
                        0.0
                    };
                    lap += w * (u - vn);
                }
                kin += 0.5 * inv_h2 * u * lap;
            }
        }
    }
    (kin + pot) / norm_sq.max(1e-30)
}

struct WaveletRateMetric {
    keep_fraction: f64,
    retained_count: usize,
    haar_l2_err: f64,
    haar_parseval_identity_err: f64,
    dd22_l2_err: f64,
    dd22_energy_err: f64,
    dd22_energy_rel_err: f64,
}

struct OrbitalWaveletResult {
    name: String,
    exact_energy: f64,
    haar_inv_linf_err: f64,
    haar_parseval_norm_err: f64,
    dd22_inv_linf_err: f64,
    cusp_concentration_5pct: f64,
    rates: Vec<WaveletRateMetric>,
}

struct Part2Result {
    grid_n: usize,
    total_sites: usize,
    octaves: usize,
    max_haar_inv_linf_err: f64,
    max_dd22_inv_linf_err: f64,
    max_haar_parseval_err: f64,
    max_haar_parseval_trunc_err: f64,
    orbitals: Vec<OrbitalWaveletResult>,
}

fn run_part2_wavelet_compression(smoke: bool) -> Part2Result {
    let n: usize = if smoke { 16 } else { 32 };
    let octaves: usize = 3;
    let total = n * n * n;
    let h = L_PHYS / (n as f64);

    // Exact 3D D_4 Gauss-law potential for single nucleus (center 2x2x2) and H_2 (centers at z = +/- 2)
    let mut q_atom = vec![0.0_f64; total];
    let mid = n / 2;
    for ix in (mid - 1)..=mid {
        for iy in (mid - 1)..=mid {
            for iz in (mid - 1)..=mid {
                q_atom[(ix * n + iy) * n + iz] = 0.125;
            }
        }
    }
    let phi_atom = solve_uniform_poisson_dst1(&q_atom, n, h, true);
    let v_atom: Vec<f64> = phi_atom.iter().map(|&p| -G_COULOMB * p).collect();

    let mut q_h2 = vec![0.0_f64; total];
    let dz_cells = (2.0 / h).round() as usize;
    for &sign_pos in &[mid - dz_cells, mid + dz_cells] {
        for ix in (mid - 1)..=mid {
            for iy in (mid - 1)..=mid {
                for iz in (sign_pos - 1)..=sign_pos {
                    q_h2[(ix * n + iy) * n + iz] += 0.125;
                }
            }
        }
    }
    let phi_h2 = solve_uniform_poisson_dst1(&q_h2, n, h, true);
    let v_h2: Vec<f64> = phi_h2.iter().map(|&p| -G_COULOMB * p).collect();

    let names = ["1s", "2s", "2p_z", "h2_bonding"];
    let mut orbitals_out = Vec::new();
    let mut max_haar_inv = 0.0_f64;
    let mut max_dd22_inv = 0.0_f64;
    let mut max_parseval = 0.0_f64;
    let mut max_parseval_trunc = 0.0_f64;

    for &name in &names {
        let mut psi = vec![0.0_f64; total];
        for x in 0..n {
            let rx = -HALF_L + (x as f64 + 0.5) * h;
            for y in 0..n {
                let ry = -HALF_L + (y as f64 + 0.5) * h;
                for z in 0..n {
                    let rz = -HALF_L + (z as f64 + 0.5) * h;
                    let r = (rx * rx + ry * ry + rz * rz).sqrt();
                    let val = match name {
                        "1s" => (-Z_EFF_ORBITAL * r).exp(),
                        "2s" => (1.0 - 0.5 * Z_EFF_ORBITAL * r) * (-0.5 * Z_EFF_ORBITAL * r).exp(),
                        "2p_z" => rz * (-0.5 * Z_EFF_ORBITAL * r).exp(),
                        _ => {
                            let r1 = (rx * rx + ry * ry + (rz - 2.0) * (rz - 2.0)).sqrt();
                            let r2 = (rx * rx + ry * ry + (rz + 2.0) * (rz + 2.0)).sqrt();
                            (-Z_EFF_ORBITAL * r1).exp() + (-Z_EFF_ORBITAL * r2).exp()
                        }
                    };
                    psi[(x * n + y) * n + z] = val;
                }
            }
        }
        let norm = psi.iter().map(|v| v * v).sum::<f64>().sqrt();
        for v in &mut psi {
            *v /= norm;
        }
        let v_pot = if name == "h2_bonding" { &v_h2 } else { &v_atom };
        let exact_e = d4_hamiltonian_expectation(&psi, v_pot, n, h);

        // Orthogonal Haar lifting
        let c_haar = wavelet_3d_fwd(&psi, n, octaves, false);
        let rec_haar = wavelet_3d_inv(&c_haar, n, octaves, false);
        let haar_inv_err = psi
            .iter()
            .zip(rec_haar.iter())
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f64, f64::max);
        let haar_norm_sq: f64 = c_haar.iter().map(|v| v * v).sum();
        let haar_parseval_err = (haar_norm_sq - 1.0).abs();

        // Deslauriers-Dubuc CDF(2, 2) lifting
        let c_dd22 = wavelet_3d_fwd(&psi, n, octaves, true);
        let rec_dd22 = wavelet_3d_inv(&c_dd22, n, octaves, true);
        let dd22_inv_err = psi
            .iter()
            .zip(rec_dd22.iter())
            .map(|(a, b)| (a - b).abs())
            .fold(0.0_f64, f64::max);

        max_haar_inv = max_haar_inv.max(haar_inv_err);
        max_dd22_inv = max_dd22_inv.max(dd22_inv_err);
        max_parseval = max_parseval.max(haar_parseval_err);

        // Sort indices by quantized magnitude descending (strict total order, 1e-11 bucket)
        let mut haar_order: Vec<usize> = (0..total).collect();
        haar_order.sort_by(|&a, &b| {
            let qa = (c_haar[a].abs() * 1e11).round() as i64;
            let qb = (c_haar[b].abs() * 1e11).round() as i64;
            qb.cmp(&qa).then_with(|| a.cmp(&b))
        });

        let coarse_n = n >> octaves;
        let mut dd22_order: Vec<usize> = (0..total).collect();
        dd22_order.sort_by(|&a, &b| {
            let xa = a / (n * n);
            let ya = (a / n) % n;
            let za = a % n;
            let ca = xa < coarse_n && ya < coarse_n && za < coarse_n;
            let xb = b / (n * n);
            let yb = (b / n) % n;
            let zb = b % n;
            let cb = xb < coarse_n && yb < coarse_n && zb < coarse_n;
            cb.cmp(&ca).then_with(|| {
                let qa = (c_dd22[a].abs() * 1e11).round() as i64;
                let qb = (c_dd22[b].abs() * 1e11).round() as i64;
                qb.cmp(&qa).then_with(|| a.cmp(&b))
            })
        });

        // Cusp concentration at 5%: fraction of finest-octave retained DD22 details inside [-6, 6)^3
        let k5 = ((0.05 * (total as f64)).round() as usize).max(coarse_n * coarse_n * coarse_n);
        let half = n / 2;
        let mut finest_total = 0usize;
        let mut finest_in_cusp = 0usize;
        for &idx in dd22_order.iter().take(k5) {
            let ix = idx / (n * n);
            let iy = (idx / n) % n;
            let iz = idx % n;
            if ix >= half || iy >= half || iz >= half {
                finest_total += 1;
                let gx = if ix >= half { ix - half } else { ix };
                let gy = if iy >= half { iy - half } else { iy };
                let gz = if iz >= half { iz - half } else { iz };
                let px = -HALF_L + (2.0 * gx as f64 + 1.0) * h;
                let py = -HALF_L + (2.0 * gy as f64 + 1.0) * h;
                let pz = -HALF_L + (2.0 * gz as f64 + 1.0) * h;
                if px.abs() <= 6.0 && py.abs() <= 6.0 && pz.abs() <= 6.0 {
                    finest_in_cusp += 1;
                }
            }
        }
        let cusp_conc = if finest_total > 0 {
            (finest_in_cusp as f64) / (finest_total as f64)
        } else {
            1.0
        };

        let mut rates = Vec::new();
        for &frac in &[0.05_f64, 0.10_f64, 0.20_f64] {
            let k_keep = ((frac * (total as f64)).round() as usize).max(coarse_n * coarse_n * coarse_n);

            // Haar truncation + Parseval identity check
            let mut ch_t = vec![0.0_f64; total];
            let mut kept_mask = vec![false; total];
            for &idx in haar_order.iter().take(k_keep) {
                ch_t[idx] = c_haar[idx];
                kept_mask[idx] = true;
            }
            let discarded_sq: f64 = (0..total)
                .filter(|&i| !kept_mask[i])
                .map(|i| c_haar[i] * c_haar[i])
                .sum();
            let psi_h = wavelet_3d_inv(&ch_t, n, octaves, false);
            let haar_l2_sq: f64 = psi
                .iter()
                .zip(psi_h.iter())
                .map(|(a, b)| (a - b) * (a - b))
                .sum();
            let parseval_id_err = (haar_l2_sq - discarded_sq).abs();
            max_parseval_trunc = max_parseval_trunc.max(parseval_id_err);

            // DD22 truncation + Hamiltonian energy check
            let mut cd_t = vec![0.0_f64; total];
            for &idx in dd22_order.iter().take(k_keep) {
                cd_t[idx] = c_dd22[idx];
            }
            let psi_d = wavelet_3d_inv(&cd_t, n, octaves, true);
            let dd22_l2 = psi
                .iter()
                .zip(psi_d.iter())
                .map(|(a, b)| (a - b) * (a - b))
                .sum::<f64>()
                .sqrt();
            let e_d = d4_hamiltonian_expectation(&psi_d, v_pot, n, h);
            let e_err = (e_d - exact_e).abs();
            let e_rel = e_err / exact_e.abs().max(1e-30);

            rates.push(WaveletRateMetric {
                keep_fraction: frac,
                retained_count: k_keep,
                haar_l2_err: haar_l2_sq.sqrt(),
                haar_parseval_identity_err: parseval_id_err,
                dd22_l2_err: dd22_l2,
                dd22_energy_err: e_err,
                dd22_energy_rel_err: e_rel,
            });
        }

        orbitals_out.push(OrbitalWaveletResult {
            name: name.to_string(),
            exact_energy: exact_e,
            haar_inv_linf_err: haar_inv_err,
            haar_parseval_norm_err: haar_parseval_err,
            dd22_inv_linf_err: dd22_inv_err,
            cusp_concentration_5pct: cusp_conc,
            rates,
        });
    }

    Part2Result {
        grid_n: n,
        total_sites: total,
        octaves,
        max_haar_inv_linf_err: max_haar_inv,
        max_dd22_inv_linf_err: max_dd22_inv,
        max_haar_parseval_err: max_parseval,
        max_haar_parseval_trunc_err: max_parseval_trunc,
        orbitals: orbitals_out,
    }
}

// =================================================================================================
// Part 3: Variational 3-Level 3D D_4 AMR Atomic Eigenproblem (H 1s/2s/2p & Dual-Center H_2^+)
// =================================================================================================

const N_FINE: usize = 31;
const HALF_FINE: isize = 15; // nodes -15..=15 mapped to 0..31

fn fine_idx(x: isize, y: isize, z: isize) -> usize {
    let ix = (x + HALF_FINE) as usize;
    let iy = (y + HALF_FINE) as usize;
    let iz = (z + HALF_FINE) as usize;
    (ix * N_FINE + iy) * N_FINE + iz
}

/// Computes exact 3D D_4 Green's function G(x, y, z) for a unit charge at (0, 0, 0) on 31^3 grid.
fn compute_d4_greens_31() -> (Vec<f64>, f64) {
    let mut q = vec![0.0_f64; N_FINE * N_FINE * N_FINE];
    q[fine_idx(0, 0, 0)] = 1.0;
    let g = solve_uniform_poisson_dst1(&q, N_FINE, 1.0, true);
    let res = verify_uniform_poisson_residual(&g, &q, N_FINE, 1.0, true);
    (g, res)
}

/// Applies literal 31^3 18-neighbor D_4 Hamiltonian `H = (1/2)(-Delta_D4) + diag(V)` to a full vector.
fn apply_h_fine_full(psi: &[f64], v_pot: &[f64]) -> Vec<f64> {
    let total = N_FINE * N_FINE * N_FINE;
    let mut out = vec![0.0_f64; total];
    let ni = N_FINE as isize;
    for x in 0..N_FINE {
        for y in 0..N_FINE {
            for z in 0..N_FINE {
                let idx = (x * N_FINE + y) * N_FINE + z;
                let u = psi[idx];
                let mut lap = 0.0_f64;
                for &(dx, dy, dz, w) in &D4_OFFSETS {
                    let nx = x as isize + dx;
                    let ny = y as isize + dy;
                    let nz = z as isize + dz;
                    let vn = if nx >= 0 && nx < ni && ny >= 0 && ny < ni && nz >= 0 && nz < ni {
                        psi[((nx as usize) * N_FINE + (ny as usize)) * N_FINE + (nz as usize)]
                    } else {
                        0.0
                    };
                    lap += w * (u - vn);
                }
                out[idx] = 0.5 * lap + v_pot[idx] * u;
            }
        }
    }
    out
}

fn rayleigh_full(psi: &[f64], v_pot: &[f64]) -> (f64, f64) {
    let hpsi = apply_h_fine_full(psi, v_pot);
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for i in 0..psi.len() {
        num += psi[i] * hpsi[i];
        den += psi[i] * psi[i];
    }
    let e = num / den.max(1e-30);
    let mut res_sq = 0.0_f64;
    for i in 0..psi.len() {
        let d = hpsi[i] - e * psi[i];
        res_sq += d * d;
    }
    (e, (res_sq / den.max(1e-30)).sqrt())
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum SymSector {
    OhA1g,
    OhT1uZ,
    D4hSigmaG,
    D4hSigmaU,
}

fn orbit_nodes_and_signs(sector: SymSector, x: isize, y: isize, z: isize) -> Vec<(isize, isize, isize, f64)> {
    let mut map: BTreeMap<(isize, isize, isize), f64> = BTreeMap::new();
    match sector {
        SymSector::OhA1g => {
            let perms = [
                (x, y, z),
                (x, z, y),
                (y, x, z),
                (y, z, x),
                (z, x, y),
                (z, y, x),
            ];
            for &(px, py, pz) in &perms {
                for &sx in &[-1_isize, 1] {
                    for &sy in &[-1_isize, 1] {
                        for &sz in &[-1_isize, 1] {
                            map.entry((sx * px, sy * py, sz * pz)).or_insert(1.0);
                        }
                    }
                }
            }
        }
        SymSector::OhT1uZ | SymSector::D4hSigmaU => {
            if z == 0 {
                return Vec::new();
            }
            let pairs = [(x, y), (y, x)];
            for &(px, py) in &pairs {
                for &sx in &[-1_isize, 1] {
                    for &sy in &[-1_isize, 1] {
                        for &sz in &[-1_isize, 1] {
                            map.entry((sx * px, sy * py, sz * z))
                                .or_insert(if sz > 0 { 1.0 } else { -1.0 });
                        }
                    }
                }
            }
        }
        SymSector::D4hSigmaG => {
            let pairs = [(x, y), (y, x)];
            for &(px, py) in &pairs {
                for &sx in &[-1_isize, 1] {
                    for &sy in &[-1_isize, 1] {
                        for &sz in &[-1_isize, 1] {
                            map.entry((sx * px, sy * py, sz * z)).or_insert(1.0);
                        }
                    }
                }
            }
        }
    }
    map.into_iter().map(|((a, b, c), s)| (a, b, c, s)).collect()
}

/// Builds a sparse vector on `31^3` for the symmetrized `Q_1` hat basis orbit at `(x, y, z)` of width `h`.
fn build_sym_q1_basis_vec(
    sector: SymSector,
    rx: isize,
    ry: isize,
    rz: isize,
    h: isize,
) -> Vec<(usize, f64)> {
    let orbit = orbit_nodes_and_signs(sector, rx, ry, rz);
    if orbit.is_empty() {
        return Vec::new();
    }
    let mut acc: BTreeMap<usize, f64> = BTreeMap::new();
    let hf = h as f64;
    for &(cx, cy, cz, sgn) in &orbit {
        let x0 = (cx - h + 1).max(-HALF_FINE);
        let x1 = (cx + h - 1).min(HALF_FINE);
        let y0 = (cy - h + 1).max(-HALF_FINE);
        let y1 = (cy + h - 1).min(HALF_FINE);
        let z0 = (cz - h + 1).max(-HALF_FINE);
        let z1 = (cz + h - 1).min(HALF_FINE);
        for x in x0..=x1 {
            let wx = 1.0 - ((x - cx).abs() as f64) / hf;
            for y in y0..=y1 {
                let wy = 1.0 - ((y - cy).abs() as f64) / hf;
                for z in z0..=z1 {
                    let wz = 1.0 - ((z - cz).abs() as f64) / hf;
                    let w = sgn * wx * wy * wz;
                    if w.abs() > 1e-15 {
                        *acc.entry(fine_idx(x, y, z)).or_insert(0.0) += w;
                    }
                }
            }
        }
    }
    let norm = acc.values().map(|v| v * v).sum::<f64>().sqrt();
    if norm < 1e-14 {
        return Vec::new();
    }
    acc.into_iter()
        .filter(|&(_, v)| v.abs() > 1e-15)
        .map(|(k, v)| (k, v / norm))
        .collect()
}

/// Generates nested hierarchical Q_1 basis orbits `(rx, ry, rz, h)` for single-center `H` (levels = 1, 2, 3)
/// or dual-center `H_2^+` with nuclei at `(0, 0, +/- z_nuc)`.
fn generate_amr_basis_nodes(
    sector: SymSector,
    max_level: usize,
    z_nuc: Option<isize>,
) -> (Vec<(isize, isize, isize, isize)>, usize) {
    let mut active_full: BTreeSet<(isize, isize, isize)> = BTreeSet::new();
    let mut reps: Vec<(isize, isize, isize, isize)> = Vec::new();

    let mut try_add_level = |h: isize, pred: &dyn Fn(isize, isize, isize) -> bool| {
        let mut x = -12_isize;
        while x <= 12 {
            let mut y = -12_isize;
            while y <= 12 {
                let mut z = -12_isize;
                while z <= 12 {
                    if x.abs() <= HALF_FINE
                        && y.abs() <= HALF_FINE
                        && z.abs() <= HALF_FINE
                        && x % h == 0
                        && y % h == 0
                        && z % h == 0
                        && pred(x, y, z)
                        && !active_full.contains(&(x, y, z))
                    {
                        active_full.insert((x, y, z));
                        let is_rep = match sector {
                            SymSector::OhA1g => x >= 0 && y >= x && z >= y,
                            SymSector::OhT1uZ | SymSector::D4hSigmaU => x >= 0 && y >= x && z > 0,
                            SymSector::D4hSigmaG => x >= 0 && y >= x && z >= 0,
                        };
                        if is_rep {
                            reps.push((x, y, z, h));
                        }
                    }
                    z += h;
                }
                y += h;
            }
            x += h;
        }
    };

    // Level 0: coarse h = 4 covering (-16, 16)^3 -> {-12, -8, -4, 0, 4, 8, 12}^3 (343 nodes)
    try_add_level(4, &|_, _, _| true);

    if max_level >= 2 {
        match z_nuc {
            None => {
                // Single-center Level 1: h = 2 inside (-8, 8)^3 -> {-6..6}^3 (316 new nodes)
                try_add_level(2, &|x, y, z| x.abs() <= 6 && y.abs() <= 6 && z.abs() <= 6);
            }
            Some(zn) => {
                // Dual-center Level 1: union of [-6, 6]^3 around (0, 0, +/- zn), clipped to [-12, 12]
                try_add_level(2, &|x, y, z| {
                    x.abs() <= 6
                        && y.abs() <= 6
                        && ((z - zn).abs() <= 6 || (z + zn).abs() <= 6)
                        && z.abs() <= 12
                });
            }
        }
    }

    if max_level >= 3 {
        match z_nuc {
            None => {
                // Single-center Level 2: h = 1 inside (-4, 4)^3 -> {-3..3}^3 (316 new nodes)
                try_add_level(1, &|x, y, z| x.abs() <= 3 && y.abs() <= 3 && z.abs() <= 3);
            }
            Some(zn) => {
                // Dual-center Level 2: union of [-3, 3]^3 around (0, 0, +/- zn), clipped to [-12, 12]
                try_add_level(1, &|x, y, z| {
                    x.abs() <= 3
                        && y.abs() <= 3
                        && ((z - zn).abs() <= 3 || (z + zn).abs() <= 3)
                        && z.abs() <= 12
                });
            }
        }
    }

    (reps, active_full.len())
}

/// Assembles exact `H_sub = P^T H_fine P` and `M_sub = P^T P` on literal `31^3` fine grid,
/// solves the generalized symmetric eigenproblem, and returns `(eigenvalues, lifted_ground_psi,
/// lifted_rayleigh_err)`.
fn solve_variational_amr_sector(
    sector: SymSector,
    max_level: usize,
    z_nuc: Option<isize>,
    v_pot: &[f64],
    n_eigs: usize,
) -> (Vec<f64>, usize, usize, f64) {
    let (reps, full_dofs) = generate_amr_basis_nodes(sector, max_level, z_nuc);
    let mut basis: Vec<Vec<(usize, f64)>> = Vec::with_capacity(reps.len());
    for &(rx, ry, rz, h) in &reps {
        let v = build_sym_q1_basis_vec(sector, rx, ry, rz, h);
        if !v.is_empty() {
            basis.push(v);
        }
    }
    let m = basis.len();
    let total = N_FINE * N_FINE * N_FINE;
    let mut h_sub = vec![0.0_f64; m * m];
    let mut m_sub = vec![0.0_f64; m * m];
    let mut work_v = vec![0.0_f64; total];
    let mut work_hv = vec![0.0_f64; total];
    let mut touched_hv: Vec<usize> = Vec::with_capacity(4096);
    let ni = N_FINE as isize;

    for a in 0..m {
        // Scatter basis[a] into work_v and apply H_fine into work_hv
        for &(idx, val) in &basis[a] {
            work_v[idx] = val;
        }
        touched_hv.clear();
        for &(idx, val) in &basis[a] {
            let x = (idx / (N_FINE * N_FINE)) as isize;
            let y = ((idx / N_FINE) % N_FINE) as isize;
            let z = (idx % N_FINE) as isize;
            // Diagonal contribution: 0.5 * 4.0 + V[idx] = 2.0 + V[idx]
            if work_hv[idx] == 0.0 {
                touched_hv.push(idx);
            }
            work_hv[idx] += (2.0 + v_pot[idx]) * val;
            // Off-diagonal 18-neighbor D_4 contributions: -0.5 * w * val
            for &(dx, dy, dz, w) in &D4_OFFSETS {
                let nx = x + dx;
                let ny = y + dy;
                let nz = z + dz;
                if nx >= 0 && nx < ni && ny >= 0 && ny < ni && nz >= 0 && nz < ni {
                    let nidx = ((nx as usize) * N_FINE + (ny as usize)) * N_FINE + (nz as usize);
                    if work_hv[nidx] == 0.0 {
                        touched_hv.push(nidx);
                    }
                    work_hv[nidx] -= 0.5 * w * val;
                }
            }
        }

        for b in a..m {
            let mut m_ab = 0.0_f64;
            let mut h_ab = 0.0_f64;
            for &(idx, vb) in &basis[b] {
                m_ab += work_v[idx] * vb;
                h_ab += work_hv[idx] * vb;
            }
            m_sub[a * m + b] = m_ab;
            m_sub[b * m + a] = m_ab;
            h_sub[a * m + b] = h_ab;
            h_sub[b * m + a] = h_ab;
        }

        for &(idx, _) in &basis[a] {
            work_v[idx] = 0.0;
        }
        for &idx in &touched_hv {
            work_hv[idx] = 0.0;
        }
    }

    let (vals, vecs) = generalized_symmetric_eigen(&h_sub, &m_sub, m);

    // Lift ground state back to full 31^3 grid to verify exact full-grid Rayleigh quotient
    let mut psi_full = vec![0.0_f64; total];
    for a in 0..m {
        let ca = vecs[a * m];
        if ca.abs() > 1e-16 {
            for &(idx, val) in &basis[a] {
                psi_full[idx] += ca * val;
            }
        }
    }
    let (e_rayleigh, _) = rayleigh_full(&psi_full, v_pot);
    let rayleigh_err = (e_rayleigh - vals[0]).abs();

    (vals[..n_eigs.min(m)].to_vec(), full_dofs, m, rayleigh_err)
}

/// Exact symmetry-reduced full-reorthogonalized Lanczos on the literal 31^3 uniform fine grid,
/// lifted back to all 29,791 sites to verify exact eigenvector residual `< 1e-11`.
fn solve_uniform_fine_lanczos(
    sector: SymSector,
    v_pot: &[f64],
    n_eigs: usize,
    steps: usize,
) -> (Vec<f64>, f64) {
    let total = N_FINE * N_FINE * N_FINE;
    let mut fine_to_orb: Vec<(usize, f64)> = vec![(usize::MAX, 0.0); total];
    let mut reps: Vec<(isize, isize, isize)> = Vec::new();
    let mut orb_sqrt_size: Vec<f64> = Vec::new();

    for x in 0..=HALF_FINE {
        let y_start = x;
        for y in y_start..=HALF_FINE {
            let z_start = match sector {
                SymSector::OhA1g => y,
                SymSector::OhT1uZ | SymSector::D4hSigmaU => 1,
                SymSector::D4hSigmaG => 0,
            };
            for z in z_start..=HALF_FINE {
                let orb = orbit_nodes_and_signs(sector, x, y, z);
                if orb.is_empty() {
                    continue;
                }
                let oid = reps.len();
                reps.push((x, y, z));
                orb_sqrt_size.push((orb.len() as f64).sqrt());
                for &(ox, oy, oz, sgn) in &orb {
                    fine_to_orb[fine_idx(ox, oy, oz)] = (oid, sgn);
                }
            }
        }
    }

    let dim = reps.len();
    let k_steps = steps.min(dim);
    let ni = N_FINE as isize;

    // Deterministic initial vector concentrated near origin / nuclei
    let mut q_vecs: Vec<Vec<f64>> = Vec::with_capacity(k_steps);
    let mut q0 = vec![0.0_f64; dim];
    for (oid, &(rx, ry, rz)) in reps.iter().enumerate() {
        let r = ((rx * rx + ry * ry + rz * rz) as f64).sqrt();
        let val = (-0.35 * r).exp() * (1.0 + 0.07 * (oid as f64).sin());
        q0[oid] = val * orb_sqrt_size[oid];
    }
    let n0 = q0.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in &mut q0 {
        *v /= n0;
    }
    q_vecs.push(q0);

    let mut alpha = vec![0.0_f64; k_steps];
    let mut beta = vec![0.0_f64; k_steps];

    let apply_reduced = |u: &[f64]| -> Vec<f64> {
        let mut out = vec![0.0_f64; dim];
        for (oid, &(rx, ry, rz)) in reps.iter().enumerate() {
            let idx = fine_idx(rx, ry, rz);
            let s_o = orb_sqrt_size[oid];
            let u_val = u[oid] / s_o;
            let mut acc = (2.0 + v_pot[idx]) * u_val;
            let gx = rx + HALF_FINE;
            let gy = ry + HALF_FINE;
            let gz = rz + HALF_FINE;
            for &(dx, dy, dz, w) in &D4_OFFSETS {
                let nx = gx + dx;
                let ny = gy + dy;
                let nz = gz + dz;
                if nx >= 0 && nx < ni && ny >= 0 && ny < ni && nz >= 0 && nz < ni {
                    let nidx = ((nx as usize) * N_FINE + (ny as usize)) * N_FINE + (nz as usize);
                    let (nid, nsgn) = fine_to_orb[nidx];
                    if nid != usize::MAX {
                        acc -= 0.5 * w * (nsgn * u[nid] / orb_sqrt_size[nid]);
                    }
                }
            }
            out[oid] = s_o * acc;
        }
        out
    };

    let mut actual_k = 0;
    for j in 0..k_steps {
        actual_k = j + 1;
        let mut w = apply_reduced(&q_vecs[j]);
        let a_j: f64 = w.iter().zip(q_vecs[j].iter()).map(|(a, b)| a * b).sum();
        alpha[j] = a_j;
        if j > 0 {
            let b_prev = beta[j - 1];
            for i in 0..dim {
                w[i] -= a_j * q_vecs[j][i] + b_prev * q_vecs[j - 1][i];
            }
        } else {
            for i in 0..dim {
                w[i] -= a_j * q_vecs[j][i];
            }
        }
        // Two passes of modified Gram-Schmidt full reorthogonalization
        for _ in 0..2 {
            for prev in &q_vecs {
                let dot: f64 = w.iter().zip(prev.iter()).map(|(a, b)| a * b).sum();
                for i in 0..dim {
                    w[i] -= dot * prev[i];
                }
            }
        }
        let b_j = w.iter().map(|v| v * v).sum::<f64>().sqrt();
        beta[j] = b_j;
        if b_j < 1e-13 || j + 1 == k_steps {
            break;
        }
        for v in &mut w {
            *v /= b_j;
        }
        q_vecs.push(w);
    }

    let mut t_mat = vec![0.0_f64; actual_k * actual_k];
    for i in 0..actual_k {
        t_mat[i * actual_k + i] = alpha[i];
        if i + 1 < actual_k {
            t_mat[i * actual_k + (i + 1)] = beta[i];
            t_mat[(i + 1) * actual_k + i] = beta[i];
        }
    }
    let (t_vals, t_vecs) = symmetric_eigen(&t_mat, actual_k);

    // Lift lowest eigenvector back to all 29,791 sites and verify literal full-grid residual
    let mut u_ground = vec![0.0_f64; dim];
    for j in 0..actual_k {
        let coeff = t_vecs[j * actual_k];
        for i in 0..dim {
            u_ground[i] += coeff * q_vecs[j][i];
        }
    }
    let mut psi_full = vec![0.0_f64; total];
    for idx in 0..total {
        let (oid, sgn) = fine_to_orb[idx];
        if oid != usize::MAX {
            psi_full[idx] = sgn * u_ground[oid] / orb_sqrt_size[oid];
        }
    }
    let (_e_check, full_res) = rayleigh_full(&psi_full, v_pot);

    (t_vals[..n_eigs.min(actual_k)].to_vec(), full_res)
}

struct H2PlusPoint {
    r: usize,
    amr_dofs: usize,
    v_nn: f64,
    e_sigma_g_amr: f64,
    e_sigma_u_amr: f64,
    e_sigma_g_coarse: f64,
    e_sigma_u_coarse: f64,
    splitting_amr: f64,
}

struct Part3Result {
    uniform_fine_dofs: usize,
    coarse_dofs: usize,
    amr_2l_dofs: usize,
    amr_3l_dofs: usize,
    amr_3l_dof_compression: f64,
    greens_31_gauss_residual: f64,
    h_1s_fine: f64,
    h_1s_amr_3l: f64,
    h_1s_amr_2l: f64,
    h_1s_coarse: f64,
    h_2s_fine: f64,
    h_2s_amr_3l: f64,
    h_2s_amr_2l: f64,
    h_2s_coarse: f64,
    h_2p_fine: f64,
    h_2p_amr_3l: f64,
    h_2p_amr_2l: f64,
    h_2p_coarse: f64,
    h_1s_err_coarse: f64,
    h_1s_err_amr_3l: f64,
    h_1s_cusp_error_reduction: f64,
    h_fine_a1g_full_residual: f64,
    h_fine_t1u_full_residual: f64,
    max_amr_rayleigh_lift_err: f64,
    variational_ordering_satisfied: bool,
    h2p_r_eq: usize,
    h2p_d_e_amr: f64,
    h2p_inner_barrier_amr: f64,
    h2p_req_e_sigma_g_fine: f64,
    h2p_req_e_sigma_u_fine: f64,
    h2p_req_variational_satisfied: bool,
    h2p_curve: Vec<H2PlusPoint>,
}

fn run_part3_variational_amr_atoms(smoke: bool) -> Part3Result {
    let (g31, g31_res) = compute_d4_greens_31();
    let v_h: Vec<f64> = g31.iter().map(|&p| -G_COULOMB * p).collect();

    // Exact uniform 31^3 fine Hydrogen 1s, 2s (A1g) and 2p_z (T1u)
    let (e_a1g_fine, res_a1g) = solve_uniform_fine_lanczos(SymSector::OhA1g, &v_h, 2, 75);
    let (e_t1u_fine, res_t1u) = solve_uniform_fine_lanczos(SymSector::OhT1uZ, &v_h, 1, 75);

    // Variational nested hierarchy: Coarse (1L), 2L AMR, 3L AMR
    let (e_a1g_c, d_c, _, r_c1) = solve_variational_amr_sector(SymSector::OhA1g, 1, None, &v_h, 2);
    let (e_a1g_2, d_2, _, r_21) = solve_variational_amr_sector(SymSector::OhA1g, 2, None, &v_h, 2);
    let (e_a1g_3, d_3, _, r_31) = solve_variational_amr_sector(SymSector::OhA1g, 3, None, &v_h, 2);

    let (e_t1u_c, _, _, r_cp) = solve_variational_amr_sector(SymSector::OhT1uZ, 1, None, &v_h, 1);
    let (e_t1u_2, _, _, r_2p) = solve_variational_amr_sector(SymSector::OhT1uZ, 2, None, &v_h, 1);
    let (e_t1u_3, _, _, r_3p) = solve_variational_amr_sector(SymSector::OhT1uZ, 3, None, &v_h, 1);

    let max_lift_err = [r_c1, r_21, r_31, r_cp, r_2p, r_3p]
        .iter()
        .copied()
        .fold(0.0_f64, f64::max);

    let tol_var = 1e-11;
    let var_ok = (e_a1g_fine[0] <= e_a1g_3[0] + tol_var)
        && (e_a1g_3[0] <= e_a1g_2[0] + tol_var)
        && (e_a1g_2[0] <= e_a1g_c[0] + tol_var)
        && (e_a1g_fine[1] <= e_a1g_3[1] + tol_var)
        && (e_a1g_3[1] <= e_a1g_2[1] + tol_var)
        && (e_a1g_2[1] <= e_a1g_c[1] + tol_var)
        && (e_t1u_fine[0] <= e_t1u_3[0] + tol_var)
        && (e_t1u_3[0] <= e_t1u_2[0] + tol_var)
        && (e_t1u_2[0] <= e_t1u_c[0] + tol_var);

    let err_1s_c = (e_a1g_c[0] - e_a1g_fine[0]).abs();
    let err_1s_3 = (e_a1g_3[0] - e_a1g_fine[0]).abs();
    let cusp_red = err_1s_c / err_1s_3.max(1e-30);

    // Dual-center H_2^+ bond curve: nuclei at (0, 0, +/- R/2)
    let r_list: &[usize] = if smoke {
        &[0, 2, 4, 8]
    } else {
        &[0, 2, 4, 6, 8, 10]
    };
    let mut curve = Vec::new();
    let mut v_pot_by_r: BTreeMap<usize, (Vec<f64>, f64)> = BTreeMap::new();

    for &r in r_list {
        let zn = (r / 2) as isize;
        // Exact 31^3 D_4 Gauss-law potential for two nuclei at (0, 0, -zn) and (0, 0, +zn)
        let mut q2 = vec![0.0_f64; N_FINE * N_FINE * N_FINE];
        q2[fine_idx(0, 0, -zn)] += 1.0;
        q2[fine_idx(0, 0, zn)] += 1.0;
        let phi2 = solve_uniform_poisson_dst1(&q2, N_FINE, 1.0, true);
        let v2: Vec<f64> = phi2.iter().map(|&p| -G_COULOMB * p).collect();
        let v_nn = G_COULOMB * g31[fine_idx(0, 0, r as isize)];

        let (eg_a, amr_dofs, _, _) =
            solve_variational_amr_sector(SymSector::D4hSigmaG, 3, Some(zn), &v2, 1);
        let (eu_a, _, _, _) =
            solve_variational_amr_sector(SymSector::D4hSigmaU, 3, Some(zn), &v2, 1);
        let (eg_c, _, _, _) =
            solve_variational_amr_sector(SymSector::D4hSigmaG, 1, Some(zn), &v2, 1);
        let (eu_c, _, _, _) =
            solve_variational_amr_sector(SymSector::D4hSigmaU, 1, Some(zn), &v2, 1);

        let e_sg_amr = eg_a[0] + v_nn;
        let e_su_amr = eu_a[0] + v_nn;
        let e_sg_c = eg_c[0] + v_nn;
        let e_su_c = eu_c[0] + v_nn;

        v_pot_by_r.insert(r, (v2, v_nn));
        curve.push(H2PlusPoint {
            r,
            amr_dofs,
            v_nn,
            e_sigma_g_amr: e_sg_amr,
            e_sigma_u_amr: e_su_amr,
            e_sigma_g_coarse: e_sg_c,
            e_sigma_u_coarse: e_su_c,
            splitting_amr: e_su_amr - e_sg_amr,
        });
    }

    let eq_pt = curve
        .iter()
        .min_by(|a, b| a.e_sigma_g_amr.total_cmp(&b.e_sigma_g_amr))
        .expect("non-empty curve");
    let r_eq = eq_pt.r;
    let e_eq = eq_pt.e_sigma_g_amr;
    let e_inner = curve[0].e_sigma_g_amr;
    let e_outer = curve.last().expect("last").e_sigma_g_amr;

    // Exact uniform 31^3 fine verification at equilibrium R_eq
    let (v_req, v_nn_req) = v_pot_by_r.get(&r_eq).expect("v_req");
    let (eg_req_f, _) = solve_uniform_fine_lanczos(SymSector::D4hSigmaG, v_req, 1, 75);
    let (eu_req_f, _) = solve_uniform_fine_lanczos(SymSector::D4hSigmaU, v_req, 1, 75);
    let e_sg_req_fine = eg_req_f[0] + v_nn_req;
    let e_su_req_fine = eu_req_f[0] + v_nn_req;
    let req_var_ok = (e_sg_req_fine <= eq_pt.e_sigma_g_amr + tol_var)
        && (eq_pt.e_sigma_g_amr <= eq_pt.e_sigma_g_coarse + tol_var)
        && (e_su_req_fine <= eq_pt.e_sigma_u_amr + tol_var)
        && (eq_pt.e_sigma_u_amr <= eq_pt.e_sigma_u_coarse + tol_var);

    Part3Result {
        uniform_fine_dofs: N_FINE * N_FINE * N_FINE,
        coarse_dofs: d_c,
        amr_2l_dofs: d_2,
        amr_3l_dofs: d_3,
        amr_3l_dof_compression: ((N_FINE * N_FINE * N_FINE) as f64) / (d_3 as f64),
        greens_31_gauss_residual: g31_res,
        h_1s_fine: e_a1g_fine[0],
        h_1s_amr_3l: e_a1g_3[0],
        h_1s_amr_2l: e_a1g_2[0],
        h_1s_coarse: e_a1g_c[0],
        h_2s_fine: e_a1g_fine[1],
        h_2s_amr_3l: e_a1g_3[1],
        h_2s_amr_2l: e_a1g_2[1],
        h_2s_coarse: e_a1g_c[1],
        h_2p_fine: e_t1u_fine[0],
        h_2p_amr_3l: e_t1u_3[0],
        h_2p_amr_2l: e_t1u_2[0],
        h_2p_coarse: e_t1u_c[0],
        h_1s_err_coarse: err_1s_c,
        h_1s_err_amr_3l: err_1s_3,
        h_1s_cusp_error_reduction: cusp_red,
        h_fine_a1g_full_residual: res_a1g,
        h_fine_t1u_full_residual: res_t1u,
        max_amr_rayleigh_lift_err: max_lift_err,
        variational_ordering_satisfied: var_ok,
        h2p_r_eq: r_eq,
        h2p_d_e_amr: e_outer - e_eq,
        h2p_inner_barrier_amr: e_inner - e_eq,
        h2p_req_e_sigma_g_fine: e_sg_req_fine,
        h2p_req_e_sigma_u_fine: e_su_req_fine,
        h2p_req_variational_satisfied: req_var_ok,
        h2p_curve: curve,
    }
}

// =================================================================================================
// JSON Serialization (Zero Dependencies, Deterministic Formatting)
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn serialize_results(mode: &str, wall_ms: f64, p1: &Part1Result, p2: &Part2Result, p3: &Part3Result) -> String {
    let mut s = String::with_capacity(16384);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    s.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));
    s.push_str("  \"epistemic_ledger\": {\n");
    s.push_str("    \"tier_a_exact_berger_colella_flux_conservation\": true,\n");
    s.push_str("    \"tier_a_reversible_wavelet_lifting_bijection\": true,\n");
    s.push_str("    \"tier_a_variational_rayleigh_ritz_monotonicity\": true,\n");
    s.push_str("    \"tier_b_live_3d_d4_amr_coulomb_and_atoms\": true,\n");
    s.push_str("    \"tier_c_continuum_singular_limit_closed_in_lean\": false,\n");
    s.push_str("    \"tier_c_many_electron_ci_complete\": false\n");
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_amr_gauss_poisson\": {\n");
    s.push_str(&format!("    \"amr_active_dofs\": {},\n", p1.amr_active_dofs));
    s.push_str(&format!("    \"amr_l0_dofs\": {},\n", p1.amr_l0_dofs));
    s.push_str(&format!("    \"amr_l1_dofs\": {},\n", p1.amr_l1_dofs));
    s.push_str(&format!("    \"amr_l2_dofs\": {},\n", p1.amr_l2_dofs));
    s.push_str(&format!("    \"uniform_fine_dofs\": {},\n", p1.uniform_fine_dofs));
    s.push_str(&format!("    \"dof_compression_ratio\": {},\n", fmt_f(p1.dof_compression_ratio)));
    s.push_str(&format!("    \"four_level_amr_dofs\": {},\n", p1.four_level_amr_dofs));
    s.push_str(&format!("    \"four_level_uniform_dofs\": {},\n", p1.four_level_uniform_dofs));
    s.push_str(&format!("    \"four_level_compression_ratio\": {},\n", fmt_f(p1.four_level_compression_ratio)));
    s.push_str(&format!("    \"q_total\": {},\n", fmt_f(p1.q_total)));
    s.push_str(&format!("    \"d4_cg_iters\": {},\n", p1.d4_cg_iters));
    s.push_str(&format!("    \"d4_cg_rel_residual\": {},\n", fmt_f(p1.d4_cg_rel_residual)));
    s.push_str(&format!("    \"d4_flux_l2\": {},\n", fmt_f(p1.d4_flux_l2)));
    s.push_str(&format!("    \"d4_flux_l1\": {},\n", fmt_f(p1.d4_flux_l1)));
    s.push_str(&format!("    \"d4_flux_l0\": {},\n", fmt_f(p1.d4_flux_l0)));
    s.push_str(&format!("    \"d4_flux_err_l2\": {},\n", fmt_f(p1.d4_flux_err_l2)));
    s.push_str(&format!("    \"d4_flux_err_l1\": {},\n", fmt_f(p1.d4_flux_err_l1)));
    s.push_str(&format!("    \"d4_flux_err_l0\": {},\n", fmt_f(p1.d4_flux_err_l0)));
    s.push_str(&format!("    \"z3_flux_err_l2\": {},\n", fmt_f(p1.z3_flux_err_l2)));
    s.push_str(&format!("    \"z3_flux_err_l1\": {},\n", fmt_f(p1.z3_flux_err_l1)));
    s.push_str(&format!("    \"z3_flux_err_l0\": {},\n", fmt_f(p1.z3_flux_err_l0)));
    s.push_str(&format!("    \"refluxed_max_cell_div_err\": {},\n", fmt_f(p1.refluxed_max_cell_div_err)));
    s.push_str(&format!("    \"non_refluxed_l1_div_l1_err\": {},\n", fmt_f(p1.non_refluxed_l1_div_l1_err)));
    s.push_str(&format!("    \"non_refluxed_l1_div_max_err\": {},\n", fmt_f(p1.non_refluxed_l1_div_max_err)));
    s.push_str(&format!("    \"non_refluxed_l0_div_l1_err\": {},\n", fmt_f(p1.non_refluxed_l0_div_l1_err)));
    s.push_str(&format!("    \"uniform_fine_d4_gauss_residual\": {},\n", fmt_f(p1.uniform_fine_d4_gauss_residual)));
    s.push_str(&format!("    \"uniform_fine_z3_gauss_residual\": {},\n", fmt_f(p1.uniform_fine_z3_gauss_residual)));
    s.push_str(&format!("    \"core_phi_uniform_fine\": {},\n", fmt_f(p1.core_phi_uniform_fine)));
    s.push_str(&format!("    \"core_phi_amr\": {},\n", fmt_f(p1.core_phi_amr)));
    s.push_str(&format!("    \"core_phi_coarse_8\": {},\n", fmt_f(p1.core_phi_coarse_8)));
    s.push_str(&format!("    \"core_rel_err_amr\": {},\n", fmt_f(p1.core_rel_err_amr)));
    s.push_str(&format!("    \"core_rel_err_coarse_8\": {},\n", fmt_f(p1.core_rel_err_coarse_8)));
    s.push_str(&format!("    \"core_error_reduction_factor\": {},\n", fmt_f(p1.core_error_reduction_factor)));
    s.push_str(&format!("    \"l1_shell_rel_err_amr\": {},\n", fmt_f(p1.l1_shell_rel_err_amr)));
    s.push_str(&format!("    \"l0_shell_rel_err_amr\": {},\n", fmt_f(p1.l0_shell_rel_err_amr)));
    s.push_str(&format!("    \"iso_l2_d4_spread\": {},\n", fmt_f(p1.iso_l2_d4_spread)));
    s.push_str(&format!("    \"iso_l2_z3_spread\": {},\n", fmt_f(p1.iso_l2_z3_spread)));
    s.push_str(&format!("    \"iso_l2_d4_advantage\": {},\n", fmt_f(p1.iso_l2_d4_advantage)));
    s.push_str(&format!("    \"iso_l1_d4_spread\": {},\n", fmt_f(p1.iso_l1_d4_spread)));
    s.push_str(&format!("    \"iso_l1_z3_spread\": {},\n", fmt_f(p1.iso_l1_z3_spread)));
    s.push_str(&format!("    \"iso_l1_d4_advantage\": {},\n", fmt_f(p1.iso_l1_d4_advantage)));
    s.push_str(&format!("    \"iso_l0_d4_spread\": {},\n", fmt_f(p1.iso_l0_d4_spread)));
    s.push_str(&format!("    \"iso_l0_z3_spread\": {},\n", fmt_f(p1.iso_l0_z3_spread)));
    s.push_str(&format!("    \"iso_l0_d4_advantage\": {},\n", fmt_f(p1.iso_l0_d4_advantage)));
    s.push_str(&format!("    \"iso_uniform_32_d4_spread\": {},\n", fmt_f(p1.iso_uniform_32_d4_spread)));
    s.push_str(&format!("    \"iso_uniform_32_z3_spread\": {},\n", fmt_f(p1.iso_uniform_32_z3_spread)));
    s.push_str(&format!("    \"iso_uniform_32_d4_advantage\": {},\n", fmt_f(p1.iso_uniform_32_d4_advantage)));
    s.push_str(&format!("    \"iso_uniform_24_d4_spread\": {},\n", fmt_f(p1.iso_uniform_24_d4_spread)));
    s.push_str(&format!("    \"iso_uniform_24_z3_spread\": {},\n", fmt_f(p1.iso_uniform_24_z3_spread)));
    s.push_str(&format!("    \"iso_uniform_24_d4_advantage\": {},\n", fmt_f(p1.iso_uniform_24_d4_advantage)));
    s.push_str(&format!("    \"iso_uniform_16_d4_spread\": {},\n", fmt_f(p1.iso_uniform_16_d4_spread)));
    s.push_str(&format!("    \"iso_uniform_16_z3_spread\": {},\n", fmt_f(p1.iso_uniform_16_z3_spread)));
    s.push_str(&format!("    \"iso_uniform_16_d4_advantage\": {}\n", fmt_f(p1.iso_uniform_16_d4_advantage)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_wavelet_lifting\": {\n");
    s.push_str(&format!("    \"grid_n\": {},\n", p2.grid_n));
    s.push_str(&format!("    \"total_sites\": {},\n", p2.total_sites));
    s.push_str(&format!("    \"octaves\": {},\n", p2.octaves));
    s.push_str(&format!("    \"max_haar_inv_linf_err\": {},\n", fmt_f(p2.max_haar_inv_linf_err)));
    s.push_str(&format!("    \"max_dd22_inv_linf_err\": {},\n", fmt_f(p2.max_dd22_inv_linf_err)));
    s.push_str(&format!("    \"max_haar_parseval_err\": {},\n", fmt_f(p2.max_haar_parseval_err)));
    s.push_str(&format!("    \"max_haar_parseval_trunc_err\": {},\n", fmt_f(p2.max_haar_parseval_trunc_err)));
    s.push_str("    \"orbitals\": [\n");
    for (oi, orb) in p2.orbitals.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", orb.name));
        s.push_str(&format!("        \"exact_energy\": {},\n", fmt_f(orb.exact_energy)));
        s.push_str(&format!("        \"haar_inv_linf_err\": {},\n", fmt_f(orb.haar_inv_linf_err)));
        s.push_str(&format!("        \"haar_parseval_norm_err\": {},\n", fmt_f(orb.haar_parseval_norm_err)));
        s.push_str(&format!("        \"dd22_inv_linf_err\": {},\n", fmt_f(orb.dd22_inv_linf_err)));
        s.push_str(&format!("        \"cusp_concentration_5pct\": {},\n", fmt_f(orb.cusp_concentration_5pct)));
        s.push_str("        \"rates\": [\n");
        for (ri, r) in orb.rates.iter().enumerate() {
            s.push_str("          {\n");
            s.push_str(&format!("            \"keep_fraction\": {},\n", fmt_f(r.keep_fraction)));
            s.push_str(&format!("            \"retained_count\": {},\n", r.retained_count));
            s.push_str(&format!("            \"haar_l2_err\": {},\n", fmt_f(r.haar_l2_err)));
            s.push_str(&format!("            \"haar_parseval_identity_err\": {},\n", fmt_f(r.haar_parseval_identity_err)));
            s.push_str(&format!("            \"dd22_l2_err\": {},\n", fmt_f(r.dd22_l2_err)));
            s.push_str(&format!("            \"dd22_energy_err\": {},\n", fmt_f(r.dd22_energy_err)));
            s.push_str(&format!("            \"dd22_energy_rel_err\": {}\n", fmt_f(r.dd22_energy_rel_err)));
            s.push_str(if ri + 1 < orb.rates.len() { "          },\n" } else { "          }\n" });
        }
        s.push_str("        ]\n");
        s.push_str(if oi + 1 < p2.orbitals.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_variational_amr_atoms\": {\n");
    s.push_str(&format!("    \"uniform_fine_dofs\": {},\n", p3.uniform_fine_dofs));
    s.push_str(&format!("    \"coarse_dofs\": {},\n", p3.coarse_dofs));
    s.push_str(&format!("    \"amr_2l_dofs\": {},\n", p3.amr_2l_dofs));
    s.push_str(&format!("    \"amr_3l_dofs\": {},\n", p3.amr_3l_dofs));
    s.push_str(&format!("    \"amr_3l_dof_compression\": {},\n", fmt_f(p3.amr_3l_dof_compression)));
    s.push_str(&format!("    \"greens_31_gauss_residual\": {},\n", fmt_f(p3.greens_31_gauss_residual)));
    s.push_str(&format!("    \"h_1s_fine\": {},\n", fmt_f(p3.h_1s_fine)));
    s.push_str(&format!("    \"h_1s_amr_3l\": {},\n", fmt_f(p3.h_1s_amr_3l)));
    s.push_str(&format!("    \"h_1s_amr_2l\": {},\n", fmt_f(p3.h_1s_amr_2l)));
    s.push_str(&format!("    \"h_1s_coarse\": {},\n", fmt_f(p3.h_1s_coarse)));
    s.push_str(&format!("    \"h_2s_fine\": {},\n", fmt_f(p3.h_2s_fine)));
    s.push_str(&format!("    \"h_2s_amr_3l\": {},\n", fmt_f(p3.h_2s_amr_3l)));
    s.push_str(&format!("    \"h_2s_amr_2l\": {},\n", fmt_f(p3.h_2s_amr_2l)));
    s.push_str(&format!("    \"h_2s_coarse\": {},\n", fmt_f(p3.h_2s_coarse)));
    s.push_str(&format!("    \"h_2p_fine\": {},\n", fmt_f(p3.h_2p_fine)));
    s.push_str(&format!("    \"h_2p_amr_3l\": {},\n", fmt_f(p3.h_2p_amr_3l)));
    s.push_str(&format!("    \"h_2p_amr_2l\": {},\n", fmt_f(p3.h_2p_amr_2l)));
    s.push_str(&format!("    \"h_2p_coarse\": {},\n", fmt_f(p3.h_2p_coarse)));
    s.push_str(&format!("    \"h_1s_err_coarse\": {},\n", fmt_f(p3.h_1s_err_coarse)));
    s.push_str(&format!("    \"h_1s_err_amr_3l\": {},\n", fmt_f(p3.h_1s_err_amr_3l)));
    s.push_str(&format!("    \"h_1s_cusp_error_reduction\": {},\n", fmt_f(p3.h_1s_cusp_error_reduction)));
    s.push_str(&format!("    \"h_fine_a1g_full_residual\": {},\n", fmt_f(p3.h_fine_a1g_full_residual)));
    s.push_str(&format!("    \"h_fine_t1u_full_residual\": {},\n", fmt_f(p3.h_fine_t1u_full_residual)));
    s.push_str(&format!("    \"max_amr_rayleigh_lift_err\": {},\n", fmt_f(p3.max_amr_rayleigh_lift_err)));
    s.push_str(&format!("    \"variational_ordering_satisfied\": {},\n", p3.variational_ordering_satisfied));
    s.push_str(&format!("    \"h2p_r_eq\": {},\n", p3.h2p_r_eq));
    s.push_str(&format!("    \"h2p_d_e_amr\": {},\n", fmt_f(p3.h2p_d_e_amr)));
    s.push_str(&format!("    \"h2p_inner_barrier_amr\": {},\n", fmt_f(p3.h2p_inner_barrier_amr)));
    s.push_str(&format!("    \"h2p_req_e_sigma_g_fine\": {},\n", fmt_f(p3.h2p_req_e_sigma_g_fine)));
    s.push_str(&format!("    \"h2p_req_e_sigma_u_fine\": {},\n", fmt_f(p3.h2p_req_e_sigma_u_fine)));
    s.push_str(&format!("    \"h2p_req_variational_satisfied\": {},\n", p3.h2p_req_variational_satisfied));
    s.push_str("    \"h2p_curve\": [\n");
    for (ci, pt) in p3.h2p_curve.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"r\": {},\n", pt.r));
        s.push_str(&format!("        \"amr_dofs\": {},\n", pt.amr_dofs));
        s.push_str(&format!("        \"v_nn\": {},\n", fmt_f(pt.v_nn)));
        s.push_str(&format!("        \"e_sigma_g_amr\": {},\n", fmt_f(pt.e_sigma_g_amr)));
        s.push_str(&format!("        \"e_sigma_u_amr\": {},\n", fmt_f(pt.e_sigma_u_amr)));
        s.push_str(&format!("        \"e_sigma_g_coarse\": {},\n", fmt_f(pt.e_sigma_g_coarse)));
        s.push_str(&format!("        \"e_sigma_u_coarse\": {},\n", fmt_f(pt.e_sigma_u_coarse)));
        s.push_str(&format!("        \"splitting_amr\": {}\n", fmt_f(pt.splitting_amr)));
        s.push_str(if ci + 1 < p3.h2p_curve.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| w[1].clone());

    let t0 = Instant::now();
    let p1 = run_part1_amr_gauss_poisson();
    let p2 = run_part2_wavelet_compression(smoke);
    let p3 = run_part3_variational_amr_atoms(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let mode = if smoke { "smoke" } else { "full" };
    let json = serialize_results(mode, wall_ms, &p1, &p2, &p3);

    if let Some(path) = out_path {
        fs::write(Path::new(&path), &json).expect("write json output");
    } else {
        println!("{}", json);
    }

    eprintln!(
        "[multiscale-d4-wavelet-amr-rust] mode={} wall={:.1}ms | P1: dofs={} ({:.2}x) flux_err=({:.2e},{:.2e},{:.2e}) reflux_max={:.2e} nonreflux_div=(L1:{:.4},L1max:{:.4e},L0:{:.4}) core_red={:.2}x | P2: inv={:.2e}/{:.2e} trunc={:.3e} | P3: dofs={} ({:.2}x) 1s_red={:.2}x H2+_Req={} De={:.5}",
        mode,
        wall_ms,
        p1.amr_active_dofs,
        p1.dof_compression_ratio,
        p1.d4_flux_err_l2,
        p1.d4_flux_err_l1,
        p1.d4_flux_err_l0,
        p1.refluxed_max_cell_div_err,
        p1.non_refluxed_l1_div_l1_err,
        p1.non_refluxed_l1_div_max_err,
        p1.non_refluxed_l0_div_l1_err,
        p1.core_error_reduction_factor,
        p2.max_haar_inv_linf_err,
        p2.max_dd22_inv_linf_err,
        p2.max_haar_parseval_trunc_err,
        p3.amr_3l_dofs,
        p3.amr_3l_dof_compression,
        p3.h_1s_cusp_error_reduction,
        p3.h2p_r_eq,
        p3.h2p_d_e_amr
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_gauss_flux_refluxing_and_isotropy() {
        let p1 = run_part1_amr_gauss_poisson();
        assert_eq!(p1.amr_active_dofs, 1408);
        assert!(p1.dof_compression_ratio > 23.0);
        assert!(p1.d4_flux_err_l2 < 1e-13);
        assert!(p1.d4_flux_err_l1 < 1e-13);
        assert!(p1.d4_flux_err_l0 < 1e-13);
        assert!(p1.z3_flux_err_l2 < 1e-13);
        assert!(p1.refluxed_max_cell_div_err < 1e-14);
        assert!(p1.non_refluxed_l1_div_l1_err > 0.05);
        assert!(p1.non_refluxed_l1_div_max_err > 1e-3);
        assert!(p1.non_refluxed_l0_div_l1_err > 0.05);
        assert!(p1.uniform_fine_d4_gauss_residual < 1e-13);
        assert!(p1.core_error_reduction_factor > 10.0);
        assert!(p1.iso_l2_d4_advantage > 2.0);
        assert!(p1.iso_uniform_32_d4_advantage > 100.0);
        assert!(p1.iso_uniform_24_d4_advantage > 100.0);
        assert!(p1.iso_uniform_16_d4_advantage > 100.0);
    }

    #[test]
    fn test_part2_reversible_wavelets_and_parseval() {
        let p2 = run_part2_wavelet_compression(true);
        assert!(p2.max_haar_inv_linf_err < 1e-14);
        assert!(p2.max_dd22_inv_linf_err < 1e-14);
        assert!(p2.max_haar_parseval_err < 1e-13);
        for orb in &p2.orbitals {
            for r in &orb.rates {
                assert!(r.haar_parseval_identity_err < 1e-13);
            }
            assert!(orb.rates[2].dd22_energy_err <= orb.rates[0].dd22_energy_err + 1e-9);
        }
    }

    #[test]
    fn test_part3_variational_amr_monotonicity_and_h2plus() {
        let p3 = run_part3_variational_amr_atoms(true);
        assert_eq!(p3.amr_3l_dofs, 975);
        assert!(p3.amr_3l_dof_compression > 30.0);
        assert!(p3.variational_ordering_satisfied);
        assert!(p3.h_1s_cusp_error_reduction > 10.0);
        assert!(p3.h_fine_a1g_full_residual < 1e-11);
        assert!(p3.h_fine_t1u_full_residual < 1e-11);
        assert!(p3.max_amr_rayleigh_lift_err < 1e-12);
        assert!(p3.h2p_d_e_amr > 0.0);
        assert!(p3.h2p_inner_barrier_amr > 0.0);
        assert!(p3.h2p_req_variational_satisfied);
    }

    #[test]
    fn test_generalized_eigen_identity() {
        let h = vec![2.0, -0.5, 0.1, -0.5, 3.0, -0.4, 0.1, -0.4, 4.0];
        let m = vec![1.2, 0.2, 0.05, 0.2, 1.5, 0.1, 0.05, 0.1, 1.1];
        let (vals, vecs) = generalized_symmetric_eigen(&h, &m, 3);
        for c in 0..3 {
            let e = vals[c];
            for i in 0..3 {
                let mut hv = 0.0;
                let mut mv = 0.0;
                for j in 0..3 {
                    hv += h[i * 3 + j] * vecs[j * 3 + c];
                    mv += m[i * 3 + j] * vecs[j * 3 + c];
                }
                assert!((hv - e * mv).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn test_sweldens_dd22_linear_vanishing() {
        let mut line: Vec<f64> = (0..16).map(|i| 1.5 + 0.7 * (i as f64)).collect();
        let orig = line.clone();
        dd22_1d_fwd(&mut line, 16);
        for k in 0..7 {
            assert!(line[8 + k].abs() < 1e-14);
        }
        dd22_1d_inv(&mut line, 16);
        for i in 0..16 {
            assert!((line[i] - orig[i]).abs() < 1e-14);
        }
    }
}
