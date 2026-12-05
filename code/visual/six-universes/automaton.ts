import {
  AutomatonOptions,
  GeometryGraph,
  MacroscopicObservables,
  PropagationMode,
  SLOTS_PER_CELL,
  Valence,
} from './types'

export type AutomatonState = Int8Array

type Quad = readonly [number, number, number, number]

export function slotIndex(
  geom: GeometryGraph,
  cell: number,
  facet: number,
  channel: number,
): number {
  return cell * SLOTS_PER_CELL + facet * geom.channelsPerNeighbor + channel
}

export function createVacuumState(geom: GeometryGraph): AutomatonState {
  return new Int8Array(geom.cellCount * SLOTS_PER_CELL)
}

export type SeedPattern = 'dipole_origin' | 'quadrupole_ring' | 'chiral_burst'

/**
 * Creates a deterministic, zero-PRNG initial ternary configuration on `geom`.
 * Patterns `dipole_origin` and `quadrupole_ring` have exact zero net valence
 * (Sigma v = 0); `chiral_burst` excites both origin and shell-1 cells with
 * deterministic balanced dipoles plus one chiral imbalance for conservation tests.
 */
export function createDeterministicSeedState(
  geom: GeometryGraph,
  pattern: SeedPattern = 'dipole_origin',
): AutomatonState {
  const state = createVacuumState(geom)
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  const set = (c: number, f: number, k: number, v: Valence): void => {
    if (c < 0 || c >= geom.cellCount) {return}

    const fi = ((f % F) + F) % F
    const ki = ((k % K) + K) % K

    state[slotIndex(geom, c, fi, ki)] = v
  }

  if (pattern === 'dipole_origin') {
    for (let f = 0; f < F; f += 2) {
      const opp = geom.antipodalFacet[f] ?? (f + 1) % F

      set(0, f, 0, 1)
      set(0, opp, 0, -1)
    }

    return state
  }

  if (pattern === 'quadrupole_ring') {
    // Balanced excitations across origin and first shell
    for (let f = 0; f < F; f++) {
      const sign: Valence = f % 2 === 0 ? 1 : -1

      set(0, f, f % K, sign)

      const nb = geom.neighbor(0, f)

      if (nb >= 0) {
        set(nb, f, (f + 1) % K, (sign === 1 ? -1 : 1) as Valence)
        set(nb, geom.antipodalFacet[f] ?? f, 0, sign)
      }
    }

    return state
  }

  // chiral_burst: rich multi-shell deterministic Weyl-like excitation
  for (let c = 0; c < Math.min(geom.cellCount, 25); c++) {
    for (let s = 0; s < SLOTS_PER_CELL; s++) {
      const code = (c * 13 + s * 19 + 5) % 7

      if (code === 0 || code === 1) {
        state[c * SLOTS_PER_CELL + s] = 1
      } else if (code === 2 || code === 3) {
        state[c * SLOTS_PER_CELL + s] = -1
      }
    }
  }

  return state
}

export function negateState(state: AutomatonState): AutomatonState {
  const out = new Int8Array(state.length)

  for (let i = 0; i < state.length; i++) {
    const v = state[i] ?? 0

    out[i] = v === 0 ? 0 : -v
  }

  return out
}

export function statesEqual(a: AutomatonState, b: AutomatonState): boolean {
  if (a.length !== b.length) {return false}

  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {return false}
  }

  return true
}

/**
 * Lossless 48-bit packing of 24 ternary slots per cell (2 bits/slot):
 *   0 -> 0b00, +1 -> 0b01, -1 -> 0b10.
 */
export function packState48(state: AutomatonState): BigUint64Array {
  if (state.length % SLOTS_PER_CELL !== 0) {
    throw new Error(
      `Invalid state length ${state.length}: must be a multiple of ${SLOTS_PER_CELL}`,
    )
  }

  const cellCount = state.length / SLOTS_PER_CELL
  const packed = new BigUint64Array(cellCount)

  for (let c = 0; c < cellCount; c++) {
    let word = 0n

    const base = c * SLOTS_PER_CELL

    for (let s = 0; s < SLOTS_PER_CELL; s++) {
      const v = state[base + s] ?? 0

      let bits: bigint

      if (v === 0) {bits = 0n}
      else if (v === 1) {bits = 1n}
      else if (v === -1) {bits = 2n}
      else {
        throw new Error(`Invalid ternary valence ${v} at cell ${c} slot ${s}`)
      }

      word |= bits << BigInt(s * 2)
    }

    packed[c] = word
  }

  return packed
}

/** Exact inverse of `packState48`, failing closed on reserved 0b11 bit pairs. */
export function unpackState48(packed: BigUint64Array): AutomatonState {
  const cellCount = packed.length
  const state = new Int8Array(cellCount * SLOTS_PER_CELL)

  for (let c = 0; c < cellCount; c++) {
    const word = packed[c] ?? 0n
    const base = c * SLOTS_PER_CELL

    for (let s = 0; s < SLOTS_PER_CELL; s++) {
      const bits = (word >> BigInt(s * 2)) & 3n

      if (bits === 0n) {state[base + s] = 0}
      else if (bits === 1n) {state[base + s] = 1}
      else if (bits === 2n) {state[base + s] = -1}
      else {
        throw new Error(
          `Corrupt 48-bit packed word: reserved 0b11 at cell ${c} slot ${s}`,
        )
      }
    }
  }

  return state
}

// ---------------------------------------------------------------------------
// Strictly bijective, net-valence-conserving, vacuum-fixing, C-equivariant
// local collision C and exact inverse C^-1
// ---------------------------------------------------------------------------

function buildQuadruples(geom: GeometryGraph): readonly Quad[] {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  if (F === 6 && K === 4) {
    // 3 antipodal facet pairs (0,3), (1,4), (2,5) x 2 channel pairs (0,2), (1,3)
    const quads: Quad[] = []

    for (let p = 0; p < 3; p++) {
      const fA = p
      const fB = p + 3

      quads.push([fA * 4 + 0, fB * 4 + 0, fA * 4 + 2, fB * 4 + 2])
      quads.push([fA * 4 + 1, fB * 4 + 1, fA * 4 + 3, fB * 4 + 3])
    }

    return quads
  }

  if (F === 12 && K === 2) {
    // 6 antipodal facet pairs (2p, 2p+1) x 2 concentric channels
    const quads: Quad[] = []

    for (let p = 0; p < 6; p++) {
      const fA = p * 2
      const fB = p * 2 + 1

      quads.push([fA * 2 + 0, fB * 2 + 0, fA * 2 + 1, fB * 2 + 1])
    }

    return quads
  }

  if (F === 8 && K === 3) {
    // 4 antipodal pairs grouped into 2 orthogonal pairs x 3 concentric layers
    const quads: Quad[] = []

    for (let k = 0; k < 3; k++) {
      quads.push([0 * 3 + k, 1 * 3 + k, 2 * 3 + k, 3 * 3 + k])
      quads.push([4 * 3 + k, 5 * 3 + k, 6 * 3 + k, 7 * 3 + k])
    }

    return quads
  }

  // F === 24 && K === 1: 6 orthogonal quadruples (4q, 4q+1, 4q+2, 4q+3)
  const quads: Quad[] = []

  for (let q = 0; q < 6; q++) {
    quads.push([q * 4 + 0, q * 4 + 1, q * 4 + 2, q * 4 + 3])
  }

  return quads
}

function scatterQuadForward(
  a: number,
  b: number,
  c: number,
  d: number,
): readonly [number, number, number, number] {
  const abBalanced = a !== 0 && a === -b
  const cdBalanced = c !== 0 && c === -d
  const abSame = a !== 0 && a === b
  const cdSame = c !== 0 && c === d
  const abZero = a === 0 && b === 0
  const cdZero = c === 0 && d === 0

  if ((abBalanced && cdZero) || (abZero && cdBalanced)) {
    return [c, d, a, b]
  }

  if ((abSame && cdZero) || (abZero && cdSame)) {
    return [c, d, a, b]
  }

  if (abBalanced && cdBalanced) {
    return [c, d, b, a]
  }

  return [a, b, c, d]
}

function scatterQuadInverse(
  y0: number,
  y1: number,
  y2: number,
  y3: number,
): readonly [number, number, number, number] {
  const p0Balanced = y0 !== 0 && y0 === -y1
  const p1Balanced = y2 !== 0 && y2 === -y3
  const p0Same = y0 !== 0 && y0 === y1
  const p1Same = y2 !== 0 && y2 === y3
  const p0Zero = y0 === 0 && y1 === 0
  const p1Zero = y2 === 0 && y3 === 0

  if ((p0Balanced && p1Zero) || (p0Zero && p1Balanced)) {
    return [y2, y3, y0, y1]
  }

  if ((p0Same && p1Zero) || (p0Zero && p1Same)) {
    return [y2, y3, y0, y1]
  }

  if (p0Balanced && p1Balanced) {
    return [y3, y2, y0, y1]
  }

  return [y0, y1, y2, y3]
}

function applyLocalShift(
  geom: GeometryGraph,
  src: AutomatonState,
  dst: AutomatonState,
  cellBase: number,
  direction: 1 | -1,
): void {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  if (K > 1) {
    const delta = direction === 1 ? 1 : K - 1

    for (let f = 0; f < F; f++) {
      const fBase = cellBase + f * K

      for (let k = 0; k < K; k++) {
        const targetK = (k + delta) % K

        dst[fBase + targetK] = src[fBase + k] ?? 0
      }
    }

    return
  }

  // K === 1 (F === 24): symmetry-preserving antipodal-pair shift inside each 8-slot block
  const delta = direction === 1 ? 2 : 6

  for (let f = 0; f < SLOTS_PER_CELL; f++) {
    const blockBase = f & ~7
    const target = blockBase | ((f + delta) & 7)

    dst[cellBase + target] = src[cellBase + f] ?? 0
  }
}

/** Local reversible collision operator C (bijective, conserving, vacuum-fixing, C-equivariant). */
export function applyCollision(
  geom: GeometryGraph,
  state: AutomatonState,
): AutomatonState {
  const quads = buildQuadruples(geom)
  const shifted = new Int8Array(state.length)
  const out = new Int8Array(state.length)

  for (let c = 0; c < geom.cellCount; c++) {
    const base = c * SLOTS_PER_CELL

    applyLocalShift(geom, state, shifted, base, 1)

    for (const [i0, i1, i2, i3] of quads) {
      const [r0, r1, r2, r3] = scatterQuadForward(
        shifted[base + i0] ?? 0,
        shifted[base + i1] ?? 0,
        shifted[base + i2] ?? 0,
        shifted[base + i3] ?? 0,
      )

      out[base + i0] = r0
      out[base + i1] = r1
      out[base + i2] = r2
      out[base + i3] = r3
    }
  }

  return out
}

/** Exact inverse collision operator C^-1 satisfying C^-1(C(S)) === S. */
export function applyInverseCollision(
  geom: GeometryGraph,
  state: AutomatonState,
): AutomatonState {
  const quads = buildQuadruples(geom)
  const unScattered = new Int8Array(state.length)
  const out = new Int8Array(state.length)

  for (let c = 0; c < geom.cellCount; c++) {
    const base = c * SLOTS_PER_CELL

    for (const [i0, i1, i2, i3] of quads) {
      const [r0, r1, r2, r3] = scatterQuadInverse(
        state[base + i0] ?? 0,
        state[base + i1] ?? 0,
        state[base + i2] ?? 0,
        state[base + i3] ?? 0,
      )

      unScattered[base + i0] = r0
      unScattered[base + i1] = r1
      unScattered[base + i2] = r2
      unScattered[base + i3] = r3
    }

    applyLocalShift(geom, unScattered, out, base, -1)
  }

  return out
}

// ---------------------------------------------------------------------------
// Propagation operator P and exact inverse P^-1 (parallel & radial modes)
// ---------------------------------------------------------------------------

export function applyPropagation(
  geom: GeometryGraph,
  state: AutomatonState,
  mode: PropagationMode = 'parallel',
): AutomatonState {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor
  const out = new Int8Array(state.length)

  if (mode === 'parallel' || K === 1) {
    for (let c = 0; c < geom.cellCount; c++) {
      for (let f = 0; f < F; f++) {
        const nb = geom.neighbor(c, f)

        if (nb >= 0) {
          const rf = geom.reciprocalFacet(c, f)

          for (let k = 0; k < K; k++) {
            const rk = geom.reciprocalChannel(c, f, k)

            out[slotIndex(geom, c, f, k)] =
              state[slotIndex(geom, nb, rf, rk)] ?? 0
          }
        } else {
          for (let k = 0; k < K; k++) {
            const idx = slotIndex(geom, c, f, k)

            out[idx] = state[idx] ?? 0
          }
        }
      }
    }

    return out
  }

  // Radial concentric propagation: layers shift outward 0 -> 1 -> ... -> K-1
  // and cross the shared facet from neighbor's outermost layer K-1 into local layer 0.
  for (let c = 0; c < geom.cellCount; c++) {
    for (let f = 0; f < F; f++) {
      for (let k = 1; k < K; k++) {
        out[slotIndex(geom, c, f, k)] = state[slotIndex(geom, c, f, k - 1)] ?? 0
      }

      const nb = geom.neighbor(c, f)

      if (nb >= 0) {
        const rf = geom.reciprocalFacet(c, f)

        out[slotIndex(geom, c, f, 0)] =
          state[slotIndex(geom, nb, rf, K - 1)] ?? 0
      } else {
        out[slotIndex(geom, c, f, 0)] = state[slotIndex(geom, c, f, K - 1)] ?? 0
      }
    }
  }

  return out
}

export function applyInversePropagation(
  geom: GeometryGraph,
  state: AutomatonState,
  mode: PropagationMode = 'parallel',
): AutomatonState {
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  // Parallel propagation is an exact involution (P^-1 === P)
  if (mode === 'parallel' || K === 1) {
    return applyPropagation(geom, state, 'parallel')
  }

  // Exact inverse of radial concentric propagation: layers shift inward
  // K-1 -> K-2 -> ... -> 0, and neighbor's innermost layer 0 returns to local layer K-1.
  const out = new Int8Array(state.length)

  for (let c = 0; c < geom.cellCount; c++) {
    for (let f = 0; f < F; f++) {
      for (let k = 0; k < K - 1; k++) {
        out[slotIndex(geom, c, f, k)] = state[slotIndex(geom, c, f, k + 1)] ?? 0
      }

      const nb = geom.neighbor(c, f)

      if (nb >= 0) {
        const rf = geom.reciprocalFacet(c, f)

        out[slotIndex(geom, c, f, K - 1)] =
          state[slotIndex(geom, nb, rf, 0)] ?? 0
      } else {
        out[slotIndex(geom, c, f, K - 1)] = state[slotIndex(geom, c, f, 0)] ?? 0
      }
    }
  }

  return out
}

/** Single forward automaton tick U = P o C. */
export function stepForward(
  geom: GeometryGraph,
  state: AutomatonState,
  options?: AutomatonOptions,
): AutomatonState {
  const mode = options?.propagationMode ?? 'parallel'
  const collided = applyCollision(geom, state)

  return applyPropagation(geom, collided, mode)
}

/** Exact single inverse automaton tick U^-1 = C^-1 o P^-1. */
export function stepBackward(
  geom: GeometryGraph,
  state: AutomatonState,
  options?: AutomatonOptions,
): AutomatonState {
  const mode = options?.propagationMode ?? 'parallel'
  const unPropagated = applyInversePropagation(geom, state, mode)

  return applyInverseCollision(geom, unPropagated)
}

/** Evolves `steps` forward ticks via U^steps. */
export function evolveForward(
  geom: GeometryGraph,
  initial: AutomatonState,
  steps: number,
  options?: AutomatonOptions,
): AutomatonState {
  let cur: AutomatonState = new Int8Array(initial)

  for (let t = 0; t < steps; t++) {
    cur = stepForward(geom, cur, options)
  }

  return cur
}

/** Evolves `steps` backward ticks via U^-steps. */
export function evolveBackward(
  geom: GeometryGraph,
  initial: AutomatonState,
  steps: number,
  options?: AutomatonOptions,
): AutomatonState {
  let cur: AutomatonState = new Int8Array(initial)

  for (let t = 0; t < steps; t++) {
    cur = stepBackward(geom, cur, options)
  }

  return cur
}

/**
 * Computes derived macroscopic observables per cell:
 *   Q_c = Sigma_i s_i              (net valence)
 *   A_c = Sigma_i |s_i|            (activity)
 *   F_c = Sigma_{f,k} s_{c,f,k} n_f (directional moment in R^d)
 */
export function computeObservables(
  geom: GeometryGraph,
  state: AutomatonState,
): MacroscopicObservables {
  const cellCount = geom.cellCount
  const dim = geom.dimension
  const F = geom.neighborCount
  const K = geom.channelsPerNeighbor

  const netValence = new Int32Array(cellCount)
  const activity = new Uint8Array(cellCount)
  const directionalMoment = new Float64Array(cellCount * dim)

  let totalNetValence = 0
  let totalActivity = 0

  for (let c = 0; c < cellCount; c++) {
    let q = 0
    let a = 0

    const mBase = c * dim

    for (let f = 0; f < F; f++) {
      let facetSum = 0

      const base = c * SLOTS_PER_CELL + f * K

      for (let k = 0; k < K; k++) {
        const s = state[base + k] ?? 0

        q += s
        a += Math.abs(s)
        facetSum += s
      }

      if (facetSum !== 0) {
        const dir = geom.facetDirections[f]

        if (dir !== undefined) {
          for (let d = 0; d < dim; d++) {
            directionalMoment[mBase + d] =
              (directionalMoment[mBase + d] ?? 0) + facetSum * (dir[d] ?? 0)
          }
        }
      }
    }

    netValence[c] = q
    activity[c] = a
    totalNetValence += q
    totalActivity += a
  }

  return {
    cellCount,
    dimension: dim,
    netValence,
    activity,
    directionalMoment,
    totalNetValence,
    totalActivity,
  }
}
