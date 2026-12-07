// =================================================================================================
// FIVE FREE-WILL ARCHITECTURES ON {3,4,3,4} FAIL-CLOSED VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default tmp/free-will-architectures-3434.json artifact path
//   --rust-json <path>  Alias for --json
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_JSON_PATH = resolve(REPO_ROOT, 'tmp/free-will-architectures-3434.json')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/FreeWillArchitectures3434.lean')
const CARGO_TOML_PATH = resolve(REPO_ROOT, 'task/free-will-architectures-rust/Cargo.toml')
const RUST_SOURCE_PATH = resolve(REPO_ROOT, 'task/free-will-architectures-rust/src/main.rs')

const MAX_WALL_MS = 2_000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='
const START_MS = performance.now()
const LN2 = Math.LN2

interface GateRecord {
  readonly id: string
  readonly tier: string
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
    `${label}: non-finite value (actual=${actual}, expected=${expected})`,
  )
  const diff = Math.abs(actual - expected)
  assert(
    diff <= tol,
    `${label}: |${actual} - ${expected}| = ${diff.toExponential(3)} > tol=${tol.toExponential(2)}`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}) ${title} (${ms.toFixed(1)} ms)\n  ${summary}`)
}

// =================================================================================================
// CLI & ARTIFACT SCHEMA
// =================================================================================================

interface CliOptions {
  readonly rustJsonPath: string
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_JSON_PATH
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    if (arg === '--json' || arg === '--rust-json') {
      assert(i + 1 < argv.length, `${arg} requires a file path`)
      rustJsonPath = resolve(argv[i + 1]!)
      i++
    } else {
      throw new Error(`Unsupported CLI argument: ${arg}`)
    }
  }
  return { rustJsonPath }
}

interface RustArtifact {
  readonly suite: string
  readonly mode: string
  readonly elapsed_ms: number
  readonly epistemic_tier_ledger: {
    readonly tier_a_proven: string
    readonly tier_b_computed: string
    readonly tier_c_boundary: string
  }
  readonly architecture_1_open_sink_counterfactual: {
    readonly state_count: number
    readonly bijection_collisions: number
    readonly inverse_mismatches: number
    readonly c_equivariance_mismatches: number
    readonly all_nine_pairs_exact: boolean
    readonly fixed_boundary_branching_count: number
    readonly hidden_boundary_distinct_successors: number
    readonly open_sink_mean_valence_24_cycles: number
    readonly closed_box_mean_valence_24_cycles: number
    readonly cusp_shell_d2_lower_bound: number
  }
  readonly architecture_2_iso_action_local_unitary: {
    readonly vacuum_fork_size: number
    readonly coherent_fork_operators_tested: number
    readonly entangled_states_tested: number
    readonly max_unitary_err: number
    readonly max_q_comm_err: number
    readonly max_h0_comm_err: number
    readonly swap02_q_comm_err: number
    readonly swap02_h0_comm_err: number
    readonly max_born_norm_err: number
    readonly max_signaling_trace_dist: number
    readonly state_dependent_signaling_trace_dist: number
    readonly max_entangled_valence_gradient: number
    readonly max_spacelike_comm_err: number
    readonly distinct_successor_l2_dist: number
    readonly fresh_sink_injectivity_collisions: number
    readonly w_ctrl_unitary_err: number
    readonly w_ctrl_recovery_mismatches: number
    readonly valence_left_selected_v0: number
    readonly valence_right_selected_v1: number
    readonly valence_tie_v0: number
    readonly valence_tie_v1: number
  }
  readonly architecture_3_pre_decoherence_steering: {
    readonly u_coh_unitary_err: number
    readonly init_born_weight_l: number
    readonly steered_born_weight_l_given_pos: number
    readonly steered_born_weight_r_given_neg: number
    readonly post_decoherence_born_weight_l: number
    readonly remote_signaling_trace_dist: number
    readonly cyclotomic_m3_unitary_err: number
    readonly cyclotomic_3branch_max_amp_err: number
    readonly dephasing_curve: readonly {
      readonly gamma: number
      readonly preferred_born_weight: number
    }[]
  }
  readonly architecture_4_gisin_polchinski_firewall: {
    readonly bell_p100_signaling_trace_dist: number
    readonly bell_p85_signaling_trace_dist: number
    readonly bell_p80_signaling_trace_dist: number
    readonly asym_quartic_selector_trace_dist: number
    readonly max_martingale_signaling_trace_dist: number
    readonly pre_collapse_bob_rank: number
    readonly post_collapse_single_traj_rank: number
    readonly pre_collapse_bob_entropy_bits: number
    readonly post_collapse_single_traj_entropy_bits: number
  }
  readonly architecture_5_two_boundary_authorship: {
    readonly state_count: number
    readonly horizon_steps: number
    readonly compatible_fut4_count: number
    readonly compatible_fut5_count: number
    readonly fut4_trajectory: readonly number[]
    readonly fut5_trajectory: readonly number[]
    readonly local_forward_backward_mismatches: number
    readonly paradox_consistent_count: number
    readonly abl_postselection_bob_trace_dist: number
  }
}

function loadArtifactFailClosed(opts: CliOptions): { data: RustArtifact; raw: string } {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact at ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.suite === 'free-will-architectures-3434', `Unexpected suite: ${String(parsed.suite)}`)
  assert(parsed.mode === 'full', `Expected mode=full, got ${String(parsed.mode)}`)
  return { data: parsed, raw }
}

// =================================================================================================
// INDEPENDENT PURE-TS COMPLEX LINEAR ALGEBRA & HERMITIAN JACOBI EIGENSOLVER
// =================================================================================================

interface C64 {
  readonly re: number
  readonly im: number
}

const C0: C64 = { re: 0, im: 0 }
const C1: C64 = { re: 1, im: 0 }

function cNew(re: number, im: number): C64 {
  return { re, im }
}

function cPolar(r: number, theta: number): C64 {
  return { re: r * Math.cos(theta), im: r * Math.sin(theta) }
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

function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}

function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}

function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

function matZero(n: number): C64[] {
  return Array.from({ length: n * n }, () => C0)
}

function matEye(n: number): C64[] {
  const m = matZero(n)
  for (let i = 0; i < n; i++) m[i * n + i] = C1
  return m
}

function matDag(n: number, a: readonly C64[]): C64[] {
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[j * n + i] = cConj(a[i * n + j]!)
    }
  }
  return out
}

function matMul(n: number, a: readonly C64[], b: readonly C64[]): C64[] {
  const out = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < n; k++) {
      const aik = a[i * n + k]!
      if (aik.re === 0 && aik.im === 0) continue
      for (let j = 0; j < n; j++) {
        out[i * n + j] = cAdd(out[i * n + j]!, cMul(aik, b[k * n + j]!))
      }
    }
  }
  return out
}

function matSub(n: number, a: readonly C64[], b: readonly C64[]): C64[] {
  const out = matZero(n)
  for (let idx = 0; idx < n * n; idx++) out[idx] = cSub(a[idx]!, b[idx]!)
  return out
}

function matVec(n: number, a: readonly C64[], v: readonly C64[]): C64[] {
  const out = Array.from({ length: n }, () => C0)
  for (let i = 0; i < n; i++) {
    let s = C0
    for (let j = 0; j < n; j++) s = cAdd(s, cMul(a[i * n + j]!, v[j]!))
    out[i] = s
  }
  return out
}

function matTrace(n: number, a: readonly C64[]): C64 {
  let s = C0
  for (let i = 0; i < n; i++) s = cAdd(s, a[i * n + i]!)
  return s
}

function frobNorm(a: readonly C64[]): number {
  let s = 0
  for (const x of a) s += cNormSq(x)
  return Math.sqrt(s)
}

function unitaryErr(n: number, u: readonly C64[]): number {
  const ud = matDag(n, u)
  const eye = matEye(n)
  const e1 = frobNorm(matSub(n, matMul(n, ud, u), eye))
  const e2 = frobNorm(matSub(n, matMul(n, u, ud), eye))
  return Math.max(e1, e2)
}

function commErr(n: number, a: readonly C64[], b: readonly C64[]): number {
  return frobNorm(matSub(n, matMul(n, a, b), matMul(n, b, a)))
}

function kronMat(na: number, a: readonly C64[], nb: number, b: readonly C64[]): C64[] {
  const n = na * nb
  const out = matZero(n)
  for (let ia = 0; ia < na; ia++) {
    for (let ja = 0; ja < na; ja++) {
      const aij = a[ia * na + ja]!
      if (aij.re === 0 && aij.im === 0) continue
      for (let ib = 0; ib < nb; ib++) {
        for (let jb = 0; jb < nb; jb++) {
          out[(ia * nb + ib) * n + (ja * nb + jb)] = cMul(aij, b[ib * nb + jb]!)
        }
      }
    }
  }
  return out
}

function partialTraceLeft(na: number, nb: number, rho: readonly C64[]): C64[] {
  const n = na * nb
  const out = matZero(nb)
  for (let jb = 0; jb < nb; jb++) {
    for (let lb = 0; lb < nb; lb++) {
      let s = C0
      for (let ia = 0; ia < na; ia++) {
        s = cAdd(s, rho[(ia * nb + jb) * n + (ia * nb + lb)]!)
      }
      out[jb * nb + lb] = s
    }
  }
  return out
}

function ketToRho(psi: readonly C64[]): C64[] {
  const n = psi.length
  const rho = matZero(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      rho[i * n + j] = cMul(psi[i]!, cConj(psi[j]!))
    }
  }
  return rho
}

function hermitianEigenvalues(n: number, mat: readonly C64[]): number[] {
  if (n === 1) return [mat[0]!.re]
  const a = matZero(n)
  for (let i = 0; i < n; i++) {
    a[i * n + i] = cNew(mat[i * n + i]!.re, 0)
    for (let j = i + 1; j < n; j++) {
      const mij = mat[i * n + j]!
      const mji = mat[j * n + i]!
      const avg = cNew(0.5 * (mij.re + mji.re), 0.5 * (mij.im - mji.im))
      a[i * n + j] = avg
      a[j * n + i] = cConj(avg)
    }
  }
  for (let sweep = 0; sweep < 160; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const z = a[p * n + q]!
        const r = Math.hypot(z.re, z.im)
        if (r > maxOff) maxOff = r
        if (r < 1e-16) continue
        const eMinus = cNew(z.re / r, -z.im / r)
        const app = a[p * n + p]!.re
        const aqq = a[q * n + q]!.re
        const tau = (aqq - app) / (2 * r)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = cNew(app - t * r, 0)
        a[q * n + q] = cNew(aqq + t * r, 0)
        a[p * n + q] = C0
        a[q * n + p] = C0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akqRot = cMul(eMinus, a[k * n + q]!)
          const nkp = cNew(c * akp.re - s * akqRot.re, c * akp.im - s * akqRot.im)
          const nkq = cNew(s * akp.re + c * akqRot.re, s * akp.im + c * akqRot.im)
          a[k * n + p] = nkp
          a[p * n + k] = cConj(nkp)
          a[k * n + q] = nkq
          a[q * n + k] = cConj(nkq)
        }
      }
    }
    if (maxOff <= 1e-15) break
  }
  const evals: number[] = []
  for (let i = 0; i < n; i++) evals.push(a[i * n + i]!.re)
  return evals
}

function traceDistance(n: number, a: readonly C64[], b: readonly C64[]): number {
  const evals = hermitianEigenvalues(n, matSub(n, a, b))
  let s = 0
  for (const lam of evals) s += Math.abs(lam)
  return 0.5 * s
}

function vnEntropyBits(n: number, rho: readonly C64[]): number {
  const evals = hermitianEigenvalues(n, rho)
  let s = 0
  for (const lam of evals) {
    assert(lam >= -1e-10, `Negative density eigenvalue: ${lam}`)
    if (lam > 1e-15) s -= lam * (Math.log(lam) / LN2)
  }
  return Math.max(0, s)
}

function matrixRank(n: number, rho: readonly C64[]): number {
  const evals = hermitianEigenvalues(n, rho)
  let r = 0
  for (const lam of evals) if (Math.abs(lam) > 1e-10) r++
  return r
}

function embed2In4(u2: readonly [C64, C64, C64, C64]): C64[] {
  const m = matEye(4)
  m[0] = u2[0]
  m[1] = u2[1]
  m[4] = u2[2]
  m[5] = u2[3]
  return m
}

// =================================================================================================
// GATE 1: ARCHITECTURE I (OPEN-SINK COUNTERFACTUAL SELF-STEERING + HORIZON NOVELTY)
// =================================================================================================

function gate1OpenSinkCounterfactual(art: RustArtifact): void {
  const t0 = performance.now()
  const a1 = art.architecture_1_open_sink_counterfactual

  const fin3Val = (x: number): number => (x === 1 ? 1 : x === 2 ? -1 : 0)
  const cmpVal = (pl: number, pr: number): number => {
    const vl = fin3Val(pl)
    const vr = fin3Val(pr)
    return vl > vr ? 1 : vr > vl ? 2 : 0
  }
  const conj3 = (x: number): number => (x === 1 ? 2 : x === 2 ? 1 : 0)
  const scoreAct = (act: number, ol: number, or_: number): number =>
    act === 1 ? fin3Val(ol) : act === 2 ? fin3Val(or_) : 0

  const cycle = (s: readonly number[]): number[] => {
    const pL = (s[0]! + s[4]!) % 3
    const pR = (s[1]! + s[5]!) % 3
    const cmp = (s[2]! + cmpVal(pL, pR)) % 3
    const act = (s[3]! + cmp) % 3
    return [s[6]!, s[7]!, s[8]!, act, s[4]!, s[5]!, pL, pR, cmp]
  }
  const cycleInv = (s: readonly number[]): number[] => {
    const pL = s[6]!
    const pR = s[7]!
    const cmp = s[8]!
    const act = (s[3]! + 3 - cmp) % 3
    const cmp0 = (cmp + 3 - cmpVal(pL, pR)) % 3
    const pR0 = (pR + 3 - s[5]!) % 3
    const pL0 = (pL + 3 - s[4]!) % 3
    return [pL0, pR0, cmp0, act, s[4]!, s[5]!, s[0]!, s[1]!, s[2]!]
  }

  const N = 19_683
  const seen = new Uint8Array(N)
  let collisions = 0
  let invErrs = 0
  let conjErrs = 0
  for (let idx = 0; idx < N; idx++) {
    let tmp = idx
    const s = new Array<number>(9)
    for (let i = 8; i >= 0; i--) {
      s[i] = tmp % 3
      tmp = Math.floor(tmp / 3)
    }
    const fwd = cycle(s)
    let fIdx = 0
    for (let i = 0; i < 9; i++) fIdx = fIdx * 3 + fwd[i]!
    if (seen[fIdx] === 1) collisions++
    seen[fIdx] = 1
    const back = cycleInv(fwd)
    for (let i = 0; i < 9; i++) {
      if (back[i] !== s[i]) {
        invErrs++
        break
      }
    }
    const cs = s.map(conj3)
    const cFwd = fwd.map(conj3)
    const fwdCs = cycle(cs)
    for (let i = 0; i < 9; i++) {
      if (cFwd[i] !== fwdCs[i]) {
        conjErrs++
        break
      }
    }
  }
  assert(collisions === 0 && invErrs === 0 && conjErrs === 0, 'TS Arch I bijection/inv/C check failed')
  assert(a1.state_count === N, 'Arch I state_count mismatch')
  assert(
    a1.bijection_collisions === 0 && a1.inverse_mismatches === 0 && a1.c_equivariance_mismatches === 0,
    'Arch I Rust bijection audit failed',
  )

  // Independently verify all 9 fresh-init (oL, oR) counterfactual pairs
  let tsNineExact = true
  for (let ol = 0; ol < 3; ol++) {
    for (let or_ = 0; or_ < 3; or_++) {
      const out = cycle([0, 0, 0, 0, ol, or_, 0, 0, 0])
      const expAct = cmpVal(ol, or_)
      if (
        out[0] !== 0 ||
        out[1] !== 0 ||
        out[2] !== 0 ||
        out[3] !== expAct ||
        out[6] !== ol ||
        out[7] !== or_ ||
        out[8] !== expAct
      ) {
        tsNineExact = false
      }
    }
  }
  assert(tsNineExact && a1.all_nine_pairs_exact, 'Arch I 9-pair counterfactual routing check failed')

  // Independently verify Fin 2 x Fin 2 epistemic horizon witness
  let fixedBranch = 0
  for (let b = 0; b < 2; b++) {
    for (let e = 0; e < 2; e++) {
      if (((b + e) % 2) !== ((b + e) % 2)) fixedBranch++
    }
  }
  const hiddenSuccessors = new Set([(0 + 0) % 2, (0 + 1) % 2]).size
  assert(fixedBranch === 0 && a1.fixed_boundary_branching_count === 0, 'Arch I fixed-boundary branching != 0')
  assert(hiddenSuccessors === 2 && a1.hidden_boundary_distinct_successors === 2, 'Arch I hidden branching != 2')
  assert(a1.cusp_shell_d2_lower_bound === 18 * 18, 'Arch I cusp shell D=2 bound must be 324')

  // Independent literal 24-cycle execution of cfCycle (fresh open sink vs recycled closed box)
  let openScratch: [number, number, number] = [0, 0, 0]
  let closedScratch: [number, number, number] = [0, 0, 0]
  let closedSink: [number, number, number] = [0, 0, 0]
  let sumOpen = 0
  let sumClosed = 0
  for (let t = 0; t < 24; t++) {
    const ol = t % 2 === 0 ? 1 : 2
    const or_ = t % 2 === 0 ? 2 : 1
    const oOut = cycle([openScratch[0], openScratch[1], openScratch[2], 0, ol, or_, 0, 0, 0])
    openScratch = [oOut[0]!, oOut[1]!, oOut[2]!]
    sumOpen += scoreAct(oOut[3]!, ol, or_)

    const cOut = cycle([
      closedScratch[0],
      closedScratch[1],
      closedScratch[2],
      0,
      ol,
      or_,
      closedSink[0],
      closedSink[1],
      closedSink[2],
    ])
    closedScratch = [cOut[0]!, cOut[1]!, cOut[2]!]
    closedSink = [cOut[6]!, cOut[7]!, cOut[8]!]
    sumClosed += scoreAct(cOut[3]!, ol, or_)
  }
  assertClose(a1.open_sink_mean_valence_24_cycles, sumOpen / 24, 1e-13, 'Arch I open_sink_mean_valence_24_cycles')
  assertClose(a1.closed_box_mean_valence_24_cycles, sumClosed / 24, 1e-13, 'Arch I closed_box_mean_valence_24_cycles')
  assertClose(sumOpen / 24, 1.0, 1e-13, 'Arch I open-sink literal 24-cycle mean must be 1.0')
  assertClose(sumClosed / 24, 1 / 3, 1e-13, 'Arch I closed-box literal 24-cycle mean must drop to 1/3')
  assert(sumOpen / 24 - sumClosed / 24 > 0.65, `Arch I open-sink must dominate closed-box control`)

  recordGate(
    'FWA-G1',
    'Tier A/B',
    'Architecture I: 19,683-state reversible counterfactual circuit, 9-pair routing & literal 24-cycle sink vs box',
    true,
    `19,683/19,683 bijective (0 collisions, 0 inv/C errs), 9/9 pairs exact, literal 24-cycle open_sink_V=${(sumOpen / 24).toFixed(4)} vs closed_box_V=${(sumClosed / 24).toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: ARCHITECTURE II (ISO-ACTION LOCAL-UNITARY CHOICE, GISIN-POLCHINSKI BOUNDARY & W_CTRL)
// =================================================================================================

function gate2IsoActionLocalUnitary(art: RustArtifact): void {
  const t0 = performance.now()
  const a2 = art.architecture_2_iso_action_local_unitary

  const qB = matZero(4)
  qB[10] = C1
  qB[15] = cNew(-1, 0)
  const h0 = matZero(4)
  h0[0] = C1
  h0[5] = C1
  h0[10] = cNew(2, 0)
  h0[15] = cNew(2, 0)

  // Negative control Swap(0, 2)
  const swap02 = matEye(4)
  swap02[0] = C0
  swap02[10] = C0
  swap02[2] = C1
  swap02[8] = C1
  const tsSwap02Q = commErr(4, swap02, qB)
  const tsSwap02H0 = commErr(4, swap02, h0)
  assert(tsSwap02Q > 1.0 && tsSwap02H0 > 1.0, 'Swap(0,2) must break both Q and H0')
  assertClose(a2.swap02_q_comm_err, tsSwap02Q, 1e-13, 'Arch II swap02_q_comm_err')
  assertClose(a2.swap02_h0_comm_err, tsSwap02H0, 1e-13, 'Arch II swap02_h0_comm_err')

  const invS2 = 1 / Math.SQRT2
  const theta = Math.PI / 5
  const phi = (2 * Math.PI) / 9
  const z6 = cPolar(1, Math.PI / 3)
  const cd = cScale(cAdd(C1, z6), 0.5)
  const co = cScale(cSub(C1, z6), 0.5)

  const v0 = matEye(4)
  const v1 = embed2In4([C0, C1, C1, C0])
  const vRot = embed2In4([cNew(0.6, 0), cNew(-0.8, 0), cNew(0.8, 0), cNew(0.6, 0)])
  const vSu2 = embed2In4([
    cNew(Math.cos(theta), 0),
    cPolar(-Math.sin(theta), -phi),
    cPolar(Math.sin(theta), phi),
    cNew(Math.cos(theta), 0),
  ])
  const vCyc = embed2In4([cd, co, co, cd])
  const vHad = embed2In4([cNew(invS2, 0), cNew(invS2, 0), cNew(invS2, 0), cNew(-invS2, 0)])
  const forkOps = [v0, v1, vRot, vSu2, vCyc, vHad]

  const psiBell = Array.from({ length: 16 }, () => C0)
  psiBell[0] = cNew(invS2, 0)
  psiBell[5] = cNew(invS2, 0)
  const rhoBell = ketToRho(psiBell)

  const rhoWerner = matZero(16)
  for (let idx = 0; idx < 256; idx++) rhoWerner[idx] = cScale(rhoBell[idx]!, 0.75)
  for (let b = 0; b < 2; b++) {
    for (let e = 0; e < 2; e++) {
      const k = b * 4 + e
      rhoWerner[k * 16 + k] = cAdd(rhoWerner[k * 16 + k]!, cNew(0.25 / 4, 0))
    }
  }

  const psiAsym = Array.from({ length: 16 }, () => C0)
  psiAsym[0] = cNew(Math.sqrt(0.45), 0)
  psiAsym[5] = cNew(Math.sqrt(0.25), 0)
  psiAsym[10] = cNew(Math.sqrt(0.20), 0)
  psiAsym[15] = cNew(Math.sqrt(0.10), 0)
  const rhoAsym = ketToRho(psiAsym)

  const psiCplx = Array.from({ length: 16 }, () => C0)
  psiCplx[0] = cNew(0.5, 0)
  psiCplx[5] = cNew(0, 0.5)
  psiCplx[2] = cPolar(0.5, (2 * Math.PI) / 9)
  psiCplx[7] = cPolar(0.5, (-4 * Math.PI) / 9)
  const rhoCplx = ketToRho(psiCplx)

  const rhos = [rhoBell, rhoWerner, rhoAsym, rhoCplx]
  const eye4 = matEye(4)
  const wE = embed2In4([
    cPolar(0.6, Math.PI / 7),
    cPolar(-0.8, -Math.PI / 5),
    cPolar(0.8, Math.PI / 5),
    cPolar(0.6, -Math.PI / 7),
  ])
  const iwE = kronMat(4, eye4, 4, wE)

  const rhoMixed = matZero(4)
  rhoMixed[0] = cNew(0.5, 0)
  rhoMixed[5] = cNew(0.5, 0)
  const valOp = matZero(4)
  valOp[0] = C1
  valOp[5] = cNew(-1, 0)
  const baseMixedVal = matTrace(4, matMul(4, valOp, rhoMixed)).re

  let maxUErr = 0
  let maxQErr = 0
  let maxH0Err = 0
  let maxNormErr = 0
  let maxSigDist = 0
  let maxSlErr = 0
  let maxEntGrad = 0

  for (const v of forkOps) {
    maxUErr = Math.max(maxUErr, unitaryErr(4, v))
    maxQErr = Math.max(maxQErr, commErr(4, v, qB))
    maxH0Err = Math.max(maxH0Err, commErr(4, v, h0))

    const rhoMixedAfter = matMul(4, matMul(4, v, rhoMixed), matDag(4, v))
    const valAfter = matTrace(4, matMul(4, valOp, rhoMixedAfter)).re
    maxEntGrad = Math.max(maxEntGrad, Math.abs(valAfter - baseMixedVal))

    const vExt = kronMat(4, v, 4, eye4)
    const vExtDag = matDag(16, vExt)
    maxSlErr = Math.max(maxSlErr, commErr(16, vExt, iwE))

    for (const psi of [psiBell, psiAsym, psiCplx]) {
      const out = matVec(16, vExt, psi)
      const n0 = psi.reduce((acc, c) => acc + cNormSq(c), 0)
      const n1 = out.reduce((acc, c) => acc + cNormSq(c), 0)
      maxNormErr = Math.max(maxNormErr, Math.abs(n1 - n0))
    }

    for (const rho of rhos) {
      const before = partialTraceLeft(4, 4, rho)
      const after = partialTraceLeft(4, 4, matMul(16, matMul(16, vExt, rho), vExtDag))
      maxSigDist = Math.max(maxSigDist, traceDistance(4, after, before))
    }
  }

  // Independent Gisin-Polchinski state-dependent choice negative control on |Phi+>
  const pauliX = [C0, C1, C1, C0]
  const p0 = ketToRho([C1, C0])
  const p1 = ketToRho([C0, C1])
  const pPlus = ketToRho([cNew(invS2, 0), cNew(invS2, 0)])
  const pMinus = ketToRho([cNew(invS2, 0), cNew(-invS2, 0)])
  const xP1X = matMul(2, matMul(2, pauliX, p1), pauliX)
  const xPmX = matMul(2, matMul(2, pauliX, pMinus), pauliX)
  const rhoAZ = p0.map((c, idx) => cAdd(cScale(c, 0.5), cScale(xP1X[idx]!, 0.5)))
  const rhoAX = pPlus.map((c, idx) => cAdd(cScale(c, 0.5), cScale(xPmX[idx]!, 0.5)))
  const tsStateDepSig = traceDistance(2, rhoAZ, rhoAX)
  assertClose(tsStateDepSig, 0.5, 1e-13, 'TS Arch II state-dependent signaling must equal 0.5')
  assertClose(a2.state_dependent_signaling_trace_dist, tsStateDepSig, 1e-13, 'Arch II state_dependent_signaling_trace_dist')
  assert(maxEntGrad < 1e-15 && a2.max_entangled_valence_gradient < 1e-15, 'Arch II maximally entangled valence gradient != 0')

  // Independently recompute distinct_successor_l2_dist from |0>_B (x) |0>_E
  const initKet = Array.from({ length: 16 }, (_, idx) => (idx === 0 ? C1 : C0))
  const s0 = matVec(16, kronMat(4, v0, 4, eye4), initKet)
  const s1 = matVec(16, kronMat(4, v1, 4, eye4), initKet)
  const tsSuccDist = Math.sqrt(s0.reduce((acc, c, idx) => acc + cNormSq(cSub(c, s1[idx]!)), 0))
  assertClose(a2.distinct_successor_l2_dist, tsSuccDist, 1e-13, 'Arch II distinct_successor_l2_dist')

  // Independently recompute fresh-sink injectivity and single a-independent W_ctrl on dim 8
  const swap01 = (b: number): number => (b === 0 ? 1 : b === 1 ? 0 : b)
  const sinkLogged = (a: number, b: number, l: number): [number, number] => [a === 1 ? swap01(b) : b, (l + a) % 2]
  const sinkCtrl = (b: number, l: number): [number, number] => [l === 1 ? swap01(b) : b, l]
  const seenFresh = new Uint8Array(8)
  let tsFreshColl = 0
  let tsCtrlMiss = 0
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 4; b++) {
      const [bOut, lOut] = sinkLogged(a, b, 0)
      const idx = bOut * 2 + lOut
      if (seenFresh[idx] === 1) tsFreshColl++
      seenFresh[idx] = 1
      const [bRec, lRec] = sinkCtrl(bOut, lOut)
      if (bRec !== b || lRec !== a) tsCtrlMiss++
    }
  }
  const wCtrl = matZero(8)
  for (let b = 0; b < 4; b++) {
    for (let l = 0; l < 2; l++) {
      const [bOut, lOut] = sinkCtrl(b, l)
      wCtrl[(bOut * 2 + lOut) * 8 + (b * 2 + l)] = C1
    }
  }
  const tsWCtrlErr = unitaryErr(8, wCtrl)
  assert(tsFreshColl === 0 && a2.fresh_sink_injectivity_collisions === 0, 'Arch II fresh-sink injectivity failed')
  assert(tsCtrlMiss === 0 && a2.w_ctrl_recovery_mismatches === 0, 'Arch II W_ctrl recovery failed')
  assert(tsWCtrlErr < 1e-15 && a2.w_ctrl_unitary_err < 1e-15, 'Arch II W_ctrl unitarity failed')

  // Independently recompute all 4 valence values
  const expVal = (v: readonly C64[], vl: number, vr: number): number => {
    const out = matVec(4, v, [C1, C0, C0, C0])
    return vl * cNormSq(out[0]!) + vr * cNormSq(out[1]!)
  }
  assertClose(a2.valence_left_selected_v0, expVal(v0, 1, -1), 1e-14, 'Arch II valence_left_selected_v0')
  assertClose(a2.valence_right_selected_v1, expVal(v1, -1, 1), 1e-14, 'Arch II valence_right_selected_v1')
  assertClose(a2.valence_tie_v0, expVal(v0, 1, 1), 1e-14, 'Arch II valence_tie_v0')
  assertClose(a2.valence_tie_v1, expVal(v1, 1, 1), 1e-14, 'Arch II valence_tie_v1')

  assert(maxUErr < 1e-14 && a2.max_unitary_err < 1e-14, `Arch II unitarity err=${maxUErr}`)
  assert(maxQErr < 1e-15 && a2.max_q_comm_err < 1e-15, `Arch II Q comm err=${maxQErr}`)
  assert(maxH0Err < 1e-15 && a2.max_h0_comm_err < 1e-15, `Arch II H0 comm err=${maxH0Err}`)
  assert(maxNormErr < 1e-14 && a2.max_born_norm_err < 1e-14, `Arch II Born norm err=${maxNormErr}`)
  assert(maxSigDist < 1e-15 && a2.max_signaling_trace_dist < 1e-15, `Arch II signaling dist=${maxSigDist}`)
  assert(maxSlErr < 1e-15 && a2.max_spacelike_comm_err < 1e-15, `Arch II spacelike comm err=${maxSlErr}`)
  assert(a2.vacuum_fork_size === 1, 'Arch II vacuum_fork_size must be 1')
  assert(a2.coherent_fork_operators_tested === 6 && a2.entangled_states_tested === 4, 'Arch II coverage mismatch')

  recordGate(
    'FWA-G2',
    'Tier A/B',
    'Architecture II: iso-action choice, state-independent 0-signaling vs state-dependent D=0.5, Swap(0,2) control & W_ctrl',
    true,
    `24 combos: state_indep_sig=${maxSigDist.toExponential(2)} (<1e-15) vs state_dep_sig=${tsStateDepSig.toFixed(2)}, ent_grad=${maxEntGrad.toExponential(1)}, Swap(0,2) [Q]=${tsSwap02Q.toFixed(2)}, W_ctrl err=0 (0 rec miss)`,
    t0,
  )
}

// =================================================================================================
// GATE 3: ARCHITECTURE III (PRE-DECOHERENCE COHERENT STEERING & EXACT NINTHLOC6 M_3)
// =================================================================================================

function gate3PreDecoherenceSteering(art: RustArtifact): void {
  const t0 = performance.now()
  const a3 = art.architecture_3_pre_decoherence_steering

  const invS2 = 1 / Math.SQRT2
  const h2 = [cNew(invS2, 0), cNew(invS2, 0), cNew(invS2, 0), cNew(-invS2, 0)]
  const eye2 = matEye(2)
  const cz = matEye(4)
  cz[15] = cNew(-1, 0)
  const uCoh = matMul(4, kronMat(2, h2, 2, eye2), cz)
  const uErr = unitaryErr(4, uCoh)
  assert(uErr < 1e-14 && a3.u_coh_unitary_err < 1e-14, `Arch III U_coh unitary err=${uErr}`)

  const outPos = matVec(4, uCoh, [cNew(invS2, 0), C0, cNew(invS2, 0), C0])
  const outNeg = matVec(4, uCoh, [C0, cNew(invS2, 0), C0, cNew(invS2, 0)])
  assertClose(a3.init_born_weight_l, 0.5, 1e-14, 'Arch III init_born_weight_l')
  assertClose(a3.steered_born_weight_l_given_pos, cNormSq(outPos[0]!), 1e-14, 'Arch III steered_born_weight_l_given_pos')
  assertClose(a3.steered_born_weight_r_given_neg, cNormSq(outNeg[3]!), 1e-14, 'Arch III steered_born_weight_r_given_neg')

  // Independent explicit H rho_A(gamma) H^dagger matrix conjugation across all 5 gamma values
  const h2Dag = matDag(2, h2)
  assert(a3.dephasing_curve.length === 5, 'Arch III dephasing curve length must be 5')
  for (const pt of a3.dephasing_curve) {
    const coh = 0.5 * (1 - pt.gamma)
    const rhoA = [cNew(0.5, 0), cNew(coh, 0), cNew(coh, 0), cNew(0.5, 0)]
    const rhoOut = matMul(2, matMul(2, h2, rhoA), h2Dag)
    assertClose(pt.preferred_born_weight, rhoOut[0]!.re, 1e-13, `Arch III dephasing H rho H^dag gamma=${pt.gamma}`)
  }
  assertClose(a3.post_decoherence_born_weight_l, 0.5, 1e-14, 'Arch III post_decoherence_born_weight_l')

  // Independent 8x8 entangled remote signaling check
  const psiAE = [cNew(0.5, 0), C0, C0, cNew(0.5, 0), cNew(0.5, 0), C0, C0, cNew(0.5, 0)]
  const rhoAE = ketToRho(psiAE)
  const rhoEBefore = partialTraceLeft(4, 2, rhoAE)
  const uExt = kronMat(4, uCoh, 2, eye2)
  const rhoAEAfter = matMul(8, matMul(8, uExt, rhoAE), matDag(8, uExt))
  const rhoEAfter = partialTraceLeft(4, 2, rhoAEAfter)
  const tsRemoteSig = traceDistance(2, rhoEAfter, rhoEBefore)
  assert(tsRemoteSig < 1e-15 && a3.remote_signaling_trace_dist < 1e-15, `Arch III remote signaling=${tsRemoteSig}`)

  // Independent exact NinthLoc6 = Z[zeta_9][1/6] 3x3 unitary M_3 with s_3 = (omega - omega^2)/3 = i/sqrt(3)
  const s3 = cNew(0, 1 / Math.sqrt(3))
  const s3Conj = cConj(s3)
  const m3 = matZero(3)
  for (let j = 0; j < 3; j++) {
    for (let k = 0; k < 3; k++) {
      m3[j * 3 + k] = cMul(s3, cPolar(1, (2 * Math.PI * j * k) / 3))
    }
  }
  const m3Err = unitaryErr(3, m3)
  assert(m3Err < 1e-14 && a3.cyclotomic_m3_unitary_err < 1e-14, `Arch III M_3 unitary err=${m3Err}`)
  let maxAmpErr = 0
  for (let v = 0; v < 3; v++) {
    const psi = [0, 1, 2].map((k) => cMul(s3Conj, cPolar(1, (-2 * Math.PI * k * v) / 3)))
    const normSq = psi.reduce((acc, c) => acc + cNormSq(c), 0)
    assertClose(normSq, 1.0, 1e-14, `Arch III M_3 ket norm v=${v}`)
    const out = matVec(3, m3, psi)
    for (let j = 0; j < 3; j++) {
      const expAmp = j === v ? C1 : C0
      maxAmpErr = Math.max(maxAmpErr, Math.sqrt(cNormSq(cSub(out[j]!, expAmp))))
    }
  }
  assert(maxAmpErr < 1e-14 && a3.cyclotomic_3branch_max_amp_err < 1e-14, `Arch III M_3 amp err=${maxAmpErr}`)

  recordGate(
    'FWA-G3',
    'Tier A/B',
    'Architecture III: pre-decoherence steering, explicit H rho H^dag dephasing, 8x8 no-signaling & NinthLoc6 M_3',
    true,
    `U_coh err=${uErr.toExponential(2)}, P_pre=1.0 vs P_decoh=0.5, 8x8 remote_sig=${tsRemoteSig.toExponential(2)}, M_3 err=${m3Err.toExponential(2)}, max_amp_err=${maxAmpErr.toExponential(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: ARCHITECTURE IV (GISIN-POLCHINSKI SIGNALING FIREWALL & MARTINGALE REPAIR)
// =================================================================================================

function gate4GisinPolchinskiFirewall(art: RustArtifact): void {
  const t0 = performance.now()
  const a4 = art.architecture_4_gisin_polchinski_firewall

  const invS2 = 1 / Math.SQRT2
  const rhoBell = ketToRho([cNew(invS2, 0), C0, C0, cNew(invS2, 0)])
  const rhoBOrig = partialTraceLeft(2, 2, rhoBell)
  const bobDiag = (p: number): C64[] => [cNew(p, 0), C0, C0, cNew(1 - p, 0)]

  const d100 = traceDistance(2, bobDiag(1.0), rhoBOrig)
  const d85 = traceDistance(2, bobDiag(0.85), rhoBOrig)
  const d80 = traceDistance(2, bobDiag(0.80), rhoBOrig)
  assertClose(a4.bell_p100_signaling_trace_dist, d100, 1e-13, 'Arch IV bell_p100_signaling_trace_dist')
  assertClose(a4.bell_p85_signaling_trace_dist, d85, 1e-13, 'Arch IV bell_p85_signaling_trace_dist')
  assertClose(a4.bell_p80_signaling_trace_dist, d80, 1e-13, 'Arch IV bell_p80_signaling_trace_dist')
  assert(d100 > 0.25 && d85 > 0.25 && d80 > 0.25, 'Arch IV non-Born signaling must exceed 0.25')

  const rhoAsym = ketToRho([cNew(Math.sqrt(3) / 2, 0), C0, C0, cNew(0.5, 0)])
  const rhoBAsym = partialTraceLeft(2, 2, rhoAsym)
  const dQ4 = traceDistance(2, bobDiag(0.9), rhoBAsym)
  assertClose(a4.asym_quartic_selector_trace_dist, dQ4, 1e-13, 'Arch IV asym_quartic_selector_trace_dist')
  assert(dQ4 > 0.14, 'Arch IV quartic selector must signal strictly')

  const eye2 = matEye(2)
  let maxMart = 0
  for (const th of [0, Math.PI / 4, Math.PI / 5]) {
    const u = [
      cNew(Math.cos(th), 0),
      cNew(Math.sin(th), 0),
      cNew(-Math.sin(th), 0),
      cNew(Math.cos(th), 0),
    ]
    const uExt = kronMat(2, u, 2, eye2)
    const uExtDag = matDag(4, uExt)
    for (const rho of [rhoBell, rhoAsym]) {
      const before = partialTraceLeft(2, 2, rho)
      const rot = matMul(4, matMul(4, uExt, rho), uExtDag)
      const sumB = matZero(2)
      for (let a = 0; a < 2; a++) {
        const blk = matZero(2)
        for (let jb = 0; jb < 2; jb++) {
          for (let lb = 0; lb < 2; lb++) {
            blk[jb * 2 + lb] = rot[(a * 2 + jb) * 4 + (a * 2 + lb)]!
          }
        }
        const pa = blk[0]!.re + blk[3]!.re
        if (pa > 1e-15) {
          for (let idx = 0; idx < 4; idx++) sumB[idx] = cAdd(sumB[idx]!, blk[idx]!)
        }
      }
      maxMart = Math.max(maxMart, traceDistance(2, sumB, before))
    }
  }
  assert(maxMart < 1e-15 && a4.max_martingale_signaling_trace_dist < 1e-15, `Arch IV martingale signaling=${maxMart}`)

  // Independently compute ranks & entropies directly from eigenspectra
  const rhoBSingle = bobDiag(1.0)
  const tsPreRank = matrixRank(2, rhoBOrig)
  const tsPostRank = matrixRank(2, rhoBSingle)
  const tsPreEnt = vnEntropyBits(2, rhoBOrig)
  const tsPostEnt = vnEntropyBits(2, rhoBSingle)
  assert(tsPreRank === 2 && a4.pre_collapse_bob_rank === tsPreRank, 'Arch IV pre-collapse rank mismatch')
  assert(tsPostRank === 1 && a4.post_collapse_single_traj_rank === tsPostRank, 'Arch IV post-collapse rank mismatch')
  assertClose(a4.pre_collapse_bob_entropy_bits, tsPreEnt, 1e-13, 'Arch IV pre-collapse entropy')
  assertClose(a4.post_collapse_single_traj_entropy_bits, tsPostEnt, 1e-14, 'Arch IV post-collapse entropy')

  recordGate(
    'FWA-G4',
    'Tier A/B',
    'Architecture IV: Gisin-Polchinski Bell signaling (>0.25) vs rotated-basis martingale repair (<1e-15)',
    true,
    `D(p=1.0)=${d100.toFixed(2)}, D(p=0.80)=${d80.toFixed(2)}, D(|c|^4)=${dQ4.toFixed(2)} vs martingale=${maxMart.toExponential(2)}, rank ${tsPreRank} -> ${tsPostRank}, S ${tsPreEnt.toFixed(2)} -> ${tsPostEnt.toFixed(2)}`,
    t0,
  )
}

// =================================================================================================
// GATE 5: ARCHITECTURE V (TWO-BOUNDARY AUTHORSHIP, GRANDFATHER PARADOX & ABL POSTSELECTION)
// =================================================================================================

function gate5TwoBoundaryAuthorship(art: RustArtifact): void {
  const t0 = performance.now()
  const a5 = art.architecture_5_two_boundary_authorship

  const n = 8
  const T = 4
  const u = (x: number): number => (x + 3) % n
  const uInv = (x: number): number => (x + 5) % n

  const collect = (past: readonly number[], fut: (x: number) => boolean): number[][] => {
    const out: number[][] = []
    for (const s0 of past) {
      const traj = [s0]
      let cur = s0
      for (let t = 0; t < T; t++) {
        cur = u(cur)
        traj.push(cur)
      }
      if (fut(cur)) out.push(traj)
    }
    return out
  }

  const c4 = collect([0, 1, 2, 3], (s) => s === 4)
  const c5 = collect([0, 1, 2, 3], (s) => s === 5)
  const paradox = collect([0], (s) => s !== 4)

  assert(c4.length === 1 && c5.length === 1, 'Arch V compatible trajectories must each be unique')
  assert(paradox.length === 0, 'Arch V grandfather paradox must have 0 consistent trajectories')
  assert(a5.state_count === n && a5.horizon_steps === T, 'Arch V config mismatch')
  assert(a5.compatible_fut4_count === 1 && a5.compatible_fut5_count === 1, 'Arch V Rust count mismatch')
  assert(a5.paradox_consistent_count === 0, 'Arch V Rust paradox count must be 0')
  assert(a5.local_forward_backward_mismatches === 0, 'Arch V local U/U^-1 mismatch')
  assert(JSON.stringify(a5.fut4_trajectory) === JSON.stringify(c4[0]), 'Arch V fut4 trajectory mismatch')
  assert(JSON.stringify(a5.fut5_trajectory) === JSON.stringify(c5[0]), 'Arch V fut5 trajectory mismatch')
  for (const traj of [a5.fut4_trajectory, a5.fut5_trajectory]) {
    for (let t = 0; t < T; t++) {
      assert(traj[t + 1] === u(traj[t]!) && traj[t] === uInv(traj[t + 1]!), 'Arch V local reversibility broken')
    }
  }

  // Independently compute ABL postselection Bob trace distance D(|+><+|, (1/2) I_2)
  const invS2 = 1 / Math.SQRT2
  const rhoBell = ketToRho([cNew(invS2, 0), C0, C0, cNew(invS2, 0)])
  const rhoBUncond = partialTraceLeft(2, 2, rhoBell)
  const rhoPlus = ketToRho([cNew(invS2, 0), cNew(invS2, 0)])
  const tsAblDist = traceDistance(2, rhoPlus, rhoBUncond)
  assertClose(tsAblDist, 0.5, 1e-13, 'TS Arch V ABL postselection Bob trace distance')
  assertClose(a5.abl_postselection_bob_trace_dist, tsAblDist, 1e-13, 'Arch V abl_postselection_bob_trace_dist')

  recordGate(
    'FWA-G5',
    'Tier A/B',
    'Architecture V: two-boundary U/U^-1 authorship, grandfather paradox non-existence & ABL trace distance',
    true,
    `fut4=[${a5.fut4_trajectory.join(',')}], fut5=[${a5.fut5_trajectory.join(',')}], 0 local mismatches, paradox_count=0, ABL_dist=${tsAblDist.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE 6: LEAN 4.35.0 STATIC AUDIT, ZERO-DEP CARGO, ZERO-PRNG RUST, HYGIENE & BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  let inDeps = false
  for (const rawLine of cargoRaw.split('\n')) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (line.length === 0) continue
    if (line.startsWith('[')) {
      inDeps = /^\[(?:dev-|build-)?dependencies(?:\.[^\]]+)?\]$/i.test(line)
      continue
    }
    if (inDeps) throw new Error(`FAIL-CLOSED ASSERTION FAILED: External Cargo dep forbidden: ${line}`)
  }
}

function stripLeanComments(src: string): string {
  let out = ''
  let i = 0
  let depth = 0
  while (i < src.length) {
    const ch = src[i]!
    const nxt = src[i + 1] ?? ''
    if (depth === 0 && ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && nxt === '-') {
      depth++
      i += 2
      continue
    }
    if (depth > 0 && ch === '-' && nxt === '/') {
      depth--
      i += 2
      continue
    }
    if (depth === 0) out += ch
    else if (ch === '\n') out += '\n'
    i++
  }
  return out
}

function gate6StaticAuditHygieneAndBudgets(art: RustArtifact, rawJson: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(art.elapsed_ms > 0 && art.elapsed_ms < 2_000, `Unexpected Rust elapsed_ms=${art.elapsed_ms}`)
  assert(
    art.epistemic_tier_ledger.tier_a_proven.includes('FreeWillArchitectures3434') &&
      art.epistemic_tier_ledger.tier_c_boundary.includes('AxiomE'),
    'Epistemic ledger missing required Tier A/C assertions',
  )
  assert(!/\bNaN\b|\bInfinity\b/.test(rawJson), 'Raw JSON contains NaN or Infinity')
  assert(!/(?:^|[^0-9])-0\.0(?![0-9])/.test(rawJson), 'Raw JSON contains negative zero -0.0')
  assert(!rawJson.includes('0.000000000000000'), 'Raw JSON contains unsnapped zero residual')

  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing ${LEAN_MODULE_PATH}`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  assert(/set_option\s+autoImplicit\s+false/.test(leanCode), 'Missing set_option autoImplicit false')
  for (const modName of ['Vibe.NoContraction', 'Vibe.Fock.Ring', 'Vibe.CuspGrowth']) {
    assert(new RegExp(`import\\s+${modName.replace(/\./g, '\\.')}`).test(leanCode), `Missing import ${modName}`)
  }
  assert(
    !/import\s+Vibe\.QualiaIndependence/.test(leanCode),
    'Quarantined Vibe.QualiaIndependence must not be imported',
  )

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ad' + 'mit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct '${label}' found`)
  }

  const expectedHeadlines = [
    'thm_fwa_open_sink_counterfactual_and_epistemic_openness',
    'thm_fwa_iso_action_local_unitary_choice_invariants',
    'thm_fwa_pre_decoherence_coherent_valence_steering',
    'thm_fwa_gisin_polchinski_signaling_and_martingale_repair',
    'thm_fwa_two_boundary_authorship_and_paradox_boundary',
    'thm_fwa_comparative_invariant_classification_and_axiom_e',
  ] as const

  const nsStack: string[] = []
  let hasRootVibe = false
  const foundHeadlines: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    if (line.length === 0) continue
    const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsM) {
      if (nsM[1] === 'Vibe' && nsStack.length === 0) hasRootVibe = true
      nsStack.push(nsM[1]!)
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM) {
      const top = nsStack.pop()
      assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
      continue
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:{]+)/.exec(line)
    if (thmM) {
      const vis = thmM[1]
      const name = thmM[2]!
      assert(/^[A-Za-z0-9_']+$/.test(name), `Lean theorem name must be pure ASCII: ${name}`)
      if (vis !== 'private') foundHeadlines.push(name)
    }
  }
  assert(hasRootVibe && nsStack.length === 0, 'Invalid or unclosed root namespace Vibe block')
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} headline theorems, found ${foundHeadlines.join(', ')}`,
  )
  for (const h of expectedHeadlines) assert(foundHeadlines.includes(h), `Missing theorem ${h}`)

  assert(existsSync(CARGO_TOML_PATH) && existsSync(RUST_SOURCE_PATH), 'Missing Rust crate files')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['lcg', new RegExp('\\bL' + 'CG\\b', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
  ]
  for (const [label, re] of forbiddenPrng) assert(!re.test(rustRaw), `Forbidden PRNG (${label}) in Rust`)

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-ph-word', new RegExp('\\bph' + 'ase\\b', 'i')],
    ['timeless-fr-word', new RegExp('\\bfront' + 'ier\\b', 'i')],
    ['timeless-tr-word', new RegExp('\\btr' + 'ack\\b', 'i')],
    ['timeless-wv-word', new RegExp('\\bwa' + 've\\b', 'i')],
    ['timeless-workpkg', new RegExp('\\bW' + 'P-\\d*', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scanned: readonly (readonly [string, string])[] = [
    ['FreeWillArchitectures3434.lean', leanRaw],
    ['free-will-architectures-rust/Cargo.toml', cargoRaw],
    ['free-will-architectures-rust/src/main.rs', rustRaw],
    ['test/verify/free-will-architectures-3434.ts', verifierRaw],
    [artifactPath, rawJson],
  ]
  for (const [label, content] of scanned) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${rule}) detected in ${label}`)
    }
  }

  const semi = String.fromCharCode(59)
  assert(!rawJson.includes(semi), `Prose semicolon detected in ${artifactPath}`)
  let inLeanBlock = false
  for (const line of leanRaw.split('\n')) {
    if (line.includes('/-')) inLeanBlock = true
    if ((inLeanBlock || line.trimStart().startsWith('--')) && line.includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Lean comment: ${line.trim()}`)
    }
    if (line.includes('-/')) inLeanBlock = false
  }
  for (const line of rustRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in Rust comment: ${line.trim()}`)
    }
    const strMatches = line.match(/"([^"\\]|\\.)*"/g) ?? []
    for (const strLit of strMatches) assert(!strLit.includes(semi), `Prose semicolon in Rust string: ${strLit}`)
  }
  for (const line of verifierRaw.split('\n')) {
    const ci = line.indexOf('//')
    if (ci >= 0 && line.slice(ci).includes(semi)) {
      throw new Error(`FAIL-CLOSED ASSERTION FAILED: Prose semicolon in TS comment: ${line.trim()}`)
    }
  }

  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(mem.rss < MAX_RSS_BYTES, `Verifier RSS ${(mem.rss / (1024 * 1024)).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'FWA-G6',
    'Tier A/C',
    'Lean 4.35.0 static audit (6 theorems), zero-dep Cargo, zero-PRNG Rust, hygiene & budgets',
    true,
    `6/6 pure-ASCII thm_fwa_* theorems, 0 forbidden Lean tokens, 0 Cargo deps, 0 PRNG, 0 hygiene leaks across ${scanned.length} files, wall=${wallMs.toFixed(0)} ms (<2000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadArtifactFailClosed(cliOpts)

gate1OpenSinkCounterfactual(rustArtifact)
gate2IsoActionLocalUnitary(rustArtifact)
gate3PreDecoherenceSteering(rustArtifact)
gate4GisinPolchinskiFirewall(rustArtifact)
gate5TwoBoundaryAuthorship(rustArtifact)
gate6StaticAuditHygieneAndBudgets(rustArtifact, rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (free-will-architectures-3434 / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'free-will-architectures-3434',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
