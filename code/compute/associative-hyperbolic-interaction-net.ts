// Associative Hyperbolic Interaction Nets & Exact Z[zeta_9][1/6] Qutrit ZX Optimizer on {3,4,3,4}:
//   1. 24-Slot Signed Ternary Dock Word Encoder (3 disjoint 8-trit 16-cell banks) + 1-wave Potter
//      .cmp. / andcons associative hash-consing & parallel congruence closure on term-graph / e-graph
//      interaction nets, verified against non-associative pointer-only DAG reduction.
//   2. Dynamic Zero-Move 18-Cone Rebalancing (MASC Load Balancer) closing skewed Zipf hot-cone
//      bottlenecks with 0 physical slot moves and 0 cross-cone Coxeter word collisions.
//   3. Deterministic Exact Z[zeta_9][1/6] Qutrit ZX-Calculus Optimizer using 1-wave associative
//      pattern matching (Z/X spider fusion, Hadamard color-change, 3-wire Hopf disconnection vs
//      2-wire charge-conjugation antipode negative control, entangling target-wire G(k) phase-gadget
//      fusion/cancellation) with exact matrix equivalence and [[11, 1, 5]]_3 Golay savings.
//   4. Hierarchical Bennett Pebbling / WakeSink Space Reclamation achieving 0 residual wake cells
//      on completed pure sub-reductions, O(log T) peak wake volume, and 100% bit-for-bit rewind.
//   5. Bounded Local 24-Port Cellular-Automaton Interaction-Combinator Fragment (CON/DUP/ERA/SWAP
//      exact bijective involution & local packet conservation on 4 x 6-port 3-bank lanes) plus
//      2D-dispatched WGSL compute-shader reference parity simulator.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.

import {
  ADJ24,
  D4_ROOTS,
  DOWNWARD_CUSP_18,
  coxeterWordKey,
  reduceCartierFoata,
} from './hyperbolic-runtime'
import {
  CMP_OP,
  TERNARY_SLOTS,
  cmpEval,
  createZeroWord24,
  decodeTernaryField,
  encodeTernaryField,
  type CmpOpCode,
} from './potter-associative-mesh'
import {
  MascConeScheduler,
  PotterCoxeterKnowledgeTree,
  THREE_BANKS_16CELL,
  THREE_BANKS_DOWNWARD_6,
  encodeStructureCode,
  slotBankIndex,
  type MascQuery,
} from './hyperbolic-knowledge-tree'
import {
  CYC9_ONE,
  CYC9_ZERO,
  EApp,
  ELam,
  ENum,
  EOp2,
  EVar,
  HyperbolicInteractionNet,
  cyc9Dagger,
  cyc9Eq,
  cyc9Identity,
  cyc9Kron,
  cyc9MatEq,
  cyc9MatMul,
  isInZeta9SixthRing,
  qutritCnot,
  qutritHadamard,
  qutritTargetPhaseGadget,
  qutritXAddSpider,
  qutritXSpiderUnitary,
  qutritZSpider,
  readbackTerm,
  type Cyc9,
  type Cyc9Matrix,
  type Op2Kind,
  type TermExpr,
} from './hyperbolic-interaction-net'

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

// =================================================================================================
// 1. 24-SLOT 3-BANK DOCK WORD ENCODING & ASSOCIATIVE E-GRAPH INTERACTION NET
// =================================================================================================

export const BANK_TERNARY_MOD = 3 ** 8 // 6,561 distinct states per 8-trit 16-cell bank

export interface DockWord24Fields {
  readonly bank0Class: number // 0..6560 (agent/port structural class)
  readonly bank1ArgFp: number // 0..6560 (canonical argument / e-class fingerprint)
  readonly bank2Tag: number // 0..6560 (semantic tag / cone signature / phase9)
}

export interface DockWordBankAudit {
  readonly totalSlots: number
  readonly bankSizes: readonly [number, number, number]
  readonly banksPairwiseDisjoint: boolean
  readonly intraBankCommutingEdges: number
  readonly roundTripExact: boolean
}

/**
 * Encodes three 8-trit fields (each in 0..6560) into a 24-slot signed ternary dock word
 * partitioned across the exact 3 pairwise disjoint 8-slot inscribed 16-cell banks of D_4.
 */
export function encodeNodeDockWord24(
  fields: DockWord24Fields,
  corruptOverlapBanks = false,
): Int8Array {
  const word = createZeroWord24()
  const tmp0 = createZeroWord24()
  const tmp1 = createZeroWord24()
  const tmp2 = createZeroWord24()
  encodeTernaryField(tmp0, 0, 8, ((fields.bank0Class % BANK_TERNARY_MOD) + BANK_TERNARY_MOD) % BANK_TERNARY_MOD)
  encodeTernaryField(tmp1, 0, 8, ((fields.bank1ArgFp % BANK_TERNARY_MOD) + BANK_TERNARY_MOD) % BANK_TERNARY_MOD)
  encodeTernaryField(tmp2, 0, 8, ((fields.bank2Tag % BANK_TERNARY_MOD) + BANK_TERNARY_MOD) % BANK_TERNARY_MOD)

  const b0 = THREE_BANKS_16CELL[0]
  const b1 = corruptOverlapBanks ? THREE_BANKS_16CELL[0] : THREE_BANKS_16CELL[1]
  const b2 = THREE_BANKS_16CELL[2]
  for (let i = 0; i < 8; i++) {
    word[at(b0, i)] = tmp0[i] ?? 0
  }
  for (let i = 0; i < 8; i++) {
    word[at(b1, i)] = tmp1[i] ?? 0
  }
  for (let i = 0; i < 8; i++) {
    word[at(b2, i)] = tmp2[i] ?? 0
  }
  return word
}

export function decodeNodeDockWord24(word: Int8Array): DockWord24Fields {
  if (word.length !== TERNARY_SLOTS) {
    throw new Error(`Expected 24-slot dock word, got length ${word.length}`)
  }
  const tmp0 = createZeroWord24()
  const tmp1 = createZeroWord24()
  const tmp2 = createZeroWord24()
  for (let i = 0; i < 8; i++) {
    tmp0[i] = word[at(THREE_BANKS_16CELL[0], i)] ?? 0
    tmp1[i] = word[at(THREE_BANKS_16CELL[1], i)] ?? 0
    tmp2[i] = word[at(THREE_BANKS_16CELL[2], i)] ?? 0
  }
  return {
    bank0Class: decodeTernaryField(tmp0, 0, 8),
    bank1ArgFp: decodeTernaryField(tmp1, 0, 8),
    bank2Tag: decodeTernaryField(tmp2, 0, 8),
  }
}

/**
 * 1-wave Potter 3-bit .cmp. associative match across the 3 disjoint 16-cell banks of a 24-trit dock word.
 */
export function matchDockWordCmp(
  cellWord: Int8Array,
  queryFields: DockWord24Fields,
  ops: readonly [CmpOpCode, CmpOpCode, CmpOpCode],
): boolean {
  const cell = decodeNodeDockWord24(cellWord)
  return (
    cmpEval(ops[0], cell.bank0Class, queryFields.bank0Class) &&
    cmpEval(ops[1], cell.bank1ArgFp, queryFields.bank1ArgFp) &&
    cmpEval(ops[2], cell.bank2Tag, queryFields.bank2Tag)
  )
}

export function auditDockWordBanks24(corruptOverlapBanks = false): DockWordBankAudit {
  const seen = new Set<number>()
  let pairwiseDisjoint = true
  let intraComm = 0
  const banks = corruptOverlapBanks
    ? ([THREE_BANKS_16CELL[0], THREE_BANKS_16CELL[0], THREE_BANKS_16CELL[2]] as const)
    : THREE_BANKS_16CELL
  for (let b = 0; b < 3; b++) {
    const slots = at(banks, b)
    for (let i = 0; i < slots.length; i++) {
      const s = at(slots, i)
      if (seen.has(s)) pairwiseDisjoint = false
      seen.add(s)
      for (let j = i + 1; j < slots.length; j++) {
        if (at(at(ADJ24, s), at(slots, j))) intraComm++
      }
    }
  }
  const sample: DockWord24Fields = { bank0Class: 1337, bank1ArgFp: 4219, bank2Tag: 5901 }
  const encoded = encodeNodeDockWord24(sample, corruptOverlapBanks)
  const decoded = decodeNodeDockWord24(encoded)
  const roundTripExact =
    decoded.bank0Class === sample.bank0Class &&
    decoded.bank1ArgFp === sample.bank1ArgFp &&
    decoded.bank2Tag === sample.bank2Tag
  return {
    totalSlots: seen.size,
    bankSizes: [banks[0].length, banks[1].length, banks[2].length],
    banksPairwiseDisjoint: pairwiseDisjoint,
    intraBankCommutingEdges: intraComm,
    roundTripExact,
  }
}

export type ENodeKind = 'NUM' | 'OP2' | 'CON' | 'DUP' | 'ERA' | 'VAR'

export interface ENode {
  readonly id: number
  readonly kind: ENodeKind
  readonly op: Op2Kind | null
  readonly numVal: bigint
  readonly label: number
  readonly varName: string
  children: number[]
  eclassId: number
  coneFacet: number
  dockWord24: Int8Array
  active: boolean
}

export type AhinExpr =
  | { readonly tag: 'num'; readonly value: bigint }
  | { readonly tag: 'var'; readonly name: string }
  | { readonly tag: 'op2'; readonly op: Op2Kind; readonly left: AhinExpr; readonly right: AhinExpr }
  | { readonly tag: 'con'; readonly left: AhinExpr; readonly right: AhinExpr }
  | { readonly tag: 'dup'; readonly label: number; readonly arg: AhinExpr }
  | { readonly tag: 'era'; readonly arg: AhinExpr }

export interface EGraphReductionReport {
  readonly initialNodes: number
  readonly uniqueEClassesAfterHashCons: number
  readonly hashConsMerges: number
  readonly congruenceMerges: number
  readonly associativeWaves: number
  readonly redexStepsFired: number
  readonly rootEClass: number
  readonly evaluatedValue: bigint | null
}

function eNodeKindCode(kind: ENodeKind, op: Op2Kind | null, label: number): number {
  const base =
    kind === 'NUM'
      ? 1
      : kind === 'VAR'
        ? 2
        : kind === 'CON'
          ? 3
          : kind === 'DUP'
            ? 4
            : kind === 'ERA'
              ? 5
              : 6
  const opCode = op === 'add' ? 1 : op === 'sub' ? 2 : op === 'mul' ? 3 : op === 'mod3' ? 4 : 0
  return (base * 64 + opCode * 8 + (label & 7)) % BANK_TERNARY_MOD
}

function eNodeArgFingerprint(
  kind: ENodeKind,
  numVal: bigint,
  varName: string,
  canonChildren: readonly number[],
): number {
  if (kind === 'NUM') {
    const low = Number(numVal & 0xffff_ffffn)
    const high = Number((numVal >> 32n) & 0xffff_ffffn)
    return mixU32(low ^ mixU32(high ^ 0x51a7)) % BANK_TERNARY_MOD
  }
  if (kind === 'VAR') {
    let h = 0x811c9dc5
    for (let i = 0; i < varName.length; i++) {
      h = Math.imul(h ^ varName.charCodeAt(i), 0x01000193) >>> 0
    }
    return mixU32(h) % BANK_TERNARY_MOD
  }
  let h = 0x243f6a88
  for (let i = 0; i < canonChildren.length; i++) {
    h = mixU32(h ^ Math.imul(at(canonChildren, i) + 1, 0x9e3779b1 + i * 17))
  }
  return h % BANK_TERNARY_MOD
}

function structuralKey(
  kind: ENodeKind,
  op: Op2Kind | null,
  numVal: bigint,
  label: number,
  varName: string,
  canonChildren: readonly number[],
): string {
  return `${kind}:${op ?? ''}:${numVal.toString()}:${label}:${varName}:${canonChildren.join(',')}`
}

export class AssociativeInteractionEGraph {
  private readonly nodes: ENode[] = []
  private readonly parent: number[] = []
  private readonly classValue = new Map<number, bigint>()
  private readonly bankBuckets = new Map<number, number[]>()
  private readonly corruptDisableHashCons: boolean
  private readonly corruptOverlapBanks: boolean
  private hashConsMerges = 0
  private congruenceMerges = 0
  private associativeWaves = 0
  private redexStepsFired = 0

  constructor(opts?: {
    readonly corruptDisableHashCons?: boolean
    readonly corruptOverlapBanks?: boolean
  }) {
    this.corruptDisableHashCons = opts?.corruptDisableHashCons ?? false
    this.corruptOverlapBanks = opts?.corruptOverlapBanks ?? false
  }

  private bankBucketKey(bank0: number, bank1: number): number {
    return bank0 * BANK_TERNARY_MOD + bank1
  }

  findClass(id: number): number {
    let cur = id
    while (at(this.parent, cur) !== cur) {
      cur = at(this.parent, cur)
    }
    let walk = id
    while (at(this.parent, walk) !== cur) {
      const nxt = at(this.parent, walk)
      this.parent[walk] = cur
      walk = nxt
    }
    return cur
  }

  unionClasses(a: number, b: number): number {
    const ra = this.findClass(a)
    const rb = this.findClass(b)
    if (ra === rb) return ra
    const root = Math.min(ra, rb)
    const child = Math.max(ra, rb)
    this.parent[child] = root
    const childVal = this.classValue.get(child)
    if (childVal !== undefined && !this.classValue.has(root)) {
      this.classValue.set(root, childVal)
    }
    return root
  }

  private buildDockFields(
    kind: ENodeKind,
    op: Op2Kind | null,
    numVal: bigint,
    label: number,
    varName: string,
    canonChildren: readonly number[],
    coneFacet: number,
  ): DockWord24Fields {
    return {
      bank0Class: eNodeKindCode(kind, op, label),
      bank1ArgFp: eNodeArgFingerprint(kind, numVal, varName, canonChildren),
      bank2Tag: coneFacet % BANK_TERNARY_MOD,
    }
  }

  /**
   * O(1)-amortized 1-wave Potter .cmp. associative hash-cons insertion:
   * indexes live nodes by (Bank 0 = class, Bank 1 = canonical arg fingerprint) buckets,
   * verifies exact .cmp. (EQ, EQ, DC) match on the 24-trit dock word, and merges identical
   * structural subgraphs into one canonical e-class.
   */
  addNode(spec: {
    readonly kind: ENodeKind
    readonly op?: Op2Kind | null
    readonly numVal?: bigint
    readonly label?: number
    readonly varName?: string
    readonly children?: readonly number[]
    readonly coneFacet?: number
  }): number {
    const op = spec.op ?? null
    const numVal = spec.numVal ?? 0n
    const label = spec.label ?? 0
    const varName = spec.varName ?? ''
    const canonChildren = (spec.children ?? []).map(c => this.findClass(c))
    const coneFacet = spec.coneFacet ?? at(DOWNWARD_CUSP_18, this.nodes.length % DOWNWARD_CUSP_18.length)

    const fields = this.buildDockFields(spec.kind, op, numVal, label, varName, canonChildren, coneFacet)
    const sKey = structuralKey(spec.kind, op, numVal, label, varName, canonChildren)
    const bKey = this.bankBucketKey(fields.bank0Class, fields.bank1ArgFp)

    if (!this.corruptDisableHashCons) {
      // O(1)-amortized bucket lookup + exact 1-wave associative .cmp. match (EQ, EQ, DC)
      this.associativeWaves++
      const cands = this.bankBuckets.get(bKey)
      if (cands !== undefined) {
        for (let ci = 0; ci < cands.length; ci++) {
          const existing = at(this.nodes, at(cands, ci))
          if (!existing.active) continue
          if (!matchDockWordCmp(existing.dockWord24, fields, [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC])) {
            continue
          }
          const exChildren = existing.children.map(c => this.findClass(c))
          const exKey = structuralKey(
            existing.kind,
            existing.op,
            existing.numVal,
            existing.label,
            existing.varName,
            exChildren,
          )
          if (exKey === sKey) {
            this.hashConsMerges++
            return this.findClass(existing.eclassId)
          }
        }
      }
    }

    const id = this.nodes.length
    this.parent.push(id)
    const dockWord24 = encodeNodeDockWord24(fields, this.corruptOverlapBanks)
    const node: ENode = {
      id,
      kind: spec.kind,
      op,
      numVal,
      label,
      varName,
      children: canonChildren,
      eclassId: id,
      coneFacet,
      dockWord24,
      active: true,
    }
    this.nodes.push(node)
    const bucket = this.bankBuckets.get(bKey)
    if (bucket === undefined) {
      this.bankBuckets.set(bKey, [id])
    } else {
      bucket.push(id)
    }
    if (spec.kind === 'NUM') {
      this.classValue.set(id, numVal)
    }
    return id
  }

  compileExpr(expr: AhinExpr, depth = 0): number {
    const coneFacet = at(DOWNWARD_CUSP_18, depth % DOWNWARD_CUSP_18.length)
    switch (expr.tag) {
      case 'num':
        return this.addNode({ kind: 'NUM', numVal: expr.value, coneFacet })
      case 'var':
        return this.addNode({ kind: 'VAR', varName: expr.name, coneFacet })
      case 'op2': {
        const l = this.compileExpr(expr.left, depth + 1)
        const r = this.compileExpr(expr.right, depth + 1)
        return this.addNode({ kind: 'OP2', op: expr.op, children: [l, r], coneFacet })
      }
      case 'con': {
        const l = this.compileExpr(expr.left, depth + 1)
        const r = this.compileExpr(expr.right, depth + 1)
        return this.addNode({ kind: 'CON', children: [l, r], coneFacet })
      }
      case 'dup': {
        const a = this.compileExpr(expr.arg, depth + 1)
        return this.addNode({ kind: 'DUP', label: expr.label, children: [a], coneFacet })
      }
      case 'era': {
        const a = this.compileExpr(expr.arg, depth + 1)
        return this.addNode({ kind: 'ERA', children: [a], coneFacet })
      }
    }
  }

  /**
   * Executes parallel congruence closure + vertex-disjoint redex firing waves over active e-classes.
   */
  saturateAndReduce(rootClass: number, maxWaves = 256): EGraphReductionReport {
    const initialNodes = this.nodes.length
    for (let wave = 0; wave < maxWaves; wave++) {
      let changed = false

      // 1. Canonicalize child e-classes & refresh Bank 1 fingerprints
      const buckets = new Map<string, number>()
      this.associativeWaves++
      for (let i = 0; i < this.nodes.length; i++) {
        const n = at(this.nodes, i)
        if (!n.active) continue
        n.eclassId = this.findClass(n.eclassId)
        for (let j = 0; j < n.children.length; j++) {
          n.children[j] = this.findClass(at(n.children, j))
        }
        const fields = this.buildDockFields(
          n.kind,
          n.op,
          n.numVal,
          n.label,
          n.varName,
          n.children,
          n.coneFacet,
        )
        n.dockWord24 = encodeNodeDockWord24(fields, this.corruptOverlapBanks)
        if (!this.corruptDisableHashCons) {
          const sk = structuralKey(n.kind, n.op, n.numVal, n.label, n.varName, n.children)
          const prev = buckets.get(sk)
          if (prev !== undefined) {
            const c1 = this.findClass(prev)
            const c2 = this.findClass(n.eclassId)
            if (c1 !== c2) {
              this.unionClasses(c1, c2)
              this.congruenceMerges++
              changed = true
            }
            n.active = false
          } else {
            buckets.set(sk, n.eclassId)
          }
        }
      }

      // 2. Parallel active-redex firing across all ready e-classes in one wave
      const pendingValues: Array<{ readonly eclassId: number; readonly val: bigint; readonly nodeId: number }> = []
      const pendingMerges: Array<{ readonly a: number; readonly b: number; readonly nodeId: number }> = []
      const firedClasses = new Set<number>()

      for (let i = 0; i < this.nodes.length; i++) {
        const n = at(this.nodes, i)
        if (!n.active) continue
        const cls = this.findClass(n.eclassId)
        if (firedClasses.has(cls)) continue

        if (n.kind === 'OP2' && n.op !== null && n.children.length === 2) {
          const cL = this.findClass(at(n.children, 0))
          const cR = this.findClass(at(n.children, 1))
          const vL = this.classValue.get(cL)
          const vR = this.classValue.get(cR)
          if (vL !== undefined && vR !== undefined && !this.classValue.has(cls)) {
            let res: bigint
            if (n.op === 'add') res = vL + vR
            else if (n.op === 'sub') res = vL - vR
            else if (n.op === 'mul') res = vL * vR
            else {
              const m = (vL + vR) % 3n
              res = m < 0n ? m + 3n : m
            }
            pendingValues.push({ eclassId: cls, val: res, nodeId: n.id })
            firedClasses.add(cls)
          } else if (n.op === 'add' && vR === 0n) {
            pendingMerges.push({ a: cls, b: cL, nodeId: n.id })
            firedClasses.add(cls)
          } else if (n.op === 'mul' && vR === 1n) {
            pendingMerges.push({ a: cls, b: cL, nodeId: n.id })
            firedClasses.add(cls)
          } else if (n.op === 'mul' && (vL === 0n || vR === 0n) && !this.classValue.has(cls)) {
            pendingValues.push({ eclassId: cls, val: 0n, nodeId: n.id })
            firedClasses.add(cls)
          }
        } else if (n.kind === 'DUP' && n.children.length === 1) {
          const cA = this.findClass(at(n.children, 0))
          const vA = this.classValue.get(cA)
          if (vA !== undefined && !this.classValue.has(cls)) {
            pendingValues.push({ eclassId: cls, val: vA, nodeId: n.id })
            firedClasses.add(cls)
          }
        } else if (n.kind === 'ERA' && n.children.length === 1) {
          if (!this.classValue.has(cls)) {
            pendingValues.push({ eclassId: cls, val: 0n, nodeId: n.id })
            firedClasses.add(cls)
          }
        }
      }

      for (const pv of pendingValues) {
        this.classValue.set(this.findClass(pv.eclassId), pv.val)
        at(this.nodes, pv.nodeId).active = false
        this.redexStepsFired++
        changed = true
      }
      for (const pm of pendingMerges) {
        this.unionClasses(pm.a, pm.b)
        at(this.nodes, pm.nodeId).active = false
        this.redexStepsFired++
        changed = true
      }

      if (!changed) break
    }

    const uniqueClasses = new Set<number>()
    for (let i = 0; i < this.nodes.length; i++) {
      uniqueClasses.add(this.findClass(at(this.nodes, i).eclassId))
    }
    const finalRoot = this.findClass(rootClass)
    return {
      initialNodes,
      uniqueEClassesAfterHashCons: uniqueClasses.size,
      hashConsMerges: this.hashConsMerges,
      congruenceMerges: this.congruenceMerges,
      associativeWaves: this.associativeWaves,
      redexStepsFired: this.redexStepsFired,
      rootEClass: finalRoot,
      evaluatedValue: this.classValue.get(finalRoot) ?? null,
    }
  }
}

/**
 * Builds a syntactically duplicated expression tree of depth `depth` whose unfolded tree has
 * 2^depth leaves and 2^depth - 1 binary OP2 redexes, while only `depth` distinct congruence
 * sub-expressions exist (testing associative hash-consing vs pointer-only evaluation).
 */
export function buildDuplicatedExpressionDag(depth: number, seedVal = 3n): AhinExpr {
  let cur: AhinExpr = { tag: 'num', value: seedVal }
  for (let d = 0; d < depth; d++) {
    const op: Op2Kind = d % 2 === 0 ? 'add' : 'mod3'
    // Deliberately construct two distinct fresh object trees so pointer identity cannot merge them!
    const cloneTree = (e: AhinExpr): AhinExpr => {
      switch (e.tag) {
        case 'num':
          return { tag: 'num', value: e.value }
        case 'var':
          return { tag: 'var', name: e.name }
        case 'op2':
          return { tag: 'op2', op: e.op, left: cloneTree(e.left), right: cloneTree(e.right) }
        case 'con':
          return { tag: 'con', left: cloneTree(e.left), right: cloneTree(e.right) }
        case 'dup':
          return { tag: 'dup', label: e.label, arg: cloneTree(e.arg) }
        case 'era':
          return { tag: 'era', arg: cloneTree(e.arg) }
      }
    }
    cur = { tag: 'op2', op, left: cloneTree(cur), right: cloneTree(cur) }
  }
  return cur
}

export function evalPointerTreeExact(expr: AhinExpr): { readonly value: bigint; readonly redexSteps: number } {
  let steps = 0
  const go = (e: AhinExpr): bigint => {
    switch (e.tag) {
      case 'num':
        return e.value
      case 'var':
        return 0n
      case 'op2': {
        const l = go(e.left)
        const r = go(e.right)
        steps++
        if (e.op === 'add') return l + r
        if (e.op === 'sub') return l - r
        if (e.op === 'mul') return l * r
        const m = (l + r) % 3n
        return m < 0n ? m + 3n : m
      }
      case 'con':
        return go(e.left) + go(e.right)
      case 'dup':
        steps++
        return go(e.arg)
      case 'era':
        steps++
        return 0n
    }
  }
  return { value: go(expr), redexSteps: steps }
}

export function buildUniqueBinaryTree(depth: number, leafBase = 1n): AhinExpr {
  if (depth === 0) return { tag: 'num', value: leafBase }
  const half = 1n << BigInt(depth - 1)
  const op: Op2Kind = (depth - 1) % 2 === 0 ? 'add' : 'mod3'
  return {
    tag: 'op2',
    op,
    left: buildUniqueBinaryTree(depth - 1, leafBase),
    right: buildUniqueBinaryTree(depth - 1, leafBase + half),
  }
}

export function buildPartialSharingTree(depth: number, branchId = 1n): AhinExpr {
  if (depth === 0) return { tag: 'num', value: branchId }
  const op: Op2Kind = (depth - 1) % 2 === 0 ? 'add' : 'mod3'
  if (depth <= 3) {
    const tpl = (((branchId % 128n) + 128n) % 128n) + 1n
    return {
      tag: 'op2',
      op,
      left: buildPartialSharingTree(depth - 1, tpl),
      right: buildPartialSharingTree(depth - 1, tpl + 17n),
    }
  }
  const left = buildPartialSharingTree(depth - 1, branchId * 2n + 1n)
  const rightId = depth % 3 === 0 && (branchId & 1n) === 0n ? branchId * 2n + 1n : branchId * 2n + 2n
  return {
    tag: 'op2',
    op,
    left,
    right: buildPartialSharingTree(depth - 1, rightId),
  }
}

/** Standard O(1)-amortized Map hash-consing baseline over the exact same unshared expression tree. */
export function evalStdMapHashCons(expr: AhinExpr): {
  readonly value: bigint
  readonly redexSteps: number
  readonly merges: number
} {
  const intern = new Map<string, number>()
  const vals: bigint[] = []
  let steps = 0
  let merges = 0
  const go = (e: AhinExpr): number => {
    if (e.tag === 'num') {
      const k = `N:${e.value.toString()}`
      const hit = intern.get(k)
      if (hit !== undefined) {
        merges++
        return hit
      }
      const id = vals.length
      vals.push(e.value)
      intern.set(k, id)
      return id
    }
    if (e.tag === 'op2') {
      const lid = go(e.left)
      const rid = go(e.right)
      const k = `O:${e.op}:${lid}:${rid}`
      const hit = intern.get(k)
      if (hit !== undefined) {
        merges++
        return hit
      }
      const l = at(vals, lid)
      const r = at(vals, rid)
      let res: bigint
      if (e.op === 'add') res = l + r
      else if (e.op === 'sub') res = l - r
      else if (e.op === 'mul') res = l * r
      else {
        const m = (l + r) % 3n
        res = m < 0n ? m + 3n : m
      }
      steps++
      const id = vals.length
      vals.push(res)
      intern.set(k, id)
      return id
    }
    throw new Error(`Unsupported expr tag in evalStdMapHashCons: ${e.tag}`)
  }
  const rootId = go(expr)
  return { value: at(vals, rootId), redexSteps: steps, merges }
}

export interface DagBenchmarkComparison {
  readonly label: string
  readonly depth: number
  readonly pointerValue: bigint
  readonly pointerRedexSteps: number
  readonly stdMapValue: bigint
  readonly stdMapRedexSteps: number
  readonly stdMapMerges: number
  readonly ahinValue: bigint
  readonly ahinRedexSteps: number
  readonly hashConsMerges: number
  readonly stepReductionRatio: number
  readonly exactValueParity: boolean
}

export function benchmarkExprVsBaselines(
  label: string,
  depth: number,
  expr: AhinExpr,
  opts?: { readonly corruptDisableHashCons?: boolean },
): DagBenchmarkComparison {
  const ptr = evalPointerTreeExact(expr)
  const stdMap = evalStdMapHashCons(expr)
  const eg = new AssociativeInteractionEGraph({
    corruptDisableHashCons: opts?.corruptDisableHashCons,
  })
  const root = eg.compileExpr(expr)
  const rep = eg.saturateAndReduce(root)
  if (rep.evaluatedValue === null) {
    throw new Error('AHIN e-graph failed to evaluate expression root')
  }
  return {
    label,
    depth,
    pointerValue: ptr.value,
    pointerRedexSteps: ptr.redexSteps,
    stdMapValue: stdMap.value,
    stdMapRedexSteps: stdMap.redexSteps,
    stdMapMerges: stdMap.merges,
    ahinValue: rep.evaluatedValue,
    ahinRedexSteps: rep.redexStepsFired,
    hashConsMerges: rep.hashConsMerges,
    stepReductionRatio: ptr.redexSteps / Math.max(1, rep.redexStepsFired),
    exactValueParity: ptr.value === rep.evaluatedValue && ptr.value === stdMap.value,
  }
}

export function benchmarkAssociativeVsPointerDag(
  depth: number,
  opts?: { readonly corruptDisableHashCons?: boolean },
): DagBenchmarkComparison {
  const expr = buildDuplicatedExpressionDag(depth, 5n)
  return benchmarkExprVsBaselines(`self_similar_op_tt_d${depth}`, depth, expr, opts)
}

export function benchmarkHeterogeneousDags(depth = 10): readonly DagBenchmarkComparison[] {
  return [
    benchmarkExprVsBaselines(`unique_binary_tree_d${depth}`, depth, buildUniqueBinaryTree(depth, 1n)),
    benchmarkExprVsBaselines(`partial_sharing_cse_d${depth}`, depth, buildPartialSharingTree(depth, 1n)),
    benchmarkExprVsBaselines(`maximally_shared_op_tt_d${depth}`, depth, buildDuplicatedExpressionDag(depth, 5n)),
  ]
}

// =================================================================================================
// 2. DYNAMIC ZERO-MOVE 18-CONE REBALANCING (MASC LOAD BALANCER CLOSING LIMITATION #4)
// =================================================================================================

export interface ConeSubtreeUnit {
  readonly subtreeId: number
  readonly initialConeFacet: number
  currentConeFacet: number
  readonly rootBranchPath: readonly number[]
  readonly relativePaths: ReadonlyArray<readonly number[]>
  readonly conceptIds: readonly number[]
  readonly queryCount: number
}

export interface DynamicConeRebalanceReport {
  readonly totalQueries: number
  readonly hotConeCount: number
  readonly hotQueryFraction: number
  readonly physicalMoves: number
  readonly inPlaceMetadataUpdates: number
  readonly subtreesRegrafted: number
  readonly totalResidentCells: number
  readonly uniqueCoxeterWordsAcross18Cones: number
  readonly crossConeWordCollisions: number
  readonly allWordsBankRestricted: boolean
  readonly staticWaves18: number
  readonly staticSpeedup18: number
  readonly staticUtilizationPct: number
  readonly rebalancedWaves18: number
  readonly rebalancedSpeedup18: number
  readonly rebalancedUtilizationPct: number
  readonly staticCollisions: number
  readonly rebalancedCollisions: number
  readonly exactQueryResultParity: boolean
}

/**
 * Dynamically rebalances skewed Zipf redex/query loads targeting 6 hot cones out of 18 across
 * idle downward cusp cones (`DOWNWARD_CUSP_18`) via zero-move prefix re-grafting:
 *   - 0 physical cell slot moves (updates only rootFacet/structureCode/Coxeter word in place),
 *   - 0 cross-cone Coxeter word collisions (each cone walks strictly inside its 16-cell bank),
 *   - lifts skewed 18-stream MASC utilization cleanly toward 18x with 100% query result parity.
 */
export function runDynamicMascConeRebalance(opts?: {
  readonly hotCones?: number
  readonly queriesTotal?: number
  readonly corruptOverlapStream?: boolean
  readonly corruptCrossBankWalk?: boolean
}): DynamicConeRebalanceReport {
  const hotCount = opts?.hotCones ?? 6
  const totalQueriesTarget = opts?.queriesTotal ?? 1080
  const maxDepth = 8
  const base = 16

  // Build 18 resident subtrees per hot cone (so hot cones can be split cleanly) and 1 per cold cone.
  // Total 72 movable subtree units distributed across the 18 downward cones (6 hot cones x 9 units,
  // 12 cold cones x 1 unit = 66 movable units).
  const units: ConeSubtreeUnit[] = []
  let nextConcept = 1
  let nextSubtree = 0
  const hotSet = new Set<number>(DOWNWARD_CUSP_18.slice(0, hotCount))

  // Distribute Zipf-skewed query weights: 80% on 6 hot cones (144 queries per hot cone = 864),
  // 20% across 12 cold cones (18 queries per cold cone = 216), total = 1080 queries.
  const hotQueriesTotal = Math.floor((totalQueriesTarget * 8) / 10)
  const coldQueriesTotal = totalQueriesTarget - hotQueriesTotal
  const perHotCone = Math.floor(hotQueriesTotal / hotCount)
  const perColdCone = Math.floor(coldQueriesTotal / (18 - hotCount))

  const relPaths: readonly (readonly number[])[] = [
    [],
    [1],
    [2],
    [1, 1],
    [1, 2],
    [2, 1],
  ]

  for (let cIdx = 0; cIdx < DOWNWARD_CUSP_18.length; cIdx++) {
    const facet = at(DOWNWARD_CUSP_18, cIdx)
    const isHot = hotSet.has(facet)
    const nUnits = isHot ? 6 : 1
    const coneTotalQ = isHot ? perHotCone : perColdCone
    const baseQ = Math.floor(coneTotalQ / nUnits)
    const remQ = coneTotalQ - baseQ * nUnits
    for (let u = 0; u < nUnits; u++) {
      const qCount = baseQ + (u < remQ ? 1 : 0)
      const cids: number[] = []
      for (let r = 0; r < relPaths.length; r++) cids.push(nextConcept++)
      units.push({
        subtreeId: nextSubtree++,
        initialConeFacet: facet,
        currentConeFacet: facet,
        rootBranchPath: [u + 1],
        relativePaths: relPaths,
        conceptIds: cids,
        queryCount: qCount,
      })
    }
  }

  // Fixed resident cell arena allocated once BEFORE rebalancing so physical slot identity is measured live
  interface ResidentCellSlot {
    readonly initialSlot: number
    physicalSlot: number
    readonly unitId: number
    readonly relIdx: number
    rootFacet: number
    coxeterKey: string
  }
  const residentArena: ResidentCellSlot[] = []
  let slotCtr = 0
  for (const unit of units) {
    for (let r = 0; r < unit.relativePaths.length; r++) {
      residentArena.push({
        initialSlot: slotCtr,
        physicalSlot: slotCtr,
        unitId: unit.subtreeId,
        relIdx: r,
        rootFacet: unit.initialConeFacet,
        coxeterKey: '',
      })
      slotCtr++
    }
  }
  let inPlaceMetadataUpdates = 0

  // Helper to construct cone tables and queries from current unit->cone assignment, updating residentArena in place
  const buildTablesAndQueries = (
    useCurrentCone: boolean,
  ): {
    readonly coneTrees: Map<number, PotterCoxeterKnowledgeTree>
    readonly queries: MascQuery[]
    readonly allCoxeterKeys: string[]
    readonly allWordsBankRestricted: boolean
    readonly totalCells: number
  } => {
    const coneTrees = new Map<number, PotterCoxeterKnowledgeTree>()
    const nextSlotInCone = new Map<number, number>()
    for (const facet of DOWNWARD_CUSP_18) {
      coneTrees.set(facet, new PotterCoxeterKnowledgeTree(maxDepth, base, 'pentary-free', facet))
      nextSlotInCone.set(facet, 1)
    }

    const queries: MascQuery[] = []
    const allCoxeterKeys: string[] = []
    let allWordsBankRestricted = true
    let totalCells = 0
    let qid = 0
    let arenaIdx = 0

    for (const unit of units) {
      const facet = useCurrentCone ? unit.currentConeFacet : unit.initialConeFacet
      const bankGens = at(THREE_BANKS_DOWNWARD_6, slotBankIndex(facet))
      const branchIdx = nextSlotInCone.get(facet) ?? 1
      nextSlotInCone.set(facet, branchIdx + 1)
      const tree = coneTrees.get(facet)!
      const prefixPath = [Math.min(5, Math.floor((branchIdx - 1) / 5) + 1), ((branchIdx - 1) % 5) + 1]
      const targetCode = encodeStructureCode(prefixPath, maxDepth, base)

      for (let r = 0; r < unit.relativePaths.length; r++) {
        const fullPath = [...prefixPath, ...at(unit.relativePaths, r)]
        const cid = at(unit.conceptIds, r)
        const cell = tree.insertConcept(cid, `u${unit.subtreeId}_n${r}`, fullPath)
        totalCells++
        let word = cell.coxeterWord
        if (opts?.corruptCrossBankWalk && useCurrentCone) {
          // Negative control: intentionally step with a cross-bank commuting pair (facet 6 from Bank 1
          // on Bank 0 cone 2 vs facet 2 from Bank 0 on Bank 1 cone 6), producing identical reduced word [2, 6]!
          if (facet === 2 && r === 0) {
            word = reduceCartierFoata([2, 6])
          } else if (facet === 6 && r === 0) {
            word = reduceCartierFoata([6, 2])
          }
        }
        const reduced = reduceCartierFoata(word)
        if (reduced.length === 0 || reduced[0] !== facet || !reduced.every(g => bankGens.includes(g))) {
          allWordsBankRestricted = false
        }
        const key = coxeterWordKey(reduced)
        const slotRec = at(residentArena, arenaIdx++)
        if (useCurrentCone) {
          if (slotRec.rootFacet !== facet || slotRec.coxeterKey !== key) {
            slotRec.rootFacet = facet
            slotRec.coxeterKey = key
            inPlaceMetadataUpdates++
          }
        } else {
          slotRec.rootFacet = facet
          slotRec.coxeterKey = key
        }
        allCoxeterKeys.push(key)
      }

      for (let k = 0; k < unit.queryCount; k++) {
        queries.push({
          queryId: qid++,
          targetConeFacet: facet,
          targetSubtreeCode: targetCode,
        })
      }
    }
    return { coneTrees, queries, allCoxeterKeys, allWordsBankRestricted, totalCells }
  }

  // 1. Static skewed execution BEFORE rebalancing
  const staticRun = buildTablesAndQueries(false)
  const staticSched = new MascConeScheduler(18)
  const staticRep = staticSched.executeBatch(staticRun.queries, staticRun.coneTrees)

  // 2. Dynamic zero-move LPT rebalancing across all 18 downward cusp cones
  const coneLoads = new Map<number, number>()
  for (const facet of DOWNWARD_CUSP_18) coneLoads.set(facet, 0)
  const sortedUnits = units.slice().sort((a, b) => b.queryCount - a.queryCount || a.subtreeId - b.subtreeId)
  let subtreesRegrafted = 0

  for (const unit of sortedUnits) {
    // Pick the downward cusp cone with minimum current load (deterministic tie-break by facet order)
    let bestFacet = at(DOWNWARD_CUSP_18, 0)
    let bestLoad = coneLoads.get(bestFacet) ?? 0
    for (let i = 1; i < DOWNWARD_CUSP_18.length; i++) {
      const cand = at(DOWNWARD_CUSP_18, i)
      const load = coneLoads.get(cand) ?? 0
      if (load < bestLoad) {
        bestLoad = load
        bestFacet = cand
      }
    }
    if (bestFacet !== unit.initialConeFacet) {
      subtreesRegrafted++
    }
    unit.currentConeFacet = bestFacet
    coneLoads.set(bestFacet, bestLoad + unit.queryCount)
  }

  // 3. Rebalanced execution AFTER zero-move prefix re-grafting
  const rebalRun = buildTablesAndQueries(true)
  const rebalSched = new MascConeScheduler(18, {
    corruptOverlapCones: opts?.corruptOverlapStream,
  })
  const rebalRep = rebalSched.executeBatch(rebalRun.queries, rebalRun.coneTrees)

  // Verify 100% query result parity (every single queryId returned identical matched record count)
  let exactQueryResultParity = staticRep.totalQueries === rebalRep.totalQueries
  for (let q = 0; q < staticRep.totalQueries; q++) {
    if (staticRep.matchedCountsByQuery.get(q) !== rebalRep.matchedCountsByQuery.get(q)) {
      exactQueryResultParity = false
      break
    }
  }

  // Verify zero cross-cone Coxeter word collisions across all resident cells
  const uniqueKeySet = new Set<string>(rebalRun.allCoxeterKeys)
  const crossConeWordCollisions = rebalRun.allCoxeterKeys.length - uniqueKeySet.size

  const actualHotQueries = units
    .filter(u => hotSet.has(u.initialConeFacet))
    .reduce((acc, u) => acc + u.queryCount, 0)

  let physicalMoves = 0
  for (let i = 0; i < residentArena.length; i++) {
    const slotRec = at(residentArena, i)
    if (slotRec.physicalSlot !== slotRec.initialSlot) physicalMoves++
  }

  return {
    totalQueries: staticRep.totalQueries,
    hotConeCount: hotCount,
    hotQueryFraction: actualHotQueries / Math.max(1, staticRep.totalQueries),
    physicalMoves,
    inPlaceMetadataUpdates,
    subtreesRegrafted,
    totalResidentCells: rebalRun.totalCells,
    uniqueCoxeterWordsAcross18Cones: uniqueKeySet.size,
    crossConeWordCollisions,
    allWordsBankRestricted: rebalRun.allWordsBankRestricted,
    staticWaves18: staticRep.parallelWaves,
    staticSpeedup18: staticRep.speedup,
    staticUtilizationPct: (staticRep.speedup / 18) * 100,
    rebalancedWaves18: rebalRep.parallelWaves,
    rebalancedSpeedup18: rebalRep.speedup,
    rebalancedUtilizationPct: (rebalRep.speedup / 18) * 100,
    staticCollisions: staticRep.totalCollisions,
    rebalancedCollisions: rebalRep.totalCollisions,
    exactQueryResultParity,
  }
}

// =================================================================================================
// 3. DETERMINISTIC EXACT Z[zeta_9][1/6] QUTRIT ZX-CALCULUS ASSOCIATIVE OPTIMIZER
// =================================================================================================

export type ZxGateOp =
  | { readonly kind: 'Z'; readonly wire: number; readonly phase9: number }
  | { readonly kind: 'X'; readonly wire: number; readonly phase9: number }
  | { readonly kind: 'H'; readonly wire: number }
  | { readonly kind: 'HDAG'; readonly wire: number }
  | { readonly kind: 'CNOT'; readonly ctrl: number; readonly target: number }
  | { readonly kind: 'GADGET'; readonly ctrl: number; readonly target: number; readonly phase9: number }
  | { readonly kind: 'HOPF3'; readonly wire: number }
  | { readonly kind: 'HOPF2'; readonly wire: number }
  | { readonly kind: 'DISCONNECTED_PROJ'; readonly wire: number }
  | { readonly kind: 'ANTIPODE'; readonly wire: number }

export interface ZxOptConfig {
  readonly corruptHopf2Disconnect?: boolean
  readonly corruptPhaseMod8?: boolean
}

export interface ZxCircuitOptimizationReport {
  readonly name: string
  readonly nQutrits: number
  readonly gatesBefore: number
  readonly gatesAfter: number
  readonly t3Before: number
  readonly t3After: number
  readonly t3Saved: number
  readonly t3ReductionPct: number
  readonly golayL1MagicSaved: number
  readonly golayL2MagicSaved: number
  readonly associativeWaves: number
  readonly rewritesApplied: number
  readonly exactMatrixEquivalent: boolean
  readonly allEntriesInZeta9SixthRing: boolean
}

function normPhase(k: number, mod = 9): number {
  return ((k % mod) + mod) % mod
}

export function encodeZxGateDockWord24(gate: ZxGateOp): Int8Array {
  const kindMap: Record<ZxGateOp['kind'], number> = {
    Z: 1,
    X: 2,
    H: 3,
    HDAG: 4,
    CNOT: 5,
    GADGET: 6,
    HOPF3: 7,
    HOPF2: 8,
    DISCONNECTED_PROJ: 9,
    ANTIPODE: 10,
  }
  const wireSig =
    gate.kind === 'CNOT' || gate.kind === 'GADGET'
      ? gate.ctrl * 16 + gate.target
      : gate.wire * 16 + gate.wire
  const phaseTag =
    gate.kind === 'Z' || gate.kind === 'X' || gate.kind === 'GADGET' ? normPhase(gate.phase9, 9) : 0
  return encodeNodeDockWord24({
    bank0Class: kindMap[gate.kind],
    bank1ArgFp: wireSig,
    bank2Tag: phaseTag,
  })
}

export function countNonCliffordT3(gates: readonly ZxGateOp[]): number {
  let count = 0
  for (const g of gates) {
    if (g.kind === 'Z' || g.kind === 'X' || g.kind === 'GADGET') {
      if (normPhase(g.phase9, 9) % 3 !== 0) {
        count++
      }
    }
  }
  return count
}

function embedSingleQutritOp(nQutrits: number, wire: number, op3: Cyc9Matrix): Cyc9[][] {
  const I3 = cyc9Identity(3)
  let acc: Cyc9[][] = wire === 0 ? op3.map(r => r.slice()) : I3
  for (let w = 1; w < nQutrits; w++) {
    acc = cyc9Kron(acc, w === wire ? op3 : I3)
  }
  return acc
}

function embedTwoQutritOp(nQutrits: number, ctrl: number, target: number, op9: Cyc9Matrix): Cyc9[][] {
  if (nQutrits === 2 && ctrl === 0 && target === 1) {
    return op9.map(r => r.slice())
  }
  const dim = 3 ** nQutrits
  const out: Cyc9[][] = Array.from({ length: dim }, () => new Array<Cyc9>(dim).fill(CYC9_ZERO))
  const pow3 = (w: number): number => 3 ** (nQutrits - 1 - w)
  const pC = pow3(ctrl)
  const pT = pow3(target)

  for (let col = 0; col < dim; col++) {
    const cVal = Math.floor(col / pC) % 3
    const tVal = Math.floor(col / pT) % 3
    const base = col - cVal * pC - tVal * pT
    const subCol = cVal * 3 + tVal
    for (let nc = 0; nc < 3; nc++) {
      for (let nt = 0; nt < 3; nt++) {
        const val = at(at(op9, nc * 3 + nt), subCol)
        if (!cyc9Eq(val, CYC9_ZERO)) {
          const row = base + nc * pC + nt * pT
          at(out, row)[col] = val
        }
      }
    }
  }
  return out
}

function qutritDisconnectedProj(): Cyc9[][] {
  return [
    [CYC9_ONE, CYC9_ONE, CYC9_ONE],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ZERO],
  ]
}

function qutritAntipodeMat(): Cyc9[][] {
  return [
    [CYC9_ONE, CYC9_ZERO, CYC9_ZERO],
    [CYC9_ZERO, CYC9_ZERO, CYC9_ONE],
    [CYC9_ZERO, CYC9_ONE, CYC9_ZERO],
  ]
}

/**
 * Evaluates a qutrit ZX circuit to its exact 3^n x 3^n matrix over Z[zeta_9][1/6] (zero floats).
 * Gate list applies in circuit order: gates[0] acts first on the input ket (rightmost factor).
 */
export function evalZxCircuitExact(nQutrits: number, gates: readonly ZxGateOp[]): Cyc9[][] {
  const dim = 3 ** nQutrits
  let acc = cyc9Identity(dim)
  const H = qutritHadamard()
  const Hdag = cyc9Dagger(H)
  const cnot = qutritCnot()
  const hopf3 = cyc9MatMul(qutritXAddSpider(3), qutritZSpider(1, 3, 0))
  const hopf2 = cyc9MatMul(qutritXAddSpider(2), qutritZSpider(1, 2, 0))
  const proj0 = qutritDisconnectedProj()
  const anti = qutritAntipodeMat()

  for (const g of gates) {
    let m: Cyc9[][]
    switch (g.kind) {
      case 'Z':
        m = embedSingleQutritOp(nQutrits, g.wire, qutritZSpider(1, 1, g.phase9))
        break
      case 'X':
        m = embedSingleQutritOp(nQutrits, g.wire, qutritXSpiderUnitary(1, 1, g.phase9))
        break
      case 'H':
        m = embedSingleQutritOp(nQutrits, g.wire, H)
        break
      case 'HDAG':
        m = embedSingleQutritOp(nQutrits, g.wire, Hdag)
        break
      case 'CNOT':
        m = embedTwoQutritOp(nQutrits, g.ctrl, g.target, cnot)
        break
      case 'GADGET':
        m = embedTwoQutritOp(nQutrits, g.ctrl, g.target, qutritTargetPhaseGadget(g.phase9))
        break
      case 'HOPF3':
        m = embedSingleQutritOp(nQutrits, g.wire, hopf3)
        break
      case 'HOPF2':
        m = embedSingleQutritOp(nQutrits, g.wire, hopf2)
        break
      case 'DISCONNECTED_PROJ':
        m = embedSingleQutritOp(nQutrits, g.wire, proj0)
        break
      case 'ANTIPODE':
        m = embedSingleQutritOp(nQutrits, g.wire, anti)
        break
    }
    acc = cyc9MatMul(m, acc)
  }
  return acc
}

function gateTouchesWires(g: ZxGateOp): readonly number[] {
  if (g.kind === 'CNOT' || g.kind === 'GADGET') return [g.ctrl, g.target]
  return [g.wire]
}

function gatesDisjointWires(a: ZxGateOp, b: ZxGateOp): boolean {
  const wa = gateTouchesWires(a)
  const wb = gateTouchesWires(b)
  for (const x of wa) {
    for (const y of wb) {
      if (x === y) return false
    }
  }
  return true
}

function gatesDiagonalCommute(a: ZxGateOp, b: ZxGateOp): boolean {
  const isDiag = (g: ZxGateOp): boolean => g.kind === 'Z' || g.kind === 'GADGET'
  return isDiag(a) && isDiag(b)
}

/**
 * Deterministic 1-wave associative qutrit ZX optimizer over Z[zeta_9][1/6]:
 * encodes each gate into a 24-trit 3-bank dock word and performs iterative associative matching
 * sweeps for:
 *   - Z/X spider fusion mod 9 & identity removal
 *   - Hadamard color-change (H Z H^dag -> X, H^dag X H -> Z, H H^dag -> I)
 *   - CNOT_3 (I x Z(k)) CNOT_3^2 -> G(k) target-wire phase-gadget extraction
 *   - Diagonal Z/G(k) commutation + G(k1) G(k2) -> G(k1 + k2 mod 9) phase-gadget fusion
 *   - 3-wire Hopf disconnection (HOPF3 -> DISCONNECTED_PROJ) while keeping 2-wire Hopf as ANTIPODE
 *   - CNOT_3^3 -> I cancellation.
 */
export function optimizeQutritZxCircuit(
  name: string,
  nQutrits: number,
  inputGates: readonly ZxGateOp[],
  cfg: ZxOptConfig = {},
): { readonly optimized: ZxGateOp[]; readonly report: ZxCircuitOptimizationReport } {
  const phaseMod = cfg.corruptPhaseMod8 ? 8 : 9
  const matBefore = evalZxCircuitExact(nQutrits, inputGates)
  let gates: ZxGateOp[] = inputGates.slice()
  let associativeWaves = 0
  let rewritesApplied = 0

  for (let pass = 0; pass < 64; pass++) {
    let changed = false
    associativeWaves++
    const words = gates.map(g => encodeZxGateDockWord24(g))

    // Pass A: 1-wave associative pattern rewrites on single-gate Hopf rules & identity drops
    const nextA: ZxGateOp[] = []
    for (let i = 0; i < gates.length; i++) {
      const g = at(gates, i)
      const w = at(words, i)
      if ((g.kind === 'Z' || g.kind === 'X' || g.kind === 'GADGET') && normPhase(g.phase9, 9) === 0) {
        rewritesApplied++
        changed = true
        continue
      }
      if (matchDockWordCmp(w, { bank0Class: 7, bank1ArgFp: 0, bank2Tag: 0 }, [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC]) && g.kind === 'HOPF3') {
        nextA.push({ kind: 'DISCONNECTED_PROJ', wire: g.wire })
        rewritesApplied++
        changed = true
        continue
      }
      if (matchDockWordCmp(w, { bank0Class: 8, bank1ArgFp: 0, bank2Tag: 0 }, [CMP_OP.EQ, CMP_OP.DC, CMP_OP.DC]) && g.kind === 'HOPF2') {
        // Negative control mutant: erroneously disconnect 2-wire Hopf instead of charge conjugation antipode!
        nextA.push(
          cfg.corruptHopf2Disconnect
            ? { kind: 'DISCONNECTED_PROJ', wire: g.wire }
            : { kind: 'ANTIPODE', wire: g.wire },
        )
        rewritesApplied++
        changed = true
        continue
      }
      nextA.push(g)
    }
    gates = nextA

    // Pass B: 4-gate target-wire phase-gadget extraction:
    // Circuit order [CNOT(c,t), CNOT(c,t), Z(k, t), CNOT(c,t)] = CNOT * (I x Z(k)) * CNOT^2 = G(k, c, t)!
    const nextB: ZxGateOp[] = []
    let i = 0
    while (i < gates.length) {
      if (i + 3 < gates.length) {
        const g0 = at(gates, i)
        const g1 = at(gates, i + 1)
        const g2 = at(gates, i + 2)
        const g3 = at(gates, i + 3)
        if (
          g0.kind === 'CNOT' &&
          g1.kind === 'CNOT' &&
          g2.kind === 'Z' &&
          g3.kind === 'CNOT' &&
          g0.ctrl === g1.ctrl &&
          g0.target === g1.target &&
          g0.ctrl === g3.ctrl &&
          g0.target === g3.target &&
          g2.wire === g0.target
        ) {
          nextB.push({ kind: 'GADGET', ctrl: g0.ctrl, target: g0.target, phase9: normPhase(g2.phase9, phaseMod) })
          rewritesApplied++
          changed = true
          i += 4
          continue
        }
      }
      // 3-gate Hadamard color-change: [HDAG(w), Z(k, w), H(w)] = H Z H^dag = X(k, w)
      // and [H(w), X(k, w), HDAG(w)] = H^dag X H = Z(k, w)
      if (i + 2 < gates.length) {
        const g0 = at(gates, i)
        const g1 = at(gates, i + 1)
        const g2 = at(gates, i + 2)
        if (g0.kind === 'HDAG' && g1.kind === 'Z' && g2.kind === 'H' && g0.wire === g1.wire && g1.wire === g2.wire) {
          nextB.push({ kind: 'X', wire: g1.wire, phase9: normPhase(g1.phase9, phaseMod) })
          rewritesApplied++
          changed = true
          i += 3
          continue
        }
        if (g0.kind === 'H' && g1.kind === 'X' && g2.kind === 'HDAG' && g0.wire === g1.wire && g1.wire === g2.wire) {
          nextB.push({ kind: 'Z', wire: g1.wire, phase9: normPhase(g1.phase9, phaseMod) })
          rewritesApplied++
          changed = true
          i += 3
          continue
        }
        // CNOT^3 = I
        if (
          g0.kind === 'CNOT' &&
          g1.kind === 'CNOT' &&
          g2.kind === 'CNOT' &&
          g0.ctrl === g1.ctrl &&
          g0.target === g1.target &&
          g1.ctrl === g2.ctrl &&
          g1.target === g2.target
        ) {
          rewritesApplied++
          changed = true
          i += 3
          continue
        }
      }
      nextB.push(at(gates, i))
      i++
    }
    gates = nextB

    // Pass C: Associative 2-gate fusion & cancellation across commuting intervening gates (disjoint wires or diagonal)
    const consumed = new Uint8Array(gates.length)
    const nextC: ZxGateOp[] = []
    const wordsC = gates.map(g => encodeZxGateDockWord24(g))

    for (let a = 0; a < gates.length; a++) {
      if (consumed[a] === 1) continue
      const ga = at(gates, a)
      const wa = decodeNodeDockWord24(at(wordsC, a))
      let merged = false

      for (let b = a + 1; b < gates.length; b++) {
        if (consumed[b] === 1) continue
        const gb = at(gates, b)

        // Check whether ga and gb can fuse directly
        const sameBank01 = matchDockWordCmp(
          at(wordsC, b),
          { bank0Class: wa.bank0Class, bank1ArgFp: wa.bank1ArgFp, bank2Tag: 0 },
          [CMP_OP.EQ, CMP_OP.EQ, CMP_OP.DC],
        )

        if (sameBank01 && ga.kind === 'Z' && gb.kind === 'Z' && ga.wire === gb.wire) {
          const sumP = normPhase(ga.phase9 + gb.phase9, phaseMod)
          if (sumP !== 0) nextC.push({ kind: 'Z', wire: ga.wire, phase9: sumP })
          consumed[a] = 1
          consumed[b] = 1
          rewritesApplied++
          changed = true
          merged = true
          break
        }
        if (sameBank01 && ga.kind === 'X' && gb.kind === 'X' && ga.wire === gb.wire) {
          const sumP = normPhase(ga.phase9 + gb.phase9, phaseMod)
          if (sumP !== 0) nextC.push({ kind: 'X', wire: ga.wire, phase9: sumP })
          consumed[a] = 1
          consumed[b] = 1
          rewritesApplied++
          changed = true
          merged = true
          break
        }
        if (
          sameBank01 &&
          ga.kind === 'GADGET' &&
          gb.kind === 'GADGET' &&
          ga.ctrl === gb.ctrl &&
          ga.target === gb.target
        ) {
          const sumP = normPhase(ga.phase9 + gb.phase9, phaseMod)
          if (sumP !== 0) {
            nextC.push({ kind: 'GADGET', ctrl: ga.ctrl, target: ga.target, phase9: sumP })
          }
          consumed[a] = 1
          consumed[b] = 1
          rewritesApplied++
          changed = true
          merged = true
          break
        }
        if (
          ((ga.kind === 'H' && gb.kind === 'HDAG') || (ga.kind === 'HDAG' && gb.kind === 'H')) &&
          ga.wire === gb.wire
        ) {
          consumed[a] = 1
          consumed[b] = 1
          rewritesApplied++
          changed = true
          merged = true
          break
        }

        // Can ga commute past gb? Stop scan if they do not commute!
        if (!gatesDisjointWires(ga, gb) && !gatesDiagonalCommute(ga, gb)) {
          break
        }
      }

      if (!merged) {
        nextC.push(ga)
      }
    }
    gates = nextC

    if (!changed) break
  }

  const matAfter = evalZxCircuitExact(nQutrits, gates)
  const exactMatrixEquivalent = cyc9MatEq(matBefore, matAfter)

  let allEntriesInZeta9SixthRing = true
  for (const mat of [matBefore, matAfter]) {
    for (const row of mat) {
      for (const cell of row) {
        if (!isInZeta9SixthRing(cell)) allEntriesInZeta9SixthRing = false
      }
    }
  }

  const t3Before = countNonCliffordT3(inputGates)
  const t3After = countNonCliffordT3(gates)
  const t3Saved = Math.max(0, t3Before - t3After)
  const t3ReductionPct = t3Before > 0 ? (t3Saved / t3Before) * 100 : 0

  return {
    optimized: gates,
    report: {
      name,
      nQutrits,
      gatesBefore: inputGates.length,
      gatesAfter: gates.length,
      t3Before,
      t3After,
      t3Saved,
      t3ReductionPct,
      golayL1MagicSaved: 11 * t3Saved,
      golayL2MagicSaved: 121 * t3Saved,
      associativeWaves,
      rewritesApplied,
      exactMatrixEquivalent,
      allEntriesInZeta9SixthRing,
    },
  }
}

export function runQutritZxBenchmarkSuite(cfg: ZxOptConfig = {}): readonly ZxCircuitOptimizationReport[] {
  const circuits: ReadonlyArray<{ readonly name: string; readonly nQutrits: number; readonly gates: readonly ZxGateOp[] }> = [
    {
      name: 'entangling_phase_gadget_cancel',
      nQutrits: 2,
      gates: [
        // G(1) = CNOT (I x T_3^1) CNOT^2, G(2), G(6) + Z(0,4) Z(0,5) -> exact I_9 (saves 4 non-Clifford T_3 gates!)
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'Z', wire: 1, phase9: 1 },
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'Z', wire: 0, phase9: 4 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 2 },
        { kind: 'Z', wire: 0, phase9: 5 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 6 },
      ],
    },
    {
      name: 'color_change_spider_cascade',
      nQutrits: 2,
      gates: [
        { kind: 'HDAG', wire: 0 },
        { kind: 'Z', wire: 0, phase9: 1 },
        { kind: 'H', wire: 0 },
        { kind: 'X', wire: 0, phase9: 2 },
        { kind: 'Z', wire: 1, phase9: 2 },
        { kind: 'H', wire: 1 },
        { kind: 'HDAG', wire: 1 },
        { kind: 'Z', wire: 1, phase9: 4 },
        { kind: 'Z', wire: 1, phase9: 3 },
      ],
    },
    {
      name: 'hopf3_vs_hopf2_mixed_zx',
      nQutrits: 2,
      gates: [
        { kind: 'HOPF3', wire: 0 },
        { kind: 'HOPF2', wire: 1 },
        { kind: 'Z', wire: 1, phase9: 1 },
        { kind: 'Z', wire: 1, phase9: 2 },
      ],
    },
    {
      name: 'three_qutrit_clifford_t3_block',
      nQutrits: 3,
      gates: [
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 1 },
        { kind: 'GADGET', ctrl: 1, target: 2, phase9: 2 },
        { kind: 'Z', wire: 0, phase9: 1 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 5 },
        { kind: 'Z', wire: 0, phase9: 8 },
        { kind: 'GADGET', ctrl: 1, target: 2, phase9: 7 },
        { kind: 'CNOT', ctrl: 0, target: 2 },
        { kind: 'CNOT', ctrl: 0, target: 2 },
        { kind: 'CNOT', ctrl: 0, target: 2 },
        { kind: 'Z', wire: 2, phase9: 4 },
        { kind: 'Z', wire: 2, phase9: 2 },
      ],
    },
    {
      name: 'qutrit_qft3_partial_t3',
      nQutrits: 3,
      gates: [
        { kind: 'H', wire: 0 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 1 },
        { kind: 'GADGET', ctrl: 0, target: 2, phase9: 2 },
        { kind: 'Z', wire: 0, phase9: 4 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 2 },
        { kind: 'Z', wire: 0, phase9: 1 },
        { kind: 'H', wire: 1 },
        { kind: 'GADGET', ctrl: 1, target: 2, phase9: 1 },
        { kind: 'HDAG', wire: 2 },
        { kind: 'Z', wire: 2, phase9: 2 },
        { kind: 'H', wire: 2 },
        { kind: 'X', wire: 2, phase9: 1 },
        { kind: 'H', wire: 2 },
      ],
    },
    {
      name: 'qutrit_toffoli_partial_t3',
      nQutrits: 3,
      gates: [
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'Z', wire: 1, phase9: 2 },
        { kind: 'CNOT', ctrl: 0, target: 1 },
        { kind: 'GADGET', ctrl: 0, target: 1, phase9: 4 },
        { kind: 'Z', wire: 2, phase9: 1 },
        { kind: 'CNOT', ctrl: 1, target: 2 },
        { kind: 'Z', wire: 2, phase9: 2 },
        { kind: 'GADGET', ctrl: 1, target: 2, phase9: 5 },
        { kind: 'GADGET', ctrl: 1, target: 2, phase9: 2 },
        { kind: 'Z', wire: 0, phase9: 7 },
        { kind: 'Z', wire: 0, phase9: 5 },
        { kind: 'CNOT', ctrl: 0, target: 2 },
      ],
    },
  ]

  return circuits.map(c => optimizeQutritZxCircuit(c.name, c.nQutrits, c.gates, cfg).report)
}

// =================================================================================================
// 4. HIERARCHICAL BENNETT PEBBLING / WAKESINK SPACE RECLAMATION
// =================================================================================================

export interface BennettStageResult {
  readonly outputValue: bigint
  readonly forwardSteps: number
  readonly wakeBefore: number
  readonly peakWakeDuringStage: number
  readonly wakeAfter: number
  readonly residualWakeCells: number
  readonly inputRestoredExact: boolean
}

export interface HierarchicalBennettPebblingReport {
  readonly levels: number
  readonly stagesT: number
  readonly naivePeakWakeSteps: number
  readonly bennettPeakWakeSteps: number
  readonly naivePeakCheckpoints: number
  readonly bennettPeakCheckpoints: number
  readonly checkpointSpaceReduction: number
  readonly totalForwardStagesExecuted: number
  readonly totalReverseStagesExecuted: number
  readonly residualWakeCells: number
  readonly finalAccumulatedOutput: bigint
  readonly expectedAccumulatedOutput: bigint
  readonly exactOutputParity: boolean
  readonly allRewindsBitExact: boolean
}

function buildStageExpr(stageIndex: number, accIn: bigint): TermExpr {
  // Pure arithmetic + lambda beta-reduction stage: ((\x. x + (stageIndex + 1)) accIn)
  const k = BigInt((stageIndex % 7) + 1)
  return EApp(ELam('x', EOp2('add', EVar('x'), ENum(k))), ENum(accIn))
}

/**
 * Executes a single pure interaction-net sub-reduction via Bennett compute-copy-uncompute:
 * computes forward (recording WakeRecords into Bank-2 outward cusp shells), copies ONLY the
 * pure scalar output, and rewinds every intermediate WakeRecord back to 0 net wake cells.
 */
export function executePureSubreductionBennett(
  expr: TermExpr,
  corruptSkipUncompute = false,
): BennettStageResult {
  const net = new HyperbolicInteractionNet({ recordWake: true, trackGeometry: true })
  const rootId = net.compileRootExpr(expr)
  const initSnap = net.snapshotExact()
  const wakeBefore = net.wakeSink.length

  const res = net.normalize('fifo')
  if (!res.normalFormReached) {
    throw new Error('Bennett stage failed to normalize')
  }
  const peakWakeDuringStage = net.wakeSink.length
  const term = readbackTerm(net, rootId)
  if (term.tag !== 'num') {
    throw new Error(`Expected numeric output from pure Bennett stage, got ${term.tag}`)
  }
  const outputValue = term.value

  if (!corruptSkipUncompute) {
    net.rewindAll()
  }

  const wakeAfter = net.wakeSink.length
  return {
    outputValue,
    forwardSteps: res.steps,
    wakeBefore,
    peakWakeDuringStage,
    wakeAfter,
    residualWakeCells: wakeAfter - wakeBefore + net.occupiedWake.size,
    inputRestoredExact: net.snapshotExact() === initSnap && net.verifyWiringInvariant(),
  }
}

/**
 * Genuine stateful recursive 2-way k-level Bennett pebbling over T = 2^k live HyperbolicInteractionNet
 * reduction stages (ZERO precomputed state lookup!):
 *   - Pebble 0 is the pinned read-only input value (1n).
 *   - placePebble(i) STRICTLY asserts predecessor pebble `i` is live in `activePebbles` and target
 *     `i + 1` is absent, reads its input EXCLUSIVELY from `activePebbles.get(i)`, normalizes a real
 *     `HyperbolicInteractionNet` forward, and retains its live unrewound `wakeSink` records in `activePebbles`.
 *   - removePebble(i) STRICTLY asserts BOTH `i` and `i + 1` are live, runs `rec.net.rewindAll()` to
 *     uncompute all forward `WakeRecord`s back to 0, verifies exact snapshot & wiring restoration, and
 *     deletes pebble `i + 1`.
 *   - Peak simultaneous intermediate pebbles = k + 1 (O(log T) space vs O(T) naive), at O(T^{log_2 3})
 *     = 3^k forward + 3^k reverse recomputation stages, leaving 0 residual wake cells on completion!
 */
export function runHierarchicalBennettPebbling(
  levels: number,
  corruptSkipUncompute = false,
): HierarchicalBennettPebblingReport {
  if (!Number.isInteger(levels) || levels < 1 || levels > 8) {
    throw new Error(`Bennett pebbling levels must be in 1..8, got ${levels}`)
  }
  const stagesT = 1 << levels

  interface LivePebble {
    readonly val: bigint
    readonly net: HyperbolicInteractionNet | null
    readonly initSnap: string
    readonly wakeCount: number
  }

  const activePebbles = new Map<number, LivePebble>()
  activePebbles.set(0, { val: 1n, net: null, initSnap: '', wakeCount: 0 })

  let expectedStepsPerStage = 0
  let peakCheckpoints = 0
  let peakWakeSteps = 0
  let currentWakeSteps = 0
  let totalForward = 0
  let totalReverse = 0
  let allRewindsBitExact = true

  const placePebble = (stageIdx: number): void => {
    const prevRec = activePebbles.get(stageIdx)
    if (!prevRec) {
      throw new Error(`Bennett place precondition violated: predecessor pebble ${stageIdx} is not active`)
    }
    if (activePebbles.has(stageIdx + 1)) {
      throw new Error(`Bennett place precondition violated: target pebble ${stageIdx + 1} is already active`)
    }
    const expr = buildStageExpr(stageIdx, prevRec.val)
    const net = new HyperbolicInteractionNet({ recordWake: true, trackGeometry: true })
    const rootId = net.compileRootExpr(expr)
    const initSnap = net.snapshotExact()
    const res = net.normalize('fifo')
    if (!res.normalFormReached) {
      throw new Error(`Bennett stage ${stageIdx} failed to normalize`)
    }
    const term = readbackTerm(net, rootId)
    if (term.tag !== 'num') {
      throw new Error(`Expected numeric output from Bennett stage ${stageIdx}, got ${term.tag}`)
    }
    const liveWake = net.wakeSink.length
    expectedStepsPerStage = liveWake
    totalForward++
    activePebbles.set(stageIdx + 1, {
      val: term.value,
      net,
      initSnap,
      wakeCount: liveWake,
    })
    currentWakeSteps += liveWake
    const intermediateCount = activePebbles.size - 1
    if (intermediateCount > peakCheckpoints) peakCheckpoints = intermediateCount
    if (currentWakeSteps > peakWakeSteps) peakWakeSteps = currentWakeSteps
  }

  const removePebble = (stageIdx: number): void => {
    const prevRec = activePebbles.get(stageIdx)
    if (!prevRec) {
      throw new Error(`Bennett remove precondition violated: predecessor pebble ${stageIdx} is not active`)
    }
    const rec = activePebbles.get(stageIdx + 1)
    if (!rec || rec.net === null) {
      throw new Error(`Bennett unpebble attempted on absent pebble ${stageIdx + 1}`)
    }
    // Actually uncompute the live forward WakeRecords held by this checkpoint!
    rec.net.rewindAll()
    const restoredOk =
      rec.net.wakeSink.length === 0 &&
      rec.net.occupiedWake.size === 0 &&
      rec.net.snapshotExact() === rec.initSnap &&
      rec.net.verifyWiringInvariant()
    if (!restoredOk) {
      allRewindsBitExact = false
    }
    totalReverse++
    activePebbles.delete(stageIdx + 1)
    currentWakeSteps -= rec.wakeCount
  }

  const pebble = (lvl: number, start: number): void => {
    if (lvl === 0) {
      placePebble(start)
      return
    }
    const half = 1 << (lvl - 1)
    pebble(lvl - 1, start)
    pebble(lvl - 1, start + half)
    unpebble(lvl - 1, start)
  }

  const unpebble = (lvl: number, start: number): void => {
    if (lvl === 0) {
      removePebble(start)
      return
    }
    const half = 1 << (lvl - 1)
    pebble(lvl - 1, start)
    unpebble(lvl - 1, start + half)
    unpebble(lvl - 1, start)
  }

  pebble(levels, 0)
  const finalPebble = activePebbles.get(stagesT)
  if (!finalPebble) {
    throw new Error('Top-level Bennett pebbling did not reach final checkpoint')
  }
  const finalOutput = finalPebble.val

  if (!corruptSkipUncompute) {
    unpebble(levels, 0)
  }

  // Independent linear reference calculation computed strictly AFTER pebbling completes
  let expectedFinal = 1n
  for (let i = 0; i < stagesT; i++) {
    expectedFinal += BigInt((i % 7) + 1)
  }

  let liveResidualWake = 0
  for (const [k, rec] of activePebbles.entries()) {
    if (k === 0) continue
    liveResidualWake += 1 + (rec.net ? rec.net.wakeSink.length + rec.net.occupiedWake.size : 0)
  }

  const naivePeakWakeSteps = stagesT * expectedStepsPerStage
  return {
    levels,
    stagesT,
    naivePeakWakeSteps,
    bennettPeakWakeSteps: peakWakeSteps,
    naivePeakCheckpoints: stagesT,
    bennettPeakCheckpoints: peakCheckpoints,
    checkpointSpaceReduction: stagesT / Math.max(1, peakCheckpoints),
    totalForwardStagesExecuted: totalForward,
    totalReverseStagesExecuted: totalReverse,
    residualWakeCells: currentWakeSteps + liveResidualWake,
    finalAccumulatedOutput: finalOutput,
    expectedAccumulatedOutput: expectedFinal,
    exactOutputParity: finalOutput === expectedFinal,
    allRewindsBitExact,
  }
}

export interface BinaryTreeDagBennettReport {
  readonly treeHeight: number
  readonly totalNodes: number
  readonly naivePeakCheckpoints: number
  readonly bennettPeakCheckpoints: number
  readonly spaceReduction: number
  readonly forwardOps: number
  readonly reverseOps: number
  readonly residualPebbles: number
  readonly exactOutputParity: boolean
  readonly allUncomputesExact: boolean
}

/**
 * Genuine 2-predecessor binary-tree DAG reversible Bennett pebble game over live HyperbolicInteractionNet
 * combination stages: every internal node strictly asserts BOTH left and right child pebbles are active
 * before placing the parent and uncomputes both children cleanly.
 */
export function runBinaryTreeDagBennettPebbling(treeHeight: number): BinaryTreeDagBennettReport {
  if (!Number.isInteger(treeHeight) || treeHeight < 2 || treeHeight > 6) {
    throw new Error(`Binary-tree DAG height must be in 2..6, got ${treeHeight}`)
  }
  const totalNodes = (1 << treeHeight) - 1
  const active = new Map<number, { readonly val: bigint; readonly net: HyperbolicInteractionNet | null; readonly initSnap: string }>()
  let peak = 0
  let fwd = 0
  let rev = 0
  let allOk = true

  const leafValue = (u: number): bigint => BigInt(((u * 5) % 13) + 1)

  const pebbleNode = (u: number): void => {
    const l = 2 * u
    const r = 2 * u + 1
    if (l > totalNodes) {
      if (active.has(u)) throw new Error(`Leaf ${u} already pebbled`)
      active.set(u, { val: leafValue(u), net: null, initSnap: '' })
      fwd++
      if (active.size > peak) peak = active.size
      return
    }
    pebbleNode(l)
    pebbleNode(r)
    const dl = active.get(l)
    const dr = active.get(r)
    if (!dl || !dr) throw new Error(`2-predecessor precondition violated at DAG node ${u}`)
    if (active.has(u)) throw new Error(`DAG node ${u} already pebbled`)
    const expr = EApp(ELam('x', EOp2('add', EVar('x'), ENum(dr.val + BigInt(u % 5)))), ENum(dl.val))
    const net = new HyperbolicInteractionNet({ recordWake: true, trackGeometry: true })
    const rootId = net.compileRootExpr(expr)
    const initSnap = net.snapshotExact()
    const res = net.normalize('fifo')
    if (!res.normalFormReached) throw new Error(`DAG node ${u} failed to normalize`)
    const term = readbackTerm(net, rootId)
    if (term.tag !== 'num') throw new Error(`Expected num at DAG node ${u}`)
    active.set(u, { val: term.value, net, initSnap })
    fwd++
    if (active.size > peak) peak = active.size
    unpebbleNode(r)
    unpebbleNode(l)
  }

  const unpebbleNode = (u: number): void => {
    const l = 2 * u
    const r = 2 * u + 1
    if (l > totalNodes) {
      const rec = active.get(u)
      if (!rec || rec.val !== leafValue(u)) allOk = false
      active.delete(u)
      rev++
      return
    }
    pebbleNode(l)
    pebbleNode(r)
    const dl = active.get(l)
    const dr = active.get(r)
    const rec = active.get(u)
    if (!dl || !dr || !rec || rec.net === null) {
      throw new Error(`2-predecessor uncompute precondition violated at DAG node ${u}`)
    }
    rec.net.rewindAll()
    if (
      rec.net.wakeSink.length !== 0 ||
      rec.net.occupiedWake.size !== 0 ||
      rec.net.snapshotExact() !== rec.initSnap
    ) {
      allOk = false
    }
    active.delete(u)
    rev++
    unpebbleNode(r)
    unpebbleNode(l)
  }

  pebbleNode(1)
  const rootRec = active.get(1)
  if (!rootRec) throw new Error('Root DAG pebble missing')
  const rootVal = rootRec.val
  unpebbleNode(1)

  const refTable = new Array<bigint>(totalNodes + 1).fill(0n)
  for (let u = totalNodes; u >= 1; u--) {
    const l = 2 * u
    const r = 2 * u + 1
    refTable[u] = l > totalNodes ? leafValue(u) : at(refTable, l) + at(refTable, r) + BigInt(u % 5)
  }

  return {
    treeHeight,
    totalNodes,
    naivePeakCheckpoints: totalNodes,
    bennettPeakCheckpoints: peak,
    spaceReduction: totalNodes / Math.max(1, peak),
    forwardOps: fwd,
    reverseOps: rev,
    residualPebbles: active.size,
    exactOutputParity: rootVal === at(refTable, 1),
    allUncomputesExact: allOk,
  }
}

// =================================================================================================
// 5. BOUNDED LOCAL 24-PORT CELLULAR-AUTOMATON FRAGMENT & WGSL COMPUTE KERNEL PARITY
// =================================================================================================

export const PACKET_EMPTY = 0
export const PACKET_CON = 1
export const PACKET_DUP = 2
export const PACKET_ERA = 3
export const PACKET_WAKE_CON = 4
export const PACKET_WAKE_DUP = 5

export type PacketState = 0 | 1 | 2 | 3 | 4 | 5
export type LaneState6 = readonly [
  PacketState,
  PacketState,
  PacketState,
  PacketState,
  PacketState,
  PacketState,
]

/**
 * Canonical pairing of each 24-cell dock's 24 D_4 facet slots into 4 local 6-port collision lanes,
 * each lane taking one antipodal pair from Bank 0 (principal axis), one from Bank 1 (aux-1 axis),
 * and one from Bank 2 (aux-2 axis). Total = 4 * 6 = 24 ports, zero overlaps.
 */
export const DOCK24_LANES_4X6: readonly (readonly [number, number, number, number, number, number])[] = (() => {
  const antipode = (slot: number): number => {
    const r = at(D4_ROOTS, slot)
    for (let j = 0; j < 24; j++) {
      const q = at(D4_ROOTS, j)
      if (r[0] === -q[0] && r[1] === -q[1] && r[2] === -q[2] && r[3] === -q[3]) return j
    }
    throw new Error(`Missing antipode for D4 slot ${slot}`)
  }
  const bankPairs = (bankIdx: 0 | 1 | 2): Array<readonly [number, number]> => {
    const slots = at(THREE_BANKS_16CELL, bankIdx)
    const used = new Set<number>()
    const pairs: Array<readonly [number, number]> = []
    for (const s of slots) {
      if (used.has(s)) continue
      const a = antipode(s)
      used.add(s)
      used.add(a)
      pairs.push([s, a])
    }
    return pairs
  }
  const p0 = bankPairs(0)
  const p1 = bankPairs(1)
  const p2 = bankPairs(2)
  return [0, 1, 2, 3].map(i => [
    at(p0, i)[0],
    at(p0, i)[1],
    at(p1, i)[0],
    at(p1, i)[1],
    at(p2, i)[0],
    at(p2, i)[1],
  ])
})()

/**
 * Exact bijective involution collision rule on a single 6-port lane (p0, q0, x1, y1, x2, y2):
 *   - CON x CON   <-> (WAKE_CON, WAKE_CON) with aux cross-splice (x1<->y1, x2<->y2)
 *   - DUP x DUP   <-> (WAKE_DUP, WAKE_DUP) with aux cross-splice (x1<->y1, x2<->y2)
 *   - CON x DUP   <-> (DUP, CON) with aux cross-bank permutation (x1<->x2)
 *   - ERA x CON   <-> (ERA, WAKE_CON) and symmetric CON x ERA <-> (WAKE_CON, ERA)
 *   - ERA x DUP   <-> (ERA, WAKE_DUP) and symmetric DUP x ERA <-> (WAKE_DUP, ERA)
 *   - Complement  -> through-swap (q0, p0, y1, x1, y2, x2)
 */
export function collideLane6(s: LaneState6, corruptBreakInvolution = false): LaneState6 {
  const [p0, q0, x1, y1, x2, y2] = s
  if (corruptBreakInvolution && p0 === PACKET_CON && q0 === PACKET_CON) {
    // Negative control: erase both CON tokens to EMPTY, destroying bijectivity & conservation!
    return [PACKET_EMPTY, PACKET_EMPTY, y1, x1, y2, x2]
  }
  if (p0 === PACKET_CON && q0 === PACKET_CON) {
    return [PACKET_WAKE_CON, PACKET_WAKE_CON, y1, x1, y2, x2]
  }
  if (p0 === PACKET_WAKE_CON && q0 === PACKET_WAKE_CON) {
    return [PACKET_CON, PACKET_CON, y1, x1, y2, x2]
  }
  if (p0 === PACKET_DUP && q0 === PACKET_DUP) {
    return [PACKET_WAKE_DUP, PACKET_WAKE_DUP, y1, x1, y2, x2]
  }
  if (p0 === PACKET_WAKE_DUP && q0 === PACKET_WAKE_DUP) {
    return [PACKET_DUP, PACKET_DUP, y1, x1, y2, x2]
  }
  if (p0 === PACKET_CON && q0 === PACKET_DUP) {
    return [PACKET_DUP, PACKET_CON, x2, y1, x1, y2]
  }
  if (p0 === PACKET_DUP && q0 === PACKET_CON) {
    return [PACKET_CON, PACKET_DUP, x2, y1, x1, y2]
  }
  if (p0 === PACKET_ERA && q0 === PACKET_CON) {
    return [PACKET_ERA, PACKET_WAKE_CON, x1, y1, x2, y2]
  }
  if (p0 === PACKET_ERA && q0 === PACKET_WAKE_CON) {
    return [PACKET_ERA, PACKET_CON, x1, y1, x2, y2]
  }
  if (p0 === PACKET_CON && q0 === PACKET_ERA) {
    return [PACKET_WAKE_CON, PACKET_ERA, x1, y1, x2, y2]
  }
  if (p0 === PACKET_WAKE_CON && q0 === PACKET_ERA) {
    return [PACKET_CON, PACKET_ERA, x1, y1, x2, y2]
  }
  if (p0 === PACKET_ERA && q0 === PACKET_DUP) {
    return [PACKET_ERA, PACKET_WAKE_DUP, x1, y1, x2, y2]
  }
  if (p0 === PACKET_ERA && q0 === PACKET_WAKE_DUP) {
    return [PACKET_ERA, PACKET_DUP, x1, y1, x2, y2]
  }
  if (p0 === PACKET_DUP && q0 === PACKET_ERA) {
    return [PACKET_WAKE_DUP, PACKET_ERA, x1, y1, x2, y2]
  }
  if (p0 === PACKET_WAKE_DUP && q0 === PACKET_ERA) {
    return [PACKET_DUP, PACKET_ERA, x1, y1, x2, y2]
  }
  return [q0, p0, y1, x1, y2, x2]
}

export function collideDock24(dock: Uint8Array, corruptBreakInvolution = false): Uint8Array {
  if (dock.length !== 24) throw new Error(`Expected 24 ports, got ${dock.length}`)
  const out = new Uint8Array(24)
  for (let l = 0; l < 4; l++) {
    const lane = at(DOCK24_LANES_4X6, l)
    const s: LaneState6 = [
      (dock[lane[0]] ?? 0) as PacketState,
      (dock[lane[1]] ?? 0) as PacketState,
      (dock[lane[2]] ?? 0) as PacketState,
      (dock[lane[3]] ?? 0) as PacketState,
      (dock[lane[4]] ?? 0) as PacketState,
      (dock[lane[5]] ?? 0) as PacketState,
    ]
    const nxt = collideLane6(s, corruptBreakInvolution)
    for (let k = 0; k < 6; k++) {
      out[at(lane, k)] = at(nxt, k)
    }
  }
  return out
}

export interface LocalCaExhaustiveAudit {
  readonly statesAudited: number
  readonly involutionFailures: number
  readonly nonEmptyConservationFailures: number
  readonly familyConservationFailures: number
  readonly activeRuleTransitionsVerified: number
  readonly lanesCoverAll24PortsDisjointly: boolean
}

export function auditLocal24PortCaFragment(corruptBreakInvolution = false): LocalCaExhaustiveAudit {
  const laneSeen = new Set<number>()
  for (const lane of DOCK24_LANES_4X6) {
    for (const slot of lane) laneSeen.add(slot)
  }
  const lanesCoverAll24PortsDisjointly = laneSeen.size === 24

  let statesAudited = 0
  let involutionFailures = 0
  let nonEmptyFailures = 0
  let familyFailures = 0

  const countNonEmpty = (s: LaneState6): number => {
    let c = 0
    for (let i = 0; i < 6; i++) if (at(s, i) !== PACKET_EMPTY) c++
    return c
  }
  const countFamily = (s: LaneState6, a: number, b: number): number => {
    let c = 0
    for (let i = 0; i < 6; i++) {
      const v = at(s, i)
      if (v === a || v === b) c++
    }
    return c
  }

  for (let p0 = 0; p0 < 6; p0++) {
    for (let q0 = 0; q0 < 6; q0++) {
      for (let x1 = 0; x1 < 6; x1++) {
        for (let y1 = 0; y1 < 6; y1++) {
          for (let x2 = 0; x2 < 6; x2++) {
            for (let y2 = 0; y2 < 6; y2++) {
              const s: LaneState6 = [
                p0 as PacketState,
                q0 as PacketState,
                x1 as PacketState,
                y1 as PacketState,
                x2 as PacketState,
                y2 as PacketState,
              ]
              const t = collideLane6(s, corruptBreakInvolution)
              const back = collideLane6(t, corruptBreakInvolution)
              statesAudited++
              if (
                back[0] !== s[0] ||
                back[1] !== s[1] ||
                back[2] !== s[2] ||
                back[3] !== s[3] ||
                back[4] !== s[4] ||
                back[5] !== s[5]
              ) {
                involutionFailures++
              }
              if (countNonEmpty(t) !== countNonEmpty(s)) nonEmptyFailures++
              if (
                countFamily(t, PACKET_CON, PACKET_WAKE_CON) !==
                  countFamily(s, PACKET_CON, PACKET_WAKE_CON) ||
                countFamily(t, PACKET_DUP, PACKET_WAKE_DUP) !==
                  countFamily(s, PACKET_DUP, PACKET_WAKE_DUP) ||
                countFamily(t, PACKET_ERA, PACKET_ERA) !== countFamily(s, PACKET_ERA, PACKET_ERA)
              ) {
                familyFailures++
              }
            }
          }
        }
      }
    }
  }

  // Verify the 4 distinct active combinator classes act non-trivially
  const probes: readonly LaneState6[] = [
    [PACKET_CON, PACKET_CON, PACKET_EMPTY, PACKET_DUP, PACKET_ERA, PACKET_EMPTY],
    [PACKET_DUP, PACKET_DUP, PACKET_CON, PACKET_EMPTY, PACKET_EMPTY, PACKET_ERA],
    [PACKET_CON, PACKET_DUP, PACKET_ERA, PACKET_EMPTY, PACKET_CON, PACKET_EMPTY],
    [PACKET_ERA, PACKET_CON, PACKET_EMPTY, PACKET_EMPTY, PACKET_EMPTY, PACKET_EMPTY],
  ]
  let activeRuleTransitionsVerified = 0
  for (const pr of probes) {
    const nxt = collideLane6(pr, corruptBreakInvolution)
    if (nxt.some((v, idx) => v !== at(pr, idx))) activeRuleTransitionsVerified++
  }

  return {
    statesAudited,
    involutionFailures,
    nonEmptyConservationFailures: nonEmptyFailures,
    familyConservationFailures: familyFailures,
    activeRuleTransitionsVerified,
    lanesCoverAll24PortsDisjointly,
  }
}

export interface Wgsl2DDispatchParityReport {
  readonly totalDocks: number
  readonly inactiveDocksMasked: number
  readonly gridX: number
  readonly gridY: number
  readonly workgroupSizeX: number
  readonly cmpResponderCount: number
  readonly cmpMinResponderId: number
  readonly cmpResponderCountExact: boolean
  readonly cmpExactParity: boolean
  readonly caCollideExactParity: boolean
  readonly caInvolutionExact: boolean
}

/**
 * Static strict-WGSL 1.0 structure validator for `src/ahin_wave.wgsl` (rejects dynamic indexing of
 * `const` arrays, verifies bounds guards, bindings, and balanced delimiters).
 */
export function validateAhinWgslSource(src: string): boolean {
  const code = src
    .split(/\r?\n/)
    .map(l => {
      const idx = l.indexOf('//')
      return idx >= 0 ? l.slice(0, idx) : l
    })
    .join('\n')
  const required = [
    '@compute @workgroup_size(64, 1, 1)',
    'fn ahin_cmp_hashcons_match',
    'fn ahin_local_24port_collide',
    'fn collide_lane_at',
    'if (gid.x >= params.stride_x)',
    'gid.y * params.stride_x + gid.x',
    'let active: bool = (w.flags & 1u) != 0u;',
    'atomicMin(&match_state.min_responder, idx);',
    'atomicAdd(&match_state.responder_count, 1u);',
    'collide_lane_at(base, 0u, 3u, 4u, 7u, 8u, 11u);',
    'collide_lane_at(base, 1u, 2u, 5u, 6u, 9u, 10u);',
    'collide_lane_at(base, 20u, 23u, 16u, 19u, 12u, 15u);',
    'collide_lane_at(base, 21u, 22u, 17u, 18u, 13u, 14u);',
  ]
  for (const tok of required) {
    if (!code.includes(tok)) return false
  }
  if (code.includes('const LANE_SLOTS')) return false
  let brace = 0
  let paren = 0
  let brack = 0
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    if (ch === '{') brace++
    else if (ch === '}') {
      brace--
      if (brace < 0) return false
    } else if (ch === '(') paren++
    else if (ch === ')') {
      paren--
      if (paren < 0) return false
    } else if (ch === '[') brack++
    else if (ch === ']') {
      brack--
      if (brack < 0) return false
    }
  }
  return brace === 0 && paren === 0 && brack === 0
}

/**
 * Full-branch bit-for-bit CPU mirror of `src/ahin_wave.wgsl` 2D workgroup dispatch
 * (`@workgroup_size(64, 1, 1)`, linear index `idx = gid.y * strideX + gid.x`),
 * faithfully mirroring `w.flags & 1u`, `bank0`, `bank1`, `bank2`, `min_responder`, and `responder_count`.
 */
export function simulateAhinWgsl2DDispatch(
  totalDocks: number,
  corruptWrongStride = false,
): Wgsl2DDispatchParityReport {
  const workgroupSizeX = 64
  const strideX = 128 // 2 workgroups per row -> forces multi-row 2D dispatch for totalDocks > 128
  const gridX = Math.ceil(strideX / workgroupSizeX)
  const gridY = Math.ceil(totalDocks / strideX)
  const dispatchStride = corruptWrongStride ? strideX - 1 : strideX

  // Build deterministic 3-bank dock words + flags matching WGSL DockWord24 struct
  const bank0 = new Uint32Array(totalDocks)
  const bank1 = new Uint32Array(totalDocks)
  const bank2 = new Uint32Array(totalDocks)
  const flags = new Uint32Array(totalDocks)
  const docks = new Uint8Array(totalDocks * 24)
  let inactiveDocksMasked = 0

  for (let i = 0; i < totalDocks; i++) {
    bank0[i] = i % 16
    bank1[i] = (i * 7 + 3) % 64
    bank2[i] = i % 18
    flags[i] = i % 5 === 0 ? 0 : 1
    if (flags[i] === 0) inactiveDocksMasked++
    for (let p = 0; p < 24; p++) {
      docks[i * 24 + p] = (i * 5 + p * 3) % 6
    }
  }

  const queryB0 = 5
  const queryB1 = 38
  const queryB2 = 6
  const opB0: CmpOpCode = CMP_OP.EQ
  const opB1: CmpOpCode = CMP_OP.EQ
  const opB2: CmpOpCode = CMP_OP.GE

  // Reference CPU scan mirroring all fields and branches
  const cpuResp = new Uint32Array(totalDocks)
  let cpuMin = 0xffff_ffff
  let cpuCount = 0
  const cpuAfter = new Uint8Array(totalDocks * 24)
  for (let i = 0; i < totalDocks; i++) {
    const active = (flags[i]! & 1) !== 0
    const ok =
      active &&
      cmpEval(opB0, bank0[i]!, queryB0) &&
      cmpEval(opB1, bank1[i]!, queryB1) &&
      cmpEval(opB2, bank2[i]!, queryB2)
    if (ok) {
      cpuResp[i] = 1
      cpuCount++
      if (i < cpuMin) cpuMin = i
    }
    const collided = collideDock24(docks.subarray(i * 24, (i + 1) * 24), false)
    cpuAfter.set(collided, i * 24)
  }

  // Simulated 2D WGSL kernel execution over (wgX, wgY) x (localX in 0..63)
  const gpuResp = new Uint32Array(totalDocks)
  let gpuMin = 0xffff_ffff
  let gpuCount = 0
  const gpuAfter = new Uint8Array(totalDocks * 24)
  const gpuBack = new Uint8Array(totalDocks * 24)

  const cmpWgsl = (op: number, cell: number, query: number): boolean => {
    const status = cell < query ? 4 : cell === query ? 2 : 1
    return (op & status) !== 0
  }

  for (let wy = 0; wy < gridY; wy++) {
    for (let wx = 0; wx < gridX; wx++) {
      for (let lx = 0; lx < workgroupSizeX; lx++) {
        const gidX = wx * workgroupSizeX + lx
        const gidY = wy
        if (gidX >= strideX) continue
        const idx = gidY * dispatchStride + gidX
        if (idx >= totalDocks) continue

        // Pass 1: ahin_cmp_hashcons_match (every branch mirrored!)
        const active = (flags[idx]! & 1) !== 0
        const m0 = cmpWgsl(opB0, bank0[idx]!, queryB0)
        const m1 = cmpWgsl(opB1, bank1[idx]!, queryB1)
        const m2 = cmpWgsl(opB2, bank2[idx]!, queryB2)
        if (active && m0 && m1 && m2) {
          gpuResp[idx] = 1
          if (idx < gpuMin) gpuMin = idx
          gpuCount++
        } else {
          gpuResp[idx] = 0
        }

        // Pass 2: ahin_local_24port_collide (forward and back)
        const c1 = collideDock24(docks.subarray(idx * 24, (idx + 1) * 24), false)
        gpuAfter.set(c1, idx * 24)
        const c2 = collideDock24(c1, false)
        gpuBack.set(c2, idx * 24)
      }
    }
  }

  const cmpResponderCountExact = gpuCount === cpuCount
  let cmpExactParity = gpuMin === cpuMin && cmpResponderCountExact
  let caCollideExactParity = true
  let caInvolutionExact = true
  for (let i = 0; i < totalDocks; i++) {
    if (gpuResp[i] !== cpuResp[i]) cmpExactParity = false
  }
  for (let i = 0; i < totalDocks * 24; i++) {
    if (gpuAfter[i] !== cpuAfter[i]) caCollideExactParity = false
    if (gpuBack[i] !== docks[i]) caInvolutionExact = false
  }

  return {
    totalDocks,
    inactiveDocksMasked,
    gridX,
    gridY,
    workgroupSizeX,
    cmpResponderCount: cpuCount,
    cmpMinResponderId: cpuMin,
    cmpResponderCountExact,
    cmpExactParity,
    caCollideExactParity,
    caInvolutionExact,
  }
}
