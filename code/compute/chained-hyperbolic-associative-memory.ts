// =================================================================================================
// Multi-Dock Chained Hyperbolic Associative Memory & Pure-Integer Discrete Tropical Attractors
// on the {3,4,3,4} Right-Angled Hyperbolic Honeycomb
//
// Zero external dependencies, 100% deterministic (zero Math.random), strict TypeScript clean.
// Implements:
//   1. Variable-width multi-dock chained 24-trit ternary records over three disjoint 8-trit
//      16-cell banks: Bank 0 (obj_lo, 8 trits) + Bank 1 (obj_hi, 8 trits) = 16-trit object IDs
//      (3^16 = 43,046,721 distinct objects, closing the 3^8 = 6,561 B_4 cap), Bank 2 (attr/val or
//      role/next_facet/head_class), 1-hop Cartier-Foata facet-linked continuation chains, and
//      sparse Cartier-Foata B_5 addressing (|B_5| = 2,962,393 address space, 5-hop radius).
//   2. 100% pure-integer (BigInt) discrete tropical O^+(4,1; Z) hyperbolic dense associative
//      memory (exact 2 B(p,p) = -2 vs 2 B(p,q) <= -6 Voronoi margin, exact Pythagorean-hyperbolic
//      integer boost cues, monotone exact-integer Lyapunov descent, zero floating-point softmax),
//      plus 3-register Bennett reversible chained CAM and unitary zero-attractor negative control.
//   3. Hetero-associative temporal sequence recall along non-backtracking {3,4,3,4} Coxeter
//      trajectories with per-step noisy integer cues and 2-step context-window branch
//      disambiguation contrasted against the order-1 shared-node 50% ceiling.
//   4. Static WGSL validator and exact 2D-dispatched (@workgroup_size(64, 1, 1)) WGSL-semantics
//      SITDAC .cmp. + global-OR and pure-integer tropical-min parity simulators.
// =================================================================================================

import {
  ADJ24,
  CMP_OP,
  type CmpOpCode,
  type CoxeterBall3434,
  D4_ROOTS,
  DeterministicMixer,
  TERNARY_SLOTS,
  buildCoxeterBall3434,
  cmpEval,
  countFlatD4EuclideanBall,
  createZeroWord24,
  decodeTernaryField,
  encodeTernaryField,
  reduceCartierFoata,
  runUnitaryZeroAttractorControl,
} from './potter-associative-mesh'

export {
  ADJ24,
  CMP_OP,
  type CmpOpCode,
  type CoxeterBall3434,
  D4_ROOTS,
  DeterministicMixer,
  TERNARY_SLOTS,
  buildCoxeterBall3434,
  cmpEval,
  countFlatD4EuclideanBall,
  reduceCartierFoata,
  runUnitaryZeroAttractorControl,
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export const BANK_TRITS = 8
export const BANK_RADIX = 3 ** 8 // 6,561
export const OBJECT_ID_TRITS = 16
export const OBJECT_ID_CAPACITY = 3 ** 16 // 43,046,721
export const DOCK_STATE_CAPACITY = 3 ** 24 // 282,429,536,481

export const ROLE_HEAD_TERMINAL = 1
export const ROLE_HEAD_CHAINED = 2
export const ROLE_CONT_INTERIOR = 3
export const ROLE_CONT_TAIL = 4
export const ROLE_ATTR_RECORD = 5
export const FACET_END_OF_CHAIN = 24

// =================================================================================================
// 1. EXACT {3,4,3,4} SHELLS THROUGH B_5 & EXACT FLAT GRID HOP-DIAMETER CONTROLS
// =================================================================================================

/** Exact Cartier-Foata ball shell counts |∂B_r| from the certified M_24 transfer matrix. */
export function exactBallShells3434(maxR: number): number[] {
  const a0 = new Array<number>(maxR + 1).fill(0)
  const a1 = new Array<number>(maxR + 1).fill(0)
  const a2 = new Array<number>(maxR + 1).fill(0)
  const a3 = new Array<number>(maxR + 1).fill(0)
  a0[0] = 1
  for (let r = 1; r <= maxR; r++) {
    a1[r] = at(a0, r - 1) + 15 * at(a1, r - 1) + 44 * at(a2, r - 1) + 36 * at(a3, r - 1)
    if (r >= 2) {
      a2[r] = at(a0, r - 2) + 19 * at(a1, r - 2) + 63 * at(a2, r - 2) + 54 * at(a3, r - 2)
    }
    if (r >= 3) {
      a3[r] = at(a0, r - 3) + 21 * at(a1, r - 3) + 75 * at(a2, r - 3) + 68 * at(a3, r - 3)
    }
  }
  const shells: number[] = []
  for (let r = 0; r <= maxR; r++) {
    shells.push(at(a0, r) + 24 * at(a1, r) + 96 * at(a2, r) + 96 * at(a3, r))
  }
  return shells
}

export function flat2dNewsHops(targetN: number): number {
  let count = 0
  let r = 0
  let maxR = 0
  while (count < targetN) {
    count += r === 0 ? 1 : 4 * r
    maxR = r
    r++
  }
  return maxR
}

export function flat3dCubicHops(targetN: number): number {
  let count = 0
  let r = 0
  let maxR = 0
  while (count < targetN) {
    count += r === 0 ? 1 : 4 * r * r + 2
    maxR = r
    r++
  }
  return maxR
}

/** Exact flat 4D D_4 Cayley-graph hop-ball volume: |B_{D_4}(r)| = (2 r^2 + 2 r + 1)^2. */
export function flat4dD4HopBallVolume(r: number): number {
  const s = 2 * r * r + 2 * r + 1
  return s * s
}

export function flat4dD4Hops(targetN: number): number {
  let r = 0
  while (flat4dD4HopBallVolume(r) < targetN) {
    r++
  }
  return r
}

export function packCfKeyBigInt(word: readonly number[]): bigint {
  let k = BigInt(word.length) << 40n
  for (let i = 0; i < word.length; i++) {
    k |= BigInt(at(word, i) & 0x1f) << BigInt(5 * i)
  }
  return k
}

// =================================================================================================
// 2. VARIABLE-WIDTH MULTI-DOCK CHAINED TERNARY RECORDS (3 x 8-TRIT 16-CELL BANKS)
// =================================================================================================

export interface DecodedAttrRecord {
  readonly objId: number
  readonly objLo: number
  readonly objHi: number
  readonly attr: number
  readonly value: number
}

export interface DecodedChainHead {
  readonly objId: number
  readonly role: number
  readonly nextFacet: number
  readonly headClass: number
}

export interface DecodedChainCont {
  readonly attrFull: number
  readonly valueFull: number
  readonly role: number
  readonly nextFacet: number
  readonly prevFacet: number
}

export function encodeObjIdBanks(objId: number): readonly [number, number] {
  if (!Number.isInteger(objId) || objId < 0 || objId >= OBJECT_ID_CAPACITY) {
    throw new Error(`objId ${objId} out of 16-trit range [0, ${OBJECT_ID_CAPACITY})`)
  }
  const lo = objId % BANK_RADIX
  const hi = Math.floor(objId / BANK_RADIX)
  return [lo, hi]
}

export function decodeObjIdBanks(objLo: number, objHi: number): number {
  return objLo + BANK_RADIX * objHi
}

export function encodeChainedAttrWord(
  word: Int8Array,
  objId: number,
  attr: number,
  value: number,
  opts?: { readonly corruptTruncateObjIdTo8Trits?: boolean },
): void {
  if (!Number.isInteger(attr) || attr < 0 || attr >= 9) {
    throw new Error(`attr ${attr} out of 2-trit range [0, 9)`)
  }
  if (!Number.isInteger(value) || value < 0 || value >= 729) {
    throw new Error(`value ${value} out of 6-trit range [0, 729)`)
  }
  const [lo, hiRaw] = encodeObjIdBanks(objId)
  const hi = opts?.corruptTruncateObjIdTo8Trits === true ? 0 : hiRaw
  encodeTernaryField(word, 0, BANK_TRITS, lo)
  encodeTernaryField(word, 8, BANK_TRITS, hi)
  encodeTernaryField(word, 16, BANK_TRITS, attr + 9 * value)
}

export function decodeChainedAttrWord(word: Int8Array): DecodedAttrRecord {
  const objLo = decodeTernaryField(word, 0, BANK_TRITS)
  const objHi = decodeTernaryField(word, 8, BANK_TRITS)
  const bank2 = decodeTernaryField(word, 16, BANK_TRITS)
  return {
    objId: decodeObjIdBanks(objLo, objHi),
    objLo,
    objHi,
    attr: bank2 % 9,
    value: Math.floor(bank2 / 9),
  }
}

export function encodeFacetChainHead(
  word: Int8Array,
  objId: number,
  nextFacet: number,
  headClass: number,
): void {
  if (nextFacet < 0 || nextFacet > FACET_END_OF_CHAIN) {
    throw new Error(`nextFacet ${nextFacet} out of range [0, 24]`)
  }
  if (headClass < 0 || headClass >= 27) {
    throw new Error(`headClass ${headClass} out of range [0, 27)`)
  }
  const [lo, hi] = encodeObjIdBanks(objId)
  const role = nextFacet === FACET_END_OF_CHAIN ? ROLE_HEAD_TERMINAL : ROLE_HEAD_CHAINED
  encodeTernaryField(word, 0, BANK_TRITS, lo)
  encodeTernaryField(word, 8, BANK_TRITS, hi)
  encodeTernaryField(word, 16, BANK_TRITS, role + 9 * nextFacet + 243 * headClass)
}

export function decodeFacetChainHead(word: Int8Array): DecodedChainHead {
  const objLo = decodeTernaryField(word, 0, BANK_TRITS)
  const objHi = decodeTernaryField(word, 8, BANK_TRITS)
  const bank2 = decodeTernaryField(word, 16, BANK_TRITS)
  return {
    objId: decodeObjIdBanks(objLo, objHi),
    role: bank2 % 9,
    nextFacet: Math.floor(bank2 / 9) % 27,
    headClass: Math.floor(bank2 / 243),
  }
}

export function encodeFacetChainCont(
  word: Int8Array,
  attrFull: number,
  valueFull: number,
  prevFacet: number,
  nextFacet: number,
): void {
  if (attrFull < 0 || attrFull >= BANK_RADIX || valueFull < 0 || valueFull >= BANK_RADIX) {
    throw new Error(`Continuation bank field out of 8-trit range`)
  }
  if (prevFacet < 0 || prevFacet >= 24 || nextFacet < 0 || nextFacet > FACET_END_OF_CHAIN) {
    throw new Error(`Continuation facet tag out of range`)
  }
  const role = nextFacet === FACET_END_OF_CHAIN ? ROLE_CONT_TAIL : ROLE_CONT_INTERIOR
  encodeTernaryField(word, 0, BANK_TRITS, attrFull)
  encodeTernaryField(word, 8, BANK_TRITS, valueFull)
  encodeTernaryField(word, 16, BANK_TRITS, role + 9 * nextFacet + 243 * prevFacet)
}

export function decodeFacetChainCont(word: Int8Array): DecodedChainCont {
  const attrFull = decodeTernaryField(word, 0, BANK_TRITS)
  const valueFull = decodeTernaryField(word, 8, BANK_TRITS)
  const bank2 = decodeTernaryField(word, 16, BANK_TRITS)
  return {
    attrFull,
    valueFull,
    role: bank2 % 9,
    nextFacet: Math.floor(bank2 / 9) % 27,
    prevFacet: Math.floor(bank2 / 243),
  }
}

export interface ChainedClause {
  readonly objLoOp: CmpOpCode
  readonly objLoVal: number
  readonly objHiOp: CmpOpCode
  readonly objHiVal: number
  readonly attrOp: CmpOpCode
  readonly attrVal: number
  readonly valOp: CmpOpCode
  readonly valVal: number
}

export function makeChainedClause(
  matchObj: boolean,
  objId: number,
  attrOp: CmpOpCode,
  attrVal: number,
  valOp: CmpOpCode,
  valVal: number,
): ChainedClause {
  const [lo, hi] = encodeObjIdBanks(objId)
  return {
    objLoOp: matchObj ? CMP_OP.EQ : CMP_OP.DC,
    objLoVal: lo,
    objHiOp: matchObj ? CMP_OP.EQ : CMP_OP.DC,
    objHiVal: hi,
    attrOp,
    attrVal,
    valOp,
    valVal,
  }
}

export interface ChainedJoinReport {
  readonly nDocks: number
  readonly occupiedDocks: number
  readonly vacantDocks: number
  readonly occupancyFraction: number
  readonly nObjects: number
  readonly maxObjId: number
  readonly idCollisions: number
  readonly joinedMatches: number
  readonly referenceMatches: number
  readonly exactJoinMatch: boolean
  readonly responderUnwindExact: boolean
  readonly bnrFailBranchActions: number
  readonly waveCount: number
}

export interface FacetChainLiveReport {
  readonly chainsBuilt: number
  readonly forwardHopsExact: number
  readonly reverseHopsExact: number
  readonly wideRoundtripExact: number
  readonly collisions: number
}

export interface SparseB5SampleReport {
  readonly b5ShellCount: number
  readonly b5TotalAddressSpace: number
  readonly sampledCount: number
  readonly allDepth5Canonical: boolean
  readonly allOnHyperboloid: boolean
  readonly allEvenOddParity: boolean
  readonly keyCollisions: number
  readonly centerCollisions: number
}

export interface BennettChainedCamReport {
  readonly nDocks: number
  readonly targetObjId: number
  readonly matchedDocks: number
  readonly uncomputeResidualTags: number
  readonly ancillaBitsErased: number
  readonly wordsPreservedExact: boolean
  readonly bijectiveInverseExact: boolean
}

export class ChainedHyperbolicAssociativeMesh {
  readonly ball: CoxeterBall3434
  readonly words: Int8Array[]
  readonly busy: Uint8Array
  readonly scope: Uint8Array
  private readonly bank0: Uint32Array
  private readonly bank1: Uint32Array
  private readonly bank2: Uint32Array

  constructor(radius: 1 | 2 | 3) {
    this.ball = buildCoxeterBall3434(radius)
    const n = this.ball.nDocks
    this.words = Array.from({ length: n }, () => createZeroWord24())
    this.busy = new Uint8Array(n)
    this.scope = new Uint8Array(n).fill(1)
    this.bank0 = new Uint32Array(n)
    this.bank1 = new Uint32Array(n)
    this.bank2 = new Uint32Array(n)
  }

  get nDocks(): number {
    return this.ball.nDocks
  }

  writeAttrRecord(
    dockId: number,
    objId: number,
    attr: number,
    value: number,
    opts?: { readonly corruptTruncateObjIdTo8Trits?: boolean },
  ): void {
    const w = at(this.words, dockId, 'dockId')
    encodeChainedAttrWord(w, objId, attr, value, opts)
    const dec = decodeChainedAttrWord(w)
    this.bank0[dockId] = dec.objLo
    this.bank1[dockId] = dec.objHi
    this.bank2[dockId] = dec.attr + 9 * dec.value
    this.busy[dockId] = 1
  }

  readAttrRecord(dockId: number): DecodedAttrRecord {
    return decodeChainedAttrWord(at(this.words, dockId, 'dockId'))
  }

  evalChainedWave(clause: ChainedClause): number[] {
    const out: number[] = []
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 0 || this.scope[d] === 0) continue
      const b0 = this.bank0[d]!
      const b1 = this.bank1[d]!
      const b2 = this.bank2[d]!
      const attr = b2 % 9
      const val = Math.floor(b2 / 9)
      if (
        cmpEval(clause.objLoOp, b0, clause.objLoVal) &&
        cmpEval(clause.objHiOp, b1, clause.objHiVal) &&
        cmpEval(clause.attrOp, attr, clause.attrVal) &&
        cmpEval(clause.valOp, val, clause.valVal)
      ) {
        out.push(d)
      }
    }
    return out
  }

  runFullOccupancyChainedJoin(opts?: {
    readonly baseObjId?: number
    readonly seed?: bigint
    readonly corruptTruncateObjIdTo8Trits?: boolean
  }): ChainedJoinReport {
    const baseId = opts?.baseObjId ?? 100_000
    const rng = new DeterministicMixer(opts?.seed ?? 0x4348_4149_4e54_5301n)
    const threeObjCount = Math.floor(this.nDocks / 3)
    const rem = this.nDocks % 3
    const refSet = new Set<number>()
    const seenDecodedIds = new Set<number>()
    let idCollisions = 0
    let maxObjId = 0

    for (let obj = 0; obj < threeObjCount; obj++) {
      const objId = baseId + obj
      const cls = obj === 0 || obj === threeObjCount - 1 || rng.nextInt(40) === 0 ? 2 : 3 + rng.nextInt(5)
      const score = obj === 0 || obj === threeObjCount - 1 ? 88 : 1 + rng.nextInt(100)
      const energy = obj === 0 || obj === threeObjCount - 1 ? 22 : 1 + rng.nextInt(100)

      this.writeAttrRecord(obj, objId, 1, cls, opts)
      this.writeAttrRecord(threeObjCount + obj, objId, 2, score, opts)
      this.writeAttrRecord(2 * threeObjCount + obj, objId, 3, energy, opts)

      const decId = this.readAttrRecord(obj).objId
      if (seenDecodedIds.has(decId)) idCollisions++
      seenDecodedIds.add(decId)
      if (decId > maxObjId) maxObjId = decId

      if (cls === 2 && score >= 70 && energy <= 35) {
        refSet.add(objId)
      }
    }

    for (let r = 0; r < rem; r++) {
      const d = 3 * threeObjCount + r
      const objId = baseId + threeObjCount + r
      this.writeAttrRecord(d, objId, 0, ROLE_HEAD_TERMINAL, opts)
      const decId = this.readAttrRecord(d).objId
      if (seenDecodedIds.has(decId)) idCollisions++
      seenDecodedIds.add(decId)
      if (decId > maxObjId) maxObjId = decId
    }

    let occupiedDocks = 0
    for (let d = 0; d < this.nDocks; d++) {
      if (this.busy[d] === 1) occupiedDocks++
    }

    let waveCount = 0
    const outerResp = this.evalChainedWave(makeChainedClause(false, 0, CMP_OP.EQ, 1, CMP_OP.EQ, 2))
    waveCount++
    const joined = new Set<number>()
    let unwindOk = outerResp.length > 0
    const survivingOuter: number[] = []

    for (const candDock of outerResp) {
      const xId = this.readAttrRecord(candDock).objId
      const midResp = this.evalChainedWave(makeChainedClause(true, xId, CMP_OP.EQ, 2, CMP_OP.GE, 70))
      waveCount++
      if (midResp.length === 0) continue
      const innerResp = this.evalChainedWave(makeChainedClause(true, xId, CMP_OP.EQ, 3, CMP_OP.LE, 35))
      waveCount++
      if (innerResp.length > 0) {
        if (innerResp.length !== 1 || this.readAttrRecord(at(innerResp, 0)).objId !== xId) {
          unwindOk = false
        }
        if (midResp.length !== 1 || this.readAttrRecord(at(midResp, 0)).objId !== xId) {
          unwindOk = false
        }
        joined.add(xId)
        survivingOuter.push(candDock)
      }
    }
    if (survivingOuter.length !== joined.size) unwindOk = false

    const failResp = this.evalChainedWave(makeChainedClause(false, 0, CMP_OP.EQ, 2, CMP_OP.GE, 700))
    const exactJoinMatch = joined.size === refSet.size && [...joined].every((id) => refSet.has(id))

    return {
      nDocks: this.nDocks,
      occupiedDocks,
      vacantDocks: this.nDocks - occupiedDocks,
      occupancyFraction: occupiedDocks / this.nDocks,
      nObjects: seenDecodedIds.size,
      maxObjId,
      idCollisions,
      joinedMatches: joined.size,
      referenceMatches: refSet.size,
      exactJoinMatch,
      responderUnwindExact: unwindOk,
      bnrFailBranchActions: failResp.length,
      waveCount,
    }
  }

  /** Build genuine 1-hop Cartier-Foata facet-linked chains from depth R-1 to outer shell R. */
  runFacetLinkedChains(opts?: { readonly corruptWrongReverseFacet?: boolean }): FacetChainLiveReport {
    const parentDepth = this.ball.radius - 1
    const childDepth = this.ball.radius
    const usedLeaf = new Set<number>()
    const pairs: Array<{
      readonly u: number
      readonly v: number
      readonly objId: number
      readonly attrFull: number
      readonly valFull: number
    }> = []

    const localWords = Array.from({ length: this.nDocks }, () => createZeroWord24())
    const rng = new DeterministicMixer(0x4641_4345_5454_5301n)
    const keyMap = new Map<bigint, number>()
    for (let d = 0; d < this.nDocks; d++) {
      keyMap.set(packCfKeyBigInt(at(this.ball.words, d)), d)
    }

    for (let u = 0; u < this.nDocks; u++) {
      if (at(this.ball.depths, u) !== parentDepth) continue
      const wu = at(this.ball.words, u)
      for (let g = 0; g < 24; g++) {
        const nw = reduceCartierFoata([...wu, g])
        if (nw.length !== childDepth) continue
        const v = keyMap.get(packCfKeyBigInt(nw))
        if (v !== undefined && !usedLeaf.has(v)) {
          usedLeaf.add(v)
          const objId = 2_000_000 + pairs.length
          const attrFull = rng.nextInt(BANK_RADIX)
          const valFull = rng.nextInt(BANK_RADIX)
          const storedPrev = opts?.corruptWrongReverseFacet === true ? (g + 1) % 24 : g
          encodeFacetChainHead(at(localWords, u), objId, g, pairs.length % 27)
          encodeFacetChainCont(at(localWords, v), attrFull, valFull, storedPrev, FACET_END_OF_CHAIN)
          pairs.push({ u, v, objId, attrFull, valFull })
          break
        }
      }
    }

    let forwardHopsExact = 0
    let reverseHopsExact = 0
    let wideRoundtripExact = 0
    let collisions = 0
    const seen = new Set<number>()

    for (const p of pairs) {
      const head = decodeFacetChainHead(at(localWords, p.u))
      if (seen.has(head.objId)) collisions++
      seen.add(head.objId)
      if (head.role !== ROLE_HEAD_CHAINED || head.objId !== p.objId) continue

      const nwFwd = reduceCartierFoata([...at(this.ball.words, p.u), head.nextFacet])
      const vGot = keyMap.get(packCfKeyBigInt(nwFwd))
      if (vGot === p.v) {
        forwardHopsExact++
        const cont = decodeFacetChainCont(at(localWords, vGot))
        if (
          cont.role === ROLE_CONT_TAIL &&
          cont.nextFacet === FACET_END_OF_CHAIN &&
          cont.attrFull === p.attrFull &&
          cont.valueFull === p.valFull
        ) {
          wideRoundtripExact++
        }
        const nwRev = reduceCartierFoata([...at(this.ball.words, vGot), cont.prevFacet])
        const uBack = keyMap.get(packCfKeyBigInt(nwRev))
        if (uBack === p.u) {
          reverseHopsExact++
        }
      }
    }

    return {
      chainsBuilt: pairs.length,
      forwardHopsExact,
      reverseHopsExact,
      wideRoundtripExact,
      collisions,
    }
  }

  /** Genuine 3-register Bennett compute-copy-uncompute reversible chained CAM cycle + explicit inverse. */
  runBennettChainedCamCycle(
    targetObjId: number,
    opts?: { readonly skipUncompute?: boolean },
  ): BennettChainedCamReport {
    const skipUncompute = opts?.skipUncompute === true
    const [tLo, tHi] = encodeObjIdBanks(targetObjId)
    const snapshot = this.words.map((w) => w.slice())
    const ancilla = new Uint8Array(this.nDocks)
    const output = new Uint8Array(this.nDocks)

    const gCompute = (anc: Uint8Array): void => {
      for (let d = 0; d < this.nDocks; d++) {
        if (this.busy[d] === 1 && this.bank0[d] === tLo && this.bank1[d] === tHi) {
          anc[d] = (anc[d] ?? 0) ^ 1
        }
      }
    }
    const gCopy = (anc: Uint8Array, out: Uint8Array): void => {
      for (let d = 0; d < this.nDocks; d++) {
        out[d] = (out[d] ?? 0) ^ (anc[d] ?? 0)
      }
    }

    gCompute(ancilla)
    gCopy(ancilla, output)
    if (!skipUncompute) gCompute(ancilla)

    let matchedDocks = 0
    let uncomputeResidualTags = 0
    for (let d = 0; d < this.nDocks; d++) {
      if (output[d] === 1) matchedDocks++
      if (ancilla[d] !== 0) uncomputeResidualTags++
    }

    let wordsPreservedExact = true
    for (let d = 0; d < this.nDocks; d++) {
      const nowW = at(this.words, d)
      const oldW = at(snapshot, d)
      for (let s = 0; s < TERNARY_SLOTS; s++) {
        if (nowW[s] !== oldW[s]) {
          wordsPreservedExact = false
          break
        }
      }
      if (!wordsPreservedExact) break
    }

    const invAnc = ancilla.slice()
    const invOut = output.slice()
    gCompute(invAnc)
    gCopy(invAnc, invOut)
    gCompute(invAnc)

    let bijectiveInverseExact = wordsPreservedExact
    for (let d = 0; d < this.nDocks; d++) {
      if (invAnc[d] !== 0 || invOut[d] !== 0) {
        bijectiveInverseExact = false
        break
      }
    }

    return {
      nDocks: this.nDocks,
      targetObjId,
      matchedDocks,
      uncomputeResidualTags,
      ancillaBitsErased: uncomputeResidualTags,
      wordsPreservedExact,
      bijectiveInverseExact,
    }
  }
}

// =================================================================================================
// 3. 100% PURE-INTEGER (BIGINT) DISCRETE TROPICAL O^+(4,1; Z) HYPERBOLIC ASSOCIATIVE MEMORY
// =================================================================================================

export type Vec5BigInt = readonly [bigint, bigint, bigint, bigint, bigint]

export function minkDotBigInt(u: Vec5BigInt, v: Vec5BigInt): bigint {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3] - u[4] * v[4]
}

export function twiceBBigInt(u: Vec5BigInt, v: Vec5BigInt): bigint {
  return 2n * minkDotBigInt(u, v)
}

export function reflectMinkBigInt(x: Vec5BigInt, rootIdx: number): Vec5BigInt {
  const r = at(D4_ROOTS, rootIdx, 'rootIdx')
  const n0 = BigInt(r[0])
  const n1 = BigInt(r[1])
  const n2 = BigInt(r[2])
  const n3 = BigInt(r[3])
  const twoB = 2n * (n0 * x[0] + n1 * x[1] + n2 * x[2] + n3 * x[3] - x[4])
  return [x[0] - twoB * n0, x[1] - twoB * n1, x[2] - twoB * n2, x[3] - twoB * n3, x[4] - twoB]
}

export function applyWordBigInt(word: readonly number[], v: Vec5BigInt): Vec5BigInt {
  let cur = v
  for (let i = word.length - 1; i >= 0; i--) {
    cur = reflectMinkBigInt(cur, at(word, i))
  }
  return cur
}

export function wordToCenterBigInt(word: readonly number[]): Vec5BigInt {
  return applyWordBigInt(word, [0n, 0n, 0n, 0n, 1n])
}

export function isEvenSpaceOddTimeBigInt(c: Vec5BigInt): boolean {
  return (
    c[0] % 2n === 0n &&
    c[1] % 2n === 0n &&
    c[2] % 2n === 0n &&
    c[3] % 2n === 0n &&
    c[4] >= 1n &&
    (c[4] & 1n) === 1n &&
    minkDotBigInt(c, c) === -1n
  )
}

/**
 * Pure-integer Pythagorean-hyperbolic exact boost on H^4 (zero floats):
 *   q = (s^2 + normT * k^2) * p + (2 * s * k) * t,  M = s^2 - normT * k^2 > 0
 * satisfies exact integer identity B(q, q) = -M^2.
 */
export function integerHyperbolicBoost(
  p: Vec5BigInt,
  t: Vec5BigInt,
  normT: bigint,
  s: bigint,
  k: bigint,
): { readonly q: Vec5BigInt; readonly scaleM: bigint } {
  const a = s * s + normT * k * k
  const b = 2n * s * k
  const scaleM = s * s - normT * k * k
  const q: Vec5BigInt = [
    a * p[0] + b * t[0],
    a * p[1] + b * t[1],
    a * p[2] + b * t[2],
    a * p[3] + b * t[3],
    a * p[4] + b * t[4],
  ]
  return { q, scaleM }
}

export interface TropicalRecallResult {
  readonly energy: bigint
  readonly bestIdx: number
  readonly margin: bigint
  readonly qNext: Vec5BigInt
  readonly energyAfter: bigint
}

export function tropicalRecallBigInt(
  q: Vec5BigInt,
  patterns: readonly Vec5BigInt[],
  scaleM = 1n,
  opts?: { readonly corruptFlipEnergySign?: boolean },
): TropicalRecallResult {
  if (patterns.length === 0) throw new Error('patterns must be nonempty')
  const signMul = opts?.corruptFlipEnergySign === true ? 2n : -2n
  let bestE = signMul * minkDotBigInt(q, at(patterns, 0))
  let secondE: bigint | null = null
  let bestIdx = 0

  for (let i = 1; i < patterns.length; i++) {
    const e = signMul * minkDotBigInt(q, at(patterns, i))
    if (e < bestE) {
      secondE = bestE
      bestE = e
      bestIdx = i
    } else if (secondE === null || e < secondE) {
      secondE = e
    }
  }
  const margin = secondE === null ? 0n : secondE - bestE
  const pBest = at(patterns, bestIdx)
  const qNext: Vec5BigInt = [
    scaleM * pBest[0],
    scaleM * pBest[1],
    scaleM * pBest[2],
    scaleM * pBest[3],
    scaleM * pBest[4],
  ]
  const energyAfter = signMul * minkDotBigInt(qNext, pBest)
  return { energy: bestE, bestIdx, margin, qNext, energyAfter }
}

export interface VoronoiAuditReport {
  readonly nPatterns: number
  readonly pairsChecked: number
  readonly minDiagTwiceB: bigint
  readonly maxDiagTwiceB: bigint
  readonly maxOffdiagTwiceB: bigint
  readonly minVoronoiMargin: bigint
  readonly allEvenOddParity: boolean
}

export function auditVoronoiSeparationBigInt(centers: readonly Vec5BigInt[]): VoronoiAuditReport {
  let minDiag = twiceBBigInt(at(centers, 0), at(centers, 0))
  let maxDiag = minDiag
  let maxOff = -1000000000n
  let pairsChecked = 0
  let allEvenOddParity = true

  for (let i = 0; i < centers.length; i++) {
    const ci = at(centers, i)
    if (!isEvenSpaceOddTimeBigInt(ci)) allEvenOddParity = false
    const dii = twiceBBigInt(ci, ci)
    if (dii < minDiag) minDiag = dii
    if (dii > maxDiag) maxDiag = dii
    for (let j = i + 1; j < centers.length; j++) {
      const dij = twiceBBigInt(ci, at(centers, j))
      if (dij > maxOff) maxOff = dij
      pairsChecked++
    }
  }
  return {
    nPatterns: centers.length,
    pairsChecked,
    minDiagTwiceB: minDiag,
    maxDiagTwiceB: maxDiag,
    maxOffdiagTwiceB: maxOff,
    minVoronoiMargin: minDiag - maxOff,
    allEvenOddParity,
  }
}

/** Generate `targetCount` distinct depth-5 canonical Cartier-Foata words directly from a B_3 ball. */
export function runSparseB5SampleCheck(
  b3: CoxeterBall3434,
  targetCount: number,
  opts?: { readonly corruptSkipCfReduce?: boolean },
): SparseB5SampleReport {
  const shells = exactBallShells3434(5)
  const b5ShellCount = at(shells, 5)
  const b5TotalAddressSpace = shells.reduce((acc, v) => acc + v, 0)
  const keys = new Set<bigint>()
  const centers = new Set<string>()
  let allDepth5Canonical = true
  let allOnHyperboloid = true
  let allEvenOddParity = true
  let keyCollisions = 0
  let centerCollisions = 0

  const b3ShellStart = b3.nDocks - at(b3.shellCounts, 3)
  const b3ShellLen = at(b3.shellCounts, 3)
  let count = 0
  let cursor = 0

  while (count < targetCount) {
    const pIdx = b3ShellStart + (cursor % b3ShellLen)
    const g1 = Math.floor(cursor / b3ShellLen) % 24
    const g2 = (g1 + 7 + (cursor % 17)) % 24
    cursor += 13

    const wu = at(b3.words, pIdx)
    const w4 = reduceCartierFoata([...wu, g1])
    if (w4.length !== 4) continue
    const raw5 = [...w4, g2]
    const w5 = opts?.corruptSkipCfReduce === true ? raw5 : reduceCartierFoata(raw5)
    if (w5.length !== 5) continue

    const k = packCfKeyBigInt(w5)
    if (keys.has(k)) continue
    const canonCheck = reduceCartierFoata(w5)
    if (
      canonCheck.length !== w5.length ||
      canonCheck.some((v, idx) => v !== at(w5, idx))
    ) {
      allDepth5Canonical = false
    }
    if (keys.has(k)) keyCollisions++
    keys.add(k)

    const c = wordToCenterBigInt(w5)
    if (minkDotBigInt(c, c) !== -1n || c[4] < 1n) allOnHyperboloid = false
    if (!isEvenSpaceOddTimeBigInt(c)) allEvenOddParity = false
    const ck = `${c[0]},${c[1]},${c[2]},${c[3]},${c[4]}`
    if (centers.has(ck)) centerCollisions++
    centers.add(ck)
    count++
  }

  return {
    b5ShellCount,
    b5TotalAddressSpace,
    sampledCount: count,
    allDepth5Canonical,
    allOnHyperboloid,
    allEvenOddParity,
    keyCollisions,
    centerCollisions,
  }
}

// =================================================================================================
// 4. HETERO-ASSOCIATIVE TEMPORAL SEQUENCE RECALL & 2-STEP CONTEXT BRANCH DISAMBIGUATION
// =================================================================================================

export interface SequencePlaybackReport {
  readonly seqLen: number
  readonly sequencesTested: number
  readonly exactFullPlaybacks: number
  readonly stepAccuracy: number
  readonly allStepsCoxeterAdjacent: boolean
  readonly allStatesUnique: boolean
}

export interface ContextSplitReport {
  readonly junctionPairs: number
  readonly totalBranches: number
  readonly order1Correct: number
  readonly order1Accuracy: number
  readonly order2Correct: number
  readonly order2Accuracy: number
  readonly minContextEnergyGap: bigint
}

export function buildCoxeterTrajectory(
  ball: CoxeterBall3434,
  startDock: number,
  seqLen: number,
  seed: bigint,
): number[] {
  const rng = new DeterministicMixer(seed)
  const keyMap = new Map<bigint, number>()
  for (let d = 0; d < ball.nDocks; d++) {
    keyMap.set(packCfKeyBigInt(at(ball.words, d)), d)
  }
  const neighborsInBall = (u: number): number[] => {
    const w = at(ball.words, u)
    const out: number[] = []
    for (let g = 0; g < 24; g++) {
      const nw = reduceCartierFoata([...w, g])
      const nid = keyMap.get(packCfKeyBigInt(nw))
      if (nid !== undefined && !out.includes(nid)) out.push(nid)
    }
    return out
  }

  const path = [startDock]
  const visited = new Set<number>([startDock])
  while (path.length < seqLen) {
    const cur = at(path, path.length - 1)
    const needMore = path.length + 1 < seqLen
    const cands: number[] = []
    for (const nid of neighborsInBall(cur)) {
      if (visited.has(nid)) continue
      if (needMore) {
        const hasExit = neighborsInBall(nid).some((x) => x !== cur && !visited.has(x))
        if (!hasExit) continue
      }
      cands.push(nid)
    }
    if (cands.length === 0) throw new Error(`Trajectory stuck at len=${path.length}`)
    const pick = at(cands, rng.nextInt(cands.length))
    visited.add(pick)
    path.push(pick)
  }
  return path
}

export interface UnstoredProbeRejectionTS {
  readonly storedProbesTested: number
  readonly unstoredProbesTested: number
  readonly maxStoredEnergy: bigint
  readonly minUnstoredEnergy: bigint
  readonly falseAccepts: number
}

export function runUnstoredProbeRejectionBigInt(
  storedBall: CoxeterBall3434,
  outerBall: CoxeterBall3434,
  maxProbes: number,
): UnstoredProbeRejectionTS {
  const storedBig: Vec5BigInt[] = storedBall.centers.map((c) => [
    BigInt(c[0]),
    BigInt(c[1]),
    BigInt(c[2]),
    BigInt(c[3]),
    BigInt(c[4]),
  ])
  const outerBig: Vec5BigInt[] = outerBall.centers.map((c) => [
    BigInt(c[0]),
    BigInt(c[1]),
    BigInt(c[2]),
    BigInt(c[3]),
    BigInt(c[4]),
  ])
  const storedProbes = Math.min(storedBig.length, maxProbes)
  let maxStoredEnergy = -1000000000n
  for (let i = 0; i < storedProbes; i++) {
    const idx = Math.floor((i * storedBig.length) / storedProbes)
    const rec = tropicalRecallBigInt(at(storedBig, idx), storedBig, 1n)
    if (rec.energy > maxStoredEnergy) maxStoredEnergy = rec.energy
  }

  const shellLen = at(outerBall.shellCounts, outerBall.radius)
  const shellStart = outerBig.length - shellLen
  const unstoredProbes = Math.min(shellLen, maxProbes)
  let minUnstoredEnergy = 1000000000n
  let falseAccepts = 0
  for (let i = 0; i < unstoredProbes; i++) {
    const idx = shellStart + Math.floor((i * shellLen) / unstoredProbes)
    const rec = tropicalRecallBigInt(at(outerBig, idx), storedBig, 1n)
    if (rec.energy < minUnstoredEnergy) minUnstoredEnergy = rec.energy
    if (rec.energy < 6n) falseAccepts++
  }

  return {
    storedProbesTested: storedProbes,
    unstoredProbesTested: unstoredProbes,
    maxStoredEnergy,
    minUnstoredEnergy,
    falseAccepts,
  }
}

export function runHeteroTemporalPlayback(
  ball: CoxeterBall3434,
  seqLen: number,
  nSeqs: number,
  noiseK: bigint,
  scaleS: bigint,
): SequencePlaybackReport {
  const centersBig: Vec5BigInt[] = ball.centers.map((c) => [
    BigInt(c[0]),
    BigInt(c[1]),
    BigInt(c[2]),
    BigInt(c[3]),
    BigInt(c[4]),
  ])
  const rng = new DeterministicMixer(0x4845_5445_524f_5453n ^ BigInt(seqLen))
  let exactFull = 0
  let totalSteps = 0
  let correctSteps = 0
  let allAdj = true
  let allUniq = true

  for (let sIdx = 0; sIdx < nSeqs; sIdx++) {
    const startDock = 1 + ((sIdx * 4) % 24)
    const traj = buildCoxeterTrajectory(
      ball,
      startDock,
      seqLen,
      0x5345_5154_5300n + (BigInt(seqLen) << 8n) + BigInt(sIdx),
    )
    if (new Set(traj).size !== seqLen) allUniq = false
    for (let t = 0; t < seqLen - 1; t++) {
      if (twiceBBigInt(at(centersBig, at(traj, t)), at(centersBig, at(traj, t + 1))) !== -6n) {
        allAdj = false
      }
    }
    const dockToStep = new Map<number, number>()
    for (let step = 0; step < traj.length; step++) {
      dockToStep.set(at(traj, step), step)
    }
    let curIdx = 0
    let seqOk = true

    for (let t = 0; t < seqLen - 1; t++) {
      const dockId = at(traj, curIdx)
      const r = at(D4_ROOTS, rng.nextInt(24))
      const tVec = applyWordBigInt(at(ball.words, dockId), [
        BigInt(r[0]),
        BigInt(r[1]),
        BigInt(r[2]),
        BigInt(r[3]),
        0n,
      ])
      const { q } = integerHyperbolicBoost(at(centersBig, dockId), tVec, 2n, scaleS, noiseK)
      // Snap noisy cue against ALL stored ball patterns (not just the seqLen subset)
      const rec = tropicalRecallBigInt(q, centersBig)
      const snappedStep = dockToStep.get(rec.bestIdx)
      const nextIdx =
        snappedStep === undefined ? -1 : snappedStep + 1 < seqLen ? snappedStep + 1 : snappedStep
      totalSteps++
      if (nextIdx === t + 1) {
        correctSteps++
        curIdx = nextIdx
      } else {
        seqOk = false
        break
      }
    }
    if (seqOk) exactFull++
  }

  return {
    seqLen,
    sequencesTested: nSeqs,
    exactFullPlaybacks: exactFull,
    stepAccuracy: correctSteps / Math.max(1, totalSteps),
    allStepsCoxeterAdjacent: allAdj,
    allStatesUnique: allUniq,
  }
}

export function runSharedNodeContextSplit(
  ball: CoxeterBall3434,
  junctionPairs: number,
  noiseK: bigint,
  scaleS: bigint,
  opts?: { readonly corruptDropPrevContext?: boolean },
): ContextSplitReport {
  const centersBig: Vec5BigInt[] = ball.centers.map((c) => [
    BigInt(c[0]),
    BigInt(c[1]),
    BigInt(c[2]),
    BigInt(c[3]),
    BigInt(c[4]),
  ])
  const keyMap = new Map<bigint, number>()
  for (let d = 0; d < ball.nDocks; d++) {
    keyMap.set(packCfKeyBigInt(at(ball.words, d)), d)
  }

  // Span junctions across both ∂B_1 and ∂B_2 when ball.radius >= 3
  const junctionDocks: number[] = []
  const b1Count = Math.min(8, junctionPairs)
  for (let i = 0; i < b1Count; i++) junctionDocks.push(1 + i)
  if (junctionPairs > b1Count && ball.radius >= 3) {
    const b2Start = 1 + at(ball.shellCounts, 1)
    const b2Len = at(ball.shellCounts, 2)
    const rem = junctionPairs - b1Count
    for (let j = 0; j < rem; j++) {
      junctionDocks.push(b2Start + Math.floor((j * b2Len) / rem))
    }
  } else {
    while (junctionDocks.length < junctionPairs) {
      junctionDocks.push(1 + junctionDocks.length)
    }
  }

  const order1NextMap = new Map<number, number>()
  const allCtxKeys: { readonly u: Vec5BigInt; readonly v: Vec5BigInt; readonly nextDock: number }[] = []
  const branchQueries: { readonly prevDock: number; readonly jDock: number; readonly wantNext: number }[] = []

  for (const jDock of junctionDocks) {
    const wj = at(ball.words, jDock)
    const nbrs: number[] = []
    for (let g = 0; g < 24; g++) {
      const nid = keyMap.get(packCfKeyBigInt(reduceCartierFoata([...wj, g])))
      if (nid !== undefined && !nbrs.includes(nid)) nbrs.push(nid)
    }
    const aPrev = at(nbrs, 0)
    const aNext = at(nbrs, 1)
    const bPrev = at(nbrs, 2)
    const bNext = at(nbrs, 3)

    order1NextMap.set(jDock, aNext)
    allCtxKeys.push({ u: at(centersBig, aPrev), v: at(centersBig, jDock), nextDock: aNext })
    allCtxKeys.push({ u: at(centersBig, bPrev), v: at(centersBig, jDock), nextDock: bNext })
    branchQueries.push({ prevDock: aPrev, jDock, wantNext: aNext })
    branchQueries.push({ prevDock: bPrev, jDock, wantNext: bNext })
  }

  const rng = new DeterministicMixer(0x4354_5853_504c_4954n)
  let order1Correct = 0
  let order2Correct = 0
  let minGap: bigint | null = null
  const prevWeight = opts?.corruptDropPrevContext === true ? 0n : 1n

  for (const { prevDock, jDock, wantNext } of branchQueries) {
    const r1 = at(D4_ROOTS, rng.nextInt(24))
    const r2 = at(D4_ROOTS, rng.nextInt(24))
    const t1 = applyWordBigInt(at(ball.words, prevDock), [
      BigInt(r1[0]),
      BigInt(r1[1]),
      BigInt(r1[2]),
      BigInt(r1[3]),
      0n,
    ])
    const t2 = applyWordBigInt(at(ball.words, jDock), [
      BigInt(r2[0]),
      BigInt(r2[1]),
      BigInt(r2[2]),
      BigInt(r2[3]),
      0n,
    ])
    const qPrev = integerHyperbolicBoost(at(centersBig, prevDock), t1, 2n, scaleS, noiseK).q
    const qCur = integerHyperbolicBoost(at(centersBig, jDock), t2, 2n, scaleS, noiseK).q

    // LIVE order-1 tropical recall across ALL ball patterns
    const rec1 = tropicalRecallBigInt(qCur, centersBig)
    if (order1NextMap.get(rec1.bestIdx) === wantNext) {
      order1Correct++
    }

    // LIVE order-2 product-hyperboloid tropical recall across ALL stored context entries
    let bestE: bigint | null = null
    let secondE: bigint | null = null
    let bestNext = -1
    for (const entry of allCtxKeys) {
      const e =
        prevWeight * -twiceBBigInt(qPrev, entry.u) + -twiceBBigInt(qCur, entry.v)
      if (bestE === null || e < bestE) {
        secondE = bestE
        bestE = e
        bestNext = entry.nextDock
      } else if (secondE === null || e < secondE) {
        secondE = e
      }
    }
    const gap = bestE !== null && secondE !== null ? secondE - bestE : 0n
    if (minGap === null || gap < minGap) minGap = gap
    if (bestNext === wantNext) order2Correct++
  }

  const totalBranches = branchQueries.length
  return {
    junctionPairs: junctionDocks.length,
    totalBranches,
    order1Correct,
    order1Accuracy: order1Correct / totalBranches,
    order2Correct,
    order2Accuracy: order2Correct / totalBranches,
    minContextEnergyGap: minGap ?? 0n,
  }
}

// =================================================================================================
// 5. WGSL 2D-DISPATCH VALIDATOR & BIT-FOR-BIT EMULATED-64-BIT PARITY SIMULATORS
// =================================================================================================

export interface WgslValidationReport {
  readonly passed: boolean
  readonly balancedDelimiters: boolean
  readonly hasWorkgroupSize64: boolean
  readonly has2dDispatchIndexing: boolean
  readonly hasStrideXBoundsGuard: boolean
  readonly allBindingsGroup0: boolean
  readonly hasEmulatedI64Ops: boolean
  readonly hasThreeEntrypoints: boolean
  readonly zeroFloatOps: boolean
}

export function validateWgslSource(src: string): WgslValidationReport {
  const code = src
    .split(/\r?\n/)
    .map((l) => {
      const idx = l.indexOf('//')
      return idx >= 0 ? l.slice(0, idx) : l
    })
    .join('\n')

  let brace = 0
  let paren = 0
  let brack = 0
  let balanced = true
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    if (ch === '{') brace++
    else if (ch === '}') {
      brace--
      if (brace < 0) balanced = false
    } else if (ch === '(') paren++
    else if (ch === ')') {
      paren--
      if (paren < 0) balanced = false
    } else if (ch === '[') brack++
    else if (ch === ']') {
      brack--
      if (brack < 0) balanced = false
    }
  }
  const balancedDelimiters = balanced && brace === 0 && paren === 0 && brack === 0
  const hasWorkgroupSize64 = code.includes('@workgroup_size(64, 1, 1)')
  const has2dDispatchIndexing =
    code.includes('gid.y * params.stride_x + gid.x') &&
    code.includes('gid.y * tparams.stride_x + gid.x')
  const hasStrideXBoundsGuard =
    code.includes('gid.x < params.stride_x') &&
    code.includes('gid.x < tparams.stride_x')
  const allBindingsGroup0 =
    !code.includes('@group(1)') && code.includes('@group(0) @binding(4)')
  const hasEmulatedI64Ops =
    code.includes('struct Int64') &&
    code.includes('fn i32_mul_i64') &&
    code.includes('fn i64_add') &&
    code.includes('fn i64_sub') &&
    code.includes('fn i64_shl1') &&
    code.includes('fn i64_neg') &&
    code.includes('fn i64_lt')
  const hasThreeEntrypoints =
    code.includes('fn sitdac_cmp_wave') &&
    code.includes('fn tropical_lorentz_score') &&
    code.includes('fn tropical_reduce_workgroups') &&
    code.includes('workgroupBarrier()') &&
    code.includes('atomicOr(&global_some_or')
  const zeroFloatOps =
    !code.includes('f32') &&
    !code.includes('f16') &&
    !code.includes('exp(') &&
    !code.includes('log(') &&
    !code.includes('sqrt(')

  return {
    passed:
      balancedDelimiters &&
      hasWorkgroupSize64 &&
      has2dDispatchIndexing &&
      hasStrideXBoundsGuard &&
      allBindingsGroup0 &&
      hasEmulatedI64Ops &&
      hasThreeEntrypoints &&
      zeroFloatOps,
    balancedDelimiters,
    hasWorkgroupSize64,
    has2dDispatchIndexing,
    hasStrideXBoundsGuard,
    allBindingsGroup0,
    hasEmulatedI64Ops,
    hasThreeEntrypoints,
    zeroFloatOps,
  }
}

export interface WgslDockWord {
  readonly bank0ObjLo: number
  readonly bank1ObjHi: number
  readonly bank2Packed: number
  readonly busyAndScope: number
}

export function simWgslSitdacCmpWave2d(
  docks: readonly WgslDockWord[],
  strideX: number,
  clause: ChainedClause,
  opts?: { readonly corruptDropYStride?: boolean },
): { readonly responders: Uint32Array; readonly globalSomeOr: number; readonly wgX: number; readonly wgY: number } {
  if (strideX <= 0 || strideX % 64 !== 0) {
    throw new Error(`strideX must be a positive multiple of 64, got ${strideX}`)
  }
  const nDocks = docks.length
  const wgX = strideX / 64
  const wgY = Math.ceil(nDocks / strideX)
  const responders = new Uint32Array(nDocks)
  let globalSomeOr = 0

  for (let wy = 0; wy < wgY; wy++) {
    for (let wx = 0; wx < wgX; wx++) {
      const wgOr = new Uint32Array(64)
      for (let lx = 0; lx < 64; lx++) {
        const gx = wx * 64 + lx
        const inBounds = gx < strideX
        const dockId = opts?.corruptDropYStride === true ? gx : wy * strideX + gx
        let matched = 0
        if (inBounds && dockId < nDocks) {
          const d = at(docks, dockId)
          if ((d.busyAndScope & 3) === 3) {
            const attrVal = (d.bank2Packed >>> 4) & 255
            const payloadVal = (d.bank2Packed >>> 12) & 4095
            const ok0 = cmpEval(clause.objLoOp, d.bank0ObjLo, clause.objLoVal)
            const ok1 = cmpEval(clause.objHiOp, d.bank1ObjHi, clause.objHiVal)
            const ok2 = cmpEval(clause.attrOp, attrVal, clause.attrVal)
            const ok3 = cmpEval(clause.valOp, payloadVal, clause.valVal)
            if (ok0 && ok1 && ok2 && ok3) matched = 1
          }
          responders[dockId] = matched
        }
        wgOr[lx] = matched
      }
      for (let stride = 32; stride > 0; stride >>>= 1) {
        for (let lx = 0; lx < stride; lx++) {
          wgOr[lx] = (wgOr[lx]! | wgOr[lx + stride]!) >>> 0
        }
      }
      if (wgOr[0]! !== 0) {
        globalSomeOr = (globalSomeOr | wgOr[0]!) >>> 0
      }
    }
  }
  return { responders, globalSomeOr, wgX, wgY }
}

interface WgslInt64TS {
  readonly lo: number
  readonly hi: number
}

const WGSL_I64_MAX: WgslInt64TS = { lo: 0xffffffff, hi: 0x7fffffff }

function wgslI64ToBigInt(v: WgslInt64TS): bigint {
  return (BigInt(v.hi | 0) << 32n) | BigInt(v.lo >>> 0)
}

function wgslI64Add(a: WgslInt64TS, b: WgslInt64TS): WgslInt64TS {
  const lo = ((a.lo >>> 0) + (b.lo >>> 0)) >>> 0
  const carry = lo < (a.lo >>> 0) ? 1 : 0
  const hi = ((a.hi >>> 0) + (b.hi >>> 0) + carry) | 0
  return { lo, hi }
}

function wgslI64Neg(a: WgslInt64TS): WgslInt64TS {
  const invLo = (~a.lo) >>> 0
  const invHi = (~a.hi) >>> 0
  const lo = (invLo + 1) >>> 0
  const carry = lo === 0 ? 1 : 0
  const hi = (invHi + carry) | 0
  return { lo, hi }
}

function wgslI64Sub(a: WgslInt64TS, b: WgslInt64TS): WgslInt64TS {
  return wgslI64Add(a, wgslI64Neg(b))
}

function wgslI64Shl1(a: WgslInt64TS): WgslInt64TS {
  const carry = (a.lo >>> 31) & 1
  const lo = (a.lo << 1) >>> 0
  const hi = (((a.hi >>> 0) << 1) | carry) | 0
  return { lo, hi }
}

function wgslU32MulU64(a: number, b: number): WgslInt64TS {
  const au = a >>> 0
  const bu = b >>> 0
  const aLo = au & 65535
  const aHi = au >>> 16
  const bLo = bu & 65535
  const bHi = bu >>> 16
  const p00 = Math.imul(aLo, bLo) >>> 0
  const p01 = Math.imul(aLo, bHi) >>> 0
  const p10 = Math.imul(aHi, bLo) >>> 0
  const p11 = Math.imul(aHi, bHi) >>> 0
  const mid1 = ((p00 >>> 16) + (p01 & 65535) + (p10 & 65535)) >>> 0
  const lo = ((p00 & 65535) | ((mid1 & 65535) << 16)) >>> 0
  const hi = (p11 + (p01 >>> 16) + (p10 >>> 16) + (mid1 >>> 16)) | 0
  return { lo, hi }
}

function wgslI32MulI64(a: number, b: number): WgslInt64TS {
  const ai = a | 0
  const bi = b | 0
  const negA = ai < 0
  const negB = bi < 0
  const ua = negA ? (((~ai) >>> 0) + 1) >>> 0 : ai >>> 0
  const ub = negB ? (((~bi) >>> 0) + 1) >>> 0 : bi >>> 0
  const prod = wgslU32MulU64(ua, ub)
  return negA !== negB ? wgslI64Neg(prod) : prod
}

function wgslI64Lt(a: WgslInt64TS, b: WgslInt64TS): boolean {
  return a.hi < b.hi || (a.hi === b.hi && (a.lo >>> 0) < (b.lo >>> 0))
}

function wgslI64Eq(a: WgslInt64TS, b: WgslInt64TS): boolean {
  return a.hi === b.hi && (a.lo >>> 0) === (b.lo >>> 0)
}

/** Exact bit-for-bit TS CPU mirror of WGSL 2-pass emulated 64-bit tropical_lorentz_score. */
export function simWgslTropical2d(
  q: readonly [number, number, number, number, number],
  patterns: readonly (readonly [number, number, number, number, number])[],
  strideX: number,
): { readonly energy: bigint; readonly bestIdx: number; readonly overflows: number } {
  const U32_MAX = 4294967295
  if (strideX <= 0 || strideX % 64 !== 0) {
    throw new Error(`strideX must be a positive multiple of 64, got ${strideX}`)
  }
  const n = patterns.length
  const wgX = strideX / 64
  const wgY = Math.ceil(n / strideX)
  const nWg = wgX * wgY
  const wgMinsLo = new Uint32Array(nWg).fill(WGSL_I64_MAX.lo)
  const wgMinsHi = new Int32Array(nWg).fill(WGSL_I64_MAX.hi)
  const wgMinsI = new Uint32Array(nWg).fill(U32_MAX)
  let overflows = 0

  const isBetter = (ec: WgslInt64TS, ic: number, eb: WgslInt64TS, ib: number): boolean =>
    wgslI64Lt(ec, eb) || (wgslI64Eq(ec, eb) && ic < ib)

  for (let wy = 0; wy < wgY; wy++) {
    for (let wx = 0; wx < wgX; wx++) {
      const wgLo = new Uint32Array(64).fill(WGSL_I64_MAX.lo)
      const wgHi = new Int32Array(64).fill(WGSL_I64_MAX.hi)
      const wgI = new Uint32Array(64).fill(U32_MAX)
      for (let lx = 0; lx < 64; lx++) {
        const gx = wx * 64 + lx
        const inBounds = gx < strideX
        const idx = wy * strideX + gx
        if (inBounds && idx < n) {
          const p = at(patterns, idx)
          let dotB = wgslI32MulI64(q[0], p[0])
          dotB = wgslI64Add(dotB, wgslI32MulI64(q[1], p[1]))
          dotB = wgslI64Add(dotB, wgslI32MulI64(q[2], p[2]))
          dotB = wgslI64Add(dotB, wgslI32MulI64(q[3], p[3]))
          dotB = wgslI64Sub(dotB, wgslI32MulI64(q[4], p[4]))
          const laneE = wgslI64Neg(wgslI64Shl1(dotB))

          const exactBig =
            -2n *
            (BigInt(q[0]) * BigInt(p[0]) +
              BigInt(q[1]) * BigInt(p[1]) +
              BigInt(q[2]) * BigInt(p[2]) +
              BigInt(q[3]) * BigInt(p[3]) -
              BigInt(q[4]) * BigInt(p[4]))
          if (wgslI64ToBigInt(laneE) !== exactBig) {
            overflows++
          }
          wgLo[lx] = laneE.lo
          wgHi[lx] = laneE.hi
          wgI[lx] = idx
        }
      }
      for (let stride = 32; stride > 0; stride >>>= 1) {
        for (let lx = 0; lx < stride; lx++) {
          const other: WgslInt64TS = { lo: wgLo[lx + stride]!, hi: wgHi[lx + stride]! }
          const cur: WgslInt64TS = { lo: wgLo[lx]!, hi: wgHi[lx]! }
          if (isBetter(other, wgI[lx + stride]!, cur, wgI[lx]!)) {
            wgLo[lx] = other.lo
            wgHi[lx] = other.hi
            wgI[lx] = wgI[lx + stride]!
          }
        }
      }
      const wgId = wy * wgX + wx
      wgMinsLo[wgId] = wgLo[0]!
      wgMinsHi[wgId] = wgHi[0]!
      wgMinsI[wgId] = wgI[0]!
    }
  }

  const wgLo = new Uint32Array(64).fill(WGSL_I64_MAX.lo)
  const wgHi = new Int32Array(64).fill(WGSL_I64_MAX.hi)
  const wgI = new Uint32Array(64).fill(U32_MAX)
  for (let lx = 0; lx < 64; lx++) {
    let bestE: WgslInt64TS = WGSL_I64_MAX
    let bestI = U32_MAX
    for (let i = lx; i < nWg; i += 64) {
      const cand: WgslInt64TS = { lo: wgMinsLo[i]!, hi: wgMinsHi[i]! }
      if (isBetter(cand, wgMinsI[i]!, bestE, bestI)) {
        bestE = cand
        bestI = wgMinsI[i]!
      }
    }
    wgLo[lx] = bestE.lo
    wgHi[lx] = bestE.hi
    wgI[lx] = bestI
  }
  for (let stride = 32; stride > 0; stride >>>= 1) {
    for (let lx = 0; lx < stride; lx++) {
      const other: WgslInt64TS = { lo: wgLo[lx + stride]!, hi: wgHi[lx + stride]! }
      const cur: WgslInt64TS = { lo: wgLo[lx]!, hi: wgHi[lx]! }
      if (isBetter(other, wgI[lx + stride]!, cur, wgI[lx]!)) {
        wgLo[lx] = other.lo
        wgHi[lx] = other.hi
        wgI[lx] = wgI[lx + stride]!
      }
    }
  }
  return {
    energy: wgslI64ToBigInt({ lo: wgLo[0]!, hi: wgHi[0]! }),
    bestIdx: wgI[0]!,
    overflows,
  }
}
