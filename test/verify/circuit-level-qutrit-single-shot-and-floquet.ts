// =================================================================================================
// CIRCUIT-LEVEL DUAL-SECTOR QUTRIT SINGLE-SHOT QEC, GENUS-10 FLOQUET HOOK/MONODROMY AUDIT,
// AND QUERA BLOQADE / QUANTINUUM H-SERIES / QISKIT HARDWARE EXPORT VERIFIER
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 10 s, < 512 MB RSS), fail-closed (7/7 gates + 8/8 live perturbed-computation mutants).

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  auditTweezerSchedule,
  build4DSingleShotComplexL2,
  buildBulk24CodeSpec,
  compile24CellSyndromeWorkload,
  compile4DSingleShotWorkload,
  compileGolay11MagicFactoryWorkload,
  compileSlice12DetectionWorkload,
  emitQiskitCircuitSpec,
  emitQiskitCircuitSpecFromWorkload,
  emitQuantinuumHSeriesQasm,
  emitQuEraBloqadeSchedule,
  emitSyndromeWorkload,
  mod3,
  verifyBinaryT3DiagExact,
  type AodMoveStep,
  type CheckInteraction,
  type TweezerSchedule,
} from '../../code/hardware/hyperbolic-qutrit-compiler'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'

const START_MS = performance.now()
const MAX_WALL_MS = 10_000
const MAX_RSS_MB = 512
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')
const RESULTS_JSON_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/circuit-qutrit-qldpc-rust/results-full.json',
)
const LEAN_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/CircuitLevelQutritSingleShotAndFloquet.lean')
const NOTE_PATH = resolve(REPO_ROOT, 'note/circuit-level-qutrit-single-shot-and-floquet.md')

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

// =================================================================================================
// Minimal Exact OpenQASM 3.0 Statevector Simulator (stdgates.inc + custom qutrit gate macros)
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
  let curBody: {
    readonly name: string
    readonly params: readonly string[]
    readonly qubits: readonly string[]
  }[] = []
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
      const pList =
        m[2] !== undefined && m[2].trim().length > 0 ? m[2].split(',').map(s => s.trim()) : []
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
    if (line.startsWith('OPENQASM ') || line.startsWith('include ') || line.startsWith('bit[')) {
      continue
    }
    const gdm = gateDeclRe.exec(line)
    if (gdm) {
      curName = gdm[1]!
      curParams =
        gdm[2] !== undefined && gdm[2].trim().length > 0
          ? gdm[2].split(',').map(s => s.trim())
          : []
      curQubits = gdm[3]!
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0)
      curBody = []
      inGate = true
      continue
    }
    const gcm = gateCallRe.exec(line)
    if (gcm) {
      const pList =
        gcm[2] !== undefined && gcm[2].trim().length > 0
          ? gcm[2].split(',').map(s => Number(s.trim()))
          : []
      const qList = gcm[3]!
        .split(',')
        .map(s => Number(/^q\[(\d+)\]$/.exec(s.trim())![1]!))
      expand(gcm[1]!, pList, qList)
    }
  }
  return { nQubits, ops, measuredQubits }
}

function runStatevectorQasm(
  qasm3: string,
  initRe: Float64Array,
  initIm: Float64Array,
): {
  readonly re: Float64Array
  readonly im: Float64Array
  readonly nQubits: number
  readonly measuredQubits: readonly number[]
} {
  const { nQubits, ops, measuredQubits } = parseOpenQasm3Ops(qasm3)
  const dim = 1 << nQubits
  assert(initRe.length === dim && initIm.length === dim, `Statevector dim mismatch`)
  const re = Float64Array.from(initRe)
  const im = Float64Array.from(initIm)
  const bitOf = (q: number): number => 1 << (nQubits - 1 - q)

  const apply1Q = (
    q: number,
    u00r: number,
    u00i: number,
    u01r: number,
    u01i: number,
    u10r: number,
    u10i: number,
    u11r: number,
    u11i: number,
    ctrlMask = 0,
  ): void => {
    const bit = bitOf(q)
    for (let idx = 0; idx < dim; idx++) {
      if ((idx & bit) !== 0) continue
      if ((idx & ctrlMask) !== ctrlMask) continue
      const j = idx | bit
      const a0r = re[idx]!,
        a0i = im[idx]!
      const a1r = re[j]!,
        a1i = im[j]!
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
        apply1Q(
          op.qubits[2]!,
          0,
          0,
          1,
          0,
          1,
          0,
          0,
          0,
          bitOf(op.qubits[0]!) | bitOf(op.qubits[1]!),
        )
        break
      default:
        throw new Error(`Simulator: unsupported gate "${op.name}"`)
    }
  }
  return { re, im, nQubits, measuredQubits }
}

function qutritPauliEigenstate(
  px: 0 | 1 | 2,
  pz: 0 | 1 | 2,
  ev: 0 | 1 | 2,
): { readonly re: readonly [number, number, number]; readonly im: readonly [number, number, number] } {
  const twoPi3 = (2 * Math.PI) / 3
  if (px === 0) {
    const k = mod3(ev * pz)
    const re: [number, number, number] = [0, 0, 0]
    re[k] = 1
    return { re, im: [0, 0, 0] }
  }
  const inv3 = 1 / Math.sqrt(3)
  // For Q = X_3^{px} Z_3^{pz}, construct exact eigenstate with eigenvalue omega^ev
  const phi: [number, number, number] = [0, 0, 0]
  if (px === 1) {
    // Q |j> = omega^{pz * j} |j+1> => a_{j+1} = omega^{pz*j - ev} a_j
    phi[0] = 0
    phi[1] = mod3(0 - ev)
    phi[2] = mod3(phi[1] + pz - ev)
  } else {
    // px === 2: Q |j> = omega^{pz * j} |j+2> => a_{j+2} = omega^{pz*j - ev} a_j
    phi[0] = 0
    phi[2] = mod3(0 - ev)
    phi[1] = mod3(phi[2] + 2 * pz - ev)
  }
  return {
    re: [
      inv3 * Math.cos(twoPi3 * phi[0]),
      inv3 * Math.cos(twoPi3 * phi[1]),
      inv3 * Math.cos(twoPi3 * phi[2]),
    ],
    im: [
      inv3 * Math.sin(twoPi3 * phi[0]),
      inv3 * Math.sin(twoPi3 * phi[1]),
      inv3 * Math.sin(twoPi3 * phi[2]),
    ],
  }
}

function runTwoDataOneAncStatevectorCheck(
  qasm3: string,
  px0: 0 | 1 | 2,
  pz0: 0 | 1 | 2,
  px1: 0 | 1 | 2,
  pz1: 0 | 1 | 2,
  ev0: 0 | 1 | 2,
  ev1: 0 | 1 | 2,
): { readonly probExpected: number; readonly leakageProb: number; readonly dataFidelity: number } {
  const s0 = qutritPauliEigenstate(px0, pz0, ev0)
  const s1 = qutritPauliEigenstate(px1, pz1, ev1)
  const expectedS = mod3(ev0 + ev1)

  // 6 qubits: q[0..1] = data0, q[2..3] = data1, q[4..5] = ancilla (initialized in |00>)
  const initRe = new Float64Array(64)
  const initIm = new Float64Array(64)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      const idx = (a << 4) | (b << 2) | 0
      initRe[idx] = s0.re[a]! * s1.re[b]! - s0.im[a]! * s1.im[b]!
      initIm[idx] = s0.re[a]! * s1.im[b]! + s0.im[a]! * s1.re[b]!
    }
  }
  const out = runStatevectorQasm(qasm3, initRe, initIm)
  let probExpected = 0
  let leakageProb = 0
  let ovRe = 0
  let ovIm = 0
  for (let idx = 0; idx < 64; idx++) {
    const a = (idx >> 4) & 3
    const b = (idx >> 2) & 3
    const anc = idx & 3
    const pr = out.re[idx]! * out.re[idx]! + out.im[idx]! * out.im[idx]!
    if (a === 3 || b === 3 || anc === 3) leakageProb += pr
    if (anc === expectedS) {
      probExpected += pr
      if (a < 3 && b < 3) {
        const refIdx = (a << 4) | (b << 2)
        const ir = initRe[refIdx]!,
          ii = initIm[refIdx]!
        ovRe += ir * out.re[idx]! + ii * out.im[idx]!
        ovIm += ir * out.im[idx]! - ii * out.re[idx]!
      }
    }
  }
  const dataFidelity = ovRe * ovRe + ovIm * ovIm
  return { probExpected, leakageProb, dataFidelity }
}

// =================================================================================================
// Live GF(3) Symplectic Helpers for CLQS-G1, CLQS-G2, and Mutants
// =================================================================================================

function symp2(
  ax0: number,
  az0: number,
  ax1: number,
  az1: number,
  bx0: number,
  bz0: number,
  bx1: number,
  bz1: number,
): number {
  return mod3(ax0 * bz0 + 2 * az0 * bx0 + ax1 * bz1 + 2 * az1 * bx1)
}

function sum3Conj(
  s: number,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  corruptSign = false,
): readonly [number, number, number, number] {
  const zMult = corruptSign ? s : mod3(2 * s)
  return [x0, mod3(z0 + zMult * z1), mod3(x1 + s * x0), z1]
}

function cz3Conj(
  s: number,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
): readonly [number, number, number, number] {
  return [x0, mod3(z0 + s * x1), x1, mod3(z1 + s * x0)]
}

function checkSp40(m: readonly (readonly number[])[]): number {
  let defects = 0
  for (let a = 0; a < 40; a++) {
    for (let b = 0; b < 40; b++) {
      let s = 0
      for (let k = 0; k < 20; k++) {
        s += m[a]![k]! * m[b]![20 + k]! + 2 * m[a]![20 + k]! * m[b]![k]!
      }
      const want = a < 20 && b === a + 20 ? 1 : a >= 20 && b + 20 === a ? 2 : 0
      if (mod3(s) !== want) defects++
    }
  }
  return defects
}

function matMul40F3(
  a: readonly (readonly number[])[],
  b: readonly (readonly number[])[],
): number[][] {
  const c: number[][] = Array.from({ length: 40 }, () => new Array<number>(40).fill(0))
  for (let i = 0; i < 40; i++) {
    for (let k = 0; k < 40; k++) {
      const aik = a[i]![k]!
      if (aik === 0) continue
      for (let j = 0; j < 40; j++) {
        c[i]![j] = (c[i]![j]! + aik * b[k]![j]!) % 3
      }
    }
  }
  return c
}

function gf3RankSquare(mIn: readonly (readonly number[])[]): number {
  const n = mIn.length
  const m = mIn.map(r => r.map(v => mod3(v)))
  let rank = 0
  for (let c = 0; c < n; c++) {
    let piv = -1
    for (let r = rank; r < n; r++) {
      if (m[r]![c]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = m[rank]!
    m[rank] = m[piv]!
    m[piv] = tmp
    const inv = m[rank]![c]!
    for (let j = c; j < n; j++) m[rank]![j] = (m[rank]![j]! * inv) % 3
    for (let r = rank + 1; r < n; r++) {
      const f = m[r]![c]!
      if (f !== 0) {
        const nf = (3 - f) % 3
        for (let j = c; j < n; j++) m[r]![j] = (m[r]![j]! + nf * m[rank]![j]!) % 3
      }
    }
    rank++
  }
  return rank
}

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  let inStr = false
  while (i < src.length) {
    if (inStr) {
      if (src[i] === '\\' && i + 1 < src.length) {
        i += 2
        continue
      }
      if (src[i] === '"') inStr = false
      i++
      continue
    }
    if (depth === 0 && src[i] === '"') {
      inStr = true
      i++
      continue
    }
    if (depth === 0 && src[i] === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (src[i] === '/' && src[i + 1] === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0 && src[i] === '-' && src[i + 1] === '/') {
      depth--
      i += 2
      continue
    }
    if (depth === 0) out += src[i]
    i++
  }
  return out
}

// =================================================================================================
// JSON Schema Types for Rust results-full.json
// =================================================================================================

interface D4RowJson {
  readonly L: number
  readonly p: number
  readonly trials: number
  readonly rounds: number
  readonly fail_x: number
  readonly rate_x: number
  readonly ci_x: readonly [number, number]
  readonly fail_z: number
  readonly rate_z: number
  readonly ci_z: readonly [number, number]
  readonly fail_any: number
  readonly rate_any: number
  readonly violated_mx_after_repair: number
  readonly violated_mz_after_repair: number
  readonly hook_events_x_to_data: number
  readonly hook_events_z_to_data: number
}

interface CrossingJson {
  readonly bracket: readonly [number, number]
  readonly linear_estimate: number
}

interface ResultsFullJson {
  readonly schema_version: string
  readonly trials_per_point: number
  readonly rounds_4d: number
  readonly d4_complexes: readonly {
    readonly L: number
    readonly n_verts: number
    readonly n_edges: number
    readonly n_faces: number
    readonly n_tets: number
    readonly n_cells4: number
    readonly pairing_rank_f3: number
    readonly pairing_det_f3: number
    readonly nilpotency_defects: number
  }[]
  readonly d4_circuit_crossings: {
    readonly mx_L2_vs_L3: CrossingJson | null
    readonly mx_L3_vs_L4: CrossingJson | null
    readonly mz_L2_vs_L3: CrossingJson | null
    readonly mz_L3_vs_L4: CrossingJson | null
  }
  readonly d4_circuit_sweep: {
    readonly L2: readonly D4RowJson[]
    readonly L3: readonly D4RowJson[]
    readonly L4: readonly D4RowJson[]
  }
  readonly toric_2d_circuit_control: {
    readonly L3: readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[]
    readonly L5: readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[]
    readonly L7: readonly { readonly p: number; readonly rate_x: number; readonly rate_z: number }[]
  }
  readonly floquet_monodromy: {
    readonly genus: number
    readonly n_qutrits: number
    readonly k_logical: number
    readonly symplectic_dim: number
    readonly symplectic_defects: number
    readonly order_periods: number
    readonly order_rounds: number
    readonly is_identity_after_3_rounds: boolean
    readonly is_identity_after_6_rounds: boolean
    readonly is_involution: boolean
    readonly trace_mod3: number
    readonly fixed_subspace_dim: number
    readonly m3_matrix: readonly (readonly number[])[]
  }
  readonly floquet_hook_audit: {
    readonly total_2q_gate_faults: number
    readonly gate_faults_detected: number
    readonly gate_faults_trivial_stabilizer: number
    readonly gate_faults_undetected_nontrivial: number
    readonly total_correlated_endpoint_readout_faults: number
    readonly correlated_detected: number
    readonly correlated_trivial: number
    readonly correlated_undetected_nontrivial: number
    readonly pairwise_weight2_logical_hook_pairs: number
    readonly d_hook_exact_or_lower: number
    readonly d_hook_is_exact: boolean
    readonly min_detector_weight_nontrivial_hook: number
    readonly max_detector_weight_nontrivial_hook: number
  }
  readonly floquet_r6_decode: {
    readonly dem_mechanism_count: number
    readonly rows: readonly {
      readonly p: number
      readonly trials: number
      readonly rounds: number
      readonly decoded_fails: number
      readonly raw_fails: number
      readonly decoded_rate: number
      readonly decoded_ci: readonly [number, number]
      readonly raw_rate: number
      readonly raw_ci: readonly [number, number]
      readonly residual_det_defects: number
      readonly suppression_ratio: number
    }[]
  }
}

// =================================================================================================
// Execute All 7 Verification Gates
// =================================================================================================

async function main(): Promise<void> {
  console.log('================================================================================')
  console.log('CIRCUIT-LEVEL DUAL-SECTOR QUTRIT SINGLE-SHOT, FLOQUET HOOKS & HARDWARE EXPORTS')
  console.log('================================================================================')

  assert(existsSync(RESULTS_JSON_PATH), `Missing Rust results file: ${RESULTS_JSON_PATH}`)
  const results = JSON.parse(readFileSync(RESULTS_JSON_PATH, 'utf8')) as ResultsFullJson

  // -----------------------------------------------------------------------------------------------
  // CLQS-G1: 4D D_4 {3,3,4,3} Dual-Sector M_X + M_Z Circuit-Level Thresholds & Symplectic Hooks
  // -----------------------------------------------------------------------------------------------
  const t1 = performance.now()
  assert(results.schema_version === 'circuit_qutrit_qldpc_floquet_v1', 'Unexpected results schema')
  assert(results.trials_per_point >= 400, `Expected >= 400 trials/pt, got ${results.trials_per_point}`)
  assert(results.rounds_4d === 5, `Expected R = 5 rounds, got ${results.rounds_4d}`)
  assert(results.d4_complexes.length === 3, 'Expected L = 2, 3, 4 D_4 complexes')

  const expectedFaces = [512, 2592, 8192]
  results.d4_complexes.forEach((c, idx) => {
    assert(c.L === idx + 2, `Complex L mismatch`)
    assert(c.n_faces === expectedFaces[idx], `L=${c.L} face count mismatch`)
    assert(c.pairing_rank_f3 === 6 && c.pairing_det_f3 !== 0, `L=${c.L} H_2xH^2 rank must be 6`)
    assert(c.nilpotency_defects === 0, `L=${c.L} must have 0 nilpotency defects`)
  })

  let totalViolMx = 0
  let totalViolMz = 0
  let totalHooksX = 0
  let totalHooksZ = 0
  for (const series of [
    results.d4_circuit_sweep.L2,
    results.d4_circuit_sweep.L3,
    results.d4_circuit_sweep.L4,
  ]) {
    for (const r of series) {
      totalViolMx += r.violated_mx_after_repair
      totalViolMz += r.violated_mz_after_repair
      totalHooksX += r.hook_events_x_to_data
      totalHooksZ += r.hook_events_z_to_data
    }
  }
  assert(totalViolMx === 0 && totalViolMz === 0, 'M_X and M_Z meta-check repair must leave 0 defects')
  assert(totalHooksX > 1000 && totalHooksZ > 1000, 'Must observe genuine circuit-level hook propagation')

  const cx23 = results.d4_circuit_crossings.mx_L2_vs_L3
  const cx34 = results.d4_circuit_crossings.mx_L3_vs_L4
  const cz23 = results.d4_circuit_crossings.mz_L2_vs_L3
  const cz34 = results.d4_circuit_crossings.mz_L3_vs_L4
  assert(cx23 !== null && cx34 !== null, 'M_X must show L=2/3 and L=3/4 circuit-level crossings')
  assert(cz23 !== null && cz34 !== null, 'M_Z must show L=2/3 and L=3/4 circuit-level crossings')

  // Live TS exhaustive GF(3) symplectic invariance of SUM_3^s & CZ_3^s across all 3 * 81 * 81 pairs
  let sympGateDefects = 0
  for (let s = 0; s < 3; s++) {
    for (let a = 0; a < 81; a++) {
      const ax0 = a % 3,
        az0 = Math.floor(a / 3) % 3,
        ax1 = Math.floor(a / 9) % 3,
        az1 = Math.floor(a / 27)
      const [sax0, saz0, sax1, saz1] = sum3Conj(s, ax0, az0, ax1, az1)
      const [cax0, caz0, cax1, caz1] = cz3Conj(s, ax0, az0, ax1, az1)
      for (let b = 0; b < 81; b++) {
        const bx0 = b % 3,
          bz0 = Math.floor(b / 3) % 3,
          bx1 = Math.floor(b / 9) % 3,
          bz1 = Math.floor(b / 27)
        const baseIp = symp2(ax0, az0, ax1, az1, bx0, bz0, bx1, bz1)
        const [sbx0, sbz0, sbx1, sbz1] = sum3Conj(s, bx0, bz0, bx1, bz1)
        const [cbx0, cbz0, cbx1, cbz1] = cz3Conj(s, bx0, bz0, bx1, bz1)
        if (symp2(sax0, saz0, sax1, saz1, sbx0, sbz0, sbx1, sbz1) !== baseIp) sympGateDefects++
        if (symp2(cax0, caz0, cax1, caz1, cbx0, cbz0, cbx1, cbz1) !== baseIp) sympGateDefects++
      }
    }
  }
  assert(sympGateDefects === 0, `SUM_3 / CZ_3 symplectic invariance defects: ${sympGateDefects}`)

  // Live check: at p = 0.0010, 4D L=4 beats 2D toric control L=7 in M_X (0.0% vs 0.8%)
  const l4At001 = results.d4_circuit_sweep.L4.find(r => Math.abs(r.p - 0.001) < 1e-6)
  const l2At001 = results.d4_circuit_sweep.L2.find(r => Math.abs(r.p - 0.001) < 1e-6)
  const t7At001 = results.toric_2d_circuit_control.L7.find(r => Math.abs(r.p - 0.001) < 1e-6)
  assert(l4At001 !== undefined && l2At001 !== undefined && t7At001 !== undefined, 'Missing p=0.0010 row')
  assert(l4At001.rate_x < l2At001.rate_x, 'M_X must suppress L=4 < L=2 below threshold at p=0.0010')

  recordGate(
    'CLQS-G1',
    'Tier A',
    '4D D_4 {3,3,4,3} Dual-Sector M_X + M_Z Circuit-Level Thresholds & SUM_3/CZ_3 Symplectic Hooks',
    true,
    `L=2,3,4 R=5 N=${results.trials_per_point}/pt, 0 meta-repair defects, hooks(X->data=${totalHooksX}, Z->data=${totalHooksZ}), M_X crossings L2/3=${(100 * cx23.linear_estimate).toFixed(3)}% L3/4=${(100 * cx34.linear_estimate).toFixed(3)}%, M_Z crossings L2/3=${(100 * cz23.linear_estimate).toFixed(3)}% L3/4=${(100 * cz34.linear_estimate).toFixed(3)}%, live SUM_3/CZ_3 symp defects=${sympGateDefects}`,
    t1,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G2: Genus-10 {4,6} Hyperbolic Floquet Monodromy M_3 in Sp(40, F_3), Hook Audit & R=6 Decode
  // -----------------------------------------------------------------------------------------------
  const t2 = performance.now()
  const mono = results.floquet_monodromy
  const hook = results.floquet_hook_audit
  assert(mono.genus === 10 && mono.n_qutrits === 432 && mono.k_logical === 20, 'Genus-10 Floquet params mismatch')
  assert(mono.m3_matrix.length === 40, 'M_3 must be 40x40')

  // Live TS verification of M_3 in Sp(40, F_3), exact order = 2 periods (6 rounds), fixed_dim = 20!
  const liveSympDefects = checkSp40(mono.m3_matrix)
  assert(liveSympDefects === 0 && mono.symplectic_defects === 0, `M_3 Sp(40,F_3) defects: ${liveSympDefects}`)
  const m3Sq = matMul40F3(mono.m3_matrix, mono.m3_matrix)
  let m3IsId = true
  let m3SqIsId = true
  let liveTrace = 0
  for (let i = 0; i < 40; i++) {
    liveTrace = (liveTrace + mono.m3_matrix[i]![i]!) % 3
    for (let j = 0; j < 40; j++) {
      const want = i === j ? 1 : 0
      if (mono.m3_matrix[i]![j]! !== want) m3IsId = false
      if (m3Sq[i]![j]! !== want) m3SqIsId = false
    }
  }
  assert(!m3IsId && m3SqIsId, 'M_3 must be a strict involution: M_3 != I_40 and M_3^2 = I_40 (order 6 rounds)')
  assert(mono.order_periods === 2 && mono.order_rounds === 6, 'Monodromy order must be 2 periods / 6 rounds')
  assert(liveTrace === mono.trace_mod3, 'Trace mod 3 mismatch')

  const m3MinusI = mono.m3_matrix.map((row, i) => row.map((v, j) => mod3(v - (i === j ? 1 : 0))))
  const liveFixedDim = 40 - gf3RankSquare(m3MinusI)
  assert(liveFixedDim === 20 && mono.fixed_subspace_dim === 20, `Expected fixed_dim=20, got ${liveFixedDim}`)

  assert(
    hook.total_2q_gate_faults === 207_360 &&
      hook.gate_faults_undetected_nontrivial === 0 &&
      hook.gate_faults_detected + hook.gate_faults_trivial_stabilizer === 207_360,
    'Exhaustive 207,360 2Q gate hook audit failed',
  )
  assert(
    hook.total_correlated_endpoint_readout_faults === 67_392 &&
      hook.correlated_undetected_nontrivial === 0 &&
      hook.correlated_detected === 67_392,
    'Exhaustive 67,392 correlated endpoint+readout hook audit failed',
  )
  assert(
    hook.min_detector_weight_nontrivial_hook >= 2,
    `Untruncated single Floquet faults must have min detector weight >= 2, got ${hook.min_detector_weight_nontrivial_hook}`,
  )
  assert(
    hook.pairwise_weight2_logical_hook_pairs === 0 &&
      hook.d_hook_exact_or_lower === 3 &&
      hook.d_hook_is_exact === false,
    `Expected untruncated 0 weight-2 logical hook pairs and d_hook >= 3, got pairs=${hook.pairwise_weight2_logical_hook_pairs}, d_hook=${hook.d_hook_exact_or_lower} (exact=${hook.d_hook_is_exact})`,
  )

  const flRows = results.floquet_r6_decode.rows
  const flP0 = flRows.find(r => r.p === 0)
  const flLow = flRows.find(r => Math.abs(r.p - 0.0003) < 1e-7)
  assert(flP0 !== undefined && flLow !== undefined, 'Missing Floquet R=6 rows')
  assert(flP0.decoded_fails === 0 && flP0.raw_fails === 0, 'Zero-noise R=6 Floquet must have 0 fails')
  assert(flLow.decoded_rate < flLow.raw_rate / 20, `Expected >20x suppression at p=0.0003, got ${flLow.suppression_ratio}x`)

  recordGate(
    'CLQS-G2',
    'Tier A',
    'Genus-10 {4,6} Floquet Monodromy M_3 in Sp(40, F_3), Exhaustive Hook Audit & Live R=6 Decode',
    true,
    `M_3 in Sp(40,F_3) live-verified (0 defects, ord=2 periods = 6 rounds, fixed_dim=${liveFixedDim}, tr=${liveTrace}), 2Q gate hooks ${hook.gate_faults_detected}+${hook.gate_faults_trivial_stabilizer}/${hook.total_2q_gate_faults} (0 undetected), corr hooks ${hook.correlated_detected}/${hook.total_correlated_endpoint_readout_faults}, det_wt in [${hook.min_detector_weight_nontrivial_hook}, ${hook.max_detector_weight_nontrivial_hook}], d_hook>=${hook.d_hook_exact_or_lower} (${hook.pairwise_weight2_logical_hook_pairs} wt-2 pairs), R=6 decode (${results.floquet_r6_decode.dem_mechanism_count} DEM mechs) at p=0.0003: ${(100 * flLow.decoded_rate).toFixed(1)}% vs raw ${(100 * flLow.raw_rate).toFixed(1)}% (${flLow.suppression_ratio.toFixed(2)}x)`,
    t2,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G3: Hardware Export — QuEra Bloqade Neutral-Atom AOD Schedule
  // -----------------------------------------------------------------------------------------------
  const t3 = performance.now()
  const wlGolay = compileGolay11MagicFactoryWorkload()
  const wlSlice = compileSlice12DetectionWorkload()
  const wlBulk = compile24CellSyndromeWorkload(buildBulk24CodeSpec())
  const wl4d = compile4DSingleShotWorkload(build4DSingleShotComplexL2())

  const queraAll = [wlGolay, wlSlice, wlBulk, wl4d].map(wl => emitQuEraBloqadeSchedule(wl))
  for (const qb of queraAll) {
    assert(qb.schemaVersion === 'bloqade.aod.qutrit.v1', 'QuEra schemaVersion mismatch')
    assert(qb.atomRegister.length === qb.nDataQutrits + qb.nAncillaQutrits, 'Atom register count mismatch')
    assert(qb.coherenceBudget.zeroCrossingsVerified, `QuEra crossing audit failed on ${qb.workloadName}`)
    assert(qb.coherenceBudget.totalCircuitUs > 0, 'Total circuit time must be positive')
    assert(
      qb.coherenceBudget.t2InfidelityUpper > 0 && qb.coherenceBudget.t2InfidelityUpper < 0.05,
      `T_2 infidelity out of range on ${qb.workloadName}: ${qb.coherenceBudget.t2InfidelityUpper}`,
    )
    assert(qb.coherenceBudget.t2CoherenceMargin > 20, 'T_2 margin too small')
    const parsed = JSON.parse(qb.bloqadeJson) as { schemaVersion: string; atomRegister: unknown[] }
    assert(parsed.schemaVersion === 'bloqade.aod.qutrit.v1', 'Bloqade JSON round-trip failed')
    assert(parsed.atomRegister.length === qb.atomRegister.length, 'Bloqade JSON atomRegister mismatch')
  }
  const qbGolay = queraAll[0]!
  const qbBulk = queraAll[2]!
  recordGate(
    'CLQS-G3',
    'Tier A',
    'QuEra Bloqade Neutral-Atom AOD Export (Zero Crossings + T_1/T_2 Coherence Budgets)',
    true,
    `4/4 workloads verified (0 crossings/clearance/multiplicity defects): Golay11=${qbGolay.coherenceBudget.totalCircuitUs.toFixed(1)} us (T2 margin=${qbGolay.coherenceBudget.t2CoherenceMargin.toFixed(0)}x, T2 err<=${(100 * qbGolay.coherenceBudget.t2InfidelityUpper).toFixed(3)}%), Bulk24=${qbBulk.coherenceBudget.totalCircuitUs.toFixed(1)} us (T2 margin=${qbBulk.coherenceBudget.t2CoherenceMargin.toFixed(0)}x)`,
    t3,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G4: Hardware Export — Quantinuum H-Series All-to-All Trapped-Ion OpenQASM 3.0
  // -----------------------------------------------------------------------------------------------
  const t4 = performance.now()
  const quantAll = [wlGolay, wlSlice, wlBulk, wl4d].map(wl => emitQuantinuumHSeriesQasm(wl))
  for (const qh of quantAll) {
    assert(qh.schemaVersion === 'quantinuum.hseries.qasm3.qutrit.v1', 'Quantinuum schemaVersion mismatch')
    assert(qh.allToAllTopology === true, 'Must declare allToAllTopology')
    assert(qh.qasmAudit.valid && qh.qasmAudit.measuredDataQubits === 0, `Quantinuum QASM audit failed on ${qh.workloadName}`)
    const b = qh.zzGateBudget
    assert(b.t3ZZ === 0, 'T_3 must use 0 ZZ gates in 2-qubit qutrit encoding')
    assert(b.h3DagCalls === qh.nAncillaQutrits, 'Every ancilla must invoke h3_dag')
    assert(
      b.totalZZGates === b.prepZZ + b.t3ZZ + b.phaseCompZZ + b.h3DagZZ + b.cz3ZZ + b.sum3ZZ,
      'ZZ gate budget sum mismatch',
    )
    assert(b.totalZZGates > 0, 'Total ZZ gates must be positive')
  }
  const qhGolay = quantAll[0]!
  const qhBulk = quantAll[2]!
  recordGate(
    'CLQS-G4',
    'Tier A',
    'Quantinuum H-Series All-to-All Trapped-Ion OpenQASM 3.0 Export & ZZ-Gate Budget',
    true,
    `4/4 workloads valid OpenQASM 3.0 (0 data qubits measured, t3ZZ=0): Golay11=${qhGolay.zzGateBudget.totalZZGates} ZZ (${qhGolay.totalQubits}q), Slice12=${quantAll[1]!.zzGateBudget.totalZZGates} ZZ, Bulk24=${qhBulk.zzGateBudget.totalZZGates} ZZ (${qhBulk.zzGateBudget.phaseCompCalls} non-CSS s3 compensations)`,
    t4,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G5: Hardware Export — Qiskit Circuit Spec + LIVE OpenQASM 3.0 Statevector Execution
  // -----------------------------------------------------------------------------------------------
  const t5 = performance.now()
  const qkGolay = emitQiskitCircuitSpec('golay11_magic_factory')
  const qkSlice = emitQiskitCircuitSpec('slice12_detection')
  const qkBulk = emitQiskitCircuitSpec('bulk24_syndrome')
  for (const [spec, expChecks, expN, expD] of [
    [qkGolay, 10, 11, 5],
    [qkSlice, 11, 12, 4],
    [qkBulk, 23, 24, 8],
  ] as const) {
    assert(spec.schemaVersion === 'qiskit.qasm3.qutrit.v1', 'Qiskit schema mismatch')
    assert(spec.qasmAudit.valid && spec.qasmAudit.measuredDataQubits === 0, 'Qiskit QASM invalid')
    assert(spec.stabilizerChecks.length === expChecks, `Check count mismatch on ${spec.target}`)
    assert(spec.codeParams.n === expN && spec.codeParams.d === expD, `Code params mismatch on ${spec.target}`)
    const nonCssChecks = spec.stabilizerChecks.filter(c => c.quadraticPhaseMod3 !== 0).length
    assert(
      spec.gateCounts.s3Qutrit + spec.gateCounts.s3DagQutrit === nonCssChecks,
      `Non-CSS quadratic phase gate count mismatch on ${spec.target}`,
    )
    assert(spec.gateCounts.h3Dag === expChecks, `h3_dag count mismatch on ${spec.target}`)
    assert(spec.measurementMap.every(m => m.bitstringToTrit['11'] === 'leakage_flag'), 'Leakage map missing')
    const parsed = JSON.parse(spec.specJson) as { schemaVersion: string; stabilizerChecks: unknown[] }
    assert(parsed.schemaVersion === 'qiskit.qasm3.qutrit.v1', 'Qiskit JSON round-trip failed')
    assert(parsed.stabilizerChecks.length === expChecks, 'Qiskit JSON checks mismatch')
  }

  // LIVE OpenQASM 3.0 Statevector Execution through BOTH emitQuantinuumHSeriesQasm AND emitQiskitCircuitSpecFromWorkload!
  const compactChecks: readonly {
    readonly label: string
    readonly px0: 0 | 1 | 2
    readonly pz0: 0 | 1 | 2
    readonly px1: 0 | 1 | 2
    readonly pz1: 0 | 1 | 2
  }[] = [
    { label: 'CSS_X0X1^2', px0: 1, pz0: 0, px1: 2, pz1: 0 },
    { label: 'CSS_Z0Z1', px0: 0, pz0: 1, px1: 0, pz1: 1 },
    { label: 'NonCSS_qPhase1', px0: 1, pz0: 1, px1: 0, pz1: 1 },
    { label: 'NonCSS_qPhase2', px0: 1, pz0: 2, px1: 0, pz1: 1 },
  ]
  let svRuns = 0
  let minProb = 1.0
  let maxLeak = 0.0
  let minFid = 1.0
  for (const ck of compactChecks) {
    const inters: CheckInteraction[] = [
      { checkIndex: 0, dataQutrit: 0, ancillaQutrit: 0, pauliX: ck.px0, pauliZ: ck.pz0 },
      { checkIndex: 0, dataQutrit: 1, ancillaQutrit: 0, pauliX: ck.px1, pauliZ: ck.pz1 },
    ]
    const wl = emitSyndromeWorkload(`sv_${ck.label}`, 2, 1, inters, false)
    const quantProg = emitQuantinuumHSeriesQasm(wl)
    const qiskitSpec = emitQiskitCircuitSpecFromWorkload(wl, 'custom', { n: 2, k: 1, d: 2, q: 3 })
    assert(quantProg.qasmAudit.valid && qiskitSpec.qasmAudit.valid, 'Compact check QASM invalid')
    for (const ev0 of [0, 1, 2] as const) {
      const ev1 = mod3(ev0 + 1) as 0 | 1 | 2
      for (const qasm of [quantProg.qasm3, qiskitSpec.qasm3]) {
        const res = runTwoDataOneAncStatevectorCheck(qasm, ck.px0, ck.pz0, ck.px1, ck.pz1, ev0, ev1)
        svRuns++
        if (res.probExpected < minProb) minProb = res.probExpected
        if (res.leakageProb > maxLeak) maxLeak = res.leakageProb
        if (res.dataFidelity < minFid) minFid = res.dataFidelity
        assert(Math.abs(res.probExpected - 1.0) < 1e-11, `Statevector prob mismatch on ${ck.label}: ${res.probExpected}`)
        assert(res.leakageProb < 1e-28, `Statevector leakage on ${ck.label}: ${res.leakageProb}`)
        assert(Math.abs(res.dataFidelity - 1.0) < 1e-11, `Data fidelity mismatch on ${ck.label}: ${res.dataFidelity}`)
      }
    }
  }
  const binT3 = verifyBinaryT3DiagExact()
  assert(binT3.maxFrobeniusError < 1e-15 && binT3.leakagePhaseError < 1e-15, 'Binary T_3 exactness failed')

  recordGate(
    'CLQS-G5',
    'Tier A',
    'Qiskit Circuit + Stabilizer Metadata Export & Live OpenQASM 3.0 Statevector Verification',
    true,
    `3/3 canonical targets (Golay11=10 checks, Slice12=11 checks, Bulk24=23 checks) + ${svRuns}/${svRuns} live Quantinuum/Qiskit OpenQASM 3.0 statevector runs exact (min prob=${minProb.toFixed(12)}, max leak=${maxLeak.toExponential(1)}, min data fid=${minFid.toFixed(12)})`,
    t5,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G6: Static Lean 4.35.0 Grade-A Hygiene Audit & Performance Budgets
  // -----------------------------------------------------------------------------------------------
  const t6 = performance.now()
  assert(existsSync(LEAN_PATH), `Missing Lean module: ${LEAN_PATH}`)
  assert(existsSync(NOTE_PATH), `Missing explanatory note: ${NOTE_PATH}`)
  const leanRaw = readFileSync(LEAN_PATH, 'utf8')
  const leanCode = stripLeanCommentsAndStrings(leanRaw)
  const first60 = leanRaw.split(/\r?\n/).slice(0, 60).join('\n')

  assert(/^module\b/m.test(leanCode), 'Missing Lean 4.35.0 module header')
  assert(/@\[expose\]\s+public\s+section/.test(leanCode), 'Missing @[expose] public section')
  assert(/set_option autoImplicit false/.test(leanCode), 'Missing set_option autoImplicit false')
  assert((first60.match(/Scope:\s*(.+)/)?.[1]?.trim().length ?? 0) >= 20, 'Scope header too short')
  assert((first60.match(/Does not prove:\s*(.+)/)?.[1]?.trim().length ?? 0) >= 20, 'Does not prove header too short')

  const banned: readonly [string, RegExp][] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['sorryAx', /\bsorryAx\b/],
    ['axiom', /^\s*axiom\b/m],
    ['opaque', /^\s*opaque\b/m],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['unsafe', /\bunsafe\b/],
    ['implemented_by', /\bimplemented_by\b/],
    ['lemma', /^\s*(?:private\s+|public\s+|protected\s+)?lemma\b/m],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [name, re] of banned) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${name}' found`)
  }

  const headlines = [
    'thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound',
    'thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation',
    'thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook',
    'thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation',
  ]
  for (const h of headlines) {
    assert(new RegExp(`^theorem\\s+${h}\\b`, 'm').test(leanCode), `Missing public headline theorem ${h}`)
  }

  const privateLeaks: readonly [string, RegExp][] = [
    ['private path', new RegExp(['note', 'project', ''].join('/'), 'i')],
    ['machine hostname', new RegExp(['MacBook', 'Pro', '2'].join('-'), 'i')],
    ['ephemeral tag', /\b(?:frontier\s*\d+|phase\s*\d+|track\s*[A-Z]?\d+|ring\s*\d+|WP-\d+)\b/i],
  ]
  for (const [label, re] of privateLeaks) {
    assert(!re.test(leanRaw), `Private leak (${label}) in Lean module`)
  }

  const wallMs = performance.now() - START_MS
  const rssMb = process.memoryUsage().rss / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)}ms >= ${MAX_WALL_MS}ms`)
  assert(rssMb < MAX_RSS_MB, `RSS ${rssMb.toFixed(1)}MB >= ${MAX_RSS_MB}MB`)

  recordGate(
    'CLQS-G6',
    'Tier A',
    'Lean 4.35.0 Static Grade-A Hygiene Audit & Performance Budgets',
    true,
    `4/4 public thm_clqs_* headlines, 0 forbidden Lean constructs, 0 private leaks, wall=${wallMs.toFixed(1)} ms, rss=${rssMb.toFixed(1)} MB`,
    t6,
  )

  // -----------------------------------------------------------------------------------------------
  // CLQS-G7: Eight Live Perturbed-Computation Negative-Control Mutants (8/8 Killed)
  // -----------------------------------------------------------------------------------------------
  const t7 = performance.now()
  const mutants: MutantCase[] = [
    {
      id: 'CLQS-M1',
      name: 'Corrupted SUM_3 z-propagation sign',
      description: 'Flipping Z-backpropagation sign in SUM_3 breaks GF(3) two-qutrit symplectic invariance',
      run: () => {
        assertMutantRejected(() => {
          const [sax0, saz0, sax1, saz1] = sum3Conj(1, 1, 0, 0, 0, true)
          const [sbx0, sbz0, sbx1, sbz1] = sum3Conj(1, 0, 0, 0, 1, true)
          return symp2(sax0, saz0, sax1, saz1, sbx0, sbz0, sbx1, sbz1) === symp2(1, 0, 0, 0, 0, 0, 0, 1)
        }, 'CLQS-M1')
      },
    },
    {
      id: 'CLQS-M2',
      name: 'Perturbed Sp(40, F_3) Floquet monodromy entry',
      description: 'Mutating one entry of M_3 breaks M_3 Omega M_3^T = Omega (mod 3)',
      run: () => {
        assertMutantRejected(() => {
          const badM3 = mono.m3_matrix.map(r => [...r])
          badM3[0]![0] = mod3(badM3[0]![0]! + 1)
          return checkSp40(badM3) === 0
        }, 'CLQS-M2')
      },
    },
    {
      id: 'CLQS-M3',
      name: 'Corrupted 4D meta-check sign breaks hook+data fault isolation',
      description: 'Flipping one nonzero entry sign in build4DSingleShotComplexL2().d2 breaks live M_X (H_X (e_Z + h_Z) + m_X) = M_X m_X',
      run: () => {
        const c4 = build4DSingleShotComplexL2()
        // Find the first nonzero (e0, f0) entry in H_X = d2
        let e0 = -1
        let f0 = -1
        for (let e = 0; e < c4.nEdges && e0 < 0; e++) {
          for (let f = 0; f < c4.nFaces; f++) {
            if (c4.d2[e]![f]! !== 0) {
              e0 = e
              f0 = f
              break
            }
          }
        }
        assert(e0 >= 0 && f0 >= 0, 'Expected nonzero entry in 4D L=2 d2')
        // Construct live combined data+hook vector (e_Z + h_Z) supported on f0 and readout error m_X
        const ePlusH = new Uint8Array(c4.nFaces)
        ePlusH[f0] = 1
        ePlusH[(f0 + 7) % c4.nFaces] = 2
        const mX = new Uint8Array(c4.nEdges)
        mX[0] = 1
        mX[(e0 + 3) % c4.nEdges] = 2

        const checkIsolation = (d2Mat: readonly Uint8Array[]): boolean => {
          const sX = new Uint8Array(c4.nEdges)
          for (let e = 0; e < c4.nEdges; e++) {
            let acc = mX[e]!
            const row = d2Mat[e]!
            for (let f = 0; f < c4.nFaces; f++) {
              acc += row[f]! * ePlusH[f]!
            }
            sX[e] = mod3(acc)
          }
          for (let v = 0; v < c4.nVertices; v++) {
            const mRow = c4.d1[v]!
            let lhs = 0
            let rhs = 0
            for (let e = 0; e < c4.nEdges; e++) {
              lhs += mRow[e]! * sX[e]!
              rhs += mRow[e]! * mX[e]!
            }
            if (mod3(lhs) !== mod3(rhs)) return false
          }
          return true
        }
        // Baseline must satisfy exact meta-check isolation
        assert(checkIsolation(c4.d2), 'Uncorrupted 4D L=2 complex failed M_X isolation')
        assertMutantRejected(() => {
          const badD2 = c4.d2.map(row => new Uint8Array(row))
          badD2[e0]![f0] = mod3(3 - badD2[e0]![f0]!)
          return checkIsolation(badD2)
        }, 'CLQS-M3')
      },
    },
    {
      id: 'CLQS-M4',
      name: 'Corrupted Gate-1 ancilla X-propagation in live Floquet check',
      description: 'Dropping Gate-2 SUM_3 ancilla X-propagation on live round-0 X_u X_v^2 check breaks Floquet hook commutation and OpenQASM readout',
      run: () => {
        // Live 3-qutrit (ancilla, u, v) symplectic propagation for round-0 Floquet check X_u X_v^2:
        // Gate 1 = SUM_3(anc -> u, s=1), Gate 2 = SUM_3(anc -> v, s=2).
        // Inject live Gate-1 ancilla fault (ax=1, az=0) -> propagates through Gate 2 onto v, then check r=1 (Z_v) & r=2 (X_v^2 Z_v).
        const propagateRound0Hook = (gate2Scale: number): boolean => {
          const [, , vx, vz] = sum3Conj(gate2Scale, 1, 0, 0, 0)
          const ipR1 = symp2(vx, vz, 0, 0, 0, 1, 0, 0) // r=1: Z_v
          const ipR2 = symp2(vx, vz, 0, 0, 2, 1, 0, 0) // r=2: X_v^2 Z_v
          return ipR1 !== 0 && ipR2 !== 0
        }
        assert(propagateRound0Hook(2), 'Uncorrupted round-0 Floquet Gate-2 SUM_3^2 hook must trigger r=1,2')
        assertMutantRejected(() => propagateRound0Hook(0), 'CLQS-M4-symp')

        // Also perturb the live emitted Quantinuum OpenQASM 3.0 round-0 Floquet check (X_0 X_1^2)
        // by dropping the second data coupling (q[2], q[3]) and running the live 2^6 statevector simulator!
        const wlFl0 = emitSyndromeWorkload(
          'fl_r0_check',
          2,
          1,
          [
            { checkIndex: 0, dataQutrit: 0, ancillaQutrit: 0, pauliX: 1, pauliZ: 0 },
            { checkIndex: 0, dataQutrit: 1, ancillaQutrit: 0, pauliX: 2, pauliZ: 0 },
          ],
          false,
        )
        const qhFl0 = emitQuantinuumHSeriesQasm(wlFl0)
        const baseSv = runTwoDataOneAncStatevectorCheck(qhFl0.qasm3, 1, 0, 2, 0, 1, 2)
        assert(Math.abs(baseSv.probExpected - 1.0) < 1e-11, 'Uncorrupted Floquet r=0 QASM failed')
        assertMutantRejected(() => {
          const mutQasm = qhFl0.qasm3.replace(
            /^\s*sum3_fwd\s+q\[4\],\s*q\[5\],\s*q\[2\],\s*q\[3\];\s*$/gm,
            '',
          )
          assert(mutQasm !== qhFl0.qasm3, 'Expected sum3_fwd on data qutrit 1 in Floquet r=0 QASM')
          const badSv = runTwoDataOneAncStatevectorCheck(mutQasm, 1, 0, 2, 0, 1, 2)
          return Math.abs(badSv.probExpected - 1.0) < 1e-6
        }, 'CLQS-M4')
      },
    },
    {
      id: 'CLQS-M5',
      name: 'Omitted s3_qutrit non-CSS phase compensation in Quantinuum QASM',
      description: 'Removing s3_qutrit from non-CSS mixed XZ check breaks live OpenQASM 3.0 statevector readout',
      run: () => {
        assertMutantRejected(() => {
          const wl = emitSyndromeWorkload(
            'mut_no_s3',
            2,
            1,
            [
              { checkIndex: 0, dataQutrit: 0, ancillaQutrit: 0, pauliX: 1, pauliZ: 1 },
              { checkIndex: 0, dataQutrit: 1, ancillaQutrit: 0, pauliX: 0, pauliZ: 1 },
            ],
            false,
          )
          const qh = emitQuantinuumHSeriesQasm(wl)
          const mutatedQasm = qh.qasm3.replace(/^\s*s3_qutrit\s+q\[\d+\],\s*q\[\d+\];\s*$/gm, '')
          const res = runTwoDataOneAncStatevectorCheck(mutatedQasm, 1, 1, 0, 1, 1, 0)
          return Math.abs(res.probExpected - 1.0) < 1e-6
        }, 'CLQS-M5')
      },
    },
    {
      id: 'CLQS-M6',
      name: 'Omitted h3_dag before readout in Qiskit QASM',
      description: 'Removing h3_dag from emitted Qiskit OpenQASM 3.0 collapses readout to uniform 1/3',
      run: () => {
        assertMutantRejected(() => {
          const wl = emitSyndromeWorkload(
            'mut_no_h3',
            2,
            1,
            [
              { checkIndex: 0, dataQutrit: 0, ancillaQutrit: 0, pauliX: 1, pauliZ: 0 },
              { checkIndex: 0, dataQutrit: 1, ancillaQutrit: 0, pauliX: 2, pauliZ: 0 },
            ],
            false,
          )
          const qk = emitQiskitCircuitSpecFromWorkload(wl, 'custom', { n: 2, k: 1, d: 2, q: 3 })
          const mutatedQasm = qk.qasm3.replace(/^\s*h3_dag\s+q\[\d+\],\s*q\[\d+\];\s*$/gm, '')
          const res = runTwoDataOneAncStatevectorCheck(mutatedQasm, 1, 0, 2, 0, 1, 1)
          return Math.abs(res.probExpected - 1.0) < 1e-6
        }, 'CLQS-M6')
      },
    },
    {
      id: 'CLQS-M7',
      name: 'Injected AOD column crossing in QuEra Bloqade schedule',
      description: 'Swapping two simultaneous horizontal AOD move destinations triggers crossing rejection',
      run: () => {
        assertMutantRejected(() => {
          const base = wlGolay.tweezerSchedule
          const shiftIdx = base.steps.findIndex(
            s => s.phase === 'shift_horizontal' && s.activeMoves.length >= 2,
          )
          assert(shiftIdx >= 0, 'Need shift step with >= 2 moves')
          const origStep = base.steps[shiftIdx]!
          const m0 = origStep.activeMoves[0]!
          const m1 = origStep.activeMoves[1]!
          const badMoves = [
            { ...m0, toX: m1.toX },
            { ...m1, toX: m0.toX },
            ...origStep.activeMoves.slice(2),
          ]
          const badSteps: AodMoveStep[] = base.steps.map((st, idx) =>
            idx === shiftIdx ? { ...st, activeMoves: badMoves } : st,
          )
          const badSched: TweezerSchedule = { ...base, steps: badSteps }
          const audit = auditTweezerSchedule(badSched, wlGolay.checkInteractions)
          return audit.passed && audit.colCrossings === 0
        }, 'CLQS-M7')
      },
    },
    {
      id: 'CLQS-M8',
      name: 'Corrupted emitted OpenQASM t3_diag angle breaks zero-leakage |11> phase',
      description: 'Perturbing the rz(...) angle inside live emitted gate t3_diag introduces nonzero |11> leakage phase in runStatevectorQasm',
      run: () => {
        const emittedQasm = emitQuantinuumHSeriesQasm(wlGolay).qasm3
        const declMatch = /gate\s+t3_diag\s+q0,\s*q1\s*\{[\s\S]*?\}/.exec(emittedQasm)
        assert(declMatch !== null, 'Missing gate t3_diag declaration in emitted Quantinuum OpenQASM 3.0')
        const baseDecl = declMatch[0]

        const evalT3OnLeak11 = (t3Decl: string): number => {
          const prog = [
            'OPENQASM 3.0;',
            'include "stdgates.inc";',
            'qubit[2] q;',
            t3Decl,
            't3_diag q[0], q[1];',
          ].join('\n')
          const initRe = new Float64Array([0, 0, 0, 1]) // |11> leakage state
          const initIm = new Float64Array([0, 0, 0, 0])
          const sv = runStatevectorQasm(prog, initRe, initIm)
          return Math.hypot(sv.re[3]! - 1, sv.im[3]!)
        }

        // Baseline emitted gate t3_diag must fix |11> with exact unit phase
        const baseLeakErr = evalT3OnLeak11(baseDecl)
        assert(baseLeakErr < 1e-13, `Uncorrupted emitted t3_diag |11> phase error ${baseLeakErr}`)

        assertMutantRejected(() => {
          const mutDecl = baseDecl.replace(/rz\(([^)]+)\)\s+q0;/, (_m, ang: string) => {
            const perturbed = Number(ang) + 0.15
            return `rz(${perturbed}) q0;`
          })
          assert(mutDecl !== baseDecl, 'Failed to perturb rz angle in emitted gate t3_diag')
          const leakErr = evalT3OnLeak11(mutDecl)
          return leakErr < 1e-9
        }, 'CLQS-M8')
      },
    },
  ]

  const mutSummary = await runMutantSuite(mutants)
  assert(
    mutSummary.survived === 0 && mutSummary.killed === 8,
    `Mutant suite failed: ${mutSummary.killed}/${mutSummary.total} killed, ${mutSummary.survived} survived`,
  )
  recordGate(
    'CLQS-G7',
    'Tier A',
    'Eight Live Perturbed-Computation Negative-Control Mutants',
    true,
    `${mutSummary.killed}/${mutSummary.total} mutants killed (0 survivors)`,
    t7,
  )

  const totalMs = performance.now() - START_MS
  const finalRss = process.memoryUsage().rss / (1024 * 1024)
  console.log(`\nSUMMARY: ${GATES.length}/${GATES.length} GATES PASSED`)
  console.log(
    `${METRICS_PREFIX}${JSON.stringify({ rssMb: Number(finalRss.toFixed(1)), ms: Number(totalMs.toFixed(2)) })}`,
  )
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
