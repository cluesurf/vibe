// =================================================================================================
// NONLINEAR HYPERBOLOIDAL SCRI^+ RINGDOWN & CLOSED-INTERIOR DELTA_3 24D SL(2, C)^4 EPRL KERNELS
// =================================================================================================
//
// Pure deterministic TypeScript implementation (zero external package imports, zero RNG/PRNG),
// strict TypeScript clean (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters). Mirrors all three pillars of the Rust engine:
//   1. Nonlinear spherical Bondi-Sachs Einstein-Klein-Gordon evolution on compactified scri^+
//      slices sigma = R_0 / (r + R_0) in [0, 1] (Strand 4-2 SBP + RK4 + symmetric SBP KO).
//   2. Schwarzschild minimal-gauge hyperboloidal Regge-Wheeler l = 2 perturbation on sigma = 2M/r
//      in [0, 1] (sigma = 0 at scri^+, sigma = 1 at event horizon H^+), unbiased Prony + Gauss-Newton
//      QNM extraction compared to Leaver's exact l = 2, n = 0 frequency.
//   3. Closed-interior Delta_3 (3-simplex bubble) Lorentzian geometry, live SL(2, C) booster
//      matrix elements d^{(gamma j, j)}_{j,j,j}(r), and flatness-problem interior-spin diagnostics.
// =================================================================================================

export const LEAVER_L2_N0_RE = 0.3736716844
export const LEAVER_L2_N0_IM = -0.0889623157

export type C64 = readonly [number, number]
export type Vec3 = readonly [number, number, number]
export type Vec4 = readonly [number, number, number, number]

export function cAdd(a: C64, b: C64): C64 {
  return [a[0] + b[0], a[1] + b[1]]
}

export function cSub(a: C64, b: C64): C64 {
  return [a[0] - b[0], a[1] - b[1]]
}

export function cMul(a: C64, b: C64): C64 {
  return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
}

export function cScale(a: C64, s: number): C64 {
  return [a[0] * s, a[1] * s]
}

export function cConj(a: C64): C64 {
  return [a[0], -a[1]]
}

export function cAbs(a: C64): number {
  return Math.hypot(a[0], a[1])
}

export function cExp(a: C64): C64 {
  const r = Math.exp(a[0])
  return [r * Math.cos(a[1]), r * Math.sin(a[1])]
}

export function cCis(theta: number): C64 {
  return [Math.cos(theta), Math.sin(theta)]
}

export function gaussLegendre(n: number): { readonly xs: Float64Array; readonly ws: Float64Array } {
  const xs = new Float64Array(n)
  const ws = new Float64Array(n)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let pp = 1
    for (let it = 0; it < 64; it++) {
      let p1 = 1
      let p2 = 0
      for (let j = 1; j <= n; j++) {
        const p3 = p2
        p2 = p1
        p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j
      }
      pp = (n * (z * p1 - p2)) / (z * z - 1)
      const dz = p1 / pp
      z -= dz
      if (Math.abs(dz) < 1e-15) break
    }
    const w = 2 / ((1 - z * z) * pp * pp)
    xs[i] = -z
    xs[n - 1 - i] = z
    ws[i] = w
    ws[n - 1 - i] = w
  }
  return { xs, ws }
}

export function pearsonCorr(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let mx = 0
  let my = 0
  for (let i = 0; i < n; i++) {
    mx += xs[i]!
    my += ys[i]!
  }
  mx /= n
  my /= n
  let num = 0
  let dx2 = 0
  let dy2 = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i]! - mx
    const b = ys[i]! - my
    num += a * b
    dx2 += a * a
    dy2 += b * b
  }
  const den = Math.sqrt(dx2 * dy2)
  return den < 1e-30 ? 0 : num / den
}

export function l2Diff(a: readonly number[], b: readonly number[]): number {
  const m = Math.min(a.length, b.length)
  let s = 0
  for (let i = 0; i < m; i++) {
    const d = a[i]! - b[i]!
    s += d * d
  }
  return Math.sqrt(s / m)
}

// =================================================================================================
// STRAND 4-2 SBP OPERATORS, SYMMETRIC SBP KO DISSIPATION, AND O(h^4) CUMULATIVE QUADRATURE
// =================================================================================================

export function applyStrandSbp42D1(u: Float64Array, h: number, out: Float64Array): void {
  const n = u.length - 1
  const invH = 1 / h
  out[0] = (-24 * u[0]! + 29.5 * u[1]! - 4 * u[2]! - 1.5 * u[3]!) * (invH / 17)
  out[1] = (-29.5 * u[0]! + 29.5 * u[2]!) * (invH / 59)
  out[2] = (4 * u[0]! - 29.5 * u[1]! + 29.5 * u[3]! - 4 * u[4]!) * (invH / 43)
  out[3] = (1.5 * u[0]! - 29.5 * u[2]! + 32 * u[4]! - 4 * u[5]!) * (invH / 49)
  const c12 = invH / 12
  for (let i = 4; i <= n - 4; i++) {
    out[i] = (u[i - 2]! - 8 * u[i - 1]! + 8 * u[i + 1]! - u[i + 2]!) * c12
  }
  out[n - 3] = (-1.5 * u[n]! + 29.5 * u[n - 2]! - 32 * u[n - 4]! + 4 * u[n - 5]!) * (invH / 49)
  out[n - 2] = (-4 * u[n]! + 29.5 * u[n - 1]! - 29.5 * u[n - 3]! + 4 * u[n - 4]!) * (invH / 43)
  out[n - 1] = (29.5 * u[n]! - 29.5 * u[n - 2]!) * (invH / 59)
  out[n] = (24 * u[n]! - 29.5 * u[n - 1]! + 4 * u[n - 2]! + 1.5 * u[n - 3]!) * (invH / 17)
}

export function strandSbp42Weights(n: number, h: number): Float64Array {
  const w = new Float64Array(n + 1).fill(h)
  w[0] = h * (17 / 48)
  w[1] = h * (59 / 48)
  w[2] = h * (43 / 48)
  w[3] = h * (49 / 48)
  w[n - 3] = h * (49 / 48)
  w[n - 2] = h * (43 / 48)
  w[n - 1] = h * (59 / 48)
  w[n] = h * (17 / 48)
  return w
}

export function applySbpKo(u: Float64Array, wH: Float64Array, epsKo: number, out: Float64Array): void {
  out.fill(0)
  const n = u.length - 1
  if (epsKo === 0 || n < 3) return
  for (let i = 0; i <= n - 3; i++) {
    const d3 = -u[i]! + 3 * u[i + 1]! - 3 * u[i + 2]! + u[i + 3]!
    const s = -epsKo * d3
    out[i] = out[i]! + -s / wH[i]!
    out[i + 1] = out[i + 1]! + (3 * s) / wH[i + 1]!
    out[i + 2] = out[i + 2]! + (-3 * s) / wH[i + 2]!
    out[i + 3] = out[i + 3]! + s / wH[i + 3]!
  }
}

export function cumulativeIntegralFromRightO4(f: Float64Array, h: number, out: Float64Array): void {
  const n = f.length - 1
  out[n] = 0
  const c24 = h / 24
  for (let i = n - 1; i >= 0; i--) {
    const seg =
      i === 0
        ? (9 * f[0]! + 19 * f[1]! - 5 * f[2]! + f[3]!) * c24
        : i === n - 1
          ? (9 * f[n]! + 19 * f[n - 1]! - 5 * f[n - 2]! + f[n - 3]!) * c24
          : (-f[i - 1]! + 13 * f[i]! + 13 * f[i + 1]! - f[i + 2]!) * c24
    out[i] = out[i + 1]! + seg
  }
}

function d1RightO4(u: Float64Array, h: number): number {
  const n = u.length - 1
  return (25 * u[n]! - 48 * u[n - 1]! + 36 * u[n - 2]! - 16 * u[n - 3]! + 3 * u[n - 4]!) / (12 * h)
}

// =================================================================================================
// PART 1: NONLINEAR BONDI-SACHS HYPERBOLOIDAL SCRI^+ EINSTEIN-KLEIN-GORDON EVOLUTION
// =================================================================================================

export interface NonlinearEkgResult {
  readonly nGrid: number
  readonly amplitude: number
  readonly mBondiInitial: number
  readonly mBondiFinal: number
  readonly deltaMBondi: number
  readonly eRadBondi: number
  readonly eRadNaiveNoRedshift: number
  readonly bondiBalanceRelErr: number
  readonly naiveNoRedshiftRelErr: number
  readonly maxInstantFluxLawRelErr: number
  readonly strictlyMonotoneBondiMass: boolean
  readonly maxCompaction2mOverR: number
  readonly maxBetaInf: number
  readonly maxRedshiftExp2Beta: number
  readonly peakBondiNews: number
  readonly finalBondiTimeUb: number
  readonly residualEnergyRatio: number
  readonly bianchiRxSbpErr: number
  readonly bianchiMixedSbpErr: number
  readonly maxBianchiCompatErr: number
  readonly newsTrace: readonly number[]
}

export function runNonlinearBondiEkg(
  n: number,
  amplitude: number,
  r0: number,
  uEnd: number,
  redshiftFactorSign = 1.0,
  fluxSign = 1.0,
): NonlinearEkgResult {
  const h = 1 / n
  const sigma = new Float64Array(n + 1)
  for (let i = 0; i <= n; i++) sigma[i] = i * h
  const wH = strandSbp42Weights(n, h)

  const psi = new Float64Array(n + 1)
  const sigmaC = 0.48
  const wP = 0.075
  for (let i = 1; i < n; i++) {
    const s = sigma[i]!
    const z = (s - sigmaC) / wP
    if (z * z < 50) {
      psi[i] = amplitude * 16 * s * s * (1 - s) * (1 - s) * Math.exp(-0.5 * z * z)
    }
  }

  const phi = new Float64Array(n + 1)
  const dPhi = new Float64Array(n + 1)
  const fBeta = new Float64Array(n + 1)
  const beta = new Float64Array(n + 1)
  const fM = new Float64Array(n + 1)
  const em = new Float64Array(n + 1)
  const mArr = new Float64Array(n + 1)
  const gArr = new Float64Array(n + 1)
  const gDphi = new Float64Array(n + 1)
  const intGDphi = new Float64Array(n + 1)
  const ko = new Float64Array(n + 1)
  const epsKo = 0.0025

  const evalRhs = (
    uPsi: Float64Array,
    rhs: Float64Array,
  ): readonly [number, number, number, number] => {
    for (let i = 0; i < n; i++) {
      const s = sigma[i]!
      phi[i] = (s * uPsi[i]!) / (r0 * (1 - s))
    }
    phi[n] = -d1RightO4(uPsi, h) / r0
    applyStrandSbp42D1(phi, h, dPhi)
    for (let i = 0; i <= n; i++) {
      const s = sigma[i]!
      const dp = dPhi[i]!
      fBeta[i] = 0.5 * s * (1 - s) * dp * dp
    }
    cumulativeIntegralFromRightO4(fBeta, h, beta)
    for (let i = 0; i <= n; i++) {
      const om = 1 - sigma[i]!
      const dp = dPhi[i]!
      fM[i] = 0.5 * r0 * om * om * Math.exp(2 * beta[i]!) * dp * dp
    }
    cumulativeIntegralFromRightO4(fM, h, em)
    let maxComp = 0
    for (let i = 0; i <= n; i++) {
      const e2b = Math.exp(2 * beta[i]!)
      mArr[i] = em[i]! / e2b
      const comp = i === n || i === 0 ? 0 : (2 * sigma[i]! * mArr[i]!) / (r0 * (1 - sigma[i]!))
      if (comp > maxComp) maxComp = comp
      gArr[i] = e2b * (1 - comp)
      gDphi[i] = gArr[i]! * dPhi[i]!
    }
    cumulativeIntegralFromRightO4(gDphi, h, intGDphi)
    applySbpKo(uPsi, wH, epsKo, ko)
    const duPsiScri = -0.5 * intGDphi[0]!
    for (let i = 0; i < n; i++) {
      const s = sigma[i]!
      const koI = i >= 2 && i <= n - 2 ? ko[i]! : 0
      rhs[i] = -0.5 * s * (1 - s) * gDphi[i]! - 0.5 * intGDphi[i]! + koI
    }
    rhs[n] = 0
    return [mArr[0]!, beta[0]!, maxComp, duPsiScri] as const
  }

  const stepsPerUnit = 4 * n
  const nSteps = Math.max(1, Math.round(uEnd * stepsPerUnit))
  const du = uEnd / nSteps

  const k1 = new Float64Array(n + 1)
  const k2 = new Float64Array(n + 1)
  const k3 = new Float64Array(n + 1)
  const k4 = new Float64Array(n + 1)
  const tmp = new Float64Array(n + 1)

  const [m0, b0, comp0, duPsi0] = evalRhs(psi, k1)
  let maxComp = comp0
  let maxBeta = b0
  let peakNews = Math.abs(Math.exp(-2 * b0) * duPsi0)
  let eRad = 0
  let eRadNaive = 0
  let uBondi = 0
  let prevM = m0
  let monotone = true

  const sampleStride = Math.max(1, Math.floor(nSteps / 64))
  const newsTrace: number[] = [Math.exp(-2 * b0) * duPsi0]
  const mbHist: number[] = [m0]
  const fluxHist: number[] = [fluxSign * Math.exp(-2 * redshiftFactorSign * b0) * duPsi0 * duPsi0]

  // Genuine numerical Strand 4-2 SBP Bianchi audit on fixed physical interior sigma in [0.125, 0.875]
  const stepC = Math.min(Math.max(0, nSteps - 3), Math.max(4, Math.floor(nSteps / 8)))
  const drmStencil: Float64Array[] = Array.from({ length: 5 }, () => new Float64Array(n + 1))
  const drMuFluxC = new Float64Array(n + 1)
  const rxArr = new Float64Array(n + 1)
  const dRxArr = new Float64Array(n + 1)
  const dMArr = new Float64Array(n + 1)
  const muFluxArr = new Float64Array(n + 1)
  const dMuFluxArr = new Float64Array(n + 1)
  let bianchiRxErr = 0
  let bianchiMixedErr = 0

  for (let step = 0; step < nSteps; step++) {
    const [, b1, c1, du1] = evalRhs(psi, k1)

    if (step + 2 >= stepC && step <= stepC + 2) {
      const slot = step + 2 - stepC
      applyStrandSbp42D1(mArr, h, dMArr)
      const dst = drmStencil[slot]!
      for (let j = 0; j <= n; j++) {
        const s = sigma[j]!
        dst[j] = -((s * s) / r0) * dMArr[j]!
      }
      const jLo = Math.max(4, Math.floor(n / 8))
      const jHi = Math.min(n - 4, n - Math.floor(n / 8))
      if (step === stepC) {
        for (let j = 0; j <= n; j++) {
          rxArr[j] = -0.5 * intGDphi[j]!
          const s = sigma[j]!
          const rgy = -s * (1 - s) * gDphi[j]!
          muFluxArr[j] = Math.exp(-2 * beta[j]!) * (0.25 * rgy * rgy - rxArr[j]! * rxArr[j]!)
        }
        applyStrandSbp42D1(rxArr, h, dRxArr)
        applyStrandSbp42D1(muFluxArr, h, dMuFluxArr)
        for (let j = jLo; j <= jHi; j++) {
          const s = sigma[j]!
          const yR = -((s * s) / r0) * dPhi[j]!
          const lhsRx = -((s * s) / r0) * dRxArr[j]!
          const rhsRx = 0.5 * gArr[j]! * yR
          bianchiRxErr = Math.max(bianchiRxErr, Math.abs(lhsRx - rhsRx))
          drMuFluxC[j] = -((s * s) / r0) * dMuFluxArr[j]!
        }
      }
      if (step === stepC + 2) {
        const d0 = drmStencil[0]!
        const d1 = drmStencil[1]!
        const d3 = drmStencil[3]!
        const d4 = drmStencil[4]!
        for (let j = jLo; j <= jHi; j++) {
          const duDrm = (d0[j]! - 8 * d1[j]! + 8 * d3[j]! - d4[j]!) / (12 * du)
          bianchiMixedErr = Math.max(bianchiMixedErr, Math.abs(duDrm - drMuFluxC[j]!))
        }
      }
    }
    for (let i = 0; i <= n; i++) tmp[i] = psi[i]! + 0.5 * du * k1[i]!
    tmp[n] = 0
    const [, b2, c2, du2] = evalRhs(tmp, k2)
    for (let i = 0; i <= n; i++) tmp[i] = psi[i]! + 0.5 * du * k2[i]!
    tmp[n] = 0
    const [, b3, c3, du3] = evalRhs(tmp, k3)
    for (let i = 0; i <= n; i++) tmp[i] = psi[i]! + du * k3[i]!
    tmp[n] = 0
    const [, b4, c4, du4] = evalRhs(tmp, k4)

    for (let i = 0; i < n; i++) {
      psi[i] = psi[i]! + (du / 6) * (k1[i]! + 2 * k2[i]! + 2 * k3[i]! + k4[i]!)
    }
    psi[n] = 0

    const f1 = fluxSign * Math.exp(-2 * redshiftFactorSign * b1) * du1 * du1
    const f2 = fluxSign * Math.exp(-2 * redshiftFactorSign * b2) * du2 * du2
    const f3 = fluxSign * Math.exp(-2 * redshiftFactorSign * b3) * du3 * du3
    const f4 = fluxSign * Math.exp(-2 * redshiftFactorSign * b4) * du4 * du4
    eRad += (du / 6) * (f1 + 2 * f2 + 2 * f3 + f4)
    eRadNaive += (du / 6) * (du1 * du1 + 2 * du2 * du2 + 2 * du3 * du3 + du4 * du4)
    uBondi +=
      (du / 6) *
      (Math.exp(2 * b1) + 2 * Math.exp(2 * b2) + 2 * Math.exp(2 * b3) + Math.exp(2 * b4))

    const [mNext, bNext, cNext, duNext] = evalRhs(psi, k1)
    maxComp = Math.max(maxComp, c1, c2, c3, c4, cNext)
    maxBeta = Math.max(maxBeta, b1, b2, b3, b4, bNext)
    const newsNext = Math.exp(-2 * bNext) * duNext
    peakNews = Math.max(peakNews, Math.abs(newsNext))
    if (mNext - prevM > 1e-9 * Math.max(m0, 1e-12)) monotone = false
    prevM = mNext
    mbHist.push(mNext)
    fluxHist.push(fluxSign * Math.exp(-2 * redshiftFactorSign * bNext) * duNext * duNext)
    if ((step + 1) % sampleStride === 0) newsTrace.push(newsNext)
  }

  const mFinal = mbHist[mbHist.length - 1]!
  const deltaM = m0 - mFinal
  const peakFlux = Math.max(1e-30, ...fluxHist.map((v) => Math.abs(v)))
  let maxInstErr = 0
  for (let k = 1; k < mbHist.length - 1; k++) {
    const dmDu = (mbHist[k + 1]! - mbHist[k - 1]!) / (2 * du)
    maxInstErr = Math.max(maxInstErr, Math.abs(dmDu + fluxHist[k]!) / peakFlux)
  }

  return {
    nGrid: n,
    amplitude,
    mBondiInitial: m0,
    mBondiFinal: mFinal,
    deltaMBondi: deltaM,
    eRadBondi: eRad,
    eRadNaiveNoRedshift: eRadNaive,
    bondiBalanceRelErr: Math.abs(deltaM - eRad) / Math.max(m0, 1e-30),
    naiveNoRedshiftRelErr: Math.abs(deltaM - eRadNaive) / Math.max(m0, 1e-30),
    maxInstantFluxLawRelErr: maxInstErr,
    strictlyMonotoneBondiMass: monotone,
    maxCompaction2mOverR: maxComp,
    maxBetaInf: maxBeta,
    maxRedshiftExp2Beta: Math.exp(2 * maxBeta),
    peakBondiNews: peakNews,
    finalBondiTimeUb: uBondi,
    residualEnergyRatio: mFinal / Math.max(m0, 1e-30),
    bianchiRxSbpErr: bianchiRxErr,
    bianchiMixedSbpErr: bianchiMixedErr,
    maxBianchiCompatErr: Math.max(bianchiRxErr, bianchiMixedErr),
    newsTrace,
  }
}

export function runDirichletOuterWallControl(n: number, rMax: number, tEnd: number): number {
  const dr = rMax / n
  const dt = 0.4 * dr
  const nSteps = Math.max(1, Math.round(tEnd / dt))
  const psi = new Float64Array(n + 1)
  const pi = new Float64Array(n + 1)
  const rC = 0.4 * rMax
  const w = 0.08 * rMax
  for (let i = 1; i < n; i++) {
    const r = i * dr
    const z = (r - rC) / w
    if (z * z < 50) {
      const val = Math.exp(-0.5 * z * z)
      psi[i] = val
      pi[i] = (z / w) * val
    }
  }
  const energy = (u: Float64Array, v: Float64Array): number => {
    let e = 0
    for (let i = 1; i < n; i++) {
      const du = (u[i + 1]! - u[i - 1]!) / (2 * dr)
      e += 0.5 * (v[i]! * v[i]! + du * du) * dr
    }
    return e
  }
  const e0 = energy(psi, pi)
  const invDr2 = 1 / (dr * dr)
  const k1u = new Float64Array(n + 1)
  const k1v = new Float64Array(n + 1)
  const k2u = new Float64Array(n + 1)
  const k2v = new Float64Array(n + 1)
  const k3u = new Float64Array(n + 1)
  const k3v = new Float64Array(n + 1)
  const k4u = new Float64Array(n + 1)
  const k4v = new Float64Array(n + 1)
  const tu = new Float64Array(n + 1)
  const tv = new Float64Array(n + 1)
  const rhs = (u: Float64Array, v: Float64Array, ru: Float64Array, rv: Float64Array): void => {
    ru[0] = 0
    rv[0] = 0
    ru[n] = 0
    rv[n] = 0
    for (let i = 1; i < n; i++) {
      ru[i] = v[i]!
      rv[i] = (u[i - 1]! - 2 * u[i]! + u[i + 1]!) * invDr2
    }
  }
  for (let step = 0; step < nSteps; step++) {
    rhs(psi, pi, k1u, k1v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + 0.5 * dt * k1u[i]!
      tv[i] = pi[i]! + 0.5 * dt * k1v[i]!
    }
    rhs(tu, tv, k2u, k2v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + 0.5 * dt * k2u[i]!
      tv[i] = pi[i]! + 0.5 * dt * k2v[i]!
    }
    rhs(tu, tv, k3u, k3v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + dt * k3u[i]!
      tv[i] = pi[i]! + dt * k3v[i]!
    }
    rhs(tu, tv, k4u, k4v)
    for (let i = 1; i < n; i++) {
      psi[i] = psi[i]! + (dt / 6) * (k1u[i]! + 2 * k2u[i]! + 2 * k3u[i]! + k4u[i]!)
      pi[i] = pi[i]! + (dt / 6) * (k1v[i]! + 2 * k2v[i]! + 2 * k3v[i]! + k4v[i]!)
    }
  }
  return energy(psi, pi) / Math.max(e0, 1e-30)
}

// =================================================================================================
// PART 2: SCHWARZSCHILD HYPERBOLOIDAL REGGE-WHEELER l = 2 RINGDOWN & QNM EXTRACTOR
// =================================================================================================

export interface SchwarzschildRingdownResult {
  readonly nGrid: number
  readonly mOmegaRe: number
  readonly mOmegaIm: number
  readonly qnmReRelErr: number
  readonly qnmImRelErr: number
  readonly qnmComplexRelErr: number
  readonly ringdownFitR2: number
  readonly sbpInstantIdentityErr: number
  readonly sbpEnergyBalanceRelErr: number
  readonly energyInitial: number
  readonly energyFinal: number
  readonly energyRadScri: number
  readonly energyAbsHorizon: number
  readonly waveform: readonly number[]
}

function realSolve(n: number, aIn: readonly number[], bIn: readonly number[]): number[] | null {
  const a = Float64Array.from(aIn)
  const b = Float64Array.from(bIn)
  for (let k = 0; k < n; k++) {
    let piv = k
    let maxV = Math.abs(a[k * n + k]!)
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(a[i * n + k]!)
      if (v > maxV) {
        maxV = v
        piv = i
      }
    }
    if (maxV < 1e-24) return null
    if (piv !== k) {
      for (let j = k; j < n; j++) {
        const t = a[k * n + j]!
        a[k * n + j] = a[piv * n + j]!
        a[piv * n + j] = t
      }
      const tb = b[k]!
      b[k] = b[piv]!
      b[piv] = tb
    }
    const diag = a[k * n + k]!
    for (let i = k + 1; i < n; i++) {
      const f = a[i * n + k]! / diag
      for (let j = k + 1; j < n; j++) {
        a[i * n + j] = a[i * n + j]! - f * a[k * n + j]!
      }
      b[i] = b[i]! - f * b[k]!
    }
  }
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]!
    for (let j = i + 1; j < n; j++) {
      s -= a[i * n + j]! * x[j]!
    }
    x[i] = s / a[i * n + i]!
  }
  return x
}

function cDiv(a: C64, b: C64): C64 {
  const d = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}

function quarticRootsDurandKerner(a3: number, a2: number, a1: number, a0: number): C64[] {
  const r: C64[] = [
    cScale(cCis(0.37), 0.92),
    cScale(cCis(0.37 + 0.5 * Math.PI), 0.87),
    cScale(cCis(0.37 + Math.PI), 0.83),
    cScale(cCis(0.37 + 1.5 * Math.PI), 0.79),
  ]
  const c3: C64 = [a3, 0]
  const c2: C64 = [a2, 0]
  const c1: C64 = [a1, 0]
  const c0: C64 = [a0, 0]
  for (let it = 0; it < 96; it++) {
    let maxStep = 0
    for (let i = 0; i < 4; i++) {
      const z = r[i]!
      const p = cAdd(cMul(cAdd(cMul(cAdd(cMul(cAdd(z, c3), z), c2), z), c1), z), c0)
      let den: C64 = [1, 0]
      for (let j = 0; j < 4; j++) {
        if (j !== i) den = cMul(den, cSub(z, r[j]!))
      }
      if (cAbs(den) > 1e-30) {
        const step = cDiv(p, den)
        r[i] = cSub(z, step)
        maxStep = Math.max(maxStep, cAbs(step))
      }
    }
    if (maxStep < 1e-14) break
  }
  return r
}

export function extractDampedSinusoid(
  taus: readonly number[],
  ys: readonly number[],
): readonly [number, number, number] {
  const m = taus.length
  const dt = taus[1]! - taus[0]!
  const t0 = taus[0]!
  const s = Math.min(Math.floor(m / 10), Math.max(1, Math.round(0.625 / dt)))
  const dts = s * dt

  const g = new Array<number>(16).fill(0)
  const b = new Array<number>(4).fill(0)
  for (let k = 0; k < m - 4 * s; k++) {
    const v = [ys[k + 3 * s]!, ys[k + 2 * s]!, ys[k + s]!, ys[k]!]
    const y4 = ys[k + 4 * s]!
    for (let i = 0; i < 4; i++) {
      b[i] = b[i]! - v[i]! * y4
      for (let j = 0; j < 4; j++) {
        g[i * 4 + j] = g[i * 4 + j]! + v[i]! * v[j]!
      }
    }
  }

  const modes: Array<readonly [number, number]> = []
  const aSol = realSolve(4, g, b)
  if (aSol) {
    const roots = quarticRootsDurandKerner(aSol[0]!, aSol[1]!, aSol[2]!, aSol[3]!)
    for (const z of roots) {
      if (z[1] > 1e-7) {
        const rMag = cAbs(z)
        if (rMag > 1e-6 && rMag < 1.05) {
          const om = Math.atan2(z[1], z[0]) / dts
          const al = -Math.log(rMag) / dts
          if (om > 0.05 && al > 0.01 && al < 2.0) {
            modes.push([om, al])
          }
        }
      }
    }
  }
  modes.sort((x, y) => x[1] - y[1])

  let om0: number
  let al0: number
  let om1: number
  let al1: number
  if (modes.length >= 2) {
    om0 = modes[0]![0]
    al0 = modes[0]![1]
    om1 = modes[1]![0]
    al1 = modes[1]![1]
  } else {
    let g00 = 0
    let g01 = 0
    let g11 = 0
    let b0 = 0
    let b1 = 0
    for (let k = 0; k < m - 2 * s; k++) {
      const y0 = ys[k]!
      const y1 = ys[k + s]!
      const y2 = ys[k + 2 * s]!
      g00 += y1 * y1
      g01 += y1 * y0
      g11 += y0 * y0
      b0 -= y1 * y2
      b1 -= y0 * y2
    }
    const det = g00 * g11 - g01 * g01
    const a1 = (g11 * b0 - g01 * b1) / det
    const a0 = (-g01 * b0 + g00 * b1) / det
    const rMag = Math.sqrt(Math.max(a0, 1e-12))
    const cosTh = Math.max(-1, Math.min(1, (-0.5 * a1) / rMag))
    om0 = Math.acos(cosTh) / dts
    al0 = -Math.log(rMag) / dts
    om1 = 0.92 * om0
    al1 = 3.0 * al0
  }

  const solveLin2Mode = (
    o0: number,
    a0: number,
    o1: number,
    a1: number,
  ): readonly [readonly [number, number, number, number], number, number] | null => {
    const hMat = new Array<number>(16).fill(0)
    const rhs = new Array<number>(4).fill(0)
    for (let i = 0; i < m; i++) {
      const t = taus[i]! - t0
      const e0 = Math.exp(-a0 * t)
      const e1 = Math.exp(-a1 * t)
      const phi = [e0 * Math.cos(o0 * t), e0 * Math.sin(o0 * t), e1 * Math.cos(o1 * t), e1 * Math.sin(o1 * t)]
      const yi = ys[i]!
      for (let r = 0; r < 4; r++) {
        rhs[r] = rhs[r]! + phi[r]! * yi
        for (let c = 0; c < 4; c++) {
          hMat[r * 4 + c] = hMat[r * 4 + c]! + phi[r]! * phi[c]!
        }
      }
    }
    const coef = realSolve(4, hMat, rhs)
    if (!coef) return null
    let rss = 0
    let tss = 0
    for (let i = 0; i < m; i++) {
      const t = taus[i]! - t0
      const e0 = Math.exp(-a0 * t)
      const e1 = Math.exp(-a1 * t)
      const pred =
        e0 * (coef[0]! * Math.cos(o0 * t) + coef[1]! * Math.sin(o0 * t)) +
        e1 * (coef[2]! * Math.cos(o1 * t) + coef[3]! * Math.sin(o1 * t))
      const res = ys[i]! - pred
      rss += res * res
      tss += ys[i]! * ys[i]!
    }
    return [[coef[0]!, coef[1]!, coef[2]!, coef[3]!], rss, 1 - rss / Math.max(tss, 1e-30)] as const
  }

  let lmDamp = 1e-6
  const initFit = solveLin2Mode(om0, al0, om1, al1)
  if (initFit) {
    let coef = initFit[0]
    let curRss = initFit[1]
    for (let it = 0; it < 48; it++) {
      const jtj = new Array<number>(16).fill(0)
      const jtr = new Array<number>(4).fill(0)
      for (let i = 0; i < m; i++) {
        const t = taus[i]! - t0
        const e0 = Math.exp(-al0 * t)
        const co0 = Math.cos(om0 * t)
        const si0 = Math.sin(om0 * t)
        const p0 = e0 * (coef[0] * co0 + coef[1] * si0)
        const e1 = Math.exp(-al1 * t)
        const co1 = Math.cos(om1 * t)
        const si1 = Math.sin(om1 * t)
        const p1 = e1 * (coef[2] * co1 + coef[3] * si1)
        const res = ys[i]! - (p0 + p1)
        const jrow = [
          e0 * t * (-coef[0] * si0 + coef[1] * co0),
          -t * p0,
          e1 * t * (-coef[2] * si1 + coef[3] * co1),
          -t * p1,
        ]
        for (let r = 0; r < 4; r++) {
          jtr[r] = jtr[r]! + jrow[r]! * res
          for (let c = 0; c < 4; c++) {
            jtj[r * 4 + c] = jtj[r * 4 + c]! + jrow[r]! * jrow[c]!
          }
        }
      }
      for (let r = 0; r < 4; r++) {
        jtj[r * 4 + r] = jtj[r * 4 + r]! + lmDamp * Math.max(jtj[r * 4 + r]!, 1e-12)
      }
      const dp = realSolve(4, jtj, jtr)
      if (!dp) {
        lmDamp *= 10
        continue
      }
      const nOm0 = om0 + dp[0]!
      const nAl0 = al0 + dp[1]!
      const nOm1 = om1 + dp[2]!
      const nAl1 = al1 + dp[3]!
      if (nOm0 > 0.05 && nAl0 > 0.005 && nOm1 > 0.05 && nAl1 > 0.005) {
        const nextFit = solveLin2Mode(nOm0, nAl0, nOm1, nAl1)
        if (nextFit && nextFit[1] <= curRss) {
          const stepNorm = Math.abs(dp[0]!) + Math.abs(dp[1]!) + Math.abs(dp[2]!) + Math.abs(dp[3]!)
          om0 = nOm0
          al0 = nAl0
          om1 = nOm1
          al1 = nAl1
          coef = nextFit[0]
          curRss = nextFit[1]
          lmDamp = Math.max(lmDamp * 0.3, 1e-12)
          if (stepNorm < 1e-13) break
          continue
        }
      }
      lmDamp *= 10
      if (lmDamp > 1e8) break
    }
  }

  const finalFit = solveLin2Mode(om0, al0, om1, al1)
  const coefF = finalFit ? finalFit[0] : ([0, 0, 0, 0] as const)
  const r2 = finalFit ? finalFit[2] : 0
  const amp0 = Math.hypot(coefF[0], coefF[1])
  const amp1 = Math.hypot(coefF[2], coefF[3])
  if (amp0 >= 0.05 * amp1 && (al0 <= al1 || amp1 < 0.05 * amp0)) {
    return [om0, al0, r2] as const
  } else if (amp1 >= 0.05 * amp0) {
    return [om1, al1, r2] as const
  }
  return [om0, al0, r2] as const
}

export function runSchwarzschildRwRingdown(
  n: number,
  tauEnd: number,
  spinWeightS = 2,
  enforceDirichletScri = false,
): SchwarzschildRingdownResult {
  const h = 1 / n
  const wH = strandSbp42Weights(n, h)
  const sigma = new Float64Array(n + 1)
  const wC = new Float64Array(n + 1)
  const pC = new Float64Array(n + 1)
  const qC = new Float64Array(n + 1)
  const pot = new Float64Array(n + 1)
  const spinCoeff = 1 - spinWeightS * spinWeightS // -3 for s=2 gravitational, +1 for s=0 scalar
  for (let i = 0; i <= n; i++) {
    const s = i * h
    sigma[i] = s
    wC[i] = 4 * (1 + s)
    pC[i] = s * s * (1 - s)
    qC[i] = 1 - 2 * s * s
    pot[i] = 6 + spinCoeff * s
  }

  const psi = new Float64Array(n + 1)
  const pi = new Float64Array(n + 1)
  for (let i = 0; i <= n; i++) {
    const z = (sigma[i]! - 0.62) / 0.042
    if (z * z < 60) psi[i] = Math.exp(-0.5 * z * z)
  }

  const dPsi = new Float64Array(n + 1)
  const pDpsi = new Float64Array(n + 1)
  const dPDpsi = new Float64Array(n + 1)
  const dPi = new Float64Array(n + 1)
  const qPi = new Float64Array(n + 1)
  const dQpi = new Float64Array(n + 1)
  const koU = new Float64Array(n + 1)
  const koV = new Float64Array(n + 1)

  const computeEnergy = (u: Float64Array, v: Float64Array): number => {
    applyStrandSbp42D1(u, h, dPsi)
    let e = 0
    for (let i = 0; i <= n; i++) {
      e += 0.5 * wH[i]! * (wC[i]! * v[i]! * v[i]! + pC[i]! * dPsi[i]! * dPsi[i]! + pot[i]! * u[i]! * u[i]!)
    }
    return e
  }

  // Exact discrete SBP energy-dissipation identity check
  const testPi = new Float64Array(n + 1)
  for (let i = 0; i <= n; i++) {
    testPi[i] = 0.3 * (1 - sigma[i]!) + 0.2 * sigma[i]! * sigma[i]! + 0.1 * Math.sin(Math.PI * sigma[i]!)
  }
  applyStrandSbp42D1(psi, h, dPsi)
  for (let i = 0; i <= n; i++) {
    pDpsi[i] = pC[i]! * dPsi[i]!
    qPi[i] = qC[i]! * testPi[i]!
  }
  applyStrandSbp42D1(pDpsi, h, dPDpsi)
  applyStrandSbp42D1(testPi, h, dPi)
  applyStrandSbp42D1(qPi, h, dQpi)
  let deDtSbp = 0
  for (let i = 0; i <= n; i++) {
    const rv = (dPDpsi[i]! + dQpi[i]! + qC[i]! * dPi[i]! - pot[i]! * psi[i]!) / wC[i]!
    deDtSbp += wH[i]! * (wC[i]! * testPi[i]! * rv + pC[i]! * dPsi[i]! * dPi[i]! + pot[i]! * psi[i]! * testPi[i]!)
  }
  const sbpIdErr = Math.abs(deDtSbp - -(testPi[0]! * testPi[0]! + testPi[n]! * testPi[n]!))

  const e0 = computeEnergy(psi, pi)
  const stepsPerUnit = 4 * n
  const nSteps = Math.max(1, Math.round(tauEnd * stepsPerUnit))
  const dt = tauEnd / nSteps
  const epsKo = 0.004

  const k1u = new Float64Array(n + 1)
  const k1v = new Float64Array(n + 1)
  const k2u = new Float64Array(n + 1)
  const k2v = new Float64Array(n + 1)
  const k3u = new Float64Array(n + 1)
  const k3v = new Float64Array(n + 1)
  const k4u = new Float64Array(n + 1)
  const k4v = new Float64Array(n + 1)
  const tu = new Float64Array(n + 1)
  const tv = new Float64Array(n + 1)

  const evalRhs = (u: Float64Array, v: Float64Array, ru: Float64Array, rv: Float64Array): void => {
    applyStrandSbp42D1(u, h, dPsi)
    for (let i = 0; i <= n; i++) {
      pDpsi[i] = pC[i]! * dPsi[i]!
      qPi[i] = qC[i]! * v[i]!
    }
    applyStrandSbp42D1(pDpsi, h, dPDpsi)
    applyStrandSbp42D1(v, h, dPi)
    applyStrandSbp42D1(qPi, h, dQpi)
    applySbpKo(u, wH, epsKo, koU)
    applySbpKo(v, wH, epsKo, koV)
    for (let i = 0; i <= n; i++) {
      ru[i] = v[i]! + koU[i]!
      rv[i] = (dPDpsi[i]! + dQpi[i]! + qC[i]! * dPi[i]! - pot[i]! * u[i]!) / wC[i]! + koV[i]!
    }
    if (enforceDirichletScri) {
      ru[0] = 0
      rv[0] = 0
    }
  }

  const sampleStride = Math.max(1, Math.floor(stepsPerUnit / 8))
  const sampleTaus: number[] = [0]
  const samplePsi: number[] = [psi[0]!]
  let eRadScri = 0
  let eAbsHor = 0

  for (let step = 0; step < nSteps; step++) {
    const p01 = pi[0]! * pi[0]!
    const pn1 = pi[n]! * pi[n]!
    evalRhs(psi, pi, k1u, k1v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + 0.5 * dt * k1u[i]!
      tv[i] = pi[i]! + 0.5 * dt * k1v[i]!
    }
    const p02 = tv[0]! * tv[0]!
    const pn2 = tv[n]! * tv[n]!
    evalRhs(tu, tv, k2u, k2v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + 0.5 * dt * k2u[i]!
      tv[i] = pi[i]! + 0.5 * dt * k2v[i]!
    }
    const p03 = tv[0]! * tv[0]!
    const pn3 = tv[n]! * tv[n]!
    evalRhs(tu, tv, k3u, k3v)
    for (let i = 0; i <= n; i++) {
      tu[i] = psi[i]! + dt * k3u[i]!
      tv[i] = pi[i]! + dt * k3v[i]!
    }
    const p04 = tv[0]! * tv[0]!
    const pn4 = tv[n]! * tv[n]!
    evalRhs(tu, tv, k4u, k4v)
    for (let i = 0; i <= n; i++) {
      psi[i] = psi[i]! + (dt / 6) * (k1u[i]! + 2 * k2u[i]! + 2 * k3u[i]! + k4u[i]!)
      pi[i] = pi[i]! + (dt / 6) * (k1v[i]! + 2 * k2v[i]! + 2 * k3v[i]! + k4v[i]!)
    }
    if (enforceDirichletScri) {
      psi[0] = 0
      pi[0] = 0
    }
    eRadScri += (dt / 6) * (p01 + 2 * p02 + 2 * p03 + p04)
    eAbsHor += (dt / 6) * (pn1 + 2 * pn2 + 2 * pn3 + pn4)
    if ((step + 1) % sampleStride === 0) {
      sampleTaus.push((step + 1) * dt)
      samplePsi.push(psi[0]!)
    }
  }

  const eFinal = computeEnergy(psi, pi)
  const balErr = Math.abs(e0 - eFinal - (eRadScri + eAbsHor)) / Math.max(e0, 1e-30)

  const fitTaus: number[] = []
  const fitYs: number[] = []
  for (let i = 0; i < sampleTaus.length; i++) {
    const t = sampleTaus[i]!
    if (t >= 22 && t <= 34) {
      fitTaus.push(t)
      fitYs.push(samplePsi[i]!)
    }
  }
  let mOmegaRe = 0
  let mOmegaIm = 0
  let r2 = 0
  if (!enforceDirichletScri && fitTaus.length >= 24) {
    const [om, al, fitR2] = extractDampedSinusoid(fitTaus, fitYs)
    mOmegaRe = 0.5 * om
    mOmegaIm = -0.5 * al
    r2 = fitR2
  }
  const reErr = Math.abs(mOmegaRe - LEAVER_L2_N0_RE) / Math.abs(LEAVER_L2_N0_RE)
  const imErr = Math.abs(mOmegaIm - LEAVER_L2_N0_IM) / Math.abs(LEAVER_L2_N0_IM)
  const cplxErr =
    Math.hypot(mOmegaRe - LEAVER_L2_N0_RE, mOmegaIm - LEAVER_L2_N0_IM) /
    Math.hypot(LEAVER_L2_N0_RE, LEAVER_L2_N0_IM)

  return {
    nGrid: n,
    mOmegaRe,
    mOmegaIm,
    qnmReRelErr: reErr,
    qnmImRelErr: imErr,
    qnmComplexRelErr: cplxErr,
    ringdownFitR2: r2,
    sbpInstantIdentityErr: sbpIdErr,
    sbpEnergyBalanceRelErr: balErr,
    energyInitial: e0,
    energyFinal: eFinal,
    energyRadScri: eRadScri,
    energyAbsHorizon: eAbsHor,
    waveform: samplePsi,
  }
}

// =================================================================================================
// PART 3: DELTA_3 SIMPLICIAL GEOMETRY, LIVE SL(2, C) BOOSTERS & FLATNESS DIAGNOSTICS
// =================================================================================================

export function sl2cBoosterDJjj(
  j: number,
  gamma: number,
  r: number,
  glX: Float64Array,
  glW: Float64Array,
): C64 {
  let re = 0
  let im = 0
  const er = Math.exp(r)
  const emr = Math.exp(-r)
  const tCut = Math.max(0, 1 - 36 / (2 * j + 1))
  const panels: readonly (readonly [number, number])[] = [
    [0, tCut],
    [tCut, 1],
  ]
  for (const [lo, hi] of panels) {
    const half = 0.5 * (hi - lo)
    if (half <= 1e-15) continue
    const mid = 0.5 * (lo + hi)
    for (let i = 0; i < glX.length; i++) {
      const t = mid + half * glX[i]!
      const wt = half * glW[i]!
      const denom = er * t + emr * (1 - t)
      const lnD = Math.log(denom)
      const reExp = 2 * j * Math.log(t) + r * j - (j + 1) * lnD
      const imExp = -(gamma * j) * lnD
      if (reExp > -600) {
        const mag = Math.exp(reExp) * wt
        re += mag * Math.cos(imExp)
        im += mag * Math.sin(imExp)
      }
    }
  }
  const fac = 2 * j + 1
  return [re * fac, im * fac]
}

function minkDot(a: Vec4, b: Vec4): number {
  return -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function sub4(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

function det3(a: Vec3, b: Vec3, c: Vec3): number {
  return (
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    a[1] * (b[0] * c[2] - b[2] * c[0]) +
    a[2] * (b[0] * c[1] - b[1] * c[0])
  )
}

function lorentzCross4(e1: Vec4, e2: Vec4, e3: Vec4): Vec4 {
  const c0 = det3([e1[1], e1[2], e1[3]], [e2[1], e2[2], e2[3]], [e3[1], e3[2], e3[3]])
  const c1 = -det3([e1[0], e1[2], e1[3]], [e2[0], e2[2], e2[3]], [e3[0], e3[2], e3[3]])
  const c2 = det3([e1[0], e1[1], e1[3]], [e2[0], e2[1], e2[3]], [e3[0], e3[1], e3[3]])
  const c3 = -det3([e1[0], e1[1], e1[2]], [e2[0], e2[1], e2[2]], [e3[0], e3[1], e3[2]])
  return [-c0, c1, c2, c3]
}

function boostToRestFrame(nFut: Vec4, v: Vec4): Vec4 {
  const ch = nFut[0]
  const sh = Math.hypot(nFut[1], nFut[2], nFut[3])
  if (sh < 1e-15) return v
  const ux = nFut[1] / sh
  const uy = nFut[2] / sh
  const uz = nFut[3] / sh
  const vDot = v[1] * ux + v[2] * uy + v[3] * uz
  const coeff = (ch - 1) * vDot - sh * v[0]
  return [ch * v[0] - sh * vDot, v[1] + coeff * ux, v[2] + coeff * uy, v[3] + coeff * uz]
}

export interface Delta3SimplexGeom {
  readonly aBulk: number
  readonly bulkDihedral: number
  readonly maxClosureErr: number
  readonly tetAEdges: readonly number[]
  readonly tetBEdges: readonly number[]
}

export function buildDelta3SimplexGeom(
  hA: number,
  hB: number,
  thetaAbs: number,
  isThin: boolean,
): Delta3SimplexGeom {
  const s32 = 0.5 * Math.sqrt(3)
  const v0: Vec4 = [0, 1, 0, 0]
  const v1: Vec4 = [0, -0.5, s32, 0]
  const v2: Vec4 = [0, -0.5, -s32, 0]
  const wA: Vec4 = isThin
    ? [0, 0, 0, hA]
    : [hA * Math.sinh(0.5 * thetaAbs), 0, 0, hA * Math.cosh(0.5 * thetaAbs)]
  const wB: Vec4 = isThin
    ? [hB * Math.sinh(thetaAbs), 0, 0, hB * Math.cosh(thetaAbs)]
    : [hB * Math.sinh(0.5 * thetaAbs), 0, 0, -hB * Math.cosh(0.5 * thetaAbs)]
  const verts: readonly [Vec4, Vec4, Vec4, Vec4, Vec4] = [wB, wA, v0, v1, v2]

  const normals: Vec4[] = []
  const epsOut: number[] = []
  for (let opp = 0; opp < 5; opp++) {
    const idx = [0, 1, 2, 3, 4].filter((i) => i !== opp)
    const p0 = verts[idx[0]!]!
    const nRaw = lorentzCross4(
      sub4(verts[idx[1]!]!, p0),
      sub4(verts[idx[2]!]!, p0),
      sub4(verts[idx[3]!]!, p0),
    )
    const n2 = minkDot(nRaw, nRaw)
    if (!(n2 < -1e-9)) throw new Error(`Tet ${opp} not spacelike: n2=${n2}`)
    const sc = Math.sqrt(-n2)
    let nf: Vec4 = [nRaw[0] / sc, nRaw[1] / sc, nRaw[2] / sc, nRaw[3] / sc]
    if (nf[0] < 0) nf = [-nf[0], -nf[1], -nf[2], -nf[3]]
    const sOpp = minkDot(nf, sub4(verts[opp]!, p0))
    normals.push(nf)
    epsOut.push(sOpp > 0 ? 1 : -1)
  }

  const areas: number[][] = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0])
  for (let a = 0; a < 5; a++) {
    for (let b = a + 1; b < 5; b++) {
      const tri = [0, 1, 2, 3, 4].filter((i) => i !== a && i !== b)
      const e1 = sub4(verts[tri[1]!]!, verts[tri[0]!]!)
      const e2 = sub4(verts[tri[2]!]!, verts[tri[0]!]!)
      const det2 = minkDot(e1, e1) * minkDot(e2, e2) - Math.pow(minkDot(e1, e2), 2)
      const area = 0.5 * Math.sqrt(det2)
      areas[a]![b] = area
      areas[b]![a] = area
    }
  }

  let maxClosureErr = 0
  for (let a = 0; a < 5; a++) {
    let sx = 0
    let sy = 0
    let sz = 0
    for (let b = 0; b < 5; b++) {
      if (b === a) continue
      const nb = normals[b]!
      const eb = epsOut[b]!
      const boosted = boostToRestFrame(normals[a]!, [eb * nb[0], eb * nb[1], eb * nb[2], eb * nb[3]])
      const vn = Math.hypot(boosted[1], boosted[2], boosted[3])
      sx += (areas[a]![b]! * -boosted[1]) / vn
      sy += (areas[a]![b]! * -boosted[2]) / vn
      sz += (areas[a]![b]! * -boosted[3]) / vn
    }
    maxClosureErr = Math.max(maxClosureErr, Math.hypot(sx, sy, sz))
  }

  const ch01 = -minkDot(normals[0]!, normals[1]!)
  const bulkDihedral = -(epsOut[0]! * epsOut[1]!) * Math.acosh(ch01)
  const sortedEdges = (vs: readonly [Vec4, Vec4, Vec4, Vec4]): number[] => {
    const out: number[] = []
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        const d = sub4(vs[j]!, vs[i]!)
        out.push(minkDot(d, d))
      }
    }
    return out.sort((x, y) => x - y)
  }

  return {
    aBulk: areas[0]![1]!,
    bulkDihedral,
    maxClosureErr,
    tetAEdges: sortedEdges([verts[1], verts[2], verts[3], verts[4]]),
    tetBEdges: sortedEdges([verts[0], verts[2], verts[3], verts[4]]),
  }
}

export function evalGaussianSpinSumFlatness(
  lambda: number,
  gamma: number,
  deltaF: number,
  aBulk: number,
  sigmaJEff?: number,
): number {
  const sigmaJ = sigmaJEff ?? 0.22 * Math.sqrt(lambda)
  const kHalf = Math.min(64, Math.max(8, Math.ceil(4.5 * sigmaJ)))
  const jCenter = Math.round(lambda * aBulk)
  let sumRe = 0
  let sumIm = 0
  let envSum = 0
  for (let k = -kHalf; k <= kHalf; k++) {
    const jf = jCenter + k
    if (jf <= 1) continue
    const w = (2 * jf + 1) * Math.exp(-0.5 * Math.pow(k / sigmaJ, 2))
    const ph = gamma * k * deltaF
    sumRe += w * Math.cos(ph)
    sumIm += w * Math.sin(ph)
    envSum += w
  }
  return Math.hypot(sumRe, sumIm) / Math.max(envSum, 1e-300)
}
