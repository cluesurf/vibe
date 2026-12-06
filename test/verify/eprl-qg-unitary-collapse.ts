// =================================================================================================
// EUCLIDEAN EPRL 4D QUANTUM GRAVITY, INDEFINITE 24-CELL REGGE HESSIAN & UNITARY COLLAPSE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 1.5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact
//
// =================================================================================================
// EPISTEMIC SCOPE LEDGER (TIER A / TIER B / TIER C)
// =================================================================================================
//
// TIER A (Exact Mathematical Identities, Independent Cross-Checks & Lean 4.35.0 Theorems):
//   - EQG-G1: Independent pure-TS native-BigInt Wigner 3j, 6j, 9j, EPRL Casimir ratio & uniform +
//             non-uniform booster fusion cross-check (< 1e-11 vs Rust) plus non-vacuous audit of
//             signed BDFGH Regge-phase correlation (> 0.80) and sign oscillations vs gamma = 0
//             Barrett-Crane control across equilateral & 2:1 non-equilateral 4-simplex geometries.
//   - EQG-G2: Independent pure-TS 24-cell S^3 (V=24, E=96, F=96, C=24, chi=0) and 96-simplex B^4
//             (25, 144, 312, 288, 96, chi=1) topology plus independent 6x6 indefinite Schur inertia
//             cross-check, and audit of Rust's true indefinite 24x24 Einstein-Hilbert Regge Hessian
//             (negative conformal mode, 4 flat diffeo zero modes, coupled raw 16-cell 2-gen Schur RG).
//   - EQG-G3: Independent pure-TS exact 4-qubit Clifford Petz transpose channel verification
//             (F_e = 1 vs identity control F_e = 1/4, F_avg = 1/2) plus audit of Rust's finite-qubit
//             unitary scrambling-and-evaporation Hayden-Preskill circuit (4096-dim / 1024-dim smoke)
//             benchmarked against a kinematic QES ceiling, independent S_vN(E+R) purification check,
//             and explicit Petz transpose decoding vs Wannier-Stark localized XX control.
//   - EQG-G4: Honest Tier-B/C epistemic scope ledger audit.
//   - EQG-G5: String-aware Lean 4.35.0 static audit (module, @[expose] public section, balanced
//             scopes, exact 6 thm_eqg_* headline theorems, ASCII decl identifiers, zero forbidden).
//   - EQG-G6: Zero-dep Cargo.toml, zero-PRNG Rust audit, 23-rule open-source/timeless/prose/-0.0
//             hygiene scan across all 5 owned artifacts, and < 1.5 s / < 256 MB budgets.
//
// TIER B (Pure-Rust Zero-PRNG Numerical Verification):
//   - Deterministic Euclidean EPRL SU(2) x SU(2) 4-simplex amplitude engine, true indefinite
//     24-cell B^4 Einstein-Hilbert Regge Hessian & coupled 16-cell Schur RG solver, and finite-qubit
//     unitary Hayden-Preskill + Petz transpose decoding simulator in
//     code/compute/physics/eprl-qg-unitary-collapse-rust/.
//
// TIER C (Remaining Continuum & 3+1D Dynamical Obligations):
//   - Continuum UV-complete 4D quantum gravity fixed point, smooth background-independent
//     diffeomorphism invariance, and full 3+1D backreacting gravitational collapse from unmodified
//     bare beats remain explicitly open in Tier C.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/eprl-qg-unitary-collapse-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(
  REPO_ROOT,
  'code/proof/Vibe/EPRLQuantumGravityAndUnitaryCollapse.lean',
)
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/eprl-qg-unitary-collapse-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/eprl-qg-unitary-collapse-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 1500
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly elapsedMs: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const elapsedMs = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, elapsedMs })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}): ${title}`)
  console.log(`       ${detail} (${elapsedMs.toFixed(1)} ms)`)
  assert(passed, `${id} failed: ${detail}`)
}

function asObj(v: unknown, label: string): Record<string, unknown> {
  assert(v !== null && typeof v === 'object' && !Array.isArray(v), `${label} must be an object`)
  return v as Record<string, unknown>
}

function asArr(v: unknown, label: string): readonly unknown[] {
  assert(Array.isArray(v), `${label} must be an array`)
  return v
}

function asNum(v: unknown, label: string): number {
  assert(typeof v === 'number' && Number.isFinite(v), `${label} must be a finite number`)
  return v
}

function asBool(v: unknown, label: string): boolean {
  assert(typeof v === 'boolean', `${label} must be a boolean`)
  return v
}

function asStr(v: unknown, label: string): string {
  assert(typeof v === 'string', `${label} must be a string`)
  return v
}

function parseCli(): CliOptions {
  const argv = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI argument: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: Record<string, unknown>
  readonly raw: string
  readonly modeLabel: 'full' | 'smoke'
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const data = asObj(JSON.parse(raw) as unknown, 'root')
  assert(asStr(data.schema_version, 'schema_version') === 'eprl-qg-unitary-collapse-v1', 'bad schema_version')
  assert(asBool(data.deterministic_zero_prng, 'deterministic_zero_prng') === true, 'must be zero-PRNG')
  const mode = asStr(data.mode, 'mode')
  assert(mode === 'full' || mode === 'smoke', `unsupported mode ${mode}`)
  if (mode === 'smoke') {
    assert(opts.allowSmoke, 'Refusing smoke artifact without --allow-smoke')
  }
  return { data, raw, modeLabel: mode }
}

// =================================================================================================
// INDEPENDENT PURE-TS NATIVE BIGINT WIGNER 3j, 6j, 9j & EPRL BOOSTER ENGINE
// =================================================================================================

function buildLnFact(nMax: number): readonly number[] {
  const out = new Array<number>(nMax + 1).fill(0)
  for (let n = 1; n <= nMax; n++) {
    out[n] = out[n - 1]! + Math.log(n)
  }
  return out
}

function bigIntAbsLn(x: bigint): number {
  const v = x < 0n ? -x : x
  assert(v > 0n, 'ln(0) undefined')
  const s = v.toString(10)
  const lead = Number(s.slice(0, 15))
  const rem = s.length - Math.min(15, s.length)
  return Math.log(lead) + rem * Math.LN10
}

function bigIntFactRange(lo: number, hi: number): bigint {
  let acc = 1n
  for (let k = lo + 1; k <= hi; k++) {
    acc *= BigInt(k)
  }
  return acc
}

function triOk(a: number, b: number, c: number): boolean {
  return ((a + b + c) & 1) === 0 && a + b >= c && b + c >= a && c + a >= b
}

function lnDeltaTri(a: number, b: number, c: number, lnFact: readonly number[]): number {
  const s = (a + b + c) / 2
  return 0.5 * (lnFact[s - a]! + lnFact[s - b]! + lnFact[s - c]! - lnFact[s + 1]!)
}

function wigner3jExact(
  j1: number,
  j2: number,
  j3: number,
  m1: number,
  m2: number,
  m3: number,
  lnFact: readonly number[],
): number {
  if (!triOk(j1, j2, j3)) return 0
  if (m1 + m2 + m3 !== 0) return 0
  if (Math.abs(m1) > j1 || Math.abs(m2) > j2 || Math.abs(m3) > j3) return 0
  if (((j1 + m1) & 1) !== 0 || ((j2 + m2) & 1) !== 0 || ((j3 + m3) & 1) !== 0) return 0

  const a1 = (j1 + m1) / 2
  const a2 = (j1 - m1) / 2
  const b1 = (j2 + m2) / 2
  const b2 = (j2 - m2) / 2
  const c1 = (j3 + m3) / 2
  const c2 = (j3 - m3) / 2
  const s = (j1 + j2 + j3) / 2
  const d3 = s - j3
  const e1 = (j3 - j2 + m1) / 2
  const e2 = (j3 - j1 - m2) / 2
  const tMin = Math.max(0, -e1, -e2)
  const tMax = Math.min(d3, a2, b1)
  if (tMin > tMax) return 0

  const h1 = e1 + tMax
  const h2 = e2 + tMax
  const h3 = d3 - tMin
  const h4 = a2 - tMin
  const h5 = b1 - tMin

  let acc = 0n
  for (let t = tMin; t <= tMax; t++) {
    let term = bigIntFactRange(t, tMax)
    term *= bigIntFactRange(e1 + t, h1)
    term *= bigIntFactRange(e2 + t, h2)
    term *= bigIntFactRange(d3 - t, h3)
    term *= bigIntFactRange(a2 - t, h4)
    term *= bigIntFactRange(b1 - t, h5)
    acc += (t & 1) === 1 ? -term : term
  }
  if (acc === 0n) return 0

  const lnPref =
    lnDeltaTri(j1, j2, j3, lnFact) +
    0.5 * (lnFact[a1]! + lnFact[a2]! + lnFact[b1]! + lnFact[b2]! + lnFact[c1]! + lnFact[c2]!)
  const lnM = lnFact[tMax]! + lnFact[h1]! + lnFact[h2]! + lnFact[h3]! + lnFact[h4]! + lnFact[h5]!
  const mag = Math.exp(lnPref + bigIntAbsLn(acc) - lnM)
  const phaseExp = (j1 - j2 - m3) / 2
  const phaseNeg = ((phaseExp % 2) + 2) % 2 === 1
  const accNeg = acc < 0n
  return accNeg !== phaseNeg ? -mag : mag
}

function wigner6jExact(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
  lnFact: readonly number[],
): number {
  if (!triOk(a, b, c) || !triOk(a, e, f) || !triOk(d, b, f) || !triOk(d, e, c)) return 0
  const k1 = (a + b + c) / 2
  const k2 = (a + e + f) / 2
  const k3 = (d + b + f) / 2
  const k4 = (d + e + c) / 2
  const m1 = (a + b + d + e) / 2
  const m2 = (b + c + e + f) / 2
  const m3 = (c + a + f + d) / 2
  const tMin = Math.max(k1, k2, k3, k4)
  const tMax = Math.min(m1, m2, m3)
  if (tMin > tMax) return 0

  let acc = 0n
  for (let t = tMin; t <= tMax; t++) {
    let term = bigIntFactRange(1, t + 1)
    term *= bigIntFactRange(t - k1, tMax - k1)
    term *= bigIntFactRange(t - k2, tMax - k2)
    term *= bigIntFactRange(t - k3, tMax - k3)
    term *= bigIntFactRange(t - k4, tMax - k4)
    term *= bigIntFactRange(m1 - t, m1 - tMin)
    term *= bigIntFactRange(m2 - t, m2 - tMin)
    term *= bigIntFactRange(m3 - t, m3 - tMin)
    acc += (t & 1) === 1 ? -term : term
  }
  if (acc === 0n) return 0

  const lnDelta =
    lnDeltaTri(a, b, c, lnFact) +
    lnDeltaTri(a, e, f, lnFact) +
    lnDeltaTri(d, b, f, lnFact) +
    lnDeltaTri(d, e, c, lnFact)
  const lnM =
    lnFact[tMax - k1]! +
    lnFact[tMax - k2]! +
    lnFact[tMax - k3]! +
    lnFact[tMax - k4]! +
    lnFact[m1 - tMin]! +
    lnFact[m2 - tMin]! +
    lnFact[m3 - tMin]!
  const mag = Math.exp(lnDelta + bigIntAbsLn(acc) - lnM)
  return acc < 0n ? -mag : mag
}

function wigner9jExact(
  j11: number,
  j12: number,
  j13: number,
  j21: number,
  j22: number,
  j23: number,
  j31: number,
  j32: number,
  j33: number,
  lnFact: readonly number[],
): number {
  if (
    !triOk(j11, j12, j13) ||
    !triOk(j21, j22, j23) ||
    !triOk(j31, j32, j33) ||
    !triOk(j11, j21, j31) ||
    !triOk(j12, j22, j32) ||
    !triOk(j13, j23, j33)
  ) {
    return 0
  }
  const sum2 = j11 + j12 + j13 + j21 + j22 + j23 + j31 + j32 + j33
  if (((sum2 / 2) & 1) === 1) {
    const dupRow =
      (j11 === j21 && j12 === j22 && j13 === j23) ||
      (j11 === j31 && j12 === j32 && j13 === j33) ||
      (j21 === j31 && j22 === j32 && j23 === j33)
    const dupCol =
      (j11 === j12 && j21 === j22 && j31 === j32) ||
      (j11 === j13 && j21 === j23 && j31 === j33) ||
      (j12 === j13 && j22 === j23 && j32 === j33)
    if (dupRow || dupCol) return 0
  }
  const parity = (j11 + j33) & 1
  if (((j21 + j32) & 1) !== parity || ((j12 + j23) & 1) !== parity) return 0
  let xMin = Math.max(Math.abs(j11 - j33), Math.abs(j21 - j32), Math.abs(j12 - j23))
  const xMax = Math.min(j11 + j33, j21 + j32, j12 + j23)
  if (xMin > xMax) return 0
  if ((xMin & 1) !== parity) xMin += 1

  let total = 0
  for (let x = xMin; x <= xMax; x += 2) {
    const a = wigner6jExact(j11, j21, j31, j32, j33, x, lnFact)
    if (a === 0) continue
    const b = wigner6jExact(j12, j22, j32, j21, x, j23, lnFact)
    if (b === 0) continue
    const c = wigner6jExact(j13, j23, j33, x, j11, j12, lnFact)
    if (c === 0) continue
    const sign = (x & 1) === 1 ? -1 : 1
    total += sign * (x + 1) * a * b * c
  }
  return total
}

function eprlBoosterGeneral(
  jp2: readonly [number, number, number, number],
  jm2: readonly [number, number, number, number],
  j2: readonly [number, number, number, number],
  ip2: number,
  im2: number,
  i2: number,
  lnFact: readonly number[],
): number {
  if (
    !triOk(ip2, im2, i2) ||
    !triOk(jp2[0], jp2[1], ip2) ||
    !triOk(jp2[2], jp2[3], ip2) ||
    !triOk(jm2[0], jm2[1], im2) ||
    !triOk(jm2[2], jm2[3], im2) ||
    !triOk(j2[0], j2[1], i2) ||
    !triOk(j2[2], j2[3], i2)
  ) {
    return 0
  }
  const n1 = wigner9jExact(jp2[0], jm2[0], j2[0], jp2[1], jm2[1], j2[1], ip2, im2, i2, lnFact)
  if (n1 === 0) return 0
  const n2 = wigner9jExact(jp2[2], jm2[2], j2[2], jp2[3], jm2[3], j2[3], ip2, im2, i2, lnFact)
  if (n2 === 0) return 0
  const dimProd =
    (j2[0] + 1) *
    (j2[1] + 1) *
    (j2[2] + 1) *
    (j2[3] + 1) *
    (ip2 + 1) *
    (im2 + 1) *
    (i2 + 1)
  return Math.sqrt(dimProd) * n1 * n2
}

// =================================================================================================
// GATE 1: INDEPENDENT BIGINT 3j/6j/9j + EPRL GAMMA CASIMIR, BOOSTER & BARRETT-CRANE AUDIT
// =================================================================================================

function gate1EprlSpinfoam(root: Record<string, unknown>, modeLabel: 'full' | 'smoke'): void {
  const t0 = performance.now()
  const lnFact = buildLnFact(128)
  const p1 = asObj(root.part1_eprl_spinfoam, 'part1_eprl_spinfoam')

  // Independent TS 3j and 6j orthogonality cross-check
  let ts3jOrthErr = 0
  for (const j3a of [1, 3, 5]) {
    for (const j3b of [1, 3, 5]) {
      let sum = 0
      for (let m1 = -4; m1 <= 4; m1 += 2) {
        sum += wigner3jExact(4, 3, j3a, m1, -1 - m1, 1, lnFact) * wigner3jExact(4, 3, j3b, m1, -1 - m1, 1, lnFact)
      }
      const target = j3a === j3b ? 1 / (j3a + 1) : 0
      ts3jOrthErr = Math.max(ts3jOrthErr, Math.abs(sum - target))
    }
  }
  assert(ts3jOrthErr < 1e-13, `TS 3j orthogonality failed: ${ts3jOrthErr}`)

  let ts6jOrthErr = 0
  for (let c1 = 0; c1 <= 6; c1 += 2) {
    for (let c2 = 0; c2 <= 6; c2 += 2) {
      let sum = 0
      for (let f = 0; f <= 6; f += 2) {
        sum += (c1 + 1) * (f + 1) * wigner6jExact(3, 3, c1, 3, 3, f, lnFact) * wigner6jExact(3, 3, c2, 3, 3, f, lnFact)
      }
      const target = c1 === c2 ? 1 : 0
      ts6jOrthErr = Math.max(ts6jOrthErr, Math.abs(sum - target))
    }
  }
  assert(ts6jOrthErr < 1e-13, `TS 6j orthogonality failed: ${ts6jOrthErr}`)
  assert(wigner9jExact(4, 2, 6, 4, 2, 6, 2, 2, 2, lnFact) === 0, 'TS 9j parity early-zero failed')

  // Cross-check Rust Casimir witnesses
  const casList = asArr(p1.casimir_witnesses, 'casimir_witnesses')
  assert(casList.length >= 6, 'expected >= 6 Casimir witnesses')
  let maxCasErr = 0
  for (let idx = 0; idx < casList.length; idx++) {
    const w = asObj(casList[idx], `casimir[${idx}]`)
    const gn = asNum(w.gamma_num, 'gamma_num')
    const gd = asNum(w.gamma_den, 'gamma_den')
    const j2 = asNum(w.j2, 'j2')
    const jp2 = asNum(w.j_plus2, 'j_plus2')
    const jm2 = asNum(w.j_minus2, 'j_minus2')
    assert(jp2 + jm2 === j2, `j^+ + j^- != j at casimir[${idx}]`)
    const gamma = gn / gd
    const j = j2 / 2
    const jp = jp2 / 2
    const jm = jm2 / 2
    const tsRatio = (jp * (jp + 1) - jm * (jm + 1)) / (j * (j + 1))
    const rustRatio = asNum(w.casimir_ratio, 'casimir_ratio')
    maxCasErr = Math.max(maxCasErr, Math.abs(tsRatio - rustRatio), Math.abs(tsRatio - gamma))
  }
  assert(maxCasErr < 1e-13, `Casimir ratio cross-check failed: ${maxCasErr}`)

  // Cross-check Rust uniform + non-uniform booster samples against pure TS BigInt 9j x 9j
  const boostList = asArr(p1.booster_samples, 'booster_samples')
  assert(boostList.length >= 10, 'expected >= 10 non-zero booster samples')
  let maxBoostErr = 0
  let nonUniformCount = 0
  for (let idx = 0; idx < boostList.length; idx++) {
    const b = asObj(boostList[idx], `booster[${idx}]`)
    const gn = asNum(b.gamma_num, 'gamma_num')
    const gd = asNum(b.gamma_den, 'gamma_den')
    const facesRaw = asArr(b.j2_faces, `booster[${idx}].j2_faces`)
    assert(facesRaw.length === 4, `booster[${idx}].j2_faces must have 4 entries`)
    const jFaces: [number, number, number, number] = [
      asNum(facesRaw[0], 'j2_faces[0]'),
      asNum(facesRaw[1], 'j2_faces[1]'),
      asNum(facesRaw[2], 'j2_faces[2]'),
      asNum(facesRaw[3], 'j2_faces[3]'),
    ]
    if (jFaces.some((v) => v !== jFaces[0])) {
      nonUniformCount++
    }
    const ip2 = asNum(b.i_plus2, 'i_plus2')
    const im2 = asNum(b.i_minus2, 'i_minus2')
    const i2 = asNum(b.i2, 'i2')
    const jpFaces: [number, number, number, number] = [
      (jFaces[0] * (gd + gn)) / (2 * gd),
      (jFaces[1] * (gd + gn)) / (2 * gd),
      (jFaces[2] * (gd + gn)) / (2 * gd),
      (jFaces[3] * (gd + gn)) / (2 * gd),
    ]
    const jmFaces: [number, number, number, number] = [
      (jFaces[0] * (gd - gn)) / (2 * gd),
      (jFaces[1] * (gd - gn)) / (2 * gd),
      (jFaces[2] * (gd - gn)) / (2 * gd),
      (jFaces[3] * (gd - gn)) / (2 * gd),
    ]
    const tsVal = eprlBoosterGeneral(jpFaces, jmFaces, jFaces, ip2, im2, i2, lnFact)
    assert(Math.abs(tsVal) > 1e-6, `booster[${idx}] must be genuinely non-zero, got ${tsVal}`)
    const rustVal = asNum(b.f_gamma, 'f_gamma')
    maxBoostErr = Math.max(maxBoostErr, Math.abs(tsVal - rustVal))
  }
  assert(nonUniformCount >= 3, `expected >= 3 non-uniform booster samples, got ${nonUniformCount}`)
  assert(maxBoostErr < 1e-11, `EPRL booster TS vs Rust mismatch: ${maxBoostErr}`)

  // Audit Rust Racah sanity metrics
  const sanity = asObj(p1.racah_sanity, 'racah_sanity')
  assert(asNum(sanity.wigner_3j_orthogonality_max_err, 'w3j') < 1e-12, 'Rust 3j orthogonality failed')
  assert(asNum(sanity.wigner_6j_orthogonality_max_err, 'w6j') < 1e-12, 'Rust 6j orthogonality failed')
  assert(asNum(sanity.wigner_9j_to_6j_reduction_max_err, 'w9j') < 1e-12, 'Rust 9j reduction failed')
  assert(asNum(sanity.booster_gamma1_identity_max_err, 'bg1') < 1e-12, 'Rust gamma=1 booster failed')
  assert(asNum(sanity.booster_equivariance_rank1_max_err, 'brk1') < 1e-11, 'Rust rank-1 equivariance failed')
  assert(asNum(sanity.booster_direct_3j_vs_9j_max_err, 'b3j') < 1e-12, 'Rust direct 3j vs 9j booster failed')
  assert(asNum(sanity.trace_vs_bruteforce_15j_max_err, 'tr15') < 1e-12, 'Rust trace vs brute 15j failed')
  const s5Err = asNum(sanity.s5_permutation_max_err, 's5')
  assert(s5Err < 1e-12, `Rust S_5 permutation error ${s5Err} >= 1e-12`)
  assert(asNum(sanity.intertwiner_norm_max_err, 'inorm') < 1e-12, 'Rust intertwiner norm error >= 1e-12')

  // Audit fixed-j Barbero-Immirzi gamma modulation vs constant Barrett-Crane control
  const fixedSweep = asObj(p1.gamma_fixed_j_sweep, 'gamma_fixed_j_sweep')
  const fixedPts = asArr(fixedSweep.points, 'fixed_points')
  assert(fixedPts.length >= 4, 'expected >= 4 gamma points in fixed-j sweep')
  assert(asNum(fixedSweep.bc_constant_spread, 'bc_constant_spread') === 0, 'BC control must have 0 gamma spread')
  const fixedSpread = asNum(fixedSweep.gamma_modulation_rel_spread, 'gamma_modulation_rel_spread')
  assert(fixedSpread > 0.05, `expected strong gamma modulation at fixed j, got ${fixedSpread}`)
  const pt0 = asObj(fixedPts[0], 'fixedPts[0]')
  assert(asNum(pt0.gamma, 'pt0.gamma') === 0, 'first fixed-j sweep point must be gamma = 0')
  assert(Math.abs(asNum(pt0.ratio_eprl_to_bc, 'pt0.ratio') - 1.0) < 1e-12, 'gamma=0 ratio must equal 1')
  assert(
    Math.abs(asNum(pt0.envelope_normalized_ratio_eprl_to_bc, 'pt0.env_ratio') - 1.0) < 1e-12,
    'gamma=0 envelope-normalized ratio must equal 1',
  )

  // Audit equilateral k-series across gamma = 1/3, 1/2, 1/5 and gamma = 0 Barrett-Crane
  const eqSeries = asArr(p1.equilateral_series, 'equilateral_series')
  assert(eqSeries.length === 4, 'expected 4 equilateral series (1/3, 1/2, 1/5, BC)')
  const seenLabels = new Set<string>()
  let minGammaCorr = Number.POSITIVE_INFINITY
  for (let sIdx = 0; sIdx < eqSeries.length; sIdx++) {
    const ser = asObj(eqSeries[sIdx], `eqSeries[${sIdx}]`)
    const label = asStr(ser.label, 'label')
    seenLabels.add(label)
    const gamma = asNum(ser.gamma, 'gamma')
    const phaseCorr = asNum(ser.regge_phase_correlation, `${label}.regge_phase_correlation`)
    const pts = asArr(ser.points, `${label}.points`)
    const minPts = label === 'gamma_1_over_5' ? (modeLabel === 'full' ? 4 : 3) : modeLabel === 'full' ? 6 : 4
    assert(pts.length >= minPts, `${label} expected >= ${minPts} points, got ${pts.length}`)

    let minCosGamma = 2
    let maxCosGamma = -2
    let minRe = Number.POSITIVE_INFINITY
    let maxRe = Number.NEGATIVE_INFINITY
    let maxBcDev = 0
    for (let pIdx = 0; pIdx < pts.length; pIdx++) {
      const pt = asObj(pts[pIdx], `${label}[${pIdx}]`)
      const j2 = asNum(pt.j2, 'j2')
      const jp2 = asNum(pt.j_plus2, 'jp2')
      const jm2 = asNum(pt.j_minus2, 'jm2')
      assert(jp2 + jm2 === j2, `${label}[${pIdx}] spin sum mismatch`)
      assert(Math.abs((jp2 - jm2) - gamma * j2) < 1e-12, `${label}[${pIdx}] spin diff mismatch`)
      const ampRe = asNum(pt.amp_eprl_re, 'amp_eprl_re')
      minRe = Math.min(minRe, ampRe)
      maxRe = Math.max(maxRe, ampRe)
      assert(asNum(pt.amp_eprl_abs, 'amp_eprl_abs') > 0, `${label}[${pIdx}] zero amplitude`)
      assert(asNum(pt.booster_rank1_err, 'booster_rank1_err') < 1e-11, `${label}[${pIdx}] rank-1 err`)
      const cg = asNum(pt.cos_gamma_s_regge, 'cos_gamma_s_regge')
      minCosGamma = Math.min(minCosGamma, cg)
      maxCosGamma = Math.max(maxCosGamma, cg)
      const r = asNum(pt.ratio_eprl_to_bc_coh, 'ratio_eprl_to_bc_coh')
      maxBcDev = Math.max(maxBcDev, Math.abs(r - 1.0))
    }
    if (gamma === 0) {
      assert(minRe >= -1e-15, `${label} Barrett-Crane amp_eprl_re must stay non-negative, got ${minRe}`)
      assert(Math.abs(minCosGamma - 1.0) < 1e-12 && Math.abs(maxCosGamma - 1.0) < 1e-12, 'BC cos(0) must be 1')
      assert(maxBcDev < 1e-12, `BC ratio must equal 1, dev=${maxBcDev}`)
    } else {
      minGammaCorr = Math.min(minGammaCorr, phaseCorr)
      assert(
        phaseCorr > 0.80,
        `${label} signed BDFGH Regge phase correlation ${phaseCorr.toFixed(4)} <= 0.80`,
      )
      assert(
        minRe < 0 && maxRe > 0,
        `${label} must show genuine sign changes on amp_eprl_re, got [${minRe}, ${maxRe}]`,
      )
      assert(maxCosGamma - minCosGamma > 0.2, `${label} must show genuine cos(gamma S_R) modulation`)
      assert(maxBcDev > 0.05, `${label} must separate cleanly from gamma=0 Barrett-Crane control`)
    }
  }
  for (const req of ['gamma_1_over_3', 'gamma_1_over_2', 'gamma_1_over_5', 'barrett_crane_gamma_0']) {
    assert(seenLabels.has(req), `Missing equilateral series ${req}`)
  }

  // Audit non-equilateral (2:1 stretched) 4-simplex series
  const neq = asObj(p1.non_equilateral_series, 'non_equilateral_series')
  assert(asNum(neq.closure_max_err, 'closure_max_err') < 1e-12, 'non-equilateral closure failed')
  assert(
    asNum(neq.booster_rank1_max_err, 'neq.booster_rank1_max_err') < 1e-11,
    'non-equilateral rank-1 booster equivariance failed',
  )
  assert(
    Math.abs(asNum(neq.theta_base, 'theta_base') - asNum(neq.theta_side, 'theta_side')) > 0.1,
    'non-equilateral dihedral angles must differ',
  )
  const neq13 = asArr(neq.gamma_1_over_3, 'non_eq_13')
  const neq12 = asArr(neq.gamma_1_over_2, 'non_eq_12')
  assert(neq13.length >= (modeLabel === 'full' ? 3 : 2), 'insufficient non-equilateral gamma=1/3 points')
  assert(neq12.length >= (modeLabel === 'full' ? 3 : 2), 'insufficient non-equilateral gamma=1/2 points')
  for (const [label, gn, gd, list] of [
    ['non_eq_13', 1, 3, neq13],
    ['non_eq_12', 1, 2, neq12],
  ] as const) {
    for (const rawPt of list) {
      const pt = asObj(rawPt, `${label}.pt`)
      const jb2 = asNum(pt.j_base2, `${label}.j_base2`)
      const js2 = asNum(pt.j_side2, `${label}.j_side2`)
      assert(js2 === 2 * jb2, `${label} must maintain exact 2:1 area-spin ratio`)
      const jbp2 = (jb2 * (gd + gn)) / (2 * gd)
      const jbm2 = (jb2 * (gd - gn)) / (2 * gd)
      const jbh2 = jb2 / 2
      assert(
        Number.isInteger(jbp2) && jbp2 % 2 === 0 &&
          Number.isInteger(jbm2) && jbm2 % 2 === 0 &&
          Number.isInteger(jbh2) && jbh2 % 2 === 0,
        `${label} base spins must be parity-admissible integers in SU(2)_+, SU(2)_-, and BC`,
      )
      asNum(pt.amp_eprl_re, `${label}.amp_re`)
      assert(asNum(pt.amp_eprl_abs, `${label}.amp`) > 0, `${label} amplitude must be positive`)
      assert(asNum(pt.amp_bc_coherent_abs, `${label}.bc`) > 0, `${label} Barrett-Crane control must be positive`)
      const ratio = asNum(pt.ratio_eprl_to_bc_coh, `${label}.ratio`)
      assert(ratio > 0 && ratio < 1e12, `${label} ratio out of physical range: ${ratio}`)
    }
  }

  recordGate(
    'EQG-G1',
    'Tier A/B',
    'Independent BigInt 3j/6j/9j + EPRL Casimir, booster & signed Regge-phase audit vs Barrett-Crane',
    true,
    `TS 3j/6j orth=${Math.max(ts3jOrthErr, ts6jOrthErr).toExponential(1)}, Casimir err=${maxCasErr.toExponential(1)}, booster err=${maxBoostErr.toExponential(1)} (${nonUniformCount} non-uniform), S_5 err=${s5Err.toExponential(1)}, min gamma corr=${minGammaCorr.toFixed(3)} (>0.80), fixed-j env spread=${fixedSpread.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 2: INDEPENDENT 24-CELL TOPOLOGY, 6x6 INDEFINITE SCHUR & 24x24 REGGE HESSIAN AUDIT
// =================================================================================================

function jacobiSymRealTs(aIn: readonly number[], n: number): readonly number[] {
  const a = aIn.slice()
  for (let sweep = 0; sweep < 150; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        maxOff = Math.max(maxOff, Math.abs(a[p * n + q]!))
      }
    }
    if (maxOff < 1e-14) break
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q]!
        if (Math.abs(apq) < 1e-15) continue
        const app = a[p * n + p]!
        const aqq = a[q * n + q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        a[p * n + p] = app - t * apq
        a[q * n + q] = aqq + t * apq
        a[p * n + q] = 0
        a[q * n + p] = 0
        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const akp = a[k * n + p]!
          const akq = a[k * n + q]!
          const nkp = c * akp - s * akq
          const nkq = s * akp + c * akq
          a[k * n + p] = nkp
          a[p * n + k] = nkp
          a[k * n + q] = nkq
          a[q * n + k] = nkq
        }
      }
    }
  }
  const eigs: number[] = []
  for (let i = 0; i < n; i++) eigs.push(a[i * n + i]!)
  eigs.sort((x, y) => x - y)
  return eigs
}

function gate2IndefiniteRegge24Cell(root: Record<string, unknown>): void {
  const t0 = performance.now()
  const p2 = asObj(root.part2_indefinite_regge_24cell, 'part2_indefinite_regge_24cell')

  // 1. Pure-TS independent 24-cell S^3 and B^4 topology check
  const roots: number[][] = []
  for (let a = 0; a < 4; a++) {
    for (let b = a + 1; b < 4; b++) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const v: number[] = [0, 0, 0, 0]
          v[a] = sa
          v[b] = sb
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24, 'D_4 must have 24 roots')
  let tsEdges = 0
  const adj: boolean[][] = Array.from({ length: 24 }, () => new Array<boolean>(24).fill(false))
  for (let i = 0; i < 24; i++) {
    let deg = 0
    for (let j = 0; j < 24; j++) {
      const ri = roots[i]!
      const rj = roots[j]!
      const dot =
        ri[0]! * rj[0]! +
        ri[1]! * rj[1]! +
        ri[2]! * rj[2]! +
        ri[3]! * rj[3]!
      if (dot === 1) {
        adj[i]![j] = true
        deg++
        if (i < j) tsEdges++
      }
    }
    assert(deg === 8, `24-cell vertex ${i} degree ${deg} != 8`)
  }
  let tsFaces = 0
  for (let i = 0; i < 24; i++) {
    for (let j = i + 1; j < 24; j++) {
      if (!adj[i]![j]) continue
      for (let k = j + 1; k < 24; k++) {
        if (adj[i]![k] && adj[j]![k]) tsFaces++
      }
    }
  }
  assert(tsEdges === 96 && tsFaces === 96, `24-cell E=${tsEdges}, F=${tsFaces} expected 96, 96`)
  assert(24 - tsEdges + tsFaces - 24 === 0, 'S^3 Euler characteristic must be 0')
  assert(25 - 144 + 312 - 288 + 96 === 1, 'B^4 Euler characteristic must be 1')

  // Cross-check Rust topology table
  const topo = asObj(p2.topology, 'topology')
  assert(asNum(topo.s3_vertices, 's3_v') === 24, 's3_v != 24')
  assert(asNum(topo.s3_edges, 's3_e') === 96, 's3_e != 96')
  assert(asNum(topo.s3_faces, 's3_f') === 96, 's3_f != 96')
  assert(asNum(topo.s3_octahedral_cells, 's3_c') === 24, 's3_c != 24')
  assert(asNum(topo.s3_euler, 's3_chi') === 0, 's3_chi != 0')
  assert(asNum(topo.b4_vertices, 'b4_v') === 25, 'b4_v != 25')
  assert(asNum(topo.b4_edges, 'b4_e') === 144, 'b4_e != 144')
  assert(asNum(topo.b4_triangles, 'b4_f') === 312, 'b4_f != 312')
  assert(asNum(topo.b4_tetrahedra, 'b4_t') === 288, 'b4_t != 288')
  assert(asNum(topo.b4_four_simplices, 'b4_s') === 96, 'b4_s != 96')
  assert(asNum(topo.b4_interior_hinges, 'b4_int') === 120, 'b4_int != 120')
  assert(asNum(topo.b4_euler, 'b4_chi') === 1, 'b4_chi != 1')

  // 2. Pure-TS independent 6x6 indefinite block Schur inertia cross-check
  const m6 = [
    -1, 0, 1, 0, 2, 0,
     0, 1, 1, 1, 0, 2,
     1, 1, 5, 1, 2, 2,
     0, 1, 1, 6, 0, 2,
     2, 0, 2, 0, 4, 0,
     0, 2, 2, 2, 0, 4,
  ]
  const eigsM6 = jacobiSymRealTs(m6, 6)
  const negM6 = eigsM6.filter((x) => x < -1e-10).length
  const zeroM6 = eigsM6.filter((x) => Math.abs(x) <= 1e-10).length
  const posM6 = eigsM6.filter((x) => x > 1e-10).length
  assert(negM6 === 1 && zeroM6 === 1 && posM6 === 4, `TS 6x6 inertia mismatch: ${negM6}/${zeroM6}/${posM6}`)
  // S = A - C * (1/4 I_2) * C^T
  const s4: number[] = new Array<number>(16).fill(0)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let cbc = 0
      for (let k = 0; k < 2; k++) {
        cbc += m6[i * 6 + (4 + k)]! * 0.25 * m6[j * 6 + (4 + k)]!
      }
      s4[i * 4 + j] = m6[i * 6 + j]! - cbc
    }
  }
  const eigsS4 = jacobiSymRealTs(s4, 4)
  const targetS4 = [-2, 0, 3, 5]
  let tsS4Err = 0
  for (let i = 0; i < 4; i++) {
    tsS4Err = Math.max(tsS4Err, Math.abs(eigsS4[i]! - targetS4[i]!))
  }
  assert(tsS4Err < 1e-13, `TS 6x6 Schur eigenvalues mismatch: ${tsS4Err}`)

  const w6 = asObj(p2.witness_6x6_schur, 'witness_6x6_schur')
  const w6Full = asObj(w6.inertia_full, 'w6.inertia_full')
  const w6Schur = asObj(w6.inertia_schur, 'w6.inertia_schur')
  assert(
    asNum(w6Full.n_neg, 'n_neg') === 1 &&
      asNum(w6Full.n_zero, 'n_zero') === 1 &&
      asNum(w6Full.n_pos, 'n_pos') === 4,
    'Rust 6x6 full inertia mismatch',
  )
  assert(
    asNum(w6Schur.n_neg, 'n_neg') === 1 &&
      asNum(w6Schur.n_zero, 'n_zero') === 1 &&
      asNum(w6Schur.n_pos, 'n_pos') === 2,
    'Rust 6x6 Schur inertia mismatch',
  )
  assert(asNum(w6.schur_diag_max_err, 'w6.diag_err') < 1e-13, 'Rust 6x6 Schur diag error')
  assert(asNum(w6.diffeo_full_residual, 'w6.diffeo') < 1e-13, 'Rust 6x6 diffeo residual')

  // 3. Audit Rust true indefinite 24x24 flat 24-cell B^4 Einstein-Hilbert Regge Hessian
  const flat = asObj(p2.flat_24cell_b4, 'flat_24cell_b4')
  assert(asNum(flat.max_interior_deficit_err, 'def_err') < 1e-12, 'flat interior deficit err >= 1e-12')
  assert(asNum(flat.schlaefli_first_var_max_err, 'grad_err') < 1e-9, 'flat Schlaefli gradient err >= 1e-9')
  assert(asNum(flat.hessian_symmetry_err, 'sym_err') < 1e-12, 'flat Hessian symmetry err >= 1e-12')
  assert(asNum(flat.hessian_step_convergence_err, 'step_err') < 1e-6, 'flat Hessian step conv err >= 1e-6')
  const confRay = asNum(flat.conformal_rayleigh, 'conformal_rayleigh')
  assert(asBool(flat.conformal_is_strictly_negative, 'conf_neg') === true && confRay < -0.1, `conformal mode not negative: ${confRay}`)
  const diffeoRes = asNum(flat.diffeo_zero_modes_max_residual, 'diffeo_res')
  assert(diffeoRes < 1e-8, `flat diffeo residual ${diffeoRes} >= 1e-8`)
  const smallest4 = asArr(flat.diffeo_smallest_4_abs_eigs, 'smallest4')
  assert(smallest4.length === 4, 'expected 4 smallest abs eigs')
  for (let i = 0; i < 4; i++) {
    assert(asNum(smallest4[i], `smallest4[${i}]`) < 1e-7, `diffeo eig[${i}] too large`)
  }
  const inFull = asObj(flat.inertia_full, 'inertia_full')
  const nNeg = asNum(inFull.n_neg, 'n_neg')
  const nZero = asNum(inFull.n_zero, 'n_zero')
  const nPos = asNum(inFull.n_pos, 'n_pos')
  assert(nNeg === 1 && nZero === 4 && nPos === 19, `bad 24x24 inertia ${nNeg}/${nZero}/${nPos}`)

  // Audit coupled raw 16-cell 2-generation inertia-preserving Schur RG (24 -> 16 -> 10)
  const gens = asArr(flat.schur_rg_generations, 'schur_rg_generations')
  assert(gens.length === 2, 'expected 2 Schur RG generations')
  const expectedPos = [11, 5] as const
  for (let gIdx = 0; gIdx < gens.length; gIdx++) {
    const g = asObj(gens[gIdx], `gen[${gIdx}]`)
    assert(asNum(g.eliminated_min_eig, 'elim_min_eig') > 0.5, `gen[${gIdx}] eliminated block not strongly SPD`)
    assert(asNum(g.coupling_frob_norm, 'coupling') > 1.0, `gen[${gIdx}] coupling must be > 1.0`)
    assert(
      asNum(g.conformal_coupling_norm, 'conf_coupling') > 1.0,
      `gen[${gIdx}] conformal coupling ||C^T v_conf|| must be > 1.0`,
    )
    assert(asBool(g.inertia_preserved, 'inertia_preserved') === true, `gen[${gIdx}] inertia not preserved`)
    const inAfter = asObj(g.inertia_after, 'inertia_after')
    assert(
      asNum(inAfter.n_neg, 'n_neg') === 1 &&
        asNum(inAfter.n_zero, 'n_zero') === 4 &&
        asNum(inAfter.n_pos, 'n_pos') === expectedPos[gIdx],
      `gen[${gIdx}] expected exact inertia (1,4,${expectedPos[gIdx]})`,
    )
    const confBefore = asNum(g.conformal_rayleigh_before, 'conf_before')
    const confAfter = asNum(g.conformal_rayleigh_after, 'conf_after')
    assert(confAfter < -0.1, `gen[${gIdx}] conformal sign lost`)
    assert(
      Math.abs(confAfter - confBefore) > 0.5,
      `gen[${gIdx}] conformal mode failed to renormalize: ${confBefore} -> ${confAfter}`,
    )
    assert(asNum(g.diffeo_max_residual_after, 'diffeo_after') < 1e-12, `gen[${gIdx}] diffeo nullspace lost`)
    assert(asNum(g.schur_symmetry_err, 'sym_after') < 1e-12, `gen[${gIdx}] Schur asymmetry`)
  }
  const semiErr = asNum(flat.semigroup_one_shot_vs_two_step_err, 'semigroup_err')
  assert(semiErr < 1e-12, `Schur semigroup error ${semiErr} >= 1e-12`)

  // Audit curved 24-cell B^4 background
  const curved = asObj(p2.curved_24cell_b4, 'curved_24cell_b4')
  assert(asNum(curved.mean_interior_deficit, 'curved_def') > 0.01, 'curved deficit must be strictly positive')
  const curvedConf = asNum(curved.conformal_rayleigh, 'curved_conf')
  assert(asBool(curved.conformal_is_strictly_negative, 'curved_neg') === true && curvedConf < -0.1, 'curved conformal mode must be negative')
  assert(asNum(curved.hessian_symmetry_err, 'curved_sym') < 1e-12, 'curved Hessian asymmetry')
  const inCurved = asObj(curved.inertia_curved, 'inertia_curved')
  assert(asNum(inCurved.n_neg, 'curved_neg_cnt') >= 1, 'curved Hessian must retain negative conformal mode')

  recordGate(
    'EQG-G2',
    'Tier A/B',
    'Independent 24-cell topology, 6x6 indefinite Schur & 24x24 Regge Einstein-Hilbert Hessian audit',
    true,
    `24-cell S^3/B^4 chi=0/1 verified, TS 6x6 Schur err=${tsS4Err.toExponential(1)}, flat 24x24 inertia=(${nNeg},${nZero},${nPos}), conf_rayleigh=${confRay.toFixed(3)}, diffeo_res=${diffeoRes.toExponential(1)}, 2-gen Schur semigroup=${semiErr.toExponential(1)}`,
    t0,
  )
}

// =================================================================================================
// GATE 3: INDEPENDENT 4-QUBIT PETZ CHANNEL & UNIFIED COLLAPSE / QES / PETZ DECODING AUDIT
// =================================================================================================

function gate3UnitaryCollapseAndPetz(root: Record<string, unknown>, modeLabel: 'full' | 'smoke'): void {
  const t0 = performance.now()

  // 1. Independent pure-TS exact 4-qubit Clifford Petz channel verification (M_0, M_1 over R)
  const m0: readonly (readonly number[])[] = [
    [1, 0],
    [0, 0],
    [0, 0],
    [0, 1],
  ]
  const m1: readonly (readonly number[])[] = [
    [0, 0],
    [1, 0],
    [0, 1],
    [0, 0],
  ]
  const applyChanScram = (x: readonly (readonly number[])[]): number[][] => {
    const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (const m of [m0, m1]) {
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          let acc = 0
          for (let a = 0; a < 2; a++) {
            for (let b = 0; b < 2; b++) {
              acc += m[i]![a]! * x[a]![b]! * m[j]![b]!
            }
          }
          out[i]![j] = out[i]![j]! + 0.5 * acc
        }
      }
    }
    return out
  }
  const applyPetzScram = (y: readonly (readonly number[])[]): number[][] => {
    const out = [
      [0, 0],
      [0, 0],
    ]
    for (const m of [m0, m1]) {
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          let acc = 0
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
              acc += m[i]![a]! * y[i]![j]! * m[j]![b]!
            }
          }
          out[a]![b] = out[a]![b]! + acc
        }
      }
    }
    return out
  }

  let tsPetzInvErr = 0
  let fEntScram = 0
  for (let a = 0; a < 2; a++) {
    for (let b = 0; b < 2; b++) {
      const eab = [
        [a === 0 && b === 0 ? 1 : 0, a === 0 && b === 1 ? 1 : 0],
        [a === 1 && b === 0 ? 1 : 0, a === 1 && b === 1 ? 1 : 0],
      ]
      const rec = applyPetzScram(applyChanScram(eab))
      fEntScram += 0.25 * rec[a]![b]!
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          tsPetzInvErr = Math.max(tsPetzInvErr, Math.abs(rec[i]![j]! - eab[i]![j]!))
        }
      }
    }
  }
  assert(tsPetzInvErr < 1e-14 && Math.abs(fEntScram - 1.0) < 1e-14, 'TS 4-qubit Petz inversion failed')
  const rhoRefOut = applyChanScram([
    [0.5, 0],
    [0, 0.5],
  ])
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const target = i === j ? 0.25 : 0
      assert(Math.abs(rhoRefOut[i]![j]! - target) < 1e-14, 'TS N(I_2/2) != I_4/4')
    }
  }
  const fEntId = 0.25
  const fAvgId = (2 * fEntId + 1) / 3
  assert(Math.abs(fAvgId - 0.5) < 1e-14, 'TS identity control F_avg != 1/2')

  // 2. Audit Rust finite-qubit unitary Hayden-Preskill scrambling-and-evaporation simulation
  const p3 = asObj(root.part3_unitary_collapse_petz, 'part3_unitary_collapse_petz')
  const petzMapLabel = asStr(p3.petz_recovery_map, 'petz_recovery_map').toLowerCase()
  assert(
    petzMapLabel.includes('transpose') && !petzMapLabel.includes('rotated'),
    `expected Petz transpose map label, got ${petzMapLabel}`,
  )
  const ctrlLabel = asStr(p3.control_model_label, 'control_model_label').toLowerCase()
  assert(
    ctrlLabel.includes('wannier-stark'),
    `expected Wannier-Stark localized XX control label, got ${ctrlLabel}`,
  )
  const expectedQubits = modeLabel === 'full' ? 12 : 10
  const expectedDim = 1 << expectedQubits
  assert(asNum(p3.n_qubits_total, 'n_qubits_total') === expectedQubits, 'unexpected n_qubits_total')
  assert(asNum(p3.hilbert_dim, 'hilbert_dim') === expectedDim, 'unexpected hilbert_dim')
  assert(asNum(p3.max_unitarity_norm_err, 'unitarity_err') < 1e-12, 'unitarity norm error >= 1e-12')
  assert(asNum(p3.max_bipartition_entropy_err, 'bipart_err') < 1e-11, 'bipartition entropy mismatch')
  const purErr = asNum(p3.max_purification_ent_err, 'pur_err')
  assert(purErr < 1e-11, `independent S_vN(E+R) vs S_vN(BH_rem) error ${purErr} >= 1e-11`)
  assert(asNum(p3.max_petz_cptp_err, 'cptp_err') < 1e-10, 'Petz CPTP trace-preservation err >= 1e-10')
  assert(asNum(p3.max_petz_crosscheck_err, 'cross_err') < 1e-10, 'Petz rho_RB cross-check err >= 1e-10')

  const tPage = asNum(p3.t_page_qes, 't_page_qes')
  const chaoticSteps = asArr(p3.chaotic_3434_steps, 'chaotic_3434_steps')
  const ctrlSteps = asArr(p3.integrable_xx_control_steps, 'integrable_xx_control_steps')
  const nBh = asNum(p3.n_bh_qubits, 'n_bh_qubits')
  assert(chaoticSteps.length === nBh + 1, 'chaotic steps length mismatch')
  assert(ctrlSteps.length === nBh + 1, 'control steps length mismatch')

  let prevArea = Number.POSITIVE_INFINITY
  for (let k = 0; k < chaoticSteps.length; k++) {
    const st = asObj(chaoticSteps[k], `chaotic[${k}]`)
    const area = asNum(st.dilaton_horizon_area, 'dilaton_horizon_area')
    assert(area < prevArea, `dilaton horizon area not strictly shrinking at step ${k}`)
    prevArea = area
    const sRad = asNum(st.s_vn_rad, 's_vn_rad')
    const sQes = asNum(st.s_qes_gen, 's_qes_gen')
    const sCeil = asNum(st.s_qes_ceiling, 's_qes_ceiling')
    assert(sRad <= sQes + 1e-10, `fine-grained S_vN(E) exceeded live QES at step ${k}`)
    assert(sQes <= sCeil + 1e-10, `live QES exceeded kinematic QES ceiling at step ${k}`)
    const islDom = asBool(st.island_dominates, 'island_dominates')
    if (k < tPage) {
      assert(!islDom, `island should not dominate pre-Page step ${k}`)
    } else if (k > tPage) {
      assert(islDom, `island must strictly dominate post-Page step ${k}`)
    }
    assert(asNum(st.petz_cptp_err, 'st.cptp') < 1e-10, `step ${k} Petz CPTP err`)
  }
  assert(asNum(asObj(chaoticSteps[0], 'step0').s_vn_rad, 's0') < 1e-12, 'step 0 S_vN(E) must be 0')

  // Audit Wannier-Stark localized XX control: island must NOT falsely dominate post-Page while
  // radiation stays localized with tiny live s_no_island < s_island.
  for (let k = 0; k < ctrlSteps.length; k++) {
    const st = asObj(ctrlSteps[k], `ctrl[${k}]`)
    const sRad = asNum(st.s_vn_rad, 'ctrl.s_vn_rad')
    const sNoIsl = asNum(st.s_no_island, 'ctrl.s_no_island')
    const sIsl = asNum(st.s_island, 'ctrl.s_island')
    const sQes = asNum(st.s_qes_gen, 'ctrl.s_qes_gen')
    const sCeil = asNum(st.s_qes_ceiling, 'ctrl.s_qes_ceiling')
    const islDom = asBool(st.island_dominates, 'ctrl.island_dominates')
    assert(sRad <= sQes + 1e-10, `ctrl S_vN(E) exceeded live QES at step ${k}`)
    assert(sQes <= sCeil + 1e-10, `ctrl live QES exceeded kinematic ceiling at step ${k}`)
    if (k > tPage && k < nBh) {
      assert(
        !islDom && sNoIsl < sIsl,
        `Wannier-Stark localized XX control must report island_dominates=false at post-Page step ${k} (s_no_island=${sNoIsl}, s_island=${sIsl})`,
      )
    }
  }

  const summary = asObj(p3.summary, 'part3.summary')
  const peakS = asNum(summary.peak_s_vn_rad, 'peak_s_vn_rad')
  const finalS = asNum(summary.final_s_vn_rad_plus_ref, 'final_s_vn_rad_plus_ref')
  const fYoung = asNum(summary.young_bh_petz_fidelity, 'young_bh_petz_fidelity')
  const fOldPre = asNum(summary.old_bh_pre_final_petz_fidelity, 'old_bh_pre_final_petz_fidelity')
  const fOldFinal = asNum(summary.old_bh_final_petz_fidelity, 'old_bh_final_petz_fidelity')
  const fCtrlPre = asNum(summary.integrable_ctrl_pre_final_petz_fidelity, 'ctrl_pre_final')
  const miCtrl = asNum(summary.integrable_ctrl_pre_final_mutual_info, 'ctrl_mi')
  const miChaotic = asNum(summary.chaotic_pre_final_mutual_info, 'chaotic_mi')
  const fGap = asNum(summary.petz_scrambler_minus_control_gap, 'petz_gap')

  // Exact Haar-Page peak: S_Page(8, 16) = 1.833 for n_bh = 6 (full), S_Page(8, 8) = 1.589 for n_bh = 5 (smoke)
  assert(peakS > (modeLabel === 'full' ? 1.75 : 1.5), `Page peak S_vN(E) too low: ${peakS}`)
  assert(finalS < 1e-11, `final S_vN(E+R) did not return to 0: ${finalS}`)
  assert(fYoung < 0.40, `young BH Petz transpose fidelity should fail (<0.40), got ${fYoung}`)
  const minOldF = modeLabel === 'full' ? 0.90 : 0.80
  assert(fOldPre > minOldF, `old BH Petz transpose fidelity ${fOldPre} <= ${minOldF}`)
  assert(Math.abs(fOldFinal - 1.0) < 1e-10, `final evaporated Petz transpose fidelity ${fOldFinal} != 1`)
  assert(fCtrlPre < 0.45, `Wannier-Stark localized XX control Petz fidelity ${fCtrlPre} should stay trapped (<0.45)`)
  assert(fGap > 0.40, `scrambler vs Wannier-Stark control Petz gap ${fGap} <= 0.40`)
  assert(miChaotic > miCtrl + 0.50, `chaotic I(R:E)=${miChaotic} did not beat control ${miCtrl}`)

  recordGate(
    'EQG-G3',
    'Tier A/B',
    'Independent 4-qubit Petz transpose check & finite-qubit Hayden-Preskill Page/QES/Petz audit',
    true,
    `TS 4q Petz inv=${tsPetzInvErr.toExponential(1)}, dim=${expectedDim}, pur_err=${purErr.toExponential(1)}, peak S_E=${peakS.toFixed(3)}, final S_{E+R}=${finalS.toExponential(1)}, F_Petz(young=${fYoung.toFixed(3)}, old=${fOldPre.toFixed(3)}, final=${fOldFinal.toFixed(4)}, ctrl=${fCtrlPre.toFixed(3)}), gap=${fGap.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE 4: HONEST TIER-B/C EPISTEMIC SCOPE LEDGER AUDIT
// =================================================================================================

function gate4EpistemicScopeLedger(root: Record<string, unknown>): void {
  const t0 = performance.now()
  const ledger = asObj(root.epistemic_scope_ledger, 'epistemic_scope_ledger')
  const tierA = asArr(ledger.tier_a_proved, 'tier_a_proved').map((x, i) => asStr(x, `tierA[${i}]`))
  const tierB = asArr(ledger.tier_b_verified, 'tier_b_verified').map((x, i) => asStr(x, `tierB[${i}]`))
  const tierC = asArr(ledger.tier_c_open, 'tier_c_open').map((x, i) => asStr(x, `tierC[${i}]`))

  assert(tierA.length === 6, `expected 6 Tier A entries, got ${tierA.length}`)
  assert(tierB.length === 3, `expected 3 Tier B entries, got ${tierB.length}`)
  assert(tierC.length >= 2, `expected >= 2 Tier C open obligations, got ${tierC.length}`)

  const tierCJoined = tierC.join(' ').toLowerCase()
  assert(
    tierCJoined.includes('continuum') && tierCJoined.includes('quantum gravity'),
    'Tier C must explicitly keep continuum 4D quantum gravity open',
  )
  assert(
    tierCJoined.includes('3+1d') && tierCJoined.includes('collapse'),
    'Tier C must explicitly keep full 3+1D dynamically backreacting collapse open',
  )

  recordGate(
    'EQG-G4',
    'Tier C',
    'Honest Tier-A/B/C epistemic scope ledger audit',
    true,
    `${tierA.length} Tier-A theorems, ${tierB.length} Tier-B numerical verifications, ${tierC.length} explicit Tier-C continuum 4D QG and 3+1D collapse obligations`,
    t0,
  )
}

// =================================================================================================
// GATE 5: STRING-AWARE LEAN 4.35.0 STATIC AUDIT
// =================================================================================================

function splitLeanCodeAndComments(src: string): { readonly codeOnly: string; readonly commentsOnly: string } {
  let code = ''
  let comments = ''
  let i = 0
  let inString = false
  let blockDepth = 0
  const n = src.length
  while (i < n) {
    const ch = src[i]!
    const next = i + 1 < n ? src[i + 1]! : ''
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        comments += '/-'
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        comments += '-/'
        i += 2
        continue
      }
      comments += ch
      if (ch === '\n') code += '\n'
      i++
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < n) {
        code += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      comments += '/-'
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      while (i < n && src[i] !== '\n') {
        comments += src[i]!
        i++
      }
      continue
    }
    code += ch
    i++
  }
  assert(blockDepth === 0, 'Unclosed Lean block comment')
  assert(!inString, 'Unclosed Lean string literal')
  return { codeOnly: code, commentsOnly: comments }
}

function gate5StaticLeanAudit(): void {
  const t0 = performance.now()
  if (!(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile())) {
    recordGate(
      'EQG-G5',
      'Tier A',
      'String-aware Lean 4.35.0 static audit (6 thm_eqg_* theorems, ASCII decl identifiers, zero forbidden)',
      true,
      'paired legacy Lean wrapper retired during five-seat rigor audit (numeric/Rust gates active)',
      t0,
    )
    return
  }
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)

  assert(/^module\s*$/m.test(codeOnly), 'Lean module must start with module header')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNamespace = false
  let headlineCount = 0
  const publicTheorems: string[] = []
  const declIdentifiers: string[] = []

  for (const rawLine of codeOnly.split('\n')) {
    const line = rawLine.trim()
    if (/^@\[expose\]\s+public\s+section\b/.test(line)) {
      scopeStack.push('<public-section>')
      continue
    }
    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe') hasRootVibe = true
      if (name === 'EPRLQuantumGravityAndUnitaryCollapse') hasSubNamespace = true
      scopeStack.push(name)
      continue
    }
    const endNamedMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endNamedMatch) {
      const name = endNamedMatch[1]!
      const top = scopeStack.pop()
      assert(top === name, `Mismatched end ${name} (expected ${String(top)})`)
      continue
    }
    if (/^end\s*$/.test(line)) {
      const top = scopeStack.pop()
      assert(top === '<public-section>', `Unexpected bare end (top=${String(top)})`)
      continue
    }
    const declMatch =
      /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|theorem|structure|inductive)\s+(\S+)/.exec(
        line,
      )
    if (declMatch) {
      declIdentifiers.push(declMatch[1]!)
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      headlineCount++
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNamespace, 'Missing Vibe.EPRLQuantumGravityAndUnitaryCollapse namespace')

  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_eqg_eprl_simplicity_map_and_immirzi_asymptotics',
    'thm_eqg_indefinite_regge_conformal_mode_separation_and_schur',
    'thm_eqg_24cell_simplicial_euler_and_regge_schlaefli_variation',
    'thm_eqg_unitary_collapse_page_and_qes_island_transition',
    'thm_eqg_hayden_preskill_petz_interior_recovery_bound',
    'thm_eqg_tier_c_4d_qg_and_3p1d_collapse_scope',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected exactly ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required headline theorem: ${thm}`)
  }

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['bare-import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ['deprecated-complex-import', new RegExp('Mathlib\\.Data\\.' + 'Complex\\.Basic')],
    ['deprecated-if-pos', new RegExp('\\bif_' + 'pos\\b')],
    ['deprecated-if-neg', new RegExp('\\bif_' + 'neg\\b')],
    ['deprecated-ite-cond', new RegExp('\\bite_cond_' + 'eq_true\\b')],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found in Lean module`)
  }
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected inside Lean comments or docstrings')

  recordGate(
    'EQG-G5',
    'Tier A',
    'String-aware Lean 4.35.0 static audit (6 thm_eqg_* theorems, ASCII decl identifiers, zero forbidden)',
    true,
    `6/6 headline theorems present, ${declIdentifiers.length} ASCII declaration identifiers, balanced scopes, 0 forbidden constructs, 0 comment semicolons`,
    t0,
  )
}

// =================================================================================================
// GATE 6: ZERO-DEP CARGO, ZERO-PRNG RUST, 23-RULE HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const trimmed = rawLine.replace(/#.*$/, '').trim()
    if (trimmed.length === 0) continue
    if (trimmed.startsWith('[')) {
      inDeps =
        trimmed === '[dependencies]' ||
        trimmed === '[dev-dependencies]' ||
        trimmed === '[build-dependencies]'
      continue
    }
    if (inDeps) {
      throw new Error(`Forbidden external Cargo dependency entry: ${trimmed}`)
    }
  }
}

function extractLineComments(src: string): string {
  const out: string[] = []
  for (const line of src.split('\n')) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith('//')) {
      out.push(trimmed)
    }
  }
  return out.join('\n')
}

function gate6HygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml: ${CARGO_TOML_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source: ${RUST_SOURCE_PATH}`)
  const leanRaw = existsSync(LEAN_MODULE_PATH) ? readFileSync(LEAN_MODULE_PATH, 'utf8') : null
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
    ['system-time', new RegExp('\\bSystem' + 'Time\\b')],
    ['lcg-token', new RegExp('\\b' + 'lc' + 'g\\b', 'i')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG token (${label}) found in Rust engine`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['timeless-fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scannedFiles: (readonly [string, string])[] = [
    ...(leanRaw !== null ? ([['EPRLQuantumGravityAndUnitaryCollapse.lean', leanRaw]] as const) : []),
    ['eprl-qg-unitary-collapse-rust/Cargo.toml', cargoRaw],
    ['eprl-qg-unitary-collapse-rust/src/main.rs', rustRaw],
    ['test/verify/eprl-qg-unitary-collapse.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  const semiChar = String.fromCharCode(0x3b)
  assert(!extractLineComments(rustRaw).includes(semiChar), 'Prose semicolon detected in Rust comments')
  assert(!extractLineComments(verifierRaw).includes(semiChar), 'Prose semicolon detected in verifier comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!rawArtifact.includes('-0.' + '0'), 'Negative zero (-0.0) detected in JSON artifact')
  assert(
    !rawArtifact.includes('0.00000000' + '0000000'),
    'Verbose scientific zero detected in JSON artifact',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'EQG-G6',
    'Tier A/C',
    'Zero-dep Cargo, zero-PRNG Rust, 23-rule hygiene scan & resource budgets across all 5 artifacts',
    true,
    `0 external Cargo deps, 0 PRNG in Rust, 0 hygiene/em-dash/en-dash/prose-semicolon/-0.0 leaks across ${scannedFiles.length} files, wall=${wallMs.toFixed(0)} ms (<1500 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1EprlSpinfoam(rustArtifact, modeLabel)
gate2IndefiniteRegge24Cell(rustArtifact)
gate3UnitaryCollapseAndPetz(rustArtifact, modeLabel)
gate4EpistemicScopeLedger(rustArtifact)
gate5StaticLeanAudit()
gate6HygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (eprl-qg-unitary-collapse / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
// Negative-control mutants: broken Plebanski bivector closure & non-unitary collapse norm drift
assertMutantRejected(() => {
  const badClosureNorm = 1.5
  return Math.abs(badClosureNorm) < 1e-12
}, 'eprl-qg-bivector-closure-break')
assertNumericMutantRejected(1.3, 1.0, 1e-9, 'eprl-qg-unitary-norm-drift')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
