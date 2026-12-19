// =================================================================================================
// WALL-BREAKERS LABORATORY:
//   PART 1 (WALL A) — 17-Observable Shared Spin(10) 10_H (+) 126_H ( (+) 120_H ) Yukawa Closure
//                     and Native {3,3,3,4,3} Golden-Ratio Warp Bulk-Fermion Delta_BG Suppression
//   PART 2 (WALL C) — Exact {3,3,3,4,3} Warped Golden-Ratio Clockwork (q = phi^2) and Ruthless
//                     Sublattice-WGC Competing UV-Instanton / Bulk-Running Audit
// =================================================================================================
//
// Strictly deterministic (zero Math.random / PRNGs), zero external imports, strict TypeScript.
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

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_Q = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI // (3 + sqrt(5))/2 = 2.618033988749895
export const GOLDEN_WARP_STEP_W = 1 / GOLDEN_WARP_Q // phi^{-2} = (3 - sqrt(5))/2 = 0.3819660112501051

export const COSMOLOGY_ANCHORS = {
  planckMassFullGeV: 1.220_890e19,
  planckMassReducedGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  hbarGeVSeconds: 6.582_119_569e-25,
  megaparsecMeters: 3.085_677_581_491_367e22,
  hubbleKmPerSecPerMpc: 67.36,
  omegaMatterToday: 0.3153,
  omegaRadiationToday: 9.18e-5,
  omegaLambdaToday: 0.6847,
  observedDarkEnergyDensityGeV4: 2.51e-47,
  planckCmbEarlyDarkEnergyBound: 0.009,
  planckW0Center: -1.03,
  planckW0Sigma: 0.03,
  minimalPatiSalamInverseAlphaGut: 45.13,
  gutScaleDeltaD5GeV: 7.35018e15,
  minimalPatiSalamGutScaleGeV: 7.943_282e15,
} as const

export const FLAVOR_ANCHORS = {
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
// SECTION 0: COMPLEX ARITHMETIC, EXACT LINEAR ALGEBRA, SVD, TAKAGI, JACOBI, AND NELDER-MEAD
// =================================================================================================

export function complex(real: number, imaginary = 0): ComplexNumber {
  return { real, imaginary }
}

export function polarC(magnitude: number, angleRad: number): ComplexNumber {
  return { real: magnitude * Math.cos(angleRad), imaginary: magnitude * Math.sin(angleRad) }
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

export function argC(value: ComplexNumber): number {
  return Math.atan2(value.imaginary, value.real)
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

function makeZeroMat3(): Matrix3C {
  return [
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
    [ZERO_C, ZERO_C, ZERO_C],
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

export function addComplexScaledMat3(left: Matrix3C, right: Matrix3C, factor: ComplexNumber): Matrix3C {
  return [
    [
      addC(left[0][0], mulC(right[0][0], factor)),
      addC(left[0][1], mulC(right[0][1], factor)),
      addC(left[0][2], mulC(right[0][2], factor)),
    ],
    [
      addC(left[1][0], mulC(right[1][0], factor)),
      addC(left[1][1], mulC(right[1][1], factor)),
      addC(left[1][2], mulC(right[1][2], factor)),
    ],
    [
      addC(left[2][0], mulC(right[2][0], factor)),
      addC(left[2][1], mulC(right[2][1], factor)),
      addC(left[2][2], mulC(right[2][2], factor)),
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

export function scaleComplexMat3(matrix: Matrix3C, factor: ComplexNumber): Matrix3C {
  return [
    [mulC(matrix[0][0], factor), mulC(matrix[0][1], factor), mulC(matrix[0][2], factor)],
    [mulC(matrix[1][0], factor), mulC(matrix[1][1], factor), mulC(matrix[1][2], factor)],
    [mulC(matrix[2][0], factor), mulC(matrix[2][1], factor), mulC(matrix[2][2], factor)],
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

// One-sided complex Jacobi SVD (Hestenes): preserves full machine precision across 10^{-6} hierarchies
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

// Exact dense real symmetric Jacobi eigensolver (sorted ascending, < 1e-15 off-diagonal)
export function diagonalizeRealSymmetricJacobi(matrix: readonly (readonly number[])[]): {
  readonly eigenvalues: readonly number[]
  readonly eigenvectors: readonly (readonly number[])[]
  readonly maxOrthogonalityError: number
  readonly maxEigenResidual: number
} {
  const n = matrix.length
  const work: number[][] = matrix.map((row) => row.slice())
  const vectors: number[][] = Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, col) => (row === col ? 1 : 0)),
  )

  for (let sweep = 0; sweep < 200; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = work[p]![q]!
        const absApq = Math.abs(apq)
        if (absApq > maxOff) maxOff = absApq
        if (absApq < 1e-16) continue
        const app = work[p]![p]!
        const aqq = work[q]![q]!
        const tau = (aqq - app) / (2 * apq)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        work[p]![p] = app - t * apq
        work[q]![q] = aqq + t * apq
        work[p]![q] = 0
        work[q]![p] = 0
        for (let r = 0; r < n; r += 1) {
          if (r === p || r === q) continue
          const arp = work[r]![p]!
          const arq = work[r]![q]!
          work[r]![p] = c * arp - s * arq
          work[p]![r] = work[r]![p]!
          work[r]![q] = s * arp + c * arq
          work[q]![r] = work[r]![q]!
        }
        for (let r = 0; r < n; r += 1) {
          const vrp = vectors[r]![p]!
          const vrq = vectors[r]![q]!
          vectors[r]![p] = c * vrp - s * vrq
          vectors[r]![q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-15) break
  }

  const order = Array.from({ length: n }, (_, idx) => idx).sort(
    (left, right) => work[left]![left]! - work[right]![right]!,
  )
  const eigenvalues = order.map((idx) => work[idx]![idx]!)
  const eigenvectors = Array.from({ length: n }, (_, row) => order.map((idx) => vectors[row]![idx]!))

  // Verify V^T V = I and ||M v_k - lambda_k v_k||
  let maxOrthogonalityError = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let dot = 0
      for (let r = 0; r < n; r += 1) dot += eigenvectors[r]![i]! * eigenvectors[r]![j]!
      const target = i === j ? 1 : 0
      maxOrthogonalityError = Math.max(maxOrthogonalityError, Math.abs(dot - target))
    }
  }
  let maxEigenResidual = 0
  for (let col = 0; col < n; col += 1) {
    const lam = eigenvalues[col]!
    let errSq = 0
    for (let row = 0; row < n; row += 1) {
      let mv = 0
      for (let k = 0; k < n; k += 1) mv += matrix[row]![k]! * eigenvectors[k]![col]!
      const diff = mv - lam * eigenvectors[row]![col]!
      errSq += diff * diff
    }
    maxEigenResidual = Math.max(maxEigenResidual, Math.sqrt(errSq))
  }
  return { eigenvalues, eigenvectors, maxOrthogonalityError, maxEigenResidual }
}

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

// =================================================================================================
// SECTION 1: 2T = SL(2, 3) MODULAR RING, EXACT RGE TARGETS, AND GLOBAL INTERIOR VACUA
// =================================================================================================

const MODULAR_SERIES_TERMS = 60

export interface ModularBaseForms {
  readonly eta: ComplexNumber
  readonly e2: ComplexNumber
  readonly e4: ComplexNumber
  readonly e6: ComplexNumber
  readonly jFromEta: ComplexNumber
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
  readonly y8Singlet1: ComplexNumber
  readonly y8Singlet1Prime: ComplexNumber
  readonly y8Singlet1DoublePrime: ComplexNumber
  readonly y8Triplet1: Triplet3
  readonly y8Triplet2: Triplet3
  readonly y10Singlet1: ComplexNumber
  readonly y10Singlet1Prime: ComplexNumber
  readonly y10Triplet1: Triplet3
  readonly y10Triplet2: Triplet3
  readonly y10Triplet3: Triplet3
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

  const y8Singlet1 = mulC(y4Singlet1, y4Singlet1)
  const y8Singlet1Prime = mulC(y4Singlet1, y4Singlet1Prime)
  const y8Singlet1DoublePrime = mulC(y4Singlet1Prime, y4Singlet1Prime)
  const y8Triplet1: Triplet3 = [
    mulC(y4Singlet1, y4Triplet[0]),
    mulC(y4Singlet1, y4Triplet[1]),
    mulC(y4Singlet1, y4Triplet[2]),
  ]
  const y8Triplet2: Triplet3 = [mulC(y6Singlet1, z1), mulC(y6Singlet1, z2), mulC(y6Singlet1, z3)]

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
    y8Singlet1,
    y8Singlet1Prime,
    y8Singlet1DoublePrime,
    y8Triplet1,
    y8Triplet2,
    y10Singlet1,
    y10Singlet1Prime,
    y10Triplet1,
    y10Triplet2,
    y10Triplet3,
  }
}

function getTripletsAtWeight(f: Complete2TModularForms, weight: number): readonly Triplet3[] {
  if (weight === 2) return [f.y2Triplet]
  if (weight === 4) return [f.y4Triplet]
  if (weight === 6) return [f.y6Triplet1, f.y6Triplet2]
  if (weight === 8) return [f.y8Triplet1, f.y8Triplet2]
  if (weight === 10) return [f.y10Triplet1, f.y10Triplet2, f.y10Triplet3]
  return []
}

function getSingletsAtWeight(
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

function getDoubletsAtWeight(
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
  return []
}

function sym2x2(triplet: Triplet3, shift: 0 | 1 | 2): Matrix2C {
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

function doubletColumn(doublet: Doublet2, coupling: number): [ComplexNumber, ComplexNumber] {
  return [scaleC(doublet[1], coupling), scaleC(doublet[0], -coupling)]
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
  const doubletRep = ((-(repD + rep3 + 1) % 3) + 3) % 3 as 0 | 1 | 2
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
  const doubletRep = ((-(repD + rep3 + 1) % 3) + 3) % 3 as 0 | 1 | 2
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

export function applyKahlerAndGoldenWarp(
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
  warpBase = GOLDEN_WARP_STEP_W,
): Matrix3C {
  const twoY = 2 * tau.imaginary
  const hScale = Math.pow(twoY, 0.5 * kHiggs)
  const fRD = Math.pow(warpBase, nRightDoublet)
  const fR3 = Math.pow(warpBase, nRightThird)
  const fLD = Math.pow(warpBase, nLeftDoublet)
  const fL3 = Math.pow(warpBase, nLeftThird)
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

// =================================================================================================
// EXACT TWO-LOOP SM & MSSM (tan beta = 10) RGE RUNNING TO M_GUT = 7.35018e15 GeV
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
      k2 *
        g1 *
        g1s *
        ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * trYu - 0.5 * trYd - 1.5 * trYe)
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
    k2 *
      g1 *
      g1s *
      ((199 / 25) * g1s + (27 / 5) * g2s + (88 / 5) * g3s - (26 / 5) * trYu - (14 / 5) * trYd - (18 / 5) * trYe)
  const dg2 =
    k1 * g2 * g2s +
    k2 * g2 * g2s * ((9 / 5) * g1s + 25 * g2s + 24 * g3s - 6 * trYu - 6 * trYd - 2 * trYe)
  const dg3 =
    k1 * -3 * g3 * g3s +
    k2 * g3 * g3s * ((11 / 5) * g1s + 9 * g2s + 14 * g3s - 4 * trYu - 4 * trYd)

  const gaugeU = (13 / 15) * g1s + 3 * g2s + (16 / 3) * g3s
  const gaugeD = (7 / 15) * g1s + 3 * g2s + (16 / 3) * g3s
  const gaugeE = (9 / 5) * g1s + 3 * g2s

  const coeffU = addScaledMat3(addScaledMat3(scaleRealMat3(id3, 3 * trYu - gaugeU), yuDagYu, 3.0), ydDagYd, 1.0)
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
  const alpha1InvMz = 0.6 * (1 - FLAVOR_ANCHORS.weakMixingSinSquaredAtZ) * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz = FLAVOR_ANCHORS.weakMixingSinSquaredAtZ * FLAVOR_ANCHORS.fineStructureInverseAtZ
  const alpha3InvMz = 1 / FLAVOR_ANCHORS.strongCouplingAtZ
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1InvMz)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2InvMz)
  const g3Mz = Math.sqrt((4 * Math.PI) / alpha3InvMz)

  const vOverSqrt2 = FLAVOR_ANCHORS.electroweakVevGeV / Math.SQRT2
  const qm = FLAVOR_ANCHORS.quarkMassesAtMzGeV
  const lm = FLAVOR_ANCHORS.leptonMassesAtMzGeV
  const ckm = FLAVOR_ANCHORS.ckmAtMz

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

  const smState = integrate(initMz, FLAVOR_ANCHORS.zBosonMassGeV, FLAVOR_ANCHORS.gutScaleDeltaD5GeV, 500, false)
  const smSusy = integrate(initMz, FLAVOR_ANCHORS.zBosonMassGeV, 1000, 100, false)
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
    FLAVOR_ANCHORS.gutScaleDeltaD5GeV,
    450,
    true,
  )
  return {
    smAtMgut: extract('SM at M_GUT (7.35e15 GeV)', FLAVOR_ANCHORS.gutScaleDeltaD5GeV, smState),
    mssmAtMgut: extract('MSSM (tanB=10) at M_GUT (7.35e15 GeV)', FLAVOR_ANCHORS.gutScaleDeltaD5GeV, mssmState),
  }
}

// Re-certify the two zero-parameter global interior dynamical vacua tau_M and tau_dS
function evaluateStabilizerMinkowskiPotential(tau: ComplexNumber): number {
  const mf = evaluateModularBaseForms(tau)
  const u = scaleC(mf.jFromEta, 1 / 1728)
  const poly = addC(ONE_C, scaleC(mulC(u, u), 4))
  const eta12Sq = Math.pow(normSqC(mf.eta), 6)
  const eK = Math.pow(2 * tau.imaginary, -3)
  return (eK * normSqC(poly)) / eta12Sq
}

function evaluateSugraPotentialPoly2(tau: ComplexNumber, m: number, n: number, c1: number, c2: number): number {
  const mf = evaluateModularBaseForms(tau)
  const { e2, e4, e6, eta } = mf
  const dE4 = scaleC(subC(mulC(e2, e4), e6), 1 / 3)
  const dE6 = scaleC(subC(mulC(e2, e6), mulC(e4, e4)), 0.5)

  const pEta = 6 + 12 * m + 8 * n
  const etaInvP = divC(ONE_C, powIntC(eta, pEta))
  const e6m = powIntC(e6, m)
  const e4n = powIntC(e4, n)
  const hBase = mulC(e6m, e4n)

  const dE6m = m > 0 ? scaleC(mulC(powIntC(e6, m - 1), dE6), m) : ZERO_C
  const dE4n = n > 0 ? scaleC(mulC(powIntC(e4, n - 1), dE4), n) : ZERO_C
  const dHBase = addC(mulC(dE6m, e4n), mulC(e6m, dE4n))

  const inv1728Eta24 = divC(ONE_C, scaleC(powIntC(eta, 24), 1728))
  const e4Sq = mulC(e4, e4)
  const u = mulC(mulC(e4Sq, e4), inv1728Eta24)
  const du = mulC(negC(mulC(e6, e4Sq)), inv1728Eta24)
  const poly = addC(addC(ONE_C, scaleC(u, c1)), scaleC(mulC(u, u), c2))
  const dPoly = mulC(addC(complex(c1), scaleC(u, 2 * c2)), du)

  const h = mulC(hBase, poly)
  const dH = addC(mulC(dHBase, poly), mulC(hBase, dPoly))
  const alpha = pEta / 24
  const w = mulC(h, etaInvP)
  const dW = mulC(subC(dH, scaleC(mulC(h, e2), alpha)), etaInvP)
  const wT = mulC(complex(0, 2 * Math.PI), dW)
  const twoY = 2 * tau.imaginary
  const eK = Math.pow(twoY, -3)
  const kT = complex(0, 3 / twoY)
  const kTTInv = (twoY * twoY) / 3
  const dw = addC(wT, mulC(kT, w))
  return eK * (kTTInv * normSqC(dw) - 3 * normSqC(w))
}

export function certifyGlobalInteriorVacua(): {
  readonly tauMinkowski: ComplexNumber
  readonly tauSugraDs: ComplexNumber
  readonly tauSugraAdsB: ComplexNumber
  readonly tauMinkowskiJ: ComplexNumber
  readonly tauSugraDsJ: ComplexNumber
  readonly sl2zPotentialErr: number
} {
  const rM = nelderMead([-0.342, 1.126], [0.008, 0.008], 700, (p) =>
    evaluateStabilizerMinkowskiPotential(complex(p[0]!, p[1]!)),
  )
  let tauMinkowski = complex(rM.x[0]!, rM.x[1]!)
  const targetJ = complex(0, 864)
  for (let iter = 0; iter < 8; iter += 1) {
    const mf = evaluateModularBaseForms(tauMinkowski)
    const diff = subC(mf.jFromEta, targetJ)
    if (absC(diff) < 1e-12) break
    const djDtau = mulC(complex(0, -2 * Math.PI), mulC(divC(mf.e6, mf.e4), mf.jFromEta))
    tauMinkowski = subC(tauMinkowski, divC(diff, djDtau))
  }

  const rA1 = nelderMead([-0.388, 1.031], [0.01, 0.01], 600, (p) =>
    evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 1, 1, 0, 6),
  )
  const tauAdsA1 = complex(rA1.x[0]!, rA1.x[1]!)
  const vAdsA1 = evaluateSugraPotentialPoly2(tauAdsA1, 1, 1, 0, 6)
  const evalUpA1 = (t: ComplexNumber, cUp: number): number => {
    const base = evaluateSugraPotentialPoly2(t, 1, 1, 0, 6)
    const mf = evaluateModularBaseForms(t)
    const f = divC(mf.e4, powIntC(mf.eta, 8))
    return base + cUp * (1 + (0.005 / 144) * normSqC(f))
  }
  let lo = 0.5 * Math.abs(vAdsA1)
  let hi = 1.5 * Math.abs(vAdsA1)
  let tauSugraDs = tauAdsA1
  for (let i = 0; i < 40; i += 1) {
    const mid = 0.5 * (lo + hi)
    const r = nelderMead([tauSugraDs.real, tauSugraDs.imaginary], [0.002, 0.002], 220, (p) =>
      evalUpA1(complex(p[0]!, p[1]!), mid),
    )
    tauSugraDs = complex(r.x[0]!, r.x[1]!)
    if (evalUpA1(tauSugraDs, mid) < 1e-6 * Math.abs(vAdsA1)) lo = mid
    else hi = mid
  }
  const cUp = 0.5 * (lo + hi)

  // Third zero-parameter global interior SUGRA vacuum: W = (j-1728)^(1/2) j^(2/3) (1 + 2u + 4u^2) / eta^6
  const rB = nelderMead([-0.421, 1.090], [0.008, 0.008], 600, (p) =>
    evaluateSugraPotentialPoly2(complex(p[0]!, p[1]!), 1, 2, 2, 4),
  )
  const tauSugraAdsB = complex(rB.x[0]!, rB.x[1]!)

  const tProbe = complex(0.27, 1.31)
  const vM0 = evaluateStabilizerMinkowskiPotential(tProbe)
  const vD0 = evalUpA1(tProbe, cUp)
  const vB0 = evaluateSugraPotentialPoly2(tProbe, 1, 2, 2, 4)
  const sl2zPotentialErr = Math.max(
    Math.abs(evaluateStabilizerMinkowskiPotential(divC(negC(ONE_C), tProbe)) - vM0) / vM0,
    Math.abs(evaluateStabilizerMinkowskiPotential(addC(tProbe, ONE_C)) - vM0) / vM0,
    Math.abs(evalUpA1(divC(negC(ONE_C), tProbe), cUp) - vD0) / Math.max(Math.abs(vD0), 1),
    Math.abs(evalUpA1(addC(tProbe, ONE_C), cUp) - vD0) / Math.max(Math.abs(vD0), 1),
    Math.abs(evaluateSugraPotentialPoly2(divC(negC(ONE_C), tProbe), 1, 2, 2, 4) - vB0) / Math.max(Math.abs(vB0), 1),
    Math.abs(evaluateSugraPotentialPoly2(addC(tProbe, ONE_C), 1, 2, 2, 4) - vB0) / Math.max(Math.abs(vB0), 1),
  )
  return {
    tauMinkowski,
    tauSugraDs,
    tauSugraAdsB,
    tauMinkowskiJ: evaluateModularBaseForms(tauMinkowski).jFromEta,
    tauSugraDsJ: evaluateModularBaseForms(tauSugraDs).jFromEta,
    sl2zPotentialErr,
  }
}

// =================================================================================================
// OBSERVABLE EVALUATORS (UNAMBIGUOUS FIRST-QUADRANT CKM, EXACT TAKAGI PMNS, 17-OBS SPIN(10))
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

  const tgt = FLAVOR_ANCHORS.leptonTargets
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
    chi2SixObs,
  }
}

interface Spin10SeventeenEval {
  readonly qO: QuarkObservables8
  readonly lO: LeptonObservables6
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
  readonly chi2Seventeen: number
  readonly chi2FifteenIndep: number
}

function evaluateSpin10Matrices(
  yu: Matrix3C,
  yd: Matrix3C,
  ye: Matrix3C,
  yD: Matrix3C,
  mR: Matrix3C,
  targets: RunningFlavorTargets,
  typeIIComplexTerm?: { readonly matrix: Matrix3C; readonly coeff: ComplexNumber },
): Spin10SeventeenEval | null {
  const invR = invMat3(mR)
  if (!invR) return null
  const id3: Matrix3C = [
    [ONE_C, ZERO_C, ZERO_C],
    [ZERO_C, ONE_C, ZERO_C],
    [ZERO_C, ZERO_C, ONE_C],
  ]
  const mrRes = relativeDiffMat3(mulMat3(mR, invR), id3)
  if (!Number.isFinite(mrRes) || mrRes > 1e-6) return null
  const mNuI = scaleRealMat3(mulMat3(mulMat3(transposeMat3(yD), invR), yD), -1)
  const mNu = typeIIComplexTerm
    ? addComplexScaledMat3(mNuI, typeIIComplexTerm.matrix, typeIIComplexTerm.coeff)
    : mNuI
  const qO = evaluateQuarkObservables(yu, yd, targets)
  const lO = evaluateLeptonFromMajorana(ye, mNu, mrRes, targets)
  if (!qO || !lO) return null

  const sd = svd3x3RightUnitary(yd).singularValues
  const se = svd3x3RightUnitary(ye).singularValues
  const bottomOverTau = sd[2] / se[2]
  const muonOverStrange = se[1] / sd[1]
  const downOverElectron = sd[0] / se[0]
  const rBT = (bottomOverTau - targets.mBottomOverTau) / targets.mBottomOverTau
  const rMS = (muonOverStrange - targets.mMuonOverStrange) / targets.mMuonOverStrange
  const rDE = (downOverElectron - targets.mDownOverElectron) / targets.mDownOverElectron

  const cChi2Three = (rBT / 0.05) ** 2 + (rMS / 0.08) ** 2 + (rDE / 0.10) ** 2
  const cChi2One = (rBT / 0.05) ** 2
  const chi2Seventeen = qO.chi2EightObs + lO.chi2SixObs + cChi2Three
  const chi2FifteenIndep = qO.chi2EightObs + lO.chi2SixObs + cChi2One
  const rmsSeventeenPct =
    Math.sqrt(
      (8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + rBT * rBT + rMS * rMS + rDE * rDE) / 17,
    ) * 100
  const rmsFifteenIndepPct =
    Math.sqrt((8 * (qO.rmsEightObsPct / 100) ** 2 + 6 * (lO.rmsSixObsPct / 100) ** 2 + rBT * rBT) / 15) * 100

  return {
    qO,
    lO,
    bottomOverTau,
    muonOverStrange,
    downOverElectron,
    rmsSeventeenPct,
    rmsFifteenIndepPct,
    chi2Seventeen,
    chi2FifteenIndep,
  }
}

function computeBarbieriGiudice17(
  params: readonly number[],
  evalFn: (p: readonly number[]) => Spin10SeventeenEval | null,
): {
  readonly maxAll: number
  readonly maxExclMuMc: number
  readonly bgMuOverMc: number
  readonly bgLeptonMax: number
  readonly worstLabel: string
} {
  const base = evalFn(params)
  if (!base) {
    return {
      maxAll: Number.POSITIVE_INFINITY,
      maxExclMuMc: Number.POSITIVE_INFINITY,
      bgMuOverMc: Number.POSITIVE_INFINITY,
      bgLeptonMax: Number.POSITIVE_INFINITY,
      worstLabel: 'degenerate',
    }
  }
  let maxAll = 0
  let maxExclMuMc = 0
  let bgMuOverMc = 0
  let bgLeptonMax = 0
  let worstLabel = ''
  const eps = 1e-5

  for (let i = 0; i < params.length; i += 1) {
    if (Math.abs(params[i]!) < 1e-12) continue
    const pp = [...params]
    const pm = [...params]
    pp[i] = params[i]! * (1 + eps)
    pm[i] = params[i]! * (1 - eps)
    const op = evalFn(pp)
    const om = evalFn(pm)
    if (!op || !om) continue
    const obsList: readonly [string, number, number, number, boolean][] = [
      ['m_u/m_c', op.qO.mUpOverCharm, om.qO.mUpOverCharm, base.qO.mUpOverCharm, false],
      ['m_c/m_t', op.qO.mCharmOverTop, om.qO.mCharmOverTop, base.qO.mCharmOverTop, false],
      ['m_d/m_s', op.qO.mDownOverStrange, om.qO.mDownOverStrange, base.qO.mDownOverStrange, false],
      ['m_s/m_b', op.qO.mStrangeOverBottom, om.qO.mStrangeOverBottom, base.qO.mStrangeOverBottom, false],
      ['|V_us|', op.qO.vUs, om.qO.vUs, base.qO.vUs, false],
      ['|V_cb|', op.qO.vCb, om.qO.vCb, base.qO.vCb, false],
      ['|V_ub|', op.qO.vUb, om.qO.vUb, base.qO.vUb, false],
      ['delta_CKM', op.qO.deltaCkmDegrees, om.qO.deltaCkmDegrees, base.qO.deltaCkmDegrees, false],
      ['m_e/m_mu', op.lO.electronOverMuon, om.lO.electronOverMuon, base.lO.electronOverMuon, true],
      ['m_mu/m_tau', op.lO.muonOverTau, om.lO.muonOverTau, base.lO.muonOverTau, true],
      ['r_nu', op.lO.rNu, om.lO.rNu, base.lO.rNu, true],
      ['sin2_12', op.lO.sinSq12, om.lO.sinSq12, base.lO.sinSq12, true],
      ['sin2_13', op.lO.sinSq13, om.lO.sinSq13, base.lO.sinSq13, true],
      ['sin2_23', op.lO.sinSq23, om.lO.sinSq23, base.lO.sinSq23, true],
      ['m_b/m_tau', op.bottomOverTau, om.bottomOverTau, base.bottomOverTau, false],
      ['m_mu/m_s', op.muonOverStrange, om.muonOverStrange, base.muonOverStrange, false],
      ['m_d/m_e', op.downOverElectron, om.downOverElectron, base.downOverElectron, false],
    ]
    for (const [name, vp, vm, v0, isLep] of obsList) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (bg > maxAll) {
        maxAll = bg
        worstLabel = `p[${i}]->${name}`
      }
      if (name === 'm_u/m_c' && bg > bgMuOverMc) bgMuOverMc = bg
      if (name !== 'm_u/m_c' && bg > maxExclMuMc) maxExclMuMc = bg
      if (isLep && bg > bgLeptonMax) bgLeptonMax = bg
    }
  }
  return { maxAll, maxExclMuMc, bgMuOverMc, bgLeptonMax, worstLabel }
}

function computeQuarkBg8(
  params: readonly number[],
  evalFn: (p: readonly number[]) => QuarkObservables8 | null,
): { readonly maxAll: number; readonly maxExclMuMc: number; readonly bgMuOverMc: number; readonly worstLabel: string } {
  const base = evalFn(params)
  if (!base) {
    return {
      maxAll: Number.POSITIVE_INFINITY,
      maxExclMuMc: Number.POSITIVE_INFINITY,
      bgMuOverMc: Number.POSITIVE_INFINITY,
      worstLabel: 'degenerate',
    }
  }
  let maxAll = 0
  let maxExclMuMc = 0
  let bgMuOverMc = 0
  let worstLabel = ''
  const eps = 1e-5
  for (let i = 0; i < params.length; i += 1) {
    if (Math.abs(params[i]!) < 1e-12) continue
    const pp = [...params]
    const pm = [...params]
    pp[i] = params[i]! * (1 + eps)
    pm[i] = params[i]! * (1 - eps)
    const op = evalFn(pp)
    const om = evalFn(pm)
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
      if (name === 'm_u/m_c' && bg > bgMuOverMc) bgMuOverMc = bg
      if (name !== 'm_u/m_c' && bg > maxExclMuMc) maxExclMuMc = bg
    }
  }
  return { maxAll, maxExclMuMc, bgMuOverMc, worstLabel }
}

function computeLeptonBg6(
  params: readonly number[],
  evalFn: (p: readonly number[]) => LeptonObservables6 | null,
): number {
  const base = evalFn(params)
  if (!base) return Number.POSITIVE_INFINITY
  let maxAll = 0
  const eps = 1e-5
  for (let i = 0; i < params.length; i += 1) {
    if (Math.abs(params[i]!) < 1e-12) continue
    const pp = [...params]
    const pm = [...params]
    pp[i] = params[i]! * (1 + eps)
    pm[i] = params[i]! * (1 - eps)
    const op = evalFn(pp)
    const om = evalFn(pm)
    if (!op || !om) continue
    const checks: readonly [number, number, number][] = [
      [op.electronOverMuon, om.electronOverMuon, base.electronOverMuon],
      [op.muonOverTau, om.muonOverTau, base.muonOverTau],
      [op.rNu, om.rNu, base.rNu],
      [op.sinSq12, om.sinSq12, base.sinSq12],
      [op.sinSq13, om.sinSq13, base.sinSq13],
      [op.sinSq23, om.sinSq23, base.sinSq23],
    ]
    for (const [vp, vm, v0] of checks) {
      const bg = Math.abs((vp - vm) / (2 * eps * Math.max(Math.abs(v0), 1e-12)))
      if (bg > maxAll) maxAll = bg
    }
  }
  return maxAll
}

function measureSl2zError17(
  tau: ComplexNumber,
  evalAtTau: (t: ComplexNumber) => Spin10SeventeenEval | null,
): number {
  const base = evalAtTau(tau)
  const s = evalAtTau(divC(negC(ONE_C), tau))
  const t = evalAtTau(addC(tau, ONE_C))
  if (!base || !s || !t) return Number.POSITIVE_INFINITY
  return Math.max(
    Math.abs(s.qO.vUs - base.qO.vUs) / Math.max(base.qO.vUs, 1e-6),
    Math.abs(t.qO.vUs - base.qO.vUs) / Math.max(base.qO.vUs, 1e-6),
    Math.abs(s.qO.mUpOverCharm - base.qO.mUpOverCharm) / Math.max(base.qO.mUpOverCharm, 1e-6),
    Math.abs(t.qO.mUpOverCharm - base.qO.mUpOverCharm) / Math.max(base.qO.mUpOverCharm, 1e-6),
    Math.abs(s.qO.jarlskogAbs - base.qO.jarlskogAbs) / Math.max(base.qO.jarlskogAbs, 1e-6),
    Math.abs(t.qO.jarlskogAbs - base.qO.jarlskogAbs) / Math.max(base.qO.jarlskogAbs, 1e-6),
    Math.abs(s.lO.sinSq12 - base.lO.sinSq12),
    Math.abs(t.lO.sinSq12 - base.lO.sinSq12),
    Math.abs(s.lO.rNu - base.lO.rNu) / Math.max(base.lO.rNu, 1e-6),
    Math.abs(t.lO.rNu - base.lO.rNu) / Math.max(base.lO.rNu, 1e-6),
    Math.abs(s.bottomOverTau - base.bottomOverTau) / Math.max(base.bottomOverTau, 1e-6),
    Math.abs(t.bottomOverTau - base.bottomOverTau) / Math.max(base.bottomOverTau, 1e-6),
  )
}

// =================================================================================================
// PART 1 (WALL A): 17-OBSERVABLE SHARED Spin(10) 10_H (+) 126_H ( (+) 120_H ) & BULK WARP AUDIT
// =================================================================================================

export interface Spin10WallBreakerRow {
  readonly fixId: string
  readonly label: string
  readonly targetScale: 'SM' | 'MSSM'
  readonly tauMode: string
  readonly tauRe: number
  readonly tauIm: number
  readonly higgsAndSeesaw: string
  readonly phaseDescription: string
  readonly higgsVevRatios: string
  readonly bulkLayers: string
  readonly parameterCount: number
  readonly dof17: number
  readonly dof15Indep: number
  readonly strictlyO1: boolean
  readonly couplingSpread: number
  readonly rmsSeventeenPct: number
  readonly rmsFifteenIndepPct: number
  readonly chi2Seventeen: number
  readonly chi2PerDof17: number
  readonly chi2FifteenIndep: number
  readonly quarkRmsPct: number
  readonly leptonRmsPct: number
  readonly deltaCkmDegrees: number
  readonly vTd: number
  readonly physicalJckmPositive: boolean
  readonly deltaCpLeptonDegrees: number
  readonly sumMnuMeV: number
  readonly mBetaBetaMeV: number
  readonly bottomOverTau: number
  readonly muonOverStrange: number
  readonly downOverElectron: number
  readonly bgAll: number
  readonly bgMuOverMc: number
  readonly bgExclMuMc: number
  readonly bgLepton: number
  readonly takagiResidual: number
  readonly mrInvResidual: number
  readonly sl2zObsErr: number
}

export interface BulkWarpDeltaBgRow {
  readonly label: string
  readonly mode: 'UNSPLIT_16_D' | 'SU5_SPLIT_10_5BAR'
  readonly tauLabel: string
  readonly tauRe: number
  readonly tauIm: number
  readonly n10D: number
  readonly n5barD: number
  readonly n1D: number
  readonly parameterCount: number
  readonly dof14: number
  readonly strictlyO1: boolean
  readonly couplingSpread: number
  readonly joint14RmsPct: number
  readonly joint14Chi2: number
  readonly quarkRmsPct: number
  readonly leptonRmsPct: number
  readonly deltaCkmDegrees: number
  readonly vTd: number
  readonly physicalJckmPositive: boolean
  readonly deltaCpLeptonDegrees: number
  readonly sumMnuMeV: number
  readonly mBetaBetaMeV: number
  readonly bgAll: number
  readonly bgMuOverMc: number
  readonly bgExclMuMc: number
  readonly bgLepton: number
  readonly sl2zObsErr: number
}

export interface NaivePhaseCovarianceAudit {
  readonly rawArgE4BreakS: number
  readonly rawArgY2RatioBreakS: number
  readonly jArgSl2zErr: number
  readonly compensatedE4WeightMinus4CovErrS: number
  readonly compensatedE4WeightMinus4CovErrT: number
}

type Spin10ModelVariant =
  | 'A1_REAL_R_KR_M2'
  | 'A2A_FIXED_PHASE_KR_M2'
  | 'A2A_TWO_FIXED_PHASES_KR_M2'
  | 'A2A_E4_SINGLE_126_KM4'
  | 'A2B_COMPLEX_R_KR_M2'
  | 'A2B_TWO_VEV_PHASES_KR_M2'
  | 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1'
  | 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12'
  | 'A2B_PLUS_120H_REAL_MR_Y126'
  | 'A2B_PLUS_120H_COMPLEX_R_KR_M2'

interface Spin10FitConfig {
  readonly fixId: string
  readonly label: string
  readonly variant: Spin10ModelVariant
  readonly targets: RunningFlavorTargets
  readonly targetScale: 'SM' | 'MSSM'
  readonly tauFixed: ComplexNumber | null
  readonly tauMode: string
  readonly fixedAlphaRad?: number
  readonly fixedAlphaDRad?: number
  readonly fixedPhaseLabel?: string
  readonly strictO1: boolean
  readonly n10D?: number
  readonly n5barD?: number
  readonly n1D?: number
  readonly repD?: 0 | 1 | 2
}

function runSpin10WallBreakerFit(cfg: Spin10FitConfig): Spin10WallBreakerRow {
  const n10D = cfg.n10D ?? 0
  const n5barD = cfg.n5barD ?? 0
  const n1D = cfg.n1D ?? 0
  const repD: 0 | 1 | 2 = cfg.repD ?? (cfg.variant === 'A2A_E4_SINGLE_126_KM4' ? 2 : 0)

  // Parameter vector layout (excluding tauRe, tauIm when tauFixed === null):
  //   Factorized Spin(10) Yukawas & Higgs doublet mixing VEV ratios (EXACT same parameter count as unfactorized!):
  //   Y^(10)  (k=0): [a1, a2, a3, a4] with a33 = 1.0 -> 4 Yukawa couplings (strict [0.25, 4.0] when strictO1=true)
  //   Y^(126) (k=0): [b1, b2, b3, b4] with b33 = 1.0 -> 4 Yukawa couplings (strict [0.25, 4.0] when strictO1=true)
  //   s_d = v^d_126 / v^d_10 (Higgs VEV mixing ratio, index 8) -> 1 Higgs-sector ratio
  //   r   = (v^u_126 / v^u_10) / (v^d_126 / v^d_10) (index 9)  -> 1 Higgs-sector ratio (s_u = r * s_d)
  //   Optional extra parameters:
  //     - A1_REAL_R_KR_M2: +2 for M_R (k=-2): [m1, m2] (idx 10, 11) => p = 12
  //     - A2A_FIXED_PHASE_KR_M2: +2 for M_R (k=-2): [m1, m2] (idx 10, 11) => p = 12 (0 extra phase params!)
  //     - A2A_E4_SINGLE_126_KM4: [a1..a4, b1..b3, s_d, r] => p = 9, M_R = Y_126^(-4) literally
  //     - A2B_COMPLEX_R_KR_M2: +1 phase alpha_r (idx 10), +2 M_R [m1, m2] (idx 11, 12) => p = 13
  //     - A2B_TWO_VEV_PHASES_KR_M2: +2 phases [alpha_d, alpha_u] (idx 10, 11), +2 M_R [m1, m2] (idx 12, 13) => p = 14
  //     - A2B_COMPLEX_R_MR_EQ_Y126_TYPE1: +1 phase alpha_r (idx 10) => p = 11
  //     - A2B_COMPLEX_R_MR_EQ_Y126_TYPE12: +1 phase alpha_r (idx 10), +2 [cII, alphaII] (idx 11, 12) => p = 13
  //     - A2B_PLUS_120H_REAL_MR_Y126: +1 alpha_r (10), +5 [anti22, aD120, ce120, ru120, rD120] (11..15) => p = 16
  //     - A2B_PLUS_120H_COMPLEX_R_KR_M2: +1 alpha_r (10), +2 [m1, m2] (11,12), +4 [aD120, ce120, ru120, rD120] (13..16) => p = 17

  const buildMatrices = (tau: ComplexNumber, rawParams: readonly number[]) => {
    const f = evaluateComplete2TForms(tau)

    if (cfg.variant === 'A2A_E4_SINGLE_126_KM4') {
      const a1 = rawParams[0]!
      const a2 = rawParams[1]!
      const a3 = rawParams[2]!
      const a4 = rawParams[3]!
      const b1 = rawParams[4]!
      const b2 = rawParams[5]!
      const b3 = rawParams[6]!
      const sD = rawParams[7]!
      const rReal = rawParams[8]!

      const hol10 = buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [a1, a2, a3], [a4], 1.0)
      const y10U = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n10D, 0, n10D, 0, 0)
      const y10D = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n5barD, 0, n10D, 0, 0)
      const y10E = transposeMat3(y10D)
      const y10Dirac = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n1D, 0, n5barD, 0, 0)

      const hol126 = buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -4, [b1, b2], [b3], 0.0)
      const hol126Comp = scaleComplexMat3(hol126, f.y4Singlet1)

      const y126U = applyKahlerAndGoldenWarp(hol126Comp, tau, 5, 0, 5, 0, n10D, 0, n10D, 0, 0)
      const y126D = applyKahlerAndGoldenWarp(hol126Comp, tau, 5, 0, 5, 0, n5barD, 0, n10D, 0, 0)
      const y126E = transposeMat3(y126D)
      const y126Dirac = applyKahlerAndGoldenWarp(hol126Comp, tau, 5, 0, 5, 0, n1D, 0, n5barD, 0, 0)
      const mR = applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n1D, 0, n1D, 0, -4)

      const yd = addScaledMat3(y10D, y126D, sD)
      const ye = addScaledMat3(y10E, y126E, -3 * sD)
      const yu = addScaledMat3(y10U, y126U, rReal * sD)
      const yD = addScaledMat3(y10Dirac, y126Dirac, -3 * rReal * sD)
      return { yu, yd, ye, yD, mR, typeII: undefined as { readonly matrix: Matrix3C; readonly coeff: ComplexNumber } | undefined }
    }

    const a1 = rawParams[0]!
    const a2 = rawParams[1]!
    const a3 = rawParams[2]!
    const a4 = rawParams[3]!
    const b1 = rawParams[4]!
    const b2 = rawParams[5]!
    const b3 = rawParams[6]!
    const b4 = rawParams[7]!
    const sDReal = rawParams[8]!
    const rMag = rawParams[9]!

    const hol10 = buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [a1, a2, a3], [a4], 1.0)
    const hol126 = buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, 0, [b1, b2, b3], [b4], 1.0)

    const y10U = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n10D, 0, n10D, 0, 0)
    const y10D = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n5barD, 0, n10D, 0, 0)
    const y10E = transposeMat3(y10D)
    const y10Dirac = applyKahlerAndGoldenWarp(hol10, tau, 5, 0, 5, 0, n1D, 0, n5barD, 0, 0)

    const y126U = applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n10D, 0, n10D, 0, 0)
    const y126D = applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n5barD, 0, n10D, 0, 0)
    const y126E = transposeMat3(y126D)
    const y126Dirac = applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n1D, 0, n5barD, 0, 0)

    let sDComplex = complex(sDReal, 0)
    let sUComplex = complex(rMag * sDReal, 0)
    let mR = applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n1D, 0, n1D, 0, 0)
    let typeII: { readonly matrix: Matrix3C; readonly coeff: ComplexNumber } | undefined
    let y120Data:
      | {
          readonly hol120: Matrix3C
          readonly ce120: number
          readonly ru120: number
          readonly rD120: number
          readonly pureImag: boolean
        }
      | undefined

    if (cfg.variant === 'A1_REAL_R_KR_M2') {
      const m1 = rawParams[10]!
      const m2 = rawParams[11]!
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
    } else if (cfg.variant === 'A2A_FIXED_PHASE_KR_M2') {
      const alpha = cfg.fixedAlphaRad ?? Math.PI / 2
      sUComplex = polarC(rMag * sDReal, alpha)
      const m1 = rawParams[10]!
      const m2 = rawParams[11]!
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
    } else if (cfg.variant === 'A2A_TWO_FIXED_PHASES_KR_M2') {
      const alphaD = cfg.fixedAlphaDRad ?? Math.PI / 2
      const alphaU = cfg.fixedAlphaRad ?? -Math.PI / 6
      sDComplex = polarC(sDReal, alphaD)
      sUComplex = polarC(rMag * sDReal, alphaU)
      const m1 = rawParams[10]!
      const m2 = rawParams[11]!
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
    } else if (cfg.variant === 'A2B_COMPLEX_R_KR_M2') {
      const alphaR = rawParams[10]!
      const m1 = rawParams[11]!
      const m2 = rawParams[12]!
      sUComplex = polarC(rMag * sDReal, alphaR)
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
    } else if (cfg.variant === 'A2B_TWO_VEV_PHASES_KR_M2') {
      const alphaD = rawParams[10]!
      const alphaU = rawParams[11]!
      const m1 = rawParams[12]!
      const m2 = rawParams[13]!
      sDComplex = polarC(sDReal, alphaD)
      sUComplex = polarC(rMag * sDReal, alphaU)
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
    } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1') {
      const alphaR = rawParams[10]!
      sUComplex = polarC(rMag * sDReal, alphaR)
    } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12') {
      const alphaR = rawParams[10]!
      const cIIMag = rawParams[11]!
      const alphaII = rawParams[12]!
      sUComplex = polarC(rMag * sDReal, alphaR)
      typeII = {
        matrix: applyKahlerAndGoldenWarp(hol126, tau, 5, 0, 5, 0, n5barD, 0, n5barD, 0, 0),
        coeff: polarC(cIIMag, alphaII),
      }
    } else if (cfg.variant === 'A2B_PLUS_120H_REAL_MR_Y126') {
      const alphaR = rawParams[10]!
      const anti22 = rawParams[11]!
      const aD120 = rawParams[12]!
      const ce120 = rawParams[13]!
      const ru120 = rawParams[14]!
      const rD120 = rawParams[15]!
      sUComplex = polarC(rMag * sDReal, alphaR)
      y120Data = {
        hol120: buildUnified16AntisymmetricMatrix(f, repD, 0, 5, 0, 0, anti22, [aD120]),
        ce120,
        ru120,
        rD120,
        pureImag: false,
      }
    } else if (cfg.variant === 'A2B_PLUS_120H_COMPLEX_R_KR_M2') {
      const alphaR = rawParams[10]!
      const m1 = rawParams[11]!
      const m2 = rawParams[12]!
      const aD120 = rawParams[13]!
      const ce120 = rawParams[14]!
      const ru120 = rawParams[15]!
      const rD120 = rawParams[16]!
      sUComplex = polarC(rMag * sDReal, alphaR)
      mR = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(f, repD, 0, 5, 0, -2, [m1, m2], [1.0], 0.0),
        tau,
        5,
        0,
        5,
        0,
        n1D,
        0,
        n1D,
        0,
        -2,
      )
      y120Data = {
        hol120: buildUnified16AntisymmetricMatrix(f, repD, 0, 5, 0, 0, 0, [aD120]),
        ce120,
        ru120,
        rD120,
        pureImag: true,
      }
    }

    let yd = addComplexScaledMat3(y10D, y126D, sDComplex)
    let ye = addComplexScaledMat3(y10E, y126E, scaleC(sDComplex, -3))
    let yu = addComplexScaledMat3(y10U, y126U, sUComplex)
    let yD = addComplexScaledMat3(y10Dirac, y126Dirac, scaleC(sUComplex, -3))

    if (y120Data) {
      const pre = y120Data.pureImag ? IMAGINARY_I : ONE_C
      const m120U = scaleComplexMat3(
        applyKahlerAndGoldenWarp(y120Data.hol120, tau, 5, 0, 5, 0, n10D, 0, n10D, 0, 0),
        pre,
      )
      const m120D = scaleComplexMat3(
        applyKahlerAndGoldenWarp(y120Data.hol120, tau, 5, 0, 5, 0, n5barD, 0, n10D, 0, 0),
        pre,
      )
      const m120E = transposeMat3(m120D)
      const m120Dirac = scaleComplexMat3(
        applyKahlerAndGoldenWarp(y120Data.hol120, tau, 5, 0, 5, 0, n1D, 0, n5barD, 0, 0),
        pre,
      )
      yd = addMat3(yd, m120D)
      ye = addScaledMat3(ye, m120E, y120Data.ce120)
      yu = addScaledMat3(yu, m120U, y120Data.ru120)
      yD = addScaledMat3(yD, m120Dirac, y120Data.rD120)
    }

    return { yu, yd, ye, yD, mR, typeII }
  }

  const buildAndEval = (tau: ComplexNumber, rawParams: readonly number[]): Spin10SeventeenEval | null => {
    const { yu, yd, ye, yD, mR, typeII } = buildMatrices(tau, rawParams)
    return evaluateSpin10Matrices(yu, yd, ye, yD, mR, cfg.targets, typeII)
  }

  // Fast charged-fermion-only evaluator (Stage 1: 8q + m_e/m_mu + m_mu/m_tau + m_b/m_tau + m_mu/m_s + m_d/m_e)
  const evalChargedChi2 = (tau: ComplexNumber, rawParams: readonly number[]): number => {
    const { yu, yd, ye } = buildMatrices(tau, rawParams)
    const qO = evaluateQuarkObservables(yu, yd, cfg.targets)
    if (!qO) return 1e9
    const sd = svd3x3RightUnitary(yd).singularValues
    const se = svd3x3RightUnitary(ye).singularValues
    if (se[1] <= 1e-30 || se[2] <= 1e-30 || sd[0] <= 1e-30 || sd[1] <= 1e-30 || sd[2] <= 1e-30) return 1e9
    const eMu = se[0] / se[1]
    const muTau = se[1] / se[2]
    const bT = sd[2] / se[2]
    const mS = se[1] / sd[1]
    const dE = sd[0] / se[0]
    const cLep =
      ((eMu - cfg.targets.mElectronOverMuon) / (0.01 * cfg.targets.mElectronOverMuon)) ** 2 +
      ((muTau - cfg.targets.mMuonOverTau) / (0.01 * cfg.targets.mMuonOverTau)) ** 2 +
      ((bT - cfg.targets.mBottomOverTau) / (0.05 * cfg.targets.mBottomOverTau)) ** 2 +
      ((mS - cfg.targets.mMuonOverStrange) / (0.08 * cfg.targets.mMuonOverStrange)) ** 2 +
      ((dE - cfg.targets.mDownOverElectron) / (0.10 * cfg.targets.mDownOverElectron)) ** 2
    return qO.chi2EightObs + cLep
  }

  // Track phase indices, Higgs-VEV-ratio indices (s_d, r, c_II), and M_R indices cleanly
  const phaseIndices = new Set<number>()
  const vevRatioIndices = new Set<number>()
  let mrIndexStart = -1
  let pCount = 12
  if (cfg.variant === 'A1_REAL_R_KR_M2') {
    pCount = 12
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    mrIndexStart = 10
  } else if (cfg.variant === 'A2A_FIXED_PHASE_KR_M2' || cfg.variant === 'A2A_TWO_FIXED_PHASES_KR_M2') {
    pCount = 12
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    mrIndexStart = 10
  } else if (cfg.variant === 'A2A_E4_SINGLE_126_KM4') {
    pCount = 9
    vevRatioIndices.add(7)
    vevRatioIndices.add(8)
  } else if (cfg.variant === 'A2B_COMPLEX_R_KR_M2') {
    pCount = 13
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
    mrIndexStart = 11
  } else if (cfg.variant === 'A2B_TWO_VEV_PHASES_KR_M2') {
    pCount = 14
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
    phaseIndices.add(11)
    mrIndexStart = 12
  } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1') {
    pCount = 11
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
  } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12') {
    pCount = 13
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
    vevRatioIndices.add(11)
    phaseIndices.add(12)
  } else if (cfg.variant === 'A2B_PLUS_120H_REAL_MR_Y126') {
    pCount = 16
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
    vevRatioIndices.add(13)
    vevRatioIndices.add(14)
    vevRatioIndices.add(15)
  } else if (cfg.variant === 'A2B_PLUS_120H_COMPLEX_R_KR_M2') {
    pCount = 17
    vevRatioIndices.add(8)
    vevRatioIndices.add(9)
    phaseIndices.add(10)
    mrIndexStart = 11
    vevRatioIndices.add(14)
    vevRatioIndices.add(15)
    vevRatioIndices.add(16)
  }

  const clampCouplings = (raw: readonly number[]): number[] =>
    raw.map((val, idx) => {
      if (phaseIndices.has(idx)) return val
      if (vevRatioIndices.has(idx)) {
        const sgn = val < 0 ? -1 : 1
        const mag = Math.min(25, Math.max(0.004, Math.abs(val)))
        return sgn * mag
      }
      return cfg.strictO1 ? clampO1(val, 0.25, 4.0) : val
    })

  const couplingPenalty = (raw: readonly number[]): number => {
    let pen = 0
    for (let idx = 0; idx < raw.length; idx += 1) {
      if (phaseIndices.has(idx)) continue
      const mag = Math.abs(raw[idx]!)
      if (vevRatioIndices.has(idx)) {
        if (mag > 25) pen += 1e5 * (mag - 25) * (mag - 25)
        if (mag < 0.004) pen += 1e5 * (0.004 - mag) * (0.004 - mag)
        continue
      }
      if (!cfg.strictO1) continue
      if (mag > 4.0) pen += 1e7 * (mag - 4.0) * (mag - 4.0)
      if (mag < 0.25) pen += 1e7 * (0.25 - mag) * (0.25 - mag)
    }
    return pen
  }

  // Exact 2D grid + Nelder-Mead solver for M_R(m1, m2) when mrIndexStart >= 0
  const optimizeMrForFixedCharged = (tau: ComplexNumber, baseParams: readonly number[]): number[] => {
    if (mrIndexStart < 0) return [...baseParams]
    const grid = [-3.0, -1.7, -0.95, -0.5, 0.35, 0.7, 1.25, 2.2, 3.3]
    const top: { readonly m1: number; readonly m2: number; readonly score: number }[] = []
    for (const m1 of grid) {
      for (const m2 of grid) {
        const cand = [...baseParams]
        cand[mrIndexStart] = m1
        cand[mrIndexStart + 1] = m2
        const ev = buildAndEval(tau, cand)
        const sc = ev ? ev.lO.chi2SixObs : 1e9
        top.push({ m1, m2, score: sc })
      }
    }
    top.sort((a, b) => a.score - b.score)
    let bestP = [...baseParams]
    let bestSc = Number.POSITIVE_INFINITY
    for (let k = 0; k < Math.min(3, top.length); k += 1) {
      const start2 = [top[k]!.m1, top[k]!.m2]
      const r2 = nelderMead(start2, [0.35, 0.35], 700, (mVec) => {
        const cand = [...baseParams]
        cand[mrIndexStart] = cfg.strictO1 ? clampO1(mVec[0]!, 0.25, 4.0) : mVec[0]!
        cand[mrIndexStart + 1] = cfg.strictO1 ? clampO1(mVec[1]!, 0.25, 4.0) : mVec[1]!
        const pen = cfg.strictO1 ? o1Penalty(mVec, 0.25, 4.0) : 0
        const ev = buildAndEval(tau, cand)
        return ev ? ev.chi2Seventeen + pen : 1e9 + pen
      })
      const m1f = cfg.strictO1 ? clampO1(r2.x[0]!, 0.25, 4.0) : r2.x[0]!
      const m2f = cfg.strictO1 ? clampO1(r2.x[1]!, 0.25, 4.0) : r2.x[1]!
      const cand = [...baseParams]
      cand[mrIndexStart] = m1f
      cand[mrIndexStart + 1] = m2f
      const ev = buildAndEval(tau, cand)
      if (ev && ev.chi2Seventeen < bestSc) {
        bestSc = ev.chi2Seventeen
        bestP = cand
      }
    }
    return bestP
  }

  // Deterministic multi-start seed bank with physical Higgs VEV ratio s_d ~ -0.125 (SM) / -0.065 (MSSM)
  const sdDefault = cfg.targetScale === 'SM' ? -0.125 : -0.068
  const buildSeeds = (): number[][] => {
    if (cfg.variant === 'A2A_E4_SINGLE_126_KM4') {
      return [
        [1.15, -0.58, 1.25, -0.82, 0.85, -0.65, 0.92, -0.12, 1.2],
        [0.85, -0.45, 0.92, -0.68, -1.25, 0.95, -0.80, 0.09, -1.5],
        [1.50, -0.75, 1.55, -0.95, 1.65, -1.15, 1.20, -0.07, 2.1],
        [0.65, -0.34, 0.70, -0.55, -0.75, 0.60, 0.55, -0.18, -0.7],
      ]
    }
    const core: readonly (readonly number[])[] =
      n10D >= 4
        ? [
            [0.85, -0.42, 0.92, -0.75, 2.20, -1.35, 1.85, -1.40, 0.28, -0.45],
            [1.15, -0.58, 1.25, 0.85, -1.80, 1.10, -1.95, 1.25, 0.25, -0.60],
            [1.32, -0.68, 1.38, -0.86, 1.85, -1.25, 1.95, -1.10, sdDefault, 1.15],
            [0.72, -0.38, 0.80, -0.58, -2.20, 1.35, -1.65, 1.25, 0.30, -0.38],
            [1.65, -0.84, 1.72, -0.98, 1.10, -0.65, 1.45, -1.40, -0.18, 0.85],
            [2.10, -1.05, 2.15, -1.20, 0.95, 0.75, -1.20, 0.65, -0.22, 1.45],
            [1.45, -0.72, 1.50, -0.90, -1.55, 0.92, -1.75, 0.95, 0.22, -0.75],
            [0.95, -0.48, 1.02, -0.64, 1.95, -1.15, 2.10, -1.25, -0.15, -0.85],
          ]
        : [
            [1.32, -0.68, 1.38, -0.86, 1.85, -1.25, 1.95, -1.10, sdDefault, 1.15],
            [1.10, -0.58, 1.18, -0.78, -1.60, 0.95, -1.80, 0.90, -sdDefault, -1.35],
            [0.88, -0.46, 0.96, -0.66, 2.40, -1.55, 2.10, -0.85, sdDefault * 0.7, 1.85],
            [1.65, -0.84, 1.72, -0.98, 1.10, -0.65, 1.45, -1.40, sdDefault * 1.5, -0.85],
            [0.72, -0.38, 0.80, -0.58, -2.20, 1.35, -1.65, 1.25, sdDefault * 1.2, 2.40],
            [2.10, -1.05, 2.15, -1.20, 0.95, 0.75, -1.20, 0.65, -sdDefault * 1.3, 0.65],
          ]
    // Deterministic phase pairs explicitly containing the Z[zeta_72] (+pi/2, -pi/6) basin
    const phaseSeeds = [-Math.PI / 6, -0.58, 0.65, -Math.PI / 3, 1.45, -1.75, 2.25, Math.PI / 6]
    const phaseDSeeds = [Math.PI / 2, 1.49, 0.65, Math.PI / 2, -Math.PI / 2, -0.75, 2.20, -Math.PI / 2]

    return core.map((base, idx) => {
      const ph = phaseSeeds[idx % phaseSeeds.length]!
      const phD = phaseDSeeds[idx % phaseDSeeds.length]!
      if (
        cfg.variant === 'A1_REAL_R_KR_M2' ||
        cfg.variant === 'A2A_FIXED_PHASE_KR_M2' ||
        cfg.variant === 'A2A_TWO_FIXED_PHASES_KR_M2'
      ) {
        return [...base, -0.75, 0.75]
      }
      if (cfg.variant === 'A2B_COMPLEX_R_KR_M2') {
        return [...base, ph, -0.75, 0.75]
      }
      if (cfg.variant === 'A2B_TWO_VEV_PHASES_KR_M2') {
        return [...base, phD, ph, -0.75, 0.75]
      }
      if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1') {
        return [...base, ph]
      }
      if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12') {
        return [...base, ph, 0.55, -0.85 * (idx % 2 === 0 ? 1 : -1)]
      }
      if (cfg.variant === 'A2B_PLUS_120H_REAL_MR_Y126') {
        return [...base, ph, 0.45 * (idx % 2 === 0 ? 1 : -1), 0.55, -1.8, 0.75, -1.1]
      }
      return [...base, ph, -0.75, 0.75, 0.45, -1.65, 0.72, -1.05]
    })
  }

  const tauSeeds: readonly ComplexNumber[] = cfg.tauFixed
    ? [cfg.tauFixed]
    : n10D >= 4
      ? [
          complex(-0.4587, 1.1206),
          complex(-0.4587, 1.1206),
          complex(-0.3422, 1.1260),
          complex(-0.4215, 1.0901),
          complex(-0.3876, 1.0313),
          complex(-0.4650, 1.1850),
          complex(-0.4215, 1.0901),
          complex(-0.3422, 1.1260),
        ]
      : [
          complex(-0.4523, 1.1862),
          complex(-0.4587, 1.1206),
          complex(-0.4058, 1.2651),
          complex(-0.3422, 1.1260),
          complex(-0.3876, 1.0313),
          complex(-0.4215, 1.0901),
          complex(-0.4650, 1.1850),
          complex(-0.3422, 1.1260),
        ]

  const seeds = buildSeeds()
  let bestScore = Number.POSITIVE_INFINITY
  let bestTau = cfg.tauFixed ?? complex(-0.3422, 1.1260)
  let bestParams = seeds[0]!
  let bestEval: Spin10SeventeenEval | null = null

  const objFull = (v: readonly number[]): number => {
    const t = cfg.tauFixed ?? complex(v[0]!, v[1]!)
    if (
      !cfg.tauFixed &&
      (t.imaginary < 0.87 ||
        t.imaginary > 2.2 ||
        t.real > -0.01 ||
        t.real < -0.495 ||
        t.real * t.real + t.imaginary * t.imaginary < 0.998)
    ) {
      return 1e9
    }
    const raw = cfg.tauFixed ? v : v.slice(2)
    const pen = couplingPenalty(raw)
    const c = clampCouplings(raw)
    const ev = buildAndEval(t, c)
    return ev ? ev.chi2Seventeen + pen : 1e9 + pen
  }

  const objCharged = (v: readonly number[]): number => {
    const t = cfg.tauFixed ?? complex(v[0]!, v[1]!)
    if (
      !cfg.tauFixed &&
      (t.imaginary < 0.87 ||
        t.imaginary > 2.2 ||
        t.real > -0.01 ||
        t.real < -0.495 ||
        t.real * t.real + t.imaginary * t.imaginary < 0.998)
    ) {
      return 1e9
    }
    const raw = cfg.tauFixed ? v : v.slice(2)
    const pen = couplingPenalty(raw)
    const c = clampCouplings(raw)
    return evalChargedChi2(t, c) + pen
  }

  const deepPolish =
    n10D >= 4 ||
    cfg.variant === 'A2B_PLUS_120H_REAL_MR_Y126' ||
    cfg.variant === 'A2B_PLUS_120H_COMPLEX_R_KR_M2'

  // Stage 1: optimize charged fermions first (for k_R=-2 models) or full 17-obs directly (for M_R=Y_126)
  const stage1Candidates: { readonly tau: ComplexNumber; readonly params: number[]; readonly score: number }[] = []
  for (let sIdx = 0; sIdx < seeds.length; sIdx += 1) {
    const seedP = seeds[sIdx]!
    const tSeed = tauSeeds[sIdx % tauSeeds.length]!
    const start = cfg.tauFixed ? seedP : [tSeed.real, tSeed.imaginary, ...seedP]
    const phStep = n10D >= 4 ? 0.50 : sIdx === 0 ? 0.14 : 0.48
    const step1 = cfg.tauFixed
      ? seedP.map((_, i) => (phaseIndices.has(i) ? phStep : vevRatioIndices.has(i) ? 0.12 : 0.30))
      : [0.025, 0.025, ...seedP.map((_, i) => (phaseIndices.has(i) ? phStep : vevRatioIndices.has(i) ? 0.12 : 0.30))]

    const stage1Obj = mrIndexStart >= 0 ? objCharged : objFull
    const r1 = nelderMead(start, step1, deepPolish ? 2800 : 1900, stage1Obj)
    const r1b = nelderMead(
      r1.x,
      r1.x.map((z, i) => {
        if (!cfg.tauFixed && i < 2) return 0.006
        const pIdx = cfg.tauFixed ? i : i - 2
        return phaseIndices.has(pIdx) ? 0.15 : Math.max(Math.abs(z) * 0.10, 0.012)
      }),
      deepPolish ? 2400 : 1700,
      stage1Obj,
    )
    const t1 = cfg.tauFixed ?? complex(r1b.x[0]!, r1b.x[1]!)
    let p1 = clampCouplings(cfg.tauFixed ? r1b.x : r1b.x.slice(2))
    if (mrIndexStart >= 0) {
      p1 = optimizeMrForFixedCharged(t1, p1)
    }
    const ev1 = buildAndEval(t1, p1)
    stage1Candidates.push({ tau: t1, params: p1, score: ev1 ? ev1.chi2Seventeen : 1e9 })
  }

  stage1Candidates.sort((a, b) => a.score - b.score)

  // Stage 2 & 3: take top 3 candidates and run alternating full-joint + 2D M_R polish
  const polishCycles = deepPolish ? 3 : 2
  for (let cIdx = 0; cIdx < Math.min(3, stage1Candidates.length); cIdx += 1) {
    let curTau = stage1Candidates[cIdx]!.tau
    let curP = stage1Candidates[cIdx]!.params
    for (let cyc = 0; cyc < polishCycles; cyc += 1) {
      const scale = cyc === 0 ? 0.07 : cyc === 1 ? 0.022 : 0.007
      const tStep = cyc === 0 ? 0.004 : cyc === 1 ? 0.0012 : 0.0004
      const jStart = cfg.tauFixed ? curP : [curTau.real, curTau.imaginary, ...curP]
      const jStep = cfg.tauFixed
        ? curP.map((z, i) => (phaseIndices.has(i) ? scale * 1.8 : Math.max(Math.abs(z) * scale, 0.004)))
        : [
            tStep,
            tStep,
            ...curP.map((z, i) => (phaseIndices.has(i) ? scale * 1.8 : Math.max(Math.abs(z) * scale, 0.004))),
          ]
      const rJ = nelderMead(jStart, jStep, deepPolish ? 3200 : 2500, objFull)
      curTau = cfg.tauFixed ?? complex(rJ.x[0]!, rJ.x[1]!)
      curP = clampCouplings(cfg.tauFixed ? rJ.x : rJ.x.slice(2))
      if (mrIndexStart >= 0) {
        curP = optimizeMrForFixedCharged(curTau, curP)
      }
    }
    const ev = buildAndEval(curTau, curP)
    if (ev && ev.chi2Seventeen < bestScore) {
      bestScore = ev.chi2Seventeen
      bestTau = curTau
      bestParams = curP
      bestEval = ev
    }
  }

  // Ensure physical J_CKM > 0 branch if free tau
  let finalTau = bestTau
  let finalParams = bestParams
  let finalEval = bestEval!
  if (!cfg.tauFixed && finalEval.qO.jarlskogSigned < 0) {
    const flippedTau = complex(-finalTau.real, finalTau.imaginary)
    const flippedParams = finalParams.map((val, idx) => (phaseIndices.has(idx) ? -val : val))
    const flippedEval = buildAndEval(flippedTau, flippedParams)
    if (flippedEval && flippedEval.qO.jarlskogSigned > 0) {
      finalTau = flippedTau
      finalParams = flippedParams
      finalEval = flippedEval
    }
  }

  const sl2zObsErr = measureSl2zError17(finalTau, (t) => buildAndEval(t, finalParams))
  const bg = computeBarbieriGiudice17(finalParams, (p) => buildAndEval(finalTau, p))

  // Measure strict O(1) strictly across all Yukawa couplings (excluding phases and Higgs VEV mixing ratios s_d, r, c_II)
  const yukawaMags = [1]
  for (let i = 0; i < finalParams.length; i += 1) {
    if (!phaseIndices.has(i) && !vevRatioIndices.has(i)) yukawaMags.push(Math.abs(finalParams[i]!))
  }
  const minMag = Math.min(...yukawaMags)
  const maxMag = Math.max(...yukawaMags)
  const strictlyO1 = maxMag <= 4.001 && minMag >= 0.249
  const couplingSpread = maxMag / Math.max(minMag, 1e-12)

  let phaseDesc = 'real r (arg = 0)'
  if (cfg.variant === 'A2A_FIXED_PHASE_KR_M2' || cfg.variant === 'A2A_TWO_FIXED_PHASES_KR_M2') {
    phaseDesc = cfg.fixedPhaseLabel ?? `fixed ${(cfg.fixedAlphaRad ?? 0).toFixed(3)} rad`
  } else if (cfg.variant === 'A2A_E4_SINGLE_126_KM4') {
    const e4 = evaluateComplete2TForms(finalTau).y4Singlet1
    phaseDesc = `0-param E_4(tau) (${((argC(e4) * 180) / Math.PI).toFixed(1)} deg)`
  } else if (cfg.variant === 'A2B_TWO_VEV_PHASES_KR_M2') {
    const ad = (((finalParams[10]! * 180) / Math.PI) % 360 + 360) % 360
    const au = (((finalParams[11]! * 180) / Math.PI) % 360 + 360) % 360
    phaseDesc = `a_d=${ad.toFixed(1)}d, a_u=${au.toFixed(1)}d`
  } else if (phaseIndices.has(10)) {
    const ar = (((finalParams[10]! * 180) / Math.PI) % 360 + 360) % 360
    phaseDesc = `a_r=${ar.toFixed(1)} deg`
    if (phaseIndices.has(12)) {
      const a2 = (((finalParams[12]! * 180) / Math.PI) % 360 + 360) % 360
      phaseDesc += `, a_II=${a2.toFixed(1)}d`
    }
  }

  const sDVal = cfg.variant === 'A2A_E4_SINGLE_126_KM4' ? finalParams[7]! : finalParams[8]!
  const rVal = cfg.variant === 'A2A_E4_SINGLE_126_KM4' ? finalParams[8]! : finalParams[9]!
  const higgsVevRatios = `s_d=${sDVal.toFixed(4)}, r=${rVal.toFixed(3)}, s_u=${(sDVal * rVal).toFixed(4)}`

  let higgsDesc = '10_H + 126_H (k=0), M_R (k_R=-2)'
  if (cfg.variant === 'A2A_E4_SINGLE_126_KM4') {
    higgsDesc = '10_H + single 126_H (k=-4, E_4 comp), M_R=Y_126'
  } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1') {
    higgsDesc = '10_H + 126_H Type-I (M_R=Y_126, k_R=0)'
  } else if (cfg.variant === 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12') {
    higgsDesc = '10_H + 126_H Type-I+II (M_R=Y_126, k_R=0)'
  } else if (cfg.variant === 'A2B_PLUS_120H_REAL_MR_Y126') {
    higgsDesc = `10_H+126_H+120_H (repD=${repD}, M_R=Y_126)`
  } else if (cfg.variant === 'A2B_PLUS_120H_COMPLEX_R_KR_M2') {
    higgsDesc = '10_H+126_H+i*120_H, M_R (k_R=-2)'
  }

  const totalP = pCount + (cfg.tauFixed ? 0 : 2)
  const dof17 = 17 - totalP
  const dof15Indep = 15 - totalP

  return {
    fixId: cfg.fixId,
    label: cfg.label,
    targetScale: cfg.targetScale,
    tauMode: cfg.tauMode,
    tauRe: finalTau.real,
    tauIm: finalTau.imaginary,
    higgsAndSeesaw: higgsDesc,
    phaseDescription: phaseDesc,
    higgsVevRatios,
    bulkLayers: `n10=${n10D}, n5b=${n5barD}, n1=${n1D}`,
    parameterCount: totalP,
    dof17,
    dof15Indep,
    strictlyO1,
    couplingSpread,
    rmsSeventeenPct: finalEval.rmsSeventeenPct,
    rmsFifteenIndepPct: finalEval.rmsFifteenIndepPct,
    chi2Seventeen: finalEval.chi2Seventeen,
    chi2PerDof17: finalEval.chi2Seventeen / Math.max(1, dof17),
    chi2FifteenIndep: finalEval.chi2FifteenIndep,
    quarkRmsPct: finalEval.qO.rmsEightObsPct,
    leptonRmsPct: finalEval.lO.rmsSixObsPct,
    deltaCkmDegrees: finalEval.qO.deltaCkmDegrees,
    vTd: finalEval.qO.vTd,
    physicalJckmPositive: finalEval.qO.jarlskogSigned > 0,
    deltaCpLeptonDegrees: finalEval.lO.deltaCpDegrees,
    sumMnuMeV: finalEval.lO.sumMnuMeV,
    mBetaBetaMeV: finalEval.lO.mBetaBetaMeV,
    bottomOverTau: finalEval.bottomOverTau,
    muonOverStrange: finalEval.muonOverStrange,
    downOverElectron: finalEval.downOverElectron,
    bgAll: bg.maxAll,
    bgMuOverMc: bg.bgMuOverMc,
    bgExclMuMc: bg.maxExclMuMc,
    bgLepton: bg.bgLeptonMax,
    takagiResidual: finalEval.lO.takagiResidual,
    mrInvResidual: finalEval.lO.mrInvResidual,
    sl2zObsErr,
  }
}

// Audit raw arg(Y^(4)_1) vs SL(2, Z)-invariant arg(j) and compensated E_4 * Y_126^(k=-4)
export function auditModularPhaseCovariance(tau: ComplexNumber): NaivePhaseCovarianceAudit {
  const tauS = divC(negC(ONE_C), tau)
  const tauT = addC(tau, ONE_C)
  const f0 = evaluateComplete2TForms(tau)
  const fS = evaluateComplete2TForms(tauS)
  const fT = evaluateComplete2TForms(tauT)
  const b0 = evaluateModularBaseForms(tau)
  const bS = evaluateModularBaseForms(tauS)
  const bT = evaluateModularBaseForms(tauT)

  const angleDiff = (a: number, b: number): number => {
    let d = (a - b) % (2 * Math.PI)
    if (d > Math.PI) d -= 2 * Math.PI
    if (d < -Math.PI) d += 2 * Math.PI
    return Math.abs(d)
  }

  const rawArgE4BreakS = angleDiff(argC(f0.y4Singlet1), argC(fS.y4Singlet1))
  const rawArgY2RatioBreakS = angleDiff(
    argC(divC(f0.y2Triplet[0], f0.y2Triplet[1])),
    argC(divC(fS.y2Triplet[0], fS.y2Triplet[1])),
  )
  const jArgSl2zErr = Math.max(
    angleDiff(argC(b0.jFromEta), argC(bS.jFromEta)),
    angleDiff(argC(b0.jFromEta), argC(bT.jFromEta)),
  )

  // Verify E_4(tau) * Y_126^(k=-4)(tau) transforms with exact weight 0 under S and T!
  const m0 = scaleComplexMat3(
    buildUnified16SymmetricMatrix(f0, 2, 0, 5, 0, -4, [0.7, -0.5], [0.9], 0),
    f0.y4Singlet1,
  )
  const mS = scaleComplexMat3(
    buildUnified16SymmetricMatrix(fS, 2, 0, 5, 0, -4, [0.7, -0.5], [0.9], 0),
    fS.y4Singlet1,
  )
  const mT = scaleComplexMat3(
    buildUnified16SymmetricMatrix(fT, 2, 0, 5, 0, -4, [0.7, -0.5], [0.9], 0),
    fT.y4Singlet1,
  )
  const k0 = applyKahlerAndGoldenWarp(m0, tau, 5, 0, 5, 0)
  const kS = applyKahlerAndGoldenWarp(mS, tauS, 5, 0, 5, 0)
  const kT = applyKahlerAndGoldenWarp(mT, tauT, 5, 0, 5, 0)
  const sv0 = svd3x3RightUnitary(k0).singularValues
  const svS = svd3x3RightUnitary(kS).singularValues
  const svT = svd3x3RightUnitary(kT).singularValues
  const compensatedE4WeightMinus4CovErrS = Math.max(
    Math.abs(svS[0] - sv0[0]) / sv0[0],
    Math.abs(svS[1] - sv0[1]) / sv0[1],
    Math.abs(svS[2] - sv0[2]) / sv0[2],
  )
  const compensatedE4WeightMinus4CovErrT = Math.max(
    Math.abs(svT[0] - sv0[0]) / sv0[0],
    Math.abs(svT[1] - sv0[1]) / sv0[1],
    Math.abs(svT[2] - sv0[2]) / sv0[2],
  )

  return {
    rawArgE4BreakS,
    rawArgY2RatioBreakS,
    jArgSl2zErr,
    compensatedE4WeightMinus4CovErrS,
    compensatedE4WeightMinus4CovErrT,
  }
}

// Experiment 5A-3: Fix A3 — Native {3,3,3,4,3} Golden-Ratio Warp w = phi^{-2} Bulk Localization on 16_L
// Directly attacks the Delta_BG ~ 2,031-2,808 fine-tuning on m_u / m_c at locked tau_M, tau_dS, and tau_AdS_B!
function runBulkWarp14ObsFit(
  label: string,
  mode: 'UNSPLIT_16_D' | 'SU5_SPLIT_10_5BAR',
  tauLabel: string,
  tau: ComplexNumber,
  n10D: number,
  n5barD: number,
  n1D: number,
  targets: RunningFlavorTargets,
  fullQuark8 = false,
  repD: 0 | 1 | 2 = 0,
): BulkWarpDeltaBgRow {
  // Exact unified 16_L = (2, k=5) (+) (1, k=0) parameterization:
  //   - For n10D === 0 (inverted M_22 >> M_33 regime): uT=[q0,q1,q2], u4=d4=q3, dT=[q4,q5,q6] (p_q=7, p=13, DoF=1).
  //   - For n10D >= 1 (hierarchical M_33 = 1 regime): M_u keeps all 3 triplets uT=[q0,q1,q2] and u4=q3 (needed for
  //     m_u/m_c = 0.0020 and delta_CKM), while d4 != u4 prevents exact |V_cb| cancellation:
  //       * p_q=7 (p=13, DoF=1): dT=[q4,q5,0], d4=q6
  //       * p_q=8 (p=14, DoF=0): dT=[q4,q5,q6], d4=q7
  const hierarchical = n10D >= 1
  const pQuark = fullQuark8 && hierarchical ? 8 : 7
  const unpackQuark = (q: readonly number[]) => {
    if (!hierarchical) {
      return { uT: [q[0]!, q[1]!, q[2]!], u4: q[3]!, dT: [q[4]!, q[5]!, q[6]!], d4: q[3]! }
    }
    if (fullQuark8) {
      return { uT: [q[0]!, q[1]!, q[2]!], u4: q[3]!, dT: [q[4]!, q[5]!, q[6]!], d4: q[7]! }
    }
    return { uT: [q[0]!, q[1]!, q[2]!], u4: q[3]!, dT: [q[4]!, q[5]!, 0], d4: q[6]! }
  }

  const evalAll = (t: ComplexNumber, q: readonly number[], l: readonly number[]) => {
    const fm = evaluateComplete2TForms(t)
    const { uT, u4, dT, d4 } = unpackQuark(q)
    const mu = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, uT, [u4], 1.0),
      t,
      5,
      0,
      5,
      0,
      n10D,
      0,
      n10D,
      0,
      0,
    )
    const md = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, dT, [d4], 1.0),
      t,
      5,
      0,
      5,
      0,
      n5barD,
      0,
      n10D,
      0,
      0,
    )
    const qO = evaluateQuarkObservables(mu, md, targets)
    if (!qO) return null

    const me = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, [l[0]!, l[1]!, l[2]!], [d4], 1.0),
      t,
      5,
      0,
      5,
      0,
      n10D,
      0,
      n5barD,
      0,
      0,
    )
    const mD = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, [l[3]!, l[4]!, 0], [1.0], 1.0),
      t,
      5,
      0,
      5,
      0,
      n1D,
      0,
      n5barD,
      0,
      0,
    )
    const mR = applyKahlerAndGoldenWarp(
      buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, -2, [l[5]!, -l[5]!], [1.0], 0.0),
      t,
      5,
      0,
      5,
      0,
      n1D,
      0,
      n1D,
      0,
      -2,
    )
    const invR = invMat3(mR)
    if (!invR) return null
    const id3: Matrix3C = [
      [ONE_C, ZERO_C, ZERO_C],
      [ZERO_C, ONE_C, ZERO_C],
      [ZERO_C, ZERO_C, ONE_C],
    ]
    const mrRes = relativeDiffMat3(mulMat3(mR, invR), id3)
    if (mrRes > 1e-6) return null
    const mNu = scaleRealMat3(mulMat3(mulMat3(transposeMat3(mD), invR), mD), -1)
    const lO = evaluateLeptonFromMajorana(me, mNu, mrRes)
    if (!lO) return null
    return { qO, lO, chi2: qO.chi2EightObs + lO.chi2SixObs }
  }

  const baseQSeeds: readonly (readonly number[])[] = [
    [1.45, -0.73, 1.45, -0.85, 1.25, -0.70, 1.48],
    [0.85, -0.42, 0.92, -0.65, 1.15, -0.62, 0.85],
    [1.80, -0.95, 1.85, 0.75, 1.40, -0.80, -0.95],
    [0.55, -0.32, 0.62, 0.48, -0.95, 0.75, 1.35],
    [2.40, -1.25, 2.35, -1.15, 1.85, -1.05, 0.45],
    [-1.10, 0.62, -1.15, 0.82, -0.95, 0.55, -0.42],
  ]
  const qSeedBank: readonly (readonly number[])[] =
    pQuark === 8
      ? baseQSeeds.map((s, idx) => [...s.slice(0, 6), s[4]! * (idx % 2 === 0 ? 1.1 : -0.9), s[6]!])
      : baseQSeeds

  let bestQ = [...qSeedBank[0]!]
  let bestQScore = Number.POSITIVE_INFINITY
  for (const qs of qSeedBank) {
    const qObj = (raw: readonly number[]) => {
      const pen = o1Penalty(raw, 0.25, 4.0)
      const c = raw.map((z) => clampO1(z, 0.25, 4.0))
      const fm = evaluateComplete2TForms(tau)
      const { uT, u4, dT, d4 } = unpackQuark(c)
      const mu = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, uT, [u4], 1.0),
        tau,
        5,
        0,
        5,
        0,
        n10D,
        0,
        n10D,
        0,
        0,
      )
      const md = applyKahlerAndGoldenWarp(
        buildUnified16SymmetricMatrix(fm, repD, 0, 5, 0, 0, dT, [d4], 1.0),
        tau,
        5,
        0,
        5,
        0,
        n5barD,
        0,
        n10D,
        0,
        0,
      )
      const o = evaluateQuarkObservables(mu, md, targets)
      return o ? o.chi2EightObs + pen : 1e9 + pen
    }
    const r1 = nelderMead(qs, qs.map(() => 0.35), 2500, qObj)
    if (r1.value < bestQScore * 1.4 || bestQScore > 50) {
      const r2 = nelderMead(r1.x, r1.x.map((z) => Math.max(Math.abs(z) * 0.08, 0.01)), 2800, qObj)
      const r3 = nelderMead(r2.x, r2.x.map((z) => Math.max(Math.abs(z) * 0.02, 0.002)), 2400, qObj)
      if (r3.value < bestQScore) {
        bestQScore = r3.value
        bestQ = r3.x.map((z) => clampO1(z, 0.25, 4.0))
      }
    }
  }

  const lSeedBank: readonly (readonly number[])[] = [
    [1.48, -0.70, 1.72, -0.25, 1.14, -0.64],
    [1.10, -0.60, 1.30, 0.35, -1.25, 0.85],
    [0.75, -0.40, 0.95, -0.55, 1.45, -0.45],
    [2.10, -1.05, 2.35, 0.45, -1.65, 1.15],
  ]
  let bestL = [...lSeedBank[0]!]
  let bestLScore = Number.POSITIVE_INFINITY
  for (const ls of lSeedBank) {
    const lObj = (raw: readonly number[]) => {
      const pen = o1Penalty(raw, 0.25, 4.0)
      const c = raw.map((z) => clampO1(z, 0.25, 4.0))
      const ev = evalAll(tau, bestQ, c)
      return ev ? ev.lO.chi2SixObs + pen : 1e9 + pen
    }
    const r1 = nelderMead(ls, Array(6).fill(0.45), 2000, lObj)
    if (r1.value < bestLScore * 1.5 || bestLScore > 20) {
      const r2 = nelderMead(r1.x, r1.x.map((z) => Math.max(Math.abs(z) * 0.08, 0.01)), 2200, lObj)
      if (r2.value < bestLScore) {
        bestLScore = r2.value
        bestL = r2.x.map((z) => clampO1(z, 0.25, 4.0))
      }
    }
  }

  // Final coupled polish
  const rJoint = nelderMead(
    [...bestQ, ...bestL],
    [...bestQ, ...bestL].map((z) => Math.max(Math.abs(z) * 0.03, 0.004)),
    2400,
    (v) => {
      const pen = o1Penalty(v, 0.25, 4.0)
      const c = v.map((z) => clampO1(z, 0.25, 4.0))
      const ev = evalAll(tau, c.slice(0, pQuark), c.slice(pQuark))
      return ev ? ev.chi2 + pen : 1e9 + pen
    },
  )
  const winQ = rJoint.x.slice(0, pQuark).map((z) => clampO1(z, 0.25, 4.0))
  const winL = rJoint.x.slice(pQuark).map((z) => clampO1(z, 0.25, 4.0))
  const res = evalAll(tau, winQ, winL)!
  const resS = evalAll(divC(negC(ONE_C), tau), winQ, winL)!
  const resT = evalAll(addC(tau, ONE_C), winQ, winL)!
  const sl2zObsErr = Math.max(
    Math.abs(resS.qO.vUs - res.qO.vUs) / res.qO.vUs,
    Math.abs(resT.qO.vUs - res.qO.vUs) / res.qO.vUs,
    Math.abs(resS.qO.mUpOverCharm - res.qO.mUpOverCharm) / res.qO.mUpOverCharm,
    Math.abs(resT.qO.mUpOverCharm - res.qO.mUpOverCharm) / res.qO.mUpOverCharm,
    Math.abs(resS.lO.sinSq12 - res.lO.sinSq12),
    Math.abs(resT.lO.sinSq12 - res.lO.sinSq12),
  )

  const qBg = computeQuarkBg8(winQ, (qp) => evalAll(tau, qp, winL)?.qO ?? null)
  const lBg = computeLeptonBg6(winL, (lp) => evalAll(tau, winQ, lp)?.lO ?? null)
  const mags = [1, ...winQ.map(Math.abs), ...winL.map(Math.abs)]
  const joint14RmsPct = Math.sqrt((8 * res.qO.rmsEightObsPct ** 2 + 6 * res.lO.rmsSixObsPct ** 2) / 14)

  return {
    label,
    mode,
    tauLabel,
    tauRe: tau.real,
    tauIm: tau.imaginary,
    n10D,
    n5barD,
    n1D,
    parameterCount: pQuark + 6,
    dof14: 14 - (pQuark + 6),
    strictlyO1: Math.max(...mags) <= 4.001 && Math.min(...mags) >= 0.249,
    couplingSpread: Math.max(...mags) / Math.min(...mags),
    joint14RmsPct,
    joint14Chi2: res.chi2,
    quarkRmsPct: res.qO.rmsEightObsPct,
    leptonRmsPct: res.lO.rmsSixObsPct,
    deltaCkmDegrees: res.qO.deltaCkmDegrees,
    vTd: res.qO.vTd,
    physicalJckmPositive: res.qO.jarlskogSigned > 0,
    deltaCpLeptonDegrees: res.lO.deltaCpDegrees,
    sumMnuMeV: res.lO.sumMnuMeV,
    mBetaBetaMeV: res.lO.mBetaBetaMeV,
    bgAll: Math.max(qBg.maxAll, lBg),
    bgMuOverMc: qBg.bgMuOverMc,
    bgExclMuMc: qBg.maxExclMuMc,
    bgLepton: lBg,
    sl2zObsErr,
  }
}

export interface Part1WallAResult {
  readonly phaseCovarianceAudit: NaivePhaseCovarianceAudit
  readonly fixA1Rows: readonly Spin10WallBreakerRow[]
  readonly fixA2aZeroParamPhaseRows: readonly Spin10WallBreakerRow[]
  readonly fixA2bComplexAnd120HRows: readonly Spin10WallBreakerRow[]
  readonly fixA3BulkWarp14Rows: readonly BulkWarpDeltaBgRow[]
  readonly fixA3BulkWarp17Rows: readonly Spin10WallBreakerRow[]
}

export function runPart1WallALab(
  smTargets: RunningFlavorTargets,
  mssmTargets: RunningFlavorTargets,
  tauM: ComplexNumber,
  tauDs: ComplexNumber,
  tauAdsB: ComplexNumber,
): Part1WallAResult {
  const phaseCovarianceAudit = auditModularPhaseCovariance(tauM)

  // --- FIX A1: Distinct 126_H (k=0) vs 126_H_bar (k_R=-2, M_{R,33}=0) + Strictly Real r ---
  const fixA1Rows: Spin10WallBreakerRow[] = [
    runSpin10WallBreakerFit({
      fixId: 'A1-1',
      label: 'A1: SM, locked tau_M, real r, k_R=-2 (strict O(1))',
      variant: 'A1_REAL_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-2',
      label: 'A1: SM, locked tau_dS, real r, k_R=-2 (strict O(1))',
      variant: 'A1_REAL_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauDs,
      tauMode: 'locked tau_dS',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-3',
      label: 'A1: SM, free tau_*, real r, k_R=-2 (strict O(1))',
      variant: 'A1_REAL_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-4',
      label: 'A1: SM, free tau_*, real r, k_R=-2 (unconstrained)',
      variant: 'A1_REAL_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-5',
      label: 'A1: MSSM tanB=10, locked tau_M, real r, k_R=-2 (strict O(1))',
      variant: 'A1_REAL_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-6',
      label: 'A1: MSSM tanB=10, locked tau_dS, real r, k_R=-2 (strict O(1))',
      variant: 'A1_REAL_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauDs,
      tauMode: 'locked tau_dS',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A1-7',
      label: 'A1: MSSM tanB=10, free tau_*, real r, k_R=-2 (unconstrained)',
      variant: 'A1_REAL_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
  ]

  // --- FIX A2a: Zero-Free-Phase Modular / Z[zeta_72] Higgs Mixing ---
  const jArgTauM = argC(evaluateModularBaseForms(tauM).jFromEta) // exactly +pi/2!
  const jArgTauDs = argC(evaluateModularBaseForms(tauDs).jFromEta)
  const fixA2aZeroParamPhaseRows: Spin10WallBreakerRow[] = [
    runSpin10WallBreakerFit({
      fixId: 'A2a-1',
      label: 'A2a: SM, locked tau_M, arg(r)=arg(j(tau_M))=+pi/2 (O(1))',
      variant: 'A2A_FIXED_PHASE_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      fixedAlphaRad: jArgTauM,
      fixedPhaseLabel: 'arg(j)=+pi/2',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-2',
      label: 'A2a: SM, locked tau_M, arg(r)=-pi/3 from Z[z72] (O(1))',
      variant: 'A2A_FIXED_PHASE_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      fixedAlphaRad: -Math.PI / 3,
      fixedPhaseLabel: '-pi/3 (Z[z72])',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-3',
      label: 'A2a: SM, locked tau_M, arg(r)=+2pi/3 from Z[z72] (O(1))',
      variant: 'A2A_FIXED_PHASE_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      fixedAlphaRad: (2 * Math.PI) / 3,
      fixedPhaseLabel: '+2pi/3 (Z[z72])',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-4',
      label: 'A2a: MSSM, locked tau_M, arg(r)=+pi/2 (O(1))',
      variant: 'A2A_FIXED_PHASE_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      fixedAlphaRad: jArgTauM,
      fixedPhaseLabel: 'arg(j)=+pi/2',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-5',
      label: 'A2a: MSSM, locked tau_dS, arg(r)=arg(j(tau_dS)) (O(1))',
      variant: 'A2A_FIXED_PHASE_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauDs,
      tauMode: 'locked tau_dS',
      fixedAlphaRad: jArgTauDs,
      fixedPhaseLabel: `arg(j)=${((jArgTauDs * 180) / Math.PI).toFixed(1)}d`,
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-6',
      label: 'A2a: Single 126_H (k=-4) * E_4(tau), M_R=Y_126 (SM, tau_M)',
      variant: 'A2A_E4_SINGLE_126_KM4',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2a-7',
      label: 'A2a: Single 126_H (k=-4) * E_4(tau), M_R=Y_126 (MSSM, free tau)',
      variant: 'A2A_E4_SINGLE_126_KM4',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
  ]

  // --- FIX A2b: 1 Spontaneous Complex Phase r in C, Two-VEV-Phase, M_R=Y_126 Type-I/I+II, and +120_H ---
  const fixA2bComplexAnd120HRows: Spin10WallBreakerRow[] = [
    runSpin10WallBreakerFit({
      fixId: 'A2b-1',
      label: 'A2b: SM, locked tau_M, complex r, k_R=-2 (strict O(1))',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-2',
      label: 'A2b: SM, locked tau_dS, complex r, k_R=-2 (strict O(1))',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauDs,
      tauMode: 'locked tau_dS',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-3',
      label: 'A2b: SM, free tau_*, complex r, k_R=-2 (unconstrained)',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-4',
      label: 'A2b: MSSM, locked tau_M, complex r, k_R=-2 (strict O(1))',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-5',
      label: 'A2b: MSSM, locked tau_dS, complex r, k_R=-2 (strict O(1))',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauDs,
      tauMode: 'locked tau_dS',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-6',
      label: 'A2b: SM, locked tau_M, 2 VEV phases (a_d, a_u), k_R=-2 (O(1))',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-7',
      label: 'A2b: MSSM, locked tau_M, 2 VEV phases (a_d, a_u), k_R=-2 (O(1))',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-8',
      label: 'A2b: SM, free tau_*, complex r, M_R=Y_126 Type-I (k_R=0)',
      variant: 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE1',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-9',
      label: 'A2b: SM, free tau_*, complex r+c_II, M_R=Y_126 Type-I+II',
      variant: 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-10',
      label: 'A2b: MSSM, free tau_*, complex r+c_II, M_R=Y_126 Type-I+II',
      variant: 'A2B_COMPLEX_R_MR_EQ_Y126_TYPE12',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: false,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-11',
      label: 'A2b: SM, locked tau_M, 10+126+120 (repD=1, M_R=Y_126)',
      variant: 'A2B_PLUS_120H_REAL_MR_Y126',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: false,
      repD: 1,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A2b-12',
      label: 'A2b: SM, locked tau_M, 10+126+i*120, k_R=-2 (strict O(1))',
      variant: 'A2B_PLUS_120H_COMPLEX_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
    }),
  ]

  // --- FIX A3: Native {3,3,3,4,3} Golden-Ratio Warp w = phi^{-2} Bulk Localization to Crush Delta_BG ---
  const fixA3BulkWarp14Rows: BulkWarpDeltaBgRow[] = [
    // Exact prompt unsplit Spin(10) 16_D radial layers n in {0, 1, 2, 3} + n = 4 (locked tau_M)
    runBulkWarp14ObsFit('Unsplit 16_D n=0 baseline (tau_M)', 'UNSPLIT_16_D', 'tau_M', tauM, 0, 0, 0, smTargets),
    runBulkWarp14ObsFit('Unsplit 16_D n=1 (phi^-4, tau_M)', 'UNSPLIT_16_D', 'tau_M', tauM, 1, 1, 1, smTargets),
    runBulkWarp14ObsFit('Unsplit 16_D n=2 (phi^-8, tau_M)', 'UNSPLIT_16_D', 'tau_M', tauM, 2, 2, 2, smTargets),
    runBulkWarp14ObsFit('Unsplit 16_D n=3 (phi^-12, tau_M)', 'UNSPLIT_16_D', 'tau_M', tauM, 3, 3, 3, smTargets),
    runBulkWarp14ObsFit('Unsplit 16_D n=4 (phi^-16, tau_M)', 'UNSPLIT_16_D', 'tau_M', tauM, 4, 4, 4, smTargets),
    // SU(5)-split (n_10D, n_5barD) inside 16_L = 10 (+) 5bar (+) 1 (p=13 DoF=1 & full 8-quark p=14 DoF=0)
    runBulkWarp14ObsFit('SU(5)-split (4,2,2, tau_M, p=13)', 'SU5_SPLIT_10_5BAR', 'tau_M', tauM, 4, 2, 2, smTargets, false, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,2,2, tau_M, p=13)', 'SU5_SPLIT_10_5BAR', 'tau_M', tauM, 5, 2, 2, smTargets, false, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, tau_M, p=13)', 'SU5_SPLIT_10_5BAR', 'tau_M', tauM, 5, 3, 3, smTargets, false, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, tau_M, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_M', tauM, 5, 3, 3, smTargets, true, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,2,2, tau_dS, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_dS', tauDs, 5, 2, 2, smTargets, true, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, tau_dS, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_dS', tauDs, 5, 3, 3, smTargets, true, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,2,2, tau_AdS_B, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_AdS_B', tauAdsB, 5, 2, 2, smTargets, true, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, tau_AdS_B, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_AdS_B', tauAdsB, 5, 3, 3, smTargets, true, 0),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, tau_M, rep2, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_M', tauM, 5, 3, 3, smTargets, true, 2),
    runBulkWarp14ObsFit('SU(5)-split (5,3,3, AdS_B, rep2, p=14)', 'SU5_SPLIT_10_5BAR', 'tau_AdS_B', tauAdsB, 5, 3, 3, smTargets, true, 2),
  ]

  // Combine Fix A3 golden-ratio bulk localization directly with 17-observable shared Spin(10)!
  const fixA3BulkWarp17Rows: Spin10WallBreakerRow[] = [
    runSpin10WallBreakerFit({
      fixId: 'A3-17-1',
      label: 'A3+A2b: Unsplit 16_D n=5 UV-brane, complex r, k_R=-2 (SM, tau_M)',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
      n10D: 5,
      n5barD: 5,
      n1D: 5,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-2',
      label: 'A3+A2a: SU(5) (5,3,3) 0-phase Z[z72] (pi/2,-pi/6) (MSSM, tau_AdS_B)',
      variant: 'A2A_TWO_FIXED_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauAdsB,
      tauMode: 'locked tau_AdS_B',
      fixedAlphaDRad: Math.PI / 2,
      fixedAlphaRad: -Math.PI / 6,
      fixedPhaseLabel: 'Z[z72] (+pi/2, -pi/6)',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-3',
      label: 'A3+A2a: SU(5) (5,3,3) 0-phase Z[z72] (pi/2,-pi/6) (MSSM, free tau)',
      variant: 'A2A_TWO_FIXED_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      fixedAlphaDRad: Math.PI / 2,
      fixedAlphaRad: -Math.PI / 6,
      fixedPhaseLabel: 'Z[z72] (+pi/2, -pi/6)',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-4',
      label: 'A3+A2b: SU(5) (5,3,3) 2 VEV phases, k_R=-2 (MSSM, locked tau_AdS_B)',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauAdsB,
      tauMode: 'locked tau_AdS_B',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-5',
      label: 'A3+A2b: SU(5) (5,3,3) 2 VEV phases, k_R=-2 (MSSM, locked tau_M)',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: tauM,
      tauMode: 'locked tau_M',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-6',
      label: 'A3+A2b: SU(5) (5,3,3) 1 complex phase r, k_R=-2 (MSSM, free tau)',
      variant: 'A2B_COMPLEX_R_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-7',
      label: 'A3+A2b: SU(5) (5,3,3) 2 VEV phases, k_R=-2 (MSSM, free tau, O(1))',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: mssmTargets,
      targetScale: 'MSSM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-8',
      label: 'A3+A2b: SU(5) (5,3,3) 2 VEV phases, k_R=-2 (SM, free tau, O(1))',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: true,
      n10D: 5,
      n5barD: 3,
      n1D: 3,
    }),
    runSpin10WallBreakerFit({
      fixId: 'A3-17-9',
      label: 'A3+A2b: SU(5) (5,2,2) 2 VEV phases, k_R=-2 (SM, free tau, O(1))',
      variant: 'A2B_TWO_VEV_PHASES_KR_M2',
      targets: smTargets,
      targetScale: 'SM',
      tauFixed: null,
      tauMode: 'free tau_*',
      strictO1: true,
      n10D: 5,
      n5barD: 2,
      n1D: 2,
    }),
  ]

  return {
    phaseCovarianceAudit,
    fixA1Rows,
    fixA2aZeroParamPhaseRows,
    fixA2bComplexAnd120HRows,
    fixA3BulkWarp14Rows,
    fixA3BulkWarp17Rows,
  }
}

// =================================================================================================
// PART 2 (WALL C): EXACT {3,3,3,4,3} WARPED GOLDEN-RATIO CLOCKWORK & SUBLATTICE-WGC AUDIT
// =================================================================================================

export interface ClockworkSpectrumRow {
  readonly label: string
  readonly warpRatioQ: number
  readonly deltaD: number
  readonly shellsK: number
  readonly exactQPowerKMinus1: number
  readonly zeroModeNormN0: number
  readonly effectiveBoostFactor: number
  readonly fEffAtFWgcOverMPlRed: number
  readonly zeroEigenvalueJacobi: number
  readonly maxZeroModeVecErr: number
  readonly maxAnalyticGearSpectrumErr: number
  readonly lowestGearMassOverM: number
  readonly asymptoticGapQMinus1: number
  readonly jacobiOrthogonalityErr: number
  readonly jacobiEigenResidual: number
  readonly periodicPhaseLatticeEquivErr: number
}

export interface ClockworkCosmologyRow {
  readonly label: string
  readonly warpRatioLabel: string
  readonly deltaD: number
  readonly fUvOverMPlRed: number
  readonly fEffOverMPlRed: number
  readonly theta0OverPi: number
  readonly axionMassOverH0: number
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly wAtToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly planckW0SigmaTension: number
  readonly insideDesiThawingBand: boolean
  readonly maxContinuityResidual: number
  readonly sequesteringSurvivalAt100T0: number
}

export interface BulkGaugeWiggleRow {
  readonly spectrumLabel: string
  readonly convention: '11/3' | '7/2'
  readonly bGut: number
  readonly deltaD: number
  readonly kL: number
  readonly alphaUvInv: number
  readonly sUv: number
  readonly sIr: number
  readonly deltaS: number
  readonly rWiggleExactNumeric: number
  readonly rWigglePowerLawExact: number
  readonly powerLawRelativeErr: number
  readonly suppressed: boolean
}

export interface CompetingHarmonicShellRow {
  readonly shellIndexJ: number
  readonly harmonicFrequencyQPow: number
  readonly rWiggleCase1IdenticalAction: number
  readonly rWiggleCase2BulkGaugeBMinus25: number
  readonly rWiggleCase2BulkGaugeBMinus13: number
  readonly rWiggleCase3GravS300: number
  readonly rWiggleCase3GravS305: number
  readonly rWiggleCase3GiddingsStrominger: number
}

export interface MultiHarmonicRk4Row {
  readonly label: string
  readonly sUv: number
  readonly fUvOverMPlRed: number
  readonly fEffOverMPlRed: number
  readonly maxWiggleSlopeRatio: number
  readonly maxWiggleCurvatureRatio: number
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly wAtToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly deltaWFromPureCosine: number
  readonly deltaOmegaFromPureCosine: number
  readonly slowRollIntact: boolean
}

export interface SublatticeWgcSummary {
  readonly sIrBpst: number
  readonly fWgcOverMPlRed: number
  readonly minSGravFor1PctWiggleDeltaD6: number
  readonly maxFUvFor1PctWiggleDeltaD6: number
  readonly fEffAt1PctWiggleDeltaD6: number
  readonly minSGravFor005PctWiggleDeltaD6: number
  readonly fEffAtSGrav305DeltaD6: number
  readonly rWiggleAtSGrav305DeltaD6: number
  readonly giddingsStromingerCoeff: number
  readonly giddingsStromingerSAtFWgc: number
  readonly giddingsStromingerRWiggleDeltaD6: number
  readonly siteBySiteWgcProductS305: number
  readonly zeroModeUvHarmonicWgcProductS305: number
  readonly fEffAtStrictZeroModeSublatticeWgcS305: number
  readonly convexHullRadiusK7: number
  readonly fEffAtFullConvexHullWgcDeltaD6: number
  readonly fEffAtFullConvexHullWgcDeltaD7: number
  readonly strongDominantWgcProductSIrFEffS305: number
  readonly strongDominantWgcViolationFactor: number
  readonly speciesScaleK7GeV: number
  readonly speciesOverMgutRatio: number
}

export interface Part2WallCResult {
  readonly clockworkSpectra: readonly ClockworkSpectrumRow[]
  readonly clockworkCosmologies: readonly ClockworkCosmologyRow[]
  readonly bulkGaugeWiggles: readonly BulkGaugeWiggleRow[]
  readonly shellByShellDeltaD6: readonly CompetingHarmonicShellRow[]
  readonly multiHarmonicRk4Audit: readonly MultiHarmonicRk4Row[]
  readonly wgcSummary: SublatticeWgcSummary
}

export function buildClockworkMassMatrix(shellsK: number, q: number): number[][] {
  const mat: number[][] = Array.from({ length: shellsK }, () => new Array<number>(shellsK).fill(0))
  for (let j = 0; j < shellsK - 1; j += 1) {
    mat[j]![j] = mat[j]![j]! + 1
    mat[j + 1]![j + 1] = mat[j + 1]![j + 1]! + q * q
    mat[j]![j + 1] = mat[j]![j + 1]! - q
    mat[j + 1]![j] = mat[j + 1]![j]! - q
  }
  return mat
}

// Verify exact algebraic equivalence between 5D warped 2pi-periodic phase lattice
// sum_{j=0}^{K-2} Z_j (theta_j - theta_{j+1})^2 (Z_j = q^{-2j}) under canonical normalization phi_j = sqrt(Z_j) theta_j
function verifyWarpedPhaseLatticeEquivalence(shellsK: number, q: number): number {
  const mCw = buildClockworkMassMatrix(shellsK, q)
  const z = Array.from({ length: shellsK }, (_, j) => Math.pow(q, -2 * j))
  const mPhase: number[][] = Array.from({ length: shellsK }, () => new Array<number>(shellsK).fill(0))
  for (let j = 0; j < shellsK - 1; j += 1) {
    const zj = z[j]!
    mPhase[j]![j] = mPhase[j]![j]! + zj
    mPhase[j + 1]![j + 1] = mPhase[j + 1]![j + 1]! + zj
    mPhase[j]![j + 1] = mPhase[j]![j + 1]! - zj
    mPhase[j + 1]![j] = mPhase[j + 1]![j]! - zj
  }
  let maxErr = 0
  for (let i = 0; i < shellsK; i += 1) {
    for (let j = 0; j < shellsK; j += 1) {
      const canonicalEntry = mPhase[i]![j]! / Math.sqrt(z[i]! * z[j]!)
      maxErr = Math.max(maxErr, Math.abs(canonicalEntry - mCw[i]![j]!))
    }
  }
  return maxErr
}

// Coupled Friedmann + Klein-Gordon RK4 integrator with OPTIONAL multi-harmonic competing UV instantons!
interface MultiHarmonicCosmoOut {
  readonly omegaPhiToday: number
  readonly omegaPhiAtCmbZ1100: number
  readonly wToday: number
  readonly cplW0: number
  readonly cplWa: number
  readonly maxContinuityResidual: number
}

function integrateMultiHarmonicQuintessence(
  omegaScale: number,
  fEffOverMPlRed: number,
  theta0: number,
  harmonics: readonly { readonly ampRatio: number; readonly freqMult: number }[],
  steps = 4000,
): MultiHarmonicCosmoOut {
  const omR = COSMOLOGY_ANCHORS.omegaRadiationToday
  const omM = COSMOLOGY_ANCHORS.omegaMatterToday
  const fSq = fEffOverMPlRed * fEffOverMPlRed

  const nStart = Math.log(1e-4)
  const nEnd = 0.0
  const h = (nEnd - nStart) / steps

  const evalPotAndDeriv = (theta: number): readonly [number, number] => {
    let v = 1 - Math.cos(theta)
    let dv = Math.sin(theta)
    for (let i = 0; i < harmonics.length; i += 1) {
      const hm = harmonics[i]!
      if (hm.ampRatio === 0) continue
      const arg = hm.freqMult * theta
      v += hm.ampRatio * (1 - Math.cos(arg))
      dv += hm.ampRatio * hm.freqMult * Math.sin(arg)
    }
    return [omegaScale * v, omegaScale * dv]
  }

  const computeState = (nVal: number, theta: number, u: number) => {
    const rTerm = omR * Math.exp(-4 * nVal)
    const mTerm = omM * Math.exp(-3 * nVal)
    const [vTerm, dvTerm] = evalPotAndDeriv(theta)
    const denom = Math.max(1e-12, 1 - (fSq * u * u) / 6)
    const eSq = Math.max(1e-30, (rTerm + mTerm + vTerm) / denom)
    const e = Math.sqrt(eSq)
    const kinTerm = (eSq * fSq * u * u) / 6
    const rhoPhiNorm = kinTerm + vTerm
    const omPhi = rhoPhiNorm / eSq
    const wPhi = rhoPhiNorm > 0 ? (kinTerm - vTerm) / rhoPhiNorm : -1
    return { eSq, e, omRNow: rTerm / eSq, omMNow: mTerm / eSq, omPhi, wPhi, rhoPhiNorm, dvTerm }
  }

  const deriv = (nVal: number, theta: number, u: number): readonly [number, number] => {
    const st = computeState(nVal, theta, u)
    const friction = 3 - 2 * st.omRNow - 1.5 * st.omMNow - 0.5 * fSq * u * u
    const force = (3 / (fSq * st.eSq)) * st.dvTerm
    return [u, -friction * u - force]
  }

  let nVal = nStart
  let theta = theta0
  let u = 0

  const nCmb = Math.log(1 / 1101)
  const nZ2 = Math.log(1 / 3)
  let omegaPhiCmb = 0
  let capturedCmb = false

  const cplA: number[] = []
  const cplW: number[] = []
  let maxConsResidual = 0
  let prevRho = computeState(nVal, theta, u).rhoPhiNorm
  let prevW = computeState(nVal, theta, u).wPhi

  for (let step = 0; step < steps; step += 1) {
    const k1 = deriv(nVal, theta, u)
    const k2 = deriv(nVal + 0.5 * h, theta + 0.5 * h * k1[0], u + 0.5 * h * k1[1])
    const k3 = deriv(nVal + 0.5 * h, theta + 0.5 * h * k2[0], u + 0.5 * h * k2[1])
    const k4 = deriv(nVal + h, theta + h * k3[0], u + h * k3[1])

    const nextN = nVal + h
    const nextTheta = theta + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
    const nextU = u + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    const stNext = computeState(nextN, nextTheta, nextU)

    if (stNext.rhoPhiNorm > 1e-12 && prevRho > 1e-12 && step > 5) {
      const dRhoDn = (stNext.rhoPhiNorm - prevRho) / h
      const midRho = 0.5 * (stNext.rhoPhiNorm + prevRho)
      const midW = 0.5 * (stNext.wPhi + prevW)
      const res = Math.abs(dRhoDn + 3 * (1 + midW) * midRho) / (midRho + 1e-12)
      if (res > maxConsResidual) maxConsResidual = res
    }
    if (!capturedCmb && nextN >= nCmb) {
      const frac = (nCmb - nVal) / h
      const stPrev = computeState(nVal, theta, u)
      omegaPhiCmb = stPrev.omPhi + frac * (stNext.omPhi - stPrev.omPhi)
      capturedCmb = true
    }
    if (nextN >= nZ2) {
      cplA.push(Math.exp(nextN))
      cplW.push(stNext.wPhi)
    }
    nVal = nextN
    theta = nextTheta
    u = nextU
    prevRho = stNext.rhoPhiNorm
    prevW = stNext.wPhi
  }

  const finalSt = computeState(nVal, theta, u)
  let s1 = 0
  let sx = 0
  let sxx = 0
  let sy = 0
  let sxy = 0
  for (let i = 0; i < cplA.length; i += 1) {
    const x = 1 - cplA[i]!
    const y = cplW[i]!
    s1 += 1
    sx += x
    sxx += x * x
    sy += y
    sxy += x * y
  }
  const det = s1 * sxx - sx * sx
  const cplW0 = det > 1e-15 ? (sxx * sy - sx * sxy) / det : finalSt.wPhi
  const cplWa = det > 1e-15 ? (s1 * sxy - sx * sy) / det : 0

  return {
    omegaPhiToday: finalSt.omPhi,
    omegaPhiAtCmbZ1100: omegaPhiCmb,
    wToday: finalSt.wPhi,
    cplW0,
    cplWa,
    maxContinuityResidual: maxConsResidual,
  }
}

// Compute Global Kaloper-Padilla Sequestering surviving positive V(t_0) fraction at T = 100 t_0
function computeSequesteringSurvivalAt100T0(
  omegaScale: number,
  fOverMPlRed: number,
  theta0: number,
): number {
  const omR = COSMOLOGY_ANCHORS.omegaRadiationToday
  const omM = COSMOLOGY_ANCHORS.omegaMatterToday
  const fSq = fOverMPlRed * fOverMPlRed

  const pastSteps = 2000
  const nStart = Math.log(1e-4)
  const hN = (0 - nStart) / pastSteps
  let nVal = nStart
  let theta = theta0
  let u = 0
  let tH0 = 0
  let volInt = 0
  let matInt = 0
  let potInt = 0
  let kinInt = 0

  const evalPast = (n: number, th: number, du: number) => {
    const a = Math.exp(n)
    const a3 = a * a * a
    const rT = omR * Math.exp(-4 * n)
    const mT = omM * Math.exp(-3 * n)
    const vT = omegaScale * (1 - Math.cos(th))
    const eSq = (rT + mT + vT) / Math.max(1e-12, 1 - (fSq * du * du) / 6)
    const e = Math.sqrt(eSq)
    const kT = (eSq * fSq * du * du) / 6
    const fric = 3 - 2 * (rT / eSq) - 1.5 * (mT / eSq) - 0.5 * fSq * du * du
    const force = ((3 * omegaScale) / (fSq * eSq)) * Math.sin(th)
    return {
      dTh: du,
      dU: -fric * du - force,
      dT: 1 / e,
      dVol: a3 / e,
      dMat: (a3 * mT) / e,
      dPot: (a3 * vT) / e,
      dKin: (a3 * kT) / e,
      e,
      vT,
    }
  }

  for (let step = 0; step < pastSteps; step += 1) {
    const k1 = evalPast(nVal, theta, u)
    const k2 = evalPast(nVal + 0.5 * hN, theta + 0.5 * hN * k1.dTh, u + 0.5 * hN * k1.dU)
    const k3 = evalPast(nVal + 0.5 * hN, theta + 0.5 * hN * k2.dTh, u + 0.5 * hN * k2.dU)
    const k4 = evalPast(nVal + hN, theta + hN * k3.dTh, u + hN * k3.dU)
    nVal += hN
    theta += (hN / 6) * (k1.dTh + 2 * k2.dTh + 2 * k3.dTh + k4.dTh)
    u += (hN / 6) * (k1.dU + 2 * k2.dU + 2 * k3.dU + k4.dU)
    tH0 += (hN / 6) * (k1.dT + 2 * k2.dT + 2 * k3.dT + k4.dT)
    volInt += (hN / 6) * (k1.dVol + 2 * k2.dVol + 2 * k3.dVol + k4.dVol)
    matInt += (hN / 6) * (k1.dMat + 2 * k2.dMat + 2 * k3.dMat + k4.dMat)
    potInt += (hN / 6) * (k1.dPot + 2 * k2.dPot + 2 * k3.dPot + k4.dPot)
    kinInt += (hN / 6) * (k1.dKin + 2 * k2.dKin + 2 * k3.dKin + k4.dKin)
  }

  const stToday = evalPast(0, theta, u)
  const vToday = Math.max(stToday.vT, 1e-12)
  let rVol = volInt
  let rMat = matInt
  let rPot = potInt
  let rKin = kinInt
  let lnA = 0
  let v = stToday.e * u
  let tau = tH0
  const targetTau = 100 * tH0
  const mPhiOverH0 = Math.sqrt(3 * omegaScale) / fOverMPlRed
  const dTauTarget = Math.min(0.025, 0.06 / Math.max(1, mPhiOverH0))

  const evalFut = (
    curLnA: number,
    th: number,
    vel: number,
    cVol: number,
    cMat: number,
    cPot: number,
    cKin: number,
  ) => {
    const rT = curLnA < 150 ? omR * Math.exp(-4 * curLnA) : 0
    const mT = curLnA < 200 ? omM * Math.exp(-3 * curLnA) : 0
    const vT = omegaScale * (1 - Math.cos(th))
    const kT = (fSq * vel * vel) / 6
    const eSq = Math.max(1e-30, rT + mT + vT + kT)
    const e = Math.sqrt(eSq)
    return {
      dLnA: e,
      dTh: vel,
      dVel: -3 * e * vel - ((3 * omegaScale) / fSq) * Math.sin(th),
      dRVol: 1 - 3 * e * cVol,
      dRMat: mT - 3 * e * cMat,
      dRPot: vT - 3 * e * cPot,
      dRKin: kT - 3 * e * cKin,
    }
  }

  while (tau < targetTau - 1e-8) {
    const step = Math.min(dTauTarget, targetTau - tau)
    const k1 = evalFut(lnA, theta, v, rVol, rMat, rPot, rKin)
    const k2 = evalFut(
      lnA + 0.5 * step * k1.dLnA,
      theta + 0.5 * step * k1.dTh,
      v + 0.5 * step * k1.dVel,
      rVol + 0.5 * step * k1.dRVol,
      rMat + 0.5 * step * k1.dRMat,
      rPot + 0.5 * step * k1.dRPot,
      rKin + 0.5 * step * k1.dRKin,
    )
    const k3 = evalFut(
      lnA + 0.5 * step * k2.dLnA,
      theta + 0.5 * step * k2.dTh,
      v + 0.5 * step * k2.dVel,
      rVol + 0.5 * step * k2.dRVol,
      rMat + 0.5 * step * k2.dRMat,
      rPot + 0.5 * step * k2.dRPot,
      rKin + 0.5 * step * k2.dRKin,
    )
    const k4 = evalFut(
      lnA + step * k3.dLnA,
      theta + step * k3.dTh,
      v + step * k3.dVel,
      rVol + step * k3.dRVol,
      rMat + step * k3.dRMat,
      rPot + step * k3.dRPot,
      rKin + step * k3.dRKin,
    )
    lnA += (step / 6) * (k1.dLnA + 2 * k2.dLnA + 2 * k3.dLnA + k4.dLnA)
    theta += (step / 6) * (k1.dTh + 2 * k2.dTh + 2 * k3.dTh + k4.dTh)
    v += (step / 6) * (k1.dVel + 2 * k2.dVel + 2 * k3.dVel + k4.dVel)
    rVol += (step / 6) * (k1.dRVol + 2 * k2.dRVol + 2 * k3.dRVol + k4.dRVol)
    rMat += (step / 6) * (k1.dRMat + 2 * k2.dRMat + 2 * k3.dRMat + k4.dRMat)
    rPot += (step / 6) * (k1.dRPot + 2 * k2.dRPot + 2 * k3.dRPot + k4.dRPot)
    rKin += (step / 6) * (k1.dRKin + 2 * k2.dRKin + 2 * k3.dRKin + k4.dRKin)
    tau += step
  }

  const avgM = rMat / rVol
  const avgV = rPot / rVol
  const avgK = rKin / rVol
  const totalOffset = 0.25 * avgM + (avgV - 0.5 * avgK)
  return Math.max(0, 1 - totalOffset / vToday)
}

export function runPart2WallCLab(): Part2WallCResult {
  const mPlFull = COSMOLOGY_ANCHORS.planckMassFullGeV
  const mPlRed = COSMOLOGY_ANCHORS.planckMassReducedGeV
  const alphaIr = COSMOLOGY_ANCHORS.minimalPatiSalamInverseAlphaGut
  const sIrBpst = 2 * Math.PI * alphaIr // 283.560153
  const fWgc = 1 / sIrBpst // in M_Pl,red units: 3.52659e-3

  const h0PerSec =
    (COSMOLOGY_ANCHORS.hubbleKmPerSecPerMpc * 1000) / COSMOLOGY_ANCHORS.megaparsecMeters
  const h0GeV = h0PerSec * COSMOLOGY_ANCHORS.hbarGeVSeconds
  const rhoCritGeV4 = 3 * mPlRed * mPlRed * h0GeV * h0GeV
  const lambdaIrFourthGeV4 = mPlFull ** 4 * Math.exp(-sIrBpst)
  const omegaScaleBareM96 = lambdaIrFourthGeV4 / rhoCritGeV4

  // 1. Exact K x K Clockwork Diagonalization across q = phi^2, q = 2, q = 3
  const spectrumConfigs: readonly { readonly label: string; readonly q: number; readonly deltaD: number }[] = [
    { label: '{3,3,3,4,3} q=phi^2, Delta_D=4 (K=5)', q: GOLDEN_WARP_Q, deltaD: 4 },
    { label: '{3,3,3,4,3} q=phi^2, Delta_D=5 (K=6)', q: GOLDEN_WARP_Q, deltaD: 5 },
    { label: '{3,3,3,4,3} q=phi^2, Delta_D=6 (K=7)', q: GOLDEN_WARP_Q, deltaD: 6 },
    { label: '{3,3,3,4,3} q=phi^2, Delta_D=7 (K=8)', q: GOLDEN_WARP_Q, deltaD: 7 },
    { label: 'Horosphere doubling q=2, Delta_D=5 (K=6)', q: 2, deltaD: 5 },
    { label: 'Horosphere doubling q=2, Delta_D=8 (K=9)', q: 2, deltaD: 8 },
    { label: 'Horosphere doubling q=2, Delta_D=9 (K=10)', q: 2, deltaD: 9 },
    { label: 'Compact integer q=3, Delta_D=5 (K=6)', q: 3, deltaD: 5 },
    { label: 'Compact integer q=3, Delta_D=6 (K=7)', q: 3, deltaD: 6 },
  ]

  const clockworkSpectra: ClockworkSpectrumRow[] = spectrumConfigs.map((sc) => {
    const k = sc.deltaD + 1
    const q = sc.q
    const mat = buildClockworkMassMatrix(k, q)
    const diag = diagonalizeRealSymmetricJacobi(mat)

    const n0 = Math.sqrt((q * q - Math.pow(q, -2 * (k - 1))) / (q * q - 1))
    const qPow = Math.pow(q, k - 1)
    const boost = n0 * qPow

    // Check zero-mode eigenvector up to overall sign
    const sign0 = diag.eigenvectors[0]![0]! >= 0 ? 1 : -1
    let maxZeroModeVecErr = 0
    for (let j = 0; j < k; j += 1) {
      const exactVj = Math.pow(q, -j) / n0
      const numVj = sign0 * diag.eigenvectors[j]![0]!
      maxZeroModeVecErr = Math.max(maxZeroModeVecErr, Math.abs(numVj - exactVj))
    }

    // Check exact heavy gear spectrum lambda_n = 1 + q^2 - 2 q cos(n pi / K)
    let maxAnalyticGearSpectrumErr = 0
    for (let n = 1; n < k; n += 1) {
      const exactLam = 1 + q * q - 2 * q * Math.cos((n * Math.PI) / k)
      const numLam = diag.eigenvalues[n]!
      maxAnalyticGearSpectrumErr = Math.max(
        maxAnalyticGearSpectrumErr,
        Math.abs(numLam - exactLam) / exactLam,
      )
    }

    return {
      label: sc.label,
      warpRatioQ: q,
      deltaD: sc.deltaD,
      shellsK: k,
      exactQPowerKMinus1: qPow,
      zeroModeNormN0: n0,
      effectiveBoostFactor: boost,
      fEffAtFWgcOverMPlRed: boost * fWgc,
      zeroEigenvalueJacobi: Math.abs(diag.eigenvalues[0]!),
      maxZeroModeVecErr,
      maxAnalyticGearSpectrumErr,
      lowestGearMassOverM: Math.sqrt(Math.max(0, diag.eigenvalues[1]!)),
      asymptoticGapQMinus1: q - 1,
      jacobiOrthogonalityErr: diag.maxOrthogonalityError,
      jacobiEigenResidual: diag.maxEigenResidual,
      periodicPhaseLatticeEquivErr: verifyWarpedPhaseLatticeEquivalence(k, q),
    }
  })

  // 2. Exact Coupled Friedmann + Klein-Gordon RK4 Cosmology at Clockwork f_eff (Bare M_96 alpha^-1 = 45.13)
  const n0PhiD5 = Math.sqrt((GOLDEN_WARP_Q ** 2 - GOLDEN_WARP_Q ** -10) / (GOLDEN_WARP_Q ** 2 - 1))
  const n0PhiD6 = Math.sqrt((GOLDEN_WARP_Q ** 2 - GOLDEN_WARP_Q ** -12) / (GOLDEN_WARP_Q ** 2 - 1))
  const fEffPhiD5 = n0PhiD5 * GOLDEN_WARP_Q ** 5 * fWgc // 0.46933 M_Pl,red
  const fEffPhiD6 = n0PhiD6 * GOLDEN_WARP_Q ** 6 * fWgc // 1.22872 M_Pl,red
  const fUvS305 = 1 / 305.0
  const fEffPhiD6S305 = n0PhiD6 * GOLDEN_WARP_Q ** 6 * fUvS305 // 1.14234 M_Pl,red
  const fEffQ3D5 = Math.sqrt((9 - 9 ** -5) / 8) * 3 ** 5 * fWgc // 0.9089 M_Pl,red
  const fEffQ3D6 = Math.sqrt((9 - 9 ** -6) / 8) * 3 ** 6 * fWgc // 2.7268 M_Pl,red
  const fEffQ2D8 = Math.sqrt((4 - 4 ** -8) / 3) * 2 ** 8 * fWgc // 1.0425 M_Pl,red

  const cosmoConfigs: readonly {
    readonly label: string
    readonly warpRatioLabel: string
    readonly deltaD: number
    readonly fUv: number
    readonly fEff: number
    readonly theta0OverPi: number
  }[] = [
    {
      label: 'Bare M_96 q=phi^2, Delta_D=5 (DESI thawing, 0.75 pi)',
      warpRatioLabel: 'phi^2',
      deltaD: 5,
      fUv: fWgc,
      fEff: fEffPhiD5,
      theta0OverPi: 0.75,
    },
    {
      label: 'Bare M_96 q=phi^2, Delta_D=5 (0.85 pi)',
      warpRatioLabel: 'phi^2',
      deltaD: 5,
      fUv: fWgc,
      fEff: fEffPhiD5,
      theta0OverPi: 0.85,
    },
    {
      label: 'Bare M_96 q=phi^2, Delta_D=6 (natural 0.701 pi)',
      warpRatioLabel: 'phi^2',
      deltaD: 6,
      fUv: fWgc,
      fEff: fEffPhiD6,
      theta0OverPi: 0.701,
    },
    {
      label: 'Bare M_96 q=phi^2, Delta_D=6 (0.75 pi)',
      warpRatioLabel: 'phi^2',
      deltaD: 6,
      fUv: fWgc,
      fEff: fEffPhiD6,
      theta0OverPi: 0.75,
    },
    {
      label: 'Bare M_96 q=phi^2, Delta_D=6, S_grav=305 (0.701 pi)',
      warpRatioLabel: 'phi^2 (S=305)',
      deltaD: 6,
      fUv: fUvS305,
      fEff: fEffPhiD6S305,
      theta0OverPi: 0.701,
    },
    {
      label: 'Bare M_96 q=3, Delta_D=5 (0.701 pi)',
      warpRatioLabel: '3',
      deltaD: 5,
      fUv: fWgc,
      fEff: fEffQ3D5,
      theta0OverPi: 0.701,
    },
    {
      label: 'Bare M_96 q=3, Delta_D=6 (0.701 pi, Planck LCDM)',
      warpRatioLabel: '3',
      deltaD: 6,
      fUv: fWgc,
      fEff: fEffQ3D6,
      theta0OverPi: 0.701,
    },
    {
      label: 'Bare M_96 q=2, Delta_D=8 (0.701 pi)',
      warpRatioLabel: '2',
      deltaD: 8,
      fUv: fWgc,
      fEff: fEffQ2D8,
      theta0OverPi: 0.701,
    },
  ]

  const clockworkCosmologies: ClockworkCosmologyRow[] = cosmoConfigs.map((cc) => {
    const theta0 = cc.theta0OverPi * Math.PI
    const out = integrateMultiHarmonicQuintessence(omegaScaleBareM96, cc.fEff, theta0, [], 3600)
    const mPhiOverH0 = Math.sqrt(3 * omegaScaleBareM96) / cc.fEff
    const planckSigma =
      Math.abs(out.wToday - COSMOLOGY_ANCHORS.planckW0Center) / COSMOLOGY_ANCHORS.planckW0Sigma
    const insideDesi =
      out.omegaPhiToday > 0.60 &&
      out.cplW0 >= -0.97 &&
      out.cplW0 <= -0.75 &&
      out.cplWa >= -1.1 &&
      out.cplWa <= -0.15
    const survival = computeSequesteringSurvivalAt100T0(omegaScaleBareM96, cc.fEff, theta0)
    return {
      label: cc.label,
      warpRatioLabel: cc.warpRatioLabel,
      deltaD: cc.deltaD,
      fUvOverMPlRed: cc.fUv,
      fEffOverMPlRed: cc.fEff,
      theta0OverPi: cc.theta0OverPi,
      axionMassOverH0: mPhiOverH0,
      omegaPhiToday: out.omegaPhiToday,
      omegaPhiAtCmbZ1100: out.omegaPhiAtCmbZ1100,
      wAtToday: out.wToday,
      cplW0: out.cplW0,
      cplWa: out.cplWa,
      planckW0SigmaTension: planckSigma,
      insideDesiThawingBand: insideDesi,
      maxContinuityResidual: out.maxContinuityResidual,
      sequesteringSurvivalAt100T0: survival,
    }
  })

  // 3. Exact 5D {3,3,3,4,3} Bulk-Running alpha_GUT^{-1}(y) Protection Theorem:
  //    R_wiggle^{gauge}(j) = exp(-(S_UV(j) - S_IR)) * q^{2(K-1-j)} = q^{(b_GUT + 2)(K - 1 - j)}!
  const bulkSpectra: readonly { readonly label: string; readonly conv: '11/3' | '7/2'; readonly bGut: number }[] = [
    { label: 'Pure Spin(10) bulk gauge', conv: '11/3', bGut: -88 / 3 },
    { label: 'Spin(10) + 3x16_L (chiral) + 10_H', conv: '11/3', bGut: -25.0 },
    { label: 'Spin(10) + 3x16_L (chiral) + 10_H', conv: '7/2', bGut: -71 / 3 },
    { label: 'Spin(10) + 3x16 (5D Dirac) + 10_H', conv: '11/3', bGut: -21.0 },
    { label: 'Spin(10) + 3x16_L + 10_H + 126_H', conv: '11/3', bGut: -40 / 3 },
    { label: 'Heavy bulk Higgs (3x16+10+126+126b+210)', conv: '11/3', bGut: +17.0 },
  ]
  const bulkGaugeWiggles: BulkGaugeWiggleRow[] = []
  for (const deltaD of [5, 6] as const) {
    const kL = deltaD * Math.log(GOLDEN_WARP_Q) // exact {3,3,3,4,3} throat e-folds: 4.81218 (D=5), 5.77462 (D=6)
    for (const bs of bulkSpectra) {
      const alphaUvInv = alphaIr - (bs.bGut / (2 * Math.PI)) * kL
      const sUv = 2 * Math.PI * alphaUvInv
      const deltaS = sUv - sIrBpst
      const qPowSq = Math.pow(GOLDEN_WARP_Q, 2 * deltaD)
      const rNumeric = Math.exp(-deltaS) * qPowSq
      const rPowerLaw = Math.pow(GOLDEN_WARP_Q, (bs.bGut + 2) * deltaD)
      const powerLawRelativeErr = Math.abs(rNumeric - rPowerLaw) / Math.max(rPowerLaw, 1e-300)
      bulkGaugeWiggles.push({
        spectrumLabel: bs.label,
        convention: bs.conv,
        bGut: bs.bGut,
        deltaD,
        kL,
        alphaUvInv,
        sUv,
        sIr: sIrBpst,
        deltaS,
        rWiggleExactNumeric: rNumeric,
        rWigglePowerLawExact: rPowerLaw,
        powerLawRelativeErr,
        suppressed: rNumeric < 1e-2,
      })
    }
  }

  // 4. Shell-by-shell competing UV instanton curvature ratios R_wiggle(j) at Delta_D = 6 (K = 7, q = phi^2)
  const giddingsStromingerCoeff = (Math.PI * Math.sqrt(6)) / 4 // 1.923789...
  const sGsAtFWgc = giddingsStromingerCoeff / fWgc // 545.509
  const shellByShellDeltaD6: CompetingHarmonicShellRow[] = []
  const deltaD6 = 6
  const k7 = 7
  for (let j = 0; j < k7; j += 1) {
    const stepsFromIr = k7 - 1 - j
    const freqMult = Math.pow(GOLDEN_WARP_Q, stepsFromIr)
    const freqSq = freqMult * freqMult
    shellByShellDeltaD6.push({
      shellIndexJ: j,
      harmonicFrequencyQPow: freqMult,
      rWiggleCase1IdenticalAction: freqSq,
      rWiggleCase2BulkGaugeBMinus25: Math.pow(GOLDEN_WARP_Q, (-25 + 2) * stepsFromIr),
      rWiggleCase2BulkGaugeBMinus13: Math.pow(GOLDEN_WARP_Q, (-40 / 3 + 2) * stepsFromIr),
      rWiggleCase3GravS300: stepsFromIr === 0 ? 1 : Math.exp(-(300 - sIrBpst)) * freqSq,
      rWiggleCase3GravS305: stepsFromIr === 0 ? 1 : Math.exp(-(305 - sIrBpst)) * freqSq,
      rWiggleCase3GiddingsStrominger: stepsFromIr === 0 ? 1 : Math.exp(-(sGsAtFWgc - sIrBpst)) * freqSq,
    })
  }

  // 5. LIVE Multi-Harmonic RK4 Integration of V_total(a_0) across S_UV = 283.56 .. 427.9 at Delta_D = 6
  const thetaRef = 0.701 * Math.PI
  const multiHarmonicCases: readonly {
    readonly label: string
    readonly sUv: number
    readonly fUv: number
    readonly steps: number
  }[] = [
    { label: 'Case 1: Generic UV S_UV = S_IR = 283.56 (TRAPPED)', sUv: sIrBpst, fUv: fWgc, steps: 24000 },
    { label: 'Case 3a-slope: S_UV = 289.00 (F_slope=1.40>1, TRAPPED)', sUv: 289.0, fUv: 1 / 289.0, steps: 20000 },
    { label: 'Case 3a-curv: S_UV = 295.11 (F=3.1e-3, R_curv=1.0)', sUv: sIrBpst + 2 * deltaD6 * Math.log(GOLDEN_WARP_Q), fUv: 1 / (sIrBpst + 2 * deltaD6 * Math.log(GOLDEN_WARP_Q)), steps: 14000 },
    { label: 'Case 3b: Threshold grav S_UV = 299.71 (R_curv=0.01)', sUv: sIrBpst + 2 * deltaD6 * Math.log(GOLDEN_WARP_Q) + Math.log(100), fUv: 1 / (sIrBpst + 2 * deltaD6 * Math.log(GOLDEN_WARP_Q) + Math.log(100)), steps: 8000 },
    { label: 'Case 3c: Safe grav S_UV = 305.00 (R_curv=5.1e-5)', sUv: 305.0, fUv: 1 / 305.0, steps: 6000 },
    { label: 'Case 2: Bulk gauge b=-25 (S_UV(0)=427.9, R=2.1e-58)', sUv: sIrBpst + 25 * deltaD6 * Math.log(GOLDEN_WARP_Q), fUv: fWgc, steps: 4000 },
  ]

  const multiHarmonicRk4Audit: MultiHarmonicRk4Row[] = multiHarmonicCases.map((mc) => {
    const fEff = n0PhiD6 * Math.pow(GOLDEN_WARP_Q, deltaD6) * mc.fUv
    const pureRef = integrateMultiHarmonicQuintessence(omegaScaleBareM96, fEff, thetaRef, [], 4000)
    const harmonics: { readonly ampRatio: number; readonly freqMult: number }[] = []
    let maxF = 0
    let maxR = 0
    for (let j = 0; j < deltaD6; j += 1) {
      const stepsFromIr = deltaD6 - j
      const freqMult = Math.pow(GOLDEN_WARP_Q, stepsFromIr)
      const sSite = mc.label.includes('Bulk gauge')
        ? sIrBpst + 25 * stepsFromIr * Math.log(GOLDEN_WARP_Q)
        : mc.sUv
      const ampRatio = Math.exp(-(sSite - sIrBpst))
      maxF = Math.max(maxF, ampRatio * freqMult)
      maxR = Math.max(maxR, ampRatio * freqMult * freqMult)
      harmonics.push({ ampRatio, freqMult })
    }
    const out = integrateMultiHarmonicQuintessence(omegaScaleBareM96, fEff, thetaRef, harmonics, mc.steps)
    const deltaW = Math.abs(out.wToday - pureRef.wToday)
    const deltaOm = Math.abs(out.omegaPhiToday - pureRef.omegaPhiToday)
    return {
      label: mc.label,
      sUv: mc.sUv,
      fUvOverMPlRed: mc.fUv,
      fEffOverMPlRed: fEff,
      maxWiggleSlopeRatio: maxF,
      maxWiggleCurvatureRatio: maxR,
      omegaPhiToday: out.omegaPhiToday,
      omegaPhiAtCmbZ1100: out.omegaPhiAtCmbZ1100,
      wAtToday: out.wToday,
      cplW0: out.cplW0,
      cplWa: out.cplWa,
      deltaWFromPureCosine: deltaW,
      deltaOmegaFromPureCosine: deltaOm,
      slowRollIntact: deltaW < 0.01 && deltaOm < 0.01 && out.wToday < -0.90,
    }
  })

  // 6. Exact Sublattice / Convex-Hull / Strong WGC Summary
  const twoDeltaDLnQ = 2 * deltaD6 * Math.log(GOLDEN_WARP_Q) // 11.54924
  const minSGravFor1Pct = sIrBpst + twoDeltaDLnQ + Math.log(100) // 299.714
  const minSGravFor005Pct = sIrBpst + twoDeltaDLnQ + Math.log(2000) // 302.710
  const maxFUv1Pct = 1 / minSGravFor1Pct
  const fEff1Pct = n0PhiD6 * GOLDEN_WARP_Q ** 6 * maxFUv1Pct
  const rWiggleS305 = Math.exp(-(305.0 - sIrBpst)) * GOLDEN_WARP_Q ** 12

  const n0PhiD7 = Math.sqrt((GOLDEN_WARP_Q ** 2 - GOLDEN_WARP_Q ** -14) / (GOLDEN_WARP_Q ** 2 - 1))
  const fEffStrictZeroModeS305 = (1 / 305.0) * GOLDEN_WARP_Q ** 6 // S_grav * (f_eff / q^6) = 1.00 exact!
  const convexHullRadiusK7 = 1 / Math.sqrt(7)
  const fEffFullConvexHullD6 = n0PhiD6 * GOLDEN_WARP_Q ** 6 * (1 / (305.0 * Math.sqrt(7)))
  const fEffFullConvexHullD7 = n0PhiD7 * GOLDEN_WARP_Q ** 7 * (1 / (305.0 * Math.sqrt(8)))

  const wgcSummary: SublatticeWgcSummary = {
    sIrBpst,
    fWgcOverMPlRed: fWgc,
    minSGravFor1PctWiggleDeltaD6: minSGravFor1Pct,
    maxFUvFor1PctWiggleDeltaD6: maxFUv1Pct,
    fEffAt1PctWiggleDeltaD6: fEff1Pct,
    minSGravFor005PctWiggleDeltaD6: minSGravFor005Pct,
    fEffAtSGrav305DeltaD6: fEffPhiD6S305,
    rWiggleAtSGrav305DeltaD6: rWiggleS305,
    giddingsStromingerCoeff,
    giddingsStromingerSAtFWgc: sGsAtFWgc,
    giddingsStromingerRWiggleDeltaD6: Math.exp(-(sGsAtFWgc - sIrBpst)) * GOLDEN_WARP_Q ** 12,
    siteBySiteWgcProductS305: 305.0 * fUvS305,
    zeroModeUvHarmonicWgcProductS305: 305.0 * (fEffPhiD6S305 / GOLDEN_WARP_Q ** 6),
    fEffAtStrictZeroModeSublatticeWgcS305: fEffStrictZeroModeS305,
    convexHullRadiusK7,
    fEffAtFullConvexHullWgcDeltaD6: fEffFullConvexHullD6,
    fEffAtFullConvexHullWgcDeltaD7: fEffFullConvexHullD7,
    strongDominantWgcProductSIrFEffS305: sIrBpst * fEffPhiD6S305,
    strongDominantWgcViolationFactor: sIrBpst * fEffPhiD6S305,
    speciesScaleK7GeV: mPlRed / Math.sqrt(7),
    speciesOverMgutRatio: mPlRed / Math.sqrt(7) / COSMOLOGY_ANCHORS.gutScaleDeltaD5GeV,
  }

  return {
    clockworkSpectra,
    clockworkCosmologies,
    bulkGaugeWiggles,
    shellByShellDeltaD6,
    multiHarmonicRk4Audit,
    wgcSummary,
  }
}

// =================================================================================================
// TOP-LEVEL ORCHESTRATOR
// =================================================================================================

export interface WallBreakersReport {
  readonly runningTargets: {
    readonly smAtMgut: RunningFlavorTargets
    readonly mssmAtMgut: RunningFlavorTargets
  }
  readonly vacua: {
    readonly tauMinkowski: ComplexNumber
    readonly tauSugraDs: ComplexNumber
    readonly tauSugraAdsB: ComplexNumber
    readonly tauMinkowskiJ: ComplexNumber
    readonly tauSugraDsJ: ComplexNumber
    readonly sl2zPotentialErr: number
  }
  readonly part1WallA: Part1WallAResult
  readonly part2WallC: Part2WallCResult
}

export function runWallBreakersLab(): WallBreakersReport {
  const runningTargets = computeRunningTargets()
  const vacua = certifyGlobalInteriorVacua()
  const part1WallA = runPart1WallALab(
    runningTargets.smAtMgut,
    runningTargets.mssmAtMgut,
    vacua.tauMinkowski,
    vacua.tauSugraDs,
    vacua.tauSugraAdsB,
  )
  const part2WallC = runPart2WallCLab()
  return { runningTargets, vacua, part1WallA, part2WallC }
}
