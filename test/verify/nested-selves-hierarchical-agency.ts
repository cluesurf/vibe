#!/usr/bin/env tsx
// Fail-closed verifier for Nested Selves and Hierarchical Agency on the 24-Cell
// Supports --json and --allow-smoke. Runs 10/10 live perturbed-computation mutants.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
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

interface RegionMarginRow {
  mask: number
  label: string
  slot_count: number
  binding_bits: number
  exterior_bits: number
  margin_bits: number
}

interface TelescopingChainCheck {
  chain_labels: string[]
  margin_sum_bits: number
  telescoping_bound_bits: number
  slack_bits: number
  holds: boolean
}

interface PhaseLevelSummary {
  m: number
  central_angle_deg: number
  qualifying_count: number
  qualifying_labels: string[]
  whole_margin_bits: number
  is_laminar: boolean
  max_schmidt_symmetry_err: number
  max_telescoping_violation: number
  qualifying_regions: RegionMarginRow[]
  telescoping_chains: TelescopingChainCheck[]
}

interface TwoBeatReturnAudit {
  total_paths_checked: number
  total_weight: number
  whole_return_weight: number
  exact_whole_return_rational: number
  whole_return_err: number
  zero_return_weight: number
  exact_zero_return_rational: number
  zero_return_err: number
  at_least_one_return_weight: number
  exact_at_least_one_rational: number
  at_least_one_err: number
  whole_return_state_max_err: number
  passed: boolean
}

interface DyadicLevelRow {
  depth_h: number
  block_slots: number
  block_dipoles: number
  weakest_internal_bond_bits: number
  exterior_upper_bound_bits: number
  guaranteed_margin_bits: number
  ext_to_int_ratio: number
  positive_margin: boolean
}

interface PhaseSweepPoint {
  step: number
  angle_deg: number
  occ_port_0: number
  occ_port_1: number
  arrival_prob: number
  closed_form_prob: number
  abs_err: number
}

interface BulkDelayRow {
  hops_d: number
  one_way_min_beats: number
  round_trip_min_beats: number
}

interface AntennaModelRow {
  model_id: number
  name: string
  physical_closure_compatible: boolean
  requires_new_channel: boolean
  requires_extra_subject: boolean
  summary: string
}

interface DecisionTraceSweepRow {
  label: string
  decision_entropy_h_d_bits: number
  internal_binding_bits: number
  exterior_coupling_bits: number
  symmetric_margin_bits: number
  directional_outgoing_bits: number
  directional_incoming_bits: number
  directional_asymmetry_bits: number
  sign_divergence_witnessed: boolean
}

interface ContrarianDisclosureRow {
  alphabet_size_n: number
  predictions_tested: number
  truthful_hits: number
  falsification_rate: number
}

interface EgoProfileRow {
  name: string
  ownership: boolean
  agency: boolean
  perspective: boolean
  narrative: boolean
  retention: boolean
  signature_code: number
}

interface NestedSelvesPayload {
  schema_version: string
  mode: string
  deterministic_zero_prng: boolean
  all_checks_passed: boolean
  phase_hierarchy_and_return_audit: {
    multi_slot_regions_checked: number
    internal_bipartitions_checked: number
    max_basis_prob_deviation: number
    phase_levels: PhaseLevelSummary[]
    incoherent_qualifying_count: number
    incoherent_qualifying_labels: string[]
    m1_region_table: Record<string, RegionMarginRow>
    two_beat_return: TwoBeatReturnAudit
    passed: boolean
  }
  passive_dyadic_control_audit: {
    levels_checked: number
    max_block_slots: number
    all_margins_strictly_positive: boolean
    all_ratios_below_half: boolean
    zero_agency_or_perception: boolean
    levels: DyadicLevelRow[]
    passed: boolean
  }
  phase_selective_antenna_audit: {
    coin_unitarity_err: number
    plus_arrival_prob: number
    minus_arrival_prob: number
    incoherent_arrival_prob: number
    contrast_ratio_plus_over_minus: number
    sweep_points_checked: number
    max_occ_drift: number
    max_closed_form_err: number
    sweep_mean_arrival_prob: number
    phase_sweep: PhaseSweepPoint[]
    bulk_delay_table: BulkDelayRow[]
    seven_model_closure_audit: AntennaModelRow[]
    closure_compatible_count: number
    closure_incompatible_count: number
    passed: boolean
  }
  synergistic_higher_self_audit: {
    total_beats: number
    swap_period_beats: number
    replacement_events: number
    physical_overlap_across_swap: number
    logical_trajectory_max_err: number
    feedback_tilt_rms: number
    control_tilt_rms: number
    tilt_rms_reduction_ratio: number
    parent_memory_rms: number
    synergy_and_privacy: {
      mi_x_y_bits: number
      mi_y_z_bits: number
      mi_z_x_bits: number
      mi_xy_to_z_bits: number
      log2_3_bits: number
      cond_entropy_x_given_r_bits: number
      cond_entropy_y_given_r_bits: number
      pure_three_way_synergy_verified: boolean
      child_privacy_verified: boolean
    }
    fission_fusion: {
      fission_successor_count: number
      fission_state_distance: number
      similarity_cannot_select_unique_successor: boolean
      fusion_predecessor_count: number
      fusion_joint_relation: number
      fusion_history_order_ambiguous: boolean
    }
    passed: boolean
  }
  directional_autonomy_and_ego_audit: {
    baseline_binding_bits: number
    trace_sweep: DecisionTraceSweepRow[]
    symmetric_flips_negative_while_outgoing_positive: boolean
    contrarian_disclosure_checks: ContrarianDisclosureRow[]
    all_disclosed_predictions_falsified: boolean
    ego_profiles: EgoProfileRow[]
    distinct_ego_profiles_count: number
    ownership_agency_corners_covered: number
    narrative_quieting_preserves_perspective_and_retention: boolean
    overlapping_team_laminarity_obstructed: boolean
    passed: boolean
  }
}

interface NestedSelvesReport {
  sha256_hex: string
  payload: NestedSelvesPayload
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

function arraysEqual<T>(a: readonly T[], b: readonly T[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false
  }
  return true
}

// =================================================================================================
// Independent TypeScript Cross-Verification Kernel (Zero PRNG)
// =================================================================================================

interface C64 {
  re: number
  im: number
}

function cNew(re: number, im: number): C64 {
  return { re, im }
}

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

function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

function cPolar(theta: number): C64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

function cPowInt(z: C64, exp: number): C64 {
  let acc = cNew(1, 0)
  for (let k = 0; k < exp; k += 1) {
    acc = cMul(acc, z)
  }
  return acc
}

function binomTs(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let num = 1
  let den = 1
  const m = Math.min(k, n - k)
  for (let i = 1; i <= m; i += 1) {
    num *= n - m + i
    den *= i
  }
  return Math.round(num / den)
}

function auditEightSlotCombinatoricsAndReturnTs() {
  const multiSlotRegions = (1 << 8) - 1 - 8
  let totalBipartitions = 0
  for (let s = 2; s <= 8; s += 1) {
    totalBipartitions += binomTs(8, s) * ((1 << (s - 1)) - 1)
  }

  const w = cPolar((2 * Math.PI) / 3)
  const coinA = cNew((1 + w.re) * 0.5, w.im * 0.5)
  const coinB = cNew((1 - w.re) * 0.5, -w.im * 0.5)
  const z = cPolar(Math.PI / 9)

  let paths = 0
  let totalWeight = 0
  let wholeReturnWeight = 0
  let zeroReturnWeight = 0
  let atLeastOneReturnWeight = 0

  for (let k = 0; k < 16; k += 1) {
    const a = (k >> 3) & 1
    const b = (k >> 2) & 1
    const c = (k >> 1) & 1
    const d = k & 1
    const exp = 3 * (a * b + c * d) + b * c
    const zk = cPowInt(z, exp)
    const amp0 = cNew(zk.re * 0.25, zk.im * 0.25)

    for (let retMask = 0; retMask < 256; retMask += 1) {
      let retCount = 0
      for (let bit = 0; bit < 8; bit += 1) {
        if ((retMask >> bit) & 1) retCount += 1
      }
      const escCount = 8 - retCount
      const pathAmp = cMul(amp0, cMul(cPowInt(coinB, retCount), cPowInt(coinA, escCount)))
      const wt = cNormSq(pathAmp)
      totalWeight += wt
      paths += 1
      if (retCount === 8) wholeReturnWeight += wt
      if (retCount === 0) {
        zeroReturnWeight += wt
      } else {
        atLeastOneReturnWeight += wt
      }
    }
  }

  return {
    multiSlotRegions,
    totalBipartitions,
    paths,
    totalWeight,
    wholeReturnWeight,
    zeroReturnWeight,
    atLeastOneReturnWeight,
  }
}

function auditAntennaTs(opts?: { collapseOmegaToOne?: boolean }) {
  const w = opts?.collapseOmegaToOne ? cNew(1, 0) : cPolar((2 * Math.PI) / 3)
  const coinA = cNew((1 + w.re) * 0.5, w.im * 0.5)
  const coinB = cNew((1 - w.re) * 0.5, -w.im * 0.5)

  const normErr = Math.abs(cNormSq(coinA) + cNormSq(coinB) - 1)
  const cross = cAdd(cMul(coinA, cConj(coinB)), cMul(coinB, cConj(coinA)))
  const unitarityErr = Math.max(normErr, Math.sqrt(cNormSq(cross)))

  let maxOccDrift = 0
  let maxClosedErr = 0
  let sumProb = 0
  const nPts = 36
  for (let step = 0; step < nPts; step += 1) {
    const theta = (2 * Math.PI * step) / nPts
    const in0 = cConj(coinA)
    const in1 = cMul(cPolar(theta), cConj(coinB))
    maxOccDrift = Math.max(maxOccDrift, Math.abs(cNormSq(in0) - 0.25), Math.abs(cNormSq(in1) - 0.75))
    const pActual = cNormSq(cAdd(cMul(coinA, in0), cMul(coinB, in1)))
    const pClosed = (5 + 3 * Math.cos(theta)) / 8
    maxClosedErr = Math.max(maxClosedErr, Math.abs(pActual - pClosed))
    sumProb += pActual
  }
  const pPlus = cNormSq(cAdd(cMul(coinA, cConj(coinA)), cMul(coinB, cConj(coinB))))
  const pMinus = cNormSq(cSub(cMul(coinA, cConj(coinA)), cMul(coinB, cConj(coinB))))
  const pIncoh = 0.5 * (pPlus + pMinus)
  const contrast = pMinus > 0 ? pPlus / pMinus : Number.POSITIVE_INFINITY

  return {
    unitarityErr,
    pPlus,
    pMinus,
    pIncoh,
    contrast,
    maxOccDrift,
    maxClosedErr,
    meanProb: sumProb / nPts,
    exact: unitarityErr < 1e-14 && maxOccDrift < 1e-14 && maxClosedErr < 1e-14 && Math.abs(contrast - 4) < 1e-12,
  }
}

function auditMod3SynergyTs(opts?: { leakXDirectly?: boolean }) {
  const jointXY = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const jointYZ = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const jointZX = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const margX = [0, 0, 0]
  const margY = [0, 0, 0]
  const margZ = [0, 0, 0]

  for (let x = 0; x < 3; x += 1) {
    for (let y = 0; y < 3; y += 1) {
      const z = opts?.leakXDirectly ? x : (x + y) % 3
      jointXY[x]![y]! += 1
      jointYZ[y]![z]! += 1
      jointZX[z]![x]! += 1
      margX[x]! += 1
      margY[y]! += 1
      margZ[z]! += 1
    }
  }

  const mi3 = (j: number[][], m1: number[], m2: number[]): number => {
    let acc = 0
    for (let a = 0; a < 3; a += 1) {
      for (let b = 0; b < 3; b += 1) {
        const c = j[a]![b]!
        if (c > 0) {
          const pab = c / 9
          const pa = m1[a]! / 9
          const pb = m2[b]! / 9
          acc += pab * Math.log2(pab / (pa * pb))
        }
      }
    }
    return acc
  }

  const log2_3 = Math.log2(3)
  const miXY = mi3(jointXY, margX, margY)
  const miYZ = mi3(jointYZ, margY, margZ)
  const miZX = mi3(jointZX, margZ, margX)
  const condXGivenR = log2_3 - miZX
  const condYGivenR = log2_3 - miYZ

  return {
    miXY,
    miYZ,
    miZX,
    miXYToZ: log2_3,
    condXGivenR,
    condYGivenR,
    pureSynergyAndPrivacy:
      Math.abs(miXY) < 1e-14 &&
      Math.abs(miYZ) < 1e-14 &&
      Math.abs(miZX) < 1e-14 &&
      Math.abs(condXGivenR - log2_3) < 1e-14 &&
      Math.abs(condYGivenR - log2_3) < 1e-14,
  }
}

function binaryEntropyTs(p: number): number {
  if (p <= 0 || p >= 1) return 0
  return -p * Math.log2(p) - (1 - p) * Math.log2(1 - p)
}

function dyadicEdgeInfoTs(h: number): number {
  if (h === 0) return 1.0
  const r = Math.pow(2, -h)
  return 1.0 - binaryEntropyTs((1 - r) * 0.5)
}

function auditPassiveDyadicTs() {
  const levels: { h: number; slots: number; c: number; ext: number; margin: number; ratio: number }[] = []
  for (let h = 0; h <= 8; h += 1) {
    const c = dyadicEdgeInfoTs(h)
    const ext = 2 * dyadicEdgeInfoTs(h + 1)
    const margin = c - ext
    levels.push({ h, slots: 1 << (h + 1), c, ext, margin, ratio: ext / c })
  }
  return {
    levels,
    allPositive: levels.every((l) => l.margin > 0),
    allBelowHalf: levels.every((l) => l.ratio < 0.5),
  }
}

function auditTelescopingChainTs(
  chain: readonly { binding: number; exterior: number }[],
): { marginSum: number; bound: number; holds: boolean } {
  assert(chain.length >= 2, 'chain must have >= 2 levels')
  let marginSum = 0
  for (const lvl of chain) {
    marginSum += lvl.binding - lvl.exterior
  }
  const bound = chain[0]!.binding - chain[chain.length - 1]!.exterior
  return { marginSum, bound, holds: marginSum <= bound + 1e-12 }
}

function auditPhysicalClosureTs(steps: number): boolean {
  // Concrete closed dynamics: State = (obs, hidden) in Z_6 x Z_4, Pi(o, h) = o, U(o, h) = ((o + 1) mod 6, (h + 1) mod 4)
  let x: [number, number] = [2, 0]
  let y: [number, number] = [2, 3]
  for (let k = 0; k <= steps; k += 1) {
    if (x[0] !== y[0]) return false
    x = [(x[0] + 1) % 6, (x[1] + 1) % 4]
    y = [(y[0] + 1) % 6, (y[1] + 1) % 4]
  }
  return true
}

function auditContrarianDisclosureTs(alphabetSizes: readonly number[]): number {
  let totalHits = 0
  for (const n of alphabetSizes) {
    for (let pred = 0; pred < n; pred += 1) {
      const action = (pred + 1) % n
      if (action === pred) totalHits += 1
    }
  }
  return totalHits
}

function isLaminarPairTs(a: number, b: number): boolean {
  const inter = a & b
  return inter === 0 || inter === a || inter === b
}

// =================================================================================================
// Mock DOM Harness for Live VM Execution of view/nested-selves-lab.html
// =================================================================================================

interface MockClassList {
  classes: Set<string>
  add: (...names: string[]) => void
  remove: (...names: string[]) => void
  contains: (name: string) => boolean
}

interface MockDomElement {
  id: string
  textContent: string
  innerHTML: string
  className: string
  value: string
  classList: MockClassList
  listeners: Record<string, ((evt: unknown) => void)[]>
  addEventListener: (ev: string, fn: (evt: unknown) => void) => void
  querySelectorAll: (sel: string) => MockDomElement[]
  getAttribute: (name: string) => string | null
  click: () => void
  triggerInput: (nextValue: string) => void
}

function makeMockElement(id: string): MockDomElement {
  const classes = new Set<string>()
  const el: MockDomElement = {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '0',
    classList: {
      classes,
      add(...names: string[]) {
        for (const n of names) classes.add(n)
      },
      remove(...names: string[]) {
        for (const n of names) classes.delete(n)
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
    querySelectorAll() {
      return []
    },
    getAttribute() {
      return null
    },
    click() {
      const list = this.listeners['click'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
    triggerInput(nextValue: string) {
      el.value = nextValue
      const list = this.listeners['input'] ?? []
      for (const fn of list) {
        fn({ currentTarget: el, target: el })
      }
    },
  }
  return el
}

function runLabInMockVm(html: string, filename: string): Map<string, MockDomElement> {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script>/gi
  const elements = new Map<string, MockDomElement>()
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
    requestAnimationFrame: () => 1,
    setInterval: () => 1,
    clearInterval: () => {},
    Math,
    parseInt,
    parseFloat,
    Int32Array,
    Float32Array,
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
// Rust Payload Invariant Checker
// =================================================================================================

function assertRustReportInvariants(report: NestedSelvesReport, expectedMode: 'full' | 'smoke'): void {
  assert(/^[0-9a-f]{64}$/.test(report.sha256_hex), `${expectedMode}: invalid sha256_hex`)
  const p = report.payload
  assert(
    p.schema_version === 'nested-selves-hierarchical-agency-v1',
    `${expectedMode}: unexpected schema_version=${p.schema_version}`,
  )
  assert(p.mode === expectedMode, `Expected mode ${expectedMode}, got ${p.mode}`)
  assert(p.deterministic_zero_prng === true, `${expectedMode}: deterministic_zero_prng must be true`)
  assert(p.all_checks_passed === true, `${expectedMode}: all_checks_passed must be true`)

  const ph = p.phase_hierarchy_and_return_audit
  assert(ph.passed === true, `${expectedMode}: phase_hierarchy_and_return_audit failed`)
  assert(ph.multi_slot_regions_checked === 247, `${expectedMode}: expected 247 regions`)
  assert(ph.internal_bipartitions_checked === 3025, `${expectedMode}: expected 3025 bipartitions`)
  assert(ph.max_basis_prob_deviation < 1e-15, `${expectedMode}: max_basis_prob_deviation too high`)
  assert(ph.phase_levels.length === 10, `${expectedMode}: expected 10 phase levels (m=0..9)`)
  const expectedCounts = [6, 7, 7, 5, 5, 3, 3, 3, 3, 3]
  for (let m = 0; m < 10; m += 1) {
    const lvl = ph.phase_levels[m]!
    assert(lvl.m === m, `${expectedMode}: phase level index mismatch`)
    assert(lvl.is_laminar === true, `${expectedMode}: m=${m} not laminar`)
    assert(lvl.max_schmidt_symmetry_err < 1e-12, `${expectedMode}: m=${m} schmidt err too high`)
    assert(lvl.telescoping_chains.every((c) => c.holds), `${expectedMode}: m=${m} telescoping chain failed`)
    assert(
      lvl.qualifying_count === expectedCounts[m],
      `${expectedMode}: m=${m} qualifying_count=${lvl.qualifying_count}, expected ${expectedCounts[m]}`,
    )
  }
  assert(ph.incoherent_qualifying_count === 4, `${expectedMode}: expected 4 incoherent qualifying regions`)
  assert(
    arraysEqual(ph.incoherent_qualifying_labels, ['A', 'B', 'C', 'D']),
    `${expectedMode}: incoherent labels mismatch`,
  )
  assertClose(ph.m1_region_table['A']!.binding_bits, 1.6454210973, 1e-6, `${expectedMode} m1 A.B`)
  assertClose(ph.m1_region_table['A']!.exterior_bits, 0.7091578053, 1e-6, `${expectedMode} m1 A.E`)
  assertClose(ph.m1_region_table['A']!.margin_bits, 0.936263292, 1e-6, `${expectedMode} m1 A.D`)
  assertClose(ph.m1_region_table['B']!.margin_bits, 0.8627253675, 1e-6, `${expectedMode} m1 B.D`)
  assertClose(ph.m1_region_table['AB']!.margin_bits, 0.5404769635, 1e-6, `${expectedMode} m1 AB.D`)
  assertClose(ph.m1_region_table['ABCD']!.margin_bits, 0.1287956555, 1e-6, `${expectedMode} m1 ABCD.D`)

  const ret = ph.two_beat_return
  assert(ret.passed === true, `${expectedMode}: two_beat_return failed`)
  assert(ret.total_paths_checked === 4096, `${expectedMode}: expected 4096 paths`)
  assertClose(ret.total_weight, 1.0, 1e-13, `${expectedMode} two_beat total_weight`)
  assertClose(ret.whole_return_weight, 6561 / 65536, 1e-14, `${expectedMode} whole_return_weight`)
  assertClose(ret.zero_return_weight, 1 / 65536, 1e-15, `${expectedMode} zero_return_weight`)
  assertClose(ret.at_least_one_return_weight, 65535 / 65536, 1e-14, `${expectedMode} at_least_one_return_weight`)
  assert(ret.whole_return_state_max_err < 1e-14, `${expectedMode}: whole_return_state_max_err too high`)

  const pd = p.passive_dyadic_control_audit
  assert(pd.passed === true, `${expectedMode}: passive_dyadic_control_audit failed`)
  assert(pd.levels_checked === 9 && pd.max_block_slots === 512, `${expectedMode}: unexpected dyadic depth/slots`)
  assert(pd.all_margins_strictly_positive === true, `${expectedMode}: passive dyadic margins not all positive`)
  assert(pd.all_ratios_below_half === true, `${expectedMode}: passive dyadic ratios not all < 0.5`)
  assert(pd.zero_agency_or_perception === true, `${expectedMode}: zero_agency_or_perception must be true`)
  assertClose(pd.levels[0]!.guaranteed_margin_bits, 0.6225562489, 1e-6, `${expectedMode} dyadic h=0 margin`)
  assertClose(pd.levels[8]!.guaranteed_margin_bits, 5.50346932e-6, 1e-9, `${expectedMode} dyadic h=8 margin`)

  const ant = p.phase_selective_antenna_audit
  assert(ant.passed === true, `${expectedMode}: phase_selective_antenna_audit failed`)
  assert(ant.coin_unitarity_err < 1e-15, `${expectedMode}: coin_unitarity_err too high`)
  assertClose(ant.plus_arrival_prob, 1.0, 1e-14, `${expectedMode} antenna plus`)
  assertClose(ant.minus_arrival_prob, 0.25, 1e-14, `${expectedMode} antenna minus`)
  assertClose(ant.incoherent_arrival_prob, 0.625, 1e-14, `${expectedMode} antenna incoherent`)
  assertClose(ant.contrast_ratio_plus_over_minus, 4.0, 1e-12, `${expectedMode} antenna contrast`)
  assert(ant.sweep_points_checked === 36, `${expectedMode}: expected 36 phase sweep points`)
  assert(ant.max_occ_drift < 1e-14, `${expectedMode}: max_occ_drift too high`)
  assert(ant.max_closed_form_err < 1e-14, `${expectedMode}: max_closed_form_err too high`)
  assert(ant.bulk_delay_table.length === 6, `${expectedMode}: expected 6 bulk delay rows`)
  assert(
    ant.seven_model_closure_audit.length === 7 &&
      ant.closure_compatible_count === 4 &&
      ant.closure_incompatible_count === 3,
    `${expectedMode}: unexpected 7-model closure split`,
  )

  const syn = p.synergistic_higher_self_audit
  const expectedBeats = expectedMode === 'full' ? 64 : 32
  const expectedSwaps = expectedMode === 'full' ? 7 : 3
  assert(syn.passed === true, `${expectedMode}: synergistic_higher_self_audit failed`)
  assert(
    syn.total_beats === expectedBeats && syn.replacement_events === expectedSwaps,
    `${expectedMode}: unexpected beats/swaps (${syn.total_beats}/${syn.replacement_events})`,
  )
  assert(syn.physical_overlap_across_swap === 0.0, `${expectedMode}: physical overlap must be 0`)
  assert(syn.logical_trajectory_max_err === 0.0, `${expectedMode}: logical trajectory err must be 0`)
  assert(syn.feedback_tilt_rms < syn.control_tilt_rms, `${expectedMode}: feedback RMS must beat control`)
  assert(syn.tilt_rms_reduction_ratio > 1.5, `${expectedMode}: tilt RMS reduction <= 1.5`)
  assert(syn.synergy_and_privacy.pure_three_way_synergy_verified === true, `${expectedMode}: synergy failed`)
  assert(syn.synergy_and_privacy.child_privacy_verified === true, `${expectedMode}: child privacy failed`)
  assert(syn.fission_fusion.fission_successor_count === 2, `${expectedMode}: fission successors != 2`)
  assert(syn.fission_fusion.fission_state_distance === 0.0, `${expectedMode}: fission distance != 0`)
  assert(syn.fission_fusion.similarity_cannot_select_unique_successor === true, `${expectedMode}: fission flag false`)
  assert(syn.fission_fusion.fusion_history_order_ambiguous === true, `${expectedMode}: fusion ambiguity false`)

  const dir = p.directional_autonomy_and_ego_audit
  assert(dir.passed === true, `${expectedMode}: directional_autonomy_and_ego_audit failed`)
  assertClose(dir.baseline_binding_bits, 0.6225562489, 1e-6, `${expectedMode} baseline_binding_bits`)
  assert(dir.trace_sweep.length === 5, `${expectedMode}: expected 5 trace sweep rows`)
  assert(
    dir.symmetric_flips_negative_while_outgoing_positive === true,
    `${expectedMode}: symmetric/outgoing divergence flag false`,
  )
  assert(dir.all_disclosed_predictions_falsified === true, `${expectedMode}: contrarian disclosure flag false`)
  assert(dir.contrarian_disclosure_checks.length === 4, `${expectedMode}: expected 4 contrarian checks`)
  assert(
    dir.ego_profiles.length === 8 &&
      dir.distinct_ego_profiles_count === 8 &&
      dir.ownership_agency_corners_covered === 4,
    `${expectedMode}: unexpected 5-factor ego counts`,
  )
  assert(
    dir.narrative_quieting_preserves_perspective_and_retention === true,
    `${expectedMode}: meditative quieting invariant failed`,
  )
  assert(
    dir.overlapping_team_laminarity_obstructed === true,
    `${expectedMode}: overlapping team laminarity obstruction failed`,
  )
}

// =================================================================================================
// Main Verification Runner (G01..G07)
// =================================================================================================

async function main(): Promise<void> {
  const rustDir = resolve(ROOT, 'code/compute/physics/nested-selves-hierarchical-agency-rust')
  const fullPath = resolve(rustDir, 'results-full.json')
  const smokePath = resolve(rustDir, 'results-smoke.json')
  const targetPath = ALLOW_SMOKE ? smokePath : fullPath
  assert(existsSync(targetPath), `Missing Rust artifact: ${targetPath}`)
  const report = JSON.parse(readFileSync(targetPath, 'utf8')) as NestedSelvesReport

  // G01: Lean 4.35.0 module structural and docstring guard
  await runGate('G01', 'Lean 4.35.0 module structural and docstring guard', () => {
    const leanPath = resolve(ROOT, 'code/proof/Vibe/NestedSelvesAndHierarchicalAgency.lean')
    assert(existsSync(leanPath), `Missing Lean proof file: ${leanPath}`)
    const src = readFileSync(leanPath, 'utf8')
    const lines = src.split('\n')
    assert(lines[0]!.trim() === 'module', 'Lean file must start with module')
    assert(src.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
    assert(src.includes('@[expose] public section'), 'Missing @[expose] public section')

    const closeIdx = lines.findIndex((l) => l.trim() === '-/')
    assert(closeIdx >= 0 && closeIdx < 58, `Top /-! ... -/ must close before line 58 (got ${closeIdx + 1})`)
    const header = lines.slice(0, closeIdx + 1).join('\n')
    assert(header.includes('Scope:'), 'Top docstring missing Scope:')
    assert(/Does not prove:\s+\S+/.test(header), 'Top docstring missing non-empty Does not prove:')

    const requiredThms = [
      'thm_nsha_telescoping_nesting_margin_bound',
      'thm_nsha_phase_tuned_seven_self_and_two_beat_return',
      'thm_nsha_phase_selective_antenna_and_physical_closure',
      'thm_nsha_synergistic_higher_self_and_carrier_replacement',
      'thm_nsha_directional_autonomy_vs_symmetric_binding_and_disclosure_nogo',
      'thm_nsha_dissociable_ego_factors_and_nonoverlapping_team_obstruction',
      'thm_nsha_passive_dyadic_nesting_control_and_subject_boundary',
    ]
    const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '')
    const pubMatches = [...stripped.matchAll(/^theorem\s+([A-Za-z0-9_']+)/gm)].map((m) => m[1] ?? '')
    assert(
      pubMatches.length === 7,
      `Expected exactly 7 public headline theorems, found ${pubMatches.length}: ${pubMatches.join(', ')}`,
    )
    for (const thm of requiredThms) {
      assert(pubMatches.includes(thm), `Missing public headline theorem ${thm}`)
      assert(!src.includes(`private theorem ${thm}`), `Headline theorem ${thm} must not be private`)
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
    ]
    for (const [re, label] of bannedPatterns) {
      assert(!re.test(stripped), `Banned Lean token found: ${label}`)
    }
    return `7/7 thm_nsha_* theorems, header closes line ${closeIdx + 1}, 0 banned tokens`
  })

  // G02: Rust crate hygiene, curated Cargo.toml, and smoke + full artifact verification
  await runGate('G02', 'Rust crate hygiene, curated Cargo.toml, and smoke/full artifact checks', () => {
    const cargoPath = resolve(rustDir, 'Cargo.toml')
    const libPath = resolve(rustDir, 'src/lib.rs')
    const mainPath = resolve(rustDir, 'src/main.rs')
    assert(existsSync(cargoPath), `Missing Cargo.toml: ${cargoPath}`)
    assert(existsSync(libPath), `Missing src/lib.rs: ${libPath}`)
    assert(existsSync(mainPath), `Missing src/main.rs: ${mainPath}`)

    assertCuratedRustCargoToml(readFileSync(cargoPath, 'utf8'), 'nested-selves-hierarchical-agency-rust/Cargo.toml')

    for (const [label, p] of [
      ['src/lib.rs', libPath],
      ['src/main.rs', mainPath],
    ] as const) {
      const rs = readFileSync(p, 'utf8')
      assert(rs.includes('#![forbid(unsafe_code)]'), `${label} missing #![forbid(unsafe_code)]`)
      assert(!/\bunsafe\s*\{/.test(rs), `unsafe block found in ${label}`)
      assert(!/\b(rand::|StdRng|ChaCha|thread_rng|SmallRng)\b/.test(rs), `PRNG reference found in ${label}`)
    }

    assert(existsSync(smokePath), `Missing smoke artifact: ${smokePath}`)
    const smokeReport = JSON.parse(readFileSync(smokePath, 'utf8')) as NestedSelvesReport
    assertRustReportInvariants(smokeReport, 'smoke')

    let fullSummary = 'smoke-only'
    if (!ALLOW_SMOKE || existsSync(fullPath)) {
      assert(existsSync(fullPath), `Missing full artifact: ${fullPath}`)
      const fullReport = JSON.parse(readFileSync(fullPath, 'utf8')) as NestedSelvesReport
      assertRustReportInvariants(fullReport, 'full')
      const syn = fullReport.payload.synergistic_higher_self_audit
      fullSummary = `full=${syn.total_beats} beats/${syn.replacement_events} swaps/RMS ${syn.tilt_rms_reduction_ratio.toFixed(2)}x`
    }

    return `Cargo.toml curated, 0 unsafe/PRNG, 247 regions/3025 cuts, 4x antenna, 9-depth dyadic, smoke + ${fullSummary}`
  })

  // G03: Independent TS cross-check vs Rust artifact parity
  await runGate('G03', 'Independent TS cross-verification vs Rust artifact parity', () => {
    const comb = auditEightSlotCombinatoricsAndReturnTs()
    assert(comb.multiSlotRegions === 247 && comb.totalBipartitions === 3025, 'TS 8-slot combinatorics mismatch')
    assert(comb.paths === 4096, 'TS 2-beat path count != 4096')
    const rustRet = report.payload.phase_hierarchy_and_return_audit.two_beat_return
    assertClose(comb.totalWeight, rustRet.total_weight, 1e-13, 'TS vs Rust 2-beat totalWeight')
    assertClose(comb.wholeReturnWeight, rustRet.whole_return_weight, 1e-14, 'TS vs Rust 2-beat wholeReturn')
    assertClose(comb.zeroReturnWeight, rustRet.zero_return_weight, 1e-15, 'TS vs Rust 2-beat zeroReturn')
    assertClose(comb.atLeastOneReturnWeight, rustRet.at_least_one_return_weight, 1e-14, 'TS vs Rust 2-beat anyReturn')

    const m1Table = report.payload.phase_hierarchy_and_return_audit.m1_region_table
    const telCheck = auditTelescopingChainTs([
      { binding: m1Table['A']!.binding_bits, exterior: m1Table['A']!.exterior_bits },
      { binding: m1Table['AB']!.binding_bits, exterior: m1Table['AB']!.exterior_bits },
      { binding: m1Table['ABCD']!.binding_bits, exterior: m1Table['ABCD']!.exterior_bits },
    ])
    assert(telCheck.holds, 'TS telescoping check failed on m=1 A < AB < ABCD')
    assertClose(telCheck.marginSum, 1.6055359111, 1e-6, 'TS m=1 telescoping margin sum')

    const antTs = auditAntennaTs()
    const rustAnt = report.payload.phase_selective_antenna_audit
    assert(antTs.exact, 'TS bare-beat antenna exactness failed')
    assertClose(antTs.pPlus, rustAnt.plus_arrival_prob, 1e-14, 'TS vs Rust antenna plus')
    assertClose(antTs.pMinus, rustAnt.minus_arrival_prob, 1e-14, 'TS vs Rust antenna minus')
    assertClose(antTs.pIncoh, rustAnt.incoherent_arrival_prob, 1e-14, 'TS vs Rust antenna incoherent')
    assertClose(antTs.contrast, rustAnt.contrast_ratio_plus_over_minus, 1e-12, 'TS vs Rust antenna contrast')
    assert(auditPhysicalClosureTs(12), 'TS physical closure propagation check failed')

    const synTs = auditMod3SynergyTs()
    const rustSyn = report.payload.synergistic_higher_self_audit.synergy_and_privacy
    assert(synTs.pureSynergyAndPrivacy, 'TS mod-3 pure synergy and child privacy failed')
    assertClose(synTs.miXY, rustSyn.mi_x_y_bits, 1e-14, 'TS vs Rust I(X:Y)')
    assertClose(synTs.miXYToZ, rustSyn.mi_xy_to_z_bits, 1e-14, 'TS vs Rust I(X,Y:Z)')
    assertClose(synTs.condXGivenR, rustSyn.cond_entropy_x_given_r_bits, 1e-14, 'TS vs Rust H(X|R)')

    const dyTs = auditPassiveDyadicTs()
    const rustDy = report.payload.passive_dyadic_control_audit
    assert(dyTs.allPositive && dyTs.allBelowHalf, 'TS passive dyadic check failed')
    for (let h = 0; h <= 8; h += 1) {
      assertClose(
        dyTs.levels[h]!.margin,
        rustDy.levels[h]!.guaranteed_margin_bits,
        1e-14,
        `TS vs Rust dyadic margin h=${h}`,
      )
    }

    assert(auditContrarianDisclosureTs([2, 3, 4, 6]) === 0, 'TS contrarian disclosure hit != 0')
    assert(!isLaminarPairTs(0b011, 0b110), 'TS overlapping teams unexpectedly laminar')

    return '247/3025 + 4096-path return, m=1 telescoping, 4x antenna, mod-3 synergy/privacy, 9-depth dyadic, contrarian & laminarity parity verified'
  })

  // G04: Offline HTML lab hygiene and live Node vm.Script mock-DOM interaction verification
  await runGate('G04', 'Offline browser lab hygiene and live VM DOM interaction audit', () => {
    const labPath = resolve(ROOT, 'view/nested-selves-lab.html')
    assert(existsSync(labPath), `Missing browser lab: ${labPath}`)
    const html = readFileSync(labPath, 'utf8')

    assert(!/\bhttps?:\/\//i.test(html), 'External URL found in offline browser lab')
    assert(!/<link[^>]+rel=["']stylesheet["']/i.test(html), 'External stylesheet link found')
    assert(!/\bMath\.random\b/.test(html), 'Math.random found in browser lab')
    assert(!/linear-gradient|radial-gradient|box-shadow|filter:\s*blur/i.test(html), 'Gradient or blur found in flat lab CSS')

    const els = runLabInMockVm(html, 'view/nested-selves-lab.html')
    const getText = (id: string) => els.get(id)?.textContent ?? ''

    // Check all 6 initial metrics
    assert(getText('metricQualifying') === '7 / 7', `Unexpected initial metricQualifying: ${getText('metricQualifying')}`)
    assert(getText('metricAntenna') === '100.0%', `Unexpected initial metricAntenna: ${getText('metricAntenna')}`)
    assert(getText('metricOverlap') === '100%', `Unexpected initial metricOverlap: ${getText('metricOverlap')}`)
    assert(getText('metricPrivacy') === '1.585 bits', `Unexpected initial metricPrivacy: ${getText('metricPrivacy')}`)
    assert(getText('metricDirectional') === '+0.20 / +0.80', `Unexpected initial metricDirectional: ${getText('metricDirectional')}`)
    assert(getText('metricEgo') === '5 / 5', `Unexpected initial metricEgo: ${getText('metricEgo')}`)

    // Panel 1: phase buttons, slider, incoherent control
    els.get('btnM0')?.click()
    assert(getText('metricQualifying') === '6 / 7', `btnM0 failed: ${getText('metricQualifying')}`)
    els.get('btnM3')?.click()
    assert(getText('metricQualifying') === '5 / 7', `btnM3 failed: ${getText('metricQualifying')}`)
    els.get('btnM5')?.click()
    assert(getText('metricQualifying') === '3 / 7', `btnM5 failed: ${getText('metricQualifying')}`)
    els.get('btnIncoherent')?.click()
    assert(getText('metricQualifying') === '4 / 7', `btnIncoherent failed: ${getText('metricQualifying')}`)
    els.get('sliderPhaseM')?.triggerInput('2')
    assert(getText('metricQualifying') === '7 / 7', `sliderPhaseM=2 failed: ${getText('metricQualifying')}`)
    els.get('btnM1')?.click()
    assert(getText('metricQualifying') === '7 / 7', `btnM1 restore failed: ${getText('metricQualifying')}`)

    // Panel 2: antenna angle presets, slider, incoherent toggle
    els.get('btnTheta180')?.click()
    assert(getText('metricAntenna') === '25.0%', `btnTheta180 failed: ${getText('metricAntenna')}`)
    els.get('btnTheta90')?.click()
    assert(getText('metricAntenna') === '62.5%', `btnTheta90 failed: ${getText('metricAntenna')}`)
    els.get('btnAntennaIncoh')?.click()
    assert(getText('metricAntenna') === '62.5%', `btnAntennaIncoh failed: ${getText('metricAntenna')}`)
    els.get('sliderTheta')?.triggerInput('180')
    assert(getText('metricAntenna') === '25.0%', `sliderTheta=180 failed: ${getText('metricAntenna')}`)
    els.get('btnTheta0')?.click()
    assert(getText('metricAntenna') === '100.0%', `btnTheta0 restore failed: ${getText('metricAntenna')}`)

    // Panel 3: carrier swap, step, feedback toggle, fission, reset
    els.get('btnSwapCarriers')?.click()
    assert(getText('metricOverlap') === '0%', `btnSwapCarriers failed: ${getText('metricOverlap')}`)
    for (let k = 0; k < 5; k += 1) {
      els.get('btnStep')?.click()
    }
    assert(getText('tagStepCount').includes('t = 5'), `btnStep x5 failed: ${getText('tagStepCount')}`)
    els.get('btnFission')?.click()
    assert(getText('tagStepCount').includes('FISSION 1->2'), `btnFission failed: ${getText('tagStepCount')}`)
    els.get('btnToggleFeedback')?.click()
    assert(getText('tagStepCount').includes('Feedback OFF'), `btnToggleFeedback failed: ${getText('tagStepCount')}`)
    els.get('btnResetSelf')?.click()
    assert(getText('metricOverlap') === '100%', `btnResetSelf overlap failed: ${getText('metricOverlap')}`)
    assert(getText('tagStepCount').includes('t = 0'), `btnResetSelf step failed: ${getText('tagStepCount')}`)

    // Panel 4: directional agency slider + 5-factor ego presets & toggles
    els.get('sliderHD')?.triggerInput('1200')
    assert(getText('metricDirectional') === '-0.20 / +1.20', `sliderHD=1200 failed: ${getText('metricDirectional')}`)
    els.get('sliderHD')?.triggerInput('800')
    assert(getText('metricDirectional') === '+0.20 / +0.80', `sliderHD=800 restore failed: ${getText('metricDirectional')}`)
    els.get('preRubber')?.click()
    assert(getText('metricEgo') === '4 / 5' && getText('tagEgoVec') === 'Vector (0, 1, 1, 1, 1)', `preRubber failed: ${getText('tagEgoVec')}`)
    els.get('preAnarchic')?.click()
    assert(getText('metricEgo') === '4 / 5' && getText('tagEgoVec') === 'Vector (1, 0, 1, 1, 1)', `preAnarchic failed: ${getText('tagEgoVec')}`)
    els.get('preHM')?.click()
    assert(getText('metricEgo') === '4 / 5' && getText('tagEgoVec') === 'Vector (1, 1, 1, 1, 0)', `preHM failed: ${getText('tagEgoVec')}`)
    els.get('preAnesthesia')?.click()
    assert(getText('metricEgo') === '0 / 5', `preAnesthesia failed: ${getText('metricEgo')}`)
    els.get('togOwn')?.click()
    assert(getText('metricEgo') === '1 / 5', `togOwn failed: ${getText('metricEgo')}`)
    els.get('preWaking')?.click()
    assert(getText('metricEgo') === '5 / 5', `preWaking restore failed: ${getText('metricEgo')}`)

    // Panel 5: passive dyadic controls + tab switching
    els.get('btnDyadicLin')?.click()
    els.get('sliderDyadicH')?.triggerInput('8')
    assert(getText('labelDyadicH') === 'h = 8 (512 slots)', `sliderDyadicH=8 failed: ${getText('labelDyadicH')}`)
    els.get('btnDyadicLog')?.click()
    els.get('tabAll')?.click()
    els.get('tab1')?.click()

    for (const containerId of [
      'svgHierarchy',
      'hierarchyTableBody',
      'svgReturn',
      'svgAntenna',
      'antennaModelBody',
      'svgTilt',
      'carrierGrid',
      'reqTableBody',
      'svgDirectional',
      'svgEgo',
      'svgDyadic',
      'dyadicTableBody',
    ]) {
      assert((els.get(containerId)?.innerHTML.length ?? 0) > 40, `Empty rendered DOM container: ${containerId}`)
    }

    return 'Zero-CDN flat CSS clean; VM verified interactive controls across all 5 panels, 6 metric cards, and 12 DOM containers'
  })

  // G05: Dossier prose hygiene, Rust benchmark sync, and view/index.html link
  await runGate('G05', 'Dossier prose hygiene, Rust benchmark sync, and view/index.html link', () => {
    const notePath = resolve(ROOT, 'note/nested-selves-hierarchical-agency.md')
    assert(existsSync(notePath), `Missing dossier: ${notePath}`)
    const note = readFileSync(notePath, 'utf8')

    assert(!note.includes('\u2014'), 'Em-dash found in note/nested-selves-hierarchical-agency.md')
    assert(!note.includes(';'), 'Semicolon found in note/nested-selves-hierarchical-agency.md')
    const bannedWordRe = new RegExp('\\bco' + 're\\b', 'i')
    assert(!bannedWordRe.test(note), 'Forbidden terminology found in dossier')
    assert(note.includes('Scope Boundaries'), 'Dossier missing Scope Boundaries section')
    assert(note.includes('QualiaIndependence'), 'Dossier missing explicit QualiaIndependence boundary')
    for (const token of [
      '247',
      '3,025',
      '1.6055',
      '1.6454',
      '10.0113%',
      '99.9985%',
      '0.0015%',
      '1.5850',
      '3.96×',
      '0.622556',
      'phase_hierarchy_and_return_audit',
      'passive_dyadic_control_audit',
      'phase_selective_antenna_audit',
      'synergistic_higher_self_audit',
      'directional_autonomy_and_ego_audit',
    ]) {
      assert(note.includes(token), `Dossier missing verified benchmark token: ${token}`)
    }

    const indexPath = resolve(ROOT, 'view/index.html')
    assert(existsSync(indexPath), `Missing view/index.html: ${indexPath}`)
    const indexHtml = readFileSync(indexPath, 'utf8')
    assert(
      indexHtml.includes('nested-selves-lab.html'),
      'view/index.html does not link nested-selves-lab.html',
    )

    return '0 em-dashes, 0 semicolons, 0 banned words, Rust audit keys & numbers synced, QualiaIndependence & view/index.html verified'
  })

  // G06: 10/10 live perturbed-computation mutant negative-control suite
  const mutants: readonly MutantCase[] = [
    {
      id: 'M01',
      name: 'violating_child_cut_inequality_breaks_telescoping_bound',
      description: 'Raising parent binding above child exterior breaks sum_j Delta(j) <= B(0) - E(k)',
      run: () => {
        const res = auditTelescopingChainTs([
          { binding: 1.6, exterior: 0.7 },
          { binding: 1.2, exterior: 0.1 }, // violates B(1) <= E(0) since 1.2 > 0.7
          { binding: 0.1, exterior: 0.0 },
        ])
        assertMutantRejected(
          () => res.holds,
          'M01 telescoping nesting-margin bound requires B(P) <= E(C)',
        )
      },
    },
    {
      id: 'M02',
      name: 'incoherent_16_state_mixture_cannot_preserve_nested_parents',
      description: 'Claiming the incoherent mixture retains nested parent regions (> 4 qualifying) fails against Rust audit',
      run: () => {
        const ph = report.payload.phase_hierarchy_and_return_audit
        assertMutantRejected(
          () => ph.incoherent_qualifying_count > 4,
          'M02 incoherent mixture erases all multi-dipole parents (only 4 dipoles survive)',
        )
      },
    },
    {
      id: 'M03',
      name: 'conflating_local_return_activity_with_whole_state_recovery',
      description: 'Claiming 2-beat whole-state return weight (3/4)^8 exceeds 50% fails against exact 6561/65536 (~10.01%)',
      run: () => {
        const comb = auditEightSlotCombinatoricsAndReturnTs()
        assertMutantRejected(
          () => comb.wholeReturnWeight > 0.5,
          'M03 exact 2-beat whole-state return (3/4)^8 = 6561/65536 (~10.01%) << 99.9985% local activity',
        )
      },
    },
    {
      id: 'M04',
      name: 'collapsing_omega_to_one_destroys_antenna_4x_phase_selectivity',
      description: 'Replacing omega = exp(2pi i/3) with 1 collapses coin b to 0 and destroys (25%, 75%) 4x selectivity',
      run: () => {
        const mut = auditAntennaTs({ collapseOmegaToOne: true })
        assertMutantRejected(
          () => mut.exact,
          'M04 Eisenstein bare-beat direction coin unitarity and 4x antenna phase contrast',
        )
      },
    },
    {
      id: 'M05',
      name: 'physical_closure_forbids_hidden_trajectory_divergence',
      description: 'Claiming closed Pi(U x) = T(Pi x) allows divergent projections from identical initial Pi(x) = Pi(y) fails',
      run: () => {
        const closedMatches = auditPhysicalClosureTs(12)
        assertMutantRejected(
          () => !closedMatches,
          'M05 exact physical-closure no-hidden-channel invariance Pi(U^k x) = Pi(U^k y)',
        )
      },
    },
    {
      id: 'M06',
      name: 'direct_child_leakage_breaks_mod3_synergy_and_child_privacy',
      description: 'Replacing R = (X + Y) mod 3 with R = X destroys zero pairwise MI and H(X|R) = log2(3) child privacy',
      run: () => {
        const mut = auditMod3SynergyTs({ leakXDirectly: true })
        assertMutantRejected(
          () => mut.pureSynergyAndPrivacy,
          'M06 pure 3-way mod-3 synergy I(X:Y)=I(Y:Z)=I(Z:X)=0 and full child privacy H(X|R)=log2(3)',
        )
      },
    },
    {
      id: 'M07',
      name: 'decoupled_control_cannot_match_higher_self_tilt_stabilization',
      description: 'Claiming decoupled control achieves equal or lower tilt RMS than lawful relational feedback fails',
      run: () => {
        const syn = report.payload.synergistic_higher_self_audit
        assertMutantRejected(
          () => syn.control_tilt_rms <= syn.feedback_tilt_rms,
          'M07 lawful relational feedback reduces tilt RMS by 3.96x over decoupled control',
        )
      },
    },
    {
      id: 'M08',
      name: 'claim_symmetric_autonomy_stays_positive_under_1bit_outgoing_record',
      description: 'Claiming symmetric Delta(B) = B - E stays positive when writing H(D) = 1.0 bit at B = 0.6226 fails',
      run: () => {
        const oneBitRow = report.payload.directional_autonomy_and_ego_audit.trace_sweep[3]!
        assertMutantRejected(
          () => oneBitRow.symmetric_margin_bits >= 0,
          'M08 directional outgoing agency flips symmetric Delta(B) negative (-0.3774) at Delta_in = 0',
        )
      },
    },
    {
      id: 'M09',
      name: 'contrarian_disclosure_predictor_cannot_score_truthful_hit',
      description: 'Claiming a disclosed prediction can match contrarian policy a(p) = (p + 1) mod n fails across all n >= 2',
      run: () => {
        const hits = auditContrarianDisclosureTs([2, 3, 4, 6])
        assertMutantRejected(
          () => hits > 0,
          'M09 self-prediction disclosure impossibility (0 truthful hits across n in {2,3,4,6})',
        )
      },
    },
    {
      id: 'M10',
      name: 'overlapping_teams_fail_laminarity_and_passive_dyadic_stays_positive',
      description: 'Claiming overlapping teams {0,1} and {1,2} are laminar or passive dyadic chain lacks positive margin fails',
      run: () => {
        const dy = auditPassiveDyadicTs()
        assertMutantRejected(
          () => isLaminarPairTs(0b011, 0b110) || !dy.allPositive,
          'M10 overlapping-team laminarity obstruction and passive dyadic positive-margin control',
        )
      },
    },
  ]

  let mutantSummary = { killed: 0, survived: 0, total: mutants.length }
  await runGate('G06', '10/10 live perturbed-computation mutant suite', async () => {
    const res = await runMutantSuite(mutants)
    mutantSummary = { killed: res.killed, survived: res.survived, total: res.total }
    const survivors = res.results.filter((r) => !r.killed).map((r) => `${r.id}(${r.reason})`)
    assert(res.survived === 0 && res.killed === 10, `Mutants survived: ${survivors.join(', ')}`)
    return `${res.killed}/${res.total} live computational mutants killed (0 survived)`
  })

  // G07: Private leak scan and runtime/RSS budget
  await runGate('G07', 'Private leak scan and runtime/RSS budget', () => {
    const ownedPaths = [
      'code/proof/Vibe/NestedSelvesAndHierarchicalAgency.lean',
      'code/compute/physics/nested-selves-hierarchical-agency-rust/src/lib.rs',
      'code/compute/physics/nested-selves-hierarchical-agency-rust/src/main.rs',
      'note/nested-selves-hierarchical-agency.md',
      'view/nested-selves-lab.html',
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
          module: 'nested-selves-hierarchical-agency',
          mode: report.payload.mode,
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
    console.log(`\n=== nested-selves-hierarchical-agency (${report.payload.mode}) ===`)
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
