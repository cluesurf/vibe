import {
  D4_ROOTS,
  E3_D3_OFFSETS,
  H2_CIRCUMRADIUS_KLEIN,
  H3_OCT_SIGNS,
  kleinToPoincare2D,
  projectD4CoxeterPlane,
  slice24CellAtW,
} from './geometries'
import {
  CellSubdivision,
  IDENTITY_ROTATION_4D,
  PointND,
  Rotation4D,
  SubdividedRegion,
  SubdivisionSpacing,
  UniverseId,
  Vec2,
  Vec3,
  Vec4,
} from './types'

const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

function lerp2(a: Vec2, b: Vec2, t: number): Vec2 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]
}

function centroidND(pts: readonly PointND[], dim: number): number[] {
  const acc = new Array<number>(dim).fill(0)

  if (pts.length === 0) {return acc}

  for (const p of pts) {
    for (let i = 0; i < dim; i++) {
      acc[i] = (acc[i] ?? 0) + (p[i] ?? 0)
    }
  }

  for (let i = 0; i < dim; i++) {
    acc[i] = (acc[i] ?? 0) / pts.length
  }

  return acc
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

/** Exact 2D polygon area via shoelace formula. */
export function polygonArea2D(pts: readonly PointND[]): number {
  let sum = 0

  const n = pts.length

  for (let i = 0; i < n; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]

    if (a === undefined || b === undefined) {continue}

    sum += (a[0] ?? 0) * (b[1] ?? 0) - (b[0] ?? 0) * (a[1] ?? 0)
  }

  return Math.abs(sum) * 0.5
}

/**
 * Projects a local Klein disk point inside the central {6,4} hexagon through
 * a cell's 3x3 O+(2,1) Lorentz frame into the global Poincaré disk.
 */
export function projectH2LocalKleinToPoincare(
  lorentzFrame: Float64Array,
  localKlein: Vec2,
): Vec2 {
  const kx = localKlein[0]
  const ky = localKlein[1]
  // Homogeneous Klein point (1, kx, ky) maps linearly under O+(2,1)
  const t =
    (lorentzFrame[0] ?? 1) +
    (lorentzFrame[1] ?? 0) * kx +
    (lorentzFrame[2] ?? 0) * ky
  const x =
    (lorentzFrame[3] ?? 0) +
    (lorentzFrame[4] ?? 1) * kx +
    (lorentzFrame[5] ?? 0) * ky
  const y =
    (lorentzFrame[6] ?? 0) +
    (lorentzFrame[7] ?? 0) * kx +
    (lorentzFrame[8] ?? 1) * ky

  if (Math.abs(t) < 1e-12) {return [0, 0]}

  return kleinToPoincare2D([x / t, y / t])
}

/**
 * Projects a local Klein 3-ball point inside the central {3,4,4} ideal
 * octahedron through a cell's 4x4 O+(3,1) Lorentz frame into global Klein 3-ball
 * coordinates. Works smoothly even on ideal boundary vertices.
 */
export function projectH3LocalKleinToGlobalKlein(
  lorentzFrame: Float64Array,
  localKlein: Vec3,
): Vec3 {
  const kx = localKlein[0]
  const ky = localKlein[1]
  const kz = localKlein[2]
  const x0 =
    (lorentzFrame[0] ?? 1) +
    (lorentzFrame[1] ?? 0) * kx +
    (lorentzFrame[2] ?? 0) * ky +
    (lorentzFrame[3] ?? 0) * kz
  const x1 =
    (lorentzFrame[4] ?? 0) +
    (lorentzFrame[5] ?? 1) * kx +
    (lorentzFrame[6] ?? 0) * ky +
    (lorentzFrame[7] ?? 0) * kz
  const x2 =
    (lorentzFrame[8] ?? 0) +
    (lorentzFrame[9] ?? 0) * kx +
    (lorentzFrame[10] ?? 1) * ky +
    (lorentzFrame[11] ?? 0) * kz
  const x3 =
    (lorentzFrame[12] ?? 0) +
    (lorentzFrame[13] ?? 0) * kx +
    (lorentzFrame[14] ?? 0) * ky +
    (lorentzFrame[15] ?? 1) * kz

  if (Math.abs(x0) < 1e-12) {return [0, 0, 0]}

  return [x1 / x0, x2 / x0, x3 / x0]
}

/**
 * Projects a local Klein 4-ball point inside the central {3,4,3,4} ideal
 * 24-cell through a cell's 5x5 O+(4,1) Lorentz frame into global Klein 4-ball
 * coordinates. Works smoothly even on ideal boundary vertices.
 */
export function projectH4LocalKleinToGlobalKlein(
  lorentzFrame: Float64Array,
  localKlein: Vec4,
): Vec4 {
  const k1 = localKlein[0]
  const k2 = localKlein[1]
  const k3 = localKlein[2]
  const k4 = localKlein[3]
  const x0 =
    (lorentzFrame[0] ?? 1) +
    (lorentzFrame[1] ?? 0) * k1 +
    (lorentzFrame[2] ?? 0) * k2 +
    (lorentzFrame[3] ?? 0) * k3 +
    (lorentzFrame[4] ?? 0) * k4
  const x1 =
    (lorentzFrame[5] ?? 0) +
    (lorentzFrame[6] ?? 1) * k1 +
    (lorentzFrame[7] ?? 0) * k2 +
    (lorentzFrame[8] ?? 0) * k3 +
    (lorentzFrame[9] ?? 0) * k4
  const x2 =
    (lorentzFrame[10] ?? 0) +
    (lorentzFrame[11] ?? 0) * k1 +
    (lorentzFrame[12] ?? 1) * k2 +
    (lorentzFrame[13] ?? 0) * k3 +
    (lorentzFrame[14] ?? 0) * k4
  const x3 =
    (lorentzFrame[15] ?? 0) +
    (lorentzFrame[16] ?? 0) * k1 +
    (lorentzFrame[17] ?? 0) * k2 +
    (lorentzFrame[18] ?? 1) * k3 +
    (lorentzFrame[19] ?? 0) * k4
  const x4 =
    (lorentzFrame[20] ?? 0) +
    (lorentzFrame[21] ?? 0) * k1 +
    (lorentzFrame[22] ?? 0) * k2 +
    (lorentzFrame[23] ?? 0) * k3 +
    (lorentzFrame[24] ?? 1) * k4

  if (Math.abs(x0) < 1e-12) {
    return [0, 0, 0, 0]
  }

  return [x1 / x0, x2 / x0, x3 / x0, x4 / x0]
}

/** Exact 3D planar polygon area via fan cross-product magnitude. */
export function polygonArea3D(pts: readonly PointND[]): number {
  if (pts.length < 3) {
    return 0
  }

  const p0 = pts[0]

  if (p0 === undefined) {
    return 0
  }

  const a0: Vec3 = [p0[0] ?? 0, p0[1] ?? 0, p0[2] ?? 0]

  let sx = 0
  let sy = 0
  let sz = 0

  for (let i = 1; i + 1 < pts.length; i++) {
    const p1 = pts[i]
    const p2 = pts[i + 1]

    if (p1 === undefined || p2 === undefined) {
      continue
    }

    const c = cross3(
      sub3([p1[0] ?? 0, p1[1] ?? 0, p1[2] ?? 0], a0),
      sub3([p2[0] ?? 0, p2[1] ?? 0, p2[2] ?? 0], a0),
    )

    sx += c[0]
    sy += c[1]
    sz += c[2]
  }

  return 0.5 * Math.sqrt(sx * sx + sy * sy + sz * sz)
}

// ---------------------------------------------------------------------------
// 1. E2 {6,3}: 6 sectors x 4 concentric layers
// ---------------------------------------------------------------------------

export function subdivideE2Hex(
  spacing: SubdivisionSpacing = 'equal_radial',
): CellSubdivision {
  const radii: number[] = [0, 1, 2, 3, 4].map((j) =>
    spacing === 'equal_measure' ? Math.sqrt(j / 4) : j / 4,
  )
  const regions: SubdividedRegion[] = []

  for (let f = 0; f < 6; f++) {
    const a0 = f * (Math.PI / 3) - Math.PI / 6
    const a1 = f * (Math.PI / 3) + Math.PI / 6
    const v0: Vec2 = [Math.cos(a0), Math.sin(a0)]
    const v1: Vec2 = [Math.cos(a1), Math.sin(a1)]
    const normal: Vec2 = [
      Math.cos(f * (Math.PI / 3)),
      Math.sin(f * (Math.PI / 3)),
    ]

    for (let k = 0; k < 4; k++) {
      const rIn = radii[k] ?? 0
      const rOut = radii[k + 1] ?? 1
      const vertices: Vec2[] =
        k === 0
          ? [
              [0, 0],
              [v0[0] * rOut, v0[1] * rOut],
              [v1[0] * rOut, v1[1] * rOut],
            ]
          : [
              [v0[0] * rIn, v0[1] * rIn],
              [v0[0] * rOut, v0[1] * rOut],
              [v1[0] * rOut, v1[1] * rOut],
              [v1[0] * rIn, v1[1] * rIn],
            ]

      regions.push({
        slot: f * 4 + k,
        facet: f,
        channel: k,
        kind: 'polygon2d',
        vertices,
        centroid: centroidND(vertices, 2),
        innerRadius: rIn,
        outerRadius: rOut,
        normal,
      })
    }
  }

  return {
    universeId: 'e2_hex',
    spacing,
    regions,
  }
}

// ---------------------------------------------------------------------------
// 2. H2 {6,4}: 6 sectors x 4 concentric shells in Klein -> Poincaré
// ---------------------------------------------------------------------------

/**
 * Returns local Klein-disk polygons for the 24 concentric regions of {6,4}.
 * Straight line segments in Klein map to exact hyperbolic geodesics under
 * `kleinToPoincare2D` and `projectH2LocalKleinToPoincare`.
 */
export function buildH2LocalKleinRegions(
  spacing: SubdivisionSpacing = 'equal_radial',
): readonly (readonly Vec2[])[] {
  const radii: number[] = [0, 1, 2, 3, 4].map((j) =>
    spacing === 'equal_measure' ? Math.sqrt(j / 4) : j / 4,
  )
  const polys: Vec2[][] = []

  for (let f = 0; f < 6; f++) {
    const a0 = f * (Math.PI / 3) - Math.PI / 6
    const a1 = f * (Math.PI / 3) + Math.PI / 6
    const v0: Vec2 = [
      H2_CIRCUMRADIUS_KLEIN * Math.cos(a0),
      H2_CIRCUMRADIUS_KLEIN * Math.sin(a0),
    ]
    const v1: Vec2 = [
      H2_CIRCUMRADIUS_KLEIN * Math.cos(a1),
      H2_CIRCUMRADIUS_KLEIN * Math.sin(a1),
    ]

    for (let k = 0; k < 4; k++) {
      const rIn = radii[k] ?? 0
      const rOut = radii[k + 1] ?? 1

      if (k === 0) {
        polys.push([
          [0, 0],
          [v0[0] * rOut, v0[1] * rOut],
          [v1[0] * rOut, v1[1] * rOut],
        ])
      } else {
        polys.push([
          [v0[0] * rIn, v0[1] * rIn],
          [v0[0] * rOut, v0[1] * rOut],
          [v1[0] * rOut, v1[1] * rOut],
          [v1[0] * rIn, v1[1] * rIn],
        ])
      }
    }
  }

  return polys
}

function sampleKleinPolygonToPoincare(
  kleinPoly: readonly Vec2[],
  samplesPerEdge: number,
): Vec2[] {
  const out: Vec2[] = []
  const n = kleinPoly.length

  for (let i = 0; i < n; i++) {
    const a = kleinPoly[i]
    const b = kleinPoly[(i + 1) % n]

    if (a === undefined || b === undefined) {continue}

    for (let s = 0; s < samplesPerEdge; s++) {
      const t = s / samplesPerEdge

      out.push(kleinToPoincare2D(lerp2(a, b, t)))
    }
  }

  return out
}

/**
 * Subdivides the central {6,4} hyperbolic hexagon into 6 sectors x 4 concentric
 * layers in Klein coordinates and projects them to the Poincaré disk.
 * Note: `equal_measure` equalizes Klein-disk Euclidean area (r_j = sqrt(j/4)),
 * which is distinct from the intrinsic hyperbolic area element dA_H on H^2.
 */
export function subdivideH2Hex(
  spacing: SubdivisionSpacing = 'equal_radial',
): CellSubdivision {
  const radii: number[] = [0, 1, 2, 3, 4].map((j) =>
    spacing === 'equal_measure' ? Math.sqrt(j / 4) : j / 4,
  )
  const kleinPolys = buildH2LocalKleinRegions(spacing)
  const regions: SubdividedRegion[] = []

  for (let f = 0; f < 6; f++) {
    const normal: Vec2 = [
      Math.cos(f * (Math.PI / 3)),
      Math.sin(f * (Math.PI / 3)),
    ]

    for (let k = 0; k < 4; k++) {
      const slot = f * 4 + k
      const kPoly = kleinPolys[slot] ?? []
      const poincarePoly = sampleKleinPolygonToPoincare(kPoly, 4)

      regions.push({
        slot,
        facet: f,
        channel: k,
        kind: 'polygon2d',
        vertices: poincarePoly,
        centroid: centroidND(poincarePoly, 2),
        innerRadius: radii[k] ?? 0,
        outerRadius: radii[k + 1] ?? 1,
        normal,
      })
    }
  }

  return {
    universeId: 'h2_hex',
    spacing,
    regions,
  }
}

// ---------------------------------------------------------------------------
// 3. E3 D3: 12 rhombic faces x 2 concentric rhombi
// ---------------------------------------------------------------------------

/**
 * Computes the 4 CCW vertices of face `f` (0..11) on the Voronoi rhombic
 * dodecahedron |x|+|y| <= 1, |x|+|z| <= 1, |y|+|z| <= 1.
 */
export function getRhombicDodecahedronFace(facet: number): readonly Vec3[] {
  const off = E3_D3_OFFSETS[facet] ?? [1, 1, 0]
  const [dx, dy, dz] = off

  let verts: Vec3[]

  if (dz === 0) {
    verts = [
      [dx, 0, 0],
      [dx * 0.5, dy * 0.5, 0.5],
      [0, dy, 0],
      [dx * 0.5, dy * 0.5, -0.5],
    ]
  } else if (dy === 0) {
    verts = [
      [dx, 0, 0],
      [dx * 0.5, 0.5, dz * 0.5],
      [0, 0, dz],
      [dx * 0.5, -0.5, dz * 0.5],
    ]
  } else {
    verts = [
      [0, dy, 0],
      [0.5, dy * 0.5, dz * 0.5],
      [0, 0, dz],
      [-0.5, dy * 0.5, dz * 0.5],
    ]
  }

  // Enforce strict CCW winding relative to outward normal `off`
  const v0 = verts[0]
  const v1 = verts[1]
  const v2 = verts[2]

  if (v0 !== undefined && v1 !== undefined && v2 !== undefined) {
    const n = cross3(sub3(v1, v0), sub3(v2, v0))

    if (dot3(n, off) < 0) {
      verts = [verts[0]!, verts[3]!, verts[2]!, verts[1]!]
    }
  }

  return verts
}

/**
 * Subdivides each of the 12 rhombic faces of the D3 Voronoi rhombic
 * dodecahedron into 2 concentric rhombi around the face center at fixed
 * apex-to-facet height h = 1/sqrt(2). Because the apex height is fixed, BOTH
 * 2D face area and 3D pyramid volume scale as r^2; `equal_measure` therefore
 * splits at r = sqrt(0.5) for exact 50% / 50% area and volume equality.
 */
export function subdivideE3D3(
  spacing: SubdivisionSpacing = 'equal_radial',
): CellSubdivision {
  const splitRadius = spacing === 'equal_measure' ? Math.sqrt(0.5) : 0.5
  const regions: SubdividedRegion[] = []

  for (let f = 0; f < 12; f++) {
    const off = E3_D3_OFFSETS[f] ?? [1, 1, 0]
    const normal: Vec3 = [off[0] / SQRT2, off[1] / SQRT2, off[2] / SQRT2]
    const outerVerts = getRhombicDodecahedronFace(f)
    const center: Vec3 = [off[0] * 0.5, off[1] * 0.5, off[2] * 0.5]
    const innerVerts: Vec3[] = outerVerts.map((v) =>
      lerp3(center, v, splitRadius),
    )

    // Channel 0: inner concentric rhombus
    regions.push({
      slot: f * 2 + 0,
      facet: f,
      channel: 0,
      kind: 'polygon3d',
      vertices: innerVerts,
      centroid: center,
      innerRadius: 0,
      outerRadius: splitRadius,
      normal,
    })

    // Channel 1: outer concentric rhombic ring (hole = inner rhombus)
    regions.push({
      slot: f * 2 + 1,
      facet: f,
      channel: 1,
      kind: 'polygon3d',
      vertices: outerVerts,
      holeVertices: innerVerts,
      centroid: center,
      innerRadius: splitRadius,
      outerRadius: 1,
      normal,
    })
  }

  return {
    universeId: 'e3_d3',
    spacing,
    regions,
  }
}

// ---------------------------------------------------------------------------
// 4. H3 {3,4,4}: 8 triangular faces x 3 concentric triangles in Klein coords
// ---------------------------------------------------------------------------

export function getIdealOctahedronFace(facet: number): readonly Vec3[] {
  const sign = H3_OCT_SIGNS[facet] ?? [1, 1, 1]
  const [sx, sy, sz] = sign

  let verts: Vec3[] = [
    [sx, 0, 0],
    [0, sy, 0],
    [0, 0, sz],
  ]

  const v0 = verts[0]!
  const v1 = verts[1]!
  const v2 = verts[2]!
  const n = cross3(sub3(v1, v0), sub3(v2, v0))

  if (dot3(n, sign) < 0) {
    verts = [v0, v2, v1]
  }

  return verts
}

/**
 * Subdivides each of the 8 triangular faces of the {3,4,4} ideal octahedron
 * into 3 concentric triangular layers in local Klein 3-ball coordinates at
 * fixed Klein apex-to-facet height h = 1/sqrt(3). Because the apex height is
 * fixed, BOTH 2D Klein face area and 3D Klein pyramid volume scale as r^2;
 * `equal_measure` uses r_j = sqrt(j / 3) for exact 1/3 : 1/3 : 1/3 Klein-ball
 * Euclidean area/volume equality (distinct from intrinsic hyperbolic metric
 * measure dV_H, which concentrates toward the ideal vertices on d_inf H^3).
 */
export function subdivideH3Oct(
  spacing: SubdivisionSpacing = 'equal_radial',
): CellSubdivision {
  const radii: number[] = [0, 1, 2, 3].map((j) =>
    spacing === 'equal_measure' ? Math.sqrt(j / 3) : j / 3,
  )
  const regions: SubdividedRegion[] = []

  for (let f = 0; f < 8; f++) {
    const sign = H3_OCT_SIGNS[f] ?? [1, 1, 1]
    const normal: Vec3 = [sign[0] / SQRT3, sign[1] / SQRT3, sign[2] / SQRT3]
    const fullVerts = getIdealOctahedronFace(f)
    const center: Vec3 = [sign[0] / 3, sign[1] / 3, sign[2] / 3]

    const rings: Vec3[][] = [1, 2, 3].map((j) => {
      const r = radii[j] ?? 1

      return fullVerts.map((v) => lerp3(center, v, r))
    })

    for (let k = 0; k < 3; k++) {
      const outer = rings[k] ?? fullVerts
      const inner = k > 0 ? rings[k - 1] : undefined

      regions.push({
        slot: f * 3 + k,
        facet: f,
        channel: k,
        kind: 'polygon3d',
        vertices: outer,
        holeVertices: inner,
        centroid: center,
        innerRadius: radii[k] ?? 0,
        outerRadius: radii[k + 1] ?? 1,
        normal,
      })
    }
  }

  return {
    universeId: 'h3_oct',
    spacing,
    regions,
  }
}

// ---------------------------------------------------------------------------
// 5 & 6. E4 D4 and H4 {3,4,3,4}: 24 octahedral facet pyramids + w-slice + Coxeter
// ---------------------------------------------------------------------------

/** Exact 6 vertices in R^4 of the octahedral facet of the Voronoi 24-cell normal to D4_ROOTS[facet]. */
export function get24CellOctahedralFacetVertices(facet: number): readonly Vec4[] {
  const root = D4_ROOTS[facet] ?? [1, 1, 0, 0]
  const active: number[] = []
  const zero: number[] = []

  for (let i = 0; i < 4; i++) {
    if ((root[i] ?? 0) !== 0) {active.push(i)}
    else {zero.push(i)}
  }

  const a = active[0] ?? 0
  const b = active[1] ?? 1
  const c = zero[0] ?? 2
  const d = zero[1] ?? 3
  const sa = root[a] ?? 1
  const sb = root[b] ?? 1

  const makeVec = (
    va: number,
    vb: number,
    vc: number,
    vd: number,
  ): Vec4 => {
    const out: [number, number, number, number] = [0, 0, 0, 0]

    out[a] = va
    out[b] = vb
    out[c] = vc
    out[d] = vd

    return out
  }

  return [
    makeVec(sa, 0, 0, 0),
    makeVec(0, sb, 0, 0),
    makeVec(sa * 0.5, sb * 0.5, 0.5, 0.5),
    makeVec(sa * 0.5, sb * 0.5, 0.5, -0.5),
    makeVec(sa * 0.5, sb * 0.5, -0.5, 0.5),
    makeVec(sa * 0.5, sb * 0.5, -0.5, -0.5),
  ]
}

function buildCoxeter24SectorPolygons(): readonly (readonly Vec2[])[] {
  // Classify each D4 root as inner ring (r^2 = 1 - 1/sqrt(3)) or outer ring (r^2 = 1 + 1/sqrt(3))
  const sectorHalfAngle = Math.PI / 12

  return D4_ROOTS.map((root): Vec2[] => {
    const p = projectD4CoxeterPlane(root)
    const r2 = p[0] * p[0] + p[1] * p[1]
    const theta = Math.atan2(p[1], p[0])
    const isOuter = r2 > 1.0
    const rIn = isOuter ? 0.55 : 0.0
    const rOut = isOuter ? 1.0 : 0.55
    const a0 = theta - sectorHalfAngle
    const a1 = theta + sectorHalfAngle

    if (!isOuter) {
      return [
        [0, 0],
        [rOut * Math.cos(a0), rOut * Math.sin(a0)],
        [rOut * Math.cos(a1), rOut * Math.sin(a1)],
      ]
    }

    return [
      [rIn * Math.cos(a0), rIn * Math.sin(a0)],
      [rOut * Math.cos(a0), rOut * Math.sin(a0)],
      [rOut * Math.cos(a1), rOut * Math.sin(a1)],
      [rIn * Math.cos(a1), rIn * Math.sin(a1)],
    ]
  })
}

const COXETER_24_SECTORS = buildCoxeter24SectorPolygons()

function subdivide24CellBase(
  universeId: 'e4_d4' | 'h4_3434',
  spacing: SubdivisionSpacing,
  wSlice: number,
  rotation: Rotation4D,
): CellSubdivision {
  const slice = slice24CellAtW(wSlice, rotation)
  const sliceFaceByFacet = new Map<number, Vec3[]>()

  for (let i = 0; i < slice.facetIndices.length; i++) {
    const fIdx = slice.facetIndices[i]
    const faceVerts = slice.faces[i]

    if (fIdx === undefined || faceVerts === undefined) {continue}

    const pts: Vec3[] = []

    for (const vIdx of faceVerts) {
      const v = slice.vertices[vIdx]

      if (v !== undefined) {pts.push(v)}
    }

    if (pts.length >= 3) {
      sliceFaceByFacet.set(fIdx, pts)
    }
  }

  const regions: SubdividedRegion[] = []

  for (let f = 0; f < 24; f++) {
    const root = D4_ROOTS[f] ?? [1, 1, 0, 0]
    const normal: Vec4 = [
      root[0] / SQRT2,
      root[1] / SQRT2,
      root[2] / SQRT2,
      root[3] / SQRT2,
    ]
    const slicePts = sliceFaceByFacet.get(f)
    const coxeter = COXETER_24_SECTORS[f]

    if (slicePts !== undefined) {
      regions.push({
        slot: f,
        facet: f,
        channel: 0,
        kind: 'slice_polygon3d',
        vertices: slicePts,
        coxeterVertices: coxeter,
        centroid: centroidND(slicePts, 3),
        innerRadius: 0,
        outerRadius: 1,
        normal,
      })
    } else {
      const octVerts = get24CellOctahedralFacetVertices(f)

      regions.push({
        slot: f,
        facet: f,
        channel: 0,
        kind: 'pyramid4d',
        vertices: octVerts,
        coxeterVertices: coxeter,
        centroid: [root[0] * 0.5, root[1] * 0.5, root[2] * 0.5, root[3] * 0.5],
        innerRadius: 0,
        outerRadius: 1,
        normal,
      })
    }
  }

  return {
    universeId,
    spacing,
    regions,
  }
}

export function subdivideE4D4(
  spacing: SubdivisionSpacing = 'equal_radial',
  wSlice = 0,
  rotation: Rotation4D = IDENTITY_ROTATION_4D,
): CellSubdivision {
  return subdivide24CellBase('e4_d4', spacing, wSlice, rotation)
}

export function subdivideH4Ideal24Cell(
  spacing: SubdivisionSpacing = 'equal_radial',
  wSlice = 0,
  rotation: Rotation4D = IDENTITY_ROTATION_4D,
): CellSubdivision {
  return subdivide24CellBase('h4_3434', spacing, wSlice, rotation)
}

/** Unified concentric 24-region subdivision dispatcher for all 6 universes. */
export function buildCellSubdivision(
  universeId: UniverseId,
  options?: {
    readonly spacing?: SubdivisionSpacing
    readonly wSlice?: number
    readonly rotation4D?: Rotation4D
  },
): CellSubdivision {
  const spacing = options?.spacing ?? 'equal_radial'
  const wSlice = options?.wSlice ?? 0
  const rotation = options?.rotation4D ?? IDENTITY_ROTATION_4D

  switch (universeId) {
    case 'e2_hex':
      return subdivideE2Hex(spacing)
    case 'h2_hex':
      return subdivideH2Hex(spacing)
    case 'e3_d3':
      return subdivideE3D3(spacing)
    case 'h3_oct':
      return subdivideH3Oct(spacing)
    case 'e4_d4':
      return subdivideE4D4(spacing, wSlice, rotation)
    case 'h4_3434':
      return subdivideH4Ideal24Cell(spacing, wSlice, rotation)
  }
}
