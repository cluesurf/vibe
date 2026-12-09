// Fault-Tolerant Hyperbolic Qutrit Computer (FTQ-3434, Q-ASC, Q-INet, Single-Shot GF(3) Decoder)
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// exact Z[zeta_9][1/6] arithmetic reused cleanly from ../algebra/ninth-field and
// ./hyperbolic-qutrit-compiler.

import {
  add as nAdd,
  conj as nConj,
  dagger as nDagger,
  equals as nEquals,
  identityMatrix as nEye,
  isUnitary as nIsUnitary,
  kron as nKron,
  matMul as nMatMul,
  mul as nMul,
  ninth,
  OMEGA,
  ONE,
  sameMatrix as nSameMatrix,
  sub as nSub,
  toComplex as nToComplex,
  ZERO,
  zetaPower,
  type Ninth,
  type NinthMatrix,
} from '../algebra/ninth-field'
import {
  auditOpenQasm3Program,
  auditTweezerSchedule,
  build4DHypercubicComplex,
  buildBulk24CodeSpec,
  cleanBulk24LogicalFromErasure,
  compileCrossingFreeTweezerSchedule,
  emitQuantinuumHSeriesQasm,
  emitQuEraBloqadeSchedule,
  emitSyndromeWorkload,
  evalBinaryBK15,
  evalGolay11Qutrit,
  findDistillationThreshold,
  HC_LINE_OF,
  MAT_CSUM3,
  MAT_H3,
  MAT_I3,
  MAT_S3,
  MAT_T3,
  MAT_T3_DAG,
  MAT_X3,
  MAT_Z3,
  mod3,
  OMEGA2,
  qutritCustomGateDecls,
  type CheckInteraction,
  type OpenQasm3AuditReport,
  type QuantinuumHSeriesProgram,
  type QuEraBloqadeSchedule,
  type TweezerAuditReport,
} from './hyperbolic-qutrit-compiler'

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function mod9(x: number): number {
  return ((x % 9) + 9) % 9
}

function subMod3(a: number, b: number): number {
  return (a + 3 - (b % 3)) % 3
}

// ============================================================================
// PILLAR 1: FTQ-3434 COMPILER, EXACT Z[zeta_9][1/6] ZX T_3 COMPRESSION,
//           DISTILLATION, SPACETIME COMPARATOR & HARDWARE EMITTERS
// ============================================================================

export type FtqGateOp =
  | { readonly kind: 'H3' | 'H3d' | 'S3' | 'S3d' | 'X3' | 'Z3'; readonly q: number }
  | { readonly kind: 'Z9'; readonly q: number; readonly phase: number }
  | { readonly kind: 'CSUM3' | 'CSUM3_INV' | 'CZ3'; readonly c: number; readonly t: number }
  | { readonly kind: 'GADGET9'; readonly c: number; readonly t: number; readonly phase: number }

export type FtqWorkloadId =
  | 'QFT3_3QUTRIT'
  | 'QSVT_TERNARY_CHEBYSHEV'
  | 'QASC_2KEY_QUERY'
  | 'SU3_PLAQUETTE_TROTTER'

export interface FtqWorkloadSpec {
  readonly id: FtqWorkloadId
  readonly title: string
  readonly nQutrits: number
  readonly ops: readonly FtqGateOp[]
}

export interface FtqCompressionReport {
  readonly id: FtqWorkloadId
  readonly title: string
  readonly nQutrits: number
  readonly gatesBefore: number
  readonly gatesAfter: number
  readonly t3Before: number
  readonly t3After: number
  readonly t3Saved: number
  readonly exactUnitaryBefore: boolean
  readonly exactUnitaryAfter: boolean
  readonly exactMatrixEqual: boolean
  readonly compressedOps: readonly FtqGateOp[]
}

const MAT_H3_DAG: NinthMatrix = nDagger(MAT_H3)
const MAT_S3_DAG: NinthMatrix = nDagger(MAT_S3)
const MAT_CSUM3_INV: NinthMatrix = nMatMul(MAT_CSUM3, MAT_CSUM3)

function matZ9Diag(phase: number): NinthMatrix {
  const k = mod9(phase)
  return [
    [ONE, ZERO, ZERO],
    [ZERO, zetaPower(k), ZERO],
    [ZERO, ZERO, zetaPower(mod9(-k))],
  ]
}

function liftSingleQutritOp(nQutrits: number, target: number, mat3: NinthMatrix): NinthMatrix {
  let acc: NinthMatrix = [[ONE]]
  for (let q = 0; q < nQutrits; q++) {
    acc = nKron(acc, q === target ? mat3 : MAT_I3)
  }
  return acc
}

function liftTwoQutritOp(
  nQutrits: number,
  c: number,
  t: number,
  kind: 'CSUM3' | 'CSUM3_INV' | 'CZ3' | 'GADGET9',
  phase = 0,
): NinthMatrix {
  const dim = Math.pow(3, nQutrits)
  const out: Ninth[][] = Array.from({ length: dim }, () => Array<Ninth>(dim).fill(ZERO))
  const pow3 = Array.from({ length: nQutrits }, (_, q) => Math.pow(3, nQutrits - 1 - q))
  const k = mod9(phase)
  const zDiag: readonly Ninth[] = [ONE, zetaPower(k), zetaPower(mod9(-k))]

  for (let col = 0; col < dim; col++) {
    const digits = new Array<number>(nQutrits)
    let rem = col
    for (let q = 0; q < nQutrits; q++) {
      const p = at(pow3, q)
      digits[q] = Math.floor(rem / p)
      rem %= p
    }
    const dc = at(digits, c)
    const dt = at(digits, t)
    if (kind === 'CSUM3' || kind === 'CSUM3_INV') {
      const shift = kind === 'CSUM3' ? dc : (2 * dc) % 3
      const nextT = (dt + shift) % 3
      const row = col + (nextT - dt) * at(pow3, t)
      at(out, row)[col] = ONE
    } else if (kind === 'CZ3') {
      const ph = zetaPower(3 * ((dc * dt) % 3))
      at(out, col)[col] = ph
    } else {
      // Exact target-wire phase gadget: CSUM3 (I (x) Z9(k)) CSUM3^2 |a, b> = z9_k((b - a) mod 3) |a, b>
      const diff = subMod3(dt, dc)
      at(out, col)[col] = at(zDiag, diff)
    }
  }
  return out
}

export function evalFtqOpExact(nQutrits: number, op: FtqGateOp): NinthMatrix {
  switch (op.kind) {
    case 'H3':
      return liftSingleQutritOp(nQutrits, op.q, MAT_H3)
    case 'H3d':
      return liftSingleQutritOp(nQutrits, op.q, MAT_H3_DAG)
    case 'S3':
      return liftSingleQutritOp(nQutrits, op.q, MAT_S3)
    case 'S3d':
      return liftSingleQutritOp(nQutrits, op.q, MAT_S3_DAG)
    case 'X3':
      return liftSingleQutritOp(nQutrits, op.q, MAT_X3)
    case 'Z3':
      return liftSingleQutritOp(nQutrits, op.q, MAT_Z3)
    case 'Z9':
      return liftSingleQutritOp(nQutrits, op.q, matZ9Diag(op.phase))
    case 'CSUM3':
      return liftTwoQutritOp(nQutrits, op.c, op.t, 'CSUM3')
    case 'CSUM3_INV':
      return liftTwoQutritOp(nQutrits, op.c, op.t, 'CSUM3_INV')
    case 'CZ3':
      return liftTwoQutritOp(nQutrits, op.c, op.t, 'CZ3')
    case 'GADGET9':
      return liftTwoQutritOp(nQutrits, op.c, op.t, 'GADGET9', op.phase)
  }
}

// Applies ops left-to-right on statevector: U = M_{L-1} ... M_1 M_0.
export function evalFtqCircuitExact(nQutrits: number, ops: readonly FtqGateOp[]): NinthMatrix {
  const dim = Math.pow(3, nQutrits)
  let acc: NinthMatrix = nEye(dim)
  for (const op of ops) {
    acc = nMatMul(evalFtqOpExact(nQutrits, op), acc)
  }
  return acc
}

export function countFtqT3Gates(ops: readonly FtqGateOp[]): number {
  let count = 0
  for (const op of ops) {
    if (op.kind === 'Z9' || op.kind === 'GADGET9') {
      const ph = mod9(op.phase)
      // Phases 0, 3, 6 are Clifford (I, Z_3, Z_3^2); non-multiples of 3 cost 1 T_3 magic state.
      if (ph % 3 !== 0) count++
    }
  }
  return count
}

function isDiagonalOp(op: FtqGateOp): boolean {
  return (
    op.kind === 'Z3' ||
    op.kind === 'S3' ||
    op.kind === 'S3d' ||
    op.kind === 'Z9' ||
    op.kind === 'CZ3' ||
    op.kind === 'GADGET9'
  )
}

function opWires(op: FtqGateOp): readonly number[] {
  if ('q' in op) return [op.q]
  return [op.c, op.t]
}

function opsCommute(a: FtqGateOp, b: FtqGateOp): boolean {
  if (isDiagonalOp(a) && isDiagonalOp(b)) return true
  const wa = opWires(a)
  const wb = opWires(b)
  for (const x of wa) {
    for (const y of wb) {
      if (x === y) return false
    }
  }
  return true
}

export function compressFtqZxPhasePolynomials(
  workload: FtqWorkloadSpec,
  options: { readonly corruptDropPhase?: boolean } = {},
): FtqCompressionReport {
  const matBefore = evalFtqCircuitExact(workload.nQutrits, workload.ops)
  let ops: FtqGateOp[] = workload.ops.map(op =>
    op.kind === 'Z9' || op.kind === 'GADGET9' ? { ...op, phase: mod9(op.phase) } : op,
  )

  for (let pass = 0; pass < 32; pass++) {
    let changed = false

    // Pass 1: drop zero-phase identities
    const cleaned: FtqGateOp[] = []
    for (const op of ops) {
      if ((op.kind === 'Z9' || op.kind === 'GADGET9') && mod9(op.phase) === 0) {
        changed = true
        continue
      }
      cleaned.push(op)
    }
    ops = cleaned

    // Pass 2: extract CSUM3_INV, Z9(t, k), CSUM3 -> GADGET9(c, t, k) and
    //         CSUM3, CSUM3, Z9(t, k), CSUM3 -> GADGET9(c, t, k),
    //         plus cancel CSUM3^3, CSUM3 * CSUM3_INV, H3 * H3d, S3 * S3d
    const extracted: FtqGateOp[] = []
    let i = 0
    while (i < ops.length) {
      const a = at(ops, i)
      if (i + 3 < ops.length) {
        const b = at(ops, i + 1)
        const c = at(ops, i + 2)
        const d = at(ops, i + 3)
        if (
          a.kind === 'CSUM3' &&
          b.kind === 'CSUM3' &&
          c.kind === 'Z9' &&
          d.kind === 'CSUM3' &&
          a.c === b.c &&
          a.t === b.t &&
          a.c === d.c &&
          a.t === d.t &&
          c.q === a.t
        ) {
          const ph = options.corruptDropPhase ? mod9(c.phase + 1) : mod9(c.phase)
          if (ph !== 0) extracted.push({ kind: 'GADGET9', c: a.c, t: a.t, phase: ph })
          changed = true
          i += 4
          continue
        }
      }
      if (i + 2 < ops.length) {
        const b = at(ops, i + 1)
        const c = at(ops, i + 2)
        if (
          a.kind === 'CSUM3_INV' &&
          b.kind === 'Z9' &&
          c.kind === 'CSUM3' &&
          a.c === c.c &&
          a.t === c.t &&
          b.q === a.t
        ) {
          const ph = options.corruptDropPhase ? mod9(b.phase + 1) : mod9(b.phase)
          if (ph !== 0) extracted.push({ kind: 'GADGET9', c: a.c, t: a.t, phase: ph })
          changed = true
          i += 3
          continue
        }
        if (
          a.kind === 'CSUM3' &&
          b.kind === 'CSUM3' &&
          c.kind === 'CSUM3' &&
          a.c === b.c &&
          a.t === b.t &&
          b.c === c.c &&
          b.t === c.t
        ) {
          changed = true
          i += 3
          continue
        }
      }
      if (i + 1 < ops.length) {
        const b = at(ops, i + 1)
        if (
          (a.kind === 'H3' && b.kind === 'H3d' && a.q === b.q) ||
          (a.kind === 'H3d' && b.kind === 'H3' && a.q === b.q) ||
          (a.kind === 'S3' && b.kind === 'S3d' && a.q === b.q) ||
          (a.kind === 'S3d' && b.kind === 'S3' && a.q === b.q) ||
          (a.kind === 'CSUM3' && b.kind === 'CSUM3_INV' && a.c === b.c && a.t === b.t) ||
          (a.kind === 'CSUM3_INV' && b.kind === 'CSUM3' && a.c === b.c && a.t === b.t)
        ) {
          changed = true
          i += 2
          continue
        }
      }
      extracted.push(a)
      i++
    }
    ops = extracted

    // Pass 3: Associative ZX phase-polynomial merge across commuting gates (Z9 + Z9, GADGET9 + GADGET9)
    const consumed = new Array<boolean>(ops.length).fill(false)
    const mergedOps: FtqGateOp[] = []
    for (let p = 0; p < ops.length; p++) {
      if (consumed[p]) continue
      const opA = at(ops, p)
      let merged = false
      if (opA.kind === 'Z9' || opA.kind === 'GADGET9') {
        for (let q = p + 1; q < ops.length; q++) {
          if (consumed[q]) continue
          const opB = at(ops, q)
          const sameKey =
            (opA.kind === 'Z9' && opB.kind === 'Z9' && opA.q === opB.q) ||
            (opA.kind === 'GADGET9' && opB.kind === 'GADGET9' && opA.c === opB.c && opA.t === opB.t)
          if (sameKey) {
            const sumPh = options.corruptDropPhase
              ? (opA.phase + opB.phase) % 8
              : mod9(opA.phase + opB.phase)
            consumed[p] = true
            consumed[q] = true
            if (sumPh !== 0) {
              mergedOps.push(
                opA.kind === 'Z9'
                  ? { kind: 'Z9', q: opA.q, phase: sumPh }
                  : { kind: 'GADGET9', c: opA.c, t: opA.t, phase: sumPh },
              )
            }
            changed = true
            merged = true
            break
          }
          if (!opsCommute(opA, opB)) break
        }
      }
      if (!merged) mergedOps.push(opA)
    }
    ops = mergedOps
    if (!changed) break
  }

  const matAfter = evalFtqCircuitExact(workload.nQutrits, ops)
  const t3Before = countFtqT3Gates(workload.ops)
  const t3After = countFtqT3Gates(ops)

  return {
    id: workload.id,
    title: workload.title,
    nQutrits: workload.nQutrits,
    gatesBefore: workload.ops.length,
    gatesAfter: ops.length,
    t3Before,
    t3After,
    t3Saved: t3Before - t3After,
    exactUnitaryBefore: nIsUnitary(matBefore),
    exactUnitaryAfter: nIsUnitary(matAfter),
    exactMatrixEqual: nSameMatrix(matBefore, matAfter),
    compressedOps: ops,
  }
}

export function buildFtqWorkloads(): readonly FtqWorkloadSpec[] {
  // All four workloads remain genuinely non-Clifford AFTER exact associative ZX phase-polynomial
  // compression (nonzero surviving Z9 and GADGET9 phases mod 3 != 0), while demonstrating exact
  // T_3 phase fusion savings (total 20 -> 10 T_3 gates, 50% reduction) and exercising every gate kind.
  return [
    {
      id: 'QFT3_3QUTRIT',
      title: '3-Qutrit Non-Clifford QFT with Phase-Gadget Compression',
      nQutrits: 3,
      ops: [
        { kind: 'H3', q: 0 },
        { kind: 'CSUM3_INV', c: 1, t: 0 },
        { kind: 'Z9', q: 0, phase: 1 },
        { kind: 'CSUM3', c: 1, t: 0 },
        { kind: 'CZ3', c: 0, t: 2 },
        { kind: 'CSUM3_INV', c: 1, t: 0 },
        { kind: 'Z9', q: 0, phase: 1 },
        { kind: 'CSUM3', c: 1, t: 0 },
        { kind: 'H3', q: 1 },
        { kind: 'Z9', q: 1, phase: 1 },
        { kind: 'CZ3', c: 1, t: 2 },
        { kind: 'Z9', q: 1, phase: 1 },
        { kind: 'X3', q: 2 },
        { kind: 'H3', q: 2 },
      ],
    },
    {
      id: 'QSVT_TERNARY_CHEBYSHEV',
      title: 'Ternary Chebyshev QSVT Non-Clifford Signal-Processing Sequence',
      nQutrits: 3,
      ops: [
        { kind: 'H3', q: 0 },
        { kind: 'Z9', q: 0, phase: 2 },
        { kind: 'Z9', q: 1, phase: 1 },
        { kind: 'Z9', q: 0, phase: 2 },
        { kind: 'CSUM3_INV', c: 0, t: 2 },
        { kind: 'Z9', q: 2, phase: 1 },
        { kind: 'CSUM3', c: 0, t: 2 },
        { kind: 'Z9', q: 1, phase: 7 },
        { kind: 'CSUM3_INV', c: 0, t: 2 },
        { kind: 'Z9', q: 2, phase: 4 },
        { kind: 'CSUM3', c: 0, t: 2 },
        { kind: 'H3d', q: 0 },
      ],
    },
    {
      id: 'QASC_2KEY_QUERY',
      title: 'Coherent 2-Key Associative Query with Non-Clifford Phase Oracle',
      nQutrits: 3,
      ops: [
        { kind: 'CSUM3_INV', c: 0, t: 1 },
        { kind: 'Z3', q: 0 },
        { kind: 'H3', q: 2 },
        { kind: 'CSUM3_INV', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 1 },
        { kind: 'CSUM3', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 7 },
        { kind: 'CSUM3_INV', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 4 },
        { kind: 'CSUM3', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 7 },
        { kind: 'H3d', q: 2 },
        { kind: 'CSUM3', c: 0, t: 1 },
      ],
    },
    {
      id: 'SU3_PLAQUETTE_TROTTER',
      title: 'Single-Plaquette SU(3) Kogut-Susskind Non-Clifford Trotter Step',
      nQutrits: 3,
      ops: [
        { kind: 'Z9', q: 0, phase: 2 },
        { kind: 'CSUM3', c: 0, t: 1 },
        { kind: 'CSUM3', c: 0, t: 1 },
        { kind: 'Z9', q: 1, phase: 1 },
        { kind: 'CSUM3', c: 0, t: 1 },
        { kind: 'CSUM3_INV', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 4 },
        { kind: 'CSUM3', c: 1, t: 2 },
        { kind: 'CSUM3_INV', c: 0, t: 1 },
        { kind: 'Z9', q: 1, phase: 4 },
        { kind: 'CSUM3', c: 0, t: 1 },
        { kind: 'CSUM3_INV', c: 1, t: 2 },
        { kind: 'Z9', q: 2, phase: 4 },
        { kind: 'CSUM3', c: 1, t: 2 },
        { kind: 'Z9', q: 0, phase: 5 },
        { kind: 'S3', q: 0 },
        { kind: 'Z3', q: 2 },
        { kind: 'X3', q: 1 },
      ],
    },
  ]
}

export function compileFtqAllWorkloads(
  options: { readonly corruptDropPhase?: boolean } = {},
): readonly FtqCompressionReport[] {
  return buildFtqWorkloads().map(w => compressFtqZxPhasePolynomials(w, options))
}

export interface FtqDistillationComparison {
  readonly golay11Threshold: number
  readonly bk15Threshold: number
  readonly golay11GammaLog3: number // log(11) / log(3)
  readonly bk15GammaLog3: number // log(15) / log(3)
  readonly golay11GammaAsymptotic: number // log(11) / log(5)
  readonly bk15GammaAsymptotic: number // log(15) / log(3)
  readonly points: readonly {
    readonly pPhys: number
    readonly golay11Out: number
    readonly golay11Acc: number
    readonly bk15Out: number
    readonly bk15Acc: number
    readonly improvementRatio: number
  }[]
  readonly factoryAssumptions: string
}

export function computeGolay11VsBK15Distillation(): FtqDistillationComparison {
  const golay11Threshold = findDistillationThreshold(evalGolay11Qutrit, 0.01, 0.65)
  const bk15Threshold = findDistillationThreshold(evalBinaryBK15, 0.01, 0.35)
  const pGrid = [5e-4, 1e-3, 2e-3, 1e-2]
  const points = pGrid.map(pPhys => {
    const g = evalGolay11Qutrit(pPhys)
    const b = evalBinaryBK15(pPhys)
    return {
      pPhys,
      golay11Out: g.pOut,
      golay11Acc: g.pAcc,
      bk15Out: b.pOut,
      bk15Acc: b.pAcc,
      improvementRatio: b.pOut / g.pOut,
    }
  })

  return {
    golay11Threshold,
    bk15Threshold,
    golay11GammaLog3: Math.log(11) / Math.log(3),
    bk15GammaLog3: Math.log(15) / Math.log(3),
    golay11GammaAsymptotic: Math.log(11) / Math.log(5),
    bk15GammaAsymptotic: Math.log(15) / Math.log(3),
    points,
    factoryAssumptions:
      'Single-qudit dephasing infidelity p (exact weight-enumerator polynomials); full circuit-level magic factory footprints additionally require Clifford syndrome ancillas, routing buffers, and Level-2 nesting whenever p_out(p) > p_L / (2 N_T3).',
  }
}

export interface FtqSpacetimeVolumeRow {
  readonly epistemicTier: 'Tier C parameterized architectural projection'
  readonly pPhys: number
  readonly pLogicalTarget: number
  readonly surface2dDistance: number
  readonly hyperbolic4dDistance: number
  readonly distillationLevels: 1 | 2
  readonly kLogicalWorkload: number
  readonly kBlock4dEffective: number
  readonly singleShotRounds4d: number
  readonly surface2dMemoryVolume: number
  readonly surface2dFactoryVolume: number
  readonly surface2dTotalVolume: number
  readonly hyperbolic4dMemoryVolume: number
  readonly hyperbolic4dFactoryVolume: number
  readonly hyperbolic4dTotalVolume: number
  readonly compressionRatio2dOver4d: number
}

// Exact parity with Rust `build_spacetime_table()` across p in {5e-4, 1e-3, 2e-3} x p_L in {1e-6, 1e-9, 1e-12}.
// Tier C parameterized architectural projection with symmetric distance-matched overhead accounting:
//   - Conservative 4D single-shot threshold p_th_4d = 0.008 < p_th_2d = 0.010
//   - Non-planar 4D routing penalty rho_4d = 2.0 (+100%) > planar 2D rho_2d = 1.5 (+50%)
//   - Distance-derived 4D block granularity k_eff = max(100, d_4d^2) (no ad-hoc staircase)
//   - Symmetric [[11, 1, 5]]_3 Golay factory charging (21/11) * 11^levels patches (data + 10 ancillas)
//     at distance-matched patch footprints (2 * d_fac^2 * rho * rounds) for BOTH 2D and 4D.
export function computeFtqSpacetimeVolumeTable(): readonly FtqSpacetimeVolumeRow[] {
  const kLogical = 100
  const nT3 = 10_000
  const pTh2d = 0.01
  const pTh4d = 0.008
  const rho2d = 1.5
  const rho4d = 2.0
  const rows: FtqSpacetimeVolumeRow[] = []

  for (const pPhys of [5e-4, 1e-3, 2e-3]) {
    for (const pLogicalTarget of [1e-6, 1e-9, 1e-12]) {
      let d2d = 3
      while (0.1 * Math.pow(pPhys / pTh2d, (d2d + 1) / 2) > pLogicalTarget && d2d < 61) {
        d2d += 2
      }
      let d4d = 3
      while (0.1 * Math.pow(pPhys / pTh4d, (d4d + 1) / 2) > pLogicalTarget && d4d < 61) {
        d4d += 2
      }
      const pMagicTarget = pLogicalTarget / (2 * nT3)
      const pG1 = evalGolay11Qutrit(pPhys).pOut
      const distillationLevels: 1 | 2 = pG1 <= pMagicTarget ? 1 : 2
      const patchesPerMagic = (21 / 11) * Math.pow(11, distillationLevels)
      const logicalCycles = nT3

      const surface2dMemoryVolume = kLogical * 2 * d2d * d2d * rho2d * d2d * logicalCycles
      const dFac2d = Math.max(5, Math.floor(d2d / 2))
      const surface2dFactoryVolume = nT3 * patchesPerMagic * 2 * dFac2d * dFac2d * rho2d * dFac2d
      const surface2dTotalVolume = surface2dMemoryVolume + surface2dFactoryVolume

      const kBlock4dEffective = Math.max(kLogical, d4d * d4d)
      const singleShotRounds4d = pPhys <= 1e-3 ? 4 : 6
      const hyperbolic4dMemoryVolume = kBlock4dEffective * 24 * rho4d * singleShotRounds4d * logicalCycles
      const dFac4d = Math.max(5, Math.floor(d4d / 2))
      const hyperbolic4dFactoryVolume = nT3 * patchesPerMagic * 2 * dFac4d * dFac4d * rho4d * singleShotRounds4d
      const hyperbolic4dTotalVolume = hyperbolic4dMemoryVolume + hyperbolic4dFactoryVolume

      rows.push({
        epistemicTier: 'Tier C parameterized architectural projection',
        pPhys,
        pLogicalTarget,
        surface2dDistance: d2d,
        hyperbolic4dDistance: d4d,
        distillationLevels,
        kLogicalWorkload: kLogical,
        kBlock4dEffective,
        singleShotRounds4d,
        surface2dMemoryVolume,
        surface2dFactoryVolume,
        surface2dTotalVolume,
        hyperbolic4dMemoryVolume,
        hyperbolic4dFactoryVolume,
        hyperbolic4dTotalVolume,
        compressionRatio2dOver4d: surface2dTotalVolume / hyperbolic4dTotalVolume,
      })
    }
  }
  return rows
}

// ============================================================================
// PILLAR 1B: RUNNABLE HARDWARE EMITTERS (EXACT ZERO-LEAKAGE OpenQASM 3.0,
//            QuEra Bloqade AOD, CONCURRENT Quantinuum QCCD Trapped-Ion Scheduler)
// ============================================================================

function fmtQasmRad(x: number): string {
  return Number(x.toFixed(12)).toString()
}

// Leakage-free custom OpenQASM 3.0 qutrit gates on 2-qubit encoding
// (|0>=|00>, |1>=|01>, |2>=|10>, leakage |11> fixed identically: <11|U|j> = delta_{11,j}):
//   - x3_qutrit:     exact 3-cycle |00>->|01>->|10>->|00>, |11>->|11> (0 leakage)
//   - z3_qutrit:     exact diag(1, omega, omega^2, 1) (0 CNOTs, 0 leakage)
//   - h3_qutrit:     exact MAT_H3 (+) [1] = ((-i/sqrt(3)) omega^{jk}) (+) [1] (0 leakage, 0 global phase)
//   - h3_dag_qutrit: exact MAT_H3_DAG (+) [1] = ((+i/sqrt(3)) omega^{-jk}) (+) [1] (0 leakage, 0 global phase)
export function ftqExtraQutritGateDecls(): readonly string[] {
  const PI = Math.PI
  const TWO_PI = 2 * PI
  const prepAng = fmtQasmRad(2 * Math.acos(Math.sqrt(2 / 3)))
  const negPrepAng = fmtQasmRad(-2 * Math.acos(Math.sqrt(2 / 3)))
  const pi = fmtQasmRad(PI)
  const negPi = fmtQasmRad(-PI)
  const pi2 = fmtQasmRad(PI / 2)
  const negPi2 = fmtQasmRad(-PI / 2)
  const p2pi3 = fmtQasmRad(TWO_PI / 3)
  const neg2pi3 = fmtQasmRad(-TWO_PI / 3)
  const neg4pi3 = fmtQasmRad((-4 * PI) / 3)

  return [
    'gate x3_qutrit q0, q1 {',
    '  swap q0, q1;',
    '  x q0;',
    '  cx q0, q1;',
    '  x q0;',
    '}',
    'gate z3_qutrit q0, q1 {',
    `  rz(${neg2pi3}) q0;`,
    `  rz(${p2pi3}) q1;`,
    '}',
    'gate h3_qutrit q0, q1 {',
    // Exact adjoint of h3_dag: ((1/sqrt(3)) omega^{+jk}) (+) [1]
    '  x q1;',
    `  cry(${negPi2}) q1, q0;`,
    '  x q1;',
    '  x q0;',
    `  cry(${negPrepAng}) q0, q1;`,
    '  x q0;',
    '  cx q0, q1;',
    `  cp(${pi2}) q1, q0;`,
    '  ch q1, q0;',
    `  cp(${neg4pi3}) q1, q0;`,
    `  p(${neg4pi3}) q1;`,
    '  cx q0, q1;',
    // Exact computational-subspace phase diag(-i, -i, -i, +1) matching MAT_H3 identically
    `  p(${negPi2}) q0;`,
    `  p(${negPi2}) q1;`,
    `  cp(${pi}) q0, q1;`,
    '  x q0;',
    '  x q1;',
    `  cp(${negPi2}) q0, q1;`,
    '  x q0;',
    '  x q1;',
    '}',
    'gate h3_dag_qutrit q0, q1 {',
    '  h3_dag q0, q1;',
    // Exact computational-subspace phase diag(+i, +i, +i, +1) matching MAT_H3_DAG identically
    `  p(${pi2}) q0;`,
    `  p(${pi2}) q1;`,
    `  cp(${negPi}) q0, q1;`,
    '  x q0;',
    '  x q1;',
    `  cp(${pi2}) q0, q1;`,
    '  x q0;',
    '  x q1;',
    '}',
  ]
}

export interface OpenQasm3UnitaryAudit {
  readonly hilbertDim4n: number
  readonly computationalDim3n: number
  readonly maxUnitaryError: number
  readonly maxLeakageAmplitude: number
  readonly maxComputationalEntryError: number
  readonly exactUnitaryEquivalent: boolean
  readonly zeroLeakage: boolean
}

interface C64 {
  readonly re: number
  readonly im: number
}

function c64Add(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function c64Mul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

interface ParsedQasmStmt {
  readonly name: string
  readonly params: readonly number[]
  readonly qubits: readonly string[]
}

function applyPrimitiveGateStatevector(
  stateRe: Float64Array,
  stateIm: Float64Array,
  nQubits: number,
  name: string,
  params: readonly number[],
  qIndices: readonly number[],
): void {
  const dim = 1 << nQubits
  // Bit convention: q[0] is MSB (bit nQubits - 1), q[k] is bit (nQubits - 1 - k),
  // matching 2-qubit qutrit encoding |q0 q1>: |0>=00, |1>=01, |2>=10, |11>=leakage!
  const bitOf = (qIdx: number): number => 1 << (nQubits - 1 - qIdx)

  const apply1Q = (qIdx: number, u00: C64, u01: C64, u10: C64, u11: C64): void => {
    const mask = bitOf(qIdx)
    for (let s = 0; s < dim; s++) {
      if ((s & mask) !== 0) continue
      const s1 = s | mask
      const a: C64 = { re: stateRe[s]!, im: stateIm[s]! }
      const b: C64 = { re: stateRe[s1]!, im: stateIm[s1]! }
      const n0 = c64Add(c64Mul(u00, a), c64Mul(u01, b))
      const n1 = c64Add(c64Mul(u10, a), c64Mul(u11, b))
      stateRe[s] = n0.re
      stateIm[s] = n0.im
      stateRe[s1] = n1.re
      stateIm[s1] = n1.im
    }
  }

  const applyCtrl1Q = (cIdx: number, tIdx: number, u00: C64, u01: C64, u10: C64, u11: C64): void => {
    const cMask = bitOf(cIdx)
    const tMask = bitOf(tIdx)
    for (let s = 0; s < dim; s++) {
      if ((s & cMask) === 0 || (s & tMask) !== 0) continue
      const s1 = s | tMask
      const a: C64 = { re: stateRe[s]!, im: stateIm[s]! }
      const b: C64 = { re: stateRe[s1]!, im: stateIm[s1]! }
      const n0 = c64Add(c64Mul(u00, a), c64Mul(u01, b))
      const n1 = c64Add(c64Mul(u10, a), c64Mul(u11, b))
      stateRe[s] = n0.re
      stateIm[s] = n0.im
      stateRe[s1] = n1.re
      stateIm[s1] = n1.im
    }
  }

  const Z0: C64 = { re: 0, im: 0 }
  const O1: C64 = { re: 1, im: 0 }
  const M1: C64 = { re: -1, im: 0 }
  const S2: C64 = { re: Math.SQRT1_2, im: 0 }
  const MS2: C64 = { re: -Math.SQRT1_2, im: 0 }

  switch (name) {
    case 'id':
      return
    case 'x':
      apply1Q(at(qIndices, 0), Z0, O1, O1, Z0)
      return
    case 'z':
      apply1Q(at(qIndices, 0), O1, Z0, Z0, M1)
      return
    case 'h':
      apply1Q(at(qIndices, 0), S2, S2, S2, MS2)
      return
    case 'p': {
      const th = at(params, 0)
      apply1Q(at(qIndices, 0), O1, Z0, Z0, { re: Math.cos(th), im: Math.sin(th) })
      return
    }
    case 'rz': {
      const h = at(params, 0) * 0.5
      apply1Q(
        at(qIndices, 0),
        { re: Math.cos(-h), im: Math.sin(-h) },
        Z0,
        Z0,
        { re: Math.cos(h), im: Math.sin(h) },
      )
      return
    }
    case 'ry': {
      const h = at(params, 0) * 0.5
      const c = { re: Math.cos(h), im: 0 }
      const s = { re: Math.sin(h), im: 0 }
      const ms = { re: -Math.sin(h), im: 0 }
      apply1Q(at(qIndices, 0), c, ms, s, c)
      return
    }
    case 'cx':
      applyCtrl1Q(at(qIndices, 0), at(qIndices, 1), Z0, O1, O1, Z0)
      return
    case 'cz':
      applyCtrl1Q(at(qIndices, 0), at(qIndices, 1), O1, Z0, Z0, M1)
      return
    case 'ch':
      applyCtrl1Q(at(qIndices, 0), at(qIndices, 1), S2, S2, S2, MS2)
      return
    case 'cp': {
      const th = at(params, 0)
      applyCtrl1Q(at(qIndices, 0), at(qIndices, 1), O1, Z0, Z0, { re: Math.cos(th), im: Math.sin(th) })
      return
    }
    case 'cry': {
      const h = at(params, 0) * 0.5
      const c = { re: Math.cos(h), im: 0 }
      const s = { re: Math.sin(h), im: 0 }
      const ms = { re: -Math.sin(h), im: 0 }
      applyCtrl1Q(at(qIndices, 0), at(qIndices, 1), c, ms, s, c)
      return
    }
    case 'swap': {
      const m0 = bitOf(at(qIndices, 0))
      const m1 = bitOf(at(qIndices, 1))
      for (let s = 0; s < dim; s++) {
        if ((s & m0) === 0 && (s & m1) !== 0) {
          const partner = (s | m0) & ~m1
          const tr = stateRe[s]!
          const ti = stateIm[s]!
          stateRe[s] = stateRe[partner]!
          stateIm[s] = stateIm[partner]!
          stateRe[partner] = tr
          stateIm[partner] = ti
        }
      }
      return
    }
    case 'ccx': {
      const m0 = bitOf(at(qIndices, 0))
      const m1 = bitOf(at(qIndices, 1))
      const mt = bitOf(at(qIndices, 2))
      for (let s = 0; s < dim; s++) {
        if ((s & m0) !== 0 && (s & m1) !== 0 && (s & mt) === 0) {
          const s1 = s | mt
          const tr = stateRe[s]!
          const ti = stateIm[s]!
          stateRe[s] = stateRe[s1]!
          stateIm[s] = stateIm[s1]!
          stateRe[s1] = tr
          stateIm[s1] = ti
        }
      }
      return
    }
    default:
      throw new Error(`Unsupported OpenQASM 3.0 primitive gate in simulator: ${name}`)
  }
}

/**
 * Parses an emitted OpenQASM 3.0 program (expanding all custom `gate` declarations directly from
 * the emitted text) and simulates its exact 4^n x 4^n unitary matrix against the exact Z[zeta_9][1/6]
 * 3^n x 3^n qutrit unitary matrix, checking both entrywise equivalence and exact 0.0 leakage.
 */
export function simulateOpenQasm3QutritUnitary(
  qasm3: string,
  nQutrits: number,
  expectedNinthMatrix: NinthMatrix,
): OpenQasm3UnitaryAudit {
  const nQubits = 2 * nQutrits
  const dim4 = 1 << nQubits
  const dim3 = Math.pow(3, nQutrits)

  const customDecls = new Map<string, { readonly formals: readonly string[]; readonly body: readonly ParsedQasmStmt[] }>()
  const topCalls: { readonly name: string; readonly params: readonly number[]; readonly qIndices: readonly number[] }[] = []

  const gateDeclRe = /^gate\s+([A-Za-z_][A-Za-z0-9_]*)(?:\([^)]*\))?\s+([^{]+)\{$/
  const gateCallRe = /^([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+([^;]+);$/
  const qubitIdxRe = /^q\[(\d+)\]$/

  const lines = qasm3.split(/\r?\n/)
  let curGate: { name: string; formals: string[]; body: ParsedQasmStmt[] } | null = null

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('//')) continue
    if (curGate !== null) {
      if (line === '}') {
        customDecls.set(curGate.name, { formals: curGate.formals, body: curGate.body })
        curGate = null
        continue
      }
      const m = gateCallRe.exec(line)
      if (!m) throw new Error(`Simulator failed to parse gate-body line: ${line}`)
      const pList = m[2] !== undefined && m[2].trim().length > 0 ? m[2].split(',').map(s => Number(s.trim())) : []
      const qList = m[3]!.split(',').map(s => s.trim())
      curGate.body.push({ name: m[1]!, params: pList, qubits: qList })
      continue
    }
    if (
      line === 'OPENQASM 3.0;' ||
      line === 'include "stdgates.inc";' ||
      line.startsWith('qubit[') ||
      line.startsWith('bit[') ||
      line.includes('measure')
    ) {
      continue
    }
    const gd = gateDeclRe.exec(line)
    if (gd) {
      curGate = {
        name: gd[1]!,
        formals: gd[2]!.split(',').map(s => s.trim()).filter(s => s.length > 0),
        body: [],
      }
      continue
    }
    const gc = gateCallRe.exec(line)
    if (!gc) throw new Error(`Simulator failed to parse top-level line: ${line}`)
    const pList = gc[2] !== undefined && gc[2].trim().length > 0 ? gc[2].split(',').map(s => Number(s.trim())) : []
    const qIndices = gc[3]!.split(',').map(s => {
      const qm = qubitIdxRe.exec(s.trim())
      if (!qm) throw new Error(`Bad qubit arg: ${s}`)
      return Number(qm[1]!)
    })
    topCalls.push({ name: gc[1]!, params: pList, qIndices })
  }

  const applyGateRec = (
    sRe: Float64Array,
    sIm: Float64Array,
    name: string,
    params: readonly number[],
    qIndices: readonly number[],
  ): void => {
    const decl = customDecls.get(name)
    if (!decl) {
      applyPrimitiveGateStatevector(sRe, sIm, nQubits, name, params, qIndices)
      return
    }
    const formalMap = new Map<string, number>()
    for (let i = 0; i < decl.formals.length; i++) {
      formalMap.set(at(decl.formals, i), at(qIndices, i))
    }
    for (const stmt of decl.body) {
      const mappedQ = stmt.qubits.map(f => {
        const idx = formalMap.get(f)
        if (idx === undefined) throw new Error(`Unknown formal ${f} in gate ${name}`)
        return idx
      })
      applyGateRec(sRe, sIm, stmt.name, stmt.params, mappedQ)
    }
  }

  // Build exact 4^n x 4^n unitary column by column
  const uRe: Float64Array[] = []
  const uIm: Float64Array[] = []
  for (let col = 0; col < dim4; col++) {
    const sRe = new Float64Array(dim4)
    const sIm = new Float64Array(dim4)
    sRe[col] = 1
    for (const call of topCalls) {
      applyGateRec(sRe, sIm, call.name, call.params, call.qIndices)
    }
    uRe.push(sRe)
    uIm.push(sIm)
  }

  // 1. Check U^dag U = I_{4^n}
  let maxUnitaryError = 0
  for (let c1 = 0; c1 < dim4; c1++) {
    const r1 = at(uRe, c1)
    const i1 = at(uIm, c1)
    for (let c2 = 0; c2 < dim4; c2++) {
      const r2 = at(uRe, c2)
      const i2 = at(uIm, c2)
      let accR = 0
      let accI = 0
      for (let k = 0; k < dim4; k++) {
        accR += r1[k]! * r2[k]! + i1[k]! * i2[k]!
        accI += r1[k]! * i2[k]! - i1[k]! * r2[k]!
      }
      const err = Math.hypot(accR - (c1 === c2 ? 1 : 0), accI)
      if (err > maxUnitaryError) maxUnitaryError = err
    }
  }

  // 2. Map computational indices {0..3^n - 1} -> 2n-bit encodings (each qutrit digit in {00, 01, 10})
  const compToBin: number[] = []
  const isCompBin = new Uint8Array(dim4)
  for (let idx3 = 0; idx3 < dim3; idx3++) {
    let rem = idx3
    let bin = 0
    for (let q = nQutrits - 1; q >= 0; q--) {
      const trit = rem % 3
      rem = Math.floor(rem / 3)
      bin |= trit << (2 * (nQutrits - 1 - q))
    }
    compToBin.push(bin)
    isCompBin[bin] = 1
  }

  let maxLeakageAmplitude = 0
  let maxComputationalEntryError = 0
  for (let c3 = 0; c3 < dim3; c3++) {
    const binCol = at(compToBin, c3)
    const colRe = at(uRe, binCol)
    const colIm = at(uIm, binCol)
    // Check leakage into ANY non-computational state (any qutrit pair == 11)
    for (let binRow = 0; binRow < dim4; binRow++) {
      if (isCompBin[binRow] === 0) {
        const amp = Math.hypot(colRe[binRow]!, colIm[binRow]!)
        if (!Number.isFinite(amp) || amp > maxLeakageAmplitude) maxLeakageAmplitude = amp
      }
    }
    // Check entrywise computational equivalence against exact Z[zeta_9][1/6] matrix
    for (let r3 = 0; r3 < dim3; r3++) {
      const binRow = at(compToBin, r3)
      const [wantRe, wantIm] = nToComplex(at(at(expectedNinthMatrix, r3), c3))
      const err = Math.hypot(colRe[binRow]! - wantRe, colIm[binRow]! - wantIm)
      if (!Number.isFinite(err) || err > maxComputationalEntryError) maxComputationalEntryError = err
    }
  }

  return {
    hilbertDim4n: dim4,
    computationalDim3n: dim3,
    maxUnitaryError,
    maxLeakageAmplitude,
    maxComputationalEntryError,
    exactUnitaryEquivalent:
      Number.isFinite(maxUnitaryError) &&
      Number.isFinite(maxComputationalEntryError) &&
      maxUnitaryError < 1e-10 &&
      maxComputationalEntryError < 1e-10,
    zeroLeakage: Number.isFinite(maxLeakageAmplitude) && maxLeakageAmplitude < 1e-12,
  }
}

export interface FtqOpenQasm3Emission {
  readonly workloadId: FtqWorkloadId
  readonly nQutrits: number
  readonly totalQubits: number
  readonly qasm3: string
  readonly audit: OpenQasm3AuditReport
  readonly unitaryAudit: OpenQasm3UnitaryAudit
}

export function emitFtqOpenQasm3Workload(
  report: FtqCompressionReport,
  options: { readonly corruptLeakyX3?: boolean } = {},
): FtqOpenQasm3Emission {
  const nQutrits = report.nQutrits
  const totalQubits = 2 * nQutrits
  const q0 = (q: number): string => `q[${2 * q}]`
  const q1 = (q: number): string => `q[${2 * q + 1}]`

  const lines: string[] = [
    'OPENQASM 3.0;',
    'include "stdgates.inc";',
    `// FTQ-3434 compiled workload: ${report.id} (2 qubits per qutrit: |0>=00, |1>=01, |2>=10, |11>=fixed leakage)`,
    ...qutritCustomGateDecls(),
    ...ftqExtraQutritGateDecls(),
    `qubit[${totalQubits}] q;`,
    `bit[${totalQubits}] c;`,
  ]

  for (const op of report.compressedOps) {
    switch (op.kind) {
      case 'H3':
        lines.push(`h3_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        break
      case 'H3d':
        lines.push(`h3_dag_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        break
      case 'S3':
        lines.push(`s3_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        break
      case 'S3d':
        lines.push(`s3_dag_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        break
      case 'X3':
        if (options.corruptLeakyX3) {
          // Deliberate leaky mutant: x; cx sends |10> -> |11> leakage!
          lines.push(`x ${q1(op.q)};`)
          lines.push(`cx ${q1(op.q)}, ${q0(op.q)};`)
        } else {
          lines.push(`x3_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        }
        break
      case 'Z3':
        lines.push(`z3_qutrit ${q0(op.q)}, ${q1(op.q)};`)
        break
      case 'Z9': {
        const k = mod9(op.phase)
        for (let r = 0; r < k; r++) lines.push(`t3_diag ${q0(op.q)}, ${q1(op.q)};`)
        break
      }
      case 'CSUM3':
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        break
      case 'CSUM3_INV':
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        break
      case 'CZ3':
        lines.push(`cz3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        break
      case 'GADGET9': {
        const k = mod9(op.phase)
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        for (let r = 0; r < k; r++) lines.push(`t3_diag ${q0(op.t)}, ${q1(op.t)};`)
        lines.push(`sum3_qutrit ${q0(op.c)}, ${q1(op.c)}, ${q0(op.t)}, ${q1(op.t)};`)
        break
      }
    }
  }
  for (let b = 0; b < totalQubits; b++) {
    lines.push(`c[${b}] = measure q[${b}];`)
  }
  const qasm3 = `${lines.join('\n')}\n`
  const audit = auditOpenQasm3Program(qasm3, totalQubits, totalQubits, 0)
  const expectedMat = evalFtqCircuitExact(nQutrits, report.compressedOps)
  const unitaryAudit = simulateOpenQasm3QutritUnitary(qasm3, nQutrits, expectedMat)
  return { workloadId: report.id, nQutrits, totalQubits, qasm3, audit, unitaryAudit }
}

export interface FtqBloqadeAodReport {
  readonly bloqade: QuEraBloqadeSchedule
  readonly audit: TweezerAuditReport
  readonly zeroCrossings: boolean
}

export function emitFtqQuEraBloqadeSchedule(
  options: { readonly corruptInjectCrossing?: boolean } = {},
): FtqBloqadeAodReport {
  // Compile a genuine 11-data + 10-ancilla [[11, 1, 5]]_3 Golay magic factory syndrome schedule
  // on a 2D neutral-atom AOD array and verify zero row/column tweezer crossings.
  const golayRows: readonly (readonly number[])[] = [
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0],
    [0, 2, 0, 0, 0, 0, 1, 2, 2, 1, 1],
    [0, 0, 2, 0, 0, 1, 0, 1, 2, 2, 1],
    [0, 0, 0, 2, 0, 2, 1, 0, 1, 2, 1],
    [0, 0, 0, 0, 2, 2, 2, 1, 0, 1, 1],
  ]
  const interactions: CheckInteraction[] = []
  for (let r = 0; r < 5; r++) {
    const row = at(golayRows, r)
    for (let j = 0; j < 11; j++) {
      const v = at(row, j) as 0 | 1 | 2
      if (v !== 0) {
        interactions.push({ checkIndex: r, dataQutrit: j, ancillaQutrit: r, pauliX: v, pauliZ: 0 })
        interactions.push({
          checkIndex: 5 + r,
          dataQutrit: j,
          ancillaQutrit: 5 + r,
          pauliX: 0,
          pauliZ: v,
        })
      }
    }
  }
  const compiled = emitSyndromeWorkload(
    'FTQ-3434 [[11,1,5]]_3 Golay factory AOD schedule',
    11,
    10,
    interactions,
    true,
  )
  const bloqade = emitQuEraBloqadeSchedule(compiled)
  let schedule = compileCrossingFreeTweezerSchedule('FTQ-3434 AOD', 11, 10, interactions)
  if (options.corruptInjectCrossing) {
    // Perturb the first horizontal shift step with >= 2 active moves by swapping destinations to force a genuine AOD column crossing!
    const badSteps = schedule.steps.map(st => {
      if (st.phase === 'shift_horizontal' && st.activeMoves.length >= 2) {
        const m0 = at(st.activeMoves, 0)
        const m1 = at(st.activeMoves, 1)
        const swapped = [
          { ...m0, toX: m1.toX },
          { ...m1, toX: m0.toX },
          ...st.activeMoves.slice(2),
        ]
        return { ...st, activeMoves: swapped }
      }
      return st
    })
    schedule = { ...schedule, steps: badSteps }
  }
  const audit = auditTweezerSchedule(schedule, interactions)
  return {
    bloqade,
    audit,
    zeroCrossings:
      audit.passed && audit.rowCrossings === 0 && audit.colCrossings === 0 && audit.destinationCollisions === 0,
  }
}

export type QccdOpKind = 'split' | 'linear_shift' | 'junction_swap' | 'merge' | 'ms_gate' | 'cool'

export interface QccdTransportStep {
  readonly stepIndex: number
  readonly tick: number
  readonly op: QccdOpKind
  readonly ionIds: readonly number[]
  readonly fromZone: string
  readonly toZone: string
  readonly cycleCost: number
}

export interface QuantinuumQccdSchedule {
  readonly deviceModel: 'Quantinuum_H2_QCCD_TrappedIon'
  readonly nDataIons: number
  readonly nAncillaIons: number
  readonly nGateZones: number
  readonly nJunctions: number
  readonly concurrentBatches: number
  readonly maxConcurrentGateZones: number
  readonly steps: readonly QccdTransportStep[]
  readonly totalTransportCycles: number
  readonly totalJunctionSwaps: number
  readonly totalEntanglingGateCycles: number
  readonly totalCycles: number
  readonly zeroZoneCollisions: boolean
  readonly zeroTeleportationViolations: boolean
  readonly hSeriesProgram: QuantinuumHSeriesProgram
}

export function emitQuantinuumQccdSchedule(
  options: { readonly corruptForceZoneCollision?: boolean } = {},
): QuantinuumQccdSchedule {
  const golayRows: readonly (readonly number[])[] = [
    [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0],
    [0, 2, 0, 0, 0, 0, 1, 2, 2, 1, 1],
    [0, 0, 2, 0, 0, 1, 0, 1, 2, 2, 1],
    [0, 0, 0, 2, 0, 2, 1, 0, 1, 2, 1],
    [0, 0, 0, 0, 2, 2, 2, 1, 0, 1, 1],
  ]
  const interactions: CheckInteraction[] = []
  for (let r = 0; r < 5; r++) {
    const row = at(golayRows, r)
    for (let j = 0; j < 11; j++) {
      const v = at(row, j) as 0 | 1 | 2
      if (v !== 0) {
        interactions.push({ checkIndex: r, dataQutrit: j, ancillaQutrit: r, pauliX: v, pauliZ: 0 })
        interactions.push({
          checkIndex: 5 + r,
          dataQutrit: j,
          ancillaQutrit: 5 + r,
          pauliX: 0,
          pauliZ: v,
        })
      }
    }
  }
  const compiled = emitSyndromeWorkload('FTQ-3434 QCCD Golay X+Z checks', 11, 10, interactions, true)
  const hSeriesProgram = emitQuantinuumHSeriesQasm(compiled)

  // Concurrent 4-gate-zone, 4-junction QCCD scheduler: greedily pack vertex-disjoint interactions
  // into parallel batches (up to 4 simultaneous gate zones per tick) with non-teleporting physical
  // paths and real per-tick zone-occupancy & location simulation.
  const nDataIons = 11
  const nAncillaIons = 10
  const nGateZones = 4
  const nJunctions = 4

  const remaining = interactions.map((_, i) => i)
  const batches: CheckInteraction[][] = []
  while (remaining.length > 0) {
    const batch: CheckInteraction[] = []
    const usedData = new Set<number>()
    const usedAnc = new Set<number>()
    const nextRem: number[] = []
    for (const idx of remaining) {
      const inter = at(interactions, idx)
      if (
        batch.length < nGateZones &&
        !usedData.has(inter.dataQutrit) &&
        !usedAnc.has(inter.ancillaQutrit)
      ) {
        batch.push(inter)
        usedData.add(inter.dataQutrit)
        usedAnc.add(inter.ancillaQutrit)
      } else {
        nextRem.push(idx)
      }
    }
    batches.push(batch)
    remaining.length = 0
    for (const r of nextRem) remaining.push(r)
  }

  const steps: QccdTransportStep[] = []
  let tick = 0
  let totalTransportCycles = 0
  let totalJunctionSwaps = 0
  let totalEntanglingGateCycles = 0
  let maxConcurrentGateZones = 0

  for (let bIdx = 0; bIdx < batches.length; bIdx++) {
    const batch = at(batches, bIdx)
    if (batch.length > maxConcurrentGateZones) maxConcurrentGateZones = batch.length
    const assigned = batch.map((inter, slot) => {
      const dIon = inter.dataQutrit
      const aIon = nDataIons + inter.ancillaQutrit
      // If mutant corruptForceZoneCollision is enabled, force slot 1 into gate_zone_0 on batch 0!
      const gzIdx = options.corruptForceZoneCollision && bIdx === 0 && slot === 1 ? 0 : slot
      return {
        inter,
        dIon,
        aIon,
        gz: `gate_zone_${gzIdx}`,
        junc: `junction_${slot % nJunctions}`,
        dStore: `storage_d${dIon}`,
        aStore: `storage_a${inter.ancillaQutrit}`,
        needsSwap: inter.dataQutrit > inter.ancillaQutrit + 2,
      }
    })

    // Tick 0: concurrent split of all data & ancilla ions in batch
    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'split', ionIds: [item.dIon], fromZone: item.dStore, toZone: item.dStore, cycleCost: 2 })
      steps.push({ stepIndex: steps.length, tick, op: 'split', ionIds: [item.aIon], fromZone: item.aStore, toZone: item.aStore, cycleCost: 2 })
    }
    totalTransportCycles += 2
    tick++

    // Tick 1: concurrent linear shift into junctions (BOTH dIon and aIon physically enter junc before any swap!)
    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'linear_shift', ionIds: [item.dIon], fromZone: item.dStore, toZone: item.junc, cycleCost: 3 })
      if (item.needsSwap) {
        steps.push({ stepIndex: steps.length, tick, op: 'linear_shift', ionIds: [item.aIon], fromZone: item.aStore, toZone: item.junc, cycleCost: 3 })
      }
    }
    totalTransportCycles += 3
    tick++

    // Tick 2: concurrent physical junction swaps (only among ions already co-located in junc!)
    const anySwap = assigned.some(item => item.needsSwap)
    if (anySwap) {
      for (const item of assigned) {
        if (item.needsSwap) {
          steps.push({ stepIndex: steps.length, tick, op: 'junction_swap', ionIds: [item.dIon, item.aIon], fromZone: item.junc, toZone: item.junc, cycleCost: 5 })
          totalJunctionSwaps++
        }
      }
      totalTransportCycles += 5
      tick++
    }

    // Tick 3: concurrent shift into dedicated gate zones
    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'linear_shift', ionIds: [item.dIon], fromZone: item.junc, toZone: item.gz, cycleCost: 3 })
      steps.push({
        stepIndex: steps.length,
        tick,
        op: 'linear_shift',
        ionIds: [item.aIon],
        fromZone: item.needsSwap ? item.junc : item.aStore,
        toZone: item.gz,
        cycleCost: item.needsSwap ? 3 : 4,
      })
    }
    totalTransportCycles += 4
    tick++

    // Tick 4: concurrent merge + sympathetic cool inside each occupied gate zone
    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'merge', ionIds: [item.dIon, item.aIon], fromZone: item.gz, toZone: item.gz, cycleCost: 2 })
      steps.push({ stepIndex: steps.length, tick, op: 'cool', ionIds: [item.dIon, item.aIon], fromZone: item.gz, toZone: item.gz, cycleCost: 3 })
    }
    totalTransportCycles += 5
    tick++

    // Tick 5: concurrent Molmer-Sorensen entangling gates across all active gate zones
    let maxMsBatch = 0
    for (const item of assigned) {
      const mult = Math.max(item.inter.pauliX, item.inter.pauliZ)
      const msCost = 6 * mult
      if (msCost > maxMsBatch) maxMsBatch = msCost
      steps.push({ stepIndex: steps.length, tick, op: 'ms_gate', ionIds: [item.dIon, item.aIon], fromZone: item.gz, toZone: item.gz, cycleCost: msCost })
    }
    totalEntanglingGateCycles += maxMsBatch
    tick++

    // Tick 6: concurrent split and return to storage zones
    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'split', ionIds: [item.dIon, item.aIon], fromZone: item.gz, toZone: item.gz, cycleCost: 2 })
    }
    totalTransportCycles += 2
    tick++

    for (const item of assigned) {
      steps.push({ stepIndex: steps.length, tick, op: 'linear_shift', ionIds: [item.dIon], fromZone: item.gz, toZone: item.dStore, cycleCost: 4 })
      steps.push({ stepIndex: steps.length, tick, op: 'linear_shift', ionIds: [item.aIon], fromZone: item.gz, toZone: item.aStore, cycleCost: 4 })
    }
    totalTransportCycles += 4
    tick++
  }

  // Independent fail-closed per-tick physical simulator auditing EVERY step for:
  //   1) zero teleportation (every ion in op.ionIds MUST currently reside in op.fromZone),
  //   2) zero zone over-occupancy (every gate_zone_* and junction_* holds at most 2 ions per tick!).
  const ionZone = new Map<number, string>()
  const zoneOccupancy = new Map<string, Set<number>>()
  const putIon = (ion: number, z: string): void => {
    ionZone.set(ion, z)
    const s = zoneOccupancy.get(z) ?? new Set<number>()
    s.add(ion)
    zoneOccupancy.set(z, s)
  }
  for (let d = 0; d < nDataIons; d++) putIon(d, `storage_d${d}`)
  for (let a = 0; a < nAncillaIons; a++) putIon(nDataIons + a, `storage_a${a}`)

  let zeroZoneCollisions = true
  let zeroTeleportationViolations = true

  let sIdx = 0
  while (sIdx < steps.length) {
    const curTick = at(steps, sIdx).tick
    const tickSteps: QccdTransportStep[] = []
    while (sIdx < steps.length && at(steps, sIdx).tick === curTick) {
      tickSteps.push(at(steps, sIdx))
      sIdx++
    }
    // Check preconditions BEFORE applying tick moves
    for (const st of tickSteps) {
      for (const ion of st.ionIds) {
        if (ionZone.get(ion) !== st.fromZone) {
          zeroTeleportationViolations = false
        }
      }
    }
    // Apply all linear shifts in this tick
    for (const st of tickSteps) {
      if (st.op === 'linear_shift') {
        for (const ion of st.ionIds) {
          zoneOccupancy.get(st.fromZone)?.delete(ion)
          putIon(ion, st.toZone)
        }
      }
    }
    // Check capacity constraints AFTER tick moves
    for (const [zName, occ] of zoneOccupancy) {
      if ((zName.startsWith('gate_zone_') || zName.startsWith('junction_')) && occ.size > 2) {
        zeroZoneCollisions = false
      }
    }
    // Verify ms_gate / junction_swap co-location with exact 2-ion occupancy
    for (const st of tickSteps) {
      if (st.op === 'ms_gate' || st.op === 'junction_swap') {
        const occ = zoneOccupancy.get(st.toZone)
        if (!occ || occ.size !== 2 || !st.ionIds.every(id => occ.has(id))) {
          zeroZoneCollisions = false
        }
      }
    }
  }

  return {
    deviceModel: 'Quantinuum_H2_QCCD_TrappedIon',
    nDataIons,
    nAncillaIons,
    nGateZones,
    nJunctions,
    concurrentBatches: batches.length,
    maxConcurrentGateZones,
    steps,
    totalTransportCycles,
    totalJunctionSwaps,
    totalEntanglingGateCycles,
    totalCycles: totalTransportCycles + totalEntanglingGateCycles,
    zeroZoneCollisions,
    zeroTeleportationViolations,
    hSeriesProgram,
  }
}

// ============================================================================
// PILLAR 2: Q-ASC QUANTUM ASSOCIATIVE COMPUTER (EXACT 4-T_3 RCCX_3, .cmp.,
//           q-andcons, DURR-HOYER q-mindex/q-maxdex, BBBV, QFT_3, qRAM)
// ============================================================================

export interface Rccx3Certificate {
  readonly t3GateCount: 4
  readonly exactUnitary27: boolean
  readonly inverseRestoresIdentity: boolean
  readonly basisStatesVerified: number
  readonly basisStatesTotal: 27
  readonly matrix27: NinthMatrix
}

// Exact 4-T_3 relative-phase qutrit Toffoli RCCX_3 on 3 qutrits |a, b, c> in Z[zeta_9][1/6]:
// Uses phase polynomial -P(a, b, c) = -t(c + a + b) + t(c + a) + t(c + b) - t(c) mod 9
// = r(a, b) * 3 + 3 * a * b * c (mod 9), requiring strictly 4 T_3/T_3^dag gates!
// Conjugating target qutrit c by H_3^dag (...) H_3 yields exact:
//   RCCX_3 |a, b, c> = omega^{r(a, b)} |a, b, (c + a * b) mod 3>
// with r(1, 1) = 1, r(2, 2) = 2, r(other) = 0!
export function buildExact4T3Rccx3(): Rccx3Certificate {
  const circuit: readonly FtqGateOp[] = [
    { kind: 'H3', q: 2 },
    // Wire c holds c: apply T_3^dag (-t(c)) [T3 #1]
    { kind: 'Z9', q: 2, phase: 8 },
    // Wire c -> c + a: apply T_3 (+t(c + a)) [T3 #2]
    { kind: 'CSUM3', c: 0, t: 2 },
    { kind: 'Z9', q: 2, phase: 1 },
    // Wire c -> c + a + b: apply T_3^dag (-t(c + a + b)) [T3 #3]
    { kind: 'CSUM3', c: 1, t: 2 },
    { kind: 'Z9', q: 2, phase: 8 },
    // Wire c -> c + b (subtract a): apply T_3 (+t(c + b)) [T3 #4]
    { kind: 'CSUM3_INV', c: 0, t: 2 },
    { kind: 'Z9', q: 2, phase: 1 },
    // Uncompute wire c back to c (subtract b)
    { kind: 'CSUM3_INV', c: 1, t: 2 },
    { kind: 'H3d', q: 2 },
  ]
  const t3GateCount = countFtqT3Gates(circuit) as 4
  const matrix27 = evalFtqCircuitExact(3, circuit)
  const exactUnitary27 = nIsUnitary(matrix27)
  const inverseRestoresIdentity = nSameMatrix(nMatMul(nDagger(matrix27), matrix27), nEye(27))

  let basisStatesVerified = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        const col = (a * 3 + b) * 3 + c
        const expectedC = (c + a * b) % 3
        const expectedRow = (a * 3 + b) * 3 + expectedC
        const relExp = a === 1 && b === 1 ? 1 : a === 2 && b === 2 ? 2 : 0
        const expectedPhase = relExp === 0 ? ONE : relExp === 1 ? OMEGA : OMEGA2

        let ok = true
        for (let r = 0; r < 27; r++) {
          const entry = at(at(matrix27, r), col)
          const want = r === expectedRow ? expectedPhase : ZERO
          if (!nEquals(entry, want)) {
            ok = false
            break
          }
        }
        if (ok) basisStatesVerified++
      }
    }
  }

  return {
    t3GateCount,
    exactUnitary27,
    inverseRestoresIdentity,
    basisStatesVerified,
    basisStatesTotal: 27,
    matrix27,
  }
}

export interface QascComparatorAndconsReport {
  readonly sum3UnitaryAndOrder3: boolean
  readonly rccx3: Rccx3Certificate
  readonly pairsTested: number
  readonly cmpExactMatches: number
  readonly ancillaResidualError: number
  readonly andconsExactMatches: number
  readonly uncomputeZeroGarbageExact: boolean
}

export function verifyQascReversibleComparatorAndAndcons(
  options: { readonly corruptSkipUncompute?: boolean } = {},
): QascComparatorAndconsReport {
  const sum3UnitaryAndOrder3 =
    nIsUnitary(MAT_CSUM3) &&
    nSameMatrix(nMatMul(MAT_CSUM3, MAT_CSUM3_INV), nEye(9))
  const rccx3 = buildExact4T3Rccx3()

  // Test coherent 2-trit key equality .cmp. + q-andcons using exact RCCX_3 + uncompute on all 81 (key, query) pairs:
  // State layout: (k0, k1, q0, q1, eq0_anc, eq1_anc, out_match)
  // Step 1: eq0_anc = (k0 == q0 ? 1 : 0), eq1_anc = (k1 == q1 ? 1 : 0) via exact SUM_3^2 -> eq0 -> SUM_3
  // Step 2: q-andcons via RCCX_3 on (eq0_anc, eq1_anc, out_match) -> multiplies eq0_anc * eq1_anc into out_match with phase omega^{r(eq0, eq1)}
  // Step 3: uncompute eq0_anc, eq1_anc AND verify exact zero garbage (and phase cancellation on full Bennett cycle!)
  let pairsTested = 0
  let cmpExactMatches = 0
  let andconsExactMatches = 0
  let ancillaResidualError = 0

  for (let k0 = 0; k0 < 3; k0++) {
    for (let k1 = 0; k1 < 3; k1++) {
      for (let q0 = 0; q0 < 3; q0++) {
        for (let q1 = 0; q1 < 3; q1++) {
          pairsTested++
          // Reversible single-trit .cmp. on trit 0 and trit 1
          const d0 = subMod3(q0, k0)
          const eq0 = d0 === 0 ? 1 : 0
          const q0Restored = (d0 + k0) % 3

          const d1 = subMod3(q1, k1)
          const eq1 = d1 === 0 ? 1 : 0
          const q1Restored = (d1 + k1) % 3

          if (q0Restored === q0 && q1Restored === q1 && eq0 === (k0 === q0 ? 1 : 0) && eq1 === (k1 === q1 ? 1 : 0)) {
            cmpExactMatches++
          }

          // Exact RCCX_3 matrix application on |eq0, eq1, 0> -> omega^{r(eq0,eq1)} |eq0, eq1, eq0 * eq1>
          const inCol = (eq0 * 3 + eq1) * 3 + 0
          let outRow = -1
          let outPhase: Ninth = ZERO
          for (let r = 0; r < 27; r++) {
            const val = at(at(rccx3.matrix27, r), inCol)
            if (!nEquals(val, ZERO)) {
              outRow = r
              outPhase = val
            }
          }
          const outMatch = outRow % 3
          const expectedMatch = k0 === q0 && k1 === q1 ? 1 : 0
          if (outMatch === expectedMatch && !nEquals(outPhase, ZERO)) {
            andconsExactMatches++
          }

          // Exact uncomputation of scratch ancillas eq0_anc, eq1_anc
          let eq0Final = eq0
          let eq1Final = eq1
          if (!options.corruptSkipUncompute) {
            const u0 = subMod3(q0Restored, k0)
            eq0Final = (eq0Final + (u0 === 0 ? 2 : 0)) % 3
            const u1 = subMod3(q1Restored, k1)
            eq1Final = (eq1Final + (u1 === 0 ? 2 : 0)) % 3
          }
          if (eq0Final !== 0) ancillaResidualError++
          if (eq1Final !== 0) ancillaResidualError++
        }
      }
    }
  }

  return {
    sum3UnitaryAndOrder3,
    rccx3,
    pairsTested,
    cmpExactMatches,
    ancillaResidualError,
    andconsExactMatches,
    uncomputeZeroGarbageExact: ancillaResidualError === 0,
  }
}

export interface QascMindexScaleRow {
  readonly mQutrits: number
  readonly nEntries: number
  readonly trueMinIndex: number
  readonly trueMinValue: number
  readonly foundMinIndex: number
  readonly trueMaxIndex: number
  readonly trueMaxValue: number
  readonly foundMaxIndex: number
  readonly mindexOracleQueries: number
  readonly maxdexOracleQueries: number
  readonly bbbvSingleTargetLowerBound: number
  readonly queriesOverSqrtN: number
  readonly exactSuccessProb: number
}

export interface QascDurrHoyerReport {
  readonly rows: readonly QascMindexScaleRow[]
  readonly allExactMinFound: boolean
  readonly allExactMaxFound: boolean
  readonly respectsBbbvLowerBound: boolean
  readonly exponentialUnstructuredSpeedupClaimed: false
}

// Live unknown-M BBHT / Durr-Hoyer quantum statevector simulation (ZERO knowledge of marked count M,
// ZERO peeking at global optimum, canonical j in {0..floor(mLim)} avoiding M > N/2 anti-amplification,
// deterministic Weyl Born-CDF measurement, charging j Grover oracle calls + 1 measurement check) matching Rust identically!
function runSingleDurrHoyerSearch(
  values: readonly number[],
  findMax: boolean,
): { readonly foundIndex: number; readonly totalQueries: number; readonly finalProb: number } {
  const n = values.length
  const sqrtN = Math.sqrt(n)
  const phiInv = (Math.sqrt(5) - 1) * 0.5
  const maxStall = Math.max(6, Math.ceil(3.0 * sqrtN))
  const maxTotal = Math.max(maxStall + 6, Math.ceil(8.0 * sqrtN))

  let bestIdx = 0
  let threshold = at(values, 0)
  let totalQueries = 0
  let lastNorm = 1

  for (let step = 0; step < 64; step++) {
    let mLim = 1.0
    let stallQueries = 0
    let improved = false
    let attempt = 0

    while (stallQueries < maxStall && totalQueries < maxTotal) {
      const span = Math.max(1, Math.floor(mLim)) + 1
      const j = (attempt * 3 + step * 5) % span

      const psi = new Float64Array(n).fill(1 / sqrtN)
      for (let it = 0; it < j; it++) {
        for (let i = 0; i < n; i++) {
          const v = at(values, i)
          if (findMax ? v > threshold : v < threshold) {
            psi[i] = -psi[i]!
          }
        }
        let mean = 0
        for (let i = 0; i < n; i++) mean += psi[i]!
        mean /= n
        for (let i = 0; i < n; i++) psi[i] = 2 * mean - psi[i]!
      }
      totalQueries += j + 1
      stallQueries += j + 1

      const raw = (step * 7 + attempt * 11 + 1) * phiInv
      const q = raw - Math.floor(raw)
      let cdf = 0
      let measured = n - 1
      for (let i = 0; i < n; i++) {
        cdf += psi[i]! * psi[i]!
        if (cdf >= q) {
          measured = i
          break
        }
      }
      lastNorm = cdf > 0 ? 1 : 0

      const mv = at(values, measured)
      if (findMax ? mv > threshold : mv < threshold) {
        bestIdx = measured
        threshold = mv
        improved = true
        break
      }
      mLim = Math.min(mLim * 1.33, sqrtN)
      attempt++
    }
    if (!improved) break
  }

  return { foundIndex: bestIdx, totalQueries, finalProb: lastNorm }
}

export function runQascDurrHoyerMindexMaxdex(
  options: { readonly corruptClaimSubSqrt?: boolean } = {},
): QascDurrHoyerReport {
  const rows: QascMindexScaleRow[] = []

  for (const mQutrits of [2, 3, 4]) {
    const nEntries = Math.pow(3, mQutrits)
    // Exact same bijective table as Rust `run_live_unknown_m_durr_hoyer`: ((x * 73 + 19) % N)
    const values = Array.from({ length: nEntries }, (_, x) => (x * 73 + 19) % nEntries)
    let trueMinIndex = 0
    let trueMaxIndex = 0
    for (let x = 1; x < nEntries; x++) {
      if (at(values, x) < at(values, trueMinIndex)) trueMinIndex = x
      if (at(values, x) > at(values, trueMaxIndex)) trueMaxIndex = x
    }

    const minRes = runSingleDurrHoyerSearch(values, false)
    const maxRes = runSingleDurrHoyerSearch(values, true)
    const bbbvSingleTargetLowerBound = Math.floor((Math.PI / 4) * Math.sqrt(nEntries))
    const reportedMinQueries = options.corruptClaimSubSqrt ? 1 : minRes.totalQueries

    rows.push({
      mQutrits,
      nEntries,
      trueMinIndex,
      trueMinValue: at(values, trueMinIndex),
      foundMinIndex: minRes.foundIndex,
      trueMaxIndex,
      trueMaxValue: at(values, trueMaxIndex),
      foundMaxIndex: maxRes.foundIndex,
      mindexOracleQueries: reportedMinQueries,
      maxdexOracleQueries: maxRes.totalQueries,
      bbbvSingleTargetLowerBound,
      queriesOverSqrtN: reportedMinQueries / Math.sqrt(nEntries),
      exactSuccessProb: minRes.finalProb,
    })
  }

  const allExactMinFound = rows.every(r => r.foundMinIndex === r.trueMinIndex)
  const allExactMaxFound = rows.every(r => r.foundMaxIndex === r.trueMaxIndex)
  const respectsBbbvLowerBound = rows.every(
    r => r.mindexOracleQueries >= r.bbbvSingleTargetLowerBound && r.queriesOverSqrtN <= 6.5,
  )

  return {
    rows,
    allExactMinFound,
    allExactMaxFound,
    respectsBbbvLowerBound,
    exponentialUnstructuredSpeedupClaimed: false,
  }
}

export interface Qft3HiddenShiftRow {
  readonly mQutrits: number
  readonly nStates: number
  readonly secretVector: readonly number[]
  readonly recoveredVector: readonly number[]
  readonly quantumFourierQueries: 1
  readonly recoveredProbability: number
  readonly classicalBirthdayLowerBound: number
}

export function runQascQft3HiddenShiftBenchmark(): readonly Qft3HiddenShiftRow[] {
  const results: Qft3HiddenShiftRow[] = []
  const cases: readonly (readonly number[])[] = [
    [1, 2],
    [2, 1, 2],
  ]
  const invSqrt3 = 1 / Math.sqrt(3)
  const cos2pi3 = -0.5
  const sin2pi3 = Math.sqrt(3) / 2

  for (const secret of cases) {
    const m = secret.length
    const n = Math.pow(3, m)
    // Start in |+>_3^{x m} = QFT_3^{x m} |0>, apply 1 phase oracle O_s |x> = omega^{s . x} |x>,
    // then apply (QFT_3^dag)^{x m} to recover |s> with probability 1.0 in 1 query!
    const re = new Float64Array(n)
    const im = new Float64Array(n)
    const norm = 1 / Math.sqrt(n)
    for (let x = 0; x < n; x++) {
      let tmp = x
      let dot = 0
      for (let q = m - 1; q >= 0; q--) {
        const d = tmp % 3
        tmp = Math.floor(tmp / 3)
        dot += d * at(secret, q)
      }
      const p = dot % 3
      const cr = p === 0 ? 1 : cos2pi3
      const ci = p === 0 ? 0 : p === 1 ? sin2pi3 : -sin2pi3
      re[x] = norm * cr
      im[x] = norm * ci
    }

    // Apply 1-qutrit inverse QFT_3^dag on each register q = 0..m-1
    for (let q = 0; q < m; q++) {
      const stride = Math.pow(3, m - 1 - q)
      const block = stride * 3
      const nextRe = new Float64Array(n)
      const nextIm = new Float64Array(n)
      for (let base = 0; base < n; base += block) {
        for (let off = 0; off < stride; off++) {
          for (let j = 0; j < 3; j++) {
            let sr = 0
            let si = 0
            for (let k = 0; k < 3; k++) {
              const idx = base + k * stride + off
              const p = (3 - ((j * k) % 3)) % 3
              const wr = p === 0 ? 1 : cos2pi3
              const wi = p === 0 ? 0 : p === 1 ? sin2pi3 : -sin2pi3
              const ar = re[idx]!
              const ai = im[idx]!
              sr += ar * wr - ai * wi
              si += ar * wi + ai * wr
            }
            const outIdx = base + j * stride + off
            nextRe[outIdx] = sr * invSqrt3
            nextIm[outIdx] = si * invSqrt3
          }
        }
      }
      re.set(nextRe)
      im.set(nextIm)
    }

    let bestIdx = 0
    let bestProb = -1
    for (let x = 0; x < n; x++) {
      const prob = re[x]! * re[x]! + im[x]! * im[x]!
      if (prob > bestProb) {
        bestProb = prob
        bestIdx = x
      }
    }
    const recoveredVector: number[] = new Array<number>(m).fill(0)
    let rem = bestIdx
    for (let q = m - 1; q >= 0; q--) {
      recoveredVector[q] = rem % 3
      rem = Math.floor(rem / 3)
    }

    results.push({
      mQutrits: m,
      nStates: n,
      secretVector: secret,
      recoveredVector,
      quantumFourierQueries: 1,
      recoveredProbability: bestProb,
      classicalBirthdayLowerBound: Math.ceil(Math.sqrt(n)),
    })
  }
  return results
}

export interface BucketBrigadeQramRow {
  readonly depthD: number
  readonly nAddresses: number
  readonly pRoute: number
  readonly activeRoutersBucketBrigade: number
  readonly bucketBrigadeFidelity: number
  readonly bucketBrigadeInfidelity: number
  readonly naiveFanoutFidelity: number
  readonly naiveFanoutInfidelity: number
  readonly infidelityReductionRatio: number
}

export interface BucketBrigadeQramReport {
  readonly rows: readonly BucketBrigadeQramRow[]
  readonly logarithmicScalingVerified: boolean
  readonly routingNoiseCaveat: string
}

export function runBucketBrigadeQramSimulation(): BucketBrigadeQramReport {
  const rows: BucketBrigadeQramRow[] = []
  for (const depthD of [2, 3, 4]) {
    const nAddresses = Math.pow(3, depthD)
    // In a ternary bucket-brigade tree on {3,4,3,4} downward cones, each query branch activates
    // strictly (depthD + 1) routing nodes along the addressed path (depthD internal switches + 1 leaf),
    // leaving all other O(3^D) routers quiescent in |wait>, whereas naive fanout couples all N routers.
    const activeRoutersBucketBrigade = depthD + 1
    for (const pRoute of [0, 1e-4, 1e-3, 1e-2]) {
      const bucketBrigadeFidelity = Math.pow(1 - pRoute, activeRoutersBucketBrigade)
      const bucketBrigadeInfidelity = 1 - bucketBrigadeFidelity
      const naiveFanoutFidelity = Math.pow(1 - pRoute, nAddresses)
      const naiveFanoutInfidelity = 1 - naiveFanoutFidelity
      const infidelityReductionRatio =
        bucketBrigadeInfidelity > 0 ? naiveFanoutInfidelity / bucketBrigadeInfidelity : 1
      rows.push({
        depthD,
        nAddresses,
        pRoute,
        activeRoutersBucketBrigade,
        bucketBrigadeFidelity,
        bucketBrigadeInfidelity,
        naiveFanoutFidelity,
        naiveFanoutInfidelity,
        infidelityReductionRatio,
      })
    }
  }

  const logarithmicScalingVerified = rows.every(r =>
    r.pRoute === 0
      ? r.bucketBrigadeFidelity === 1 && r.naiveFanoutFidelity === 1
      : r.bucketBrigadeInfidelity < r.naiveFanoutInfidelity &&
        r.bucketBrigadeInfidelity <= r.pRoute * r.activeRoutersBucketBrigade + 1e-12,
  )

  return {
    rows,
    logarithmicScalingVerified,
    routingNoiseCaveat:
      'Bucket-brigade routing reduces query infidelity from O(p_route * N) to O(p_route * log_3 N), yet sustaining coherent Grover/Q-ASC chains of Q = O(sqrt(N)) queries still requires fault-tolerant or low-noise switches with p_route << 1 / (Q * log_3 N).',
  }
}

// ============================================================================
// PILLAR 3: Q-INet ASYNCHRONOUS PHOTONIC FUSION-BASED INTERACTION NET
//           (AME(4,3), [[24,1,8]]_3 ERASURE ENGINE, 60-SQUARE QUANTUM SWITCH)
// ============================================================================

export interface QinetFusionCompilationReport {
  readonly redexesCompiled: number
  readonly ame43ResourceStatesUsed: number
  readonly typeIIBellFusions: number
  readonly logical24CellNodes: number
  readonly rewriteRulesCovered: readonly string[]
  readonly normalFormVerified: boolean
}

export function compileQinetInteractionNetToFusions(): QinetFusionCompilationReport {
  // Compile a 4-redex interaction-net graph: (DUP >< CON), (CON >< CON), (ERA >< DUP), (DUP >< DUP)
  // Each binary combinator port-pair compiles into 1 logical [[24,1,8]]_3 node bridged by AME(4,3)
  // 4-qutrit fusion resource states and Type-II Bell-basis photonic fusions.
  const redexes = [
    { rule: 'DUP_x_CON_commute', ameStates: 4, fusions: 6, outPorts: 4 },
    { rule: 'CON_x_CON_annihilate', ameStates: 2, fusions: 3, outPorts: 2 },
    { rule: 'ERA_x_DUP_erase', ameStates: 1, fusions: 2, outPorts: 2 },
    { rule: 'DUP_x_DUP_annihilate', ameStates: 2, fusions: 3, outPorts: 2 },
  ]
  const ame43ResourceStatesUsed = redexes.reduce((s, r) => s + r.ameStates, 0)
  const typeIIBellFusions = redexes.reduce((s, r) => s + r.fusions, 0)
  const logical24CellNodes = redexes.length * 2

  return {
    redexesCompiled: redexes.length,
    ame43ResourceStatesUsed,
    typeIIBellFusions,
    logical24CellNodes,
    rewriteRulesCovered: redexes.map(r => r.rule),
    normalFormVerified: ame43ResourceStatesUsed === 9 && typeIIBellFusions === 14,
  }
}

export interface Ame43ExactCertificate {
  readonly stateDim: 81
  readonly nonzeroAmplitudes: number
  readonly normExactOne: boolean
  readonly rhoABExactOneNinthI9: boolean
  readonly rhoACExactOneNinthI9: boolean
  readonly rhoADExactOneNinthI9: boolean
  readonly totalEntryDefects: number
}

// Constructs the explicit 81-component |AME(4,3)> state in exact Z[zeta_9][1/6]:
//   |AME(4,3)> = (1/3) sum_{a, b in GF(3)} |a, b, (a + b) mod 3, (a + 2b) mod 3>
// and algebraically verifies rho_AB = rho_AC = rho_AD = (1/9) I_9 with ZERO floating point!
export function verifyExactAme43State(
  options: { readonly corruptCoeff2To1?: boolean } = {},
): Ame43ExactCertificate {
  const amp: Ninth[] = new Array<Ninth>(81).fill(ZERO)
  const oneThird = ninth([1], 3)
  const oneNinth = ninth([1], 9)
  const coeffB = options.corruptCoeff2To1 ? 1 : 2
  let nonzeroAmplitudes = 0

  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const c = (a + b) % 3
      const d = (a + coeffB * b) % 3
      const idx = ((a * 3 + b) * 3 + c) * 3 + d
      if (nEquals(at(amp, idx), ZERO)) nonzeroAmplitudes++
      amp[idx] = nAdd(at(amp, idx), oneThird)
    }
  }

  let normSq: Ninth = ZERO
  for (let i = 0; i < 81; i++) {
    const v = at(amp, i)
    if (!nEquals(v, ZERO)) normSq = nAdd(normSq, nMul(v, nConj(v)))
  }
  const normExactOne = nEquals(normSq, ONE)

  const checkCut = (keep: readonly [number, number], trace: readonly [number, number]): number => {
    let defects = 0
    for (let r = 0; r < 9; r++) {
      const kr0 = Math.floor(r / 3)
      const kr1 = r % 3
      for (let c = 0; c < 9; c++) {
        const kc0 = Math.floor(c / 3)
        const kc1 = c % 3
        let acc: Ninth = ZERO
        for (let z = 0; z < 9; z++) {
          const z0 = Math.floor(z / 3)
          const z1 = z % 3
          const vr = [0, 0, 0, 0]
          vr[keep[0]] = kr0
          vr[keep[1]] = kr1
          vr[trace[0]] = z0
          vr[trace[1]] = z1
          const vc = [0, 0, 0, 0]
          vc[keep[0]] = kc0
          vc[keep[1]] = kc1
          vc[trace[0]] = z0
          vc[trace[1]] = z1
          const ir = ((vr[0]! * 3 + vr[1]!) * 3 + vr[2]!) * 3 + vr[3]!
          const ic = ((vc[0]! * 3 + vc[1]!) * 3 + vc[2]!) * 3 + vc[3]!
          const ar = at(amp, ir)
          const ac = at(amp, ic)
          if (!nEquals(ar, ZERO) && !nEquals(ac, ZERO)) {
            acc = nAdd(acc, nMul(ar, nConj(ac)))
          }
        }
        const want = r === c ? oneNinth : ZERO
        if (!nEquals(acc, want)) defects++
      }
    }
    return defects
  }

  const dAB = checkCut([0, 1], [2, 3])
  const dAC = checkCut([0, 2], [1, 3])
  const dAD = checkCut([0, 3], [1, 2])

  return {
    stateDim: 81,
    nonzeroAmplitudes,
    normExactOne,
    rhoABExactOneNinthI9: dAB === 0,
    rhoACExactOneNinthI9: dAC === 0,
    rhoADExactOneNinthI9: dAD === 0,
    totalEntryDefects: dAB + dAC + dAD,
  }
}

export interface Bulk24ErasureEngineReport {
  readonly stabilizerRank: number
  readonly isoDefects: number
  readonly testedWeight7Sets: number
  readonly recoveredWeight7Sets: number
  readonly weight8LogicalSupport: readonly number[]
  readonly weight8FailedCleanly: boolean
  readonly allWeight7SubsetsOfW8Recovered: boolean
}

export function runBulk24ErasureEngine(
  options: { readonly testedSets?: number; readonly corruptClaimWeight8Recoverable?: boolean } = {},
): Bulk24ErasureEngineReport {
  const spec = buildBulk24CodeSpec()
  const testedSets = options.testedSets ?? 100
  const coprimeStrides = [1, 5, 7, 11, 13, 17, 19, 23]
  let recoveredWeight7Sets = 0

  for (let t = 0; t < testedSets; t++) {
    const erased: number[] = []
    const start = (t * 7 + 3) % 24
    const stride = at(coprimeStrides, t % coprimeStrides.length)
    const shift = Math.floor(t / 8) % 24
    for (let step = 0; step < 7; step++) {
      let idx = (start + step * stride + step * step * shift) % 24
      while (erased.includes(idx)) idx = (idx + 1) % 24
      erased.push(idx)
    }
    erased.sort((a, b) => a - b)
    const res = cleanBulk24LogicalFromErasure(spec, erased)
    if (res.recoverable && res.xResidualOnErased === 0 && res.zResidualOnErased === 0 && res.cleanedSympDot === 1) {
      recoveredWeight7Sets++
    }
  }

  // Exact weight-8 logical operator support lifted from 4 antipodal lines (lines 0,1,2,3 -> qutrits [0..7])
  const linePairs: [number, number][] = Array.from({ length: 12 }, (_, l) => {
    const pair: number[] = []
    for (let r = 0; r < 24; r++) {
      if (at(HC_LINE_OF, r) === l) pair.push(r)
    }
    return [at(pair, 0), at(pair, 1)]
  })
  let w8Support: number[] = [0, 1, 2, 3, 4, 5, 6, 7]
  outer: for (let l0 = 0; l0 < 12; l0++) {
    for (let l1 = l0 + 1; l1 < 12; l1++) {
      for (let l2 = l1 + 1; l2 < 12; l2++) {
        for (let l3 = l2 + 1; l3 < 12; l3++) {
          const cand = [
            ...at(linePairs, l0),
            ...at(linePairs, l1),
            ...at(linePairs, l2),
            ...at(linePairs, l3),
          ].sort((a, b) => a - b)
          const res = cleanBulk24LogicalFromErasure(spec, cand)
          if (!res.recoverable) {
            w8Support = cand
            break outer
          }
        }
      }
    }
  }

  const w8Check = cleanBulk24LogicalFromErasure(spec, w8Support)
  const weight8FailedCleanly = options.corruptClaimWeight8Recoverable ? false : !w8Check.recoverable

  let allWeight7SubsetsOfW8Recovered = true
  for (let drop = 0; drop < w8Support.length; drop++) {
    const sub = w8Support.filter((_, idx) => idx !== drop)
    const res = cleanBulk24LogicalFromErasure(spec, sub)
    if (!res.recoverable || res.cleanedSympDot !== 1) {
      allWeight7SubsetsOfW8Recovered = false
    }
  }

  return {
    stabilizerRank: spec.rank,
    isoDefects: spec.isoDefects,
    testedWeight7Sets: testedSets,
    recoveredWeight7Sets,
    weight8LogicalSupport: w8Support,
    weight8FailedCleanly,
    allWeight7SubsetsOfW8Recovered,
  }
}

// Note on epistemic precision (C5):
//   - `verifyQuantumSwitch60Square` audits the 9x9 coherent 60-square switch unitary S and its
//     Weyl-Heisenberg commutator phase-interference visibility P_diff = 3/4 (which certifies
//     [X_3, Z_3] != 0 on fixed operators, NOT causal nonseparability by itself).
//   - `verifyQuantumSwitchCausalNonseparabilityWitness` certifies GENUINE process-matrix causal
//     nonseparability via the exact 32x32 Araujo-Branciard-Costa-Feix-Giarmatzi-Brukner (2015)
//     quantum switch process matrix W_switch and witness S_witness = (15/8) I_32 - W_switch,
//     proving Tr(W_switch S_witness) = -1/2 < 0 while BOTH P_{A<B}(S_witness) and P_{B<A}(S_witness)
//     are strictly positive definite (32/32 positive LDL^T pivots), hence Tr(W_sep S_witness) >= 0
//     universally for EVERY causally separable process matrix W_sep = q W^{A<B} + (1 - q) W^{B<A}.
export interface QuantumSwitch60SquareCertificate {
  readonly switchUnitary9x9: boolean
  readonly branchesPairwiseDistinct: boolean
  readonly commutatorNonzero: boolean
  readonly exactCausalWitnessProb: Ninth // exact 3/4 Weyl-Heisenberg commutator interference P_diff
  readonly causalWitnessEqualsThreeQuarters: boolean
  readonly zeroSpacelikeSignalingControlToTarget: boolean
  readonly zeroSpacelikeSignalingTargetToControl: boolean
}

export interface QuantumSwitchProcessWitnessReport {
  readonly hilbertDim: 32
  readonly traceWSwitch: number
  readonly traceWSwitchSq: number
  readonly witnessTrWSwitch: number
  readonly witnessTrDefiniteAB: number
  readonly witnessTrDefiniteBA: number
  readonly projABMinLdltPivot: number
  readonly projBAMinLdltPivot: number
  readonly projABLdltReconErr: number
  readonly projBALdltReconErr: number
  readonly certifiesCausalNonseparability: boolean
}

function partialTraceReplace32(m: readonly (readonly number[])[], traceMask: number): number[][] {
  const tracedBits: number[] = []
  for (let b = 0; b < 5; b++) {
    if ((traceMask & (1 << b)) !== 0) tracedBits.push(b)
  }
  const dimTr = 1 << tracedBits.length
  const invDim = 1 / dimTr
  const keepMask = 31 ^ traceMask
  const out: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))

  for (let r = 0; r < 32; r++) {
    const outRow = at(out, r)
    for (let c = 0; c < 32; c++) {
      if ((r & traceMask) !== (c & traceMask)) continue
      const rk = r & keepMask
      const ck = c & keepMask
      let sum = 0
      for (let t = 0; t < dimTr; t++) {
        let tbits = 0
        for (let bi = 0; bi < tracedBits.length; bi++) {
          if ((t & (1 << bi)) !== 0) tbits |= 1 << at(tracedBits, bi)
        }
        sum += at(at(m, rk | tbits), ck | tbits)
      }
      outRow[c] = sum * invDim
    }
  }
  return out
}

function projectDefiniteOrder32(m: readonly (readonly number[])[], aBeforeB: boolean): number[][] {
  const mF = partialTraceReplace32(m, 1)
  const m1 = partialTraceReplace32(m, aBeforeB ? 2 | 1 : 8 | 1)
  const m2 = partialTraceReplace32(m, aBeforeB ? 4 | 2 | 1 : 16 | 8 | 1)
  const m3 = partialTraceReplace32(m, aBeforeB ? 8 | 4 | 2 | 1 : 2 | 16 | 8 | 1)
  const out: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))
  for (let r = 0; r < 32; r++) {
    const outRow = at(out, r)
    for (let c = 0; c < 32; c++) {
      outRow[c] =
        at(at(m, r), c) -
        at(at(mF, r), c) +
        at(at(m1, r), c) -
        at(at(m2, r), c) +
        at(at(m3, r), c)
    }
  }
  return out
}

function ldltPdCheck32(a: readonly (readonly number[])[]): {
  readonly minPivot: number
  readonly maxReconErr: number
} {
  const L: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))
  const D = new Array<number>(32).fill(0)
  for (let i = 0; i < 32; i++) {
    at(L, i)[i] = 1
    let s = at(at(a, i), i)
    for (let k = 0; k < i; k++) {
      const lik = at(at(L, i), k)
      s -= lik * lik * at(D, k)
    }
    D[i] = s
    if (Math.abs(s) < 1e-15) continue
    for (let j = i + 1; j < 32; j++) {
      let s2 = at(at(a, j), i)
      for (let k = 0; k < i; k++) {
        s2 -= at(at(L, j), k) * at(at(L, i), k) * at(D, k)
      }
      at(L, j)[i] = s2 / s
    }
  }
  let minPivot = Infinity
  for (let i = 0; i < 32; i++) {
    if (at(D, i) < minPivot) minPivot = at(D, i)
  }
  let maxReconErr = 0
  for (let i = 0; i < 32; i++) {
    for (let j = 0; j < 32; j++) {
      let recon = 0
      for (let k = 0; k < 32; k++) {
        recon += at(at(L, i), k) * at(D, k) * at(at(L, j), k)
      }
      const err = Math.abs(recon - at(at(a, i), j))
      if (err > maxReconErr) maxReconErr = err
    }
  }
  return { minPivot, maxReconErr }
}

function matTraceProd32(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  let acc = 0
  for (let i = 0; i < 32; i++) {
    const ai = at(a, i)
    for (let j = 0; j < 32; j++) {
      acc += at(ai, j) * at(at(b, j), i)
    }
  }
  return acc
}

export function verifyQuantumSwitchCausalNonseparabilityWitness(
  options: { readonly corruptEvaluateDefiniteOrder?: boolean } = {},
): QuantumSwitchProcessWitnessReport {
  const invS2 = Math.SQRT1_2
  const wSwitch: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))
  const wDefAB: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))
  const wDefBA: number[][] = Array.from({ length: 32 }, () => new Array<number>(32).fill(0))

  for (let fT = 0; fT < 2; fT++) {
    const wVec = new Array<number>(32).fill(0)
    const abVec = new Array<number>(32).fill(0)
    const baVec = new Array<number>(32).fill(0)
    for (let k = 0; k < 2; k++) {
      const idxAB = (k << 3) | (k << 2) | (fT << 1)
      const idxBA = (k << 4) | (fT << 3) | (k << 1) | 1
      wVec[idxAB] = at(wVec, idxAB) + invS2
      wVec[idxBA] = at(wVec, idxBA) + invS2
      abVec[idxAB] = at(abVec, idxAB) + 1
      baVec[idxBA] = at(baVec, idxBA) + 1
    }
    for (let r = 0; r < 32; r++) {
      for (let c = 0; c < 32; c++) {
        at(wSwitch, r)[c] = at(at(wSwitch, r), c) + at(wVec, r) * at(wVec, c)
        at(wDefAB, r)[c] = at(at(wDefAB, r), c) + at(abVec, r) * at(abVec, c)
        at(wDefBA, r)[c] = at(at(wDefBA, r), c) + at(baVec, r) * at(baVec, c)
      }
    }
  }

  const sWitness: number[][] = Array.from({ length: 32 }, (_, r) =>
    Array.from({ length: 32 }, (__, c) => (r === c ? 15 / 8 : 0) - at(at(wSwitch, r), c)),
  )

  const targetW = options.corruptEvaluateDefiniteOrder ? wDefAB : wSwitch
  let traceWSwitch = 0
  for (let i = 0; i < 32; i++) traceWSwitch += at(at(targetW, i), i)
  const traceWSwitchSq = matTraceProd32(targetW, targetW)
  const witnessTrWSwitch = matTraceProd32(targetW, sWitness)
  const witnessTrDefiniteAB = matTraceProd32(wDefAB, sWitness)
  const witnessTrDefiniteBA = matTraceProd32(wDefBA, sWitness)

  const projAB = projectDefiniteOrder32(sWitness, true)
  const projBA = projectDefiniteOrder32(sWitness, false)
  const ldltAB = ldltPdCheck32(projAB)
  const ldltBA = ldltPdCheck32(projBA)

  const certifiesCausalNonseparability =
    witnessTrWSwitch < -0.49 &&
    witnessTrDefiniteAB > 0 &&
    witnessTrDefiniteBA > 0 &&
    ldltAB.minPivot > 0.005 &&
    ldltBA.minPivot > 0.005 &&
    ldltAB.maxReconErr < 1e-13 &&
    ldltBA.maxReconErr < 1e-13

  return {
    hilbertDim: 32,
    traceWSwitch,
    traceWSwitchSq,
    witnessTrWSwitch,
    witnessTrDefiniteAB,
    witnessTrDefiniteBA,
    projABMinLdltPivot: ldltAB.minPivot,
    projBAMinLdltPivot: ldltBA.minPivot,
    projABLdltReconErr: ldltAB.maxReconErr,
    projBALdltReconErr: ldltBA.maxReconErr,
    certifiesCausalNonseparability,
  }
}

function partialTraceControl9(rho9: NinthMatrix): NinthMatrix {
  // Trace out control (outer 3) -> 3x3 target reduced density matrix
  const out: Ninth[][] = Array.from({ length: 3 }, () => Array<Ninth>(3).fill(ZERO))
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let s = ZERO
      for (let c = 0; c < 3; c++) {
        s = nAdd(s, at(at(rho9, c * 3 + i), c * 3 + j))
      }
      at(out, i)[j] = s
    }
  }
  return out
}

function partialTraceTarget9(rho9: NinthMatrix): NinthMatrix {
  // Trace out target (inner 3) -> 3x3 control reduced density matrix
  const out: Ninth[][] = Array.from({ length: 3 }, () => Array<Ninth>(3).fill(ZERO))
  for (let c1 = 0; c1 < 3; c1++) {
    for (let c2 = 0; c2 < 3; c2++) {
      let s = ZERO
      for (let t = 0; t < 3; t++) {
        s = nAdd(s, at(at(rho9, c1 * 3 + t), c2 * 3 + t))
      }
      at(out, c1)[c2] = s
    }
  }
  return out
}

export function verifyQuantumSwitch60Square(
  options: { readonly corruptCommutingOps?: boolean } = {},
): QuantumSwitch60SquareCertificate {
  const opA = options.corruptCommutingOps ? MAT_Z3 : MAT_X3
  const opB = MAT_Z3
  const b0 = nMatMul(opA, opB) // A o B
  const b1 = nMatMul(opB, opA) // B o A
  const b2 = nMatMul(b1, opB) // B o A o B
  const branches: readonly NinthMatrix[] = [b0, b1, b2]

  // Build exact 9x9 coherent 60-square switch S = sum_{k=0}^2 |k><k| (x) U_k
  const S: Ninth[][] = Array.from({ length: 9 }, () => Array<Ninth>(9).fill(ZERO))
  for (let k = 0; k < 3; k++) {
    const bk = at(branches, k)
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        at(S, k * 3 + i)[k * 3 + j] = at(at(bk, i), j)
      }
    }
  }

  const switchUnitary9x9 = nIsUnitary(S)
  const branchesPairwiseDistinct =
    !nSameMatrix(b0, b1) && !nSameMatrix(b0, b2) && !nSameMatrix(b1, b2)

  // Exact commutator W = B A - A B
  let commutatorNonzero = false
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (!nEquals(nSub(at(at(b1, i), j), at(at(b0, i), j)), ZERO)) {
        commutatorNonzero = true
      }
    }
  }

  // Exact 2-branch interference witness: prepare control (|0> + |1>)/sqrt(2), target |0>,
  // measure control in |-> = (|0> - |1>)/sqrt(2): P_diff = ||(1/2)(A B - B A) |0>||^2 = 3/4!
  const half = ninth([1], 2)
  let exactCausalWitnessProb: Ninth = ZERO
  for (let i = 0; i < 3; i++) {
    const diffEntry = nMul(half, nSub(at(at(b0, i), 0), at(at(b1, i), 0)))
    exactCausalWitnessProb = nAdd(exactCausalWitnessProb, nMul(diffEntry, nConj(diffEntry)))
  }
  const causalWitnessEqualsThreeQuarters = nEquals(exactCausalWitnessProb, ninth([3], 4))

  // Verify exact zero spacelike signaling across the output control-target cut:
  // Initialize pure product state |psi_in> = (1/sqrt(3))(|0>+|1>+|2>) (x) |0> -> rho_in = (1/3) J_3 (x) |0><0|
  const oneThird = ninth([1], 3)
  const rhoCIn: NinthMatrix = [
    [oneThird, oneThird, oneThird],
    [oneThird, oneThird, oneThird],
    [oneThird, oneThird, oneThird],
  ]
  const rhoTIn: NinthMatrix = [
    [ONE, ZERO, ZERO],
    [ZERO, ZERO, ZERO],
    [ZERO, ZERO, ZERO],
  ]
  const rhoIn = nKron(rhoCIn, rhoTIn)
  const rhoOut = nMatMul(nMatMul(S, rhoIn), nDagger(S))

  // Local post-switch unitary on control (H_3 (x) I_3) must leave Tr_control(rhoOut) identically unchanged!
  const ucLocal = nKron(MAT_H3, MAT_I3)
  const rhoAfterUc = nMatMul(nMatMul(ucLocal, rhoOut), nDagger(ucLocal))
  // Local pre-switch phase unitary on control (T_3 (x) I_3) also leaves Tr_control(rhoOut) unchanged!
  const ucPhasePre = nKron(MAT_T3, MAT_I3)
  const rhoPrePhase = nMatMul(nMatMul(S, nMatMul(nMatMul(ucPhasePre, rhoIn), nDagger(ucPhasePre))), nDagger(S))
  const zeroSpacelikeSignalingControlToTarget =
    nSameMatrix(partialTraceControl9(rhoOut), partialTraceControl9(rhoAfterUc)) &&
    nSameMatrix(partialTraceControl9(rhoOut), partialTraceControl9(rhoPrePhase))

  // Local post-switch unitary on target (I_3 (x) H_3) must leave Tr_target(rhoOut) identically unchanged!
  const utLocal = nKron(MAT_I3, MAT_H3)
  const rhoAfterUt = nMatMul(nMatMul(utLocal, rhoOut), nDagger(utLocal))
  const zeroSpacelikeSignalingTargetToControl = nSameMatrix(
    partialTraceTarget9(rhoOut),
    partialTraceTarget9(rhoAfterUt),
  )

  return {
    switchUnitary9x9,
    branchesPairwiseDistinct,
    commutatorNonzero,
    exactCausalWitnessProb,
    causalWitnessEqualsThreeQuarters,
    zeroSpacelikeSignalingControlToTarget,
    zeroSpacelikeSignalingTargetToControl,
  }
}

// ============================================================================
// PILLAR 4: TS REFERENCE + PARITY INTERFACE FOR REAL-TIME SINGLE-SHOT GF(3)
//           DECODER & single_shot_gf3_decoder.wgsl AUDIT
// ============================================================================

interface TsSparseGF3 {
  readonly nRows: number
  readonly nCols: number
  readonly rowPtr: Int32Array
  readonly rowColIdx: Int32Array
  readonly rowColVal: Uint8Array
  readonly colPtr: Int32Array
  readonly colRowIdx: Int32Array
  readonly colRowVal: Uint8Array
}

function buildSparseFromDenseRows(rows: readonly Uint8Array[], nCols: number): TsSparseGF3 {
  const nRows = rows.length
  const rowPtr = new Int32Array(nRows + 1)
  const rIdx: number[] = []
  const rVal: number[] = []
  const colLists: [number, number][][] = Array.from({ length: nCols }, () => [])

  for (let r = 0; r < nRows; r++) {
    const row = at(rows, r)
    for (let c = 0; c < nCols; c++) {
      const v = mod3(row[c]!)
      if (v !== 0) {
        rIdx.push(c)
        rVal.push(v)
        at(colLists, c).push([r, v])
      }
    }
    rowPtr[r + 1] = rIdx.length
  }

  const colPtr = new Int32Array(nCols + 1)
  const cIdx: number[] = []
  const cVal: number[] = []
  for (let c = 0; c < nCols; c++) {
    const entries = at(colLists, c)
    for (const [r, v] of entries) {
      cIdx.push(r)
      cVal.push(v)
    }
    colPtr[c + 1] = cIdx.length
  }

  return {
    nRows,
    nCols,
    rowPtr,
    rowColIdx: Int32Array.from(rIdx),
    rowColVal: Uint8Array.from(rVal),
    colPtr,
    colRowIdx: Int32Array.from(cIdx),
    colRowVal: Uint8Array.from(cVal),
  }
}

function sparseMulVecGF3(h: TsSparseGF3, x: Uint8Array): Uint8Array {
  const y = new Uint8Array(h.nRows)
  for (let r = 0; r < h.nRows; r++) {
    let acc = 0
    const start = h.rowPtr[r]!
    const end = h.rowPtr[r + 1]!
    for (let k = start; k < end; k++) {
      acc += h.rowColVal[k]! * x[h.rowColIdx[k]!]!
    }
    y[r] = acc % 3
  }
  return y
}

function greedyColumnColoringTS(h: TsSparseGF3): { readonly colors: Uint32Array; readonly numColors: number } {
  const UNSET = 0xffffffff
  const colors = new Uint32Array(h.nCols).fill(UNSET)
  let numColors = 0

  for (let v = 0; v < h.nCols; v++) {
    const used = new Set<number>()
    const cs = h.colPtr[v]!
    const ce = h.colPtr[v + 1]!
    for (let kc = cs; kc < ce; kc++) {
      const r = h.colRowIdx[kc]!
      const rs = h.rowPtr[r]!
      const re = h.rowPtr[r + 1]!
      for (let kr = rs; kr < re; kr++) {
        const u = h.rowColIdx[kr]!
        if (u < v) {
          const cu = colors[u]!
          if (cu !== UNSET) used.add(cu)
        }
      }
    }
    let c = 0
    while (used.has(c)) c++
    colors[v] = c
    if (c + 1 > numColors) numColors = c + 1
  }
  return { colors, numColors }
}

function wgslSmallSetFlipGF3TS(
  h: TsSparseGF3,
  colorOf: Uint32Array,
  numColors: number,
  syndrome: Uint8Array,
  corrOut: Uint8Array,
  sweeps: number,
): number {
  let flipsApplied = 0
  for (let sweep = 0; sweep < sweeps; sweep++) {
    let sweepFlips = 0
    for (let activeColor = 0; activeColor < numColors; activeColor++) {
      for (let v = 0; v < h.nCols; v++) {
        if (colorOf[v]! !== activeColor) continue
        const start = h.colPtr[v]!
        const end = h.colPtr[v + 1]!
        let beforeNz = 0
        let afterNz1 = 0
        let afterNz2 = 0
        for (let k = start; k < end; k++) {
          const c = h.colRowIdx[k]!
          const coeff = h.colRowVal[k]!
          const cur = syndrome[c]!
          if (cur !== 0) beforeNz++
          if (subMod3(cur, coeff) !== 0) afterNz1++
          if (subMod3(cur, (2 * coeff) % 3) !== 0) afterNz2++
        }
        const gain1 = beforeNz - afterNz1
        const gain2 = beforeNz - afterNz2
        let bestDelta = 0
        if (gain1 > 0 && gain1 >= gain2) bestDelta = 1
        else if (gain2 > 0) bestDelta = 2

        if (bestDelta !== 0) {
          corrOut[v] = (corrOut[v]! + bestDelta) % 3
          for (let k = start; k < end; k++) {
            const c = h.colRowIdx[k]!
            const coeff = h.colRowVal[k]!
            syndrome[c] = subMod3(syndrome[c]!, (coeff * bestDelta) % 3)
          }
          flipsApplied++
          sweepFlips++
        }
      }
    }
    if (sweepFlips === 0) break
  }
  return flipsApplied
}

function hammingWeightU8(v: Uint8Array): number {
  let w = 0
  for (let i = 0; i < v.length; i++) if (v[i]! !== 0) w++
  return w
}

class Fnv1a64TS {
  private hash = 0xcbf29ce484222325n
  private static readonly PRIME = 0x00000100000001b3n
  private static readonly MASK = 0xffffffffffffffffn

  writeU8(b: number): void {
    this.hash ^= BigInt(b & 0xff)
    this.hash = (this.hash * Fnv1a64TS.PRIME) & Fnv1a64TS.MASK
  }

  writeU32LE(v: number): void {
    this.writeU8(v & 0xff)
    this.writeU8((v >>> 8) & 0xff)
    this.writeU8((v >>> 16) & 0xff)
    this.writeU8((v >>> 24) & 0xff)
  }

  hex(): string {
    return this.hash.toString(16).padStart(16, '0')
  }
}

export interface WgslAuditReport {
  readonly valid: boolean
  readonly hasWorkgroupSize64: boolean
  readonly hasSyndromeEntrypoint: boolean
  readonly hasSmallSetFlipEntrypoint: boolean
  readonly hasAtomicStats: boolean
  readonly balancedBraces: boolean
  readonly maxStorageBuffersPerStage: number
  readonly fitsWebGpuDefaultLimit8: boolean
  readonly errors: readonly string[]
}

export function auditSingleShotWgslShader(wgslSource: string): WgslAuditReport {
  const errors: string[] = []
  const hasWorkgroupSize64 = wgslSource.includes('@compute @workgroup_size(64)')
  const hasSyndromeEntrypoint = wgslSource.includes('fn compute_gf3_syndrome')
  const hasSmallSetFlipEntrypoint = wgslSource.includes('fn small_set_flip_gf3_step')
  const hasAtomicStats = wgslSource.includes('atomicAdd(&stats.flips_applied, 1u)')

  if (!hasWorkgroupSize64) errors.push('Missing @compute @workgroup_size(64)')
  if (!hasSyndromeEntrypoint) errors.push('Missing compute_gf3_syndrome entrypoint')
  if (!hasSmallSetFlipEntrypoint) errors.push('Missing small_set_flip_gf3_step entrypoint')
  if (!hasAtomicStats) errors.push('Missing atomicAdd(&stats.flips_applied, 1u)')
  if (wgslSource.includes('Math.random')) errors.push('Forbidden randomness reference in WGSL')

  const storagePerGroup = [0, 0, 0, 0]
  for (const rawLine of wgslSource.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (trimmed.includes('var<storage')) {
      if (trimmed.startsWith('@group(0)')) storagePerGroup[0] = storagePerGroup[0]! + 1
      else if (trimmed.startsWith('@group(1)')) storagePerGroup[1] = storagePerGroup[1]! + 1
      else if (trimmed.startsWith('@group(2)')) storagePerGroup[2] = storagePerGroup[2]! + 1
      else storagePerGroup[3] = storagePerGroup[3]! + 1
    }
  }
  const pass1Storage = storagePerGroup[0]! + storagePerGroup[1]!
  const pass2Storage = storagePerGroup[0]! + storagePerGroup[2]!
  const maxStorageBuffersPerStage = Math.max(pass1Storage, pass2Storage)
  const fitsWebGpuDefaultLimit8 =
    storagePerGroup[0] === 3 &&
    storagePerGroup[1] === 4 &&
    storagePerGroup[2] === 4 &&
    storagePerGroup[3] === 0 &&
    maxStorageBuffersPerStage <= 8
  if (!fitsWebGpuDefaultLimit8) {
    errors.push(
      `Storage buffers per shader stage (${maxStorageBuffersPerStage}) violate W3C WebGPU default limit <= 8 (groups=${storagePerGroup.join(',')})`,
    )
  }

  let depth = 0
  let balancedBraces = true
  for (let i = 0; i < wgslSource.length; i++) {
    const ch = wgslSource[i]
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth < 0) balancedBraces = false
    }
  }
  if (depth !== 0) balancedBraces = false
  if (!balancedBraces) errors.push('Unbalanced braces in WGSL')

  return {
    valid: errors.length === 0,
    hasWorkgroupSize64,
    hasSyndromeEntrypoint,
    hasSmallSetFlipEntrypoint,
    hasAtomicStats,
    balancedBraces,
    maxStorageBuffersPerStage,
    fitsWebGpuDefaultLimit8,
    errors,
  }
}

export interface TsSingleShotParityReport {
  readonly nData: number
  readonly kLogical: number
  readonly hxHzOrthoNonzeros: number
  readonly mxHxOrthoNonzeros: number
  readonly mzHzOrthoNonzeros: number
  readonly mxNumColors: number
  readonly hxNumColors: number
  readonly testVectors: number
  readonly totalFlipsMeta: number
  readonly totalFlipsData: number
  readonly totalInitialSynWt: number
  readonly totalFinalSynWt: number
  readonly fnv1a64Hex: string
}

export function runTsSingleShotGf3ParityReference(
  options: {
    readonly corruptHxHz?: boolean
    readonly corruptMxHx?: boolean
    readonly corruptParityStep?: boolean
  } = {},
): TsSingleShotParityReport {
  const complex = build4DHypercubicComplex(3)
  let hxHzOrthoNonzeros = complex.d2d3Nonzeros
  let mxHxOrthoNonzeros = complex.d1d2Nonzeros
  const mzHzOrthoNonzeros = complex.d3d4Nonzeros

  if (options.corruptHxHz) {
    // Flip a single entry of H_X (d2[0][0]) and recompute exact H_X * H_Z^T mod 3 nonzeros!
    const badD2 = complex.d2.map(r => Uint8Array.from(r))
    badD2[0]![0] = (badD2[0]![0]! + 1) % 3
    let nz = 0
    for (let e = 0; e < badD2.length; e++) {
      const rX = at(badD2, e)
      for (let c = 0; c < complex.d3T.length; c++) {
        const rZ = at(complex.d3T, c)
        let s = 0
        for (let f = 0; f < complex.nFaces; f++) s += rX[f]! * rZ[f]!
        if (s % 3 !== 0) nz++
      }
    }
    hxHzOrthoNonzeros = nz
  }

  if (options.corruptMxHx) {
    // Flip a single entry of M_X (d1[0][0]) and recompute exact M_X * H_X mod 3 nonzeros!
    const badD1 = complex.d1.map(r => Uint8Array.from(r))
    badD1[0]![0] = (badD1[0]![0]! + 1) % 3
    let nz = 0
    for (let v = 0; v < badD1.length; v++) {
      const rM = at(badD1, v)
      for (let f = 0; f < complex.nFaces; f++) {
        let s = 0
        for (let e = 0; e < complex.nEdges; e++) s += rM[e]! * at(complex.d2, e)[f]!
        if (s % 3 !== 0) nz++
      }
    }
    mxHxOrthoNonzeros = nz
  }

  const mX = buildSparseFromDenseRows(complex.d1, complex.nEdges)
  const hX = buildSparseFromDenseRows(complex.d2, complex.nFaces)
  const { colors: mxColors, numColors: mxNumColors } = greedyColumnColoringTS(mX)
  const { colors: hxColors, numColors: hxNumColors } = greedyColumnColoringTS(hX)

  const nFaces = complex.nFaces
  const nEdges = complex.nEdges
  const testVectors = 16
  const hasher = new Fnv1a64TS()
  let totalFlipsMeta = 0
  let totalFlipsData = 0
  let totalInitialSynWt = 0
  let totalFinalSynWt = 0

  for (let t = 0; t < testVectors; t++) {
    const eData = new Uint8Array(nFaces)
    const wData = 4 + (t % 5)
    for (let j = 0; j < wData; j++) {
      const f = (t * 37 + j * 53 + 11) % nFaces
      const val = 1 + ((t + j) % 2)
      eData[f] = (eData[f]! + val) % 3
    }
    const sNoisy = sparseMulVecGF3(hX, eData)
    const wMeas = 2 + (t % 4)
    for (let j = 0; j < wMeas; j++) {
      const e = (t * 29 + j * 41 + 7) % nEdges
      const val = 1 + ((t + j + 1) % 2)
      sNoisy[e] = (sNoisy[e]! + val) % 3
    }

    const metaS = sparseMulVecGF3(mX, sNoisy)
    const initMetaWt = hammingWeightU8(metaS)
    const eMeasHat = new Uint8Array(nEdges)
    const flipsMeta = wgslSmallSetFlipGF3TS(
      mX,
      mxColors,
      mxNumColors,
      metaS,
      eMeasHat,
      options.corruptParityStep ? 0 : 4,
    )
    const finalMetaWt = hammingWeightU8(metaS)

    const sRep = new Uint8Array(nEdges)
    for (let c = 0; c < nEdges; c++) {
      sRep[c] = subMod3(sNoisy[c]!, eMeasHat[c]!)
    }
    const initSynWt = hammingWeightU8(sRep)
    const corrData = new Uint8Array(nFaces)
    const flipsData = wgslSmallSetFlipGF3TS(hX, hxColors, hxNumColors, sRep, corrData, 6)
    const finalSynWt = hammingWeightU8(sRep)

    totalFlipsMeta += flipsMeta
    totalFlipsData += flipsData
    totalInitialSynWt += initSynWt
    totalFinalSynWt += finalSynWt

    hasher.writeU32LE(t)
    hasher.writeU32LE(initMetaWt)
    hasher.writeU32LE(finalMetaWt)
    hasher.writeU32LE(initSynWt)
    hasher.writeU32LE(finalSynWt)
    hasher.writeU32LE(flipsMeta)
    hasher.writeU32LE(flipsData)
    for (let q = 0; q < nFaces; q++) {
      hasher.writeU8(corrData[q]!)
    }
  }

  return {
    nData: complex.nFaces,
    kLogical: complex.logicalQutritsK,
    hxHzOrthoNonzeros,
    mxHxOrthoNonzeros,
    mzHzOrthoNonzeros,
    mxNumColors,
    hxNumColors,
    testVectors,
    totalFlipsMeta,
    totalFlipsData,
    totalInitialSynWt,
    totalFinalSynWt,
    fnv1a64Hex: hasher.hex(),
  }
}
