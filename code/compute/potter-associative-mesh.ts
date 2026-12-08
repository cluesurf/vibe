// =================================================================================================
// Jerry Potter SITDAC/ASC Hyperbolic Associative Computer on {3,4,3,4} Coxeter Balls B_1..B_3
//
// Zero external dependencies, 100% deterministic (zero Math.random), strict TypeScript clean.
// Implements:
//   1. Exact {3,4,3,4} right-angled Coxeter balls B_1 (25), B_2 (481), B_3 (8,857) with exact
//      Cartier-Foata canonical words, exact integer O^+(4,1; Z) hyperboloid cell centers, real BFS
//      wave-front broadcast/reduce hop latency, and optimal flat 2D NEWS / 3D cubic / 4D D_4 controls.
//   2. 24-slot signed ternary cell words (3^24 = 282,429,536,481 states per dock).
//   3. Masked comparand SPR cycle (dc wildcards, global some/none OR wave, BNR, scope stack,
//      nearest-responder pickOne / clear / iterateResponders).
//   4. Exact MSB-to-LSB bit-slice extremum search (maxval, minval, maxdex, mindex) in constant
//      O(b) bit-slice passes independent of memory size N, plus hole-skipping nxtdex/prvdex/sibdex.
//   5. Universal 3-bit .cmp. mixed-operator sweep (lt=100, eq=010, gt=001, le=110, ne=101, ge=011,
//      dc=111, nil=000) and andext extension-group DNF evaluation.
//   6. Multi-wave andif / andfor / andcons cross-row semantic join engine over universal
//      (object, attribute, value) triples.
//   7. Simultaneous 2^n - 2 data views on untouched memory without re-sorting or pointers.
//   8. Explicit two-flavor comparison: base-layer 3-register Bennett reversible CAM vs emergent-layer
//      dissipative hyperbolic Minkowski/Krotov dense attractor memory vs honest unitary bare-beat
//      zero-attractor negative control.
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export class DeterministicMixer {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & ((1n << 64n) - 1n)
  }

  nextU64(): bigint {
    const mask = (1n << 64n) - 1n
    this.state = (this.state + 0x9e3779b97f4a7c15n) & mask
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & mask
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & mask
    return (z ^ (z >> 31n)) & mask
  }

  nextF64(): number {
    return Number(this.nextU64() >> 11n) / 9007199254740992
  }

  nextInt(bound: number): number {
    if (bound <= 0) return 0
    return Number(this.nextU64() % BigInt(bound))
  }
}

// =================================================================================================
// 1. EXACT {3,4,3,4} COXETER GEOMETRY, BALL BUILDER B_1..B_3, AND FLAT GRID CONTROLS
// =================================================================================================

export type Vec4Int = readonly [number, number, number, number]
export type Vec5Int = readonly [number, number, number, number, number]
export type Vec5Float = readonly [number, number, number, number, number]

export const TERNARY_SLOTS = 24
export const TERNARY_STATES_PER_DOCK = 3 ** 24 // 282,429,536,481
export const MIN_HYPERBOLIC_CELL_SEP = Math.acosh(3) // 1.762747174039086

export const D4_ROOTS: readonly Vec4Int[] = (() => {
  const out: Vec4Int[] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          out.push(v)
        }
      }
    }
  }
  return out
})()

export const ADJ24: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => {
    const ra = at(D4_ROOTS, a)
    const rb = at(D4_ROOTS, b)
    return ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3] === 1
  }),
)

export const ANTIPODE24: readonly number[] = Array.from({ length: 24 }, (_, a) => {
  const ra = at(D4_ROOTS, a)
  for (let b = 0; b < 24; b++) {
    const rb = at(D4_ROOTS, b)
    if (ra[0] === -rb[0] && ra[1] === -rb[1] && ra[2] === -rb[2] && ra[3] === -rb[3]) {
      return b
    }
  }
  throw new Error(`Missing antipode for root ${a}`)
})

export function reduceCartierFoata(
  raw: readonly number[],
  adj: readonly (readonly boolean[])[] = ADJ24,
): number[] {
  const red: number[] = []
  for (let idx = 0; idx < raw.length; idx++) {
    const s = at(raw, idx)
    let cancelled = false
    for (let i = red.length - 1; i >= 0; i--) {
      const wi = at(red, i)
      if (wi === s) {
        red.splice(i, 1)
        cancelled = true
        break
      }
      if (!at(at(adj, wi), s)) {
        break
      }
    }
    if (!cancelled) {
      red.push(s)
    }
  }
  const rem = red.slice()
  const canon: number[] = []
  while (rem.length > 0) {
    const blkIdx: number[] = []
    for (let i = 0; i < rem.length; i++) {
      const si = at(rem, i)
      let comm = true
      for (let j = 0; j < i; j++) {
        if (!at(at(adj, at(rem, j)), si)) {
          comm = false
          break
        }
      }
      if (comm) blkIdx.push(i)
    }
    const blkVals = blkIdx.map((i) => at(rem, i)).sort((a, b) => a - b)
    for (const v of blkVals) canon.push(v)
    for (let k = blkIdx.length - 1; k >= 0; k--) {
      rem.splice(at(blkIdx, k), 1)
    }
  }
  return canon
}

export function packCfKey(word: readonly number[]): number {
  let k = (word.length & 0x7) << 25
  for (let i = 0; i < word.length; i++) {
    k |= (at(word, i) & 0x1f) << (5 * i)
  }
  return k >>> 0
}

export function minkowskiDot(u: Vec5Float, v: Vec5Float): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4]
}

export function reflectMinkowskiInt(x: Vec5Int, rootIdx: number): Vec5Int {
  const r = at(D4_ROOTS, rootIdx)
  const b = r[0] * x[0] + r[1] * x[1] + r[2] * x[2] + r[3] * x[3] - x[4]
  const twoB = 2 * b
  return [x[0] - twoB * r[0], x[1] - twoB * r[1], x[2] - twoB * r[2], x[3] - twoB * r[3], x[4] - twoB]
}

export function wordToHyperboloidCenter(word: readonly number[]): Vec5Int {
  let c: Vec5Int = [0, 0, 0, 0, 1]
  for (let i = word.length - 1; i >= 0; i--) {
    c = reflectMinkowskiInt(c, at(word, i))
  }
  return c
}

export interface CoxeterBall3434 {
  readonly radius: number
  readonly nDocks: number
  readonly shellCounts: readonly number[]
  readonly words: readonly (readonly number[])[]
  readonly depths: readonly number[]
  readonly centers: readonly Vec5Int[]
  readonly adjacency: readonly (readonly number[])[]
  readonly keyToId: ReadonlyMap<number, number>
  readonly allOnHyperboloid: boolean
  readonly allCentersUnique: boolean
}

export function buildCoxeterBall3434(
  radius: 1 | 2 | 3,
  adj: readonly (readonly boolean[])[] = ADJ24,
): CoxeterBall3434 {
  const words: number[][] = [[]]
  const depths: number[] = [0]
  const centers: Vec5Int[] = [[0, 0, 0, 0, 1]]
  const keyToId = new Map<number, number>([[packCfKey([]), 0]])
  const shellCounts: number[] = [1]
  const edges: Array<readonly [number, number]> = []

  let shellStart = 0
  let shellEnd = 1

  for (let d = 1; d <= radius; d++) {
    const nextStart = words.length
    for (let u = shellStart; u < shellEnd; u++) {
      const wu = at(words, u)
      for (let g = 0; g < 24; g++) {
        const nw = reduceCartierFoata([...wu, g], adj)
        if (nw.length !== d) continue
        const k = packCfKey(nw)
        let vid = keyToId.get(k)
        if (vid === undefined) {
          vid = words.length
          keyToId.set(k, vid)
          words.push(nw)
          depths.push(d)
          centers.push(wordToHyperboloidCenter(nw))
        }
        edges.push([u, vid])
      }
    }
    const nextEnd = words.length
    shellCounts.push(nextEnd - nextStart)
    shellStart = nextStart
    shellEnd = nextEnd
  }

  const nDocks = words.length
  const adjacency: number[][] = Array.from({ length: nDocks }, () => [])
  for (const [u, v] of edges) {
    at(adjacency, u).push(v)
    at(adjacency, v).push(u)
  }

  let allOnHyperboloid = true
  const centerKeys = new Set<string>()
  for (const c of centers) {
    if (minkowskiDot(c, c) !== -1 || c[4] < 1) {
      allOnHyperboloid = false
    }
    centerKeys.add(`${c[0]},${c[1]},${c[2]},${c[3]},${c[4]}`)
  }

  return {
    radius,
    nDocks,
    shellCounts,
    words,
    depths,
    centers,
    adjacency,
    keyToId,
    allOnHyperboloid,
    allCentersUnique: centerKeys.size === nDocks,
  }
}

export interface WaveLatencyReport {
  readonly topology: string
  readonly nDocks: number
  readonly broadcastHops: number
  readonly roundTripHops: number
  readonly meanHopDistance: number
  readonly visitedDocks: number
}

export function measureHyperbolicWaveLatency(ball: CoxeterBall3434, seedDock = 0): WaveLatencyReport {
  const n = ball.nDocks
  const dist = new Int32Array(n).fill(-1)
  const queue = new Int32Array(n)
  let head = 0
  let tail = 0
  dist[seedDock] = 0
  queue[tail++] = seedDock

  let maxD = 0
  let sumD = 0
  let visited = 0

  while (head < tail) {
    const u = queue[head++]!
    const du = dist[u]!
    visited++
    sumD += du
    if (du > maxD) maxD = du
    const nbrs = at(ball.adjacency, u)
    for (let i = 0; i < nbrs.length; i++) {
      const v = at(nbrs, i)
      if (dist[v] === -1) {
        dist[v] = du + 1
        queue[tail++] = v
      }
    }
  }

  return {
    topology: `{3,4,3,4}_B${ball.radius}`,
    nDocks: n,
    broadcastHops: maxD,
    roundTripHops: 2 * maxD,
    meanHopDistance: sumD / Math.max(1, visited),
    visitedDocks: visited,
  }
}

export function flat2dNewsWaveLatency(targetN: number): WaveLatencyReport {
  let count = 0
  let sumD = 0
  let r = 0
  let maxD = 0
  while (count < targetN) {
    const shell = r === 0 ? 1 : 4 * r
    const take = Math.min(shell, targetN - count)
    count += take
    sumD += take * r
    maxD = r
    r++
  }
  return {
    topology: 'flat_2d_news',
    nDocks: targetN,
    broadcastHops: maxD,
    roundTripHops: 2 * maxD,
    meanHopDistance: sumD / Math.max(1, targetN),
    visitedDocks: targetN,
  }
}

export function flat3dCubicWaveLatency(targetN: number): WaveLatencyReport {
  let count = 0
  let sumD = 0
  let r = 0
  let maxD = 0
  while (count < targetN) {
    const shell = r === 0 ? 1 : 4 * r * r + 2
    const take = Math.min(shell, targetN - count)
    count += take
    sumD += take * r
    maxD = r
    r++
  }
  return {
    topology: 'flat_3d_cubic',
    nDocks: targetN,
    broadcastHops: maxD,
    roundTripHops: 2 * maxD,
    meanHopDistance: sumD / Math.max(1, targetN),
    visitedDocks: targetN,
  }
}

export function flat4dD4WaveLatency(targetN: number): WaveLatencyReport {
  const visited = new Set<string>(['0,0,0,0'])
  const queue: Array<readonly [number, number, number, number, number]> = [[0, 0, 0, 0, 0]]
  let head = 0
  let count = 0
  let sumD = 0
  let maxD = 0

  while (head < queue.length && count < targetN) {
    const item = at(queue, head++)
    const d = item[4]
    count++
    sumD += d
    if (d > maxD) maxD = d
    if (visited.size < targetN) {
      for (let g = 0; g < 24; g++) {
        const root = at(D4_ROOTS, g)
        const nx = item[0] + root[0]
        const ny = item[1] + root[1]
        const nz = item[2] + root[2]
        const nw = item[3] + root[3]
        const key = `${nx},${ny},${nz},${nw}`
        if (!visited.has(key)) {
          visited.add(key)
          queue.push([nx, ny, nz, nw, d + 1])
          if (visited.size === targetN) break
        }
      }
    }
  }
  return {
    topology: 'flat_4d_d4',
    nDocks: targetN,
    broadcastHops: maxD,
    roundTripHops: 2 * maxD,
    meanHopDistance: sumD / Math.max(1, count),
    visitedDocks: count,
  }
}

// =================================================================================================
// 2. UNIVERSAL 3-BIT .cmp. MIXED-OPERATOR ALGEBRA & andext EXTENSION GROUPS
// =================================================================================================

export const CMP_OP = {
  NIL: 0b000,
  GT: 0b001,
  EQ: 0b010,
  GE: 0b011,
  LT: 0b100,
  NE: 0b101,
  LE: 0b110,
  DC: 0b111,
} as const

export type CmpOpCode = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export function cmpStatus(cellVal: number, queryVal: number): 1 | 2 | 4 {
  if (cellVal < queryVal) return 4
  if (cellVal === queryVal) return 2
  return 1
}

export function cmpEval(op: CmpOpCode, cellVal: number, queryVal: number): boolean {
  return (op & cmpStatus(cellVal, queryVal)) !== 0
}

export function cmpOr(op1: CmpOpCode, op2: CmpOpCode): CmpOpCode {
  return ((op1 | op2) & 0x7) as CmpOpCode
}

export function cmpNot(op: CmpOpCode): CmpOpCode {
  return (7 - op) as CmpOpCode
}

/**
 * Evaluates a Potter `andext` extension table:
 * - groupId === 0 rows OR independently.
 * - Nonzero groupId === g rows form a conjunctive AND group (true iff ALL rows in group g match).
 */
export function evaluateAndExt(
  rowMatches: readonly boolean[],
  groupIds: readonly number[],
): boolean {
  if (rowMatches.length !== groupIds.length) {
    throw new Error('rowMatches and groupIds length mismatch')
  }
  const nonzero = new Map<number, boolean>()
  for (let i = 0; i < rowMatches.length; i++) {
    const m = at(rowMatches, i)
    const g = at(groupIds, i)
    if (g === 0) {
      if (m) return true
    } else {
      const prev = nonzero.get(g)
      nonzero.set(g, prev === undefined ? m : prev && m)
    }
  }
  for (const ok of nonzero.values()) {
    if (ok) return true
  }
  return false
}

// =================================================================================================
// 3. 24-SLOT SIGNED TERNARY CELL WORDS (3^24 STATES PER DOCK)
// =================================================================================================

export type Trit = -1 | 0 | 1

export function createZeroWord24(): Int8Array {
  return new Int8Array(TERNARY_SLOTS)
}

export function encodeTernaryField(
  word: Int8Array,
  offset: number,
  width: number,
  value: number,
): void {
  const maxVal = 3 ** width
  if (offset < 0 || offset + width > TERNARY_SLOTS) {
    throw new Error(`Ternary field [${offset}, ${offset + width}) out of 24-slot bounds`)
  }
  if (!Number.isInteger(value) || value < 0 || value >= maxVal) {
    throw new Error(`Value ${value} out of ${width}-trit range [0, ${maxVal})`)
  }
  let v = value
  for (let i = 0; i < width; i++) {
    const d = v % 3 // 0, 1, 2 -> stored as signed trit -1, 0, +1
    word[offset + i] = d - 1
    v = Math.floor(v / 3)
  }
}

export function decodeTernaryField(word: Int8Array, offset: number, width: number): number {
  let out = 0
  let mul = 1
  for (let i = 0; i < width; i++) {
    const trit = word[offset + i] ?? 0
    out += (trit + 1) * mul
    mul *= 3
  }
  return out
}

export function encodeBinaryField(
  word: Int8Array,
  offset: number,
  bits: number,
  value: number,
): void {
  if (offset < 0 || offset + bits > TERNARY_SLOTS) {
    throw new Error(`Binary field [${offset}, ${offset + bits}) out of 24-slot bounds`)
  }
  if (!Number.isInteger(value) || value < 0 || value >= 1 << bits) {
    throw new Error(`Value ${value} out of ${bits}-bit range`)
  }
  for (let i = 0; i < bits; i++) {
    word[offset + i] = ((value >>> i) & 1) === 1 ? 1 : 0
  }
}

export function decodeBinaryField(word: Int8Array, offset: number, bits: number): number {
  let out = 0
  for (let i = 0; i < bits; i++) {
    if ((word[offset + i] ?? 0) > 0) {
      out |= 1 << i
    }
  }
  return out
}

// =================================================================================================
// 4. POTTER HYPERBOLIC ASSOCIATIVE MESH (COMPLETE SITDAC/ASC ENGINE ON {3,4,3,4})
// =================================================================================================

export interface ExtremumSearchResult {
  readonly value: number
  readonly responderDocks: readonly number[]
  readonly bitSliceSteps: number
  readonly waveBeats: number
}

export interface SibdexResult {
  readonly prevDock: number | null
  readonly prevValue: number | null
  readonly nextDock: number | null
  readonly nextValue: number | null
  readonly bitSliceSteps: number
  readonly waveBeats: number
}

export interface TripleClause {
  readonly objectOp: CmpOpCode
  readonly objectVal: number
  readonly attrOp: CmpOpCode
  readonly attrVal: number
  readonly valueOp: CmpOpCode
  readonly valueVal: number
}

export type AndNode =
  | {
      readonly kind: 'andif'
      readonly clause: (env: ReadonlyMap<string, number>) => TripleClause
      readonly child?: AndNode
      readonly andthen?: (
        responders: readonly number[],
        env: ReadonlyMap<string, number>,
      ) => void
    }
  | {
      readonly kind: 'andfor'
      readonly bindVar: string
      readonly bindField: 'object' | 'attribute' | 'value'
      readonly clause: (env: ReadonlyMap<string, number>) => TripleClause
      readonly child: AndNode
      readonly andthen?: (
        responders: readonly number[],
        env: ReadonlyMap<string, number>,
      ) => void
    }

export interface AndConsOptions {
  /** Test-only mutant hook: ignore BNR empty-responder failure and fire andthen anyway. */
  readonly corruptIgnoreBnr?: boolean
}

export interface AndConsResult {
  readonly succeeded: boolean
  readonly waveCount: number
  readonly totalWaveHops: number
  readonly bindingsMatched: number
}

export interface SimultaneousViewsOptions {
  /** Test-only mutant hook: skip the given nonempty proper subset bitmask. */
  readonly corruptSkipSubsetMask?: number
  /** Test-only mutant hook: drop the last active attribute mask slot in each query. */
  readonly corruptDropSlotMask?: boolean
}

export interface SimultaneousViewsReport {
  readonly nComponents: number
  readonly tritsPerComponent: number
  readonly expectedViews: number
  readonly viewsTested: number
  readonly viewsExact: number
  readonly resortsPerformed: number
  readonly pointerDerefs: number
  readonly hopsPerView: number
}

export interface ReversibleBaseCamReport {
  readonly nDocks: number
  readonly matchedDocks: readonly number[]
  readonly uncomputeResidualTags: number
  readonly ancillaBitsErased: number
  readonly wordsPreservedExact: boolean
  readonly bijectiveInverseExact: boolean
  readonly waveRoundTripHops: number
}

export interface EmergentAttractorReport {
  readonly radius: number
  readonly geodesicRadius: number
  readonly hypPatterns: number
  readonly flatD4Patterns: number
  readonly capacityRatioHypOverD4: number
  readonly minPairSep: number
  readonly cuesTested: number
  readonly recallAccuracy: number
  readonly meanInitialDist: number
  readonly meanFinalDist: number
  readonly meanContractionRatio: number
  readonly meanEnergyDrop: number
  readonly energyMonotoneAllSteps: boolean
}

export interface UnitaryControlReport {
  readonly hilbertDim: number
  readonly nBeats: number
  readonly fixedPointResidual: number
  readonly maxNormErr: number
  readonly initialDist: number
  readonly finalDist: number
  readonly maxDistDrift: number
  readonly contractionRatio: number
}

// Standard 24-trit universal triple layout: object [0..8), attribute [8..12), value [12..20), tag [20..24)
export const TRIPLE_LAYOUT = {
  objectOffset: 0,
  objectWidth: 8,
  attrOffset: 8,
  attrWidth: 4,
  valueOffset: 12,
  valueWidth: 8,
  tagOffset: 20,
  tagWidth: 4,
} as const

export class PotterHyperbolicAssociativeMesh {
  readonly ball: CoxeterBall3434
  readonly waveLatency: WaveLatencyReport
  private readonly words: Int8Array[]
  private readonly busy: Uint8Array
  private scope: Uint8Array
  private responders: Uint8Array
  private readonly scopeStack: Uint8Array[] = []
  private totalWavesCount = 0
  private totalWaveHopsCount = 0

  constructor(radius: 1 | 2 | 3) {
    this.ball = buildCoxeterBall3434(radius)
    this.waveLatency = measureHyperbolicWaveLatency(this.ball, 0)
    const n = this.ball.nDocks
    this.words = Array.from({ length: n }, () => createZeroWord24())
    this.busy = new Uint8Array(n)
    this.scope = new Uint8Array(n).fill(1)
    this.responders = new Uint8Array(n)
  }

  get nDocks(): number {
    return this.ball.nDocks
  }

  get totalWaves(): number {
    return this.totalWavesCount
  }

  get totalWaveHops(): number {
    return this.totalWaveHopsCount
  }

  private recordWave(waves = 1): number {
    this.totalWavesCount += waves
    const hops = waves * this.waveLatency.roundTripHops
    this.totalWaveHopsCount += hops
    return hops
  }

  wordOf(dockId: number): Int8Array {
    return at(this.words, dockId, 'dockId')
  }

  isBusy(dockId: number): boolean {
    return (this.busy[dockId] ?? 0) === 1
  }

  allocateDock(dockId: number, slots?: readonly Trit[]): void {
    const w = at(this.words, dockId, 'dockId')
    if (slots) {
      if (slots.length !== TERNARY_SLOTS) {
        throw new Error(`Expected ${TERNARY_SLOTS} trits, got ${slots.length}`)
      }
      for (let i = 0; i < TERNARY_SLOTS; i++) w[i] = at(slots, i)
    }
    this.busy[dockId] = 1
  }

  releaseDock(dockId: number): void {
    if (dockId >= 0 && dockId < this.nDocks) {
      this.busy[dockId] = 0
      this.responders[dockId] = 0
    }
  }

  writeTernaryField(dockId: number, offset: number, width: number, value: number): void {
    encodeTernaryField(at(this.words, dockId, 'dockId'), offset, width, value)
    this.busy[dockId] = 1
  }

  readTernaryField(dockId: number, offset: number, width: number): number {
    return decodeTernaryField(at(this.words, dockId, 'dockId'), offset, width)
  }

  writeBinaryField(dockId: number, offset: number, bits: number, value: number): void {
    encodeBinaryField(at(this.words, dockId, 'dockId'), offset, bits, value)
    this.busy[dockId] = 1
  }

  readBinaryField(dockId: number, offset: number, bits: number): number {
    return decodeBinaryField(at(this.words, dockId, 'dockId'), offset, bits)
  }

  writeTriple(dockId: number, obj: number, attr: number, value: number, tag = 0): void {
    const w = at(this.words, dockId, 'dockId')
    encodeTernaryField(w, TRIPLE_LAYOUT.objectOffset, TRIPLE_LAYOUT.objectWidth, obj)
    encodeTernaryField(w, TRIPLE_LAYOUT.attrOffset, TRIPLE_LAYOUT.attrWidth, attr)
    encodeTernaryField(w, TRIPLE_LAYOUT.valueOffset, TRIPLE_LAYOUT.valueWidth, value)
    encodeTernaryField(w, TRIPLE_LAYOUT.tagOffset, TRIPLE_LAYOUT.tagWidth, tag)
    this.busy[dockId] = 1
  }

  readTriple(dockId: number): { readonly object: number; readonly attribute: number; readonly value: number; readonly tag: number } {
    const w = at(this.words, dockId, 'dockId')
    return {
      object: decodeTernaryField(w, TRIPLE_LAYOUT.objectOffset, TRIPLE_LAYOUT.objectWidth),
      attribute: decodeTernaryField(w, TRIPLE_LAYOUT.attrOffset, TRIPLE_LAYOUT.attrWidth),
      value: decodeTernaryField(w, TRIPLE_LAYOUT.valueOffset, TRIPLE_LAYOUT.valueWidth),
      tag: decodeTernaryField(w, TRIPLE_LAYOUT.tagOffset, TRIPLE_LAYOUT.tagWidth),
    }
  }

  // -----------------------------------------------------------------------------------------------
  // SPR CYCLE: MASKED COMPARAND SEARCH, GLOBAL SOME/NONE OR WAVE (BNR), SCOPE STACK, ITERATION
  // -----------------------------------------------------------------------------------------------

  pushScope(): void {
    this.scopeStack.push(this.scope.slice())
  }

  setScope(mask: Uint8Array | readonly boolean[]): void {
    if (mask.length !== this.nDocks) {
      throw new Error(`Scope mask length ${mask.length} !== ${this.nDocks}`)
    }
    const next = new Uint8Array(this.nDocks)
    for (let i = 0; i < this.nDocks; i++) {
      const m = mask[i]
      next[i] = m === true || m === 1 ? 1 : 0
    }
    this.scope = next
  }

  setScopeFromResponders(): void {
    this.scope = this.responders.slice()
  }

  popScope(): void {
    const prev = this.scopeStack.pop()
    if (!prev) throw new Error('Scope stack underflow')
    this.scope = prev
  }

  resetScope(): void {
    this.scope.fill(1)
  }

  searchMasked(
    comparand: Int8Array | readonly Trit[],
    mask: readonly boolean[],
  ): { readonly responders: number[]; readonly some: boolean; readonly bnr: boolean; readonly waveHops: number } {
    if (comparand.length !== TERNARY_SLOTS || mask.length !== TERNARY_SLOTS) {
      throw new Error(`Masked search requires ${TERNARY_SLOTS}-slot comparand and mask`)
    }
    const hits: number[] = []
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 0 || this.scope[d] === 0) {
        this.responders[d] = 0
        continue
      }
      const w = at(this.words, d)
      let ok = true
      for (let s = 0; s < TERNARY_SLOTS; s++) {
        if (at(mask, s) && (w[s] ?? 0) !== (comparand[s] ?? 0)) {
          ok = false
          break
        }
      }
      this.responders[d] = ok ? 1 : 0
      if (ok) hits.push(d)
    }
    const waveHops = this.recordWave(1)
    const some = hits.length > 0
    return { responders: hits, some, bnr: !some, waveHops }
  }

  someResponders(): boolean {
    for (let d = 0; d < this.nDocks; d++) {
      if (this.responders[d] === 1) return true
    }
    return false
  }

  bnr(): boolean {
    return !this.someResponders()
  }

  getResponders(): number[] {
    const out: number[] = []
    for (let d = 0; d < this.nDocks; d++) {
      if (this.responders[d] === 1) out.push(d)
    }
    return out
  }

  // Canonical Coxeter-depth nearest responder selection (dock IDs are generated in BFS shell order).
  pickOne(): number | null {
    for (let d = 0; d < this.nDocks; d++) {
      if (this.responders[d] === 1) return d
    }
    return null
  }

  clearResponder(dockId: number): void {
    if (dockId >= 0 && dockId < this.nDocks) {
      this.responders[dockId] = 0
    }
  }

  iterateResponders(fn: (dockId: number) => void): number {
    let processed = 0
    while (true) {
      const next = this.pickOne()
      if (next === null) break
      fn(next)
      this.clearResponder(next)
      processed++
    }
    return processed
  }

  // -----------------------------------------------------------------------------------------------
  // BIT-SLICE CONSTANT-TIME EXTREMUM SEARCH (maxval, minval, maxdex, mindex) & sibdex/nxtdex/prvdex
  // -----------------------------------------------------------------------------------------------

  maxdex(offset: number, bits: number, omitBit?: number): ExtremumSearchResult {
    const resp = new Uint8Array(this.nDocks)
    for (let d = 0; d < this.nDocks; d++) {
      resp[d] = this.busy[d] === 1 && this.scope[d] === 1 ? 1 : 0
    }
    let steps = 0
    for (let b = bits - 1; b >= 0; b--) {
      if (omitBit !== undefined && b === omitBit) continue
      let hasOne = false
      for (let d = 0; d < this.nDocks; d++) {
        if (resp[d] === 1 && (at(this.words, d)[offset + b] ?? 0) > 0) {
          hasOne = true
          break
        }
      }
      if (hasOne) {
        for (let d = 0; d < this.nDocks; d++) {
          if (resp[d] === 1 && (at(this.words, d)[offset + b] ?? 0) <= 0) {
            resp[d] = 0
          }
        }
      }
      steps++
    }
    const waveBeats = this.recordWave(steps)
    this.responders = resp
    const docks = this.getResponders()
    const value = docks.length > 0 ? this.readBinaryField(at(docks, 0), offset, bits) : -1
    return { value, responderDocks: docks, bitSliceSteps: steps, waveBeats }
  }

  mindex(offset: number, bits: number, omitBit?: number): ExtremumSearchResult {
    const resp = new Uint8Array(this.nDocks)
    for (let d = 0; d < this.nDocks; d++) {
      resp[d] = this.busy[d] === 1 && this.scope[d] === 1 ? 1 : 0
    }
    let steps = 0
    for (let b = bits - 1; b >= 0; b--) {
      if (omitBit !== undefined && b === omitBit) continue
      let hasZero = false
      for (let d = 0; d < this.nDocks; d++) {
        if (resp[d] === 1 && (at(this.words, d)[offset + b] ?? 0) <= 0) {
          hasZero = true
          break
        }
      }
      if (hasZero) {
        for (let d = 0; d < this.nDocks; d++) {
          if (resp[d] === 1 && (at(this.words, d)[offset + b] ?? 0) > 0) {
            resp[d] = 0
          }
        }
      }
      steps++
    }
    const waveBeats = this.recordWave(steps)
    this.responders = resp
    const docks = this.getResponders()
    const value = docks.length > 0 ? this.readBinaryField(at(docks, 0), offset, bits) : -1
    return { value, responderDocks: docks, bitSliceSteps: steps, waveBeats }
  }

  maxval(offset: number, bits: number): number {
    return this.maxdex(offset, bits).value
  }

  minval(offset: number, bits: number): number {
    return this.mindex(offset, bits).value
  }

  // Hole-skipping nearest-greater responder search (gt filter wave -> mindex).
  nxtdex(offset: number, bits: number, threshold: number): ExtremumSearchResult {
    this.pushScope()
    const gtMask = new Uint8Array(this.nDocks)
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 1 && this.scope[d] === 1 && this.readBinaryField(d, offset, bits) > threshold) {
        gtMask[d] = 1
      }
    }
    const filterWaveBeats = this.recordWave(1)
    this.scope = gtMask
    const res = this.mindex(offset, bits)
    this.popScope()
    return {
      ...res,
      waveBeats: filterWaveBeats + res.waveBeats,
    }
  }

  // Hole-skipping nearest-smaller responder search (lt filter wave -> maxdex).
  prvdex(offset: number, bits: number, threshold: number): ExtremumSearchResult {
    this.pushScope()
    const ltMask = new Uint8Array(this.nDocks)
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 1 && this.scope[d] === 1 && this.readBinaryField(d, offset, bits) < threshold) {
        ltMask[d] = 1
      }
    }
    const filterWaveBeats = this.recordWave(1)
    this.scope = ltMask
    const res = this.maxdex(offset, bits)
    this.popScope()
    return {
      ...res,
      waveBeats: filterWaveBeats + res.waveBeats,
    }
  }

  sibdex(offset: number, bits: number, threshold: number): SibdexResult {
    const prv = this.prvdex(offset, bits, threshold)
    const nxt = this.nxtdex(offset, bits, threshold)
    return {
      prevDock: prv.responderDocks[0] ?? null,
      prevValue: prv.responderDocks.length > 0 ? prv.value : null,
      nextDock: nxt.responderDocks[0] ?? null,
      nextValue: nxt.responderDocks.length > 0 ? nxt.value : null,
      bitSliceSteps: prv.bitSliceSteps + nxt.bitSliceSteps,
      waveBeats: prv.waveBeats + nxt.waveBeats,
    }
  }

  // -----------------------------------------------------------------------------------------------
  // UNIVERSAL 3-BIT .cmp. MIXED-OPERATOR SWEEP
  // -----------------------------------------------------------------------------------------------

  cmpSweep(
    offset: number,
    width: number,
    encoding: 'ternary' | 'binary',
    queryVal: number,
    opCodeOrPerDock: CmpOpCode | readonly CmpOpCode[],
  ): { readonly responders: number[]; readonly waveHops: number } {
    const hits: number[] = []
    const isPerDock = Array.isArray(opCodeOrPerDock)
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 0 || this.scope[d] === 0) {
        this.responders[d] = 0
        continue
      }
      const cellVal =
        encoding === 'ternary'
          ? this.readTernaryField(d, offset, width)
          : this.readBinaryField(d, offset, width)
      const op = isPerDock ? at(opCodeOrPerDock, d) : (opCodeOrPerDock as CmpOpCode)
      const ok = cmpEval(op, cellVal, queryVal)
      this.responders[d] = ok ? 1 : 0
      if (ok) hits.push(d)
    }
    const waveHops = this.recordWave(1)
    return { responders: hits, waveHops }
  }

  // -----------------------------------------------------------------------------------------------
  // MULTI-WAVE andif / andfor / andcons CROSS-ROW SEMANTIC JOIN ENGINE
  // -----------------------------------------------------------------------------------------------

  private searchTripleClause(clause: TripleClause): number[] {
    const hits: number[] = []
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 0 || this.scope[d] === 0) {
        this.responders[d] = 0
        continue
      }
      const t = this.readTriple(d)
      const ok =
        cmpEval(clause.objectOp, t.object, clause.objectVal) &&
        cmpEval(clause.attrOp, t.attribute, clause.attrVal) &&
        cmpEval(clause.valueOp, t.value, clause.valueVal)
      this.responders[d] = ok ? 1 : 0
      if (ok) hits.push(d)
    }
    this.recordWave(1)
    return hits
  }

  private restoreResponders(docks: readonly number[]): void {
    this.responders.fill(0)
    for (let i = 0; i < docks.length; i++) {
      this.responders[at(docks, i)] = 1
    }
  }

  andcons(root: AndNode, opts?: AndConsOptions): AndConsResult {
    const corruptIgnoreBnr = opts?.corruptIgnoreBnr === true
    const startWaves = this.totalWavesCount
    const startHops = this.totalWaveHopsCount
    let bindingsMatched = 0

    const evalNode = (node: AndNode, env: ReadonlyMap<string, number>): boolean => {
      const clause = node.clause(env)
      const savedResponders = this.searchTripleClause(clause)
      if (savedResponders.length === 0 && !corruptIgnoreBnr) {
        return false // BNR: fail path, zero andthen actions run
      }
      if (node.kind === 'andif') {
        const ok = node.child ? evalNode(node.child, env) : savedResponders.length > 0 || corruptIgnoreBnr
        if (!ok && !corruptIgnoreBnr) return false
        this.restoreResponders(savedResponders)
        if (node.andthen) {
          node.andthen(savedResponders, env)
        }
        return ok || corruptIgnoreBnr
      }
      // andfor: iterative OR over responder bindings
      let anySuccess = false
      const succeedingResponders: number[] = []
      for (const dockId of savedResponders) {
        const t = this.readTriple(dockId)
        const boundVal =
          node.bindField === 'object'
            ? t.object
            : node.bindField === 'attribute'
              ? t.attribute
              : t.value
        const nextEnv = new Map(env)
        nextEnv.set(node.bindVar, boundVal)
        if (evalNode(node.child, nextEnv)) {
          anySuccess = true
          bindingsMatched++
          succeedingResponders.push(dockId)
        }
      }
      if (!anySuccess && !corruptIgnoreBnr) return false
      this.restoreResponders(succeedingResponders)
      if (node.andthen) {
        node.andthen(succeedingResponders, env)
      }
      return anySuccess || corruptIgnoreBnr
    }

    const succeeded = evalNode(root, new Map())
    return {
      succeeded,
      waveCount: this.totalWavesCount - startWaves,
      totalWaveHops: this.totalWaveHopsCount - startHops,
      bindingsMatched,
    }
  }

  // -----------------------------------------------------------------------------------------------
  // SIMULTANEOUS 2^n - 2 MULTI-VIEW RECALL WITHOUT RE-SORTING OR POINTERS
  // -----------------------------------------------------------------------------------------------

  queryAllSimultaneousViews(
    nComponents: number,
    tritsPerComponent: number,
    probeDockId: number,
    opts?: SimultaneousViewsOptions,
  ): SimultaneousViewsReport {
    if (nComponents < 2 || nComponents * tritsPerComponent > TERNARY_SLOTS) {
      throw new Error(`Invalid multi-view layout: ${nComponents} x ${tritsPerComponent} > 24`)
    }
    const probeWord = at(this.words, probeDockId, 'probeDockId')
    const probeVals = Array.from({ length: nComponents }, (_, c) =>
      decodeTernaryField(probeWord, c * tritsPerComponent, tritsPerComponent),
    )

    const expectedViews = (1 << nComponents) - 2
    let viewsTested = 0
    let viewsExact = 0

    for (let subsetMask = 1; subsetMask < (1 << nComponents) - 1; subsetMask++) {
      if (opts?.corruptSkipSubsetMask !== undefined && subsetMask === opts.corruptSkipSubsetMask) {
        continue
      }
      viewsTested++
      const comparand = createZeroWord24()
      const slotMask = new Array<boolean>(TERNARY_SLOTS).fill(false)
      let lastMaskedSlot = -1
      for (let c = 0; c < nComponents; c++) {
        if (((subsetMask >>> c) & 1) === 1) {
          encodeTernaryField(comparand, c * tritsPerComponent, tritsPerComponent, at(probeVals, c))
          for (let s = c * tritsPerComponent; s < (c + 1) * tritsPerComponent; s++) {
            slotMask[s] = true
            lastMaskedSlot = s
          }
        }
      }
      if (opts?.corruptDropSlotMask === true && lastMaskedSlot >= 0) {
        slotMask[lastMaskedSlot] = false
      }
      const res = this.searchMasked(comparand, slotMask)

      // Independent reference check directly against untouched dock fields
      const refHits: number[] = []
      for (let d = 0; d < this.nDocks; d++) {
        if (this.busy[d] === 0 || this.scope[d] === 0) continue
        let ok = true
        for (let c = 0; c < nComponents; c++) {
          if (
            ((subsetMask >>> c) & 1) === 1 &&
            this.readTernaryField(d, c * tritsPerComponent, tritsPerComponent) !== at(probeVals, c)
          ) {
            ok = false
            break
          }
        }
        if (ok) refHits.push(d)
      }

      if (
        res.responders.length > 0 &&
        res.responders.length === refHits.length &&
        res.responders.every((v, idx) => v === refHits[idx])
      ) {
        viewsExact++
      }
    }

    return {
      nComponents,
      tritsPerComponent,
      expectedViews,
      viewsTested,
      viewsExact,
      resortsPerformed: 0,
      pointerDerefs: 0,
      hopsPerView: this.waveLatency.roundTripHops,
    }
  }

  // -----------------------------------------------------------------------------------------------
  // TWO-FLAVOR COMPARISON: BASE REVERSIBLE CAM vs EMERGENT HYPERBOLIC ATTRACTOR vs UNITARY CONTROL
  // -----------------------------------------------------------------------------------------------

  /**
   * Genuine 3-register Bennett compute-copy-uncompute reversible CAM cycle:
   *   (words, ancilla, output)
   *     --G_compute-->   (words, ancilla ^ match, output)
   *     --G_copy-->      (words, ancilla ^ match, output ^ ancilla)
   *     --G_uncompute--> (words, ancilla,         output ^ match)
   * Then runs the explicit inverse B^{-1} = G_compute o G_copy o G_uncompute on the resulting
   * state to verify exact bijective recovery of (words, 0, 0) across every dock.
   */
  runReversibleBaseCamCycle(
    fieldOffset: number,
    fieldWidth: number,
    targetValue: number,
    opts?: { readonly skipUncompute?: boolean },
  ): ReversibleBaseCamReport {
    const skipUncompute = opts?.skipUncompute === true
    const wordsInit = this.words.map((w) => w.slice())
    const ancilla = new Uint8Array(this.nDocks)
    const output = new Uint8Array(this.nDocks)

    const comparand = createZeroWord24()
    encodeTernaryField(comparand, fieldOffset, fieldWidth, targetValue)
    const mask = new Array<boolean>(TERNARY_SLOTS).fill(false)
    for (let s = fieldOffset; s < fieldOffset + fieldWidth; s++) mask[s] = true

    const applyGCompute = (anc: Uint8Array): void => {
      for (let d = 0; d < this.nDocks; d++) {
        if (this.busy[d] === 0 || this.scope[d] === 0) continue
        const w = at(this.words, d)
        let ok = true
        for (let s = 0; s < TERNARY_SLOTS; s++) {
          if (at(mask, s) && (w[s] ?? 0) !== (comparand[s] ?? 0)) {
            ok = false
            break
          }
        }
        if (ok) {
          anc[d] = (anc[d] ?? 0) ^ 1
        }
      }
    }

    const applyGCopy = (anc: Uint8Array, out: Uint8Array): void => {
      for (let d = 0; d < this.nDocks; d++) {
        out[d] = (out[d] ?? 0) ^ (anc[d] ?? 0)
      }
    }

    // Forward 3-register Bennett cycle: G_compute -> G_copy -> G_uncompute
    applyGCompute(ancilla)
    this.recordWave(1)
    applyGCopy(ancilla, output)
    if (!skipUncompute) {
      applyGCompute(ancilla)
      this.recordWave(1)
    }

    const matchedDocks: number[] = []
    let uncomputeResidualTags = 0
    for (let d = 0; d < this.nDocks; d++) {
      if (output[d] === 1) matchedDocks.push(d)
      if (ancilla[d] !== 0) uncomputeResidualTags++
    }
    const ancillaBitsErased = uncomputeResidualTags

    let wordsPreservedExact = true
    for (let d = 0; d < this.nDocks; d++) {
      const wNow = at(this.words, d)
      const wOld = at(wordsInit, d)
      for (let s = 0; s < TERNARY_SLOTS; s++) {
        if (wNow[s] !== wOld[s]) {
          wordsPreservedExact = false
          break
        }
      }
      if (!wordsPreservedExact) break
    }

    // Explicit bijective inverse B^{-1} = G_compute o G_copy o G_uncompute
    const invAncilla = ancilla.slice()
    const invOutput = output.slice()
    applyGCompute(invAncilla)
    applyGCopy(invAncilla, invOutput)
    applyGCompute(invAncilla)

    let bijectiveInverseExact = wordsPreservedExact
    for (let d = 0; d < this.nDocks; d++) {
      if (invAncilla[d] !== 0 || invOutput[d] !== 0) {
        bijectiveInverseExact = false
        break
      }
    }

    return {
      nDocks: this.nDocks,
      matchedDocks,
      uncomputeResidualTags,
      ancillaBitsErased,
      wordsPreservedExact,
      bijectiveInverseExact,
      waveRoundTripHops: this.waveLatency.roundTripHops,
    }
  }

  runEmergentHyperbolicAttractorMemory(opts?: {
    readonly cuesTested?: number
    readonly etaCue?: number
    readonly beta?: number
    readonly steps?: number
    readonly seed?: bigint
  }): EmergentAttractorReport {
    const cuesTested = Math.min(opts?.cuesTested ?? 48, this.nDocks)
    const etaCue = opts?.etaCue ?? 0.45
    const beta = opts?.beta ?? 10.0
    const steps = opts?.steps ?? 8
    const rng = new DeterministicMixer(opts?.seed ?? 0x4b524f544f560001n ^ BigInt(this.ball.radius))

    const patterns: readonly Vec5Float[] = this.ball.centers
    const flatD4Count = countFlatD4EuclideanBall(this.ball.radius)

    const hypChordSq = (u: Vec5Float, v: Vec5Float): number => {
      const d0 = u[0] - v[0]
      const d1 = u[1] - v[1]
      const d2 = u[2] - v[2]
      const d3 = u[3] - v[3]
      const d4 = u[4] - v[4]
      return Math.max(0.0, d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 - d4 * d4)
    }

    const minkDotH4 = (u: Vec5Float, v: Vec5Float): number => -1.0 - 0.5 * hypChordSq(u, v)

    const hypDist = (u: Vec5Float, v: Vec5Float): number =>
      2.0 * Math.asinh(0.5 * Math.sqrt(hypChordSq(u, v)))

    // Exact Minkowski-inner-product Ramsauer/Krotov energy on H^4:
    // E_H(q) = -(1 / beta) ln sum_mu exp(beta * B(q, p_mu))
    const energy = (q: Vec5Float): number => {
      let maxB = Number.NEGATIVE_INFINITY
      for (let i = 0; i < patterns.length; i++) {
        const b = minkDotH4(q, at(patterns, i))
        if (b > maxB) maxB = b
      }
      let sumExp = 0
      for (let i = 0; i < patterns.length; i++) {
        const b = minkDotH4(q, at(patterns, i))
        sumExp += Math.exp(beta * (b - maxB))
      }
      return -maxB - Math.log(sumExp) / beta
    }

    // Exact MM/CCCP Lorentz-centroid step for E_H(q) with cancellation-free p_best + delta normalization
    const descentStep = (q: Vec5Float): Vec5Float => {
      let maxB = Number.NEGATIVE_INFINITY
      let bestIdx = 0
      for (let i = 0; i < patterns.length; i++) {
        const b = minkDotH4(q, at(patterns, i))
        if (b > maxB) {
          maxB = b
          bestIdx = i
        }
      }
      const pBest = at(patterns, bestIdx)
      let dn0 = 0
      let dn1 = 0
      let dn2 = 0
      let dn3 = 0
      let dn4 = 0
      let chordNum = 0
      let wSum = 0
      for (let i = 0; i < patterns.length; i++) {
        const p = at(patterns, i)
        const b = minkDotH4(q, p)
        const w = Math.exp(beta * (b - maxB))
        if (w > 1e-300) {
          wSum += w
          if (i !== bestIdx) {
            const d0 = p[0] - pBest[0]
            const d1 = p[1] - pBest[1]
            const d2 = p[2] - pBest[2]
            const d3 = p[3] - pBest[3]
            const d4 = p[4] - pBest[4]
            dn0 += w * d0
            dn1 += w * d1
            dn2 += w * d2
            dn3 += w * d3
            dn4 += w * d4
            chordNum += w * Math.max(0.0, d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3 - d4 * d4)
          }
        }
      }
      const delta: Vec5Float = [dn0 / wSum, dn1 / wSum, dn2 / wSum, dn3 / wSum, dn4 / wSum]
      const negBaa = Math.max(1.0, 1.0 + chordNum / wSum - minkowskiDot(delta, delta))
      const norm = Math.sqrt(negBaa)
      const o0 = (pBest[0] + delta[0]) / norm
      const o1 = (pBest[1] + delta[1]) / norm
      const o2 = (pBest[2] + delta[2]) / norm
      const o3 = (pBest[3] + delta[3]) / norm
      const o4 = Math.sqrt(1.0 + o0 * o0 + o1 * o1 + o2 * o2 + o3 * o3)
      return [o0, o1, o2, o3, o4]
    }

    const makeCue = (target: Vec5Float): Vec5Float => {
      const raw: [number, number, number, number, number] = [
        rng.nextF64() * 2 - 1,
        rng.nextF64() * 2 - 1,
        rng.nextF64() * 2 - 1,
        rng.nextF64() * 2 - 1,
        rng.nextF64() * 2 - 1,
      ]
      const proj = minkowskiDot(raw, target)
      const tang: [number, number, number, number, number] = [
        raw[0] + proj * target[0],
        raw[1] + proj * target[1],
        raw[2] + proj * target[2],
        raw[3] + proj * target[3],
        raw[4] + proj * target[4],
      ]
      const tNorm = Math.sqrt(Math.max(1e-18, minkowskiDot(tang, tang)))
      const ch = Math.cosh(etaCue)
      const sh = Math.sinh(etaCue)
      const c0 = ch * target[0] + sh * (tang[0] / tNorm)
      const c1 = ch * target[1] + sh * (tang[1] / tNorm)
      const c2 = ch * target[2] + sh * (tang[2] / tNorm)
      const c3 = ch * target[3] + sh * (tang[3] / tNorm)
      const c4 = Math.sqrt(1.0 + c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3)
      return [c0, c1, c2, c3, c4]
    }

    let hits = 0
    let initSum = 0
    let finalSum = 0
    let eDropSum = 0
    let energyMonotoneAllSteps = true

    for (let c = 0; c < cuesTested; c++) {
      const targetIdx = Math.floor((c * patterns.length) / cuesTested)
      const target = at(patterns, targetIdx)
      let q = makeCue(target)
      const d0 = hypDist(q, target)
      const e0 = energy(q)
      let ePrev = e0
      for (let s = 0; s < steps; s++) {
        q = descentStep(q)
        const eNow = energy(q)
        if (eNow > ePrev + 1e-13) {
          energyMonotoneAllSteps = false
        }
        ePrev = eNow
      }
      const df = hypDist(q, target)
      const ef = ePrev
      if (!(ef < e0)) {
        energyMonotoneAllSteps = false
      }
      initSum += d0
      finalSum += df
      eDropSum += e0 - ef
      if (df < 1e-3) hits++
    }

    return {
      radius: this.ball.radius,
      geodesicRadius: this.ball.radius * MIN_HYPERBOLIC_CELL_SEP,
      hypPatterns: patterns.length,
      flatD4Patterns: flatD4Count,
      capacityRatioHypOverD4: patterns.length / flatD4Count,
      minPairSep: MIN_HYPERBOLIC_CELL_SEP,
      cuesTested,
      recallAccuracy: hits / cuesTested,
      meanInitialDist: initSum / cuesTested,
      meanFinalDist: finalSum / cuesTested,
      meanContractionRatio: finalSum / initSum,
      meanEnergyDrop: eDropSum / cuesTested,
      energyMonotoneAllSteps,
    }
  }
}

export function countFlatD4EuclideanBall(maxRadiusSteps: number): number {
  const rLim = maxRadiusSteps * 2
  const rSqMax = 2 * maxRadiusSteps * maxRadiusSteps
  let count = 0
  for (let x0 = -rLim; x0 <= rLim; x0++) {
    for (let x1 = -rLim; x1 <= rLim; x1++) {
      for (let x2 = -rLim; x2 <= rLim; x2++) {
        for (let x3 = -rLim; x3 <= rLim; x3++) {
          if (((x0 + x1 + x2 + x3) & 1) !== 0) continue
          if (x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 <= rSqMax) {
            count++
          }
        }
      }
    }
  }
  return count
}

export function runUnitaryZeroAttractorControl(opts?: {
  readonly eta?: number
  readonly nBeats?: number
  readonly coinGain?: number
}): UnitaryControlReport {
  const eta = opts?.eta ?? 0.45
  const nBeats = opts?.nBeats ?? 64
  const coinGain = opts?.coinGain ?? 1.0
  const b1 = buildCoxeterBall3434(1)
  const nDocks = b1.nDocks // 25
  const dim = nDocks * 24 // 600

  // Exact involutive port-reflection shift on B_1 x 24
  const portTarget = new Int32Array(dim)
  for (let d = 0; d < nDocks; d++) {
    const wd = at(b1.words, d)
    for (let g = 0; g < 24; g++) {
      const nw = reduceCartierFoata([...wd, g])
      const srcIdx = d * 24 + g
      const nbr = b1.keyToId.get(packCfKey(nw))
      if (nbr !== undefined) {
        portTarget[srcIdx] = nbr * 24 + g
      } else {
        const opp = at(ANTIPODE24, g)
        const nwOpp = reduceCartierFoata([...wd, opp])
        if (b1.keyToId.has(packCfKey(nwOpp))) {
          portTarget[srcIdx] = srcIdx
        } else {
          portTarget[srcIdx] = d * 24 + opp
        }
      }
    }
  }

  const stepUnitary = (state: Float64Array): Float64Array => {
    const coined = new Float64Array(dim)
    for (let d = 0; d < nDocks; d++) {
      const base = d * 24
      let sum = 0
      for (let p = 0; p < 24; p++) sum += state[base + p]!
      const mean2 = (2 / 24) * sum
      for (let p = 0; p < 24; p++) {
        coined[base + p] = coinGain * (mean2 - state[base + p]!)
      }
    }
    const next = new Float64Array(dim)
    for (let i = 0; i < dim; i++) {
      next[portTarget[i]!] = coined[i]!
    }
    return next
  }

  const l2Dist = (a: Float64Array, b: Float64Array): number => {
    let s = 0
    for (let i = 0; i < a.length; i++) {
      const df = a[i]! - b[i]!
      s += df * df
    }
    return Math.sqrt(s)
  }

  const l2Norm = (a: Float64Array): number => {
    let s = 0
    for (let i = 0; i < a.length; i++) s += a[i]! * a[i]!
    return Math.sqrt(s)
  }

  const phiStar = new Float64Array(dim).fill(1 / Math.sqrt(dim))
  const uPhi = stepUnitary(phiStar)
  const fixedPointResidual = l2Dist(phiStar, uPhi)

  const rng = new DeterministicMixer(0x554e495441525931n)
  const delta = new Float64Array(dim)
  let mean = 0
  for (let i = 0; i < dim; i++) {
    delta[i] = rng.nextF64() * 2 - 1
    mean += delta[i]!
  }
  mean /= dim
  let dNormSq = 0
  for (let i = 0; i < dim; i++) {
    delta[i] = delta[i]! - mean
    dNormSq += delta[i]! * delta[i]!
  }
  const dNorm = Math.sqrt(dNormSq)
  for (let i = 0; i < dim; i++) delta[i] = delta[i]! / dNorm

  const c = Math.cos(eta)
  const s = Math.sin(eta)
  let psi = new Float64Array(dim)
  for (let i = 0; i < dim; i++) psi[i] = c * phiStar[i]! + s * delta[i]!

  const initialDist = l2Dist(psi, phiStar)
  let maxNormErr = Math.abs(l2Norm(psi) - 1)
  let maxDistDrift = 0

  for (let b = 0; b < nBeats; b++) {
    psi = stepUnitary(psi)
    const ne = Math.abs(l2Norm(psi) - 1)
    if (ne > maxNormErr) maxNormErr = ne
    const dNow = l2Dist(psi, phiStar)
    const drift = Math.abs(dNow - initialDist)
    if (drift > maxDistDrift) maxDistDrift = drift
  }

  const finalDist = l2Dist(psi, phiStar)
  return {
    hilbertDim: dim,
    nBeats,
    fixedPointResidual,
    maxNormErr,
    initialDist,
    finalDist,
    maxDistDrift,
    contractionRatio: finalDist / initialDist,
  }
}
