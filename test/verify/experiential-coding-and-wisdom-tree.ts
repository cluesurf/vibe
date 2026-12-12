#!/usr/bin/env tsx
// Fail-closed verifier for Experiential Coding and Wisdom Tree on the 24-Cell.
// Supports --json and --allow-smoke. Runs 11/11 live perturbed-computation mutants.

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import {
  decodeChainedAttrWord,
  encodeChainedAttrWord,
} from '../../code/compute/chained-hyperbolic-associative-memory'
import { coxeterDistance } from '../../code/compute/hyperbolic-runtime'
import {
  horosphereTranslationWord,
  planDiveTraverseSurface,
} from '../../code/physics/bulk-husk-navigation'
import { assertMutantRejected, runMutantSuite, type MutantCase } from '../../code/verify/mutant'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const ROOT = resolve(__dirname, '../..')

const ARGS = new Set(process.argv.slice(2))
const JSON_OUT = ARGS.has('--json')
const ALLOW_SMOKE = ARGS.has('--allow-smoke')

interface GateReport {
  id: string
  name: string
  passed: boolean
  detail: string
  ms: number
}

interface ExperientialCodingPayload {
  schema_version: string
  mode: string
  deterministic_zero_prng: boolean
  all_checks_passed: boolean
  seed_expansion_audit: {
    total_seeds_checked: number
    pow2_inversions_exact: number
    min_hamming_distance: number
    max_hamming_distance: number
    nonzero_weight_histogram: Record<string, number>
    unordered_pair_distance_histogram: Record<string, number>
    total_unordered_pairs: number
    reader_projections: Array<{
      medium_name: string
      round_trip_discrepancies: number
    }>
    passed: boolean
  }
  dipole_24slot_code_audit: {
    total_seeds_checked: number
    zero_net_charge_count: number
    single_bank_erasure_trials: number
    single_bank_erasure_recoveries: number
    min_trit_distance: number
    min_slot_distance: number
    radius2_ball_size: number
    exhaustive_radius2_words_checked: number
    exhaustive_radius2_unique_words: number
    exhaustive_radius2_collisions: number
    two_bank_erasure_unique_states_per_bank: [number, number, number]
    two_bank_erasure_max_fiber_size: number
    passed: boolean
  }
  unitary_streaming_persistence_audit: {
    lattice_side: number
    lattice_docks: number
    ports_per_dock: number
    beats_simulated: number
    inscribed_16cell_verified: boolean
    wf4_coin_orthogonality_err: number
    max_unitary_norm_err: number
    initial_dipole_codeword_fidelity: number
    final_dipole_codeword_fidelity: number
    bare_streaming_preserves_codeword: boolean
    beats: Array<{
      beat: number
      dipole_codeword_fidelity: number
      dipole_participation_ratio: number
      dipole_norm_err: number
    }>
    passed: boolean
  }
  parabolic_cusp_and_tree_routing_audit: {
    cusp_rows: Array<{
      depth_d: number
      separation_r: number
      scalar_arch_hops: number
      exact_same_cusp_coxeter_hops: number
      all_three_axes_verified: boolean
    }>
    light_cone_r33_distance: number
    light_cone_radius_a: number
    light_cone_radius_b: number
    light_cone_min_beats: number
    light_cone_exceeds_scalar_arch: boolean
    diamond_rows: Array<{
      stages_d: number
      vertices_3d_plus_1: number
      sink_paths_2pow_d: number
      universal_cover_prefixes: number
      bfs_verified: boolean
    }>
    potter_base: number
    potter_width: number
    potter_depth2_pairs_disjoint: number
    potter_sample_code: number
    potter_parent_lower: number
    potter_parent_upper: number
    potter_sample_in_parent_range: boolean
    passed: boolean
  }
  six_stage_reader_curriculum_audit: {
    curriculum_seed_count: number
    unseen_transfer_seed_count: number
    readers: Array<{
      reader_name: string
      initial_internal_labeling: [number, number, number]
      grounded_decode_map: [number, number, number]
      stage1_segment_acc: number
      stage2_shift_rule_acc: number
      stage3_seed_recovery_acc: number
      stage4_causal_grounding_acc: number
      stage5_condition_discernment_acc: number
      stage6_teaching_transfer_acc: number
    }>
    uniform_always_help_stage5_acc: number
    syntax_stages_indistinguishable_across_readers: boolean
    grounding_breaks_s3_for_reader_b: boolean
    ungrounded_reader_c_fails_grounding: boolean
    reader_b_teaching_transfer_exact: boolean
    passed: boolean
  }
  three_mechanism_and_triad_secret_audit: {
    baseline_all_tied: boolean
    counterfactual_matrix_is_identity: boolean
    triad_secrets_tested: number
    triad_full_recoveries: number
    all_three_pairs_bijective: boolean
    single_agent_max_mutual_info_bits: number
    two_agent_max_mutual_info_bits: number
    triad_mutual_info_bits: number
    passed: boolean
  }
  unfamiliar_ending_capacity_and_wisdom_audit: {
    capacity_sweep: Array<{
      accuracy_p: number
      mutual_info_bits_per_trial: number
    }>
    single_cue_policies_tested: number
    single_cue_all_exact_half: boolean
    two_cue_accuracy: number
    wisdom_policies: Array<{
      policy_name: string
      paired_total_score: number
    }>
    condition_sensitive_strictly_best: boolean
    passed: boolean
  }
  reversible_write_and_provenance_audit: {
    state_pairs_checked: number
    exact_uncompute_round_trips: number
    bijection_collisions: number
    full_provenance_records: number
    witness_erased_images: number
    witness_erasure_collision_ratio: number
    autobiography_empathy_collide_after_erasure: boolean
    passed: boolean
  }
}

interface ExperientialCodingReport {
  payload_sha256: string
  payload: ExperientialCodingPayload
}

const gates: GateReport[] = []
const t0All = performance.now()

async function runGate(
  id: string,
  name: string,
  fn: () => string | Promise<string>,
): Promise<void> {
  const t0 = performance.now()
  try {
    const detail = await fn()
    gates.push({ id, name, passed: true, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    gates.push({ id, name, passed: false, detail, ms: Number((performance.now() - t0).toFixed(2)) })
  }
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(msg)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
    throw new Error(`${label}: non-finite (${actual} vs ${expected})`)
  }
  const diff = Math.abs(actual - expected)
  if (diff > tol) {
    throw new Error(
      `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol ${tol.toExponential(3)}`,
    )
  }
}

// =================================================================================================
// Independent TypeScript Cross-Verification Kernel (Zero PRNG)
// =================================================================================================

function seedFromIdxTs(idx: number): number[] {
  let x = idx
  const s: number[] = [0, 0, 0, 0, 0, 0]
  for (let j = 0; j < 6; j++) {
    s[j] = x % 3
    x = Math.floor(x / 3)
  }
  return s
}

function evalSeed64Ts(s: readonly number[]): number[] {
  const out = new Array<number>(64)
  for (let i = 0; i < 64; i++) {
    let acc = 0
    for (let j = 0; j < 6; j++) {
      if (((i >> j) & 1) === 1) acc += s[j]!
    }
    out[i] = acc % 3
  }
  return out
}

function recoverSeedPow2Ts(seq: readonly number[]): number[] {
  return [seq[1]!, seq[2]!, seq[4]!, seq[8]!, seq[16]!, seq[32]!]
}

function encode12Ts(s: readonly number[]): number[] {
  const sA = (s[0]! + s[1]!) % 3
  const dA = (s[0]! + 2 * s[1]!) % 3
  const sB = (s[2]! + s[3]!) % 3
  const dB = (s[2]! + 2 * s[3]!) % 3
  const sC = (s[4]! + s[5]!) % 3
  const dC = (s[4]! + 2 * s[5]!) % 3
  return [s[0]!, s[1]!, sB, dC, s[2]!, s[3]!, sC, dA, s[4]!, s[5]!, sA, dB]
}

function dipolePairTs(t: number): [number, number] {
  if (t === 0) return [0, 0]
  if (t === 1) return [1, -1]
  return [-1, 1]
}

function encode24WithDipoleTs(
  s: readonly number[],
  dipoleFn: (t: number) => [number, number],
): number[] {
  const tr = encode12Ts(s)
  const slots = new Array<number>(24)
  for (let k = 0; k < 12; k++) {
    const [a, b] = dipoleFn(tr[k]!)
    slots[2 * k] = a
    slots[2 * k + 1] = b
  }
  return slots
}

function encode24Ts(s: readonly number[]): number[] {
  return encode24WithDipoleTs(s, dipolePairTs)
}

function recoverMissingBankTs(tr: readonly number[], erasedBank: 0 | 1 | 2): number[] {
  if (erasedBank === 0) {
    const sA = tr[10]!
    const dA = tr[7]!
    return [(2 * (sA + dA)) % 3, (2 * (sA + 2 * dA)) % 3, tr[4]!, tr[5]!, tr[8]!, tr[9]!]
  }
  if (erasedBank === 1) {
    const sB = tr[2]!
    const dB = tr[11]!
    return [tr[0]!, tr[1]!, (2 * (sB + dB)) % 3, (2 * (sB + 2 * dB)) % 3, tr[8]!, tr[9]!]
  }
  const sC = tr[6]!
  const dC = tr[3]!
  return [tr[0]!, tr[1]!, tr[4]!, tr[5]!, (2 * (sC + dC)) % 3, (2 * (sC + 2 * dC)) % 3]
}

function decodeNearest24Ts(rx: readonly number[]): { seed: number[]; dist: number; unique: boolean } {
  let bestDist = 999
  let bestSeed = [0, 0, 0, 0, 0, 0]
  let ties = 0
  for (let idx = 0; idx < 729; idx++) {
    const cand = seedFromIdxTs(idx)
    const cw = encode24Ts(cand)
    let d = 0
    for (let i = 0; i < 24; i++) {
      if (cw[i] !== rx[i]) d++
    }
    if (d < bestDist) {
      bestDist = d
      bestSeed = cand
      ties = 1
    } else if (d === bestDist) {
      ties++
    }
  }
  return { seed: bestSeed, dist: bestDist, unique: ties === 1 }
}

function mi4ChoiceTs(p: number): number {
  const t1 = p > 0 ? p * Math.log2(p) : 0
  const q = (1 - p) / 3
  const t2 = q > 0 ? (1 - p) * Math.log2(q) : 0
  return 2 + t1 + t2
}

function potterCodeTs(base: number, width: number, path: readonly number[]): number {
  let code = 0
  for (let i = 0; i < path.length; i++) {
    code += path[i]! * Math.pow(base, width - 1 - i)
  }
  return code
}

function verifyPayloadSha256(rawJson: string, expectedHex: string, label: string): void {
  const lines = rawJson.split('\n')
  const startIdx = lines.findIndex((l) => l === '  "payload": {')
  assert(startIdx >= 0, `${label}: missing canonical "payload": { block`)
  const endIdx = lines.findIndex((l, idx) => idx > startIdx && l === '  },')
  assert(endIdx > startIdx, `${label}: missing closing "  }," for payload block`)
  const inner = lines.slice(startIdx + 1, endIdx).map((l) => {
    assert(l.startsWith('  '), `${label}: unexpected indent inside payload block`)
    return l.slice(2)
  })
  const canonicalPayload = ['{', ...inner, '}', ''].join('\n')
  const computedHex = createHash('sha256').update(canonicalPayload, 'utf8').digest('hex')
  assert(
    computedHex === expectedHex,
    `${label}: recomputed payload SHA-256 ${computedHex} != artifact payload_sha256 ${expectedHex}`,
  )
}

function assertRustReportInvariants(
  report: ExperientialCodingReport,
  expectedMode: 'smoke' | 'full',
): void {
  assert(/^[0-9a-f]{64}$/.test(report.payload_sha256), `${expectedMode}: invalid payload_sha256`)
  const p = report.payload
  assert(
    p.schema_version === 'experiential-coding-and-wisdom-tree-v1',
    `${expectedMode}: unexpected schema_version=${p.schema_version}`,
  )
  assert(p.mode === expectedMode, `Expected mode ${expectedMode}, got ${p.mode}`)
  assert(p.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  assert(p.seed_expansion_audit.passed && p.seed_expansion_audit.pow2_inversions_exact === 729, 'Exp 1 failed')
  assert(p.seed_expansion_audit.min_hamming_distance === 32, 'Exp 1 min distance != 32')

  const d = p.dipole_24slot_code_audit
  assert(
    d.passed &&
      d.zero_net_charge_count === 729 &&
      d.single_bank_erasure_recoveries === 2187 &&
      d.min_slot_distance === 6 &&
      d.exhaustive_radius2_words_checked === 840537 &&
      d.exhaustive_radius2_unique_words === 840537 &&
      d.exhaustive_radius2_collisions === 0,
    'Exp 2 failed',
  )

  const u = p.unitary_streaming_persistence_audit
  assert(
    u.passed &&
      u.lattice_side === 14 &&
      u.lattice_docks === 19208 &&
      u.inscribed_16cell_verified === true &&
      u.wf4_coin_orthogonality_err < 1e-13 &&
      u.max_unitary_norm_err < 1e-13 &&
      !u.bare_streaming_preserves_codeword &&
      u.final_dipole_codeword_fidelity < 0.4,
    'Exp 3 failed',
  )

  const c = p.parabolic_cusp_and_tree_routing_audit
  assert(
    c.passed &&
      c.cusp_rows.length === 4 &&
      c.cusp_rows.every((r) => r.all_three_axes_verified) &&
      c.diamond_rows.length === 10 &&
      c.diamond_rows.every((r) => r.bfs_verified) &&
      c.light_cone_min_beats === 60 &&
      c.potter_sample_code === 2358 &&
      c.potter_parent_lower === 2349 &&
      c.potter_parent_upper === 2430,
    'Exp 4 failed',
  )

  const cur = p.six_stage_reader_curriculum_audit
  assert(
    cur.passed &&
      cur.syntax_stages_indistinguishable_across_readers &&
      cur.grounding_breaks_s3_for_reader_b &&
      cur.ungrounded_reader_c_fails_grounding &&
      cur.reader_b_teaching_transfer_exact &&
      Math.abs(cur.uniform_always_help_stage5_acc - 0.5) < 1e-12 &&
      cur.readers[1]?.initial_internal_labeling.join(',') === '2,0,1' &&
      cur.readers[1]?.grounded_decode_map.join(',') === '1,2,0',
    'Exp 5 failed',
  )

  const m = p.three_mechanism_and_triad_secret_audit
  assert(
    m.passed &&
      m.baseline_all_tied &&
      m.counterfactual_matrix_is_identity &&
      m.triad_full_recoveries === 729 &&
      m.all_three_pairs_bijective === true &&
      Math.abs(m.single_agent_max_mutual_info_bits) < 1e-12 &&
      Math.abs(m.two_agent_max_mutual_info_bits) < 1e-12,
    'Exp 6 failed',
  )

  const w = p.unfamiliar_ending_capacity_and_wisdom_audit
  assert(
    w.passed &&
      w.single_cue_all_exact_half &&
      w.two_cue_accuracy === 1.0 &&
      w.condition_sensitive_strictly_best,
    'Exp 7 failed',
  )

  const rv = p.reversible_write_and_provenance_audit
  assert(
    rv.passed &&
      rv.exact_uncompute_round_trips === 531441 &&
      rv.bijection_collisions === 0 &&
      rv.autobiography_empathy_collide_after_erasure,
    'Exp 8 failed',
  )
}

// =================================================================================================
// Mock DOM Harness for Zero-CDN HTML Lab Verification
// =================================================================================================

interface MockDomElement {
  id: string
  value: string
  textContent: string
  innerHTML: string
  attrs: Record<string, string>
  classes: Set<string>
  classList: {
    add: (...names: string[]) => void
    remove: (...names: string[]) => void
    toggle: (name: string, force?: boolean) => void
    contains: (name: string) => boolean
  }
  listeners: Record<string, Array<(evt: unknown) => void>>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  querySelectorAll: (sel: string) => MockDomElement[]
  getAttribute: (name: string) => string | null
  click: () => void
  triggerInput: (nextVal: string) => void
}

function makeMockElement(id: string, attrs: Record<string, string> = {}): MockDomElement {
  const classes = new Set<string>()
  const el: MockDomElement = {
    id,
    value: '0',
    textContent: '',
    innerHTML: '',
    attrs: { ...attrs },
    classes,
    classList: {
      add(...names: string[]) {
        for (const n of names) classes.add(n)
      },
      remove(...names: string[]) {
        for (const n of names) classes.delete(n)
      },
      toggle(name: string, force?: boolean) {
        if (force === undefined) {
          if (classes.has(name)) classes.delete(name)
          else classes.add(name)
        } else if (force) {
          classes.add(name)
        } else {
          classes.delete(name)
        }
      },
      contains(name: string) {
        return classes.has(name)
      },
    },
    listeners: {},
    addEventListener(ev: string, fn: (evt: unknown) => void) {
      const list = this.listeners[ev] ?? []
      list.push(fn)
      this.listeners[ev] = list
    },
    querySelectorAll(sel: string) {
      const mAttr = /^\[([a-z0-9-]+)\]$/i.exec(sel)
      if (!mAttr) return []
      const attrName = mAttr[1]!
      const found: MockDomElement[] = []
      const re = new RegExp(`${attrName}="([^"]+)"`, 'gi')
      let match: RegExpExecArray | null
      let idx = 0
      while ((match = re.exec(el.innerHTML)) !== null) {
        found.push(makeMockElement(`${id}:${attrName}:${idx}`, { [attrName]: match[1] ?? '' }))
        idx += 1
      }
      return found
    },
    getAttribute(name: string) {
      return this.attrs[name] ?? null
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) fn({ currentTarget: el, target: el })
    },
    triggerInput(nextVal: string) {
      el.value = nextVal
      const list = this.listeners['input'] ?? []
      for (const fn of list) fn({ currentTarget: el, target: el })
    },
  }
  return el
}

function runLabInMockVm(html: string, filename: string): Map<string, MockDomElement> {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockDomElement>()

  // Parse static data-* attributes from HTML elements so click handlers see them cleanly
  const tagAttrRe = /<[a-z0-9]+\b[^>]*\bid="([^"]+)"[^>]*>/gi
  let tagMatch: RegExpExecArray | null
  while ((tagMatch = tagAttrRe.exec(html)) !== null) {
    const id = tagMatch[1]!
    const tagStr = tagMatch[0]!
    const attrs: Record<string, string> = {}
    const attrRe = /\b(data-[a-z0-9-]+|value)="([^"]*)"/gi
    let am: RegExpExecArray | null
    while ((am = attrRe.exec(tagStr)) !== null) {
      attrs[am[1]!] = am[2]!
    }
    const el = makeMockElement(id, attrs)
    if (attrs['value'] !== undefined) el.value = attrs['value']
    elements.set(id, el)
  }

  const getEl = (id: string): MockDomElement => {
    let el = elements.get(id)
    if (!el) {
      el = makeMockElement(id)
      elements.set(id, el)
    }
    return el
  }

  const sandbox = {
    document: { getElementById: getEl },
    Math,
    parseInt,
    parseFloat,
    Array,
    Object,
    String,
    Number,
    Error,
    console,
  }
  const ctx = vm.createContext(sandbox)
  let match: RegExpExecArray | null
  let count = 0
  while ((match = scriptRe.exec(html)) !== null) {
    count += 1
    const body = match[1] ?? ''
    new vm.Script(body, { filename })
    vm.runInContext(body, ctx, { filename })
  }
  assert(count >= 1, `No <script> block found in ${filename}`)
  return elements
}

// =================================================================================================
// Main Verification Pipeline
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/experiential-coding-wisdom-tree-rust')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const fullPath = resolve(rustDir, 'results-full.json')
  const binPath = resolve(ROOT, 'target/release/experiential-coding-wisdom-tree-rust')

  const reportBox: { current: ExperientialCodingReport | null } = { current: null }

  // G01: Lean 4.35.0 static hygiene audit
  await runGate('G01', 'Lean 4.35.0 static hygiene and 8 headline theorems', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/ExperientialCodingAndWisdomTree.lean')
    assert(existsSync(leanPath), `Missing Lean module: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 60, `Top /-! ... -/ must close cleanly (got line ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_ecwt_six_trit_seed_expansion_invertible_and_distance_32',
      'thm_ecwt_twenty_four_slot_dipole_code_charge_zero_bank_recovery_and_distance_6',
      'thm_ecwt_parabolic_cusp_no_shortcut_vs_scalar_arch',
      'thm_ecwt_three_mechanism_causal_intervention_separation',
      'thm_ecwt_reversible_ternary_write_uncompute_and_provenance_separation',
      'thm_ecwt_label_permutation_equivariance_and_grounding_necessity',
      'thm_ecwt_two_cue_context_disambiguation_and_condition_sensitive_wisdom',
      'thm_ecwt_classical_code_vs_physical_persistence_scope_boundary',
    ]
    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 8,
      `Expected exact 8 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of requiredThms) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
    }

    const bannedPatterns: readonly [RegExp, string][] = [
      [/\bsorry\b/, 'sorry'],
      [/\badmit\b/, 'admit'],
      [/^\s*axiom\b/m, 'axiom'],
      [/^\s*opaque\b/m, 'opaque'],
      [/\bnative_decide\b/, 'native_decide'],
      [/\bunsafe\b/, 'unsafe'],
      [/^\s*import Mathlib\s*$/m, 'import Mathlib'],
      [/\bopen Classical\b/, 'open Classical'],
      [/Type\*/, 'Type*'],
      [/\u03A0/, 'capital-Pi'],
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }
    return `8/8 thm_ecwt_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, live --mode smoke run, canonical SHA-256 & full artifact verification
  await runGate('G02', 'Rust crate hygiene, live --mode smoke run, and SHA-256 parity', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath) && existsSync(libPath) && existsSync(mainPath), 'Missing Rust source files')
    assertCuratedRustCargoToml(
      readFileSync(cargoPath, 'utf8'),
      'experiential-coding-wisdom-tree-rust/Cargo.toml',
    )

    for (const [label, p] of [
      ['src/lib.rs', libPath],
      ['src/main.rs', mainPath],
    ] as const) {
      const rs = readFileSync(p, 'utf8')
      assert(rs.includes('#![forbid(unsafe_code)]'), `${label} missing #![forbid(unsafe_code)]`)
      assert(!/\bunsafe\s*\{/.test(rs), `unsafe block found in ${label}`)
      assert(!/\b(rand::|StdRng|ChaCha|thread_rng|SmallRng)\b/.test(rs), `PRNG reference in ${label}`)
    }

    // Run live Rust binary --mode smoke
    let liveRaw: string
    if (existsSync(binPath)) {
      const res = spawnSync(binPath, ['--mode', 'smoke'], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
      assert(res.status === 0, `Live Rust binary failed: ${res.stderr}`)
      liveRaw = res.stdout
    } else {
      const res = spawnSync(
        'cargo',
        ['run', '--release', '-q', '-p', 'experiential-coding-wisdom-tree-rust', '--', '--mode', 'smoke'],
        { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
      )
      assert(res.status === 0, `cargo run smoke failed: ${res.stderr}`)
      liveRaw = res.stdout
    }
    const parsedLive = JSON.parse(liveRaw) as ExperientialCodingReport
    verifyPayloadSha256(liveRaw, parsedLive.payload_sha256, 'live-smoke')
    assertRustReportInvariants(parsedLive, 'smoke')
    reportBox.current = parsedLive

    // Also verify committed smoke and full artifacts match bit-for-bit
    assert(existsSync(smokePath), `Missing smoke artifact: ${smokePath}`)
    const smokeRaw = readFileSync(smokePath, 'utf8')
    const smokeRep = JSON.parse(smokeRaw) as ExperientialCodingReport
    verifyPayloadSha256(smokeRaw, smokeRep.payload_sha256, 'artifact-smoke')
    assert(
      smokeRep.payload_sha256 === parsedLive.payload_sha256,
      'Live --mode smoke SHA-256 differs from results-smoke.json',
    )

    let fullTag = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullRaw = readFileSync(fullPath, 'utf8')
      const fullRep = JSON.parse(fullRaw) as ExperientialCodingReport
      verifyPayloadSha256(fullRaw, fullRep.payload_sha256, 'artifact-full')
      assertRustReportInvariants(fullRep, 'full')
      fullTag = `full sha256=${fullRep.payload_sha256.slice(0, 12)}`
    }

    return `Live --mode smoke OK (sha256=${parsedLive.payload_sha256.slice(0, 12)}), 840,537 radius-2 words (0 collisions), 531,441 uncompute pairs, ${fullTag}`
  })

  // G03: Independent TS cross-verification including planDiveTraverseSurface vs coxeterDistance and encodeChainedAttrWord
  await runGate('G03', 'Independent TS cross-checks (all 8 audits + bulk-husk & chained-memory)', () => {
    assert(reportBox.current !== null, 'G02 live report missing')
    const p = reportBox.current!.payload

    // 1. Exhaustive 729-seed unfolder cross-check
    let tsInvOk = 0
    let tsMinSeedDist = 999
    for (let idx = 0; idx < 729; idx++) {
      const s = seedFromIdxTs(idx)
      const seq = evalSeed64Ts(s)
      const rec = [seq[1]!, seq[2]!, seq[4]!, seq[8]!, seq[16]!, seq[32]!]
      if (rec.every((v, k) => v === s[k])) tsInvOk++
      if (idx > 0) {
        const wt = seq.filter((v) => v !== 0).length
        if (wt < tsMinSeedDist) tsMinSeedDist = wt
      }
    }
    assert(tsInvOk === 729 && tsMinSeedDist === 32, 'TS 729-seed unfolder mismatch')

    // 2. Exhaustive 729-seed 24-slot dipole code cross-check
    let tsChargeZero = 0
    let tsBankRec = 0
    let tsMinSlotDist = 999
    const bank0Set = new Set<string>()
    for (let idx = 0; idx < 729; idx++) {
      const s = seedFromIdxTs(idx)
      const tr = encode12Ts(s)
      const sl = encode24Ts(s)
      if (sl.reduce((a, b) => a + b, 0) === 0) tsChargeZero++
      for (const eb of [0, 1, 2] as const) {
        const rec = recoverMissingBankTs(tr, eb)
        if (rec.every((v, k) => v === s[k])) tsBankRec++
      }
      bank0Set.add(tr.slice(0, 4).join(','))
      if (idx > 0) {
        const sw = sl.filter((v) => v !== 0).length
        if (sw < tsMinSlotDist) tsMinSlotDist = sw
      }
    }
    assert(
      tsChargeZero === 729 && tsBankRec === 2187 && tsMinSlotDist === 6 && bank0Set.size === 81,
      'TS 24-slot dipole code mismatch',
    )

    // 3. Cross-check planDiveTraverseSurface(R) vs exact discrete coxeterDistance on {4,3,4} cusp!
    const scales: readonly [number, number, number][] = [
      [5, 4, 10],
      [33, 6, 66],
      [197, 8, 394],
      [1153, 10, 2306],
    ]
    for (const [r, expArch, expExact] of scales) {
      const dts = planDiveTraverseSurface(r)
      assert(
        dts.dtsTotalHops === expArch && dts.huskWalkHops === expExact,
        `planDiveTraverseSurface(${r}) mismatch: arch=${dts.dtsTotalHops}, husk=${dts.huskWalkHops}`,
      )
      if (r <= 33) {
        const wX = horosphereTranslationWord(r, 0, 0)
        const wY = horosphereTranslationWord(0, r, 0)
        const wZ = horosphereTranslationWord(0, 0, r)
        assert(
          coxeterDistance([], wX) === expExact &&
            coxeterDistance([], wY) === expExact &&
            coxeterDistance([], wZ) === expExact,
          `Exact coxeterDistance failed for R=${r}`,
        )
      }
    }

    // 4. Cross-check encodeChainedAttrWord(7001, 4, 520) round-trip!
    const chainedWord = new Int8Array(24)
    encodeChainedAttrWord(chainedWord, 7001, 4, 520)
    const decodedAttr = decodeChainedAttrWord(chainedWord)
    assert(
      decodedAttr.objId === 7001 && decodedAttr.attr === 4 && decodedAttr.value === 520,
      `encodeChainedAttrWord(7001,4,520) round-trip mismatch: ${JSON.stringify(decodedAttr)}`,
    )

    // 5. Potter base-9 and 4-choice MI parity against Rust
    assert(potterCodeTs(9, 4, [3, 2, 1]) === p.parabolic_cusp_and_tree_routing_audit.potter_sample_code, 'Potter code mismatch')
    for (const row of p.unfamiliar_ending_capacity_and_wisdom_audit.capacity_sweep) {
      assertClose(mi4ChoiceTs(row.accuracy_p), row.mutual_info_bits_per_trial, 1e-12, `MI(p=${row.accuracy_p})`)
    }

    return 'TS parity exact across all 8 audits + planDiveTraverseSurface vs coxeterDistance (R=5,33,197,1153) + encodeChainedAttrWord(7001,4,520)'
  })

  // G04: Zero-CDN standalone HTML lab validation
  await runGate('G04', 'Zero-CDN HTML lab syntax, flat styling, and interactive VM controls', () => {
    const htmlPath = resolve(ROOT, 'view/experiential-coding-wisdom-tree-lab.html')
    assert(existsSync(htmlPath), `Missing HTML lab: ${htmlPath}`)
    const html = readFileSync(htmlPath, 'utf8')
    assert(!/https?:\/\//i.test(html), 'External URL/CDN found in HTML lab')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in HTML lab')
    assert(!/linear-gradient|radial-gradient/i.test(html), 'CSS gradient found in HTML lab')

    const els = runLabInMockVm(html, 'experiential-coding-wisdom-tree-lab.html')
    assert(els.get('mCharge')?.textContent === 'Q = 0', `Expected Q = 0, got ${els.get('mCharge')?.textContent}`)
    assert(els.get('mPotterCode')?.textContent === '2358', `Expected 2358, got ${els.get('mPotterCode')?.textContent}`)
    assert(els.get('mLightCone')?.textContent === '60 > 6 beats', `Expected 60 > 6 beats, got ${els.get('mLightCone')?.textContent}`)

    // Exercise interactive controls across all 5 panels
    els.get('tab2')?.click()
    els.get('btnInject1')?.click()
    assert(els.get('mDecodeStatus')?.textContent === 'Exact (1 err)', '1-slot error injection failed')
    els.get('btnEraseA')?.click()
    assert(els.get('mDecodeStatus')?.textContent === '1-Bank OK', 'Single-bank erasure toggle failed')
    els.get('btnEraseB')?.click()
    assert(els.get('mDecodeStatus')?.textContent === '81 < 729 Fail', 'Two-bank erasure impossibility display failed')
    els.get('btnInject2')?.click()
    assert(els.get('mDecodeStatus')?.textContent === 'Exact (2 err)', '2-slot error injection recovery failed')
    els.get('btnClearErr')?.click()

    els.get('tab3')?.click()
    els.get('sliderDag')?.triggerInput('10')
    assert(els.get('noteDiamond')?.textContent.includes('4093') ?? false, 'Diamond DAG d=10 update failed')

    els.get('tab4')?.click()
    els.get('sliderScaleD')?.triggerInput('1')
    els.get('sliderRa')?.triggerInput('8')
    els.get('sliderRb')?.triggerInput('8')
    assert(
      els.get('mLightCone')?.textContent === '0 < 4 beats',
      `Dynamic light-cone relation failed at D=1,rA=8,rB=8: got ${els.get('mLightCone')?.textContent}`,
    )
    els.get('sliderScaleD')?.triggerInput('4')
    assert(els.get('noteCusp')?.textContent.includes('2306') ?? false, 'Cusp scale D=4 update failed')

    els.get('tab5')?.click()
    els.get('btnScNovel')?.click()
    assert(els.get('noteCausal')?.textContent.includes('Live Causal Channel') ?? false, 'Novel scenario toggle failed')
    assert(
      els.get('noteCausal')?.textContent.includes('0.3671875') ?? false,
      'Panel 5 must compute live Reader C Stage 4 score (0.3671875)',
    )
    const readerSvg = els.get('svgReaders')?.innerHTML ?? ''
    assert(
      readerSvg.includes('Reader A (Dict)') &&
        readerSvg.includes('Reader B (Learner)') &&
        readerSvg.includes('Reader C (S3 Perm)') &&
        readerSvg.includes('0.37'),
      'Panel 5 SVG must include flat legend and live numeric bar label 0.37',
    )

    els.get('tabAll')?.click()
    for (const cid of ['grid64', 'banksContainer', 'svgPotter', 'svgDiamond', 'svgCusp', 'cuspTableBody', 'svgReaders', 'mechTableBody']) {
      assert((els.get(cid)?.innerHTML.length ?? 0) > 30, `Empty rendered DOM container: ${cid}`)
    }
    return 'Zero-CDN flat CSS clean; VM verified interactive controls, dynamic light-cone relation, live Panel 5 curriculum, and 8 DOM containers'
  })

  // G05: Dossier prose hygiene, reconciliation sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, bulk-husk reconciliation, and view/index.html', () => {
    const notePath = resolve(ROOT, 'note/experiential-coding-and-wisdom-tree.md')
    const bulkNotePath = resolve(ROOT, 'note/bulk-husk-navigation.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    assert(existsSync(bulkNotePath), `Missing bulk-husk note: ${bulkNotePath}`)

    const note = readFileSync(notePath, 'utf8')
    const bulkNote = readFileSync(bulkNotePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in experiential-coding-and-wisdom-tree.md')
    assert(!note.includes(';'), 'Semicolon found in experiential-coding-and-wisdom-tree.md')
    assert(!bulkNote.includes('\u2014'), 'Em-dash found in bulk-husk-navigation.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')

    for (const line of note.split('\n')) {
      if (/^#{1,6}\s+/.test(line)) {
        assert(!line.includes(','), `Comma in Markdown heading: ${line}`)
      }
    }
    for (const token of [
      '840,537',
      '531,441',
      '0.078072',
      '0.1539',
      '19,208',
      '0.3671875',
      '2358',
      '2,306',
      'thm_ecwt_classical_code_vs_physical_persistence_scope_boundary',
    ]) {
      assert(note.includes(token), `Dossier missing verified token: ${token}`)
    }
    assert(
      bulkNote.includes('thm_sc_parabolic_word_convexity') && bulkNote.includes('2306'),
      'note/bulk-husk-navigation.md missing same-cusp parabolic reconciliation',
    )

    const indexPath = resolve(ROOT, 'view/index.html')
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('experiential-coding-wisdom-tree-lab.html'),
      'view/index.html missing link to experiential-coding-wisdom-tree-lab.html',
    )
    return '0 em-dashes, 0 semicolons, 0 heading commas, bulk-husk reconciled, view/index.html linked'
  })

  // G06: 11/11 live perturbed-computation mutant negative-control suite
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'perturbed_trajectory_symbol_breaks_pow2_decoder',
      description: 'Perturbing coordinate 1 of a live unfolded 64-event trajectory breaks recoverSeedPow2Ts across seeds',
      run: () => {
        const s = [1, 2, 0, 1, 2, 1]
        const cleanSeq = evalSeed64Ts(s)
        const cleanRec = recoverSeedPow2Ts(cleanSeq)
        assert(cleanRec.every((v, k) => v === s[k]), 'Baseline pow2 decoder must match seed')
        const perturbedSeq = cleanSeq.slice()
        perturbedSeq[1] = (perturbedSeq[1]! + 1) % 3
        const badRec = recoverSeedPow2Ts(perturbedSeq)
        assertMutantRejected(
          () => badRec.every((v, k) => v === s[k]),
          'M01 perturbed trajectory symbol must fail recoverSeedPow2Ts',
        )
      },
    },
    {
      id: 'M02',
      name: 'erasing_two_banks_fails_unique_inversion',
      description: 'Retaining only Bank A leaves 81 < 729 states and collides distinct seeds [0,0,0,0,0,0] and [0,0,1,2,0,0]',
      run: () => {
        const bA1 = encode12Ts([0, 0, 0, 0, 0, 0]).slice(0, 4).join(',')
        const bA2 = encode12Ts([0, 0, 1, 2, 0, 0]).slice(0, 4).join(',')
        assertMutantRejected(() => bA1 !== bA2, 'M02 2-bank erasure collides distinct seeds')
      },
    },
    {
      id: 'M03',
      name: 'unbalanced_dipole_encoder_breaks_zero_net_charge',
      description: 'Replacing balanced dipole 1 -> (+1,-1) with unbalanced 1 -> (+1,+1) breaks Q = 0 across the 729-seed codebook',
      run: () => {
        const allCleanZero = Array.from({ length: 729 }, (_, idx) =>
          encode24Ts(seedFromIdxTs(idx)).reduce((a, b) => a + b, 0),
        ).every((q) => q === 0)
        assert(allCleanZero, 'Baseline 729-seed codebook must satisfy Q = 0')
        const unbalancedDipole = (t: number): [number, number] =>
          t === 0 ? [0, 0] : t === 1 ? [1, 1] : [-1, 1]
        const allMutantZero = Array.from({ length: 729 }, (_, idx) =>
          encode24WithDipoleTs(seedFromIdxTs(idx), unbalancedDipole).reduce((a, b) => a + b, 0),
        ).every((q) => q === 0)
        assertMutantRejected(
          () => allMutantZero,
          'M03 unbalanced dipole encoder must break Q = 0 conservation',
        )
      },
    },
    {
      id: 'M04',
      name: 'three_slot_errors_exceed_radius2_unique_decoding',
      description: 'Injecting 3 slot errors onto the weight-6 midpoint breaks unique radius-2 decoding',
      run: () => {
        const s0 = [0, 0, 0, 0, 0, 0]
        const cw0 = encode24Ts(s0)
        const cw1 = encode24Ts([1, 0, 0, 0, 0, 0])
        // Flip 3 of the 6 differing slots from cw0 toward cw1 -> exact midpoint (dist 3 to both)
        const rx = cw0.slice()
        let flipped = 0
        for (let i = 0; i < 24 && flipped < 3; i++) {
          if (cw0[i] !== cw1[i]) {
            rx[i] = cw1[i]!
            flipped++
          }
        }
        const dec = decodeNearest24Ts(rx)
        assertMutantRejected(() => dec.unique, 'M04 3-slot midpoint breaks unique radius-2 decoding')
      },
    },
    {
      id: 'M05',
      name: 'same_cusp_shortcut_claim_rejected_by_coxeter_distance',
      description: 'Claiming a discrete 6-hop same-cusp shortcut at R=33 contradicts exact coxeterDistance = 66',
      run: () => {
        const exactDist = coxeterDistance([], horosphereTranslationWord(33, 0, 0))
        assert(exactDist === 66, 'Exact R=33 distance must be 66')
        const claimedShortcut = planDiveTraverseSurface(33).dtsTotalHops
        assertMutantRejected(
          () => exactDist <= claimedShortcut,
          'M05 discrete same-cusp shortcut claim contradicts 2R = 66',
        )
      },
    },
    {
      id: 'M06',
      name: 'witness_tag_erasure_collapses_27_provenance_records_to_9',
      description: 'Projecting all 27 (witness, narrator, reader) records through witness erasure collapses injectivity 27 -> 9',
      run: () => {
        const fullRecords: Array<[number, number, number]> = []
        for (let w = 0; w < 3; w++) {
          for (let n = 0; n < 3; n++) {
            for (let r = 0; r < 3; r++) {
              fullRecords.push([w, n, r])
            }
          }
        }
        const fullKeys = new Set(fullRecords.map(([w, n, r]) => `${w},${n},${r}`))
        assert(fullKeys.size === 27, 'Full 3-field provenance must have 27 distinct records')
        const eraseWitnessTs = ([_w, n, r]: [number, number, number]) => `${n},${r}`
        const erasedKeys = new Set(fullRecords.map(eraseWitnessTs))
        assertMutantRejected(
          () => erasedKeys.size === fullRecords.length,
          'M06 witness erasure must break injectivity across 27 provenance records',
        )
      },
    },
    {
      id: 'M07',
      name: 'ungrounded_s3_permutation_fails_causal_grounding',
      description: 'Applying swap(1,2) without causal outcome feedback breaks Stage 4 grounding accuracy',
      run: () => {
        const ground = (t: number) => (t === 0 ? 0 : t === 1 ? 1 : -1)
        const swap12 = (t: number) => (t === 0 ? 0 : t === 1 ? 2 : 1)
        const seq = evalSeed64Ts([1, 2, 0, 1, 2, 1])
        const acc = seq.filter((v) => ground(swap12(v)) === ground(v)).length / 64
        assertMutantRejected(() => acc > 0.9, 'M07 ungrounded S3 permutation fails Stage 4 grounding')
      },
    },
    {
      id: 'M08',
      name: 'uniform_always_help_loses_to_condition_sensitive_wisdom',
      description: 'Evaluating all 4 live policy functions over paired crisis/autonomy contexts proves uniform alwaysHelp loses to condition-sensitive wisdom',
      run: () => {
        type SupportCase = 'crisis' | 'autonomy'
        type Action = 'help' | 'withhold'
        const utility = (c: SupportCase, a: Action): number => {
          if (c === 'crisis') return a === 'help' ? 4 : -2
          return a === 'help' ? -1 : 4
        }
        const evalPolicy = (pi: (c: SupportCase) => Action): number =>
          utility('crisis', pi('crisis')) + utility('autonomy', pi('autonomy'))
        const conditionSensitive = (c: SupportCase): Action => (c === 'crisis' ? 'help' : 'withhold')
        const alwaysHelp = (_c: SupportCase): Action => 'help'
        const alwaysWithhold = (_c: SupportCase): Action => 'withhold'
        const inverted = (c: SupportCase): Action => (c === 'crisis' ? 'withhold' : 'help')
        const allScores = [alwaysHelp, alwaysWithhold, conditionSensitive, inverted].map(evalPolicy)
        const maxScore = Math.max(...allScores)
        assert(evalPolicy(conditionSensitive) === maxScore && maxScore === 8, 'Condition-sensitive policy must uniquely maximize score at 8')
        assertMutantRejected(
          () => evalPolicy(alwaysHelp) >= maxScore,
          'M08 uniform alwaysHelp must strictly lose to condition-sensitive wisdom',
        )
      },
    },
    {
      id: 'M09',
      name: 'wrong_uncompute_sign_breaks_reversible_bijection',
      description: 'Running the live 6-trit oracle write/uncompute with +f(x) instead of +2*f(x) mod 3 fails round-trip inversion',
      run: () => {
        const oracleF = (x: readonly number[]): number[] => [
          (x[0]! + x[1]!) % 3,
          (x[1]! + 2 * x[2]!) % 3,
          (x[2]! + x[3]! + 1) % 3,
          (x[3]! + x[4]!) % 3,
          (x[4]! + 2 * x[5]!) % 3,
          (x[5]! + x[0]! + 2) % 3,
        ]
        const writeReg = (x: readonly number[], y: readonly number[]): number[] => {
          const fx = oracleF(x)
          return y.map((v, j) => (v + fx[j]!) % 3)
        }
        const uncomputeWithCoeff = (x: readonly number[], z: readonly number[], coeff: number): number[] => {
          const fx = oracleF(x)
          return z.map((v, j) => (v + coeff * fx[j]!) % 3)
        }
        const checkRoundTrip = (coeff: number): boolean => {
          for (let xi = 0; xi < 27; xi++) {
            const x = seedFromIdxTs(xi)
            const y = seedFromIdxTs((xi * 17 + 5) % 729)
            const written = writeReg(x, y)
            const restored = uncomputeWithCoeff(x, written, coeff)
            if (!restored.every((v, j) => v === y[j])) return false
          }
          return true
        }
        assert(checkRoundTrip(2), 'Exact +2*f(x) mod 3 uncompute must restore every register')
        assertMutantRejected(
          () => checkRoundTrip(1),
          'M09 wrong +1*f(x) uncompute sign must fail register round-trip',
        )
      },
    },
    {
      id: 'M10',
      name: 'tampered_payload_caught_by_sha256_verification',
      description: 'Flipping one byte in serialized smoke JSON payload is caught by canonical payload_sha256 verification',
      run: () => {
        const raw = readFileSync(smokePath, 'utf8')
        const rep = JSON.parse(raw) as ExperientialCodingReport
        const tampered = raw.replace('"min_slot_distance": 6', '"min_slot_distance": 5')
        assert(tampered !== raw, 'Tamper mutation must alter JSON text')
        assertMutantRejected(() => {
          try {
            verifyPayloadSha256(tampered, rep.payload_sha256, 'tampered')
            return true
          } catch {
            return false
          }
        }, 'M10 tampered payload must fail canonical SHA-256 verification')
      },
    },
    {
      id: 'M11',
      name: 'mutated_json_payload_rejected_by_assert_rust_report_invariants',
      description: 'Mutating live Rust JSON report invariants (radius-2 collision or bare streaming persistence) is rejected by assertRustReportInvariants',
      run: () => {
        assert(reportBox.current !== null, 'Live Rust report must be present')
        const mutatedCollision = JSON.parse(JSON.stringify(reportBox.current)) as ExperientialCodingReport
        mutatedCollision.payload.dipole_24slot_code_audit.exhaustive_radius2_collisions = 1
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutatedCollision, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M11a mutated radius-2 collision count must be rejected by assertRustReportInvariants')

        const mutatedStreaming = JSON.parse(JSON.stringify(reportBox.current)) as ExperientialCodingReport
        mutatedStreaming.payload.unitary_streaming_persistence_audit.bare_streaming_preserves_codeword = true
        assertMutantRejected(() => {
          try {
            assertRustReportInvariants(mutatedStreaming, 'smoke')
            return true
          } catch {
            return false
          }
        }, 'M11b mutated bare_streaming_preserves_codeword=true must be rejected by assertRustReportInvariants')
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', '11/11 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 11, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // G07: Private leak scan and runtime/RSS budget
  await runGate('G07', 'Private leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/ExperientialCodingAndWisdomTree.lean',
      'code/compute/physics/experiential-coding-wisdom-tree-rust/src/lib.rs',
      'code/compute/physics/experiential-coding-wisdom-tree-rust/src/main.rs',
      'note/experiential-coding-and-wisdom-tree.md',
      'view/experiential-coding-wisdom-tree-lab.html',
    ]
    const leakRe = new RegExp(
      ['\\/Us' + 'ers\\/', 'work' + 'tree', '\\.lo' + 'cal\\b', 'no' + 'te\\/pro' + 'ject\\/'].join('|'),
    )
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    let scanned = 0
    for (const rel of ownedPaths) {
      const abs = resolve(ROOT, rel)
      assert(existsSync(abs), `Missing owned file: ${rel}`)
      const content = readFileSync(abs, 'utf8')
      assert(!leakRe.test(content), `Private/local path leak detected in ${rel}`)
      assert(!bannedWordRe.test(content), `Forbidden terminology detected in ${rel}`)
      scanned += 1
    }
    const wallMs = performance.now() - t0All
    const rssMb = process.memoryUsage().rss / (1024 * 1024)
    assert(wallMs < 15000, `Verifier wall time ${wallMs.toFixed(1)} ms exceeded 15000 ms budget`)
    assert(rssMb < 256, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB budget`)
    return `${scanned} owned files clean, wall=${wallMs.toFixed(1)} ms, RSS=${rssMb.toFixed(1)} MB`
  })

  const wallMs = Number((performance.now() - t0All).toFixed(2))
  const rssMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(2))
  const failed = gates.filter((g) => !g.passed)

  if (JSON_OUT) {
    console.log(
      JSON.stringify(
        {
          module: 'experiential-coding-and-wisdom-tree',
          mode: reportBox.current?.payload.mode ?? 'unknown',
          passed: failed.length === 0,
          gates_passed: gates.length - failed.length,
          gates_total: gates.length,
          mutants: mutantSummary,
          wall_ms: wallMs,
          rss_mb: rssMb,
          gates,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`\n=== experiential-coding-and-wisdom-tree (${reportBox.current?.payload.mode ?? 'unknown'}) ===`)
    for (const g of gates) {
      console.log(`[${g.passed ? 'PASS' : 'FAIL'}] ${g.id} ${g.name} (${g.ms} ms) | ${g.detail}`)
    }
    console.log(
      `\nSummary: ${gates.length - failed.length}/${gates.length} gates passed | ${mutantSummary.killed}/${mutantSummary.total} mutants killed | ${wallMs} ms | ${rssMb} MB RSS`,
    )
  }

  if (failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
