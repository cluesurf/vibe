// =================================================================================================
// 4D D4 Waveguide-Free Soliton (B-19), 24-Neighbor A4 Lorentz Locking (B-41),
// and Hyperbolic Typicality vs Single-Shot No-Go (OP-31): Independent TypeScript Mirror
// =================================================================================================
//
// Strictly deterministic (zero random-number calls, zero external dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// independent algorithmic mirror of `code/compute/physics/d4-gpu-soliton-lorentz-typicality-rust/`
// with live perturbation knobs for non-tautological negative-control mutant testing (M1..M8).

export const D4_POS_ROOTS: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, 0, 1],
  [1, 1, 0, 0],
  [0, 1, 1, 0],
  [0, 1, 0, 1],
  [1, 1, 1, 0],
  [1, 1, 0, 1],
  [0, 1, 1, 1],
  [1, 1, 1, 1],
  [1, 2, 1, 1],
] as const

export const D4_PIVOT_AXIS: readonly number[] = [0, 1, 2, 3, 0, 1, 1, 0, 0, 1, 0, 0] as const

export const A4_QUATS: readonly (readonly [number, number, number, number])[] = [
  [1.0, 0.0, 0.0, 0.0],
  [0.0, 1.0, 0.0, 0.0],
  [0.0, 0.0, 1.0, 0.0],
  [0.0, 0.0, 0.0, 1.0],
  [0.5, 0.5, 0.5, 0.5],
  [0.5, 0.5, 0.5, -0.5],
  [0.5, 0.5, -0.5, 0.5],
  [0.5, 0.5, -0.5, -0.5],
  [0.5, -0.5, 0.5, 0.5],
  [0.5, -0.5, 0.5, -0.5],
  [0.5, -0.5, -0.5, 0.5],
  [0.5, -0.5, -0.5, -0.5],
] as const

export const SOLITON_SIN_T = 1.0 / 128.0
export const SOLITON_COS_T = Math.sqrt(1.0 - SOLITON_SIN_T * SOLITON_SIN_T)
export const SOLITON_W_ONSITE = 0.4
export const SOLITON_SIGMA = 1.08

function wrapMod(x: number, l: number): number {
  const r = x % l
  return r < 0 ? r + l : r
}

function idxToCoords(idx: number, l: number): [number, number, number, number] {
  let i = idx
  const n3 = i % l
  i = (i - n3) / l
  const n2 = i % l
  i = (i - n2) / l
  const n1 = i % l
  i = (i - n1) / l
  return [i, n1, n2, n3]
}

function coordsToIdx(c0: number, c1: number, c2: number, c3: number, l: number): number {
  const n0 = wrapMod(c0, l)
  const n1 = wrapMod(c1, l)
  const n2 = wrapMod(c2, l)
  const n3 = wrapMod(c3, l)
  return ((n0 * l + n1) * l + n2) * l + n3
}

function wrappedSignedDelta(a: number, b: number, l: number): number {
  let d = wrapMod(a - b, l)
  if (d >= l / 2) d -= l
  return d
}

function d4DeltaToCartSq(d0: number, d1: number, d2: number, d3: number): number {
  const x0 = d0
  const x1 = -d0 + d1
  const x2 = -d1 + d2 + d3
  const x3 = -d2 + d3
  return x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3
}

export function deterministicHashU32(site: number, step: number, salt: number): number {
  let h =
    (Math.imul(site >>> 0, 2654435761) ^
      Math.imul(step >>> 0, 2246822519) ^
      Math.imul(salt >>> 0, 3266489917)) >>>
    0
  h = (h ^ (h >>> 16)) >>> 0
  h = Math.imul(h, 2246822519) >>> 0
  h = (h ^ (h >>> 13)) >>> 0
  h = Math.imul(h, 3266489917) >>> 0
  h = (h ^ (h >>> 16)) >>> 0
  return h
}

export function deterministicUnitSigned(site: number, step: number, salt: number): number {
  const h = deterministicHashU32(site, step, salt)
  const u = (h & 0x00ffffff) / 16777216.0
  return 2.0 * u - 1.0
}

// =================================================================================================
// PILLAR 1: Z3 Gauss Law & 4D D4 Waveguide-Free Soliton Mirror
// =================================================================================================

export interface TsZ3GaussAudit {
  readonly d4PortCount: number
  readonly all24RootNormSqEq2: boolean
  readonly all24RootsDistinct: boolean
  readonly hopLinkGaussChecks: number
  readonly hopLinkGaussViolations: number
}

export function runTsZ3GaussLawAudit(opts?: { breakLinkLockstep?: boolean }): TsZ3GaussAudit {
  const breakLockstep = opts?.breakLinkLockstep ?? false
  const cartRoots: string[] = []
  let allNorm2 = true
  for (const r of D4_POS_ROOTS) {
    for (const s of [1, -1]) {
      const d0 = s * r[0]
      const d1 = s * r[1]
      const d2 = s * r[2]
      const d3 = s * r[3]
      const x0 = d0
      const x1 = -d0 + d1
      const x2 = -d1 + d2 + d3
      const x3 = -d2 + d3
      if (x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3 !== 2) allNorm2 = false
      cartRoots.push(`${x0},${x1},${x2},${x3}`)
    }
  }
  const allDistinct = new Set(cartRoots).size === 24

  let checks = 0
  let violations = 0
  for (let qx = 0; qx < 3; qx++) {
    for (let qy = 0; qy < 3; qy++) {
      for (let exy = 0; exy < 3; exy++) {
        for (let ox = 0; ox < 3; ox++) {
          for (let oy = 0; oy < 3; oy++) {
            const gx0 = wrapMod(qx - (exy + ox), 3)
            const gy0 = wrapMod(qy - (-exy + oy), 3)
            const qx1 = wrapMod(qx - 1, 3)
            const qy1 = wrapMod(qy + 1, 3)
            const exy1 = breakLockstep ? exy : wrapMod(exy - 1, 3)
            const gx1 = wrapMod(qx1 - (exy1 + ox), 3)
            const gy1 = wrapMod(qy1 - (-exy1 + oy), 3)
            checks++
            if (gx0 !== gx1 || gy0 !== gy1) violations++
          }
        }
      }
    }
  }

  return {
    d4PortCount: 24,
    all24RootNormSqEq2: allNorm2,
    all24RootsDistinct: allDistinct,
    hopLinkGaussChecks: checks,
    hopLinkGaussViolations: violations,
  }
}

export interface TsSolitonRun {
  readonly sideL: number
  readonly nSites: number
  readonly gConf: number
  readonly steps: number
  readonly initialNorm: number
  readonly finalNorm: number
  readonly normMaxErr: number
  readonly rRmsInitial: number
  readonly rRmsFinal: number
  readonly peakRhoInitial: number
  readonly peakRhoFinal: number
  readonly centralBallMassInitial: number
  readonly centralBallMassFinal: number
}

export function runTsSolitonBench(opts?: {
  sideL?: number
  steps?: number
  gConf?: number
  cosTOverride?: number
  sinTOverride?: number
  negateConfiningSign?: boolean
}): TsSolitonRun {
  const l = opts?.sideL ?? 8
  const steps = opts?.steps ?? 16
  const gConf = opts?.gConf ?? 4.0
  const cosT = opts?.cosTOverride ?? SOLITON_COS_T
  const sinT = opts?.sinTOverride ?? SOLITON_SIN_T
  const signMult = opts?.negateConfiningSign ? -1.0 : 1.0
  const n = l * l * l * l
  const ctr = l / 2

  const nbrs = new Int32Array(n * 24)
  for (let idx = 0; idx < n; idx++) {
    const [n0, n1, n2, n3] = idxToCoords(idx, l)
    const off = idx * 24
    for (let m = 0; m < 12; m++) {
      const r = D4_POS_ROOTS[m]!
      nbrs[off + 2 * m] = coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], l)
      nbrs[off + 2 * m + 1] = coordsToIdx(n0 - r[0], n1 - r[1], n2 - r[2], n3 - r[3], l)
    }
  }

  const layers: [Int32Array, Int32Array][] = []
  for (let m = 0; m < 12; m++) {
    const r = D4_POS_ROOTS[m]!
    const axis = D4_PIVOT_AXIS[m]!
    for (let parity = 0; parity < 2; parity++) {
      const lhs = new Int32Array(n / 2)
      const rhs = new Int32Array(n / 2)
      let p = 0
      for (let idx = 0; idx < n; idx++) {
        const c = idxToCoords(idx, l)
        if ((c[axis]! & 1) === parity) {
          lhs[p] = idx
          rhs[p] = coordsToIdx(c[0] + r[0], c[1] + r[1], c[2] + r[2], c[3] + r[3], l)
          p++
        }
      }
      layers.push([lhs, rhs])
    }
  }

  const re = new Float64Array(n)
  const im = new Float64Array(n)
  const rho = new Float64Array(n)
  const inv2s2 = 1.0 / (2.0 * SOLITON_SIGMA * SOLITON_SIGMA)
  let norm0 = 0
  for (let idx = 0; idx < n; idx++) {
    const [n0, n1, n2, n3] = idxToCoords(idx, l)
    const r2 = d4DeltaToCartSq(
      wrappedSignedDelta(n0, ctr, l),
      wrappedSignedDelta(n1, ctr, l),
      wrappedSignedDelta(n2, ctr, l),
      wrappedSignedDelta(n3, ctr, l),
    )
    const a = Math.exp(-r2 * inv2s2)
    re[idx] = a
    norm0 += a * a
  }
  const invN0 = 1.0 / Math.sqrt(norm0)
  for (let idx = 0; idx < n; idx++) re[idx] = re[idx]! * invN0

  const measure = () => {
    let tot = 0
    let peak = 0
    let r2Sum = 0
    let ball = 0
    for (let idx = 0; idx < n; idx++) {
      const rv = re[idx]!
      const iv = im[idx]!
      const d = rv * rv + iv * iv
      tot += d
      if (d > peak) peak = d
      const [n0, n1, n2, n3] = idxToCoords(idx, l)
      const r2 = d4DeltaToCartSq(
        wrappedSignedDelta(n0, ctr, l),
        wrappedSignedDelta(n1, ctr, l),
        wrappedSignedDelta(n2, ctr, l),
        wrappedSignedDelta(n3, ctr, l),
      )
      r2Sum += d * r2
      if (r2 <= 2.001) ball += d
    }
    return {
      norm: tot,
      peak,
      rRms: Math.sqrt(r2Sum / Math.max(tot, 1e-15)),
      ball: ball / Math.max(tot, 1e-15),
    }
  }

  const m0 = measure()
  let maxNormErr = 0

  const phasePass = () => {
    for (let idx = 0; idx < n; idx++) {
      const rv = re[idx]!
      const iv = im[idx]!
      rho[idx] = rv * rv + iv * iv
    }
    for (let idx = 0; idx < n; idx++) {
      const off = idx * 24
      let ns = 0
      for (let k = 0; k < 24; k++) ns += rho[nbrs[off + k]!]!
      const mn = ns / 24.0
      const fb = SOLITON_W_ONSITE * rho[idx]! + 3.0 * mn
      const phi = signMult * 0.5 * gConf * (fb / (1.0 + 4.0 * fb))
      const cp = Math.cos(phi)
      const sp = Math.sin(phi)
      const rv = re[idx]!
      const iv = im[idx]!
      re[idx] = rv * cp - iv * sp
      im[idx] = rv * sp + iv * cp
    }
  }

  const bondPass = (lhs: Int32Array, rhs: Int32Array) => {
    for (let p = 0; p < lhs.length; p++) {
      const i = lhs[p]!
      const j = rhs[p]!
      const ax = re[i]!
      const ay = im[i]!
      const bx = re[j]!
      const by = im[j]!
      re[i] = cosT * ax - sinT * by
      im[i] = cosT * ay + sinT * bx
      re[j] = cosT * bx - sinT * ay
      im[j] = cosT * by + sinT * ax
    }
  }

  for (let s = 0; s < steps; s++) {
    phasePass()
    for (let k = 0; k < layers.length; k++) bondPass(layers[k]![0], layers[k]![1])
    for (let k = layers.length - 1; k >= 0; k--) bondPass(layers[k]![0], layers[k]![1])
    phasePass()
    let tot = 0
    for (let idx = 0; idx < n; idx++) {
      const rv = re[idx]!
      const iv = im[idx]!
      tot += rv * rv + iv * iv
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(tot - 1.0))
  }

  const mt = measure()
  return {
    sideL: l,
    nSites: n,
    gConf,
    steps,
    initialNorm: m0.norm,
    finalNorm: mt.norm,
    normMaxErr: maxNormErr,
    rRmsInitial: m0.rRms,
    rRmsFinal: mt.rRms,
    peakRhoInitial: m0.peak,
    peakRhoFinal: mt.peak,
    centralBallMassInitial: m0.ball,
    centralBallMassFinal: mt.ball,
  }
}

// =================================================================================================
// PILLAR 2: 24-Neighbor A4 Sym^2_0(R^4) Isotropy, Lyapunov Contraction & 1/24 Jitter
// =================================================================================================

function quatLeftMat(q: readonly [number, number, number, number]): number[][] {
  const [a, b, c, d] = q
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

export function runTsA4Sym2Isotropy(opts?: { dropGroupElement?: number }): number {
  const dropIdx = opts?.dropGroupElement ?? -1
  const basis: number[][][] = []
  for (let i = 0; i < 3; i++) {
    const m = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    m[i]![i] = 1
    m[i + 1]![i + 1] = -1
    basis.push(m)
  }
  for (let mu = 0; mu < 4; mu++) {
    for (let nu = mu + 1; nu < 4; nu++) {
      const m = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      m[mu]![nu] = 1
      m[nu]![mu] = 1
      basis.push(m)
    }
  }

  let maxErr = 0
  let count = 0
  for (let g = 0; g < 12; g++) if (g !== dropIdx) count++

  for (const b of basis) {
    const acc = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let g = 0; g < 12; g++) {
      if (g === dropIdx) continue
      const lm = quatLeftMat(A4_QUATS[g]!)
      const tmp = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          let s = 0
          for (let k = 0; k < 4; k++) s += lm[i]![k]! * b[k]![j]!
          tmp[i]![j] = s
        }
      }
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          let s = 0
          for (let k = 0; k < 4; k++) s += tmp[i]![k]! * lm[j]![k]!
          acc[i]![j] = acc[i]![j]! + s / count
        }
      }
    }
    let sq = 0
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) sq += acc[i]![j]! * acc[i]![j]!
    }
    maxErr = Math.max(maxErr, Math.sqrt(sq))
  }
  return maxErr
}

export interface TsSym2LyapunovResult {
  readonly sideL: number
  readonly nSites: number
  readonly steps: number
  readonly gamma: number
  readonly initialPhi: number
  readonly finalPhi: number
  readonly monotoneViolations: number
  readonly initialGlobalNorm: number
  readonly finalGlobalNorm: number
  readonly jitterSuppressionRatio: number
}

export function runTsSym2LyapunovAndJitter(opts?: {
  sideL?: number
  steps?: number
  gamma?: number
}): TsSym2LyapunovResult {
  const l = opts?.sideL ?? 8
  const steps = opts?.steps ?? 24
  const gamma = opts?.gamma ?? 0.4
  const n = l * l * l * l

  const nbrs = new Int32Array(n * 24)
  for (let idx = 0; idx < n; idx++) {
    const [n0, n1, n2, n3] = idxToCoords(idx, l)
    const off = idx * 24
    for (let m = 0; m < 12; m++) {
      const r = D4_POS_ROOTS[m]!
      nbrs[off + 2 * m] = coordsToIdx(n0 + r[0], n1 + r[1], n2 + r[2], n3 + r[3], l)
      nbrs[off + 2 * m + 1] = coordsToIdx(n0 - r[0], n1 - r[1], n2 - r[2], n3 - r[3], l)
    }
  }

  let q = new Float64Array(n * 9)
  let qNext = new Float64Array(n * 9)
  for (let x = 0; x < n; x++) {
    for (let k = 0; k < 9; k++) {
      q[x * 9 + k] = 0.5 + deterministicUnitSigned(x, k, 1237)
    }
  }

  const evalPhi = (arr: Float64Array) => {
    let phi = 0
    const mean = new Float64Array(9)
    for (let x = 0; x < n; x++) {
      const off = x * 24
      for (let k = 0; k < 9; k++) {
        const qx = arr[x * 9 + k]!
        mean[k] = mean[k]! + qx / n
        let ns = 0
        for (let m = 0; m < 24; m++) ns += arr[nbrs[off + m]! * 9 + k]!
        phi += 0.5 * qx * qx + 0.5 * qx * (ns / 24.0)
      }
    }
    let gSq = 0
    for (let k = 0; k < 9; k++) gSq += mean[k]! * mean[k]!
    return { phi, gNorm: Math.sqrt(gSq) }
  }

  const init = evalPhi(q)
  let prevPhi = init.phi
  let violations = 0
  for (let s = 0; s < steps; s++) {
    for (let x = 0; x < n; x++) {
      const off = x * 24
      for (let k = 0; k < 9; k++) {
        let ns = 0
        for (let m = 0; m < 24; m++) ns += q[nbrs[off + m]! * 9 + k]!
        qNext[x * 9 + k] = (1.0 - gamma) * q[x * 9 + k]! - gamma * (ns / 24.0)
      }
    }
    const tmp = q
    q = qNext
    qNext = tmp
    const cur = evalPhi(q)
    if (cur.phi > prevPhi + 1e-11) violations++
    prevPhi = cur.phi
  }
  const fin = evalPhi(q)

  // Empirical 24-neighbor jitter variance suppression
  const rawJit = new Float64Array(n)
  let varUnc = 0
  const s3 = Math.sqrt(3.0)
  for (let x = 0; x < n; x++) {
    const v = deterministicUnitSigned(x, 7, 1597) * s3
    rawJit[x] = v
    varUnc += v * v
  }
  varUnc /= n
  let varAvg = 0
  for (let x = 0; x < n; x++) {
    const off = x * 24
    let s = 0
    for (let m = 0; m < 24; m++) s += rawJit[nbrs[off + m]!]!
    const avg = s / 24.0
    varAvg += avg * avg
  }
  varAvg /= n

  return {
    sideL: l,
    nSites: n,
    steps,
    gamma,
    initialPhi: init.phi,
    finalPhi: fin.phi,
    monotoneViolations: violations,
    initialGlobalNorm: init.gNorm,
    finalGlobalNorm: fin.gNorm,
    jitterSuppressionRatio: varAvg / Math.max(varUnc, 1e-15),
  }
}

// =================================================================================================
// PILLAR 3: Hyperbolic Typicality vs Unweighted Branch Counting & Single-Shot No-Go Mirror
// =================================================================================================

export interface TsTypicalityAudit {
  readonly p: number
  readonly mMax: number
  readonly eps: number
  readonly maxNormErr: number
  readonly allChebyshevHold: boolean
  readonly allAtypicalStrictlyPositive: boolean
  readonly mMaxBornMean: number
  readonly mMaxBornVarianceScaledByM: number
  readonly mMaxBornTypicalMass: number
  readonly mMaxUnweightedMean: number
  readonly mMaxUnweightedInBornBand: number
  readonly mMaxAllOneLog10Mass: number
}

function binomialDistTs(m: number, p: number): Float64Array {
  const logFact = new Float64Array(m + 1)
  for (let i = 1; i <= m; i++) logFact[i] = logFact[i - 1]! + Math.log(i)
  const lp = Math.log(p)
  const lq = Math.log(1.0 - p)
  const w = new Float64Array(m + 1)
  for (let k = 0; k <= m; k++) {
    w[k] = Math.exp(logFact[m]! - logFact[k]! - logFact[m - k]! + k * lp + (m - k) * lq)
  }
  return w
}

export function runTsTypicalityNoGoAudit(opts?: {
  p?: number
  mMax?: number
  eps?: number
  useUnweightedForBornMass?: boolean
}): TsTypicalityAudit {
  const p = opts?.p ?? 0.75
  const mMax = opts?.mMax ?? 200
  const eps = opts?.eps ?? 0.125
  const useUnw = opts?.useUnweightedForBornMass ?? false

  let maxNormErr = 0
  let allCheb = true
  let allPos = true
  let lastMean = 0
  let lastVarM = 0
  let lastTyp = 0
  let lastUnwMean = 0
  let lastUnwInBorn = 0
  let lastAllOneLog10 = 0

  for (let m = 1; m <= mMax; m++) {
    const born = binomialDistTs(m, p)
    const unw = binomialDistTs(m, 0.5)
    let sum = 0
    let mean = 0
    let varSum = 0
    let unwMean = 0
    let bornAtyp = 0
    let unwInBorn = 0
    for (let k = 0; k <= m; k++) {
      const wb = born[k]!
      const wu = unw[k]!
      const f = k / m
      sum += wb
      mean += f * wb
      varSum += (f - p) * (f - p) * wb
      unwMean += f * wu
      if (Math.abs(f - p) >= eps) {
        bornAtyp += useUnw ? wu : wb
      } else {
        unwInBorn += wu
      }
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(sum - 1.0))
    const cheb = (p * (1.0 - p)) / (m * eps * eps)
    if (bornAtyp > cheb + 1e-12) allCheb = false
    const log10All0 = m * Math.log10(p)
    const log10All1 = m * Math.log10(1.0 - p)
    if (!Number.isFinite(log10All0) || !Number.isFinite(log10All1)) allPos = false

    if (m === mMax) {
      lastMean = mean
      lastVarM = varSum * m
      lastTyp = Math.max(sum - bornAtyp, 0.0)
      lastUnwMean = unwMean
      lastUnwInBorn = unwInBorn
      lastAllOneLog10 = log10All1
    }
  }

  return {
    p,
    mMax,
    eps,
    maxNormErr,
    allChebyshevHold: allCheb,
    allAtypicalStrictlyPositive: allPos,
    mMaxBornMean: lastMean,
    mMaxBornVarianceScaledByM: lastVarM,
    mMaxBornTypicalMass: lastTyp,
    mMaxUnweightedMean: lastUnwMean,
    mMaxUnweightedInBornBand: lastUnwInBorn,
    mMaxAllOneLog10Mass: lastAllOneLog10,
  }
}
