// Reversible Hyperbolic Interaction Nets on {3,4,3,4}:
//   1. Typed half-edge HyperbolicInteractionNet engine (FREE, CON/LAM/APP, DUP, SUP, ERA, REF,
//      NUM, OP2, SWI, CTOR, ZX_Z, ZX_X) with multi-strategy reduction and maximal-wave parallelism.
//   2. Full lambda-calculus + REF + NUM/OP2/SWI + CTOR AST compiler and readback collapser
//      (Church 2^2 = 4 in exact 14 interactions, 2^3 = 8, 3^2 = 9, Scott numeral arithmetic &
//      factorial, recursive REF list map/fold, parallel binary-tree bend/fold sums).
//   3. Dynamic {3,4,3,4} O^+(4,1; Z) BigInt Coxeter coordinate allocator:
//      - 1-hop non-backtracking <S_6> bank spawning for trees, REF unfolds, ERA splits, CTORs,
//      - 1-hop native W(Gamma_24) cross-frame commuting-facet squares (60 downward squares) for
//        dynamic K_{2,2} 4-cycles (CON-DUP / DUP-SUP commutation), avoiding the <S_6> tree wall,
//      - zero-table Cartier-Foata geodesic shortening for bypassed wires + matched flat Z^2/Z^3
//        dynamic grid congestion comparators.
//   4. Coupled Reversible (Net, WakeSink) engine emitting a minimal WakeRecord into an unoccupied
//      outward cusp generator (>= 18^D) on every rewrite rule, with exact rewindStep() / rewindAll()
//      proving 100% bit-for-bit graph, port, label, payload, and O^+(4,1; Z) coordinate restoration.
//   5. Exact Z[zeta_9][1/6] qutrit ZX-interaction-net tensor evaluator (6-tuple BigInt cyclotomic
//      arithmetic mod Phi_9(x) = x^6 + x^3 + 1, zero floating-point drift) verifying spider fusion,
//      Hadamard color change, CON-DUP bialgebra, 3-wire qutrit Hopf disconnection vs 2-wire
//      non-disconnecting antipode, non-Clifford T_3 circuit simplification, and 24-port D_4 dock
//      embedding across the 3 disjoint 8-slot 16-cell banks.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.

import {
  ADJ24,
  CUSP_LAYER_FACETS,
  D4_ROOTS,
  DOWNWARD_CUSP_18,
  INDEPENDENT_DOWNWARD_6,
  coxeterDistance,
  coxeterWordKey,
  reduceCartierFoata,
  type CoxeterWord,
} from './hyperbolic-runtime'

// =================================================================================================
// 0. BOUNDS HELPER, DETERMINISTIC SPLITMIX64, AND EXACT O^+(4,1; Z) {3,4,3,4} GEOMETRY
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export class SplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & 0xffff_ffff_ffff_ffffn
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58_476d_1ce4_e5b9n) & 0xffff_ffff_ffff_ffffn
    z = ((z ^ (z >> 27n)) * 0x94d0_49bb_1331_11ebn) & 0xffff_ffff_ffff_ffffn
    return (z ^ (z >> 31n)) & 0xffff_ffff_ffff_ffffn
  }

  nextIndex(bound: number): number {
    if (bound <= 0) throw new Error(`SplitMix64.nextIndex requires bound > 0, got ${bound}`)
    return Number(this.nextU64() % BigInt(bound))
  }
}

export type Vec5 = readonly [bigint, bigint, bigint, bigint, bigint]

export const FACET_NORMALS: readonly Vec5[] = D4_ROOTS.map(r => [
  BigInt(r[0]),
  BigInt(r[1]),
  BigInt(r[2]),
  BigInt(r[3]),
  1n,
])

export const BASE_CENTER: Vec5 = [0n, 0n, 0n, 0n, 1n]
export const CUSP_VERTEX: Vec5 = [1n, 0n, 0n, 0n, 1n]

export const THREE_BANKS_16CELL: readonly [
  readonly number[],
  readonly number[],
  readonly number[],
] = [
  [0, 1, 2, 3, 20, 21, 22, 23],
  [4, 5, 6, 7, 16, 17, 18, 19],
  [8, 9, 10, 11, 12, 13, 14, 15],
]

export const THREE_BANKS_DOWNWARD_6: readonly [
  readonly number[],
  readonly number[],
  readonly number[],
] = [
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

export function twiceB(x: Vec5, y: Vec5): bigint {
  return 2n * (x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] - x[4] * y[4])
}

export function reflectVec(facetIdx: number, x: Vec5): Vec5 {
  const n = at(FACET_NORMALS, facetIdx, 'FACET_NORMALS')
  const pairing = twiceB(n, x)
  return [
    x[0] - pairing * n[0],
    x[1] - pairing * n[1],
    x[2] - pairing * n[2],
    x[3] - pairing * n[3],
    x[4] - pairing * n[4],
  ]
}

export function applyWordToBase(word: CoxeterWord): Vec5 {
  let v: Vec5 = BASE_CENTER
  for (let i = word.length - 1; i >= 0; i--) {
    v = reflectVec(at(word, i, 'word'), v)
  }
  return v
}

export function vec5Equals(a: Vec5, b: Vec5): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4]
}

export function vec5Key(v: Vec5): string {
  return `${v[0]},${v[1]},${v[2]},${v[3]},${v[4]}`
}

/**
 * Exact 60 unordered cross-frame commuting-facet pairs (a < b) strictly inside DOWNWARD_CUSP_18
 * satisfying r_a . r_b = 1 (adj24[a][b] = true) and bank(a) != bank(b).
 * Each pair defines a native K_{2,2} 4-cycle (g, g F_a, g F_b, g F_a F_b = g F_b F_a) in W(Gamma_24)
 * with exact 1-hop dilation (2 B = -6) on all 4 internal edges.
 */
export const DOWNWARD_COMMUTING_PAIRS_60: readonly (readonly [number, number])[] = (() => {
  const out: [number, number][] = []
  for (let i = 0; i < DOWNWARD_CUSP_18.length; i++) {
    const a = at(DOWNWARD_CUSP_18, i)
    for (let j = i + 1; j < DOWNWARD_CUSP_18.length; j++) {
      const b = at(DOWNWARD_CUSP_18, j)
      if (at(at(ADJ24, a), b)) {
        out.push([a, b])
      }
    }
  }
  return out
})()

export function computeCuspShells(maxD: number, corruptBranching = false): bigint[] {
  interface FVec {
    readonly a0: bigint
    readonly a1: bigint
    readonly a2: bigint
    readonly a3: bigint
  }
  const zero: FVec = { a0: 0n, a1: 0n, a2: 0n, a3: 0n }
  const hist: FVec[] = [{ a0: 1n, a1: 0n, a2: 0n, a3: 0n }]
  for (let r = 1; r <= maxD; r++) {
    const v1 = hist[r - 1] ?? zero
    const v2 = hist[r - 2] ?? zero
    const v3 = hist[r - 3] ?? zero
    if (corruptBranching && r >= 2) {
      hist.push({
        a0: 0n,
        a1: v1.a0 + v1.a1 + v1.a2 + v1.a3,
        a2: v2.a0 + v2.a1 + v2.a2 + v2.a3,
        a3: v3.a0 + v3.a1 + v3.a2 + v3.a3,
      })
    } else {
      hist.push({
        a0: 0n,
        a1: v1.a0 + 15n * v1.a1 + 44n * v1.a2 + 36n * v1.a3,
        a2: v2.a0 + 19n * v2.a1 + 63n * v2.a2 + 54n * v2.a3,
        a3: v3.a0 + 21n * v3.a1 + 75n * v3.a2 + 68n * v3.a3,
      })
    }
  }
  return hist.map(v => v.a0 + 18n * v.a1 + 60n * v.a2 + 52n * v.a3)
}

export function auditTreeSubgroupK22Obstruction(
  gens: readonly number[] = INDEPENDENT_DOWNWARD_6,
): {
  readonly commutingPairsInSubgroup: number
  readonly minCyclePerimeterInTree: number
  readonly minMaxEdgeDilationInTree: number
  readonly k22UnitDilationPossible: boolean
} {
  let commuting = 0
  for (let i = 0; i < gens.length; i++) {
    for (let j = i + 1; j < gens.length; j++) {
      if (at(at(ADJ24, at(gens, i)), at(gens, j))) commuting++
    }
  }
  // In a tree (0 commuting pairs -> girth infinity), test all spanning 4-vertex tree topologies
  // (star and path) over all 4! vertex labelings of K_{2,2} = ({a1,a2}, {b1,b2}):
  // Star: center 0 connected to 1,2,3; Path: 0-1-2-3.
  const starDist = [
    [0, 1, 1, 1],
    [1, 0, 2, 2],
    [1, 2, 0, 2],
    [1, 2, 2, 0],
  ]
  const pathDist = [
    [0, 1, 2, 3],
    [1, 0, 1, 2],
    [2, 1, 0, 1],
    [3, 2, 1, 0],
  ]
  let minPerim = Number.POSITIVE_INFINITY
  let minMaxEdge = Number.POSITIVE_INFINITY
  const perms: number[][] = []
  const buildPerms = (cur: number[], rem: number[]): void => {
    if (rem.length === 0) {
      perms.push(cur)
      return
    }
    for (let i = 0; i < rem.length; i++) {
      buildPerms([...cur, at(rem, i)], [...rem.slice(0, i), ...rem.slice(i + 1)])
    }
  }
  buildPerms([], [0, 1, 2, 3])
  for (const distMat of [starDist, pathDist]) {
    for (const p of perms) {
      const a1 = at(p, 0)
      const a2 = at(p, 1)
      const b1 = at(p, 2)
      const b2 = at(p, 3)
      const d1 = at(at(distMat, a1), b1)
      const d2 = at(at(distMat, a1), b2)
      const d3 = at(at(distMat, a2), b1)
      const d4 = at(at(distMat, a2), b2)
      const perim = d1 + d2 + d3 + d4
      const maxE = Math.max(d1, d2, d3, d4)
      if (perim < minPerim) minPerim = perim
      if (maxE < minMaxEdge) minMaxEdge = maxE
    }
  }
  return {
    commutingPairsInSubgroup: commuting,
    minCyclePerimeterInTree: minPerim,
    minMaxEdgeDilationInTree: minMaxEdge,
    k22UnitDilationPossible: commuting > 0,
  }
}

// =================================================================================================
// 1. MATCHED FLAT Z^2 AND Z^3 DYNAMIC GRID COORDINATE ALLOCATORS
// =================================================================================================

export type Grid2 = readonly [number, number]
export type Grid3 = readonly [number, number, number]

function grid2Key(p: Grid2): string {
  return `${p[0]},${p[1]}`
}

function grid3Key(p: Grid3): string {
  return `${p[0]},${p[1]},${p[2]}`
}

export function manhattan2(a: Grid2, b: Grid2): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
}

export function manhattan3(a: Grid3, b: Grid3): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])
}

export class DynamicFlatGrid2 {
  private readonly occupied = new Set<string>()
  private readonly shellQueue: Grid2[] = [[0, 0]]
  private shellRadius = 0
  private cursor = 0

  private expandShell(): void {
    this.shellRadius++
    const r = this.shellRadius
    for (let dx = -r; dx <= r; dx++) {
      const rem = r - Math.abs(dx)
      this.shellQueue.push([dx, rem])
      if (rem !== 0) this.shellQueue.push([dx, -rem])
    }
  }

  allocateNear(anchor: Grid2): Grid2 {
    const dirs: readonly Grid2[] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]
    for (const d of dirs) {
      const cand: Grid2 = [anchor[0] + d[0], anchor[1] + d[1]]
      const k = grid2Key(cand)
      if (!this.occupied.has(k)) {
        this.occupied.add(k)
        return cand
      }
    }
    while (true) {
      while (this.cursor >= this.shellQueue.length) this.expandShell()
      const cand = at(this.shellQueue, this.cursor++)
      const k = grid2Key(cand)
      if (!this.occupied.has(k)) {
        this.occupied.add(k)
        return cand
      }
    }
  }

  mark(p: Grid2): void {
    this.occupied.add(grid2Key(p))
  }

  release(p: Grid2): void {
    this.occupied.delete(grid2Key(p))
  }

  getCursor(): number {
    return this.cursor
  }

  setCursor(c: number): void {
    this.cursor = c
  }

  clone(): DynamicFlatGrid2 {
    const copy = new DynamicFlatGrid2()
    for (const k of this.occupied) copy.occupied.add(k)
    copy.shellRadius = this.shellRadius
    copy.cursor = this.cursor
    copy.shellQueue.length = 0
    for (const p of this.shellQueue) copy.shellQueue.push([p[0], p[1]])
    return copy
  }
}

export class DynamicFlatGrid3 {
  private readonly occupied = new Set<string>()
  private readonly shellQueue: Grid3[] = [[0, 0, 0]]
  private shellRadius = 0
  private cursor = 0

  private expandShell(): void {
    this.shellRadius++
    const r = this.shellRadius
    for (let dx = -r; dx <= r; dx++) {
      const rem1 = r - Math.abs(dx)
      for (let dy = -rem1; dy <= rem1; dy++) {
        const dz = rem1 - Math.abs(dy)
        this.shellQueue.push([dx, dy, dz])
        if (dz !== 0) this.shellQueue.push([dx, dy, -dz])
      }
    }
  }

  allocateNear(anchor: Grid3): Grid3 {
    const dirs: readonly Grid3[] = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ]
    for (const d of dirs) {
      const cand: Grid3 = [anchor[0] + d[0], anchor[1] + d[1], anchor[2] + d[2]]
      const k = grid3Key(cand)
      if (!this.occupied.has(k)) {
        this.occupied.add(k)
        return cand
      }
    }
    while (true) {
      while (this.cursor >= this.shellQueue.length) this.expandShell()
      const cand = at(this.shellQueue, this.cursor++)
      const k = grid3Key(cand)
      if (!this.occupied.has(k)) {
        this.occupied.add(k)
        return cand
      }
    }
  }

  mark(p: Grid3): void {
    this.occupied.add(grid3Key(p))
  }

  release(p: Grid3): void {
    this.occupied.delete(grid3Key(p))
  }

  getCursor(): number {
    return this.cursor
  }

  setCursor(c: number): void {
    this.cursor = c
  }

  clone(): DynamicFlatGrid3 {
    const copy = new DynamicFlatGrid3()
    for (const k of this.occupied) copy.occupied.add(k)
    copy.shellRadius = this.shellRadius
    copy.cursor = this.cursor
    copy.shellQueue.length = 0
    for (const p of this.shellQueue) copy.shellQueue.push([p[0], p[1], p[2]])
    return copy
  }
}

// =================================================================================================
// 2. TYPED HALF-EDGE HYPERBOLIC INTERACTION NET + DYNAMIC {3,4,3,4} ALLOCATOR + REVERSIBLE WAKE
// =================================================================================================

export type AgentKind =
  | 'FREE'
  | 'CON'
  | 'DUP'
  | 'SUP'
  | 'ERA'
  | 'REF'
  | 'NUM'
  | 'OP2'
  | 'SWI'
  | 'CTOR'
  | 'ZX_Z'
  | 'ZX_X'

export type ConRole = 'CON' | 'LAM' | 'APP'
export type Op2Kind = 'add' | 'sub' | 'mul' | 'mod3'

export interface PortRef {
  readonly nodeId: number
  readonly port: number
}

export interface AgentNode {
  readonly id: number
  readonly kind: AgentKind
  readonly label: number // DUP/SUP label (0 for CON/others)
  readonly name: string // FREE name, CTOR tag, REF fnId
  readonly conRole: ConRole
  readonly numVal: bigint
  readonly op: Op2Kind | null
  readonly leftVal: bigint | null // non-null when OP2 has absorbed left NUM (arity 2: port 0=right, port 1=res)
  readonly ctorArity: number
  readonly phase9: number // 0..8 for ZX_Z / ZX_X
  readonly ports: (PortRef | null)[]
  readonly coordWord: readonly number[]
  readonly coordCenter: Vec5
  readonly flat2: Grid2
  readonly flat3: Grid3
}

export interface ExternalPortBackup {
  readonly nodeId: number
  readonly port: number
  readonly prevTarget: PortRef | null
}

export interface WakeRecord {
  readonly step: number
  readonly rule: string
  readonly sinkWord: readonly number[]
  readonly sinkCenter: Vec5
  readonly prevNextId: number
  readonly prevNextDupLabel: number
  readonly prevClosedLoops: number
  readonly prevCommSquaresUsed: number
  readonly prevTreeSpawnsUsed: number
  readonly prevWakeCursor: number
  readonly prevTreeCursor: number
  readonly prevTotalAllocated: number
  readonly prevK22Max: number
  readonly prevFlat2Cursor: number
  readonly prevFlat3Cursor: number
  readonly destroyed: readonly [AgentNode, AgentNode]
  readonly createdIds: readonly number[]
  readonly externalBackups: readonly ExternalPortBackup[]
}

export interface NetStats {
  readonly steps: number
  readonly activeNodes: number
  readonly totalAllocated: number
  readonly closedLoops: number
  readonly commSquaresUsed: number
  readonly treeSpawnsUsed: number
  readonly wakeRecords: number
  readonly ruleCounts: Readonly<Record<string, number>>
}

export interface DilationSummary {
  readonly edgesMeasured: number
  readonly hypMeanDilation: number
  readonly hypMaxDilation: number
  readonly z2MeanDilation: number
  readonly z2MaxDilation: number
  readonly z3MeanDilation: number
  readonly z3MaxDilation: number
  readonly k22SquaresPlaced: number
  readonly k22InternalMaxDilation: number
  readonly allHyperboloidExact: boolean
  readonly uniqueActiveCoords: boolean
}

export type ReductionStrategy = 'fifo' | 'lifo' | 'min_id' | 'max_id' | 'shuffle' | 'wave_parallel'

export interface MutateConfig {
  readonly recordWake?: boolean
  readonly trackGeometry?: boolean
  readonly corruptSkipK22Square?: boolean
  readonly corruptRewindDropExternal?: boolean
  readonly corruptDupLabelCollision?: boolean
}

function cloneNode(n: AgentNode): AgentNode {
  return {
    id: n.id,
    kind: n.kind,
    label: n.label,
    name: n.name,
    conRole: n.conRole,
    numVal: n.numVal,
    op: n.op,
    leftVal: n.leftVal,
    ctorArity: n.ctorArity,
    phase9: n.phase9,
    ports: n.ports.map(p => (p === null ? null : { nodeId: p.nodeId, port: p.port })),
    coordWord: n.coordWord.slice(),
    coordCenter: [n.coordCenter[0], n.coordCenter[1], n.coordCenter[2], n.coordCenter[3], n.coordCenter[4]],
    flat2: [n.flat2[0], n.flat2[1]],
    flat3: [n.flat3[0], n.flat3[1], n.flat3[2]],
  }
}

export function agentArity(kind: AgentKind, leftVal: bigint | null, ctorArity: number): number {
  switch (kind) {
    case 'FREE':
    case 'ERA':
    case 'REF':
    case 'NUM':
      return 1
    case 'OP2':
      return leftVal === null ? 3 : 2
    case 'CON':
    case 'DUP':
    case 'SUP':
    case 'SWI':
      return 3
    case 'ZX_Z':
    case 'ZX_X':
      return ctorArity > 0 ? 1 + ctorArity : 3
    case 'CTOR':
      return 1 + ctorArity
  }
}

export function evalOp2(op: Op2Kind, a: bigint, b: bigint): bigint {
  switch (op) {
    case 'add':
      return a + b
    case 'sub':
      return a - b
    case 'mul':
      return a * b
    case 'mod3': {
      const r = (a + b) % 3n
      return r < 0n ? r + 3n : r
    }
  }
}

/**
 * Generates a unique, non-backtracking Coxeter word inside Bank 2 (for wake sink, strictly
 * disjoint from Bank 0 primary compute tree and tracked in occupiedWords so zero collisions
 * ever occur with any compute cell or K_{2,2} square).
 * Encoding integer index k >= 1 in base-5 non-backtracking digits inside THREE_BANKS_DOWNWARD_6[2].
 */
function encodeWakeWord(idx: number): number[] {
  const bank2 = THREE_BANKS_DOWNWARD_6[2] // [10, 11, 12, 13, 14, 15]
  // Prefix with facet 10 (Bank 2) and encode idx in base 5 avoiding immediate repeats:
  const word: number[] = [at(bank2, 0)]
  let rem = idx + 1
  let prev = 0
  while (rem > 0) {
    const d = rem % 5
    rem = Math.floor(rem / 5)
    const choice = d >= prev ? d + 1 : d
    word.push(at(bank2, choice))
    prev = choice
  }
  return reduceCartierFoata(word)
}

export interface RefDefinition {
  readonly fnId: string
  readonly expr: TermExpr
}

export class HyperbolicInteractionNet {
  nextId = 1
  nextDupLabel = 1
  steps = 0
  closedLoops = 0
  commSquaresUsed = 0
  treeSpawnsUsed = 0
  totalAllocated = 0
  k22InternalMaxDilation = 0
  readonly nodes = new Map<number, AgentNode>()
  readonly occupiedCompute = new Map<string, number>() // coxeterWordKey -> nodeId
  readonly occupiedWake = new Set<string>()
  readonly wakeSink: WakeRecord[] = []
  readonly defs = new Map<string, TermExpr>()
  readonly ruleCounts = new Map<string, number>()
  readonly flat2 = new DynamicFlatGrid2()
  readonly flat3 = new DynamicFlatGrid3()
  private wakeCursor = 0
  private treeCursor = 0
  private readonly mutate: MutateConfig

  constructor(mutate: MutateConfig = {}) {
    this.mutate = mutate
  }

  registerDef(fnId: string, expr: TermExpr): void {
    this.defs.set(fnId, expr)
  }

  private isCoordFree(w: CoxeterWord): boolean {
    const k = coxeterWordKey(w)
    return !this.occupiedCompute.has(k) && !this.occupiedWake.has(k)
  }

  private allocateTreeWord(anchorWord: CoxeterWord): number[] {
    // 1. Try 1-hop non-backtracking step in parent's bank (exact 1-hop dilation!)
    const lastFacet = anchorWord.length > 0 ? at(anchorWord, anchorWord.length - 1) : -1
    const bankIdx = lastFacet >= 0 ? slotBankIndex(lastFacet) : 0
    const bankGens = at(THREE_BANKS_DOWNWARD_6, bankIdx)
    for (let i = 0; i < bankGens.length; i++) {
      const f = at(bankGens, i)
      if (f === lastFacet) continue
      const cand = reduceCartierFoata([...anchorWord, f])
      if (cand.length === anchorWord.length + 1 && this.isCoordFree(cand)) {
        this.treeSpawnsUsed++
        return cand
      }
    }
    // 2. Try any of the 18 downward cusp generators at 1 hop
    for (let i = 0; i < DOWNWARD_CUSP_18.length; i++) {
      const f = at(DOWNWARD_CUSP_18, i)
      if (f === lastFacet) continue
      const cand = reduceCartierFoata([...anchorWord, f])
      if (cand.length === anchorWord.length + 1 && this.isCoordFree(cand)) {
        this.treeSpawnsUsed++
        return cand
      }
    }
    // 3. Fallback: deterministic non-backtracking Bank-0 tree address (never collides)
    while (true) {
      const idx = this.treeCursor++
      const bank0 = THREE_BANKS_DOWNWARD_6[0]
      const w: number[] = []
      let rem = idx + 1
      let prev = -1
      while (rem > 0) {
        const mod = prev === -1 ? 6 : 5
        const d = rem % mod
        rem = Math.floor(rem / mod)
        const choice = prev !== -1 && d >= prev ? d + 1 : d
        w.push(at(bank0, choice))
        prev = choice
      }
      const red = reduceCartierFoata(w)
      if (this.isCoordFree(red)) {
        this.treeSpawnsUsed++
        return red
      }
    }
  }

  /**
   * Allocates a native W(Gamma_24) cross-frame commuting-facet square:
   *   (g, g F_a, g F_b, g F_a F_b = g F_b F_a)
   * where (f_a, f_b) is drawn from DOWNWARD_COMMUTING_PAIRS_60 (adj24[f_a][f_b] = true).
   * Guarantees exact 1-hop dilation on all 4 internal K_{2,2} edges!
   */
  private allocateCommutingSquare(
    anchorWord: CoxeterWord,
  ): readonly [number[], number[], number[], number[]] {
    if (this.mutate.corruptSkipK22Square) {
      // Mutant control: force allocation strictly inside tree subgroup <S_6> (breaks 1-hop K_{2,2})
      const base = this.allocateTreeWord(anchorWord)
      const bank0 = THREE_BANKS_DOWNWARD_6[0]
      const last = base.length > 0 ? at(base, base.length - 1) : -1
      const avail = bank0.filter(f => f !== last)
      const f0 = at(avail, 0)
      const f1 = at(avail, 1)
      const w0 = base
      const w1 = reduceCartierFoata([...base, f0])
      const w2 = reduceCartierFoata([...base, f1])
      const w3 = reduceCartierFoata([...w1, f1])
      return [w0, w1, w2, w3]
    }

    const tryAnchor = (base: CoxeterWord): readonly [number[], number[], number[], number[]] | null => {
      if (!this.isCoordFree(base)) return null
      for (let i = 0; i < DOWNWARD_COMMUTING_PAIRS_60.length; i++) {
        const pair = at(DOWNWARD_COMMUTING_PAIRS_60, i)
        const fa = pair[0]
        const fb = pair[1]
        const wA = reduceCartierFoata([...base, fa])
        if (wA.length !== base.length + 1 || !this.isCoordFree(wA)) continue
        const wB = reduceCartierFoata([...base, fb])
        if (wB.length !== base.length + 1 || !this.isCoordFree(wB)) continue
        const wAB = reduceCartierFoata([...base, fa, fb])
        if (wAB.length !== base.length + 2 || !this.isCoordFree(wAB)) continue
        // Verify distinctness of all 4 corners
        const k0 = coxeterWordKey(base)
        const kA = coxeterWordKey(wA)
        const kB = coxeterWordKey(wB)
        const kAB = coxeterWordKey(wAB)
        if (k0 === kA || k0 === kB || k0 === kAB || kA === kB || kA === kAB || kB === kAB) continue
        this.commSquaresUsed++
        return [base.slice(), wA, wB, wAB]
      }
      return null
    }

    const direct = tryAnchor(anchorWord)
    if (direct !== null) return direct

    // Step 1 hop outward from anchorWord along a free downward generator and retry
    for (let i = 0; i < DOWNWARD_CUSP_18.length; i++) {
      const f = at(DOWNWARD_CUSP_18, i)
      const candBase = reduceCartierFoata([...anchorWord, f])
      if (candBase.length === anchorWord.length + 1) {
        const sq = tryAnchor(candBase)
        if (sq !== null) return sq
      }
    }

    // Guaranteed free fallback anchor in Bank 0
    while (true) {
      const base = this.allocateTreeWord(anchorWord)
      const sq = tryAnchor(base)
      if (sq !== null) return sq
    }
  }

  private allocateWakeWord(): number[] {
    while (true) {
      const w = encodeWakeWord(this.wakeCursor++)
      if (this.isCoordFree(w)) {
        return w
      }
    }
  }

  addNode(spec: {
    readonly kind: AgentKind
    readonly label?: number
    readonly name?: string
    readonly conRole?: ConRole
    readonly numVal?: bigint
    readonly op?: Op2Kind | null
    readonly leftVal?: bigint | null
    readonly ctorArity?: number
    readonly phase9?: number
    readonly anchorWord?: CoxeterWord
    readonly explicitWord?: CoxeterWord
    readonly anchorFlat2?: Grid2
    readonly anchorFlat3?: Grid3
  }): number {
    const id = this.nextId++
    const leftVal = spec.leftVal ?? null
    const ctorArity = spec.ctorArity ?? 0
    const arity = agentArity(spec.kind, leftVal, ctorArity)
    const ports: (PortRef | null)[] = new Array<PortRef | null>(arity).fill(null)

    const trackGeom = this.mutate.trackGeometry !== false
    let coordWord: number[]
    let finalCenter: Vec5
    let flat2: Grid2
    let flat3: Grid3
    if (trackGeom) {
      if (spec.explicitWord !== undefined) {
        coordWord = reduceCartierFoata(spec.explicitWord)
      } else if (this.nodes.size === 0 && this.occupiedCompute.size === 0 && !this.occupiedWake.has('')) {
        coordWord = []
      } else {
        coordWord = this.allocateTreeWord(spec.anchorWord ?? [])
      }
      const k = coxeterWordKey(coordWord)
      if (this.occupiedCompute.has(k) || this.occupiedWake.has(k)) {
        coordWord = this.allocateTreeWord(coordWord)
      }
      finalCenter = applyWordToBase(coordWord)
      const finalKey = coxeterWordKey(coordWord)
      this.occupiedCompute.set(finalKey, id)
      flat2 = this.flat2.allocateNear(spec.anchorFlat2 ?? [0, 0])
      flat3 = this.flat3.allocateNear(spec.anchorFlat3 ?? [0, 0, 0])
    } else {
      coordWord = []
      finalCenter = BASE_CENTER
      flat2 = [0, 0]
      flat3 = [0, 0, 0]
    }

    const node: AgentNode = {
      id,
      kind: spec.kind,
      label: spec.label ?? 0,
      name: spec.name ?? '',
      conRole: spec.conRole ?? 'CON',
      numVal: spec.numVal ?? 0n,
      op: spec.op ?? null,
      leftVal,
      ctorArity,
      phase9: ((spec.phase9 ?? 0) % 9 + 9) % 9,
      ports,
      coordWord,
      coordCenter: finalCenter,
      flat2,
      flat3,
    }
    this.nodes.set(id, node)
    this.totalAllocated++
    return id
  }

  wire(aId: number, aPort: number, bId: number, bPort: number): void {
    const a = this.nodes.get(aId)
    const b = this.nodes.get(bId)
    if (!a || !b) throw new Error(`wire: missing node ${aId} or ${bId}`)
    if (aPort < 0 || aPort >= a.ports.length) throw new Error(`wire: bad port ${aId}.${aPort}`)
    if (bPort < 0 || bPort >= b.ports.length) throw new Error(`wire: bad port ${bId}.${bPort}`)
    a.ports[aPort] = { nodeId: bId, port: bPort }
    b.ports[bPort] = { nodeId: aId, port: aPort }
  }

  private removeNode(node: AgentNode): void {
    this.nodes.delete(node.id)
    const k = coxeterWordKey(node.coordWord)
    if (this.occupiedCompute.get(k) === node.id) {
      this.occupiedCompute.delete(k)
    }
    this.flat2.release(node.flat2)
    this.flat3.release(node.flat3)
  }

  private moveEndpoint(oldNode: AgentNode, oldPort: number, newNodeId: number, newPort: number): void {
    const tgt = oldNode.ports[oldPort] ?? null
    oldNode.ports[oldPort] = null
    const newNode = this.nodes.get(newNodeId)
    if (!newNode) throw new Error(`moveEndpoint: missing newNode ${newNodeId}`)
    if (tgt === null) {
      newNode.ports[newPort] = null
      return
    }
    const tgtNode = this.nodes.get(tgt.nodeId)
    if (!tgtNode) throw new Error(`moveEndpoint: missing target ${tgt.nodeId}`)
    newNode.ports[newPort] = { nodeId: tgt.nodeId, port: tgt.port }
    tgtNode.ports[tgt.port] = { nodeId: newNodeId, port: newPort }
  }

  private spliceAnnihilatePorts(a: AgentNode, aPort: number, b: AgentNode, bPort: number): void {
    const r1 = a.ports[aPort] ?? null
    const r2 = b.ports[bPort] ?? null
    a.ports[aPort] = null
    b.ports[bPort] = null
    if (r1 === null || r2 === null) return
    if (r1.nodeId === b.id && r1.port === bPort && r2.nodeId === a.id && r2.port === aPort) {
      this.closedLoops++
      return
    }
    const n1 = this.nodes.get(r1.nodeId)
    const n2 = this.nodes.get(r2.nodeId)
    if (!n1 || !n2) throw new Error(`spliceAnnihilatePorts: missing endpoint`)
    n1.ports[r1.port] = { nodeId: r2.nodeId, port: r2.port }
    n2.ports[r2.port] = { nodeId: r1.nodeId, port: r1.port }
  }

  private bumpRuleCount(rule: string): void {
    this.ruleCounts.set(rule, (this.ruleCounts.get(rule) ?? 0) + 1)
  }

  findActivePairs(): [number, number][] {
    const out: [number, number][] = []
    for (const node of this.nodes.values()) {
      if (node.kind === 'FREE') continue
      const p0 = node.ports[0] ?? null
      if (p0 === null || p0.port !== 0) continue
      if (node.id >= p0.nodeId) continue
      const other = this.nodes.get(p0.nodeId)
      if (!other || other.kind === 'FREE') continue
      out.push([node.id, other.id])
    }
    out.sort((x, y) => (x[0] !== y[0] ? x[0] - y[0] : x[1] - y[1]))
    return out
  }

  verifyWiringInvariant(): boolean {
    for (const [id, node] of this.nodes.entries()) {
      if (node.id !== id) return false
      if (twiceB(node.coordCenter, node.coordCenter) !== -2n) return false
      for (let p = 0; p < node.ports.length; p++) {
        const ref = node.ports[p] ?? null
        if (ref === null) return false
        const other = this.nodes.get(ref.nodeId)
        if (!other) return false
        const back = other.ports[ref.port] ?? null
        if (!back || back.nodeId !== id || back.port !== p) return false
      }
    }
    return true
  }

  /**
   * Executes one exact local active-pair rewrite on (idA, idB) and emits a minimal WakeRecord
   * into an unoccupied outward cusp cell so rewindStep() restores the prior state bit-for-bit.
   */
  reduceActivePair(idA: number, idB: number): WakeRecord {
    const rawA = this.nodes.get(idA)
    const rawB = this.nodes.get(idB)
    if (!rawA || !rawB) throw new Error(`reduceActivePair: missing node ${idA} or ${idB}`)
    const pA0 = rawA.ports[0] ?? null
    const pB0 = rawB.ports[0] ?? null
    if (!pA0 || !pB0 || pA0.nodeId !== idB || pA0.port !== 0 || pB0.nodeId !== idA || pB0.port !== 0) {
      throw new Error(`reduceActivePair: (${idA}, ${idB}) is not an active pair`)
    }

    const recordWake = this.mutate.recordWake !== false
    const trackGeom = this.mutate.trackGeometry !== false
    // Snapshot destroyed nodes & every distinct external neighbor port BEFORE mutation (when recording wake)
    const snapA = recordWake ? cloneNode(rawA) : rawA
    const snapB = recordWake ? cloneNode(rawB) : rawB
    const extBackups: ExternalPortBackup[] = []
    if (recordWake) {
      const seenExt = new Set<string>()
      for (const nd of [rawA, rawB]) {
        for (let p = 1; p < nd.ports.length; p++) {
          const tgt = nd.ports[p] ?? null
          if (tgt !== null && tgt.nodeId !== rawA.id && tgt.nodeId !== rawB.id) {
            const key = `${tgt.nodeId}:${tgt.port}`
            if (!seenExt.has(key)) {
              seenExt.add(key)
              const extNode = this.nodes.get(tgt.nodeId)
              if (extNode) {
                const prev = extNode.ports[tgt.port] ?? null
                extBackups.push({
                  nodeId: tgt.nodeId,
                  port: tgt.port,
                  prevTarget: prev === null ? null : { nodeId: prev.nodeId, port: prev.port },
                })
              }
            }
          }
        }
      }
    }

    const prevNextId = this.nextId
    const prevNextDupLabel = this.nextDupLabel
    const prevClosedLoops = this.closedLoops
    const prevCommSquaresUsed = this.commSquaresUsed
    const prevTreeSpawnsUsed = this.treeSpawnsUsed
    const prevWakeCursor = this.wakeCursor
    const prevTreeCursor = this.treeCursor
    const prevTotalAllocated = this.totalAllocated
    const prevK22Max = this.k22InternalMaxDilation
    const prevFlat2Cursor = this.flat2.getCursor()
    const prevFlat3Cursor = this.flat3.getCursor()

    // Allocate unique outward cusp wake coordinate BEFORE mutating compute cells
    let sinkWord: number[] = []
    let sinkCenter: Vec5 = BASE_CENTER
    if (recordWake) {
      sinkWord = this.allocateWakeWord()
      sinkCenter = trackGeom ? applyWordToBase(sinkWord) : BASE_CENTER
      this.occupiedWake.add(coxeterWordKey(sinkWord))
    }

    // Canonical orientation order helper: order by kind priority so symmetric cases collapse
    const kindRank = (k: AgentKind): number => {
      switch (k) {
        case 'ERA': return 0
        case 'REF': return 1
        case 'NUM': return 2
        case 'SWI': return 3
        case 'OP2': return 4
        case 'CON': return 5
        case 'DUP': return 6
        case 'SUP': return 7
        case 'CTOR': return 8
        case 'ZX_Z': return 9
        case 'ZX_X': return 10
        case 'FREE': return 99
      }
    }
    const [a, b] = kindRank(rawA.kind) <= kindRank(rawB.kind) ? [rawA, rawB] : [rawB, rawA]
    const anchorWord = a.coordWord.slice()
    const anchorF2 = a.flat2
    const anchorF3 = a.flat3

    // Release destroyed nodes' coordinates from occupancy maps so created nodes may reuse anchor
    const kA = coxeterWordKey(a.coordWord)
    if (this.occupiedCompute.get(kA) === a.id) this.occupiedCompute.delete(kA)
    const kB = coxeterWordKey(b.coordWord)
    if (this.occupiedCompute.get(kB) === b.id) this.occupiedCompute.delete(kB)
    this.flat2.release(a.flat2)
    this.flat2.release(b.flat2)
    this.flat3.release(a.flat3)
    this.flat3.release(b.flat3)

    const createdIds: number[] = []
    let rule = ''

    const addTracked = (spec: Parameters<HyperbolicInteractionNet['addNode']>[0]): number => {
      const nid = this.addNode(spec)
      createdIds.push(nid)
      return nid
    }

    // Helper for 3-port x 3-port K_{2,2} commutation placed on native W(Gamma_24) commuting square
    const doCommute3x3 = (ruleTag: string): void => {
      rule = ruleTag
      let wA1: number[] = []
      let wB1: number[] = []
      let wB2: number[] = []
      let wA2: number[] = []
      if (trackGeom) {
        const sq = this.allocateCommutingSquare(anchorWord)
        wA1 = sq[0]
        wB1 = sq[1]
        wB2 = sq[2]
        wA2 = sq[3]
        const d1 = coxeterDistance(wA1, wB1)
        const d2 = coxeterDistance(wA1, wB2)
        const d3 = coxeterDistance(wA2, wB1)
        const d4 = coxeterDistance(wA2, wB2)
        const maxD = Math.max(d1, d2, d3, d4)
        if (maxD > this.k22InternalMaxDilation) this.k22InternalMaxDilation = maxD
      }

      const a1 = addTracked({
        kind: a.kind,
        label: a.label,
        name: a.name,
        conRole: a.conRole,
        op: a.op,
        leftVal: a.leftVal,
        phase9: a.phase9,
        explicitWord: wA1,
        anchorFlat2: anchorF2,
        anchorFlat3: anchorF3,
      })
      const b1 = addTracked({
        kind: b.kind,
        label: b.label,
        name: b.name,
        conRole: b.conRole,
        op: b.op,
        leftVal: b.leftVal,
        phase9: b.phase9,
        explicitWord: wB1,
        anchorFlat2: anchorF2,
        anchorFlat3: anchorF3,
      })
      const b2 = addTracked({
        kind: b.kind,
        label: b.label,
        name: b.name,
        conRole: b.conRole,
        op: b.op,
        leftVal: b.leftVal,
        phase9: b.phase9,
        explicitWord: wB2,
        anchorFlat2: anchorF2,
        anchorFlat3: anchorF3,
      })
      const a2 = addTracked({
        kind: a.kind,
        label: a.label,
        name: a.name,
        conRole: a.conRole,
        op: a.op,
        leftVal: a.leftVal,
        phase9: a.phase9,
        explicitWord: wA2,
        anchorFlat2: anchorF2,
        anchorFlat3: anchorF3,
      })
      // Wire internal K_{2,2} 4-cycle
      this.wire(a1, 1, b1, 1)
      this.wire(a1, 2, b2, 1)
      this.wire(a2, 1, b1, 2)
      this.wire(a2, 2, b2, 2)
      // Rewire external ports safely (handles cross-wires and self-loops!)
      this.moveEndpoint(a, 1, b1, 0)
      this.moveEndpoint(a, 2, b2, 0)
      this.moveEndpoint(b, 1, a1, 0)
      this.moveEndpoint(b, 2, a2, 0)
    }

    // -------------------------------------------------------------------------
    // DISPATCH ALL EXACT LOCAL INTERACTION RULES
    // -------------------------------------------------------------------------
    if (a.kind === 'ERA') {
      if (b.kind === 'ERA' || b.kind === 'NUM' || b.kind === 'REF') {
        rule = `ERA_${b.kind}_VAC`
      } else {
        rule = `ERA_${b.kind}_SPLIT`
        for (let p = 1; p < b.ports.length; p++) {
          const e = addTracked({
            kind: 'ERA',
            anchorWord,
            anchorFlat2: anchorF2,
            anchorFlat3: anchorF3,
          })
          this.moveEndpoint(b, p, e, 0)
        }
      }
    } else if (a.kind === 'REF') {
      if (b.kind === 'DUP' || b.kind === 'SUP') {
        rule = `REF_${b.kind}_CLONE`
        const r1 = addTracked({ kind: 'REF', name: a.name, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const r2 = addTracked({ kind: 'REF', name: a.name, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        this.moveEndpoint(b, 1, r1, 0)
        this.moveEndpoint(b, 2, r2, 0)
      } else {
        // Lazy supercombinator unfold: restore partner b intact, unfold closed template into fresh nodes!
        rule = `REF_${b.kind}_UNFOLD`
        // Restore b's coordinate occupancy since b is NOT destroyed when REF unfolds!
        const defExpr = this.defs.get(a.name)
        if (!defExpr) throw new Error(`Unknown REF definition: ${a.name}`)
        this.occupiedCompute.set(coxeterWordKey(b.coordWord), b.id)
        this.flat2.mark(b.flat2)
        this.flat3.mark(b.flat3)
        // Detach a from b.0, delete a, compile template anchored at anchorWord, wire template root -> b.0
        a.ports[0] = null
        b.ports[0] = null
        this.nodes.delete(a.id)
        const beforeCount = this.nextId
        const rootRef = this.compileSubExpr(defExpr, new Map(), anchorWord, anchorF2, anchorF3)
        for (let nid = beforeCount; nid < this.nextId; nid++) {
          createdIds.push(nid)
        }
        this.wire(rootRef.nodeId, rootRef.port, b.id, 0)
        // Record wake and return early (only a was destroyed; b stays live!)
        const wake: WakeRecord = {
          step: this.steps,
          rule,
          sinkWord,
          sinkCenter,
          prevNextId,
          prevNextDupLabel,
          prevClosedLoops,
          prevCommSquaresUsed,
          prevTreeSpawnsUsed,
          prevWakeCursor,
          prevTreeCursor,
          prevTotalAllocated,
          prevK22Max,
          prevFlat2Cursor,
          prevFlat3Cursor,
          destroyed: [snapA, snapB],
          createdIds,
          externalBackups: extBackups,
        }
        this.steps++
        this.bumpRuleCount(rule)
        if (recordWake) this.wakeSink.push(wake)
        return wake
      }
    } else if (a.kind === 'NUM') {
      if (b.kind === 'DUP' || b.kind === 'SUP') {
        rule = `NUM_${b.kind}_COPY`
        const n1 = addTracked({ kind: 'NUM', numVal: a.numVal, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const n2 = addTracked({ kind: 'NUM', numVal: a.numVal, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        this.moveEndpoint(b, 1, n1, 0)
        this.moveEndpoint(b, 2, n2, 0)
      } else if (b.kind === 'OP2') {
        if (b.leftVal === null) {
          rule = 'NUM_OP2_BIND'
          const opR = addTracked({
            kind: 'OP2',
            op: b.op,
            leftVal: a.numVal,
            anchorWord,
            anchorFlat2: anchorF2,
            anchorFlat3: anchorF3,
          })
          this.moveEndpoint(b, 1, opR, 0) // right operand becomes principal port 0
          this.moveEndpoint(b, 2, opR, 1) // result becomes port 1
        } else {
          rule = 'NUM_OP2_EVAL'
          const val = evalOp2(b.op ?? 'add', b.leftVal, a.numVal)
          const res = addTracked({ kind: 'NUM', numVal: val, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          this.moveEndpoint(b, 1, res, 0)
        }
      } else if (b.kind === 'SWI') {
        if (a.numVal === 0n) {
          rule = 'NUM_SWI_ZERO'
          const sel = addTracked({ kind: 'CON', conRole: 'APP', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          const era = addTracked({ kind: 'ERA', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          this.moveEndpoint(b, 1, sel, 0)
          this.moveEndpoint(b, 2, sel, 1)
          this.wire(sel, 2, era, 0)
        } else {
          rule = 'NUM_SWI_SUCC'
          const sel = addTracked({ kind: 'CON', conRole: 'APP', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          const era = addTracked({ kind: 'ERA', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          const appPred = addTracked({ kind: 'CON', conRole: 'APP', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          const predNum = addTracked({ kind: 'NUM', numVal: a.numVal - 1n, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
          this.moveEndpoint(b, 1, sel, 0)
          this.wire(sel, 1, era, 0)
          this.wire(sel, 2, appPred, 0)
          this.wire(appPred, 1, predNum, 0)
          this.moveEndpoint(b, 2, appPred, 2)
        }
      } else {
        throw new Error(`Unsupported active pair: NUM x ${b.kind}`)
      }
    } else if (a.kind === 'CON' && b.kind === 'CON') {
      rule = 'CON_CON_ANNIH'
      this.spliceAnnihilatePorts(a, 1, b, 1)
      this.spliceAnnihilatePorts(a, 2, b, 2)
    } else if ((a.kind === 'DUP' || a.kind === 'SUP') && (b.kind === 'DUP' || b.kind === 'SUP')) {
      const sameLabel = a.label === b.label
      if (sameLabel) {
        rule = `${a.kind}_${b.kind}_ANNIH`
        this.spliceAnnihilatePorts(a, 1, b, 1)
        this.spliceAnnihilatePorts(a, 2, b, 2)
      } else {
        doCommute3x3(`${a.kind}_${b.kind}_COMM`)
      }
    } else if (a.kind === 'CON' && (b.kind === 'DUP' || b.kind === 'SUP')) {
      doCommute3x3(`CON_${b.kind}_COMM`)
    } else if ((a.kind === 'OP2' || a.kind === 'SWI') && (b.kind === 'DUP' || b.kind === 'SUP')) {
      if (a.kind === 'OP2' && a.leftVal !== null) {
        rule = `OP2R_${b.kind}_COMM`
        const op1 = addTracked({ kind: 'OP2', op: a.op, leftVal: a.leftVal, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const op2 = addTracked({ kind: 'OP2', op: a.op, leftVal: a.leftVal, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const dupRes = addTracked({ kind: b.kind, label: b.label, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        this.wire(op1, 1, dupRes, 1)
        this.wire(op2, 1, dupRes, 2)
        this.moveEndpoint(a, 1, dupRes, 0)
        this.moveEndpoint(b, 1, op1, 0)
        this.moveEndpoint(b, 2, op2, 0)
      } else {
        doCommute3x3(`${a.kind}_${b.kind}_COMM`)
      }
    } else if (a.kind === 'CTOR' && b.kind === 'CTOR') {
      if (a.name !== b.name || a.ctorArity !== b.ctorArity) {
        throw new Error(`CTOR mismatch: ${a.name}/${a.ctorArity} vs ${b.name}/${b.ctorArity}`)
      }
      rule = 'CTOR_CTOR_ANNIH'
      for (let p = 1; p <= a.ctorArity; p++) {
        this.spliceAnnihilatePorts(a, p, b, p)
      }
    } else if ((a.kind === 'DUP' || a.kind === 'SUP') && b.kind === 'CTOR') {
      rule = `${a.kind}_CTOR_COMM`
      const c1 = addTracked({ kind: 'CTOR', name: b.name, ctorArity: b.ctorArity, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
      const c2 = addTracked({ kind: 'CTOR', name: b.name, ctorArity: b.ctorArity, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
      this.moveEndpoint(a, 1, c1, 0)
      this.moveEndpoint(a, 2, c2, 0)
      for (let p = 1; p <= b.ctorArity; p++) {
        const d = addTracked({ kind: a.kind, label: a.label, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        this.moveEndpoint(b, p, d, 0)
        this.wire(d, 1, c1, p)
        this.wire(d, 2, c2, p)
      }
    } else if ((a.kind === 'ZX_Z' && b.kind === 'ZX_Z') || (a.kind === 'ZX_X' && b.kind === 'ZX_X')) {
      rule = `${a.kind}_FUSE`
      const auxTotal = (a.ports.length - 1) + (b.ports.length - 1)
      if (auxTotal === 0) {
        // Closed scalar bubble (2 spiders joined on their only port)
        this.closedLoops++
      } else {
        const fused = addTracked({
          kind: a.kind,
          phase9: (a.phase9 + b.phase9) % 9,
          ctorArity: auxTotal - 1,
          anchorWord,
          anchorFlat2: anchorF2,
          anchorFlat3: anchorF3,
        })
        let dstPort = 0
        for (let p = 1; p < a.ports.length; p++) {
          this.moveEndpoint(a, p, fused, dstPort++)
        }
        for (let p = 1; p < b.ports.length; p++) {
          this.moveEndpoint(b, p, fused, dstPort++)
        }
      }
    } else if (a.kind === 'ZX_Z' && b.kind === 'ZX_X' && a.phase9 === 0 && b.phase9 === 0) {
      doCommute3x3('ZX_BIALGEBRA_COMM')
    } else {
      throw new Error(`Unsupported active pair: ${a.kind} x ${b.kind}`)
    }

    this.nodes.delete(a.id)
    this.nodes.delete(b.id)

    const wake: WakeRecord = {
      step: this.steps,
      rule,
      sinkWord,
      sinkCenter,
      prevNextId,
      prevNextDupLabel,
      prevClosedLoops,
      prevCommSquaresUsed,
      prevTreeSpawnsUsed,
      prevWakeCursor,
      prevTreeCursor,
      prevTotalAllocated,
      prevK22Max,
      prevFlat2Cursor,
      prevFlat3Cursor,
      destroyed: [snapA, snapB],
      createdIds,
      externalBackups: extBackups,
    }
    this.steps++
    this.bumpRuleCount(rule)
    if (recordWake) this.wakeSink.push(wake)
    return wake
  }

  /**
   * Exact inverse step: pops the newest WakeRecord from the outward cusp sink, removes all
   * nodes created by that step, restores both destroyed nodes with their exact O^+(4,1; Z)
   * coordinates and labels, and restores every modified external port pointer bit-for-bit.
   */
  rewindStep(): WakeRecord | null {
    const rec = this.wakeSink.pop()
    if (!rec) return null

    // 1. Delete all created nodes and release their coordinates
    for (let i = 0; i < rec.createdIds.length; i++) {
      const cid = at(rec.createdIds, i)
      const cnode = this.nodes.get(cid)
      if (cnode) {
        this.removeNode(cnode)
      }
    }

    // 2. Release wake coordinate from cusp sink
    this.occupiedWake.delete(coxeterWordKey(rec.sinkWord))

    // 3. Restore destroyed nodes (and partner node if REF_UNFOLD kept it live)
    for (const d of rec.destroyed) {
      const existing = this.nodes.get(d.id)
      if (existing) {
        this.removeNode(existing)
      }
      const restored = cloneNode(d)
      this.nodes.set(restored.id, restored)
      this.occupiedCompute.set(coxeterWordKey(restored.coordWord), restored.id)
      this.flat2.mark(restored.flat2)
      this.flat3.mark(restored.flat3)
    }

    // 4. Restore every touched external neighbor port
    const limit = this.mutate.corruptRewindDropExternal
      ? Math.max(0, rec.externalBackups.length - 1)
      : rec.externalBackups.length
    for (let i = 0; i < limit; i++) {
      const bk = at(rec.externalBackups, i)
      const ext = this.nodes.get(bk.nodeId)
      if (ext) {
        ext.ports[bk.port] = bk.prevTarget === null ? null : { nodeId: bk.prevTarget.nodeId, port: bk.prevTarget.port }
      }
    }

    // 5. Restore counters and allocator cursors
    this.nextId = rec.prevNextId
    this.nextDupLabel = rec.prevNextDupLabel
    this.closedLoops = rec.prevClosedLoops
    this.commSquaresUsed = rec.prevCommSquaresUsed
    this.treeSpawnsUsed = rec.prevTreeSpawnsUsed
    this.wakeCursor = rec.prevWakeCursor
    this.treeCursor = rec.prevTreeCursor
    this.totalAllocated = rec.prevTotalAllocated
    this.k22InternalMaxDilation = rec.prevK22Max
    this.flat2.setCursor(rec.prevFlat2Cursor)
    this.flat3.setCursor(rec.prevFlat3Cursor)
    this.steps--
    const curRuleCount = this.ruleCounts.get(rec.rule) ?? 0
    if (curRuleCount <= 1) this.ruleCounts.delete(rec.rule)
    else this.ruleCounts.set(rec.rule, curRuleCount - 1)

    return rec
  }

  rewindAll(): number {
    let count = 0
    while (this.wakeSink.length > 0) {
      this.rewindStep()
      count++
    }
    return count
  }

  normalize(
    strategy: ReductionStrategy = 'fifo',
    seed = 0x1234_5678_9abc_def0n,
    maxSteps = 200_000,
  ): { readonly steps: number; readonly waves: number; readonly normalFormReached: boolean } {
    if (strategy === 'wave_parallel') {
      let waves = 0
      while (this.steps < maxSteps) {
        const pairs = this.findActivePairs()
        if (pairs.length === 0) {
          return { steps: this.steps, waves, normalFormReached: true }
        }
        // Every active pair in a half-edge interaction net is already vertex-disjoint!
        // Because each node has only 1 principal port 0, no node can belong to two active pairs.
        waves++
        for (let i = 0; i < pairs.length && this.steps < maxSteps; i++) {
          const p = at(pairs, i)
          this.reduceActivePair(p[0], p[1])
        }
      }
      return { steps: this.steps, waves, normalFormReached: this.findActivePairs().length === 0 }
    }

    const rng = new SplitMix64(seed)
    const queue: [number, number][] = this.findActivePairs()
    const inQueue = new Set<string>()
    for (const [u, v] of queue) {
      inQueue.add(`${u}:${v}`)
    }

    const enqueueCandidate = (nid: number): void => {
      const nd = this.nodes.get(nid)
      if (!nd || nd.kind === 'FREE') return
      const p0 = nd.ports[0] ?? null
      if (p0 === null || p0.port !== 0) return
      const other = this.nodes.get(p0.nodeId)
      if (!other || other.kind === 'FREE') return
      const op0 = other.ports[0] ?? null
      if (op0 === null || op0.nodeId !== nid || op0.port !== 0) return
      const u = nid < other.id ? nid : other.id
      const v = nid < other.id ? other.id : nid
      const key = `${u}:${v}`
      if (!inQueue.has(key)) {
        inQueue.add(key)
        queue.push([u, v])
      }
    }

    let waves = 0
    while (queue.length > 0 && this.steps < maxSteps) {
      let chosen: [number, number]
      if (strategy === 'fifo') {
        chosen = queue.shift()!
      } else if (strategy === 'lifo') {
        chosen = queue.pop()!
      } else if (strategy === 'min_id') {
        let bestIdx = 0
        for (let i = 1; i < queue.length; i++) {
          const cur = at(queue, i)
          const best = at(queue, bestIdx)
          if (cur[0] < best[0] || (cur[0] === best[0] && cur[1] < best[1])) {
            bestIdx = i
          }
        }
        chosen = queue.splice(bestIdx, 1)[0]!
      } else if (strategy === 'max_id') {
        let bestIdx = 0
        for (let i = 1; i < queue.length; i++) {
          const cur = at(queue, i)
          const best = at(queue, bestIdx)
          if (cur[0] > best[0] || (cur[0] === best[0] && cur[1] > best[1])) {
            bestIdx = i
          }
        }
        chosen = queue.splice(bestIdx, 1)[0]!
      } else {
        const pickIdx = rng.nextIndex(queue.length)
        chosen = queue.splice(pickIdx, 1)[0]!
      }

      const aId = chosen[0]
      const bId = chosen[1]
      inQueue.delete(`${aId}:${bId}`)

      const na = this.nodes.get(aId)
      const nb = this.nodes.get(bId)
      if (!na || !nb) continue
      const pa0 = na.ports[0] ?? null
      const pb0 = nb.ports[0] ?? null
      if (!pa0 || !pb0 || pa0.nodeId !== bId || pa0.port !== 0 || pb0.nodeId !== aId || pb0.port !== 0) {
        continue
      }

      const touched: number[] = [aId, bId]
      for (const nd of [na, nb]) {
        for (let p = 1; p < nd.ports.length; p++) {
          const tgt = nd.ports[p] ?? null
          if (tgt !== null && tgt.nodeId !== aId && tgt.nodeId !== bId) {
            touched.push(tgt.nodeId)
          }
        }
      }

      const wake = this.reduceActivePair(aId, bId)
      waves++
      for (let i = 0; i < wake.createdIds.length; i++) {
        enqueueCandidate(at(wake.createdIds, i))
      }
      for (let i = 0; i < touched.length; i++) {
        enqueueCandidate(at(touched, i))
      }
    }
    return { steps: this.steps, waves, normalFormReached: this.findActivePairs().length === 0 }
  }

  snapshotExact(): string {
    const ids = [...this.nodes.keys()].sort((a, b) => a - b)
    const parts: string[] = [
      `meta:${this.nextId}:${this.nextDupLabel}:${this.steps}:${this.closedLoops}:${this.wakeSink.length}:${this.totalAllocated}:${this.k22InternalMaxDilation}:${this.treeCursor}`,
    ]
    for (const id of ids) {
      const n = this.nodes.get(id)!
      const ps = n.ports.map(p => (p === null ? 'null' : `${p.nodeId}.${p.port}`)).join(',')
      parts.push(
        `n(${n.id},${n.kind},${n.label},${n.name},${n.conRole},${n.numVal},${n.op ?? ''},${n.leftVal ?? ''},${n.ctorArity},${n.phase9},[${ps}],w=[${n.coordWord.join('.')}],c=[${vec5Key(n.coordCenter)}])`,
      )
    }
    return parts.join('|')
  }

  /**
   * Canonical BFS graph-isomorphism fingerprint rooted at sorted FREE interface ports,
   * independent of internal node IDs and independent of reduction order!
   */
  canonicalNormalForm(): string {
    const freeNodes = [...this.nodes.values()]
      .filter(n => n.kind === 'FREE')
      .sort((a, b) => a.name.localeCompare(b.name))
    const visited = new Map<number, number>()
    const queue: number[] = []
    let nextCanon = 0
    for (const f of freeNodes) {
      visited.set(f.id, nextCanon++)
      queue.push(f.id)
    }
    const lines: string[] = []
    let head = 0
    while (head < queue.length) {
      const nid = at(queue, head++)
      const n = this.nodes.get(nid)!
      const cid = visited.get(nid)!
      const portDescs: string[] = []
      for (let p = 0; p < n.ports.length; p++) {
        const ref = n.ports[p] ?? null
        if (ref === null) {
          portDescs.push('null')
        } else {
          let tid = visited.get(ref.nodeId)
          if (tid === undefined) {
            tid = nextCanon++
            visited.set(ref.nodeId, tid)
            queue.push(ref.nodeId)
          }
          portDescs.push(`${tid}.${ref.port}`)
        }
      }
      const tag =
        n.kind === 'FREE'
          ? `FREE(${n.name})`
          : n.kind === 'NUM'
            ? `NUM(${n.numVal})`
            : n.kind === 'DUP' || n.kind === 'SUP'
              ? `${n.kind}(${n.label})`
              : n.kind === 'REF'
                ? `REF(${n.name})`
                : n.kind === 'OP2'
                  ? `OP2(${n.op ?? ''},${n.leftVal ?? ''})`
                  : n.kind === 'CTOR'
                    ? `CTOR(${n.name}/${n.ctorArity})`
                    : n.kind
      lines.push(`${cid}:${tag}[${portDescs.join(',')}]`)
    }
    lines.push(`total:${this.nodes.size}:vis:${visited.size}`)
    return lines.join(';')
  }

  measureDilation(): DilationSummary {
    let edgesMeasured = 0
    let hypSum = 0
    let hypMax = 0
    let z2Sum = 0
    let z2Max = 0
    let z3Sum = 0
    let z3Max = 0
    let allHyperboloidExact = true
    const coordKeys = new Set<string>()
    let uniqueActiveCoords = true

    for (const n of this.nodes.values()) {
      if (twiceB(n.coordCenter, n.coordCenter) !== -2n) {
        allHyperboloidExact = false
      }
      const ck = vec5Key(n.coordCenter)
      if (coordKeys.has(ck)) uniqueActiveCoords = false
      coordKeys.add(ck)

      for (let p = 0; p < n.ports.length; p++) {
        const ref = n.ports[p] ?? null
        if (ref === null) continue
        if (n.id > ref.nodeId) continue
        if (n.id === ref.nodeId && p >= ref.port) continue
        const other = this.nodes.get(ref.nodeId)
        if (!other) continue
        const dh = coxeterDistance(n.coordWord, other.coordWord)
        const d2 = manhattan2(n.flat2, other.flat2)
        const d3 = manhattan3(n.flat3, other.flat3)
        edgesMeasured++
        hypSum += dh
        if (dh > hypMax) hypMax = dh
        z2Sum += d2
        if (d2 > z2Max) z2Max = d2
        z3Sum += d3
        if (d3 > z3Max) z3Max = d3
      }
    }

    const denom = Math.max(1, edgesMeasured)
    return {
      edgesMeasured,
      hypMeanDilation: hypSum / denom,
      hypMaxDilation: hypMax,
      z2MeanDilation: z2Sum / denom,
      z2MaxDilation: z2Max,
      z3MeanDilation: z3Sum / denom,
      z3MaxDilation: z3Max,
      k22SquaresPlaced: this.commSquaresUsed,
      k22InternalMaxDilation: this.k22InternalMaxDilation,
      allHyperboloidExact,
      uniqueActiveCoords,
    }
  }

  getStats(): NetStats {
    const counts: Record<string, number> = {}
    for (const [k, v] of this.ruleCounts.entries()) counts[k] = v
    return {
      steps: this.steps,
      activeNodes: this.nodes.size,
      totalAllocated: this.totalAllocated,
      closedLoops: this.closedLoops,
      commSquaresUsed: this.commSquaresUsed,
      treeSpawnsUsed: this.treeSpawnsUsed,
      wakeRecords: this.wakeSink.length,
      ruleCounts: counts,
    }
  }

  clone(): HyperbolicInteractionNet {
    const copy = new HyperbolicInteractionNet(this.mutate)
    copy.nextId = this.nextId
    copy.nextDupLabel = this.nextDupLabel
    copy.steps = this.steps
    copy.closedLoops = this.closedLoops
    copy.commSquaresUsed = this.commSquaresUsed
    copy.treeSpawnsUsed = this.treeSpawnsUsed
    copy.totalAllocated = this.totalAllocated
    copy.k22InternalMaxDilation = this.k22InternalMaxDilation
    copy.wakeCursor = this.wakeCursor
    copy.treeCursor = this.treeCursor
    for (const [id, n] of this.nodes.entries()) copy.nodes.set(id, cloneNode(n))
    for (const [k, id] of this.occupiedCompute.entries()) copy.occupiedCompute.set(k, id)
    for (const k of this.occupiedWake) copy.occupiedWake.add(k)
    for (const [fnId, expr] of this.defs.entries()) copy.defs.set(fnId, expr)
    for (const [k, v] of this.ruleCounts.entries()) copy.ruleCounts.set(k, v)
    for (const r of this.wakeSink) {
      copy.wakeSink.push({
        ...r,
        sinkWord: r.sinkWord.slice(),
        sinkCenter: [r.sinkCenter[0], r.sinkCenter[1], r.sinkCenter[2], r.sinkCenter[3], r.sinkCenter[4]],
        destroyed: [cloneNode(r.destroyed[0]), cloneNode(r.destroyed[1])],
        createdIds: r.createdIds.slice(),
        externalBackups: r.externalBackups.map(bk => ({
          nodeId: bk.nodeId,
          port: bk.port,
          prevTarget: bk.prevTarget === null ? null : { nodeId: bk.prevTarget.nodeId, port: bk.prevTarget.port },
        })),
      })
    }
    // Sync flat grids from cloned nodes
    for (const n of copy.nodes.values()) {
      copy.flat2.mark(n.flat2)
      copy.flat3.mark(n.flat3)
    }
    return copy
  }

  // ---------------------------------------------------------------------------
  // AST -> LABELED INTERACTION NET COMPILER (METHOD ON NET FOR LAZY REF UNFOLD)
  // ---------------------------------------------------------------------------

  compileRootExpr(expr: TermExpr, rootName = 'ROOT'): number {
    const rootId = this.addNode({ kind: 'FREE', name: rootName })
    const rootNode = this.nodes.get(rootId)!
    const compiled = this.compileSubExpr(expr, new Map(), rootNode.coordWord, rootNode.flat2, rootNode.flat3)
    this.wire(rootId, 0, compiled.nodeId, compiled.port)
    return rootId
  }

  compileSubExpr(
    expr: TermExpr,
    env: Map<string, PortRef[]>,
    anchorWord: CoxeterWord,
    anchorF2: Grid2,
    anchorF3: Grid3,
  ): PortRef {
    switch (expr.tag) {
      case 'var': {
        const list = env.get(expr.name)
        if (!list || list.length === 0) {
          throw new Error(`Unbound or exhausted variable: ${expr.name}`)
        }
        return list.shift()!
      }
      case 'era': {
        const id = this.addNode({ kind: 'ERA', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        return { nodeId: id, port: 0 }
      }
      case 'ref': {
        const id = this.addNode({ kind: 'REF', name: expr.fnId, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        return { nodeId: id, port: 0 }
      }
      case 'num': {
        const id = this.addNode({ kind: 'NUM', numVal: expr.value, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        return { nodeId: id, port: 0 }
      }
      case 'lam': {
        const lamId = this.addNode({ kind: 'CON', conRole: 'LAM', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const lamNode = this.nodes.get(lamId)!
        const occCount = countFreeVar(expr.body, expr.param)
        const varPorts: PortRef[] = []
        if (occCount === 0) {
          const eraId = this.addNode({ kind: 'ERA', anchorWord: lamNode.coordWord, anchorFlat2: lamNode.flat2, anchorFlat3: lamNode.flat3 })
          this.wire(lamId, 1, eraId, 0)
        } else if (occCount === 1) {
          varPorts.push({ nodeId: lamId, port: 1 })
        } else {
          // Build binary fan-out tree of (occCount - 1) DUP nodes with fresh distinct labels
          const buildFan = (count: number, parentRef: PortRef, parentWord: CoxeterWord): void => {
            if (count === 1) {
              varPorts.push(parentRef)
              return
            }
            const label = this.mutate.corruptDupLabelCollision ? 1 : this.nextDupLabel++
            const dupId = this.addNode({
              kind: 'DUP',
              label,
              anchorWord: parentWord,
              anchorFlat2: lamNode.flat2,
              anchorFlat3: lamNode.flat3,
            })
            const dupNode = this.nodes.get(dupId)!
            this.wire(parentRef.nodeId, parentRef.port, dupId, 0)
            const leftCount = Math.floor(count / 2)
            const rightCount = count - leftCount
            buildFan(leftCount, { nodeId: dupId, port: 1 }, dupNode.coordWord)
            buildFan(rightCount, { nodeId: dupId, port: 2 }, dupNode.coordWord)
          }
          buildFan(occCount, { nodeId: lamId, port: 1 }, lamNode.coordWord)
        }

        const prevBinding = env.get(expr.param)
        env.set(expr.param, varPorts)
        const bodyRef = this.compileSubExpr(expr.body, env, lamNode.coordWord, lamNode.flat2, lamNode.flat3)
        if (prevBinding === undefined) env.delete(expr.param)
        else env.set(expr.param, prevBinding)

        this.wire(lamId, 2, bodyRef.nodeId, bodyRef.port)
        return { nodeId: lamId, port: 0 }
      }
      case 'app': {
        const appId = this.addNode({ kind: 'CON', conRole: 'APP', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const appNode = this.nodes.get(appId)!
        const fnRef = this.compileSubExpr(expr.fn, env, appNode.coordWord, appNode.flat2, appNode.flat3)
        const argRef = this.compileSubExpr(expr.arg, env, appNode.coordWord, appNode.flat2, appNode.flat3)
        this.wire(appId, 0, fnRef.nodeId, fnRef.port)
        this.wire(appId, 1, argRef.nodeId, argRef.port)
        return { nodeId: appId, port: 2 }
      }
      case 'op2': {
        const opId = this.addNode({ kind: 'OP2', op: expr.op, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const opNode = this.nodes.get(opId)!
        const lRef = this.compileSubExpr(expr.left, env, opNode.coordWord, opNode.flat2, opNode.flat3)
        const rRef = this.compileSubExpr(expr.right, env, opNode.coordWord, opNode.flat2, opNode.flat3)
        this.wire(opId, 0, lRef.nodeId, lRef.port)
        this.wire(opId, 1, rRef.nodeId, rRef.port)
        return { nodeId: opId, port: 2 }
      }
      case 'swi': {
        const swiId = this.addNode({ kind: 'SWI', anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const swiNode = this.nodes.get(swiId)!
        const branchesId = this.addNode({
          kind: 'CON',
          conRole: 'LAM',
          anchorWord: swiNode.coordWord,
          anchorFlat2: swiNode.flat2,
          anchorFlat3: swiNode.flat3,
        })
        const brNode = this.nodes.get(branchesId)!
        const sRef = this.compileSubExpr(expr.scrutinee, env, swiNode.coordWord, swiNode.flat2, swiNode.flat3)
        const zRef = this.compileSubExpr(expr.zeroBranch, env, brNode.coordWord, brNode.flat2, brNode.flat3)
        const pRef = this.compileSubExpr(expr.succBranch, env, brNode.coordWord, brNode.flat2, brNode.flat3)
        this.wire(swiId, 0, sRef.nodeId, sRef.port)
        this.wire(swiId, 1, branchesId, 0)
        this.wire(branchesId, 1, zRef.nodeId, zRef.port)
        this.wire(branchesId, 2, pRef.nodeId, pRef.port)
        return { nodeId: swiId, port: 2 }
      }
      case 'sup': {
        const supId = this.addNode({ kind: 'SUP', label: expr.label, anchorWord, anchorFlat2: anchorF2, anchorFlat3: anchorF3 })
        const supNode = this.nodes.get(supId)!
        const lRef = this.compileSubExpr(expr.left, env, supNode.coordWord, supNode.flat2, supNode.flat3)
        const rRef = this.compileSubExpr(expr.right, env, supNode.coordWord, supNode.flat2, supNode.flat3)
        this.wire(supId, 1, lRef.nodeId, lRef.port)
        this.wire(supId, 2, rRef.nodeId, rRef.port)
        return { nodeId: supId, port: 0 }
      }
      case 'ctor': {
        const cId = this.addNode({
          kind: 'CTOR',
          name: expr.name,
          ctorArity: expr.args.length,
          anchorWord,
          anchorFlat2: anchorF2,
          anchorFlat3: anchorF3,
        })
        const cNode = this.nodes.get(cId)!
        for (let i = 0; i < expr.args.length; i++) {
          const aRef = this.compileSubExpr(at(expr.args, i), env, cNode.coordWord, cNode.flat2, cNode.flat3)
          this.wire(cId, i + 1, aRef.nodeId, aRef.port)
        }
        return { nodeId: cId, port: 0 }
      }
    }
  }
}

// =================================================================================================
// 3. LAMBDA-CALCULUS AST, READBACK COLLAPSER, AND CANONICAL PROGRAM BUILDERS
// =================================================================================================

export type TermExpr =
  | { readonly tag: 'var'; readonly name: string }
  | { readonly tag: 'lam'; readonly param: string; readonly body: TermExpr }
  | { readonly tag: 'app'; readonly fn: TermExpr; readonly arg: TermExpr }
  | { readonly tag: 'ref'; readonly fnId: string }
  | { readonly tag: 'num'; readonly value: bigint }
  | { readonly tag: 'op2'; readonly op: Op2Kind; readonly left: TermExpr; readonly right: TermExpr }
  | { readonly tag: 'swi'; readonly scrutinee: TermExpr; readonly zeroBranch: TermExpr; readonly succBranch: TermExpr }
  | { readonly tag: 'era' }
  | { readonly tag: 'sup'; readonly label: number; readonly left: TermExpr; readonly right: TermExpr }
  | { readonly tag: 'ctor'; readonly name: string; readonly args: readonly TermExpr[] }

export const EVar = (name: string): TermExpr => ({ tag: 'var', name })
export const ELam = (param: string, body: TermExpr): TermExpr => ({ tag: 'lam', param, body })
export const EApp = (fn: TermExpr, arg: TermExpr): TermExpr => ({ tag: 'app', fn, arg })
export const ERef = (fnId: string): TermExpr => ({ tag: 'ref', fnId })
export const ENum = (value: bigint): TermExpr => ({ tag: 'num', value })
export const EOp2 = (op: Op2Kind, left: TermExpr, right: TermExpr): TermExpr => ({ tag: 'op2', op, left, right })
export const ESwi = (scrutinee: TermExpr, zeroBranch: TermExpr, succBranch: TermExpr): TermExpr => ({
  tag: 'swi',
  scrutinee,
  zeroBranch,
  succBranch,
})
export const ECtor = (name: string, args: readonly TermExpr[]): TermExpr => ({ tag: 'ctor', name, args })

function countFreeVar(expr: TermExpr, name: string): number {
  switch (expr.tag) {
    case 'var':
      return expr.name === name ? 1 : 0
    case 'lam':
      return expr.param === name ? 0 : countFreeVar(expr.body, name)
    case 'app':
      return countFreeVar(expr.fn, name) + countFreeVar(expr.arg, name)
    case 'op2':
      return countFreeVar(expr.left, name) + countFreeVar(expr.right, name)
    case 'swi':
      return (
        countFreeVar(expr.scrutinee, name) +
        countFreeVar(expr.zeroBranch, name) +
        countFreeVar(expr.succBranch, name)
      )
    case 'sup':
      return countFreeVar(expr.left, name) + countFreeVar(expr.right, name)
    case 'ctor': {
      let total = 0
      for (const a of expr.args) total += countFreeVar(a, name)
      return total
    }
    case 'ref':
    case 'num':
    case 'era':
      return 0
  }
}

export function churchNumeralExpr(n: number): TermExpr {
  let body: TermExpr = EVar('x')
  for (let i = 0; i < n; i++) {
    body = EApp(EVar('f'), body)
  }
  return ELam('f', ELam('x', body))
}

export function scottNumeralExpr(n: number): TermExpr {
  if (n === 0) return ELam('z', ELam('s', EVar('z')))
  return ELam('z', ELam('s', EApp(EVar('s'), scottNumeralExpr(n - 1))))
}

export function scottListExpr(values: readonly bigint[]): TermExpr {
  let acc: TermExpr = ELam('n', ELam('c', EVar('n')))
  for (let i = values.length - 1; i >= 0; i--) {
    const h = ENum(at(values, i))
    const tail = acc
    acc = ELam('n', ELam('c', EApp(EApp(EVar('c'), h), tail)))
  }
  return acc
}

export function registerStandardLibrary(net: HyperbolicInteractionNet): void {
  // Strongly-normalizing eta-lifted REF definitions: every recursive REF sits strictly on an
  // auxiliary port (branches.2 or APP.1) until selected by SWI or a Scott numeral/list constructor,
  // guaranteeing 100% termination and strong confluence under EVERY reduction order!
  const scottZero = ELam('z', ELam('s', EVar('z')))
  const scottSucc = ELam('n', ELam('z', ELam('s', EApp(EVar('s'), EVar('n')))))
  const scottNil = ELam('n', ELam('c', EVar('n')))
  const scottCons = ELam('h', ELam('t', ELam('n', ELam('c', EApp(EApp(EVar('c'), EVar('h')), EVar('t'))))))

  net.registerDef('scottSucc', scottSucc)
  net.registerDef(
    'scottAdd',
    ELam('m', EApp(EApp(EVar('m'), ELam('n', EVar('n'))), ERef('scottAddStep'))),
  )
  net.registerDef(
    'scottAddStep',
    ELam('p', ELam('n', EApp(ERef('scottSucc'), EApp(EApp(ERef('scottAdd'), EVar('p')), EVar('n'))))),
  )
  net.registerDef(
    'scottMul',
    ELam('m', EApp(EApp(EVar('m'), ELam('n', scottZero)), ERef('scottMulStep'))),
  )
  net.registerDef(
    'scottMulStep',
    ELam('p', ELam('n', EApp(EApp(ERef('scottAdd'), EVar('n')), EApp(EApp(ERef('scottMul'), EVar('p')), EVar('n'))))),
  )
  net.registerDef(
    'scottFact',
    ELam('n', EApp(EApp(EVar('n'), EApp(ERef('scottSucc'), scottZero)), ERef('scottFactStep'))),
  )
  net.registerDef(
    'scottFactStep',
    ELam(
      'p',
      EApp(
        EApp(ERef('scottMul'), EApp(ERef('scottSucc'), EVar('p'))),
        EApp(ERef('scottFact'), EVar('p')),
      ),
    ),
  )

  // Native NUM/OP2/SWI factorial
  net.registerDef('factNum', ELam('n', ESwi(EVar('n'), ENum(1n), ERef('factNumStep'))))
  net.registerDef(
    'factNumStep',
    ELam('p', EOp2('mul', EOp2('add', EVar('p'), ENum(1n)), EApp(ERef('factNum'), EVar('p')))),
  )

  // Recursive REF Scott-list map: listMap(xs, f)
  net.registerDef('scottCons', scottCons)
  net.registerDef('listMap', ELam('xs', EApp(EApp(EVar('xs'), ELam('f', scottNil)), ERef('listMapStep'))))
  net.registerDef(
    'listMapStep',
    ELam(
      'h',
      ELam(
        't',
        ELam(
          'f',
          EApp(
            EApp(ERef('scottCons'), EApp(EVar('f'), EVar('h'))),
            EApp(EApp(ERef('listMap'), EVar('t')), EVar('f')),
          ),
        ),
      ),
    ),
  )

  // Recursive REF Scott-list fold add: listFoldAdd(xs, acc)
  net.registerDef(
    'listFoldAdd',
    ELam('xs', EApp(EApp(EVar('xs'), ELam('acc', EVar('acc'))), ERef('listFoldAddStep'))),
  )
  net.registerDef(
    'listFoldAddStep',
    ELam('h', ELam('t', ELam('acc', EApp(EApp(ERef('listFoldAdd'), EVar('t')), EOp2('add', EVar('acc'), EVar('h')))))),
  )

  // Parallel binary-tree bend/fold sum: treeSum(d, lo) = sum_{i=0}^{2^d - 1} (2^d * lo + i)
  net.registerDef('treeSum', ELam('d', ESwi(EVar('d'), ELam('lo', EVar('lo')), ERef('treeSumStep'))))
  net.registerDef(
    'treeSumStep',
    ELam(
      'p',
      ELam(
        'lo',
        EOp2(
          'add',
          EApp(EApp(ERef('treeSum'), EVar('p')), EOp2('mul', EVar('lo'), ENum(2n))),
          EApp(
            EApp(ERef('treeSum'), EVar('p')),
            EOp2('add', EOp2('mul', EVar('lo'), ENum(2n)), ENum(1n)),
          ),
        ),
      ),
    ),
  )
}

/**
 * Exact Lamping/HVM-style readback collapser: traverses from a FREE root port while maintaining
 * a per-label LIFO side stack for DUP/SUP superpositions, reconstructing the exact normal-form
 * lambda term, numeral, or constructor expression.
 */
export function readbackTerm(net: HyperbolicInteractionNet, rootFreeId: number): TermExpr {
  const root = net.nodes.get(rootFreeId)
  if (!root || root.kind !== 'FREE') throw new Error(`readbackTerm: invalid FREE root ${rootFreeId}`)
  const start = root.ports[0] ?? null
  if (!start) throw new Error(`readbackTerm: unwired FREE root ${rootFreeId}`)

  const dupStacks = new Map<number, (1 | 2)[]>()
  const lamBinderNames = new Map<number, string>()
  let nextVarIdx = 0

  const cloneStacks = (): Map<number, (1 | 2)[]> => {
    const m = new Map<number, (1 | 2)[]>()
    for (const [k, arr] of dupStacks.entries()) m.set(k, arr.slice())
    return m
  }
  const restoreStacks = (snap: Map<number, (1 | 2)[]>): void => {
    dupStacks.clear()
    for (const [k, arr] of snap.entries()) dupStacks.set(k, arr.slice())
  }

  const follow = (entry: PortRef, depth: number): TermExpr => {
    if (depth > 2048) throw new Error('readbackTerm: depth limit exceeded')
    const node = net.nodes.get(entry.nodeId)
    if (!node) throw new Error(`readbackTerm: missing node ${entry.nodeId}`)

    if (node.kind === 'NUM') return ENum(node.numVal)
    if (node.kind === 'ERA') return { tag: 'era' }
    if (node.kind === 'REF') return ERef(node.name)
    if (node.kind === 'CTOR') {
      const args: TermExpr[] = []
      for (let i = 1; i <= node.ctorArity; i++) {
        const snap = cloneStacks()
        const p = node.ports[i] ?? null
        if (!p) throw new Error(`readbackTerm: unwired CTOR port`)
        args.push(follow(p, depth + 1))
        restoreStacks(snap)
      }
      return ECtor(node.name, args)
    }

    if (node.kind === 'DUP' || node.kind === 'SUP') {
      const stack = dupStacks.get(node.label) ?? []
      dupStacks.set(node.label, stack)
      if (entry.port === 1 || entry.port === 2) {
        stack.push(entry.port)
        const out = node.ports[0] ?? null
        if (!out) throw new Error(`readbackTerm: unwired ${node.kind}.0`)
        const res = follow(out, depth + 1)
        stack.pop()
        return res
      } else {
        // Entered principal port 0
        if (stack.length > 0) {
          const side = stack.pop()!
          const out = node.ports[side] ?? null
          if (!out) throw new Error(`readbackTerm: unwired ${node.kind}.${side}`)
          const res = follow(out, depth + 1)
          stack.push(side)
          return res
        }
        // Unenclosed superposition
        const snap = cloneStacks()
        const left = follow(node.ports[1]!, depth + 1)
        restoreStacks(snap)
        const right = follow(node.ports[2]!, depth + 1)
        restoreStacks(snap)
        return { tag: 'sup', label: node.label, left, right }
      }
    }

    if (node.kind === 'CON') {
      if (entry.port === 0) {
        // Lambda abstraction!
        const varName = `v${nextVarIdx++}`
        const prev = lamBinderNames.get(node.id)
        lamBinderNames.set(node.id, varName)
        const bodyPort = node.ports[2] ?? null
        if (!bodyPort) throw new Error('readbackTerm: unwired LAM.2')
        const body = follow(bodyPort, depth + 1)
        if (prev === undefined) lamBinderNames.delete(node.id)
        else lamBinderNames.set(node.id, prev)
        return ELam(varName, body)
      }
      if (entry.port === 1) {
        // Reached the binder wire of an enclosing LAM!
        const name = lamBinderNames.get(node.id)
        if (name === undefined) {
          throw new Error(`readbackTerm: hit unbound CON.1 on node ${node.id}`)
        }
        return EVar(name)
      }
      // entry.port === 2: Application node!
      const snap = cloneStacks()
      const fnExpr = follow(node.ports[0]!, depth + 1)
      restoreStacks(snap)
      const argExpr = follow(node.ports[1]!, depth + 1)
      restoreStacks(snap)
      return EApp(fnExpr, argExpr)
    }

    throw new Error(`readbackTerm: unexpected normal-form agent ${node.kind} at port ${entry.port}`)
  }

  return follow(start, 0)
}

export function decodeChurchNumeral(expr: TermExpr): number {
  if (expr.tag !== 'lam') throw new Error(`Expected outer lam for Church numeral, got ${expr.tag}`)
  const f = expr.param
  const inner = expr.body
  if (inner.tag !== 'lam') throw new Error(`Expected inner lam for Church numeral, got ${inner.tag}`)
  const x = inner.param
  let cur = inner.body
  let n = 0
  while (cur.tag === 'app') {
    if (cur.fn.tag !== 'var' || cur.fn.name !== f) {
      throw new Error(`Malformed Church numeral application`)
    }
    n++
    cur = cur.arg
  }
  if (cur.tag !== 'var' || cur.name !== x) {
    throw new Error(`Malformed Church numeral tail`)
  }
  return n
}

export function decodeScottNumeral(expr: TermExpr): number {
  let cur = expr
  let n = 0
  while (true) {
    if (cur.tag !== 'lam' || cur.body.tag !== 'lam') {
      throw new Error(`Malformed Scott numeral at depth ${n}`)
    }
    const z = cur.param
    const s = cur.body.param
    const body = cur.body.body
    if (body.tag === 'var' && body.name === z) return n
    if (body.tag === 'app' && body.fn.tag === 'var' && body.fn.name === s) {
      n++
      cur = body.arg
      continue
    }
    throw new Error(`Unexpected Scott numeral body at depth ${n}`)
  }
}

export function decodeScottNumList(expr: TermExpr): bigint[] {
  const out: bigint[] = []
  let cur = expr
  while (true) {
    if (cur.tag !== 'lam' || cur.body.tag !== 'lam') {
      throw new Error(`Malformed Scott list at index ${out.length}`)
    }
    const nilName = cur.param
    const consName = cur.body.param
    const body = cur.body.body
    if (body.tag === 'var' && body.name === nilName) return out
    if (
      body.tag === 'app' &&
      body.fn.tag === 'app' &&
      body.fn.fn.tag === 'var' &&
      body.fn.fn.name === consName &&
      body.fn.arg.tag === 'num'
    ) {
      out.push(body.fn.arg.value)
      cur = body.arg
      continue
    }
    throw new Error(`Malformed Scott list cons at index ${out.length}`)
  }
}

// =================================================================================================
// 4. EXACT Z[zeta_9][1/6] QUTRIT ZX-INTERACTION-NET TENSOR EVALUATOR & 24-PORT D_4 DOCK EMBEDDING
// =================================================================================================

/**
 * Exact element of Z[zeta_9][1/6] (reduced rational over the 6-dimensional cyclotomic basis
 * 1, zeta, zeta^2, zeta^3, zeta^4, zeta^5 modulo Phi_9(zeta) = zeta^6 + zeta^3 + 1).
 * Zero floating-point arithmetic enters any equality or tensor contraction.
 */
export interface Cyc9 {
  readonly c: readonly [bigint, bigint, bigint, bigint, bigint, bigint]
  readonly d: bigint // positive denominator whose prime factors lie in {2, 3} for Z[zeta_9][1/6]
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

function foldCyc9(raw: readonly bigint[]): [bigint, bigint, bigint, bigint, bigint, bigint] {
  const a = raw.slice()
  for (let k = a.length - 1; k >= 6; k--) {
    const x = at(a, k)
    if (x === 0n) continue
    a[k] = 0n
    a[k - 3] = at(a, k - 3) - x
    a[k - 6] = at(a, k - 6) - x
  }
  return [
    a[0] ?? 0n,
    a[1] ?? 0n,
    a[2] ?? 0n,
    a[3] ?? 0n,
    a[4] ?? 0n,
    a[5] ?? 0n,
  ]
}

export function makeCyc9(coeffs: readonly bigint[], denom = 1n): Cyc9 {
  if (denom === 0n) throw new Error('Cyc9: zero denominator')
  const folded = foldCyc9(coeffs)
  let g = denom < 0n ? -denom : denom
  for (let i = 0; i < 6; i++) g = gcdBig(g, at(folded, i))
  const sign = denom < 0n ? -1n : 1n
  return {
    c: [
      (sign * folded[0]) / g,
      (sign * folded[1]) / g,
      (sign * folded[2]) / g,
      (sign * folded[3]) / g,
      (sign * folded[4]) / g,
      (sign * folded[5]) / g,
    ],
    d: (sign * denom) / g,
  }
}

export const CYC9_ZERO: Cyc9 = makeCyc9([0n, 0n, 0n, 0n, 0n, 0n], 1n)
export const CYC9_ONE: Cyc9 = makeCyc9([1n, 0n, 0n, 0n, 0n, 0n], 1n)

export function cyc9ZetaPow(k: number): Cyc9 {
  const e = ((k % 9) + 9) % 9
  const a = new Array<bigint>(9).fill(0n)
  a[e] = 1n
  return makeCyc9(a, 1n)
}

export const CYC9_OMEGA: Cyc9 = cyc9ZetaPow(3)
// -i / sqrt(3) = -(2 omega + 1) / 3 in Z[zeta_9][1/6]
export const CYC9_MINUS_I_OVER_SQRT3: Cyc9 = makeCyc9([-1n, 0n, 0n, -2n, 0n, 0n], 3n)
// +i / sqrt(3) = +(2 omega + 1) / 3 in Z[zeta_9][1/6]
export const CYC9_PLUS_I_OVER_SQRT3: Cyc9 = makeCyc9([1n, 0n, 0n, 2n, 0n, 0n], 3n)

export function cyc9Add(a: Cyc9, b: Cyc9): Cyc9 {
  return makeCyc9(
    [
      a.c[0] * b.d + b.c[0] * a.d,
      a.c[1] * b.d + b.c[1] * a.d,
      a.c[2] * b.d + b.c[2] * a.d,
      a.c[3] * b.d + b.c[3] * a.d,
      a.c[4] * b.d + b.c[4] * a.d,
      a.c[5] * b.d + b.c[5] * a.d,
    ],
    a.d * b.d,
  )
}

export function cyc9Mul(a: Cyc9, b: Cyc9): Cyc9 {
  const prod = new Array<bigint>(11).fill(0n)
  for (let i = 0; i < 6; i++) {
    const ai = at(a.c, i)
    if (ai === 0n) continue
    for (let j = 0; j < 6; j++) {
      prod[i + j] = at(prod, i + j) + ai * at(b.c, j)
    }
  }
  return makeCyc9(prod, a.d * b.d)
}

export function cyc9Conj(a: Cyc9): Cyc9 {
  const out = new Array<bigint>(9).fill(0n)
  for (let k = 0; k < 6; k++) {
    const idx = (9 - k) % 9
    out[idx] = at(out, idx) + at(a.c, k)
  }
  return makeCyc9(out, a.d)
}

export function cyc9Eq(a: Cyc9, b: Cyc9): boolean {
  return (
    a.d === b.d &&
    a.c[0] === b.c[0] &&
    a.c[1] === b.c[1] &&
    a.c[2] === b.c[2] &&
    a.c[3] === b.c[3] &&
    a.c[4] === b.c[4] &&
    a.c[5] === b.c[5]
  )
}

export function isInZeta9SixthRing(a: Cyc9): boolean {
  let d = a.d
  while (d % 2n === 0n) d /= 2n
  while (d % 3n === 0n) d /= 3n
  return d === 1n
}

export type Cyc9Matrix = readonly (readonly Cyc9[])[]

export function cyc9MatMul(a: Cyc9Matrix, b: Cyc9Matrix): Cyc9[][] {
  const rows = a.length
  const mid = b.length
  const cols = at(b, 0).length
  const out: Cyc9[][] = Array.from({ length: rows }, () => new Array<Cyc9>(cols).fill(CYC9_ZERO))
  for (let i = 0; i < rows; i++) {
    const rowA = at(a, i)
    const rowOut = at(out, i)
    for (let k = 0; k < mid; k++) {
      const aik = at(rowA, k)
      if (cyc9Eq(aik, CYC9_ZERO)) continue
      const rowB = at(b, k)
      for (let j = 0; j < cols; j++) {
        rowOut[j] = cyc9Add(at(rowOut, j), cyc9Mul(aik, at(rowB, j)))
      }
    }
  }
  return out
}

export function cyc9Kron(a: Cyc9Matrix, b: Cyc9Matrix): Cyc9[][] {
  const ar = a.length
  const ac = at(a, 0).length
  const br = b.length
  const bc = at(b, 0).length
  const out: Cyc9[][] = Array.from({ length: ar * br }, () => new Array<Cyc9>(ac * bc).fill(CYC9_ZERO))
  for (let i = 0; i < ar; i++) {
    for (let j = 0; j < ac; j++) {
      const aij = at(at(a, i), j)
      for (let p = 0; p < br; p++) {
        for (let q = 0; q < bc; q++) {
          at(out, i * br + p)[j * bc + q] = cyc9Mul(aij, at(at(b, p), q))
        }
      }
    }
  }
  return out
}

export function cyc9Dagger(a: Cyc9Matrix): Cyc9[][] {
  const rows = a.length
  const cols = at(a, 0).length
  return Array.from({ length: cols }, (_, i) =>
    Array.from({ length: rows }, (__, j) => cyc9Conj(at(at(a, j), i))),
  )
}

export function cyc9MatEq(a: Cyc9Matrix, b: Cyc9Matrix): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    const ra = at(a, i)
    const rb = at(b, i)
    if (ra.length !== rb.length) return false
    for (let j = 0; j < ra.length; j++) {
      if (!cyc9Eq(at(ra, j), at(rb, j))) return false
    }
  }
  return true
}

export function cyc9Identity(dim: number): Cyc9[][] {
  return Array.from({ length: dim }, (_, i) =>
    Array.from({ length: dim }, (__, j) => (i === j ? CYC9_ONE : CYC9_ZERO)),
  )
}

export function cyc9MatPowKron(m: Cyc9Matrix, n: number): Cyc9[][] {
  if (n === 0) return [[CYC9_ONE]]
  let acc: Cyc9[][] = m.map(r => r.slice())
  for (let k = 1; k < n; k++) acc = cyc9Kron(acc, m)
  return acc
}

export function qutritHadamard(): Cyc9[][] {
  return Array.from({ length: 3 }, (_, j) =>
    Array.from({ length: 3 }, (__, k) => cyc9Mul(CYC9_MINUS_I_OVER_SQRT3, cyc9ZetaPow(3 * j * k))),
  )
}

function qutritPhaseEntry(phase9: number, j: number): Cyc9 {
  if (j === 0) return CYC9_ONE
  if (j === 1) return cyc9ZetaPow(phase9)
  return cyc9ZetaPow(-phase9)
}

export function qutritZSpider(inputs: number, outputs: number, phase9: number): Cyc9[][] {
  const inDim = 3 ** inputs
  const outDim = 3 ** outputs
  const mat: Cyc9[][] = Array.from({ length: outDim }, () => new Array<Cyc9>(inDim).fill(CYC9_ZERO))
  for (let j = 0; j < 3; j++) {
    let row = 0
    for (let o = 0; o < outputs; o++) row = row * 3 + j
    let col = 0
    for (let i = 0; i < inputs; i++) col = col * 3 + j
    at(mat, row)[col] = qutritPhaseEntry(phase9, j)
  }
  return mat
}

export function qutritXSpiderUnitary(inputs: number, outputs: number, phase9: number): Cyc9[][] {
  const H = qutritHadamard()
  const Hdag = cyc9Dagger(H)
  const z = qutritZSpider(inputs, outputs, phase9)
  const left = cyc9MatPowKron(H, outputs)
  const right = cyc9MatPowKron(Hdag, inputs)
  return cyc9MatMul(cyc9MatMul(left, z), right)
}

/**
 * Unnormalized algebraic qutrit X-addition spider mu_X^{(k)}: |a_0, ..., a_{k-1}> -> |sum a_i mod 3>
 * (equals (-i sqrt 3)^{k-1} * X_unitary(k, 1, 0), strictly inside Z[zeta_9][1/6]).
 */
export function qutritXAddSpider(inputs: number): Cyc9[][] {
  const inDim = 3 ** inputs
  const mat: Cyc9[][] = Array.from({ length: 3 }, () => new Array<Cyc9>(inDim).fill(CYC9_ZERO))
  for (let col = 0; col < inDim; col++) {
    let tmp = col
    let sum = 0
    for (let i = 0; i < inputs; i++) {
      sum += tmp % 3
      tmp = Math.floor(tmp / 3)
    }
    at(mat, sum % 3)[col] = CYC9_ONE
  }
  return mat
}

export function qutritSwap4(): Cyc9[][] {
  // Swaps middle two wires of a 4-qutrit state: |a, b, c, d> -> |a, c, b, d> (81 x 81)
  const dim = 81
  const mat: Cyc9[][] = Array.from({ length: dim }, () => new Array<Cyc9>(dim).fill(CYC9_ZERO))
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          const inIdx = ((a * 3 + b) * 3 + c) * 3 + d
          const outIdx = ((a * 3 + c) * 3 + b) * 3 + d
          at(mat, outIdx)[inIdx] = CYC9_ONE
        }
      }
    }
  }
  return mat
}

export function qutritCnot(): Cyc9[][] {
  // |a, b> -> |a, (a + b) mod 3> constructed directly from Z(1->2) and X_add(2->1)
  const mat: Cyc9[][] = Array.from({ length: 9 }, () => new Array<Cyc9>(9).fill(CYC9_ZERO))
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const inIdx = a * 3 + b
      const outIdx = a * 3 + ((a + b) % 3)
      at(mat, outIdx)[inIdx] = CYC9_ONE
    }
  }
  return mat
}

/**
 * Genuine entangling 2-qutrit target-wire phase gadget:
 *   G(k) = CNOT_3 * (I_3 x T_3^k) * CNOT_3^2
 * Acting diagonally as G(k) |a, b> = (T_3^k)_{(b - a) mod 3} |a, b>,
 * correlating control wire a and target wire b across Z/3Z.
 */
export function qutritTargetPhaseGadget(k: number): Cyc9[][] {
  const I3 = cyc9Identity(3)
  const cnot = qutritCnot()
  const cnotInv = cyc9MatMul(cnot, cnot)
  const targetTk = cyc9Kron(I3, qutritZSpider(1, 1, k))
  return cyc9MatMul(cyc9MatMul(cnot, targetTk), cnotInv)
}

export interface QutritZxVerificationReport {
  readonly allEntriesInZeta9SixthRing: boolean
  readonly hadamardUnitaryExact: boolean
  readonly zSpiderFusionExact: boolean
  readonly xSpiderFusionExact: boolean
  readonly hadamardColorChangeExact: boolean
  readonly bialgebraExact: boolean
  readonly hopf3WireDisconnectedExact: boolean
  readonly hopf2WireAntipodeNotDisconnected: boolean
  readonly t3CubedEqualsCliffordZ3: boolean
  readonly t3NinthEqualsIdentity: boolean
  readonly t3TargetCnotNonCommutingExact: boolean
  readonly t3PhaseGadgetNonFactorizableExact: boolean
  readonly t3PhaseGadgetFusionExact: boolean
  readonly t3CnotPhaseGadgetSimplificationExact: boolean
}

export function verifyQutritZxCalculus(corruptHopf2WireAsDisconnected = false): QutritZxVerificationReport {
  const H = qutritHadamard()
  const Hdag = cyc9Dagger(H)
  const I3 = cyc9Identity(3)
  const I9 = cyc9Identity(9)

  const hadamardUnitaryExact =
    cyc9MatEq(cyc9MatMul(H, Hdag), I3) && cyc9MatEq(cyc9MatMul(Hdag, H), I3)

  // 1. Spider fusion: Z(2) o Z(5) = Z(7) across both 1 wire and 2 parallel internal wires
  const z1Wire = cyc9MatMul(qutritZSpider(1, 2, 5), qutritZSpider(2, 1, 2))
  const z2Wire = cyc9MatMul(qutritZSpider(2, 1, 5), qutritZSpider(1, 2, 2))
  const zSpiderFusionExact =
    cyc9MatEq(z1Wire, qutritZSpider(2, 2, 7)) && cyc9MatEq(z2Wire, qutritZSpider(1, 1, 7))

  const x1Wire = cyc9MatMul(qutritXSpiderUnitary(1, 2, 4), qutritXSpiderUnitary(2, 1, 3))
  const x2Wire = cyc9MatMul(qutritXSpiderUnitary(2, 1, 4), qutritXSpiderUnitary(1, 2, 3))
  const xSpiderFusionExact =
    cyc9MatEq(x1Wire, qutritXSpiderUnitary(2, 2, 7)) && cyc9MatEq(x2Wire, qutritXSpiderUnitary(1, 1, 7))

  // 2. Hadamard color change: H^{x2} Z(1)_{1->2} Hdag = X(1)_{1->2} and inverse
  const z12 = qutritZSpider(1, 2, 1)
  const x12 = qutritXSpiderUnitary(1, 2, 1)
  const colorBack = cyc9MatMul(cyc9MatMul(cyc9Kron(Hdag, Hdag), x12), H)
  const hadamardColorChangeExact = cyc9MatEq(colorBack, z12)

  // 3. CON-DUP bialgebra: Delta_Z o mu_X = (mu_X x mu_X) o SWAP_23 o (Delta_Z x Delta_Z)
  const deltaZ = qutritZSpider(1, 2, 0)
  const muX = qutritXAddSpider(2)
  const bialgLhs = cyc9MatMul(deltaZ, muX)
  const bialgRhs = cyc9MatMul(
    cyc9MatMul(cyc9Kron(muX, muX), qutritSwap4()),
    cyc9Kron(deltaZ, deltaZ),
  )
  const bialgebraExact = cyc9MatEq(bialgLhs, bialgRhs)

  // 4. 3-wire qutrit Hopf disconnection: mu_X^{(3)} o Delta_Z^{(3)} = |0>(<0|+<1|+<2|)
  const hopf3 = cyc9MatMul(qutritXAddSpider(3), qutritZSpider(1, 3, 0))
  const disconnectedTarget: Cyc9[][] = [
    [CYC9_ONE, CYC9_ONE, CYC9_ONE],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
  ]
  const hopf3WireDisconnectedExact = cyc9MatEq(hopf3, disconnectedTarget)

  // Negative control: 2-wire Hopf on qutrits yields charge-conjugation antipode |a> -> |-a mod 3>,
  // which has rank 3 and does NOT disconnect!
  const hopf2 = cyc9MatMul(qutritXAddSpider(2), qutritZSpider(1, 2, 0))
  const antipode: Cyc9[][] = [
    [CYC9_ONE, CYC9_ZERO, CYC9_ZERO],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ONE],
    [CYC9_ZERO, CYC9_ONE, CYC9_ZERO],
  ]
  const hopf2WireAntipodeNotDisconnected = corruptHopf2WireAsDisconnected
    ? cyc9MatEq(hopf2, disconnectedTarget)
    : cyc9MatEq(hopf2, antipode) && !cyc9MatEq(hopf2, disconnectedTarget)

  // 5. Non-Clifford T_3 = Z(1) circuit simplification
  const t3 = qutritZSpider(1, 1, 1)
  const t3Sq = cyc9MatMul(t3, t3)
  const t3Cubed = cyc9MatMul(t3Sq, t3)
  const z3Clifford = qutritZSpider(1, 1, 3)
  const t3CubedEqualsCliffordZ3 = cyc9MatEq(t3Cubed, z3Clifford)
  const t3Ninth = cyc9MatMul(cyc9MatMul(t3Cubed, t3Cubed), t3Cubed)
  const t3NinthEqualsIdentity = cyc9MatEq(t3Ninth, I3)

  // Real non-commuting entangling 2-qutrit target-wire CNOT_3 phase gadget:
  //   [I_3 x T_3, CNOT_3] != 0
  //   G(k) = CNOT_3 (I_3 x T_3^k) CNOT_3^2  (diagonal: |a, b> -> (T_3^k)_{(b - a) mod 3} |a, b>)
  //   G(1) is non-factorizable (not A x B), G(1) G(2) = G(3), and G(1) G(2) G(6) = I_9.
  const cnot = qutritCnot()
  const targetT1 = cyc9Kron(I3, qutritZSpider(1, 1, 1))
  const t3TargetCnotNonCommutingExact = !cyc9MatEq(
    cyc9MatMul(targetT1, cnot),
    cyc9MatMul(cnot, targetT1),
  )

  const g1 = qutritTargetPhaseGadget(1)
  const g2 = qutritTargetPhaseGadget(2)
  const g3 = qutritTargetPhaseGadget(3)
  const g6 = qutritTargetPhaseGadget(6)

  // Verify G(1) is diagonal and strictly non-factorizable as A x B:
  // For any diagonal A x B, every 2x2 minor D_{a1,b1}*D_{a2,b2} == D_{a1,b2}*D_{a2,b1} must hold.
  // On (a1,a2)=(0,1), (b1,b2)=(0,2): G(1)|0,0>*G(1)|1,2> = 1*zeta = zeta != zeta^{-2} = G(1)|0,2>*G(1)|1,0>.
  let g1Diagonal = true
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (r !== c && !cyc9Eq(at(at(g1, r), c), CYC9_ZERO)) g1Diagonal = false
    }
  }
  const minorLhs = cyc9Mul(at(at(g1, 0), 0), at(at(g1, 5), 5))
  const minorRhs = cyc9Mul(at(at(g1, 2), 2), at(at(g1, 3), 3))
  const t3PhaseGadgetNonFactorizableExact = g1Diagonal && !cyc9Eq(minorLhs, minorRhs)

  const g12 = cyc9MatMul(g1, g2)
  const t3PhaseGadgetFusionExact = cyc9MatEq(g12, g3)
  const circuit = cyc9MatMul(g12, g6)
  const t3CnotPhaseGadgetSimplificationExact =
    t3TargetCnotNonCommutingExact &&
    t3PhaseGadgetNonFactorizableExact &&
    t3PhaseGadgetFusionExact &&
    cyc9MatEq(circuit, I9)

  // Check every entry of H, x12, z1Wire, x1Wire, bialgLhs, hopf3, G(1..3,6), circuit lies in Z[zeta_9][1/6]
  let allEntriesInZeta9SixthRing = true
  for (const mat of [H, x12, z1Wire, x1Wire, bialgLhs, hopf3, g1, g2, g3, g6, circuit]) {
    for (const row of mat) {
      for (const cell of row) {
        if (!isInZeta9SixthRing(cell)) allEntriesInZeta9SixthRing = false
      }
    }
  }

  return {
    allEntriesInZeta9SixthRing,
    hadamardUnitaryExact,
    zSpiderFusionExact,
    xSpiderFusionExact,
    hadamardColorChangeExact,
    bialgebraExact,
    hopf3WireDisconnectedExact,
    hopf2WireAntipodeNotDisconnected,
    t3CubedEqualsCliffordZ3,
    t3NinthEqualsIdentity,
    t3TargetCnotNonCommutingExact,
    t3PhaseGadgetNonFactorizableExact,
    t3PhaseGadgetFusionExact,
    t3CnotPhaseGadgetSimplificationExact,
  }
}

export interface D4DockSlotAssignment {
  readonly agentId: number
  readonly port: number
  readonly bank: 0 | 1 | 2
  readonly d4FacetSlot: number
}

export interface D4DockEmbeddingReport {
  readonly totalPortsAssigned: number
  readonly dockCapacity: number
  readonly bankCounts: readonly [number, number, number]
  readonly zeroSlotCollisions: boolean
  readonly allIntraBankOrthogonalOrAntipodal: boolean
  readonly assignments: readonly D4DockSlotAssignment[]
}

/**
 * Embeds up to 8 three-port interaction agents (24 total ports) into a single 24-port D_4 dock,
 * routing port 0 (principal) to Bank 0, port 1 (aux1) to Bank 1, and port 2 (aux2) to Bank 2
 * across the exact 24 = 8 + 8 + 8 inscribed 16-cell bank partition.
 */
export function embedAgentsInD4Dock(
  agentIds: readonly number[],
  corruptDuplicateSlot = false,
): D4DockEmbeddingReport {
  if (agentIds.length > 8) {
    throw new Error(`A single 24-port D_4 dock holds at most 8 three-port agents, got ${agentIds.length}`)
  }
  const usedSlots = new Set<number>()
  let zeroSlotCollisions = true
  const assignments: D4DockSlotAssignment[] = []
  const bankCounts: [number, number, number] = [0, 0, 0]

  for (let i = 0; i < agentIds.length; i++) {
    const aid = at(agentIds, i)
    for (let p = 0; p < 3; p++) {
      const bank = p as 0 | 1 | 2
      const slot = corruptDuplicateSlot && i === 1 && p === 0
        ? at(THREE_BANKS_16CELL[0], 0)
        : at(THREE_BANKS_16CELL[bank], i)
      if (usedSlots.has(slot)) zeroSlotCollisions = false
      usedSlots.add(slot)
      bankCounts[bank]++
      assignments.push({ agentId: aid, port: p, bank, d4FacetSlot: slot })
    }
  }

  let allIntraBankOrthogonalOrAntipodal = true
  for (let b = 0; b < 3; b++) {
    const slots = at(THREE_BANKS_16CELL, b)
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        if (at(at(ADJ24, at(slots, i)), at(slots, j))) {
          allIntraBankOrthogonalOrAntipodal = false
        }
      }
    }
  }

  return {
    totalPortsAssigned: assignments.length,
    dockCapacity: 24,
    bankCounts,
    zeroSlotCollisions,
    allIntraBankOrthogonalOrAntipodal,
    assignments,
  }
}

export { CUSP_LAYER_FACETS, DOWNWARD_CUSP_18, INDEPENDENT_DOWNWARD_6 }
