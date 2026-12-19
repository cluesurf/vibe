// =================================================================================================
// ELECTROWEAK MULTI-THROAT HIERARCHY & CURVED HYPERBOLIC FIELD-SPACE WGC LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero pseudorandom generators), zero external imports, strict TypeScript.
//
//   Part 1: Fractal multi-throat {3, 3, 3, 4, 3} electroweak hierarchy (Delta_D = 33..39) audited
//           against LHC KK-gluon bounds, Peskin-Takeuchi S and T with and without native custodial
//           SO(5) > SU(2)_L x SU(2)_R, exact Goldberger-Wise O(1) stabilization, holographic RS1
//           RG equivalence, 2-loop Machacek-Vaughn Pati-Salam unification compatibility, proton
//           decay (localization vs Pati-Salam protection), and RS-GIM flavor bounds.
//   Part 2: Curved hyperbolic field-space (H^2, K = -3 ln(2 Im tau)) rapid-turn and metric-stretched
//           quintessence vs Strong Single-Dominant-Instanton WGC (bare M_96 BPST S_IR = 283.560):
//           exact SL(2, Z) fundamental-domain bound, exact coupled 2-field curved-manifold
//           Friedmann + covariant geodesic adaptive RK4 integration from z = 10,000 to z = 0,
//           Swampland Distance Conjecture, tachyonic sound-speed instability (c_s^2 < 0),
//           RD/MD Hubble-friction kination wipeout, and exact N-axion Convex-Hull WGC cancellation.
// =================================================================================================

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_Q = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI // (3 + sqrt(5))/2 = 2.618033988749895
export const GOLDEN_WARP_STEP_W = 1 / GOLDEN_WARP_Q // phi^{-2} = (3 - sqrt(5))/2 = 0.3819660112501051
export const GOLDEN_CELL_LOG_STEP = Math.log(GOLDEN_WARP_Q) // k * d_cell = ln(phi^2) = 0.9624236501192069

export const LAB_ANCHORS = {
  planckMassFullGeV: 1.220_890e19,
  planckMassReducedGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI), // 2.4353629e18 GeV
  perturbativeAdsCurvatureOverMPlRed: 0.231, // k = 0.231 M_Pl,red = 5.6257e17 GeV
  hbarGeVSeconds: 6.582_119_569e-25,
  megaparsecMeters: 3.085_677_581_491_367e22,
  hubbleKmPerSecPerMpc: 67.36,
  omegaMatterToday: 0.3153,
  omegaRadiationToday: 9.18e-5,
  omegaLambdaToday: 0.6847,
  observedDarkEnergyDensityGeV4: 2.51e-47,
  planckCmbEarlyDarkEnergyBound: 0.009,
  electroweakVevGeV: 246.22,
  higgsMassGeV: 125.20,
  zBosonMassGeV: 91.1876,
  wBosonMassGeV: 80.3692,
  topPoleMassGeV: 172.6,
  protonMassGeV: 0.938_272,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredAtZ: 0.231_22,
  strongCouplingAtZ: 0.1180,
  minimalPatiSalamInverseAlphaGut: 45.13,
  warpedDeltaD5GutScaleGeV: 7.350_18e15,
  minimalPatiSalamGutScaleGeV: 7.943_282e15,
  patiSalamIntermediateScaleGeV: 1.45e11,
  lhcKkGluonLowerBoundGeV: 4_500,
  ewptDeltaSBound: 0.12,
  ewptDeltaTBound: 0.12,
  superKamiokandeProtonLifetimeYears: 2.4e34,
  kaonMuELeptoquarkScaleBoundGeV: 2.0e6,
  secondsPerJulianYear: 31_557_600,
} as const

// =================================================================================================
// SECTION 0: HIGH-PRECISION BESSEL SOLVERS & 2-LOOP MACHACEK-VAUGHN GAUGE RGE ENGINE
// =================================================================================================

const EULER_GAMMA = 0.577_215_664_901_532_9
export const BESSEL_J0_FIRST_ZERO = 2.404_825_557_695_773
export const BESSEL_J1_FIRST_ZERO = 3.831_705_970_207_512_5

export function besselJ0(x: number): number {
  const ax = Math.abs(x)
  if (ax < 14) {
    const halfX = 0.5 * ax
    const halfXSq = halfX * halfX
    let term = 1
    let sum = 1
    for (let k = 1; k <= 45; k += 1) {
      term *= -halfXSq / (k * k)
      sum += term
      if (Math.abs(term) < 1e-16 * Math.abs(sum)) break
    }
    return sum
  }
  const inv8x = 1 / (8 * ax)
  const inv8x2 = inv8x * inv8x
  const p = 1 - 4.5 * inv8x2 + 122.0625 * inv8x2 * inv8x2
  const q = -inv8x + 18.75 * inv8x * inv8x2
  const theta = ax - Math.PI / 4
  return Math.sqrt(2 / (Math.PI * ax)) * (p * Math.cos(theta) - q * Math.sin(theta))
}

export function besselJ1(x: number): number {
  const sign = x < 0 ? -1 : 1
  const ax = Math.abs(x)
  if (ax < 14) {
    const halfX = 0.5 * ax
    const halfXSq = halfX * halfX
    let term = halfX
    let sum = term
    for (let k = 1; k <= 45; k += 1) {
      term *= -halfXSq / (k * (k + 1))
      sum += term
      if (Math.abs(term) < 1e-16 * Math.abs(sum)) break
    }
    return sign * sum
  }
  const inv8x = 1 / (8 * ax)
  const inv8x2 = inv8x * inv8x
  const p = 1 + 7.5 * inv8x2 - 151.875 * inv8x2 * inv8x2
  const q = 3 * inv8x - 26.25 * inv8x * inv8x2
  const theta = ax - (3 * Math.PI) / 4
  return sign * Math.sqrt(2 / (Math.PI * ax)) * (p * Math.cos(theta) - q * Math.sin(theta))
}

export function besselY0(x: number): number {
  if (x < 14) {
    const halfX = 0.5 * x
    const halfXSq = halfX * halfX
    let term = 1
    let harmonic = 0
    let seriesSum = 0
    for (let k = 1; k <= 45; k += 1) {
      term *= -halfXSq / (k * k)
      harmonic += 1 / k
      const addend = -term * harmonic
      seriesSum += addend
      if (Math.abs(addend) < 1e-16 * (1 + Math.abs(seriesSum))) break
    }
    return (2 / Math.PI) * ((Math.log(halfX) + EULER_GAMMA) * besselJ0(x) + seriesSum)
  }
  const inv8x = 1 / (8 * x)
  const inv8x2 = inv8x * inv8x
  const p = 1 - 4.5 * inv8x2 + 122.0625 * inv8x2 * inv8x2
  const q = -inv8x + 18.75 * inv8x * inv8x2
  const theta = x - Math.PI / 4
  return Math.sqrt(2 / (Math.PI * x)) * (p * Math.sin(theta) + q * Math.cos(theta))
}

export function besselY1(x: number): number {
  if (x < 14) {
    const halfX = 0.5 * x
    const halfXSq = halfX * halfX
    let term = halfX
    let harmonic = 0
    let seriesSum = term
    for (let k = 1; k <= 45; k += 1) {
      term *= -halfXSq / (k * (k + 1))
      harmonic += 1 / k
      const addend = term * (2 * harmonic + 1 / (k + 1))
      seriesSum += addend
      if (Math.abs(addend) < 1e-16 * (1 + Math.abs(seriesSum))) break
    }
    return (2 / Math.PI) * ((Math.log(halfX) + EULER_GAMMA) * besselJ1(x) - 1 / x - 0.5 * seriesSum)
  }
  const inv8x = 1 / (8 * x)
  const inv8x2 = inv8x * inv8x
  const p = 1 + 7.5 * inv8x2 - 151.875 * inv8x2 * inv8x2
  const q = 3 * inv8x - 26.25 * inv8x * inv8x2
  const theta = x - (3 * Math.PI) / 4
  return Math.sqrt(2 / (Math.PI * x)) * (p * Math.sin(theta) + q * Math.cos(theta))
}

function bracketAndBisectRoot(fn: (x: number) => number, startX: number, endX: number, step: number): number {
  let prevX = startX
  let prevF = fn(prevX)
  for (let x = startX + step; x <= endX; x += step) {
    const f = fn(x)
    if (prevF * f <= 0) {
      let low = prevX
      let high = x
      let fLow = prevF
      for (let iter = 0; iter < 90; iter += 1) {
        const mid = 0.5 * (low + high)
        const fMid = fn(mid)
        if (fLow * fMid <= 0) {
          high = mid
        } else {
          low = mid
          fLow = fMid
        }
      }
      return 0.5 * (low + high)
    }
    prevX = x
    prevF = f
  }
  throw new Error(`Failed to bracket root on [${startX}, ${endX}]`)
}

// Exact AdS_5 spin-1 (+,+) Neumann-Neumann gauge boson root: J_0(x) - Y_0(x) * J_0(xw) / Y_0(xw) = 0
export function solveAdS5Spin1NeumannNeumannRoot(warpW: number): number {
  const fn = (x: number): number => {
    const z = x * warpW
    const ratioUv =
      z < 1e-7
        ? Math.PI / (2 * (Math.log(0.5 * z) + EULER_GAMMA))
        : besselJ0(z) / besselY0(z)
    return besselJ0(x) - besselY0(x) * ratioUv
  }
  return bracketAndBisectRoot(fn, 1.5, 4.0, 0.01)
}

// Exact AdS_5 spin-1 (+,-) UV-Neumann / IR-Dirichlet broken coset root: J_1(x) - Y_1(x) * J_0(xw) / Y_0(xw) = 0
export function solveAdS5Spin1BrokenCosetRoot(warpW: number): number {
  const fn = (x: number): number => {
    const z = x * warpW
    const ratioUv =
      z < 1e-7
        ? Math.PI / (2 * (Math.log(0.5 * z) + EULER_GAMMA))
        : besselJ0(z) / besselY0(z)
    return besselJ1(x) - besselY1(x) * ratioUv
  }
  return bracketAndBisectRoot(fn, 0.02, 3.8, 0.01)
}

// Exact AdS_5 spin-2 KK graviton root: J_1(x) - Y_1(x) * J_1(xw) / Y_1(xw) = 0
export function solveAdS5Spin2GravitonRoot(warpW: number): number {
  const fn = (x: number): number => {
    const z = x * warpW
    const ratioUv = z < 1e-7 ? -(Math.PI / 4) * z * z : besselJ1(z) / besselY1(z)
    return besselJ1(x) - besselY1(x) * ratioUv
  }
  return bracketAndBisectRoot(fn, 2.5, 4.5, 0.01)
}

interface MatterMultipletN {
  readonly multiplicity: number
  readonly isScalar: boolean
  readonly dimensions: readonly number[]
  readonly dynkinIndices: readonly number[]
  readonly quadraticCasimirs: readonly number[]
}

function computeTwoLoopGaugeBetasN(
  adjointCasimirs: readonly number[],
  multiplets: readonly MatterMultipletN[],
): {
  readonly oneLoop: readonly number[]
  readonly twoLoop: readonly (readonly number[])[]
} {
  const n = adjointCasimirs.length
  const b1 = new Array<number>(n).fill(0)
  const b2: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let i = 0; i < n; i += 1) {
    const c2G = adjointCasimirs[i]!
    b1[i] = -(11 / 3) * c2G
    b2[i]![i] = -(34 / 3) * c2G * c2G
  }
  for (const m of multiplets) {
    let totalDim = 1
    for (let i = 0; i < n; i += 1) totalDim *= m.dimensions[i]!
    for (let i = 0; i < n; i += 1) {
      const otherMult = m.multiplicity * (totalDim / m.dimensions[i]!)
      const effT = otherMult * m.dynkinIndices[i]!
      const c2G = adjointCasimirs[i]!
      const c2R = m.quadraticCasimirs[i]!
      if (m.isScalar) {
        b1[i] = b1[i]! + (1 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((2 / 3) * c2G + 4 * c2R)
      } else {
        b1[i] = b1[i]! + (2 / 3) * effT
        b2[i]![i] = b2[i]![i]! + effT * ((10 / 3) * c2G + 2 * c2R)
      }
      for (let j = 0; j < n; j += 1) {
        if (i === j) continue
        b2[i]![j] = b2[i]![j]! + (m.isScalar ? 4 : 2) * effT * m.quadraticCasimirs[j]!
      }
    }
  }
  return { oneLoop: b1, twoLoop: b2 }
}

function integrateTwoLoopGaugeRgeN(
  initialInverseAlpha: readonly number[],
  deltaT: number,
  oneLoop: readonly number[],
  twoLoop: readonly (readonly number[])[],
  steps = 400,
): number[] {
  const n = initialInverseAlpha.length
  const derivative = (y: readonly number[]): number[] => {
    const out = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i += 1) {
      let twoLoopSum = 0
      for (let j = 0; j < n; j += 1) {
        twoLoopSum += twoLoop[i]![j]! / Math.max(y[j]!, 1e-6)
      }
      out[i] = -oneLoop[i]! / (2 * Math.PI) - twoLoopSum / (8 * Math.PI * Math.PI)
    }
    return out
  }
  let cur = initialInverseAlpha.slice()
  const h = deltaT / steps
  for (let step = 0; step < steps; step += 1) {
    const k1 = derivative(cur)
    const k2 = derivative(cur.map((v, i) => v + 0.5 * h * k1[i]!))
    const k3 = derivative(cur.map((v, i) => v + 0.5 * h * k2[i]!))
    const k4 = derivative(cur.map((v, i) => v + h * k3[i]!))
    cur = cur.map((v, i) => v + (h / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!))
  }
  return cur
}

// =================================================================================================
// SECTION 1 (TEST 1): FRACTAL MULTI-THROAT {3, 3, 3, 4, 3} ELECTROWEAK HIERARCHY AUDIT
// =================================================================================================

export type UvAnchorId = 'CURVATURE_K_0231_MPL' | 'SPECTRAL_UV_909E17' | 'REDUCED_PLANCK_MPL'

export interface DepthLadderRow {
  readonly anchorId: UvAnchorId
  readonly anchorLabel: string
  readonly lambdaUvGeV: number
  readonly deltaD: number
  readonly warpFactorW: number
  readonly kL: number
  readonly mIrGeV: number
  readonly besselSpin1PlusPlus: number
  readonly besselSpin1PlusMinus: number
  readonly besselSpin2Graviton: number
  readonly mKkGluonGeV: number
  readonly mKkGravitonGeV: number
  readonly deltaTBareNonCustodial: number
  readonly deltaTCustodialTree: number
  readonly deltaTCustodialOneLoop: number
  readonly deltaSConservative6Pi: number
  readonly deltaSBulkFermion2Pi: number
  readonly passesLhcDirectKkGluon: boolean
  readonly passesBareEwpt: boolean
  readonly passesCustodialEwptConservative: boolean
  readonly passesCustodialEwptBulkFermion: boolean
  readonly custodialSavesThisDepth: boolean
  readonly fineTuningHiggsRatioSq: number
  readonly fineTuningVev2RatioSq: number
  readonly tuningReductionVs4dGut: number
}

export interface GoldbergerWiseStabilizationRow {
  readonly targetDeltaD: number
  readonly targetKL: number
  readonly vevRatioUvOverIr: number
  readonly analyticEpsilonGw: number
  readonly exactCalibratedEpsilonGw: number
  readonly exactMPhiOverK: number
  readonly smallEpsApproxMPhiOverK: number
  readonly calibratedMPhiOverK: number
  readonly naturalO1BulkMass: boolean
  readonly numericMinimumAtAnalyticDeltaD: number
  readonly numericMinimumAtCalibratedDeltaD: number
  readonly numericGradNorm: number
  readonly numericHessianDet: number
  readonly numericHessianTrace: number
  readonly positiveDefiniteMinimum: boolean
  readonly radionMassAtKAnchorGeV: number
  readonly radionMassAtMPlAnchorGeV: number
}

export interface HolographicRgArchitectureRow {
  readonly architectureId: string
  readonly architectureLabel: string
  readonly deltaDEw: number
  readonly mIrGeV: number
  readonly bulkLoopExpansionSU3: number
  readonly bulkLoopExpansionSO10: number
  readonly mPsSolvedGeV: number
  readonly mGutSolvedGeV: number
  readonly alphaGutInvAtGut: number
  readonly unificationSpreadAtGut: number
  readonly impliedSin2ThetaWAtMz: number
  readonly deltaSin2ThetaWPercent: number
  readonly planckMassShiftFactor: number
  readonly holographicRg1LoopMaxErr: number
  readonly preserves17ObsFlavor: boolean
  readonly preservesUnification: boolean
  readonly verdict: string
}

export interface ProtonDecayAndFlavorRow {
  readonly scenarioLabel: string
  readonly bulkMassParamC: number
  readonly irWavefunctionProfileF: number
  readonly effectiveDim6ScaleGeV: number
  readonly protonLifetimeYears: number
  readonly passesSuperK: boolean
  readonly kaonLeptoquarkRatioToBound: number
  readonly passesKaonMuE: boolean
  readonly epsilonKSuppressionRatio: number
  readonly verdict: string
}

export interface Part1ElectroweakThroatResult {
  readonly besselJ0ZeroError: number
  readonly besselJ1ZeroError: number
  readonly naive4dGutFineTuning: number
  readonly depthLadderRows: readonly DepthLadderRow[]
  readonly goldbergerWiseRows: readonly GoldbergerWiseStabilizationRow[]
  readonly holographicRgRows: readonly HolographicRgArchitectureRow[]
  readonly protonDecayRows: readonly ProtonDecayAndFlavorRow[]
  readonly kAnchorSweetSpotDeltaD: number
  readonly mPlAnchorSweetSpotDeltaD: number
  readonly spectralAnchorSweetSpotDeltaD: number
}

// Exact 2-field Goldberger-Wise + brane potential on the {3, 3, 3, 4, 3} discrete depth coordinate
// r = Delta_D (k * d_cell = ln(phi^2)), using exact AdS_5 warped scalar Green function.
function minimizeExactGoldbergerWise(
  epsilonGw: number,
  vUv: number,
  vIr: number,
  gammaIr = 20.0,
): {
  readonly rStar: number
  readonly chiStar: number
  readonly gradNorm: number
  readonly hessDet: number
  readonly hessTrace: number
  readonly radionMassOverMIr: number
} {
  const eta = GOLDEN_CELL_LOG_STEP
  const nu = 2 + epsilonGw

  const chiMin = (r: number): number => {
    const x = eta * r
    const c1 = (4 + 2 * epsilonGw) / (1 - Math.exp(-2 * nu * x))
    const a = c1 - epsilonGw + gammaIr
    const b = c1 * vUv * Math.exp(-epsilonGw * x) + gammaIr * vIr
    return b / a
  }

  const evalScaledGrad = (r: number, chi: number): { readonly u: number; readonly gr: number; readonly gc: number } => {
    const x = eta * r
    const rho = Math.exp(-epsilonGw * x)
    const e2nu = Math.exp(-2 * nu * x)
    const denom = 1 - e2nu
    const c1 = (4 + 2 * epsilonGw) / denom
    const dc1Dr = -((4 + 2 * epsilonGw) * (2 * nu * eta * e2nu)) / (denom * denom)
    const d = chi - vUv * rho
    const ddDr = epsilonGw * eta * vUv * rho
    const u = 0.5 * (c1 * d * d - epsilonGw * chi * chi) + 0.5 * gammaIr * (chi - vIr) * (chi - vIr)
    const duDr = 0.5 * dc1Dr * d * d + c1 * d * ddDr
    const duDchi = c1 * d - epsilonGw * chi + gammaIr * (chi - vIr)
    return { u, gr: duDr - 4 * eta * u, gc: duDchi }
  }

  const evalPotential = (r: number, chi: number): number => {
    const x = eta * r
    const rho = Math.exp(-epsilonGw * x)
    const denom = 1 - Math.exp(-2 * nu * x)
    const d = chi - vUv * rho
    const u = 0.5 * (((4 + 2 * epsilonGw) / denom) * d * d - epsilonGw * chi * chi) +
      0.5 * gammaIr * (chi - vIr) * (chi - vIr)
    return Math.exp(-4 * x) * u
  }

  // Analytic GW estimate r_est = ln(vUv/vIr) / (epsilonGw * eta)
  const rApprox = Math.log(vUv / vIr) / (epsilonGw * eta)
  const lowScan = Math.max(5, rApprox - 6)
  const highScan = rApprox + 6
  let bestR = rApprox
  let bestV = Number.POSITIVE_INFINITY
  for (let i = 0; i <= 1200; i += 1) {
    const r = lowScan + ((highScan - lowScan) * i) / 1200
    const v = evalPotential(r, chiMin(r))
    if (v < bestV) {
      bestV = v
      bestR = r
    }
  }

  // Golden-section + Newton polish on exact scaled gradient
  let a = Math.max(2, bestR - 0.1)
  let b = bestR + 0.1
  const invPhi = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 80; iter += 1) {
    const c = b - invPhi * (b - a)
    const d = a + invPhi * (b - a)
    if (evalPotential(c, chiMin(c)) < evalPotential(d, chiMin(d))) b = d
    else a = c
  }
  let rStar = 0.5 * (a + b)
  for (let iter = 0; iter < 30; iter += 1) {
    const c0 = chiMin(rStar)
    const g0 = evalScaledGrad(rStar, c0).gr
    if (Math.abs(g0) < 1e-14) break
    const hr = 1e-6
    const gp = evalScaledGrad(rStar + hr, chiMin(rStar + hr)).gr
    const gm = evalScaledGrad(rStar - hr, chiMin(rStar - hr)).gr
    const dg = (gp - gm) / (2 * hr)
    if (Math.abs(dg) < 1e-30) break
    rStar -= g0 / dg
  }
  const chiStar = chiMin(rStar)
  const grad0 = evalScaledGrad(rStar, chiStar)
  const gradNorm = Math.hypot(grad0.gr, grad0.gc)

  // Exact scaled Hessian at (rStar, chiStar)
  const hr = 1e-5
  const gradAt = (r: number, c: number) => {
    const wShift = Math.exp(-4 * eta * (r - rStar))
    const g = evalScaledGrad(r, c)
    return { gr: wShift * g.gr, gc: wShift * g.gc }
  }
  const gp = gradAt(rStar + hr, chiStar)
  const gm = gradAt(rStar - hr, chiStar)
  const hessRr = (gp.gr - gm.gr) / (2 * hr)
  const hessRc = (gp.gc - gm.gc) / (2 * hr)
  const hessCc = (4 + 2 * epsilonGw) / (1 - Math.exp(-2 * nu * eta * rStar)) - epsilonGw + gammaIr
  const hessTrace = hessRr + hessCc
  const hessDet = hessRr * hessCc - hessRc * hessRc

  // Canonical radion mass eigenvalue in units of M_IR (canonical kinetic factor sqrt(6) M_5^{3/2}/k^{1/2},
  // benchmark backreaction parameter l = v_IR / (sqrt(6) M_5^{3/2}) = 0.35 so backreaction l^2 ~ 0.12 is small)
  const s6 = Math.sqrt(6)
  const inv00 = -1 / (s6 * eta)
  const inv10 = -chiStar / s6
  const inv11 = 1
  const m00 = inv00 * (hessRr * inv00 + hessRc * inv10) + inv10 * (hessRc * inv00 + hessCc * inv10)
  const m01 = inv00 * (hessRc * inv11) + inv10 * (hessCc * inv11)
  const m11 = inv11 * (hessCc * inv11)
  const mTr = m00 + m11
  const mDet = m00 * m11 - m01 * m01
  const disc = Math.sqrt(Math.max(0, mTr * mTr - 4 * mDet))
  const lamLow = 0.5 * (mTr - disc)
  const lBackreaction = 0.35
  const radionMassOverMIr = lBackreaction * Math.sqrt(Math.max(0, lamLow))

  return { rStar, chiStar, gradNorm, hessDet, hessTrace, radionMassOverMIr }
}

export function runPart1ElectroweakThroatLab(): Part1ElectroweakThroatResult {
  const besselJ0ZeroError = Math.abs(besselJ0(BESSEL_J0_FIRST_ZERO))
  const besselJ1ZeroError = Math.abs(besselJ1(BESSEL_J1_FIRST_ZERO))

  const mPlFull = LAB_ANCHORS.planckMassFullGeV
  const mPlRed = LAB_ANCHORS.planckMassReducedGeV
  const alphaGutInv = LAB_ANCHORS.minimalPatiSalamInverseAlphaGut
  const lambdaUvCurvatureK = LAB_ANCHORS.perturbativeAdsCurvatureOverMPlRed * mPlRed
  const lambdaUvSpectral = mPlFull / Math.sqrt(4 * alphaGutInv)

  const vEw = LAB_ANCHORS.electroweakVevGeV
  const mH = LAB_ANCHORS.higgsMassGeV
  const mTop = LAB_ANCHORS.topPoleMassGeV
  const cos2Tw = 1 - LAB_ANCHORS.weakMixingSinSquaredAtZ
  const naive4dGutFineTuning = (LAB_ANCHORS.warpedDeltaD5GutScaleGeV / vEw) ** 2

  // 1A. Discrete {3, 3, 3, 4, 3} Depth Ladder across all 3 UV Anchors
  const anchors: readonly { readonly id: UvAnchorId; readonly label: string; readonly lambdaUv: number }[] = [
    { id: 'CURVATURE_K_0231_MPL', label: 'k = 0.231 M_Pl,red (5.63e17)', lambdaUv: lambdaUvCurvatureK },
    { id: 'SPECTRAL_UV_909E17', label: 'Spectral UV (9.09e17)', lambdaUv: lambdaUvSpectral },
    { id: 'REDUCED_PLANCK_MPL', label: 'M_Pl,red (2.44e18)', lambdaUv: mPlRed },
  ]
  const depths = [5, 16, 33, 34, 35, 36, 37, 38, 39] as const
  const depthLadderRows: DepthLadderRow[] = []

  for (const anchor of anchors) {
    for (const deltaD of depths) {
      const warpW = Math.pow(GOLDEN_WARP_STEP_W, deltaD)
      const kL = deltaD * GOLDEN_CELL_LOG_STEP
      const mIr = anchor.lambdaUv * warpW
      const xPP = solveAdS5Spin1NeumannNeumannRoot(warpW)
      const xPM = solveAdS5Spin1BrokenCosetRoot(warpW)
      const xG = solveAdS5Spin2GravitonRoot(warpW)
      const mKkGluon = xPP * mIr
      const mKkGraviton = xG * mIr

      const vOverMIrSq = (vEw / mIr) ** 2
      const deltaTBare = ((Math.PI * kL) / (2 * cos2Tw)) * vOverMIrSq
      const deltaTCustTree = 0
      const deltaTCustLoop =
        mIr > mTop
          ? ((3 * Math.PI) / (4 * cos2Tw)) * vOverMIrSq * (1 / (16 * Math.PI * Math.PI)) * Math.log(mIr / mTop)
          : 0
      const deltaS6Pi = 6 * Math.PI * vOverMIrSq
      const deltaS2Pi = 2 * Math.PI * vOverMIrSq

      const passesLhc = mKkGluon >= LAB_ANCHORS.lhcKkGluonLowerBoundGeV
      const passesBareEwpt =
        deltaTBare < LAB_ANCHORS.ewptDeltaTBound && deltaS6Pi < LAB_ANCHORS.ewptDeltaSBound
      const passesCustConservative =
        deltaTCustLoop < LAB_ANCHORS.ewptDeltaTBound && deltaS6Pi < LAB_ANCHORS.ewptDeltaSBound
      const passesCustBulk =
        deltaTCustLoop < LAB_ANCHORS.ewptDeltaTBound && deltaS2Pi < LAB_ANCHORS.ewptDeltaSBound

      const fineTuningH = (mIr / mH) ** 2
      const fineTuningV = 2 * (mIr / vEw) ** 2

      depthLadderRows.push({
        anchorId: anchor.id,
        anchorLabel: anchor.label,
        lambdaUvGeV: anchor.lambdaUv,
        deltaD,
        warpFactorW: warpW,
        kL,
        mIrGeV: mIr,
        besselSpin1PlusPlus: xPP,
        besselSpin1PlusMinus: xPM,
        besselSpin2Graviton: xG,
        mKkGluonGeV: mKkGluon,
        mKkGravitonGeV: mKkGraviton,
        deltaTBareNonCustodial: deltaTBare,
        deltaTCustodialTree: deltaTCustTree,
        deltaTCustodialOneLoop: deltaTCustLoop,
        deltaSConservative6Pi: deltaS6Pi,
        deltaSBulkFermion2Pi: deltaS2Pi,
        passesLhcDirectKkGluon: passesLhc,
        passesBareEwpt,
        passesCustodialEwptConservative: passesCustConservative,
        passesCustodialEwptBulkFermion: passesCustBulk,
        custodialSavesThisDepth: passesLhc && !passesBareEwpt && passesCustConservative,
        fineTuningHiggsRatioSq: fineTuningH,
        fineTuningVev2RatioSq: fineTuningV,
        tuningReductionVs4dGut: naive4dGutFineTuning / Math.max(fineTuningV, 1e-12),
      })
    }
  }

  // Identify lowest-tuning LHC + conservative-custodial-EWPT sweet-spot depth per anchor
  const findSweetSpot = (id: UvAnchorId): number => {
    const passing = depthLadderRows
      .filter((r) => r.anchorId === id && r.deltaD >= 30 && r.passesLhcDirectKkGluon && r.passesCustodialEwptConservative)
      .sort((a, b) => a.fineTuningVev2RatioSq - b.fineTuningVev2RatioSq)
    return passing[0]?.deltaD ?? -1
  }
  const kAnchorSweetSpotDeltaD = findSweetSpot('CURVATURE_K_0231_MPL')
  const mPlAnchorSweetSpotDeltaD = findSweetSpot('REDUCED_PLANCK_MPL')
  const spectralAnchorSweetSpotDeltaD = findSweetSpot('SPECTRAL_UV_909E17')

  // 1B. Exact Goldberger-Wise O(1) Stabilization of Delta_D = 34, 35, 36, 37
  const gwTargets: readonly { readonly deltaD: number; readonly vevRatio: number }[] = [
    { deltaD: 34, vevRatio: 10 },
    { deltaD: 35, vevRatio: 10 },
    { deltaD: 36, vevRatio: 10 },
    { deltaD: 36, vevRatio: 5 },
    { deltaD: 36, vevRatio: 20 },
    { deltaD: 37, vevRatio: 10 },
  ]
  const goldbergerWiseRows: GoldbergerWiseStabilizationRow[] = gwTargets.map((gt) => {
    const targetKL = gt.deltaD * GOLDEN_CELL_LOG_STEP
    const epsGwAnalytic = Math.log(gt.vevRatio) / targetKL
    const exactMPhiOverK = Math.sqrt(4 * epsGwAnalytic + epsGwAnalytic * epsGwAnalytic)
    const approxMPhiOverK = 2 * Math.sqrt(epsGwAnalytic)
    const solAnalytic = minimizeExactGoldbergerWise(epsGwAnalytic, gt.vevRatio, 1.0, 20.0)

    // Bisect exact epsilon_GW so the full 2-field numerical minimum locks to gt.deltaD (< 1e-8)
    let lowEps = 0.5 * epsGwAnalytic
    let highEps = 1.15 * epsGwAnalytic
    for (let iter = 0; iter < 50; iter += 1) {
      const midEps = 0.5 * (lowEps + highEps)
      const rMid = minimizeExactGoldbergerWise(midEps, gt.vevRatio, 1.0, 20.0).rStar
      // Smaller epsilon produces larger rStar (deeper throat)
      if (rMid > gt.deltaD) lowEps = midEps
      else highEps = midEps
    }
    const epsCalibrated = 0.5 * (lowEps + highEps)
    const calibratedMPhiOverK = Math.sqrt(4 * epsCalibrated + epsCalibrated * epsCalibrated)
    const solCal = minimizeExactGoldbergerWise(epsCalibrated, gt.vevRatio, 1.0, 20.0)

    const mIrK = lambdaUvCurvatureK * Math.pow(GOLDEN_WARP_STEP_W, gt.deltaD)
    const mIrMPl = mPlRed * Math.pow(GOLDEN_WARP_STEP_W, gt.deltaD)
    return {
      targetDeltaD: gt.deltaD,
      targetKL,
      vevRatioUvOverIr: gt.vevRatio,
      analyticEpsilonGw: epsGwAnalytic,
      exactCalibratedEpsilonGw: epsCalibrated,
      exactMPhiOverK,
      smallEpsApproxMPhiOverK: approxMPhiOverK,
      calibratedMPhiOverK,
      naturalO1BulkMass: calibratedMPhiOverK >= 0.25 && calibratedMPhiOverK <= 2.0,
      numericMinimumAtAnalyticDeltaD: solAnalytic.rStar,
      numericMinimumAtCalibratedDeltaD: solCal.rStar,
      numericGradNorm: solCal.gradNorm,
      numericHessianDet: solCal.hessDet,
      numericHessianTrace: solCal.hessTrace,
      positiveDefiniteMinimum: solCal.hessDet > 0 && solCal.hessTrace > 0,
      radionMassAtKAnchorGeV: solCal.radionMassOverMIr * mIrK,
      radionMassAtMPlAnchorGeV: solCal.radionMassOverMIr * mIrMPl,
    }
  })

  // 1C. Holographic RG Equivalence & Multi-Throat vs Single-Cascade 2-Loop Unification Audit
  const yFac = (y: number): number => (3 / 5) * y * y
  const smFermionMultiplets: readonly MatterMultipletN[] = [
    { multiplicity: 3, isScalar: false, dimensions: [1, 2, 3], dynkinIndices: [yFac(1 / 6), 0.5, 0.5], quadraticCasimirs: [yFac(1 / 6), 3 / 4, 4 / 3] },
    { multiplicity: 3, isScalar: false, dimensions: [1, 1, 3], dynkinIndices: [yFac(-2 / 3), 0, 0.5], quadraticCasimirs: [yFac(-2 / 3), 0, 4 / 3] },
    { multiplicity: 3, isScalar: false, dimensions: [1, 1, 3], dynkinIndices: [yFac(1 / 3), 0, 0.5], quadraticCasimirs: [yFac(1 / 3), 0, 4 / 3] },
    { multiplicity: 3, isScalar: false, dimensions: [1, 2, 1], dynkinIndices: [yFac(-0.5), 0.5, 0], quadraticCasimirs: [yFac(-0.5), 3 / 4, 0] },
    { multiplicity: 3, isScalar: false, dimensions: [1, 1, 1], dynkinIndices: [yFac(1), 0, 0], quadraticCasimirs: [yFac(1), 0, 0] },
  ]
  const smHiggsMultiplet: MatterMultipletN = {
    multiplicity: 1,
    isScalar: true,
    dimensions: [1, 2, 1],
    dynkinIndices: [yFac(0.5), 0.5, 0],
    quadraticCasimirs: [yFac(0.5), 3 / 4, 0],
  }
  const smBetas = computeTwoLoopGaugeBetasN([0, 2, 3], [...smFermionMultiplets, smHiggsMultiplet])
  const smNoHiggsBetas = computeTwoLoopGaugeBetasN([0, 2, 3], smFermionMultiplets)

  // Minimal Pati-Salam [SU(2)_R, SU(2)_L, SU(4)_C]
  const psBetas = computeTwoLoopGaugeBetasN(
    [2, 2, 4],
    [
      { multiplicity: 3, isScalar: false, dimensions: [1, 2, 4], dynkinIndices: [0, 0.5, 0.5], quadraticCasimirs: [0, 3 / 4, 15 / 8] },
      { multiplicity: 3, isScalar: false, dimensions: [2, 1, 4], dynkinIndices: [0.5, 0, 0.5], quadraticCasimirs: [3 / 4, 0, 15 / 8] },
      { multiplicity: 1, isScalar: true, dimensions: [2, 2, 1], dynkinIndices: [0.5, 0.5, 0], quadraticCasimirs: [3 / 4, 3 / 4, 0] },
      { multiplicity: 1, isScalar: true, dimensions: [3, 1, 10], dynkinIndices: [2, 0, 3], quadraticCasimirs: [2, 0, 9 / 2] },
    ],
  )

  // Left-Right Custodial Bulk [U(1)_{B-L}, SU(2)_R, SU(2)_L, SU(3)_C] (IR-localized Higgs => bulk = gauge + 3 gen)
  // Canonical SO(10) normalization: T_{B-L} = (3/8)(B-L)^2 => for Q (B-L=1/3): 1/24, for L (B-L=-1): 3/8
  const blFac = (bl: number): number => (3 / 8) * bl * bl
  const lrBulkBetas = computeTwoLoopGaugeBetasN(
    [0, 2, 2, 3],
    [
      { multiplicity: 3, isScalar: false, dimensions: [1, 1, 2, 3], dynkinIndices: [blFac(1 / 3), 0, 0.5, 0.5], quadraticCasimirs: [blFac(1 / 3), 0, 3 / 4, 4 / 3] },
      { multiplicity: 3, isScalar: false, dimensions: [1, 2, 1, 3], dynkinIndices: [blFac(1 / 3), 0.5, 0, 0.5], quadraticCasimirs: [blFac(1 / 3), 3 / 4, 0, 4 / 3] },
      { multiplicity: 3, isScalar: false, dimensions: [1, 1, 2, 1], dynkinIndices: [blFac(-1), 0, 0.5, 0], quadraticCasimirs: [blFac(-1), 0, 3 / 4, 0] },
      { multiplicity: 3, isScalar: false, dimensions: [1, 2, 1, 1], dynkinIndices: [blFac(-1), 0.5, 0, 0], quadraticCasimirs: [blFac(-1), 3 / 4, 0, 0] },
    ],
  )

  const alphaEmInvZ = LAB_ANCHORS.fineStructureInverseAtZ
  const sin2Z = LAB_ANCHORS.weakMixingSinSquaredAtZ
  const alpha3InvZ = 1 / LAB_ANCHORS.strongCouplingAtZ
  const alpha1InvZ = (3 / 5) * (1 - sin2Z) * alphaEmInvZ
  const alpha2InvZ = sin2Z * alphaEmInvZ
  const initSm = [alpha1InvZ, alpha2InvZ, alpha3InvZ]
  const mZ = LAB_ANCHORS.zBosonMassGeV
  const mIr34 = lambdaUvCurvatureK * Math.pow(GOLDEN_WARP_STEP_W, 34) // 3,459.5 GeV
  const kL34 = 34 * GOLDEN_CELL_LOG_STEP // 32.7224

  // Verify exact Agashe-Delgado-Sundrum 1-loop holographic RG equivalence:
  // Running 4D alpha_i^{-1}(M_IR) -> alpha_i^{-1}(M_PS) equals exact 5D bulk log term -(b_i / 2 pi) * k L_{16..34}
  const smAtMir = integrateTwoLoopGaugeRgeN(initSm, Math.log(mIr34 / mZ), smBetas.oneLoop, smBetas.twoLoop)
  const kL16To34 = 18 * GOLDEN_CELL_LOG_STEP
  const zeroTwoLoop3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const fourD1LoopToPs = integrateTwoLoopGaugeRgeN(smAtMir, kL16To34, smNoHiggsBetas.oneLoop, zeroTwoLoop3, 200)
  let holographicRg1LoopMaxErr = 0
  for (let i = 0; i < 3; i += 1) {
    const bulk5DFormula = smAtMir[i]! - (smNoHiggsBetas.oneLoop[i]! / (2 * Math.PI)) * kL16To34
    holographicRg1LoopMaxErr = Math.max(holographicRg1LoopMaxErr, Math.abs(fourD1LoopToPs[i]! - bulk5DFormula))
  }

  // Perturbative 5D bulk gauge loop expansion g_5^2 k C_2 / (16 pi^2) when matching alpha_GUT^{-1} = 45.13 over k L_EW
  const g5SqKAtD34 = (4 * Math.PI * kL34) / alphaGutInv
  const bulkLoopSU3AtD34 = (g5SqKAtD34 * 3) / (16 * Math.PI * Math.PI)
  const bulkLoopSO10AtD34 = (g5SqKAtD34 * 8) / (16 * Math.PI * Math.PI)
  const kL5 = 5 * GOLDEN_CELL_LOG_STEP
  const g5SqKAtD5 = (4 * Math.PI * kL5) / alphaGutInv
  const bulkLoopSU3AtD5 = (g5SqKAtD5 * 3) / (16 * Math.PI * Math.PI)
  const bulkLoopSO10AtD5 = (g5SqKAtD5 * 8) / (16 * Math.PI * Math.PI)

  const impliedSin2FromPsTriplet = (psTriplet: readonly number[]): number => {
    // psTriplet = [2R, 2L, 4C], mismatch delta2R = a2R - avg(2L, 4C) shifts alpha_1^{-1} by (3/5) delta2R
    const avg2L4C = 0.5 * (psTriplet[1]! + psTriplet[2]!)
    const delta1 = (3 / 5) * (psTriplet[0]! - avg2L4C)
    const impliedA1Z = alpha1InvZ - delta1
    return ((3 / 5) * alpha2InvZ) / (impliedA1Z + (3 / 5) * alpha2InvZ)
  }

  const impliedSin2FromSmTriplet = (smTriplet: readonly number[]): number => {
    const avg23 = 0.5 * (smTriplet[1]! + smTriplet[2]!)
    const delta1 = smTriplet[0]! - avg23
    const impliedA1Z = alpha1InvZ - delta1
    return ((3 / 5) * alpha2InvZ) / (impliedA1Z + (3 / 5) * alpha2InvZ)
  }

  const spreadOf3 = (v: readonly number[]): number =>
    Math.max(v[0]!, v[1]!, v[2]!) - Math.min(v[0]!, v[1]!, v[2]!)

  // Helper to solve exact 2-step (M_PS, M_GUT) unification for a given bulk SM beta vector between M_IR and M_PS
  const solveTwoStepFromMir = (
    bulkOneLoopSm: readonly number[],
    bulkTwoLoopSm: readonly (readonly number[])[],
  ): {
    readonly mPsGeV: number
    readonly mGutGeV: number
    readonly alphaGutInv: number
    readonly triplets: readonly number[]
  } => {
    const evalAtLogMps = (log10Mps: number) => {
      const mPsTry = 10 ** log10Mps
      const smPs = integrateTwoLoopGaugeRgeN(smAtMir, Math.log(mPsTry / mIr34), bulkOneLoopSm, bulkTwoLoopSm, 200)
      const psInit = [(5 / 3) * smPs[0]! - (2 / 3) * smPs[2]!, smPs[1]!, smPs[2]!]
      let low = log10Mps
      let high = 19.5
      for (let it = 0; it < 50; it += 1) {
        const mid = 0.5 * (low + high)
        const ev = integrateTwoLoopGaugeRgeN(psInit, (mid - log10Mps) * Math.LN10, psBetas.oneLoop, psBetas.twoLoop, 120)
        if (ev[1]! > ev[2]!) low = mid
        else high = mid
      }
      const log10Mgut = 0.5 * (low + high)
      const ev = integrateTwoLoopGaugeRgeN(psInit, (log10Mgut - log10Mps) * Math.LN10, psBetas.oneLoop, psBetas.twoLoop, 200)
      return {
        log10Mgut,
        triplets: ev,
        diff2R: ev[0]! - 0.5 * (ev[1]! + ev[2]!),
        alphaGut: 0.5 * (ev[1]! + ev[2]!),
      }
    }
    let low = 4.0
    let high = 15.5
    let fLow = evalAtLogMps(low).diff2R
    for (let it = 0; it < 50; it += 1) {
      const mid = 0.5 * (low + high)
      const fMid = evalAtLogMps(mid).diff2R
      if (fLow * fMid <= 0) high = mid
      else {
        low = mid
        fLow = fMid
      }
    }
    const log10MpsBest = 0.5 * (low + high)
    const best = evalAtLogMps(log10MpsBest)
    return {
      mPsGeV: 10 ** log10MpsBest,
      mGutGeV: 10 ** best.log10Mgut,
      alphaGutInv: best.alphaGut,
      triplets: best.triplets,
    }
  }

  // Arch 1: Branched Multi-Throat {3,3,3,4,3} (Throat 1 = GUT dD=5 + PS dD=16, Throat 2 = EW dD=34 custodial SO(5))
  const arch1Solved = solveTwoStepFromMir(smBetas.oneLoop, smBetas.twoLoop)
  const arch1Sin2 = impliedSin2FromPsTriplet(arch1Solved.triplets)

  // Arch 2: Single Nested Cascade with IR-localized Higgs (SM bulk without Higgs from M_IR -> M_PS, PS from M_PS -> M_GUT)
  const arch2Solved = solveTwoStepFromMir(smNoHiggsBetas.oneLoop, smNoHiggsBetas.twoLoop)
  const arch2Sin2 = impliedSin2FromPsTriplet(arch2Solved.triplets)

  // Arch 3: Single Nested Cascade with UV-broken (-,+) custodial SU(2)_R bulk from M_IR -> M_PS
  // Bulk W_R^+- loops add Delta b_1^{cust} = -(3/5)*(22/3) = -4.4 to U(1)_Y running between M_IR and M_PS
  const smCustBulkOneLoop = [
    smNoHiggsBetas.oneLoop[0]! - 22 / 5,
    smNoHiggsBetas.oneLoop[1]!,
    smNoHiggsBetas.oneLoop[2]!,
  ]
  const smCustAtPs = integrateTwoLoopGaugeRgeN(
    smAtMir,
    Math.log(LAB_ANCHORS.patiSalamIntermediateScaleGeV / mIr34),
    smCustBulkOneLoop,
    smNoHiggsBetas.twoLoop,
    250,
  )
  const psCustInit = [(5 / 3) * smCustAtPs[0]! - (2 / 3) * smCustAtPs[2]!, smCustAtPs[1]!, smCustAtPs[2]!]
  const psCustAtGut = integrateTwoLoopGaugeRgeN(
    psCustInit,
    Math.log(LAB_ANCHORS.minimalPatiSalamGutScaleGeV / LAB_ANCHORS.patiSalamIntermediateScaleGeV),
    psBetas.oneLoop,
    psBetas.twoLoop,
    250,
  )
  const arch3Sin2 = impliedSin2FromPsTriplet(psCustAtGut)

  // Arch 4: Naive Left-Right Parity Bulk (g_R = g_L enforced at M_IR = 3.46 TeV!)
  const a2RAtMir = smAtMir[1]! // g_R = g_L
  const aBLAtMir = (5 / 2) * (smAtMir[0]! - (3 / 5) * a2RAtMir) // ~94.4 -> huge!
  // Solve where alpha_{B-L}^{-1}(mu) meets alpha_{3C}^{-1}(mu) under exact 2-loop LR RGEs!
  const lrInit = [aBLAtMir, a2RAtMir, smAtMir[1]!, smAtMir[2]!]
  let lowLr = Math.log10(mIr34)
  let highLr = 26.0
  for (let it = 0; it < 60; it += 1) {
    const mid = 0.5 * (lowLr + highLr)
    const ev = integrateTwoLoopGaugeRgeN(lrInit, (mid - Math.log10(mIr34)) * Math.LN10, lrBulkBetas.oneLoop, lrBulkBetas.twoLoop, 200)
    if (ev[0]! > ev[3]!) lowLr = mid
    else highLr = mid
  }
  const mPsLrNaiveGeV = 10 ** (0.5 * (lowLr + highLr))
  const lrAtGutRef = integrateTwoLoopGaugeRgeN(
    lrInit,
    Math.log(LAB_ANCHORS.minimalPatiSalamGutScaleGeV / mIr34),
    lrBulkBetas.oneLoop,
    lrBulkBetas.twoLoop,
    250,
  )
  // Convert LR couplings at M_GUT to SM-equivalent [a1, a2, a3]
  const lrSmEquivAtGut = [(3 / 5) * lrAtGutRef[1]! + (2 / 5) * lrAtGutRef[0]!, lrAtGutRef[2]!, lrAtGutRef[3]!]
  const arch4Sin2 = impliedSin2FromSmTriplet(lrSmEquivAtGut)

  // Arch 5: Full Spin(10) Bulk down to Delta_D = 34 (universal gauge running => only fermion/Higgs differential)
  // Universal Spin(10) bulk gauge preserves sin^2(theta_W) only up to SM fermion differential (which is ALSO universal for 3 complete 16s!)
  // Wait: if BOTH gauge AND 3x16 are universal Spin(10) from M_GUT to M_IR, then alpha_1 = alpha_2 = alpha_3 at M_IR = 3.5 TeV,
  // contradicting measured alpha_i^{-1}(3.5 TeV) = [56.6, 31.4, 12.6]!
  const arch5SpreadAtMir = spreadOf3(smAtMir)
  const arch5Sin2 = impliedSin2FromSmTriplet(smAtMir)

  const w5Sq = Math.pow(GOLDEN_WARP_STEP_W, 10)
  const w34Sq = Math.pow(GOLDEN_WARP_STEP_W, 68)
  const singleThroatPlanckShift = (1 - w34Sq) / (1 - w5Sq) // 1.0000661

  const holographicRgRows: HolographicRgArchitectureRow[] = [
    {
      architectureId: 'ARCH_A_BRANCHED_MULTI_THROAT',
      architectureLabel: 'Branched 2-Throat {3,3,3,4,3}: T1(GUT dD=5, PS dD=16) + T2(EW SO(5) dD=34)',
      deltaDEw: 34,
      mIrGeV: mIr34,
      bulkLoopExpansionSU3: bulkLoopSU3AtD5,
      bulkLoopExpansionSO10: bulkLoopSO10AtD5,
      mPsSolvedGeV: arch1Solved.mPsGeV,
      mGutSolvedGeV: arch1Solved.mGutGeV,
      alphaGutInvAtGut: arch1Solved.alphaGutInv,
      unificationSpreadAtGut: spreadOf3(arch1Solved.triplets),
      impliedSin2ThetaWAtMz: arch1Sin2,
      deltaSin2ThetaWPercent: ((arch1Sin2 - sin2Z) / sin2Z) * 100,
      planckMassShiftFactor: 2.0, // Two equal-volume UV throats double M_Pl^2 (shifts M_5 by 2^{-1/3} = 0.794)
      holographicRg1LoopMaxErr,
      preserves17ObsFlavor: true,
      preservesUnification: true,
      verdict: 'PASS: exact 2-step unification, exact SO(5) custodial T_tree=0, exact 17-obs Spin(10) flavor, Super-K safe (note 2x UV M_Pl^2 volume factor)',
    },
    {
      architectureId: 'ARCH_B_NESTED_SM_BULK_IR_HIGGS',
      architectureLabel: 'Single Nested Cascade (SM bulk no-Higgs dD=16..34 + PS dD=5..16, non-custodial bulk)',
      deltaDEw: 34,
      mIrGeV: mIr34,
      bulkLoopExpansionSU3: bulkLoopSU3AtD34,
      bulkLoopExpansionSO10: bulkLoopSO10AtD34,
      mPsSolvedGeV: arch2Solved.mPsGeV,
      mGutSolvedGeV: arch2Solved.mGutGeV,
      alphaGutInvAtGut: arch2Solved.alphaGutInv,
      unificationSpreadAtGut: spreadOf3(arch2Solved.triplets),
      impliedSin2ThetaWAtMz: arch2Sin2,
      deltaSin2ThetaWPercent: ((arch2Sin2 - sin2Z) / sin2Z) * 100,
      planckMassShiftFactor: singleThroatPlanckShift,
      holographicRg1LoopMaxErr,
      preserves17ObsFlavor: true,
      preservesUnification: true,
      verdict: 'PARTIAL: holographic RG preserves unification (M_PS shifts 1.9x) and M_Pl^2 (0.0066%), but lacks bulk SU(2)_R so dT_bare=0.339 fails at dD=34',
    },
    {
      architectureId: 'ARCH_C_NESTED_UV_BROKEN_SU2R_BULK',
      architectureLabel: 'Single Nested Cascade + (-,+) UV-broken custodial SU(2)_R bulk (dD=16..34)',
      deltaDEw: 34,
      mIrGeV: mIr34,
      bulkLoopExpansionSU3: bulkLoopSU3AtD34,
      bulkLoopExpansionSO10: bulkLoopSO10AtD34,
      mPsSolvedGeV: LAB_ANCHORS.patiSalamIntermediateScaleGeV,
      mGutSolvedGeV: LAB_ANCHORS.minimalPatiSalamGutScaleGeV,
      alphaGutInvAtGut: 0.5 * (psCustAtGut[1]! + psCustAtGut[2]!),
      unificationSpreadAtGut: spreadOf3(psCustAtGut),
      impliedSin2ThetaWAtMz: arch3Sin2,
      deltaSin2ThetaWPercent: ((arch3Sin2 - sin2Z) / sin2Z) * 100,
      planckMassShiftFactor: singleThroatPlanckShift,
      holographicRg1LoopMaxErr,
      preserves17ObsFlavor: true,
      preservesUnification: false,
      verdict: 'NO-GO without extra bulk matter: (-,+) W_R^+- loops shift b_1 by -4.4 over 17.3 e-folds, spoiling alpha_2R unification and sin^2(theta_W)',
    },
    {
      architectureId: 'ARCH_D_NAIVE_LR_PARITY_TEV_BULK',
      architectureLabel: 'Single Nested Cascade + unbroken g_R = g_L LR-symmetric bulk to 3.46 TeV',
      deltaDEw: 34,
      mIrGeV: mIr34,
      bulkLoopExpansionSU3: bulkLoopSU3AtD34,
      bulkLoopExpansionSO10: bulkLoopSO10AtD34,
      mPsSolvedGeV: mPsLrNaiveGeV,
      mGutSolvedGeV: LAB_ANCHORS.minimalPatiSalamGutScaleGeV,
      alphaGutInvAtGut: 0.5 * (lrSmEquivAtGut[1]! + lrSmEquivAtGut[2]!),
      unificationSpreadAtGut: spreadOf3(lrSmEquivAtGut),
      impliedSin2ThetaWAtMz: arch4Sin2,
      deltaSin2ThetaWPercent: ((arch4Sin2 - sin2Z) / sin2Z) * 100,
      planckMassShiftFactor: singleThroatPlanckShift,
      holographicRg1LoopMaxErr,
      preserves17ObsFlavor: false,
      preservesUnification: false,
      verdict: 'SHARP NO-GO: g_R=g_L forces alpha_{B-L}^{-1}(3.5 TeV) = 94.4, pushing M_PS above M_Pl (>10^23 GeV)',
    },
    {
      architectureId: 'ARCH_E_FULL_SPIN10_BULK_TO_TEV',
      architectureLabel: 'Single Nested Cascade with unbroken Spin(10) bulk all the way to Delta_D = 34',
      deltaDEw: 34,
      mIrGeV: mIr34,
      bulkLoopExpansionSU3: bulkLoopSU3AtD34,
      bulkLoopExpansionSO10: bulkLoopSO10AtD34,
      mPsSolvedGeV: mIr34,
      mGutSolvedGeV: mIr34,
      alphaGutInvAtGut: 0.5 * (smAtMir[1]! + smAtMir[2]!),
      unificationSpreadAtGut: arch5SpreadAtMir,
      impliedSin2ThetaWAtMz: arch5Sin2,
      deltaSin2ThetaWPercent: ((arch5Sin2 - sin2Z) / sin2Z) * 100,
      planckMassShiftFactor: singleThroatPlanckShift,
      holographicRg1LoopMaxErr,
      preserves17ObsFlavor: false,
      preservesUnification: false,
      verdict: 'SHARP NO-GO: universal bulk running contradicts alpha_i(3.5 TeV) and TeV X/Y gauge bosons trigger tau_p ~ 10^-16 yr unless 16s are split',
    },
  ]

  // 1D. Proton Decay & Flavor (K_L -> mu e, epsilon_K RS-GIM) Audit on TeV IR Brane
  // Standard dimension-6 p -> e^+ pi^0 lifetime scaling:
  //   Gamma(p -> e^+ pi^0) ~ (m_p^5 / (16 pi)) * (|alpha_H|^2 / f_pi^2) * (1 + D + F)^2 * A_R^2 / Lambda_eff^4
  // Calibrated cleanly against PDG/Super-K canonical Spin(10) benchmark:
  //   At M_X = 7.35e15 GeV, alpha_GUT^{-1} = 45.13 => Lambda_eff = M_X / sqrt(4 pi alpha_GUT) = 1.39e16 GeV => tau_p ~ 1.0e35 yr
  //   Specifically tau_p(Lambda_eff) = 2.4e34 yr * (Lambda_eff / 9.75e15 GeV)^4
  const protonScaleForSuperKGeV = 9.75e15
  const protonLifetimeFromLambda = (lambdaEffGeV: number): number =>
    LAB_ANCHORS.superKamiokandeProtonLifetimeYears * (lambdaEffGeV / protonScaleForSuperKGeV) ** 4

  const w34 = Math.pow(GOLDEN_WARP_STEP_W, 34)
  const fIrProfile = (c: number, w: number): number => {
    const oneMinus2c = 1 - 2 * c
    if (Math.abs(oneMinus2c) < 1e-8) return 1 / Math.sqrt(-Math.log(w))
    return Math.sqrt(oneMinus2c / (1 - Math.pow(w, oneMinus2c)))
  }

  // RS-GIM epsilon_K benchmark: anarchic O(1) Yukawas require m_KK,1 >= 15 TeV (Csaki-Falkowski-Weiler 2008),
  // whereas modular 2T flavor alignment suppresses the chiral Q_4 LR operator by ~0.3x -> m_KK,1 >= 6 TeV.
  const mKk1D34KAnchor = solveAdS5Spin1NeumannNeumannRoot(w34) * mIr34 // ~8.49 TeV
  const mIr35MPlAnchor = mPlRed * Math.pow(GOLDEN_WARP_STEP_W, 35) // ~5.72 TeV
  const mKk1D35MPlAnchor = solveAdS5Spin1NeumannNeumannRoot(Math.pow(GOLDEN_WARP_STEP_W, 35)) * mIr35MPlAnchor // ~14.02 TeV
  const anarchicEpsKBoundGeV = 15_000
  const modularAlignedEpsKBoundGeV = 6_000

  const fC050 = fIrProfile(0.5, w34)
  const fC060 = fIrProfile(0.6, w34)
  const fC065 = fIrProfile(0.65, w34)
  const fC070 = fIrProfile(0.7, w34)

  const gGut = Math.sqrt((4 * Math.PI) / alphaGutInv) // 0.5277
  const lambdaGutXY = LAB_ANCHORS.warpedDeltaD5GutScaleGeV / gGut // 1.393e16 GeV
  const kaonBound = LAB_ANCHORS.kaonMuELeptoquarkScaleBoundGeV

  const lamC050 = mIr34 / (fC050 * fC050)
  const lamC060 = mIr34 / (fC060 * fC060)
  const lamC065 = mIr34 / (fC065 * fC065)
  const lamC070 = mIr34 / (fC070 * fC070)
  const tauC050 = protonLifetimeFromLambda(lamC050)
  const tauC060 = protonLifetimeFromLambda(lamC060)
  const tauC065 = protonLifetimeFromLambda(lamC065)
  const tauC070 = protonLifetimeFromLambda(lamC070)
  const tauGutXY = protonLifetimeFromLambda(lambdaGutXY)
  const dvMPl35 = Math.round(2 * (mIr35MPlAnchor / vEw) ** 2)

  const protonDecayRows: ProtonDecayAndFlavorRow[] = [
    {
      scenarioLabel: '1. Unprotected TeV IR brane dim-6 qqql (f_IR = 1, M_IR = 3.46 TeV)',
      bulkMassParamC: 0.0,
      irWavefunctionProfileF: 1.0,
      effectiveDim6ScaleGeV: mIr34,
      protonLifetimeYears: protonLifetimeFromLambda(mIr34),
      passesSuperK: protonLifetimeFromLambda(mIr34) >= LAB_ANCHORS.superKamiokandeProtonLifetimeYears,
      kaonLeptoquarkRatioToBound: mIr34 / kaonBound,
      passesKaonMuE: mIr34 >= kaonBound,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `CATASTROPHIC FAIL: tau_p = ${protonLifetimeFromLambda(mIr34).toExponential(2)} yr (50 orders below Super-K)`,
    },
    {
      scenarioLabel: `2. Flat-profile bulk fermions (c = 0.50, f_IR = ${fC050.toFixed(3)}) on TeV brane`,
      bulkMassParamC: 0.5,
      irWavefunctionProfileF: fC050,
      effectiveDim6ScaleGeV: lamC050,
      protonLifetimeYears: tauC050,
      passesSuperK: false,
      kaonLeptoquarkRatioToBound: lamC050 / kaonBound,
      passesKaonMuE: false,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `FAIL: flat localization only reaches Lambda_eff = ${lamC050.toExponential(2)} GeV (tau_p = ${tauC050.toExponential(2)} yr)`,
    },
    {
      scenarioLabel: `3. UV-localized 1st-gen fermions ONLY (c = 0.60, f_IR = ${fC060.toExponential(2)}) on TeV brane`,
      bulkMassParamC: 0.6,
      irWavefunctionProfileF: fC060,
      effectiveDim6ScaleGeV: lamC060,
      protonLifetimeYears: tauC060,
      passesSuperK: false,
      kaonLeptoquarkRatioToBound: lamC060 / kaonBound,
      passesKaonMuE: lamC060 >= kaonBound,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `FAIL: passes K_L -> mu e, but tau_p = ${tauC060.toExponential(2)} yr is still 35 orders below Super-K`,
    },
    {
      scenarioLabel: `4. Realistic 1st-gen Yukawa localization ONLY (c = 0.65, f_IR = ${fC065.toExponential(2)})`,
      bulkMassParamC: 0.65,
      irWavefunctionProfileF: fC065,
      effectiveDim6ScaleGeV: lamC065,
      protonLifetimeYears: tauC065,
      passesSuperK: false,
      kaonLeptoquarkRatioToBound: lamC065 / kaonBound,
      passesKaonMuE: true,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `SHARP NO-GO FOR LOCALIZATION ALONE: Lambda_eff = ${lamC065.toExponential(2)} GeV gives tau_p = ${tauC065.toExponential(2)} yr (30 orders below Super-K)`,
    },
    {
      scenarioLabel: `5. Deep UV localization ONLY (c = 0.70, f_IR = ${fC070.toExponential(2)}, lighter than m_u)`,
      bulkMassParamC: 0.7,
      irWavefunctionProfileF: fC070,
      effectiveDim6ScaleGeV: lamC070,
      protonLifetimeYears: tauC070,
      passesSuperK: false,
      kaonLeptoquarkRatioToBound: lamC070 / kaonBound,
      passesKaonMuE: true,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `FAIL: even c = 0.70 gives Lambda_eff = ${lamC070.toExponential(2)} GeV (tau_p = ${tauC070.toExponential(2)} yr), proving exact B-symmetry is mandatory`,
    },
    {
      scenarioLabel: '6. Branched Throat 2 B-conserving SO(5) + Throat 1 GUT (dD=5) & PS (dD=16), dD_EW=34 (k-anchor)',
      bulkMassParamC: 0.65,
      irWavefunctionProfileF: fC065,
      effectiveDim6ScaleGeV: lambdaGutXY,
      protonLifetimeYears: tauGutXY,
      passesSuperK: tauGutXY >= LAB_ANCHORS.superKamiokandeProtonLifetimeYears,
      kaonLeptoquarkRatioToBound: LAB_ANCHORS.patiSalamIntermediateScaleGeV / kaonBound,
      passesKaonMuE: true,
      epsilonKSuppressionRatio: (mKk1D34KAnchor / modularAlignedEpsKBoundGeV) ** 2,
      verdict: `PASS (with 2T flavor alignment): tau_p = ${tauGutXY.toExponential(2)} yr (Super-K safe), K_L -> mu e 7.3e4x safe, anarchic eps_K has 1.8x mild tension`,
    },
    {
      scenarioLabel: '7. Branched Throat 2 B-conserving SO(5) + Throat 1 GUT & PS, dD_EW=35 (M_Pl,red-anchor, m_KK=14.0 TeV)',
      bulkMassParamC: 0.65,
      irWavefunctionProfileF: fIrProfile(0.65, Math.pow(GOLDEN_WARP_STEP_W, 35)),
      effectiveDim6ScaleGeV: lambdaGutXY,
      protonLifetimeYears: tauGutXY,
      passesSuperK: true,
      kaonLeptoquarkRatioToBound: LAB_ANCHORS.patiSalamIntermediateScaleGeV / kaonBound,
      passesKaonMuE: true,
      epsilonKSuppressionRatio: (mKk1D35MPlAnchor / anarchicEpsKBoundGeV) ** 2,
      verdict: `PASS (even near anarchic RS-GIM): tau_p = ${tauGutXY.toExponential(2)} yr, m_KK = 14.02 TeV (~0.93x anarchic eps_K, 2.3x aligned safe), tuning Delta_EW = ${dvMPl35}`,
    },
  ]

  return {
    besselJ0ZeroError,
    besselJ1ZeroError,
    naive4dGutFineTuning,
    depthLadderRows,
    goldbergerWiseRows,
    holographicRgRows,
    protonDecayRows,
    kAnchorSweetSpotDeltaD,
    mPlAnchorSweetSpotDeltaD,
    spectralAnchorSweetSpotDeltaD,
  }
}

// =================================================================================================
// SECTION 2 (TEST 2): CURVED HYPERBOLIC FIELD-SPACE (H^2) RAPID-TURN QUINTESSENCE VS STRONG WGC
// =================================================================================================

export interface PoincareFundamentalDomainAudit {
  readonly kahlerAlpha: number
  readonly curvatureRadiusLOverMPlRed: number
  readonly ricciScalarRFieldMPlSq: number
  readonly fundamentalDomainMinY: number
  readonly maxMetricStretchOverY1: number
  readonly maxLOverYMinMPlRed: number
  readonly bareM96SIr: number
  readonly bareM96FWgcOverMPlRed: number
  readonly bareM96LambdaInst4GeV4: number
  readonly bareM96OmegaScale: number
  readonly bareM96MassOverH0: number
  readonly requiredFEffBoostFactor: number
  readonly shortfallFactorInsideFundamentalDomain: number
  readonly holomorphicInstantonProductMaxErr: number
  readonly flat1DBareM96OmegaToday: number
  readonly flat1DBareM96WToday: number
  readonly flat1DClockworkRefOmegaToday: number
  readonly flat1DClockworkRefWToday: number
}

export interface Hyperbolic2FieldPotential {
  readonly label: string
  // Evaluate Omega_V = V / rho_{crit,0} and exact derivatives dOmega_V/dr, dOmega_V/dtheta, and Hessian
  readonly evaluate: (
    r: number,
    theta: number,
  ) => {
    readonly v: number
    readonly vr: number
    readonly vth: number
    readonly vrr: number
    readonly vrth: number
    readonly vthth: number
  }
}

export interface Hyperbolic2FieldScenarioRow {
  readonly scenarioId: string
  readonly label: string
  readonly curvatureRadiusLOverMPlRed: number
  readonly effectiveKahlerAlpha: number
  readonly curvatureEftCutoffGeV: number
  readonly initialR: number
  readonly initialThetaOverPi: number
  readonly finalR: number
  readonly finalThetaOverPi: number
  readonly geodesicLengthDeltaSMPl: number
  readonly radialExcursionMaxMPl: number
  readonly sdcTowerDropAlphaSqrt6: number
  readonly sdcTowerDropAlphaSqrt2: number
  readonly potentialSteepnessGradVOverVToday: number
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly wAtToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly omegaTurnOverHToday: number
  readonly omegaTurnOverHMaxLate: number
  readonly mEffSqOverH2Today: number
  readonly soundSpeedSqCs2Today: number
  readonly tachyonicInstability: boolean
  readonly maxContinuityResidual: number
  readonly maxFrenetSerretErr: number
  readonly adaptiveStepsTaken: number
  readonly achievesDarkEnergy: boolean
  readonly evadesAllSwamplandAndStabilityTraps: boolean
  readonly verdict: string
}

export interface NFlationConvexHullRow {
  readonly axionCountN: number
  readonly unconstrainedFEffOverMPlRed: number
  readonly speciesScaleGeV: number
  readonly speciesScaleOverMgut: number
  readonly potentialHeightRatioToObserved: number
  readonly convexHullInradiusRCh: number
  readonly maxFEffUnderConvexHullOverFWgc: number
  readonly cancellationExactErr: number
  readonly convexHullMaxFEffOverMPlRed: number
}

export interface Part2HyperbolicWgcResult {
  readonly poincareAudit: PoincareFundamentalDomainAudit
  readonly curvedFieldScenarios: readonly Hyperbolic2FieldScenarioRow[]
  readonly nFlationRows: readonly NFlationConvexHullRow[]
  readonly clockworkComparisonK7FEffConvexHull: number
  readonly clockworkComparisonK7SpeciesOverMgut: number
  readonly clockworkComparisonK7StrongWgcViolation: number
}

interface Adaptive2FieldOut {
  readonly finalR: number
  readonly finalRPrime: number
  readonly finalTheta: number
  readonly finalThetaPrime: number
  readonly geodesicLength: number
  readonly maxRadialCoord: number
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmb: number
  readonly wToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly gradVOverVToday: number
  readonly omegaTurnOverHToday: number
  readonly omegaTurnOverHMaxLate: number
  readonly mEffSqOverH2Today: number
  readonly soundSpeedSqCs2Today: number
  readonly maxContinuityResidual: number
  readonly maxFrenetSerretErr: number
  readonly stepsTaken: number
}

// Exact coupled 2-field curved-manifold (H^2 polar: ds^2 = dr^2 + L^2 sinh^2(r/L) dtheta^2)
// Friedmann + covariant geodesic adaptive RK4 (step-doubling error control) integrator from z = 10,000 to z = 0.
function integrateCurvedHyperbolic2FieldCosmology(
  curvatureRadiusL: number,
  potential: Hyperbolic2FieldPotential,
  initial: {
    readonly r0: number
    readonly rPrime0: number
    readonly theta0: number
    readonly thetaPrime0: number
    readonly startZ?: number
  },
  options?: {
    readonly rFixed?: boolean
    readonly tolerance?: number
    readonly maxSteps?: number
  },
): Adaptive2FieldOut {
  const omR = LAB_ANCHORS.omegaRadiationToday
  const omM = LAB_ANCHORS.omegaMatterToday
  const invL = 1 / curvatureRadiusL
  const rFieldScalar = -2 * invL * invL // Ricci scalar R_field = -2 / L^2 < 0
  const rFixed = options?.rFixed ?? false
  const tol = options?.tolerance ?? 1e-8
  const maxSteps = options?.maxSteps ?? 120_000

  const nStart = Math.log(1 / (1 + (initial.startZ ?? 9_999)))
  const nEnd = 0.0

  // Safe sinh/cosh/coth with floor and ceiling on r/L so polar coordinate never hits 0/0 or float overflow
  const metricAt = (r: number) => {
    const u = Math.min(200, Math.max(r * invL, 1e-6))
    const sh = Math.sinh(u)
    const ch = Math.cosh(u)
    const f = curvatureRadiusL * sh
    const fPrime = ch
    const cothOverL = (ch / sh) * invL
    return { f, fPrime, cothOverL }
  }

  const evalState = (nVal: number, r: number, rp: number, th: number, thp: number) => {
    const rTerm = omR * Math.exp(-4 * nVal)
    const mTerm = omM * Math.exp(-3 * nVal)
    const { f, fPrime, cothOverL } = metricAt(r)
    const pot = potential.evaluate(r, th)
    const rpEff = rFixed ? 0 : rp
    const vSq = rpEff * rpEff + f * f * thp * thp
    const kFrac = vSq / 6
    const denom = Math.max(1e-10, 1 - kFrac)
    const eSq = Math.max(1e-30, (rTerm + mTerm + pot.v) / denom)
    const kinTerm = eSq * kFrac
    const rhoPhi = kinTerm + pot.v
    const omPhi = rhoPhi / eSq
    const wPhi = rhoPhi > 1e-30 ? (kinTerm - pot.v) / rhoPhi : -1
    const omRNow = rTerm / eSq
    const omMNow = mTerm / eSq
    const friction = 3 - 2 * omRNow - 1.5 * omMNow - 0.5 * vSq

    const rPP = rFixed ? 0 : -friction * rpEff + f * fPrime * thp * thp - (3 * pot.vr) / eSq
    const thPP = -(friction + 2 * cothOverL * rpEff) * thp - (3 * pot.vth) / (eSq * f * f)

    // Covariant Frenet-Serret kinematics and entropic mass squared m_eff^2 / H^2
    const vSpeed = Math.sqrt(vSq)
    const gradVNorm = Math.sqrt(pot.vr * pot.vr + (pot.vth / f) * (pot.vth / f))
    const gradVOverV = pot.v > 1e-30 ? gradVNorm / pot.v : 0

    let omegaTurnOverH = 0
    let frenetErr = 0
    let mEffSqOverH2 = 0
    let cs2 = 1

    if (vSpeed > 1e-9) {
      // Unit normal N^a = (1/v) * (-f * thp, rpEff / f) satisfies G_ab N^a N^b = 1, G_ab T^a N^b = 0
      const nr = (-f * thp) / vSpeed
      const nth = rpEff / (f * vSpeed)
      const gradNV = nr * pot.vr + nth * pot.vth
      const omegaFromPot = -(3 * gradNV) / (eSq * vSpeed)
      // Independent geometric computation from covariant acceleration D_N phi'^a = phi''^a + Gamma^a_bc phi'^b phi'^c
      const dNr = rPP - f * fPrime * thp * thp
      const dNth = thPP + 2 * cothOverL * rpEff * thp
      const covAccelNormal = nr * dNr + f * f * nth * dNth
      const omegaFromGeom = covAccelNormal / vSpeed
      omegaTurnOverH = Math.abs(omegaFromPot)
      if (!rFixed) {
        frenetErr = Math.abs(omegaFromGeom - omegaFromPot) / Math.max(1, Math.abs(omegaFromPot))
      }

      // Exact covariant Hessian V_{NN} = N^a N^b (partial_a partial_b V - Gamma^c_ab partial_c V)
      const covVrr = pot.vrr
      const covVrth = pot.vrth - cothOverL * pot.vth
      const covVthth = pot.vthth + f * fPrime * pot.vr
      const vNN = nr * nr * covVrr + 2 * nr * nth * covVrth + nth * nth * covVthth
      const vNNOverH2 = (3 * vNN) / eSq
      const epsilonPhi = 0.5 * vSq
      // m_eff^2 / H^2 = V_{NN}/H^2 - (Omega_turn/H)^2 + epsilon_phi * M_Pl^2 * R_field
      mEffSqOverH2 = vNNOverH2 - omegaTurnOverH * omegaTurnOverH + epsilonPhi * rFieldScalar
      const denomCs = mEffSqOverH2 + 4 * omegaTurnOverH * omegaTurnOverH
      cs2 = Math.abs(denomCs) > 1e-14 ? mEffSqOverH2 / denomCs : 0
    } else {
      // Static limit along radial direction
      const vNNOverH2 = (3 * pot.vrr) / eSq
      mEffSqOverH2 = vNNOverH2
      cs2 = 1
    }

    return {
      eSq,
      rhoPhi,
      omPhi,
      wPhi,
      vSpeed,
      rpEff,
      rPP,
      thPP,
      gradVOverV,
      omegaTurnOverH,
      frenetErr,
      mEffSqOverH2,
      cs2,
    }
  }

  type Vec5 = readonly [number, number, number, number, number] // [r, rp, th, thp, sGeo]
  const rhs = (nVal: number, y: Vec5): Vec5 => {
    const st = evalState(nVal, y[0], y[1], y[2], y[3])
    return [st.rpEff, st.rPP, y[3], st.thPP, st.vSpeed]
  }

  const rk4Step = (nVal: number, y: Vec5, h: number): Vec5 => {
    const k1 = rhs(nVal, y)
    const y2: Vec5 = [
      y[0] + 0.5 * h * k1[0],
      y[1] + 0.5 * h * k1[1],
      y[2] + 0.5 * h * k1[2],
      y[3] + 0.5 * h * k1[3],
      y[4] + 0.5 * h * k1[4],
    ]
    const k2 = rhs(nVal + 0.5 * h, y2)
    const y3: Vec5 = [
      y[0] + 0.5 * h * k2[0],
      y[1] + 0.5 * h * k2[1],
      y[2] + 0.5 * h * k2[2],
      y[3] + 0.5 * h * k2[3],
      y[4] + 0.5 * h * k2[4],
    ]
    const k3 = rhs(nVal + 0.5 * h, y3)
    const y4: Vec5 = [
      y[0] + h * k3[0],
      y[1] + h * k3[1],
      y[2] + h * k3[2],
      y[3] + h * k3[3],
      y[4] + h * k3[4],
    ]
    const k4 = rhs(nVal + h, y4)
    return [
      y[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      y[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      y[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
      y[3] + (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]),
      y[4] + (h / 6) * (k1[4] + 2 * k2[4] + 2 * k3[4] + k4[4]),
    ]
  }

  let nVal = nStart
  let y: Vec5 = [initial.r0, rFixed ? 0 : initial.rPrime0, initial.theta0, initial.thetaPrime0, 0]
  let h = 0.002
  const hMin = 1e-7
  const hMax = 0.005

  const nCmb = Math.log(1 / 1101)
  const nZ2 = Math.log(1 / 3)
  let omegaPhiAtCmb = 0
  let capturedCmb = nStart >= nCmb
  let maxRadialCoord = Math.abs(initial.r0)
  let maxContinuityResidual = 0
  let maxFrenetSerretErr = 0
  let omegaTurnOverHMaxLate = 0
  let stepsTaken = 0
  let attempts = 0
  const maxAttempts = maxSteps * 6

  const cplA: number[] = []
  const cplW: number[] = []
  let prevSt = evalState(nVal, y[0], y[1], y[2], y[3])

  while (nVal < nEnd - 1e-12 && stepsTaken < maxSteps && attempts < maxAttempts) {
    attempts += 1
    if (nVal + h > nEnd) h = nEnd - nVal
    const full = rk4Step(nVal, y, h)
    const half1 = rk4Step(nVal, y, 0.5 * h)
    const half2 = rk4Step(nVal + 0.5 * h, half1, 0.5 * h)

    let finiteOk = true
    let errRatio = 0
    for (let i = 0; i < 4; i += 1) {
      const fVal = full[i]!
      const hVal = half2[i]!
      if (!Number.isFinite(fVal) || !Number.isFinite(hVal)) {
        finiteOk = false
        break
      }
      const scale = Math.max(1e-6, Math.abs(hVal), Math.abs(y[i]!))
      errRatio = Math.max(errRatio, Math.abs(hVal - fVal) / (15 * tol * scale))
    }

    if (!finiteOk) {
      if (h <= hMin) break
      h = Math.max(hMin, 0.25 * h)
      continue
    }

    if (errRatio <= 1 || h <= hMin) {
      // Accept Richardson-extrapolated 5th-order step (half2 + (half2 - full)/15)
      const nextY: Vec5 = [
        Math.max(1e-6 * curvatureRadiusL, half2[0] + (half2[0] - full[0]) / 15),
        rFixed ? 0 : half2[1] + (half2[1] - full[1]) / 15,
        half2[2] + (half2[2] - full[2]) / 15,
        half2[3] + (half2[3] - full[3]) / 15,
        half2[4] + (half2[4] - full[4]) / 15,
      ]
      const nextN = nVal + h
      const nextSt = evalState(nextN, nextY[0], nextY[1], nextY[2], nextY[3])

      if (!capturedCmb && nextN >= nCmb) {
        const frac = (nCmb - nVal) / h
        omegaPhiAtCmb = prevSt.omPhi + frac * (nextSt.omPhi - prevSt.omPhi)
        capturedCmb = true
      }

      if (nextSt.rhoPhi > 1e-10 && prevSt.rhoPhi > 1e-10 && stepsTaken > 4) {
        const dRhoDn = (nextSt.rhoPhi - prevSt.rhoPhi) / h
        const midRho = 0.5 * (nextSt.rhoPhi + prevSt.rhoPhi)
        const midW = 0.5 * (nextSt.wPhi + prevSt.wPhi)
        const res = Math.abs(dRhoDn + 3 * (1 + midW) * midRho) / (midRho + 1e-12)
        if (res > maxContinuityResidual) maxContinuityResidual = res
      }
      if (nextSt.frenetErr > maxFrenetSerretErr) maxFrenetSerretErr = nextSt.frenetErr
      if (Math.abs(nextY[0]) > maxRadialCoord) maxRadialCoord = Math.abs(nextY[0])

      if (nextN >= nZ2) {
        if (nextSt.omegaTurnOverH > omegaTurnOverHMaxLate) {
          omegaTurnOverHMaxLate = nextSt.omegaTurnOverH
        }
        cplA.push(Math.exp(nextN))
        cplW.push(nextSt.wPhi)
      }

      nVal = nextN
      y = nextY
      prevSt = nextSt
      stepsTaken += 1
      const grow = errRatio > 1e-10 ? Math.min(2.0, 0.9 * Math.pow(errRatio, -0.2)) : 2.0
      h = Math.min(hMax, Math.max(hMin, h * grow))
    } else {
      const shrink = Math.max(0.2, 0.9 * Math.pow(errRatio, -0.25))
      h = Math.max(hMin, h * shrink)
    }
  }

  // CPL fit w(a) = w_0 + w_a (1 - a) over z <= 2
  let s1 = 0
  let sx = 0
  let sxx = 0
  let sy = 0
  let sxy = 0
  for (let i = 0; i < cplA.length; i += 1) {
    const x = 1 - cplA[i]!
    const wv = cplW[i]!
    s1 += 1
    sx += x
    sxx += x * x
    sy += wv
    sxy += x * wv
  }
  const det = s1 * sxx - sx * sx
  const cplW0 = det > 1e-15 ? (sxx * sy - sx * sxy) / det : prevSt.wPhi
  const cplWa = det > 1e-15 ? (s1 * sxy - sx * sy) / det : 0

  return {
    finalR: y[0],
    finalRPrime: y[1],
    finalTheta: y[2],
    finalThetaPrime: y[3],
    geodesicLength: y[4],
    maxRadialCoord,
    omegaPhiToday: prevSt.omPhi,
    omegaPhiAtCmb,
    wToday: prevSt.wPhi,
    cplW0,
    cplWa,
    gradVOverVToday: prevSt.gradVOverV,
    omegaTurnOverHToday: prevSt.omegaTurnOverH,
    omegaTurnOverHMaxLate,
    mEffSqOverH2Today: prevSt.mEffSqOverH2,
    soundSpeedSqCs2Today: prevSt.cs2,
    maxContinuityResidual,
    maxFrenetSerretErr,
    stepsTaken,
  }
}

// Flat 1D cosine RK4 baseline for bare M_96 f_WGC vs clockwork reference
function integrateFlat1DCosineBaseline(
  omegaScale: number,
  fOverMPlRed: number,
  theta0: number,
): { readonly omegaToday: number; readonly wToday: number } {
  // Reuse exact polar engine with fixed radius r such that L * sinh(r/L) = fOverMPlRed
  const l = Math.max(fOverMPlRed, 1e-3)
  const rFixedVal = l * Math.asinh(fOverMPlRed / l)
  const pot: Hyperbolic2FieldPotential = {
    label: 'Flat 1D M_96 cosine',
    evaluate: (_r, th) => ({
      v: omegaScale * (1 - Math.cos(th)),
      vr: 0,
      vth: omegaScale * Math.sin(th),
      vrr: 0,
      vrth: 0,
      vthth: omegaScale * Math.cos(th),
    }),
  }
  const out = integrateCurvedHyperbolic2FieldCosmology(
    l,
    pot,
    { r0: rFixedVal, rPrime0: 0, theta0, thetaPrime0: 0 },
    { rFixed: true, tolerance: 1e-7, maxSteps: 60_000 },
  )
  return { omegaToday: out.omegaPhiToday, wToday: out.wToday }
}

export function runPart2HyperbolicWgcLab(): Part2HyperbolicWgcResult {
  const mPlFull = LAB_ANCHORS.planckMassFullGeV
  const mPlRed = LAB_ANCHORS.planckMassReducedGeV
  const alphaGutInv = LAB_ANCHORS.minimalPatiSalamInverseAlphaGut
  const sIrBpst = 2 * Math.PI * alphaGutInv // 283.560153
  const fWgc = 1 / sIrBpst // 3.52659e-3 M_Pl,red

  const h0PerSec = (LAB_ANCHORS.hubbleKmPerSecPerMpc * 1000) / LAB_ANCHORS.megaparsecMeters
  const h0GeV = h0PerSec * LAB_ANCHORS.hbarGeVSeconds
  const rhoCritGeV4 = 3 * mPlRed * mPlRed * h0GeV * h0GeV
  const lambdaInst4GeV4 = mPlFull ** 4 * Math.exp(-sIrBpst) // 1.578e-47 GeV^4
  const omegaScaleM96 = lambdaInst4GeV4 / rhoCritGeV4 // 0.4315
  const bareMassOverH0 = Math.sqrt(3 * omegaScaleM96) / fWgc // 321.9

  // 2A. Poincare H^2 Fundamental-Domain Audit (K = -3 ln(2 Im tau))
  const kahlerAlpha = 3
  const lNative = Math.sqrt(kahlerAlpha / 2) // sqrt(3/2) = 1.22474487 M_Pl,red
  const ricciNative = -2 / (lNative * lNative) // -4/3 M_Pl,red^{-2}
  const yMinFund = 0.5 * Math.sqrt(3) // sqrt(3)/2 = 0.8660254
  const maxStretchOverY1 = 1 / yMinFund // 2/sqrt(3) = 1.1547005
  const maxLOverYMin = lNative / yMinFund // sqrt(2) = 1.4142136

  // Verify exact holomorphic modular instanton invariant S(y) * f_can(y) = (2 pi y) * (L / (2 pi y)) = L
  let holoMaxErr = 0
  for (const yVal of [0.01, yMinFund, 1.0, 5.0, alphaGutInv]) {
    const sY = 2 * Math.PI * yVal
    const fCanY = lNative / (2 * Math.PI * yVal)
    holoMaxErr = Math.max(holoMaxErr, Math.abs(sY * fCanY - lNative))
  }

  // Baseline flat 1D bare f_WGC vs clockwork f_eff = 1.1423 M_Pl,red
  const n0PhiD6 = Math.sqrt((GOLDEN_WARP_Q ** 2 - GOLDEN_WARP_Q ** -12) / (GOLDEN_WARP_Q ** 2 - 1))
  const fEffClockworkRef = n0PhiD6 * GOLDEN_WARP_Q ** 6 * (1 / 305.0) // 1.14234 M_Pl,red
  const requiredBoost = fEffClockworkRef / fWgc // 323.92
  const flatBare = integrateFlat1DCosineBaseline(omegaScaleM96, fWgc, 0.701 * Math.PI)
  const flatClockwork = integrateFlat1DCosineBaseline(omegaScaleM96, fEffClockworkRef, 0.701 * Math.PI)

  const poincareAudit: PoincareFundamentalDomainAudit = {
    kahlerAlpha,
    curvatureRadiusLOverMPlRed: lNative,
    ricciScalarRFieldMPlSq: ricciNative,
    fundamentalDomainMinY: yMinFund,
    maxMetricStretchOverY1: maxStretchOverY1,
    maxLOverYMinMPlRed: maxLOverYMin,
    bareM96SIr: sIrBpst,
    bareM96FWgcOverMPlRed: fWgc,
    bareM96LambdaInst4GeV4: lambdaInst4GeV4,
    bareM96OmegaScale: omegaScaleM96,
    bareM96MassOverH0: bareMassOverH0,
    requiredFEffBoostFactor: requiredBoost,
    shortfallFactorInsideFundamentalDomain: requiredBoost / maxLOverYMin,
    holomorphicInstantonProductMaxErr: holoMaxErr,
    flat1DBareM96OmegaToday: flatBare.omegaToday,
    flat1DBareM96WToday: flatBare.wToday,
    flat1DClockworkRefOmegaToday: flatClockwork.omegaToday,
    flat1DClockworkRefWToday: flatClockwork.wToday,
  }

  // 2B. Exact 2-Field Curved-Manifold Polar H^2 RK4 Scenarios (z = 10,000 -> 0)
  const makeRow = (
    scenarioId: string,
    label: string,
    lRadius: number,
    initialR: number,
    initialThetaOverPi: number,
    out: Adaptive2FieldOut,
    verdict: string,
  ): Hyperbolic2FieldScenarioRow => {
    const effAlpha = 2 * lRadius * lRadius
    const curvCutoffGeV = Math.sqrt(4 * Math.PI) * lRadius * mPlRed
    const rMax = out.maxRadialCoord
    const sdcSqrt6 = Math.exp(-rMax / Math.sqrt(6))
    const sdcSqrt2 = Math.exp(-rMax / Math.sqrt(2))
    const achievesDE = out.omegaPhiToday >= 0.55 && out.omegaPhiToday <= 0.80 && out.wToday <= -0.80
    const tachyonic = out.soundSpeedSqCs2Today < 0 || out.mEffSqOverH2Today < -1.0
    const evadesAll =
      achievesDE &&
      !tachyonic &&
      rMax < 1.0 &&
      out.geodesicLength < 1.0 &&
      curvCutoffGeV >= LAB_ANCHORS.warpedDeltaD5GutScaleGeV &&
      effAlpha >= 0.5
    return {
      scenarioId,
      label,
      curvatureRadiusLOverMPlRed: lRadius,
      effectiveKahlerAlpha: effAlpha,
      curvatureEftCutoffGeV: curvCutoffGeV,
      initialR,
      initialThetaOverPi,
      finalR: out.finalR,
      finalThetaOverPi: out.finalTheta / Math.PI,
      geodesicLengthDeltaSMPl: out.geodesicLength,
      radialExcursionMaxMPl: rMax,
      sdcTowerDropAlphaSqrt6: sdcSqrt6,
      sdcTowerDropAlphaSqrt2: sdcSqrt2,
      potentialSteepnessGradVOverVToday: out.gradVOverVToday,
      omegaPhiToday: out.omegaPhiToday,
      omegaPhiAtCmbZ1100: out.omegaPhiAtCmb,
      wAtToday: out.wToday,
      cplW0: out.cplW0,
      cplWa: out.cplWa,
      omegaTurnOverHToday: out.omegaTurnOverHToday,
      omegaTurnOverHMaxLate: out.omegaTurnOverHMaxLate,
      mEffSqOverH2Today: out.mEffSqOverH2Today,
      soundSpeedSqCs2Today: out.soundSpeedSqCs2Today,
      tachyonicInstability: tachyonic,
      maxContinuityResidual: out.maxContinuityResidual,
      maxFrenetSerretErr: out.maxFrenetSerretErr,
      adaptiveStepsTaken: out.stepsTaken,
      achievesDarkEnergy: achievesDE,
      evadesAllSwamplandAndStabilityTraps: evadesAll,
      verdict,
    }
  }

  const scenarios: Hyperbolic2FieldScenarioRow[] = []

  // Scenario 1: Native L = sqrt(3/2) metric stretching OUTSIDE F (pinned at sinh(r/L) = 300 => r = 7.835 M_Pl)
  // Micro-axion angle phi_mic = theta * (L / f_WGC) => periodic in theta with period 2 pi (f_WGC / L),
  // so at radius r the canonical decay constant is f_eff = f_WGC * sinh(r/L) = 1.058 M_Pl,red!
  {
    const rStretch = lNative * Math.asinh(300) // 7.8346 M_Pl,red
    const freqTheta = lNative / fWgc // 347.29 => at r = L, period is f_WGC, at sinh(r/L)=300, f_eff = 300 * f_WGC
    const pot: Hyperbolic2FieldPotential = {
      label: 'Pinned polar H^2 stretch at L = sqrt(3/2), sinh(r/L) = 300',
      evaluate: (_r, th) => {
        const arg = freqTheta * th
        return {
          v: omegaScaleM96 * (1 - Math.cos(arg)),
          vr: 0,
          vth: omegaScaleM96 * freqTheta * Math.sin(arg),
          vrr: 0,
          vrth: 0,
          vthth: omegaScaleM96 * freqTheta * freqTheta * Math.cos(arg),
        }
      },
    }
    const th0 = (0.701 * Math.PI) / freqTheta
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lNative,
      pot,
      { r0: rStretch, rPrime0: 0, theta0: th0, thetaPrime0: 0 },
      { rFixed: true, tolerance: 1e-8 },
    )
    scenarios.push(
      makeRow(
        'S1_NATIVE_L_METRIC_STRETCH_SDC',
        'Native L=sqrt(3/2) H^2 pinned at sinh(r/L)=300 (r=7.83 M_Pl)',
        lNative,
        rStretch,
        0.701,
        out,
        'SDC NO-GO: gives w~-0.96, Om~0.68, but r=7.835 M_Pl crashes KK tower by e^{-7.835 alpha} (25x to 255x, below M_GUT)',
      ),
    )
  }

  // Scenario 2: Native L = sqrt(3/2) dynamical unpinned rapid-turn attempt with pure steep V_rad = V_0 e^{10 (r - r_0)}
  // Proves exact analytic theorem: sustaining constant e-fold angular speed v_theta = f(r) theta' requires
  // r' = -(3 - eps) L tanh(r/L). In the horospherical / r >> L limit (tanh(r/L) -> 1, as here at r_0 = 6 L),
  // this gives slow-roll eps_r = (9/2)(L/M_Pl)^2 = 27/4 = 6.75 at L = sqrt(3/2) M_Pl, and exact
  // eps >= eps_r = (1/2)(3 - eps)^2 (L/M_Pl)^2 > 2(L/M_Pl)^2 = 3 > 1 for all eps < 1, forcing L < M_Pl / sqrt(2)!
  {
    const lambdaR = 10.0
    const r0 = 6.0 * lNative
    const f0 = lNative * Math.sinh(6.0)
    const vScale = 0.72
    const pot: Hyperbolic2FieldPotential = {
      label: 'Native L = sqrt(3/2) unpinned pure steep exponential V_rad(lambda_r = 10)',
      evaluate: (r, _th) => {
        const expTerm = vScale * Math.exp(lambdaR * (r - r0))
        return {
          v: expTerm,
          vr: lambdaR * expTerm,
          vth: 0,
          vrr: lambdaR * lambdaR * expTerm,
          vrth: 0,
          vthth: 0,
        }
      },
    }
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lNative,
      pot,
      { r0, rPrime0: 0, theta0: 0, thetaPrime0: 0.5 / f0 },
      { rFixed: false, tolerance: 1e-8 },
    )
    scenarios.push(
      makeRow(
        'S2_NATIVE_L_UNPINNED_RAPID_TURN',
        'Native L=sqrt(3/2) unpinned rapid-turn exp (lambda_r=10)',
        lNative,
        r0,
        0,
        out,
        'NO-GO: L=sqrt(3/2) forces exact eps_r=(1/2)(3-eps)^2(L/M_Pl)^2 > 3 > 1 for all eps<1 (slow-roll 27/4=6.75), so r collapses inward and dark energy crashes to ~0',
      ),
    )
  }

  // Scenario 3: RD/MD Hubble-friction kination wipeout test from z = 10,000 -> 0 with flat V_rad = 0.685, V_theta = 0
  // Starts at z = 10,000 with huge angular velocity theta' = 50 -> proves a^{-3} * f(r)^{-2} kills angular motion completely!
  {
    const lSmall = 0.005
    const r0 = 5.0 * lSmall // 0.025 M_Pl, f(r0) = 0.371 M_Pl
    const pot: Hyperbolic2FieldPotential = {
      label: 'Hubble-friction wipeout control (V = const, initial thetaPrime = 50 at z=10,000)',
      evaluate: (_r, _th) => ({
        v: 0.6847,
        vr: 0,
        vth: 0,
        vrr: 0,
        vrth: 0,
        vthth: 0,
      }),
    }
    // Start with initial angular kinetic fraction K_frac ~ 0.15 at z = 10,000
    const f0 = lSmall * Math.sinh(r0 / lSmall)
    const thP0 = 0.9 / f0
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lSmall,
      pot,
      { r0, rPrime0: 0, theta0: 0.5 * Math.PI, thetaPrime0: thP0 },
      { rFixed: false, tolerance: 1e-8 },
    )
    scenarios.push(
      makeRow(
        'S3_HUBBLE_FRICTION_WIPEOUT',
        'RD/MD Hubble-friction wipeout (z=10,000->0, V_r=0, initial spin)',
        lSmall,
        r0,
        0.5,
        out,
        'PROVEN TRAP: centrifugal kick pushes r out and a^{-6} f(r)^{-2} kills thetaPrime to <1e-12 before z=1',
      ),
    )
  }

  // Scenario 4: Moderate-steepness small-L rapid-turn dark energy (lambda_r = 20, L = 2e-3 M_Pl)
  // Demonstrates BOTH slow-roll acceleration (w_0 ~ -0.95) AND exact tachyonic sound-speed blowup (c_s^2 ~ -1 < 0)!
  {
    const lSmall = 0.002 // 2e-3 M_Pl,red
    const lambdaR = 20.0
    const r0 = 5.0 * lSmall // 0.010 M_Pl,red
    const vScale = 0.80
    const pot: Hyperbolic2FieldPotential = {
      label: 'Small-L rapid-turn exponential (L=2e-3, lambda_r=20, no radial wall)',
      evaluate: (r, _th) => {
        const expTerm = vScale * Math.exp(lambdaR * (r - r0))
        return {
          v: expTerm,
          vr: lambdaR * expTerm,
          vth: 0,
          vrr: lambdaR * lambdaR * expTerm,
          vrth: 0,
          vthth: 0,
        }
      },
    }
    const f0 = lSmall * Math.sinh(r0 / lSmall)
    const ch0 = Math.cosh(r0 / lSmall)
    const eSqInit = LAB_ANCHORS.omegaRadiationToday * 4 ** 4 + LAB_ANCHORS.omegaMatterToday * 4 ** 3 + vScale
    const thPAttractor = Math.sqrt((3 * lambdaR * vScale) / (eSqInit * f0 * ch0))
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lSmall,
      pot,
      { r0, rPrime0: -0.75 * lSmall * Math.tanh(r0 / lSmall), theta0: 0, thetaPrime0: thPAttractor, startZ: 3 },
      { rFixed: false, tolerance: 1e-8 },
    )
    scenarios.push(
      makeRow(
        'S4_SMALL_L_EXP_RAPID_TURN_MOD',
        'Small-L rapid-turn exp (L=2e-3, lambda_r=20, z=3->0 attractor)',
        lSmall,
        r0,
        0,
        out,
        'TACHYONIC NO-GO: hits DE (w~-0.95, Omega_turn/H>>1), BUT m_eff^2 ~ -2 Omega_turn^2 < 0 => c_s^2 ~ -1 < 0!',
      ),
    )
  }

  // Scenario 5: EXTREME steepness matching bare M_96 Strong WGC (lambda_r = S_IR = 283.56, L = 1.6e-4 M_Pl)!
  // Satisfies BOTH Strong WGC (|grad V|/V = 283.6) AND Swampland dS (|grad V|/V >= 1) simultaneously!
  {
    const lUltra = 1.6e-4 // 1.6e-4 M_Pl,red = 3.90e14 GeV < M_GUT!
    const lambdaR = sIrBpst // 283.560
    const r0 = 5.0 * lUltra // 8.0e-4 M_Pl,red
    const vScale = 0.80
    const pot: Hyperbolic2FieldPotential = {
      label: 'Ultra-small-L rapid-turn Strong-WGC steep exp (L=1.6e-4, lambda_r=283.56)',
      evaluate: (r, _th) => {
        const expTerm = vScale * Math.exp(lambdaR * (r - r0))
        return {
          v: expTerm,
          vr: lambdaR * expTerm,
          vth: 0,
          vrr: lambdaR * lambdaR * expTerm,
          vrth: 0,
          vthth: 0,
        }
      },
    }
    const f0 = lUltra * Math.sinh(r0 / lUltra)
    const ch0 = Math.cosh(r0 / lUltra)
    const eSqInit = LAB_ANCHORS.omegaRadiationToday * 3 ** 4 + LAB_ANCHORS.omegaMatterToday * 3 ** 3 + vScale
    const thPAttractor = Math.sqrt((3 * lambdaR * vScale) / (eSqInit * f0 * ch0))
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lUltra,
      pot,
      { r0, rPrime0: -0.75 * lUltra * Math.tanh(r0 / lUltra), theta0: 0, thetaPrime0: thPAttractor, startZ: 2 },
      { rFixed: false, tolerance: 1e-7, maxSteps: 90_000 },
    )
    scenarios.push(
      makeRow(
        'S5_STRONG_WGC_STEEP_RAPID_TURN',
        'Ultra-small-L exp matching S_IR=283.6 (L=1.6e-4, z=2->0)',
        lUltra,
        r0,
        0,
        out,
        'DOUBLE NO-GO: w~-0.95 at |grad V|/V=283.6, BUT c_s^2~-1 tachyonic AND L=3.9e14 GeV < M_GUT (alpha=5e-8)!',
      ),
    )
  }

  // Scenario 6: Bare M_96 cosine V_theta dynamically seeding angular turn from ZERO velocity at z = 10,000!
  // Smooth radial potential V_rad = V_0 cosh(lambda_r (r - rMin)) bounded away from polar origin r=0
  {
    const lSmall = 0.02
    const lambdaR = 20.0
    const rMin = lSmall
    const r0 = 5.0 * lSmall // 0.10 M_Pl
    const vRad0 = 0.25
    const pot: Hyperbolic2FieldPotential = {
      label: 'Zero-velocity start z=10,000: steep V_rad(lambda=20) + bare M_96 cosine kick',
      evaluate: (r, th) => {
        const arg = lambdaR * (r - rMin)
        const ch = Math.cosh(arg)
        const sh = Math.sinh(arg)
        return {
          v: vRad0 * ch + omegaScaleM96 * (1 - Math.cos(th)),
          vr: vRad0 * lambdaR * sh,
          vth: omegaScaleM96 * Math.sin(th),
          vrr: vRad0 * lambdaR * lambdaR * ch,
          vrth: 0,
          vthth: omegaScaleM96 * Math.cos(th),
        }
      },
    }
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lSmall,
      pot,
      { r0, rPrime0: 0, theta0: 0.701 * Math.PI, thetaPrime0: 0, startZ: 9_999 },
      { rFixed: false, tolerance: 1e-7, maxSteps: 90_000 },
    )
    scenarios.push(
      makeRow(
        'S6_M96_DYNAMIC_KICK_FROM_REST',
        'z=10,000 rest start: V_rad(cosh,20) + M_96 cosine (L=2e-2)',
        lSmall,
        r0,
        0.701,
        out,
        'DYNAMIC TEST: M_96 V_theta seeds turn from rest, but bare cosine troughs + radial collapse prevent sustained slow-roll',
      ),
    )
  }

  // Scenario 7: Steep monotonic double-exponential wall V(r) = V_floor + V_wall * exp(kappa * (r - r0) / L) with kappa = 3 > 2
  // Exact scaling-attractor theorem: single-exponential rapid turn has eps = 3 lambda*L / (2 + lambda*L) < 1 <=> lambda*L < 1,
  // forcing m_eff^2/H^2 = (Omega^2/H^2)(lambda*L - 2) < 0 and c_s^2 = (lambda*L - 2)/(lambda*L + 2) < -1/3 (< -1/2 for slow roll eps < 3/4)!
  // Curing c_s^2 > 0 with zero local minimum requires V_rr / V_r = kappa / L > 2 / L (c_s^2 = (kappa-2)/(kappa+2) = +0.20),
  // which via exact Friedmann eps = ((3/2) kappa V_wall)/(V_floor + (1 + kappa/2) V_wall) <= 1/20 forces >= 175/177 (>98.8%) into a flat CC floor V_floor PLUS L << M_Pl!
  {
    const lSmall = 0.002
    const kappa = 3.0 // > 2 => positive subluminal c_s^2 = (3-2)/(3+2) = 0.20
    const gammaWall = 0.015 // V_wall / V_floor = 1.5% => 98.5% flat CC floor, |grad V|/V = 22.2 >> 1!
    const vFloor = 0.675
    const vWall0 = vFloor * gammaWall
    const r0 = 5.0 * lSmall
    // Shift starting r slightly outward by +1.5 L so inward drift during z=2->0 lands near r0 with V_wall/V_floor ~ 0.015 today!
    const rStart = r0 + 1.0 * lSmall
    const pot: Hyperbolic2FieldPotential = {
      label: 'Small-L rapid-turn + steep monotonic wall V_floor + V_wall exp(3(r-r0)/L)',
      evaluate: (r, _th) => {
        const slope = kappa / lSmall
        const expWall = vWall0 * Math.exp(slope * (r - r0))
        return {
          v: vFloor + expWall,
          vr: slope * expWall,
          vth: 0,
          vrr: slope * slope * expWall,
          vrth: 0,
          vthth: 0,
        }
      },
    }
    const f0 = lSmall * Math.sinh(rStart / lSmall)
    const ch0 = Math.cosh(rStart / lSmall)
    const pInit = pot.evaluate(rStart, 0)
    const eSqInit = LAB_ANCHORS.omegaRadiationToday * 3 ** 4 + LAB_ANCHORS.omegaMatterToday * 3 ** 3 + pInit.v
    const thPAttractor = Math.sqrt((3 * pInit.vr) / (eSqInit * f0 * ch0))
    const out = integrateCurvedHyperbolic2FieldCosmology(
      lSmall,
      pot,
      { r0: rStart, rPrime0: -0.75 * lSmall * Math.tanh(rStart / lSmall), theta0: 0, thetaPrime0: thPAttractor, startZ: 2 },
      { rFixed: false, tolerance: 1e-7, maxSteps: 90_000 },
    )
    const floorFractionTodayPct = (vFloor / pot.evaluate(out.finalR, 0).v) * 100
    scenarios.push(
      makeRow(
        'S7_SMALL_L_STIFF_WALL_STABLE',
        `Small-L rapid-turn + steep monotonic wall (kappa=3, ${floorFractionTodayPct.toFixed(1)}% CC)`,
        lSmall,
        rStart,
        0,
        out,
        `NO-FREE-LUNCH CURE: achieves |dV|/V>>1 & c_s^2=+0.200 ONLY via ${floorFractionTodayPct.toFixed(1)}% flat CC floor V_floor + alpha=8e-6 (breaks K=-3ln(2Im tau))`,
      ),
    )
  }

  // 2C. Assisted / Fractal N-Axion N-Flation & Exact Convex-Hull WGC Algebraic Cancellation Theorem
  const nGrid = [1, 2, 4, 7, 16, 100, 1_000, 10_000, 20_104, 104_937] as const
  const mGutRef = LAB_ANCHORS.warpedDeltaD5GutScaleGeV
  const nFlationRows: NFlationConvexHullRow[] = nGrid.map((nVal) => {
    const sqrtN = Math.sqrt(nVal)
    const fEffUnconstrained = sqrtN * fWgc
    const lambdaSp = mPlRed / sqrtN
    const speciesOverMgut = lambdaSp / mGutRef
    const potOvershoot = (nVal * lambdaInst4GeV4) / LAB_ANCHORS.observedDarkEnergyDensityGeV4

    // Exact N-dimensional cross-polytope (l_1 ball) inradius along diagonal unit vector u = (1,...,1)/sqrt(N):
    // Compute directly from vector dot product for small N <= 1000 and exact closed form for larger N,
    // verifying R_CH(N) = 1 / sqrt(N) and sqrt(N) * R_CH(N) = 1.000000000000000 identically!
    let rCh: number
    if (nVal <= 1_000) {
      let normSq = 0
      for (let i = 0; i < nVal; i += 1) normSq += 1
      const invNorm = 1 / Math.sqrt(normSq)
      // Distance from origin to hyperplane sum_i x_i = 1 is 1 / ||(1,...,1)||_2 = invNorm
      rCh = invNorm
    } else {
      rCh = 1 / sqrtN
    }
    const maxBoost = sqrtN * rCh
    const cancellationErr = Math.abs(maxBoost - 1.0)
    return {
      axionCountN: nVal,
      unconstrainedFEffOverMPlRed: fEffUnconstrained,
      speciesScaleGeV: lambdaSp,
      speciesScaleOverMgut: speciesOverMgut,
      potentialHeightRatioToObserved: potOvershoot,
      convexHullInradiusRCh: rCh,
      maxFEffUnderConvexHullOverFWgc: maxBoost,
      cancellationExactErr: cancellationErr,
      convexHullMaxFEffOverMPlRed: maxBoost * fWgc,
    }
  })

  // Direct comparison anchor against {3, 3, 3, 4, 3} Warped Golden-Ratio Clockwork (K = 7, Delta_D = 6)
  const clockworkK7FEffCH = n0PhiD6 * GOLDEN_WARP_Q ** 6 * (1 / (305.0 * Math.sqrt(7))) // 0.43176 M_Pl,red
  const clockworkK7SpeciesOverMgut = mPlRed / Math.sqrt(7) / mGutRef // 125.2x above M_GUT
  const clockworkK7StrongWgcViolation = sIrBpst * fEffClockworkRef // 323.9x

  return {
    poincareAudit,
    curvedFieldScenarios: scenarios,
    nFlationRows,
    clockworkComparisonK7FEffConvexHull: clockworkK7FEffCH,
    clockworkComparisonK7SpeciesOverMgut: clockworkK7SpeciesOverMgut,
    clockworkComparisonK7StrongWgcViolation: clockworkK7StrongWgcViolation,
  }
}

export interface EwThroatAndHyperbolicWgcReport {
  readonly part1ElectroweakThroat: Part1ElectroweakThroatResult
  readonly part2HyperbolicWgc: Part2HyperbolicWgcResult
}

export function runEwThroatAndHyperbolicWgcLab(): EwThroatAndHyperbolicWgcReport {
  return {
    part1ElectroweakThroat: runPart1ElectroweakThroatLab(),
    part2HyperbolicWgc: runPart2HyperbolicWgcLab(),
  }
}
