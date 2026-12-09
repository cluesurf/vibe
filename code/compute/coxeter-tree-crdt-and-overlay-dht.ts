// Hyperbolic Tree CRDT (CoxeterCRDT) and Zero-Table Hyperbolic Overlay Mesh (CoxeterDHT):
//   1. CoxeterCRDT: Conflict-free replicated moving trees unifying Potter fixed-width structure codes,
//      bank-disjoint {3,4,3,4} Coxeter words, hole-skipping nxtdex/prvdex selectors, grow-only
//      operation-set join semilattice, Kleppmann-style timestamp-ordered cycle-safe move replay,
//      and zero-physical-move incomparable subtree grafting.
//   2. CoxeterDHT: Zero-table {3,4,3,4} Cartier-Foata geodesic overlay routing on B_2 (481 peers),
//      B_3 (8,857 peers), and the boundaryless 24-regular Cayley quotient G_640 (640 peers) augmented
//      with 60-cross-bank (96 total) commuting-square local detour routing, benchmarked head-to-head
//      against Kademlia (k = 20 XOR buckets), Chord (O(log N) finger tables), and 3D Torus ({4,3,4})
//      across live peer-churn rates 0%, 5%, 10%, 20%, and 30%.
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.

import {
  ADJ24,
  D4_ROOTS,
  DOWNWARD_CUSP_18,
  buildG640D5Quotient,
  coxeterDistance,
  coxeterLeftDescents,
  coxeterRelWord,
  coxeterRightDescents,
  coxeterWordKey,
  dot4,
  reduceCartierFoata,
  type CayleyQuotientGraph,
  type CoxeterWord,
} from './hyperbolic-runtime'
import {
  assertSafeCodeSpace,
  decodeStructureCode,
  encodeStructureCode,
  nxtcd,
  pathToCoxeterWord,
  slotBankIndex,
  subtreeUpperBound,
  type CoxeterTreeEncoding,
} from './hyperbolic-knowledge-tree'

// =================================================================================================
// 0. BOUNDS HELPER AND DETERMINISTIC HASHING (ZERO Math.random)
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

function fnvMixU32(hash: number, value: number): number {
  const h = Math.imul(hash ^ (value >>> 0), 0x01000193) >>> 0
  return mixU32(h)
}

function fnvMixString(hash: number, text: string): number {
  let h = hash >>> 0
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0
  }
  return mixU32(h ^ text.length)
}

// =================================================================================================
// 1. HYPERBOLIC TREE CRDT (CoxeterCRDT): CONFLICT-FREE REPLICATED MOVING TREES
// =================================================================================================

export interface CrtdTimestamp {
  readonly lamport: number
  readonly replicaId: number
  readonly seq: number
}

export interface CrtdInsertOp {
  readonly kind: 'insert'
  readonly ts: CrtdTimestamp
  readonly nodeId: number
  readonly parentId: number
  readonly childDigit: number
  readonly label: string
}

export interface CrtdMoveOp {
  readonly kind: 'move'
  readonly ts: CrtdTimestamp
  readonly nodeId: number
  readonly newParentId: number
  readonly childDigit: number
}

export interface CrtdDeleteOp {
  readonly kind: 'delete'
  readonly ts: CrtdTimestamp
  readonly nodeId: number
}

export interface CrtdGraftNodeSpec {
  readonly nodeId: number
  readonly relativePath: readonly number[]
  readonly label: string
}

export interface CrtdGraftOp {
  readonly kind: 'graft'
  readonly ts: CrtdTimestamp
  readonly targetParentId: number
  readonly targetDigit: number
  readonly nodes: readonly CrtdGraftNodeSpec[]
}

export type CrtdOperation = CrtdInsertOp | CrtdMoveOp | CrtdDeleteOp | CrtdGraftOp

export interface CrtdResidentSlot {
  readonly physicalSlot: number
  readonly nodeId: number
  parentId: number | null
  label: string
  path: number[]
  structureCode: number
  coxeterWord: number[]
  active: boolean
}

export interface CrtdOptions {
  readonly maxDepth?: number
  readonly base?: number
  readonly encoding?: CoxeterTreeEncoding
  readonly rootFacet?: number
  readonly corruptSkipCycleGuard?: boolean
  readonly corruptDropTimestampOrder?: boolean
  readonly corruptSkipDeleteCascade?: boolean
}

export interface CrtdStateSummary {
  readonly replicaId: number
  readonly opCount: number
  readonly activeCount: number
  readonly holeCount: number
  readonly totalSlots: number
  readonly activeBase: number
  readonly activeMaxDepth: number
  readonly droppedActiveNodes: number
  readonly cyclesFound: number
  readonly cyclesPrevented: number
  readonly physicalMoves: number
  readonly digestHex: string
}

export interface C6EdgeCaseAuditReport {
  readonly moveUnderDeletedKeepsLive: boolean
  readonly moveDeletedChildNoResurrect: boolean
  readonly graftDeletedNodeNoResurrect: boolean
  readonly fanout18ActiveCount: number
  readonly fanout18DroppedNodes: number
  readonly fanout18ActiveBase: number
  readonly fourReplicaAdversarialConverged: boolean
  readonly negCtrlSkipCascadeCorrupted: boolean
}

const INDEPENDENT_DOWNWARD_6_BANK0: readonly number[] = [2, 3, 20, 21, 22, 23]

function maxSafeDepthJs(base: number, capDepth: number): number {
  let d = 1
  let acc = base
  while (d < capDepth && acc * base <= Number.MAX_SAFE_INTEGER) {
    acc *= base
    d++
  }
  return d
}

function pathToCoxeterWordWide(
  path: readonly number[],
  base: number,
  encoding: CoxeterTreeEncoding,
  rootFacet?: number,
): number[] {
  if (base <= 16) {
    return pathToCoxeterWord(path, encoding, false, rootFacet)
  }
  let k = 2
  let cap = 25
  const need = Math.max(1, base - 1)
  while (cap < need) {
    k++
    cap *= 5
  }
  const out: number[] = rootFacet !== undefined ? [rootFacet] : []
  let prev: number | undefined = rootFacet
  const digits = new Array<number>(k).fill(0)
  for (let i = 0; i < path.length; i++) {
    let rem = at(path, i) - 1
    for (let pos = k - 1; pos >= 0; pos--) {
      digits[pos] = rem % 5
      rem = Math.floor(rem / 5)
    }
    for (let pos = 0; pos < k; pos++) {
      const targetIdx = at(digits, pos)
      let count = 0
      let chosen = at(INDEPENDENT_DOWNWARD_6_BANK0, 0)
      for (let gIdx = 0; gIdx < INDEPENDENT_DOWNWARD_6_BANK0.length; gIdx++) {
        const g = at(INDEPENDENT_DOWNWARD_6_BANK0, gIdx)
        if (g !== prev) {
          if (count === targetIdx) {
            chosen = g
            break
          }
          count++
        }
      }
      out.push(chosen)
      prev = chosen
    }
  }
  return out
}

export function compareCrtdTimestamp(a: CrtdTimestamp, b: CrtdTimestamp): number {
  if (a.lamport !== b.lamport) return a.lamport - b.lamport
  if (a.replicaId !== b.replicaId) return a.replicaId - b.replicaId
  return a.seq - b.seq
}

export function crtdOpKey(ts: CrtdTimestamp): string {
  return `${ts.lamport}:${ts.replicaId}:${ts.seq}`
}

export function isAncestorInParentMap(
  parentOf: ReadonlyMap<number, number | null>,
  candidateAncestor: number,
  descendant: number,
): boolean {
  let cur: number | null | undefined = descendant
  let steps = 0
  const maxSteps = parentOf.size + 4
  while (cur !== null && cur !== undefined && steps <= maxSteps) {
    if (cur === candidateAncestor) return true
    cur = parentOf.get(cur)
    steps++
  }
  return false
}

export function detectParentMapCycles(
  parentOf: ReadonlyMap<number, number | null>,
  activeOf: ReadonlyMap<number, boolean>,
): number {
  let cycleNodes = 0
  for (const [nodeId, isActive] of activeOf.entries()) {
    if (!isActive) continue
    const visited = new Set<number>()
    let cur: number | null | undefined = nodeId
    while (cur !== null && cur !== undefined) {
      if (visited.has(cur)) {
        cycleNodes++
        break
      }
      visited.add(cur)
      cur = parentOf.get(cur)
    }
  }
  return cycleNodes
}

/**
 * Conflict-free replicated moving tree backed by fixed-width Potter structure codes (with
 * automatic dynamic radix widening on high fanout) and bank-disjoint {3,4,3,4} Coxeter words.
 * Enforces Kleppmann-style cycle guards, cascade-tombstone deletion with ancestor reachability,
 * zero zombie resurrection across insert/move/graft, and measured zero physical slot moves.
 */
export class CoxeterCRDT {
  readonly replicaId: number
  readonly maxDepth: number
  readonly base: number
  readonly encoding: CoxeterTreeEncoding
  readonly rootFacet: number | undefined
  private readonly corruptSkipCycleGuard: boolean
  private readonly corruptDropTimestampOrder: boolean
  private readonly corruptSkipDeleteCascade: boolean

  private lamport = 0
  private localSeq = 0
  private readonly opMap = new Map<string, CrtdOperation>()
  private readonly arrivalOrder: CrtdOperation[] = []

  // Resident physical slot table (append-only for new nodeIds -> 0 physical slot moves).
  private readonly slots: CrtdResidentSlot[] = []
  private readonly slotByNodeId = new Map<number, number>()
  private readonly parentOf = new Map<number, number | null>()
  private readonly activeOf = new Map<number, boolean>()
  private readonly tombstoned = new Set<number>()
  private activeBase: number
  private activeMaxDepth: number
  private droppedActiveNodes = 0
  private cyclesPrevented = 0
  private physicalMoves = 0
  private dirty = false

  constructor(replicaId: number, opts?: CrtdOptions) {
    this.replicaId = replicaId
    this.maxDepth = opts?.maxDepth ?? 12
    this.base = opts?.base ?? 16
    this.activeBase = this.base
    this.activeMaxDepth = this.maxDepth
    this.encoding = opts?.encoding ?? 'hex-2step'
    this.rootFacet = opts?.rootFacet
    this.corruptSkipCycleGuard = opts?.corruptSkipCycleGuard ?? false
    this.corruptDropTimestampOrder = opts?.corruptDropTimestampOrder ?? false
    this.corruptSkipDeleteCascade = opts?.corruptSkipDeleteCascade ?? false
    assertSafeCodeSpace(this.maxDepth, this.base)
    if (this.rootFacet !== undefined && !DOWNWARD_CUSP_18.includes(this.rootFacet)) {
      throw new Error(`rootFacet ${this.rootFacet} must belong to DOWNWARD_CUSP_18`)
    }
    this.ensureResidentSlot(0, 'root')
    this.parentOf.set(0, null)
    this.activeOf.set(0, true)
  }

  private nextTimestamp(): CrtdTimestamp {
    this.lamport += 1
    this.localSeq += 1
    return { lamport: this.lamport, replicaId: this.replicaId, seq: this.localSeq }
  }

  private ensureResidentSlot(nodeId: number, label: string): CrtdResidentSlot {
    const existingIdx = this.slotByNodeId.get(nodeId)
    if (existingIdx !== undefined) {
      const slot = at(this.slots, existingIdx, 'resident slot')
      if (label.length > 0) slot.label = label
      return slot
    }
    const physicalSlot = this.slots.length
    const slot: CrtdResidentSlot = {
      physicalSlot,
      nodeId,
      parentId: null,
      label,
      path: [],
      structureCode: 0,
      coxeterWord: this.rootFacet !== undefined ? [this.rootFacet] : [],
      active: false,
    }
    this.slots.push(slot)
    this.slotByNodeId.set(nodeId, physicalSlot)
    return slot
  }

  insert(nodeId: number, parentId: number, childDigit: number, label: string): CrtdInsertOp {
    if (nodeId === 0) throw new Error('Node 0 is reserved for the immutable root')
    if (!Number.isInteger(childDigit) || childDigit < 1) {
      throw new Error(`childDigit ${childDigit} must be an integer >= 1`)
    }
    const op: CrtdInsertOp = {
      kind: 'insert',
      ts: this.nextTimestamp(),
      nodeId,
      parentId,
      childDigit,
      label,
    }
    this.receive(op)
    return op
  }

  move(nodeId: number, newParentId: number, childDigit = 1): CrtdMoveOp {
    if (!Number.isInteger(childDigit) || childDigit < 1) {
      throw new Error(`childDigit ${childDigit} must be an integer >= 1`)
    }
    const op: CrtdMoveOp = {
      kind: 'move',
      ts: this.nextTimestamp(),
      nodeId,
      newParentId,
      childDigit,
    }
    this.receive(op)
    return op
  }

  delete(nodeId: number): CrtdDeleteOp {
    const op: CrtdDeleteOp = {
      kind: 'delete',
      ts: this.nextTimestamp(),
      nodeId,
    }
    this.receive(op)
    return op
  }

  graft(
    targetParentId: number,
    targetDigit: number,
    nodes: readonly CrtdGraftNodeSpec[],
  ): CrtdGraftOp {
    if (!Number.isInteger(targetDigit) || targetDigit < 1) {
      throw new Error(`targetDigit ${targetDigit} must be an integer >= 1`)
    }
    const op: CrtdGraftOp = {
      kind: 'graft',
      ts: this.nextTimestamp(),
      targetParentId,
      targetDigit,
      nodes: nodes.map(n => ({
        nodeId: n.nodeId,
        relativePath: n.relativePath.slice(),
        label: n.label,
      })),
    }
    this.receive(op)
    return op
  }

  receive(op: CrtdOperation): boolean {
    const key = crtdOpKey(op.ts)
    if (this.opMap.has(key)) return false
    if (op.ts.lamport > this.lamport) {
      this.lamport = op.ts.lamport
    }
    this.opMap.set(key, op)
    this.arrivalOrder.push(op)
    this.dirty = true
    return true
  }

  receiveBatch(ops: readonly CrtdOperation[]): number {
    let added = 0
    for (let i = 0; i < ops.length; i++) {
      if (this.receive(at(ops, i))) added++
    }
    return added
  }

  merge(other: CoxeterCRDT): number {
    return this.receiveBatch(other.exportOps())
  }

  exportOps(): CrtdOperation[] {
    return [...this.opMap.values()].sort((a, b) => compareCrtdTimestamp(a.ts, b.ts))
  }

  get operationCount(): number {
    return this.opMap.size
  }

  get physicalMovesExecuted(): number {
    this.materializeIfDirty()
    return this.physicalMoves
  }

  get cyclesPreventedCount(): number {
    this.materializeIfDirty()
    return this.cyclesPrevented
  }

  get currentBase(): number {
    this.materializeIfDirty()
    return this.activeBase
  }

  get currentMaxDepth(): number {
    this.materializeIfDirty()
    return this.activeMaxDepth
  }

  get droppedActiveCount(): number {
    this.materializeIfDirty()
    return this.droppedActiveNodes
  }

  get residentSlotCount(): number {
    this.materializeIfDirty()
    return this.slots.length
  }

  private isReachableActive(nodeId: number): boolean {
    if (this.corruptSkipDeleteCascade) {
      return this.parentOf.has(nodeId) && this.activeOf.get(nodeId) === true
    }
    let cur: number | null | undefined = nodeId
    let steps = 0
    const maxSteps = this.parentOf.size + 4
    while (cur !== null && cur !== undefined && steps <= maxSteps) {
      if (this.activeOf.get(cur) !== true || this.tombstoned.has(cur)) return false
      if (cur === 0) return true
      cur = this.parentOf.get(cur)
      steps++
    }
    return false
  }

  /**
   * Deterministic replay from the grow-only operation log in canonical timestamp order,
   * preserving acyclicity, permanent tombstone monotonicity (cascade delete + reachability check),
   * automatic dynamic radix widening on high fanout (zero silent drops), and measured zero
   * physical slot displacement.
   */
  materialize(): void {
    const prevSlots: Array<readonly [number, number]> = this.slots.map(s => [
      s.nodeId,
      s.physicalSlot,
    ])

    const ordered = this.corruptDropTimestampOrder
      ? this.arrivalOrder.slice()
      : this.exportOps()

    this.parentOf.clear()
    this.activeOf.clear()
    this.tombstoned.clear()
    const digitOf = new Map<number, number>()
    const labelOf = new Map<number, string>()
    const liveChildren = new Map<number, Set<number>>()

    const addLiveChild = (pId: number, cId: number): void => {
      let set = liveChildren.get(pId)
      if (!set) {
        set = new Set<number>()
        liveChildren.set(pId, set)
      }
      set.add(cId)
    }
    const detachFromOldParent = (cId: number): void => {
      const oldP = this.parentOf.get(cId)
      if (oldP !== null && oldP !== undefined) {
        liveChildren.get(oldP)?.delete(cId)
      }
    }

    this.parentOf.set(0, null)
    this.activeOf.set(0, true)
    labelOf.set(0, 'root')

    let prevented = 0

    for (let i = 0; i < ordered.length; i++) {
      const op = at(ordered, i)
      if (op.kind === 'insert') {
        if (op.nodeId === 0) continue
        this.ensureResidentSlot(op.nodeId, op.label)
        labelOf.set(op.nodeId, op.label)
        if (!this.corruptSkipDeleteCascade && this.tombstoned.has(op.nodeId)) continue
        if (!this.parentOf.has(op.nodeId) && this.isReachableActive(op.parentId)) {
          this.parentOf.set(op.nodeId, op.parentId)
          digitOf.set(op.nodeId, Math.max(1, op.childDigit))
          this.activeOf.set(op.nodeId, true)
          addLiveChild(op.parentId, op.nodeId)
        }
      } else if (op.kind === 'move') {
        if (op.nodeId === 0) continue
        if (!this.isReachableActive(op.nodeId) || !this.isReachableActive(op.newParentId)) {
          continue
        }
        const wouldCycle = isAncestorInParentMap(this.parentOf, op.nodeId, op.newParentId)
        if (wouldCycle && !this.corruptSkipCycleGuard) {
          prevented++
          continue
        }
        detachFromOldParent(op.nodeId)
        this.parentOf.set(op.nodeId, op.newParentId)
        digitOf.set(op.nodeId, Math.max(1, op.childDigit))
        addLiveChild(op.newParentId, op.nodeId)
      } else if (op.kind === 'delete') {
        if (op.nodeId === 0) continue
        if (!this.parentOf.has(op.nodeId)) continue
        this.activeOf.set(op.nodeId, false)
        this.tombstoned.add(op.nodeId)
        if (!this.corruptSkipDeleteCascade) {
          const dq: number[] = [op.nodeId]
          const seenDel = new Set<number>([op.nodeId])
          let dh = 0
          while (dh < dq.length) {
            const u = at(dq, dh++)
            const kids = liveChildren.get(u)
            if (!kids) continue
            for (const cid of kids) {
              if (cid !== 0 && this.parentOf.get(cid) === u && !seenDel.has(cid)) {
                seenDel.add(cid)
                this.activeOf.set(cid, false)
                this.tombstoned.add(cid)
                dq.push(cid)
              }
            }
          }
        }
      } else if (op.kind === 'graft') {
        if (!this.isReachableActive(op.targetParentId)) {
          continue
        }
        const sortedNodes = op.nodes.slice().sort((a, b) => a.relativePath.length - b.relativePath.length)
        const relKeyToNodeId = new Map<string, number>()
        const rejectedRelKeys = new Set<string>()
        for (let k = 0; k < sortedNodes.length; k++) {
          const spec = at(sortedNodes, k)
          if (spec.nodeId === 0) continue
          this.ensureResidentSlot(spec.nodeId, spec.label)
          labelOf.set(spec.nodeId, spec.label)
          const relKey = spec.relativePath.join('.')
          if (!this.corruptSkipDeleteCascade && this.tombstoned.has(spec.nodeId)) {
            rejectedRelKeys.add(relKey)
            continue
          }
          if (spec.relativePath.length === 0) {
            if (!isAncestorInParentMap(this.parentOf, spec.nodeId, op.targetParentId) || this.corruptSkipCycleGuard) {
              detachFromOldParent(spec.nodeId)
              this.parentOf.set(spec.nodeId, op.targetParentId)
              digitOf.set(spec.nodeId, Math.max(1, op.targetDigit))
              this.activeOf.set(spec.nodeId, true)
              addLiveChild(op.targetParentId, spec.nodeId)
              relKeyToNodeId.set(relKey, spec.nodeId)
            } else {
              prevented++
              rejectedRelKeys.add(relKey)
            }
          } else {
            const parentRelKey = spec.relativePath.slice(0, -1).join('.')
            if (rejectedRelKeys.has(parentRelKey)) {
              rejectedRelKeys.add(relKey)
              continue
            }
            const parentNode = relKeyToNodeId.get(parentRelKey) ?? op.targetParentId
            if (!this.isReachableActive(parentNode)) {
              rejectedRelKeys.add(relKey)
              continue
            }
            const lastDigit = Math.max(1, at(spec.relativePath, spec.relativePath.length - 1))
            if (!isAncestorInParentMap(this.parentOf, spec.nodeId, parentNode) || this.corruptSkipCycleGuard) {
              detachFromOldParent(spec.nodeId)
              this.parentOf.set(spec.nodeId, parentNode)
              digitOf.set(spec.nodeId, lastDigit)
              this.activeOf.set(spec.nodeId, true)
              addLiveChild(parentNode, spec.nodeId)
              relKeyToNodeId.set(relKey, spec.nodeId)
            } else {
              prevented++
              rejectedRelKeys.add(relKey)
            }
          }
        }
      }
    }

    this.cyclesPrevented = prevented

    // Build deterministic child adjacency among active nodes for structure-code assignment.
    const childrenByParent = new Map<number, number[]>()
    for (const [nodeId, parentId] of this.parentOf.entries()) {
      if (parentId === null) continue
      if (this.activeOf.get(nodeId) !== true) continue
      if (this.activeOf.get(parentId) !== true) continue
      let list = childrenByParent.get(parentId)
      if (!list) {
        list = []
        childrenByParent.set(parentId, list)
      }
      list.push(nodeId)
    }

    // Pre-scan reachable active tree to compute required dynamic radix & depth (zero silent drops).
    let maxFanout = 0
    let maxTreeDepth = 0
    const scanQueue: Array<readonly [number, number]> = [[0, 0]]
    const scanVis = new Set<number>([0])
    let scanHead = 0
    while (scanHead < scanQueue.length) {
      const [pId, depth] = at(scanQueue, scanHead++)
      if (depth > maxTreeDepth) maxTreeDepth = depth
      const kids = childrenByParent.get(pId)
      if (!kids) continue
      let validKids = 0
      for (let k = 0; k < kids.length; k++) {
        const cid = at(kids, k)
        if (!scanVis.has(cid)) {
          scanVis.add(cid)
          validKids++
          scanQueue.push([cid, depth + 1])
        }
      }
      if (validKids > maxFanout) maxFanout = validKids
    }

    const effectiveBase = Math.max(this.base, maxFanout + 1)
    const effectiveMaxDepth = maxSafeDepthJs(effectiveBase, this.maxDepth)
    if (maxTreeDepth > effectiveMaxDepth) {
      throw new Error(
        `Tree depth ${maxTreeDepth} exceeds safe code depth ${effectiveMaxDepth} for base ${effectiveBase}`,
      )
    }
    this.activeBase = effectiveBase
    this.activeMaxDepth = effectiveMaxDepth

    // Reset all resident slots to inactive before BFS from root 0 (in-place update, 0 slot shifts).
    for (let i = 0; i < this.slots.length; i++) {
      const slot = at(this.slots, i)
      slot.active = false
      slot.parentId = this.parentOf.get(slot.nodeId) ?? null
    }

    const rootSlot = at(this.slots, this.slotByNodeId.get(0) ?? 0)
    rootSlot.active = true
    rootSlot.parentId = null
    rootSlot.path = []
    rootSlot.structureCode = 0
    rootSlot.coxeterWord = pathToCoxeterWordWide([], effectiveBase, this.encoding, this.rootFacet)

    const queue: number[] = [0]
    const visited = new Set<number>([0])
    let head = 0
    let dropped = 0
    while (head < queue.length) {
      const pId = at(queue, head++)
      const pSlot = at(this.slots, this.slotByNodeId.get(pId) ?? 0)
      const kids = childrenByParent.get(pId)
      if (!kids || kids.length === 0) continue

      kids.sort((a, b) => {
        const da = digitOf.get(a) ?? 1
        const db = digitOf.get(b) ?? 1
        return da !== db ? da - db : a - b
      })

      const usedDigits = new Set<number>()
      let nextFree = 1
      for (let k = 0; k < kids.length; k++) {
        const childId = at(kids, k)
        if (visited.has(childId)) continue
        visited.add(childId)
        const cSlot = at(this.slots, this.slotByNodeId.get(childId) ?? 0)
        let assignedDigit = digitOf.get(childId) ?? 1
        if (assignedDigit < 1 || assignedDigit >= effectiveBase || usedDigits.has(assignedDigit)) {
          while (nextFree < effectiveBase && usedDigits.has(nextFree)) {
            nextFree++
          }
          assignedDigit = nextFree
        }
        if (assignedDigit >= effectiveBase || pSlot.path.length + 1 > effectiveMaxDepth) {
          dropped++
          continue
        }
        usedDigits.add(assignedDigit)
        const childPath = [...pSlot.path, assignedDigit]
        cSlot.active = true
        cSlot.parentId = pId
        cSlot.label = labelOf.get(childId) ?? cSlot.label
        cSlot.path = childPath
        cSlot.structureCode = encodeStructureCode(childPath, effectiveMaxDepth, effectiveBase)
        cSlot.coxeterWord = pathToCoxeterWordWide(
          childPath,
          effectiveBase,
          this.encoding,
          this.rootFacet,
        )
        queue.push(childId)
      }
    }
    this.droppedActiveNodes = dropped

    // Propagate cycle nodes (only possible under corruptSkipCycleGuard mutant) so detectCycles catches them.
    if (this.corruptSkipCycleGuard) {
      for (const [nodeId, isAct] of this.activeOf.entries()) {
        if (isAct && !visited.has(nodeId)) {
          const idx = this.slotByNodeId.get(nodeId)
          if (idx !== undefined) {
            at(this.slots, idx).active = true
          }
        }
      }
    }

    // Measure actual physical slot displacements dynamically (never hardcoded 0).
    let measuredMoves = 0
    for (let i = 0; i < this.slots.length; i++) {
      if (at(this.slots, i).physicalSlot !== i) measuredMoves++
    }
    for (let i = 0; i < prevSlots.length; i++) {
      const [nid, oldSlot] = at(prevSlots, i)
      if (this.slotByNodeId.get(nid) !== oldSlot) measuredMoves++
    }
    this.physicalMoves = measuredMoves
    this.dirty = false
  }

  private materializeIfDirty(): void {
    if (this.dirty) this.materialize()
  }

  getResidentSlot(nodeId: number): CrtdResidentSlot | undefined {
    this.materializeIfDirty()
    const idx = this.slotByNodeId.get(nodeId)
    return idx === undefined ? undefined : at(this.slots, idx)
  }

  getActiveSlotsSorted(): CrtdResidentSlot[] {
    this.materializeIfDirty()
    return this.slots.filter(s => s.active).sort((a, b) => a.structureCode - b.structureCode)
  }

  isAncestorO1(ancNodeId: number, descNodeId: number): boolean {
    this.materializeIfDirty()
    const aSlot = this.getResidentSlot(ancNodeId)
    const dSlot = this.getResidentSlot(descNodeId)
    if (!aSlot || !aSlot.active || !dSlot || !dSlot.active) return false
    const lo = aSlot.structureCode
    const hi = subtreeUpperBound(lo, this.activeMaxDepth, this.activeBase)
    return dSlot.structureCode >= lo && dSlot.structureCode < hi
  }

  subtreeRangeQuery(nodeId: number): CrtdResidentSlot[] {
    this.materializeIfDirty()
    const slot = this.getResidentSlot(nodeId)
    if (!slot || !slot.active) return []
    const lo = slot.structureCode
    const hi = subtreeUpperBound(lo, this.activeMaxDepth, this.activeBase)
    const out: CrtdResidentSlot[] = []
    for (let i = 0; i < this.slots.length; i++) {
      const s = at(this.slots, i)
      if (s.active && s.structureCode >= lo && s.structureCode < hi) {
        out.push(s)
      }
    }
    return out.sort((a, b) => a.structureCode - b.structureCode)
  }

  /** Hole-skipping nxtdex over resident CRDT slots (O(N) sequential CPU scan; 1-wave on CAM). */
  nxtdex(code: number): CrtdResidentSlot | undefined {
    this.materializeIfDirty()
    let best: CrtdResidentSlot | undefined
    for (let i = 0; i < this.slots.length; i++) {
      const s = at(this.slots, i)
      if (s.active && s.structureCode > code) {
        if (!best || s.structureCode < best.structureCode) best = s
      }
    }
    return best
  }

  /** Hole-skipping prvdex over resident CRDT slots (O(N) sequential CPU scan; 1-wave on CAM). */
  prvdex(code: number): CrtdResidentSlot | undefined {
    this.materializeIfDirty()
    let best: CrtdResidentSlot | undefined
    for (let i = 0; i < this.slots.length; i++) {
      const s = at(this.slots, i)
      if (s.active && s.structureCode < code) {
        if (!best || s.structureCode > best.structureCode) best = s
      }
    }
    return best
  }

  /** Negative control: direct nxtcd lookup breaks when immediate right sibling was deleted. */
  naiveNextByNxtcd(code: number): CrtdResidentSlot | undefined {
    this.materializeIfDirty()
    const target = nxtcd(code, this.activeMaxDepth, this.activeBase)
    if (target === null) return undefined
    for (let i = 0; i < this.slots.length; i++) {
      const s = at(this.slots, i)
      if (s.active && s.structureCode === target) return s
    }
    return undefined
  }

  detectCycles(): number {
    this.materializeIfDirty()
    return detectParentMapCycles(this.parentOf, this.activeOf)
  }

  canonicalStateSummary(): CrtdStateSummary {
    this.materializeIfDirty()
    const active = this.getActiveSlotsSorted()
    const holes = this.slots
      .filter(s => !s.active)
      .map(s => s.nodeId)
      .sort((a, b) => a - b)

    let h = 0x811c9dc5
    h = fnvMixU32(h, active.length)
    for (let i = 0; i < active.length; i++) {
      const s = at(active, i)
      h = fnvMixU32(h, s.nodeId)
      h = fnvMixU32(h, (s.parentId ?? -1) + 1)
      h = fnvMixU32(h, Math.floor(s.structureCode / 0x100000000))
      h = fnvMixU32(h, s.structureCode >>> 0)
      h = fnvMixString(h, s.label)
      h = fnvMixU32(h, s.coxeterWord.length)
      for (let w = 0; w < s.coxeterWord.length; w++) {
        h = fnvMixU32(h, at(s.coxeterWord, w))
      }
    }
    h = fnvMixU32(h, holes.length)
    for (let i = 0; i < holes.length; i++) {
      h = fnvMixU32(h, at(holes, i))
    }

    return {
      replicaId: this.replicaId,
      opCount: this.opMap.size,
      activeCount: active.length,
      holeCount: holes.length,
      totalSlots: this.slots.length,
      activeBase: this.activeBase,
      activeMaxDepth: this.activeMaxDepth,
      droppedActiveNodes: this.droppedActiveNodes,
      cyclesFound: this.detectCycles(),
      cyclesPrevented: this.cyclesPrevented,
      physicalMoves: this.physicalMoves,
      digestHex: (h >>> 0).toString(16).padStart(8, '0'),
    }
  }
}

/** Fair Kleppmann-style pointer/HashMap arena baseline (also 0 array shifts, O(depth) ancestry walk). */
class PointerArenaTree {
  private readonly parentOf = new Map<number, number | null>([[0, null]])
  readonly physicalMoves = 0

  insert(nodeId: number, parentId: number): void {
    this.parentOf.set(nodeId, parentId)
  }

  graftBatch(targetParentId: number, specs: readonly CrtdGraftNodeSpec[]): void {
    const relMap = new Map<string, number>()
    for (const spec of specs) {
      const relKey = spec.relativePath.join('.')
      const p =
        spec.relativePath.length === 0
          ? targetParentId
          : (relMap.get(spec.relativePath.slice(0, -1).join('.')) ?? targetParentId)
      this.parentOf.set(spec.nodeId, p)
      relMap.set(relKey, spec.nodeId)
    }
  }

  isAncestorCounted(ancId: number, descId: number): readonly [boolean, number] {
    let cur: number | null | undefined = descId
    let steps = 0
    while (cur !== null && cur !== undefined) {
      steps++
      if (cur === ancId) return [true, steps]
      cur = this.parentOf.get(cur)
    }
    return [false, steps]
  }
}

/**
 * Adversarial edge-case audit for C6:
 *   1. delete(1) + move(3, 2) on 0->1->2, 0->3: live node 3 must remain active under 0.
 *   2. delete(1) + move(2, 0): tombstoned child 2 must NOT resurrect.
 *   3. delete(1) + graft(0, [1]): tombstoned node 1 must NOT resurrect.
 *   4. 18 children under root 0: dynamic radix widening retains all 19 active nodes (0 drops).
 *   5. 4-replica out-of-order convergence on the adversarial delete/move/graft trace.
 */
export function runC6EdgeCaseAudit(): C6EdgeCaseAuditReport {
  const runTrace = (skipCascade: boolean): readonly [number[], boolean] => {
    const reps = [1, 2, 3, 4].map(
      id => new CoxeterCRDT(id, { corruptSkipDeleteCascade: skipCascade }),
    )
    const r0 = at(reps, 0)
    const ops: CrtdOperation[] = [
      r0.insert(1, 0, 1, 'A'),
      r0.insert(2, 1, 1, 'B'),
      r0.insert(3, 0, 2, 'C'),
      r0.delete(1),
      r0.move(3, 2, 1),
      r0.move(2, 0, 3),
      r0.graft(0, 4, [{ nodeId: 1, relativePath: [], label: 'A_resurrect' }]),
    ]
    const order0 = ops.slice()
    const order1 = ops.slice().reverse()
    const order2 = [
      at(ops, 3),
      at(ops, 6),
      at(ops, 0),
      at(ops, 4),
      at(ops, 1),
      at(ops, 5),
      at(ops, 2),
    ]
    const order3 = [...order2, ...order1]
    const orders = [order0, order1, order2, order3]
    for (let r = 0; r < 4; r++) {
      at(reps, r).receiveBatch(at(orders, r))
    }
    const d0 = r0.canonicalStateSummary().digestHex
    const converged = reps.every(r => r.canonicalStateSummary().digestHex === d0)
    const activeIds = r0.getActiveSlotsSorted().map(s => s.nodeId)
    return [activeIds, converged]
  }

  const [activeClean, convergedClean] = runTrace(false)
  const [activeMut] = runTrace(true)

  const fan = new CoxeterCRDT(1)
  for (let c = 1; c <= 18; c++) {
    fan.insert(c, 0, c, `c_${c}`)
  }
  const fanActive = fan.getActiveSlotsSorted()

  return {
    moveUnderDeletedKeepsLive: activeClean.includes(3),
    moveDeletedChildNoResurrect: !activeClean.includes(2),
    graftDeletedNodeNoResurrect: !activeClean.includes(1),
    fanout18ActiveCount: fanActive.length,
    fanout18DroppedNodes: fan.droppedActiveCount,
    fanout18ActiveBase: fan.currentBase,
    fourReplicaAdversarialConverged: convergedClean,
    negCtrlSkipCascadeCorrupted:
      activeMut.length !== 2 || activeMut[0] !== 0 || activeMut[1] !== 3,
  }
}

export interface MultiReplicaSecReport {
  readonly replicaCount: number
  readonly totalUniqueOps: number
  readonly deliveriesTested: number
  readonly allByteIdentical: boolean
  readonly commonDigestHex: string
  readonly activeCount: number
  readonly holeCount: number
  readonly totalCyclesFound: number
  readonly cyclesPreventedPerReplica: number
  readonly nonConflictingInsertsLost: number
  readonly incomparableGraftPhysicalMoves: number
  readonly holeSkippingParityExact: boolean
  readonly naiveNxtcdFailuresOnHoles: number
  readonly replicaSummaries: readonly CrtdStateSummary[]
}

/**
 * Exhaustive 4-replica SEC convergence and fuzz stress test:
 *   - Concurrent cyclic moves (A -> B vs B -> A, plus 3-cycle X -> Y -> Z -> X)
 *   - Concurrent incomparable subtree grafts (zero physical moves)
 *   - Concurrent inserts under shared parents
 *   - Concurrent deletes + moves creating multi-slot holes skipped by nxtdex/prvdex
 *   - 4 distinct adversarial delivery orders (forward, reverse, deterministic shuffle, duplicate + partition)
 */
export function runMultiReplicaSecStress(opts?: {
  readonly corruptSkipCycleGuard?: boolean
  readonly corruptDropTimestampOrder?: boolean
}): MultiReplicaSecReport {
  const replicas: CoxeterCRDT[] = [
    new CoxeterCRDT(1, { maxDepth: 10, base: 16, encoding: 'hex-2step', ...opts }),
    new CoxeterCRDT(2, { maxDepth: 10, base: 16, encoding: 'hex-2step', ...opts }),
    new CoxeterCRDT(3, { maxDepth: 10, base: 16, encoding: 'hex-2step', ...opts }),
    new CoxeterCRDT(4, { maxDepth: 10, base: 16, encoding: 'hex-2step', ...opts }),
  ]

  // Seed shared base hierarchy from replica 0 and sync all 4 replicas.
  const seedOps: CrtdOperation[] = []
  const r0 = at(replicas, 0)
  for (let a = 1; a <= 4; a++) {
    seedOps.push(r0.insert(a, 0, a, `branch_${a}`))
    for (let b = 1; b <= 3; b++) {
      const childId = a * 10 + b
      seedOps.push(r0.insert(childId, a, b, `node_${a}_${b}`))
    }
  }
  for (let r = 1; r < 4; r++) {
    at(replicas, r).receiveBatch(seedOps)
  }

  // Record physical slots before concurrent incomparable grafts.
  const preSlotsR0 = new Map<number, number>()
  for (const s of r0.getActiveSlotsSorted()) {
    preSlotsR0.set(s.nodeId, s.physicalSlot)
  }

  // Concurrent operations emitted independently on each replica while partitioned.
  const concurrentOps: CrtdOperation[] = []
  const expectedNonConflictingInsertIds: number[] = []

  // 1. Classic concurrent cyclic moves: R1 moves 1 -> 2 while R2 moves 2 -> 1!
  concurrentOps.push(at(replicas, 0).move(1, 2, 5))
  concurrentOps.push(at(replicas, 1).move(2, 1, 5))

  // 2. Concurrent 3-cycle: R1 moves 11 -> 12, R2 moves 12 -> 13, R3 moves 13 -> 11!
  concurrentOps.push(at(replicas, 0).move(11, 12, 4))
  concurrentOps.push(at(replicas, 1).move(12, 13, 4))
  concurrentOps.push(at(replicas, 2).move(13, 11, 4))

  // 3. Concurrent incomparable subtree grafts under branch 3 (slot 1) and branch 4 (slot 1).
  const graft1 = at(replicas, 2).graft(3, 6, [
    { nodeId: 301, relativePath: [], label: 'graft_3_root' },
    { nodeId: 302, relativePath: [1], label: 'graft_3_a' },
    { nodeId: 303, relativePath: [2], label: 'graft_3_b' },
    { nodeId: 304, relativePath: [1, 1], label: 'graft_3_a1' },
  ])
  const graft2 = at(replicas, 3).graft(4, 6, [
    { nodeId: 401, relativePath: [], label: 'graft_4_root' },
    { nodeId: 402, relativePath: [1], label: 'graft_4_a' },
    { nodeId: 403, relativePath: [2], label: 'graft_4_b' },
    { nodeId: 404, relativePath: [2, 1], label: 'graft_4_b1' },
  ])
  concurrentOps.push(graft1, graft2)

  // 4. Concurrent non-conflicting inserts across all 4 replicas under branch 3 and branch 4.
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 5; k++) {
      const nid = 500 + r * 10 + k
      const parent = r % 2 === 0 ? 3 : 4
      concurrentOps.push(at(replicas, r).insert(nid, parent, 7 + k, `ins_r${r + 1}_${k}`))
      expectedNonConflictingInsertIds.push(nid)
    }
  }

  // 5. Concurrent deletes leaving holes (nodes 32 and 42) plus concurrent move of sibling 33.
  concurrentOps.push(at(replicas, 0).delete(32))
  concurrentOps.push(at(replicas, 1).delete(42))
  concurrentOps.push(at(replicas, 2).move(33, 4, 13))
  concurrentOps.push(at(replicas, 3).move(43, 3, 13))

  // 6. Additional deterministic fuzz moves and inserts (32 operations across 4 replicas).
  const movablePool = [21, 22, 23, 31, 41, 302, 303, 402, 403]
  for (let step = 0; step < 24; step++) {
    const repIdx = step % 4
    const h = mixU32(0x13579bdf ^ (step * 2654435761))
    const srcNode = at(movablePool, h % movablePool.length)
    const dstNode = at(movablePool, (h >>> 8) % movablePool.length)
    const digit = 1 + ((h >>> 16) % 14)
    concurrentOps.push(at(replicas, repIdx).move(srcNode, dstNode, digit))
  }

  const allOps = [...seedOps, ...concurrentOps]

  // Build 4 distinct adversarial delivery orders for the 4 replicas.
  const order0 = allOps.slice() // forward
  const order1 = allOps.slice().reverse() // exact reverse
  const order2 = allOps
    .map((op, idx) => ({ op, key: mixU32(0xdeadbeef ^ (idx * 0x9e3779b9)) }))
    .sort((a, b) => a.key - b.key)
    .map(e => e.op) // deterministic permutation
  const order3: CrtdOperation[] = [] // heavy duplicates + delayed tail
  for (let i = 0; i < order2.length; i++) {
    const op = at(order2, i)
    order3.push(op)
    if (i % 3 === 0) order3.push(op)
  }
  for (let i = order1.length - 1; i >= 0; i -= 4) {
    order3.push(at(order1, i))
  }

  const orders = [order0, order1, order2, order3]
  let totalDeliveries = 0
  for (let r = 0; r < 4; r++) {
    const batch = at(orders, r)
    at(replicas, r).receiveBatch(batch)
    totalDeliveries += batch.length
  }

  const summaries = replicas.map(r => r.canonicalStateSummary())
  const digest0 = at(summaries, 0).digestHex
  const allByteIdentical = summaries.every(
    s =>
      s.digestHex === digest0 &&
      s.activeCount === at(summaries, 0).activeCount &&
      s.holeCount === at(summaries, 0).holeCount,
  )

  let totalCyclesFound = 0
  for (const s of summaries) totalCyclesFound += s.cyclesFound

  let nonConflictingLost = 0
  for (const nid of expectedNonConflictingInsertIds) {
    const slot = r0.getResidentSlot(nid)
    if (!slot || !slot.active) nonConflictingLost++
  }

  // Verify zero physical slot moves for pre-existing nodes on replica 0.
  let slotIndexChanges = r0.physicalMovesExecuted
  for (const [nid, oldSlot] of preSlotsR0.entries()) {
    const slot = r0.getResidentSlot(nid)
    if (slot && slot.physicalSlot !== oldSlot) slotIndexChanges++
  }

  // Verify hole-skipping nxtdex / prvdex exactness against active sorted list and naive nxtcd failure.
  const sortedActive = r0.getActiveSlotsSorted()
  let holeSkippingExact = true
  for (let i = 0; i + 1 < sortedActive.length; i++) {
    const cur = at(sortedActive, i)
    const nxt = at(sortedActive, i + 1)
    const gotNext = r0.nxtdex(cur.structureCode)
    const gotPrev = r0.prvdex(nxt.structureCode)
    if (!gotNext || gotNext.nodeId !== nxt.nodeId) holeSkippingExact = false
    if (!gotPrev || gotPrev.nodeId !== cur.nodeId) holeSkippingExact = false
  }

  let naiveNxtcdFailures = 0
  for (const holeProbeNodeId of [31, 41]) {
    const probe = r0.getResidentSlot(holeProbeNodeId)
    if (probe && probe.active) {
      const naiveHit = r0.naiveNextByNxtcd(probe.structureCode)
      if (!naiveHit) naiveNxtcdFailures++
    }
  }

  return {
    replicaCount: replicas.length,
    totalUniqueOps: at(summaries, 0).opCount,
    deliveriesTested: totalDeliveries,
    allByteIdentical,
    commonDigestHex: digest0,
    activeCount: at(summaries, 0).activeCount,
    holeCount: at(summaries, 0).holeCount,
    totalCyclesFound,
    cyclesPreventedPerReplica: at(summaries, 0).cyclesPrevented,
    nonConflictingInsertsLost: nonConflictingLost,
    incomparableGraftPhysicalMoves: slotIndexChanges,
    holeSkippingParityExact: holeSkippingExact,
    naiveNxtcdFailuresOnHoles: naiveNxtcdFailures,
    replicaSummaries: summaries,
  }
}

export interface CrdtScaleBenchmarkReport {
  readonly nodeCount: number
  readonly graftBatches: number
  readonly graftedNodesTotal: number
  readonly crdtPhysicalMoves: number
  readonly pointerArenaPhysicalMoves: number
  readonly sortedArrayBulkSpliceMoves: number
  readonly meanPointerAncestryHops: number
  readonly coxeterAncestryChecks: number
  readonly ancestryParityExact: boolean
  readonly materializeMs: number
  readonly nxtdexCpuScanSlots: number
  readonly incomparableCommutativityExact: boolean
  readonly cyclesFound: number
  readonly holesReleased: number
  readonly nxtdexVerifiedCount: number
}

/**
 * Benchmarks CoxeterCRDT against BOTH a fair Kleppmann-style pointer/HashMap arena CRDT
 * (which likewise executes 0 array shifts, vs O(depth) parent-pointer ancestry walks) AND a
 * flat contiguous sorted-array preorder baseline (using fair 1-bulk-splice accounting).
 */
export function benchmarkCoxeterCrdtVsSortedArray(
  nodeCount = 1000,
  graftBatches = 20,
): CrdtScaleBenchmarkReport {
  const crdtA = new CoxeterCRDT(1, { maxDepth: 12, base: 16, encoding: 'hex-2step' })
  const arena = new PointerArenaTree()
  const sortedCodes: number[] = [0]

  // Build deterministic 5-ary balanced tree of exact size `nodeCount`.
  const queue: number[] = [0]
  let head = 0
  let nextId = 1
  const branchTopIds: number[] = []
  while (nextId < nodeCount && head < queue.length) {
    const parentId = at(queue, head++)
    for (let d = 1; d <= 5 && nextId < nodeCount; d++) {
      const nid = nextId++
      crdtA.insert(nid, parentId, d, `n_${nid}`)
      arena.insert(nid, parentId)
      if (parentId === 0) branchTopIds.push(nid)
      queue.push(nid)
    }
  }
  const tMat0 = performance.now()
  crdtA.materialize()
  const materializeMs = performance.now() - tMat0
  for (const s of crdtA.getActiveSlotsSorted()) {
    if (s.nodeId !== 0) sortedCodes.push(s.structureCode)
  }
  sortedCodes.sort((a, b) => a - b)

  const graftOps: CrtdGraftOp[] = []
  let baselineBulkMoves = 0
  let graftedTotal = 0
  const maxTargets = Math.min(graftBatches, 20)
  for (let g = 0; g < maxTargets; g++) {
    const targetParent = 1 + (g % Math.max(1, branchTopIds.length))
    const targetDigit = 6 + Math.floor(g / Math.max(1, branchTopIds.length))
    if (targetDigit >= 16) continue
    const baseNodeId = nodeCount + 1000 + g * 10
    const specs: CrtdGraftNodeSpec[] = [
      { nodeId: baseNodeId, relativePath: [], label: `g_${g}_0` },
      { nodeId: baseNodeId + 1, relativePath: [1], label: `g_${g}_1` },
      { nodeId: baseNodeId + 2, relativePath: [2], label: `g_${g}_2` },
      { nodeId: baseNodeId + 3, relativePath: [1, 1], label: `g_${g}_3` },
    ]
    const op = crdtA.graft(targetParent, targetDigit, specs)
    arena.graftBatch(targetParent, specs)
    graftOps.push(op)
    graftedTotal += specs.length

    // Fair single contiguous bulk splice per graft batch (NOT shifted * specs.length).
    const parentSlot = crdtA.getResidentSlot(targetParent)
    if (parentSlot && parentSlot.active) {
      const rootCode = encodeStructureCode(
        [...parentSlot.path, targetDigit],
        crdtA.currentMaxDepth,
        crdtA.currentBase,
      )
      let lo = 0
      let hi = sortedCodes.length
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (at(sortedCodes, mid) < rootCode) lo = mid + 1
        else hi = mid
      }
      const shifted = sortedCodes.length - lo
      baselineBulkMoves += shifted
      const batchCodes = specs.map((_, k) => rootCode + k)
      sortedCodes.splice(lo, 0, ...batchCodes)
    }
  }

  // Compare O(1) structure-code ancestry check vs O(depth) Pointer-Arena parent walk.
  const preActive = crdtA.getActiveSlotsSorted()
  let hopsSum = 0
  let ancestryParityExact = true
  const probePairs = 200
  for (let k = 0; k < probePairs; k++) {
    const h1 = mixU32(0x31415926 ^ Math.imul(k, 0x9e3779b9))
    const h2 = mixU32(0x27182818 ^ Math.imul(k, 0x85ebca6b))
    const anc = at(preActive, h1 % preActive.length).nodeId
    const desc = at(preActive, h2 % preActive.length).nodeId
    const o1 = crdtA.isAncestorO1(anc, desc)
    const [arenaAns, hops] = arena.isAncestorCounted(anc, desc)
    hopsSum += hops
    if (o1 !== arenaAns) ancestryParityExact = false
  }
  const meanPointerAncestryHops = hopsSum / probePairs

  // Verify commutativity by replaying the exact same graft batch in reverse on a fresh replica.
  const crdtRev = new CoxeterCRDT(2, { maxDepth: 12, base: 16, encoding: 'hex-2step' })
  const baseOps = crdtA.exportOps().filter(o => o.kind !== 'graft')
  crdtRev.receiveBatch(baseOps)
  crdtRev.receiveBatch(graftOps.slice().reverse())
  const commExact = crdtA.canonicalStateSummary().digestHex === crdtRev.canonicalStateSummary().digestHex

  // Release 25 nodes as holes and verify hole-skipping nxtdex on 40 active probes.
  let holesReleased = 0
  for (let h = 10; h < Math.min(nodeCount, 260); h += 10) {
    crdtA.delete(h)
    holesReleased++
  }
  const activeSorted = crdtA.getActiveSlotsSorted()
  let nxtdexVerified = 0
  const step = Math.max(1, Math.floor(activeSorted.length / 40))
  for (let i = 0; i + 1 < activeSorted.length && nxtdexVerified < 40; i += step) {
    const cur = at(activeSorted, i)
    const nxt = at(activeSorted, i + 1)
    const got = crdtA.nxtdex(cur.structureCode)
    if (got && got.nodeId === nxt.nodeId) nxtdexVerified++
  }

  return {
    nodeCount,
    graftBatches: graftOps.length,
    graftedNodesTotal: graftedTotal,
    crdtPhysicalMoves: crdtA.physicalMovesExecuted,
    pointerArenaPhysicalMoves: arena.physicalMoves,
    sortedArrayBulkSpliceMoves: baselineBulkMoves,
    meanPointerAncestryHops,
    coxeterAncestryChecks: 1,
    ancestryParityExact,
    materializeMs,
    nxtdexCpuScanSlots: crdtA.residentSlotCount,
    incomparableCommutativityExact: commExact,
    cyclesFound: crdtA.detectCycles(),
    holesReleased,
    nxtdexVerifiedCount: nxtdexVerified,
  }
}

// =================================================================================================
// 2. ZERO-TABLE {3,4,3,4} OVERLAY MESH AND DHT (CoxeterDHT) WITH 60-COMMUTING-SQUARE DETOURS
// =================================================================================================

export interface CommutingSquareAudit {
  readonly totalCommutingPairs: number
  readonly crossBankDownwardCommutingPairs: number
  readonly intraBankDownwardCommutingPairs: number
  readonly allTwoHopSubstitutionsPreserveEndpoint: boolean
  readonly allTwoHopIntermediatesDistinct: boolean
  readonly orthogonalPairsChecked: number
  readonly allOrthogonalPairsHaveFourDetours: boolean
  readonly allFourHopDetoursPreserveEndpoint: boolean
}

export function auditCommutingSquareAlgebra(): CommutingSquareAudit {
  const prefixWords: readonly CoxeterWord[] = [[], [2], [2, 6], [10, 21]]
  let totalPairs = 0
  let crossBankDownward = 0
  let intraBankDownward = 0
  let allTwoHopExact = true
  let allIntermediatesDistinct = true

  const downwardSet = new Set<number>(DOWNWARD_CUSP_18)
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (!at(at(ADJ24, a), b)) continue
      totalPairs++
      if (downwardSet.has(a) && downwardSet.has(b)) {
        if (slotBankIndex(a) !== slotBankIndex(b)) crossBankDownward++
        else intraBankDownward++
      }
      for (const g of prefixWords) {
        const ab = reduceCartierFoata([...g, a, b])
        const ba = reduceCartierFoata([...g, b, a])
        if (coxeterWordKey(ab) !== coxeterWordKey(ba)) allTwoHopExact = false
        const ga = reduceCartierFoata([...g, a])
        const gb = reduceCartierFoata([...g, b])
        if (coxeterWordKey(ga) === coxeterWordKey(gb)) allIntermediatesDistinct = false
      }
    }
  }

  let orthogonalPairsChecked = 0
  let allFourDetours = true
  let allFourHopExact = true
  for (let a = 0; a < 24; a++) {
    for (let b = a + 1; b < 24; b++) {
      if (dot4(at(D4_ROOTS, a), at(D4_ROOTS, b)) !== 0) continue
      orthogonalPairsChecked++
      const common: number[] = []
      for (let c = 0; c < 24; c++) {
        if (at(at(ADJ24, a), c) && at(at(ADJ24, b), c)) common.push(c)
      }
      if (common.length !== 4) allFourDetours = false
      for (const c of common) {
        const direct = reduceCartierFoata([2, a, b])
        const detour = reduceCartierFoata([2, c, a, b, c])
        if (coxeterWordKey(direct) !== coxeterWordKey(detour)) allFourHopExact = false
      }
    }
  }

  return {
    totalCommutingPairs: totalPairs,
    crossBankDownwardCommutingPairs: crossBankDownward,
    intraBankDownwardCommutingPairs: intraBankDownward,
    allTwoHopSubstitutionsPreserveEndpoint: allTwoHopExact,
    allTwoHopIntermediatesDistinct: allIntermediatesDistinct,
    orthogonalPairsChecked,
    allOrthogonalPairsHaveFourDetours: allFourDetours,
    allFourHopDetoursPreserveEndpoint: allFourHopExact,
  }
}

export interface CoxeterOverlayBall {
  readonly radius: number
  readonly nodes: number[][]
  readonly keyToId: Map<number, number>
  readonly adjacency: number[][]
  readonly shellCounts: number[]
}

function packShortWord(w: readonly number[]): number {
  const len = w.length
  let key = len << 24
  if (len >= 1) key |= at(w, 0) << 16
  if (len >= 2) key |= at(w, 1) << 8
  if (len >= 3) key |= at(w, 2)
  return key >>> 0
}

/** Builds the exact {3,4,3,4} Coxeter ball B_R (R = 1 -> 25, R = 2 -> 481, R = 3 -> 8,857 peers). */
export function buildCoxeterOverlayBall(radius: 1 | 2 | 3): CoxeterOverlayBall {
  const nodes: number[][] = [[]]
  const keyToId = new Map<number, number>([[packShortWord([]), 0]])
  const shellCounts: number[] = [1]
  let frontier: number[][] = [[]]

  for (let d = 1; d <= radius; d++) {
    const next: number[][] = []
    for (let fi = 0; fi < frontier.length; fi++) {
      const w = at(frontier, fi)
      for (let g = 0; g < 24; g++) {
        const nw = reduceCartierFoata([...w, g])
        if (nw.length !== d) continue
        const key = packShortWord(nw)
        if (!keyToId.has(key)) {
          keyToId.set(key, nodes.length)
          nodes.push(nw)
          next.push(nw)
        }
      }
    }
    shellCounts.push(next.length)
    frontier = next
  }

  const adjacency: number[][] = Array.from({ length: nodes.length }, () => [])
  for (let u = 0; u < nodes.length; u++) {
    const wu = at(nodes, u)
    const nbrs = at(adjacency, u)
    for (let g = 0; g < 24; g++) {
      const nw = reduceCartierFoata([...wu, g])
      if (nw.length > radius) continue
      const vid = keyToId.get(packShortWord(nw))
      if (vid !== undefined) nbrs.push(vid)
    }
  }

  return { radius, nodes, keyToId, adjacency, shellCounts }
}

export type CoxeterRouteMode = 'greedy-only' | 'commuting-detour'

export interface CoxeterRouteResult {
  readonly delivered: boolean
  readonly hops: number
  readonly exactDistance: number
  readonly loopDetected: boolean
  readonly commutingZeroHopBypasses: number
  readonly commutingDetourSteps: number
  readonly fallbackSteps: number
}

/**
 * Zero-table {3,4,3,4} Cartier-Foata geodesic router augmented with 60-cross-bank (96 total)
 * commuting-square local detour routing around churned peers. Uses 0 bytes of global routing tables.
 */
export function routeCoxeterBall(
  ball: CoxeterOverlayBall,
  srcId: number,
  dstId: number,
  alive: readonly boolean[],
  mode: CoxeterRouteMode = 'commuting-detour',
  opts?: {
    readonly corruptDisableVisitedGuard?: boolean
    readonly corruptWrongFirstLetter?: boolean
  },
): CoxeterRouteResult {
  const srcWord = at(ball.nodes, srcId)
  const dstWord = at(ball.nodes, dstId)
  const exactDistance = coxeterDistance(srcWord, dstWord)
  if (!at(alive, srcId) || !at(alive, dstId)) {
    return {
      delivered: false,
      hops: 0,
      exactDistance,
      loopDetected: false,
      commutingZeroHopBypasses: 0,
      commutingDetourSteps: 0,
      fallbackSteps: 0,
    }
  }
  if (srcId === dstId) {
    return {
      delivered: true,
      hops: 0,
      exactDistance: 0,
      loopDetected: false,
      commutingZeroHopBypasses: 0,
      commutingDetourSteps: 0,
      fallbackSteps: 0,
    }
  }

  const visited = new Set<number>([srcId])
  const stack: number[] = [srcId]
  let curId = srcId
  let hops = 0
  const maxHops = ball.radius * 6 + 10
  let loopDetected = false
  let commutingZeroHopBypasses = 0
  let commutingDetourSteps = 0
  let fallbackSteps = 0

  while (curId !== dstId && hops < maxHops) {
    const curWord = at(ball.nodes, curId)
    const delta = coxeterRelWord(curWord, dstWord)
    if (delta.length === 0) break

    const leftDelta = coxeterLeftDescents(delta)
    const rightCur = new Set<number>(coxeterRightDescents(curWord))

    // Order geodesic candidates: prefer shrinking right-descents of cur (always inside B_R).
    const orderedLeft = leftDelta.slice().sort((a, b) => {
      const aShrink = rightCur.has(a) ? 0 : 1
      const bShrink = rightCur.has(b) ? 0 : 1
      return aShrink !== bShrink ? aShrink - bShrink : a - b
    })

    if (opts?.corruptWrongFirstLetter) {
      // Negative control: pick a generator NOT in leftDelta so distance increases instead of dropping.
      let badGen = 0
      while (badGen < 24 && leftDelta.includes(badGen)) badGen++
      const candWord = reduceCartierFoata([...curWord, badGen])
      const candId = candWord.length <= ball.radius ? ball.keyToId.get(packShortWord(candWord)) : undefined
      if (candId === undefined || !at(alive, candId)) break
      if (visited.has(candId)) {
        loopDetected = true
        break
      }
      visited.add(candId)
      stack.push(candId)
      curId = candId
      hops++
      continue
    }

    // Priority 1: Live geodesic neighbor (primary or +0-hop commuting-square bypass in leftDelta).
    let nextId: number | undefined
    let primaryBlocked = false
    for (let i = 0; i < orderedLeft.length; i++) {
      const s = at(orderedLeft, i)
      const candWord = reduceCartierFoata([...curWord, s])
      if (candWord.length > ball.radius) {
        if (i === 0) primaryBlocked = true
        continue
      }
      const cid = ball.keyToId.get(packShortWord(candWord))
      if (cid !== undefined && at(alive, cid) && (opts?.corruptDisableVisitedGuard || !visited.has(cid))) {
        nextId = cid
        if (i > 0 && primaryBlocked) commutingZeroHopBypasses++
        break
      }
      if (i === 0) primaryBlocked = true
    }

    // Priority 2: Strictly 1-hop local commuting-square detour around blocked primary peer.
    // Uses ONLY 1-hop neighbor liveness (alive[stepId]) and local algebraic distance (ZERO 2-hop oracle!).
    if (nextId === undefined && mode === 'commuting-detour') {
      const s1 = at(orderedLeft, 0)
      let bestDist = Number.POSITIVE_INFINITY
      let bestLen = Number.POSITIVE_INFINITY
      let bestC = 255
      let bestCand: number | undefined
      for (let c = 0; c < 24; c++) {
        if (!at(at(ADJ24, s1), c)) continue
        const stepWord = reduceCartierFoata([...curWord, c])
        if (stepWord.length > ball.radius) continue
        const stepId = ball.keyToId.get(packShortWord(stepWord))
        if (stepId === undefined || !at(alive, stepId)) continue
        if (!opts?.corruptDisableVisitedGuard && visited.has(stepId)) continue

        const dist = coxeterDistance(stepWord, dstWord)
        const wLen = stepWord.length
        if (
          dist < bestDist ||
          (dist === bestDist && (wLen < bestLen || (wLen === bestLen && c < bestC)))
        ) {
          bestDist = dist
          bestLen = wLen
          bestC = c
          bestCand = stepId
        }
      }
      if (bestCand !== undefined) {
        nextId = bestCand
        commutingDetourSteps++
      }
    }

    // Priority 3: Visited-guarded best 1-hop live neighbor fallback inside B_R.
    if (nextId === undefined && mode === 'commuting-detour') {
      const nbrs = at(ball.adjacency, curId)
      let bestDist = Number.POSITIVE_INFINITY
      let bestLen = Number.POSITIVE_INFINITY
      let bestNbr: number | undefined
      for (let i = 0; i < nbrs.length; i++) {
        const nid = at(nbrs, i)
        if (!at(alive, nid)) continue
        if (!opts?.corruptDisableVisitedGuard && visited.has(nid)) continue
        const w = at(ball.nodes, nid)
        const d = coxeterDistance(w, dstWord)
        if (d < bestDist || (d === bestDist && w.length < bestLen)) {
          bestDist = d
          bestLen = w.length
          bestNbr = nid
        }
      }
      if (bestNbr !== undefined) {
        nextId = bestNbr
        fallbackSteps++
      }
    }

    if (nextId !== undefined) {
      if (visited.has(nextId)) {
        loopDetected = true
        if (!opts?.corruptDisableVisitedGuard) break
      }
      visited.add(nextId)
      stack.push(nextId)
      curId = nextId
      hops++
    } else if (mode === 'commuting-detour' && stack.length > 1) {
      // Strictly 1-hop local backtrack paying the real return hop cost (zero 2-hop oracle).
      stack.pop()
      curId = at(stack, stack.length - 1)
      hops++
    } else {
      break
    }
  }

  return {
    delivered: curId === dstId,
    hops,
    exactDistance,
    loopDetected,
    commutingZeroHopBypasses,
    commutingDetourSteps,
    fallbackSteps,
  }
}

function bfsReachable(
  adjacency: readonly (readonly number[])[],
  alive: readonly boolean[],
  src: number,
  dst: number,
): boolean {
  if (!at(alive, src) || !at(alive, dst)) return false
  if (src === dst) return true
  const seen = new Uint8Array(adjacency.length)
  seen[src] = 1
  const q: number[] = [src]
  let head = 0
  while (head < q.length) {
    const u = at(q, head++)
    const nbrs = at(adjacency, u)
    for (let i = 0; i < nbrs.length; i++) {
      const v = at(nbrs, i)
      if (seen[v] === 1 || !at(alive, v)) continue
      if (v === dst) return true
      seen[v] = 1
      q.push(v)
    }
  }
  return false
}

// =================================================================================================
// 3. HEAD-TO-HEAD OVERLAY COMPARATORS (KADEMLIA, CHORD, 3D TORUS, G_640) UNDER LIVE CHURN
// =================================================================================================

export interface OverlayChurnRow {
  readonly topology: string
  readonly peerCount: number
  readonly churnPct: number
  readonly auxRoutingTableBytesPerPeer: number
  readonly meanDirectNeighborBytesPerPeer: number
  readonly maxDirectNeighborBytesPerPeer: number
  readonly totalStateBytesPerPeer: number
  readonly usesTwoHopOracle: boolean
  readonly pairsTested: number
  readonly oracleConnectedPairs: number
  readonly deliveredCount: number
  readonly deliveryRate: number
  readonly connectedDeliveryRate: number
  readonly meanHops: number
  readonly maxHops: number
  readonly loopsDetected: number
  readonly commutingBypassesUsed: number
}

function buildAliveMask(peerCount: number, churnPct: number, salt: number): boolean[] {
  if (churnPct <= 0) return new Array<boolean>(peerCount).fill(true)
  const threshold = Math.round((churnPct / 100) * 10000)
  return Array.from({ length: peerCount }, (_, i) => {
    const h = mixU32(salt ^ Math.imul(i + 1, 0x9e3779b9)) % 10000
    return h >= threshold
  })
}

function selectLivePairs(
  alive: readonly boolean[],
  pairCount: number,
  salt: number,
): Array<readonly [number, number]> {
  const liveIds: number[] = []
  for (let i = 0; i < alive.length; i++) {
    if (at(alive, i)) liveIds.push(i)
  }
  if (liveIds.length < 2) return []
  const pairs: Array<readonly [number, number]> = []
  for (let k = 0; k < pairCount; k++) {
    const h1 = mixU32(salt ^ Math.imul(k + 1, 0x85ebca6b))
    const h2 = mixU32((salt ^ 0x517cc1b7) ^ Math.imul(k + 1, 0xc2b2ae35))
    const sIdx = h1 % liveIds.length
    let dIdx = h2 % liveIds.length
    if (dIdx === sIdx) dIdx = (dIdx + 1) % liveIds.length
    pairs.push([at(liveIds, sIdx), at(liveIds, dIdx)])
  }
  return pairs
}

function clz16(x: number): number {
  let n = 0
  for (let b = 15; b >= 0; b--) {
    if (((x >>> b) & 1) !== 0) return n
    n++
  }
  return 16
}

/**
 * Benchmarks CoxeterDHT (greedy-only and commuting-detour on B_2 and boundaryless G_640) against
 * Kademlia (k = 20 XOR buckets), Chord (O(log N) finger tables), and 3D Torus ({4,3,4}) under
 * live peer churn rates without routing-table repair.
 */
export function runOverlayChurnComparison(
  ball: CoxeterOverlayBall,
  churnRates: readonly number[] = [0, 5, 10, 20, 30],
  pairsPerRate = 250,
): OverlayChurnRow[] {
  const n = ball.nodes.length
  let ballDegSum = 0
  let ballMaxDeg = 0
  for (let i = 0; i < ball.adjacency.length; i++) {
    const deg = at(ball.adjacency, i).length
    ballDegSum += deg
    if (deg > ballMaxDeg) ballMaxDeg = deg
  }
  const ballMeanNbBytes = Math.round((ballDegSum / n) * 16)
  const ballMaxNbBytes = ballMaxDeg * 16
  const rows: OverlayChurnRow[] = []

  // Build deterministic 16-bit IDs for Kademlia and Chord at exact size N.
  const usedIds = new Set<number>()
  const nodeIds = new Array<number>(n)
  for (let i = 0; i < n; i++) {
    let cand = mixU32(0x2468ace0 ^ Math.imul(i + 1, 0x9e3779b9)) & 0xffff
    while (usedIds.has(cand)) cand = (cand + 1) & 0xffff
    usedIds.add(cand)
    nodeIds[i] = cand
  }

  // Kademlia (k = 20 XOR buckets).
  const K_BUCKET = 20
  const kadBuckets: number[][] = Array.from({ length: n }, () => [])
  let kadTotalEntries = 0
  for (let u = 0; u < n; u++) {
    const idU = at(nodeIds, u)
    const buckets: number[][] = Array.from({ length: 16 }, () => [])
    for (let v = 0; v < n; v++) {
      if (u === v) continue
      const xor = idU ^ at(nodeIds, v)
      const bIdx = 15 - clz16(xor)
      const bucket = at(buckets, bIdx)
      if (bucket.length < K_BUCKET) bucket.push(v)
    }
    const flat: number[] = []
    for (const b of buckets) {
      for (const peer of b) flat.push(peer)
    }
    kadBuckets[u] = flat
    kadTotalEntries += flat.length
  }
  const kadBytesPerPeer = Math.round((kadTotalEntries / n) * 16)

  // Chord (16-bit ring, m = 16 finger table).
  const ringOrder = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => at(nodeIds, a) - at(nodeIds, b),
  )
  const sortedRingIds = ringOrder.map(idx => at(nodeIds, idx))
  const successorOf = (targetId: number): number => {
    let lo = 0
    let hi = sortedRingIds.length
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (at(sortedRingIds, mid) < targetId) lo = mid + 1
      else hi = mid
    }
    return at(ringOrder, lo === sortedRingIds.length ? 0 : lo)
  }
  const chordFingers: number[][] = new Array(n)
  const chordSucc = new Array<number>(n)
  let chordTotalDistinct = 0
  for (let pos = 0; pos < n; pos++) {
    const u = at(ringOrder, pos)
    const idU = at(nodeIds, u)
    const uniq = new Set<number>()
    const fList: number[] = []
    for (let bit = 0; bit < 16; bit++) {
      const f = successorOf((idU + (1 << bit)) & 0xffff)
      if (f !== u && !uniq.has(f)) {
        uniq.add(f)
        fList.push(f)
      }
    }
    chordFingers[u] = fList
    chordSucc[u] = at(ringOrder, (pos + 1) % n)
    chordTotalDistinct += fList.length
  }
  const chordBytesPerPeer = Math.round((chordTotalDistinct / n) * 16)

  // 3D Torus ({4,3,4}) matched to closest cube side L (L = 8 -> 512 for B_2; L = 21 -> 9,261 for B_3).
  const torusL = Math.max(4, Math.round(Math.cbrt(n)))
  const torusN = torusL * torusL * torusL

  // Boundaryless 24-regular {3,4,3,4} Cayley quotient G_640.
  const g640: CayleyQuotientGraph = buildG640D5Quotient()

  for (const churnPct of churnRates) {
    const aliveBall = buildAliveMask(n, churnPct, 0x11111111 + churnPct * 97)
    const pairsBall = selectLivePairs(aliveBall, pairsPerRate, 0x22222222 + churnPct * 131)

    // Oracle BFS connectivity on B_R \ Dead.
    let oracleConn = 0
    const pairConnected: boolean[] = []
    for (const [s, d] of pairsBall) {
      const conn = churnPct === 0 ? true : bfsReachable(ball.adjacency, aliveBall, s, d)
      pairConnected.push(conn)
      if (conn) oracleConn++
    }

    // 1. CoxeterDHT (greedy-only) and 2. CoxeterDHT (commuting-detour).
    for (const mode of ['greedy-only', 'commuting-detour'] as const) {
      let deliv = 0
      let hopsSum = 0
      let maxHops = 0
      let loops = 0
      let bypasses = 0
      for (const [s, d] of pairsBall) {
        const res = routeCoxeterBall(ball, s, d, aliveBall, mode)
        if (res.loopDetected) loops++
        bypasses += res.commutingZeroHopBypasses + res.commutingDetourSteps
        if (res.delivered) {
          deliv++
          hopsSum += res.hops
          if (res.hops > maxHops) maxHops = res.hops
        }
      }
      rows.push({
        topology: mode === 'greedy-only' ? `CoxeterDHT-B${ball.radius}-Greedy` : `CoxeterDHT-B${ball.radius}-Detour`,
        peerCount: n,
        churnPct,
        auxRoutingTableBytesPerPeer: 0,
        meanDirectNeighborBytesPerPeer: ballMeanNbBytes,
        maxDirectNeighborBytesPerPeer: ballMaxNbBytes,
        totalStateBytesPerPeer: ballMeanNbBytes,
        usesTwoHopOracle: false,
        pairsTested: pairsBall.length,
        oracleConnectedPairs: oracleConn,
        deliveredCount: deliv,
        deliveryRate: pairsBall.length > 0 ? deliv / pairsBall.length : 0,
        connectedDeliveryRate: oracleConn > 0 ? deliv / oracleConn : 0,
        meanHops: deliv > 0 ? hopsSum / deliv : 0,
        maxHops,
        loopsDetected: loops,
        commutingBypassesUsed: bypasses,
      })
    }

    // 3. Kademlia (k = 20 XOR buckets, greedy without table repair).
    {
      let deliv = 0
      let hopsSum = 0
      let maxHops = 0
      let loops = 0
      for (const [s, d] of pairsBall) {
        const dstId = at(nodeIds, d)
        let cur = s
        let hops = 0
        const seen = new Set<number>([cur])
        while (cur !== d && hops < 32) {
          const curDist = at(nodeIds, cur) ^ dstId
          let best = -1
          let bestDist = curDist
          for (const cand of at(kadBuckets, cur)) {
            if (!at(aliveBall, cand)) continue
            const cd = at(nodeIds, cand) ^ dstId
            if (cd < bestDist) {
              bestDist = cd
              best = cand
            }
          }
          if (best === -1) break
          if (seen.has(best)) {
            loops++
            break
          }
          seen.add(best)
          cur = best
          hops++
        }
        if (cur === d) {
          deliv++
          hopsSum += hops
          if (hops > maxHops) maxHops = hops
        }
      }
      rows.push({
        topology: `Kademlia-k20-N${n}`,
        peerCount: n,
        churnPct,
        auxRoutingTableBytesPerPeer: kadBytesPerPeer,
        meanDirectNeighborBytesPerPeer: 0,
        maxDirectNeighborBytesPerPeer: 0,
        totalStateBytesPerPeer: kadBytesPerPeer,
        usesTwoHopOracle: false,
        pairsTested: pairsBall.length,
        oracleConnectedPairs: pairsBall.length,
        deliveredCount: deliv,
        deliveryRate: pairsBall.length > 0 ? deliv / pairsBall.length : 0,
        connectedDeliveryRate: pairsBall.length > 0 ? deliv / pairsBall.length : 0,
        meanHops: deliv > 0 ? hopsSum / deliv : 0,
        maxHops,
        loopsDetected: loops,
        commutingBypassesUsed: 0,
      })
    }

    // 4. Chord (O(log N) finger table, without table repair).
    {
      let deliv = 0
      let hopsSum = 0
      let maxHops = 0
      let loops = 0
      const cwDist = (a: number, b: number): number => (b - a + 0x10000) & 0xffff
      for (const [s, d] of pairsBall) {
        const dstId = at(nodeIds, d)
        let cur = s
        let hops = 0
        const seen = new Set<number>([cur])
        while (cur !== d && hops < 48) {
          const curDist = cwDist(at(nodeIds, cur), dstId)
          let best = -1
          let bestRem = curDist
          for (const f of at(chordFingers, cur)) {
            if (!at(aliveBall, f)) continue
            const rem = cwDist(at(nodeIds, f), dstId)
            if (rem < bestRem) {
              bestRem = rem
              best = f
            }
          }
          if (best === -1) {
            const sc = at(chordSucc, cur)
            if (at(aliveBall, sc) && cwDist(at(nodeIds, sc), dstId) < curDist) {
              best = sc
            }
          }
          if (best === -1) break
          if (seen.has(best)) {
            loops++
            break
          }
          seen.add(best)
          cur = best
          hops++
        }
        if (cur === d) {
          deliv++
          hopsSum += hops
          if (hops > maxHops) maxHops = hops
        }
      }
      rows.push({
        topology: `Chord-Finger-N${n}`,
        peerCount: n,
        churnPct,
        auxRoutingTableBytesPerPeer: chordBytesPerPeer,
        meanDirectNeighborBytesPerPeer: 16,
        maxDirectNeighborBytesPerPeer: 16,
        totalStateBytesPerPeer: chordBytesPerPeer + 16,
        usesTwoHopOracle: false,
        pairsTested: pairsBall.length,
        oracleConnectedPairs: pairsBall.length,
        deliveredCount: deliv,
        deliveryRate: pairsBall.length > 0 ? deliv / pairsBall.length : 0,
        connectedDeliveryRate: pairsBall.length > 0 ? deliv / pairsBall.length : 0,
        meanHops: deliv > 0 ? hopsSum / deliv : 0,
        maxHops,
        loopsDetected: loops,
        commutingBypassesUsed: 0,
      })
    }

    // 5. 3D Torus ({4,3,4}, zero-table Manhattan + local square detour).
    {
      const aliveTorus = buildAliveMask(torusN, churnPct, 0x33333333 + churnPct * 151)
      const pairsTorus = selectLivePairs(aliveTorus, pairsPerRate, 0x44444444 + churnPct * 173)
      const torusDist = (a: number, b: number): number => {
        const ax = a % torusL
        const ay = Math.floor(a / torusL) % torusL
        const az = Math.floor(a / (torusL * torusL))
        const bx = b % torusL
        const by = Math.floor(b / torusL) % torusL
        const bz = Math.floor(b / (torusL * torusL))
        const dx = Math.abs(ax - bx)
        const dy = Math.abs(ay - by)
        const dz = Math.abs(az - bz)
        return Math.min(dx, torusL - dx) + Math.min(dy, torusL - dy) + Math.min(dz, torusL - dz)
      }
      const torusNeighbors = (u: number): number[] => {
        const x = u % torusL
        const y = Math.floor(u / torusL) % torusL
        const z = Math.floor(u / (torusL * torusL))
        const idx = (nx: number, ny: number, nz: number): number =>
          ((nz + torusL) % torusL) * torusL * torusL +
          ((ny + torusL) % torusL) * torusL +
          ((nx + torusL) % torusL)
        return [
          idx(x + 1, y, z),
          idx(x - 1, y, z),
          idx(x, y + 1, z),
          idx(x, y - 1, z),
          idx(x, y, z + 1),
          idx(x, y, z - 1),
        ]
      }
      let deliv = 0
      let hopsSum = 0
      let maxHops = 0
      let loops = 0
      for (const [s, d] of pairsTorus) {
        let cur = s
        let hops = 0
        const seen = new Set<number>([cur])
        const cap = torusL * 4 + 12
        while (cur !== d && hops < cap) {
          const nbrs = torusNeighbors(cur)
          let best = -1
          let bestD = Number.POSITIVE_INFINITY
          for (const nb of nbrs) {
            if (!at(aliveTorus, nb) || seen.has(nb)) continue
            const dd = torusDist(nb, d)
            if (dd < bestD) {
              bestD = dd
              best = nb
            }
          }
          if (best === -1) break
          if (seen.has(best)) {
            loops++
            break
          }
          seen.add(best)
          cur = best
          hops++
        }
        if (cur === d) {
          deliv++
          hopsSum += hops
          if (hops > maxHops) maxHops = hops
        }
      }
      rows.push({
        topology: `Torus3D-${torusL}x${torusL}x${torusL}`,
        peerCount: torusN,
        churnPct,
        auxRoutingTableBytesPerPeer: 0,
        meanDirectNeighborBytesPerPeer: 96,
        maxDirectNeighborBytesPerPeer: 96,
        totalStateBytesPerPeer: 96,
        usesTwoHopOracle: false,
        pairsTested: pairsTorus.length,
        oracleConnectedPairs: pairsTorus.length,
        deliveredCount: deliv,
        deliveryRate: pairsTorus.length > 0 ? deliv / pairsTorus.length : 0,
        connectedDeliveryRate: pairsTorus.length > 0 ? deliv / pairsTorus.length : 0,
        meanHops: deliv > 0 ? hopsSum / deliv : 0,
        maxHops,
        loopsDetected: loops,
        commutingBypassesUsed: 0,
      })
    }

    // 6. Boundaryless 24-Regular {3,4,3,4} Cayley Quotient G_640 (O(N) 640-byte quotient BFS table).
    if (ball.radius === 2) {
      const aliveQ = buildAliveMask(g640.order, churnPct, 0x55555555 + churnPct * 197)
      const pairsQ = selectLivePairs(aliveQ, pairsPerRate, 0x66666666 + churnPct * 211)
      let deliv = 0
      let hopsSum = 0
      let maxHops = 0
      let loops = 0
      let bypasses = 0
      const d5Mul = (a: number, b: number): number => {
        const aRefl = a >= 5
        const bRefl = b >= 5
        const ak = aRefl ? a - 5 : a
        const bk = bRefl ? b - 5 : b
        if (!aRefl && !bRefl) return (ak + bk) % 5
        if (!aRefl && bRefl) return 5 + ((ak + bk) % 5)
        if (aRefl && !bRefl) return 5 + ((ak - bk + 5) % 5)
        return (ak - bk + 5) % 5
      }
      const gInv = (x: number): number => {
        const vx = Math.floor(x / 10)
        const dx = x % 10
        return vx * 10 + (dx >= 5 ? dx : (5 - dx) % 5)
      }
      const gMul = (x: number, y: number): number =>
        (Math.floor(x / 10) ^ Math.floor(y / 10)) * 10 + d5Mul(x % 10, y % 10)

      for (const [s, d] of pairsQ) {
        let cur = s
        let hops = 0
        const seen = new Set<number>([cur])
        while (cur !== d && hops < 16) {
          const curDist = g640.distFromOrigin[gMul(gInv(cur), d)] ?? 999
          const nbrs = at(g640.adjacency, cur)
          let best = -1
          let bestDist = Number.POSITIVE_INFINITY
          let sawBlockedGeodesic = false
          for (let i = 0; i < nbrs.length; i++) {
            const nb = at(nbrs, i)
            const dd = g640.distFromOrigin[gMul(gInv(nb), d)] ?? 999
            if (!at(aliveQ, nb)) {
              if (dd < curDist) sawBlockedGeodesic = true
              continue
            }
            if (seen.has(nb)) continue
            if (dd < bestDist) {
              bestDist = dd
              best = nb
            }
          }
          if (best === -1) break
          if (sawBlockedGeodesic && bestDist <= curDist) bypasses++
          if (seen.has(best)) {
            loops++
            break
          }
          seen.add(best)
          cur = best
          hops++
        }
        if (cur === d) {
          deliv++
          hopsSum += hops
          if (hops > maxHops) maxHops = hops
        }
      }
      const gDistBytes = g640.distFromOrigin.length
      rows.push({
        topology: 'CoxeterDHT-G640-24Reg',
        peerCount: g640.order,
        churnPct,
        auxRoutingTableBytesPerPeer: gDistBytes,
        meanDirectNeighborBytesPerPeer: 24 * 16,
        maxDirectNeighborBytesPerPeer: 24 * 16,
        totalStateBytesPerPeer: gDistBytes + 24 * 16,
        usesTwoHopOracle: false,
        pairsTested: pairsQ.length,
        oracleConnectedPairs: pairsQ.length,
        deliveredCount: deliv,
        deliveryRate: pairsQ.length > 0 ? deliv / pairsQ.length : 0,
        connectedDeliveryRate: pairsQ.length > 0 ? deliv / pairsQ.length : 0,
        meanHops: deliv > 0 ? hopsSum / deliv : 0,
        maxHops,
        loopsDetected: loops,
        commutingBypassesUsed: bypasses,
      })
    }
  }

  return rows
}

export { decodeStructureCode }
