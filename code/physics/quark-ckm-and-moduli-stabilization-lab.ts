// =================================================================================================
// QUARK CKM UNIFICATION AND MODULI / WARP STABILIZATION LABORATORY
//   Part 1 — Joint Spin(10) Quark + Lepton Unification (2T = SL(2, 3) & A_4 at Z[zeta_72] & Dynamical Moduli)
//   Part 2 — Dynamical Moduli Stabilization V_eff(tau) & Warp/Horizon Selection (Delta_D = 5, D_Lambda ~ 97)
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

export const ZERO_C: ComplexNumber = { real: 0, imaginary: 0 }
export const ONE_C: ComplexNumber = { real: 1, imaginary: 0 }
export const IMAGINARY_I: ComplexNumber = { real: 0, imaginary: 1 }
export const OMEGA_C: ComplexNumber = { real: -0.5, imaginary: 0.5 * Math.sqrt(3) }
export const OMEGA_PLUS_C: ComplexNumber = { real: 0.5, imaginary: 0.5 * Math.sqrt(3) }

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
// 2x2 AND 3x3 COMPLEX LINEAR ALGEBRA + HERMITIAN JACOBI + ONE-SIDED JACOBI SVD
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

export function mulMat2Vec(
  matrix: Matrix2C,
  vector: readonly [ComplexNumber, ComplexNumber],
): [ComplexNumber, ComplexNumber] {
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

export function vec2RelativeError(
  left: readonly [ComplexNumber, ComplexNumber],
  right: readonly [ComplexNumber, ComplexNumber],
): number {
  const diff = Math.sqrt(normSqC(subC(left[0], right[0])) + normSqC(subC(left[1], right[1])))
  const denom = Math.max(
    Math.sqrt(normSqC(left[0]) + normSqC(left[1])),
    Math.sqrt(normSqC(right[0]) + normSqC(right[1])),
    1e-30,
  )
  return diff / denom
}

export function vec3RelativeError(
  left: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
  right: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
): number {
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

export function scaleMat3(matrix: Matrix3C, scalar: ComplexNumber): Matrix3C {
  return [
    [mulC(matrix[0][0], scalar), mulC(matrix[0][1], scalar), mulC(matrix[0][2], scalar)],
    [mulC(matrix[1][0], scalar), mulC(matrix[1][1], scalar), mulC(matrix[1][2], scalar)],
    [mulC(matrix[2][0], scalar), mulC(matrix[2][1], scalar), mulC(matrix[2][2], scalar)],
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

export function mulMat3Vec(
  matrix: Matrix3C,
  vector: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
): [ComplexNumber, ComplexNumber, ComplexNumber] {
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

export function traceMat3(matrix: Matrix3C): ComplexNumber {
  return addC(addC(matrix[0][0], matrix[1][1]), matrix[2][2])
}

export function hermitianEigen3x3(input: Matrix3C): {
  readonly eigenvalues: readonly [number, number, number]
  readonly unitary: Matrix3C
} {
  let mat = makeZeroMat3()
  let maxDiag = 0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      mat[row]![col] = scaleC(addC(input[row]![col]!, conjC(input[col]![row]!)), 0.5)
    }
    maxDiag = Math.max(maxDiag, Math.abs(mat[row]![row]!.real))
  }
  const scale = maxDiag > 1e-300 ? maxDiag : 1.0
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      mat[row]![col] = scaleC(mat[row]![col]!, 1 / scale)
    }
  }
  let unitary: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]

  for (let iteration = 0; iteration < 120; iteration += 1) {
    let pivotRow = 0
    let pivotCol = 1
    let maxOffDiag = 0
    for (let row = 0; row < 3; row += 1) {
      for (let col = row + 1; col < 3; col += 1) {
        const magnitude = absC(mat[row]![col]!)
        if (magnitude > maxOffDiag) {
          maxOffDiag = magnitude
          pivotRow = row
          pivotCol = col
        }
      }
    }
    if (maxOffDiag < 1e-16) break
    const phase = scaleC(mat[pivotRow]![pivotCol]!, 1 / maxOffDiag)
    const tauAngle = (mat[pivotCol]![pivotCol]!.real - mat[pivotRow]![pivotRow]!.real) / (2 * maxOffDiag)
    const tangent =
      tauAngle >= 0
        ? 1 / (tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
        : -1 / (-tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
    const cosine = 1 / Math.sqrt(1 + tangent * tangent)
    const sine = tangent * cosine
    const rotation: Matrix3C = [
      [ONE_C, ZERO_C, ZERO_C],
      [ZERO_C, ONE_C, ZERO_C],
      [ZERO_C, ZERO_C, ONE_C],
    ]
    rotation[pivotRow]![pivotRow] = complex(cosine)
    rotation[pivotCol]![pivotCol] = complex(cosine)
    rotation[pivotRow]![pivotCol] = scaleC(phase, sine)
    rotation[pivotCol]![pivotRow] = scaleC(conjC(phase), -sine)
    mat = mulMat3(mulMat3(daggerMat3(rotation), mat), rotation)
    unitary = mulMat3(unitary, rotation)
  }

  const rawValues: [number, number, number] = [
    mat[0][0].real * scale,
    mat[1][1].real * scale,
    mat[2][2].real * scale,
  ]
  const order = [0, 1, 2].sort((a, b) => rawValues[a]! - rawValues[b]!)
  const eigenvalues: [number, number, number] = [
    rawValues[order[0]!]!,
    rawValues[order[1]!]!,
    rawValues[order[2]!]!,
  ]
  const sortedUnitary = makeZeroMat3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      sortedUnitary[row]![col] = unitary[row]![order[col]!]!
    }
  }
  return { eigenvalues, unitary: sortedUnitary }
}

// Exact 3x3 complex one-sided Jacobi SVD (Hestenes): avoids squaring condition number on m_u/m_t ~ 10^-6!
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

  for (let sweep = 0; sweep < 40; sweep += 1) {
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

// =================================================================================================
// EMPIRICAL ANCHORS (PDG 2024/2026 & WARPED DELTA_D = 5 CONSTANTS)
// =================================================================================================

export const EMPIRICAL_ANCHORS = {
  reducedPlanckMassGeV: 2.4353232e18,
  fullPlanckMassGeV: 1.22089e19,
  uvCutoffLambdaF2EqualsF0GeV: 9.086944e17, // M_Pl / sqrt(4 * 45.13)
  minimalPatiSalamInverseAlphaGut: 45.13,
  gutScaleDeltaD5GeV: 7.35018e15, // Lambda_UV / 18^(5/3) exact Delta_D = 5
  patiSalamIntermediateScaleGeV: 1.45e11,
  zBosonMassGeV: 91.1876,
  topPoleMassGeV: 172.57,
  higgsMassPdgGeV: 125.20,
  electroweakVevGeV: 246.22,
  topYukawaAtTopMass: 0.93558,
  higgsQuarticAtTopMass: 0.12604,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredAtZ: 0.23122,
  strongCouplingAtZ: 0.1180,
  observedDeSitterRadiusOverPlanck: 1.0279e61,
  observedHubbleScaleEv: 1.44e-33,
  observedDarkEnergyScaleEv: 2.25e-3,
  observedDarkEnergyDensityGeV4: 2.56e-47,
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
    jarlskog: 3.08e-5,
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
// SECTION 0: DEDEKIND ETA, EISENSTEIN SERIES, j(tau), AND 2T = SL(2, 3) MODULAR FORMS
// =================================================================================================

const MODULAR_SERIES_TERMS = 60

export interface ModularBaseForms {
  readonly eta: ComplexNumber
  readonly e2: ComplexNumber
  readonly e4: ComplexNumber
  readonly e6: ComplexNumber
  readonly jFromEta: ComplexNumber
  readonly jFromEisenstein: ComplexNumber
  readonly jMinus1728FromEta: ComplexNumber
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
  const e6Squared = mulC(e6, e6)
  const eta24 = powIntC(eta, 24)
  const jFromEta = divC(e4Cubed, eta24)
  const jFromEisenstein = divC(scaleC(e4Cubed, 1728), subC(e4Cubed, e6Squared))
  const jMinus1728FromEta = divC(e6Squared, eta24)

  return { eta, e2, e4, e6, jFromEta, jFromEisenstein, jMinus1728FromEta }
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

function buildFormalDoubletQSeriesCoefficients(maxPowerX: number): {
  readonly y1Coeffs: readonly number[]
  readonly y2Coeffs: readonly number[]
} {
  const multiplyByOneMinusXPower = (coeffs: number[], power: number): void => {
    for (let idx = maxPowerX; idx >= power; idx -= 1) {
      coeffs[idx] = coeffs[idx]! - coeffs[idx - power]!
    }
  }
  const divideByOneMinusXPower = (coeffs: number[], power: number): void => {
    for (let idx = power; idx <= maxPowerX; idx += 1) {
      coeffs[idx] = coeffs[idx]! + coeffs[idx - power]!
    }
  }

  const e1 = new Array<number>(maxPowerX + 1).fill(0)
  e1[1] = 1
  for (let k = 1; 9 * k <= maxPowerX; k += 1) {
    multiplyByOneMinusXPower(e1, 9 * k)
    multiplyByOneMinusXPower(e1, 9 * k)
    multiplyByOneMinusXPower(e1, 9 * k)
  }
  for (let k = 1; 3 * k <= maxPowerX; k += 1) {
    divideByOneMinusXPower(e1, 3 * k)
  }

  const e2 = new Array<number>(maxPowerX + 1).fill(0)
  e2[0] = 1
  for (let k = 1; k <= maxPowerX; k += 1) {
    multiplyByOneMinusXPower(e2, k)
    multiplyByOneMinusXPower(e2, k)
    multiplyByOneMinusXPower(e2, k)
  }
  for (let k = 1; 3 * k <= maxPowerX; k += 1) {
    divideByOneMinusXPower(e2, 3 * k)
  }

  const y1Coeffs = e1.map((v) => -3 * Math.SQRT2 * v)
  const y2Coeffs = e2.map((v, idx) => v + 3 * e1[idx]!)
  return { y1Coeffs, y2Coeffs }
}

const DOUBLET_Q_SERIES = buildFormalDoubletQSeriesCoefficients(45)

export function evaluateY1DoubletFromQSeries(tau: ComplexNumber): [ComplexNumber, ComplexNumber] {
  const x = expC(mulC(complex(0, (2 * Math.PI) / 3), tau))
  let y1 = ZERO_C
  let y2 = ZERO_C
  let xPower = ONE_C
  for (let power = 0; power < DOUBLET_Q_SERIES.y1Coeffs.length; power += 1) {
    const c1 = DOUBLET_Q_SERIES.y1Coeffs[power]!
    const c2 = DOUBLET_Q_SERIES.y2Coeffs[power]!
    if (c1 !== 0) y1 = addC(y1, scaleC(xPower, c1))
    if (c2 !== 0) y2 = addC(y2, scaleC(xPower, c2))
    xPower = mulC(xPower, x)
  }
  return [y1, y2]
}

export interface ModularForms2T {
  readonly y1Doublet2: readonly [ComplexNumber, ComplexNumber]
  readonly y2Triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y3Doublet2: readonly [ComplexNumber, ComplexNumber]
  readonly y3Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber]
  readonly y4Singlet1: ComplexNumber
  readonly y4Singlet1Prime: ComplexNumber
  readonly y4Triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y5Doublet2: readonly [ComplexNumber, ComplexNumber]
  readonly y5Doublet2Prime: readonly [ComplexNumber, ComplexNumber]
  readonly y5Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber]
  readonly y6Singlet1: ComplexNumber
  readonly y6Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y6Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y7Doublet2FromY4: readonly [ComplexNumber, ComplexNumber]
  readonly y7Doublet2FromY6: readonly [ComplexNumber, ComplexNumber]
  readonly y7Doublet2Prime: readonly [ComplexNumber, ComplexNumber]
  readonly y7Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber]
  readonly y8Singlet1: ComplexNumber
  readonly y8Singlet1Prime: ComplexNumber
  readonly y8Singlet1DoublePrime: ComplexNumber
  readonly y8Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y8Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y10Singlet1: ComplexNumber
  readonly y10Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y10Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber]
  readonly y11Doublet2: readonly [ComplexNumber, ComplexNumber]
  readonly y11Doublet2Prime: readonly [ComplexNumber, ComplexNumber]
}

export function evaluate2TModularForms(tau: ComplexNumber): ModularForms2T {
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
  const y3Doublet2: readonly [ComplexNumber, ComplexNumber] = [
    scaleC(mulC(y1, z1), 3),
    subC(scaleC(y1Cubed, -s2), y2Cubed),
  ]
  const y3Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber] = [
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
  const y4Triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    subC(z1Sq, z2z3),
    subC(z3Sq, z1z2),
    subC(z2Sq, z1z3),
  ]

  const y5Doublet2: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, y1),
    mulC(y4Singlet1, y2),
  ]
  const y5Doublet2Prime: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1Prime, y1),
    mulC(y4Singlet1Prime, y2),
  ]
  const y5Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber] = [
    addC(mulC(y1, y4Triplet[2]), scaleC(mulC(y2, y4Triplet[0]), s2)),
    subC(scaleC(mulC(y1, y4Triplet[1]), s2), mulC(y2, y4Triplet[2])),
  ]

  const y6Singlet1 = subC(
    addC(addC(powIntC(z1, 3), powIntC(z2, 3)), powIntC(z3, 3)),
    scaleC(mulC(z1z2, z3), 3),
  )
  const y6Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, z1),
    mulC(y4Singlet1, z2),
    mulC(y4Singlet1, z3),
  ]
  const y6Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1Prime, z3),
    mulC(y4Singlet1Prime, z1),
    mulC(y4Singlet1Prime, z2),
  ]

  const y7Doublet2FromY4: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, y3Doublet2[0]),
    mulC(y4Singlet1, y3Doublet2[1]),
  ]
  const y7Doublet2FromY6: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y6Singlet1, y1),
    mulC(y6Singlet1, y2),
  ]
  const y7Doublet2Prime: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1Prime, y3Doublet2[0]),
    mulC(y4Singlet1Prime, y3Doublet2[1]),
  ]
  const y7Doublet2DoublePrime: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, y3Doublet2DoublePrime[0]),
    mulC(y4Singlet1, y3Doublet2DoublePrime[1]),
  ]

  const y8Singlet1 = mulC(y4Singlet1, y4Singlet1)
  const y8Singlet1Prime = mulC(y4Singlet1, y4Singlet1Prime)
  const y8Singlet1DoublePrime = mulC(y4Singlet1Prime, y4Singlet1Prime)
  const y8Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, y4Triplet[0]),
    mulC(y4Singlet1, y4Triplet[1]),
    mulC(y4Singlet1, y4Triplet[2]),
  ]
  const y8Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y6Singlet1, z1),
    mulC(y6Singlet1, z2),
    mulC(y6Singlet1, z3),
  ]

  const y10Singlet1 = mulC(y4Singlet1, y6Singlet1)
  const y10Triplet1: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y8Singlet1, z1),
    mulC(y8Singlet1, z2),
    mulC(y8Singlet1, z3),
  ]
  const y10Triplet2: readonly [ComplexNumber, ComplexNumber, ComplexNumber] = [
    mulC(y4Singlet1, y6Triplet2[0]),
    mulC(y4Singlet1, y6Triplet2[1]),
    mulC(y4Singlet1, y6Triplet2[2]),
  ]

  const y11Doublet2: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y6Singlet1, y5Doublet2[0]),
    mulC(y6Singlet1, y5Doublet2[1]),
  ]
  const y11Doublet2Prime: readonly [ComplexNumber, ComplexNumber] = [
    mulC(y6Singlet1, y5Doublet2Prime[0]),
    mulC(y6Singlet1, y5Doublet2Prime[1]),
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
    y7Doublet2FromY4,
    y7Doublet2FromY6,
    y7Doublet2Prime,
    y7Doublet2DoublePrime,
    y8Singlet1,
    y8Singlet1Prime,
    y8Singlet1DoublePrime,
    y8Triplet1,
    y8Triplet2,
    y10Singlet1,
    y10Triplet1,
    y10Triplet2,
    y11Doublet2,
    y11Doublet2Prime,
  }
}

export function rho2S(): Matrix2C {
  const c = complex(0, 1 / Math.sqrt(3))
  return [
    [c, scaleC(c, Math.SQRT2)],
    [scaleC(c, Math.SQRT2), negC(c)],
  ]
}

export function rho2T(representationIndex: 0 | 1 | 2): Matrix2C {
  const phase =
    representationIndex === 0 ? ONE_C : representationIndex === 1 ? OMEGA_C : conjC(OMEGA_C)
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

export interface DoubleCover2TAudit {
  readonly rho2SSquaredPlusIdentityError: number
  readonly rho2SFourthMinusIdentityError: number
  readonly rho2TCubedMinusIdentityError: number
  readonly rho2STCubedPlusIdentityError: number
  readonly rho3SSquaredMinusIdentityError: number
  readonly rho3STCubedMinusIdentityError: number
  readonly y1DoubletQSeriesMaxRelError: number
  readonly y1DoubletSCovarianceError: number
  readonly y1DoubletTCovarianceError: number
  readonly maxModularCovarianceErrorWeights1To11: number
  readonly jIdentityMaxError: number
  readonly jSl2zInvarianceError: number
}

export function auditDoubleCover2TAndModularIdentities(): DoubleCover2TAudit {
  const r2s = rho2S()
  const r2t0 = rho2T(0)
  const r2t1 = rho2T(1)
  const r2t2 = rho2T(2)
  const id2: Matrix2C = [
    [ONE_C, ZERO_C],
    [ZERO_C, ONE_C],
  ]
  const negId2: Matrix2C = [
    [negC(ONE_C), ZERO_C],
    [ZERO_C, negC(ONE_C)],
  ]
  const s2 = mulMat2(r2s, r2s)
  const s4 = mulMat2(s2, s2)
  const t3 = mulMat2(mulMat2(r2t0, r2t0), r2t0)
  const st = mulMat2(r2s, r2t0)
  const st3 = mulMat2(mulMat2(st, st), st)

  const r3s = rho3S()
  const r3t = rho3T()
  const id3: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
  const r3st = mulMat3(r3s, r3t)
  const r3st3 = mulMat3(mulMat3(r3st, r3st), r3st)

  const tau = complex(0.23, 1.19)
  const tauS = divC(negC(ONE_C), tau)
  const tauT = addC(tau, ONE_C)
  const f0 = evaluate2TModularForms(tau)
  const fs = evaluate2TModularForms(tauS)
  const ft = evaluate2TModularForms(tauT)

  const qSeriesVal = evaluateY1DoubletFromQSeries(tau)
  const y1DoubletQSeriesMaxRelError = vec2RelativeError(f0.y1Doublet2, qSeriesVal)

  const scale2 = (
    v: readonly [ComplexNumber, ComplexNumber],
    factor: ComplexNumber,
  ): [ComplexNumber, ComplexNumber] => [mulC(v[0], factor), mulC(v[1], factor)]
  const scale3 = (
    v: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
    factor: ComplexNumber,
  ): [ComplexNumber, ComplexNumber, ComplexNumber] => [
    mulC(v[0], factor),
    mulC(v[1], factor),
    mulC(v[2], factor),
  ]

  const y1S = vec2RelativeError(fs.y1Doublet2, scale2(mulMat2Vec(r2s, f0.y1Doublet2), tau))
  const y1T = vec2RelativeError(ft.y1Doublet2, mulMat2Vec(r2t0, f0.y1Doublet2))

  const covErrors = [
    y1S,
    y1T,
    vec3RelativeError(fs.y2Triplet, scale3(mulMat3Vec(r3s, f0.y2Triplet), powIntC(tau, 2))),
    vec3RelativeError(ft.y2Triplet, mulMat3Vec(r3t, f0.y2Triplet)),
    vec2RelativeError(fs.y3Doublet2, scale2(mulMat2Vec(r2s, f0.y3Doublet2), powIntC(tau, 3))),
    vec2RelativeError(ft.y3Doublet2, mulMat2Vec(r2t0, f0.y3Doublet2)),
    vec2RelativeError(
      fs.y3Doublet2DoublePrime,
      scale2(mulMat2Vec(r2s, f0.y3Doublet2DoublePrime), powIntC(tau, 3)),
    ),
    vec2RelativeError(ft.y3Doublet2DoublePrime, mulMat2Vec(r2t2, f0.y3Doublet2DoublePrime)),
    vec3RelativeError(fs.y4Triplet, scale3(mulMat3Vec(r3s, f0.y4Triplet), powIntC(tau, 4))),
    vec3RelativeError(ft.y4Triplet, mulMat3Vec(r3t, f0.y4Triplet)),
    vec2RelativeError(fs.y5Doublet2, scale2(mulMat2Vec(r2s, f0.y5Doublet2), powIntC(tau, 5))),
    vec2RelativeError(ft.y5Doublet2, mulMat2Vec(r2t0, f0.y5Doublet2)),
    vec2RelativeError(fs.y5Doublet2Prime, scale2(mulMat2Vec(r2s, f0.y5Doublet2Prime), powIntC(tau, 5))),
    vec2RelativeError(ft.y5Doublet2Prime, mulMat2Vec(r2t1, f0.y5Doublet2Prime)),
    vec2RelativeError(
      fs.y5Doublet2DoublePrime,
      scale2(mulMat2Vec(r2s, f0.y5Doublet2DoublePrime), powIntC(tau, 5)),
    ),
    vec2RelativeError(ft.y5Doublet2DoublePrime, mulMat2Vec(r2t2, f0.y5Doublet2DoublePrime)),
    vec3RelativeError(fs.y6Triplet1, scale3(mulMat3Vec(r3s, f0.y6Triplet1), powIntC(tau, 6))),
    vec3RelativeError(ft.y6Triplet1, mulMat3Vec(r3t, f0.y6Triplet1)),
    vec3RelativeError(fs.y6Triplet2, scale3(mulMat3Vec(r3s, f0.y6Triplet2), powIntC(tau, 6))),
    vec3RelativeError(ft.y6Triplet2, mulMat3Vec(r3t, f0.y6Triplet2)),
    vec2RelativeError(fs.y7Doublet2FromY4, scale2(mulMat2Vec(r2s, f0.y7Doublet2FromY4), powIntC(tau, 7))),
    vec2RelativeError(ft.y7Doublet2FromY4, mulMat2Vec(r2t0, f0.y7Doublet2FromY4)),
    vec2RelativeError(fs.y7Doublet2Prime, scale2(mulMat2Vec(r2s, f0.y7Doublet2Prime), powIntC(tau, 7))),
    vec2RelativeError(ft.y7Doublet2Prime, mulMat2Vec(r2t1, f0.y7Doublet2Prime)),
    vec3RelativeError(fs.y10Triplet1, scale3(mulMat3Vec(r3s, f0.y10Triplet1), powIntC(tau, 10))),
    vec3RelativeError(ft.y10Triplet1, mulMat3Vec(r3t, f0.y10Triplet1)),
    vec3RelativeError(fs.y10Triplet2, scale3(mulMat3Vec(r3s, f0.y10Triplet2), powIntC(tau, 10))),
    vec3RelativeError(ft.y10Triplet2, mulMat3Vec(r3t, f0.y10Triplet2)),
    vec2RelativeError(fs.y11Doublet2, scale2(mulMat2Vec(r2s, f0.y11Doublet2), powIntC(tau, 11))),
    vec2RelativeError(ft.y11Doublet2, mulMat2Vec(r2t0, f0.y11Doublet2)),
    vec2RelativeError(fs.y11Doublet2Prime, scale2(mulMat2Vec(r2s, f0.y11Doublet2Prime), powIntC(tau, 11))),
    vec2RelativeError(ft.y11Doublet2Prime, mulMat2Vec(r2t1, f0.y11Doublet2Prime)),
  ]

  const base0 = evaluateModularBaseForms(tau)
  const baseS = evaluateModularBaseForms(tauS)
  const baseT = evaluateModularBaseForms(tauT)
  const jId1 = absC(subC(base0.jFromEta, base0.jFromEisenstein)) / Math.max(absC(base0.jFromEta), 1)
  const jId2 =
    absC(subC(subC(base0.jFromEta, complex(1728)), base0.jMinus1728FromEta)) /
    Math.max(absC(base0.jFromEta), 1)
  const jSl2z =
    Math.max(
      absC(subC(baseS.jFromEta, base0.jFromEta)),
      absC(subC(baseT.jFromEta, base0.jFromEta)),
    ) / Math.max(absC(base0.jFromEta), 1)

  return {
    rho2SSquaredPlusIdentityError: diffNormMat2(s2, negId2),
    rho2SFourthMinusIdentityError: diffNormMat2(s4, id2),
    rho2TCubedMinusIdentityError: diffNormMat2(t3, id2),
    rho2STCubedPlusIdentityError: diffNormMat2(st3, negId2),
    rho3SSquaredMinusIdentityError: relativeDiffMat3(mulMat3(r3s, r3s), id3),
    rho3STCubedMinusIdentityError: relativeDiffMat3(r3st3, id3),
    y1DoubletQSeriesMaxRelError,
    y1DoubletSCovarianceError: y1S,
    y1DoubletTCovarianceError: y1T,
    maxModularCovarianceErrorWeights1To11: Math.max(...covErrors),
    jIdentityMaxError: Math.max(jId1, jId2),
    jSl2zInvarianceError: jSl2z,
  }
}

// =================================================================================================
// PART 1A: EXACT 3x3 MATRIX YUKAWA RGE RUNNING FROM M_Z TO M_GUT = 7.350e15 GeV (Delta_D = 5)
// =================================================================================================

export interface RunningFlavorTargets {
  readonly scaleLabel: string
  readonly scaleGeV: number
  readonly mUpOverCharm: number
  readonly mCharmOverTop: number
  readonly mUpOverTop: number
  readonly mDownOverStrange: number
  readonly mStrangeOverBottom: number
  readonly mDownOverBottom: number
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
  readonly georgiJarlskogDetRatio: number
}

function buildStandardCkmMatrix(
  s12: number,
  s23: number,
  s13: number,
  deltaRad: number,
): Matrix3C {
  const c12 = Math.sqrt(Math.max(0, 1 - s12 * s12))
  const c23 = Math.sqrt(Math.max(0, 1 - s23 * s23))
  const c13 = Math.sqrt(Math.max(0, 1 - s13 * s13))
  const eMinusIDelta = complex(Math.cos(deltaRad), -Math.sin(deltaRad))
  const ePlusIDelta = complex(Math.cos(deltaRad), Math.sin(deltaRad))
  return [
    [complex(c12 * c13), complex(s12 * c13), scaleC(eMinusIDelta, s13)],
    [
      subC(complex(-s12 * c23), scaleC(ePlusIDelta, c12 * s23 * s13)),
      subC(complex(c12 * c23), scaleC(ePlusIDelta, s12 * s23 * s13)),
      complex(s23 * c13),
    ],
    [
      subC(complex(s12 * s23), scaleC(ePlusIDelta, c12 * c23 * s13)),
      subC(complex(-c12 * s23), scaleC(ePlusIDelta, s12 * c23 * s13)),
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

function addYukawaStates(a: YukawaRgeState, b: YukawaRgeState, factor: number): YukawaRgeState {
  return {
    g1: a.g1 + factor * b.g1,
    g2: a.g2 + factor * b.g2,
    g3: a.g3 + factor * b.g3,
    yu: addScaledMat3(a.yu, b.yu, factor),
    yd: addScaledMat3(a.yd, b.yd, factor),
    ye: addScaledMat3(a.ye, b.ye, factor),
  }
}

function extractTargetsFromYukawaState(
  scaleLabel: string,
  scaleGeV: number,
  state: YukawaRgeState,
): RunningFlavorTargets {
  const { singularValues: su, rightUnitary: uu } = svd3x3RightUnitary(state.yu)
  const { singularValues: sd, rightUnitary: ud } = svd3x3RightUnitary(state.yd)
  const { singularValues: se } = svd3x3RightUnitary(state.ye)

  const [yu1, yu2, yu3] = su
  const [yd1, yd2, yd3] = sd
  const [ye1, ye2, ye3] = se

  const vCkm = mulMat3(daggerMat3(uu), ud)
  const vUs = absC(vCkm[0][1])
  const vCb = absC(vCkm[1][2])
  const vUb = absC(vCkm[0][2])
  const vTd = absC(vCkm[2][0])
  const jarlskogSigned = mulC(
    mulC(vCkm[0][0], vCkm[1][1]),
    mulC(conjC(vCkm[0][1]), conjC(vCkm[1][0])),
  ).imaginary
  const jarlskogQuark = Math.abs(jarlskogSigned)
  const c13Sq = Math.max(1e-15, 1 - vUb * vUb)
  const s12Sq = (vUs * vUs) / c13Sq
  const s23Sq = (vCb * vCb) / c13Sq
  const s12 = Math.sqrt(Math.min(1, s12Sq))
  const c12 = Math.sqrt(Math.max(0, 1 - s12Sq))
  const s23 = Math.sqrt(Math.min(1, s23Sq))
  const c23 = Math.sqrt(Math.max(0, 1 - s23Sq))
  const jMax = s12 * c12 * s23 * c23 * vUb * c13Sq
  const sinDelta = Math.max(-1, Math.min(1, jarlskogQuark / Math.max(jMax, 1e-30)))
  const vCdSq = normSqC(vCkm[1][0])
  const cosDelta = Math.max(
    -1,
    Math.min(
      1,
      (vCdSq - s12Sq * (1 - s23Sq) - (1 - s12Sq) * s23Sq * vUb * vUb) /
        Math.max(2 * s12 * c12 * s23 * c23 * vUb, 1e-30),
    ),
  )
  const deltaCkmDegrees = (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI

  return {
    scaleLabel,
    scaleGeV,
    mUpOverCharm: yu1 / yu2,
    mCharmOverTop: yu2 / yu3,
    mUpOverTop: yu1 / yu3,
    mDownOverStrange: yd1 / yd2,
    mStrangeOverBottom: yd2 / yd3,
    mDownOverBottom: yd1 / yd3,
    vUs,
    vCb,
    vUb,
    vTd,
    jarlskogQuark,
    deltaCkmDegrees,
    mBottomOverTau: yd3 / ye3,
    mMuonOverStrange: ye2 / yd2,
    mDownOverElectron: yd1 / ye1,
    mElectronOverMuon: ye1 / ye2,
    mMuonOverTau: ye2 / ye3,
    georgiJarlskogDetRatio: (ye1 * ye2 * ye3) / Math.max(yd1 * yd2 * yd3, 1e-30),
  }
}

export function computeRunningFlavorTargets(): {
  readonly atMz: RunningFlavorTargets
  readonly smAtMgutDeltaD5: RunningFlavorTargets
  readonly mssmTanBeta10AtMgutDeltaD5: RunningFlavorTargets
} {
  const alpha1InvMz =
    0.6 *
    (1 - EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ) *
    EMPIRICAL_ANCHORS.fineStructureInverseAtZ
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
  const s12 = ckm.vUs / c13
  const s23 = ckm.vCb / c13
  const vCkmMz = buildStandardCkmMatrix(s12, s23, s13, (ckm.deltaDegrees * Math.PI) / 180)

  const diag3Real = (a: number, b: number, c: number): Matrix3C => [
    [complex(a), ZERO_C, ZERO_C],
    [ZERO_C, complex(b), ZERO_C],
    [ZERO_C, ZERO_C, complex(c)],
  ]

  const yuMz = diag3Real(qm.up / vOverSqrt2, qm.charm / vOverSqrt2, qm.top / vOverSqrt2)
  const ydMz = mulMat3(
    diag3Real(qm.down / vOverSqrt2, qm.strange / vOverSqrt2, qm.bottom / vOverSqrt2),
    daggerMat3(vCkmMz),
  )
  const yeMz = diag3Real(lm.electron / vOverSqrt2, lm.muon / vOverSqrt2, lm.tau / vOverSqrt2)

  const initialMz: YukawaRgeState = { g1: g1Mz, g2: g2Mz, g3: g3Mz, yu: yuMz, yd: ydMz, ye: yeMz }
  const atMz = extractTargetsFromYukawaState('M_Z (PDG MS-bar)', EMPIRICAL_ANCHORS.zBosonMassGeV, initialMz)

  const integrateRge = (
    start: YukawaRgeState,
    scaleStart: number,
    scaleEnd: number,
    steps: number,
    isMssm: boolean,
  ): YukawaRgeState => {
    let cur = start
    const dt = (Math.log(scaleEnd) - Math.log(scaleStart)) / steps
    for (let step = 0; step < steps; step += 1) {
      const k1 = computeMatrixYukawaBeta(cur, isMssm)
      const k2 = computeMatrixYukawaBeta(addYukawaStates(cur, k1, 0.5 * dt), isMssm)
      const k3 = computeMatrixYukawaBeta(addYukawaStates(cur, k2, 0.5 * dt), isMssm)
      const k4 = computeMatrixYukawaBeta(addYukawaStates(cur, k3, dt), isMssm)
      cur = {
        g1: cur.g1 + (dt / 6) * (k1.g1 + 2 * k2.g1 + 2 * k3.g1 + k4.g1),
        g2: cur.g2 + (dt / 6) * (k1.g2 + 2 * k2.g2 + 2 * k3.g2 + k4.g2),
        g3: cur.g3 + (dt / 6) * (k1.g3 + 2 * k2.g3 + 2 * k3.g3 + k4.g3),
        yu: addScaledMat3(
          cur.yu,
          addMat3(addMat3(k1.yu, scaleRealMat3(k2.yu, 2)), addMat3(scaleRealMat3(k3.yu, 2), k4.yu)),
          dt / 6,
        ),
        yd: addScaledMat3(
          cur.yd,
          addMat3(addMat3(k1.yd, scaleRealMat3(k2.yd, 2)), addMat3(scaleRealMat3(k3.yd, 2), k4.yd)),
          dt / 6,
        ),
        ye: addScaledMat3(
          cur.ye,
          addMat3(addMat3(k1.ye, scaleRealMat3(k2.ye, 2)), addMat3(scaleRealMat3(k3.ye, 2), k4.ye)),
          dt / 6,
        ),
      }
    }
    return cur
  }

  const smAtGutState = integrateRge(
    initialMz,
    EMPIRICAL_ANCHORS.zBosonMassGeV,
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
    500,
    false,
  )
  const smAtMgutDeltaD5 = extractTargetsFromYukawaState(
    'SM at M_GUT (Delta_D = 5, 7.35e15 GeV)',
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
    smAtGutState,
  )

  const smAtSusy = integrateRge(initialMz, EMPIRICAL_ANCHORS.zBosonMassGeV, 1000, 100, false)
  const tanBeta = 10
  const sinBeta = tanBeta / Math.sqrt(1 + tanBeta * tanBeta)
  const cosBeta = 1 / Math.sqrt(1 + tanBeta * tanBeta)
  const mssmStart: YukawaRgeState = {
    g1: smAtSusy.g1,
    g2: smAtSusy.g2,
    g3: smAtSusy.g3,
    yu: scaleRealMat3(smAtSusy.yu, 1 / sinBeta),
    yd: scaleRealMat3(smAtSusy.yd, 1 / cosBeta),
    ye: scaleRealMat3(smAtSusy.ye, 1 / cosBeta),
  }
  const mssmAtGutState = integrateRge(
    mssmStart,
    1000,
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
    450,
    true,
  )
  const mssmTanBeta10AtMgutDeltaD5 = extractTargetsFromYukawaState(
    'MSSM (tan b = 10) at M_GUT (7.35e15 GeV)',
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
    mssmAtGutState,
  )

  return { atMz, smAtMgutDeltaD5, mssmTanBeta10AtMgutDeltaD5 }
}

// =================================================================================================
// PART 1B: 2T = SL(2, 3) & A_4 QUARK + SPIN(10) GEORGI-JARLSKOG & JOINT 14-OBS AUDIT
// =================================================================================================

const A4_SINGLET_P1: Matrix3C = [
  [ONE_C, ZERO_C, ZERO_C],
  [ZERO_C, ZERO_C, ONE_C],
  [ZERO_C, ONE_C, ZERO_C],
]

const A4_SINGLET_P1_DOUBLE_PRIME: Matrix3C = [
  [ZERO_C, ZERO_C, ONE_C],
  [ZERO_C, ONE_C, ZERO_C],
  [ONE_C, ZERO_C, ZERO_C],
]

function buildA4SymmetricTripletMatrix(
  triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
): Matrix3C {
  const [y1, y2, y3] = triplet
  return [
    [scaleC(y1, 2), negC(y3), negC(y2)],
    [negC(y3), scaleC(y2, 2), negC(y1)],
    [negC(y2), negC(y1), scaleC(y3, 2)],
  ]
}

function buildA4AntisymmetricTripletMatrix(
  triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
): Matrix3C {
  const [y1, y2, y3] = triplet
  return [
    [ZERO_C, y3, negC(y2)],
    [negC(y3), ZERO_C, y1],
    [y2, negC(y1), ZERO_C],
  ]
}

function sym2x2(
  triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
  shift: 0 | 1 | 2,
): Matrix2C {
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

function anti2x2(singlet: ComplexNumber): Matrix2C {
  return [
    [ZERO_C, singlet],
    [negC(singlet), ZERO_C],
  ]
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

function doubletColumn(
  doublet: readonly [ComplexNumber, ComplexNumber],
  coupling: number,
): [ComplexNumber, ComplexNumber] {
  return [scaleC(doublet[1], coupling), scaleC(doublet[0], -coupling)]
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

function applyKahlerBlock(
  holomorphic: Matrix3C,
  tau: ComplexNumber,
  kRightDoublet: number,
  kRightThird: number,
  kLeftDoublet: number,
  kLeftThird: number,
): Matrix3C {
  const twoY = 2 * tau.imaginary
  const sr = [
    Math.pow(twoY, 0.5 * kRightDoublet),
    Math.pow(twoY, 0.5 * kRightDoublet),
    Math.pow(twoY, 0.5 * kRightThird),
  ]
  const sc = [
    Math.pow(twoY, 0.5 * kLeftDoublet),
    Math.pow(twoY, 0.5 * kLeftDoublet),
    Math.pow(twoY, 0.5 * kLeftThird),
  ]
  const out = makeZeroMat3()
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      out[row]![col] = scaleC(holomorphic[row]![col]!, sr[row]! * sc[col]!)
    }
  }
  return out
}

export function check2TBlockMatrixCovariance(
  buildMatrix: (forms: ModularForms2T) => Matrix3C,
  repLeftDoublet: 0 | 1 | 2,
  repLeftThird: 0 | 1 | 2,
  repRightDoublet: 0 | 1 | 2,
  repRightThird: 0 | 1 | 2,
  kRightDoublet: number,
  kRightThird: number,
  kLeftDoublet: number,
  kLeftThird: number,
  tau: ComplexNumber,
): { readonly errS: number; readonly errT: number } {
  const f0 = evaluate2TModularForms(tau)
  const fs = evaluate2TModularForms(divC(negC(ONE_C), tau))
  const ft = evaluate2TModularForms(addC(tau, ONE_C))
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
  const expectedS = mulMat3(dR, mulMat3(mulMat3(rsInvBlock, m0), mulMat3(rsInvBlock, dL)))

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

function evaluateEightQuarkObservables(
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

  // Canonical unambiguous 8-observable basis: 4 mass ratios + (|V_us|, |V_cb|, |V_ub|, delta_CKM)
  // Using delta_CKM (not |J_CKM| alone) eliminates the spurious second-quadrant alias delta <-> 180 - delta!
  const relErrors = [
    Math.abs(mUpOverCharm - targets.mUpOverCharm) / targets.mUpOverCharm,
    Math.abs(mCharmOverTop - targets.mCharmOverTop) / targets.mCharmOverTop,
    Math.abs(mDownOverStrange - targets.mDownOverStrange) / targets.mDownOverStrange,
    Math.abs(mStrangeOverBottom - targets.mStrangeOverBottom) / targets.mStrangeOverBottom,
    Math.abs(vUs - targets.vUs) / targets.vUs,
    Math.abs(vCb - targets.vCb) / targets.vCb,
    Math.abs(vUb - targets.vUb) / targets.vUb,
    Math.abs(deltaCkmDegrees - targets.deltaCkmDegrees) / targets.deltaCkmDegrees,
  ]
  const rmsEightObsPct = Math.sqrt(relErrors.reduce((s, r) => s + r * r, 0) / 8) * 100
  const maxEightObsPct = Math.max(...relErrors) * 100

  const sigmas = [
    0.18 * targets.mUpOverCharm,
    0.035 * targets.mCharmOverTop,
    0.10 * targets.mDownOverStrange,
    0.085 * targets.mStrangeOverBottom,
    0.01 * targets.vUs,
    0.02 * targets.vCb,
    0.03 * targets.vUb,
    2.2, // PDG 2024/2026 delta_CKM = 65.4 +- 2.2 deg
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
  for (let idx = 0; idx < 8; idx += 1) {
    chi2EightObs += (diffs[idx]! / sigmas[idx]!) ** 2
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

function nelderMeadMinimize(
  initial: readonly number[],
  steps: readonly number[],
  maxIterations: number,
  objective: (x: readonly number[]) => number,
): { readonly x: number[]; readonly value: number } {
  const dim = initial.length
  const simplex: { x: number[]; fx: number }[] = [{ x: [...initial], fx: objective(initial) }]
  for (let idx = 0; idx < dim; idx += 1) {
    const vertex = [...initial]
    vertex[idx] = vertex[idx]! + steps[idx]!
    simplex.push({ x: vertex, fx: objective(vertex) })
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
          const shrunk = simplex[i]!.x.map((v, j) => best[j]! + 0.5 * (v - best[j]!))
          simplex[i] = { x: shrunk, fx: objective(shrunk) }
        }
      }
    }
  }
  simplex.sort((a, b) => a.fx - b.fx)
  return { x: simplex[0]!.x, value: simplex[0]!.fx }
}

// Holomorphically exact 2T weight-11/10 quark architecture:
//   Q_D ~ 2 (k = -1), Q_3 ~ 1 (k = 0), u_D^c ~ 2' (k = 11), u_3^c ~ 1 (k = 0), d_D^c ~ 2'' (k = 11), d_3^c ~ 1 (k = 0)
//   - (3, 1..2): weight 0 + (-1) = -1 < 0 -> EXACT HOLOMORPHIC ZERO!
//   - (3, 3):    weight 0 -> 1
//   - (1..2, 3): weight 11 -> Y^(11)_{2'} = Y6_1 Y5_2' (up), Y^(11)_2 = Y6_1 Y5_2 (down)
//   - (1..2, 1..2): weight 10 -> Y^(10)_{3,1}, Y^(10)_{3,2} (up & down) + Y^(10)_1 (down antisymmetric)
function buildMu2TWeight1110(forms: ModularForms2T, u1: number, u2: number, u3: number): Matrix3C {
  const b22 = add2x2(sym2x2(forms.y10Triplet1, 1), sym2x2(forms.y10Triplet2, 1), u1, u2)
  const col = doubletColumn(forms.y11Doublet2Prime, u3)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

function buildMd2TWeight1110(
  forms: ModularForms2T,
  d1: number,
  d2: number,
  d3: number,
  d4: number,
): Matrix3C {
  const bSym = add2x2(sym2x2(forms.y10Triplet1, 2), sym2x2(forms.y10Triplet2, 2), d1, d2)
  const b22 = add2x2(bSym, anti2x2(forms.y10Singlet1), 1, d3)
  const col = doubletColumn(forms.y11Doublet2, d4)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

// Classic weight-6/5 2T control (for direct comparison of coupling hierarchy reduction: 5,209x -> 443x / 30-41x within-sector!)
function buildMu2TWeight65Control(forms: ModularForms2T, u1: number, u2: number, u3: number): Matrix3C {
  const b22 = add2x2(sym2x2(forms.y6Triplet1, 1), sym2x2(forms.y6Triplet2, 1), u1, u2)
  const col = doubletColumn(forms.y5Doublet2Prime, u3)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

function buildMd2TWeight65Control(
  forms: ModularForms2T,
  d1: number,
  d2: number,
  d3: number,
  d4: number,
): Matrix3C {
  const bSym = add2x2(sym2x2(forms.y6Triplet1, 2), sym2x2(forms.y6Triplet2, 2), d1, d2)
  const b22 = add2x2(bSym, anti2x2(forms.y6Singlet1), 1, d3)
  const col = doubletColumn(forms.y5Doublet2, d4)
  return [
    [b22[0][0], b22[0][1], col[0]],
    [b22[1][0], b22[1][1], col[1]],
    [ZERO_C, ZERO_C, ONE_C],
  ]
}

type SingletPermIndex = 0 | 1 | 2 | 3 | 4 | 5
const SINGLET_PERMS: readonly {
  readonly label: string
  readonly order: readonly [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2]
}[] = [
  { label: "(1',1'',1)", order: [2, 1, 0] },
  { label: "(1'',1',1)", order: [1, 2, 0] },
  { label: "(1',1,1'')", order: [2, 0, 1] },
  { label: "(1,1',1'')", order: [0, 2, 1] },
  { label: "(1'',1,1')", order: [1, 0, 2] },
  { label: "(1,1'',1')", order: [0, 1, 2] },
]

function tripletRowForSinglet(
  triplet: readonly [ComplexNumber, ComplexNumber, ComplexNumber],
  singletSlot: 0 | 1 | 2,
): [ComplexNumber, ComplexNumber, ComplexNumber] {
  const [y1, y2, y3] = triplet
  if (singletSlot === 0) return [y1, y3, y2]
  if (singletSlot === 1) return [y2, y1, y3]
  return [y3, y2, y1]
}

// =================================================================================================
// SEESAW E2s LEPTON EVALUATOR (DIRECT BRIDGE TO DYNAMICAL & SHARED MODULI)
// =================================================================================================

export interface LeptonSeesawCheck {
  readonly tauLeptonLabel: string
  readonly tauNeutrinoLabel: string
  readonly g2: number
  readonly g3: number
  readonly gD1: number
  readonly gD1Prime: number
  readonly electronOverMuon: number
  readonly muonOverTau: number
  readonly rNu: number
  readonly sinSq12: number
  readonly sinSq13: number
  readonly sinSq23: number
  readonly deltaCpDegrees: number
  readonly sumMnuMeV: number
  readonly rmsSixObsPct: number
  readonly maxSixObsPct: number
  readonly chi2SixObs: number
}

export function evaluateSeesawE2sAtModuli(
  tauLepton: ComplexNumber,
  tauLeptonLabel: string,
  tauNeutrino: ComplexNumber,
  tauNeutrinoLabel: string,
  allowReoptimizeO1 = true,
): LeptonSeesawCheck {
  const fL = evaluate2TModularForms(tauLepton)
  const fNu = evaluate2TModularForms(tauNeutrino)
  const permIndex: SingletPermIndex = 2 // (1', 1, 1'')

  const buildML = (g2: number, g3: number): Matrix3C => {
    const s1 = fL.y4Singlet1
    const s1Cubed = powIntC(s1, 3)
    const perm = SINGLET_PERMS[permIndex]!.order
    const r0 = tripletRowForSinglet(fL.y2Triplet, perm[0])
    const r1 = tripletRowForSinglet(fL.y2Triplet, perm[1])
    const r2 = tripletRowForSinglet(fL.y2Triplet, perm[2])
    const sc0 = s1Cubed
    const sc1 = scaleC(s1, g2)
    const sc2 = complex(g3)
    return [
      [mulC(sc0, r0[0]), mulC(sc0, r0[1]), mulC(sc0, r0[2])],
      [mulC(sc1, r1[0]), mulC(sc1, r1[1]), mulC(sc1, r1[2])],
      [mulC(sc2, r2[0]), mulC(sc2, r2[1]), mulC(sc2, r2[2])],
    ]
  }

  const mL0 = buildML(1, 1)
  const d0 = svd3x3RightUnitary(mL0)
  const [s0, s1, s2] = d0.singularValues
  const tgt = EMPIRICAL_ANCHORS.leptonTargets
  const g2 = Math.max(0.25, Math.min(4.0, (s0 / s1) / tgt.electronOverMuon))
  const g3 = Math.max(0.25, Math.min(4.0, (s0 / s2) / (tgt.electronOverMuon * tgt.muonOverTau)))

  const evalWithParams = (pG2: number, pG3: number, gD1: number, gD1p: number): LeptonSeesawCheck => {
    const mL = buildML(pG2, pG3)
    const diagL = svd3x3RightUnitary(mL)
    const [mE, mMu, mTau] = diagL.singularValues

    const mD = addMat3(
      buildA4SymmetricTripletMatrix(fNu.y4Triplet),
      addMat3(
        scaleMat3(A4_SINGLET_P1, scaleC(fNu.y4Singlet1, gD1)),
        scaleMat3(A4_SINGLET_P1_DOUBLE_PRIME, scaleC(fNu.y4Singlet1Prime, gD1p)),
      ),
    )
    const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(mD), A4_SINGLET_P1), mD), -1)
    const diagNu = hermitianEigen3x3(mulMat3(daggerMat3(mNu), mNu))
    const rawPmns = mulMat3(daggerMat3(diagL.rightUnitary), diagNu.unitary)

    const uE2Sq = normSqC(rawPmns[0][1])
    const uE3Sq = normSqC(rawPmns[0][2])
    const uMu1Sq = normSqC(rawPmns[1][0])
    const uMu3Sq = normSqC(rawPmns[1][2])
    const c13Sq = Math.max(1e-15, 1 - uE3Sq)
    const sinSq13 = uE3Sq
    const sinSq12 = uE2Sq / c13Sq
    const sinSq23 = uMu3Sq / c13Sq

    const m1Sq = Math.max(0, diagNu.eigenvalues[0])
    const m2Sq = Math.max(0, diagNu.eigenvalues[1])
    const m3Sq = Math.max(0, diagNu.eigenvalues[2])
    const rNu = (m2Sq - m1Sq) / Math.max(1e-30, m3Sq - m1Sq)

    const jCp = mulC(
      mulC(rawPmns[0][0], rawPmns[1][1]),
      mulC(conjC(rawPmns[0][1]), conjC(rawPmns[1][0])),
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
    let deltaDeg = (Math.atan2(sinDelta, cosDelta) * 180) / Math.PI
    if (deltaDeg < 0) deltaDeg += 360

    const massScaleEv = Math.sqrt(tgt.deltaM31SquaredNormalEv2 / Math.max(1e-30, m3Sq - m1Sq))
    const sumMnuMeV = (Math.sqrt(m1Sq) + Math.sqrt(m2Sq) + Math.sqrt(m3Sq)) * massScaleEv * 1000

    const electronOverMuon = mE / mMu
    const muonOverTau = mMu / mTau
    const rels = [
      Math.abs(electronOverMuon - tgt.electronOverMuon) / tgt.electronOverMuon,
      Math.abs(muonOverTau - tgt.muonOverTau) / tgt.muonOverTau,
      Math.abs(rNu - tgt.rNuNormal) / tgt.rNuNormal,
      Math.abs(sinSq12 - tgt.sinSquaredTheta12) / tgt.sinSquaredTheta12,
      Math.abs(sinSq13 - tgt.sinSquaredTheta13) / tgt.sinSquaredTheta13,
      Math.abs(sinSq23 - tgt.sinSquaredTheta23) / tgt.sinSquaredTheta23,
    ]
    const rmsSixObsPct = Math.sqrt(rels.reduce((s, r) => s + r * r, 0) / 6) * 100
    const maxSixObsPct = Math.max(...rels) * 100
    const chi2SixObs =
      ((electronOverMuon - tgt.electronOverMuon) / (0.01 * tgt.electronOverMuon)) ** 2 +
      ((muonOverTau - tgt.muonOverTau) / (0.01 * tgt.muonOverTau)) ** 2 +
      ((rNu - tgt.rNuNormal) / 0.0008) ** 2 +
      ((sinSq12 - tgt.sinSquaredTheta12) / 0.013) ** 2 +
      ((sinSq13 - tgt.sinSquaredTheta13) / 0.0007) ** 2 +
      ((sinSq23 - tgt.sinSquaredTheta23) / 0.021) ** 2

    return {
      tauLeptonLabel,
      tauNeutrinoLabel,
      g2: pG2,
      g3: pG3,
      gD1,
      gD1Prime: gD1p,
      electronOverMuon,
      muonOverTau,
      rNu,
      sinSq12,
      sinSq13,
      sinSq23,
      deltaCpDegrees: deltaDeg,
      sumMnuMeV,
      rmsSixObsPct,
      maxSixObsPct,
      chi2SixObs,
    }
  }

  let gD1 = 2.3711
  let gD1Prime = 0.5127
  if (allowReoptimizeO1) {
    const opt = nelderMeadMinimize([gD1, gD1Prime], [0.25, 0.15], 500, (p) => {
      if (Math.abs(p[0]!) < 0.25 || Math.abs(p[0]!) > 4.0 || Math.abs(p[1]!) < 0.25 || Math.abs(p[1]!) > 4.0) {
        return 1e6 + Math.abs(p[0]!) + Math.abs(p[1]!)
      }
      return evalWithParams(g2, g3, p[0]!, p[1]!).chi2SixObs
    })
    gD1 = opt.x[0]!
    gD1Prime = opt.x[1]!
  }
  return evalWithParams(g2, g3, gD1, gD1Prime)
}

// =================================================================================================
// PART 1 MAIN RUNNER: QUARK + LEPTON UNIFICATION ACROSS PARAMETER TIERS & MODULI
// =================================================================================================

export interface QuarkFitTierRow {
  readonly tierLabel: string
  readonly architectureName: string
  readonly targetScaleLabel: string
  readonly tauUpLabel: string
  readonly tauDownLabel: string
  readonly parameterCountPq: number
  readonly strictlyO1Bounded: boolean
  readonly withinUpSpread: number
  readonly withinDownSpread: number
  readonly globalSpreadMaxOverMin: number
  readonly couplingSummary: string
  readonly observables: QuarkObservables8
  readonly muSCovErr: number
  readonly muTCovErr: number
  readonly mdSCovErr: number
  readonly mdTCovErr: number
  readonly sl2zObsInvarianceErr: number
}

export interface JointFourteenObservableSummary {
  readonly label: string
  readonly tauSharedLabel: string
  readonly tauNeutrinoLabel: string
  readonly leptonCheck: LeptonSeesawCheck
  readonly quarkCheck: QuarkFitTierRow
  readonly totalParameters: number
  readonly totalObservables: number
  readonly degreesOfFreedom: number
  readonly jointChi2: number
  readonly jointChi2PerDof: number
  readonly jointRmsPct: number
}

export interface Spin10GeorgiJarlskogAudit {
  readonly smAtMgutBottomOverTau: number
  readonly smAtMgutMuonOverStrange: number
  readonly smAtMgutDownOverElectron: number
  readonly smAtMgutDetRatio: number
  readonly mssmAtMgutBottomOverTau: number
  readonly mssmAtMgutMuonOverStrange: number
  readonly mssmAtMgutDownOverElectron: number
  readonly mssmAtMgutDetRatio: number
  readonly exactClebsch10Plus126DownLeptonTest: {
    readonly tauLabel: string
    readonly m10And126CouplingSummary: string
    readonly electronOverMuon: number
    readonly muonOverTau: number
    readonly downOverStrange: number
    readonly strangeOverBottom: number
    readonly bottomOverTau: number
    readonly muonOverStrange: number
    readonly downOverElectron: number
    readonly jointDownLeptonRmsPct: number
  }
}

export interface QuarkSpin10UnificationResult {
  readonly doubleCover2TAudit: DoubleCover2TAudit
  readonly runningTargets: ReturnType<typeof computeRunningFlavorTargets>
  readonly boundaryCpWallTestAtTauL: {
    readonly tauLabel: string
    readonly maxJarlskogAcrossAll2TAndA4RealModels: number
    readonly boundaryCpConservedIdentically: boolean
  }
  readonly intrinsicTripletNormRatioAtTauDsM2: number
  readonly tierRows: readonly QuarkFitTierRow[]
  readonly exactRationalZ16Best: QuarkFitTierRow
  readonly jointFourteenObservableRows: readonly JointFourteenObservableSummary[]
  readonly georgiJarlskogAudit: Spin10GeorgiJarlskogAudit
  readonly unconstrainedWt65Control: QuarkFitTierRow
}

function clampMagnitude(value: number, minMag: number, maxMag: number): number {
  const sign = value < 0 ? -1 : 1
  const mag = Math.abs(value)
  if (mag < minMag) return sign * minMag
  if (mag > maxMag) return sign * maxMag
  return value
}

function makeQuarkObjective(
  evalPair: (params: readonly number[]) => { readonly mu: Matrix3C; readonly md: Matrix3C },
  targets: RunningFlavorTargets,
  strictlyO1: boolean,
  minMag = 0.25,
  maxMag = 4.0,
): (params: readonly number[]) => number {
  return (params: readonly number[]): number => {
    let penalty = 0
    const effective = strictlyO1
      ? params.map((val) => {
          const mag = Math.abs(val)
          if (mag > maxMag) penalty += 1e8 * (mag - maxMag) * (mag - maxMag)
          if (mag < minMag) penalty += 1e8 * (minMag - mag) * (minMag - mag)
          return clampMagnitude(val, minMag, maxMag)
        })
      : params
    const { mu, md } = evalPair(effective)
    const obs = evaluateEightQuarkObservables(mu, md, targets)
    if (!obs) return 1e9 + penalty
    return obs.chi2EightObs + penalty
  }
}

export function runQuarkSpin10UnificationLab(
  dynamicalTauM2Ds: ComplexNumber,
  dynamicalTauM3Ds: ComplexNumber,
  dynamicalTauM1Ads: ComplexNumber,
  dynamicalTauArc1N24: ComplexNumber,
): QuarkSpin10UnificationResult {
  const doubleCover2TAudit = auditDoubleCover2TAndModularIdentities()
  const runningTargets = computeRunningFlavorTargets()
  const gutTargets = runningTargets.smAtMgutDeltaD5

  // Native Z[zeta_72] moduli (canonical right-half mirror of omega = 1/2 + i sqrt(3)/2)
  const tauL = addC(OMEGA_C, complex(0, 1 / 108))
  const tauNuR2 = addC(IMAGINARY_I, complex(Math.SQRT1_2 / 12, Math.SQRT1_2 / 12))
  const tauZ36_130Deg_96 = addC(
    OMEGA_PLUS_C,
    complex(Math.cos((13 * Math.PI) / 18) / 96, Math.sin((13 * Math.PI) / 18) / 96),
  ) // Exact 130 deg ray in Z[zeta_36] c Z[zeta_72], matching dynamical SUGRA ray 130.1 deg!
  const tauZ72_48 = addC(OMEGA_PLUS_C, complex(-Math.SQRT1_2 / 48, Math.SQRT1_2 / 48))
  const tauZ72_72 = addC(OMEGA_PLUS_C, complex(-Math.SQRT1_2 / 72, Math.SQRT1_2 / 72))
  const tauZ72_96 = addC(OMEGA_PLUS_C, complex(-Math.SQRT1_2 / 96, Math.SQRT1_2 / 96))

  // Measure exact intrinsic triplet norm ratio |Y^(10)_{3,2}| / |Y^(10)_{3,1}| = |Y4_1'| / |Y4_1| at tau_dS(m=2,n=0)
  const fTauM2 = evaluate2TModularForms(dynamicalTauM2Ds)
  const intrinsicTripletNormRatioAtTauDsM2 =
    absC(fTauM2.y4Singlet1Prime) / Math.max(absC(fTauM2.y4Singlet1), 1e-30)

  // 1. Exact algebraic boundary CP wall at Re(tau) = -1/2 (omega + i/108)
  const fTauL = evaluate2TModularForms(tauL)
  let maxJAtBoundary = 0
  for (const c of [
    [1, 1, 1, 1, 1, 1, 1],
    [-2.5, 0.4, -3.0, -1.5, 0.12, -0.07, -2.0],
    [-29.7, 0.725, -4.98, -1.92, 0.117, -0.067, -2.0],
  ] as const) {
    const muA = applyKahlerBlock(buildMu2TWeight1110(fTauL, c[0], c[1], c[2]), tauL, 11, 0, -1, 0)
    const mdA = applyKahlerBlock(buildMd2TWeight1110(fTauL, c[3], c[4], c[5], c[6]), tauL, 11, 0, -1, 0)
    const obsA = evaluateEightQuarkObservables(muA, mdA, gutTargets)
    if (obsA) maxJAtBoundary = Math.max(maxJAtBoundary, obsA.jarlskogAbs)

    const muB = applyKahlerBlock(buildMu2TWeight65Control(fTauL, c[0], c[1], c[2]), tauL, 5, 0, 1, 0)
    const mdB = applyKahlerBlock(buildMd2TWeight65Control(fTauL, c[3], c[4], c[5], c[6]), tauL, 5, 0, 1, 0)
    const obsB = evaluateEightQuarkObservables(muB, mdB, gutTargets)
    if (obsB) maxJAtBoundary = Math.max(maxJAtBoundary, obsB.jarlskogAbs)
  }

  // Helper to build and certify any 2T quark row (exact S, T covariance + SL(2, Z) observable invariance)
  const certify2TRow = (
    tierLabel: string,
    architectureName: string,
    tau: ComplexNumber,
    tauLabel: string,
    pCount: number,
    strictlyO1Target: boolean,
    params: readonly [number, number, number, number, number, number, number],
    buildMuHol: (fm: ModularForms2T) => Matrix3C,
    buildMdHol: (fm: ModularForms2T) => Matrix3C,
    kMu: readonly [number, number, number, number],
    kMd: readonly [number, number, number, number],
    targets: RunningFlavorTargets,
    customCouplingSummary?: string,
  ): QuarkFitTierRow => {
    const evalAt = (t: ComplexNumber): QuarkObservables8 => {
      const fm = evaluate2TModularForms(t)
      const mu = applyKahlerBlock(buildMuHol(fm), t, kMu[0], kMu[1], kMu[2], kMu[3])
      const md = applyKahlerBlock(buildMdHol(fm), t, kMd[0], kMd[1], kMd[2], kMd[3])
      const res = evaluateEightQuarkObservables(mu, md, targets)
      if (!res) throw new Error(`Degenerate quark spectrum in ${tierLabel}`)
      return res
    }
    const obs = evalAt(tau)
    const obsS = evalAt(divC(negC(ONE_C), tau))
    const obsT = evalAt(addC(tau, ONE_C))
    const relObsDiff = (other: QuarkObservables8): number =>
      Math.max(
        Math.abs(other.mUpOverCharm - obs.mUpOverCharm) / Math.max(obs.mUpOverCharm, targets.mUpOverCharm),
        Math.abs(other.mCharmOverTop - obs.mCharmOverTop) / Math.max(obs.mCharmOverTop, targets.mCharmOverTop),
        Math.abs(other.mDownOverStrange - obs.mDownOverStrange) /
          Math.max(obs.mDownOverStrange, targets.mDownOverStrange),
        Math.abs(other.mStrangeOverBottom - obs.mStrangeOverBottom) /
          Math.max(obs.mStrangeOverBottom, targets.mStrangeOverBottom),
        Math.abs(other.vUs - obs.vUs) / Math.max(obs.vUs, targets.vUs),
        Math.abs(other.vCb - obs.vCb) / Math.max(obs.vCb, targets.vCb),
        Math.abs(other.vUb - obs.vUb) / Math.max(obs.vUb, targets.vUb),
        Math.abs(other.jarlskogAbs - obs.jarlskogAbs) / Math.max(obs.jarlskogAbs, targets.jarlskogQuark),
      )

    const covU = check2TBlockMatrixCovariance(buildMuHol, 0, 0, 1, 0, kMu[0], kMu[1], kMu[2], kMu[3], tau)
    const covD = check2TBlockMatrixCovariance(buildMdHol, 0, 0, 2, 0, kMd[0], kMd[1], kMd[2], kMd[3], tau)
    const uMags = [1, Math.abs(params[0]), Math.abs(params[1]), Math.abs(params[2])]
    const dMags = [1, Math.abs(params[3]), Math.abs(params[4]), Math.abs(params[5]), Math.abs(params[6])]
    const allMags = [...uMags, ...dMags]
    const uSpread = Math.max(...uMags) / Math.max(Math.min(...uMags), 1e-30)
    const dSpread = Math.max(...dMags) / Math.max(Math.min(...dMags), 1e-30)
    const gSpread = Math.max(...allMags) / Math.max(Math.min(...allMags), 1e-30)

    return {
      tierLabel,
      architectureName,
      targetScaleLabel: targets.scaleLabel,
      tauUpLabel: tauLabel,
      tauDownLabel: tauLabel,
      parameterCountPq: pCount,
      strictlyO1Bounded:
        strictlyO1Target && Math.max(...allMags) <= 4.02 && Math.min(...allMags) >= 0.248,
      withinUpSpread: uSpread,
      withinDownSpread: dSpread,
      globalSpreadMaxOverMin: gSpread,
      couplingSummary: customCouplingSummary ?? params.map((v) => v.toFixed(4)).join(', '),
      observables: obs,
      muSCovErr: covU.errS,
      muTCovErr: covU.errT,
      mdSCovErr: covD.errS,
      mdTCovErr: covD.errT,
      sl2zObsInvarianceErr: Math.max(relObsDiff(obsS), relObsDiff(obsT)),
    }
  }

  const tierRows: QuarkFitTierRow[] = []

  // Helper to optimize weight-11/10 2T architecture across parameter tiers p_q = 0, 2, 4, 6, 7
  const fitWt1110 = (
    tierLabel: string,
    tau: ComplexNumber,
    tauLabel: string,
    pCount: 0 | 2 | 4 | 6 | 7,
    strictlyO1: boolean,
    targets: RunningFlavorTargets,
  ): { readonly row: QuarkFitTierRow; readonly params: [number, number, number, number, number, number, number] } => {
    const f = evaluate2TModularForms(tau)
    if (pCount === 0) {
      let bestSigns: [number, number, number, number, number, number, number] = [-1, 1, -1, -1, 1, -1, -1]
      let bestRms = Number.POSITIVE_INFINITY
      for (const s0 of [-1, 1]) {
        for (const s1 of [-1, 1]) {
          for (const s2 of [-1, 1]) {
            for (const s3 of [-1, 1]) {
              const p: [number, number, number, number, number, number, number] = [s0, s1, s2, s3, s1, s0, s2]
              const mu = applyKahlerBlock(buildMu2TWeight1110(f, p[0], p[1], p[2]), tau, 11, 0, -1, 0)
              const md = applyKahlerBlock(buildMd2TWeight1110(f, p[3], p[4], p[5], p[6]), tau, 11, 0, -1, 0)
              const o = evaluateEightQuarkObservables(mu, md, targets)
              if (o && o.rmsEightObsPct < bestRms) {
                bestRms = o.rmsEightObsPct
                bestSigns = p
              }
            }
          }
        }
      }
      const row = certify2TRow(
        tierLabel,
        '2T Exact-Zero Weight-11/10 (k_QD=-1, k_uD=k_dD=11)',
        tau,
        tauLabel,
        0,
        true,
        bestSigns,
        (fm) => buildMu2TWeight1110(fm, bestSigns[0], bestSigns[1], bestSigns[2]),
        (fm) => buildMd2TWeight1110(fm, bestSigns[3], bestSigns[4], bestSigns[5], bestSigns[6]),
        [11, 0, -1, 0],
        [11, 0, -1, 0],
        targets,
      )
      return { row, params: bestSigns }
    }

    const unpack = (x: readonly number[]): [number, number, number, number, number, number, number] => {
      if (pCount === 2) return [x[0]!, 1.0, -1.0, x[1]!, 1.0, -1.0, -1.0]
      if (pCount === 4) return [x[0]!, x[1]!, -2.0, x[2]!, x[3]!, -x[3]!, -2.0]
      if (pCount === 6) return [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!, -2.0]
      return [x[0]!, x[1]!, x[2]!, x[3]!, x[4]!, x[5]!, x[6]!]
    }

    const obj = makeQuarkObjective(
      (x) => {
        const p = unpack(x)
        return {
          mu: applyKahlerBlock(buildMu2TWeight1110(f, p[0], p[1], p[2]), tau, 11, 0, -1, 0),
          md: applyKahlerBlock(buildMd2TWeight1110(f, p[3], p[4], p[5], p[6]), tau, 11, 0, -1, 0),
        }
      },
      targets,
      strictlyO1,
      0.25,
      4.0,
    )

    const starts: number[][] =
      pCount === 2
        ? [
            [3.5, 1.5],
            [-3.5, -1.5],
            [2.0, -1.0],
          ]
        : pCount === 4
          ? [
              [3.9, -0.35, 1.7, 0.25],
              [-3.5, 0.4, -1.5, 0.25],
              [3.5, -0.4, 1.5, -0.25],
            ]
          : pCount === 6
            ? strictlyO1
              ? [
                  [3.9, -0.25, -3.5, 1.7, 0.25, -0.25],
                  [-3.9, 0.25, -3.5, -1.5, 0.25, -0.25],
                ]
              : [
                  [20.96, -0.608, -4.18, 1.71, 0.118, -0.068],
                  [47.95, -0.923, -4.27, 3.87, 0.176, -0.101],
                  [4.74, -0.287, -3.97, 0.395, 0.059, -0.034],
                ]
            : strictlyO1
              ? [
                  [3.9, -0.25, -3.5, 1.7, 0.25, -0.25, 2.0],
                  [-3.9, 0.25, -3.5, -1.5, 0.25, -0.25, -2.0],
                ]
              : [
                  [20.96, -0.608, -4.18, 1.71, 0.118, -0.068, 2.01],
                  [47.95, -0.923, -4.27, 3.87, 0.176, -0.101, 3.00],
                  [4.74, -0.287, -3.97, 0.395, 0.059, -0.034, 0.99],
                  [15.02, -0.515, -4.14, 1.23, 0.100, -0.057, 1.69],
                  [27.49, -0.698, -4.21, 2.23, 0.133, -0.077, 2.27],
                ]

    let bestVal = Number.POSITIVE_INFINITY
    let bestP: [number, number, number, number, number, number, number] = unpack(starts[0]!)
    for (const st of starts) {
      const r1 = nelderMeadMinimize(st, st.map((v) => Math.max(Math.abs(v) * 0.2, 0.03)), 2800, obj)
      const r2 = nelderMeadMinimize(r1.x, r1.x.map((v) => Math.max(Math.abs(v) * 0.03, 1e-4)), 3200, obj)
      if (r2.value < bestVal) {
        bestVal = r2.value
        const raw = unpack(r2.x)
        bestP = strictlyO1
          ? (raw.map((v) => clampMagnitude(v, 0.25, 4.0)) as [
              number,
              number,
              number,
              number,
              number,
              number,
              number,
            ])
          : raw
      }
    }

    const row = certify2TRow(
      tierLabel,
      '2T Exact-Zero Weight-11/10 (k_QD=-1, k_uD=k_dD=11)',
      tau,
      tauLabel,
      pCount,
      strictlyO1,
      bestP,
      (fm) => buildMu2TWeight1110(fm, bestP[0], bestP[1], bestP[2]),
      (fm) => buildMd2TWeight1110(fm, bestP[3], bestP[4], bestP[5], bestP[6]),
      [11, 0, -1, 0],
      [11, 0, -1, 0],
      targets,
    )
    return { row, params: bestP }
  }

  // Tier p_q = 0, 2, 4, 6 (strictly O(1) wall audit) at dynamical tau_dS(m=2, n=0)
  const tauM2Label = `tau_dS(m=2,n=0) = ${dynamicalTauM2Ds.real.toFixed(5)} + ${dynamicalTauM2Ds.imaginary.toFixed(5)}i`
  const tauM3Label = `tau_dS(m=3,n=0) = ${dynamicalTauM3Ds.real.toFixed(5)} + ${dynamicalTauM3Ds.imaginary.toFixed(5)}i`
  const tauM1Label = `tau_AdS(m=1,n=0) = ${dynamicalTauM1Ads.real.toFixed(5)} + ${dynamicalTauM1Ads.imaginary.toFixed(5)}i`

  tierRows.push(fitWt1110('p_q = 0 (zero continuous couplings, signs +-1)', dynamicalTauM2Ds, tauM2Label, 0, true, gutTargets).row)
  tierRows.push(fitWt1110('p_q = 2 (strictly O(1) wall check)', dynamicalTauM2Ds, tauM2Label, 2, true, gutTargets).row)
  tierRows.push(fitWt1110('p_q = 4 (strictly O(1) wall check)', dynamicalTauM2Ds, tauM2Label, 4, true, gutTargets).row)
  tierRows.push(fitWt1110('p_q = 6 (strictly O(1) [0.25, 4] wall check)', dynamicalTauM2Ds, tauM2Label, 6, true, gutTargets).row)

  // Tier p_q = 6 & p_q = 7 (moderate ~16-52x within-sector band forced by |Y4_1'/Y4_1| = 28.4!) at dynamical & Z[zeta_72] moduli
  const resM2P6 = fitWt1110('p_q = 6 (Dynamical tau_dS(2,0), natural Y4_1/Y4_1\' band)', dynamicalTauM2Ds, tauM2Label, 6, false, gutTargets)
  const resM2P7 = fitWt1110('p_q = 7 (Dynamical tau_dS(2,0), first-quadrant CKM fit)', dynamicalTauM2Ds, tauM2Label, 7, false, gutTargets)
  const resM3P7 = fitWt1110('p_q = 7 (Dynamical tau_dS(3,0), first-quadrant CKM fit)', dynamicalTauM3Ds, tauM3Label, 7, false, gutTargets)
  const resM1P7 = fitWt1110('p_q = 7 (Dynamical tau_AdS(1,0), tightest 16.5-30x spread)', dynamicalTauM1Ads, tauM1Label, 7, false, gutTargets)
  const resZ36_130_96 = fitWt1110('p_q = 7 (Native Z[zeta_36] 130-deg ray omega+e^{13i*pi/18}/96)', tauZ36_130Deg_96, 'omega + e^{i 13pi/18}/96 (130 deg)', 7, false, gutTargets)
  const resZ72_48 = fitWt1110('p_q = 7 (Native Z[zeta_72] 135-deg ray omega+(-1+i)/(48*sqrt2))', tauZ72_48, 'omega + (-1+i)/(48*sqrt2) (135 deg)', 7, false, gutTargets)
  const resZ72_72 = fitWt1110('p_q = 7 (Native Z[zeta_72] 135-deg ray omega+(-1+i)/(72*sqrt2))', tauZ72_72, 'omega + (-1+i)/(72*sqrt2) (135 deg)', 7, false, gutTargets)
  const resZ72_96 = fitWt1110('p_q = 7 (Native Z[zeta_72] 135-deg ray omega+(-1+i)/(96*sqrt2))', tauZ72_96, 'omega + (-1+i)/(96*sqrt2) (135 deg)', 7, false, gutTargets)

  tierRows.push(resM2P6.row, resM2P7.row, resM3P7.row, resM1P7.row, resZ36_130_96.row, resZ72_48.row, resZ72_72.row, resZ72_96.row)

  // Also test exact Round 2 dual moduli (tau_u = tau_l = omega+i/108, tau_d = tau_nu = i+(1+i)/(12*sqrt2)) in A_4 Q ~ 3
  {
    const fNu = evaluate2TModularForms(tauNuR2)
    const buildMuA4 = (fm: ModularForms2T, g0: number, g1: number, perm: SingletPermIndex): Matrix3C => {
      const order = SINGLET_PERMS[perm]!.order
      const r0 = tripletRowForSinglet(fm.y2Triplet, order[0])
      const r1 = tripletRowForSinglet(fm.y2Triplet, order[1])
      const r2 = tripletRowForSinglet(fm.y2Triplet, order[2])
      const s0 = scaleC(powIntC(fm.y4Singlet1, 4), g0)
      const s1 = scaleC(powIntC(fm.y4Singlet1, 2), g1)
      return [
        [mulC(s0, r0[0]), mulC(s0, r0[1]), mulC(s0, r0[2])],
        [mulC(s1, r1[0]), mulC(s1, r1[1]), mulC(s1, r1[2])],
        [r2[0], r2[1], r2[2]],
      ]
    }
    const applyKahlerA4Rows = (mHol: Matrix3C, tau: ComplexNumber): Matrix3C => {
      const twoY = 2 * tau.imaginary
      const s0 = Math.pow(twoY, 9)
      const s1 = Math.pow(twoY, 5)
      const s2 = twoY
      return [
        [scaleC(mHol[0][0], s0), scaleC(mHol[0][1], s0), scaleC(mHol[0][2], s0)],
        [scaleC(mHol[1][0], s1), scaleC(mHol[1][1], s1), scaleC(mHol[1][2], s1)],
        [scaleC(mHol[2][0], s2), scaleC(mHol[2][1], s2), scaleC(mHol[2][2], s2)],
      ]
    }
    const buildMdA4 = (fm: ModularForms2T, cA: number, c1: number, c1p: number): Matrix3C => {
      let m = buildA4SymmetricTripletMatrix(fm.y4Triplet)
      m = addScaledMat3(m, buildA4AntisymmetricTripletMatrix(fm.y4Triplet), cA)
      m = addMat3(m, scaleMat3(A4_SINGLET_P1, scaleC(fm.y4Singlet1, c1)))
      m = addMat3(m, scaleMat3(A4_SINGLET_P1_DOUBLE_PRIME, scaleC(fm.y4Singlet1Prime, c1p)))
      return m
    }
    const objDual = makeQuarkObjective(
      (p) => ({
        mu: applyKahlerA4Rows(buildMuA4(fTauL, p[0]!, p[1]!, 4), tauL),
        md: buildMdA4(fNu, p[2]!, p[3]!, p[4]!),
      }),
      gutTargets,
      true,
      0.25,
      4.0,
    )
    const rDual = nelderMeadMinimize([1.0, 1.0, 0.5, 1.5, -1.0], [0.4, 0.4, 0.4, 0.4, 0.4], 1500, objDual)
    const rDualClamped = rDual.x.map((v) => clampMagnitude(v, 0.25, 4.0))
    const evalDualObs = (tu: ComplexNumber, td: ComplexNumber): QuarkObservables8 => {
      const fu = evaluate2TModularForms(tu)
      const fd = evaluate2TModularForms(td)
      return evaluateEightQuarkObservables(
        applyKahlerA4Rows(buildMuA4(fu, rDualClamped[0]!, rDualClamped[1]!, 4), tu),
        buildMdA4(fd, rDualClamped[2]!, rDualClamped[3]!, rDualClamped[4]!),
        gutTargets,
      )!
    }
    const oD = evalDualObs(tauL, tauNuR2)
    const oDS = evalDualObs(divC(negC(ONE_C), tauL), divC(negC(ONE_C), tauNuR2))
    const oDT = evalDualObs(addC(tauL, ONE_C), addC(tauNuR2, ONE_C))
    const dDiff = (other: QuarkObservables8) =>
      Math.max(
        Math.abs(other.mUpOverCharm - oD.mUpOverCharm) / Math.max(oD.mUpOverCharm, gutTargets.mUpOverCharm),
        Math.abs(other.mCharmOverTop - oD.mCharmOverTop) / Math.max(oD.mCharmOverTop, gutTargets.mCharmOverTop),
        Math.abs(other.mDownOverStrange - oD.mDownOverStrange) /
          Math.max(oD.mDownOverStrange, gutTargets.mDownOverStrange),
        Math.abs(other.mStrangeOverBottom - oD.mStrangeOverBottom) /
          Math.max(oD.mStrangeOverBottom, gutTargets.mStrangeOverBottom),
        Math.abs(other.vUs - oD.vUs) / Math.max(oD.vUs, gutTargets.vUs),
        Math.abs(other.vCb - oD.vCb) / Math.max(oD.vCb, gutTargets.vCb),
        Math.abs(other.vUb - oD.vUb) / Math.max(oD.vUb, gutTargets.vUb),
        Math.abs(other.jarlskogAbs - oD.jarlskogAbs) / Math.max(oD.jarlskogAbs, gutTargets.jarlskogQuark),
      )
    const r3s = rho3S()
    const r3t = rho3T()
    const md0 = buildMdA4(fNu, rDualClamped[2]!, rDualClamped[3]!, rDualClamped[4]!)
    const mdS = buildMdA4(evaluate2TModularForms(divC(negC(ONE_C), tauNuR2)), rDualClamped[2]!, rDualClamped[3]!, rDualClamped[4]!)
    const mdT = buildMdA4(evaluate2TModularForms(addC(tauNuR2, ONE_C)), rDualClamped[2]!, rDualClamped[3]!, rDualClamped[4]!)
    const mu0 = buildMuA4(fTauL, rDualClamped[0]!, rDualClamped[1]!, 4)
    const muS = buildMuA4(evaluate2TModularForms(divC(negC(ONE_C), tauL)), rDualClamped[0]!, rDualClamped[1]!, 4)
    const muT = buildMuA4(evaluate2TModularForms(addC(tauL, ONE_C)), rDualClamped[0]!, rDualClamped[1]!, 4)
    const dMuS = diag3C(powIntC(tauL, 18), powIntC(tauL, 10), powIntC(tauL, 2))
    const dMuT = diag3C(conjC(OMEGA_C), ONE_C, OMEGA_C)
    const uMags = [1, Math.abs(rDualClamped[0]!), Math.abs(rDualClamped[1]!)]
    const dMags = [1, Math.abs(rDualClamped[2]!), Math.abs(rDualClamped[3]!), Math.abs(rDualClamped[4]!)]
    tierRows.push({
      tierLabel: 'p_q = 5 (Round 2 EXACT dual tau_l, tau_nu in A_4: down-quark wall)',
      architectureName: "A_4 Dual-Modulus (Q~3, u^c~(1'',1,1') at tau_l; d^c~3 at tau_nu)",
      targetScaleLabel: gutTargets.scaleLabel,
      tauUpLabel: 'omega + i/108 (exact R2 tau_l)',
      tauDownLabel: 'i + (1+i)/(12*sqrt2) (exact R2 tau_nu)',
      parameterCountPq: 5,
      strictlyO1Bounded: Math.max(...uMags, ...dMags) <= 4.02 && Math.min(...uMags, ...dMags) >= 0.248,
      withinUpSpread: Math.max(...uMags) / Math.min(...uMags),
      withinDownSpread: Math.max(...dMags) / Math.min(...dMags),
      globalSpreadMaxOverMin: Math.max(...uMags, ...dMags) / Math.min(...uMags, ...dMags),
      couplingSummary: rDualClamped.map((v) => v.toFixed(4)).join(', '),
      observables: oD,
      muSCovErr: relativeDiffMat3(mulMat3(muS, r3s), mulMat3(dMuS, mu0)),
      muTCovErr: relativeDiffMat3(mulMat3(mulMat3(dMuT, muT), r3t), mu0),
      mdSCovErr: relativeDiffMat3(mulMat3(mulMat3(transposeMat3(r3s), mdS), r3s), scaleMat3(md0, powIntC(tauNuR2, 4))),
      mdTCovErr: relativeDiffMat3(mulMat3(mulMat3(transposeMat3(r3t), mdT), r3t), md0),
      sl2zObsInvarianceErr: Math.max(dDiff(oDS), dDiff(oDT)),
    })
  }

  // Exact Z[1/6] rational quantization test on best native Z[zeta_36] c Z[zeta_72] 130-deg point (denominators dividing 36)
  const formatZ16 = (val: number, denom = 36): string => {
    const num = Math.round(val * denom)
    const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
    const g = gcd(num, denom)
    return g === denom ? `${num / denom}` : `${num / g}/${denom / g}`
  }
  const qParams = resZ36_130_96.params.map((v) => Math.round(v * 36) / 36) as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ]
  const exactRationalZ16Best = certify2TRow(
    'Pure Z[1/6] Rational (0 cont., denom | 36) at omega+e^{i 13pi/18}/96',
    '2T Weight-11/10 (pure Z[1/6] rational couplings)',
    tauZ36_130Deg_96,
    'omega + e^{i 13pi/18}/96 (130 deg)',
    0,
    false,
    qParams,
    (fm) => buildMu2TWeight1110(fm, qParams[0], qParams[1], qParams[2]),
    (fm) => buildMd2TWeight1110(fm, qParams[3], qParams[4], qParams[5], qParams[6]),
    [11, 0, -1, 0],
    [11, 0, -1, 0],
    gutTargets,
    qParams.map((v) => formatZ16(v, 36)).join(', '),
  )

  // Classic weight-6/5 unconstrained control (first-quadrant CKM, exposes massive hierarchy reduction of wt-11/10!)
  const fCtl = evaluate2TModularForms(dynamicalTauM2Ds)
  const objCtl = makeQuarkObjective(
    (p) => ({
      mu: applyKahlerBlock(buildMu2TWeight65Control(fCtl, p[0]!, p[1]!, p[2]!), dynamicalTauM2Ds, 5, 0, 1, 0),
      md: applyKahlerBlock(buildMd2TWeight65Control(fCtl, p[3]!, p[4]!, p[5]!, p[6]!), dynamicalTauM2Ds, 5, 0, 1, 0),
    }),
    gutTargets,
    false,
  )
  const ctl1 = nelderMeadMinimize([4.5, -0.13, -62.5, 0.37, 0.025, -0.0145, 30.1], [1.0, 0.03, 10, 0.1, 0.005, 0.003, 5], 2500, objCtl)
  const ctl2 = nelderMeadMinimize(ctl1.x, ctl1.x.map((v) => Math.max(Math.abs(v) * 0.03, 1e-4)), 3000, objCtl)
  const ctlP = ctl2.x as [number, number, number, number, number, number, number]
  const unconstrainedWt65Control = certify2TRow(
    'p_q = 7 (Classic wt-6/5 2T control, exposes ~4,300x hierarchy)',
    '2T Classic Weight-6/5 (k_QD=1, k_uD=k_dD=5)',
    dynamicalTauM2Ds,
    tauM2Label,
    7,
    false,
    ctlP,
    (fm) => buildMu2TWeight65Control(fm, ctlP[0], ctlP[1], ctlP[2]),
    (fm) => buildMd2TWeight65Control(fm, ctlP[3], ctlP[4], ctlP[5], ctlP[6]),
    [5, 0, 1, 0],
    [5, 0, 1, 0],
    gutTargets,
  )

  // Joint 14-observable summaries (6 leptons + 8 quarks, 11 real couplings -> 14 obs, DoF = 3!)
  const makeJoint14 = (
    label: string,
    tauShared: ComplexNumber,
    tauSharedLabel: string,
    tauNu: ComplexNumber,
    tauNuLabel: string,
    quarkRow: QuarkFitTierRow,
  ): JointFourteenObservableSummary => {
    // Fold shared tau to left half Re < 0 for exact Seesaw E2s convention (CP-equivalent mirror!)
    const tauForLeptons = complex(-Math.abs(tauShared.real), tauShared.imaginary)
    const leptonCheck = evaluateSeesawE2sAtModuli(tauForLeptons, tauSharedLabel, tauNu, tauNuLabel, true)
    const totalParameters = 4 + quarkRow.parameterCountPq
    const totalObservables = 14
    const degreesOfFreedom = totalObservables - totalParameters
    const jointChi2 = leptonCheck.chi2SixObs + quarkRow.observables.chi2EightObs
    const jointRmsPct = Math.sqrt(
      (6 * leptonCheck.rmsSixObsPct ** 2 + 8 * quarkRow.observables.rmsEightObsPct ** 2) / 14,
    )
    return {
      label,
      tauSharedLabel,
      tauNeutrinoLabel: tauNuLabel,
      leptonCheck,
      quarkCheck: quarkRow,
      totalParameters,
      totalObservables,
      degreesOfFreedom,
      jointChi2,
      jointChi2PerDof: jointChi2 / Math.max(1, degreesOfFreedom),
      jointRmsPct,
    }
  }

  const jointFourteenObservableRows: JointFourteenObservableSummary[] = [
    makeJoint14(
      'Joint 14-Obs A: Dynamical tau_dS(m=2,n=0) + R2 tau_nu',
      dynamicalTauM2Ds,
      tauM2Label,
      tauNuR2,
      'i + (1+i)/(12*sqrt2)',
      resM2P7.row,
    ),
    makeJoint14(
      'Joint 14-Obs B: Dynamical tau_dS(m=3,n=0) + R2 tau_nu (BEST)',
      dynamicalTauM3Ds,
      tauM3Label,
      tauNuR2,
      'i + (1+i)/(12*sqrt2)',
      resM3P7.row,
    ),
    makeJoint14(
      'Joint 14-Obs C: ZERO hand-picked moduli (tau_dS(3,0) + tau_arc(1,24))',
      dynamicalTauM3Ds,
      tauM3Label,
      dynamicalTauArc1N24,
      `tau_arc(m=1,n=24) = ${dynamicalTauArc1N24.real.toFixed(5)} + ${dynamicalTauArc1N24.imaginary.toFixed(5)}i`,
      resM3P7.row,
    ),
    makeJoint14(
      'Joint 14-Obs D: Pure Z[zeta_36] c Z[zeta_72] 130-deg ray + R2 tau_nu',
      tauZ36_130Deg_96,
      'omega + e^{i 13pi/18}/96 (130 deg)',
      tauNuR2,
      'i + (1+i)/(12*sqrt2)',
      resZ36_130_96.row,
    ),
    makeJoint14(
      'Joint 14-Obs E: Pure Z[zeta_72] 135-deg diagonal + R2 tau_nu (46.6 deg CKM wall)',
      tauZ72_72,
      'omega + (-1+i)/(72*sqrt2) (135 deg)',
      tauNuR2,
      'i + (1+i)/(12*sqrt2)',
      resZ72_72.row,
    ),
  ]

  // Spin(10) Georgi-Jarlskog 10_H (+) 126_H Clebsch link audit
  const smG = runningTargets.smAtMgutDeltaD5
  const msG = runningTargets.mssmTanBeta10AtMgutDeltaD5
  const fGj = evaluate2TModularForms(complex(-dynamicalTauM3Ds.real, dynamicalTauM3Ds.imaginary))
  const evalGjPair = (p: readonly number[]) => {
    const perm = SINGLET_PERMS[2]!.order
    const r0 = tripletRowForSinglet(fGj.y2Triplet, perm[0])
    const r1 = tripletRowForSinglet(fGj.y2Triplet, perm[1])
    const r2 = tripletRowForSinglet(fGj.y2Triplet, perm[2])
    const eps1 = fGj.y4Singlet1
    const eps2 = fGj.y8Singlet1
    const buildFromRowCoeffs = (k0: number, k1: number, k2: number): Matrix3C => [
      [mulC(scaleC(eps2, k0), r0[0]), mulC(scaleC(eps2, k0), r0[1]), mulC(scaleC(eps2, k0), r0[2])],
      [mulC(scaleC(eps1, k1), r1[0]), mulC(scaleC(eps1, k1), r1[1]), mulC(scaleC(eps1, k1), r1[2])],
      [scaleC(r2[0], k2), scaleC(r2[1], k2), scaleC(r2[2], k2)],
    ]
    const md = buildFromRowCoeffs(p[0]! + p[1]!, p[2]! + p[3]!, 1 + p[4]!)
    const me = buildFromRowCoeffs(p[0]! - 3 * p[1]!, p[2]! - 3 * p[3]!, 1 - 3 * p[4]!)
    const [d1, d2, d3] = svd3x3RightUnitary(md).singularValues
    const [e1, e2, e3] = svd3x3RightUnitary(me).singularValues
    const rels = [
      (e1 / e2 - smG.mElectronOverMuon) / smG.mElectronOverMuon,
      (e2 / e3 - smG.mMuonOverTau) / smG.mMuonOverTau,
      (d1 / d2 - smG.mDownOverStrange) / smG.mDownOverStrange,
      (d2 / d3 - smG.mStrangeOverBottom) / smG.mStrangeOverBottom,
      (d3 / e3 - smG.mBottomOverTau) / smG.mBottomOverTau,
    ]
    const rmsPct = Math.sqrt(rels.reduce((s, r) => s + r * r, 0) / rels.length) * 100
    return {
      electronOverMuon: e1 / e2,
      muonOverTau: e2 / e3,
      downOverStrange: d1 / d2,
      strangeOverBottom: d2 / d3,
      bottomOverTau: d3 / e3,
      muonOverStrange: e2 / d2,
      downOverElectron: d1 / e1,
      jointDownLeptonRmsPct: rmsPct,
    }
  }
  const gjOpt = nelderMeadMinimize([0.4, 0.2, 0.1, 0.35, -0.15], [0.2, 0.2, 0.2, 0.2, 0.15], 1500, (p) => {
    let pen = 0
    for (const v of p) {
      if (Math.abs(v) > 4.0) pen += 1e4 * (Math.abs(v) - 4.0) ** 2
    }
    return evalGjPair(p).jointDownLeptonRmsPct + pen
  })
  const gjRes = evalGjPair(gjOpt.x)

  const georgiJarlskogAudit: Spin10GeorgiJarlskogAudit = {
    smAtMgutBottomOverTau: smG.mBottomOverTau,
    smAtMgutMuonOverStrange: smG.mMuonOverStrange,
    smAtMgutDownOverElectron: smG.mDownOverElectron,
    smAtMgutDetRatio: smG.georgiJarlskogDetRatio,
    mssmAtMgutBottomOverTau: msG.mBottomOverTau,
    mssmAtMgutMuonOverStrange: msG.mMuonOverStrange,
    mssmAtMgutDownOverElectron: msG.mDownOverElectron,
    mssmAtMgutDetRatio: msG.georgiJarlskogDetRatio,
    exactClebsch10Plus126DownLeptonTest: {
      tauLabel: tauM3Label,
      m10And126CouplingSummary: `c10=(${gjOpt.x[0]!.toFixed(3)}, ${gjOpt.x[2]!.toFixed(3)}, 1.000), c126=(${gjOpt.x[1]!.toFixed(3)}, ${gjOpt.x[3]!.toFixed(3)}, ${gjOpt.x[4]!.toFixed(3)})`,
      ...gjRes,
    },
  }

  return {
    doubleCover2TAudit,
    runningTargets,
    boundaryCpWallTestAtTauL: {
      tauLabel: 'omega + i/108 (Re = -1/2)',
      maxJarlskogAcrossAll2TAndA4RealModels: maxJAtBoundary,
      boundaryCpConservedIdentically: maxJAtBoundary < 1e-11,
    },
    intrinsicTripletNormRatioAtTauDsM2,
    tierRows,
    exactRationalZ16Best,
    jointFourteenObservableRows,
    georgiJarlskogAudit,
    unconstrainedWt65Control,
  }
}

// =================================================================================================
// PART 2A: EXACT ANALYTICAL SL(2, Z)-INVARIANT MODULI POTENTIAL V_eff(tau) (CFIQL / NPP)
// =================================================================================================

export interface SugraEvalResult {
  readonly v: number
  readonly gx: number
  readonly gy: number
}

export function evaluateSugraPotentialAndGrad(
  tau: ComplexNumber,
  m: number,
  n: number,
  cPoly = 0,
  kahlerH = 3,
): SugraEvalResult {
  const mf = evaluateModularBaseForms(tau)
  const { e2, e4, e6, eta } = mf
  const dE2 = scaleC(subC(mulC(e2, e2), e4), 1 / 12)
  const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
  const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)
  const ddE4 = scaleC(subC(addC(mulC(dE2, e4), mulC(e2, dE4)), dE6), 1 / 3)
  const ddE6 = scaleC(subC(addC(mulC(dE2, e6), mulC(e2, dE6)), scaleC(mulC(e4, dE4), 2)), 0.5)

  const pEta = 2 * kahlerH + 12 * m + 8 * n
  const etaInvP = divC(ONE_C, powIntC(eta, pEta))
  const e6m = powIntC(e6, m)
  const e4n = powIntC(e4, n)
  const hBase = mulC(e6m, e4n)

  const dE6m = m > 0 ? scaleC(mulC(powIntC(e6, m - 1), dE6), m) : ZERO_C
  const dE4n = n > 0 ? scaleC(mulC(powIntC(e4, n - 1), dE4), n) : ZERO_C
  const dHBase = addC(mulC(dE6m, e4n), mulC(e6m, dE4n))

  const ddE6m =
    m >= 2
      ? addC(
          scaleC(mulC(mulC(powIntC(e6, m - 2), dE6), dE6), m * (m - 1)),
          scaleC(mulC(powIntC(e6, m - 1), ddE6), m),
        )
      : m === 1
        ? ddE6
        : ZERO_C
  const ddE4n =
    n >= 2
      ? addC(
          scaleC(mulC(mulC(powIntC(e4, n - 2), dE4), dE4), n * (n - 1)),
          scaleC(mulC(powIntC(e4, n - 1), ddE4), n),
        )
      : n === 1
        ? ddE4
        : ZERO_C
  const ddHBase = addC(addC(mulC(ddE6m, e4n), scaleC(mulC(dE6m, dE4n), 2)), mulC(e6m, ddE4n))

  let poly = ONE_C
  let dPoly = ZERO_C
  let ddPoly = ZERO_C
  if (cPoly !== 0) {
    const inv1728Eta24 = divC(ONE_C, scaleC(powIntC(eta, 24), 1728))
    const e4Sq = mulC(e4, e4)
    const u = mulC(mulC(e4Sq, e4), inv1728Eta24)
    const du = mulC(negC(mulC(e6, e4Sq)), inv1728Eta24)
    const numDD = subC(
      addC(mulC(dE6, e4Sq), scaleC(mulC(mulC(e6, e4), dE4), 2)),
      mulC(e2, mulC(e6, e4Sq)),
    )
    const ddu = mulC(negC(numDD), inv1728Eta24)
    poly = addC(ONE_C, scaleC(u, cPoly))
    dPoly = scaleC(du, cPoly)
    ddPoly = scaleC(ddu, cPoly)
  }

  const h = mulC(hBase, poly)
  const dH = addC(mulC(dHBase, poly), mulC(hBase, dPoly))
  const ddH = addC(addC(mulC(ddHBase, poly), scaleC(mulC(dHBase, dPoly), 2)), mulC(hBase, ddPoly))

  const alpha = pEta / 24
  const w = mulC(h, etaInvP)
  const dW = mulC(subC(dH, scaleC(mulC(h, e2), alpha)), etaInvP)
  const ddW = mulC(
    addC(
      subC(subC(ddH, scaleC(mulC(dH, e2), 2 * alpha)), scaleC(mulC(h, dE2), alpha)),
      scaleC(mulC(mulC(h, e2), e2), alpha * alpha),
    ),
    etaInvP,
  )

  const twoPiI = complex(0, 2 * Math.PI)
  const wT = mulC(twoPiI, dW)
  const wTT = mulC(mulC(twoPiI, twoPiI), ddW)
  const y = tau.imaginary
  const twoY = 2 * y
  const eK = Math.pow(twoY, -kahlerH)
  const kT = complex(0, kahlerH / twoY)
  const kTTInv = (twoY * twoY) / kahlerH
  const dw = addC(wT, mulC(kT, w))
  const v = eK * (kTTInv * normSqC(dw) - 3 * normSqC(w))

  const c1 = 2 - 2 / kahlerH
  const c2 = 1 - 1 / kahlerH
  const termA = addC(
    addC(wTT, scaleC(mulC(kT, wT), c1)),
    scaleC(mulC(mulC(kT, kT), w), c2),
  )
  const dvDtau = scaleC(
    subC(scaleC(mulC(termA, conjC(dw)), kTTInv), scaleC(mulC(dw, conjC(w)), 2)),
    eK,
  )
  return { v, gx: 2 * dvDtau.real, gy: -2 * dvDtau.imaginary }
}

export function evaluateSugraPotential(
  tau: ComplexNumber,
  m: number,
  n: number,
  cPoly = 0,
  kahlerH = 3,
): number {
  return evaluateSugraPotentialAndGrad(tau, m, n, cPoly, kahlerH).v
}

export function evaluateHessian2D(
  tau: ComplexNumber,
  fn: (t: ComplexNumber) => SugraEvalResult,
): {
  readonly hxx: number
  readonly hxy: number
  readonly hyy: number
  readonly trace: number
  readonly det: number
  readonly eigMin: number
  readonly eigMax: number
} {
  const h = 1e-6
  const xp = fn(complex(tau.real + h, tau.imaginary))
  const xm = fn(complex(tau.real - h, tau.imaginary))
  const yp = fn(complex(tau.real, tau.imaginary + h))
  const ym = fn(complex(tau.real, tau.imaginary - h))
  const hxx = (xp.gx - xm.gx) / (2 * h)
  const hyy = (yp.gy - ym.gy) / (2 * h)
  const hxy = 0.5 * ((xp.gy - xm.gy) / (2 * h) + (yp.gx - ym.gx) / (2 * h))
  const trace = hxx + hyy
  const det = hxx * hyy - hxy * hxy
  const disc = Math.sqrt(Math.max(0, trace * trace - 4 * det))
  return { hxx, hxy, hyy, trace, det, eigMin: 0.5 * (trace - disc), eigMax: 0.5 * (trace + disc) }
}

function foldToFundamentalDomain(tauIn: ComplexNumber): ComplexNumber {
  let tau = tauIn
  for (let step = 0; step < 30; step += 1) {
    const shift = Math.round(tau.real)
    tau = complex(tau.real - shift, tau.imaginary)
    const rSq = normSqC(tau)
    if (rSq < 1 - 1e-12) {
      tau = divC(negC(ONE_C), tau)
    } else {
      break
    }
  }
  return tau
}

function minimizePotential2D(
  seed: ComplexNumber,
  fn: (t: ComplexNumber) => SugraEvalResult,
): ComplexNumber {
  const nm = nelderMeadMinimize([seed.real, seed.imaginary], [0.004, 0.004], 250, (p) => {
    if (p[1]! < 0.72 || p[1]! > 4.0 || Math.abs(p[0]!) > 0.75) return 1e300
    const val = fn(complex(p[0]!, p[1]!)).v
    return Number.isFinite(val) ? val : 1e300
  })
  let tau = complex(nm.x[0]!, nm.x[1]!)
  for (let iter = 0; iter < 80; iter += 1) {
    const cur = fn(tau)
    const gNorm = Math.hypot(cur.gx, cur.gy)
    const hess = evaluateHessian2D(tau, fn)
    if (gNorm < 1e-10 * Math.max(1, Math.abs(cur.v)) && hess.eigMin > 0 && hess.det > 0) break
    let dx = 0
    let dy = 0
    if (hess.eigMin > 0 && hess.det > 0) {
      dx = -(hess.hyy * cur.gx - hess.hxy * cur.gy) / hess.det
      dy = -(-hess.hxy * cur.gx + hess.hxx * cur.gy) / hess.det
    } else {
      const reg = Math.max(-hess.eigMin, 0) + 0.15 * Math.max(Math.abs(hess.trace), 1)
      const a00 = hess.hxx + reg
      const a11 = hess.hyy + reg
      const dReg = a00 * a11 - hess.hxy * hess.hxy
      if (dReg > 0) {
        dx = -(a11 * cur.gx - hess.hxy * cur.gy) / dReg
        dy = -(-hess.hxy * cur.gx + a00 * cur.gy) / dReg
      } else {
        dx = (-1e-3 * cur.gx) / Math.max(gNorm, 1e-30)
        dy = (-1e-3 * cur.gy) / Math.max(gNorm, 1e-30)
      }
    }
    let alpha = 1.0
    let moved = false
    const posDef = hess.eigMin > 0 && hess.det > 0
    for (let ls = 0; ls < 28; ls += 1) {
      const cand = complex(tau.real + alpha * dx, tau.imaginary + alpha * dy)
      if (cand.imaginary > 0.72 && cand.imaginary < 4.5) {
        const evalC = fn(cand)
        if (
          Number.isFinite(evalC.v) &&
          (evalC.v < cur.v || (posDef && Math.hypot(evalC.gx, evalC.gy) < gNorm))
        ) {
          tau = cand
          moved = true
          break
        }
      }
      alpha *= 0.5
    }
    if (!moved) break
  }
  return foldToFundamentalDomain(tau)
}

export interface ModuliPotentialRow {
  readonly label: string
  readonly m: number
  readonly n: number
  readonly cPoly: number
  readonly kahlerH: number
  readonly tauMinRe: number
  readonly tauMinIm: number
  readonly distToOmega: number
  readonly distToI: number
  readonly locationClass: 'EXACT_OMEGA' | 'EXACT_I' | 'BOUNDARY_ARC' | 'BOUNDARY_IMAG' | 'BOUNDARY_HALF' | 'INTERIOR_CPV'
  readonly vMin: number
  readonly gradNormRel: number
  readonly hessTrace: number
  readonly hessDet: number
  readonly hessEigMin: number
  readonly stableMinimum: boolean
  readonly sl2zInvarianceRelErr: number
  readonly hasSecondaryLocalMinimumNearOtherCusp: boolean
  readonly secondaryMinSummary: string
}

export interface ArcSlideRow {
  readonly m: number
  readonly n: number
  readonly tauArcRe: number
  readonly tauArcIm: number
  readonly distToI: number
  readonly hessEigMin: number
  readonly seesawE2sAtDynamicalTau3RmsPct: number
  readonly seesawE2sAtDynamicalTau3Chi2: number
  readonly seesawE2sDeltaCpDegrees: number
}

export interface UpliftBarrierAudit {
  readonly baseLabel: string
  readonly alphaUp: number
  readonly cUp: number
  readonly tauAdsRe: number
  readonly tauAdsIm: number
  readonly tauDsRe: number
  readonly tauDsIm: number
  readonly distToOmegaDs: number
  readonly vAds: number
  readonly vDs: number
  readonly vAtOmegaDs: number
  readonly vAtIDs: number
  readonly vAtY3Ds: number
  readonly barrierHeightToOmega: number
  readonly barrierHeightToDecompactificationY3: number
  readonly hessTraceDs: number
  readonly hessDetDs: number
  readonly hessEigMinDs: number
  readonly alphaCpPitchforkCrit: number
  readonly sl2zInvarianceDsErr: number
  readonly seesawE2sAtDynamicalTauDs: LeptonSeesawCheck
}

function classifyModulusLocation(tau: ComplexNumber): ModuliPotentialRow['locationClass'] {
  const distOmega = Math.min(absC(subC(tau, OMEGA_C)), absC(subC(tau, OMEGA_PLUS_C)))
  const distI = absC(subC(tau, IMAGINARY_I))
  if (distOmega < 1e-4) return 'EXACT_OMEGA'
  if (distI < 1e-4) return 'EXACT_I'
  if (Math.abs(absC(tau) - 1) < 5e-4) return 'BOUNDARY_ARC'
  if (Math.abs(tau.real) < 5e-4) return 'BOUNDARY_IMAG'
  if (Math.abs(Math.abs(tau.real) - 0.5) < 5e-4) return 'BOUNDARY_HALF'
  return 'INTERIOR_CPV'
}

export function scanModuliPotentials(): {
  readonly analyticalGradCheckErr: number
  readonly integerGridRows: readonly ModuliPotentialRow[]
  readonly rationalPolyRows: readonly ModuliPotentialRow[]
  readonly arcSlideNearIRows: readonly ArcSlideRow[]
  readonly canonicalM2N0Uplift: UpliftBarrierAudit
  readonly m3N0Uplift: UpliftBarrierAudit
  readonly dynamicalTauM1N0Ads: ComplexNumber
  readonly dynamicalTauM2N0Ds: ComplexNumber
  readonly dynamicalTauM3N0Ds: ComplexNumber
  readonly dynamicalTauArc1N24: ComplexNumber
} {
  // Independent finite-difference cross-check of analytical gradient at generic point
  const tCheck = complex(0.27, 1.31)
  const gAn = evaluateSugraPotentialAndGrad(tCheck, 2, 0, 0.5, 3)
  const hFd = 1e-6
  const gxFd =
    (evaluateSugraPotential(complex(tCheck.real + hFd, tCheck.imaginary), 2, 0, 0.5, 3) -
      evaluateSugraPotential(complex(tCheck.real - hFd, tCheck.imaginary), 2, 0, 0.5, 3)) /
    (2 * hFd)
  const gyFd =
    (evaluateSugraPotential(complex(tCheck.real, tCheck.imaginary + hFd), 2, 0, 0.5, 3) -
      evaluateSugraPotential(complex(tCheck.real, tCheck.imaginary - hFd), 2, 0, 0.5, 3)) /
    (2 * hFd)
  const analyticalGradCheckErr =
    Math.hypot(gAn.gx - gxFd, gAn.gy - gyFd) / Math.max(Math.hypot(gAn.gx, gAn.gy), 1)

  const seeds: readonly ComplexNumber[] = [
    complex(0.4974, 0.8691),
    complex(0.4960, 0.8708),
    complex(0.4920, 0.8754),
    complex(0.4844, 0.8842),
    complex(0.45, 0.92),
    complex(0.02, 1.02),
    complex(0.0, 1.24),
    complex(0.25, 1.05),
    complex(0.5, 1.15),
    complex(0.15, 1.45),
  ]

  const analyzePotential = (
    label: string,
    m: number,
    n: number,
    cPoly: number,
    kahlerH: number,
  ): ModuliPotentialRow => {
    const fn = (t: ComplexNumber) => evaluateSugraPotentialAndGrad(t, m, n, cPoly, kahlerH)
    const minima: { tau: ComplexNumber; v: number; stable: boolean }[] = []
    for (const seed of seeds) {
      const candidate = minimizePotential2D(seed, fn)
      const evalC = fn(candidate)
      const hess = evaluateHessian2D(candidate, fn)
      const isStable = hess.det > 0 && hess.trace > 0 && hess.eigMin > 0
      const canon = complex(Math.abs(candidate.real), candidate.imaginary)
      const duplicate = minima.some((existing) => absC(subC(existing.tau, canon)) < 2e-3)
      if (!duplicate && Number.isFinite(evalC.v)) {
        minima.push({ tau: canon, v: evalC.v, stable: isStable })
      }
    }
    minima.sort((a, b) => a.v - b.v)
    const best = minima.find((x) => x.stable) ?? minima[0]!
    const evalBest = fn(best.tau)
    const hessBest = evaluateHessian2D(best.tau, fn)
    const distOmega = absC(subC(best.tau, OMEGA_PLUS_C))
    const distI = absC(subC(best.tau, IMAGINARY_I))

    const others = minima.filter((x) => x.stable && absC(subC(x.tau, best.tau)) > 0.05)
    const hasSecondary = others.length > 0
    const secondaryMinSummary = hasSecondary
      ? others
          .map(
            (o) =>
              `tau=${o.tau.real.toFixed(4)}+${o.tau.imaginary.toFixed(4)}i (d_w=${absC(subC(o.tau, OMEGA_PLUS_C)).toFixed(4)}, d_i=${absC(subC(o.tau, IMAGINARY_I)).toFixed(4)}, V=${o.v.toExponential(1)})`,
          )
          .join('; ')
      : 'none'

    const v0 = evaluateSugraPotential(tCheck, m, n, cPoly, kahlerH)
    const vS = evaluateSugraPotential(divC(negC(ONE_C), tCheck), m, n, cPoly, kahlerH)
    const vT = evaluateSugraPotential(addC(tCheck, ONE_C), m, n, cPoly, kahlerH)
    const sl2zInvarianceRelErr =
      Math.max(Math.abs(vS - v0), Math.abs(vT - v0)) / Math.max(Math.abs(v0), 1)

    return {
      label,
      m,
      n,
      cPoly,
      kahlerH,
      tauMinRe: best.tau.real,
      tauMinIm: best.tau.imaginary,
      distToOmega: distOmega,
      distToI: distI,
      locationClass: classifyModulusLocation(best.tau),
      vMin: evalBest.v,
      gradNormRel: Math.hypot(evalBest.gx, evalBest.gy) / Math.max(Math.abs(evalBest.v), 1),
      hessTrace: hessBest.trace,
      hessDet: hessBest.det,
      hessEigMin: hessBest.eigMin,
      stableMinimum: hessBest.det > 0 && hessBest.trace > 0 && hessBest.eigMin > 0,
      sl2zInvarianceRelErr,
      hasSecondaryLocalMinimumNearOtherCusp: hasSecondary,
      secondaryMinSummary,
    }
  }

  const integerPairs: readonly [number, number][] = [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [5, 0],
    [6, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 1],
    [2, 1],
    [1, 2],
    [2, 2],
    [3, 1],
    [1, 3],
  ]
  const integerGridRows = integerPairs.map(([m, n]) =>
    analyzePotential(`H = (j-1728)^(${m}/2) j^(${n}/3)`, m, n, 0, 3),
  )

  const polySpecs: readonly { readonly label: string; readonly m: number; readonly n: number; readonly c: number; readonly h: number }[] = [
    { label: '(m=0, n=2, P=1 - j/1728)', m: 0, n: 2, c: -1, h: 3 },
    { label: '(m=0, n=2, P=1 + j/1728)', m: 0, n: 2, c: 1, h: 3 },
    { label: '(m=0, n=1, P=1 + (1/2) j/1728)', m: 0, n: 1, c: 0.5, h: 3 },
    { label: '(m=0, n=2, P=1 + (1/6) j/1728)', m: 0, n: 2, c: 1 / 6, h: 3 },
    { label: '(m=0, n=2, h=2)', m: 0, n: 2, c: 0, h: 2 },
    { label: '(m=0, n=3, h=4)', m: 0, n: 3, c: 0, h: 4 },
    { label: '(m=2, n=0, h=4)', m: 2, n: 0, c: 0, h: 4 },
  ]
  const rationalPolyRows = polySpecs.map((s) => analyzePotential(s.label, s.m, s.n, s.c, s.h))

  const runJUpliftAudit = (mVal: number, baseLabel: string, alphaUp = 0.005): UpliftBarrierAudit => {
    const baseRow = integerGridRows.find((r) => r.m === mVal && r.n === 0)!
    const tauAds = complex(baseRow.tauMinRe, baseRow.tauMinIm)
    const vAds = baseRow.vMin

    const evalUplifted = (tau: ComplexNumber, cUp: number, alpha: number): SugraEvalResult => {
      const base = evaluateSugraPotentialAndGrad(tau, mVal, 0, 0, 3)
      const mf = evaluateModularBaseForms(tau)
      const eta8 = powIntC(mf.eta, 8)
      const f = divC(mf.e4, eta8)
      const dfDtau = mulC(complex(0, 2 * Math.PI), scaleC(divC(mf.e6, eta8), -1 / 3))
      const aRaw = alpha / 144
      const vUp = cUp * (1 + aRaw * normSqC(f))
      const dvDtau = scaleC(mulC(dfDtau, conjC(f)), cUp * aRaw)
      return {
        v: base.v + vUp,
        gx: base.gx + 2 * dvDtau.real,
        gy: base.gy - 2 * dvDtau.imaginary,
      }
    }

    const targetVDs = 1e-6 * Math.abs(vAds)
    let lo = 0.5 * Math.abs(vAds)
    let hi = 1.5 * Math.abs(vAds)
    let tauCur = tauAds
    for (let iter = 0; iter < 60; iter += 1) {
      const mid = 0.5 * (lo + hi)
      tauCur = minimizePotential2D(tauCur, (t) => evalUplifted(t, mid, alphaUp))
      const vMid = evalUplifted(tauCur, mid, alphaUp).v
      if (vMid < targetVDs) lo = mid
      else hi = mid
    }
    const cUp = 0.5 * (lo + hi)
    const tauDs = minimizePotential2D(tauCur, (t) => evalUplifted(t, cUp, alphaUp))
    const vDs = evalUplifted(tauDs, cUp, alphaUp).v
    const hessDs = evaluateHessian2D(tauDs, (t) => evalUplifted(t, cUp, alphaUp))
    const vAtOmegaDs = evalUplifted(OMEGA_PLUS_C, cUp, alphaUp).v
    const vAtIDs = evalUplifted(IMAGINARY_I, cUp, alphaUp).v
    const vAtY3Ds = evalUplifted(complex(0.5, 3.0), cUp, alphaUp).v

    let aLo = 0.001
    let aHi = 0.5
    for (let iter = 0; iter < 50; iter += 1) {
      const mid = 0.5 * (aLo + aHi)
      const trOm = evaluateHessian2D(OMEGA_PLUS_C, (t) => evalUplifted(t, -vAds, mid)).trace
      if (trOm < 0) aLo = mid
      else aHi = mid
    }
    const alphaCpPitchforkCrit = 0.5 * (aLo + aHi)

    const vS = evalUplifted(divC(negC(ONE_C), tauDs), cUp, alphaUp).v
    const vT = evalUplifted(addC(tauDs, ONE_C), cUp, alphaUp).v
    const sl2zInvarianceDsErr =
      Math.max(Math.abs(vS - vDs), Math.abs(vT - vDs)) / Math.max(Math.abs(vAds), 1)

    const tauDsLeft = complex(-tauDs.real, tauDs.imaginary)
    const tauNuR2 = addC(IMAGINARY_I, complex(Math.SQRT1_2 / 12, Math.SQRT1_2 / 12))
    const seesawE2sAtDynamicalTauDs = evaluateSeesawE2sAtModuli(
      tauDsLeft,
      `tau_dS(${baseLabel})`,
      tauNuR2,
      'i + (1+i)/(12*sqrt2)',
      true,
    )

    return {
      baseLabel,
      alphaUp,
      cUp,
      tauAdsRe: tauAds.real,
      tauAdsIm: tauAds.imaginary,
      tauDsRe: tauDs.real,
      tauDsIm: tauDs.imaginary,
      distToOmegaDs: absC(subC(tauDs, OMEGA_PLUS_C)),
      vAds,
      vDs,
      vAtOmegaDs,
      vAtIDs,
      vAtY3Ds,
      barrierHeightToOmega: vAtOmegaDs - vDs,
      barrierHeightToDecompactificationY3: vAtY3Ds - vDs,
      hessTraceDs: hessDs.trace,
      hessDetDs: hessDs.det,
      hessEigMinDs: hessDs.eigMin,
      alphaCpPitchforkCrit,
      sl2zInvarianceDsErr,
      seesawE2sAtDynamicalTauDs,
    }
  }

  const canonicalM2N0Uplift = runJUpliftAudit(2, 'm=2, n=0')
  const m3N0Uplift = runJUpliftAudit(3, 'm=3, n=0')
  const m1Row = integerGridRows.find((r) => r.m === 1 && r.n === 0)!

  // Arc-slide sequence (m=1, n=1..24) testing dynamical near-i stabilization without hand-picked moduli!
  const tauL3Left = complex(-m3N0Uplift.tauDsRe, m3N0Uplift.tauDsIm)
  const arcSlideNearIRows: ArcSlideRow[] = []
  let dynamicalTauArc1N24: ComplexNumber = complex(0.06468, 0.99791)
  for (const nVal of [1, 2, 4, 8, 12, 16, 24]) {
    let bestTheta = Math.PI / 2 + 0.1
    let bestV = Number.POSITIVE_INFINITY
    for (let i = 1; i < 300; i += 1) {
      const th = Math.PI / 2 + (i / 300) * (Math.PI / 6)
      const v = evaluateSugraPotential(complex(Math.cos(th), Math.sin(th)), 1, nVal)
      if (v < bestV) {
        bestV = v
        bestTheta = th
      }
    }
    let a = bestTheta - 0.01
    let b = bestTheta + 0.01
    const gr = 0.5 * (Math.sqrt(5) - 1)
    for (let it = 0; it < 55; it += 1) {
      const c = b - gr * (b - a)
      const d = a + gr * (b - a)
      if (
        evaluateSugraPotential(complex(Math.cos(c), Math.sin(c)), 1, nVal) <
        evaluateSugraPotential(complex(Math.cos(d), Math.sin(d)), 1, nVal)
      ) {
        b = d
      } else {
        a = c
      }
    }
    const th = 0.5 * (a + b)
    const tauArcPos = complex(-Math.cos(th), Math.sin(th))
    const h = evaluateHessian2D(tauArcPos, (t) => evaluateSugraPotentialAndGrad(t, 1, nVal))
    const sl = evaluateSeesawE2sAtModuli(tauL3Left, 'tau_dS(3,0)', tauArcPos, `tau_arc(1,${nVal})`, true)
    if (nVal === 24) dynamicalTauArc1N24 = tauArcPos
    arcSlideNearIRows.push({
      m: 1,
      n: nVal,
      tauArcRe: tauArcPos.real,
      tauArcIm: tauArcPos.imaginary,
      distToI: absC(subC(tauArcPos, IMAGINARY_I)),
      hessEigMin: h.eigMin,
      seesawE2sAtDynamicalTau3RmsPct: sl.rmsSixObsPct,
      seesawE2sAtDynamicalTau3Chi2: sl.chi2SixObs,
      seesawE2sDeltaCpDegrees: sl.deltaCpDegrees,
    })
  }

  return {
    analyticalGradCheckErr,
    integerGridRows,
    rationalPolyRows,
    arcSlideNearIRows,
    canonicalM2N0Uplift,
    m3N0Uplift,
    dynamicalTauM1N0Ads: complex(m1Row.tauMinRe, m1Row.tauMinIm),
    dynamicalTauM2N0Ds: complex(canonicalM2N0Uplift.tauDsRe, canonicalM2N0Uplift.tauDsIm),
    dynamicalTauM3N0Ds: complex(m3N0Uplift.tauDsRe, m3N0Uplift.tauDsIm),
    dynamicalTauArc1N24,
  }
}

// =================================================================================================
// PART 2B: GOLDBERGER-WISE / CASIMIR STABILIZATION OF Delta_D = 5, HIGGS PORTAL BRIDGE & D_Lambda ~ 97
// =================================================================================================

const ZETA_5 = 1.03692775514337
const C_CAS_ONE_SCALAR = -(3 * ZETA_5) / (64 * Math.PI * Math.PI)
const ETA_HOROSPHERE_3D = Math.log(18) / 3
const ETA_GEODESIC = Math.log(3 + 2 * Math.SQRT2)

export interface GoldbergerWiseWarpedRow {
  readonly label: string
  readonly warpLaw: string
  readonly mPhiSqL2: number
  readonly epsilon: number
  readonly vUvOverVIr: number
  readonly gammaIr: number
  readonly backreactionL: number
  readonly stabilizedDepthDStar: number
  readonly nearestIntegerDepth: number
  readonly predictedWarpInverse: number
  readonly irBraneScaleGeV: number
  readonly gradNorm: number
  readonly hessTrace: number
  readonly hessDet: number
  readonly radionMassGeV: number
  readonly scalarMassChiGeV: number
  readonly radionInside1e8To1e11PortalWindow: boolean
  readonly higgsPortalCheckAtRadionMass: {
    readonly solvedRhoNuOverTop: number
    readonly marginBelowStabilityCliff: number
    readonly lambdaEffAtRadionThreshold: number
    readonly minLambdaBelowPortal: number
    readonly predictedHiggsMassGeV: number
    readonly vacuumAbsolutelyStable: boolean
  }
}

export interface DLambdaSelectionAudit {
  readonly exactDLambdaFromHubble: number
  readonly exactDLambdaFromEntropy: number
  readonly casimirMonotonicityProof: {
    readonly maxDerivativeSignChangesOverD1To200: number
    readonly strictlyMonotonicRunawayWithoutFineTuning: boolean
    readonly fineTuningRequiredToPinD97: number
  }
  readonly goldbergerWiseAtD97: {
    readonly kyForHubbleScaleD97: number
    readonly requiredMPhiSqL2ForHubbleD97: number
    readonly irHubbleScaleAtD97Ev: number
    readonly kyForDarkEnergyScaleD97Half: number
    readonly requiredMPhiSqL2ForDarkEnergyScale: number
    readonly irDarkEnergyScaleAtD97Ev: number
    readonly cancelsUvAndEwVacuumEnergy: boolean
  }
  readonly boussoPolchinskiM640: {
    readonly b2M640: number
    readonly rows: readonly {
      readonly activeFluxCountJ: number
      readonly chargeUnitLabel: string
      readonly log10VacuumCountNvac: number
      readonly log10TypicalSpacingOverMPl4: number
      readonly populatesD97To98Window: boolean
    }[]
    readonly uniquelySelectsD97WithoutAnthropicOrMeasure: boolean
  }
  readonly instantonGauginoCondensateCheck: {
    readonly alphaGutInvPatiSalam: number
    readonly sBpstPatiSalam: number
    readonly predictedDInstPatiSalam: number
    readonly expMinusSBpstPatiSalam: number
    readonly observedRhoLambdaOverFullMPl4: number
    readonly observedRhoLambdaOverReducedMPl4: number
    readonly ratioToFullMPl4: number
    readonly susySu5AlphaGutInv: number
    readonly susySu5PredictedDInst: number
    readonly susySu5ExpMinusS: number
    readonly sensitivityFactorPerPlusMinus1AlphaInv: number
    readonly requiresPriorPerturbativeCcCancellation: boolean
  }
  readonly honestVerdict: string
}

export interface ModuliAndWarpStabilizationResult {
  readonly moduliScan: ReturnType<typeof scanModuliPotentials>
  readonly gwDeltaD5Rows: readonly GoldbergerWiseWarpedRow[]
  readonly gwPatiSalamIrBraneRows: readonly GoldbergerWiseWarpedRow[]
  readonly backreactionTuningForDeltaD5ToHit1e10GeV: number
  readonly dLambdaSelectionAudit: DLambdaSelectionAudit
}

// 2-loop SM + 1-loop sigma/radion portal Higgs RGE bridge (directly matching Round 2 M2B!)
type StateSm5 = readonly [number, number, number, number, number]
type StateCoupled8 = readonly [number, number, number, number, number, number, number, number]

function betaSmTwoLoop(state: StateSm5): [number, number, number, number, number] {
  const [g1, g2, g3, yt, lam] = state
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3
  const yts = yt * yt
  const gys = 0.6 * g1s

  const dg1 =
    k1 * (41 / 10) * g1 * g1s +
    k2 * g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * yts)
  const dg2 =
    k1 * (-19 / 6) * g2 * g2s +
    k2 * g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * yts)
  const dg3 =
    k1 * -7 * g3 * g3s +
    k2 * g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * yts)
  const dyt =
    k1 * yt * (4.5 * yts - 8 * g3s - 2.25 * g2s - (17 / 20) * g1s) +
    k2 *
      yt *
      (-12 * yts * yts +
        6 * lam * lam -
        12 * lam * yts +
        yts * ((131 / 16) * gys + (225 / 16) * g2s + 36 * g3s) +
        (1187 / 216) * gys * gys -
        0.75 * g2s * gys +
        (19 / 9) * gys * g3s -
        (23 / 4) * g2s * g2s +
        9 * g2s * g3s -
        108 * g3s * g3s)
  const dlam =
    k1 *
      (24 * lam * lam +
        12 * lam * yts -
        6 * yts * yts -
        3 * lam * (3 * g2s + gys) +
        0.375 * (2 * g2s * g2s + (g2s + gys) * (g2s + gys))) +
    k2 *
      (-312 * lam * lam * lam -
        144 * lam * lam * yts +
        36 * lam * lam * (3 * g2s + gys) -
        3 * lam * yts * yts +
        lam * yts * ((85 / 6) * gys + 22.5 * g2s + 80 * g3s) +
        lam * ((-73 / 8) * g2s * g2s + (39 / 4) * g2s * gys + (629 / 24) * gys * gys) +
        30 * yts * yts * yts -
        yts * yts * (32 * g3s + (8 / 3) * gys) -
        (9 / 4) * yts * g2s * g2s +
        (21 / 2) * yts * g2s * gys -
        (19 / 4) * yts * gys * gys +
        (305 / 16) * g2s * g2s * g2s -
        (289 / 48) * g2s * g2s * gys -
        (559 / 48) * g2s * gys * gys -
        (379 / 48) * gys * gys * gys)

  return [dg1, dg2, dg3, dyt, dlam]
}

function integrateSm5(initial: StateSm5, startGeV: number, endGeV: number, steps: number): [number, number, number, number, number] {
  const s: [number, number, number, number, number] = [...initial]
  const dt = (Math.log(endGeV) - Math.log(startGeV)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = betaSmTwoLoop(s)
    const k2 = betaSmTwoLoop(s.map((v, j) => v + 0.5 * dt * k1[j]!) as unknown as StateSm5)
    const k3 = betaSmTwoLoop(s.map((v, j) => v + 0.5 * dt * k2[j]!) as unknown as StateSm5)
    const k4 = betaSmTwoLoop(s.map((v, j) => v + dt * k3[j]!) as unknown as StateSm5)
    for (let j = 0; j < 5; j += 1) {
      s[j] = s[j]! + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)
    }
  }
  return s
}

function betaCoupled8(state: StateCoupled8): [number, number, number, number, number, number, number, number] {
  const [g1, g2, g3, yt, ynu, lamH, lamHs, lamS] = state
  const [dg1, dg2, dg3, dyt0, dlam0] = betaSmTwoLoop([g1, g2, g3, yt, lamH])
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const g1s = g1 * g1
  const g2s = g2 * g2
  const gys = 0.6 * g1s
  const yts = yt * yt
  const ynus = ynu * ynu
  return [
    dg1,
    dg2,
    dg3,
    dyt0 + k1 * yt * ynus,
    k1 * ynu * (2.5 * ynus + 3 * yts - 2.25 * g2s - (9 / 20) * g1s),
    dlam0 + k1 * (0.5 * lamHs * lamHs + 4 * lamH * ynus - 2 * ynus * ynus),
    k1 * lamHs * (12 * lamH + 6 * lamS + 4 * lamHs + 6 * yts + 2 * ynus - 4.5 * g2s - 1.5 * gys),
    k1 * (18 * lamS * lamS + 2 * lamHs * lamHs),
  ]
}

function integrateCoupled8(initial: StateCoupled8, startGeV: number, endGeV: number, steps: number): [number, number, number, number, number, number, number, number] {
  const s: [number, number, number, number, number, number, number, number] = [...initial]
  const dt = (Math.log(endGeV) - Math.log(startGeV)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = betaCoupled8(s)
    const k2 = betaCoupled8(s.map((v, j) => v + 0.5 * dt * k1[j]!) as unknown as StateCoupled8)
    const k3 = betaCoupled8(s.map((v, j) => v + 0.5 * dt * k2[j]!) as unknown as StateCoupled8)
    const k4 = betaCoupled8(s.map((v, j) => v + dt * k3[j]!) as unknown as StateCoupled8)
    for (let j = 0; j < 8; j += 1) {
      s[j] = s[j]! + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)
    }
  }
  return s
}

function integrateSm5WithMinLambda(
  initial: StateSm5,
  startGeV: number,
  endGeV: number,
  steps: number,
): { readonly state: [number, number, number, number, number]; readonly minLambda: number } {
  const s: [number, number, number, number, number] = [...initial]
  let minLambda = s[4]
  const dt = (Math.log(endGeV) - Math.log(startGeV)) / steps
  for (let i = 0; i < steps; i += 1) {
    const k1 = betaSmTwoLoop(s)
    const k2 = betaSmTwoLoop(s.map((v, j) => v + 0.5 * dt * k1[j]!) as unknown as StateSm5)
    const k3 = betaSmTwoLoop(s.map((v, j) => v + 0.5 * dt * k2[j]!) as unknown as StateSm5)
    const k4 = betaSmTwoLoop(s.map((v, j) => v + dt * k3[j]!) as unknown as StateSm5)
    for (let j = 0; j < 5; j += 1) {
      s[j] = s[j]! + (dt / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)
    }
    if (s[4] < minLambda) minLambda = s[4]
  }
  return { state: s, minLambda }
}

function evaluateHiggsPortalAtRadionMass(
  radionMassGeV: number,
  boundaryScaleGeV: number,
): GoldbergerWiseWarpedRow['higgsPortalCheckAtRadionMass'] {
  const alpha1InvMz =
    0.6 * (1 - EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ) * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz =
    EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1InvMz)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2InvMz)
  const g3Mz = Math.sqrt(4 * Math.PI * EMPIRICAL_ANCHORS.strongCouplingAtZ)

  // Evolve SM gauge couplings UP from M_Z to M_t first, then start exact PDG [y_t(M_t), lambda(M_t)] at M_t!
  const upToMt = integrateSm5(
    [g1Mz, g2Mz, g3Mz, EMPIRICAL_ANCHORS.topYukawaAtTopMass, EMPIRICAL_ANCHORS.higgsQuarticAtTopMass],
    EMPIRICAL_ANCHORS.zBosonMassGeV,
    EMPIRICAL_ANCHORS.topPoleMassGeV,
    120,
  )
  const smAtMt: StateSm5 = [
    upToMt[0],
    upToMt[1],
    upToMt[2],
    EMPIRICAL_ANCHORS.topYukawaAtTopMass,
    EMPIRICAL_ANCHORS.higgsQuarticAtTopMass,
  ]
  const smAtBound = integrateSm5(smAtMt, EMPIRICAL_ANCHORS.topPoleMassGeV, boundaryScaleGeV, 400)
  const portalScale = Math.min(radionMassGeV, boundaryScaleGeV * 0.8)
  const g1B = smAtBound[0]
  const g2B = smAtBound[1]
  const g3B = smAtBound[2]
  const g2Sq = g2B * g2B

  const evalAtRho = (rho: number) => {
    const a = 3 + rho * rho
    const b = 3 + rho ** 4
    const lamH = (4 * g2Sq * b) / (a * a)
    const lamS = 8 * g2Sq
    const lamHs = (16 * g2Sq * rho * rho) / a
    const atP = integrateCoupled8(
      [g1B, g2B, g3B, smAtBound[3], rho * smAtBound[3], lamH, lamHs, lamS],
      boundaryScaleGeV,
      portalScale,
      200,
    )
    const sigmaShift = (atP[6] * atP[6]) / (4 * atP[7])
    const lamEff = atP[5] - sigmaShift - 0.25 * atP[5]
    const down = integrateSm5WithMinLambda(
      [atP[0], atP[1], atP[2], atP[3], lamEff],
      portalScale,
      EMPIRICAL_ANCHORS.topPoleMassGeV,
      300,
    )
    const mH = Math.sqrt(Math.max(0, 2 * down.state[4])) * EMPIRICAL_ANCHORS.electroweakVevGeV
    return { mH, lamEff, minLambda: down.minLambda, lamTop: down.state[4] }
  }

  let lo = 0.2
  let hi = 1.316
  for (let i = 0; i < 24; i += 1) {
    const mid = 0.5 * (lo + hi)
    if (evalAtRho(mid).mH > EMPIRICAL_ANCHORS.higgsMassPdgGeV) lo = mid
    else hi = mid
  }
  const solvedRho = 0.5 * (lo + hi)
  const res = evalAtRho(solvedRho)
  return {
    solvedRhoNuOverTop: solvedRho,
    marginBelowStabilityCliff: 3 ** 0.25 - solvedRho,
    lambdaEffAtRadionThreshold: res.lamEff,
    minLambdaBelowPortal: res.minLambda,
    predictedHiggsMassGeV: res.mH,
    vacuumAbsolutelyStable: res.lamEff > 0 && res.minLambda > 0 && res.lamTop > 0,
  }
}

function solveGoldbergerWiseWarpedBrane(
  label: string,
  warpLaw: string,
  etaStep: number,
  uvScaleGeV: number,
  mPhiSqL2: number,
  vUvOverVIr: number,
  gammaIr: number,
  backreactionL: number,
  targetDSearchCenter: number,
): GoldbergerWiseWarpedRow {
  const nu = Math.sqrt(4 + mPhiSqL2)
  const eps = nu - 2
  const v0 = vUvOverVIr
  const vIr = 1.0

  const chiMinOfD = (dVal: number): number => {
    const x = etaStep * dVal
    const c1 = (4 + 2 * eps) / (1 - Math.exp(-2 * nu * x))
    return (c1 * v0 * Math.exp(-eps * x) + gammaIr * vIr) / (c1 - eps + gammaIr)
  }

  const evalUnwarped = (dVal: number, chi: number): { u: number; gr: number; gc: number } => {
    const x = etaStep * dVal
    const rho = Math.exp(-eps * x)
    const e2nu = Math.exp(-2 * nu * x)
    const denom = 1 - e2nu
    const c1 = (4 + 2 * eps) / denom
    const dc1Dd = -((4 + 2 * eps) * (2 * nu * etaStep * e2nu)) / (denom * denom)
    const diff = chi - v0 * rho
    const dDiffDd = eps * etaStep * v0 * rho

    const ex = Math.exp(-x)
    const oneMinusEx = 1 - ex
    const vCas = C_CAS_ONE_SCALAR / Math.pow(oneMinusEx, 4)
    const dvCasDd = (-4 * C_CAS_ONE_SCALAR * etaStep * ex) / Math.pow(oneMinusEx, 5)

    const u = 0.5 * (c1 * diff * diff - eps * chi * chi) + 0.5 * gammaIr * (chi - vIr) * (chi - vIr) + vCas
    const duDd = 0.5 * dc1Dd * diff * diff + c1 * diff * dDiffDd + dvCasDd
    const duDchi = c1 * diff - eps * chi + gammaIr * (chi - vIr)
    return { u, gr: duDd - 4 * etaStep * u, gc: duDchi }
  }

  const evalVEff = (dVal: number, chi: number): number =>
    Math.exp(-4 * etaStep * dVal) * evalUnwarped(dVal, chi).u

  const dMin = Math.max(0.8, targetDSearchCenter * 0.25)
  const dMax = targetDSearchCenter * 2.5
  let bestD = targetDSearchCenter
  let bestV = Number.POSITIVE_INFINITY
  for (let i = 0; i <= 400; i += 1) {
    const dVal = dMin + ((dMax - dMin) * i) / 400
    const v = evalVEff(dVal, chiMinOfD(dVal))
    if (v < bestV) {
      bestV = v
      bestD = dVal
    }
  }

  let a = Math.max(0.5, bestD - 0.3)
  let b = bestD + 0.3
  const phiG = 0.5 * (Math.sqrt(5) - 1)
  for (let iter = 0; iter < 80; iter += 1) {
    const c = b - phiG * (b - a)
    const d = a + phiG * (b - a)
    if (evalVEff(c, chiMinOfD(c)) < evalVEff(d, chiMinOfD(d))) b = d
    else a = c
  }
  let dStar = 0.5 * (a + b)
  for (let iter = 0; iter < 30; iter += 1) {
    const g0 = evalUnwarped(dStar, chiMinOfD(dStar)).gr
    if (Math.abs(g0) < 1e-15) break
    const h = 1e-6
    const gp = evalUnwarped(dStar + h, chiMinOfD(dStar + h)).gr
    const gm = evalUnwarped(dStar - h, chiMinOfD(dStar - h)).gr
    const dg = (gp - gm) / (2 * h)
    if (Math.abs(dg) < 1e-30) break
    dStar -= g0 / dg
  }
  const chiStar = chiMinOfD(dStar)
  const grad0 = evalUnwarped(dStar, chiStar)

  const h = 1e-5
  const gradScaled = (dVal: number, cVal: number) => {
    const w = Math.exp(-4 * etaStep * (dVal - dStar))
    const loc = evalUnwarped(dVal, cVal)
    return { gr: w * loc.gr, gc: w * loc.gc }
  }
  const gp = gradScaled(dStar + h, chiStar)
  const gm = gradScaled(dStar - h, chiStar)
  const hdd = (gp.gr - gm.gr) / (2 * h)
  const hdc = (gp.gc - gm.gc) / (2 * h)
  const hcc = (4 + 2 * eps) / (1 - Math.exp(-2 * nu * etaStep * dStar)) - eps + gammaIr
  const hessTrace = hdd + hcc
  const hessDet = hdd * hcc - hdc * hdc

  const invRadKin = backreactionL / etaStep
  const m00 = invRadKin * invRadKin * hdd
  const m01 = invRadKin * hdc
  const m11 = hcc
  const mTr = m00 + m11
  const mDet = m00 * m11 - m01 * m01
  const mDisc = Math.sqrt(Math.max(0, mTr * mTr - 4 * mDet))
  const lamLow = Math.max(0, 0.5 * (mTr - mDisc))
  const lamHigh = Math.max(0, 0.5 * (mTr + mDisc))

  const wInv = Math.exp(etaStep * dStar)
  const irBraneScaleGeV = uvScaleGeV / wInv
  const radionMassGeV = Math.sqrt(lamLow) * irBraneScaleGeV
  const scalarMassChiGeV = Math.sqrt(lamHigh) * irBraneScaleGeV
  const higgsPortalCheckAtRadionMass = evaluateHiggsPortalAtRadionMass(
    radionMassGeV,
    EMPIRICAL_ANCHORS.gutScaleDeltaD5GeV,
  )

  return {
    label,
    warpLaw,
    mPhiSqL2,
    epsilon: eps,
    vUvOverVIr,
    gammaIr,
    backreactionL,
    stabilizedDepthDStar: dStar,
    nearestIntegerDepth: Math.round(dStar),
    predictedWarpInverse: wInv,
    irBraneScaleGeV,
    gradNorm: Math.hypot(grad0.gr, grad0.gc),
    hessTrace,
    hessDet,
    radionMassGeV,
    scalarMassChiGeV,
    radionInside1e8To1e11PortalWindow: radionMassGeV >= 1e8 && radionMassGeV <= 1e11,
    higgsPortalCheckAtRadionMass,
  }
}

function lgammaLanczos(z: number): number {
  const coeffs = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ]
  const g = 7
  const x = z - 1
  let sum = coeffs[0]!
  for (let i = 1; i < coeffs.length; i += 1) {
    sum += coeffs[i]! / (x + i)
  }
  const t = x + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(sum)
}

export function runModuliAndWarpStabilizationLab(): ModuliAndWarpStabilizationResult {
  const moduliScan = scanModuliPotentials()
  const uvLambda = EMPIRICAL_ANCHORS.uvCutoffLambdaF2EqualsF0GeV

  const gwDeltaD5Specs: readonly {
    readonly label: string
    readonly warpLaw: string
    readonly eta: number
    readonly mPhiSq: number
    readonly vRatio: number
    readonly lBack: number
    readonly center: number
  }[] = [
    { label: 'GUT brane: m^2L^2=5/7, v=3, l=0.2 (D* ~ 5.0)', warpLaw: '18^{-D/3}', eta: ETA_HOROSPHERE_3D, mPhiSq: 5 / 7, vRatio: 3.0, lBack: 0.2, center: 5 },
    { label: 'GUT brane: m^2L^2=3/4, v=3, l=0.2 (D* ~ 4.8)', warpLaw: '18^{-D/3}', eta: ETA_HOROSPHERE_3D, mPhiSq: 0.75, vRatio: 3.0, lBack: 0.2, center: 5 },
    { label: 'GUT brane: m^2L^2=2/3, v=3, l=0.2 (D* ~ 5.5)', warpLaw: '18^{-D/3}', eta: ETA_HOROSPHERE_3D, mPhiSq: 2 / 3, vRatio: 3.0, lBack: 0.2, center: 5 },
    { label: 'GUT brane: m^2L^2=5/7, v=3, l=0.05 (weak backr.)', warpLaw: '18^{-D/3}', eta: ETA_HOROSPHERE_3D, mPhiSq: 5 / 7, vRatio: 3.0, lBack: 0.05, center: 5 },
    { label: 'Geodesic warp: m^2L^2=1/2, v=3, l=0.2', warpLaw: '(3+2sqrt2)^{-D}', eta: ETA_GEODESIC, mPhiSq: 0.5, vRatio: 3.0, lBack: 0.2, center: 3 },
  ]
  const gwDeltaD5Rows = gwDeltaD5Specs.map((s) =>
    solveGoldbergerWiseWarpedBrane(s.label, s.warpLaw, s.eta, uvLambda, s.mPhiSq, s.vRatio, 4.0, s.lBack, s.center),
  )

  const refD5 = gwDeltaD5Rows[0]!
  const backreactionTuningForDeltaD5ToHit1e10GeV = refD5.backreactionL * (1e10 / refD5.radionMassGeV)

  const gwPsSpecs: readonly {
    readonly label: string
    readonly mPhiSq: number
    readonly vRatio: number
    readonly lBack: number
  }[] = [
    { label: 'IR Pati-Salam brane: m^2L^2=2/9, v=5/2, l=0.2', mPhiSq: 2 / 9, vRatio: 2.5, lBack: 0.2 },
    { label: 'IR Pati-Salam brane: m^2L^2=1/5, v=5/2, l=0.2', mPhiSq: 0.2, vRatio: 2.5, lBack: 0.2 },
    { label: 'IR Pati-Salam brane: m^2L^2=1/6, v=5/2, l=0.2', mPhiSq: 1 / 6, vRatio: 2.5, lBack: 0.2 },
    { label: 'IR Pati-Salam brane: m^2L^2=1/8, v=2, l=0.1', mPhiSq: 0.125, vRatio: 2.0, lBack: 0.1 },
  ]
  const gwPatiSalamIrBraneRows = gwPsSpecs.map((s) =>
    solveGoldbergerWiseWarpedBrane(s.label, '18^{-D/3}', ETA_HOROSPHERE_3D, uvLambda, s.mPhiSq, s.vRatio, 4.0, s.lBack, 16),
  )

  const exactDLambdaFromHubble =
    (2 * Math.log(EMPIRICAL_ANCHORS.observedDeSitterRadiusOverPlanck)) / Math.log(18)
  const exactDLambdaFromEntropy =
    Math.log(Math.PI * EMPIRICAL_ANCHORS.observedDeSitterRadiusOverPlanck ** 2) / Math.log(18)

  let signChanges = 0
  let prevSign = 0
  for (let d = 1; d <= 200; d += 1) {
    const x = 0.5 * Math.log(18) * d
    const dvFactored = (-4 * 0.5 * Math.log(18) * C_CAS_ONE_SCALAR) / Math.pow(1 - Math.exp(-x), 5)
    const sign = dvFactored > 0 ? 1 : dvFactored < 0 ? -1 : 0
    if (prevSign !== 0 && sign !== prevSign) signChanges += 1
    prevSign = sign
  }
  const fineTuningToPinD97 = Math.exp(-0.5 * Math.log(18) * 97)

  const kyForHubbleScaleD97 = 0.5 * Math.log(18) * 97
  const epsHubble = Math.log(2) / kyForHubbleScaleD97
  const requiredMPhiSqL2ForHubbleD97 = epsHubble * epsHubble + 4 * epsHubble
  const irHubbleScaleAtD97Ev = EMPIRICAL_ANCHORS.reducedPlanckMassGeV * Math.exp(-kyForHubbleScaleD97) * 1e9

  const kyForDarkEnergyScaleD97Half = 0.25 * Math.log(18) * 97
  const epsDe = Math.log(2) / kyForDarkEnergyScaleD97Half
  const requiredMPhiSqL2ForDarkEnergyScale = epsDe * epsDe + 4 * epsDe
  const irDarkEnergyScaleAtD97Ev = EMPIRICAL_ANCHORS.reducedPlanckMassGeV * Math.exp(-kyForDarkEnergyScaleD97Half) * 1e9

  const bpRows: {
    readonly activeFluxCountJ: number
    readonly chargeUnitLabel: string
    readonly log10VacuumCountNvac: number
    readonly log10TypicalSpacingOverMPl4: number
    readonly populatesD97To98Window: boolean
  }[] = []
  for (const [jCount, qVal, qLabel] of [
    [24, 1 / Math.sqrt(24), '1/sqrt(24)'],
    [64, 1 / Math.sqrt(24), '1/sqrt(24)'],
    [128, 1 / Math.sqrt(24), '1/sqrt(24)'],
    [128, 1 / 18, '1/18'],
    [256, 1 / Math.sqrt(24), '1/sqrt(24)'],
  ] as const) {
    const lnVol =
      0.5 * jCount * Math.log(2 * Math.PI) - lgammaLanczos(0.5 * jCount + 1) - jCount * Math.log(qVal)
    const log10Nvac = lnVol / Math.LN10
    const log10Spacing = -(lnVol + Math.log(jCount)) / Math.LN10
    bpRows.push({
      activeFluxCountJ: jCount,
      chargeUnitLabel: qLabel,
      log10VacuumCountNvac: log10Nvac,
      log10TypicalSpacingOverMPl4: log10Spacing,
      populatesD97To98Window: log10Spacing <= -122,
    })
  }

  const alphaGutInvPs = EMPIRICAL_ANCHORS.minimalPatiSalamInverseAlphaGut
  const sBpstPs = 2 * Math.PI * alphaGutInvPs
  const predictedDInstPs = sBpstPs / Math.log(18)
  const expMinusSBpstPs = Math.exp(-sBpstPs)
  const rhoOverFullMPl4 =
    EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4 / EMPIRICAL_ANCHORS.fullPlanckMassGeV ** 4
  const rhoOverRedMPl4 =
    EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4 / EMPIRICAL_ANCHORS.reducedPlanckMassGeV ** 4
  const susySu5AlphaInv = 24.3
  const susySu5DInst = (2 * Math.PI * susySu5AlphaInv) / Math.log(18)

  const dLambdaSelectionAudit: DLambdaSelectionAudit = {
    exactDLambdaFromHubble,
    exactDLambdaFromEntropy,
    casimirMonotonicityProof: {
      maxDerivativeSignChangesOverD1To200: signChanges,
      strictlyMonotonicRunawayWithoutFineTuning: signChanges === 0,
      fineTuningRequiredToPinD97: fineTuningToPinD97,
    },
    goldbergerWiseAtD97: {
      kyForHubbleScaleD97,
      requiredMPhiSqL2ForHubbleD97,
      irHubbleScaleAtD97Ev,
      kyForDarkEnergyScaleD97Half,
      requiredMPhiSqL2ForDarkEnergyScale,
      irDarkEnergyScaleAtD97Ev,
      cancelsUvAndEwVacuumEnergy: false,
    },
    boussoPolchinskiM640: {
      b2M640: 953,
      rows: bpRows,
      uniquelySelectsD97WithoutAnthropicOrMeasure: false,
    },
    instantonGauginoCondensateCheck: {
      alphaGutInvPatiSalam: alphaGutInvPs,
      sBpstPatiSalam: sBpstPs,
      predictedDInstPatiSalam: predictedDInstPs,
      expMinusSBpstPatiSalam: expMinusSBpstPs,
      observedRhoLambdaOverFullMPl4: rhoOverFullMPl4,
      observedRhoLambdaOverReducedMPl4: rhoOverRedMPl4,
      ratioToFullMPl4: rhoOverFullMPl4 / expMinusSBpstPs,
      susySu5AlphaGutInv: susySu5AlphaInv,
      susySu5PredictedDInst: susySu5DInst,
      susySu5ExpMinusS: Math.exp(-2 * Math.PI * susySu5AlphaInv),
      sensitivityFactorPerPlusMinus1AlphaInv: Math.exp(2 * Math.PI),
      requiresPriorPerturbativeCcCancellation: true,
    },
    honestVerdict:
      'OPEN SELECTION PROBLEM: Pure Casimir is strictly monotonic; GW sets an IR meV (ky=70.1) or Hubble (ky=140.2) brane without cancelling UV/EW vacuum energy; Bousso-Polchinski on M_640 populates D=97..98 densely for J>=128 (q=1/18) without uniquely selecting it; M_96 BPST instanton / SU(2) gaugino condensate gives D_inst = 2*pi*alpha_GUT^{-1}/ln(18) = 98.11 (exp(-283.56) = 7.10e-124 vs rho_Lambda/M_Pl,full^4 = 1.15e-123, ratio 1.62x) ONLY conditional on prior perturbative UV+EW+QCD CC cancellation.',
  }

  return {
    moduliScan,
    gwDeltaD5Rows,
    gwPatiSalamIrBraneRows,
    backreactionTuningForDeltaD5ToHit1e10GeV,
    dLambdaSelectionAudit,
  }
}

// =================================================================================================
// MASTER PIPELINE
// =================================================================================================

export interface QuarkCkmAndModuliStabilizationReport {
  readonly moduliAndWarp: ModuliAndWarpStabilizationResult
  readonly quarkAndSpin10: QuarkSpin10UnificationResult
}

export function runQuarkCkmAndModuliStabilizationLab(): QuarkCkmAndModuliStabilizationReport {
  const moduliAndWarp = runModuliAndWarpStabilizationLab()
  const scan = moduliAndWarp.moduliScan
  const quarkAndSpin10 = runQuarkSpin10UnificationLab(
    scan.dynamicalTauM2N0Ds,
    scan.dynamicalTauM3N0Ds,
    scan.dynamicalTauM1N0Ads,
    scan.dynamicalTauArc1N24,
  )
  return { moduliAndWarp, quarkAndSpin10 }
}
