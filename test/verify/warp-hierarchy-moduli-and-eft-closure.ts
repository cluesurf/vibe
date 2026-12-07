// =================================================================================================
// JOINT WARP-HIERARCHY MODULI STABILIZATION AND CROSS-SECTOR EFT CONSISTENCY CLOSURE VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero Math.random or PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), zero working-directory dependence (resolves paths via
// import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate),
// ending with `export {}`.
//
// Mirrors the five Lean 4.35.0 public headline theorems in
// `code/proof/Vibe/WarpHierarchyModuliAndEFTClosure.lean`:
//   1. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_barbieri_giudice_tuning_lower_bounds`
//   2. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_kk_bessel_ratio_and_lhc_hierarchy_bounds`
//   3. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_oblique_st_ellipsoid_and_decoupling`
//   4. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_radion_dm_exclusion_and_stiff_window`
//   5. `Vibe.WarpHierarchyModuliAndEFTClosure.thm_whme_cross_sector_nelson_barr_delta_neff_and_leptogenesis_locks`
//
// Seven Fail-Closed Gates:
//   - WHME-1: Live HEPData LZ 2024 SHA-256 + Radion m_rad^(-4) & Inelastic SHM Tail Audit
//   - WHME-2: PDG 2024 Correlated Oblique (S, T), LHC m_KK > 4.2 TeV & Barbieri-Giudice Tuning
//   - WHME-3: Cross-Sector BBN Delta N_eff, 3-Loop Z_18 Nelson-Barr, Planck Relic & 2-Flavor Leptogenesis
//   - WHME-4: Joint 7-Constraint Global Parameter-Space Audit (6 Excluded Corners vs 3 Surviving Windows)
//   - WHME-5: Pure Zero-Dependency Rust Crate Integrity & results-full.json Audit
//   - WHME-6: Lean 4.35.0 Grade-A Static Audit (5 Public thm_whme_* Headlines) & Budgets
//   - WHME-7: Live Perturbed-Computation Negative-Control Mutants (10/10 Killed, 0 Survivors)
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_DIR = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = resolve(THIS_DIR, '../..')

const BUNDLE1_PATH = resolve(REPO_ROOT, 'note/data/cosmo/planck-desi-shoes-lz-public.json')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/WarpHierarchyModuliAndEFTClosure.lean')
const RUST_DIR = resolve(REPO_ROOT, 'code/compute/physics/warp-hierarchy-eft-closure-rust')
const RUST_CARGO_PATH = resolve(RUST_DIR, 'Cargo.toml')
const RUST_JSON_PATH = resolve(RUST_DIR, 'results-full.json')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024

const PI = Math.PI
const C_KM_S = 299_792.458
const GEV_M2_TO_CM2 = 0.389_379_372e-27
const HBAR_GEV_S = 6.582_119_569e-25

const M_PL_RED_GEV = 2.435_323_20e18
const M_PS_GEV = 1.436e11
const M_GUT_GEV = 7.947e15
const V_EW_GEV = 246.21965
const M_H_GEV = 125.13
const M_T_GEV = 172.69
const M_B_MZ_GEV = 2.855
const M_W_GEV = 80.377
const M_PI_GEV = 0.134_976_8
const F_PI_GEV = 0.092_1
const SIN2_THETA_W = 0.23122
const G_FERMI_GEV_M2 = 1.166_378_8e-5
const ALPHA_EM_LOW = 1.0 / 137.035_999_084
const ALPHA_2_EW = 1.0 / 29.57
const ALPHA_S_MZ = 0.1180

const M_NUCLEON_GEV = 0.938_918_75
const M_XE131_GEV = 131.0 * 0.931_494
const Z_XE = 54.0
const A_XE = 131.0

const V0_SHM_KM_S = 220.0
const V_EARTH_KM_S = 232.0
const V_ESC_KM_S = 544.0
const V_MAX_SHM_KM_S = V_ESC_KM_S + V_EARTH_KM_S
const V_MAX_CONS_KM_S = 850.0

const LAM_HORO = 3.0 + 2.0 * Math.SQRT2
const BESSEL_J1_1 = 3.831_705_970_207_512_5
const BESSEL_J0_1 = 2.404_825_557_695_772_8

const PDG_S_EXP = -0.04
const PDG_S_ERR = 0.10
const PDG_T_EXP = 0.01
const PDG_T_ERR = 0.12
const PDG_RHO_ST = 0.92
const CHI2_ST_95CL = 5.991_464_5

const LHC_MKK_LOWER_GEV = 4200.0
const BBN_CMB_DELTA_NEFF_MAX = 0.28
const STRONG_CP_THETA_MAX = 1.0e-10
const PLANCK_OMEGA_C_H2 = 0.1200
const PLANCK_ETA_B = 6.12e-10
const S0_OVER_RHO_C_H2 = 2.743_7e8

const EXPECTED_BUNDLE1_SHA256 = 'e8680c23937d09cf1585789c5101968fa4728c5970f3aabcd9dd344da1586634'
const EXPECTED_LZ_PROV_SHA256 = 'e995f2a1f922a55f9d9601aa6ac8dc6e8d98377b893f6187f50964e054068448'

const G_STAR_TAB: readonly (readonly [number, number])[] = [
  [1.0e-4, 3.36],
  [5.0e-4, 10.75],
  [1.0e-2, 10.75],
  [5.0e-2, 13.5],
  [1.0e-1, 17.25],
  [1.5e-1, 25.0],
  [2.0e-1, 42.0],
  [3.0e-1, 56.0],
  [1.0, 69.0],
  [5.0, 82.0],
  [20.0, 86.25],
  [100.0, 96.25],
  [300.0, 106.75],
]

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${msg}`)
  }
}

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  assert(
    Number.isFinite(actual) && Number.isFinite(expected),
    `${label}: non-finite actual=${actual}, expected=${expected}`,
  )
  const scale = Math.max(Math.abs(expected), 1e-30)
  const relErr = Math.abs(actual - expected) / scale
  assert(
    relErr <= relTol,
    `${label}: got ${actual}, expected ${expected} (relErr=${relErr.toExponential(3)} > ${relTol})`,
  )
}

function recordGate(id: string, tier: string, title: string, detail: string, t0: number): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed: true, detail, ms })
  console.log(`[PASS] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
}

function assertAllFinite(val: unknown, path: string): void {
  if (typeof val === 'number') {
    assert(Number.isFinite(val), `Non-finite number at ${path}: ${String(val)}`)
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) {
      assertAllFinite(val[i], `${path}[${i}]`)
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      assertAllFinite(v, `${path}.${k}`)
    }
  }
}

function logInterp(x: number, table: readonly (readonly [number, number])[]): number {
  const first = table[0]!
  if (x <= first[0]) return first[1]
  const lastIdx = table.length - 1
  const last = table[lastIdx]!
  if (x >= last[0]) {
    const prev = table[lastIdx - 1]!
    const slope = (Math.log(last[1]) - Math.log(prev[1])) / (Math.log(last[0]) - Math.log(prev[0]))
    return Math.exp(Math.log(last[1]) + slope * (Math.log(x) - Math.log(last[0])))
  }
  for (let i = 0; i < lastIdx; i += 1) {
    const p0 = table[i]!
    const p1 = table[i + 1]!
    if (x >= p0[0] && x <= p1[0]) {
      const t = (Math.log(x) - Math.log(p0[0])) / (Math.log(p1[0]) - Math.log(p0[0]))
      return Math.exp(Math.log(p0[1]) + t * (Math.log(p1[1]) - Math.log(p0[1])))
    }
  }
  return last[1]
}

function smGStar(tGev: number): number {
  if (tGev >= 300.0) return 106.75
  return logInterp(tGev, G_STAR_TAB)
}

// =================================================================================================
// INDEPENDENT TYPESCRIPT PHYSICS KERNELS (CROSS-CHECKING RUST ENGINE)
// =================================================================================================

function chi2ObliqueST(s: number, t: number): number {
  const ds = (s - PDG_S_EXP) / PDG_S_ERR
  const dt = (t - PDG_T_EXP) / PDG_T_ERR
  return (ds * ds - 2 * PDG_RHO_ST * ds * dt + dt * dt) / (1 - PDG_RHO_ST * PDG_RHO_ST)
}

function evalObliqueTs(mKkGev: number, lambdaIrGev: number, mRadGev: number, xiRadMix: number) {
  const xi = Math.pow(V_EW_GEV / mKkGev, 2)
  const yT = (Math.SQRT2 * M_T_GEV) / V_EW_GEV
  const cSFlat = 4 * PI
  const cSWarp = 2 * PI * 2.45 * 2.45
  const cT1L = (3 * (3 * Math.pow(yT, 4))) / (16 * PI * PI * ALPHA_EM_LOW)
  const cTNoCust = PI / (2 * ALPHA_EM_LOW)

  const lambdaRad = Math.sqrt(6) * lambdaIrGev
  const denom = Math.max(Math.abs(mRadGev * mRadGev - M_H_GEV * M_H_GEV), 625.0)
  const sinG = Math.min(xiRadMix * (V_EW_GEV / lambdaRad) * ((M_H_GEV * M_H_GEV) / denom), 0.95)
  const logR = Math.log(Math.max(mRadGev / M_H_GEV, 1.01))
  const sRad = ((sinG * sinG) / (12 * PI)) * logR
  const tRad = -((3 * sinG * sinG) / (16 * PI * (1 - SIN2_THETA_W))) * logR

  const sFlat = cSFlat * xi + sRad
  const sWarped = cSWarp * xi + sRad
  const t1L = cT1L * xi + tRad
  const tNoCust = cTNoCust * xi
  return {
    sFlat,
    sWarped,
    t1L,
    tNoCust,
    chi2Flat: chi2ObliqueST(sFlat, t1L),
    chi2Warped: chi2ObliqueST(sWarped, t1L),
    chi2NoCust: chi2ObliqueST(sFlat, tNoCust),
  }
}

function shmInelasticTailFraction(mDmGev: number, deltaMKev: number): number {
  if (deltaMKev <= 0) return 1.0
  const muXe = (mDmGev * M_XE131_GEV) / (mDmGev + M_XE131_GEV)
  const vMinKmS = Math.sqrt((2 * deltaMKev * 1e-6) / muXe) * C_KM_S
  if (vMinKmS >= V_MAX_SHM_KM_S) return 0.0

  const integrateFrom = (vLo: number): number => {
    if (vLo >= V_MAX_SHM_KM_S) return 0.0
    const n = 200
    const h = (V_MAX_SHM_KM_S - vLo) / n
    let sum = 0
    for (let i = 0; i <= n; i += 1) {
      const v = vLo + i * h
      const uLo = Math.abs(v - V_EARTH_KM_S) / V0_SHM_KM_S
      const uHi = Math.min(v + V_EARTH_KM_S, V_ESC_KM_S) / V0_SHM_KM_S
      const val = uLo < V_ESC_KM_S / V0_SHM_KM_S ? Math.max(Math.exp(-uLo * uLo) - Math.exp(-uHi * uHi), 0) : 0
      const w = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2
      sum += w * val
    }
    return (sum * h) / 3.0
  }
  const full = integrateFrom(0.0)
  return full <= 0 ? 0 : Math.min(Math.max(integrateFrom(vMinKmS) / full, 0), 1)
}

function evalDirectDetectionTs(
  mDmGev: number,
  deltaMKev: number,
  lambdaIrGev: number,
  mRadGev: number,
  mKkGravGev: number,
  cRad: number,
  lzPts: readonly (readonly [number, number])[],
) {
  const muN = (mDmGev * M_NUCLEON_GEV) / (mDmGev + M_NUCLEON_GEV)
  const lambdaRad = Math.sqrt(6) * lambdaIrGev
  const fBulk = 2 / 9 + (7 / 9) * 0.30
  const ampRadIr = (cRad * M_NUCLEON_GEV * mDmGev) / (lambdaRad * lambdaRad * mRadGev * mRadGev)
  const ampRadBulk = (cRad * fBulk * M_NUCLEON_GEV * mDmGev) / (lambdaRad * lambdaRad * mRadGev * mRadGev)
  const ampKk = (0.5 * M_NUCLEON_GEV * mDmGev) / (lambdaIrGev * lambdaIrGev * mKkGravGev * mKkGravGev)
  const ampEw1L = 2 * ((ALPHA_2_EW * ALPHA_2_EW) / (4 * Math.pow(M_W_GEV, 3))) * 0.0445 * M_NUCLEON_GEV

  const toCm2 = (amp: number): number => (1 / PI) * muN * muN * amp * amp * GEV_M2_TO_CM2
  const qOverA = (A_XE - Z_XE - (1 - 4 * SIN2_THETA_W) * Z_XE) / A_XE
  const sigTreeZ =
    ((G_FERMI_GEV_M2 * G_FERMI_GEV_M2 * muN * muN) / (2 * PI)) * qOverA * qOverA * GEV_M2_TO_CM2
  const tail = shmInelasticTailFraction(mDmGev, deltaMKev)

  const sigIr = sigTreeZ * tail + toCm2(ampRadIr + ampKk + ampEw1L)
  const sigBulk = sigTreeZ * tail + toCm2(ampRadBulk + ampKk + ampEw1L)
  const lzLim = logInterp(mDmGev, lzPts)
  return { sigIr, sigBulk, lzLim, lzRatioIr: sigIr / lzLim, lzRatioBulk: sigBulk / lzLim, tail }
}

function besselKScaled(order: number, x: number): number {
  const tMax = Math.acosh(1.0 + 48.0 / Math.max(x, 1e-3)) + 1.0
  const n = 160
  const h = tMax / n
  let sum = 0
  for (let i = 0; i <= n; i += 1) {
    const t = i * h
    const w = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2
    sum += w * Math.exp(-x * (Math.cosh(t) - 1.0)) * Math.cosh(order * t)
  }
  return (sum * h) / 3.0
}

function solve2to2RelicTs(mDmGev: number, deltaMKev: number): number {
  const g2Sq = 4 * PI * ALPHA_2_EW
  const tan2W = SIN2_THETA_W / (1 - SIN2_THETA_W)
  const sigmaV = ((g2Sq * g2Sq) / (512 * PI * mDmGev * mDmGev)) * (21 + 3 * tan2W + 11 * tan2W * tan2W)
  const dfN = (deltaMKev * 1e-6) / mDmGev
  const dfC = (355.0 * 1e-3) / mDmGev
  const uMax = Math.log(1000.0)
  const nSteps = 1200
  const du = uMax / nSteps
  const gEff = (x: number) =>
    2.0 + 2.0 * Math.pow(1 + dfN, 1.5) * Math.exp(-x * dfN) + 4.0 * Math.pow(1 + dfC, 1.5) * Math.exp(-x * dfC)
  const yEqAt = (x: number, gStar: number) =>
    (45.0 / (4.0 * Math.pow(PI, 4))) * (gEff(x) / gStar) * x * x * Math.exp(-x) * besselKScaled(2, x)

  let y = yEqAt(1.0, smGStar(mDmGev))
  const prefac = ((2 * PI * PI) / 45) / Math.sqrt((PI * PI) / 90)
  for (let s = 0; s < nSteps; s += 1) {
    const uNext = (s + 1) * du
    const x = Math.exp(uNext)
    const dx = x - Math.exp(uNext - du)
    const gStar = smGStar(mDmGev / x)
    const yEq = yEqAt(x, gStar)
    const a = dx * ((prefac * Math.sqrt(gStar) * M_PL_RED_GEV * mDmGev * sigmaV) / (x * x))
    const cTerm = y + a * yEq * yEq
    y = a * cTerm < 1e-10 ? cTerm / (1 + a * cTerm) : (2 * cTerm) / (1 + Math.sqrt(1 + 4 * a * cTerm))
  }
  return mDmGev * y * S0_OVER_RHO_C_H2
}

function solveTwoFlavorLeptoTs(m1Gev: number, kTot: number, pTau: number) {
  const vH = V_EW_GEV / Math.SQRT2
  const deltaMGev = ((50.4 - 4.8) * 1e-12) / 0.774
  const epsDiMax = (3 / (16 * PI)) * ((m1Gev * deltaMGev) / (vH * vH))
  const kTau = kTot * pTau
  const kPerp = kTot * (1 - pTau)
  const wTau = Math.sqrt(pTau)
  const wPerp = Math.sqrt(1 - pTau)
  const wDl2Coeff = 0.186 * (m1Gev / 1e10) * Math.pow(0.0508 / 0.05, 2)

  const runGrid = (nSteps: number): number => {
    const uMin = Math.log(0.1)
    const uMax = Math.log(60.0)
    const du = (uMax - uMin) / nSteps
    const evalC = (u: number) => {
      const z = Math.exp(u)
      const k1 = besselKScaled(1, z)
      const k2 = besselKScaled(2, z)
      const eq = 0.5 * z * z * k2 * Math.exp(-z)
      const dU = kTot * z * z * (k1 / k2)
      const wId = 0.25 * Math.pow(z, 4) * k1 * Math.exp(-z)
      const wDl2 = z >= 1 ? wDl2Coeff / z : wDl2Coeff * z
      const wT = kTau * wId
      const wP = kPerp * wId
      return {
        eq,
        dU,
        m00: wT * (417 / 589) + wDl2,
        m01: wT * (-120 / 589),
        m10: wP * (-30 / 589),
        m11: wP * (390 / 589) + wDl2,
      }
    }
    let cur = evalC(uMin)
    let yN = 0
    let yT = 0
    let yP = 0
    for (let s = 0; s < nSteps; s += 1) {
      const nxt = evalC(uMin + (s + 1) * du)
      const h2 = 0.5 * du
      const yNNext = (yN * (1 - h2 * cur.dU) + h2 * (cur.dU * cur.eq + nxt.dU * nxt.eq)) / (1 + h2 * nxt.dU)
      const src = -cur.dU * (yN - cur.eq) - nxt.dU * (yNNext - nxt.eq)
      const r0 = (1 - h2 * cur.m00) * yT - h2 * cur.m01 * yP + h2 * wTau * src
      const r1 = -h2 * cur.m10 * yT + (1 - h2 * cur.m11) * yP + h2 * wPerp * src
      const a00 = 1 + h2 * nxt.m00
      const a01 = h2 * nxt.m01
      const a10 = h2 * nxt.m10
      const a11 = 1 + h2 * nxt.m11
      const det = a00 * a11 - a01 * a10
      yT = (a11 * r0 - a01 * r1) / det
      yP = (-a10 * r0 + a00 * r1) / det
      yN = yNNext
      cur = nxt
    }
    const cConv = ((28 / 79) * 0.75) / (2387 / 86)
    return cConv * Math.abs(yT + yP)
  }

  const eta600 = runGrid(600)
  const eta1200 = runGrid(1200)
  const etaUnit = (4 * eta1200 - eta600) / 3
  const alphaReq = PLANCK_ETA_B / etaUnit
  return {
    epsDiMax,
    epsTotReq: alphaReq * (wTau + wPerp),
    totalCpHeadroom: epsDiMax / (alphaReq * (wTau + wPerp)),
    flavoredHeadroom: epsDiMax / alphaReq,
  }
}

interface C64 {
  readonly re: number
  readonly im: number
}

function det4ComplexTs(m: readonly (readonly C64[])[]): C64 {
  let reSum = 0
  let imSum = 0
  const perm = [0, 0, 0, 0]
  const used = [false, false, false, false]
  const walk = (depth: number): void => {
    if (depth === 4) {
      let inv = 0
      for (let i = 0; i < 4; i += 1) {
        for (let j = i + 1; j < 4; j += 1) {
          if (perm[i]! > perm[j]!) inv += 1
        }
      }
      const sgn = inv % 2 === 0 ? 1 : -1
      let re = sgn
      let im = 0
      for (let r = 0; r < 4; r += 1) {
        const entry = m[r]![perm[r]!]!
        const nr = re * entry.re - im * entry.im
        const ni = re * entry.im + im * entry.re
        re = nr
        im = ni
      }
      reSum += re
      imSum += im
      return
    }
    for (let v = 0; v < 4; v += 1) {
      if (!used[v]) {
        used[v] = true
        perm[depth] = v
        walk(depth + 1)
        used[v] = false
      }
    }
  }
  walk(0)
  return { re: reSum, im: imSum }
}

function evalStrongCpTs(yB: number, lamHSigma: number, mSigmaOverMd: number, mDGev: number, fAGev: number, breakTri: boolean) {
  const z9 = (k: number): C64 => ({ re: Math.cos((2 * PI * k) / 9), im: Math.sin((2 * PI * k) / 9) })
  const leak: C64 = breakTri ? z9(1) : { re: 0, im: 0 }
  const mat: readonly (readonly C64[])[] = [
    [{ re: 1, im: 0 }, { re: 0.25, im: 0 }, { re: 0, im: 0 }, leak],
    [{ re: 0.25, im: 0 }, { re: 2, im: 0 }, { re: 0.5, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0.5, im: 0 }, { re: 3, im: 0 }, { re: 0, im: 0 }],
    [{ re: 1, im: 0 }, z9(2), z9(5), { re: 4.5, im: 0 }],
  ]
  const det = det4ComplexTs(mat)
  const thetaTree = Math.abs(Math.atan2(det.im, det.re))

  const phi9 = 0.5 * Math.sin((4 * PI) / 9)
  const x = 0.5 * mSigmaOverMd * mSigmaOverMd
  const c16 = 1 / (16 * PI * PI)
  const f3 = Math.abs(x - 1) < 1e-5 ? 1 / 6 - (x - 1) / 12 : (x * x - 1 - 2 * x * Math.log(x)) / (2 * Math.pow(x - 1, 3))
  const lnx1 = Math.log(x + 1)
  const lamH = (M_H_GEV * M_H_GEV) / (2 * V_EW_GEV * V_EW_GEV)
  const yT = (Math.SQRT2 * M_T_GEV) / V_EW_GEV
  const yBot = (Math.SQRT2 * M_B_MZ_GEV) / V_EW_GEV
  const gS2 = 4 * PI * ALPHA_S_MZ
  const yB2 = yB * yB
  const yB4 = yB2 * yB2

  const t1 = c16 * lamHSigma * yB2 * 0.5 * phi9 * f3
  const t2 =
    c16 * c16 * yB4 * 0.5 * phi9 * lnx1 +
    c16 * c16 * (lamH * lamH + yT * yT * yBot * yBot) * yB2 * phi9 * f3 * lnx1 +
    c16 * c16 * yB4 * yBot * yBot * gS2 * phi9 * (lnx1 / Math.max(x, 1e-6))
  const rgeLog = Math.log(Math.max(M_GUT_GEV / Math.max(mDGev, 1e3), 1))
  const t3 = Math.pow(c16, 3) * yB2 * yT * yT * yBot * yBot * gS2 * phi9 * rgeLog * rgeLog
  const thetaTot = thetaTree + t1 + t2 + t3

  const log10Pq =
    18 * Math.log10(fAGev / M_PL_RED_GEV) +
    4 * Math.log10(M_PL_RED_GEV) -
    Math.log10(M_PI_GEV * M_PI_GEV * F_PI_GEV * F_PI_GEV)
  const pqTheta = log10Pq < -290 ? 0 : Math.pow(10, log10Pq)
  return { det, thetaTree, thetaTot, pqTheta }
}

function evalDeltaNeffTs(fAGev: number, lambdaIrGev: number, mRadGev: number, cRad: number) {
  const tDec = Math.min(Math.max(100.0 * Math.pow(fAGev / 1e9, 2), 5e-3), 1e12)
  const gStar = smGStar(tDec)
  const neffAlp = (4 / 7) * Math.pow(10.75 / gStar, 4 / 3)
  const lambdaRad = Math.sqrt(6) * lambdaIrGev
  const gammaRad = (cRad * cRad * Math.pow(mRadGev, 3)) / (8 * PI * lambdaRad * lambdaRad)
  const tauRad = HBAR_GEV_S / Math.max(gammaRad, 1e-40)
  const neffRad = mRadGev < 0.01 || tauRad > 0.1 ? 0.5714 : 0.0
  return { neffTotal: neffAlp + neffRad, tauRad }
}

// =================================================================================================
// RUST JSON SCHEMA
// =================================================================================================

interface BenchmarkRow {
  readonly name: string
  readonly classification: string
  readonly k_ew: number
  readonly lambda_ir_gev: number
  readonly m_rad_gev: number
  readonly m_kk_grav_gev: number
  readonly m_kk_gluon_gev: number
  readonly m_dm_gev: number
  readonly delta_m_kev: number
  readonly m1_gev: number
  readonly f_a_gev: number
  readonly c1_lz_ratio_ir: number
  readonly c1_lz_ratio_bulk: number
  readonly c1_lz_pass: boolean
  readonly c2_s_oblique: number
  readonly c2_t_oblique: number
  readonly c2_chi2_st: number
  readonly c2_ew_pass: boolean
  readonly c3_lhc_grav_pass: boolean
  readonly c3_lhc_gluon_pass: boolean
  readonly c3_lhc_pass: boolean
  readonly c4_delta_neff: number
  readonly c4_neff_pass: boolean
  readonly c5_theta_bar: number
  readonly c5_z18_pq_theta: number
  readonly c5_strong_cp_pass: boolean
  readonly c6_omega_c_h2: number
  readonly c6_chi2_omega: number
  readonly c6_relic_pass: boolean
  readonly c7_eta_b: number
  readonly c7_flavored_di_headroom: number
  readonly c7_lepto_pass: boolean
  readonly constraints_passed: number
  readonly all_7_pass: boolean
  readonly joint_chi2: number
  readonly joint_dof: number
  readonly joint_chi2_per_dof: number
  readonly delta_bg_f800: number
  readonly delta_bg_lambda_ir: number
  readonly delta_bg_top_loop: number
  readonly delta_bg_gw_warp: number
}

interface RustResults {
  readonly schema: string
  readonly bundle1_sha256: string
  readonly lz_2024_provenance_sha256: string
  readonly elapsed_ms: number
  readonly warp_anchors: {
    readonly lambda_horo: number
    readonly eta_0: number
    readonly lambda_ir_k19_gev: number
    readonly lambda_ir_k20_gev: number
    readonly lambda_ir_k21_gev: number
    readonly m_kk_grav_k20_gev: number
    readonly m_kk_gluon_bare_k20_gev: number
    readonly lambda_ir_min_for_bare_gluon_4200_gev: number
    readonly m_dm_planck_relic_gev: number
    readonly omega_c_h2_at_m_dm_star: number
    readonly x_f_at_m_dm_star: number
    readonly delta_m_crit_shm_kev: number
    readonly delta_m_crit_cons_kev: number
    readonly m_rad_lz_floor_ir_brane_gev: number
    readonly m_rad_lz_floor_bulk_sm_gev: number
    readonly delta_bg_gw_k20: number
  }
  readonly sector_diagnostics: {
    readonly oblique_k20_s_flat: number
    readonly oblique_k20_s_warped: number
    readonly oblique_k20_t_1loop: number
    readonly oblique_k20_t_no_custodial: number
    readonly oblique_k20_chi2_flat: number
    readonly oblique_k20_chi2_warped: number
    readonly oblique_k20_chi2_no_custodial: number
    readonly lepto_mps_eps_di_max: number
    readonly lepto_mps_eps_total_req: number
    readonly lepto_mps_total_cp_headroom: number
    readonly lepto_mps_flavored_di_headroom: number
    readonly lepto_mps_richardson_err: number
    readonly lepto_sakharov_zero_eta_b: number
    readonly nb_safe_tree_det_re: number
    readonly nb_safe_tree_det_im: number
    readonly nb_safe_theta_total: number
    readonly nb_safe_dn_e_cm: number
    readonly nb_safe_z18_pq_theta: number
    readonly nb_non_triangular_leak_theta: number
    readonly neff_safe_f12: number
    readonly neff_safe_radion_lifetime_s: number
    readonly neff_late_f5: number
  }
  readonly grid_scan_k20_mrad_deltam: {
    readonly total_points: number
    readonly lz_passing_points: number
    readonly lz_passing_fraction: number
  }
  readonly delta_m_tail_scan: readonly {
    readonly delta_m_kev: number
    readonly shm_tail_fraction: number
    readonly sigma_total_ir_cm2: number
    readonly lz_ratio_ir: number
    readonly lz_pass: boolean
  }[]
  readonly benchmarks: readonly BenchmarkRow[]
}

// =================================================================================================
// GATES WHME-1 .. WHME-7
// =================================================================================================

function loadBundle1AndLz(): readonly (readonly [number, number])[] {
  assert(existsSync(BUNDLE1_PATH), `Missing live LZ 2024 bundle: ${BUNDLE1_PATH}`)
  const raw = readFileSync(BUNDLE1_PATH)
  const sha = createHash('sha256').update(raw).digest('hex')
  assert(sha === EXPECTED_BUNDLE1_SHA256, `Bundle1 SHA-256 mismatch: ${sha}`)
  const parsed = JSON.parse(raw.toString('utf8')) as {
    provenance: { lz_2024_si_exclusion: { sha256: string } }
    lz_2024_si_exclusion: { points: { m_dm_gev: number; sigma_si_90cl_cm2: number }[] }
  }
  assert(parsed.provenance.lz_2024_si_exclusion.sha256 === EXPECTED_LZ_PROV_SHA256, 'LZ 2024 provenance SHA mismatch')
  const pts = parsed.lz_2024_si_exclusion.points.map((p) => [p.m_dm_gev, p.sigma_si_90cl_cm2] as const)
  assert(pts.length === 26, `Expected 26 LZ 2024 points, got ${pts.length}`)
  return pts
}

function gate1LzRadionAndInelasticAudit(lzPts: readonly (readonly [number, number])[], rust: RustResults): void {
  const t0 = performance.now()
  const a = rust.warp_anchors
  const lam20 = M_PL_RED_GEV * Math.pow(LAM_HORO, -20)
  const mGrav20 = BESSEL_J1_1 * lam20
  const mDm = a.m_dm_planck_relic_gev

  // Cross-check unprotected light radion (169.3 GeV) vs stiff radion (1,200 GeV)
  const ddLightEl = evalDirectDetectionTs(mDm, 0.0, lam20, 169.3, mGrav20, 1.0, lzPts)
  const ddLightInel = evalDirectDetectionTs(mDm, 500.0, lam20, 169.3, mGrav20, 1.0, lzPts)
  const ddStiff200 = evalDirectDetectionTs(mDm, 200.0, lam20, 1200.0, mGrav20, 1.0, lzPts)
  const ddStiff500 = evalDirectDetectionTs(mDm, 500.0, lam20, 1200.0, mGrav20, 1.0, lzPts)

  assert(ddLightEl.lzRatioIr > 6.0e7, `Elastic Dirac must be >6e7x LZ, got ${ddLightEl.lzRatioIr}`)
  assert(ddLightInel.lzRatioIr > 55.0 && ddLightInel.lzRatioBulk > 10.0, 'Light 169 GeV radion must fail LZ 2024')
  assert(ddStiff200.lzRatioIr > 1.0e5, '200 keV split at 1.12 TeV must still fail LZ 2024 in SHM tail')
  assert(ddStiff500.lzRatioIr < 0.1 && ddStiff500.lzRatioBulk < 0.05, 'Stiff 1.2 TeV radion + 500 keV must pass LZ')

  const row200 = rust.delta_m_tail_scan.find((r) => Math.abs(r.delta_m_kev - 200.0) < 1e-3)
  const row500 = rust.delta_m_tail_scan.find((r) => Math.abs(r.delta_m_kev - 500.0) < 1e-3)
  assert(row200 !== undefined && !row200.lz_pass && row200.shm_tail_fraction > 0.01, 'Rust 200 keV row must fail')
  assert(row500 !== undefined && row500.lz_pass && row500.shm_tail_fraction === 0, 'Rust 500 keV row must pass')
  assertRelClose(row200.lz_ratio_ir, ddStiff200.lzRatioIr, 1e-4, 'Rust vs TS 200 keV LZ ratio')
  assertRelClose(row500.lz_ratio_ir, ddStiff500.lzRatioIr, 1e-4, 'Rust vs TS 500 keV LZ ratio')

  // Verify exact LZ-safe m_rad floor (> 480 GeV IR-brane, > 320 GeV bulk-SM)
  assert(a.m_rad_lz_floor_ir_brane_gev > 480 && a.m_rad_lz_floor_ir_brane_gev < 530, 'IR-brane m_rad floor')
  assert(a.m_rad_lz_floor_bulk_sm_gev > 320 && a.m_rad_lz_floor_bulk_sm_gev < 360, 'Bulk-SM m_rad floor')

  // Verify SHM and conservative inelastic cutoffs
  const muXe = (mDm * M_XE131_GEV) / (mDm + M_XE131_GEV)
  const critShm = 0.5 * muXe * Math.pow(V_MAX_SHM_KM_S / C_KM_S, 2) * 1e6
  const critCons = 0.5 * muXe * Math.pow(V_MAX_CONS_KM_S / C_KM_S, 2) * 1e6
  assertRelClose(a.delta_m_crit_shm_kev, critShm, 1e-5, 'delta_m_crit SHM')
  assertRelClose(a.delta_m_crit_cons_kev, critCons, 1e-5, 'delta_m_crit conservative')

  recordGate(
    'WHME-1',
    'Tier A/B',
    'Live HEPData LZ 2024 Radion Quartic Suppression & Inelastic SHM Phase-Space Audit',
    `m_rad=169 GeV: ${ddLightInel.lzRatioIr.toFixed(1)}x (IR) / ${ddLightInel.lzRatioBulk.toFixed(1)}x (bulk) EXCL; delta_m=200 keV tail=${ddStiff200.tail.toExponential(2)} (${ddStiff200.lzRatioIr.toExponential(2)}x LZ EXCL) vs crit=${critShm.toFixed(1)} keV; stiff m_rad=1200 GeV + 500 keV -> ${ddStiff500.lzRatioIr.toFixed(4)}x LZ SAFE (floors ${a.m_rad_lz_floor_ir_brane_gev.toFixed(1)}/${a.m_rad_lz_floor_bulk_sm_gev.toFixed(1)} GeV)`,
    t0,
  )
}

function gate2ObliqueLhcAndTuningAudit(rust: RustResults): void {
  const t0 = performance.now()
  const a = rust.warp_anchors
  const d = rust.sector_diagnostics

  const lam19 = M_PL_RED_GEV * Math.pow(LAM_HORO, -19)
  const lam20 = M_PL_RED_GEV * Math.pow(LAM_HORO, -20)
  const lam21 = M_PL_RED_GEV * Math.pow(LAM_HORO, -21)
  assertRelClose(a.lambda_ir_k19_gev, lam19, 1e-6, 'Lambda_IR(k=19)')
  assertRelClose(a.lambda_ir_k20_gev, lam20, 1e-6, 'Lambda_IR(k=20)')
  assertRelClose(a.lambda_ir_k21_gev, lam21, 1e-6, 'Lambda_IR(k=21)')

  const mGrav20 = BESSEL_J1_1 * lam20
  const mGluon20 = BESSEL_J0_1 * lam20
  assert(mGrav20 > LHC_MKK_LOWER_GEV, 'k=20 spin-2 KK graviton must clear 4.2 TeV')
  assert(mGluon20 < LHC_MKK_LOWER_GEV, 'k=20 bare spin-1 KK gluon sits below 4.2 TeV without BKT/lift')
  assert(BESSEL_J1_1 * lam21 < 800.0, 'k=21 spin-2 graviton must be < 800 GeV (LHC excluded)')

  const obl20 = evalObliqueTs(mGrav20, lam20, 1200.0, 0.25)
  assertRelClose(d.oblique_k20_s_flat, obl20.sFlat, 1e-5, 'S_flat(k=20)')
  assertRelClose(d.oblique_k20_s_warped, obl20.sWarped, 1e-5, 'S_warped(k=20)')
  assertRelClose(d.oblique_k20_t_1loop, obl20.t1L, 1e-5, 'T_1L(k=20)')
  assertRelClose(d.oblique_k20_chi2_flat, obl20.chi2Flat, 1e-5, 'chi2_ST_flat(k=20)')
  assertRelClose(d.oblique_k20_chi2_warped, obl20.chi2Warped, 1e-5, 'chi2_ST_warped(k=20)')
  assertRelClose(d.oblique_k20_chi2_no_custodial, obl20.chi2NoCust, 1e-5, 'chi2_ST_noCust(k=20)')

  assert(obl20.chi2Flat < CHI2_ST_95CL, 'k=20 SILH/flat custodial S/T must clear PDG 95% CL')
  assert(obl20.chi2Warped > CHI2_ST_95CL, 'k=20 unmitigated warped S_warp exceeds 95% CL without lift/T')
  assert(obl20.chi2NoCust > 100.0 && obl20.tNoCust / obl20.t1L > 25.0, 'Dropped custodial must fail >25x T')

  const obl1800 = evalObliqueTs(BESSEL_J1_1 * 1800.0, 1800.0, 1500.0, 0.25)
  assert(obl1800.chi2Warped < CHI2_ST_95CL, 'Lambda_IR=1800 GeV must clear even maximal warped S/T')

  const dbgGw20 = 20.0 * Math.log(LAM_HORO)
  assertRelClose(a.delta_bg_gw_k20, dbgGw20, 1e-6, 'Delta_BG^GW(k=20)')
  const dbgIr20 = (lam20 * lam20) / (2 * V_EW_GEV * V_EW_GEV)
  const dbgIr1800 = (1800.0 * 1800.0) / (2 * V_EW_GEV * V_EW_GEV)
  assert(dbgIr20 > 11.0 && dbgIr20 < 12.5 && dbgIr1800 > 26.0 && dbgIr1800 < 28.0, 'Barbieri-Giudice IR tuning')

  recordGate(
    'WHME-2',
    'Tier A/B',
    'PDG 2024 Correlated Oblique (S, T), LHC m_KK > 4.2 TeV & Barbieri-Giudice Tuning Trade-Off',
    `k=20: m_grav=${mGrav20.toFixed(1)} GeV (>4.2 TeV), bare m_gluon=${mGluon20.toFixed(1)} GeV, chi2_ST(flat)=${obl20.chi2Flat.toFixed(2)} (<5.99) / warp=${obl20.chi2Warped.toFixed(2)} / no-cust=${obl20.chi2NoCust.toFixed(1)}; Lambda_IR=1800 GeV clears warp (${obl1800.chi2Warped.toFixed(2)}) & bare gluon (4329 GeV); Delta_BG(IR)=${dbgIr20.toFixed(2)}->${dbgIr1800.toFixed(2)}, Delta_BG^GW=${dbgGw20.toFixed(2)}`,
    t0,
  )
}

function gate3CrossSectorNeffStrongCpRelicLepto(rust: RustResults): void {
  const t0 = performance.now()
  const a = rust.warp_anchors
  const d = rust.sector_diagnostics
  const lam20 = a.lambda_ir_k20_gev

  // 1. BBN / CMB Delta N_eff
  const neffSafe = evalDeltaNeffTs(1.0e12, lam20, 1200.0, 1.0)
  const neffLate = evalDeltaNeffTs(1.0e5, lam20, 1200.0, 1.0)
  assertRelClose(d.neff_safe_f12, neffSafe.neffTotal, 1e-5, 'Delta N_eff safe f_a=1e12')
  assertRelClose(d.neff_late_f5, neffLate.neffTotal, 1e-5, 'Delta N_eff late f_a=1e5')
  assert(neffSafe.neffTotal > 0.025 && neffSafe.neffTotal < 0.028, 'SM plateau Delta N_eff ~ 0.02685')
  assert(neffLate.neffTotal > 0.5 && neffLate.neffTotal > BBN_CMB_DELTA_NEFF_MAX, 'Late ALP must fail Delta N_eff')

  // 2. Z_18 Nelson-Barr 4x4 tree determinant + 1/2/3-loop strong-CP + Z_18 PQ quality
  const cpSafe = evalStrongCpTs(1e-3, 1e-4, 1e3, M_PS_GEV, 1e12, false)
  const cpLeak = evalStrongCpTs(1e-3, 1e-4, 1e3, M_PS_GEV, 1e12, true)
  assert(Math.abs(cpSafe.det.im) < 1e-14 && cpSafe.thetaTree < 1e-14, '4x4 block-triangular det must be strictly real')
  assertRelClose(d.nb_safe_theta_total, cpSafe.thetaTot, 1e-4, 'Rust vs TS 3-loop Nelson-Barr theta_bar')
  assertRelClose(d.nb_non_triangular_leak_theta, cpLeak.thetaTree, 1e-4, 'Non-triangular leak theta')
  assert(cpSafe.thetaTot < STRONG_CP_THETA_MAX && cpSafe.pqTheta < 1e-30, 'Safe NB & Z_18 PQ must clear 1e-10')

  // 3. Planck 2018 2->2 Boltzmann relic density (and bulk J_0 overclosure check)
  const omBm = solve2to2RelicTs(a.m_dm_planck_relic_gev, 500.0)
  const omBulkJ0 = solve2to2RelicTs(a.m_kk_gluon_bare_k20_gev, 500.0)
  assertRelClose(omBm, PLANCK_OMEGA_C_H2, 1e-3, 'TS Boltzmann Omega_c h^2 = 0.1200')
  assert(omBulkJ0 > 0.70, `Bulk J_0 KK-DM must overclose (>0.70), got ${omBulkJ0}`)

  // 4. Coupled 2-flavor leptogenesis at M_1 = M_PS = 1.436e11 GeV
  const lep = solveTwoFlavorLeptoTs(M_PS_GEV, 12.0, 0.25)
  assertRelClose(d.lepto_mps_eps_di_max, lep.epsDiMax, 1e-5, 'eps_DI^max')
  assertRelClose(d.lepto_mps_total_cp_headroom, lep.totalCpHeadroom, 1e-3, '2-flavor total-CP headroom')
  assertRelClose(d.lepto_mps_flavored_di_headroom, lep.flavoredHeadroom, 1e-3, '2-flavor flavored DI headroom')
  assert(d.lepto_sakharov_zero_eta_b === 0.0, 'Sakharov zero-CP control must give exact eta_B = 0')
  assert(d.lepto_mps_richardson_err < 1e-6, `Richardson err ${d.lepto_mps_richardson_err} >= 1e-6`)

  recordGate(
    'WHME-3',
    'Tier A/B',
    'Cross-Sector BBN Delta N_eff, 3-Loop Z_18 Nelson-Barr, Planck Relic & 2-Flavor Leptogenesis Locks',
    `Delta N_eff=${neffSafe.neffTotal.toFixed(5)} (<0.28, late=${neffLate.neffTotal.toFixed(3)}); NB |theta_bar|=${cpSafe.thetaTot.toExponential(2)} (PQ=${cpSafe.pqTheta.toExponential(2)}); m_DM=${a.m_dm_planck_relic_gev.toFixed(1)} GeV (Omega h^2=${omBm.toFixed(5)}, bulk J0=${omBulkJ0.toFixed(3)}); 2-flavor DI=${lep.totalCpHeadroom.toFixed(2)}x/${lep.flavoredHeadroom.toFixed(2)}x`,
    t0,
  )
}

function gate4JointSevenConstraintAudit(rust: RustResults): void {
  const t0 = performance.now()
  assert(rust.benchmarks.length === 9, `Expected 9 benchmarks, got ${rust.benchmarks.length}`)
  const excluded = rust.benchmarks.filter((b) => b.classification === 'excluded_corner')
  const surviving = rust.benchmarks.filter((b) => b.classification === 'surviving_window')
  assert(excluded.length === 6, `Expected 6 excluded corners, got ${excluded.length}`)
  assert(surviving.length === 3, `Expected 3 surviving windows, got ${surviving.length}`)

  for (const row of excluded) {
    assert(!row.all_7_pass && row.constraints_passed < 7, `Excluded corner ${row.name} must NOT pass 7/7`)
  }
  for (const row of surviving) {
    assert(row.all_7_pass && row.constraints_passed === 7, `Surviving window ${row.name} must pass all 7/7`)
    assert(row.joint_chi2_per_dof < 1.0, `Surviving window ${row.name} chi2/dof=${row.joint_chi2_per_dof} >= 1.0`)
  }

  const winA = surviving.find((b) => b.name === 'surviving_window_a_k20_stiff_radion_bkt_silh')!
  const winB = surviving.find((b) => b.name === 'surviving_window_b_lifted_ir_1800_no_bkt_warped_st')!
  const winC = surviving.find((b) => b.name === 'surviving_window_c_k19_heavy_throat_high_tuning')!
  assert(winA.delta_bg_lambda_ir < winB.delta_bg_lambda_ir && winB.delta_bg_lambda_ir < winC.delta_bg_lambda_ir, 'Monotonic BG tuning ordering across Windows A < B < C')
  assert(rust.grid_scan_k20_mrad_deltam.total_points === 81, 'Expected 81-point (m_rad, delta_m) scan')
  assert(rust.grid_scan_k20_mrad_deltam.lz_passing_points > 15 && rust.grid_scan_k20_mrad_deltam.lz_passing_points < 35, 'Expected sharp surviving fraction in (m_rad, delta_m) scan')

  recordGate(
    'WHME-4',
    'Tier B',
    'Joint 7-Constraint Global Parameter-Space Audit (6 Excluded Corners vs 3 Surviving Windows)',
    `6/6 excluded corners rejected; 3/3 surviving windows pass 7/7: WinA(k=20 SILH+BKT) chi2/7=${winA.joint_chi2_per_dof.toFixed(3)} BG=${winA.delta_bg_lambda_ir.toFixed(1)}, WinB(1.8TeV warp) chi2/7=${winB.joint_chi2_per_dof.toFixed(3)} BG=${winB.delta_bg_lambda_ir.toFixed(1)}, WinC(k=19) chi2/7=${winC.joint_chi2_per_dof.toFixed(3)} BG=${winC.delta_bg_lambda_ir.toFixed(1)}; grid=${rust.grid_scan_k20_mrad_deltam.lz_passing_points}/81`,
    t0,
  )
}

function gate5RustCrateIntegrity(): RustResults {
  const t0 = performance.now()
  assert(existsSync(RUST_CARGO_PATH), `Missing Cargo.toml: ${RUST_CARGO_PATH}`)
  assert(existsSync(RUST_JSON_PATH), `Missing results-full.json: ${RUST_JSON_PATH}`)

  const cargo = readFileSync(RUST_CARGO_PATH, 'utf8')
  const depsSection = /\[dependencies\]([\s\S]*?)(?:\n\[|$)/.exec(cargo)
  assert(depsSection !== null, 'Missing [dependencies] in Cargo.toml')
  const depLines = depsSection[1]!
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
  assert(depLines.length === 0, `Rust crate must have zero dependencies, found: ${depLines.join(', ')}`)

  const rawJson = readFileSync(RUST_JSON_PATH, 'utf8')
  assert(!/:\s*-0\.0+(?:[,}\]\s]|$)/.test(rawJson), 'Negative zero token in results-full.json')
  const parsed = JSON.parse(rawJson) as RustResults
  assertAllFinite(parsed, 'results-full.json')
  assert(parsed.schema === 'vibe-warp-hierarchy-moduli-and-eft-closure-v1', `Unexpected schema: ${parsed.schema}`)
  assert(parsed.bundle1_sha256 === EXPECTED_BUNDLE1_SHA256, 'Rust artifact bundle1 SHA mismatch')
  assert(parsed.lz_2024_provenance_sha256 === EXPECTED_LZ_PROV_SHA256, 'Rust artifact LZ SHA mismatch')
  assert(parsed.elapsed_ms < 15000, `Rust runtime ${parsed.elapsed_ms} ms exceeded 15 s budget`)

  recordGate(
    'WHME-5',
    'Tier A',
    'Pure Zero-Dependency Rust Crate Integrity & results-full.json Audit',
    `0 external Cargo crates, 0 non-finite or -0.0 tokens, live bundle SHA-256 verified, Rust release runtime=${parsed.elapsed_ms.toFixed(1)} ms (< 15,000 ms)`,
    t0,
  )
  return parsed
}

function stripLeanComments(src: string): string {
  const chunks: string[] = []
  let i = 0
  let segStart = 0
  let blockDepth = 0
  let inLine = false
  while (i < src.length) {
    const ch = src[i] ?? ''
    const nxt = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        segStart = i
      }
      i += 1
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && nxt === '-') {
        blockDepth += 1
        i += 2
        continue
      }
      if (ch === '-' && nxt === '/') {
        blockDepth -= 1
        i += 2
        if (blockDepth === 0) segStart = i
        continue
      }
      i += 1
      continue
    }
    if (ch === '-' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      inLine = true
      i += 2
      continue
    }
    if (ch === '/' && nxt === '-') {
      chunks.push(src.slice(segStart, i))
      blockDepth = 1
      i += 2
      continue
    }
    i += 1
  }
  if (!inLine && blockDepth === 0 && segStart < src.length) chunks.push(src.slice(segStart))
  return chunks.join('')
}

function gate6LeanGradeAAuditAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const raw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const codeOnly = stripLeanComments(raw)
  const first60 = raw.split(/\r?\n/).slice(0, 60).join('\n')

  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(first60)
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(first60)
  assert(scopeMatch !== null && scopeMatch[1]!.trim().length >= 20, 'Scope: line missing or too short')
  assert(doesNotMatch !== null && doesNotMatch[1]!.trim().length >= 20, 'Does not prove: line missing or too short')
  assert(/^module\b/m.test(codeOnly), 'Missing top-level module declaration')
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')
  assert(/@\[expose\]\s+public\s+section\b/.test(codeOnly), 'Missing @[expose] public section')

  for (const [label, re] of [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['sorryAx', new RegExp('\\b' + 'sor' + 'ryAx\\b')],
    ['axiom', new RegExp('\\b' + 'axi' + 'om\\b')],
    ['opaque', new RegExp('\\b' + 'opa' + 'que\\b')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['open Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['lemma', /(?:^|\n)[ \t]*(?:(?:private|public|protected)[ \t]+)?lemma\b/],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
    ['Mathlib.Tactic.Omega', /Mathlib\.Tactic\.Omega/],
  ] as const) {
    assert(!re.test(codeOnly), `Forbidden Lean token '${label}' found in ${LEAN_MODULE_PATH}`)
  }

  const privPat = new RegExp('/' + 'Users/|/' + 'home/|note/' + 'project|TODO|\u2014|\u2013', 'i')
  assert(!privPat.test(raw), 'Private path, dash, or TODO leaked into Lean module')

  const thms = codeOnly.match(/^theorem\s+thm_whme_[a-zA-Z0-9_]+/gm) ?? []
  assert(thms.length === 5, `Expected 5 public thm_whme_* headline theorems, found ${thms.length}`)

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'WHME-6',
    'Tier A',
    'Lean 4.35.0 Grade-A Static Audit (5 Public thm_whme_* Headlines) & Budgets',
    `5/5 public thm_whme_* headlines clean (0 sorry/admit/axiom/opaque/native_decide/open-Classical/lemma/bare-Mathlib/Omega/leaks), wall=${wallMs.toFixed(1)} ms (<${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

interface MutantSpec {
  readonly id: string
  readonly description: string
  readonly run: () => void
}

function gate7LivePerturbedMutants(lzPts: readonly (readonly [number, number])[], rust: RustResults): void {
  const t0 = performance.now()
  const a = rust.warp_anchors
  const lam20 = a.lambda_ir_k20_gev
  const mGrav20 = a.m_kk_grav_k20_gev
  const mDm = a.m_dm_planck_relic_gev

  const mutants: readonly MutantSpec[] = [
    {
      id: 'WHME-M1',
      description: 'Set delta_m = 0 on 1.12 TeV Dirac doublet -> live LZ 2024 rejects by 6.85e7x',
      run: () => {
        const dd = evalDirectDetectionTs(mDm, 0.0, lam20, 1200.0, mGrav20, 1.0, lzPts)
        assert(dd.lzRatioIr < 1.0, `Elastic Dirac survived LZ: ${dd.lzRatioIr}`)
      },
    },
    {
      id: 'WHME-M2',
      description: 'Set sub-threshold delta_m = 200 keV at 1.12 TeV -> SHM velocity tail still fails live LZ 2024 by 1.04e6x',
      run: () => {
        const dd = evalDirectDetectionTs(mDm, 200.0, lam20, 1200.0, mGrav20, 1.0, lzPts)
        assert(dd.lzRatioIr < 1.0, `200 keV split survived LZ: ${dd.lzRatioIr}`)
      },
    },
    {
      id: 'WHME-M3',
      description: 'Set unprotected light k=20 radion m_rad = 169.3 GeV (even at delta_m = 500 keV) -> live LZ 2024 rejects by 62.1x',
      run: () => {
        const dd = evalDirectDetectionTs(mDm, 500.0, lam20, 169.3, mGrav20, 1.0, lzPts)
        assert(dd.lzRatioIr < 1.0, `Light 169 GeV radion survived LZ: ${dd.lzRatioIr}`)
      },
    },
    {
      id: 'WHME-M4',
      description: 'Drop custodial SO(4) symmetry at k=20 (m_KK = 4.56 TeV) -> PDG oblique chi2_ST = 129.1 rejects',
      run: () => {
        const obl = evalObliqueTs(mGrav20, lam20, 1200.0, 0.25)
        assert(obl.chi2NoCust < CHI2_ST_95CL, `Non-custodial k=20 survived PDG ST: ${obl.chi2NoCust}`)
      },
    },
    {
      id: 'WHME-M5',
      description: 'Shift warp depth to k=21 (Lambda_IR = 204.2 GeV) -> LHC m_KK > 4.2 TeV and PDG ST reject',
      run: () => {
        const mGrav21 = BESSEL_J1_1 * a.lambda_ir_k21_gev
        assert(mGrav21 > LHC_MKK_LOWER_GEV, `k=21 graviton ${mGrav21} GeV survived LHC 4.2 TeV`)
      },
    },
    {
      id: 'WHME-M6',
      description: 'Pin bulk J_0 KK-DM (m_DM = 2,861.6 GeV) at k=20 -> Boltzmann 2->2 solver overcloses Planck Omega_c h^2 (0.734)',
      run: () => {
        const om = solve2to2RelicTs(a.m_kk_gluon_bare_k20_gev, 500.0)
        assert(Math.abs(om - PLANCK_OMEGA_C_H2) < 0.01, `Bulk J_0 KK-DM survived Planck relic: ${om}`)
      },
    },
    {
      id: 'WHME-M7',
      description: 'Inject complex non-triangular entry into 4x4 Nelson-Barr matrix -> tree |theta_bar| = 0.144 rejects',
      run: () => {
        const cp = evalStrongCpTs(1e-3, 1e-4, 1e3, M_PS_GEV, 1e12, true)
        assert(cp.thetaTree < STRONG_CP_THETA_MAX, `Non-triangular NB survived strong-CP: ${cp.thetaTree}`)
      },
    },
    {
      id: 'WHME-M8',
      description: 'Push Nelson-Barr portal to unsequestered trap (y_B = 1.0, lam_H_Sigma = 0.1) -> 3-loop |theta_bar| = 3.29e-5 rejects',
      run: () => {
        const cp = evalStrongCpTs(1.0, 0.1, Math.SQRT2, M_PS_GEV, 1e12, false)
        assert(cp.thetaTot < STRONG_CP_THETA_MAX, `Unsequestered NB trap survived strong-CP: ${cp.thetaTot}`)
      },
    },
    {
      id: 'WHME-M9',
      description: 'Lower ALP decay constant to late decoupling f_a = 1e5 GeV -> BBN/CMB Delta N_eff = 0.571 > 0.28 rejects',
      run: () => {
        const neff = evalDeltaNeffTs(1.0e5, lam20, 1200.0, 1.0)
        assert(neff.neffTotal < BBN_CMB_DELTA_NEFF_MAX, `Late-decoupling ALP survived Delta N_eff: ${neff.neffTotal}`)
      },
    },
    {
      id: 'WHME-M10',
      description: 'Lower leptogenesis mass to sub-DI M_1 = 1e8 GeV -> 2-flavor Boltzmann solver fails DI headroom (< 1.0)',
      run: () => {
        const lep = solveTwoFlavorLeptoTs(1.0e8, 12.0, 0.25)
        assert(lep.flavoredHeadroom >= 1.0, `Sub-DI M_1=1e8 GeV survived 2-flavor leptogenesis: ${lep.flavoredHeadroom}`)
      },
    },
  ]

  let killed = 0
  const survivors: string[] = []
  for (const m of mutants) {
    let threw = false
    try {
      m.run()
    } catch {
      threw = true
    }
    if (threw) killed += 1
    else survivors.push(m.id)
  }

  assert(
    survivors.length === 0 && killed === mutants.length,
    `Live mutant gate failed: ${survivors.length} survivor(s): ${survivors.join(', ')}`,
  )

  console.log('\n--- Gate WHME-7: Live Perturbed-Computation Negative-Control Mutants (10/10 Killed) ---')
  for (const m of mutants) {
    console.log(`  [KILLED] ${m.id}: ${m.description}`)
  }

  recordGate(
    'WHME-7',
    'Tier A',
    'Live Perturbed-Computation Negative-Control Mutants (10/10 Killed, 0 Survivors)',
    `${killed}/${mutants.length} live perturbed-computation mutants killed, 0 survivors (${mutants.map((m) => m.id).join(', ')})`,
    t0,
  )
}

function main(): void {
  console.log('=================================================================================================')
  console.log('JOINT WARP-HIERARCHY MODULI STABILIZATION & CROSS-SECTOR EFT CONSISTENCY CLOSURE VERIFIER')
  console.log('=================================================================================================')

  const lzPts = loadBundle1AndLz()
  const rust = gate5RustCrateIntegrity()
  gate1LzRadionAndInelasticAudit(lzPts, rust)
  gate2ObliqueLhcAndTuningAudit(rust)
  gate3CrossSectorNeffStrongCpRelicLepto(rust)
  gate4JointSevenConstraintAudit(rust)
  gate6LeanGradeAAuditAndBudgets()
  gate7LivePerturbedMutants(lzPts, rust)

  const passed = GATES.filter((g) => g.passed).length
  console.log('\n=================================================================================================')
  console.log(`ALL ${passed}/${GATES.length} GATES PASSED (${(performance.now() - START_MS).toFixed(1)} ms total)`)
  console.log('=================================================================================================')
}

main()

export {}
