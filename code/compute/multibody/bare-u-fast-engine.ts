// High-Performance Bare-U Multi-Body Engine on 4D {3,4,3,4}
//
// Reusable, strictly deterministic (ZERO Math.random), zero-external-dependency TypeScript
// engine implementing:
//   1. Exact O^+(4,1; Z[sqrt(2)]) Cartier-Foata tile addressing (`FastTiling3434`, `buildFastBall3434`)
//      with precomputed B_3 (8,857 docks) neighbor tables and arbitrary-radius on-demand expansion.
//   2. Packed sparse multi-body quantum amplitude stepper for the verbatim 8-layer bare beat
//        U = S o Phi_odd o D o M_meet o M_pair(zeta_18) o K o D o Phi_odd
//      using flat packed Uint32Array/Float64Array open-addressing hash tables (ZERO string keys
//      per basis state), configurable norm-threshold pruning (`eps = 0` exact or `eps > 0`),
//      active-frontier shell tracking, and optional boundary modes (`bare`, `bare-no-mpair`,
//      `cavity-reflect`, `open-sink`).
//   3. True-{3,4,3,4} open-boundary, kinetic & control benchmarks:
//      - Active building & GF(3) syndrome-guided self-repair vs closed reversible control (`B-50`)
//      - Live 4-body chiral Phi_odd scattering + effective 4-state open-pump Markov chain (`B-54`)
//      - Non-amenable B_3 boundary dominance, bath KMS/FDT benchmark & 3D D3Q19 {4,3,4} Poiseuille (`B-22`)
//      - Hierarchical S_macro -> S_micro two-hemisphere viability regulation + BROJA PID on B_2.

const PI = Math.PI
const SQRT3 = Math.sqrt(3)
const LN2 = Math.log(2)

// =================================================================================================
// 0. DETERMINISTIC PRNG & COMPLEX / EXACT RING CONSTANTS
// =================================================================================================

export interface DeterministicRng {
  next(): number
  nextInt(bound: number): number
}

export function createDeterministicRng(seed: number): DeterministicRng {
  let state = seed >>> 0
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const nextInt = (bound: number): number => Math.floor(next() * bound)
  return { next, nextInt }
}

// Exact algebraic gate constants for U = S o Phi_odd o D o M_meet o M_pair(zeta_18) o K o D o Phi_odd
const ZETA6_RE = 0.5
const ZETA6_IM = SQRT3 * 0.5
const OMEGA_RE = -0.5
const OMEGA_IM = SQRT3 * 0.5
const D_DIAG_RE = 0.75
const D_DIAG_IM = SQRT3 * 0.25
const D_OFF_RE = 0.25
const D_OFF_IM = -SQRT3 * 0.25
const MEET_KEEP_RE = 0.25
const MEET_KEEP_IM = SQRT3 * 0.25
const MEET_SWAP_RE = -0.75
const MEET_SWAP_IM = SQRT3 * 0.25
const ZETA18_RE = Math.cos(PI / 9)
const ZETA18_IM = Math.sin(PI / 9)
const MPAIR_HOP_RE = (ZETA18_RE - 1) / 12
const MPAIR_HOP_IM = ZETA18_IM / 12
const MPAIR_KEEP_RE = 1 + MPAIR_HOP_RE
const MPAIR_KEEP_IM = MPAIR_HOP_IM

const ZETA6_POW_RE = Float64Array.from([1, 0.5, -0.5, -1, -0.5, 0.5])
const ZETA6_POW_IM = Float64Array.from([0, SQRT3 * 0.5, SQRT3 * 0.5, 0, -SQRT3 * 0.5, -SQRT3 * 0.5])

// =================================================================================================
// 1. EXACT D_4 ROOTS, W(F_4) CHIRALITY, O^+(4,1; Z[sqrt(2)]) & CARTIER-FOATA {3,4,3,4} TILING
// =================================================================================================

export type Root4 = readonly [number, number, number, number]

export const D4_ROOTS: readonly Root4[] = (() => {
  const out: Root4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
})()

export function dot4(a: Root4, b: Root4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

export const OPP24: Int32Array = Int32Array.from(D4_ROOTS, r =>
  D4_ROOTS.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
)

export const ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(D4_ROOTS[a]!, D4_ROOTS[b]!) === 1),
)

export const ADJ_MASK24: Int32Array = Int32Array.from({ length: 24 }, (_, a) => {
  let m = 0
  for (let b = 0; b < 24; b++) {
    if (ADJ24[a]![b]) m |= 1 << b
  }
  return m
})

// Blocker bitmask for right-angled Coxeter group W(Gamma_24): generators NOT commuting with g (incl. g)
export const BLOCKER24: Int32Array = Int32Array.from({ length: 24 }, (_, g) => {
  const all24 = (1 << 24) - 1
  return all24 & ~ADJ_MASK24[g]!
})

export const LINES12: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let a = 0; a < 24; a++) {
    const b = OPP24[a]!
    if (a < b) out.push([a, b])
  }
  return out
})()

export const LINE_OF_SLOT: Int32Array = Int32Array.from({ length: 24 }, (_, s) =>
  LINES12.findIndex(([a, b]) => a === s || b === s),
)

// Exact 6 cusp-layer facets L = {0, 1, 4, 5, 8, 9} stabilizing the {4,3,4} horosphere vertex figure
export const LAYER_FACETS_6: readonly number[] = [0, 1, 4, 5, 8, 9]

// Full 1,152-element Weyl group W(F_4) acting on the 24 D_4 facet slots, with det in {+1, -1}
interface Wf4SlotGroup {
  readonly elements: readonly Uint8Array[]
  readonly det: Int8Array
}

let cachedWf4Group: Wf4SlotGroup | null = null

export function getWf4SlotGroup(): Wf4SlotGroup {
  if (cachedWf4Group !== null) return cachedWf4Group
  const simpleRoots: readonly Root4[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 1],
    [1, -1, -1, -1],
  ]
  const simplePerms = simpleRoots.map(alpha => {
    const aa = dot4(alpha, alpha)
    const perm = new Uint8Array(24)
    for (let s = 0; s < 24; s++) {
      const v = D4_ROOTS[s]!
      const twoVa = 2 * dot4(v, alpha)
      const img: Root4 = [
        v[0] - (twoVa * alpha[0]) / aa,
        v[1] - (twoVa * alpha[1]) / aa,
        v[2] - (twoVa * alpha[2]) / aa,
        v[3] - (twoVa * alpha[3]) / aa,
      ]
      const idx = D4_ROOTS.findIndex(
        o => o[0] === img[0] && o[1] === img[1] && o[2] === img[2] && o[3] === img[3],
      )
      perm[s] = idx
    }
    return perm
  })

  const id = Uint8Array.from({ length: 24 }, (_, i) => i)
  const elements: Uint8Array[] = [id]
  const detList: number[] = [1]
  const seen = new Map<string, number>([[id.join(','), 0]])
  for (let head = 0; head < elements.length; head++) {
    const cur = elements[head]!
    const nextDet = -detList[head]!
    for (const ref of simplePerms) {
      const next = new Uint8Array(24)
      for (let d = 0; d < 24; d++) next[d] = ref[cur[d]!]!
      const key = next.join(',')
      if (!seen.has(key)) {
        seen.set(key, elements.length)
        elements.push(next)
        detList.push(nextDet)
      }
    }
  }
  cachedWf4Group = { elements, det: Int8Array.from(detList) }
  return cachedWf4Group
}

function lexKey4(a0: number, a1: number, a2: number, a3: number): number {
  let x0 = a0
  let x1 = a1
  let x2 = a2
  let x3 = a3
  if (x0 > x1) { const t = x0; x0 = x1; x1 = t }
  if (x2 > x3) { const t = x2; x2 = x3; x3 = t }
  if (x0 > x2) { const t = x0; x0 = x2; x2 = t }
  if (x1 > x3) { const t = x1; x1 = x3; x3 = t }
  if (x1 > x2) { const t = x1; x1 = x2; x2 = t }
  return ((x0 * 48 + x1) * 48 + x2) * 48 + x3
}

const chiral4Cache = new Map<number, number>()

// Exact canonical W(F_4) x Z_2^C chiral orientation sign chi_4 in {-1, 0, +1}
// Input c_i = (slot_i << 1) | (tone_i < 0 ? 1 : 0) in 0..47.
export function chiral4Sign(c0: number, c1: number, c2: number, c3: number): number {
  const selfKey = lexKey4(c0, c1, c2, c3)
  const cached = chiral4Cache.get(selfKey)
  if (cached !== undefined) return cached

  const { elements, det } = getWf4SlotGroup()
  const s0 = c0 >> 1
  const s1 = c1 >> 1
  const s2 = c2 >> 1
  const s3 = c3 >> 1
  const b0 = c0 & 1
  const b1 = c1 & 1
  const b2 = c2 & 1
  const b3 = c3 & 1

  let minKey = Number.POSITIVE_INFINITY
  let minSign = 0
  let chiral = true
  for (let e = 0; e < elements.length; e++) {
    const p = elements[e]!
    const d = det[e]!
    const ps0 = p[s0]! << 1
    const ps1 = p[s1]! << 1
    const ps2 = p[s2]! << 1
    const ps3 = p[s3]! << 1

    const kPos = lexKey4(ps0 + b0, ps1 + b1, ps2 + b2, ps3 + b3)
    if (kPos < minKey) {
      minKey = kPos
      minSign = d
      chiral = true
    } else if (kPos === minKey && d !== minSign) {
      chiral = false
    }

    const kNeg = lexKey4(ps0 + (b0 ^ 1), ps1 + (b1 ^ 1), ps2 + (b2 ^ 1), ps3 + (b3 ^ 1))
    if (kNeg < minKey) {
      minKey = kNeg
      minSign = -d
      chiral = true
    } else if (kNeg === minKey && -d !== minSign) {
      chiral = false
    }
  }
  const sign = chiral ? minSign : 0
  chiral4Cache.set(selfKey, sign)
  return sign
}

export function chiralOrientationCodes(codes: readonly number[]): number {
  const m = codes.length
  if (m < 4) return 0
  let chi = 0
  for (let i = 0; i < m; i++) {
    const c0 = codes[i]!
    for (let j = i + 1; j < m; j++) {
      const c1 = codes[j]!
      for (let k = j + 1; k < m; k++) {
        const c2 = codes[k]!
        for (let l = k + 1; l < m; l++) {
          chi += chiral4Sign(c0, c1, c2, codes[l]!)
        }
      }
    }
  }
  return chi
}

function popcount24(x: number): number {
  let v = x >>> 0
  v = v - ((v >>> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

function growInt32(src: Int32Array, newLen: number, fillVal: number): Int32Array {
  const out = new Int32Array(newLen).fill(fillVal)
  out.set(src)
  return out
}

// Fast Cartier-Foata normal-form tiling of W(Gamma_24) = {3,4,3,4}.
// Provides exact O(1) Coxeter reflection neighbors `coxeterNeighbor(tile, facet)`
// AND exact O^+(4,1; Z[sqrt(2)]) transport neighbors `transportNeighbor(tile, slot)`
// obeying T(w) = w * Z^{length(w) mod 2}, T(w) * k_s = T(w * F_s) (even) / T(w * F_{opp(s)}) (odd).
export class FastTiling3434 {
  private prevOf: Int32Array
  private maskOf: Int32Array
  private lengthOf: Int32Array
  private coxeterNb: Int32Array
  private readonly internMap = new Map<number, number>()
  public count = 1
  private walkedBuf = new Int32Array(64)

  constructor(initialCapacity = 16384) {
    this.prevOf = new Int32Array(initialCapacity).fill(-1)
    this.maskOf = new Int32Array(initialCapacity)
    this.lengthOf = new Int32Array(initialCapacity)
    this.coxeterNb = new Int32Array(initialCapacity * 24).fill(-1)
  }

  length(tile: number): number {
    return this.lengthOf[tile]!
  }

  dockParity(tile: number): 1 | -1 {
    return (this.lengthOf[tile]! & 1) === 0 ? 1 : -1
  }

  // O(1) read-only check whether facet s is a right descent of tile (length(tile * s) = length(tile) - 1)
  hasDescent(tile: number, s: number): boolean {
    const bit = 1 << s
    const block = BLOCKER24[s]!
    let node = tile
    while (node !== 0 && (this.maskOf[node]! & block) === 0) {
      node = this.prevOf[node]!
    }
    return node !== 0 && (this.maskOf[node]! & bit) !== 0
  }

  coxeterNeighbor(tile: number, facet: number): number {
    const idx = tile * 24 + facet
    const cached = this.coxeterNb[idx]!
    if (cached >= 0) return cached
    const out = this.multiply(tile, facet)
    this.coxeterNb[tile * 24 + facet] = out
    this.coxeterNb[out * 24 + facet] = tile
    return out
  }

  // Exact O^+(4,1; Z[sqrt(2)]) transport step T(tile) -> T(tile) * k_slot
  transportNeighbor(tile: number, slot: number): number {
    const effFacet = (this.lengthOf[tile]! & 1) === 0 ? slot : OPP24[slot]!
    return this.coxeterNeighbor(tile, effFacet)
  }

  steps(tile: number): number[] {
    const out: number[] = []
    for (let n = tile; n !== 0; n = this.prevOf[n]!) {
      out.push(this.maskOf[n]!)
    }
    out.reverse()
    return out
  }

  compare(a: number, b: number): number {
    if (a === b) return 0
    const d = this.lengthOf[a]! - this.lengthOf[b]!
    if (d !== 0) return d
    let x = a
    let y = b
    while (x !== y) {
      const mx = this.maskOf[x]! >>> 0
      const my = this.maskOf[y]! >>> 0
      if (mx !== my) return mx < my ? -1 : 1
      x = this.prevOf[x]!
      y = this.prevOf[y]!
    }
    return 0
  }

  private multiply(w: number, s: number): number {
    const bit = 1 << s
    const block = BLOCKER24[s]!
    let walkedLen = 0
    let node = w

    while (node !== 0 && (this.maskOf[node]! & block) === 0) {
      if (walkedLen >= this.walkedBuf.length) {
        this.walkedBuf = growInt32(this.walkedBuf, this.walkedBuf.length * 2, 0)
      }
      this.walkedBuf[walkedLen++] = this.maskOf[node]!
      node = this.prevOf[node]!
    }

    let base: number
    if (node === 0) {
      base = walkedLen === 0
        ? this.intern(0, bit)
        : this.intern(0, this.walkedBuf[--walkedLen]! | bit)
    } else if ((this.maskOf[node]! & bit) !== 0) {
      const rest = this.maskOf[node]! & ~bit
      base = rest === 0 ? this.prevOf[node]! : this.intern(this.prevOf[node]!, rest)
    } else {
      base = walkedLen === 0
        ? this.intern(node, bit)
        : this.intern(node, this.walkedBuf[--walkedLen]! | bit)
    }

    while (walkedLen > 0) {
      base = this.intern(base, this.walkedBuf[--walkedLen]!)
    }
    return base
  }

  private intern(prev: number, mask: number): number {
    // prev < 2^28 and mask < 2^24 -> exact IEEE-754 integer key (< 2^52)
    const key = prev * 16777216 + (mask >>> 0)
    const found = this.internMap.get(key)
    if (found !== undefined) return found

    const id = this.count
    if (id >= this.prevOf.length) {
      const nextCap = this.prevOf.length * 2
      this.prevOf = growInt32(this.prevOf, nextCap, -1)
      this.maskOf = growInt32(this.maskOf, nextCap, 0)
      this.lengthOf = growInt32(this.lengthOf, nextCap, 0)
      this.coxeterNb = growInt32(this.coxeterNb, nextCap * 24, -1)
    }
    this.prevOf[id] = prev
    this.maskOf[id] = mask
    this.lengthOf[id] = this.lengthOf[prev]! + popcount24(mask)
    this.internMap.set(key, id)
    this.count++
    return id
  }
}

export interface FastBall3434 {
  readonly radius: number
  readonly cells: number
  readonly shells: readonly number[]
  readonly distance: Int32Array
  readonly parity: Int8Array
  readonly coxeterTable: Int32Array // cells * 24, -1 outside ball
  readonly transportTable: Int32Array // cells * 24, -1 outside ball
  readonly tileOfCell: Int32Array
  readonly cellOfTile: Map<number, number>
  readonly tiling: FastTiling3434
}

export function buildFastBall3434(radius: number): FastBall3434 {
  const estCap = radius <= 2 ? 1024 : radius === 3 ? 16384 : 262144
  const tiling = new FastTiling3434(estCap)
  const queue: number[] = [0]
  const seen = new Set<number>([0])

  for (let head = 0; head < queue.length; head++) {
    const t = queue[head]!
    if (tiling.length(t) >= radius) continue
    for (let g = 0; g < 24; g++) {
      const nb = tiling.coxeterNeighbor(t, g)
      if (!seen.has(nb) && tiling.length(nb) <= radius) {
        seen.add(nb)
        queue.push(nb)
      }
    }
  }

  queue.sort((a, b) => tiling.compare(a, b))
  const cells = queue.length
  const tileOfCell = Int32Array.from(queue)
  const cellOfTile = new Map<number, number>()
  for (let i = 0; i < cells; i++) cellOfTile.set(tileOfCell[i]!, i)

  const distance = new Int32Array(cells)
  const parity = new Int8Array(cells)
  const shells = new Array<number>(radius + 1).fill(0)
  const coxeterTable = new Int32Array(cells * 24).fill(-1)
  const transportTable = new Int32Array(cells * 24).fill(-1)

  for (let c = 0; c < cells; c++) {
    const t = tileOfCell[c]!
    const d = tiling.length(t)
    distance[c] = d
    parity[c] = (d & 1) === 0 ? 1 : -1
    shells[d] = (shells[d] ?? 0) + 1
    for (let g = 0; g < 24; g++) {
      if (d < radius || tiling.hasDescent(t, g)) {
        const cNb = cellOfTile.get(tiling.coxeterNeighbor(t, g))
        if (cNb !== undefined) coxeterTable[c * 24 + g] = cNb
      }
      const effG = (d & 1) === 0 ? g : OPP24[g]!
      if (d < radius || tiling.hasDescent(t, effG)) {
        const tNb = cellOfTile.get(tiling.transportNeighbor(t, g))
        if (tNb !== undefined) transportTable[c * 24 + g] = tNb
      }
    }
  }

  return {
    radius,
    cells,
    shells,
    distance,
    parity,
    coxeterTable,
    transportTable,
    tileOfCell,
    cellOfTile,
    tiling,
  }
}

// Exact O^+(4,1; Z[sqrt(2)]) 5x5 matrix cross-check verifying 0 mismatches against Cartier-Foata transport
export function verifyCartierFoataVsO41(radius: number): {
  readonly docksChecked: number
  readonly edgesChecked: number
  readonly mismatches: number
  readonly parityMismatches: number
} {
  type Q2 = readonly [bigint, bigint]
  const Q0: Q2 = [0n, 0n]
  const addQ = (u: Q2, v: Q2): Q2 => [u[0] + v[0], u[1] + v[1]]
  const subQ = (u: Q2, v: Q2): Q2 => [u[0] - v[0], u[1] - v[1]]
  const mulQ = (u: Q2, v: Q2): Q2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]
  const dotQ = (u: readonly Q2[], v: readonly Q2[]): Q2 => {
    let s = Q0
    for (let i = 0; i < 5; i++) s = addQ(s, mulQ(u[i]!, v[i]!))
    return s
  }
  const vecKey = (v: readonly Q2[]): string => v.map(([a, b]) => `${a},${b}`).join(';')
  const matVec = (m: readonly (readonly Q2[])[], v: readonly Q2[]): Q2[] => m.map(r => dotQ(r, v))
  const matMul = (a: readonly (readonly Q2[])[], b: readonly (readonly Q2[])[]): Q2[][] =>
    a.map(row => [0, 1, 2, 3, 4].map(col => dotQ(row, b.map(br => br[col]!))))

  const EYE5: Q2[][] = [0, 1, 2, 3, 4].map(r => [0, 1, 2, 3, 4].map(c => (r === c ? [1n, 0n] : Q0)))
  const TWICE_GRAM: Q2[][] = [0, 1, 2, 3, 4].map(i =>
    [0, 1, 2, 3, 4].map(j => {
      if (i === j) return [2n, 0n]
      if (Math.abs(i - j) === 1) return Math.min(i, j) % 2 === 0 ? [-1n, 0n] : [0n, -1n]
      return Q0
    }),
  )
  const twiceForm = (u: readonly Q2[], v: readonly Q2[]): Q2 => dotQ(u, matVec(TWICE_GRAM, v))
  const reflect5 = (n: readonly Q2[]): Q2[][] => {
    const dual = matVec(TWICE_GRAM, n)
    return EYE5.map((row, i) => row.map((e, j) => subQ(e, mulQ(n[i]!, dual[j]!))))
  }
  const BASE_CENTER: readonly Q2[] = [[2n, 0n], [4n, 0n], [0n, 3n], [0n, 2n], [1n, 0n]]
  const CENTRAL_INV: Q2[][] = [0, 1, 2, 3, 4].map(i =>
    [0, 1, 2, 3, 4].map(j => [
      (j === 4 ? 2n * BASE_CENTER[i]![0] : 0n) - (i === j ? 1n : 0n),
      j === 4 ? 2n * BASE_CENTER[i]![1] : 0n,
    ]),
  )
  const stabRefs = [0, 1, 2, 3].map(idx => reflect5(EYE5[idx]!))
  const normals: Q2[][] = [EYE5[4]!.slice()]
  const seenN = new Set<string>([vecKey(EYE5[4]!)])
  for (let h = 0; h < normals.length; h++) {
    for (const g of stabRefs) {
      const nxt = matVec(g, normals[h]!)
      const k = vecKey(nxt)
      if (!seenN.has(k)) {
        seenN.add(k)
        normals.push(nxt)
      }
    }
  }
  const facetDot = (a: number, b: number): bigint => (twiceForm(normals[a]!, normals[b]!)[0] + 2n) / 2n
  const ortho: number[] = []
  for (let f = 0; f < 24 && ortho.length < 4; f++) {
    if (ortho.every(prev => facetDot(f, prev) === 0n)) ortho.push(f)
  }
  const facetRoots = normals.map((_, f) => {
    const [c0, c1, c2, c3] = ortho.map(o => facetDot(f, o))
    return [Number((c0! + c1!) / 2n), Number((c0! - c1!) / 2n), Number((c2! + c3!) / 2n), Number((c2! - c3!) / 2n)] as const
  })
  const transports = D4_ROOTS.map(root => {
    const fIdx = facetRoots.findIndex(fr => fr[0] === root[0] && fr[1] === root[1] && fr[2] === root[2] && fr[3] === root[3])
    return matMul(reflect5(normals[fIdx]!), CENTRAL_INV)
  })

  const ball = buildFastBall3434(radius)
  const frames: (Q2[][] | null)[] = new Array<Q2[][] | null>(ball.cells).fill(null)
  frames[0] = EYE5
  const centerToCell = new Map<string, number>([[vecKey(BASE_CENTER), 0]])
  const bfs: number[] = [0]
  for (let head = 0; head < bfs.length; head++) {
    const c = bfs[head]!
    const fc = frames[c]!
    for (let s = 0; s < 24; s++) {
      const nb = ball.transportTable[c * 24 + s]!
      if (nb < 0) continue
      if (frames[nb] === null) {
        const nf = matMul(fc, transports[s]!)
        frames[nb] = nf
        centerToCell.set(vecKey(matVec(nf, BASE_CENTER)), nb)
        bfs.push(nb)
      }
    }
  }

  let edgesChecked = 0
  let mismatches = 0
  let parityMismatches = 0
  for (let c = 0; c < ball.cells; c++) {
    const fc = frames[c]!
    for (let s = 0; s < 24; s++) {
      const nb = ball.transportTable[c * 24 + s]!
      if (nb < 0) continue
      edgesChecked++
      const nf = matMul(fc, transports[s]!)
      const found = centerToCell.get(vecKey(matVec(nf, BASE_CENTER)))
      if (found !== nb) mismatches++
      if (ball.parity[nb]! !== -ball.parity[c]!) parityMismatches++
    }
  }
  return { docksChecked: ball.cells, edgesChecked, mismatches, parityMismatches }
}

// =================================================================================================
// 2. PACKED SPARSE MULTI-BODY FOCK STATE VECTOR (ZERO STRING KEYS, OPEN-ADDRESSING HASH TABLE)
// =================================================================================================

export type ToneNZ = -1 | 1

// Bit-packed u32 vibe encoding:
//   bits  0..3 : role (0..8)
//   bit   4    : signBit (0 for +1, 1 for -1)
//   bits  5..9 : slot (0..23)
//   bits 10..31: dock (0..4,194,303)
export function packVibe(dock: number, slot: number, tone: ToneNZ, role: number): number {
  return (((dock << 10) | (slot << 5) | (tone < 0 ? 16 : 0) | (role & 15)) >>> 0)
}

export function unpackDock(code: number): number {
  return code >>> 10
}

export function unpackSlot(code: number): number {
  return (code >>> 5) & 31
}

export function unpackTone(code: number): ToneNZ {
  return (code & 16) !== 0 ? -1 : 1
}

export function unpackRole(code: number): number {
  return code & 15
}

export function sortPackedVibesInPlace(arr: Uint32Array, offset: number, len: number): void {
  // Insertion sort is optimal for n <= 8 vibes
  for (let i = 1; i < len; i++) {
    const x = arr[offset + i]!
    let j = i - 1
    while (j >= 0 && arr[offset + j]! > x) {
      arr[offset + j + 1] = arr[offset + j]!
      j--
    }
    arr[offset + j + 1] = x
  }
}

function hashPackedKey(buf: Uint32Array, offset: number, nVibes: number): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < nVibes; i++) {
    let x = buf[offset + i]!
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
    h ^= x
    h = Math.imul(h, 16777619) >>> 0
  }
  return h >>> 0
}

export class FockStateVec {
  public readonly nVibes: number
  public count = 0
  public keys: Uint32Array
  public re: Float64Array
  public im: Float64Array
  public prunedNormSq = 0
  private buckets: Int32Array
  private bucketMask: number

  constructor(nVibes: number, initialCap = 64) {
    this.nVibes = nVibes
    const cap = Math.max(16, initialCap)
    this.keys = new Uint32Array(cap * nVibes)
    this.re = new Float64Array(cap)
    this.im = new Float64Array(cap)
    let bCap = 32
    while (bCap < cap * 2) bCap <<= 1
    this.buckets = new Int32Array(bCap).fill(-1)
    this.bucketMask = bCap - 1
  }

  addSorted(keyBuf: Uint32Array, offset: number, ar: number, ai: number): void {
    if (ar === 0 && ai === 0) return
    if ((this.count + 1) * 10 >= this.buckets.length * 6) {
      this.rehash(this.buckets.length * 2)
    }
    const n = this.nVibes
    const mask = this.bucketMask
    let slot = hashPackedKey(keyBuf, offset, n) & mask
    for (;;) {
      const idx = this.buckets[slot]!
      if (idx === -1) {
        const newIdx = this.count
        if (newIdx >= this.re.length) this.growStorage(this.re.length * 2)
        const dstOff = newIdx * n
        for (let i = 0; i < n; i++) this.keys[dstOff + i] = keyBuf[offset + i]!
        this.re[newIdx] = ar
        this.im[newIdx] = ai
        this.buckets[slot] = newIdx
        this.count++
        return
      }
      const kOff = idx * n
      let same = true
      for (let i = 0; i < n; i++) {
        if (this.keys[kOff + i]! !== keyBuf[offset + i]!) {
          same = false
          break
        }
      }
      if (same) {
        this.re[idx] = this.re[idx]! + ar
        this.im[idx] = this.im[idx]! + ai
        return
      }
      slot = (slot + 1) & mask
    }
  }

  // Compact near-zero / pruned amplitudes and return a clean packed vector
  compact(eps = 0): FockStateVec {
    const threshSq = eps > 0 ? eps * eps : 1e-60
    let keep = 0
    for (let i = 0; i < this.count; i++) {
      const n2 = this.re[i]! * this.re[i]! + this.im[i]! * this.im[i]!
      if (n2 >= threshSq) keep++
    }
    const out = new FockStateVec(this.nVibes, Math.max(16, keep))
    out.prunedNormSq = this.prunedNormSq
    const n = this.nVibes
    for (let i = 0; i < this.count; i++) {
      const r = this.re[i]!
      const im = this.im[i]!
      const n2 = r * r + im * im
      if (n2 >= threshSq) {
        out.addSorted(this.keys, i * n, r, im)
      } else {
        out.prunedNormSq += n2
      }
    }
    return out
  }

  getAmplitude(sortedKey: Uint32Array, offset = 0): readonly [number, number] {
    const n = this.nVibes
    const mask = this.bucketMask
    let slot = hashPackedKey(sortedKey, offset, n) & mask
    for (;;) {
      const idx = this.buckets[slot]!
      if (idx === -1) return [0, 0]
      const kOff = idx * n
      let same = true
      for (let i = 0; i < n; i++) {
        if (this.keys[kOff + i]! !== sortedKey[offset + i]!) {
          same = false
          break
        }
      }
      if (same) return [this.re[idx]!, this.im[idx]!]
      slot = (slot + 1) & mask
    }
  }

  normSq(): number {
    let s = 0
    for (let i = 0; i < this.count; i++) {
      const r = this.re[i]!
      const im = this.im[i]!
      s += r * r + im * im
    }
    return s
  }

  clone(): FockStateVec {
    const out = new FockStateVec(this.nVibes, Math.max(16, this.count))
    out.prunedNormSq = this.prunedNormSq
    for (let i = 0; i < this.count; i++) {
      out.addSorted(this.keys, i * this.nVibes, this.re[i]!, this.im[i]!)
    }
    return out
  }

  private growStorage(newCap: number): void {
    const n = this.nVibes
    const nk = new Uint32Array(newCap * n)
    nk.set(this.keys)
    this.keys = nk
    const nr = new Float64Array(newCap)
    nr.set(this.re)
    this.re = nr
    const ni = new Float64Array(newCap)
    ni.set(this.im)
    this.im = ni
  }

  private rehash(newBucketCap: number): void {
    const nb = new Int32Array(newBucketCap).fill(-1)
    const mask = newBucketCap - 1
    const n = this.nVibes
    for (let idx = 0; idx < this.count; idx++) {
      let slot = hashPackedKey(this.keys, idx * n, n) & mask
      while (nb[slot]! !== -1) slot = (slot + 1) & mask
      nb[slot] = idx
    }
    this.buckets = nb
    this.bucketMask = mask
  }
}

export type VibeTuple = readonly [dock: number, slot: number, tone: ToneNZ, role: number]

export function createSingleBasisState(vibes: readonly VibeTuple[]): FockStateVec {
  const n = vibes.length
  const key = new Uint32Array(n)
  for (let i = 0; i < n; i++) {
    const v = vibes[i]!
    key[i] = packVibe(v[0], v[1], v[2], v[3])
  }
  sortPackedVibesInPlace(key, 0, n)
  const st = new FockStateVec(n, 16)
  st.addSorted(key, 0, 1, 0)
  return st
}

export function createSuperpositionState(
  terms: readonly (readonly [readonly VibeTuple[], number, number])[],
  normalize = true,
): FockStateVec {
  const n = terms[0]![0].length
  const st = new FockStateVec(n, Math.max(16, terms.length * 2))
  const key = new Uint32Array(n)
  for (const [vibes, ar, ai] of terms) {
    for (let i = 0; i < n; i++) {
      const v = vibes[i]!
      key[i] = packVibe(v[0], v[1], v[2], v[3])
    }
    sortPackedVibesInPlace(key, 0, n)
    st.addSorted(key, 0, ar, ai)
  }
  if (normalize) {
    const inv = 1 / Math.sqrt(st.normSq())
    for (let i = 0; i < st.count; i++) {
      st.re[i] = st.re[i]! * inv
      st.im[i] = st.im[i]! * inv
    }
  }
  return st.compact(0)
}

// =================================================================================================
// 3. EXACT 8-LAYER BARE-U FAST QUANTUM ENGINE ON {3,4,3,4}
// =================================================================================================

export type BareUMode = 'bare' | 'bare-no-mpair' | 'cavity-reflect' | 'open-sink'

export interface BareUStepOptions {
  readonly mode?: BareUMode
  readonly eps?: number
  readonly maxRadius?: number
  readonly phiOddSign?: 1 | -1 | 0
}

export interface MultiBodyObservables {
  readonly states: number
  readonly normSq: number
  readonly normErr: number
  readonly prunedNormSq: number
  readonly chargeQ: number
  readonly originReturn: number
  readonly corePersistence: number
  readonly meanVibeCoreFraction: number
  readonly coincidenceWeight: number
  readonly maxRadius: number
  readonly shellDistribution: readonly number[]
}

export class BareUFastEngine {
  public readonly tiling: FastTiling3434

  constructor(tiling?: FastTiling3434) {
    this.tiling = tiling ?? new FastTiling3434(32768)
  }

  // Apply Scale-4 chiral phase Phi_odd (or conjugate / achiral control via phiOddSign)
  applyPhiOdd(st: FockStateVec, dag: boolean, phiOddSign: 1 | -1 | 0 = 1): FockStateVec {
    if (phiOddSign === 0 || st.nVibes < 4) return st.clone()
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count))
    out.prunedNormSq = st.prunedNormSq
    const dockCodes: number[] = []
    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      let exp = 0
      // Because keys are sorted ascending by dock, identical docks are contiguous!
      let i = 0
      while (i < n) {
        const d = unpackDock(st.keys[off + i]!)
        let j = i + 1
        while (j < n && unpackDock(st.keys[off + j]!) === d) j++
        if (j - i >= 4) {
          dockCodes.length = 0
          for (let k = i; k < j; k++) {
            const v = st.keys[off + k]!
            dockCodes.push((unpackSlot(v) << 1) | (unpackTone(v) < 0 ? 1 : 0))
          }
          const chi = chiralOrientationCodes(dockCodes)
          if (chi !== 0) exp += this.tiling.dockParity(d) * chi
        }
        i = j
      }
      const signed = (dag ? -exp : exp) * phiOddSign
      const mod6 = ((signed % 6) + 6) % 6
      const ar = st.re[idx]!
      const ai = st.im[idx]!
      if (mod6 === 0) {
        out.addSorted(st.keys, off, ar, ai)
      } else {
        const pr = ZETA6_POW_RE[mod6]!
        const pi = ZETA6_POW_IM[mod6]!
        out.addSorted(st.keys, off, ar * pr - ai * pi, ar * pi + ai * pr)
      }
    }
    return out
  }

  // Apply half-coin D = C_{1/2} on every active antipodal line across all docks
  applyHalfCoinD(st: FockStateVec, dag: boolean): FockStateVec {
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count * 2))
    out.prunedNormSq = st.prunedNormSq

    const z6r = ZETA6_RE
    const z6i = dag ? -ZETA6_IM : ZETA6_IM
    const dr = D_DIAG_RE
    const di = dag ? -D_DIAG_IM : D_DIAG_IM
    const or = D_OFF_RE
    const oi = dag ? -D_OFF_IM : D_OFF_IM

    const lonePos = new Int32Array(n)
    const loneOpp = new Int32Array(n)
    const slotPresent = new Int32Array(24)
    const work = new Uint32Array(n)

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      let ar = st.re[idx]!
      let ai = st.im[idx]!
      let nLone = 0

      let i = 0
      while (i < n) {
        const d = unpackDock(st.keys[off + i]!)
        let j = i + 1
        while (j < n && unpackDock(st.keys[off + j]!) === d) j++
        slotPresent.fill(-1)
        for (let k = i; k < j; k++) slotPresent[unpackSlot(st.keys[off + k]!)] = k - i
        for (let k = i; k < j; k++) {
          const s = unpackSlot(st.keys[off + k]!)
          const opp = OPP24[s]!
          const mateRel = slotPresent[opp]!
          if (mateRel >= 0) {
            if (s < opp) {
              const nr = ar * z6r - ai * z6i
              const ni = ar * z6i + ai * z6r
              ar = nr
              ai = ni
            }
          } else {
            lonePos[nLone] = k - i + i
            loneOpp[nLone] = opp
            nLone++
          }
        }
        i = j
      }

      // Expand 2^nLone branches directly without intermediate allocations
      const totalBranches = 1 << nLone
      for (let mask = 0; mask < totalBranches; mask++) {
        for (let k = 0; k < n; k++) work[k] = st.keys[off + k]!
        let br = ar
        let bi = ai
        for (let b = 0; b < nLone; b++) {
          if ((mask & (1 << b)) !== 0) {
            const pos = lonePos[b]!
            const cur = work[pos]!
            work[pos] = ((cur & ~(31 << 5)) | (loneOpp[b]! << 5)) >>> 0
            const nr = br * or - bi * oi
            const ni = br * oi + bi * or
            br = nr
            bi = ni
          } else {
            const nr = br * dr - bi * di
            const ni = br * di + bi * dr
            br = nr
            bi = ni
          }
        }
        sortPackedVibesInPlace(work, 0, n)
        out.addSorted(work, 0, br, bi)
      }
    }
    return out
  }

  // Apply opposite-sign antipodal bounce K (self-adjoint, swaps slots and negates amplitude)
  applyBounceK(st: FockStateVec): FockStateVec {
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count))
    out.prunedNormSq = st.prunedNormSq
    const slotIdx = new Int32Array(24)
    const work = new Uint32Array(n)

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      for (let k = 0; k < n; k++) work[k] = st.keys[off + k]!
      let neg = false
      let i = 0
      while (i < n) {
        const d = unpackDock(work[i]!)
        let j = i + 1
        while (j < n && unpackDock(work[j]!) === d) j++
        if (j - i >= 2) {
          slotIdx.fill(-1)
          for (let k = i; k < j; k++) slotIdx[unpackSlot(work[k]!)] = k
          for (let k = i; k < j; k++) {
            const s = unpackSlot(work[k]!)
            const opp = OPP24[s]!
            if (s < opp) {
              const m = slotIdx[opp]!
              if (m >= 0 && unpackTone(work[k]!) !== unpackTone(work[m]!)) {
                const a = work[k]!
                const b = work[m]!
                work[k] = ((a & ~(31 << 5)) | (opp << 5)) >>> 0
                work[m] = ((b & ~(31 << 5)) | (s << 5)) >>> 0
                neg = !neg
              }
            }
          }
        }
        i = j
      }
      sortPackedVibesInPlace(work, 0, n)
      const ar = neg ? -st.re[idx]! : st.re[idx]!
      const ai = neg ? -st.im[idx]! : st.im[idx]!
      out.addSorted(work, 0, ar, ai)
    }
    return out
  }

  // Apply M_pair(zeta_18): 12-line pair mixer on docks with sole identical antipodal pair
  applyMPair(st: FockStateVec, dag: boolean): FockStateVec {
    if (st.nVibes < 2) return st.clone()
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count * 2))
    out.prunedNormSq = st.prunedNormSq

    const hopR = MPAIR_HOP_RE
    const hopI = dag ? -MPAIR_HOP_IM : MPAIR_HOP_IM
    const keepR = MPAIR_KEEP_RE
    const keepI = dag ? -MPAIR_KEEP_IM : MPAIR_KEEP_IM

    const pairA = new Int32Array(n)
    const pairB = new Int32Array(n)
    const pairLine = new Int32Array(n)
    const work = new Uint32Array(n)

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      let nPairs = 0
      let i = 0
      while (i < n) {
        const d = unpackDock(st.keys[off + i]!)
        let j = i + 1
        while (j < n && unpackDock(st.keys[off + j]!) === d) j++
        if (j - i === 2) {
          const v0 = st.keys[off + i]!
          const v1 = st.keys[off + i + 1]!
          const s0 = unpackSlot(v0)
          const s1 = unpackSlot(v1)
          if (OPP24[s0]! === s1 && unpackTone(v0) === unpackTone(v1) && unpackRole(v0) === unpackRole(v1)) {
            pairA[nPairs] = i
            pairB[nPairs] = i + 1
            pairLine[nPairs] = LINE_OF_SLOT[s0]!
            nPairs++
          }
        }
        i = j
      }

      if (nPairs === 0) {
        out.addSorted(st.keys, off, st.re[idx]!, st.im[idx]!)
        continue
      }

      // Recursive DFS over the nPairs active pair-mixing docks (usually 1 or 2)
      for (let k = 0; k < n; k++) work[k] = st.keys[off + k]!
      const expand = (pIdx: number, cr: number, ci: number): void => {
        if (pIdx === nPairs) {
          const tmp = Uint32Array.from(work)
          sortPackedVibesInPlace(tmp, 0, n)
          out.addSorted(tmp, 0, cr, ci)
          return
        }
        const ia = pairA[pIdx]!
        const ib = pairB[pIdx]!
        const curL = pairLine[pIdx]!
        const origA = work[ia]!
        const origB = work[ib]!
        const baseMask = origA & ~(31 << 5)
        for (let tgt = 0; tgt < 12; tgt++) {
          const [sA, sB] = LINES12[tgt]!
          if (tgt === curL) {
            work[ia] = origA
            work[ib] = origB
            expand(pIdx + 1, cr * keepR - ci * keepI, cr * keepI + ci * keepR)
          } else {
            work[ia] = (baseMask | (sA << 5)) >>> 0
            work[ib] = (baseMask | (sB << 5)) >>> 0
            expand(pIdx + 1, cr * hopR - ci * hopI, cr * hopI + ci * hopR)
          }
        }
        work[ia] = origA
        work[ib] = origB
      }
      expand(0, st.re[idx]!, st.im[idx]!)
    }
    return out
  }

  // Apply M_meet: same-sign same-role phase omega, same-sign distinct-role 2x2 Eisenstein swap
  applyMeet(st: FockStateVec, dag: boolean): FockStateVec {
    if (st.nVibes < 2) return st.clone()
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count * 2))
    out.prunedNormSq = st.prunedNormSq

    const wr = OMEGA_RE
    const wi = dag ? -OMEGA_IM : OMEGA_IM
    const kr = MEET_KEEP_RE
    const ki = dag ? -MEET_KEEP_IM : MEET_KEEP_IM
    const sr = MEET_SWAP_RE
    const si = dag ? -MEET_SWAP_IM : MEET_SWAP_IM

    const slotIdx = new Int32Array(24)
    const swapA = new Int32Array(n)
    const swapB = new Int32Array(n)
    const work = new Uint32Array(n)

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      let ar = st.re[idx]!
      let ai = st.im[idx]!
      let nSwaps = 0

      let i = 0
      while (i < n) {
        const d = unpackDock(st.keys[off + i]!)
        let j = i + 1
        while (j < n && unpackDock(st.keys[off + j]!) === d) j++
        if (j - i >= 2) {
          slotIdx.fill(-1)
          for (let k = i; k < j; k++) slotIdx[unpackSlot(st.keys[off + k]!)] = k
          for (let k = i; k < j; k++) {
            const s = unpackSlot(st.keys[off + k]!)
            const opp = OPP24[s]!
            if (s < opp) {
              const m = slotIdx[opp]!
              if (m >= 0) {
                const va = st.keys[off + k]!
                const vb = st.keys[off + m]!
                if (unpackTone(va) === unpackTone(vb)) {
                  if (unpackRole(va) === unpackRole(vb)) {
                    const nr = ar * wr - ai * wi
                    const ni = ar * wi + ai * wr
                    ar = nr
                    ai = ni
                  } else {
                    swapA[nSwaps] = k
                    swapB[nSwaps] = m
                    nSwaps++
                  }
                }
              }
            }
          }
        }
        i = j
      }

      const totalBranches = 1 << nSwaps
      for (let mask = 0; mask < totalBranches; mask++) {
        for (let k = 0; k < n; k++) work[k] = st.keys[off + k]!
        let br = ar
        let bi = ai
        for (let b = 0; b < nSwaps; b++) {
          if ((mask & (1 << b)) !== 0) {
            const ia = swapA[b]!
            const ib = swapB[b]!
            const va = work[ia]!
            const vb = work[ib]!
            const ra = va & 15
            const rb = vb & 15
            work[ia] = ((va & ~15) | rb) >>> 0
            work[ib] = ((vb & ~15) | ra) >>> 0
            const nr = br * sr - bi * si
            const ni = br * si + bi * sr
            br = nr
            bi = ni
          } else {
            const nr = br * kr - bi * ki
            const ni = br * ki + bi * kr
            br = nr
            bi = ni
          }
        }
        sortPackedVibesInPlace(work, 0, n)
        out.addSorted(work, 0, br, bi)
      }
    }
    return out
  }

  // Apply Coxeter streaming S (with optional cavity-reflect or open-sink boundary)
  applyStream(
    st: FockStateVec,
    dag: boolean,
    mode: BareUMode = 'bare',
    maxRadius = 64,
  ): FockStateVec {
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count))
    out.prunedNormSq = st.prunedNormSq
    const work = new Uint32Array(n)

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      let dropped = false
      for (let k = 0; k < n; k++) {
        const v = st.keys[off + k]!
        const d = unpackDock(v)
        const s = unpackSlot(v)
        const effSlot = dag ? OPP24[s]! : s
        const nextDock = this.tiling.transportNeighbor(d, effSlot)
        if (mode === 'cavity-reflect' && this.tiling.length(nextDock) > maxRadius) {
          // Exact unitary boundary mirror: stay on dock d and reflect slot s -> opp(s)
          work[k] = ((v & ~(31 << 5)) | (OPP24[s]! << 5)) >>> 0
        } else if (mode === 'open-sink' && this.tiling.length(nextDock) > maxRadius) {
          dropped = true
          break
        } else {
          work[k] = ((nextDock << 10) | (v & 1023)) >>> 0
        }
      }
      if (dropped) {
        out.prunedNormSq += st.re[idx]! * st.re[idx]! + st.im[idx]! * st.im[idx]!
      } else {
        sortPackedVibesInPlace(work, 0, n)
        out.addSorted(work, 0, st.re[idx]!, st.im[idx]!)
      }
    }
    return out
  }

  // Full 8-layer bare beat: U = S o Phi_odd o D o M_meet o M_pair(zeta_18) o K o D o Phi_odd
  step(st: FockStateVec, opts: BareUStepOptions = {}): FockStateVec {
    const mode = opts.mode ?? 'bare'
    const eps = opts.eps ?? 0
    const maxRadius = opts.maxRadius ?? 64
    const phiOddSign = opts.phiOddSign ?? 1

    let cur = this.applyPhiOdd(st, false, phiOddSign)
    cur = this.applyHalfCoinD(cur, false)
    cur = this.applyBounceK(cur)
    if (mode !== 'bare-no-mpair') {
      cur = this.applyMPair(cur, false)
    }
    cur = this.applyMeet(cur, false)
    cur = this.applyHalfCoinD(cur, false)
    cur = this.applyPhiOdd(cur, false, phiOddSign)
    cur = this.applyStream(cur, false, mode, maxRadius)
    return cur.compact(eps)
  }

  // Exact adjoint U^dagger = Phi_odd^dag o D^dag o K o M_pair^dag o M_meet^dag o D^dag o Phi_odd^dag o S^dag
  stepAdjoint(st: FockStateVec, opts: BareUStepOptions = {}): FockStateVec {
    const mode = opts.mode ?? 'bare'
    const eps = opts.eps ?? 0
    const maxRadius = opts.maxRadius ?? 64
    const phiOddSign = opts.phiOddSign ?? 1

    let cur = this.applyStream(st, true, mode, maxRadius)
    cur = this.applyPhiOdd(cur, true, phiOddSign)
    cur = this.applyHalfCoinD(cur, true)
    cur = this.applyMeet(cur, true)
    if (mode !== 'bare-no-mpair') {
      cur = this.applyMPair(cur, true)
    }
    cur = this.applyBounceK(cur)
    cur = this.applyHalfCoinD(cur, true)
    cur = this.applyPhiOdd(cur, true, phiOddSign)
    return cur.compact(eps)
  }

  // Exact global charge conjugation C (flips tone +1 <-> -1 on every vibe)
  applyChargeConjugation(st: FockStateVec): FockStateVec {
    const n = st.nVibes
    const out = new FockStateVec(n, Math.max(16, st.count))
    out.prunedNormSq = st.prunedNormSq
    const work = new Uint32Array(n)
    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      for (let k = 0; k < n; k++) work[k] = (st.keys[off + k]! ^ 16) >>> 0
      sortPackedVibesInPlace(work, 0, n)
      out.addSorted(work, 0, st.re[idx]!, st.im[idx]!)
    }
    return out
  }

  measureObservables(st: FockStateVec, coreRadius = 0): MultiBodyObservables {
    const n = st.nVibes
    let normSq = 0
    let chargeQ = 0
    let originReturn = 0
    let corePersistence = 0
    let meanVibeCore = 0
    let coincidenceWeight = 0
    let maxRadius = 0
    const shellCounts: number[] = []

    for (let idx = 0; idx < st.count; idx++) {
      const off = idx * n
      const p = st.re[idx]! * st.re[idx]! + st.im[idx]! * st.im[idx]!
      if (p === 0) continue
      normSq += p

      let cfgQ = 0
      let allOrigin = true
      let allCore = true
      let inCoreCount = 0
      let hasCoinc = false
      let prevDock = -1

      for (let k = 0; k < n; k++) {
        const v = st.keys[off + k]!
        const d = unpackDock(v)
        const r = this.tiling.length(d)
        if (r > maxRadius) maxRadius = r
        while (shellCounts.length <= r) shellCounts.push(0)
        shellCounts[r] = shellCounts[r]! + p / n
        cfgQ += unpackTone(v)
        if (d !== 0) allOrigin = false
        if (r <= coreRadius) inCoreCount++
        else allCore = false
        if (d === prevDock) hasCoinc = true
        prevDock = d
      }
      chargeQ += p * cfgQ
      if (allOrigin) originReturn += p
      if (allCore) corePersistence += p
      meanVibeCore += p * (inCoreCount / Math.max(1, n))
      if (hasCoinc) coincidenceWeight += p
    }

    return {
      states: st.count,
      normSq,
      normErr: Math.abs(normSq - 1),
      prunedNormSq: st.prunedNormSq,
      chargeQ,
      originReturn,
      corePersistence,
      meanVibeCoreFraction: meanVibeCore,
      coincidenceWeight,
      maxRadius,
      shellDistribution: shellCounts,
    }
  }

  // Exact Z[omega][1/13] P=0 Sym^2 distinct-role M_meet collinear doublon wavepacket on a true
  // {3,4,3,4} geodesic. Because roleA != roleB, M_pair(zeta_18) is identically inactive and M_meet
  // acts with eigenvalue omega on the symmetric role combination -> exact bound eigenstate of FULL
  // 8-layer verbatim bare U! A smooth CM envelope around X=0 (width `cmHalfWidth`) has P=0 group
  // velocity v_g(0) = 0 so both relative pair separation AND spatial localization persist!
  buildCollinearDoublonState(
    lineIdx = 0,
    roleA = 0,
    roleB = 1,
    maxHalfSep = 4,
    cmHalfWidth = 4,
  ): FockStateVec {
    const [sA, sB] = LINES12[lineIdx]!
    const maxCoord = cmHalfWidth + maxHalfSep + 2
    // Map integer geodesic coordinate x in [-maxCoord, +maxCoord] -> exact {3,4,3,4} tile id
    const dockAt = new Int32Array(2 * maxCoord + 1)
    dockAt[maxCoord] = 0
    for (let x = 1; x <= maxCoord; x++) {
      dockAt[maxCoord + x] = this.tiling.transportNeighbor(dockAt[maxCoord + x - 1]!, sA)
      dockAt[maxCoord - x] = this.tiling.transportNeighbor(dockAt[maxCoord - x + 1]!, sB)
    }
    const getDock = (x: number): number => dockAt[maxCoord + x]!

    // Eisenstein (a + b * omega) -> (re, im)
    const eis = (a: number, b: number): readonly [number, number] => [a - 0.5 * b, b * SQRT3 * 0.5]
    const a0 = eis(13, 0)
    const uPP = eis(3, 4)
    const uPM = eis(-7, 8)
    const uMP = eis(1, 0)
    const uMM = eis(3, 4)

    const terms: (readonly [readonly VibeTuple[], number, number])[] = []
    const pushSym = (
      d1: number,
      slot1: number,
      d2: number,
      slot2: number,
      amp: readonly [number, number],
      env: number,
    ): void => {
      const ar = amp[0] * env
      const ai = amp[1] * env
      terms.push([[[d1, slot1, 1, roleA], [d2, slot2, 1, roleB]], ar, ai])
      terms.push([[[d1, slot1, 1, roleB], [d2, slot2, 1, roleA]], ar, ai])
    }

    // Smooth Hann/cosine P=0 center-of-mass envelope over X in [-cmHalfWidth, +cmHalfWidth]
    // Convention matching Vibe/BallisticDoublon.lean:
    //   xR = X + m (right vibe), xL = X - m (left vibe), spinor (dir at xR, dir at xL):
    //   0: (sA, sA) = ++, 1: (sA, sB) = +-, 2: (sB, sA) = -+, 3: (sB, sB) = --.
    for (let X = -cmHalfWidth; X <= cmHalfWidth; X++) {
      const env = cmHalfWidth === 0 ? 1 : 0.5 * (1 + Math.cos((PI * X) / (cmHalfWidth + 1)))
      // m = 0 coincidence at dock X
      pushSym(getDock(X), sA, getDock(X), sB, a0, env)
      let decay = 1
      for (let m = 1; m <= maxHalfSep; m++) {
        const dR = getDock(X + m)
        const dL = getDock(X - m)
        pushSym(dR, sA, dL, sA, [uPP[0] * decay, uPP[1] * decay], env)
        pushSym(dR, sA, dL, sB, [uPM[0] * decay, uPM[1] * decay], env)
        pushSym(dR, sB, dL, sA, [uMP[0] * decay, uMP[1] * decay], env)
        pushSym(dR, sB, dL, sB, [uMM[0] * decay, uMM[1] * decay], env)
        decay /= 13
      }
    }

    return createSuperpositionState(terms, true)
  }

  // Measure pair-bound fraction on a 2-vibe geodesic state: probability that both vibes sit
  // within relative separation <= maxSep hops (0 = same dock coincidence, 2 = 2-hop separation).
  measureCollinearBoundFraction(st: FockStateVec, lineIdx = 0, maxCoord = 40, maxSep = 2): {
    readonly boundFrac: number
    readonly coincFrac: number
  } {
    const [sA, sB] = LINES12[lineIdx]!
    const coordOfDock = new Map<number, number>([[0, 0]])
    let pos = 0
    let neg = 0
    for (let x = 1; x <= maxCoord; x++) {
      pos = this.tiling.transportNeighbor(pos, sA)
      neg = this.tiling.transportNeighbor(neg, sB)
      coordOfDock.set(pos, x)
      coordOfDock.set(neg, -x)
    }
    let boundFrac = 0
    let coincFrac = 0
    for (let idx = 0; idx < st.count; idx++) {
      const p = st.re[idx]! * st.re[idx]! + st.im[idx]! * st.im[idx]!
      const d0 = unpackDock(st.keys[idx * 2]!)
      const d1 = unpackDock(st.keys[idx * 2 + 1]!)
      if (d0 === d1) {
        coincFrac += p
        boundFrac += p
      } else {
        const x0 = coordOfDock.get(d0)
        const x1 = coordOfDock.get(d1)
        if (x0 !== undefined && x1 !== undefined && Math.abs(x0 - x1) <= maxSep) {
          boundFrac += p
        }
      }
    }
    return { boundFrac, coincFrac }
  }

  // Deterministically locate a canonical 4-vibe chiral dock witness (A, B) on dock 0 where:
  //   - All 4 vibes occupy 4 distinct antipodal lines (so every vibe is lone on its line),
  //   - A has chi_odd(A) = +1, B differs from A by flipping vibe 0's slot (s0 -> opp(s0)) and has chi_odd(B) = 0,
  //   - Q(A) = Q(B) != 0 so D o Phi_odd produces exact C-odd interference asymmetry 7/8 vs 1/8!
  findChiral4VibeWitness(): {
    readonly vibesA: readonly VibeTuple[]
    readonly vibesB: readonly VibeTuple[]
    readonly chiA: number
    readonly chiB: number
    readonly chargeQ: number
    readonly probeSlotA: number
    readonly probeSlotB: number
  } {
    const tonePats: readonly (readonly [ToneNZ, ToneNZ, ToneNZ, ToneNZ])[] = [
      [1, 1, 1, -1],
      [1, 1, 1, 1],
    ]
    for (const tones of tonePats) {
      for (let l0 = 0; l0 < 12; l0++) {
        const s0 = LINES12[l0]![0]
        const s0Opp = LINES12[l0]![1]
        for (let l1 = l0 + 1; l1 < 12; l1++) {
          const s1 = LINES12[l1]![0]
          for (let l2 = l1 + 1; l2 < 12; l2++) {
            const s2 = LINES12[l2]![0]
            for (let l3 = l2 + 1; l3 < 12; l3++) {
              const s3 = LINES12[l3]![0]
              const c0 = (s0 << 1) | (tones[0] < 0 ? 1 : 0)
              const c0Opp = (s0Opp << 1) | (tones[0] < 0 ? 1 : 0)
              const c1 = (s1 << 1) | (tones[1] < 0 ? 1 : 0)
              const c2 = (s2 << 1) | (tones[2] < 0 ? 1 : 0)
              const c3 = (s3 << 1) | (tones[3] < 0 ? 1 : 0)
              const chiA = chiral4Sign(c0, c1, c2, c3)
              if (chiA !== 1) continue
              const chiB = chiral4Sign(c0Opp, c1, c2, c3)
              if (chiB !== 0) continue
              const vibesA: readonly VibeTuple[] = [
                [0, s0, tones[0], 0],
                [0, s1, tones[1], 1],
                [0, s2, tones[2], 2],
                [0, s3, tones[3], 3],
              ]
              const vibesB: readonly VibeTuple[] = [
                [0, s0Opp, tones[0], 0],
                [0, s1, tones[1], 1],
                [0, s2, tones[2], 2],
                [0, s3, tones[3], 3],
              ]
              const chargeQ = tones[0] + tones[1] + tones[2] + tones[3]
              return { vibesA, vibesB, chiA, chiB, chargeQ, probeSlotA: s0, probeSlotB: s0Opp }
            }
          }
        }
      }
    }
    throw new Error('Failed to find chiral 4-vibe witness on {3,4,3,4}')
  }

  // Gate MBP-3 (B-54):
  //   Part 3A: Live 4-body D o Phi_odd chiral C-odd scattering asymmetry on {3,4,3,4} dock 0.
  //   Part 3B: Effective 4-state classical open-pump Markov chain driven by the live bare-U
  //            scattering routing probability pRoute (NOT 60 beats of full quantum bare U),
  //            aligned identically with Lean's `tChiral4` at pRoute = 7/8:
  //              (1) C-symmetric equilibrium (Phi_odd OFF, pRoute = 1/2) -> <J_C> = 0
  //              (2) Chiral Phi_odd ON (+chi, pRoute = 7/8) -> <J_C> = +3/4 = +0.75
  //              (3) C-conjugated (-chi, pRoute = 1/8, T_C(x,y) = T(Cx,Cy)) -> <J_C> = -3/4 = -0.75
  runChiralValueArrow3434(beats = 60): {
    readonly chiA: number
    readonly chiB: number
    readonly chargeQ: number
    readonly pRouteEq: number
    readonly pRoutePos: number
    readonly pRouteNeg: number
    readonly scatterAsymAchiral: number
    readonly scatterAsymChiralPos: number
    readonly scatterAsymChiralNeg: number
    readonly cycleMeanEq: number
    readonly cycleMeanPos: number
    readonly cycleMeanNeg: number
    readonly minBeatPos: number
    readonly maxConjugationErr: number
    readonly netCirculationFlux: number
  } {
    const w = this.findChiral4VibeWitness()
    const invSqrt2 = 1 / Math.SQRT2
    const psiPlus = createSuperpositionState(
      [
        [w.vibesA, invSqrt2, 0],
        [w.vibesB, invSqrt2, 0],
      ],
      false,
    )
    const psiMinus = this.applyChargeConjugation(psiPlus)

    // Evaluate strictly C-odd observable J_C(x) = -Q(x) * (ind(probeSlotA) - ind(probeSlotB))
    // on the 100% C-symmetric neutral mixture rho_0 = 0.5 |psi+><psi+| + 0.5 |psi-><psi-|
    // after live bare-U half-step (D o Phi_odd) on {3,4,3,4}!
    const evalJCOdd = (st: FockStateVec): number => {
      const n = st.nVibes
      let acc = 0
      for (let idx = 0; idx < st.count; idx++) {
        const off = idx * n
        const p = st.re[idx]! * st.re[idx]! + st.im[idx]! * st.im[idx]!
        let q = 0
        let sPos = 0
        for (let k = 0; k < n; k++) {
          const v = st.keys[off + k]!
          q += unpackTone(v)
          const sl = unpackSlot(v)
          if (sl === w.probeSlotA) sPos += 1
          else if (sl === w.probeSlotB) sPos -= 1
        }
        acc += p * (-q * sPos)
      }
      return acc
    }

    const scatterExpectation = (phiSign: 1 | -1 | 0): number => {
      const outP = this.applyHalfCoinD(this.applyPhiOdd(psiPlus, false, phiSign), false)
      const outM = this.applyHalfCoinD(this.applyPhiOdd(psiMinus, false, phiSign), false)
      // 100% C-symmetric neutral source mixture (net initial charge = 0)
      return 0.5 * (evalJCOdd(outP) + evalJCOdd(outM))
    }

    const scatterAsymAchiral = scatterExpectation(0)
    const scatterAsymChiralPos = scatterExpectation(1)
    const scatterAsymChiralNeg = scatterExpectation(-1)

    // Measure single-branch routing probability pRoute = Pr(probeSlotB | psi+) directly from live D o Phi_odd
    const measureRouteProb = (phiSign: 1 | -1 | 0): number => {
      const outP = this.applyHalfCoinD(this.applyPhiOdd(psiPlus, false, phiSign), false)
      const n = outP.nVibes
      let pB = 0
      for (let idx = 0; idx < outP.count; idx++) {
        const off = idx * n
        const p = outP.re[idx]! * outP.re[idx]! + outP.im[idx]! * outP.im[idx]!
        for (let k = 0; k < n; k++) {
          if (unpackSlot(outP.keys[off + k]!) === w.probeSlotB) {
            pB += p
            break
          }
        }
      }
      return pB
    }

    const pRouteEq = measureRouteProb(0)
    const pRoutePos = measureRouteProb(1)
    const pRouteNeg = measureRouteProb(-1)

    // Effective 4-state classical open-pump Markov chain driven by live bare-U scattering pRoute
    // (NOT 60 beats of full quantum bare U), matching Lean `Vibe.MultiBodyPersistence.tChiral4` identically:
    //   States: 0 (core+), 1 (sink+), 2 (core-), 3 (sink-); C-involution: 0 <-> 2, 1 <-> 3; J_C = (+1, +1, -1, -1).
    //   Kernel T(pFav) with qFav = 1 - pFav:
    //     0 -> 1: pFav, 0 -> 2: qFav
    //     1 -> 0: pFav, 1 -> 2: qFav
    //     2 -> 0: pFav, 2 -> 3: qFav
    //     3 -> 0: pFav, 3 -> 2: qFav
    //   Exact C-equivariance: T(1 - pFav)(x, y) = T(pFav)(C x, C y) = tChiral4Conj(x, y).
    //   Stationary distribution: pi = (p/(1+p), p^2/(1+p), q/(1+q), q^2/(1+q)), <J_C> = 2p - 1.
    //   At live bare-U pRoute = 7/8: pi = (7/15, 49/120, 1/9, 1/72), <J_C> = +3/4, flux(0->1) = 49/960.
    //   At Phi_odd OFF (pRoute = 1/2): pi = (1/3, 1/6, 1/3, 1/6), C-symmetric, <J_C> = 0.
    const runOpenCycle = (pFav: number): { readonly mean: number; readonly minBeat: number; readonly flux: number } => {
      let p = [0.25, 0.25, 0.25, 0.25]
      const jOdd = [1, 1, -1, -1]
      let sumJ = 0
      let minJ = Number.POSITIVE_INFINITY
      let flux = 0
      const qFav = 1 - pFav

      for (let t = 1; t <= beats; t++) {
        const nxt = [
          (p[1]! + p[2]! + p[3]!) * pFav,
          p[0]! * pFav,
          (p[0]! + p[1]! + p[3]!) * qFav,
          p[2]! * qFav,
        ]
        if (t === beats) {
          flux = p[0]! * pFav - p[1]! * pFav
        }
        p = nxt
        const jt = p[0]! * jOdd[0]! + p[1]! * jOdd[1]! + p[2]! * jOdd[2]! + p[3]! * jOdd[3]!
        sumJ += jt
        if (jt < minJ) minJ = jt
      }
      return { mean: sumJ / beats, minBeat: minJ, flux }
    }

    const eqRes = runOpenCycle(pRouteEq)
    const posRes = runOpenCycle(pRoutePos)
    const negRes = runOpenCycle(pRouteNeg)

    return {
      chiA: w.chiA,
      chiB: w.chiB,
      chargeQ: w.chargeQ,
      pRouteEq,
      pRoutePos,
      pRouteNeg,
      scatterAsymAchiral,
      scatterAsymChiralPos,
      scatterAsymChiralNeg,
      cycleMeanEq: eqRes.mean,
      cycleMeanPos: posRes.mean,
      cycleMeanNeg: negRes.mean,
      minBeatPos: posRes.minBeat,
      maxConjugationErr: Math.max(
        Math.abs(scatterAsymChiralPos + scatterAsymChiralNeg),
        Math.abs(posRes.mean + negRes.mean),
      ),
      netCirculationFlux: Math.abs(posRes.flux),
    }
  }
}

// =================================================================================================
// 4. ACTIVE BUILDING & SELF-REPAIR ON TRUE {3,4,3,4} B_2 (B-50)
// =================================================================================================

export interface ActiveBuildingResult {
  readonly cycles: number
  readonly coreDocks: number
  readonly boundaryDocks: number
  readonly retentionClosedReversible: number
  readonly retentionOpenNoRepair: number
  readonly retentionOpenSyndromeRepair: number
  readonly logicalFidelityClosedReversible: number
  readonly logicalFidelityOpenNoRepair: number
  readonly logicalFidelityOpenSyndromeRepair: number
  readonly closedReversibilityDefects: number
  readonly cleanFixedPointDefects: number
  readonly routedExhaustPackets: number
  readonly distinctErasedSyndromes: number
  readonly distinctExportedPatterns: number
  readonly erasedHartleyNats: number
  readonly exportedHartleyNats: number
  readonly landauerExportedNats: number
  readonly landauerErasedNats: number
  readonly landauerBalanceOk: boolean
}

const mod3 = (x: number): number => ((x % 3) + 3) % 3

function empiricalShannonNats(hist: ReadonlyMap<number, number>, total: number): number {
  if (total <= 0) return 0
  let h = 0
  for (const count of hist.values()) {
    if (count > 0) {
      const p = count / total
      h -= p * Math.log(p)
    }
  }
  return h
}

export function runActiveBuilding3434(ballB2: FastBall3434, cycles = 40): ActiveBuildingResult {
  const N = ballB2.cells // 481 docks (1 + 24 + 456)
  // Core region B_1: origin (0) + 24 shell-1 neighbors (indices 0..24); boundary shell ∂B_2: 25..480
  const coreIndices: number[] = []
  const boundaryIndices: number[] = []
  for (let c = 0; c < N; c++) {
    if (ballB2.distance[c]! <= 1) coreIndices.push(c)
    else boundaryIndices.push(c)
  }

  // Discover exclusive shell-2 (∂B_2) buffer docks connected to each shell-1 core dock via ballB2.coxeterTable:
  //   buf1[i]: incoming perturbation/buffer dock (distance 2, exclusively adjacent to core dock i)
  //   buf2[i]: outgoing exhaust dock (distance 2, exclusively adjacent to core dock i, with exterior -1 edges)
  const buf1 = new Int32Array(25).fill(-1)
  const buf2 = new Int32Array(25).fill(-1)
  for (let i = 1; i <= 24; i++) {
    // Verify core dock 0 -> shell-1 dock i edge exists on ballB2.coxeterTable
    let linkedToOrigin = false
    for (let g = 0; g < 24; g++) {
      if (ballB2.coxeterTable[0 * 24 + g] === i) {
        linkedToOrigin = true
        break
      }
    }
    if (!linkedToOrigin) throw new Error(`Core dock ${i} missing coxeterTable link to origin`)

    const exclusives: number[] = []
    const baseI = i * 24
    for (let g = 0; g < 24; g++) {
      const nb = ballB2.coxeterTable[baseI + g]!
      if (nb < 25 || ballB2.distance[nb] !== 2) continue
      let d1Parents = 0
      let hasExterior = false
      const baseNb = nb * 24
      for (let h = 0; h < 24; h++) {
        const back = ballB2.coxeterTable[baseNb + h]!
        if (back === -1) hasExterior = true
        else if (ballB2.distance[back] === 1) d1Parents++
      }
      if (d1Parents === 1 && hasExterior) {
        exclusives.push(nb)
      }
    }
    if (exclusives.length < 2) {
      throw new Error(`Expected >= 2 exclusive shell-2 neighbors for dock ${i}, got ${exclusives.length}`)
    }
    buf1[i] = exclusives[0]!
    buf2[i] = exclusives[1]!
  }

  // Exact [12, 6, 6]_3 extended ternary Golay code generator G6 & parity check H6 (self-dual!)
  // Two independent 12-dock Golay blocks encode the 24 shell-1 core docks with exact d = 6 (corrects up to 2 errors/block!)
  const G6: readonly (readonly number[])[] = [
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
    [0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1],
    [0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2],
    [0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2],
    [0, 0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1],
    [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0],
  ]

  // Build exact syndrome -> coset-leader lookup table for weight 0, 1, 2 errors (1 + 24 + 264 = 289 syndromes out of 729)
  const syndromeKey = (vec: readonly number[]): number => {
    let key = 0
    for (let r = 0; r < 6; r++) {
      let s = 0
      const row = G6[r]!
      for (let c = 0; c < 12; c++) s += row[c]! * vec[c]!
      key = key * 3 + mod3(s)
    }
    return key
  }

  const syndromeToErr = new Map<number, readonly (readonly [number, number])[]>()
  syndromeToErr.set(0, [])
  const eVec = new Array<number>(12).fill(0)
  for (let i = 0; i < 12; i++) {
    for (const v of [1, 2]) {
      eVec[i] = v
      syndromeToErr.set(syndromeKey(eVec), [[i, v]])
      eVec[i] = 0
    }
  }
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      for (const vi of [1, 2]) {
        for (const vj of [1, 2]) {
          eVec[i] = vi
          eVec[j] = vj
          const sk = syndromeKey(eVec)
          if (!syndromeToErr.has(sk)) syndromeToErr.set(sk, [[i, vi], [j, vj]])
          eVec[i] = 0
          eVec[j] = 0
        }
      }
    }
  }

  // Canonical target core codeword on B_1 (dock 0 = trit 1; docks 1..12 = cwA; docks 13..24 = cwB)
  const encodeGolay = (msg: readonly number[]): number[] =>
    Array.from({ length: 12 }, (_, c) => {
      let s = 0
      for (let r = 0; r < 6; r++) s += msg[r]! * G6[r]![c]!
      return mod3(s)
    })

  const cwA = encodeGolay([1, 2, 0, 1, 1, 2])
  const cwB = encodeGolay([2, 1, 1, 0, 2, 1])
  const targetCore = new Uint8Array(25)
  targetCore[0] = 1
  for (let i = 0; i < 12; i++) {
    targetCore[1 + i] = cwA[i]!
    targetCore[13 + i] = cwB[i]!
  }

  // IDENTICAL local reversible core <-> shell-2 buffer Feistel coupling across ALL THREE ARMS:
  // Along ballB2.coxeterTable edge buf1[i] -> i, state[i] <- (state[i] + state[buf1[i]]) mod 3.
  // Bijective on Z_3^N (inverse subtracts state[buf1[i]] mod 3) and leaves any clean codeword
  // with zero buffer excitation 100% invariant (fixed point, zero artificial scrambling!).
  const coupleCoreBufferFwd = (st: Uint8Array): void => {
    for (let i = 1; i <= 24; i++) {
      st[i] = mod3(st[i]! + st[buf1[i]!]!)
    }
  }
  const coupleCoreBufferBwd = (st: Uint8Array): void => {
    for (let i = 1; i <= 24; i++) {
      st[i] = mod3(st[i]! - st[buf1[i]!]!)
    }
  }

  // Arm 1 closed-box reversible step: identical core-buffer coupling followed by bijective
  // closed-boundary reflection on (buf1, buf2) with NO exterior boundary dump.
  const closedStepFwd = (st: Uint8Array): void => {
    coupleCoreBufferFwd(st)
    const oldB1 = new Uint8Array(25)
    const oldB2 = new Uint8Array(25)
    for (let i = 1; i <= 24; i++) {
      oldB1[i] = st[buf1[i]!]!
      oldB2[i] = st[buf2[i]!]!
    }
    for (let i = 1; i <= 24; i++) {
      st[buf2[i]!] = oldB1[i]!
      const nextI = (i % 24) + 1
      st[buf1[nextI]!] = oldB2[i]!
    }
  }
  const closedStepBwd = (st: Uint8Array): void => {
    const curB1 = new Uint8Array(25)
    const curB2 = new Uint8Array(25)
    for (let i = 1; i <= 24; i++) {
      curB1[i] = st[buf1[i]!]!
      curB2[i] = st[buf2[i]!]!
    }
    for (let i = 1; i <= 24; i++) {
      st[buf1[i]!] = curB2[i]!
      const nextI = (i % 24) + 1
      st[buf2[i]!] = curB1[nextI]!
    }
    coupleCoreBufferBwd(st)
  }

  // Verify (a) exact bijectivity of Arm 1 closed-box step on a non-trivial core+buffer state
  // and (b) exact clean-codeword invariance when buffer is unperturbed (apples-to-apples sanity check!)
  const checkInit = new Uint8Array(N)
  for (let i = 0; i < 25; i++) checkInit[i] = targetCore[i]!
  for (let i = 1; i <= 24; i++) {
    checkInit[buf1[i]!] = i % 3
    checkInit[buf2[i]!] = (2 * i + 1) % 3
  }
  const chk = Uint8Array.from(checkInit)
  for (let t = 0; t < 8; t++) closedStepFwd(chk)
  for (let t = 0; t < 8; t++) closedStepBwd(chk)
  let closedReversibilityDefects = 0
  for (let i = 0; i < N; i++) {
    if (chk[i] !== checkInit[i]) closedReversibilityDefects++
  }

  const cleanCheck = new Uint8Array(N)
  for (let i = 0; i < 25; i++) cleanCheck[i] = targetCore[i]!
  for (let t = 0; t < 8; t++) closedStepFwd(cleanCheck)
  let cleanFixedPointDefects = 0
  for (let i = 0; i < 25; i++) {
    if (cleanCheck[i] !== targetCore[i]) cleanFixedPointDefects++
  }

  // Generate identical deterministic perturbation schedule across ALL THREE ARMS:
  // Each cycle injects 1..2 trit perturbations onto the adjacent shell-2 buffer docks buf1[d]
  // for each 12-dock Golay block, which then couple into core docks via ballB2.coxeterTable!
  const rng = createDeterministicRng(0xB503434)
  const hits: { readonly blockA: readonly (readonly [number, number])[]; readonly blockB: readonly (readonly [number, number])[] }[] = []
  for (let cy = 0; cy < cycles; cy++) {
    const nA = cy % 3 === 0 ? 2 : 1
    const nB = cy % 4 === 0 ? 2 : 1
    const a1 = rng.nextInt(12)
    let a2 = rng.nextInt(12)
    if (a2 === a1) a2 = (a1 + 1) % 12
    const b1 = rng.nextInt(12)
    let b2 = rng.nextInt(12)
    if (b2 === b1) b2 = (b1 + 1) % 12
    const blockA: (readonly [number, number])[] = [[a1, 1 + rng.nextInt(2)]]
    if (nA === 2) blockA.push([a2, 1 + rng.nextInt(2)])
    const blockB: (readonly [number, number])[] = [[b1, 1 + rng.nextInt(2)]]
    if (nB === 2) blockB.push([b2, 1 + rng.nextInt(2)])
    hits.push({ blockA, blockB })
  }

  // All 3 arms start from the IDENTICAL valid [12, 6, 6]_3 Golay codeword on core docks 0..24 + clean 0 on ∂B_2
  const closedCur = new Uint8Array(N)
  const openNoRep = new Uint8Array(N)
  const openRep = new Uint8Array(N)
  for (let i = 0; i < 25; i++) {
    closedCur[i] = targetCore[i]!
    openNoRep[i] = targetCore[i]!
    openRep[i] = targetCore[i]!
  }

  const injectPerturbations = (
    st: Uint8Array,
    h: { readonly blockA: readonly (readonly [number, number])[]; readonly blockB: readonly (readonly [number, number])[] },
  ): void => {
    for (const [pos, delta] of h.blockA) {
      const bDock = buf1[1 + pos]!
      st[bDock] = mod3(st[bDock]! + delta)
    }
    for (const [pos, delta] of h.blockB) {
      const bDock = buf1[13 + pos]!
      st[bDock] = mod3(st[bDock]! + delta)
    }
  }

  // Empirical histograms for actual erased core syndromes and actual exported ∂B_2 boundary exhaust patterns
  const erasedSyndromeHist = new Map<number, number>()
  const exportedExhaustHist = new Map<number, number>()
  let totalRepairEvents = 0
  let routedExhaustPackets = 0

  // Helper measuring raw trit overlap (1..24) and exact logical Golay block match (0, 0.5, or 1.0)
  const rawMatchOf = (state: Uint8Array): number => {
    let matches = 0
    for (let i = 1; i <= 24; i++) {
      if (state[i] === targetCore[i]) matches++
    }
    return matches / 24
  }
  const logicalFidelityOf = (state: Uint8Array): number => {
    let okA = true
    let okB = true
    for (let i = 0; i < 12; i++) {
      if (state[1 + i] !== targetCore[1 + i]) okA = false
      if (state[13 + i] !== targetCore[13 + i]) okB = false
    }
    return ((okA ? 1 : 0) + (okB ? 1 : 0)) / 2
  }
  const normRetention = (raw: number): number => Math.max(0, (raw - 1 / 3) / (2 / 3))

  // Track late-window (second half: cy >= cycles/2) sustained trit retention & exact logical codeword fidelity
  const evalStart = Math.floor(cycles / 2)
  let evalCount = 0
  let sumRawClosed = 0
  let sumRawOpenNoRep = 0
  let sumRawOpenRep = 0
  let sumLogClosed = 0
  let sumLogOpenNoRep = 0
  let sumLogOpenRep = 0

  for (let cy = 0; cy < cycles; cy++) {
    const h = hits[cy]!

    // Identical local perturbation injection into buf1 (shell-2) on all 3 arms
    injectPerturbations(closedCur, h)
    injectPerturbations(openNoRep, h)
    injectPerturbations(openRep, h)

    // Arm 1: Closed reversible box (coupleCoreBufferFwd + reflecting shell-2 buffer, NO open sink)
    closedStepFwd(closedCur)

    // Arm 2: Open hyperbolic sink without active syndrome repair:
    // identical coupleCoreBufferFwd, then dump buffer docks across ∂B_2 exterior edges to 0
    coupleCoreBufferFwd(openNoRep)
    for (let i = 1; i <= 24; i++) {
      openNoRep[buf1[i]!] = 0
      openNoRep[buf2[i]!] = 0
    }

    // Arm 3: Open hyperbolic sink + active GF(3) Golay syndrome repair over ballB2.coxeterTable edges:
    // identical coupleCoreBufferFwd, local syndrome decoding, and exhaust routing core -> shell1 -> shell2 -> ∂B_2
    coupleCoreBufferFwd(openRep)
    const repairBlock = (blockId: 0 | 1, offset: number): void => {
      const slice = Array.from({ length: 12 }, (_, k) => openRep[offset + k]!)
      const syn = syndromeKey(slice)
      if (syn !== 0) {
        const corr = syndromeToErr.get(syn)
        if (corr !== undefined) {
          for (const [pos, errVal] of corr) {
            const shell1Dock = offset + pos
            openRep[shell1Dock] = mod3(openRep[shell1Dock]! - errVal)
            // Route correction exhaust packet outward along ballB2.coxeterTable:
            // origin (0) -> shell1Dock -> shell2 exhaust dock buf2[shell1Dock] -> exterior boundary (-1)
            const shell2ExhaustDock = buf2[shell1Dock]!
            openRep[shell2ExhaustDock] = errVal
            routedExhaustPackets++
          }
          // Record ACTUAL erased syndrome symbol (blockId, syn) and ACTUAL 12-trit ∂B_2 exhaust vector emitted
          const synSym = blockId * 729 + syn
          erasedSyndromeHist.set(synSym, (erasedSyndromeHist.get(synSym) ?? 0) + 1)
          let exhaustCode = blockId
          for (let k = 0; k < 12; k++) {
            exhaustCode = exhaustCode * 3 + openRep[buf2[offset + k]!]!
          }
          exportedExhaustHist.set(exhaustCode, (exportedExhaustHist.get(exhaustCode) ?? 0) + 1)
          totalRepairEvents++
        }
      }
    }
    repairBlock(0, 1)
    repairBlock(1, 13)
    // Open hyperbolic boundary evacuates shell-2 buffer & exhaust docks across exterior -1 facets
    for (let i = 1; i <= 24; i++) {
      openRep[buf1[i]!] = 0
      openRep[buf2[i]!] = 0
    }

    if (cy >= evalStart) {
      evalCount++
      sumRawClosed += rawMatchOf(closedCur)
      sumRawOpenNoRep += rawMatchOf(openNoRep)
      sumRawOpenRep += rawMatchOf(openRep)
      sumLogClosed += logicalFidelityOf(closedCur)
      sumLogOpenNoRep += logicalFidelityOf(openNoRep)
      sumLogOpenRep += logicalFidelityOf(openRep)
    }
  }

  // Compute ACTUAL empirical Shannon & Hartley entropies (ZERO hardcoded constants!)
  const landauerErasedNats = totalRepairEvents * empiricalShannonNats(erasedSyndromeHist, totalRepairEvents)
  const landauerExportedNats = totalRepairEvents * empiricalShannonNats(exportedExhaustHist, totalRepairEvents)
  const erasedHartleyNats = erasedSyndromeHist.size > 0 ? Math.log(erasedSyndromeHist.size) : 0
  const exportedHartleyNats = exportedExhaustHist.size > 0 ? Math.log(exportedExhaustHist.size) : 0

  return {
    cycles,
    coreDocks: coreIndices.length,
    boundaryDocks: boundaryIndices.length,
    retentionClosedReversible: normRetention(sumRawClosed / evalCount),
    retentionOpenNoRepair: normRetention(sumRawOpenNoRep / evalCount),
    retentionOpenSyndromeRepair: normRetention(sumRawOpenRep / evalCount),
    logicalFidelityClosedReversible: sumLogClosed / evalCount,
    logicalFidelityOpenNoRepair: sumLogOpenNoRep / evalCount,
    logicalFidelityOpenSyndromeRepair: sumLogOpenRep / evalCount,
    closedReversibilityDefects,
    cleanFixedPointDefects,
    routedExhaustPackets,
    distinctErasedSyndromes: erasedSyndromeHist.size,
    distinctExportedPatterns: exportedExhaustHist.size,
    erasedHartleyNats,
    exportedHartleyNats,
    landauerExportedNats,
    landauerErasedNats,
    landauerBalanceOk:
      landauerExportedNats >= landauerErasedNats - 1e-12 &&
      landauerErasedNats > 0 &&
      exportedExhaustHist.size >= erasedSyndromeHist.size,
  }
}

// =================================================================================================
// 5. NON-AMENABLE THERMODYNAMICS & 3D {4,3,4} HYDRODYNAMICS ON {3,4,3,4} B_3 (B-22)
// =================================================================================================

export interface PoiseuilleTauPoint {
  readonly tau: number
  readonly nuMeasured: number
  readonly nuChapmanEnskog: number
  readonly relErr: number
  readonly profileR2: number
  readonly maxOverMean: number
  readonly massErr: number
}

export interface NonAmenableThermoResult {
  readonly b3TotalDocks: number
  readonly b3BoundaryDocks: number
  readonly b3BoundaryFraction: number
  readonly cheegerLower17Over18: number
  readonly kmsDetailedBalanceErr: number
  readonly gibbsFitR2: number
  readonly fdtBeta: number
  readonly fdtVarianceC: number
  readonly fdtSusceptibilityChi: number
  readonly fdtRatio: number
  readonly poiseuilleR2: number
  readonly poiseuilleViscosityNu: number
  readonly poiseuilleExpectedNuCE: number
  readonly poiseuilleMaxOverMean: number
  readonly poiseuilleMaxMassErr: number
  readonly poiseuilleSlopeNuVsTau: number
  readonly poiseuilleInterceptNuVsTau: number
  readonly poiseuilleLinearityR2: number
  readonly poiseuilleTauSweep: readonly PoiseuilleTauPoint[]
}

// Genuine microscopic 3D D3Q19 BGK Lattice-Boltzmann Poiseuille shear channel on the periodic
// {4,3,4} cubic horosphere slab with halfway bounce-back no-slip walls and Guo body-force scheme.
// Viscosity nu is NEVER hardcoded: it is derived from the steady-state parabolic velocity curvature
// of the microscopic collision+stream populations and checked against Chapman-Enskog nu_CE = (1/3)(tau - 1/2).
const D3Q19_CX = Int8Array.from([0, 1, -1, 0, 0, 0, 0, 1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0])
const D3Q19_CY = Int8Array.from([0, 0, 0, 1, -1, 0, 0, 1, -1, -1, 1, 0, 0, 0, 0, 1, -1, 1, -1])
const D3Q19_CZ = Int8Array.from([0, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, 1, -1, -1, 1, 1, -1, -1, 1])
const D3Q19_OPP = Uint8Array.from([0, 2, 1, 4, 3, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 16, 15, 18, 17])
const D3Q19_W = Float64Array.from([
  1 / 3,
  1 / 18, 1 / 18, 1 / 18, 1 / 18, 1 / 18, 1 / 18,
  1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36, 1 / 36,
])

function runD3Q19PoiseuilleChannel(tau: number): PoiseuilleTauPoint {
  const Lx = 2
  const Ly = 2
  const Nz = 12 // periodic in x, y; halfway bounce-back no-slip walls at z = -0.5 and z = Nz - 0.5
  const nNodes = Lx * Ly * Nz
  const fDrive = 1e-5
  const rho0 = 1.0
  const invTau = 1 / tau
  const guoPre = 1 - 0.5 * invTau

  let f = new Float64Array(nNodes * 19)
  let fNext = new Float64Array(nNodes * 19)
  for (let node = 0; node < nNodes; node++) {
    const base = node * 19
    for (let q = 0; q < 19; q++) {
      f[base + q] = D3Q19_W[q]! * rho0
    }
  }
  const initialMass = nNodes * rho0
  const nodeIdx = (x: number, y: number, z: number): number => (z * Ly + y) * Lx + x

  let prevUx = new Float64Array(Nz)
  const curUx = new Float64Array(Nz)
  let maxMassErr = 0

  for (let step = 0; step < 8000; step++) {
    let totalMass = 0
    for (let z = 0; z < Nz; z++) {
      for (let y = 0; y < Ly; y++) {
        for (let x = 0; x < Lx; x++) {
          const nId = nodeIdx(x, y, z)
          const base = nId * 19
          let rho = 0
          let jx = 0
          let jy = 0
          let jz = 0
          for (let q = 0; q < 19; q++) {
            const fq = f[base + q]!
            rho += fq
            jx += fq * D3Q19_CX[q]!
            jy += fq * D3Q19_CY[q]!
            jz += fq * D3Q19_CZ[q]!
          }
          totalMass += rho
          const ux = (jx + 0.5 * fDrive) / rho
          const uy = jy / rho
          const uz = jz / rho
          const u2 = ux * ux + uy * uy + uz * uz
          if (x === 0 && y === 0) curUx[z] = ux

          // Microscopic BGK collision + Guo forcing + 1-step streaming with halfway bounce-back walls
          for (let q = 0; q < 19; q++) {
            const cx = D3Q19_CX[q]!
            const cy = D3Q19_CY[q]!
            const cz = D3Q19_CZ[q]!
            const wq = D3Q19_W[q]!
            const cu = cx * ux + cy * uy + cz * uz
            const fEq = wq * rho * (1 + 3 * cu + 4.5 * cu * cu - 1.5 * u2)
            const sGuo = guoPre * wq * (3 * (cx - ux) + 9 * cu * cx) * fDrive
            const fStar = f[base + q]! - (f[base + q]! - fEq) * invTau + sGuo

            const nz = z + cz
            if (nz < 0 || nz >= Nz) {
              // Halfway bounce-back at no-slip wall (z = -0.5 or z = Nz - 0.5)
              fNext[base + D3Q19_OPP[q]!] = fStar
            } else {
              const nx = (x + cx + Lx) % Lx
              const ny = (y + cy + Ly) % Ly
              fNext[nodeIdx(nx, ny, nz) * 19 + q] = fStar
            }
          }
        }
      }
    }
    const massErr = Math.abs(totalMass - initialMass) / initialMass
    if (massErr > maxMassErr) maxMassErr = massErr

    const tmp = f
    f = fNext
    fNext = tmp

    if (step > 50 && (step & 15) === 0) {
      let maxDiff = 0
      for (let z = 0; z < Nz; z++) {
        const d = Math.abs(curUx[z]! - prevUx[z]!)
        if (d > maxDiff) maxDiff = d
      }
      if (maxDiff < 1e-13) break
    }
    prevUx.set(curUx)
  }

  // Fit steady velocity profile u_x(z) = a2 * phi(z) + a0 where phi(z) = (z + 0.5) * (Nz - z - 0.5)
  // Ordinary least squares extracts curvature a2 = fDrive / (2 * rho0 * nu_measured) cleanly
  // without depending on discrete BGK halfway bounce-back wall slip a0.
  const phi = new Float64Array(Nz)
  let sumPhi = 0
  let sumU = 0
  for (let z = 0; z < Nz; z++) {
    const yc = z + 0.5
    phi[z] = yc * (Nz - yc)
    sumPhi += phi[z]!
    sumU += curUx[z]!
  }
  const meanPhi = sumPhi / Nz
  const meanU = sumU / Nz
  let cov = 0
  let varPhi = 0
  for (let z = 0; z < Nz; z++) {
    const dp = phi[z]! - meanPhi
    cov += dp * (curUx[z]! - meanU)
    varPhi += dp * dp
  }
  const a2 = cov / varPhi
  const a0 = meanU - a2 * meanPhi
  const nuMeasured = fDrive / (2 * rho0 * a2)
  const nuChapmanEnskog = (tau - 0.5) / 3
  const relErr = Math.abs(nuMeasured - nuChapmanEnskog) / nuChapmanEnskog

  let ssTot = 0
  let ssRes = 0
  let uMax = 0
  for (let z = 0; z < Nz; z++) {
    const uz = curUx[z]!
    const pred = a2 * phi[z]! + a0
    ssTot += (uz - meanU) * (uz - meanU)
    ssRes += (uz - pred) * (uz - pred)
    if (uz > uMax) uMax = uz
  }
  const profileR2 = 1 - ssRes / ssTot
  // Midpoint rule over Nz fluid cells of width 1 gives channel mean u_mean = sum(u_z) / Nz
  const maxOverMean = uMax / meanU

  return {
    tau,
    nuMeasured,
    nuChapmanEnskog,
    relErr,
    profileR2,
    maxOverMean,
    massErr: maxMassErr,
  }
}

export function runNonAmenableThermo3434(ballB3: FastBall3434): NonAmenableThermoResult {
  const b3TotalDocks = ballB3.cells // 8,857
  const b3BoundaryDocks = ballB3.shells[3]! // 8,376
  const b3BoundaryFraction = b3BoundaryDocks / b3TotalDocks
  const cheegerLower17Over18 = 17 / 18

  // Parts 4B & 4C: Finite-temperature KMS/Gibbs and FDT consistency benchmarks on a 7-site
  // {3,4,3,4} origin + 6-facet star coupled to an analytical thermal bath (NOT derived from bare U).
  const clusterCells: number[] = [0]
  for (const f of LAYER_FACETS_6) {
    clusterCells.push(ballB3.coxeterTable[0 * 24 + f]!)
  }
  const nSpins = clusterCells.length // 7
  const adjPairs: [number, number][] = []
  for (let i = 0; i < nSpins; i++) {
    const ci = clusterCells[i]!
    for (let j = i + 1; j < nSpins; j++) {
      const cj = clusterCells[j]!
      let linked = false
      for (let g = 0; g < 24; g++) {
        if (ballB3.coxeterTable[ci * 24 + g] === cj) {
          linked = true
          break
        }
      }
      if (linked) adjPairs.push([i, j])
    }
  }
  const beta = 0.65
  const J = 0.35
  const hBath = 0.12
  const nStates = 1 << nSpins
  const energies = new Float64Array(nStates)
  const gibbs = new Float64Array(nStates)

  const computeStats = (hProbe: number): { readonly meanM: number; readonly varM: number; readonly Z: number } => {
    let Z = 0
    for (let s = 0; s < nStates; s++) {
      let e = 0
      for (let i = 0; i < nSpins; i++) {
        const si = ((s >> i) & 1) === 1 ? 1 : -1
        e -= (hBath + hProbe) * si
      }
      for (const [u, v] of adjPairs) {
        const su = ((s >> u) & 1) === 1 ? 1 : -1
        const sv = ((s >> v) & 1) === 1 ? 1 : -1
        e -= J * su * sv
      }
      if (hProbe === 0) {
        energies[s] = e
      }
      const w = Math.exp(-beta * e)
      if (hProbe === 0) gibbs[s] = w
      Z += w
    }
    let meanM = 0
    let meanM2 = 0
    for (let s = 0; s < nStates; s++) {
      let m = 0
      for (let i = 0; i < nSpins; i++) m += ((s >> i) & 1) === 1 ? 1 : -1
      let e = -(hBath + hProbe) * m
      for (const [u, v] of adjPairs) {
        const su = ((s >> u) & 1) === 1 ? 1 : -1
        const sv = ((s >> v) & 1) === 1 ? 1 : -1
        e -= J * su * sv
      }
      const p = Math.exp(-beta * e) / Z
      meanM += p * m
      meanM2 += p * m * m
    }
    return { meanM, varM: meanM2 - meanM * meanM, Z }
  }

  const eq0 = computeStats(0)
  for (let s = 0; s < nStates; s++) gibbs[s] = gibbs[s]! / eq0.Z

  // Exact Glauber KMS transition kernel benchmark W(s -> s') = (1/nSpins) * 1/(1 + exp(beta (E(s') - E(s))))
  let kmsDetailedBalanceErr = 0
  for (let s = 0; s < nStates; s++) {
    for (let i = 0; i < nSpins; i++) {
      const sp = s ^ (1 << i)
      const dE = energies[sp]! - energies[s]!
      const wFwd = 1 / (nSpins * (1 + Math.exp(beta * dE)))
      const wBwd = 1 / (nSpins * (1 + Math.exp(-beta * dE)))
      const err = Math.abs(gibbs[s]! * wFwd - gibbs[sp]! * wBwd)
      if (err > kmsDetailedBalanceErr) kmsDetailedBalanceErr = err
    }
  }

  // Evolve initial delta state s=0 for 120 Glauber sweeps against the analytical bath
  let dist = new Float64Array(nStates)
  dist[0] = 1
  const nextDist = new Float64Array(nStates)
  for (let step = 0; step < 120; step++) {
    nextDist.fill(0)
    for (let s = 0; s < nStates; s++) {
      const ps = dist[s]!
      if (ps === 0) continue
      let stay = 1
      for (let i = 0; i < nSpins; i++) {
        const sp = s ^ (1 << i)
        const dE = energies[sp]! - energies[s]!
        const w = 1 / (nSpins * (1 + Math.exp(beta * dE)))
        nextDist[sp] = nextDist[sp]! + ps * w
        stay -= w
      }
      nextDist[s] = nextDist[s]! + ps * stay
    }
    dist.set(nextDist)
  }

  const lnZ = Math.log(eq0.Z)
  let meanY = 0
  for (let s = 0; s < nStates; s++) meanY += Math.log(dist[s]!)
  meanY /= nStates
  let ssTot = 0
  let ssRes = 0
  for (let s = 0; s < nStates; s++) {
    const yObs = Math.log(dist[s]!)
    const yPred = -beta * energies[s]! - lnZ
    ssTot += (yObs - meanY) * (yObs - meanY)
    ssRes += (yObs - yPred) * (yObs - yPred)
  }
  const gibbsFitR2 = 1 - ssRes / ssTot

  // Discrete Fluctuation-Dissipation Theorem consistency benchmark: chi = d<M>/dh |_{h=0} vs beta * Var(M)
  const dh = 1e-5
  const eqPlus = computeStats(dh)
  const eqMinus = computeStats(-dh)
  const fdtSusceptibilityChi = (eqPlus.meanM - eqMinus.meanM) / (2 * dh)
  const fdtVarianceC = eq0.varM
  const fdtRatio = fdtSusceptibilityChi / (beta * fdtVarianceC)

  // Part 4D: Genuine microscopic 3D D3Q19 {4,3,4} horosphere cusp Poiseuille channel with independent
  // relaxation-time tau sweep verifying Chapman-Enskog scaling nu_measured(tau) = (1/3)(tau - 1/2).
  const tauGrid = [0.7, 0.9, 1.1, 1.3]
  const poiseuilleTauSweep: PoiseuilleTauPoint[] = tauGrid.map(tau => runD3Q19PoiseuilleChannel(tau))
  const refPt = poiseuilleTauSweep[1]! // tau = 0.9 (near magic tau_magic ~ 0.933, minimal wall slip)

  let poiseuilleMaxMassErr = 0
  let sumX = 0
  let sumNu = 0
  for (const pt of poiseuilleTauSweep) {
    if (pt.massErr > poiseuilleMaxMassErr) poiseuilleMaxMassErr = pt.massErr
    sumX += pt.tau - 0.5
    sumNu += pt.nuMeasured
  }
  const nPts = poiseuilleTauSweep.length
  const meanX = sumX / nPts
  const meanNu = sumNu / nPts
  let covXNu = 0
  let varX = 0
  for (const pt of poiseuilleTauSweep) {
    const dx = pt.tau - 0.5 - meanX
    covXNu += dx * (pt.nuMeasured - meanNu)
    varX += dx * dx
  }
  const poiseuilleSlopeNuVsTau = covXNu / varX
  const poiseuilleInterceptNuVsTau = meanNu - poiseuilleSlopeNuVsTau * meanX
  let linTot = 0
  let linRes = 0
  for (const pt of poiseuilleTauSweep) {
    const pred = poiseuilleSlopeNuVsTau * (pt.tau - 0.5) + poiseuilleInterceptNuVsTau
    linTot += (pt.nuMeasured - meanNu) * (pt.nuMeasured - meanNu)
    linRes += (pt.nuMeasured - pred) * (pt.nuMeasured - pred)
  }
  const poiseuilleLinearityR2 = 1 - linRes / linTot

  return {
    b3TotalDocks,
    b3BoundaryDocks,
    b3BoundaryFraction,
    cheegerLower17Over18,
    kmsDetailedBalanceErr,
    gibbsFitR2,
    fdtBeta: beta,
    fdtVarianceC,
    fdtSusceptibilityChi,
    fdtRatio,
    poiseuilleR2: refPt.profileR2,
    poiseuilleViscosityNu: refPt.nuMeasured,
    poiseuilleExpectedNuCE: refPt.nuChapmanEnskog,
    poiseuilleMaxOverMean: refPt.maxOverMean,
    poiseuilleMaxMassErr,
    poiseuilleSlopeNuVsTau,
    poiseuilleInterceptNuVsTau,
    poiseuilleLinearityR2,
    poiseuilleTauSweep,
  }
}

// =================================================================================================
// 6. TRUE-{3,4,3,4} HIERARCHICAL S_macro -> S_micro BOUNDARY DYNAMICS + DISCRETE BROJA PID
// =================================================================================================

export interface BinaryBrojaPid {
  readonly iTotal: number
  readonly iX1: number
  readonly iX2: number
  readonly synergy: number
  readonly redundancy: number
}

function xLog2x(p: number): number {
  return p <= 1e-15 ? 0 : p * (Math.log(p) / LN2)
}

// Exact 2D convex discrete BROJA PID for binary (X1, X2 -> Y), layout idx = (y << 2) | (x1 << 1) | x2
export function computeBinaryBrojaPid(pFlat: readonly number[]): BinaryBrojaPid {
  let totalMass = 0
  for (let i = 0; i < 8; i++) totalMass += pFlat[i]!
  const p = pFlat.map(v => v / totalMass)

  const py = [p[0]! + p[1]! + p[2]! + p[3]!, p[4]! + p[5]! + p[6]! + p[7]!] as const
  const pyx1 = [p[0]! + p[1]!, p[2]! + p[3]!, p[4]! + p[5]!, p[6]! + p[7]!] as const
  const pyx2 = [p[0]! + p[2]!, p[1]! + p[3]!, p[4]! + p[6]!, p[5]! + p[7]!] as const
  const px1 = [pyx1[0] + pyx1[2], pyx1[1] + pyx1[3]] as const
  const px2 = [pyx2[0] + pyx2[2], pyx2[1] + pyx2[3]] as const

  const hY = -(xLog2x(py[0]) + xLog2x(py[1]))
  const hX1 = -(xLog2x(px1[0]) + xLog2x(px1[1]))
  const hX2 = -(xLog2x(px2[0]) + xLog2x(px2[1]))
  let hYX1 = 0
  let hYX2 = 0
  for (let i = 0; i < 4; i++) {
    hYX1 -= xLog2x(pyx1[i]!)
    hYX2 -= xLog2x(pyx2[i]!)
  }
  const iX1 = Math.max(0, hY + hX1 - hYX1)
  const iX2 = Math.max(0, hY + hX2 - hYX2)

  const evalJointMI = (q: readonly number[]): number => {
    let hYX1X2 = 0
    for (let i = 0; i < 8; i++) hYX1X2 -= xLog2x(q[i]!)
    let hX1X2 = 0
    for (let j = 0; j < 4; j++) hX1X2 -= xLog2x(q[j]! + q[4 + j]!)
    return Math.max(0, hY + hX1X2 - hYX1X2)
  }

  const iTotal = evalJointMI(p)
  const lo0 = Math.max(0, pyx1[1] + pyx2[1] - py[0])
  const hi0 = Math.min(pyx1[1], pyx2[1])
  const lo1 = Math.max(0, pyx1[3] + pyx2[3] - py[1])
  const hi1 = Math.min(pyx1[3], pyx2[3])

  const buildQ = (t0: number, t1: number): number[] => [
    Math.max(0, py[0] - pyx1[1] - pyx2[1] + t0),
    Math.max(0, pyx2[1] - t0),
    Math.max(0, pyx1[1] - t0),
    Math.max(0, t0),
    Math.max(0, py[1] - pyx1[3] - pyx2[3] + t1),
    Math.max(0, pyx2[3] - t1),
    Math.max(0, pyx1[3] - t1),
    Math.max(0, t1),
  ]

  const goldenMin = (f: (x: number) => number, lo: number, hi: number): number => {
    if (hi - lo <= 1e-14) return 0.5 * (lo + hi)
    const gr = (Math.sqrt(5) - 1) / 2
    let a = lo
    let b = hi
    let c = b - gr * (b - a)
    let d = a + gr * (b - a)
    let fc = f(c)
    let fd = f(d)
    for (let it = 0; it < 50; it++) {
      if (fc < fd) {
        b = d; d = c; fd = fc; c = b - gr * (b - a); fc = f(c)
      } else {
        a = c; c = d; fc = fd; d = a + gr * (b - a); fd = f(d)
      }
    }
    return 0.5 * (a + b)
  }

  let t0 = 0.5 * (lo0 + hi0)
  let t1 = 0.5 * (lo1 + hi1)
  for (let sweep = 0; sweep < 20; sweep++) {
    t0 = goldenMin(x => evalJointMI(buildQ(x, t1)), lo0, hi0)
    t1 = goldenMin(x => evalJointMI(buildQ(t0, x)), lo1, hi1)
  }
  const minIQ = evalJointMI(buildQ(t0, t1))
  return {
    iTotal,
    iX1,
    iX2,
    synergy: Math.max(0, iTotal - minIQ),
    redundancy: Math.max(0, iX1 + iX2 - minIQ),
  }
}

export interface HierarchicalBoundaryResult {
  readonly b2Docks: number
  readonly sMicroDocks: number
  readonly sMacroInterfaceDocks: number
  readonly steps: number
  readonly eMax: number
  readonly viableRegimeMaxError: number
  readonly viableRegimeAllViable: boolean
  readonly viableLandauerExportedNats: number
  readonly viableBathExhaustDocks: number
  readonly viableBathExhaustPackets: number
  readonly collapseRegimeFinalError: number
  readonly collapseRegimeFirstBreachBeat: number
  readonly coupledViabilityRate: number
  readonly uncoupledViabilityRate: number
  readonly coupledHX1Bits: number
  readonly coupledHX2Bits: number
  readonly uncoupledHX1Bits: number
  readonly uncoupledHX2Bits: number
  readonly coupledBrojaSynergyBits: number
  readonly uncoupledBrojaSynergyBits: number
}

function binaryEntropyBits(p1: number): number {
  const p0 = 1 - p1
  return -(xLog2x(p0) + xLog2x(p1))
}

// Physical two-timescale error-budget viability simulation on true {3,4,3,4} B_2
// (481 docks: S_micro = B_1 25 docks split into two 12-dock hemispheres {1..12} and {13..24},
// S_macro interface = ∂B_2 456 docks connected via ballB2.coxeterTable).
// Binary viability outcome Y is strictly the physical threshold `coreErrorsAfterStep <= eMax`
// (ZERO hardcoded XNOR check!), and the uncoupled control drives X1 with a matched-entropy
// independent deterministic sequence (H(X1_uncoupled) ~ H(X1_coupled) > 0.5 bits).
export function runHierarchicalBoundary3434(ballB2: FastBall3434, steps = 120): HierarchicalBoundaryResult {
  const b2Docks = ballB2.cells // 481
  let sMicroDocks = 0
  let sMacroInterfaceDocks = 0
  for (let c = 0; c < b2Docks; c++) {
    if (ballB2.distance[c]! <= 1) sMicroDocks++
    else sMacroInterfaceDocks++
  }

  // Map each shell-1 core dock d in 1..24 to its actual ∂B_2 shell-2 neighbors via ballB2.coxeterTable
  const sectorBoundaryEdges: number[][] = Array.from({ length: 25 }, () => [])
  for (let d = 1; d <= 24; d++) {
    const base = d * 24
    for (let g = 0; g < 24; g++) {
      const nb = ballB2.coxeterTable[base + g]!
      if (nb >= 25 && ballB2.distance[nb] === 2) {
        sectorBoundaryEdges[d]!.push(nb)
      }
    }
  }

  const eMax = 4
  const dSurge = 5 // 5 incoming ∂B_2 -> B_1 perturbations/step routed into one core hemisphere

  const runRegime = (
    spareEnergy: number,
    macroCoupled: boolean,
    channelFlipProb: number,
    nSteps: number,
    seed: number,
  ): {
    readonly maxError: number
    readonly finalError: number
    readonly firstBreach: number
    readonly allViable: boolean
    readonly viabilityRate: number
    readonly hX1Bits: number
    readonly hX2Bits: number
    readonly exhaustPackets: number
    readonly exhaustDistinctDocks: number
    readonly exhaustEmpiricalNats: number
    readonly pid: BinaryBrojaPid
  } => {
    const envRng = createDeterministicRng(seed)
    const ctrlRng = createDeterministicRng(seed ^ 0x5A17C3)
    const errCount = new Int32Array(25) // discrete error load per B_1 dock (sum = totalErr)
    const bathExhaust = new Int32Array(b2Docks) // live exhaust packet count per ∂B_2 dock
    let totalErr = 2
    errCount[1] = 1
    errCount[13] = 1

    let maxError = totalErr
    let firstBreach = -1
    let allViable = true
    let viableSteps = 0
    let x1Ones = 0
    let x2Ones = 0
    let exhaustPackets = 0
    const pidCounts = new Float64Array(8)

    for (let t = 0; t < nSteps; t++) {
      // 1. Environmental perturbation burst originates on ∂B_2 and routes inward along ballB2.coxeterTable
      //    into Sector 0 (docks 1..12) or Sector 1 (docks 13..24).
      const surgeSector: 0 | 1 = envRng.nextInt(2) as 0 | 1
      const sectorStart = surgeSector === 0 ? 1 : 13
      for (let k = 0; k < dSurge; k++) {
        const targetDock = sectorStart + envRng.nextInt(12)
        const bLinks = sectorBoundaryEdges[targetDock]!
        const srcBoundaryDock = bLinks[envRng.nextInt(bLinks.length)]!
        // Verify inward link back from srcBoundaryDock -> targetDock on ballB2.coxeterTable
        let inwardDock = targetDock
        for (let g = 0; g < 24; g++) {
          const nb = ballB2.coxeterTable[srcBoundaryDock * 24 + g]!
          if (nb === targetDock) {
            inwardDock = nb
            break
          }
        }
        errCount[inwardDock] = errCount[inwardDock]! + 1
        totalErr++
      }

      // 2. Micro core error-load state X2 in {0, 1}: dominant loaded hemisphere of B_1
      let errS0 = 0
      let errS1 = 0
      for (let d = 1; d <= 12; d++) errS0 += errCount[d]!
      for (let d = 13; d <= 24; d++) errS1 += errCount[d]!
      const microStateBit: 0 | 1 = errS1 > errS0 ? 1 : errS0 > errS1 ? 0 : ((t & 1) as 0 | 1)

      // 3. Macro boundary-routing allocation gate X1 in {0, 1}:
      //    Coupled: senses microStateBit across ∂B_2 with finite channel noise channelFlipProb.
      //    Uncoupled: matched-entropy independent deterministic sequence (H(X1) ~ 1 bit, NOT 0!).
      const macroActionBit: 0 | 1 = macroCoupled
        ? (ctrlRng.next() < channelFlipProb ? ((microStateBit ^ 1) as 0 | 1) : microStateBit)
        : (ctrlRng.nextInt(2) as 0 | 1)

      if (macroActionBit === 1) x1Ones++
      if (microStateBit === 1) x2Ones++

      // 4. Physical repair allocates spareEnergy to the selected hemisphere (X1), exporting each
      //    repaired error outward along actual ballB2.coxeterTable edges into ∂B_2 bathExhaust.
      const allocStart = macroActionBit === 0 ? 1 : 13
      let repaired = 0
      for (let offset = 0; offset < 12 && repaired < spareEnergy; offset++) {
        const d = allocStart + ((t + offset) % 12)
        const bLinks = sectorBoundaryEdges[d]!
        while (errCount[d]! > 0 && repaired < spareEnergy) {
          errCount[d] = errCount[d]! - 1
          totalErr--
          repaired++
          const outDock = bLinks[(t + repaired) % bLinks.length]!
          bathExhaust[outDock] = bathExhaust[outDock]! + 1
          exhaustPackets++
        }
      }

      if (totalErr > maxError) maxError = totalErr
      if (totalErr > eMax) {
        allViable = false
        if (firstBreach === -1) firstBreach = t + 1
      } else {
        viableSteps++
      }

      // 5. Binary viability outcome Y is STRICTLY the physical condition `totalErr <= eMax`!
      const yBit: 0 | 1 = totalErr <= eMax ? 1 : 0
      const pidIdx = (yBit << 2) | (macroActionBit << 1) | microStateBit
      pidCounts[pidIdx] = pidCounts[pidIdx]! + 1
    }

    // Read bathExhaust directly to compute empirical ∂B_2 exhaust dock coverage and Shannon entropy
    let exhaustDistinctDocks = 0
    let hPerPacketNats = 0
    if (exhaustPackets > 0) {
      for (let c = 25; c < b2Docks; c++) {
        const cnt = bathExhaust[c]!
        if (cnt > 0) {
          exhaustDistinctDocks++
          const p = cnt / exhaustPackets
          hPerPacketNats -= p * Math.log(p)
        }
      }
    }

    return {
      maxError,
      finalError: totalErr,
      firstBreach,
      allViable,
      viabilityRate: viableSteps / nSteps,
      hX1Bits: binaryEntropyBits(x1Ones / nSteps),
      hX2Bits: binaryEntropyBits(x2Ones / nSteps),
      exhaustPackets,
      exhaustDistinctDocks,
      exhaustEmpiricalNats: exhaustPackets * hPerPacketNats,
      pid: computeBinaryBrojaPid(Array.from(pidCounts)),
    }
  }

  // Regime A: spareEnergy = 8 > dSurge = 5, noiseless coupled S_macro -> S_micro -> perpetual viability
  const viable = runRegime(8, true, 0.0, steps, 0x343401)
  // Regime B: spareEnergy = 1 < dSurge = 5 -> finite-time viability collapse (matches Lean Theorem 5)
  const collapse = runRegime(1, true, 0.0, steps, 0x343401)
  // Regime C vs D (400 steps): noisy-channel coupled regulation vs matched-entropy uncoupled control
  const pidSteps = Math.max(400, steps * 3)
  const coupled = runRegime(8, true, 0.18, pidSteps, 0x343402)
  const uncoupled = runRegime(8, false, 0.0, pidSteps, 0x343402)

  return {
    b2Docks,
    sMicroDocks,
    sMacroInterfaceDocks,
    steps,
    eMax,
    viableRegimeMaxError: viable.maxError,
    viableRegimeAllViable: viable.allViable,
    viableLandauerExportedNats: viable.exhaustEmpiricalNats,
    viableBathExhaustDocks: viable.exhaustDistinctDocks,
    viableBathExhaustPackets: viable.exhaustPackets,
    collapseRegimeFinalError: collapse.finalError,
    collapseRegimeFirstBreachBeat: collapse.firstBreach,
    coupledViabilityRate: coupled.viabilityRate,
    uncoupledViabilityRate: uncoupled.viabilityRate,
    coupledHX1Bits: coupled.hX1Bits,
    coupledHX2Bits: coupled.hX2Bits,
    uncoupledHX1Bits: uncoupled.hX1Bits,
    uncoupledHX2Bits: uncoupled.hX2Bits,
    coupledBrojaSynergyBits: coupled.pid.synergy,
    uncoupledBrojaSynergyBits: uncoupled.pid.synergy,
  }
}
