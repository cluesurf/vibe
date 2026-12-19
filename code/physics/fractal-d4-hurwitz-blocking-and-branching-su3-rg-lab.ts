// =================================================================================================
// FRACTAL D_4 HURWITZ (pi = 1 + i) BLOCKING TOWER & NON-PERTURBATIVE SU(3) HIERARCHICAL RG LAB
// =================================================================================================
//
// Strictly deterministic (zero randomness or PRNGs), zero external dependencies, strict TypeScript.
//
// Investigates three coupled structural and non-perturbative questions:
//
//   Test 1. Exact Infinite Self-Similar Hurwitz Fractal Tower on D_4:
//             ... superset pi^-1 D_4 (= D_4* = Hurwitz H) superset D_4 superset pi D_4 superset pi^2 D_4 (= 2 D_4) ...
//           via exact left-multiplication M_pi (pi = 1 + i):
//             - M_pi^T M_pi = 2 I_4 (exact lambda = sqrt(2) similarity with 45-deg Clifford rotation)
//             - det(M_pi) = 4, exact index |D_4 / pi D_4| = 4, quotient D_4 / pi D_4 = Z_2 x Z_2
//               represented by a regular unit 3-simplex of 4 D_4 sites
//             - Bijection of 24 minimal D_4 roots (|v|^2 = 2) onto 24 second-shell vectors (|v|^2 = 4)
//             - Exact W(F_4) normalization M_pi W(F_4) M_pi^-1 = W(F_4) across all 1,152 elements
//               (inducing the F_4 short-long diagram automorphism) and exact O(a^4) spherical 5-design
//               isotropy preserved at every fractal scale k in Z
//             - Exact Hausdorff/similarity dimension d_H = ln(4) / ln(sqrt(2)) = 4
//             - Exact equilateral-triangle plaquette subdivision law: 1-step area ratio lambda^2 = 2
//               via 45-deg rotated 6-path octahedral edge blocking (0 interior coplanar fine vertices,
//               exact centroid U/2, exact 4-triangle 4D spanning tent, exact 2.000000x constant-F flux),
//               and 2-step pi^2 D_4 = 2 D_4 strictly planar 4-triangle subdivision (area ratio 4)
//
//   Test 2. Exact Non-Perturbative SU(3) Character-Expansion Hierarchical Migdal-Kadanoff /
//           Tomboulis-Yaffe RG on Fractal D_4 (b_area = 2, lambda = sqrt(2)) vs Z^4 (b_area = 4, lambda = 2)
//           and on Exponentially Branching 5D Hyperbolic {3, 3, 3, 4, 3} Gauge Trees:
//             - Exact Jacobi-Trudi SU(3) characters chi_{p,q} (zero 0/0 denominator singularity)
//               cross-checked against 3x3 Weyl determinant formula
//             - High-order 2D composite Gauss-Legendre Weyl integration over [-pi, pi]^2 with exact
//               Haar Vandermonde measure |Delta(e^{i theta})|^2 / (6 (2 pi)^2)
//             - Exact Peter-Weyl orthonormality, exact Parseval identity, and exact weak-coupling
//               asymptotics c_{p,q}(beta)/c_{0,0}(beta) = 1 - (3 / beta) C_2(p, q) + O(beta^-2)
//               (equals 1 - (3 / (2 beta_2)) C_2 in the 2 Re Tr convention beta_2 = beta / 2)
//             - 4D Fractal D_4 (b_area = 2, b_bond = 2) vs 4D Z^4 (b_area = 4, b_bond = 4):
//               strict asymptotic freedom across all beta > 0, zero bulk transition, exact 1-loop
//               beta-function comparison against exact continuum SU(3) b_0 = 11 / (16 pi^2)
//             - 5D Flat (B_hyp = 2 sqrt(2)) vs Exponentially Branching 5D Hyperbolic {3, 3, 3, 4, 3}
//               (B_hyp in {2, 2 sqrt(2), 4, 2 phi^2, 6, 8, 13.4556, 14.7, 29.4}): exact Wilson-start
//               critical coupling beta_c(B_hyp), exact multi-character functional fixed point F_*(U),
//               linearized RG eigenvalue y_1, correlation exponent nu = ln(lambda)/ln(y_1), and
//               direct comparison of g_{5,c}^2(B_hyp) against physical unification g_5^2 = 1.3922416
//
//   Test 3. "Fractal All The Way Back" Backward UV Continuum Limit Audit (k -> -infinity, a_k -> 0):
//             - 4D Fractal D_4: exact backward UV trajectory shows beta(a_k) -> +infinity (g^2 -> 0)
//             - 5D Flat & Hyperbolic Branching: exact backward UV trajectory from both Coulomb
//               (beta_0 > beta_c) and confining (beta_0 < beta_c) sides converges exponentially into
//               the non-trivial UV fixed point F_*(U) (hierarchical 5D asymptotic safety), with an
//               explicit boundary audit separating hierarchical RG from full non-hierarchical 5D MC
//               (where pure-Wilson 5D transitions are first-order) and the 4D Clay mass-gap problem.
// =================================================================================================

export const PHYSICAL_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 45.13 // 1.3922416...
export const PHYSICAL_UNIFICATION_BETA_D4 = 3 / PHYSICAL_UNIFICATION_G5_SQUARED // 2.1547984...
export const PHYSICAL_UNIFICATION_BETA_Z4 = 6 / PHYSICAL_UNIFICATION_G5_SQUARED // 4.3095968...
export const FLAT_5D_D4_MC_CRITICAL_G5_SQUARED = 0.84 // Measured on D_4 x [0, 5] open (gamma = 1)
export const FLAT_5D_Z4_MC_CRITICAL_G5_SQUARED = 1.34 // Measured on Z^4 x [0, 5] open (gamma = 1)
export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_PHI_SQUARED = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI // 2.618033988749895
export const HYPERBOLIC_33343_BULK_BRANCHING = 1617 / 110 // 14.7000 exact outer shell growth ratio
export const HYPERBOLIC_33343_CELL_SHELL_RATIO = 115072 / 8552 // 13.4555659... exact dual 32-regular ratio

// Exact continuum 4D SU(3) 1-loop beta-function coefficient b_0 = 11 N / (48 pi^2) = 11 / (16 pi^2)
// in convention mu dg / d mu = -b_0 g^3, so d(1/g^2)/d(ln a) = -2 b_0 = -11 / (8 pi^2).
export const CONTINUUM_SU3_B0_STANDARD = 11 / (16 * Math.PI * Math.PI) // 0.06965831...
export const CONTINUUM_SU3_TWO_B0 = 11 / (8 * Math.PI * Math.PI) // 0.13931662...
export const CONTINUUM_SU3_FOUR_B0 = 11 / (4 * Math.PI * Math.PI) // 0.27863325...
export const CONTINUUM_SU3_DBETA_DLNA_Z4 = -12 * CONTINUUM_SU3_B0_STANDARD // -33 / (4 pi^2) = -0.8358997...
export const CONTINUUM_SU3_DBETA_DLNA_D4 = -6 * CONTINUUM_SU3_B0_STANDARD // -33 / (8 pi^2) = -0.4179499...

// =================================================================================================
// SECTION 1. EXACT INFINITE SELF-SIMILAR HURWITZ FRACTAL TOWER ON D_4 (pi = 1 + i)
// =================================================================================================

export type Vec4 = readonly [number, number, number, number]
export type Mat4 = readonly [Vec4, Vec4, Vec4, Vec4]

// Exact left multiplication by Hurwitz prime pi = 1 + i on R^4 (identifying q = x0 + x1 i + x2 j + x3 k)
export const HURWITZ_M_PI: Mat4 = [
  [1, -1, 0, 0],
  [1, 1, 0, 0],
  [0, 0, 1, -1],
  [0, 0, 1, 1],
]

// Exact 90-degree rotation R_90 such that M_pi^2 = 2 * R_90 (in W(D_4)^+ subset W(F_4))
export const ROTATION_90_MATRIX: Mat4 = [
  [0, -1, 0, 0],
  [1, 0, 0, 0],
  [0, 0, 0, -1],
  [0, 0, 1, 0],
]

// Integral column basis B of D_4 = {v in Z^4 : v0 + v1 + v2 + v3 = 0 mod 2} (det B = 2)
export const D4_BASIS_COLUMNS: readonly [Vec4, Vec4, Vec4, Vec4] = [
  [1, 1, 0, 0],
  [1, -1, 0, 0],
  [0, 1, 1, 0],
  [0, 0, 1, 1],
]

function mat4Mul(a: Mat4, b: Mat4): Mat4 {
  const out: [number, number, number, number][] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let sum = 0
      for (let k = 0; k < 4; k += 1) {
        sum += a[i]![k]! * b[k]![j]!
      }
      out[i]![j] = sum
    }
  }
  return out as unknown as Mat4
}

function mat4Transpose(a: Mat4): Mat4 {
  return [
    [a[0][0], a[1][0], a[2][0], a[3][0]],
    [a[0][1], a[1][1], a[2][1], a[3][1]],
    [a[0][2], a[1][2], a[2][2], a[3][2]],
    [a[0][3], a[1][3], a[2][3], a[3][3]],
  ]
}

function mat4Vec(a: Mat4, v: Vec4): Vec4 {
  return [
    a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2] + a[0][3] * v[3],
    a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2] + a[1][3] * v[3],
    a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2] + a[2][3] * v[3],
    a[3][0] * v[0] + a[3][1] * v[1] + a[3][2] * v[2] + a[3][3] * v[3],
  ]
}

function mat4Det(a: Mat4): number {
  const m = [
    [...a[0]],
    [...a[1]],
    [...a[2]],
    [...a[3]],
  ]
  let det = 1
  for (let col = 0; col < 4; col += 1) {
    let pivot = col
    for (let r = col + 1; r < 4; r += 1) {
      if (Math.abs(m[r]![col]!) > Math.abs(m[pivot]![col]!)) pivot = r
    }
    if (Math.abs(m[pivot]![col]!) < 1e-15) return 0
    if (pivot !== col) {
      const tmp = m[col]!
      m[col] = m[pivot]!
      m[pivot] = tmp
      det = -det
    }
    const diag = m[col]![col]!
    det *= diag
    for (let r = col + 1; r < 4; r += 1) {
      const factor = m[r]![col]! / diag
      for (let c = col; c < 4; c += 1) {
        m[r]![c] = m[r]![c]! - factor * m[col]![c]!
      }
    }
  }
  return det
}

function mat4Inverse(a: Mat4): Mat4 {
  const aug = [
    [a[0][0], a[0][1], a[0][2], a[0][3], 1, 0, 0, 0],
    [a[1][0], a[1][1], a[1][2], a[1][3], 0, 1, 0, 0],
    [a[2][0], a[2][1], a[2][2], a[2][3], 0, 0, 1, 0],
    [a[3][0], a[3][1], a[3][2], a[3][3], 0, 0, 0, 1],
  ]
  for (let col = 0; col < 4; col += 1) {
    let pivot = col
    for (let r = col + 1; r < 4; r += 1) {
      if (Math.abs(aug[r]![col]!) > Math.abs(aug[pivot]![col]!)) pivot = r
    }
    const tmp = aug[col]!
    aug[col] = aug[pivot]!
    aug[pivot] = tmp
    const diag = aug[col]![col]!
    for (let c = 0; c < 8; c += 1) aug[col]![c] = aug[col]![c]! / diag
    for (let r = 0; r < 4; r += 1) {
      if (r === col) continue
      const f = aug[r]![col]!
      for (let c = 0; c < 8; c += 1) aug[r]![c] = aug[r]![c]! - f * aug[col]![c]!
    }
  }
  return [
    [aug[0]![4]!, aug[0]![5]!, aug[0]![6]!, aug[0]![7]!],
    [aug[1]![4]!, aug[1]![5]!, aug[1]![6]!, aug[1]![7]!],
    [aug[2]![4]!, aug[2]![5]!, aug[2]![6]!, aug[2]![7]!],
    [aug[3]![4]!, aug[3]![5]!, aug[3]![6]!, aug[3]![7]!],
  ]
}

function vec4Dot(a: Vec4, b: Vec4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

function vec4Sub(a: Vec4, b: Vec4): Vec4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

function vec4Add(a: Vec4, b: Vec4): Vec4 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

function vec4NormSq(a: Vec4): number {
  return vec4Dot(a, a)
}

function vec4Key(v: Vec4): string {
  return `${Math.round(v[0])},${Math.round(v[1])},${Math.round(v[2])},${Math.round(v[3])}`
}

export function isInD4(v: Vec4): boolean {
  for (let i = 0; i < 4; i += 1) {
    if (Math.abs(v[i]! - Math.round(v[i]!)) > 1e-12) return false
  }
  const sum = Math.round(v[0]) + Math.round(v[1]) + Math.round(v[2]) + Math.round(v[3])
  return (sum & 1) === 0
}

export function isInPiD4(v: Vec4): boolean {
  if (!isInD4(v)) return false
  // M_pi^-1 v = (1/2) M_pi^T v = (1/2)(v0 + v1, v1 - v0, v2 + v3, v3 - v2)
  const w: Vec4 = [
    0.5 * (v[0] + v[1]),
    0.5 * (v[1] - v[0]),
    0.5 * (v[2] + v[3]),
    0.5 * (v[3] - v[2]),
  ]
  return isInD4(w)
}

export function isInHurwitzDualD4(v: Vec4): boolean {
  // D_4* = Hurwitz H = Z^4 union (Z^4 + (1/2, 1/2, 1/2, 1/2))
  const allInt = v.every((x) => Math.abs(x - Math.round(x)) < 1e-12)
  if (allInt) return true
  const allHalf = v.every((x) => Math.abs(2 * x - Math.round(2 * x)) < 1e-12 && (Math.abs(Math.round(2 * x)) & 1) === 1)
  return allHalf
}

// Exact 2-bit parity homomorphism chi : D_4 -> Z_2 x Z_2 with kernel pi D_4
export function cosetCodeD4ModPiD4(v: Vec4): readonly [0 | 1, 0 | 1] {
  const n0 = Math.round(v[0])
  const n1 = Math.round(v[1])
  const n3 = Math.round(v[3])
  const bit0 = (((n0 + n1) % 2) + 2) % 2 as 0 | 1
  const bit1 = (((n1 + n3) % 2) + 2) % 2 as 0 | 1
  return [bit0, bit1]
}

export function enumerateD4MinimalRoots(): readonly Vec4[] {
  const roots: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  return roots
}

export function enumerateD4SecondShell(): readonly Vec4[] {
  const vectors: Vec4[] = []
  for (let i = 0; i < 4; i += 1) {
    for (const s of [-2, 2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0]
      v[i] = s
      vectors.push(v)
    }
  }
  for (const s0 of [-1, 1]) {
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        for (const s3 of [-1, 1]) {
          vectors.push([s0, s1, s2, s3])
        }
      }
    }
  }
  return vectors
}

// Generate all 1,152 exact elements of W(F_4) stored as exact integer matrices 2 * g (entries in {-2,-1,0,1,2})
function generateExactWF4Doubled(): readonly Mat4[] {
  // Four simple roots of F_4 (2 short, 2 long) in R^4:
  //   a1 = (0, 1, -1, 0)     (|a1|^2 = 2)
  //   a2 = (0, 0, 1, -1)     (|a2|^2 = 2)
  //   a3 = (0, 0, 0, 2)      (|a3|^2 = 4)
  //   a4 = (1, -1, -1, -1)   (|a4|^2 = 4)
  const simpleRoots: readonly Vec4[] = [
    [0, 1, -1, 0],
    [0, 0, 1, -1],
    [0, 0, 0, 2],
    [1, -1, -1, -1],
  ]
  const generatorsDoubled: Mat4[] = simpleRoots.map((r) => {
    const rr = vec4NormSq(r)
    const rows: [number, number, number, number][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        // 2 * (delta_ij - 2 r_i r_j / |r|^2)
        rows[i]![j] = Math.round(2 * ((i === j ? 1 : 0) - (2 * r[i]! * r[j]!) / rr))
      }
    }
    return rows as unknown as Mat4
  })

  const encode = (m: Mat4): string =>
    `${m[0][0]},${m[0][1]},${m[0][2]},${m[0][3]}|${m[1][0]},${m[1][1]},${m[1][2]},${m[1][3]}|${m[2][0]},${m[2][1]},${m[2][2]},${m[2][3]}|${m[3][0]},${m[3][1]},${m[3][2]},${m[3][3]}`

  const identityDoubled: Mat4 = [
    [2, 0, 0, 0],
    [0, 2, 0, 0],
    [0, 0, 2, 0],
    [0, 0, 0, 2],
  ]
  const seen = new Set<string>([encode(identityDoubled)])
  const elements: Mat4[] = [identityDoubled]

  for (let head = 0; head < elements.length; head += 1) {
    const cur = elements[head]!
    for (const gen of generatorsDoubled) {
      const prodRaw = mat4Mul(gen, cur)
      // Since gen = 2 * G and cur = 2 * C, gen * cur = 4 * (G C), divide by 2 -> exact integer 2 * (G C)
      const next: Mat4 = [
        [prodRaw[0][0] / 2, prodRaw[0][1] / 2, prodRaw[0][2] / 2, prodRaw[0][3] / 2],
        [prodRaw[1][0] / 2, prodRaw[1][1] / 2, prodRaw[1][2] / 2, prodRaw[1][3] / 2],
        [prodRaw[2][0] / 2, prodRaw[2][1] / 2, prodRaw[2][2] / 2, prodRaw[2][3] / 2],
        [prodRaw[3][0] / 2, prodRaw[3][1] / 2, prodRaw[3][2] / 2, prodRaw[3][3] / 2],
      ]
      const key = encode(next)
      if (!seen.has(key)) {
        seen.add(key)
        elements.push(next)
      }
    }
  }
  return elements
}

export interface FractalScaleIsotropyRow {
  readonly scaleK: number
  readonly lengthScaleLambdaK: number
  readonly squaredBondLength: number
  readonly fourthMomentMaxIsotropyError: number
}

export interface HurwitzFractalTowerAudit {
  readonly orthogonalityErrorMtMMinus2I: number
  readonly determinantMPi: number
  readonly exactSimilarityFactor: number
  readonly cliffordRotationAngleDegrees: number
  readonly squareMatrixErrorMPiSqMinus2R90: number
  readonly basisMatrixInD4IntegerExact: boolean
  readonly basisMatrixDet: number
  readonly boxD4SitesChecked: number
  readonly allMPiInD4: boolean
  readonly allMPiInvInHurwitzDual: boolean
  readonly allMPiSqInTwoD4: boolean
  readonly dualLatticeMatchExact: boolean
  readonly cosetCount: number
  readonly cosetRepresentatives: readonly Vec4[]
  readonly cosetSimplexPairwiseNormSq: readonly number[]
  readonly cosetGroupIsKleinFourZ2xZ2: boolean
  readonly minimalRootCount: number
  readonly secondShellCount: number
  readonly rootToSecondShellBijectionExact: boolean
  readonly wf4Order: number
  readonly wf4NormalizedByMPiCount: number
  readonly wf4OuterShortLongSwapExact: boolean
  readonly scaleIsotropyRows: readonly FractalScaleIsotropyRow[]
  readonly exactHausdorffDimension: number
  readonly fineTrianglesAtOrigin: number
  readonly coarsePiTrianglesAreaRatioExact: boolean
  readonly coarsePiTriangleAreaRatioMaxError: number
  readonly coarsePiCoplanarInteriorFineVertexCount: number
  readonly coarsePiEdgeOctahedralFinePathCount: number
  readonly coarsePiEdgeCentroidMaxError: number
  readonly coarsePiTriangleCommonApexCount: number
  readonly coarsePi4TriangleTentBoundaryExact: boolean
  readonly coarsePiSymmetrizedConstantFluxRatio: number
  readonly coarsePiSymmetrizedConstantFluxMaxError: number
  readonly twoStepPlanarSubdivisionFineTriangleCount: number
  readonly twoStepPlanarAreaRatioExact: boolean
  readonly fourDimensionalConformalActionRatio: number
}

export function runHurwitzFractalTowerAudit(): HurwitzFractalTowerAudit {
  const mt = mat4Transpose(HURWITZ_M_PI)
  const mtm = mat4Mul(mt, HURWITZ_M_PI)
  let orthErr = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      orthErr = Math.max(orthErr, Math.abs(mtm[i]![j]! - (i === j ? 2 : 0)))
    }
  }
  const detMPi = Math.round(mat4Det(HURWITZ_M_PI))
  const mSq = mat4Mul(HURWITZ_M_PI, HURWITZ_M_PI)
  let sqErr = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      sqErr = Math.max(sqErr, Math.abs(mSq[i]![j]! - 2 * ROTATION_90_MATRIX[i]![j]!))
    }
  }

  // Basis matrix B^-1 M_pi B in D_4 basis
  const basisMat: Mat4 = [
    [D4_BASIS_COLUMNS[0][0], D4_BASIS_COLUMNS[1][0], D4_BASIS_COLUMNS[2][0], D4_BASIS_COLUMNS[3][0]],
    [D4_BASIS_COLUMNS[0][1], D4_BASIS_COLUMNS[1][1], D4_BASIS_COLUMNS[2][1], D4_BASIS_COLUMNS[3][1]],
    [D4_BASIS_COLUMNS[0][2], D4_BASIS_COLUMNS[1][2], D4_BASIS_COLUMNS[2][2], D4_BASIS_COLUMNS[3][2]],
    [D4_BASIS_COLUMNS[0][3], D4_BASIS_COLUMNS[1][3], D4_BASIS_COLUMNS[2][3], D4_BASIS_COLUMNS[3][3]],
  ]
  const basisInv = mat4Inverse(basisMat)
  const mInD4Basis = mat4Mul(basisInv, mat4Mul(HURWITZ_M_PI, basisMat))
  let basisIntExact = true
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      if (Math.abs(mInD4Basis[i]![j]! - Math.round(mInD4Basis[i]![j]!)) > 1e-12) {
        basisIntExact = false
      }
    }
  }
  const basisMatDet = Math.round(mat4Det(mInD4Basis))

  // Exhaustive box check [-4, 4]^4
  const mPiInv: Mat4 = [
    [0.5 * mt[0][0], 0.5 * mt[0][1], 0.5 * mt[0][2], 0.5 * mt[0][3]],
    [0.5 * mt[1][0], 0.5 * mt[1][1], 0.5 * mt[1][2], 0.5 * mt[1][3]],
    [0.5 * mt[2][0], 0.5 * mt[2][1], 0.5 * mt[2][2], 0.5 * mt[2][3]],
    [0.5 * mt[3][0], 0.5 * mt[3][1], 0.5 * mt[3][2], 0.5 * mt[3][3]],
  ]
  let boxD4SitesChecked = 0
  let allMPiInD4 = true
  let allMPiInvInHurwitzDual = true
  let allMPiSqInTwoD4 = true
  let dualLatticeMatchExact = true
  const cosetMembershipChecked = new Set<string>()
  let kleinFourExact = true

  for (let n0 = -4; n0 <= 4; n0 += 1) {
    for (let n1 = -4; n1 <= 4; n1 += 1) {
      for (let n2 = -4; n2 <= 4; n2 += 1) {
        for (let n3 = -4; n3 <= 4; n3 += 1) {
          if (((n0 + n1 + n2 + n3) & 1) !== 0) continue
          boxD4SitesChecked += 1
          const v: Vec4 = [n0, n1, n2, n3]
          const mv = mat4Vec(HURWITZ_M_PI, v)
          if (!isInD4(mv)) allMPiInD4 = false
          const invV = mat4Vec(mPiInv, v)
          if (!isInHurwitzDualD4(invV)) allMPiInvInHurwitzDual = false
          // Verify duality: (M_pi^-1 v) . b_j in Z for all D_4 basis vectors b_j
          for (const b of D4_BASIS_COLUMNS) {
            const dot = vec4Dot(invV, b)
            if (Math.abs(dot - Math.round(dot)) > 1e-12) dualLatticeMatchExact = false
          }
          const m2v = mat4Vec(mSq, v)
          const halfM2v: Vec4 = [0.5 * m2v[0], 0.5 * m2v[1], 0.5 * m2v[2], 0.5 * m2v[3]]
          if (!isInD4(halfM2v)) allMPiSqInTwoD4 = false
          const [b0, b1] = cosetCodeD4ModPiD4(v)
          cosetMembershipChecked.add(`${b0},${b1}`)
          const inKernel = isInPiD4(v)
          if (inKernel !== (b0 === 0 && b1 === 0)) kleinFourExact = false
          // Every element of D_4 / pi D_4 has order dividing 2 (2v in pi D_4)
          if (!isInPiD4([2 * n0, 2 * n1, 2 * n2, 2 * n3])) kleinFourExact = false
        }
      }
    }
  }
  // Also verify every Hurwitz integer h in [-2, 2]^4 maps via M_pi into D_4 (proving pi^-1 D_4 = H exactly)
  for (let a0 = -4; a0 <= 4; a0 += 1) {
    for (let a1 = -4; a1 <= 4; a1 += 1) {
      for (let a2 = -4; a2 <= 4; a2 += 1) {
        for (let a3 = -4; a3 <= 4; a3 += 1) {
          const p0 = Math.abs(a0) & 1
          if ((Math.abs(a1) & 1) !== p0 || (Math.abs(a2) & 1) !== p0 || (Math.abs(a3) & 1) !== p0) {
            continue
          }
          const h: Vec4 = [0.5 * a0, 0.5 * a1, 0.5 * a2, 0.5 * a3]
          const mh = mat4Vec(HURWITZ_M_PI, h)
          if (!isInD4(mh)) dualLatticeMatchExact = false
        }
      }
    }
  }

  // Exact 4 regular-simplex coset representatives of D_4 / pi D_4
  const cosetRepresentatives: readonly Vec4[] = [
    [0, 0, 0, 0], // chi = (0, 0)
    [1, 1, 0, 0], // chi = (0, 1)
    [1, 0, 1, 0], // chi = (1, 0)
    [0, 1, 1, 0], // chi = (1, 1)
  ]
  const cosetCodes = new Set<string>()
  const cosetSimplexPairwiseNormSq: number[] = []
  for (let i = 0; i < 4; i += 1) {
    const ci = cosetRepresentatives[i]!
    const [b0, b1] = cosetCodeD4ModPiD4(ci)
    cosetCodes.add(`${b0},${b1}`)
    for (let j = i + 1; j < 4; j += 1) {
      const cj = cosetRepresentatives[j]!
      cosetSimplexPairwiseNormSq.push(vec4NormSq(vec4Sub(ci, cj)))
    }
  }
  if (cosetCodes.size !== 4) kleinFourExact = false
  // Verify exact Z_2 x Z_2 group law on all 16 pairs (c_i + c_j) mod pi D_4
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const ci = cosetRepresentatives[i]!
      const cj = cosetRepresentatives[j]!
      const [ai0, ai1] = cosetCodeD4ModPiD4(ci)
      const [aj0, aj1] = cosetCodeD4ModPiD4(cj)
      const [s0, s1] = cosetCodeD4ModPiD4(vec4Add(ci, cj))
      if (s0 !== (ai0 ^ aj0) || s1 !== (ai1 ^ aj1)) kleinFourExact = false
    }
  }

  // Exact root shell bijection: 24 minimal D_4 roots -> 24 second-shell vectors
  const minimalRoots = enumerateD4MinimalRoots()
  const secondShell = enumerateD4SecondShell()
  const secondShellSet = new Set(secondShell.map(vec4Key))
  const mappedRootsSet = new Set<string>()
  for (const r of minimalRoots) {
    const mr = mat4Vec(HURWITZ_M_PI, r)
    if (Math.abs(vec4NormSq(mr) - 4) < 1e-12 && secondShellSet.has(vec4Key(mr))) {
      mappedRootsSet.add(vec4Key(mr))
    }
  }
  const rootToSecondShellBijectionExact =
    minimalRoots.length === 24 && secondShell.length === 24 && mappedRootsSet.size === 24

  // Exact W(F_4) normalization M_pi W(F_4) M_pi^-1 = W(F_4) across all 1,152 elements
  const wf4Doubled = generateExactWF4Doubled()
  const encodeMat = (m: Mat4): string =>
    `${m[0][0]},${m[0][1]},${m[0][2]},${m[0][3]}|${m[1][0]},${m[1][1]},${m[1][2]},${m[1][3]}|${m[2][0]},${m[2][1]},${m[2][2]},${m[2][3]}|${m[3][0]},${m[3][1]},${m[3][2]},${m[3][3]}`
  const wf4Set = new Set(wf4Doubled.map(encodeMat))

  let wf4NormalizedByMPiCount = 0
  for (const g2 of wf4Doubled) {
    // M_pi * (2g) * M_pi^-1 = (1/2) * M_pi * (2g) * M_pi^T
    const conjRaw = mat4Mul(HURWITZ_M_PI, mat4Mul(g2, mt))
    const conj2: Mat4 = [
      [Math.round(conjRaw[0][0] / 2), Math.round(conjRaw[0][1] / 2), Math.round(conjRaw[0][2] / 2), Math.round(conjRaw[0][3] / 2)],
      [Math.round(conjRaw[1][0] / 2), Math.round(conjRaw[1][1] / 2), Math.round(conjRaw[1][2] / 2), Math.round(conjRaw[1][3] / 2)],
      [Math.round(conjRaw[2][0] / 2), Math.round(conjRaw[2][1] / 2), Math.round(conjRaw[2][2] / 2), Math.round(conjRaw[2][3] / 2)],
      [Math.round(conjRaw[3][0] / 2), Math.round(conjRaw[3][1] / 2), Math.round(conjRaw[3][2] / 2), Math.round(conjRaw[3][3] / 2)],
    ]
    if (wf4Set.has(encodeMat(conj2))) wf4NormalizedByMPiCount += 1
  }

  // Verify M_pi swaps short reflections and long reflections (exact F_4 outer diagram automorphism)
  const makeReflectionDoubled = (r: Vec4): Mat4 => {
    const rr = vec4NormSq(r)
    const rows: [number, number, number, number][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        rows[i]![j] = Math.round(2 * ((i === j ? 1 : 0) - (2 * r[i]! * r[j]!) / rr))
      }
    }
    return rows as unknown as Mat4
  }
  const shortReflSet = new Set(minimalRoots.map((r) => encodeMat(makeReflectionDoubled(r))))
  const longReflSet = new Set(secondShell.map((r) => encodeMat(makeReflectionDoubled(r))))
  let wf4OuterShortLongSwapExact = shortReflSet.size === 12 && longReflSet.size === 12
  for (const r of minimalRoots) {
    const ref2 = makeReflectionDoubled(r)
    const conjRaw = mat4Mul(HURWITZ_M_PI, mat4Mul(ref2, mt))
    const conj2: Mat4 = [
      [Math.round(conjRaw[0][0] / 2), Math.round(conjRaw[0][1] / 2), Math.round(conjRaw[0][2] / 2), Math.round(conjRaw[0][3] / 2)],
      [Math.round(conjRaw[1][0] / 2), Math.round(conjRaw[1][1] / 2), Math.round(conjRaw[1][2] / 2), Math.round(conjRaw[1][3] / 2)],
      [Math.round(conjRaw[2][0] / 2), Math.round(conjRaw[2][1] / 2), Math.round(conjRaw[2][2] / 2), Math.round(conjRaw[2][3] / 2)],
      [Math.round(conjRaw[3][0] / 2), Math.round(conjRaw[3][1] / 2), Math.round(conjRaw[3][2] / 2), Math.round(conjRaw[3][3] / 2)],
    ]
    if (!longReflSet.has(encodeMat(conj2))) wf4OuterShortLongSwapExact = false
  }
  for (const r of secondShell) {
    const ref2 = makeReflectionDoubled(r)
    const conjRaw = mat4Mul(HURWITZ_M_PI, mat4Mul(ref2, mt))
    const conj2: Mat4 = [
      [Math.round(conjRaw[0][0] / 2), Math.round(conjRaw[0][1] / 2), Math.round(conjRaw[0][2] / 2), Math.round(conjRaw[0][3] / 2)],
      [Math.round(conjRaw[1][0] / 2), Math.round(conjRaw[1][1] / 2), Math.round(conjRaw[1][2] / 2), Math.round(conjRaw[1][3] / 2)],
      [Math.round(conjRaw[2][0] / 2), Math.round(conjRaw[2][1] / 2), Math.round(conjRaw[2][2] / 2), Math.round(conjRaw[2][3] / 2)],
      [Math.round(conjRaw[3][0] / 2), Math.round(conjRaw[3][1] / 2), Math.round(conjRaw[3][2] / 2), Math.round(conjRaw[3][3] / 2)],
    ]
    if (!shortReflSet.has(encodeMat(conj2))) wf4OuterShortLongSwapExact = false
  }

  // Exact O(a^4) spherical 5-design isotropy across fractal scales k in [-4..+4]
  const matPow = (m: Mat4, power: number): Mat4 => {
    let acc: Mat4 = [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ]
    const base = power >= 0 ? m : mPiInv
    const steps = Math.abs(power)
    for (let s = 0; s < steps; s += 1) acc = mat4Mul(acc, base)
    return acc
  }
  const scaleIsotropyRows: FractalScaleIsotropyRow[] = []
  for (let k = -4; k <= 4; k += 1) {
    const mk = matPow(HURWITZ_M_PI, k)
    const scaledRoots = minimalRoots.map((r) => mat4Vec(mk, r))
    const lenSq = vec4NormSq(scaledRoots[0]!)
    // For a 4D spherical 4-design of 24 vectors of squared norm R^2:
    // sum_v v_i v_j v_k v_l = (24 * R^4 / 24) * (d_ij d_kl + d_ik d_jl + d_il d_jk) / 3 ?
    // Check trace over i=j, k=l: sum_v R^4 = 24 R^4. Meanwhile sum_{i,k} (d_ii d_kk + 2 d_ik) = 16 + 8 = 24.
    // Hence exact isotropic constant is c = R^4 (wait: sum_v v_0^4 = 3 R^4! Check at R^2=2: 12 roots with v_0=+-1 => sum = 12 = 3 * 2^2!).
    // So T_{ijkl} = R^4 * (delta_ij delta_kl + delta_ik delta_jl + delta_il delta_jk) identically!
    const expectedScale = lenSq * lenSq
    let maxIsoErr = 0
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        for (let a = 0; a < 4; a += 1) {
          for (let b = 0; b < 4; b += 1) {
            let sum = 0
            for (const v of scaledRoots) {
              sum += v[i]! * v[j]! * v[a]! * v[b]!
            }
            const iso =
              ((i === j && a === b ? 1 : 0) +
                (i === a && j === b ? 1 : 0) +
                (i === b && j === a ? 1 : 0)) *
              expectedScale
            maxIsoErr = Math.max(maxIsoErr, Math.abs(sum - iso) / expectedScale)
          }
        }
      }
    }
    scaleIsotropyRows.push({
      scaleK: k,
      lengthScaleLambdaK: Math.pow(Math.SQRT2, k),
      squaredBondLength: lenSq,
      fourthMomentMaxIsotropyError: maxIsoErr,
    })
  }

  // Exact equilateral-triangle plaquette subdivision audit under D_4 -> pi D_4 and D_4 -> 2 D_4
  const fineTriangles: [Vec4, Vec4][] = []
  for (let i = 0; i < minimalRoots.length; i += 1) {
    const u = minimalRoots[i]!
    for (let j = i + 1; j < minimalRoots.length; j += 1) {
      const w = minimalRoots[j]!
      if (Math.round(vec4Dot(u, w)) === 1) {
        fineTriangles.push([u, w])
      }
    }
  }
  // 96 unique fine D_4 equilateral triangles incident to the origin (32 per site * 3 vertices = 96)
  const wedgeNorm = (a: Vec4, b: Vec4): number => {
    let sumSq = 0
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu + 1; nu < 4; nu += 1) {
        const comp = a[mu]! * b[nu]! - a[nu]! * b[mu]!
        sumSq += comp * comp
      }
    }
    return 0.5 * Math.sqrt(sumSq)
  }

  let areaRatioMaxErr = 0
  for (const [u, w] of fineTriangles) {
    const aFine = wedgeNorm(u, w)
    const U = mat4Vec(HURWITZ_M_PI, u)
    const W = mat4Vec(HURWITZ_M_PI, w)
    const aCoarse = wedgeNorm(U, W)
    areaRatioMaxErr = Math.max(areaRatioMaxErr, Math.abs(aCoarse / aFine - 2))
  }

  // Inspect canonical coarse pi D_4 triangle (0, U, W) = M_pi(0, (1,1,0,0), (1,0,1,0))
  const u0: Vec4 = [1, 1, 0, 0]
  const w0: Vec4 = [1, 0, 1, 0]
  const U0 = mat4Vec(HURWITZ_M_PI, u0) // (0, 2, 0, 0)
  const W0 = mat4Vec(HURWITZ_M_PI, w0) // (1, 1, 1, 1)

  // Check coplanar fine D_4 vertices strictly inside or on edges of coarse triangle (0, U0, W0)
  let coplanarInteriorCount = 0
  const U0U0 = vec4Dot(U0, U0)
  const U0W0 = vec4Dot(U0, W0)
  const W0W0 = vec4Dot(W0, W0)
  const gramDet = U0U0 * W0W0 - U0W0 * U0W0
  for (let n0 = -2; n0 <= 2; n0 += 1) {
    for (let n1 = -2; n1 <= 3; n1 += 1) {
      for (let n2 = -2; n2 <= 2; n2 += 1) {
        for (let n3 = -2; n3 <= 2; n3 += 1) {
          if (((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const p: Vec4 = [n0, n1, n2, n3]
          const pU = vec4Dot(p, U0)
          const pW = vec4Dot(p, W0)
          const alpha = (W0W0 * pU - U0W0 * pW) / gramDet
          const beta = (-U0W0 * pU + U0U0 * pW) / gramDet
          // Reconstruct projection onto span(U0, W0)
          const proj: Vec4 = [
            alpha * U0[0] + beta * W0[0],
            alpha * U0[1] + beta * W0[1],
            alpha * U0[2] + beta * W0[2],
            alpha * U0[3] + beta * W0[3],
          ]
          const distOffPlaneSq = vec4NormSq(vec4Sub(p, proj))
          if (distOffPlaneSq < 1e-12 && alpha >= -1e-12 && beta >= -1e-12 && alpha + beta <= 1 + 1e-12) {
            const isVertex =
              (Math.abs(alpha) < 1e-12 && Math.abs(beta) < 1e-12) ||
              (Math.abs(alpha - 1) < 1e-12 && Math.abs(beta) < 1e-12) ||
              (Math.abs(alpha) < 1e-12 && Math.abs(beta - 1) < 1e-12)
            if (!isVertex) coplanarInteriorCount += 1
          }
        }
      }
    }
  }

  // Octahedral 6-path decomposition of every coarse pi D_4 edge (0 -> V, |V|^2 = 4)
  const findIntermediateFineVertices = (start: Vec4, end: Vec4): Vec4[] => {
    const out: Vec4[] = []
    for (const r of minimalRoots) {
      const mid = vec4Add(start, r)
      if (Math.round(vec4NormSq(vec4Sub(end, mid))) === 2) {
        out.push(mid)
      }
    }
    return out
  }
  const edge0UPaths = findIntermediateFineVertices([0, 0, 0, 0], U0)
  const edgeUWPaths = findIntermediateFineVertices(U0, W0)
  const edgeW0Paths = findIntermediateFineVertices(W0, [0, 0, 0, 0])

  let centroidMaxErr = 0
  for (const V of secondShell) {
    const mids = findIntermediateFineVertices([0, 0, 0, 0], V)
    if (mids.length !== 6) {
      centroidMaxErr = Infinity
    } else {
      const avg: Vec4 = [
        mids.reduce((s, p) => s + p[0], 0) / 6,
        mids.reduce((s, p) => s + p[1], 0) / 6,
        mids.reduce((s, p) => s + p[2], 0) / 6,
        mids.reduce((s, p) => s + p[3], 0) / 6,
      ]
      for (let mu = 0; mu < 4; mu += 1) {
        centroidMaxErr = Math.max(centroidMaxErr, Math.abs(avg[mu]! - 0.5 * V[mu]!))
      }
    }
  }

  // Common fine D_4 apexes adjacent to all 3 coarse vertices (0, U0, W0)
  const commonApexes: Vec4[] = []
  for (const r of minimalRoots) {
    if (
      Math.round(vec4NormSq(vec4Sub(r, U0))) === 2 &&
      Math.round(vec4NormSq(vec4Sub(r, W0))) === 2
    ) {
      commonApexes.push(r)
    }
  }
  // Verify 4-triangle 4D tent boundary cancellation:
  //   (0, q1, q3) + (U0, q2, q1) + (W0, q3, q2) + (q1, q2, q3)
  //   has exact algebraic boundary (0->q1->U0->q2->W0->q3->0)
  let tentBoundaryExact = false
  if (commonApexes.length === 3) {
    const q1 = commonApexes[0]!
    const q2 = commonApexes[1]!
    const q3 = commonApexes[2]!
    const tentTris: readonly (readonly [Vec4, Vec4, Vec4])[] = [
      [[0, 0, 0, 0], q1, q3],
      [U0, q2, q1],
      [W0, q3, q2],
      [q1, q2, q3],
    ]
    const allEdgesAreFineD4 = tentTris.every(
      ([a, b, c]) =>
        Math.round(vec4NormSq(vec4Sub(b, a))) === 2 &&
        Math.round(vec4NormSq(vec4Sub(c, b))) === 2 &&
        Math.round(vec4NormSq(vec4Sub(a, c))) === 2,
    )
    const edgeCounts = new Map<string, number>()
    const addEdge = (a: Vec4, b: Vec4): void => {
      const ka = vec4Key(a)
      const kb = vec4Key(b)
      if (ka < kb) {
        const key = `${ka}->${kb}`
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1)
      } else {
        const key = `${kb}->${ka}`
        edgeCounts.set(key, (edgeCounts.get(key) ?? 0) - 1)
      }
    }
    for (const [a, b, c] of tentTris) {
      addEdge(a, b)
      addEdge(b, c)
      addEdge(c, a)
    }
    // Subtract expected 6-link boundary 0->q1->U0->q2->W0->q3->0
    const bnd: readonly [Vec4, Vec4][] = [
      [[0, 0, 0, 0], q1],
      [q1, U0],
      [U0, q2],
      [q2, W0],
      [W0, q3],
      [q3, [0, 0, 0, 0]],
    ]
    for (const [a, b] of bnd) addEdge(b, a)
    let residual = 0
    for (const v of edgeCounts.values()) residual += Math.abs(v)
    tentBoundaryExact = allEdgesAreFineD4 && residual === 0
  }

  // Exact constant-Abelian-field flux test for symmetrized 6-path octahedral coarse triangle (0 -> U0 -> W0 -> 0):
  // For A_mu(x) = -(1/2) F_{mu nu} x_nu, line integral int_a^b A.dx = (1/2) sum_{mu,nu} F_{mu nu} a_mu b_nu.
  // Averaging over all 6 intermediate vertices p_m of each coarse edge yields exact coarse flux = (1/2) F(U0, W0) = 2 * Phi_fine!
  const bivectorOfPath = (verts: readonly Vec4[]): [number, number, number, number, number, number] => {
    const bv: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0]
    const pairs: readonly (readonly [number, number])[] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ]
    for (let s = 0; s < verts.length; s += 1) {
      const a = verts[s]!
      const b = verts[(s + 1) % verts.length]!
      for (let p = 0; p < 6; p += 1) {
        const [mu, nu] = pairs[p]!
        bv[p] = bv[p]! + 0.5 * (a[mu]! * b[nu]! - a[nu]! * b[mu]!)
      }
    }
    return bv
  }
  const avgSymBv: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0]
  const totalCombos = edge0UPaths.length * edgeUWPaths.length * edgeW0Paths.length
  for (const p0 of edge0UPaths) {
    for (const p1 of edgeUWPaths) {
      for (const p2 of edgeW0Paths) {
        const bv = bivectorOfPath([[0, 0, 0, 0], p0, U0, p1, W0, p2])
        for (let k = 0; k < 6; k += 1) avgSymBv[k] = avgSymBv[k]! + bv[k]! / totalCombos
      }
    }
  }
  const exactCoarseBv = bivectorOfPath([[0, 0, 0, 0], U0, W0])
  const exactFineBv = bivectorOfPath([[0, 0, 0, 0], u0, w0])
  let symFluxMaxErr = 0
  for (let k = 0; k < 6; k += 1) {
    symFluxMaxErr = Math.max(symFluxMaxErr, Math.abs(avgSymBv[k]! - exactCoarseBv[k]!))
  }
  const coarseBvNorm = Math.hypot(...avgSymBv)
  const fineBvNorm = Math.hypot(...exactFineBv)
  const coarsePiSymmetrizedConstantFluxRatio = coarseBvNorm / fineBvNorm

  // Exact 2-step pi^2 D_4 = 2 D_4 strictly planar 4-triangle subdivision of (0, 2 u0, 2 w0)
  const twoU0: Vec4 = [2 * u0[0], 2 * u0[1], 2 * u0[2], 2 * u0[3]]
  const twoW0: Vec4 = [2 * w0[0], 2 * w0[1], 2 * w0[2], 2 * w0[3]]
  const midUW: Vec4 = vec4Add(u0, w0)
  const planarSubTris: readonly (readonly [Vec4, Vec4, Vec4])[] = [
    [[0, 0, 0, 0], u0, w0],
    [u0, twoU0, midUW],
    [w0, midUW, twoW0],
    [u0, midUW, w0],
  ]
  const planarSubAllFine = planarSubTris.every(
    ([a, b, c]) =>
      isInD4(a) &&
      isInD4(b) &&
      isInD4(c) &&
      Math.round(vec4NormSq(vec4Sub(b, a))) === 2 &&
      Math.round(vec4NormSq(vec4Sub(c, b))) === 2 &&
      Math.round(vec4NormSq(vec4Sub(a, c))) === 2,
  )
  const planarAreaSum = planarSubTris.reduce(
    (s, [a, b, c]) => s + wedgeNorm(vec4Sub(b, a), vec4Sub(c, a)),
    0,
  )
  const coarse2Area = wedgeNorm(twoU0, twoW0)
  const twoStepPlanarAreaRatioExact =
    planarSubAllFine && Math.abs(planarAreaSum - coarse2Area) < 1e-14 && Math.abs(coarse2Area / wedgeNorm(u0, w0) - 4) < 1e-14

  return {
    orthogonalityErrorMtMMinus2I: orthErr,
    determinantMPi: detMPi,
    exactSimilarityFactor: Math.SQRT2,
    cliffordRotationAngleDegrees: 45,
    squareMatrixErrorMPiSqMinus2R90: sqErr,
    basisMatrixInD4IntegerExact: basisIntExact,
    basisMatrixDet: basisMatDet,
    boxD4SitesChecked,
    allMPiInD4,
    allMPiInvInHurwitzDual,
    allMPiSqInTwoD4,
    dualLatticeMatchExact,
    cosetCount: cosetMembershipChecked.size,
    cosetRepresentatives,
    cosetSimplexPairwiseNormSq,
    cosetGroupIsKleinFourZ2xZ2: kleinFourExact,
    minimalRootCount: minimalRoots.length,
    secondShellCount: secondShell.length,
    rootToSecondShellBijectionExact,
    wf4Order: wf4Doubled.length,
    wf4NormalizedByMPiCount,
    wf4OuterShortLongSwapExact,
    scaleIsotropyRows,
    exactHausdorffDimension: Math.log(4) / Math.log(Math.SQRT2),
    fineTrianglesAtOrigin: fineTriangles.length,
    coarsePiTrianglesAreaRatioExact: areaRatioMaxErr < 1e-14,
    coarsePiTriangleAreaRatioMaxError: areaRatioMaxErr,
    coarsePiCoplanarInteriorFineVertexCount: coplanarInteriorCount,
    coarsePiEdgeOctahedralFinePathCount: edge0UPaths.length,
    coarsePiEdgeCentroidMaxError: centroidMaxErr,
    coarsePiTriangleCommonApexCount: commonApexes.length,
    coarsePi4TriangleTentBoundaryExact: tentBoundaryExact,
    coarsePiSymmetrizedConstantFluxRatio,
    coarsePiSymmetrizedConstantFluxMaxError: symFluxMaxErr,
    twoStepPlanarSubdivisionFineTriangleCount: planarSubTris.length,
    twoStepPlanarAreaRatioExact,
    // N_tri(fine) * A_fine^2 / (N_tri(coarse) * A_coarse^2) = 4 * 1^2 / (1 * 2^2) = 1.000000
    fourDimensionalConformalActionRatio: (4 * 1) / (1 * 4),
  }
}

// =================================================================================================
// SECTION 2. EXACT SU(3) IRREPS, JACOBI-TRUDI CHARACTERS, AND 2D GAUSS-LEGENDRE WEYL INTEGRATION
// =================================================================================================

export interface Su3Irrep {
  readonly index: number
  readonly p: number
  readonly q: number
  readonly dimension: number
  readonly casimirC2: number
}

export interface Su3ConjugateOrbit {
  readonly orbitIndex: number
  readonly p: number
  readonly q: number
  readonly dimension: number
  readonly casimirC2: number
  readonly multiplicity: 1 | 2 // 1 if p === q (self-conjugate), 2 if p < q (represents (p,q) and (q,p))
}

export function su3Dimension(p: number, q: number): number {
  return ((p + 1) * (q + 1) * (p + q + 2)) / 2
}

export function su3CasimirC2(p: number, q: number): number {
  return (p * p + q * q + p * q + 3 * p + 3 * q) / 3
}

export function buildSu3Irreps(maxDegree: number): readonly Su3Irrep[] {
  const irreps: Su3Irrep[] = []
  for (let s = 0; s <= maxDegree; s += 1) {
    for (let p = 0; p <= s; p += 1) {
      const q = s - p
      irreps.push({
        index: irreps.length,
        p,
        q,
        dimension: su3Dimension(p, q),
        casimirC2: su3CasimirC2(p, q),
      })
    }
  }
  return irreps
}

export function buildSu3ConjugateOrbits(maxDegree: number): readonly Su3ConjugateOrbit[] {
  const orbits: Su3ConjugateOrbit[] = []
  for (let s = 0; s <= maxDegree; s += 1) {
    for (let p = 0; p <= s; p += 1) {
      const q = s - p
      if (p > q) continue
      orbits.push({
        orbitIndex: orbits.length,
        p,
        q,
        dimension: su3Dimension(p, q),
        casimirC2: su3CasimirC2(p, q),
        multiplicity: p === q ? 1 : 2,
      })
    }
  }
  return orbits
}

// Exact 1D Gauss-Legendre rule on [-1, 1] computed via Newton-Raphson on P_n(x) to < 1e-15
export interface QuadratureRule1D {
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

export function buildGaussLegendreRule1D(order: number): QuadratureRule1D {
  const nodes = new Float64Array(order)
  const weights = new Float64Array(order)
  const half = Math.floor((order + 1) / 2)

  for (let i = 0; i < half; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (order + 0.5))
    let dp = 0
    for (let iter = 0; iter < 30; iter += 1) {
      let p0 = 1
      let p1 = x
      for (let k = 2; k <= order; k += 1) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (order * (x * p1 - p0)) / (x * x - 1)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2 / ((1 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[order - 1 - i] = x
    weights[i] = w
    weights[order - 1 - i] = w
  }
  return { nodes, weights }
}

// Composite Gauss-Legendre rule over a list of contiguous intervals [breaks[k], breaks[k+1]]
export function buildCompositeGaussLegendre1D(
  breaks: readonly number[],
  orders: readonly number[],
): QuadratureRule1D {
  let total = 0
  for (const ord of orders) total += ord
  const nodes = new Float64Array(total)
  const weights = new Float64Array(total)
  let offset = 0
  for (let seg = 0; seg < orders.length; seg += 1) {
    const a = breaks[seg]!
    const b = breaks[seg + 1]!
    const mid = 0.5 * (a + b)
    const halfLen = 0.5 * (b - a)
    const base = buildGaussLegendreRule1D(orders[seg]!)
    for (let i = 0; i < orders[seg]!; i += 1) {
      nodes[offset + i] = mid + halfLen * base.nodes[i]!
      weights[offset + i] = halfLen * base.weights[i]!
    }
    offset += orders[seg]!
  }
  return { nodes, weights }
}

// Exact SU(3) Haar Vandermonde density |Delta(e^{i theta})|^2 / (6 (2 pi)^2)
export function su3HaarDensity(theta1: number, theta2: number): number {
  const s1 = Math.sin(0.5 * (theta1 - theta2))
  const s2 = Math.sin(0.5 * (theta1 + 2 * theta2))
  const s3 = Math.sin(0.5 * (2 * theta1 + theta2))
  const vSq = 64 * s1 * s1 * s2 * s2 * s3 * s3
  return vSq / (6 * 4 * Math.PI * Math.PI)
}

// Exact complete homogeneous symmetric polynomials h_k(z1, z2, z3) for z1 z2 z3 = 1 via
// h_k = e1 * h_{k-1} - e1^* * h_{k-2} + h_{k-3}, zero 0/0 denominator singularity at all (theta1, theta2)!
export function evaluateCompleteHomogeneousSu3(
  theta1: number,
  theta2: number,
  maxK: number,
  reOut: Float64Array,
  imOut: Float64Array,
): void {
  const theta3 = -(theta1 + theta2)
  const e1Re = Math.cos(theta1) + Math.cos(theta2) + Math.cos(theta3)
  const e1Im = Math.sin(theta1) + Math.sin(theta2) + Math.sin(theta3)
  // e2 = e1^* because z1 z2 z3 = 1
  const e2Re = e1Re
  const e2Im = -e1Im

  reOut[0] = 1
  imOut[0] = 0
  if (maxK >= 1) {
    reOut[1] = e1Re
    imOut[1] = e1Im
  }
  if (maxK >= 2) {
    // h2 = e1 * h1 - e2 * h0
    reOut[2] = e1Re * e1Re - e1Im * e1Im - e2Re
    imOut[2] = 2 * e1Re * e1Im - e2Im
  }
  for (let k = 3; k <= maxK; k += 1) {
    const r1 = reOut[k - 1]!
    const i1 = imOut[k - 1]!
    const r2 = reOut[k - 2]!
    const i2 = imOut[k - 2]!
    const r3 = reOut[k - 3]!
    const i3 = imOut[k - 3]!
    reOut[k] = e1Re * r1 - e1Im * i1 - (e2Re * r2 - e2Im * i2) + r3
    imOut[k] = e1Re * i1 + e1Im * r1 - (e2Re * i2 + e2Im * r2) + i3
  }
}

// Exact SU(3) character chi_{p,q} = h_{p+q} h_q - h_{p+q+1} h_{q-1}
export function evaluateSu3CharacterFromH(
  p: number,
  q: number,
  hRe: Float64Array,
  hIm: Float64Array,
): readonly [number, number] {
  const s = p + q
  const aRe = hRe[s]!
  const aIm = hIm[s]!
  const bRe = hRe[q]!
  const bIm = hIm[q]!
  let re = aRe * bRe - aIm * bIm
  let im = aRe * bIm + aIm * bRe
  if (q > 0) {
    const cRe = hRe[s + 1]!
    const cIm = hIm[s + 1]!
    const dRe = hRe[q - 1]!
    const dIm = hIm[q - 1]!
    re -= cRe * dRe - cIm * dIm
    im -= cRe * dIm + cIm * dRe
  }
  return [re, im]
}

// Direct 3x3 Weyl alternating determinant ratio A_{p,q}(z) / A_{0,0}(z) for independent cross-check
export function evaluateSu3CharacterWeylDet(
  p: number,
  q: number,
  theta1: number,
  theta2: number,
): readonly [number, number] {
  const th = [theta1, theta2, -(theta1 + theta2)]
  const altDet = (m1: number, m2: number): readonly [number, number] => {
    // det([[z_i^m1, z_i^m2, 1]]) = sum_{cyc} (z_a^m1 z_b^m2 - z_b^m1 z_a^m2)
    let re = 0
    let im = 0
    const pairs: readonly (readonly [number, number])[] = [
      [0, 1],
      [1, 2],
      [2, 0],
    ]
    for (const [a, b] of pairs) {
      const angPos = m1 * th[a]! + m2 * th[b]!
      const angNeg = m1 * th[b]! + m2 * th[a]!
      re += Math.cos(angPos) - Math.cos(angNeg)
      im += Math.sin(angPos) - Math.sin(angNeg)
    }
    return [re, im]
  }
  const [nRe, nIm] = altDet(p + q + 2, q + 1)
  const [dRe, dIm] = altDet(2, 1)
  const denom = dRe * dRe + dIm * dIm
  return [(nRe * dRe + nIm * dIm) / denom, (nIm * dRe - nRe * dIm) / denom]
}

// =================================================================================================
// PRECOMPUTED SYMMETRIC 2D GAUSS-LEGENDRE TORUS CONTEXT FOR FAST EXACT SU(3) RG
// =================================================================================================

export interface Su3RgContext {
  readonly maxDegree: number
  readonly gridNodesPerAxis: number
  readonly uniquePointCount: number
  readonly orbits: readonly Su3ConjugateOrbit[]
  readonly indexFund10: number
  readonly indexAdj11: number
  readonly indexSym20: number
  readonly weightsHaar: Float64Array // w_i * w_j * symMult * haarDensity(th_i, th_j)
  readonly oneMinusThirdReTr: Float64Array // 1 - (1/3) Re Tr U
  readonly chiReTable: Float64Array // flat [orbitIdx * uniquePointCount + pt]
  readonly scratchDecCoeff: Float64Array
  readonly scratchFDec: Float64Array
  readonly scratchWeightedG: Float64Array
}

export function buildSu3RgContext(
  maxDegree: number,
  panelOrders: readonly [number, number, number, number] = [20, 22, 22, 20],
  innerBreak = Math.PI / 2,
): Su3RgContext {
  // Panel orders must be symmetric ([a, b, b, a]) so nodes satisfy t[n1 - 1 - k] = -t[k] exactly,
  // enabling exact 4-fold (t1 <-> t2) x (t -> -t) folding with zero approximation.
  const rule1D = buildCompositeGaussLegendre1D(
    [-Math.PI, -innerBreak, 0, innerBreak, Math.PI],
    panelOrders,
  )
  const n1 = rule1D.nodes.length
  if ((n1 & 1) !== 0 || panelOrders[0] !== panelOrders[3] || panelOrders[1] !== panelOrders[2]) {
    throw new Error(`Symmetric 4-fold torus quadrature requires even n1 and symmetric panels`)
  }
  const halfN = n1 / 2
  // Pairs (i, j) with 0 <= i <= j < n1 and i + j <= n1 - 1:
  // count = sum_{i=0}^{halfN-1} (n1 - 2i) = halfN * (halfN + 1)
  const uniquePointCount = halfN * (halfN + 1)
  const orbits = buildSu3ConjugateOrbits(maxDegree)
  const nOrbits = orbits.length

  const weightsHaar = new Float64Array(uniquePointCount)
  const oneMinusThirdReTr = new Float64Array(uniquePointCount)
  const chiReTable = new Float64Array(nOrbits * uniquePointCount)

  const hRe = new Float64Array(maxDegree + 2)
  const hIm = new Float64Array(maxDegree + 2)

  let pt = 0
  for (let i = 0; i < halfN; i += 1) {
    const t1 = rule1D.nodes[i]!
    const w1 = rule1D.weights[i]!
    const jMax = n1 - 1 - i
    for (let j = i; j <= jMax; j += 1) {
      const t2 = rule1D.nodes[j]!
      const w2 = rule1D.weights[j]!
      const symMult = i === j || j === jMax ? 2 : 4
      weightsHaar[pt] = w1 * w2 * symMult * su3HaarDensity(t1, t2)
      const s1 = Math.sin(0.5 * t1)
      const s2 = Math.sin(0.5 * t2)
      const s3 = Math.sin(0.5 * (t1 + t2))
      oneMinusThirdReTr[pt] = (2 / 3) * (s1 * s1 + s2 * s2 + s3 * s3)

      evaluateCompleteHomogeneousSu3(t1, t2, maxDegree + 1, hRe, hIm)
      for (let o = 0; o < nOrbits; o += 1) {
        const orb = orbits[o]!
        const [re] = evaluateSu3CharacterFromH(orb.p, orb.q, hRe, hIm)
        chiReTable[o * uniquePointCount + pt] = re
      }
      pt += 1
    }
  }

  let indexFund10 = -1
  let indexAdj11 = -1
  let indexSym20 = -1
  for (const orb of orbits) {
    if (orb.p === 0 && orb.q === 1) indexFund10 = orb.orbitIndex
    if (orb.p === 1 && orb.q === 1) indexAdj11 = orb.orbitIndex
    if (orb.p === 0 && orb.q === 2) indexSym20 = orb.orbitIndex
  }
  if (indexFund10 < 0 || indexAdj11 < 0 || indexSym20 < 0) {
    throw new Error('Su3RgContext requires maxDegree >= 2')
  }

  return {
    maxDegree,
    gridNodesPerAxis: n1,
    uniquePointCount,
    orbits,
    indexFund10,
    indexAdj11,
    indexSym20,
    weightsHaar,
    oneMinusThirdReTr,
    chiReTable,
    scratchDecCoeff: new Float64Array(nOrbits),
    scratchFDec: new Float64Array(uniquePointCount),
    scratchWeightedG: new Float64Array(uniquePointCount),
  }
}

// Compute exact shifted Wilson character coefficients c_r(beta) * e^-beta and normalized a_r(beta) = c_r / c_0
export interface WilsonCharacterExpansion {
  readonly beta: number
  readonly c0Shifted: number // c_{0,0}(beta) * exp(-beta)
  readonly aOrbits: Float64Array // normalized a_r = c_r / c_0 (a_0 = 1)
  readonly parsevalSum: number // sum_{p,q} d_{p,q}^2 a_{p,q}^2
}

export function computeWilsonCharacterOrbits(
  beta: number,
  ctx: Su3RgContext,
): WilsonCharacterExpansion {
  const nPts = ctx.uniquePointCount
  const nOrbits = ctx.orbits.length
  const weightedBoltzmann = new Float64Array(nPts)
  let c0Shifted = 0
  for (let pt = 0; pt < nPts; pt += 1) {
    const val = ctx.weightsHaar[pt]! * Math.exp(-beta * ctx.oneMinusThirdReTr[pt]!)
    weightedBoltzmann[pt] = val
    c0Shifted += val
  }

  const aOrbits = new Float64Array(nOrbits)
  aOrbits[0] = 1
  let parsevalSum = 1
  for (let o = 1; o < nOrbits; o += 1) {
    const orb = ctx.orbits[o]!
    const rowOff = o * nPts
    let sum = 0
    for (let pt = 0; pt < nPts; pt += 1) {
      sum += weightedBoltzmann[pt]! * ctx.chiReTable[rowOff + pt]!
    }
    const aVal = sum / (orb.dimension * c0Shifted)
    aOrbits[o] = aVal
    parsevalSum += orb.multiplicity * orb.dimension * orb.dimension * aVal * aVal
  }
  return { beta, c0Shifted, aOrbits, parsevalSum }
}

// Peak-focused 2D Gauss-Legendre integral for ultra-high-beta asymptotic verification (beta up to 10^5+)
export function computeHighBetaOneMinusArExact(
  beta: number,
  irreps: readonly Su3Irrep[],
  order1D = 48,
): Float64Array {
  // Outside |theta| > delta = min(pi, 12.5 / sqrt(beta)), min exponent along (t1, -t1/2) is
  // (1/4) * 12.5^2 = 39.06 -> exp(-39.06) < 1.1e-17!
  const delta = Math.min(Math.PI, 12.5 / Math.sqrt(beta))
  const rule = buildCompositeGaussLegendre1D([-delta, delta], [order1D])
  const n1 = rule.nodes.length
  const maxDeg = irreps.reduce((m, r) => Math.max(m, r.p + r.q), 0)
  const hRe = new Float64Array(maxDeg + 2)
  const hIm = new Float64Array(maxDeg + 2)
  const num = new Float64Array(irreps.length)
  let denom = 0

  for (let i = 0; i < n1; i += 1) {
    const t1 = rule.nodes[i]!
    const w1 = rule.weights[i]!
    for (let j = i; j < n1; j += 1) {
      const t2 = rule.nodes[j]!
      const w2 = rule.weights[j]!
      const symMult = i === j ? 1 : 2
      const s1 = Math.sin(0.5 * t1)
      const s2 = Math.sin(0.5 * t2)
      const s3 = Math.sin(0.5 * (t1 + t2))
      const oneMinusP = (2 / 3) * (s1 * s1 + s2 * s2 + s3 * s3)
      const w = w1 * w2 * symMult * su3HaarDensity(t1, t2) * Math.exp(-beta * oneMinusP)
      denom += w
      evaluateCompleteHomogeneousSu3(t1, t2, maxDeg + 1, hRe, hIm)
      for (let idx = 0; idx < irreps.length; idx += 1) {
        const ir = irreps[idx]!
        const [re] = evaluateSu3CharacterFromH(ir.p, ir.q, hRe, hIm)
        num[idx] = num[idx]! + w * (1 - re / ir.dimension)
      }
    }
  }
  const out = new Float64Array(irreps.length)
  for (let idx = 0; idx < irreps.length; idx += 1) {
    out[idx] = num[idx]! / denom
  }
  return out
}

export interface CharacterEngineAudit {
  readonly irrepCountUpTo10: number
  readonly haarVolumeError: number
  readonly maxJacobiTrudiVsWeylDetError: number
  readonly maxOrthonormalityErrorUpTo10: number
  readonly maxImaginaryPartError: number
  readonly maxConjugateSymmetryError: number
  readonly parsevalRows: readonly {
    readonly beta: number
    readonly maxDegree: number
    readonly sumDrSqArSq: number
    readonly exactC02BetaOverC0Sq: number
    readonly relativeError: number
  }[]
  readonly weakCouplingMaxRichardsonErrorUpTo10: number
  readonly weakCouplingSampleRows: readonly {
    readonly p: number
    readonly q: number
    readonly dimension: number
    readonly casimirC2: number
    readonly exactSlopeThreeC2: number
    readonly measuredSlopeBeta19200: number
    readonly richardsonExtrapolatedSlope: number
    readonly richardsonError: number
    readonly twoReTrSlopeThreeHalfC2: number
  }[]
}

export function runSu3CharacterEngineAudit(): CharacterEngineAudit {
  const irreps10 = buildSu3Irreps(10)
  // 1. Cross-check Jacobi-Trudi vs exact 3x3 Weyl determinant across generic torus points
  const testAngles: readonly (readonly [number, number])[] = [
    [0.37, -1.13],
    [1.42, 0.89],
    [-2.11, 0.64],
    [0.19, 2.53],
  ]
  const hRe = new Float64Array(12)
  const hIm = new Float64Array(12)
  let maxJtVsWeyl = 0
  for (const [t1, t2] of testAngles) {
    evaluateCompleteHomogeneousSu3(t1, t2, 11, hRe, hIm)
    for (const ir of irreps10) {
      const [jtR, jtI] = evaluateSu3CharacterFromH(ir.p, ir.q, hRe, hIm)
      const [wR, wI] = evaluateSu3CharacterWeylDet(ir.p, ir.q, t1, t2)
      maxJtVsWeyl = Math.max(maxJtVsWeyl, Math.hypot(jtR - wR, jtI - wI))
    }
  }

  // 2. Full unsymmetrized 2D composite Gauss-Legendre rule on [-pi, 0] U [0, pi] (34+34 = 68 nodes/axis)
  //    resolves trig frequencies up to k = 24 (|chi_{10,0}|^2 * |Delta|^2) to < 1e-14 everywhere.
  //    Verify Haar volume, full 66x66 Peter-Weyl orthonormality, Im(c_{p,q}) = 0, and c_{p,q} = c_{q,p}.
  const ruleOrtho = buildCompositeGaussLegendre1D([-Math.PI, 0, Math.PI], [34, 34])
  const n1 = ruleOrtho.nodes.length
  const nPtsFull = n1 * n1
  const nIrr = irreps10.length
  const chiReFull = new Float64Array(nIrr * nPtsFull)
  const chiImFull = new Float64Array(nIrr * nPtsFull)
  const wFull = new Float64Array(nPtsFull)
  const wBeta2 = new Float64Array(nPtsFull)

  let haarVol = 0
  let pIdx = 0
  for (let i = 0; i < n1; i += 1) {
    const t1 = ruleOrtho.nodes[i]!
    const wi = ruleOrtho.weights[i]!
    for (let j = 0; j < n1; j += 1) {
      const t2 = ruleOrtho.nodes[j]!
      const wj = ruleOrtho.weights[j]!
      const w = wi * wj * su3HaarDensity(t1, t2)
      wFull[pIdx] = w
      haarVol += w
      const s1 = Math.sin(0.5 * t1)
      const s2 = Math.sin(0.5 * t2)
      const s3 = Math.sin(0.5 * (t1 + t2))
      const oneMinusP = (2 / 3) * (s1 * s1 + s2 * s2 + s3 * s3)
      wBeta2[pIdx] = w * Math.exp(-2.0 * oneMinusP)

      evaluateCompleteHomogeneousSu3(t1, t2, 11, hRe, hIm)
      for (let r = 0; r < nIrr; r += 1) {
        const ir = irreps10[r]!
        const [re, im] = evaluateSu3CharacterFromH(ir.p, ir.q, hRe, hIm)
        chiReFull[r * nPtsFull + pIdx] = re
        chiImFull[r * nPtsFull + pIdx] = im
      }
      pIdx += 1
    }
  }

  let maxOrthoErr = 0
  for (let r1 = 0; r1 < nIrr; r1 += 1) {
    const off1 = r1 * nPtsFull
    for (let r2 = r1; r2 < nIrr; r2 += 1) {
      const off2 = r2 * nPtsFull
      let reSum = 0
      let imSum = 0
      for (let pt = 0; pt < nPtsFull; pt += 1) {
        const w = wFull[pt]!
        const aR = chiReFull[off1 + pt]!
        const aI = chiImFull[off1 + pt]!
        const bR = chiReFull[off2 + pt]!
        const bI = chiImFull[off2 + pt]!
        reSum += w * (aR * bR + aI * bI)
        imSum += w * (aR * bI - aI * bR)
      }
      const target = r1 === r2 ? 1 : 0
      maxOrthoErr = Math.max(maxOrthoErr, Math.hypot(reSum - target, imSum))
    }
  }

  // Check imaginary parts and conjugate symmetry c_{p,q} = c_{q,p} at beta = 2.0
  const cReMap = new Map<string, number>()
  let maxImagErr = 0
  for (let r = 0; r < nIrr; r += 1) {
    const ir = irreps10[r]!
    const off = r * nPtsFull
    let reSum = 0
    let imSum = 0
    for (let pt = 0; pt < nPtsFull; pt += 1) {
      reSum += wBeta2[pt]! * chiReFull[off + pt]!
      imSum += -wBeta2[pt]! * chiImFull[off + pt]!
    }
    cReMap.set(`${ir.p},${ir.q}`, reSum / ir.dimension)
    maxImagErr = Math.max(maxImagErr, Math.abs(imSum / ir.dimension))
  }
  let maxConjErr = 0
  for (const ir of irreps10) {
    const a = cReMap.get(`${ir.p},${ir.q}`)!
    const b = cReMap.get(`${ir.q},${ir.p}`)!
    maxConjErr = Math.max(maxConjErr, Math.abs(a - b))
  }

  // 3. Exact Parseval identity sum d_r^2 (c_r/c_0)^2 = c_0(2 beta) / c_0(beta)^2
  const ctx10 = buildSu3RgContext(10, [16, 16, 16, 16], Math.PI / 2)
  const ctx20 = buildSu3RgContext(20, [22, 22, 22, 22], Math.PI / 2)
  const parsevalConfigs: readonly { readonly beta: number; readonly ctx: Su3RgContext }[] = [
    { beta: 1.0, ctx: ctx10 },
    { beta: 3.0, ctx: ctx10 },
    { beta: 6.0, ctx: ctx10 },
    { beta: 6.0, ctx: ctx20 },
    { beta: 10.0, ctx: ctx20 },
  ]
  const parsevalRows = parsevalConfigs.map(({ beta, ctx }) => {
    const exp1 = computeWilsonCharacterOrbits(beta, ctx)
    const exp2 = computeWilsonCharacterOrbits(2 * beta, ctx)
    // Remember c0Shifted(beta) = c_0(beta) * e^-beta, so c0Shifted(2 beta) / c0Shifted(beta)^2 = c_0(2 beta) / c_0(beta)^2 identically!
    const exactRatio = exp2.c0Shifted / (exp1.c0Shifted * exp1.c0Shifted)
    const relErr = Math.abs(exp1.parsevalSum - exactRatio) / exactRatio
    return {
      beta,
      maxDegree: ctx.maxDegree,
      sumDrSqArSq: exp1.parsevalSum,
      exactC02BetaOverC0Sq: exactRatio,
      relativeError: relErr,
    }
  })

  // 4. Exact weak-coupling asymptotics for ALL 66 irreps p + q <= 10:
  //    c_{p,q}(beta) / c_{0,0}(beta) = 1 - (3 / beta) C_2(p, q) + O(beta^-2)
  //    Verify lim_{beta->inf} beta * (1 - c_r/c_0) = 3 C_2(p, q) via 5-point Richardson extrapolation
  //    at beta in {1600, 3200, 6400, 12800, 25600} (eliminating O(beta^-1)..O(beta^-4) terms!)
  const betasRich = [1200, 2400, 4800, 9600, 19200] as const
  const fVals = betasRich.map((b) => {
    const d = computeHighBetaOneMinusArExact(b, irreps10, 48)
    const scaled = new Float64Array(irreps10.length)
    for (let i = 0; i < irreps10.length; i += 1) scaled[i] = b * d[i]!
    return scaled
  })

  let maxRichRelErr = 0
  const sampleTargets = new Set(['0,0', '1,0', '0,1', '1,1', '2,0', '2,1', '3,0', '2,2', '5,5', '10,0'])
  const sampleRows: {
    readonly p: number
    readonly q: number
    readonly dimension: number
    readonly casimirC2: number
    readonly exactSlopeThreeC2: number
    readonly measuredSlopeBeta19200: number
    readonly richardsonExtrapolatedSlope: number
    readonly richardsonError: number
    readonly twoReTrSlopeThreeHalfC2: number
  }[] = []

  for (let idx = 0; idx < irreps10.length; idx += 1) {
    const ir = irreps10[idx]!
    // 5-point Richardson extrapolation in h = 1/beta with step ratio 2:
    const r0 = [fVals[0]![idx]!, fVals[1]![idx]!, fVals[2]![idx]!, fVals[3]![idx]!, fVals[4]![idx]!]
    const r1 = [
      2 * r0[1]! - r0[0]!,
      2 * r0[2]! - r0[1]!,
      2 * r0[3]! - r0[2]!,
      2 * r0[4]! - r0[3]!,
    ]
    const r2 = [
      (4 * r1[1]! - r1[0]!) / 3,
      (4 * r1[2]! - r1[1]!) / 3,
      (4 * r1[3]! - r1[2]!) / 3,
    ]
    const r3 = [(8 * r2[1]! - r2[0]!) / 7, (8 * r2[2]! - r2[1]!) / 7]
    const r4 = (16 * r3[1]! - r3[0]!) / 15
    const exactSlope = 3 * ir.casimirC2
    const err = Math.abs(r4 - exactSlope)
    const relErr = exactSlope > 0 ? err / exactSlope : err
    maxRichRelErr = Math.max(maxRichRelErr, relErr)
    if (sampleTargets.has(`${ir.p},${ir.q}`)) {
      sampleRows.push({
        p: ir.p,
        q: ir.q,
        dimension: ir.dimension,
        casimirC2: ir.casimirC2,
        exactSlopeThreeC2: exactSlope,
        measuredSlopeBeta19200: r0[4]!,
        richardsonExtrapolatedSlope: r4,
        richardsonError: relErr,
        twoReTrSlopeThreeHalfC2: 1.5 * ir.casimirC2,
      })
    }
  }

  return {
    irrepCountUpTo10: irreps10.length,
    haarVolumeError: Math.abs(haarVol - 1),
    maxJacobiTrudiVsWeylDetError: maxJtVsWeyl,
    maxOrthonormalityErrorUpTo10: maxOrthoErr,
    maxImaginaryPartError: maxImagErr,
    maxConjugateSymmetryError: maxConjErr,
    parsevalRows,
    weakCouplingMaxRichardsonErrorUpTo10: maxRichRelErr,
    weakCouplingSampleRows: sampleRows,
  }
}

// =================================================================================================
// SECTION 3. EXACT HIERARCHICAL MIGDAL-KADANOFF / TOMBOULIS-YAFFE SU(3) RG ENGINE
// =================================================================================================

export interface RgStepResult {
  readonly aOrbitsNext: Float64Array
  readonly minNormalizedFDecimated: number // monitors truncation floor (should stay >= -1e-11)
  readonly fundA10: number
  readonly adjA11: number
  readonly symA20: number
}

// Exact Kadanoff / Tomboulis-Yaffe hierarchical SU(3) RG step:
//   1. Decimation (b_area plaquettes): F_dec(U) = sum_r d_r (a_r)^{b_area} chi_r(U)
//   2. Bond-moving (b_bond copies)   : F_new(U) proportional to (F_dec(U) / F_dec(I))^{b_bond}
//   3. Exact Weyl projection onto all SU(3) irreps (p, q) with p + q <= maxDegree.
export function stepHierarchicalSu3Rg(
  aOrbits: Float64Array,
  bArea: number,
  bBond: number,
  ctx: Su3RgContext,
): RgStepResult {
  const nPts = ctx.uniquePointCount
  const nOrbits = ctx.orbits.length

  // Precompute decimated weights coeff[o] = mult_o * d_o * a_o^{b_area} and exact peak F_dec(I)
  // Note: bArea is an integer (2 or 4), so a_o^{bArea} is exact for all real a_o (including tiny
  // negative high-irrep coefficients that appear for non-integer b_bond like 2 sqrt(2)).
  const decCoeff = ctx.scratchDecCoeff
  let peakAtIdentity = 0
  const bAreaIsInt = Number.isInteger(bArea)
  for (let o = 0; o < nOrbits; o += 1) {
    const orb = ctx.orbits[o]!
    const aVal = aOrbits[o]!
    const aPow = bAreaIsInt
      ? Math.pow(aVal, bArea)
      : aVal > 0
        ? Math.pow(aVal, bArea)
        : 0
    const c = orb.multiplicity * orb.dimension * aPow
    decCoeff[o] = c
    peakAtIdentity += c * orb.dimension
  }
  const invPeak = 1 / peakAtIdentity

  // Evaluate F_dec(U) / F_dec(I) across all unique symmetric torus points
  const fDec = ctx.scratchFDec
  fDec.fill(0)
  for (let o = 0; o < nOrbits; o += 1) {
    const c = decCoeff[o]!
    if (c === 0) continue
    const rowOff = o * nPts
    for (let pt = 0; pt < nPts; pt += 1) {
      fDec[pt] = fDec[pt]! + c * ctx.chiReTable[rowOff + pt]!
    }
  }

  let minNormalizedF = Infinity
  const weightedG = ctx.scratchWeightedG
  let c0New = 0
  for (let pt = 0; pt < nPts; pt += 1) {
    const fNorm = fDec[pt]! * invPeak
    if (fNorm < minNormalizedF) minNormalizedF = fNorm
    const gVal = fNorm > 1e-300 ? Math.pow(fNorm, bBond) : 0
    const wg = ctx.weightsHaar[pt]! * gVal
    weightedG[pt] = wg
    c0New += wg
  }

  const aOrbitsNext = new Float64Array(nOrbits)
  aOrbitsNext[0] = 1
  for (let o = 1; o < nOrbits; o += 1) {
    const orb = ctx.orbits[o]!
    const rowOff = o * nPts
    let sum = 0
    for (let pt = 0; pt < nPts; pt += 1) {
      sum += weightedG[pt]! * ctx.chiReTable[rowOff + pt]!
    }
    aOrbitsNext[o] = sum / (orb.dimension * c0New)
  }

  return {
    aOrbitsNext,
    minNormalizedFDecimated: minNormalizedF,
    fundA10: aOrbitsNext[ctx.indexFund10]!,
    adjA11: aOrbitsNext[ctx.indexAdj11]!,
    symA20: aOrbitsNext[ctx.indexSym20]!,
  }
}

// Compute exact single-plaquette Wilson fundamental ratio a_{1,0}^W(beta)
export function wilsonFundamentalA10(beta: number, ctx: Su3RgContext): number {
  if (beta <= 0) return 0
  const nPts = ctx.uniquePointCount
  const fundOff = ctx.indexFund10 * nPts
  let c0 = 0
  let c1 = 0
  for (let pt = 0; pt < nPts; pt += 1) {
    const w = ctx.weightsHaar[pt]! * Math.exp(-beta * ctx.oneMinusThirdReTr[pt]!)
    c0 += w
    c1 += w * ctx.chiReTable[fundOff + pt]!
  }
  return c1 / (3 * c0)
}

// Invert a_{1,0}^W(beta) = targetA10 to < 1e-12 via bracketed bisection
export function invertWilsonFundamentalCoupling(targetA10: number, ctx: Su3RgContext): number {
  if (targetA10 <= 0) return 0
  if (targetA10 >= 1 - 1e-12) return 4 / (1 - targetA10)
  let lo = 0
  let hi = Math.max(10, 8 / Math.max(1e-6, 1 - targetA10))
  while (wilsonFundamentalA10(hi, ctx) < targetA10 && hi < 5000) {
    lo = hi
    hi *= 2
  }
  for (let iter = 0; iter < 72; iter += 1) {
    const mid = 0.5 * (lo + hi)
    const val = wilsonFundamentalA10(mid, ctx)
    if (val < targetA10) lo = mid
    else hi = mid
    if (hi - lo < 1e-14 * Math.max(1, mid)) break
  }
  return 0.5 * (lo + hi)
}

export function heatKernelEffectiveBeta(fundA10: number): number {
  if (fundA10 <= 0) return 0
  if (fundA10 >= 1) return Infinity
  return 4 / -Math.log(fundA10)
}

// =================================================================================================
// TEST 2A. 4D FRACTAL D_4 (lambda = sqrt(2), b = 2) VS 4D Z^4 (lambda = 2, b = 4)
// =================================================================================================

export interface FourDRgScanRow {
  readonly beta: number
  readonly d4BetaNextWilson: number
  readonly d4DeltaBetaWilson: number
  readonly d4SlopeOverLnLambda: number
  readonly d4DeltaBetaHeatKernel: number
  readonly z4BetaNextWilson: number
  readonly z4DeltaBetaWilson: number
  readonly z4SlopeOverLnLambda: number
  readonly z4DeltaBetaHeatKernel: number
}

export interface FourDRgFlowStep {
  readonly stepN: number
  readonly scaleRatioLambdaN: number
  readonly fundA10: number
  readonly adjA11: number
  readonly betaEffectiveWilson: number
  readonly betaEffectiveHeatKernel: number
  readonly deltaBetaWilsonFromPrev: number | null
  readonly deltaBetaHeatKernelFromPrev: number | null
  readonly minNormalizedF: number
}

export interface FourDAsymptoticFreedomAudit {
  readonly scanRows: readonly FourDRgScanRow[]
  readonly d4StrictlyConfiningEverywhere: boolean
  readonly z4StrictlyConfiningEverywhere: boolean
  readonly d4TrajectoryFromBeta22: readonly FourDRgFlowStep[]
  readonly z4TrajectoryFromBeta22: readonly FourDRgFlowStep[]
  readonly d4AsymptoticDeltaBetaHk: number // exact analytical -3/4 = -0.75
  readonly z4AsymptoticDeltaBetaHk: number // exact analytical -9/4 = -2.25
  readonly d4MeasuredDeltaBetaHkAtBeta22: number
  readonly z4MeasuredDeltaBetaHkAtBeta22: number
  readonly d4MeasuredSlopeOverLnLambda: number
  readonly z4MeasuredSlopeOverLnLambda: number
  readonly d4ExactMkSlopeOverLnLambda: number // -3 / (2 ln 2) = -2.16404256
  readonly z4ExactMkSlopeOverLnLambda: number // -9 / (4 ln 2) = -3.24606384
  readonly mkContinuumLimitRatioToExactSu3: number // 2 pi^2 / 11 = 1.79447...
  readonly d4DiscretizationOvershootVsMkCont: number // 1 / ln(2) = 1.442695...
  readonly z4DiscretizationOvershootVsMkCont: number // 3 / (2 ln 2) = 2.16404...
  readonly d4ImprovementFactorOverZ4: number // exact 1.500000
}

export function runFourDAsymptoticFreedomAudit(ctx: Su3RgContext): FourDAsymptoticFreedomAudit {
  const scanBetas = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]
  const lnSqrt2 = 0.5 * Math.LN2
  const ln2 = Math.LN2

  const scanRows: FourDRgScanRow[] = []
  let d4Strict = true
  let z4Strict = true

  for (const beta of scanBetas) {
    const start = computeWilsonCharacterOrbits(beta, ctx)
    const hkStart = heatKernelEffectiveBeta(start.aOrbits[ctx.indexFund10]!)

    const stepD4 = stepHierarchicalSu3Rg(start.aOrbits, 2, 2, ctx)
    const bNextD4 = invertWilsonFundamentalCoupling(stepD4.fundA10, ctx)
    const hkNextD4 = heatKernelEffectiveBeta(stepD4.fundA10)

    const stepZ4 = stepHierarchicalSu3Rg(start.aOrbits, 4, 4, ctx)
    const bNextZ4 = invertWilsonFundamentalCoupling(stepZ4.fundA10, ctx)
    const hkNextZ4 = heatKernelEffectiveBeta(stepZ4.fundA10)

    if (!(bNextD4 < beta)) d4Strict = false
    if (!(bNextZ4 < beta)) z4Strict = false

    scanRows.push({
      beta,
      d4BetaNextWilson: bNextD4,
      d4DeltaBetaWilson: bNextD4 - beta,
      d4SlopeOverLnLambda: (bNextD4 - beta) / lnSqrt2,
      d4DeltaBetaHeatKernel: hkNextD4 - hkStart,
      z4BetaNextWilson: bNextZ4,
      z4DeltaBetaWilson: bNextZ4 - beta,
      z4SlopeOverLnLambda: (bNextZ4 - beta) / ln2,
      z4DeltaBetaHeatKernel: hkNextZ4 - hkStart,
    })
  }

  // Exact multi-step functional RG trajectories from beta_0 = 22 down to deep confinement
  const runFlow = (bArea: number, bBond: number, lambda: number, maxSteps: number): FourDRgFlowStep[] => {
    const init = computeWilsonCharacterOrbits(22.0, ctx)
    let curA = init.aOrbits
    const steps: FourDRgFlowStep[] = [
      {
        stepN: 0,
        scaleRatioLambdaN: 1,
        fundA10: curA[ctx.indexFund10]!,
        adjA11: curA[ctx.indexAdj11]!,
        betaEffectiveWilson: 22.0,
        betaEffectiveHeatKernel: heatKernelEffectiveBeta(curA[ctx.indexFund10]!),
        deltaBetaWilsonFromPrev: null,
        deltaBetaHeatKernelFromPrev: null,
        minNormalizedF: 0,
      },
    ]
    for (let n = 1; n <= maxSteps; n += 1) {
      const prev = steps[n - 1]!
      const res = stepHierarchicalSu3Rg(curA, bArea, bBond, ctx)
      curA = res.aOrbitsNext
      const bW = invertWilsonFundamentalCoupling(res.fundA10, ctx)
      const bHk = heatKernelEffectiveBeta(res.fundA10)
      steps.push({
        stepN: n,
        scaleRatioLambdaN: Math.pow(lambda, n),
        fundA10: res.fundA10,
        adjA11: res.adjA11,
        betaEffectiveWilson: bW,
        betaEffectiveHeatKernel: bHk,
        deltaBetaWilsonFromPrev: bW - prev.betaEffectiveWilson,
        deltaBetaHeatKernelFromPrev: bHk - prev.betaEffectiveHeatKernel,
        minNormalizedF: res.minNormalizedFDecimated,
      })
      if (res.fundA10 < 1e-6) break
    }
    return steps
  }

  const d4Traj = runFlow(2, 2, Math.SQRT2, 36)
  const z4Traj = runFlow(4, 4, 2, 18)

  // Measure renormalized-trajectory (step 2 -> step 3, after Wilson transient relaxes to heat kernel) slope at large beta
  const d4MeasuredHk = d4Traj[3]!.deltaBetaHeatKernelFromPrev!
  const z4MeasuredHk = z4Traj[2]!.deltaBetaHeatKernelFromPrev!

  return {
    scanRows,
    d4StrictlyConfiningEverywhere: d4Strict,
    z4StrictlyConfiningEverywhere: z4Strict,
    d4TrajectoryFromBeta22: d4Traj,
    z4TrajectoryFromBeta22: z4Traj,
    d4AsymptoticDeltaBetaHk: -0.75,
    z4AsymptoticDeltaBetaHk: -2.25,
    d4MeasuredDeltaBetaHkAtBeta22: d4MeasuredHk,
    z4MeasuredDeltaBetaHkAtBeta22: z4MeasuredHk,
    d4MeasuredSlopeOverLnLambda: d4MeasuredHk / lnSqrt2,
    z4MeasuredSlopeOverLnLambda: z4MeasuredHk / ln2,
    d4ExactMkSlopeOverLnLambda: -0.75 / lnSqrt2,
    z4ExactMkSlopeOverLnLambda: -2.25 / ln2,
    mkContinuumLimitRatioToExactSu3: (2 * Math.PI * Math.PI) / 11,
    d4DiscretizationOvershootVsMkCont: 1 / Math.LN2,
    z4DiscretizationOvershootVsMkCont: 3 / (2 * Math.LN2),
    d4ImprovementFactorOverZ4: 1.5,
  }
}

// =================================================================================================
// TEST 2B. 5D FLAT VS EXPONENTIALLY BRANCHING 5D HYPERBOLIC {3, 3, 3, 4, 3} SU(3) RG
// =================================================================================================

export interface BranchingCriticalPointRow {
  readonly label: string
  readonly bArea: number
  readonly bBond: number
  readonly branchingRatioBondOverArea: number
  readonly effectiveDimension: number // d_eff = 2 + ln(bBond) / ln(lambda) where lambda = sqrt(bArea)
  readonly hasFiniteCriticalPoint: boolean
  readonly betaCriticalWilson: number | null
  readonly fixedPointBetaFund: number | null
  readonly fixedPointBetaHeatKernel: number | null
  readonly fixedPointFundA10: number | null
  readonly fixedPointAdjA11: number | null
  readonly fixedPointSymA20: number | null
  readonly fixedPointResidualLInf: number | null
  readonly relevantEigenvalueY1: number | null
  readonly correlationExponentNu: number | null
  readonly g5SqCriticalDirectD4: number | null // 3 / beta_c
  readonly g5SqCriticalDirectZ4: number | null // 6 / beta_c
  readonly wideningRatioVsFlat5D: number | null // beta_c(flat 5D) / beta_c(B_hyp)
  readonly g5SqCriticalMcAnchoredD4: number | null // 0.84 * wideningRatioVsFlat5D
  readonly deconfinesPhysical1392DirectD4: boolean
  readonly deconfinesPhysical1392McAnchored: boolean
  readonly minNormalizedFAtFixedPoint: number | null
}

// Classify phase of a Wilson starting beta under exact multi-step functional MK RG:
// returns true if flowing to Coulomb (beta -> infinity), false if flowing to confining (beta -> 0).
function flowsToCoulombPhase(
  betaStart: number,
  bArea: number,
  bBond: number,
  ctx: Su3RgContext,
  maxSteps = 45,
  fpA10Hint: number | null = null,
): boolean {
  let curA = computeWilsonCharacterOrbits(betaStart, ctx).aOrbits
  let prevA10 = curA[ctx.indexFund10]!
  for (let step = 0; step < maxSteps; step += 1) {
    const res = stepHierarchicalSu3Rg(curA, bArea, bBond, ctx)
    curA = res.aOrbitsNext
    const a10 = res.fundA10
    if (a10 > 0.88) return true
    if (a10 < 1e-3) return false
    if (fpA10Hint !== null && step >= 2) {
      if (a10 > fpA10Hint + 0.08 && a10 > prevA10) return true
      if (a10 < fpA10Hint - 0.08 && a10 < prevA10) return false
    }
    prevA10 = a10
  }
  const lastA = curA[ctx.indexFund10]!
  const nextRes = stepHierarchicalSu3Rg(curA, bArea, bBond, ctx)
  return nextRes.fundA10 > lastA
}

// Solve for exact Wilson-start critical coupling beta_c AND exact multi-character functional fixed point F_*(U)
export function solveBranchingFixedPoint(
  label: string,
  bArea: number,
  bBond: number,
  ctx: Su3RgContext,
  flat5DBetaCReference: number | null,
): BranchingCriticalPointRow {
  const lambda = Math.sqrt(bArea)
  const dEff = 2 + Math.log(bBond) / Math.log(lambda)
  const ratio = bBond / bArea

  if (bBond <= bArea + 1e-12) {
    return {
      label,
      bArea,
      bBond,
      branchingRatioBondOverArea: ratio,
      effectiveDimension: dEff,
      hasFiniteCriticalPoint: false,
      betaCriticalWilson: null,
      fixedPointBetaFund: null,
      fixedPointBetaHeatKernel: null,
      fixedPointFundA10: null,
      fixedPointAdjA11: null,
      fixedPointSymA20: null,
      fixedPointResidualLInf: null,
      relevantEigenvalueY1: null,
      correlationExponentNu: null,
      g5SqCriticalDirectD4: null,
      g5SqCriticalDirectZ4: null,
      wideningRatioVsFlat5D: null,
      g5SqCriticalMcAnchoredD4: null,
      deconfinesPhysical1392DirectD4: false,
      deconfinesPhysical1392McAnchored: false,
      minNormalizedFAtFixedPoint: null,
    }
  }

  // 1. Find exact multi-character functional fixed point F_*(U) = RG(F_*(U)) via projected
  //    codimension-1 iteration: at each step, pin the single relevant mode by solving the 1D
  //    scalar fixed-point condition RG(a^s)_{1,0} = (a^s)_{1,0} via bracketed secant (4-6 evals),
  //    then set a <- RG(a^{s_*}). All irrelevant directions contract exponentially to < 1e-13!
  const powerScaleOrbits = (base: Float64Array, exponent: number): Float64Array => {
    const out = new Float64Array(base.length)
    out[0] = 1
    for (let o = 1; o < base.length; o += 1) {
      const v = base[o]!
      const absV = Math.abs(v)
      out[o] = absV > 1e-300 ? (v < 0 ? -Math.pow(absV, exponent) : Math.pow(absV, exponent)) : 0
    }
    return out
  }

  // Initial Wilson guess from weak-coupling / strong-coupling analytic bridge
  const betaGuess = Math.max(0.4, Math.min(18, (0.75 * bArea * (bBond - 1)) / (bBond - bArea) + 1.0))
  let fpA = computeWilsonCharacterOrbits(betaGuess, ctx).aOrbits

  const solvePinnedExponent = (baseA: Float64Array): number => {
    const evalGap = (s: number): number => {
      const scaled = powerScaleOrbits(baseA, s)
      const next = stepHierarchicalSu3Rg(scaled, bArea, bBond, ctx)
      return next.fundA10 - scaled[ctx.indexFund10]!
    }
    // Small s -> large a -> Coulomb (gap > 0); large s -> small a -> confining (gap < 0)
    let sLo = 1.0
    let gLo = evalGap(sLo)
    if (Math.abs(gLo) < 1e-14) return sLo
    let sHi = sLo
    let gHi = gLo
    if (gLo > 0) {
      while (gHi > 0 && sHi < 64) {
        sLo = sHi
        gLo = gHi
        sHi *= 1.35
        gHi = evalGap(sHi)
      }
    } else {
      while (gLo < 0 && sLo > 1e-4) {
        sHi = sLo
        gHi = gLo
        sLo *= 0.72
        gLo = evalGap(sLo)
      }
    }
    // Hybrid secant + bisection (safeguarded)
    for (let it = 0; it < 28; it += 1) {
      if (Math.abs(sHi - sLo) < 1e-13 * Math.max(1, sLo)) break
      let sTry = 0.5 * (sLo + sHi)
      if (it % 3 !== 2 && Math.abs(gHi - gLo) > 1e-15) {
        const sec = sLo - (gLo * (sHi - sLo)) / (gHi - gLo)
        if (sec > sLo + 0.05 * (sHi - sLo) && sec < sHi - 0.05 * (sHi - sLo)) {
          sTry = sec
        }
      }
      const gTry = evalGap(sTry)
      if (Math.abs(gTry) < 1e-14) return sTry
      if (gTry > 0) {
        sLo = sTry
        gLo = gTry
      } else {
        sHi = sTry
        gHi = gTry
      }
    }
    return 0.5 * (sLo + sHi)
  }

  let checkFp = stepHierarchicalSu3Rg(fpA, bArea, bBond, ctx)
  let residualLInf = Infinity
  for (let round = 0; round < 52; round += 1) {
    const sStar = solvePinnedExponent(fpA)
    const pinned = powerScaleOrbits(fpA, sStar)
    checkFp = stepHierarchicalSu3Rg(pinned, bArea, bBond, ctx)
    residualLInf = 0
    for (let o = 0; o < pinned.length; o += 1) {
      residualLInf = Math.max(residualLInf, Math.abs(checkFp.aOrbitsNext[o]! - pinned[o]!))
    }
    fpA = checkFp.aOrbitsNext
    if (residualLInf < 1e-12) break
  }

  const fpFundA10 = fpA[ctx.indexFund10]!
  const fpBetaFund = invertWilsonFundamentalCoupling(fpFundA10, ctx)

  // 2. Bracket and bisect exact Wilson-start critical coupling beta_c^{Wilson} around fpBetaFund
  let lo = Math.max(0.05, fpBetaFund * 0.85)
  let hi = Math.max(lo + 0.15, fpBetaFund * 1.15)
  while (flowsToCoulombPhase(lo, bArea, bBond, ctx, 24, fpFundA10)) lo *= 0.6
  while (!flowsToCoulombPhase(hi, bArea, bBond, ctx, 24, fpFundA10) && hi < 60) hi *= 1.35
  if (!flowsToCoulombPhase(hi, bArea, bBond, ctx, 24, fpFundA10)) {
    throw new Error(`Failed to bracket Coulomb phase for ${label} (bArea=${bArea}, bBond=${bBond})`)
  }
  for (let iter = 0; iter < 38; iter += 1) {
    const mid = 0.5 * (lo + hi)
    if (flowsToCoulombPhase(mid, bArea, bBond, ctx, 32, fpFundA10)) hi = mid
    else lo = mid
    if (hi - lo < 1e-11 * Math.max(1, mid)) break
  }
  const betaCWilson = 0.5 * (lo + hi)

  // 3. Exact leading relevant RG eigenvalue y_1 via power iteration of linearized DRG|_{F_*}!
  const nOrb = fpA.length
  const v = new Float64Array(nOrb)
  for (let o = 1; o < nOrb; o += 1) {
    const absA = Math.abs(fpA[o]!)
    v[o] = absA > 1e-300 ? -fpA[o]! * Math.log(absA) : 0
  }
  const normalizeVec = (vec: Float64Array): number => {
    let norm = 0
    for (let o = 1; o < vec.length; o += 1) norm += vec[o]! * vec[o]!
    norm = Math.sqrt(norm)
    for (let o = 1; o < vec.length; o += 1) vec[o] = vec[o]! / norm
    return norm
  }
  normalizeVec(v)

  let y1 = 1
  const eps = 1e-6
  for (let pIter = 0; pIter < 18; pIter += 1) {
    const plusA = new Float64Array(nOrb)
    const minusA = new Float64Array(nOrb)
    plusA[0] = 1
    minusA[0] = 1
    for (let o = 1; o < nOrb; o += 1) {
      plusA[o] = Math.min(1 - 1e-15, Math.max(-1 + 1e-15, fpA[o]! + eps * v[o]!))
      minusA[o] = Math.min(1 - 1e-15, Math.max(-1 + 1e-15, fpA[o]! - eps * v[o]!))
    }
    const rPlus = stepHierarchicalSu3Rg(plusA, bArea, bBond, ctx).aOrbitsNext
    const rMinus = stepHierarchicalSu3Rg(minusA, bArea, bBond, ctx).aOrbitsNext
    const w = new Float64Array(nOrb)
    for (let o = 1; o < nOrb; o += 1) {
      w[o] = (rPlus[o]! - rMinus[o]!) / (2 * eps)
    }
    // Rayleigh quotient v . w
    let dot = 0
    for (let o = 1; o < nOrb; o += 1) dot += v[o]! * w[o]!
    y1 = dot
    normalizeVec(w)
    for (let o = 1; o < nOrb; o += 1) v[o] = w[o]!
  }

  const nu = Math.log(lambda) / Math.log(y1)
  const fpBetaHk = heatKernelEffectiveBeta(fpFundA10)
  const g5D4 = 3 / betaCWilson
  const g5Z4 = 6 / betaCWilson
  const widening = flat5DBetaCReference !== null ? flat5DBetaCReference / betaCWilson : 1.0
  const g5McAnchored = FLAT_5D_D4_MC_CRITICAL_G5_SQUARED * widening

  return {
    label,
    bArea,
    bBond,
    branchingRatioBondOverArea: ratio,
    effectiveDimension: dEff,
    hasFiniteCriticalPoint: true,
    betaCriticalWilson: betaCWilson,
    fixedPointBetaFund: fpBetaFund,
    fixedPointBetaHeatKernel: fpBetaHk,
    fixedPointFundA10: fpFundA10,
    fixedPointAdjA11: fpA[ctx.indexAdj11]!,
    fixedPointSymA20: fpA[ctx.indexSym20]!,
    fixedPointResidualLInf: residualLInf,
    relevantEigenvalueY1: y1,
    correlationExponentNu: nu,
    g5SqCriticalDirectD4: g5D4,
    g5SqCriticalDirectZ4: g5Z4,
    wideningRatioVsFlat5D: widening,
    g5SqCriticalMcAnchoredD4: g5McAnchored,
    deconfinesPhysical1392DirectD4: g5D4 > PHYSICAL_UNIFICATION_G5_SQUARED,
    deconfinesPhysical1392McAnchored: g5McAnchored > PHYSICAL_UNIFICATION_G5_SQUARED,
    minNormalizedFAtFixedPoint: checkFp.minNormalizedFDecimated,
  }
}

export interface ConvergenceCheckRow {
  readonly label: string
  readonly bArea: number
  readonly bBond: number
  readonly betaCLowRes: number
  readonly betaCMidRes: number
  readonly betaCHighRes: number
  readonly maxDiffMidVsHigh: number
}

export interface FiveDBranchingAudit {
  readonly fractalD4Rows: readonly BranchingCriticalPointRow[]
  readonly z4ControlRows: readonly BranchingCriticalPointRow[]
  readonly betaCDecreasesMonotonicallyWithBranching: boolean
  readonly convergenceChecks: readonly ConvergenceCheckRow[]
}

export function runFiveDBranchingAudit(ctxMain: Su3RgContext): FiveDBranchingAudit {
  // First solve flat 5D D_4 (b_area = 2, b_bond = 2 sqrt(2)) as exact reference
  const flat5DRow = solveBranchingFixedPoint(
    '5D flat D_4 x R (lambda=sqrt(2), b_bond=2 sqrt(2))',
    2,
    2 * Math.SQRT2,
    ctxMain,
    null,
  )
  const flat5DBetaC = flat5DRow.betaCriticalWilson!

  const d4Specs: readonly { readonly label: string; readonly bBond: number }[] = [
    { label: '4D flat fractal D_4 (b_bond=2, marginal)', bBond: 2 },
    { label: '5D flat D_4 x R (b_bond=2 sqrt(2)=2.8284)', bBond: 2 * Math.SQRT2 },
    { label: 'Hyperbolic horosphere h1/h0=2 (b_bond=4)', bBond: 4 },
    { label: 'Hyperbolic {3,3,3,4,3} geodesic 2*phi^2 (5.2361)', bBond: 2 * GOLDEN_WARP_PHI_SQUARED },
    { label: 'Hyperbolic branching (b_bond=6)', bBond: 6 },
    { label: 'Hyperbolic branching (b_bond=8)', bBond: 8 },
    { label: 'Hyperbolic {3,3,3,4,3} cell-shell (b_bond=13.4556)', bBond: HYPERBOLIC_33343_CELL_SHELL_RATIO },
    { label: 'Hyperbolic {3,3,3,4,3} bulk graph (b_bond=14.7)', bBond: HYPERBOLIC_33343_BULK_BRANCHING },
    { label: 'Hyperbolic {3,3,3,4,3} mult 2*14.7 (b_bond=29.4)', bBond: 2 * HYPERBOLIC_33343_BULK_BRANCHING },
  ]

  const fractalD4Rows: BranchingCriticalPointRow[] = d4Specs.map((s) =>
    Math.abs(s.bBond - 2 * Math.SQRT2) < 1e-12
      ? { ...flat5DRow, label: s.label }
      : solveBranchingFixedPoint(s.label, 2, s.bBond, ctxMain, flat5DBetaC),
  )

  let monotonicDecrease = true
  let prevBetaC = Infinity
  for (const row of fractalD4Rows) {
    if (row.betaCriticalWilson !== null) {
      if (!(row.betaCriticalWilson < prevBetaC)) monotonicDecrease = false
      prevBetaC = row.betaCriticalWilson
    }
  }

  // Z^4 (lambda = 2, b_area = 4) control scan
  const flat5DZ4 = solveBranchingFixedPoint('5D flat Z^4 x R (b_area=4, b_bond=8)', 4, 8, ctxMain, null)
  const flat5DZ4BetaC = flat5DZ4.betaCriticalWilson!
  const z4Specs: readonly { readonly label: string; readonly bBond: number }[] = [
    { label: '4D flat Z^4 (b_area=4, b_bond=4, marginal)', bBond: 4 },
    { label: '5D flat Z^4 x R (b_area=4, b_bond=8)', bBond: 8 },
    { label: '5D branching Z^4 (b_area=4, b_bond=14.7)', bBond: HYPERBOLIC_33343_BULK_BRANCHING },
    { label: '5D branching Z^4 (b_area=4, b_bond=16)', bBond: 16 },
    { label: '5D branching Z^4 (b_area=4, b_bond=29.4)', bBond: 2 * HYPERBOLIC_33343_BULK_BRANCHING },
  ]
  const z4ControlRows = z4Specs.map((s) =>
    Math.abs(s.bBond - 8) < 1e-12
      ? flat5DZ4
      : solveBranchingFixedPoint(s.label, 4, s.bBond, ctxMain, flat5DZ4BetaC),
  )

  // Quadrature & irrep-truncation convergence audit on flat 5D (2, 2 sqrt(2)) and hyperbolic (2, 14.7)
  const ctxLow = buildSu3RgContext(14, [16, 16, 16, 16], Math.PI / 2)
  const ctxHigh = buildSu3RgContext(24, [24, 24, 24, 24], Math.PI / 2)
  const checkSpecs = [
    { label: '5D flat D_4 (2, 2 sqrt(2))', bArea: 2, bBond: 2 * Math.SQRT2, midBeta: flat5DBetaC },
    {
      label: '5D hyperbolic {3,3,3,4,3} (2, 14.7)',
      bArea: 2,
      bBond: HYPERBOLIC_33343_BULK_BRANCHING,
      midBeta: fractalD4Rows.find((r) => Math.abs(r.bBond - HYPERBOLIC_33343_BULK_BRANCHING) < 1e-9)!
        .betaCriticalWilson!,
    },
  ]
  const convergenceChecks: ConvergenceCheckRow[] = checkSpecs.map((cs) => {
    const low = solveBranchingFixedPoint(cs.label, cs.bArea, cs.bBond, ctxLow, null).betaCriticalWilson!
    const high = solveBranchingFixedPoint(cs.label, cs.bArea, cs.bBond, ctxHigh, null).betaCriticalWilson!
    return {
      label: cs.label,
      bArea: cs.bArea,
      bBond: cs.bBond,
      betaCLowRes: low,
      betaCMidRes: cs.midBeta,
      betaCHighRes: high,
      maxDiffMidVsHigh: Math.abs(cs.midBeta - high),
    }
  })

  return {
    fractalD4Rows,
    z4ControlRows,
    betaCDecreasesMonotonicallyWithBranching: monotonicDecrease,
    convergenceChecks,
  }
}

// =================================================================================================
// TEST 3. "FRACTAL ALL THE WAY BACK" BACKWARD UV FLOW & ASYMPTOTIC SAFETY AUDIT (k -> -infinity)
// =================================================================================================

export interface BackwardUvStepRow {
  readonly scaleIndexK: number // 0, -1, -2, ..., -K (a_k = lambda^k a_0 -> 0)
  readonly spacingRatioAkOverA0: number
  readonly betaWilson: number
  readonly gSqD4: number // 3 / betaWilson
  readonly distanceToFixedPoint: number | null
}

export interface BackwardUvTrajectory {
  readonly label: string
  readonly bArea: number
  readonly bBond: number
  readonly startBetaAtK0: number
  readonly fixedPointBetaC: number | null
  readonly steps: readonly BackwardUvStepRow[]
  readonly forwardReconstructionMaxError: number
  readonly uvBehavior: 'ASYMPTOTIC_FREEDOM_BETA_TO_INF' | 'UV_FIXED_POINT_ASYMPTOTIC_SAFETY'
}

export interface FractalBackwardUvAudit {
  readonly fourDFractalD4UvTrajectory: BackwardUvTrajectory
  readonly fiveDFlatCoulombSideUvTrajectory: BackwardUvTrajectory
  readonly fiveDFlatConfiningSideUvTrajectory: BackwardUvTrajectory
  readonly fiveDHyperbolic147PhysicalCoulombUvTrajectory: BackwardUvTrajectory
  readonly fiveDHyperbolic147ConfiningSideUvTrajectory: BackwardUvTrajectory
}

// Solve Wilson-projected 1-step inverse RG_W(beta_prev) = beta_target via safeguarded secant
function invertSingleStepWilsonRg(
  betaTarget: number,
  bArea: number,
  bBond: number,
  ctx: Su3RgContext,
): number {
  const evalGap = (b: number): number => {
    const start = computeWilsonCharacterOrbits(b, ctx)
    const step = stepHierarchicalSu3Rg(start.aOrbits, bArea, bBond, ctx)
    return invertWilsonFundamentalCoupling(step.fundA10, ctx) - betaTarget
  }
  let lo = Math.max(0.01, betaTarget * 0.5)
  let gLo = evalGap(lo)
  while (gLo > 0 && lo > 1e-6) {
    lo *= 0.5
    gLo = evalGap(lo)
  }
  let hi = Math.max(betaTarget + 1.5, 2.0)
  let gHi = evalGap(hi)
  while (gHi < 0 && hi < 60) {
    lo = hi
    gLo = gHi
    hi *= 1.4
    gHi = evalGap(hi)
  }
  for (let iter = 0; iter < 48; iter += 1) {
    if (hi - lo < 1e-13 * Math.max(1, lo)) break
    let mid = 0.5 * (lo + hi)
    if (iter % 3 !== 2 && Math.abs(gHi - gLo) > 1e-15) {
      const sec = lo - (gLo * (hi - lo)) / (gHi - gLo)
      if (sec > lo + 0.05 * (hi - lo) && sec < hi - 0.05 * (hi - lo)) {
        mid = sec
      }
    }
    const gMid = evalGap(mid)
    if (Math.abs(gMid) < 1e-14) return mid
    if (gMid < 0) {
      lo = mid
      gLo = gMid
    } else {
      hi = mid
      gHi = gMid
    }
  }
  return 0.5 * (lo + hi)
}

function buildBackwardUvTrajectory(
  label: string,
  bArea: number,
  bBond: number,
  startBetaAtK0: number,
  numBackwardSteps: number,
  ctx: Su3RgContext,
): BackwardUvTrajectory {
  const lambda = Math.sqrt(bArea)
  // Compute single-step Wilson fixed point if bBond > bArea via safeguarded secant
  let singleStepBetaStar: number | null = null
  if (bBond > bArea + 1e-12) {
    const diff = (b: number): number => {
      const s = computeWilsonCharacterOrbits(b, ctx)
      const r = stepHierarchicalSu3Rg(s.aOrbits, bArea, bBond, ctx)
      return invertWilsonFundamentalCoupling(r.fundA10, ctx) - b
    }
    let lo = 0.2
    let gLo = diff(lo)
    while (gLo > 0 && lo > 1e-4) {
      lo *= 0.5
      gLo = diff(lo)
    }
    let hi = 12.0
    let gHi = diff(hi)
    while (gHi < 0 && hi < 60) {
      lo = hi
      gLo = gHi
      hi *= 1.4
      gHi = diff(hi)
    }
    for (let i = 0; i < 30; i += 1) {
      if (hi - lo < 1e-12 * Math.max(1, lo)) break
      let m = 0.5 * (lo + hi)
      if (i % 3 !== 2 && Math.abs(gHi - gLo) > 1e-15) {
        const sec = lo - (gLo * (hi - lo)) / (gHi - gLo)
        if (sec > lo + 0.05 * (hi - lo) && sec < hi - 0.05 * (hi - lo)) m = sec
      }
      const gm = diff(m)
      if (Math.abs(gm) < 1e-12) {
        lo = m
        hi = m
        break
      }
      if (gm > 0) {
        hi = m
        gHi = gm
      } else {
        lo = m
        gLo = gm
      }
    }
    singleStepBetaStar = 0.5 * (lo + hi)
  }

  const steps: BackwardUvStepRow[] = [
    {
      scaleIndexK: 0,
      spacingRatioAkOverA0: 1,
      betaWilson: startBetaAtK0,
      gSqD4: 3 / startBetaAtK0,
      distanceToFixedPoint: singleStepBetaStar !== null ? Math.abs(startBetaAtK0 - singleStepBetaStar) : null,
    },
  ]
  let curBeta = startBetaAtK0
  for (let s = 1; s <= numBackwardSteps; s += 1) {
    curBeta = invertSingleStepWilsonRg(curBeta, bArea, bBond, ctx)
    steps.push({
      scaleIndexK: -s,
      spacingRatioAkOverA0: Math.pow(lambda, -s),
      betaWilson: curBeta,
      gSqD4: 3 / curBeta,
      distanceToFixedPoint: singleStepBetaStar !== null ? Math.abs(curBeta - singleStepBetaStar) : null,
    })
  }

  // Forward verification: propagate from k = -numBackwardSteps forward to k = 0
  let fwdBeta = steps[steps.length - 1]!.betaWilson
  let maxReconErr = 0
  for (let s = numBackwardSteps - 1; s >= 0; s -= 1) {
    const init = computeWilsonCharacterOrbits(fwdBeta, ctx)
    const res = stepHierarchicalSu3Rg(init.aOrbits, bArea, bBond, ctx)
    fwdBeta = invertWilsonFundamentalCoupling(res.fundA10, ctx)
    maxReconErr = Math.max(maxReconErr, Math.abs(fwdBeta - steps[s]!.betaWilson))
  }

  return {
    label,
    bArea,
    bBond,
    startBetaAtK0,
    fixedPointBetaC: singleStepBetaStar,
    steps,
    forwardReconstructionMaxError: maxReconErr,
    uvBehavior:
      bBond <= bArea + 1e-12
        ? 'ASYMPTOTIC_FREEDOM_BETA_TO_INF'
        : 'UV_FIXED_POINT_ASYMPTOTIC_SAFETY',
  }
}

export function runFractalBackwardUvAudit(ctx: Su3RgContext): FractalBackwardUvAudit {
  return {
    fourDFractalD4UvTrajectory: buildBackwardUvTrajectory(
      '4D Fractal D_4 (b_area=2, b_bond=2) backward from IR beta_0=6.0',
      2,
      2,
      6.0,
      18,
      ctx,
    ),
    fiveDFlatCoulombSideUvTrajectory: buildBackwardUvTrajectory(
      '5D Flat D_4 (b_area=2, b_bond=2 sqrt(2)) Coulomb side beta_0=10.0',
      2,
      2 * Math.SQRT2,
      10.0,
      16,
      ctx,
    ),
    fiveDFlatConfiningSideUvTrajectory: buildBackwardUvTrajectory(
      '5D Flat D_4 (b_area=2, b_bond=2 sqrt(2)) Confining side beta_0=2.1548',
      2,
      2 * Math.SQRT2,
      PHYSICAL_UNIFICATION_BETA_D4,
      16,
      ctx,
    ),
    fiveDHyperbolic147PhysicalCoulombUvTrajectory: buildBackwardUvTrajectory(
      '5D Hyperbolic {3,3,3,4,3} (b_area=2, b_bond=14.7) Physical beta_0=2.1548 (Coulomb)',
      2,
      HYPERBOLIC_33343_BULK_BRANCHING,
      PHYSICAL_UNIFICATION_BETA_D4,
      10,
      ctx,
    ),
    fiveDHyperbolic147ConfiningSideUvTrajectory: buildBackwardUvTrajectory(
      '5D Hyperbolic {3,3,3,4,3} (b_area=2, b_bond=14.7) Confining side beta_0=0.80',
      2,
      HYPERBOLIC_33343_BULK_BRANCHING,
      0.8,
      10,
      ctx,
    ),
  }
}

// =================================================================================================
// FULL MASTER LAB ENTRYPOINT
// =================================================================================================

export interface FractalD4AndBranchingSu3RgReport {
  readonly hurwitzTower: HurwitzFractalTowerAudit
  readonly characterEngine: CharacterEngineAudit
  readonly fourDAsymptoticFreedom: FourDAsymptoticFreedomAudit
  readonly fiveDBranching: FiveDBranchingAudit
  readonly backwardUv: FractalBackwardUvAudit
}

export function runFractalD4AndBranchingSu3RgLab(): FractalD4AndBranchingSu3RgReport {
  const hurwitzTower = runHurwitzFractalTowerAudit()
  const characterEngine = runSu3CharacterEngineAudit()
  // Main RG context: maxDegree = 20 (231 irreps, 121 conjugate orbits), 80 Gauss-Legendre nodes/axis (1,640 unique torus pts)
  const ctxMain = buildSu3RgContext(20, [18, 22, 22, 18], 1.1)
  const fourDAsymptoticFreedom = runFourDAsymptoticFreedomAudit(ctxMain)
  const fiveDBranching = runFiveDBranchingAudit(ctxMain)
  const backwardUv = runFractalBackwardUvAudit(ctxMain)

  return {
    hurwitzTower,
    characterEngine,
    fourDAsymptoticFreedom,
    fiveDBranching,
    backwardUv,
  }
}
