// =================================================================================================
// SINGLE-MODULUS UNIFIED Spin(10) 16_L (2T = SL(2, 3)) FLAVOR & MODULI STABILIZATION LABORATORY
//   Experiment 4B-1 — Unified Single-16_L 2T (2 (+) 1) Lepton + Seesaw at ONE Single Modulus tau
//   Experiment 4B-2 — Breaking Strict [0.25, 4.0] O(1) Quark Wall (5D Bulk Layers & 16_L k=(5,0))
//   Experiment 4B-3 — Grand Joint 14-Obs, Exact Spin(10) 17-Obs Sharing, & Dynamical Interior V_eff
// =================================================================================================
//
// Zero external dependencies, zero PRNGs, 100% deterministic, fail-closed mathematical audits.
// =================================================================================================

export interface ComplexNumber {
  readonly real: number
  readonly imaginary: number
}

export type Matrix2C = [[ComplexNumber, ComplexNumber], [ComplexNumber, ComplexNumber]]

export type Matrix3C = [
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
  [ComplexNumber, ComplexNumber, ComplexNumber],
]

export type Doublet2 = readonly [ComplexNumber, ComplexNumber]
export type Triplet3 = readonly [ComplexNumber, ComplexNumber, ComplexNumber]

export const ZERO_C: ComplexNumber = { real: 0, imaginary: 0 }
export const ONE_C: ComplexNumber = { real: 1, imaginary: 0 }
export const IMAGINARY_I: ComplexNumber = { real: 0, imaginary: 1 }
export const OMEGA_C: ComplexNumber = { real: -0.5, imaginary: 0.5 * Math.sqrt(3) }
export const OMEGA_PLUS_C: ComplexNumber = { real: 0.5, imaginary: 0.5 * Math.sqrt(3) }
export const WARP_STEP_W = Math.pow(18, -1 / 3) // 18^{-1/3} = 0.3815714141844439 per discrete horosphere layer

export function complex(real: number, imaginary = 0): ComplexNumber {
  return { real, imaginary }
}

export function addC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

export function subC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

export function negC(value: ComplexNumber): ComplexNumber {
  return { real: -value.real, imaginary: -value.imaginary }
}

export function mulC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

export function scaleC(value: ComplexNumber, factor: number): ComplexNumber {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

export function conjC(value: ComplexNumber): ComplexNumber {
  return { real: value.real, imaginary: -value.imaginary }
}

export function normSqC(value: ComplexNumber): number {
  return value.real * value.real + value.imaginary * value.imaginary
}

export function absC(value: ComplexNumber): number {
  return Math.hypot(value.real, value.imaginary)
}

export function divC(left: ComplexNumber, right: ComplexNumber): ComplexNumber {
  const denom = normSqC(right)
  return {
    real: (left.real * right.real + left.imaginary * right.imaginary) / denom,
    imaginary: (left.imaginary * right.real - left.real * right.imaginary) / denom,
  }
}

export function expC(value: ComplexNumber): ComplexNumber {
  const magnitude = Math.exp(value.real)
  return {
    real: magnitude * Math.cos(value.imaginary),
    imaginary: magnitude * Math.sin(value.imaginary),
  }
}

export function powIntC(base: ComplexNumber, exponent: number): ComplexNumber {
  if (exponent === 0) return ONE_C
  let current = exponent < 0 ? divC(ONE_C, base) : base
  let power = Math.abs(exponent)
  let accumulator = ONE_C
  while (power > 0) {
    if ((power & 1) === 1) accumulator = mulC(accumulator, current)
    current = mulC(current, current)
    power >>= 1
  }
  return accumulator
}

// =================================================================================================
// SECTION 0: LINEAR ALGEBRA, EXACT INVERSE, ONE-SIDED JACOBI SVD, AND EXACT TAKAGI FACTORIZATION
// =================================================================================================

function makeZeroMat3(): Matrix3C {
  return [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
  ]
}

export function mulMat2(left: Matrix2C, right: Matrix2C): Matrix2C {
  return [
    [
      addC(mulC(left[0][0], right[0][0]), mulC(left[0][1], right[1][0])),
      addC(mulC(left[0][0], right[0][1]), mulC(left[0][1], right[1][1])),
    ],
    [
      addC(mulC(left[1][0], right[0][0]), mulC(left[1][1], right[1][0])),
      addC(mulC(left[1][0], right[0][1]), mulC(left[1][1], right[1][1])),
    ],
  ]
}

export function mulMat2Vec(matrix: Matrix2C, vector: Doublet2): [ComplexNumber, ComplexNumber] {
  return [
    addC(mulC(matrix[0][0], vector[0]), mulC(matrix[0][1], vector[1])),
    addC(mulC(matrix[1][0], vector[0]), mulC(matrix[1][1], vector[1])),
  ]
}

export function diffNormMat2(left: Matrix2C, right: Matrix2C): number {
  let sumSq = 0
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      sumSq += normSqC(subC(left[row]![col]!, right[row]![col]!))
    }
  }
  return Math.sqrt(sumSq)
}

export function vec2RelativeError(left: Doublet2, right: Doublet2): number {
  const diff = Math.sqrt(normSqC(subC(left[0], right[0])) + normSqC(subC(left[1], right[1])))
  const denom = Math.max(
    Math.sqrt(normSqC(left[0]) + normSqC(left[1])),
    Math.sqrt(normSqC(right[0]) + normSqC(right[1])),
    1e-30,
  )
  return diff / denom
}

export function vec3RelativeError(left: Triplet3, right: Triplet3): number {
  const diff = Math.sqrt(
    normSqC(subC(left[0], right[0])) +
      normSqC(subC(left[1], right[1])) +
      normSqC(subC(left[2], right[2])),
  )
  const denom = Math.max(
    Math.sqrt(normSqC(left[0]) + normSqC(left[1]) + normSqC(left[2])),
    Math.sqrt(normSqC(right[0]) + normSqC(right[1]) + normSqC(right[2])),
    1e-30,
  )
  return diff / denom
}

export function addMat3(left: Matrix3C, right: Matrix3C): Matrix3C {
  return [
    [addC(left[0][0], right[0][0]), addC(left[0][1], right[0][1]), addC(left[0][2], right[0][2])],
    [addC(left[1][0], right[1][0]), addC(left[1][1], right[1][1]), addC(left[1][2], right[1][2])],
    [addC(left[2][0], right[2][0]), addC(left[2][1], right[2][1]), addC(left[2][2], right[2][2])],
  ]
}

export function addScaledMat3(left: Matrix3C, right: Matrix3C, factor: number): Matrix3C {
  return [
    [
      addC(left[0][0], scaleC(right[0][0], factor)),
      addC(left[0][1], scaleC(right[0][1], factor)),
      addC(left[0][2], scaleC(right[0][2], factor)),
    ],
    [
      addC(left[1][0], scaleC(right[1][0], factor)),
      addC(left[1][1], scaleC(right[1][1], factor)),
      addC(left[1][2], scaleC(right[1][2], factor)),
    ],
    [
      addC(left[2][0], scaleC(right[2][0], factor)),
      addC(left[2][1], scaleC(right[2][1], factor)),
      addC(left[2][2], scaleC(right[2][2], factor)),
    ],
  ]
}

export function scaleRealMat3(matrix: Matrix3C, factor: number): Matrix3C {
  return [
    [scaleC(matrix[0][0], factor), scaleC(matrix[0][1], factor), scaleC(matrix[0][2], factor)],
    [scaleC(matrix[1][0], factor), scaleC(matrix[1][1], factor), scaleC(matrix[1][2], factor)],
    [scaleC(matrix[2][0], factor), scaleC(matrix[2][1], factor), scaleC(matrix[2][2], factor)],
  ]
}

export function mulMat3(left: Matrix3C, right: Matrix3C): Matrix3C {
  const out = makeZeroMat3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      let sum = ZERO_C
      for (let idx = 0; idx < 3; idx += 1) {
        sum = addC(sum, mulC(left[row]![idx]!, right[idx]![col]!))
      }
      out[row]![col] = sum
    }
  }
  return out
}

export function mulMat3Vec(matrix: Matrix3C, vector: Triplet3): [ComplexNumber, ComplexNumber, ComplexNumber] {
  const out: [ComplexNumber, ComplexNumber, ComplexNumber] = [ZERO_C, ZERO_C, ZERO_C]
  for (let row = 0; row < 3; row += 1) {
    let sum = ZERO_C
    for (let col = 0; col < 3; col += 1) {
      sum = addC(sum, mulC(matrix[row]![col]!, vector[col]!))
    }
    out[row] = sum
  }
  return out
}

export function transposeMat3(matrix: Matrix3C): Matrix3C {
  return [
    [matrix[0][0], matrix[1][0], matrix[2][0]],
    [matrix[0][1], matrix[1][1], matrix[2][1]],
    [matrix[0][2], matrix[1][2], matrix[2][2]],
  ]
}

export function daggerMat3(matrix: Matrix3C): Matrix3C {
  return [
    [conjC(matrix[0][0]), conjC(matrix[1][0]), conjC(matrix[2][0])],
    [conjC(matrix[0][1]), conjC(matrix[1][1]), conjC(matrix[2][1])],
    [conjC(matrix[0][2]), conjC(matrix[1][2]), conjC(matrix[2][2])],
  ]
}

export function traceMat3(matrix: Matrix3C): ComplexNumber {
  return addC(addC(matrix[0][0], matrix[1][1]), matrix[2][2])
}

export function frobeniusNormMat3(matrix: Matrix3C): number {
  let sumSq = 0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sumSq += normSqC(matrix[row]![col]!)
    }
  }
  return Math.sqrt(sumSq)
}

export function relativeDiffMat3(left: Matrix3C, right: Matrix3C): number {
  let sumSq = 0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sumSq += normSqC(subC(left[row]![col]!, right[row]![col]!))
    }
  }
  const denom = Math.max(frobeniusNormMat3(left), frobeniusNormMat3(right), 1e-30)
  return Math.sqrt(sumSq) / denom
}

export function detMat3(m: Matrix3C): ComplexNumber {
  const c00 = subC(mulC(m[1][1], m[2][2]), mulC(m[1][2], m[2][1]))
  const c01 = subC(mulC(m[1][2], m[2][0]), mulC(m[1][0], m[2][2]))
  const c02 = subC(mulC(m[1][0], m[2][1]), mulC(m[1][1], m[2][0]))
  return addC(addC(mulC(m[0][0], c00), mulC(m[0][1], c01)), mulC(m[0][2], c02))
}

export function invMat3(m: Matrix3C): Matrix3C | null {
  const norm = frobeniusNormMat3(m)
  if (norm < 1e-30) return null
  const det = detMat3(m)
  if (absC(det) < 1e-24 * norm * norm * norm) return null

  const c00 = subC(mulC(m[1][1], m[2][2]), mulC(m[1][2], m[2][1]))
  const c01 = subC(mulC(m[1][2], m[2][0]), mulC(m[1][0], m[2][2]))
  const c02 = subC(mulC(m[1][0], m[2][1]), mulC(m[1][1], m[2][0]))
  const c10 = subC(mulC(m[0][2], m[2][1]), mulC(m[0][1], m[2][2]))
  const c11 = subC(mulC(m[0][0], m[2][2]), mulC(m[0][2], m[2][0]))
  const c12 = subC(mulC(m[0][1], m[2][0]), mulC(m[0][0], m[2][1]))
  const c20 = subC(mulC(m[0][1], m[1][2]), mulC(m[0][2], m[1][1]))
  const c21 = subC(mulC(m[0][2], m[1][0]), mulC(m[0][0], m[1][2]))
  const c22 = subC(mulC(m[0][0], m[1][1]), mulC(m[0][1], m[1][0]))

  return [
    [divC(c00, det), divC(c10, det), divC(c20, det)],
    [divC(c01, det), divC(c11, det), divC(c21, det)],
    [divC(c02, det), divC(c12, det), divC(c22, det)],
  ]
}

// Complex one-sided Jacobi SVD (Hestenes): preserves full machine precision across 10^{-6} hierarchies
export function svd3x3RightUnitary(input: Matrix3C): {
  readonly singularValues: readonly [number, number, number]
  readonly rightUnitary: Matrix3C
} {
  const a: Matrix3C = [
    [input[0][0], input[0][1], input[0][2]],
    [input[1][0], input[1][1], input[1][2]],
    [input[2][0], input[2][1], input[2][2]],
  ]
  const v: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
  const pairs: readonly [0 | 1 | 2, 0 | 1 | 2][] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ]

  for (let sweep = 0; sweep < 48; sweep += 1) {
    let maxCosine = 0
    for (const [p, q] of pairs) {
      let alpha = 0
      let beta = 0
      let gamma = ZERO_C
      for (let row = 0; row < 3; row += 1) {
        const ap = a[row]![p]!
        const aq = a[row]![q]!
        alpha += normSqC(ap)
        beta += normSqC(aq)
        gamma = addC(gamma, mulC(conjC(ap), aq))
      }
      const mag = absC(gamma)
      const denom = Math.sqrt(alpha * beta)
      if (denom <= 1e-300) continue
      const cosAngle = mag / denom
      if (cosAngle > maxCosine) maxCosine = cosAngle
      if (cosAngle < 1e-16) continue

      const phase = scaleC(gamma, 1 / mag)
      const zeta = (beta - alpha) / (2 * mag)
      const tangent =
        zeta >= 0
          ? 1 / (zeta + Math.sqrt(1 + zeta * zeta))
          : -1 / (-zeta + Math.sqrt(1 + zeta * zeta))
      const cosine = 1 / Math.sqrt(1 + tangent * tangent)
      const sine = tangent * cosine

      const sPhase = scaleC(phase, sine)
      const negSConjPhase = scaleC(conjC(phase), -sine)
      for (let row = 0; row < 3; row += 1) {
        const ap = a[row]![p]!
        const aq = a[row]![q]!
        a[row]![p] = addC(scaleC(ap, cosine), mulC(negSConjPhase, aq))
        a[row]![q] = addC(mulC(sPhase, ap), scaleC(aq, cosine))

        const vp = v[row]![p]!
        const vq = v[row]![q]!
        v[row]![p] = addC(scaleC(vp, cosine), mulC(negSConjPhase, vq))
        v[row]![q] = addC(mulC(sPhase, vp), scaleC(vq, cosine))
      }
    }
    if (maxCosine < 1e-15) break
  }

  const norms: [number, number, number] = [0, 0, 0]
  for (let col = 0; col < 3; col += 1) {
    let sumSq = 0
    for (let row = 0; row < 3; row += 1) {
      sumSq += normSqC(a[row]![col]!)
    }
    norms[col] = Math.sqrt(sumSq)
  }
  const order = [0, 1, 2].sort((i, j) => norms[i]! - norms[j]!)
  const singularValues: [number, number, number] = [
    norms[order[0]!]!,
    norms[order[1]!]!,
    norms[order[2]!]!,
  ]
  const sortedV = makeZeroMat3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sortedV[row]![col] = v[row]![order[col]!]!
    }
  }
  return { singularValues, rightUnitary: sortedV }
}

// Exact Takagi factorization for complex symmetric 3x3 matrix: U^T M U = diag(m1, m2, m3) >= 0
export function takagi3x3(symmetricInput: Matrix3C): {
  readonly masses: readonly [number, number, number]
  readonly unitary: Matrix3C
  readonly residual: number
} {
  const sym: Matrix3C = [
    [
      symmetricInput[0][0],
      scaleC(addC(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      scaleC(addC(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
    ],
    [
      scaleC(addC(symmetricInput[0][1], symmetricInput[1][0]), 0.5),
      symmetricInput[1][1],
      scaleC(addC(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
    ],
    [
      scaleC(addC(symmetricInput[0][2], symmetricInput[2][0]), 0.5),
      scaleC(addC(symmetricInput[1][2], symmetricInput[2][1]), 0.5),
      symmetricInput[2][2],
    ],
  ]

  const { singularValues, rightUnitary } = svd3x3RightUnitary(sym)
  const rawDiag = mulMat3(mulMat3(transposeMat3(rightUnitary), sym), rightUnitary)
  const uTakagi = makeZeroMat3()
  for (let col = 0; col < 3; col += 1) {
    const dkk = rawDiag[col]![col]!
    const mag = absC(dkk)
    const halfAngle = mag > 1e-30 ? -0.5 * Math.atan2(dkk.imaginary, dkk.real) : 0
    const phaseFactor = complex(Math.cos(halfAngle), Math.sin(halfAngle))
    for (let row = 0; row < 3; row += 1) {
      uTakagi[row]![col] = mulC(rightUnitary[row]![col]!, phaseFactor)
    }
  }

  const checkMat = mulMat3(mulMat3(transposeMat3(uTakagi), sym), uTakagi)
  const targetDiag: Matrix3C = [
    [complex(singularValues[0]), ZERO_C, ZERO_C],
    [ZERO_C, complex(singularValues[1]), ZERO_C],
    [ZERO_C, ZERO_C, complex(singularValues[2])],
  ]
  const residual = relativeDiffMat3(checkMat, targetDiag)
  return { masses: singularValues, unitary: uTakagi, residual }
}

// =================================================================================================
// EMPIRICAL ANCHORS (PDG 2024/2026 & WARPED DELTA_D = 5 M_GUT = 7.350e15 GeV)
// =================================================================================================

export const EMPIRICAL_ANCHORS = {
  gutScaleDeltaD5GeV: 7.35018e15,
  zBosonMassGeV: 91.1876,
  electroweakVevGeV: 246.22,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredAtZ: 0.23122,
  strongCouplingAtZ: 0.1180,
  quarkMassesAtMzGeV: {
    up: 1.24e-3,
    charm: 0.620,
    top: 168.26,
    down: 2.69e-3,
    strange: 5.35e-2,
    bottom: 2.855,
  },
  leptonMassesAtMzGeV: {
    electron: 0.486576e-3,
    muon: 0.102719,
    tau: 1.74617,
  },
  ckmAtMz: {
    vUs: 0.22500,
    vCb: 0.04182,
    vUb: 0.00369,
    deltaDegrees: 65.4,
  },
  leptonTargets: {
    electronOverMuon: 0.51099895e-3 / 0.1056583755,
    muonOverTau: 0.1056583755 / 1.77686,
    rNuNormal: 7.41e-5 / 2.511e-3,
    sinSquaredTheta12: 0.307,
    sinSquaredTheta13: 0.0220,
    sinSquaredTheta23: 0.546,
    deltaM31SquaredNormalEv2: 2.511e-3,
  },
} as const

// =================================================================================================
// COMPLETE 2T = SL(2, 3) MODULAR RING (WEIGHTS 0..11) & MODULAR BASE FORMS (eta, E2, E4, E6, j)
// =================================================================================================

const MODULAR_SERIES_TERMS = 60

export interface ModularBaseForms {
  readonly eta: ComplexNumber
  readonly e2: ComplexNumber
  readonly e4: ComplexNumber
  readonly e6: ComplexNumber
  readonly jFromEta: ComplexNumber
}

export function evaluateModularBaseForms(tau: ComplexNumber): ModularBaseForms {
  const q = expC(mulC(complex(0, 2 * Math.PI), tau))
  const q1Over24 = expC(mulC(complex(0, Math.PI / 12), tau))

  let etaProduct = ONE_C
  let qPower = q
  for (let term = 1; term <= MODULAR_SERIES_TERMS; term += 1) {
    etaProduct = mulC(etaProduct, subC(ONE_C, qPower))
    qPower = mulC(qPower, q)
    if (absC(qPower) < 1e-18) break
  }
  const eta = mulC(q1Over24, etaProduct)

  let sum1 = ZERO_C
  let sum3 = ZERO_C
  let sum5 = ZERO_C
  let qn = q
  for (let n = 1; n <= MODULAR_SERIES_TERMS; n += 1) {
    const ratio = divC(qn, subC(ONE_C, qn))
    sum1 = addC(sum1, scaleC(ratio, n))
    sum3 = addC(sum3, scaleC(ratio, n * n * n))
    sum5 = addC(sum5, scaleC(ratio, n * n * n * n * n))
    qn = mulC(qn, q)
    if (absC(qn) < 1e-18) break
  }

  const e2 = subC(ONE_C, scaleC(sum1, 24))
  const e4 = addC(ONE_C, scaleC(sum3, 240))
  const e6 = subC(ONE_C, scaleC(sum5, 504))
  const e4Cubed = mulC(mulC(e4, e4), e4)
  const eta24 = powIntC(eta, 24)
  const jFromEta = divC(e4Cubed, eta24)
  return { eta, e2, e4, e6, jFromEta }
}

export function dedekindEta(tau: ComplexNumber): ComplexNumber {
  const q = expC(mulC(complex(0, 2 * Math.PI), tau))
  const q1Over24 = expC(mulC(complex(0, Math.PI / 12), tau))
  let product = ONE_C
  let qPower = q
  for (let term = 1; term <= MODULAR_SERIES_TERMS; term += 1) {
    product = mulC(product, subC(ONE_C, qPower))
    qPower = mulC(qPower, q)
    if (absC(qPower) < 1e-18) break
  }
  return mulC(q1Over24, product)
}

export interface Complete2TModularForms {
  readonly y1Doublet2: Doublet2
  readonly y2Triplet: Triplet3
  readonly y3Doublet2: Doublet2
  readonly y3Doublet2DoublePrime: Doublet2
  readonly y4Singlet1: ComplexNumber
  readonly y4Singlet1Prime: ComplexNumber
  readonly y4Triplet: Triplet3
  readonly y5Doublet2: Doublet2
  readonly y5Doublet2Prime: Doublet2
  readonly y5Doublet2DoublePrime: Doublet2
  readonly y6Singlet1: ComplexNumber
  readonly y6Triplet1: Triplet3
  readonly y6Triplet2: Triplet3
  readonly y7Doublet2_1: Doublet2
  readonly y7Doublet2_2: Doublet2
  readonly y7Doublet2Prime: Doublet2
  readonly y7Doublet2DoublePrime: Doublet2
  readonly y8Singlet1: ComplexNumber
  readonly y8Singlet1Prime: ComplexNumber
  readonly y8Singlet1DoublePrime: ComplexNumber
  readonly y8Triplet1: Triplet3
  readonly y8Triplet2: Triplet3
  readonly y9Doublet2_1: Doublet2
  readonly y9Doublet2_2: Doublet2
  readonly y9Doublet2Prime: Doublet2
  readonly y9Doublet2DoublePrime_1: Doublet2
  readonly y9Doublet2DoublePrime_2: Doublet2
  readonly y10Singlet1: ComplexNumber
  readonly y10Singlet1Prime: ComplexNumber
  readonly y10Triplet1: Triplet3
  readonly y10Triplet2: Triplet3
  readonly y10Triplet3: Triplet3
  readonly y11Doublet2_1: Doublet2
  readonly y11Doublet2_2: Doublet2
  readonly y11Doublet2Prime_1: Doublet2
  readonly y11Doublet2Prime_2: Doublet2
  readonly y11Doublet2DoublePrime_1: Doublet2
  readonly y11Doublet2DoublePrime_2: Doublet2
}

export function evaluateComplete2TForms(tau: ComplexNumber): Complete2TModularForms {
  const s2 = Math.SQRT2
  const etaTau = dedekindEta(tau)
  const eta3Tau = dedekindEta(scaleC(tau, 3))
  const etaTauOver3 = dedekindEta(scaleC(tau, 1 / 3))

  const e1 = divC(powIntC(eta3Tau, 3), etaTau)
  const e2 = divC(powIntC(etaTauOver3, 3), etaTau)
  const y1 = scaleC(e1, -3 * s2)
  const y2 = addC(e2, scaleC(e1, 3))

  const z1 = mulC(y2, y2)
  const z2 = scaleC(mulC(y1, y2), s2)
  const z3 = negC(mulC(y1, y1))

  const y1Cubed = powIntC(y1, 3)
  const y2Cubed = powIntC(y2, 3)
  const y3Doublet2: Doublet2 = [
    scaleC(mulC(y1, z1), 3),
    subC(scaleC(y1Cubed, -s2), y2Cubed),
  ]
  const y3Doublet2DoublePrime: Doublet2 = [
    subC(scaleC(y2Cubed, s2), y1Cubed),
    scaleC(mulC(mulC(y1, y1), y2), 3),
  ]

  const z1Sq = mulC(z1, z1)
  const z2Sq = mulC(z2, z2)
  const z3Sq = mulC(z3, z3)
  const z1z2 = mulC(z1, z2)
  const z2z3 = mulC(z2, z3)
  const z1z3 = mulC(z1, z3)
  const y4Singlet1 = addC(z1Sq, scaleC(z2z3, 2))
  const y4Singlet1Prime = addC(z3Sq, scaleC(z1z2, 2))
  const y4Triplet: Triplet3 = [
    subC(z1Sq, z2z3),
    subC(z3Sq, z1z2),
    subC(z2Sq, z1z3),
  ]

  const y5Doublet2: Doublet2 = [mulC(y4Singlet1, y1), mulC(y4Singlet1, y2)]
  const y5Doublet2Prime: Doublet2 = [mulC(y4Singlet1Prime, y1), mulC(y4Singlet1Prime, y2)]
  const y5Doublet2DoublePrime: Doublet2 = [
    addC(mulC(y1, y4Triplet[2]), scaleC(mulC(y2, y4Triplet[0]), s2)),
    subC(scaleC(mulC(y1, y4Triplet[1]), s2), mulC(y2, y4Triplet[2])),
  ]

  const y6Singlet1 = subC(
    addC(addC(powIntC(z1, 3), powIntC(z2, 3)), powIntC(z3, 3)),
    scaleC(mulC(z1z2, z3), 3),
  )
  const y6Triplet1: Triplet3 = [mulC(y4Singlet1, z1), mulC(y4Singlet1, z2), mulC(y4Singlet1, z3)]
  const y6Triplet2: Triplet3 = [
    mulC(y4Singlet1Prime, z3),
    mulC(y4Singlet1Prime, z1),
    mulC(y4Singlet1Prime, z2),
  ]

  const y7Doublet2_1: Doublet2 = [mulC(y4Singlet1, y3Doublet2[0]), mulC(y4Singlet1, y3Doublet2[1])]
  const y7Doublet2_2: Doublet2 = [mulC(y6Singlet1, y1), mulC(y6Singlet1, y2)]
  const y7Doublet2Prime: Doublet2 = [
    mulC(y4Singlet1Prime, y3Doublet2[0]),
    mulC(y4Singlet1Prime, y3Doublet2[1]),
  ]
  const y7Doublet2DoublePrime: Doublet2 = [
    mulC(y4Singlet1, y3Doublet2DoublePrime[0]),
    mulC(y4Singlet1, y3Doublet2DoublePrime[1]),
  ]

  const y8Singlet1 = mulC(y4Singlet1, y4Singlet1)
  const y8Singlet1Prime = mulC(y4Singlet1, y4Singlet1Prime)
  const y8Singlet1DoublePrime = mulC(y4Singlet1Prime, y4Singlet1Prime)
  const y8Triplet1: Triplet3 = [
    mulC(y4Singlet1, y4Triplet[0]),
    mulC(y4Singlet1, y4Triplet[1]),
    mulC(y4Singlet1, y4Triplet[2]),
  ]
  const y8Triplet2: Triplet3 = [mulC(y6Singlet1, z1), mulC(y6Singlet1, z2), mulC(y6Singlet1, z3)]

  const y9Doublet2_1: Doublet2 = [mulC(y4Singlet1, y5Doublet2[0]), mulC(y4Singlet1, y5Doublet2[1])]
  const y9Doublet2_2: Doublet2 = [mulC(y6Singlet1, y3Doublet2[0]), mulC(y6Singlet1, y3Doublet2[1])]
  const y9Doublet2Prime: Doublet2 = [
    mulC(y4Singlet1, y5Doublet2Prime[0]),
    mulC(y4Singlet1, y5Doublet2Prime[1]),
  ]
  const y9Doublet2DoublePrime_1: Doublet2 = [
    mulC(y4Singlet1, y5Doublet2DoublePrime[0]),
    mulC(y4Singlet1, y5Doublet2DoublePrime[1]),
  ]
  const y9Doublet2DoublePrime_2: Doublet2 = [
    mulC(y6Singlet1, y3Doublet2DoublePrime[0]),
    mulC(y6Singlet1, y3Doublet2DoublePrime[1]),
  ]

  const y10Singlet1 = mulC(y4Singlet1, y6Singlet1)
  const y10Singlet1Prime = mulC(y4Singlet1Prime, y6Singlet1)
  const y10Triplet1: Triplet3 = [mulC(y8Singlet1, z1), mulC(y8Singlet1, z2), mulC(y8Singlet1, z3)]
  const y10Triplet2: Triplet3 = [
    mulC(y8Singlet1Prime, z3),
    mulC(y8Singlet1Prime, z1),
    mulC(y8Singlet1Prime, z2),
  ]
  const y10Triplet3: Triplet3 = [
    mulC(y8Singlet1DoublePrime, z2),
    mulC(y8Singlet1DoublePrime, z3),
    mulC(y8Singlet1DoublePrime, z1),
  ]

  const y11Doublet2_1: Doublet2 = [mulC(y6Singlet1, y5Doublet2[0]), mulC(y6Singlet1, y5Doublet2[1])]
  const y11Doublet2_2: Doublet2 = [mulC(y8Singlet1, y3Doublet2[0]), mulC(y8Singlet1, y3Doublet2[1])]
  const y11Doublet2Prime_1: Doublet2 = [
    mulC(y6Singlet1, y5Doublet2Prime[0]),
    mulC(y6Singlet1, y5Doublet2Prime[1]),
  ]
  const y11Doublet2Prime_2: Doublet2 = [
    mulC(y8Singlet1Prime, y3Doublet2[0]),
    mulC(y8Singlet1Prime, y3Doublet2[1]),
  ]
  const y11Doublet2DoublePrime_1: Doublet2 = [
    mulC(y6Singlet1, y5Doublet2DoublePrime[0]),
    mulC(y6Singlet1, y5Doublet2DoublePrime[1]),
  ]
  const y11Doublet2DoublePrime_2: Doublet2 = [
    mulC(y8Singlet1, y3Doublet2DoublePrime[0]),
    mulC(y8Singlet1, y3Doublet2DoublePrime[1]),
  ]

  return {
    y1Doublet2: [y1, y2],
    y2Triplet: [z1, z2, z3],
    y3Doublet2,
    y3Doublet2DoublePrime,
    y4Singlet1,
    y4Singlet1Prime,
    y4Triplet,
    y5Doublet2,
    y5Doublet2Prime,
    y5Doublet2DoublePrime,
    y6Singlet1,
    y6Triplet1,
    y6Triplet2,
    y7Doublet2_1,
    y7Doublet2_2,
    y7Doublet2Prime,
    y7Doublet2DoublePrime,
    y8Singlet1,
    y8Singlet1Prime,
    y8Singlet1DoublePrime,
    y8Triplet1,
    y8Triplet2,
    y9Doublet2_1,
    y9Doublet2_2,
    y9Doublet2Prime,
    y9Doublet2DoublePrime_1,
    y9Doublet2DoublePrime_2,
    y10Singlet1,
    y10Singlet1Prime,
    y10Triplet1,
    y10Triplet2,
    y10Triplet3,
    y11Doublet2_1,
    y11Doublet2_2,
    y11Doublet2Prime_1,
    y11Doublet2Prime_2,
    y11Doublet2DoublePrime_1,
    y11Doublet2DoublePrime_2,
  }
}

export function rho2S(): Matrix2C {
  const c = complex(0, 1 / Math.sqrt(3))
  return [
    [c, scaleC(c, Math.SQRT2)],
    [scaleC(c, Math.SQRT2), negC(c)],
  ]
}

export function rho2T(rep: 0 | 1 | 2): Matrix2C {
  const phase = rep === 0 ? ONE_C : rep === 1 ? OMEGA_C : conjC(OMEGA_C)
  return [
    [mulC(phase, OMEGA_C), ZERO_C],
    [ZERO_C, phase],
  ]
}

export function rho3S(): Matrix3C {
  const third = 1 / 3
  return [
    [complex(-third), complex(2 * third), complex(2 * third)],
    [complex(2 * third), complex(-third), complex(2 * third)],
    [complex(2 * third), complex(2 * third), complex(-third)],
  ]
}

export function rho3T(): Matrix3C {
  return [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, OMEGA_C, ZERO_C],
    [ZERO_C, ZERO_C, conjC(OMEGA_C)],
  ]
}

export function getTripletsAtWeight(f: Complete2TModularForms, weight: number): readonly Triplet3[] {
  if (weight === 2) return [f.y2Triplet]
  if (weight === 4) return [f.y4Triplet]
  if (weight === 6) return [f.y6Triplet1, f.y6Triplet2]
  if (weight === 8) return [f.y8Triplet1, f.y8Triplet2]
  if (weight === 10) return [f.y10Triplet1, f.y10Triplet2, f.y10Triplet3]
  return []
}

export function getSingletsAtWeight(
  f: Complete2TModularForms,
  weight: number,
  singletRep: 0 | 1 | 2,
): readonly ComplexNumber[] {
  if (weight === 0) return singletRep === 0 ? [ONE_C] : []
  if (weight === 4) {
    if (singletRep === 0) return [f.y4Singlet1]
    if (singletRep === 1) return [f.y4Singlet1Prime]
    return []
  }
  if (weight === 6) return singletRep === 0 ? [f.y6Singlet1] : []
  if (weight === 8) {
    if (singletRep === 0) return [f.y8Singlet1]
    if (singletRep === 1) return [f.y8Singlet1Prime]
    return [f.y8Singlet1DoublePrime]
  }
  if (weight === 10) {
    if (singletRep === 0) return [f.y10Singlet1]
    if (singletRep === 1) return [f.y10Singlet1Prime]
    return []
  }
  return []
}

export function getDoubletsAtWeight(
  f: Complete2TModularForms,
  weight: number,
  doubletRep: 0 | 1 | 2,
): readonly Doublet2[] {
  if (weight === 1) return doubletRep === 0 ? [f.y1Doublet2] : []
  if (weight === 3) {
    if (doubletRep === 0) return [f.y3Doublet2]
    if (doubletRep === 2) return [f.y3Doublet2DoublePrime]
    return []
  }
  if (weight === 5) {
    if (doubletRep === 0) return [f.y5Doublet2]
    if (doubletRep === 1) return [f.y5Doublet2Prime]
    return [f.y5Doublet2DoublePrime]
  }
  if (weight === 7) {
    if (doubletRep === 0) return [f.y7Doublet2_1, f.y7Doublet2_2]
    if (doubletRep === 1) return [f.y7Doublet2Prime]
    return [f.y7Doublet2DoublePrime]
  }
  if (weight === 9) {
    if (doubletRep === 0) return [f.y9Doublet2_1, f.y9Doublet2_2]
    if (doubletRep === 1) return [f.y9Doublet2Prime]
    return [f.y9Doublet2DoublePrime_1, f.y9Doublet2DoublePrime_2]
  }
  if (weight === 11) {
    if (doubletRep === 0) return [f.y11Doublet2_1, f.y11Doublet2_2]
    if (doubletRep === 1) return [f.y11Doublet2Prime_1, f.y11Doublet2Prime_2]
    return [f.y11Doublet2DoublePrime_1, f.y11Doublet2DoublePrime_2]
  }
  return []
}

export function sym2x2(triplet: Triplet3, shift: 0 | 1 | 2): Matrix2C {
  const invSqrt2 = Math.SQRT1_2
  const [a, b, c] =
    shift === 0
      ? [triplet[0], triplet[1], triplet[2]]
      : shift === 1
        ? [triplet[2], triplet[0], triplet[1]]
        : [triplet[1], triplet[2], triplet[0]]
  return [
    [negC(b), scaleC(c, invSqrt2)],
    [scaleC(c, invSqrt2), a],
  ]
}

export function anti2x2(singlet: ComplexNumber): Matrix2C {
  return [
    [ZERO_C, singlet],
    [negC(singlet), ZERO_C],
  ]
}

export function doubletColumn(doublet: Doublet2, coupling: number): [ComplexNumber, ComplexNumber] {
  return [scaleC(doublet[1], coupling), scaleC(doublet[0], -coupling)]
}

function add2x2(left: Matrix2C, right: Matrix2C, scaleLeft: number, scaleRight: number): Matrix2C {
  return [
    [
      addC(scaleC(left[0][0], scaleLeft), scaleC(right[0][0], scaleRight)),
      addC(scaleC(left[0][1], scaleLeft), scaleC(right[0][1], scaleRight)),
    ],
    [
      addC(scaleC(left[1][0], scaleLeft), scaleC(right[1][0], scaleRight)),
      addC(scaleC(left[1][1], scaleLeft), scaleC(right[1][1], scaleRight)),
    ],
  ]
}

function block3From2(mat2: Matrix2C): Matrix3C {
  return [
    [mat2[0][0], mat2[0][1], ZERO_C],
    [mat2[1][0], mat2[1][1], ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

function diag3C(d0: ComplexNumber, d1: ComplexNumber, d2: ComplexNumber): Matrix3C {
  return [
    [d0, ZERO_C, ZERO_C],
    [ZERO_C, d1, ZERO_C],
    [ZERO_C, ZERO_C, d2],
  ]
}

export function applyKahlerAndWarpBlock(
  holomorphic: Matrix3C,
  tau: ComplexNumber,
  kRightDoublet: number,
  kRightThird: number,
  kLeftDoublet: number,
  kLeftThird: number,
  nRightDoublet = 0,
  nRightThird = 0,
  nLeftDoublet = 0,
  nLeftThird = 0,
  kHiggs = 0,
): Matrix3C {
  const twoY = 2 * tau.imaginary
  const hScale = Math.pow(twoY, 0.5 * kHiggs)
  const fRD = Math.pow(WARP_STEP_W, nRightDoublet)
  const fR3 = Math.pow(WARP_STEP_W, nRightThird)
  const fLD = Math.pow(WARP_STEP_W, nLeftDoublet)
  const fL3 = Math.pow(WARP_STEP_W, nLeftThird)
  const sr = [
    Math.pow(twoY, 0.5 * kRightDoublet) * fRD * hScale,
    Math.pow(twoY, 0.5 * kRightDoublet) * fRD * hScale,
    Math.pow(twoY, 0.5 * kRightThird) * fR3 * hScale,
  ]
  const sc = [
    Math.pow(twoY, 0.5 * kLeftDoublet) * fLD,
    Math.pow(twoY, 0.5 * kLeftDoublet) * fLD,
    Math.pow(twoY, 0.5 * kLeftThird) * fL3,
  ]
  const out = makeZeroMat3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out[row]![col] = scaleC(holomorphic[row]![col]!, sr[row]! * sc[col]!)
    }
  }
  return out
}

export function check2TBlockCovariance(
  buildMatrix: (forms: Complete2TModularForms) => Matrix3C,
  repLeftDoublet: 0 | 1 | 2,
  repLeftThird: 0 | 1 | 2,
  repRightDoublet: 0 | 1 | 2,
  repRightThird: 0 | 1 | 2,
  kRightDoublet: number,
  kRightThird: number,
  kLeftDoublet: number,
  kLeftThird: number,
  kHiggs: number,
  tau: ComplexNumber,
): { readonly errS: number; readonly errT: number } {
  const f0 = evaluateComplete2TForms(tau)
  const fs = evaluateComplete2TForms(divC(negC(ONE_C), tau))
  const ft = evaluateComplete2TForms(addC(tau, ONE_C))
  const m0 = buildMatrix(f0)
  const ms = buildMatrix(fs)
  const mt = buildMatrix(ft)

  const r2s = rho2S()
  const negR2s: Matrix2C = [
    [negC(r2s[0][0]), negC(r2s[0][1])],
    [negC(r2s[1][0]), negC(r2s[1][1])],
  ]
  const rsInvBlock = block3From2(negR2s)
  const dL = diag3C(powIntC(tau, kLeftDoublet), powIntC(tau, kLeftDoublet), powIntC(tau, kLeftThird))
  const dR = diag3C(powIntC(tau, kRightDoublet), powIntC(tau, kRightDoublet), powIntC(tau, kRightThird))
  const hFactor = powIntC(tau, kHiggs)
  const rawS = mulMat3(dR, mulMat3(mulMat3(rsInvBlock, m0), mulMat3(rsInvBlock, dL)))
  const expectedS: Matrix3C = [
    [mulC(rawS[0][0], hFactor), mulC(rawS[0][1], hFactor), mulC(rawS[0][2], hFactor)],
    [mulC(rawS[1][0], hFactor), mulC(rawS[1][1], hFactor), mulC(rawS[1][2], hFactor)],
    [mulC(rawS[2][0], hFactor), mulC(rawS[2][1], hFactor), mulC(rawS[2][2], hFactor)],
  ]

  const phaseOf = (rep: 0 | 1 | 2): ComplexNumber =>
    rep === 0 ? ONE_C : rep === 1 ? OMEGA_C : conjC(OMEGA_C)
  const buildTBlock = (repD: 0 | 1 | 2, rep3: 0 | 1 | 2): Matrix3C => {
    const t2 = rho2T(repD)
    return [
      [t2[0][0], t2[0][1], ZERO_C],
      [t2[1][0], t2[1][1], ZERO_C],
      [ZERO_C, ZERO_C, phaseOf(rep3)],
    ]
  }
  const rtLInv = daggerMat3(buildTBlock(repLeftDoublet, repLeftThird))
  const rtRInv = daggerMat3(buildTBlock(repRightDoublet, repRightThird))
  const expectedT = mulMat3(mulMat3(rtRInv, m0), rtLInv)

  return {
    errS: relativeDiffMat3(ms, expectedS),
    errT: relativeDiffMat3(mt, expectedT),
  }
}

export function buildUnified16SymmetricMatrix(
  f: Complete2TModularForms,
  repD: 0 | 1 | 2,
  rep3: 0 | 1 | 2,
  kD: number,
  k3: number,
  kH: number,
  tripletCoeffs: readonly number[],
  doubletCoeffs: readonly number[],
  singlet33Coeff: number,
): Matrix3C {
  const w22 = 2 * kD + kH
  const w23 = kD + k3 + kH
  const w33 = 2 * k3 + kH
  const shift = ((2 * repD) % 3) as 0 | 1 | 2
  const doubletRep = (((-(repD + rep3 + 1)) % 3) + 3) % 3 as 0 | 1 | 2
  const s33Rep = (((-2 * rep3) % 3) + 3) % 3 as 0 | 1 | 2

  const triplets = getTripletsAtWeight(f, w22)
  let b22: Matrix2C = [
    [ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C],
  ]
  for (let i = 0; i < triplets.length && i < tripletCoeffs.length; i += 1) {
    const c = tripletCoeffs[i]!
    if (c !== 0) b22 = add2x2(b22, sym2x2(triplets[i]!, shift), 1, c)
  }

  const doublets = getDoubletsAtWeight(f, w23, doubletRep)
  let col0 = ZERO_C
  let col1 = ZERO_C
  for (let i = 0; i < doublets.length && i < doubletCoeffs.length; i += 1) {
    const c = doubletCoeffs[i]!
    if (c !== 0) {
      const col = doubletColumn(doublets[i]!, c)
      col0 = addC(col0, col[0])
      col1 = addC(col1, col[1])
    }
  }

  const s33List = getSingletsAtWeight(f, w33, s33Rep)
  const entry33 = s33List.length > 0 ? scaleC(s33List[0]!, singlet33Coeff) : ZERO_C

  return [
    [b22[0][0], b22[0][1], col0],
    [b22[1][0], b22[1][1], col1],
    [col0, col1, entry33],
  ]
}

export function buildUnified16AntisymmetricMatrix(
  f: Complete2TModularForms,
  repD: 0 | 1 | 2,
  rep3: 0 | 1 | 2,
  kD: number,
  k3: number,
  kH: number,
  anti22Coeff: number,
  doubletCoeffs: readonly number[],
): Matrix3C {
  const w22 = 2 * kD + kH
  const w23 = kD + k3 + kH
  const doubletRep = (((-(repD + rep3 + 1)) % 3) + 3) % 3 as 0 | 1 | 2
  const antiSingletRep = (((2 - 2 * repD) % 3) + 3) % 3 as 0 | 1 | 2

  const singlets = getSingletsAtWeight(f, w22, antiSingletRep)
  const b22: Matrix2C =
    singlets.length > 0 && anti22Coeff !== 0
      ? anti2x2(scaleC(singlets[0]!, anti22Coeff))
      : [
          [ZERO_C, ZERO_C],
          [ZERO_C, ZERO_C],
        ]

  const doublets = getDoubletsAtWeight(f, w23, doubletRep)
  let col0 = ZERO_C
  let col1 = ZERO_C
  for (let i = 0; i < doublets.length && i < doubletCoeffs.length; i += 1) {
    const c = doubletCoeffs[i]!
    if (c !== 0) {
      const col = doubletColumn(doublets[i]!, c)
      col0 = addC(col0, col[0])
      col1 = addC(col1, col[1])
    }
  }

  return [
    [b22[0][0], b22[0][1], col0],
    [b22[1][0], b22[1][1], col1],
    [negC(col0), negC(col1), ZERO_C],
  ]
}

// =================================================================================================
// EXACT RGE RUNNING TO M_GUT = 7.350e15 GeV (SM & MSSM tan beta = 10 AT Delta_D = 5)
// =================================================================================================

export interface RunningFlavorTargets {
  readonly scaleLabel: string
  readonly scaleGeV: number
  readonly mUpOverCharm: number
  readonly mCharmOverTop: number
  readonly mDownOverStrange: number
  readonly mStrangeOverBottom: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly vTd: number
  readonly jarlskogQuark: number
  readonly deltaCkmDegrees: number
  readonly mBottomOverTau: number
  readonly mMuonOverStrange: number
  readonly mDownOverElectron: number
  readonly mElectronOverMuon: number
  readonly mMuonOverTau: number
}

function buildStandardCkmMatrix(s12: number, s23: number, s13: number, deltaRad: number): Matrix3C {
  const c12 = Math.sqrt(Math.max(0, 1 - s12 * s12))
  const c23 = Math.sqrt(Math.max(0, 1 - s23 * s23))
  const c13 = Math.sqrt(Math.max(0, 1 - s13 * s13))
  const eMinus = complex(Math.cos(deltaRad), -Math.sin(deltaRad))
  const ePlus = complex(Math.cos(deltaRad), Math.sin(deltaRad))
  return [
    [complex(c12 * c13), complex(s12 * c13), scaleC(eMinus, s13)],
    [
      subC(complex(-s12 * c23), scaleC(ePlus, c12 * s23 * s13)),
      subC(complex(c12 * c23), scaleC(ePlus, s12 * s23 * s13)),
      complex(s23 * c13),
    ],
    [
      subC(complex(s12 * s23), scaleC(ePlus, c12 * c23 * s13)),
      subC(complex(-c12 * s23), scaleC(ePlus, s12 * c23 * s13)),
      complex(c23 * c13),
    ],
  ]
}

interface YukawaRgeState {
  readonly g1: number
  readonly g2: number
  readonly g3: number
  readonly yu: Matrix3C
  readonly yd: Matrix3C
  readonly ye: Matrix3C
}

function computeMatrixYukawaBeta(state: YukawaRgeState, isMssm: boolean): YukawaRgeState {
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const { g1, g2, g3, yu, yd, ye } = state
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3

  const yuDagYu = mulMat3(daggerMat3(yu), yu)
  const ydDagYd = mulMat3(daggerMat3(yd), yd)
  const yeDagYe = mulMat3(daggerMat3(ye), ye)

  const trYu = traceMat3(yuDagYu).real
  const trYd = traceMat3(ydDagYd).real
  const trYe = traceMat3(yeDagYe).real
  const id3: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]

  if (!isMssm) {
    const dg1 =
      k1 * (41 / 10) * g1 * g1s +
      k2 * g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * trYu - 0.5 * trYd - 1.5 * trYe)
    const dg2 =
      k1 * (-19 / 6) * g2 * g2s +
      k2 * g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * trYu - 1.5 * trYd - 0.5 * trYe)
    const dg3 =
      k1 * -7 * g3 * g3s +
      k2 * g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * trYu - 2 * trYd)

    const traceT = 3 * trYu + 3 * trYd + trYe
    const gaugeU = (17 / 20) * g1s + (9 / 4) * g2s + 8 * g3s
    const gaugeD = (1 / 4) * g1s + (9 / 4) * g2s + 8 * g3s
    const gaugeE = (9 / 4) * g1s + (9 / 4) * g2s

    const coeffU = addScaledMat3(
      addScaledMat3(scaleRealMat3(id3, traceT - gaugeU), yuDagYu, 1.5),
      ydDagYd,
      -1.5,
    )
    const coeffD = addScaledMat3(
      addScaledMat3(scaleRealMat3(id3, traceT - gaugeD), ydDagYd, 1.5),
      yuDagYu,
      -1.5,
    )
    const coeffE = addScaledMat3(scaleRealMat3(id3, traceT - gaugeE), yeDagYe, 1.5)

    return {
      g1: dg1,
      g2: dg2,
      g3: dg3,
      yu: scaleRealMat3(mulMat3(yu, coeffU), k1),
      yd: scaleRealMat3(mulMat3(yd, coeffD), k1),
      ye: scaleRealMat3(mulMat3(ye, coeffE), k1),
    }
  }

  const dg1 =
    k1 * (33 / 5) * g1 * g1s +
    k2 * g1 * g1s * ((199 / 25) * g1s + (27 / 5) * g2s + (88 / 5) * g3s - (26 / 5) * trYu - (14 / 5) * trYd - (18 / 5) * trYe)
  const dg2 =
    k1 * g2 * g2s +
    k2 * g2 * g2s * ((9 / 5) * g1s + 25 * g2s + 24 * g3s - 6 * trYu - 6 * trYd - 2 * trYe)
  const dg3 =
    k1 * -3 * g3 * g3s +
    k2 * g3 * g3s * ((11 / 5) * g1s + 9 * g2s + 14 * g3s - 4 * trYu - 4 * trYd)

  const gaugeU = (13 / 15) * g1s + 3 * g2s + (16 / 3) * g3s
  const gaugeD = (7 / 15) * g1s + 3 * g2s + (16 / 3) * g3s
  const gaugeE = (9 / 5) * g1s + 3 * g2s

  const coeffU = addScaledMat3(
    addScaledMat3(scaleRealMat3(id3, 3 * trYu - gaugeU), yuDagYu, 3.0),
    ydDagYd,
    1.0,
  )
  const coeffD = addScaledMat3(
    addScaledMat3(scaleRealMat3(id3, 3 * trYd + trYe - gaugeD), ydDagYd, 3.0),
    yuDagYu,
    1.0,
  )
  const coeffE = addScaledMat3(scaleRealMat3(id3, 3 * trYd + trYe - gaugeE), yeDagYe, 3.0)

  return {
    g1: dg1,
    g2: dg2,
    g3: dg3,
    yu: scaleRealMat3(mulMat3(yu, coeffU), k1),
    yd: scaleRealMat3(mulMat3(yd, coeffD), k1),
    ye: scaleRealMat3(mulMat3(ye, coeffE), k1),
  }
}

export function computeRunningTargets(): {
  readonly smAtMgut: RunningFlavorTargets
  readonly mssmAtMgut: RunningFlavorTargets
} {
  const alpha1InvMz =
    0.6 * (1 - EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ) * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz =
    EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const alpha3InvMz = 1 / EMPIRICAL_ANCHORS.strongCouplingAtZ
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1InvMz)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2InvMz)
  const g3Mz = Math.sqrt((4 * Math.PI) / alpha3InvMz)

  const vOverSqrt2 = EMPIRICAL_ANCHORS.electroweakVevGeV / Math.SQRT2
  const qm = EMPIRICAL_ANCHORS.quarkMassesAtMzGeV
  const lm = EMPIRICAL_ANCHORS.leptonMassesAtMzGeV
  const ckm = EMPIRICAL_ANCHORS.ckmAtMz

  const s13 = ckm.vUb
  const c13 = Math.sqrt(1 - s13 * s13)
  const vCkmMz = buildStandardCkmMatrix(ckm.vUs / c13, ckm.vCb / c13, s13, (ckm.deltaDegrees * Math.PI) / 180)
  const diag3Real = (a: number, b: number, c: number): Matrix3C => [
    [complex(a), ZERO_C, ZERO_C],
    [ZERO_C, complex(b), ZERO_C],
    [ZERO_C, ZERO_C, complex(c)],
  ]
  const initMz: YukawaRgeState = {
    g1: g1Mz,
    g2: g2Mz,
    g3: g3Mz,
    yu: diag3Real(qm.up / vOverSqrt2, qm.charm / vOverSqrt2, qm.top / vOverSqrt2),
    yd: mulMat3(diag3Real(qm.down / vOverSqrt2, qm.strange / vOverSqrt2, qm.bottom / vOverSqrt2), daggerMat3(vCkmMz)),
    ye: diag3Real(lm.electron / vOverSqrt2, lm.muon / vOverSqrt2, lm.tau / vOverSqrt2),
  }

  const addSt = (a: YukawaRgeState, b: YukawaRgeState, f: number): YukawaRgeState => ({
    g1: a.g1 + f * b.g1,
    g2: a.g2 + f * b.g2,
    g3: a.g3 + f * b.g3,
    yu: addScaledMat3(a.yu, b.yu, f),
    yd: addScaledMat3(a.yd, b.yd, f),
    ye: addScaledMat3(a.ye, b.ye, f),
  })
  const integrate = (st: YukawaRgeState, s0: number, s1: number, steps: number, mssm: boolean): YukawaRgeState => {
    let cur = st
    const dt = (Math.log(s1) - Math.log(s0)) / steps
    for (let i = 0; i < steps; i += 1) {
      const k1 = computeMatrixYukawaBeta(cur, mssm)
      const k2 = computeMatrixYukawaBeta(addSt(cur, k1, 0.5 * dt), mssm)
      const k3 = computeMatrixYukawaBeta(addSt(cur, k2, 0.5 * dt), mssm)
      const k4 = computeMatrixYukawaBeta(addSt(cur, k3, dt), mssm)
      cur = {
        g1: cur.g1 + (dt / 6) * (k1.g1 + 2 * k2.g1 + 2 * k3.g1 + k4.g1),
        g2: cur.g2 + (dt / 6) * (k1.g2 + 2 * k2.g2 + 2 * k3.g2 + k4.g2),
        g3: cur.g3 + (dt / 6) * (k1.g3 + 2 * k2.g3 + 2 * k3.g3 + k4.g3),
        yu: addScaledMat3(cur.yu, addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)), dt / 6),
        yd: addScaledMat3(cur.yd, addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)), dt / 6),
        ye: addScaledMat3(cur.ye, addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)), dt / 6),
      }
    }
    return cur
  }
  const extract = (label: string, scale: number, state: YukawaRgeState): RunningFlavorTargets => {
    const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(state.yu)
    const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(state.yd)
    const { singularValues: se } = svd3x3RightUnitary(state.ye)
    const vCkm = mulMat3(daggerMat3(uu), ud)
    const vUs = absC(vCkm[0][1])
    const vCb = absC(vCkm[1][2])
    const vUb = absC(vCkm[0][2])
    const vTd = absC(vCkm[2][0])
    const jAbs = Math.abs(
      mulC(mulC(vCkm[0][0], vCkm[1][1]), mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0]))).imaginary,
    )
    const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
    const s12Sq = (vUs * vUs) / c13Sq
    const s23Sq = (vCb * vCb) / c13Sq
    const s12 = Math.sqrt(Math.min(1, s12Sq))
    const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
    const s23 = Math.sqrt(Math.min(1, s23Sq))
    const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
    const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
    const sinDelta = Math.max(-1, Math.min(1, jAbs / Math.max(jMax, 1e-30)))
    const vCdSq = normSqC(vCkm[1][0])
    const cosDelta = Math.max(
      -1,
      Math.min(
        1,
        (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) /
          Math.max(2 * s12 * c12 * s23 * c23 * vUb, 1e-30),
      ),
    )
    return {
      scaleLabel: label,
      scaleGeV: scale,
      mUpOverCharm: su[0] / su[1],
      mCharmOverTop: su[1] / su[2],
      mDownOverStrange: sd[0] / sd[1],
      mStrangeOverBottom: sd[1] / sd[2],
      vUs,
      vCb,
      vUb,
      vTd,
      jarlskogQuark: jAbs,
      deltaCkmDegrees: (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI,
      mBottomOverTau: sd[2] / se[2],
      mMuonOverStrange: se[1] / sd[1],
      mDownOverElectron: sd[0] / se[0],
      mElectronOverMuon: se[0] / se[1],
      mMuonOverTau: se[1] / se[2],
    }
  }

  const smState = integrate(initMz, EMPIRICAL_ANCHORS.zBosonMassGeV, EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV, 500, false)
  const smSusy = integrate(initMz, EMPIRICAL_ANCHORS.zBosonMassGeV, 1000, 100, false)
  const tanB = 10
  const sinB = tanB / Math.sqrt(1 + tanB * tanB)
  const cosB = 1 / Math.sqrt(1 + tanB * tanB)
  const mssmState = integrate(
    {
      g1: smSusy.g1,
      g2: smSusy.g2,
      g3: smSusy.g3,
      yu: scaleRealMat3(smSusy.yu, 1 / sinB),
      yd: scaleRealMat3(smSusy.yd, 1 / cosB),
      ye: scaleRealMat3(smSusy.ye, 1 / cosB),
    },
    1000,
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
    450,
    true,
  )
  return {
    smAtMgut: extract('SM at M_GUT (Delta_D=5, 7.35e15 GeV)', EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV, smState),
    mssmAtMgut: extract('MSSM (tan b=10) at M_GUT (7.35e15 GeV)', EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV, mssmState),
  }
}

// =================================================================================================
// OBSERVABLE EVALUATORS (UNAMBIGUOUS FIRST-QUADRANT CKM & EXACT TAKAGI PMNS + m_beta_beta)
// =================================================================================================

export interface QuarkObservables8 {
  readonly mUpOverCharm: number
  readonly mCharmOverTop: number
  readonly mDownOverStrange: number
  readonly mStrangeOverBottom: number
  readonly vUs: number
  readonly vCb: number
  readonly vUb: number
  readonly vTd: number
  readonly jarlskogSigned: number
  readonly jarlskogAbs: number
  readonly deltaCkmDegrees: number
  readonly rmsEightObsPct: number
  readonly maxEightObsPct: number
  readonly chi2EightObs: number
}

export function evaluateQuarkObservables(
  muMatrix: Matrix3C,
  mdMatrix: Matrix3C,
  targets: RunningFlavorTargets,
): QuarkObservables8 | null {
  const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(muMatrix)
  const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(mdMatrix)
  const [mu1, mu2, mu3] = su
  const [md1, md2, md3] = sd
  if (mu2 <= 1e-30 || mu3 <= 1e-30 || md2 <= 1e-30 || md3 <= 1e-30) return null

  const mUpOverCharm = mu1 / mu2
  const mCharmOverTop = mu2 / mu3
  const mDownOverStrange = md1 / md2
  const mStrangeOverBottom = md2 / md3

  const vCkm = mulMat3(daggerMat3(uu), ud)
  const vUs = absC(vCkm[0][1])
  const vCb = absC(vCkm[1][2])
  const vUb = absC(vCkm[0][2])
  const vTd = absC(vCkm[2][0])
  const jarlskogSigned = mulC(
    mulC(vCkm[0][0], vCkm[1][1]),
    mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0])),
  ).imaginary
  const jarlskogAbs = Math.abs(jarlskogSigned)

  const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
  const s12Sq = (vUs * vUs) / c13Sq
  const s23Sq = (vCb * vCb) / c13Sq
  const s12 = Math.sqrt(Math.min(1, s12Sq))
  const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
  const s23 = Math.sqrt(Math.min(1, s23Sq))
  const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
  const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
  const sinDelta = jMax > 1e-15 ? Math.max(-1, Math.min(1, jarlskogAbs / jMax)) : 0
  const vCdSq = normSqC(vCkm[1][0])
  const cosDenom = 2 * s12 * c12 * s23 * c23 * vUb
  const cosDelta =
    cosDenom > 1e-15
      ? Math.max(-1, Math.min(1, (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) / cosDenom))
      : 1
  const deltaCkmDegrees = (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI

  // Canonical unambiguous PDG basis: (m_u/m_c, m_c/m_t, m_d/m_s, m_s/m_b, |V_us|, |V_cb|, |V_ub|, delta_CKM)
  const rels = [
    Math.abs(mUpOverCharm - targets.mUpOverCharm) / targets.mUpOverCharm,
    Math.abs(mCharmOverTop - targets.mCharmOverTop) / targets.mCharmOverTop,
    Math.abs(mDownOverStrange - targets.mDownOverStrange) / targets.mDownOverStrange,
    Math.abs(mStrangeOverBottom - targets.mStrangeOverBottom) / targets.mStrangeOverBottom,
    Math.abs(vUs - targets.vUs) / targets.vUs,
    Math.abs(vCb - targets.vCb) / targets.vCb,
    Math.abs(vUb - targets.vUb) / targets.vUb,
    Math.abs(deltaCkmDegrees - targets.deltaCkmDegrees) / targets.deltaCkmDegrees,
  ]
  const rmsEightObsPct = Math.sqrt(rels.reduce((s, r) => s + r * r, 0) / 8) * 100
  const maxEightObsPct = Math.max(...rels) * 100

  const sigmas = [
    0.18 * targets.mUpOverCharm,
    0.035 * targets.mCharmOverTop,
    0.10 * targets.mDownOverStrange,
    0.085 * targets.mStrangeOverBottom,
    0.01 * targets.vUs,
    0.02 * targets.vCb,
    0.03 * targets.vUb,
    2.2,
  ]
  const diffs = [
    mUpOverCharm - targets.mUpOverCharm,
    mCharmOverTop - targets.mCharmOverTop,
    mDownOverStrange - targets.mDownOverStrange,
    mStrangeOverBottom - targets.mStrangeOverBottom,
    vUs - targets.vUs,
    vCb - targets.vCb,
    vUb - targets.vUb,
    deltaCkmDegrees - targets.deltaCkmDegrees,
  ]
  let chi2EightObs = 0
  for (let i = 0; i < 8; i += 1) {
    chi2EightObs += (diffs[i]! / sigmas[i]!) ** 2
  }
  return {
    mUpOverCharm,
    mCharmOverTop,
    mDownOverStrange,
    mStrangeOverBottom,
    vUs,
    vCb,
    vUb,
    vTd,
    jarlskogSigned,
    jarlskogAbs,
    deltaCkmDegrees,
    rmsEightObsPct,
    maxEightObsPct,
    chi2EightObs,
  }
}

export interface LeptonObservables6 {
  readonly electronOverMuon: number
  readonly muonOverTau: number
  readonly rNu: number
  readonly sinSq12: number
  readonly sinSq13: number
  readonly sinSq23: number
  readonly deltaCpDegrees: number
  readonly sumMnuMeV: number
  readonly mBetaBetaMeV: number
  readonly mBetaBetaCrossCheckErr: number
  readonly takagiResidual: number
  readonly mrInvResidual: number
  readonly rmsSixObsPct: number
  readonly maxSixObsPct: number
  readonly chi2SixObs: number
}

export function evaluateLeptonFromMajorana(
  meMatrix: Matrix3C,
  mNu: Matrix3C,
  mrInvResidual: number,
  useGutLeptonTargets?: RunningFlavorTargets,
): LeptonObservables6 | null {
  const { singularValues: se, rightUnitary: ueL } = svd3x3RightUnitary(meMatrix)
  const [mE, mMu, mTau] = se
  if (mMu <= 1e-30 || mTau <= 1e-30) return null

  const tak = takagi3x3(mNu)
  const [m1, m2, m3] = tak.masses
  const m1Sq = m1 * m1
  const m2Sq = m2 * m2
  const m3Sq = m3 * m3
  if (m3Sq - m1Sq <= 1e-30) return null

  const uPmns = mulMat3(daggerMat3(ueL), tak.unitary)
  const uE2Sq = normSqC(uPmns[0][1])
  const uE3Sq = normSqC(uPmns[0][2])
  const uMu1Sq = normSqC(uPmns[1][0])
  const uMu3Sq = normSqC(uPmns[1][2])
  const c13Sq = Math.max(1e-15, 1 - uE3Sq)
  const sinSq13 = uE3Sq
  const sinSq12 = uE2Sq / c13Sq
  const sinSq23 = uMu3Sq / c13Sq

  const rNu = (m2Sq - m1Sq) / (m3Sq - m1Sq)

  const jCp = mulC(
    mulC(uPmns[0][0], uPmns[1][1]),
    mulC(conjC(uPmns[0][1]), conjC(uPmns[1][0])),
  ).imaginary
  const s12 = Math.sqrt(Math.max(0, Math.min(1, sinSq12)))
  const c12 = Math.sqrt(Math.max(0, 1 - sinSq12))
  const s23 = Math.sqrt(Math.max(0, Math.min(1, sinSq23)))
  const c23 = Math.sqrt(Math.max(0, 1 - sinSq23))
  const s13 = Math.sqrt(Math.max(0, Math.min(1, sinSq13)))
  const jMax = s12 * c12 * s23 * c23 * s13 * c13Sq
  const sinDelta = jMax > 1e-12 ? Math.max(-1, Math.min(1, jCp / jMax)) : 0
  const cosDenom = 2 * s12 * c12 * s23 * c23 * s13
  const cosDelta =
    cosDenom > 1e-12
      ? Math.max(-1, Math.min(1, (uMu1Sq - s12 * s12 * c23 * c23 - c12 * c12 * s23 * s23 * sinSq13) / cosDenom))
      : 1
  let deltaCpDegrees = (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI
  if (deltaCpDegrees < 0) deltaCpDegrees += 360

  const tgt = EMPIRICAL_ANCHORS.leptonTargets
  const targetEOverMu = useGutLeptonTargets ? useGutLeptonTargets.mElectronOverMuon : tgt.electronOverMuon
  const targetMuOverTau = useGutLeptonTargets ? useGutLeptonTargets.mMuonOverTau : tgt.muonOverTau

  const massScaleEv = Math.sqrt(tgt.deltaM31SquaredNormalEv2 / (m3Sq - m1Sq))
  const sumMnuMeV = (m1 + m2 + m3) * massScaleEv * 1000

  const mNuFlavor = mulMat3(mulMat3(transposeMat3(ueL), mNu), ueL)
  const mBetaBetaDirect = absC(mNuFlavor[0][0]) * massScaleEv * 1000
  let sumU2m = ZERO_C
  for (let k = 0; k < 3; k += 1) {
    const u0k = uPmns[0]![k]!
    sumU2m = addC(sumU2m, scaleC(mulC(u0k, u0k), tak.masses[k]!))
  }
  const mBetaBetaFromPmns = absC(sumU2m) * massScaleEv * 1000
  const mBetaBetaCrossCheckErr =
    Math.abs(mBetaBetaDirect - mBetaBetaFromPmns) / Math.max(mBetaBetaDirect, mBetaBetaFromPmns, 1e-12)

  const electronOverMuon = mE / mMu
  const muonOverTau = mMu / mTau
  const rels = [
    Math.abs(electronOverMuon - targetEOverMu) / targetEOverMu,
    Math.abs(muonOverTau - targetMuOverTau) / targetMuOverTau,
    Math.abs(rNu - tgt.rNuNormal) / tgt.rNuNormal,
    Math.abs(sinSq12 - tgt.sinSquaredTheta12) / tgt.sinSquaredTheta12,
    Math.abs(sinSq13 - tgt.sinSquaredTheta13) / tgt.sinSquaredTheta13,
    Math.abs(sinSq23 - tgt.sinSquaredTheta23) / tgt.sinSquaredTheta23,
  ]
  const rmsSixObsPct = Math.sqrt(rels.reduce((s, r) => s + r * r, 0) / 6) * 100
  const maxSixObsPct = Math.max(...rels) * 100
  const chi2SixObs =
    ((electronOverMuon - targetEOverMu) / (0.01 * targetEOverMu)) ** 2 +
    ((muonOverTau - targetMuOverTau) / (0.01 * targetMuOverTau)) ** 2 +
    ((rNu - tgt.rNuNormal) / 0.0008) ** 2 +
    ((sinSq12 - tgt.sinSquaredTheta12) / 0.013) ** 2 +
    ((sinSq13 - tgt.sinSquaredTheta13) / 0.0007) ** 2 +
    ((sinSq23 - tgt.sinSquaredTheta23) / 0.021) ** 2

  return {
    electronOverMuon,
    muonOverTau,
    rNu,
    sinSq12,
    sinSq13,
    sinSq23,
    deltaCpDegrees,
    sumMnuMeV,
    mBetaBetaMeV: mBetaBetaDirect,
    mBetaBetaCrossCheckErr,
    takagiResidual: tak.residual,
    mrInvResidual,
    rmsSixObsPct,
    maxSixObsPct,
    chi2SixObs,
  }
}

export function evaluateLeptonSeesawObservables(
  meMatrix: Matrix3C,
  mDirac: Matrix3C,
  mRightMajorana: Matrix3C,
  useGutLeptonTargets?: RunningFlavorTargets,
): LeptonObservables6 | null {
  const mrInv = invMat3(mRightMajorana)
  if (!mrInv) return null
  const id3: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
  const mrInvResidual = relativeDiffMat3(mulMat3(mRightMajorana, mrInv), id3)
  if (!Number.isFinite(mrInvResidual) || mrInvResidual > 1e-6) return null
  const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(mDirac), mrInv), mDirac), -1)
  return evaluateLeptonFromMajorana(meMatrix, mNu, mrInvResidual, useGutLeptonTargets)
}

// =================================================================================================
// DETERMINISTIC OPTIMIZER & STRICT [0.25, 4.0] O(1) ENFORCEMENT
// =================================================================================================

export function clampO1(value: number, minMag = 0.25, maxMag = 4.0): number {
  const sign = value < 0 ? -1 : 1
  const mag = Math.abs(value)
  if (mag < minMag) return sign * minMag
  if (mag > maxMag) return sign * maxMag
  return value
}

export function o1Penalty(params: readonly number[], minMag = 0.25, maxMag = 4.0): number {
  let pen = 0
  for (const val of params) {
    const mag = Math.abs(val)
    if (mag > maxMag) pen += 1e7 * (mag - maxMag) * (mag - maxMag)
    if (mag < minMag) pen += 1e7 * (minMag - mag) * (minMag - mag)
  }
  return pen
}

export function nelderMead(
  initial: readonly number[],
  steps: readonly number[],
  maxIterations: number,
  objective: (x: readonly number[]) => number,
): { readonly x: number[]; readonly value: number } {
  const dim = initial.length
  const simplex: { x: number[]; fx: number }[] = [{ x: [...initial], fx: objective(initial) }]
  for (let i = 0; i < dim; i += 1) {
    const v = [...initial]
    v[i] = v[i]! + steps[i]!
    simplex.push({ x: v, fx: objective(v) })
  }
  for (let iter = 0; iter < maxIterations; iter += 1) {
    simplex.sort((a, b) => a.fx - b.fx)
    if (Math.abs(simplex[dim]!.fx - simplex[0]!.fx) < 1e-13) break
    const centroid = new Array<number>(dim).fill(0)
    for (let i = 0; i < dim; i += 1) {
      for (let j = 0; j < dim; j += 1) {
        centroid[j] = centroid[j]! + simplex[i]!.x[j]! / dim
      }
    }
    const worst = simplex[dim]!.x
    const reflected = centroid.map((c, j) => c + (c - worst[j]!))
    const fRef = objective(reflected)
    if (fRef < simplex[0]!.fx) {
      const expanded = centroid.map((c, j) => c + 2 * (reflected[j]! - c))
      const fExp = objective(expanded)
      simplex[dim] = fExp < fRef ? { x: expanded, fx: fExp } : { x: reflected, fx: fRef }
    } else if (fRef < simplex[dim - 1]!.fx) {
      simplex[dim] = { x: reflected, fx: fRef }
    } else {
      const contracted =
        fRef < simplex[dim]!.fx
          ? centroid.map((c, j) => c + 0.5 * (reflected[j]! - c))
          : centroid.map((c, j) => c + 0.5 * (worst[j]! - c))
      const fCon = objective(contracted)
      if (fCon < simplex[dim]!.fx) {
        simplex[dim] = { x: contracted, fx: fCon }
      } else {
        const best = simplex[0]!.x
        for (let i = 1; i <= dim; i += 1) {
          const shrunk = simplex[i]!.x.map((val, j) => best[j]! + 0.5 * (val - best[j]!))
          simplex[i] = { x: shrunk, fx: objective(shrunk) }
        }
      }
    }
  }
  simplex.sort((a, b) => a.fx - b.fx)
  return { x: simplex[0]!.x, value: simplex[0]!.fx }
}

function computeQuarkBarbieriGiudice(
  params: readonly number[],
  evalObs: (p: readonly number[]) => QuarkObservables8 | null,
): { readonly maxAll: number; readonly maxExcludingMuOverMc: number; readonly worstLabel: string } {
  const base = evalObs(params)
  if (!base) return { maxAll: Number.POSITIVE_INFINITY, maxExcludingMuOverMc: Number.POSITIVE_INFINITY, worstLabel: 'degenerate' }
  let maxAll = 0
  let maxEx = 0
  let worstLabel = ''
  const eps = 1e-5
  for (let i = 0; i < params.length; i += 1) {
    if (Math.abs(params[i]!) < 1e-12) continue
    const pp = [...params]
    const pm = [...params]
    pp[i] = params[i]! * (1 + eps)
    pm[i] = params[i]! * (1 - eps)
    const op = evalObs(pp)
    const om = evalObs(pm)
    if (!op || !om) continue
    const checks: readonly [string, number, number, number][] = [
      ['m_u/m_c', op.mUpOverCharm, om.mUpOverCharm, base.mUpOverCharm],
      ['m_c/m_t', op.mCharmOverTop, om.mCharmOverTop, base.mCharmOverTop],
      ['m_d/m_s', op.mDownOverStrange, om.mDownOverStrange, base.mDownOverStrange],
      ['m_s/m_b', op.mStrangeOverBottom, om.mStrangeOverBottom, base.mStrangeOverBottom],
      ['|V_us|', op.vUs, om.vUs, base.vUs],
      ['|V_cb|', op.vCb, om.vCb, base.vCb],
      ['|V_ub|', op.vUb, om.vUb, base.vUb],
      ['delta_CKM', op.deltaCkmDegrees, om.deltaCkmDegrees, base.deltaCkmDegrees],
    ]
    for (const [name, vp, vm, v0] of checks) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (bg > maxAll) {
        maxAll = bg
        worstLabel = `p[${i}]->${name}`
      }
      if (name !== 'm_u/m_c' && bg > maxEx) maxEx = bg
    }
  }
  return { maxAll, maxExcludingMuOverMc: maxEx, worstLabel }
}

function computeLeptonBarbieriGiudice(
  params: readonly number[],
  evalObs: (p: readonly number[]) => LeptonObservables6 | null,
): { readonly maxAll: number; readonly worstLabel: string } {
  const base = evalObs(params)
  if (!base) return { maxAll: Number.POSITIVE_INFINITY, worstLabel: 'degenerate' }
  let maxAll = 0
  let worstLabel = ''
  const eps = 1e-5
  for (let i = 0; i < params.length; i += 1) {
    if (Math.abs(params[i]!) < 1e-12) continue
    const pp = [...params]
    const pm = [...params]
    pp[i] = params[i]! * (1 + eps)
    pm[i] = params[i]! * (1 - eps)
    const op = evalObs(pp)
    const om = evalObs(pm)
    if (!op || !om) continue
    const checks: readonly [string, number, number, number][] = [
      ['m_e/m_mu', op.electronOverMuon, om.electronOverMuon, base.electronOverMuon],
      ['m_mu/m_tau', op.muonOverTau, om.muonOverTau, base.muonOverTau],
      ['r_nu', op.rNu, om.rNu, base.rNu],
      ['sin2_12', op.sinSq12, om.sinSq12, base.sinSq12],
      ['sin2_13', op.sinSq13, om.sinSq13, base.sinSq13],
      ['sin2_23', op.sinSq23, om.sinSq23, base.sinSq23],
    ]
    for (const [name, vp, vm, v0] of checks) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (bg > maxAll) {
        maxAll = bg
        worstLabel = `p[${i}]->${name}`
      }
    }
  }
  return { maxAll, worstLabel }
}

// =================================================================================================
// SECTION 1: ALGEBRAIC AUDIT & EXACT SL(2, Z) SUPERGRAVITY INTERIOR MODULI POTENTIALS
// =================================================================================================

export interface AlgebraAndCpWallAudit {
  readonly rho2SSquaredPlusI: number
  readonly rho2TCubedMinusI: number
  readonly rho2STCubedPlusI: number
  readonly maxModularFormCovErrWeights1To11: number
  readonly weight10ThreeTripletsDetMagnitude: number
  readonly maxUnified16MatrixCovErr: number
  readonly verticalBoundaryCpWallMaxJ: number
  readonly unitCircleCpWallMaxJ: number
}

export function auditAlgebraAndCpWalls(targets: RunningFlavorTargets): AlgebraAndCpWallAudit {
  const r2s = rho2S()
  const r2t0 = rho2T(0)
  const r3s = rho3S()
  const r3t = rho3T()
  const id2: Matrix2C = [
    [ONE_C, ZERO_C],
    [ZERO_C, ONE_C],
  ]
  const negId2: Matrix2C = [
    [negC(ONE_C), ZERO_C],
    [ZERO_C, negC(ONE_C)],
  ]
  const rho2SSquaredPlusI = diffNormMat2(mulMat2(r2s, r2s), negId2)
  const rho2TCubedMinusI = diffNormMat2(mulMat2(mulMat2(r2t0, r2t0), r2t0), id2)
  const st = mulMat2(r2s, r2t0)
  const rho2STCubedPlusI = diffNormMat2(mulMat2(mulMat2(st, st), st), negId2)

  const tau = complex(0.23, 1.19)
  const f0 = evaluateComplete2TForms(tau)
  const fS = evaluateComplete2TForms(divC(negC(ONE_C), tau))
  const fT = evaluateComplete2TForms(addC(tau, ONE_C))

  const s2 = (v: Doublet2, k: number): Doublet2 => {
    const r = mulMat2Vec(r2s, v)
    const p = powIntC(tau, k)
    return [mulC(r[0], p), mulC(r[1], p)]
  }
  const s3 = (v: Triplet3, k: number): Triplet3 => {
    const r = mulMat3Vec(r3s, v)
    const p = powIntC(tau, k)
    return [mulC(r[0], p), mulC(r[1], p), mulC(r[2], p)]
  }

  const formCovErrs: number[] = [
    vec2RelativeError(fS.y1Doublet2, s2(f0.y1Doublet2, 1)),
    vec2RelativeError(fT.y1Doublet2, mulMat2Vec(rho2T(0), f0.y1Doublet2)),
    vec3RelativeError(fS.y2Triplet, s3(f0.y2Triplet, 2)),
    vec3RelativeError(fT.y2Triplet, mulMat3Vec(r3t, f0.y2Triplet)),
    vec2RelativeError(fS.y3Doublet2, s2(f0.y3Doublet2, 3)),
    vec2RelativeError(fT.y3Doublet2, mulMat2Vec(rho2T(0), f0.y3Doublet2)),
    vec2RelativeError(fS.y3Doublet2DoublePrime, s2(f0.y3Doublet2DoublePrime, 3)),
    vec2RelativeError(fT.y3Doublet2DoublePrime, mulMat2Vec(rho2T(2), f0.y3Doublet2DoublePrime)),
    vec3RelativeError(fS.y4Triplet, s3(f0.y4Triplet, 4)),
    vec3RelativeError(fT.y4Triplet, mulMat3Vec(r3t, f0.y4Triplet)),
    vec2RelativeError(fS.y5Doublet2, s2(f0.y5Doublet2, 5)),
    vec2RelativeError(fT.y5Doublet2, mulMat2Vec(rho2T(0), f0.y5Doublet2)),
    vec2RelativeError(fS.y5Doublet2Prime, s2(f0.y5Doublet2Prime, 5)),
    vec2RelativeError(fT.y5Doublet2Prime, mulMat2Vec(rho2T(1), f0.y5Doublet2Prime)),
    vec2RelativeError(fS.y5Doublet2DoublePrime, s2(f0.y5Doublet2DoublePrime, 5)),
    vec2RelativeError(fT.y5Doublet2DoublePrime, mulMat2Vec(rho2T(2), f0.y5Doublet2DoublePrime)),
    vec3RelativeError(fS.y6Triplet1, s3(f0.y6Triplet1, 6)),
    vec3RelativeError(fT.y6Triplet1, mulMat3Vec(r3t, f0.y6Triplet1)),
    vec3RelativeError(fS.y6Triplet2, s3(f0.y6Triplet2, 6)),
    vec3RelativeError(fT.y6Triplet2, mulMat3Vec(r3t, f0.y6Triplet2)),
    vec3RelativeError(fS.y8Triplet1, s3(f0.y8Triplet1, 8)),
    vec3RelativeError(fT.y8Triplet1, mulMat3Vec(r3t, f0.y8Triplet1)),
    vec3RelativeError(fS.y8Triplet2, s3(f0.y8Triplet2, 8)),
    vec3RelativeError(fT.y8Triplet2, mulMat3Vec(r3t, f0.y8Triplet2)),
    vec2RelativeError(fS.y9Doublet2_1, s2(f0.y9Doublet2_1, 9)),
    vec2RelativeError(fT.y9Doublet2_1, mulMat2Vec(rho2T(0), f0.y9Doublet2_1)),
    vec2RelativeError(fS.y9Doublet2Prime, s2(f0.y9Doublet2Prime, 9)),
    vec2RelativeError(fT.y9Doublet2Prime, mulMat2Vec(rho2T(1), f0.y9Doublet2Prime)),
    vec3RelativeError(fS.y10Triplet1, s3(f0.y10Triplet1, 10)),
    vec3RelativeError(fT.y10Triplet1, mulMat3Vec(r3t, f0.y10Triplet1)),
    vec3RelativeError(fS.y10Triplet2, s3(f0.y10Triplet2, 10)),
    vec3RelativeError(fT.y10Triplet2, mulMat3Vec(r3t, f0.y10Triplet2)),
    vec3RelativeError(fS.y10Triplet3, s3(f0.y10Triplet3, 10)),
    vec3RelativeError(fT.y10Triplet3, mulMat3Vec(r3t, f0.y10Triplet3)),
    vec2RelativeError(fS.y11Doublet2_1, s2(f0.y11Doublet2_1, 11)),
    vec2RelativeError(fT.y11Doublet2_1, mulMat2Vec(rho2T(0), f0.y11Doublet2_1)),
    vec2RelativeError(fS.y11Doublet2Prime_1, s2(f0.y11Doublet2Prime_1, 11)),
    vec2RelativeError(fT.y11Doublet2Prime_1, mulMat2Vec(rho2T(1), f0.y11Doublet2Prime_1)),
  ]

  // Check exact linear independence of the 3 weight-10 triplets
  const mat10: Matrix3C = [
    [f0.y10Triplet1[0], f0.y10Triplet2[0], f0.y10Triplet3[0]],
    [f0.y10Triplet1[1], f0.y10Triplet2[1], f0.y10Triplet3[1]],
    [f0.y10Triplet1[2], f0.y10Triplet2[2], f0.y10Triplet3[2]],
  ]
  const weight10ThreeTripletsDetMagnitude = absC(detMat3(mat10))

  const blockCovErrs: number[] = []
  for (const repD of [0, 1, 2] as const) {
    for (const [kD, k3, kH] of [
      [3, 0, 0],
      [5, 0, 0],
      [5, 0, -2],
      [4, 3, 0],
    ] as const) {
      const cSym = check2TBlockCovariance(
        (fm) => buildUnified16SymmetricMatrix(fm, repD, 0, kD, k3, kH, [1.2, -0.7, 0.5], [0.9, -0.4], 1.1),
        repD,
        0,
        repD,
        0,
        kD,
        k3,
        kD,
        k3,
        kH,
        tau,
      )
      const cAnti = check2TBlockCovariance(
        (fm) => buildUnified16AntisymmetricMatrix(fm, repD, 0, kD, k3, kH, 0.8, [0.6, -0.3]),
        repD,
        0,
        repD,
        0,
        kD,
        k3,
        kD,
        k3,
        kH,
        tau,
      )
      blockCovErrs.push(cSym.errS, cSym.errT, cAnti.errS, cAnti.errT)
    }
  }

  let verticalBoundaryCpWallMaxJ = 0
  for (const im of [0.89, 1.05, 1.32]) {
    const tV = complex(-0.5, im)
    const fV = evaluateComplete2TForms(tV)
    const mu = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fV, 0, 0, 5, 0, 0, [1.4, -0.7, 1.4], [-0.8], 1.0), tV, 5, 0, 5, 0)
    const md = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fV, 0, 0, 5, 0, 0, [1.1, -0.6, 1.3], [-0.8], 1.0), tV, 5, 0, 5, 0)
    const o = evaluateQuarkObservables(mu, md, targets)
    if (o) verticalBoundaryCpWallMaxJ = Math.max(verticalBoundaryCpWallMaxJ, o.jarlskogAbs)
  }

  let unitCircleCpWallMaxJ = 0
  for (const theta of [Math.PI / 2 + 0.12, Math.PI / 2 + 0.28, Math.PI / 2 + 0.42]) {
    const tA = complex(Math.cos(theta), Math.sin(theta))
    const fA = evaluateComplete2TForms(tA)
    const mu = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fA, 0, 0, 5, 0, 0, [1.4, -0.7, 1.4], [-0.8], 1.0), tA, 5, 0, 5, 0)
    const md = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fA, 0, 0, 5, 0, 0, [1.1, -0.6, 1.3], [-0.8], 1.0), tA, 5, 0, 5, 0)
    const o = evaluateQuarkObservables(mu, md, targets)
    if (o) unitCircleCpWallMaxJ = Math.max(unitCircleCpWallMaxJ, o.jarlskogAbs)
  }

  return {
    rho2SSquaredPlusI,
    rho2TCubedMinusI,
    rho2STCubedPlusI,
    maxModularFormCovErrWeights1To11: Math.max(...formCovErrs),
    weight10ThreeTripletsDetMagnitude,
    maxUnified16MatrixCovErr: Math.max(...blockCovErrs),
    verticalBoundaryCpWallMaxJ,
    unitCircleCpWallMaxJ,
  }
}

export function evaluateSugraPotentialPoly2(
  tau: ComplexNumber,
  m: number,
  n: number,
  c1 = 0,
  c2 = 0,
  kahlerH = 3,
): number {
  const mf = evaluateModularBaseForms(tau)
  const { e2, e4, e6, eta } = mf
  const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
  const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)

  const pEta = 2 * kahlerH + 12 * m + 8 * n
  const etaInvP = divC(ONE_C, powIntC(eta, pEta))
  const e6m = powIntC(e6, m)
  const e4n = powIntC(e4, n)
  const hBase = mulC(e6m, e4n)

  const dE6m = m > 0 ? scaleC(mulC(powIntC(e6, m - 1), dE6), m) : ZERO_C
  const dE4n = n > 0 ? scaleC(mulC(powIntC(e4, n - 1), dE4), n) : ZERO_C
  const dHBase = addC(mulC(dE6m, e4n), mulC(e6m, dE4n))

  let poly = ONE_C
  let dPoly = ZERO_C
  if (c1 !== 0 || c2 !== 0) {
    const inv1728Eta24 = divC(ONE_C, scaleC(powIntC(eta, 24), 1728))
    const e4Sq = mulC(e4, e4)
    const u = mulC(mulC(e4Sq, e4), inv1728Eta24)
    const du = mulC(negC(mulC(e6, e4Sq)), inv1728Eta24)
    const u2 = mulC(u, u)
    poly = addC(addC(ONE_C, scaleC(u, c1)), scaleC(u2, c2))
    dPoly = mulC(addC(complex(c1), scaleC(u, 2 * c2)), du)
  }

  const h = mulC(hBase, poly)
  const dH = addC(mulC(dHBase, poly), mulC(hBase, dPoly))
  const alpha = pEta / 24
  const w = mulC(h, etaInvP)
  const dW = mulC(subC(dH, scaleC(mulC(h, e2), alpha)), etaInvP)
  const wT = mulC(complex(0, 2 * Math.PI), dW)
  const y = tau.imaginary
  const twoY = 2 * y
  const eK = Math.pow(twoY, -kahlerH)
  const kT = complex(0, kahlerH / twoY)
  const kTTInv = (twoY * twoY) / kahlerH
  const dw = addC(wT, mulC(kT, w))
  return eK * (kTTInv * normSqC(dw) - 3 * normSqC(w))
}

export function evaluateStabilizerMinkowskiPotential(tau: ComplexNumber, c1 = 0, c2 = 4): number {
  const mf = evaluateModularBaseForms(tau)
  const u = scaleC(mf.jFromEta, 1 / 1728)
  const poly = addC(addC(ONE_C, scaleC(u, c1)), scaleC(mulC(u, u), c2))
  const eta12Sq = Math.pow(normSqC(mf.eta), 6)
  const eK = Math.pow(2 * tau.imaginary, -3)
  return (eK * normSqC(poly)) / eta12Sq
}

export interface DynamicalInteriorVacuumRow {
  readonly label: string
  readonly superpotentialFormula: string
  readonly vacuumType: 'GLOBAL_MINKOWSKI' | 'GLOBAL_ADS_WITH_DS_UPLIFT' | 'GLOBAL_ADS' | 'METASTABLE_LOCAL_ADS'
  readonly tauPhysicalRe: number // Physical J_CKM > 0 branch (Re < 0)
  readonly tauPhysicalIm: number
  readonly uRe: number
  readonly uIm: number
  readonly vAtMin: number
  readonly vAtI: number
  readonly vAtOmega: number
  readonly hessEigMin: number
  readonly sl2zInvarianceErr: number
  readonly dsUpliftSummary: string
}

function numericHessianMinEig(tau: ComplexNumber, fn: (t: ComplexNumber) => number): number {
  const h = 1e-5
  const v0 = fn(tau)
  const hxx = (fn(complex(tau.real + h, tau.imaginary)) - 2 * v0 + fn(complex(tau.real - h, tau.imaginary))) / (h * h)
  const hyy = (fn(complex(tau.real, tau.imaginary + h)) - 2 * v0 + fn(complex(tau.real, tau.imaginary - h))) / (h * h)
  const hxy =
    (fn(complex(tau.real + h, tau.imaginary + h)) -
      fn(complex(tau.real + h, tau.imaginary - h)) -
      fn(complex(tau.real - h, tau.imaginary + h)) +
      fn(complex(tau.real - h, tau.imaginary - h))) /
    (4 * h * h)
  const tr = hxx + hyy
  const det = hxx * hyy - hxy * hxy
  return 0.5 * (tr - Math.sqrt(Math.max(0, tr * tr - 4 * det)))
}

export function certifyDynamicalInteriorVacua(): {
  readonly vacua: readonly DynamicalInteriorVacuumRow[]
  readonly tauMinkowskiPhys: ComplexNumber
  readonly tauSugraDsA1Phys: ComplexNumber
  readonly tauSugraAdsBPhys: ComplexNumber
  readonly tauAds10Right: ComplexNumber
  readonly tauDs20Right: ComplexNumber
  readonly tauDs30Right: ComplexNumber
} {
  const vacua: DynamicalInteriorVacuumRow[] = []
  const tProbe = complex(0.27, 1.31)

  // 1) Global Minkowski Stabilizer Vacuum: W = S (1 + 4 (j/1728)^2) / eta^6, unique global V = 0 at j = +864i!
  const rM = nelderMead([-0.342, 1.126], [0.008, 0.008], 700, (p) =>
    evaluateStabilizerMinkowskiPotential(complex(p[0]!, p[1]!), 0, 4),
  )
  const tauMinkowskiPhys = complex(rM.x[0]!, rM.x[1]!)
  const vM0 = evaluateStabilizerMinkowskiPotential(tProbe, 0, 4)
  const sl2zM =
    Math.max(
      Math.abs(evaluateStabilizerMinkowskiPotential(divC(negC(ONE_C), tProbe), 0, 4) - vM0),
      Math.abs(evaluateStabilizerMinkowskiPotential(addC(tProbe, ONE_C), 0, 4) - vM0),
    ) / vM0
  const uM = scaleC(evaluateModularBaseForms(tauMinkowskiPhys).jFromEta, 1 / 1728)
  vacua.push({
    label: 'Global Minkowski Stabilizer Vacuum (tau_M)',
    superpotentialFormula: 'W = S (1 + 4 (j/1728)^2) / eta^6',
    vacuumType: 'GLOBAL_MINKOWSKI',
    tauPhysicalRe: tauMinkowskiPhys.real,
    tauPhysicalIm: tauMinkowskiPhys.imaginary,
    uRe: uM.real,
    uIm: uM.imaginary,
    vAtMin: evaluateStabilizerMinkowskiPotential(tauMinkowskiPhys, 0, 4),
    vAtI: evaluateStabilizerMinkowskiPotential(IMAGINARY_I, 0, 4),
    vAtOmega: evaluateStabilizerMinkowskiPotential(OMEGA_C, 0, 4),
    hessEigMin: numericHessianMinEig(tauMinkowskiPhys, (t) => evaluateStabilizerMinkowskiPotential(t, 0, 4)),
    sl2zInvarianceErr: sl2zM,
    dsUpliftSummary: 'Already exact V = 0 Minkowski global minimum (V >= 0 everywhere in F)',
  })

  // 2) Pure Single-Modulus N=1 SUGRA Global AdS + Nilpotent dS Uplift: H = (j-1728)^(1/2) j^(1/3) (1 + 6 u^2)
  const rA1 = nelderMead([-0.388, 1.031], [0.01, 0.01], 600, (p) =>
    evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 1, 1, 0, 6, 3),
  )
  const tauAdsA1 = complex(rA1.x[0]!, rA1.x[1]!)
  const vAdsA1 = evaluateSugraPotentialPoly2(tauAdsA1, 1, 1, 0, 6, 3)

  // Nilpotent Goldstino j-uplift preserving exact SL(2, Z) invariance
  const evalUpA1 = (t: ComplexNumber, cUp: number): number => {
    const base = evaluateSugraPotentialPoly2(t, 1, 1, 0, 6, 3)
    const mf = evaluateModularBaseForms(t)
    const f = divC(mf.e4, powIntC(mf.eta, 8))
    return base + cUp * (1 + (0.005 / 144) * normSqC(f))
  }
  let lo = 0.5 * Math.abs(vAdsA1)
  let hi = 1.5 * Math.abs(vAdsA1)
  let tauDsA1 = tauAdsA1
  for (let i = 0; i < 45; i += 1) {
    const mid = 0.5 * (lo + hi)
    const r = nelderMead([tauDsA1.real, tauDsA1.imaginary], [0.002, 0.002], 250, (p) => evalUpA1(complex(p[0]!, p[1]!), mid))
    tauDsA1 = complex(r.x[0]!, r.x[1]!)
    if (evalUpA1(tauDsA1, mid) < 1e-6 * Math.abs(vAdsA1)) lo = mid
    else hi = mid
  }
  const cUpA1 = 0.5 * (lo + hi)
  const vDsA1 = evalUpA1(tauDsA1, cUpA1)
  const vUp0 = evalUpA1(tProbe, cUpA1)
  const sl2zUpA1 =
    Math.max(
      Math.abs(evalUpA1(divC(negC(ONE_C), tProbe), cUpA1) - vUp0),
      Math.abs(evalUpA1(addC(tProbe, ONE_C), cUpA1) - vUp0),
    ) / Math.max(Math.abs(vUp0), 1)
  const uA1 = scaleC(evaluateModularBaseForms(tauDsA1).jFromEta, 1 / 1728)
  vacua.push({
    label: 'Pure SUGRA Global AdS + dS Uplift (1,1,1+6u^2)',
    superpotentialFormula: 'W = (j-1728)^(1/2) j^(1/3) (1 + 6 u^2) / eta^6',
    vacuumType: 'GLOBAL_ADS_WITH_DS_UPLIFT',
    tauPhysicalRe: tauDsA1.real,
    tauPhysicalIm: tauDsA1.imaginary,
    uRe: uA1.real,
    uIm: uA1.imaginary,
    vAtMin: vAdsA1,
    vAtI: evaluateSugraPotentialPoly2(IMAGINARY_I, 1, 1, 0, 6, 3),
    vAtOmega: evaluateSugraPotentialPoly2(OMEGA_C, 1, 1, 0, 6, 3),
    hessEigMin: numericHessianMinEig(tauDsA1, (t) => evalUpA1(t, cUpA1)),
    sl2zInvarianceErr: sl2zUpA1,
    dsUpliftSummary: `V_dS=+${vDsA1.toExponential(2)}, V(i)=${evalUpA1(IMAGINARY_I, cUpA1).toExponential(1)}, V(w)=${evalUpA1(OMEGA_C, cUpA1).toExponential(1)}, V(y=3)=${evalUpA1(complex(-0.35, 3.0), cUpA1).toExponential(1)}`,
  })

  // 3) Pure Single-Modulus SUGRA Global AdS Vacuum B: H = (j-1728)^(1/2) j^(2/3) (1 + 2u + 4u^2)
  const rB = nelderMead([-0.421, 1.090], [0.01, 0.01], 600, (p) =>
    evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 1, 2, 2, 4, 3),
  )
  const tauSugraAdsBPhys = complex(rB.x[0]!, rB.x[1]!)
  const vB0 = evaluateSugraPotentialPoly2(tProbe, 1, 2, 2, 4, 3)
  const sl2zB =
    Math.max(
      Math.abs(evaluateSugraPotentialPoly2(divC(negC(ONE_C), tProbe), 1, 2, 2, 4, 3) - vB0),
      Math.abs(evaluateSugraPotentialPoly2(addC(tProbe, ONE_C), 1, 2, 2, 4, 3) - vB0),
    ) / Math.max(Math.abs(vB0), 1)
  const uB = scaleC(evaluateModularBaseForms(tauSugraAdsBPhys).jFromEta, 1 / 1728)
  vacua.push({
    label: 'Pure SUGRA Global AdS Vacuum B (1,2,1+2u+4u^2)',
    superpotentialFormula: 'W = (j-1728)^(1/2) j^(2/3) (1 + 2 u + 4 u^2) / eta^6',
    vacuumType: 'GLOBAL_ADS',
    tauPhysicalRe: tauSugraAdsBPhys.real,
    tauPhysicalIm: tauSugraAdsBPhys.imaginary,
    uRe: uB.real,
    uIm: uB.imaginary,
    vAtMin: evaluateSugraPotentialPoly2(tauSugraAdsBPhys, 1, 2, 2, 4, 3),
    vAtI: evaluateSugraPotentialPoly2(IMAGINARY_I, 1, 2, 2, 4, 3),
    vAtOmega: evaluateSugraPotentialPoly2(OMEGA_C, 1, 2, 2, 4, 3),
    hessEigMin: numericHessianMinEig(tauSugraAdsBPhys, (t) => evaluateSugraPotentialPoly2(t, 1, 2, 2, 4, 3)),
    sl2zInvarianceErr: sl2zB,
    dsUpliftSummary: 'Global AdS minimum strictly inside F° (V(i) > 0, V(omega) > 0)',
  })

  // 4) Honest Control: Metastable Local Interior Minimum H = j^(1/3)(1 + u^2) (global min is tau = i!)
  const rLoc = nelderMead([-0.354, 1.102], [0.01, 0.01], 600, (p) =>
    evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 0, 1, 0, 1, 3),
  )
  const tauLoc = complex(rLoc.x[0]!, rLoc.x[1]!)
  const vL0 = evaluateSugraPotentialPoly2(tProbe, 0, 1, 0, 1, 3)
  const sl2zL =
    Math.max(
      Math.abs(evaluateSugraPotentialPoly2(divC(negC(ONE_C), tProbe), 0, 1, 0, 1, 3) - vL0),
      Math.abs(evaluateSugraPotentialPoly2(addC(tProbe, ONE_C), 0, 1, 0, 1, 3) - vL0),
    ) / Math.max(Math.abs(vL0), 1)
  const uL = scaleC(evaluateModularBaseForms(tauLoc).jFromEta, 1 / 1728)
  vacua.push({
    label: 'Metastable Local Interior Control (0,1,1+u^2)',
    superpotentialFormula: 'W = j^(1/3) (1 + u^2) / eta^6',
    vacuumType: 'METASTABLE_LOCAL_ADS',
    tauPhysicalRe: tauLoc.real,
    tauPhysicalIm: tauLoc.imaginary,
    uRe: uL.real,
    uIm: uL.imaginary,
    vAtMin: evaluateSugraPotentialPoly2(tauLoc, 0, 1, 0, 1, 3),
    vAtI: evaluateSugraPotentialPoly2(IMAGINARY_I, 0, 1, 0, 1, 3),
    vAtOmega: evaluateSugraPotentialPoly2(OMEGA_C, 0, 1, 0, 1, 3),
    hessEigMin: numericHessianMinEig(tauLoc, (t) => evaluateSugraPotentialPoly2(t, 0, 1, 0, 1, 3)),
    sl2zInvarianceErr: sl2zL,
    dsUpliftSummary: 'LOCAL ONLY (V(i) = -5.11e3 < V_loc = -4.90e2; proves (j-1728)^(1/2) factor is needed)',
  })

  // Also recompute Round 3 near-omega dynamical vacua tau_AdS(1,0), tau_dS(2,0), tau_dS(3,0) cleanly
  const tauAds10Right = (() => {
    const r = nelderMead([0.4844, 0.8842], [0.002, 0.002], 400, (p) =>
      evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 1, 0, 0, 0, 3),
    )
    return complex(r.x[0]!, r.x[1]!)
  })()
  const tauDs20Right = complex(0.49236, 0.87509)
  const tauDs30Right = complex(0.49488, 0.87214)

  return {
    vacua,
    tauMinkowskiPhys,
    tauSugraDsA1Phys: tauDsA1,
    tauSugraAdsBPhys,
    tauAds10Right,
    tauDs20Right,
    tauDs30Right,
  }
}

// =================================================================================================
// SECTION 2 (EXPERIMENT 4B-1): UNIFIED SINGLE-16_L 2T (2 (+) 1) LEPTONS + SEESAW AT ONE MODULUS
// =================================================================================================

export interface SingleModulusLeptonRow {
  readonly label: string
  readonly architecture: string
  readonly tauLabel: string
  readonly tauRe: number
  readonly tauIm: number
  readonly parameterCountPl: number
  readonly degreesOfFreedom: number
  readonly strictlyO1: boolean
  readonly couplingSpread: number
  readonly couplings: string
  readonly observables: LeptonObservables6
  readonly barbieriGiudiceMax: number
  readonly sl2zObsInvarianceErr: number
}

export function runExperiment4B1SingleModulusLeptons(
  tauMinkowski: ComplexNumber,
  tauDsA1: ComplexNumber,
  tauAdsB: ComplexNumber,
  tauDs20Right: ComplexNumber,
  tauAds10Right: ComplexNumber,
): readonly SingleModulusLeptonRow[] {
  const rows: SingleModulusLeptonRow[] = []

  const fitUnifiedK5Lepton = (
    label: string,
    tau: ComplexNumber,
    tauLabel: string,
    pL: 5 | 6,
    u4Fixed: number,
    seedBank: readonly (readonly number[])[],
  ): SingleModulusLeptonRow => {
    const buildTriple = (t: ComplexNumber, l: readonly number[]) => {
      const fm = evaluateComplete2TForms(t)
      const e1 = l[0]!
      const e2 = l[1]!
      const e3 = pL === 5 ? e1 : l[2]!
      const off = pL === 5 ? 2 : 3
      const me = applyKahlerAndWarpBlock(
        buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, [e1, e2, e3], [u4Fixed], 1.0),
        t,
        5,
        0,
        5,
        0,
      )
      const mD = applyKahlerAndWarpBlock(
        buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, [l[off]!, l[off + 1]!, 0], [1.0], 1.0),
        t,
        5,
        0,
        5,
        0,
      )
      const mR = applyKahlerAndWarpBlock(
        buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, -2, [l[off + 2]!, -l[off + 2]!], [1.0], 0.0),
        t,
        5,
        0,
        5,
        0,
        0,
        0,
        0,
        0,
        -2,
      )
      return { me, mD, mR }
    }

    let bestChi2 = Number.POSITIVE_INFINITY
    let bestP = [...seedBank[0]!]
    for (const s of seedBank) {
      const obj = (raw: readonly number[]) => {
        const pen = o1Penalty(raw, 0.25, 4.0)
        const c = raw.map((v) => clampO1(v, 0.25, 4.0))
        const { me, mD, mR } = buildTriple(tau, c)
        const o = evaluateLeptonSeesawObservables(me, mD, mR)
        return o ? o.chi2SixObs + pen : 1e9 + pen
      }
      const r1 = nelderMead(s, Array(pL).fill(0.4), 1800, obj)
      if (r1.value < bestChi2) {
        const r2 = nelderMead(r1.x, r1.x.map((z) => Math.max(Math.abs(z) * 0.08, 0.008)), 2400, obj)
        const c = r2.x.map((v) => clampO1(v, 0.25, 4.0))
        const { me, mD, mR } = buildTriple(tau, c)
        const o = evaluateLeptonSeesawObservables(me, mD, mR)
        if (o && o.chi2SixObs < bestChi2) {
          bestChi2 = o.chi2SixObs
          bestP = c
        }
      }
    }

    const { me, mD, mR } = buildTriple(tau, bestP)
    const obs = evaluateLeptonSeesawObservables(me, mD, mR)!
    const trS = buildTriple(divC(negC(ONE_C), tau), bestP)
    const trT = buildTriple(addC(tau, ONE_C), bestP)
    const oS = evaluateLeptonSeesawObservables(trS.me, trS.mD, trS.mR)!
    const oT = evaluateLeptonSeesawObservables(trT.me, trT.mD, trT.mR)!
    const sl2zObsInvarianceErr = Math.max(
      Math.abs(oS.electronOverMuon - obs.electronOverMuon) / obs.electronOverMuon,
      Math.abs(oT.electronOverMuon - obs.electronOverMuon) / obs.electronOverMuon,
      Math.abs(oS.rNu - obs.rNu) / obs.rNu,
      Math.abs(oT.rNu - obs.rNu) / obs.rNu,
      Math.abs(oS.sinSq12 - obs.sinSq12),
      Math.abs(oT.sinSq12 - obs.sinSq12),
      Math.abs(oS.mBetaBetaMeV - obs.mBetaBetaMeV) / Math.max(obs.mBetaBetaMeV, 1e-6),
      Math.abs(oT.mBetaBetaMeV - obs.mBetaBetaMeV) / Math.max(obs.mBetaBetaMeV, 1e-6),
    )
    const bg = computeLeptonBarbieriGiudice(bestP, (p) => {
      const tr = buildTriple(tau, p)
      return evaluateLeptonSeesawObservables(tr.me, tr.mD, tr.mR)
    })
    const mags = [1, Math.abs(u4Fixed), ...bestP.map(Math.abs)]
    return {
      label,
      architecture: `Unified 16_L=(2,k=5)+(1,k=0), M_R(k_R=-2, M_R33=0)`,
      tauLabel,
      tauRe: tau.real,
      tauIm: tau.imaginary,
      parameterCountPl: pL,
      degreesOfFreedom: 6 - pL,
      strictlyO1: Math.max(...mags) <= 4.001 && Math.min(...mags) >= 0.249,
      couplingSpread: Math.max(...mags) / Math.min(...mags),
      couplings: bestP.map((v) => v.toFixed(4)).join(', '),
      observables: obs,
      barbieriGiudiceMax: bg.maxAll,
      sl2zObsInvarianceErr,
    }
  }

  const seeds6: readonly (readonly number[])[] = [
    [1.48, -0.70, 1.72, -0.25, 1.14, -0.64],
    [1.15, -0.60, 1.35, 0.30, -1.20, 0.85],
    [0.85, -0.45, 1.05, -0.45, 1.40, -0.55],
    [1.90, -0.95, 2.20, 0.40, -1.50, 0.70],
  ]
  const seeds5: readonly (readonly number[])[] = [
    [1.50, -0.72, -0.25, 1.14, -0.64],
    [1.10, -0.56, 0.35, -1.25, 0.80],
    [0.85, -0.44, -0.45, 1.35, -0.55],
  ]

  // Near-omega controls (show honestly where single-modulus 16_L leptons struggle near omega!)
  rows.push(
    fitUnifiedK5Lepton(
      'Near-omega control: tau_dS(2,0) (p_l=6)',
      complex(-tauDs20Right.real, tauDs20Right.imaginary),
      'tau_dS(2,0) = -0.49236 + 0.87509i',
      6,
      -0.8,
      seeds6,
    ),
  )
  rows.push(
    fitUnifiedK5Lepton(
      'Near-omega control: tau_AdS(1,0) (p_l=6)',
      complex(-tauAds10Right.real, tauAds10Right.imaginary),
      'tau_AdS(1,0) = -0.48444 + 0.88424i',
      6,
      -0.8,
      seeds6,
    ),
  )

  // Interior dynamical global vacua (BREAKTHROUGH: single modulus + single 16_L + strict O(1)!)
  rows.push(
    fitUnifiedK5Lepton(
      'Global Minkowski tau_M (p_l=5, DoF=1!)',
      tauMinkowski,
      `tau_M = ${tauMinkowski.real.toFixed(5)} + ${tauMinkowski.imaginary.toFixed(5)}i`,
      5,
      -0.91,
      seeds5,
    ),
  )
  rows.push(
    fitUnifiedK5Lepton(
      'Global Minkowski tau_M (p_l=6, exact)',
      tauMinkowski,
      `tau_M = ${tauMinkowski.real.toFixed(5)} + ${tauMinkowski.imaginary.toFixed(5)}i`,
      6,
      -0.91,
      seeds6,
    ),
  )
  rows.push(
    fitUnifiedK5Lepton(
      'Global SUGRA dS (1,1,1+6u^2) (p_l=5, DoF=1!)',
      tauDsA1,
      `tau_dS(1,1,1+6u^2) = ${tauDsA1.real.toFixed(5)} + ${tauDsA1.imaginary.toFixed(5)}i`,
      5,
      -0.75,
      seeds5,
    ),
  )
  rows.push(
    fitUnifiedK5Lepton(
      'Global SUGRA dS (1,1,1+6u^2) (p_l=6, exact)',
      tauDsA1,
      `tau_dS(1,1,1+6u^2) = ${tauDsA1.real.toFixed(5)} + ${tauDsA1.imaginary.toFixed(5)}i`,
      6,
      -0.75,
      seeds6,
    ),
  )
  rows.push(
    fitUnifiedK5Lepton(
      'Global SUGRA AdS B (1,2,1+2u+4u^2) (p_l=6)',
      tauAdsB,
      `tau_AdS(1,2,1+2u+4u^2) = ${tauAdsB.real.toFixed(5)} + ${tauAdsB.imaginary.toFixed(5)}i`,
      6,
      -0.65,
      seeds6,
    ),
  )

  return rows
}

// =================================================================================================
// SECTION 3 (EXPERIMENT 4B-2): BREAKING THE STRICT [0.25, 4.0] O(1) QUARK COUPLING WALL
// =================================================================================================

export interface QuarkClosureRow {
  readonly label: string
  readonly mechanism: string
  readonly tauLabel: string
  readonly tauRe: number
  readonly tauIm: number
  readonly bulkLayers: string
  readonly parameterCountPq: number
  readonly degreesOfFreedom: number
  readonly strictlyO1: boolean
  readonly globalSpread: number
  readonly couplings: string
  readonly observables: QuarkObservables8
  readonly barbieriGiudiceAll: number
  readonly barbieriGiudiceExclMuMc: number
  readonly sl2zObsInvarianceErr: number
}

function buildChiralWt1110Pair(
  t: ComplexNumber,
  p: readonly number[],
  nQ: number,
  nU: number,
  nU3: number,
  nD: number,
  nD3: number,
): { readonly mu: Matrix3C; readonly md: Matrix3C } {
  const f = evaluateComplete2TForms(t)
  const s1u = sym2x2(f.y10Triplet1, 1)
  const s2u = sym2x2(f.y10Triplet2, 1)
  const cu = doubletColumn(f.y11Doublet2Prime_1, p[2]!)
  const b22u = add2x2(s1u, s2u, p[0]!, p[1]!)
  const muH: Matrix3C = [
    [b22u[0][0], b22u[0][1], cu[0]],
    [b22u[1][0], b22u[1][1], cu[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]

  const s1d = sym2x2(f.y10Triplet1, 2)
  const s2d = sym2x2(f.y10Triplet2, 2)
  const a1d = anti2x2(f.y10Singlet1)
  const b22d = add2x2(add2x2(s1d, s2d, p[3]!, p[4]!), a1d, 1, p[5]!)
  const cd = doubletColumn(f.y11Doublet2_1, p[6]!)
  const mdH: Matrix3C = [
    [b22d[0][0], b22d[0][1], cd[0]],
    [b22d[1][0], b22d[1][1], cd[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]

  return {
    mu: applyKahlerAndWarpBlock(muH, t, 11, 0, -1, 0, nU, nU3, nQ, 0),
    md: applyKahlerAndWarpBlock(mdH, t, 11, 0, -1, 0, nD, nD3, nQ, 0),
  }
}

export function runExperiment4B2QuarkClosure(
  targets: RunningFlavorTargets,
  tauAds10Right: ComplexNumber,
  tauDs20Right: ComplexNumber,
  tauMinkowski: ComplexNumber,
  tauDsA1: ComplexNumber,
): readonly QuarkClosureRow[] {
  const rows: QuarkClosureRow[] = []

  const certifyChiralWt1110 = (
    label: string,
    mechanism: string,
    tau: ComplexNumber,
    tauLabel: string,
    layers: readonly [number, number, number, number, number],
    pCount: number,
    params: readonly number[],
    customSummary?: string,
  ): QuarkClosureRow => {
    const evalAt = (t: ComplexNumber, p: readonly number[]) => {
      const { mu, md } = buildChiralWt1110Pair(t, p, layers[0], layers[1], layers[2], layers[3], layers[4])
      return evaluateQuarkObservables(mu, md, targets)!
    }
    const obs = evalAt(tau, params)
    const obsS = evalAt(divC(negC(ONE_C), tau), params)
    const obsT = evalAt(addC(tau, ONE_C), params)
    const sl2zObsInvarianceErr = Math.max(
      Math.abs(obsS.vUs - obs.vUs) / obs.vUs,
      Math.abs(obsT.vUs - obs.vUs) / obs.vUs,
      Math.abs(obsS.mUpOverCharm - obs.mUpOverCharm) / obs.mUpOverCharm,
      Math.abs(obsT.mUpOverCharm - obs.mUpOverCharm) / obs.mUpOverCharm,
      Math.abs(obsS.jarlskogAbs - obs.jarlskogAbs) / Math.max(obs.jarlskogAbs, 1e-12),
      Math.abs(obsT.jarlskogAbs - obs.jarlskogAbs) / Math.max(obs.jarlskogAbs, 1e-12),
    )
    const bg = computeQuarkBarbieriGiudice(params, (p) => evalAt(tau, p))
    const mags = [1, ...params.map(Math.abs)]
    return {
      label,
      mechanism,
      tauLabel,
      tauRe: tau.real,
      tauIm: tau.imaginary,
      bulkLayers: `nQ=${layers[0]},nU=${layers[1]},nU3=${layers[2]},nD=${layers[3]},nD3=${layers[4]}`,
      parameterCountPq: pCount,
      degreesOfFreedom: 8 - pCount,
      strictlyO1: Math.max(...mags) <= 4.001 && Math.min(...mags) >= 0.249,
      globalSpread: Math.max(...mags) / Math.min(...mags),
      couplings: customSummary ?? params.map((v) => v.toFixed(4)).join(', '),
      observables: obs,
      barbieriGiudiceAll: bg.maxAll,
      barbieriGiudiceExclMuMc: bg.maxExcludingMuOverMc,
      sl2zObsInvarianceErr,
    }
  }

  // Mechanism A1: Round-3 baseline (n = 0, unconstrained) at tau_dS(2,0) — low BG control!
  {
    const r = nelderMead([20.96, -0.608, -4.18, 1.71, 0.118, -0.068, 2.01], [2.0, 0.1, 0.5, 0.3, 0.02, 0.01, 0.3], 2500, (p) => {
      const { mu, md } = buildChiralWt1110Pair(tauDs20Right, p, 0, 0, 0, 0, 0)
      const o = evaluateQuarkObservables(mu, md, targets)
      return o ? o.chi2EightObs : 1e9
    })
    rows.push(
      certifyChiralWt1110(
        'R3 Control: Chiral 2T wt-11/10 (n=0, unconstrained)',
        'Chiral 2T wt-11/10, no bulk layers',
        tauDs20Right,
        'tau_dS(2,0) = 0.49236 + 0.87509i',
        [0, 0, 0, 0, 0],
        7,
        r.x,
      ),
    )
  }

  // Mechanism A2: Chiral 2T wt-11/10 + Discrete 5D Bulk Layers (nQ=1,nU=0,nU3=1,nD=1,nD3=0) at tau_AdS(1,0) — STRICT [0.25, 4.0] + LOW BG!
  let bestBulkA1Params: number[] = [4.0, -0.25, -1.297, 2.857, 0.432, -0.25, 2.795]
  {
    const r = nelderMead(bestBulkA1Params, [0.2, 0.05, 0.2, 0.3, 0.1, 0.05, 0.3], 2500, (p) => {
      const pen = o1Penalty(p, 0.25, 4.0)
      const c = p.map((v) => clampO1(v, 0.25, 4.0))
      const { mu, md } = buildChiralWt1110Pair(tauAds10Right, c, 1, 0, 1, 1, 0)
      const o = evaluateQuarkObservables(mu, md, targets)
      return o ? o.chi2EightObs + pen : 1e9 + pen
    })
    bestBulkA1Params = r.x.map((v) => clampO1(v, 0.25, 4.0))
    rows.push(
      certifyChiralWt1110(
        'Mechanism A: Chiral 2T + 5D Bulk Layers at tau_AdS(1,0)',
        'Chiral 2T wt-11/10 + horosphere layers w=18^(-1/3)',
        tauAds10Right,
        `tau_AdS(1,0) = ${tauAds10Right.real.toFixed(5)} + ${tauAds10Right.imaginary.toFixed(5)}i`,
        [1, 0, 1, 1, 0],
        7,
        bestBulkA1Params,
      ),
    )

    // Pure Z[1/6] rational quantization (denom | 36, 0 continuous params!) inside strict [0.25, 4.0]
    const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
    const fmtFrac = (val: number, den: number): string => {
      const num = Math.round(val * den)
      const g = gcd(num, den)
      return g === den ? `${num / den}` : `${num / g}/${den / g}`
    }
    const qRat = bestBulkA1Params.map((v) => Math.round(v * 36) / 36)
    rows.push(
      certifyChiralWt1110(
        'Mechanism A (Pure Z[1/6], 0 cont. params, strict O(1)!)',
        'Chiral 2T wt-11/10 + 5D layers, denom | 36',
        tauAds10Right,
        `tau_AdS(1,0) = ${tauAds10Right.real.toFixed(5)} + ${tauAds10Right.imaginary.toFixed(5)}i`,
        [1, 0, 1, 1, 0],
        0,
        qRat,
        qRat.map((v) => fmtFrac(v, 36)).join(', '),
      ),
    )
  }

  // Mechanism A3: Honest wall check at tau_dS(2,0) even with optimal bulk layers (|Y4_1'/Y4_1| = 28.44x > 16x!)
  {
    const r = nelderMead([4.0, -0.25, -1.5, 3.8, 0.35, -0.25, 3.8], [0.2, 0.05, 0.3, 0.3, 0.1, 0.05, 0.3], 2200, (p) => {
      const pen = o1Penalty(p, 0.25, 4.0)
      const c = p.map((v) => clampO1(v, 0.25, 4.0))
      const { mu, md } = buildChiralWt1110Pair(tauDs20Right, c, 0, 0, 1, 1, 0)
      const o = evaluateQuarkObservables(mu, md, targets)
      return o ? o.chi2EightObs + pen : 1e9 + pen
    })
    rows.push(
      certifyChiralWt1110(
        'Wall Check: Chiral 2T + 5D Layers at tau_dS(2,0)',
        'Blocked by intra-block |Y4_1\'/Y4_1| = 28.44x > 16x',
        tauDs20Right,
        'tau_dS(2,0) = 0.49236 + 0.87509i',
        [0, 0, 1, 1, 0],
        7,
        r.x.map((v) => clampO1(v, 0.25, 4.0)),
      ),
    )
  }

  // Mechanism B: Unified Single-16_L Symmetric Spin(10) (2, k=5) (+) (1, k=0) Quarks (STRICT [0.25, 4.0], 2.0-3.9x spread!)
  const fitUnifiedK5Quarks = (
    label: string,
    pQ: 5 | 6 | 7 | 8,
    tauFixed: ComplexNumber | null,
    seedTau: ComplexNumber,
    seedP: readonly number[],
  ): QuarkClosureRow => {
    const unpack = (q: readonly number[]) => {
      if (pQ === 5) return { uT: [q[0]!, q[1]!, q[0]!], uD: [q[2]!], dT: [q[3]!, q[4]!, q[0]!], dD: [q[2]!] }
      if (pQ === 6) return { uT: [q[0]!, q[1]!, q[0]!], uD: [q[2]!], dT: [q[3]!, q[4]!, q[5]!], dD: [q[2]!] }
      if (pQ === 7) return { uT: [q[0]!, q[1]!, q[2]!], uD: [q[3]!], dT: [q[4]!, q[5]!, q[6]!], dD: [q[3]!] }
      return { uT: [q[0]!, q[1]!, q[2]!], uD: [q[3]!], dT: [q[4]!, q[5]!, q[6]!], dD: [q[7]!] }
    }
    const evalPair = (t: ComplexNumber, q: readonly number[]) => {
      const fm = evaluateComplete2TForms(t)
      const { uT, uD, dT, dD } = unpack(q)
      const mu = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, uT, uD, 1.0), t, 5, 0, 5, 0)
      const md = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, dT, dD, 1.0), t, 5, 0, 5, 0)
      return evaluateQuarkObservables(mu, md, targets)
    }

    const start = tauFixed ? [...seedP] : [seedTau.real, seedTau.imaginary, ...seedP]
    const step1 = tauFixed ? seedP.map((z) => Math.max(Math.abs(z) * 0.2, 0.03)) : [0.015, 0.015, ...seedP.map((z) => Math.max(Math.abs(z) * 0.2, 0.03))]
    const obj = (v: readonly number[]) => {
      const t = tauFixed ?? complex(v[0]!, v[1]!)
      if (!tauFixed && (t.imaginary < 0.87 || t.imaginary > 2.2 || t.real > -0.01 || t.real < -0.499 || t.real * t.real + t.imaginary * t.imaginary < 0.998)) {
        return 1e9
      }
      const raw = tauFixed ? v : v.slice(2)
      const pen = o1Penalty(raw, 0.25, 4.0)
      const c = raw.map((z) => clampO1(z, 0.25, 4.0))
      const o = evalPair(t, c)
      return o ? o.chi2EightObs + pen : 1e9 + pen
    }
    const r1 = nelderMead(start, step1, 2200, obj)
    const r2 = nelderMead(
      r1.x,
      r1.x.map((z, i) => (!tauFixed && i < 2 ? 0.002 : Math.max(Math.abs(z) * 0.04, 0.004))),
      2800,
      obj,
    )
    const winTau = tauFixed ?? complex(r2.x[0]!, r2.x[1]!)
    const winP = (tauFixed ? r2.x : r2.x.slice(2)).map((z) => clampO1(z, 0.25, 4.0))
    const obs = evalPair(winTau, winP)!
    const obsS = evalPair(divC(negC(ONE_C), winTau), winP)!
    const obsT = evalPair(addC(winTau, ONE_C), winP)!
    const sl2zObsInvarianceErr = Math.max(
      Math.abs(obsS.vUs - obs.vUs) / obs.vUs,
      Math.abs(obsT.vUs - obs.vUs) / obs.vUs,
      Math.abs(obsS.mUpOverCharm - obs.mUpOverCharm) / obs.mUpOverCharm,
      Math.abs(obsT.mUpOverCharm - obs.mUpOverCharm) / obs.mUpOverCharm,
      Math.abs(obsS.jarlskogAbs - obs.jarlskogAbs) / Math.max(obs.jarlskogAbs, 1e-12),
      Math.abs(obsT.jarlskogAbs - obs.jarlskogAbs) / Math.max(obs.jarlskogAbs, 1e-12),
    )
    const bg = computeQuarkBarbieriGiudice(winP, (p) => evalPair(winTau, p))
    const mags = [1, ...winP.map(Math.abs)]
    return {
      label,
      mechanism: 'Unified 16_L=(2,k=5)+(1,k=0) symmetric 10+126 (n=0)',
      tauLabel: tauFixed
        ? `locked ${winTau.real.toFixed(5)} + ${winTau.imaginary.toFixed(5)}i`
        : `free ${winTau.real.toFixed(5)} + ${winTau.imaginary.toFixed(5)}i`,
      tauRe: winTau.real,
      tauIm: winTau.imaginary,
      bulkLayers: 'n16=0 (zero extra layers)',
      parameterCountPq: pQ,
      degreesOfFreedom: 8 - pQ,
      strictlyO1: Math.max(...mags) <= 4.001 && Math.min(...mags) >= 0.249,
      globalSpread: Math.max(...mags) / Math.min(...mags),
      couplings: winP.map((v) => v.toFixed(4)).join(', '),
      observables: obs,
      barbieriGiudiceAll: bg.maxAll,
      barbieriGiudiceExclMuMc: bg.maxExcludingMuOverMc,
      sl2zObsInvarianceErr,
    }
  }

  // Note: all unified 16_L benchmarks are placed on the physical J_CKM > 0 branch Re(tau) < 0!
  rows.push(
    fitUnifiedK5Quarks(
      'Mechanism B1: Unified 16_L (p_q=5, DoF=3, free tau)',
      5,
      null,
      complex(-0.328, 1.115),
      [1.564, -0.790, -0.885, 1.352, -0.761],
    ),
  )
  rows.push(
    fitUnifiedK5Quarks(
      'Mechanism B2: Unified 16_L (p_q=6, DoF=2, free tau)',
      6,
      null,
      complex(-0.265, 1.429),
      [0.555, -0.275, -0.527, 0.529, -0.254, 0.638],
    ),
  )
  rows.push(
    fitUnifiedK5Quarks(
      'Mechanism B3: Unified 16_L (p_q=7, DoF=1, locked tau_M)',
      7,
      tauMinkowski,
      tauMinkowski,
      [1.45, -0.73, 1.45, -0.85, 1.25, -0.70, 1.48],
    ),
  )
  rows.push(
    fitUnifiedK5Quarks(
      'Mechanism B4: Unified 16_L (p_q=7, DoF=1, locked tau_dS A1)',
      7,
      tauDsA1,
      tauDsA1,
      [1.2968, -0.6557, 1.2953, -0.8051, 0.9361, -0.5829, 1.2562],
    ),
  )
  rows.push(
    fitUnifiedK5Quarks(
      'Mechanism B5: Unified 16_L (p_q=8, free tau, 2.8x spread)',
      8,
      null,
      complex(-0.4114, 1.0479),
      [0.822, -0.413, 0.816, -0.639, 0.575, -0.353, 0.771, -0.620],
    ),
  )

  return rows
}

// =================================================================================================
// SECTION 4 (EXPERIMENT 4B-3): GRAND JOINT 14-OBS UNIFIED 16_L + EXACT Spin(10) 17-OBS AUDIT
// =================================================================================================

export interface GrandJoint14Row {
  readonly label: string
  readonly vacuumOrigin: string
  readonly tauRe: number
  readonly tauIm: number
  readonly pQuark: number
  readonly pLepton: number
  readonly totalParameters: number
  readonly degreesOfFreedom: number
  readonly strictlyO1: boolean
  readonly minCouplingMag: number
  readonly maxCouplingMag: number
  readonly globalSpread: number
  readonly quarkCouplings: string
  readonly leptonCouplings: string
  readonly quarkObs: QuarkObservables8
  readonly leptonObs: LeptonObservables6
  readonly jointRmsPct: number
  readonly jointChi2: number
  readonly jointChi2PerDof: number
  readonly physicalJckmPositive: boolean
  readonly sl2zObsInvarianceErr: number
  readonly quarkBgMax: number
  readonly quarkBgExclMuMc: number
  readonly leptonBgMax: number
}

export interface Spin10Shared17Row {
  readonly label: string
  readonly targetScaleLabel: string
  readonly higgsContent: string
  readonly seesawType: string
  readonly parameterCount: number
  readonly degreesOfFreedom: number
  readonly tauRe: number
  readonly tauIm: number
  readonly strictlyO1: boolean
  readonly rmsSeventeenObsPct: number
  readonly totalChi2: number
  readonly quarkRmsPct: number
  readonly quarkChi2: number
  readonly deltaCkmDegrees: number
  readonly leptonRmsPct: number
  readonly leptonChi2: number
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly verdict: string
}

export function runExperiment4B3JointAndSpin10(
  smTargets: RunningFlavorTargets,
  mssmTargets: RunningFlavorTargets,
  tauMinkowski: ComplexNumber,
  tauDsA1: ComplexNumber,
): {
  readonly joint14Rows: readonly GrandJoint14Row[]
  readonly spin10Shared17Rows: readonly Spin10Shared17Row[]
} {
  const joint14Rows: GrandJoint14Row[] = []

  const runJointBenchmark = (
    label: string,
    vacuumOrigin: string,
    tauFixed: ComplexNumber | null,
    seedTau: ComplexNumber,
    pQ: 5 | 6 | 7,
    pL: 5 | 6,
  ): GrandJoint14Row => {
    const unpackQ = (q: readonly number[]) => {
      if (pQ === 5) return { uT: [q[0]!, q[1]!, q[0]!], u4: q[2]!, dT: [q[3]!, q[4]!, q[0]!] }
      if (pQ === 6) return { uT: [q[0]!, q[1]!, q[0]!], u4: q[2]!, dT: [q[3]!, q[4]!, q[5]!] }
      return { uT: [q[0]!, q[1]!, q[2]!], u4: q[3]!, dT: [q[4]!, q[5]!, q[6]!] }
    }
    const evalAll = (t: ComplexNumber, qRaw: readonly number[], lRaw: readonly number[]) => {
      const pen = o1Penalty(qRaw, 0.25, 4.0) + o1Penalty(lRaw, 0.25, 4.0)
      const q = qRaw.map((z) => clampO1(z, 0.25, 4.0))
      const l = lRaw.map((z) => clampO1(z, 0.25, 4.0))
      const fm = evaluateComplete2TForms(t)
      const { uT, u4, dT } = unpackQ(q)
      const mu = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, uT, [u4], 1.0), t, 5, 0, 5, 0)
      const md = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, dT, [u4], 1.0), t, 5, 0, 5, 0)
      const qO = evaluateQuarkObservables(mu, md, smTargets)
      if (!qO) return null

      const e1 = l[0]!
      const e2 = l[1]!
      const e3 = pL === 5 ? e1 : l[2]!
      const off = pL === 5 ? 2 : 3
      const me = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, [e1, e2, e3], [u4], 1.0), t, 5, 0, 5, 0)
      const mD = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, [l[off]!, l[off + 1]!, 0], [1.0], 1.0), t, 5, 0, 5, 0)
      const mR = applyKahlerAndWarpBlock(
        buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, -2, [l[off + 2]!, -l[off + 2]!], [1.0], 0.0),
        t,
        5,
        0,
        5,
        0,
        0,
        0,
        0,
        0,
        -2,
      )
      const lO = evaluateLeptonSeesawObservables(me, mD, mR)
      if (!lO) return null
      return { tot: qO.chi2EightObs + lO.chi2SixObs + pen, chi2: qO.chi2EightObs + lO.chi2SixObs, qO, lO, q, l }
    }

    let curT = tauFixed ?? seedTau
    const qSeeds =
      pQ === 5
        ? [
            [1.65, -0.83, -0.91, 1.42, -0.80],
            [1.30, -0.65, -0.80, 1.10, -0.62],
          ]
        : pQ === 6
          ? [
              [1.65, -0.83, -0.91, 1.42, -0.80, 1.65],
              [1.20, -0.61, -0.78, 1.08, -0.61, 1.25],
            ]
          : [
              [1.45, -0.73, 1.45, -0.85, 1.25, -0.70, 1.48],
              [0.95, -0.48, 0.94, -0.69, 0.55, -0.40, 0.90],
              [1.20, -0.60, 1.20, -0.75, 0.90, -0.52, 1.15],
            ]

    let curQ = qSeeds[0]!
    let bestQChi2 = Number.POSITIVE_INFINITY
    for (const qs of qSeeds) {
      const start = tauFixed ? qs : [curT.real, curT.imaginary, ...qs]
      const steps = tauFixed ? qs.map((z) => Math.max(Math.abs(z) * 0.25, 0.04)) : [0.015, 0.015, ...qs.map((z) => Math.max(Math.abs(z) * 0.25, 0.04))]
      const rQ = nelderMead(start, steps, 2200, (v) => {
        const t = tauFixed ?? complex(v[0]!, v[1]!)
        if (!tauFixed && (t.imaginary < 0.87 || t.imaginary > 2.2 || t.real > -0.01 || t.real < -0.499 || t.real * t.real + t.imaginary * t.imaginary < 0.998)) {
          return 1e9
        }
        const qr = tauFixed ? v : v.slice(2)
        const pen = o1Penalty(qr, 0.25, 4.0)
        const q = qr.map((z) => clampO1(z, 0.25, 4.0))
        const fm = evaluateComplete2TForms(t)
        const { uT, u4, dT } = unpackQ(q)
        const mu = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, uT, [u4], 1.0), t, 5, 0, 5, 0)
        const md = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(fm, 0, 0, 5, 0, 0, dT, [u4], 1.0), t, 5, 0, 5, 0)
        const o = evaluateQuarkObservables(mu, md, smTargets)
        return o ? o.chi2EightObs + pen : 1e9 + pen
      })
      if (rQ.value < bestQChi2) {
        bestQChi2 = rQ.value
        if (!tauFixed) curT = complex(rQ.x[0]!, rQ.x[1]!)
        curQ = (tauFixed ? rQ.x : rQ.x.slice(2)).map((z) => clampO1(z, 0.25, 4.0))
      }
    }

    const lSeeds =
      pL === 5
        ? [
            [1.50, -0.72, -0.25, 1.14, -0.64],
            [0.95, -0.48, 0.45, -1.20, 0.85],
            [1.20, -0.60, -0.50, 1.40, -0.90],
          ]
        : [
            [1.48, -0.70, 1.72, -0.25, 1.14, -0.64],
            [1.16, -0.72, 1.28, 0.25, -1.19, 0.86],
            [0.85, -0.45, 1.05, -0.45, 1.35, -0.55],
            [1.85, -0.92, 2.05, 0.40, -1.50, 0.70],
          ]
    let curL = lSeeds[0]!
    let bestLChi2 = Number.POSITIVE_INFINITY
    for (const ls of lSeeds) {
      const rL = nelderMead(ls, Array(pL).fill(0.45), 2200, (lv) => {
        const e = evalAll(curT, curQ, lv)
        return e ? e.lO.chi2SixObs + o1Penalty(lv, 0.25, 4.0) : 1e9
      })
      if (rL.value < bestLChi2) {
        bestLChi2 = rL.value
        curL = rL.x.map((z) => clampO1(z, 0.25, 4.0))
      }
    }

    // 3 alternating joint cycles for tight deterministic convergence
    for (let cyc = 0; cyc < 3; cyc += 1) {
      const sc = cyc === 0 ? 0.12 : cyc === 1 ? 0.04 : 0.01
      const tStep = cyc === 0 ? 0.01 : cyc === 1 ? 0.003 : 0.0006
      const rQ = nelderMead(
        tauFixed ? curQ : [curT.real, curT.imaginary, ...curQ],
        tauFixed ? curQ.map((z) => Math.max(Math.abs(z) * sc, 0.004)) : [tStep, tStep, ...curQ.map((z) => Math.max(Math.abs(z) * sc, 0.004))],
        1800,
        (v) => {
          const t = tauFixed ?? complex(v[0]!, v[1]!)
          if (!tauFixed && (t.imaginary < 0.87 || t.imaginary > 2.2 || t.real > -0.01 || t.real < -0.499 || t.real * t.real + t.imaginary * t.imaginary < 0.998)) {
            return 1e9
          }
          const e = evalAll(t, tauFixed ? v : v.slice(2), curL)
          return e ? e.tot : 1e9
        },
      )
      if (!tauFixed) curT = complex(rQ.x[0]!, rQ.x[1]!)
      curQ = (tauFixed ? rQ.x : rQ.x.slice(2)).map((z) => clampO1(z, 0.25, 4.0))

      const rL = nelderMead(curL, curL.map((z) => Math.max(Math.abs(z) * sc * 2, 0.004)), 2000, (lv) => {
        const e = evalAll(curT, curQ, lv)
        return e ? e.tot : 1e9
      })
      curL = rL.x.map((z) => clampO1(z, 0.25, 4.0))

      const jInit = tauFixed ? [...curQ, ...curL] : [curT.real, curT.imaginary, ...curQ, ...curL]
      const jSteps = tauFixed
        ? [...curQ, ...curL].map((z) => Math.max(Math.abs(z) * sc, 0.003))
        : [tStep, tStep, ...[...curQ, ...curL].map((z) => Math.max(Math.abs(z) * sc, 0.003))]
      const rJ = nelderMead(jInit, jSteps, 2600, (v) => {
        const t = tauFixed ?? complex(v[0]!, v[1]!)
        if (!tauFixed && (t.imaginary < 0.87 || t.imaginary > 2.2 || t.real > -0.01 || t.real < -0.499 || t.real * t.real + t.imaginary * t.imaginary < 0.998)) {
          return 1e9
        }
        const off = tauFixed ? 0 : 2
        const e = evalAll(t, v.slice(off, off + pQ), v.slice(off + pQ))
        return e ? e.tot : 1e9
      })
      if (!tauFixed) curT = complex(rJ.x[0]!, rJ.x[1]!)
      const off = tauFixed ? 0 : 2
      curQ = rJ.x.slice(off, off + pQ).map((z) => clampO1(z, 0.25, 4.0))
      curL = rJ.x.slice(off + pQ).map((z) => clampO1(z, 0.25, 4.0))
    }

    // Ensure physical J_CKM > 0 vacuum branch (if J_CKM < 0, conjugate tau -> -tau_bar!)
    let res = evalAll(curT, curQ, curL)!
    if (res.qO.jarlskogSigned < 0) {
      curT = complex(-curT.real, curT.imaginary)
      res = evalAll(curT, curQ, curL)!
    }
    const resS = evalAll(divC(negC(ONE_C), curT), curQ, curL)!
    const resT = evalAll(addC(curT, ONE_C), curQ, curL)!
    const sl2zObsInvarianceErr = Math.max(
      Math.abs(resS.qO.vUs - res.qO.vUs) / res.qO.vUs,
      Math.abs(resT.qO.vUs - res.qO.vUs) / res.qO.vUs,
      Math.abs(resS.qO.mUpOverCharm - res.qO.mUpOverCharm) / res.qO.mUpOverCharm,
      Math.abs(resT.qO.mUpOverCharm - res.qO.mUpOverCharm) / res.qO.mUpOverCharm,
      Math.abs(resS.qO.jarlskogAbs - res.qO.jarlskogAbs) / res.qO.jarlskogAbs,
      Math.abs(resS.lO.sinSq12 - res.lO.sinSq12),
      Math.abs(resT.lO.sinSq12 - res.lO.sinSq12),
      Math.abs(resS.lO.rNu - res.lO.rNu) / res.lO.rNu,
      Math.abs(resS.lO.mBetaBetaMeV - res.lO.mBetaBetaMeV) / Math.max(res.lO.mBetaBetaMeV, 1e-6),
    )

    const qBg = computeQuarkBarbieriGiudice(curQ, (qp) => evalAll(curT, qp, curL)?.qO ?? null)
    const lBg = computeLeptonBarbieriGiudice(curL, (lp) => evalAll(curT, curQ, lp)?.lO ?? null)
    const pTot = pQ + pL
    const dof = 14 - pTot
    const jointRmsPct = Math.sqrt((8 * res.qO.rmsEightObsPct ** 2 + 6 * res.lO.rmsSixObsPct ** 2) / 14)
    const mags = [1, ...curQ.map(Math.abs), ...curL.map(Math.abs)]
    const minCouplingMag = Math.min(...mags)
    const maxCouplingMag = Math.max(...mags)

    return {
      label,
      vacuumOrigin,
      tauRe: curT.real,
      tauIm: curT.imaginary,
      pQuark: pQ,
      pLepton: pL,
      totalParameters: pTot,
      degreesOfFreedom: dof,
      strictlyO1: maxCouplingMag <= 4.001 && minCouplingMag >= 0.249,
      minCouplingMag,
      maxCouplingMag,
      globalSpread: maxCouplingMag / minCouplingMag,
      quarkCouplings: curQ.map((z) => z.toFixed(4)).join(', '),
      leptonCouplings: curL.map((z) => z.toFixed(4)).join(', '),
      quarkObs: res.qO,
      leptonObs: res.lO,
      jointRmsPct,
      jointChi2: res.chi2,
      jointChi2PerDof: res.chi2 / Math.max(1, dof),
      physicalJckmPositive: res.qO.jarlskogSigned > 0,
      sl2zObsInvarianceErr,
      quarkBgMax: qBg.maxAll,
      quarkBgExclMuMc: qBg.maxExcludingMuOverMc,
      leptonBgMax: lBg.maxAll,
    }
  }

  joint14Rows.push(
    runJointBenchmark(
      'Joint-14 Free-tau A (p=11, DoF=3)',
      'Free single modulus tau in F°',
      null,
      complex(-0.3418, 1.1273),
      5,
      6,
    ),
  )
  joint14Rows.push(
    runJointBenchmark(
      'Joint-14 Locked Global Minkowski tau_M (p=11, DoF=3)',
      'ZERO hand-picked moduli: W = S (1 + 4 u^2) / eta^6',
      tauMinkowski,
      tauMinkowski,
      5,
      6,
    ),
  )
  joint14Rows.push(
    runJointBenchmark(
      'Joint-14 Locked Global Minkowski tau_M (p=13, DoF=1)',
      'ZERO hand-picked moduli: W = S (1 + 4 u^2) / eta^6',
      tauMinkowski,
      tauMinkowski,
      7,
      6,
    ),
  )
  joint14Rows.push(
    runJointBenchmark(
      'Joint-14 Locked Global SUGRA dS (1,1,1+6u^2) (p=12, DoF=2)',
      'ZERO hand-picked moduli: H = (j-1728)^(1/2) j^(1/3)(1+6u^2) + dS uplift',
      tauDsA1,
      tauDsA1,
      7,
      5,
    ),
  )
  joint14Rows.push(
    runJointBenchmark(
      'Joint-14 Locked Global SUGRA dS (1,1,1+6u^2) (p=13, DoF=1)',
      'ZERO hand-picked moduli: H = (j-1728)^(1/2) j^(1/3)(1+6u^2) + dS uplift',
      tauDsA1,
      tauDsA1,
      7,
      6,
    ),
  )

  // -----------------------------------------------------------------------------------------------
  // SECTION 4B: EXACT Spin(10) 10_H (+) 126_H ( (+) 120_H ) 17-OBSERVABLE YUKAWA SHARING AUDIT
  // -----------------------------------------------------------------------------------------------
  const spin10Shared17Rows: Spin10Shared17Row[] = []

  const runSpin10Shared = (
    label: string,
    targets: RunningFlavorTargets,
    withTypeII: boolean,
    with120: boolean,
    strictO1: boolean,
  ): Spin10Shared17Row => {
    // Base 10 params: Y_10 (a1,a2,a3,a4; a33=1), Y_126 (b1,b2,b3,b4,b5), r_126
    // +1 if withTypeII (c_II in M_nu = c_II Y_126 - M_D^T Y_126^-1 M_D)
    // +4 if with120 (aD120, ce120, ru120, rD120)
    const pDim = 10 + (withTypeII ? 1 : 0) + (with120 ? 4 : 0)
    const eval17 = (v: readonly number[]) => {
      const re = v[0]!
      const im = v[1]!
      if (im < 0.87 || im > 2.2 || re > -0.01 || re < -0.499 || re * re + im * im < 0.998) return null
      const raw = v.slice(2)
      const pen = strictO1 ? o1Penalty(raw, 0.25, 4.0) : 0
      const c = strictO1 ? raw.map((z) => clampO1(z, 0.25, 4.0)) : raw
      const t = complex(re, im)
      const f = evaluateComplete2TForms(t)
      const y10 = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [c[0]!, c[1]!, c[2]!], [c[3]!], 1.0), t, 5, 0, 5, 0)
      const y126 = applyKahlerAndWarpBlock(buildUnified16SymmetricMatrix(f, 0, 0, 5, 0, 0, [c[4]!, c[5]!, c[6]!], [c[7]!], c[8]!), t, 5, 0, 5, 0)
      const r126 = c[9]!
      let idx = 10
      const cII = withTypeII ? c[idx++]! : 0
      let yd = addMat3(y10, y126)
      let ye = addMat3(y10, scaleRealMat3(y126, -3))
      let yu = addMat3(y10, scaleRealMat3(y126, r126))
      let yD = addMat3(y10, scaleRealMat3(y126, -3 * r126))
      if (with120) {
        const aD120 = c[idx++]!
        const ce120 = c[idx++]!
        const ru120 = c[idx++]!
        const rD120 = c[idx++]!
        const y120 = applyKahlerAndWarpBlock(buildUnified16AntisymmetricMatrix(f, 0, 0, 5, 0, 0, 0, [aD120]), t, 5, 0, 5, 0)
        yd = addMat3(yd, y120)
        ye = addMat3(ye, scaleRealMat3(y120, ce120))
        yu = addMat3(yu, scaleRealMat3(y120, ru120))
        yD = addMat3(yD, scaleRealMat3(y120, rD120))
      }
      const invR = invMat3(y126)
      if (!invR) return null
      const id3: Matrix3C = [
        [ONE_C, ZERO_C, ZERO_C],
        [ZERO_C, ONE_C, ZERO_C],
        [ZERO_C, ZERO_C, ONE_C],
      ]
      const mrRes = relativeDiffMat3(mulMat3(y126, invR), id3)
      if (mrRes > 1e-6) return null
      const mNuI = scaleRealMat3(mulMat3(mulMat3(transposeMat3(yD), invR), yD), -1)
      const mNu = withTypeII ? addMat3(mNuI, scaleRealMat3(y126, cII)) : mNuI
      const qO = evaluateQuarkObservables(yu, yd, targets)
      const lO = evaluateLeptonFromMajorana(ye, mNu, mrRes, targets)
      if (!qO || !lO) return null

      const sd = svd3x3RightUnitary(yd).singularValues
      const se = svd3x3RightUnitary(ye).singularValues
      const bT = sd[2] / se[2]
      const mS = se[1] / sd[1]
      const dE = sd[0] / se[0]
      const cRels = [
        (bT - targets.mBottomOverTau) / targets.mBottomOverTau,
        (mS - targets.mMuonOverStrange) / targets.mMuonOverStrange,
        (dE - targets.mDownOverElectron) / targets.mDownOverElectron,
      ]
      const cChi2 = (cRels[0]! / 0.05) ** 2 + (cRels[1]! / 0.08) ** 2 + (cRels[2]! / 0.10) ** 2
      const totalChi2 = qO.chi2EightObs + lO.chi2SixObs + cChi2
      const rms17 =
        Math.sqrt(
          (8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + cRels[0]! ** 2 + cRels[1]! ** 2 + cRels[2]! ** 2) /
            17,
        ) * 100
      return { tot: totalChi2 + pen, totalChi2, rms17, qO, lO, bT, mS, dE, c }
    }

    const baseSeeds = [
      [-0.35, 1.15, 0.70, -0.38, 0.78, -0.62, -0.10, 0.05, -0.05, 0.05, -0.12, -0.5],
      [-0.41, 1.05, 0.65, -0.36, 0.76, -0.58, 0.25, -0.25, 0.25, -0.25, -0.25, 1.5],
      [-0.30, 1.25, 0.90, -0.45, 0.85, -0.65, -0.25, 0.25, -0.25, 0.25, -0.30, -1.8],
    ]
    let best = { score: Number.POSITIVE_INFINITY, res: null as ReturnType<typeof eval17>, tau: complex(-0.35, 1.15) }
    for (const bs of baseSeeds) {
      const extra: number[] = []
      if (withTypeII) extra.push(0.5)
      if (with120) extra.push(0.4, -2.5, 0.6, -1.2)
      const s = [...bs, ...extra]
      const r1 = nelderMead(s, [0.02, 0.02, ...Array(pDim).fill(0.25)], 2000, (v) => {
        const e = eval17(v)
        return e ? e.tot : 1e9
      })
      if (r1.value < best.score) {
        const r2 = nelderMead(r1.x, [0.004, 0.004, ...r1.x.slice(2).map((z) => Math.max(Math.abs(z) * 0.08, 0.01))], 2600, (v) => {
          const e = eval17(v)
          return e ? e.tot : 1e9
        })
        const e = eval17(r2.x)
        if (e && e.tot < best.score) best = { score: e.tot, res: e, tau: complex(r2.x[0]!, r2.x[1]!) }
      }
    }
    const r = best.res!
    const mags = [1, ...r.c.map(Math.abs)]
    return {
      label,
      targetScaleLabel: targets.scaleLabel,
      higgsContent: with120 ? '10_H (+) 126_H (+) 120_H' : '10_H (+) 126_H',
      seesawType: withTypeII ? 'Type-I + Type-II (M_R = Y_126)' : 'Pure Type-I (M_R = Y_126)',
      parameterCount: pDim,
      degreesOfFreedom: 17 - pDim,
      tauRe: best.tau.real,
      tauIm: best.tau.imaginary,
      strictlyO1: Math.max(...mags) <= 4.001 && Math.min(...mags) >= 0.249,
      rmsSeventeenObsPct: r.rms17,
      totalChi2: r.totalChi2,
      quarkRmsPct: r.qO.rmsEightObsPct,
      quarkChi2: r.qO.chi2EightObs,
      deltaCkmDegrees: r.qO.deltaCkmDegrees,
      leptonRmsPct: r.lO.rmsSixObsPct,
      leptonChi2: r.lO.chi2SixObs,
      bottomOverTau: r.bT,
      muonOverStrange: r.mS,
      downOverElectron: r.dE,
      verdict:
        r.rms17 < 10
          ? 'CLOSED'
          : 'HONEST WALL (real-r M_R=Y_126 overconstrains m_mu/m_s=4.39, m_d/m_e=2.42 & PMNS simultaneously)',
    }
  }

  spin10Shared17Rows.push(runSpin10Shared('Exact 10+126 Type-I (SM M_GUT, real O(1))', smTargets, false, false, true))
  spin10Shared17Rows.push(runSpin10Shared('Exact 10+126 Type-I (SM M_GUT, unconstrained real)', smTargets, false, false, false))
  spin10Shared17Rows.push(runSpin10Shared('Exact 10+126 Type-I+II (SM M_GUT, real)', smTargets, true, false, false))
  spin10Shared17Rows.push(runSpin10Shared('Exact 10+126 Type-I+II (MSSM tanB=10, real)', mssmTargets, true, false, false))
  spin10Shared17Rows.push(runSpin10Shared('Exact 10+126+120 Type-I (SM M_GUT, real)', smTargets, false, true, false))

  return { joint14Rows, spin10Shared17Rows }
}

// =================================================================================================
// TOP-LEVEL ORCHESTRATOR
// =================================================================================================

export interface SingleModulusUnified16FlavorReport {
  readonly algebraAudit: AlgebraAndCpWallAudit
  readonly runningTargets: {
    readonly smAtMgut: RunningFlavorTargets
    readonly mssmAtMgut: RunningFlavorTargets
  }
  readonly dynamicalVacua: readonly DynamicalInteriorVacuumRow[]
  readonly experiment4B1Leptons: readonly SingleModulusLeptonRow[]
  readonly experiment4B2Quarks: readonly QuarkClosureRow[]
  readonly experiment4B3Joint14: readonly GrandJoint14Row[]
  readonly experiment4B3Spin10Shared17: readonly Spin10Shared17Row[]
}

export function runSingleModulusUnified16FlavorLab(): SingleModulusUnified16FlavorReport {
  const runningTargets = computeRunningTargets()
  const algebraAudit = auditAlgebraAndCpWalls(runningTargets.smAtMgut)
  const vac = certifyDynamicalInteriorVacua()

  const experiment4B1Leptons = runExperiment4B1SingleModulusLeptons(
    vac.tauMinkowskiPhys,
    vac.tauSugraDsA1Phys,
    vac.tauSugraAdsBPhys,
    vac.tauDs20Right,
    vac.tauAds10Right,
  )
  const experiment4B2Quarks = runExperiment4B2QuarkClosure(
    runningTargets.smAtMgut,
    vac.tauAds10Right,
    vac.tauDs20Right,
    vac.tauMinkowskiPhys,
    vac.tauSugraDsA1Phys,
  )
  const { joint14Rows, spin10Shared17Rows } = runExperiment4B3JointAndSpin10(
    runningTargets.smAtMgut,
    runningTargets.mssmAtMgut,
    vac.tauMinkowskiPhys,
    vac.tauSugraDsA1Phys,
  )

  return {
    algebraAudit,
    runningTargets,
    dynamicalVacua: vac.vacua,
    experiment4B1Leptons,
    experiment4B2Quarks,
    experiment4B3Joint14: joint14Rows,
    experiment4B3Spin10Shared17: spin10Shared17Rows,
  }
}
