//! Exact 4D causal triangulation seeds (`S^3 x S^1`) built from the 24-cell and 16-cell
//! polytopes, plus a static flat periodic `D_4` 4-torus graph control for spectral dimension.

use std::collections::BTreeSet;

/// Spatial 3-sphere simplicial complex (`V` vertices, `T` tetrahedra).
#[derive(Clone, Debug)]
pub struct SpatialSeed3D {
    pub label: &'static str,
    pub num_vertices: usize,
    pub tetrahedra: Vec<[u32; 4]>,
}

/// Returns the 24 integer vertices of the 24-cell (`+-e_i +- e_j`, `i < j`, squared norm `2`).
pub fn twenty_four_cell_vertices() -> Vec<[i32; 4]> {
    let mut verts = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    verts.push(v);
                }
            }
        }
    }
    verts
}

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

/// Builds the exact triangulated 24-cell `S^3` spatial slice (`V=24, E=120, F=192, T=96, chi=0`).
///
/// The 24-cell boundary consists of 24 regular octahedra (corresponding to the 24 dual-cell
/// directions: 8 axis vectors `+-2 e_k` and 16 orthant vectors `(+-1)^4`). Each octahedron has
/// 3 opposite vertex pairs (`u . v = 0`); subdividing each octahedron along its canonical lowest-ID
/// opposite pair adds 24 distinct interior diagonals (zero edge collisions across facets) and
/// yields 24 * 4 = 96 tetrahedra forming a closed simplicial 3-sphere.
pub fn build_twenty_four_cell_s3() -> SpatialSeed3D {
    let verts = twenty_four_cell_vertices();
    assert_eq!(verts.len(), 24);

    // Construct the 24 dual-cell facet normals (scaled so vertex . normal == 2 on each facet).
    let mut duals: Vec<[i32; 4]> = Vec::with_capacity(24);
    for k in 0..4 {
        for &s in &[-2, 2] {
            let mut d = [0i32; 4];
            d[k] = s;
            duals.push(d);
        }
    }
    for s0 in [-1, 1] {
        for s1 in [-1, 1] {
            for s2 in [-1, 1] {
                for s3 in [-1, 1] {
                    duals.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    assert_eq!(duals.len(), 24);

    let mut tetrahedra: Vec<[u32; 4]> = Vec::with_capacity(96);
    let mut used_diagonals: BTreeSet<(u32, u32)> = BTreeSet::new();

    for d in &duals {
        let mut oct_verts: Vec<u32> = Vec::with_capacity(6);
        for (idx, v) in verts.iter().enumerate() {
            if dot4(*v, *d) == 2 {
                oct_verts.push(idx as u32);
            }
        }
        assert_eq!(oct_verts.len(), 6, "each 24-cell facet must be an octahedron with 6 vertices");

        // Partition the 6 vertices into 3 opposite pairs (u . v == 0 inside the facet).
        let mut pairs: Vec<(u32, u32)> = Vec::with_capacity(3);
        let mut paired = [false; 6];
        for i in 0..6 {
            if paired[i] {
                continue;
            }
            let ui = oct_verts[i];
            let mut found = None;
            for j in (i + 1)..6 {
                if !paired[j] && dot4(verts[ui as usize], verts[oct_verts[j] as usize]) == 0 {
                    found = Some(j);
                    break;
                }
            }
            let j = found.expect("octahedron vertex must have unique opposite vertex");
            paired[i] = true;
            paired[j] = true;
            let uj = oct_verts[j];
            pairs.push((ui.min(uj), ui.max(uj)));
        }
        assert_eq!(pairs.len(), 3);
        pairs.sort_unstable();

        // Pick the canonical lowest-ID opposite pair as the subdivision axis (p, q).
        let (p, q) = pairs[0];
        assert!(
            used_diagonals.insert((p, q)),
            "interior octahedral diagonal must be unique across all 24 facets"
        );

        // The remaining two opposite pairs form the equatorial 4-cycle:
        // (c0, c2) opposite and (c1, c3) opposite => cycle c0 - c1 - c2 - c3 - c0.
        let (c0, c2) = pairs[1];
        let (c1, c3) = pairs[2];
        let eq = [c0, c1, c2, c3];
        for k in 0..4 {
            let mut tet = [p, q, eq[k], eq[(k + 1) % 4]];
            tet.sort_unstable();
            tetrahedra.push(tet);
        }
    }

    assert_eq!(tetrahedra.len(), 96);
    SpatialSeed3D {
        label: "24-cell",
        num_vertices: 24,
        tetrahedra,
    }
}

/// Builds the exact minimal 16-cell (cross-polytope) `S^3` spatial slice (`V=8, E=24, F=32, T=16, chi=0`).
pub fn build_sixteen_cell_s3() -> SpatialSeed3D {
    // 4 opposite pairs: (0,1), (2,3), (4,5), (6,7).
    let mut tetrahedra = Vec::with_capacity(16);
    for b0 in 0u32..2 {
        for b1 in 0u32..2 {
            for b2 in 0u32..2 {
                for b3 in 0u32..2 {
                    let tet = [b0, 2 + b1, 4 + b2, 6 + b3];
                    tetrahedra.push(tet);
                }
            }
        }
    }
    assert_eq!(tetrahedra.len(), 16);
    SpatialSeed3D {
        label: "16-cell",
        num_vertices: 8,
        tetrahedra,
    }
}

/// Static flat periodic `D_4` 4-torus adjacency graph (even-sum sublattice of `Z_L^4`,
/// `L` even, `N = L^4 / 2` sites, each with 24 nearest neighbors `+-e_i +- e_j`).
#[derive(Clone, Debug)]
pub struct FlatD4Torus {
    pub side_l: usize,
    pub num_sites: usize,
    pub neighbors: Vec<[u32; 24]>,
}

impl FlatD4Torus {
    pub fn build(side_l: usize) -> Self {
        assert!(
            side_l >= 4 && side_l % 2 == 0,
            "periodic D_4 4-torus requires even side length L >= 4"
        );
        let l = side_l;
        let total_grid = l * l * l * l;
        let mut grid_to_site = vec![u32::MAX; total_grid];
        let mut coords: Vec<[usize; 4]> = Vec::with_capacity(total_grid / 2);

        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let g = ((x0 * l + x1) * l + x2) * l + x3;
                            grid_to_site[g] = coords.len() as u32;
                            coords.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }

        let num_sites = coords.len();
        assert_eq!(num_sites, total_grid / 2);

        let offsets = twenty_four_cell_vertices();
        let mut neighbors = vec![[0u32; 24]; num_sites];
        let li = l as i32;

        for (site_idx, &[x0, x1, x2, x3]) in coords.iter().enumerate() {
            for (k, off) in offsets.iter().enumerate() {
                let y0 = (x0 as i32 + off[0]).rem_euclid(li) as usize;
                let y1 = (x1 as i32 + off[1]).rem_euclid(li) as usize;
                let y2 = (x2 as i32 + off[2]).rem_euclid(li) as usize;
                let y3 = (x3 as i32 + off[3]).rem_euclid(li) as usize;
                let g = ((y0 * l + y1) * l + y2) * l + y3;
                let nbr = grid_to_site[g];
                debug_assert_ne!(nbr, u32::MAX);
                neighbors[site_idx][k] = nbr;
            }
        }

        Self {
            side_l: l,
            num_sites,
            neighbors,
        }
    }
}
