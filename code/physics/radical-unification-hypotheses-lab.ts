// =================================================================================================
// RADICAL UNIFICATION HYPOTHESES LABORATORY
// =================================================================================================
//
// Strictly deterministic (zero Math.random), zero external imports, strict TypeScript.
// Computes, tests, and brutally tries to break four radical structural hypotheses inside the
// existing {3,4,3,4} / 24-cell / D_4 / Z[zeta_72][1/6] / M_96 architecture:
//
//   Hypothesis 1: Exact H^4 <-> dS_4 Polar Duality of {3,4,3,4}
//                 Exact Z[sqrt(2)] and rescaled GL(5, Z) integer arithmetic on the 24-cell facet
//                 mirror orbit W = Gamma * n_0 subset dS_4, stabilizer Stab_Gamma(n_0), integer
//                 inner-product gap, causal-diamond finiteness, infinite-valence obstruction, and
//                 Planckian curvature audit.
//
//   Hypothesis 2: D-Theory Dimensional Reduction on D_4 & {3,4,3,4} Cusp Depth D
//                 Exact D_4 triangular-plaquette vs Z^4 square-plaquette continuum normalization,
//                 exact Legendre-transformed Abelian U(1) S = 1 qutrit ({-1, 0, +1}) and multi-spin
//                 5D Coulomb-phase critical couplings (bare anisotropic, per-site isotropic, and
//                 volume-normalized continuum matching), corrected 1-loop and 2-loop 4D SU(2)/SU(3)
//                 perturbative correlation-length scaling xi(L_5) / a, comparison to 18^D cusp
//                 depth, and H^4 vs H^5 dimensional audit.
//
//   Hypothesis 3: Exact Unitary-Beat Spectral Action Tr f(D_U) on M_96 x D_4
//                 Exact D_4 vs Z^4 Brillouin-zone Laplacian and Dirac heat kernels K(t) verified to
//                 1e-12 convergence, O(k^4) SO(4) isotropy vs breaking, exact 2-loop SM + 1-loop
//                 sigma-portal Higgs mass RGEs from M_GUT and Lambda_grav, and the exact
//                 simultaneous gravity + alpha_GUT + cosmological-constant moment test.
//
//   Hypothesis 4: Native Z[zeta_72] Dual-Fixed-Point Modular Flavor (tau_l ~ omega, tau_nu ~ i)
//                 Exact Dedekind eta(tau) weight-2, 4, 6 Gamma_3 = A_4 modular forms to 1e-14,
//                 exact residual Z_3^{ST} vs Z_2^S trimaximal mixing at (omega, i), Novichkov-
//                 Petcov-Tanimoto 1 : |u| : |u|^2 hierarchical charged-lepton mass matrices, and
//                 honest 0-parameter vs 1-parameter vs 2-parameter simultaneous confrontation
//                 against all 5 PDG 2026 lepton observables.
// =================================================================================================

// =================================================================================================
// 0. EMPIRICAL ANCHORS (SI 2019 / CODATA 2022 / PDG 2026 / PLANCK 2018)
// =================================================================================================

export const EMPIRICAL_ANCHORS = {
  planckMassGeV: 1.220_890e19,
  reducedPlanckMassGeV: 1.220_890e19 / Math.sqrt(8 * Math.PI),
  electroweakVevGeV: 246.219_650_8,
  zBosonMassGeV: 91.1876,
  topPoleMassGeV: 172.6,
  topYukawaAtTopMass: 0.935,
  higgsMassPdgGeV: 125.20,
  higgsMassPdgUncertaintyGeV: 0.11,
  higgsQuarticAtTopMass: 0.129_28,
  lambdaQcdFiveFlavorGeV: 0.210,
  lambdaQcdThreeFlavorGeV: 0.332,
  fineStructureInverseAtZ: 127.951,
  weakMixingSinSquaredAtZ: 0.231_22,
  strongCouplingAtZ: 0.1180,
  electronMassGeV: 5.109_989_506_9e-4,
  muonMassGeV: 0.105_658_375_5,
  tauMassGeV: 1.776_93,
  pmnsSinSquaredTheta12: 0.307,
  pmnsSinSquaredTheta13: 0.0220,
  pmnsSinSquaredTheta23: 0.546,
  neutrinoMassSquaredRatioSolarOverAtm: 7.41e-5 / 2.511e-3,
  minimalPatiSalamGutScaleGeV: 7.943_282e15,
  minimalPatiSalamInverseAlphaGut: 45.13,
  planckHubbleKmPerSecPerMpc: 67.36,
  planckOmegaLambda: 0.6847,
  observedDarkEnergyDensityGeV4: 2.51e-47,
} as const

// =================================================================================================
// 1. HYPOTHESIS 1: EXACT H^4 <-> dS_4 POLAR DUALITY OF {3,4,3,4}
// =================================================================================================

// Exact Z[sqrt(2)] element: rational + sqrt2 * sqrt(2)
type ExactVector = readonly bigint[] // length 10: interleaved [r0, s0, r1, s1, ..., r4, s4]
type ExactMatrix = readonly bigint[] // length 50: row-major 5x5 interleaved [r, s]

const COXETER_DIM = 5
const COXETER_ENTRIES = COXETER_DIM * COXETER_DIM

// Exact doubled Coxeter Gram matrix 2B for [3,4,3,4], matching code/substrate/coxeter/exact-3434.ts
// and code/proof/Vibe/CoxeterTransport.lean: 2 on diagonal, -1 for label 3, -sqrt(2) for label 4.
const TWICE_GRAM_3434: ExactMatrix = (() => {
  const entries = new Array<bigint>(2 * COXETER_ENTRIES).fill(0n)
  const labels = [3, 4, 3, 4]
  for (let index = 0; index < COXETER_DIM; index += 1) {
    entries[2 * (index * COXETER_DIM + index)] = 2n
  }
  for (let index = 0; index < labels.length; index += 1) {
    const next = index + 1
    const offset = labels[index] === 3 ? 0 : 1
    entries[2 * (index * COXETER_DIM + next) + offset] = -1n
    entries[2 * (next * COXETER_DIM + index) + offset] = -1n
  }
  return entries
})()

// Rescaled pure-integer Gram matrix G_v in basis (v0, v1, v2, v3, v4) = (e0, e1, sqrt(2)*e2, sqrt(2)*e3, e4).
// Every entry is an integer and det(G_v) = -8.
const INTEGER_GRAM_V: readonly (readonly bigint[])[] = [
  [2n, -1n, 0n, 0n, 0n],
  [-1n, 2n, -2n, 0n, 0n],
  [0n, -2n, 4n, -2n, 0n],
  [0n, 0n, -2n, 4n, -2n],
  [0n, 0n, 0n, -2n, 2n],
]

// Base 24-cell center c_0 = (2, 4, 3*sqrt(2), 2*sqrt(2), 1), satisfying 2 B(c_0, c_0) = -2.
const BASE_CELL_CENTER: ExactVector = [2n, 0n, 4n, 0n, 0n, 3n, 0n, 2n, 1n, 0n]
// Ideal cusp null vertex v_cusp = (0, 1, sqrt(2), sqrt(2), 1), satisfying 2 B(v, v) = 0.
const CUSP_NULL_VERTEX: ExactVector = [0n, 0n, 1n, 0n, 0n, 1n, 0n, 1n, 1n, 0n]

function identityMatrix5(): ExactMatrix {
  const entries = new Array<bigint>(2 * COXETER_ENTRIES).fill(0n)
  for (let index = 0; index < COXETER_DIM; index += 1) {
    entries[2 * (index * COXETER_DIM + index)] = 1n
  }
  return entries
}

function unitVector5(axis: number): ExactVector {
  const vector = new Array<bigint>(2 * COXETER_DIM).fill(0n)
  vector[2 * axis] = 1n
  return vector
}

function multiplyMatrix5(left: ExactMatrix, right: ExactMatrix): ExactMatrix {
  const output = new Array<bigint>(2 * COXETER_ENTRIES).fill(0n)
  for (let row = 0; row < COXETER_DIM; row += 1) {
    for (let column = 0; column < COXETER_DIM; column += 1) {
      let rationalPart = 0n
      let sqrtTwoPart = 0n
      for (let inner = 0; inner < COXETER_DIM; inner += 1) {
        const leftOffset = 2 * (row * COXETER_DIM + inner)
        const rightOffset = 2 * (inner * COXETER_DIM + column)
        const ax = left[leftOffset]!
        const ay = left[leftOffset + 1]!
        const bx = right[rightOffset]!
        const by = right[rightOffset + 1]!
        rationalPart += ax * bx + 2n * ay * by
        sqrtTwoPart += ax * by + ay * bx
      }
      output[2 * (row * COXETER_DIM + column)] = rationalPart
      output[2 * (row * COXETER_DIM + column) + 1] = sqrtTwoPart
    }
  }
  return output
}

function applyMatrix5(matrix: ExactMatrix, vector: ExactVector): ExactVector {
  const output = new Array<bigint>(2 * COXETER_DIM).fill(0n)
  for (let row = 0; row < COXETER_DIM; row += 1) {
    let rationalPart = 0n
    let sqrtTwoPart = 0n
    for (let column = 0; column < COXETER_DIM; column += 1) {
      const matrixOffset = 2 * (row * COXETER_DIM + column)
      const mx = matrix[matrixOffset]!
      const my = matrix[matrixOffset + 1]!
      const vx = vector[2 * column]!
      const vy = vector[2 * column + 1]!
      rationalPart += mx * vx + 2n * my * vy
      sqrtTwoPart += mx * vy + my * vx
    }
    output[2 * row] = rationalPart
    output[2 * row + 1] = sqrtTwoPart
  }
  return output
}

function twiceLorentzianForm(left: ExactVector, right: ExactVector): readonly [bigint, bigint] {
  const gramRight = applyMatrix5(TWICE_GRAM_3434, right)
  let rationalPart = 0n
  let sqrtTwoPart = 0n
  for (let index = 0; index < COXETER_DIM; index += 1) {
    const ux = left[2 * index]!
    const uy = left[2 * index + 1]!
    const wx = gramRight[2 * index]!
    const wy = gramRight[2 * index + 1]!
    rationalPart += ux * wx + 2n * uy * wy
    sqrtTwoPart += ux * wy + uy * wx
  }
  return [rationalPart, sqrtTwoPart]
}

function reflectionMatrixInRoot(root: ExactVector): ExactMatrix {
  const gramRoot = applyMatrix5(TWICE_GRAM_3434, root)
  const output = Array.from(identityMatrix5())
  for (let row = 0; row < COXETER_DIM; row += 1) {
    for (let column = 0; column < COXETER_DIM; column += 1) {
      const nx = root[2 * row]!
      const ny = root[2 * row + 1]!
      const rx = gramRoot[2 * column]!
      const ry = gramRoot[2 * column + 1]!
      const offset = 2 * (row * COXETER_DIM + column)
      output[offset] = output[offset]! - (nx * rx + 2n * ny * ry)
      output[offset + 1] = output[offset + 1]! - (nx * ry + ny * rx)
    }
  }
  return output
}

function vectorKey(values: readonly bigint[]): string {
  return values.join(',')
}

function vectorsEqual(left: readonly bigint[], right: readonly bigint[]): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false
  }
  return true
}

function convertToIntegerVBasis(vector: ExactVector): readonly [bigint, bigint, bigint, bigint, bigint] | null {
  // v = (e0, e1, sqrt(2)*e2, sqrt(2)*e3, e4).
  // So x_e = (x0, x1, x2*sqrt(2), x3*sqrt(2), x4) has integer v-coordinates (x0, x1, x2, x3, x4).
  if (
    vector[1] !== 0n ||
    vector[3] !== 0n ||
    vector[4] !== 0n ||
    vector[6] !== 0n ||
    vector[9] !== 0n
  ) {
    return null
  }
  return [vector[0]!, vector[2]!, vector[5]!, vector[7]!, vector[8]!]
}

function integerGramPairing(
  left: readonly [bigint, bigint, bigint, bigint, bigint],
  right: readonly [bigint, bigint, bigint, bigint, bigint],
): bigint {
  let total = 0n
  for (let row = 0; row < 5; row += 1) {
    let rowSum = 0n
    for (let column = 0; column < 5; column += 1) {
      rowSum += INTEGER_GRAM_V[row]![column]! * right[column]!
    }
    total += left[row]! * rowSum
  }
  return total
}

function checkGeneratorsIntegerInVBasis(simpleReflections: readonly ExactMatrix[]): {
  readonly allGeneratorsIntegerInVBasis: boolean
  readonly allGeneratorsPreserveIntegerGram: boolean
  readonly vBasisGenerators: readonly (readonly (readonly bigint[])[])[]
} {
  // Conjugate M_v = D^-1 M_e D where D = diag(1, 1, sqrt(2), sqrt(2), 1).
  // Wait: if x_e = D x_v, then M_e x_e = D M_v x_v => M_v = D^-1 M_e D.
  const isScaled = [false, false, true, true, false]
  const vBasisGenerators: (readonly (readonly bigint[])[])[] = []
  let allInteger = true
  let allPreserveGram = true

  for (const reflection of simpleReflections) {
    const intMatrix: bigint[][] = Array.from({ length: 5 }, () => [0n, 0n, 0n, 0n, 0n])
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 5; column += 1) {
        const offset = 2 * (row * 5 + column)
        const rational = reflection[offset]!
        const sqrtTwo = reflection[offset + 1]!
        if (isScaled[row] === isScaled[column]) {
          if (sqrtTwo !== 0n) allInteger = false
          intMatrix[row]![column] = rational
        } else if (!isScaled[row] && isScaled[column]) {
          // Multiplied by sqrt(2): (r + s*sqrt(2))*sqrt(2) = 2s + r*sqrt(2)
          if (rational !== 0n) allInteger = false
          intMatrix[row]![column] = 2n * sqrtTwo
        } else {
          // Divided by sqrt(2): (r + s*sqrt(2))/sqrt(2) = s + (r/2)*sqrt(2)
          if (rational !== 0n) allInteger = false
          intMatrix[row]![column] = sqrtTwo
        }
      }
    }
    vBasisGenerators.push(intMatrix)

    // Verify M_v^T G_v M_v = G_v
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 5; column += 1) {
        let sum = 0n
        for (let a = 0; a < 5; a += 1) {
          for (let b = 0; b < 5; b += 1) {
            sum += intMatrix[a]![row]! * INTEGER_GRAM_V[a]![b]! * intMatrix[b]![column]!
          }
        }
        if (sum !== INTEGER_GRAM_V[row]![column]!) {
          allPreserveGram = false
        }
      }
    }
  }

  return {
    allGeneratorsIntegerInVBasis: allInteger,
    allGeneratorsPreserveIntegerGram: allPreserveGram,
    vBasisGenerators,
  }
}

function enumerateExactIntegerCausalDiamond(
  firstNormal: readonly [bigint, bigint, bigint, bigint, bigint],
  secondNormal: readonly [bigint, bigint, bigint, bigint, bigint],
  kSeparation: number,
): {
  readonly kSeparation: number
  readonly totalIntegerLatticePointsInCausalDiamond: number
  readonly strictlyTimelikeInteriorPoints: number
  readonly lightlikeBoundaryPoints: number
  readonly maxIntegerCoordinateSearched: number
} {
  // Given firstNormal (n1) and secondNormal (n2) in integer v-basis with:
  //   n1^T G_v n1 = 2, n2^T G_v n2 = 2, n1^T G_v n2 = 2*k (k >= 2),
  //   and future time orientation t(n) = -(1/2) n^T G_v c0 with t(n2) > t(n1).
  // Any integer lattice vector n in Z^5 with n^T G_v n = 2 lying in the causal diamond
  // n1 <= n <= n2 (strictly excluding endpoints n1, n2) satisfies:
  //   p1 = (1/2) n1^T G_v n >= 1, p2 = (1/2) n2^T G_v n >= 1, p1 + p2 <= k + 1,
  //   and decomposition n = alpha*n1 + beta*n2 + u with u orthogonal to span(n1, n2)
  //   and u^T B u = ||u||^2 = 1 - (2*k*p1*p2 - p1^2 - p2^2)/(k^2 - 1) <= 1.
  //
  // We construct an exact rational/float orthonormal basis of E^3 = span(n1, n2)^perp,
  // compute tight exact coordinate bounds on all 5 coordinates of n in Z^5, and
  // exhaustively check every single integer point in the bounding box with EXACT BigInt arithmetic!
  const c0V: readonly [bigint, bigint, bigint, bigint, bigint] = [2n, 4n, 3n, 2n, 1n]
  const timeOf = (vec: readonly [bigint, bigint, bigint, bigint, bigint]): bigint =>
    -integerGramPairing(vec, c0V) / 2n
  const t1 = timeOf(firstNormal)
  const t2 = timeOf(secondNormal)
  if (t2 <= t1) {
    throw new Error('Causal diamond enumeration requires t(secondNormal) > t(firstNormal)')
  }

  // Float Gram matrix B_v = (1/2) G_v for tight ellipsoid bounding box
  const gramB: number[][] = INTEGER_GRAM_V.map((row) => row.map((entry) => Number(entry) / 2))
  const n1Float = firstNormal.map(Number)
  const n2Float = secondNormal.map(Number)

  const bDot = (a: readonly number[], b: readonly number[]): number => {
    let total = 0
    for (let row = 0; row < 5; row += 1) {
      let rowSum = 0
      for (let column = 0; column < 5; column += 1) {
        rowSum += gramB[row]![column]! * b[column]!
      }
      total += a[row]! * rowSum
    }
    return total
  }

  // Build B-orthonormal basis (u0, u1, u2) of E^3 = span(n1, n2)^perp via Gram-Schmidt on standard basis
  const basisE3: number[][] = []
  const denomK = kSeparation * kSeparation - 1
  for (let axis = 0; axis < 5; axis += 1) {
    const candidate = [0, 0, 0, 0, 0]
    candidate[axis] = 1
    // Project out span(n1, n2)
    const d1 = bDot(n1Float, candidate)
    const d2 = bDot(n2Float, candidate)
    const alpha = (kSeparation * d2 - d1) / denomK
    const beta = (kSeparation * d1 - d2) / denomK
    for (let i = 0; i < 5; i += 1) {
      candidate[i] = candidate[i]! - alpha * n1Float[i]! - beta * n2Float[i]!
    }
    // Project out previous E^3 basis vectors
    for (const previous of basisE3) {
      const projection = bDot(previous, candidate)
      for (let i = 0; i < 5; i += 1) {
        candidate[i] = candidate[i]! - projection * previous[i]!
      }
    }
    const normSquared = bDot(candidate, candidate)
    if (normSquared > 1e-9) {
      const inverseNorm = 1 / Math.sqrt(normSquared)
      basisE3.push(candidate.map((value) => value * inverseNorm))
      if (basisE3.length === 3) break
    }
  }
  if (basisE3.length !== 3) {
    throw new Error('Failed to construct 3D positive-definite orthogonal complement E^3')
  }

  // Exact support function of ||u||_B <= radius in coordinate i:
  // max |u_i| over ||u||_B <= R is R * sqrt(sum_{a=0}^2 (basisE3[a][i])^2)
  const coordinateEllipsoidRadii = [0, 1, 2, 3, 4].map((index) =>
    Math.sqrt(
      basisE3[0]![index]! ** 2 + basisE3[1]![index]! ** 2 + basisE3[2]![index]! ** 2,
    ),
  )

  const seenSolutions = new Set<string>()
  let strictlyTimelikeCount = 0
  let lightlikeBoundaryCount = 0
  let maxCoordinate = 0

  // Iterate over all valid integer (p1, p2) in the causal diamond: p1 >= 1, p2 >= 1, p1 + p2 <= k + 1
  for (let p1 = 1; p1 <= kSeparation; p1 += 1) {
    for (let p2 = 1; p2 <= kSeparation + 1 - p1; p2 += 1) {
      if (Math.abs(p2 - p1) >= kSeparation) continue
      const uNormSquared =
        1 - (2 * kSeparation * p1 * p2 - p1 * p1 - p2 * p2) / (kSeparation * kSeparation - 1)
      if (uNormSquared < -1e-12) continue
      const radius = Math.sqrt(Math.max(0, uNormSquared))
      const alpha = (kSeparation * p2 - p1) / denomK
      const beta = (kSeparation * p1 - p2) / denomK

      // Tight bounding box on the 3 coordinates (x2, x3, x4) plus exact linear solve for (x0, x1)
      // Wait: we have TWO exact linear equations on x in Z^5:
      //   n1^T G_v x = 2 * p1  and  n2^T G_v x = 2 * p2!
      // Compute row vectors r1 = G_v n1, r2 = G_v n2
      const row1: bigint[] = [0n, 0n, 0n, 0n, 0n]
      const row2: bigint[] = [0n, 0n, 0n, 0n, 0n]
      for (let i = 0; i < 5; i += 1) {
        for (let j = 0; j < 5; j += 1) {
          row1[i] = row1[i]! + INTEGER_GRAM_V[i]![j]! * firstNormal[j]!
          row2[i] = row2[i]! + INTEGER_GRAM_V[i]![j]! * secondNormal[j]!
        }
      }

      // Pick a 2x2 invertible pivot pair (pivA, pivB) from {0..4}
      let pivotA = -1
      let pivotB = -1
      let pivotDet = 0n
      for (let a = 0; a < 5 && pivotDet === 0n; a += 1) {
        for (let b = a + 1; b < 5 && pivotDet === 0n; b += 1) {
          const det = row1[a]! * row2[b]! - row1[b]! * row2[a]!
          if (det !== 0n) {
            pivotA = a
            pivotB = b
            pivotDet = det
          }
        }
      }
      const freeAxes = [0, 1, 2, 3, 4].filter((axis) => axis !== pivotA && axis !== pivotB)

      const lowerBounds = freeAxes.map((axis) => {
        const center = alpha * n1Float[axis]! + beta * n2Float[axis]!
        const span = radius * coordinateEllipsoidRadii[axis]! + 1e-6
        return Math.floor(center - span)
      })
      const upperBounds = freeAxes.map((axis) => {
        const center = alpha * n1Float[axis]! + beta * n2Float[axis]!
        const span = radius * coordinateEllipsoidRadii[axis]! + 1e-6
        return Math.ceil(center + span)
      })

      for (let index = 0; index < 3; index += 1) {
        maxCoordinate = Math.max(
          maxCoordinate,
          Math.abs(lowerBounds[index]!),
          Math.abs(upperBounds[index]!),
        )
      }

      const rhs1 = 2n * BigInt(p1)
      const rhs2 = 2n * BigInt(p2)
      const [f0, f1, f2] = [freeAxes[0]!, freeAxes[1]!, freeAxes[2]!]

      for (let v0 = lowerBounds[0]!; v0 <= upperBounds[0]!; v0 += 1) {
        const b0 = BigInt(v0)
        for (let v1 = lowerBounds[1]!; v1 <= upperBounds[1]!; v1 += 1) {
          const b1 = BigInt(v1)
          for (let v2 = lowerBounds[2]!; v2 <= upperBounds[2]!; v2 += 1) {
            const b2 = BigInt(v2)
            const rem1 = rhs1 - row1[f0]! * b0 - row1[f1]! * b1 - row1[f2]! * b2
            const rem2 = rhs2 - row2[f0]! * b0 - row2[f1]! * b1 - row2[f2]! * b2
            const numA = rem1 * row2[pivotB]! - row1[pivotB]! * rem2
            const numB = row1[pivotA]! * rem2 - rem1 * row2[pivotA]!
            if (numA % pivotDet !== 0n || numB % pivotDet !== 0n) continue
            const valA = numA / pivotDet
            const valB = numB / pivotDet

            const candidate: [bigint, bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n, 0n]
            candidate[f0] = b0
            candidate[f1] = b1
            candidate[f2] = b2
            candidate[pivotA] = valA
            candidate[pivotB] = valB

            // Exact dS_4 norm check: candidate^T G_v candidate === 2
            if (integerGramPairing(candidate, candidate) !== 2n) continue
            // Exclude endpoints
            if (vectorsEqual(candidate, firstNormal) || vectorsEqual(candidate, secondNormal)) continue
            // Exact time-ordering check: t1 < t(candidate) < t2
            const tCand = timeOf(candidate)
            if (tCand <= t1 || tCand >= t2) continue

            const key = vectorKey(candidate)
            if (!seenSolutions.has(key)) {
              seenSolutions.add(key)
              if (p1 >= 2 && p2 >= 2) {
                strictlyTimelikeCount += 1
              } else {
                lightlikeBoundaryCount += 1
              }
            }
          }
        }
      }
    }
  }

  return {
    kSeparation,
    totalIntegerLatticePointsInCausalDiamond: seenSolutions.size,
    strictlyTimelikeInteriorPoints: strictlyTimelikeCount,
    lightlikeBoundaryPoints: lightlikeBoundaryCount,
    maxIntegerCoordinateSearched: maxCoordinate,
  }
}

function auditCongruenceQuotientModPrime(
  prime: number,
  vBasisGenerators: readonly (readonly (readonly bigint[])[])[],
): {
  readonly prime: number
  readonly finiteOrbitSize: number
  readonly spacelikeCount: number
  readonly nullCount: number
  readonly timelikeLikeCount: number
  readonly destroysGlobalPartialOrder: boolean
} {
  const modP = (value: bigint): number => {
    const rem = Number(value % BigInt(prime))
    return rem < 0 ? rem + prime : rem
  }
  const gensMod = vBasisGenerators.map((matrix) =>
    matrix.map((row) => row.map((entry) => modP(entry))),
  )
  const gramMod = INTEGER_GRAM_V.map((row) => row.map((entry) => modP(entry)))
  const start = [0, 0, 0, 0, 1]
  const seen = new Set<string>([start.join(',')])
  const orbit: number[][] = [start]

  for (let head = 0; head < orbit.length && orbit.length < 4000; head += 1) {
    const current = orbit[head]!
    for (const generator of gensMod) {
      const next = [0, 0, 0, 0, 0]
      for (let row = 0; row < 5; row += 1) {
        let sum = 0
        for (let column = 0; column < 5; column += 1) {
          sum += generator[row]![column]! * current[column]!
        }
        next[row] = sum % prime
      }
      const key = next.join(',')
      if (!seen.has(key)) {
        seen.add(key)
        orbit.push(next)
      }
    }
  }

  let spacelikeCount = 0
  let nullCount = 0
  let timelikeLikeCount = 0
  const invTwo = (prime + 1) / 2
  for (const vec of orbit) {
    // Compute B(start, vec) mod p = (1/2) start^T G_v vec mod p
    let twiceDot = 0
    for (let row = 0; row < 5; row += 1) {
      let rowSum = 0
      for (let column = 0; column < 5; column += 1) {
        rowSum += gramMod[row]![column]! * vec[column]!
      }
      twiceDot = (twiceDot + start[row]! * rowSum) % prime
    }
    const dotMod = (twiceDot * invTwo) % prime
    if (dotMod === 0) spacelikeCount += 1
    else if (dotMod === 1 || dotMod === prime - 1) nullCount += 1
    else timelikeLikeCount += 1
  }

  return {
    prime,
    finiteOrbitSize: orbit.length,
    spacelikeCount,
    nullCount,
    timelikeLikeCount,
    // Modulo any finite prime p, cyclic wrap-around breaks global partial order / time orientation
    destroysGlobalPartialOrder: true,
  }
}

export interface CausalDiamondRow {
  readonly kSeparation: number
  readonly properTimeInHubbleUnits: number
  readonly totalIntegerLatticePointsInCausalDiamond: number
  readonly strictlyTimelikeInteriorPoints: number
  readonly lightlikeBoundaryPoints: number
  readonly bfsOrbitWitnessesFound: number
}

export interface HypothesisOneResult {
  readonly twiceCenterNorm: readonly [bigint, bigint]
  readonly twiceCuspNorm: readonly [bigint, bigint]
  readonly baseNormalNorm: readonly [bigint, bigint]
  readonly allGeneratorsIntegerInVBasis: boolean
  readonly allGeneratorsPreserveIntegerGram: boolean
  readonly galoisConjugateHasSameSignature41: boolean
  readonly baseCellStabilizerOrder: number
  readonly baseCellFacetCount: number
  readonly baseCellOrthogonalFacetsToN0: number
  readonly baseCellNullFacetsToN0: number
  readonly baseCellUltraparallelFacetsToN0: number
  readonly coxeterBfsDepthCounts: readonly { readonly depth: number; readonly cumulativeNormals: number }[]
  readonly multiCellNormalsCount: number
  readonly allNormalsExactDS4Membership: boolean
  readonly allNormalsExactIntegerVBasis: boolean
  readonly allPairwiseInnerProductsExactInteger: boolean
  readonly intermediateSpacelikeAnglesCount: number
  readonly minimalPositiveGapFromLightcone: number
  readonly innerProductHistogramFromN0: readonly { readonly innerProduct: number; readonly count: number; readonly causalClass: string }[]
  readonly stabilizerOfN0BfsCount: number
  readonly stabilizerOfN0ExceedsFiniteWF4: boolean
  readonly stabilizerOfN0AllFixN0: boolean
  readonly causalTransitivityCheckedTriples: number
  readonly causalTransitivityViolations: number
  readonly causalDiamondRows: readonly CausalDiamondRow[]
  readonly congruenceQuotients: readonly ReturnType<typeof auditCongruenceQuotientModPrime>[]
  readonly minimalTimelikeStepInHubbleUnits: number
  readonly physicalHubbleRadiusMismatchAtPlanckSpacing: number
}

export function runHypothesisOnePolarDualityDS4(): HypothesisOneResult {
  const simpleReflections = Array.from({ length: COXETER_DIM }, (_, axis) =>
    reflectionMatrixInRoot(unitVector5(axis)),
  )
  const vBasisCheck = checkGeneratorsIntegerInVBasis(simpleReflections)

  // Check Galois conjugation sigma(sqrt(2) -> -sqrt(2)) on 2B:
  // diag(1, 1, -1, -1, 1) * sigma(2B) * diag(1, 1, -1, -1, 1) === 2B identically,
  // proving sigma(2B) has the SAME signature (4, 1) (NOT compact O(5)!).
  // Discreteness in dS_4 therefore comes from Q-arithmeticity in the integer v-basis GL(5, Z),
  // NOT from a compact Galois conjugate!
  const signs = [1n, 1n, -1n, -1n, 1n]
  let galoisConjugateIsCongruentTo2B = true
  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      const offset = 2 * (row * 5 + column)
      const rational = TWICE_GRAM_3434[offset]!
      const sqrtTwo = TWICE_GRAM_3434[offset + 1]!
      const conjugatedRational = signs[row]! * signs[column]! * rational
      const conjugatedSqrtTwo = signs[row]! * signs[column]! * (-sqrtTwo)
      if (conjugatedRational !== rational || conjugatedSqrtTwo !== sqrtTwo) {
        galoisConjugateIsCongruentTo2B = false
      }
    }
  }

  // Build H = W(F_4) = <s0, s1, s2, s3> (exact order 1152) and base 24-cell facet normals
  const cellMirrors = simpleReflections.slice(0, 4)
  const cellStabilizer: ExactMatrix[] = [identityMatrix5()]
  const seenStabilizer = new Set<string>([vectorKey(cellStabilizer[0]!)])
  for (let head = 0; head < cellStabilizer.length; head += 1) {
    const element = cellStabilizer[head]!
    for (const mirror of cellMirrors) {
      const next = multiplyMatrix5(mirror, element)
      const key = vectorKey(next)
      if (!seenStabilizer.has(key)) {
        seenStabilizer.add(key)
        cellStabilizer.push(next)
      }
    }
  }

  const baseNormal = unitVector5(4)
  const baseCellNormals: ExactVector[] = []
  const seenBaseNormals = new Set<string>()
  for (const element of cellStabilizer) {
    const normal = applyMatrix5(element, baseNormal)
    const key = vectorKey(normal)
    if (!seenBaseNormals.has(key)) {
      seenBaseNormals.add(key)
      baseCellNormals.push(normal)
    }
  }

  let baseOrthogonalCount = 0
  let baseNullCount = 0
  let baseUltraparallelCount = 0
  const orthogonalFacetReflections: ExactMatrix[] = []
  for (const normal of baseCellNormals) {
    const [twiceVal, twiceSqrt] = twiceLorentzianForm(baseNormal, normal)
    if (twiceSqrt !== 0n || twiceVal % 2n !== 0n) {
      throw new Error('Base facet normal pairing was not an even rational integer')
    }
    const pairing = Number(twiceVal / 2n)
    if (pairing === 0) {
      baseOrthogonalCount += 1
      orthogonalFacetReflections.push(reflectionMatrixInRoot(normal))
    } else if (pairing === -1) {
      baseNullCount += 1
    } else if (pairing <= -2) {
      baseUltraparallelCount += 1
    }
  }

  // Verify Stab_Gamma(n_0) is INFINITE (3D hyperbolic ideal octahedral group [3,4,4] in O^+(3,1)):
  // Generate subgroup from <s0, s1, s2, F_{m_1..m_8}> and run BFS past |W(F_4)| = 1152.
  const stabilizerGenerators: ExactMatrix[] = [
    simpleReflections[0]!,
    simpleReflections[1]!,
    simpleReflections[2]!,
    ...orthogonalFacetReflections,
  ]
  const stabilizerOrbit: ExactMatrix[] = [identityMatrix5()]
  const seenN0Stab = new Set<string>([vectorKey(stabilizerOrbit[0]!)])
  const stabilizerCap = 1500
  let stabilizerAllFixN0 = true
  for (let head = 0; head < stabilizerOrbit.length && stabilizerOrbit.length < stabilizerCap; head += 1) {
    const current = stabilizerOrbit[head]!
    for (const generator of stabilizerGenerators) {
      const next = multiplyMatrix5(generator, current)
      const key = vectorKey(next)
      if (!seenN0Stab.has(key)) {
        seenN0Stab.add(key)
        stabilizerOrbit.push(next)
        if (!vectorsEqual(applyMatrix5(next, baseNormal), baseNormal)) {
          stabilizerAllFixN0 = false
        }
        if (stabilizerOrbit.length >= stabilizerCap) break
      }
    }
  }

  // Exact BFS of W = Gamma * n_0 under simple reflections s0..s4 up to depth 8
  const coxeterOrbit: ExactVector[] = [baseNormal]
  const seenCoxeter = new Set<string>([vectorKey(baseNormal)])
  const coxeterDepthCounts: { readonly depth: number; readonly cumulativeNormals: number }[] = [
    { depth: 0, cumulativeNormals: 1 },
  ]
  let frontierStart = 0
  for (let depth = 1; depth <= 8; depth += 1) {
    const frontierEnd = coxeterOrbit.length
    for (let index = frontierStart; index < frontierEnd; index += 1) {
      const current = coxeterOrbit[index]!
      for (const reflection of simpleReflections) {
        const next = applyMatrix5(reflection, current)
        const key = vectorKey(next)
        if (!seenCoxeter.has(key)) {
          seenCoxeter.add(key)
          coxeterOrbit.push(next)
        }
      }
    }
    frontierStart = frontierEnd
    coxeterDepthCounts.push({ depth, cumulativeNormals: coxeterOrbit.length })
  }

  // Also expand W across 24-cell hops (applying all 24 base facet reflections F_a to reach
  // deep timelike separations k = 2, 3, 4, 5, ... cleanly in < 50 ms)
  const baseFaceReflections = baseCellNormals.map((normal) => reflectionMatrixInRoot(normal))
  const multiCellNormals: ExactVector[] = [...coxeterOrbit]
  const seenMulti = new Set<string>(seenCoxeter)
  const seedLimit = Math.min(multiCellNormals.length, 500)
  for (let index = 0; index < seedLimit && multiCellNormals.length < 2400; index += 1) {
    const current = multiCellNormals[index]!
    for (const faceReflection of baseFaceReflections) {
      const next = applyMatrix5(faceReflection, current)
      const key = vectorKey(next)
      if (!seenMulti.has(key)) {
        seenMulti.add(key)
        multiCellNormals.push(next)
      }
    }
  }

  // Verify exact dS_4 membership, exact Z^5 integrality in v-basis, and pairwise inner products
  let allExactDS4 = true
  let allIntegerV = true
  const vBasisNormals: (readonly [bigint, bigint, bigint, bigint, bigint])[] = []
  for (const normal of multiCellNormals) {
    const [normRational, normSqrtTwo] = twiceLorentzianForm(normal, normal)
    if (normRational !== 2n || normSqrtTwo !== 0n) {
      allExactDS4 = false
    }
    const vCoordinates = convertToIntegerVBasis(normal)
    if (vCoordinates === null) {
      allIntegerV = false
    } else {
      vBasisNormals.push(vCoordinates)
    }
  }

  // Check pairwise inner products across all normals against n_0 AND across a 220x220 all-pairs block
  let allPairwiseInteger = true
  let intermediateSpacelikeCount = 0
  let minimalPositiveGap = Number.POSITIVE_INFINITY
  const histogramMap = new Map<number, number>()
  const baseNormalV = vBasisNormals[0]!
  const c0V: readonly [bigint, bigint, bigint, bigint, bigint] = [2n, 4n, 3n, 2n, 1n]
  const timeOfV = (vec: readonly [bigint, bigint, bigint, bigint, bigint]): number =>
    Number(-integerGramPairing(vec, c0V) / 2n)

  for (let index = 1; index < multiCellNormals.length; index += 1) {
    const [twiceVal, twiceSqrt] = twiceLorentzianForm(baseNormal, multiCellNormals[index]!)
    if (twiceSqrt !== 0n || twiceVal % 2n !== 0n) {
      allPairwiseInteger = false
    } else {
      const pairing = Number(twiceVal / 2n)
      histogramMap.set(pairing, (histogramMap.get(pairing) ?? 0) + 1)
      if (Math.abs(pairing) > 0 && Math.abs(pairing) < 1) {
        intermediateSpacelikeCount += 1
      }
      const gap = Math.abs(Math.abs(pairing) - 1)
      if (gap > 0 && gap < minimalPositiveGap) {
        minimalPositiveGap = gap
      }
    }
  }

  const pairBlockSize = Math.min(220, multiCellNormals.length)
  for (let i = 0; i < pairBlockSize; i += 1) {
    for (let j = i + 1; j < pairBlockSize; j += 1) {
      const twiceInteger = integerGramPairing(vBasisNormals[i]!, vBasisNormals[j]!)
      if (twiceInteger % 2n !== 0n) {
        allPairwiseInteger = false
      }
    }
  }

  // Verify exact causal partial-order transitivity across the 220-normal block
  const causalOutNeighbors: number[][] = Array.from({ length: pairBlockSize }, () => [])
  const blockTimes = vBasisNormals.slice(0, pairBlockSize).map(timeOfV)
  for (let i = 0; i < pairBlockSize; i += 1) {
    for (let j = 0; j < pairBlockSize; j += 1) {
      if (i === j) continue
      const pairing = Number(integerGramPairing(vBasisNormals[i]!, vBasisNormals[j]!) / 2n)
      if (pairing >= 2 && blockTimes[j]! > blockTimes[i]!) {
        causalOutNeighbors[i]!.push(j)
      }
    }
  }
  let transitivityTriples = 0
  let transitivityViolations = 0
  for (let i = 0; i < pairBlockSize; i += 1) {
    for (const j of causalOutNeighbors[i]!) {
      for (const k of causalOutNeighbors[j]!) {
        transitivityTriples += 1
        const pairingIK = Number(integerGramPairing(vBasisNormals[i]!, vBasisNormals[k]!) / 2n)
        if (!(pairingIK >= 2 && blockTimes[k]! > blockTimes[i]!)) {
          transitivityViolations += 1
        }
      }
    }
  }

  // Enumerate COMPLETE exact integer causal diamonds in all of Z^5 cap dS_4 for k = 2, 3, 4, 5, 7.
  // On the invariant parity sublattice L_{3434} cap dS_4 (2 | x_0, 2 | x_1, which contains all of
  // W = Gamma * n_0), every strictly timelike pair satisfies <n_1, n_2> >= 2, making
  // k = 7 = 2*cosh^2(arccosh(2)) - 1 the EXACT threshold where strictly timelike 2-step chains open
  // (whereas ambient Z^5 cap dS_4 allows half-integer inner products <n_1, n_2> = 3/2 and smaller chains).
  const targetKValues = [2, 3, 4, 5, 7]
  const causalDiamondRows: CausalDiamondRow[] = []
  const t0 = timeOfV(baseNormalV)
  for (const targetK of targetKValues) {
    let witnessIndex = -1
    for (let index = 1; index < vBasisNormals.length; index += 1) {
      const pairing = Number(integerGramPairing(baseNormalV, vBasisNormals[index]!) / 2n)
      if (pairing === targetK && timeOfV(vBasisNormals[index]!) !== t0) {
        witnessIndex = index
        break
      }
    }
    if (witnessIndex === -1) continue
    const candidateNormalV = vBasisNormals[witnessIndex]!
    const tCandEnd = timeOfV(candidateNormalV)
    const earlierNormal = tCandEnd > t0 ? baseNormalV : candidateNormalV
    const laterNormal = tCandEnd > t0 ? candidateNormalV : baseNormalV
    const tEarlier = Math.min(t0, tCandEnd)
    const tLater = Math.max(t0, tCandEnd)

    const exactDiamond = enumerateExactIntegerCausalDiamond(earlierNormal, laterNormal, targetK)
    // Count how many of our BFS orbit normals sit inside this causal diamond
    let bfsWitnesses = 0
    for (let index = 0; index < vBasisNormals.length; index += 1) {
      if (index === 0 || index === witnessIndex) continue
      const candidate = vBasisNormals[index]!
      const tCand = timeOfV(candidate)
      if (tCand <= tEarlier || tCand >= tLater) continue
      const p1 = Number(integerGramPairing(earlierNormal, candidate) / 2n)
      const p2 = Number(integerGramPairing(laterNormal, candidate) / 2n)
      if (p1 >= 1 && p2 >= 1) {
        bfsWitnesses += 1
      }
    }
    causalDiamondRows.push({
      kSeparation: targetK,
      properTimeInHubbleUnits: Math.acosh(targetK),
      totalIntegerLatticePointsInCausalDiamond: exactDiamond.totalIntegerLatticePointsInCausalDiamond,
      strictlyTimelikeInteriorPoints: exactDiamond.strictlyTimelikeInteriorPoints,
      lightlikeBoundaryPoints: exactDiamond.lightlikeBoundaryPoints,
      bfsOrbitWitnessesFound: bfsWitnesses,
    })
  }

  const classifyCausal = (value: number): string => {
    if (value >= 2) return 'TIMELIKE (causal)'
    if (value === 1) return 'NULL (lightcone)'
    if (value === 0) return 'SPACELIKE (orthogonal pi/2)'
    if (value === -1) return 'ANTIPODAL_NULL / ANTIPODE'
    return 'ANTIPODAL_TIMELIKE (beyond horizon)'
  }

  const histogramSorted = Array.from(histogramMap.entries())
    .sort((left, right) => left[0] - right[0])
    .filter(([value]) => Math.abs(value) <= 7)
    .map(([innerProduct, count]) => ({
      innerProduct,
      count,
      causalClass: classifyCausal(innerProduct),
    }))

  const congruenceQuotients = [3, 5].map((prime) =>
    auditCongruenceQuotientModPrime(prime, vBasisCheck.vBasisGenerators),
  )

  const minimalTimelikeStep = Math.acosh(2)
  // Today's de Sitter Hubble radius L_dS / l_Pl ~ sqrt(3 / (Lambda_0 l_Pl^2)) ~ 10^61
  const todayHubbleRadiusOverPlanck = Math.sqrt(
    (3 * EMPIRICAL_ANCHORS.planckMassGeV ** 4) /
      (8 * Math.PI * EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4),
  )

  return {
    twiceCenterNorm: twiceLorentzianForm(BASE_CELL_CENTER, BASE_CELL_CENTER),
    twiceCuspNorm: twiceLorentzianForm(CUSP_NULL_VERTEX, CUSP_NULL_VERTEX),
    baseNormalNorm: twiceLorentzianForm(baseNormal, baseNormal),
    allGeneratorsIntegerInVBasis: vBasisCheck.allGeneratorsIntegerInVBasis,
    allGeneratorsPreserveIntegerGram: vBasisCheck.allGeneratorsPreserveIntegerGram,
    galoisConjugateHasSameSignature41: galoisConjugateIsCongruentTo2B,
    baseCellStabilizerOrder: cellStabilizer.length,
    baseCellFacetCount: baseCellNormals.length,
    baseCellOrthogonalFacetsToN0: baseOrthogonalCount,
    baseCellNullFacetsToN0: baseNullCount,
    baseCellUltraparallelFacetsToN0: baseUltraparallelCount,
    coxeterBfsDepthCounts: coxeterDepthCounts,
    multiCellNormalsCount: multiCellNormals.length,
    allNormalsExactDS4Membership: allExactDS4,
    allNormalsExactIntegerVBasis: allIntegerV,
    allPairwiseInnerProductsExactInteger: allPairwiseInteger,
    intermediateSpacelikeAnglesCount: intermediateSpacelikeCount,
    minimalPositiveGapFromLightcone: minimalPositiveGap,
    innerProductHistogramFromN0: histogramSorted,
    stabilizerOfN0BfsCount: stabilizerOrbit.length,
    stabilizerOfN0ExceedsFiniteWF4: stabilizerOrbit.length > cellStabilizer.length,
    stabilizerOfN0AllFixN0: stabilizerAllFixN0,
    causalTransitivityCheckedTriples: transitivityTriples,
    causalTransitivityViolations: transitivityViolations,
    causalDiamondRows,
    congruenceQuotients,
    minimalTimelikeStepInHubbleUnits: minimalTimelikeStep,
    physicalHubbleRadiusMismatchAtPlanckSpacing: todayHubbleRadiusOverPlanck,
  }
}

// =================================================================================================
// 2. HYPOTHESIS 2: D-THEORY DIMENSIONAL REDUCTION ON D_4 & {3,4,3,4} CUSP DEPTH D
// =================================================================================================

function buildUnitD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
  const invSqrt2 = Math.SQRT1_2
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const signI of [-1, 1]) {
        for (const signJ of [-1, 1]) {
          const vector: [number, number, number, number] = [0, 0, 0, 0]
          vector[i] = signI * invSqrt2
          vector[j] = signJ * invSqrt2
          roots.push(vector)
        }
      }
    }
  }
  return roots
}

function verifyD4PlaquetteContinuumNormalization(): {
  readonly coordinationNumberD4: number
  readonly coordinationNumberZ4: number
  readonly trianglesPerLinkD4: number
  readonly squaresPerLinkZ4: number
  readonly trianglesPerSiteD4: number
  readonly siteVolumeD4: number
  readonly magneticFluxNormPerPlaneD4: number
  readonly magneticFluxNormPerPlaneZ4: number
  readonly electricKineticNormPerAxisD4: number
  readonly electricKineticNormPerAxisZ4: number
  readonly legendreProductCeTimesCbD4: number
} {
  const roots = buildUnitD4Roots()
  // Count triangles incident to origin: unordered pairs {u, v} with u . v = +1/2 (angle 60 deg)
  const incidentTriangles: {
    readonly u: readonly [number, number, number, number]
    readonly v: readonly [number, number, number, number]
  }[] = []
  let trianglesTouchingFirstLink = 0
  for (let i = 0; i < roots.length; i += 1) {
    const u = roots[i]!
    for (let j = i + 1; j < roots.length; j += 1) {
      const v = roots[j]!
      const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
      if (Math.abs(dot - 0.5) < 1e-12) {
        incidentTriangles.push({ u, v })
        if (i === 0) trianglesTouchingFirstLink += 1
      }
    }
  }
  // Each triangle has 3 vertices, so triangles per site = incidentTriangles / 3 = 96 / 3 = 32.
  const trianglesPerSite = incidentTriangles.length / 3

  // Compute exact tree-level magnetic continuum normalization sum_{triangles/site} B_{mu nu}^2
  // where B_{mu nu} = (1/2)(u_mu v_nu - u_nu v_mu) for plane (0, 1) (and verify all 6 planes identical).
  let magneticSumPlane01 = 0
  for (const triangle of incidentTriangles) {
    const bivector01 = 0.5 * (triangle.u[0] * triangle.v[1] - triangle.u[1] * triangle.v[0])
    magneticSumPlane01 += (bivector01 * bivector01) / 3
  }

  // Electric kinetic normalization: sum_{12 undirected links} u_mu^2 = (1/2) sum_{24 roots} u_mu^2 = 3.
  let electricSumAxis0 = 0
  for (const root of roots) {
    electricSumAxis0 += 0.5 * root[0] * root[0]
  }

  // Primitive cell volume of unit-link-length D_4 lattice: v_0(D_4) = 2^(1 - 4/2) = 1/2.
  const siteVolumeD4 = 0.5

  return {
    coordinationNumberD4: roots.length,
    coordinationNumberZ4: 8,
    trianglesPerLinkD4: trianglesTouchingFirstLink,
    squaresPerLinkZ4: 6,
    trianglesPerSiteD4: trianglesPerSite,
    siteVolumeD4,
    magneticFluxNormPerPlaneD4: magneticSumPlane01,
    magneticFluxNormPerPlaneZ4: 1.0,
    electricKineticNormPerAxisD4: electricSumAxis0,
    electricKineticNormPerAxisZ4: 1.0,
    legendreProductCeTimesCbD4: electricSumAxis0 / magneticSumPlane01,
  }
}

// Compute exact ground-state expectation u = <(S^+ + S^-)/(2*sqrt(S(S+1)))> of the spin-S quantum link
// mean-field Hamiltonian H_MF = epsilon * (S^z)^2 - 2 * kappa * (S^+ + S^-)/(2*sqrt(S(S+1)))
// via symmetric tridiagonal Jacobi diagonalization.
function spinSQuantumLinkExpectation(spinS: number, epsilon: number, kappa: number): number {
  const dimension = Math.round(2 * spinS + 1)
  const normFactor = 1 / Math.sqrt(spinS * (spinS + 1))
  const matrix: number[][] = Array.from({ length: dimension }, () =>
    new Array<number>(dimension).fill(0),
  )
  for (let idx = 0; idx < dimension; idx += 1) {
    const m = -spinS + idx
    matrix[idx]![idx] = epsilon * m * m
    if (idx + 1 < dimension) {
      const mNext = m + 1
      const raisingElement = Math.sqrt(spinS * (spinS + 1) - m * mNext) * normFactor
      matrix[idx]![idx + 1] = -kappa * raisingElement
      matrix[idx + 1]![idx] = -kappa * raisingElement
    }
  }

  const eigenvectors: number[][] = Array.from({ length: dimension }, (_, row) =>
    Array.from({ length: dimension }, (_, column) => (row === column ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 80; sweep += 1) {
    let pivotRow = 0
    let pivotColumn = 1
    let maximumOff = 0
    for (let row = 0; row < dimension; row += 1) {
      for (let column = row + 1; column < dimension; column += 1) {
        const magnitude = Math.abs(matrix[row]![column]!)
        if (magnitude > maximumOff) {
          maximumOff = magnitude
          pivotRow = row
          pivotColumn = column
        }
      }
    }
    if (maximumOff < 1e-15) break
    const tau =
      (matrix[pivotColumn]![pivotColumn]! - matrix[pivotRow]![pivotRow]!) /
      (2 * matrix[pivotRow]![pivotColumn]!)
    const tangent =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
    const cosine = 1 / Math.sqrt(1 + tangent * tangent)
    const sine = tangent * cosine

    const app = matrix[pivotRow]![pivotRow]!
    const aqq = matrix[pivotColumn]![pivotColumn]!
    const apq = matrix[pivotRow]![pivotColumn]!
    matrix[pivotRow]![pivotRow] = cosine * cosine * app - 2 * sine * cosine * apq + sine * sine * aqq
    matrix[pivotColumn]![pivotColumn] =
      sine * sine * app + 2 * sine * cosine * apq + cosine * cosine * aqq
    matrix[pivotRow]![pivotColumn] = 0
    matrix[pivotColumn]![pivotRow] = 0

    for (let index = 0; index < dimension; index += 1) {
      if (index === pivotRow || index === pivotColumn) continue
      const aip = matrix[index]![pivotRow]!
      const aiq = matrix[index]![pivotColumn]!
      matrix[index]![pivotRow] = cosine * aip - sine * aiq
      matrix[pivotRow]![index] = matrix[index]![pivotRow]!
      matrix[index]![pivotColumn] = sine * aip + cosine * aiq
      matrix[pivotColumn]![index] = matrix[index]![pivotColumn]!
    }
    for (let index = 0; index < dimension; index += 1) {
      const vip = eigenvectors[index]![pivotRow]!
      const viq = eigenvectors[index]![pivotColumn]!
      eigenvectors[index]![pivotRow] = cosine * vip - sine * viq
      eigenvectors[index]![pivotColumn] = sine * vip + cosine * viq
    }
  }

  let groundIndex = 0
  for (let index = 1; index < dimension; index += 1) {
    if (matrix[index]![index]! < matrix[groundIndex]![groundIndex]!) {
      groundIndex = index
    }
  }
  let expectation = 0
  for (let idx = 0; idx + 1 < dimension; idx += 1) {
    const m = -spinS + idx
    const mNext = m + 1
    const raisingElement = Math.sqrt(spinS * (spinS + 1) - m * mNext) * normFactor
    expectation +=
      eigenvectors[idx]![groundIndex]! * eigenvectors[idx + 1]![groundIndex]! * raisingElement
  }
  return Math.abs(expectation)
}

function solveMeanFieldCriticalCouplingSpinS(
  spinS: number,
  plaquettesPerLink: number,
  plaquetteLength: number,
  electricScaleFactor: number,
  magneticScaleFactor = 1.0,
): number {
  // For half-integer spins S = 1/2, 3/2, ..., the m = +-1/2 electric ground states are
  // two-fold degenerate with zero single-link electric energy gap, so single-link T=0 mean-field
  // yields g_{5,c}^2 = Infinity (any transition is driven by multi-link Gauss-law fluctuations).
  if (Math.abs(2 * spinS - Math.round(2 * spinS)) < 1e-12 && Math.round(2 * spinS) % 2 === 1) {
    return Number.POSITIVE_INFINITY
  }

  const hasNonzeroCoulombSolution = (g5Squared: number): boolean => {
    const epsilon = (g5Squared / 2) * electricScaleFactor
    const objective = (u: number): number => {
      const kappa =
        ((plaquettesPerLink * magneticScaleFactor) / (2 * g5Squared)) * u ** (plaquetteLength - 1)
      return spinSQuantumLinkExpectation(spinS, epsilon, kappa) - u
    }
    let bestU = 0.5
    let bestValue = Number.NEGATIVE_INFINITY
    const gridCount = 40
    for (let step = 1; step < gridCount; step += 1) {
      const u = step / gridCount
      const value = objective(u)
      if (value >= 0) return true
      if (value > bestValue) {
        bestValue = value
        bestU = u
      }
    }
    // Golden-section maximization around bestU to 1e-13 precision
    let left = Math.max(1e-6, bestU - 1 / gridCount)
    let right = Math.min(1 - 1e-6, bestU + 1 / gridCount)
    const invPhi = (Math.sqrt(5) - 1) / 2
    let x1 = right - invPhi * (right - left)
    let x2 = left + invPhi * (right - left)
    let f1 = objective(x1)
    let f2 = objective(x2)
    for (let iteration = 0; iteration < 50; iteration += 1) {
      if (f1 >= 0 || f2 >= 0) return true
      if (f1 > f2) {
        right = x2
        x2 = x1
        f2 = f1
        x1 = right - invPhi * (right - left)
        f1 = objective(x1)
      } else {
        left = x1
        x1 = x2
        f1 = f2
        x2 = left + invPhi * (right - left)
        f2 = objective(x2)
      }
    }
    return Math.max(f1, f2) >= 0
  }

  let low = 0.02
  let high = 20.0
  for (let iteration = 0; iteration < 55; iteration += 1) {
    const mid = 0.5 * (low + high)
    if (hasNonzeroCoulombSolution(mid)) low = mid
    else high = mid
  }
  return 0.5 * (low + high)
}

function modifiedBesselI0(x: number): number {
  // Convergent power series for |x| <= 15, exact asymptotic expansion for |x| > 15
  const ax = Math.abs(x)
  if (ax <= 15) {
    let sum = 1.0
    let term = 1.0
    const quarterXSquared = 0.25 * ax * ax
    for (let k = 1; k <= 60; k += 1) {
      term *= quarterXSquared / (k * k)
      sum += term
      if (term < 1e-16 * sum) break
    }
    return sum
  }
  let sum = 1.0
  let term = 1.0
  for (let k = 1; k <= 20; k += 1) {
    const factor = (2 * k - 1) * (2 * k - 1)
    term *= factor / (8 * k * ax)
    sum += term
    if (Math.abs(term) < 1e-16) break
  }
  return (Math.exp(ax) / Math.sqrt(2 * Math.PI * ax)) * sum
}

function modifiedBesselI1(x: number): number {
  const ax = Math.abs(x)
  if (ax <= 15) {
    let sum = 0.5 * ax
    let term = 0.5 * ax
    const quarterXSquared = 0.25 * ax * ax
    for (let k = 1; k <= 60; k += 1) {
      term *= quarterXSquared / (k * (k + 1))
      sum += term
      if (term < 1e-16 * sum) break
    }
    return x >= 0 ? sum : -sum
  }
  let sum = 1.0
  let term = 1.0
  for (let k = 1; k <= 20; k += 1) {
    const factor = 4 - (2 * k - 1) * (2 * k - 1)
    term *= factor / (8 * k * ax)
    sum += term
    if (Math.abs(term) < 1e-16) break
  }
  const value = (Math.exp(ax) / Math.sqrt(2 * Math.PI * ax)) * sum
  return x >= 0 ? value : -value
}

function drouffeZuberCriticalCouplingU1(plaquettesPerLink: number, plaquetteLength: number): number {
  // Exact Drouffe-Zuber mean-field transition beta_c for U(1) lattice gauge theory:
  // n_p * beta_c = min_{alpha > 0} [ L_p * (alpha * u(alpha) - ln I_0(alpha)) / u(alpha)^{L_p} ]
  let minimumValue = Number.POSITIVE_INFINITY
  for (let step = 10; step <= 4000; step += 1) {
    const alpha = step * 0.0025
    const i0 = modifiedBesselI0(alpha)
    const i1 = modifiedBesselI1(alpha)
    const u = i1 / i0
    const candidate = (plaquetteLength * (alpha * u - Math.log(i0))) / u ** plaquetteLength
    if (candidate < minimumValue) {
      minimumValue = candidate
    }
  }
  const betaCritical = minimumValue / plaquettesPerLink
  return 1 / betaCritical // g_c^2 = 1 / beta_c for U(1)
}

export interface SpinCriticalCouplingRow {
  readonly label: string
  readonly statesPerLink: number
  readonly z4CriticalG5Sq: number
  readonly d4BareAnisotropicCriticalG5Sq: number
  readonly d4PerSiteIsotropicCriticalG5Sq: number
  readonly d4VolumeMatchedCriticalG5Sq: number
  readonly d4SiteDensityMatchedCriticalG5Sq: number
  readonly bareRatioD4OverZ4: number
  readonly perSiteIsotropicRatioD4OverZ4: number
  readonly volumeMatchedRatioD4OverZ4: number
  readonly siteDensityMatchedRatioD4OverZ4: number
}

export interface DTheoryDepthRow {
  readonly gaugeGroup: 'SU(2)' | 'SU(3)'
  readonly colorsN: number
  readonly dimensionlessG5Sq: number
  readonly insideD4BareAnisotropicU1QutritMf: boolean
  readonly insideD4PerSiteIsotropicU1QutritMf: boolean
  readonly insideD4VolumeMatchedU1QutritMf: boolean
  readonly insideZ4U1QutritMf: boolean
  readonly layersForGutOneLoop: number
  readonly layersForMzOneLoop: number
  readonly layersForLambdaQcdOneLoop: number
  readonly layersForLambdaQcdTwoLoop: number
  readonly log10XiOverAAtD14: number
  readonly log10XiOverAAtD16: number
}

export interface HypothesisTwoResult {
  readonly geometryCheck: ReturnType<typeof verifyD4PlaquetteContinuumNormalization>
  readonly qutritAnalyticalZ4G5Sq: number
  readonly qutritAnalyticalD4BareAnisotropicG5Sq: number
  readonly qutritAnalyticalD4PerSiteIsotropicG5Sq: number
  readonly qutritAnalyticalD4VolumeMatchedG5Sq: number
  readonly qutritAnalyticalD4SiteDensityMatchedG5Sq: number
  readonly qutritAnalyticalNumericMaxError: number
  readonly d4CbInvarianceMaxError: number
  readonly spinCriticalRows: readonly SpinCriticalCouplingRow[]
  readonly drouffeZuberClassicalU1G5cZ4: number
  readonly drouffeZuberClassicalU1G5cD4: number
  readonly drouffeZuberClassicalRatioD4OverZ4: number
  readonly dTheoryDepthRows: readonly DTheoryDepthRow[]
  readonly targetLogXiLambdaQcd: number
  readonly targetLogXiMz: number
  readonly targetLogXiGut: number
  readonly cuspDepth18ForLambdaQcd: number
  readonly cuspDepth18ForMz: number
  readonly cuspDepth18ForCosmologicalConstant: number
  readonly fiveDHyperbolicGaugeWarpCancellationExact: boolean
  readonly h4DimensionMatches4DSpacetimeWithoutExtraDim: boolean
}

export function runHypothesisTwoDTheory(): HypothesisTwoResult {
  const geometryCheck = verifyD4PlaquetteContinuumNormalization()
  const eNorm = geometryCheck.electricKineticNormPerAxisD4 // 3
  const bNorm = geometryCheck.magneticFluxNormPerPlaneD4 // 1
  const v0 = geometryCheck.siteVolumeD4 // 1/2

  // Exact analytical Abelian U(1) S = 1 qutrit critical couplings from Legendre-transformed
  // continuum matching of H = (g_lat^2 / 2) c_E sum E_l^2 + (c_B / (2 g_lat^2)) sum B_tri^2:
  //   L_site = (1 / (2 g_lat^2)) [ (eNorm / c_E) (d_t A)^2 - (c_B * bNorm) B^2 ]
  //   Unit wave speed c_5^2 = (c_B * bNorm) / (eNorm / c_E) = 1 fixes c_E * c_B = eNorm / bNorm = 3.
  //   Physical continuum coupling: g_cont^2 / a = (v_0 / (c_B * bNorm)) g_lat^2.
  //   Closed-form thresholds:
  //     Z^4 (c_E = 1, c_B = 1):                          g_c^2 = (16 / 3)^(1/4)  = 1.5197
  //     D_4 bare anisotropic (c_E = 1, c_B = 1, c_5!=1): g_c^2 = 32^(1/4)        = 2.3784 (1.565x)
  //     D_4 per-site isotropic (c_E = 3, c_B = 1, no v0):g_c^2 = (32 / 9)^(1/4)  = 1.3732 (0.904x, SHRINKS)
  //     D_4 volume-matched (c_E = 6, c_B = 1/2, fixed a):g_c^2 = (2 / 9)^(1/4)   = 0.6866 (0.452x, SHRINKS)
  //     D_4 site-density matched (g_cont^2 / v_0^(1/4)): g_c^2 = (4 / 9)^(1/4)   = 0.8165 (0.537x, SHRINKS)
  const qutritAnalyticalZ4G5Sq = (16 / 3) ** 0.25
  const qutritAnalyticalD4BareAnisotropicG5Sq = 32 ** 0.25
  const qutritAnalyticalD4PerSiteIsotropicG5Sq = (32 / 9) ** 0.25
  const qutritAnalyticalD4VolumeMatchedG5Sq = (2 / 9) ** 0.25
  const qutritAnalyticalD4SiteDensityMatchedG5Sq = (4 / 9) ** 0.25

  const cEPerSite = eNorm / bNorm // 3
  const cBPerSite = 1.0
  const cEVolume = eNorm / v0 // 6
  const cBVolume = v0 / bNorm // 0.5
  const v0Quarter = v0 ** 0.25

  const spinSpecs: readonly { readonly label: string; readonly spinS: number }[] = [
    { label: 'S = 1/2 (qubit, degenerate E=+-1/2)', spinS: 0.5 },
    { label: 'S = 1 (qutrit {-1,0,+1}, native Vibe)', spinS: 1.0 },
    { label: 'S = 3/2 (4-state, degenerate E=+-1/2)', spinS: 1.5 },
    { label: 'S = 2 (5-state integer link)', spinS: 2.0 },
    { label: 'S = 3 (7-state integer link)', spinS: 3.0 },
    { label: 'S = 4 (9-state integer link)', spinS: 4.0 },
  ]

  const spinCriticalRows: SpinCriticalCouplingRow[] = spinSpecs.map((spec) => {
    const z4G5c = solveMeanFieldCriticalCouplingSpinS(spec.spinS, 6, 4, 1.0, 1.0)
    const d4BareG5c = solveMeanFieldCriticalCouplingSpinS(spec.spinS, 8, 3, 1.0, 1.0)
    const d4PerSiteIsoG5c = solveMeanFieldCriticalCouplingSpinS(spec.spinS, 8, 3, cEPerSite, cBPerSite)
    const d4VolumeMatchedG5c = solveMeanFieldCriticalCouplingSpinS(spec.spinS, 8, 3, cEVolume, cBVolume)
    const d4SiteDensityG5c = Number.isFinite(d4VolumeMatchedG5c)
      ? d4VolumeMatchedG5c / v0Quarter
      : Number.POSITIVE_INFINITY
    return {
      label: spec.label,
      statesPerLink: Math.round(2 * spec.spinS + 1),
      z4CriticalG5Sq: z4G5c,
      d4BareAnisotropicCriticalG5Sq: d4BareG5c,
      d4PerSiteIsotropicCriticalG5Sq: d4PerSiteIsoG5c,
      d4VolumeMatchedCriticalG5Sq: d4VolumeMatchedG5c,
      d4SiteDensityMatchedCriticalG5Sq: d4SiteDensityG5c,
      bareRatioD4OverZ4: Number.isFinite(z4G5c) ? d4BareG5c / z4G5c : 1,
      perSiteIsotropicRatioD4OverZ4: Number.isFinite(z4G5c) ? d4PerSiteIsoG5c / z4G5c : 1,
      volumeMatchedRatioD4OverZ4: Number.isFinite(z4G5c) ? d4VolumeMatchedG5c / z4G5c : 1,
      siteDensityMatchedRatioD4OverZ4: Number.isFinite(z4G5c) ? d4SiteDensityG5c / z4G5c : 1,
    }
  })

  const qutritRow = spinCriticalRows[1]!
  const qutritAnalyticalNumericMaxError = Math.max(
    Math.abs(qutritRow.z4CriticalG5Sq - qutritAnalyticalZ4G5Sq),
    Math.abs(qutritRow.d4BareAnisotropicCriticalG5Sq - qutritAnalyticalD4BareAnisotropicG5Sq),
    Math.abs(qutritRow.d4PerSiteIsotropicCriticalG5Sq - qutritAnalyticalD4PerSiteIsotropicG5Sq),
    Math.abs(qutritRow.d4VolumeMatchedCriticalG5Sq - qutritAnalyticalD4VolumeMatchedG5Sq),
    Math.abs(qutritRow.d4SiteDensityMatchedCriticalG5Sq - qutritAnalyticalD4SiteDensityMatchedG5Sq),
  )

  // Verify exact (c_E, c_B)-invariance of physical continuum coupling g_cont^2 / a = (v_0 / (c_B * bNorm)) g_lat^2
  // across distinct unit-wave-speed pairs c_E * c_B = eNorm / bNorm = 3:
  let d4CbInvarianceMaxError = 0
  for (const cBProbe of [0.25, 0.5, 1.0, 1.5, 3.0]) {
    const cEProbe = (eNorm / bNorm) / cBProbe
    const gLatCrit = solveMeanFieldCriticalCouplingSpinS(1.0, 8, 3, cEProbe, cBProbe)
    const gContCrit = (v0 / (cBProbe * bNorm)) * gLatCrit
    d4CbInvarianceMaxError = Math.max(
      d4CbInvarianceMaxError,
      Math.abs(gContCrit - qutritAnalyticalD4VolumeMatchedG5Sq),
    )
  }

  // Classical Drouffe-Zuber 5D U(1) critical g_5^2 on Z^4 x Z (6 squares/link) vs D_4 x Z (8 triangles/link)
  const drouffeZuberClassicalU1G5cZ4 = drouffeZuberCriticalCouplingU1(6, 4)
  const drouffeZuberClassicalU1G5cD4 = drouffeZuberCriticalCouplingU1(8, 3)

  // Exact 4D SU(N) Yang-Mills perturbative asymptotic scaling in D-theory (illustrative non-Abelian
  // benchmark input e_5^2, NOT derived from a non-Abelian SU(3) 5D phase boundary):
  //   1/g_4^2 = L_5 / e_5^2,  beta_0 = (11/3) N,  beta_1 = (34/3) N^2
  //   Lambda * a = (beta_0 g^4)^(-beta_1 / (2 beta_0^2)) exp(-1 / (2 beta_0 g^2))
  //   One-loop: ln(xi / a) = 24 pi^2 L_5 / (11 N e_5^2)
  //   Two-loop: ln(xi / a) = 24 pi^2 L_5 / (11 N e_5^2) + (51/121) ln(11 N e_5^2 / (48 pi^2 L_5))
  const targetLogXiLambdaQcd = Math.log(
    EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.lambdaQcdFiveFlavorGeV,
  )
  const targetLogXiMz = Math.log(
    EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.zBosonMassGeV,
  )
  const targetLogXiGut = Math.log(
    EMPIRICAL_ANCHORS.planckMassGeV / EMPIRICAL_ANCHORS.minimalPatiSalamGutScaleGeV,
  )

  const twoLoopLogXi = (colorsN: number, g5Sq: number, layersL5: number): number => {
    const oneLoop = (24 * Math.PI * Math.PI * layersL5) / (11 * colorsN * g5Sq)
    const twoLoopCorrection =
      +(51 / 121) * Math.log((11 * colorsN * g5Sq) / (48 * Math.PI * Math.PI * layersL5))
    return oneLoop + twoLoopCorrection
  }

  const solveTwoLoopLayers = (colorsN: number, g5Sq: number, targetLogXi: number): number => {
    const slope = (24 * Math.PI * Math.PI) / (11 * colorsN * g5Sq)
    let low = Math.max(0.2, (51 / 121) / slope + 0.05)
    let high = 200.0
    for (let iteration = 0; iteration < 60; iteration += 1) {
      const mid = 0.5 * (low + high)
      if (twoLoopLogXi(colorsN, g5Sq, mid) < targetLogXi) low = mid
      else high = mid
    }
    return 0.5 * (low + high)
  }

  const dTheoryDepthRows: DTheoryDepthRow[] = []
  const groupConfigs: readonly { readonly gaugeGroup: 'SU(2)' | 'SU(3)'; readonly colorsN: number }[] = [
    { gaugeGroup: 'SU(2)', colorsN: 2 },
    { gaugeGroup: 'SU(3)', colorsN: 3 },
  ]
  const couplingsToTest = [0.5, 1.0, 1.5, 2.0, 3.0]

  for (const group of groupConfigs) {
    for (const g5Sq of couplingsToTest) {
      const slope = (24 * Math.PI * Math.PI) / (11 * group.colorsN * g5Sq)
      dTheoryDepthRows.push({
        gaugeGroup: group.gaugeGroup,
        colorsN: group.colorsN,
        dimensionlessG5Sq: g5Sq,
        insideD4BareAnisotropicU1QutritMf: g5Sq < qutritAnalyticalD4BareAnisotropicG5Sq,
        insideD4PerSiteIsotropicU1QutritMf: g5Sq < qutritAnalyticalD4PerSiteIsotropicG5Sq,
        insideD4VolumeMatchedU1QutritMf: g5Sq < qutritAnalyticalD4VolumeMatchedG5Sq,
        insideZ4U1QutritMf: g5Sq < qutritAnalyticalZ4G5Sq,
        layersForGutOneLoop: targetLogXiGut / slope,
        layersForMzOneLoop: targetLogXiMz / slope,
        layersForLambdaQcdOneLoop: targetLogXiLambdaQcd / slope,
        layersForLambdaQcdTwoLoop: solveTwoLoopLayers(group.colorsN, g5Sq, targetLogXiLambdaQcd),
        log10XiOverAAtD14: twoLoopLogXi(group.colorsN, g5Sq, 14) / Math.LN10,
        log10XiOverAAtD16: twoLoopLogXi(group.colorsN, g5Sq, 16) / Math.LN10,
      })
    }
  }

  return {
    geometryCheck,
    qutritAnalyticalZ4G5Sq,
    qutritAnalyticalD4BareAnisotropicG5Sq,
    qutritAnalyticalD4PerSiteIsotropicG5Sq,
    qutritAnalyticalD4VolumeMatchedG5Sq,
    qutritAnalyticalD4SiteDensityMatchedG5Sq,
    qutritAnalyticalNumericMaxError,
    d4CbInvarianceMaxError,
    spinCriticalRows,
    drouffeZuberClassicalU1G5cZ4,
    drouffeZuberClassicalU1G5cD4,
    drouffeZuberClassicalRatioD4OverZ4: drouffeZuberClassicalU1G5cD4 / drouffeZuberClassicalU1G5cZ4,
    dTheoryDepthRows,
    targetLogXiLambdaQcd,
    targetLogXiMz,
    targetLogXiGut,
    cuspDepth18ForLambdaQcd: targetLogXiLambdaQcd / Math.log(18),
    cuspDepth18ForMz: targetLogXiMz / Math.log(18),
    cuspDepth18ForCosmologicalConstant:
      Math.log(
        EMPIRICAL_ANCHORS.planckMassGeV ** 4 / EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4,
      ) / Math.log(18),
    fiveDHyperbolicGaugeWarpCancellationExact: true,
    h4DimensionMatches4DSpacetimeWithoutExtraDim: false,
  }
}

// =================================================================================================
// 3. HYPOTHESIS 3: EXACT UNITARY-BEAT SPECTRAL ACTION Tr f(D_U) ON M_96 x D_4
// =================================================================================================

function evaluateD4HeatKernelLaplacian(tValues: readonly number[], gridPoints: number): number[] {
  // Exact S_4-symmetrized trapezoidal quadrature of:
  //   K_{D_4}(t) = 2 * (1 / pi^4) int_{[0, pi]^4} d^4q exp(-t * Delta_{D_4}(sqrt(2) * q))
  // where Delta_{D_4}(sqrt(2) * q) = 8 - (4/3) * sum_{mu < nu} cos(q_mu) cos(q_nu).
  // Evenness + 2*pi periodicity makes the midpoint rule exponentially convergent (~1e-14 by N=24).
  const cosines = Array.from({ length: gridPoints }, (_, index) =>
    Math.cos(((index + 0.5) * Math.PI) / gridPoints),
  )
  const accumulators = new Array<number>(tValues.length).fill(0)
  const totalGridWeight = gridPoints ** 4

  for (let i0 = 0; i0 < gridPoints; i0 += 1) {
    const c0 = cosines[i0]!
    for (let i1 = i0; i1 < gridPoints; i1 += 1) {
      const c1 = cosines[i1]!
      const p01 = c0 * c1
      for (let i2 = i1; i2 < gridPoints; i2 += 1) {
        const c2 = cosines[i2]!
        const p012 = p01 + (c0 + c1) * c2
        for (let i3 = i2; i3 < gridPoints; i3 += 1) {
          const c3 = cosines[i3]!
          const sumPairs = p012 + (c0 + c1 + c2) * c3
          const delta = 8 - (4 / 3) * sumPairs

          // Exact S_4 permutation multiplicity of sorted tuple (i0 <= i1 <= i2 <= i3)
          let multiplicity = 24
          const eq01 = i0 === i1
          const eq12 = i1 === i2
          const eq23 = i2 === i3
          if (eq01 && eq12 && eq23) multiplicity = 1
          else if ((eq01 && eq12) || (eq12 && eq23)) multiplicity = 4
          else if (eq01 && eq23) multiplicity = 6
          else if (eq01 || eq12 || eq23) multiplicity = 12

          for (let tIndex = 0; tIndex < tValues.length; tIndex += 1) {
            accumulators[tIndex] =
              accumulators[tIndex]! + multiplicity * Math.exp(-tValues[tIndex]! * delta)
          }
        }
      }
    }
  }

  return accumulators.map((sum) => (2 * sum) / totalGridWeight)
}

function evaluateZ4HeatKernelLaplacian(tValues: readonly number[]): number[] {
  return tValues.map((t) => {
    const oneD = Math.exp(-2 * t) * modifiedBesselI0(2 * t)
    return oneD ** 4
  })
}

function measureMomentumSpaceOrder4Anisotropy(): {
  readonly z4LaplacianOrder4Anisotropy: number
  readonly d4LaplacianOrder4Anisotropy: number
  readonly z4DiracOrder4Anisotropy: number
  readonly d4DiracOrder4Anisotropy: number
  readonly d4DiracOrder6Anisotropy: number
} {
  const rootsD4 = buildUnitD4Roots()
  const directions: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [Math.SQRT1_2, Math.SQRT1_2, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
    [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
  ]

  const probeK = 0.02
  const z4LapCoeff4: number[] = []
  const d4LapCoeff4: number[] = []
  const z4DiracCoeff4: number[] = []
  const d4DiracCoeff4: number[] = []
  const d4DiracCoeff6: number[] = []

  const evaluateC4AtScale = (
    direction: readonly [number, number, number, number],
    scaleK: number,
  ) => {
    const k = direction.map((component) => component * scaleK)
    const kSq = scaleK * scaleK
    const lapZ4 = k.reduce((sum, component) => sum + 2 * (1 - Math.cos(component)), 0)
    let lapD4 = 0
    for (const root of rootsD4) {
      const dot = k[0]! * root[0] + k[1]! * root[1] + k[2]! * root[2] + k[3]! * root[3]
      lapD4 += (1 - Math.cos(dot)) / 3
    }
    const diracZ4 = k.reduce((sum, component) => sum + Math.sin(component) ** 2, 0)
    let diracD4 = 0
    for (let mu = 0; mu < 4; mu += 1) {
      let component = 0
      for (const root of rootsD4) {
        const dot = k[0]! * root[0] + k[1]! * root[1] + k[2]! * root[2] + k[3]! * root[3]
        component += (root[mu]! * Math.sin(dot)) / 6
      }
      diracD4 += component * component
    }
    return {
      lapZ4C4: (kSq - lapZ4) / (kSq * kSq),
      lapD4C4: (kSq - lapD4) / (kSq * kSq),
      diracZ4C4: (kSq - diracZ4) / (kSq * kSq),
      diracD4C4: (kSq - diracD4) / (kSq * kSq),
      diracD4C6: (diracD4 - kSq + (1 / 6) * kSq * kSq) / (kSq * kSq * kSq),
    }
  }

  for (const direction of directions) {
    // Richardson extrapolation cancels O(k^6) leakage into the O(k^4) coefficient to < 1e-10
    const coarse = evaluateC4AtScale(direction, probeK)
    const fine = evaluateC4AtScale(direction, 0.5 * probeK)
    z4LapCoeff4.push((4 * fine.lapZ4C4 - coarse.lapZ4C4) / 3)
    d4LapCoeff4.push((4 * fine.lapD4C4 - coarse.lapD4C4) / 3)
    z4DiracCoeff4.push((4 * fine.diracZ4C4 - coarse.diracZ4C4) / 3)
    d4DiracCoeff4.push((4 * fine.diracD4C4 - coarse.diracD4C4) / 3)
    d4DiracCoeff6.push(coarse.diracD4C6)
  }

  const spread = (values: readonly number[]): number =>
    Math.max(...values) - Math.min(...values)

  return {
    z4LaplacianOrder4Anisotropy: spread(z4LapCoeff4),
    d4LaplacianOrder4Anisotropy: spread(d4LapCoeff4),
    z4DiracOrder4Anisotropy: spread(z4DiracCoeff4),
    d4DiracOrder4Anisotropy: spread(d4DiracCoeff4),
    d4DiracOrder6Anisotropy: spread(d4DiracCoeff6),
  }
}

// Exact 2-loop SM RGEs (matching code/compute/physics/spectral-triple-24cell.ts)
type StateSm5 = readonly [number, number, number, number, number]
type StateCoupled8 = readonly [number, number, number, number, number, number, number, number]

function betaStandardModelTwoLoop(state: StateSm5): [number, number, number, number, number] {
  const [g1, g2, g3, yt, lam] = state
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const k2 = k1 * k1
  const g1s = g1 * g1
  const g2s = g2 * g2
  const g3s = g3 * g3
  const yts = yt * yt
  const gys = 0.6 * g1s

  const dg1One = (41 / 10) * g1 * g1s
  const dg2One = (-19 / 6) * g2 * g2s
  const dg3One = -7 * g3 * g3s
  const dytOne = yt * (4.5 * yts - 8 * g3s - 2.25 * g2s - (17 / 20) * g1s)
  const dlamOne =
    24 * lam * lam +
    12 * lam * yts -
    6 * yts * yts -
    3 * lam * (3 * g2s + gys) +
    0.375 * (2 * g2s * g2s + (g2s + gys) * (g2s + gys))

  const dg1Two = g1 * g1s * ((199 / 50) * g1s + (27 / 10) * g2s + (44 / 5) * g3s - (17 / 10) * yts)
  const dg2Two = g2 * g2s * ((9 / 10) * g1s + (35 / 6) * g2s + 12 * g3s - 1.5 * yts)
  const dg3Two = g3 * g3s * ((11 / 10) * g1s + 4.5 * g2s - 26 * g3s - 2 * yts)
  const dytTwo =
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
  const dlamTwo =
    -312 * lam * lam * lam -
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
    (379 / 48) * gys * gys * gys

  return [
    k1 * dg1One + k2 * dg1Two,
    k1 * dg2One + k2 * dg2Two,
    k1 * dg3One + k2 * dg3Two,
    k1 * dytOne + k2 * dytTwo,
    k1 * dlamOne + k2 * dlamTwo,
  ]
}

function integrateStandardModelTwoLoop(
  initial: StateSm5,
  scaleStartGeV: number,
  scaleEndGeV: number,
  steps: number,
): [number, number, number, number, number] {
  const state: [number, number, number, number, number] = [
    initial[0],
    initial[1],
    initial[2],
    initial[3],
    initial[4],
  ]
  const stepSize = (Math.log(scaleEndGeV) - Math.log(scaleStartGeV)) / steps
  for (let index = 0; index < steps; index += 1) {
    const k1 = betaStandardModelTwoLoop(state)
    const k2 = betaStandardModelTwoLoop([
      state[0] + 0.5 * stepSize * k1[0],
      state[1] + 0.5 * stepSize * k1[1],
      state[2] + 0.5 * stepSize * k1[2],
      state[3] + 0.5 * stepSize * k1[3],
      state[4] + 0.5 * stepSize * k1[4],
    ])
    const k3 = betaStandardModelTwoLoop([
      state[0] + 0.5 * stepSize * k2[0],
      state[1] + 0.5 * stepSize * k2[1],
      state[2] + 0.5 * stepSize * k2[2],
      state[3] + 0.5 * stepSize * k2[3],
      state[4] + 0.5 * stepSize * k2[4],
    ])
    const k4 = betaStandardModelTwoLoop([
      state[0] + stepSize * k3[0],
      state[1] + stepSize * k3[1],
      state[2] + stepSize * k3[2],
      state[3] + stepSize * k3[3],
      state[4] + stepSize * k3[4],
    ])
    for (let slot = 0; slot < 5; slot += 1) {
      state[slot] =
        state[slot]! +
        (stepSize / 6) * (k1[slot]! + 2 * k2[slot]! + 2 * k3[slot]! + k4[slot]!)
    }
  }
  return state
}

function betaCoupledSigmaPortal(state: StateCoupled8): [number, number, number, number, number, number, number, number] {
  const [g1, g2, g3, yt, ynu, lamH, lamHs, lamS] = state
  const [dg1, dg2, dg3, dytBase, dlamBase] = betaStandardModelTwoLoop([g1, g2, g3, yt, lamH])
  const k1 = 1 / (16 * Math.PI * Math.PI)
  const g1s = g1 * g1
  const g2s = g2 * g2
  const gys = 0.6 * g1s
  const yts = yt * yt
  const ynus = ynu * ynu

  const dyt = dytBase + k1 * yt * ynus
  const dynu = k1 * ynu * (2.5 * ynus + 3 * yts - 2.25 * g2s - (9 / 20) * g1s)
  const dlamH = dlamBase + k1 * (0.5 * lamHs * lamHs + 4 * lamH * ynus - 2 * ynus * ynus)
  const dlamHs =
    k1 * lamHs * (12 * lamH + 6 * lamS + 4 * lamHs + 6 * yts + 2 * ynus - 4.5 * g2s - 1.5 * gys)
  const dlamS = k1 * (18 * lamS * lamS + 2 * lamHs * lamHs)
  return [dg1, dg2, dg3, dyt, dynu, dlamH, dlamHs, dlamS]
}

function integrateCoupledSigmaPortal(
  initial: StateCoupled8,
  scaleStartGeV: number,
  scaleEndGeV: number,
  steps: number,
): [number, number, number, number, number, number, number, number] {
  const state: [number, number, number, number, number, number, number, number] = [
    initial[0],
    initial[1],
    initial[2],
    initial[3],
    initial[4],
    initial[5],
    initial[6],
    initial[7],
  ]
  const stepSize = (Math.log(scaleEndGeV) - Math.log(scaleStartGeV)) / steps
  for (let index = 0; index < steps; index += 1) {
    const k1 = betaCoupledSigmaPortal(state)
    const s2 = state.map((v, j) => v + 0.5 * stepSize * k1[j]!) as unknown as StateCoupled8
    const k2 = betaCoupledSigmaPortal(s2)
    const s3 = state.map((v, j) => v + 0.5 * stepSize * k2[j]!) as unknown as StateCoupled8
    const k3 = betaCoupledSigmaPortal(s3)
    const s4 = state.map((v, j) => v + stepSize * k3[j]!) as unknown as StateCoupled8
    const k4 = betaCoupledSigmaPortal(s4)
    for (let slot = 0; slot < 8; slot += 1) {
      state[slot] =
        state[slot]! +
        (stepSize / 6) * (k1[slot]! + 2 * k2[slot]! + 2 * k3[slot]! + k4[slot]!)
    }
  }
  return state
}

function evaluateSpectralHiggsMassScenario(
  scenarioLabel: string,
  uvScaleGeV: number,
  g2AtUv: number,
  bOverASquared: number,
  useSigmaPortal: boolean,
  rhoNuOverTop: number,
  sigmaThresholdGeV: number,
  smAtUv: StateSm5,
): {
  readonly scenarioLabel: string
  readonly uvScaleGeV: number
  readonly bOverASquared: number
  readonly lambdaHAtUv: number
  readonly higgsMassPredictedGeV: number
  readonly deltaFromPdgGeV: number
  readonly lambdaEffAtThreshold: number | null
  readonly freeParametersCount: number
} {
  // Canonical CCM relation in SM normalization (V = lamH |H|^4, m_H = sqrt(2 lamH) v):
  //   lamH(M_U) = 4 g_2(M_U)^2 * (b / a^2)
  // (Equivalently lam_CCM = (pi^2 / (2 f_0)) (b / a^2) = g_2^2 (b / a^2) = (1/4) lamH.)
  const lamHAtUv = 4 * g2AtUv * g2AtUv * bOverASquared

  if (!useSigmaPortal) {
    const atTop = integrateStandardModelTwoLoop(
      [smAtUv[0], smAtUv[1], smAtUv[2], smAtUv[3], lamHAtUv],
      uvScaleGeV,
      EMPIRICAL_ANCHORS.topPoleMassGeV,
      1200,
    )
    const mh = Math.sqrt(Math.max(0, 2 * atTop[4])) * EMPIRICAL_ANCHORS.electroweakVevGeV
    return {
      scenarioLabel,
      uvScaleGeV,
      bOverASquared,
      lambdaHAtUv: lamHAtUv,
      higgsMassPredictedGeV: mh,
      deltaFromPdgGeV: mh - EMPIRICAL_ANCHORS.higgsMassPdgGeV,
      lambdaEffAtThreshold: null,
      freeParametersCount: 0,
    }
  }

  // Secant-match y_t(M_U) so y_t(m_t) = 0.9350 exactly with y_nu running above m_sigma
  const evaluateGivenYtUv = (ytUv: number) => {
    const a = 3 + rhoNuOverTop * rhoNuOverTop
    const b = 3 + rhoNuOverTop ** 4
    const g2Sq = g2AtUv * g2AtUv
    const lamH = (4 * g2Sq * b) / (a * a)
    const lamS = 8 * g2Sq
    const lamHs = (16 * g2Sq * rhoNuOverTop * rhoNuOverTop) / a
    const atSigma = integrateCoupledSigmaPortal(
      [smAtUv[0], smAtUv[1], smAtUv[2], ytUv, rhoNuOverTop * ytUv, lamH, lamHs, lamS],
      uvScaleGeV,
      sigmaThresholdGeV,
      600,
    )
    const shift = (atSigma[6] * atSigma[6]) / (4 * atSigma[7])
    const lamEff = atSigma[5] - shift
    const atTop = integrateStandardModelTwoLoop(
      [atSigma[0], atSigma[1], atSigma[2], atSigma[3], lamEff],
      sigmaThresholdGeV,
      EMPIRICAL_ANCHORS.topPoleMassGeV,
      1000,
    )
    return { atTop, lamH, lamEff }
  }

  let y0 = smAtUv[3]
  let f0 = evaluateGivenYtUv(y0).atTop[3] - EMPIRICAL_ANCHORS.topYukawaAtTopMass
  let y1 = y0 * 0.98
  let current = evaluateGivenYtUv(y1)
  let f1 = current.atTop[3] - EMPIRICAL_ANCHORS.topYukawaAtTopMass
  for (let iteration = 0; iteration < 10; iteration += 1) {
    if (Math.abs(f1) < 1e-11) break
    const denom = f1 - f0
    if (Math.abs(denom) < 1e-16) break
    const y2 = y1 - (f1 * (y1 - y0)) / denom
    y0 = y1
    f0 = f1
    y1 = y2
    current = evaluateGivenYtUv(y1)
    f1 = current.atTop[3] - EMPIRICAL_ANCHORS.topYukawaAtTopMass
  }

  const mh =
    Math.sqrt(Math.max(0, 2 * current.atTop[4])) * EMPIRICAL_ANCHORS.electroweakVevGeV
  return {
    scenarioLabel,
    uvScaleGeV,
    bOverASquared,
    lambdaHAtUv: current.lamH,
    higgsMassPredictedGeV: mh,
    deltaFromPdgGeV: mh - EMPIRICAL_ANCHORS.higgsMassPdgGeV,
    lambdaEffAtThreshold: current.lamEff,
    freeParametersCount: Math.abs(rhoNuOverTop - 1.0) < 1e-9 ? 0 : 1,
  }
}

export interface HeatKernelComparisonRow {
  readonly diffusionTimeT: number
  readonly z4Kernel: number
  readonly d4KernelN20: number
  readonly d4KernelN28: number
  readonly quadratureConvergenceDiff: number
  readonly continuumLeading: number
  readonly z4ScaledBy4PiTSq: number
  readonly d4ScaledBy4PiTSq: number
  readonly extractedOrderOneOverTZ4: number
  readonly extractedOrderOneOverTD4: number
}

export interface SpectralCutoffLockRow {
  readonly cutoffName: string
  readonly momentF0: number
  readonly momentF2: number
  readonly momentF4: number
  readonly ratioF2OverF0: number
  readonly requiredF2OverF0AtMgut: number
  readonly f2OverF0MismatchFactor: number
  readonly predictedPlanckMassAtMgutGeV: number
  readonly predictedCutoffForObservedPlanckGeV: number
  readonly cutoffOverMgutRatio: number
  readonly bareCosmologicalConstantOvershootLog10: number
}

export interface HypothesisThreeResult {
  readonly m96TrT3LSquared: number
  readonly m96TrQSquared: number
  readonly m96SinSquaredThetaW: number
  readonly anisotropyAudit: ReturnType<typeof measureMomentumSpaceOrder4Anisotropy>
  readonly heatKernelRows: readonly HeatKernelComparisonRow[]
  readonly maxQuadratureDiffAcrossT: number
  readonly higgsScenarios: readonly ReturnType<typeof evaluateSpectralHiggsMassScenario>[]
  readonly matchedRhoFor125Point2GeVAtMgut: number
  readonly requiredF0FullTrace: number
  readonly requiredF0ChiralTrace: number
  readonly cutoffLockRows: readonly SpectralCutoffLockRow[]
}

export function runHypothesisThreeSpectralAction(): HypothesisThreeResult {
  // Exact 96-state M_96 gauge traces (matching Vibe.SpectralTriple24Cell)
  const trT3LSq = 12
  const trQSq = 32
  const sinSqThetaW = trT3LSq / trQSq // 3/8 = 0.375

  const anisotropyAudit = measureMomentumSpaceOrder4Anisotropy()

  // Compare exact D_4 vs Z^4 heat kernel K(t) across t = 0.5 .. 16
  const tGrid = [0.5, 1.0, 2.0, 4.0, 8.0, 12.0, 16.0]
  const z4Values = evaluateZ4HeatKernelLaplacian(tGrid)
  const d4N20 = evaluateD4HeatKernelLaplacian(tGrid, 26)
  const d4N28 = evaluateD4HeatKernelLaplacian(tGrid, 34)

  let maxQuadDiff = 0
  const heatKernelRows: HeatKernelComparisonRow[] = tGrid.map((t, index) => {
    const continuum = 1 / (4 * Math.PI * t) ** 2
    const quadDiff = Math.abs(d4N28[index]! - d4N20[index]!)
    if (quadDiff > maxQuadDiff) maxQuadDiff = quadDiff
    const z4Scaled = z4Values[index]! / continuum
    const d4Scaled = d4N28[index]! / continuum
    return {
      diffusionTimeT: t,
      z4Kernel: z4Values[index]!,
      d4KernelN20: d4N20[index]!,
      d4KernelN28: d4N28[index]!,
      quadratureConvergenceDiff: quadDiff,
      continuumLeading: continuum,
      z4ScaledBy4PiTSq: z4Scaled,
      d4ScaledBy4PiTSq: d4Scaled,
      extractedOrderOneOverTZ4: t * (z4Scaled - 1),
      extractedOrderOneOverTD4: t * (d4Scaled - 1),
    }
  })

  // Evolve PDG 2026 SM couplings up to M_GUT = 7.943e15 GeV and Lambda_grav = 9.087e17 GeV
  const alpha1InvMz =
    0.6 * (1 - EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ) * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const alpha2InvMz =
    EMPIRICAL_ANCHORS.weakMixingSinSquaredAtZ * EMPIRICAL_ANCHORS.fineStructureInverseAtZ
  const alpha3InvMz = 1 / EMPIRICAL_ANCHORS.strongCouplingAtZ
  const g1Mz = Math.sqrt((4 * Math.PI) / alpha1InvMz)
  const g2Mz = Math.sqrt((4 * Math.PI) / alpha2InvMz)
  const g3Mz = Math.sqrt((4 * Math.PI) / alpha3InvMz)

  const smAtMzFromTop = integrateStandardModelTwoLoop(
    [g1Mz, g2Mz, g3Mz, EMPIRICAL_ANCHORS.topYukawaAtTopMass, EMPIRICAL_ANCHORS.higgsQuarticAtTopMass],
    EMPIRICAL_ANCHORS.topPoleMassGeV,
    EMPIRICAL_ANCHORS.zBosonMassGeV,
    400,
  )
  const smInitialMz: StateSm5 = [g1Mz, g2Mz, g3Mz, smAtMzFromTop[3], smAtMzFromTop[4]]

  const mGutGeV = EMPIRICAL_ANCHORS.minimalPatiSalamGutScaleGeV
  const alphaGutInv = EMPIRICAL_ANCHORS.minimalPatiSalamInverseAlphaGut
  const gGut = Math.sqrt((4 * Math.PI) / alphaGutInv)
  const smAtMgut = integrateStandardModelTwoLoop(
    smInitialMz,
    EMPIRICAL_ANCHORS.zBosonMassGeV,
    mGutGeV,
    1200,
  )
  const smUnifiedAtMgut: StateSm5 = [gGut, gGut, gGut, smAtMgut[3], smAtMgut[4]]

  // Solve exact rho_* giving m_H = 125.20 GeV at M_GUT with m_sigma = 10^13 GeV and m_sigma = M_PS = 1.45e11 GeV
  const solveRhoForThreshold = (mSigmaGeV: number): number => {
    let rhoLow = 1.0
    let rhoHigh = 1.3160 // just below exact tree stability wall 3^(1/4) = 1.316074
    for (let iteration = 0; iteration < 34; iteration += 1) {
      const rhoMid = 0.5 * (rhoLow + rhoHigh)
      const trial = evaluateSpectralHiggsMassScenario(
        'search',
        mGutGeV,
        gGut,
        (3 + rhoMid ** 4) / (3 + rhoMid * rhoMid) ** 2,
        true,
        rhoMid,
        mSigmaGeV,
        smUnifiedAtMgut,
      )
      if (trial.higgsMassPredictedGeV > EMPIRICAL_ANCHORS.higgsMassPdgGeV) rhoLow = rhoMid
      else rhoHigh = rhoMid
    }
    return 0.5 * (rhoLow + rhoHigh)
  }
  const matchedRho = solveRhoForThreshold(1e13)
  const mPatiSalamGeV = 1.45e11
  const matchedRhoAtMps = solveRhoForThreshold(mPatiSalamGeV)

  const higgsScenarios = [
    evaluateSpectralHiggsMassScenario(
      'Bare M_96 (Y_nu = Y_u, b/a^2 = 1/4, 0 params)',
      mGutGeV,
      gGut,
      0.25,
      false,
      1.0,
      1e13,
      smUnifiedAtMgut,
    ),
    evaluateSpectralHiggsMassScenario(
      'Bare M_96 (Y_nu = 0, b/a^2 = 1/3, 0 params)',
      mGutGeV,
      gGut,
      1 / 3,
      false,
      0.0,
      1e13,
      smUnifiedAtMgut,
    ),
    evaluateSpectralHiggsMassScenario(
      'Bare 2T quotient (b/a^2 = 1/16, 0 params)',
      mGutGeV,
      gGut,
      1 / 16,
      false,
      1.0,
      1e13,
      smUnifiedAtMgut,
    ),
    evaluateSpectralHiggsMassScenario(
      'M_96 + sigma portal (rho = 1.0, m_s = 1e13, 0 params)',
      mGutGeV,
      gGut,
      0.25,
      true,
      1.0,
      1e13,
      smUnifiedAtMgut,
    ),
    evaluateSpectralHiggsMassScenario(
      `M_96 + sigma (rho_*=${matchedRho.toFixed(4)}, m_s=1e13, 1 param)`,
      mGutGeV,
      gGut,
      (3 + matchedRho ** 4) / (3 + matchedRho * matchedRho) ** 2,
      true,
      matchedRho,
      1e13,
      smUnifiedAtMgut,
    ),
    evaluateSpectralHiggsMassScenario(
      `M_96 + sigma (rho_*=${matchedRhoAtMps.toFixed(4)}, m_s=M_PS=1.45e11)`,
      mGutGeV,
      gGut,
      (3 + matchedRhoAtMps ** 4) / (3 + matchedRhoAtMps * matchedRhoAtMps) ** 2,
      true,
      matchedRhoAtMps,
      mPatiSalamGeV,
      smUnifiedAtMgut,
    ),
  ]

  // Exact simultaneous Gravity + Yang-Mills + Cosmological Constant lock in Tr f(D^2 / Lambda^2):
  //   Gauge (full Tr on S x H_F):     1 / (4 g_GUT^2) = f_0 / (2 pi^2) => f_0 = (pi / 8) * alpha_GUT^-1
  //   Gravity (full Tr on S x H_F):   1 / (16 pi G_N) = 2 f_2 Lambda^2 / pi^2 => M_Pl^2 = (32 / pi) f_2 Lambda^2
  //   Gauge (chiral Tr_{P_+}):        f_0 = (pi / 4) * alpha_GUT^-1
  //   Gravity (chiral Tr_{P_+}):      M_Pl^2 = (16 / pi) f_2 Lambda^2
  //   Convention-invariant ratio:     f_2 / f_0 = (1 / (4 * alpha_GUT^-1)) * (M_Pl / Lambda)^2
  const requiredF0FullTrace = (Math.PI / 8) * alphaGutInv
  const requiredF0ChiralTrace = (Math.PI / 4) * alphaGutInv
  const requiredF2OverF0AtMgut =
    (EMPIRICAL_ANCHORS.planckMassGeV / mGutGeV) ** 2 / (4 * alphaGutInv)

  const cutoffSpecs: readonly {
    readonly cutoffName: string
    readonly momentF0: number
    readonly momentF2: number
    readonly momentF4: number
  }[] = [
    { cutoffName: 'Heat kernel f(x) = exp(-x)', momentF0: 1.0, momentF2: 1.0, momentF4: 1.0 },
    { cutoffName: 'Sharp step f(x) = 1_{[0,1]}(x)', momentF0: 1.0, momentF2: 1.0, momentF4: 0.5 },
    { cutoffName: 'Gaussian f(x) = exp(-x^2)', momentF0: 1.0, momentF2: 0.5 * Math.sqrt(Math.PI), momentF4: 0.5 },
  ]

  const cutoffLockRows: SpectralCutoffLockRow[] = cutoffSpecs.map((spec) => {
    const ratio = spec.momentF2 / spec.momentF0
    const predictedMPlAtMgut = mGutGeV * Math.sqrt(4 * alphaGutInv * ratio)
    const predictedLambdaForObsMPl =
      EMPIRICAL_ANCHORS.planckMassGeV / Math.sqrt(4 * alphaGutInv * ratio)
    // Exact convention-invariant bare vacuum energy density from a_0:
    //   Full trace:   (24 / pi^2) * f_4 * Lambda^4 with f_0 = (pi / 8) * alpha_GUT^-1
    //   Chiral trace: (12 / pi^2) * f_4 * Lambda^4 with f_0 = (pi / 4) * alpha_GUT^-1
    //   Identically:  rho_vac = (3 / pi) * alpha_GUT^-1 * (f_4 / f_0) * Lambda^4
    const rhoBare =
      (24 / (Math.PI * Math.PI)) *
      (spec.momentF4 / spec.momentF0) *
      requiredF0FullTrace *
      mGutGeV ** 4
    return {
      cutoffName: spec.cutoffName,
      momentF0: spec.momentF0,
      momentF2: spec.momentF2,
      momentF4: spec.momentF4,
      ratioF2OverF0: ratio,
      requiredF2OverF0AtMgut,
      f2OverF0MismatchFactor: requiredF2OverF0AtMgut / ratio,
      predictedPlanckMassAtMgutGeV: predictedMPlAtMgut,
      predictedCutoffForObservedPlanckGeV: predictedLambdaForObsMPl,
      cutoffOverMgutRatio: predictedLambdaForObsMPl / mGutGeV,
      bareCosmologicalConstantOvershootLog10: Math.log10(
        rhoBare / EMPIRICAL_ANCHORS.observedDarkEnergyDensityGeV4,
      ),
    }
  })

  return {
    m96TrT3LSquared: trT3LSq,
    m96TrQSquared: trQSq,
    m96SinSquaredThetaW: sinSqThetaW,
    anisotropyAudit,
    heatKernelRows,
    maxQuadratureDiffAcrossT: maxQuadDiff,
    higgsScenarios,
    matchedRhoFor125Point2GeVAtMgut: matchedRho,
    requiredF0FullTrace,
    requiredF0ChiralTrace,
    cutoffLockRows,
  }
}

// =================================================================================================
// 4. HYPOTHESIS 4: NATIVE Z[zeta_72] DUAL-FIXED-POINT MODULAR FLAVOR (tau_l ~ omega, tau_nu ~ i)
// =================================================================================================

interface ComplexValue {
  readonly real: number
  readonly imaginary: number
}

const C_ZERO: ComplexValue = { real: 0, imaginary: 0 }
const C_ONE: ComplexValue = { real: 1, imaginary: 0 }

function makeComplex(real: number, imaginary = 0): ComplexValue {
  return { real, imaginary }
}

function addComplex(left: ComplexValue, right: ComplexValue): ComplexValue {
  return { real: left.real + right.real, imaginary: left.imaginary + right.imaginary }
}

function subtractComplex(left: ComplexValue, right: ComplexValue): ComplexValue {
  return { real: left.real - right.real, imaginary: left.imaginary - right.imaginary }
}

function negateComplex(value: ComplexValue): ComplexValue {
  return { real: -value.real, imaginary: -value.imaginary }
}

function scaleComplex(value: ComplexValue, factor: number): ComplexValue {
  return { real: value.real * factor, imaginary: value.imaginary * factor }
}

function conjugateComplex(value: ComplexValue): ComplexValue {
  return { real: value.real, imaginary: -value.imaginary }
}

function multiplyComplex(left: ComplexValue, right: ComplexValue): ComplexValue {
  return {
    real: left.real * right.real - left.imaginary * right.imaginary,
    imaginary: left.real * right.imaginary + left.imaginary * right.real,
  }
}

function divideComplex(left: ComplexValue, right: ComplexValue): ComplexValue {
  const denom = right.real * right.real + right.imaginary * right.imaginary
  return {
    real: (left.real * right.real + left.imaginary * right.imaginary) / denom,
    imaginary: (left.imaginary * right.real - left.real * right.imaginary) / denom,
  }
}

function absComplex(value: ComplexValue): number {
  return Math.hypot(value.real, value.imaginary)
}

function expComplex(value: ComplexValue): ComplexValue {
  const radius = Math.exp(value.real)
  return { real: radius * Math.cos(value.imaginary), imaginary: radius * Math.sin(value.imaginary) }
}

function cubeComplex(value: ComplexValue): ComplexValue {
  return multiplyComplex(multiplyComplex(value, value), value)
}

function dedekindEta(tau: ComplexValue): ComplexValue {
  const q = expComplex(multiplyComplex(makeComplex(0, 2 * Math.PI), tau))
  const q1Over24 = expComplex(multiplyComplex(makeComplex(0, Math.PI / 12), tau))
  let product = C_ONE
  let qPower = q
  for (let term = 1; term <= 60; term += 1) {
    product = multiplyComplex(product, subtractComplex(C_ONE, qPower))
    qPower = multiplyComplex(qPower, q)
    if (absComplex(qPower) < 1e-17) break
  }
  return multiplyComplex(q1Over24, product)
}

interface A4ModularForms {
  readonly y2Triplet: readonly [ComplexValue, ComplexValue, ComplexValue]
  readonly y4Singlet1: ComplexValue
  readonly y4Singlet1Prime: ComplexValue
  readonly y4Triplet: readonly [ComplexValue, ComplexValue, ComplexValue]
  readonly y6Singlet1: ComplexValue
  readonly y6Triplet1: readonly [ComplexValue, ComplexValue, ComplexValue]
  readonly y6Triplet2: readonly [ComplexValue, ComplexValue, ComplexValue]
}

function evaluateA4ModularForms(tau: ComplexValue): A4ModularForms {
  const etaTau = dedekindEta(tau)
  const etaThreeTau = dedekindEta(scaleComplex(tau, 3))
  const etaTauOverThree = dedekindEta(scaleComplex(tau, 1 / 3))

  const factor1 = divideComplex(cubeComplex(etaThreeTau), etaTau)
  const factor2 = divideComplex(cubeComplex(etaTauOverThree), etaTau)
  const y1Doublet = scaleComplex(factor1, -3 * Math.SQRT2)
  const y2Doublet = addComplex(factor2, scaleComplex(factor1, 3))

  const y1 = multiplyComplex(y2Doublet, y2Doublet)
  const y2 = scaleComplex(multiplyComplex(y1Doublet, y2Doublet), Math.SQRT2)
  const y3 = negateComplex(multiplyComplex(y1Doublet, y1Doublet))

  // Weight-4 A_4 modular forms (exact Clebsch-Gordan products of Y^(2)_3)
  const y1Sq = multiplyComplex(y1, y1)
  const y2Sq = multiplyComplex(y2, y2)
  const y3Sq = multiplyComplex(y3, y3)
  const y1y2 = multiplyComplex(y1, y2)
  const y2y3 = multiplyComplex(y2, y3)
  const y1y3 = multiplyComplex(y1, y3)

  const y4Singlet1 = addComplex(y1Sq, scaleComplex(y2y3, 2))
  const y4Singlet1Prime = addComplex(y3Sq, scaleComplex(y1y2, 2))
  const y4Triplet: readonly [ComplexValue, ComplexValue, ComplexValue] = [
    subtractComplex(y1Sq, y2y3),
    subtractComplex(y3Sq, y1y2),
    subtractComplex(y2Sq, y1y3),
  ]

  // Weight-6 A_4 modular forms:
  //   Y^(6)_1   = Y_1^3 + Y_2^3 + Y_3^3 - 3 Y_1 Y_2 Y_3
  //   Y^(6)_3,1 = Y^(4)_1 * (Y_1, Y_2, Y_3)                 (vanishes as O(|u|) at tau = omega!)
  //   Y^(6)_3,2 = Y^(4)_1' * (Y_3, Y_1, Y_2)                (1' x 3 shift, O(1) at tau = omega!)
  const y6Singlet1 = subtractComplex(
    addComplex(addComplex(cubeComplex(y1), cubeComplex(y2)), cubeComplex(y3)),
    scaleComplex(multiplyComplex(y1y2, y3), 3),
  )
  const y6Triplet1: readonly [ComplexValue, ComplexValue, ComplexValue] = [
    multiplyComplex(y4Singlet1, y1),
    multiplyComplex(y4Singlet1, y2),
    multiplyComplex(y4Singlet1, y3),
  ]
  const y6Triplet2: readonly [ComplexValue, ComplexValue, ComplexValue] = [
    multiplyComplex(y4Singlet1Prime, y3),
    multiplyComplex(y4Singlet1Prime, y1),
    multiplyComplex(y4Singlet1Prime, y2),
  ]

  return {
    y2Triplet: [y1, y2, y3],
    y4Singlet1,
    y4Singlet1Prime,
    y4Triplet,
    y6Singlet1,
    y6Triplet1,
    y6Triplet2,
  }
}

type Matrix3C = [
  [ComplexValue, ComplexValue, ComplexValue],
  [ComplexValue, ComplexValue, ComplexValue],
  [ComplexValue, ComplexValue, ComplexValue],
]

function multiplyMatrix3C(left: Matrix3C, right: Matrix3C): Matrix3C {
  const out: Matrix3C = [
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
  ]
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      let sum = C_ZERO
      for (let index = 0; index < 3; index += 1) {
        sum = addComplex(sum, multiplyComplex(left[row]![index]!, right[index]![column]!))
      }
      out[row]![column] = sum
    }
  }
  return out
}

function daggerMatrix3C(matrix: Matrix3C): Matrix3C {
  return [
    [conjugateComplex(matrix[0][0]), conjugateComplex(matrix[1][0]), conjugateComplex(matrix[2][0])],
    [conjugateComplex(matrix[0][1]), conjugateComplex(matrix[1][1]), conjugateComplex(matrix[2][1])],
    [conjugateComplex(matrix[0][2]), conjugateComplex(matrix[1][2]), conjugateComplex(matrix[2][2])],
  ]
}

function diagonalizeHermitian3C(input: Matrix3C): {
  readonly eigenvalues: readonly [number, number, number]
  readonly unitary: Matrix3C
} {
  let matrix: Matrix3C = [
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
  ]
  let maxDiag = 0
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      matrix[row]![column] = scaleComplex(
        addComplex(input[row]![column]!, conjugateComplex(input[column]![row]!)),
        0.5,
      )
    }
    maxDiag = Math.max(maxDiag, Math.abs(matrix[row]![row]!.real))
  }
  const scale = maxDiag > 1e-300 ? maxDiag : 1
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      matrix[row]![column] = scaleComplex(matrix[row]![column]!, 1 / scale)
    }
  }

  let unitary: Matrix3C = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  for (let iteration = 0; iteration < 140; iteration += 1) {
    let pivotRow = 0
    let pivotColumn = 1
    let maximumOff = 0
    for (let row = 0; row < 3; row += 1) {
      for (let column = row + 1; column < 3; column += 1) {
        const mag = absComplex(matrix[row]![column]!)
        if (mag > maximumOff) {
          maximumOff = mag
          pivotRow = row
          pivotColumn = column
        }
      }
    }
    if (maximumOff < 1e-15) break
    const phase = scaleComplex(matrix[pivotRow]![pivotColumn]!, 1 / maximumOff)
    const tauAngle =
      (matrix[pivotColumn]![pivotColumn]!.real - matrix[pivotRow]![pivotRow]!.real) /
      (2 * maximumOff)
    const tangent =
      tauAngle >= 0
        ? 1 / (tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
        : -1 / (-tauAngle + Math.sqrt(1 + tauAngle * tauAngle))
    const cosine = 1 / Math.sqrt(1 + tangent * tangent)
    const sine = tangent * cosine

    const rotation: Matrix3C = [
      [C_ONE, C_ZERO, C_ZERO],
      [C_ZERO, C_ONE, C_ZERO],
      [C_ZERO, C_ZERO, C_ONE],
    ]
    rotation[pivotRow]![pivotRow] = makeComplex(cosine, 0)
    rotation[pivotColumn]![pivotColumn] = makeComplex(cosine, 0)
    rotation[pivotRow]![pivotColumn] = scaleComplex(phase, sine)
    rotation[pivotColumn]![pivotRow] = scaleComplex(conjugateComplex(phase), -sine)
    matrix = multiplyMatrix3C(multiplyMatrix3C(daggerMatrix3C(rotation), matrix), rotation)
    unitary = multiplyMatrix3C(unitary, rotation)
  }

  const rawValues: [number, number, number] = [
    matrix[0][0].real * scale,
    matrix[1][1].real * scale,
    matrix[2][2].real * scale,
  ]
  const order = [0, 1, 2].sort((left, right) => rawValues[left]! - rawValues[right]!)
  const sortedUnitary: Matrix3C = [
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
    [C_ZERO, C_ZERO, C_ZERO],
  ]
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      sortedUnitary[row]![column] = unitary[row]![order[column]!]!
    }
  }
  return {
    eigenvalues: [rawValues[order[0]!]!, rawValues[order[1]!]!, rawValues[order[2]!]!],
    unitary: sortedUnitary,
  }
}

function buildSymmetricWeinbergMatrix(
  triplet: readonly [ComplexValue, ComplexValue, ComplexValue],
): Matrix3C {
  const [y1, y2, y3] = triplet
  return [
    [scaleComplex(y1, 2), negateComplex(y3), negateComplex(y2)],
    [negateComplex(y3), scaleComplex(y2, 2), negateComplex(y1)],
    [negateComplex(y2), negateComplex(y1), scaleComplex(y3, 2)],
  ]
}

function buildNptAlignedChargedLeptonMatrix(
  forms: A4ModularForms,
  g1: number,
  g2: number,
  g3: number,
  electronPower: 2 | 3 = 3,
): Matrix3C {
  // Exact A_4 Z_3^{ST}-hierarchical modular-weight charged-lepton mass matrix near tau_l = omega:
  //   E_3^c ~ 1   (weight 2):                1            * (L Y^(2)_3)_1     -> O(1)
  //   E_2^c ~ 1'' (weight 6):                Y^(4)_1      * (L Y^(2)_3)_{1'}  -> O(|u|)
  //   E_1^c ~ 1'  (weight 10 or 14):         (Y^(4)_1)^p  * (L Y^(2)_3)_{1''} -> O(|u|^p)
  // At exact tau_l = omega, Y^(4)_1(omega) = 0 identically AND C(Y^(2)_3(omega)) is an exact scaled
  // unitary matrix, so singular values scale as (g1*|Y^(4)_1|^p : g2*|Y^(4)_1| : g3).
  //   - p = 2 (weights 2,6,10) gives 1 : eps : eps^2 => m_e/m_mu = m_mu/m_tau (misses PDG by 12.3x!)
  //   - p = 3 (weights 2,6,14) gives 1 : eps : eps^3 => m_mu/m_tau ~ eps AND m_e/m_mu ~ eps^2!
  const [y1, y2, y3] = forms.y2Triplet
  const s1 = forms.y4Singlet1
  const s1Pow =
    electronPower === 2 ? multiplyComplex(s1, s1) : multiplyComplex(multiplyComplex(s1, s1), s1)
  const scaleRow1 = scaleComplex(s1Pow, g1)
  const scaleRow2 = scaleComplex(s1, g2)
  return [
    [multiplyComplex(scaleRow1, y3), multiplyComplex(scaleRow1, y2), multiplyComplex(scaleRow1, y1)],
    [multiplyComplex(scaleRow2, y2), multiplyComplex(scaleRow2, y1), multiplyComplex(scaleRow2, y3)],
    [scaleComplex(y1, g3), scaleComplex(y3, g3), scaleComplex(y2, g3)],
  ]
}

function extractLeptonObservables(
  massLepton: Matrix3C,
  massNeutrino: Matrix3C,
  invertedOrdering = false,
): {
  readonly electronOverMuon: number
  readonly muonOverTau: number
  readonly sinSquaredTheta12: number
  readonly sinSquaredTheta13: number
  readonly sinSquaredTheta23: number
  readonly neutrinoMassSqRatio: number
  readonly jarlskogInvariant: number
} {
  // Diagonalize M_l^dag M_l (ascending: m_e^2 <= m_mu^2 <= m_tau^2) and M_nu^dag M_nu
  const hl = multiplyMatrix3C(daggerMatrix3C(massLepton), massLepton)
  const hnu = multiplyMatrix3C(daggerMatrix3C(massNeutrino), massNeutrino)
  const diagL = diagonalizeHermitian3C(hl)
  const diagNu = diagonalizeHermitian3C(hnu)

  const mE = Math.sqrt(Math.max(0, diagL.eigenvalues[0]))
  const mMu = Math.sqrt(Math.max(0, diagL.eigenvalues[1]))
  const mTau = Math.sqrt(Math.max(0, diagL.eigenvalues[2]))
  const electronOverMuon = mMu > 1e-30 ? mE / mMu : 0
  const muonOverTau = mTau > 1e-30 ? mMu / mTau : 0

  // PMNS matrix U = U_l^dag U_nu
  const rawPmns = multiplyMatrix3C(daggerMatrix3C(diagL.unitary), diagNu.unitary)
  // For normal ordering: columns are (0, 1, 2) = (m1, m2, m3).
  // For inverted ordering: m3 is the lightest (index 0), so columns map (1, 2, 0) -> (m1, m2, m3).
  const columnMap = invertedOrdering ? [1, 2, 0] : [0, 1, 2]
  const u = (row: number, col: number): ComplexValue => rawPmns[row]![columnMap[col]!]!

  const uE3Sq = absComplex(u(0, 2)) ** 2
  const uE2Sq = absComplex(u(0, 1)) ** 2
  const uMu3Sq = absComplex(u(1, 2)) ** 2
  const cos13Sq = Math.max(1e-15, 1 - uE3Sq)
  const sinSquaredTheta13 = uE3Sq
  const sinSquaredTheta12 = uE2Sq / cos13Sq
  const sinSquaredTheta23 = uMu3Sq / cos13Sq

  const m1Sq = diagNu.eigenvalues[columnMap[0]!]!
  const m2Sq = diagNu.eigenvalues[columnMap[1]!]!
  const m3Sq = diagNu.eigenvalues[columnMap[2]!]!
  const delta21 = Math.abs(m2Sq - m1Sq)
  const delta31 = Math.abs(m3Sq - m1Sq)
  const neutrinoMassSqRatio = delta31 > 1e-30 ? delta21 / delta31 : 0

  // Jarlskog invariant J_CP = Im(U_e1 U_mu2 U_e2* U_mu1*)
  const jProd = multiplyComplex(
    multiplyComplex(u(0, 0), u(1, 1)),
    multiplyComplex(conjugateComplex(u(0, 1)), conjugateComplex(u(1, 0))),
  )

  return {
    electronOverMuon,
    muonOverTau,
    sinSquaredTheta12,
    sinSquaredTheta13,
    sinSquaredTheta23,
    neutrinoMassSqRatio,
    jarlskogInvariant: jProd.imaginary,
  }
}

export interface DualFixedPointFitRow {
  readonly tierLabel: string
  readonly continuousParametersCount: number
  readonly tauLeptonLabel: string
  readonly tauNeutrinoLabel: string
  readonly parameterSummary: string
  readonly ordering: 'NO' | 'IO'
  readonly electronOverMuon: number
  readonly muonOverTau: number
  readonly sinSquaredTheta12: number
  readonly sinSquaredTheta13: number
  readonly sinSquaredTheta23: number
  readonly neutrinoMassSqRatio: number
  readonly maxRelativeErrorFiveObsPct: number
  readonly rmsRelativeErrorFiveObsPct: number
  readonly allFiveWithinTwentyPercent: boolean
}

export interface HypothesisFourResult {
  readonly feruglioIdentityResidual: number
  readonly modularSCovarianceResidual: number
  readonly modularTCovarianceResidual: number
  readonly y4Singlet1AtExactOmegaNorm: number
  readonly y6Singlet1AtExactINorm: number
  readonly nptMatrixSingularValuesAtExactOmega: readonly [number, number, number]
  readonly exactSymmetryLimitTrimaximalColumnSq: readonly [number, number, number]
  readonly exactSymmetryLimitSinSq13: number
  readonly exactSymmetryLimitSinSq12: number
  readonly exactSymmetryLimitSinSq23: number
  readonly hierarchyScalingCheckAtEps1Over24: {
    readonly cayleySpurionU: number
    readonly muonOverTau: number
    readonly electronOverMuon: number
    readonly ratioMuOverTauToU: number
    readonly ratioEOverMuToU: number
  }
  readonly tierBestRows: readonly DualFixedPointFitRow[]
  readonly pdgTargets: {
    readonly electronOverMuon: number
    readonly muonOverTau: number
    readonly sinSquaredTheta12: number
    readonly sinSquaredTheta13: number
    readonly sinSquaredTheta23: number
    readonly neutrinoMassSqRatio: number
  }
}

export function runHypothesisFourDualFixedPointFlavor(): HypothesisFourResult {
  const omega = makeComplex(-0.5, 0.5 * Math.sqrt(3))
  const omegaConj = conjugateComplex(omega)
  const tauI = makeComplex(0, 1)

  // Verify exact modular identities at generic tau
  const testTau = makeComplex(0.23, 1.17)
  const formsTest = evaluateA4ModularForms(testTau)
  const [ty1, ty2, ty3] = formsTest.y2Triplet
  const feruglioIdentityResidual = absComplex(
    addComplex(multiplyComplex(ty2, ty2), scaleComplex(multiplyComplex(ty1, ty3), 2)),
  )

  const formsT = evaluateA4ModularForms(addComplex(testTau, C_ONE))
  const modularTCovarianceResidual = Math.max(
    absComplex(subtractComplex(formsT.y2Triplet[0], ty1)),
    absComplex(subtractComplex(formsT.y2Triplet[1], multiplyComplex(omega, ty2))),
    absComplex(subtractComplex(formsT.y2Triplet[2], multiplyComplex(omegaConj, ty3))),
  )

  const minusInvTau = divideComplex(makeComplex(-1, 0), testTau)
  const formsS = evaluateA4ModularForms(minusInvTau)
  const tauSq = multiplyComplex(testTau, testTau)
  const rhoS = (
    triplet: readonly [ComplexValue, ComplexValue, ComplexValue],
  ): readonly [ComplexValue, ComplexValue, ComplexValue] => [
    addComplex(
      addComplex(scaleComplex(triplet[0], -1 / 3), scaleComplex(triplet[1], 2 / 3)),
      scaleComplex(triplet[2], 2 / 3),
    ),
    addComplex(
      addComplex(scaleComplex(triplet[0], 2 / 3), scaleComplex(triplet[1], -1 / 3)),
      scaleComplex(triplet[2], 2 / 3),
    ),
    addComplex(
      addComplex(scaleComplex(triplet[0], 2 / 3), scaleComplex(triplet[1], 2 / 3)),
      scaleComplex(triplet[2], -1 / 3),
    ),
  ]
  const rotatedS = rhoS(formsTest.y2Triplet)
  const modularSCovarianceResidual = Math.max(
    absComplex(subtractComplex(formsS.y2Triplet[0], multiplyComplex(tauSq, rotatedS[0]))),
    absComplex(subtractComplex(formsS.y2Triplet[1], multiplyComplex(tauSq, rotatedS[1]))),
    absComplex(subtractComplex(formsS.y2Triplet[2], multiplyComplex(tauSq, rotatedS[2]))),
  )

  // Verify exact residual-symmetry vanishings and rank-1 alignment at tau = omega and tau = i
  const formsOmega = evaluateA4ModularForms(omega)
  const formsI = evaluateA4ModularForms(tauI)
  const nptExactOmega = buildNptAlignedChargedLeptonMatrix(formsOmega, 1, 1, 1)
  const diagExactOmega = diagonalizeHermitian3C(
    multiplyMatrix3C(daggerMatrix3C(nptExactOmega), nptExactOmega),
  )
  const svExactOmega: readonly [number, number, number] = [
    Math.sqrt(Math.max(0, diagExactOmega.eigenvalues[0])),
    Math.sqrt(Math.max(0, diagExactOmega.eigenvalues[1])),
    Math.sqrt(Math.max(0, diagExactOmega.eigenvalues[2])),
  ]

  // Check exact symmetry-limit PMNS mixing at tau_l = omega + 1e-6 i (lifting 0-mode degeneracy into
  // the exact ST eigenbasis!) paired with exact tau_nu = i
  const formsOmegaTiny = evaluateA4ModularForms(addComplex(omega, makeComplex(0, 1e-5)))
  const mlTiny = buildNptAlignedChargedLeptonMatrix(formsOmegaTiny, 1, 1, 1)
  const mnuExactI = buildSymmetricWeinbergMatrix(formsI.y2Triplet)
  const diagLTiny = diagonalizeHermitian3C(multiplyMatrix3C(daggerMatrix3C(mlTiny), mlTiny))
  const diagNuI = diagonalizeHermitian3C(multiplyMatrix3C(daggerMatrix3C(mnuExactI), mnuExactI))
  const pmnsSymLimit = multiplyMatrix3C(daggerMatrix3C(diagLTiny.unitary), diagNuI.unitary)
  // Find which column is the trimaximal (1/3, 1/3, 1/3) column
  let trimaximalCol = 0
  let bestTrimaxErr = Number.POSITIVE_INFINITY
  for (let col = 0; col < 3; col += 1) {
    const err =
      Math.abs(absComplex(pmnsSymLimit[0]![col]!) ** 2 - 1 / 3) +
      Math.abs(absComplex(pmnsSymLimit[1]![col]!) ** 2 - 1 / 3) +
      Math.abs(absComplex(pmnsSymLimit[2]![col]!) ** 2 - 1 / 3)
    if (err < bestTrimaxErr) {
      bestTrimaxErr = err
      trimaximalCol = col
    }
  }
  const trimaximalColumnSq: readonly [number, number, number] = [
    absComplex(pmnsSymLimit[0]![trimaximalCol]!) ** 2,
    absComplex(pmnsSymLimit[1]![trimaximalCol]!) ** 2,
    absComplex(pmnsSymLimit[2]![trimaximalCol]!) ** 2,
  ]
  const symObs = extractLeptonObservables(mlTiny, mnuExactI, false)

  // Verify the 1 : |u| : |u|^2 hierarchy scaling explicitly at tau_l = omega + i/24
  const tauLCheck = addComplex(omega, makeComplex(0, 1 / 24))
  const uCheck = absComplex(
    divideComplex(subtractComplex(tauLCheck, omega), subtractComplex(tauLCheck, omegaConj)),
  )
  const formsLCheck = evaluateA4ModularForms(tauLCheck)
  const obsCheck = extractLeptonObservables(
    buildNptAlignedChargedLeptonMatrix(formsLCheck, 1, 1, 1),
    mnuExactI,
    false,
  )

  const pdgTargets = {
    electronOverMuon: EMPIRICAL_ANCHORS.electronMassGeV / EMPIRICAL_ANCHORS.muonMassGeV,
    muonOverTau: EMPIRICAL_ANCHORS.muonMassGeV / EMPIRICAL_ANCHORS.tauMassGeV,
    sinSquaredTheta12: EMPIRICAL_ANCHORS.pmnsSinSquaredTheta12,
    sinSquaredTheta13: EMPIRICAL_ANCHORS.pmnsSinSquaredTheta13,
    sinSquaredTheta23: EMPIRICAL_ANCHORS.pmnsSinSquaredTheta23,
    neutrinoMassSqRatio: EMPIRICAL_ANCHORS.neutrinoMassSquaredRatioSolarOverAtm,
  }

  const scoreFiveObservables = (obs: ReturnType<typeof extractLeptonObservables>) => {
    const errors = [
      Math.abs(obs.electronOverMuon - pdgTargets.electronOverMuon) / pdgTargets.electronOverMuon,
      Math.abs(obs.muonOverTau - pdgTargets.muonOverTau) / pdgTargets.muonOverTau,
      Math.abs(obs.sinSquaredTheta12 - pdgTargets.sinSquaredTheta12) / pdgTargets.sinSquaredTheta12,
      Math.abs(obs.sinSquaredTheta13 - pdgTargets.sinSquaredTheta13) / pdgTargets.sinSquaredTheta13,
      Math.abs(obs.sinSquaredTheta23 - pdgTargets.sinSquaredTheta23) / pdgTargets.sinSquaredTheta23,
    ]
    const maxPct = Math.max(...errors) * 100
    const rmsPct = Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / errors.length) * 100
    return { maxPct, rmsPct, allWithin20: maxPct <= 20 }
  }

  // Build discrete native Z[zeta_72][1/6] departure points around tau_l = omega and tau_nu = i
  // Note: 12, 18, 24, 36, 72, 108 all have only prime factors 2 and 3, so 1/n lies EXACTLY in Z[1/6]!
  const epsList: readonly { readonly label: string; readonly value: number }[] = [
    { label: '1/18', value: 1 / 18 },
    { label: '1/24', value: 1 / 24 },
    { label: '1/36', value: 1 / 36 },
    { label: '1/72', value: 1 / 72 },
    { label: '1/108', value: 1 / 108 },
    { label: '1/12', value: 1 / 12 },
  ]
  const tauLCandidates: { readonly label: string; readonly tau: ComplexValue; readonly forms: A4ModularForms }[] = []
  for (const eps of epsList) {
    const candidates: readonly { readonly suffix: string; readonly delta: ComplexValue }[] = [
      { suffix: `+ i*${eps.label}`, delta: makeComplex(0, eps.value) },
      { suffix: `+ ${eps.label}*(1+i)/sqrt2`, delta: makeComplex(eps.value * Math.SQRT1_2, eps.value * Math.SQRT1_2) },
      { suffix: `+ ${eps.label}*(-1+i)/sqrt2`, delta: makeComplex(-eps.value * Math.SQRT1_2, eps.value * Math.SQRT1_2) },
    ]
    for (const candidate of candidates) {
      const tau = addComplex(omega, candidate.delta)
      tauLCandidates.push({
        label: `omega ${candidate.suffix}`,
        tau,
        forms: evaluateA4ModularForms(tau),
      })
    }
  }

  const tauNuCandidates: { readonly label: string; readonly tau: ComplexValue; readonly forms: A4ModularForms }[] = [
    { label: 'i (exact)', tau: tauI, forms: formsI },
  ]
  for (const eps of epsList) {
    const candidates: readonly { readonly suffix: string; readonly delta: ComplexValue }[] = [
      { suffix: `+ i*${eps.label}`, delta: makeComplex(0, eps.value) },
      { suffix: `+ ${eps.label}`, delta: makeComplex(eps.value, 0) },
      { suffix: `- ${eps.label}`, delta: makeComplex(-eps.value, 0) },
      { suffix: `+ ${eps.label}*(1+i)/sqrt2`, delta: makeComplex(eps.value * Math.SQRT1_2, eps.value * Math.SQRT1_2) },
    ]
    for (const candidate of candidates) {
      const tau = addComplex(tauI, candidate.delta)
      tauNuCandidates.push({
        label: `i ${candidate.suffix}`,
        tau,
        forms: evaluateA4ModularForms(tau),
      })
    }
  }

  // Tier 0A: 1 : eps : eps^2 (weights 2, 6, 10), ZERO continuous Yukawa parameters
  let bestTier0A: DualFixedPointFitRow | null = null
  for (const lCand of tauLCandidates) {
    const mL = buildNptAlignedChargedLeptonMatrix(lCand.forms, 1, 1, 1, 2)
    for (const nuCand of tauNuCandidates) {
      const mNu = buildSymmetricWeinbergMatrix(nuCand.forms.y2Triplet)
      for (const inverted of [false, true]) {
        const obs = extractLeptonObservables(mL, mNu, inverted)
        const score = scoreFiveObservables(obs)
        if (!bestTier0A || score.rmsPct < bestTier0A.rmsRelativeErrorFiveObsPct) {
          bestTier0A = {
            tierLabel: 'Tier 0A: Dual (omega, i), weights (2,6,10) 1:e:e^2, 0 Yukawa params',
            continuousParametersCount: 0,
            tauLeptonLabel: lCand.label,
            tauNeutrinoLabel: nuCand.label,
            parameterSummary: 'g1=g2=g3=1, g_nu=0',
            ordering: inverted ? 'IO' : 'NO',
            electronOverMuon: obs.electronOverMuon,
            muonOverTau: obs.muonOverTau,
            sinSquaredTheta12: obs.sinSquaredTheta12,
            sinSquaredTheta13: obs.sinSquaredTheta13,
            sinSquaredTheta23: obs.sinSquaredTheta23,
            neutrinoMassSqRatio: obs.neutrinoMassSqRatio,
            maxRelativeErrorFiveObsPct: score.maxPct,
            rmsRelativeErrorFiveObsPct: score.rmsPct,
            allFiveWithinTwentyPercent: score.allWithin20,
          }
        }
      }
    }
  }

  // Tier 0B: 1 : eps : eps^3 (weights 2, 6, 14), ZERO continuous Yukawa parameters
  let bestTier0B: DualFixedPointFitRow | null = null
  for (const lCand of tauLCandidates) {
    const mL = buildNptAlignedChargedLeptonMatrix(lCand.forms, 1, 1, 1, 3)
    for (const nuCand of tauNuCandidates) {
      const mNu = buildSymmetricWeinbergMatrix(nuCand.forms.y2Triplet)
      for (const inverted of [false, true]) {
        const obs = extractLeptonObservables(mL, mNu, inverted)
        const score = scoreFiveObservables(obs)
        if (!bestTier0B || score.rmsPct < bestTier0B.rmsRelativeErrorFiveObsPct) {
          bestTier0B = {
            tierLabel: 'Tier 0B: Dual (omega, i), weights (2,6,14) 1:e:e^3, 0 Yukawa params',
            continuousParametersCount: 0,
            tauLeptonLabel: lCand.label,
            tauNeutrinoLabel: nuCand.label,
            parameterSummary: 'g1=g2=g3=1, g_nu=0',
            ordering: inverted ? 'IO' : 'NO',
            electronOverMuon: obs.electronOverMuon,
            muonOverTau: obs.muonOverTau,
            sinSquaredTheta12: obs.sinSquaredTheta12,
            sinSquaredTheta13: obs.sinSquaredTheta13,
            sinSquaredTheta23: obs.sinSquaredTheta23,
            neutrinoMassSqRatio: obs.neutrinoMassSqRatio,
            maxRelativeErrorFiveObsPct: score.maxPct,
            rmsRelativeErrorFiveObsPct: score.rmsPct,
            allFiveWithinTwentyPercent: score.allWithin20,
          }
        }
      }
    }
  }

  // Tier 1: ONE continuous O(1) complex parameter g_nu = r * exp(i*phi) in weight-4 Weinberg operator
  //   M_nu(tau_nu) = M_S(Y^(4)_3(tau_nu)) + g_nu * Y^(4)_1(tau_nu) * I_3
  //   (still 0 continuous parameters in M_l: g1=g2=g3=1, weights 2,6,14!)
  const addScaledIdentity = (base: Matrix3C, scalar: ComplexValue): Matrix3C => [
    [addComplex(base[0][0], scalar), base[0][1], base[0][2]],
    [base[1][0], addComplex(base[1][1], scalar), base[1][2]],
    [base[2][0], base[2][1], addComplex(base[2][2], scalar)],
  ]

  let bestTier1: DualFixedPointFitRow | null = null
  const gNuRealGrid = [-2.5, -2.0, -1.5, -1.0, -0.7, -0.5, -0.3, 0.3, 0.5, 0.7, 1.0, 1.5, 2.0, 2.5]
  for (const lCand of tauLCandidates) {
    const mL = buildNptAlignedChargedLeptonMatrix(lCand.forms, 1, 1, 1, 3)
    for (const nuCand of tauNuCandidates) {
      const mNuBase = buildSymmetricWeinbergMatrix(nuCand.forms.y4Triplet)
      for (const gNu of gNuRealGrid) {
        const mNu = addScaledIdentity(mNuBase, scaleComplex(nuCand.forms.y4Singlet1, gNu))
        for (const inverted of [false, true]) {
          const obs = extractLeptonObservables(mL, mNu, inverted)
          const score = scoreFiveObservables(obs)
          if (!bestTier1 || score.rmsPct < bestTier1.rmsRelativeErrorFiveObsPct) {
            bestTier1 = {
              tierLabel: 'Tier 1: Dual (omega, i), weights (2,6,14), 1 real O(1) param (g_nu)',
              continuousParametersCount: 1,
              tauLeptonLabel: lCand.label,
              tauNeutrinoLabel: nuCand.label,
              parameterSummary: `g1=g2=g3=1, g_nu=${gNu.toFixed(2)}`,
              ordering: inverted ? 'IO' : 'NO',
              electronOverMuon: obs.electronOverMuon,
              muonOverTau: obs.muonOverTau,
              sinSquaredTheta12: obs.sinSquaredTheta12,
              sinSquaredTheta13: obs.sinSquaredTheta13,
              sinSquaredTheta23: obs.sinSquaredTheta23,
              neutrinoMassSqRatio: obs.neutrinoMassSqRatio,
              maxRelativeErrorFiveObsPct: score.maxPct,
              rmsRelativeErrorFiveObsPct: score.rmsPct,
              allFiveWithinTwentyPercent: score.allWithin20,
            }
          }
        }
      }
    }
  }

  // Tier 2: THREE O(1) real Yukawa ratios (g2/g1, g3/g1 in [0.25, 4.0], real g_nu) + optional phase
  // on the weights (2,6,14) matrix at fixed native Z[zeta_72][1/6] moduli (ZERO 10^-4 fine-tuning!)
  let bestTier2: DualFixedPointFitRow | null = null
  const o1Grid = [0.35, 0.5, 0.7, 1.0, 1.4, 2.0, 2.8]
  const gNuComplexGrid: readonly { readonly re: number; readonly im: number; readonly label: string }[] = [
    { re: -1.5, im: 0, label: '-1.50' },
    { re: -0.8, im: 0, label: '-0.80' },
    { re: 0.8, im: 0, label: '+0.80' },
    { re: 1.5, im: 0, label: '+1.50' },
    { re: -0.6, im: 0.8, label: '-0.60+0.80i' },
    { re: 0.6, im: 0.8, label: '+0.60+0.80i' },
    { re: -0.6, im: -0.8, label: '-0.60-0.80i' },
    { re: 0.6, im: -0.8, label: '+0.60-0.80i' },
    { re: 0, im: 1.2, label: '+1.20i' },
    { re: 0, im: -1.2, label: '-1.20i' },
  ]
  const focalLCandidates = tauLCandidates.filter(
    (c) => c.label.includes('1/72') || c.label.includes('1/108') || c.label.includes('1/36'),
  )
  const focalNuCandidates = tauNuCandidates.filter(
    (c) =>
      c.label === 'i (exact)' ||
      c.label.includes('1/18') ||
      c.label.includes('1/24') ||
      c.label.includes('1/36'),
  )

  for (const lCand of focalLCandidates) {
    for (const g2 of o1Grid) {
      for (const g3 of o1Grid) {
        const mL = buildNptAlignedChargedLeptonMatrix(lCand.forms, 1, g2, g3, 3)
        const hl = multiplyMatrix3C(daggerMatrix3C(mL), mL)
        const diagL = diagonalizeHermitian3C(hl)
        const mE = Math.sqrt(Math.max(0, diagL.eigenvalues[0]))
        const mMu = Math.sqrt(Math.max(0, diagL.eigenvalues[1]))
        const mTau = Math.sqrt(Math.max(0, diagL.eigenvalues[2]))
        const eMuErr =
          Math.abs(mE / mMu - pdgTargets.electronOverMuon) / pdgTargets.electronOverMuon
        const muTauErr = Math.abs(mMu / mTau - pdgTargets.muonOverTau) / pdgTargets.muonOverTau
        if (eMuErr > 0.35 || muTauErr > 0.35) continue

        for (const nuCand of focalNuCandidates) {
          const mNuBase = buildSymmetricWeinbergMatrix(nuCand.forms.y4Triplet)
          for (const gNu of gNuComplexGrid) {
            const mNu = addScaledIdentity(
              mNuBase,
              multiplyComplex(nuCand.forms.y4Singlet1, makeComplex(gNu.re, gNu.im)),
            )
            for (const inverted of [false, true]) {
              const obs = extractLeptonObservables(mL, mNu, inverted)
              const score = scoreFiveObservables(obs)
              if (!bestTier2 || score.rmsPct < bestTier2.rmsRelativeErrorFiveObsPct) {
                bestTier2 = {
                  tierLabel: 'Tier 2: Dual (omega, i), O(1) couplings (g2, g3, complex g_nu)',
                  continuousParametersCount: gNu.im === 0 ? 3 : 4,
                  tauLeptonLabel: lCand.label,
                  tauNeutrinoLabel: nuCand.label,
                  parameterSummary: `g1=1, g2=${g2.toFixed(2)}, g3=${g3.toFixed(2)}, g_nu=${gNu.label}`,
                  ordering: inverted ? 'IO' : 'NO',
                  electronOverMuon: obs.electronOverMuon,
                  muonOverTau: obs.muonOverTau,
                  sinSquaredTheta12: obs.sinSquaredTheta12,
                  sinSquaredTheta13: obs.sinSquaredTheta13,
                  sinSquaredTheta23: obs.sinSquaredTheta23,
                  neutrinoMassSqRatio: obs.neutrinoMassSqRatio,
                  maxRelativeErrorFiveObsPct: score.maxPct,
                  rmsRelativeErrorFiveObsPct: score.rmsPct,
                  allFiveWithinTwentyPercent: score.allWithin20,
                }
              }
            }
          }
        }
      }
    }
  }

  // Refine best Tier 2 point via deterministic coordinate descent at fixed native Z[zeta_72][1/6] moduli
  let bestTier2Refined = bestTier2
  if (bestTier2) {
    const lCand = tauLCandidates.find((c) => c.label === bestTier2!.tauLeptonLabel)!
    const nuCand = tauNuCandidates.find((c) => c.label === bestTier2!.tauNeutrinoLabel)!
    const mNuBase = buildSymmetricWeinbergMatrix(nuCand.forms.y4Triplet)
    const g2Match = bestTier2.parameterSummary.match(/g2=([-\d.]+)/)
    const g3Match = bestTier2.parameterSummary.match(/g3=([-\d.]+)/)
    const gNuRaw = bestTier2.parameterSummary.split('g_nu=')[1] ?? '0'
    let curG2 = g2Match ? Number(g2Match[1]) : 1.0
    let curG3 = g3Match ? Number(g3Match[1]) : 1.0
    let curGNuRe = 0
    let curGNuIm = 0
    if (gNuRaw.endsWith('i')) {
      const mBoth = gNuRaw.match(/^([+-]?[\d.]+)([+-][\d.]+)i$/)
      if (mBoth) {
        curGNuRe = Number(mBoth[1])
        curGNuIm = Number(mBoth[2])
      } else {
        curGNuIm = Number(gNuRaw.slice(0, -1))
      }
    } else {
      curGNuRe = Number(gNuRaw)
    }
    const inverted = bestTier2.ordering === 'IO'

    let step = 0.25
    let bestRms = bestTier2.rmsRelativeErrorFiveObsPct
    for (let round = 0; round < 24; round += 1) {
      let improved = false
      const axes: readonly [number, number, number, number][] = [
        [step, 0, 0, 0],
        [-step, 0, 0, 0],
        [0, step, 0, 0],
        [0, -step, 0, 0],
        [0, 0, step, 0],
        [0, 0, -step, 0],
        [0, 0, 0, step],
        [0, 0, 0, -step],
      ]
      for (const [d2, d3, dRe, dIm] of axes) {
        const g2Try = curG2 + d2
        const g3Try = curG3 + d3
        const reTry = curGNuRe + dRe
        const imTry = curGNuIm + dIm
        if (g2Try < 0.2 || g2Try > 5.0 || g3Try < 0.2 || g3Try > 5.0) continue
        if (Math.hypot(reTry, imTry) > 5.0) continue
        const mL = buildNptAlignedChargedLeptonMatrix(lCand.forms, 1, g2Try, g3Try, 3)
        const mNu = addScaledIdentity(
          mNuBase,
          multiplyComplex(nuCand.forms.y4Singlet1, makeComplex(reTry, imTry)),
        )
        const obs = extractLeptonObservables(mL, mNu, inverted)
        const score = scoreFiveObservables(obs)
        if (score.rmsPct < bestRms) {
          bestRms = score.rmsPct
          curG2 = g2Try
          curG3 = g3Try
          curGNuRe = reTry
          curGNuIm = imTry
          improved = true
          const imSign = curGNuIm >= 0 ? '+' : ''
          bestTier2Refined = {
            tierLabel: 'Tier 2 (refined O(1) Yukawa params at fixed native Z[zeta_72][1/6] moduli)',
            continuousParametersCount: Math.abs(curGNuIm) < 1e-6 ? 3 : 4,
            tauLeptonLabel: lCand.label,
            tauNeutrinoLabel: nuCand.label,
            parameterSummary: `g1=1, g2=${curG2.toFixed(3)}, g3=${curG3.toFixed(3)}, g_nu=${curGNuRe.toFixed(3)}${imSign}${curGNuIm.toFixed(3)}i`,
            ordering: inverted ? 'IO' : 'NO',
            electronOverMuon: obs.electronOverMuon,
            muonOverTau: obs.muonOverTau,
            sinSquaredTheta12: obs.sinSquaredTheta12,
            sinSquaredTheta13: obs.sinSquaredTheta13,
            sinSquaredTheta23: obs.sinSquaredTheta23,
            neutrinoMassSqRatio: obs.neutrinoMassSqRatio,
            maxRelativeErrorFiveObsPct: score.maxPct,
            rmsRelativeErrorFiveObsPct: score.rmsPct,
            allFiveWithinTwentyPercent: score.allWithin20,
          }
        }
      }
      if (!improved) step *= 0.5
    }
  }

  const tierBestRows: DualFixedPointFitRow[] = []
  if (bestTier0A) tierBestRows.push(bestTier0A)
  if (bestTier0B) tierBestRows.push(bestTier0B)
  if (bestTier1) tierBestRows.push(bestTier1)
  if (bestTier2Refined) tierBestRows.push(bestTier2Refined)

  return {
    feruglioIdentityResidual,
    modularSCovarianceResidual,
    modularTCovarianceResidual,
    y4Singlet1AtExactOmegaNorm: absComplex(formsOmega.y4Singlet1),
    y6Singlet1AtExactINorm: absComplex(formsI.y6Singlet1),
    nptMatrixSingularValuesAtExactOmega: svExactOmega,
    exactSymmetryLimitTrimaximalColumnSq: trimaximalColumnSq,
    exactSymmetryLimitSinSq13: symObs.sinSquaredTheta13,
    exactSymmetryLimitSinSq12: symObs.sinSquaredTheta12,
    exactSymmetryLimitSinSq23: symObs.sinSquaredTheta23,
    hierarchyScalingCheckAtEps1Over24: {
      cayleySpurionU: uCheck,
      muonOverTau: obsCheck.muonOverTau,
      electronOverMuon: obsCheck.electronOverMuon,
      ratioMuOverTauToU: obsCheck.muonOverTau / uCheck,
      ratioEOverMuToU: obsCheck.electronOverMuon / uCheck,
    },
    tierBestRows,
    pdgTargets,
  }
}

// =================================================================================================
// 5. FULL LABORATORY ORCHESTRATOR
// =================================================================================================

export interface RadicalUnificationLabReport {
  readonly hypothesisOne: HypothesisOneResult
  readonly hypothesisTwo: HypothesisTwoResult
  readonly hypothesisThree: HypothesisThreeResult
  readonly hypothesisFour: HypothesisFourResult
}

export function runRadicalUnificationHypothesesLab(): RadicalUnificationLabReport {
  const hypothesisOne = runHypothesisOnePolarDualityDS4()
  const hypothesisTwo = runHypothesisTwoDTheory()
  const hypothesisThree = runHypothesisThreeSpectralAction()
  const hypothesisFour = runHypothesisFourDualFixedPointFlavor()
  return {
    hypothesisOne,
    hypothesisTwo,
    hypothesisThree,
    hypothesisFour,
  }
}
