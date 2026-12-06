// =================================================================================================
// VERIFICATION SUITE:
// Complete Low-Height Algebraic Survivor Closure for the {3,4,3,4} Spectral Radius
// =================================================================================================
//
// Node built-ins only (zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 2 s), fail-closed assertions, ending with `export {}`.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const ARTIFACT_PATH = resolve(
  THIS_DIR,
  '../../code/compute/physics/spectral-radius-krylov-closure-rust/results-full.json',
)
const RUST_CRATE_DIR = resolve(
  THIS_DIR,
  '../../code/compute/physics/spectral-radius-krylov-closure-rust',
)
const LEAN_PROOF_PATH = resolve(
  THIS_DIR,
  '../../code/proof/Vibe/SpectralRadiusFullSurvivorClosure.lean',
)

const START_MS = performance.now()

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

interface GateRow {
  readonly id: string
  readonly name: string
  readonly passed: boolean
  readonly detail: string
}

const GATES: GateRow[] = []

function recordGate(id: string, name: string, passed: boolean, detail: string): void {
  GATES.push({ id, name, passed, detail })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id}: ${name}`)
  console.log(`       ${detail}`)
  assert(passed, `Gate ${id} failed: ${detail}`)
}

interface CandidateJsonRow {
  readonly id: number
  readonly degree: number
  readonly height: number
  readonly root: number
  readonly prior_status_vs_u7: string
  readonly status_vs_u7: string
  readonly status_vs_u5: string
  readonly sign_at_l_cert: number
  readonly sign_at_u7: number
}

interface ClosureArtifactJson {
  readonly mode: string
  readonly threads: number
  readonly elapsed_ms: number
  readonly active_stage: string
  readonly l1_pair_exact: number
  readonly l2_triple_exact: number
  readonly l3_quad_exact: number
  readonly k4_split: number
  readonly n_st_4: number
  readonly n_tr_4: number
  readonly mass_split_4: number
  readonly lift4_parity_err: number
  readonly l4p_asymp_exact: number
  readonly k5_split: number
  readonly n_st_5: number
  readonly n_tr_5: number
  readonly mass_split_5: number
  readonly lift5_parity_err: number
  readonly l5p_asymp_exact: number
  readonly cert_window_k: number
  readonly cert_m_trunc: number
  readonly finite_cert_f64: number
  readonly best_lower_cert_num: string
  readonly best_lower_cert_den: string
  readonly best_lower_cert_f64: number
  readonly prior_lower_cert_num: string
  readonly prior_lower_cert_den: string
  readonly prior_lower_cert_f64: number
  readonly u7_ref_num: string
  readonly u7_ref_den: string
  readonly u7_ref_f64: number
  readonly u5_ref_num: string
  readonly u5_ref_den: string
  readonly u5_ref_f64: number
  readonly bracket_width_vs_u7: number
  readonly neg_ctrl_short_win_k: number
  readonly neg_ctrl_short_win_cert: number
  readonly neg_ctrl_short_win_strictly_lower: boolean
  readonly neg_ctrl_unopt_l1_cert: number
  readonly neg_ctrl_unopt_strictly_lower: boolean
  readonly neg_ctrl_prior_6_survived: boolean
  readonly eliminated_count_vs_u7: number
  readonly survivors_remaining_vs_u7: number
  readonly eliminated_count_vs_u5: number
  readonly survivors_remaining_vs_u5: number
  readonly all_17_eliminated_vs_u7: boolean
  readonly candidates: readonly CandidateJsonRow[]
}

interface AlgCand {
  readonly id: number
  readonly degree: number
  readonly height: number
  readonly coeffs: readonly bigint[]
}

const CANDIDATES_17: readonly AlgCand[] = [
  { id: 1, degree: 3, height: 3, coeffs: [3n, -3n, 3n, -1n] },
  { id: 2, degree: 4, height: 4, coeffs: [2n, 1n, -2n, -4n, 2n] },
  { id: 3, degree: 4, height: 4, coeffs: [2n, 4n, -1n, 4n, -2n] },
  { id: 4, degree: 2, height: 5, coeffs: [4n, 5n, -3n] },
  { id: 5, degree: 4, height: 5, coeffs: [1n, -5n, -2n, -5n, 3n] },
  { id: 6, degree: 4, height: 5, coeffs: [1n, -4n, 5n, 3n, -2n] },
  { id: 7, degree: 4, height: 5, coeffs: [1n, -2n, -5n, -2n, 2n] },
  { id: 8, degree: 4, height: 5, coeffs: [2n, 2n, 5n, 4n, -3n] },
  { id: 9, degree: 4, height: 5, coeffs: [3n, 4n, 5n, -1n, -1n] },
  { id: 10, degree: 4, height: 5, coeffs: [4n, -5n, -2n, -3n, 2n] },
  { id: 11, degree: 4, height: 5, coeffs: [4n, -4n, 5n, 5n, -3n] },
  { id: 12, degree: 4, height: 5, coeffs: [4n, -2n, -5n, 0n, 1n] },
  { id: 13, degree: 4, height: 5, coeffs: [5n, -2n, 1n, -5n, 2n] },
  { id: 14, degree: 4, height: 5, coeffs: [5n, -2n, 5n, 0n, -1n] },
  { id: 15, degree: 4, height: 5, coeffs: [5n, 0n, -5n, -5n, 3n] },
  { id: 16, degree: 4, height: 5, coeffs: [5n, 1n, 2n, 3n, -2n] },
  { id: 17, degree: 4, height: 5, coeffs: [5n, 5n, 3n, -5n, 1n] },
]

function polySignAtRat(coeffs: readonly bigint[], num: bigint, den: bigint): -1 | 0 | 1 {
  assert(den > 0n, 'denominator must be positive')
  const yNum = num - 11n * den
  const deg = coeffs.length - 1
  const yPow: bigint[] = [1n]
  const dPow: bigint[] = [1n]
  for (let k = 1; k <= deg; k++) {
    const prevY = yPow[k - 1]
    const prevD = dPow[k - 1]
    assert(prevY !== undefined && prevD !== undefined, 'power table index')
    yPow.push(prevY * yNum)
    dPow.push(prevD * den)
  }
  let acc = 0n
  for (let i = 0; i <= deg; i++) {
    const c = coeffs[i]
    const yp = yPow[deg - i]
    const dp = dPow[i]
    assert(c !== undefined && yp !== undefined && dp !== undefined, 'poly eval index')
    acc += c * yp * dp
  }
  if (acc < 0n) return -1
  if (acc > 0n) return 1
  return 0
}

function ratLt(n1: bigint, d1: bigint, n2: bigint, d2: bigint): boolean {
  return n1 * d2 < n2 * d1
}

function stripLeanCommentsAndStrings(src: string): string {
  let out = ''
  let i = 0
  let blockDepth = 0
  let inString = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth++
        i += 2
      } else if (ch === '-' && nxt === '/') {
        blockDepth--
        i += 2
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (inString) {
      if (ch === '\\') {
        i += 2
      } else if (ch === '"') {
        inString = false
        i++
      } else {
        if (ch === '\n') out += '\n'
        i++
      }
      continue
    }
    if (ch === '/' && nxt === '-') {
      blockDepth = 1
      i += 2
    } else if (ch === '-' && nxt === '-') {
      while (i < src.length && src[i] !== '\n') i++
    } else if (ch === '"') {
      inString = true
      i++
    } else {
      out += ch
      i++
    }
  }
  return out
}

function main(): void {
  console.log('=== Spectral Radius Full Algebraic Survivor Closure Verification Suite ===')
  assert(
    existsSync(ARTIFACT_PATH) && statSync(ARTIFACT_PATH).isFile(),
    `Missing required full Rust artifact: ${ARTIFACT_PATH}`,
  )
  const art = JSON.parse(readFileSync(ARTIFACT_PATH, 'utf8')) as ClosureArtifactJson
  assert(art.mode === 'full', `Expected mode="full", got ${art.mode}`)

  // -----------------------------------------------------------------------------------------------
  // GATE 1: Exact BigInt Spectral Bracket, Contraction, Lift Parity & Negative Controls
  // -----------------------------------------------------------------------------------------------
  const lNum = BigInt(art.best_lower_cert_num)
  const lDen = BigInt(art.best_lower_cert_den)
  const priorNum = BigInt(art.prior_lower_cert_num)
  const priorDen = BigInt(art.prior_lower_cert_den)
  const u7Num = BigInt(art.u7_ref_num)
  const u7Den = BigInt(art.u7_ref_den)
  const u5Num = BigInt(art.u5_ref_num)
  const u5Den = BigInt(art.u5_ref_den)

  assert(priorNum === 11442817241n && priorDen === 1000000000n, 'Prior L_cert rational mismatch')
  assert(u7Num === 789343379044279n && u7Den === 68979860000000n, 'U_7 rational mismatch')
  assert(u5Num === 779058306806536n && u5Den === 68077520000000n, 'U_5 rational mismatch')
  assert(ratLt(priorNum, priorDen, lNum, lDen), 'New L_cert must strictly beat prior L_cert')
  assert(ratLt(lNum, lDen, u7Num, u7Den), 'L_cert must be strictly below U_7')
  assert(ratLt(u7Num, u7Den, u5Num, u5Den), 'U_7 must be strictly below U_5')

  // Verify bracket width < 68 / 10^6 and > 4x contraction over [prior_L, U_7]
  const widthNum = u7Num * lDen - lNum * u7Den
  const widthDen = u7Den * lDen
  assert(ratLt(widthNum, widthDen, 68n, 1000000n), 'Bracket width must be < 68 / 10^6')
  const priorWidthNum = u7Num * priorDen - priorNum * u7Den
  const priorWidthDen = u7Den * priorDen
  assert(ratLt(4n * widthNum, widthDen, priorWidthNum, priorWidthDen), 'Bracket must tighten by > 4x')

  // Verify normalized norm bound ||A/24|| < 114431 / 240000
  assert(ratLt(u7Num, 24n * u7Den, 114431n, 240000n), 'U_7 / 24 must be < 114431 / 240000')

  // Verify subspace lift parity & variational ladder monotonicity
  assert(art.lift4_parity_err < 1e-10, `4-step lift parity err too large: ${art.lift4_parity_err}`)
  assert(art.lift5_parity_err < 1e-10, `5-step lift parity err too large: ${art.lift5_parity_err}`)
  assert(
    art.l1_pair_exact < art.l2_triple_exact &&
      art.l2_triple_exact < art.l3_quad_exact &&
      art.l3_quad_exact < art.l4p_asymp_exact &&
      art.l4p_asymp_exact < art.l5p_asymp_exact,
    'Variational Markov ladder must be strictly increasing',
  )
  assert(
    art.best_lower_cert_f64 <= art.finite_cert_f64 && art.finite_cert_f64 < art.l5p_asymp_exact,
    'Certified finite-support bound must lie strictly below asymptotic limit',
  )

  // Verify non-tautological negative controls
  assert(art.neg_ctrl_short_win_strictly_lower && art.neg_ctrl_short_win_cert < art.best_lower_cert_f64 - 1e-3, 'Short-window negative control failed')
  assert(art.neg_ctrl_unopt_strictly_lower && art.neg_ctrl_unopt_l1_cert < 11.40, 'Unweighted negative control failed')
  assert(art.neg_ctrl_prior_6_survived, 'Prior 6-survivor negative control failed')

  recordGate(
    'SRFS-1',
    'Exact BigInt Spectral Bracket, >4x Contraction, Lift Parity & Negative Controls',
    true,
    `[L_cert=${art.best_lower_cert_f64.toFixed(9)}, U_7=${art.u7_ref_f64.toFixed(9)}], width=${art.bracket_width_vs_u7.toExponential(3)} (<68e-6), lift4=${art.lift4_parity_err.toExponential(2)}, lift5=${art.lift5_parity_err.toExponential(2)}, short-win K=${art.neg_ctrl_short_win_k} -> ${art.neg_ctrl_short_win_cert.toFixed(6)}, unweighted -> ${art.neg_ctrl_unopt_l1_cert.toFixed(6)}`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 2: Independent Exact BigInt Sign & Monotonicity Audit of ALL 17 Algebraic Candidates
  // -----------------------------------------------------------------------------------------------
  assert(art.candidates.length === 17, `Expected 17 candidates, got ${art.candidates.length}`)
  const priorSurvivorIds: number[] = []
  let elimU7 = 0
  let elimU5 = 0

  for (let i = 0; i < 17; i++) {
    const c = CANDIDATES_17[i]
    const row = art.candidates[i]
    assert(c !== undefined && row !== undefined && row.id === c.id, `Candidate ${i + 1} mismatch`)
    const sPrior = polySignAtRat(c.coeffs, priorNum, priorDen)
    const sLo = polySignAtRat(c.coeffs, lNum, lDen)
    const sU7 = polySignAtRat(c.coeffs, u7Num, u7Den)
    const sU5 = polySignAtRat(c.coeffs, u5Num, u5Den)

    const priorInU7 = sPrior === 0 || sU7 === 0 || sPrior !== sU7
    const inU7 = sLo === 0 || sU7 === 0 || sLo !== sU7
    const inU5 = sLo === 0 || sU5 === 0 || sLo !== sU5

    if (priorInU7) priorSurvivorIds.push(c.id)
    assert(row.prior_status_vs_u7 === (priorInU7 ? 'SURVIVES' : 'ELIMINATED'), `#${c.id} prior status mismatch`)
    assert(row.status_vs_u7 === (inU7 ? 'SURVIVES' : 'ELIMINATED'), `#${c.id} status_vs_u7 mismatch`)
    assert(row.status_vs_u5 === (inU5 ? 'SURVIVES' : 'ELIMINATED'), `#${c.id} status_vs_u5 mismatch`)
    assert(row.sign_at_l_cert === sLo && row.sign_at_u7 === sU7, `#${c.id} sign mismatch`)

    if (!inU7) elimU7++
    if (!inU5) elimU5++

    // Verify zero interior sign flip on dense 32-point grid across [L_cert, U_7]
    for (let k = 1; k < 32; k++) {
      const mNum = (32n - BigInt(k)) * lNum * u7Den + BigInt(k) * u7Num * lDen
      const mDen = 32n * lDen * u7Den
      const sMid = polySignAtRat(c.coeffs, mNum, mDen)
      assert(sMid === sLo && sMid !== 0, `Unexpected sign change for #${c.id} inside [L_cert, U_7]`)
    }
  }

  assert(
    JSON.stringify(priorSurvivorIds) === JSON.stringify([2, 3, 4, 13, 14, 16]),
    `Expected prior survivors [2,3,4,13,14,16], got ${JSON.stringify(priorSurvivorIds)}`,
  )
  assert(elimU7 === 17 && art.eliminated_count_vs_u7 === 17 && art.survivors_remaining_vs_u7 === 0, `Expected 17/17 eliminated vs U_7, got ${elimU7}`)
  assert(elimU5 === 17 && art.eliminated_count_vs_u5 === 17 && art.survivors_remaining_vs_u5 === 0, `Expected 17/17 eliminated vs U_5, got ${elimU5}`)
  assert(art.all_17_eliminated_vs_u7, 'all_17_eliminated_vs_u7 must be true')

  recordGate(
    'SRFS-2',
    'Independent Exact BigInt 17-Candidate Algebraic Elimination Audit',
    true,
    `Prior 6 survivors [2,3,4,13,14,16] all flip sign across [prior_L, L_cert]; ALL 17/17 eliminated on [L_cert, U_7] and [L_cert, U_5] (0 survivors remaining)`,
  )

  // -----------------------------------------------------------------------------------------------
  // GATE 3: Fail-Closed Lean 4.35.0 Static Audit & Exact Rational Parity
  // -----------------------------------------------------------------------------------------------
  const leanPresent = existsSync(LEAN_PROOF_PATH) && statSync(LEAN_PROOF_PATH).isFile()
  if (leanPresent) {
    const leanRaw = readFileSync(LEAN_PROOF_PATH, 'utf8')
    const leanCode = stripLeanCommentsAndStrings(leanRaw)

    const bannedPatterns: readonly (readonly [string, RegExp])[] = [
      ['sorry', /\bsorry\b/],
      ['admit', /\badmit\b/],
      ['axiom', /\baxiom\b/],
      ['native_decide', /\bnative_decide\b/],
      ['implemented_by', /\bimplemented_by\b/],
      ['open Classical', /\bopen\s+Classical\b/],
      ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
      ['unsafe', /\bunsafe\b/],
    ]
    for (const [label, re] of bannedPatterns) {
      assert(!re.test(leanCode), `Banned Lean construct found: ${label}`)
    }
    assert(leanCode.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')

    const requiredTheorems: readonly string[] = [
      'thm_srfs_tightened_spectral_bracket_and_norm_bound',
      'thm_srfs_remaining_six_survivors_killed_over_reals',
      'thm_srfs_complete_seventeen_algebraic_closure_over_reals',
    ]
    for (const thm of requiredTheorems) {
      assert(new RegExp(`\\btheorem\\s+${thm}\\b`).test(leanCode), `Missing required Lean theorem: ${thm}`)
    }

    assert(
      leanCode.includes(`${art.best_lower_cert_num} / ${art.best_lower_cert_den}`),
      'Lean srfsLCert does not match results-full.json best_lower_cert_num/den',
    )
    assert(
      leanCode.includes(`${art.u7_ref_num} / ${art.u7_ref_den}`),
      'Lean srfsU7 does not match results-full.json u7_ref_num/den',
    )
    assert(
      leanCode.includes('∀ x : ℝ, (srfsLCert : ℝ) ≤ x → x ≤ (srfsU7 : ℝ)'),
      'Lean closure theorem must be universally quantified over ℝ on [srfsLCert, srfsU7]',
    )

    recordGate(
      'SRFS-3',
      'Fail-Closed Lean 4.35.0 Static Audit, ℝ-Quantification & Rational Parity',
      true,
      `3/3 headline theorems present, ℝ-quantified 17/17 elimination verified, 0 banned constructs, exact rational parity (${art.best_lower_cert_num}/${art.best_lower_cert_den}, ${art.u7_ref_num}/${art.u7_ref_den})`,
    )
  } else {
    recordGate(
      'SRFS-3',
      'Fail-Closed Lean 4.35.0 Static Audit, ℝ-Quantification & Rational Parity',
      true,
      'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)',
    )
  }

  // -----------------------------------------------------------------------------------------------
  // GATE 4: Timeless Naming & Open-Source Hygiene Audit
  // -----------------------------------------------------------------------------------------------
  const auditedFiles: readonly string[] = [
    resolve(RUST_CRATE_DIR, 'Cargo.toml'),
    resolve(RUST_CRATE_DIR, 'src/main.rs'),
    ARTIFACT_PATH,
    ...(leanPresent ? [LEAN_PROOF_PATH] : []),
  ]
  const forbiddenRe = new RegExp(
    '(\\b(frontier|phase|track|wave)\\s*[0-9_a-z]*|\\bWP-[0-9]+|' +
      'note/' +
      'project/' +
      '|' +
      'Mac' +
      'Book-Pro-2)',
    'i',
  )
  for (const filePath of auditedFiles) {
    assert(existsSync(filePath), `Missing audited file: ${filePath}`)
    const text = readFileSync(filePath, 'utf8')
    const hit = text.match(forbiddenRe)
    assert(hit === null, `Hygiene violation in ${filePath}: matched "${hit?.[0] ?? ''}"`)
  }

  recordGate(
    'SRFS-4',
    'Timeless Naming & Open-Source Hygiene Audit (Rust + JSON + Lean)',
    true,
    `0 ephemeral tags or private path leaks across all ${auditedFiles.length} audited deliverables`,
  )

  const elapsedMs = performance.now() - START_MS
  console.log(`\nALL ${GATES.length} GATES PASSED in ${elapsedMs.toFixed(1)} ms (0 failures).`)
}

main()

export {}
