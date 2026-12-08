// Novel {3,4,3,4} Hyperbolic Data Structures for Tree-of-Knowledge, Ontology, and Semantic-DAG Modeling:
//   1. PotterCoxeterKnowledgeTree: Unifies Potter fixed-width level-ordered structure codes
//      (fstcd, prvcd, nxtcd, trncd, trnacd, prefix, hole-skipping nxtdex/prvdex/sibdex) with
//      {3,4,3,4} canonical Cartier-Foata words (exact 1.000 tree stretch on bank-restricted cones),
//      1-wave parallel subtree range queries, zero-move runtime grafting, reversible hole release,
//      and parallel IS_A + property inheritance closure with Potter .cmp. filters.
//   2. HyperbolicSemanticDag: Dual-mode DAG engine (Mode A universal-cover tree replication with
//      shared conceptId vs Mode B lexicographically minimal structure code with conceptId), parallel
//      plisted topological dependency ordering, and memory-vs-hops tradeoff telemetry.
//   3. ThreeBankPrefixSketch: Exact 24-cell 3-bank 16-cell partition (24 = 8 + 8 + 8 pairwise
//      orthogonal roots of D_4) storing root-domain, intermediate-taxon, and leaf-signature ternary
//      fingerprints for 1-wave cohort pruning, semantic overlap recall, and O(1) sound LCA bracketing.
//   4. MascConeScheduler: Multi-Associator (MASC) cone scheduler partitioning the exact 18 downward
//      cusp cones at depth 1 of {3,4,3,4} across K concurrent associative instruction streams with
//      zero inter-cone routing collisions.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.

import {
  ADJ24,
  CUSP_LAYER_FACETS,
  D4_ROOTS,
  DOWNWARD_CUSP_18,
  EVEN_TREE_GENS,
  INDEPENDENT_DOWNWARD_6,
  ODD_TREE_GENS,
  coxeterDistance,
  coxeterWordKey,
  dot4,
  reduceCartierFoata,
  type CoxeterWord,
} from './hyperbolic-runtime'

// =================================================================================================
// 0. BOUNDS HELPER, DETERMINISTIC HASHING, AND EXACT 24-CELL 3-BANK 16-CELL PARTITION
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function mixU32(seed: number): number {
  let z = (seed + 0x9e3779b9) >>> 0
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
  return (z ^ (z >>> 16)) >>> 0
}

function hashIntSeq(nums: readonly number[], salt: number): number {
  let h = (0x811c9dc5 ^ salt) >>> 0
  for (let i = 0; i < nums.length; i++) {
    h = Math.imul(h ^ (at(nums, i) + 0x9e3779b9), 0x01000193) >>> 0
    h = mixU32(h ^ i)
  }
  return mixU32(h ^ nums.length)
}

function hashString(s: string, salt: number): number {
  let h = (0x811c9dc5 ^ salt) >>> 0
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  }
  return mixU32(h ^ s.length)
}

/**
 * Exact partition of the 24 D_4 roots (vertices/facets of the 24-cell) into 3 pairwise disjoint
 * inscribed 16-cells (orthoplexes of 8 roots = 4 mutually orthogonal antipodal pairs each).
 * Every pair of distinct roots inside the same bank satisfies r_a . r_b in {0, -2} (never 1),
 * so each bank is a maximum-size 8-element independent set in the commutation graph Gamma_24.
 */
export const THREE_BANKS_16CELL: readonly [readonly number[], readonly number[], readonly number[]] = [
  [0, 1, 2, 3, 20, 21, 22, 23],
  [4, 5, 6, 7, 16, 17, 18, 19],
  [8, 9, 10, 11, 12, 13, 14, 15],
]

/**
 * Exact 6 + 6 + 6 split of the 18 downward cusp cones S \ L across the three 16-cell banks
 * (each bank contributes 2 cusp-layer facets in L and 6 pairwise non-commuting downward facets).
 */
export const THREE_BANKS_DOWNWARD_6: readonly [readonly number[], readonly number[], readonly number[]] = [
  [2, 3, 20, 21, 22, 23],
  [6, 7, 16, 17, 18, 19],
  [10, 11, 12, 13, 14, 15],
]

export function slotBankIndex(slot: number): 0 | 1 | 2 {
  if (slot < 0 || slot >= 24) {
    throw new Error(`Invalid 24-cell slot ${slot}`)
  }
  if (slot <= 3 || slot >= 20) return 0
  if ((slot >= 4 && slot <= 7) || (slot >= 16 && slot <= 19)) return 1
  return 2
}

export interface ThreeBankAuditReport {
  readonly bankSizes: readonly [number, number, number]
  readonly totalUniqueSlots: number
  readonly pairwiseDisjoint: boolean
  readonly allIntraBankOrthogonalOrAntipodal: boolean
  readonly intraBankAdjEdges: number
  readonly antipodalPairsPerBank: readonly [number, number, number]
  readonly downwardCountsPerBank: readonly [number, number, number]
  readonly layerCountsPerBank: readonly [number, number, number]
  readonly totalDownwardCones: number
  readonly downwardCrossBankCommutingPairs: number
  readonly downwardIntraBankCommutingPairs: number
}

export function auditThreeBankPartition(
  banks: readonly [readonly number[], readonly number[], readonly number[]] = THREE_BANKS_16CELL,
): ThreeBankAuditReport {
  const seen = new Set<number>()
  const slotToBank = new Map<number, number>()
  let pairwiseDisjoint = true
  let allOrthOrAnti = true
  let intraAdjEdges = 0
  const antipodalPairs: [number, number, number] = [0, 0, 0]
  const downwardCounts: [number, number, number] = [0, 0, 0]
  const layerCounts: [number, number, number] = [0, 0, 0]
  const layerSet = new Set<number>(CUSP_LAYER_FACETS)

  for (let b = 0; b < 3; b++) {
    const bank = at(banks, b)
    let anti = 0
    for (let i = 0; i < bank.length; i++) {
      const s = at(bank, i)
      if (seen.has(s)) pairwiseDisjoint = false
      seen.add(s)
      slotToBank.set(s, b)
      if (layerSet.has(s)) layerCounts[b] = at(layerCounts, b) + 1
      else downwardCounts[b] = at(downwardCounts, b) + 1
      for (let j = i + 1; j < bank.length; j++) {
        const t = at(bank, j)
        const dp = dot4(at(D4_ROOTS, s), at(D4_ROOTS, t))
        if (dp !== 0 && dp !== -2) allOrthOrAnti = false
        if (dp === -2) anti++
        if (at(at(ADJ24, s), t)) intraAdjEdges++
      }
    }
    antipodalPairs[b] = anti
  }

  let downwardCrossBankCommutingPairs = 0
  let downwardIntraBankCommutingPairs = 0
  for (let i = 0; i < DOWNWARD_CUSP_18.length; i++) {
    const a = at(DOWNWARD_CUSP_18, i)
    for (let j = i + 1; j < DOWNWARD_CUSP_18.length; j++) {
      const b = at(DOWNWARD_CUSP_18, j)
      if (at(at(ADJ24, a), b)) {
        if (slotToBank.get(a) === slotToBank.get(b)) {
          downwardIntraBankCommutingPairs++
        } else {
          downwardCrossBankCommutingPairs++
        }
      }
    }
  }

  return {
    bankSizes: [at(banks, 0).length, at(banks, 1).length, at(banks, 2).length],
    totalUniqueSlots: seen.size,
    pairwiseDisjoint,
    allIntraBankOrthogonalOrAntipodal: allOrthOrAnti,
    intraBankAdjEdges: intraAdjEdges,
    antipodalPairsPerBank: antipodalPairs,
    downwardCountsPerBank: downwardCounts,
    layerCountsPerBank: layerCounts,
    totalDownwardCones: downwardCounts[0] + downwardCounts[1] + downwardCounts[2],
    downwardCrossBankCommutingPairs,
    downwardIntraBankCommutingPairs,
  }
}

// =================================================================================================
// 1. POTTER FIXED-WIDTH STRUCTURE-CODE ALGEBRA & ISOMETRIC {3,4,3,4} COXETER WORD ENCODING
// =================================================================================================

export type CoxeterTreeEncoding = 'ternary-alt' | 'pentary-free' | 'hex-2step'

export function assertSafeCodeSpace(maxDepth: number, base: number): void {
  if (!Number.isInteger(maxDepth) || maxDepth < 1) {
    throw new Error(`maxDepth must be an integer >= 1, got ${maxDepth}`)
  }
  if (!Number.isInteger(base) || base < 2) {
    throw new Error(`base must be an integer >= 2, got ${base}`)
  }
  if (Math.pow(base, maxDepth) > Number.MAX_SAFE_INTEGER) {
    throw new Error(`base^maxDepth = ${base}^${maxDepth} exceeds Number.MAX_SAFE_INTEGER`)
  }
}

/**
 * Encodes a valid level-ordered path p = [d_0, ..., d_{k-1}] (1 <= d_i < base, k <= maxDepth)
 * into its fixed-width Potter structure code:
 *   code(p) = sum_{i=0}^{k-1} d_i * base^(maxDepth - 1 - i), zero-filled on the right.
 */
export function encodeStructureCode(
  path: readonly number[],
  maxDepth = 12,
  base = 16,
): number {
  assertSafeCodeSpace(maxDepth, base)
  if (path.length > maxDepth) {
    throw new Error(`Path length ${path.length} exceeds maxDepth ${maxDepth}`)
  }
  let code = 0
  let weight = Math.pow(base, maxDepth - 1)
  for (let i = 0; i < path.length; i++) {
    const d = at(path, i, 'structure path digit')
    if (!Number.isInteger(d) || d < 1 || d >= base) {
      throw new Error(`Invalid structure-code digit ${d} (must be in [1, ${base - 1}])`)
    }
    code += d * weight
    weight = Math.floor(weight / base)
  }
  return code
}

/**
 * Decodes a fixed-width Potter structure code back into its nonzero digit prefix array (`prefix`).
 * Throws if an embedded zero precedes a nonzero digit (malformed code).
 */
export function decodeStructureCode(
  code: number,
  maxDepth = 12,
  base = 16,
): number[] {
  assertSafeCodeSpace(maxDepth, base)
  const limit = Math.pow(base, maxDepth)
  if (!Number.isInteger(code) || code < 0 || code >= limit) {
    throw new Error(`Structure code ${code} out of range [0, ${limit})`)
  }
  const digits = new Array<number>(maxDepth)
  let rem = code
  for (let i = maxDepth - 1; i >= 0; i--) {
    digits[i] = rem % base
    rem = Math.floor(rem / base)
  }
  const out: number[] = []
  let seenZero = false
  for (let i = 0; i < maxDepth; i++) {
    const d = at(digits, i)
    if (d === 0) {
      seenZero = true
    } else {
      if (seenZero) {
        throw new Error(`Malformed structure code ${code}: nonzero digit after zero padding`)
      }
      out.push(d)
    }
  }
  return out
}

export function prefix(code: number, maxDepth = 12, base = 16): number[] {
  return decodeStructureCode(code, maxDepth, base)
}

export function structureCodeDepth(code: number, maxDepth = 12, base = 16): number {
  return decodeStructureCode(code, maxDepth, base).length
}

/** Potter Table 5-1 `fstcd`: first child's code (appends digit 1 at depth + 1), or null at maxDepth. */
export function fstcd(code: number, maxDepth = 12, base = 16): number | null {
  const p = decodeStructureCode(code, maxDepth, base)
  if (p.length >= maxDepth) return null
  return encodeStructureCode([...p, 1], maxDepth, base)
}

/** Potter Table 5-1 `prvcd`: left sibling's code (decrements rightmost nonzero digit), or null if leftmost/root. */
export function prvcd(code: number, maxDepth = 12, base = 16): number | null {
  const p = decodeStructureCode(code, maxDepth, base)
  if (p.length === 0) return null
  const last = at(p, p.length - 1)
  if (last <= 1) return null
  const next = p.slice()
  next[next.length - 1] = last - 1
  return encodeStructureCode(next, maxDepth, base)
}

/** Potter Table 5-1 `nxtcd`: right sibling's code (increments rightmost nonzero digit), or null if max/root. */
export function nxtcd(code: number, maxDepth = 12, base = 16): number | null {
  const p = decodeStructureCode(code, maxDepth, base)
  if (p.length === 0) return null
  const last = at(p, p.length - 1)
  if (last >= base - 1) return null
  const next = p.slice()
  next[next.length - 1] = last + 1
  return encodeStructureCode(next, maxDepth, base)
}

/**
 * Exact subtree upper bound for 1-wave range queries:
 *   prefix_of(u, v)  <==>  code(u) <= code(v) < subtreeUpperBound(code(u)).
 * Equals nxtcd(u) whenever the rightmost nonzero digit is < base - 1, and remains exact
 * even when the rightmost digit equals base - 1 or u is the root (code = 0).
 */
export function subtreeUpperBound(code: number, maxDepth = 12, base = 16): number {
  const depth = structureCodeDepth(code, maxDepth, base)
  return code + Math.pow(base, maxDepth - depth)
}

/** Potter Table 5-1 `trncd`: parent's code (zeroes rightmost nonzero digit; root maps to 0). */
export function trncd(code: number, maxDepth = 12, base = 16): number {
  const p = decodeStructureCode(code, maxDepth, base)
  if (p.length === 0) return 0
  return encodeStructureCode(p.slice(0, -1), maxDepth, base)
}

/** Potter Table 5-1 `trnacd`: root-ancestor's code (keeps only leftmost digit; root maps to 0). */
export function trnacd(code: number, maxDepth = 12, base = 16): number {
  const p = decodeStructureCode(code, maxDepth, base)
  if (p.length === 0) return 0
  return encodeStructureCode([at(p, 0)], maxDepth, base)
}

export function isPrefixPath(u: readonly number[], v: readonly number[]): boolean {
  if (u.length > v.length) return false
  for (let i = 0; i < u.length; i++) {
    if (at(u, i) !== at(v, i)) return false
  }
  return true
}

export function areIncomparablePaths(u: readonly number[], v: readonly number[]): boolean {
  return !isPrefixPath(u, v) && !isPrefixPath(v, u)
}

/**
 * Maps a Potter level-ordered path (1-indexed digits) into a canonical {3,4,3,4} Coxeter word
 * inside a pairwise non-commuting 6-generator downward bank subgroup:
 *   - Without `rootFacet`: uses Bank 0 downward generators I_0 \ L = {2, 3, 20, 21, 22, 23}.
 *   - With `rootFacet` in DOWNWARD_CUSP_18: prefixes `rootFacet` and walks strictly inside that
 *     cone's own 16-cell bank `THREE_BANKS_DOWNWARD_6[slotBankIndex(rootFacet)]` (0 intra-bank
 *     commutation edges), guaranteeing disjoint generator supports across banks and distinct first
 *     letters within each bank so all 18 cones produce globally unique reduced words in W(Gamma_24).
 * Encodings:
 *   - 'ternary-alt'  (digits 1..3): alternates two 3-element halves of the bank -> exact 1.000 stretch.
 *   - 'pentary-free' (digits 1..5, or 1..6 at depth 0 without rootFacet): non-backtracking -> exact 1.000 stretch.
 *   - 'hex-2step'    (digits 1..15): 2 non-backtracking steps in the bank per hex digit (25 slots).
 */
export function pathToCoxeterWord(
  path: readonly number[],
  encoding: CoxeterTreeEncoding = 'pentary-free',
  corruptNoAlternate = false,
  rootFacet?: number,
): number[] {
  let gens6: readonly number[] = INDEPENDENT_DOWNWARD_6
  if (rootFacet !== undefined) {
    if (!DOWNWARD_CUSP_18.includes(rootFacet)) {
      throw new Error(`rootFacet ${rootFacet} must belong to DOWNWARD_CUSP_18`)
    }
    gens6 = at(THREE_BANKS_DOWNWARD_6, slotBankIndex(rootFacet))
  }

  if (encoding === 'ternary-alt') {
    const halfA = rootFacet === undefined ? EVEN_TREE_GENS : gens6.slice(0, 3)
    const halfB = rootFacet === undefined ? ODD_TREE_GENS : gens6.slice(3, 6)
    const evenGens = rootFacet !== undefined && halfA.includes(rootFacet) ? halfB : halfA
    const oddGens = rootFacet !== undefined && halfA.includes(rootFacet) ? halfA : halfB
    const out: number[] = rootFacet !== undefined ? [rootFacet] : []
    for (let d = 0; d < path.length; d++) {
      const digit = at(path, d)
      if (digit < 1 || digit > 3) {
        throw new Error(`ternary-alt requires digits in 1..3, got ${digit}`)
      }
      const gens = corruptNoAlternate || d % 2 === 0 ? evenGens : oddGens
      out.push(at(gens, digit - 1))
    }
    return out
  }

  if (encoding === 'pentary-free') {
    const out: number[] = rootFacet !== undefined ? [rootFacet] : []
    let prev = rootFacet !== undefined ? rootFacet : -1
    for (let d = 0; d < path.length; d++) {
      const digit = at(path, d)
      if (corruptNoAlternate) {
        // Deliberate negative control: ignore prev so identical consecutive digits cancel s_a^2 = 1.
        const g = at(gens6, (digit - 1) % gens6.length)
        out.push(g)
        prev = g
        continue
      }
      if (d === 0 && rootFacet === undefined) {
        if (digit < 1 || digit > 6) {
          throw new Error(`pentary-free root digit must be in 1..6, got ${digit}`)
        }
        const g = at(gens6, digit - 1)
        out.push(g)
        prev = g
      } else {
        if (digit < 1 || digit > 5) {
          throw new Error(`pentary-free child digit must be in 1..5, got ${digit}`)
        }
        const choices = gens6.filter(g => g !== prev)
        const g = at(choices, digit - 1)
        out.push(g)
        prev = g
      }
    }
    return out
  }

  // 'hex-2step': encode each digit d in 1..15 into 2 consecutive non-backtracking letters in gens6.
  const out: number[] = rootFacet !== undefined ? [rootFacet] : []
  let prev = rootFacet !== undefined ? rootFacet : -1
  for (let d = 0; d < path.length; d++) {
    const digit = at(path, d)
    if (digit < 1 || digit > 15) {
      throw new Error(`hex-2step requires digits in 1..15, got ${digit}`)
    }
    const idx = digit - 1 // 0..14 inside 5*5 = 25 space
    const hi = Math.floor(idx / 5) // 0..2
    const lo = idx % 5 // 0..4
    const choices1 = corruptNoAlternate ? gens6 : gens6.filter(g => g !== prev)
    const g1 = at(choices1, hi)
    out.push(g1)
    prev = g1
    const choices2 = corruptNoAlternate ? gens6 : gens6.filter(g => g !== prev)
    const g2 = at(choices2, lo)
    out.push(g2)
    prev = g2
  }
  return out
}

// =================================================================================================
// 2. POTTER .cmp. 3-BIT COMPARISON OPERATOR (CH. 7) & STRUCTURE 1: PotterCoxeterKnowledgeTree
// =================================================================================================

export const POTTER_CMP = {
  FALSE: 0b000,
  GT: 0b001,
  EQ: 0b010,
  GE: 0b011,
  LT: 0b100,
  NE: 0b101,
  LE: 0b110,
  DC: 0b111,
} as const

export type PotterCmpCode = (typeof POTTER_CMP)[keyof typeof POTTER_CMP]

/** Evaluates Potter §7.2.2 3-bit .cmp. operator (lt=100, eq=010, gt=001) in one bitwise step. */
export function potterCmpEval(lhs: string | number, rhs: string | number, cmpCode: PotterCmpCode): boolean {
  const status = lhs < rhs ? 0b100 : lhs === rhs ? 0b010 : 0b001
  return (status & cmpCode) !== 0
}

export interface SemanticFact {
  readonly objectId: number
  readonly attribute: string
  readonly value: string
}

export interface KnowledgeCell {
  readonly physicalSlot: number
  readonly conceptId: number
  readonly label: string
  structureCode: number
  path: number[]
  coxeterWord: number[]
  active: boolean
}

export interface SubtreeQueryResult {
  readonly records: KnowledgeCell[]
  readonly parallelWaves: number
  readonly lowerBound: number
  readonly upperBound: number
}

export interface GraftResult {
  readonly graftedCount: number
  readonly physicalMoves: number
  readonly codeUpdates: number
  readonly parallelWaves: number
}

export interface InheritedFactResult {
  readonly attribute: string
  readonly value: string
  readonly originConceptId: number
  readonly originLabel: string
  readonly originCode: number
  readonly ancestorDistance: number
}

export interface KnowledgeTreeStretchAudit {
  readonly edgesChecked: number
  readonly meanStretch: number
  readonly maxStretch: number
  readonly allWordsReduced: boolean
}

export class PotterCoxeterKnowledgeTree {
  readonly maxDepth: number
  readonly base: number
  readonly encoding: CoxeterTreeEncoding
  readonly rootFacet: number | undefined
  private readonly cells: KnowledgeCell[] = []
  private readonly facts: SemanticFact[] = []
  private totalParallelWaves = 0
  private totalPhysicalMoves = 0

  constructor(
    maxDepth = 12,
    base = 16,
    encoding: CoxeterTreeEncoding = 'pentary-free',
    rootFacet?: number,
  ) {
    assertSafeCodeSpace(maxDepth, base)
    if (rootFacet !== undefined && !DOWNWARD_CUSP_18.includes(rootFacet)) {
      throw new Error(`rootFacet ${rootFacet} must belong to DOWNWARD_CUSP_18`)
    }
    this.maxDepth = maxDepth
    this.base = base
    this.encoding = encoding
    this.rootFacet = rootFacet
  }

  get totalSlots(): number {
    return this.cells.length
  }

  get activeCount(): number {
    let c = 0
    for (let i = 0; i < this.cells.length; i++) {
      if (at(this.cells, i).active) c++
    }
    return c
  }

  get holeCount(): number {
    return this.cells.length - this.activeCount
  }

  get parallelWavesExecuted(): number {
    return this.totalParallelWaves
  }

  get physicalMovesExecuted(): number {
    return this.totalPhysicalMoves
  }

  getAllCells(): readonly KnowledgeCell[] {
    return this.cells
  }

  getActiveCellsSorted(): KnowledgeCell[] {
    return this.cells
      .filter(c => c.active)
      .sort((a, b) => a.structureCode - b.structureCode)
  }

  insertConcept(
    conceptId: number,
    label: string,
    path: readonly number[],
    facts?: ReadonlyArray<{ readonly attribute: string; readonly value: string }>,
    corruptNoAlternate = false,
  ): KnowledgeCell {
    const code = encodeStructureCode(path, this.maxDepth, this.base)
    const word = pathToCoxeterWord(path, this.encoding, corruptNoAlternate, this.rootFacet)
    const slot = this.cells.length
    const cell: KnowledgeCell = {
      physicalSlot: slot,
      conceptId,
      label,
      structureCode: code,
      path: path.slice(),
      coxeterWord: word,
      active: true,
    }
    this.cells.push(cell)
    if (facts) {
      for (const f of facts) {
        this.facts.push({ objectId: conceptId, attribute: f.attribute, value: f.value })
      }
    }
    return cell
  }

  addFact(objectId: number, attribute: string, value: string): void {
    this.facts.push({ objectId, attribute, value })
  }

  findByCode(code: number): KnowledgeCell | undefined {
    this.totalParallelWaves += 1
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode === code) return c
    }
    return undefined
  }

  findByConceptId(conceptId: number): KnowledgeCell | undefined {
    this.totalParallelWaves += 1
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.conceptId === conceptId) return c
    }
    return undefined
  }

  /**
   * 1-wave parallel subtree range query:
   *   selects every active cell satisfying code >= nodeCode && code < subtreeUpperBound(nodeCode).
   */
  subtreeRangeQuery(
    nodeCode: number,
    opts?: { readonly corruptUpperDelta?: number },
  ): SubtreeQueryResult {
    const upper = subtreeUpperBound(nodeCode, this.maxDepth, this.base) + (opts?.corruptUpperDelta ?? 0)
    const matched: KnowledgeCell[] = []
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode >= nodeCode && c.structureCode < upper) {
        matched.push(c)
      }
    }
    matched.sort((a, b) => a.structureCode - b.structureCode)
    this.totalParallelWaves += 1
    return {
      records: matched,
      parallelWaves: 1,
      lowerBound: nodeCode,
      upperBound: upper,
    }
  }

  /**
   * Reversible cell release (Potter §5.11): flips active = false with ZERO physical data movement,
   * preserving reversible table slots and intentionally leaving holes.
   */
  releaseCell(code: number): { readonly released: boolean; readonly physicalMoves: number } {
    this.totalParallelWaves += 1
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode === code) {
        c.active = false
        return { released: true, physicalMoves: 0 }
      }
    }
    return { released: false, physicalMoves: 0 }
  }

  releaseSubtree(nodeCode: number): { readonly releasedCount: number; readonly physicalMoves: number } {
    const upper = subtreeUpperBound(nodeCode, this.maxDepth, this.base)
    let count = 0
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode >= nodeCode && c.structureCode < upper) {
        c.active = false
        count++
      }
    }
    this.totalParallelWaves += 1
    return { releasedCount: count, physicalMoves: 0 }
  }

  /**
   * Hole-skipping `nxtdex` (Potter §5.12): fused greater-than search + mindex over active cells.
   * Skips deleted holes of any span in 1 associative wave.
   */
  nxtdex(code: number): KnowledgeCell | undefined {
    this.totalParallelWaves += 1
    let best: KnowledgeCell | undefined
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode > code) {
        if (!best || c.structureCode < best.structureCode) {
          best = c
        }
      }
    }
    return best
  }

  /**
   * Hole-skipping `prvdex` (Potter §5.12): fused less-than search + maxdex over active cells.
   * Skips deleted holes of any span in 1 associative wave.
   */
  prvdex(code: number): KnowledgeCell | undefined {
    this.totalParallelWaves += 1
    let best: KnowledgeCell | undefined
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active && c.structureCode < code) {
        if (!best || c.structureCode > best.structureCode) {
          best = c
        }
      }
    }
    return best
  }

  /** Hole-skipping `sibdex` (Potter §5.12): returns both immediate surviving neighbors in 1 step. */
  sibdex(code: number): {
    readonly prev: KnowledgeCell | undefined
    readonly next: KnowledgeCell | undefined
    readonly parallelWaves: number
  } {
    this.totalParallelWaves += 1
    let prev: KnowledgeCell | undefined
    let next: KnowledgeCell | undefined
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (!c.active) continue
      if (c.structureCode < code && (!prev || c.structureCode > prev.structureCode)) {
        prev = c
      } else if (c.structureCode > code && (!next || c.structureCode < next.structureCode)) {
        next = c
      }
    }
    return { prev, next, parallelWaves: 1 }
  }

  /**
   * Negative control: naive direct `nxtcd` lookup without hole-skipping.
   * Fails whenever the immediate right sibling code was released (leaving a hole).
   */
  naiveNextByNxtcd(code: number): KnowledgeCell | undefined {
    const nextCode = nxtcd(code, this.maxDepth, this.base)
    if (nextCode === null) return undefined
    return this.findByCode(nextCode)
  }

  /**
   * Zero-move runtime subtree grafting (`receiving || [targetPrefix] inserted`):
   * Rewrites ONLY the structure-code, path, and Coxeter-word fields of already-resident cells
   * (identified by physicalSlot), executing ZERO physical row moves (`physicalMoves === 0`).
   * Optionally releases any existing active subtree under `targetPrefix` first (Potter §5.11).
   */
  graftExistingCellsInPlace(
    targetPrefix: readonly number[],
    insertedSlots: ReadonlyArray<{ readonly physicalSlot: number; readonly relativePath: readonly number[] }>,
    opts?: { readonly releaseTargetFirst?: boolean },
  ): GraftResult {
    if (opts?.releaseTargetFirst) {
      const targetCode = encodeStructureCode(targetPrefix, this.maxDepth, this.base)
      this.releaseSubtree(targetCode)
    }
    for (const item of insertedSlots) {
      const cell = at(this.cells, item.physicalSlot, 'graft physicalSlot')
      const combinedPath = [...targetPrefix, ...item.relativePath]
      cell.path = combinedPath
      cell.structureCode = encodeStructureCode(combinedPath, this.maxDepth, this.base)
      cell.coxeterWord = pathToCoxeterWord(combinedPath, this.encoding, false, this.rootFacet)
      cell.active = true
    }
    this.totalParallelWaves += 1
    return {
      graftedCount: insertedSlots.length,
      physicalMoves: 0,
      codeUpdates: insertedSlots.length,
      parallelWaves: 1,
    }
  }

  /**
   * Grafts new subtree specs under `targetPrefix` (allocating fresh table slots without moving
   * any existing cell). Optionally releases the replaced target subtree first.
   */
  graftSubtree(
    targetPrefix: readonly number[],
    insertedSpecs: ReadonlyArray<{
      readonly conceptId: number
      readonly label: string
      readonly relativePath: readonly number[]
      readonly facts?: ReadonlyArray<{ readonly attribute: string; readonly value: string }>
    }>,
    opts?: { readonly releaseTargetFirst?: boolean },
  ): GraftResult {
    if (opts?.releaseTargetFirst) {
      const targetCode = encodeStructureCode(targetPrefix, this.maxDepth, this.base)
      this.releaseSubtree(targetCode)
    }
    for (const spec of insertedSpecs) {
      const combinedPath = [...targetPrefix, ...spec.relativePath]
      this.insertConcept(spec.conceptId, spec.label, combinedPath, spec.facts)
    }
    this.totalParallelWaves += 1
    return {
      graftedCount: insertedSpecs.length,
      physicalMoves: 0,
      codeUpdates: insertedSpecs.length,
      parallelWaves: 1,
    }
  }

  /**
   * Parallel IS_A + property inheritance closure (Potter Fig. 5-35 / 5-36 semantic network):
   * Walks trncd ancestor codes of `nodeCode` and collects all semantic facts attached to the
   * node or any ancestor class in the hierarchy.
   */
  queryInheritedProperties(
    nodeCode: number,
    attributeFilter?: string,
  ): { readonly facts: InheritedFactResult[]; readonly ancestorChain: KnowledgeCell[]; readonly parallelWaves: number } {
    const ancestorCodes: number[] = []
    let cur = nodeCode
    while (true) {
      ancestorCodes.push(cur)
      if (cur === 0) break
      const parent = trncd(cur, this.maxDepth, this.base)
      if (parent === cur) break
      cur = parent
    }

    const activeByCode = new Map<number, KnowledgeCell>()
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active) activeByCode.set(c.structureCode, c)
    }

    const ancestorChain: KnowledgeCell[] = []
    const ancestorDepthById = new Map<number, { readonly cell: KnowledgeCell; readonly dist: number }>()
    for (let d = 0; d < ancestorCodes.length; d++) {
      const cell = activeByCode.get(at(ancestorCodes, d))
      if (cell) {
        ancestorChain.push(cell)
        ancestorDepthById.set(cell.conceptId, { cell, dist: d })
      }
    }

    const inherited: InheritedFactResult[] = []
    for (let i = 0; i < this.facts.length; i++) {
      const f = at(this.facts, i)
      const anc = ancestorDepthById.get(f.objectId)
      if (!anc) continue
      if (attributeFilter !== undefined && f.attribute !== attributeFilter) continue
      inherited.push({
        attribute: f.attribute,
        value: f.value,
        originConceptId: anc.cell.conceptId,
        originLabel: anc.cell.label,
        originCode: anc.cell.structureCode,
        ancestorDistance: anc.dist,
      })
    }

    inherited.sort((a, b) =>
      a.ancestorDistance !== b.ancestorDistance
        ? a.ancestorDistance - b.ancestorDistance
        : a.attribute.localeCompare(b.attribute) || a.value.localeCompare(b.value),
    )
    const waves = ancestorChain.length + 1
    this.totalParallelWaves += waves
    return { facts: inherited, ancestorChain, parallelWaves: waves }
  }

  /**
   * Subtree range query ANDed with Potter Ch. 7 `.cmp.` parallel attribute/value search
   * (returns every active concept in `rootCode`'s subtree that carries a matching fact or inherits
   * one from an ancestor in the ontology). Reports the exact associative wave count executed,
   * reconciled identically with `this.totalParallelWaves`.
   */
  querySubtreeByFact(
    rootCode: number,
    attribute: string,
    targetValue: string,
    cmpCode: PotterCmpCode = POTTER_CMP.EQ,
    includeInherited = false,
  ): { readonly matched: KnowledgeCell[]; readonly parallelWaves: number } {
    const wavesBefore = this.totalParallelWaves
    const sub = this.subtreeRangeQuery(rootCode)
    const matchingObjectIds = new Set<number>()
    for (let i = 0; i < this.facts.length; i++) {
      const f = at(this.facts, i)
      if (f.attribute === attribute && potterCmpEval(f.value, targetValue, cmpCode)) {
        matchingObjectIds.add(f.objectId)
      }
    }
    this.totalParallelWaves += 1

    let matched: KnowledgeCell[]
    if (!includeInherited) {
      matched = sub.records.filter(cell => matchingObjectIds.has(cell.conceptId))
    } else {
      const rootInh = this.queryInheritedProperties(rootCode, attribute)
      if (rootInh.facts.some(f => potterCmpEval(f.value, targetValue, cmpCode))) {
        matched = sub.records.slice()
      } else {
        const matchedSlots = new Set<number>()
        for (const cell of sub.records) {
          if (matchedSlots.has(cell.physicalSlot)) continue
          if (matchingObjectIds.has(cell.conceptId)) {
            const localSub = this.subtreeRangeQuery(cell.structureCode)
            for (const desc of localSub.records) {
              matchedSlots.add(desc.physicalSlot)
            }
          }
        }
        matched = sub.records.filter(cell => matchedSlots.has(cell.physicalSlot))
      }
    }
    const parallelWaves = this.totalParallelWaves - wavesBefore
    return { matched, parallelWaves }
  }

  /**
   * Verifies every active parent-child edge directly against the full W(Gamma_24) Cartier-Foata
   * reducer (`reduceCartierFoata`) and exact Coxeter distance (`coxeterDistance`).
   */
  verifyCoxeterTreeStretch(): KnowledgeTreeStretchAudit {
    const activeByCode = new Map<number, KnowledgeCell>()
    for (let i = 0; i < this.cells.length; i++) {
      const c = at(this.cells, i)
      if (c.active) activeByCode.set(c.structureCode, c)
    }

    const expectedPerEdge = this.encoding === 'hex-2step' ? 2 : 1
    let edgesChecked = 0
    let sumStretch = 0
    let maxStretch = 0
    let allWordsReduced = true

    for (const cell of activeByCode.values()) {
      const red = reduceCartierFoata(cell.coxeterWord)
      if (red.length !== cell.coxeterWord.length) {
        allWordsReduced = false
      }
      if (cell.path.length === 0) continue
      const parentCode = trncd(cell.structureCode, this.maxDepth, this.base)
      const parent = activeByCode.get(parentCode)
      if (!parent) continue
      const dist = coxeterDistance(parent.coxeterWord, cell.coxeterWord)
      const stretch =
        dist === expectedPerEdge && red.length === cell.coxeterWord.length
          ? 1.0
          : Math.max(2.0, Math.abs(dist - expectedPerEdge) + 2.0)
      edgesChecked++
      sumStretch += stretch
      if (stretch > maxStretch) maxStretch = stretch
    }

    return {
      edgesChecked,
      meanStretch: edgesChecked > 0 ? sumStretch / edgesChecked : 1.0,
      maxStretch: edgesChecked > 0 ? maxStretch : 1.0,
      allWordsReduced,
    }
  }
}

// =================================================================================================
// 3. STRUCTURE 2: DUAL-MODE HYPERBOLIC SEMANTIC DAG (POTTER §5.14)
// =================================================================================================

export interface DagConceptSpec {
  readonly conceptId: number
  readonly label: string
}

export interface DagEdgeSpec {
  readonly parentId: number
  readonly childId: number
}

export interface DagModeAEntry {
  readonly conceptId: number
  readonly label: string
  readonly path: number[]
  readonly structureCode: number
  readonly coxeterWord: CoxeterWord
}

export interface DagModeBEntry {
  readonly conceptId: number
  readonly label: string
  readonly minimalPath: number[]
  readonly minimalStructureCode: number
  readonly minimalCoxeterWord: CoxeterWord
  readonly pathCount: number
  readonly crossParentIds: number[]
}

export interface DagSubtreeQueryResult {
  readonly conceptIds: number[]
  readonly rawHitCount: number
  readonly associativeWaves: number
}

export interface DagTopologicalSortResult {
  readonly order: number[]
  readonly parallelWaves: number
  readonly valid: boolean
  readonly edgeViolations: number
}

export interface DagTelemetry {
  readonly nodeCount: number
  readonly edgeCount: number
  readonly rootCount: number
  readonly crossLinkCount: number
  readonly replicatedEntryCount: number
  readonly minimalEntryCount: number
  readonly replicationFactor: number
  readonly maxPathsPerNode: number
  readonly diamondNodeCount: number
  readonly modeASubtreeWaves: number
}

export class HyperbolicSemanticDag {
  readonly maxDepth: number
  readonly base: number
  readonly encoding: CoxeterTreeEncoding
  private readonly concepts = new Map<number, string>()
  private readonly childrenOf = new Map<number, number[]>()
  private readonly parentsOf = new Map<number, number[]>()
  private readonly edges: DagEdgeSpec[] = []
  private modeAEntries: DagModeAEntry[] = []
  private modeBEntries = new Map<number, DagModeBEntry>()
  private compiled = false

  constructor(
    maxDepth = 12,
    base = 16,
    encoding: CoxeterTreeEncoding = 'hex-2step',
  ) {
    assertSafeCodeSpace(maxDepth, base)
    this.maxDepth = maxDepth
    this.base = base
    this.encoding = encoding
  }

  addConcept(conceptId: number, label: string): void {
    this.concepts.set(conceptId, label)
    if (!this.childrenOf.has(conceptId)) this.childrenOf.set(conceptId, [])
    if (!this.parentsOf.has(conceptId)) this.parentsOf.set(conceptId, [])
    this.compiled = false
  }

  addEdge(parentId: number, childId: number): void {
    if (!this.concepts.has(parentId) || !this.concepts.has(childId)) {
      throw new Error(`DAG edge (${parentId} -> ${childId}) references unknown concept`)
    }
    const ch = this.childrenOf.get(parentId)!
    if (!ch.includes(childId)) {
      ch.push(childId)
      this.parentsOf.get(childId)!.push(parentId)
      this.edges.push({ parentId, childId })
      this.compiled = false
    }
  }

  /**
   * Compiles BOTH Mode A (universal-cover tree replication with shared conceptId) and Mode B
   * (lexicographically minimal structure code + Coxeter word with conceptId) simultaneously.
   */
  compile(): void {
    const roots = [...this.concepts.keys()]
      .filter(id => (this.parentsOf.get(id)?.length ?? 0) === 0)
      .sort((a, b) => a - b)

    const entriesA: DagModeAEntry[] = []
    const pathsPerNode = new Map<number, number[][]>()

    const dfs = (nodeId: number, path: number[]): void => {
      const label = this.concepts.get(nodeId)!
      const code = encodeStructureCode(path, this.maxDepth, this.base)
      const word = pathToCoxeterWord(path, this.encoding)
      entriesA.push({
        conceptId: nodeId,
        label,
        path: path.slice(),
        structureCode: code,
        coxeterWord: word,
      })
      let list = pathsPerNode.get(nodeId)
      if (!list) {
        list = []
        pathsPerNode.set(nodeId, list)
      }
      list.push(path.slice())

      const kids = (this.childrenOf.get(nodeId) ?? []).slice().sort((a, b) => a - b)
      if (kids.length >= this.base) {
        throw new Error(`DAG node ${nodeId} has ${kids.length} children >= base ${this.base}`)
      }
      for (let i = 0; i < kids.length; i++) {
        dfs(at(kids, i), [...path, i + 1])
      }
    }

    if (roots.length === 1) {
      dfs(at(roots, 0), [])
    } else {
      if (roots.length >= this.base) {
        throw new Error(`DAG has ${roots.length} roots >= base ${this.base}`)
      }
      for (let r = 0; r < roots.length; r++) {
        dfs(at(roots, r), [r + 1])
      }
    }

    entriesA.sort((a, b) => a.structureCode - b.structureCode)
    this.modeAEntries = entriesA

    this.modeBEntries = new Map()
    for (const [nodeId, label] of this.concepts.entries()) {
      const allPaths = pathsPerNode.get(nodeId) ?? []
      if (allPaths.length === 0) {
        throw new Error(`DAG concept ${nodeId} is unreachable from any root (cycle suspected)`)
      }
      // Choose lexicographically minimal structure code over all root-to-node paths.
      let bestPath = at(allPaths, 0)
      let bestCode = encodeStructureCode(bestPath, this.maxDepth, this.base)
      for (let i = 1; i < allPaths.length; i++) {
        const p = at(allPaths, i)
        const c = encodeStructureCode(p, this.maxDepth, this.base)
        if (c < bestCode) {
          bestCode = c
          bestPath = p
        }
      }
      const bestWord = reduceCartierFoata(pathToCoxeterWord(bestPath, this.encoding))
      const parents = (this.parentsOf.get(nodeId) ?? []).slice().sort((a, b) => a - b)
      this.modeBEntries.set(nodeId, {
        conceptId: nodeId,
        label,
        minimalPath: bestPath,
        minimalStructureCode: bestCode,
        minimalCoxeterWord: bestWord,
        pathCount: allPaths.length,
        crossParentIds: parents.length > 1 ? parents : [],
      })
    }
    this.compiled = true
  }

  private ensureCompiled(): void {
    if (!this.compiled) this.compile()
  }

  getModeAEntries(): readonly DagModeAEntry[] {
    this.ensureCompiled()
    return this.modeAEntries
  }

  getModeBEntries(): readonly DagModeBEntry[] {
    this.ensureCompiled()
    return [...this.modeBEntries.values()].sort(
      (a, b) => a.minimalStructureCode - b.minimalStructureCode,
    )
  }

  /**
   * Mode A reachable-descendant query: 1 associative range wave on any occurrence of `conceptId`
   * in the unfolded universal cover, deduplicated by shared `conceptId` (Potter §5.14).
   * Setting `corruptOmitIdDedup: true` exposes the negative control where diamond-reachable concepts
   * are double-counted without `id` deduplication.
   */
  queryReachableModeA(
    conceptId: number,
    opts?: { readonly corruptOmitIdDedup?: boolean },
  ): DagSubtreeQueryResult {
    this.ensureCompiled()
    const anchor = this.modeAEntries.find(e => e.conceptId === conceptId)
    if (!anchor) {
      throw new Error(`DAG concept ${conceptId} not found`)
    }
    const lo = anchor.structureCode
    const hi = subtreeUpperBound(lo, this.maxDepth, this.base)
    const rawIds: number[] = []
    const seen = new Set<number>()
    for (let i = 0; i < this.modeAEntries.length; i++) {
      const e = at(this.modeAEntries, i)
      if (e.structureCode >= lo && e.structureCode < hi) {
        rawIds.push(e.conceptId)
        seen.add(e.conceptId)
      }
    }
    const ids = opts?.corruptOmitIdDedup ? rawIds : [...seen].sort((a, b) => a - b)
    return {
      conceptIds: ids,
      rawHitCount: rawIds.length,
      associativeWaves: 1,
    }
  }

  /**
   * Mode B reachable-descendant query: starts from the minimal canonical range, then expands
   * cross-linked DAG edges by conceptId in parallel associative waves until fixed point.
   */
  queryReachableModeB(conceptId: number): DagSubtreeQueryResult {
    this.ensureCompiled()
    const anchor = this.modeBEntries.get(conceptId)
    if (!anchor) {
      throw new Error(`DAG concept ${conceptId} not found`)
    }
    const visited = new Set<number>()
    const lo = anchor.minimalStructureCode
    const hi = subtreeUpperBound(lo, this.maxDepth, this.base)
    let frontier: number[] = []
    for (const e of this.modeBEntries.values()) {
      if (e.minimalStructureCode >= lo && e.minimalStructureCode < hi) {
        if (!visited.has(e.conceptId)) {
          visited.add(e.conceptId)
          frontier.push(e.conceptId)
        }
      }
    }
    let waves = 1
    while (frontier.length > 0) {
      const nextFrontier: number[] = []
      for (const u of frontier) {
        for (const v of this.childrenOf.get(u) ?? []) {
          if (!visited.has(v)) {
            visited.add(v)
            nextFrontier.push(v)
          }
        }
      }
      if (nextFrontier.length > 0) waves++
      frontier = nextFrontier
    }
    const ids = [...visited].sort((a, b) => a - b)
    return {
      conceptIds: ids,
      rawHitCount: ids.length,
      associativeWaves: waves,
    }
  }

  /**
   * Parallel parent-listed (`plisted`) topological dependency sort (Potter §5.14, Figs. 5-41..43):
   * Each parallel wave emits every unlisted node whose parents are all listed (`plisted = true`)
   * in deterministic minimal structure-code order, proving 0 edge violations on every acyclic DAG.
   */
  topologicalSortPlisted(opts?: { readonly corruptReverse?: boolean }): DagTopologicalSortResult {
    this.ensureCompiled()
    const remainingParents = new Map<number, number>()
    const listed = new Set<number>()
    const allIds = [...this.concepts.keys()].sort((a, b) => {
      const ca = this.modeBEntries.get(a)!.minimalStructureCode
      const cb = this.modeBEntries.get(b)!.minimalStructureCode
      return ca - cb || a - b
    })

    for (const id of allIds) {
      remainingParents.set(id, (this.parentsOf.get(id) ?? []).length)
    }

    const order: number[] = []
    let waves = 0
    while (listed.size < allIds.length) {
      const ready: number[] = []
      for (const id of allIds) {
        if (!listed.has(id) && (remainingParents.get(id) ?? 0) === 0) {
          ready.push(id)
        }
      }
      if (ready.length === 0) {
        break
      }
      waves++
      for (const id of ready) {
        listed.add(id)
        order.push(id)
      }
      for (const id of ready) {
        for (const ch of this.childrenOf.get(id) ?? []) {
          remainingParents.set(ch, (remainingParents.get(ch) ?? 1) - 1)
        }
      }
    }

    const finalOrder = opts?.corruptReverse ? order.slice().reverse() : order
    const pos = new Map<number, number>()
    for (let i = 0; i < finalOrder.length; i++) {
      pos.set(at(finalOrder, i), i)
    }
    let edgeViolations = 0
    for (const e of this.edges) {
      const pu = pos.get(e.parentId)
      const pv = pos.get(e.childId)
      if (pu === undefined || pv === undefined || pu >= pv) {
        edgeViolations++
      }
    }
    const valid = finalOrder.length === this.concepts.size && edgeViolations === 0
    return { order: finalOrder, parallelWaves: waves, valid, edgeViolations }
  }

  telemetry(): DagTelemetry {
    this.ensureCompiled()
    const nodeCount = this.concepts.size
    const rootCount = [...this.concepts.keys()].filter(
      id => (this.parentsOf.get(id)?.length ?? 0) === 0,
    ).length
    const treeEdges = Math.max(0, nodeCount - rootCount)
    const crossLinkCount = Math.max(0, this.edges.length - treeEdges)
    let maxPaths = 0
    let diamondNodes = 0
    for (const e of this.modeBEntries.values()) {
      if (e.pathCount > maxPaths) maxPaths = e.pathCount
      if (e.pathCount >= 2) diamondNodes++
    }
    return {
      nodeCount,
      edgeCount: this.edges.length,
      rootCount,
      crossLinkCount,
      replicatedEntryCount: this.modeAEntries.length,
      minimalEntryCount: this.modeBEntries.size,
      replicationFactor: nodeCount > 0 ? this.modeAEntries.length / nodeCount : 1.0,
      maxPathsPerNode: maxPaths,
      diamondNodeCount: diamondNodes,
      modeASubtreeWaves: 1,
    }
  }
}

// =================================================================================================
// 4. STRUCTURE 3: 24-CELL 3-BANK HYPERBOLIC PREFIX SKETCH (ThreeBankPrefixSketch)
// =================================================================================================

export type Trit = -1 | 0 | 1

export interface SketchRecord {
  readonly conceptId: number
  readonly path: number[]
  readonly tags: string[]
  readonly dockWord: readonly Trit[] // length 24, partitioned into 3 disjoint 16-cell banks of 8
}

export interface LcaBracketResult {
  readonly bank0Match: boolean
  readonly bank1Match: boolean
  readonly bank2Match: boolean
  readonly overlapScore24: number
  readonly lcaDepthLowerBound: number
  readonly lcaDepthUpperBound: number
  readonly exactLcaDepth: number
  readonly bracketSound: boolean
}

function encodeEightTrits(hash: number): readonly Trit[] {
  const out: Trit[] = new Array<Trit>(8)
  let x = hash >>> 0
  for (let i = 0; i < 8; i++) {
    const r = x % 3
    out[i] = r === 0 ? -1 : r === 1 ? 0 : 1
    x = Math.floor(x / 3)
    if (i === 4) {
      x = mixU32(hash ^ 0x517cc1b7)
    }
  }
  return out
}

export function pathLcpLength(a: readonly number[], b: readonly number[]): number {
  const lim = Math.min(a.length, b.length)
  let k = 0
  while (k < lim && at(a, k) === at(b, k)) k++
  return k
}

/**
 * 24-Cell 3-Bank Hyperbolic Prefix Sketch:
 * Stores 3 hierarchical tiers inside the 3 pairwise disjoint 16-cell banks of every 24-cell dock:
 *   - Bank 0 (slots 0,1,2,3,20,21,22,23): Root-Domain fingerprint (prefix up to `tier0Depth`)
 *   - Bank 1 (slots 4,5,6,7,16,17,18,19): Intermediate-Taxon fingerprint (prefix up to `tier1Depth`)
 *   - Bank 2 (slots 8,9,10,11,12,13,14,15): Leaf-Signature fingerprint (full path + semantic tags)
 *
 * Guarantees 0% false negatives on Tier-0 and Tier-1 masked broadcast recall and O(1) sound LCA
 * depth bracketing in a single 24-slot ternary comparison.
 */
export class ThreeBankPrefixSketch {
  readonly tier0Depth: number
  readonly tier1Depth: number
  private readonly records: SketchRecord[] = []
  private readonly byId = new Map<number, SketchRecord>()
  private readonly corruptOverlapBanks: boolean

  constructor(
    tier0Depth = 2,
    tier1Depth = 5,
    opts?: { readonly corruptOverlapBanks?: boolean },
  ) {
    if (tier0Depth < 1 || tier1Depth <= tier0Depth) {
      throw new Error(`Expected 1 <= tier0Depth < tier1Depth, got ${tier0Depth}, ${tier1Depth}`)
    }
    this.tier0Depth = tier0Depth
    this.tier1Depth = tier1Depth
    this.corruptOverlapBanks = opts?.corruptOverlapBanks ?? false
  }

  get size(): number {
    return this.records.length
  }

  encodeTier0(path: readonly number[]): readonly Trit[] {
    const p0 = path.slice(0, this.tier0Depth)
    return encodeEightTrits(hashIntSeq(p0, 0x1001))
  }

  encodeTier1(path: readonly number[]): readonly Trit[] {
    const p1 = path.slice(0, this.tier1Depth)
    return encodeEightTrits(hashIntSeq(p1, 0x2002))
  }

  encodeTier2(path: readonly number[], tags: readonly string[]): readonly Trit[] {
    let h = hashIntSeq(path, 0x3003)
    const sortedTags = tags.slice().sort()
    for (const tag of sortedTags) {
      h = mixU32(h ^ hashString(tag, 0x4004))
    }
    return encodeEightTrits(h)
  }

  buildDockWord(path: readonly number[], tags: readonly string[] = []): Trit[] {
    const word: Trit[] = new Array<Trit>(24).fill(0)
    const t0 = this.encodeTier0(path)
    const t1 = this.encodeTier1(path)
    const t2 = this.encodeTier2(path, tags)

    const b0 = THREE_BANKS_16CELL[0]
    const b1 = this.corruptOverlapBanks ? THREE_BANKS_16CELL[0] : THREE_BANKS_16CELL[1]
    const b2 = THREE_BANKS_16CELL[2]

    for (let i = 0; i < 8; i++) word[at(b0, i)] = at(t0, i)
    for (let i = 0; i < 8; i++) word[at(b1, i)] = at(t1, i)
    for (let i = 0; i < 8; i++) word[at(b2, i)] = at(t2, i)
    return word
  }

  insert(conceptId: number, path: readonly number[], tags: readonly string[] = []): SketchRecord {
    const rec: SketchRecord = {
      conceptId,
      path: path.slice(),
      tags: tags.slice(),
      dockWord: this.buildDockWord(path, tags),
    }
    this.records.push(rec)
    this.byId.set(conceptId, rec)
    return rec
  }

  private bankMatches(word: readonly Trit[], bankIdx: 0 | 1 | 2, targetTrits: readonly Trit[]): boolean {
    const slots = at(THREE_BANKS_16CELL, bankIdx)
    for (let i = 0; i < 8; i++) {
      if (at(word, at(slots, i)) !== at(targetTrits, i)) return false
    }
    return true
  }

  /** 1-wave Bank-0 masked broadcast filter (root-domain cohort). */
  queryTier0Cohort(rootPrefix: readonly number[]): {
    readonly candidates: SketchRecord[]
    readonly pruningRatio: number
    readonly parallelWaves: number
  } {
    if (rootPrefix.length !== this.tier0Depth) {
      throw new Error(
        `queryTier0Cohort requires prefix length ${this.tier0Depth}, got ${rootPrefix.length}`,
      )
    }
    const t0 = this.encodeTier0(rootPrefix)
    const candidates: SketchRecord[] = []
    for (let i = 0; i < this.records.length; i++) {
      const r = at(this.records, i)
      if (this.bankMatches(r.dockWord, 0, t0)) {
        candidates.push(r)
      }
    }
    const pruningRatio =
      candidates.length > 0 ? this.records.length / candidates.length : this.records.length
    return { candidates, pruningRatio, parallelWaves: 1 }
  }

  /** 1-wave Bank-0 + Bank-1 masked broadcast filter (intermediate-taxon cohort). */
  queryTier1Cohort(taxonPrefix: readonly number[]): {
    readonly candidates: SketchRecord[]
    readonly pruningRatio: number
    readonly parallelWaves: number
  } {
    if (taxonPrefix.length !== this.tier1Depth) {
      throw new Error(
        `queryTier1Cohort requires prefix length ${this.tier1Depth}, got ${taxonPrefix.length}`,
      )
    }
    const t0 = this.encodeTier0(taxonPrefix)
    const t1 = this.encodeTier1(taxonPrefix)
    const candidates: SketchRecord[] = []
    for (let i = 0; i < this.records.length; i++) {
      const r = at(this.records, i)
      if (this.bankMatches(r.dockWord, 0, t0) && this.bankMatches(r.dockWord, 1, t1)) {
        candidates.push(r)
      }
    }
    const pruningRatio =
      candidates.length > 0 ? this.records.length / candidates.length : this.records.length
    return { candidates, pruningRatio, parallelWaves: 1 }
  }

  /** 1-wave full 24-slot semantic-overlap recall returning top-k matches by 24-slot exact agreement. */
  querySemanticOverlap(
    path: readonly number[],
    tags: readonly string[] = [],
    topK = 10,
  ): Array<{ readonly record: SketchRecord; readonly matchingSlots: number; readonly banksMatched: number }> {
    const qWord = this.buildDockWord(path, tags)
    const scored: Array<{ readonly record: SketchRecord; readonly matchingSlots: number; readonly banksMatched: number }> = []
    for (let i = 0; i < this.records.length; i++) {
      const r = at(this.records, i)
      let matchSlots = 0
      for (let s = 0; s < 24; s++) {
        if (at(r.dockWord, s) === at(qWord, s)) matchSlots++
      }
      let banksMatched = 0
      for (let b = 0; b < 3; b++) {
        const slots = at(THREE_BANKS_16CELL, b)
        let allEq = true
        for (let j = 0; j < 8; j++) {
          if (at(r.dockWord, at(slots, j)) !== at(qWord, at(slots, j))) {
            allEq = false
            break
          }
        }
        if (allEq) banksMatched++
      }
      scored.push({ record: r, matchingSlots: matchSlots, banksMatched })
    }
    scored.sort(
      (a, b) =>
        b.banksMatched - a.banksMatched ||
        b.matchingSlots - a.matchingSlots ||
        a.record.conceptId - b.record.conceptId,
    )
    return scored.slice(0, topK)
  }

  /**
   * O(1) hierarchical LCA depth-bracket classifier using a single 24-slot comparison across the
   * 3 disjoint 16-cell banks. Because matching prefixes ALWAYS match their bank sketches, a
   * mismatch at Bank 0 guarantees LCA depth < tier0Depth, and a mismatch at Bank 1 guarantees
   * LCA depth < tier1Depth (exact soundness!).
   */
  classifyLcaBracket(conceptIdA: number, conceptIdB: number): LcaBracketResult {
    const a = this.byId.get(conceptIdA)
    const b = this.byId.get(conceptIdB)
    if (!a || !b) {
      throw new Error(`Sketch concept not found: ${conceptIdA}, ${conceptIdB}`)
    }
    const checkBank = (bankIdx: 0 | 1 | 2): boolean => {
      const slots = at(THREE_BANKS_16CELL, bankIdx)
      for (let i = 0; i < 8; i++) {
        const s = at(slots, i)
        if (at(a.dockWord, s) !== at(b.dockWord, s)) return false
      }
      return true
    }
    const bank0Match = checkBank(0)
    const bank1Match = checkBank(1)
    const bank2Match = checkBank(2)
    let overlapScore24 = 0
    for (let s = 0; s < 24; s++) {
      if (at(a.dockWord, s) === at(b.dockWord, s)) overlapScore24++
    }

    const exactLcaDepth = pathLcpLength(a.path, b.path)
    const maxPossible = Math.min(a.path.length, b.path.length)

    // Sound upper bound from bank mismatches (guaranteed 0 false negatives for non-overlapping banks):
    //   !bank0Match => exactLcaDepth < tier0Depth
    //   bank0Match && !bank1Match => exactLcaDepth < tier1Depth
    const lcaDepthLowerBound = 0
    const lcaDepthUpperBound = !bank0Match
      ? Math.min(maxPossible, this.tier0Depth - 1)
      : !bank1Match
        ? Math.min(maxPossible, this.tier1Depth - 1)
        : maxPossible

    const bracketSound =
      exactLcaDepth >= lcaDepthLowerBound && exactLcaDepth <= lcaDepthUpperBound

    return {
      bank0Match,
      bank1Match,
      bank2Match,
      overlapScore24,
      lcaDepthLowerBound,
      lcaDepthUpperBound,
      exactLcaDepth,
      bracketSound,
    }
  }
}

// =================================================================================================
// 5. STRUCTURE 4: MULTI-ASSOCIATOR MASC CONE SCHEDULER (18 DOWNWARD CUSP CONES OF {3,4,3,4})
// =================================================================================================

export interface MascQuery {
  readonly queryId: number
  readonly targetConeFacet: number // must be one of the 18 facets in DOWNWARD_CUSP_18
  readonly targetSubtreeCode: number
}

export interface MascWaveExecution {
  readonly waveIndex: number
  readonly dispatched: ReadonlyArray<{
    readonly streamId: number
    readonly queryId: number
    readonly coneFacet: number
    readonly matchedCount: number
  }>
  readonly collisionsInWave: number
}

export interface MascScheduleReport {
  readonly streamCount: number
  readonly totalCones: number
  readonly totalQueries: number
  readonly sequentialWaves: number
  readonly parallelWaves: number
  readonly speedup: number
  readonly totalCollisions: number
  readonly streamQueryCounts: number[]
  readonly coneAssignments: ReadonlyArray<readonly number[]>
  readonly waveLog: MascWaveExecution[]
  readonly matchedCountsByQuery: Map<number, number>
}

export class MascConeScheduler {
  readonly streamCount: number
  private readonly coneToStream = new Map<number, number>()
  private readonly streamCones: number[][]
  private readonly corruptOverlapCones: boolean

  constructor(
    streamCount: number,
    opts?: { readonly corruptOverlapCones?: boolean },
  ) {
    if (!Number.isInteger(streamCount) || streamCount < 1 || streamCount > 18) {
      throw new Error(`MASC streamCount must be in 1..18, got ${streamCount}`)
    }
    this.streamCount = streamCount
    this.corruptOverlapCones = opts?.corruptOverlapCones ?? false
    this.streamCones = Array.from({ length: streamCount }, () => [])

    // Bank-aligned round-robin partition of the exact 18 downward cusp cones (6 + 6 + 6).
    const orderedCones = [
      ...THREE_BANKS_DOWNWARD_6[0],
      ...THREE_BANKS_DOWNWARD_6[1],
      ...THREE_BANKS_DOWNWARD_6[2],
    ]
    for (let i = 0; i < orderedCones.length; i++) {
      const facet = at(orderedCones, i)
      const stream = i % streamCount
      this.coneToStream.set(facet, stream)
      at(this.streamCones, stream).push(facet)
    }

    if (this.corruptOverlapCones && streamCount >= 2) {
      // Negative control: intentionally assign cone 0's facet to BOTH stream 0 and stream 1.
      const sharedFacet = at(orderedCones, 0)
      at(this.streamCones, 1).push(sharedFacet)
    }
  }

  getStreamAssignments(): ReadonlyArray<readonly number[]> {
    return this.streamCones
  }

  /**
   * Maps any concept path (with 1-indexed root branch in 1..18, or arbitrary integer key)
   * onto one of the exact 18 downward cusp cones of {3,4,3,4}.
   */
  static coneForIndex(index: number): number {
    const idx = ((index % 18) + 18) % 18
    return at(DOWNWARD_CUSP_18, idx)
  }

  /**
   * Executes a batch of concurrent knowledge queries across K associative instruction streams.
   * Each wave dispatches at most 1 query per stream inside that stream's exclusively owned
   * downward cones; verifies zero inter-cone routing collisions under valid partitioning.
   */
  executeBatch(
    queries: readonly MascQuery[],
    coneTrees: ReadonlyMap<number, PotterCoxeterKnowledgeTree>,
  ): MascScheduleReport {
    const queues: MascQuery[][] = Array.from({ length: this.streamCount }, () => [])
    const streamQueryCounts = new Array<number>(this.streamCount).fill(0)

    let sharedSeen = 0
    for (let i = 0; i < queries.length; i++) {
      const q = at(queries, i)
      if (!DOWNWARD_CUSP_18.includes(q.targetConeFacet)) {
        throw new Error(`Query ${q.queryId} targets non-downward facet ${q.targetConeFacet}`)
      }
      let stream = this.coneToStream.get(q.targetConeFacet)!
      if (this.corruptOverlapCones && this.streamCount >= 2 && q.targetConeFacet === at(THREE_BANKS_DOWNWARD_6[0], 0)) {
        // Negative control: route alternating queries for the shared cone to stream 0 and stream 1.
        stream = sharedSeen % 2
        sharedSeen++
      }
      at(queues, stream).push(q)
      streamQueryCounts[stream] = at(streamQueryCounts, stream) + 1
    }

    const waveLog: MascWaveExecution[] = []
    const matchedCountsByQuery = new Map<number, number>()
    let totalCollisions = 0
    let waveIndex = 0

    while (queues.some(q => q.length > 0)) {
      const activeCones = new Set<number>()
      let collisionsInWave = 0
      const dispatched: Array<{
        readonly streamId: number
        readonly queryId: number
        readonly coneFacet: number
        readonly matchedCount: number
      }> = []

      for (let s = 0; s < this.streamCount; s++) {
        const q = at(queues, s).shift()
        if (!q) continue
        if (activeCones.has(q.targetConeFacet)) {
          collisionsInWave++
        }
        activeCones.add(q.targetConeFacet)
        const tree = coneTrees.get(q.targetConeFacet)
        const matchedCount = tree ? tree.subtreeRangeQuery(q.targetSubtreeCode).records.length : 0
        matchedCountsByQuery.set(q.queryId, matchedCount)
        dispatched.push({
          streamId: s,
          queryId: q.queryId,
          coneFacet: q.targetConeFacet,
          matchedCount,
        })
      }

      totalCollisions += collisionsInWave
      waveLog.push({ waveIndex, dispatched, collisionsInWave })
      waveIndex++
    }

    const sequentialWaves = queries.length
    const parallelWaves = waveLog.length
    const speedup = parallelWaves > 0 ? sequentialWaves / parallelWaves : 1.0

    return {
      streamCount: this.streamCount,
      totalCones: DOWNWARD_CUSP_18.length,
      totalQueries: queries.length,
      sequentialWaves,
      parallelWaves,
      speedup,
      totalCollisions,
      streamQueryCounts,
      coneAssignments: this.streamCones,
      waveLog,
      matchedCountsByQuery,
    }
  }
}

/** Convenience helper verifying canonical Coxeter word uniqueness across a collection of paths. */
export function verifyUniqueCoxeterWords(
  paths: ReadonlyArray<readonly number[]>,
  encoding: CoxeterTreeEncoding = 'pentary-free',
  rootFacet?: number,
): { readonly total: number; readonly uniqueCount: number; readonly allReduced: boolean } {
  const keys = new Set<string>()
  let allReduced = true
  for (const p of paths) {
    const w = pathToCoxeterWord(p, encoding, false, rootFacet)
    const r = reduceCartierFoata(w)
    if (r.length !== w.length) allReduced = false
    keys.add(coxeterWordKey(r))
  }
  return { total: paths.length, uniqueCount: keys.size, allReduced }
}
