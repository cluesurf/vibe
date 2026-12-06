// =================================================================================================
// MACRO GENERAL RELATIVITY, ROTATING KERR HORIZONS, STRUCTURE GROWTH & COSMOLOGY FRONTIERS SUITE
// =================================================================================================
//
// Standalone (Node built-ins + code/verify/mutant only, zero external package imports), strictly
// deterministic (zero Math.random), strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters --noImplicitAny), zero working-directory dependence
// (resolves paths via import.meta.url), fast (< 5 s, < 256 MB RSS), fail-closed (hard assert()
// on every gate), ending with `export {}`.
//
// Mirrors the four Lean 4.35.0 headline theorems in
// `code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean`:
//   1. `Vibe.MacroGRKerrAndCosmologyFrontiers.thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification`
//   2. `Vibe.MacroGRKerrAndCosmologyFrontiers.thm_mgkc_hellings_downs_overlap_and_controls`
//   3. `Vibe.MacroGRKerrAndCosmologyFrontiers.thm_mgkc_eds_linear_growth_ode_basis`
//   4. `Vibe.MacroGRKerrAndCosmologyFrontiers.thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency`
//
// Epistemic Scope Ledger (Tier A / Tier B / Tier C):
//   - Tier A (Exact Analytical & Formal Identities): Kerr horizon ordering, Vieta relations,
//     surface gravity, extremal limit, Rindler echo reduction & spin amplification; Bardeen
//     shadow boundary, equatorial photon orbits r_{ph,+-}, exact R''(r_0) = 6 r_0^2 Lyapunov
//     exponent, eikonal QNM & photon-ring demagnification; Hellings-Downs overlap reduction,
//     stationary minimum, zero monopole integral & dipole/monopole controls; exact EdS growth
//     ODE basis D_+ = a, D_- = a^{-3/2} & Wronskian; Yukawa PPN screening & Maldacena f_NL.
//   - Tier B (Deterministic Numerical Verification & Published Observational Benchmarks):
//     RK4 linear growth ODE across flat LCDM, ghost-free warped-scalar NEC, and modified-G_eff
//     controls vs BOSS/eBOSS/DESI RSD f sigma_8(z) and Planck/DES-Y3/KiDS-1000 S_8; LISA 4-yr
//     SNR integration of warped-throat phase-transition GW templates vs NANOGrav 15-yr PTA;
//     EHT M87* and Sgr A* angular shadow calibration; Cassini, Double Pulsar, and GW170817.
//   - Tier C (Honest Open Boundaries):
//     Microscopic horizon reflectivity R(omega), warped-throat phase-transition latent heat
//     alpha_PT and nucleation rate beta/H_*, S_8 lensing tension (ghost-free NEC stays close
//     to Planck LCDM and does not magically erase S_8), and any ultralight Z_18 ALP mass
//     m_ALP ~ H_0 (distinct from the heavy 5.7 ueV QCD axion) remain open EFT/observational
//     inputs not fixed by bare U alone.
// =================================================================================================

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertMutantRejected,
  assertNumericMutantRejected,
  runMutantSuite,
  type MutantCase,
} from '../../code/verify/mutant'

const THIS_FILE = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(THIS_FILE), '../..')
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/MacroGRKerrAndCosmologyFrontiers.lean')

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024

// =================================================================================================
// CODATA 2022 / PDG 2024 / IAU PHYSICAL CONSTANTS
// =================================================================================================

const PI = Math.PI
const G_N = 6.674_30e-11 // m^3 kg^-1 s^-2 (CODATA 2022)
const C_LIGHT = 299_792_458 // m s^-1 (SI exact)
const HBAR = 1.054_571_817e-34 // J s (SI exact)
const K_BOLTZMANN = 1.380_649e-23 // J K^-1 (SI exact)
const E_CHARGE = 1.602_176_634e-19 // C (SI exact)
const HBAR_C_GEV_M = (HBAR * C_LIGHT) / (E_CHARGE * 1e9) // 1.973269804e-16 GeV m
const ELL_PLANCK = Math.sqrt((HBAR * G_N) / Math.pow(C_LIGHT, 3)) // 1.616255e-35 m
const M_PLANCK_FULL_GEV = 1.220_89e19 // GeV (CODATA 2022)
const M_PLANCK_RED_GEV = 2.435e18 // GeV (reduced Planck mass)
const M_SUN_KG = 1.988_41e30 // kg (IAU 2015 / PDG 2024)
const R_G_SUN_M = (G_N * M_SUN_KG) / (C_LIGHT * C_LIGHT) // 1476.625 m
const T_G_SUN_S = R_G_SUN_M / C_LIGHT // 4.925491e-6 s
const AU_M = 1.495_978_707e11 // m (IAU exact)
const PC_M = 3.085_677_581_491_367e16 // m (IAU exact)
const RAD_TO_UAS = (180 * 3600 * 1e6) / PI
const SEC_PER_YEAR = 365.25 * 86_400
const ALPHA_EM = 1 / 137.035_999_084
const H0_100_SI = (100 * 1e3) / (1e6 * PC_M) // 100 km/s/Mpc in s^-1

// Saturated D_3 S^2-average Z_3 horizon spacing from planck-length-mesh-ratio.ts:
// ell_P / a_vol1 = 1 / (2 sqrt(3 ln 3)) => a_vol1 = 2 sqrt(3 ln 3) ell_P = 3.630884 ell_P
const A_VOL1_OVER_ELL_P = 2 * Math.sqrt(3 * Math.log(3))
const A_VOL1_M = A_VOL1_OVER_ELL_P * ELL_PLANCK

// {3,4,3,4} horosphere warp at k_* = 20 (from hyperbolic-hierarchy-d4-matching.ts)
const LAMBDA_3434 = 3 + 2 * Math.SQRT2
const LAMBDA_IR_GEV = M_PLANCK_RED_GEV * Math.pow(LAMBDA_3434, -20) // 1189.793 GeV

// =================================================================================================
// FAIL-CLOSED HARNESS & DETERMINISTIC NUMERICAL PRIMITIVES
// =================================================================================================

interface GateRecord {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`FAIL-CLOSED ASSERTION FAILED: ${message}`)
  }
}

function assertAbsClose(actual: number, expected: number, tol: number, label: string): void {
  const err = Math.abs(actual - expected)
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && err <= tol,
    `${label}: got ${actual}, expected ${expected} (|err|=${err.toExponential(3)} > tol=${tol.toExponential(3)})`,
  )
}

function assertRelClose(actual: number, expected: number, relTol: number, label: string): void {
  const denom = Math.max(Math.abs(expected), 1e-300)
  const rel = Math.abs(actual - expected) / denom
  assert(
    Number.isFinite(actual) && Number.isFinite(expected) && rel <= relTol,
    `${label}: got ${actual}, expected ${expected} (rel=${rel.toExponential(3)} > tol=${relTol.toExponential(3)})`,
  )
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  console.log(`[${passed ? 'PASS' : 'FAIL'}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}`)
  console.log(`       ${detail}`)
  assert(passed, `${id} failed: ${detail}`)
}

function buildGaussLegendre(n: number): { readonly nodes: number[]; readonly weights: number[] } {
  const nodes = new Array<number>(n).fill(0)
  const weights = new Array<number>(n).fill(0)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let x = Math.cos((PI * (i + 0.75)) / (n + 0.5))
    let dp = 0
    for (let iter = 0; iter < 60; iter++) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= n; k++) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

const GL64 = buildGaussLegendre(64)

function glIntegrate(a: number, b: number, fn: (x: number) => number): number {
  const mid = 0.5 * (a + b)
  const half = 0.5 * (b - a)
  let acc = 0
  for (let i = 0; i < GL64.nodes.length; i++) {
    acc += GL64.weights[i]! * fn(mid + half * GL64.nodes[i]!)
  }
  return half * acc
}

// =================================================================================================
// KERNEL 1: ROTATING KERR GEOMETRY, ECHOES, BARDEEN SHADOW, EIKONAL QNM & PHOTON RINGS
// =================================================================================================

interface KerrMetrics {
  readonly aStar: number
  readonly rPlusOverM: number
  readonly rMinusOverM: number
  readonly rErgEqOverM: number
  readonly rErgPoleOverM: number
  readonly rErg45OverM: number
  readonly omegaHTimesM: number
  readonly kappaPlusTimesM: number
  readonly tHawkingKelvin: number
  readonly tHawkingRatioToSchw: number
  readonly echoDelayRindlerS: number
  readonly echoDelayCoordS: number
  readonly echoAmplificationVsSchw: number
  readonly rPhProgradeOverM: number
  readonly rPhRetrogradeOverM: number
  readonly omega220EikonalReTimesM: number
  readonly omega220EikonalImTimesM: number
  readonly omega220LeaverReTimesM: number
  readonly omega220LeaverImTimesM: number
  readonly superradiantCeilingM2TimesM: number
  readonly gammaLyapunovEq: number
  readonly demagN1Eq: number
  readonly demagN2Eq: number
  readonly shadowWidthEdgeOnM: number
  readonly shadowHeightEdgeOnM: number
  readonly shadowDShiftEdgeOn: number
}

function evaluateKerrGeometry(
  massSolar: number,
  aStar: number,
  aVol1Meters: number,
  echoPrefactorScale = 1,
): KerrMetrics {
  assert(massSolar > 0, `massSolar must be positive, got ${massSolar}`)
  assert(aVol1Meters > 0, `aVol1Meters must be positive, got ${aVol1Meters}`)
  const disc = 1 - aStar * aStar
  assert(aStar >= 0 && disc > 0, `Sub-extremal Kerr requires 0 <= a_* < 1 (disc = ${disc})`)

  const sqrtDisc = Math.sqrt(disc)
  const rPlusOverM = 1 + sqrtDisc
  const rMinusOverM = 1 - sqrtDisc
  const rErgEqOverM = 2
  const rErgPoleOverM = rPlusOverM
  const rErg45OverM = 1 + Math.sqrt(1 - 0.5 * aStar * aStar)
  const omegaHTimesM = aStar / (rPlusOverM * rPlusOverM + aStar * aStar)
  const kappaPlusTimesM =
    (rPlusOverM - rMinusOverM) / (2 * (rPlusOverM * rPlusOverM + aStar * aStar))
  const tHawkingRatioToSchw = kappaPlusTimesM / 0.25

  const rG = massSolar * R_G_SUN_M
  const tG = massSolar * T_G_SUN_S
  const rPlusM = rPlusOverM * rG
  const kappaSiInvM = kappaPlusTimesM / rG // m^-1
  const tHawkingKelvin = (HBAR * C_LIGHT * kappaSiInvM) / (2 * PI * K_BOLTZMANN)

  // Polar (theta = 0) Rindler proper-distance mirror leading-log echo delay:
  // Uses Sigma(r_+, 0) = r_+^2 + a^2 = 2 M r_+:
  // Delta t_echo = (1 / kappa_+) ln(2 r_+ / (kappa_+ a_vol1^2))
  // Reduces identically to (8 G M / c^3) ln(4 G M / (c^2 a_vol1)) at a_* = 0.
  // Equatorial shift (theta = pi/2, Sigma = r_+^2) is < 0.4%; outer cavity boundary shift ~1.5% at a_*=0.99.
  const logArgRindler = (2 * rPlusM) / (kappaSiInvM * aVol1Meters * aVol1Meters)
  const echoDelayRindlerS =
    echoPrefactorScale * (1 / kappaPlusTimesM) * tG * Math.log(logArgRindler)
  // Coordinate-cutoff variant (2 / kappa_+) ln(r_+ / a_vol1)
  const echoDelayCoordS =
    echoPrefactorScale * (2 / kappaPlusTimesM) * tG * Math.log(rPlusM / aVol1Meters)
  const schwEchoS = 8 * tG * Math.log((4 * rG) / aVol1Meters)
  const echoAmplificationVsSchw = echoDelayRindlerS / schwEchoS

  // Equatorial prograde (-) and retrograde (+) circular photon orbits
  const rPhPro = 2 * (1 + Math.cos((2 / 3) * Math.acos(-aStar)))
  const rPhRetro = 2 * (1 + Math.cos((2 / 3) * Math.acos(aStar)))
  // Verify exact photon-orbit cubic r (r - 3)^2 = 4 a_*^2
  assertAbsClose(rPhPro * Math.pow(rPhPro - 3, 2), 4 * aStar * aStar, 1e-12, `r_ph,- cubic (a*=${aStar})`)
  assertAbsClose(rPhRetro * Math.pow(rPhRetro - 3, 2), 4 * aStar * aStar, 1e-12, `r_ph,+ cubic (a*=${aStar})`)

  // Exact prograde impact parameter xi = 3 sqrt(r_0) - a_* and coordinate angular frequency Omega_c
  const xiPro = 3 * Math.sqrt(rPhPro) - aStar
  if (aStar > 1e-12) {
    const xiBardeen =
      -(rPhPro * rPhPro * (rPhPro - 3) + aStar * aStar * (rPhPro + 1)) / (aStar * (rPhPro - 1))
    assertAbsClose(xiPro, xiBardeen, 1e-10, `prograde xi identity (a*=${aStar})`)
  }
  const omegaC = 1 / (aStar + Math.pow(rPhPro, 1.5))

  // Exact radial potential second derivative R''(r_0) = 6 r_0^2 and coordinate-time Lyapunov exponent
  const rDoublePrime = 12 * rPhPro * rPhPro + 2 * (aStar * aStar - xiPro * xiPro)
  assertAbsClose(rDoublePrime, 6 * rPhPro * rPhPro, 1e-11, `R''(r_0) = 6 r_0^2 (a*=${aStar})`)
  const delta0 = rPhPro * rPhPro - 2 * rPhPro + aStar * aStar
  const tFactor =
    ((rPhPro * rPhPro + aStar * aStar) * (rPhPro * rPhPro + aStar * aStar - aStar * xiPro)) /
      delta0 +
    aStar * (xiPro - aStar)
  const lambdaLyap = Math.sqrt(0.5 * rDoublePrime) / tFactor

  // Eikonal l = m = 2, n = 0 QNM frequency and Berti-Cardoso-Will (2006) Leaver reference fit
  const omega220EikonalReTimesM = 2 * omegaC
  const omega220EikonalImTimesM = 0.5 * lambdaLyap
  const omega220LeaverReTimesM = 1.5251 - 1.1568 * Math.pow(1 - aStar, 0.1292)
  const q220Leaver = 0.7000 + 1.4187 * Math.pow(1 - aStar, -0.4990)
  const omega220LeaverImTimesM = omega220LeaverReTimesM / (2 * q220Leaver)

  // Superradiant threshold for m = 2: omega < 2 Omega_H
  const superradiantCeilingM2TimesM = 2 * omegaHTimesM

  // Half-orbit equatorial photon-ring Lyapunov exponent gamma_L = pi * lambda_L / Omega_c
  const gammaLyapunovEq = (PI * lambdaLyap) / omegaC
  const demagN1Eq = Math.exp(-gammaLyapunovEq)
  const demagN2Eq = Math.exp(-2 * gammaLyapunovEq)

  // Bardeen shadow boundary (alpha(r), beta(r)) for edge-on observer (theta_0 = pi / 2)
  let shadowWidthEdgeOnM = 6 * Math.sqrt(3)
  let shadowHeightEdgeOnM = 6 * Math.sqrt(3)
  let shadowDShiftEdgeOn = 0
  if (aStar > 1e-9) {
    const nPts = 400
    let alphaMin = Number.POSITIVE_INFINITY
    let alphaMax = Number.NEGATIVE_INFINITY
    let betaMax = 0
    for (let i = 0; i <= nPts; i++) {
      const r = rPhPro + (i / nPts) * (rPhRetro - rPhPro)
      const xi = -(r * r * (r - 3) + aStar * aStar * (r + 1)) / (aStar * (r - 1))
      const eta =
        -(r * r * r * (r * (r - 3) * (r - 3) - 4 * aStar * aStar)) /
        (aStar * aStar * (r - 1) * (r - 1))
      const alpha = -xi
      const betaSq = Math.max(0, eta)
      const beta = Math.sqrt(betaSq)
      if (alpha < alphaMin) alphaMin = alpha
      if (alpha > alphaMax) alphaMax = alpha
      if (beta > betaMax) betaMax = beta
    }
    shadowWidthEdgeOnM = alphaMax - alphaMin
    shadowHeightEdgeOnM = 2 * betaMax
    const alphaCenter = 0.5 * (alphaMax + alphaMin)
    const rEff = 0.5 * shadowHeightEdgeOnM
    shadowDShiftEdgeOn = Math.abs(alphaCenter) / rEff
  }

  return {
    aStar,
    rPlusOverM,
    rMinusOverM,
    rErgEqOverM,
    rErgPoleOverM,
    rErg45OverM,
    omegaHTimesM,
    kappaPlusTimesM,
    tHawkingKelvin,
    tHawkingRatioToSchw,
    echoDelayRindlerS,
    echoDelayCoordS,
    echoAmplificationVsSchw,
    rPhProgradeOverM: rPhPro,
    rPhRetrogradeOverM: rPhRetro,
    omega220EikonalReTimesM,
    omega220EikonalImTimesM,
    omega220LeaverReTimesM,
    omega220LeaverImTimesM,
    superradiantCeilingM2TimesM,
    gammaLyapunovEq,
    demagN1Eq,
    demagN2Eq,
    shadowWidthEdgeOnM,
    shadowHeightEdgeOnM,
    shadowDShiftEdgeOn,
  }
}

function bardeenShadowDiameterAtInclination(aStar: number, theta0Rad: number): {
  readonly widthM: number
  readonly heightM: number
  readonly meanDiameterM: number
} {
  if (aStar < 1e-9) {
    const d = 6 * Math.sqrt(3)
    return { widthM: d, heightM: d, meanDiameterM: d }
  }
  const sinT = Math.sin(theta0Rad)
  const cosT = Math.cos(theta0Rad)
  const cotT = cosT / sinT
  const rLo = 2 * (1 + Math.cos((2 / 3) * Math.acos(-aStar)))
  const rHi = 2 * (1 + Math.cos((2 / 3) * Math.acos(aStar)))
  const nPts = 600
  let aMin = Number.POSITIVE_INFINITY
  let aMax = Number.NEGATIVE_INFINITY
  let bMax = 0
  for (let i = 0; i <= nPts; i++) {
    const r = rLo + (i / nPts) * (rHi - rLo)
    const xi = -(r * r * (r - 3) + aStar * aStar * (r + 1)) / (aStar * (r - 1))
    const eta =
      -(r * r * r * (r * (r - 3) * (r - 3) - 4 * aStar * aStar)) /
      (aStar * aStar * (r - 1) * (r - 1))
    const betaSq = eta + aStar * aStar * cosT * cosT - xi * xi * cotT * cotT
    if (betaSq >= 0) {
      const alpha = -xi / sinT
      const beta = Math.sqrt(betaSq)
      if (alpha < aMin) aMin = alpha
      if (alpha > aMax) aMax = alpha
      if (beta > bMax) bMax = beta
    }
  }
  const widthM = aMax - aMin
  const heightM = 2 * bMax
  return { widthM, heightM, meanDiameterM: 0.5 * (widthM + heightM) }
}

// =================================================================================================
// KERNEL 2: HELLINGS-DOWNS OVERLAP & LISA WARPED-THROAT PHASE-TRANSITION GW SPECTRUM
// =================================================================================================

function hellingsDowns(thetaRad: number, signFlip = 1): number {
  const x = 0.5 * (1 - Math.cos(thetaRad))
  if (x <= 0) return 0.5 * signFlip
  return signFlip * (0.5 - 0.25 * x + 1.5 * x * Math.log(x))
}

function monopoleControl(_thetaRad: number): number {
  return 0.5
}

function dipoleControl(thetaRad: number): number {
  return 0.5 * Math.cos(thetaRad)
}

interface LisaPtResult {
  readonly tStarGev: number
  readonly alphaPt: number
  readonly betaOverH: number
  readonly fSwHz: number
  readonly fEnvHz: number
  readonly omegaSwPeakH2: number
  readonly omegaEnvPeakH2: number
  readonly omegaTotalAtPeakH2: number
  readonly lisaSnr4Yr: number
  readonly omegaAtPtaFyrH2: number
}

// Robson-Cornish-Liu (2019) analytical LISA instrumental strain PSD S_n(f) converted to Omega_noise(f) h^2.
// Note: omits galactic white-dwarf binary confusion noise S_c(f) near 1-3 mHz (so the 300 GeV / 3.03 mHz
// SNR is an instrumental-only ceiling, whereas Lambda_IR = 1,189.8 GeV peaks at 12-40 mHz above S_c(f)).
function lisaOmegaNoiseH2(fHz: number): number {
  const lArm = 2.5e9 // m
  const fStar = C_LIGHT / (2 * PI * lArm) // 19.09 mHz
  const pOms = Math.pow(1.5e-11, 2) * (1 + Math.pow(2e-3 / fHz, 4))
  const pAcc =
    Math.pow(3e-15, 2) *
    (1 + Math.pow(0.4e-3 / fHz, 2)) *
    (1 + Math.pow(fHz / 8e-3, 4))
  const omega2 = Math.pow(2 * PI * fHz, 4)
  const sN =
    (10 / (3 * lArm * lArm)) *
    (pOms + (2 * (1 + Math.pow(Math.cos(fHz / fStar), 2)) * pAcc) / omega2) *
    (1 + 0.6 * Math.pow(fHz / fStar, 2))
  // Omega_n(f) h^2 = (4 pi^2 / (3 H_100^2)) f^3 S_n(f)
  return ((4 * PI * PI) / (3 * H0_100_SI * H0_100_SI)) * Math.pow(fHz, 3) * sN
}

function evaluateWarpedThroatLisaGw(
  tStarGev: number,
  alphaPt: number,
  betaOverH: number,
  vWall = 0.95,
  gStar = 106.75,
): LisaPtResult {
  const kappaV = alphaPt / (0.73 + 0.083 * Math.sqrt(alphaPt) + alphaPt)
  const kappaPhi = 0.05 * kappaV // modest subdominant bubble-wall contribution in plasma

  const fSwHz =
    1.9e-5 * (1 / vWall) * betaOverH * (tStarGev / 100) * Math.pow(gStar / 100, 1 / 6)
  const fEnvHz =
    1.65e-5 *
    (0.62 / (1.8 - 0.1 * vWall + vWall * vWall)) *
    betaOverH *
    (tStarGev / 100) *
    Math.pow(gStar / 100, 1 / 6)

  // Finite sound-wave lifetime suppression Upsilon(tau_sw) (Hindmarsh+ 2017 / Caprini+ 2020)
  const rStarH = (Math.cbrt(8 * PI) * vWall) / betaOverH
  const uBarF = Math.sqrt(0.75 * ((kappaV * alphaPt) / (1 + alphaPt)))
  const tauSwH = rStarH / Math.max(uBarF, 1e-12)
  const upsilonSw = 1 - 1 / Math.sqrt(1 + 2 * tauSwH)

  const omegaSwPeakH2 =
    2.65e-6 *
    (1 / betaOverH) *
    Math.pow((kappaV * alphaPt) / (1 + alphaPt), 2) *
    Math.pow(100 / gStar, 1 / 3) *
    vWall *
    upsilonSw

  const omegaEnvPeakH2 =
    1.67e-5 *
    Math.pow(1 / betaOverH, 2) *
    Math.pow((kappaPhi * alphaPt) / (1 + alphaPt), 2) *
    Math.pow(100 / gStar, 1 / 3) *
    ((0.11 * Math.pow(vWall, 3)) / (0.42 + vWall * vWall))

  const omegaGwH2 = (fHz: number): number => {
    const sSw = fHz / fSwHz
    const shapeSw = Math.pow(sSw, 3) * Math.pow(7 / (4 + 3 * sSw * sSw), 3.5)
    const sEnv = fHz / fEnvHz
    const shapeEnv = (3.8 * Math.pow(sEnv, 2.8)) / (1 + 2.8 * Math.pow(sEnv, 3.8))
    return omegaSwPeakH2 * shapeSw + omegaEnvPeakH2 * shapeEnv
  }

  // Integrate 4-year (75% duty cycle = 3 yr effective) LISA SNR over f in [1e-4, 1e-1] Hz
  const tEffS = 3 * SEC_PER_YEAR
  const snrSq = glIntegrate(Math.log(1e-4), Math.log(1e-1), (lnF) => {
    const f = Math.exp(lnF)
    const ratio = omegaGwH2(f) / lisaOmegaNoiseH2(f)
    return f * ratio * ratio
  })
  const lisaSnr4Yr = Math.sqrt(tEffS * snrSq)
  const fYr = 1 / SEC_PER_YEAR
  const omegaAtPtaFyrH2 = omegaGwH2(fYr)

  return {
    tStarGev,
    alphaPt,
    betaOverH,
    fSwHz,
    fEnvHz,
    omegaSwPeakH2,
    omegaEnvPeakH2,
    omegaTotalAtPeakH2: omegaGwH2(fSwHz),
    lisaSnr4Yr,
    omegaAtPtaFyrH2,
  }
}

// =================================================================================================
// KERNEL 3: EXACT RK4 LINEAR COSMOLOGICAL STRUCTURE GROWTH ODE D(a), f(z), f sigma_8(z), S_8
// =================================================================================================

interface GrowthModelSpec {
  readonly name: string
  readonly omegaM0: number
  readonly w0: number
  readonly wa: number
  readonly gEffOverG: number
  readonly slipEta: number
  readonly sigma8AtZ0IfLcdmRef: number
  readonly sourceSign?: number // +1 physical, -1 mutant
}

interface GrowthResult {
  readonly name: string
  readonly dAtToday: number
  readonly dOverAAtInit: number
  readonly fAtToday: number
  readonly sigma8Today: number
  readonly s8: number
  readonly slipEta: number
  readonly minW: number
  readonly thawPowerP: number
  readonly fSigma8AtZ: (z: number) => number
  readonly fAtZ: (z: number) => number
  readonly dNormAtZ: (z: number) => number
}

function solveLinearGrowthOde(
  spec: GrowthModelSpec,
  dTodayLcdmRef: number | null,
  nSteps = 4000,
): GrowthResult {
  const aInit = 1e-3
  const lnAInit = Math.log(aInit)
  const dN = (0 - lnAInit) / nSteps
  const srcSign = spec.sourceSign ?? 1

  const omDe0 = 1 - spec.omegaM0
  // Strictly NEC-preserving thawing scalar trajectory:
  //   w(a) = -1 + (1 + w_0) a^p   with 1 + w_0 >= 0 and p = (-w_a) / (1 + w_0) > 0,
  // matching w(a = 1) = w_0 and dw/da|_{a=1} = -w_a while guaranteeing w(a) >= -1 everywhere!
  // Exact analytical density factor:
  //   d(ln rho_DE)/d(ln a) = -3 (1 + w(a)) = -3 (1 + w_0) a^p
  //   => rho_DE(a) / rho_DE(1) = exp(3 (1 + w_0) (1 - a^p) / p).
  const onePlusW0 = 1 + spec.w0
  assert(onePlusW0 >= -1e-15, `NEC violated at a=1: 1 + w_0 = ${onePlusW0}`)
  const thawPowerP = onePlusW0 > 1e-12 && spec.wa < 0 ? -spec.wa / onePlusW0 : 0

  const wOfA = (a: number): number => {
    if (onePlusW0 <= 1e-12) return -1.0
    return thawPowerP > 0 ? -1.0 + onePlusW0 * Math.pow(a, thawPowerP) : spec.w0
  }
  const deFac = (a: number): number => {
    if (Math.abs(omDe0) < 1e-15) return 0
    if (onePlusW0 <= 1e-12) return 1.0
    if (thawPowerP > 0) {
      return Math.exp((3 * onePlusW0 * (1 - Math.pow(a, thawPowerP))) / thawPowerP)
    }
    return Math.pow(a, -3 * onePlusW0)
  }

  let minW = Number.POSITIVE_INFINITY
  const bgAtLnA = (lnA: number): { readonly omM: number; readonly dLnEDLnA: number } => {
    const a = Math.exp(lnA)
    const wVal = wOfA(a)
    assert(wVal >= -1.0, `NEC violated at a=${a}: w(a)=${wVal} < -1.0`)
    if (wVal < minW) minW = wVal
    const rhoM = spec.omegaM0 * Math.pow(a, -3)
    const rhoDe = omDe0 * deFac(a)
    const e2 = rhoM + rhoDe
    const omM = rhoM / e2
    const omDe = rhoDe / e2
    // d(ln E)/d(ln a) = -(3/2) [ Omega_m(a) + (1 + w(a)) Omega_de(a) ]
    const dLnEDLnA = -1.5 * (omM + (1 + wVal) * omDe)
    return { omM, dLnEDLnA }
  }

  // Exact linear growth ODE in N = ln a:
  // D_NN + (2 + d ln E / dN) D_N - (3/2) Omega_m(a) (G_eff / G) D = 0
  // Equivalent to a^2 D'' + (3 a + a^2 H'/H) D' - (3/2) Omega_m (G_eff/G) D = 0.
  const deriv = (lnA: number, dVal: number, dPrimeN: number): readonly [number, number] => {
    const { omM, dLnEDLnA } = bgAtLnA(lnA)
    const d2N = -(2 + dLnEDLnA) * dPrimeN + srcSign * 1.5 * omM * spec.gEffOverG * dVal
    return [dPrimeN, d2N]
  }

  const lnAGrid = new Float64Array(nSteps + 1)
  const dGrid = new Float64Array(nSteps + 1)
  const dPrimeGrid = new Float64Array(nSteps + 1)

  let dVal = aInit // EdS initial condition D(a_init) = a_init
  let dPrimeN = aInit // dD/d(ln a) = a dD/da = a_init
  lnAGrid[0] = lnAInit
  dGrid[0] = dVal
  dPrimeGrid[0] = dPrimeN

  for (let i = 0; i < nSteps; i++) {
    const n = lnAInit + i * dN
    const k1 = deriv(n, dVal, dPrimeN)
    const k2 = deriv(n + 0.5 * dN, dVal + 0.5 * dN * k1[0], dPrimeN + 0.5 * dN * k1[1])
    const k3 = deriv(n + 0.5 * dN, dVal + 0.5 * dN * k2[0], dPrimeN + 0.5 * dN * k2[1])
    const k4 = deriv(n + dN, dVal + dN * k3[0], dPrimeN + dN * k3[1])
    dVal += (dN / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    dPrimeN += (dN / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    lnAGrid[i + 1] = n + dN
    dGrid[i + 1] = dVal
    dPrimeGrid[i + 1] = dPrimeN
  }

  const dAtToday = dGrid[nSteps]!
  const fAtToday = dPrimeGrid[nSteps]! / dAtToday
  // Scale sigma_8(z=0) consistently from fixed primordial amplitude A_s at a_init = 1e-3
  const sigma8Today =
    dTodayLcdmRef === null
      ? spec.sigma8AtZ0IfLcdmRef
      : spec.sigma8AtZ0IfLcdmRef * (dAtToday / dTodayLcdmRef)
  const s8 = sigma8Today * Math.sqrt(spec.omegaM0 / 0.3)

  const interpAtZ = (z: number): { readonly d: number; readonly f: number } => {
    const lnA = -Math.log(1 + z)
    const u = (lnA - lnAInit) / dN
    const idx = Math.max(0, Math.min(nSteps - 1, Math.floor(u)))
    const t = u - idx
    const t2 = t * t
    const t3 = t2 * t
    const d0 = dGrid[idx]!
    const d1 = dGrid[idx + 1]!
    const m0 = dPrimeGrid[idx]! * dN
    const m1 = dPrimeGrid[idx + 1]! * dN
    // Exact cubic Hermite interpolation (O(dN^4) < 1e-12 accuracy)
    const d =
      (2 * t3 - 3 * t2 + 1) * d0 +
      (t3 - 2 * t2 + t) * m0 +
      (-2 * t3 + 3 * t2) * d1 +
      (t3 - t2) * m1
    const dp =
      ((6 * t2 - 6 * t) * d0 +
        (3 * t2 - 4 * t + 1) * m0 +
        (-6 * t2 + 6 * t) * d1 +
        (3 * t2 - 2 * t) * m1) /
      dN
    return { d, f: dp / d }
  }

  return {
    name: spec.name,
    dAtToday,
    dOverAAtInit: dGrid[0]! / aInit,
    fAtToday,
    sigma8Today,
    s8,
    slipEta: spec.slipEta,
    minW,
    thawPowerP,
    fSigma8AtZ: (z: number) => {
      const { d, f } = interpAtZ(z)
      return f * sigma8Today * (d / dAtToday)
    },
    fAtZ: (z: number) => interpAtZ(z).f,
    dNormAtZ: (z: number) => interpAtZ(z).d / dAtToday,
  }
}

// =================================================================================================
// KERNEL 4: PPN YUKAWA SCREENING, PULSAR, GW170817, MALDACENA f_NL & COSMIC BIREFRINGENCE
// =================================================================================================

interface YukawaPpnResult {
  readonly mRadGev: number
  readonly alphaRad: number
  readonly mTimes1Au: number
  readonly lnAbsGammaMinus1: number
  readonly absGammaMinus1: number
  readonly clearsCassini: boolean
  readonly ratioToCassini: number
}

function evaluateYukawaPpn(mRadGev: number, alphaRad: number): YukawaPpnResult {
  // Exact Yukawa Eddington PPN deviation:
  //   gamma(r) = (1 - alpha (1 + m r) e^{-m r}) / (1 + alpha (1 + m r) e^{-m r})
  //   |gamma(r) - 1| = 2 alpha (1 + m r) e^{-m r} / (1 + alpha (1 + m r) e^{-m r})
  // Massless limit (m -> 0, alpha = 1/3): |gamma - 1| = 2 (1/3) / (4/3) = 0.5000 (21,739x Cassini).
  const mTimes1Au = (mRadGev * AU_M) / HBAR_C_GEV_M
  const lnY = Math.log(alphaRad) + Math.log1p(mTimes1Au) - mTimes1Au
  let absGammaMinus1: number
  let lnAbsGammaMinus1: number
  if (lnY < -700) {
    absGammaMinus1 = 0
    lnAbsGammaMinus1 = Math.log(2) + lnY
  } else {
    const y = Math.exp(lnY)
    absGammaMinus1 = (2 * y) / (1 + y)
    lnAbsGammaMinus1 = Math.log(absGammaMinus1)
  }
  const cassiniBound = 2.3e-5
  return {
    mRadGev,
    alphaRad,
    mTimes1Au,
    lnAbsGammaMinus1,
    absGammaMinus1,
    clearsCassini: lnAbsGammaMinus1 < Math.log(cassiniBound),
    ratioToCassini: absGammaMinus1 / cassiniBound,
  }
}

interface Gw170817ArrivalResult {
  readonly mode: 'wf4_quartic' | 'fixed_clock_oh_zt'
  readonly eGwGev: number
  readonly deltaCTOverC: number
  readonly arrivalDelayS: number
  readonly clearsSpeedBound1e15: boolean
  readonly clearsArrivalDelay1p7s: boolean
  readonly headroomDecades: number
}

function evaluateGw170817ArrivalResidual(
  mode: 'wf4_quartic' | 'fixed_clock_oh_zt',
  fGwHz = 100,
  distanceMpc = 40,
  ohZtDeltaCOverG2 = 0.013_09,
): Gw170817ArrivalResult {
  const eGwGev = (2 * PI * HBAR * fGwHz) / (E_CHARGE * 1e9) // 4.136e-22 GeV at 100 Hz
  const deltaCTOverC =
    mode === 'wf4_quartic'
      ? (1 / 360) * Math.pow(eGwGev / M_PLANCK_FULL_GEV, 4)
      : 4 * PI * ALPHA_EM * ohZtDeltaCOverG2
  const distM = distanceMpc * 1e6 * PC_M
  const tEmS = distM / C_LIGHT
  const arrivalDelayS = tEmS * (Math.abs(deltaCTOverC) / (1 + deltaCTOverC))
  const speedBound = 1e-15
  const delayBoundS = 1.7
  return {
    mode,
    eGwGev,
    deltaCTOverC,
    arrivalDelayS,
    clearsSpeedBound1e15: Math.abs(deltaCTOverC) < speedBound,
    clearsArrivalDelay1p7s: arrivalDelayS < delayBoundS,
    headroomDecades: Math.log10(speedBound / Math.max(Math.abs(deltaCTOverC), 1e-300)),
  }
}

function evaluateMaldacenaFnl(ns: number): {
  readonly fNlPlanck: number
  readonly fNlAlt: number
} {
  // Planck 2018 IX convention (Phi = Phi_L + f_NL^{local, Planck} (Phi_L^2 - <Phi_L^2>), Phi = -(3/5) zeta):
  //   f_NL^{local, Planck} = -(5/12) (n_s - 1) = +0.01386 > 0 for red tilt n_s = 0.966745 < 1.
  // Opposite metric sign convention (Phi = +(3/5) zeta): f_NL^{alt} = +(5/12) (n_s - 1) = -0.01386.
  return {
    fNlPlanck: -(5 / 12) * (ns - 1),
    fNlAlt: (5 / 12) * (ns - 1),
  }
}

function evaluateCosmicBirefringenceDeg(cAGammaGamma: number, deltaAOverFa: number): number {
  // Ultralight ALP (m_ALP ~ H_0, N_QCD = 0) Chern-Simons coupling:
  // L = -(1/4) F^2 - (1/4) g_{a gamma gamma} a F F~ with g_{a gamma gamma} = (alpha_EM / (2 pi f_a)) c_{a gamma gamma}
  // Delta beta = (1/2) g_{a gamma gamma} Delta a = (alpha_EM / (4 pi)) c_{a gamma gamma} (Delta a / f_a)
  const rad = (ALPHA_EM / (4 * PI)) * cAGammaGamma * deltaAOverFa
  return (rad * 180) / PI
}

// =================================================================================================
// GATE 1: ROTATING KERR BLACK HOLES, ECHOES, BARDEEN SHADOWS, QNM & EHT PHOTON RINGS
// =================================================================================================

function gate1RotatingKerrAndEht(): void {
  const t0 = performance.now()
  const spins = [0, 0.5, 0.7, 0.9, 0.99] as const
  const m30Rows = spins.map((aStar) => evaluateKerrGeometry(30, aStar, A_VOL1_M))

  const schw30 = m30Rows[0]!
  const rG30 = 30 * R_G_SUN_M
  const tG30 = 30 * T_G_SUN_S
  const expectedSchwEcho30 = 8 * tG30 * Math.log((4 * rG30) / A_VOL1_M)
  assertRelClose(schw30.echoDelayRindlerS, expectedSchwEcho30, 1e-13, 'a_*=0 Kerr -> Schwarzschild echo')
  assertAbsClose(schw30.rPlusOverM, 2, 1e-14, 'a_*=0 r_+')
  assertAbsClose(schw30.rMinusOverM, 0, 1e-14, 'a_*=0 r_-')
  assertAbsClose(schw30.kappaPlusTimesM, 0.25, 1e-14, 'a_*=0 kappa_+')
  assertAbsClose(schw30.gammaLyapunovEq, PI, 1e-12, 'a_*=0 photon-ring gamma_L = pi')
  assertRelClose(schw30.demagN1Eq, Math.exp(-PI), 1e-12, 'a_*=0 n=1 demagnification')
  assertRelClose(schw30.demagN2Eq, Math.exp(-2 * PI), 1e-12, 'a_*=0 n=2 demagnification')
  assertRelClose(schw30.omega220EikonalReTimesM, 2 / (3 * Math.sqrt(3)), 1e-13, 'a_*=0 eikonal omega_R')
  assertRelClose(schw30.omega220EikonalImTimesM, 1 / (6 * Math.sqrt(3)), 1e-13, 'a_*=0 eikonal omega_I')

  // Verify strict monotonicity with spin a_* across all 5 spins
  for (let i = 0; i < m30Rows.length; i++) {
    const row = m30Rows[i]!
    assertAbsClose(row.rPlusOverM + row.rMinusOverM, 2, 1e-13, `Vieta sum a*=${row.aStar}`)
    assertAbsClose(row.rPlusOverM * row.rMinusOverM, row.aStar * row.aStar, 1e-13, `Vieta prod a*=${row.aStar}`)
    assertAbsClose(
      row.rPlusOverM * row.rPlusOverM + row.aStar * row.aStar,
      2 * row.rPlusOverM,
      1e-13,
      `r_+^2 + a^2 = 2 M r_+ a*=${row.aStar}`,
    )
    assert(row.rErgEqOverM >= row.rErg45OverM && row.rErg45OverM >= row.rErgPoleOverM, 'ergosphere ordering')
    if (i > 0) {
      const prev = m30Rows[i - 1]!
      assert(row.rPlusOverM < prev.rPlusOverM, 'r_+ decreases with spin')
      assert(row.rMinusOverM > prev.rMinusOverM, 'r_- increases with spin')
      assert(row.kappaPlusTimesM < prev.kappaPlusTimesM, 'kappa_+ decreases with spin')
      assert(row.echoDelayRindlerS > prev.echoDelayRindlerS, 'Kerr echo delay increases with spin')
      assert(row.omega220EikonalReTimesM > prev.omega220EikonalReTimesM, 'prograde QNM omega_R increases with spin')
      assert(row.gammaLyapunovEq < prev.gammaLyapunovEq, 'prograde photon-ring gamma_L decreases with spin')
      assert(row.shadowDShiftEdgeOn > prev.shadowDShiftEdgeOn, 'edge-on D-shape shift increases with spin')
    }
    // Polar (theta = 0) Rindler vs coordinate-cutoff echo agree to < 2.5%,
    // and equatorial (theta = pi/2, Sigma = r_+^2 vs 2 M r_+) shift is < 0.4% across 0 <= a_* <= 0.99.
    const coordDiff = Math.abs(row.echoDelayRindlerS - row.echoDelayCoordS) / row.echoDelayRindlerS
    assert(coordDiff < 0.025, `Rindler vs coord echo diff=${coordDiff} at a*=${row.aStar}`)
    const rPlusM30 = row.rPlusOverM * rG30
    const kappaSi30 = row.kappaPlusTimesM / rG30
    const logArgPolar = (2 * rPlusM30) / (kappaSi30 * A_VOL1_M * A_VOL1_M)
    const logArgEq = logArgPolar * (row.rPlusOverM / 2)
    const eqShiftRel = Math.abs(Math.log(logArgPolar) - Math.log(logArgEq)) / Math.log(logArgPolar)
    assert(eqShiftRel < 0.004, `Equatorial vs polar Rindler echo shift=${eqShiftRel} >= 0.4% at a*=${row.aStar}`)
  }

  // Verify GW150914 (62 M_sun, a_* = 0.68) and LISA MBHB (1e6 M_sun, a_* = 0.90) echo scales
  const gw150914 = evaluateKerrGeometry(62, 0.68, A_VOL1_M)
  const lisaMbhb = evaluateKerrGeometry(1e6, 0.90, A_VOL1_M)
  assert(gw150914.echoDelayRindlerS > 0.25 && gw150914.echoDelayRindlerS < 0.35, 'GW150914 echo ~0.27-0.31 s')
  assert(lisaMbhb.echoDelayRindlerS > 6000 && lisaMbhb.echoDelayRindlerS < 9000, 'LISA 1e6 M_sun echo ~7300 s')

  // EHT M87* (M = 6.5e9 M_sun, D = 16.8 Mpc, theta_0 = 17 deg) and Sgr A* (M = 4.15e6 M_sun, D = 8.178 kpc)
  const thetaGM87Uas = ((6.5e9 * R_G_SUN_M) / (16.8e6 * PC_M)) * RAD_TO_UAS
  const shM87Spin0 = bardeenShadowDiameterAtInclination(0, (17 * PI) / 180)
  const shM87Spin90 = bardeenShadowDiameterAtInclination(0.9, (17 * PI) / 180)
  const dM87Spin0Uas = shM87Spin0.meanDiameterM * thetaGM87Uas
  const dM87Spin90Uas = shM87Spin90.meanDiameterM * thetaGM87Uas
  // EHT M87* observed ring 42 +/- 3 uas (critical curve sits within 1.5 sigma; bright emission ring ~1.05x larger)
  assert(Math.abs(dM87Spin0Uas - 42) < 3.0, `M87* spin=0 shadow ${dM87Spin0Uas} uas vs EHT 42 +/- 3 uas`)
  assert(dM87Spin90Uas > 37 && dM87Spin90Uas < 41, `M87* spin=0.9 shadow ${dM87Spin90Uas} uas`)

  const thetaGSgrAUas = ((4.15e6 * R_G_SUN_M) / (8178 * PC_M)) * RAD_TO_UAS
  const shSgrASpin0 = bardeenShadowDiameterAtInclination(0, (50 * PI) / 180)
  const shSgrASpin90 = bardeenShadowDiameterAtInclination(0.9, (50 * PI) / 180)
  const dSgrASpin0Uas = shSgrASpin0.meanDiameterM * thetaGSgrAUas
  const dSgrASpin90Uas = shSgrASpin90.meanDiameterM * thetaGSgrAUas
  // EHT Sgr A* observed 51.8 +/- 2.3 uas
  assert(Math.abs(dSgrASpin0Uas - 51.8) < 2.3, `Sgr A* spin=0 shadow ${dSgrASpin0Uas} uas vs EHT 51.8 +/- 2.3`)
  assert(Math.abs(dSgrASpin90Uas - 51.8) < 4.6, `Sgr A* spin=0.9 shadow ${dSgrASpin90Uas} uas within 2 sigma`)

  console.log('\n--- Gate 1 Table: Rotating Kerr (30 M_sun, a_vol1 = 3.6309 ell_P) ---')
  for (const r of m30Rows) {
    console.log(
      `  a_*=${r.aStar.toFixed(2)} | r_+/M=${r.rPlusOverM.toFixed(4)} | kappa_+M=${r.kappaPlusTimesM.toFixed(4)} | dt_echo=${(r.echoDelayRindlerS * 1000).toFixed(2)} ms (${r.echoAmplificationVsSchw.toFixed(3)}x) | M w220_eik=${r.omega220EikonalReTimesM.toFixed(4)}-i${r.omega220EikonalImTimesM.toFixed(4)} | 2M Om_H=${r.superradiantCeilingM2TimesM.toFixed(4)} | e^-gL=${r.demagN1Eq.toFixed(4)} | D_sh=${r.shadowWidthEdgeOnM.toFixed(3)}M (shift=${r.shadowDShiftEdgeOn.toFixed(3)})`,
    )
  }

  const r99 = m30Rows[4]!
  recordGate(
    'MGKC-1',
    'Tier A/B',
    'Rotating Kerr Horizons, Spin-Dependent Echoes, Bardeen Shadows, Eikonal QNM & EHT Calibration',
    true,
    `30 M_sun Schw echo ${(schw30.echoDelayRindlerS * 1000).toFixed(2)} ms -> a_*=0.99 ${(r99.echoDelayRindlerS * 1000).toFixed(2)} ms (${r99.echoAmplificationVsSchw.toFixed(3)}x), GW150914=${(gw150914.echoDelayRindlerS * 1000).toFixed(1)} ms, M87*=${dM87Spin0Uas.toFixed(2)} uas (EHT 42+/-3), Sgr A*=${dSgrASpin0Uas.toFixed(2)} uas (EHT 51.8+/-2.3)`,
    t0,
  )
}

// =================================================================================================
// GATE 2: HELLINGS-DOWNS QUADRUPOLAR OVERLAP & LISA mHz WARPED-THROAT PHASE TRANSITION VS PTA
// =================================================================================================

function gate2StochasticGwLisaAndPta(): void {
  const t0 = performance.now()

  // Exact Hellings-Downs checks
  const hdNear0 = hellingsDowns(1e-7)
  const hdPi = hellingsDowns(PI)
  const xMin = Math.exp(-5 / 6)
  const thetaMin = Math.acos(1 - 2 * xMin)
  const hdMin = hellingsDowns(thetaMin)
  const expectedHdMin = 0.5 - 1.5 * xMin

  assertAbsClose(hdNear0, 0.5, 1e-10, 'Gamma_HD(0+)')
  assertAbsClose(hdPi, 0.25, 1e-15, 'Gamma_HD(pi)')
  assert(hdPi > 0, 'Hellings-Downs antipodal correlation must be strictly positive')
  assertAbsClose(hdMin, expectedHdMin, 1e-14, 'Gamma_HD global minimum')
  assert(hdMin < -0.15 && hdMin > -0.16, `Gamma_HD min = ${hdMin}`)

  // Locate exact two zero crossings by bisection on (0, thetaMin) and (thetaMin, pi)
  const bisectZero = (loIn: number, hiIn: number): number => {
    let lo = loIn
    let hi = hiIn
    const fLo = hellingsDowns(lo)
    for (let it = 0; it < 60; it++) {
      const mid = 0.5 * (lo + hi)
      if (hellingsDowns(mid) * fLo > 0) lo = mid
      else hi = mid
    }
    return 0.5 * (lo + hi)
  }
  const zero1Deg = (bisectZero(1e-4, thetaMin) * 180) / PI
  const zero2Deg = (bisectZero(thetaMin, PI) * 180) / PI
  assert(zero1Deg > 49.0 && zero1Deg < 49.6, `HD zero1 = ${zero1Deg} deg`)
  assert(zero2Deg > 121.5 && zero2Deg < 122.1, `HD zero2 = ${zero2Deg} deg`)

  // Verify exact zero monopole projection int_0^pi Gamma_HD(theta) (1/2) sin(theta) dtheta = 0
  // Using substitution x = u^2 (dx = 2 u du) so x ln x dx = 4 u^3 ln u du is smooth at u = 0
  const hdMonopoleProj = glIntegrate(0, 1, (u) => {
    const x = u * u
    const hd = x > 0 ? 0.5 - 0.25 * x + 1.5 * x * Math.log(x) : 0.5
    return 2 * u * hd
  })
  assertAbsClose(hdMonopoleProj, 0, 1e-12, 'Hellings-Downs sphere monopole projection = 0')

  // Contrast against monopole & dipole controls
  assertAbsClose(monopoleControl(PI), 0.5, 1e-15, 'monopole control')
  assertAbsClose(dipoleControl(PI), -0.5, 1e-15, 'dipole antipodal = -1/2 < 0')
  assert(dipoleControl(PI) < 0 && hdPi > 0, 'quadrupole vs dipole antipodal sign contrast')

  // LISA warped-throat first-order confinement/radion phase transition scan
  const benchmarks = [
    evaluateWarpedThroatLisaGw(LAMBDA_IR_GEV, 0.3, 100),
    evaluateWarpedThroatLisaGw(LAMBDA_IR_GEV, 0.5, 100),
    evaluateWarpedThroatLisaGw(LAMBDA_IR_GEV, 1.0, 50),
    evaluateWarpedThroatLisaGw(300, 0.5, 50),
    evaluateWarpedThroatLisaGw(2000, 0.5, 100),
  ] as const

  const canon = benchmarks[1]! // T_* = 1189.8 GeV, alpha = 0.5, beta/H_* = 100
  const strong = benchmarks[2]! // T_* = 1189.8 GeV, alpha = 1.0, beta/H_* = 50
  const lowT = benchmarks[3]! // T_* = 300 GeV, alpha = 0.5, beta/H_* = 50
  const highT = benchmarks[4]! // T_* = 2000 GeV, alpha = 0.5, beta/H_* = 100

  for (const b of benchmarks) {
    assert(b.fSwHz > 1e-3 && b.fSwHz < 1e-1, `Peak frequency ${b.fSwHz} Hz must lie in LISA [1 mHz, 100 mHz]`)
    assert(b.omegaTotalAtPeakH2 > 1e-13, `Peak Omega_GW h^2 = ${b.omegaTotalAtPeakH2} must clear LISA 1e-13 floor`)
    assert(b.lisaSnr4Yr > 10, `LISA 4-yr SNR = ${b.lisaSnr4Yr} must exceed detection threshold 10`)
  }

  // NANOGrav 15-yr PTA separation at f_yr = 1 yr^-1:
  // Omega_GWB(f_yr) h^2 = (2 pi^2 / (3 H_100^2)) f_yr^2 A_GWB^2 = 3.623e-9 (Omega_GWB ~ 7.98e-9 at h=0.674)
  const fYr = 1 / SEC_PER_YEAR
  const aNanograv = 2.4e-15
  const omegaNanogravFyrH2 =
    ((2 * PI * PI) / (3 * H0_100_SI * H0_100_SI)) * fYr * fYr * aNanograv * aNanograv
  assert(omegaNanogravFyrH2 > 3e-9 && omegaNanogravFyrH2 < 5e-9, `NANOGrav Omega(f_yr) h^2 = ${omegaNanogravFyrH2}`)
  const freqSeparation = canon.fSwHz / fYr
  assert(freqSeparation > 5e5, `LISA/PTA frequency separation ${freqSeparation} must exceed 5e5x`)
  assert(
    canon.omegaAtPtaFyrH2 / omegaNanogravFyrH2 < 1e-15,
    'TeV warped-throat IR causal tail must be negligible (< 1e-15) in NANOGrav PTA band',
  )

  console.log('\n--- Gate 2 Table: LISA Warped-Throat Phase Transition (Lambda_IR = 1189.8 GeV) ---')
  for (const b of benchmarks) {
    console.log(
      `  T_*=${b.tStarGev.toFixed(1)} GeV, alpha=${b.alphaPt.toFixed(1)}, beta/H=${b.betaOverH} | f_sw=${(b.fSwHz * 1e3).toFixed(2)} mHz | Omega_peak h^2=${b.omegaTotalAtPeakH2.toExponential(2)} | LISA 4yr SNR=${b.lisaSnr4Yr.toFixed(1)} | Omega(f_yr) h^2=${b.omegaAtPtaFyrH2.toExponential(2)}`,
    )
  }

  recordGate(
    'MGKC-2',
    'Tier A/B',
    'Hellings-Downs Quadrupolar Overlap & LISA mHz Warped-Throat GW vs NANOGrav 15-yr PTA',
    true,
    `HD(0+)=0.5, HD(pi)=+0.25 vs dipole -0.5, min=${hdMin.toFixed(5)} at ${((thetaMin * 180) / PI).toFixed(2)} deg, zeros=[${zero1Deg.toFixed(2)}, ${zero2Deg.toFixed(2)}] deg; LISA T*=1189.8 GeV (a=0.5, b/H=100): f_sw=${(canon.fSwHz * 1e3).toFixed(2)} mHz, Omega_pk h^2=${canon.omegaTotalAtPeakH2.toExponential(2)}, SNR=${canon.lisaSnr4Yr.toFixed(1)} (strong SNR=${strong.lisaSnr4Yr.toFixed(1)}, 300GeV=${(lowT.fSwHz * 1e3).toFixed(2)} mHz, 2TeV=${(highT.fSwHz * 1e3).toFixed(2)} mHz); PTA sep=${freqSeparation.toExponential(2)}x`,
    t0,
  )
}

// =================================================================================================
// GATE 3: LATE-TIME STRUCTURE GROWTH f sigma_8(z), S_8 TENSION & EUCLID/DESI/LSST SLIP
// =================================================================================================

interface RsdDatum {
  readonly survey: string
  readonly z: number
  readonly fSigma8: number
  readonly sigma: number
}

// Published BOSS DR12 + eBOSS DR16 / SDSS-IV RSD consensus measurements (Alam et al. 2017, 2021)
const PUBLISHED_RSD_DATA: readonly RsdDatum[] = [
  { survey: 'SDSS-MGS', z: 0.15, fSigma8: 0.53, sigma: 0.16 },
  { survey: 'BOSS-DR12', z: 0.38, fSigma8: 0.497, sigma: 0.045 },
  { survey: 'BOSS-DR12', z: 0.51, fSigma8: 0.459, sigma: 0.038 },
  { survey: 'eBOSS-LRG', z: 0.70, fSigma8: 0.473, sigma: 0.041 },
  { survey: 'eBOSS-ELG', z: 0.85, fSigma8: 0.315, sigma: 0.095 },
  { survey: 'eBOSS-QSO', z: 1.48, fSigma8: 0.462, sigma: 0.045 },
]

function computeRsdChi2(res: GrowthResult): number {
  let chi2 = 0
  for (const d of PUBLISHED_RSD_DATA) {
    const diff = res.fSigma8AtZ(d.z) - d.fSigma8
    chi2 += (diff * diff) / (d.sigma * d.sigma)
  }
  return chi2
}

function gate3StructureGrowthAndS8(): void {
  const t0 = performance.now()

  // 1. Exact Einstein-de Sitter verification: D(a) = a and f(a) = 1 to < 1e-10 across z in [0, 3]
  const eds = solveLinearGrowthOde(
    {
      name: 'einstein_de_sitter',
      omegaM0: 1.0,
      w0: -1.0,
      wa: 0.0,
      gEffOverG: 1.0,
      slipEta: 1.0,
      sigma8AtZ0IfLcdmRef: 1.0,
    },
    null,
  )
  assertAbsClose(eds.dAtToday, 1.0, 1e-11, 'EdS D(a=1) = 1')
  assertAbsClose(eds.fAtToday, 1.0, 1e-11, 'EdS f(a=1) = 1')
  for (const z of [0.0, 0.5, 1.0, 2.0, 3.0]) {
    const a = 1 / (1 + z)
    assertAbsClose(eds.dNormAtZ(z), a, 1e-10, `EdS D(z=${z}) = 1/(1+z)`)
    assertAbsClose(eds.fAtZ(z), 1.0, 1e-10, `EdS f(z=${z}) = 1`)
  }

  // 2. Planck 2018 flat LCDM baseline (Omega_m = 0.315, sigma_8 = 0.811)
  const lcdm = solveLinearGrowthOde(
    {
      name: 'flat_lcdm_planck18',
      omegaM0: 0.315,
      w0: -1.0,
      wa: 0.0,
      gEffOverG: 1.0,
      slipEta: 1.0,
      sigma8AtZ0IfLcdmRef: 0.811,
    },
    null,
  )
  assertAbsClose(lcdm.s8, 0.811 * Math.sqrt(0.315 / 0.3), 1e-12, 'LCDM S_8')
  // Standard LCDM growth index approximation f(0) ~ Omega_m^0.55 = 0.5295 within 0.5%
  assertRelClose(lcdm.fAtToday, Math.pow(0.315, 0.55), 0.01, 'LCDM f(0) vs Omega_m^0.55')

  // 3. Strictly NEC-preserving thawing scalar trajectory:
  //    w(a) = -1 + (1 + w_0) a^p with w_0 = -0.942182, p = (-w_a)/(1 + w_0) = 1.49253,
  //    matching w(1) = w_0 and w'(1) = -w_a = +0.086295 while enforcing w(a) >= -1 at EVERY RK4 step!
  const necFixedOm = solveLinearGrowthOde(
    {
      name: 'warped_scalar_nec_same_om',
      omegaM0: 0.315,
      w0: -0.942_182,
      wa: -0.086_295,
      gEffOverG: 1.0,
      slipEta: 1.0,
      sigma8AtZ0IfLcdmRef: 0.811,
    },
    lcdm.dAtToday,
  )
  const necBestFit = solveLinearGrowthOde(
    {
      name: 'warped_scalar_nec_jointfit',
      omegaM0: 0.310_301,
      w0: -0.942_182,
      wa: -0.086_295,
      gEffOverG: 1.0,
      slipEta: 1.0,
      sigma8AtZ0IfLcdmRef: 0.811,
    },
    lcdm.dAtToday,
  )
  assert(necFixedOm.minW >= -1.0 && necBestFit.minW >= -1.0, 'NEC w(a) >= -1 violated along RK4 trajectory')
  assertRelClose(necFixedOm.thawPowerP, 0.086_295 / (1 - 0.942_182), 1e-12, 'thawing power p = -w_a / (1 + w_0)')
  // Honest physics check: thawing NEC (w >= -1 everywhere) slightly suppresses growth relative to LCDM,
  // but keeps S_8 within ~0.015 of Planck LCDM (does NOT magically drop to KiDS-1000 0.759!)
  assert(necFixedOm.dAtToday < lcdm.dAtToday, 'NEC w >= -1 slightly suppresses linear growth')
  assert(necBestFit.s8 > 0.80 && necBestFit.s8 < 0.835, `Honest NEC S_8 = ${necBestFit.s8}`)

  // 4. Modified-G_eff / unscreened fifth-force negative control (G_eff / G = 1.25, slip eta = 1.25)
  const modGControl = solveLinearGrowthOde(
    {
      name: 'control_unscreened_geff_1p25',
      omegaM0: 0.315,
      w0: -1.0,
      wa: 0.0,
      gEffOverG: 1.25,
      slipEta: 1.25,
      sigma8AtZ0IfLcdmRef: 0.811,
    },
    lcdm.dAtToday,
  )

  const chi2Lcdm = computeRsdChi2(lcdm)
  const chi2NecFixedOm = computeRsdChi2(necFixedOm)
  const chi2Nec = computeRsdChi2(necBestFit)
  const chi2ModG = computeRsdChi2(modGControl)
  assert(chi2Lcdm < 10, `LCDM RSD chi2 = ${chi2Lcdm} should fit 6 RSD points cleanly`)
  assert(chi2NecFixedOm < 10, `NEC fixed-Om RSD chi2 = ${chi2NecFixedOm} should fit 6 RSD points cleanly`)
  assert(chi2Nec < 10, `NEC RSD chi2 = ${chi2Nec} should fit 6 RSD points cleanly`)
  assert(
    chi2ModG > chi2Lcdm + 50,
    `Unscreened G_eff=1.25 control chi2=${chi2ModG} must fail RSD catastrophically vs LCDM ${chi2Lcdm}`,
  )

  // Euclid / LSST gravitational slip reach sigma(eta) ~ 0.02
  const euclidSigmaEta = 0.02
  const modGSlipSigma = Math.abs(modGControl.slipEta - 1) / euclidSigmaEta
  assert(modGSlipSigma > 10, 'Modified-G_eff slip control fails Euclid/LSST by > 10 sigma')

  console.log('\n--- Gate 3 Table: Linear Growth f sigma_8(z), S_8 & BOSS/eBOSS RSD (Strictly NEC-Preserving w(a) >= -1) ---')
  console.log(
    `  flat_lcdm_planck18  | D(1)=${lcdm.dAtToday.toFixed(5)} | f(0)=${lcdm.fAtToday.toFixed(4)} | sigma_8=${lcdm.sigma8Today.toFixed(4)} | S_8=${lcdm.s8.toFixed(4)} | eta=1.00 | minW=${lcdm.minW.toFixed(6)} | chi2_RSD(6)=${chi2Lcdm.toFixed(2)}`,
  )
  console.log(
    `  warped_nec_same_om  | D(1)=${necFixedOm.dAtToday.toFixed(5)} | f(0)=${necFixedOm.fAtToday.toFixed(4)} | sigma_8=${necFixedOm.sigma8Today.toFixed(4)} | S_8=${necFixedOm.s8.toFixed(4)} | eta=1.00 | minW=${necFixedOm.minW.toFixed(6)} | chi2_RSD(6)=${chi2NecFixedOm.toFixed(2)} | dS8=${(necFixedOm.s8 - lcdm.s8).toFixed(4)}`,
  )
  console.log(
    `  warped_nec_jointfit | D(1)=${necBestFit.dAtToday.toFixed(5)} | f(0)=${necBestFit.fAtToday.toFixed(4)} | sigma_8=${necBestFit.sigma8Today.toFixed(4)} | S_8=${necBestFit.s8.toFixed(4)} | eta=1.00 | minW=${necBestFit.minW.toFixed(6)} | chi2_RSD(6)=${chi2Nec.toFixed(2)}`,
  )
  console.log(
    `  ctrl_geff_1p25      | D(1)=${modGControl.dAtToday.toFixed(5)} | f(0)=${modGControl.fAtToday.toFixed(4)} | sigma_8=${modGControl.sigma8Today.toFixed(4)} | S_8=${modGControl.s8.toFixed(4)} | eta=1.25 | minW=${modGControl.minW.toFixed(6)} | chi2_RSD(6)=${chi2ModG.toFixed(1)}`,
  )

  recordGate(
    'MGKC-3',
    'Tier A/B',
    'RK4 Linear Growth ODE, EdS < 1e-10 Exact Check, NEC w(a) >= -1, f sigma_8(z), S_8 & Euclid/DESI Slip',
    true,
    `EdS |D(1)-1|=${Math.abs(eds.dAtToday - 1).toExponential(1)}; LCDM S_8=${lcdm.s8.toFixed(4)} (chi2_RSD=${chi2Lcdm.toFixed(2)}), thawing NEC (p=${necBestFit.thawPowerP.toFixed(4)}, minW=${necBestFit.minW.toFixed(6)}>=-1) S_8=${necBestFit.s8.toFixed(4)} (fixedOm S_8=${necFixedOm.s8.toFixed(4)}, dS8=${(necFixedOm.s8 - lcdm.s8).toFixed(4)}, chi2_RSD=${chi2NecFixedOm.toFixed(2)}/${chi2Nec.toFixed(2)}, eta=1 exact); unscreened G_eff=1.25 fails RSD chi2=${chi2ModG.toFixed(1)} & Euclid slip ${modGSlipSigma.toFixed(1)} sigma`,
    t0,
  )
}

// =================================================================================================
// GATE 4: CASSINI PPN, DOUBLE PULSAR, GW170817, MALDACENA f_NL & Z_18 COSMIC BIREFRINGENCE
// =================================================================================================

function gate4PpnPulsarGw170817FnlAndBirefringence(): void {
  const t0 = performance.now()

  // 1. Solar-system PPN Cassini (|gamma - 1| < 2.3e-5) & Double Pulsar PSR J0737-3039
  const ppnLightestRad = evaluateYukawaPpn(169.31, 1 / 3) // k_* = 20 canonical eps=0.05 radion
  const ppnHeavyRad = evaluateYukawaPpn(1429.91, 1 / 3) // k = 19 radion
  const ppnMasslessCtrl = evaluateYukawaPpn(0, 1 / 3) // exact massless limit: 0.5000 (21,739x Cassini)
  const ppnLightCtrl = evaluateYukawaPpn(1e-29, 1 / 3) // 1e-20 eV = 1e-29 GeV unscreened control

  assert(ppnLightestRad.mTimes1Au > 1e29, `m_rad * 1 AU = ${ppnLightestRad.mTimes1Au} must exceed 1e29`)
  assert(ppnLightestRad.clearsCassini && ppnHeavyRad.clearsCassini, 'TeV radion clears Cassini')
  assertAbsClose(ppnMasslessCtrl.absGammaMinus1, 0.5, 1e-14, 'Massless alpha=1/3 exact |gamma - 1| = 0.5000')
  assert(
    !ppnLightCtrl.clearsCassini && ppnLightCtrl.ratioToCassini > 2.1e4,
    `Light scalar control must fail Cassini by > 2.1e4x (got ${ppnLightCtrl.ratioToCassini.toFixed(0)}x)`,
  )

  // Double Pulsar PSR J0737-3039: P_b = 2.454 h -> hbar Omega_b = 4.68e-19 eV = 4.68e-28 GeV
  const pOrbDoublePulsarS = 2.454 * 3600
  const omegaOrbDoublePulsar = (2 * PI) / pOrbDoublePulsarS
  const hbarOmegaOrbGev = (HBAR * omegaOrbDoublePulsar) / (E_CHARGE * 1e9)
  const pulsarKinematicRatio = 169.31 / hbarOmegaOrbGev
  assert(pulsarKinematicRatio > 1e29, 'Radion mass exceeds Double Pulsar orbital frequency by > 1e29x')

  // 2. Live GW170817 40 Mpc multi-messenger arrival-delay and tensor speed |c_T / c - 1| < 1e-15 (f_GW ~ 100 Hz)
  const gwWf4 = evaluateGw170817ArrivalResidual('wf4_quartic', 100, 40)
  const gwFixedClock = evaluateGw170817ArrivalResidual('fixed_clock_oh_zt', 100, 40)
  assert(gwWf4.deltaCTOverC < 1e-160, `W(F_4) quartic shift ${gwWf4.deltaCTOverC} must be < 1e-160`)
  assert(gwWf4.clearsSpeedBound1e15 && gwWf4.clearsArrivalDelay1p7s, 'W(F_4) clears GW170817 speed and 1.7 s arrival bounds')
  assert(gwWf4.headroomDecades > 145, `W(F_4) GW170817 headroom ${gwWf4.headroomDecades} decades must exceed 145`)
  const fixedClockExcess = gwFixedClock.deltaCTOverC / 1e-15
  assert(!gwFixedClock.clearsSpeedBound1e15 && !gwFixedClock.clearsArrivalDelay1p7s, 'Fixed-clock O_h x Z_t must fail GW170817')
  assert(fixedClockExcess > 1e12, `Fixed-clock O_h x Z_t must fail GW170817 by > 1e12x`)

  // 3. Maldacena single-field consistency f_NL^{local} at horosphere N = 58 (n_s = 0.966745)
  //    Planck 2018 IX convention: f_NL^{local, Planck} = -(5/12)(n_s - 1) = +0.01386 > 0 for n_s < 1.
  const nsHoro58 = 0.966_745
  const fnlHoro58 = evaluateMaldacenaFnl(nsHoro58)
  assertAbsClose(fnlHoro58.fNlPlanck, +0.013_856_25, 1e-7, 'Maldacena f_NL^{local, Planck} at N=58')
  assertAbsClose(fnlHoro58.fNlAlt, -0.013_856_25, 1e-7, 'Maldacena f_NL^{local, alt} at N=58')
  assert(fnlHoro58.fNlPlanck > 0 && fnlHoro58.fNlPlanck < 0.02, 'Red-tilted single-field Planck 2018 IX f_NL > 0')

  // 4. Ultralight Z_18 ALP (m_ALP ~ H_0, N_QCD = 0) Chern-Simons birefringence (c_{a gamma gamma} = 8/3)
  const cAGammaGamma = 8 / 3
  const betaZ18StepDeg = evaluateCosmicBirefringenceDeg(cAGammaGamma, (2 * PI) / 18)
  const betaZ3StepDeg = evaluateCosmicBirefringenceDeg(cAGammaGamma, (2 * PI) / 3)
  const betaHalfPeriodDeg = evaluateCosmicBirefringenceDeg(cAGammaGamma, PI)
  const betaFullPeriodDeg = evaluateCosmicBirefringenceDeg(cAGammaGamma, 2 * PI)
  assertAbsClose(betaZ18StepDeg, 0.030_964, 1e-4, 'Z_18 single-step birefringence deg')
  assertAbsClose(betaHalfPeriodDeg, 0.278_679, 1e-4, 'half-period birefringence deg')
  assertAbsClose(betaFullPeriodDeg, 2 * betaHalfPeriodDeg, 1e-12, 'full-period birefringence = 2 * half-period')
  // Half-period Delta a / f_a = pi sits within 0.2 sigma of Planck/ACT 0.30 +/- 0.11 deg
  assert(Math.abs(betaHalfPeriodDeg - 0.30) < 0.11, 'Half-period ALP birefringence within 1 sigma of 0.30+/-0.11 deg')
  // Simons Observatory / LiteBIRD reach 0.05 deg detects Z_3 step (0.186 deg) at > 3.7 sigma
  assert(betaZ3StepDeg / 0.05 > 3.5, 'Z_3 step birefringence detectable by SO/LiteBIRD at > 3.5 sigma')

  recordGate(
    'MGKC-4',
    'Tier A/B',
    'Cassini PPN, Double Pulsar, GW170817 Tensor Speed, Maldacena f_NL & Z_18 Birefringence',
    true,
    `PPN m_rad*1AU=${ppnLightestRad.mTimes1Au.toExponential(2)} (clears Cassini & J0737-3039) vs massless/1e-20 eV ctrl |gamma-1|=${ppnMasslessCtrl.absGammaMinus1.toFixed(4)} (${ppnMasslessCtrl.ratioToCassini.toFixed(0)}x FAIL); GW170817 W(F_4) 10^${Math.log10(gwWf4.deltaCTOverC).toFixed(1)} (${gwWf4.headroomDecades.toFixed(1)} dec headroom, dt=${gwWf4.arrivalDelayS.toExponential(1)} s) vs O_h x Z_t ${fixedClockExcess.toExponential(1)}x FAIL (dt=${gwFixedClock.arrivalDelayS.toExponential(2)} s); f_NL^{Planck}=+${fnlHoro58.fNlPlanck.toFixed(5)}; Z_18 ALP (c_agg=8/3, N_QCD=0): step=${betaZ18StepDeg.toFixed(4)} deg, Z_3=${betaZ3StepDeg.toFixed(3)} deg, pi=${betaHalfPeriodDeg.toFixed(3)} deg (Planck/ACT 0.30+/-0.11)`,
    t0,
  )
}

// =================================================================================================
// GATE 5: LIVE PERTURBED-COMPUTATION NEGATIVE-CONTROL MUTANT SUITE (>= 6 MUTANTS, ZERO SURVIVORS)
// =================================================================================================

async function gate5MutantSuite(): Promise<void> {
  const t0 = performance.now()
  const mutants: readonly MutantCase[] = [
    {
      id: 'MGKC-M1',
      name: 'kerr_super_extremal_naked_singularity',
      description: 'Setting a_* = 1.05 > 1 triggers naked-singularity horizon discriminant rejection',
      run: () => {
        assertMutantRejected(
          () => evaluateKerrGeometry(30, 1.05, A_VOL1_M),
          'super-extremal Kerr a_* = 1.05',
        )
      },
    },
    {
      id: 'MGKC-M2',
      name: 'kerr_echo_wrong_prefactor_fails_schw',
      description: 'Halving Kerr echo cavity prefactor breaks a_* = 0 Schwarzschild reduction',
      run: () => {
        const corrupted = evaluateKerrGeometry(30, 0, A_VOL1_M, 0.5)
        const expectedSchw = 8 * (30 * T_G_SUN_S) * Math.log((4 * 30 * R_G_SUN_M) / A_VOL1_M)
        assertNumericMutantRejected(
          corrupted.echoDelayRindlerS,
          expectedSchw,
          1e-6,
          'corrupted Kerr echo prefactor vs Schwarzschild',
        )
      },
    },
    {
      id: 'MGKC-M3',
      name: 'hellings_downs_flipped_sign_fails_antipodal',
      description: 'Flipping Hellings-Downs sign violates antipodal +1/4 quadrupolar correlation',
      run: () => {
        const flippedPi = hellingsDowns(PI, -1)
        assertNumericMutantRejected(flippedPi, 0.25, 1e-6, 'flipped Hellings-Downs antipodal')
        assertMutantRejected(() => flippedPi > 0, 'flipped Hellings-Downs positivity')
      },
    },
    {
      id: 'MGKC-M4',
      name: 'growth_ode_wrong_source_sign_fails_eds',
      description: 'Flipping gravity source sign in RK4 growth ODE destroys EdS D(a) = a',
      run: () => {
        const corruptedEds = solveLinearGrowthOde(
          {
            name: 'mutant_eds_repulsive',
            omegaM0: 1.0,
            w0: -1.0,
            wa: 0.0,
            gEffOverG: 1.0,
            slipEta: 1.0,
            sigma8AtZ0IfLcdmRef: 1.0,
            sourceSign: -1,
          },
          null,
          1000,
        )
        assertNumericMutantRejected(corruptedEds.dAtToday, 1.0, 1e-6, 'corrupted growth ODE EdS D(1)')
      },
    },
    {
      id: 'MGKC-M5',
      name: 'light_scalar_fails_cassini_ppn',
      description: 'Lowering radion mass to 1e-20 eV violates Cassini PPN bound by > 10^4x',
      run: () => {
        const light = evaluateYukawaPpn(1e-29, 1 / 3)
        assertMutantRejected(() => light.clearsCassini, '1e-20 eV scalar fails Cassini')
      },
    },
    {
      id: 'MGKC-M6',
      name: 'fixed_clock_oh_zt_fails_gw170817',
      description: 'Injecting O_h x Z_t speed shift into live 40 Mpc GW170817 travel-time residual evaluator fails |dt| < 1.7 s and |c_T/c - 1| < 1e-15',
      run: () => {
        const res = evaluateGw170817ArrivalResidual('fixed_clock_oh_zt', 100, 40, 0.013_09)
        assertMutantRejected(
          () => res.clearsArrivalDelay1p7s && res.clearsSpeedBound1e15,
          'fixed-clock O_h x Z_t live 40 Mpc GW170817 travel-time residual',
        )
      },
    },
    {
      id: 'MGKC-M7',
      name: 'blue_tilt_flips_maldacena_fnl_sign',
      description: 'Blue-tilted n_s = 1.04 flips Planck 2018 IX Maldacena f_NL^{local, Planck} negative',
      run: () => {
        const blue = evaluateMaldacenaFnl(1.04)
        assertMutantRejected(() => blue.fNlPlanck > 0, 'blue-tilted n_s flips f_NL^{Planck} sign')
      },
    },
    {
      id: 'MGKC-M8',
      name: 'lisa_throat_high_scale_misses_band',
      description: 'Shifting transition to T_* = 1e10 GeV exits LISA mHz band and collapses SNR',
      run: () => {
        const highScale = evaluateWarpedThroatLisaGw(1e10, 0.5, 100)
        assertMutantRejected(
          () => highScale.fSwHz < 1.0 && highScale.lisaSnr4Yr > 10,
          'high-scale PT misses LISA mHz band',
        )
      },
    },
  ]

  const summary = await runMutantSuite(mutants)
  assert(
    summary.killed === mutants.length && summary.survived === 0,
    `Mutant suite failed: killed=${summary.killed}/${summary.total}, survived=${summary.survived}`,
  )
  recordGate(
    'MGKC-5',
    'Tier A',
    'Perturbed-Computation Negative-Control Mutant Suite',
    true,
    `Killed ${summary.killed}/${summary.total} live mutants (0 survived)`,
    t0,
  )
}

// =================================================================================================
// GATE 6: STATIC LEAN 4.35.0 AUDIT, HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function gate6LeanAuditAndBudgets(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module: ${LEAN_MODULE_PATH}`)
  const leanSrc = readFileSync(LEAN_MODULE_PATH, 'utf8')

  const requiredTheorems = [
    'thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification',
    'thm_mgkc_hellings_downs_overlap_and_controls',
    'thm_mgkc_eds_linear_growth_ode_basis',
    'thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency',
  ] as const
  for (const thm of requiredTheorems) {
    assert(leanSrc.includes(`theorem ${thm}`), `Missing Lean headline theorem: ${thm}`)
  }

  assert(leanSrc.includes('set_option autoImplicit false'), 'Missing set_option autoImplicit false')
  assert(!/\bsorry\b/.test(leanSrc), 'Forbidden sorry in Lean module')
  assert(!/\badmit\b/.test(leanSrc), 'Forbidden admit in Lean module')
  assert(!/\baxiom\b/.test(leanSrc), 'Forbidden axiom in Lean module')
  assert(!/\bnative_decide\b/.test(leanSrc), 'Forbidden native_decide in Lean module')
  assert(!/\bopen Classical\b/.test(leanSrc), 'Forbidden open Classical in Lean module')
  assert(!/\bimport Mathlib\s*$/m.test(leanSrc), 'Forbidden bare import Mathlib in Lean module')

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  assert(wallMs < MAX_WALL_MS, `Wall time ${wallMs.toFixed(1)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `RSS ${(rssBytes / 1048576).toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'MGKC-6',
    'Tier A',
    'Static Lean 4.35.0 Theorem Audit & Wall/RSS Resource Budgets',
    true,
    `4/4 thm_mgkc_* theorems present, 0 forbidden tokens, wall=${wallMs.toFixed(1)} ms (< ${MAX_WALL_MS} ms), RSS=${(rssBytes / 1048576).toFixed(1)} MB (< 256 MB)`,
    t0,
  )
}

async function main(): Promise<void> {
  console.log('=================================================================================')
  console.log('VIBE THEORY: MACRO GR, ROTATING KERR HORIZONS, STRUCTURE GROWTH & COSMOLOGY SUITE')
  console.log('=================================================================================')
  gate1RotatingKerrAndEht()
  gate2StochasticGwLisaAndPta()
  gate3StructureGrowthAndS8()
  gate4PpnPulsarGw170817FnlAndBirefringence()
  await gate5MutantSuite()
  gate6LeanAuditAndBudgets()
  console.log(`\nALL ${GATES.length}/${GATES.length} GATES PASSED (0 failures).`)
}

await main()

export {}
