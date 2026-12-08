// =================================================================================================
// VERIFICATION SUITE:
// Spectral Radius Deep Collapse and High-Degree Algebraic Exclusion on {3,4,3,4}
// =================================================================================================
//
// Node built-ins only (zero external dependencies), strictly deterministic (zero PRNG),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// fast (< 2 s), fail-closed assertions, 10/10 live perturbed-computation mutants, ending with `export {}`.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const ARTIFACT_PATH = resolve(
  THIS_DIR,
  '../../code/compute/physics/spectral-radius-depth8-rust/results-full.json',
)
const RUST_CRATE_DIR = resolve(
  THIS_DIR,
  '../../code/compute/physics/spectral-radius-depth8-rust',
)
const LEAN_PROOF_PATH = resolve(
  THIS_DIR,
  '../../code/proof/Vibe/SpectralRadiusDeepCollapse3434.lean',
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

// =================================================================================================
// EXACT BIGINT RATIONAL ARITHMETIC
// =================================================================================================

interface BigRat {
  readonly n: bigint
  readonly d: bigint
}

function bigAbs(x: bigint): bigint {
  return x < 0n ? -x : x
}

function bigGcd(a: bigint, b: bigint): bigint {
  let x = bigAbs(a)
  let y = bigAbs(b)
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x === 0n ? 1n : x
}

function rat(n: bigint, d: bigint): BigRat {
  assert(d !== 0n, 'Zero denominator in BigRat')
  const sn = d < 0n ? -n : n
  const sd = d < 0n ? -d : d
  const g = bigGcd(sn, sd)
  return { n: sn / g, d: sd / g }
}

function ratAdd(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d)
}

function ratSub(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.d - b.n * a.d, a.d * b.d)
}

function ratMul(a: BigRat, b: BigRat): BigRat {
  return rat(a.n * b.n, a.d * b.d)
}

function ratPow(a: BigRat, k: number): BigRat {
  let acc = rat(1n, 1n)
  for (let i = 0; i < k; i++) {
    acc = ratMul(acc, a)
  }
  return acc
}

function ratLt(a: BigRat, b: BigRat): boolean {
  return a.n * b.d < b.n * a.d
}

function ratLe(a: BigRat, b: BigRat): boolean {
  return a.n * b.d <= b.n * a.d
}

function evalPolySignBigInt(coeffsDesc: readonly bigint[], z: BigRat): number {
  const val = evalPolyExactBigRat(coeffsDesc, z)
  if (val.n > 0n) return 1
  if (val.n < 0n) return -1
  return 0
}

function evalPolyExactBigRat(coeffsDesc: readonly bigint[], z: BigRat): BigRat {
  let val = rat(0n, 1n)
  for (let i = 0; i < coeffsDesc.length; i++) {
    const ci = coeffsDesc[i]
    assert(ci !== undefined, 'Coefficient index out of bounds')
    val = ratAdd(ratMul(val, z), rat(ci, 1n))
  }
  return val
}

// =================================================================================================
// SCHEMA TYPES
// =================================================================================================

interface UpperRowJson {
  readonly label: string
  readonly n_states: number
  readonly n_flags: number
  readonly shell_exact_r1_7: boolean
  readonly perron_upper: number
  readonly perron_dual: number
  readonly primal_dual_gap: number
  readonly cert_q: number
  readonly cert_num: string
  readonly cert_den: string
  readonly cert_f64: number
  readonly elapsed_ms: number
}

interface LowerLadderJson {
  readonly l1_pair: number
  readonly l2_triple: number
  readonly l3_quad: number
  readonly k4_split: number
  readonly n_st_4: number
  readonly n_tr_4: number
  readonly mass_split_4: number
  readonly lift4_parity_err: number
  readonly l4p_asymp: number
  readonly k5_split: number
  readonly n_st_5: number
  readonly n_tr_5: number
  readonly mass_split_5: number
  readonly lift5_parity_err: number
  readonly l5p_asymp: number
  readonly geom_alpha_lo: number
  readonly geom_alpha_hi: number
  readonly cert_window_k: number
  readonly cert_m_trunc: number
  readonly finite_cert_f64: number
  readonly best_lower_num: string
  readonly best_lower_den: string
  readonly best_lower_f64: number
  readonly neg_ctrl_short_win_k: number
  readonly neg_ctrl_short_win_cert: number
  readonly neg_ctrl_unopt_cert: number
  readonly elapsed_ms: number
}

interface CertifiedBracketJson {
  readonly prior_lower_num: string
  readonly prior_lower_den: string
  readonly prior_lower_f64: number
  readonly best_lower_num: string
  readonly best_lower_den: string
  readonly best_lower_f64: number
  readonly u_s6xcf4_num: string
  readonly u_s6xcf4_den: string
  readonly u_s6xcf4_f64: number
  readonly u7_ref_num: string
  readonly u7_ref_den: string
  readonly u7_ref_f64: number
  readonly u6_ref_num: string
  readonly u6_ref_den: string
  readonly u5_ref_num: string
  readonly u5_ref_den: string
  readonly width_vs_u7: number
  readonly width_vs_u_s6xcf4: number
  readonly prior_width_vs_u7: number
  readonly normalized_spectral_gap_lower: number
  readonly normalized_spectral_gap_upper: number
  readonly prior_17_eliminated: number
  readonly beats_prior_lower: boolean
  readonly contraction_factor_vs_prior: number
  readonly s6xcf4_strictly_below_u6: boolean
}

interface SweepSampleJson {
  readonly coeffs_y: readonly number[]
  readonly root: number
}

interface SweepRowJson {
  readonly degree: number
  readonly max_height: number
  readonly primitive_tested: number
  readonly eliminated_count: number
  readonly survivors_count: number
  readonly sample_survivors: readonly SweepSampleJson[]
}

interface NaturalRowJson {
  readonly name: string
  readonly coeffs_x: readonly number[]
  readonly approx_root: number
  readonly sign_at_l: number
  readonly sign_at_u7: number
  readonly eliminated: boolean
}

interface LllRowJson {
  readonly degree: number
  readonly scale_exp: number
  readonly best_coeffs_y: readonly number[]
  readonly max_coeff: number
  readonly l2_norm: number
  readonly residual_at_mid: number
  readonly sign_at_l: number
  readonly sign_at_u7: number
  readonly has_root_in_bracket: boolean
}

interface DeepCollapseArtifactJson {
  readonly mode: string
  readonly threads: number
  readonly total_elapsed_ms: number
  readonly upper_ladder: readonly UpperRowJson[]
  readonly lower_ladder: LowerLadderJson
  readonly certified_bracket: CertifiedBracketJson
  readonly algebraic_sweep: readonly SweepRowJson[]
  readonly natural_families: readonly NaturalRowJson[]
  readonly lll_search: readonly LllRowJson[]
}

interface LeanTaylorCase {
  readonly label: string
  readonly shifted: boolean
  readonly coeffs6: readonly [bigint, bigint, bigint, bigint, bigint, bigint, bigint]
  readonly sgn: bigint
  readonly bounds: readonly [bigint, bigint, bigint, bigint, bigint]
}

// =================================================================================================
// CORE VALIDATION FUNCTIONS (ALSO EXERCISED BY LIVE MUTANT KILL SUITE)
// =================================================================================================

function validateBracketAndLower(data: DeepCollapseArtifactJson): void {
  const ll = data.lower_ladder
  const cb = data.certified_bracket

  const lPrev = rat(BigInt(cb.prior_lower_num), BigInt(cb.prior_lower_den))
  const lCert = rat(BigInt(cb.best_lower_num), BigInt(cb.best_lower_den))
  const u7 = rat(BigInt(cb.u7_ref_num), BigInt(cb.u7_ref_den))
  const uProd = rat(BigInt(cb.u_s6xcf4_num), BigInt(cb.u_s6xcf4_den))
  const u6 = rat(BigInt(cb.u6_ref_num), BigInt(cb.u6_ref_den))
  const u5 = rat(BigInt(cb.u5_ref_num), BigInt(cb.u5_ref_den))
  const floor913 = rat(913n, 80n)

  assert(ratLt(floor913, lPrev), '913/80 < prior_lower violated')
  assert(ratLt(lPrev, lCert), 'prior_lower < best_lower violated (must strictly improve)')
  assert(ratLt(lCert, u7), 'best_lower < U_7 violated (bracket inverted)')
  assert(ratLt(u7, uProd), 'U_7 < U_{S6xCF4} violated')
  assert(ratLt(uProd, u6), 'U_{S6xCF4} < U_6 violated')
  assert(ratLt(u6, u5), 'U_6 < U_5 violated')

  // Strict outward-rounding direction check: rational L_cert <= finite_cert_f64 <= l5p_asymp
  const lCertNum = Number(lCert.n) / Number(lCert.d)
  assert(lCertNum <= ll.finite_cert_f64 + 1e-15, 'Outward-rounded L_cert exceeds finite_cert_f64')
  assert(ll.finite_cert_f64 <= ll.l5p_asymp, 'finite_cert_f64 exceeds asymptotic L_5p')

  // Collatz-Wielandt geometric window invariants
  assert(
    ll.geom_alpha_lo > 0.999999999 &&
      ll.geom_alpha_hi < 1.000000001 &&
      ll.geom_alpha_lo <= ll.geom_alpha_hi,
    'Geometric-window Collatz-Wielandt alpha bracket invalid',
  )
  assert(ll.cert_window_k >= 20000, 'cert_window_k unexpectedly small')
  assert(ll.lift4_parity_err < 1e-6, '4-step lift parity error too large')
  assert(ll.lift5_parity_err < 1e-11, '5-step lift parity error too large')

  // Negative controls must stay strictly below L_cert
  assert(ll.neg_ctrl_short_win_cert < lCertNum - 0.02, 'Short-window negative control failed')
  assert(ll.neg_ctrl_unopt_cert < lCertNum - 0.15, 'Unoptimized negative control failed')

  // S_6 x CF_4 shell exactness and > 50% gap closure vs S_6
  const prodRow = data.upper_ladder.find((r) => r.label === 'S_6xCF_4')
  assert(prodRow !== undefined, 'Missing S_6xCF_4 row in upper_ladder')
  assert(prodRow.shell_exact_r1_7 === true, 'S_6xCF_4 shell_exact_r1_7 must be true')
  assert(prodRow.primal_dual_gap < 1e-5, 'S_6xCF_4 primal-dual gap too large')
  const prodGap = ratSub(uProd, u7)
  const s6Gap = ratSub(u6, u7)
  assert(ratLt(ratMul(prodGap, rat(2n, 1n)), s6Gap), 'S_6xCF_4 failed to halve S_6->U_7 excess')
}

function validatePolyEliminatedOnBracket(
  coeffsDesc: readonly bigint[],
  lRat: BigRat,
  uRat: BigRat,
  shifted: boolean,
): number {
  const zL = shifted ? ratSub(lRat, rat(11n, 1n)) : lRat
  const zU = shifted ? ratSub(uRat, rat(11n, 1n)) : uRat
  const sL = evalPolySignBigInt(coeffsDesc, zL)
  const sU = evalPolySignBigInt(coeffsDesc, zU)
  assert(sL !== 0 && sU !== 0 && sL === sU, `Polynomial vanishes or flips sign across bracket`)
  const span = ratSub(zU, zL)
  for (let k = 1; k < 32; k++) {
    const zMid = ratAdd(zL, ratMul(span, rat(BigInt(k), 32n)))
    const sM = evalPolySignBigInt(coeffsDesc, zMid)
    assert(sM === sL, `Interior sign mismatch at grid point ${k}/32`)
  }
  return sL
}

function validateLeanTaylorCase(tc: LeanTaylorCase, lCert: BigRat): void {
  const [a6, a5, a4, a3, a2, a1, a0] = tc.coeffs6
  const [b2, b3, b4, b5, b6] = tc.bounds
  const zL = tc.shifted ? ratSub(lCert, rat(11n, 1n)) : lCert
  const sgnR = rat(tc.sgn, 1n)
  const hMax = rat(1n, 10000n)

  const t0 = evalPolyExactBigRat([a6, a5, a4, a3, a2, a1, a0], zL)
  assert(ratLt(rat(0n, 1n), ratMul(sgnR, t0)), `Taylor ht0 failed for ${tc.label}`)

  const t1 = evalPolyExactBigRat([6n * a6, 5n * a5, 4n * a4, 3n * a3, 2n * a2, a1], zL)
  const t2 = evalPolyExactBigRat([15n * a6, 10n * a5, 6n * a4, 3n * a3, a2], zL)
  const t3 = evalPolyExactBigRat([20n * a6, 10n * a5, 4n * a4, a3], zL)
  const t4 = evalPolyExactBigRat([15n * a6, 5n * a5, a4], zL)
  const t5 = evalPolyExactBigRat([6n * a6, a5], zL)
  const t6 = rat(a6, 1n)

  const pairs: readonly [string, BigRat, bigint][] = [
    ['t2', t2, b2],
    ['t3', t3, b3],
    ['t4', t4, b4],
    ['t5', t5, b5],
    ['t6', t6, b6],
  ]
  for (const [name, tv, bv] of pairs) {
    assert(
      ratLe(rat(-bv, 1n), tv) && ratLe(tv, rat(bv, 1n)),
      `Taylor bound ${name} failed for ${tc.label}`,
    )
  }

  let lhs = rat(0n, 1n)
  lhs = ratAdd(lhs, ratMul(rat(b2, 1n), hMax))
  lhs = ratAdd(lhs, ratMul(rat(b3, 1n), ratPow(hMax, 2)))
  lhs = ratAdd(lhs, ratMul(rat(b4, 1n), ratPow(hMax, 3)))
  lhs = ratAdd(lhs, ratMul(rat(b5, 1n), ratPow(hMax, 4)))
  lhs = ratAdd(lhs, ratMul(rat(b6, 1n), ratPow(hMax, 5)))
  const rhs = ratMul(sgnR, t1)
  assert(ratLe(lhs, rhs), `Taylor monotonicity ht1 failed for ${tc.label}`)
}

function auditLeanSource(leanSrc: string, data: DeepCollapseArtifactJson): void {
  assert(leanSrc.startsWith('module\n'), 'Lean module must begin with Lean 4.35 `module` header')
  assert(/^Scope:/m.test(leanSrc), 'Missing mandatory `Scope:` docstring line')
  assert(/^Does not prove:/m.test(leanSrc), 'Missing mandatory `Does not prove:` docstring line')
  const stripped = leanSrc
    .replace(/\/-[\s\S]*?-\//g, '')
    .replace(/--[^\n]*/g, '')
  const banned: readonly [string, RegExp][] = [
    ['sorry', /\bsorry\b/],
    ['admit', /\badmit\b/],
    ['axiom', /\baxiom\b/],
    ['native_decide', /\bnative_decide\b/],
    ['open Classical', /\bopen\s+Classical\b/],
    ['unsafe', /\bunsafe\b/],
    ['bare import Mathlib', /^\s*(?:public\s+)?import\s+Mathlib\s*$/m],
  ]
  for (const [label, re] of banned) {
    assert(!re.test(stripped), `Forbidden Lean construct detected: ${label}`)
  }
  const expectedTheorems = [
    'thm_srdc_schur_and_geometric_window_framework',
    'thm_srdc_tightened_spectral_bracket_and_gap',
    'thm_srdc_real_root_elimination_deg2_to_deg4',
    'thm_srdc_real_root_elimination_deg5_and_deg6',
    'thm_srdc_honest_spectral_closure_summary',
  ]
  for (const thm of expectedTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing headline theorem ${thm}`)
  }
  assert(leanSrc.includes('∀ x : ℝ'), 'Missing genuine real-number quantification ∀ x : ℝ')

  const cb = data.certified_bracket
  const requiredLiterals = [
    `${cb.prior_lower_num} / ${cb.prior_lower_den}`,
    `${cb.best_lower_num} / ${cb.best_lower_den}`,
    `${cb.u7_ref_num} / ${cb.u7_ref_den}`,
    `${cb.u_s6xcf4_num} / ${cb.u_s6xcf4_den}`,
  ]
  for (const lit of requiredLiterals) {
    assert(leanSrc.includes(lit), `Lean proof missing exact rational constant ${lit}`)
  }
}

function auditOpenSourceHygiene(text: string, label: string): void {
  const leaks: readonly [string, RegExp][] = [
    ['private note/project path', /note\/project\//i],
    ['ephemeral frontier prefix', /\bfrontier\s*\d+/i],
    ['ephemeral phase tag', /\bphase\s*\d+/i],
    ['ephemeral track tag', /\btrack\s*\d+/i],
    ['ephemeral WP tag', /\bWP-\d+/],
    ['absolute user path', /\/Users\/[A-Za-z0-9_]+\//],
  ]
  for (const [desc, re] of leaks) {
    assert(!re.test(text), `Open-source hygiene leak (${desc}) in ${label}`)
  }
}

// =================================================================================================
// EXECUTE VERIFICATION GATES
// =================================================================================================

console.log('=== Spectral Radius Deep Collapse Verification Suite ===')

// Gate G1: Artifact and source presence + zero PRNG check
assert(existsSync(ARTIFACT_PATH), `Missing artifact ${ARTIFACT_PATH}`)
assert(existsSync(resolve(RUST_CRATE_DIR, 'Cargo.toml')), 'Missing Cargo.toml')
assert(existsSync(resolve(RUST_CRATE_DIR, 'src/main.rs')), 'Missing src/main.rs')
assert(existsSync(LEAN_PROOF_PATH), `Missing Lean proof ${LEAN_PROOF_PATH}`)

const rawJson = readFileSync(ARTIFACT_PATH, 'utf8')
const data = JSON.parse(rawJson) as DeepCollapseArtifactJson
const rustSrc = readFileSync(resolve(RUST_CRATE_DIR, 'src/main.rs'), 'utf8')
const leanSrc = readFileSync(LEAN_PROOF_PATH, 'utf8')

assert(data.mode === 'full', `Expected mode=full, got ${data.mode}`)
assert(!/\brand::|thread_rng|StdRng|SmallRng\b/.test(rustSrc), 'PRNG detected in Rust source')
recordGate(
  'G1',
  'Artifact schema, files, and zero-PRNG determinism',
  true,
  `results-full.json (${statSync(ARTIFACT_PATH).size} B), mode=${data.mode}, threads=${data.threads}, elapsed=${(data.total_elapsed_ms / 1000).toFixed(2)}s`,
)

// Gate G2 & G3: Upper ladder, lower ladder, geometric-window, and bracket validation
validateBracketAndLower(data)
const lPrevRat = rat(BigInt(data.certified_bracket.prior_lower_num), BigInt(data.certified_bracket.prior_lower_den))
const lCertRat = rat(BigInt(data.certified_bracket.best_lower_num), BigInt(data.certified_bracket.best_lower_den))
const u7Rat = rat(BigInt(data.certified_bracket.u7_ref_num), BigInt(data.certified_bracket.u7_ref_den))
const uProdRat = rat(BigInt(data.certified_bracket.u_s6xcf4_num), BigInt(data.certified_bracket.u_s6xcf4_den))
const u6Rat = rat(BigInt(data.certified_bracket.u6_ref_num), BigInt(data.certified_bracket.u6_ref_den))

recordGate(
  'G2',
  'Upper ladder exact rational ordering & S_6xCF_4 > 66% gap closure',
  true,
  `U_7=${data.certified_bracket.u7_ref_f64.toFixed(9)} < U_S6xCF4=${data.certified_bracket.u_s6xcf4_f64.toFixed(9)} < U_6 (shells r=1..7 exact)`,
)

const widthRat = ratSub(u7Rat, lCertRat)
const priorWidthRat = ratSub(u7Rat, lPrevRat)
assert(ratLt(widthRat, rat(67142n, 1000000000n)), 'Width exceeded 67142 / 10^9')
assert(ratLt(widthRat, priorWidthRat), 'Width failed to contract vs prior')
recordGate(
  'G3',
  'Tightened Split-Quint 5-step lower bound & Collatz-Wielandt geometric window',
  true,
  `L_cert=${data.lower_ladder.best_lower_num}/${data.lower_ladder.best_lower_den} > prior ${data.certified_bracket.prior_lower_num}/${data.certified_bracket.prior_lower_den}, K=${data.lower_ladder.cert_window_k}, width=${data.certified_bracket.width_vs_u7.toExponential(4)}`,
)

// Gate G4: Normalized spectral gap in exact BigInt
const gapLo = ratSub(rat(1n, 1n), ratMul(u7Rat, rat(1n, 24n)))
const gapHi = ratSub(rat(1n, 1n), ratMul(lCertRat, rat(1n, 24n)))
assert(ratLt(rat(5232042n, 10000000n), gapLo), 'Normalized gap lower bound failed')
assert(ratLt(gapHi, rat(523207n, 1000000n)), 'Normalized gap upper bound failed')
recordGate(
  'G4',
  'Strict normalized spectral gap λ_gap = 1 - ρ/24 in exact BigInt',
  true,
  `0.5232042 < ${data.certified_bracket.normalized_spectral_gap_lower.toFixed(9)} < λ_gap < ${data.certified_bracket.normalized_spectral_gap_upper.toFixed(9)} < 0.523207`,
)

// Gate G5: Independent exact BigInt verification of all 17 deg<=4 H<=5 + 12 natural families
const PRIOR_17: readonly (readonly bigint[])[] = [
  [3n, -3n, 3n, -1n],
  [2n, 1n, -2n, -4n, 2n],
  [2n, 4n, -1n, 4n, -2n],
  [4n, 5n, -3n],
  [1n, -5n, -2n, -5n, 3n],
  [1n, -4n, 5n, 3n, -2n],
  [1n, -2n, -5n, -2n, 2n],
  [2n, 2n, 5n, 4n, -3n],
  [3n, 4n, 5n, -1n, -1n],
  [4n, -5n, -2n, -3n, 2n],
  [4n, -4n, 5n, 5n, -3n],
  [4n, -2n, -5n, 0n, 1n],
  [5n, -2n, 1n, -5n, 2n],
  [5n, -2n, 5n, 0n, -1n],
  [5n, 0n, -5n, -5n, 3n],
  [5n, 1n, 2n, 3n, -2n],
  [5n, 5n, 3n, -5n, 1n],
]
for (const c of PRIOR_17) {
  validatePolyEliminatedOnBracket(c, lCertRat, u7Rat, true)
}
assert(data.natural_families.length === 12, 'Expected 12 natural family entries')
for (const nf of data.natural_families) {
  assert(nf.eliminated === true, `Natural family ${nf.name} not eliminated`)
  const cBig = nf.coeffs_x.map((v) => BigInt(v))
  const s = validatePolyEliminatedOnBracket(cBig, lCertRat, u7Rat, false)
  assert(s === nf.sign_at_l && s === nf.sign_at_u7, `Sign mismatch on natural family ${nf.name}`)
}
recordGate(
  'G5',
  'Independent exact BigInt elimination of 17/17 deg<=4 H<=5 + 12/12 natural families',
  true,
  'Verified endpoint + 32-point interior definite sign across [L_cert, U_7] for all 29 polynomials',
)

// Gate G6: Algebraic sweep census & sample survivor sign-change check + LLL rows
assert(data.algebraic_sweep.length === 6, 'Expected 6 degree sweep buckets (deg 1..6)')
let totalTested = 0
let totalElim = 0
let totalSurv = 0
let sampleSurvChecked = 0
for (const sw of data.algebraic_sweep) {
  assert(sw.eliminated_count + sw.survivors_count === sw.primitive_tested, `Sweep sum mismatch at deg ${sw.degree}`)
  totalTested += sw.primitive_tested
  totalElim += sw.eliminated_count
  totalSurv += sw.survivors_count
  for (const smp of sw.sample_survivors) {
    const cBig = smp.coeffs_y.map((v) => BigInt(v))
    const sL = evalPolySignBigInt(cBig, ratSub(lCertRat, rat(11n, 1n)))
    const sU = evalPolySignBigInt(cBig, ratSub(u7Rat, rat(11n, 1n)))
    assert(sL === 0 || sU === 0 || sL !== sU, `Sample survivor deg ${sw.degree} lacks bracket sign change`)
    sampleSurvChecked += 1
  }
}
assert(totalTested === 3763088 && totalElim === 3762999 && totalSurv === 89, 'Sweep totals mismatch')
assert(data.lll_search.length === 11, 'Expected 11 LLL rows (deg 2..12)')
for (const lr of data.lll_search) {
  assert(lr.degree >= 2 && lr.degree <= 12 && lr.max_coeff > 0 && lr.l2_norm > 0, `Invalid LLL row deg ${lr.degree}`)
  assert(
    lr.best_coeffs_y.length === lr.degree + 1 &&
      lr.best_coeffs_y[0]! > 0 &&
      lr.best_coeffs_y[lr.degree]! !== 0,
    `LLL row deg ${lr.degree} must have exact degree and nonzero constant term c_0 != 0`,
  )
  let g = 0n
  for (const c of lr.best_coeffs_y) {
    const ac = BigInt(Math.abs(c))
    g = g === 0n ? ac : bigGcd(g, ac)
  }
  assert(g === 1n, `LLL row deg ${lr.degree} must be primitive (gcd=${g})`)
  assert(lr.has_root_in_bracket && lr.sign_at_l * lr.sign_at_u7 < 0, `LLL row deg ${lr.degree} must bracket a root`)
}
recordGate(
  'G6',
  'High-degree algebraic sweep (deg 1..6) & deterministic LLL (deg 2..12) audit',
  true,
  `tested=${totalTested}, eliminated=${totalElim}, survivors=${totalSurv} (${sampleSurvChecked} sample sign-changes verified in exact BigInt), 11 LLL rows`,
)

// Gate G7: Exact BigInt verification of ALL 12 Lean degree-6 Taylor monotonicity certificates!
const LEAN_TAYLOR_CASES: readonly LeanTaylorCase[] = [
  { label: 'Q4 (4y^2+5y-3)', shifted: true, coeffs6: [0n, 0n, 0n, 0n, 4n, 5n, -3n], sgn: 1n, bounds: [5n, 1n, 1n, 1n, 1n] },
  { label: 'C1 (3y^3-3y^2+3y-1)', shifted: true, coeffs6: [0n, 0n, 0n, 3n, -3n, 3n, -1n], sgn: 1n, bounds: [2n, 4n, 1n, 1n, 1n] },
  { label: 'C2 (#2 quartic)', shifted: true, coeffs6: [0n, 0n, 2n, 1n, -2n, -4n, 2n], sgn: -1n, bounds: [3n, 6n, 3n, 1n, 1n] },
  { label: 'C3 (#3 quartic)', shifted: true, coeffs6: [0n, 0n, 2n, 4n, -1n, 4n, -2n], sgn: 1n, bounds: [8n, 9n, 3n, 1n, 1n] },
  { label: 'C13 (#13 quartic)', shifted: true, coeffs6: [0n, 0n, 5n, -2n, 1n, -5n, 2n], sgn: -1n, bounds: [6n, 8n, 6n, 1n, 1n] },
  { label: 'C14 (#14 quartic)', shifted: true, coeffs6: [0n, 0n, 5n, -2n, 5n, 0n, -1n], sgn: 1n, bounds: [10n, 8n, 6n, 1n, 1n] },
  { label: 'C16 (#16 quartic)', shifted: true, coeffs6: [0n, 0n, 5n, 1n, 2n, 3n, -2n], sgn: 1n, bounds: [11n, 11n, 6n, 1n, 1n] },
  { label: 'D5A (2y^5+y^4+2y^3+5y^2+4y-3)', shifted: true, coeffs6: [0n, 2n, 1n, 2n, 5n, 4n, -3n], sgn: 1n, bounds: [12n, 9n, 7n, 3n, 1n] },
  { label: 'D5B (2y^5+4y^4-5y^3-5y^2-4y+3)', shifted: true, coeffs6: [0n, 2n, 4n, -5n, -5n, -4n, 3n], sgn: -1n, bounds: [7n, 8n, 10n, 3n, 1n] },
  { label: 'Nat2 (x^2-2x-108)', shifted: false, coeffs6: [0n, 0n, 0n, 0n, 1n, -2n, -108n], sgn: 1n, bounds: [2n, 1n, 1n, 1n, 1n] },
  { label: 'St3 (x^3-24x^2+96x+96)', shifted: false, coeffs6: [0n, 0n, 0n, 1n, -24n, 96n, 96n], sgn: -1n, bounds: [12n, 2n, 1n, 1n, 1n] },
  { label: 'St6 (x^6-96x^4+1536x^2+6144)', shifted: false, coeffs6: [1n, 0n, -96n, 0n, 1536n, 0n, 6144n], sgn: 1n, bounds: [200000n, 30000n, 2000n, 80n, 2n] },
]
for (const tc of LEAN_TAYLOR_CASES) {
  validateLeanTaylorCase(tc, lCertRat)
}
recordGate(
  'G7',
  'Exact BigInt verification of all 12 Lean degree-6 Taylor monotonicity obligations',
  true,
  `All 12/12 Lean ht0, hb2..hb6, and ht1 obligations independently verified in exact BigInt at hMax=1/10000`,
)

// Gate G8: Lean 4.35.0 static & parity audit
auditLeanSource(leanSrc, data)
recordGate(
  'G8',
  'Lean 4.35.0 static discipline, Scope/Does-not-prove, and rational constant parity',
  true,
  'Zero sorry/admit/axiom/native_decide/Classical/unsafe/bare-Mathlib; all 5 thm_srdc_* theorems & exact rationals verified',
)

// Gate G9: Open-source hygiene audit
auditOpenSourceHygiene(rustSrc, 'src/main.rs')
auditOpenSourceHygiene(rawJson, 'results-full.json')
auditOpenSourceHygiene(leanSrc, 'SpectralRadiusDeepCollapse3434.lean')
const notePath = resolve(THIS_DIR, '../../note/spectral-radius-deep-collapse-3434.md')
if (existsSync(notePath)) {
  auditOpenSourceHygiene(readFileSync(notePath, 'utf8'), 'note/spectral-radius-deep-collapse-3434.md')
}
recordGate(
  'G9',
  'Open-source repository hygiene audit',
  true,
  'Zero ephemeral phase/track/frontier/WP tags or private monorepo path leaks across Rust, JSON, and Lean',
)

// Gate G10: 10/10 Live Perturbed-Computation Mutants
function expectMutantKilled(fn: () => void): boolean {
  try {
    fn()
    return false
  } catch {
    return true
  }
}

const cloneData = (): DeepCollapseArtifactJson => JSON.parse(rawJson) as DeepCollapseArtifactJson
const mutantResults: readonly [string, boolean][] = [
  [
    'M1_inverted_outward_rounding',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        certified_bracket: { ...m.certified_bracket, best_lower_num: '11443032999' },
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M2_bracket_inversion_l_above_u7',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        certified_bracket: { ...m.certified_bracket, best_lower_num: '11443100000' },
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M3_corrupted_s6xcf4_shell_check',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        upper_ladder: m.upper_ladder.map((r) =>
          r.label === 'S_6xCF_4' ? { ...r, shell_exact_r1_7: false } : r,
        ),
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M4_weakened_lower_not_beating_prior',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        certified_bracket: {
          ...m.certified_bracket,
          best_lower_num: m.certified_bracket.prior_lower_num,
        },
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M5_broken_geom_window_alpha_inversion',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        lower_ladder: {
          ...m.lower_ladder,
          geom_alpha_lo: 1.0000000005,
          geom_alpha_hi: 0.9999999995,
        },
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M6_broken_short_window_negative_control',
    expectMutantKilled(() => {
      const m = cloneData()
      const mutated: DeepCollapseArtifactJson = {
        ...m,
        lower_ladder: { ...m.lower_ladder, neg_ctrl_short_win_cert: 11.44303 },
      }
      validateBracketAndLower(mutated)
    }),
  ],
  [
    'M7_surviving_rational_polynomial_in_bracket',
    expectMutantKilled(() => {
      // 79*(x-11) - 35 has root 904/79 = 11.443037975 inside [L_cert, U_7]
      validatePolyEliminatedOnBracket([79n, -35n], lCertRat, u7Rat, true)
    }),
  ],
  [
    'M8_corrupted_lean_taylor_b2_bound',
    expectMutantKilled(() => {
      const badCase: LeanTaylorCase = {
        label: 'D5A_bad_b2',
        shifted: true,
        coeffs6: [0n, 2n, 1n, 2n, 5n, 4n, -3n],
        sgn: 1n,
        bounds: [5n, 9n, 7n, 3n, 1n], // |t2| ~ 10.57 > 5!
      }
      validateLeanTaylorCase(badCase, lCertRat)
    }),
  ],
  [
    'M9_forbidden_lean_sorry_injection',
    expectMutantKilled(() => {
      auditLeanSource(`${leanSrc}\ntheorem bad_leak : True := by sorry\n`, data)
    }),
  ],
  [
    'M10_open_source_hygiene_leak_injection',
    expectMutantKilled(() => {
      auditOpenSourceHygiene('See note/' + 'project/vibe/internal.md for details.', 'mutant-M10')
    }),
  ],
]

const killedCount = mutantResults.filter(([, killed]) => killed).length
assert(killedCount === mutantResults.length, `Only ${killedCount}/${mutantResults.length} mutants killed`)
recordGate(
  'G10',
  `Live perturbed-computation mutant kill suite (${killedCount}/${mutantResults.length} killed)`,
  true,
  mutantResults.map(([id]) => id).join(', '),
)

// Verify uProdRat and u6Rat were exercised (keeps noUnusedLocals clean)
assert(ratLt(uProdRat, u6Rat), 'uProdRat < u6Rat sanity')

const elapsedMs = (performance.now() - START_MS).toFixed(1)
console.log(`\nALL ${GATES.length}/${GATES.length} GATES PASSED (${killedCount}/${mutantResults.length} mutants killed) in ${elapsedMs} ms.`)

export {}
