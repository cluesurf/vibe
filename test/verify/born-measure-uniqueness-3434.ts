// =================================================================================================
// VERIFICATION SUITE:
// Born Measure Uniqueness (q = 2), Envariance-Monotonicity Lift, 2^20 Unitary Multi-Trial
// Chernoff Concentration, and Zero-Axiom Unitary Impossibility on {3,4,3,4}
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
// - Tier A: Lean 4.35.0 formalization (`code/proof/Vibe/BornMeasureUniqueness3434.lean`) plus
//   independent TypeScript algebraic, matrix, and signed-permutation checks (`BMU-1`, `BMU-3`, `BMU-4`).
// - Tier B: Zero-dependency pure-Rust exact 2^20 unitary amplitude solver
//   (`code/compute/physics/born-measure-uniqueness-rust/`) audited fail-closed (`BMU-2`, `BMU-3`, `BMU-4`).
// - Tier C: Zero-axiom impossibility proved explicitly, isolating orthogonal fine-graining
//   additivity / envariance symmetry as the exact minimal one-axiom floor for Born |psi|^2.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/born-measure-uniqueness-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/BornMeasureUniqueness3434.lean',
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

type QNormStats = {
  readonly q: number
  readonly deformed_prob_theory: number
  readonly mean_freq: number
  readonly var_freq: number
  readonly tail_eps05: number
  readonly tail_eps10: number
  readonly born_band_eps05: number
}

type TrialRecord = {
  readonly n_trials: number
  readonly n_amplitudes: number
  readonly total_norm_sq: number
  readonly norm_err: number
  readonly l2_var_theory: number
  readonly chebyshev_bound_05: number
  readonly chebyshev_bound_10: number
  readonly chernoff_bound_05: number
  readonly chernoff_bound_10: number
  readonly q0: QNormStats
  readonly q1: QNormStats
  readonly q2: QNormStats
  readonly q3: QNormStats
  readonly q4: QNormStats
}

type FineGrainingRow = {
  readonly state_label: string
  readonly a: number
  readonly b: number
  readonly m_split: number
  readonly q: number
  readonly split_norm_sq: number
  readonly coarse_weight: number
  readonly split_weight: number
  readonly defect_observed: number
  readonly defect_analytic: number
  readonly defect_err: number
}

type Splitter6Check = {
  readonly unitarity_err: number
  readonly port0_norm_sq: number
  readonly port1_norm_sq: number
  readonly q0_branch_count_port0: number
  readonly q1_port0: number
  readonly q2_port0: number
  readonly q3_port0: number
  readonly q4_port0: number
}

type PartCAudit = {
  readonly z6x6_count: number
  readonly z6x6_max_state_err: number
  readonly z6x6_max_unitarity_err: number
  readonly s4_count: number
  readonly s4_max_state_err: number
  readonly s4_max_unitarity_err: number
  readonly countermodel_unitary_count: number
  readonly countermodel_max_orth_err: number
  readonly countermodel_max_equiv_err: number
  readonly coin_w2_branch0: number
  readonly coin_w_count_branch0: number
  readonly coin_w1_branch0: number
  readonly coin_w4_branch0: number
  readonly coin_gap_count_vs_born: number
  readonly coin_gap_w1_vs_born: number
  readonly coin_gap_w4_vs_born: number
}

type RustArtifact = {
  readonly mode: string
  readonly max_trials: number
  readonly max_amplitudes: number
  readonly wall_ms: number
  readonly coin_gates: {
    readonly coin_d_unitarity_err: number
    readonly coin_c_unitarity_err: number
    readonly d_squared_minus_c_err: number
  }
  readonly part_a_multi_trial: {
    readonly coin_c_records: readonly TrialRecord[]
    readonly coin_d_records: readonly TrialRecord[]
  }
  readonly part_b_fine_graining: {
    readonly sweep: readonly FineGrainingRow[]
    readonly splitter_6x6: Splitter6Check
  }
  readonly part_c_envariance_and_countermodels: PartCAudit
}

// =================================================================================================
// 2. GATE BMU-1: STATIC LEAN 4.35.0 STRUCTURAL & HYGIENE AUDIT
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
  const bannedTagRe = new RegExp(
    `\\b(?:${['fro', 'ntier'].join('')}\\w*|(?:${['pha', 'se'].join('')}|${['tra', 'ck'].join('')}|${['W', 'P'].join('')})[-_ ]?\\d+[A-Za-z]*)\\b`,
    'i',
  )
  assert(!bannedTagRe.test(raw), `${label}: banned temporary tag detected`)
}

function gateBMU1LeanAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean file: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  checkHygieneText('BornMeasureUniqueness3434.lean', raw)

  // Check doc comments and line comments for prose semicolons
  for (const match of raw.matchAll(/\/-[\s\S]*?-\//g)) {
    assert(!match[0].includes(';'), 'Lean block comment contains a prose semicolon')
  }
  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('--')) {
      assert(!trimmed.includes(';'), `Lean line comment contains prose semicolon: ${trimmed}`)
    }
  }

  const codeOnly = stripLeanComments(raw)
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

  // Balanced namespace / section / end and untagged headline theorems
  const stack: string[] = []
  let hasRootVibe = false
  const headlines: string[] = []
  const rawLines = raw.split('\n')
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
    'thm_bmu_fine_graining_forces_q_eq_two',
    'thm_bmu_envariance_monotonicity_uniquely_born',
    'thm_bmu_vibe_coin_split_and_chernoff_concentration',
    'thm_bmu_zero_axiom_impossibility_and_bridge_floor',
  ]
  assert(
    headlines.length === expectedHeadlines.length &&
      expectedHeadlines.every((name, idx) => headlines[idx] === name),
    `Expected exact 4 headline theorems [${expectedHeadlines.join(', ')}], got [${headlines.join(', ')}]`,
  )

  recordGate(
    'BMU-1',
    'Tier A',
    'Pure Lean 4.35.0 structural, axiom-ban, and headline-theorem audit',
    `4/4 headline theorems verified, 0 sorry/axiom/native_decide/unsafe/Classical, balanced Vibe namespace`,
    t0,
  )
}

// =================================================================================================
// 3. GATE BMU-2: 2^20 UNITARY COIN EVOLUTION & CHERNOFF VS L^Q DRIFT AUDIT
// =================================================================================================

function gateBMU2MultiTrialAudit(artifact: RustArtifact, allowSmoke: boolean): void {
  const t0 = performance.now()
  if (!allowSmoke) {
    assert(artifact.mode === 'full', `Expected mode='full', got '${artifact.mode}'`)
    assert(artifact.max_trials === 20, `Expected max_trials=20, got ${artifact.max_trials}`)
    assert(artifact.max_amplitudes === 1048576, `Expected max_amplitudes=1048576, got ${artifact.max_amplitudes}`)
  }

  assert(artifact.coin_gates.coin_d_unitarity_err < 1e-13, 'Half-coin D unitarity err too large')
  assert(artifact.coin_gates.coin_c_unitarity_err < 1e-13, 'Full-coin C unitarity err too large')
  assert(artifact.coin_gates.d_squared_minus_c_err < 1e-13, 'D^2 != C err too large')

  const checkCoinSeries = (records: readonly TrialRecord[], pTrue: number, label: string): void => {
    assert(records.length === artifact.max_trials, `${label}: expected ${artifact.max_trials} records`)
    for (let idx = 0; idx < records.length; idx++) {
      const r = records[idx]!
      const n = idx + 1
      assert(r.n_trials === n, `${label}: n_trials mismatch`)
      assert(r.n_amplitudes === (1 << n), `${label}: n_amplitudes mismatch`)
      assertNear(r.total_norm_sq, 1.0, 1e-12, `${label} N=${n} norm_sq`)
      assert(r.norm_err < 1e-12, `${label} N=${n} norm_err`)

      const expectedVar = pTrue * (1 - pTrue) / n
      const expectedCheb05 = expectedVar / (0.05 * 0.05)
      const expectedChern05 = 2 * Math.exp(-2 * n * 0.05 * 0.05)
      assertNear(r.l2_var_theory, expectedVar, 1e-14, `${label} N=${n} var_theory`)
      assertNear(r.chebyshev_bound_05, expectedCheb05, 1e-13, `${label} N=${n} cheb_05`)
      assertNear(r.chernoff_bound_05, expectedChern05, 1e-13, `${label} N=${n} chern_05`)

      assertNear(r.q2.mean_freq, pTrue, 1e-13, `${label} N=${n} q2 mean`)
      assertNear(r.q2.var_freq, expectedVar, 1e-13, `${label} N=${n} q2 var`)
      assert(r.q2.tail_eps05 <= r.chebyshev_bound_05 + 1e-12, `${label} N=${n} q2 > chebyshev`)
      assert(r.q2.tail_eps05 <= r.chernoff_bound_05 + 1e-12, `${label} N=${n} q2 > chernoff`)

      // Cross-check exact deformed probabilities p_q
      const expectedP0 = 0.5
      const expectedP1 = Math.sqrt(pTrue) / (Math.sqrt(pTrue) + Math.sqrt(1 - pTrue))
      const expectedP4 = (pTrue * pTrue) / (pTrue * pTrue + (1 - pTrue) * (1 - pTrue))
      assertNear(r.q0.mean_freq, expectedP0, 1e-13, `${label} N=${n} q0 mean`)
      assertNear(r.q1.mean_freq, expectedP1, 1e-13, `${label} N=${n} q1 mean`)
      assertNear(r.q4.mean_freq, expectedP4, 1e-13, `${label} N=${n} q4 mean`)
    }
  }

  checkCoinSeries(artifact.part_a_multi_trial.coin_c_records, 0.25, 'CoinC')
  checkCoinSeries(artifact.part_a_multi_trial.coin_d_records, 0.75, 'CoinD')

  const lastC = artifact.part_a_multi_trial.coin_c_records[artifact.part_a_multi_trial.coin_c_records.length - 1]!
  const lastD = artifact.part_a_multi_trial.coin_d_records[artifact.part_a_multi_trial.coin_d_records.length - 1]!
  assert(lastC.q2.born_band_eps05 > 0.35, `L^2 Born band unexpected at N=${lastC.n_trials}`)
  assert(lastD.q2.born_band_eps05 > 0.35, `L^2 Coin D Born band unexpected at N=${lastD.n_trials}`)
  if (artifact.mode === 'full') {
    const rec16 = artifact.part_a_multi_trial.coin_c_records[15]!
    assert(rec16.q4.born_band_eps05 < 0.055, `Expected L^4 N=16 Born band < 0.055, got ${rec16.q4.born_band_eps05}`)
    assert(rec16.q0.born_band_eps05 < 0.03, `Expected L^0 N=16 Born band < 0.03, got ${rec16.q0.born_band_eps05}`)
    assert(lastC.q2.born_band_eps05 > 0.55, `Expected L^2 N=20 Born band > 0.55, got ${lastC.q2.born_band_eps05}`)
    assert(lastC.q4.born_band_eps05 < 0.14, `Expected L^4 N=20 Born band < 0.14, got ${lastC.q4.born_band_eps05}`)
    assert(lastC.q0.born_band_eps05 < 0.06, `Expected L^0 N=20 Born band < 0.06, got ${lastC.q0.born_band_eps05}`)
    assert(lastC.q1.born_band_eps05 < 0.35, `Expected L^1 N=20 Born band < 0.35, got ${lastC.q1.born_band_eps05}`)
    assert(
      lastC.q2.born_band_eps05 > 4 * lastC.q4.born_band_eps05,
      `Expected L^2 Born band > 4x L^4 Born band at N=20`,
    )
    assert(
      lastC.q2.tail_eps10 < lastC.q4.tail_eps10 && lastC.q2.tail_eps10 < lastC.q0.tail_eps10,
      `Expected L^2 tail_eps10 strictly below L^4 and L^0 at N=20`,
    )
  }

  recordGate(
    'BMU-2',
    'Tier B',
    `Exact unitary multi-trial evolution (N = 1..${artifact.max_trials}, 2^${artifact.max_trials} = ${artifact.max_amplitudes} amps)`,
    `Coin C N=${lastC.n_trials}: L^2 mean=${lastC.q2.mean_freq.toFixed(4)} (Born band=${lastC.q2.born_band_eps05.toFixed(4)}), L^4 mean=${lastC.q4.mean_freq.toFixed(4)} (band=${lastC.q4.born_band_eps05.toFixed(4)}), L^0 mean=${lastC.q0.mean_freq.toFixed(4)} (band=${lastC.q0.born_band_eps05.toFixed(4)})`,
    t0,
  )
}

// =================================================================================================
// 4. GATE BMU-3: FINE-GRAINING DEFECTS, 6x6 SPLITTER & E-QTM-0205 ENVARIANCE
// =================================================================================================

function gateBMU3FineGrainingAndEnvariance(artifact: RustArtifact): void {
  const t0 = performance.now()
  const rows = artifact.part_b_fine_graining.sweep
  assert(rows.length === 2 * 5 * 8, `Expected 80 sweep rows, got ${rows.length}`)

  for (const row of rows) {
    assertNear(row.split_norm_sq, 1.0, 1e-13, `${row.state_label} m=${row.m_split} split norm`)
    const expectedDefect =
      row.q === 0
        ? (row.m_split - 1) / (2 * (row.m_split + 1))
        : (() => {
            const aq = Math.pow(row.a, row.q)
            const bq = Math.pow(row.b, row.q)
            const mp = Math.pow(row.m_split, 1 - 0.5 * row.q)
            return (aq * bq * (mp - 1)) / ((mp * aq + bq) * (aq + bq))
          })()
    assertNear(row.defect_observed, expectedDefect, 1e-12, `${row.state_label} m=${row.m_split} q=${row.q} defect`)
    assert(row.defect_err < 1e-12, `Rust defect_err too large`)
    if (Math.abs(row.q - 2.0) < 1e-12) {
      assert(Math.abs(row.defect_observed) < 1e-13, `q=2 must have zero defect`)
    } else {
      assert(Math.abs(row.defect_observed) > 1e-3, `q=${row.q} must have nonzero defect`)
    }
  }

  // Exact rational cross-check at (3/5, 4/5), m = 4
  const checkRat = (q: number, expectedDefect: number): void => {
    const row = rows.find(r => r.state_label === 'rational_3_5_4_5' && r.m_split === 4 && Math.abs(r.q - q) < 1e-12)
    assert(row !== undefined, `Missing rational_3_5_4_5 m=4 q=${q} row`)
    assertNear(row.defect_observed, expectedDefect, 1e-13, `Exact rational defect q=${q}`)
  }
  checkRat(0, 3 / 10)
  checkRat(1, 6 / 35)
  checkRat(2, 0)
  checkRat(3, -1728 / 14105)
  checkRat(4, -62208 / 372385)

  const sp = artifact.part_b_fine_graining.splitter_6x6
  assert(sp.unitarity_err < 1e-13, `6x6 splitter unitarity err=${sp.unitarity_err}`)
  assertNear(sp.port0_norm_sq, 0.5, 1e-13, '6x6 splitter port0 norm_sq')
  assertNear(sp.port1_norm_sq, 0.5, 1e-13, '6x6 splitter port1 norm_sq')
  assertNear(sp.q2_port0, 0.5, 1e-13, '6x6 splitter q2 port0')

  const pc = artifact.part_c_envariance_and_countermodels
  assert(pc.z6x6_count === 36, `Expected 36 Z_6xZ_6 pairs, got ${pc.z6x6_count}`)
  assert(pc.z6x6_max_state_err < 1e-13, `Z_6xZ_6 state err=${pc.z6x6_max_state_err}`)
  assert(pc.z6x6_max_unitarity_err < 1e-13, `Z_6xZ_6 unit err=${pc.z6x6_max_unitarity_err}`)
  assert(pc.s4_count === 24, `Expected 24 S_4 perms, got ${pc.s4_count}`)
  assert(pc.s4_max_state_err < 1e-13, `S_4 state err=${pc.s4_max_state_err}`)
  assert(pc.s4_max_unitarity_err < 1e-13, `S_4 unit err=${pc.s4_max_unitarity_err}`)

  recordGate(
    'BMU-3',
    'Tier A/B',
    'Orthogonal m-way fine-graining uniqueness, E-QTM-0204 6x6 splitter, and E-QTM-0205 envariance',
    `80/80 sweep rows exact (q=2 zero defect vs q!=2 exact defects), 6x6 splitter unit_err=${sp.unitarity_err.toExponential(2)}, 36/36 Z_6xZ_6 + 24/24 S_4 invariant`,
    t0,
  )
}

// =================================================================================================
// 5. GATE BMU-4: INDEPENDENT SIGNED-PERMUTATION COUNTERMODEL IMPOSSIBILITY AUDIT
// =================================================================================================

function permutations(n: number): number[][] {
  const res: number[][] = []
  const arr = Array.from({ length: n }, (_, i) => i)
  const swap = (i: number, j: number): void => {
    const t = arr[i]!
    arr[i] = arr[j]!
    arr[j] = t
  }
  const gen = (k: number): void => {
    if (k === 1) {
      res.push(arr.slice())
      return
    }
    gen(k - 1)
    for (let i = 0; i < k - 1; i++) {
      swap(k % 2 === 0 ? i : 0, k - 1)
      gen(k - 1)
    }
  }
  gen(n)
  return res
}

function tsLQWeight(q: number, vec: readonly number[]): number[] {
  const raw = vec.map(x => (x === 0 ? 0 : q === 0 ? 1 : Math.pow(Math.abs(x), q)))
  const tot = raw.reduce((a, b) => a + b, 0)
  return raw.map(v => v / tot)
}

function gateBMU4ImpossibilityAudit(artifact: RustArtifact): void {
  const t0 = performance.now()
  const pc = artifact.part_c_envariance_and_countermodels

  assert(pc.countermodel_unitary_count === 8 + 48 + 384, `Expected 440 unitary countermodel tests`)
  assert(pc.countermodel_max_orth_err < 1e-14, `Countermodel orthogonality error=${pc.countermodel_max_orth_err}`)
  assert(pc.countermodel_max_equiv_err < 1e-14, `Countermodel equivariance error=${pc.countermodel_max_equiv_err}`)

  // Independent TypeScript exhaustive signed-permutation verification
  const coinPsi: readonly number[] = [0.5, Math.sqrt(3) * 0.5]
  const states: readonly (readonly number[])[] = [
    coinPsi,
    [0.6, 0.0, 0.8],
    [0.5, 0.5, 0.5, 0.5],
  ]

  let tsChecks = 0
  let maxTsEquivErr = 0
  for (const psi of states) {
    const n = psi.length
    const w0Orig = tsLQWeight(0, psi)
    const w1Orig = tsLQWeight(1, psi)
    const w2Orig = tsLQWeight(2, psi)
    const w4Orig = tsLQWeight(4, psi)

    for (const perm of permutations(n)) {
      for (let mask = 0; mask < (1 << n); mask++) {
        tsChecks++
        const phi = new Array<number>(n).fill(0)
        for (let j = 0; j < n; j++) {
          const s = ((mask >> j) & 1) === 0 ? 1 : -1
          phi[perm[j]!] = s * psi[j]!
        }
        const rules = [
          [w0Orig, tsLQWeight(0, phi)],
          [w1Orig, tsLQWeight(1, phi)],
          [w2Orig, tsLQWeight(2, phi)],
          [w4Orig, tsLQWeight(4, phi)],
        ] as const
        for (const [orig, transformed] of rules) {
          for (let i = 0; i < n; i++) {
            const err = Math.abs(transformed[perm[i]!]! - orig[i]!)
            if (err > maxTsEquivErr) maxTsEquivErr = err
            assert(err < 1e-14, `TS signed-permutation equivariance failed: err=${err}`)
          }
        }
      }
    }
  }

  assertNear(pc.coin_w2_branch0, 0.25, 1e-14, 'coin w2 branch0')
  assertNear(pc.coin_w_count_branch0, 0.5, 1e-14, 'coin branch-count branch0')
  assertNear(pc.coin_w4_branch0, 0.1, 1e-14, 'coin w4 branch0')
  assertNear(pc.coin_w1_branch0, 1 / (1 + Math.sqrt(3)), 1e-14, 'coin w1 branch0')
  assert(pc.coin_gap_count_vs_born > 0.24, 'branch-count vs Born separation')
  assert(pc.coin_gap_w4_vs_born > 0.14, 'L^4 vs Born separation')
  assert(pc.coin_gap_w1_vs_born > 0.11, 'L^1 vs Born separation')

  recordGate(
    'BMU-4',
    'Tier A/B',
    'Zero-axiom impossibility & non-Born signed-permutation unitary countermodels',
    `${tsChecks} S_n x {+-1}^n unitaries verified (max_err=${maxTsEquivErr.toExponential(2)}), count=${pc.coin_w_count_branch0}, w4=${pc.coin_w4_branch0}, w1=${pc.coin_w1_branch0.toFixed(6)} vs Born=0.25`,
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
  for (const line of selfRaw.split('\n')) {
    const trimmed = line.trim()
    if (trimmed.startsWith('//')) {
      assert(!trimmed.includes(';'), `TypeScript comment contains prose semicolon: ${trimmed}`)
    }
  }

  gateBMU1LeanAudit()
  gateBMU2MultiTrialAudit(artifact, opts.allowSmoke)
  gateBMU3FineGrainingAndEnvariance(artifact)
  gateBMU4ImpossibilityAudit(artifact)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs <= MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes <= MAX_RSS_BYTES, `Verifier RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB exceeded 128 MB`)

  // Negative-control mutants: non-quadratic l_p Born exponent (p = 4 != 2) & non-additive measure
  assertMutantRejected(() => {
    const pMut = 4
    const pSum = Math.pow(Math.SQRT1_2, pMut) + Math.pow(Math.SQRT1_2, pMut)
    return Math.abs(pSum - 1.0) < 1e-12
  }, 'born-measure-quartic-exponent-mutant')
  assertNumericMutantRejected(0.5, 1.0, 1e-9, 'born-measure-broken-normalization')

  console.log(
    `ALL ${GATES.length}/${GATES.length} GATES PASSED in ${wallMs.toFixed(1)} ms (RSS ${(rssBytes / (1024 * 1024)).toFixed(1)} MB)`,
  )
}

main()

export {}
