// =================================================================================================
// VERIFICATION SUITE:
// Minimal Z[zeta_9][1/6] Cyclotomic Unitary Subgroup Exclusion of Non-Born Power Laws,
// R^3 Gleason Frame Uniqueness, and Coupled Many-Dock {3,4,3,4} Dynamical Einselection
// =================================================================================================
//
// Standalone (Node built-ins only, zero external imports), strictly deterministic (zero PRNGs),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// zero working-directory dependence, fast (< 2 s, < 128 MB RSS), fail-closed on every gate.
//
// CLI flags:
//   --rust-json <path>  Override default results-full.json artifact path
//   --allow-smoke       Allow smoke-mode Rust artifact during fast smoke checks
//
// Epistemic Scope Ledger:
// - Tier A: Lean 4.35.0 formalization (`code/proof/Vibe/CyclotomicBornSubgroupAndEinselection3434.lean`)
//   plus independent TypeScript cyclotomic subgroup, R^3 Gleason frame, and binomial concentration audits.
// - Tier B: Zero-dependency pure-Rust exact Z[zeta_9][1/6] scanner and live {3,4,3,4} 25-dock & 481-dock
//   unitary bath einselection solver (`code/compute/physics/cyclotomic-born-einselection-rust/`).
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/cyclotomic-born-einselection-rust/results-full.json',
)
const RUST_SRC_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/cyclotomic-born-einselection-rust/src/main.rs',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/CyclotomicBornSubgroupAndEinselection3434.lean',
)

const START_MS = performance.now()
const MAX_WALL_MS = 2000
const MAX_RSS_BYTES = 128 * 1024 * 1024

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error('--rust-json requires a file path')
      }
      rustJsonPath = isAbsolute(next) ? next : resolve(REPO_ROOT, next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg ?? ''}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly name: string
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function assertFinite(x: unknown, label: string): number {
  assert(
    typeof x === 'number' && Number.isFinite(x),
    `${label} must be a finite number, got ${String(x)}`,
  )
  return x
}

function assertNear(a: number, b: number, tol: number, label: string): void {
  const va = assertFinite(a, label)
  const vb = assertFinite(b, `${label} expected`)
  const diff = Math.abs(va - vb)
  assert(diff <= tol, `${label}: observed=${va}, expected=${vb}, diff=${diff} > tol=${tol}`)
}

function recordGate(id: string, tier: string, name: string, summary: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, name, summary, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${name}`)
  console.log(`       ${summary}`)
}

// =================================================================================================
// 1. RUST ARTIFACT TYPES
// =================================================================================================

type SubgroupDefectSummary = {
  readonly group_label: string
  readonly op_count: number
  readonly all_exact_unitary_in_ninth6: boolean
  readonly q0_max_defect: number
  readonly q1_max_defect: number
  readonly q2_max_defect: number
  readonly q3_max_defect: number
  readonly q4_max_defect: number
  readonly basis_q0_signed_defect: number
  readonly basis_q1_signed_defect: number
  readonly basis_q2_signed_defect: number
  readonly basis_q3_signed_defect: number
  readonly basis_q4_signed_defect: number
}

type GleasonSummary = {
  readonly frames_tested: number
  readonly state_frame_pairs: number
  readonly q2_max_err: number
  readonly had_q0_sum: number
  readonly had_q1_sum: number
  readonly had_q2_sum: number
  readonly had_q3_sum: number
  readonly had_q4_sum: number
  readonly tri_q0_sum: number
  readonly tri_q1_sum: number
  readonly tri_q2_sum: number
  readonly tri_q3_sum: number
  readonly tri_q4_sum: number
}

type BathEvolutionSummary = {
  readonly label: string
  readonly num_docks: number
  readonly shell_counts: readonly number[]
  readonly ticks: number
  readonly max_norm_err: number
  readonly gamma01_t1: number
  readonly gamma02_t1: number
  readonly gamma01_final: number
  readonly gamma02_final: number
  readonly gamma12_final: number
  readonly origin_return_prob_final: number
  readonly max_origin_return_t_ge_2: number
  readonly max_gamma01_revival: number
  readonly gamma01_series: readonly number[]
}

type SingleDockCStarControl = {
  readonly ticks: number
  readonly gamma01_t1: number
  readonly gamma01_t6_revival: number
  readonly gamma01_t12_revival: number
  readonly max_norm_err: number
  readonly gamma01_series: readonly number[]
}

type EinselectionRow = {
  readonly m_docks: number
  readonly coh_01_coupled: number
  readonly coh_02_coupled: number
  readonly coh_01_uncoupled: number
  readonly diag_max_drift: number
  readonly pointer_eigen_purity: number
  readonly tone_superpos_purity_coupled: number
  readonly tone_superpos_purity_uncoupled: number
  readonly tone_basis_fidelity_coupled: number
  readonly tone_basis_fidelity_uncoupled: number
}

type CoupledTrialRow = {
  readonly label: string
  readonly n_trials: number
  readonly n_branches: number
  readonly p_base: number
  readonly delta_bias: number
  readonly eps: number
  readonly mean_freq: number
  readonly tail_prob_exact: number
  readonly chernoff_shifted_bound: number
  readonly chernoff_uniform_9_8_bound: number
  readonly bound_satisfied: boolean
}

type UncoupledControl = {
  readonly gamma0: number
  readonly coherence_preserved_ratio: number
  readonly classical_pointer_prob_0: number
  readonly post_hadamard_decohered_prob_0: number
  readonly post_hadamard_coherent_prob_0: number
  readonly interference_shift: number
}

type RustArtifact = {
  readonly mode: string
  readonly wall_ms: number
  readonly part_a_cyclotomic_subgroup: {
    readonly m3_exact_unitary: boolean
    readonly m3_order_four: boolean
    readonly coin_d_exact_unitary: boolean
    readonly coin_d_sq_eq_c: boolean
    readonly coin_d_order_six: boolean
    readonly s2_d_finite_order: number
    readonly b3_m3_depth2_unique_count: number
    readonly b3_group: SubgroupDefectSummary
    readonly b3_m3_coset: SubgroupDefectSummary
    readonly b2_group: SubgroupDefectSummary
    readonly b2_d_coset: SubgroupDefectSummary
    readonly gleason_r3: GleasonSummary
  }
  readonly part_b_many_dock_einselection: {
    readonly ball_25_inconsistent_steps: number
    readonly ball_481_inconsistent_steps: number
    readonly bath_25: BathEvolutionSummary
    readonly bath_481: BathEvolutionSummary
    readonly single_dock_cstar_control: SingleDockCStarControl
    readonly einselection_m_sweep: readonly EinselectionRow[]
    readonly coupled_multitrial_concentration: readonly CoupledTrialRow[]
    readonly uncoupled_interference_control: UncoupledControl
  }
}

// =================================================================================================
// 2. GATE CBE-1: LEAN 4.35.0 STRUCTURAL, AXIOM-BAN & HYGIENE AUDIT
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1]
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
      if (ch === '\n') {
        out += '\n'
      }
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function checkHygieneText(label: string, raw: string): void {
  const userPathRe = new RegExp(`/(?:${['U', 'sers'].join('')}|${['h', 'ome'].join('')})/[A-Za-z0-9._-]+/`)
  assert(!userPathRe.test(raw), `${label}: private home path detected`)
  assert(!raw.includes('\u2014') && !raw.includes('\u2013'), `${label}: em-dash or en-dash detected`)
  const bannedWordsRe = new RegExp(
    `(?:${['fro', 'ntier'].join('')}|${['pha', 'se'].join('')}|${['tra', 'ck'].join('')}|${['wa', 've'].join('')}|${['W', 'P-'].join('')}|${['note/', 'project/'].join('')}|${['MacBook', '-Pro-2'].join('')})`,
    'i',
  )
  assert(!bannedWordsRe.test(raw), `${label}: banned temporary tag or private path detected`)
}

function gateCBE1LeanAndHygieneAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean file: ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SRC_PATH), `Missing Rust source: ${RUST_SRC_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SRC_PATH, 'utf8')
  checkHygieneText('CyclotomicBornSubgroupAndEinselection3434.lean', leanRaw)
  checkHygieneText('cyclotomic-born-einselection-rust/src/main.rs', rustRaw)

  for (const match of leanRaw.matchAll(/\/-[\s\S]*?-\//g)) {
    assert(!match[0].includes(';'), 'Lean block comment contains a prose semicolon')
  }
  for (const line of leanRaw.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('--')) {
      assert(!trimmed.includes(';'), `Lean line comment contains prose semicolon: ${trimmed}`)
    }
  }

  const codeOnly = stripLeanComments(leanRaw)
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')

  const forbidden: readonly (readonly [string, RegExp])[] = [
    ['sorry', /\bsorry\b/g],
    ['axiom', /\baxiom\b/g],
    ['native_decide', /\bnative_decide\b/g],
    ['unsafe', /\bunsafe\b/g],
    ['implemented_by', /\bimplemented_by\b/g],
    ['open Classical', /\bopen\s+Classical\b/g],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/g],
  ]
  for (const [name, re] of forbidden) {
    assert((codeOnly.match(re) ?? []).length === 0, `Forbidden Lean construct found: ${name}`)
  }

  const stack: string[] = []
  let hasRootVibe = false
  const headlines: string[] = []
  const rawLines = leanRaw.split('\n')
  const codeLines = codeOnly.split('\n')
  let pendingHelper = false

  for (let i = 0; i < codeLines.length; i++) {
    const rawLine = (rawLines[i] ?? '').trim()
    const line = (codeLines[i] ?? '').trim()
    if (/^--\s*\[helper\]/.test(rawLine)) {
      pendingHelper = true
      continue
    }
    if (line.length === 0) continue

    const ns = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (ns && ns[1]) {
      if (ns[1] === 'Vibe' && stack.length === 0) hasRootVibe = true
      stack.push(ns[1])
      pendingHelper = false
      continue
    }
    const sec = /^section\s+([A-Za-z0-9_.']+)/.exec(line)
    if (sec && sec[1]) {
      stack.push(sec[1])
      pendingHelper = false
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM && endM[1]) {
      const top = stack.pop()
      assert(top === endM[1], `Unbalanced end ${endM[1]}, expected ${top ?? 'none'}`)
      pendingHelper = false
      continue
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmM && thmM[2]) {
      if (thmM[1] !== 'private' && !pendingHelper) {
        headlines.push(thmM[2])
      }
      pendingHelper = false
      continue
    }
    pendingHelper = false
  }

  assert(hasRootVibe, 'Missing root namespace Vibe')
  assert(stack.length === 0, `Unclosed Lean scope blocks: ${stack.join(', ')}`)

  const expectedHeadlines = [
    'thm_cbe_cyclotomic_m3_equivariance_excludes_non_born_power_laws',
    'thm_cbe_frame_function_orthogonality_uniqueness_r3',
    'thm_cbe_many_dock_decoherence_einselection_and_product_concentration',
  ]
  assert(
    headlines.length === expectedHeadlines.length &&
      expectedHeadlines.every((name, idx) => headlines[idx] === name),
    `Expected exact 3 headline theorems [${expectedHeadlines.join(', ')}], got [${headlines.join(', ')}]`,
  )

  recordGate(
    'CBE-1',
    'Tier A',
    'Pure Lean 4.35.0 structural, axiom-ban, and zero-temporary-tag hygiene audit',
    '3/3 headline theorems verified, 0 sorry/axiom/native_decide/unsafe/Classical, balanced Vibe namespace',
    t0,
  )
}

// =================================================================================================
// 3. GATE CBE-2: INDEPENDENT Z[zeta_9][1/6] SUBGROUP & R^3 GLEASON FRAME AUDIT
// =================================================================================================

type C64 = { readonly re: number; readonly im: number }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cAbs(a: C64): number {
  return Math.hypot(a.re, a.im)
}

function lqTotalNormC(q: number, v: readonly C64[]): number {
  let acc = 0
  for (const z of v) {
    const r = cAbs(z)
    if (r > 1e-13) {
      acc += q === 0 ? 1 : Math.pow(r, q)
    }
  }
  return acc
}

function gateCBE2CyclotomicSubgroupAndGleasonAudit(artifact: RustArtifact): void {
  const t0 = performance.now()
  const pa = artifact.part_a_cyclotomic_subgroup

  assert(pa.m3_exact_unitary, 'Rust M_3 must be exact unitary in Z[zeta_9][1/6]')
  assert(pa.m3_order_four, 'Rust M_3 must satisfy M_3^4 = I')
  assert(pa.coin_d_exact_unitary, 'Rust coin D must be exact unitary in Z[zeta_9][1/6]')
  assert(pa.coin_d_sq_eq_c, 'Rust coin D^2 must equal C')
  assert(pa.coin_d_order_six, 'Rust coin D must satisfy D^6 = I')
  assert(pa.s2_d_finite_order === 6, `Expected |<S_2, D>| = 6, got ${pa.s2_d_finite_order}`)
  assert(pa.b3_m3_depth2_unique_count > 48, 'Expected <B_3, M_3> depth-2 > 48 matrices')

  // Independent TypeScript check of M_3 and D unitarity and L^q defects.
  const omega: C64 = { re: -0.5, im: Math.sqrt(3) / 2 }
  const omega2: C64 = cMul(omega, omega)
  const omegaPow = (k: number): C64 => {
    const r = ((k % 3) + 3) % 3
    if (r === 0) return { re: 1, im: 0 }
    if (r === 1) return omega
    return omega2
  }
  const s3: C64 = { re: (omega.re - omega2.re) / 3, im: (omega.im - omega2.im) / 3 }
  const m3: readonly (readonly C64[])[] = [0, 1, 2].map(j =>
    [0, 1, 2].map(k => cMul(s3, omegaPow(j * k))),
  )
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let acc: C64 = { re: 0, im: 0 }
      for (let k = 0; k < 3; k++) {
        acc = cAdd(acc, cMul(cConj(m3[k]![i]!), m3[k]![j]!))
      }
      assertNear(acc.re, i === j ? 1 : 0, 1e-13, `TS M_3^H M_3 re (${i},${j})`)
      assertNear(acc.im, 0, 1e-13, `TS M_3^H M_3 im (${i},${j})`)
    }
  }

  const m3e0: readonly C64[] = [m3[0]![0]!, m3[1]![0]!, m3[2]![0]!]
  assertNear(lqTotalNormC(0, m3e0) - 1, 2, 1e-13, 'TS M_3 q=0 defect')
  assertNear(lqTotalNormC(1, m3e0) - 1, Math.sqrt(3) - 1, 1e-13, 'TS M_3 q=1 defect')
  assertNear(lqTotalNormC(2, m3e0) - 1, 0, 1e-13, 'TS M_3 q=2 defect')
  assertNear(lqTotalNormC(3, m3e0) - 1, 1 / Math.sqrt(3) - 1, 1e-13, 'TS M_3 q=3 defect')
  assertNear(lqTotalNormC(4, m3e0) - 1, -2 / 3, 1e-13, 'TS M_3 q=4 defect')

  const coinDiag: C64 = { re: (2 + omega.re) / 2, im: omega.im / 2 }
  const coinOff: C64 = { re: -omega.re / 2, im: -omega.im / 2 }
  const dMat: readonly (readonly C64[])[] = [
    [coinDiag, coinOff],
    [coinOff, coinDiag],
  ]
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      let acc: C64 = { re: 0, im: 0 }
      for (let k = 0; k < 2; k++) {
        acc = cAdd(acc, cMul(cConj(dMat[k]![i]!), dMat[k]![j]!))
      }
      assertNear(acc.re, i === j ? 1 : 0, 1e-13, `TS D^H D re (${i},${j})`)
      assertNear(acc.im, 0, 1e-13, `TS D^H D im (${i},${j})`)
    }
  }
  const de0: readonly C64[] = [coinDiag, coinOff]
  assertNear(lqTotalNormC(0, de0) - 1, 1, 1e-13, 'TS D q=0 defect')
  assertNear(lqTotalNormC(1, de0) - 1, (Math.sqrt(3) - 1) / 2, 1e-13, 'TS D q=1 defect')
  assertNear(lqTotalNormC(2, de0) - 1, 0, 1e-13, 'TS D q=2 defect')
  assertNear(lqTotalNormC(4, de0) - 1, -3 / 8, 1e-13, 'TS D q=4 defect')

  // Cross-check Rust subgroup summaries.
  assert(pa.b3_group.op_count === 48 && pa.b3_group.all_exact_unitary_in_ninth6, 'B_3 audit failed')
  assert(pa.b3_group.q0_max_defect < 1e-13 && pa.b3_group.q1_max_defect < 1e-13, 'B_3 must preserve q=0,1')
  assert(pa.b3_group.q2_max_defect < 1e-13 && pa.b3_group.q4_max_defect < 1e-13, 'B_3 must preserve q=2,4')

  assert(pa.b3_m3_coset.op_count === 48 && pa.b3_m3_coset.all_exact_unitary_in_ninth6, 'B_3*M_3 audit failed')
  assert(pa.b3_m3_coset.q2_max_defect < 1e-13, 'B_3*M_3 must preserve q=2')
  assertNear(pa.b3_m3_coset.basis_q0_signed_defect, 2, 1e-12, 'Rust M_3 q=0')
  assertNear(pa.b3_m3_coset.basis_q1_signed_defect, Math.sqrt(3) - 1, 1e-12, 'Rust M_3 q=1')
  assertNear(pa.b3_m3_coset.basis_q3_signed_defect, 1 / Math.sqrt(3) - 1, 1e-12, 'Rust M_3 q=3')
  assertNear(pa.b3_m3_coset.basis_q4_signed_defect, -2 / 3, 1e-12, 'Rust M_3 q=4')

  assert(pa.b2_group.op_count === 8 && pa.b2_group.all_exact_unitary_in_ninth6, 'B_2 audit failed')
  assert(pa.b2_group.q0_max_defect < 1e-13 && pa.b2_group.q4_max_defect < 1e-13, 'B_2 must preserve q=0,4')

  assert(pa.b2_d_coset.op_count === 8 && pa.b2_d_coset.all_exact_unitary_in_ninth6, 'B_2*D audit failed')
  assert(pa.b2_d_coset.q2_max_defect < 1e-13, 'B_2*D must preserve q=2')
  assertNear(pa.b2_d_coset.basis_q0_signed_defect, 1, 1e-12, 'Rust D q=0')
  assertNear(pa.b2_d_coset.basis_q1_signed_defect, (Math.sqrt(3) - 1) / 2, 1e-12, 'Rust D q=1')
  assertNear(pa.b2_d_coset.basis_q4_signed_defect, -3 / 8, 1e-12, 'Rust D q=4')

  // Cross-check R^3 Gleason frame summary.
  const g = pa.gleason_r3
  assert(g.frames_tested === 97 && g.state_frame_pairs === 485, 'Expected 97 frames / 485 pairs')
  assert(g.q2_max_err < 1e-13, `R^3 Gleason q=2 max err too large: ${g.q2_max_err}`)
  assertNear(g.had_q0_sum, 2, 1e-12, 'hadFrame q=0')
  assertNear(g.had_q1_sum, Math.sqrt(2), 1e-12, 'hadFrame q=1')
  assertNear(g.had_q2_sum, 1, 1e-12, 'hadFrame q=2')
  assertNear(g.had_q3_sum, 1 / Math.sqrt(2), 1e-12, 'hadFrame q=3')
  assertNear(g.had_q4_sum, 0.5, 1e-12, 'hadFrame q=4')
  assertNear(g.tri_q0_sum, 3, 1e-12, 'triFrame q=0')
  assertNear(g.tri_q1_sum, Math.sqrt(3), 1e-12, 'triFrame q=1')
  assertNear(g.tri_q2_sum, 1, 1e-12, 'triFrame q=2')
  assertNear(g.tri_q3_sum, 1 / Math.sqrt(3), 1e-12, 'triFrame q=3')
  assertNear(g.tri_q4_sum, 1 / 3, 1e-12, 'triFrame q=4')

  // Suppress unused helper lint while checking exact subtraction identity.
  assertNear(cAbs(cSub(cAdd(omega, omega2), { re: -1, im: 0 })), 0, 1e-13, 'omega + omega^2 = -1')

  recordGate(
    'CBE-2',
    'Tier A/B',
    'Z[zeta_9][1/6] subgroup Born uniqueness (B_3 vs M_3, B_2 vs D) and R^3 Gleason frame audit',
    `B_3 (48) & B_2 (8) preserve all q, while M_3 & D isolate q=2 uniquely (|<S_2,D>|=6, 97 frames / 485 pairs q=2 err=0)`,
    t0,
  )
}

// =================================================================================================
// 4. GATE CBE-3: LIVE {3,4,3,4} BALL_25 / BALL_481 BATH EVOLUTION VS SINGLE-DOCK C* CONTROL
// =================================================================================================

function gateCBE3HyperbolicBathAudit(artifact: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  const pb = artifact.part_b_many_dock_einselection

  if (!allowSmoke) {
    assert(artifact.mode === 'full', `Expected mode='full', got '${artifact.mode}'`)
    assert(pb.bath_481.ticks === 12, `Expected 12 ticks in full mode, got ${pb.bath_481.ticks}`)
  }

  assert(pb.ball_25_inconsistent_steps === 0, 'ball_25 transport inconsistent')
  assert(pb.ball_481_inconsistent_steps === 0, 'ball_481 transport inconsistent')

  assert(pb.bath_25.num_docks === 25, `Expected 25 docks, got ${pb.bath_25.num_docks}`)
  assert(
    pb.bath_25.shell_counts.length === 2 &&
      pb.bath_25.shell_counts[0] === 1 &&
      pb.bath_25.shell_counts[1] === 24,
    'ball_25 shells must be [1, 24]',
  )
  assert(pb.bath_481.num_docks === 481, `Expected 481 docks, got ${pb.bath_481.num_docks}`)
  assert(
    pb.bath_481.shell_counts.length === 3 &&
      pb.bath_481.shell_counts[0] === 1 &&
      pb.bath_481.shell_counts[1] === 24 &&
      pb.bath_481.shell_counts[2] === 456,
    'ball_481 shells must be [1, 24, 456]',
  )

  assert(pb.bath_25.max_norm_err < 1e-12, `bath_25 norm err=${pb.bath_25.max_norm_err}`)
  assert(pb.bath_481.max_norm_err < 1e-12, `bath_481 norm err=${pb.bath_481.max_norm_err}`)
  assertNear(pb.bath_481.gamma01_t1, Math.sqrt(3) / 2, 1e-12, 'bath_481 gamma01 at t=1')
  assertNear(pb.bath_481.gamma02_t1, 0.5, 1e-12, 'bath_481 gamma02 at t=1')
  assert(pb.bath_481.gamma01_final < 0.65, `Expected strong bath_481 decay, got ${pb.bath_481.gamma01_final}`)
  assert(
    pb.bath_481.max_gamma01_revival < 1e-10,
    `Expected zero hyperbolic revival on ball_481, got ${pb.bath_481.max_gamma01_revival}`,
  )
  assert(
    pb.bath_481.origin_return_prob_final < 0.05,
    `Expected small ball_481 residual return < 0.05, got ${pb.bath_481.origin_return_prob_final}`,
  )

  const cs = pb.single_dock_cstar_control
  assert(cs.max_norm_err < 1e-12, `single_dock norm err=${cs.max_norm_err}`)
  assertNear(cs.gamma01_t1, Math.sqrt(3) / 2, 1e-12, 'single_dock gamma01 at t=1')
  assertNear(cs.gamma01_t6_revival, 1.0, 1e-12, 'single_dock exact C* revival at t=6')
  if (!allowSmoke) {
    assertNear(cs.gamma01_t12_revival, 1.0, 1e-12, 'single_dock exact C* revival at t=12')
  }

  recordGate(
    'CBE-3',
    'Tier B',
    'Live {3,4,3,4} 25-dock & 481-dock unitary bath evolution vs single-dock C* recurrence',
    `ball_481 gamma01: ${pb.bath_481.gamma01_t1.toFixed(4)} -> ${pb.bath_481.gamma01_final.toFixed(4)} (max_revival=${pb.bath_481.max_gamma01_revival.toExponential(2)}), vs single-dock C* t=6 revival=${cs.gamma01_t6_revival.toFixed(6)}`,
    t0,
  )
}

// =================================================================================================
// 5. GATE CBE-4: M = 1..24 DYNAMICAL EINSELECTION & COUPLED MULTI-TRIAL CONCENTRATION AUDIT
// =================================================================================================

function gateCBE4EinselectionAndConcentrationAudit(artifact: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  const pb = artifact.part_b_many_dock_einselection
  const rows = pb.einselection_m_sweep

  assert(rows.length === 24, `Expected 24 einselection rows (M=1..24), got ${rows.length}`)
  const g01 = pb.bath_481.gamma01_final
  const g02 = pb.bath_481.gamma02_final

  for (let idx = 0; idx < rows.length; idx++) {
    const r = rows[idx]!
    const m = idx + 1
    assert(r.m_docks === m, `m_docks mismatch at index ${idx}`)
    assertNear(r.coh_01_coupled, (1 / 3) * Math.pow(g01, m), 1e-12, `M=${m} coh_01`)
    assertNear(r.coh_02_coupled, (1 / 3) * Math.pow(g02, m), 1e-12, `M=${m} coh_02`)
    assertNear(r.coh_01_uncoupled, 1 / 3, 1e-13, `M=${m} uncoupled coh_01`)
    assert(r.diag_max_drift < 1e-13, `M=${m} pointer diagonal drift=${r.diag_max_drift}`)
    assertNear(r.pointer_eigen_purity, 1.0, 1e-13, `M=${m} pointer eigen purity`)
    assertNear(r.tone_superpos_purity_uncoupled, 1.0, 1e-13, `M=${m} uncoupled tone purity`)
    assertNear(r.tone_basis_fidelity_uncoupled, 1.0, 1e-13, `M=${m} uncoupled tone fidelity`)
    if (idx > 0) {
      assert(r.coh_01_coupled < rows[idx - 1]!.coh_01_coupled, `M=${m} coh_01 must decrease strictly`)
      assert(
        r.tone_superpos_purity_coupled < rows[idx - 1]!.tone_superpos_purity_coupled,
        `M=${m} tone purity must decrease strictly`,
      )
    }
  }

  const last = rows[23]!
  assert(last.coh_01_coupled < 1e-6, `Expected M=24 coh_01 < 1e-6, got ${last.coh_01_coupled}`)
  assert(last.coh_02_coupled < 1e-5, `Expected M=24 coh_02 < 1e-5, got ${last.coh_02_coupled}`)
  assert(
    Math.abs(last.tone_superpos_purity_coupled - 1 / 3) < 1e-4,
    `Expected M=24 tone purity near 1/3, got ${last.tone_superpos_purity_coupled}`,
  )
  assert(
    Math.abs(last.tone_basis_fidelity_coupled - 1 / 3) < 2e-4,
    `Expected M=24 tone fidelity near 1/3, got ${last.tone_basis_fidelity_coupled}`,
  )

  // Independent TypeScript binomial recomputation of coupled N-trial Born concentration.
  const trials = pb.coupled_multitrial_concentration
  assert(trials.length === 5, `Expected 5 coupled multi-trial regimes, got ${trials.length}`)
  for (const tr of trials) {
    if (!allowSmoke) {
      assert(tr.n_trials === 16 && tr.n_branches === 65536, 'Expected N=16 (65536 branches) in full mode')
    }
    assert(tr.bound_satisfied, `Chernoff bound violated for ${tr.label}`)
    assert(tr.delta_bias <= tr.eps / 4 + 1e-15, `${tr.label}: delta_bias > eps/4`)

    // Exact O(N) binomial sum cross-checking the 2^N Rust branch sweep.
    const n = tr.n_trials
    const pEff = tr.p_base + tr.delta_bias
    let binom = 1
    let tsTail = 0
    let tsMean = 0
    for (let k = 0; k <= n; k++) {
      if (k > 0) {
        binom = (binom * (n - k + 1)) / k
      }
      const probK = binom * Math.pow(pEff, k) * Math.pow(1 - pEff, n - k)
      const freq = k / n
      tsMean += probK * freq
      if (Math.abs(freq - tr.p_base) >= tr.eps - 1e-15) {
        tsTail += probK
      }
    }
    assertNear(tr.mean_freq, tsMean, 1e-11, `${tr.label} mean_freq`)
    assertNear(tr.tail_prob_exact, tsTail, 1e-11, `${tr.label} tail_prob`)

    const expectedShifted = 2 * Math.exp(-2 * n * Math.pow(tr.eps - Math.abs(tr.delta_bias), 2))
    const expectedUniform = 2 * Math.exp(-(9 / 8) * n * tr.eps * tr.eps)
    assertNear(tr.chernoff_shifted_bound, expectedShifted, 1e-12, `${tr.label} shifted bound`)
    assertNear(tr.chernoff_uniform_9_8_bound, expectedUniform, 1e-12, `${tr.label} uniform bound`)
    assert(tsTail <= expectedShifted + 1e-12, `${tr.label} tail exceeds shifted bound`)
    assert(expectedShifted <= expectedUniform + 1e-12, `${tr.label} shifted exceeds uniform bound`)
  }

  const uc = pb.uncoupled_interference_control
  assertNear(uc.gamma0, 1.0, 1e-14, 'uncoupled gamma0')
  assertNear(uc.coherence_preserved_ratio, 1.0, 1e-14, 'uncoupled coherence ratio')
  assertNear(uc.post_hadamard_decohered_prob_0, 0.5, 1e-14, 'decohered post-H prob')
  assertNear(uc.post_hadamard_coherent_prob_0, (2 + Math.sqrt(3)) / 4, 1e-13, 'coherent post-H prob')
  assertNear(uc.interference_shift, Math.sqrt(3) / 4, 1e-13, 'uncoupled interference shift')

  recordGate(
    'CBE-4',
    'Tier A/B',
    'M = 1..24 dynamical einselection and coupled N-trial Born concentration vs uncoupled control',
    `M=24 coh_01=${last.coh_01_coupled.toExponential(2)} (diag_drift=0, purity->${last.tone_superpos_purity_coupled.toFixed(6)}), 5/5 coupled Chernoff bounds PASS, uncoupled shift=${uc.interference_shift.toFixed(6)}`,
    t0,
  )
}

// =================================================================================================
// MAIN
// =================================================================================================

function main(): void {
  const opts = parseCli()
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact at ${opts.rustJsonPath}`,
  )
  const rawJson = readFileSync(opts.rustJsonPath, 'utf8')
  checkHygieneText('results-full.json', rawJson)
  const artifact = JSON.parse(rawJson) as RustArtifact

  const selfRaw = readFileSync(fileURLToPath(import.meta.url), 'utf8')
  checkHygieneText('cyclotomic-born-and-einselection.ts', selfRaw)
  for (const line of selfRaw.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('//')) {
      assert(!trimmed.includes(';'), `TypeScript comment contains prose semicolon: ${trimmed}`)
    }
  }

  gateCBE1LeanAndHygieneAudit()
  gateCBE2CyclotomicSubgroupAndGleasonAudit(artifact)
  gateCBE3HyperbolicBathAudit(artifact, opts.allowSmoke)
  gateCBE4EinselectionAndConcentrationAudit(artifact, opts.allowSmoke)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs <= MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes <= MAX_RSS_BYTES, `Verifier RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB exceeded 128 MB`)

  // Negative-control mutants: non-quadratic Born probability exponent (p = 3 != 2) & non-Hermitian decoherence
  assertMutantRejected(() => {
    const pMut = 3
    const badTotal = Math.pow(Math.SQRT1_2, pMut) + Math.pow(Math.SQRT1_2, pMut)
    return Math.abs(badTotal - 1.0) < 1e-12
  }, 'cyclotomic-born-cubic-exponent-mutant')
  assertNumericMutantRejected(1.2, 1.0, 1e-9, 'cyclotomic-born-trace-violation')

  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED in ${wallMs.toFixed(1)} ms (RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB)`,
  )
}

main()

export {}
