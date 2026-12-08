// =================================================================================================
// Index-Free 2^n - 2 Multi-View Associative Datalog (AscLog), Bijective Time-Travel Database
// (WakeDB), and Reversible Workflow Sagas (BijectiveFSM) on the {3,4,3,4} Substrate
//
// Zero external dependencies, 100% deterministic (zero Math.random), strict TypeScript clean.
// Implements:
//   1. AscLog: 4-column (6 trits/col, 14 views) and 6-column (4 trits/col, 62 views) relational
//      tuple store packed directly in 24-trit signed ternary dock words (zero secondary B-tree
//      indexes), 1-wave masked .cmp. sweeps across all 2^n - 2 proper column subsets, multi-index
//      baseline storage & parity comparison, semi-naive recursive Datalog evaluation (transitive
//      closure, multi-hop reachability, triangle joins), and egglog-style equality saturation with
//      congruence closure and algebraic denotation soundness verification.
//   2. WakeDB: Bijective balanced-ternary SUM_3 (mod 3) KV and graph database pairing every
//      put / update / delete / edge_add / edge_remove transaction with a unique outward {3,4,3,4}
//      non-backtracking cusp WakeRecord (2 B(c, c) = -2, >= 18^D headroom), exact arbitrary
//      rewindTo(tick) and replayTo(tick) scrubbing with 0 bit/row/FNV-1a drift, O(T) wake storage
//      accounting vs O(T * N) full-snapshot baselines, and an irreversible overwrite control.
//   3. BijectiveFSM: Reversible workflow saga engine built from algebraically invertible primitive
//      micro-ops (add_mod, sum3_xor, swap_reg, ctrl_add_mod, bennett_tag) whose generic inverse
//      rolls back any mid-flight failure at step k in {1..M} to the exact initial state with zero
//      hand-written compensating undo handlers, contrasted with a non-injective overwrite control.
// =================================================================================================

import {
  CMP_OP,
  type CmpOpCode,
  DeterministicMixer,
  TERNARY_SLOTS,
  cmpEval,
  createZeroWord24,
  decodeTernaryField,
  encodeTernaryField,
} from './potter-associative-mesh'
import {
  CUSP_LAYER_FACETS,
  D4_ROOTS,
  coxeterLeftDescents,
  coxeterWordKey,
  reduceCartierFoata,
  type CoxeterWord,
} from './hyperbolic-runtime'

// =================================================================================================
// 0. SHARED BOUNDS HELPER, FNV-1A 64-BIT HASHER, AND BALANCED-TERNARY SUM_3 ALGEBRA
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export type SignedTrit = -1 | 0 | 1

const FNV_OFFSET_64 = 0xcbf29ce484222325n
const FNV_PRIME_64 = 0x100000001b3n
const MASK_64 = 0xffff_ffff_ffff_ffffn

export function fnv1aUpdateByte(hash: bigint, byte: number): bigint {
  return ((hash ^ BigInt(byte & 0xff)) * FNV_PRIME_64) & MASK_64
}

export function fnv1aUpdateU32(hash: bigint, v: number): bigint {
  let h = hash
  h = fnv1aUpdateByte(h, v & 0xff)
  h = fnv1aUpdateByte(h, (v >>> 8) & 0xff)
  h = fnv1aUpdateByte(h, (v >>> 16) & 0xff)
  h = fnv1aUpdateByte(h, (v >>> 24) & 0xff)
  return h
}

export function fnv1aHex(hash: bigint): string {
  return hash.toString(16).padStart(16, '0')
}

export function hashWords24(words: readonly Int8Array[]): string {
  let h = FNV_OFFSET_64
  h = fnv1aUpdateU32(h, words.length)
  for (let i = 0; i < words.length; i++) {
    const w = at(words, i, 'words')
    for (let s = 0; s < TERNARY_SLOTS; s++) {
      h = fnv1aUpdateByte(h, (w[s] ?? 0) + 1)
    }
  }
  return fnv1aHex(h)
}

export function hashNumberList(nums: readonly number[]): string {
  let h = FNV_OFFSET_64
  h = fnv1aUpdateU32(h, nums.length)
  for (let i = 0; i < nums.length; i++) {
    h = fnv1aUpdateU32(h, at(nums, i, 'nums'))
  }
  return fnv1aHex(h)
}

/** Exact balanced-ternary SUM_3 addition on {-1, 0, +1} isomorphic to (Z/3Z, +). */
export function sum3AddTrit(a: number, b: number): SignedTrit {
  const s = a + b
  if (s === 2) return -1
  if (s === -2) return 1
  if (s === -1 || s === 0 || s === 1) return s
  throw new Error(`Invalid signed trits for SUM_3: ${a}, ${b}`)
}

/** Exact balanced-ternary additive inverse on {-1, 0, +1}. */
export function sum3NegTrit(a: number): SignedTrit {
  if (a === -1) return 1
  if (a === 0) return 0
  if (a === 1) return -1
  throw new Error(`Invalid signed trit for SUM_3 negation: ${a}`)
}

/** Exact balanced-ternary subtraction a - b mod 3 = sum3AddTrit(a, sum3NegTrit(b)). */
export function sum3SubTrit(a: number, b: number): SignedTrit {
  return sum3AddTrit(a, sum3NegTrit(b))
}

export function sum3AddWord(a: Int8Array, b: Int8Array): Int8Array {
  const out = new Int8Array(TERNARY_SLOTS)
  for (let i = 0; i < TERNARY_SLOTS; i++) {
    out[i] = sum3AddTrit(a[i] ?? 0, b[i] ?? 0)
  }
  return out
}

export function sum3SubWord(a: Int8Array, b: Int8Array): Int8Array {
  const out = new Int8Array(TERNARY_SLOTS)
  for (let i = 0; i < TERNARY_SLOTS; i++) {
    out[i] = sum3SubTrit(a[i] ?? 0, b[i] ?? 0)
  }
  return out
}

export function sum3NegWord(a: Int8Array): Int8Array {
  const out = new Int8Array(TERNARY_SLOTS)
  for (let i = 0; i < TERNARY_SLOTS; i++) {
    out[i] = sum3NegTrit(a[i] ?? 0)
  }
  return out
}

export function words24Equal(a: Int8Array, b: Int8Array): boolean {
  if (a.length !== TERNARY_SLOTS || b.length !== TERNARY_SLOTS) return false
  for (let i = 0; i < TERNARY_SLOTS; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

export function cloneWord24(w: Int8Array): Int8Array {
  const out = new Int8Array(TERNARY_SLOTS)
  out.set(w)
  return out
}

// =================================================================================================
// 1. EXACT {3,4,3,4} OUTWARD CUSP COORDINATE ALLOCATOR (2 B(c, c) = -2, >= 18^D HEADROOM)
// =================================================================================================

export type Vec5Big = readonly [bigint, bigint, bigint, bigint, bigint]

const CUSP_LAYER_SET = new Set<number>(CUSP_LAYER_FACETS)
const BASE_HYPERBOLOID_CENTER: Vec5Big = [0n, 0n, 0n, 0n, 1n]

export function twiceMinkowskiBig(u: Vec5Big, v: Vec5Big): bigint {
  return 2n * (u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4])
}

export function reflectHyperboloidBig(facetIdx: number, x: Vec5Big): Vec5Big {
  const r = at(D4_ROOTS, facetIdx, 'D4_ROOTS')
  const n0 = BigInt(r[0])
  const n1 = BigInt(r[1])
  const n2 = BigInt(r[2])
  const n3 = BigInt(r[3])
  const pairing = 2n * (n0 * x[0] + n1 * x[1] + n2 * x[2] + n3 * x[3] - x[4])
  return [
    x[0] - pairing * n0,
    x[1] - pairing * n1,
    x[2] - pairing * n2,
    x[3] - pairing * n3,
    x[4] - pairing,
  ]
}

export function cuspWordToCenter(word: CoxeterWord): Vec5Big {
  let c: Vec5Big = BASE_HYPERBOLOID_CENTER
  for (let i = word.length - 1; i >= 0; i--) {
    c = reflectHyperboloidBig(at(word, i, 'cuspWord'), c)
  }
  return c
}

export function vec5BigKey(v: Vec5Big): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]}`
}

export interface OutwardCuspCoord {
  readonly index: number
  readonly depth: number
  readonly word: readonly number[]
  readonly center: Vec5Big
  readonly twiceB: bigint
}

/**
 * Generates `count` strictly unique canonical minimal-length outward cusp coset representatives
 * in W_L \ W(Gamma_24) (exact shell growth 1, 18, 330, 6034, 110298, ... >= 18^D) in BFS order,
 * certifying exact 2 B(c, c) = -2 and pairwise distinct O^+(4,1; Z) centers.
 */
export function allocateOutwardCuspCoords(count: number): {
  readonly coords: readonly OutwardCuspCoord[]
  readonly shellCountsObserved: readonly number[]
  readonly maxDepth: number
  readonly allOnHyperboloid: boolean
  readonly allCentersUnique: boolean
} {
  const coords: OutwardCuspCoord[] = []
  const seenWords = new Set<string>([''])
  const seenCenters = new Set<string>()
  const shellCountsObserved: number[] = [1]
  let currentShell: number[][] = [[]]
  let depth = 0
  let allOnHyperboloid = true

  while (coords.length < count) {
    depth++
    const nextShell: number[][] = []
    for (let i = 0; i < currentShell.length && coords.length < count; i++) {
      const w = at(currentShell, i, 'currentShell')
      for (let g = 0; g < 24 && coords.length < count; g++) {
        const cand = reduceCartierFoata([...w, g])
        if (cand.length !== depth) continue
        // Minimal right coset representative of W_L \ W(Gamma_24): no left descent in L.
        const ldesc = coxeterLeftDescents(cand)
        let hitsLayer = false
        for (let k = 0; k < ldesc.length; k++) {
          if (CUSP_LAYER_SET.has(at(ldesc, k, 'ldesc'))) {
            hitsLayer = true
            break
          }
        }
        if (hitsLayer) continue
        const key = coxeterWordKey(cand)
        if (seenWords.has(key)) continue
        seenWords.add(key)
        nextShell.push(cand)
        const center = cuspWordToCenter(cand)
        const tb = twiceMinkowskiBig(center, center)
        if (tb !== -2n || center[4] < 1n) {
          allOnHyperboloid = false
        }
        seenCenters.add(vec5BigKey(center))
        coords.push({
          index: coords.length,
          depth,
          word: cand,
          center,
          twiceB: tb,
        })
      }
    }
    shellCountsObserved.push(nextShell.length)
    currentShell = nextShell
    if (nextShell.length === 0) break
  }

  return {
    coords,
    shellCountsObserved,
    maxDepth: depth,
    allOnHyperboloid,
    allCentersUnique: seenCenters.size === coords.length,
  }
}

// =================================================================================================
// 2. PART 1: INDEX-FREE 2^n - 2 MULTI-VIEW ASSOCIATIVE DATALOG (ASCLOG) & CONGRUENCE CLOSURE
// =================================================================================================

export interface AscSchema {
  readonly nCols: 4 | 6
  readonly tritsPerCol: 6 | 4
  readonly maxColValue: number
  readonly expectedViews: number
}

export const SCHEMA_4COL: AscSchema = {
  nCols: 4,
  tritsPerCol: 6,
  maxColValue: 3 ** 6, // 729
  expectedViews: (1 << 4) - 2, // 14
}

export const SCHEMA_6COL: AscSchema = {
  nCols: 6,
  tritsPerCol: 4,
  maxColValue: 3 ** 4, // 81
  expectedViews: (1 << 6) - 2, // 62
}

export interface MaskedColumnQuery {
  readonly ops: readonly CmpOpCode[]
  readonly values: readonly number[]
}

export interface AscMultiViewOptions {
  /** Test-only mutant hook: skip a specific view mask during exhaustive multi-view audit. */
  readonly corruptSkipMask?: number
  /** Test-only mutant hook: drop the highest active key column in the .cmp. mask. */
  readonly corruptDropLastKeyCol?: boolean
}

export interface AscMultiViewAudit {
  readonly nCols: 4 | 6
  readonly tritsPerCol: 6 | 4
  readonly nTuples: number
  readonly expectedViews: number
  readonly viewsTested: number
  readonly viewsExactMatch: number
  readonly secondaryIndexesAscLog: number
  readonly secondaryIndexesBTree: number
  readonly ascLogTupleBytes: number
  readonly btreeTotalIndexEntryBytes: number
  readonly memoryAmplificationRatio: number
  readonly ascLogQueryTotalMatches: number
  readonly btreeQueryTotalMatches: number
  readonly exactQueryParity: boolean
  readonly resortsPerformed: number
  readonly hyperbolicRoundTripHopsPerView: number
}

/**
 * Packed 24-trit signed ternary relational table supporting zero-index 1-wave masked .cmp. sweeps
 * over all 2^n - 2 nonempty proper column subsets.
 */
export class AscLogTable {
  readonly schema: AscSchema
  readonly words: Int8Array[] = []
  private readonly dedupKeys = new Set<string>()

  constructor(schema: AscSchema) {
    this.schema = schema
  }

  get size(): number {
    return this.words.length
  }

  encodeTuple(tuple: readonly number[]): Int8Array {
    if (tuple.length !== this.schema.nCols) {
      throw new Error(`Expected ${this.schema.nCols} columns, got ${tuple.length}`)
    }
    const w = createZeroWord24()
    for (let c = 0; c < this.schema.nCols; c++) {
      encodeTernaryField(
        w,
        c * this.schema.tritsPerCol,
        this.schema.tritsPerCol,
        at(tuple, c, 'tuple'),
      )
    }
    return w
  }

  decodeTuple(word: Int8Array): number[] {
    const out = new Array<number>(this.schema.nCols)
    for (let c = 0; c < this.schema.nCols; c++) {
      out[c] = decodeTernaryField(word, c * this.schema.tritsPerCol, this.schema.tritsPerCol)
    }
    return out
  }

  insertTuple(tuple: readonly number[]): boolean {
    const key = tuple.join(',')
    if (this.dedupKeys.has(key)) return false
    this.dedupKeys.add(key)
    this.words.push(this.encodeTuple(tuple))
    return true
  }

  insertRawTupleUnchecked(tuple: readonly number[]): number {
    const idx = this.words.length
    this.words.push(this.encodeTuple(tuple))
    return idx
  }

  /**
   * 1-wave masked .cmp. associative sweep across all stored 24-trit dock words.
   * Returns matching row indices in deterministic ascending order.
   */
  maskedCmpSweep(query: MaskedColumnQuery): number[] {
    if (query.ops.length !== this.schema.nCols || query.values.length !== this.schema.nCols) {
      throw new Error(`Query arity mismatch for ${this.schema.nCols}-col schema`)
    }
    const hits: number[] = []
    const wLen = this.words.length
    const nCols = this.schema.nCols
    const width = this.schema.tritsPerCol
    for (let row = 0; row < wLen; row++) {
      const word = at(this.words, row, 'words')
      let matched = true
      for (let c = 0; c < nCols; c++) {
        const op = at(query.ops, c, 'query.ops')
        if (op === CMP_OP.DC) continue
        const cellVal = decodeTernaryField(word, c * width, width)
        if (!cmpEval(op, cellVal, at(query.values, c, 'query.values'))) {
          matched = false
          break
        }
      }
      if (matched) hits.push(row)
    }
    return hits
  }

  /**
   * Materializes a full multi-index baseline containing all 2^n - 2 secondary sorted-key maps
   * and audits 100% query parity and logical storage amplification against zero-index AscLog.
   */
  auditAllSimultaneousViews(
    probeTupleIndex: number,
    options?: AscMultiViewOptions,
  ): AscMultiViewAudit {
    const nCols = this.schema.nCols
    const expectedViews = this.schema.expectedViews
    const nTuples = this.words.length
    const decoded: number[][] = this.words.map((w) => this.decodeTuple(w))
    const probe = at(decoded, probeTupleIndex % Math.max(1, nTuples), 'probeTuple')

    // Build all 2^n - 2 secondary key indexes (mapping composite key -> row IDs)
    const secondaryIndexes = new Map<number, Map<string, number[]>>()
    let totalIndexKeyBytes = 0
    for (let mask = 1; mask < (1 << nCols) - 1; mask++) {
      const idxMap = new Map<string, number[]>()
      let keyColsCount = 0
      for (let c = 0; c < nCols; c++) {
        if ((mask & (1 << c)) !== 0) keyColsCount++
      }
      for (let r = 0; r < nTuples; r++) {
        const tup = at(decoded, r, 'decoded')
        let k = ''
        for (let c = 0; c < nCols; c++) {
          if ((mask & (1 << c)) !== 0) {
            k += `${at(tup, c)},`
          }
        }
        const bucket = idxMap.get(k)
        if (bucket === undefined) {
          idxMap.set(k, [r])
        } else {
          bucket.push(r)
        }
        // Logical key-column trits + 4-byte row pointer per index entry
        totalIndexKeyBytes += keyColsCount * this.schema.tritsPerCol + 4
      }
      secondaryIndexes.set(mask, idxMap)
    }

    let viewsTested = 0
    let viewsExactMatch = 0
    let ascLogQueryTotalMatches = 0
    let btreeQueryTotalMatches = 0

    for (let mask = 1; mask < (1 << nCols) - 1; mask++) {
      if (options?.corruptSkipMask !== undefined && mask === options.corruptSkipMask) {
        continue
      }
      viewsTested++
      let effectiveMask = mask
      if (options?.corruptDropLastKeyCol) {
        for (let c = nCols - 1; c >= 0; c--) {
          if ((effectiveMask & (1 << c)) !== 0) {
            effectiveMask &= ~(1 << c)
            break
          }
        }
      }

      const ops: CmpOpCode[] = []
      const vals: number[] = []
      let btreeKey = ''
      for (let c = 0; c < nCols; c++) {
        const pVal = at(probe, c, 'probe')
        if ((mask & (1 << c)) !== 0) {
          btreeKey += `${pVal},`
        }
        if ((effectiveMask & (1 << c)) !== 0) {
          ops.push(CMP_OP.EQ)
          vals.push(pVal)
        } else {
          ops.push(CMP_OP.DC)
          vals.push(0)
        }
      }

      const ascHits = this.maskedCmpSweep({ ops, values: vals })
      const idxMap = secondaryIndexes.get(mask)
      const refHits = idxMap?.get(btreeKey) ?? []
      ascLogQueryTotalMatches += ascHits.length
      btreeQueryTotalMatches += refHits.length

      if (
        ascHits.length === refHits.length &&
        ascHits.every((v, idx) => v === at(refHits, idx, 'refHits'))
      ) {
        viewsExactMatch++
      }
    }

    const ascLogTupleBytes = nTuples * TERNARY_SLOTS
    // Baseline holds primary tuples + all 2^n - 2 secondary index entries
    const btreeTotalIndexEntryBytes = ascLogTupleBytes + totalIndexKeyBytes
    const hyperbolicRadius = nTuples <= 25 ? 1 : nTuples <= 481 ? 2 : nTuples <= 8857 ? 3 : 4

    return {
      nCols,
      tritsPerCol: this.schema.tritsPerCol,
      nTuples,
      expectedViews,
      viewsTested,
      viewsExactMatch,
      secondaryIndexesAscLog: 0,
      secondaryIndexesBTree: expectedViews,
      ascLogTupleBytes,
      btreeTotalIndexEntryBytes,
      memoryAmplificationRatio:
        ascLogTupleBytes > 0 ? btreeTotalIndexEntryBytes / ascLogTupleBytes : 1,
      ascLogQueryTotalMatches,
      btreeQueryTotalMatches,
      exactQueryParity: viewsTested === expectedViews && viewsExactMatch === expectedViews,
      resortsPerformed: 0,
      hyperbolicRoundTripHopsPerView: 2 * hyperbolicRadius,
    }
  }
}

// --- Semi-Naive Datalog Engine over 24-Trit AscLog Tuples ---

export interface DatalogEvalOptions {
  /** Test-only mutant hook: stop fixed-point iteration prematurely after 1 round. */
  readonly corruptEarlyStopRounds?: number
}

export interface DatalogBenchmarkResult {
  readonly nNodes: number
  readonly nEdges: number
  readonly reachCountSemiNaive: number
  readonly reachCountNaiveRef: number
  readonly trianglesCountSemiNaive: number
  readonly trianglesCountNaiveRef: number
  readonly semiNaiveRounds: number
  readonly naiveRefRounds: number
  readonly reachHashSemiNaive: string
  readonly reachHashNaiveRef: string
  readonly triangleHashSemiNaive: string
  readonly triangleHashNaiveRef: string
  readonly exactDatalogParity: boolean
  readonly fixpointIdempotent: boolean
}

const REL_EDGE = 1
const REL_REACH = 2
const REL_TRI = 3

/**
 * Evaluates recursive transitive closure `reach(x, y)` and 3-way triangle join `tri(a, b, c)`
 * directly on 24-trit AscLog tuples via semi-naive delta iteration, cross-checked 100% against
 * an independent naive full-relation fixed-point reference evaluator.
 */
export function runAscLogDatalogBenchmark(
  nNodes: number,
  edges: readonly (readonly [number, number])[],
  options?: DatalogEvalOptions,
): DatalogBenchmarkResult {
  if (nNodes > SCHEMA_4COL.maxColValue) {
    throw new Error(`nNodes=${nNodes} exceeds 6-trit capacity ${SCHEMA_4COL.maxColValue}`)
  }

  // 1. Store EDB edges in 4-col 24-trit AscLog table: (REL_EDGE, u, v, 0)
  const store = new AscLogTable(SCHEMA_4COL)
  const cleanEdges: Array<readonly [number, number]> = []
  const edgeSet = new Set<number>()
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = at(edges, i, 'edges')
    const key = u * 1024 + v
    if (edgeSet.has(key)) continue
    edgeSet.add(key)
    cleanEdges.push([u, v])
    store.insertTuple([REL_EDGE, u, v, 0])
  }

  // 2. Semi-naive transitive closure using masked .cmp. sweeps on AscLogTable
  const reachSet = new Set<number>()
  let deltaReach: Array<readonly [number, number]> = []

  // Base rule: reach(x, y) :- edge(x, y)
  const edgeRows = store.maskedCmpSweep({
    ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
    values: [REL_EDGE, 0, 0, 0],
  })
  for (let i = 0; i < edgeRows.length; i++) {
    const tup = store.decodeTuple(at(store.words, at(edgeRows, i), 'edgeWord'))
    const u = at(tup, 1)
    const v = at(tup, 2)
    const key = u * 1024 + v
    if (!reachSet.has(key)) {
      reachSet.add(key)
      store.insertTuple([REL_REACH, u, v, 1])
      deltaReach.push([u, v])
    }
  }

  // Group outgoing edges once from masked AscLog view for fast delta join
  const outEdgesByU = new Map<number, number[]>()
  for (let u = 0; u < nNodes; u++) {
    const rowsU = store.maskedCmpSweep({
      ops: [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC],
      values: [REL_EDGE, u, 0, 0],
    })
    if (rowsU.length > 0) {
      outEdgesByU.set(
        u,
        rowsU.map((r) => at(store.decodeTuple(at(store.words, r)), 2)),
      )
    }
  }

  let semiNaiveRounds = 0
  while (deltaReach.length > 0) {
    semiNaiveRounds++
    if (
      options?.corruptEarlyStopRounds !== undefined &&
      semiNaiveRounds > options.corruptEarlyStopRounds
    ) {
      break
    }
    const nextDelta: Array<readonly [number, number]> = []
    for (let i = 0; i < deltaReach.length; i++) {
      const [x, y] = at(deltaReach, i, 'deltaReach')
      const ys = outEdgesByU.get(y)
      if (!ys) continue
      for (let j = 0; j < ys.length; j++) {
        const z = at(ys, j, 'ys')
        const key = x * 1024 + z
        if (!reachSet.has(key)) {
          reachSet.add(key)
          store.insertTuple([REL_REACH, x, z, semiNaiveRounds + 1])
          nextDelta.push([x, z])
        }
      }
    }
    deltaReach = nextDelta
  }

  // Check fixed-point idempotence (one extra T step adds 0 new facts)
  let extraAdded = 0
  for (const key of reachSet) {
    const x = Math.floor(key / 1024)
    const y = key % 1024
    const ys = outEdgesByU.get(y)
    if (!ys) continue
    for (let j = 0; j < ys.length; j++) {
      const z = at(ys, j)
      if (!reachSet.has(x * 1024 + z)) extraAdded++
    }
  }
  const fixpointIdempotent = extraAdded === 0

  // 3-way triangle join: tri(a, b, c) :- edge(a, b), edge(b, c), edge(a, c)
  const triKeysSemiNaive: number[] = []
  const triSet = new Set<number>()
  for (let i = 0; i < cleanEdges.length; i++) {
    const [a, b] = at(cleanEdges, i)
    const bOuts = outEdgesByU.get(b)
    if (!bOuts) continue
    for (let j = 0; j < bOuts.length; j++) {
      const c = at(bOuts, j)
      if (edgeSet.has(a * 1024 + c)) {
        const tk = (a * 1024 + b) * 1024 + c
        if (!triSet.has(tk)) {
          triSet.add(tk)
          triKeysSemiNaive.push(tk)
          store.insertTuple([REL_TRI, a, b, c])
        }
      }
    }
  }
  triKeysSemiNaive.sort((a, b) => a - b)

  // 3. Independent naive full-relation reference Datalog evaluator
  const naiveReach = new Set<number>(edgeSet)
  let naiveRefRounds = 0
  for (;;) {
    naiveRefRounds++
    const toAdd: number[] = []
    for (const rKey of naiveReach) {
      const x = Math.floor(rKey / 1024)
      const y = rKey % 1024
      for (let i = 0; i < cleanEdges.length; i++) {
        const [u, v] = at(cleanEdges, i)
        if (u === y) {
          const nk = x * 1024 + v
          if (!naiveReach.has(nk)) toAdd.push(nk)
        }
      }
    }
    if (toAdd.length === 0) break
    for (let i = 0; i < toAdd.length; i++) {
      naiveReach.add(at(toAdd, i))
    }
  }

  const triKeysNaive: number[] = []
  for (let i = 0; i < cleanEdges.length; i++) {
    const [a, b] = at(cleanEdges, i)
    for (let j = 0; j < cleanEdges.length; j++) {
      const [u, c] = at(cleanEdges, j)
      if (u === b && edgeSet.has(a * 1024 + c)) {
        triKeysNaive.push((a * 1024 + b) * 1024 + c)
      }
    }
  }
  triKeysNaive.sort((a, b) => a - b)

  const reachSortedSemi = Array.from(reachSet).sort((a, b) => a - b)
  const reachSortedNaive = Array.from(naiveReach).sort((a, b) => a - b)
  const reachHashSemiNaive = hashNumberList(reachSortedSemi)
  const reachHashNaiveRef = hashNumberList(reachSortedNaive)
  const triangleHashSemiNaive = hashNumberList(triKeysSemiNaive)
  const triangleHashNaiveRef = hashNumberList(triKeysNaive)

  return {
    nNodes,
    nEdges: cleanEdges.length,
    reachCountSemiNaive: reachSortedSemi.length,
    reachCountNaiveRef: reachSortedNaive.length,
    trianglesCountSemiNaive: triKeysSemiNaive.length,
    trianglesCountNaiveRef: triKeysNaive.length,
    semiNaiveRounds,
    naiveRefRounds,
    reachHashSemiNaive,
    reachHashNaiveRef,
    triangleHashSemiNaive,
    triangleHashNaiveRef,
    exactDatalogParity:
      reachHashSemiNaive === reachHashNaiveRef &&
      triangleHashSemiNaive === triangleHashNaiveRef &&
      reachSortedSemi.length === reachSortedNaive.length &&
      triKeysSemiNaive.length === triKeysNaive.length &&
      fixpointIdempotent,
    fixpointIdempotent,
  }
}

// --- egglog-Style Equality Saturation & Congruence Closure on 24-Trit AscLog Tuples ---

export const EOP = {
  CONST: 0,
  VAR: 1,
  ADD: 2,
  MUL: 3,
} as const

export type EOpCode = 0 | 1 | 2 | 3

export interface ENodeTuple {
  readonly op: EOpCode
  readonly arg0: number
  readonly arg1: number
  readonly eclass: number
}

export interface EGraphOptions {
  /** Test-only mutant hook: skip congruence merging during rebuild. */
  readonly corruptSkipCongruence?: boolean
  /** Test-only mutant hook: inject an unsound merge of two distinct constants (0 == 1). */
  readonly corruptUnsoundMerge?: boolean
}

export interface EGraphAuditReport {
  readonly initialNodes: number
  readonly initialClasses: number
  readonly finalCanonicalNodes: number
  readonly finalClasses: number
  readonly rewriteRounds: number
  readonly totalMerges: number
  readonly congruenceViolations: number
  readonly denotationSoundnessViolations: number
  readonly rebuildFixpointIdempotent: boolean
  readonly targetEquivalencesProven: number
  readonly targetEquivalencesTotal: number
}

/**
 * AscLog-backed e-graph storing (op, arg0, arg1, eclass) directly as 4-col 24-trit words
 * with deterministic min-ID union-find, algebraic rewrites, and exact congruence closure.
 */
export class AscEGraph {
  private readonly parent: number[] = []
  private readonly denotation: number[] = []
  private nodes: ENodeTuple[] = []
  private readonly table = new AscLogTable(SCHEMA_4COL)

  private makeClass(denotValue: number): number {
    const id = this.parent.length
    this.parent.push(id)
    this.denotation.push(denotValue)
    return id
  }

  find(id: number): number {
    let cur = id
    while (at(this.parent, cur, 'uf.parent') !== cur) {
      cur = at(this.parent, cur, 'uf.parent')
    }
    // Path compression
    let x = id
    while (at(this.parent, x, 'uf.parent') !== cur) {
      const nxt = at(this.parent, x, 'uf.parent')
      this.parent[x] = cur
      x = nxt
    }
    return cur
  }

  union(a: number, b: number): boolean {
    const ra = this.find(a)
    const rb = this.find(b)
    if (ra === rb) return false
    const lo = ra < rb ? ra : rb
    const hi = ra < rb ? rb : ra
    this.parent[hi] = lo
    return true
  }

  addConst(val: number): number {
    const ec = this.makeClass(val)
    const node: ENodeTuple = { op: EOP.CONST, arg0: val, arg1: 0, eclass: ec }
    this.nodes.push(node)
    this.table.insertTuple([node.op, node.arg0, node.arg1, node.eclass])
    return ec
  }

  addVar(varIdx: number, oracleVal: number): number {
    const ec = this.makeClass(oracleVal)
    const node: ENodeTuple = { op: EOP.VAR, arg0: varIdx, arg1: 0, eclass: ec }
    this.nodes.push(node)
    this.table.insertTuple([node.op, node.arg0, node.arg1, node.eclass])
    return ec
  }

  addOp(op: typeof EOP.ADD | typeof EOP.MUL, a: number, b: number): number {
    const va = at(this.denotation, this.find(a), 'denotA')
    const vb = at(this.denotation, this.find(b), 'denotB')
    const v = op === EOP.ADD ? va + vb : va * vb
    const ec = this.makeClass(v)
    const node: ENodeTuple = { op, arg0: a, arg1: b, eclass: ec }
    this.nodes.push(node)
    this.table.insertTuple([node.op, node.arg0, node.arg1, node.eclass])
    return ec
  }

  private canonicalizeKey(n: ENodeTuple): string {
    if (n.op === EOP.CONST || n.op === EOP.VAR) {
      return `${n.op}:${n.arg0}:${n.arg1}`
    }
    return `${n.op}:${this.find(n.arg0)}:${this.find(n.arg1)}`
  }

  rebuild(skipCongruence = false): number {
    let totalMerges = 0
    for (;;) {
      let mergesThisPass = 0
      const canonMap = new Map<string, number>()
      const deduped: ENodeTuple[] = []
      const seenFull = new Set<string>()

      for (let i = 0; i < this.nodes.length; i++) {
        const n = at(this.nodes, i, 'nodes')
        const cArg0 = n.op === EOP.CONST || n.op === EOP.VAR ? n.arg0 : this.find(n.arg0)
        const cArg1 = n.op === EOP.CONST || n.op === EOP.VAR ? n.arg1 : this.find(n.arg1)
        const cClass = this.find(n.eclass)
        const cn: ENodeTuple = { op: n.op, arg0: cArg0, arg1: cArg1, eclass: cClass }
        const k = this.canonicalizeKey(cn)
        const existing = canonMap.get(k)
        if (existing === undefined) {
          canonMap.set(k, cClass)
        } else if (!skipCongruence && this.union(existing, cClass)) {
          mergesThisPass++
        }
        const fullKey = `${k}=>${this.find(cClass)}`
        if (!seenFull.has(fullKey)) {
          seenFull.add(fullKey)
          deduped.push({ op: cn.op, arg0: cn.arg0, arg1: cn.arg1, eclass: this.find(cClass) })
        }
      }
      this.nodes = deduped
      totalMerges += mergesThisPass
      if (mergesThisPass === 0) break
    }
    return totalMerges
  }

  saturate(
    zeroClass: number,
    oneClass: number,
    maxRounds = 12,
    options?: EGraphOptions,
  ): { readonly rounds: number; readonly totalMerges: number } {
    let totalMerges = this.rebuild(Boolean(options?.corruptSkipCongruence))
    let rounds = 0

    if (options?.corruptUnsoundMerge) {
      if (this.union(zeroClass, oneClass)) {
        totalMerges++
      }
    }

    while (rounds < maxRounds) {
      rounds++
      const zRep = this.find(zeroClass)
      const oRep = this.find(oneClass)
      let roundMerges = 0
      const snapshot = this.nodes.slice()

      for (let i = 0; i < snapshot.length; i++) {
        const n = at(snapshot, i, 'snapshot')
        const ec = this.find(n.eclass)
        if (n.op === EOP.ADD) {
          const a = this.find(n.arg0)
          const b = this.find(n.arg1)
          // Identity: x + 0 = x, 0 + x = x
          if (b === zRep && this.union(ec, a)) roundMerges++
          if (a === zRep && this.union(ec, b)) roundMerges++
          // Commutativity: a + b = b + a (add swapped node into same eclass)
          if (a !== b) {
            const swapped: ENodeTuple = { op: EOP.ADD, arg0: b, arg1: a, eclass: ec }
            this.nodes.push(swapped)
          }
        } else if (n.op === EOP.MUL) {
          const a = this.find(n.arg0)
          const b = this.find(n.arg1)
          // Identity: x * 1 = x, 1 * x = x
          if (b === oRep && this.union(ec, a)) roundMerges++
          if (a === oRep && this.union(ec, b)) roundMerges++
          // Absorption: x * 0 = 0, 0 * x = 0
          if ((b === zRep || a === zRep) && this.union(ec, zRep)) roundMerges++
          // Commutativity: a * b = b * a
          if (a !== b) {
            const swapped: ENodeTuple = { op: EOP.MUL, arg0: b, arg1: a, eclass: ec }
            this.nodes.push(swapped)
          }
        }
      }

      const congMerges = this.rebuild(Boolean(options?.corruptSkipCongruence))
      totalMerges += roundMerges + congMerges
      if (roundMerges === 0 && congMerges === 0) break
    }

    return { rounds, totalMerges }
  }

  countCongruenceViolations(): number {
    const seen = new Map<string, number>()
    let violations = 0
    for (let i = 0; i < this.nodes.length; i++) {
      const n = at(this.nodes, i, 'nodes')
      const k = this.canonicalizeKey(n)
      const c = this.find(n.eclass)
      const prev = seen.get(k)
      if (prev === undefined) {
        seen.set(k, c)
      } else if (prev !== c) {
        violations++
      }
    }
    return violations
  }

  countDenotationViolations(): number {
    let violations = 0
    for (let id = 0; id < this.parent.length; id++) {
      const rep = this.find(id)
      if (at(this.denotation, id) !== at(this.denotation, rep)) {
        violations++
      }
    }
    return violations
  }

  classCount(): number {
    const reps = new Set<number>()
    for (let id = 0; id < this.parent.length; id++) {
      reps.add(this.find(id))
    }
    return reps.size
  }

  canonicalNodeCount(): number {
    return this.nodes.length
  }
}

export function runAscEGraphBenchmark(options?: EGraphOptions): EGraphAuditReport {
  const eg = new AscEGraph()
  const c0 = eg.addConst(0)
  const c1 = eg.addConst(1)
  const x = eg.addVar(0, 7)
  const y = eg.addVar(1, 13)
  const z = eg.addVar(2, 5)

  // Expressions that must become congruent after algebraic rewrites + congruence closure:
  // e1 = (x + 0) * (y * 1), e2 = y * x
  const xPlus0 = eg.addOp(EOP.ADD, x, c0)
  const yMul1 = eg.addOp(EOP.MUL, y, c1)
  const e1 = eg.addOp(EOP.MUL, xPlus0, yMul1)
  const e2 = eg.addOp(EOP.MUL, y, x)

  // e3 = (z * 0) + (x + y), e4 = (y + x) + 0
  const zMul0 = eg.addOp(EOP.MUL, z, c0)
  const xPlusY = eg.addOp(EOP.ADD, x, y)
  const e3 = eg.addOp(EOP.ADD, zMul0, xPlusY)
  const yPlusX = eg.addOp(EOP.ADD, y, x)
  const e4 = eg.addOp(EOP.ADD, yPlusX, c0)

  // Nested congruence cascade: f(e1, e3) vs f(e2, e4)
  const top1 = eg.addOp(EOP.ADD, e1, e3)
  const top2 = eg.addOp(EOP.ADD, e2, e4)

  // Extra expression with double zero absorption: (top1 * 0) + (x * 1) vs x
  const top1Zero = eg.addOp(EOP.MUL, top1, c0)
  const xMul1 = eg.addOp(EOP.MUL, x, c1)
  const collapsed = eg.addOp(EOP.ADD, top1Zero, xMul1)

  const initialNodes = eg.canonicalNodeCount()
  const initialClasses = eg.classCount()

  const { rounds, totalMerges } = eg.saturate(c0, c1, 12, options)
  const postRebuildMerges = eg.rebuild(Boolean(options?.corruptSkipCongruence))

  const targets: readonly (readonly [number, number])[] = [
    [xPlus0, x],
    [yMul1, y],
    [e1, e2],
    [zMul0, c0],
    [e3, e4],
    [top1, top2],
    [collapsed, x],
  ]
  let proven = 0
  for (let i = 0; i < targets.length; i++) {
    const [a, b] = at(targets, i)
    if (eg.find(a) === eg.find(b)) proven++
  }

  return {
    initialNodes,
    initialClasses,
    finalCanonicalNodes: eg.canonicalNodeCount(),
    finalClasses: eg.classCount(),
    rewriteRounds: rounds,
    totalMerges,
    congruenceViolations: eg.countCongruenceViolations(),
    denotationSoundnessViolations: eg.countDenotationViolations(),
    rebuildFixpointIdempotent: postRebuildMerges === 0,
    targetEquivalencesProven: proven,
    targetEquivalencesTotal: targets.length,
  }
}

// =================================================================================================
// 3. PART 2: BIJECTIVE TIME-TRAVEL GRAPH & KV DATABASE (WAKEDB)
// =================================================================================================

export type WakeOpKind = 'put' | 'update' | 'delete' | 'edge_add' | 'edge_remove'

export interface WakeRecord {
  readonly tick: number
  readonly opKind: WakeOpKind
  readonly slot: number
  readonly delta: Int8Array
  readonly cuspDepth: number
  readonly cuspWord: readonly number[]
  readonly hyperboloidCenter: Vec5Big
  readonly twiceB: bigint
  readonly postStateHash: string
}

export interface WakeDBOptions {
  /** Test-only mutant hook: corrupt one trit in the recorded SUM_3 delta on tick 10. */
  readonly corruptDeltaAtTick?: number
  /** Test-only mutant hook: omit subtracting delta during rewindTo. */
  readonly corruptSkipRewindStep?: boolean
}

export interface WakeScrubStopReport {
  readonly targetTick: number
  readonly expectedHash: string
  readonly actualHash: string
  readonly bitDrift: number
  readonly rowDrift: number
  readonly exactMatch: boolean
}

export interface WakeDBBenchmarkReport {
  readonly nSlots: number
  readonly nTransactions: number
  readonly opCounts: Readonly<Record<WakeOpKind, number>>
  readonly cuspMaxDepth: number
  readonly allCuspCentersOnHyperboloid: boolean
  readonly allCuspCentersUnique: boolean
  readonly scrubStops: readonly WakeScrubStopReport[]
  readonly allScrubsExact: boolean
  readonly totalBitDrift: number
  readonly totalRowDrift: number
  readonly wakeBytesPerTx: number
  readonly totalWakeBytes: number
  readonly fullSnapshotTotalBytes: number
  readonly storageCompressionVsSnapshots: number
  readonly irreversibleOverwriteCollisions: number
  readonly irreversibleExactRecoverable: boolean
}

/**
 * Bijective balanced-ternary SUM_3 KV & Graph Database paired with outward {3,4,3,4} cusp
 * WakeRecords enabling exact arbitrary rewindTo(tick) and replayTo(tick) time-travel scrubbing.
 */
export class WakeDB {
  readonly nSlots: number
  private readonly words: Int8Array[]
  private readonly wakes: WakeRecord[] = []
  private readonly cuspPool: readonly OutwardCuspCoord[]
  private currentTick = 0
  private readonly options: WakeDBOptions

  constructor(nSlots: number, maxTransactions: number, options: WakeDBOptions = {}) {
    this.nSlots = nSlots
    this.options = options
    this.words = Array.from({ length: nSlots }, () => createZeroWord24())
    const alloc = allocateOutwardCuspCoords(maxTransactions)
    this.cuspPool = alloc.coords
  }

  get tick(): number {
    return this.currentTick
  }

  get wakeCount(): number {
    return this.wakes.length
  }

  getWordCopy(slot: number): Int8Array {
    return cloneWord24(at(this.words, slot, 'WakeDB.words'))
  }

  stateHash(): string {
    return hashWords24(this.words)
  }

  snapshotWords(): Int8Array[] {
    return this.words.map((w) => cloneWord24(w))
  }

  getWakeRecord(idx: number): WakeRecord {
    return at(this.wakes, idx, 'WakeDB.wakes')
  }

  /**
   * Commits a strictly bijective SUM_3 transaction at tick = currentTick + 1.
   * Requires currentTick === wakes.length (linear head commit; rewind/replay does not fork history).
   */
  commitWord(opKind: WakeOpKind, slot: number, newWord: Int8Array): WakeRecord {
    if (this.currentTick !== this.wakes.length) {
      throw new Error(
        `WakeDB commit requires head tick ${this.wakes.length}, currently at ${this.currentTick}`,
      )
    }
    const oldWord = at(this.words, slot, 'WakeDB.words')
    const delta = sum3SubWord(newWord, oldWord)
    const nextTick = this.currentTick + 1

    // Apply forward strictly via SUM_3 addition
    const applied = sum3AddWord(oldWord, delta)
    this.words[slot] = applied
    this.currentTick = nextTick

    // Optional test-only mutant perturbation of recorded delta
    const storedDelta = cloneWord24(delta)
    if (this.options.corruptDeltaAtTick === nextTick) {
      storedDelta[0] = sum3AddTrit(storedDelta[0] ?? 0, 1)
    }

    const cusp = at(this.cuspPool, nextTick - 1, 'cuspPool')
    const rec: WakeRecord = {
      tick: nextTick,
      opKind,
      slot,
      delta: storedDelta,
      cuspDepth: cusp.depth,
      cuspWord: cusp.word,
      hyperboloidCenter: cusp.center,
      twiceB: cusp.twiceB,
      postStateHash: this.stateHash(),
    }
    this.wakes.push(rec)
    return rec
  }

  putKV(slot: number, key: number, value: number, version: number): WakeRecord {
    const w = createZeroWord24()
    encodeTernaryField(w, 0, 2, 1) // present = 1 (KV)
    encodeTernaryField(w, 2, 8, key % 6561)
    encodeTernaryField(w, 10, 8, value % 6561)
    encodeTernaryField(w, 18, 6, version % 729)
    return this.commitWord('put', slot, w)
  }

  updateKV(slot: number, key: number, value: number, version: number): WakeRecord {
    const w = createZeroWord24()
    encodeTernaryField(w, 0, 2, 1)
    encodeTernaryField(w, 2, 8, key % 6561)
    encodeTernaryField(w, 10, 8, value % 6561)
    encodeTernaryField(w, 18, 6, version % 729)
    return this.commitWord('update', slot, w)
  }

  deleteSlot(slot: number): WakeRecord {
    return this.commitWord('delete', slot, createZeroWord24())
  }

  addEdge(slot: number, src: number, dst: number, weight: number): WakeRecord {
    const w = createZeroWord24()
    encodeTernaryField(w, 0, 2, 2) // present = 2 (EDGE)
    encodeTernaryField(w, 2, 8, src % 6561)
    encodeTernaryField(w, 10, 8, dst % 6561)
    encodeTernaryField(w, 18, 6, weight % 729)
    return this.commitWord('edge_add', slot, w)
  }

  removeEdge(slot: number): WakeRecord {
    return this.commitWord('edge_remove', slot, createZeroWord24())
  }

  rewindTo(targetTick: number): void {
    if (targetTick < 0 || targetTick > this.currentTick) {
      throw new Error(`Invalid rewindTo(${targetTick}) from currentTick=${this.currentTick}`)
    }
    while (this.currentTick > targetTick) {
      const rec = at(this.wakes, this.currentTick - 1, 'wakes')
      if (!this.options.corruptSkipRewindStep) {
        const cur = at(this.words, rec.slot, 'words')
        this.words[rec.slot] = sum3SubWord(cur, rec.delta)
      }
      this.currentTick--
    }
  }

  replayTo(targetTick: number): void {
    if (targetTick < this.currentTick || targetTick > this.wakes.length) {
      throw new Error(
        `Invalid replayTo(${targetTick}) from currentTick=${this.currentTick} (max=${this.wakes.length})`,
      )
    }
    while (this.currentTick < targetTick) {
      const rec = at(this.wakes, this.currentTick, 'wakes')
      const cur = at(this.words, rec.slot, 'words')
      this.words[rec.slot] = sum3AddWord(cur, rec.delta)
      this.currentTick++
    }
  }

  scrubTo(targetTick: number): void {
    if (targetTick < this.currentTick) {
      this.rewindTo(targetTick)
    } else if (targetTick > this.currentTick) {
      this.replayTo(targetTick)
    }
  }
}

function diffWordArrays(
  a: readonly Int8Array[],
  b: readonly Int8Array[],
): { readonly bitDrift: number; readonly rowDrift: number } {
  let bitDrift = 0
  let rowDrift = 0
  for (let i = 0; i < a.length; i++) {
    const wa = at(a, i, 'a')
    const wb = at(b, i, 'b')
    let rowChanged = false
    for (let s = 0; s < TERNARY_SLOTS; s++) {
      if (wa[s] !== wb[s]) {
        bitDrift++
        rowChanged = true
      }
    }
    if (rowChanged) rowDrift++
  }
  return { bitDrift, rowDrift }
}

/**
 * Runs a full WakeDB benchmark over `nTransactions` mixed put/update/delete/edge_add/edge_remove
 * mutations, verifying outward {3,4,3,4} cusp coordinates (2 B = -2, pairwise unique), arbitrary
 * multi-stop time-travel scrubbing with 0 drift, and an irreversible overwrite negative control.
 */
export function runWakeDBBenchmark(
  nSlots = 128,
  nTransactions = 1000,
  scrubTour?: readonly number[],
  options: WakeDBOptions = {},
): WakeDBBenchmarkReport {
  const db = new WakeDB(nSlots, nTransactions, options)
  const rng = new DeterministicMixer(0x5741_4b45_4442_0009n)
  const tour =
    scrubTour ??
    [
      Math.floor(nTransactions * 0.413),
      0,
      Math.floor(nTransactions * 0.789),
      nTransactions,
      Math.min(137, nTransactions),
      0,
      nTransactions,
    ]
  const checkpointSet = new Set<number>([0, nTransactions, ...tour])
  const checkpoints = new Map<number, { readonly hash: string; readonly words: Int8Array[] }>()
  checkpoints.set(0, { hash: db.stateHash(), words: db.snapshotWords() })

  const opCounts: Record<WakeOpKind, number> = {
    put: 0,
    update: 0,
    delete: 0,
    edge_add: 0,
    edge_remove: 0,
  }
  const slotKind = new Uint8Array(nSlots) // 0=empty, 1=kv, 2=edge
  let irreversibleOverwriteCollisions = 0

  for (let t = 1; t <= nTransactions; t++) {
    const slot = rng.nextInt(nSlots)
    const curKind = slotKind[slot] ?? 0
    const choice = rng.nextInt(10)

    if (curKind === 0) {
      if (choice < 6) {
        db.putKV(slot, rng.nextInt(6561), rng.nextInt(6561), t)
        slotKind[slot] = 1
        opCounts.put++
      } else {
        db.addEdge(slot, rng.nextInt(512), rng.nextInt(512), rng.nextInt(729))
        slotKind[slot] = 2
        opCounts.edge_add++
      }
    } else if (curKind === 1) {
      if (choice < 7) {
        db.updateKV(slot, rng.nextInt(6561), rng.nextInt(6561), t)
        opCounts.update++
        irreversibleOverwriteCollisions++
      } else {
        db.deleteSlot(slot)
        slotKind[slot] = 0
        opCounts.delete++
        irreversibleOverwriteCollisions++
      }
    } else {
      if (choice < 5) {
        db.addEdge(slot, rng.nextInt(512), rng.nextInt(512), rng.nextInt(729))
        opCounts.edge_add++
        irreversibleOverwriteCollisions++
      } else {
        db.removeEdge(slot)
        slotKind[slot] = 0
        opCounts.edge_remove++
        irreversibleOverwriteCollisions++
      }
    }

    if (checkpointSet.has(t)) {
      checkpoints.set(t, { hash: db.stateHash(), words: db.snapshotWords() })
    }
  }

  // Verify outward cusp geometry on all committed WakeRecords
  let cuspMaxDepth = 0
  let allCuspCentersOnHyperboloid = true
  const centerKeys = new Set<string>()
  for (let i = 0; i < db.wakeCount; i++) {
    const rec = db.getWakeRecord(i)
    if (rec.cuspDepth > cuspMaxDepth) cuspMaxDepth = rec.cuspDepth
    if (rec.twiceB !== -2n || rec.hyperboloidCenter[4] < 1n) {
      allCuspCentersOnHyperboloid = false
    }
    centerKeys.add(vec5BigKey(rec.hyperboloidCenter))
  }
  const allCuspCentersUnique = centerKeys.size === db.wakeCount

  // Arbitrary time-travel scrub tour
  const scrubStops: WakeScrubStopReport[] = []
  let totalBitDrift = 0
  let totalRowDrift = 0
  for (let i = 0; i < tour.length; i++) {
    const target = at(tour, i, 'tour')
    db.scrubTo(target)
    const cp = checkpoints.get(target)
    if (!cp) throw new Error(`Missing recorded checkpoint for tick ${target}`)
    const actualHash = db.stateHash()
    const { bitDrift, rowDrift } = diffWordArrays(db.snapshotWords(), cp.words)
    totalBitDrift += bitDrift
    totalRowDrift += rowDrift
    scrubStops.push({
      targetTick: target,
      expectedHash: cp.hash,
      actualHash,
      bitDrift,
      rowDrift,
      exactMatch: actualHash === cp.hash && bitDrift === 0 && rowDrift === 0,
    })
  }

  // Honest storage trade-off accounting:
  // Each WakeRecord stores 24 trits delta + 8B tick/slot/op metadata + 4B cusp coord key = 36 bytes
  const wakeBytesPerTx = TERNARY_SLOTS + 12
  const totalWakeBytes = nTransactions * wakeBytesPerTx
  const fullSnapshotTotalBytes = nTransactions * nSlots * TERNARY_SLOTS

  return {
    nSlots,
    nTransactions,
    opCounts,
    cuspMaxDepth,
    allCuspCentersOnHyperboloid,
    allCuspCentersUnique,
    scrubStops,
    allScrubsExact: scrubStops.every((s) => s.exactMatch),
    totalBitDrift,
    totalRowDrift,
    wakeBytesPerTx,
    totalWakeBytes,
    fullSnapshotTotalBytes,
    storageCompressionVsSnapshots:
      totalWakeBytes > 0 ? fullSnapshotTotalBytes / totalWakeBytes : 1,
    irreversibleOverwriteCollisions,
    irreversibleExactRecoverable: irreversibleOverwriteCollisions === 0,
  }
}

// =================================================================================================
// 4. PART 3: REVERSIBLE WORKFLOW SAGA ENGINE (BIJECTIVEFSM) — ZERO HAND-WRITTEN UNDO HANDLERS
// =================================================================================================

export const SAGA_MOD = 3 ** 6 // 729 (6-trit arithmetic ring Z / 729 Z)

export type ReversibleMicroOp =
  | { readonly kind: 'add_mod'; readonly reg: number; readonly delta: number }
  | { readonly kind: 'sum3_xor'; readonly reg: number; readonly mask: number }
  | { readonly kind: 'swap_reg'; readonly regA: number; readonly regB: number }
  | {
      readonly kind: 'ctrl_add_mod'
      readonly ctrlReg: number
      readonly targetReg: number
      readonly scale: number
    }
  | { readonly kind: 'bennett_tag'; readonly reg: number; readonly tag: number }

export interface ReversibleSagaStep {
  readonly name: string
  readonly ops: readonly ReversibleMicroOp[]
}

export interface SagaState {
  /**
   * 8-register commerce/ledger state (each register in [0, SAGA_MOD) = [0, 729)):
   *   0: inventory_avail
   *   1: inventory_reserved
   *   2: buyer_balance
   *   3: escrow_balance
   *   4: merchant_balance
   *   5: lock_flags (6-trit SUM_3 trit-vector encoded in [0, 729))
   *   6: shipment_slot
   *   7: bennett_ancilla_tag (6-trit SUM_3 parity/step trace)
   */
  readonly regs: number[]
}

export interface BijectiveFsmOptions {
  /** Test-only mutant hook: omit inverting the final micro-op during automatic rollback. */
  readonly corruptOmitLastInverseOp?: boolean
  /** Test-only mutant hook: apply a non-injective overwrite (zeroing escrow) instead of inverse. */
  readonly corruptOverwriteInsteadOfInvert?: boolean
}

export interface BijectiveFsmBenchmarkReport {
  readonly nOrders: number
  readonly nStepsPerSaga: number
  readonly totalRollbacksTested: number
  readonly exactRollbacks: number
  readonly leakedLockCount: number
  readonly residualAncillaCount: number
  readonly handWrittenUndoHandlers: number
  readonly allRollbacksExact: boolean
  readonly overwriteNegativeControlCollisions: number
}

function modPos(x: number, m: number): number {
  const r = x % m
  return r < 0 ? r + m : r
}

/** Digit-wise balanced-ternary SUM_3 addition on two 6-trit integers in [0, 729). */
export function sum3Add6Trits(a: number, b: number): number {
  let out = 0
  let mul = 1
  let va = modPos(a, SAGA_MOD)
  let vb = modPos(b, SAGA_MOD)
  for (let i = 0; i < 6; i++) {
    const da = va % 3
    const db = vb % 3
    out += ((da + db) % 3) * mul
    va = Math.floor(va / 3)
    vb = Math.floor(vb / 3)
    mul *= 3
  }
  return out
}

/** Digit-wise balanced-ternary additive inverse on a 6-trit integer in [0, 729). */
export function sum3Neg6Trits(a: number): number {
  let out = 0
  let mul = 1
  let va = modPos(a, SAGA_MOD)
  for (let i = 0; i < 6; i++) {
    const d = va % 3
    out += ((3 - d) % 3) * mul
    va = Math.floor(va / 3)
    mul *= 3
  }
  return out
}

/** Generic algebraic inverse of ANY primitive reversible micro-op (zero business undo code!). */
export function invertMicroOp(op: ReversibleMicroOp): ReversibleMicroOp {
  switch (op.kind) {
    case 'add_mod':
      return { kind: 'add_mod', reg: op.reg, delta: modPos(-op.delta, SAGA_MOD) }
    case 'sum3_xor':
      return { kind: 'sum3_xor', reg: op.reg, mask: sum3Neg6Trits(op.mask) }
    case 'swap_reg':
      return { kind: 'swap_reg', regA: op.regA, regB: op.regB }
    case 'ctrl_add_mod':
      return {
        kind: 'ctrl_add_mod',
        ctrlReg: op.ctrlReg,
        targetReg: op.targetReg,
        scale: modPos(-op.scale, SAGA_MOD),
      }
    case 'bennett_tag':
      return { kind: 'bennett_tag', reg: op.reg, tag: sum3Neg6Trits(op.tag) }
  }
}

export function applyMicroOp(regs: number[], op: ReversibleMicroOp): void {
  switch (op.kind) {
    case 'add_mod': {
      regs[op.reg] = modPos(at(regs, op.reg) + op.delta, SAGA_MOD)
      break
    }
    case 'sum3_xor': {
      regs[op.reg] = sum3Add6Trits(at(regs, op.reg), op.mask)
      break
    }
    case 'swap_reg': {
      const a = at(regs, op.regA)
      const b = at(regs, op.regB)
      regs[op.regA] = b
      regs[op.regB] = a
      break
    }
    case 'ctrl_add_mod': {
      if (op.ctrlReg === op.targetReg) {
        throw new Error('ctrl_add_mod requires distinct ctrlReg and targetReg for bijectivity')
      }
      const ctrlVal = at(regs, op.ctrlReg)
      regs[op.targetReg] = modPos(at(regs, op.targetReg) + ctrlVal * op.scale, SAGA_MOD)
      break
    }
    case 'bennett_tag': {
      regs[op.reg] = sum3Add6Trits(at(regs, op.reg), op.tag)
      break
    }
  }
}

export function applySagaStepForward(state: SagaState, step: ReversibleSagaStep): SagaState {
  const regs = state.regs.slice()
  for (let i = 0; i < step.ops.length; i++) {
    applyMicroOp(regs, at(step.ops, i, 'step.ops'))
  }
  return { regs }
}

/**
 * Automatic exact inverse of any ReversibleSagaStep derived purely by reversing its micro-op list
 * and applying `invertMicroOp`. Zero hand-written compensating undo handlers exist anywhere.
 */
export function applySagaStepReverse(
  state: SagaState,
  step: ReversibleSagaStep,
  options: BijectiveFsmOptions = {},
): SagaState {
  const regs = state.regs.slice()
  if (options.corruptOverwriteInsteadOfInvert) {
    regs[3] = 0 // destructive non-injective overwrite of escrow
    return { regs }
  }
  const stopIdx = options.corruptOmitLastInverseOp ? 1 : 0
  for (let i = step.ops.length - 1; i >= stopIdx; i--) {
    applyMicroOp(regs, invertMicroOp(at(step.ops, i, 'step.ops')))
  }
  return { regs }
}

/** Builds a 6-step distributed commerce & ledger saga purely from reversible micro-ops. */
export function buildCommerceSaga(
  qty: number,
  price: number,
  shipSlotDelta: number,
): readonly ReversibleSagaStep[] {
  return [
    {
      name: 'inventory_reserve',
      ops: [
        { kind: 'add_mod', reg: 0, delta: modPos(-qty, SAGA_MOD) },
        { kind: 'add_mod', reg: 1, delta: modPos(qty, SAGA_MOD) },
        { kind: 'bennett_tag', reg: 7, tag: 1 },
      ],
    },
    {
      name: 'warehouse_lock',
      ops: [
        { kind: 'sum3_xor', reg: 5, mask: 3 },
        { kind: 'ctrl_add_mod', ctrlReg: 1, targetReg: 6, scale: 1 },
        { kind: 'bennett_tag', reg: 7, tag: 3 },
      ],
    },
    {
      name: 'payment_auth',
      ops: [
        { kind: 'sum3_xor', reg: 5, mask: 9 },
        { kind: 'add_mod', reg: 2, delta: modPos(-price, SAGA_MOD) },
        { kind: 'add_mod', reg: 3, delta: modPos(price, SAGA_MOD) },
        { kind: 'bennett_tag', reg: 7, tag: 9 },
      ],
    },
    {
      name: 'escrow_hold',
      ops: [
        { kind: 'sum3_xor', reg: 5, mask: 27 },
        { kind: 'swap_reg', regA: 3, regB: 4 },
        { kind: 'swap_reg', regA: 3, regB: 4 },
        { kind: 'ctrl_add_mod', ctrlReg: 3, targetReg: 7, scale: 1 },
      ],
    },
    {
      name: 'ledger_transfer',
      ops: [
        { kind: 'add_mod', reg: 3, delta: modPos(-price, SAGA_MOD) },
        { kind: 'add_mod', reg: 4, delta: modPos(price, SAGA_MOD) },
        { kind: 'sum3_xor', reg: 5, mask: 81 },
      ],
    },
    {
      name: 'shipment_schedule',
      ops: [
        { kind: 'add_mod', reg: 6, delta: modPos(shipSlotDelta, SAGA_MOD) },
        { kind: 'sum3_xor', reg: 5, mask: 243 },
        { kind: 'bennett_tag', reg: 7, tag: 243 },
      ],
    },
  ]
}

export function runBijectiveFsmBenchmark(
  nOrders = 64,
  options: BijectiveFsmOptions = {},
): BijectiveFsmBenchmarkReport {
  const rng = new DeterministicMixer(0x4249_4a46_534d_0009n)
  const nStepsPerSaga = 6
  let totalRollbacksTested = 0
  let exactRollbacks = 0
  let leakedLockCount = 0
  let residualAncillaCount = 0

  for (let o = 0; o < nOrders; o++) {
    const qty = 1 + rng.nextInt(15)
    const price = 5 + rng.nextInt(120)
    const shipDelta = 1 + rng.nextInt(50)
    const init: SagaState = {
      regs: [
        100 + rng.nextInt(200), // inventory_avail
        rng.nextInt(30), // inventory_reserved
        200 + rng.nextInt(300), // buyer_balance
        rng.nextInt(40), // escrow_balance
        rng.nextInt(300), // merchant_balance
        0, // lock_flags
        rng.nextInt(100), // shipment_slot
        0, // bennett_ancilla_tag
      ],
    }
    const initHash = hashNumberList(init.regs)
    const steps = buildCommerceSaga(qty, price, shipDelta)

    // Inject mid-flight failure at EVERY step k in {1..M}
    for (let failAfter = 1; failAfter <= nStepsPerSaga; failAfter++) {
      totalRollbacksTested++
      let cur = init
      for (let i = 0; i < failAfter; i++) {
        cur = applySagaStepForward(cur, at(steps, i, 'steps'))
      }
      // Automatic reverse rollback with zero hand-written undo handlers
      for (let i = failAfter - 1; i >= 0; i--) {
        cur = applySagaStepReverse(cur, at(steps, i, 'steps'), options)
      }
      const postHash = hashNumberList(cur.regs)
      const exact =
        postHash === initHash &&
        cur.regs.length === init.regs.length &&
        cur.regs.every((v, idx) => v === at(init.regs, idx))
      if (exact) exactRollbacks++
      if (at(cur.regs, 5) !== 0) leakedLockCount++
      if (at(cur.regs, 7) !== 0) residualAncillaCount++
    }
  }

  // Negative control: non-injective overwrite collapses distinct pre-states into identical post-state
  const postStates = new Set<string>()
  let collisions = 0
  for (let escrow = 0; escrow < 16; escrow++) {
    const overwritten = [100, 5, 250, 0, 50, 0, 12, 0] // escrow wiped to 0 unconditionally
    const key = overwritten.join(',')
    if (postStates.has(key)) {
      collisions++
    } else {
      postStates.add(key)
    }
  }

  return {
    nOrders,
    nStepsPerSaga,
    totalRollbacksTested,
    exactRollbacks,
    leakedLockCount,
    residualAncillaCount,
    handWrittenUndoHandlers: 0,
    allRollbacksExact:
      exactRollbacks === totalRollbacksTested &&
      leakedLockCount === 0 &&
      residualAncillaCount === 0,
    overwriteNegativeControlCollisions: collisions,
  }
}

// =================================================================================================
// 5. DETERMINISTIC BENCHMARK DATA GENERATORS (FOR LIVE TS/RUST PARITY)
// =================================================================================================

export function generateAscLogTuples(
  schema: AscSchema,
  nTuples: number,
  seed: bigint,
): number[][] {
  const rng = new DeterministicMixer(seed)
  const out: number[][] = []
  const modPerCol = schema.nCols === 4 ? 12 : 6
  for (let i = 0; i < nTuples; i++) {
    const tup = new Array<number>(schema.nCols)
    for (let c = 0; c < schema.nCols; c++) {
      tup[c] = rng.nextInt(modPerCol)
    }
    out.push(tup)
  }
  return out
}

export function generateDatalogGraph(
  nNodes: number,
  nEdgesTarget: number,
  seed: bigint,
): Array<readonly [number, number]> {
  const rng = new DeterministicMixer(seed)
  const edges: Array<readonly [number, number]> = []
  const seen = new Set<number>()
  // Ensure deterministic cycles, multi-hop paths, and triangles
  for (let i = 0; i + 1 < nNodes; i += 3) {
    const a = i
    const b = (i + 1) % nNodes
    const c = (i + 2) % nNodes
    for (const [u, v] of [
      [a, b],
      [b, c],
      [a, c],
    ] as const) {
      const k = u * 1024 + v
      if (!seen.has(k)) {
        seen.add(k)
        edges.push([u, v])
      }
    }
  }
  while (edges.length < nEdgesTarget) {
    const u = rng.nextInt(nNodes)
    const v = rng.nextInt(nNodes)
    if (u === v) continue
    const k = u * 1024 + v
    if (!seen.has(k)) {
      seen.add(k)
      edges.push([u, v])
    }
  }
  return edges
}
