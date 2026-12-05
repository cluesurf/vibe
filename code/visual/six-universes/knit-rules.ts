import { D4_ROOTS, E3_D3_OFFSETS, H3_OCT_SIGNS } from './geometries'
import {
  Dimension,
  GeometryGraph,
  PropagationMode,
  SLOTS_PER_CELL,
  UniverseId,
  Vec2,
} from './types'

export type KnitGeometryId = UniverseId | 'e2_sq44'

export type KnitRuleSpec = {
  readonly id: KnitGeometryId
  readonly label: string
  readonly schlafli: string
  readonly symmetryGroup: string
  readonly symmetryOrder: number
  readonly neighborCount: number
  readonly channelsPerNeighbor: number
  readonly slotsPerCell: number
  readonly applyLocal: (cellSlots: Int8Array) => Int8Array
  readonly applyLocalInverse: (cellSlots: Int8Array) => Int8Array
}

export type Square44Geometry = Omit<GeometryGraph, 'id' | 'slotsPerCell'> & {
  readonly id: 'e2_sq44'
  readonly slotsPerCell: number
  readonly latticeCoords: readonly Vec2[]
}

export type KnitGeometry = GeometryGraph | Square44Geometry

// ---------------------------------------------------------------------------
// 1. Starter Flat 2D Square {4,4}: exact D4-equivariant (|D4| = 8) knit
//    Slots on a 4-edge ring ordered CCW: 0=E (+x), 1=N (+y), 2=W (-x), 3=S (-y)
// ---------------------------------------------------------------------------

/**
 * Exact D4-equivariant (|D4| = 8) involutive 4-slot knit C_{4,4}:
 *   - Same-sign head-on 90-deg scatter: (a,0,a,0) <-> (0,a,0,a)
 *   - Alternating 4-body 90-deg scatter: (a,-a,a,-a) <-> (-a,a,-a,a)
 *   - Opposite-sign head-on dipole bounce: (a,0,-a,0) <-> (-a,0,a,0), (0,a,0,-a) <-> (0,-a,0,a)
 *   - Adjacent 4-body dipole flip: (a,a,-a,-a) <-> (-a,-a,a,a), (-a,a,a,-a) <-> (a,-a,-a,a)
 *   - 3-body symmetric scatter: (a,-a,a,0) <-> (a,0,a,-a) and 90-deg rotation
 */
export function applySquare4Knit(s: Int8Array): Int8Array {
  const s0 = s[0] ?? 0
  const s1 = s[1] ?? 0
  const s2 = s[2] ?? 0
  const s3 = s[3] ?? 0

  const a0 = Math.abs(s0)
  const a1 = Math.abs(s1)
  const a2 = Math.abs(s2)
  const a3 = Math.abs(s3)
  const act = a0 + a1 + a2 + a3

  if (act === 2) {
    // Same-sign head-on 90-deg orthogonal scatter
    if (s0 !== 0 && s0 === s2 && s1 === 0 && s3 === 0) {
      return Int8Array.from([0, s0, 0, s0])
    }

    if (s1 !== 0 && s1 === s3 && s0 === 0 && s2 === 0) {
      return Int8Array.from([s1, 0, s1, 0])
    }

    // Opposite-sign head-on dipole bounce
    if (s0 !== 0 && s0 === -s2 && s1 === 0 && s3 === 0) {
      return Int8Array.from([-s0, 0, s0, 0])
    }

    if (s1 !== 0 && s1 === -s3 && s0 === 0 && s2 === 0) {
      return Int8Array.from([0, -s1, 0, s1])
    }
  } else if (act === 3) {
    // 3-body symmetric scatter across equal-sign antipodal axis
    if (s0 !== 0 && s0 === s2 && s1 + s3 === -s0) {
      return Int8Array.from([s0, s3, s2, s1])
    }

    if (s1 !== 0 && s1 === s3 && s0 + s2 === -s1) {
      return Int8Array.from([s2, s1, s0, s3])
    }
  } else if (act === 4) {
    // Alternating 4-body 90-deg scatter
    if (s0 !== 0 && s0 === s2 && s1 === -s0 && s3 === -s0) {
      return Int8Array.from([-s0, s0, -s0, s0])
    }

    // Adjacent 4-body dipole flip
    if (s0 !== 0 && s0 === -s2 && s1 === -s3) {
      return Int8Array.from([-s0, -s1, -s2, -s3])
    }
  }

  return Int8Array.from([s0, s1, s2, s3])
}

/** Exact inverse of C_{4,4} (involution: C_{4,4}^-1 === C_{4,4}). */
export function applySquare4KnitInverse(s: Int8Array): Int8Array {
  return applySquare4Knit(s)
}

/**
 * Full 24-slot concentric square knit (4 edges x 6 concentric rings):
 * Stage 1 applies D4-equivariant C_{4,4} to each ring k = 0..5.
 * Stage 2 applies D4-commuting cyclic radial layer shift k -> (k + 1) % 6.
 */
export function applySquare24Knit(cell: Int8Array): Int8Array {
  if (cell.length === 4) {
    return applySquare4Knit(cell)
  }

  const out = new Int8Array(SLOTS_PER_CELL)
  const ring = new Int8Array(4)

  for (let k = 0; k < 6; k++) {
    for (let f = 0; f < 4; f++) {
      ring[f] = cell[f * 6 + k] ?? 0
    }

    const scattered = applySquare4Knit(ring)
    const nextK = (k + 1) % 6

    for (let f = 0; f < 4; f++) {
      out[f * 6 + nextK] = scattered[f] ?? 0
    }
  }

  return out
}

export function applySquare24KnitInverse(cell: Int8Array): Int8Array {
  if (cell.length === 4) {
    return applySquare4KnitInverse(cell)
  }

  const out = new Int8Array(SLOTS_PER_CELL)
  const ring = new Int8Array(4)

  for (let k = 0; k < 6; k++) {
    const srcK = (k + 1) % 6

    for (let f = 0; f < 4; f++) {
      ring[f] = cell[f * 6 + srcK] ?? 0
    }

    const unScattered = applySquare4KnitInverse(ring)

    for (let f = 0; f < 4; f++) {
      out[f * 6 + k] = unScattered[f] ?? 0
    }
  }

  return out
}

const E2_SQ44_OFFSETS: readonly Vec2[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
]

/** Builds a flat 2D square {4,4} patch of Chebyshev radius `radius` with `channelsPerNeighbor` (1 or 6). */
export function buildE2SquareGeometry(
  radius: number,
  channelsPerNeighbor: 1 | 6 = 6,
): Square44Geometry {
  const maxR = Math.max(0, Math.floor(radius))
  const coords: Vec2[] = [[0, 0]]
  const shells: number[] = [0]
  const indexByKey = new Map<string, number>([['0,0', 0]])

  let head = 0

  while (head < coords.length) {
    const cur = coords[head]
    const curShell = shells[head] ?? 0

    head++

    if (cur === undefined || curShell >= maxR) {
      continue
    }

    for (const off of E2_SQ44_OFFSETS) {
      const nx = cur[0] + off[0]
      const ny = cur[1] + off[1]
      const key = `${nx},${ny}`

      if (!indexByKey.has(key)) {
        const idx = coords.length

        indexByKey.set(key, idx)
        coords.push([nx, ny])
        shells.push(curShell + 1)
      }
    }
  }

  const cellCount = coords.length
  const F = 4
  const K = channelsPerNeighbor
  const neighborTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalFacetTable = new Int32Array(cellCount * F).fill(-1)
  const reciprocalChannelTable = new Int32Array(cellCount * F * K)

  for (let c = 0; c < cellCount; c++) {
    const cur = coords[c] ?? [0, 0]

    for (let f = 0; f < F; f++) {
      const off = E2_SQ44_OFFSETS[f] ?? [0, 0]
      const nb = indexByKey.get(`${cur[0] + off[0]},${cur[1] + off[1]}`)

      if (nb !== undefined) {
        neighborTable[c * F + f] = nb
        reciprocalFacetTable[c * F + f] = (f + 2) % 4
      }

      const cBase = (c * F + f) * K

      for (let k = 0; k < K; k++) {
        reciprocalChannelTable[cBase + k] = k
      }
    }
  }

  const shellOf = Int32Array.from(shells)
  const shellCounts = new Array<number>(maxR + 1).fill(0)

  for (const sh of shellOf) {
    shellCounts[sh] = (shellCounts[sh] ?? 0) + 1
  }

  return {
    id: 'e2_sq44',
    label: 'Euclidean Square',
    schlafli: '{4,4}',
    dimension: 2 as Dimension,
    curvature: 0,
    neighborCount: F,
    channelsPerNeighbor: K,
    slotsPerCell: F * K,
    bipartite: true,
    cellCount,
    neighbor: (c, f) => neighborTable[c * F + f] ?? -1,
    reciprocalFacet: (c, f) => reciprocalFacetTable[c * F + f] ?? -1,
    reciprocalChannel: (c, f, k) =>
      reciprocalChannelTable[(c * F + f) * K + k] ?? k,
    neighborTable,
    reciprocalFacetTable,
    reciprocalChannelTable,
    centers: coords,
    latticeCoords: coords,
    facetDirections: E2_SQ44_OFFSETS,
    antipodalFacet: [2, 3, 0, 1],
    shellOf,
    shellCounts,
  }
}

// ---------------------------------------------------------------------------
// 2 & 3. Flat {6,3} and Curved {6,4} Hexagonal (6 x 4 = 24):
//        exact D6-equivariant (|D6| = 12) angular scatter + 4-layer radial mix
// ---------------------------------------------------------------------------

/**
 * Exact D6-equivariant (|D6| = 12) involutive 6-slot angular collision C_{hex6}:
 *   H1 (Q=0, act 2 <-> 4): head-on dipole transverse scatter
 *      (a,0,0,-a,0,0) <-> (0,a,-a,0,-a,a) and all 6 rotations
 *   H2 (|Q|=2, act 2 <-> 6): head-on same-sign transverse scatter
 *      (a,0,0,a,0,0) <-> (-a,a,a,-a,a,a) and all 6 rotations
 *   H3 (|Q|=3, act 3 <-> 3): 3-body FHP 60-deg scatter
 *      (a,0,a,0,a,0) <-> (0,a,0,a,0,a)
 *   H4 (Q=0, act 6 <-> 6): 6-body alternating 60-deg scatter
 *      (a,-a,a,-a,a,-a) <-> (-a,a,-a,a,-a,a)
 *   H5 (|Q|=2, act 2 <-> 2): 120-deg pair antipodal deflection
 *      (a,0,a,0,0,0) <-> (0,0,0,a,0,a) and all 6 rotations
 */
export function applyHex6Knit(s: Int8Array): Int8Array {
  const v = [
    s[0] ?? 0,
    s[1] ?? 0,
    s[2] ?? 0,
    s[3] ?? 0,
    s[4] ?? 0,
    s[5] ?? 0,
  ]

  let act = 0
  let sum = 0

  for (const x of v) {
    act += Math.abs(x)
    sum += x
  }

  if (act === 2) {
    // H1 & H2: antipodal pairs (f, f+3)
    for (let f = 0; f < 3; f++) {
      const a = v[f] ?? 0
      const b = v[f + 3] ?? 0

      if (a !== 0 && b === -a) {
        const out = new Int8Array(6)

        out[(f + 1) % 6] = a
        out[(f + 5) % 6] = a
        out[(f + 2) % 6] = -a
        out[(f + 4) % 6] = -a

        return out
      }

      if (a !== 0 && b === a) {
        const out = new Int8Array(6).fill(a)

        out[f] = -a
        out[f + 3] = -a

        return out
      }
    }

    // H5: 120-deg same-sign pair (f, (f+2)%6) -> ((f+3)%6, (f+5)%6)
    for (let f = 0; f < 6; f++) {
      const a = v[f] ?? 0
      const b = v[(f + 2) % 6] ?? 0

      if (a !== 0 && b === a) {
        const out = new Int8Array(6)

        out[(f + 3) % 6] = a
        out[(f + 5) % 6] = a

        return out
      }
    }
  } else if (act === 3 && Math.abs(sum) === 3) {
    // H3: 3-body FHP 60-deg scatter
    const e0 = v[0] ?? 0
    const e1 = v[1] ?? 0

    if (e0 !== 0 && v[2] === e0 && v[4] === e0) {
      return Int8Array.from([0, e0, 0, e0, 0, e0])
    }

    if (e1 !== 0 && v[3] === e1 && v[5] === e1) {
      return Int8Array.from([e1, 0, e1, 0, e1, 0])
    }
  } else if (act === 4 && sum === 0) {
    // H1 inverse: (0, a, -a, 0, -a, a) -> (a, 0, 0, -a, 0, 0)
    for (let f = 0; f < 3; f++) {
      if (v[f] === 0 && v[f + 3] === 0) {
        const a = v[(f + 1) % 6] ?? 0

        if (
          a !== 0 &&
          v[(f + 5) % 6] === a &&
          v[(f + 2) % 6] === -a &&
          v[(f + 4) % 6] === -a
        ) {
          const out = new Int8Array(6)

          out[f] = a
          out[f + 3] = -a

          return out
        }
      }
    }
  } else if (act === 6) {
    // H4: 6-body alternating 60-deg scatter
    const a = v[0] ?? 0

    if (
      sum === 0 &&
      a !== 0 &&
      v[1] === -a &&
      v[2] === a &&
      v[3] === -a &&
      v[4] === a &&
      v[5] === -a
    ) {
      return Int8Array.from([-a, a, -a, a, -a, a])
    }

    // H2 inverse: (-a, a, a, -a, a, a) -> (a, 0, 0, a, 0, 0)
    if (Math.abs(sum) === 2) {
      const maj = sum > 0 ? 1 : -1

      for (let f = 0; f < 3; f++) {
        if (v[f] === -maj && v[f + 3] === -maj) {
          const out = new Int8Array(6)

          out[f] = maj
          out[f + 3] = maj

          return out
        }
      }
    }
  }

  return Int8Array.from(v)
}

export function applyHex24Knit(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const ring = new Int8Array(6)

  for (let k = 0; k < 4; k++) {
    for (let f = 0; f < 6; f++) {
      ring[f] = cell[f * 4 + k] ?? 0
    }

    const scattered = applyHex6Knit(ring)
    const nextK = (k + 1) % 4

    for (let f = 0; f < 6; f++) {
      out[f * 4 + nextK] = scattered[f] ?? 0
    }
  }

  return out
}

export function applyHex24KnitInverse(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const ring = new Int8Array(6)

  for (let k = 0; k < 4; k++) {
    const srcK = (k + 1) % 4

    for (let f = 0; f < 6; f++) {
      ring[f] = cell[f * 4 + srcK] ?? 0
    }

    const unScattered = applyHex6Knit(ring)

    for (let f = 0; f < 6; f++) {
      out[f * 4 + k] = unScattered[f] ?? 0
    }
  }

  return out
}

// ---------------------------------------------------------------------------
// 4. Flat 3D Rhombic Dodecahedron D3 (12 x 2 = 24):
//    exact O_h-equivariant (|O_h| = 48) equatorial + cross-equator + Z2 swap
// ---------------------------------------------------------------------------

/** Three mutually orthogonal equatorial squares of the 12 D3 face directions. */
const D3_EQUATORS: readonly (readonly [number, number, number, number])[] = [
  [0, 3, 1, 2], // xy plane: (+,+,0), (-,+,0), (-,-,0), (+,-,0)
  [4, 7, 5, 6], // xz plane: (+,0,+), (-,0,+), (-,0,-), (+,0,-)
  [8, 11, 9, 10], // yz plane: (0,+,+), (0,-,+), (0,-,-), (0,+,-)
]

const D3_DOT: readonly (readonly number[])[] = E3_D3_OFFSETS.map((a) =>
  E3_D3_OFFSETS.map((b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]),
)

function applyD3EquatorialStage(s12: Int8Array): Int8Array {
  const out = new Int8Array(12)
  const sq = new Int8Array(4)

  for (const eq of D3_EQUATORS) {
    sq[0] = s12[eq[0]] ?? 0
    sq[1] = s12[eq[1]] ?? 0
    sq[2] = s12[eq[2]] ?? 0
    sq[3] = s12[eq[3]] ?? 0

    const res = applySquare4Knit(sq)

    out[eq[0]] = res[0] ?? 0
    out[eq[1]] = res[1] ?? 0
    out[eq[2]] = res[2] ?? 0
    out[eq[3]] = res[3] ?? 0
  }

  return out
}

/**
 * Exact O_h-equivariant 3D cross-equator dipole burst (Q = 0, act 2 <-> 8):
 * A head-on dipole along face f and its antipode f^1 scatters transversely into
 * all 8 faces of the two orthogonal equators (dot = +1 gets +a, dot = -1 gets -a).
 */
function applyD3CrossEquatorStage(s12: Int8Array): Int8Array {
  let act = 0
  let sum = 0

  for (let i = 0; i < 12; i++) {
    const x = s12[i] ?? 0

    act += Math.abs(x)
    sum += x
  }

  if (act === 2 && sum === 0) {
    for (let f = 0; f < 12; f += 2) {
      const a = s12[f] ?? 0
      const b = s12[f ^ 1] ?? 0

      if (a !== 0 && b === -a) {
        const out = new Int8Array(12)
        const dots = D3_DOT[f]

        if (dots !== undefined) {
          for (let g = 0; g < 12; g++) {
            const d = dots[g] ?? 0

            if (d === 1) {
              out[g] = a
            } else if (d === -1) {
              out[g] = -a
            }
          }
        }

        return out
      }
    }
  } else if (act === 8 && sum === 0) {
    for (let f = 0; f < 12; f += 2) {
      const dots = D3_DOT[f]

      if (dots === undefined) {
        continue
      }

      let candidateSign = 0
      let matches = true

      for (let g = 0; g < 12; g++) {
        const d = dots[g] ?? 0
        const val = s12[g] ?? 0

        if (d === 1) {
          if (val === 0) {
            matches = false
            break
          }

          if (candidateSign === 0) {
            candidateSign = val
          } else if (val !== candidateSign) {
            matches = false
            break
          }
        } else if (d === -1) {
          if (val === 0) {
            matches = false
            break
          }

          if (candidateSign === 0) {
            candidateSign = -val
          } else if (val !== -candidateSign) {
            matches = false
            break
          }
        } else if (val !== 0) {
          matches = false
          break
        }
      }

      if (matches && candidateSign !== 0) {
        const out = new Int8Array(12)

        out[f] = candidateSign
        out[f ^ 1] = -candidateSign

        return out
      }
    }
  }

  return Int8Array.from(s12)
}

export function applyD3Knit(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const layer = new Int8Array(12)

  for (let k = 0; k < 2; k++) {
    for (let f = 0; f < 12; f++) {
      layer[f] = cell[f * 2 + k] ?? 0
    }

    const res = applyD3CrossEquatorStage(applyD3EquatorialStage(layer))
    const nextK = 1 - k

    for (let f = 0; f < 12; f++) {
      out[f * 2 + nextK] = res[f] ?? 0
    }
  }

  return out
}

export function applyD3KnitInverse(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const layer = new Int8Array(12)

  for (let k = 0; k < 2; k++) {
    const srcK = 1 - k

    for (let f = 0; f < 12; f++) {
      layer[f] = cell[f * 2 + srcK] ?? 0
    }

    const res = applyD3EquatorialStage(applyD3CrossEquatorStage(layer))

    for (let f = 0; f < 12; f++) {
      out[f * 2 + k] = res[f] ?? 0
    }
  }

  return out
}

// ---------------------------------------------------------------------------
// 5. Curved 3D Ideal Octahedron {3,4,4} (8 x 3 = 24):
//    exact O_h x Z3-equivariant (|O_h x Z3| = 144) Kaluza-Klein knit
// ---------------------------------------------------------------------------

const OCT_DOT: readonly (readonly number[])[] = H3_OCT_SIGNS.map((a) =>
  H3_OCT_SIGNS.map((b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]),
)

const OCT_TETRA_PARITY: readonly number[] = H3_OCT_SIGNS.map(
  (s) => s[0] * s[1] * s[2],
)

/**
 * Exact O_h-equivariant (|O_h| = 48) involutive 8-face octahedral collision:
 *   O1 (|Q|=4, act 4): inscribed tetrahedron T_+ <-> T_- swap
 *   O2 (Q=0, act 8): alternating T_+/T_- sign flip
 *   O3 (Q=0, act 2 <-> 6): body-diagonal dipole transverse equatorial burst
 *   O4 (|Q|=4, act 4): half-cube slab reflection across its orthogonal plane
 *   O5 (Q=0, act 8): half-cube dipole slab flip
 *   O6 (Q=0, act 2): edge-adjacent dipole hop to parallel opposite edge
 */
export function applyOct8Knit(s8: Int8Array): Int8Array {
  let act = 0
  let sum = 0

  for (let i = 0; i < 8; i++) {
    const x = s8[i] ?? 0

    act += Math.abs(x)
    sum += x
  }

  if (act === 2 && sum === 0) {
    // O3: antipodal body-diagonal dipole (dot = -3) -> 6-face equatorial burst
    for (let f = 0; f < 8; f += 2) {
      const a = s8[f] ?? 0
      const b = s8[f ^ 1] ?? 0

      if (a !== 0 && b === -a) {
        const out = new Int8Array(8)
        const dots = OCT_DOT[f]

        if (dots !== undefined) {
          for (let g = 0; g < 8; g++) {
            const d = dots[g] ?? 0

            if (d === 1) {
              out[g] = a
            } else if (d === -1) {
              out[g] = -a
            }
          }
        }

        return out
      }
    }

    // O6: edge-adjacent dipole (dot = +1) -> parallel opposite edge (v^1, u^1)
    let u = -1
    let v = -1

    for (let i = 0; i < 8; i++) {
      if ((s8[i] ?? 0) > 0) {
        u = i
      } else if ((s8[i] ?? 0) < 0) {
        v = i
      }
    }

    if (u >= 0 && v >= 0 && (OCT_DOT[u]?.[v] ?? 0) === 1) {
      const out = new Int8Array(8)

      out[v ^ 1] = 1
      out[u ^ 1] = -1

      return out
    }
  } else if (act === 4 && Math.abs(sum) === 4) {
    const a = sum > 0 ? 1 : -1

    // O1: inscribed tetrahedron T_+ <-> T_- swap
    let isTPlus = true
    let isTMinus = true

    for (let i = 0; i < 8; i++) {
      const p = OCT_TETRA_PARITY[i] ?? 1
      const val = s8[i] ?? 0

      if (p === 1 && val !== a) {
        isTPlus = false
      }

      if (p === -1 && val !== 0) {
        isTPlus = false
      }

      if (p === -1 && val !== a) {
        isTMinus = false
      }

      if (p === 1 && val !== 0) {
        isTMinus = false
      }
    }

    if (isTPlus || isTMinus) {
      const out = new Int8Array(8)

      for (let i = 0; i < 8; i++) {
        out[i] = (s8[i] ?? 0) === 0 ? a : 0
      }

      return out
    }

    // O4: half-cube slab reflection
    for (let axis = 0; axis < 3; axis++) {
      let posMatch = true
      let negMatch = true

      for (let i = 0; i < 8; i++) {
        const sgn = H3_OCT_SIGNS[i]?.[axis] ?? 1
        const val = s8[i] ?? 0

        if (sgn === 1 && val !== a) {
          posMatch = false
        }

        if (sgn === -1 && val !== 0) {
          posMatch = false
        }

        if (sgn === -1 && val !== a) {
          negMatch = false
        }

        if (sgn === 1 && val !== 0) {
          negMatch = false
        }
      }

      if (posMatch || negMatch) {
        const out = new Int8Array(8)

        for (let i = 0; i < 8; i++) {
          out[i] = (s8[i] ?? 0) === 0 ? a : 0
        }

        return out
      }
    }
  } else if (act === 6 && sum === 0) {
    // O3 inverse: 6-face equatorial burst -> body-diagonal dipole
    for (let f = 0; f < 8; f += 2) {
      if ((s8[f] ?? 0) !== 0 || (s8[f ^ 1] ?? 0) !== 0) {
        continue
      }

      const dots = OCT_DOT[f]

      if (dots === undefined) {
        continue
      }

      let candidateSign = 0
      let matches = true

      for (let g = 0; g < 8; g++) {
        const d = dots[g] ?? 0
        const val = s8[g] ?? 0

        if (d === 1) {
          if (candidateSign === 0) {
            candidateSign = val
          } else if (val !== candidateSign) {
            matches = false
            break
          }
        } else if (d === -1) {
          if (candidateSign === 0) {
            candidateSign = -val
          } else if (val !== -candidateSign) {
            matches = false
            break
          }
        }
      }

      if (matches && candidateSign !== 0) {
        const out = new Int8Array(8)

        out[f] = candidateSign
        out[f ^ 1] = -candidateSign

        return out
      }
    }
  } else if (act === 8 && sum === 0) {
    // O2: alternating T_+/T_- sign flip
    const a0 = s8[0] ?? 0

    let isAltTetra = a0 !== 0

    for (let i = 0; i < 8; i++) {
      const expected = (OCT_TETRA_PARITY[i] ?? 1) * a0

      if ((s8[i] ?? 0) !== expected) {
        isAltTetra = false
        break
      }
    }

    if (isAltTetra) {
      const out = new Int8Array(8)

      for (let i = 0; i < 8; i++) {
        out[i] = -(s8[i] ?? 0)
      }

      return out
    }

    // O5: half-cube dipole slab flip
    for (let axis = 0; axis < 3; axis++) {
      const refSign = (s8[0] ?? 0) * (H3_OCT_SIGNS[0]?.[axis] ?? 1)

      let isSlab = refSign !== 0

      for (let i = 0; i < 8; i++) {
        const expected = refSign * (H3_OCT_SIGNS[i]?.[axis] ?? 1)

        if ((s8[i] ?? 0) !== expected) {
          isSlab = false
          break
        }
      }

      if (isSlab) {
        const out = new Int8Array(8)

        for (let i = 0; i < 8; i++) {
          out[i] = -(s8[i] ?? 0)
        }

        return out
      }
    }
  }

  return Int8Array.from(s8)
}

export function applyH3OctKnit(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const layer = new Int8Array(8)

  for (let k = 0; k < 3; k++) {
    for (let f = 0; f < 8; f++) {
      layer[f] = cell[f * 3 + k] ?? 0
    }

    const scattered = applyOct8Knit(layer)
    // Z3 fiber holonomy shift k -> (k + 1) % 3 (commutes with all O_h x Z3)
    const nextK = (k + 1) % 3

    for (let f = 0; f < 8; f++) {
      out[f * 3 + nextK] = scattered[f] ?? 0
    }
  }

  return out
}

export function applyH3OctKnitInverse(cell: Int8Array): Int8Array {
  const out = new Int8Array(SLOTS_PER_CELL)
  const layer = new Int8Array(8)

  for (let k = 0; k < 3; k++) {
    const srcK = (k + 1) % 3

    for (let f = 0; f < 8; f++) {
      layer[f] = cell[f * 3 + srcK] ?? 0
    }

    const unScattered = applyOct8Knit(layer)

    for (let f = 0; f < 8; f++) {
      out[f * 3 + k] = unScattered[f] ?? 0
    }
  }

  return out
}

// ---------------------------------------------------------------------------
// 6 & 7. Flat 4D D4 {3,4,3,3} & Curved 4D Ideal 24-Cell {3,4,3,4} (24 x 1 = 24):
//        exact full W(F4)-equivariant (|W(F4)| = 1,152) Isometric Knit C_{WF4}
// ---------------------------------------------------------------------------

const D4_DOT: readonly (readonly number[])[] = D4_ROOTS.map((a) =>
  D4_ROOTS.map(
    (b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3],
  ),
)

/**
 * Stage 1 of C_{WF4}: exact W(F4)-equivariant cross-block involution on all 24 doors.
 *   F1 (Q=0, act 2 <-> 16): head-on dipole along root r scatters into all 16 doors
 *      of the two complementary Q8 blocks (dot = +1 gets +a, dot = -1 gets -a).
 *   F2 (|Q|=2, act 2 <-> 6): orthogonal same-sign pair {r1, r2} (r1.r2 = 0, |r1+r2|^2 = 4)
 *      scatters into the 4 partner doors across the other two Q8 blocks plus recoil.
 *   F3 (Q=0, act 16 <-> 16): two-block uniform dipole flip (+1 on B_a, -1 on B_b, 0 on B_c).
 */
function applyWF4CrossBlockStage(s24: Int8Array): Int8Array {
  let act = 0
  let sum = 0

  for (let i = 0; i < 24; i++) {
    const x = s24[i] ?? 0

    act += Math.abs(x)
    sum += x
  }

  if (act === 2) {
    // F1: head-on opposite-sign dipole -> 16-door transverse burst
    if (sum === 0) {
      for (let f = 0; f < 24; f += 2) {
        const a = s24[f] ?? 0
        const b = s24[f ^ 1] ?? 0

        if (a !== 0 && b === -a) {
          const out = new Int8Array(24)
          const dots = D4_DOT[f]

          if (dots !== undefined) {
            for (let g = 0; g < 24; g++) {
              const d = dots[g] ?? 0

              if (d === 1) {
                out[g] = a
              } else if (d === -1) {
                out[g] = -a
              }
            }
          }

          return out
        }
      }
    }

    // F2: orthogonal same-sign pair (r1 . r2 = 0) -> 6-door cross-block scatter
    if (Math.abs(sum) === 2) {
      const a = sum > 0 ? 1 : -1

      let f1 = -1
      let f2 = -1

      for (let i = 0; i < 24; i++) {
        if ((s24[i] ?? 0) === a) {
          if (f1 < 0) {
            f1 = i
          } else {
            f2 = i
          }
        }
      }

      if (f1 >= 0 && f2 >= 0 && (D4_DOT[f1]?.[f2] ?? 99) === 0) {
        const out = new Int8Array(24)

        out[f1] = -a
        out[f2] = -a

        const d1 = D4_DOT[f1]
        const d2 = D4_DOT[f2]

        if (d1 !== undefined && d2 !== undefined) {
          for (let g = 0; g < 24; g++) {
            if (g !== f1 && g !== f2 && (d1[g] ?? 0) + (d2[g] ?? 0) === 2) {
              out[g] = a
            }
          }
        }

        return out
      }
    }
  } else if (act === 6 && Math.abs(sum) === 2) {
    // F2 inverse: 2 recoil doors (-a, orthogonal) + 4 partner doors (+a)
    const a = sum > 0 ? 1 : -1
    const negs: number[] = []

    for (let i = 0; i < 24; i++) {
      if ((s24[i] ?? 0) === -a) {
        negs.push(i)
      }
    }

    if (negs.length === 2) {
      const f1 = negs[0]!
      const f2 = negs[1]!

      if ((D4_DOT[f1]?.[f2] ?? 99) === 0) {
        const d1 = D4_DOT[f1]
        const d2 = D4_DOT[f2]

        let matches = d1 !== undefined && d2 !== undefined

        if (matches && d1 !== undefined && d2 !== undefined) {
          for (let g = 0; g < 24; g++) {
            if (g === f1 || g === f2) {
              continue
            }

            const isPartner = (d1[g] ?? 0) + (d2[g] ?? 0) === 2
            const expected = isPartner ? a : 0

            if ((s24[g] ?? 0) !== expected) {
              matches = false
              break
            }
          }
        }

        if (matches) {
          const out = new Int8Array(24)

          out[f1] = a
          out[f2] = a

          return out
        }
      }
    }
  } else if (act === 16 && sum === 0) {
    // F3: two-block uniform dipole flip (+1 on one Q8 block, -1 on another, 0 on third)
    const blockUniform: number[] = [0, 0, 0]

    let allBlocksUniform = true

    for (let b = 0; b < 3; b++) {
      const base = b * 8
      const first = s24[base] ?? 0

      for (let i = 1; i < 8; i++) {
        if ((s24[base + i] ?? 0) !== first) {
          allBlocksUniform = false
          break
        }
      }

      blockUniform[b] = first
    }

    if (allBlocksUniform) {
      const out = new Int8Array(24)

      for (let i = 0; i < 24; i++) {
        out[i] = -(s24[i] ?? 0)
      }

      return out
    }

    // F1 inverse: 16-door transverse burst -> head-on dipole in the empty Q8 block
    for (let f = 0; f < 24; f += 2) {
      const dots = D4_DOT[f]

      if (dots === undefined) {
        continue
      }

      let candidateSign = 0
      let matches = true

      for (let g = 0; g < 24; g++) {
        const d = dots[g] ?? 0
        const val = s24[g] ?? 0

        if (d === 1) {
          if (val === 0) {
            matches = false
            break
          }

          if (candidateSign === 0) {
            candidateSign = val
          } else if (val !== candidateSign) {
            matches = false
            break
          }
        } else if (d === -1) {
          if (val === 0) {
            matches = false
            break
          }

          if (candidateSign === 0) {
            candidateSign = -val
          } else if (val !== -candidateSign) {
            matches = false
            break
          }
        } else if (val !== 0) {
          matches = false
          break
        }
      }

      if (matches && candidateSign !== 0) {
        const out = new Int8Array(24)

        out[f] = candidateSign
        out[f ^ 1] = -candidateSign

        return out
      }
    }
  }

  return Int8Array.from(s24)
}

/**
 * Stage 2 of C_{WF4}: exact B4-equivariant (|B4| = 384) involution applied
 * independently to each of the 3 canonical Q8 cross-polytopes (4 antipodal axes).
 * Because W(F4) permutes the 3 blocks and acts by B4 on each, this commutes
 * with every element of W(F4).
 */
function applyQ8BlockInvolution(b8: Int8Array, base: number, out: Int8Array): void {
  const pairKind: number[] = [0, 0, 0, 0]

  // Pair codes: 0 = (0,0), 1 = (+1,+1), -1 = (-1,-1), 2 = (+1,-1), -2 = (-1,+1), 9 = other
  let hasOther = false

  for (let p = 0; p < 4; p++) {
    const u = b8[base + p * 2] ?? 0
    const v = b8[base + p * 2 + 1] ?? 0

    if (u === 0 && v === 0) {
      pairKind[p] = 0
    } else if (u === 1 && v === 1) {
      pairKind[p] = 1
    } else if (u === -1 && v === -1) {
      pairKind[p] = -1
    } else if (u === 1 && v === -1) {
      pairKind[p] = 2
    } else if (u === -1 && v === 1) {
      pairKind[p] = -2
    } else {
      pairKind[p] = 9
      hasOther = true
    }
  }

  // Default copy
  for (let i = 0; i < 8; i++) {
    out[base + i] = b8[base + i] ?? 0
  }

  if (hasOther) {
    return
  }

  let countZero = 0
  let countPos = 0
  let countNeg = 0
  let countDipole = 0

  for (const k of pairKind) {
    if (k === 0) {
      countZero++
    } else if (k === 1) {
      countPos++
    } else if (k === -1) {
      countNeg++
    } else if (k === 2 || k === -2) {
      countDipole++
    }
  }

  // B1: 2 axes same-sign (+a,+a) and 2 axes (0,0) -> complementary orthogonal swap
  if (countDipole === 0 && countZero === 2 && (countPos === 2 || countNeg === 2)) {
    const a = countPos === 2 ? 1 : -1

    for (let p = 0; p < 4; p++) {
      const next = (pairKind[p] ?? 0) === 0 ? a : 0

      out[base + p * 2] = next
      out[base + p * 2 + 1] = next
    }

    return
  }

  // B2: 2 axes (+1,+1) and 2 axes (-1,-1) -> balanced orthogonal sign flip
  if (countDipole === 0 && countPos === 2 && countNeg === 2) {
    for (let i = 0; i < 8; i++) {
      out[base + i] = -(b8[base + i] ?? 0)
    }

    return
  }

  // B3: 2 axes (+a,+a), 1 axis (-a,-a), 1 axis (0,0) -> swap (-a,-a) and (0,0) axes
  if (
    countDipole === 0 &&
    countZero === 1 &&
    ((countPos === 2 && countNeg === 1) || (countNeg === 2 && countPos === 1))
  ) {
    const minor = countPos === 2 ? -1 : 1

    for (let p = 0; p < 4; p++) {
      const k = pairKind[p] ?? 0

      if (k === 0) {
        out[base + p * 2] = minor
        out[base + p * 2 + 1] = minor
      } else if (k === minor) {
        out[base + p * 2] = 0
        out[base + p * 2 + 1] = 0
      }
    }

    return
  }

  // B4: single dipole axis (a,-a) with 3 empty axes -> antipodal bounce (-a,a)
  if (countDipole === 1 && countZero === 3) {
    for (let p = 0; p < 4; p++) {
      const k = pairKind[p] ?? 0

      if (k === 2 || k === -2) {
        out[base + p * 2] = -(b8[base + p * 2] ?? 0)
        out[base + p * 2 + 1] = -(b8[base + p * 2 + 1] ?? 0)
      }
    }
  }
}

function applyWF4BlockStage(s24: Int8Array): Int8Array {
  const out = new Int8Array(24)

  for (let b = 0; b < 3; b++) {
    applyQ8BlockInvolution(s24, b * 8, out)
  }

  return out
}

/** Exact full W(F4)-equivariant (|W(F4)| = 1,152) Isometric Knit C_{WF4}. */
export function applyWF4Knit(cell: Int8Array): Int8Array {
  return applyWF4BlockStage(applyWF4CrossBlockStage(cell))
}

/** Exact inverse C_{WF4}^-1 = C_cross24 o C_block8. */
export function applyWF4KnitInverse(cell: Int8Array): Int8Array {
  return applyWF4CrossBlockStage(applyWF4BlockStage(cell))
}

// ---------------------------------------------------------------------------
// Unified Registry & Global Reversible Evolution U = P o C / U^-1 = C^-1 o P^-1
// ---------------------------------------------------------------------------

export const SIMPLIFIED_KNIT_RULES: Record<KnitGeometryId, KnitRuleSpec> = {
  e2_sq44: {
    id: 'e2_sq44',
    label: 'Square D4 Knit',
    schlafli: '{4,4}',
    symmetryGroup: 'D4',
    symmetryOrder: 8,
    neighborCount: 4,
    channelsPerNeighbor: 6,
    slotsPerCell: 24,
    applyLocal: applySquare24Knit,
    applyLocalInverse: applySquare24KnitInverse,
  },
  e2_hex: {
    id: 'e2_hex',
    label: 'Hexagonal D6 Knit',
    schlafli: '{6,3}',
    symmetryGroup: 'D6',
    symmetryOrder: 12,
    neighborCount: 6,
    channelsPerNeighbor: 4,
    slotsPerCell: 24,
    applyLocal: applyHex24Knit,
    applyLocalInverse: applyHex24KnitInverse,
  },
  h2_hex: {
    id: 'h2_hex',
    label: 'Hyperbolic Hexagonal D6 Knit',
    schlafli: '{6,4}',
    symmetryGroup: 'D6',
    symmetryOrder: 12,
    neighborCount: 6,
    channelsPerNeighbor: 4,
    slotsPerCell: 24,
    applyLocal: applyHex24Knit,
    applyLocalInverse: applyHex24KnitInverse,
  },
  e3_d3: {
    id: 'e3_d3',
    label: 'Rhombic Dodecahedral Oh Knit',
    schlafli: 'D3',
    symmetryGroup: 'Oh',
    symmetryOrder: 48,
    neighborCount: 12,
    channelsPerNeighbor: 2,
    slotsPerCell: 24,
    applyLocal: applyD3Knit,
    applyLocalInverse: applyD3KnitInverse,
  },
  h3_oct: {
    id: 'h3_oct',
    label: 'Ideal Octahedral Oh x Z3 Kaluza-Klein Knit',
    schlafli: '{3,4,4}',
    symmetryGroup: 'Oh x Z3',
    symmetryOrder: 144,
    neighborCount: 8,
    channelsPerNeighbor: 3,
    slotsPerCell: 24,
    applyLocal: applyH3OctKnit,
    applyLocalInverse: applyH3OctKnitInverse,
  },
  e4_d4: {
    id: 'e4_d4',
    label: '24-Cell W(F4) Isometric Knit',
    schlafli: '{3,4,3,3}',
    symmetryGroup: 'W(F4)',
    symmetryOrder: 1152,
    neighborCount: 24,
    channelsPerNeighbor: 1,
    slotsPerCell: 24,
    applyLocal: applyWF4Knit,
    applyLocalInverse: applyWF4KnitInverse,
  },
  h4_3434: {
    id: 'h4_3434',
    label: 'Ideal 24-Cell W(F4) Isometric Knit',
    schlafli: '{3,4,3,4}',
    symmetryGroup: 'W(F4)',
    symmetryOrder: 1152,
    neighborCount: 24,
    channelsPerNeighbor: 1,
    slotsPerCell: 24,
    applyLocal: applyWF4Knit,
    applyLocalInverse: applyWF4KnitInverse,
  },
}

export const ALL_KNIT_GEOMETRY_IDS: readonly KnitGeometryId[] = [
  'e2_sq44',
  'e2_hex',
  'h2_hex',
  'e3_d3',
  'h3_oct',
  'e4_d4',
  'h4_3434',
]

function resolveRule(id: KnitGeometryId): KnitRuleSpec {
  return SIMPLIFIED_KNIT_RULES[id]
}

/** Applies the symmetry-matched local knit C to every cell of `geom`. */
export function applyKnit(
  geom: KnitGeometry,
  state: Int8Array,
): Int8Array {
  const id = geom.id as KnitGeometryId
  const rule = resolveRule(id)
  const slots = geom.slotsPerCell
  const out = new Int8Array(state.length)
  const slice = new Int8Array(slots)

  for (let c = 0; c < geom.cellCount; c++) {
    const base = c * slots

    for (let i = 0; i < slots; i++) {
      slice[i] = state[base + i] ?? 0
    }

    const next = rule.applyLocal(slice)

    for (let i = 0; i < slots; i++) {
      out[base + i] = next[i] ?? 0
    }
  }

  return out
}

/** Applies the exact inverse local knit C^-1 to every cell of `geom`. */
export function applyKnitInverse(
  geom: KnitGeometry,
  state: Int8Array,
): Int8Array {
  const id = geom.id as KnitGeometryId
  const rule = resolveRule(id)
  const slots = geom.slotsPerCell
  const out = new Int8Array(state.length)
  const slice = new Int8Array(slots)

  for (let c = 0; c < geom.cellCount; c++) {
    const base = c * slots

    for (let i = 0; i < slots; i++) {
      slice[i] = state[base + i] ?? 0
    }

    const prev = rule.applyLocalInverse(slice)

    for (let i = 0; i < slots; i++) {
      out[base + i] = prev[i] ?? 0
    }
  }

  return out
}

function applyKnitPropagation(
  geom: KnitGeometry,
  state: Int8Array,
  mode: PropagationMode,
): Int8Array {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor
  const S = geom.slotsPerCell
  const out = new Int8Array(state.length)

  if (mode === 'parallel' || K === 1) {
    for (let c = 0; c < geom.cellCount; c++) {
      for (let f = 0; f < F; f++) {
        const nb = geom.neighbor(c, f)

        if (nb >= 0) {
          const rf = geom.reciprocalFacet(c, f)

          for (let k = 0; k < K; k++) {
            const rk = geom.reciprocalChannel(c, f, k)

            out[c * S + f * K + k] = state[nb * S + rf * K + rk] ?? 0
          }
        } else {
          for (let k = 0; k < K; k++) {
            const idx = c * S + f * K + k

            out[idx] = state[idx] ?? 0
          }
        }
      }
    }

    return out
  }

  for (let c = 0; c < geom.cellCount; c++) {
    for (let f = 0; f < F; f++) {
      for (let k = 1; k < K; k++) {
        out[c * S + f * K + k] = state[c * S + f * K + (k - 1)] ?? 0
      }

      const nb = geom.neighbor(c, f)

      if (nb >= 0) {
        const rf = geom.reciprocalFacet(c, f)

        out[c * S + f * K + 0] = state[nb * S + rf * K + (K - 1)] ?? 0
      } else {
        out[c * S + f * K + 0] = state[c * S + f * K + (K - 1)] ?? 0
      }
    }
  }

  return out
}

function applyKnitPropagationInverse(
  geom: KnitGeometry,
  state: Int8Array,
  mode: PropagationMode,
): Int8Array {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor
  const S = geom.slotsPerCell

  if (mode === 'parallel' || K === 1) {
    return applyKnitPropagation(geom, state, 'parallel')
  }

  const out = new Int8Array(state.length)

  for (let c = 0; c < geom.cellCount; c++) {
    for (let f = 0; f < F; f++) {
      for (let k = 0; k < K - 1; k++) {
        out[c * S + f * K + k] = state[c * S + f * K + (k + 1)] ?? 0
      }

      const nb = geom.neighbor(c, f)

      if (nb >= 0) {
        const rf = geom.reciprocalFacet(c, f)

        out[c * S + f * K + (K - 1)] = state[nb * S + rf * K + 0] ?? 0
      } else {
        out[c * S + f * K + (K - 1)] = state[c * S + f * K + 0] ?? 0
      }
    }
  }

  return out
}

/** Single forward tick U = P o C using the geometry's symmetry-matched knit rule. */
export function stepKnitUniverse(
  geom: KnitGeometry,
  state: Int8Array,
  mode: PropagationMode = 'parallel',
): Int8Array {
  return applyKnitPropagation(geom, applyKnit(geom, state), mode)
}

/** Exact single inverse tick U^-1 = C^-1 o P^-1. */
export function stepKnitUniverseInverse(
  geom: KnitGeometry,
  state: Int8Array,
  mode: PropagationMode = 'parallel',
): Int8Array {
  return applyKnitInverse(
    geom,
    applyKnitPropagationInverse(geom, state, mode),
  )
}
