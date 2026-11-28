// Potter SITDAC/ASC Associative Computer & Structure-Code Engine on the {3,4,3,4} Bulk.
//
// Strictly deterministic (ZERO Math.random), zero external dependencies, strict TypeScript clean
// (--strict --noUncheckedIndexedAccess). Implements:
//   1. Exact {3,4,3,4} Right-Angled Coxeter Bulk (24 D_4 roots, Foata normal form, canonical shortlex
//      Coxeter words) + degree-matched flat 4D D_4 ({3,4,3,3}, 24-regular) control + wave broadcast /
//      responder-OR reduce latency simulator.
//   2. Bit-Sliced Corner-Turned SITDAC Machine (AscMachine) with 32-bit Uint32Array lanes, exact
//      lossless corner turning, mutually exclusive associations, hole-tolerant allocate/release,
//      Potter scope stack (setscope, ifElse, ifElseNany, any, get, next, forResponders, whileResponders),
//      exact bit-serial arithmetic (add, sub, mul), and constant-pass Falkoff-Potter numeric search
//      (maxval, minval, maxdex, mindex, nthval, nthdex, prvdex, nxtdex, sibdex).
//   3. Potter Structure Codes (fstcd, prvcd, nxtcd, trncd, trnacd, prefix, scin, scot, sublistQuery),
//      hole-skipping sibdex arithmetic expression parser, and canonical shortlex {3,4,3,4} addressing.
//   4. Classic Potter ASC Algorithms: Associative MST (Ch. 4), Associative Dataflow Evaluator (Ch. 4),
//      and Full Associative Prolog Interpreter (Ch. 9: cmes, cames, mames, bfilt, propigate,
//      non-destructive associative backtracking stack).
//   5. Holographic Error-Protected Associative Word Storage: [24, 12, 6]_3 dual extended ternary Golay
//      24-slot coin codec + exact Vibe [[12, 1, 4]]_3 and [[24, 1, 8]]_3 GF(3) stabilizer decoders.

// ============================================================================
// 1. EXACT {3,4,3,4} BULK & DEGREE-MATCHED FLAT D_4 CONTROL SUBSTRATES
// ============================================================================

export type Root4 = readonly [number, number, number, number]

export const ROOTS_D4: readonly Root4[] = (() => {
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

export const OPPOSITE_ROOT: readonly number[] = ROOTS_D4.map(r =>
  ROOTS_D4.findIndex(o => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
)

export const ANTIPODAL_LINES: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < 24; i++) {
    const opp = OPPOSITE_ROOT[i]!
    if (i < opp) out.push([i, opp])
  }
  return out
})()

export const FRAME_OF_ROOT: readonly number[] = ROOTS_D4.map(r => {
  const n0 = r[0] !== 0
  const n1 = r[1] !== 0
  const n2 = r[2] !== 0
  const n3 = r[3] !== 0
  return (n0 && n1) || (n2 && n3) ? 0 : (n0 && n2) || (n1 && n3) ? 1 : 2
})

// In the right-angled ideal 24-cell {3,4,3,4}, two facet reflections commute (m_ab = 2) iff
// 2B(n_a, n_b) = 2(r_a . r_b) - 2 = 0, i.e. dot4(r_a, r_b) === 1 (8 commuting neighbors per facet).
export const COMMUTES_3434: readonly (readonly boolean[])[] = Array.from({ length: 24 }, (_, a) =>
  Array.from({ length: 24 }, (_, b) => dot4(ROOTS_D4[a]!, ROOTS_D4[b]!) === 1),
)

export const BLOCKER_3434: Int32Array = Int32Array.from({ length: 24 }, (_, a) => {
  let mask = 0
  for (let b = 0; b < 24; b++) {
    if (a === b || !COMMUTES_3434[a]![b]) {
      mask |= 1 << b
    }
  }
  return mask
})

export function popcnt32(x: number): number {
  let v = x >>> 0
  v = v - ((v >>> 1) & 0x55555555)
  v = (v & 0x33333333) + ((v >>> 2) & 0x33333333)
  return (((v + (v >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

export function ctz32(x: number): number {
  const v = x >>> 0
  if (v === 0) return 32
  return 31 - Math.clz32((v & -v) >>> 0)
}

// Reduce any raw generator word in W({3,4,3,4}) to its exact Cartier-Foata step masks.
export function reduceWordToFoata3434(word: readonly number[]): number[] {
  const steps: number[] = []
  for (const s of word) {
    if (s < 0 || s >= 24) {
      throw new Error(`potter-asc: invalid {3,4,3,4} generator ${s}`)
    }
    const bit = 1 << s
    const block = BLOCKER_3434[s]!
    let i = steps.length - 1
    while (i >= 0 && (steps[i]! & block) === 0) {
      i--
    }
    if (i >= 0 && (steps[i]! & bit) !== 0) {
      steps[i] = steps[i]! & ~bit
      if (steps[i] === 0) {
        steps.splice(i, 1)
      } else {
        // Re-compact any later letters that were only blocked by s (already valid since steps after i commuted with s).
      }
    } else if (i + 1 < steps.length) {
      steps[i + 1] = steps[i + 1]! | bit
    } else {
      steps.push(bit)
    }
  }
  return steps
}

// Compute the UNIQUE canonical shortlex Coxeter word of any raw {3,4,3,4} word.
// By Cartier-Foata trace theory, the set of left descents D_L(w) equals the first Foata step F_1(w),
// so peeling min(F_1(w)) and re-floating the residual steps gives the exact lexicographically smallest
// reduced word in W({3,4,3,4}).
export function canonicalShortlexWord3434(rawWord: readonly number[]): number[] {
  const initialSteps = reduceWordToFoata3434(rawWord)
  let totalLen = 0
  for (const m of initialSteps) totalLen += popcnt32(m)
  if (totalLen === 0) return []

  // Convert to ordered flat sequence by Foata steps, then iteratively extract min(F_1)
  let steps = initialSteps
  const out: number[] = []
  for (let stepIdx = 0; stepIdx < totalLen; stepIdx++) {
    const firstMask = steps[0]!
    const gMin = ctz32(firstMask)
    out.push(gMin)

    // Remove gMin from steps[0] and rebuild left-canonical Foata steps of the remaining letters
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

// Pack a shortlex {3,4,3,4} word of length <= 6 into a 30-bit unsigned structure code
// (5 bits per generator, digit = g + 1 in 1..24, 0 = empty, MSD first, right zero-filled).
export function packCoxeterStructureCode(shortlex: readonly number[], maxDigits = 6): number {
  if (shortlex.length > maxDigits) {
    throw new Error(`potter-asc: word length ${shortlex.length} exceeds ${maxDigits} packed digits`)
  }
  let code = 0
  for (let i = 0; i < shortlex.length; i++) {
    const digit = shortlex[i]! + 1
    const shift = (maxDigits - 1 - i) * 5
    code = (code | (digit << shift)) >>> 0
  }
  return code >>> 0
}

export function unpackCoxeterStructureCode(code: number, maxDigits = 6): number[] {
  const out: number[] = []
  for (let i = 0; i < maxDigits; i++) {
    const shift = (maxDigits - 1 - i) * 5
    const digit = (code >>> shift) & 31
    if (digit === 0) break
    out.push(digit - 1)
  }
  return out
}

// Exact BigInt shell growth series |S_r| of {3,4,3,4} via the Cartier-Foata cubic recurrence:
// x^3 - 21 x^2 + 51 x - 23 = 0, with shells [1, 24, 456, 8376, 153192, 2800344, ...].
export function growthSeries3434(maxRadius: number): {
  readonly shells: bigint[]
  readonly balls: bigint[]
} {
  // Exact Steinberg polynomial from the 24-cell clique f-vector [1, 24, 96, 96, 0] (max clique n = 3).
  // P(t) = (1+t)^3 - 24 t (1+t)^2 + 96 t^2 (1+t) - 96 t^3 = 1 - 21 t + 51 t^2 - 23 t^3.
  // W(t) = (1 + t)^3 / (1 - 21 t + 51 t^2 - 23 t^3).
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

// Exact flat D_4 ({3,4,3,3}) shell and ball sizes: |S_0|=1, |S_r|=16 r^3 + 8 r, |B_r|=1 + 4 r^2(r+1)^2 + 4 r(r+1).
export function growthSeriesFlatD4(maxRadius: number): {
  readonly shells: bigint[]
  readonly balls: bigint[]
} {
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

export interface CellSubstrate {
  readonly kind: '3434' | 'd4'
  readonly cellCount: number
  readonly degree: number
  readonly neighbors: readonly Int32Array[]
  readonly distance: Int32Array
  readonly shellCounts: readonly number[]
  readonly maxRadius: number
}

export interface Hyperbolic3434Substrate extends CellSubstrate {
  readonly kind: '3434'
  readonly shortlexWords: readonly (readonly number[])[]
  readonly packedCodes: Uint32Array
  readonly fromWord: (word: readonly number[]) => number
}

export interface FlatD4Substrate extends CellSubstrate {
  readonly kind: 'd4'
  readonly coords: readonly (readonly [number, number, number, number])[]
}

const POW2_24 = 16_777_216

// Build an exact {3,4,3,4} right-angled Coxeter ball up to `maxCells` (and optional `maxRadius`).
// Zero floating point: cells are hash-consed Cartier-Foata normal forms.
export function buildHyperbolic3434Ball(input: {
  maxCells: number
  maxRadius?: number
}): Hyperbolic3434Substrate {
  const maxCells = Math.max(1, input.maxCells)
  const maxRadius = input.maxRadius ?? 12

  let cap = Math.max(64, maxCells)
  let prevOf = new Int32Array(cap).fill(-1)
  let maskOf = new Int32Array(cap)
  let lengthOf = new Int32Array(cap)
  let neighborOf = new Int32Array(cap * 24).fill(-1)
  const nodeIndex = new Map<number, number>()
  let nodeCount = 1 // 0 is identity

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
    while (walked.length > 0) {
      base = intern(base, walked.pop()!)
    }

    neighborOf[w * 24 + s] = base
    neighborOf[base * 24 + s] = w
    return base
  }

  // BFS from identity cell 0 up to maxCells & maxRadius
  const bfsNodes: number[] = [0]
  const nodeToBall = new Map<number, number>([[0, 0]])

  for (let q = 0; q < bfsNodes.length && bfsNodes.length < maxCells; q++) {
    const u = bfsNodes[q]!
    const du = lengthOf[u]!
    if (du >= maxRadius) continue
    for (let g = 0; g < 24; g++) {
      const v = multiply(u, g)
      if (!nodeToBall.has(v)) {
        if (lengthOf[v]! <= maxRadius && bfsNodes.length < maxCells) {
          nodeToBall.set(v, bfsNodes.length)
          bfsNodes.push(v)
        }
      }
    }
  }

  const cellCount = bfsNodes.length
  const distance = new Int32Array(cellCount)
  const neighbors: Int32Array[] = new Array<Int32Array>(cellCount)
  const shortlexWords: number[][] = new Array<number[]>(cellCount)
  const packedCodes = new Uint32Array(cellCount)

  let actualMaxR = 0
  for (let i = 0; i < cellCount; i++) {
    const u = bfsNodes[i]!
    const d = lengthOf[u]!
    distance[i] = d
    if (d > actualMaxR) actualMaxR = d
  }

  const shellCounts = new Array<number>(actualMaxR + 1).fill(0)
  for (let i = 0; i < cellCount; i++) {
    shellCounts[distance[i]!] = shellCounts[distance[i]!]! + 1
  }

  // Build induced neighbor lists without allocating cells beyond actualMaxR:
  // {3,4,3,4} is bipartite (every edge connects length d < actualMaxR to length d + 1 <= actualMaxR),
  // so calling multiply() only on cells with length < actualMaxR populates all symmetric edges!
  for (let i = 0; i < cellCount; i++) {
    const u = bfsNodes[i]!
    if (lengthOf[u]! < actualMaxR) {
      for (let g = 0; g < 24; g++) {
        multiply(u, g)
      }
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

    // Reconstruct raw Foata word then canonicalize to shortlex
    const raw: number[] = []
    const stepMasks: number[] = []
    for (let n = u; n !== 0; n = prevOf[n]!) {
      stepMasks.push(maskOf[n]!)
    }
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
    for (const g of word) {
      cur = multiply(cur, g)
    }
    return nodeToBall.get(cur) ?? -1
  }

  return {
    kind: '3434',
    cellCount,
    degree: 24,
    neighbors,
    distance,
    shellCounts,
    maxRadius: actualMaxR,
    shortlexWords,
    packedCodes,
    fromWord,
  }
}

// Exact degree-matched flat 4D D_4 ({3,4,3,3}, 24-regular) control ball up to maxCells.
export function buildFlatD4Ball(input: { maxCells: number; maxRadius?: number }): FlatD4Substrate {
  const maxCells = Math.max(1, input.maxCells)
  const maxRadius = input.maxRadius ?? 32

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
    const du = distList[q]!
    if (du >= maxRadius) continue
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
  for (let i = 0; i < cellCount; i++) {
    shellCounts[distance[i]!] = shellCounts[distance[i]!]! + 1
  }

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

  return {
    kind: 'd4',
    cellCount,
    degree: 24,
    neighbors,
    distance,
    shellCounts,
    maxRadius: actualMaxR,
    coords,
  }
}

export interface WaveBroadcastReduceResult {
  readonly cellCount: number
  readonly broadcastHops: number
  readonly reduceHops: number
  readonly roundTripHops: number
  readonly firstResponderHop: number
  readonly lastResponderHop: number
  readonly someResponders: boolean
  readonly responderCount: number
  readonly arrivalHop: Int32Array
}

// Simulate a synchronous bucket-brigade broadcast wave from `seed` over the substrate graph,
// followed by the reverse parent-tree responder-OR reduce wave returning the `some/none` bit to `seed`.
export function simulateWaveBroadcastAndReduce(input: {
  substrate: CellSubstrate
  seed?: number
  responders: readonly number[]
}): WaveBroadcastReduceResult {
  const { substrate, responders } = input
  const seed = input.seed ?? 0
  const n = substrate.cellCount

  const arrivalHop = new Int32Array(n).fill(-1)
  const parent = new Int32Array(n).fill(-1)
  arrivalHop[seed] = 0

  let frontier: number[] = [seed]
  let hop = 0
  const bfsOrder: number[] = [seed]

  while (frontier.length > 0) {
    const nextFrontier: number[] = []
    for (const u of frontier) {
      const adj = substrate.neighbors[u]!
      for (let j = 0; j < adj.length; j++) {
        const v = adj[j]!
        if (arrivalHop[v] === -1) {
          arrivalHop[v] = hop + 1
          parent[v] = u
          nextFrontier.push(v)
          bfsOrder.push(v)
        }
      }
    }
    if (nextFrontier.length > 0) {
      hop++
    }
    frontier = nextFrontier
  }

  const broadcastHops = hop
  const lit = new Uint8Array(n)
  let firstResp = Number.POSITIVE_INFINITY
  let lastResp = -1
  let validRespCount = 0

  for (const r of responders) {
    if (r >= 0 && r < n && arrivalHop[r]! >= 0) {
      if (lit[r] === 0) {
        lit[r] = 1
        validRespCount++
      }
      const d = arrivalHop[r]!
      if (d < firstResp) firstResp = d
      if (d > lastResp) lastResp = d
    }
  }

  // Reverse responder-OR reduce wave along the broadcast spanning tree (leaves -> seed).
  const orSignal = Uint8Array.from(lit)
  for (let i = bfsOrder.length - 1; i >= 1; i--) {
    const u = bfsOrder[i]!
    const p = parent[u]!
    if (p >= 0 && orSignal[u]! !== 0) {
      orSignal[p] = 1
    }
  }

  const someResponders = orSignal[seed] === 1
  const reduceHops = broadcastHops
  return {
    cellCount: n,
    broadcastHops,
    reduceHops,
    roundTripHops: broadcastHops + reduceHops,
    firstResponderHop: firstResp === Number.POSITIVE_INFINITY ? -1 : firstResp,
    lastResponderHop: lastResp,
    someResponders,
    responderCount: validRespCount,
    arrivalHop,
  }
}

// ============================================================================
// 2. BIT-SLICED CORNER-TURNED SITDAC MACHINE (AscMachine)
// ============================================================================

export function cornerTurnToBitSlices(
  words: ArrayLike<number>,
  width: number,
  cellCount = words.length,
): Uint32Array[] {
  if (width < 1 || width > 32) {
    throw new Error(`potter-asc: bit-slice width ${width} must be in 1..32`)
  }
  const lanes = Math.ceil(cellCount / 32)
  const slices: Uint32Array[] = Array.from({ length: width }, () => new Uint32Array(lanes))
  const n = Math.min(words.length, cellCount)
  for (let c = 0; c < n; c++) {
    const w = words[c]! >>> 0
    const lane = c >>> 5
    const bitMask = (1 << (c & 31)) >>> 0
    for (let b = 0; b < width; b++) {
      if (((w >>> b) & 1) !== 0) {
        slices[b]![lane] = (slices[b]![lane]! | bitMask) >>> 0
      }
    }
  }
  return slices
}

export function cornerTurnFromBitSlices(
  slices: readonly Uint32Array[],
  cellCount: number,
): Uint32Array {
  const out = new Uint32Array(cellCount)
  const width = slices.length
  for (let b = 0; b < width; b++) {
    const sl = slices[b]!
    const bitVal = (1 << b) >>> 0
    for (let c = 0; c < cellCount; c++) {
      if (((sl[c >>> 5]! >>> (c & 31)) & 1) !== 0) {
        out[c] = (out[c]! | bitVal) >>> 0
      }
    }
  }
  return out
}

export interface BitSliceField {
  readonly name: string
  readonly width: number
  readonly slices: Uint32Array[]
}

export interface AssociationRecord {
  readonly name: string
  readonly mask: Uint32Array
  readonly fields: readonly string[]
}

export interface NumericSearchResult {
  readonly value: number
  readonly cell: number
  readonly mask: Uint32Array
  readonly passes: number
}

export interface SibdexResult {
  readonly prvCell: number
  readonly prvValue: number
  readonly prvMask: Uint32Array
  readonly nxtCell: number
  readonly nxtValue: number
  readonly nxtMask: Uint32Array
  readonly eqMask: Uint32Array
  readonly passes: number
}

export class AscMachine {
  readonly capacity: number
  readonly lanes: number
  readonly tailMask: number
  readonly globalIdle: Uint32Array
  readonly fields = new Map<string, BitSliceField>()
  readonly associations = new Map<string, AssociationRecord>()
  private readonly scopeStack: Uint32Array[]
  private lastResponders: Uint32Array

  constructor(capacity = 64) {
    if (capacity < 1) {
      throw new Error(`potter-asc: capacity ${capacity} must be >= 1`)
    }
    this.capacity = capacity
    this.lanes = Math.ceil(capacity / 32)
    const rem = capacity & 31
    this.tailMask = rem === 0 ? 0xffffffff : ((1 << rem) - 1) >>> 0
    this.globalIdle = this.makeAllOnesMask()
    this.scopeStack = [this.makeAllOnesMask()]
    this.lastResponders = this.makeZeroMask()
  }

  // ---- Mask primitives ----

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
    for (let l = 0; l < this.lanes; l++) {
      out[l] = (a[l]! & b[l]!) >>> 0
    }
    return out
  }

  maskOr(a: Uint32Array, b: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) {
      out[l] = (a[l]! | b[l]!) >>> 0
    }
    return out
  }

  maskAndNot(a: Uint32Array, b: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) {
      out[l] = (a[l]! & ~b[l]!) >>> 0
    }
    return out
  }

  maskNot(a: Uint32Array): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (let l = 0; l < this.lanes; l++) {
      out[l] = (~a[l]!) >>> 0
    }
    out[this.lanes - 1] = (out[this.lanes - 1]! & this.tailMask) >>> 0
    return out
  }

  maskFromCells(cells: readonly number[]): Uint32Array {
    const out = new Uint32Array(this.lanes)
    for (const c of cells) {
      if (c >= 0 && c < this.capacity) {
        out[c >>> 5] = (out[c >>> 5]! | (1 << (c & 31))) >>> 0
      }
    }
    return out
  }

  maskToCells(m: Uint32Array): number[] {
    const out: number[] = []
    for (let l = 0; l < this.lanes; l++) {
      let w = m[l]! >>> 0
      const base = l << 5
      while (w !== 0) {
        const tz = ctz32(w)
        out.push(base + tz)
        w = (w & (w - 1)) >>> 0
      }
    }
    return out
  }

  // Hardware responder / no-responder OR-signal (some/none, inverse of BNR).
  hasResponders(mask: Uint32Array = this.currentScope()): boolean {
    let acc = 0
    for (let l = 0; l < this.lanes; l++) {
      acc |= mask[l]!
    }
    return acc !== 0
  }

  firstResponder(mask: Uint32Array): number {
    for (let l = 0; l < this.lanes; l++) {
      const w = mask[l]! >>> 0
      if (w !== 0) {
        return (l << 5) + ctz32(w)
      }
    }
    return -1
  }

  countResponders(mask: Uint32Array = this.currentScope()): number {
    let total = 0
    for (let l = 0; l < this.lanes; l++) {
      total += popcnt32(mask[l]!)
    }
    return total
  }

  // ---- Fields & corner turning ----

  declareField(name: string, width: number): BitSliceField {
    if (width < 1 || width > 32) {
      throw new Error(`potter-asc: field ${name} width ${width} must be in 1..32`)
    }
    const field: BitSliceField = {
      name,
      width,
      slices: Array.from({ length: width }, () => new Uint32Array(this.lanes)),
    }
    this.fields.set(name, field)
    return field
  }

  getField(name: string): BitSliceField {
    const f = this.fields.get(name)
    if (!f) throw new Error(`potter-asc: unknown field '${name}'`)
    return f
  }

  loadFieldRowMajor(name: string, words: ArrayLike<number>): void {
    const f = this.getField(name)
    const turned = cornerTurnToBitSlices(words, f.width, this.capacity)
    for (let b = 0; b < f.width; b++) {
      f.slices[b]!.set(turned[b]!)
    }
  }

  readFieldRowMajor(name: string): Uint32Array {
    const f = this.getField(name)
    return cornerTurnFromBitSlices(f.slices, this.capacity)
  }

  getCellValue(name: string, cell: number): number {
    const f = this.getField(name)
    const lane = cell >>> 5
    const bit = cell & 31
    let val = 0
    for (let b = 0; b < f.width; b++) {
      if (((f.slices[b]![lane]! >>> bit) & 1) !== 0) {
        val = (val | (1 << b)) >>> 0
      }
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
      if (((v >>> b) & 1) !== 0) {
        sl[lane] = (sl[lane]! | bitMask) >>> 0
      } else {
        sl[lane] = (sl[lane]! & invMask) >>> 0
      }
    }
  }

  // Parallel broadcast write of a scalar value to all active cells in the current scope.
  broadcastScalar(name: string, value: number, scopeOverride?: Uint32Array): void {
    const f = this.getField(name)
    const scope = scopeOverride ?? this.currentScope()
    const v = value >>> 0
    for (let b = 0; b < f.width; b++) {
      const sl = f.slices[b]!
      const bitSet = ((v >>> b) & 1) !== 0
      for (let l = 0; l < this.lanes; l++) {
        const sc = scope[l]!
        if (bitSet) {
          sl[l] = (sl[l]! | sc) >>> 0
        } else {
          sl[l] = (sl[l]! & ~sc) >>> 0
        }
      }
    }
  }

  // Copy field src -> dst across active cells in current scope.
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
        const incoming = sSl ? sSl[l]! : 0
        dSl[l] = ((dSl[l]! & ~sc) | (incoming & sc)) >>> 0
      }
    }
  }

  // ---- Associations & hole-tolerant dynamic allocation (Potter Sec. 2.4 & 3.5-3.6) ----

  associate(name: string, fieldNames: readonly string[]): AssociationRecord {
    for (const fn of fieldNames) {
      if (!this.fields.has(fn)) {
        throw new Error(`potter-asc: associate '${name}' references undeclared field '${fn}'`)
      }
    }
    const rec: AssociationRecord = {
      name,
      mask: this.makeZeroMask(),
      fields: [...fieldNames],
    }
    this.associations.set(name, rec)
    return rec
  }

  getAssociationMask(name: string): Uint32Array {
    const rec = this.associations.get(name)
    if (!rec) throw new Error(`potter-asc: unknown association '${name}'`)
    return this.cloneMask(rec.mask)
  }

  allocate(assocName: string, init?: (cell: number) => void): number {
    const rec = this.associations.get(assocName)
    if (!rec) throw new Error(`potter-asc: unknown association '${assocName}'`)
    const cell = this.firstResponder(this.globalIdle)
    if (cell < 0) {
      throw new Error(`potter-asc: out of idle cells (capacity=${this.capacity})`)
    }
    const lane = cell >>> 5
    const bitMask = (1 << (cell & 31)) >>> 0
    this.globalIdle[lane] = (this.globalIdle[lane]! & ~bitMask) >>> 0
    rec.mask[lane] = (rec.mask[lane]! | bitMask) >>> 0
    if (init) init(cell)
    return cell
  }

  release(assocName: string, maskToFree: Uint32Array): number {
    const rec = this.associations.get(assocName)
    if (!rec) throw new Error(`potter-asc: unknown association '${assocName}'`)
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

  releaseCell(assocName: string, cell: number): boolean {
    const m = this.maskFromCells([cell])
    return this.release(assocName, m) === 1
  }

  // Verify Potter Sec. 2.4 allocation invariants: associations mutually exclusive and partition active cells.
  verifyAllocationInvariants(): { readonly ok: boolean; readonly activeCount: number; readonly idleCount: number } {
    const union = this.makeZeroMask()
    for (const rec of this.associations.values()) {
      for (let l = 0; l < this.lanes; l++) {
        if ((union[l]! & rec.mask[l]!) !== 0) {
          return { ok: false, activeCount: -1, idleCount: -1 }
        }
        union[l] = (union[l]! | rec.mask[l]!) >>> 0
      }
    }
    const allValid = this.makeAllOnesMask()
    for (let l = 0; l < this.lanes; l++) {
      if ((union[l]! & this.globalIdle[l]!) !== 0) {
        return { ok: false, activeCount: -1, idleCount: -1 }
      }
      if (((union[l]! | this.globalIdle[l]!) >>> 0) !== allValid[l]!) {
        return { ok: false, activeCount: -1, idleCount: -1 }
      }
    }
    return {
      ok: true,
      activeCount: this.countResponders(union),
      idleCount: this.countResponders(this.globalIdle),
    }
  }

  // ---- Scope Stack & Control Flow (Potter Ch. 2-3) ----

  currentScope(): Uint32Array {
    return this.scopeStack[this.scopeStack.length - 1]!
  }

  them(): Uint32Array {
    return this.cloneMask(this.lastResponders)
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
    this.lastResponders = thenMask

    this.scopeStack.push(thenMask)
    try {
      if (this.hasResponders(thenMask)) {
        thenFn()
      }
    } finally {
      this.scopeStack.pop()
    }

    if (elseFn) {
      this.scopeStack.push(elseMask)
      try {
        if (this.hasResponders(elseMask)) {
          elseFn()
        }
      } finally {
        this.scopeStack.pop()
      }
    }
  }

  ifElseNany(condMask: Uint32Array, thenFn: () => void, elseNanyFn: () => void): void {
    const top = this.currentScope()
    const thenMask = this.maskAnd(top, condMask)
    this.lastResponders = thenMask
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

  any(condMask: Uint32Array, thenFn: () => void, elseNanyFn?: () => void): boolean {
    const top = this.currentScope()
    const resp = this.maskAnd(top, condMask)
    this.lastResponders = resp
    if (this.hasResponders(resp)) {
      this.scopeStack.push(resp)
      try {
        thenFn()
      } finally {
        this.scopeStack.pop()
      }
      return true
    }
    if (elseNanyFn) elseNanyFn()
    return false
  }

  get(condMask: Uint32Array, fn: (cell: number) => void, elseNanyFn?: () => void): number {
    const resp = this.maskAnd(this.currentScope(), condMask)
    this.lastResponders = resp
    const cell = this.firstResponder(resp)
    if (cell >= 0) {
      fn(cell)
      return cell
    }
    if (elseNanyFn) elseNanyFn()
    return -1
  }

  next(mutableMask: Uint32Array, fn: (cell: number) => void): number {
    const cell = this.firstResponder(mutableMask)
    if (cell < 0) return -1
    mutableMask[cell >>> 5] = (mutableMask[cell >>> 5]! & ~(1 << (cell & 31))) >>> 0
    fn(cell)
    return cell
  }

  forResponders(condMask: Uint32Array, body: (cell: number) => void, elseNanyFn?: () => void): number {
    const resp = this.maskAnd(this.currentScope(), condMask)
    this.lastResponders = this.cloneMask(resp)
    if (!this.hasResponders(resp)) {
      if (elseNanyFn) elseNanyFn()
      return 0
    }
    let count = 0
    while (true) {
      const cell = this.next(resp, body)
      if (cell < 0) break
      count++
    }
    return count
  }

  whileResponders(condMaskFn: () => Uint32Array, body: (cell: number) => void, maxIter = 100_000): number {
    let count = 0
    while (count < maxIter) {
      const resp = this.maskAnd(this.currentScope(), condMaskFn())
      this.lastResponders = resp
      const cell = this.firstResponder(resp)
      if (cell < 0) break
      body(cell)
      count++
    }
    return count
  }

  // ---- Parallel Bit-Sliced Comparisons ----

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

  gtScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const f = this.getField(fieldName)
    const eq = this.cloneMask(scopeOverride ?? this.currentScope())
    const gt = this.makeZeroMask()
    const s = scalar >>> 0
    for (let b = f.width - 1; b >= 0; b--) {
      const sl = f.slices[b]!
      const sBit = (s >>> b) & 1
      for (let l = 0; l < this.lanes; l++) {
        const e = eq[l]!
        const v = sl[l]!
        if (sBit === 0) {
          gt[l] = (gt[l]! | (e & v)) >>> 0
          eq[l] = (e & ~v) >>> 0
        } else {
          eq[l] = (e & v) >>> 0
        }
      }
    }
    return gt
  }

  leScalar(fieldName: string, scalar: number, scopeOverride?: Uint32Array): Uint32Array {
    const scope = scopeOverride ?? this.currentScope()
    return this.maskAndNot(scope, this.gtScalar(fieldName, scalar, scope))
  }

  // Half-open range query [lo, hi) = field >= lo && field < hi (Potter sublist selection).
  betweenScalar(fieldName: string, lo: number, hi: number, scopeOverride?: Uint32Array): Uint32Array {
    const scope = scopeOverride ?? this.currentScope()
    return this.maskAnd(this.geScalar(fieldName, lo, scope), this.ltScalar(fieldName, hi, scope))
  }

  eqField(aName: string, bName: string, scopeOverride?: Uint32Array): Uint32Array {
    const fa = this.getField(aName)
    const fb = this.getField(bName)
    const width = Math.max(fa.width, fb.width)
    const out = this.cloneMask(scopeOverride ?? this.currentScope())
    for (let b = 0; b < width; b++) {
      const sa = b < fa.width ? fa.slices[b]! : null
      const sb = b < fb.width ? fb.slices[b]! : null
      for (let l = 0; l < this.lanes; l++) {
        const va = sa ? sa[l]! : 0
        const vb = sb ? sb[l]! : 0
        out[l] = (out[l]! & ~(va ^ vb)) >>> 0
      }
    }
    return out
  }

  // ---- Exact Bit-Serial Arithmetic (Potter Sec. 2.7) ----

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
      const dstSlice = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const va = sa ? sa[l]! : 0
        const vb = sb ? sb[l]! : 0
        const c = carry[l]!
        const p = va ^ vb
        dstSlice[l] = (p ^ c) >>> 0
        carry[l] = ((va & vb) | (p & c)) >>> 0
      }
    }
    this.commitMaskedSlices(fd, tmp, scope)
  }

  // Exact two's-complement bit-serial subtraction: carry init = 1, complement B on read (Potter Sec. 2.7.2).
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
      const dstSlice = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const va = sa ? sa[l]! : 0
        const vb = (~(sb ? sb[l]! : 0)) >>> 0
        const c = carry[l]!
        const p = va ^ vb
        dstSlice[l] = (p ^ c) >>> 0
        carry[l] = ((va & vb) | (p & c)) >>> 0
      }
    }
    this.commitMaskedSlices(fd, tmp, scope)
  }

  // Exact bit-serial shift-and-add multiplication (Potter Sec. 2.7.3).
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
        const dstSlice = acc[bit]!
        for (let l = 0; l < this.lanes; l++) {
          const va = sa ? (sa[l]! & mulMask[l]!) >>> 0 : 0
          const vb = dstSlice[l]!
          const c = carry[l]!
          const p = va ^ vb
          dstSlice[l] = (p ^ c) >>> 0
          carry[l] = ((va & vb) | (p & c)) >>> 0
        }
      }
    }
    this.commitMaskedSlices(fd, acc, scope)
  }

  private commitMaskedSlices(
    dst: BitSliceField,
    tmp: readonly Uint32Array[],
    scope: Uint32Array,
  ): void {
    for (let b = 0; b < dst.width; b++) {
      const dSl = dst.slices[b]!
      const tSl = tmp[b]!
      for (let l = 0; l < this.lanes; l++) {
        const sc = scope[l]!
        dSl[l] = ((dSl[l]! & ~sc) | (tSl[l]! & sc)) >>> 0
      }
    }
  }

  // ---- Constant-Pass Numeric Search (Falkoff-Potter Ch. 2 & 5) ----

  maxdex(fieldName: string, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    if (!this.hasResponders(cand)) {
      return { value: -1, cell: -1, mask: cand, passes: 0 }
    }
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
      // BNR (branch if no responders): only narrow cand when responders remain
      if (anyHit !== 0) {
        cand.set(trial)
        value = (value | (1 << b)) >>> 0
      }
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  maxval(fieldName: string, scopeOverride?: Uint32Array): number {
    return this.maxdex(fieldName, scopeOverride).value
  }

  mindex(fieldName: string, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    if (!this.hasResponders(cand)) {
      return { value: -1, cell: -1, mask: cand, passes: 0 }
    }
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
      if (anyHit !== 0) {
        cand.set(trial)
      } else {
        value = (value | (1 << b)) >>> 0
      }
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  minval(fieldName: string, scopeOverride?: Uint32Array): number {
    return this.mindex(fieldName, scopeOverride).value
  }

  // Exact constant-pass (passes === width) 1-indexed n-th smallest search, duplicate-safe.
  nthdex(fieldName: string, n: number, scopeOverride?: Uint32Array): NumericSearchResult {
    const f = this.getField(fieldName)
    const cand = this.cloneMask(scopeOverride ?? this.currentScope())
    const total = this.countResponders(cand)
    if (n < 1 || n > total) {
      return { value: -1, cell: -1, mask: this.makeZeroMask(), passes: 0 }
    }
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
        for (let l = 0; l < this.lanes; l++) {
          cand[l] = (cand[l]! & sl[l]!) >>> 0
        }
        value = (value | (1 << b)) >>> 0
      }
    }
    return { value: value >>> 0, cell: this.firstResponder(cand), mask: cand, passes }
  }

  nthval(fieldName: string, n: number, scopeOverride?: Uint32Array): number {
    return this.nthdex(fieldName, n, scopeOverride).value
  }

  // Single-sweep constant-pass (passes === width) Falkoff-Potter sibdex: simultaneously finds
  // nearest-left (prvdex), nearest-right (nxtdex), and equal responders across arbitrary holes!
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

      // 1. Refine current prvMask toward max (bit 1 preferred)
      let anyPrvOne = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (prvMask[l]! & sl[l]!) >>> 0
        trial[l] = t
        anyPrvOne |= t
      }
      if (anyPrvOne !== 0) {
        prvMask.set(trial)
      }

      // 2. Refine current nxtMask toward min (bit 0 preferred)
      let anyNxtZero = 0
      for (let l = 0; l < this.lanes; l++) {
        const t = (nxtMask[l]! & ~sl[l]!) >>> 0
        trial[l] = t
        anyNxtZero |= t
      }
      if (anyNxtZero !== 0) {
        nxtMask.set(trial)
      }

      // 3. Split eqMask on bit b of target: latest diverging cohort dominates all earlier cohorts!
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
        if (anyNewPrv !== 0) {
          prvMask.set(trial)
        }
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
        if (anyNewNxt !== 0) {
          nxtMask.set(trial)
        }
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

  prvdex(fieldName: string, targetCode: number, scopeOverride?: Uint32Array): NumericSearchResult {
    const res = this.sibdex(fieldName, targetCode, scopeOverride)
    return { value: res.prvValue, cell: res.prvCell, mask: res.prvMask, passes: res.passes }
  }

  nxtdex(fieldName: string, targetCode: number, scopeOverride?: Uint32Array): NumericSearchResult {
    const res = this.sibdex(fieldName, targetCode, scopeOverride)
    return { value: res.nxtValue, cell: res.nxtCell, mask: res.nxtMask, passes: res.passes }
  }
}

// ============================================================================
// 3. POTTER STRUCTURE CODES, SCIN/SCOT & HOLE-SKIPPING SIBDEX PARSER (CH. 5)
// ============================================================================

export const SC_DIGITS = 6

export function encodeStructureCode(digits: readonly number[]): number {
  let code = 0
  for (let i = 0; i < SC_DIGITS; i++) {
    const d = i < digits.length ? digits[i]! : 0
    if (d < 0 || d > 15) {
      throw new Error(`potter-asc: structure-code digit ${d} out of range 0..15`)
    }
    code = (code | (d << ((SC_DIGITS - 1 - i) * 4))) >>> 0
  }
  return code >>> 0
}

export function decodeStructureCode(code: number): number[] {
  const digits = new Array<number>(SC_DIGITS)
  const u = code >>> 0
  for (let i = 0; i < SC_DIGITS; i++) {
    digits[i] = (u >>> ((SC_DIGITS - 1 - i) * 4)) & 0xf
  }
  return digits
}

export function formatStructureCode(code: number): string {
  return (code >>> 0).toString(16).toUpperCase().padStart(SC_DIGITS, '0')
}

export function parseStructureCode(hex: string): number {
  return parseInt(hex, 16) >>> 0
}

export function structureCodeLevel(code: number): number {
  const digits = decodeStructureCode(code)
  let lvl = 0
  for (let i = 0; i < SC_DIGITS; i++) {
    if (digits[i]! === 0) break
    lvl++
  }
  return lvl
}

// Table 5-1: fstcd(122000) -> 122100; fstcd(000000) -> 100000.
export function fstcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl >= SC_DIGITS) return -1
  digits[lvl] = 1
  return encodeStructureCode(digits)
}

// Table 5-1: prvcd(122000) -> 121000; returns -1 if leftmost sibling (digit === 1) or root.
export function prvcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0) return -1
  const d = digits[lvl - 1]!
  if (d <= 1) return -1
  digits[lvl - 1] = d - 1
  return encodeStructureCode(digits)
}

// Table 5-1: nxtcd(122000) -> 123000; returns -1 if rightmost nonzero digit === 15 (0xF) or root.
export function nxtcd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0) return -1
  const d = digits[lvl - 1]!
  if (d >= 15) return -1
  digits[lvl - 1] = d + 1
  return encodeStructureCode(digits)
}

// Table 5-1: trncd(122000) -> 120000 (parent's code).
export function trncd(code: number): number {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  if (lvl === 0) return 0
  digits[lvl - 1] = 0
  return encodeStructureCode(digits)
}

// Table 5-1: trnacd(122000) -> 100000 (root-ancestor's code).
export function trnacd(code: number): number {
  const digits = decodeStructureCode(code)
  return encodeStructureCode([digits[0]!])
}

// Table 5-1: prefix(122000) -> [1, 2, 2].
export function prefix(code: number): number[] {
  const digits = decodeStructureCode(code)
  const lvl = structureCodeLevel(code)
  return digits.slice(0, lvl)
}

// Concatenate a target prefix with a relative list code (Potter Sec. 5.11 list splice without moves).
export function concatStructureCode(prefixDigits: readonly number[], childCode: number): number {
  const childDigits = prefix(childCode)
  if (prefixDigits.length + childDigits.length > SC_DIGITS) {
    throw new Error('potter-asc: concatenated structure code exceeds 6 levels')
  }
  return encodeStructureCode([...prefixDigits, ...childDigits])
}

export class SymbolTable {
  private readonly toId = new Map<string, number>()
  private readonly toStr: string[] = ['']

  intern(sym: string): number {
    const existing = this.toId.get(sym)
    if (existing !== undefined) return existing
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

  get size(): number {
    return this.toStr.length - 1
  }
}

export function tokenizeSExpr(src: string): string[] {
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
      while (
        j < src.length &&
        src[j] !== ' ' &&
        src[j] !== '\t' &&
        src[j] !== '\n' &&
        src[j] !== '\r' &&
        src[j] !== '(' &&
        src[j] !== ')' &&
        src[j] !== ','
      ) {
        j++
      }
      tokens.push(src.slice(i, j))
      i = j
    }
  }
  return tokens
}

// Potter Sec. 5.13 scin: parse parenthesized list into structure-coded associative rows.
// Supports commas as explicit holes (increments position digit without allocating).
export function scin(input: {
  machine: AscMachine
  assocName: string
  symbols: SymbolTable
  listExpr: string
  dsid?: number
}): { readonly mask: Uint32Array; readonly count: number } {
  const { machine, assocName, symbols, listExpr } = input
  const dsid = input.dsid ?? 1
  const tokens = tokenizeSExpr(listExpr)
  const digits = [0, 0, 0, 0, 0, 0]
  const posStack: number[] = []
  let level = -1
  let pos = 1
  const allocated: number[] = []

  for (const tok of tokens) {
    if (tok === '(') {
      if (level >= 0) {
        digits[level] = pos
        posStack.push(pos + 1)
      } else {
        posStack.push(1)
      }
      level++
      if (level >= SC_DIGITS) {
        throw new Error('potter-asc: scin nesting depth exceeds 6 levels')
      }
      pos = 1
    } else if (tok === ')') {
      if (level < 0) throw new Error('potter-asc: unmatched right parenthesis in scin')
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
      const cell = machine.allocate(assocName, c => {
        machine.setCellValue('sc', c, code)
        machine.setCellValue('atomId', c, atomId)
        machine.setCellValue('mlevel', c, level + 1)
        if (machine.fields.has('dsid')) {
          machine.setCellValue('dsid', c, dsid)
        }
      })
      allocated.push(cell)
      digits[level] = 0
      pos++
    }
  }

  return { mask: machine.maskFromCells(allocated), count: allocated.length }
}

// Potter Sec. 5.13.3 scot: reconstruct parenthesized list from structure codes using mindex + nxtdex.
export function scot(input: {
  machine: AscMachine
  assocName: string
  symbols: SymbolTable
  scopeMask?: Uint32Array
}): string {
  const { machine, assocName, symbols } = input
  const scope = input.scopeMask ?? machine.getAssociationMask(assocName)
  const first = machine.mindex('sc', scope)
  if (first.cell < 0) return '()'

  const entries: { code: number; digits: number[]; atom: string }[] = []
  let curCell = first.cell
  let curCode = first.value
  while (curCell >= 0) {
    entries.push({
      code: curCode,
      digits: prefix(curCode),
      atom: symbols.name(machine.getCellValue('atomId', curCell)),
    })
    const nxt = machine.nxtdex('sc', curCode, scope)
    curCell = nxt.cell
    curCode = nxt.value
  }

  let out = ''
  let prevDigits: number[] = []
  for (let i = 0; i < entries.length; i++) {
    const cur = entries[i]!
    const curDigits = cur.digits
    if (i === 0) {
      out += '('.repeat(curDigits.length) + cur.atom
    } else {
      let common = 0
      const minLen = Math.min(prevDigits.length, curDigits.length)
      while (common < minLen && prevDigits[common] === curDigits[common]) {
        common++
      }
      const closes = Math.max(0, prevDigits.length - common - 1)
      const opens = Math.max(0, curDigits.length - common - 1)
      out += ')'.repeat(closes) + ' ' + '('.repeat(opens) + cur.atom
    }
    prevDigits = curDigits
  }
  out += ')'.repeat(prevDigits.length)
  return out
}

// Potter Sec. 5.9 sublist query: all leaves belonging to interior node `subCode` in one range step.
export function sublistQuery(input: {
  machine: AscMachine
  assocName: string
  subCode: number
}): Uint32Array {
  const { machine, assocName, subCode } = input
  const hi = nxtcd(subCode)
  const assocMask = machine.getAssociationMask(assocName)
  if (hi < 0) {
    return machine.geScalar('sc', subCode, assocMask)
  }
  return machine.betweenScalar('sc', subCode, hi, assocMask)
}

export interface ExpressionEvalResult {
  readonly value: number
  readonly steps: number
  readonly holesCreated: number
  readonly totalSibdexPasses: number
  readonly dataMoves: number
}

// Tokenize arithmetic expressions with +, -, *, /, parentheses, and integer literals.
function tokenizeArithExpr(expr: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]!
    if (ch === ' ' || ch === '\t' || ch === '\n') {
      i++
    } else if ('()+-*/'.includes(ch)) {
      out.push(ch)
      i++
    } else if (ch >= '0' && ch <= '9') {
      let j = i
      while (j < expr.length && expr[j]! >= '0' && expr[j]! <= '9') j++
      out.push(expr.slice(i, j))
      i = j
    } else {
      throw new Error(`potter-asc: unexpected character '${ch}' in expression '${expr}'`)
    }
  }
  return out
}

// Potter Ch. 5 hole-skipping sibdex arithmetic expression evaluator.
// Reduces highest-priority (deepest-paren, then * / over + -, left-to-right) operators in place,
// finding left/right operands via single-sweep sibdex across deleted holes with ZERO data movement!
export function evaluateExpressionWithSibdex(expr: string, capacity = 64): ExpressionEvalResult {
  const tokens = tokenizeArithExpr(expr)
  const wrapped = ['(', ...tokens, ')']

  const m = new AscMachine(capacity)
  m.declareField('sc', 24)
  m.declareField('kind', 2) // 0 = number, 1 = operator
  m.declareField('opCode', 4) // 1='+', 2='-', 3='*', 4='/'
  m.declareField('priority', 8) // (level << 2) | prec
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

  for (const tok of wrapped) {
    if (tok === '(') {
      if (level >= 0) {
        digits[level] = pos
        posStack.push(pos + 1)
      } else {
        posStack.push(1)
      }
      level++
      if (level >= SC_DIGITS) throw new Error('potter-asc: expression nesting exceeds 6 levels')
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
          m.setCellValue('val', c, 0)
        } else {
          m.setCellValue('kind', c, 0)
          m.setCellValue('opCode', c, 0)
          m.setCellValue('priority', c, 0)
          m.setCellValue('val', c, (parseInt(tok, 10) | 0) >>> 0)
        }
      })
      digits[level] = 0
      pos++
    }
  }

  let steps = 0
  let holesCreated = 0
  let totalSibdexPasses = 0

  while (true) {
    const active = m.getAssociationMask('expr')
    const ops = m.eqScalar('kind', 1, active)
    if (!m.hasResponders(ops)) break

    // 1. Find maximum priority among operators (constant passes)
    const maxP = m.maxdex('priority', ops)
    // 2. Leftmost operator among those tied at max priority (left-to-right associativity)
    const chosen = m.mindex('sc', maxP.mask)
    const opCell = chosen.cell
    const opSc = chosen.value
    const opCode = m.getCellValue('opCode', opCell)

    // 3. Single-sweep sibdex across ALL active cells (skips any prior deleted holes!)
    const sib = m.sibdex('sc', opSc, active)
    totalSibdexPasses += sib.passes
    if (sib.prvCell < 0 || sib.nxtCell < 0) {
      throw new Error(`potter-asc: malformed expression around code ${formatStructureCode(opSc)}`)
    }

    // Signed 32-bit values
    const lhs = m.getCellValue('val', sib.prvCell) | 0
    const rhs = m.getCellValue('val', sib.nxtCell) | 0
    let res = 0
    if (opCode === 1) res = (lhs + rhs) | 0
    else if (opCode === 2) res = (lhs - rhs) | 0
    else if (opCode === 3) res = Math.imul(lhs, rhs) | 0
    else if (opCode === 4) {
      if (rhs === 0) throw new Error('potter-asc: division by zero')
      res = (lhs / rhs) | 0
    }

    // 4. Reduce in place: write result into opCell, release operand cells leaving holes!
    m.setCellValue('kind', opCell, 0)
    m.setCellValue('opCode', opCell, 0)
    m.setCellValue('priority', opCell, 0)
    m.setCellValue('val', opCell, res >>> 0)
    m.release('expr', m.maskFromCells([sib.prvCell, sib.nxtCell]))
    holesCreated += 2
    steps++

    // If opCell is now the sole survivor of a parenthesized sublist, promote its code up to parent!
    let curCode = opSc
    while (structureCodeLevel(curCode) > 1) {
      const parentCode = trncd(curCode)
      const subMask = sublistQuery({ machine: m, assocName: 'expr', subCode: parentCode })
      if (m.countResponders(subMask) === 1) {
        curCode = parentCode
        m.setCellValue('sc', opCell, curCode)
      } else {
        break
      }
    }
  }

  const finalMask = m.getAssociationMask('expr')
  if (m.countResponders(finalMask) !== 1) {
    throw new Error(`potter-asc: expected 1 final cell, got ${m.countResponders(finalMask)}`)
  }
  const finalCell = m.firstResponder(finalMask)
  const finalVal = m.getCellValue('val', finalCell) | 0
  return {
    value: finalVal,
    steps,
    holesCreated,
    totalSibdexPasses,
    dataMoves: 0,
  }
}

// ============================================================================
// 4. CLASSIC POTTER ASC ALGORITHMS (CH. 4 & CH. 9)
// ============================================================================

export interface WeightedEdge {
  readonly u: number
  readonly v: number
  readonly weight: number
}

export interface AssociativeMstResult {
  readonly edges: readonly WeightedEdge[]
  readonly totalWeight: number
  readonly mindexPasses: number
}

// Potter Ch. 4 Associative Minimal Spanning Tree (Prim via parallel state flags + constant-pass mindex).
// Zero sorting, zero pointer chasing.
export function associativeMst(input: {
  vertexCount: number
  edges: readonly WeightedEdge[]
  root?: number
}): AssociativeMstResult {
  const { vertexCount, edges } = input
  const root = input.root ?? 0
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
  inTree[root] = 1
  const allEdges = m.getAssociationMask('edge')

  // Mark all edges incident to root as STATE_CANDIDATE in parallel
  const rootIncident = m.maskOr(m.eqScalar('u', root, allEdges), m.eqScalar('v', root, allEdges))
  m.broadcastScalar('state', STATE_CANDIDATE, rootIncident)

  let mindexPasses = 0

  while (true) {
    const candidates = m.eqScalar('state', STATE_CANDIDATE, allEdges)
    if (!m.hasResponders(candidates)) break

    const best = m.mindex('weight', candidates)
    mindexPasses += best.passes
    const cell = best.cell
    const eu = m.getCellValue('u', cell)
    const ev = m.getCellValue('v', cell)
    const newV = inTree[eu] ? ev : eu

    m.setCellValue('state', cell, STATE_IN_TREE)
    inTree[newV] = 1

    const touchingNewV = m.maskOr(m.eqScalar('u', newV, allEdges), m.eqScalar('v', newV, allEdges))
    // Candidate edges touching newV now have both endpoints in tree -> discard in parallel
    const nowCycle = m.maskAnd(m.eqScalar('state', STATE_CANDIDATE, allEdges), touchingNewV)
    m.broadcastScalar('state', STATE_DISCARDED, nowCycle)
    // Unvisited edges touching newV become frontier candidates in parallel
    const newlyFrontier = m.maskAnd(m.eqScalar('state', STATE_UNVISITED, allEdges), touchingNewV)
    m.broadcastScalar('state', STATE_CANDIDATE, newlyFrontier)
  }

  const chosenEdges: WeightedEdge[] = []
  let totalWeight = 0
  const treeMask = m.eqScalar('state', STATE_IN_TREE, allEdges)
  m.forResponders(treeMask, c => {
    const e: WeightedEdge = {
      u: m.getCellValue('u', c),
      v: m.getCellValue('v', c),
      weight: m.getCellValue('weight', c),
    }
    chosenEdges.push(e)
    totalWeight += e.weight
  })

  return { edges: chosenEdges, totalWeight, mindexPasses }
}

// Independent Kruskal reference MST for verification.
export function kruskalReferenceMst(vertexCount: number, edges: readonly WeightedEdge[]): number {
  const parent = Int32Array.from({ length: vertexCount }, (_, i) => i)
  const find = (x: number): number => {
    let r = x
    while (parent[r]! !== r) r = parent[r]!
    let cur = x
    while (cur !== r) {
      const nxt = parent[cur]!
      parent[cur] = r
      cur = nxt
    }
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

// ---- Associative Dataflow Evaluator (Potter Ch. 4) ----

export type DataflowOp = 'const' | 'add' | 'sub' | 'mul'

export interface DataflowNodeSpec {
  readonly id: number
  readonly op: DataflowOp
  readonly constVal?: number
  readonly arg1Node?: number
  readonly arg2Node?: number
}

export interface DataflowEvalResult {
  readonly values: ReadonlyMap<number, number>
  readonly waves: number
  readonly firedPerWave: readonly number[]
}

export function associativeDataflowEval(nodes: readonly DataflowNodeSpec[]): DataflowEvalResult {
  const cap = Math.max(64, Math.ceil((nodes.length + 1) / 32) * 32)
  const OP_CONST = 1
  const OP_ADD = 2
  const OP_SUB = 3
  const OP_MUL = 4
  const opCodeOf: Record<DataflowOp, number> = {
    const: OP_CONST,
    add: OP_ADD,
    sub: OP_SUB,
    mul: OP_MUL,
  }

  const m = new AscMachine(cap)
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
      m.setCellValue('op', c, opCodeOf[spec.op])
      if (spec.op === 'const') {
        m.setCellValue('arg1Val', c, (spec.constVal ?? 0) >>> 0)
        m.setCellValue('arg1Ready', c, 1)
        m.setCellValue('arg2Ready', c, 1)
      } else {
        m.setCellValue('arg1Node', c, spec.arg1Node ?? 0)
        m.setCellValue('arg2Node', c, spec.arg2Node ?? 0)
        m.setCellValue('arg1Ready', c, 0)
        m.setCellValue('arg2Ready', c, 0)
      }
      m.setCellValue('fired', c, 0)
    })
  }

  const allNodes = m.getAssociationMask('df')
  const firedPerWave: number[] = []
  let waves = 0

  while (true) {
    const unfired = m.eqScalar('fired', 0, allNodes)
    const ready1 = m.eqScalar('arg1Ready', 1, unfired)
    const ready = m.eqScalar('arg2Ready', 1, ready1)
    if (!m.hasResponders(ready)) break

    waves++
    firedPerWave.push(m.countResponders(ready))

    // Execute every ready node in parallel by opcode using bit-serial SIMD arithmetic!
    m.setscope(ready, () => {
      m.ifElse(m.eqScalar('op', OP_CONST), () => {
        m.copyField('arg1Val', 'result')
      })
      m.ifElse(m.eqScalar('op', OP_ADD), () => {
        m.bitSerialAdd('arg1Val', 'arg2Val', 'result')
      })
      m.ifElse(m.eqScalar('op', OP_SUB), () => {
        m.bitSerialSub('arg1Val', 'arg2Val', 'result')
      })
      m.ifElse(m.eqScalar('op', OP_MUL), () => {
        m.bitSerialMul('arg1Val', 'arg2Val', 'result')
      })
      m.broadcastScalar('fired', 1)
    })

    // Deliver results by parallel content-match on waiting arg1Node / arg2Node fields
    const waiting = m.eqScalar('fired', 0, allNodes)
    m.forResponders(ready, rCell => {
      const producerId = m.getCellValue('nodeId', rCell)
      const val = m.getCellValue('result', rCell)
      const match1 = m.eqScalar('arg1Node', producerId, waiting)
      if (m.hasResponders(match1)) {
        m.broadcastScalar('arg1Val', val, match1)
        m.broadcastScalar('arg1Ready', 1, match1)
      }
      const match2 = m.eqScalar('arg2Node', producerId, waiting)
      if (m.hasResponders(match2)) {
        m.broadcastScalar('arg2Val', val, match2)
        m.broadcastScalar('arg2Ready', 1, match2)
      }
    })
  }

  const values = new Map<number, number>()
  m.forResponders(allNodes, c => {
    values.set(m.getCellValue('nodeId', c), m.getCellValue('result', c) | 0)
  })
  return { values, waves, firedPerWave }
}

// ============================================================================
// 5. FULL ASSOCIATIVE PROLOG INTERPRETER (POTTER CH. 9)
// ============================================================================

export type PrologTerm =
  | { readonly kind: 'atom'; readonly name: string }
  | { readonly kind: 'var'; readonly name: string }
  | { readonly kind: 'struct'; readonly functor: string; readonly args: readonly PrologTerm[] }

export interface PrologClause {
  readonly head: PrologTerm
  readonly body: readonly PrologTerm[]
}

export interface PrologFlatElem {
  readonly sc: number
  readonly isVar: boolean
  readonly name: string
}

export interface PrologQueryResult {
  readonly solutions: readonly Record<string, string>[]
  readonly stats: {
    readonly staticFilterCalls: number
    readonly dynamicBfiltCalls: number
    readonly bfiltRejections: number
    readonly propagateCalls: number
    readonly backtracks: number
    readonly bindingsAllocated: number
    readonly bindingsReleased: number
  }
}

export function pAtom(name: string): PrologTerm {
  return { kind: 'atom', name }
}

export function pVar(name: string): PrologTerm {
  return { kind: 'var', name }
}

export function pStruct(functor: string, args: readonly PrologTerm[]): PrologTerm {
  return { kind: 'struct', functor, args }
}

// Parse simple Prolog terms/clauses: e.g. "good(X) :- teac(X, Day), inti(X)" or "cour(logic, time(t, 3, 4), arvind, m201)".
export function parsePrologClause(src: string): PrologClause {
  const cleaned = src.trim().replace(/\.$/, '').trim()
  const splitIdx = cleaned.indexOf(':-')
  const headStr = splitIdx >= 0 ? cleaned.slice(0, splitIdx).trim() : cleaned
  const bodyStr = splitIdx >= 0 ? cleaned.slice(splitIdx + 2).trim() : ''

  const head = parsePrologTerm(headStr)
  if (bodyStr.length === 0) {
    return { head, body: [] }
  }
  const bodyParts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < bodyStr.length; i++) {
    const ch = bodyStr[i]!
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      bodyParts.push(bodyStr.slice(start, i).trim())
      start = i + 1
    }
  }
  bodyParts.push(bodyStr.slice(start).trim())
  return { head, body: bodyParts.filter(s => s.length > 0).map(parsePrologTerm) }
}

export function parsePrologTerm(src: string): PrologTerm {
  const s = src.trim()
  const openIdx = s.indexOf('(')
  if (openIdx < 0) {
    const first = s[0] ?? ''
    if (first >= 'A' && first <= 'Z') return pVar(s)
    return pAtom(s)
  }
  const functor = s.slice(0, openIdx).trim()
  const inner = s.slice(openIdx + 1, s.lastIndexOf(')')).trim()
  if (inner.length === 0) return pStruct(functor, [])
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
  return pStruct(functor, args)
}

// Flatten a Prolog term into Potter Ch. 9 structure-coded leaves (functor at digit 1, args at 2..k+1).
export function flattenTermToStructureCodes(
  term: PrologTerm,
  prefixDigits: readonly number[] = [],
): PrologFlatElem[] {
  if (term.kind === 'atom') {
    const code = encodeStructureCode(prefixDigits.length === 0 ? [1] : prefixDigits)
    return [{ sc: code, isVar: false, name: term.name }]
  }
  if (term.kind === 'var') {
    const code = encodeStructureCode(prefixDigits.length === 0 ? [1] : prefixDigits)
    return [{ sc: code, isVar: true, name: term.name }]
  }
  const out: PrologFlatElem[] = []
  const functorDigits = [...prefixDigits, 1]
  out.push({ sc: encodeStructureCode(functorDigits), isVar: false, name: term.functor })
  for (let i = 0; i < term.args.length; i++) {
    const argDigits = [...prefixDigits, i + 2]
    const sub = flattenTermToStructureCodes(term.args[i]!, argDigits)
    for (const el of sub) out.push(el)
  }
  return out
}

function renameTermVars(term: PrologTerm, suffix: string): PrologTerm {
  if (term.kind === 'atom') return term
  if (term.kind === 'var') return { kind: 'var', name: `${term.name}${suffix}` }
  return {
    kind: 'struct',
    functor: term.functor,
    args: term.args.map(a => renameTermVars(a, suffix)),
  }
}

function formatPrologTerm(term: PrologTerm): string {
  if (term.kind === 'atom' || term.kind === 'var') return term.name
  return `${term.functor}(${term.args.map(formatPrologTerm).join(', ')})`
}

// Associative Prolog Interpreter built directly on AscMachine (Potter Ch. 9).
// Uses parallel bit-sliced associations for:
//   - `clauses`: structure-coded fact/rule-head leaves (cmes, cames, mames, bfilt)
//   - `bindings`: live variable bindings (leftVar, rightItem, value, ra, rv, rb, va, ownerNode)
//     with parallel chain propagation (`propigate`)
//   - `structBindings`: normalized structure-code entries for variable-to-structure bindings
//   - non-destructive associative AND/OR search stack indexed by structure code (`indexx`).
export class AssociativePrologEngine {
  readonly machine: AscMachine
  readonly symbols = new SymbolTable()
  private readonly clauseList: {
    readonly tid: number
    readonly isRule: boolean
    readonly clause: PrologClause
    readonly elemCount: number
  }[] = []
  private nextBno = 1
  private nextInstance = 1
  private nextOwnerId = 1

  constructor(capacity = 512) {
    const m = new AscMachine(capacity)
    this.machine = m

    // Clause-element association fields
    m.declareField('tid', 16)
    m.declareField('isRule', 1)
    m.declareField('sc', 24)
    m.declareField('symId', 20)
    m.declareField('isVar', 1)
    m.declareField('covered', 1)
    m.declareField('matvc', 1)
    m.declareField('matvv', 1)
    m.declareField('matvs', 1)
    m.associate('clauses', [
      'tid',
      'isRule',
      'sc',
      'symId',
      'isVar',
      'covered',
      'matvc',
      'matvv',
      'matvs',
    ])

    // First binding association (Potter Fig. 9-7, extended with propagated structure binding vb/bStruct
    // and 32-bit monotonic ownerNode to eliminate clause/attempt collisions and 16-bit overflow).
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

    // Second binding association: bound structures with normalized structure codes (Potter Fig. 9-9b)
    m.declareField('bno', 20)
    m.declareField('ssc', 24)
    m.declareField('sSymId', 20)
    m.declareField('sIsVar', 1)
    m.declareField('sOwnerNode', 32)
    m.associate('structBindings', ['bno', 'ssc', 'sSymId', 'sIsVar', 'sOwnerNode'])
  }

  addClause(clauseOrSrc: PrologClause | string): number {
    const clause = typeof clauseOrSrc === 'string' ? parsePrologClause(clauseOrSrc) : clauseOrSrc
    const tid = this.clauseList.length + 1
    const isRule = clause.body.length > 0
    const flat = flattenTermToStructureCodes(clause.head)

    for (const el of flat) {
      const symId = this.symbols.intern(el.isVar ? `var#${tid}_${el.name}` : el.name)
      this.machine.allocate('clauses', c => {
        this.machine.setCellValue('tid', c, tid)
        this.machine.setCellValue('isRule', c, isRule ? 1 : 0)
        this.machine.setCellValue('sc', c, el.sc)
        this.machine.setCellValue('symId', c, symId)
        this.machine.setCellValue('isVar', c, el.isVar ? 1 : 0)
        this.machine.setCellValue('covered', c, 0)
        this.machine.setCellValue('matvc', c, 0)
        this.machine.setCellValue('matvv', c, 0)
        this.machine.setCellValue('matvs', c, 0)
      })
    }

    this.clauseList.push({ tid, isRule, clause, elemCount: flat.length })
    return tid
  }

  // Phase 1 static parallel filter: cmes (constant match) + cames (variable-cover) + mames (cover verify).
  private staticFilter(goal: PrologTerm): { readonly factTids: number[]; readonly ruleTids: number[] } {
    const m = this.machine
    const allClauseRows = m.getAssociationMask('clauses')
    m.broadcastScalar('covered', 0, allClauseRows)
    m.broadcastScalar('matvc', 0, allClauseRows)
    m.broadcastScalar('matvv', 0, allClauseRows)
    m.broadcastScalar('matvs', 0, allClauseRows)

    const goalElems = flattenTermToStructureCodes(goal)
    const goalMatchedTidsPerElem: Set<number>[] = []

    for (const g of goalElems) {
      const matchedHere = new Set<number>()
      if (!g.isVar) {
        // cmes: exact constant + structure code match, OR clause variable at exact sc or ancestor prefix
        const gSym = this.symbols.lookup(g.name)
        const exactSc = m.eqScalar('sc', g.sc, allClauseRows)
        if (gSym > 0) {
          const constMatch = m.maskAnd(m.eqScalar('isVar', 0, exactSc), m.eqScalar('symId', gSym, exactSc))
          m.broadcastScalar('covered', 1, constMatch)
          m.forResponders(constMatch, c => matchedHere.add(m.getCellValue('tid', c)))
        }
        // Clause variable at exact sc
        const varExact = m.eqScalar('isVar', 1, exactSc)
        m.broadcastScalar('covered', 1, varExact)
        m.broadcastScalar('matvc', 1, varExact)
        m.forResponders(varExact, c => matchedHere.add(m.getCellValue('tid', c)))

        // Clause variable at ancestor prefix of g.sc (covers whole goal subtree!)
        let anc = trncd(g.sc)
        while (anc !== 0) {
          const ancVar = m.maskAnd(m.eqScalar('isVar', 1, allClauseRows), m.eqScalar('sc', anc, allClauseRows))
          if (m.hasResponders(ancVar)) {
            m.broadcastScalar('covered', 1, ancVar)
            m.broadcastScalar('matvs', 1, ancVar)
            m.forResponders(ancVar, c => matchedHere.add(m.getCellValue('tid', c)))
          }
          anc = trncd(anc)
        }
      } else {
        // cames: goal variable covers any clause constant/var at g.sc OR nontrivial subtree [g.sc, nxtcd(g.sc))
        const hi = nxtcd(g.sc)
        const inSubtree =
          hi > 0
            ? m.betweenScalar('sc', g.sc, hi, allClauseRows)
            : m.geScalar('sc', g.sc, allClauseRows)
        const atExact = m.eqScalar('sc', g.sc, inSubtree)
        const atDeep = m.maskAndNot(inSubtree, atExact)

        const exactConst = m.eqScalar('isVar', 0, atExact)
        const exactVar = m.eqScalar('isVar', 1, atExact)
        m.broadcastScalar('covered', 1, exactConst)
        m.broadcastScalar('matvc', 1, exactConst)
        m.broadcastScalar('covered', 1, exactVar)
        m.broadcastScalar('matvv', 1, exactVar)
        m.broadcastScalar('covered', 1, atDeep)
        m.broadcastScalar('matvs', 1, atDeep)
        m.forResponders(inSubtree, c => matchedHere.add(m.getCellValue('tid', c)))

        // Also clause variable at ancestor prefix of g.sc
        let anc = trncd(g.sc)
        while (anc !== 0) {
          const ancVar = m.maskAnd(m.eqScalar('isVar', 1, allClauseRows), m.eqScalar('sc', anc, allClauseRows))
          if (m.hasResponders(ancVar)) {
            m.broadcastScalar('covered', 1, ancVar)
            m.broadcastScalar('matvs', 1, ancVar)
            m.forResponders(ancVar, c => matchedHere.add(m.getCellValue('tid', c)))
          }
          anc = trncd(anc)
        }
      }
      goalMatchedTidsPerElem.push(matchedHere)
    }

    // mames: a clause survives iff ZERO of its rows remain uncovered AND every goal element matched it!
    const uncoveredRows = m.eqScalar('covered', 0, allClauseRows)
    const disqualified = new Set<number>()
    m.forResponders(uncoveredRows, c => disqualified.add(m.getCellValue('tid', c)))

    const factTids: number[] = []
    const ruleTids: number[] = []
    for (const cl of this.clauseList) {
      if (disqualified.has(cl.tid)) continue
      let allGoalElemsCovered = true
      for (const s of goalMatchedTidsPerElem) {
        if (!s.has(cl.tid)) {
          allGoalElemsCovered = false
          break
        }
      }
      if (!allGoalElemsCovered) continue
      if (cl.isRule) ruleTids.push(cl.tid)
      else factTids.push(cl.tid)
    }
    return { factTids, ruleTids }
  }

  // Traverse the FULL connected component of rv = 1 variable-equivalence edges via BFS,
  // collecting all variables, atomic bindings (ra = 1 / va = 1), structure bindings (rb = 1 / vb = 1),
  // canonical representative (minimum varId), and the mask of all binding rows in the class.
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

      // Collect atomic bindings on v (source ra = 1 or propagated va = 1)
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

      // Collect structure bindings on v (source rb = 1 or propagated vb = 1)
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

      // Outgoing rv = 1 edges: ALL active rows with leftVar === v && rv === 1
      const outRv = m.eqScalar('rv', 1, leftRows)
      m.forResponders(outRv, c => {
        const nb = m.getCellValue('rightItem', c)
        if (nb > 0 && !visited.has(nb)) {
          visited.add(nb)
          queue.push(nb)
        }
      })

      // Incoming rv = 1 edges: ALL active rows with rightItem === v && rv === 1 (defensive undirected traversal)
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

  // Phase 2 dynamic parallel filter (bfilt): reject statically surviving clauses that clash with
  // settled live atomic or structure variable bindings in `bindings` / `structBindings`.
  private dynamicBfilt(
    goal: PrologTerm,
    candidates: readonly number[],
  ): { readonly survivors: number[]; readonly rejected: number } {
    if (candidates.length === 0) return { survivors: [], rejected: 0 }
    const m = this.machine
    const allClauseRows = m.getAssociationMask('clauses')
    const goalElems = flattenTermToStructureCodes(goal)

    const rejectedSet = new Set<number>()
    for (const g of goalElems) {
      if (!g.isVar) continue
      const varId = this.symbols.lookup(g.name)
      if (varId === 0) continue

      const eq = this.collectEquivalenceClass(varId)
      const settledAtom = eq.atomIds[0] ?? 0
      if (settledAtom > 0) {
        // Any candidate having a constant at g.sc with symId !== settledAtom is dynamically eliminated!
        const atSc = m.eqScalar('sc', g.sc, allClauseRows)
        const constAtSc = m.eqScalar('isVar', 0, atSc)
        const clash = m.neScalar('symId', settledAtom, constAtSc)
        m.forResponders(clash, c => {
          const tid = m.getCellValue('tid', c)
          if (candidates.includes(tid)) rejectedSet.add(tid)
        })
        // Also reject any candidate that has a deeper compound structure at g.sc (since variable is atomic!)
        const hi = nxtcd(g.sc)
        const deeper =
          hi > 0
            ? m.maskAndNot(m.betweenScalar('sc', g.sc, hi, allClauseRows), atSc)
            : m.maskAndNot(m.geScalar('sc', g.sc, allClauseRows), atSc)
        m.forResponders(deeper, c => {
          const tid = m.getCellValue('tid', c)
          if (candidates.includes(tid)) rejectedSet.add(tid)
        })
      } else if (eq.structBnos.length > 0) {
        // Variable is bound to a compound structure: reject candidates with an atom at g.sc
        // or a mismatched functor at fstcd(g.sc)!
        const atSc = m.eqScalar('sc', g.sc, allClauseRows)
        const atomAtSc = m.eqScalar('isVar', 0, atSc)
        m.forResponders(atomAtSc, c => {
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
            const atFSc = m.eqScalar('sc', fSc, allClauseRows)
            const constAtFSc = m.eqScalar('isVar', 0, atFSc)
            const clashFunctor = m.neScalar('symId', functorSym, constAtFSc)
            m.forResponders(clashFunctor, c => {
              const tid = m.getCellValue('tid', c)
              if (candidates.includes(tid)) rejectedSet.add(tid)
            })
          }
        }
      }
    }

    const survivors = candidates.filter(tid => !rejectedSet.has(tid))
    return { survivors, rejected: rejectedSet.size }
  }

  private addBindingRow(input: {
    leftVar: number
    rightItem: number
    bValue: number
    bStruct: number
    ra: number
    rv: number
    rb: number
    va: number
    vb: number
    ownerNode: number
  }): void {
    const m = this.machine
    m.allocate('bindings', c => {
      m.setCellValue('leftVar', c, input.leftVar)
      m.setCellValue('rightItem', c, input.rightItem)
      m.setCellValue('bValue', c, input.bValue)
      m.setCellValue('bStruct', c, input.bStruct)
      m.setCellValue('ra', c, input.ra)
      m.setCellValue('rv', c, input.rv)
      m.setCellValue('rb', c, input.rb)
      m.setCellValue('va', c, input.va)
      m.setCellValue('vb', c, input.vb)
      m.setCellValue('ownerNode', c, input.ownerNode)
    })
  }

  // Potter Fig. 9-34/9-35 `propigate`: parallel connected-component propagation across `bindings`.
  // Traverses the full connected component of rv = 1 equivalence edges via BFS, propagates BOTH
  // atomic (va = 1, bValue) AND structure (vb = 1, bStruct) bindings across every equivalence class,
  // rejects atom-atom and atom-struct conflicts, and recursively unifies colliding structures.
  private propigate(
    ownerNode = 0,
    stats?: { propagateCalls: number; bindingsAllocated: number },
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

        // Conflict 1: two distinct atomic values meet in the same equivalence class
        if (comp.atomIds.length > 1) return false
        // Conflict 2: an atomic value meets a structure binding in the same equivalence class
        if (comp.atomIds.length > 0 && comp.structBnos.length > 0) return false

        // Propagate settled atomic binding across the entire equivalence class
        if (comp.atomIds.length === 1) {
          const atomVal = comp.atomIds[0]!
          const needAtomProp = m.maskOr(
            m.eqScalar('va', 0, comp.rowMask),
            m.neScalar('bValue', atomVal, comp.rowMask),
          )
          if (m.hasResponders(needAtomProp)) {
            m.broadcastScalar('bValue', atomVal, needAtomProp)
            m.broadcastScalar('va', 1, needAtomProp)
            changed = true
          }
        }

        // Propagate settled structure binding across the entire equivalence class
        if (comp.structBnos.length >= 1) {
          const sortedBnos = [...comp.structBnos].sort((x, y) => x - y)
          const canonBno = sortedBnos[0]!

          // Ensure source rb = 1 rows carry vb = 1 and bStruct = rightItem
          const unsetSource = m.maskAnd(
            m.eqScalar('rb', 1, comp.rowMask),
            m.eqScalar('vb', 0, comp.rowMask),
          )
          m.forResponders(unsetSource, c => {
            m.setCellValue('bStruct', c, m.getCellValue('rightItem', c))
            m.setCellValue('vb', c, 1)
            changed = true
          })

          // Propagate vb = 1, bStruct = canonBno to all non-source (rb = 0) rows in this class
          const nonSource = m.eqScalar('rb', 0, comp.rowMask)
          const needStructProp = m.maskOr(
            m.eqScalar('vb', 0, nonSource),
            m.neScalar('bStruct', canonBno, nonSource),
          )
          if (m.hasResponders(needStructProp)) {
            m.broadcastScalar('bStruct', canonBno, needStructProp)
            m.broadcastScalar('vb', 1, needStructProp)
            changed = true
          }

          // If >= 2 distinct structure bindings meet in the same equivalence class, recursively unify them!
          if (sortedBnos.length >= 2 && ownerNode > 0) {
            const baseTerm = this.reconstructStruct(canonBno)
            const unifyStats = stats ?? { propagateCalls: 0, bindingsAllocated: 0 }
            for (let k = 1; k < sortedBnos.length; k++) {
              const otherBno = sortedBnos[k]!
              const pairKey = `${canonBno}:${otherBno}`
              if (unifiedStructPairs.has(pairKey)) continue
              unifiedStructPairs.add(pairKey)
              const otherTerm = this.reconstructStruct(otherBno)
              if (!this.unifyTerms(baseTerm, otherTerm, ownerNode, unifyStats, unifiedStructPairs)) {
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

  // Reconstruct a term from a structure binding `bno` in `structBindings` (with normalized `ssc`).
  private reconstructStruct(bno: number): PrologTerm {
    const m = this.machine
    const sMask = m.eqScalar('bno', bno, m.getAssociationMask('structBindings'))
    const elems: { digits: number[]; isVar: boolean; name: string }[] = []
    m.forResponders(sMask, c => {
      elems.push({
        digits: prefix(m.getCellValue('ssc', c)),
        isVar: m.getCellValue('sIsVar', c) === 1,
        name: this.symbols.name(m.getCellValue('sSymId', c)),
      })
    })
    elems.sort((a, b) => {
      const n = Math.max(a.digits.length, b.digits.length)
      for (let i = 0; i < n; i++) {
        const d = (a.digits[i] ?? 0) - (b.digits[i] ?? 0)
        if (d !== 0) return d
      }
      return 0
    })

    const buildAt = (pref: readonly number[]): PrologTerm => {
      const exact = elems.find(
        e => e.digits.length === pref.length && e.digits.every((v, idx) => v === pref[idx]),
      )
      if (exact) {
        return exact.isVar ? pVar(exact.name) : pAtom(exact.name)
      }
      const fPref = [...pref, 1]
      const fElem = elems.find(
        e => e.digits.length === fPref.length && e.digits.every((v, idx) => v === fPref[idx]),
      )
      if (!fElem) return pAtom('nil')
      const args: PrologTerm[] = []
      for (let k = 2; k <= 15; k++) {
        const childPref = [...pref, k]
        const hasChild = elems.some(
          e =>
            e.digits.length >= childPref.length &&
            childPref.every((v, idx) => e.digits[idx] === v),
        )
        if (!hasChild) break
        args.push(buildAt(childPref))
      }
      return pStruct(fElem.name, args)
    }

    return buildAt([])
  }

  private storeStructBinding(varId: number, term: PrologTerm, ownerNode: number): number {
    const bno = this.nextBno++
    // Normalized structure codes (rooted at [] -> functor 100000, args 200000..!)
    const flat = flattenTermToStructureCodes(term, [])
    const m = this.machine
    for (const el of flat) {
      const symId = this.symbols.intern(el.name)
      m.allocate('structBindings', c => {
        m.setCellValue('bno', c, bno)
        m.setCellValue('ssc', c, el.sc)
        m.setCellValue('sSymId', c, symId)
        m.setCellValue('sIsVar', c, el.isVar ? 1 : 0)
        m.setCellValue('sOwnerNode', c, ownerNode)
      })
    }
    this.addBindingRow({
      leftVar: varId,
      rightItem: bno,
      bValue: 0,
      bStruct: bno,
      ra: 0,
      rv: 0,
      rb: 1,
      va: 0,
      vb: 1,
      ownerNode,
    })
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

  // Dereference a variable through the full connected component of `bindings` and nested `structBindings`.
  private derefTerm(term: PrologTerm, seenVars = new Set<number>()): PrologTerm {
    if (term.kind === 'atom') return term
    if (term.kind === 'struct') {
      return {
        kind: 'struct',
        functor: term.functor,
        args: term.args.map(a => this.derefTerm(a, seenVars)),
      }
    }
    const varId = this.symbols.lookup(term.name)
    if (varId === 0) return term
    if (seenVars.has(varId)) return term

    const eq = this.collectEquivalenceClass(varId)
    if (eq.atomIds.length > 0) {
      return pAtom(this.symbols.name(eq.atomIds[0]!))
    }
    if (eq.structBnos.length > 0) {
      for (const v of eq.vars) {
        if (seenVars.has(v)) return pVar(this.symbols.name(eq.minVarId))
      }
      const nextSeen = new Set(seenVars)
      for (const v of eq.vars) nextSeen.add(v)
      let canonBno = eq.structBnos[0]!
      for (let i = 1; i < eq.structBnos.length; i++) {
        if (eq.structBnos[i]! < canonBno) canonBno = eq.structBnos[i]!
      }
      return this.derefTerm(this.reconstructStruct(canonBno), nextSeen)
    }
    return pVar(this.symbols.name(eq.minVarId))
  }

  private unifyTerms(
    aRaw: PrologTerm,
    bRaw: PrologTerm,
    ownerNode: number,
    stats: { propagateCalls: number; bindingsAllocated: number },
    unifiedStructPairs = new Set<string>(),
  ): boolean {
    const a = this.derefTerm(aRaw)
    const b = this.derefTerm(bRaw)

    if (a.kind === 'atom' && b.kind === 'atom') {
      return a.name === b.name
    }
    if (a.kind === 'var' && b.kind === 'var') {
      if (a.name === b.name) return true
      const aId = this.symbols.intern(a.name)
      const bId = this.symbols.intern(b.name)
      this.addBindingRow({
        leftVar: aId,
        rightItem: bId,
        bValue: 0,
        bStruct: 0,
        ra: 0,
        rv: 1,
        rb: 0,
        va: 0,
        vb: 0,
        ownerNode,
      })
      this.addBindingRow({
        leftVar: bId,
        rightItem: aId,
        bValue: 0,
        bStruct: 0,
        ra: 0,
        rv: 1,
        rb: 0,
        va: 0,
        vb: 0,
        ownerNode,
      })
      stats.bindingsAllocated += 2
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'var' && b.kind === 'atom') {
      const aId = this.symbols.intern(a.name)
      const bId = this.symbols.intern(b.name)
      this.addBindingRow({
        leftVar: aId,
        rightItem: bId,
        bValue: bId,
        bStruct: 0,
        ra: 1,
        rv: 0,
        rb: 0,
        va: 1,
        vb: 0,
        ownerNode,
      })
      stats.bindingsAllocated++
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (b.kind === 'var' && a.kind === 'atom') {
      const bId = this.symbols.intern(b.name)
      const aId = this.symbols.intern(a.name)
      this.addBindingRow({
        leftVar: bId,
        rightItem: aId,
        bValue: aId,
        bStruct: 0,
        ra: 1,
        rv: 0,
        rb: 0,
        va: 1,
        vb: 0,
        ownerNode,
      })
      stats.bindingsAllocated++
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'var' && b.kind === 'struct') {
      if (this.occursIn(a.name, b)) return false
      const aId = this.symbols.intern(a.name)
      this.storeStructBinding(aId, b, ownerNode)
      stats.bindingsAllocated++
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (b.kind === 'var' && a.kind === 'struct') {
      if (this.occursIn(b.name, a)) return false
      const bId = this.symbols.intern(b.name)
      this.storeStructBinding(bId, a, ownerNode)
      stats.bindingsAllocated++
      stats.propagateCalls++
      return this.propigate(ownerNode, stats, unifiedStructPairs)
    }
    if (a.kind === 'struct' && b.kind === 'struct') {
      if (a.functor !== b.functor || a.args.length !== b.args.length) return false
      for (let i = 0; i < a.args.length; i++) {
        if (!this.unifyTerms(a.args[i]!, b.args[i]!, ownerNode, stats, unifiedStructPairs)) return false
      }
      return true
    }
    return false
  }

  private releaseBindingsForOwner(ownerNode: number): number {
    const m = this.machine
    const bMask = m.getAssociationMask('bindings')
    const sMask = m.getAssociationMask('structBindings')
    const freedB = m.release('bindings', m.eqScalar('ownerNode', ownerNode, bMask))
    m.release('structBindings', m.eqScalar('sOwnerNode', ownerNode, sMask))
    // Clear derived propagated atomic (ra === 0) and structure (rb === 0) values in parallel SIMD
    // broadcasts, then re-propagate from surviving source bindings!
    const remMask = m.getAssociationMask('bindings')
    if (m.hasResponders(remMask)) {
      const derivedAtomMask = m.eqScalar('ra', 0, remMask)
      if (m.hasResponders(derivedAtomMask)) {
        m.broadcastScalar('va', 0, derivedAtomMask)
        m.broadcastScalar('bValue', 0, derivedAtomMask)
      }
      const derivedStructMask = m.eqScalar('rb', 0, remMask)
      if (m.hasResponders(derivedStructMask)) {
        m.broadcastScalar('vb', 0, derivedStructMask)
        m.broadcastScalar('bStruct', 0, derivedStructMask)
      }
      this.propigate(0)
    }
    return freedB
  }

  // Execute a query using Potter Ch. 9's two-phase associative filter + non-destructive AND/OR stack.
  query(goalOrSrc: PrologTerm | string, maxSolutions = 64): PrologQueryResult {
    const goal = typeof goalOrSrc === 'string' ? parsePrologTerm(goalOrSrc) : goalOrSrc
    // Clear any residual bindings from earlier queries
    this.machine.release('bindings', this.machine.getAssociationMask('bindings'))
    this.machine.release('structBindings', this.machine.getAssociationMask('structBindings'))

    const queryVars: string[] = []
    const collectVars = (t: PrologTerm): void => {
      if (t.kind === 'var') {
        if (!queryVars.includes(t.name)) queryVars.push(t.name)
      } else if (t.kind === 'struct') {
        for (const a of t.args) collectVars(a)
      }
    }
    collectVars(goal)

    const stats = {
      staticFilterCalls: 0,
      dynamicBfiltCalls: 0,
      bfiltRejections: 0,
      propagateCalls: 0,
      backtracks: 0,
      bindingsAllocated: 0,
      bindingsReleased: 0,
    }

    // Associative non-destructive static filter cache keyed by goal structural signature
    // (mirrors Potter's associative stack retaining static filter vectors across revisits!)
    const staticCache = new Map<string, { readonly factTids: number[]; readonly ruleTids: number[] }>()
    const solutions: Record<string, string>[] = []

    const goalShapeKey = (g: PrologTerm): string => {
      if (g.kind === 'atom') return `a:${g.name}`
      if (g.kind === 'var') return 'v'
      return `s:${g.functor}(${g.args.map(goalShapeKey).join(',')})`
    }

    const solve = (goalQueue: readonly PrologTerm[], nodeSc: number, depth: number): void => {
      if (solutions.length >= maxSolutions || depth > 24) return
      if (goalQueue.length === 0) {
        const sol: Record<string, string> = {}
        for (const v of queryVars) {
          sol[v] = formatPrologTerm(this.derefTerm(pVar(v)))
        }
        solutions.push(sol)
        return
      }

      const currentGoal = goalQueue[0]!
      const restGoals = goalQueue.slice(1)

      // Phase 1: static filter (cached non-destructively by structural signature)
      const sKey = goalShapeKey(currentGoal)
      let staticRes = staticCache.get(sKey)
      if (!staticRes) {
        stats.staticFilterCalls++
        staticRes = this.staticFilter(currentGoal)
        staticCache.set(sKey, staticRes)
      }

      // Phase 2: dynamic bfilt against live binding association (facts first, then rules, Potter Ch. 9!)
      stats.dynamicBfiltCalls++
      const fDyn = this.dynamicBfilt(currentGoal, staticRes.factTids)
      const rDyn = this.dynamicBfilt(currentGoal, staticRes.ruleTids)
      stats.bfiltRejections += fDyn.rejected + rDyn.rejected

      const orderedTids = [...fDyn.survivors, ...rDyn.survivors]

      for (const tid of orderedTids) {
        if (solutions.length >= maxSolutions) break
        const clEntry = this.clauseList[tid - 1]!
        const instSuffix = `@${this.nextInstance++}`
        const instHead = renameTermVars(clEntry.clause.head, instSuffix)
        const instBody = clEntry.clause.body.map(b => renameTermVars(b, instSuffix))
        const attemptOwner = this.nextOwnerId++

        const unified = this.unifyTerms(currentGoal, instHead, attemptOwner, stats)
        if (unified) {
          // Advance AND/OR tree structure code via fstcd / nxtcd
          const childSc = clEntry.isRule ? (fstcd(nodeSc) >= 0 ? fstcd(nodeSc) : nodeSc) : (nxtcd(nodeSc) >= 0 ? nxtcd(nodeSc) : nodeSc)
          solve([...instBody, ...restGoals], childSc, depth + 1)
        }

        // Backtrack: parallel release of this attempt's binding entries without disturbing outer bindings!
        const released = this.releaseBindingsForOwner(attemptOwner)
        stats.bindingsReleased += released
        stats.backtracks++
      }
    }

    solve([goal], 0x100000, 0)
    return { solutions, stats }
  }
}

// Fail-closed library soundness smoke test for AssociativePrologEngine (Gate ASC-4 invariants),
// exercising hostile-referee counterexamples: contradiction rejection, star-graph structure
// propagation, consistent transitive compound unification, struct backtracking, occurs check,
// atom-vs-struct conflict, and >= 64 clauses / > 1024 monotonic 32-bit ownerNode stress.
export function verifyAssociativePrologSoundness(): {
  readonly passed: boolean
  readonly checks: number
} {
  const must = (cond: boolean, msg: string): void => {
    if (!cond) throw new Error(`potter-asc ASC-4 soundness failure: ${msg}`)
  }

  // 1. Hostile-referee counterexample 1: contradiction rejection across 3-variable chain
  const pBug = new AssociativePrologEngine(256)
  pBug.addClause('u(A, A).')
  pBug.addClause('bug2(A, B, C) :- u(A, B), u(B, C), u(C, pair(1, 2)), u(A, pair(1, 3)).')
  const qBug = pBug.query('bug2(P, Q, R)')
  must(qBug.solutions.length === 0, `bug2(P, Q, R) expected 0 solutions, got ${qBug.solutions.length}`)
  must(pBug.machine.verifyAllocationInvariants().ok, 'bug2 allocation invariants failed')

  // 2. Hostile-referee counterexample 2: star-graph structure propagation
  const pStar = new AssociativePrologEngine(256)
  pStar.addClause('id2(A, A).')
  pStar.addClause('p(pair(a, b)).')
  pStar.addClause('star(Y) :- id2(X, Y), id2(X, Z), p(Z).')
  const qStar = pStar.query('star(Ans)')
  must(
    qStar.solutions.length === 1 && qStar.solutions[0]!['Ans'] === 'pair(a, b)',
    `star(Ans) expected pair(a, b), got ${JSON.stringify(qStar.solutions)}`,
  )
  must(pStar.machine.verifyAllocationInvariants().ok, 'star allocation invariants failed')

  // 3. Consistent transitive compound unification (both argument directions) + backtracking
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
  must(qOk3.solutions.length === 1 && qOk3.solutions[0]!['X'] === '2', `ok3(X) expected 2, got ${JSON.stringify(qOk3.solutions)}`)
  const qOk3Rev = pTrans.query('ok3rev(X)')
  must(qOk3Rev.solutions.length === 1 && qOk3Rev.solutions[0]!['X'] === '2', `ok3rev(X) expected 2, got ${JSON.stringify(qOk3Rev.solutions)}`)
  const qBtStruct = pTrans.query('bt_struct(X)')
  must(qBtStruct.solutions.length === 1 && qBtStruct.solutions[0]!['X'] === '2', `bt_struct(X) expected 2, got ${JSON.stringify(qBtStruct.solutions)}`)
  const qCyc = pTrans.query('cyc(X)')
  must(qCyc.solutions.length === 0, `cyc(X) occurs check expected 0 solutions, got ${qCyc.solutions.length}`)
  const qClashAs = pTrans.query('clash_as(X)')
  must(qClashAs.solutions.length === 0, `clash_as(X) atom-vs-struct expected 0 solutions, got ${qClashAs.solutions.length}`)
  must(pTrans.machine.verifyAllocationInvariants().ok, 'trans allocation invariants failed')

  // 4. >= 64 clauses and > 1024 monotonic 32-bit ownerNode attempts (no collision or 16-bit wrap)
  const pMany = new AssociativePrologEngine(512)
  for (let i = 0; i < 70; i++) pMany.addClause(`slot(v${i}).`)
  pMany.addClause('want(v69).')
  pMany.addClause('goal70(X) :- slot(X), want(X).')
  for (let run = 0; run < 20; run++) {
    const q70 = pMany.query('goal70(Ans)')
    must(
      q70.solutions.length === 1 && q70.solutions[0]!['Ans'] === 'v69',
      `goal70 run=${run} expected v69, got ${JSON.stringify(q70.solutions)}`,
    )
  }
  must(pMany.machine.verifyAllocationInvariants().ok, 'goal70 allocation invariants failed')

  return { passed: true, checks: 8 }
}

// ============================================================================
// 6. HOLOGRAPHIC ERROR-PROTECTED ASSOCIATIVE WORD STORAGE OVER GF(3)
// ============================================================================

export function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

// Extended Ternary Golay Code [12, 6, 6]_3 generator / self-dual parity-check matrix G_12 = [I_6 | A_6].
// Since A_6 is symmetric and I_6 + A_6^2 === 0 (mod 3), G_12 * G_12^T === 0 (mod 3) => H_12 = G_12!
// Applied to the two 12-slot antipodal halves of a 24-slot {3,4,3,4} coin, this yields a [24, 12, 6]_3
// classical ternary codec encoding 12 data trits (3^12 = 531,441 associative words) with exact 1-trit
// and 2-trit error correction per half (up to 4 errors total across the 24-slot coin) and 100% weight-3
// single-half error detection!
export const GOLAY_G12: readonly (readonly number[])[] = [
  [1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  [0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 2, 1],
  [0, 0, 1, 0, 0, 0, 1, 1, 0, 1, 2, 2],
  [0, 0, 0, 1, 0, 0, 1, 2, 1, 0, 1, 2],
  [0, 0, 0, 0, 1, 0, 1, 2, 2, 1, 0, 1],
  [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1, 0],
]

export interface TernaryDecodeResult {
  readonly recoveredPayload: Uint8Array
  readonly recoveredCodeword: Uint8Array
  readonly errorsCorrected: number
  readonly detectedUncorrectable: boolean
}

export class TernaryGolay24Codec {
  // Exact syndrome lookup table for all weight <= 2 errors on a 12-trit Golay half (1 + 24 + 264 = 289 entries).
  private readonly syndromeToErr = new Map<number, readonly (readonly [number, number])[]>()

  constructor() {
    this.syndromeToErr.set(0, [])
    // Weight-1 errors: 12 positions x 2 nonzero values = 24
    for (let i = 0; i < 12; i++) {
      for (const ei of [1, 2]) {
        const syn = this.halfSyndromeFromSparse([[i, ei]])
        if (this.syndromeToErr.has(syn)) {
          throw new Error(`potter-asc: Golay weight-1 syndrome collision at pos ${i}`)
        }
        this.syndromeToErr.set(syn, [[i, ei]])
      }
    }
    // Weight-2 errors: C(12,2) x 4 = 264
    for (let i = 0; i < 12; i++) {
      for (let j = i + 1; j < 12; j++) {
        for (const ei of [1, 2]) {
          for (const ej of [1, 2]) {
            const syn = this.halfSyndromeFromSparse([
              [i, ei],
              [j, ej],
            ])
            if (this.syndromeToErr.has(syn)) {
              throw new Error(`potter-asc: Golay weight-2 syndrome collision at (${i},${j})`)
            }
            this.syndromeToErr.set(syn, [
              [i, ei],
              [j, ej],
            ])
          }
        }
      }
    }
  }

  private halfSyndromeFromSparse(errs: readonly (readonly [number, number])[]): number {
    let key = 0
    for (let r = 0; r < 6; r++) {
      let s = 0
      const row = GOLAY_G12[r]!
      for (const [pos, val] of errs) {
        s += row[pos]! * val
      }
      key = key * 3 + mod3(s)
    }
    return key
  }

  private halfSyndrome(half: ArrayLike<number>, offset: number): number {
    let key = 0
    for (let r = 0; r < 6; r++) {
      let s = 0
      const row = GOLAY_G12[r]!
      for (let c = 0; c < 12; c++) {
        s += row[c]! * half[offset + c]!
      }
      key = key * 3 + mod3(s)
    }
    return key
  }

  encodeHalf(payload6: ArrayLike<number>, offset = 0): Uint8Array {
    const cw = new Uint8Array(12)
    for (let col = 0; col < 12; col++) {
      let s = 0
      for (let r = 0; r < 6; r++) {
        s += payload6[offset + r]! * GOLAY_G12[r]![col]!
      }
      cw[col] = mod3(s)
    }
    return cw
  }

  // Encode 12 data trits into a 24-slot ternary coin (organized on the 12 antipodal lines).
  encode24(payload12: ArrayLike<number>): Uint8Array {
    const cw = new Uint8Array(24)
    const h0 = this.encodeHalf(payload12, 0)
    const h1 = this.encodeHalf(payload12, 6)
    cw.set(h0, 0)
    cw.set(h1, 12)
    return cw
  }

  decode24(received24: ArrayLike<number>): TernaryDecodeResult {
    const recoveredCodeword = Uint8Array.from({ length: 24 }, (_, i) => mod3(received24[i]!))
    let errorsCorrected = 0
    let detectedUncorrectable = false

    for (const halfOff of [0, 12]) {
      const syn = this.halfSyndrome(recoveredCodeword, halfOff)
      const err = this.syndromeToErr.get(syn)
      if (!err) {
        detectedUncorrectable = true
      } else {
        for (const [pos, val] of err) {
          recoveredCodeword[halfOff + pos] = mod3(recoveredCodeword[halfOff + pos]! - val)
        }
        errorsCorrected += err.length
      }
    }

    const recoveredPayload = new Uint8Array(12)
    for (let i = 0; i < 6; i++) {
      recoveredPayload[i] = recoveredCodeword[i]!
      recoveredPayload[6 + i] = recoveredCodeword[12 + i]!
    }
    return { recoveredPayload, recoveredCodeword, errorsCorrected, detectedUncorrectable }
  }

  // Exhaustively certify self-duality (G * G^T === 0 mod 3) and exact minimum distance d = 6 of [12, 6, 6]_3.
  certifyGolay12(): {
    readonly selfDual: boolean
    readonly minDistance: number
    readonly tableEntries: number
    readonly weight3DetectedCount: number
  } {
    let selfDual = true
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        let d = 0
        for (let c = 0; c < 12; c++) d += GOLAY_G12[i]![c]! * GOLAY_G12[j]![c]!
        if (mod3(d) !== 0) selfDual = false
      }
    }
    let minDistance = 99
    const msg = new Uint8Array(6)
    for (let idx = 1; idx < 729; idx++) {
      let tmp = idx
      for (let k = 0; k < 6; k++) {
        msg[k] = tmp % 3
        tmp = Math.floor(tmp / 3)
      }
      const cw = this.encodeHalf(msg, 0)
      let wt = 0
      for (let c = 0; c < 12; c++) if (cw[c]! !== 0) wt++
      if (wt < minDistance) minDistance = wt
    }
    // Check all C(12,3) * 8 = 1,760 weight-3 errors are detected (none alias into weight <= 2 table!)
    let weight3DetectedCount = 0
    for (let a = 0; a < 12; a++) {
      for (let b = a + 1; b < 12; b++) {
        for (let c = b + 1; c < 12; c++) {
          for (const ea of [1, 2]) {
            for (const eb of [1, 2]) {
              for (const ec of [1, 2]) {
                const syn = this.halfSyndromeFromSparse([
                  [a, ea],
                  [b, eb],
                  [c, ec],
                ])
                if (!this.syndromeToErr.has(syn)) weight3DetectedCount++
              }
            }
          }
        }
      }
    }
    return {
      selfDual,
      minDistance,
      tableEntries: this.syndromeToErr.size,
      weight3DetectedCount,
    }
  }
}

// ---- Exact Vibe [[12, 1, 4]]_3 & [[24, 1, 8]]_3 Holographic Stabilizer Parity Checks ----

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

export function symplecticFormGF3(u: readonly number[], v: readonly number[], nQ: number): number {
  let s = 0
  for (let i = 0; i < nQ; i++) {
    s += u[nQ + i]! * v[i]! - u[i]! * v[nQ + i]!
  }
  return mod3(s)
}

export function rankGF3(rows: readonly (readonly number[])[], cols: number): number {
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
      for (let c = col; c < cols; c++) {
        mat[r]![c] = mod3(mat[r]![c]! - f * mat[rank]![c]!)
      }
    }
    rank++
  }
  return rank
}

export interface StabilizerSyndromeAudit {
  readonly nQutrits: number
  readonly stabilizerCount: number
  readonly rank: number
  readonly isotropyDefects: number
  readonly logicalPairing: number
  readonly weight1UniqueCount: number
  readonly weight1Expected: number
  readonly weight2UniqueCount: number
  readonly weight2Expected: number
}

// Pack a ternary syndrome vector (length <= 23 trits) into an exact 46-bit JS integer (< 2^53).
function packSyndromeTrits(syn: ArrayLike<number>): number {
  let out = 0
  for (let i = 0; i < syn.length; i++) {
    out = out * 4 + syn[i]!
  }
  return out
}

export function auditStabilizerCode12(): StabilizerSyndromeAudit {
  const stabs: number[][] = []
  const allX = new Array<number>(24).fill(0)
  const allZ = new Array<number>(24).fill(0)
  for (let l = 0; l < 12; l++) {
    allX[l] = 2
    allZ[12 + l] = 1
  }
  stabs.push(allX, allZ)
  for (const entries of W9_DEFS) {
    const r = new Array<number>(24).fill(0)
    for (const [p, l, v] of entries) {
      r[p * 12 + l] = p === 0 ? mod3(2 * v) : v
    }
    stabs.push(r)
  }
  const xL = new Array<number>(24).fill(0)
  const zL = new Array<number>(24).fill(0)
  for (let l = 0; l < 12; l++) {
    const f = FRAME_OF_ROOT[ANTIPODAL_LINES[l]![0]]!
    const v = f === 0 ? 1 : f === 1 ? 2 : 0
    xL[l] = mod3(2 * v)
    zL[12 + l] = v
  }
  let isoDef = 0
  for (let i = 0; i < stabs.length; i++) {
    for (let j = i + 1; j < stabs.length; j++) {
      if (symplecticFormGF3(stabs[i]!, stabs[j]!, 12) !== 0) isoDef++
    }
  }
  const rank = rankGF3(stabs, 24)
  const logicalPairing = symplecticFormGF3(xL, zL, 12)

  // Compute exact 11-trit syndrome for all 12 * 8 = 96 weight-1 Pauli errors
  const seen = new Set<number>()
  for (let q = 0; q < 12; q++) {
    for (let ex = 0; ex < 3; ex++) {
      for (let ez = 0; ez < 3; ez++) {
        if (ex === 0 && ez === 0) continue
        const syn: number[] = []
        for (let r = 0; r < stabs.length; r++) {
          const row = stabs[r]!
          syn.push(mod3(row[12 + q]! * ex - row[q]! * ez))
        }
        const key = packSyndromeTrits(syn)
        if (key !== 0) seen.add(key)
      }
    }
  }
  return {
    nQutrits: 12,
    stabilizerCount: stabs.length,
    rank,
    isotropyDefects: isoDef,
    logicalPairing,
    weight1UniqueCount: seen.size,
    weight1Expected: 12 * 8,
    weight2UniqueCount: 0,
    weight2Expected: 0,
  }
}

export function auditStabilizerCode24(): StabilizerSyndromeAudit {
  const stabs: number[][] = []
  const allX = new Array<number>(48).fill(0)
  const allZ = new Array<number>(48).fill(0)
  for (let i = 0; i < 24; i++) {
    allX[i] = 1
    allZ[24 + i] = 1
  }
  stabs.push(allX, allZ)

  const addLineRows = (defs: readonly (readonly (readonly [number, number, number])[])[], twist: boolean): void => {
    for (const entries of defs) {
      const r = new Array<number>(48).fill(0)
      for (const [p, l, v] of entries) {
        const [a, b] = ANTIPODAL_LINES[l]!
        const off = p * 24
        r[off + a] = v
        r[off + b] = twist ? mod3(2 * v) : v
      }
      stabs.push(r)
    }
  }
  addLineRows(W9_DEFS, false)
  addLineRows(LVM_DEFS, true)

  const xL = new Array<number>(48).fill(0)
  const zL = new Array<number>(48).fill(0)
  for (let i = 0; i < 24; i++) {
    const f = FRAME_OF_ROOT[i]!
    const v = f === 0 ? 1 : f === 1 ? 2 : 0
    xL[i] = v
    zL[24 + i] = v
  }

  let isoDef = 0
  for (let i = 0; i < stabs.length; i++) {
    for (let j = i + 1; j < stabs.length; j++) {
      if (symplecticFormGF3(stabs[i]!, stabs[j]!, 24) !== 0) isoDef++
    }
  }
  const rank = rankGF3(stabs, 48)
  const logicalPairing = symplecticFormGF3(xL, zL, 24)

  // Precompute per-(qutrit, ex, ez) syndrome arrays (24 * 8 = 192 weight-1 patterns)
  const w1Syns: Uint8Array[] = []
  const seen = new Set<number>()
  for (let q = 0; q < 24; q++) {
    for (let ex = 0; ex < 3; ex++) {
      for (let ez = 0; ez < 3; ez++) {
        if (ex === 0 && ez === 0) continue
        const syn = new Uint8Array(23)
        for (let r = 0; r < 23; r++) {
          const row = stabs[r]!
          syn[r] = mod3(row[24 + q]! * ex - row[q]! * ez)
        }
        w1Syns.push(syn)
        const key = packSyndromeTrits(syn)
        if (key !== 0) seen.add(key)
      }
    }
  }
  const weight1UniqueCount = seen.size

  // Verify ALL C(24,2) * 64 = 17,664 weight-2 Pauli errors have distinct nonzero syndromes
  // disjoint from ALL 192 weight-1 syndromes (exact d >= 5 / d = 8 syndrome recovery proof)!
  const combined = new Uint8Array(23)
  let weight2Valid = 0
  for (let q1 = 0; q1 < 24; q1++) {
    for (let q2 = q1 + 1; q2 < 24; q2++) {
      for (let p1 = 0; p1 < 8; p1++) {
        const s1 = w1Syns[q1 * 8 + p1]!
        for (let p2 = 0; p2 < 8; p2++) {
          const s2 = w1Syns[q2 * 8 + p2]!
          for (let r = 0; r < 23; r++) {
            const v = s1[r]! + s2[r]!
            combined[r] = v >= 3 ? v - 3 : v
          }
          const key = packSyndromeTrits(combined)
          if (key !== 0 && !seen.has(key)) {
            seen.add(key)
            weight2Valid++
          }
        }
      }
    }
  }

  return {
    nQutrits: 24,
    stabilizerCount: stabs.length,
    rank,
    isotropyDefects: isoDef,
    logicalPairing,
    weight1UniqueCount,
    weight1Expected: 24 * 8,
    weight2UniqueCount: weight2Valid,
    weight2Expected: (24 * 23 * 64) / 2,
  }
}
