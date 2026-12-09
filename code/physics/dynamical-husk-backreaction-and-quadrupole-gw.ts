// =================================================================================================
// DYNAMICAL HUSK BACKREACTION AND QUADRUPOLE GRAVITATIONAL WAVES
// =================================================================================================
//
// Strictly deterministic (zero RNG calls, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Exact mathematical mirror of `code/compute/physics/dynamical-husk-backreaction-rust/src/main.rs`.
//
// Three coupled dynamical continuum-gravity pillars:
//   Part 1: Live coupled 3+1D spherical nonlinear polar-areal Einstein-Klein-Gordon ADM solver
//   Part 2: Live 3+1D D_4-Symanzik retarded metric-matter backreaction & quadrupole GW flux
//   Part 3: Live coupled 5D AdS_5 Shiromizu-Maeda-Sasaki cosmological backreaction
// =================================================================================================

export const L_BULK = 1.0
export const G5 = 1.0
export const G4 = G5 / L_BULK
export const SIGMA_RS = 3.0 / (4.0 * Math.PI * G5 * L_BULK)

function at(arr: Float64Array | readonly number[], idx: number, label = 'index'): number {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

// =================================================================================================
// PART 1: SPHERICAL NONLINEAR POLAR-AREAL EINSTEIN-KLEIN-GORDON ADM BACKREACTION
// =================================================================================================

export interface EkgMetricSlice {
  readonly a: Float64Array
  readonly alpha: Float64Array
  readonly xRatio: Float64Array
  readonly mass: Float64Array
  readonly compaction: Float64Array
  readonly alphaCenter: number
  readonly maxHamiltonianRk4Err: number
  readonly maxPolarSlicingRk4Err: number
  readonly maxHamiltonianAnalyticErr: number
}

export interface EkgSamplePoint {
  readonly t: number
  readonly max2mOverR: number
  readonly alphaCenter: number
  readonly admMass: number
}

export interface EkgRunSummary {
  readonly label: string
  readonly amplitude: number
  readonly gCoupling: number
  readonly nCells: number
  readonly nSteps: number
  readonly rMax: number
  readonly tEnd: number
  readonly initialAdmMass: number
  readonly finalAdmMass: number
  readonly maxAdmMassRelDrift: number
  readonly maxCompaction2mOverR: number
  readonly peakCompactionTime: number
  readonly peakCompactionRadius: number
  readonly minCentralLapse: number
  readonly finalCentralLapse: number
  readonly maxHamiltonianOdeResidual: number
  readonly maxPolarSlicingOdeResidual: number
  readonly maxHamiltonianAnalyticResidual: number
  readonly momentumConstraintRelL2: number
  readonly momentumConstraintAbsMax: number
  readonly sampleTimes: readonly EkgSamplePoint[]
}

export function phi1(x: number): number {
  if (Math.abs(x) < 1e-5) {
    return 1.0 + x * (0.5 + x * (1.0 / 6.0 + x * (1.0 / 24.0 + x / 120.0)))
  }
  return Math.expm1(x) / x
}

/**
 * Live nonlinear polar-areal elliptic constraint solver.
 * Optional `hamSign` (+1 exact, -1 corrupted mutant) and `polarSign` (+1 exact, -1 corrupted mutant)
 * allow live perturbed-computation negative-control checks.
 */
export function solveEkgConstraints(
  phiR: Float64Array,
  pi: Float64Array,
  dr: number,
  gCoupling: number,
  verifyRk4: boolean,
  hamCurvSign = 1.0,
  polarCurvSign = 1.0,
): EkgMetricSlice {
  const n = phiR.length
  const a = new Float64Array(n).fill(1.0)
  const alpha = new Float64Array(n).fill(1.0)
  const xRatio = new Float64Array(n).fill(1.0)
  const mass = new Float64Array(n)
  const compaction = new Float64Array(n)

  if (gCoupling === 0.0) {
    return {
      a,
      alpha,
      xRatio,
      mass,
      compaction,
      alphaCenter: 1.0,
      maxHamiltonianRk4Err: 0.0,
      maxPolarSlicingRk4Err: 0.0,
      maxHamiltonianAnalyticErr: 0.0,
    }
  }

  const h = 0.5 * dr
  const pCenter = new Float64Array(n)
  let qLeft = 0.0
  let pLeft = 0.0

  let aLogRk4Face = 0.0
  let bLogRk4Face = 0.0
  const aLogRk4Center = new Float64Array(n)
  const bLogRk4Center = new Float64Array(n)
  let maxHamAnalyticErr = 0.0
  let maxHamRk4Err = 0.0
  let maxPolRk4Err = 0.0
  const mutatedHam = hamCurvSign !== 1.0
  const runRk4 = verifyRk4 || mutatedHam

  for (let j = 0; j < n; j++) {
    const rL = j * dr
    const rJ = (j + 0.5) * dr
    const pV = at(pi, j)
    const phV = at(phiR, j)
    const sJ = 4.0 * Math.PI * gCoupling * rJ * (pV * pV + phV * phV)

    const decayH = Math.exp(-sJ * h)
    const stepH = h * phi1(-sJ * h)
    const qJ = decayH * qLeft + stepH
    const qR = decayH * qJ + stepH

    const pJ = pLeft + sJ * h
    const pR = pJ + sJ * h

    const rawU = qJ / rJ
    const uJ = rawU < 1e-30 ? 1e-30 : rawU > 1.0 ? 1.0 : rawU
    const aJ = 1.0 / Math.sqrt(uJ)
    const mJ = 0.5 * (rJ - qJ)
    const compJ = 1.0 - uJ

    a[j] = aJ
    mass[j] = mJ
    compaction[j] = compJ
    pCenter[j] = pJ

    const dqDr = 1.0 - sJ * qJ
    const duDr = (dqDr * rJ - qJ) / (rJ * rJ)
    const dLnALhs = -duDr / (2.0 * uJ)
    const dLnARhs = hamCurvSign * ((1.0 - aJ * aJ) / (2.0 * rJ)) + 0.5 * sJ
    const errAnalytic = Math.abs(dLnALhs - dLnARhs)
    if (errAnalytic > maxHamAnalyticErr) {
      maxHamAnalyticErr = errAnalytic
    }

    if (runRk4) {
      const rhsA = (r: number, aLog: number): number => {
        if (r < 1e-14) {
          return 0.25 * sJ
        }
        return hamCurvSign * ((1.0 - Math.exp(2.0 * aLog)) / (2.0 * r)) + 0.5 * sJ
      }
      const rhsB = (r: number, aLog: number): number => {
        if (r < 1e-14) {
          return 0.75 * sJ
        }
        return polarCurvSign * ((Math.exp(2.0 * aLog) - 1.0) / (2.0 * r)) + 0.5 * sJ
      }

      const subSteps = 16
      const dh = h / subSteps
      let rCur = rL
      let aCur = aLogRk4Face
      let bCur = bLogRk4Face

      for (let s = 0; s < subSteps; s++) {
        const k1a = rhsA(rCur, aCur)
        const k1b = rhsB(rCur, aCur)
        const k2a = rhsA(rCur + 0.5 * dh, aCur + 0.5 * dh * k1a)
        const k2b = rhsB(rCur + 0.5 * dh, aCur + 0.5 * dh * k1a)
        const k3a = rhsA(rCur + 0.5 * dh, aCur + 0.5 * dh * k2a)
        const k3b = rhsB(rCur + 0.5 * dh, aCur + 0.5 * dh * k2a)
        const k4a = rhsA(rCur + dh, aCur + dh * k3a)
        const k4b = rhsB(rCur + dh, aCur + dh * k3a)
        aCur += (dh / 6.0) * (k1a + 2.0 * k2a + 2.0 * k3a + k4a)
        bCur += (dh / 6.0) * (k1b + 2.0 * k2b + 2.0 * k3b + k4b)
        rCur += dh
      }
      aLogRk4Center[j] = aCur
      bLogRk4Center[j] = bCur

      for (let s = 0; s < subSteps; s++) {
        const k1a = rhsA(rCur, aCur)
        const k1b = rhsB(rCur, aCur)
        const k2a = rhsA(rCur + 0.5 * dh, aCur + 0.5 * dh * k1a)
        const k2b = rhsB(rCur + 0.5 * dh, aCur + 0.5 * dh * k1a)
        const k3a = rhsA(rCur + 0.5 * dh, aCur + 0.5 * dh * k2a)
        const k3b = rhsB(rCur + 0.5 * dh, aCur + 0.5 * dh * k2a)
        const k4a = rhsA(rCur + dh, aCur + dh * k3a)
        const k4b = rhsB(rCur + dh, aCur + dh * k3a)
        aCur += (dh / 6.0) * (k1a + 2.0 * k2a + 2.0 * k3a + k4a)
        bCur += (dh / 6.0) * (k1b + 2.0 * k2b + 2.0 * k3b + k4b)
        rCur += dh
      }
      aLogRk4Face = aCur
      bLogRk4Face = bCur

      if (mutatedHam) {
        // Live mutant path: feed the mutated Hamiltonian ODE metric directly into the returned slice
        // (and thus into `ekgRhs` at every RK4 substep), while checking it against the true `+1` solution.
        const aMut = Math.exp(Math.max(-20.0, Math.min(20.0, aLogRk4Center[j]!)))
        const uMut = 1.0 / (aMut * aMut)
        a[j] = aMut
        compaction[j] = 1.0 - uMut
        mass[j] = 0.5 * rJ * (1.0 - uMut)
        if (verifyRk4) {
          const hErr = Math.abs(Math.log(aMut) - Math.log(aJ))
          if (hErr > maxHamRk4Err) maxHamRk4Err = hErr
        }
      }
    }

    qLeft = qR
    pLeft = pR
  }

  const pMax = pLeft
  const alphaCenter = Math.exp(-pMax)
  const bShift = bLogRk4Face + aLogRk4Face

  for (let j = 0; j < n; j++) {
    const aJ = at(a, j)
    const eShift = Math.exp(at(pCenter, j) - pMax)
    const alpJ = eShift / aJ
    alpha[j] = alpJ
    xRatio[j] = alpJ / aJ

    if (verifyRk4 && !mutatedHam) {
      const aExactLog = Math.log(aJ)
      const bExactLog = Math.log(alpJ)
      const hErr = Math.abs(aExactLog - at(aLogRk4Center, j))
      const pErr = Math.abs(bExactLog - (at(bLogRk4Center, j) - bShift))
      if (hErr > maxHamRk4Err) maxHamRk4Err = hErr
      if (pErr > maxPolRk4Err) maxPolRk4Err = pErr
    }
  }

  return {
    a,
    alpha,
    xRatio,
    mass,
    compaction,
    alphaCenter,
    maxHamiltonianRk4Err: maxHamRk4Err,
    maxPolarSlicingRk4Err: maxPolRk4Err,
    maxHamiltonianAnalyticErr: maxHamAnalyticErr,
  }
}

function ekgRhs(
  phiR: Float64Array,
  pi: Float64Array,
  xRatio: Float64Array,
  dr: number,
  koEps: number,
  dphiDt: Float64Array,
  dpiDt: Float64Array,
): void {
  const n = phiR.length
  const getPhi = (idx: number): number => {
    if (idx < 0) return -at(phiR, -idx - 1)
    if (idx >= n) return at(phiR, n - 1)
    return at(phiR, idx)
  }
  const getPi = (idx: number): number => {
    if (idx < 0) return at(pi, -idx - 1)
    if (idx >= n) return at(pi, n - 1)
    return at(pi, idx)
  }
  const getFPi = (idx: number): number => {
    if (idx < 0) {
      const m = -idx - 1
      return at(xRatio, m) * at(pi, m)
    }
    if (idx >= n) {
      return at(xRatio, n - 1) * at(pi, n - 1)
    }
    return at(xRatio, idx) * at(pi, idx)
  }
  const getGPhi = (idx: number): number => {
    if (idx < 0) {
      const m = -idx - 1
      const rM = (m + 0.5) * dr
      return -(rM * rM * at(xRatio, m) * at(phiR, m))
    }
    if (idx >= n) {
      const rM = (n - 1 + 0.5) * dr
      return rM * rM * at(xRatio, n - 1) * at(phiR, n - 1)
    }
    const rM = (idx + 0.5) * dr
    return rM * rM * at(xRatio, idx) * at(phiR, idx)
  }

  for (let j = 0; j < n; j++) {
    const rJ = (j + 0.5) * dr
    if (j + 2 < n) {
      let rhsPhi =
        (-getFPi(j + 2) + 8.0 * getFPi(j + 1) - 8.0 * getFPi(j - 1) + getFPi(j - 2)) / (12.0 * dr)
      let rhsPi =
        (-getGPhi(j + 2) + 8.0 * getGPhi(j + 1) - 8.0 * getGPhi(j - 1) + getGPhi(j - 2)) /
        (12.0 * dr * rJ * rJ)

      if (koEps > 0.0) {
        const d4Phi =
          getPhi(j - 2) - 4.0 * getPhi(j - 1) + 6.0 * getPhi(j) - 4.0 * getPhi(j + 1) + getPhi(j + 2)
        const d4Pi =
          getPi(j - 2) - 4.0 * getPi(j - 1) + 6.0 * getPi(j) - 4.0 * getPi(j + 1) + getPi(j + 2)
        rhsPhi -= (koEps / (16.0 * dr)) * d4Phi
        rhsPi -= (koEps / (16.0 * dr)) * d4Pi
      }

      dphiDt[j] = rhsPhi
      dpiDt[j] = rhsPi
    } else {
      const x = at(xRatio, j)
      const dphiDr = (at(phiR, j) - at(phiR, j - 1)) / dr
      const dpiDr = (at(pi, j) - at(pi, j - 1)) / dr
      dphiDt[j] = -x * (dphiDr + at(phiR, j) / rJ)
      dpiDt[j] = -x * (dpiDr + at(pi, j) / rJ)
    }
  }
}

export function runEkgEvolution(
  label: string,
  amplitude: number,
  gCoupling: number,
  nCells: number,
  rMax: number,
  tEnd: number,
  momentumSign = 1.0,
  hamCurvSign = 1.0,
): EkgRunSummary {
  const dr = rMax / nCells
  const dt = 0.25 * dr
  const nSteps = Math.round(tEnd / dt)
  const actualTEnd = nSteps * dt

  const r0 = 3.2
  const sigma = 0.65
  const phiR = new Float64Array(nCells)
  const pi = new Float64Array(nCells)
  for (let j = 0; j < nCells; j++) {
    const r = (j + 0.5) * dr
    const z = (r - r0) / sigma
    const phi0 = amplitude * Math.exp(-z * z)
    const dphi0 = ((-2.0 * z) / sigma) * phi0
    phiR[j] = dphi0
    pi[j] = dphi0 + phi0 / r
  }

  const koEps = 0.02
  let metric = solveEkgConstraints(phiR, pi, dr, gCoupling, true, hamCurvSign, 1.0)
  const initialAdmMass = at(metric.mass, nCells - 1)

  let maxAdmRelDrift = 0.0
  let maxCompaction = 0.0
  let peakCompTime = 0.0
  let peakCompRadius = 0.0
  let minCentralLapse = metric.alphaCenter
  let maxHamRk4 = metric.maxHamiltonianRk4Err
  let maxPolRk4 = metric.maxPolarSlicingRk4Err
  let maxHamAnalytic = metric.maxHamiltonianAnalyticErr

  let prevA = metric.a.slice()
  let currA = metric.a.slice()
  let currAlpha = metric.alpha.slice()
  let currPhi = phiR.slice()
  let currPi = pi.slice()
  let momErrSqSum = 0.0
  let momRefSqSum = 0.0
  let momAbsMax = 0.0

  const sampleTimes: EkgSamplePoint[] = []
  const sampleStride = Math.max(1, Math.floor(nSteps / 10))
  const checkStride = Math.max(1, Math.floor(nSteps / 24))

  const k1Phi = new Float64Array(nCells)
  const k1Pi = new Float64Array(nCells)
  const k2Phi = new Float64Array(nCells)
  const k2Pi = new Float64Array(nCells)
  const k3Phi = new Float64Array(nCells)
  const k3Pi = new Float64Array(nCells)
  const k4Phi = new Float64Array(nCells)
  const k4Pi = new Float64Array(nCells)
  const tmpPhi = new Float64Array(nCells)
  const tmpPi = new Float64Array(nCells)

  for (let step = 0; step <= nSteps; step++) {
    const t = step * dt
    let stepMaxComp = 0.0
    let stepMaxR = 0.0
    for (let j = 0; j < nCells; j++) {
      const c = at(metric.compaction, j)
      if (c > stepMaxComp) {
        stepMaxComp = c
        stepMaxR = (j + 0.5) * dr
      }
    }
    if (stepMaxComp > maxCompaction) {
      maxCompaction = stepMaxComp
      peakCompTime = t
      peakCompRadius = stepMaxR
    }
    if (metric.alphaCenter < minCentralLapse) {
      minCentralLapse = metric.alphaCenter
    }
    const mAdm = at(metric.mass, nCells - 1)
    if (initialAdmMass > 1e-12) {
      const rel = Math.abs(mAdm - initialAdmMass) / initialAdmMass
      if (rel > maxAdmRelDrift) maxAdmRelDrift = rel
    }
    if (metric.maxHamiltonianRk4Err > maxHamRk4) maxHamRk4 = metric.maxHamiltonianRk4Err
    if (metric.maxPolarSlicingRk4Err > maxPolRk4) maxPolRk4 = metric.maxPolarSlicingRk4Err
    if (metric.maxHamiltonianAnalyticErr > maxHamAnalytic) {
      maxHamAnalytic = metric.maxHamiltonianAnalyticErr
    }

    if (step % sampleStride === 0 || step === nSteps) {
      sampleTimes.push({
        t,
        max2mOverR: stepMaxComp,
        alphaCenter: metric.alphaCenter,
        admMass: mAdm,
      })
    }

    if (step === nSteps) break

    ekgRhs(phiR, pi, metric.xRatio, dr, koEps, k1Phi, k1Pi)

    for (let j = 0; j < nCells; j++) {
      tmpPhi[j] = at(phiR, j) + 0.5 * dt * at(k1Phi, j)
      tmpPi[j] = at(pi, j) + 0.5 * dt * at(k1Pi, j)
    }
    const m2 = solveEkgConstraints(tmpPhi, tmpPi, dr, gCoupling, false, hamCurvSign, 1.0)
    ekgRhs(tmpPhi, tmpPi, m2.xRatio, dr, koEps, k2Phi, k2Pi)

    for (let j = 0; j < nCells; j++) {
      tmpPhi[j] = at(phiR, j) + 0.5 * dt * at(k2Phi, j)
      tmpPi[j] = at(pi, j) + 0.5 * dt * at(k2Pi, j)
    }
    const m3 = solveEkgConstraints(tmpPhi, tmpPi, dr, gCoupling, false, hamCurvSign, 1.0)
    ekgRhs(tmpPhi, tmpPi, m3.xRatio, dr, koEps, k3Phi, k3Pi)

    for (let j = 0; j < nCells; j++) {
      tmpPhi[j] = at(phiR, j) + dt * at(k3Phi, j)
      tmpPi[j] = at(pi, j) + dt * at(k3Pi, j)
    }
    const m4 = solveEkgConstraints(tmpPhi, tmpPi, dr, gCoupling, false, hamCurvSign, 1.0)
    ekgRhs(tmpPhi, tmpPi, m4.xRatio, dr, koEps, k4Phi, k4Pi)

    for (let j = 0; j < nCells; j++) {
      phiR[j] =
        at(phiR, j) +
        (dt / 6.0) * (at(k1Phi, j) + 2.0 * at(k2Phi, j) + 2.0 * at(k3Phi, j) + at(k4Phi, j))
      pi[j] =
        at(pi, j) + (dt / 6.0) * (at(k1Pi, j) + 2.0 * at(k2Pi, j) + 2.0 * at(k3Pi, j) + at(k4Pi, j))
    }

    const doRk4Verify = (step + 1) % checkStride === 0 || step + 1 === nSteps
    const nextMetric = solveEkgConstraints(phiR, pi, dr, gCoupling, doRk4Verify, hamCurvSign, 1.0)

    if (step >= 1 && gCoupling > 0.0) {
      for (let j = 2; j < nCells - 4; j++) {
        const rJ = (j + 0.5) * dr
        const daDtNum = (at(nextMetric.a, j) - at(prevA, j)) / (2.0 * dt)
        const daDtExact =
          momentumSign * 4.0 * Math.PI * gCoupling * rJ * at(currAlpha, j) * at(currPhi, j) * at(currPi, j)
        const diff = daDtNum - daDtExact
        momErrSqSum += diff * diff
        momRefSqSum += daDtExact * daDtExact
        const ad = Math.abs(diff)
        if (ad > momAbsMax) momAbsMax = ad
      }
    }

    prevA = currA
    currA = nextMetric.a.slice()
    currAlpha = nextMetric.alpha.slice()
    currPhi = phiR.slice()
    currPi = pi.slice()
    metric = nextMetric
  }

  return {
    label,
    amplitude,
    gCoupling,
    nCells,
    nSteps,
    rMax,
    tEnd: actualTEnd,
    initialAdmMass,
    finalAdmMass: at(metric.mass, nCells - 1),
    maxAdmMassRelDrift: maxAdmRelDrift,
    maxCompaction2mOverR: maxCompaction,
    peakCompactionTime: peakCompTime,
    peakCompactionRadius: peakCompRadius,
    minCentralLapse,
    finalCentralLapse: metric.alphaCenter,
    maxHamiltonianOdeResidual: maxHamRk4,
    maxPolarSlicingOdeResidual: maxPolRk4,
    maxHamiltonianAnalyticResidual: maxHamAnalytic,
    momentumConstraintRelL2: momRefSqSum > 1e-24 ? Math.sqrt(momErrSqSum / momRefSqSum) : 0.0,
    momentumConstraintAbsMax: momAbsMax,
    sampleTimes,
  }
}

// =================================================================================================
// PART 2: LIVE 3+1D D_4-SYMANZIK RETARDED METRIC-MATTER BACKREACTION & QUADRUPOLE GW FLUX
// =================================================================================================

export type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
]

export interface LatticeGwRun {
  readonly dt: number
  readonly nSteps: number
  readonly rawPower: number
  readonly breathingNullPower: number
  readonly maxTtTraceErr: number
  readonly maxTtTransverseErr: number
  readonly maxTtIdempotenceErr: number
  readonly equatorialAnisotropy: number
  readonly ray3dAnisotropy: number
}

export interface QuadrupoleGwSummary {
  readonly gridL: number
  readonly coarseGridL: number
  readonly lPhys: number
  readonly hSpacing: number
  readonly coarseHSpacing: number
  readonly rExtract: number
  readonly rSponge: number
  readonly mu: number
  readonly rOrbitSep: number
  readonly omegaOrb: number
  readonly omegaGw: number
  readonly kRExtract: number
  readonly dt: number
  readonly nSteps: number
  readonly analyticQuadrupolePower: number
  readonly d4RawIsaacsonPower: number
  readonly d4RawPowerRatioToAnalytic: number
  readonly d4CoarseRawIsaacsonPower: number
  readonly d4CoarseRawPowerRatioToAnalytic: number
  readonly d4RichardsonIsaacsonPower: number
  readonly d4RichardsonPowerRatioToAnalytic: number
  readonly z3RawIsaacsonPower: number
  readonly z3RawPowerRatioToAnalytic: number
  readonly maxTtTraceErr: number
  readonly maxTtTransverseErr: number
  readonly maxTtIdempotenceErr: number
  readonly breathingMonopolePowerNull: number
  readonly d4EquatorialFluxAnisotropy: number
  readonly z3EquatorialFluxAnisotropy: number
  readonly equatorialIsotropyGainD4OverZ3: number
  readonly d43dRayWavefrontAnisotropy: number
  readonly z33dRayWavefrontAnisotropy: number
  readonly ray3dIsotropyGainD4OverZ3: number
  readonly analyticDispersionAnisotropyD4: number
  readonly analyticDispersionAnisotropyZ3: number
  readonly analyticDispersionGainD4OverZ3: number
}

/** Exact 3D symmetric transverse-traceless projector Lambda_{ij,kl}(n) with optional trace-coeff mutant. */
export function projectTT(
  n: readonly [number, number, number],
  h: Mat3,
  traceCoeff = 0.5,
): Mat3 {
  const p: Mat3 = [
    [1.0 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]],
    [-n[1] * n[0], 1.0 - n[1] * n[1], -n[1] * n[2]],
    [-n[2] * n[0], -n[2] * n[1], 1.0 - n[2] * n[2]],
  ]
  const ph: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    const pi = p[i]!
    const phi = ph[i]!
    for (let l = 0; l < 3; l++) {
      phi[l] = pi[0] * h[0]![l]! + pi[1] * h[1]![l]! + pi[2] * h[2]![l]!
    }
  }
  const trPh = ph[0]![0]! + ph[1]![1]! + ph[2]![2]!
  const out: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let i = 0; i < 3; i++) {
    const phi = ph[i]!
    const pi = p[i]!
    const outI = out[i]!
    for (let j = 0; j < 3; j++) {
      const pj = p[j]!
      const php = phi[0] * pj[0] + phi[1] * pj[1] + phi[2] * pj[2]
      outI[j] = php - traceCoeff * pi[j]! * trPh
    }
  }
  return out
}

export function gaussLegendre(n: number): readonly [number, number][] {
  const out: [number, number][] = new Array(n)
  const m = Math.ceil(n / 2)
  for (let i = 0; i < m; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    for (let iter = 0; iter < 32; iter++) {
      let p1 = 1.0
      let p2 = 0.0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2.0 * j - 1.0) * z * p2 - (j - 1.0) * p3) / j
      }
      const pp = (n * (z * p1 - p2)) / (z * z - 1.0)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    let p1 = 1.0
    let p2 = 0.0
    for (let j = 1; j <= n; j++) {
      const p3 = p2
      p2 = p1
      p1 = ((2.0 * j - 1.0) * z * p2 - (j - 1.0) * p3) / j
    }
    const pp = (n * (z * p1 - p2)) / (z * z - 1.0)
    const w = 2.0 / ((1.0 - z * z) * pp * pp)
    out[i] = [-z, w]
    out[n - 1 - i] = [z, w]
  }
  return out
}

function idx3(l: number, x: number, y: number, z: number): number {
  return (x * l + y) * l + z
}

function remEuclid(a: number, m: number): number {
  const r = a % m
  return r < 0 ? r + m : r
}

function lagrange4Weights(u: number): [number, number, number, number] {
  return [
    (-u * (u - 1.0) * (u - 2.0)) / 6.0,
    ((u + 1.0) * (u - 1.0) * (u - 2.0)) / 2.0,
    (-(u + 1.0) * u * (u - 2.0)) / 2.0,
    ((u + 1.0) * u * (u - 1.0)) / 6.0,
  ]
}

function interpTricubic(field: Float64Array, l: number, gx: number, gy: number, gz: number): number {
  const ix = Math.floor(gx)
  const iy = Math.floor(gy)
  const iz = Math.floor(gz)
  const wx = lagrange4Weights(gx - ix)
  const wy = lagrange4Weights(gy - iy)
  const wz = lagrange4Weights(gz - iz)

  let acc = 0.0
  for (let dx = 0; dx < 4; dx++) {
    const px = remEuclid(ix + dx - 1, l)
    const wxV = wx[dx]!
    for (let dy = 0; dy < 4; dy++) {
      const py = remEuclid(iy + dy - 1, l)
      const wxy = wxV * wy[dy]!
      const base = (px * l + py) * l
      for (let dz = 0; dz < 4; dz++) {
        const pz = remEuclid(iz + dz - 1, l)
        acc += wxy * wz[dz]! * field[base + pz]!
      }
    }
  }
  return acc
}

function waveStep3d(
  uPrev: Float64Array,
  uCurr: Float64Array,
  uNext: Float64Array,
  l: number,
  h: number,
  dt: number,
  useD4: boolean,
  gamma: Float64Array,
  pot: Float64Array,
  srcKernel: Float64Array,
  srcAmp: number,
): void {
  const dt2 = dt * dt
  const invH2 = 1.0 / (h * h)
  const w1 = useD4 ? 1.0 / 3.0 : 1.0
  const w2 = useD4 ? 1.0 / 6.0 : 0.0
  const diagW = 6.0 * w1 + 12.0 * w2

  for (let x = 0; x < l; x++) {
    const xm = x === 0 ? l - 1 : x - 1
    const xp = x + 1 === l ? 0 : x + 1
    for (let y = 0; y < l; y++) {
      const ym = y === 0 ? l - 1 : y - 1
      const yp = y + 1 === l ? 0 : y + 1
      for (let z = 0; z < l; z++) {
        const zm = z === 0 ? l - 1 : z - 1
        const zp = z + 1 === l ? 0 : z + 1

        const c = idx3(l, x, y, z)
        const u0 = uCurr[c]!
        const sum1 =
          uCurr[idx3(l, xm, y, z)]! +
          uCurr[idx3(l, xp, y, z)]! +
          uCurr[idx3(l, x, ym, z)]! +
          uCurr[idx3(l, x, yp, z)]! +
          uCurr[idx3(l, x, y, zm)]! +
          uCurr[idx3(l, x, y, zp)]!

        let lap: number
        if (useD4) {
          const sum2 =
            uCurr[idx3(l, xm, ym, z)]! +
            uCurr[idx3(l, xm, yp, z)]! +
            uCurr[idx3(l, xp, ym, z)]! +
            uCurr[idx3(l, xp, yp, z)]! +
            uCurr[idx3(l, xm, y, zm)]! +
            uCurr[idx3(l, xm, y, zp)]! +
            uCurr[idx3(l, xp, y, zm)]! +
            uCurr[idx3(l, xp, y, zp)]! +
            uCurr[idx3(l, x, ym, zm)]! +
            uCurr[idx3(l, x, ym, zp)]! +
            uCurr[idx3(l, x, yp, zm)]! +
            uCurr[idx3(l, x, yp, zp)]!
          lap = (w1 * sum1 + w2 * sum2 - diagW * u0) * invH2
        } else {
          lap = (sum1 - 6.0 * u0) * invH2
        }

        const gdt = gamma[c]! * dt
        const halfPdt2 = 0.5 * pot[c]! * dt2
        const rhs =
          2.0 * u0 - (1.0 - gdt + halfPdt2) * uPrev[c]! + dt2 * (lap + srcAmp * srcKernel[c]!)
        uNext[c] = rhs / (1.0 + gdt + halfPdt2)
      }
    }
  }
}

export function runLatticeGw(
  l: number,
  lPhys: number,
  rExtract: number,
  rSponge: number,
  mu: number,
  rOrbitSep: number,
  omegaOrb: number,
  useD4: boolean,
  traceCoeff = 0.5,
  srcPrefactorScale = 1.0,
): LatticeGwRun {
  const h = lPhys / l
  const n3 = l * l * l
  const centerIdx = 0.5 * l
  const omegaGw = 2.0 * omegaOrb
  const tGw = (2.0 * Math.PI) / omegaGw
  const dtRatio = 0.5
  const stepsPerPeriod = Math.max(24, Math.ceil(tGw / (dtRatio * h)))
  const dt = tGw / stepsPerPeriod
  const tRamp = 1.5 * tGw
  const tWait = tRamp + rExtract + 1.5 * tGw
  const stepStartAvg = Math.ceil(tWait / dt)
  const nSteps = stepStartAvg + stepsPerPeriod

  const srcKernel = new Float64Array(n3)
  const gamma = new Float64Array(n3)
  const pot = new Float64Array(n3)
  const cIdx = Math.round(centerIdx)
  srcKernel[idx3(l, cIdx, cIdx, cIdx)] = 1.0 / (h * h * h)

  const rEdge = 0.5 * lPhys
  const width = rEdge - rSponge
  const gammaMax = 2.5

  for (let x = 0; x < l; x++) {
    const dx = (x - centerIdx) * h
    for (let y = 0; y < l; y++) {
      const dy = (y - centerIdx) * h
      for (let z = 0; z < l; z++) {
        const dz = (z - centerIdx) * h
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz)
        if (r > rSponge) {
          const s = (r - rSponge) / width
          const sc = Math.min(1.5, s)
          const g = gammaMax * sc * sc * sc
          const dg = s < 1.5 ? (3.0 * gammaMax * sc * sc) / width : 0.0
          const c = idx3(l, x, y, z)
          gamma[c] = g
          pot[c] = g * g - dg
        }
      }
    }
  }

  const s0 = mu * rOrbitSep * rOrbitSep * omegaOrb * omegaOrb
  const srcPrefactor = srcPrefactorScale * 16.0 * Math.PI * G4

  let hxxPrev = new Float64Array(n3)
  let hxxCurr = new Float64Array(n3)
  let hxxNext = new Float64Array(n3)

  let hxyPrev = new Float64Array(n3)
  let hxyCurr = new Float64Array(n3)
  let hxyNext = new Float64Array(n3)

  const gl = gaussLegendre(12)
  const nPhi = 24
  const dPhi = (2.0 * Math.PI) / nPhi
  const sphereNodes: [readonly [number, number, number], number][] = []
  for (const [cosTh, wTh] of gl) {
    const sinTh = Math.sqrt(Math.max(0.0, 1.0 - cosTh * cosTh))
    for (let ip = 0; ip < nPhi; ip++) {
      const phi = ip * dPhi
      sphereNodes.push([[sinTh * Math.cos(phi), sinTh * Math.sin(phi), cosTh], wTh * dPhi])
    }
  }

  const nEq = 16
  const eqFluxAcc = new Float64Array(nEq)
  const rays: readonly (readonly [number, number, number])[] = [
    [1.0, 0.0, 0.0],
    [1.0 / Math.SQRT2, 1.0 / Math.SQRT2, 0.0],
    [1.0 / Math.sqrt(3.0), 1.0 / Math.sqrt(3.0), 1.0 / Math.sqrt(3.0)],
  ]
  const rayRateSqAcc: [number, number, number] = [0.0, 0.0, 0.0]

  let powerAcc = 0.0
  let breathingAcc = 0.0
  let nAvgSamples = 0
  let maxTtTraceErr = 0.0
  let maxTtTransErr = 0.0
  let maxTtIdemErr = 0.0

  const rExtIdx = rExtract / h

  for (let step = 0; step < nSteps; step++) {
    const t = step * dt
    const ramp = t < tRamp ? Math.sin((0.5 * Math.PI * t) / tRamp) ** 2 : 1.0
    const ampXx = srcPrefactor * ramp * -s0 * Math.cos(omegaGw * t)
    const ampXy = srcPrefactor * ramp * -s0 * Math.sin(omegaGw * t)

    waveStep3d(hxxPrev, hxxCurr, hxxNext, l, h, dt, useD4, gamma, pot, srcKernel, ampXx)
    waveStep3d(hxyPrev, hxyCurr, hxyNext, l, h, dt, useD4, gamma, pot, srcKernel, ampXy)

    if (step >= stepStartAvg) {
      const inv2dt = 0.5 / dt
      let instPower = 0.0
      let instBreath = 0.0

      for (const [nVec, dOmega] of sphereNodes) {
        const gx = centerIdx + rExtIdx * nVec[0]
        const gy = centerIdx + rExtIdx * nVec[1]
        const gz = centerIdx + rExtIdx * nVec[2]

        const dhxx =
          (interpTricubic(hxxNext, l, gx, gy, gz) - interpTricubic(hxxPrev, l, gx, gy, gz)) * inv2dt
        const dhxy =
          (interpTricubic(hxyNext, l, gx, gy, gz) - interpTricubic(hxyPrev, l, gx, gy, gz)) * inv2dt
        const dhMat: Mat3 = [
          [dhxx, dhxy, 0.0],
          [dhxy, -dhxx, 0.0],
          [0.0, 0.0, 0.0],
        ]
        const dhTt = projectTT(nVec, dhMat, traceCoeff)

        const tr = Math.abs(dhTt[0]![0]! + dhTt[1]![1]! + dhTt[2]![2]!)
        if (tr > maxTtTraceErr) maxTtTraceErr = tr
        for (let j = 0; j < 3; j++) {
          const dot =
            nVec[0] * dhTt[0]![j]! + nVec[1] * dhTt[1]![j]! + nVec[2] * dhTt[2]![j]!
          const ad = Math.abs(dot)
          if (ad > maxTtTransErr) maxTtTransErr = ad
        }
        const dhTt2 = projectTT(nVec, dhTt, traceCoeff)
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const diff = Math.abs(dhTt2[i]![j]! - dhTt[i]![j]!)
            if (diff > maxTtIdemErr) maxTtIdemErr = diff
          }
        }

        let sqTt = 0.0
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const v = dhTt[i]![j]!
            sqTt += v * v
          }
        }
        instPower += dOmega * sqTt

        const dhBreath: Mat3 = [
          [dhxx, 0.0, 0.0],
          [0.0, dhxx, 0.0],
          [0.0, 0.0, dhxx],
        ]
        const dhBreathTt = projectTT(nVec, dhBreath, traceCoeff)
        let sqB = 0.0
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const v = dhBreathTt[i]![j]!
            sqB += v * v
          }
        }
        instBreath += dOmega * sqB
      }

      const fluxPref = (rExtract * rExtract) / (32.0 * Math.PI * G4)
      powerAcc += fluxPref * instPower
      breathingAcc += fluxPref * instBreath

      for (let ie = 0; ie < nEq; ie++) {
        const phi = (2.0 * Math.PI * ie) / nEq
        const nVec: [number, number, number] = [Math.cos(phi), Math.sin(phi), 0.0]
        const gx = centerIdx + rExtIdx * nVec[0]
        const gy = centerIdx + rExtIdx * nVec[1]
        const dhxx =
          (interpTricubic(hxxNext, l, gx, gy, centerIdx) -
            interpTricubic(hxxPrev, l, gx, gy, centerIdx)) *
          inv2dt
        const dhxy =
          (interpTricubic(hxyNext, l, gx, gy, centerIdx) -
            interpTricubic(hxyPrev, l, gx, gy, centerIdx)) *
          inv2dt
        const dhTt = projectTT(
          nVec,
          [
            [dhxx, dhxy, 0.0],
            [dhxy, -dhxx, 0.0],
            [0.0, 0.0, 0.0],
          ],
          traceCoeff,
        )
        let sq = 0.0
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            const v = dhTt[i]![j]!
            sq += v * v
          }
        }
        eqFluxAcc[ie] = eqFluxAcc[ie]! + sq
      }

      for (let ir = 0; ir < 3; ir++) {
        const rv = rays[ir]!
        const gx = centerIdx + rExtIdx * rv[0]
        const gy = centerIdx + rExtIdx * rv[1]
        const gz = centerIdx + rExtIdx * rv[2]
        const dhxx =
          (interpTricubic(hxxNext, l, gx, gy, gz) - interpTricubic(hxxPrev, l, gx, gy, gz)) * inv2dt
        const dhxy =
          (interpTricubic(hxyNext, l, gx, gy, gz) - interpTricubic(hxyPrev, l, gx, gy, gz)) * inv2dt
        rayRateSqAcc[ir] = rayRateSqAcc[ir]! + dhxx * dhxx + dhxy * dhxy
      }

      nAvgSamples++
    }

    const tmpX = hxxPrev
    hxxPrev = hxxCurr
    hxxCurr = hxxNext
    hxxNext = tmpX

    const tmpY = hxyPrev
    hxyPrev = hxyCurr
    hxyCurr = hxyNext
    hxyNext = tmpY
  }

  const rawPower = powerAcc / nAvgSamples
  const breathingNullPower = breathingAcc / nAvgSamples

  let eqSum = 0.0
  let eqMin = Infinity
  let eqMax = -Infinity
  for (let i = 0; i < nEq; i++) {
    const v = eqFluxAcc[i]!
    eqSum += v
    if (v < eqMin) eqMin = v
    if (v > eqMax) eqMax = v
  }
  const equatorialAnisotropy = (eqMax - eqMin) / (eqSum / nEq)

  const rayMean = (rayRateSqAcc[0] + rayRateSqAcc[1] + rayRateSqAcc[2]) / 3.0
  const rayMin = Math.min(rayRateSqAcc[0], rayRateSqAcc[1], rayRateSqAcc[2])
  const rayMax = Math.max(rayRateSqAcc[0], rayRateSqAcc[1], rayRateSqAcc[2])
  const ray3dAnisotropy = (rayMax - rayMin) / rayMean

  return {
    dt,
    nSteps,
    rawPower,
    breathingNullPower,
    maxTtTraceErr,
    maxTtTransverseErr: maxTtTransErr,
    maxTtIdempotenceErr: maxTtIdemErr,
    equatorialAnisotropy,
    ray3dAnisotropy,
  }
}

export function latticeSymbolNegLap(kx: number, ky: number, kz: number, useD4: boolean): number {
  const s1 = 2.0 * (1.0 - Math.cos(kx)) + 2.0 * (1.0 - Math.cos(ky)) + 2.0 * (1.0 - Math.cos(kz))
  if (!useD4) return s1
  const s2 =
    4.0 * (1.0 - Math.cos(kx) * Math.cos(ky)) +
    4.0 * (1.0 - Math.cos(kx) * Math.cos(kz)) +
    4.0 * (1.0 - Math.cos(ky) * Math.cos(kz))
  return s1 / 3.0 + s2 / 6.0
}

export function runPart2QuadrupoleGw(smoke: boolean): QuadrupoleGwSummary {
  const coarseGridL = smoke ? 16 : 24
  const gridL = smoke ? 24 : 32
  const lPhys = 24.0
  const rExtract = 5.0
  const rSponge = 6.0
  const mu = 0.1
  const rOrbitSep = 0.5
  const omegaOrb = 0.25
  const omegaGw = 2.0 * omegaOrb
  const hSpacing = lPhys / gridL
  const coarseHSpacing = lPhys / coarseGridL

  const d4Coarse = runLatticeGw(coarseGridL, lPhys, rExtract, rSponge, mu, rOrbitSep, omegaOrb, true)
  const d4 = runLatticeGw(gridL, lPhys, rExtract, rSponge, mu, rOrbitSep, omegaOrb, true)
  const z3 = runLatticeGw(gridL, lPhys, rExtract, rSponge, mu, rOrbitSep, omegaOrb, false)

  const analyticQuadrupolePower =
    (32.0 / 5.0) * G4 * mu * mu * rOrbitSep ** 4 * omegaOrb ** 6

  const rRef = coarseHSpacing / hSpacing
  const r2Ref = rRef * rRef
  const d4RichardsonPower = (r2Ref * d4.rawPower - d4Coarse.rawPower) / (r2Ref - 1.0)

  const kh = omegaGw * hSpacing
  const cD4_100 = Math.sqrt(latticeSymbolNegLap(kh, 0.0, 0.0, true)) / kh
  const cD4_111 =
    Math.sqrt(
      latticeSymbolNegLap(kh / Math.sqrt(3.0), kh / Math.sqrt(3.0), kh / Math.sqrt(3.0), true),
    ) / kh
  const cZ3_100 = Math.sqrt(latticeSymbolNegLap(kh, 0.0, 0.0, false)) / kh
  const cZ3_111 =
    Math.sqrt(
      latticeSymbolNegLap(kh / Math.sqrt(3.0), kh / Math.sqrt(3.0), kh / Math.sqrt(3.0), false),
    ) / kh

  const anisoD4 = Math.abs(cD4_111 - cD4_100)
  const anisoZ3 = Math.abs(cZ3_111 - cZ3_100)

  return {
    gridL,
    coarseGridL,
    lPhys,
    hSpacing,
    coarseHSpacing,
    rExtract,
    rSponge,
    mu,
    rOrbitSep,
    omegaOrb,
    omegaGw,
    kRExtract: omegaGw * rExtract,
    dt: d4.dt,
    nSteps: d4.nSteps,
    analyticQuadrupolePower,
    d4RawIsaacsonPower: d4.rawPower,
    d4RawPowerRatioToAnalytic: d4.rawPower / analyticQuadrupolePower,
    d4CoarseRawIsaacsonPower: d4Coarse.rawPower,
    d4CoarseRawPowerRatioToAnalytic: d4Coarse.rawPower / analyticQuadrupolePower,
    d4RichardsonIsaacsonPower: d4RichardsonPower,
    d4RichardsonPowerRatioToAnalytic: d4RichardsonPower / analyticQuadrupolePower,
    z3RawIsaacsonPower: z3.rawPower,
    z3RawPowerRatioToAnalytic: z3.rawPower / analyticQuadrupolePower,
    maxTtTraceErr: d4.maxTtTraceErr,
    maxTtTransverseErr: d4.maxTtTransverseErr,
    maxTtIdempotenceErr: d4.maxTtIdempotenceErr,
    breathingMonopolePowerNull: d4.breathingNullPower,
    d4EquatorialFluxAnisotropy: d4.equatorialAnisotropy,
    z3EquatorialFluxAnisotropy: z3.equatorialAnisotropy,
    equatorialIsotropyGainD4OverZ3:
      z3.equatorialAnisotropy / Math.max(d4.equatorialAnisotropy, 1e-16),
    d43dRayWavefrontAnisotropy: d4.ray3dAnisotropy,
    z33dRayWavefrontAnisotropy: z3.ray3dAnisotropy,
    ray3dIsotropyGainD4OverZ3: z3.ray3dAnisotropy / Math.max(d4.ray3dAnisotropy, 1e-16),
    analyticDispersionAnisotropyD4: anisoD4,
    analyticDispersionAnisotropyZ3: anisoZ3,
    analyticDispersionGainD4OverZ3: anisoZ3 / Math.max(anisoD4, 1e-16),
  }
}

// =================================================================================================
// PART 3: LIVE COUPLED 5D AdS_5 SHIROMIZU-MAEDA-SASAKI COSMOLOGICAL BACKREACTION
// =================================================================================================

export interface CosmoEpochSample {
  readonly regime: string
  readonly a: number
  readonly tSms: number
  readonly tGr: number
  readonly hSms: number
  readonly hGr: number
  readonly hRatioSmsOverGr: number
  readonly qSms: number
  readonly qGr: number
  readonly wEffSms: number
  readonly rhoOver2Sigma: number
  readonly friedmannRelErrSms: number
}

export interface SmsCosmologySummary {
  readonly nSteps: number
  readonly aInit: number
  readonly aFinal: number
  readonly decadesOfA: number
  readonly sigmaRs: number
  readonly lambdaEff: number
  readonly braneTensionDetuningDelta: number
  readonly hDesitterAsymptotic: number
  readonly maxFriedmannFirstIntegralRelErrSms: number
  readonly maxFriedmannFirstIntegralRelErrGr: number
  readonly maxRadiationContinuityRelErr: number
  readonly maxDustContinuityRelErr: number
  readonly uvPowerLawExponentSms: number
  readonly uvPowerLawExponentGr: number
  readonly uvQSms: number
  readonly uvQGr: number
  readonly grRadQSms: number
  readonly grRadHRatio: number
  readonly grDustQSms: number
  readonly grDustHRatio: number
  readonly lateDesitterHRatio: number
  readonly lateDesitterQSms: number
  readonly lateDesitterWEffSms: number
  readonly epochSamples: readonly CosmoEpochSample[]
}

interface CosmoState {
  readonly t: number
  readonly rhoR: number
  readonly rhoM: number
}

export function friedmannH2(
  rhoR: number,
  rhoM: number,
  lambdaEff: number,
  invSigmaRs: number,
): number {
  const rho = rhoR + rhoM
  return ((8.0 * Math.PI * G4) / 3.0) * rho * (1.0 + 0.5 * rho * invSigmaRs) + lambdaEff / 3.0
}

function cosmoRhs(s: CosmoState, lambdaEff: number, invSigmaRs: number, radExp = 4.0): CosmoState {
  const h = Math.sqrt(friedmannH2(s.rhoR, s.rhoM, lambdaEff, invSigmaRs))
  return {
    t: 1.0 / h,
    rhoR: -radExp * s.rhoR,
    rhoM: -3.0 * s.rhoM,
  }
}

function cosmoRk5Step(
  s: CosmoState,
  dn: number,
  lambdaEff: number,
  invSigmaRs: number,
  radExp = 4.0,
): CosmoState {
  const lin = (base: CosmoState, terms: readonly (readonly [number, CosmoState])[]): CosmoState => {
    let t = base.t
    let rhoR = base.rhoR
    let rhoM = base.rhoM
    for (const [c, k] of terms) {
      t += dn * c * k.t
      rhoR += dn * c * k.rhoR
      rhoM += dn * c * k.rhoM
    }
    return { t, rhoR, rhoM }
  }
  const k1 = cosmoRhs(s, lambdaEff, invSigmaRs, radExp)
  const k2 = cosmoRhs(lin(s, [[1.0 / 5.0, k1]]), lambdaEff, invSigmaRs, radExp)
  const k3 = cosmoRhs(
    lin(s, [
      [3.0 / 40.0, k1],
      [9.0 / 40.0, k2],
    ]),
    lambdaEff,
    invSigmaRs,
    radExp,
  )
  const k4 = cosmoRhs(
    lin(s, [
      [44.0 / 45.0, k1],
      [-56.0 / 15.0, k2],
      [32.0 / 9.0, k3],
    ]),
    lambdaEff,
    invSigmaRs,
    radExp,
  )
  const k5 = cosmoRhs(
    lin(s, [
      [19372.0 / 6561.0, k1],
      [-25360.0 / 2187.0, k2],
      [64448.0 / 6561.0, k3],
      [-212.0 / 729.0, k4],
    ]),
    lambdaEff,
    invSigmaRs,
    radExp,
  )
  const k6 = cosmoRhs(
    lin(s, [
      [9017.0 / 3168.0, k1],
      [-355.0 / 33.0, k2],
      [46732.0 / 5247.0, k3],
      [49.0 / 176.0, k4],
      [-5103.0 / 18656.0, k5],
    ]),
    lambdaEff,
    invSigmaRs,
    radExp,
  )
  return lin(s, [
    [35.0 / 384.0, k1],
    [500.0 / 1113.0, k3],
    [125.0 / 192.0, k4],
    [-2187.0 / 6784.0, k5],
    [11.0 / 84.0, k6],
  ])
}

export function verifyRaychaudhuriFirstIntegral(
  nInit: number,
  nFinal: number,
  nSteps: number,
  rhoR1: number,
  rhoM1: number,
  lambdaEff: number,
  invSigmaRs: number,
  raychQuadFactor = 1.0,
): number {
  const dn = (nInit - nFinal) / nSteps
  const rhoREnd = rhoR1 * Math.exp(-4.0 * nFinal)
  const rhoMEnd = rhoM1 * Math.exp(-3.0 * nFinal)
  let lnH = 0.5 * Math.log(friedmannH2(rhoREnd, rhoMEnd, lambdaEff, invSigmaRs))
  let maxRelErr = 0.0

  const rhsLnH = (nVal: number, yLnH: number): number => {
    const rr = rhoR1 * Math.exp(-4.0 * nVal)
    const rm = rhoM1 * Math.exp(-3.0 * nVal)
    const rho = rr + rm
    const rhoPlusP = (4.0 / 3.0) * rr + rm
    const h2 = Math.exp(2.0 * yLnH)
    return (-4.0 * Math.PI * G4 * rhoPlusP * (1.0 + raychQuadFactor * rho * invSigmaRs)) / h2
  }

  for (let step = 0; step < nSteps; step++) {
    const n0 = nFinal + step * dn
    const k1 = rhsLnH(n0, lnH)
    const k2 = rhsLnH(n0 + dn / 5.0, lnH + dn * (1.0 / 5.0) * k1)
    const k3 = rhsLnH(n0 + (dn * 3.0) / 10.0, lnH + dn * ((3.0 / 40.0) * k1 + (9.0 / 40.0) * k2))
    const k4 = rhsLnH(
      n0 + (dn * 4.0) / 5.0,
      lnH + dn * ((44.0 / 45.0) * k1 - (56.0 / 15.0) * k2 + (32.0 / 9.0) * k3),
    )
    const k5 = rhsLnH(
      n0 + (dn * 8.0) / 9.0,
      lnH +
        dn *
          ((19372.0 / 6561.0) * k1 -
            (25360.0 / 2187.0) * k2 +
            (64448.0 / 6561.0) * k3 -
            (212.0 / 729.0) * k4),
    )
    const k6 = rhsLnH(
      n0 + dn,
      lnH +
        dn *
          ((9017.0 / 3168.0) * k1 -
            (355.0 / 33.0) * k2 +
            (46732.0 / 5247.0) * k3 +
            (49.0 / 176.0) * k4 -
            (5103.0 / 18656.0) * k5),
    )
    lnH +=
      dn *
      ((35.0 / 384.0) * k1 +
        (500.0 / 1113.0) * k3 +
        (125.0 / 192.0) * k4 -
        (2187.0 / 6784.0) * k5 +
        (11.0 / 84.0) * k6)

    const n1 = nFinal + (step + 1) * dn
    const rr1 = rhoR1 * Math.exp(-4.0 * n1)
    const rm1 = rhoM1 * Math.exp(-3.0 * n1)
    const h2Exact = friedmannH2(rr1, rm1, lambdaEff, invSigmaRs)
    const h2Num = Math.exp(2.0 * lnH)
    const rel = Math.abs(h2Num - h2Exact) / h2Exact
    if (rel > maxRelErr) maxRelErr = rel
  }
  return maxRelErr
}

function decelerationQ(s: CosmoState, lambdaEff: number, invSigmaRs: number): number {
  const rho = s.rhoR + s.rhoM
  const rhoPlusP = (4.0 / 3.0) * s.rhoR + s.rhoM
  const h2 = friedmannH2(s.rhoR, s.rhoM, lambdaEff, invSigmaRs)
  const hDot = -4.0 * Math.PI * G4 * rhoPlusP * (1.0 + rho * invSigmaRs)
  return -1.0 - hDot / h2
}

export function runPart3AdS5SmsCosmology(
  smoke: boolean,
  invSigmaOverride?: number,
  lambdaScale = 1.0,
  radExp = 4.0,
  raychQuadFactor = 1.0,
): SmsCosmologySummary {
  const nSteps = smoke ? 12_000 : 24_000
  const aInit = 1e-7
  const aFinal = 1e2
  const nInit = Math.log(aInit)
  const nFinal = Math.log(aFinal)
  const dn = (nFinal - nInit) / nSteps

  const aStar = 1e-5
  const aEq = 1e-2
  const rhoR1 = 2.0 * SIGMA_RS * aStar ** 4
  const rhoM1 = rhoR1 / aEq
  const lambdaEff = lambdaScale * 8.0 * Math.PI * G4 * rhoM1
  const xLam = (lambdaEff * L_BULK * L_BULK) / 3.0
  const deltaTension = xLam / (1.0 + Math.sqrt(1.0 + xLam))
  const hDs = Math.sqrt(Math.max(0.0, lambdaEff / 3.0))

  const rhoR0 = rhoR1 / aInit ** 4
  const rhoM0 = rhoM1 / aInit ** 3
  const invSig = invSigmaOverride ?? 1.0 / SIGMA_RS

  const h0Sms = Math.sqrt(friedmannH2(rhoR0, rhoM0, lambdaEff, invSig))
  const h0Gr = Math.sqrt(friedmannH2(rhoR0, rhoM0, lambdaEff, 0.0))

  let sSms: CosmoState = {
    t: 1.0 / ((invSig > 0 ? 4.0 : 2.0) * h0Sms),
    rhoR: rhoR0,
    rhoM: rhoM0,
  }
  let sGr: CosmoState = {
    t: 1.0 / (2.0 * h0Gr),
    rhoR: rhoR0,
    rhoM: rhoM0,
  }

  const cRad0 = rhoR0 * aInit ** 4
  const cDust0 = rhoM0 * aInit ** 3
  let maxRadErr = 0.0
  let maxDustErr = 0.0
  let maxFwdFriedErrSms = 0.0
  let maxFwdFriedErrGr = 0.0

  const targets: readonly (readonly [string, number])[] = [
    ['uv_brane_init', 1e-7],
    ['uv_brane_deep', 1e-6],
    ['uv_to_gr_crossover', 1e-5],
    ['gr_radiation', 3e-4],
    ['gr_dust', 0.12],
    ['late_desitter', 1e2],
  ]
  const epochSamples: CosmoEpochSample[] = []

  const recordSample = (regime: string, a: number, sms: CosmoState, gr: CosmoState): void => {
    const h2Sms = friedmannH2(sms.rhoR, sms.rhoM, lambdaEff, invSig)
    const hS = Math.sqrt(h2Sms)
    const hG = Math.sqrt(friedmannH2(gr.rhoR, gr.rhoM, lambdaEff, 0.0))
    const h2Exact = friedmannH2(rhoR1 / a ** 4, rhoM1 / a ** 3, lambdaEff, invSig)
    const fErr = Math.abs(h2Sms - h2Exact) / h2Exact
    const qS = decelerationQ(sms, lambdaEff, invSig)
    const qG = decelerationQ(gr, lambdaEff, 0.0)
    epochSamples.push({
      regime,
      a,
      tSms: sms.t,
      tGr: gr.t,
      hSms: hS,
      hGr: hG,
      hRatioSmsOverGr: hS / hG,
      qSms: qS,
      qGr: qG,
      wEffSms: (2.0 * qS - 1.0) / 3.0,
      rhoOver2Sigma: (sms.rhoR + sms.rhoM) / (2.0 * SIGMA_RS),
      friedmannRelErrSms: fErr,
    })
  }

  recordSample(targets[0]![0], aInit, sSms, sGr)
  let targetIdx = 1

  for (let step = 1; step <= nSteps; step++) {
    sSms = cosmoRk5Step(sSms, dn, lambdaEff, invSig, radExp)
    sGr = cosmoRk5Step(sGr, dn, lambdaEff, 0.0, 4.0)
    const nCur = nInit + step * dn
    const aCur = Math.exp(nCur)

    const radErr = Math.abs(sSms.rhoR * aCur ** 4 - cRad0) / cRad0
    const dustErr = Math.abs(sSms.rhoM * aCur ** 3 - cDust0) / cDust0
    if (radErr > maxRadErr) maxRadErr = radErr
    if (dustErr > maxDustErr) maxDustErr = dustErr

    const h2SLive = friedmannH2(sSms.rhoR, sSms.rhoM, lambdaEff, invSig)
    const h2SRef = friedmannH2(rhoR1 / aCur ** 4, rhoM1 / aCur ** 3, lambdaEff, invSig)
    const errS = Math.abs(h2SLive - h2SRef) / h2SRef
    if (errS > maxFwdFriedErrSms) maxFwdFriedErrSms = errS

    const h2GLive = friedmannH2(sGr.rhoR, sGr.rhoM, lambdaEff, 0.0)
    const h2GRef = friedmannH2(rhoR1 / aCur ** 4, rhoM1 / aCur ** 3, lambdaEff, 0.0)
    const errG = Math.abs(h2GLive - h2GRef) / h2GRef
    if (errG > maxFwdFriedErrGr) maxFwdFriedErrGr = errG

    while (targetIdx < targets.length && (aCur >= targets[targetIdx]![1] || step === nSteps)) {
      recordSample(targets[targetIdx]![0], aCur, sSms, sGr)
      targetIdx++
    }
  }

  const raychErrSms = verifyRaychaudhuriFirstIntegral(
    nInit,
    nFinal,
    nSteps,
    rhoR1,
    rhoM1,
    lambdaEff,
    invSig,
    raychQuadFactor,
  )
  const raychErrGr = verifyRaychaudhuriFirstIntegral(
    nInit,
    nFinal,
    nSteps,
    rhoR1,
    rhoM1,
    lambdaEff,
    0.0,
    1.0,
  )

  const uv0 = epochSamples[0]!
  const uv1 = epochSamples[1]!
  const grRad = epochSamples[3]!
  const grDust = epochSamples[4]!
  const lateDs = epochSamples[5]!

  return {
    nSteps,
    aInit,
    aFinal,
    decadesOfA: Math.log10(aFinal / aInit),
    sigmaRs: SIGMA_RS,
    lambdaEff,
    braneTensionDetuningDelta: deltaTension,
    hDesitterAsymptotic: hDs,
    maxFriedmannFirstIntegralRelErrSms: Math.max(maxFwdFriedErrSms, raychErrSms),
    maxFriedmannFirstIntegralRelErrGr: Math.max(maxFwdFriedErrGr, raychErrGr),
    maxRadiationContinuityRelErr: maxRadErr,
    maxDustContinuityRelErr: maxDustErr,
    uvPowerLawExponentSms: Math.log(uv1.a / uv0.a) / Math.log(uv1.tSms / uv0.tSms),
    uvPowerLawExponentGr: Math.log(uv1.a / uv0.a) / Math.log(uv1.tGr / uv0.tGr),
    uvQSms: uv1.qSms,
    uvQGr: uv1.qGr,
    grRadQSms: grRad.qSms,
    grRadHRatio: grRad.hRatioSmsOverGr,
    grDustQSms: grDust.qSms,
    grDustHRatio: grDust.hRatioSmsOverGr,
    lateDesitterHRatio: hDs > 0 ? lateDs.hSms / hDs : 0.0,
    lateDesitterQSms: lateDs.qSms,
    lateDesitterWEffSms: lateDs.wEffSms,
    epochSamples,
  }
}
