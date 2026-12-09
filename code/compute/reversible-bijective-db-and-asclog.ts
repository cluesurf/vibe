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
  readonly spernerIndexesBTree: number
  readonly spernerViewsExactMatch: number
  readonly spernerExactQueryParity: boolean
  readonly ascLogTupleBytes: number
  readonly ascLogPacked48BitBytes: number
  readonly compactColBytes: number
  readonly compactPrimaryBytes: number
  readonly btreeTotalIndexEntryBytes: number
  readonly spernerTotalLogicalBytes: number
  readonly spernerCompactTotalBytes: number
  readonly memoryAmplificationRatio: number
  readonly spernerByteAmplification: number
  readonly spernerCompactByteAmplification: number
  readonly spernerCompactVsPacked48Amplification: number
  readonly ascLogQueryTotalMatches: number
  readonly btreeQueryTotalMatches: number
  readonly spernerQueryTotalMatches: number
  readonly exactQueryParity: boolean
  readonly resortsPerformed: number
  readonly hyperbolicRoundTripHopsPerView: number
}

/**
 * Constructive Greene-Kleitman symmetric chain decomposition of 2^{[nCols]} yielding exact
 * C(nCols, floor(nCols / 2)) prefix-shared composite B-tree column orders covering every
 * nonempty proper column subset (6 chains for n = 4, 20 chains for n = 6).
 */
export function greeneKleitmanChains(nCols: number): number[][] {
  const chains: number[][] = []
  const totalMasks = 1 << nCols
  for (let mask = 0; mask < totalMasks; mask++) {
    const baseCols: number[] = []
    const zeroStack: number[] = []
    let hasUnmatchedOne = false
    for (let i = 0; i < nCols; i++) {
      if (((mask >> i) & 1) === 1) {
        baseCols.push(i)
        if (zeroStack.length === 0) {
          hasUnmatchedOne = true
        } else {
          zeroStack.pop()
        }
      } else {
        zeroStack.push(i)
      }
    }
    if (hasUnmatchedOne) continue
    let cols: number[]
    if (baseCols.length === 0) {
      cols = zeroStack.slice(0, Math.max(0, zeroStack.length - 1))
    } else {
      cols = [...baseCols, ...zeroStack]
    }
    if (cols.length > 0) chains.push(cols)
  }
  return chains
}

/**
 * Packed 24-trit signed ternary relational table supporting zero-index 1-wave masked .cmp. sweeps
 * over all 2^n - 2 nonempty proper column subsets.
 */
export class AscLogTable {
  readonly schema: AscSchema
  readonly words: Int8Array[] = []
  private readonly dedupKeys = new Set<string>()
  sweepsExecuted = 0
  wordsScanned = 0

  constructor(schema: AscSchema) {
    this.schema = schema
  }

  get size(): number {
    return this.words.length
  }

  clear(): void {
    this.words.length = 0
    this.dedupKeys.clear()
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
    this.sweepsExecuted++
    const hits: number[] = []
    const wLen = this.words.length
    this.wordsScanned += wLen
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
   * Materializes BOTH the naive 2^n - 2 per-subset index baseline AND the Sperner/Dilworth-minimal
   * C(n, floor(n/2)) prefix-shared composite B-tree cover (6 for n = 4, 20 for n = 6), auditing
   * 100% query parity and logical + compact binary storage amplification against zero-index AscLog.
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

    // 1. Naive 2^n - 2 secondary key indexes (no prefix sharing)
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
        totalIndexKeyBytes += keyColsCount * this.schema.tritsPerCol + 4
      }
      secondaryIndexes.set(mask, idxMap)
    }

    // 2. Sperner/Dilworth-minimal prefix-shared composite B-tree cover (sorted composite entries + binary-search range scan)
    const compactColBytes = this.schema.tritsPerCol > 4 ? 2 : 1
    const spernerChains = greeneKleitmanChains(nCols)
    const spernerSortedTrees: Array<{
      readonly cols: readonly number[]
      readonly entries: readonly { readonly key: readonly number[]; readonly row: number }[]
    }> = []
    const maskToSperner = new Map<number, { readonly chainIdx: number; readonly prefixLen: number }>()
    let spernerSecondaryLogicalBytes = 0
    let spernerSecondaryCompactBytes = 0

    for (let chainIdx = 0; chainIdx < spernerChains.length; chainIdx++) {
      const cols = at(spernerChains, chainIdx, 'spernerChains')
      const entries: Array<{ readonly key: readonly number[]; readonly row: number }> = []
      for (let r = 0; r < nTuples; r++) {
        const tup = at(decoded, r, 'decoded')
        const key = cols.map((c) => at(tup, c, 'tup'))
        entries.push({ key, row: r })
        spernerSecondaryLogicalBytes += cols.length * this.schema.tritsPerCol + 4
        spernerSecondaryCompactBytes += cols.length * compactColBytes + 4
      }
      entries.sort((a, b) => {
        for (let k = 0; k < cols.length; k++) {
          const diff = at(a.key, k) - at(b.key, k)
          if (diff !== 0) return diff
        }
        return a.row - b.row
      })
      spernerSortedTrees.push({ cols, entries })
      let prefixMask = 0
      for (let p = 0; p < cols.length; p++) {
        prefixMask |= 1 << at(cols, p)
        if (!maskToSperner.has(prefixMask)) {
          maskToSperner.set(prefixMask, { chainIdx, prefixLen: p + 1 })
        }
      }
    }

    let viewsTested = 0
    let viewsExactMatch = 0
    let spernerViewsExactMatch = 0
    let ascLogQueryTotalMatches = 0
    let btreeQueryTotalMatches = 0
    let spernerQueryTotalMatches = 0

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

      // Left-prefix binary search range scan on the covering Sperner composite B-tree
      const spPlan = maskToSperner.get(mask)
      if (!spPlan) throw new Error(`Mask ${mask} missing from Greene-Kleitman Sperner cover`)
      const spTree = at(spernerSortedTrees, spPlan.chainIdx, 'spernerSortedTrees')
      const prefixVals: number[] = []
      for (let p = 0; p < spPlan.prefixLen; p++) {
        prefixVals.push(at(probe, at(spTree.cols, p), 'probe'))
      }
      const cmpPrefix = (entryKey: readonly number[]): number => {
        for (let p = 0; p < spPlan.prefixLen; p++) {
          const diff = at(entryKey, p) - at(prefixVals, p)
          if (diff !== 0) return diff
        }
        return 0
      }
      let lo = 0
      let hi = spTree.entries.length
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (cmpPrefix(at(spTree.entries, mid).key) < 0) lo = mid + 1
        else hi = mid
      }
      const spHits: number[] = []
      for (let pos = lo; pos < spTree.entries.length; pos++) {
        const ent = at(spTree.entries, pos)
        if (cmpPrefix(ent.key) !== 0) break
        spHits.push(ent.row)
      }
      spHits.sort((a, b) => a - b)

      ascLogQueryTotalMatches += ascHits.length
      btreeQueryTotalMatches += refHits.length
      spernerQueryTotalMatches += spHits.length

      if (
        ascHits.length === refHits.length &&
        ascHits.every((v, idx) => v === at(refHits, idx, 'refHits'))
      ) {
        viewsExactMatch++
      }
      if (
        ascHits.length === spHits.length &&
        ascHits.every((v, idx) => v === at(spHits, idx, 'spHits'))
      ) {
        spernerViewsExactMatch++
      }
    }

    const ascLogTupleBytes = nTuples * TERNARY_SLOTS
    const ascLogPacked48BitBytes = nTuples * 6
    const compactPrimaryBytes = nTuples * nCols * compactColBytes
    const btreeTotalIndexEntryBytes = ascLogTupleBytes + totalIndexKeyBytes
    const spernerTotalLogicalBytes = ascLogTupleBytes + spernerSecondaryLogicalBytes
    const spernerCompactTotalBytes = compactPrimaryBytes + spernerSecondaryCompactBytes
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
      spernerIndexesBTree: spernerSortedTrees.length,
      spernerViewsExactMatch,
      spernerExactQueryParity:
        viewsTested === expectedViews && spernerViewsExactMatch === expectedViews,
      ascLogTupleBytes,
      ascLogPacked48BitBytes,
      compactColBytes,
      compactPrimaryBytes,
      btreeTotalIndexEntryBytes,
      spernerTotalLogicalBytes,
      spernerCompactTotalBytes,
      memoryAmplificationRatio:
        ascLogTupleBytes > 0 ? btreeTotalIndexEntryBytes / ascLogTupleBytes : 1,
      spernerByteAmplification:
        ascLogTupleBytes > 0 ? spernerTotalLogicalBytes / ascLogTupleBytes : 1,
      spernerCompactByteAmplification:
        compactPrimaryBytes > 0 ? spernerCompactTotalBytes / compactPrimaryBytes : 1,
      spernerCompactVsPacked48Amplification:
        ascLogPacked48BitBytes > 0 ? spernerCompactTotalBytes / ascLogPacked48BitBytes : 1,
      ascLogQueryTotalMatches,
      btreeQueryTotalMatches,
      spernerQueryTotalMatches,
      exactQueryParity:
        viewsTested === expectedViews &&
        viewsExactMatch === expectedViews &&
        spernerViewsExactMatch === expectedViews,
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
  readonly asclogDatalogSweepsExecuted: number
  readonly asclogDatalogWordsScanned: number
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
 * strictly by executing masked `.cmp.` sweeps over 24-trit `AscLogTable` tuples (zero bypass
 * adjacency maps), cross-checked 100% against an independent naive full-relation reference evaluator.
 */
export function runAscLogDatalogBenchmark(
  nNodes: number,
  edges: readonly (readonly [number, number])[],
  options?: DatalogEvalOptions,
): DatalogBenchmarkResult {
  if (nNodes > SCHEMA_4COL.maxColValue) {
    throw new Error(`nNodes=${nNodes} exceeds 6-trit capacity ${SCHEMA_4COL.maxColValue}`)
  }

  // 1. Store EDB edges exclusively in a live 4-col 24-trit AscLogTable: (REL_EDGE, u, v, 0)
  const edgeTable = new AscLogTable(SCHEMA_4COL)
  const reachTable = new AscLogTable(SCHEMA_4COL)
  const triTable = new AscLogTable(SCHEMA_4COL)
  const cleanEdges: Array<readonly [number, number]> = []
  const edgeSet = new Set<number>()
  for (let i = 0; i < edges.length; i++) {
    const [u, v] = at(edges, i, 'edges')
    const key = u * 1024 + v
    if (edgeSet.has(key)) continue
    edgeSet.add(key)
    cleanEdges.push([u, v])
    edgeTable.insertTuple([REL_EDGE, u, v, 0])
  }

  // 2. Semi-naive transitive closure driven strictly by AscLogTable.maskedCmpSweep on edgeTable
  const reachSet = new Set<number>()
  let deltaReach: Array<readonly [number, number]> = []

  // Base rule: reach(x, y) :- edge(x, y) via masked .cmp. sweep
  const edgeRows = edgeTable.maskedCmpSweep({
    ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
    values: [REL_EDGE, 0, 0, 0],
  })
  for (let i = 0; i < edgeRows.length; i++) {
    const tup = edgeTable.decodeTuple(at(edgeTable.words, at(edgeRows, i), 'edgeWord'))
    const u = at(tup, 1)
    const v = at(tup, 2)
    const key = u * 1024 + v
    if (!reachSet.has(key)) {
      reachSet.add(key)
      reachTable.insertTuple([REL_REACH, u, v, 1])
      deltaReach.push([u, v])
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
    const byY = new Map<number, number[]>()
    for (let i = 0; i < deltaReach.length; i++) {
      const [x, y] = at(deltaReach, i, 'deltaReach')
      const bucket = byY.get(y)
      if (bucket === undefined) byY.set(y, [x])
      else bucket.push(x)
    }
    const nextDelta: Array<readonly [number, number]> = []
    for (const [y, xs] of byY.entries()) {
      // Live masked .cmp. sweep over packed 24-trit Word24 edge tuples
      const matchRows = edgeTable.maskedCmpSweep({
        ops: [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC],
        values: [REL_EDGE, y, 0, 0],
      })
      for (let m = 0; m < matchRows.length; m++) {
        const tup = edgeTable.decodeTuple(at(edgeTable.words, at(matchRows, m), 'edgeMatch'))
        const z = at(tup, 2)
        for (let xi = 0; xi < xs.length; xi++) {
          const x = at(xs, xi, 'xs')
          const key = x * 1024 + z
          if (!reachSet.has(key)) {
            reachSet.add(key)
            reachTable.insertTuple([REL_REACH, x, z, (semiNaiveRounds + 1) % 729])
            nextDelta.push([x, z])
          }
        }
      }
    }
    deltaReach = nextDelta
  }

  // Check fixed-point idempotence strictly via AscLog masked .cmp. sweeps
  let extraAdded = 0
  const reachByY = new Map<number, number[]>()
  const allReachRows = reachTable.maskedCmpSweep({
    ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
    values: [REL_REACH, 0, 0, 0],
  })
  for (let i = 0; i < allReachRows.length; i++) {
    const tup = reachTable.decodeTuple(at(reachTable.words, at(allReachRows, i), 'reachWord'))
    const x = at(tup, 1)
    const y = at(tup, 2)
    const bucket = reachByY.get(y)
    if (bucket === undefined) reachByY.set(y, [x])
    else bucket.push(x)
  }
  for (const [y, xs] of reachByY.entries()) {
    const matchRows = edgeTable.maskedCmpSweep({
      ops: [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC],
      values: [REL_EDGE, y, 0, 0],
    })
    for (let m = 0; m < matchRows.length; m++) {
      const z = at(edgeTable.decodeTuple(at(edgeTable.words, at(matchRows, m))), 2)
      for (let xi = 0; xi < xs.length; xi++) {
        if (!reachSet.has(at(xs, xi) * 1024 + z)) extraAdded++
      }
    }
  }
  const fixpointIdempotent = extraAdded === 0

  // 3-way triangle join executed strictly via masked .cmp. sweeps over edgeTable
  const triKeysSemiNaive: number[] = []
  const triSet = new Set<number>()
  const edgesByB = new Map<number, number[]>()
  const allEdgeRows = edgeTable.maskedCmpSweep({
    ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
    values: [REL_EDGE, 0, 0, 0],
  })
  for (let i = 0; i < allEdgeRows.length; i++) {
    const tup = edgeTable.decodeTuple(at(edgeTable.words, at(allEdgeRows, i)))
    const a = at(tup, 1)
    const b = at(tup, 2)
    const bucket = edgesByB.get(b)
    if (bucket === undefined) edgesByB.set(b, [a])
    else bucket.push(a)
  }
  for (const [b, aList] of edgesByB.entries()) {
    const bcRows = edgeTable.maskedCmpSweep({
      ops: [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC],
      values: [REL_EDGE, b, 0, 0],
    })
    for (let j = 0; j < bcRows.length; j++) {
      const c = at(edgeTable.decodeTuple(at(edgeTable.words, at(bcRows, j))), 2)
      for (let ai = 0; ai < aList.length; ai++) {
        const a = at(aList, ai)
        const acRows = edgeTable.maskedCmpSweep({
          ops: [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC],
          values: [REL_EDGE, a, c, 0],
        })
        if (acRows.length > 0) {
          const tk = (a * 1024 + b) * 1024 + c
          if (!triSet.has(tk)) {
            triSet.add(tk)
            triKeysSemiNaive.push(tk)
            triTable.insertTuple([REL_TRI, a, b, c])
          }
        }
      }
    }
  }
  triKeysSemiNaive.sort((a, b) => a - b)

  const asclogDatalogSweepsExecuted = edgeTable.sweepsExecuted + reachTable.sweepsExecuted
  const asclogDatalogWordsScanned = edgeTable.wordsScanned + reachTable.wordsScanned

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
    asclogDatalogSweepsExecuted,
    asclogDatalogWordsScanned,
    reachHashSemiNaive,
    reachHashNaiveRef,
    triangleHashSemiNaive,
    triangleHashNaiveRef,
    exactDatalogParity:
      reachHashSemiNaive === reachHashNaiveRef &&
      triangleHashSemiNaive === triangleHashNaiveRef &&
      reachSortedSemi.length === reachSortedNaive.length &&
      triKeysSemiNaive.length === triKeysNaive.length &&
      fixpointIdempotent &&
      asclogDatalogSweepsExecuted > 0,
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
  readonly asclogSweepsExecuted: number
  readonly congruenceViolations: number
  readonly denotationSoundnessViolations: number
  readonly rebuildFixpointIdempotent: boolean
  readonly targetEquivalencesProven: number
  readonly targetEquivalencesTotal: number
}

/**
 * AscLog-backed e-graph whose e-node relation lives EXCLUSIVELY as 4-col 24-trit `Word24` tuples
 * `(op, arg0, arg1, eclass)` inside `AscLogTable` (zero shadow `nodes[]` copy), driven by
 * `maskedCmpSweep` for both `rebuild()` and `saturate()`.
 */
export class AscEGraph {
  private readonly parent: number[] = []
  private readonly denotation: number[] = []
  private readonly table = new AscLogTable(SCHEMA_4COL)

  get asclogSweepsExecuted(): number {
    return this.table.sweepsExecuted
  }

  private makeClass(denotValue: number): number {
    const id = this.parent.length
    if (id >= SCHEMA_4COL.maxColValue) {
      throw new Error(`AscEGraph 6-trit e-class capacity (${SCHEMA_4COL.maxColValue}) exceeded`)
    }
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
    this.table.insertRawTupleUnchecked([EOP.CONST, val, 0, ec])
    return ec
  }

  addVar(varIdx: number, oracleVal: number): number {
    const ec = this.makeClass(oracleVal)
    this.table.insertRawTupleUnchecked([EOP.VAR, varIdx, 0, ec])
    return ec
  }

  addOp(op: typeof EOP.ADD | typeof EOP.MUL, a: number, b: number): number {
    const va = at(this.denotation, this.find(a), 'denotA')
    const vb = at(this.denotation, this.find(b), 'denotB')
    const v = op === EOP.ADD ? va + vb : va * vb
    const ec = this.makeClass(v)
    this.table.insertRawTupleUnchecked([op, a, b, ec])
    return ec
  }

  private decodeRow(rowIdx: number): ENodeTuple {
    const tup = this.table.decodeTuple(at(this.table.words, rowIdx, 'egraph.table.words'))
    return {
      op: at(tup, 0) as EOpCode,
      arg0: at(tup, 1),
      arg1: at(tup, 2),
      eclass: at(tup, 3),
    }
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

      // Sweep every packed Word24 e-node directly from AscLogTable
      const allRows = this.table.maskedCmpSweep({
        ops: [CMP_OP.DC, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
        values: [0, 0, 0, 0],
      })
      const decoded = allRows.map((r) => this.decodeRow(r))

      for (let i = 0; i < decoded.length; i++) {
        const n = at(decoded, i, 'decoded')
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
        const finalClass = this.find(cClass)
        const fullKey = `${k}=>${finalClass}`
        if (!seenFull.has(fullKey)) {
          seenFull.add(fullKey)
          deduped.push({ op: cn.op, arg0: cn.arg0, arg1: cn.arg1, eclass: finalClass })
        }
      }
      this.table.clear()
      for (let i = 0; i < deduped.length; i++) {
        const d = at(deduped, i, 'deduped')
        this.table.insertRawTupleUnchecked([d.op, d.arg0, d.arg1, d.eclass])
      }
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
      const pendingSwaps: ENodeTuple[] = []

      // Query ADD e-nodes strictly via AscLog masked .cmp. sweep (col 0 == EOP.ADD)
      const addRows = this.table.maskedCmpSweep({
        ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
        values: [EOP.ADD, 0, 0, 0],
      })
      const addNodes = addRows.map((r) => this.decodeRow(r))
      for (let i = 0; i < addNodes.length; i++) {
        const n = at(addNodes, i, 'addNodes')
        const ec = this.find(n.eclass)
        const a = this.find(n.arg0)
        const b = this.find(n.arg1)
        if (b === zRep && this.union(ec, a)) roundMerges++
        if (a === zRep && this.union(ec, b)) roundMerges++
        if (a !== b) {
          pendingSwaps.push({ op: EOP.ADD, arg0: b, arg1: a, eclass: ec })
        }
      }

      // Query MUL e-nodes strictly via AscLog masked .cmp. sweep (col 0 == EOP.MUL)
      const mulRows = this.table.maskedCmpSweep({
        ops: [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
        values: [EOP.MUL, 0, 0, 0],
      })
      const mulNodes = mulRows.map((r) => this.decodeRow(r))
      for (let i = 0; i < mulNodes.length; i++) {
        const n = at(mulNodes, i, 'mulNodes')
        const ec = this.find(n.eclass)
        const a = this.find(n.arg0)
        const b = this.find(n.arg1)
        if (b === oRep && this.union(ec, a)) roundMerges++
        if (a === oRep && this.union(ec, b)) roundMerges++
        if ((b === zRep || a === zRep) && this.union(ec, zRep)) roundMerges++
        if (a !== b) {
          pendingSwaps.push({ op: EOP.MUL, arg0: b, arg1: a, eclass: ec })
        }
      }

      for (let i = 0; i < pendingSwaps.length; i++) {
        const sw = at(pendingSwaps, i, 'pendingSwaps')
        this.table.insertRawTupleUnchecked([sw.op, sw.arg0, sw.arg1, sw.eclass])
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
    const rows = this.table.maskedCmpSweep({
      ops: [CMP_OP.DC, CMP_OP.DC, CMP_OP.DC, CMP_OP.DC],
      values: [0, 0, 0, 0],
    })
    for (let i = 0; i < rows.length; i++) {
      const n = this.decodeRow(at(rows, i))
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
    return this.table.size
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
    asclogSweepsExecuted: eg.asclogSweepsExecuted,
    congruenceViolations: eg.countCongruenceViolations(),
    denotationSoundnessViolations: eg.countDenotationViolations(),
    rebuildFixpointIdempotent: postRebuildMerges === 0,
    targetEquivalencesProven: proven,
    targetEquivalencesTotal: targets.length,
  }
}

/** Multi-scale programmatic algebraic e-graph benchmark backed exclusively by Word24 AscLogTable. */
export function runScaledAscEGraphBenchmark(
  nChains = 16,
  options?: EGraphOptions,
): EGraphAuditReport {
  const eg = new AscEGraph()
  const c0 = eg.addConst(0)
  const c1 = eg.addConst(1)
  const vars: number[] = []
  for (let i = 0; i < nChains; i++) {
    vars.push(eg.addVar(i, 3 * i + 7))
  }

  const targets: Array<readonly [number, number]> = []
  for (let i = 0; i < nChains; i++) {
    const vi = at(vars, i)
    const vn = at(vars, (i + 1) % nChains)

    const viPlus0 = eg.addOp(EOP.ADD, vi, c0)
    const viSimp = eg.addOp(EOP.MUL, viPlus0, c1)
    targets.push([viSimp, vi])

    const viMul1 = eg.addOp(EOP.MUL, vi, c1)
    const vnMul0 = eg.addOp(EOP.MUL, vn, c0)
    const viZeroAdd = eg.addOp(EOP.ADD, viMul1, vnMul0)
    targets.push([viZeroAdd, vi])

    const vnMul1 = eg.addOp(EOP.MUL, vn, c1)
    const lhsSum = eg.addOp(EOP.ADD, viPlus0, vnMul1)
    const rhsSum = eg.addOp(EOP.ADD, vn, vi)
    targets.push([lhsSum, rhsSum])
  }

  const initialNodes = eg.canonicalNodeCount()
  const initialClasses = eg.classCount()

  const { rounds, totalMerges } = eg.saturate(c0, c1, 12, options)
  const postRebuildMerges = eg.rebuild(Boolean(options?.corruptSkipCongruence))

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
    asclogSweepsExecuted: eg.asclogSweepsExecuted,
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
  readonly cuspRecordsVerifiedDuringScrub: number
  readonly scrubStops: readonly WakeScrubStopReport[]
  readonly allScrubsExact: boolean
  readonly totalBitDrift: number
  readonly totalRowDrift: number
  readonly wakeBytesPerTx: number
  readonly wakePacked48BitBytesPerTx: number
  readonly totalWakeBytes: number
  readonly totalWakePacked48BitBytes: number
  readonly xorWalBytesPerTx: number
  readonly xorWalPackedBytesPerTx: number
  readonly xorWalTotalBytes: number
  readonly xorWalPackedTotalBytes: number
  readonly xorWalAllScrubsExact: boolean
  readonly xorWalTotalBitDrift: number
  readonly wakeLogicalVsXorWalRatio: number
  readonly wakePackedVsXorWalPackedRatio: number
  readonly fullSnapshotTotalBytes: number
  readonly storageCompressionVsSnapshots: number
  readonly irreversibleOverwriteCollisions: number
  readonly irreversibleExactRecoverable: boolean
  readonly cuspAllocMs: number
  readonly txApplyMs: number
  readonly txCommitMs: number
}

function wordsEqual24(a: Int8Array, b: Int8Array): boolean {
  for (let s = 0; s < TERNARY_SLOTS; s++) {
    if (a[s] !== b[s]) return false
  }
  return true
}

function word24ToBytes24(w: Int8Array): Uint8Array {
  const out = new Uint8Array(TERNARY_SLOTS)
  for (let s = 0; s < TERNARY_SLOTS; s++) {
    out[s] = (w[s] ?? 0) + 1
  }
  return out
}

function verifyWakeRecordCuspLive(rec: WakeRecord): boolean {
  return (
    twiceMinkowskiBig(rec.hyperboloidCenter, rec.hyperboloidCenter) === -2n &&
    rec.twiceB === -2n &&
    rec.hyperboloidCenter[4] >= 1n &&
    rec.cuspDepth >= 1 &&
    rec.cuspWord.length === rec.cuspDepth
  )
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
  readonly cuspAllocMs: number
  cuspRecordsVerifiedDuringScrub = 0

  constructor(nSlots: number, maxTransactions: number, options: WakeDBOptions = {}) {
    this.nSlots = nSlots
    this.options = options
    this.words = Array.from({ length: nSlots }, () => createZeroWord24())
    const t0 = performance.now()
    const alloc = allocateOutwardCuspCoords(maxTransactions)
    this.cuspAllocMs = performance.now() - t0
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
      if (!verifyWakeRecordCuspLive(rec)) {
        throw new Error(`Corrupted outward cusp record encountered during rewind at tick ${rec.tick}`)
      }
      this.cuspRecordsVerifiedDuringScrub++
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
      if (!verifyWakeRecordCuspLive(rec)) {
        throw new Error(`Corrupted outward cusp record encountered during replay at tick ${rec.tick}`)
      }
      this.cuspRecordsVerifiedDuringScrub++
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
 * mutations, timing cusp allocation honestly inside commit time, checking outward cusp geometry
 * live during scrubs, comparing against a fair O(T) binary XOR undo/redo WAL baseline, and
 * measuring real mutable-table overwrite value destruction on a shadow array.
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
  const zeroWord = createZeroWord24()
  const mutableShadowWords: Int8Array[] = Array.from({ length: nSlots }, () => createZeroWord24())
  let irreversibleOverwriteCollisions = 0

  // Record exact transaction plan for live binary XOR WAL baseline parity
  const txPlan: Array<{ readonly slot: number; readonly newWord: Int8Array; readonly opKind: WakeOpKind }> = []
  for (let t = 1; t <= nTransactions; t++) {
    const slot = rng.nextInt(nSlots)
    const curKind = slotKind[slot] ?? 0
    const choice = rng.nextInt(10)
    const w = createZeroWord24()
    let opKind: WakeOpKind

    if (curKind === 0) {
      if (choice < 6) {
        encodeTernaryField(w, 0, 2, 1)
        encodeTernaryField(w, 2, 8, rng.nextInt(6561))
        encodeTernaryField(w, 10, 8, rng.nextInt(6561))
        encodeTernaryField(w, 18, 6, t % 729)
        slotKind[slot] = 1
        opCounts.put++
        opKind = 'put'
      } else {
        encodeTernaryField(w, 0, 2, 2)
        encodeTernaryField(w, 2, 8, rng.nextInt(512))
        encodeTernaryField(w, 10, 8, rng.nextInt(512))
        encodeTernaryField(w, 18, 6, rng.nextInt(729))
        slotKind[slot] = 2
        opCounts.edge_add++
        opKind = 'edge_add'
      }
    } else if (curKind === 1) {
      if (choice < 7) {
        encodeTernaryField(w, 0, 2, 1)
        encodeTernaryField(w, 2, 8, rng.nextInt(6561))
        encodeTernaryField(w, 10, 8, rng.nextInt(6561))
        encodeTernaryField(w, 18, 6, t % 729)
        opCounts.update++
        opKind = 'update'
      } else {
        slotKind[slot] = 0
        opCounts.delete++
        opKind = 'delete'
      }
    } else {
      if (choice < 5) {
        encodeTernaryField(w, 0, 2, 2)
        encodeTernaryField(w, 2, 8, rng.nextInt(512))
        encodeTernaryField(w, 10, 8, rng.nextInt(512))
        encodeTernaryField(w, 18, 6, rng.nextInt(729))
        opCounts.edge_add++
        opKind = 'edge_add'
      } else {
        slotKind[slot] = 0
        opCounts.edge_remove++
        opKind = 'edge_remove'
      }
    }
    txPlan.push({ slot, newWord: w, opKind })
  }

  const tApplyStart = performance.now()
  for (let i = 0; i < txPlan.length; i++) {
    const { slot, newWord, opKind } = at(txPlan, i, 'txPlan')
    const t = i + 1
    // Real mutable-table shadow overwrite check (m5)
    const prevMutable = at(mutableShadowWords, slot, 'mutableShadowWords')
    if (!wordsEqual24(prevMutable, zeroWord) && !wordsEqual24(prevMutable, newWord)) {
      irreversibleOverwriteCollisions++
    }
    mutableShadowWords[slot] = cloneWord24(newWord)

    db.commitWord(opKind, slot, newWord)
    if (checkpointSet.has(t)) {
      checkpoints.set(t, { hash: db.stateHash(), words: db.snapshotWords() })
    }
  }
  const txApplyMs = performance.now() - tApplyStart
  const txCommitMs = db.cuspAllocMs + txApplyMs

  // Verify outward cusp geometry on all committed WakeRecords
  let cuspMaxDepth = 0
  let allCuspCentersOnHyperboloid = true
  const centerKeys = new Set<string>()
  for (let i = 0; i < db.wakeCount; i++) {
    const rec = db.getWakeRecord(i)
    if (rec.cuspDepth > cuspMaxDepth) cuspMaxDepth = rec.cuspDepth
    if (!verifyWakeRecordCuspLive(rec)) {
      allCuspCentersOnHyperboloid = false
    }
    centerKeys.add(vec5BigKey(rec.hyperboloidCenter))
  }
  const allCuspCentersUnique = centerKeys.size === db.wakeCount

  // Arbitrary time-travel scrub tour (with live cusp verification inside rewindTo/replayTo)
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

  // Fair O(T) binary XOR undo/redo WAL baseline on exact same stream and scrub tour (M13)
  const xorWords: Uint8Array[] = Array.from({ length: nSlots }, () => new Uint8Array(TERNARY_SLOTS).fill(1))
  const xorWal: Array<{ readonly slot: number; readonly delta: Uint8Array }> = []
  for (let i = 0; i < txPlan.length; i++) {
    const { slot, newWord } = at(txPlan, i, 'txPlan')
    const curB = at(xorWords, slot, 'xorWords')
    const newB = word24ToBytes24(newWord)
    const delta = new Uint8Array(TERNARY_SLOTS)
    for (let s = 0; s < TERNARY_SLOTS; s++) {
      const d = (curB[s] ?? 0) ^ (newB[s] ?? 0)
      delta[s] = d
      curB[s] = (curB[s] ?? 0) ^ d
    }
    xorWal.push({ slot, delta })
  }
  let xorTick = nTransactions
  let xorWalAllScrubsExact = true
  let xorWalTotalBitDrift = 0
  for (let i = 0; i < tour.length; i++) {
    const target = at(tour, i, 'tour')
    while (xorTick > target) {
      const rec = at(xorWal, xorTick - 1, 'xorWal')
      const curB = at(xorWords, rec.slot, 'xorWords')
      for (let s = 0; s < TERNARY_SLOTS; s++) curB[s] = (curB[s] ?? 0) ^ (rec.delta[s] ?? 0)
      xorTick--
    }
    while (xorTick < target) {
      const rec = at(xorWal, xorTick, 'xorWal')
      const curB = at(xorWords, rec.slot, 'xorWords')
      for (let s = 0; s < TERNARY_SLOTS; s++) curB[s] = (curB[s] ?? 0) ^ (rec.delta[s] ?? 0)
      xorTick++
    }
    const cp = checkpoints.get(target)
    if (!cp) throw new Error(`Missing recorded checkpoint for tick ${target}`)
    for (let row = 0; row < nSlots; row++) {
      const xb = at(xorWords, row)
      const eb = word24ToBytes24(at(cp.words, row))
      for (let s = 0; s < TERNARY_SLOTS; s++) {
        if (xb[s] !== eb[s]) {
          xorWalTotalBitDrift++
          xorWalAllScrubsExact = false
        }
      }
    }
  }

  const wakeBytesPerTx = TERNARY_SLOTS + 12
  const wakePacked48BitBytesPerTx = 6 + 12
  const totalWakeBytes = nTransactions * wakeBytesPerTx
  const totalWakePacked48BitBytes = nTransactions * wakePacked48BitBytesPerTx
  const xorWalBytesPerTx = TERNARY_SLOTS + 8
  const xorWalPackedBytesPerTx = 6 + 8
  const xorWalTotalBytes = nTransactions * xorWalBytesPerTx
  const xorWalPackedTotalBytes = nTransactions * xorWalPackedBytesPerTx
  const fullSnapshotTotalBytes = nTransactions * nSlots * TERNARY_SLOTS

  return {
    nSlots,
    nTransactions,
    opCounts,
    cuspMaxDepth,
    allCuspCentersOnHyperboloid,
    allCuspCentersUnique,
    cuspRecordsVerifiedDuringScrub: db.cuspRecordsVerifiedDuringScrub,
    scrubStops,
    allScrubsExact: scrubStops.every((s) => s.exactMatch),
    totalBitDrift,
    totalRowDrift,
    wakeBytesPerTx,
    wakePacked48BitBytesPerTx,
    totalWakeBytes,
    totalWakePacked48BitBytes,
    xorWalBytesPerTx,
    xorWalPackedBytesPerTx,
    xorWalTotalBytes,
    xorWalPackedTotalBytes,
    xorWalAllScrubsExact,
    xorWalTotalBitDrift,
    wakeLogicalVsXorWalRatio: xorWalTotalBytes > 0 ? totalWakeBytes / xorWalTotalBytes : 1,
    wakePackedVsXorWalPackedRatio:
      xorWalPackedTotalBytes > 0 ? totalWakePacked48BitBytes / xorWalPackedTotalBytes : 1,
    fullSnapshotTotalBytes,
    storageCompressionVsSnapshots:
      totalWakeBytes > 0 ? fullSnapshotTotalBytes / totalWakeBytes : 1,
    irreversibleOverwriteCollisions,
    irreversibleExactRecoverable: irreversibleOverwriteCollisions === 0,
    cuspAllocMs: db.cuspAllocMs,
    txApplyMs,
    txCommitMs,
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
  readonly wakedbCoupledRollbacksExact: number
  readonly leakedLockCount: number
  readonly residualAncillaCount: number
  readonly handWrittenUndoHandlers: number
  readonly allRollbacksExact: boolean
  readonly domainGuardRejectsUnderflow: boolean
  readonly step4SwapObservable: boolean
  readonly lockedInterleavedConflictRejected: boolean
  readonly lockedInterleavedReg6AfterAbort: number
  readonly lockedInterleavedExactRestored: boolean
  readonly unlockedInterleavedReg6Corrupted: number
  readonly disjointOverlapConflictRejected: boolean
  readonly disjointOverlapAbort1ParityOk: boolean
  readonly disjointOverlapCommit2ReleasesLocks: boolean
  readonly disjointOverlapWakeLogEntries: number
  readonly disjointOverlapFinalRegs: readonly number[]
  readonly overwriteNegativeControlDistinctInputs: number
  readonly overwriteNegativeControlCollisions: number
}

/** Fail-closed commerce domain guard preventing silent modular underflow/overflow on Z_729. */
export function validateCommerceDomain(
  initRegs: readonly number[],
  qty: number,
  price: number,
  shipSlotDelta: number,
): { readonly ok: true } | { readonly ok: false; readonly reason: string } {
  if (initRegs.length !== 8 || initRegs.some((v) => v < 0 || v >= SAGA_MOD)) {
    return { ok: false, reason: 'initial_register_out_of_range' }
  }
  if (qty <= 0 || qty > at(initRegs, 0)) {
    return { ok: false, reason: 'inventory_underflow' }
  }
  if (at(initRegs, 1) + qty >= SAGA_MOD) {
    return { ok: false, reason: 'reserved_overflow' }
  }
  if (price <= 0 || price > at(initRegs, 2)) {
    return { ok: false, reason: 'buyer_balance_underflow' }
  }
  if (at(initRegs, 3) + price >= SAGA_MOD || at(initRegs, 4) + price >= SAGA_MOD) {
    return { ok: false, reason: 'escrow_or_merchant_overflow' }
  }
  if (shipSlotDelta <= 0 || at(initRegs, 6) + (at(initRegs, 1) + qty) + shipSlotDelta >= SAGA_MOD) {
    return { ok: false, reason: 'shipment_slot_overflow' }
  }
  return { ok: true }
}

/** Pack 8 Z_729 commerce registers losslessly into two 24-trit WakeDB slots. */
export function packRegsToWakeSlots(regs: readonly number[]): [Int8Array, Int8Array] {
  const s0 = createZeroWord24()
  const s1 = createZeroWord24()
  for (let i = 0; i < 4; i++) {
    encodeTernaryField(s0, i * 6, 6, modPos(at(regs, i), SAGA_MOD))
    encodeTernaryField(s1, i * 6, 6, modPos(at(regs, i + 4), SAGA_MOD))
  }
  return [s0, s1]
}

export function unpackWakeSlotsToRegs(slots: readonly [Int8Array, Int8Array]): number[] {
  const regs = new Array<number>(8)
  for (let i = 0; i < 4; i++) {
    regs[i] = decodeTernaryField(slots[0], i * 6, 6)
    regs[i + 4] = decodeTernaryField(slots[1], i * 6, 6)
  }
  return regs
}

/** Exclusive register-lock coordinator coupling BijectiveFSM directly onto an append-only 2-slot WakeDB log. */
export class LockedSagaCoordinator {
  regs: number[]
  private readonly initWakeSlots: [Int8Array, Int8Array]
  private wakeSlots: [Int8Array, Int8Array]
  private readonly wakeLog: Array<{ readonly slot: 0 | 1; readonly delta: Int8Array }> = []
  private readonly regOwner: Array<number | null> = new Array<number | null>(8).fill(null)
  private readonly activeSteps = new Map<
    number,
    {
      readonly steps: ReversibleSagaStep[]
      readonly sagaDeltas: Array<{ readonly slot: 0 | 1; readonly delta: Int8Array }>
    }
  >()

  constructor(initRegs: readonly number[]) {
    this.regs = initRegs.slice()
    const packed = packRegsToWakeSlots(this.regs)
    this.initWakeSlots = [cloneWord24(packed[0]), cloneWord24(packed[1])]
    this.wakeSlots = [cloneWord24(packed[0]), cloneWord24(packed[1])]
  }

  get wakeLogLength(): number {
    return this.wakeLog.length
  }

  lockOwner(reg: number): number | null {
    return at(this.regOwner, reg, 'regOwner')
  }

  allLocksReleased(): boolean {
    return this.regOwner.every((o) => o === null)
  }

  wakeSlotsSnapshot(): [Int8Array, Int8Array] {
    return [cloneWord24(this.wakeSlots[0]), cloneWord24(this.wakeSlots[1])]
  }

  wakeLogReplayMatches(): boolean {
    const replayed: [Int8Array, Int8Array] = [
      cloneWord24(this.initWakeSlots[0]),
      cloneWord24(this.initWakeSlots[1]),
    ]
    for (let i = 0; i < this.wakeLog.length; i++) {
      const rec = at(this.wakeLog, i, 'wakeLog')
      replayed[rec.slot] = sum3AddWord(replayed[rec.slot], rec.delta)
    }
    return (
      words24Equal(replayed[0], this.wakeSlots[0]) && words24Equal(replayed[1], this.wakeSlots[1])
    )
  }

  beginSaga(sagaId: number, touchedRegs: readonly number[]): boolean {
    for (let i = 0; i < touchedRegs.length; i++) {
      const r = at(touchedRegs, i)
      if (r < 0 || r >= 8) return false
      const owner = at(this.regOwner, r)
      if (owner !== null && owner !== sagaId) {
        return false
      }
    }
    for (let i = 0; i < touchedRegs.length; i++) {
      this.regOwner[at(touchedRegs, i)] = sagaId
    }
    if (!this.activeSteps.has(sagaId)) {
      this.activeSteps.set(sagaId, { steps: [], sagaDeltas: [] })
    }
    return true
  }

  executeStep(sagaId: number, step: ReversibleSagaStep): boolean {
    const entry = this.activeSteps.get(sagaId)
    if (!entry) return false
    for (let i = 0; i < step.ops.length; i++) {
      const op = at(step.ops, i)
      const needed: number[] =
        op.kind === 'swap_reg'
          ? [op.regA, op.regB]
          : op.kind === 'ctrl_add_mod'
            ? [op.ctrlReg, op.targetReg]
            : [op.reg]
      for (let j = 0; j < needed.length; j++) {
        const r = at(needed, j)
        if (r < 0 || r >= 8 || at(this.regOwner, r) !== sagaId) {
          return false
        }
      }
    }
    const nextState = applySagaStepForward({ regs: this.regs }, step)
    this.regs = nextState.regs
    const nextSlots = packRegsToWakeSlots(this.regs)
    for (const s of [0, 1] as const) {
      const delta = sum3SubWord(nextSlots[s], this.wakeSlots[s])
      this.wakeSlots[s] = sum3AddWord(this.wakeSlots[s], delta)
      this.wakeLog.push({ slot: s, delta })
      entry.sagaDeltas.push({ slot: s, delta })
    }
    entry.steps.push(step)
    return true
  }

  /** Commit an active saga, asserting WakeDB register and log replay parity, and release its locks. */
  commitSaga(sagaId: number): boolean {
    if (!this.activeSteps.has(sagaId)) return false
    const wakeRegs = unpackWakeSlotsToRegs(this.wakeSlots)
    const parityOk =
      wakeRegs.every((v, idx) => v === at(this.regs, idx)) && this.wakeLogReplayMatches()
    if (!parityOk) return false
    this.activeSteps.delete(sagaId)
    for (let r = 0; r < 8; r++) {
      if (this.regOwner[r] === sagaId) this.regOwner[r] = null
    }
    return true
  }

  /** Abort saga via algebraic invertMicroOp AND per-saga compensating SUM_3 deltas on append-only WakeDB log. */
  abortSaga(sagaId: number, options: BijectiveFsmOptions = {}): boolean {
    const entry = this.activeSteps.get(sagaId)
    if (!entry) return false
    this.activeSteps.delete(sagaId)

    let state: SagaState = { regs: this.regs }
    for (let i = entry.steps.length - 1; i >= 0; i--) {
      state = applySagaStepReverse(state, at(entry.steps, i), options)
    }
    this.regs = state.regs

    // Subtract ONLY this saga's own SUM_3 deltas (Abelian on disjoint locked slices)
    // and append compensating negated deltas to the append-only wakeLog.
    for (let i = entry.sagaDeltas.length - 1; i >= 0; i--) {
      const rec = at(entry.sagaDeltas, i, 'sagaDeltas')
      this.wakeSlots[rec.slot] = sum3SubWord(this.wakeSlots[rec.slot], rec.delta)
      this.wakeLog.push({ slot: rec.slot, delta: sum3NegWord(rec.delta) })
    }
    const wakeRestored = unpackWakeSlotsToRegs(this.wakeSlots)
    for (let r = 0; r < 8; r++) {
      if (this.regOwner[r] === sagaId) this.regOwner[r] = null
    }
    return wakeRestored.every((v, idx) => v === at(this.regs, idx)) && this.wakeLogReplayMatches()
  }
}

/** Real non-injective escrow overwrite function used for the m5 negative control. */
export function overwriteEscrow(state: readonly number[]): number[] {
  const out = state.slice()
  out[3] = 0
  return out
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
        { kind: 'ctrl_add_mod', ctrlReg: 4, targetReg: 7, scale: 1 },
      ],
    },
    {
      name: 'ledger_transfer',
      ops: [
        { kind: 'swap_reg', regA: 3, regB: 4 },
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

export interface DisjointOverlapSagaAudit {
  readonly conflictRejected: boolean
  readonly abort1ParityOk: boolean
  readonly commit2ReleasesLocks: boolean
  readonly wakeLogEntries: number
  readonly finalRegs: readonly number[]
}

function regsEqual(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((v, idx) => v === at(b, idx))
}

/**
 * Live overlapping disjoint-register saga test (M-R2-1): verifies per-saga SUM_3 abort on an
 * append-only WakeDB log while another disjoint saga stays active, plus commitSaga lock release.
 */
export function runOverlappingDisjointSagaAudit(): DisjointOverlapSagaAudit {
  const init = [100, 10, 300, 20, 50, 0, 15, 0]
  const reserveStep: ReversibleSagaStep = {
    name: 'reserve_0_1',
    ops: [
      { kind: 'add_mod', reg: 0, delta: modPos(-10, SAGA_MOD) },
      { kind: 'add_mod', reg: 1, delta: modPos(10, SAGA_MOD) },
    ],
  }
  const payStep: ReversibleSagaStep = {
    name: 'pay_2_3',
    ops: [
      { kind: 'add_mod', reg: 2, delta: modPos(-25, SAGA_MOD) },
      { kind: 'add_mod', reg: 3, delta: modPos(25, SAGA_MOD) },
    ],
  }
  const coord = new LockedSagaCoordinator(init)

  const s1Ok =
    coord.beginSaga(1, [0, 1]) &&
    coord.executeStep(1, reserveStep) &&
    regsEqual(coord.regs, [90, 20, 300, 20, 50, 0, 15, 0])
  const s2Ok =
    coord.beginSaga(2, [2, 3]) &&
    coord.executeStep(2, payStep) &&
    regsEqual(coord.regs, [90, 20, 275, 45, 50, 0, 15, 0])
  const wakeLenBeforeAbort = coord.wakeLogLength

  // Contention check overlapping both active sagas
  const conflictRejected = !coord.beginSaga(3, [1, 2])

  // Abort Saga 1 while Saga 2 stays active
  const abort1Ok = coord.abortSaga(1)
  const expectedAfterAbort1 = [100, 10, 275, 45, 50, 0, 15, 0]
  const locksAfterAbort1Ok =
    coord.lockOwner(0) === null &&
    coord.lockOwner(1) === null &&
    coord.lockOwner(2) === 2 &&
    coord.lockOwner(3) === 2
  const wakeAppendOnlyOk = coord.wakeLogLength > wakeLenBeforeAbort && coord.wakeLogReplayMatches()
  const regsAfterAbort1Ok =
    regsEqual(coord.regs, expectedAfterAbort1) &&
    regsEqual(unpackWakeSlotsToRegs(coord.wakeSlotsSnapshot()), expectedAfterAbort1)

  // Released [0, 1] can immediately be acquired and committed by Saga 3 while Saga 2 holds [2, 3]
  const s3CycleOk =
    coord.beginSaga(3, [0, 1]) &&
    coord.commitSaga(3) &&
    coord.lockOwner(0) === null &&
    coord.lockOwner(1) === null &&
    coord.lockOwner(2) === 2 &&
    coord.lockOwner(3) === 2

  const abort1ParityOk =
    s1Ok &&
    s2Ok &&
    abort1Ok &&
    locksAfterAbort1Ok &&
    wakeAppendOnlyOk &&
    regsAfterAbort1Ok &&
    s3CycleOk

  // Commit Saga 2 -> releases [2, 3], preserves exact state & replay parity, allows Saga 4 on [2, 3]
  const commit2Ok = coord.commitSaga(2)
  const locksAfterCommit2Ok = coord.allLocksReleased()
  const regsAfterCommit2Ok =
    regsEqual(coord.regs, expectedAfterAbort1) &&
    regsEqual(unpackWakeSlotsToRegs(coord.wakeSlotsSnapshot()), expectedAfterAbort1) &&
    coord.wakeLogReplayMatches()
  const s4CycleOk =
    coord.beginSaga(4, [2, 3]) &&
    coord.commitSaga(4) &&
    coord.allLocksReleased() &&
    !coord.commitSaga(2) &&
    !coord.abortSaga(1)

  return {
    conflictRejected,
    abort1ParityOk,
    commit2ReleasesLocks: commit2Ok && locksAfterCommit2Ok && regsAfterCommit2Ok && s4CycleOk,
    wakeLogEntries: coord.wakeLogLength,
    finalRegs: coord.regs.slice(),
  }
}

export function runBijectiveFsmBenchmark(
  nOrders = 64,
  options: BijectiveFsmOptions = {},
): BijectiveFsmBenchmarkReport {
  const rng = new DeterministicMixer(0x4249_4a46_534d_0009n)
  const nStepsPerSaga = 6
  let totalRollbacksTested = 0
  let exactRollbacks = 0
  let wakedbCoupledRollbacksExact = 0
  let leakedLockCount = 0
  let residualAncillaCount = 0
  let step4SwapObservable = true
  const allRegs = [0, 1, 2, 3, 4, 5, 6, 7]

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
    const domainCheck = validateCommerceDomain(init.regs, qty, price, shipDelta)
    if (!domainCheck.ok) {
      throw new Error(`Commerce domain check failed: ${domainCheck.reason}`)
    }
    const initHash = hashNumberList(init.regs)
    const steps = buildCommerceSaga(qty, price, shipDelta)

    if (o === 0) {
      let probe = init
      for (let i = 0; i < 3; i++) {
        probe = applySagaStepForward(probe, at(steps, i))
      }
      const pre3 = at(probe.regs, 3)
      const pre4 = at(probe.regs, 4)
      probe = applySagaStepForward(probe, at(steps, 3))
      step4SwapObservable = at(probe.regs, 3) === pre4 && at(probe.regs, 4) === pre3
    }

    // Inject mid-flight failure at EVERY step k in {1..M} under LockedSagaCoordinator + WakeDB coupling
    for (let failAfter = 1; failAfter <= nStepsPerSaga; failAfter++) {
      totalRollbacksTested++
      const coord = new LockedSagaCoordinator(init.regs)
      const sagaId = o * 8 + failAfter
      if (!coord.beginSaga(sagaId, allRegs)) {
        throw new Error('Isolated saga failed to acquire locks')
      }
      for (let i = 0; i < failAfter; i++) {
        if (!coord.executeStep(sagaId, at(steps, i, 'steps'))) {
          throw new Error('Isolated saga failed to execute step')
        }
      }
      const wakeParity = coord.abortSaga(sagaId, options)
      const postHash = hashNumberList(coord.regs)
      const exact =
        postHash === initHash &&
        coord.regs.length === init.regs.length &&
        coord.regs.every((v, idx) => v === at(init.regs, idx))
      if (exact) exactRollbacks++
      if (wakeParity && exact) wakedbCoupledRollbacksExact++
      if (at(coord.regs, 5) !== 0) leakedLockCount++
      if (at(coord.regs, 7) !== 0) residualAncillaCount++
    }
  }

  // Domain guard negative control
  const underflowInit = [5, 0, 10, 0, 50, 0, 0, 0]
  const domainGuardRejectsUnderflow =
    !validateCommerceDomain(underflowInit, 20, 5, 1).ok &&
    !validateCommerceDomain(underflowInit, 2, 50, 1).ok

  // Live interleaved concurrent-saga audit (Chair V-A M12):
  const sharedInit = [100, 0, 300, 0, 50, 0, 0, 0]
  const sagaA = buildCommerceSaga(10, 20, 3)
  const sagaB = buildCommerceSaga(5, 15, 2)

  // 1. Unlocked negative control reproduces reg[6] = 724 corruption
  let unlocked: SagaState = { regs: sharedInit.slice() }
  unlocked = applySagaStepForward(unlocked, at(sagaA, 0))
  unlocked = applySagaStepForward(unlocked, at(sagaA, 1))
  unlocked = applySagaStepForward(unlocked, at(sagaB, 0))
  unlocked = applySagaStepReverse(unlocked, at(sagaA, 1))
  unlocked = applySagaStepReverse(unlocked, at(sagaA, 0))
  const unlockedInterleavedReg6Corrupted = at(unlocked.regs, 6)

  // 2. Locked isolated coordinator rejects conflicting Saga B until Saga A aborts -> reg[6] === 0
  const lockedCoord = new LockedSagaCoordinator(sharedInit)
  lockedCoord.beginSaga(1, [0, 1, 5, 6, 7])
  lockedCoord.executeStep(1, at(sagaA, 0))
  lockedCoord.executeStep(1, at(sagaA, 1))
  const lockedInterleavedConflictRejected = !lockedCoord.beginSaga(2, [0, 1, 7])
  const lockedWakeOk = lockedCoord.abortSaga(1, options)
  const lockedInterleavedReg6AfterAbort = at(lockedCoord.regs, 6)
  let lockedInterleavedExactRestored =
    lockedWakeOk &&
    lockedInterleavedReg6AfterAbort === 0 &&
    lockedCoord.regs.every((v, idx) => v === at(sharedInit, idx))
  if (lockedCoord.beginSaga(2, [0, 1, 7]) && lockedCoord.executeStep(2, at(sagaB, 0))) {
    const bWakeOk = lockedCoord.abortSaga(2, options)
    const bRestored =
      bWakeOk && lockedCoord.regs.every((v, idx) => v === at(sharedInit, idx))
    const bCommitOk =
      lockedCoord.beginSaga(3, [0, 1, 7]) &&
      lockedCoord.executeStep(3, at(sagaB, 0)) &&
      lockedCoord.commitSaga(3) &&
      lockedCoord.allLocksReleased()
    lockedInterleavedExactRestored = lockedInterleavedExactRestored && bRestored && bCommitOk
  } else {
    lockedInterleavedExactRestored = false
  }

  // 3. Overlapping disjoint-register sagas + commitSaga lock release audit (M-R2-1)
  const disjointOverlap = runOverlappingDisjointSagaAudit()

  // Real non-injective overwrite negative control (m5): apply overwriteEscrow to 16 distinct pre-states
  const preStates = new Set<string>()
  const postStates = new Set<string>()
  let collisions = 0
  for (let escrow = 0; escrow < 16; escrow++) {
    const pre = [100, 5, 250, escrow, 50, 0, 12, 0]
    preStates.add(pre.join(','))
    const post = overwriteEscrow(pre)
    const key = post.join(',')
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
    wakedbCoupledRollbacksExact,
    leakedLockCount,
    residualAncillaCount,
    handWrittenUndoHandlers: 0,
    allRollbacksExact:
      exactRollbacks === totalRollbacksTested &&
      wakedbCoupledRollbacksExact === totalRollbacksTested &&
      leakedLockCount === 0 &&
      residualAncillaCount === 0 &&
      domainGuardRejectsUnderflow &&
      step4SwapObservable &&
      lockedInterleavedConflictRejected &&
      lockedInterleavedExactRestored &&
      disjointOverlap.conflictRejected &&
      disjointOverlap.abort1ParityOk &&
      disjointOverlap.commit2ReleasesLocks,
    domainGuardRejectsUnderflow,
    step4SwapObservable,
    lockedInterleavedConflictRejected,
    lockedInterleavedReg6AfterAbort,
    lockedInterleavedExactRestored,
    unlockedInterleavedReg6Corrupted,
    disjointOverlapConflictRejected: disjointOverlap.conflictRejected,
    disjointOverlapAbort1ParityOk: disjointOverlap.abort1ParityOk,
    disjointOverlapCommit2ReleasesLocks: disjointOverlap.commit2ReleasesLocks,
    disjointOverlapWakeLogEntries: disjointOverlap.wakeLogEntries,
    disjointOverlapFinalRegs: disjointOverlap.finalRegs,
    overwriteNegativeControlDistinctInputs: preStates.size,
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
