import {
  Bipartite24SquareGeometry,
  GeometryGraph,
  IDENTITY_ROTATION_4D,
  PolyhedronSlice3D,
  Rotation4D,
  SLOTS_PER_CELL,
  UniverseGeometry,
  UniverseId,
  Vec2,
  Vec3,
  Vec4,
  Vec5,
} from './types'

const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)
const SQRT6 = Math.sqrt(6)

/** Exact Poincaré disk circumradius of right-angled hyperbolic hexagon {6,4}. */
export const H2_CIRCUMRADIUS_POINCARE = Math.sqrt(
  Math.cos(Math.PI / 6 + Math.PI / 4) / Math.cos(Math.PI / 6 - Math.PI / 4),
)

/** Exact Klein disk circumradius of right-angled hyperbolic hexagon {6,4}. */
export const H2_CIRCUMRADIUS_KLEIN = Math.sqrt(2 / 3)

/** 6 axial neighbor offsets for Euclidean hexagonal lattice {6,3}. */
export const E2_HEX_OFFSETS: readonly Vec2[] = [
  [1, 0],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [0, -1],
  [1, -1],
]

/** 12 nearest-neighbor offsets for FCC D3 lattice (ordered in antipodal pairs). */
export const E3_D3_OFFSETS: readonly Vec3[] = [
  [1, 1, 0],
  [-1, -1, 0],
  [1, -1, 0],
  [-1, 1, 0],
  [1, 0, 1],
  [-1, 0, -1],
  [1, 0, -1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, -1],
  [0, 1, -1],
  [0, -1, 1],
]

/** 8 spatial sign vectors for H3 ideal octahedral normals n = (1, s1, s2, s3). */
export const H3_OCT_SIGNS: readonly Vec3[] = [
  [1, 1, 1],
  [-1, -1, -1],
  [1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [-1, 1, -1],
  [-1, 1, 1],
  [1, -1, -1],
]

/**
 * 24 root vectors of D4, grouped into three mutually orthogonal 16-cell blocks
 * of four antipodal pairs (2k, 2k+1).
 */
export const D4_ROOTS: readonly Vec4[] = [
  // Block 0: (x, y) and (z, w)
  [1, 1, 0, 0],
  [-1, -1, 0, 0],
  [1, -1, 0, 0],
  [-1, 1, 0, 0],
  [0, 0, 1, 1],
  [0, 0, -1, -1],
  [0, 0, 1, -1],
  [0, 0, -1, 1],
  // Block 1: (x, z) and (y, w)
  [1, 0, 1, 0],
  [-1, 0, -1, 0],
  [1, 0, -1, 0],
  [-1, 0, 1, 0],
  [0, 1, 0, 1],
  [0, -1, 0, -1],
  [0, 1, 0, -1],
  [0, -1, 0, 1],
  // Block 2: (x, w) and (y, z)
  [1, 0, 0, 1],
  [-1, 0, 0, -1],
  [1, 0, 0, -1],
  [-1, 0, 0, 1],
  [0, 1, 1, 0],
  [0, -1, -1, 0],
  [0, 1, -1, 0],
  [0, -1, 1, 0],
]

/** Exact Möbius translation z' = (z - a) / (1 - conj(a) * z) on the Poincaré disk. */
export function mobiusTranslate(z: Vec2, a: Vec2): Vec2 {
  const [zx, zy] = z
  const [ax, ay] = a
  const nx = zx - ax
  const ny = zy - ay
  // 1 - (ax - i ay)(zx + i zy) = (1 - ax*zx - ay*zy) + i(ay*zx - ax*zy)
  const dx = 1 - (ax * zx + ay * zy)
  const dy = ay * zx - ax * zy
  const denom = dx * dx + dy * dy

  if (denom < 1e-18) {
    return [0, 0]
  }

  return [(nx * dx + ny * dy) / denom, (ny * dx - nx * dy) / denom]
}

/**
 * Exact Poincaré disk circle inversion across geodesic edge `facet` (0..5)
 * of the central right-angled hyperbolic hexagon {6,4}.
 * Each geodesic edge lies on the orthogonal circle of radius 1 centered at
 * sqrt(2) * (cos(facet * pi / 3), sin(facet * pi / 3)).
 */
export function hyperbolicCircleInvert(z: Vec2, facet: number): Vec2 {
  const theta = (((facet % 6) + 6) % 6) * (Math.PI / 3)
  const cx = SQRT2 * Math.cos(theta)
  const cy = SQRT2 * Math.sin(theta)
  const dx = z[0] - cx
  const dy = z[1] - cy
  const d2 = dx * dx + dy * dy

  if (d2 < 1e-18) {
    return [cx, cy]
  }

  return [cx + dx / d2, cy + dy / d2]
}

/** Exact Klein disk to Poincaré disk radial bijection. */
export function kleinToPoincare2D(p: Vec2): Vec2 {
  const r2 = p[0] * p[0] + p[1] * p[1]
  const s = 1 + Math.sqrt(Math.max(0, 1 - r2))

  return [p[0] / s, p[1] / s]
}

/** Exact Poincaré disk to Klein disk radial bijection. */
export function poincareToKlein2D(p: Vec2): Vec2 {
  const r2 = p[0] * p[0] + p[1] * p[1]
  const denom = 1 + r2

  return [(2 * p[0]) / denom, (2 * p[1]) / denom]
}

/** Exact 6-plane orthogonal rotation in R^4. */
export function rotate4D(v: Vec4, rot: Rotation4D): Vec4 {
  let x = v[0]
  let y = v[1]
  let z = v[2]
  let w = v[3]

  if (rot.xy !== 0) {
    const c = Math.cos(rot.xy)
    const s = Math.sin(rot.xy)
    const nx = c * x - s * y
    const ny = s * x + c * y

    x = nx
    y = ny
  }

  if (rot.xz !== 0) {
    const c = Math.cos(rot.xz)
    const s = Math.sin(rot.xz)
    const nx = c * x - s * z
    const nz = s * x + c * z

    x = nx
    z = nz
  }

  if (rot.xw !== 0) {
    const c = Math.cos(rot.xw)
    const s = Math.sin(rot.xw)
    const nx = c * x - s * w
    const nw = s * x + c * w

    x = nx
    w = nw
  }

  if (rot.yz !== 0) {
    const c = Math.cos(rot.yz)
    const s = Math.sin(rot.yz)
    const ny = c * y - s * z
    const nz = s * y + c * z

    y = ny
    z = nz
  }

  if (rot.yw !== 0) {
    const c = Math.cos(rot.yw)
    const s = Math.sin(rot.yw)
    const ny = c * y - s * w
    const nw = s * y + c * w

    y = ny
    w = nw
  }

  if (rot.zw !== 0) {
    const c = Math.cos(rot.zw)
    const s = Math.sin(rot.zw)
    const nz = c * z - s * w
    const nw = s * z + c * w

    z = nz
    w = nw
  }

  return [x, y, z, w]
}

const COXETER_A = (SQRT3 - 1) / 2
const COXETER_NORM = Math.sqrt(3 - SQRT3)
const COXETER_U: Vec4 = [
  1 / COXETER_NORM,
  0,
  COXETER_A / COXETER_NORM,
  COXETER_A / COXETER_NORM,
]
const COXETER_V: Vec4 = [
  0,
  1 / COXETER_NORM,
  COXETER_A / COXETER_NORM,
  -COXETER_A / COXETER_NORM,
]

/**
 * Exact 2D double 12-gon F4/D4 Coxeter plane projection (degree-10 isotropic).
 * Projects the 24 D4 roots onto two concentric regular 12-gons with radii
 * sqrt(1 + 1/sqrt(3)) and sqrt(1 - 1/sqrt(3)).
 */
export function projectD4CoxeterPlane(r: Vec4): Vec2 {
  const x =
    r[0] * COXETER_U[0] +
    r[1] * COXETER_U[1] +
    r[2] * COXETER_U[2] +
    r[3] * COXETER_U[3]
  const y =
    r[0] * COXETER_V[0] +
    r[1] * COXETER_V[1] +
    r[2] * COXETER_V[2] +
    r[3] * COXETER_V[3]

  return [x, y]
}

// ---------------------------------------------------------------------------
// Exact ring Z[sqrt(2), sqrt(3)] for drift-free {6,4} hyperbolic generation
// ---------------------------------------------------------------------------

type QuadInt = readonly [number, number, number, number]

const Q_ZERO: QuadInt = [0, 0, 0, 0]
const Q_ONE: QuadInt = [1, 0, 0, 0]

function qAdd(x: QuadInt, y: QuadInt): QuadInt {
  return [x[0] + y[0], x[1] + y[1], x[2] + y[2], x[3] + y[3]]
}

function qMul(x: QuadInt, y: QuadInt): QuadInt {
  const [a1, b1, c1, d1] = x
  const [a2, b2, c2, d2] = y

  return [
    a1 * a2 + 2 * b1 * b2 + 3 * c1 * c2 + 6 * d1 * d2,
    a1 * b2 + b1 * a2 + 3 * c1 * d2 + 3 * d1 * c2,
    a1 * c2 + c1 * a2 + 2 * b1 * d2 + 2 * d1 * b2,
    a1 * d2 + d1 * a2 + b1 * c2 + c1 * b2,
  ]
}

function qEval(x: QuadInt): number {
  return x[0] + x[1] * SQRT2 + x[2] * SQRT3 + x[3] * SQRT6
}

type QuadMat3 = readonly [
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
  QuadInt,
]

const Q_MAT3_ID: QuadMat3 = [
  Q_ONE,
  Q_ZERO,
  Q_ZERO,
  Q_ZERO,
  Q_ONE,
  Q_ZERO,
  Q_ZERO,
  Q_ZERO,
  Q_ONE,
]

function qMat3Mul(a: QuadMat3, b: QuadMat3): QuadMat3 {
  const out = new Array<QuadInt>(9)

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let acc = Q_ZERO

      for (let k = 0; k < 3; k++) {
        const av = a[r * 3 + k]
        const bv = b[k * 3 + c]

        if (av !== undefined && bv !== undefined) {
          acc = qAdd(acc, qMul(av, bv))
        }
      }

      out[r * 3 + c] = acc
    }
  }

  return out as unknown as QuadMat3
}

function qMat3ToFloat64(m: QuadMat3): Float64Array {
  const arr = new Float64Array(9)

  for (let i = 0; i < 9; i++) {
    const q = m[i]

    arr[i] = q !== undefined ? qEval(q) : 0
  }

  return arr
}

const H2_REFLECTION_GENERATORS: readonly QuadMat3[] = (() => {
  const specs: readonly (readonly [number, number])[] = [
    [2, 0],
    [1, 1],
    [-1, 1],
    [-2, 0],
    [-1, -1],
    [1, -1],
  ]

  return specs.map(([sx, sy]): QuadMat3 => [
    [3, 0, 0, 0],
    [0, -sx, 0, 0],
    [0, 0, 0, -sy],
    [0, sx, 0, 0],
    [1 - sx * sx, 0, 0, 0],
    [0, 0, -sx * sy, 0],
    [0, 0, 0, sy],
    [0, 0, -sx * sy, 0],
    [1 - 3 * sy * sy, 0, 0, 0],
  ])
})()

function makeAccessorGeometry<T extends GeometryGraph>(
  base: Omit<
    T,
    'neighbor' | 'reciprocalFacet' | 'reciprocalChannel' | 'slotsPerCell'
  >,
): T {
  const F = base.neighborCount
  const K = base.channelsPerNeighbor
  const neighborTable = base.neighborTable
  const reciprocalFacetTable = base.reciprocalFacetTable
  const reciprocalChannelTable = base.reciprocalChannelTable

  const neighbor = (cell: number, facet: number): number => {
    const v = neighborTable[cell * F + facet]

    return v ?? -1
  }

  const reciprocalFacet = (cell: number, facet: number): number => {
    const v = reciprocalFacetTable[cell * F + facet]

    return v ?? -1
  }

  const reciprocalChannel = (
    cell: number,
    facet: number,
    channel: number,
  ): number => {
    const v = reciprocalChannelTable[(cell * F + facet) * K + channel]

    return v ?? channel
  }

  return {
    ...base,
    slotsPerCell: SLOTS_PER_CELL,
    neighbor,
    reciprocalFacet,
    reciprocalChannel,
  } as T
}

function buildIdentityReciprocalChannels(
  cellCount: number,
  neighborCount: number,
  channelsPerNeighbor: number,
): Int32Array {
  const table = new Int32Array(cellCount * neighborCount * channelsPerNeighbor)

  for (let c = 0; c < cellCount; c++) {
    for (let f = 0; f < neighborCount; f++) {
      const base = (c * neighborCount + f) * channelsPerNeighbor

      for (let k = 0; k < channelsPerNeighbor; k++) {
        table[base + k] = k
      }
    }
  }

  return table
}

function computeShellCounts(shellOf: Int32Array): number[] {
  let maxShell = 0

  for (const s of shellOf) {
    if (s > maxShell) {
      maxShell = s
    }
  }

  const counts = new Array<number>(maxShell + 1).fill(0)

  for (const s of shellOf) {
    counts[s] = (counts[s] ?? 0) + 1
  }

  return counts
}

// ---------------------------------------------------------------------------
// 1. Flat 2D: Euclidean Hexagonal {6,3}
// ---------------------------------------------------------------------------

export function buildE2HexGeometry(radius: number): UniverseGeometry {
  const maxR = Math.max(0, Math.floor(radius))
  const coords: Vec2[] = []
  const indexByKey = new Map<string, number>()
  const shells: number[] = []

  // BFS in shell order so cell 0 is always origin (0,0)
  const queue: Vec2[] = [[0, 0]]

  indexByKey.set('0,0', 0)
  coords.push([0, 0])
  shells.push(0)

  let head = 0

  while (head < queue.length) {
    const cur = queue[head]
    const curShell = shells[head] ?? 0

    head++

    if (cur === undefined || curShell >= maxR) {continue}

    for (const off of E2_HEX_OFFSETS) {
      const nq = cur[0] + off[0]
      const nr = cur[1] + off[1]
      const key = `${nq},${nr}`

      if (!indexByKey.has(key)) {
        const idx = coords.length

        indexByKey.set(key, idx)
        coords.push([nq, nr])
        shells.push(curShell + 1)
        queue.push([nq, nr])
      }
    }
  }

  const cellCount = coords.length
  const F = 6
  const K = 4
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)
  const centers = new Array<Vec2>(cellCount)

  for (let c = 0; c < cellCount; c++) {
    const coord = coords[c] ?? [0, 0]
    const q = coord[0]
    const r = coord[1]

    centers[c] = [SQRT3 * (q + r / 2), 1.5 * r]

    for (let f = 0; f < F; f++) {
      const off = E2_HEX_OFFSETS[f] ?? [0, 0]
      const nb = indexByKey.get(`${q + off[0]},${r + off[1]}`)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = (f + 3) % 6
      }
    }
  }

  const facetDirections: Vec2[] = E2_HEX_OFFSETS.map((_, f) => {
    const theta = f * (Math.PI / 3)

    return [Math.cos(theta), Math.sin(theta)]
  })
  const shellOf = Int32Array.from(shells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'e2_hex',
    label: 'Euclidean Hexagonal',
    schlafli: '{6,3}',
    dimension: 2,
    curvature: 0,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: false,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers,
    facetDirections,
    antipodalFacet: [3, 4, 5, 0, 1, 2],
    shellOf,
    shellCounts: computeShellCounts(shellOf),
  })
}

// ---------------------------------------------------------------------------
// 2. Curved 2D: Hyperbolic Right-Angled Hexagonal {6,4}
// ---------------------------------------------------------------------------

function h2CenterKey(m: QuadMat3): string {
  const c0 = m[0]
  const c1 = m[3]
  const c2 = m[6]

  return `${c0[0]},${c0[1]},${c0[2]},${c0[3]}|${c1[0]},${c1[1]},${c1[2]},${c1[3]}|${c2[0]},${c2[1]},${c2[2]},${c2[3]}`
}

export function buildH2HexGeometry(shells: number): UniverseGeometry {
  const maxS = Math.max(0, Math.floor(shells))
  const matrices: QuadMat3[] = [Q_MAT3_ID]
  const cellShells: number[] = [0]
  const indexByKey = new Map<string, number>([[h2CenterKey(Q_MAT3_ID), 0]])

  let head = 0

  while (head < matrices.length) {
    const curMat = matrices[head]
    const curShell = cellShells[head] ?? 0

    head++

    if (curMat === undefined || curShell >= maxS) {continue}

    for (let f = 0; f < 6; f++) {
      const gen = H2_REFLECTION_GENERATORS[f]

      if (gen === undefined) {continue}

      const nextMat = qMat3Mul(curMat, gen)
      const key = h2CenterKey(nextMat)

      if (!indexByKey.has(key)) {
        const idx = matrices.length

        indexByKey.set(key, idx)
        matrices.push(nextMat)
        cellShells.push(curShell + 1)
      }
    }
  }

  const cellCount = matrices.length
  const F = 6
  const K = 4
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)
  const centers = new Array<Vec2>(cellCount)
  const lorentzFrames = new Array<Float64Array>(cellCount)

  for (let c = 0; c < cellCount; c++) {
    const mat = matrices[c] ?? Q_MAT3_ID
    const fmat = qMat3ToFloat64(mat)

    lorentzFrames[c] = fmat

    const t = fmat[0] ?? 1
    const x = fmat[3] ?? 0
    const y = fmat[6] ?? 0

    // Poincaré disk projection: (x / (1 + t), y / (1 + t))
    centers[c] = [x / (1 + t), y / (1 + t)]

    for (let f = 0; f < F; f++) {
      const gen = H2_REFLECTION_GENERATORS[f]

      if (gen === undefined) {continue}

      const nbKey = h2CenterKey(qMat3Mul(mat, gen))
      const nb = indexByKey.get(nbKey)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f
      }
    }
  }

  const facetDirections: Vec2[] = Array.from({ length: F }, (_, f) => {
    const theta = f * (Math.PI / 3)

    return [Math.cos(theta), Math.sin(theta)]
  })
  const shellOf = Int32Array.from(cellShells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'h2_hex',
    label: 'Hyperbolic Right-Angled Hexagonal',
    schlafli: '{6,4}',
    dimension: 2,
    curvature: -1,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: true,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers,
    facetDirections,
    antipodalFacet: [3, 4, 5, 0, 1, 2],
    shellOf,
    shellCounts: computeShellCounts(shellOf),
    lorentzFrames,
  })
}

// ---------------------------------------------------------------------------
// 3. Flat 3D: Euclidean Rhombic Dodecahedral D3 (FCC)
// ---------------------------------------------------------------------------

export function buildE3D3Geometry(radius: number): UniverseGeometry {
  const maxR = Math.max(0, Math.floor(radius))
  const coords: Vec3[] = [[0, 0, 0]]
  const shells: number[] = [0]
  const indexByKey = new Map<string, number>([['0,0,0', 0]])

  let head = 0

  while (head < coords.length) {
    const cur = coords[head]
    const curShell = shells[head] ?? 0

    head++

    if (cur === undefined || curShell >= maxR) {continue}

    for (const off of E3_D3_OFFSETS) {
      const nx = cur[0] + off[0]
      const ny = cur[1] + off[1]
      const nz = cur[2] + off[2]
      const key = `${nx},${ny},${nz}`

      if (!indexByKey.has(key)) {
        const idx = coords.length

        indexByKey.set(key, idx)
        coords.push([nx, ny, nz])
        shells.push(curShell + 1)
      }
    }
  }

  const cellCount = coords.length
  const F = 12
  const K = 2
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)

  for (let c = 0; c < cellCount; c++) {
    const cur = coords[c] ?? [0, 0, 0]

    for (let f = 0; f < F; f++) {
      const off = E3_D3_OFFSETS[f] ?? [0, 0, 0]
      const nb = indexByKey.get(
        `${cur[0] + off[0]},${cur[1] + off[1]},${cur[2] + off[2]}`,
      )

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f ^ 1
      }
    }
  }

  const facetDirections: Vec3[] = E3_D3_OFFSETS.map((d) => [
    d[0] / SQRT2,
    d[1] / SQRT2,
    d[2] / SQRT2,
  ])
  const antipodalFacet = Array.from({ length: F }, (_, f) => f ^ 1)
  const shellOf = Int32Array.from(shells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'e3_d3',
    label: 'Euclidean Rhombic Dodecahedral',
    schlafli: 'D3',
    dimension: 3,
    curvature: 0,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: false,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers: coords,
    facetDirections,
    antipodalFacet,
    shellOf,
    shellCounts: computeShellCounts(shellOf),
  })
}

// ---------------------------------------------------------------------------
// 4. Curved 3D: Hyperbolic Ideal Octahedral {3,4,4}
// ---------------------------------------------------------------------------

/** Exact integer Lorentz reflection R_n(v) = v - <v, n>_J n for J = diag(-1,1,1,1). */
function reflectH3Column(v: Vec4, normal: Vec4): Vec4 {
  const ip =
    -v[0] * normal[0] +
    v[1] * normal[1] +
    v[2] * normal[2] +
    v[3] * normal[3]

  return [
    v[0] - ip * normal[0],
    v[1] - ip * normal[1],
    v[2] - ip * normal[2],
    v[3] - ip * normal[3],
  ]
}

function makeH3ReflectionMatrix(normal: Vec4): Int32Array {
  // Column-major 4x4 matrix where column j is R_n(e_j)
  const mat = new Int32Array(16)

  for (let col = 0; col < 4; col++) {
    const e: Vec4 = [
      col === 0 ? 1 : 0,
      col === 1 ? 1 : 0,
      col === 2 ? 1 : 0,
      col === 3 ? 1 : 0,
    ]
    const rv = reflectH3Column(e, normal)

    mat[0 * 4 + col] = rv[0]
    mat[1 * 4 + col] = rv[1]
    mat[2 * 4 + col] = rv[2]
    mat[3 * 4 + col] = rv[3]
  }

  return mat
}

const MAX_EXACT_LORENTZ_INT = 1_000_000_000

function assertSafeLorentzInt(value: number, context: string): number {
  if (!Number.isSafeInteger(value) || Math.abs(value) > MAX_EXACT_LORENTZ_INT) {
    throw new RangeError(
      `Integer overflow guard triggered in ${context}: entry ${value} exceeds +/-${MAX_EXACT_LORENTZ_INT}`,
    )
  }

  return value
}

function mulIntMat(a: Int32Array, b: Int32Array, n: number): Int32Array {
  const out = new Int32Array(n * n)

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let s = 0

      for (let k = 0; k < n; k++) {
        s += (a[r * n + k] ?? 0) * (b[k * n + c] ?? 0)
      }

      out[r * n + c] = assertSafeLorentzInt(s, `mulIntMat(${n}x${n})`)
    }
  }

  return out
}

const H3_NORMALS: readonly Vec4[] = H3_OCT_SIGNS.map(
  (s): Vec4 => [1, s[0], s[1], s[2]],
)

const H3_GENERATORS: readonly Int32Array[] = H3_NORMALS.map(
  makeH3ReflectionMatrix,
)

function intMatOriginKey(m: Int32Array, n: number): string {
  const parts = new Array<number>(n)

  for (let r = 0; r < n; r++) {
    parts[r] = m[r * n] ?? 0
  }

  return parts.join(',')
}

export function buildH3OctGeometry(shells: number): UniverseGeometry {
  const maxS = Math.max(0, Math.floor(shells))
  const id4 = new Int32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
  const matrices: Int32Array[] = [id4]
  const cellShells: number[] = [0]
  const indexByKey = new Map<string, number>([[intMatOriginKey(id4, 4), 0]])

  let head = 0

  while (head < matrices.length) {
    const curMat = matrices[head]
    const curShell = cellShells[head] ?? 0

    head++

    if (curMat === undefined || curShell >= maxS) {continue}

    for (let f = 0; f < 8; f++) {
      const gen = H3_GENERATORS[f]

      if (gen === undefined) {continue}

      const nextMat = mulIntMat(curMat, gen, 4)
      const key = intMatOriginKey(nextMat, 4)

      if (!indexByKey.has(key)) {
        const idx = matrices.length

        indexByKey.set(key, idx)
        matrices.push(nextMat)
        cellShells.push(curShell + 1)
      }
    }
  }

  const cellCount = matrices.length
  const F = 8
  const K = 3
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)
  const centers = new Array<Vec3>(cellCount)
  const lorentzFrames = new Array<Float64Array>(cellCount)

  for (let c = 0; c < cellCount; c++) {
    const mat = matrices[c] ?? id4

    lorentzFrames[c] = Float64Array.from(mat)

    const x0 = mat[0] ?? 1
    const x1 = mat[4] ?? 0
    const x2 = mat[8] ?? 0
    const x3 = mat[12] ?? 0

    // Klein ball projection: (x1/x0, x2/x0, x3/x0)
    centers[c] = [x1 / x0, x2 / x0, x3 / x0]

    for (let f = 0; f < F; f++) {
      const gen = H3_GENERATORS[f]

      if (gen === undefined) {continue}

      const nbKey = intMatOriginKey(mulIntMat(mat, gen, 4), 4)
      const nb = indexByKey.get(nbKey)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f
      }
    }
  }

  const facetDirections: Vec3[] = H3_OCT_SIGNS.map((s) => [
    s[0] / SQRT3,
    s[1] / SQRT3,
    s[2] / SQRT3,
  ])
  const antipodalFacet = Array.from({ length: F }, (_, f) => f ^ 1)
  const shellOf = Int32Array.from(cellShells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'h3_oct',
    label: 'Hyperbolic Ideal Octahedral',
    schlafli: '{3,4,4}',
    dimension: 3,
    curvature: -1,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: true,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers,
    facetDirections,
    antipodalFacet,
    shellOf,
    shellCounts: computeShellCounts(shellOf),
    lorentzFrames,
  })
}

// ---------------------------------------------------------------------------
// 5. Flat 4D: Euclidean 24-Cell Honeycomb {3,4,3,3} (D4)
// ---------------------------------------------------------------------------

export function buildE4D4Geometry(radius: number): UniverseGeometry {
  const maxR = Math.max(0, Math.floor(radius))
  const coords: Vec4[] = [[0, 0, 0, 0]]
  const shells: number[] = [0]
  const indexByKey = new Map<string, number>([['0,0,0,0', 0]])

  let head = 0

  while (head < coords.length) {
    const cur = coords[head]
    const curShell = shells[head] ?? 0

    head++

    if (cur === undefined || curShell >= maxR) {continue}

    for (const r of D4_ROOTS) {
      const n0 = cur[0] + r[0]
      const n1 = cur[1] + r[1]
      const n2 = cur[2] + r[2]
      const n3 = cur[3] + r[3]
      const key = `${n0},${n1},${n2},${n3}`

      if (!indexByKey.has(key)) {
        const idx = coords.length

        indexByKey.set(key, idx)
        coords.push([n0, n1, n2, n3])
        shells.push(curShell + 1)
      }
    }
  }

  const cellCount = coords.length
  const F = 24
  const K = 1
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)

  for (let c = 0; c < cellCount; c++) {
    const cur = coords[c] ?? [0, 0, 0, 0]

    for (let f = 0; f < F; f++) {
      const r = D4_ROOTS[f] ?? [0, 0, 0, 0]
      const nb = indexByKey.get(
        `${cur[0] + r[0]},${cur[1] + r[1]},${cur[2] + r[2]},${cur[3] + r[3]}`,
      )

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f ^ 1
      }
    }
  }

  const facetDirections: Vec4[] = D4_ROOTS.map((r) => [
    r[0] / SQRT2,
    r[1] / SQRT2,
    r[2] / SQRT2,
    r[3] / SQRT2,
  ])
  const antipodalFacet = Array.from({ length: F }, (_, f) => f ^ 1)
  const shellOf = Int32Array.from(shells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'e4_d4',
    label: 'Euclidean 24-Cell Honeycomb',
    schlafli: '{3,4,3,3}',
    dimension: 4,
    curvature: 0,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: false,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers: coords,
    facetDirections,
    antipodalFacet,
    shellOf,
    shellCounts: computeShellCounts(shellOf),
  })
}

// ---------------------------------------------------------------------------
// Exact 3D w-hyperplane slicer for the Voronoi 24-cell
// ---------------------------------------------------------------------------

type PolyFace = {
  readonly points: Vec3[]
  readonly normal: Vec3
  readonly facetIndex: number
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ]
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function norm3(a: Vec3): number {
  return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2])
}

function polygonArea3D(pts: readonly Vec3[]): number {
  if (pts.length < 3) {return 0}

  const p0 = pts[0]

  if (p0 === undefined) {return 0}

  let sx = 0
  let sy = 0
  let sz = 0

  for (let i = 1; i + 1 < pts.length; i++) {
    const p1 = pts[i]
    const p2 = pts[i + 1]

    if (p1 === undefined || p2 === undefined) {continue}

    const c = cross3(sub3(p1, p0), sub3(p2, p0))

    sx += c[0]
    sy += c[1]
    sz += c[2]
  }

  return 0.5 * Math.sqrt(sx * sx + sy * sy + sz * sz)
}

function dedupeVec3(pts: readonly Vec3[], eps: number): Vec3[] {
  const out: Vec3[] = []
  const eps2 = eps * eps

  for (const p of pts) {
    let dup = false

    for (const q of out) {
      const dx = p[0] - q[0]
      const dy = p[1] - q[1]
      const dz = p[2] - q[2]

      if (dx * dx + dy * dy + dz * dz <= eps2) {
        dup = true
        break
      }
    }

    if (!dup) {out.push(p)}
  }

  return out
}

function clipPolygonByHalfSpace(
  pts: readonly Vec3[],
  normal: Vec3,
  rhs: number,
  eps: number,
  capAccumulator: Vec3[],
): Vec3[] {
  const out: Vec3[] = []
  const n = pts.length

  if (n < 3) {return out}

  for (let i = 0; i < n; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]

    if (a === undefined || b === undefined) {continue}

    const da = dot3(normal, a) - rhs
    const db = dot3(normal, b) - rhs
    const aIn = da <= eps

    if (Math.abs(da) <= eps) {
      capAccumulator.push(a)
    }

    if (aIn) {
      out.push(a)
    }

    if ((da > eps && db < -eps) || (da < -eps && db > eps)) {
      const t = da / (da - db)
      const inter: Vec3 = [
        a[0] + t * (b[0] - a[0]),
        a[1] + t * (b[1] - a[1]),
        a[2] + t * (b[2] - a[2]),
      ]

      out.push(inter)
      capAccumulator.push(inter)
    }
  }

  return dedupeVec3(out, 1e-7)
}

function makeInitialBoundingCube(bound: number): PolyFace[] {
  const b = bound

  return [
    {
      points: [
        [b, -b, -b],
        [b, b, -b],
        [b, b, b],
        [b, -b, b],
      ],
      normal: [1, 0, 0],
      facetIndex: -1,
    },
    {
      points: [
        [-b, -b, -b],
        [-b, -b, b],
        [-b, b, b],
        [-b, b, -b],
      ],
      normal: [-1, 0, 0],
      facetIndex: -1,
    },
    {
      points: [
        [-b, b, -b],
        [-b, b, b],
        [b, b, b],
        [b, b, -b],
      ],
      normal: [0, 1, 0],
      facetIndex: -1,
    },
    {
      points: [
        [-b, -b, -b],
        [b, -b, -b],
        [b, -b, b],
        [-b, -b, b],
      ],
      normal: [0, -1, 0],
      facetIndex: -1,
    },
    {
      points: [
        [-b, -b, b],
        [b, -b, b],
        [b, b, b],
        [-b, b, b],
      ],
      normal: [0, 0, 1],
      facetIndex: -1,
    },
    {
      points: [
        [-b, -b, -b],
        [-b, b, -b],
        [b, b, -b],
        [b, -b, -b],
      ],
      normal: [0, 0, -1],
      facetIndex: -1,
    },
  ]
}

type HalfSpace3D = {
  readonly normal: Vec3
  readonly rhs: number
  readonly facetIndex: number
}

function clipHalfSpacesToSlice3D(
  halfSpaces: readonly HalfSpace3D[],
  w: number,
  bound: number,
): PolyhedronSlice3D {
  const EPS = 1e-8

  let faces: PolyFace[] = makeInitialBoundingCube(bound)

  for (const hs of halfSpaces) {
    const n3 = hs.normal
    const rhs = hs.rhs
    const nLen = norm3(n3)

    if (nLen < 1e-12) {
      if (rhs < -EPS) {
        return {
          w,
          vertices: [],
          faces: [],
          faceNormals: [],
          facetIndices: [],
        }
      }

      continue
    }

    const unitN: Vec3 = [n3[0] / nLen, n3[1] / nLen, n3[2] / nLen]
    const unitRhs = rhs / nLen
    const capRaw: Vec3[] = []
    const nextFaces: PolyFace[] = []

    for (const face of faces) {
      const clipped = clipPolygonByHalfSpace(
        face.points,
        unitN,
        unitRhs,
        EPS,
        capRaw,
      )

      if (clipped.length >= 3 && polygonArea3D(clipped) > 1e-7) {
        nextFaces.push({
          points: clipped,
          normal: face.normal,
          facetIndex: face.facetIndex,
        })
      }
    }

    const capUnique = dedupeVec3(capRaw, 1e-6)

    if (capUnique.length >= 3) {
      let cx = 0
      let cy = 0
      let cz = 0

      for (const p of capUnique) {
        cx += p[0]
        cy += p[1]
        cz += p[2]
      }

      const centroid: Vec3 = [
        cx / capUnique.length,
        cy / capUnique.length,
        cz / capUnique.length,
      ]
      const ref: Vec3 = Math.abs(unitN[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]
      const uRaw = cross3(unitN, ref)
      const uLen = norm3(uRaw)
      const u: Vec3 = [uRaw[0] / uLen, uRaw[1] / uLen, uRaw[2] / uLen]
      const v = cross3(unitN, u)

      const sorted = [...capUnique].sort((pa, pb) => {
        const da = sub3(pa, centroid)
        const db = sub3(pb, centroid)

        return (
          Math.atan2(dot3(da, v), dot3(da, u)) -
          Math.atan2(dot3(db, v), dot3(db, u))
        )
      })

      if (polygonArea3D(sorted) > 1e-7) {
        nextFaces.push({
          points: sorted,
          normal: unitN,
          facetIndex: hs.facetIndex,
        })
      }
    }

    faces = nextFaces

    if (faces.length === 0) {
      return {
        w,
        vertices: [],
        faces: [],
        faceNormals: [],
        facetIndices: [],
      }
    }
  }

  // Filter out any residual bounding-box faces (should be 0 for valid slices)
  const validFaces = faces.filter((face) => face.facetIndex >= 0)
  const vertices: Vec3[] = []
  const faceIndices: number[][] = []
  const faceNormals: Vec3[] = []
  const facetIndices: number[] = []

  const getOrAddVertex = (p: Vec3): number => {
    for (let i = 0; i < vertices.length; i++) {
      const q = vertices[i]

      if (q === undefined) {
        continue
      }

      const dx = p[0] - q[0]
      const dy = p[1] - q[1]
      const dz = p[2] - q[2]

      if (dx * dx + dy * dy + dz * dz < 1e-10) {
        return i
      }
    }

    vertices.push([
      Math.abs(p[0]) < 1e-12 ? 0 : p[0],
      Math.abs(p[1]) < 1e-12 ? 0 : p[1],
      Math.abs(p[2]) < 1e-12 ? 0 : p[2],
    ])

    return vertices.length - 1
  }

  for (const face of validFaces) {
    const idxs: number[] = []

    for (const pt of face.points) {
      const idx = getOrAddVertex(pt)

      if (idxs[idxs.length - 1] !== idx) {
        idxs.push(idx)
      }
    }

    if (idxs.length >= 3 && idxs[0] === idxs[idxs.length - 1]) {
      idxs.pop()
    }

    if (idxs.length >= 3) {
      faceIndices.push(idxs)
      faceNormals.push(face.normal)
      facetIndices.push(face.facetIndex)
    }
  }

  return {
    w,
    vertices,
    faces: faceIndices,
    faceNormals,
    facetIndices,
  }
}

/**
 * Exact 3D cross-section of a Euclidean Voronoi 24-cell (optionally rotated in
 * 4D and shifted to `center`) intersected with the moving hyperplane `w`.
 * At w = 0 (identity rotation, origin center), returns the exact rhombic
 * dodecahedron with 12 rhombic faces and 14 vertices.
 */
export function slice24CellAtW(
  w: number,
  rotation: Rotation4D = IDENTITY_ROTATION_4D,
  center: Vec4 = [0, 0, 0, 0],
): PolyhedronSlice3D {
  const rotCenter = rotate4D(center, rotation)
  const bound =
    Math.max(
      Math.abs(rotCenter[0]),
      Math.abs(rotCenter[1]),
      Math.abs(rotCenter[2]),
    ) + 2.5
  const halfSpaces: HalfSpace3D[] = []

  for (let f = 0; f < D4_ROOTS.length; f++) {
    const root = D4_ROOTS[f]

    if (root === undefined) {
      continue
    }

    const rotRoot = rotate4D(root, rotation)
    const centerDot =
      rotRoot[0] * rotCenter[0] +
      rotRoot[1] * rotCenter[1] +
      rotRoot[2] * rotCenter[2] +
      rotRoot[3] * rotCenter[3]

    halfSpaces.push({
      normal: [rotRoot[0], rotRoot[1], rotRoot[2]],
      rhs: 1 + centerDot - rotRoot[3] * w,
      facetIndex: f,
    })
  }

  return clipHalfSpacesToSlice3D(halfSpaces, w, bound)
}

/**
 * Maps local spacelike facet normal n_f = (1, r_f) of the central ideal 24-cell
 * through a cell's 5x5 O+(4,1) Lorentz frame M to m_f = M n_f.
 * A global Klein 4-ball point p = (x, y, z, w) lies inside cell M(P_0) iff
 * m_f[1]*x + m_f[2]*y + m_f[3]*z + m_f[4]*w <= m_f[0] for all f = 0..23.
 */
export function transformH4FacetNormal(
  lorentzFrame: Float64Array,
  facet: number,
): Vec5 {
  const r = D4_ROOTS[facet] ?? [1, 1, 0, 0]
  const out: [number, number, number, number, number] = [0, 0, 0, 0, 0]

  for (let row = 0; row < 5; row++) {
    const b = row * 5

    out[row] =
      (lorentzFrame[b + 0] ?? 0) * 1 +
      (lorentzFrame[b + 1] ?? 0) * r[0] +
      (lorentzFrame[b + 2] ?? 0) * r[1] +
      (lorentzFrame[b + 3] ?? 0) * r[2] +
      (lorentzFrame[b + 4] ?? 0) * r[3]
  }

  return out
}

/**
 * Exact 3D cross-section of a hyperbolic ideal 24-cell M(P_0) in {3,4,3,4}
 * inside global Klein 4-ball coordinates, intersected with the hyperplane `w`.
 * Because M in O+(4,1) preserves the Minkowski form J = diag(-1,1,1,1,1),
 * every facet half-space transforms exactly to <Y, M n_f>_J <= 0, keeping all
 * cells strictly inside the unit Klein 4-ball (x^2 + y^2 + z^2 + w^2 <= 1)
 * with pairwise disjoint interiors.
 */
export function sliceHyperbolic24CellAtW(
  lorentzFrame: Float64Array,
  w: number,
  rotation: Rotation4D = IDENTITY_ROTATION_4D,
): PolyhedronSlice3D {
  if (Math.abs(w) >= 1) {
    return {
      w,
      vertices: [],
      faces: [],
      faceNormals: [],
      facetIndices: [],
    }
  }

  const halfSpaces: HalfSpace3D[] = []

  for (let f = 0; f < D4_ROOTS.length; f++) {
    const m = transformH4FacetNormal(lorentzFrame, f)
    const spatial = rotate4D([m[1], m[2], m[3], m[4]], rotation)

    halfSpaces.push({
      normal: [spatial[0], spatial[1], spatial[2]],
      rhs: m[0] - spatial[3] * w,
      facetIndex: f,
    })
  }

  return clipHalfSpacesToSlice3D(halfSpaces, w, 1.05)
}

// ---------------------------------------------------------------------------
// 6. Curved 4D: Hyperbolic Ideal 24-Cell Honeycomb {3,4,3,4}
// ---------------------------------------------------------------------------

/** Exact integer Lorentz reflection R_n(v) = v - 2 <v, n>_J n for J = diag(-1,1,1,1,1). */
function reflectH4Column(v: Vec5, normal: Vec5): Vec5 {
  const ip =
    -v[0] * normal[0] +
    v[1] * normal[1] +
    v[2] * normal[2] +
    v[3] * normal[3] +
    v[4] * normal[4]
  const factor = 2 * ip

  return [
    v[0] - factor * normal[0],
    v[1] - factor * normal[1],
    v[2] - factor * normal[2],
    v[3] - factor * normal[3],
    v[4] - factor * normal[4],
  ]
}

function makeH4ReflectionMatrix(normal: Vec5): Int32Array {
  const mat = new Int32Array(25)

  for (let col = 0; col < 5; col++) {
    const e: Vec5 = [
      col === 0 ? 1 : 0,
      col === 1 ? 1 : 0,
      col === 2 ? 1 : 0,
      col === 3 ? 1 : 0,
      col === 4 ? 1 : 0,
    ]
    const rv = reflectH4Column(e, normal)

    mat[0 * 5 + col] = rv[0]
    mat[1 * 5 + col] = rv[1]
    mat[2 * 5 + col] = rv[2]
    mat[3 * 5 + col] = rv[3]
    mat[4 * 5 + col] = rv[4]
  }

  return mat
}

const H4_NORMALS: readonly Vec5[] = D4_ROOTS.map(
  (r): Vec5 => [1, r[0], r[1], r[2], r[3]],
)

const H4_GENERATORS: readonly Int32Array[] = H4_NORMALS.map(
  makeH4ReflectionMatrix,
)

export function buildH4Ideal24CellGeometry(shells: number): UniverseGeometry {
  const maxS = Math.max(0, Math.floor(shells))
  const id5 = new Int32Array([
    1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
  ])
  const matrices: Int32Array[] = [id5]
  const cellShells: number[] = [0]
  const indexByKey = new Map<string, number>([[intMatOriginKey(id5, 5), 0]])

  let head = 0

  while (head < matrices.length) {
    const curMat = matrices[head]
    const curShell = cellShells[head] ?? 0

    head++

    if (curMat === undefined || curShell >= maxS) {continue}

    for (let f = 0; f < 24; f++) {
      const gen = H4_GENERATORS[f]

      if (gen === undefined) {continue}

      const nextMat = mulIntMat(curMat, gen, 5)
      const key = intMatOriginKey(nextMat, 5)

      if (!indexByKey.has(key)) {
        const idx = matrices.length

        indexByKey.set(key, idx)
        matrices.push(nextMat)
        cellShells.push(curShell + 1)
      }
    }
  }

  const cellCount = matrices.length
  const F = 24
  const K = 1
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)
  const centers = new Array<Vec4>(cellCount)
  const lorentzFrames = new Array<Float64Array>(cellCount)

  for (let c = 0; c < cellCount; c++) {
    const mat = matrices[c] ?? id5

    lorentzFrames[c] = Float64Array.from(mat)

    const x0 = mat[0] ?? 1
    const x1 = mat[5] ?? 0
    const x2 = mat[10] ?? 0
    const x3 = mat[15] ?? 0
    const x4 = mat[20] ?? 0

    // Klein 4-ball projection: (x1/x0, x2/x0, x3/x0, x4/x0)
    centers[c] = [x1 / x0, x2 / x0, x3 / x0, x4 / x0]

    for (let f = 0; f < F; f++) {
      const gen = H4_GENERATORS[f]

      if (gen === undefined) {continue}

      const nbKey = intMatOriginKey(mulIntMat(mat, gen, 5), 5)
      const nb = indexByKey.get(nbKey)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f
      }
    }
  }

  const facetDirections: Vec4[] = D4_ROOTS.map((r) => [
    r[0] / SQRT2,
    r[1] / SQRT2,
    r[2] / SQRT2,
    r[3] / SQRT2,
  ])
  const antipodalFacet = Array.from({ length: F }, (_, f) => f ^ 1)
  const shellOf = Int32Array.from(cellShells)

  return makeAccessorGeometry<UniverseGeometry>({
    id: 'h4_3434',
    label: 'Hyperbolic Ideal 24-Cell Honeycomb',
    schlafli: '{3,4,3,4}',
    dimension: 4,
    curvature: -1,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: true,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers,
    facetDirections,
    antipodalFacet,
    shellOf,
    shellCounts: computeShellCounts(shellOf),
    lorentzFrames,
  })
}

/**
 * Counts distinct elementary 4-cell square circuits `(cell, nA, corner, nB)`
 * anchored at `cell` (for {3,4,3,4} at shells >= 2, returns exactly 96).
 */
export function countElementarySquareCircuits(
  geom: GeometryGraph,
  cell: number,
): number {
  const F = geom.neighborCount

  let count = 0

  for (let a = 0; a < F; a++) {
    const nA = geom.neighbor(cell, a)

    if (nA < 0) {continue}

    for (let b = a + 1; b < F; b++) {
      const nB = geom.neighbor(cell, b)

      if (nB < 0) {continue}

      const d1 = geom.neighbor(nA, b)
      const d2 = geom.neighbor(nB, a)

      if (d1 >= 0 && d1 === d2 && d1 !== cell) {
        count++
      }
    }
  }

  return count
}

// ---------------------------------------------------------------------------
// Related Flat Metaphor: Bipartite 24-Neighbor Square Lattice
// ---------------------------------------------------------------------------

/**
 * 24 odd-parity offsets {(dx, dy) : |dx|, |dy| <= 3, dx + dy odd},
 * ordered in 12 antipodal pairs (2k, 2k+1).
 */
export const BIPARTITE_24_SQUARE_OFFSETS: readonly Vec2[] = (() => {
  const half: Vec2[] = []

  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      if (Math.abs(dx + dy) % 2 !== 1) {continue}

      if (dx > 0 || (dx === 0 && dy > 0)) {
        half.push([dx, dy])
      }
    }
  }

  const paired: Vec2[] = []

  for (const [dx, dy] of half) {
    paired.push([dx, dy])
    paired.push([-dx, -dy])
  }

  return paired
})()

/**
 * Bipartite 24-neighbor Euclidean square lattice metaphor on Z^2
 * over [-size, size]^2 with odd-parity neighborhood |dx|, |dy| <= 3.
 */
export function buildBipartite24SquareGeometry(
  size: number,
): Bipartite24SquareGeometry {
  const halfExtent = Math.max(1, Math.floor(size))
  const coords: Vec2[] = [[0, 0]]
  const indexByKey = new Map<string, number>([['0,0', 0]])

  for (let x = -halfExtent; x <= halfExtent; x++) {
    for (let y = -halfExtent; y <= halfExtent; y++) {
      if (x === 0 && y === 0) {continue}

      const idx = coords.length

      coords.push([x, y])
      indexByKey.set(`${x},${y}`, idx)
    }
  }

  const cellCount = coords.length
  const F = 24
  const K = 1
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)

  for (let c = 0; c < cellCount; c++) {
    const cur = coords[c] ?? [0, 0]

    for (let f = 0; f < F; f++) {
      const off = BIPARTITE_24_SQUARE_OFFSETS[f] ?? [0, 0]
      const nb = indexByKey.get(`${cur[0] + off[0]},${cur[1] + off[1]}`)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = f ^ 1
      }
    }
  }

  // BFS graph distance from origin (0, 0)
  const shellOf = new Int32Array(cellCount).fill(-1)

  shellOf[0] = 0

  const queue: number[] = [0]

  let head = 0

  while (head < queue.length) {
    const c = queue[head] ?? 0

    head++

    const d = shellOf[c] ?? 0

    for (let f = 0; f < F; f++) {
      const nb = neighborTable[c * F + f] ?? -1

      if (nb >= 0 && (shellOf[nb] ?? -1) < 0) {
        shellOf[nb] = d + 1
        queue.push(nb)
      }
    }
  }

  const facetDirections: Vec2[] = BIPARTITE_24_SQUARE_OFFSETS.map((d) => {
    const len = Math.hypot(d[0], d[1])

    return [d[0] / len, d[1] / len]
  })
  const antipodalFacet = Array.from({ length: F }, (_, f) => f ^ 1)

  return makeAccessorGeometry<Bipartite24SquareGeometry>({
    id: 'bipartite_24_square',
    label: 'Bipartite 24-Neighbor Square Metaphor',
    schlafli: 'Z2[24]',
    dimension: 2,
    curvature: 0,
    neighborCount: F,
    channelsPerNeighbor: K,
    bipartite: true,
    cellCount,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable: buildIdentityReciprocalChannels(cellCount, F, K),
    centers: coords,
    latticeCoords: coords,
    facetDirections,
    antipodalFacet,
    shellOf,
    shellCounts: computeShellCounts(shellOf),
  })
}

/** Unified builder dispatching to any of the six universes by ID. */
export function buildUniverseGeometry(
  id: UniverseId,
  extent: number,
): UniverseGeometry {
  switch (id) {
    case 'e2_hex':
      return buildE2HexGeometry(extent)
    case 'h2_hex':
      return buildH2HexGeometry(extent)
    case 'e3_d3':
      return buildE3D3Geometry(extent)
    case 'h3_oct':
      return buildH3OctGeometry(extent)
    case 'e4_d4':
      return buildE4D4Geometry(extent)
    case 'h4_3434':
      return buildH4Ideal24CellGeometry(extent)
  }
}

export const ALL_UNIVERSE_IDS: readonly UniverseId[] = [
  'e2_hex',
  'h2_hex',
  'e3_d3',
  'h3_oct',
  'e4_d4',
  'h4_3434',
]
