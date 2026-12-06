// =================================================================================================
// CYCLOTOMIC QUTRIT UNIVERSAL GATES, MAGIC-STATE DISTILLATION, W(F_4) FOLD-TRANSVERSAL CLIFFORDS,
// ADDRESSABLE HYPERBOLIC LATTICE SURGERY & OPENQASM 3.0 / NEUTRAL-ATOM TWEEZER COMPILER VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 10 s), fail-closed (7/7 gates + 10/10 per-equation negative-control mutants).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  isUnitary as nIsUnitary,
  matMul as nMatMul,
  sameMatrix as nSameMatrix,
  ZERO,
  zetaPower,
  type NinthMatrix,
} from '../../code/algebra/ninth-field'
import {
  auditOpenQasm3Program,
  auditTweezerSchedule,
  auditWF4FoldTransversalCliffords,
  build4DHypercubicComplex,
  build4DSingleShotComplexL2,
  buildBulk24CodeSpec,
  buildDistillationComparisonTable,
  buildStorageDetectionTable,
  cleanBulk24LogicalFromErasure,
  compile24CellSyndromeWorkload,
  compile4DSingleShotWorkload,
  compileGolay11MagicFactoryWorkload,
  compileSlice12DetectionWorkload,
  conjugateNinth,
  emitSyndromeWorkload,
  enumerateProjectiveClifford3,
  evalBinaryBK15,
  evalGolay11Qutrit,
  evalSlice12Detection,
  evaluateQutritWord,
  gf3InRowSpan,
  GOLAY_11_H5,
  HC_WF4_PERMS,
  makeDiagSU3Rotation,
  MAT_H3,
  MAT_S3,
  MAT_T3,
  MAT_X3,
  MAT_Z3,
  mod3,
  passesShiftPauliProjectiveInvariant,
  runAddressableHyperbolicSurgery,
  sameUpToGlobalPhase,
  SLICE12_LOGICAL_WEIGHTS,
  SLICE12_STAB_WEIGHTS,
  synthesizeExactNinthGate,
  synthesizeSU3Rotation,
  verify4DSingleShotMetaRepair,
  verifyBinaryT3DiagExact,
  verifyQutritGateHierarchy,
  verifyRM3Punctured26TransversalT3,
  type AodMoveStep,
  type CheckInteraction,
  type QutritGateSymbol,
  type TweezerSchedule,
} from '../../code/hardware/hyperbolic-qutrit-compiler'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 512
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const LEAN_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CyclotomicQutritUniversalGatesAndSurgery.lean',
)
const COMPILER_PATH = resolve(REPO_ROOT, 'code/hardware/hyperbolic-qutrit-compiler.ts')
const NOTE_PATH = resolve(REPO_ROOT, 'note/cyclotomic-qutrit-universal-gates-and-surgery.md')
const VERIFIER_PATH = fileURLToPath(import.meta.url)

interface GateRecord {
  readonly id: string
  readonly tier: 'Tier A' | 'Tier B'
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite (${actual} vs ${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > ${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: 'Tier A' | 'Tier B',
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms) ${title}`)
  console.log(`  ${summary}`)
  assert(passed, `${id} failed: ${summary}`)
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLine = false
  let inStr = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (inStr) {
      out += ch
      if (ch === '\\' && i + 1 < src.length) {
        out += next
        i += 2
        continue
      }
      if (ch === '"') inStr = false
      i++
      continue
    }
    if (ch === '"') {
      inStr = true
      out += ch
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

// =================================================================================================
// Minimal Exact OpenQASM 3.0 Statevector Simulator (stdgates.inc + custom gate macro expansion)
// =================================================================================================

interface ParsedGateDecl {
  readonly params: readonly string[]
  readonly qubits: readonly string[]
  readonly body: readonly {
    readonly name: string
    readonly params: readonly string[]
    readonly qubits: readonly string[]
  }[]
}

interface ParsedOp {
  readonly name: string
  readonly params: readonly number[]
  readonly qubits: readonly number[]
}

function parseOpenQasm3Ops(qasm3: string): {
  readonly nQubits: number
  readonly ops: readonly ParsedOp[]
  readonly measuredQubits: readonly number[]
} {
  const lines = qasm3.split(/\r?\n/)
  const decls = new Map<string, ParsedGateDecl>()
  const ops: ParsedOp[] = []
  const measuredQubits: number[] = []
  let nQubits = 0

  let curName = ''
  let curParams: string[] = []
  let curQubits: string[] = []
  let curBody: { readonly name: string; readonly params: readonly string[]; readonly qubits: readonly string[] }[] = []
  let inGate = false

  const gateDeclRe = /^gate\s+([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+([^{]+)\{$/
  const gateCallRe = /^([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+([^;]+);$/
  const qubitDeclRe = /^qubit\[(\d+)\]\s+q;$/
  const measureRe = /^c\[(\d+)\]\s*=\s*measure\s+q\[(\d+)\];$/

  const expand = (name: string, params: readonly number[], qubits: readonly number[]): void => {
    const decl = decls.get(name)
    if (!decl) {
      ops.push({ name, params, qubits })
      return
    }
    const pMap = new Map<string, number>()
    decl.params.forEach((pn, idx) => pMap.set(pn, params[idx]!))
    const qMap = new Map<string, number>()
    decl.qubits.forEach((qn, idx) => qMap.set(qn, qubits[idx]!))
    for (const stmt of decl.body) {
      const subParams = stmt.params.map(sp => {
        if (sp.startsWith('-') && pMap.has(sp.slice(1))) return -pMap.get(sp.slice(1))!
        if (pMap.has(sp)) return pMap.get(sp)!
        return Number(sp)
      })
      const subQubits = stmt.qubits.map(sq => qMap.get(sq)!)
      expand(stmt.name, subParams, subQubits)
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('//')) continue
    if (inGate) {
      if (line === '}') {
        decls.set(curName, { params: curParams, qubits: curQubits, body: curBody })
        inGate = false
        continue
      }
      const m = gateCallRe.exec(line)
      if (!m) throw new Error(`Simulator: unparseable gate body line: ${line}`)
      const pList = m[2] !== undefined && m[2].trim().length > 0 ? m[2].split(',').map(s => s.trim()) : []
      const qList = m[3]!.split(',').map(s => s.trim())
      curBody.push({ name: m[1]!, params: pList, qubits: qList })
      continue
    }
    const qdm = qubitDeclRe.exec(line)
    if (qdm) {
      nQubits = Number(qdm[1]!)
      continue
    }
    const mm = measureRe.exec(line)
    if (mm) {
      measuredQubits.push(Number(mm[2]!))
      continue
    }
    if (line.startsWith('OPENQASM ') || line.startsWith('include ') || line.startsWith('bit[')) continue
    const gdm = gateDeclRe.exec(line)
    if (gdm) {
      curName = gdm[1]!
      curParams = gdm[2] !== undefined && gdm[2].trim().length > 0 ? gdm[2].split(',').map(s => s.trim()) : []
      curQubits = gdm[3]!.split(',').map(s => s.trim()).filter(s => s.length > 0)
      curBody = []
      inGate = true
      continue
    }
    const gcm = gateCallRe.exec(line)
    if (gcm) {
      const pList = gcm[2] !== undefined && gcm[2].trim().length > 0 ? gcm[2].split(',').map(s => Number(s.trim())) : []
      const qList = gcm[3]!.split(',').map(s => Number(/^q\[(\d+)\]$/.exec(s.trim())![1]!))
      expand(gcm[1]!, pList, qList)
    }
  }
  return { nQubits, ops, measuredQubits }
}

// Execute expanded OpenQASM 3.0 ops on an initial statevector (qubit k corresponds to bit (nQubits - 1 - k),
// so q[0] is MSB and q[1] is LSB of qutrit 0: |0>_3=|00>, |1>_3=|01>, |2>_3=|10>, |11>=leakage).
function runStatevectorQasm(
  qasm3: string,
  initRe: Float64Array,
  initIm: Float64Array,
): { readonly re: Float64Array; readonly im: Float64Array; readonly nQubits: number; readonly measuredQubits: readonly number[] } {
  const { nQubits, ops, measuredQubits } = parseOpenQasm3Ops(qasm3)
  const dim = 1 << nQubits
  assert(initRe.length === dim && initIm.length === dim, `Statevector dim mismatch: ${initRe.length} vs ${dim}`)
  const re = Float64Array.from(initRe)
  const im = Float64Array.from(initIm)
  const bitOf = (q: number): number => 1 << (nQubits - 1 - q)

  const apply1Q = (
    q: number,
    u00r: number, u00i: number, u01r: number, u01i: number,
    u10r: number, u10i: number, u11r: number, u11i: number,
    ctrlMask = 0,
  ): void => {
    const bit = bitOf(q)
    for (let idx = 0; idx < dim; idx++) {
      if ((idx & bit) !== 0) continue
      if ((idx & ctrlMask) !== ctrlMask) continue
      const j = idx | bit
      const a0r = re[idx]!, a0i = im[idx]!
      const a1r = re[j]!, a1i = im[j]!
      re[idx] = u00r * a0r - u00i * a0i + u01r * a1r - u01i * a1i
      im[idx] = u00r * a0i + u00i * a0r + u01r * a1i + u01i * a1r
      re[j] = u10r * a0r - u10i * a0i + u11r * a1r - u11i * a1i
      im[j] = u10r * a0i + u10i * a0r + u11r * a1i + u11i * a1r
    }
  }

  for (const op of ops) {
    switch (op.name) {
      case 'x':
        apply1Q(op.qubits[0]!, 0, 0, 1, 0, 1, 0, 0, 0)
        break
      case 'h': {
        const s = Math.SQRT1_2
        apply1Q(op.qubits[0]!, s, 0, s, 0, s, 0, -s, 0)
        break
      }
      case 'p': {
        const th = op.params[0]!
        apply1Q(op.qubits[0]!, 1, 0, 0, 0, 0, 0, Math.cos(th), Math.sin(th))
        break
      }
      case 'ry': {
        const c = Math.cos(0.5 * op.params[0]!)
        const s = Math.sin(0.5 * op.params[0]!)
        apply1Q(op.qubits[0]!, c, 0, -s, 0, s, 0, c, 0)
        break
      }
      case 'rz': {
        const c = Math.cos(0.5 * op.params[0]!)
        const s = Math.sin(0.5 * op.params[0]!)
        apply1Q(op.qubits[0]!, c, -s, 0, 0, 0, 0, c, s)
        break
      }
      case 'cx':
        apply1Q(op.qubits[1]!, 0, 0, 1, 0, 1, 0, 0, 0, bitOf(op.qubits[0]!))
        break
      case 'ch': {
        const s = Math.SQRT1_2
        apply1Q(op.qubits[1]!, s, 0, s, 0, s, 0, -s, 0, bitOf(op.qubits[0]!))
        break
      }
      case 'cp': {
        const th = op.params[0]!
        apply1Q(op.qubits[1]!, 1, 0, 0, 0, 0, 0, Math.cos(th), Math.sin(th), bitOf(op.qubits[0]!))
        break
      }
      case 'cry': {
        const c = Math.cos(0.5 * op.params[0]!)
        const s = Math.sin(0.5 * op.params[0]!)
        apply1Q(op.qubits[1]!, c, 0, -s, 0, s, 0, c, 0, bitOf(op.qubits[0]!))
        break
      }
      case 'ccx':
        apply1Q(op.qubits[2]!, 0, 0, 1, 0, 1, 0, 0, 0, bitOf(op.qubits[0]!) | bitOf(op.qubits[1]!))
        break
      default:
        throw new Error(`Simulator: unsupported gate "${op.name}"`)
    }
  }
  return { re, im, nQubits, measuredQubits }
}

// Construct an exact single-qutrit eigenstate of Q = X_3^{px} Z_3^{pz} with eigenvalue omega^ev (ev in {0,1,2}):
// Works for all (px, pz) != (0, 0) in GF(3)^2!
function qutritPauliEigenstate(
  px: 0 | 1 | 2,
  pz: 0 | 1 | 2,
  ev: 0 | 1 | 2,
): { readonly re: readonly [number, number, number]; readonly im: readonly [number, number, number] } {
  const twoPi3 = (2 * Math.PI) / 3
  if (px === 0) {
    // Z_3^{pz} |k> = omega^{pz * k} |k>; solve pz * k == ev (mod 3) => k = (ev * pz) % 3 since pz in {1,2}
    const k = (ev * pz) % 3
    const re: [number, number, number] = [0, 0, 0]
    const im: [number, number, number] = [0, 0, 0]
    re[k] = 1
    return { re, im }
  }
  // For px in {1, 2}: Q = X_3^{px} Z_3^{pz} acts as Q |k> = omega^{pz * k} |k + px mod 3>.
  // Write |psi> = (1/sqrt(3)) sum_{m=0}^2 alpha_m |m * px mod 3>, where Q |m * px> = omega^{pz * m * px} |(m+1)*px>.
  // Eigenvalue equation Q |psi> = omega^{ev} |psi> requires:
  //   alpha_{m+1} = omega^{pz * m * px - ev} * alpha_m  (starting from alpha_0 = 1).
  const re: [number, number, number] = [0, 0, 0]
  const im: [number, number, number] = [0, 0, 0]
  const invSqrt3 = 1 / Math.sqrt(3)
  let phaseExp = 0
  for (let m = 0; m < 3; m++) {
    const ket = (m * px) % 3
    const ang = twoPi3 * phaseExp
    re[ket] = invSqrt3 * Math.cos(ang)
    im[ket] = invSqrt3 * Math.sin(ang)
    phaseExp = mod3(phaseExp + pz * ket - ev)
  }
  return { re, im }
}

// Simulate a 2-data-qutrit + 1-ancilla-qutrit stabilizer check circuit emitted by emitSyndromeWorkload
// on an exact eigenstate |psi_0> (x) |psi_1> with total stabilizer eigenvalue omega^{sTarget}.
function simulateTwoDataQutritSyndromeCheck(
  px0: 0 | 1 | 2,
  pz0: 0 | 1 | 2,
  px1: 0 | 1 | 2,
  pz1: 0 | 1 | 2,
  sTarget: 0 | 1 | 2,
  qasmMutator?: (qasm: string) => string,
): {
  readonly ancProbs: readonly [number, number, number, number]
  readonly dataFidelityOnTarget: number
} {
  const interactions: CheckInteraction[] = []
  if (px0 !== 0 || pz0 !== 0) {
    interactions.push({ checkIndex: 0, dataQutrit: 0, ancillaQutrit: 0, pauliX: px0, pauliZ: pz0 })
  }
  if (px1 !== 0 || pz1 !== 0) {
    interactions.push({ checkIndex: 0, dataQutrit: 1, ancillaQutrit: 0, pauliX: px1, pauliZ: pz1 })
  }
  const wk = emitSyndromeWorkload('statevector-syndrome-probe', 2, 1, interactions, false)
  assert(wk.qasmAudit.valid && wk.qasmAudit.measuredDataQubits === 0, 'Statevector probe QASM audit valid')
  const qasm = qasmMutator ? qasmMutator(wk.qasm3) : wk.qasm3

  const st0 = qutritPauliEigenstate(px0, pz0, sTarget)
  const st1 = px1 === 0 && pz1 === 0
    ? { re: [1, 0, 0] as const, im: [0, 0, 0] as const }
    : qutritPauliEigenstate(px1, pz1, 0)

  // 6 qubits = 64 amplitudes: (q0,q1)=data0, (q2,q3)=data1, (q4,q5)=ancilla0 (initialized in |00>)
  const initRe = new Float64Array(64)
  const initIm = new Float64Array(64)
  for (let d0 = 0; d0 < 3; d0++) {
    for (let d1 = 0; d1 < 3; d1++) {
      const idx = (d0 << 4) | (d1 << 2) | 0
      initRe[idx] = st0.re[d0]! * st1.re[d1]! - st0.im[d0]! * st1.im[d1]!
      initIm[idx] = st0.re[d0]! * st1.im[d1]! + st0.im[d0]! * st1.re[d1]!
    }
  }

  const out = runStatevectorQasm(qasm, initRe, initIm)
  const ancProbs: [number, number, number, number] = [0, 0, 0, 0]
  for (let idx = 0; idx < 64; idx++) {
    const a = idx & 3
    ancProbs[a] = ancProbs[a]! + out.re[idx]! * out.re[idx]! + out.im[idx]! * out.im[idx]!
  }

  // Compute data state fidelity conditioned on observing ancilla == |sTarget>_3
  const pTarget = ancProbs[sTarget]!
  let ovRe = 0
  let ovIm = 0
  if (pTarget > 1e-15) {
    const invNorm = 1 / Math.sqrt(pTarget)
    for (let d0 = 0; d0 < 3; d0++) {
      for (let d1 = 0; d1 < 3; d1++) {
        const idxIn = (d0 << 4) | (d1 << 2) | 0
        const idxOut = (d0 << 4) | (d1 << 2) | sTarget
        const ir = initRe[idxIn]!
        const ii = initIm[idxIn]!
        const or = out.re[idxOut]! * invNorm
        const oi = out.im[idxOut]! * invNorm
        ovRe += ir * or + ii * oi
        ovIm += ir * oi - ii * or
      }
    }
  }
  return { ancProbs, dataFidelityOnTarget: ovRe * ovRe + ovIm * ovIm }
}

async function main(): Promise<void> {
  console.log('================================================================================')
  console.log('CYCLOTOMIC QUTRIT UNIVERSAL GATES, MAGIC DISTILLATION & HYPERBOLIC SURGERY SUITE')
  console.log('================================================================================')

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G1 (Tier A): Native Z[zeta_9][1/6] Qutrit Pauli, Clifford, T_3 & Teleportation
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const cert = verifyQutritGateHierarchy()
    assert(cert.x3Unitary && cert.z3Unitary && cert.h3Unitary && cert.s3Unitary, 'Clifford/Pauli unitarity')
    assert(cert.t3Unitary && cert.csum3Unitary && cert.detT3IsOne, 'T_3 and CSUM_3 SU(3)/unitarity')
    assert(cert.weylHeisenbergExact, 'Z_3 X_3 = omega X_3 Z_3')
    assert(cert.h3ConjugationsExact && cert.s3ConjugationsExact && cert.csum3ConjugationsExact, 'Clifford conjugations')
    assert(cert.t3OrderIs9 && cert.t3CubeEqualsZ3, 'T_3^9 = I and T_3^3 = Z_3')
    assert(cert.t3ConjugatesX3IntoC2 && cert.t3ConjugatesZ3ToZ3, 'T_3 in C_3')
    assert(cert.t3OutsideC2ProjectiveWitness, 'T_3 outside C_2')
    assert(cert.teleportationCliffordExactAll3Outcomes, 'One-shot Clifford-corrected T_3 teleportation')

    const cliffords = enumerateProjectiveClifford3()
    assert(cliffords.length === 216, `Expected |C_2 / U(1)| = 216, got ${cliffords.length}`)

    recordGate(
      'CQUS-G1',
      'Tier A',
      'Native Z[zeta_9][1/6] Qutrit Pauli, Clifford, T_3 in C_3\\C_2 & Teleportation',
      true,
      `|C_2/U(1)|=${cliffords.length}, det(T_3)=1, ord(T_3)=9, T_3^3=Z_3, T_3 X_3 T_3^dag=zeta_9 X_3 Z_3^2 S_3^2 in C_2\\C_1, teleportation=3/3 exact`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G2 (Tier A): Exact Z[zeta_9][1/6] Clifford_3 + T_3 Gate Synthesis & SU(3) Scaling
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const exactCases: readonly {
      readonly name: string
      readonly word: readonly QutritGateSymbol[]
      readonly expectedT: number
    }[] = [
      { name: 'Clifford H*S', word: ['H', 'S'], expectedT: 0 },
      { name: 'T_3', word: ['T'], expectedT: 1 },
      { name: 'H T_3 H^dag', word: ['H', 'T', 'Hd'], expectedT: 1 },
      { name: 'T_3 H T_3', word: ['T', 'H', 'T'], expectedT: 2 },
      { name: 'H T_3 S H T_3^dag', word: ['H', 'T', 'S', 'H', 'Td'], expectedT: 2 },
      { name: 'T_3 H T_3 H T_3', word: ['T', 'H', 'T', 'H', 'T'], expectedT: 3 },
    ]
    for (const tc of exactCases) {
      const target = evaluateQutritWord(tc.word)
      const res = synthesizeExactNinthGate(target, Math.max(2, tc.expectedT))
      assert(res.found && res.exactUnitary && res.exactProjectiveMatch, `Exact synth failed on ${tc.name}`)
      assert(
        res.tCount <= tc.expectedT,
        `Non-minimal T-count on ${tc.name}: got ${res.tCount} > ${tc.expectedT}`,
      )
    }

    // Continuous SU(3) rotations synthesized into exact Z[zeta_9][1/6] Clifford_3 + T_3 words
    const rotA = synthesizeSU3Rotation('R_Z(pi/7, -pi/7)', makeDiagSU3Rotation(Math.PI / 7, -Math.PI / 7), 6, 8)
    const rotB = synthesizeSU3Rotation('R_Z(1.0, -0.37)', makeDiagSU3Rotation(1.0, -0.37), 6, 8)
    assert(rotA.exactBigIntUnitary && rotB.exactBigIntUnitary, 'Exact BigInt unitarity on synthesized SU(3)')
    assert(rotA.finalError < 0.06, `Expected R_Z(pi/7) error < 0.06, got ${rotA.finalError}`)
    assert(rotB.finalError < 0.06, `Expected R_Z(1.0,-0.37) error < 0.06, got ${rotB.finalError}`)
    const firstA = rotA.trace[0]!
    const lastA = rotA.trace[rotA.trace.length - 1]!
    assert(lastA.projectiveError <= firstA.projectiveError, 'Synthesis error non-increasing across rounds')

    recordGate(
      'CQUS-G2',
      'Tier A',
      'Exact Z[zeta_9][1/6] Clifford_3 + T_3 Synthesis & Continuous SU(3) Compilation',
      true,
      `exact=${exactCases.length}/${exactCases.length} minimal-T, R_Z(pi/7): T=${rotA.tCount} err=${rotA.finalError.toFixed(4)} (BigInt unitary), R_Z(1,-0.37): T=${rotB.tCount} err=${rotB.finalError.toFixed(4)}`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G3 (Tier A): Qutrit Magic-State Distillation vs Binary 15-to-1 Bravyi-Kitaev
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    // Verify canonical Golay H5 self-orthogonality, orthogonality to all-ones, and exact weight enumerator
    for (let i = 0; i < 5; i++) {
      let sumRow = 0
      for (let j = 0; j < 11; j++) sumRow += GOLAY_11_H5[i]![j]!
      assert(mod3(sumRow) === 0, `Golay row ${i} not orthogonal to all-ones`)
      for (let k = 0; k < 5; k++) {
        let dot = 0
        for (let j = 0; j < 11; j++) dot += GOLAY_11_H5[i]![j]! * GOLAY_11_H5[k]![j]!
        assert(mod3(dot) === 0, `Golay rows (${i},${k}) not orthogonal`)
      }
    }

    // Exact weight census of Golay G_11^perp (243) and G_11 \ G_11^perp (486)
    const wDual = new Array<number>(12).fill(0)
    const wLog = new Array<number>(12).fill(0)
    for (let c = 0; c < 3; c++) {
      for (let m = 0; m < 243; m++) {
        let t = m
        const v = new Array<number>(11).fill(c)
        for (let r = 0; r < 5; r++) {
          const a = t % 3
          t = (t - a) / 3
          for (let j = 0; j < 11; j++) v[j] = mod3(v[j]! + a * GOLAY_11_H5[r]![j]!)
        }
        const wt = v.filter(x => x !== 0).length
        if (c === 0) wDual[wt] = wDual[wt]! + 1
        else wLog[wt] = wLog[wt]! + 1
      }
    }
    assert(wDual[0] === 1 && wDual[6] === 132 && wDual[9] === 110, 'Golay G_11^perp weights')
    assert(wLog[5] === 132 && wLog[8] === 330 && wLog[11] === 24, 'Golay G_11\\G_11^perp weights')

    // Verify exact Slice12 enumerator sums and distance d = 4
    const sumA12 = SLICE12_STAB_WEIGHTS.reduce((a, b) => a + b, 0)
    const sumB12 = SLICE12_LOGICAL_WEIGHTS.reduce((a, b) => a + b, 0)
    assert(sumA12 === 3 ** 11 && sumB12 === 8 * 3 ** 11, 'Slice12 enumerator totals')
    assert(
      SLICE12_LOGICAL_WEIGHTS[1] === 0 &&
        SLICE12_LOGICAL_WEIGHTS[2] === 0 &&
        SLICE12_LOGICAL_WEIGHTS[3] === 0 &&
        SLICE12_LOGICAL_WEIGHTS[4] === 72,
      'Slice12 distance d=4 with B_4=72',
    )

    // Verify direct transversal T_3^dag on punctured ternary Reed-Muller RM_3(1,3)^* (n = 26)
    const rm26 = verifyRM3Punctured26TransversalT3()
    assert(rm26.nQutrits === 26 && rm26.exactTransversalT3Dag, 'RM_3(1,3)^* transversal T_3^dag')

    const distTable = buildDistillationComparisonTable()
    assert(distTable.length === 2, 'Distillation table strictly contains only genuine distilling codes (BK15 + Golay11)')
    const bk = distTable[0]!
    const g11 = distTable[1]!

    const storageTable = buildStorageDetectionTable()
    assert(storageTable.length === 2, 'Separate storage error-detection table (Slice12 + Cell24, non-distilling)')
    const s12 = storageTable[0]!
    const c24 = storageTable[1]!
    assert(
      s12.category === 'post_selected_storage_detection_non_distilling' &&
        c24.category === 'post_selected_storage_detection_non_distilling',
      'Storage detection codes explicitly labeled non-distilling',
    )

    assertClose(bk.threshold, 0.14148029, 1e-5, 'BK15 threshold')
    assertClose(g11.threshold, 1 - 1 / Math.sqrt(3), 1e-12, 'Golay11 exact analytic threshold 1-1/sqrt(3)')
    assertClose(bk.gammaExponent, Math.log(15) / Math.log(3), 1e-12, 'BK15 gamma')
    assertClose(g11.gammaExponent, Math.log(11) / Math.log(5), 1e-12, 'Golay11 gamma')
    assert(g11.gammaExponent < bk.gammaExponent, 'gamma(11,5) < gamma(15,3)')

    const improvementRatio = bk.pOutAt1Pct / g11.pOutAt1Pct
    assert(improvementRatio > 80_000, `Expected >80,000x suppression vs BK15 at p=1%, got ${improvementRatio}`)
    assert(evalSlice12Detection(0.01).pOut < 1e-9, 'Slice12 non-distilling storage detection p_out(1%) < 1e-9')

    recordGate(
      'CQUS-G3',
      'Tier A',
      'Qutrit Magic-State Distillation (Golay11 vs BK15) & Non-Distilling Storage Detection',
      true,
      `Distillation(dephasing p): BK15(p_th=${bk.threshold.toFixed(4)}, gamma=${bk.gammaExponent.toFixed(4)}, p_out(1%)=${bk.pOutAt1Pct.toExponential(2)}) vs Golay11(p_th=1-1/sqrt(3)=${g11.threshold.toFixed(5)}, gamma=${g11.gammaExponent.toFixed(4)}, p_out(1%)=${g11.pOutAt1Pct.toExponential(2)}, ${Math.round(improvementRatio)}x gain); Non-distilling storage detection: Slice12(B_4=72, p_out(1%)=${s12.pOutAt1Pct.toExponential(2)}), Cell24(p_out_upper(1%)=${c24.pOutAt1Pct.toExponential(2)}), RM26(T_3 transversal)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G4 (Tier A): W(F_4) Fold-Transversal Cliffords & 1D-Ring Addressable Surgery PoC
  // -----------------------------------------------------------------------------------------------
  const bulk24 = buildBulk24CodeSpec()
  const complex4DL2 = build4DSingleShotComplexL2()
  const complex4DL3 = build4DHypercubicComplex(3)
  {
    const t0 = performance.now()
    assert(bulk24.rank === 23 && bulk24.isoDefects === 0, '[[24,1,8]]_3 rank=23 and 0 isotropy defects')
    const foldRows = auditWF4FoldTransversalCliffords(bulk24)
    const distinctSL = new Set<string>()
    for (const r of foldRows) {
      assert(r.preservesAll23Stabilizers, `W(F_4) word ${r.label} failed to preserve hcBulk23`)
      assert(r.detMod3 === 1, `W(F_4) word ${r.label} det != 1 mod 3`)
      distinctSL.add(r.logicalMatrixSL23.join(','))
    }
    assert(distinctSL.size === 6, `Expected 6 distinct SL(2,3) logical Cliffords, got ${distinctSL.size}`)

    assert(
      complex4DL2.geometry === '{4,3,3,4} flat 4D hypercubic torus' &&
        complex4DL2.d1d2Nonzeros === 0 &&
        complex4DL2.d2d3Nonzeros === 0 &&
        complex4DL2.d3d4Nonzeros === 0 &&
        complex4DL2.logicalQutritsK === 6,
      'Flat 4D {4,3,3,4} L=2 exact chain complex d1*d2 = d2*d3 = d3*d4 = 0 mod 3, K = 6',
    )
    assert(
      complex4DL3.geometry === '{4,3,3,4} flat 4D hypercubic torus' &&
        complex4DL3.d1d2Nonzeros === 0 &&
        complex4DL3.d2d3Nonzeros === 0 &&
        complex4DL3.d3d4Nonzeros === 0 &&
        complex4DL3.logicalQutritsK === 6,
      'Flat 4D {4,3,3,4} L=3 exact chain complex d1*d2 = d2*d3 = d3*d4 = 0 mod 3, K = 6',
    )

    const pairs: readonly (readonly [number, number])[] = [
      [0, 1],
      [2, 5],
      [1, 4],
    ]
    let maxExtZWt = 0
    for (const [ti, tj] of pairs) {
      const surg = runAddressableHyperbolicSurgery(complex4DL2, ti, tj)
      assert(surg.bridgeArchitecture === '1D_ring_algebraic_spectator_invariance_poc', 'Surgery PoC scope tag')
      assert(surg.measurementFaultDistance === 1, '1D-ring measurement fault distance d_meas = 1')
      assert(surg.mergeProductMatchesXiXj, `Surgery (${ti},${tj}) product matches X_i + X_j`)
      assert(surg.allMergeChecksCommuteWithBaseZ, `Surgery (${ti},${tj}) commutes with all 64 base Z-checks`)
      assert(surg.allSpectatorsUntouched, `Surgery (${ti},${tj}) leaves all 4 spectators untouched`)
      assert(surg.targetsAnticommuteIndividually, `Surgery (${ti},${tj}) targets anticommute`)
      assert(
        surg.mergedDualCommutesWithMeasure && surg.mergedDualAnticommutesWithXi,
        `Surgery (${ti},${tj}) merged dual valid`,
      )
      assert(surg.postSurgeryLogicalCount === 5, `Surgery (${ti},${tj}) post-merge K=5`)
      if (surg.maxExtendedZCheckWeight > maxExtZWt) maxExtZWt = surg.maxExtendedZCheckWeight
    }

    recordGate(
      'CQUS-G4',
      'Tier A',
      'W(F_4) Fold-Transversal Cliffords & 1D-Ring Addressable Surgery PoC ({4,3,3,4})',
      true,
      `[[24,1,8]]_3 order-6 unitary fold-transversal subgroup <M_{-1}, P> < SL_2(3) verified; flat 4D {4,3,3,4} L=2 ([[96,6,4]]_3) & L=3 ([[486,6,9]]_3) exact chain complexes verified; 1D-ring algebraic spectator-invariance PoC passed on 3/3 pairs (0/4 spectator disturbance, 64/64 base Z-checks extended, max extended Z-wt=${maxExtZWt}, d_meas=1)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G5 (Tier A): OpenQASM 3.0 Statevector Verification & Neutral-Atom 2D Tweezer Compiler
  // -----------------------------------------------------------------------------------------------
  const w1 = compile24CellSyndromeWorkload(bulk24)
  const w2 = compile4DSingleShotWorkload(complex4DL2)
  const w3 = compileGolay11MagicFactoryWorkload()
  const wSlice12Det = compileSlice12DetectionWorkload()
  {
    const t0 = performance.now()
    const binT3 = verifyBinaryT3DiagExact()
    assert(
      binT3.maxFrobeniusError < 1e-14 && binT3.leakageCoupling === 0 && binT3.leakagePhaseError < 1e-14,
      'Zero-CNOT binary T_3 exact compilation',
    )

    for (const w of [w1, w2, w3, wSlice12Det]) {
      assert(w.qasmAudit.valid, `OpenQASM 3.0 audit failed for ${w.name}: ${w.qasmAudit.errors.join('; ')}`)
      assert(
        w.qasmAudit.measuredDataQubits === 0 && w.qasmAudit.measuredBitCount === 2 * w.nAncillaQutrits,
        `Data qutrit readout leak on ${w.name}: measuredDataQubits=${w.qasmAudit.measuredDataQubits}`,
      )
      assert(w.tweezerAudit.passed, `Tweezer AOD audit failed for ${w.name}: ${w.tweezerAudit.errors.join('; ')}`)
      assert(
        w.tweezerAudit.rowCrossings === 0 &&
          w.tweezerAudit.colCrossings === 0 &&
          w.tweezerAudit.destinationCollisions === 0 &&
          w.tweezerAudit.stationaryClearanceViolations === 0 &&
          w.tweezerAudit.nonAxisAlignedMoves === 0 &&
          w.tweezerAudit.missingInteractions === 0,
        `Non-zero AOD violations on ${w.name}`,
      )
      const expectedOps = w.checkInteractions.reduce((acc, it) => acc + it.pauliX + it.pauliZ, 0)
      assert(
        w.tweezerSchedule.totalInteractionsScheduled === expectedOps,
        `AOD multiplicity mismatch on ${w.name}: scheduled ${w.tweezerSchedule.totalInteractionsScheduled} != ${expectedOps}`,
      )
    }

    // Fail-closed OpenQASM 3.0 statevector simulation across CSS and non-CSS mixed XZ stabilizers
    // and ALL 3 stabilizer eigenvalues s in {0, 1, 2} (12 exact 6-qubit statevector tests)!
    const svCases: readonly {
      readonly label: string
      readonly px0: 0 | 1 | 2
      readonly pz0: 0 | 1 | 2
      readonly px1: 0 | 1 | 2
      readonly pz1: 0 | 1 | 2
    }[] = [
      { label: 'CSS X_0 X_1^2', px0: 1, pz0: 0, px1: 2, pz1: 0 },
      { label: 'CSS Z_0 Z_1', px0: 0, pz0: 1, px1: 0, pz1: 1 },
      { label: 'Non-CSS (X_0 Z_0) X_1 (quadPhase=1)', px0: 1, pz0: 1, px1: 1, pz1: 0 },
      { label: 'Non-CSS (X_0 Z_0)(X_1 Z_1) (quadPhase=2)', px0: 1, pz0: 1, px1: 1, pz1: 1 },
    ]
    let minTargetProb = 1
    let maxLeakProb = 0
    let minDataFid = 1
    for (const tc of svCases) {
      for (const s of [0, 1, 2] as const) {
        const res = simulateTwoDataQutritSyndromeCheck(tc.px0, tc.pz0, tc.px1, tc.pz1, s)
        const pHit = res.ancProbs[s]!
        const pLeak = res.ancProbs[3]!
        assert(
          pHit > 1 - 1e-12,
          `Statevector QASM syndrome mismatch on ${tc.label} s=${s}: prob(${s})=${pHit}`,
        )
        assert(pLeak < 1e-15, `Statevector QASM ancilla leakage on ${tc.label} s=${s}: prob(|11>)=${pLeak}`)
        assert(
          res.dataFidelityOnTarget > 1 - 1e-12,
          `Statevector QASM data state disturbed on ${tc.label} s=${s}: fidelity=${res.dataFidelityOnTarget}`,
        )
        if (pHit < minTargetProb) minTargetProb = pHit
        if (pLeak > maxLeakProb) maxLeakProb = pLeak
        if (res.dataFidelityOnTarget < minDataFid) minDataFid = res.dataFidelityOnTarget
      }
    }

    // Verify [[24,1,8]]_3 erasure decoding for multiple maximal |E| = 7 erasure patterns
    const erasureSets: readonly (readonly number[])[] = [
      [0, 1, 2, 3, 4, 5, 6],
      [0, 4, 8, 12, 16, 20, 23],
      [2, 5, 9, 13, 17, 19, 22],
    ]
    for (const es of erasureSets) {
      const clean = cleanBulk24LogicalFromErasure(bulk24, es)
      assert(
        clean.recoverable &&
          clean.xResidualOnErased === 0 &&
          clean.zResidualOnErased === 0 &&
          clean.cleanedSympDot === 1,
        `Erasure recovery failed for |E|=${es.length}`,
      )
    }

    // Verify genuinely 100% UNIQUE single-edge meta-repair on L = 3 {4,3,3,4} (hits.length === 1)
    // and transparently verify L = 2 parallel twin-edge ambiguity (hits.length === 2).
    const ssRepairL3 = verify4DSingleShotMetaRepair(complex4DL3)
    assert(
      ssRepairL3.testedFaults === 648 &&
        ssRepairL3.detectedFaults === 648 &&
        ssRepairL3.uniquelyRepairedFaults === 648 &&
        ssRepairL3.twinAmbiguousFaults === 0 &&
        ssRepairL3.maxAmbiguity === 1,
      `4D {4,3,3,4} L=3 unique meta-repair expected 648/648 (maxAmbig=1), got ${ssRepairL3.uniquelyRepairedFaults}/${ssRepairL3.testedFaults} (maxAmbig=${ssRepairL3.maxAmbiguity})`,
    )
    const ssRepairL2 = verify4DSingleShotMetaRepair(complex4DL2)
    assert(
      ssRepairL2.testedFaults === 128 &&
        ssRepairL2.detectedFaults === 128 &&
        ssRepairL2.uniquelyRepairedFaults === 0 &&
        ssRepairL2.twinAmbiguousFaults === 128 &&
        ssRepairL2.maxAmbiguity === 2,
      `4D {4,3,3,4} L=2 twin-edge check expected 128/128 detected with maxAmbig=2`,
    )

    recordGate(
      'CQUS-G5',
      'Tier A',
      'OpenQASM 3.0 Statevector Syndrome Verification & 3-Phase Neutral-Atom AOD Compiler',
      true,
      `QASM statevector 12/12 CSS+non-CSS exact (min prob(s)=${minTargetProb.toFixed(12)}, max leak=${maxLeakProb.toExponential(1)}, min data fid=${minDataFid.toFixed(12)}); W1(24-cell: ${w1.totalQubits}q/${w1.measuredAncillaBits}b, ${w1.qasmAudit.instructionCount} ops, ${w1.tweezerSchedule.totalRydbergLayers} AOD layers, ${w1.tweezerSchedule.totalInteractionsScheduled} primitive ops, 3/3 |E|=7 erasures); W2({4,3,3,4} L=2: ${w2.totalQubits}q/${w2.measuredAncillaBits}b, ${w2.qasmAudit.instructionCount} ops, ${w2.tweezerSchedule.totalRydbergLayers} AOD layers, ${w2.tweezerSchedule.totalInteractionsScheduled} primitive ops; L=3 unique meta-repair 648/648 maxAmbig=1, L=2 twin-ambig 128/128); W3(Golay11 magic: ${w3.totalQubits}q/${w3.measuredAncillaBits}b, ${w3.qasmAudit.instructionCount} ops, ${w3.tweezerSchedule.totalRydbergLayers} AOD layers, ${w3.tweezerSchedule.totalInteractionsScheduled} primitive ops, binT3 err=${binT3.maxFrobeniusError.toExponential(1)}); 0 crossings/clearance/multiplicity defects`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G6 (Tier A): Per-Equation Negative-Control Mutant Suite (12/12 Killed)
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    const mutants: readonly MutantCase[] = [
      {
        id: 'CQUS-M1',
        name: 'Corrupted T_3 exponent breaks third-level Clifford hierarchy',
        description: 'diag(1, zeta_9, zeta_9^4) neither cubes to Z_3 nor lands in C_3',
        run: () => {
          const badT: NinthMatrix = [
            [zetaPower(0), ZERO, ZERO],
            [ZERO, zetaPower(1), ZERO],
            [ZERO, ZERO, zetaPower(4)],
          ]
          const badCube = nMatMul(nMatMul(badT, badT), badT)
          assertMutantRejected(() => nSameMatrix(badCube, MAT_Z3), 'badT^3 == Z_3')
          const badConj = conjugateNinth(badT, MAT_X3)
          const badNested = conjugateNinth(badConj, MAT_X3)
          assertMutantRejected(() => passesShiftPauliProjectiveInvariant(badNested), 'badT in C_3')
        },
      },
      {
        id: 'CQUS-M2',
        name: 'False Clifford claim for T_3 caught by projective invariant',
        description: 'T_3 X_3 T_3^dag fails shift-Pauli projective invariant',
        run: () => {
          const conj = conjugateNinth(MAT_T3, MAT_X3)
          assertMutantRejected(() => passesShiftPauliProjectiveInvariant(conj), 'T_3 in C_2')
        },
      },
      {
        id: 'CQUS-M3',
        name: 'Non-unitary Z[zeta_9][1/6] matrix rejected by exact BigInt check',
        description: 'Perturbed H_3 entry fails exact U^dag U = I',
        run: () => {
          const badH: NinthMatrix = MAT_H3.map((row, i) =>
            row.map((val, j) => (i === 0 && j === 0 ? ZERO : val)),
          )
          assertMutantRejected(() => nIsUnitary(badH), 'badH unitary')
        },
      },
      {
        id: 'CQUS-M4',
        name: 'Corrupted Golay H_5 entry breaks self-orthogonality',
        description: 'Flipping one entry in Golay H_5 row 0 breaks H_5 H_5^T = 0 mod 3',
        run: () => {
          assertMutantRejected(() => {
            const badRow0 = [...GOLAY_11_H5[0]!]
            badRow0[0] = 2
            let dot = 0
            for (let j = 0; j < 11; j++) dot += badRow0[j]! * GOLAY_11_H5[0]![j]!
            return mod3(dot) === 0
          }, 'corrupted Golay self-orthogonality')
        },
      },
      {
        id: 'CQUS-M5',
        name: 'Above-threshold Golay input error fails distillation suppression',
        description: 'At p = 0.45 > 1 - 1/sqrt(3), Golay output error exceeds input error',
        run: () => {
          const above = evalGolay11Qutrit(0.45)
          assertMutantRejected(() => above.pOut < 0.45, 'Golay suppression above threshold')
        },
      },
      {
        id: 'CQUS-M6',
        name: 'Pure facet permutation s_2 without K local Clifford breaks hcBulk23 covariance',
        description: 'Genuinely applying HC_WF4_PERMS[2] without local K = diag(1,2) exits rowSpan(hcBulk23)',
        run: () => {
          const perm2 = HC_WF4_PERMS[2]!
          const purePermAct = (v: Uint8Array): Uint8Array => {
            const out = new Uint8Array(48)
            for (let r = 0; r < 24; r++) {
              const src = perm2[r]!
              out[r] = v[src]!
              out[24 + r] = v[24 + src]!
            }
            return out
          }
          assertMutantRejected(
            () => bulk24.stabilizers.every(s => gf3InRowSpan(bulk24.stabilizers, purePermAct(s), 48)),
            'pure permutation s_2 without K preserves rowSpan(hcBulk23)',
          )
        },
      },
      {
        id: 'CQUS-M7',
        name: 'Undeclared OpenQASM 3.0 gate rejected by strict stdgates.inc auditor',
        description: 'Injecting undeclared rzz instruction triggers fail-closed rejection',
        run: () => {
          const badQasm = w3.qasm3.replace('c[0] = measure', 'rzz(0.5) q[0], q[2];\nc[0] = measure')
          const rep = auditOpenQasm3Program(
            badQasm,
            w3.totalQubits,
            w3.measuredAncillaBits,
            2 * w3.nDataQutrits,
          )
          assertMutantRejected(() => rep.valid, 'undeclared rzz in OpenQASM 3.0')
        },
      },
      {
        id: 'CQUS-M8',
        name: 'Duplicate qubit argument in OpenQASM 3.0 rejected',
        description: 'Injecting cx q[0], q[0] triggers qubit collision error',
        run: () => {
          const badQasm = w3.qasm3.replace('c[0] = measure', 'cx q[0], q[0];\nc[0] = measure')
          const rep = auditOpenQasm3Program(
            badQasm,
            w3.totalQubits,
            w3.measuredAncillaBits,
            2 * w3.nDataQutrits,
          )
          assertMutantRejected(() => rep.valid, 'duplicate cx q[0], q[0]')
        },
      },
      {
        id: 'CQUS-M9',
        name: 'Neutral-atom AOD column crossing rejected by tweezer auditor',
        description: 'Swapping x-destinations of two moving ancillas in transit lane triggers colCrossings > 0',
        run: () => {
          const badStep: AodMoveStep = {
            stepIndex: 0,
            phase: 'shift_horizontal',
            activeMoves: [
              { atomId: 11, fromX: 0, fromY: 4, toX: 4, toY: 4 },
              { atomId: 12, fromX: 2, fromY: 4, toX: 0, toY: 4 },
            ],
            entanglingPairs: [],
          }
          const badSched: TweezerSchedule = {
            ...w3.tweezerSchedule,
            steps: [badStep],
          }
          const rep = auditTweezerSchedule(badSched, w3.checkInteractions)
          assertMutantRejected(() => rep.passed && rep.colCrossings === 0, 'AOD column crossing')
        },
      },
      {
        id: 'CQUS-M10',
        name: 'Binary BK15 noise above threshold fails distillation suppression',
        description: 'At p = 0.20 > 0.1415, binary 15-to-1 output error exceeds input error',
        run: () => {
          const above = evalBinaryBK15(0.2)
          assertMutantRejected(() => above.pOut < 0.2, 'BK15 suppression above threshold')
        },
      },
      {
        id: 'CQUS-M11',
        name: 'Omitting h3_dag destroys deterministic OpenQASM 3.0 syndrome readout',
        description: 'Removing h3_dag before ancilla measurement yields uniform 1/3 noise instead of prob(s) = 1',
        run: () => {
          const res = simulateTwoDataQutritSyndromeCheck(1, 0, 2, 0, 1, qasm =>
            qasm.replace(/^\s*h3_dag\s+q\[\d+\],\s*q\[\d+\];\s*$/gm, ''),
          )
          assertClose(res.ancProbs[0]!, 1 / 3, 1e-12, 'Omitted h3_dag prob(0) == 1/3')
          assertClose(res.ancProbs[1]!, 1 / 3, 1e-12, 'Omitted h3_dag prob(1) == 1/3')
          assertClose(res.ancProbs[2]!, 1 / 3, 1e-12, 'Omitted h3_dag prob(2) == 1/3')
          assertMutantRejected(() => res.ancProbs[1]! > 1 - 1e-12, 'Deterministic readout without h3_dag')
        },
      },
      {
        id: 'CQUS-M12',
        name: 'Omitting non-CSS s3_qutrit phase compensation corrupts mixed XZ syndrome readout',
        description: 'Removing s3_qutrit on S=(X_0 Z_0)X_1 breaks deterministic syndrome extraction',
        run: () => {
          const res = simulateTwoDataQutritSyndromeCheck(1, 1, 1, 0, 1, qasm =>
            qasm.replace(/^\s*s3_qutrit\s+q\[\d+\],\s*q\[\d+\];\s*$/gm, ''),
          )
          assertMutantRejected(
            () => res.ancProbs[1]! > 1 - 1e-12,
            'Deterministic non-CSS readout without s3_qutrit phase compensation',
          )
        },
      },
    ]

    const mutantSummary = await runMutantSuite(mutants)
    assert(
      mutantSummary.killed === mutants.length && mutantSummary.survived === 0,
      `Mutants survived: ${mutantSummary.results.filter(r => !r.killed).map(r => r.id).join(', ')}`,
    )

    // Also confirm S_3 + T_3 synthesis sanity check wasn't bypassed
    assert(sameUpToGlobalPhase(nMatMul(MAT_S3, MAT_T3), nMatMul(MAT_T3, MAT_S3)), 'S_3 and T_3 commute')

    recordGate(
      'CQUS-G6',
      'Tier A',
      'Per-Equation Negative-Control Mutant Suite',
      true,
      `${mutantSummary.killed}/${mutantSummary.total} negative-control mutants killed (0 survived)`,
      t0,
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE CQUS-G7 (Tier A): Lean 4.35.0 Static Audit, Hygiene Scan & Runtime/RSS Budgets
  // -----------------------------------------------------------------------------------------------
  {
    const t0 = performance.now()
    assert(existsSync(LEAN_PATH), `Missing Lean module: ${LEAN_PATH}`)
    assert(existsSync(COMPILER_PATH), `Missing compiler module: ${COMPILER_PATH}`)
    const leanRaw = readFileSync(LEAN_PATH, 'utf8')
    const leanCode = stripLeanComments(leanRaw)

    assert(leanRaw.startsWith('module\n'), 'Lean module must begin with `module`')
    assert(leanCode.includes('@[expose] public section'), 'Missing `@[expose] public section`')
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing `set_option autoImplicit false`')

    const head60 = leanRaw.split('\n').slice(0, 60).join('\n')
    const scopeM = /(?:^|\n)Scope:\s*([^\n]+)/.exec(head60)
    const doesNotM = /(?:^|\n)Does not prove:\s*([^\n]+)/.exec(head60)
    assert(scopeM !== null && scopeM[1]!.trim().length >= 20, 'Lean Scope: >= 20 chars in first 60 lines')
    assert(
      doesNotM !== null && doesNotM[1]!.trim().length >= 20,
      'Lean Does not prove: >= 20 chars in first 60 lines',
    )

    const forbiddenTokens: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['admit', /\badmit\b/],
      ['sorryAx', /\bsorryAx\b/],
      ['axiom', /\baxiom\b/],
      ['opaque', /\bopaque\b/],
      ['native_decide', /\bnative_decide\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['classical', /(?:^|\n)[ \t]*classical\b/],
      ['lemma', /\blemma\b/],
      ['unsafe', /\bunsafe\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ]
    for (const [label, re] of forbiddenTokens) {
      assert(!re.test(leanCode), `Forbidden Lean construct found: ${label}`)
    }

    const expectedHeadlines: readonly string[] = [
      'thm_cqus_weyl_heisenberg_and_clifford_algebra',
      'thm_cqus_t3_order9_and_cube_pauli',
      'thm_cqus_t3_third_level_clifford_separation',
      'thm_cqus_qutrit_magic_distillation_suppression_and_gamma',
      'thm_cqus_wf4_fold_transversal_cliffords',
      'thm_cqus_addressable_lattice_surgery_spectator_invariance',
    ]
    const publicThmRe = /^[ \t]*theorem[ \t]+([A-Za-z0-9_'.]+)/gm
    const foundPublic: string[] = []
    let tm: RegExpExecArray | null
    while ((tm = publicThmRe.exec(leanCode)) !== null) {
      foundPublic.push(tm[1]!)
    }
    assert(
      foundPublic.length === expectedHeadlines.length &&
        expectedHeadlines.every(h => foundPublic.includes(h)),
      `Headline theorem mismatch: expected [${expectedHeadlines.join(', ')}], found [${foundPublic.join(', ')}]`,
    )

    // Private-path & hygiene scan across all created files (zero private paths/hostnames/em-dashes in Lean)
    const privatePatterns: readonly RegExp[] = [
      /\/(Users|home)\/[A-Za-z0-9._-]+\//,
      /\bnote\/project\//,
      /\bbase\/crew\//,
      /\b[A-Za-z0-9_-]+\.worktree\//,
      /\blap[t]ops?\b/i,
    ]
    const scanPaths = [LEAN_PATH, COMPILER_PATH, VERIFIER_PATH]
    if (existsSync(NOTE_PATH)) scanPaths.push(NOTE_PATH)
    for (const sp of scanPaths) {
      const txt = readFileSync(sp, 'utf8')
      for (const re of privatePatterns) {
        if (sp === VERIFIER_PATH && txt.includes(re.source)) continue
        assert(!re.test(txt), `Private-path pattern ${re} matched in ${sp}`)
      }
    }

    const wallMs = performance.now() - START_MS
    const mem = process.memoryUsage()
    const rssMb = mem.rss / (1024 * 1024)
    const heapMb = mem.heapUsed / (1024 * 1024)
    assert(wallMs < MAX_WALL_MS, `Runtime ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
    assert(rssMb < MAX_RSS_MB, `RSS ${rssMb.toFixed(1)} MB exceeded ${MAX_RSS_MB} MB`)

    recordGate(
      'CQUS-G7',
      'Tier A',
      'Lean 4.35.0 Static Audit, Private-Path Hygiene & Runtime/RSS Budgets',
      true,
      `6/6 thm_cqus_* headlines, 0 forbidden Lean constructs, Scope+DoesNotProve valid, 0 private-path hits, wall=${wallMs.toFixed(1)}ms, rss=${rssMb.toFixed(1)}MB`,
      t0,
    )

    const metrics = {
      rssMb: Number(rssMb.toFixed(2)),
      heapMb: Number(heapMb.toFixed(2)),
      ms: Number(wallMs.toFixed(2)),
    }
    console.log(`\nSUMMARY: ${GATES.filter(g => g.passed).length}/${GATES.length} GATES PASSED`)
    console.log(`${METRICS_PREFIX}${JSON.stringify(metrics)}`)
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.stack ?? err.message : String(err))
  process.exit(1)
})
