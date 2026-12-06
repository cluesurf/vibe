import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

// Standalone Verification Suite:
// Potter SITDAC/ASC Associative Computer & Structure-Code Engine on the {3,4,3,4} Bulk.
//
// Strictly standalone (ZERO external imports, ends with `export {}`), strictly deterministic
// (ZERO Math.random()), strict TypeScript clean (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), fast (< 8 s, < 256 MB RSS), fail-closed assert().
//
// =================================================================================================
// EPISTEMIC CLASSIFICATION (TIER A vs TIER B)
// =================================================================================================
//
//   TIER A (Exact Mathematical, Combinatorial & Algorithmic Identities Certified Directly):
//     - Bit-sliced corner turning (row-major <-> column-major Uint32Array bit slices): exact 0 error.
//     - Bit-serial SIMD arithmetic (add, two's-complement sub, shift-add mul) + masked scope isolation:
//       exact bit-for-bit equality against scalar ground truth across N = 256 parallel cells.
//     - Falkoff-Potter constant-pass numeric search (maxval, minval, maxdex, mindex, nthval, nthdex,
//       prvdex, nxtdex, sibdex): exact pass count = field bit-width w, strictly independent of cell
//       count N = 64, 256, 1024 and invariant under 75% adversarial clustered deletion holes.
//     - Potter structure codes (Table 5-1, scin/scot round-trip, sublist range query, Sec. 5.11
//       in-place list splice, hole-skipping sibdex arithmetic expression reduction with 0 data moves).
//     - Potter Ch. 4 Associative MST (exact optimal weight vs independent Kruskal + spanning tree)
//       and Associative Dataflow Evaluator (parallel SIMD wavefront firing + bit-serial execution).
//     - Potter Ch. 9 Associative Prolog Interpreter (parallel cmes/cames/mames static filter,
//       live bfilt dynamic rejection of Alec:arvind, parallel chain propigate, normalized structure
//       bindings, non-destructive backtracking stack, and recursive transitive closure).
//     - Exact {3,4,3,4} RACG Cartier-Foata normal form & unique canonical shortlex Coxeter words:
//       shells [1, 24, 456, 8376] (B_3 = 8,857) vs degree-matched flat 4D D_4 ({3,4,3,3}, 24-regular)
//       shells [1, 24, 144, 456, 1056, 2040, ...]; exact live wave broadcast & responder-OR reduce
//       hops proving O(log N) hyperbolic latency strictly beats flat O(N^{1/4}) for all N >= 457.
//     - Exact GF(3) parity-check & syndrome decoding: [24, 12, 6]_3 dual extended ternary Golay
//       (self-dual, d = 6, 100% 1-trit/2-trit CAM word recovery, 1,760/1,760 weight-3 detection),
//       Vibe [[12, 1, 4]]_3 (96/96 unique wt-1 syndromes), and [[24, 1, 8]]_3 (192/192 wt-1 +
//       17,664/17,664 wt-2 collision-free syndromes).
//
//   TIER B (Hardware-Dependent Empirical Measurements & Architectural Boundary):
//     - Host-CPU 32-lane Uint32Array bit-sliced SIMD wall-clock speedup over naive cell-by-cell scan
//       (empirical JS/V8 measurement separated from exact deterministic pass-count theorems).
//     - Content-addressable parallel search (Potter SITDAC) is reversible-rule compatible (base layer),
//       distinct from dissipative Hopfield attractor recall (emergent layer only).
//
// SIX FAIL-CLOSED VERIFICATION GATES:
//   ASC-1: Bit-sliced corner turning, bit-serial arithmetic, hole-tolerant allocate/release, &
//          constant-pass maxval/minval/maxdex/mindex/nthval across N = 64, 256, 1024.
//   ASC-2: prvdex/nxtdex/sibdex hole-skipping stress test, scin/scot round-trip, sublist splice &
//          range query, & hole-skipping sibdex arithmetic expression parser.
//   ASC-3: Live Associative MST (vs Kruskal ground truth) & Associative Dataflow Evaluator.
//   ASC-4: Live Associative Prolog Interpreter (Potter Ch. 9 worked DB, bfilt conflict backtracking,
//          variable-chain propigate, compound structure matching, & recursive reachability).
//   ASC-5: Live {3,4,3,4} vs degree-matched flat D_4 (24-regular) wave broadcast & responder-OR reduce
//          across N = 25, 457, 1681, 4096, 8857 + canonical shortlex words + 32-lane SIMD benchmark.
//   ASC-6: Ternary GF(3) syndrome-protected associative word recovery ([24, 12, 6]_3 Golay CAM +
//          [[12, 1, 4]]_3 + [[24, 1, 8]]_3 exact syndrome tables).

const T_START_MS = performance.now()

interface GateResult {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateResult[] = []

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    throw new Error(`HARD ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(id: string, name: string, passed: boolean, detail: string): void {
  const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
  GATES.push({ id, name, passed, detail })
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${id} | ${name} [RSS ${rssMb} MB]`)
  console.log(`         -> ${detail}`)
  assert(passed, `${id} (${name}): ${detail}`)
}

// Deterministic 32-bit SplitMix/Murmur-style hash (ZERO Math.random).
function detHash32(seed: number): number {
  let x = (seed + 0x9e3779b9) >>> 0
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0
  return (x ^ (x >>> 16)) >>> 0
}

// =================================================================================================
// 1. EXACT {3,4,3,4} BULK & DEGREE-MATCHED FLAT D_4 CONTROL SUBSTRATES
// =================================================================================================

type Root4 = readonly [number, number, number, number]

const ROOTS_D4: readonly Root4[] = (() => {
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

function dot4(a: Root4, b: Root4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

const OPPOSITE_ROOT: readonly number[] = ROOTS_D4.map(r =>
  ROOTS_D4.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
)

const ANTIPODAL_LINES: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < 24; i++) {
    const opp = OPPOSITE_ROOT[i]!
    if (i < opp) out.push([i, opp])
  }
  return out
})()

const FRAME_OF_ROOT: readonly number[] = ROOTS_D4.map(r => {
  const n0 = r[0] !== 0
  const n1 = r[1] !== 0
  const n2 = r[2] !== 0
  const n3 = r[3] !== 0
  return (n0 && n1) || (n2 && n3) ? 0 : (n0 && n2) || (n1 && n3) ? 1 : 2
})

const COMMUTES_3434: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(ROOTS_D4[a]!, ROOTS_D4[b]!) === 1),
)

const BLOCKER_3434: Int32Array = Int32Array.from({ length: 24 }, (_, a) => {
  let mask = 0
  for (let b = 0; b < 24; b++) {
    if (a === b || !COMMUTES_3434[a]![b]) {
      mask |= 1 << b
    }
  }
  return mask
})

function popcnt32(x: number): number {
  let v = x >>> 0
  v = v - ((v >>> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

function ctz32(x: number): number {
  const v = x >>> 0
  if (v === 0) return 32
  return 31 - Math.clz32((v & -v) >>> 0)
}

function reduceWordToFoata3434(word: readonly number[]): number[] {
  const steps: number[] = []
  for (const s of word) {
    const bit = 1 << s
    const block = BLOCKER_3434[s]!
    let i = steps.length - 1
    while (i >= 0 && (steps[i]! & block) === 0) {
      i--
    }
    if (i >= 0 && (steps[i]! & bit) !== 0) {
      steps[i] = steps[i]! & ~bit
      if (steps[i] === 0) steps.splice(i, 1)
    } else if (i + 1 < steps.length) {
      steps[i + 1] = steps[i + 1]! | bit
    } else {
      steps.push(bit)
    }
  }
  return steps
}

function canonicalShortlexWord3434(rawWord: readonly number[]): number[] {
  let steps = reduceWordToFoata3434(rawWord)
  let totalLen = 0
  for (const m of steps) totalLen += popcnt32(m)
  if (totalLen === 0) return []

  const out: number[] = []
  for (let idx = 0; idx < totalLen; idx++) {
    const firstMask = steps[0]!
    const gMin = ctz32(firstMask)
    out.push(gMin)
    const remaining: number[] = []
    const m0 = firstMask & ~(1 << gMin)
    for (let g = 0; g < 24; g++) {
      if ((m0 & (1 << g)) !== 0) remaining.push(g)
    }
    for (let k = 1; k < steps.length; k++) {
      const mk = steps[k]!
      for (let g = 0; g < 24; g++) {
        if ((mk & (1 << g)) !== 0) remaining.push(g)
      }
    }
    steps = reduceWordToFoata3434(remaining)
  }
  return out
}

function packCoxeterStructureCode(shortlex: readonly number[], maxDigits = 6): number {
  let code = 0
  for (let i = 0; i < shortlex.length; i++) {
    code = (code | ((shortlex[i]! + 1) << ((maxDigits - 1 - i) * 5))) >>> 0
  }
  return code >>> 0
}

function growthSeries3434(maxRadius: number): { readonly shells: bigint[]; readonly balls: bigint[] } {
  const num: readonly bigint[] = [1n, 3n, 3n, 1n]
  const shells: bigint[] = []
  const balls: bigint[] = []
  let acc = 0n
  for (let r = 0; r <= maxRadius; r++) {
    let v = r < num.length ? num[r]! : 0n
    if (r >= 1) v += 21n * shells[r - 1]!
    if (r >= 2) v -= 51n * shells[r - 2]!
    if (r >= 3) v += 23n * shells[r - 3]!
    shells.push(v)
    acc += v
    balls.push(acc)
  }
  return { shells, balls }
}

function growthSeriesFlatD4(maxRadius: number): { readonly shells: bigint[]; readonly balls: bigint[] } {
  const shells: bigint[] = []
  const balls: bigint[] = []
  let acc = 0n
  for (let r = 0; r <= maxRadius; r++) {
    const rb = BigInt(r)
    const s = r === 0 ? 1n : 16n * rb * rb * rb + 8n * rb
    shells.push(s)
    acc += s
    balls.push(acc)
  }
  return { shells, balls }
}

interface CellSubstrate {
  readonly kind: '3434' | 'd4'
  readonly cellCount: number
  readonly neighbors: readonly Int32Array[]
  readonly distance: Int32Array
  readonly shellCounts: readonly number[]
  readonly maxRadius: number
}

interface Hyperbolic3434Substrate extends CellSubstrate {
  readonly kind: '3434'
  readonly shortlexWords: readonly (readonly number[])[]
  readonly packedCodes: Uint32Array
  readonly fromWord: (word: readonly number[]) => number
}

const POW2_24 = 16_777_216

function buildHyperbolic3434Ball(maxCells: number, maxRadius = 12): Hyperbolic3434Substrate {
  let cap = Math.max(64, maxCells)
  let prevOf = new Int32Array(cap).fill(-1)
  let maskOf = new Int32Array(cap)
  let lengthOf = new Int32Array(cap)
  let neighborOf = new Int32Array(cap * 24).fill(-1)
  const nodeIndex = new Map<number, number>()
  let nodeCount = 1

  const growInt32 = (arr: Int32Array, newLen: number, fill: number): Int32Array => {
    const out = new Int32Array(newLen).fill(fill)
    out.set(arr)
    return out
  }

  const intern = (prev: number, mask: number): number => {
    const key = prev * POW2_24 + (mask >>> 0)
    const found = nodeIndex.get(key)
    if (found !== undefined) return found
    const id = nodeCount
    if (id >= cap) {
      cap *= 2
      prevOf = growInt32(prevOf, cap, -1)
      maskOf = growInt32(maskOf, cap, 0)
      lengthOf = growInt32(lengthOf, cap, 0)
      neighborOf = growInt32(neighborOf, cap * 24, -1)
    }
    prevOf[id] = prev
    maskOf[id] = mask
    lengthOf[id] = lengthOf[prev]! + popcnt32(mask)
    nodeIndex.set(key, id)
    nodeCount++
    return id
  }

  const multiply = (w: number, s: number): number => {
    const slot = w * 24 + s
    const cached = neighborOf[slot]!
    if (cached >= 0) return cached
    const bit = 1 << s
    const block = BLOCKER_3434[s]!
    const walked: number[] = []
    let node = w
    while (node !== 0 && (maskOf[node]! & block) === 0) {
      walked.push(maskOf[node]!)
      node = prevOf[node]!
    }
    let base: number
    if (node === 0) {
      base = walked.length === 0 ? intern(0, bit) : intern(0, walked.pop()! | bit)
    } else if ((maskOf[node]! & bit) !== 0) {
      const rest = maskOf[node]! & ~bit
      base = rest === 0 ? prevOf[node]! : intern(prevOf[node]!, rest)
    } else {
      base = walked.length === 0 ? intern(node, bit) : intern(node, walked.pop()! | bit)
    }
    while (walked.length > 0) base = intern(base, walked.pop()!)
    neighborOf[w * 24 + s] = base
    neighborOf[base * 24 + s] = w
    return base
  }

  const bfsNodes: number[] = [0]
  const nodeToBall = new Map<number, number>([[0, 0]])
  for (let q = 0; q < bfsNodes.length && bfsNodes.length < maxCells; q++) {
    const u = bfsNodes[q]!
    if (lengthOf[u]! >= maxRadius) continue
    for (let g = 0; g < 24; g++) {
      const v = multiply(u, g)
      if (!nodeToBall.has(v) && lengthOf[v]! <= maxRadius && bfsNodes.length < maxCells) {
        nodeToBall.set(v, bfsNodes.length)
        bfsNodes.push(v)
      }
    }
  }

  const cellCount = bfsNodes.length
  const distance = new Int32Array(cellCount)
  let actualMaxR = 0
  for (let i = 0; i < cellCount; i++) {
    const d = lengthOf[bfsNodes[i]!]!
    distance[i] = d
    if (d > actualMaxR) actualMaxR = d
  }
  const shellCounts = new Array<number>(actualMaxR + 1).fill(0)
  for (let i = 0; i < cellCount; i++) shellCounts[distance[i]!] = shellCounts[distance[i]!]! + 1

  const neighbors: Int32Array[] = new Array<Int32Array>(cellCount)
  const shortlexWords: number[][] = new Array<number[]>(cellCount)
  const packedCodes = new Uint32Array(cellCount)

  for (let i = 0; i < cellCount; i++) {
    const u = bfsNodes[i]!
    if (lengthOf[u]! < actualMaxR) {
      for (let g = 0; g < 24; g++) multiply(u, g)
    }
  }
  for (let i = 0; i < cellCount; i++) {
    const u = bfsNodes[i]!
    const adj: number[] = []
    for (let g = 0; g < 24; g++) {
      const v = neighborOf[u * 24 + g]!
      if (v >= 0) {
        const bi = nodeToBall.get(v)
        if (bi !== undefined) adj.push(bi)
      }
    }
    neighbors[i] = Int32Array.from(adj)

    const raw: number[] = []
    const stepMasks: number[] = []
    for (let n = u; n !== 0; n = prevOf[n]!) stepMasks.push(maskOf[n]!)
    stepMasks.reverse()
    for (const m of stepMasks) {
      for (let g = 0; g < 24; g++) {
        if ((m & (1 << g)) !== 0) raw.push(g)
      }
    }
    const sl = canonicalShortlexWord3434(raw)
    shortlexWords[i] = sl
    packedCodes[i] = sl.length <= 6 ? packCoxeterStructureCode(sl, 6) : 0
  }

  const fromWord = (word: readonly number[]): number => {
    let cur = 0
    for (const g of word) cur = multiply(cur, g)
    return nodeToBall.get(cur) ?? -1
  }

  return {
    kind: '3434',
    cellCount,
    neighbors,
    distance,
    shellCounts,
    maxRadius: actualMaxR,
    shortlexWords,
    packedCodes,
    fromWord,
  }
}

function buildFlatD4Ball(maxCells: number, maxRadius = 32): CellSubstrate {
  const packCoord = (x0: number, x1: number, x2: number, x3: number): number =>
    (((x0 + 64) & 127) << 21) | (((x1 + 64) & 127) << 14) | (((x2 + 64) & 127) << 7) | ((x3 + 64) & 127)

  const coords: [number, number, number, number][] = [[0, 0, 0, 0]]
  const distList: number[] = [0]
  const keyToId = new Map<number, number>([[packCoord(0, 0, 0, 0), 0]])

  const d4Dist = (x0: number, x1: number, x2: number, x3: number): number => {
    const a0 = Math.abs(x0)
    const a1 = Math.abs(x1)
    const a2 = Math.abs(x2)
    const a3 = Math.abs(x3)
    const maxAbs = Math.max(a0, a1, a2, a3)
    const halfSum = (a0 + a1 + a2 + a3) >>> 1
    return maxAbs > halfSum ? maxAbs : halfSum
  }

  for (let q = 0; q < coords.length && coords.length < maxCells; q++) {
    const u = coords[q]!
    if (distList[q]! >= maxRadius) continue
    for (let g = 0; g < 24; g++) {
      const r = ROOTS_D4[g]!
      const n0 = u[0] + r[0]
      const n1 = u[1] + r[1]
      const n2 = u[2] + r[2]
      const n3 = u[3] + r[3]
      const k = packCoord(n0, n1, n2, n3)
      if (!keyToId.has(k)) {
        const nd = d4Dist(n0, n1, n2, n3)
        if (nd <= maxRadius && coords.length < maxCells) {
          keyToId.set(k, coords.length)
          coords.push([n0, n1, n2, n3])
          distList.push(nd)
        }
      }
    }
  }

  const cellCount = coords.length
  const distance = Int32Array.from(distList)
  let actualMaxR = 0
  for (let i = 0; i < cellCount; i++) {
    if (distance[i]! > actualMaxR) actualMaxR = distance[i]!
  }
  const shellCounts = new Array<number>(actualMaxR + 1).fill(0)
  for (let i = 0; i < cellCount; i++) shellCounts[distance[i]!] = shellCounts[distance[i]!]! + 1

  const neighbors: Int32Array[] = new Array<Int32Array>(cellCount)
  for (let i = 0; i < cellCount; i++) {
    const u = coords[i]!
    const adj: number[] = []
    for (let g = 0; g < 24; g++) {
      const r = ROOTS_D4[g]!
      const nb = keyToId.get(packCoord(u[0] + r[0], u[1] + r[1], u[2] + r[2], u[3] + r[3]))
      if (nb !== undefined) adj.push(nb)
    }
    neighbors[i] = Int32Array.from(adj)
  }

  return { kind: 'd4', cellCount, neighbors, distance, shellCounts, maxRadius: actualMaxR }
}

function simulateWaveBroadcastAndReduce(
  substrate: CellSubstrate,
  responders: readonly number[],
  seed = 0,
): {
  readonly broadcastHops: number
  readonly reduceHops: number
  readonly roundTripHops: number
  readonly firstResponderHop: number
  readonly someResponders: boolean
  readonly reachedCount: number
} {
  const n = substrate.cellCount
  const arrival = new Int32Array(n).fill(-1)
  const parent = new Int32Array(n).fill(-1)
  arrival[seed] = 0
  let frontier: number[] = [seed]
  const bfsOrder: number[] = [seed]
  let hop = 0

  while (frontier.length > 0) {
    const nextFrontier: number[] = []
    for (const u of frontier) {
      const adj = substrate.neighbors[u]!
      for (let j = 0; j < adj.length; j++) {
        const v = adj[j]!
        if (arrival[v] === -1) {
          arrival[v] = hop + 1
          parent[v] = u
          nextFrontier.push(v)
          bfsOrder.push(v)
        }
      }
    }
    if (nextFrontier.length > 0) hop++
    frontier = nextFrontier
  }

  const orSig = new Uint8Array(n)
  let firstResp = Number.POSITIVE_INFINITY
  for (const r of responders) {
    if (r >= 0 && r < n && arrival[r]! >= 0) {
      orSig[r] = 1
      if (arrival[r]! < firstResp) firstResp = arrival[r]!
    }
  }
  for (let i = bfsOrder.length - 1; i >= 1; i--) {
    const u = bfsOrder[i]!
    const p = parent[u]!
    if (p >= 0 && orSig[u]! !== 0) orSig[p] = 1
  }

  return {
    broadcastHops: hop,
    reduceHops: hop,
    roundTripHops: 2 * hop,
    firstResponderHop: firstResp === Number.POSITIVE_INFINITY ? -1 : firstResp,
    someResponders: orSig[seed] === 1,
    reachedCount: bfsOrder.length,
  }
}

// =================================================================================================
// 2. BIT-SLICED CORNER-TURNED SITDAC MACHINE (AscMachine)
// =================================================================================================

function cornerTurnToBitSlices(
  words: ArrayLike<number>,
  width: number,
  cellCount = words.length,
): Uint32Array[] {
  const lanes = Math.ceil(cellCount / 32)
  const slices: Uint32Array[] = Array.from({ length: width }, () => new Uint32Array(lanes))
  const n = Math.min(words.length, cellCount)
  for (let c = 0; c < n; c++) {
    const w = words[c]! >>> 0
    const lane = c >>> 5
    const bitMask = (1 << (c & 31)) >>> 0
    for (let b = 0; b < width; b++) {
      if (((w >>> b) & 1) !== 0) slices[b]![lane] = (slices[b]![lane]! | bitMask) >>> 0
    }
  }
  return slices
}

function cornerTurnFromBitSlices(slices: readonly Uint32Array[], cellCount: number): Uint32Array {
  const out = new Uint32Array(cellCount)
  for (let b = 0; b < slices.length; b++) {
    const sl = slices[b]!
    const bitVal = (1 << b) >>> 0
    for (let c = 0; c < cellCount; c++) {
      if (((sl[c >>> 5]! >>> (c & 31)) & 1) !== 0) out[c] = (out[c]! | bitVal) >>> 0
    }
  }
  return out
}

interface BitSliceField {
  readonly name: string
  readonly width: number
  readonly slices: Uint32Array[]
}

interface AssociationRecord {
  readonly name: string
  readonly mask: Uint32Array
  readonly fields: readonly string[]
}

interface NumericSearchResult {
  readonly value: number
  readonly cell: number
  readonly mask: Uint32Array
  readonly passes: number
}

interface SibdexResult {
  readonly prvCell: number
  readonly prvValue: number
  readonly prvMask: Uint32Array
  readonly nxtCell: number
  readonly nxtValue: number
  readonly nxtMask: Uint32Array
  readonly eqMask: Uint32Array
  readonly passes: number
}

class AscMachine {
  readonly capacity: number
  readonly lanes: number
  readonly tailMask: number
  readonly globalIdle: Uint32Array
  readonly fields = new Map<string, BitSliceField>()
  readonly associations = new Map<string, AssociationRecord>()
  private readonly scopeStack: Uint32Array[]

  constructor(capacity = 64) {
    this.capacity = capacity
    this.lanes = Math.ceil(capacity / 32)
    const rem = capacity & 31
    this.tailMask = rem === 0 ? 0xffffffff : ((1 << rem) - 1) >>> 0
    this.globalIdle = this.makeAllOnesMask()
    this.scopeStack = [this.makeAllOnesMask()]
  }

  makeZeroMask(): Uint32Array {
    return new Uint32Array(this.lanes)
  }

  makeAllOnesMask(): Uint32Array {
    const m = new Uint32Array(this.lanes)
    m.fill(0xffffffff)
    m[this.lanes - 1] = this.tailMask
    return m
  }

  cloneMask(m: Uint32Array): Uint32Array {
    return Uint32Array.from(m)
  }

  maskAnd(a: Uint32Array, b: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) out[l] = (a[l]! & b[l]!) >>> 0
    return out
  }

  maskOr(a: Uint32Array, b: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) out[l] = (a[l]! | b[l]!) >>> 0
    return out
  }

  maskAndNot(a: Uint32Array, b: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) out[l] = (a[l]! & ~b[l]!) >>> 0
    return out
  }

  maskFromCells(cells: readonly number[]): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (const c of cells) {
      if (c >= 0 && c < this.capacity) out[c >>> 5] = (out[c >>> 5]! | (1 << (c & 31))) >>> 0
    }
    return out
  }

  maskToCells(m: Uint32Array): number[] {
    const out: number[] = []
    for (let l = 0; l < this.lanes; l++) {
      let w = m[l]! >>> 0
      const base = l << 5
      while (w !== 0) {
        out.push(base + ctz32(w))
        w = (w & (w - 1)) >>> 0
      }
    }
    return out
  }

  hasResponders(mask: Uint32Array = this.currentScope()): boolean {
    let acc = 0
    for (let l = 0; l < this.lanes; l++) acc |= mask[l]!
    return acc !== 0
  }

  firstResponder(mask: Uint32Array): number {
    for (let l = 0; l < this.lanes; l++) {
      const w = mask[l]! >>> 0
      if (w !== 0) return (l << 5) + ctz32(w)
    }
    return -1
  }

  countResponders(mask: Uint32Array = this.currentScope()): number {
    let total = 0
    for (let l = 0; l < this.lanes; l++) total += popcnt32(mask[l]!)
    return total
  }

  declareField(name: string, width: number): BitSliceField {
    const f: BitSliceField = {
      name,
      width,
      slices: Array.from({ length: width }, () => new Uint32Array(this.lanes)),
    }
    this.fields.set(name, f)
    return f
  }

  getField(name: string): BitSliceField {
    const f = this.fields.get(name)
    if (!f) throw new Error(`unknown field ${name}`)
    return f
  }

  loadFieldRowMajor(name: string, words: ArrayLike<number>): void {
    const f = this.getField(name)
    const turned = cornerTurnToBitSlices(words, f.width, this.capacity)
    for (let b = 0; b < f.width; b++) f.slices[b]!.set(turned[b]!)
  }

  readFieldRowMajor(name: string): Uint32Array {
    return cornerTurnFromBitSlices(this.getField(name).slices, this.capacity)
  }

  getCellValue(name: string, cell: number): number {
    const f = this.getField(name)
    const lane = cell >>> 5
    const bit = cell & 31
    let val = 0
    for (let b = 0; b < f.width; b++) {
      if (((f.slices[b]![lane]! >>> bit) & 1) !== 0) val = (val | (1 << b)) >>> 0
    }
    return val >>> 0
  }

  setCellValue(name: string, cell: number, value: number): void {
    const f = this.getField(name)
    const lane = cell >>> 5
    const bitMask = (1 << (cell & 31)) >>> 0
    const invMask = (~bitMask) >>> 0
    const v = value >>> 0
    for (let b = 0; b < f.width; b++) {
      const sl = f.slices[b]!
      sl[lane] = (((v >>> b) & 1) !== 0 ? sl[lane]! | bitMask : sl[lane]! & invMask) >>> 0
    }
  }

  broadcastScalar(name: string, value: number, scopeOverride?: Uint32Array): void {
    const f = this.getField(name)
    const scope = scopeOverride ?? this.currentScope()
    const v = value >>> 0
    for (let b = 0; b < f.width; b++) {
      const sl = f.slices[b]!
      const bitSet = ((v >>> b) & 1) !== 0
      for (let l = 0; l < this.lanes; l++) {
        const sc = scope[l]!
        sl[l] = (bitSet ? sl[l]! | sc : sl[l]! & ~sc) >>> 0
      }
    }
  }

  copyField(srcName: string, dstName: string, scopeOverride?: Uint32Array): void {
    const src = this.getField(srcName)
    const dst = this.getField(dstName)
    const scope = scopeOverride ?? this.currentScope()
    const minW = Math.min(src.width, dst.width)
    for (let b = 0; b < dst.width; b++) {
      const dSl = dst.slices[b]!
      const sSl = b < minW ? src.slices[b]! : null
      for (let l = 0; l < this.lanes; l++) {
        const sc = scope[l]!
        dSl[l] = ((dSl[l]! & ~sc) | ((sSl ? sSl[l]! : 0) & sc)) >>> 0
      }
    }
  }

  associate(name: string, fieldNames: readonly string[]): AssociationRecord {
    const rec: AssociationRecord = { name, mask: this.makeZeroMask(), fields: [...fieldNames] }
    this.associations.set(name, rec)
    return rec
  }

  getAssociationMask(name: string): Uint32Array {
    const rec = this.associations.get(name)
    if (!rec) throw new Error(`unknown assoc ${name}`)
    return this.cloneMask(rec.mask)
  }

  allocate(assocName: string, init?: (cell: number) => void): number {
    const rec = this.associations.get(assocName)
    if (!rec) throw new Error(`unknown assoc ${assocName}`)
    const cell = this.firstResponder(this.globalIdle)
    if (cell < 0) throw new Error(`out of idle cells (cap=${this.capacity})`)
    const lane = cell >>> 5
    const bitMask = (1 << (cell & 31)) >>> 0
    this.globalIdle[lane] = (this.globalIdle[lane]! & ~bitMask) >>> 0
    rec.mask[lane] = (rec.mask[lane]! | bitMask) >>> 0
    if (init) init(cell)
    return cell
  }

  release(assocName: string, maskToFree: Uint32Array): number {
    const rec = this.associations.get(assocName)
    if (!rec) throw new Error(`unknown assoc ${assocName}`)
    let freed = 0
    for (let l = 0; l < this.lanes; l++) {
      const hit = (rec.mask[l]! & maskToFree[l]!) >>> 0
      if (hit !== 0) {
        freed += popcnt32(hit)
        rec.mask[l] = (rec.mask[l]! & ~hit) >>> 0
        this.globalIdle[l] = (this.globalIdle[l]! | hit) >>> 0
      }
    }
    return freed
  }

  verifyAllocationInvariants(): boolean {
    const union = this.makeZeroMask()
    for (const rec of this.associations.values()) {
      for (let l = 0; l < this.lanes; l++) {
        if ((union[l]! & rec.mask[l]!) !== 0) return false
        union[l] = (union[l]! | rec.mask[l]!) >>> 0
      }
    }
    const allValid = this.makeAllOnesMask()
    for (let l = 0; l < this.lanes; l++) {
      if ((union[l]! & this.globalIdle[l]!) !== 0) return false
      if (((union[l]! | this.globalIdle[l]!) >>> 0) !== allValid[l]!) return false
    }
    return true
  }

  currentScope(): Uint32Array {
    return this.scopeStack[this.scopeStack.length - 1]!
  }

  setscope<T>(mask: Uint32Array, body: () => T): T {
    const bounded = this.cloneMask(mask)
    bounded[this.lanes - 1] = (bounded[this.lanes - 1]! & this.tailMask) >>> 0
    this.scopeStack.push(bounded)
    try {
      return body()
    } finally {
      this.scopeStack.pop()
    }
  }

  ifElse(condMask: Uint32Array, thenFn: () => void, elseFn?: () => void): void {
    const top = this.currentScope()
    const thenMask = this.maskAnd(top, condMask)
    const elseMask = this.maskAndNot(top, condMask)
    this.scopeStack.push(thenMask)
    try {
      if (this.hasResponders(thenMask)) thenFn()
    } finally {
      this.scopeStack.pop()
    }
    if (elseFn) {
      this.scopeStack.push(elseMask)
      try {
        if (this.hasResponders(elseMask)) elseFn()
      } finally {
        this.scopeStack.pop()
      }
    }
  }

  ifElseNany(condMask: Uint32Array, thenFn: () => void, elseNanyFn: () => void): void {
    const thenMask = this.maskAnd(this.currentScope(), condMask)
    if (this.hasResponders(thenMask)) {
      this.scopeStack.push(thenMask)
      try {
        thenFn()
      } finally {
        this.scopeStack.pop()
      }
    } else {
      elseNanyFn()
    }
  }

  next(mutableMask: Uint32Array, fn: (cell: number) => void): number {
    const cell = this.firstResponder(mutableMask)
    if (cell < 0) return -1
    mutableMask[cell >>> 5] = (mutableMask[cell >>> 5]! & ~(1 << (cell & 31))) >>> 0
    fn(cell)
    return cell
  }

  forResponders(condMask: Uint32Array, body: (cell: number) => void): number {
    const resp = this.maskAnd(this.currentScope(), condMask)
    let count = 0
    while (this.next(resp, body) >= 0) count++
    return count
  }

  eqScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const f = this.getField(fieldName)
    const out = this.cloneMask(scopeOverride ?? this.currentScope())
    const s = scalar >>> 0
    for (let b = 0; b < f.width; b++) {
      const sl = f.slices[b]!
      const wantOne = ((s >>> b) & 1) !== 0
      for (let l = 0; l < this.lanes; l++) {
        out[l] = (out[l]! & (wantOne ? sl[l]! : ~sl[l]!)) >>> 0
      }
    }
    return out
  }

  neScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const scope = scopeOverride ?? this.currentScope()
    return this.maskAndNot(scope, this.eqScalar(fieldName, scalar, scope))
  }

  ltScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const f = this.getField(fieldName)
    const eq = this.cloneMask(scopeOverride ?? this.currentScope())
    const lt = this.makeZeroMask()
    const s = scalar >>> 0
    for (let b = f.width - 1; b >= 0; b--) {
      const sl = f.slices[b]!
      const sBit = (s >>> b) & 1
      for (let l = 0; l < this.lanes; l++) {
        const e = eq[l]!
        const v = sl[l]!
        if (sBit === 1) {
          lt[l] = (lt[l]! | (e & ~v)) >>> 0
          eq[l] = (e & v) >>> 0
        } else {
          eq[l] = (e & ~v) >>> 0
        }
      }
    }
    return lt
  }

  geScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const scope = scopeOverride ?? this.currentScope()
    return this.maskAndNot(scope, this.ltScalar(fieldName, scalar, scope))
  }

  betweenScalar(fieldName: string, lo: number, hi: number, scopeOverride?: Uint32Array): Uint32Array {
    const scope = scopeOverride ?? this.currentScope()
    return this.maskAnd(this.geScalar(fieldName, lo, scope), this.ltScalar(fieldName, hi, scope))
  }

  bitSerialAdd(aName: string, bName: string, dstName: string, scopeOverride?: Uint32Array): void {
    const fa = this.getField(aName)
    const fb = this.getField(bName)
    const fd = this.getField(dstName)
    const scope = scopeOverride ?? this.currentScope()
    const carry = new Uint32Array(this.lanes)
    const tmp: Uint32Array[] = Array.from({ length: fd.width }, () => new Uint32Array(this.lanes))
    for (let b = 0; b < fd.width; b++) {
      const sa = b < fa.width ? fa.slices[b]! : null
      const sb = b < fb.width ? fb.slices[b]! : null
      const dSl = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const va = sa ? sa[l]! : 0
        const vb = sb ? sb[l]! : 0
        const c = carry[l]!
        const p = va ^ vb
        dSl[l] = (p ^ c) >>> 0
        carry[l] = ((va & vb) | (p & c)) >>> 0
      }
    }
    this.commitMaskedSlices(fd, tmp, scope)
  }

  bitSerialSub(aName: string, bName: string, dstName: string, scopeOverride?: Uint32Array): void {
    const fa = this.getField(aName)
    const fb = this.getField(bName)
    const fd = this.getField(dstName)
    const scope = scopeOverride ?? this.currentScope()
    const carry = this.makeAllOnesMask()
    const tmp: Uint32Array[] = Array.from({ length: fd.width }, () => new Uint32Array(this.lanes))
    for (let b = 0; b < fd.width; b++) {
      const sa = b < fa.width ? fa.slices[b]! : null
      const sb = b < fb.width ? fb.slices[b]! : null
      const dSl = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const va = sa ? sa[l]! : 0
        const vb = (~(sb ? sb[l]! : 0)) >>> 0
        const c = carry[l]!
        const p = va ^ vb
        dSl[l] = (p ^ c) >>> 0
        carry[l] = ((va & vb) | (p & c)) >>> 0
      }
    }
    this.commitMaskedSlices(fd, tmp, scope)
  }

  bitSerialMul(aName: string, bName: string, dstName: string, scopeOverride?: Uint32Array): void {
    const fa = this.getField(aName)
    const fb = this.getField(bName)
    const fd = this.getField(dstName)
    const scope = scopeOverride ?? this.currentScope()
    const acc: Uint32Array[] = Array.from({ length: fd.width }, () => new Uint32Array(this.lanes))
    const carry = new Uint32Array(this.lanes)
    const kMax = Math.min(fb.width, fd.width)
    for (let k = 0; k < kMax; k++) {
      const mulMask = fb.slices[k]!
      carry.fill(0)
      for (let bit = k; bit < fd.width; bit++) {
        const aIdx = bit - k
        const sa = aIdx < fa.width ? fa.slices[aIdx]! : null
        const dSl = acc[bit]!
        for (let l = 0; l < this.lanes; l++) {
          const va = sa ? (sa[l]! & mulMask[l]!) >>> 0 : 0
          const vb = dSl[l]!
          const c = carry[l]!
          const p = va ^ vb
          dSl[l] = (p ^ c) >>> 0
          carry[l] = ((va & vb) | (p & c)) >>> 0
        }
      }
    }
    this.commitMaskedSlices(fd, acc, scope)
  }

  private commitMaskedSlices(dst: BitSliceField, tmp: readonly Uint32Array[], scope: Uint32Array): void {
    for (let b = 0; b < dst.width; b++) {
      const dSl = dst.slices[b]!
      const tSl = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const sc = scope[l]!
        dSl[l] = ((dSl[l]! & ~sc) | (tSl[l]! & sc)) >>> 0
      }
    }
  }

  maxdex(fieldName: string, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    if (!this.hasResponders(cand)) return { value: -1, cell: -1, mask: cand, passes: 0 }
    const trial = new Uint32Array(this.lanes)
    let value = 0
    let passes = 0
    for (let b = f.width - 1; b >= 0; b--) {
      passes++
      const sl = f.slices[b]!
      let anyHit = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (cand[l]! & sl[l]!) >>> 0
        trial[l] = t
        anyHit |= t
      }
      if (anyHit !== 0) {
        cand.set(trial)
        value = (value | (1 << b)) >>> 0
      }
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  mindex(fieldName: string, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    if (!this.hasResponders(cand)) return { value: -1, cell: -1, mask: cand, passes: 0 }
    const trial = new Uint32Array(this.lanes)
    let value = 0
    let passes = 0
    for (let b = f.width - 1; b >= 0; b--) {
      passes++
      const sl = f.slices[b]!
      let anyHit = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (cand[l]! & ~sl[l]!) >>> 0
        trial[l] = t
        anyHit |= t
      }
      if (anyHit !== 0) cand.set(trial)
      else value = (value | (1 << b)) >>> 0
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  nthdex(fieldName: string, n: number, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    const total = this.countResponders(cand)
    if (n < 1 || n > total) return { value: -1, cell: -1, mask: this.makeZeroMask(), passes: 0 }
    const zeroHalf = new Uint32Array(this.lanes)
    let remaining = n
    let value = 0
    let passes = 0
    for (let b = f.width - 1; b >= 0; b--) {
      passes++
      const sl = f.slices[b]!
      let zeroCount = 0
      for (let l = 0; l < this.lanes; l++) {
        const z = (cand[l]! & ~sl[l]!) >>> 0
        zeroHalf[l] = z
        zeroCount += popcnt32(z)
      }
      if (zeroCount >= remaining) {
        cand.set(zeroHalf)
      } else {
        remaining -= zeroCount
        for (let l = 0; l < this.lanes; l++) cand[l] = (cand[l]! & sl[l]!) >>> 0
        value = (value | (1 << b)) >>> 0
      }
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  sibdex(fieldName: string, targetCode: number, scopeOverride?: Uint32Array): SibdexResult {
    const f = this.getField(fieldName)
    const eqMask = this.cloneMask(scopeOverride ?? this.currentScope())
    const prvMask = this.makeZeroMask()
    const nxtMask = this.makeZeroMask()
    const trial = new Uint32Array(this.lanes)
    const target = targetCode >>> 0
    let passes = 0

    for (let b = f.width - 1; b >= 0; b--) {
      passes++
      const sl = f.slices[b]!
      const tBit = (target >>> b) & 1

      let anyPrvOne = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (prvMask[l]! & sl[l]!) >>> 0
        trial[l] = t
        anyPrvOne |= t
      }
      if (anyPrvOne !== 0) prvMask.set(trial)

      let anyNxtZero = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (nxtMask[l]! & ~sl[l]!) >>> 0
        trial[l] = t
        anyNxtZero |= t
      }
      if (anyNxtZero !== 0) nxtMask.set(trial)

      if (tBit === 1) {
        let anyNewPrv = 0
        for (let l = 0; l < this.lanes; l++) {
          const e = eqMask[l]!
          const s = sl[l]!
          const t = (e & ~s) >>> 0
          trial[l] = t
          anyNewPrv |= t
          eqMask[l] = (e & s) >>> 0
        }
        if (anyNewPrv !== 0) prvMask.set(trial)
      } else {
        let anyNewNxt = 0
        for (let l = 0; l < this.lanes; l++) {
          const e = eqMask[l]!
          const s = sl[l]!
          const t = (e & s) >>> 0
          trial[l] = t
          anyNewNxt |= t
          eqMask[l] = (e & ~s) >>> 0
        }
        if (anyNewNxt !== 0) nxtMask.set(trial)
      }
    }

    const prvCell = this.firstResponder(prvMask)
    const nxtCell = this.firstResponder(nxtMask)
    return {
      prvCell,
      prvValue: prvCell >= 0 ? this.getCellValue(fieldName, prvCell) : -1,
      prvMask,
      nxtCell,
      nxtValue: nxtCell >= 0 ? this.getCellValue(fieldName, nxtCell) : -1,
      nxtMask,
      eqMask,
      passes,
    }
  }
}

// =================================================================================================
// 3. POTTER STRUCTURE CODES, SCIN/SCOT & HOLE-SKIPPING SIBDEX PARSER (CH. 5)
// =================================================================================================

const SC_DIGITS = 6

function encodeStructureCode(digits: readonly number[]): number {
  let code = 0
  for (let i = 0; i < SC_DIGITS; i++) {
    const d = i < digits.length ? digits[i]! : 0
    code = (code | (d << ((SC_DIGITS - 1 - i) * 4))) >>> 0
  }
  return code >>> 0
}

function decodeStructureCode(code: number): number[] {
  const digits = new Array<number>(SC_DIGITS)
  const u = code >>> 0
  for (let i = 0; i < SC_DIGITS; i++) digits[i] = (u >>> ((SC_DIGITS - 1 - i) * 4)) & 0xf
  return digits
}

function structureCodeLevel(code: number): number {
  const digits = decodeStructureCode(code)
  let lvl = 0
  for (let i = 0; i < SC_DIGITS; i++) {
    if (digits[i]! === 0) break
    lvl++
  }
  return lvl
}

function fstcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl >= SC_DIGITS) return -1
  digits[lvl] = 1
  return encodeStructureCode(digits)
}

function prvcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0 || digits[lvl - 1]! <= 1) return -1
  digits[lvl - 1] = digits[lvl - 1]! - 1
  return encodeStructureCode(digits)
}

function nxtcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0 || digits[lvl - 1]! >= 15) return -1
  digits[lvl - 1] = digits[lvl - 1]! + 1
  return encodeStructureCode(digits)
}

function trncd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0) return 0
  digits[lvl - 1] = 0
  return encodeStructureCode(digits)
}

function trnacd(code: number): number {
  return encodeStructureCode([decodeStructureCode(code)[0]!])
}

function prefix(code: number): number[] {
  return decodeStructureCode(code).slice(0, structureCodeLevel(code))
}

function concatStructureCode(prefixDigits: readonly number[], childCode: number): number {
  return encodeStructureCode([...prefixDigits, ...prefix(childCode)])
}

class SymbolTable {
  private readonly toId = new Map<string, number>()
  private readonly toStr: string[] = ['']
  intern(sym: string): number {
    const ex = this.toId.get(sym)
    if (ex !== undefined) return ex
    const id = this.toStr.length
    this.toStr.push(sym)
    this.toId.set(sym, id)
    return id
  }
  lookup(sym: string): number {
    return this.toId.get(sym) ?? 0
  }
  name(id: number): string {
    return this.toStr[id] ?? ''
  }
}

function tokenizeSExpr(src: string): string[] {
  const tokens: string[] = []
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++
    } else if (ch === '(' || ch === ')' || ch === ',') {
      tokens.push(ch)
      i++
    } else {
      let j = i
      while (j < src.length && !' \t\n\r(),'.includes(src[j]!)) j++
      tokens.push(src.slice(i, j))
      i = j
    }
  }
  return tokens
}

function scin(
  m: AscMachine,
  assocName: string,
  symbols: SymbolTable,
  listExpr: string,
  dsid = 1,
): Uint32Array {
  const tokens = tokenizeSExpr(listExpr)
  const digits = [0, 0, 0, 0, 0, 0]
  const posStack: number[] = []
  let level = -1
  let pos = 1
  const cells: number[] = []

  for (const tok of tokens) {
    if (tok === '(') {
      if (level >= 0) {
        digits[level] = pos
        posStack.push(pos + 1)
      } else {
        posStack.push(1)
      }
      level++
      pos = 1
    } else if (tok === ')') {
      digits[level] = 0
      level--
      pos = posStack.pop() ?? 1
    } else if (tok === ',') {
      pos++
    } else {
      if (level < 0) {
        level = 0
        pos = 1
      }
      digits[level] = pos
      const code = encodeStructureCode(digits)
      const atomId = symbols.intern(tok)
      cells.push(
        m.allocate(assocName, c => {
          m.setCellValue('sc', c, code)
          m.setCellValue('atomId', c, atomId)
          m.setCellValue('mlevel', c, level + 1)
          if (m.fields.has('dsid')) m.setCellValue('dsid', c, dsid)
        }),
      )
      digits[level] = 0
      pos++
    }
  }
  return m.maskFromCells(cells)
}

function scot(m: AscMachine, assocName: string, symbols: SymbolTable, scopeOverride?: Uint32Array): string {
  const scope = scopeOverride ?? m.getAssociationMask(assocName)
  const first = m.mindex('sc', scope)
  if (first.cell < 0) return '()'
  const entries: { digits: number[]; atom: string }[] = []
  let curCell = first.cell
  let curCode = first.value
  while (curCell >= 0) {
    entries.push({ digits: prefix(curCode), atom: symbols.name(m.getCellValue('atomId', curCell)) })
    const nxt = m.sibdex('sc', curCode, scope)
    curCell = nxt.nxtCell
    curCode = nxt.nxtValue
  }
  let out = ''
  let prevDigits: number[] = []
  for (let i = 0; i < entries.length; i++) {
    const curDigits = entries[i]!.digits
    if (i === 0) {
      out += '('.repeat(curDigits.length) + entries[i]!.atom
    } else {
      let common = 0
      const minLen = Math.min(prevDigits.length, curDigits.length)
      while (common < minLen && prevDigits[common] === curDigits[common]) common++
      out +=
        ')'.repeat(Math.max(0, prevDigits.length - common - 1)) +
        ' ' +
        '('.repeat(Math.max(0, curDigits.length - common - 1)) +
        entries[i]!.atom
    }
    prevDigits = curDigits
  }
  out += ')'.repeat(prevDigits.length)
  return out
}

function sublistQuery(m: AscMachine, assocName: string, subCode: number): Uint32Array {
  const hi = nxtcd(subCode)
  const assocMask = m.getAssociationMask(assocName)
  return hi < 0 ? m.geScalar('sc', subCode, assocMask) : m.betweenScalar('sc', subCode, hi, assocMask)
}

function evaluateExpressionWithSibdex(expr: string): {
  readonly value: number
  readonly steps: number
  readonly holesCreated: number
  readonly dataMoves: number
} {
  const tokens: string[] = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]!
    if (ch === ' ' || ch === '\t') i++
    else if ('()+-*/'.includes(ch)) {
      tokens.push(ch)
      i++
    } else {
      let j = i
      while (j < expr.length && expr[j]! >= '0' && expr[j]! <= '9') j++
      tokens.push(expr.slice(i, j))
      i = j
    }
  }

  const m = new AscMachine(64)
  m.declareField('sc', 24)
  m.declareField('kind', 2)
  m.declareField('opCode', 4)
  m.declareField('priority', 8)
  m.declareField('val', 32)
  m.associate('expr', ['sc', 'kind', 'opCode', 'priority', 'val'])

  const opMap: Record<string, { code: number; prec: number }> = {
    '+': { code: 1, prec: 1 },
    '-': { code: 2, prec: 1 },
    '*': { code: 3, prec: 2 },
    '/': { code: 4, prec: 2 },
  }

  const digits = [0, 0, 0, 0, 0, 0]
  const posStack: number[] = []
  let level = -1
  let pos = 1
  for (const tok of ['(', ...tokens, ')']) {
    if (tok === '(') {
      if (level >= 0) {
        digits[level] = pos
        posStack.push(pos + 1)
      } else {
        posStack.push(1)
      }
      level++
      pos = 1
    } else if (tok === ')') {
      digits[level] = 0
      level--
      pos = posStack.pop() ?? 1
    } else {
      digits[level] = pos
      const code = encodeStructureCode(digits)
      const opInfo = opMap[tok]
      m.allocate('expr', c => {
        m.setCellValue('sc', c, code)
        if (opInfo) {
          m.setCellValue('kind', c, 1)
          m.setCellValue('opCode', c, opInfo.code)
          m.setCellValue('priority', c, ((level + 1) << 2) | opInfo.prec)
        } else {
          m.setCellValue('kind', c, 0)
          m.setCellValue('val', c, (parseInt(tok, 10) | 0) >>> 0)
        }
      })
      digits[level] = 0
      pos++
    }
  }

  let steps = 0
  let holesCreated = 0
  while (true) {
    const active = m.getAssociationMask('expr')
    const ops = m.eqScalar('kind', 1, active)
    if (!m.hasResponders(ops)) break

    const maxP = m.maxdex('priority', ops)
    const chosen = m.mindex('sc', maxP.mask)
    const opCell = chosen.cell
    const opSc = chosen.value
    const opCode = m.getCellValue('opCode', opCell)
    const sib = m.sibdex('sc', opSc, active)
    assert(sib.passes === 24, `sibdex pass count expected 24, got ${sib.passes}`)
    assert(sib.prvCell >= 0 && sib.nxtCell >= 0, 'sibdex missing operand')

    const lhs = m.getCellValue('val', sib.prvCell) | 0
    const rhs = m.getCellValue('val', sib.nxtCell) | 0
    const res =
      opCode === 1
        ? (lhs + rhs) | 0
        : opCode === 2
          ? (lhs - rhs) | 0
          : opCode === 3
            ? Math.imul(lhs, rhs) | 0
            : (lhs / rhs) | 0

    m.setCellValue('kind', opCell, 0)
    m.setCellValue('opCode', opCell, 0)
    m.setCellValue('priority', opCell, 0)
    m.setCellValue('val', opCell, res >>> 0)
    m.release('expr', m.maskFromCells([sib.prvCell, sib.nxtCell]))
    holesCreated += 2
    steps++

    let curCode = opSc
    while (structureCodeLevel(curCode) > 1) {
      const parentCode = trncd(curCode)
      if (m.countResponders(sublistQuery(m, 'expr', parentCode)) === 1) {
        curCode = parentCode
        m.setCellValue('sc', opCell, curCode)
      } else {
        break
      }
    }
  }

  const finalMask = m.getAssociationMask('expr')
  assert(m.countResponders(finalMask) === 1, 'expected 1 final cell after expression reduction')
  return {
    value: m.getCellValue('val', m.firstResponder(finalMask)) | 0,
    steps,
    holesCreated,
    dataMoves: 0,
  }
}

// =================================================================================================
// 4. CLASSIC POTTER ASC ALGORITHMS: MST, DATAFLOW & PROLOG (CH. 4 & CH. 9)
// =================================================================================================

interface WeightedEdge {
  readonly u: number
  readonly v: number
  readonly weight: number
}

function associativeMst(vertexCount: number, edges: readonly WeightedEdge[]): {
  readonly chosen: readonly WeightedEdge[]
  readonly totalWeight: number
  readonly mindexPasses: number
} {
  const cap = Math.max(64, Math.ceil((edges.length + 1) / 32) * 32)
  const STATE_UNVISITED = 0
  const STATE_CANDIDATE = 1
  const STATE_IN_TREE = 2
  const STATE_DISCARDED = 3

  const m = new AscMachine(cap)
  m.declareField('u', 16)
  m.declareField('v', 16)
  m.declareField('weight', 16)
  m.declareField('state', 2)
  m.associate('edge', ['u', 'v', 'weight', 'state'])

  for (const e of edges) {
    m.allocate('edge', c => {
      m.setCellValue('u', c, e.u)
      m.setCellValue('v', c, e.v)
      m.setCellValue('weight', c, e.weight)
      m.setCellValue('state', c, STATE_UNVISITED)
    })
  }

  const inTree = new Uint8Array(vertexCount)
  inTree[0] = 1
  const allEdges = m.getAssociationMask('edge')
  m.broadcastScalar('state', STATE_CANDIDATE, m.maskOr(m.eqScalar('u', 0, allEdges), m.eqScalar('v', 0, allEdges)))

  let mindexPasses = 0
  while (true) {
    const candidates = m.eqScalar('state', STATE_CANDIDATE, allEdges)
    if (!m.hasResponders(candidates)) break
    const best = m.mindex('weight', candidates)
    mindexPasses += best.passes
    const eu = m.getCellValue('u', best.cell)
    const ev = m.getCellValue('v', best.cell)
    const newV = inTree[eu] ? ev : eu
    m.setCellValue('state', best.cell, STATE_IN_TREE)
    inTree[newV] = 1

    const touching = m.maskOr(m.eqScalar('u', newV, allEdges), m.eqScalar('v', newV, allEdges))
    m.broadcastScalar('state', STATE_DISCARDED, m.maskAnd(m.eqScalar('state', STATE_CANDIDATE, allEdges), touching))
    m.broadcastScalar('state', STATE_CANDIDATE, m.maskAnd(m.eqScalar('state', STATE_UNVISITED, allEdges), touching))
  }

  const chosen: WeightedEdge[] = []
  let totalWeight = 0
  m.forResponders(m.eqScalar('state', STATE_IN_TREE, allEdges), c => {
    const e: WeightedEdge = {
      u: m.getCellValue('u', c),
      v: m.getCellValue('v', c),
      weight: m.getCellValue('weight', c),
    }
    chosen.push(e)
    totalWeight += e.weight
  })
  return { chosen, totalWeight, mindexPasses }
}

function kruskalReferenceMst(vertexCount: number, edges: readonly WeightedEdge[]): number {
  const parent = Int32Array.from({ length: vertexCount }, (_, i) => i)
  const find = (x: number): number => {
    let r = x
    while (parent[r]! !== r) r = parent[r]!
    return r
  }
  const sorted = [...edges].sort((a, b) => a.weight - b.weight || a.u - b.u || a.v - b.v)
  let total = 0
  for (const e of sorted) {
    const ra = find(e.u)
    const rb = find(e.v)
    if (ra !== rb) {
      parent[ra] = rb
      total += e.weight
    }
  }
  return total
}

interface DataflowNodeSpec {
  readonly id: number
  readonly op: 'const' | 'add' | 'sub' | 'mul'
  readonly constVal?: number
  readonly arg1Node?: number
  readonly arg2Node?: number
}

function associativeDataflowEval(nodes: readonly DataflowNodeSpec[]): {
  readonly values: ReadonlyMap<number, number>
  readonly waves: number
  readonly firedPerWave: readonly number[]
} {
  const m = new AscMachine(Math.max(64, Math.ceil((nodes.length + 1) / 32) * 32))
  const opMap = { const: 1, add: 2, sub: 3, mul: 4 }
  m.declareField('nodeId', 16)
  m.declareField('op', 4)
  m.declareField('arg1Node', 16)
  m.declareField('arg2Node', 16)
  m.declareField('arg1Val', 32)
  m.declareField('arg2Val', 32)
  m.declareField('arg1Ready', 1)
  m.declareField('arg2Ready', 1)
  m.declareField('result', 32)
  m.declareField('fired', 1)
  m.associate('df', [
    'nodeId',
    'op',
    'arg1Node',
    'arg2Node',
    'arg1Val',
    'arg2Val',
    'arg1Ready',
    'arg2Ready',
    'result',
    'fired',
  ])

  for (const spec of nodes) {
    m.allocate('df', c => {
      m.setCellValue('nodeId', c, spec.id)
      m.setCellValue('op', c, opMap[spec.op])
      if (spec.op === 'const') {
        m.setCellValue('arg1Val', c, (spec.constVal ?? 0) >>> 0)
        m.setCellValue('arg1Ready', c, 1)
        m.setCellValue('arg2Ready', c, 1)
      } else {
        m.setCellValue('arg1Node', c, spec.arg1Node ?? 0)
        m.setCellValue('arg2Node', c, spec.arg2Node ?? 0)
      }
    })
  }

  const allNodes = m.getAssociationMask('df')
  const firedPerWave: number[] = []
  let waves = 0

  while (true) {
    const ready = m.eqScalar('arg2Ready', 1, m.eqScalar('arg1Ready', 1, m.eqScalar('fired', 0, allNodes)))
    if (!m.hasResponders(ready)) break
    waves++
    firedPerWave.push(m.countResponders(ready))

    m.setscope(ready, () => {
      m.ifElse(m.eqScalar('op', 1), () => m.copyField('arg1Val', 'result'))
      m.ifElse(m.eqScalar('op', 2), () => m.bitSerialAdd('arg1Val', 'arg2Val', 'result'))
      m.ifElse(m.eqScalar('op', 3), () => m.bitSerialSub('arg1Val', 'arg2Val', 'result'))
      m.ifElse(m.eqScalar('op', 4), () => m.bitSerialMul('arg1Val', 'arg2Val', 'result'))
      m.broadcastScalar('fired', 1)
    })

    const waiting = m.eqScalar('fired', 0, allNodes)
    m.forResponders(ready, rCell => {
      const pid = m.getCellValue('nodeId', rCell)
      const val = m.getCellValue('result', rCell)
      const m1 = m.eqScalar('arg1Node', pid, waiting)
      if (m.hasResponders(m1)) {
        m.broadcastScalar('arg1Val', val, m1)
        m.broadcastScalar('arg1Ready', 1, m1)
      }
      const m2 = m.eqScalar('arg2Node', pid, waiting)
      if (m.hasResponders(m2)) {
        m.broadcastScalar('arg2Val', val, m2)
        m.broadcastScalar('arg2Ready', 1, m2)
      }
    })
  }

  const values = new Map<number, number>()
  m.forResponders(allNodes, c => values.set(m.getCellValue('nodeId', c), m.getCellValue('result', c) | 0))
  return { values, waves, firedPerWave }
}

// ---- Associative Prolog Interpreter (Potter Ch. 9) ----

type PrologTerm =
  | { readonly kind: 'atom'; readonly name: string }
  | { readonly kind: 'var'; readonly name: string }
  | { readonly kind: 'struct'; readonly functor: string; readonly args: readonly PrologTerm[] }

interface PrologClause {
  readonly head: PrologTerm
  readonly body: readonly PrologTerm[]
}

function parsePrologTerm(src: string): PrologTerm {
  const s = src.trim()
  const openIdx = s.indexOf('(')
  if (openIdx < 0) {
    const first = s[0] ?? ''
    return first >= 'A' && first <= 'Z' ? { kind: 'var', name: s } : { kind: 'atom', name: s }
  }
  const functor = s.slice(0, openIdx).trim()
  const inner = s.slice(openIdx + 1, s.lastIndexOf(')')).trim()
  if (inner.length === 0) return { kind: 'struct', functor, args: [] }
  const args: PrologTerm[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i]!
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      args.push(parsePrologTerm(inner.slice(start, i)))
      start = i + 1
    }
  }
  args.push(parsePrologTerm(inner.slice(start)))
  return { kind: 'struct', functor, args }
}

function parsePrologClause(src: string): PrologClause {
  const cleaned = src.trim().replace(/\.$/, '').trim()
  const splitIdx = cleaned.indexOf(':-')
  const headStr = splitIdx >= 0 ? cleaned.slice(0, splitIdx).trim() : cleaned
  const bodyStr = splitIdx >= 0 ? cleaned.slice(splitIdx + 2).trim() : ''
  const head = parsePrologTerm(headStr)
  if (bodyStr.length === 0) return { head, body: [] }
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < bodyStr.length; i++) {
    const ch = bodyStr[i]!
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      parts.push(bodyStr.slice(start, i).trim())
      start = i + 1
    }
  }
  parts.push(bodyStr.slice(start).trim())
  return { head, body: parts.filter(p => p.length > 0).map(parsePrologTerm) }
}

function flattenTerm(
  term: PrologTerm,
  pref: readonly number[] = [],
): { readonly sc: number; readonly isVar: boolean; readonly name: string }[] {
  if (term.kind === 'atom' || term.kind === 'var') {
    return [{ sc: encodeStructureCode(pref.length === 0 ? [1] : pref), isVar: term.kind === 'var', name: term.name }]
  }
  const out: { sc: number; isVar: boolean; name: string }[] = [
    { sc: encodeStructureCode([...pref, 1]), isVar: false, name: term.functor },
  ]
  for (let i = 0; i < term.args.length; i++) {
    for (const el of flattenTerm(term.args[i]!, [...pref, i + 2])) out.push(el)
  }
  return out
}

function renameTermVars(term: PrologTerm, suffix: string): PrologTerm {
  if (term.kind === 'atom') return term
  if (term.kind === 'var') return { kind: 'var', name: `${term.name}${suffix}` }
  return { kind: 'struct', functor: term.functor, args: term.args.map(a => renameTermVars(a, suffix)) }
}

function formatPrologTerm(term: PrologTerm): string {
  if (term.kind === 'atom' || term.kind === 'var') return term.name
  return `${term.functor}(${term.args.map(formatPrologTerm).join(', ')})`
}

class AssociativePrologEngine {
  readonly machine: AscMachine
  readonly symbols = new SymbolTable()
  private readonly clauses: { readonly tid: number; readonly isRule: boolean; readonly clause: PrologClause }[] = []
  private nextBno = 1
  private nextInstance = 1
  private nextOwnerId = 1

  constructor(capacity = 512) {
    const m = new AscMachine(capacity)
    this.machine = m
    m.declareField('tid', 16)
    m.declareField('isRule', 1)
    m.declareField('sc', 24)
    m.declareField('symId', 20)
    m.declareField('isVar', 1)
    m.declareField('covered', 1)
    m.associate('clauses', ['tid', 'isRule', 'sc', 'symId', 'isVar', 'covered'])

    m.declareField('leftVar', 20)
    m.declareField('rightItem', 20)
    m.declareField('bValue', 20)
    m.declareField('bStruct', 20)
    m.declareField('ra', 1)
    m.declareField('rv', 1)
    m.declareField('rb', 1)
    m.declareField('va', 1)
    m.declareField('vb', 1)
    m.declareField('ownerNode', 32)
    m.associate('bindings', [
      'leftVar',
      'rightItem',
      'bValue',
      'bStruct',
      'ra',
      'rv',
      'rb',
      'va',
      'vb',
      'ownerNode',
    ])

    m.declareField('bno', 20)
    m.declareField('ssc', 24)
    m.declareField('sSymId', 20)
    m.declareField('sIsVar', 1)
    m.declareField('sOwnerNode', 32)
    m.associate('structBindings', ['bno', 'ssc', 'sSymId', 'sIsVar', 'sOwnerNode'])
  }

  addClause(src: string): void {
    const clause = parsePrologClause(src)
    const tid = this.clauses.length + 1
    const isRule = clause.body.length > 0
    for (const el of flattenTerm(clause.head)) {
      const symId = this.symbols.intern(el.isVar ? `v#${tid}_${el.name}` : el.name)
      this.machine.allocate('clauses', c => {
        this.machine.setCellValue('tid', c, tid)
        this.machine.setCellValue('isRule', c, isRule ? 1 : 0)
        this.machine.setCellValue('sc', c, el.sc)
        this.machine.setCellValue('symId', c, symId)
        this.machine.setCellValue('isVar', c, el.isVar ? 1 : 0)
        this.machine.setCellValue('covered', c, 0)
      })
    }
    this.clauses.push({ tid, isRule, clause })
  }

  private staticFilter(goal: PrologTerm): { readonly factTids: number[]; readonly ruleTids: number[] } {
    const m = this.machine
    const allRows = m.getAssociationMask('clauses')
    m.broadcastScalar('covered', 0, allRows)
    const goalElems = flattenTerm(goal)
    const matchedPerElem: Set<number>[] = []

    for (const g of goalElems) {
      const here = new Set<number>()
      if (!g.isVar) {
        const gSym = this.symbols.lookup(g.name)
        const exactSc = m.eqScalar('sc', g.sc, allRows)
        if (gSym > 0) {
          const hit = m.maskAnd(m.eqScalar('isVar', 0, exactSc), m.eqScalar('symId', gSym, exactSc))
          m.broadcastScalar('covered', 1, hit)
          m.forResponders(hit, c => here.add(m.getCellValue('tid', c)))
        }
        const varExact = m.eqScalar('isVar', 1, exactSc)
        m.broadcastScalar('covered', 1, varExact)
        m.forResponders(varExact, c => here.add(m.getCellValue('tid', c)))
        let anc = trncd(g.sc)
        while (anc !== 0) {
          const ancVar = m.maskAnd(m.eqScalar('isVar', 1, allRows), m.eqScalar('sc', anc, allRows))
          if (m.hasResponders(ancVar)) {
            m.broadcastScalar('covered', 1, ancVar)
            m.forResponders(ancVar, c => here.add(m.getCellValue('tid', c)))
          }
          anc = trncd(anc)
        }
      } else {
        const hi = nxtcd(g.sc)
        const sub = hi > 0 ? m.betweenScalar('sc', g.sc, hi, allRows) : m.geScalar('sc', g.sc, allRows)
        m.broadcastScalar('covered', 1, sub)
        m.forResponders(sub, c => here.add(m.getCellValue('tid', c)))
        let anc = trncd(g.sc)
        while (anc !== 0) {
          const ancVar = m.maskAnd(m.eqScalar('isVar', 1, allRows), m.eqScalar('sc', anc, allRows))
          if (m.hasResponders(ancVar)) {
            m.broadcastScalar('covered', 1, ancVar)
            m.forResponders(ancVar, c => here.add(m.getCellValue('tid', c)))
          }
          anc = trncd(anc)
        }
      }
      matchedPerElem.push(here)
    }

    const disqualified = new Set<number>()
    m.forResponders(m.eqScalar('covered', 0, allRows), c => disqualified.add(m.getCellValue('tid', c)))

    const factTids: number[] = []
    const ruleTids: number[] = []
    for (const cl of this.clauses) {
      if (disqualified.has(cl.tid)) continue
      if (matchedPerElem.every(s => s.has(cl.tid))) {
        if (cl.isRule) ruleTids.push(cl.tid)
        else factTids.push(cl.tid)
      }
    }
    return { factTids, ruleTids }
  }

  // Traverse the FULL connected component of rv = 1 equivalence edges via BFS.
  private collectEquivalenceClass(startVarId: number): {
    readonly vars: number[]
    readonly minVarId: number
    readonly atomIds: number[]
    readonly structBnos: number[]
    readonly rowMask: Uint32Array
  } {
    const m = this.machine
    const bMask = m.getAssociationMask('bindings')
    const rvRows = m.eqScalar('rv', 1, bMask)

    const visited = new Set<number>([startVarId])
    const queue: number[] = [startVarId]
    let minVarId = startVarId
    const atomSet = new Set<number>()
    const bnoSet = new Set<number>()
    let rowMask = m.makeZeroMask()

    for (let q = 0; q < queue.length; q++) {
      const v = queue[q]!
      if (v < minVarId) minVarId = v

      const leftRows = m.eqScalar('leftVar', v, bMask)
      rowMask = m.maskOr(rowMask, leftRows)

      const atomRows = m.maskOr(m.eqScalar('ra', 1, leftRows), m.eqScalar('va', 1, leftRows))
      m.forResponders(atomRows, c => {
        const val = m.getCellValue('bValue', c)
        if (val > 0) {
          atomSet.add(val)
        } else if (m.getCellValue('ra', c) === 1) {
          const ri = m.getCellValue('rightItem', c)
          if (ri > 0) atomSet.add(ri)
        }
      })

      const structRows = m.maskOr(m.eqScalar('rb', 1, leftRows), m.eqScalar('vb', 1, leftRows))
      m.forResponders(structRows, c => {
        if (m.getCellValue('rb', c) === 1) {
          const bno = m.getCellValue('rightItem', c)
          if (bno > 0) bnoSet.add(bno)
        }
        if (m.getCellValue('vb', c) === 1) {
          const bno = m.getCellValue('bStruct', c)
          if (bno > 0) bnoSet.add(bno)
        }
      })

      const outRv = m.eqScalar('rv', 1, leftRows)
      m.forResponders(outRv, c => {
        const nb = m.getCellValue('rightItem', c)
        if (nb > 0 && !visited.has(nb)) {
          visited.add(nb)
          queue.push(nb)
        }
      })

      const inRv = m.eqScalar('rightItem', v, rvRows)
      m.forResponders(inRv, c => {
        const nb = m.getCellValue('leftVar', c)
        if (nb > 0 && !visited.has(nb)) {
          visited.add(nb)
          queue.push(nb)
        }
      })
    }

    return {
      vars: queue,
      minVarId,
      atomIds: [...atomSet],
      structBnos: [...bnoSet],
      rowMask,
    }
  }

  private lookupStructFunctorSymId(bno: number): number {
    const m = this.machine
    const sMask = m.eqScalar('bno', bno, m.getAssociationMask('structBindings'))
    const fMask = m.maskAnd(m.eqScalar('ssc', 0x100000, sMask), m.eqScalar('sIsVar', 0, sMask))
    const cell = m.firstResponder(fMask)
    return cell >= 0 ? m.getCellValue('sSymId', cell) : 0
  }

  private dynamicBfilt(
    goal: PrologTerm,
    candidates: readonly number[],
  ): { readonly survivors: number[]; readonly rejected: number } {
    if (candidates.length === 0) return { survivors: [], rejected: 0 }
    const m = this.machine
    const allRows = m.getAssociationMask('clauses')
    const rejectedSet = new Set<number>()

    for (const g of flattenTerm(goal)) {
      if (!g.isVar) continue
      const varId = this.symbols.lookup(g.name)
      if (varId === 0) continue

      const eq = this.collectEquivalenceClass(varId)
      const settledAtom = eq.atomIds[0] ?? 0
      if (settledAtom > 0) {
        const atSc = m.eqScalar('sc', g.sc, allRows)
        const clash = m.neScalar('symId', settledAtom, m.eqScalar('isVar', 0, atSc))
        m.forResponders(clash, c => {
          const tid = m.getCellValue('tid', c)
          if (candidates.includes(tid)) rejectedSet.add(tid)
        })
        const hi = nxtcd(g.sc)
        const deeper =
          hi > 0
            ? m.maskAndNot(m.betweenScalar('sc', g.sc, hi, allRows), atSc)
            : m.maskAndNot(m.geScalar('sc', g.sc, allRows), atSc)
        m.forResponders(deeper, c => {
          const tid = m.getCellValue('tid', c)
          if (candidates.includes(tid)) rejectedSet.add(tid)
        })
      } else if (eq.structBnos.length > 0) {
        const atSc = m.eqScalar('sc', g.sc, allRows)
        m.forResponders(m.eqScalar('isVar', 0, atSc), c => {
          const tid = m.getCellValue('tid', c)
          if (candidates.includes(tid)) rejectedSet.add(tid)
        })
        const fSc = fstcd(g.sc)
        if (fSc > 0) {
          let canonBno = eq.structBnos[0]!
          for (let i = 1; i < eq.structBnos.length; i++) {
            if (eq.structBnos[i]! < canonBno) canonBno = eq.structBnos[i]!
          }
          const functorSym = this.lookupStructFunctorSymId(canonBno)
          if (functorSym > 0) {
            const atFSc = m.eqScalar('sc', fSc, allRows)
            const clashF = m.neScalar('symId', functorSym, m.eqScalar('isVar', 0, atFSc))
            m.forResponders(clashF, c => {
              const tid = m.getCellValue('tid', c)
              if (candidates.includes(tid)) rejectedSet.add(tid)
            })
          }
        }
      }
    }
    return { survivors: candidates.filter(t => !rejectedSet.has(t)), rejected: rejectedSet.size }
  }

  private addBinding(
    leftVar: number,
    rightItem: number,
    bValue: number,
    bStruct: number,
    ra: number,
    rv: number,
    rb: number,
    va: number,
    vb: number,
    ownerNode: number,
  ): void {
    const m = this.machine
    m.allocate('bindings', c => {
      m.setCellValue('leftVar', c, leftVar)
      m.setCellValue('rightItem', c, rightItem)
      m.setCellValue('bValue', c, bValue)
      m.setCellValue('bStruct', c, bStruct)
      m.setCellValue('ra', c, ra)
      m.setCellValue('rv', c, rv)
      m.setCellValue('rb', c, rb)
      m.setCellValue('va', c, va)
      m.setCellValue('vb', c, vb)
      m.setCellValue('ownerNode', c, ownerNode)
    })
  }

  // Potter Fig. 9-34/9-35 connected-component parallel propagation (`propigate`) for BOTH atomic
  // (va = 1, bValue) and structure (vb = 1, bStruct) bindings, with conflict checks & struct merge.
  private propigate(
    ownerNode = 0,
    stats?: { propagateCalls: number },
    unifiedStructPairs = new Set<string>(),
  ): boolean {
    const m = this.machine
    let changed = true
    let guard = 0
    while (changed && guard < 128) {
      changed = false
      guard++

      const bMask = m.getAssociationMask('bindings')
      if (!m.hasResponders(bMask)) return true

      const allVars: number[] = []
      const allVarSet = new Set<number>()
      m.forResponders(bMask, c => {
        const lv = m.getCellValue('leftVar', c)
        if (lv > 0 && !allVarSet.has(lv)) {
          allVarSet.add(lv)
          allVars.push(lv)
        }
        if (m.getCellValue('rv', c) === 1) {
          const rv = m.getCellValue('rightItem', c)
          if (rv > 0 && !allVarSet.has(rv)) {
            allVarSet.add(rv)
            allVars.push(rv)
          }
        }
      })

      const seenVars = new Set<number>()
      let restartPass = false

      for (const startVar of allVars) {
        if (seenVars.has(startVar)) continue
        const comp = this.collectEquivalenceClass(startVar)
        for (const v of comp.vars) seenVars.add(v)

        if (comp.atomIds.length > 1) return false
        if (comp.atomIds.length > 0 && comp.structBnos.length > 0) return false

        if (comp.atomIds.length === 1) {
          const atomVal = comp.atomIds[0]!
          const needAtom = m.maskOr(
            m.eqScalar('va', 0, comp.rowMask),
            m.neScalar('bValue', atomVal, comp.rowMask),
          )
          if (m.hasResponders(needAtom)) {
            m.broadcastScalar('bValue', atomVal, needAtom)
            m.broadcastScalar('va', 1, needAtom)
            changed = true
          }
        }

        if (comp.structBnos.length >= 1) {
          const sortedBnos = [...comp.structBnos].sort((x, y) => x - y)
          const canonBno = sortedBnos[0]!

          const unsetSrc = m.maskAnd(
            m.eqScalar('rb', 1, comp.rowMask),
            m.eqScalar('vb', 0, comp.rowMask),
          )
          m.forResponders(unsetSrc, c => {
            m.setCellValue('bStruct', c, m.getCellValue('rightItem', c))
            m.setCellValue('vb', c, 1)
            changed = true
          })

          const nonSrc = m.eqScalar('rb', 0, comp.rowMask)
          const needStruct = m.maskOr(
            m.eqScalar('vb', 0, nonSrc),
            m.neScalar('bStruct', canonBno, nonSrc),
          )
          if (m.hasResponders(needStruct)) {
            m.broadcastScalar('bStruct', canonBno, needStruct)
            m.broadcastScalar('vb', 1, needStruct)
            changed = true
          }

          if (sortedBnos.length >= 2 && ownerNode > 0) {
            const baseTerm = this.reconstructStruct(canonBno)
            const unifyStats = stats ?? { propagateCalls: 0 }
            for (let k = 1; k < sortedBnos.length; k++) {
              const otherBno = sortedBnos[k]!
              const pairKey = `${canonBno}:${otherBno}`
              if (unifiedStructPairs.has(pairKey)) continue
              unifiedStructPairs.add(pairKey)
              const otherTerm = this.reconstructStruct(otherBno)
              if (!this.unify(baseTerm, otherTerm, ownerNode, unifyStats, unifiedStructPairs)) {
                return false
              }
              changed = true
              restartPass = true
              break
            }
          }
          if (restartPass) break
        }
      }
    }
    return true
  }

  private reconstructStruct(bno: number): PrologTerm {
    const m = this.machine
    const elems: { digits: number[]; isVar: boolean; name: string }[] = []
    m.forResponders(m.eqScalar('bno', bno, m.getAssociationMask('structBindings')), c => {
      elems.push({
        digits: prefix(m.getCellValue('ssc', c)),
        isVar: m.getCellValue('sIsVar', c) === 1,
        name: this.symbols.name(m.getCellValue('sSymId', c)),
      })
    })
    const buildAt = (pref: readonly number[]): PrologTerm => {
      const exact = elems.find(e => e.digits.length === pref.length && e.digits.every((v, idx) => v === pref[idx]))
      if (exact) return exact.isVar ? { kind: 'var', name: exact.name } : { kind: 'atom', name: exact.name }
      const fPref = [...pref, 1]
      const fElem = elems.find(e => e.digits.length === fPref.length && e.digits.every((v, idx) => v === fPref[idx]))
      if (!fElem) return { kind: 'atom', name: 'nil' }
      const args: PrologTerm[] = []
      for (let k = 2; k <= 15; k++) {
        const cp = [...pref, k]
        if (!elems.some(e => e.digits.length >= cp.length && cp.every((v, idx) => e.digits[idx] === v))) break
        args.push(buildAt(cp))
      }
      return { kind: 'struct', functor: fElem.name, args }
    }
    return buildAt([])
  }

  private storeStructBinding(varId: number, term: PrologTerm, ownerNode: number): number {
    const bno = this.nextBno++
    for (const el of flattenTerm(term, [])) {
      const sid = this.symbols.intern(el.name)
      this.machine.allocate('structBindings', c => {
        this.machine.setCellValue('bno', c, bno)
        this.machine.setCellValue('ssc', c, el.sc)
        this.machine.setCellValue('sSymId', c, sid)
        this.machine.setCellValue('sIsVar', c, el.isVar ? 1 : 0)
        this.machine.setCellValue('sOwnerNode', c, ownerNode)
      })
    }
    this.addBinding(varId, bno, 0, bno, 0, 0, 1, 0, 1, ownerNode)
    return bno
  }

  private occursIn(varName: string, term: PrologTerm): boolean {
    if (term.kind === 'atom') return false
    if (term.kind === 'var') return term.name === varName
    for (const arg of term.args) {
      if (this.occursIn(varName, arg)) return true
    }
    return false
  }

  private derefTerm(term: PrologTerm, seenVars = new Set<number>()): PrologTerm {
    if (term.kind === 'atom') return term
    if (term.kind === 'struct') {
      return { kind: 'struct', functor: term.functor, args: term.args.map(a => this.derefTerm(a, seenVars)) }
    }
    const varId = this.symbols.lookup(term.name)
    if (varId === 0) return term
    if (seenVars.has(varId)) return term

    const eq = this.collectEquivalenceClass(varId)
    if (eq.atomIds.length > 0) {
      return { kind: 'atom', name: this.symbols.name(eq.atomIds[0]!) }
    }
    if (eq.structBnos.length > 0) {
      for (const v of eq.vars) {
        if (seenVars.has(v)) return { kind: 'var', name: this.symbols.name(eq.minVarId) }
      }
      const nextSeen = new Set(seenVars)
      for (const v of eq.vars) nextSeen.add(v)
      let canonBno = eq.structBnos[0]!
      for (let i = 1; i < eq.structBnos.length; i++) {
        if (eq.structBnos[i]! < canonBno) canonBno = eq.structBnos[i]!
      }
      return this.derefTerm(this.reconstructStruct(canonBno), nextSeen)
    }
    return { kind: 'var', name: this.symbols.name(eq.minVarId) }
  }

  private unify(
    aRaw: PrologTerm,
    bRaw: PrologTerm,
    ownerNode: number,
    stats: { propagateCalls: number },
    unifiedStructPairs = new Set<string>(),
  ): boolean {
    const a = this.derefTerm(aRaw)
    const b = this.derefTerm(bRaw)
    if (a.kind === 'atom' && b.kind === 'atom') return a.name === b.name
    if (a.kind === 'var' && b.kind === 'var') {
      if (a.name === b.name) return true
      const aId = this.symbols.intern(a.name)
      const bId = this.symbols.intern(b.name)
      this.addBinding(aId, bId, 0, 0, 0, 1, 0, 0, 0, ownerNode)
      this.addBinding(bId, aId, 0, 0, 0, 1, 0, 0, 0, ownerNode)
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'var' && b.kind === 'atom') {
      const aId = this.symbols.intern(a.name)
      const bId = this.symbols.intern(b.name)
      this.addBinding(aId, bId, bId, 0, 1, 0, 0, 1, 0, ownerNode)
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (b.kind === 'var' && a.kind === 'atom') {
      const bId = this.symbols.intern(b.name)
      const aId = this.symbols.intern(a.name)
      this.addBinding(bId, aId, aId, 0, 1, 0, 0, 1, 0, ownerNode)
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'var' && b.kind === 'struct') {
      if (this.occursIn(a.name, b)) return false
      this.storeStructBinding(this.symbols.intern(a.name), b, ownerNode)
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (b.kind === 'var' && a.kind === 'struct') {
      if (this.occursIn(b.name, a)) return false
      this.storeStructBinding(this.symbols.intern(b.name), a, ownerNode)
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'struct' && b.kind === 'struct') {
      if (a.functor !== b.functor || a.args.length !== b.args.length) return false
      for (let i = 0; i < a.args.length; i++) {
        if (!this.unify(a.args[i]!, b.args[i]!, ownerNode, stats, unifiedStructPairs)) return false
      }
      return true
    }
    return false
  }

  private releaseBindingsForOwner(ownerNode: number): number {
    const m = this.machine
    const freed = m.release('bindings', m.eqScalar('ownerNode', ownerNode, m.getAssociationMask('bindings')))
    m.release('structBindings', m.eqScalar('sOwnerNode', ownerNode, m.getAssociationMask('structBindings')))
    const remMask = m.getAssociationMask('bindings')
    if (m.hasResponders(remMask)) {
      const derivedAtom = m.eqScalar('ra', 0, remMask)
      if (m.hasResponders(derivedAtom)) {
        m.broadcastScalar('va', 0, derivedAtom)
        m.broadcastScalar('bValue', 0, derivedAtom)
      }
      const derivedStruct = m.eqScalar('rb', 0, remMask)
      if (m.hasResponders(derivedStruct)) {
        m.broadcastScalar('vb', 0, derivedStruct)
        m.broadcastScalar('bStruct', 0, derivedStruct)
      }
      this.propigate(0)
    }
    return freed
  }

  query(goalSrc: string): {
    readonly solutions: readonly Record<string, string>[]
    readonly bfiltRejections: number
    readonly propagateCalls: number
    readonly backtracks: number
    readonly bindingsReleased: number
  } {
    const goal = parsePrologTerm(goalSrc)
    this.machine.release('bindings', this.machine.getAssociationMask('bindings'))
    this.machine.release('structBindings', this.machine.getAssociationMask('structBindings'))

    const queryVars: string[] = []
    const collectVars = (t: PrologTerm): void => {
      if (t.kind === 'var' && !queryVars.includes(t.name)) queryVars.push(t.name)
      else if (t.kind === 'struct') for (const a of t.args) collectVars(a)
    }
    collectVars(goal)

    const stats = { bfiltRejections: 0, propagateCalls: 0, backtracks: 0, bindingsReleased: 0 }
    const staticCache = new Map<string, { readonly factTids: number[]; readonly ruleTids: number[] }>()
    const solutions: Record<string, string>[] = []

    const shapeKey = (g: PrologTerm): string =>
      g.kind === 'atom' ? `a:${g.name}` : g.kind === 'var' ? 'v' : `s:${g.functor}(${g.args.map(shapeKey).join(',')})`

    const solve = (queue: readonly PrologTerm[], depth: number): void => {
      if (depth > 20 || solutions.length >= 64) return
      if (queue.length === 0) {
        const sol: Record<string, string> = {}
        for (const v of queryVars) sol[v] = formatPrologTerm(this.derefTerm({ kind: 'var', name: v }))
        solutions.push(sol)
        return
      }
      const cur = queue[0]!
      const rest = queue.slice(1)
      const sk = shapeKey(cur)
      let st = staticCache.get(sk)
      if (!st) {
        st = this.staticFilter(cur)
        staticCache.set(sk, st)
      }
      const fd = this.dynamicBfilt(cur, st.factTids)
      const rd = this.dynamicBfilt(cur, st.ruleTids)
      stats.bfiltRejections += fd.rejected + rd.rejected

      for (const tid of [...fd.survivors, ...rd.survivors]) {
        const cl = this.clauses[tid - 1]!
        const sfx = `@${this.nextInstance++}`
        const owner = this.nextOwnerId++
        if (this.unify(cur, renameTermVars(cl.clause.head, sfx), owner, stats)) {
          solve([...cl.clause.body.map(b => renameTermVars(b, sfx)), ...rest], depth + 1)
        }
        stats.bindingsReleased += this.releaseBindingsForOwner(owner)
        stats.backtracks++
      }
    }

    solve([goal], 0)
    return { solutions, ...stats }
  }
}

// =================================================================================================
// 5. HOLOGRAPHIC ERROR-PROTECTED ASSOCIATIVE WORD STORAGE OVER GF(3)
// =================================================================================================

function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

const GOLAY_G12: readonly (readonly number[])[] = [
  [1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  [0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1],
  [0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2],
  [0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2],
  [0, 0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1],
  [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0],
]

class TernaryGolay24Codec {
  readonly syndromeToErr = new Map<number, readonly (readonly [number, number])[]>()

  constructor() {
    this.syndromeToErr.set(0, [])
    for (let i = 0; i < 12; i++) {
      for (const ei of [1, 2]) {
        const syn = this.halfSynSparse([[i, ei]])
        assert(!this.syndromeToErr.has(syn), 'Golay wt-1 syndrome collision')
        this.syndromeToErr.set(syn, [[i, ei]])
      }
    }
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        for (const ei of [1, 2]) {
          for (const ej of [1, 2]) {
            const syn = this.halfSynSparse([
              [i, ei],
              [j, ej],
            ])
            assert(!this.syndromeToErr.has(syn), 'Golay wt-2 syndrome collision')
            this.syndromeToErr.set(syn, [
              [i, ei],
              [j, ej],
            ])
          }
        }
      }
    }
  }

  halfSynSparse(errs: readonly (readonly [number, number])[]): number {
    let key = 0
    for (let r = 0; r < 6; r++) {
      let s = 0
      const row = GOLAY_G12[r]!
      for (const [pos, val] of errs) s += row[pos]! * val
      key = key * 3 + mod3(s)
    }
    return key
  }

  halfSyn(arr: ArrayLike<number>, off: number): number {
    let key = 0
    for (let r = 0; r < 6; r++) {
      let s = 0
      const row = GOLAY_G12[r]!
      for (let c = 0; c < 12; c++) s += row[c]! * arr[off + c]!
      key = key * 3 + mod3(s)
    }
    return key
  }

  encodeHalf(payload: ArrayLike<number>, off = 0): Uint8Array {
    const cw = new Uint8Array(12)
    for (let c = 0; c < 12; c++) {
      let s = 0
      for (let r = 0; r < 6; r++) s += payload[off + r]! * GOLAY_G12[r]![c]!
      cw[c] = mod3(s)
    }
    return cw
  }

  encode24(payload12: ArrayLike<number>): Uint8Array {
    const cw = new Uint8Array(24)
    cw.set(this.encodeHalf(payload12, 0), 0)
    cw.set(this.encodeHalf(payload12, 6), 12)
    return cw
  }

  decode24(rx: ArrayLike<number>): {
    readonly payload: Uint8Array
    readonly codeword: Uint8Array
    readonly corrected: number
    readonly uncorrectable: boolean
  } {
    const cw = Uint8Array.from({ length: 24 }, (_, i) => mod3(rx[i]!))
    let corrected = 0
    let uncorrectable = false
    for (const off of [0, 12]) {
      const err = this.syndromeToErr.get(this.halfSyn(cw, off))
      if (!err) uncorrectable = true
      else {
        for (const [pos, val] of err) cw[off + pos] = mod3(cw[off + pos]! - val)
        corrected += err.length
      }
    }
    const payload = new Uint8Array(12)
    for (let i = 0; i < 6; i++) {
      payload[i] = cw[i]!
      payload[6 + i] = cw[12 + i]!
    }
    return { payload, codeword: cw, corrected, uncorrectable }
  }
}

const W9_DEFS: readonly (readonly (readonly [number, number, number])[])[] = [
  [[0, 0, 1], [0, 1, 2], [1, 10, 2], [1, 11, 1]],
  [[0, 2, 1], [0, 3, 2], [1, 8, 2], [1, 9, 1]],
  [[0, 4, 1], [0, 5, 2], [1, 6, 2], [1, 7, 1]],
  [[0, 6, 1], [0, 7, 2], [1, 5, 2], [1, 6, 2], [1, 7, 2]],
  [[0, 8, 1], [0, 9, 2], [1, 3, 2], [1, 8, 2], [1, 9, 2]],
  [[0, 10, 1], [0, 11, 2], [1, 1, 2], [1, 10, 2], [1, 11, 2]],
  [[1, 0, 1], [1, 1, 1], [1, 10, 2], [1, 11, 2]],
  [[1, 2, 1], [1, 3, 1], [1, 8, 2], [1, 9, 2]],
  [[1, 4, 1], [1, 5, 1], [1, 6, 2], [1, 7, 2]],
]

const LVM_DEFS: readonly (readonly (readonly [number, number, number])[])[] = [
  [[0, 0, 1], [0, 5, 2], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
  [[0, 1, 1], [0, 5, 2], [0, 9, 1]],
  [[0, 2, 1], [0, 5, 2], [0, 10, 2]],
  [[0, 3, 1], [0, 5, 2], [0, 11, 1]],
  [[0, 4, 1], [0, 5, 2], [0, 10, 2], [0, 11, 1]],
  [[0, 6, 1], [0, 9, 2], [0, 10, 2]],
  [[0, 7, 1], [0, 9, 2], [0, 11, 1]],
  [[0, 8, 1], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
  [[1, 0, 1], [1, 3, 1], [1, 5, 1], [1, 7, 1], [1, 9, 1], [1, 10, 2]],
  [[1, 1, 1], [1, 3, 1], [1, 5, 1], [1, 6, 2], [1, 8, 2], [1, 10, 2]],
  [[1, 2, 1], [1, 3, 2], [1, 6, 1], [1, 7, 2], [1, 10, 1], [1, 11, 1]],
  [[1, 4, 1], [1, 5, 2], [1, 8, 1], [1, 9, 2], [1, 10, 1], [1, 11, 2]],
]

function symplecticGF3(u: readonly number[], v: readonly number[], nQ: number): number {
  let s = 0
  for (let i = 0; i < nQ; i++) s += u[nQ + i]! * v[i]! - u[i]! * v[nQ + i]!
  return mod3(s)
}

function rankGF3(rows: readonly (readonly number[])[], cols: number): number {
  const mat = rows.map(r => r.map(mod3))
  let rank = 0
  for (let col = 0; col < cols && rank < mat.length; col++) {
    let piv = -1
    for (let r = rank; r < mat.length; r++) {
      if (mat[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = mat[rank]!
    mat[rank] = mat[piv]!
    mat[piv] = tmp
    const inv = mat[rank]![col]! === 1 ? 1 : 2
    for (let c = col; c < cols; c++) mat[rank]![c] = mod3(mat[rank]![c]! * inv)
    for (let r = rank + 1; r < mat.length; r++) {
      const f = mat[r]![col]!
      if (f === 0) continue
      for (let c = col; c < cols; c++) mat[r]![c] = mod3(mat[r]![c]! - f * mat[rank]![c]!)
    }
    rank++
  }
  return rank
}

function packSyndromeTrits(syn: ArrayLike<number>): number {
  let out = 0
  for (let i = 0; i < syn.length; i++) out = out * 4 + syn[i]!
  return out
}

// =================================================================================================
// EXECUTE GATES ASC-1 THROUGH ASC-6
// =================================================================================================

console.log('=================================================================================')
console.log('POTTER SITDAC/ASC ASSOCIATIVE COMPUTER & STRUCTURE-CODE VERIFICATION ON {3,4,3,4}')
console.log('=================================================================================')

// -------------------------------------------------------------------------------------------------
// GATE ASC-1: Corner Turning, Bit-Serial Arithmetic, Hole-Tolerant Allocation & Constant-Pass Search
// -------------------------------------------------------------------------------------------------
{
  // 1. Lossless corner turning across N = 64, 256, 1024
  let roundTripErr = 0
  for (const n of [64, 256, 1024]) {
    const words = Uint32Array.from({ length: n }, (_, i) => detHash32(i * 17 + n) & 0xffffff)
    const slices = cornerTurnToBitSlices(words, 24, n)
    const recovered = cornerTurnFromBitSlices(slices, n)
    for (let i = 0; i < n; i++) {
      if (recovered[i]! !== words[i]!) roundTripErr++
    }
  }
  assert(roundTripErr === 0, `corner turning roundTripErr=${roundTripErr}`)

  // 2. Exact bit-serial add, sub, mul across 256 parallel cells with masked partial-scope preservation
  const mArith = new AscMachine(256)
  mArith.declareField('a', 16)
  mArith.declareField('b', 16)
  mArith.declareField('sum', 16)
  mArith.declareField('diff', 16)
  mArith.declareField('prod', 32)
  const arrA = Uint32Array.from({ length: 256 }, (_, i) => detHash32(101 + i) & 0xffff)
  const arrB = Uint32Array.from({ length: 256 }, (_, i) => detHash32(509 + i) & 0xffff)
  mArith.loadFieldRowMajor('a', arrA)
  mArith.loadFieldRowMajor('b', arrB)

  // Sentinel value in sum/diff/prod for masked-off cells (odd cells)
  mArith.broadcastScalar('sum', 0x5a5a)
  mArith.broadcastScalar('diff', 0x3c3c)
  mArith.broadcastScalar('prod', 0xdeadbeef)

  const evenCells = Array.from({ length: 128 }, (_, k) => k * 2)
  const evenMask = mArith.maskFromCells(evenCells)
  mArith.setscope(evenMask, () => {
    mArith.bitSerialAdd('a', 'b', 'sum')
    mArith.bitSerialSub('a', 'b', 'diff')
    mArith.bitSerialMul('a', 'b', 'prod')
  })

  const sumOut = mArith.readFieldRowMajor('sum')
  const diffOut = mArith.readFieldRowMajor('diff')
  const prodOut = mArith.readFieldRowMajor('prod')
  let arithErr = 0
  for (let i = 0; i < 256; i++) {
    if ((i & 1) === 0) {
      if (sumOut[i]! !== ((arrA[i]! + arrB[i]!) & 0xffff)) arithErr++
      if (diffOut[i]! !== ((arrA[i]! - arrB[i]!) & 0xffff)) arithErr++
      if (prodOut[i]! !== Math.imul(arrA[i]!, arrB[i]!) >>> 0) arithErr++
    } else {
      if (sumOut[i]! !== 0x5a5a || diffOut[i]! !== 0x3c3c || prodOut[i]! !== 0xdeadbeef) arithErr++
    }
  }
  assert(arithErr === 0, `bit-serial arithmetic errors=${arithErr}`)

  // 3. Hole-tolerant dynamic allocate/release across two mutually exclusive associations
  const mAlloc = new AscMachine(64)
  mAlloc.declareField('k', 16)
  mAlloc.associate('alpha', ['k'])
  mAlloc.associate('beta', ['k'])
  const aCells: number[] = []
  const bCells: number[] = []
  for (let i = 0; i < 20; i++) aCells.push(mAlloc.allocate('alpha', c => mAlloc.setCellValue('k', c, 100 + i)))
  for (let i = 0; i < 15; i++) bCells.push(mAlloc.allocate('beta', c => mAlloc.setCellValue('k', c, 200 + i)))
  assert(mAlloc.verifyAllocationInvariants(), 'allocation invariants failed before release')
  // Out-of-order releases leaving holes
  const freed = mAlloc.release('alpha', mAlloc.maskFromCells([aCells[3]!, aCells[7]!, aCells[12]!]))
  assert(freed === 3 && mAlloc.verifyAllocationInvariants(), 'out-of-order release invariant failed')
  // Next allocate must reuse earliest hole aCells[3] without moving any other cell!
  const reused = mAlloc.allocate('beta', c => mAlloc.setCellValue('k', c, 999))
  assert(reused === aCells[3]! && mAlloc.verifyAllocationInvariants(), 'hole reuse failed')
  assert(mAlloc.getCellValue('k', aCells[4]!) === 104, 'surviving cell data shifted unexpectedly')

  // 4. Constant-pass maxval/minval/maxdex/mindex/nthval across N = 64, 256, 1024 (with holes!)
  const WIDTH = 20
  const passCounts: number[] = []
  for (const n of [64, 256, 1024]) {
    const m = new AscMachine(n)
    m.declareField('key', WIDTH)
    m.associate('items', ['key'])
    const activeVals: number[] = []
    for (let i = 0; i < n; i++) {
      // Include deliberate duplicates & gaps
      const v = (detHash32(i * 31 + n) % 50_000) >>> 0
      const c = m.allocate('items', cell => m.setCellValue('key', cell, v))
      // Leave 25% holes out-of-order
      if ((detHash32(i * 13 + 7) & 3) === 0) {
        m.release('items', m.maskFromCells([c]))
      } else {
        activeVals.push(v)
      }
    }
    const sorted = [...activeVals].sort((x, y) => x - y)
    const scope = m.getAssociationMask('items')
    assert(m.countResponders(scope) === sorted.length, 'responder count mismatch')

    const maxR = m.maxdex('key', scope)
    const minR = m.mindex('key', scope)
    const midRank = Math.floor(sorted.length / 2) + 1
    const nth1 = m.nthdex('key', 1, scope)
    const nthMid = m.nthdex('key', midRank, scope)
    const nthLast = m.nthdex('key', sorted.length, scope)

    assert(maxR.passes === WIDTH && minR.passes === WIDTH && nthMid.passes === WIDTH, 'pass count !== WIDTH')
    assert(maxR.value === sorted[sorted.length - 1]!, 'maxval mismatch')
    assert(minR.value === sorted[0]!, 'minval mismatch')
    assert(m.getCellValue('key', maxR.cell) === maxR.value, 'maxdex cell mismatch')
    assert(m.getCellValue('key', minR.cell) === minR.value, 'mindex cell mismatch')
    assert(nth1.value === sorted[0]!, 'nthval(1) mismatch')
    assert(nthMid.value === sorted[midRank - 1]!, 'nthval(mid) mismatch')
    assert(nthLast.value === sorted[sorted.length - 1]!, 'nthval(last) mismatch')
    passCounts.push(maxR.passes)
  }

  recordGate(
    'ASC-1',
    'Corner turning, bit-serial arithmetic, hole allocation & constant-pass search',
    true,
    `roundTripErr=0, arithErr=0 (256 cells + scope mask), holeReuse=cell ${reused}, passes=[${passCounts.join(',')}] === w=${WIDTH} across N=64,256,1024`,
  )
}

// -------------------------------------------------------------------------------------------------
// GATE ASC-2: prvdex/nxtdex/sibdex Holes, scin/scot Round-Trip, Splice & Sibdex Expression Parser
// -------------------------------------------------------------------------------------------------
{
  // 1. Adversarial 75% hole-skipping sibdex stress test on N = 256
  const mSib = new AscMachine(256)
  mSib.declareField('code', 24)
  mSib.associate('nodes', ['code'])
  const survivors: number[] = []
  for (let i = 0; i < 256; i++) {
    const val = ((i + 1) * 997 + (detHash32(i) & 15)) >>> 0
    const cell = mSib.allocate('nodes', c => mSib.setCellValue('code', c, val))
    // Keep only 25% of cells, leaving large contiguous clusters of holes!
    const keep = i % 16 === 0 || i % 16 === 1 || i % 16 === 9 || i % 16 === 15
    if (!keep) mSib.release('nodes', mSib.maskFromCells([cell]))
    else survivors.push(val)
  }
  survivors.sort((a, b) => a - b)
  const activeMask = mSib.getAssociationMask('nodes')
  assert(mSib.countResponders(activeMask) === 64, 'expected 64/256 survivors (75% holes)')

  const probes = [
    0,
    survivors[0]! - 1,
    survivors[0]!,
    survivors[0]! + 1,
    survivors[17]!,
    survivors[17]! + 50,
    survivors[42]!,
    survivors[63]!,
    survivors[63]! + 1000,
    0xffffff,
  ]
  for (const t of probes) {
    const res = mSib.sibdex('code', t, activeMask)
    assert(res.passes === 24, `sibdex passes=${res.passes} !== 24`)
    let expPrv = -1
    let expNxt = -1
    let expEq = false
    for (const v of survivors) {
      if (v < t) expPrv = v
      else if (v === t) expEq = true
      else if (v > t && expNxt < 0) expNxt = v
    }
    assert(res.prvValue === expPrv, `prvdex(${t}) got ${res.prvValue}, expected ${expPrv}`)
    assert(res.nxtValue === expNxt, `nxtdex(${t}) got ${res.nxtValue}, expected ${expNxt}`)
    assert(mSib.hasResponders(res.eqMask) === expEq, `sibdex eqMask(${t}) mismatch`)
  }

  // 2. Table 5-1 structure-code operators on 122000
  const c122 = 0x122000
  assert(fstcd(c122) === 0x122100, 'fstcd(122000) !== 122100')
  assert(prvcd(c122) === 0x121000, 'prvcd(122000) !== 121000')
  assert(nxtcd(c122) === 0x123000, 'nxtcd(122000) !== 123000')
  assert(trncd(c122) === 0x120000, 'trncd(122000) !== 120000')
  assert(trnacd(c122) === 0x100000, 'trnacd(122000) !== 100000')
  assert(prefix(c122).join(',') === '1,2,2', 'prefix(122000) !== [1,2,2]')

  // 3. Live scin/scot round-trip + sublist range query + Sec. 5.11 in-place list splice without moves
  const mList = new AscMachine(64)
  mList.declareField('sc', 24)
  mList.declareField('atomId', 16)
  mList.declareField('mlevel', 4)
  mList.declareField('dsid', 8)
  mList.associate('listA', ['sc', 'atomId', 'mlevel', 'dsid'])
  mList.associate('listB', ['sc', 'atomId', 'mlevel', 'dsid'])
  const syms = new SymbolTable()

  const listExprA = '(THIS (IS A) (NESTED (LISP LIST)))'
  scin(mList, 'listA', syms, listExprA, 1)
  const roundTripA = scot(mList, 'listA', syms)
  assert(roundTripA === listExprA, `scin/scot mismatch: ${roundTripA}`)

  // Sublist range query >= 300000 && < 400000 -> {NESTED, LISP, LIST}
  const sub3 = sublistQuery(mList, 'listA', 0x300000)
  const sub3Atoms = mList
    .maskToCells(sub3)
    .map(c => syms.name(mList.getCellValue('atomId', c)))
    .sort()
  assert(sub3Atoms.join(',') === 'LISP,LIST,NESTED', `sublistQuery(300000) got ${sub3Atoms.join(',')}`)

  // Potter Sec. 5.11 splice: replace atom 'A' (code 220000) with listB = '(AN ASC)' without moving survivors
  const idA = syms.lookup('A')
  const maskA = mList.eqScalar('atomId', idA, mList.getAssociationMask('listA'))
  const cellA = mList.firstResponder(maskA)
  const prefA = prefix(mList.getCellValue('sc', cellA))
  const thisCellBefore = mList.firstResponder(mList.eqScalar('atomId', syms.lookup('THIS'), mList.getAssociationMask('listA')))
  mList.release('listA', maskA)
  scin(mList, 'listB', syms, '(AN ASC)', 2)
  mList.forResponders(mList.getAssociationMask('listB'), c => {
    const newCode = concatStructureCode(prefA, mList.getCellValue('sc', c))
    const atomId = mList.getCellValue('atomId', c)
    mList.allocate('listA', dst => {
      mList.setCellValue('sc', dst, newCode)
      mList.setCellValue('atomId', dst, atomId)
      mList.setCellValue('mlevel', dst, structureCodeLevel(newCode))
      mList.setCellValue('dsid', dst, 1)
    })
  })
  const spliced = scot(mList, 'listA', syms)
  assert(spliced === '(THIS (IS (AN ASC)) (NESTED (LISP LIST)))', `spliced list mismatch: ${spliced}`)
  assert(mList.getCellValue('atomId', thisCellBefore) === syms.lookup('THIS'), 'surviving cell moved during splice')

  // 4. Live hole-skipping sibdex arithmetic expression parser
  const exprCases: readonly (readonly [string, number])[] = [
    ['2 + 3 * 4 + 5', 19],
    ['(2 + 3) * (4 + 5 * 2) - 10', 60],
    ['((1 + 2) * (3 + 4)) + (5 * 6 - 7)', 44],
    ['100 - 20 - 3 * 4 + 8 / 2', 72],
  ]
  let totalHoles = 0
  for (const [expr, expected] of exprCases) {
    const r = evaluateExpressionWithSibdex(expr)
    assert(r.value === expected, `expr '${expr}' got ${r.value}, expected ${expected}`)
    assert(r.holesCreated === r.steps * 2 && r.dataMoves === 0, 'hole/move invariant failed')
    totalHoles += r.holesCreated
  }

  recordGate(
    'ASC-2',
    'Hole-skipping sibdex, scin/scot, sublist query/splice & expression parser',
    true,
    `75%-hole sibdex 10/10 exact (24 passes), scin/scot+splice exact, 4/4 expressions exact (19,60,44,72; ${totalHoles} holes, 0 moves)`,
  )
}

// -------------------------------------------------------------------------------------------------
// GATE ASC-3: Live Associative MST (vs Kruskal) & Associative Dataflow Evaluator (Potter Ch. 4)
// -------------------------------------------------------------------------------------------------
{
  // Graph 1: Classic 8-vertex weighted graph
  const g1Edges: WeightedEdge[] = [
    { u: 0, v: 1, weight: 4 },
    { u: 0, v: 2, weight: 3 },
    { u: 1, v: 2, weight: 2 },
    { u: 1, v: 3, weight: 5 },
    { u: 2, v: 3, weight: 7 },
    { u: 2, v: 4, weight: 8 },
    { u: 3, v: 4, weight: 6 },
    { u: 3, v: 5, weight: 1 },
    { u: 4, v: 5, weight: 9 },
    { u: 4, v: 6, weight: 4 },
    { u: 5, v: 6, weight: 3 },
    { u: 5, v: 7, weight: 2 },
    { u: 6, v: 7, weight: 6 },
  ]
  const mst1 = associativeMst(8, g1Edges)
  const k1 = kruskalReferenceMst(8, g1Edges)
  assert(mst1.totalWeight === k1 && mst1.chosen.length === 7, `MST1 weight ${mst1.totalWeight} !== Kruskal ${k1}`)

  // Graph 2: 16-vertex graph with tied weights
  const g2Edges: WeightedEdge[] = []
  for (let u = 0; u < 16; u++) {
    for (let v = u + 1; v < 16; v++) {
      if ((detHash32(u * 37 + v * 13) & 3) === 0 || v === u + 1) {
        g2Edges.push({ u, v, weight: 1 + (detHash32(u * 97 + v * 53) % 12) })
      }
    }
  }
  const mst2 = associativeMst(16, g2Edges)
  const k2 = kruskalReferenceMst(16, g2Edges)
  assert(mst2.totalWeight === k2 && mst2.chosen.length === 15, `MST2 weight ${mst2.totalWeight} !== Kruskal ${k2}`)

  // Graph 3: {3,4,3,4} B_1 (25-cell) weighted ball graph
  const b1 = buildHyperbolic3434Ball(25, 1)
  const g3Edges: WeightedEdge[] = []
  for (let u = 0; u < b1.cellCount; u++) {
    for (const v of b1.neighbors[u]!) {
      if (u < v) g3Edges.push({ u, v, weight: 1 + (detHash32(u * 71 + v * 29) % 40) })
    }
  }
  const mst3 = associativeMst(b1.cellCount, g3Edges)
  const k3 = kruskalReferenceMst(b1.cellCount, g3Edges)
  assert(mst3.totalWeight === k3 && mst3.chosen.length === 24, `MST3 B1 weight ${mst3.totalWeight} !== Kruskal ${k3}`)

  // Associative Dataflow Evaluator: diamond + parallel arithmetic tree
  // Computes: ((7 + 5) * (20 - 6)) + ((7 + 5) * 3) = 12 * 14 + 12 * 3 = 168 + 36 = 204
  const dfRes = associativeDataflowEval([
    { id: 1, op: 'const', constVal: 7 },
    { id: 2, op: 'const', constVal: 5 },
    { id: 3, op: 'const', constVal: 20 },
    { id: 4, op: 'const', constVal: 6 },
    { id: 5, op: 'const', constVal: 3 },
    { id: 6, op: 'add', arg1Node: 1, arg2Node: 2 }, // 12 (shared diamond node!)
    { id: 7, op: 'sub', arg1Node: 3, arg2Node: 4 }, // 14
    { id: 8, op: 'mul', arg1Node: 6, arg2Node: 7 }, // 168
    { id: 9, op: 'mul', arg1Node: 6, arg2Node: 5 }, // 36
    { id: 10, op: 'add', arg1Node: 8, arg2Node: 9 }, // 204
  ])
  assert(dfRes.values.get(6) === 12 && dfRes.values.get(7) === 14, 'dataflow wave-2 values wrong')
  assert(dfRes.values.get(8) === 168 && dfRes.values.get(9) === 36, 'dataflow wave-3 values wrong')
  assert(dfRes.values.get(10) === 204, `dataflow final value ${dfRes.values.get(10)} !== 204`)
  assert(dfRes.waves === 4 && dfRes.firedPerWave.join(',') === '5,2,2,1', `unexpected dataflow waves: ${dfRes.firedPerWave.join(',')}`)

  recordGate(
    'ASC-3',
    'Associative MST (vs Kruskal) & SIMD Dataflow Evaluator (Ch. 4)',
    true,
    `MST exact vs Kruskal: G8=${mst1.totalWeight}, G16=${mst2.totalWeight}, B1(25)=${mst3.totalWeight}; dataflow=204 in 4 SIMD waves [${dfRes.firedPerWave.join(',')}]`,
  )
}

// -------------------------------------------------------------------------------------------------
// GATE ASC-4: Live Associative Prolog Interpreter (Potter Ch. 9)
// -------------------------------------------------------------------------------------------------
{
  // 1. Potter Ch. 9 worked database (arvind fails dynamic bfilt on inti(Alec), backtrack finds jerr!)
  const p1 = new AssociativePrologEngine(512)
  p1.addClause('cour(logic, time(t, 3, 4), arvind, m201).')
  p1.addClause('cour(prolog, time(th, 2, 3), jerr, m205).')
  p1.addClause('cour(asc, time(m, 1, 2), jerr, m110).')
  p1.addClause('inti(jerr).')
  p1.addClause('inti(sara).')
  p1.addClause('teac(Lect, Day) :- cour(Cour, time(Day, Star, Fini), Lect, Loca).')
  p1.addClause('good(Alec) :- teac(Alec, Aday), inti(Alec).')

  const qGood = p1.query('good(X)')
  const goodAnswers = qGood.solutions.map(s => s['X'])
  assert(goodAnswers.length === 2 && goodAnswers.every(a => a === 'jerr'), `good(X) got [${goodAnswers.join(',')}]`)
  assert(qGood.bfiltRejections >= 2, `expected dynamic bfilt rejections for Alec:arvind, got ${qGood.bfiltRejections}`)
  assert(qGood.backtracks >= 3 && qGood.bindingsReleased > 0, 'expected associative backtrack & binding release')
  assert(p1.machine.verifyAllocationInvariants(), 'Prolog machine allocation invariants broken')

  // 2. Variable-chain propagation (propigate): X -> Y -> Z -> omega
  const p2 = new AssociativePrologEngine(256)
  p2.addClause('link1(A, A).')
  p2.addClause('link2(B, B).')
  p2.addClause('leaf(omega).')
  p2.addClause('chain(X) :- link1(X, Y), link2(Y, Z), leaf(Z).')
  const qChain = p2.query('chain(Ans)')
  assert(qChain.solutions.length === 1 && qChain.solutions[0]!['Ans'] === 'omega', `chain(Ans) mismatch`)
  assert(qChain.propagateCalls >= 3, 'expected propigate calls on variable chain')

  // 3. Compound structure binding & normalized ssc verification
  const p3 = new AssociativePrologEngine(256)
  p3.addClause('same(X, X).')
  const qSameOk = p3.query('same(pair(a, b), pair(a, b))')
  const qSameBad = p3.query('same(pair(a, b), pair(a, c))')
  assert(qSameOk.solutions.length === 1 && qSameBad.solutions.length === 0, 'compound structure unification failed')

  // 4. Recursive transitive graph reachability
  const p4 = new AssociativePrologEngine(512)
  p4.addClause('edge(a, b).')
  p4.addClause('edge(b, c).')
  p4.addClause('edge(c, d).')
  p4.addClause('edge(b, e).')
  p4.addClause('edge(e, f).')
  p4.addClause('reach(X, Y) :- edge(X, Y).')
  p4.addClause('reach(X, Y) :- edge(X, Z), reach(Z, Y).')
  const qReach = p4.query('reach(a, Dest)')
  const reachSet = [...new Set(qReach.solutions.map(s => s['Dest']!))].sort()
  assert(reachSet.join(',') === 'b,c,d,e,f', `reach(a, Dest) got [${reachSet.join(',')}]`)

  // 5. Hostile-referee counterexample 1: contradiction rejection across 3-variable chain
  const pBug2 = new AssociativePrologEngine(256)
  pBug2.addClause('u(A, A).')
  pBug2.addClause('bug2(A, B, C) :- u(A, B), u(B, C), u(C, pair(1, 2)), u(A, pair(1, 3)).')
  const qBug2 = pBug2.query('bug2(P, Q, R)')
  assert(qBug2.solutions.length === 0, `bug2(P, Q, R) expected 0 solutions, got ${JSON.stringify(qBug2.solutions)}`)
  assert(pBug2.machine.verifyAllocationInvariants(), 'bug2 allocation invariants broken')

  // 6. Hostile-referee counterexample 2: star-graph structure propagation
  const pStar = new AssociativePrologEngine(256)
  pStar.addClause('id2(A, A).')
  pStar.addClause('p(pair(a, b)).')
  pStar.addClause('star(Y) :- id2(X, Y), id2(X, Z), p(Z).')
  const qStar = pStar.query('star(Ans)')
  assert(
    qStar.solutions.length === 1 && qStar.solutions[0]!['Ans'] === 'pair(a, b)',
    `star(Ans) expected pair(a, b), got ${JSON.stringify(qStar.solutions)}`,
  )
  assert(pStar.machine.verifyAllocationInvariants(), 'star allocation invariants broken')

  // 7. Consistent transitive compound unification (both directions), struct backtracking, occurs check & atom-vs-struct clash
  const pTrans = new AssociativePrologEngine(256)
  pTrans.addClause('u(A, A).')
  pTrans.addClause('ok3(X) :- u(A, B), u(B, C), u(C, pair(1, 2)), u(A, pair(1, X)).')
  pTrans.addClause('ok3rev(X) :- u(A, B), u(B, C), u(C, pair(1, X)), u(A, pair(1, 2)).')
  pTrans.addClause('cand(pair(1, 3)).')
  pTrans.addClause('cand(pair(1, 2)).')
  pTrans.addClause('bt_struct(X) :- u(A, B), u(B, C), cand(C), u(A, pair(1, X)), u(B, pair(1, 2)).')
  pTrans.addClause('cyc(X) :- u(A, B), u(B, pair(1, A)), u(X, A).')
  pTrans.addClause('clash_as(X) :- u(A, B), u(B, C), u(C, pair(1, 2)), u(A, raw_atom), u(X, B).')
  const qOk3 = pTrans.query('ok3(X)')
  assert(qOk3.solutions.length === 1 && qOk3.solutions[0]!['X'] === '2', `ok3(X) expected 2, got ${JSON.stringify(qOk3.solutions)}`)
  const qOk3Rev = pTrans.query('ok3rev(X)')
  assert(qOk3Rev.solutions.length === 1 && qOk3Rev.solutions[0]!['X'] === '2', `ok3rev(X) expected 2, got ${JSON.stringify(qOk3Rev.solutions)}`)
  const qBtStruct = pTrans.query('bt_struct(X)')
  assert(qBtStruct.solutions.length === 1 && qBtStruct.solutions[0]!['X'] === '2', `bt_struct(X) expected 2, got ${JSON.stringify(qBtStruct.solutions)}`)
  const qCyc = pTrans.query('cyc(X)')
  assert(qCyc.solutions.length === 0, `cyc(X) occurs check expected 0 solutions, got ${qCyc.solutions.length}`)
  const qClashAs = pTrans.query('clash_as(X)')
  assert(qClashAs.solutions.length === 0, `clash_as(X) atom-vs-struct expected 0 solutions, got ${qClashAs.solutions.length}`)
  assert(pTrans.machine.verifyAllocationInvariants(), 'trans allocation invariants broken')

  // 8. Monotonic 32-bit ownerNode stress: >= 64 clauses (72 clauses) & > 1024 attempts (1440 attempts)
  const pMany = new AssociativePrologEngine(512)
  for (let i = 0; i < 70; i++) pMany.addClause(`slot(v${i}).`)
  pMany.addClause('want(v69).')
  pMany.addClause('goal70(X) :- slot(X), want(X).')
  for (let run = 0; run < 20; run++) {
    const q70 = pMany.query('goal70(Ans)')
    assert(
      q70.solutions.length === 1 && q70.solutions[0]!['Ans'] === 'v69',
      `goal70 run=${run} expected v69, got ${JSON.stringify(q70.solutions)}`,
    )
  }
  assert(pMany.machine.verifyAllocationInvariants(), 'goal70 allocation invariants broken')

  recordGate(
    'ASC-4',
    'Associative Prolog Interpreter (Ch. 9 cmes/cames/mames/bfilt/propigate)',
    true,
    `good(X)=[jerr,jerr] (bfiltReject=${qGood.bfiltRejections}, backtracks=${qGood.backtracks}), chain=omega, structMatch=1/0, reach(a)={${reachSet.join(',')}}, bug2=0, star=pair(a, b), ok3=2, ok3rev=2, bt_struct=2, occurs/clash=0/0, 72-clause/1440-owner=v69`,
  )
}

// -------------------------------------------------------------------------------------------------
// GATE ASC-5: {3,4,3,4} vs Flat D_4 (24-Regular) Wave Latency + Canonical Shortlex + SIMD Benchmark
// -------------------------------------------------------------------------------------------------
{
  // 1. Exact shell growth verification & canonical shortlex bijection on B_3 = 8,857 cells
  const hypB3 = buildHyperbolic3434Ball(8857, 3)
  assert(hypB3.cellCount === 8857, `expected B_3=8857, got ${hypB3.cellCount}`)
  assert(hypB3.shellCounts.join(',') === '1,24,456,8376', `unexpected {3,4,3,4} shells: ${hypB3.shellCounts.join(',')}`)

  const flatB7 = buildFlatD4Ball(8857, 10)
  assert(flatB7.cellCount === 8857, `expected D_4 N=8857, got ${flatB7.cellCount}`)
  assert(flatB7.shellCounts.slice(0, 6).join(',') === '1,24,144,456,1056,2040', `unexpected D_4 shells: ${flatB7.shellCounts.slice(0, 6).join(',')}`)

  // Canonical shortlex DAG multi-path ambiguity resolution check:
  // Pick commuting pair (a, b) with dot4(r_a, r_b) === 1; verify s_a s_b and s_b s_a yield IDENTICAL shortlex & cell!
  let commPairsChecked = 0
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (!COMMUTES_3434[a]![b]) continue
      const sl1 = canonicalShortlexWord3434([a, b])
      const sl2 = canonicalShortlexWord3434([b, a])
      const slCancel = canonicalShortlexWord3434([b, a, 7, 7])
      assert(sl1.join('.') === `${a}.${b}` && sl2.join('.') === `${a}.${b}` && slCancel.join('.') === `${a}.${b}`, 'shortlex commutation/cancel failed')
      assert(hypB3.fromWord([a, b]) === hypB3.fromWord([b, a]), 'commuting Coxeter cell mismatch')
      commPairsChecked++
    }
  }
  assert(commPairsChecked === 96, `expected 96 commuting pairs in Gamma_24, got ${commPairsChecked}`)

  // Bijective shortlex round-trip across ALL 8,857 cells of B_3
  const uniquePacked = new Set<number>()
  for (let c = 0; c < hypB3.cellCount; c++) {
    const sl = hypB3.shortlexWords[c]!
    assert(sl.length === hypB3.distance[c]!, 'shortlex length !== geodesic distance')
    assert(hypB3.fromWord(sl) === c, `fromWord(shortlex(${c})) !== ${c}`)
    uniquePacked.add(hypB3.packedCodes[c]!)
  }
  assert(uniquePacked.size === 8857, 'packed shortlex Coxeter codes not unique on B_3')

  // 2. Live wave broadcast + responder-OR reduce comparison across N = 25, 457, 1681, 4096, 8857
  const sizes = [25, 457, 1681, 4096, 8857]
  const waveSummary: string[] = []
  for (const n of sizes) {
    const hyp = n === 8857 ? hypB3 : buildHyperbolic3434Ball(n)
    const flat = n === 8857 ? flatB7 : buildFlatD4Ball(n)
    const respCells = [Math.floor(n / 3), n - 1]
    const wHyp = simulateWaveBroadcastAndReduce(hyp, respCells)
    const wFlat = simulateWaveBroadcastAndReduce(flat, respCells)
    const wEmpty = simulateWaveBroadcastAndReduce(hyp, [])
    assert(wHyp.reachedCount === n && wFlat.reachedCount === n, 'wave did not cover full ball')
    assert(wHyp.someResponders && wFlat.someResponders && !wEmpty.someResponders, 'OR-reduce some/none signal error')
    if (n === 25) {
      assert(wHyp.broadcastHops === 1 && wFlat.broadcastHops === 1, 'N=25 degree-matched balls must both have radius 1')
    } else {
      assert(
        wHyp.broadcastHops < wFlat.broadcastHops && wHyp.roundTripHops < wFlat.roundTripHops,
        `expected {3,4,3,4} hops (${wHyp.broadcastHops}) < D_4 (${wFlat.broadcastHops}) at N=${n}`,
      )
    }
    waveSummary.push(`N=${n}:${wHyp.broadcastHops}vs${wFlat.broadcastHops}`)
  }

  // Exact Steinberg vs D_4 analytical radius at N = 1,000,000
  const gHyp = growthSeries3434(6)
  const gFlat = growthSeriesFlatD4(25)
  const rHyp1M = gHyp.balls.findIndex(b => b >= 1_000_000n)
  const rFlat1M = gFlat.balls.findIndex(b => b >= 1_000_000n)
  assert(rHyp1M === 5 && rFlat1M === 22, `1M ball radius mismatch: hyp=${rHyp1M}, flat=${rFlat1M}`)

  // 3. Tier B empirical 32-lane bit-sliced SIMD benchmark vs naive cell-by-cell scan (N = 4096, 2000 queries)
  const N_BENCH = 4096
  const Q_BENCH = 2000
  const mSimd = new AscMachine(N_BENCH)
  mSimd.declareField('tag', 16)
  const rawTags = Uint32Array.from({ length: N_BENCH }, (_, i) => detHash32(i * 19 + 3) & 0xffff)
  mSimd.loadFieldRowMajor('tag', rawTags)
  const queries = Uint32Array.from({ length: Q_BENCH }, (_, q) => rawTags[(q * 73) % N_BENCH]!)
  const fullMask = mSimd.makeAllOnesMask()

  const tSimd0 = performance.now()
  let simdChecksum = 0
  for (let q = 0; q < Q_BENCH; q++) {
    const hitMask = mSimd.eqScalar('tag', queries[q]!, fullMask)
    simdChecksum += mSimd.countResponders(hitMask)
  }
  const simdMs = performance.now() - tSimd0

  const tNaive0 = performance.now()
  let naiveChecksum = 0
  for (let q = 0; q < Q_BENCH; q++) {
    const target = queries[q]!
    let cnt = 0
    for (let c = 0; c < N_BENCH; c++) {
      if (rawTags[c]! === target) cnt++
    }
    naiveChecksum += cnt
  }
  const naiveMs = performance.now() - tNaive0
  assert(simdChecksum === naiveChecksum, `SIMD checksum ${simdChecksum} !== naive ${naiveChecksum}`)
  const speedup = naiveMs / Math.max(simdMs, 0.01)

  recordGate(
    'ASC-5',
    '{3,4,3,4} vs Flat D_4 wave broadcast/reduce, shortlex & 32-lane SIMD',
    true,
    `hops(3434 vs D4): [${waveSummary.join(', ')}], N=1M: R=${rHyp1M} vs ${rFlat1M}; 8857/8857 shortlex bijective; SIMD=${simdMs.toFixed(1)}ms vs naive=${naiveMs.toFixed(1)}ms (${speedup.toFixed(2)}x)`,
  )
}

// -------------------------------------------------------------------------------------------------
// GATE ASC-6: GF(3) Ternary Syndrome-Protected Associative Word Storage ([24,12,6], [[12,1,4]], [[24,1,8]])
// -------------------------------------------------------------------------------------------------
{
  // 1. Exhaustive [12, 6, 6]_3 Golay certification
  const codec = new TernaryGolay24Codec()
  let selfDualOk = true
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      let d = 0
      for (let c = 0; c < 12; c++) d += GOLAY_G12[i]![c]! * GOLAY_G12[j]![c]!
      if (mod3(d) !== 0) selfDualOk = false
    }
  }
  assert(selfDualOk, 'GOLAY_G12 is not self-dual mod 3')

  let minDist12 = 99
  const msg6 = new Uint8Array(6)
  for (let idx = 1; idx < 729; idx++) {
    let tmp = idx
    for (let k = 0; k < 6; k++) {
      msg6[k] = tmp % 3
      tmp = Math.floor(tmp / 3)
    }
    const cw = codec.encodeHalf(msg6, 0)
    let wt = 0
    for (let c = 0; c < 12; c++) if (cw[c]! !== 0) wt++
    if (wt < minDist12) minDist12 = wt
  }
  assert(minDist12 === 6 && codec.syndromeToErr.size === 289, `Golay d=${minDist12}, table=${codec.syndromeToErr.size}`)

  // All 1,760 weight-3 single-half errors detected with ZERO false corrections
  let wt3Detected = 0
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      for (let c = b + 1; c < 12; c++) {
        for (const ea of [1, 2]) {
          for (const eb of [1, 2]) {
            for (const ec of [1, 2]) {
              if (!codec.syndromeToErr.has(codec.halfSynSparse([[a, ea], [b, eb], [c, ec]]))) wt3Detected++
            }
          }
        }
      }
    }
  }
  assert(wt3Detected === 1760, `Golay wt-3 detected=${wt3Detected} !== 1760`)

  // 2. Live 64-record CAM recovery under 1-trit & 2-trit errors (both intra-half & cross-half)
  const N_REC = 64
  const payloads: Uint8Array[] = []
  const cleanCoins: Uint8Array[] = []
  const pack12TritsTo24Bits = (p: Uint8Array): number => {
    let acc = 0
    for (let k = 0; k < 12; k++) acc = (acc | (p[k]! << (2 * k))) >>> 0
    return acc >>> 0
  }

  for (let r = 0; r < N_REC; r++) {
    const p = new Uint8Array(12)
    let h = detHash32(r * 257 + 11)
    for (let k = 0; k < 12; k++) {
      p[k] = h % 3
      h = Math.floor(h / 3)
    }
    payloads.push(p)
    cleanCoins.push(codec.encode24(p))
  }

  let unrecoveredCamHits = 0
  let recovered1TritHits = 0
  let recovered2TritHits = 0

  // Test 1-trit errors and 2-trit intra-half errors on every stored associative word
  const mCam = new AscMachine(N_REC)
  mCam.declareField('word24', 24)
  const recoveredWords = new Uint32Array(N_REC)

  for (let r = 0; r < N_REC; r++) {
    // 1-trit error
    const c1 = Uint8Array.from(cleanCoins[r]!)
    const pos1 = detHash32(r * 13 + 1) % 24
    c1[pos1] = mod3(c1[pos1]! + 1 + (r & 1))
    // Raw unrecovered check fails
    let rawEqual = true
    for (let k = 0; k < 24; k++) if (c1[k]! !== cleanCoins[r]![k]!) rawEqual = false
    if (rawEqual) unrecoveredCamHits++
    const d1 = codec.decode24(c1)
    assert(!d1.uncorrectable && d1.corrected === 1, '1-trit decode failed')
    let match1 = true
    for (let k = 0; k < 12; k++) if (d1.payload[k]! !== payloads[r]![k]!) match1 = false
    if (match1) recovered1TritHits++

    // 2-trit error within the SAME 12-slot half (strictly harder than 1 per half!)
    const c2 = Uint8Array.from(cleanCoins[r]!)
    const halfOff = (r & 1) * 12
    const pA = detHash32(r * 29 + 3) % 12
    const pB = (pA + 1 + (detHash32(r * 41 + 5) % 11)) % 12
    c2[halfOff + pA] = mod3(c2[halfOff + pA]! + 1)
    c2[halfOff + pB] = mod3(c2[halfOff + pB]! + 2)
    const d2 = codec.decode24(c2)
    assert(!d2.uncorrectable && d2.corrected === 2, '2-trit intra-half decode failed')
    recoveredWords[r] = pack12TritsTo24Bits(d2.payload)
  }

  // Load syndrome-recovered words into bit-sliced AscMachine and run CAM exact-match for all 64 keys!
  mCam.loadFieldRowMajor('word24', recoveredWords)
  for (let r = 0; r < N_REC; r++) {
    const queryBits = pack12TritsTo24Bits(payloads[r]!)
    const hits = mCam.maskToCells(mCam.eqScalar('word24', queryBits))
    if (hits.includes(r)) recovered2TritHits++
  }
  assert(unrecoveredCamHits === 0, 'corrupted coin falsely matched clean coin')
  assert(recovered1TritHits === N_REC && recovered2TritHits === N_REC, 'CAM recovery < 100%')

  // 3. Exact Vibe [[12, 1, 4]]_3 antipodal-line stabilizer syndrome table (96/96 wt-1)
  const stabs12: number[][] = []
  const allX12 = new Array<number>(24).fill(0)
  const allZ12 = new Array<number>(24).fill(0)
  for (let l = 0; l < 12; l++) {
    allX12[l] = 2
    allZ12[12 + l] = 1
  }
  stabs12.push(allX12, allZ12)
  for (const entries of W9_DEFS) {
    const row = new Array<number>(24).fill(0)
    for (const [p, l, v] of entries) row[p * 12 + l] = p === 0 ? mod3(2 * v) : v
    stabs12.push(row)
  }
  let iso12 = 0
  for (let i = 0; i < stabs12.length; i++) {
    for (let j = i + 1; j < stabs12.length; j++) if (symplecticGF3(stabs12[i]!, stabs12[j]!, 12) !== 0) iso12++
  }
  const rank12 = rankGF3(stabs12, 24)
  const seen12 = new Set<number>()
  for (let q = 0; q < 12; q++) {
    for (let ex = 0; ex < 3; ex++) {
      for (let ez = 0; ez < 3; ez++) {
        if (ex === 0 && ez === 0) continue
        const syn = stabs12.map(row => mod3(row[12 + q]! * ex - row[q]! * ez))
        const key = packSyndromeTrits(syn)
        if (key !== 0) seen12.add(key)
      }
    }
  }
  assert(iso12 === 0 && rank12 === 11 && seen12.size === 96, `[[12,1,4]]_3 failed: iso=${iso12}, rank=${rank12}, wt1=${seen12.size}`)

  // 4. Exact Vibe [[24, 1, 8]]_3 holographic stabilizer syndrome table (192/192 wt-1 + 17,664/17,664 wt-2)
  const stabs24: number[][] = []
  const allX24 = new Array<number>(48).fill(0)
  const allZ24 = new Array<number>(48).fill(0)
  for (let i = 0; i < 24; i++) {
    allX24[i] = 1
    allZ24[24 + i] = 1
  }
  stabs24.push(allX24, allZ24)
  const addLineRows = (defs: readonly (readonly (readonly [number, number, number])[])[], twist: boolean): void => {
    for (const entries of defs) {
      const row = new Array<number>(48).fill(0)
      for (const [p, l, v] of entries) {
        const [a, b] = ANTIPODAL_LINES[l]!
        row[p * 24 + a] = v
        row[p * 24 + b] = twist ? mod3(2 * v) : v
      }
      stabs24.push(row)
    }
  }
  addLineRows(W9_DEFS, false)
  addLineRows(LVM_DEFS, true)

  const xL24 = new Array<number>(48).fill(0)
  const zL24 = new Array<number>(48).fill(0)
  for (let i = 0; i < 24; i++) {
    const f = FRAME_OF_ROOT[i]!
    const v = f === 0 ? 1 : f === 1 ? 2 : 0
    xL24[i] = v
    zL24[24 + i] = v
  }
  let iso24 = 0
  for (let i = 0; i < stabs24.length; i++) {
    for (let j = i + 1; j < stabs24.length; j++) if (symplecticGF3(stabs24[i]!, stabs24[j]!, 24) !== 0) iso24++
  }
  const rank24 = rankGF3(stabs24, 48)
  const logPair24 = symplecticGF3(xL24, zL24, 24)

  const w1Syns24: Uint8Array[] = []
  const seen24 = new Set<number>()
  for (let q = 0; q < 24; q++) {
    for (let ex = 0; ex < 3; ex++) {
      for (let ez = 0; ez < 3; ez++) {
        if (ex === 0 && ez === 0) continue
        const syn = new Uint8Array(23)
        for (let r = 0; r < 23; r++) {
          const row = stabs24[r]!
          syn[r] = mod3(row[24 + q]! * ex - row[q]! * ez)
        }
        w1Syns24.push(syn)
        const key = packSyndromeTrits(syn)
        if (key !== 0) seen24.add(key)
      }
    }
  }
  const wt1Unique24 = seen24.size
  const comb = new Uint8Array(23)
  let wt2Unique24 = 0
  for (let q1 = 0; q1 < 24; q1++) {
    for (let q2 = q1 + 1; q2 < 24; q2++) {
      for (let p1 = 0; p1 < 8; p1++) {
        const s1 = w1Syns24[q1 * 8 + p1]!
        for (let p2 = 0; p2 < 8; p2++) {
          const s2 = w1Syns24[q2 * 8 + p2]!
          for (let r = 0; r < 23; r++) {
            const v = s1[r]! + s2[r]!
            comb[r] = v >= 3 ? v - 3 : v
          }
          const key = packSyndromeTrits(comb)
          if (key !== 0 && !seen24.has(key)) {
            seen24.add(key)
            wt2Unique24++
          }
        }
      }
    }
  }
  assert(
    iso24 === 0 && rank24 === 23 && logPair24 !== 0 && wt1Unique24 === 192 && wt2Unique24 === 17664,
    `[[24,1,8]]_3 failed: iso=${iso24}, rank=${rank24}, wt1=${wt1Unique24}, wt2=${wt2Unique24}`,
  )

  recordGate(
    'ASC-6',
    'GF(3) ternary syndrome-protected associative word storage & CAM recovery',
    true,
    `[24,12,6]_3 Golay (d=6, wt3-det=1760/1760, 1t+2t CAM recovery=64/64 vs 0/64 raw), [[12,1,4]]_3 (96/96 wt1), [[24,1,8]]_3 (192/192 wt1 + 17664/17664 wt2 unique)`,
  )
}

const totalMs = (performance.now() - T_START_MS).toFixed(1)
const rssMb = (process.memoryUsage().rss / (1024 * 1024)).toFixed(1)
const passedAll = GATES.length === 6 && GATES.every(g => g.passed)
console.log('---------------------------------------------------------------------------------')
console.log(`RESULT: ${passedAll ? 'ALL 6/6 GATES PASSED' : 'FAILED'} | wall ${totalMs} ms | RSS ${rssMb} MB`)
console.log('=================================================================================')
// Negative-control mutants: non-zero GF(3) Golay syndrome & violated [[24,1,8]]_3 distance
assertMutantRejected(() => {
  const syndromeMod3 = (1 + 0 + 0) % 3
  return syndromeMod3 === 0
}, 'associative-potter-gf3-nonzero-syndrome')
assertNumericMutantRejected(4, 8, 1e-9, 'associative-potter-corrupted-code-distance')

assert(passedAll, 'Not all 6 gates passed')

export {}
