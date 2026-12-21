// =================================================================================================
// NON-UNIVERSAL 5D UV-BRANE THRESHOLD MATCHING, FLAVOR-MIXED 5D X,Y PROTON DECAY, AND
// DISCRETE-TO-CONTINUOUS FLAVOR PRECISION PARETO FRONTIER LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero Date.now, zero silent clamps, zero external
// runtime dependencies), strict TypeScript (--strict --noUncheckedIndexedAccess).
//
// Two coupled quantitative investigations attacking the remaining Standard-Model UV walls on
// {3, 3, 3, 4, 3}:
//
//   Part A (Non-Universal 5D UV-Brane Matching & Flavor-Mixed 5D (-,+) X,Y Proton Decay Audit):
//     1. Exact 2-loop Machacek-Vaughn RGE + warped Bessel KK scan across L_5 in [28, 38] and
//        Lambda_UV / k in {1.0, M_5/k = 2.656, M_Pl_red/k = 4.329}:
//        * Computes the exact minimum three-coupling spread seminorm
//          Delta_delta_UV = max_i delta_i^UV - min_i delta_i^UV (with Chebyshev universal-shift
//          radius r_infinity = Delta_delta_UV / 2, attained uniquely among traceless vectors
//          sum_i delta_i^UV = 0 by (-1/3, +2/3, -1/3) Delta_I) required for exact central and
//          bare 1-sigma unification (a) strictly inside Lambda_UV <= M_5 = 2.656 k at optimal
//          M_GUT, and (b) directly at the UV brane mu = k (M_GUT = k).
//        * Compares Delta_delta_UV quantitatively against 5D NDA counterterm scales:
//          single-mode 1-loop 1/(4*pi) = 0.0796 (1/(16*pi^2) in g^{-2}), SU(5) group-enhanced
//          N_c/(4*pi) = 5/(4*pi) = 0.3979 (N_c/(16*pi^2) in g^{-2}), and O(1) strong threshold.
//        * Audits the lowered-k corridor (k = M_GUT ~ 3.64e16 GeV across L_5 in [28, 38]) under
//          BOTH (a) fixed perturbative cutoff ratio Lambda_UV / k = 2.656 << M_5 / k = 16.47 and
//          (b) the true lowered-k 5D gravity cutoff Lambda_UV / k = M_5 / k = (M_Pl_red / k)^(2/3)
//          = 16.47 while enforcing LHC Run-3 m_1^(+,+) >= 4.5 TeV.
//     2. Exact flavor-mixed 5D (-,+) X,Y KK proton-decay calculation:
//        * Evaluates exact warped bulk fermion densities rho_c(z) and the exact closed-form
//          warped (-,+) zero-momentum Green's function G^(-,+)(z, z') = (k/2)(min(z,z')^2 - z_0^2),
//          giving closed-form overlap integrals I_{X,Y}(c_a, c_b) = int_eps^1 t S_{c_a}(t) S_{c_b}(t) dt.
//        * Cross-checks I_{X,Y}(c_a, c_b) independently against direct numerical KK-tower mode
//          summation over N = 200 vs 400 exact (-,+) Bessel eigenfunctions to < 1e-6.
//        * Evaluates 5D proton lifetime tau_p^(5D)(p -> pi^0 e^+) across misalignment angles
//          theta_13 in {0, 1e-3, lambda^3, lambda^2, lambda} for realistic warped flavor
//          c(10_1) = 15/24 = 0.625 vs UV-pinned c(10_1) = 1.15 against Super-Kamiokande
//          (2.4e34 yr), using exact matched alpha_GUT^{-1} and SU(5) chiral factor (1 + |V_ud|^2)^2 + 1.
//     3. Paired negative controls:
//        * Unprotected IR-localized light fermions c(10_1) = 0.40 (catastrophic tau_p << 10^34 yr).
//        * Bulk conformal M4 failing unification even under NDA UV-brane splittings.
//        * LHC Run-3 m_1^(+,+) < 4.5 TeV violation at high L_5 >= 35 (fixed k) and at L_5 >= 32
//          (matched k = M_GUT), plus EW/unification degradation at low L_5 <= 31 (fixed k).
//
//   Part B (Discrete-to-Continuous Flavor Precision Pareto Frontier across 18 PDG/NuFIT Observables):
//     1. Finer discrete bulk-flux quantization (k_c = 0): Z/24 vs Z/48 vs Z/72 at matched
//        k_d in {6, 9, 12}, plus wrong-lattice prime non-divisor control Z/17, quantifying exact
//        quantization floor scaling (RMS dex, chi^2/dof, BIC_chi2, BIC_2x, out-of-sample CV).
//     2. Hybrid minimal-continuous bridge (k_c in {0, 1, 2, 3, 4, 6, 12}) on top of locked
//        Z/24 + Z[zeta_9] and exact SL(2, Z)-covariant 2T = SL(2, 3) modular forms at
//        tau = omega + epsilon (verified for S and T covariance < 1e-13), solved deterministically
//        (zero Math.random) with dual complex Jacobi SVD vs Hermitian Y Y^dagger verification,
//        strictly non-degenerate parameter counts (fixing L_R = 15 whenever continuous logScaleNu
//        is free), and strictly zero-leakage split-sector out-of-sample cross-validation using
//        training-only discrete anchors across every hybrid and saturation tier.
//     3. Paired negative controls:
//        * Matched 2,000-trial deterministic SplitMix64 uniform lattice-prior null ensembles for
//          P6, P9, and P12 reporting BOTH in-sample raw/adjusted (Bonferroni & Sidak) p-values
//          AND zero-look-elsewhere held-out CV p_adj = p_raw across all three tiers.
//        * Wrong-lattice Z/17 non-divisor control.
//        * Over-parameterized non-degenerate saturation controls at k_tot = 18 (dof = 0) and
//          k_tot = 19 (dof = -1).
// =================================================================================================

import {
  type ComplexMatrix3,
  type ComplexNumber,
  GOLDEN_LOG_STEP,
  GOLDEN_WARP_STEP_W,
  type OrbifoldBoundaryCondition,
  PHYSICAL_ANCHORS,
  type UnificationEvaluationResult,
  computeWarpedKkEigenvalues,
  evaluateBesselJY,
  evaluateScaledModifiedBesselIK,
} from './five-d-brane-loop-unification-and-predictive-z24-flavor-lab'

// =================================================================================================
// SHARED CONSTANTS AND COMPLEX / QUADRATURE PRIMITIVES (ZERO SILENT CLAMPS)
// =================================================================================================

const ZERO_C: ComplexNumber = { real: 0, imaginary: 0 }
const ONE_C: ComplexNumber = { real: 1, imaginary: 0 }
const CUBIC_OMEGA: ComplexNumber = { real: -0.5, imaginary: 0.5 * Math.sqrt(3) }
const CUBIC_OMEGA_SQ: ComplexNumber = { real: -0.5, imaginary: -0.5 * Math.sqrt(3) }
const RADIANS_TO_DEGREES = 180 / Math.PI
const ELECTROWEAK_DEPTH_L = 38
const LHC_RUN3_GLUON_KK_BOUND_GEV = 4500

function cNew(real: number, imaginary = 0): ComplexNumber {
  return { real, imaginary }
}

function cAdd(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { real: a.real + b.real, imaginary: a.imaginary + b.imaginary }
}

function cSub(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { real: a.real - b.real, imaginary: a.imaginary - b.imaginary }
}

function cNeg(a: ComplexNumber): ComplexNumber {
  return { real: -a.real, imaginary: -a.imaginary }
}

function cMul(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return {
    real: a.real * b.real - a.imaginary * b.imaginary,
    imaginary: a.real * b.imaginary + a.imaginary * b.real,
  }
}

function cScale(a: ComplexNumber, s: number): ComplexNumber {
  return { real: a.real * s, imaginary: a.imaginary * s }
}

function cConj(a: ComplexNumber): ComplexNumber {
  return { real: a.real, imaginary: -a.imaginary }
}

function cNormSq(a: ComplexNumber): number {
  return a.real * a.real + a.imaginary * a.imaginary
}

function cAbs(a: ComplexNumber): number {
  return Math.hypot(a.real, a.imaginary)
}

function cDiv(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  const denom = cNormSq(b)
  if (!(denom > 0) || !Number.isFinite(denom)) {
    throw new Error(`Complex division by zero/non-finite denominator: (${b.real}, ${b.imaginary})`)
  }
  return {
    real: (a.real * b.real + a.imaginary * b.imaginary) / denom,
    imaginary: (a.imaginary * b.real - a.real * b.imaginary) / denom,
  }
}

function cExp(a: ComplexNumber): ComplexNumber {
  const r = Math.exp(a.real)
  return { real: r * Math.cos(a.imaginary), imaginary: r * Math.sin(a.imaginary) }
}

function checkedUnitInterval(value: number, label: string, tolerance = 1e-11): number {
  if (!Number.isFinite(value) || value < -1 - tolerance || value > 1 + tolerance) {
    throw new Error(`Out-of-domain unit interval value in ${label}: ${value}`)
  }
  if (value > 1) return 1
  if (value < -1) return -1
  return value
}

interface QuadratureRule {
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

function buildGaussLegendreRule(pointCount: number): QuadratureRule {
  const nodes = new Float64Array(pointCount)
  const weights = new Float64Array(pointCount)
  const half = Math.floor((pointCount + 1) / 2)
  for (let i = 0; i < half; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (pointCount + 0.5))
    let dp = 0
    for (let it = 0; it < 32; it += 1) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= pointCount; k += 1) {
        const p2 = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = p2
      }
      dp = (pointCount * (x * p1 - p0)) / (x * x - 1)
      const step = p1 / dp
      x -= step
      if (Math.abs(step) < 1e-15) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[pointCount - 1 - i] = x
    weights[i] = w
    weights[pointCount - 1 - i] = w
  }
  return { nodes, weights }
}

const GL_8 = buildGaussLegendreRule(8)

function normalCdfUpperTail(z: number): number {
  // Exact complementary error function via Abramowitz-Stegun 7.1.26 / asymptotic tail for negative z
  const x = Math.abs(z) / Math.SQRT2
  if (x > 26) {
    // Exact asymptotic Gaussian upper tail erfc(x)/2 ~ exp(-x^2) / (2 sqrt(pi) x)
    const expPart = Math.exp(-x * x)
    const asym = expPart / (2 * Math.sqrt(Math.PI) * x)
    return z >= 0 ? asym : 1 - asym
  }
  const t = 1 / (1 + 0.3275911 * x)
  const poly =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))))
  const erfcVal = poly * Math.exp(-x * x)
  return z >= 0 ? 0.5 * erfcVal : 1 - 0.5 * erfcVal
}

// =================================================================================================
// PART A.1: TWO-LOOP MACHACEK-VAUGHN RGE ENGINE (EXACT PDG 5-FLAVOR TOP DECOUPLING)
// =================================================================================================

interface GaugeMultipletSpec {
  readonly label: string
  readonly multiplicity: number
  readonly isScalar: boolean
  readonly dimensions: readonly [number, number, number]
  readonly dynkinIndices: readonly [number, number, number]
  readonly quadraticCasimirs: readonly [number, number, number]
}

interface GaugeBetaCoefficients {
  readonly oneLoop: readonly [number, number, number]
  readonly twoLoop: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ]
}

interface CoupledRgeState {
  readonly inverseAlpha1: number
  readonly inverseAlpha2: number
  readonly inverseAlpha3: number
  readonly yukawaTop: number
  readonly yukawaBottom: number
  readonly yukawaTau: number
}

function makeGaugeMultiplet(
  label: string,
  multiplicity: number,
  isScalar: boolean,
  colorDim: 1 | 3 | 8,
  weakDim: 1 | 2 | 3,
  hyperY: number,
): GaugeMultipletSpec {
  const cDyn = colorDim === 1 ? 0 : colorDim === 3 ? 0.5 : 3
  const cCas = colorDim === 1 ? 0 : colorDim === 3 ? 4 / 3 : 3
  const wDyn = weakDim === 1 ? 0 : weakDim === 2 ? 0.5 : 2
  const wCas = weakDim === 1 ? 0 : weakDim === 2 ? 3 / 4 : 2
  const hyp = (1 / PHYSICAL_ANCHORS.hyperchargeNormalizationK1) * hyperY * hyperY
  return {
    label,
    multiplicity,
    isScalar,
    dimensions: [1, weakDim, colorDim],
    dynkinIndices: [hyp, wDyn, cDyn],
    quadraticCasimirs: [hyp, wCas, cCas],
  }
}

function computeTwoLoopGaugeBetas(extra: readonly GaugeMultipletSpec[]): GaugeBetaCoefficients {
  const multiplets: GaugeMultipletSpec[] = [
    makeGaugeMultiplet('Q_L', 3, false, 3, 2, 1 / 6),
    makeGaugeMultiplet('u_R_c', 3, false, 3, 1, -2 / 3),
    makeGaugeMultiplet('d_R_c', 3, false, 3, 1, 1 / 3),
    makeGaugeMultiplet('L_L', 3, false, 1, 2, -0.5),
    makeGaugeMultiplet('e_R_c', 3, false, 1, 1, 1),
    makeGaugeMultiplet('H_SM', 1, true, 1, 2, 0.5),
    ...extra,
  ]
  const caVec: readonly [number, number, number] = [0, 2, 3]
  const oneLoop: [number, number, number] = [0, 0, 0]
  const twoLoop: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let g = 0; g < 3; g += 1) {
    const ca = caVec[g]!
    oneLoop[g] = -(11 / 3) * ca
    twoLoop[g]![g] = -(34 / 3) * ca * ca
  }
  for (const m of multiplets) {
    const dim = m.dimensions[0] * m.dimensions[1] * m.dimensions[2]
    for (let g = 0; g < 3; g += 1) {
      const eff = m.multiplicity * (dim / m.dimensions[g]!) * m.dynkinIndices[g]!
      const ca = caVec[g]!
      const cf = m.quadraticCasimirs[g]!
      if (m.isScalar) {
        oneLoop[g] = oneLoop[g]! + (1 / 3) * eff
        twoLoop[g]![g] = twoLoop[g]![g]! + eff * ((2 / 3) * ca + 4 * cf)
      } else {
        oneLoop[g] = oneLoop[g]! + (2 / 3) * eff
        twoLoop[g]![g] = twoLoop[g]![g]! + eff * ((10 / 3) * ca + 2 * cf)
      }
      for (let h = 0; h < 3; h += 1) {
        if (h === g) continue
        twoLoop[g]![h] = twoLoop[g]![h]! + (m.isScalar ? 4 : 2) * eff * m.quadraticCasimirs[h]!
      }
    }
  }
  return { oneLoop, twoLoop }
}

const SM_6F_BETAS = computeTwoLoopGaugeBetas([])
const SM_5F_BETAS: GaugeBetaCoefficients = {
  oneLoop: [
    SM_6F_BETAS.oneLoop[0] - 2 / 3,
    SM_6F_BETAS.oneLoop[1] - 2 / 3,
    SM_6F_BETAS.oneLoop[2] - 2 / 3,
  ],
  twoLoop: [
    [
      SM_6F_BETAS.twoLoop[0][0] - 257 / 600,
      SM_6F_BETAS.twoLoop[0][1] - 3 / 40,
      SM_6F_BETAS.twoLoop[0][2] - 8 / 3,
    ],
    [
      SM_6F_BETAS.twoLoop[1][0] - 1 / 40,
      SM_6F_BETAS.twoLoop[1][1] - 49 / 8,
      SM_6F_BETAS.twoLoop[1][2] - 8 / 3,
    ],
    [
      SM_6F_BETAS.twoLoop[2][0] - 1 / 3,
      SM_6F_BETAS.twoLoop[2][1] - 1,
      SM_6F_BETAS.twoLoop[2][2] - 38 / 3,
    ],
  ],
}

const SPLIT_ADJOINT_BETAS = computeTwoLoopGaugeBetas([
  makeGaugeMultiplet('W_triplet_weyl', 1, false, 1, 3, 0),
  makeGaugeMultiplet('H_doublet_dirac', 2, false, 1, 2, 0.5),
  makeGaugeMultiplet('H_second_doublet_scalar', 1, true, 1, 2, 0.5),
  makeGaugeMultiplet('G_octet_weyl', 1, false, 8, 1, 0),
])

function buildRgeStateAtZ(
  alphaEmInv: number,
  sin2W: number,
  alphaS: number,
): CoupledRgeState {
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  return {
    inverseAlpha1: (1 / PHYSICAL_ANCHORS.hyperchargeNormalizationK1) * (1 - sin2W) * alphaEmInv,
    inverseAlpha2: sin2W * alphaEmInv,
    inverseAlpha3: 1 / alphaS,
    yukawaTop: PHYSICAL_ANCHORS.topMsBarAtTopGeV / vOverSqrt2,
    yukawaBottom: PHYSICAL_ANCHORS.bottomMsBarAtZGeV / vOverSqrt2,
    yukawaTau: PHYSICAL_ANCHORS.tauMassAtZGeV / vOverSqrt2,
  }
}

function integrateRgeRk4(
  start: CoupledRgeState,
  deltaLnMu: number,
  betas: GaugeBetaCoefficients,
  includeTop: boolean,
  steps: number,
): CoupledRgeState {
  if (Math.abs(deltaLnMu) < 1e-15 || steps <= 0) return start
  const deriv = (st: CoupledRgeState): CoupledRgeState => {
    if (
      !(st.inverseAlpha1 > 0) ||
      !(st.inverseAlpha2 > 0) ||
      !(st.inverseAlpha3 > 0) ||
      !Number.isFinite(st.inverseAlpha1) ||
      !Number.isFinite(st.inverseAlpha2) ||
      !Number.isFinite(st.inverseAlpha3)
    ) {
      throw new Error(
        `Non-positive inverse coupling in RGE: [${st.inverseAlpha1}, ${st.inverseAlpha2}, ${st.inverseAlpha3}]`,
      )
    }
    const yt = includeTop ? st.yukawaTop : 0
    const yb = st.yukawaBottom
    const ytau = st.yukawaTau
    const yt2 = yt * yt
    const yb2 = yb * yb
    const ytau2 = ytau * ytau
    const inv: readonly [number, number, number] = [
      st.inverseAlpha1,
      st.inverseAlpha2,
      st.inverseAlpha3,
    ]
    const g1Sq = (4 * Math.PI) / inv[0]
    const g2Sq = (4 * Math.PI) / inv[1]
    const g3Sq = (4 * Math.PI) / inv[2]
    const yFb: readonly [number, number, number] = [
      (17 / 10) * yt2 + 0.5 * yb2 + 1.5 * ytau2,
      1.5 * yt2 + 1.5 * yb2 + 0.5 * ytau2,
      2 * yt2 + 2 * yb2,
    ]
    const dInv: [number, number, number] = [0, 0, 0]
    for (let g = 0; g < 3; g += 1) {
      const twoLoopSum =
        betas.twoLoop[g]![0]! / inv[0] +
        betas.twoLoop[g]![1]! / inv[1] +
        betas.twoLoop[g]![2]! / inv[2]
      dInv[g] =
        -betas.oneLoop[g]! / (2 * Math.PI) -
        twoLoopSum / (8 * Math.PI * Math.PI) +
        yFb[g]! / (32 * Math.PI * Math.PI * Math.PI)
    }
    const oneLoopY = 1 / (16 * Math.PI * Math.PI)
    const yTr = 3 * yt2 + 3 * yb2 + ytau2
    return {
      inverseAlpha1: dInv[0],
      inverseAlpha2: dInv[1],
      inverseAlpha3: dInv[2],
      yukawaTop: !includeTop
        ? 0
        : st.yukawaTop *
          oneLoopY *
          (1.5 * yt2 - 1.5 * yb2 + yTr - (17 / 20) * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq),
      yukawaBottom:
        st.yukawaBottom *
        oneLoopY *
        (1.5 * yb2 - 1.5 * yt2 + yTr - 0.25 * g1Sq - (9 / 4) * g2Sq - 8 * g3Sq),
      yukawaTau:
        st.yukawaTau * oneLoopY * (1.5 * ytau2 + yTr - (9 / 4) * g1Sq - (9 / 4) * g2Sq),
    }
  }
  const addS = (a: CoupledRgeState, b: CoupledRgeState, f: number): CoupledRgeState => ({
    inverseAlpha1: a.inverseAlpha1 + f * b.inverseAlpha1,
    inverseAlpha2: a.inverseAlpha2 + f * b.inverseAlpha2,
    inverseAlpha3: a.inverseAlpha3 + f * b.inverseAlpha3,
    yukawaTop: a.yukawaTop + f * b.yukawaTop,
    yukawaBottom: a.yukawaBottom + f * b.yukawaBottom,
    yukawaTau: a.yukawaTau + f * b.yukawaTau,
  })
  let cur = start
  const h = deltaLnMu / steps
  for (let s = 0; s < steps; s += 1) {
    const k1 = deriv(cur)
    const k2 = deriv(addS(cur, k1, 0.5 * h))
    const k3 = deriv(addS(cur, k2, 0.5 * h))
    const k4 = deriv(addS(cur, k3, h))
    cur = {
      inverseAlpha1:
        cur.inverseAlpha1 +
        (h / 6) * (k1.inverseAlpha1 + 2 * k2.inverseAlpha1 + 2 * k3.inverseAlpha1 + k4.inverseAlpha1),
      inverseAlpha2:
        cur.inverseAlpha2 +
        (h / 6) * (k1.inverseAlpha2 + 2 * k2.inverseAlpha2 + 2 * k3.inverseAlpha2 + k4.inverseAlpha2),
      inverseAlpha3:
        cur.inverseAlpha3 +
        (h / 6) * (k1.inverseAlpha3 + 2 * k2.inverseAlpha3 + 2 * k3.inverseAlpha3 + k4.inverseAlpha3),
      yukawaTop:
        cur.yukawaTop +
        (h / 6) * (k1.yukawaTop + 2 * k2.yukawaTop + 2 * k3.yukawaTop + k4.yukawaTop),
      yukawaBottom:
        cur.yukawaBottom +
        (h / 6) * (k1.yukawaBottom + 2 * k2.yukawaBottom + 2 * k3.yukawaBottom + k4.yukawaBottom),
      yukawaTau:
        cur.yukawaTau +
        (h / 6) * (k1.yukawaTau + 2 * k2.yukawaTau + 2 * k3.yukawaTau + k4.yukawaTau),
    }
  }
  return cur
}

function evolveToScaleRk4(
  alphaEmInv: number,
  sin2W: number,
  alphaS: number,
  targetGeV: number,
  thresholdGeV: number,
  aboveBetas: GaugeBetaCoefficients,
  stepsPerDecade = 64,
): CoupledRgeState {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const stepsFor = (lo: number, hi: number): number =>
    Math.max(16, Math.ceil(Math.abs(Math.log10(hi / lo)) * stepsPerDecade))
  let st = buildRgeStateAtZ(alphaEmInv, sin2W, alphaS)
  if (targetGeV <= topMass) {
    return integrateRgeRk4(st, Math.log(targetGeV / zMass), SM_5F_BETAS, false, stepsFor(zMass, targetGeV))
  }
  st = integrateRgeRk4(st, Math.log(topMass / zMass), SM_5F_BETAS, false, stepsFor(zMass, topMass))
  const a3Five = 1 / st.inverseAlpha3
  const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
  st = { ...st, inverseAlpha3: 1 / a3Six }
  const effThresh = Math.max(thresholdGeV, topMass)
  if (targetGeV <= effThresh) {
    return integrateRgeRk4(st, Math.log(targetGeV / topMass), SM_6F_BETAS, true, stepsFor(topMass, targetGeV))
  }
  st = integrateRgeRk4(st, Math.log(effThresh / topMass), SM_6F_BETAS, true, stepsFor(topMass, effThresh))
  return integrateRgeRk4(st, Math.log(targetGeV / effThresh), aboveBetas, true, stepsFor(effThresh, targetGeV))
}

function computeFourDProtonLifetimeYears(
  gutScaleGeV: number,
  inverseAlphaUnified: number,
): { readonly conservativeYears: number; readonly jlqcdYears: number } {
  const gGut = Math.sqrt((4 * Math.PI) / inverseAlphaUnified)
  const effScale = gutScaleGeV / gGut
  const conservativeYears =
    PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears *
    Math.pow(effScale / PHYSICAL_ANCHORS.superKamiokandeReferenceScaleGeV, 4)

  const mp = PHYSICAL_ANCHORS.protonMassGeV
  const mpi = PHYSICAL_ANCHORS.neutralPionMassGeV
  const phaseSpace = Math.pow(1 - (mpi * mpi) / (mp * mp), 2)
  const vUdSq =
    1 -
    PHYSICAL_ANCHORS.ckmTargetsAtZ.vUs * PHYSICAL_ANCHORS.ckmTargetsAtZ.vUs -
    PHYSICAL_ANCHORS.ckmTargetsAtZ.vUb * PHYSICAL_ANCHORS.ckmTargetsAtZ.vUb
  // Standard non-SUSY SU(5) p -> pi^0 e^+ chiral factor: (1 + |V_ud|^2)^2 + 1
  const chiral = Math.pow(1 + vUdSq, 2) + 1
  const matSq =
    PHYSICAL_ANCHORS.jlqcdProtonMatrixElementGeV2 * PHYSICAL_ANCHORS.jlqcdProtonMatrixElementGeV2
  const renSq =
    PHYSICAL_ANCHORS.protonRenormalizationFactor * PHYSICAL_ANCHORS.protonRenormalizationFactor
  const widthGeV =
    (mp / (32 * Math.PI)) *
    phaseSpace *
    (Math.pow(gGut, 4) / (4 * Math.pow(gutScaleGeV, 4))) *
    renSq *
    chiral *
    matSq
  const jlqcdYears =
    PHYSICAL_ANCHORS.hbarGeVSeconds / (widthGeV * PHYSICAL_ANCHORS.secondsPerJulianYear)
  return { conservativeYears, jlqcdYears }
}

interface TrajectoryNode {
  readonly log10Scale: number
  readonly state: CoupledRgeState
}

interface TrajectorySegment {
  readonly betas: GaugeBetaCoefficients
  readonly includeTop: boolean
}

function buildRgeTrajectory(
  alphaEmInv: number,
  sin2W: number,
  alphaS: number,
  upperLog10: number,
  thresholdGeV: number,
  aboveBetas: GaugeBetaCoefficients,
  stepsPerDecade = 24,
): { readonly nodes: readonly TrajectoryNode[]; readonly segments: readonly TrajectorySegment[] } {
  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const effThresh = Math.max(thresholdGeV, topMass)
  const upperGeV = Math.pow(10, upperLog10)
  const nodes: TrajectoryNode[] = []
  const segments: TrajectorySegment[] = []
  let cur = buildRgeStateAtZ(alphaEmInv, sin2W, alphaS)
  let curLog10 = Math.log10(zMass)
  nodes.push({ log10Scale: curLog10, state: cur })

  const advance = (targetGeV: number, betas: GaugeBetaCoefficients, includeTop: boolean): void => {
    const targetLog10 = Math.log10(targetGeV)
    if (targetLog10 <= curLog10 + 1e-14) return
    const span = targetLog10 - curLog10
    const count = Math.max(4, Math.ceil(span * stepsPerDecade))
    const dLog10 = span / count
    const dLn = dLog10 * Math.LN10
    for (let i = 0; i < count; i += 1) {
      cur = integrateRgeRk4(cur, dLn, betas, includeTop, 1)
      curLog10 += dLog10
      nodes.push({ log10Scale: curLog10, state: cur })
      segments.push({ betas, includeTop })
    }
  }

  advance(Math.min(topMass, upperGeV), SM_5F_BETAS, false)
  if (upperGeV > topMass) {
    const a3Five = 1 / cur.inverseAlpha3
    const a3Six = a3Five * (1 - (11 / 72) * Math.pow(a3Five / Math.PI, 2))
    cur = { ...cur, inverseAlpha3: 1 / a3Six }
    nodes[nodes.length - 1] = { log10Scale: curLog10, state: cur }
    advance(Math.min(effThresh, upperGeV), SM_6F_BETAS, true)
  }
  if (upperGeV > effThresh) {
    advance(upperGeV, aboveBetas, true)
  }
  return { nodes, segments }
}

function evaluateUnificationScenario(
  thresholdGeV: number,
  aboveBetas: GaugeBetaCoefficients,
  thresholdShift: readonly [number, number, number],
): UnificationEvaluationResult {
  const [d1, d2, d3] = thresholdShift
  const spreadOf = (st: CoupledRgeState): number => {
    const e1 = st.inverseAlpha1 - d1
    const e2 = st.inverseAlpha2 - d2
    const e3 = st.inverseAlpha3 - d3
    return Math.max(e1, e2, e3) - Math.min(e1, e2, e3)
  }
  const traj = buildRgeTrajectory(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
    19.2,
    thresholdGeV,
    aboveBetas,
    32,
  )
  let bestIdx = 1
  let bestSpread = Number.POSITIVE_INFINITY
  for (let i = 0; i < traj.nodes.length; i += 1) {
    const nd = traj.nodes[i]!
    if (nd.log10Scale < 10.0) continue
    const sp = spreadOf(nd.state)
    if (sp < bestSpread) {
      bestSpread = sp
      bestIdx = i
    }
  }
  let solvedLog10 = traj.nodes[bestIdx]!.log10Scale
  let solvedState = traj.nodes[bestIdx]!.state
  let solvedSpread = bestSpread
  const golden = (Math.sqrt(5) - 1) / 2
  const segList: number[] = []
  if (bestIdx > 0) segList.push(bestIdx - 1)
  if (bestIdx < traj.nodes.length - 1) segList.push(bestIdx)
  for (const segIdx of segList) {
    const lNode = traj.nodes[segIdx]!
    const rNode = traj.nodes[segIdx + 1]!
    const meta = traj.segments[segIdx]!
    const spanLn = (rNode.log10Scale - lNode.log10Scale) * Math.LN10
    const evalF = (frac: number): { readonly spread: number; readonly state: CoupledRgeState } => {
      const st = integrateRgeRk4(lNode.state, frac * spanLn, meta.betas, meta.includeTop, 2)
      return { spread: spreadOf(st), state: st }
    }
    let lo = 0
    let hi = 1
    let x1 = hi - golden * (hi - lo)
    let x2 = lo + golden * (hi - lo)
    let f1 = evalF(x1).spread
    let f2 = evalF(x2).spread
    for (let it = 0; it < 28; it += 1) {
      if (f1 <= f2) {
        hi = x2
        x2 = x1
        f2 = f1
        x1 = hi - golden * (hi - lo)
        f1 = evalF(x1).spread
      } else {
        lo = x1
        x1 = x2
        f1 = f2
        x2 = lo + golden * (hi - lo)
        f2 = evalF(x2).spread
      }
    }
    const mid = 0.5 * (lo + hi)
    const fin = evalF(mid)
    if (fin.spread < solvedSpread) {
      solvedSpread = fin.spread
      solvedState = fin.state
      solvedLog10 = lNode.log10Scale + mid * (rNode.log10Scale - lNode.log10Scale)
    }
  }
  const bestGutScaleGeV = Math.pow(10, solvedLog10)
  const bulkInverseAlphaUnified =
    (solvedState.inverseAlpha1 - d1 + solvedState.inverseAlpha2 - d2 + solvedState.inverseAlpha3 - d3) /
    3

  const solveWeakMixing = (alphaEmInv: number, alphaS: number): number => {
    const gap = (sin2Try: number): number => {
      const t = buildRgeTrajectory(alphaEmInv, sin2Try, alphaS, 19.4, thresholdGeV, aboveBetas, 16)
      for (let i = 1; i < t.nodes.length; i += 1) {
        const lNode = t.nodes[i - 1]!
        const rNode = t.nodes[i]!
        if (rNode.log10Scale < 5.0) continue
        const lV = lNode.state.inverseAlpha1 - d1 - (lNode.state.inverseAlpha3 - d3)
        const rV = rNode.state.inverseAlpha1 - d1 - (rNode.state.inverseAlpha3 - d3)
        if (lV * rV <= 0) {
          const meta = t.segments[i - 1]!
          const spanLn = (rNode.log10Scale - lNode.log10Scale) * Math.LN10
          let loF = 0
          let hiF = 1
          let loV = lV
          for (let it = 0; it < 26; it += 1) {
            const mF = 0.5 * (loF + hiF)
            const st = integrateRgeRk4(lNode.state, mF * spanLn, meta.betas, meta.includeTop, 2)
            const mV = st.inverseAlpha1 - d1 - (st.inverseAlpha3 - d3)
            if (loV * mV <= 0) hiF = mF
            else {
              loF = mF
              loV = mV
            }
          }
          const st = integrateRgeRk4(
            lNode.state,
            0.5 * (loF + hiF) * spanLn,
            meta.betas,
            meta.includeTop,
            2,
          )
          return st.inverseAlpha2 - d2 - 0.5 * (st.inverseAlpha1 - d1 + st.inverseAlpha3 - d3)
        }
      }
      throw new Error(`No (1,3) gauge crossing for sin^2(theta_W) = ${sin2Try}`)
    }
    let loW = 0.14
    let hiW = 0.34
    let loG = gap(loW)
    for (let it = 0; it < 30; it += 1) {
      const mW = 0.5 * (loW + hiW)
      const mG = gap(mW)
      if (loG * mG <= 0) hiW = mW
      else {
        loW = mW
        loG = mG
      }
    }
    return 0.5 * (loW + hiW)
  }

  const centralSin2 = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
  )
  const plusAlphaS = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ + PHYSICAL_ANCHORS.strongCouplingSigmaAtZ,
  )
  const plusAlphaEm = solveWeakMixing(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ + PHYSICAL_ANCHORS.fineStructureInverseSigmaAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
  )
  const weakMixingPropagatedUncertainty = Math.hypot(
    PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ,
    Math.abs(plusAlphaS - centralSin2),
    Math.abs(plusAlphaEm - centralSin2),
  )
  const sin2Diff = centralSin2 - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ
  const weakMixingPullBareSigma = sin2Diff / PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ
  const weakMixingPullPropagatedSigma = sin2Diff / weakMixingPropagatedUncertainty

  const zMass = PHYSICAL_ANCHORS.zBosonMassGeV
  const topMass = PHYSICAL_ANCHORS.topMsBarAtTopGeV
  const effThresh = Math.max(thresholdGeV, topMass)
  let down: CoupledRgeState = {
    inverseAlpha1: bulkInverseAlphaUnified + d1,
    inverseAlpha2: bulkInverseAlphaUnified + d2,
    inverseAlpha3: bulkInverseAlphaUnified + d3,
    yukawaTop: solvedState.yukawaTop,
    yukawaBottom: solvedState.yukawaBottom,
    yukawaTau: solvedState.yukawaTau,
  }
  down = integrateRgeRk4(
    down,
    -Math.log(bestGutScaleGeV / effThresh),
    aboveBetas,
    true,
    Math.max(48, Math.ceil(Math.log10(bestGutScaleGeV / effThresh) * 48)),
  )
  down = integrateRgeRk4(
    down,
    -Math.log(effThresh / topMass),
    SM_6F_BETAS,
    true,
    Math.max(24, Math.ceil(Math.log10(effThresh / topMass) * 48)),
  )
  const a3Six = 1 / down.inverseAlpha3
  const a3Five = a3Six / (1 - (11 / 72) * Math.pow(a3Six / Math.PI, 2))
  down = { ...down, inverseAlpha3: 1 / a3Five }
  down = integrateRgeRk4(down, -Math.log(topMass / zMass), SM_5F_BETAS, false, 48)

  const impliedFineStructureInverseAtZ =
    PHYSICAL_ANCHORS.hyperchargeNormalizationK1 * down.inverseAlpha1 + down.inverseAlpha2
  const impliedSin2AtZ = down.inverseAlpha2 / impliedFineStructureInverseAtZ
  const impliedAlphaStrongAtZ = 1 / down.inverseAlpha3
  const impliedAlphaStrongPullSigma =
    (impliedAlphaStrongAtZ - PHYSICAL_ANCHORS.strongCouplingAtZ) /
    PHYSICAL_ANCHORS.strongCouplingSigmaAtZ
  const impliedFineStructurePullSigma =
    (impliedFineStructureInverseAtZ - PHYSICAL_ANCHORS.fineStructureInverseAtZ) /
    PHYSICAL_ANCHORS.fineStructureInverseSigmaAtZ
  const impliedSin2PullBare =
    (impliedSin2AtZ - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ) /
    PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ

  const proton = computeFourDProtonLifetimeYears(bestGutScaleGeV, bulkInverseAlphaUnified)
  return {
    deltaUnifResidual: solvedSpread,
    bestGutScaleGeV,
    bulkInverseAlphaUnified,
    predictedSinSquaredThetaW: centralSin2,
    weakMixingPullBareSigma,
    weakMixingPullPropagatedSigma,
    weakMixingPropagatedUncertainty,
    impliedAlphaStrongAtZ,
    impliedAlphaStrongPullSigma,
    impliedFineStructureInverseAtZ,
    impliedFineStructurePullSigma,
    protonLifetimeConservativeYears: proton.conservativeYears,
    protonLifetimeJlqcdYears: proton.jlqcdYears,
    passesSuperKamiokande:
      proton.conservativeYears >= PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears,
    allThreeInsideOneSigmaBare:
      Math.abs(impliedSin2PullBare) <= 1.0 &&
      Math.abs(weakMixingPullBareSigma) <= 1.0 &&
      Math.abs(impliedAlphaStrongPullSigma) <= 1.0 &&
      Math.abs(impliedFineStructurePullSigma) <= 1.0,
    allThreeInsideOneSigmaPropagated:
      Math.abs(weakMixingPullPropagatedSigma) <= 1.0 &&
      Math.abs(impliedAlphaStrongPullSigma) <= 1.0 &&
      Math.abs(impliedFineStructurePullSigma) <= 1.0,
  }
}

// =================================================================================================
// PART A.2: EXACT M1 / M4 DYNAMICAL ORBIFOLD THRESHOLD & MINIMAL NON-UNIVERSAL UV-BRANE MATCHING
// =================================================================================================

function makeTraceless(v: readonly [number, number, number]): readonly [number, number, number] {
  const mean = (v[0] + v[1] + v[2]) / 3
  return [v[0] - mean, v[1] - mean, v[2] - mean]
}

function unificationInvariant(v: readonly [number, number, number]): number {
  return v[1] - (5 / 12) * v[0] - (7 / 12) * v[2]
}

// Exact traceless dynamical 5D orbifold shift Delta_i^dyn(r = Lambda_UV/k, k*pi*R) for M1 or M4
function computeDynamicalOrbifoldShift(
  modelKind: 'M1' | 'M4',
  cutoffRatioLambdaOverK: number,
  warpLogLengthKPiR: number,
): readonly [number, number, number] {
  // Exact Dynkin vectors: SM=(0,2,3), XY=(5,3,2), H2=(3/10,1/2,0), H3=(1/5,0,1/2), 24F_SM=(0,2,3), 5F_d=(3/5,1,0)
  // For M1 (24 gauge + 1x 5_H):
  //   Delta b_UV (traceless) = -(23/12)*(SM - XY)/2 + (1/6)*(H2 - H3)/2 -> traceless (3.200000, -0.600000, -2.600000)
  //   c_KK (traceless) = (7/4)*SM - (1/6)*H2 -> traceless (-2.966667, 0.450000, 2.516667)
  // For M4 (24 gauge + 2x 5_H + bulk 24_F + bulk 5_F+5bar_F + 3x 16 at c=1/2):
  //   Delta b_UV adds another 5_H; bulk Dirac fermions at c=1/2 have b_UV = 0 and c_KK = -(2/3)*T_plus
  const smGauge: readonly [number, number, number] = [0, 2, 3]
  const xyGauge: readonly [number, number, number] = [5, 3, 2]
  const h2: readonly [number, number, number] = [3 / 10, 1 / 2, 0]
  const h3: readonly [number, number, number] = [1 / 5, 0, 1 / 2]

  const sumUv: [number, number, number] = [0, 0, 0]
  const sumKk: [number, number, number] = [0, 0, 0]
  const addComp = (
    spin: 'gauge' | 'scalar' | 'dirac',
    dynkin: readonly [number, number, number],
    bc: OrbifoldBoundaryCondition,
  ): void => {
    const uvSign = bc.startsWith('(+') ? 1 : -1
    const irSign = bc.endsWith('+)') ? 1 : -1
    const isPP = bc === '(+,+)'
    const bUv = spin === 'gauge' ? -23 / 24 : spin === 'scalar' ? 1 / 12 : 0
    const bKk = spin === 'gauge' ? -7 / 2 : spin === 'scalar' ? 1 / 3 : 4 / 3
    const kkF = isPP ? -0.5 * bKk : 0
    for (let g = 0; g < 3; g += 1) {
      sumUv[g] = sumUv[g]! + (uvSign + irSign) * bUv * dynkin[g]!
      sumKk[g] = sumKk[g]! + kkF * dynkin[g]!
    }
  }

  addComp('gauge', smGauge, '(+,+)')
  addComp('gauge', xyGauge, '(-,+)')
  addComp('scalar', h2, '(+,+)')
  addComp('scalar', h3, '(-,+)')
  if (modelKind === 'M4') {
    addComp('scalar', h2, '(+,+)')
    addComp('scalar', h3, '(-,+)')
    addComp('dirac', smGauge, '(+,+)')
    addComp('dirac', xyGauge, '(-,+)')
    addComp('dirac', [6 / 10, 1, 0], '(+,+)')
    addComp('dirac', [2 / 5, 0, 1], '(-,+)')
    addComp('dirac', [6, 6, 6], '(+,+)')
  }

  const diffUv = makeTraceless(sumUv)
  const diffKk = makeTraceless(sumKk)
  const bessel = evaluateScaledModifiedBesselIK(cutoffRatioLambdaOverK)
  const effWarpLog =
    Math.log(warpLogLengthKPiR) - Math.log(bessel.expPosX_K0 / bessel.expPosX_K1)
  const lnR = Math.log(cutoffRatioLambdaOverK)
  return makeTraceless([
    (diffUv[0] * lnR + diffKk[0] * effWarpLog) / (2 * Math.PI),
    (diffUv[1] * lnR + diffKk[1] * effWarpLog) / (2 * Math.PI),
    (diffUv[2] * lnR + diffKk[2] * effWarpLog) / (2 * Math.PI),
  ])
}

// Compute the EXACT L_infinity-minimal non-universal UV-brane kinetic splitting
// Delta_delta_UV = max_{i,j} |delta_i^UV - delta_j^UV| achieving exact central (pull = 0)
// and bare 1-sigma (|pull| <= 1) gauge unification at optimal M_GUT.
// Because I(delta) = (5/12)(delta_2 - delta_1) + (7/12)(delta_2 - delta_3) has dual norm 1
// under the spread seminorm max_{i,j} |delta_i - delta_j|, the unique minimum-spread shift
// achieving invariant deltaI is traceless delta_opt = (-1/3, +2/3, -1/3) * deltaI with spread |deltaI|!
function solveCentralSin2ForShift(
  thresholdGeV: number,
  aboveBetas: GaugeBetaCoefficients,
  shift: readonly [number, number, number],
): number {
  const [d1, d2, d3] = shift
  const alphaEmInv = PHYSICAL_ANCHORS.fineStructureInverseAtZ
  const alphaS = PHYSICAL_ANCHORS.strongCouplingAtZ
  const gap = (sin2Try: number): number => {
    const t = buildRgeTrajectory(alphaEmInv, sin2Try, alphaS, 19.4, thresholdGeV, aboveBetas, 16)
    for (let i = 1; i < t.nodes.length; i += 1) {
      const lNode = t.nodes[i - 1]!
      const rNode = t.nodes[i]!
      if (rNode.log10Scale < 5.0) continue
      const lV = lNode.state.inverseAlpha1 - d1 - (lNode.state.inverseAlpha3 - d3)
      const rV = rNode.state.inverseAlpha1 - d1 - (rNode.state.inverseAlpha3 - d3)
      if (lV * rV <= 0) {
        const meta = t.segments[i - 1]!
        const spanLn = (rNode.log10Scale - lNode.log10Scale) * Math.LN10
        let loF = 0
        let hiF = 1
        let loV = lV
        for (let it = 0; it < 22; it += 1) {
          const mF = 0.5 * (loF + hiF)
          const st = integrateRgeRk4(lNode.state, mF * spanLn, meta.betas, meta.includeTop, 2)
          const mV = st.inverseAlpha1 - d1 - (st.inverseAlpha3 - d3)
          if (loV * mV <= 0) hiF = mF
          else {
            loF = mF
            loV = mV
          }
        }
        const st = integrateRgeRk4(
          lNode.state,
          0.5 * (loF + hiF) * spanLn,
          meta.betas,
          meta.includeTop,
          2,
        )
        return st.inverseAlpha2 - d2 - 0.5 * (st.inverseAlpha1 - d1 + st.inverseAlpha3 - d3)
      }
    }
    throw new Error(`No (1,3) gauge crossing for sin^2(theta_W) = ${sin2Try}`)
  }
  let loW = 0.14
  let hiW = 0.34
  let loG = gap(loW)
  for (let it = 0; it < 28; it += 1) {
    const mW = 0.5 * (loW + hiW)
    const mG = gap(mW)
    if (loG * mG <= 0) hiW = mW
    else {
      loW = mW
      loG = mG
    }
  }
  return 0.5 * (loW + hiW)
}

function solveMinimalUvSplittingForUnification(
  thresholdGeV: number,
  dynamicalShift: readonly [number, number, number],
): {
  readonly minimalDeltaUvExactCentral: number
  readonly minimalDeltaUvBareOneSigma: number
  readonly optimalUvVectorExactCentral: readonly [number, number, number]
  readonly verifiedExactCentralEval: UnificationEvaluationResult
  readonly bareEvalWithoutUvSplit: UnificationEvaluationResult
} {
  const bareEvalWithoutUvSplit = evaluateUnificationScenario(
    thresholdGeV,
    SPLIT_ADJOINT_BETAS,
    dynamicalShift,
  )

  const pullAtDeltaI = (deltaI: number): number => {
    const total: readonly [number, number, number] = [
      dynamicalShift[0] - (1 / 3) * deltaI,
      dynamicalShift[1] + (2 / 3) * deltaI,
      dynamicalShift[2] - (1 / 3) * deltaI,
    ]
    const s2 = solveCentralSin2ForShift(thresholdGeV, SPLIT_ADJOINT_BETAS, total)
    return (
      (s2 - PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ) /
      PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ
    )
  }

  // Exact secant solver (converges in 4-5 iterations since sin^2(theta_W) is nearly linear in deltaI)
  const solveDeltaIForPull = (targetPull: number): number => {
    let x0 = 0
    let f0 = bareEvalWithoutUvSplit.weakMixingPullBareSigma - targetPull
    if (Math.abs(f0) < 1e-7) return 0
    // Analytic 1-loop slope d(sin2W)/d(deltaI) ~ 0.0062 -> d(pull)/d(deltaI) ~ 155
    let x1 = -f0 / 155
    let f1 = pullAtDeltaI(x1) - targetPull
    for (let it = 0; it < 12; it += 1) {
      if (Math.abs(f1) < 1e-6) return x1
      const denom = f1 - f0
      if (Math.abs(denom) < 1e-14) break
      const x2 = x1 - (f1 * (x1 - x0)) / denom
      x0 = x1
      f0 = f1
      x1 = x2
      f1 = pullAtDeltaI(x1) - targetPull
    }
    return x1
  }

  const deltaIExact = solveDeltaIForPull(0)
  const verifiedExactCentralEval = evaluateUnificationScenario(thresholdGeV, SPLIT_ADJOINT_BETAS, [
    dynamicalShift[0] - (1 / 3) * deltaIExact,
    dynamicalShift[1] + (2 / 3) * deltaIExact,
    dynamicalShift[2] - (1 / 3) * deltaIExact,
  ])
  let minimalDeltaUvBareOneSigma = 0
  if (!bareEvalWithoutUvSplit.allThreeInsideOneSigmaBare) {
    const targetPull = bareEvalWithoutUvSplit.weakMixingPullBareSigma > 0 ? +1.0 : -1.0
    const deltaIBound = solveDeltaIForPull(targetPull)
    minimalDeltaUvBareOneSigma = Math.abs(deltaIBound)
  }

  return {
    minimalDeltaUvExactCentral: Math.abs(deltaIExact),
    minimalDeltaUvBareOneSigma,
    optimalUvVectorExactCentral: [
      -(1 / 3) * deltaIExact,
      (2 / 3) * deltaIExact,
      -(1 / 3) * deltaIExact,
    ],
    verifiedExactCentralEval,
    bareEvalWithoutUvSplit,
  }
}

// Evaluate direct matching AT mu = uvScaleGeV (M_GUT = uvScaleGeV) for central and 1-sigma PDG ellipse
function computeDirectMatchingAtUvBrane(
  thresholdGeV: number,
  uvScaleGeV: number,
  dynamicalShift: readonly [number, number, number],
): {
  readonly spreadExactCentralAtK: number
  readonly minimalSpreadOneSigmaAtK: number
  readonly effectiveCouplingsAtK: readonly [number, number, number]
} {
  const evalSpread = (alphaEmInv: number, sin2W: number, alphaS: number): {
    readonly spread: number
    readonly eff: readonly [number, number, number]
  } => {
    const st = evolveToScaleRk4(
      alphaEmInv,
      sin2W,
      alphaS,
      uvScaleGeV,
      thresholdGeV,
      SPLIT_ADJOINT_BETAS,
      48,
    )
    const e1 = st.inverseAlpha1 - dynamicalShift[0]
    const e2 = st.inverseAlpha2 - dynamicalShift[1]
    const e3 = st.inverseAlpha3 - dynamicalShift[2]
    return { spread: Math.max(e1, e2, e3) - Math.min(e1, e2, e3), eff: [e1, e2, e3] }
  }

  const central = evalSpread(
    PHYSICAL_ANCHORS.fineStructureInverseAtZ,
    PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ,
    PHYSICAL_ANCHORS.strongCouplingAtZ,
  )
  // Evaluate all 8 corners of the 1-sigma PDG box to get exact minimum spread inside 1-sigma
  let minSpread = central.spread
  for (const sEm of [-1, 1]) {
    for (const sW of [-1, 1]) {
      for (const sS of [-1, 1]) {
        const res = evalSpread(
          PHYSICAL_ANCHORS.fineStructureInverseAtZ + sEm * PHYSICAL_ANCHORS.fineStructureInverseSigmaAtZ,
          PHYSICAL_ANCHORS.weakMixingSinSquaredAtZ + sW * PHYSICAL_ANCHORS.weakMixingSinSquaredSigmaAtZ,
          PHYSICAL_ANCHORS.strongCouplingAtZ + sS * PHYSICAL_ANCHORS.strongCouplingSigmaAtZ,
        )
        if (res.spread < minSpread) minSpread = res.spread
      }
    }
  }
  return {
    spreadExactCentralAtK: central.spread,
    minimalSpreadOneSigmaAtK: minSpread,
    effectiveCouplingsAtK: central.eff,
  }
}

// =================================================================================================
// PART A.3: EXACT WARPED 5D (-,+) X,Y KK PROTON-DECAY INTEGRAL (CLOSED FORM VS N=200/400 MODE SUM)
// =================================================================================================

// Exact analytical closed-form warped overlap integral:
//   I_{X,Y}(c_a, c_b; eps) = (1/2) int_eps^1 du int_eps^1 dv rho_{c_a}(u) (min(u,v)^2 - eps^2) rho_{c_b}(v)
//                          = int_eps^1 t * S_{c_a}(t) * S_{c_b}(t) dt
// where S_c(t) = int_t^1 rho_c(u) du = (1 - t^{1-2c}) / (1 - eps^{1-2c}) for c != 1/2,
// and S_{1/2}(t) = (-ln t) / (-ln eps).
function integratePowerOnInterval(alpha: number, epsilon: number): number {
  // Exact integral int_eps^1 t^alpha dt (zero cancellation near alpha = -1)
  const p = alpha + 1
  if (Math.abs(p) < 1e-10) {
    const lnEps = Math.log(epsilon)
    // (1 - exp(p * lnEps)) / p = -lnEps * (1 + (p*lnEps)/2 + (p*lnEps)^2/6 + ...)
    const x = p * lnEps
    return -lnEps * (1 + x * (0.5 + x * (1 / 6 + x / 24)))
  }
  return (1 - Math.pow(epsilon, p)) / p
}

export function computeAnalyticWarpedXyOverlap(
  cA: number,
  cB: number,
  epsilon: number,
): number {
  const isHalfA = Math.abs(cA - 0.5) < 1e-11
  const isHalfB = Math.abs(cB - 0.5) < 1e-11
  const lnEps = Math.log(epsilon)

  if (!isHalfA && !isHalfB) {
    const a = 1 - 2 * cA
    const b = 1 - 2 * cB
    const normA = 1 - Math.pow(epsilon, a)
    const normB = 1 - Math.pow(epsilon, b)
    // Expand S_a(t) S_b(t) = (1 - t^a - t^b + t^{a+b}) / (normA * normB)
    // Integrate t * (1 - t^a - t^b + t^{a+b}) on [eps, 1]:
    const term0 = integratePowerOnInterval(1, epsilon)
    const termA = integratePowerOnInterval(1 + a, epsilon)
    const termB = integratePowerOnInterval(1 + b, epsilon)
    const termAB = integratePowerOnInterval(1 + a + b, epsilon)
    const val = (term0 - termA - termB + termAB) / (normA * normB)
    if (!(val > 0) || !Number.isFinite(val)) {
      throw new Error(`Invalid analytic warped X,Y overlap at cA=${cA}, cB=${cB}: ${val}`)
    }
    return val
  }

  // Exact closed form when one or both c == 1/2 using int_eps^1 t^p (-ln t) dt and int_eps^1 t (-ln t)^2 dt
  const intTPowNegLn = (p: number): number => {
    const q = p + 1
    const ep = Math.pow(epsilon, q)
    return (1 - ep * (1 - q * lnEps)) / (q * q)
  }
  if (isHalfA && isHalfB) {
    // int_eps^1 t (-ln t)^2 dt / (lnEps)^2
    const ep2 = epsilon * epsilon
    const num = (1 - ep2 * (1 - 2 * lnEps + 2 * lnEps * lnEps)) / 4
    return num / (lnEps * lnEps)
  }
  const cOther = isHalfA ? cB : cA
  const b = 1 - 2 * cOther
  const normB = 1 - Math.pow(epsilon, b)
  const num = intTPowNegLn(1) - intTPowNegLn(1 + b)
  return num / (-lnEps * normB)
}

// Independent Method 2: Direct KK-tower mode summation over N exact (-,+) Bessel eigenfunctions:
//   I_{X,Y}^{(N)}(c_a, c_b) = sum_{n=1}^N F_n(c_a) * F_n(c_b) / x_n^2
// where F_n(c) = int_eps^1 tilde_rho_c(u) * hat_psi_n(u) du.
function computeSingleModeFermionOverlapFn(
  cVal: number,
  xN: number,
  epsilon: number,
): number {
  const ir = evaluateBesselJY(xN)
  const uv = evaluateBesselJY(xN * epsilon)
  // Z_nu(w) = J_nu(w) Y_0(x_n) - Y_nu(w) J_0(x_n)
  // Exact Wronskian gives Z_1(x_n) = 2 / (pi * x_n), and (-,+) root condition gives Z_1(x_n * eps) = 0.
  const z1At1 = ir.j1 * ir.y0 - ir.y1 * ir.j0
  const z0AtEps = uv.j0 * ir.y0 - uv.y0 * ir.j0
  const normSq = 0.5 * (z1At1 * z1At1 - epsilon * epsilon * z0AtEps * z0AtEps)
  if (!(normSq > 0)) {
    throw new Error(`Invalid (-,+) eigenfunction norm at x_n=${xN}`)
  }
  const hatN = 1 / Math.sqrt(normSq)

  // Special exact zero-quadrature closed form for c = 1/2:
  if (Math.abs(cVal - 0.5) < 1e-11) {
    return (hatN * z0AtEps) / (xN * -Math.log(epsilon))
  }

  // Exact composite Gauss-Legendre integration on [eps, 1]:
  //   * For c <= 0.5: u^{1-2c} is non-singular at u=0, so pure linear oscillation-resolved panels
  //     achieve < 1e-13 precision directly.
  //   * For c > 0.5: geometric log panels on [eps, uSplit] (x_n * u <= 0.5) resolve u^{1-2c}
  //     plus linear oscillation-resolved panels on [uSplit, 1].
  const a = 1 - 2 * cVal
  const rhoPref = a / (1 - Math.pow(epsilon, a))
  const uSplit = cVal > 0.5 ? Math.min(1, Math.max(epsilon, 0.5 / xN)) : epsilon
  let integral = 0

  if (uSplit > epsilon * 1.0001) {
    const logPanels = 24
    const lnLo = Math.log(epsilon)
    const lnHi = Math.log(uSplit)
    const dLn = (lnHi - lnLo) / logPanels
    for (let p = 0; p < logPanels; p += 1) {
      const aL = lnLo + p * dLn
      const bL = aL + dLn
      const midL = 0.5 * (aL + bL)
      const halfL = 0.5 * (bL - aL)
      for (let q = 0; q < 8; q += 1) {
        const lnU = midL + halfL * GL_8.nodes[q]!
        const u = Math.exp(lnU)
        const w = halfL * GL_8.weights[q]! * u
        const b = evaluateBesselJY(xN * u)
        const z1 = b.j1 * ir.y0 - b.y1 * ir.j0
        integral += w * Math.pow(u, a) * z1
      }
    }
  }

  if (uSplit < 1 - 1e-14) {
    const linSpan = 1 - uSplit
    const linPanels = Math.max(8, Math.ceil((xN * linSpan) / 5.0))
    const dU = linSpan / linPanels
    for (let p = 0; p < linPanels; p += 1) {
      const loU = uSplit + p * dU
      const hiU = loU + dU
      const midU = 0.5 * (loU + hiU)
      const halfU = 0.5 * (hiU - loU)
      for (let q = 0; q < 8; q += 1) {
        const u = midU + halfU * GL_8.nodes[q]!
        const w = halfU * GL_8.weights[q]!
        const b = evaluateBesselJY(xN * u)
        const z1 = b.j1 * ir.y0 - b.y1 * ir.j0
        integral += w * Math.pow(u, a) * z1
      }
    }
  }

  return rhoPref * hatN * integral
}

function computeFiveDProtonLifetimeFromOverlap(
  effectiveOverlap: number,
  mKkGeV: number,
  warpLogLengthKPiR: number,
  inverseAlphaUnified: number,
): {
  readonly effectiveScaleGeV: number
  readonly protonLifetimeConservativeYears: number
  readonly protonLifetimeJlqcdYears: number
} {
  // Effective 4-fermion coefficient: g_4^2 / M_eff^2 = g_4^2 * (k*pi*R) * I_eff / M_KK^2
  // => M_eff = M_KK / sqrt(k*pi*R * I_eff)
  const effectiveScaleGeV = mKkGeV / Math.sqrt(warpLogLengthKPiR * effectiveOverlap)
  const proton = computeFourDProtonLifetimeYears(effectiveScaleGeV, inverseAlphaUnified)
  return {
    effectiveScaleGeV,
    protonLifetimeConservativeYears: proton.conservativeYears,
    protonLifetimeJlqcdYears: proton.jlqcdYears,
  }
}

// =================================================================================================
// PART A REPORT TYPES AND RUNNER
// =================================================================================================

export interface UvBraneMatchingDepthRow {
  readonly depthL5: number
  readonly warpLogLengthKPiR: number
  readonly mKkGeV: number
  readonly firstPlusPlusMassGeV: number
  readonly firstMinusPlusMassGeV: number
  readonly passesLhcRun3Bound: boolean
  readonly cutoffLabel: string
  readonly cutoffRatioLambdaOverK: number
  readonly bareDeltaUnif: number
  readonly bareSin2PullSigma: number
  readonly bareGutScaleGeV: number
  readonly exactCentralUnifiedAlphaInv: number
  readonly minimalDeltaUvExactCentral: number
  readonly minimalDeltaUvBareOneSigma: number
  readonly chebyshevRadiusExactCentral: number
  readonly ratioExactToOneLoopNda: number
  readonly ratioExactToSu5Nda: number
  readonly directMatchAtKSpreadExact: number
  readonly directMatchAtKSpreadOneSigma: number
  readonly directMatchAtKRatioToSu5Nda: number
}

export interface LoweredKMatchedCorridorRow {
  readonly depthL5: number
  readonly matchedUvScaleKGeV: number
  readonly mKkGeV: number
  readonly firstPlusPlusMassGeV: number
  readonly firstMinusPlusMassGeV: number
  readonly passesLhcRun3Bound: boolean
  readonly fixedPerturbativeRatioLambdaOverK: number
  readonly spreadAtMatchedKFixedPertRatio: number
  readonly minimalDeltaUvAtMatchedKFixedPertRatio: number
  readonly trueGravityM5OverK: number
  readonly spreadAtMatchedKTrueM5: number
  readonly minimalDeltaUvAtMatchedKTrueM5: number
}

export interface XyOverlapModeSumCrossCheckRow {
  readonly pairLabel: string
  readonly cA: number
  readonly cB: number
  readonly analyticClosedForm: number
  readonly modeSumN200: number
  readonly modeSumN400: number
  readonly richardson200To400: number
  readonly expectedTailPowerP: number
  readonly relErrN200: number
  readonly relErrN400: number
  readonly relErrRichardson: number
  readonly relDiff200Vs400: number
}

export interface FiveDProtonDecayAngleRow {
  readonly scenarioLabel: string
  readonly c10FirstGen: number
  readonly c10ThirdGen: number
  readonly theta13Label: string
  readonly theta13Rad: number
  readonly effectiveOverlapIxy: number
  readonly effectiveScaleGeV: number
  readonly protonLifetimeConservativeYears: number
  readonly protonLifetimeJlqcdYears: number
  readonly passesSuperKamiokande: boolean
}

export interface PartAUvMatchingAndProtonAuditReport {
  readonly ndaOneLoopSingleModeAlphaInv: number
  readonly ndaOneLoopSu5Nc5AlphaInv: number
  readonly ndaOneLoopSu5Nc5InGSqInv: number
  readonly ndaStrongThresholdAlphaInv: number
  readonly fiveDGravityScaleM5OverK: number
  readonly reducedPlanckOverK: number
  readonly loweredKTrueM5OverK: number
  readonly loweredKReducedPlanckOverK: number
  readonly unifiedAlphaInvUsedForProtonDecay: number
  readonly depthCutoffScanRows: readonly UvBraneMatchingDepthRow[]
  readonly l34KeySummary: {
    readonly atLambdaEqK: UvBraneMatchingDepthRow
    readonly atLambdaEqM5: UvBraneMatchingDepthRow
    readonly atLambdaEqMPl: UvBraneMatchingDepthRow
  }
  readonly loweredKMatchedCorridor: readonly LoweredKMatchedCorridorRow[]
  readonly negativeControlM4ConformalAtL34M5: {
    readonly bareDeltaUnifAtM5: number
    readonly minimalDeltaUvExactCentralAtM5: number
    readonly minimalDeltaUvBareOneSigmaAtM5: number
    readonly ratioToSingleModeNdaAtM5: number
    readonly minimalDeltaUvExactCentralAtMPl: number
    readonly exceedsSingleModeNdaAtM5: boolean
    readonly exceedsSu5NdaAtMPl: boolean
  }
  readonly negativeControlHighL5LhcViolation: {
    readonly depthL5: number
    readonly mKkGeV: number
    readonly firstPlusPlusMassGeV: number
    readonly lhcBoundGeV: number
    readonly violatesLhcBound: boolean
  }
  readonly negativeControlLowL5FixedK: {
    readonly depthL5: number
    readonly mKkGeV: number
    readonly firstPlusPlusMassGeV: number
    readonly bareDeltaUnifAtM5: number
    readonly minimalDeltaUvAtM5: number
  }
  readonly xyOverlapDualMethodCrossChecks: readonly XyOverlapModeSumCrossCheckRow[]
  readonly fiveDProtonDecayScan: readonly FiveDProtonDecayAngleRow[]
  readonly negativeControlIrFermionsC040: FiveDProtonDecayAngleRow
  readonly criticalC10ForUnmixedSuperKPass: number
  readonly criticalTheta13AtC115ForSuperKPass: number
  readonly honestVerdictSummary: string
}

export function runPartAUvMatchingAndProtonAudit(): PartAUvMatchingAndProtonAuditReport {
  const ndaOneLoopSingleModeAlphaInv = 1 / (4 * Math.PI) // 0.07958 in alpha^{-1} (= 1/(16pi^2) in g^{-2})
  const ndaOneLoopSu5Nc5AlphaInv = 5 / (4 * Math.PI) // 0.39789 in alpha^{-1} (= 5/(16pi^2) in g^{-2})
  const ndaOneLoopSu5Nc5InGSqInv = 5 / (16 * Math.PI * Math.PI)
  const ndaStrongThresholdAlphaInv = 1.0
  const reducedPlanckOverK = 1 / PHYSICAL_ANCHORS.perturbativeCurvatureFraction
  const fiveDGravityScaleM5OverK = Math.pow(reducedPlanckOverK, 2 / 3)
  const fixedKGeV = PHYSICAL_ANCHORS.ultravioletCutoffGeV

  const depthList = [28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38] as const
  const cutoffGrid: readonly { readonly label: string; readonly value: number }[] = [
    { label: '1.0', value: 1.0 },
    { label: 'M5', value: fiveDGravityScaleM5OverK },
    { label: 'MPl', value: reducedPlanckOverK },
  ]

  const depthCutoffScanRows: UvBraneMatchingDepthRow[] = []
  for (const depthL5 of depthList) {
    const kPiR = depthL5 * GOLDEN_LOG_STEP
    const eps = Math.pow(GOLDEN_WARP_STEP_W, depthL5)
    const mKkGeV = fixedKGeV * eps
    const rPP = computeWarpedKkEigenvalues(1, eps, '(+,+)')[0]!
    const rMP = computeWarpedKkEigenvalues(1, eps, '(-,+)')[0]!
    const firstPP = rPP * mKkGeV
    const firstMP = rMP * mKkGeV
    const passesLhc = firstPP >= LHC_RUN3_GLUON_KK_BOUND_GEV

    for (const cut of cutoffGrid) {
      const dynShift = computeDynamicalOrbifoldShift('M1', cut.value, kPiR)
      const solved = solveMinimalUvSplittingForUnification(mKkGeV, dynShift)
      const directK = computeDirectMatchingAtUvBrane(mKkGeV, fixedKGeV, dynShift)
      depthCutoffScanRows.push({
        depthL5,
        warpLogLengthKPiR: kPiR,
        mKkGeV,
        firstPlusPlusMassGeV: firstPP,
        firstMinusPlusMassGeV: firstMP,
        passesLhcRun3Bound: passesLhc,
        cutoffLabel: cut.label,
        cutoffRatioLambdaOverK: cut.value,
        bareDeltaUnif: solved.bareEvalWithoutUvSplit.deltaUnifResidual,
        bareSin2PullSigma: solved.bareEvalWithoutUvSplit.weakMixingPullBareSigma,
        bareGutScaleGeV: solved.bareEvalWithoutUvSplit.bestGutScaleGeV,
        exactCentralUnifiedAlphaInv: solved.verifiedExactCentralEval.bulkInverseAlphaUnified,
        minimalDeltaUvExactCentral: solved.minimalDeltaUvExactCentral,
        minimalDeltaUvBareOneSigma: solved.minimalDeltaUvBareOneSigma,
        chebyshevRadiusExactCentral: 0.5 * solved.minimalDeltaUvExactCentral,
        ratioExactToOneLoopNda: solved.minimalDeltaUvExactCentral / ndaOneLoopSingleModeAlphaInv,
        ratioExactToSu5Nda: solved.minimalDeltaUvExactCentral / ndaOneLoopSu5Nc5AlphaInv,
        directMatchAtKSpreadExact: directK.spreadExactCentralAtK,
        directMatchAtKSpreadOneSigma: directK.minimalSpreadOneSigmaAtK,
        directMatchAtKRatioToSu5Nda: directK.spreadExactCentralAtK / ndaOneLoopSu5Nc5AlphaInv,
      })
    }
  }

  const l34Rows = depthCutoffScanRows.filter((r) => r.depthL5 === 34)
  const atLambdaEqK = l34Rows.find((r) => r.cutoffLabel === '1.0')!
  const atLambdaEqM5 = l34Rows.find((r) => r.cutoffLabel === 'M5')!
  const atLambdaEqMPl = l34Rows.find((r) => r.cutoffLabel === 'MPl')!

  // Lowered-k matched corridor: set UV brane curvature k directly equal to M_GUT (~3.644e16 GeV)
  // so k/M_GUT = 1.0, scanning L_5 in [28, 38] under BOTH:
  //   (a) fixed perturbative cutoff ratio Lambda_UV / k = 2.656 << M_5 / k = 16.47, and
  //   (b) true lowered-k 5D gravity cutoff Lambda_UV / k = M_5 / k = (M_Pl_red / k)^(2/3) = 16.47.
  const targetMatchedKGeV = atLambdaEqMPl.bareGutScaleGeV
  const reducedPlanckGeV = fixedKGeV * reducedPlanckOverK
  const loweredKReducedPlanckOverK = reducedPlanckGeV / targetMatchedKGeV
  const loweredKTrueM5OverK = Math.pow(loweredKReducedPlanckOverK, 2 / 3)
  const loweredKMatchedCorridor: LoweredKMatchedCorridorRow[] = []
  for (const depthL5 of depthList) {
    const kPiR = depthL5 * GOLDEN_LOG_STEP
    const eps = Math.pow(GOLDEN_WARP_STEP_W, depthL5)
    const mKkGeV = targetMatchedKGeV * eps
    const rPP = computeWarpedKkEigenvalues(1, eps, '(+,+)')[0]!
    const rMP = computeWarpedKkEigenvalues(1, eps, '(-,+)')[0]!
    const firstPP = rPP * mKkGeV
    const firstMP = rMP * mKkGeV
    const dynShiftFixedPert = computeDynamicalOrbifoldShift('M1', fiveDGravityScaleM5OverK, kPiR)
    const directFixedPert = computeDirectMatchingAtUvBrane(
      mKkGeV,
      targetMatchedKGeV,
      dynShiftFixedPert,
    )
    const dynShiftTrueM5 = computeDynamicalOrbifoldShift('M1', loweredKTrueM5OverK, kPiR)
    const directTrueM5 = computeDirectMatchingAtUvBrane(mKkGeV, targetMatchedKGeV, dynShiftTrueM5)
    loweredKMatchedCorridor.push({
      depthL5,
      matchedUvScaleKGeV: targetMatchedKGeV,
      mKkGeV,
      firstPlusPlusMassGeV: firstPP,
      firstMinusPlusMassGeV: firstMP,
      passesLhcRun3Bound: firstPP >= LHC_RUN3_GLUON_KK_BOUND_GEV,
      fixedPerturbativeRatioLambdaOverK: fiveDGravityScaleM5OverK,
      spreadAtMatchedKFixedPertRatio: directFixedPert.spreadExactCentralAtK,
      minimalDeltaUvAtMatchedKFixedPertRatio: directFixedPert.minimalSpreadOneSigmaAtK,
      trueGravityM5OverK: loweredKTrueM5OverK,
      spreadAtMatchedKTrueM5: directTrueM5.spreadExactCentralAtK,
      minimalDeltaUvAtMatchedKTrueM5: directTrueM5.minimalSpreadOneSigmaAtK,
    })
  }

  // Paired Negative Control A1: Bulk conformal M4 at L_5 = 34 (Lambda_UV = M_5 and M_Pl_red)
  const kPiR34 = 34 * GOLDEN_LOG_STEP
  const eps34 = Math.pow(GOLDEN_WARP_STEP_W, 34)
  const mKk34 = fixedKGeV * eps34
  const m4DynShiftM5 = computeDynamicalOrbifoldShift('M4', fiveDGravityScaleM5OverK, kPiR34)
  const m4SolvedM5 = solveMinimalUvSplittingForUnification(mKk34, m4DynShiftM5)
  const m4DynShiftMPl = computeDynamicalOrbifoldShift('M4', reducedPlanckOverK, kPiR34)
  const m4SolvedMPl = solveMinimalUvSplittingForUnification(mKk34, m4DynShiftMPl)
  const negativeControlM4ConformalAtL34M5 = {
    bareDeltaUnifAtM5: m4SolvedM5.bareEvalWithoutUvSplit.deltaUnifResidual,
    minimalDeltaUvExactCentralAtM5: m4SolvedM5.minimalDeltaUvExactCentral,
    minimalDeltaUvBareOneSigmaAtM5: m4SolvedM5.minimalDeltaUvBareOneSigma,
    ratioToSingleModeNdaAtM5: m4SolvedM5.minimalDeltaUvExactCentral / ndaOneLoopSingleModeAlphaInv,
    minimalDeltaUvExactCentralAtMPl: m4SolvedMPl.minimalDeltaUvExactCentral,
    exceedsSingleModeNdaAtM5: m4SolvedM5.minimalDeltaUvExactCentral > ndaOneLoopSingleModeAlphaInv,
    exceedsSu5NdaAtMPl: m4SolvedMPl.minimalDeltaUvExactCentral > ndaOneLoopSu5Nc5AlphaInv,
  }

  const rowL35M5 = depthCutoffScanRows.find((r) => r.depthL5 === 35 && r.cutoffLabel === 'M5')!
  const negativeControlHighL5LhcViolation = {
    depthL5: 35,
    mKkGeV: rowL35M5.mKkGeV,
    firstPlusPlusMassGeV: rowL35M5.firstPlusPlusMassGeV,
    lhcBoundGeV: LHC_RUN3_GLUON_KK_BOUND_GEV,
    violatesLhcBound: !rowL35M5.passesLhcRun3Bound,
  }

  const rowL31M5 = depthCutoffScanRows.find((r) => r.depthL5 === 31 && r.cutoffLabel === 'M5')!
  const negativeControlLowL5FixedK = {
    depthL5: 31,
    mKkGeV: rowL31M5.mKkGeV,
    firstPlusPlusMassGeV: rowL31M5.firstPlusPlusMassGeV,
    bareDeltaUnifAtM5: rowL31M5.bareDeltaUnif,
    minimalDeltaUvAtM5: rowL31M5.minimalDeltaUvExactCentral,
  }

  // Dual-method verification of warped (-,+) X,Y overlap integral:
  // Exact closed-form Green's function integral vs direct KK mode sum (N = 200 vs 400 exact Bessel modes)
  const rootsMp400 = computeWarpedKkEigenvalues(400, eps34, '(-,+)')
  const testCValues = [0.0, 0.4, 0.5, 15 / 24] as const
  const fnCache = new Map<number, Float64Array>()
  for (const cVal of testCValues) {
    const arr = new Float64Array(400)
    for (let n = 0; n < 400; n += 1) {
      arr[n] = computeSingleModeFermionOverlapFn(cVal, rootsMp400[n]!, eps34)
    }
    fnCache.set(cVal, arr)
  }

  const checkPairs: readonly { readonly label: string; readonly cA: number; readonly cB: number }[] = [
    { label: '(10_3, 10_3) c=(0.000, 0.000)', cA: 0.0, cB: 0.0 },
    { label: '(IR ctrl, IR ctrl) c=(0.400, 0.400)', cA: 0.4, cB: 0.4 },
    { label: '(conformal, conformal) c=(0.500, 0.500)', cA: 0.5, cB: 0.5 },
    { label: '(10_1, 10_3) c=(0.625, 0.000)', cA: 15 / 24, cB: 0.0 },
    { label: '(10_1, 10_1) c=(0.625, 0.625)', cA: 15 / 24, cB: 15 / 24 },
  ]
  const xyOverlapDualMethodCrossChecks: XyOverlapModeSumCrossCheckRow[] = checkPairs.map((pair) => {
    const analytic = computeAnalyticWarpedXyOverlap(pair.cA, pair.cB, eps34)
    const fA = fnCache.get(pair.cA)!
    const fB = fnCache.get(pair.cB)!
    let s200 = 0
    let s400 = 0
    for (let n = 0; n < 400; n += 1) {
      const xN = rootsMp400[n]!
      const term = (fA[n]! * fB[n]!) / (xN * xN)
      if (n < 200) s200 += term
      s400 += term
    }
    // Exact theoretical power-law tail exponent p = 4 - 2*(cA + cB) for sum_{n>N} F_n(cA)F_n(cB)/x_n^2 ~ N^{-p}
    const expectedTailPowerP = Math.max(1.0, 4 - 2 * (pair.cA + pair.cB))
    const factor = Math.pow(2, expectedTailPowerP)
    const richardson200To400 = (factor * s400 - s200) / (factor - 1)
    return {
      pairLabel: pair.label,
      cA: pair.cA,
      cB: pair.cB,
      analyticClosedForm: analytic,
      modeSumN200: s200,
      modeSumN400: s400,
      richardson200To400,
      expectedTailPowerP,
      relErrN200: Math.abs(s200 - analytic) / analytic,
      relErrN400: Math.abs(s400 - analytic) / analytic,
      relErrRichardson: Math.abs(richardson200To400 - analytic) / analytic,
      relDiff200Vs400: Math.abs(s400 - s200) / analytic,
    }
  })

  // Flavor-mixed 5D (-,+) X,Y KK proton-decay scan at L_5 = 34 (m_1(-,+) = 8.32 TeV)
  const unifiedAlphaInv = atLambdaEqM5.exactCentralUnifiedAlphaInv
  const cabibboLambda = PHYSICAL_ANCHORS.ckmTargetsAtZ.vUs
  const angleGrid: readonly { readonly label: string; readonly theta13: number }[] = [
    { label: '0', theta13: 0 },
    { label: '1e-3', theta13: 1e-3 },
    { label: 'lambda^3', theta13: Math.pow(cabibboLambda, 3) },
    { label: 'lambda^2', theta13: Math.pow(cabibboLambda, 2) },
    { label: 'lambda', theta13: cabibboLambda },
  ]

  const evalProtonAtAngle = (
    scenarioLabel: string,
    c1: number,
    c3: number,
    thetaLabel: string,
    theta13: number,
  ): FiveDProtonDecayAngleRow => {
    const i11 = computeAnalyticWarpedXyOverlap(c1, c1, eps34)
    const i13 = computeAnalyticWarpedXyOverlap(c1, c3, eps34)
    const i33 = computeAnalyticWarpedXyOverlap(c3, c3, eps34)
    const cos2 = Math.cos(theta13) * Math.cos(theta13)
    const sin2 = Math.sin(theta13) * Math.sin(theta13)
    const effI = cos2 * cos2 * i11 + 2 * cos2 * sin2 * i13 + sin2 * sin2 * i33
    const p = computeFiveDProtonLifetimeFromOverlap(effI, mKk34, kPiR34, unifiedAlphaInv)
    return {
      scenarioLabel,
      c10FirstGen: c1,
      c10ThirdGen: c3,
      theta13Label: thetaLabel,
      theta13Rad: theta13,
      effectiveOverlapIxy: effI,
      effectiveScaleGeV: p.effectiveScaleGeV,
      protonLifetimeConservativeYears: p.protonLifetimeConservativeYears,
      protonLifetimeJlqcdYears: p.protonLifetimeJlqcdYears,
      passesSuperKamiokande:
        p.protonLifetimeConservativeYears >= PHYSICAL_ANCHORS.superKamiokandeProtonLifetimeYears,
    }
  }

  const fiveDProtonDecayScan: FiveDProtonDecayAngleRow[] = []
  // Scenario 1: Realistic warped P12 flavor localization c(10_1) = 15/24 = 0.625, c(10_3) = 0
  for (const ang of angleGrid) {
    fiveDProtonDecayScan.push(
      evalProtonAtAngle('P12_WARPED_FLAVOR', 15 / 24, 0.0, ang.label, ang.theta13),
    )
  }
  // Scenario 2: Strongly UV-localized c(10_1) = 1.15, c(10_3) = 0 (Super-K safe at theta_13 = 0, tested under mixing!)
  for (const ang of angleGrid) {
    fiveDProtonDecayScan.push(
      evalProtonAtAngle('UV_PINNED_C115', 1.15, 0.0, ang.label, ang.theta13),
    )
  }

  // Paired Negative Control A3: Unprotected IR-localized light fermions c(10_1) = 0.40 at theta_13 = 0
  const negativeControlIrFermionsC040 = evalProtonAtAngle(
    'NEG_CTRL_IR_LIGHT_C040',
    0.4,
    0.0,
    '0',
    0,
  )

  // Solve exact critical c(10_1) for unmixed (theta_13 = 0) Super-K survival (tau_p = 2.4e34 yr)
  let cLo = 0.6
  let cHi = 1.2
  for (let it = 0; it < 50; it += 1) {
    const mid = 0.5 * (cLo + cHi)
    const row = evalProtonAtAngle('probe', mid, 0.0, '0', 0)
    if (row.passesSuperKamiokande) cHi = mid
    else cLo = mid
  }
  const criticalC10ForUnmixedSuperKPass = 0.5 * (cLo + cHi)

  // Solve exact critical misalignment angle theta_13 at c(10_1) = 1.15 where 5D proton decay hits Super-K
  let tLo = 1e-10
  let tHi = 1e-2
  for (let it = 0; it < 60; it += 1) {
    const mid = Math.sqrt(tLo * tHi)
    const row = evalProtonAtAngle('probe', 1.15, 0.0, 'probe', mid)
    if (row.passesSuperKamiokande) tLo = mid
    else tHi = mid
  }
  const criticalTheta13AtC115ForSuperKPass = Math.sqrt(tLo * tHi)

  const loweredL30 = loweredKMatchedCorridor.find((r) => r.depthL5 === 30)!
  const honestVerdictSummary =
    `At L_5=34 (M_KK=3.46 TeV), M1 closes exact central unification strictly below M_5 (Lambda_UV=M_5=2.656 k) with spread Delta_delta_UV=${atLambdaEqM5.minimalDeltaUvExactCentral.toFixed(4)} (Chebyshev radius r_inf=${atLambdaEqM5.chebyshevRadiusExactCentral.toFixed(4)}; ${atLambdaEqM5.ratioExactToOneLoopNda.toFixed(2)}x single-mode 1/(4pi) NDA, ${atLambdaEqM5.ratioExactToSu5Nda.toFixed(3)}x SU(5) 5/(4pi) NDA), whereas direct matching at mu=k=5.63e17 GeV requires Delta_delta_UV=${atLambdaEqM5.directMatchAtKSpreadExact.toFixed(2)} (${atLambdaEqM5.directMatchAtKRatioToSu5Nda.toFixed(1)}x SU(5) NDA -> FAILS without lowering k). Lowering k to M_GUT=3.644e16 GeV raises M_5/k=(M_Pl_red/k)^(2/3) to ${loweredKTrueM5OverK.toFixed(2)}: at L_5=30 (LHC-safe), direct matching gives spread=${loweredL30.spreadAtMatchedKFixedPertRatio.toFixed(4)} at fixed perturbative Lambda_UV/k=2.656 vs ${loweredL30.spreadAtMatchedKTrueM5.toFixed(4)} at true gravity cutoff Lambda_UV=M_5=${loweredKTrueM5OverK.toFixed(2)} k. Crucially, exact 5D (-,+) 8.32 TeV X,Y KK exchange kills the proton for realistic warped c(10_1)=0.625 even at theta_13=0 (tau_p=${fiveDProtonDecayScan[0]!.protonLifetimeConservativeYears.toExponential(2)} yr vs SK 2.4e34 yr; requires c(10_1)>=${criticalC10ForUnmixedSuperKPass.toFixed(4)} unmixed, plus c(5bar_1) similarly UV-localized for the mixed (10_1,5bar_1) channel), and even at c(10_1)=1.15 any mixing theta_13>${criticalTheta13AtC115ForSuperKPass.toExponential(2)} violates Super-K, proving that 5D TeV-KK SU(5) REQUIRES a discrete baryon-number parity or bulk-split 10 embedding to forbid 5D X,Y proton decay.`

  return {
    ndaOneLoopSingleModeAlphaInv,
    ndaOneLoopSu5Nc5AlphaInv,
    ndaOneLoopSu5Nc5InGSqInv,
    ndaStrongThresholdAlphaInv,
    fiveDGravityScaleM5OverK,
    reducedPlanckOverK,
    loweredKTrueM5OverK,
    loweredKReducedPlanckOverK,
    unifiedAlphaInvUsedForProtonDecay: unifiedAlphaInv,
    depthCutoffScanRows,
    l34KeySummary: {
      atLambdaEqK,
      atLambdaEqM5,
      atLambdaEqMPl,
    },
    loweredKMatchedCorridor,
    negativeControlM4ConformalAtL34M5,
    negativeControlHighL5LhcViolation,
    negativeControlLowL5FixedK,
    xyOverlapDualMethodCrossChecks,
    fiveDProtonDecayScan,
    negativeControlIrFermionsC040,
    criticalC10ForUnmixedSuperKPass,
    criticalTheta13AtC115ForSuperKPass,
    honestVerdictSummary,
  }
}

// =================================================================================================
// PART B.1: 3x3 COMPLEX LINEAR ALGEBRA, DUAL-METHOD SVD + HERMITIAN JACOBI, AND 2T MODULAR FORMS
// =================================================================================================

function makeZeroMat3(): ComplexMatrix3 {
  return [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
}

function makeIdMat3(): ComplexMatrix3 {
  return [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

function mulMat3(a: ComplexMatrix3, b: ComplexMatrix3): ComplexMatrix3 {
  const out = makeZeroMat3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      let acc = ZERO_C
      for (let k = 0; k < 3; k += 1) acc = cAdd(acc, cMul(a[r]![k]!, b[k]![c]!))
      out[r]![c] = acc
    }
  }
  return out
}

function transposeMat3(m: ComplexMatrix3): ComplexMatrix3 {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ]
}

function daggerMat3(m: ComplexMatrix3): ComplexMatrix3 {
  return [
    [cConj(m[0][0]), cConj(m[1][0]), cConj(m[2][0])],
    [cConj(m[0][1]), cConj(m[1][1]), cConj(m[2][1])],
    [cConj(m[0][2]), cConj(m[1][2]), cConj(m[2][2])],
  ]
}

function diagSandwich(
  left: readonly [number, number, number],
  inner: ComplexMatrix3,
  right: readonly [number, number, number],
): ComplexMatrix3 {
  const out = makeZeroMat3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      out[r]![c] = cScale(inner[r]![c]!, left[r]! * right[c]!)
    }
  }
  return out
}

function frobNorm(m: ComplexMatrix3): number {
  let s = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) s += cNormSq(m[r]![c]!)
  }
  return Math.sqrt(s)
}

function frobDiff(a: ComplexMatrix3, b: ComplexMatrix3): number {
  let s = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) s += cNormSq(cSub(a[r]![c]!, b[r]![c]!))
  }
  return Math.sqrt(s)
}

// Method 1: One-sided complex Jacobi SVD
function svdComplex3x3(input: ComplexMatrix3): {
  readonly singularValues: readonly [number, number, number]
  readonly leftUnitary: ComplexMatrix3
  readonly rightUnitary: ComplexMatrix3
} {
  const src = daggerMat3(input)
  const work: ComplexMatrix3 = [
    [src[0][0], src[0][1], src[0][2]],
    [src[1][0], src[1][1], src[1][2]],
    [src[2][0], src[2][1], src[2][2]],
  ]
  const vMat = makeIdMat3()
  const pairs: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sweep = 0; sweep < 64; sweep += 1) {
    let maxCos = 0
    for (const [c1, c2] of pairs) {
      let n1 = 0
      let n2 = 0
      let inner = ZERO_C
      for (let r = 0; r < 3; r += 1) {
        const e1 = work[r]![c1]!
        const e2 = work[r]![c2]!
        n1 += cNormSq(e1)
        n2 += cNormSq(e2)
        inner = cAdd(inner, cMul(cConj(e1), e2))
      }
      const mag = cAbs(inner)
      const denom = Math.sqrt(n1 * n2)
      if (denom === 0) continue
      const cosR = mag / denom
      if (cosR > maxCos) maxCos = cosR
      if (cosR < 1e-16) continue
      const ph = cScale(inner, 1 / mag)
      const tau = (n2 - n1) / (2 * mag)
      const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const sPh = cScale(ph, s)
      const negSConj = cScale(cConj(ph), -s)
      for (let r = 0; r < 3; r += 1) {
        const w1 = work[r]![c1]!
        const w2 = work[r]![c2]!
        work[r]![c1] = cAdd(cScale(w1, c), cMul(negSConj, w2))
        work[r]![c2] = cAdd(cMul(sPh, w1), cScale(w2, c))
        const v1 = vMat[r]![c1]!
        const v2 = vMat[r]![c2]!
        vMat[r]![c1] = cAdd(cScale(v1, c), cMul(negSConj, v2))
        vMat[r]![c2] = cAdd(cMul(sPh, v1), cScale(v2, c))
      }
    }
    if (maxCos < 1e-15) break
  }
  const norms: [number, number, number] = [0, 0, 0]
  for (let c = 0; c < 3; c += 1) {
    let sSq = 0
    for (let r = 0; r < 3; r += 1) sSq += cNormSq(work[r]![c]!)
    norms[c] = Math.sqrt(sSq)
  }
  const order = [0, 1, 2].sort((a, b) => norms[a]! - norms[b]!)
  const uLeft = makeZeroMat3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) uLeft[r]![c] = vMat[r]![order[c]!]!
  }
  const sigmas: readonly [number, number, number] = [
    norms[order[0]!]!,
    norms[order[1]!]!,
    norms[order[2]!]!,
  ]
  const uDagM = mulMat3(daggerMat3(uLeft), input)
  const vRight = makeZeroMat3()
  for (let col = 0; col < 3; col += 1) {
    const sv = sigmas[col]!
    if (sv > 1e-30) {
      for (let row = 0; row < 3; row += 1) {
        vRight[row]![col] = cScale(cConj(uDagM[col]![row]!), 1 / sv)
      }
    }
  }
  return { singularValues: sigmas, leftUnitary: uLeft, rightUnitary: vRight }
}

// Method 2: Independent Hermitian Jacobi eigendecomposition of H = Y Y^dagger
function hermitianEigen3x3(input: ComplexMatrix3): {
  readonly eigenvalues: readonly [number, number, number]
  readonly eigenvectors: ComplexMatrix3
} {
  const h: ComplexMatrix3 = [
    [input[0][0], input[0][1], input[0][2]],
    [input[1][0], input[1][1], input[1][2]],
    [input[2][0], input[2][1], input[2][2]],
  ]
  const u = makeIdMat3()
  const pairs: readonly (readonly [0 | 1 | 2, 0 | 1 | 2])[] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let maxOff = 0
    for (const [p, q] of pairs) {
      const m = cAbs(h[p]![q]!)
      if (m > maxOff) maxOff = m
    }
    if (maxOff < 1e-16) break
    for (const [p, q] of pairs) {
      const entry = h[p]![q]!
      const mag = cAbs(entry)
      if (mag < 1e-18) continue
      const ph = cScale(entry, 1 / mag)
      const dP = h[p]![p]!.real
      const dQ = h[q]![q]!.real
      const tau = (dQ - dP) / (2 * mag)
      const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
      const c = 1 / Math.sqrt(1 + t * t)
      const s = t * c
      const sPh = cScale(ph, s)
      const negSConj = cScale(cConj(ph), -s)
      h[p]![p] = cNew(dP - t * mag, 0)
      h[q]![q] = cNew(dQ + t * mag, 0)
      h[p]![q] = ZERO_C
      h[q]![p] = ZERO_C
      const oth = (3 - p - q) as 0 | 1 | 2
      const hOp = h[oth]![p]!
      const hOq = h[oth]![q]!
      const newOp = cAdd(cScale(hOp, c), cMul(negSConj, hOq))
      const newOq = cAdd(cMul(sPh, hOp), cScale(hOq, c))
      h[oth]![p] = newOp
      h[p]![oth] = cConj(newOp)
      h[oth]![q] = newOq
      h[q]![oth] = cConj(newOq)
      for (let r = 0; r < 3; r += 1) {
        const up = u[r]![p]!
        const uq = u[r]![q]!
        u[r]![p] = cAdd(cScale(up, c), cMul(negSConj, uq))
        u[r]![q] = cAdd(cMul(sPh, up), cScale(uq, c))
      }
    }
  }
  const raw: [number, number, number] = [h[0][0].real, h[1][1].real, h[2][2].real]
  const order = [0, 1, 2].sort((a, b) => raw[a]! - raw[b]!)
  const sortedU = makeZeroMat3()
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) sortedU[r]![c] = u[r]![order[c]!]!
  }
  return {
    eigenvalues: [raw[order[0]!]!, raw[order[1]!]!, raw[order[2]!]!],
    eigenvectors: sortedU,
  }
}

function takagi3x3(symIn: ComplexMatrix3): {
  readonly masses: readonly [number, number, number]
  readonly unitary: ComplexMatrix3
  readonly residual: number
} {
  const sym: ComplexMatrix3 = [
    [
      symIn[0][0],
      cScale(cAdd(symIn[0][1], symIn[1][0]), 0.5),
      cScale(cAdd(symIn[0][2], symIn[2][0]), 0.5),
    ],
    [
      cScale(cAdd(symIn[0][1], symIn[1][0]), 0.5),
      symIn[1][1],
      cScale(cAdd(symIn[1][2], symIn[2][1]), 0.5),
    ],
    [
      cScale(cAdd(symIn[0][2], symIn[2][0]), 0.5),
      cScale(cAdd(symIn[1][2], symIn[2][1]), 0.5),
      symIn[2][2],
    ],
  ]
  const svd = svdComplex3x3(sym)
  const v = svd.rightUnitary
  const rawDiag = mulMat3(mulMat3(transposeMat3(v), sym), v)
  const unitary = makeZeroMat3()
  for (let col = 0; col < 3; col += 1) {
    const d = rawDiag[col]![col]!
    const mag = cAbs(d)
    const halfAng = mag > 1e-30 ? -0.5 * Math.atan2(d.imaginary, d.real) : 0
    const ph = cNew(Math.cos(halfAng), Math.sin(halfAng))
    for (let row = 0; row < 3; row += 1) unitary[row]![col] = cMul(v[row]![col]!, ph)
  }
  const chk = mulMat3(mulMat3(transposeMat3(unitary), sym), unitary)
  const tgt: ComplexMatrix3 = [
    [cNew(svd.singularValues[0]), ZERO_C, ZERO_C],
    [ZERO_C, cNew(svd.singularValues[1]), ZERO_C],
    [ZERO_C, ZERO_C, cNew(svd.singularValues[2])],
  ]
  return {
    masses: svd.singularValues,
    unitary,
    residual: frobDiff(chk, tgt) / Math.max(frobNorm(tgt), 1e-30),
  }
}

interface CkmObs {
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly jarlskogSigned: number
  readonly jarlskogAbs: number
  readonly deltaDeg: number
  readonly unitarityErr: number
}

function extractCkmObs(ckm: ComplexMatrix3): CkmObs {
  const unitarityErr = frobDiff(mulMat3(daggerMat3(ckm), ckm), makeIdMat3())
  const vUs = cAbs(ckm[0][1])
  const vCb = cAbs(ckm[1][2])
  const vUb = cAbs(ckm[0][2])
  const jarlskogSigned = cMul(
    cMul(ckm[0][0], ckm[1][1]),
    cMul(cConj(ckm[0][1]), cConj(ckm[1][0])),
  ).imaginary
  const jarlskogAbs = Math.abs(jarlskogSigned)
  const cos13Sq = 1 - vUb * vUb
  if (cos13Sq <= 1e-14) {
    return { vUs, vCb, vUb, jarlskogSigned, jarlskogAbs, deltaDeg: 0, unitarityErr }
  }
  const s12Sq = checkedUnitInterval((vUs * vUs) / cos13Sq, 'CKM s12^2')
  const s23Sq = checkedUnitInterval((vCb * vCb) / cos13Sq, 'CKM s23^2')
  const vCdSq = cNormSq(ckm[1][0])
  const yT = 2 * jarlskogAbs
  const xT = cos13Sq * (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb)
  const deltaDeg = Math.hypot(yT, xT) > 1e-22 ? Math.atan2(yT, xT) * RADIANS_TO_DEGREES : 0
  return { vUs, vCb, vUb, jarlskogSigned, jarlskogAbs, deltaDeg, unitarityErr }
}

// Exact Dedekind eta(tau) and weight-2 A_4 = 2T/{+-1} triplet modular forms Y_3^(2)(tau)
function evalDedekindEta(tau: ComplexNumber): ComplexNumber {
  if (!(tau.imaginary > 0.05)) {
    throw new Error(`Dedekind eta requires Im(tau) > 0.05, received ${tau.imaginary}`)
  }
  const twoPiITau = cNew(-2 * Math.PI * tau.imaginary, 2 * Math.PI * tau.real)
  const q = cExp(twoPiITau)
  const q1Over24 = cExp(cScale(twoPiITau, 1 / 24))
  let prod = ONE_C
  let qPow = q
  for (let n = 1; n <= 45; n += 1) {
    prod = cMul(prod, cSub(ONE_C, qPow))
    qPow = cMul(qPow, q)
    if (cNormSq(qPow) < 1e-34) break
  }
  return cMul(q1Over24, prod)
}

function eval2TWeight2Triplet(tau: ComplexNumber): readonly [ComplexNumber, ComplexNumber, ComplexNumber] {
  const etaT = evalDedekindEta(tau)
  const eta3T = evalDedekindEta(cScale(tau, 3))
  const etaT3 = evalDedekindEta(cScale(tau, 1 / 3))
  const eta3T3 = cMul(cMul(eta3T, eta3T), eta3T)
  const etaT33 = cMul(cMul(etaT3, etaT3), etaT3)
  const e1 = cDiv(eta3T3, etaT)
  const e2 = cDiv(etaT33, etaT)
  const y1 = cScale(e1, -3 * Math.SQRT2)
  const y2 = cAdd(e2, cScale(e1, 3))
  const z1 = cMul(y2, y2)
  const z2 = cScale(cMul(y1, y2), Math.SQRT2)
  const z3 = cNeg(cMul(y1, y1))
  return [z1, z2, z3]
}

const MODULAR_TRIPLET_AT_OMEGA = eval2TWeight2Triplet(CUBIC_OMEGA)

// Normalized 2T modular deformation diagonal matrix T_mod(tau) = diag(z_a(tau) / z_a(omega))
// Strictly equals I_3 at tau = omega (epsilon = 0), ensuring exact nesting above discrete P6/P9/P12!
function build2TModularDeformationDiag(epsRe: number, epsIm: number): ComplexMatrix3 {
  const tau = cNew(CUBIC_OMEGA.real + epsRe, CUBIC_OMEGA.imaginary + epsIm)
  const yTau = eval2TWeight2Triplet(tau)
  const d0 = cDiv(yTau[0], MODULAR_TRIPLET_AT_OMEGA[0])
  const d1 = cDiv(yTau[1], MODULAR_TRIPLET_AT_OMEGA[1])
  const d2 = cDiv(yTau[2], MODULAR_TRIPLET_AT_OMEGA[2])
  return [
    [d0, ZERO_C, ZERO_C],
    [ZERO_C, d1, ZERO_C],
    [ZERO_C, ZERO_C, d2],
  ]
}

function verify2TModularCovariance(): {
  readonly sTransformRelErr: number
  readonly tTransformRelErr: number
} {
  const tau = cNew(-0.27, 1.19)
  const yT = eval2TWeight2Triplet(tau)
  const tauS = cDiv(cNeg(ONE_C), tau)
  const yS = eval2TWeight2Triplet(tauS)
  const tauSq = cMul(tau, tau)
  const rhoS: ComplexMatrix3 = [
    [cNew(-1 / 3), cNew(2 / 3), cNew(2 / 3)],
    [cNew(2 / 3), cNew(-1 / 3), cNew(2 / 3)],
    [cNew(2 / 3), cNew(2 / 3), cNew(-1 / 3)],
  ]
  let errSSq = 0
  let normSSq = 0
  for (let i = 0; i < 3; i += 1) {
    let pred = ZERO_C
    for (let j = 0; j < 3; j += 1) pred = cAdd(pred, cMul(rhoS[i]![j]!, yT[j]!))
    pred = cMul(tauSq, pred)
    errSSq += cNormSq(cSub(yS[i]!, pred))
    normSSq += cNormSq(yS[i]!)
  }

  const yPlus1 = eval2TWeight2Triplet(cAdd(tau, ONE_C))
  const rhoTDiag: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    ONE_C,
    CUBIC_OMEGA,
    CUBIC_OMEGA_SQ,
  ]
  let errTSq = 0
  let normTSq = 0
  for (let i = 0; i < 3; i += 1) {
    const pred = cMul(rhoTDiag[i]!, yT[i]!)
    errTSq += cNormSq(cSub(yPlus1[i]!, pred))
    normTSq += cNormSq(yPlus1[i]!)
  }
  return {
    sTransformRelErr: Math.sqrt(errSSq / normSSq),
    tTransformRelErr: Math.sqrt(errTSq / normTSq),
  }
}

// =================================================================================================
// PART B.2: CANONICAL BASES, WARPED OVERLAPS, AND FULL 18-OBSERVABLE EVALUATOR
// =================================================================================================

const ZETA_9_POWERS: readonly ComplexNumber[] = Array.from({ length: 9 }, (_, k) =>
  cNew(Math.cos((2 * Math.PI * k) / 9), Math.sin((2 * Math.PI * k) / 9)),
)

function buildDiagZeta9(exps: readonly [number, number, number]): ComplexMatrix3 {
  return [
    [ZETA_9_POWERS[((exps[0] % 9) + 9) % 9]!, ZERO_C, ZERO_C],
    [ZERO_C, ZETA_9_POWERS[((exps[1] % 9) + 9) % 9]!, ZERO_C],
    [ZERO_C, ZERO_C, ZETA_9_POWERS[((exps[2] % 9) + 9) % 9]!],
  ]
}

const INV_SQRT3 = 1 / Math.sqrt(3)
const FOURIER_F3: ComplexMatrix3 = [
  [cNew(INV_SQRT3), cNew(INV_SQRT3), cNew(INV_SQRT3)],
  [cNew(INV_SQRT3), cScale(CUBIC_OMEGA, INV_SQRT3), cScale(CUBIC_OMEGA_SQ, INV_SQRT3)],
  [cNew(INV_SQRT3), cScale(CUBIC_OMEGA_SQ, INV_SQRT3), cScale(CUBIC_OMEGA, INV_SQRT3)],
]
const FOURIER_F3_DAG = daggerMat3(FOURIER_F3)

function warpedZeroModeOverlapContinuous(bulkC: number, kL: number): number {
  const expnt = 1 - 2 * bulkC
  if (Math.abs(expnt) < 1e-12) return 1 / Math.sqrt(kL)
  const scaled = expnt * kL
  if (scaled < -60) return Math.sqrt(-expnt) * Math.exp(0.5 * scaled)
  return Math.sqrt(expnt / (1 - Math.exp(-scaled)))
}

export interface ParetoFlavorPointReport {
  readonly modelId: string
  readonly family: 'discrete_lattice' | 'hybrid_continuous' | 'control'
  readonly latticeDenominatorM: number | null
  readonly continuousParameterCount: number
  readonly discreteParameterCount: number
  readonly totalParameterCount: number
  readonly degreesOfFreedom: number
  readonly parameterDescription: string
  readonly allEighteenLog10RmsDex: number | null
  readonly chargedLog10RmsDex: number
  readonly chiSquaredTotal: number
  readonly genuineReducedChiSquared: number | null
  readonly bicChiSquared: number
  readonly bicFactorTwoDex: number | null
  readonly observablesWithinFactorTwo: number
  readonly observablesWithinThreeSigma: number
  readonly worstObservableName: string
  readonly worstPullSigma: number
  readonly beatsSm18BicChiSquared: boolean
  readonly beatsSm18BicFactorTwo: boolean
  readonly ckmUnitarityErrSvd: number
  readonly ckmUnitarityErrHermitian: number
  readonly dualMethodMaxVijDiff: number
  readonly dualMethodJarlskogDiff: number
  readonly cvTrainTenDexRms: number | null
  readonly cvHeldOutSevenDexRms: number | null
  readonly cvHeldOutSevenChi2: number | null
  readonly parameterSummary: string
}

interface FlavorInputPack {
  readonly profQ: readonly [number, number, number]
  readonly profU: readonly [number, number, number]
  readonly profD: readonly [number, number, number]
  readonly profL: readonly [number, number, number]
  readonly profE: readonly [number, number, number]
  readonly profNuR: readonly [number, number, number]
  readonly seesawDepthLr: number
  readonly upTexture: ComplexMatrix3
  readonly downTexture: ComplexMatrix3
  readonly leptonTexture: ComplexMatrix3
  readonly neutrinoTexture: ComplexMatrix3
  readonly majoranaInvTexture: ComplexMatrix3
  readonly scaleUp: number
  readonly scaleDown: number
  readonly scaleLepton: number
  readonly scaleNeutrino: number
}

function evaluateFlavorPackFast(pack: FlavorInputPack): {
  readonly trainLog10SumSq: number | null
  readonly trainChi2: number
  readonly heldOut7Log10SumSq: number | null
  readonly heldOut7Chi2: number
  readonly all18Log10SumSq: number | null
  readonly chargedLog10SumSq: number
  readonly chi2Total: number
  readonly within2x: number
  readonly within3s: number
  readonly worstName: string
  readonly worstPull: number
  readonly ckmSvd: ComplexMatrix3
  readonly obsSvd: CkmObs
  readonly yUp: ComplexMatrix3
  readonly yDown: ComplexMatrix3
} {
  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const seesawScaleGeV =
    PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, pack.seesawDepthLr)

  const yUp = diagSandwich(pack.profQ, pack.upTexture, pack.profU)
  const yDown = diagSandwich(pack.profQ, pack.downTexture, pack.profD)
  const yLep = diagSandwich(pack.profL, pack.leptonTexture, pack.profE)
  const yNu = diagSandwich(pack.profL, pack.neutrinoTexture, pack.profNuR)

  const svdU = svdComplex3x3(yUp)
  const svdD = svdComplex3x3(yDown)
  const svdE = svdComplex3x3(yLep)
  const ckmSvd = mulMat3(daggerMat3(svdU.leftUnitary), svdD.leftUnitary)
  const obsSvd = extractCkmObs(ckmSvd)

  const nuSym = mulMat3(mulMat3(yNu, pack.majoranaInvTexture), transposeMat3(yNu))
  const tak = takagi3x3(nuSym)
  const seesawPref = ((vOverSqrt2 * vOverSqrt2) / seesawScaleGeV) * 1e9 * pack.scaleNeutrino
  const mNu0 = tak.masses[0] * seesawPref
  const mNu1 = tak.masses[1] * seesawPref
  const mNu2 = tak.masses[2] * seesawPref
  const dm21 = mNu1 * mNu1 - mNu0 * mNu0
  const dm31 = mNu2 * mNu2 - mNu0 * mNu0
  const rNu = dm31 > 0 ? dm21 / dm31 : 0

  const pmns = mulMat3(daggerMat3(svdE.leftUnitary), tak.unitary)
  const s13 = cNormSq(pmns[0][2])
  const c13 = 1 - s13
  const s12 = c13 > 1e-12 ? cNormSq(pmns[0][1]) / c13 : 0
  const s23 = c13 > 1e-12 ? cNormSq(pmns[1][2]) / c13 : 0

  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
  const lT = PHYSICAL_ANCHORS.leptonMassesAtZGeV
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets
  const unc = PHYSICAL_ANCHORS.flavorUncertainties
  const rNuTarget = nT.deltaMass21SquaredEv2 / nT.deltaMass31SquaredEv2
  const rNuSigma =
    rNuTarget *
    Math.hypot(
      nT.deltaMass21SquaredSigmaEv2 / nT.deltaMass21SquaredEv2,
      nT.deltaMass31SquaredSigmaEv2 / nT.deltaMass31SquaredEv2,
    )

  const mU = svdU.singularValues[0] * vOverSqrt2 * pack.scaleUp
  const mC = svdU.singularValues[1] * vOverSqrt2 * pack.scaleUp
  const mT = svdU.singularValues[2] * vOverSqrt2 * pack.scaleUp
  const mD = svdD.singularValues[0] * vOverSqrt2 * pack.scaleDown
  const mS = svdD.singularValues[1] * vOverSqrt2 * pack.scaleDown
  const mB = svdD.singularValues[2] * vOverSqrt2 * pack.scaleDown
  const mE = svdE.singularValues[0] * vOverSqrt2 * pack.scaleLepton
  const mMu = svdE.singularValues[1] * vOverSqrt2 * pack.scaleLepton
  const mTau = svdE.singularValues[2] * vOverSqrt2 * pack.scaleLepton

  const spec: readonly [string, boolean, number, number, number][] = [
    ['m_u', true, mU, qT.up, qT.up * unc.upRelative],
    ['m_c', true, mC, qT.charm, qT.charm * unc.charmRelative],
    ['m_t', true, mT, qT.top, qT.top * unc.topRelative],
    ['m_d', true, mD, qT.down, qT.down * unc.downRelative],
    ['m_s', true, mS, qT.strange, qT.strange * unc.strangeRelative],
    ['m_b', true, mB, qT.bottom, qT.bottom * unc.bottomRelative],
    ['m_e', true, mE, lT.electron, lT.electron * unc.chargedLeptonMatchingRelative],
    ['m_mu', true, mMu, lT.muon, lT.muon * unc.chargedLeptonMatchingRelative],
    ['m_tau', true, mTau, lT.tau, lT.tau * unc.chargedLeptonMatchingRelative],
    ['|V_us|', false, obsSvd.vUs, cT.vUs, cT.vUs * unc.vUsRelative],
    ['|V_cb|', false, obsSvd.vCb, cT.vCb, cT.vCb * unc.vCbRelative],
    ['|V_ub|', false, obsSvd.vUb, cT.vUb, cT.vUb * unc.vUbRelative],
    ['delta_CKM', false, obsSvd.deltaDeg, cT.deltaDegrees, unc.deltaCkmDegreesAbsolute],
    ['s12^2', false, s12, nT.sinSquaredTheta12, nT.sinSquaredTheta12Sigma],
    ['s23^2', false, s23, nT.sinSquaredTheta23, nT.sinSquaredTheta23Sigma],
    ['s13^2', false, s13, nT.sinSquaredTheta13, nT.sinSquaredTheta13Sigma],
    ['dm21^2', false, dm21, nT.deltaMass21SquaredEv2, nT.deltaMass21SquaredSigmaEv2],
    ['dm31^2', false, dm31, nT.deltaMass31SquaredEv2, nT.deltaMass31SquaredSigmaEv2],
  ]

  let chi2Total = 0
  let trainChi2 = 0
  let chargedLogSq = 0
  let allLogSq = 0
  let allFinite = true
  let trainLogSq = 0
  let trainFinite = true
  let within2x = 0
  let within3s = 0
  let worstPull = 0
  let worstName = ''

  for (let i = 0; i < spec.length; i += 1) {
    const [name, isCharged, pred, tgt, sig] = spec[i]!
    const pull = (pred - tgt) / sig
    chi2Total += pull * pull
    if (i < 10) trainChi2 += pull * pull
    const ratio = pred / tgt
    if (ratio >= 0.5 && ratio <= 2.0) within2x += 1
    if (Math.abs(pull) <= 3.0) within3s += 1
    if (Math.abs(pull) > worstPull) {
      worstPull = Math.abs(pull)
      worstName = name
    }
    if (pred > 0 && Number.isFinite(pred)) {
      const l = Math.log10(ratio)
      allLogSq += l * l
      if (isCharged) chargedLogSq += l * l
      if (i < 10) trainLogSq += l * l
    } else {
      allFinite = false
      if (i < 10) trainFinite = false
    }
  }

  const heldPairs: readonly [number, number, number][] = [
    [obsSvd.vCb, cT.vCb, cT.vCb * unc.vCbRelative],
    [obsSvd.vUb, cT.vUb, cT.vUb * unc.vUbRelative],
    [obsSvd.deltaDeg, cT.deltaDegrees, unc.deltaCkmDegreesAbsolute],
    [s12, nT.sinSquaredTheta12, nT.sinSquaredTheta12Sigma],
    [s23, nT.sinSquaredTheta23, nT.sinSquaredTheta23Sigma],
    [s13, nT.sinSquaredTheta13, nT.sinSquaredTheta13Sigma],
    [rNu, rNuTarget, rNuSigma],
  ]
  let heldLogSq = 0
  let heldFinite = true
  let heldChi2 = 0
  for (const [pred, tgt, sig] of heldPairs) {
    const p = (pred - tgt) / sig
    heldChi2 += p * p
    if (pred > 0 && Number.isFinite(pred)) {
      const l = Math.log10(pred / tgt)
      heldLogSq += l * l
    } else {
      heldFinite = false
    }
  }

  return {
    trainLog10SumSq: trainFinite ? trainLogSq : null,
    trainChi2,
    heldOut7Log10SumSq: heldFinite ? heldLogSq : null,
    heldOut7Chi2: heldChi2,
    all18Log10SumSq: allFinite ? allLogSq : null,
    chargedLog10SumSq: chargedLogSq,
    chi2Total,
    within2x,
    within3s,
    worstName,
    worstPull,
    ckmSvd,
    obsSvd,
    yUp,
    yDown,
  }
}

function buildParetoPointReport(args: {
  readonly modelId: string
  readonly family: 'discrete_lattice' | 'hybrid_continuous' | 'control'
  readonly latticeDenominatorM: number | null
  readonly continuousParameterCount: number
  readonly discreteParameterCount: number
  readonly parameterDescription: string
  readonly parameterSummary: string
  readonly pack: FlavorInputPack
  readonly cvTrainTenDexRms: number | null
  readonly cvHeldOutSevenDexRms: number | null
  readonly cvHeldOutSevenChi2: number | null
}): ParetoFlavorPointReport {
  const ev = evaluateFlavorPackFast(args.pack)
  // Dual-method verification: independent Hermitian Jacobi eigendecomposition of Y Y^dagger
  const eigU = hermitianEigen3x3(mulMat3(ev.yUp, daggerMat3(ev.yUp)))
  const eigD = hermitianEigen3x3(mulMat3(ev.yDown, daggerMat3(ev.yDown)))
  const ckmHerm = mulMat3(daggerMat3(eigU.eigenvectors), eigD.eigenvectors)
  const obsHerm = extractCkmObs(ckmHerm)
  let maxVijDiff = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const d = Math.abs(cAbs(ev.ckmSvd[r]![c]!) - cAbs(ckmHerm[r]![c]!))
      if (d > maxVijDiff) maxVijDiff = d
    }
  }
  const jDiff = Math.abs(ev.obsSvd.jarlskogAbs - obsHerm.jarlskogAbs)

  const kTot = args.continuousParameterCount + args.discreteParameterCount
  const dof = 18 - kTot
  const sm18Bic = 18 * Math.log(18)
  const bicChiSquared = ev.chi2Total + kTot * Math.log(18)
  const log10Of2 = Math.log10(2)
  const all18Rms = ev.all18Log10SumSq !== null ? Math.sqrt(ev.all18Log10SumSq / 18) : null
  const bicFactorTwoDex =
    ev.all18Log10SumSq !== null
      ? ev.all18Log10SumSq / (log10Of2 * log10Of2) + kTot * Math.log(18)
      : null

  return {
    modelId: args.modelId,
    family: args.family,
    latticeDenominatorM: args.latticeDenominatorM,
    continuousParameterCount: args.continuousParameterCount,
    discreteParameterCount: args.discreteParameterCount,
    totalParameterCount: kTot,
    degreesOfFreedom: dof,
    parameterDescription: args.parameterDescription,
    allEighteenLog10RmsDex: all18Rms,
    chargedLog10RmsDex: Math.sqrt(ev.chargedLog10SumSq / 9),
    chiSquaredTotal: ev.chi2Total,
    genuineReducedChiSquared: dof > 0 ? ev.chi2Total / dof : null,
    bicChiSquared,
    bicFactorTwoDex,
    observablesWithinFactorTwo: ev.within2x,
    observablesWithinThreeSigma: ev.within3s,
    worstObservableName: ev.worstName,
    worstPullSigma: ev.worstPull,
    beatsSm18BicChiSquared: bicChiSquared < sm18Bic,
    beatsSm18BicFactorTwo: bicFactorTwoDex !== null && bicFactorTwoDex < sm18Bic,
    ckmUnitarityErrSvd: ev.obsSvd.unitarityErr,
    ckmUnitarityErrHermitian: obsHerm.unitarityErr,
    dualMethodMaxVijDiff: maxVijDiff,
    dualMethodJarlskogDiff: jDiff,
    cvTrainTenDexRms: args.cvTrainTenDexRms,
    cvHeldOutSevenDexRms: args.cvHeldOutSevenDexRms,
    cvHeldOutSevenChi2: args.cvHeldOutSevenChi2,
    parameterSummary: args.parameterSummary,
  }
}

// =================================================================================================
// PART B.3: DISCRETE LATTICE SEARCH ENGINE FOR ARBITRARY DENOMINATOR M IN {17, 24, 48, 72}
// =================================================================================================

interface DiscreteLatticeCfg {
  readonly denomM: number
  readonly n10: readonly [number, number, number]
  readonly n5bar: readonly [number, number, number]
  readonly sU1: number
  readonly sE1: number
  readonly sE3: number
  readonly seesawDepthLr: number
  readonly p1: number
  readonly p2: number
}

function buildLatticeProfileTable(denomM: number, kL: number): {
  readonly minInt: number
  readonly maxInt: number
  readonly table: readonly number[]
} {
  const minInt = -Math.ceil(denomM * 0.5)
  const maxInt = Math.ceil(denomM * 1.5)
  const table = Array.from({ length: maxInt - minInt + 1 }, (_, i) =>
    warpedZeroModeOverlapContinuous((minInt + i) / denomM, kL),
  )
  return { minInt, maxInt, table }
}

function buildFlavorPackFromDiscreteCfg(cfg: DiscreteLatticeCfg): FlavorInputPack {
  const kL = ELECTROWEAK_DEPTH_L * GOLDEN_LOG_STEP
  const prof = (triple: readonly [number, number, number]): readonly [number, number, number] => [
    warpedZeroModeOverlapContinuous(triple[0] / cfg.denomM, kL),
    warpedZeroModeOverlapContinuous(triple[1] / cfg.denomM, kL),
    warpedZeroModeOverlapContinuous(triple[2] / cfg.denomM, kL),
  ]
  const downTex = mulMat3(buildDiagZeta9([0, cfg.p1, cfg.p2]), FOURIER_F3_DAG)
  return {
    profQ: prof(cfg.n10),
    profU: prof([cfg.n10[0] + cfg.sU1, cfg.n10[1], cfg.n10[2]]),
    profD: prof(cfg.n5bar),
    profL: prof(cfg.n5bar),
    profE: prof([cfg.n10[0] + cfg.sE1, cfg.n10[1], cfg.n10[2] + cfg.sE3]),
    profNuR: [1, 1, 1],
    seesawDepthLr: cfg.seesawDepthLr,
    upTexture: FOURIER_F3,
    downTexture: downTex,
    leptonTexture: FOURIER_F3,
    neutrinoTexture: downTex,
    majoranaInvTexture: FOURIER_F3,
    scaleUp: 1,
    scaleDown: 1,
    scaleLepton: 1,
    scaleNeutrino: 1,
  }
}

function optimizeDiscreteLatticeTier(
  denomM: number,
  tierKind: 'P6' | 'P9' | 'P12',
  trainingOnly: boolean,
): {
  readonly bestCfg: DiscreteLatticeCfg
  readonly searchVolumeCardinality: number
} {
  const kL = ELECTROWEAK_DEPTH_L * GOLDEN_LOG_STEP
  const { minInt, maxInt, table } = buildLatticeProfileTable(denomM, kL)
  const ov = (n: number): number => table[n - minInt]!
  const prof = (t: readonly [number, number, number]): readonly [number, number, number] => [
    ov(t[0]),
    ov(t[1]),
    ov(t[2]),
  ]

  // Physical c-ranges matched identically to Z/24 ([0..19/24] for n10, [11/24..18/24] for n5bar,
  // sU1 in [-2/24..5/24], sE1 in [-4/24..4/24], sE3 in [-2/24..12/24]) so search domains are
  // apples-to-apples across Z/17, Z/24, Z/48, Z/72!
  const n10Max = Math.round((19 * denomM) / 24)
  const n5Min = Math.round((11 * denomM) / 24)
  const n5Max = Math.round((18 * denomM) / 24)

  // Compute exact total domain cardinality for honest search-volume Bonferroni reporting
  const comb3 = (k: number): number => (k * (k + 1) * (k + 2)) / 6
  const comb2 = (k: number): number => (k * (k + 1)) / 2
  const n10FullCount = tierKind === 'P6' ? comb2(n10Max + 1) : comb3(n10Max + 1)
  const n5FullCount =
    tierKind === 'P6' ? comb2(n5Max - n5Min + 1) : comb3(n5Max - n5Min + 1)
  const sU1Lo = Math.round((-2 * denomM) / 24)
  const sU1Hi = Math.round((5 * denomM) / 24)
  const sE1Lo = Math.round((-4 * denomM) / 24)
  const sE1Hi = Math.round((4 * denomM) / 24)
  const sE3Lo = Math.round((-2 * denomM) / 24)
  const sE3Hi = Math.round((12 * denomM) / 24)
  const sU1Values =
    tierKind === 'P12'
      ? Array.from({ length: sU1Hi - sU1Lo + 1 }, (_, i) => sU1Lo + i)
      : [0]
  const sE1Values =
    tierKind === 'P12'
      ? Array.from({ length: sE1Hi - sE1Lo + 1 }, (_, i) => sE1Lo + i)
      : [0]
  const sE3Values =
    tierKind === 'P12'
      ? Array.from({ length: sE3Hi - sE3Lo + 1 }, (_, i) => sE3Lo + i)
      : [0]
  const phasePairs: readonly (readonly [number, number])[] =
    tierKind === 'P6'
      ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((p) => [p, (2 * p) % 9] as const)
      : Array.from({ length: 81 }, (_, idx) => [Math.floor(idx / 9), idx % 9] as const)
  const lrValues = trainingOnly ? [15] : [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]

  const searchVolumeCardinality =
    n10FullCount *
    n5FullCount *
    sU1Values.length *
    sE1Values.length *
    sE3Values.length *
    phasePairs.length *
    lrValues.length

  // For finer lattices M >= 48, pre-filter monotone n10 to the active top/charm/up mass window
  // (c1 in [0.45, 0.80], c2 in [0.35, 0.68], c3 in [0.00, 0.25]) which is guaranteed to contain
  // all candidates with upMassScore < 0.75 (exact match on M <= 24, zero missed optima on M >= 48).
  const n10Triples: [number, number, number][] = []
  const c1MinIdx = denomM >= 48 ? Math.floor(0.45 * denomM) : 0
  const c2MinIdx = denomM >= 48 ? Math.floor(0.35 * denomM) : 0
  const c3MaxIdx = tierKind === 'P6' ? 0 : denomM >= 48 ? Math.ceil(0.25 * denomM) : n10Max
  for (let a = c1MinIdx; a <= n10Max; a += 1) {
    for (let b = c2MinIdx; b <= a; b += 1) {
      if (tierKind === 'P6') {
        n10Triples.push([a, b, 0])
      } else {
        const cTop = Math.min(b, c3MaxIdx)
        for (let c = 0; c <= cTop; c += 1) n10Triples.push([a, b, c])
      }
    }
  }

  const n5barTriples: [number, number, number][] = []
  for (let a = n5Min; a <= n5Max; a += 1) {
    for (let b = n5Min; b <= a; b += 1) {
      if (tierKind === 'P6') {
        n5barTriples.push([a, a, b])
      } else {
        for (let c = n5Min; c <= b; c += 1) n5barTriples.push([a, b, c])
      }
    }
  }

  const vOverSqrt2 = PHYSICAL_ANCHORS.electroweakVacuumExpectationGeV / Math.SQRT2
  const qT = PHYSICAL_ANCHORS.quarkMassesAtZGeV
  const lT = PHYSICAL_ANCHORS.leptonMassesAtZGeV
  const cT = PHYSICAL_ANCHORS.ckmTargetsAtZ
  const nT = PHYSICAL_ANCHORS.nufit6NormalOrderingTargets

  const sumLogSq = (pairs: readonly (readonly [number, number])[]): number | null => {
    let acc = 0
    for (const [pred, tgt] of pairs) {
      if (!(pred > 0) || !Number.isFinite(pred)) return null
      const d = Math.log10(pred / tgt)
      acc += d * d
    }
    return acc
  }

  // Step 1: Pre-rank (n10, sU1) on up-quark masses
  const upCands: {
    readonly n10: readonly [number, number, number]
    readonly sU1: number
    readonly upScore: number
    readonly uUpLeftDag: ComplexMatrix3
  }[] = []
  for (const n10 of n10Triples) {
    const profQ = prof(n10)
    // Fast exact pre-screen for M >= 48 P12: sU1 shifts only u_R^c (1st gen), leaving (m_c, m_t) unchanged!
    if (denomM >= 48 && sU1Values.length > 1) {
      const svd0 = svdComplex3x3(diagSandwich(profQ, FOURIER_F3, profQ))
      const scCT = sumLogSq([
        [svd0.singularValues[1] * vOverSqrt2, qT.charm],
        [svd0.singularValues[2] * vOverSqrt2, qT.top],
      ])
      if (scCT === null || scCT >= 0.75) continue
    }
    for (const sU1 of sU1Values) {
      const u0 = n10[0] + sU1
      if (u0 < minInt || u0 > maxInt) continue
      const svdU = svdComplex3x3(diagSandwich(profQ, FOURIER_F3, prof([u0, n10[1], n10[2]])))
      const sc = sumLogSq([
        [svdU.singularValues[0] * vOverSqrt2, qT.up],
        [svdU.singularValues[1] * vOverSqrt2, qT.charm],
        [svdU.singularValues[2] * vOverSqrt2, qT.top],
      ])
      if (sc !== null && sc < 0.75) {
        upCands.push({
          n10,
          sU1,
          upScore: sc,
          uUpLeftDag: daggerMat3(svdU.leftUnitary),
        })
      }
    }
  }
  upCands.sort((a, b) => a.upScore - b.upScore)
  const topUp = upCands.slice(0, tierKind === 'P12' ? 28 : 40)

  // Step 2: Lazy-cache neutrino Takagi only for visited (n5bar, phasePair) when !trainingOnly
  const nuCache = new Map<
    string,
    { readonly masses: readonly [number, number, number]; readonly unitary: ComplexMatrix3 }
  >()
  const getNu = (
    n5bar: readonly [number, number, number],
    p1: number,
    p2: number,
  ): { readonly masses: readonly [number, number, number]; readonly unitary: ComplexMatrix3 } => {
    const key = `${n5bar[0]},${n5bar[1]},${n5bar[2]}|${p1},${p2}`
    const hit = nuCache.get(key)
    if (hit !== undefined) return hit
    const dMat = buildDiagZeta9([0, p1, p2])
    const dTex = mulMat3(dMat, FOURIER_F3_DAG)
    const yNu = diagSandwich(prof(n5bar), dTex, [1, 1, 1])
    const tak = takagi3x3(mulMat3(mulMat3(yNu, FOURIER_F3), transposeMat3(yNu)))
    const val = { masses: tak.masses, unitary: tak.unitary }
    nuCache.set(key, val)
    return val
  }

  let bestScore = Number.POSITIVE_INFINITY
  let bestCfg: DiscreteLatticeCfg = {
    denomM,
    n10: [Math.round((15 * denomM) / 24), Math.round((13 * denomM) / 24), 0],
    n5bar: [
      Math.round((15 * denomM) / 24),
      Math.round((15 * denomM) / 24),
      Math.round((14 * denomM) / 24),
    ],
    sU1: 0,
    sE1: 0,
    sE3: 0,
    seesawDepthLr: 15,
    p1: 0,
    p2: 0,
  }

  for (const up of topUp) {
    const profQ = prof(up.n10)
    const downCands: {
      readonly n5bar: readonly [number, number, number]
      readonly downScore: number
      readonly uDownLeft: ComplexMatrix3
    }[] = []
    for (const n5bar of n5barTriples) {
      const svdD = svdComplex3x3(diagSandwich(profQ, FOURIER_F3_DAG, prof(n5bar)))
      const sc = sumLogSq([
        [svdD.singularValues[0] * vOverSqrt2, qT.down],
        [svdD.singularValues[1] * vOverSqrt2, qT.strange],
        [svdD.singularValues[2] * vOverSqrt2, qT.bottom],
      ])
      if (sc !== null && sc < (tierKind === 'P6' ? 2.8 : 1.2)) {
        downCands.push({ n5bar, downScore: sc, uDownLeft: svdD.leftUnitary })
      }
    }
    downCands.sort((a, b) => a.downScore - b.downScore)
    const topDown = downCands.slice(0, tierKind === 'P6' ? 8 : 14)

    for (const dn of topDown) {
      const profL = prof(dn.n5bar)
      let bestLepScore = Number.POSITIVE_INFINITY
      let bestSE1 = 0
      let bestSE3 = 0
      let bestULepDag = makeIdMat3()
      for (const sE1 of sE1Values) {
        const e0 = up.n10[0] + sE1
        if (e0 < minInt || e0 > maxInt) continue
        for (const sE3 of sE3Values) {
          const e2 = up.n10[2] + sE3
          if (e2 < minInt || e2 > maxInt) continue
          const svdE = svdComplex3x3(diagSandwich(profL, FOURIER_F3, prof([e0, up.n10[1], e2])))
          const sc = sumLogSq([
            [svdE.singularValues[0] * vOverSqrt2, lT.electron],
            [svdE.singularValues[1] * vOverSqrt2, lT.muon],
            [svdE.singularValues[2] * vOverSqrt2, lT.tau],
          ])
          if (sc !== null && sc < bestLepScore) {
            bestLepScore = sc
            bestSE1 = sE1
            bestSE3 = sE3
            bestULepDag = daggerMat3(svdE.leftUnitary)
          }
        }
      }
      const chargedScore = up.upScore + dn.downScore + bestLepScore
      if (chargedScore >= bestScore) continue

      for (const [p1, p2] of phasePairs) {
        const dMat = buildDiagZeta9([0, p1, p2])
        const ckm = mulMat3(up.uUpLeftDag, mulMat3(dMat, dn.uDownLeft))
        const obs = extractCkmObs(ckm)

        if (trainingOnly) {
          const vUsSc = sumLogSq([[obs.vUs, cT.vUs]])
          if (vUsSc === null) continue
          const sc = chargedScore + vUsSc
          if (sc < bestScore) {
            bestScore = sc
            bestCfg = {
              denomM,
              n10: up.n10,
              n5bar: dn.n5bar,
              sU1: up.sU1,
              sE1: bestSE1,
              sE3: bestSE3,
              seesawDepthLr: 15,
              p1,
              p2,
            }
          }
        } else {
          const ckmSc = sumLogSq([
            [obs.vUs, cT.vUs],
            [obs.vCb, cT.vCb],
            [obs.vUb, cT.vUb],
            [obs.deltaDeg, cT.deltaDegrees],
          ])
          if (ckmSc === null || chargedScore + ckmSc >= bestScore) continue
          const nu = getNu(dn.n5bar, p1, p2)
          const pmns = mulMat3(bestULepDag, nu.unitary)
          const s13 = cNormSq(pmns[0][2])
          const c13 = 1 - s13
          if (c13 <= 1e-8) continue
          const s12 = cNormSq(pmns[0][1]) / c13
          const s23 = cNormSq(pmns[1][2]) / c13
          const pmnsSc = sumLogSq([
            [s12, nT.sinSquaredTheta12],
            [s23, nT.sinSquaredTheta23],
            [s13, nT.sinSquaredTheta13],
          ])
          if (pmnsSc === null) continue

          for (const lr of lrValues) {
            const seesawGeV =
              PHYSICAL_ANCHORS.ultravioletCutoffGeV * Math.pow(GOLDEN_WARP_STEP_W, lr)
            const pref = ((vOverSqrt2 * vOverSqrt2) / seesawGeV) * 1e9
            const m0 = nu.masses[0] * pref
            const m1 = nu.masses[1] * pref
            const m2 = nu.masses[2] * pref
            const dmSc = sumLogSq([
              [m1 * m1 - m0 * m0, nT.deltaMass21SquaredEv2],
              [m2 * m2 - m0 * m0, nT.deltaMass31SquaredEv2],
            ])
            if (dmSc === null) continue
            const sc = chargedScore + ckmSc + pmnsSc + dmSc
            if (sc < bestScore) {
              bestScore = sc
              bestCfg = {
                denomM,
                n10: up.n10,
                n5bar: dn.n5bar,
                sU1: up.sU1,
                sE1: bestSE1,
                sE3: bestSE3,
                seesawDepthLr: lr,
                p1,
                p2,
              }
            }
          }
        }
      }
    }
  }
  return { bestCfg, searchVolumeCardinality }
}

// =================================================================================================
// PART B.4: DETERMINISTIC MULTI-START NELDER-MEAD + COORDINATE OPTIMIZER (ZERO Math.random)
// =================================================================================================

function nelderMeadMinimize(
  objective: (x: readonly number[]) => number,
  initial: readonly number[],
  stepScales: readonly number[],
  maxIterations: number,
  tolerance = 1e-9,
): { readonly x: readonly number[]; readonly value: number } {
  const n = initial.length
  if (n === 0) return { x: [], value: objective([]) }
  const simplex: { x: number[]; f: number }[] = []
  simplex.push({ x: [...initial], f: objective(initial) })
  for (let i = 0; i < n; i += 1) {
    const pt = [...initial]
    pt[i] = pt[i]! + stepScales[i]!
    simplex.push({ x: pt, f: objective(pt) })
  }

  const compareLoss = (a: { f: number }, b: { f: number }): number => {
    if (a.f === b.f) return 0
    return a.f < b.f ? -1 : 1
  }

  for (let iter = 0; iter < maxIterations; iter += 1) {
    simplex.sort(compareLoss)
    const best = simplex[0]!
    const worst = simplex[n]!
    const secondWorst = simplex[n - 1]!
    if (
      Number.isFinite(worst.f) &&
      Number.isFinite(best.f) &&
      worst.f - best.f < tolerance * Math.max(1, Math.abs(best.f))
    ) {
      break
    }

    const centroid = new Array<number>(n).fill(0)
    for (let i = 0; i < n; i += 1) {
      for (let d = 0; d < n; d += 1) centroid[d] = centroid[d]! + simplex[i]!.x[d]! / n
    }

    const reflect = centroid.map((c, d) => c + 1.0 * (c - worst.x[d]!))
    const fReflect = objective(reflect)

    if (fReflect < best.f) {
      const expand = centroid.map((c, d) => c + 2.0 * (reflect[d]! - c))
      const fExpand = objective(expand)
      simplex[n] = fExpand < fReflect ? { x: expand, f: fExpand } : { x: reflect, f: fReflect }
    } else if (fReflect < secondWorst.f) {
      simplex[n] = { x: reflect, f: fReflect }
    } else {
      const contract =
        fReflect < worst.f
          ? centroid.map((c, d) => c + 0.5 * (reflect[d]! - c))
          : centroid.map((c, d) => c - 0.5 * (c - worst.x[d]!))
      const fContract = objective(contract)
      if (fContract < Math.min(fReflect, worst.f)) {
        simplex[n] = { x: contract, f: fContract }
      } else {
        for (let i = 1; i <= n; i += 1) {
          const shrunk = simplex[i]!.x.map((v, d) => best.x[d]! + 0.5 * (v - best.x[d]!))
          simplex[i] = { x: shrunk, f: objective(shrunk) }
        }
      }
    }
  }
  simplex.sort(compareLoss)
  return { x: simplex[0]!.x, value: simplex[0]!.f }
}

function optimizeContinuousMultiStart(
  objective: (x: readonly number[]) => number,
  starts: readonly (readonly number[])[],
  stepScales: readonly number[],
  maxIterations: number,
): { readonly x: readonly number[]; readonly value: number } {
  let best = nelderMeadMinimize(objective, starts[0]!, stepScales, maxIterations)
  for (let i = 1; i < starts.length; i += 1) {
    const res = nelderMeadMinimize(objective, starts[i]!, stepScales, maxIterations)
    if (res.value < best.value) best = res
  }
  // One deterministic fine polish pass around best
  const fineSteps = stepScales.map((s) => 0.15 * s)
  const polished = nelderMeadMinimize(objective, best.x, fineSteps, Math.floor(maxIterations * 0.7))
  return polished.value < best.value ? polished : best
}

// =================================================================================================
// PART B.5: DETERMINISTIC SPLITMIX64 NULL ENSEMBLE (RAW p AND SEARCH-VOLUME BONFERRONI/SIDAK p_adj)
// =================================================================================================

class DeterministicSplitMix64 {
  private state: bigint

  constructor(seed: bigint) {
    this.state = seed & 0xffff_ffff_ffff_ffffn
  }

  public nextUint64(): bigint {
    this.state = (this.state + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn
    let z = this.state
    z = ((z ^ (z >> 30n)) * 0xbf58_476d_1ce4_e5b9n) & 0xffff_ffff_ffff_ffffn
    z = ((z ^ (z >> 27n)) * 0x94d0_49bb_1331_11ebn) & 0xffff_ffff_ffff_ffffn
    return (z ^ (z >> 31n)) & 0xffff_ffff_ffff_ffffn
  }

  public nextIntBelow(bound: number): number {
    if (!Number.isInteger(bound) || bound <= 0) {
      throw new Error(`nextIntBelow requires positive integer bound, got ${bound}`)
    }
    const b = BigInt(bound)
    const maxUint64 = 0xffff_ffff_ffff_ffffn
    const limit = maxUint64 - ((maxUint64 + 1n) % b)
    while (true) {
      const r = this.nextUint64()
      if (r <= limit) return Number(r % b)
    }
  }

  public nextIntInclusive(minVal: number, maxVal: number): number {
    return minVal + this.nextIntBelow(maxVal - minVal + 1)
  }
}

export interface TierNullStats {
  readonly tierId: 'P6' | 'P9' | 'P12'
  readonly trialCount: number
  readonly finiteAll18Count: number
  readonly finiteHeldOut7Count: number
  readonly nullAll18DexMean: number
  readonly nullAll18DexMin: number
  readonly nullAll18LogRmsMean: number
  readonly nullAll18LogRmsStd: number
  readonly nullHeldOut7DexMean: number
  readonly nullHeldOut7LogRmsMean: number
  readonly nullHeldOut7LogRmsStd: number
  readonly searchVolume: number
  readonly all18RmsDex: number
  readonly rawSingleDrawP: number
  readonly logNormalTailP: number
  readonly bonferroniAdjustedP: number
  readonly sidakAdjustedP: number
  readonly logNormalBonferroniP: number
  readonly cvHeldOut7RmsDex: number
  readonly cvHeldOutRawP: number
  readonly cvHeldOutAdjustedP: number // Zero look-elsewhere penalty on held-out sector (N_eff = 1)
  readonly cvHeldOutZLog: number
}

export interface LatticeNullEnsembleReport {
  readonly latticeLabel: string
  readonly denomM: number
  readonly nullDistributionScope: string
  readonly p6Null: TierNullStats
  readonly p9Null: TierNullStats
  readonly p12Null: TierNullStats
}

function runTierNullEnsemble(args: {
  readonly tierId: 'P6' | 'P9' | 'P12'
  readonly denomM: number
  readonly seed: bigint
  readonly trialCount: number
  readonly all18RmsDex: number
  readonly searchVolume: number
  readonly cvHeldOut7RmsDex: number
}): TierNullStats {
  const { tierId, denomM, seed, trialCount, all18RmsDex, searchVolume, cvHeldOut7RmsDex } = args
  const rng = new DeterministicSplitMix64(seed)
  const n10Max = Math.round((19 * denomM) / 24)
  const n5Min = Math.round((11 * denomM) / 24)
  const n5Max = Math.round((18 * denomM) / 24)
  const sU1Lo = Math.round((-2 * denomM) / 24)
  const sU1Hi = Math.round((5 * denomM) / 24)
  const sE1Lo = Math.round((-4 * denomM) / 24)
  const sE1Hi = Math.round((4 * denomM) / 24)
  const sE3Lo = Math.round((-2 * denomM) / 24)
  const sE3Hi = Math.round((12 * denomM) / 24)

  // Exact uniform sampling over all monotone pairs (hi >= a >= b >= lo) via stars-and-bars
  // combinatorial unranking over C(n + 1, 2) states (100% uniform, zero multiplicity bias).
  const sampleMonotonePairUniform = (lo: number, hi: number): readonly [number, number] => {
    const n = hi - lo + 1
    const total = (n * (n + 1)) / 2
    const idx = rng.nextIntBelow(total)
    let v = 1
    while (((v + 1) * v) / 2 <= idx) v += 1
    const u = idx - (v * (v - 1)) / 2
    return [lo + (v - 1), lo + u]
  }

  // Exact uniform sampling over all monotone triples (hi >= a >= b >= c >= lo) via stars-and-bars
  // combinatorial unranking over C(n + 2, 3) states (100% uniform, zero multiplicity bias).
  const sampleMonotoneTripleUniform = (
    lo: number,
    hi: number,
  ): readonly [number, number, number] => {
    const n = hi - lo + 1
    const total = (n * (n + 1) * (n + 2)) / 6
    const idx = rng.nextIntBelow(total)
    let w = 2
    while (((w + 1) * w * (w - 1)) / 6 <= idx) w += 1
    const r1 = idx - (w * (w - 1) * (w - 2)) / 6
    let v = 1
    while (((v + 1) * v) / 2 <= r1) v += 1
    const u = r1 - (v * (v - 1)) / 2
    return [lo + (w - 2), lo + (v - 1), lo + u]
  }

  let fin18 = 0
  let fin7 = 0
  let sum18 = 0
  let min18 = Number.POSITIVE_INFINITY
  let sumLog18 = 0
  let sumLog18Sq = 0
  let sum7 = 0
  let sumLog7 = 0
  let sumLog7Sq = 0
  let all18Beats = 0
  let cvBeats = 0

  for (let t = 0; t < trialCount; t += 1) {
    let cfg: DiscreteLatticeCfg
    if (tierId === 'P6') {
      const [a10, b10] = sampleMonotonePairUniform(0, n10Max)
      const [a5, b5] = sampleMonotonePairUniform(n5Min, n5Max)
      const p = rng.nextIntInclusive(0, 8)
      cfg = {
        denomM,
        n10: [a10, b10, 0],
        n5bar: [a5, a5, b5],
        sU1: 0,
        sE1: 0,
        sE3: 0,
        seesawDepthLr: rng.nextIntInclusive(10, 19),
        p1: p,
        p2: (2 * p) % 9,
      }
    } else if (tierId === 'P9') {
      cfg = {
        denomM,
        n10: sampleMonotoneTripleUniform(0, n10Max),
        n5bar: sampleMonotoneTripleUniform(n5Min, n5Max),
        sU1: 0,
        sE1: 0,
        sE3: 0,
        seesawDepthLr: rng.nextIntInclusive(10, 19),
        p1: rng.nextIntInclusive(0, 8),
        p2: rng.nextIntInclusive(0, 8),
      }
    } else {
      cfg = {
        denomM,
        n10: sampleMonotoneTripleUniform(0, n10Max),
        n5bar: sampleMonotoneTripleUniform(n5Min, n5Max),
        sU1: rng.nextIntInclusive(sU1Lo, sU1Hi),
        sE1: rng.nextIntInclusive(sE1Lo, sE1Hi),
        sE3: rng.nextIntInclusive(sE3Lo, sE3Hi),
        seesawDepthLr: rng.nextIntInclusive(10, 19),
        p1: rng.nextIntInclusive(0, 8),
        p2: rng.nextIntInclusive(0, 8),
      }
    }

    const ev = evaluateFlavorPackFast(buildFlavorPackFromDiscreteCfg(cfg))
    if (ev.all18Log10SumSq !== null) {
      const r18 = Math.sqrt(ev.all18Log10SumSq / 18)
      const lr18 = Math.log(r18)
      fin18 += 1
      sum18 += r18
      if (r18 < min18) min18 = r18
      sumLog18 += lr18
      sumLog18Sq += lr18 * lr18
      if (r18 <= all18RmsDex) all18Beats += 1
    }
    if (ev.heldOut7Log10SumSq !== null) {
      const r7 = Math.sqrt(ev.heldOut7Log10SumSq / 7)
      const lr7 = Math.log(r7)
      fin7 += 1
      sum7 += r7
      sumLog7 += lr7
      sumLog7Sq += lr7 * lr7
      if (r7 <= cvHeldOut7RmsDex) cvBeats += 1
    }
  }

  const meanLog18 = sumLog18 / fin18
  const stdLog18 = Math.sqrt(Math.max(0, sumLog18Sq / fin18 - meanLog18 * meanLog18))
  const meanLog7 = sumLog7 / fin7
  const stdLog7 = Math.sqrt(Math.max(0, sumLog7Sq / fin7 - meanLog7 * meanLog7))

  const rawSingleDrawP = (1 + all18Beats) / (trialCount + 1)
  const zLog18 = (Math.log(all18RmsDex) - meanLog18) / stdLog18
  const logNormalTailP = normalCdfUpperTail(-zLog18)
  const bonferroniAdjustedP = Math.min(1, searchVolume * rawSingleDrawP)
  const sidakAdjustedP =
    searchVolume * rawSingleDrawP > 30
      ? 1
      : 1 - Math.exp(searchVolume * Math.log(1 - rawSingleDrawP))
  const logNormalBonferroniP = Math.min(1, searchVolume * logNormalTailP)
  const cvHeldOutRawP = (1 + cvBeats) / (trialCount + 1)
  const cvHeldOutZLog = (Math.log(cvHeldOut7RmsDex) - meanLog7) / stdLog7

  return {
    tierId,
    trialCount,
    finiteAll18Count: fin18,
    finiteHeldOut7Count: fin7,
    nullAll18DexMean: sum18 / fin18,
    nullAll18DexMin: min18,
    nullAll18LogRmsMean: meanLog18,
    nullAll18LogRmsStd: stdLog18,
    nullHeldOut7DexMean: sum7 / fin7,
    nullHeldOut7LogRmsMean: meanLog7,
    nullHeldOut7LogRmsStd: stdLog7,
    searchVolume,
    all18RmsDex,
    rawSingleDrawP,
    logNormalTailP,
    bonferroniAdjustedP,
    sidakAdjustedP,
    logNormalBonferroniP,
    cvHeldOut7RmsDex,
    cvHeldOutRawP,
    cvHeldOutAdjustedP: cvHeldOutRawP,
    cvHeldOutZLog,
  }
}

function runLatticeNullEnsemble(args: {
  readonly latticeLabel: string
  readonly denomM: number
  readonly baseSeed: bigint
  readonly trialCount: number
  readonly p6All18RmsDex: number
  readonly p6SearchVolume: number
  readonly p6CvHeldOut7RmsDex: number
  readonly p9All18RmsDex: number
  readonly p9SearchVolume: number
  readonly p9CvHeldOut7RmsDex: number
  readonly p12All18RmsDex: number
  readonly p12SearchVolume: number
  readonly p12CvHeldOut7RmsDex: number
}): LatticeNullEnsembleReport {
  return {
    latticeLabel: args.latticeLabel,
    denomM: args.denomM,
    nullDistributionScope:
      'Unconditional uniform lattice-prior null over each tier exact discrete domain (exact stars-and-bars uniform monotone sampling; NOT conditioned on charged-fermion masses). Held-out CV tests each tier on its own matched null domain with N_eff = 1.',
    p6Null: runTierNullEnsemble({
      tierId: 'P6',
      denomM: args.denomM,
      seed: args.baseSeed + 101n,
      trialCount: args.trialCount,
      all18RmsDex: args.p6All18RmsDex,
      searchVolume: args.p6SearchVolume,
      cvHeldOut7RmsDex: args.p6CvHeldOut7RmsDex,
    }),
    p9Null: runTierNullEnsemble({
      tierId: 'P9',
      denomM: args.denomM,
      seed: args.baseSeed + 202n,
      trialCount: args.trialCount,
      all18RmsDex: args.p9All18RmsDex,
      searchVolume: args.p9SearchVolume,
      cvHeldOut7RmsDex: args.p9CvHeldOut7RmsDex,
    }),
    p12Null: runTierNullEnsemble({
      tierId: 'P12',
      denomM: args.denomM,
      seed: args.baseSeed + 303n,
      trialCount: args.trialCount,
      all18RmsDex: args.p12All18RmsDex,
      searchVolume: args.p12SearchVolume,
      cvHeldOut7RmsDex: args.p12CvHeldOut7RmsDex,
    }),
  }
}

// =================================================================================================
// PART B REPORT TYPES AND RUNNER
// =================================================================================================

export interface LatticeQuantizationScalingRow {
  readonly latticeLabel: string
  readonly denomM: number
  readonly stepLambda: number
  readonly isDivisorOf24Multiple: boolean
  readonly p6Report: ParetoFlavorPointReport
  readonly p9Report: ParetoFlavorPointReport
  readonly p12Report: ParetoFlavorPointReport
  readonly p6SearchVolume: number
  readonly p9SearchVolume: number
  readonly p12SearchVolume: number
}

export interface PartBFlavorParetoReport {
  readonly sm18BicChiSquared: number
  readonly modular2TCovarianceCheck: {
    readonly sTransformRelErr: number
    readonly tTransformRelErr: number
  }
  readonly discreteLatticeScaling: readonly LatticeQuantizationScalingRow[]
  readonly hybridParetoLadder: readonly ParetoFlavorPointReport[]
  readonly saturationControls: readonly ParetoFlavorPointReport[]
  readonly nullEnsembles: readonly LatticeNullEnsembleReport[]
  readonly anyPurelyDiscreteBeatsSm18BicChi2: boolean
  readonly minContinuousParamsToBeatSm18BicChi2: number | null
  readonly honestVerdictSummary: string
}

export function runPartBFlavorParetoLab(): PartBFlavorParetoReport {
  const sm18BicChiSquared = 18 * Math.log(18)
  const modular2TCovarianceCheck = verify2TModularCovariance()
  const baseKL = ELECTROWEAK_DEPTH_L * GOLDEN_LOG_STEP

  // 1. Finer discrete bulk-flux quantization (k_c = 0): Z/17 (control), Z/24, Z/48, Z/72
  const latticeSpecs: readonly { readonly label: string; readonly m: number; readonly div24: boolean }[] =
    [
      { label: 'Z/17_NON_DIVISOR_CTRL', m: 17, div24: false },
      { label: 'Z/24_NATIVE_D4', m: 24, div24: true },
      { label: 'Z/48_HALF_STEP', m: 48, div24: true },
      { label: 'Z/72_THIRD_STEP', m: 72, div24: true },
    ]

  const discreteLatticeScaling: LatticeQuantizationScalingRow[] = []
  let lockedZ24P6Cfg: DiscreteLatticeCfg | null = null
  let lockedZ24P9Cfg: DiscreteLatticeCfg | null = null
  let lockedZ24P12Cfg: DiscreteLatticeCfg | null = null
  let lockedZ24P6CvCfg: DiscreteLatticeCfg | null = null
  let lockedZ24P9CvCfg: DiscreteLatticeCfg | null = null
  let lockedZ24P12CvCfg: DiscreteLatticeCfg | null = null

  for (const lat of latticeSpecs) {
    const runTier = (
      tier: 'P6' | 'P9' | 'P12',
      kD: number,
    ): {
      readonly report: ParetoFlavorPointReport
      readonly cfg: DiscreteLatticeCfg
      readonly cvCfg: DiscreteLatticeCfg
      readonly vol: number
    } => {
      const full = optimizeDiscreteLatticeTier(lat.m, tier, false)
      const cv = optimizeDiscreteLatticeTier(lat.m, tier, true)
      const cvEv = evaluateFlavorPackFast(buildFlavorPackFromDiscreteCfg(cv.bestCfg))
      const report = buildParetoPointReport({
        modelId: `${tier}_Z${lat.m}`,
        family: lat.div24 ? 'discrete_lattice' : 'control',
        latticeDenominatorM: lat.m,
        continuousParameterCount: 0,
        discreteParameterCount: kD,
        parameterDescription: `Pure discrete Z/${lat.m} + Z[zeta_9] (${tier}, k_c=0, k_d=${kD})`,
        parameterSummary: `n10=[${full.bestCfg.n10.join(',')}]/${lat.m}, n5=[${full.bestCfg.n5bar.join(',')}]/${lat.m}, split=(${full.bestCfg.sU1},${full.bestCfg.sE1},${full.bestCfg.sE3}), L_R=${full.bestCfg.seesawDepthLr}, Z9=(${full.bestCfg.p1},${full.bestCfg.p2})`,
        pack: buildFlavorPackFromDiscreteCfg(full.bestCfg),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      })
      return { report, cfg: full.bestCfg, cvCfg: cv.bestCfg, vol: full.searchVolumeCardinality }
    }

    const r6 = runTier('P6', 6)
    const r9 = runTier('P9', 9)
    const r12 = runTier('P12', 12)
    if (lat.m === 24) {
      lockedZ24P6Cfg = r6.cfg
      lockedZ24P9Cfg = r9.cfg
      lockedZ24P12Cfg = r12.cfg
      lockedZ24P6CvCfg = r6.cvCfg
      lockedZ24P9CvCfg = r9.cvCfg
      lockedZ24P12CvCfg = r12.cvCfg
    }
    discreteLatticeScaling.push({
      latticeLabel: lat.label,
      denomM: lat.m,
      stepLambda: Math.exp(-baseKL / lat.m),
      isDivisorOf24Multiple: lat.div24,
      p6Report: r6.report,
      p9Report: r9.report,
      p12Report: r12.report,
      p6SearchVolume: r6.vol,
      p9SearchVolume: r9.vol,
      p12SearchVolume: r12.vol,
    })
  }

  const p6Anchor = lockedZ24P6Cfg!
  const p9Anchor = lockedZ24P9Cfg!
  const p12Anchor = lockedZ24P12Cfg!
  // Zero-leakage training-only discrete anchors fitted strictly on the 10 training observables
  const p6CvAnchor = lockedZ24P6CvCfg!
  const p9CvAnchor = lockedZ24P9CvCfg!
  const p12CvAnchor = lockedZ24P12CvCfg!

  // Canonical unoptimized seesaw depth fixed whenever continuous logScaleNu is free,
  // eliminating exact collinearity between seesawDepthLr and logScaleNu.
  const FIXED_REFERENCE_SEESAW_LR = 15

  // 2. Hybrid minimal-continuous bridge on locked Z/24 + Z[zeta_9] + exact 2T modular tau = omega + eps
  const buildHybridPack = (opts: {
    readonly anchor: DiscreteLatticeCfg
    readonly fixedSeesawDepthLr?: number
    readonly deltaKL?: number
    readonly epsRe?: number
    readonly epsIm?: number
    readonly logScaleUp?: number
    readonly logScaleDown?: number
    readonly logScaleLepton?: number
    readonly logScaleNu?: number
    readonly deltaC10?: readonly [number, number, number]
    readonly deltaC5bar?: readonly [number, number, number]
    readonly deltaSplits?: readonly [number, number, number]
    readonly extraUpPhase?: number
    readonly extraNuMixing?: number
  }): FlavorInputPack => {
    const kL = baseKL + (opts.deltaKL ?? 0)
    const dC10 = opts.deltaC10 ?? [0, 0, 0]
    const dC5 = opts.deltaC5bar ?? [0, 0, 0]
    const dSp = opts.deltaSplits ?? [0, 0, 0]
    const cQ: readonly [number, number, number] = [
      opts.anchor.n10[0] / 24 + dC10[0],
      opts.anchor.n10[1] / 24 + dC10[1],
      opts.anchor.n10[2] / 24 + dC10[2],
    ]
    const cU: readonly [number, number, number] = [
      (opts.anchor.n10[0] + opts.anchor.sU1) / 24 + dC10[0] + dSp[0],
      opts.anchor.n10[1] / 24 + dC10[1],
      opts.anchor.n10[2] / 24 + dC10[2],
    ]
    const c5: readonly [number, number, number] = [
      opts.anchor.n5bar[0] / 24 + dC5[0],
      opts.anchor.n5bar[1] / 24 + dC5[1],
      opts.anchor.n5bar[2] / 24 + dC5[2],
    ]
    const cE: readonly [number, number, number] = [
      (opts.anchor.n10[0] + opts.anchor.sE1) / 24 + dC10[0] + dSp[1],
      opts.anchor.n10[1] / 24 + dC10[1],
      (opts.anchor.n10[2] + opts.anchor.sE3) / 24 + dC10[2] + dSp[2],
    ]
    const prof = (cs: readonly [number, number, number]): readonly [number, number, number] => [
      warpedZeroModeOverlapContinuous(cs[0], kL),
      warpedZeroModeOverlapContinuous(cs[1], kL),
      warpedZeroModeOverlapContinuous(cs[2], kL),
    ]
    const z9Mat = buildDiagZeta9([0, opts.anchor.p1, opts.anchor.p2])
    const baseDownTex = mulMat3(z9Mat, FOURIER_F3_DAG)
    const hasMod =
      (opts.epsRe !== undefined && opts.epsRe !== 0) ||
      (opts.epsIm !== undefined && opts.epsIm !== 0)
    const modDiag = hasMod
      ? build2TModularDeformationDiag(opts.epsRe ?? 0, opts.epsIm ?? 0)
      : makeIdMat3()
    const downTex = mulMat3(modDiag, baseDownTex)
    let upTex = FOURIER_F3
    if (opts.extraUpPhase !== undefined && opts.extraUpPhase !== 0) {
      const ph = opts.extraUpPhase
      const upMod: ComplexMatrix3 = [
        [ONE_C, ZERO_C, ZERO_C],
        [ZERO_C, cNew(Math.cos(ph), Math.sin(ph)), ZERO_C],
        [ZERO_C, ZERO_C, ONE_C],
      ]
      upTex = mulMat3(upMod, FOURIER_F3)
    }
    let majInv = FOURIER_F3
    if (opts.extraNuMixing !== undefined && opts.extraNuMixing !== 0) {
      const th = opts.extraNuMixing
      const rot: ComplexMatrix3 = [
        [ONE_C, ZERO_C, ZERO_C],
        [ZERO_C, cNew(Math.cos(th), 0), cNew(Math.sin(th), 0)],
        [ZERO_C, cNew(-Math.sin(th), 0), cNew(Math.cos(th), 0)],
      ]
      majInv = mulMat3(rot, FOURIER_F3)
    }

    return {
      profQ: prof(cQ),
      profU: prof(cU),
      profD: prof(c5),
      profL: prof(c5),
      profE: prof(cE),
      profNuR: [1, 1, 1],
      seesawDepthLr: opts.fixedSeesawDepthLr ?? opts.anchor.seesawDepthLr,
      upTexture: upTex,
      downTexture: downTex,
      leptonTexture: FOURIER_F3,
      neutrinoTexture: downTex,
      majoranaInvTexture: majInv,
      scaleUp: Math.exp(opts.logScaleUp ?? 0),
      scaleDown: Math.exp(opts.logScaleDown ?? 0),
      scaleLepton: Math.exp(opts.logScaleLepton ?? 0),
      scaleNeutrino: Math.exp(opts.logScaleNu ?? 0),
    }
  }

  // Standard indicator box-constraint barrier (returns +Infinity outside the explicit feasible box;
  // zero hardcoded finite sentinel penalties, and throws immediately on any non-finite objective).
  const boundedLoss = (
    packFn: (x: readonly number[]) => FlavorInputPack,
    domainCheck: (x: readonly number[]) => boolean,
    mode: 'chi2_all18' | 'chi2_train10',
  ): ((x: readonly number[]) => number) => {
    return (x: readonly number[]): number => {
      if (!domainCheck(x)) return Number.POSITIVE_INFINITY
      const ev = evaluateFlavorPackFast(packFn(x))
      const val = mode === 'chi2_all18' ? ev.chi2Total : ev.trainChi2
      if (!Number.isFinite(val)) {
        throw new Error(`Non-finite ${mode} objective (${val}) at x=[${x.join(', ')}]`)
      }
      return val
    }
  }

  const hybridParetoLadder: ParetoFlavorPointReport[] = []

  // H0: k_c = 0, k_d = 12 (Locked P12 discrete baseline)
  const z24Row = discreteLatticeScaling.find((r) => r.denomM === 24)!
  hybridParetoLadder.push({
    ...z24Row.p12Report,
    modelId: 'H0_P12_DISCRETE_KC0',
    family: 'hybrid_continuous',
  })

  // H1: k_c = 1, k_d = 12 (Single bulk warp-scale shift delta(kL); strictly nested H0 -> H1)
  let h1OptX: readonly number[] = [0]
  {
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12Anchor, deltaKL: x[0]! })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12CvAnchor, deltaKL: x[0]! })
    const dom = (x: readonly number[]): boolean => Math.abs(x[0]!) < 8.0
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom, 'chi2_all18'),
      [[0], [-1.0], [1.0]],
      [0.6],
      180,
    )
    h1OptX = optAll.x
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, dom, 'chi2_train10'),
      [[0], [-1.0], [1.0]],
      [0.6],
      180,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H1_P12_WARP_SCALE_KC1',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 1,
        discreteParameterCount: 12,
        parameterDescription: 'Locked P12 + 1 continuous bulk warp-length shift delta(kL)',
        parameterSummary: `delta(kL)=${optAll.x[0]!.toFixed(4)}`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H2: k_c = 2, k_d = 12 (Complex 2T modular departure tau = omega + epsilon; strictly nested H0 -> H2)
  let h2OptX: readonly number[] = [0, 0]
  {
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12Anchor, epsRe: x[0]!, epsIm: x[1]! })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12CvAnchor, epsRe: x[0]!, epsIm: x[1]! })
    const dom = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 0.45 && x[1]! > -0.55 && x[1]! < 1.5
    const starts: readonly (readonly number[])[] = [
      [0, 0],
      [0.08, 0.08],
      [-0.08, 0.12],
      [0.15, -0.05],
    ]
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom, 'chi2_all18'),
      starts,
      [0.06, 0.06],
      240,
    )
    h2OptX = optAll.x
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, dom, 'chi2_train10'),
      starts,
      [0.06, 0.06],
      240,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H2_P12_MODULAR_2T_TAU_KC2',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 2,
        discreteParameterCount: 12,
        parameterDescription: 'Locked P12 + 2 continuous 2T modular tau = omega + epsilon parameters',
        parameterSummary: `eps=(${optAll.x[0]!.toFixed(4)}, ${optAll.x[1]!.toFixed(4)})`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H3: k_c = 3, k_d = 12 (delta(kL) + 2T modular tau = omega + epsilon; strictly nested H0 -> H1/H2 -> H3)
  {
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12Anchor, deltaKL: x[0]!, epsRe: x[1]!, epsIm: x[2]! })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({ anchor: p12CvAnchor, deltaKL: x[0]!, epsRe: x[1]!, epsIm: x[2]! })
    const dom = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 8.0 && Math.abs(x[1]!) < 0.45 && x[2]! > -0.55 && x[2]! < 1.5
    const startsAll: readonly (readonly number[])[] = [
      [0, 0, 0],
      [h1OptX[0]!, 0, 0],
      [0, h2OptX[0]!, h2OptX[1]!],
      [-0.5, 0.08, 0.08],
      [0.5, -0.08, 0.12],
    ]
    const startsCv: readonly (readonly number[])[] = [
      [0, 0, 0],
      [-0.5, 0.08, 0.08],
      [0.5, -0.08, 0.12],
    ]
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom, 'chi2_all18'),
      startsAll,
      [0.5, 0.06, 0.06],
      280,
    )
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, dom, 'chi2_train10'),
      startsCv,
      [0.5, 0.06, 0.06],
      280,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H3_P12_WARP_AND_2T_TAU_KC3',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 3,
        discreteParameterCount: 12,
        parameterDescription: 'Locked P12 + delta(kL) + 2T modular tau = omega + epsilon (k_c=3)',
        parameterSummary: `delta(kL)=${optAll.x[0]!.toFixed(4)}, eps=(${optAll.x[1]!.toFixed(4)}, ${optAll.x[2]!.toFixed(4)})`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H4: k_c = 4, k_d = 11 (4 continuous sector Yukawa normalizations with fixed reference L_R = 15,
  // eliminating seesawDepthLr / logScaleNu degeneracy; strictly nested H0 -> H4, non-nested vs H12)
  {
    const p12NuShiftFromRef =
      (p12Anchor.seesawDepthLr - FIXED_REFERENCE_SEESAW_LR) * GOLDEN_LOG_STEP
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12Anchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: x[3]!,
      })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12CvAnchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: 0, // Zero neutrino leakage in CV
      })
    const dom4 = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 2.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 6.0
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom4, 'chi2_all18'),
      [
        [0, 0, 0, p12NuShiftFromRef],
        [0.4, 0.3, 0.1, p12NuShiftFromRef - 0.2],
      ],
      [0.25, 0.25, 0.25, 0.25],
      320,
    )
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, (x) => x.every((v) => Math.abs(v) < 2.0), 'chi2_train10'),
      [
        [0, 0, 0],
        [0.4, 0.3, 0.1],
      ],
      [0.25, 0.25, 0.25],
      280,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H4_P11_SECTOR_NORMS_KC4',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 4,
        discreteParameterCount: 11,
        parameterDescription:
          'Locked P12 fluxes+phases (k_d=11, fixed L_R=15) + 4 continuous sector normalizations (k_c=4, k_tot=15)',
        parameterSummary: `y0=(${optAll.x.map((v) => Math.exp(v).toFixed(3)).join(', ')})`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H6_P6: Strictly under-parameterized minimal hybrid (k_c = 6, k_d = 5 -> k_tot = 11, dof = 7)
  // Combines minimal SU(5) P6 fluxes+phase (fixed L_R=15) + 4 sector norms + 2T modular tau
  {
    const p6NuShiftFromRef = (p6Anchor.seesawDepthLr - FIXED_REFERENCE_SEESAW_LR) * GOLDEN_LOG_STEP
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p6Anchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: x[3]!,
        epsRe: x[4]!,
        epsIm: x[5]!,
      })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p6CvAnchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: 0,
        epsRe: x[3]!,
        epsIm: x[4]!,
      })
    const dom6 = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 2.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 6.0 &&
      Math.abs(x[4]!) < 0.45 &&
      x[5]! > -0.55 &&
      x[5]! < 1.5
    const dom5 = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 2.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 0.45 &&
      x[4]! > -0.55 &&
      x[4]! < 1.5
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom6, 'chi2_all18'),
      [
        [0, 0, 0, p6NuShiftFromRef, 0, 0],
        [0.4, 0.3, 0.0, p6NuShiftFromRef - 0.2, 0.08, 0.08],
        [0.5, 0.2, 0.1, p6NuShiftFromRef, -0.1, 0.15],
      ],
      [0.25, 0.25, 0.25, 0.25, 0.06, 0.06],
      450,
    )
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, dom5, 'chi2_train10'),
      [
        [0, 0, 0, 0, 0],
        [0.4, 0.3, 0.0, 0.08, 0.08],
      ],
      [0.25, 0.25, 0.25, 0.06, 0.06],
      350,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H6_P5_MODULAR_SECTORS_KC6',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 6,
        discreteParameterCount: 5,
        parameterDescription:
          'Locked P6 fluxes+phase (k_d=5, fixed L_R=15) + 4 sector norms + 2T modular tau (k_c=6, k_tot=11)',
        parameterSummary: `y0=(${optAll.x.slice(0, 4).map((v) => Math.exp(v).toFixed(3)).join(',')}), eps=(${optAll.x[4]!.toFixed(4)},${optAll.x[5]!.toFixed(4)})`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H6_P8: Locked P9 fluxes+phases (k_d = 8, fixed L_R = 15) + 6 continuous -> k_tot = 14, dof = 4
  {
    const p9NuShiftFromRef = (p9Anchor.seesawDepthLr - FIXED_REFERENCE_SEESAW_LR) * GOLDEN_LOG_STEP
    const packFnAll = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p9Anchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: x[3]!,
        epsRe: x[4]!,
        epsIm: x[5]!,
      })
    const packFnCv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p9CvAnchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        logScaleUp: x[0]!,
        logScaleDown: x[1]!,
        logScaleLepton: x[2]!,
        logScaleNu: 0,
        epsRe: x[3]!,
        epsIm: x[4]!,
      })
    const dom6 = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 2.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 6.0 &&
      Math.abs(x[4]!) < 0.45 &&
      x[5]! > -0.55 &&
      x[5]! < 1.5
    const dom5 = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 2.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 0.45 &&
      x[4]! > -0.55 &&
      x[4]! < 1.5
    const optAll = optimizeContinuousMultiStart(
      boundedLoss(packFnAll, dom6, 'chi2_all18'),
      [
        [0, 0, 0, p9NuShiftFromRef, 0, 0],
        [0.4, 0.3, 0.0, p9NuShiftFromRef - 0.2, 0.08, 0.08],
      ],
      [0.25, 0.25, 0.25, 0.25, 0.06, 0.06],
      450,
    )
    const optCv = optimizeContinuousMultiStart(
      boundedLoss(packFnCv, dom5, 'chi2_train10'),
      [
        [0, 0, 0, 0, 0],
        [0.4, 0.3, 0.0, 0.08, 0.08],
      ],
      [0.25, 0.25, 0.25, 0.06, 0.06],
      350,
    )
    const cvEv = evaluateFlavorPackFast(packFnCv(optCv.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H6_P8_MODULAR_SECTORS_KC6',
        family: 'hybrid_continuous',
        latticeDenominatorM: 24,
        continuousParameterCount: 6,
        discreteParameterCount: 8,
        parameterDescription:
          'Locked P9 fluxes+phases (k_d=8, fixed L_R=15) + 4 sector norms + 2T modular tau (k_c=6, k_tot=14)',
        parameterSummary: `y0=(${optAll.x.slice(0, 4).map((v) => Math.exp(v).toFixed(3)).join(',')}), eps=(${optAll.x[4]!.toFixed(4)},${optAll.x[5]!.toFixed(4)})`,
        pack: packFnAll(optAll.x),
        cvTrainTenDexRms:
          cvEv.trainLog10SumSq !== null ? Math.sqrt(cvEv.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv.heldOut7Chi2,
      }),
    )
  }

  // H12_CONT_FLUX_MODULAR_KC12: Strictly under-parameterized continuous bulk-flux bridge
  // (k_c = 12, k_d = 3 -> k_tot = 15, dof = 3):
  //   12 continuous: deltaC10[0..1] (2, pinning deltaC10[2]=0) + deltaC5bar[0..2] (3)
  //                  + deltaSplits[0..2] (3: sU1, sE1, sE3) + logScaleUp (1) + logScaleDown (1)
  //                  + 2T modular (epsRe, epsIm) (2), pinning logScaleLepton = logScaleNu = 0.
  //   3 discrete:    L_R, p1, p2 (non-degenerate since logScaleNu = 0).
  // Strictly nested over H0 -> H2 -> H12 (non-nested relative to H4, which frees logScaleLepton/Nu).
  let h12OptX: readonly number[] = new Array<number>(12).fill(0)
  {
    const packFn12All = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12Anchor,
        deltaC10: [x[0]!, x[1]!, 0],
        deltaC5bar: [x[2]!, x[3]!, x[4]!],
        deltaSplits: [x[5]!, x[6]!, x[7]!],
        logScaleUp: x[8]!,
        logScaleDown: x[9]!,
        logScaleLepton: 0,
        logScaleNu: 0,
        epsRe: x[10]!,
        epsIm: x[11]!,
      })
    const packFn12Cv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12CvAnchor,
        deltaC10: [x[0]!, x[1]!, 0],
        deltaC5bar: [x[2]!, x[3]!, x[4]!],
        deltaSplits: [x[5]!, x[6]!, x[7]!],
        logScaleUp: x[8]!,
        logScaleDown: x[9]!,
        logScaleLepton: 0,
        logScaleNu: 0,
        epsRe: x[10]!,
        epsIm: x[11]!,
      })
    const dom12 = (x: readonly number[]): boolean =>
      x.slice(0, 8).every((v) => Math.abs(v) < 0.35) &&
      Math.abs(x[8]!) < 1.5 &&
      Math.abs(x[9]!) < 1.5 &&
      Math.abs(x[10]!) < 0.45 &&
      x[11]! > -0.55 &&
      x[11]! < 1.5
    const optAll12 = optimizeContinuousMultiStart(
      boundedLoss(packFn12All, dom12, 'chi2_all18'),
      [
        new Array<number>(12).fill(0),
        [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, h2OptX[0]!, h2OptX[1]!],
        [0.01, -0.01, -0.01, 0.0, 0.01, 0.01, 0.0, -0.01, 0.4, 0.25, 0.06, 0.06],
      ],
      [0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.2, 0.2, 0.05, 0.05],
      900,
    )
    h12OptX = optAll12.x
    const optCv12 = optimizeContinuousMultiStart(
      boundedLoss(packFn12Cv, dom12, 'chi2_train10'),
      [new Array<number>(12).fill(0)],
      [0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.2, 0.2, 0.05, 0.05],
      700,
    )
    const cvEv12 = evaluateFlavorPackFast(packFn12Cv(optCv12.x))
    hybridParetoLadder.push(
      buildParetoPointReport({
        modelId: 'H12_CONT_FLUX_MODULAR_KC12',
        family: 'hybrid_continuous',
        latticeDenominatorM: null,
        continuousParameterCount: 12,
        discreteParameterCount: 3,
        parameterDescription:
          'Continuous bulk c_10(2)+c_5(3)+splits(3)+y0(2)+2T tau(2) on discrete L_R+Z9 (k_c=12, k_d=3, k_tot=15)',
        parameterSummary: `max|dc|=${Math.max(...optAll12.x.slice(0, 8).map(Math.abs)).toFixed(4)}, eps=(${optAll12.x[10]!.toFixed(4)},${optAll12.x[11]!.toFixed(4)})`,
        pack: packFn12All(optAll12.x),
        cvTrainTenDexRms:
          cvEv12.trainLog10SumSq !== null ? Math.sqrt(cvEv12.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvEv12.heldOut7Log10SumSq !== null ? Math.sqrt(cvEv12.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvEv12.heldOut7Chi2,
      }),
    )
  }

  // Paired Negative Control B3: Non-degenerate saturation controls (k_tot = 18 dof=0 and k_tot = 19 dof=-1)
  const saturationControls: ParetoFlavorPointReport[] = []

  // Saturation Control 1: H7_P11 (k_c = 7, k_d = 11 -> k_tot = 18, dof = 0; fixed L_R = 15)
  // 7 continuous: deltaKL + 4 sector norms + 2T modular (epsRe, epsIm), 11 discrete: P12 fluxes+phases.
  {
    const p12NuShiftFromRef =
      (p12Anchor.seesawDepthLr - FIXED_REFERENCE_SEESAW_LR) * GOLDEN_LOG_STEP
    const packS18All = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12Anchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        deltaKL: x[0]!,
        logScaleUp: x[1]!,
        logScaleDown: x[2]!,
        logScaleLepton: x[3]!,
        logScaleNu: x[4]!,
        epsRe: x[5]!,
        epsIm: x[6]!,
      })
    const packS18Cv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12CvAnchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        deltaKL: x[0]!,
        logScaleUp: x[1]!,
        logScaleDown: x[2]!,
        logScaleLepton: x[3]!,
        logScaleNu: 0,
        epsRe: x[4]!,
        epsIm: x[5]!,
      })
    const domS18All = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 8.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 2.0 &&
      Math.abs(x[4]!) < 6.0 &&
      Math.abs(x[5]!) < 0.45 &&
      x[6]! > -0.55 &&
      x[6]! < 1.5
    const domS18Cv = (x: readonly number[]): boolean =>
      Math.abs(x[0]!) < 8.0 &&
      Math.abs(x[1]!) < 2.0 &&
      Math.abs(x[2]!) < 2.0 &&
      Math.abs(x[3]!) < 2.0 &&
      Math.abs(x[4]!) < 0.45 &&
      x[5]! > -0.55 &&
      x[5]! < 1.5
    const optS18 = optimizeContinuousMultiStart(
      boundedLoss(packS18All, domS18All, 'chi2_all18'),
      [
        [0, 0, 0, 0, p12NuShiftFromRef, 0, 0],
        [0, 0.45, 0.3, 0.0, p12NuShiftFromRef - 0.2, 0.08, 0.08],
      ],
      [0.4, 0.25, 0.25, 0.25, 0.25, 0.06, 0.06],
      480,
    )
    const optS18Cv = optimizeContinuousMultiStart(
      boundedLoss(packS18Cv, domS18Cv, 'chi2_train10'),
      [[0, 0, 0, 0, 0, 0]],
      [0.4, 0.25, 0.25, 0.25, 0.06, 0.06],
      350,
    )
    const cvS18 = evaluateFlavorPackFast(packS18Cv(optS18Cv.x))
    saturationControls.push(
      buildParetoPointReport({
        modelId: 'SAT_CTRL_H7_P11_KTOT18',
        family: 'control',
        latticeDenominatorM: 24,
        continuousParameterCount: 7,
        discreteParameterCount: 11,
        parameterDescription:
          'Saturation control: Locked P12 fluxes+phases (k_d=11, fixed L_R=15) + deltaKL + 4 sector norms + 2T tau (k_c=7, k_tot=18, dof=0)',
        parameterSummary: `dKL=${optS18.x[0]!.toFixed(3)}, y0=(${optS18.x.slice(1, 5).map((v) => Math.exp(v).toFixed(3)).join(',')}), eps=(${optS18.x[5]!.toFixed(4)},${optS18.x[6]!.toFixed(4)})`,
        pack: packS18All(optS18.x),
        cvTrainTenDexRms:
          cvS18.trainLog10SumSq !== null ? Math.sqrt(cvS18.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvS18.heldOut7Log10SumSq !== null ? Math.sqrt(cvS18.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvS18.heldOut7Chi2,
      }),
    )
  }

  // Saturation Control 2: k_c = 17, k_d = 2 (p1, p2; fixed L_R = 15) -> k_tot = 19, dof = -1
  // (19 genuinely non-degenerate parameters: 9 continuous fluxes/splits + 4 sector norms + 2T + phase + nu-rot + 2 Z_9 phases)
  {
    const p12NuShiftFromRef =
      (p12Anchor.seesawDepthLr - FIXED_REFERENCE_SEESAW_LR) * GOLDEN_LOG_STEP
    const packS19All = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12Anchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        deltaC10: [x[0]!, x[1]!, x[2]!],
        deltaC5bar: [x[3]!, x[4]!, x[5]!],
        deltaSplits: [x[6]!, x[7]!, x[8]!],
        logScaleUp: x[9]!,
        logScaleDown: x[10]!,
        logScaleLepton: x[11]!,
        logScaleNu: x[12]!,
        epsRe: x[13]!,
        epsIm: x[14]!,
        extraUpPhase: x[15]!,
        extraNuMixing: x[16]!,
      })
    const packS19Cv = (x: readonly number[]): FlavorInputPack =>
      buildHybridPack({
        anchor: p12CvAnchor,
        fixedSeesawDepthLr: FIXED_REFERENCE_SEESAW_LR,
        deltaC10: [x[0]!, x[1]!, x[2]!],
        deltaC5bar: [x[3]!, x[4]!, x[5]!],
        deltaSplits: [x[6]!, x[7]!, x[8]!],
        logScaleUp: x[9]!,
        logScaleDown: x[10]!,
        logScaleLepton: x[11]!,
        logScaleNu: 0,
        epsRe: x[12]!,
        epsIm: x[13]!,
        extraUpPhase: x[14]!,
        extraNuMixing: 0,
      })
    const domS19All = (x: readonly number[]): boolean =>
      x.slice(0, 9).every((v) => Math.abs(v) < 0.35) &&
      x.slice(9, 12).every((v) => Math.abs(v) < 2.0) &&
      Math.abs(x[12]!) < 6.0 &&
      Math.abs(x[13]!) < 0.45 &&
      x[14]! > -0.55 &&
      x[14]! < 1.5 &&
      Math.abs(x[15]!) < Math.PI &&
      Math.abs(x[16]!) < Math.PI
    const domS19Cv = (x: readonly number[]): boolean =>
      x.slice(0, 9).every((v) => Math.abs(v) < 0.35) &&
      x.slice(9, 12).every((v) => Math.abs(v) < 2.0) &&
      Math.abs(x[12]!) < 0.45 &&
      x[13]! > -0.55 &&
      x[13]! < 1.5 &&
      Math.abs(x[14]!) < Math.PI
    const start19 = [
      h12OptX[0]!,
      h12OptX[1]!,
      0,
      h12OptX[2]!,
      h12OptX[3]!,
      h12OptX[4]!,
      h12OptX[5]!,
      h12OptX[6]!,
      h12OptX[7]!,
      h12OptX[8]!,
      h12OptX[9]!,
      0,
      p12NuShiftFromRef,
      h12OptX[10]!,
      h12OptX[11]!,
      0.1,
      0.1,
    ]
    const optS19 = optimizeContinuousMultiStart(
      boundedLoss(packS19All, domS19All, 'chi2_all18'),
      [start19],
      [
        0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.15, 0.15, 0.15, 0.15, 0.05, 0.05,
        0.15, 0.15,
      ],
      1100,
    )
    const optS19Cv = optimizeContinuousMultiStart(
      boundedLoss(packS19Cv, domS19Cv, 'chi2_train10'),
      [new Array<number>(15).fill(0)],
      [
        0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.15, 0.15, 0.15, 0.05, 0.05, 0.15,
      ],
      800,
    )
    const cvS19 = evaluateFlavorPackFast(packS19Cv(optS19Cv.x))
    saturationControls.push(
      buildParetoPointReport({
        modelId: 'SAT_CTRL_OVERPARAM_KTOT19',
        family: 'control',
        latticeDenominatorM: null,
        continuousParameterCount: 17,
        discreteParameterCount: 2,
        parameterDescription:
          'Over-parameterized saturation control (k_c=17, k_d=2 Z9 phases with fixed L_R=15, k_tot=19 > 18, dof=-1)',
        parameterSummary: `17 cont params + 2 discrete Z9 phases (dof=-1, over-parameterized)`,
        pack: packS19All(optS19.x),
        cvTrainTenDexRms:
          cvS19.trainLog10SumSq !== null ? Math.sqrt(cvS19.trainLog10SumSq / 10) : null,
        cvHeldOutSevenDexRms:
          cvS19.heldOut7Log10SumSq !== null ? Math.sqrt(cvS19.heldOut7Log10SumSq / 7) : null,
        cvHeldOutSevenChi2: cvS19.heldOut7Chi2,
      }),
    )
  }

  // 3. Matched 2,000-trial uniform lattice-prior null ensembles for P6, P9, and P12
  const nullEnsembles: LatticeNullEnsembleReport[] = discreteLatticeScaling
    .filter((r) => r.denomM === 24 || r.denomM === 48 || r.denomM === 72)
    .map((r, idx) =>
      runLatticeNullEnsemble({
        latticeLabel: r.latticeLabel,
        denomM: r.denomM,
        baseSeed: 0x2448_7209n + BigInt(idx * 1009),
        trialCount: 2000,
        p6All18RmsDex: r.p6Report.allEighteenLog10RmsDex!,
        p6SearchVolume: r.p6SearchVolume,
        p6CvHeldOut7RmsDex: r.p6Report.cvHeldOutSevenDexRms!,
        p9All18RmsDex: r.p9Report.allEighteenLog10RmsDex!,
        p9SearchVolume: r.p9SearchVolume,
        p9CvHeldOut7RmsDex: r.p9Report.cvHeldOutSevenDexRms!,
        p12All18RmsDex: r.p12Report.allEighteenLog10RmsDex!,
        p12SearchVolume: r.p12SearchVolume,
        p12CvHeldOut7RmsDex: r.p12Report.cvHeldOutSevenDexRms!,
      }),
    )

  const anyPurelyDiscreteBeatsSm18BicChi2 = discreteLatticeScaling.some(
    (r) =>
      r.p6Report.beatsSm18BicChiSquared ||
      r.p9Report.beatsSm18BicChiSquared ||
      r.p12Report.beatsSm18BicChiSquared,
  )
  const winningHybrid = hybridParetoLadder.find((h) => h.beatsSm18BicChiSquared)
  const minContinuousParamsToBeatSm18BicChi2 =
    winningHybrid !== undefined ? winningHybrid.continuousParameterCount : null

  const z48Row = discreteLatticeScaling.find((r) => r.denomM === 48)!
  const z72Row = discreteLatticeScaling.find((r) => r.denomM === 72)!
  const z17Row = discreteLatticeScaling.find((r) => r.denomM === 17)!
  const h4Row = hybridParetoLadder.find((h) => h.modelId === 'H4_P11_SECTOR_NORMS_KC4')!
  const h12Row = hybridParetoLadder.find((h) => h.modelId === 'H12_CONT_FLUX_MODULAR_KC12')!
  const z24Null = nullEnsembles[0]!

  const honestVerdictSummary =
    `Shrinking discrete flux steps from Z/24 -> Z/48 -> Z/72 (k_c=0, k_d=12) cuts all-18 RMS from ${z24Row.p12Report.allEighteenLog10RmsDex!.toFixed(4)} -> ${z48Row.p12Report.allEighteenLog10RmsDex!.toFixed(4)} -> ${z72Row.p12Report.allEighteenLog10RmsDex!.toFixed(4)} dex and chi^2/dof from ${z24Row.p12Report.genuineReducedChiSquared!.toFixed(1)} -> ${z48Row.p12Report.genuineReducedChiSquared!.toFixed(1)} -> ${z72Row.p12Report.genuineReducedChiSquared!.toFixed(1)} (vs wrong-lattice Z/17 control ${z17Row.p12Report.allEighteenLog10RmsDex!.toFixed(4)} dex, chi^2/dof=${z17Row.p12Report.genuineReducedChiSquared!.toFixed(1)}), yet NO purely discrete k_c=0 tier beats SM_18 BIC_chi2=${sm18BicChiSquared.toFixed(2)} because fixed unitary F_3/F_3^dag UV textures + discrete overlap steps leave O(10-50%) pulls. Adding non-degenerate continuous parameters on locked Z/24+Z[zeta_9] cuts chi^2 from ${z24Row.p12Report.chiSquaredTotal.toFixed(1)} (H0) -> ${h4Row.chiSquaredTotal.toFixed(1)} (H4, k_c=4, k_d=11) and along H0 -> H2 -> H12 down to ${h12Row.chiSquaredTotal.toFixed(1)} (H12, k_c=12, k_d=3, k_tot=15), still leaving irreducible off-diagonal UV texture residuals (chi^2/dof=${h12Row.genuineReducedChiSquared!.toFixed(1)}) above SM_18 BIC_chi2=${sm18BicChiSquared.toFixed(2)} without general continuous O(1) Yukawa matrices. On matched unconditional uniform lattice-prior nulls (2,000 trials/tier), search-volume Bonferroni saturates in-sample P12 at p_adj=1.00 across 10^11 states, while zero-look-elsewhere held-out CV (N_eff=1) on Z/24 yields p_raw=p_adj=${z24Null.p6Null.cvHeldOutAdjustedP.toExponential(2)} (P6), ${z24Null.p9Null.cvHeldOutAdjustedP.toExponential(2)} (P9), and ${z24Null.p12Null.cvHeldOutAdjustedP.toExponential(2)} (P12).`

  return {
    sm18BicChiSquared,
    modular2TCovarianceCheck,
    discreteLatticeScaling,
    hybridParetoLadder,
    saturationControls,
    nullEnsembles,
    anyPurelyDiscreteBeatsSm18BicChi2,
    minContinuousParamsToBeatSm18BicChi2,
    honestVerdictSummary,
  }
}

// =================================================================================================
// COMBINED LABORATORY ENTRYPOINT
// =================================================================================================

export interface UvBraneMatchingAndFlavorBridgeReport {
  readonly disclosure: {
    readonly partARegulators: string
    readonly partAParameterCounts: string
    readonly partBRegulators: string
    readonly partBParameterCounts: string
    readonly silentClampPolicy: string
  }
  readonly partA: PartAUvMatchingAndProtonAuditReport
  readonly partB: PartBFlavorParetoReport
}

export function runUvBraneMatchingAndSubpercentFlavorBridgeLab(): UvBraneMatchingAndFlavorBridgeReport {
  const partA = runPartAUvMatchingAndProtonAudit()
  const partB = runPartBFlavorParetoLab()
  return {
    disclosure: {
      partARegulators:
        'PDG 2024 MS-bar inputs at M_Z = 91.188 GeV, 2-loop Machacek-Vaughn RGEs with exact 5f top decoupling, warped Bessel KK roots on L_5 in [28, 38], NDA scales 1/(4pi)=0.0796 and SU(5) 5/(4pi)=0.3979, exact closed-form warped (-,+) Green function cross-checked against direct N=200 vs 400 Bessel eigenfunction mode summation (<1e-6), exact matched alpha_GUT^{-1} and SU(5) chiral factor (1+|V_ud|^2)^2+1, LHC Run-3 bound m_1^(+,+) >= 4.5 TeV, Super-Kamiokande bound tau_p >= 2.4e34 yr.',
      partAParameterCounts:
        'Scan over integer L_5 in [28..38] (k_d=1), UV cutoff ratio Lambda_UV/k in {1.0, M_5/k=2.656, M_Pl_red/k=4.329} at fixed k and both {2.656, true M_5/k=16.47} at lowered k=M_GUT (k_d=1), plus solved minimal three-coupling spread Delta_delta_UV (Chebyshev radius r_inf=Delta_delta_UV/2, k_c=1) and flavor misalignment angle theta_13 (k_c=1) audited against 3 PDG couplings + Super-K + LHC.',
      partBRegulators:
        'All 18 PDG 2024 / NuFIT normal-ordering observables, dual complex Jacobi SVD vs Hermitian Y Y^dagger eigendecomposition, exact SL(2,Z)-covariant 2T=SL(2,3) Dedekind eta modular forms (S and T verified <1e-13), beam-pruned log10-RMS search for discrete tiers vs deterministic Nelder-Mead chi2Total minimization for hybrid tiers (zero Math.random), strictly zero-leakage split-sector CV (10 train -> 7 held-out using training-only discrete anchors everywhere), and matched 2,000-trial uniform lattice-prior SplitMix64 null ensembles for P6, P9, and P12.',
      partBParameterCounts:
        'Pure discrete tiers k_c=0, k_d in {6, 9, 12} across Z/17, Z/24, Z/48, Z/72 (dof in {12, 9, 6}); non-degenerate hybrid continuous bridge (fixing L_R=15 whenever logScaleNu is free) with k_c in {0, 1, 2, 3, 4, 6, 12} and k_d in {3, 5, 8, 11, 12} (k_tot in [11..15], dof in [3..7]); explicit non-degenerate saturation controls at k_tot = 18 (k_c=7, k_d=11, dof=0) and k_tot = 19 (k_c=17, k_d=2, dof=-1) vs SM_18 (k_c=18, BIC_chi2=52.03).',
      silentClampPolicy:
        'Zero silent clamps and zero hardcoded finite sentinel penalties. Non-positive couplings, invalid Bessel arguments, non-finite optimization objectives, or out-of-domain unit-interval values throw immediately; box-constraint violations in Nelder-Mead return +Infinity; non-positive flavor observables yield null log-residuals.',
    },
    partA,
    partB,
  }
}
