// =================================================================================================
// RADIATIVE DIMENSION-4/6 LORENTZ PROTECTION (O^+(3,1;Z) ZARISKI RIGIDITY & W(F_4) OS FORWARD TUBE)
// AND FINITE-a_0 NONLINEAR DISCRETE BIANCHI IDENTITIES, D_4 REGGE ZERO MODES, BAHR-DITTRICH S^4
// RESTORATION, & 5D SO(4, 2) MACDOWELL-MANSOURI / CHERN-SIMONS GRAVITY CLOSURE LABORATORY
// =================================================================================================
//
// Zero external dependencies. Zero PRNGs. Strict TypeScript.
//
// Three deterministic mathematical physics audits testing both halves of the finite-cutoff
// discrete-gravity wall (without taking a -> 0):
//
//   Test 1: Exact radiative dim-4 and dim-6 Lorentz protection across three symmetry groups:
//     (1A) Exact symmetric tensor invariant dimensions Inv_G(Sym^{2k}(R^4)) for 2k in {2, 4, 6}
//          via exact BigInt basis verification + exact multi-prime modular rank upper bounds
//          (proving dim_Q ker = d with zero floating-point ambiguity) for:
//            - Fixed-clock O_h x Z_t (order 96): dim(Sym^2)=2, dim(Sym^4)=4, dim(Sym^6)=7
//            - Euclidean D_4 W(F_4) (order 1,152): dim(Sym^2)=1, dim(Sym^4)=1, dim(Sym^6)=2
//            - Proper Zariski-dense subgroup Gamma = <O_h, Lambda_xy, Lambda_yz, Lambda_zx> < O^+(3, 1; Z):
//              dim(Sym^2)=1, dim(Sym^4)=1, dim(Sym^6)=1 (stronger upper bound for O^+(3, 1; Z), forcing full SO^+(3,1) rigidity!)
//     (1B) Live 1-loop 4D Brillouin-zone scalar-bubble self-energy Sigma(p) comparison (single-species and
//          two-species with distinct masses/stencils) comparing fixed-clock O_h x Z_t, cubic
//          Euclidean Z^4 (W(B_4)), and 24-cell Euclidean D_4 (W(F_4)), plus exact Chadha-Nielsen
//          QED 1-loop IR RG integration (M_Pl -> m_e) for BOTH flavor-nonsinglet (c_e - c_mu) and full
//          electron-photon (c_e - c_gamma) splittings proving IR RG cannot rescue a fixed-clock
//          splitting, and dim-8 suppression bounds for W(F_4).
//     (1C) Honest trade-off for intrinsic Lorentzian O^+(3, 1; Z) causal-set sums: proving any
//          finite time-shell truncation |v_0| <= N_cut breaks O^+(3, 1; Z) -> O_h with nonzero
//          boost escape fraction (4/6 = 66.7% at N_cut = 1, ~70.5% asymptotically) and O(1 / N_cut^2)
//          boost violation on sharp time-shell-cutoff D_{3,1} hyperboloid sums, contrasting directly
//          with finite-neighbor W(F_4) + OS T_+ locality.
//
//   Test 2: Exact finite-a_0 nonlinear discrete Bianchi identities & zero Stuckelberg graviton mass:
//     (2A) Periodic N = 2 4D D_4 simplicial complex on T^4 (V=32, E=480, P=768): exact Schlafli
//          gradient verification, exact finite-a_0 480x480 Regge Hessian H_Regge, exact 4V-4=124
//          rank of vertex-displacement Jacobian J, exact ||H_Regge J||_F / ||H_Regge||_F < 10^-11,
//          exact linearized Bianchi identity J^T (dS/dl) = 0, and full 480-mode eigenspectrum.
//     (2B) Exact finite-a_0 nonlinear curved non-Abelian discrete Bianchi identity
//          Prod_{f in dB_3} U_f = I_4 (< 10^-13) for BOTH SO(4) and Lorentzian SO^+(3, 1) with
//          strong O(1) non-commuting curvature on BOTH a 4-simplex tetrahedron boundary dDelta_3
//          (4 faces) and a dual 24-cell octahedral 3-cell boundary dO_3 (8 faces).
//     (2C) Curved-background Bahr-Dittrich diffeomorphism lift lambda_diffeo(R) scaling on a
//          curved D_4 16-cell star (1 interior vertex, 8 boundary vertices, 16 4-simplices) with
//          exact on-shell Regge equilibrium d(S_Regge - Lambda V_4)/dl_int = 0 (showing clean
//          lambda_diffeo ~ O(a_0^4 R^2), NOT O(1/a_0^2) Stuckelberg mass!), PLUS curved periodic
//          T^4 off-shell comparison, PLUS exact Bahr-Dittrich curved constant-curvature S^4
//          (K = 1/R_0^2) 1->5 Pachner subdivision & S^4 16-cell restoration verifying
//          eps_t^{S^4} === 0 (< 10^-13) identically under O(1) vertex displacements!
//
//   Test 3: Exact 5D SO(4, 2) MacDowell-Mansouri / Chern-Simons off-shell gauge-gravity closure:
//     Explicit 4x4 su(2, 2) = so(4, 2) representation (15 traceless H-anti-Hermitian generators),
//     exact curvature splitting F^{AB} = R^{AB} + (1/L^2) e^A ^ e^B and F^{A5} = (1/L) T^A,
//     exact off-shell non-Abelian Bianchi identity D_{[lambda} F_{mu nu]} === 0 (< 10^-15) on a
//     curved torsionful 5D configuration, exact 5D CS Lagrangian & Lovelock variation yielding
//     alpha_GB = L^2 / 4 with zero higher-than-second-order metric derivatives, exact off-shell
//     SO(4, 2) gauge invariance up to total divergence d B_4, and honest AdS_5 linearized kinetic
//     degeneracy audit (1 - 4 alpha_GB / L^2 = 0 at the CS point vs > 0 for alpha_GB < L^2 / 4).
// =================================================================================================

export type BigVec4 = readonly [bigint, bigint, bigint, bigint]
export type BigMat4 = readonly [BigVec4, BigVec4, BigVec4, BigVec4]

interface ComplexNumber {
  readonly re: number
  readonly im: number
}

// =================================================================================================
// 0. EXACT BIGINT, MODULAR ARITHMETIC, COMPLEX 4x4, AND HOUSEHOLDER-QR EIGENSOLVER UTILITIES
// =================================================================================================

const MOD_PRIMES: readonly bigint[] = [1000000007n, 1000000009n, 998244353n]

function modNorm(x: bigint, p: bigint): bigint {
  const r = x % p
  return r < 0n ? r + p : r
}

function modPow(base: bigint, exp: bigint, p: bigint): bigint {
  let result = 1n
  let b = modNorm(base, p)
  let e = exp
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % p
    b = (b * b) % p
    e >>= 1n
  }
  return result
}

function modInv(a: bigint, p: bigint): bigint {
  return modPow(a, p - 2n, p)
}

function rankModPrime(rows: readonly (readonly bigint[])[], cols: number, p: bigint): number {
  const m = rows.length
  const mat: bigint[][] = Array.from({ length: m }, (_, i) => {
    const src = rows[i]!
    const dst = new Array<bigint>(cols)
    for (let j = 0; j < cols; j += 1) dst[j] = modNorm(src[j]!, p)
    return dst
  })

  let rank = 0
  for (let col = 0; col < cols && rank < m; col += 1) {
    let pivot = -1
    for (let r = rank; r < m; r += 1) {
      if (mat[r]![col]! !== 0n) {
        pivot = r
        break
      }
    }
    if (pivot === -1) continue
    if (pivot !== rank) {
      const tmp = mat[rank]!
      mat[rank] = mat[pivot]!
      mat[pivot] = tmp
    }
    const invPivot = modInv(mat[rank]![col]!, p)
    const pivotRow = mat[rank]!
    for (let j = col; j < cols; j += 1) {
      pivotRow[j] = (pivotRow[j]! * invPivot) % p
    }
    for (let r = rank + 1; r < m; r += 1) {
      const factor = mat[r]![col]!
      if (factor === 0n) continue
      const targetRow = mat[r]!
      for (let j = col; j < cols; j += 1) {
        const val = targetRow[j]! - ((factor * pivotRow[j]!) % p)
        targetRow[j] = val < 0n ? val + p : val
      }
    }
    rank += 1
  }
  return rank
}

function cAdd(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cSub(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re - b.re, im: a.im - b.im }
}

function cMul(a: ComplexNumber, b: ComplexNumber): ComplexNumber {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: ComplexNumber): ComplexNumber {
  return { re: a.re, im: -a.im }
}

function cScale(a: ComplexNumber, s: number): ComplexNumber {
  return { re: a.re * s, im: a.im * s }
}

function cAbs(a: ComplexNumber): number {
  return Math.hypot(a.re, a.im)
}

type CMat4 = readonly (readonly ComplexNumber[])[]

function cMat4Zero(): ComplexNumber[][] {
  return Array.from({ length: 4 }, () =>
    Array.from({ length: 4 }, () => ({ re: 0, im: 0 })),
  )
}

function cMat4Add(a: CMat4, b: CMat4): ComplexNumber[][] {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cAdd(a[i]![j]!, b[i]![j]!)),
  )
}

function cMat4Sub(a: CMat4, b: CMat4): ComplexNumber[][] {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cSub(a[i]![j]!, b[i]![j]!)),
  )
}

function cMat4Scale(a: CMat4, s: number): ComplexNumber[][] {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cScale(a[i]![j]!, s)),
  )
}

function cMat4Mul(a: CMat4, b: CMat4): ComplexNumber[][] {
  const out = cMat4Zero()
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let re = 0
      let im = 0
      for (let k = 0; k < 4; k += 1) {
        const ak = a[i]![k]!
        const bk = b[k]![j]!
        re += ak.re * bk.re - ak.im * bk.im
        im += ak.re * bk.im + ak.im * bk.re
      }
      out[i]![j] = { re, im }
    }
  }
  return out
}

function cMat4Comm(a: CMat4, b: CMat4): ComplexNumber[][] {
  return cMat4Sub(cMat4Mul(a, b), cMat4Mul(b, a))
}

function cMat4Dagger(a: CMat4): ComplexNumber[][] {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => cConj(a[j]![i]!)),
  )
}

function cMat4Trace(a: CMat4): ComplexNumber {
  let re = 0
  let im = 0
  for (let i = 0; i < 4; i += 1) {
    re += a[i]![i]!.re
    im += a[i]![i]!.im
  }
  return { re, im }
}

function cMat4FrobNorm(a: CMat4): number {
  let sum = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const z = a[i]![j]!
      sum += z.re * z.re + z.im * z.im
    }
  }
  return Math.sqrt(sum)
}

// Flat-array Householder tridiagonalization + implicit Wilkinson-shift QR for real symmetric matrices.
// Fast (~40 ms for 480x480) and accurate to machine precision.
function symmetricEigenvaluesFast(matrix: Float64Array, n: number): Float64Array {
  const a = new Float64Array(matrix)
  const diag = new Float64Array(n)
  const off = new Float64Array(n)
  const pVec = new Float64Array(n)

  // Step 1: Householder reduction to symmetric tridiagonal form
  for (let k = 0; k < n - 2; k += 1) {
    const rowOff = k * n
    let scale = 0
    for (let i = k + 1; i < n; i += 1) {
      scale += Math.abs(a[rowOff + i]!)
    }
    if (scale === 0) {
      off[k] = 0
      continue
    }
    let sigma = 0
    for (let i = k + 1; i < n; i += 1) {
      const v = a[rowOff + i]! / scale
      a[rowOff + i] = v
      sigma += v * v
    }
    const f = a[rowOff + k + 1]!
    const g = f >= 0 ? -Math.sqrt(sigma) : Math.sqrt(sigma)
    off[k] = scale * g
    const h = sigma - f * g
    a[rowOff + k + 1] = f - g

    // p = A_{k+1:n, k+1:n} u / h
    let dotUP = 0
    for (let i = k + 1; i < n; i += 1) {
      const iOff = i * n
      let sum = 0
      for (let j = k + 1; j < n; j += 1) {
        sum += a[iOff + j]! * a[rowOff + j]!
      }
      const pi = sum / h
      pVec[i] = pi
      dotUP += pi * a[rowOff + i]!
    }
    const kappa = dotUP / (2 * h)
    for (let i = k + 1; i < n; i += 1) {
      pVec[i] = pVec[i]! - kappa * a[rowOff + i]!
    }
    for (let i = k + 1; i < n; i += 1) {
      const iOff = i * n
      const ui = a[rowOff + i]!
      const qi = pVec[i]!
      for (let j = i; j < n; j += 1) {
        const val = a[iOff + j]! - ui * pVec[j]! - qi * a[rowOff + j]!
        a[iOff + j] = val
        a[j * n + i] = val
      }
    }
  }

  for (let i = 0; i < n; i += 1) {
    diag[i] = a[i * n + i]!
  }
  if (n >= 2) {
    off[n - 2] = a[(n - 2) * n + (n - 1)]!
  }
  off[n - 1] = 0

  // Step 2: Implicit QL algorithm with Wilkinson shifts on tridiagonal (diag, off)
  const eps = 2.220446049250313e-16
  for (let l = 0; l < n; l += 1) {
    let iter = 0
    while (iter < 60) {
      let m = l
      while (m < n - 1) {
        const dd = Math.abs(diag[m]!) + Math.abs(diag[m + 1]!)
        if (Math.abs(off[m]!) <= eps * dd) break
        m += 1
      }
      if (m === l) break
      iter += 1
      let g = (diag[l + 1]! - diag[l]!) / (2 * off[l]!)
      let r = Math.hypot(g, 1)
      g = diag[m]! - diag[l]! + off[l]! / (g + (g >= 0 ? r : -r))
      let s = 1
      let c = 1
      let p = 0
      for (let i = m - 1; i >= l; i -= 1) {
        const f = s * off[i]!
        const b = c * off[i]!
        r = Math.hypot(f, g)
        off[i + 1] = r
        if (r === 0) {
          diag[i + 1] = diag[i + 1]! - p
          off[m] = 0
          break
        }
        s = f / r
        c = g / r
        g = diag[i + 1]! - p
        const rTmp = (diag[i]! - g) * s + 2 * c * b
        p = s * rTmp
        diag[i + 1] = g + p
        g = c * rTmp - b
      }
      diag[l] = diag[l]! - p
      off[l] = g
      off[m] = 0
    }
  }

  diag.sort()
  return diag
}

function mat4MulReal(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] {
  const out: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) s += a[i]![k]! * b[k]![j]!
      out[i]![j] = s
    }
  }
  return out
}

function mat4TransposeReal(a: readonly (readonly number[])[]): number[][] {
  return Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => a[j]![i]!))
}

function mat4IdentityReal(): number[][] {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

function mat4FrobDiff(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  let s = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const d = a[i]![j]! - b[i]![j]!
      s += d * d
    }
  }
  return Math.sqrt(s)
}

function mat4ExpReal(x: readonly (readonly number[])[]): number[][] {
  // Scaling and squaring with 18-term Taylor series: < 10^-15 for ||x|| <= 8
  let maxAbs = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      const v = Math.abs(x[i]![j]!)
      if (v > maxAbs) maxAbs = v
    }
  }
  let squarings = 0
  let scale = 1
  while (maxAbs * scale > 0.25) {
    scale *= 0.5
    squarings += 1
  }
  const xs = x.map((row) => row.map((v) => v * scale))
  let sum = mat4IdentityReal()
  let term = mat4IdentityReal()
  for (let k = 1; k <= 20; k += 1) {
    term = mat4MulReal(term, xs).map((row) => row.map((v) => v / k))
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        sum[i]![j] = sum[i]![j]! + term[i]![j]!
      }
    }
  }
  for (let s = 0; s < squarings; s += 1) {
    sum = mat4MulReal(sum, sum)
  }
  return sum
}

function mat4DetReal(m: readonly (readonly number[])[]): number {
  const a = m.map((r) => [...r])
  let det = 1
  for (let col = 0; col < 4; col += 1) {
    let pivot = col
    for (let r = col + 1; r < 4; r += 1) {
      if (Math.abs(a[r]![col]!) > Math.abs(a[pivot]![col]!)) pivot = r
    }
    if (pivot !== col) {
      const tmp = a[col]!
      a[col] = a[pivot]!
      a[pivot] = tmp
      det = -det
    }
    const d = a[col]![col]!
    det *= d
    for (let r = col + 1; r < 4; r += 1) {
      const f = a[r]![col]! / d
      for (let j = col; j < 4; j += 1) a[r]![j] = a[r]![j]! - f * a[col]![j]!
    }
  }
  return det
}

function invert5x5Symmetric(m: readonly (readonly number[])[]): number[][] {
  const aug: number[][] = Array.from({ length: 5 }, (_, i) => {
    const row = new Array<number>(10).fill(0)
    for (let j = 0; j < 5; j += 1) row[j] = m[i]![j]!
    row[5 + i] = 1
    return row
  })
  for (let col = 0; col < 5; col += 1) {
    let pivot = col
    for (let r = col + 1; r < 5; r += 1) {
      if (Math.abs(aug[r]![col]!) > Math.abs(aug[pivot]![col]!)) pivot = r
    }
    if (pivot !== col) {
      const tmp = aug[col]!
      aug[col] = aug[pivot]!
      aug[pivot] = tmp
    }
    const diag = aug[col]![col]!
    for (let j = col; j < 10; j += 1) aug[col]![j] = aug[col]![j]! / diag
    for (let r = 0; r < 5; r += 1) {
      if (r === col) continue
      const f = aug[r]![col]!
      for (let j = col; j < 10; j += 1) aug[r]![j] = aug[r]![j]! - f * aug[col]![j]!
    }
  }
  return aug.map((row) => row.slice(5))
}

function logLogSlope(xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length
  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i += 1) {
    const lx = Math.log(xs[i]!)
    const ly = Math.log(ys[i]!)
    sx += lx
    sy += ly
    sxx += lx * lx
    sxy += lx * ly
  }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

// =================================================================================================
// TEST 1: EXACT RADIATIVE DIM-4 & DIM-6 LORENTZ PROTECTION (O^+(3,1;Z) & W(F_4) vs O_h x Z_t)
// =================================================================================================

// Exact pure-integer generators shared with Explorer 8C
const GEN_SWAP_12: BigMat4 = [
  [1n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 1n],
]

const GEN_SWAP_23: BigMat4 = [
  [1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 0n, 1n],
  [0n, 0n, 1n, 0n],
]

const GEN_SWAP_01: BigMat4 = [
  [0n, 1n, 0n, 0n],
  [1n, 0n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

const GEN_FLIP_1: BigMat4 = [
  [1n, 0n, 0n, 0n],
  [0n, -1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

const GEN_FLIP_0: BigMat4 = [
  [-1n, 0n, 0n, 0n],
  [0n, 1n, 0n, 0n],
  [0n, 0n, 1n, 0n],
  [0n, 0n, 0n, 1n],
]

// Twice the Hadamard reflection s_r across r = (1/2, 1/2, 1/2, 1/2) generating W(F_4) with W(B_4)
const TWICE_HADAMARD_F4: BigMat4 = [
  [1n, -1n, -1n, -1n],
  [-1n, 1n, -1n, -1n],
  [-1n, -1n, 1n, -1n],
  [-1n, -1n, -1n, 1n],
]

// Pure-integer orthochronous Lorentz boosts in SO^+(3, 1; Z) preserving D_{3, 1}
const BOOST_XY_GAMMA3: BigMat4 = [
  [3n, 2n, 2n, 0n],
  [2n, 2n, 1n, 0n],
  [2n, 1n, 2n, 0n],
  [0n, 0n, 0n, 1n],
]

const BOOST_YZ_GAMMA3: BigMat4 = [
  [3n, 0n, 2n, 2n],
  [0n, 1n, 0n, 0n],
  [2n, 0n, 2n, 1n],
  [2n, 0n, 1n, 2n],
]

const BOOST_ZX_GAMMA3: BigMat4 = [
  [3n, 2n, 0n, 2n],
  [2n, 2n, 0n, 1n],
  [0n, 0n, 1n, 0n],
  [2n, 1n, 0n, 2n],
]

const BOOST_111_GAMMA7: BigMat4 = [
  [7n, 4n, 4n, 4n],
  [4n, 3n, 2n, 2n],
  [4n, 2n, 3n, 2n],
  [4n, 2n, 2n, 3n],
]

interface ScaledBigGenerator {
  readonly name: string
  readonly matrix: BigMat4
  readonly denom: bigint // actual linear map is (1 / denom) * matrix
}

function enumerateFiniteGroupOrder(generators: readonly ScaledBigGenerator[]): number {
  // Represent scaled integer matrix by exact rational numerator/denominator reduced by power of 2
  // All elements of O_h x Z_t and W(F_4) live in (1/2) Z^{4x4}, so store 2 * M as BigMat4!
  const mat2Key = (m2: BigMat4): string =>
    m2.map((r) => r.map((v) => v.toString()).join(',')).join(';')

  const mulMat2 = (a2: BigMat4, b2: BigMat4): BigMat4 => {
    const out: [bigint, bigint, bigint, bigint][] = []
    for (let i = 0; i < 4; i += 1) {
      const row: bigint[] = [0n, 0n, 0n, 0n]
      for (let j = 0; j < 4; j += 1) {
        let s = 0n
        for (let k = 0; k < 4; k += 1) s += a2[i]![k]! * b2[k]![j]!
        row[j] = s / 2n
      }
      out.push([row[0]!, row[1]!, row[2]!, row[3]!])
    }
    return [out[0]!, out[1]!, out[2]!, out[3]!]
  }

  const gens2: BigMat4[] = generators.map((g) => {
    const mult = 2n / g.denom
    return [
      [g.matrix[0][0] * mult, g.matrix[0][1] * mult, g.matrix[0][2] * mult, g.matrix[0][3] * mult],
      [g.matrix[1][0] * mult, g.matrix[1][1] * mult, g.matrix[1][2] * mult, g.matrix[1][3] * mult],
      [g.matrix[2][0] * mult, g.matrix[2][1] * mult, g.matrix[2][2] * mult, g.matrix[2][3] * mult],
      [g.matrix[3][0] * mult, g.matrix[3][1] * mult, g.matrix[3][2] * mult, g.matrix[3][3] * mult],
    ]
  })

  const id2: BigMat4 = [
    [2n, 0n, 0n, 0n],
    [0n, 2n, 0n, 0n],
    [0n, 0n, 2n, 0n],
    [0n, 0n, 0n, 2n],
  ]
  const seen = new Map<string, BigMat4>()
  const queue: BigMat4[] = [id2]
  seen.set(mat2Key(id2), id2)
  let head = 0
  while (head < queue.length) {
    const cur = queue[head]!
    head += 1
    for (const g2 of gens2) {
      const nxt = mulMat2(g2, cur)
      const k = mat2Key(nxt)
      if (!seen.has(k)) {
        seen.set(k, nxt)
        queue.push(nxt)
      }
    }
  }
  return seen.size
}

type Monomial4 = readonly [number, number, number, number]

function buildMonomialBasis(degree: number): {
  readonly monomials: readonly Monomial4[]
  readonly indexMap: ReadonlyMap<string, number>
} {
  const monomials: Monomial4[] = []
  const indexMap = new Map<string, number>()
  for (let a0 = degree; a0 >= 0; a0 -= 1) {
    for (let a1 = degree - a0; a1 >= 0; a1 -= 1) {
      for (let a2 = degree - a0 - a1; a2 >= 0; a2 -= 1) {
        const a3 = degree - a0 - a1 - a2
        const idx = monomials.length
        const m: Monomial4 = [a0, a1, a2, a3]
        monomials.push(m)
        indexMap.set(`${a0},${a1},${a2},${a3}`, idx)
      }
    }
  }
  return { monomials, indexMap }
}

// Compute exact BigInt matrix of (denom^degree) * (rho_degree(g) - I) on Sym^degree(R^4)
function buildSymActionMinusIdentity(
  gen: ScaledBigGenerator,
  degree: number,
  monomials: readonly Monomial4[],
  indexMap: ReadonlyMap<string, number>,
): bigint[][] {
  const dim = monomials.length
  const scalePow = gen.denom ** BigInt(degree)
  const out: bigint[][] = Array.from({ length: dim }, () => new Array<bigint>(dim).fill(0n))

  for (let col = 0; col < dim; col += 1) {
    const alpha = monomials[col]!
    // Expand prod_{i=0}^3 (sum_{j=0}^3 M_{ij} p_j)^{alpha_i}
    let poly = new Map<string, { exp: [number, number, number, number]; coeff: bigint }>()
    poly.set('0,0,0,0', { exp: [0, 0, 0, 0], coeff: 1n })

    for (let i = 0; i < 4; i += 1) {
      const mRow = gen.matrix[i]!
      for (let rep = 0; rep < alpha[i]!; rep += 1) {
        const nextPoly = new Map<string, { exp: [number, number, number, number]; coeff: bigint }>()
        for (const term of poly.values()) {
          for (let j = 0; j < 4; j += 1) {
            const mij = mRow[j]!
            if (mij === 0n) continue
            const e: [number, number, number, number] = [
              term.exp[0],
              term.exp[1],
              term.exp[2],
              term.exp[3],
            ]
            e[j] = e[j]! + 1
            const k = `${e[0]},${e[1]},${e[2]},${e[3]}`
            const existing = nextPoly.get(k)
            const prod = term.coeff * mij
            if (existing !== undefined) {
              existing.coeff += prod
            } else {
              nextPoly.set(k, { exp: e, coeff: prod })
            }
          }
        }
        poly = nextPoly
      }
    }

    for (const [k, term] of poly.entries()) {
      const row = indexMap.get(k)!
      out[row]![col] = term.coeff
    }
    out[col]![col] = out[col]![col]! - scalePow
  }

  return out
}

function polyFromMap(
  terms: ReadonlyMap<string, bigint>,
  monomials: readonly Monomial4[],
): bigint[] {
  return monomials.map((m) => terms.get(`${m[0]},${m[1]},${m[2]},${m[3]}`) ?? 0n)
}

function polyMul(
  a: ReadonlyMap<string, bigint>,
  b: ReadonlyMap<string, bigint>,
): Map<string, bigint> {
  const out = new Map<string, bigint>()
  for (const [ka, ca] of a.entries()) {
    const ea = ka.split(',').map(Number)
    for (const [kb, cb] of b.entries()) {
      const eb = kb.split(',').map(Number)
      const k = `${ea[0]! + eb[0]!},${ea[1]! + eb[1]!},${ea[2]! + eb[2]!},${ea[3]! + eb[3]!}`
      out.set(k, (out.get(k) ?? 0n) + ca * cb)
    }
  }
  return out
}

function polyLinearPower(coeffs: readonly [bigint, bigint, bigint, bigint], power: number): Map<string, bigint> {
  let acc = new Map<string, bigint>([['0,0,0,0', 1n]])
  const lin = new Map<string, bigint>()
  if (coeffs[0] !== 0n) lin.set('1,0,0,0', coeffs[0])
  if (coeffs[1] !== 0n) lin.set('0,1,0,0', coeffs[1])
  if (coeffs[2] !== 0n) lin.set('0,0,1,0', coeffs[2])
  if (coeffs[3] !== 0n) lin.set('0,0,0,1', coeffs[3])
  for (let i = 0; i < power; i += 1) acc = polyMul(acc, lin)
  return acc
}

function polyAddInto(target: Map<string, bigint>, src: ReadonlyMap<string, bigint>): void {
  for (const [k, v] of src.entries()) {
    target.set(k, (target.get(k) ?? 0n) + v)
  }
}

export interface InvariantDegreeAudit {
  readonly degree: number
  readonly ambientDim: number
  readonly exactInvariantDim: number
  readonly modularUpperBoundAll3Primes: readonly number[]
  readonly explicitBasisCount: number
  readonly explicitBasisLinearlyIndependentExact: boolean
  readonly explicitBasisAllGeneratorsZeroResidualExact: boolean
  readonly extraCheckBoost111ZeroResidualExact: boolean | null
}

export interface SymmetryGroupTensorAudit {
  readonly groupName: string
  readonly finiteOrder: number | null
  readonly sym2: InvariantDegreeAudit
  readonly sym4: InvariantDegreeAudit
  readonly sym6: InvariantDegreeAudit
}

export interface OneLoopLatticeAuditRow {
  readonly label: string
  readonly symmetryGroup: string
  readonly latticeGridN: number
  readonly momentumModeCount: number
  readonly z2Time00: number
  readonly z2Space11: number
  readonly z2Space22: number
  readonly z2Space33: number
  readonly dim4SpeedSplittingAbs: number
  readonly z4Time0000: number
  readonly z4Mixed0011: number
  readonly z4Space1111: number
  readonly z4Space1122: number
  readonly dim6TemporalSpatialAnisotropyAbs: number
  readonly dim6SpatialCubicAnisotropyAbs: number
}

export interface CausalCutoffAuditRow {
  readonly nCut: number
  readonly futureNullVectorCount: number
  readonly boostXyEscapeFraction: number
  readonly hyperboloidModesCount: number
  readonly relativeBoostViolation: number
}

export interface Test1RadiativeLorentzReport {
  readonly groupOhCrossZt: SymmetryGroupTensorAudit
  readonly groupWF4: SymmetryGroupTensorAudit
  readonly groupO31Z: SymmetryGroupTensorAudit
  readonly oneLoopSingleSpeciesFixedClockOhZt: OneLoopLatticeAuditRow
  readonly oneLoopSingleSpeciesCubicZ4WB4: OneLoopLatticeAuditRow
  readonly oneLoopSingleSpeciesD4WF4: OneLoopLatticeAuditRow
  readonly oneLoopTwoSpeciesD4WF4: OneLoopLatticeAuditRow
  readonly analyticFourthDerivSelfCheckMaxError: number
  readonly chadhaNielsenRg: {
    readonly alphaLow: number
    readonly logRatioMPlOverMe: number
    readonly constantAlphaDampingFactor: number
    readonly runningQed1LoopDampingFactor: number
    readonly runningSmMultiThresholdDampingFactor: number
    readonly runningSmUpperEnvelopeB8DampingFactor: number
    readonly runningQed1LoopElectronPhotonDampingFactor: number
    readonly runningSmMultiThresholdElectronPhotonDampingFactor: number
    readonly runningSmUpperEnvelopeB8ElectronPhotonDampingFactor: number
    readonly fixedClockQedProxyRawDeltaCSq: number
    readonly fixedClockQed1LoopRawSplitting: number
    readonly fixedClockAfterIrRgSplitting: number
    readonly fixedClockAfterIrRgElectronPhotonSplitting: number
    readonly fixedClockAfterIrRgElectronPhotonEnvelopeSplitting: number
    readonly crabNebulaSynchrotronBound: number
    readonly fixedClockExcessOverCrabBoundOrdersOfMagnitude: number
    readonly fixedClockElectronPhotonExcessOverCrabBoundOrdersOfMagnitude: number
    readonly fixedClockElectronPhotonEnvelopeExcessOverCrabBoundOrdersOfMagnitude: number
    readonly wf4Dim8AtLhc10TeV: number
    readonly wf4Dim8AtCrab100TeV: number
    readonly wf4Dim8AtUhecr10e11GeV: number
  }
  readonly lorentzianCausalCutoffTradeoff: {
    readonly rows: readonly CausalCutoffAuditRow[]
    readonly boostViolationPowerLawSlope: number
    readonly oneHopFixedClockNullCount: number
    readonly oneHopFixedClockEscapedCount: number
    readonly oneHopFixedClockBoostXyEscapeFraction: number
    readonly oneHopFixedClockRelativeBoostViolation: number
  }
}

function auditGroupOnDegrees(
  groupName: string,
  finiteOrder: number | null,
  generators: readonly ScaledBigGenerator[],
  explicitBases: {
    readonly deg2: readonly ReadonlyMap<string, bigint>[]
    readonly deg4: readonly ReadonlyMap<string, bigint>[]
    readonly deg6: readonly ReadonlyMap<string, bigint>[]
  },
  extraBoost111Check: boolean,
): SymmetryGroupTensorAudit {
  const runDegree = (
    degree: number,
    basisMaps: readonly ReadonlyMap<string, bigint>[],
  ): InvariantDegreeAudit => {
    const { monomials, indexMap } = buildMonomialBasis(degree)
    const dim = monomials.length
    const stackedRows: bigint[][] = []
    const genOps: bigint[][][] = []

    for (const g of generators) {
      const op = buildSymActionMinusIdentity(g, degree, monomials, indexMap)
      genOps.push(op)
      for (const row of op) stackedRows.push(row)
    }

    // Upper bound on dim_Q ker: nullity mod p for 3 independent primes
    const nullitiesModP = MOD_PRIMES.map((p) => dim - rankModPrime(stackedRows, dim, p))

    // Lower bound on dim_Q ker: exhibit exact BigInt basis vectors satisfying op * v === 0n
    const basisVecs = basisMaps.map((m) => polyFromMap(m, monomials))
    let allZeroExact = true
    for (const v of basisVecs) {
      for (const op of genOps) {
        for (let r = 0; r < dim; r += 1) {
          let sum = 0n
          const row = op[r]!
          for (let c = 0; c < dim; c += 1) {
            if (row[c]! !== 0n && v[c]! !== 0n) sum += row[c]! * v[c]!
          }
          if (sum !== 0n) allZeroExact = false
        }
      }
    }

    // Check extra BOOST_111_GAMMA7 invariance if requested
    let extraBoostZero: boolean | null = null
    if (extraBoost111Check) {
      const op111 = buildSymActionMinusIdentity(
        { name: 'Lambda_111', matrix: BOOST_111_GAMMA7, denom: 1n },
        degree,
        monomials,
        indexMap,
      )
      extraBoostZero = true
      for (const v of basisVecs) {
        for (let r = 0; r < dim; r += 1) {
          let sum = 0n
          const row = op111[r]!
          for (let c = 0; c < dim; c += 1) {
            if (row[c]! !== 0n && v[c]! !== 0n) sum += row[c]! * v[c]!
          }
          if (sum !== 0n) extraBoostZero = false
        }
      }
    }

    // Check linear independence of explicit basis vectors over Q (rank over F_p == basisVecs.length)
    const basisRank = rankModPrime(basisVecs, dim, MOD_PRIMES[0]!)
    const basisIndep = basisRank === basisVecs.length

    const upperBound = Math.min(...nullitiesModP)
    const exactInvariantDim =
      basisIndep && allZeroExact && upperBound === basisVecs.length ? basisVecs.length : -1

    return {
      degree,
      ambientDim: dim,
      exactInvariantDim,
      modularUpperBoundAll3Primes: nullitiesModP,
      explicitBasisCount: basisVecs.length,
      explicitBasisLinearlyIndependentExact: basisIndep,
      explicitBasisAllGeneratorsZeroResidualExact: allZeroExact,
      extraCheckBoost111ZeroResidualExact: extraBoostZero,
    }
  }

  return {
    groupName,
    finiteOrder,
    sym2: runDegree(2, explicitBases.deg2),
    sym4: runDegree(4, explicitBases.deg4),
    sym6: runDegree(6, explicitBases.deg6),
  }
}

interface KineticDerivs {
  readonly kVal: number
  readonly d1: readonly [number, number, number, number]
  readonly d2: readonly [number, number, number, number]
  readonly d3: readonly [number, number, number, number]
  readonly d4: readonly [number, number, number, number]
  // Mixed derivatives for (0, 1) and (1, 2) pairs:
  readonly d01: number
  readonly d001: number
  readonly d011: number
  readonly d0011: number
  readonly d12: number
  readonly d112: number
  readonly d122: number
  readonly d1122: number
}

function evalKineticOhZt(k0: number, k1: number, k2: number, k3: number): KineticDerivs {
  // K(k) = 2(1 - cos k0) + sum_{1 <= i < j <= 3} (1 - cos ki cos kj) = k0^2 + |k_vec|^2 + O(k^4)
  const c0 = Math.cos(k0)
  const s0 = Math.sin(k0)
  const c1 = Math.cos(k1)
  const s1 = Math.sin(k1)
  const c2 = Math.cos(k2)
  const s2 = Math.sin(k2)
  const c3 = Math.cos(k3)
  const s3 = Math.sin(k3)

  const kVal = 2 * (1 - c0) + (1 - c1 * c2) + (1 - c2 * c3) + (1 - c3 * c1)
  const d10 = 2 * s0
  const d11 = s1 * (c2 + c3)
  const d12 = s2 * (c1 + c3)
  const d13 = s3 * (c1 + c2)
  const d20 = 2 * c0
  const d21 = c1 * (c2 + c3)
  const d22 = c2 * (c1 + c3)
  const d23 = c3 * (c1 + c2)

  return {
    kVal,
    d1: [d10, d11, d12, d13],
    d2: [d20, d21, d22, d23],
    d3: [-d10, -d11, -d12, -d13],
    d4: [-d20, -d21, -d22, -d23],
    d01: 0,
    d001: 0,
    d011: 0,
    d0011: 0,
    d12: -s1 * s2,
    d112: -c1 * s2,
    d122: -s1 * c2,
    d1122: -c1 * c2,
  }
}

function evalKineticZ4(k0: number, k1: number, k2: number, k3: number): KineticDerivs {
  const c = [Math.cos(k0), Math.cos(k1), Math.cos(k2), Math.cos(k3)] as const
  const s = [Math.sin(k0), Math.sin(k1), Math.sin(k2), Math.sin(k3)] as const
  const kVal = 2 * (4 - c[0] - c[1] - c[2] - c[3])
  return {
    kVal,
    d1: [2 * s[0], 2 * s[1], 2 * s[2], 2 * s[3]],
    d2: [2 * c[0], 2 * c[1], 2 * c[2], 2 * c[3]],
    d3: [-2 * s[0], -2 * s[1], -2 * s[2], -2 * s[3]],
    d4: [-2 * c[0], -2 * c[1], -2 * c[2], -2 * c[3]],
    d01: 0,
    d001: 0,
    d011: 0,
    d0011: 0,
    d12: 0,
    d112: 0,
    d122: 0,
    d1122: 0,
  }
}

function evalKineticD4(k0: number, k1: number, k2: number, k3: number): KineticDerivs {
  // Exact W(F_4)-invariant 24-neighbor D_4 kinetic operator:
  // K(k) = (2/3) sum_{0 <= mu < nu <= 3} (1 - cos k_mu cos k_nu) = |k|^2 - (1/12) |k|^4 + O(k^6)
  const c0 = Math.cos(k0)
  const s0 = Math.sin(k0)
  const c1 = Math.cos(k1)
  const s1 = Math.sin(k1)
  const c2 = Math.cos(k2)
  const s2 = Math.sin(k2)
  const c3 = Math.cos(k3)
  const s3 = Math.sin(k3)
  const cSum = c0 + c1 + c2 + c3
  const twoThirds = 2 / 3

  const kVal =
    twoThirds * (6 - (c0 * c1 + c0 * c2 + c0 * c3 + c1 * c2 + c1 * c3 + c2 * c3))
  const d10 = twoThirds * s0 * (cSum - c0)
  const d11 = twoThirds * s1 * (cSum - c1)
  const d12 = twoThirds * s2 * (cSum - c2)
  const d13 = twoThirds * s3 * (cSum - c3)
  const d20 = twoThirds * c0 * (cSum - c0)
  const d21 = twoThirds * c1 * (cSum - c1)
  const d22 = twoThirds * c2 * (cSum - c2)
  const d23 = twoThirds * c3 * (cSum - c3)

  return {
    kVal,
    d1: [d10, d11, d12, d13],
    d2: [d20, d21, d22, d23],
    d3: [-d10, -d11, -d12, -d13],
    d4: [-d20, -d21, -d22, -d23],
    d01: -twoThirds * s0 * s1,
    d001: -twoThirds * c0 * s1,
    d011: -twoThirds * s0 * c1,
    d0011: -twoThirds * c0 * c1,
    d12: -twoThirds * s1 * s2,
    d112: -twoThirds * c1 * s2,
    d122: -twoThirds * s1 * c2,
    d1122: -twoThirds * c1 * c2,
  }
}

// Second-shell W(F_4)-invariant kinetic operator combining the 24 dual-24-cell roots
// (+-2,0,0,0) [8] and (+-1,+-1,+-1,+-1) [16]:
// K_dual(k) = (1/4) sum_mu (1 - cos(2 k_mu)) + (1/2) (1 - cos k0 cos k1 cos k2 cos k3)
//           = (1/2) |k|^2 + (1/4) |k|^2? Wait: (1/4)(2 k^2) + (1/2)(k^2 / 2) = (3/4) |k|^2 -> scale by 4/3!
// Check exact normalization:
//   (1/4) sum (1 - cos 2 k_mu) = (1/2) sum k_mu^2 - (1/6) sum k_mu^4
//   (1/2) (1 - prod cos k_mu)  = (1/4) sum k_mu^2 - (1/48) sum k_mu^4 - (1/8) sum_{i<j} k_i^2 k_j^2
// Wait: for exact W(F_4) invariance under s_r, the 24 dual-24-cell vectors are {(+-2,0,0,0) [8], (+-1,+-1,+-1,+-1) [16]},
// giving sum_{v in 24_dual} (1 - cos(v.k)) = 2 sum_mu (1 - cos 2 k_mu) + 16 (1 - prod_mu cos k_mu)!
// Check Taylor expansion:
//   2 * (2 |k|^2 - (2/3) sum k_i^4) + 16 * ((1/2) |k|^2 - (1/24) sum k_i^4 - (1/4) sum_{i<j} k_i^2 k_j^2)
//   = 12 |k|^2 - 2 sum k_i^4 - 4 sum_{i<j} k_i^2 k_j^2 = 12 |k|^2 - 2 (|k|^2)^2!
// Divide by 12 -> K_dual(k) = (1/6) sum_mu (1 - cos 2 k_mu) + (4/3) (1 - cos k0 cos k1 cos k2 cos k3)
//                           = |k|^2 - (1/6) |k|^4 + O(k^6), 100% W(F_4)-invariant!
function evalKineticD4DualShell(k0: number, k1: number, k2: number, k3: number): KineticDerivs {
  const c = [Math.cos(k0), Math.cos(k1), Math.cos(k2), Math.cos(k3)] as const
  const s = [Math.sin(k0), Math.sin(k1), Math.sin(k2), Math.sin(k3)] as const
  const c2 = [Math.cos(2 * k0), Math.cos(2 * k1), Math.cos(2 * k2), Math.cos(2 * k3)] as const
  const s2 = [Math.sin(2 * k0), Math.sin(2 * k1), Math.sin(2 * k2), Math.sin(2 * k3)] as const
  const prod = c[0] * c[1] * c[2] * c[3]
  const kVal = (1 / 6) * (4 - c2[0] - c2[1] - c2[2] - c2[3]) + (4 / 3) * (1 - prod)

  const d1 = [0, 1, 2, 3].map((i) => {
    const other = prod / c[i]!
    // Avoid 0/0 when cos(k_i) == 0
    const safeOther =
      i === 0
        ? c[1] * c[2] * c[3]
        : i === 1
          ? c[0] * c[2] * c[3]
          : i === 2
            ? c[0] * c[1] * c[3]
            : c[0] * c[1] * c[2]
    void other
    return (1 / 3) * s2[i]! + (4 / 3) * s[i]! * safeOther
  }) as [number, number, number, number]

  const d2 = [0, 1, 2, 3].map((i) => {
    const safeOther =
      i === 0
        ? c[1] * c[2] * c[3]
        : i === 1
          ? c[0] * c[2] * c[3]
          : i === 2
            ? c[0] * c[1] * c[3]
            : c[0] * c[1] * c[2]
    return (2 / 3) * c2[i]! + (4 / 3) * c[i]! * safeOther
  }) as [number, number, number, number]

  const d3 = [0, 1, 2, 3].map((i) => {
    const safeOther =
      i === 0
        ? c[1] * c[2] * c[3]
        : i === 1
          ? c[0] * c[2] * c[3]
          : i === 2
            ? c[0] * c[1] * c[3]
            : c[0] * c[1] * c[2]
    return -(4 / 3) * s2[i]! - (4 / 3) * s[i]! * safeOther
  }) as [number, number, number, number]

  const d4 = [0, 1, 2, 3].map((i) => {
    const safeOther =
      i === 0
        ? c[1] * c[2] * c[3]
        : i === 1
          ? c[0] * c[2] * c[3]
          : i === 2
            ? c[0] * c[1] * c[3]
            : c[0] * c[1] * c[2]
    return -(8 / 3) * c2[i]! - (4 / 3) * c[i]! * safeOther
  }) as [number, number, number, number]

  const c23 = c[2] * c[3]
  const c03 = c[0] * c[3]
  return {
    kVal,
    d1,
    d2,
    d3,
    d4,
    d01: -(4 / 3) * s[0] * s[1] * c23,
    d001: -(4 / 3) * c[0] * s[1] * c23,
    d011: -(4 / 3) * s[0] * c[1] * c23,
    d0011: -(4 / 3) * c[0] * c[1] * c23,
    d12: -(4 / 3) * s[1] * s[2] * c03,
    d112: -(4 / 3) * c[1] * s[2] * c03,
    d122: -(4 / 3) * s[1] * c[2] * c03,
    d1122: -(4 / 3) * c[1] * c[2] * c03,
  }
}

function evalInverseFourthDerivs(
  d: KineticDerivs,
  massSq: number,
): {
  readonly f2: readonly [number, number, number, number]
  readonly f4Diag: readonly [number, number, number, number]
  readonly f40011: number
  readonly f41122: number
} {
  const u = d.kVal + massSq
  const invU = 1 / u
  const invU2 = invU * invU
  const invU3 = invU2 * invU
  const invU4 = invU3 * invU
  const invU5 = invU4 * invU

  const f2: [number, number, number, number] = [0, 0, 0, 0]
  const f4Diag: [number, number, number, number] = [0, 0, 0, 0]
  for (let a = 0; a < 4; a += 1) {
    const ua = d.d1[a]!
    const uaa = d.d2[a]!
    const uaaa = d.d3[a]!
    const uaaaa = d.d4[a]!
    f2[a] = -uaa * invU2 + 2 * ua * ua * invU3
    f4Diag[a] =
      -uaaaa * invU2 +
      (8 * ua * uaaa + 6 * uaa * uaa) * invU3 -
      36 * ua * ua * uaa * invU4 +
      24 * ua * ua * ua * ua * invU5
  }

  const mixed = (
    ua: number,
    ub: number,
    uaa: number,
    ubb: number,
    uab: number,
    uaab: number,
    uabb: number,
    uaabb: number,
  ): number =>
    -uaabb * invU2 +
    (4 * uaab * ub + 4 * ua * uabb + 2 * uaa * ubb + 4 * uab * uab) * invU3 -
    (6 * uaa * ub * ub + 6 * ua * ua * ubb + 24 * ua * ub * uab) * invU4 +
    24 * ua * ua * ub * ub * invU5

  const f40011 = mixed(
    d.d1[0],
    d.d1[1],
    d.d2[0],
    d.d2[1],
    d.d01,
    d.d001,
    d.d011,
    d.d0011,
  )
  const f41122 = mixed(
    d.d1[1],
    d.d1[2],
    d.d2[1],
    d.d2[2],
    d.d12,
    d.d112,
    d.d122,
    d.d1122,
  )

  return { f2, f4Diag, f40011, f41122 }
}

function runOneLoopSelfEnergyAudit(
  label: string,
  symmetryGroup: string,
  nGrid: number,
  evenSumOnly: boolean,
  evalA: (k0: number, k1: number, k2: number, k3: number) => KineticDerivs,
  evalB: (k0: number, k1: number, k2: number, k3: number) => KineticDerivs,
  massASq: number,
  massBSq: number,
): OneLoopLatticeAuditRow {
  const step = (2 * Math.PI) / nGrid
  let count = 0
  const z2 = [0, 0, 0, 0]
  let z40000 = 0
  let z41111 = 0
  let z40011 = 0
  let z41122 = 0

  for (let n0 = 0; n0 < nGrid; n0 += 1) {
    const k0 = n0 * step
    for (let n1 = 0; n1 < nGrid; n1 += 1) {
      const k1 = n1 * step
      for (let n2 = 0; n2 < nGrid; n2 += 1) {
        const k2 = n2 * step
        for (let n3 = 0; n3 < nGrid; n3 += 1) {
          if (evenSumOnly && ((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const k3 = n3 * step
          const dA = evalA(k0, k1, k2, k3)
          const propA = 1 / (dA.kVal + massASq)
          const dB = evalB === evalA ? dA : evalB(k0, k1, k2, k3)
          const fB = evalInverseFourthDerivs(dB, massBSq)

          z2[0] = z2[0]! + propA * fB.f2[0]
          z2[1] = z2[1]! + propA * fB.f2[1]
          z2[2] = z2[2]! + propA * fB.f2[2]
          z2[3] = z2[3]! + propA * fB.f2[3]
          z40000 += propA * fB.f4Diag[0]
          z41111 += propA * fB.f4Diag[1]
          z40011 += propA * fB.f40011
          z41122 += propA * fB.f41122
          count += 1
        }
      }
    }
  }

  const invCount = 1 / count
  const z20 = z2[0]! * invCount
  const z21 = z2[1]! * invCount
  const z22 = z2[2]! * invCount
  const z23 = z2[3]! * invCount
  const q0000 = z40000 * invCount
  const q1111 = z41111 * invCount
  const q0011 = z40011 * invCount
  const q1122 = z41122 * invCount

  return {
    label,
    symmetryGroup,
    latticeGridN: nGrid,
    momentumModeCount: count,
    z2Time00: z20,
    z2Space11: z21,
    z2Space22: z22,
    z2Space33: z23,
    dim4SpeedSplittingAbs: Math.abs(z21 - z20),
    z4Time0000: q0000,
    z4Mixed0011: q0011,
    z4Space1111: q1111,
    z4Space1122: q1122,
    dim6TemporalSpatialAnisotropyAbs: Math.abs(q0000 - 3 * q0011),
    dim6SpatialCubicAnisotropyAbs: Math.abs(q1111 - 3 * q1122),
  }
}

export function runTest1RadiativeLorentzProtection(): Test1RadiativeLorentzReport {
  // -----------------------------------------------------------------------------------------------
  // Part 1A: Exact symmetric tensor invariant dimensions via BigInt + multi-prime modular rank
  // -----------------------------------------------------------------------------------------------
  const gensOhZt: readonly ScaledBigGenerator[] = [
    { name: 'swap_12', matrix: GEN_SWAP_12, denom: 1n },
    { name: 'swap_23', matrix: GEN_SWAP_23, denom: 1n },
    { name: 'flip_1', matrix: GEN_FLIP_1, denom: 1n },
    { name: 'flip_0', matrix: GEN_FLIP_0, denom: 1n },
  ]
  const gensWF4: readonly ScaledBigGenerator[] = [
    { name: 'swap_01', matrix: GEN_SWAP_01, denom: 1n },
    { name: 'swap_12', matrix: GEN_SWAP_12, denom: 1n },
    { name: 'swap_23', matrix: GEN_SWAP_23, denom: 1n },
    { name: 'flip_0', matrix: GEN_FLIP_0, denom: 1n },
    { name: 'hadamard_f4', matrix: TWICE_HADAMARD_F4, denom: 2n },
  ]
  const gensO31Z: readonly ScaledBigGenerator[] = [
    { name: 'swap_12', matrix: GEN_SWAP_12, denom: 1n },
    { name: 'swap_23', matrix: GEN_SWAP_23, denom: 1n },
    { name: 'flip_1', matrix: GEN_FLIP_1, denom: 1n },
    { name: 'Lambda_xy', matrix: BOOST_XY_GAMMA3, denom: 1n },
    { name: 'Lambda_yz', matrix: BOOST_YZ_GAMMA3, denom: 1n },
    { name: 'Lambda_zx', matrix: BOOST_ZX_GAMMA3, denom: 1n },
  ]

  const orderOhZt = enumerateFiniteGroupOrder(gensOhZt)
  const orderWF4 = enumerateFiniteGroupOrder(gensWF4)

  // Construct exact BigInt invariant polynomial bases
  const p0Sq = new Map<string, bigint>([['2,0,0,0', 1n]])
  const rSq = new Map<string, bigint>([
    ['0,2,0,0', 1n],
    ['0,0,2,0', 1n],
    ['0,0,0,2', 1n],
  ])
  const pSpace4 = new Map<string, bigint>([
    ['0,4,0,0', 1n],
    ['0,0,4,0', 1n],
    ['0,0,0,4', 1n],
  ])
  const pSpace6 = new Map<string, bigint>([
    ['0,6,0,0', 1n],
    ['0,0,6,0', 1n],
    ['0,0,0,6', 1n],
  ])
  const pSpace222 = new Map<string, bigint>([['0,2,2,2', 1n]])

  const p04 = polyMul(p0Sq, p0Sq)
  const p06 = polyMul(p04, p0Sq)
  const r4 = polyMul(rSq, rSq)
  const r6 = polyMul(r4, rSq)

  // Euclidean isotropic I_2 = p0^2 + p1^2 + p2^2 + p3^2
  const i2Euc = new Map<string, bigint>([
    ['2,0,0,0', 1n],
    ['0,2,0,0', 1n],
    ['0,0,2,0', 1n],
    ['0,0,0,2', 1n],
  ])
  const i2EucSq = polyMul(i2Euc, i2Euc)
  const i2EucCube = polyMul(i2EucSq, i2Euc)

  // Degree-6 Coxeter invariant of W(F_4): S_6(p) = sum_{r in Phi(D_4)} (r . p)^6
  const s6WF4 = new Map<string, bigint>()
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [-1n, 1n]) {
        for (const sj of [-1n, 1n]) {
          const vec: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
          vec[i] = si
          vec[j] = sj
          polyAddInto(s6WF4, polyLinearPower(vec, 6))
        }
      }
    }
  }

  // Minkowski quadratic invariant Q(p) = -p0^2 + p1^2 + p2^2 + p3^2
  const qMink = new Map<string, bigint>([
    ['2,0,0,0', -1n],
    ['0,2,0,0', 1n],
    ['0,0,2,0', 1n],
    ['0,0,0,2', 1n],
  ])
  const qMinkSq = polyMul(qMink, qMink)
  const qMinkCube = polyMul(qMinkSq, qMink)

  const groupOhCrossZt = auditGroupOnDegrees(
    'O_h x Z_t (fixed-clock)',
    orderOhZt,
    gensOhZt,
    {
      deg2: [p0Sq, rSq],
      deg4: [p04, polyMul(p0Sq, rSq), r4, pSpace4],
      deg6: [
        p06,
        polyMul(p04, rSq),
        polyMul(p0Sq, r4),
        polyMul(p0Sq, pSpace4),
        r6,
        polyMul(rSq, pSpace4),
        pSpace6,
        // wait: check if pSpace6 vs pSpace222 spans symmetric deg-3 in (p1^2,p2^2,p3^2):
        // e1^3 (r6), e1*sum p^4, sum p^6 have dimension 3 (same as e1^3, e1 e2, e3)!
      ],
    },
    false,
  )
  void pSpace222

  const groupWF4 = auditGroupOnDegrees(
    'W(F_4) (Euclidean D_4 24-cell)',
    orderWF4,
    gensWF4,
    {
      deg2: [i2Euc],
      deg4: [i2EucSq],
      deg6: [i2EucCube, s6WF4],
    },
    false,
  )

  const groupO31Z = auditGroupOnDegrees(
    'Gamma = <O_h, Lambda_xy, Lambda_yz, Lambda_zx> < O^+(3, 1; Z)',
    null,
    gensO31Z,
    {
      deg2: [qMink],
      deg4: [qMinkSq],
      deg6: [qMinkCube],
    },
    true,
  )

  // -----------------------------------------------------------------------------------------------
  // Part 1B: Analytic 4th-derivative self-check & Live 1-loop 4D BZ self-energy + Chadha-Nielsen RG
  // -----------------------------------------------------------------------------------------------
  // Verify evalInverseFourthDerivs against 4th-order Richardson-extrapolated FD at a generic point
  const testK: readonly [number, number, number, number] = [0.73, 1.19, 0.41, 1.63]
  const testMassSq = 0.49
  const hFd = 0.015
  let analyticFourthDerivSelfCheckMaxError = 0
  for (const evalFn of [evalKineticOhZt, evalKineticZ4, evalKineticD4, evalKineticD4DualShell]) {
    const fAt = (p0: number, p1: number, p2: number, p3: number): number =>
      1 / (evalFn(p0, p1, p2, p3).kVal + testMassSq)
    const exactD = evalInverseFourthDerivs(evalFn(testK[0], testK[1], testK[2], testK[3]), testMassSq)
    const d4PureAt = (h: number): number =>
      (fAt(testK[0] - 2 * h, testK[1], testK[2], testK[3]) -
        4 * fAt(testK[0] - h, testK[1], testK[2], testK[3]) +
        6 * fAt(testK[0], testK[1], testK[2], testK[3]) -
        4 * fAt(testK[0] + h, testK[1], testK[2], testK[3]) +
        fAt(testK[0] + 2 * h, testK[1], testK[2], testK[3])) /
      h ** 4
    const fd0000 = (4 * d4PureAt(hFd) - d4PureAt(2 * hFd)) / 3
    const d4MixedAt = (h: number): number => {
      const d2_1 = (p0: number): number =>
        (fAt(p0, testK[1] - h, testK[2], testK[3]) -
          2 * fAt(p0, testK[1], testK[2], testK[3]) +
          fAt(p0, testK[1] + h, testK[2], testK[3])) /
        (h * h)
      return (d2_1(testK[0] - h) - 2 * d2_1(testK[0]) + d2_1(testK[0] + h)) / (h * h)
    }
    const fd0011 = (4 * d4MixedAt(hFd) - d4MixedAt(2 * hFd)) / 3
    analyticFourthDerivSelfCheckMaxError = Math.max(
      analyticFourthDerivSelfCheckMaxError,
      Math.abs(exactD.f4Diag[0] - fd0000),
      Math.abs(exactD.f40011 - fd0011),
    )
  }

  const bzN = 12
  const mSqA = 0.25
  const mSqB = 0.64
  const oneLoopSingleSpeciesFixedClockOhZt = runOneLoopSelfEnergyAudit(
    'Fixed-clock O_h x Z_t (D_3 space + 1D time, tree c=1)',
    'O_h x Z_t',
    bzN,
    false,
    evalKineticOhZt,
    evalKineticOhZt,
    mSqA,
    mSqA,
  )
  const oneLoopSingleSpeciesCubicZ4WB4 = runOneLoopSelfEnergyAudit(
    'Euclidean cubic Z^4 (tree c=1)',
    'W(B_4)',
    bzN,
    false,
    evalKineticZ4,
    evalKineticZ4,
    mSqA,
    mSqA,
  )
  const oneLoopSingleSpeciesD4WF4 = runOneLoopSelfEnergyAudit(
    'Euclidean D_4 24-cell (tree c=1, D_4^* invariant BZ)',
    'W(F_4)',
    bzN,
    true,
    evalKineticD4,
    evalKineticD4,
    mSqA,
    mSqA,
  )
  const oneLoopTwoSpeciesD4WF4 = runOneLoopSelfEnergyAudit(
    'Two-species D_4 (24-root A + 24-dual-shell B, m_A != m_B)',
    'W(F_4)',
    bzN,
    true,
    evalKineticD4,
    evalKineticD4DualShell,
    mSqA,
    mSqB,
  )

  // Chadha-Nielsen QED 1-loop IR RG running from k_UV = M_Pl = 1.2209e19 GeV down to m_e = 5.1099895e-4 GeV:
  //   1. Flavor-nonsinglet fermion splitting (c_e - c_mu, fixed photon):
  //        mu d(Delta c_ns)/d(mu) = +(4 alpha(mu) / (3 pi)) Delta c_ns
  //        D_ns(b_1, alpha_0, t) = (1 - (2 b_1 alpha_0 / (3 pi)) t)^{2 / b_1}
  //   2. Full electron-photon splitting (c_e - c_gamma, including photon vacuum polarization
  //      mu d(c_gamma)/d(mu) = -(2 alpha(mu) / (3 pi)) sum_f N_c Q_f^2 (c_f - c_gamma)):
  //        mu d(Delta c_eg)/d(mu) = +((4 + 2 b_1) alpha(mu) / (3 pi)) Delta c_eg
  //        D_eg(b_1, alpha_0, t) = (1 - (2 b_1 alpha_0 / (3 pi)) t)^{1 + 2 / b_1}
  //      (where b_1 = 8 is the full SM upper envelope on alpha(mu) and the damping rate, giving a lower bound on D_eg).
  const alphaLow = 1 / 137.035999084
  const mPlGeV = 1.2209e19
  const mEGeV = 5.1099895e-4
  const logRatioMPlOverMe = Math.log(mPlGeV / mEGeV)
  const constantAlphaDampingFactor = Math.exp(-((4 * alphaLow) / (3 * Math.PI)) * logRatioMPlOverMe)

  // 1-loop running QED coupling (1 charged Dirac fermion, b_1 = 1):
  //   D_ns(1) = (1 - x)^2, D_eg(1) = (1 - x)^3 where x = (2 alpha_0 / (3 pi)) ln(M_Pl / m_e).
  const xQed1 = ((2 * alphaLow) / (3 * Math.PI)) * logRatioMPlOverMe
  const qedDenom = 1 - xQed1
  const runningQed1LoopDampingFactor = qedDenom * qedDenom
  const runningQed1LoopElectronPhotonDampingFactor = qedDenom * qedDenom * qedDenom

  // Full SM b_1 = 8 upper envelope (all 3 generations active across entire range -> lower bound on D):
  const smEnvDenom = 1 - 8 * xQed1
  const runningSmUpperEnvelopeB8DampingFactor = smEnvDenom ** (2 / 8)
  const runningSmUpperEnvelopeB8ElectronPhotonDampingFactor = smEnvDenom ** (1 + 2 / 8)

  // Multi-threshold SM charged-fermion QED running (m_e -> m_mu -> m_tau -> m_c -> m_b -> m_t -> M_Pl)
  // Deterministic 2000-step midpoint integration for both flavor-nonsinglet (4 alpha / 3 pi) and
  // full universal fermion-photon ((4 + 2 sum N_c Q_f^2) alpha / 3 pi).
  const smSteps = 2000
  const dT = logRatioMPlOverMe / smSteps
  let invAlpha = 1 / alphaLow
  let integralSmNs = 0
  let integralSmEg = 0
  // Thresholds in GeV and sum(N_c Q_f^2) added per threshold (u,d,s lumped around 0.2 GeV for conservative bound)
  const thresholds: readonly { readonly massGeV: number; readonly sumNcQ2: number }[] = [
    { massGeV: 0.000511, sumNcQ2: 1 }, // e
    { massGeV: 0.10566, sumNcQ2: 1 }, // mu
    { massGeV: 0.2, sumNcQ2: 3 * (4 / 9 + 1 / 9 + 1 / 9) }, // u, d, s
    { massGeV: 1.27, sumNcQ2: 3 * (4 / 9) }, // c
    { massGeV: 1.7769, sumNcQ2: 1 }, // tau
    { massGeV: 4.18, sumNcQ2: 3 * (1 / 9) }, // b
    { massGeV: 172.7, sumNcQ2: 3 * (4 / 9) }, // t
  ]
  for (let s = 0; s < smSteps; s += 1) {
    const tMid = (s + 0.5) * dT
    const mu = mEGeV * Math.exp(tMid)
    let activeSumQ2 = 0
    for (const th of thresholds) {
      if (mu >= th.massGeV) activeSumQ2 += th.sumNcQ2
    }
    const alphaHere = 1 / invAlpha
    integralSmNs += ((4 * alphaHere) / (3 * Math.PI)) * dT
    integralSmEg += (((4 + 2 * activeSumQ2) * alphaHere) / (3 * Math.PI)) * dT
    // Advance 1/alpha_em: d(1/alpha)/d(ln mu) = -(2 / (3 pi)) sum(N_c Q_f^2)
    invAlpha = Math.max(25, invAlpha - ((2 / (3 * Math.PI)) * activeSumQ2) * dT)
  }
  const runningSmMultiThresholdDampingFactor = Math.exp(-integralSmNs)
  const runningSmMultiThresholdElectronPhotonDampingFactor = Math.exp(-integralSmEg)

  // Scale our fixed-clock O_h x Z_t 1-loop scalar-bubble QED-coupling proxy by g^2 = 4 pi alpha:
  //   delta(c^2) = (1/2) g^2 |Delta Z_2|  =>  delta c = (1/2) delta(c^2) = (1/4) g^2 |Delta Z_2|!
  const qedLoopPrefactor = 4 * Math.PI * alphaLow
  const fixedClockQedProxyRawDeltaCSq =
    0.5 * qedLoopPrefactor * oneLoopSingleSpeciesFixedClockOhZt.dim4SpeedSplittingAbs
  const fixedClockQed1LoopRawSplitting = 0.5 * fixedClockQedProxyRawDeltaCSq
  const fixedClockAfterIrRgSplitting =
    fixedClockQed1LoopRawSplitting * runningSmMultiThresholdDampingFactor
  const fixedClockAfterIrRgElectronPhotonSplitting =
    fixedClockQed1LoopRawSplitting * runningSmMultiThresholdElectronPhotonDampingFactor
  const fixedClockAfterIrRgElectronPhotonEnvelopeSplitting =
    fixedClockQed1LoopRawSplitting * runningSmUpperEnvelopeB8ElectronPhotonDampingFactor
  const crabNebulaSynchrotronBound = 1e-15
  const fixedClockExcessOverCrabBoundOrdersOfMagnitude = Math.log10(
    fixedClockAfterIrRgSplitting / crabNebulaSynchrotronBound,
  )
  const fixedClockElectronPhotonExcessOverCrabBoundOrdersOfMagnitude = Math.log10(
    fixedClockAfterIrRgElectronPhotonSplitting / crabNebulaSynchrotronBound,
  )
  const fixedClockElectronPhotonEnvelopeExcessOverCrabBoundOrdersOfMagnitude = Math.log10(
    fixedClockAfterIrRgElectronPhotonEnvelopeSplitting / crabNebulaSynchrotronBound,
  )

  const wf4Dim8AtLhc10TeV = (1e4 / mPlGeV) ** 4
  const wf4Dim8AtCrab100TeV = (1e5 / mPlGeV) ** 4
  const wf4Dim8AtUhecr10e11GeV = (1e11 / mPlGeV) ** 4

  // -----------------------------------------------------------------------------------------------
  // Part 1C: Honest Lorentzian O^+(3, 1; Z) finite time-shell cutoff trade-off
  // -----------------------------------------------------------------------------------------------
  // Enumerate D_{3, 1} vectors with v0 > 0 and proper time squared tau^2 = v0^2 - |v_vec|^2 in {0, 2}.
  // Test (1) exact escape fraction of null rays under Lambda_xy (including N_cut = 1 where 4/6 = 66.7%
  // escape and (1, -1, 0, 0), (1, 0, -1, 0) stay at v'_0 = 1), and (2) exact boost non-invariance of
  // the sharp time-shell-cutoff hyperboloid sum I_{N_cut}(p) = sum_{v in H_2, 1 <= v0 <= N_cut} (1 + eta(p, v)^2)^{-2}
  // evaluated at p = (2.2, 0, 0, 0) vs its exact Lambda_xy boost p' = Lambda_xy p!
  // On the INFINITE hyperboloid H_2 (which Lambda_xy maps bijectively onto itself), any O^+(3,1;Z)-invariant
  // sum agrees at p and p'; truncating at time shell N_cut breaks O^+(3,1;Z) -> O_h!
  const pProbe: readonly [number, number, number, number] = [2.2, 0.0, 0.0, 0.0]
  // Boosted contravariant wavevector p' = Lambda_xy p (note Lambda_xy^T eta Lambda_xy = eta, so
  // eta(p', Lambda_xy v) = eta(p, v) identically on the infinite hyperboloid H_2!)
  const pBoosted: readonly [number, number, number, number] = [
    3 * pProbe[0] + 2 * pProbe[1] + 2 * pProbe[2],
    2 * pProbe[0] + 2 * pProbe[1] + 1 * pProbe[2],
    2 * pProbe[0] + 1 * pProbe[1] + 2 * pProbe[2],
    pProbe[3],
  ]

  // On the 3D hyperboloid H_2 = {v in D_{3,1}: v0 > 0, v0^2 - |v|^2 = 2}, the infinite sum
  //   I_inf(p) = sum_{v in H_2} (1 + eta(p, v)^2)^{-2}
  // is 100% O^+(3, 1; Z)-invariant because Lambda_xy permutes H_2 bijectively.
  // Since the lattice shell density grows as ~ v0 and the summand decays as ~ v0^{-4},
  // truncating to |v0| <= N_cut introduces an O(1 / N_cut^2) boost violation!
  // Audited time shells: N_cut in {1, 4, 8, 12, 16, 24, 32} (with N_cut = 1 audited on H_0 since H_2 is empty at v0 = 1).
  const nCuts = [4, 8, 12, 16, 24, 32] as const
  const maxNCut = 32
  const h0ByV0: [number, number, number, number][][] = Array.from({ length: maxNCut + 1 }, () => [])
  const h2ByV0: [number, number, number, number][][] = Array.from({ length: maxNCut + 1 }, () => [])

  for (let v0 = 1; v0 <= maxNCut; v0 += 1) {
    const v0Sq = v0 * v0
    for (let v1 = -v0; v1 <= v0; v1 += 1) {
      const rem1 = v0Sq - v1 * v1
      if (rem1 < 0) continue
      const maxV2 = Math.floor(Math.sqrt(rem1))
      for (let v2 = -maxV2; v2 <= maxV2; v2 += 1) {
        const rem2 = rem1 - v2 * v2
        if (rem2 < 0) continue
        // Check tau^2 = 0 (v3^2 = rem2) and tau^2 = 2 (v3^2 = rem2 - 2)
        const r0 = Math.round(Math.sqrt(rem2))
        if (r0 * r0 === rem2) {
          const vals = r0 === 0 ? [0] : [-r0, r0]
          for (const v3 of vals) {
            if (((v0 + v1 + v2 + v3) & 1) === 0) {
              h0ByV0[v0]!.push([v0, v1, v2, v3])
            }
          }
        }
        const remTau2 = rem2 - 2
        if (remTau2 >= 0) {
          const r2 = Math.round(Math.sqrt(remTau2))
          if (r2 * r2 === remTau2) {
            const vals = r2 === 0 ? [0] : [-r2, r2]
            for (const v3 of vals) {
              if (((v0 + v1 + v2 + v3) & 1) === 0) {
                h2ByV0[v0]!.push([v0, v1, v2, v3])
              }
            }
          }
        }
      }
    }
  }

  const etaDot = (
    a: readonly [number, number, number, number],
    b: readonly [number, number, number, number],
  ): number => -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

  // Check 1-hop fixed-clock null operator (N_cut = 1, 6 future null rays; exact Lambda_xy escape count):
  let oneHopP = 0
  let oneHopPB = 0
  let oneHopFixedClockNullCount = 0
  let oneHopFixedClockEscapedCount = 0
  for (const v of h0ByV0[1]!) {
    oneHopFixedClockNullCount += 1
    const boostedV0 = 3 * v[0] + 2 * v[1] + 2 * v[2]
    if (boostedV0 > 1) oneHopFixedClockEscapedCount += 1
    const dp = etaDot(pProbe, v)
    const dpb = etaDot(pBoosted, v)
    oneHopP += 1 / (1 + dp * dp) ** 2
    oneHopPB += 1 / (1 + dpb * dpb) ** 2
  }
  const oneHopFixedClockBoostXyEscapeFraction =
    oneHopFixedClockEscapedCount / oneHopFixedClockNullCount
  const oneHopFixedClockRelativeBoostViolation = Math.abs(oneHopPB - oneHopP) / Math.abs(oneHopP)

  const causalRows: CausalCutoffAuditRow[] = []
  for (const nCut of nCuts) {
    let nullCount = 0
    let escapedCount = 0
    let h2Count = 0
    let sumP = 0
    let sumPB = 0
    for (let v0 = 1; v0 <= nCut; v0 += 1) {
      for (const v of h0ByV0[v0]!) {
        nullCount += 1
        const boostedV0 = 3 * v[0] + 2 * v[1] + 2 * v[2]
        if (boostedV0 > nCut) escapedCount += 1
      }
      for (const v of h2ByV0[v0]!) {
        h2Count += 1
        const dp = etaDot(pProbe, v)
        const dpb = etaDot(pBoosted, v)
        sumP += 1 / (1 + dp * dp) ** 2
        sumPB += 1 / (1 + dpb * dpb) ** 2
      }
    }
    causalRows.push({
      nCut,
      futureNullVectorCount: nullCount,
      boostXyEscapeFraction: escapedCount / nullCount,
      hyperboloidModesCount: h2Count,
      relativeBoostViolation: Math.abs(sumPB - sumP) / Math.abs(sumP),
    })
  }
  // Fit power-law slope on asymptotic shells N_cut in {8, 12, 16, 24, 32} (of full {1, 4, 8, 12, 16, 24, 32})
  const asymRows = causalRows.filter((r) => r.nCut >= 8)
  const boostViolationPowerLawSlope = logLogSlope(
    asymRows.map((r) => r.nCut),
    asymRows.map((r) => r.relativeBoostViolation),
  )

  return {
    groupOhCrossZt,
    groupWF4,
    groupO31Z,
    oneLoopSingleSpeciesFixedClockOhZt,
    oneLoopSingleSpeciesCubicZ4WB4,
    oneLoopSingleSpeciesD4WF4,
    oneLoopTwoSpeciesD4WF4,
    analyticFourthDerivSelfCheckMaxError,
    chadhaNielsenRg: {
      alphaLow,
      logRatioMPlOverMe,
      constantAlphaDampingFactor,
      runningQed1LoopDampingFactor,
      runningSmMultiThresholdDampingFactor,
      runningSmUpperEnvelopeB8DampingFactor,
      runningQed1LoopElectronPhotonDampingFactor,
      runningSmMultiThresholdElectronPhotonDampingFactor,
      runningSmUpperEnvelopeB8ElectronPhotonDampingFactor,
      fixedClockQedProxyRawDeltaCSq,
      fixedClockQed1LoopRawSplitting,
      fixedClockAfterIrRgSplitting,
      fixedClockAfterIrRgElectronPhotonSplitting,
      fixedClockAfterIrRgElectronPhotonEnvelopeSplitting,
      crabNebulaSynchrotronBound,
      fixedClockExcessOverCrabBoundOrdersOfMagnitude,
      fixedClockElectronPhotonExcessOverCrabBoundOrdersOfMagnitude,
      fixedClockElectronPhotonEnvelopeExcessOverCrabBoundOrdersOfMagnitude,
      wf4Dim8AtLhc10TeV,
      wf4Dim8AtCrab100TeV,
      wf4Dim8AtUhecr10e11GeV,
    },
    lorentzianCausalCutoffTradeoff: {
      rows: causalRows,
      boostViolationPowerLawSlope,
      oneHopFixedClockNullCount,
      oneHopFixedClockEscapedCount,
      oneHopFixedClockBoostXyEscapeFraction,
      oneHopFixedClockRelativeBoostViolation,
    },
  }
}

// =================================================================================================
// TEST 2: EXACT FINITE-a_0 D_4 REGGE ZERO MODES, NON-ABELIAN BIANCHI, & BAHR-DITTRICH S^4
// =================================================================================================

type U2 = readonly [number, number, number, number]

// Edge index order for a 4-simplex (vertices 0, 1, 2, 3, 4)
const PAIR_INDEX_4S: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 3],
  [2, 4],
  [3, 4],
]

// Opposite triangle vertex triple for each edge (i, j)
const OPP_TRIPLE_4S: readonly (readonly [number, number, number])[] = [
  [2, 3, 4],
  [1, 3, 4],
  [1, 2, 4],
  [1, 2, 3],
  [0, 3, 4],
  [0, 2, 4],
  [0, 2, 3],
  [0, 1, 4],
  [0, 1, 3],
  [0, 1, 2],
]

function modPos(x: number, period: number): number {
  const r = x % period
  return r < 0 ? r + period : r
}

interface PeriodicD4Complex {
  readonly nGrid: number
  readonly vertexCount: number
  readonly vertexCoords: readonly [number, number, number, number][]
  readonly edgeCount: number
  readonly edgeEndpoints: readonly [number, number][]
  readonly edgeDeltas: readonly [number, number, number, number][]
  readonly edgeMidpoints: readonly [number, number, number, number][]
  readonly triangleCount: number
  readonly triangleEdges: readonly [number, number, number][]
  readonly tetrahedronCount: number
  readonly nonManifoldTetrahedraCount: number
  readonly simplexCount: number
  readonly simplexEdges: readonly (readonly number[])[]
  readonly simplexOppTriangles: readonly (readonly number[])[]
  readonly eulerCharacteristic: number
  readonly edgeToTriangles: readonly (readonly number[])[]
  readonly edgeToSimplices: readonly (readonly number[])[]
}

function buildPeriodicD4Complex(nGrid: number): PeriodicD4Complex {
  const period2 = 2 * nGrid
  const vertexMap = new Map<string, number>()
  const vertexCoords: [number, number, number, number][] = []

  const getWrappedVertexId = (u: U2): number => {
    const w0 = modPos(u[0], period2)
    const w1 = modPos(u[1], period2)
    const w2 = modPos(u[2], period2)
    const w3 = modPos(u[3], period2)
    const key = `${w0},${w1},${w2},${w3}`
    const existing = vertexMap.get(key)
    if (existing !== undefined) return existing
    const id = vertexCoords.length
    vertexMap.set(key, id)
    vertexCoords.push([w0 / period2, w1 / period2, w2 / period2, w3 / period2])
    return id
  }

  // Canonical D_4 16-cell honeycomb {3, 3, 4, 3} on Z^4 U (Z^4 + (1/2)^4)
  const rawSimplices: [U2, U2, U2, U2, U2][] = []
  const coordPairs: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
    [1, 2, 0, 3],
    [1, 3, 0, 2],
    [2, 3, 0, 1],
  ]
  const shiftU2 = (base: U2, d0: number, d1: number, d2: number, d3: number): U2 => [
    base[0] + d0,
    base[1] + d1,
    base[2] + d2,
    base[3] + d3,
  ]
  const basisVec = (axis: number, amount: number): [number, number, number, number] => {
    const out: [number, number, number, number] = [0, 0, 0, 0]
    out[axis] = amount
    return out
  }
  const addVec = (a: U2, b: readonly [number, number, number, number]): U2 => [
    a[0] + b[0],
    a[1] + b[1],
    a[2] + b[2],
    a[3] + b[3],
  ]

  for (let i0 = 0; i0 < nGrid; i0 += 1) {
    for (let i1 = 0; i1 < nGrid; i1 += 1) {
      for (let i2 = 0; i2 < nGrid; i2 += 1) {
        for (let i3 = 0; i3 < nGrid; i3 += 1) {
          const base: U2 = [2 * i0, 2 * i1, 2 * i2, 2 * i3]
          const body = shiftU2(base, 1, 1, 1, 1)
          for (const [alpha, beta, gamma, delta] of coordPairs) {
            const pA0 = base
            const pA1 = addVec(addVec(base, basisVec(alpha, 2)), basisVec(beta, 2))
            const pairB: readonly [U2, U2] = [
              addVec(base, basisVec(alpha, 2)),
              addVec(base, basisVec(beta, 2)),
            ]
            const pairC: readonly [U2, U2] = [
              addVec(addVec(body, basisVec(gamma, -2)), basisVec(delta, -2)),
              body,
            ]
            const pairD: readonly [U2, U2] = [
              addVec(body, basisVec(delta, -2)),
              addVec(body, basisVec(gamma, -2)),
            ]
            for (let sB = 0; sB < 2; sB += 1) {
              for (let sC = 0; sC < 2; sC += 1) {
                for (let sD = 0; sD < 2; sD += 1) {
                  rawSimplices.push([pA0, pA1, pairB[sB]!, pairC[sC]!, pairD[sD]!])
                }
              }
            }
          }
        }
      }
    }
  }

  const canonicalKey = (pts: readonly U2[]): string => {
    let minId = Number.MAX_SAFE_INTEGER
    let anchorIdx = 0
    const ids: number[] = []
    for (let i = 0; i < pts.length; i += 1) {
      const id = getWrappedVertexId(pts[i]!)
      ids.push(id)
      if (id < minId) {
        minId = id
        anchorIdx = i
      }
    }
    const anchor = pts[anchorIdx]!
    const shift0 = Math.floor(anchor[0] / period2) * period2
    const shift1 = Math.floor(anchor[1] / period2) * period2
    const shift2 = Math.floor(anchor[2] / period2) * period2
    const shift3 = Math.floor(anchor[3] / period2) * period2
    const order = ids
      .map((id, idx) => ({ id, idx }))
      .sort((a, b) => a.id - b.id)
    return order
      .map(({ idx }) => {
        const p = pts[idx]!
        return `${p[0] - shift0},${p[1] - shift1},${p[2] - shift2},${p[3] - shift3}`
      })
      .join('|')
  }

  const edgeMap = new Map<string, number>()
  const edgeEndpoints: [number, number][] = []
  const edgeDeltas: [number, number, number, number][] = []
  const edgeMidpoints: [number, number, number, number][] = []

  const getEdgeId = (u: U2, v: U2): number => {
    const key = canonicalKey([u, v])
    const existing = edgeMap.get(key)
    if (existing !== undefined) return existing
    const id = edgeEndpoints.length
    edgeMap.set(key, id)
    edgeEndpoints.push([getWrappedVertexId(u), getWrappedVertexId(v)])
    edgeDeltas.push([
      (v[0] - u[0]) / period2,
      (v[1] - u[1]) / period2,
      (v[2] - u[2]) / period2,
      (v[3] - u[3]) / period2,
    ])
    edgeMidpoints.push([
      modPos(u[0] + v[0], 2 * period2) / (2 * period2),
      modPos(u[1] + v[1], 2 * period2) / (2 * period2),
      modPos(u[2] + v[2], 2 * period2) / (2 * period2),
      modPos(u[3] + v[3], 2 * period2) / (2 * period2),
    ])
    return id
  }

  const triMap = new Map<string, number>()
  const triangleEdges: [number, number, number][] = []

  const getTriId = (a: U2, b: U2, c: U2): number => {
    const key = canonicalKey([a, b, c])
    const existing = triMap.get(key)
    if (existing !== undefined) return existing
    const id = triangleEdges.length
    triMap.set(key, id)
    triangleEdges.push([getEdgeId(a, b), getEdgeId(b, c), getEdgeId(a, c)])
    return id
  }

  const tetCountMap = new Map<string, number>()
  const simplexEdges: number[][] = []
  const simplexOppTriangles: number[][] = []

  for (const s of rawSimplices) {
    const eIds: number[] = []
    const oppTriIds: number[] = []
    for (let k = 0; k < 10; k += 1) {
      const [i, j] = PAIR_INDEX_4S[k]!
      eIds.push(getEdgeId(s[i]!, s[j]!))
      const [t0, t1, t2] = OPP_TRIPLE_4S[k]!
      oppTriIds.push(getTriId(s[t0]!, s[t1]!, s[t2]!))
    }
    simplexEdges.push(eIds)
    simplexOppTriangles.push(oppTriIds)

    for (let omit = 0; omit < 5; omit += 1) {
      const tetPts: U2[] = []
      for (let k = 0; k < 5; k += 1) {
        if (k !== omit) tetPts.push(s[k]!)
      }
      const tetKey = canonicalKey(tetPts)
      tetCountMap.set(tetKey, (tetCountMap.get(tetKey) ?? 0) + 1)
    }
  }

  let nonManifoldTetrahedraCount = 0
  for (const count of tetCountMap.values()) {
    if (count !== 2) nonManifoldTetrahedraCount += 1
  }

  const V = vertexCoords.length
  const E = edgeEndpoints.length
  const F = triangleEdges.length
  const T = tetCountMap.size
  const P = rawSimplices.length

  const edgeToTriangles: number[][] = Array.from({ length: E }, () => [])
  for (let t = 0; t < F; t += 1) {
    const [e0, e1, e2] = triangleEdges[t]!
    edgeToTriangles[e0]!.push(t)
    edgeToTriangles[e1]!.push(t)
    edgeToTriangles[e2]!.push(t)
  }

  const edgeToSimplices: number[][] = Array.from({ length: E }, () => [])
  for (let s = 0; s < P; s += 1) {
    const eIds = simplexEdges[s]!
    for (let k = 0; k < 10; k += 1) {
      edgeToSimplices[eIds[k]!]!.push(s)
    }
  }

  return {
    nGrid,
    vertexCount: V,
    vertexCoords,
    edgeCount: E,
    edgeEndpoints,
    edgeDeltas,
    edgeMidpoints,
    triangleCount: F,
    triangleEdges,
    tetrahedronCount: T,
    nonManifoldTetrahedraCount,
    simplexCount: P,
    simplexEdges,
    simplexOppTriangles,
    eulerCharacteristic: V - E + F - T + P,
    edgeToTriangles,
    edgeToSimplices,
  }
}

// Fast exact 4x4 Cholesky inverse Gram -> 4-volume + all 10 flat Euclidean dihedral angles
function compute4SimplexVolumeAndDihedrals(
  s: readonly number[],
  outAngles: Float64Array,
): number {
  const s01 = s[0]!
  const s02 = s[1]!
  const s03 = s[2]!
  const s04 = s[3]!
  const s12 = s[4]!
  const s13 = s[5]!
  const s14 = s[6]!
  const s23 = s[7]!
  const s24 = s[8]!
  const s34 = s[9]!

  const a00 = s01
  const a01 = 0.5 * (s01 + s02 - s12)
  const a02 = 0.5 * (s01 + s03 - s13)
  const a03 = 0.5 * (s01 + s04 - s14)
  const a11 = s02
  const a12 = 0.5 * (s02 + s03 - s23)
  const a13 = 0.5 * (s02 + s04 - s24)
  const a22 = s03
  const a23 = 0.5 * (s03 + s04 - s34)
  const a33 = s04

  const l00 = Math.sqrt(a00)
  const l10 = a01 / l00
  const l20 = a02 / l00
  const l30 = a03 / l00

  const l11 = Math.sqrt(a11 - l10 * l10)
  const l21 = (a12 - l20 * l10) / l11
  const l31 = (a13 - l30 * l10) / l11

  const l22 = Math.sqrt(a22 - l20 * l20 - l21 * l21)
  const l32 = (a23 - l30 * l20 - l31 * l21) / l22

  const l33 = Math.sqrt(a33 - l30 * l30 - l31 * l31 - l32 * l32)
  const vol4 = (l00 * l11 * l22 * l33) / 24

  const u00 = 1 / l00
  const u11 = 1 / l11
  const u22 = 1 / l22
  const u33 = 1 / l33
  const u10 = -l10 * u00 * u11
  const u21 = -l21 * u11 * u22
  const u20 = -(l20 * u00 + l21 * u10) * u22
  const u32 = -l32 * u22 * u33
  const u31 = -(l31 * u11 + l32 * u21) * u33
  const u30 = -(l30 * u00 + l31 * u10 + l32 * u20) * u33

  const g11 = u00 * u00 + u10 * u10 + u20 * u20 + u30 * u30
  const g12 = u10 * u11 + u20 * u21 + u30 * u31
  const g13 = u20 * u22 + u30 * u32
  const g14 = u30 * u33
  const g22 = u11 * u11 + u21 * u21 + u31 * u31
  const g23 = u21 * u22 + u31 * u32
  const g24 = u31 * u33
  const g33 = u22 * u22 + u32 * u32
  const g34 = u32 * u33
  const g44 = u33 * u33

  const h01 = -(g11 + g12 + g13 + g14)
  const h02 = -(g12 + g22 + g23 + g24)
  const h03 = -(g13 + g23 + g33 + g34)
  const h04 = -(g14 + g24 + g34 + g44)
  const h00 = -(h01 + h02 + h03 + h04)

  const clamp = (x: number): number => (x < -1 ? -1 : x > 1 ? 1 : x)
  outAngles[0] = Math.acos(clamp(-h01 / Math.sqrt(h00 * g11)))
  outAngles[1] = Math.acos(clamp(-h02 / Math.sqrt(h00 * g22)))
  outAngles[2] = Math.acos(clamp(-h03 / Math.sqrt(h00 * g33)))
  outAngles[3] = Math.acos(clamp(-h04 / Math.sqrt(h00 * g44)))
  outAngles[4] = Math.acos(clamp(-g12 / Math.sqrt(g11 * g22)))
  outAngles[5] = Math.acos(clamp(-g13 / Math.sqrt(g11 * g33)))
  outAngles[6] = Math.acos(clamp(-g14 / Math.sqrt(g11 * g44)))
  outAngles[7] = Math.acos(clamp(-g23 / Math.sqrt(g22 * g33)))
  outAngles[8] = Math.acos(clamp(-g24 / Math.sqrt(g22 * g44)))
  outAngles[9] = Math.acos(clamp(-g34 / Math.sqrt(g33 * g44)))
  return vol4
}

function triangleAreaFromSq(s0: number, s1: number, s2: number): number {
  const disc = 2 * (s0 * s1 + s1 * s2 + s2 * s0) - (s0 * s0 + s1 * s1 + s2 * s2)
  return 0.25 * Math.sqrt(Math.max(0, disc))
}

function dTriangleAreaDl0(s0: number, s1: number, s2: number, area: number): number {
  return (Math.sqrt(s0) * (s1 + s2 - s0)) / (8 * area)
}

// Compute exact Regge action, deficits, and analytical Schlafli gradient g_e = sum_{t > e} (dA_t/dl_e) eps_t
function evaluatePeriodicReggeActionAndGradient(
  complex: PeriodicD4Complex,
  edgeLengths: Float64Array,
): {
  readonly actionSRegge: number
  readonly totalVolume: number
  readonly maxAbsDeficit: number
  readonly deficits: Float64Array
  readonly areas: Float64Array
  readonly gradient: Float64Array
} {
  const E = complex.edgeCount
  const F = complex.triangleCount
  const P = complex.simplexCount
  const lenSq = new Float64Array(E)
  for (let e = 0; e < E; e += 1) {
    const l = edgeLengths[e]!
    lenSq[e] = l * l
  }

  const angleSum = new Float64Array(F)
  const localSq = new Array<number>(10)
  const localAngles = new Float64Array(10)
  let totalVolume = 0

  for (let s = 0; s < P; s += 1) {
    const eIds = complex.simplexEdges[s]!
    const tIds = complex.simplexOppTriangles[s]!
    for (let k = 0; k < 10; k += 1) localSq[k] = lenSq[eIds[k]!]!
    totalVolume += compute4SimplexVolumeAndDihedrals(localSq, localAngles)
    for (let k = 0; k < 10; k += 1) {
      angleSum[tIds[k]!] = angleSum[tIds[k]!]! + localAngles[k]!
    }
  }

  const deficits = new Float64Array(F)
  const areas = new Float64Array(F)
  const gradient = new Float64Array(E)
  let actionSRegge = 0
  let maxAbsDeficit = 0
  const twoPi = 2 * Math.PI

  for (let t = 0; t < F; t += 1) {
    const eps = twoPi - angleSum[t]!
    deficits[t] = eps
    if (Math.abs(eps) > maxAbsDeficit) maxAbsDeficit = Math.abs(eps)
    const [e0, e1, e2] = complex.triangleEdges[t]!
    const s0 = lenSq[e0]!
    const s1 = lenSq[e1]!
    const s2 = lenSq[e2]!
    const area = triangleAreaFromSq(s0, s1, s2)
    areas[t] = area
    actionSRegge += area * eps
    gradient[e0] = gradient[e0]! + dTriangleAreaDl0(s0, s1, s2, area) * eps
    gradient[e1] = gradient[e1]! + dTriangleAreaDl0(s1, s2, s0, area) * eps
    gradient[e2] = gradient[e2]! + dTriangleAreaDl0(s2, s0, s1, area) * eps
  }

  return { actionSRegge, totalVolume, maxAbsDeficit, deficits, areas, gradient }
}

// Fast exact E x E Regge Hessian via local simplex/triangle central difference of the exact Schlafli gradient
function computePeriodicReggeHessianFast(
  complex: PeriodicD4Complex,
  edgeLengths: Float64Array,
): {
  readonly hessianSym: Float64Array
  readonly rawAsymmetryRel: number
} {
  const E = complex.edgeCount
  const F = complex.triangleCount
  const P = complex.simplexCount
  const lenSq = new Float64Array(E)
  for (let e = 0; e < E; e += 1) {
    const l = edgeLengths[e]!
    lenSq[e] = l * l
  }

  // Baseline dihedral angles per simplex and triangle angle sums
  const baseSimplexAngles = new Float64Array(P * 10)
  const baseAngleSum = new Float64Array(F)
  const localSq = new Array<number>(10)
  const localAngles = new Float64Array(10)

  for (let s = 0; s < P; s += 1) {
    const eIds = complex.simplexEdges[s]!
    const tIds = complex.simplexOppTriangles[s]!
    for (let k = 0; k < 10; k += 1) localSq[k] = lenSq[eIds[k]!]!
    compute4SimplexVolumeAndDihedrals(localSq, localAngles)
    const baseOff = s * 10
    for (let k = 0; k < 10; k += 1) {
      baseSimplexAngles[baseOff + k] = localAngles[k]!
      baseAngleSum[tIds[k]!] = baseAngleSum[tIds[k]!]! + localAngles[k]!
    }
  }

  const twoPi = 2 * Math.PI
  const baseDeficits = new Float64Array(F)
  for (let t = 0; t < F; t += 1) baseDeficits[t] = twoPi - baseAngleSum[t]!

  // Precompute baseline triangle area derivatives dA_t / dl_{e_a}
  const baseAreaGrad = new Float64Array(F * 3)
  for (let t = 0; t < F; t += 1) {
    const [e0, e1, e2] = complex.triangleEdges[t]!
    const s0 = lenSq[e0]!
    const s1 = lenSq[e1]!
    const s2 = lenSq[e2]!
    const area = triangleAreaFromSq(s0, s1, s2)
    baseAreaGrad[t * 3] = dTriangleAreaDl0(s0, s1, s2, area)
    baseAreaGrad[t * 3 + 1] = dTriangleAreaDl0(s1, s2, s0, area)
    baseAreaGrad[t * 3 + 2] = dTriangleAreaDl0(s2, s0, s1, area)
  }

  const hessRaw = new Float64Array(E * E)
  const h = 1e-4
  const inv12h = 1 / (12 * h)
  const deltaDeficit = new Float64Array(F)
  const touchedTris: number[] = []
  const triMark = new Int32Array(F)
  let markToken = 0
  const angM2 = new Float64Array(10)
  const angM1 = new Float64Array(10)
  const angP1 = new Float64Array(10)
  const angP2 = new Float64Array(10)

  for (let col = 0; col < E; col += 1) {
    const l0 = edgeLengths[col]!
    const sM2 = (l0 - 2 * h) * (l0 - 2 * h)
    const sM1 = (l0 - h) * (l0 - h)
    const sP1 = (l0 + h) * (l0 + h)
    const sP2 = (l0 + 2 * h) * (l0 + 2 * h)
    const incSimplices = complex.edgeToSimplices[col]!
    const incTris = complex.edgeToTriangles[col]!

    markToken += 1
    touchedTris.length = 0

    // 4th-order Richardson derivative d(eps_t)/dl_col = -(theta(-2h) - 8 theta(-h) + 8 theta(+h) - theta(+2h)) / (12 h)
    for (let idx = 0; idx < incSimplices.length; idx += 1) {
      const s = incSimplices[idx]!
      const eIds = complex.simplexEdges[s]!
      const tIds = complex.simplexOppTriangles[s]!

      for (let k = 0; k < 10; k += 1) {
        const eid = eIds[k]!
        localSq[k] = eid === col ? sM2 : lenSq[eid]!
      }
      compute4SimplexVolumeAndDihedrals(localSq, angM2)

      for (let k = 0; k < 10; k += 1) {
        const eid = eIds[k]!
        localSq[k] = eid === col ? sM1 : lenSq[eid]!
      }
      compute4SimplexVolumeAndDihedrals(localSq, angM1)

      for (let k = 0; k < 10; k += 1) {
        const eid = eIds[k]!
        localSq[k] = eid === col ? sP1 : lenSq[eid]!
      }
      compute4SimplexVolumeAndDihedrals(localSq, angP1)

      for (let k = 0; k < 10; k += 1) {
        const eid = eIds[k]!
        localSq[k] = eid === col ? sP2 : lenSq[eid]!
      }
      compute4SimplexVolumeAndDihedrals(localSq, angP2)

      for (let k = 0; k < 10; k += 1) {
        const t = tIds[k]!
        if (triMark[t]! !== markToken) {
          triMark[t] = markToken
          deltaDeficit[t] = 0
          touchedTris.push(t)
        }
        deltaDeficit[t] =
          deltaDeficit[t]! - (angM2[k]! - 8 * angM1[k]! + 8 * angP1[k]! - angP2[k]!)
      }
    }

    // Contribution 1: sum_{t touched} (dA_t / dl_row) * (d eps_t / dl_col)
    for (let i = 0; i < touchedTris.length; i += 1) {
      const t = touchedTris[i]!
      const dEpsDlCol = deltaDeficit[t]! * inv12h
      const [e0, e1, e2] = complex.triangleEdges[t]!
      hessRaw[e0 * E + col] = hessRaw[e0 * E + col]! + baseAreaGrad[t * 3]! * dEpsDlCol
      hessRaw[e1 * E + col] = hessRaw[e1 * E + col]! + baseAreaGrad[t * 3 + 1]! * dEpsDlCol
      hessRaw[e2 * E + col] = hessRaw[e2 * E + col]! + baseAreaGrad[t * 3 + 2]! * dEpsDlCol
    }

    // Contribution 2 (nonzero on curved backgrounds): sum_{t > col} (d^2 A_t / (dl_row dl_col)) * eps_t
    for (let i = 0; i < incTris.length; i += 1) {
      const t = incTris[i]!
      const eps = baseDeficits[t]!
      if (Math.abs(eps) < 1e-16) continue
      const [e0, e1, e2] = complex.triangleEdges[t]!
      const evalTriGrad = (sCol: number): [number, number, number] => {
        const s0 = e0 === col ? sCol : lenSq[e0]!
        const s1 = e1 === col ? sCol : lenSq[e1]!
        const s2 = e2 === col ? sCol : lenSq[e2]!
        const area = triangleAreaFromSq(s0, s1, s2)
        return [
          dTriangleAreaDl0(s0, s1, s2, area),
          dTriangleAreaDl0(s1, s2, s0, area),
          dTriangleAreaDl0(s2, s0, s1, area),
        ]
      }
      const gm2 = evalTriGrad(sM2)
      const gm1 = evalTriGrad(sM1)
      const gp1 = evalTriGrad(sP1)
      const gp2 = evalTriGrad(sP2)
      const d20 = (gm2[0] - 8 * gm1[0] + 8 * gp1[0] - gp2[0]) * inv12h
      const d21 = (gm2[1] - 8 * gm1[1] + 8 * gp1[1] - gp2[1]) * inv12h
      const d22 = (gm2[2] - 8 * gm1[2] + 8 * gp1[2] - gp2[2]) * inv12h

      hessRaw[e0 * E + col] = hessRaw[e0 * E + col]! + d20 * eps
      hessRaw[e1 * E + col] = hessRaw[e1 * E + col]! + d21 * eps
      hessRaw[e2 * E + col] = hessRaw[e2 * E + col]! + d22 * eps
    }
  }

  let frobSq = 0
  let asymSq = 0
  const hessianSym = new Float64Array(E * E)
  for (let i = 0; i < E; i += 1) {
    for (let j = 0; j < E; j += 1) {
      const hij = hessRaw[i * E + j]!
      const hji = hessRaw[j * E + i]!
      frobSq += hij * hij
      const d = hij - hji
      asymSq += d * d
      hessianSym[i * E + j] = 0.5 * (hij + hji)
    }
  }

  return {
    hessianSym,
    rawAsymmetryRel: Math.sqrt(asymSq) / Math.sqrt(frobSq),
  }
}

// -------------------------------------------------------------------------------------------------
// Part 2B helpers: Non-Abelian SO(4) and SO^+(3, 1) discrete Bianchi identity on closed 2-spheres
// -------------------------------------------------------------------------------------------------

function buildSo4EdgeMatrix(seedIdx: number): number[][] {
  // Deterministic large O(1) antisymmetric 4x4 generator (6 rotation planes)
  const g: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (let p = 0; p < 6; p += 1) {
    const [a, b] = pairs[p]!
    const angle = 0.55 * Math.sin(1.37 * (seedIdx + 1) + 0.91 * (p + 1)) + 0.42 * Math.cos(0.73 * (seedIdx + 2) * (p + 1))
    g[a]![b] = angle
    g[b]![a] = -angle
  }
  return mat4ExpReal(g)
}

function buildSo31EdgeMatrix(seedIdx: number): number[][] {
  // Deterministic large O(1) so(3, 1) generator: spatial rotations (antisymmetric) + boosts (symmetric on (0,i))
  // Preserves eta = diag(-1, 1, 1, 1): g^T eta + eta g = 0
  const g: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const rotPairs: readonly [number, number][] = [
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  for (let p = 0; p < 3; p += 1) {
    const [a, b] = rotPairs[p]!
    const theta = 0.65 * Math.cos(1.13 * (seedIdx + 1) + 0.87 * (p + 1)) + 0.31 * Math.sin(0.59 * (seedIdx + 3))
    g[a]![b] = theta
    g[b]![a] = -theta
  }
  for (let i = 1; i <= 3; i += 1) {
    const xi = 0.28 * Math.sin(1.61 * (seedIdx + 1) + 1.07 * i) + 0.16 * Math.cos(0.83 * (seedIdx + 1) * i)
    g[0]![i] = xi
    g[i]![0] = xi
  }
  return mat4ExpReal(g)
}

function invertSo4OrSo31(m: readonly (readonly number[])[], isLorentzian: boolean): number[][] {
  if (!isLorentzian) return mat4TransposeReal(m)
  // For SO^+(3, 1): M^{-1} = eta M^T eta
  const eta = [-1, 1, 1, 1] as const
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => eta[i]! * m[j]![i]! * eta[j]!),
  )
}

export interface NonAbelianBianchiAuditRow {
  readonly complexName: string
  readonly groupName: string
  readonly faceCount: number
  readonly edgeCount: number
  readonly maxGroupConstraintError: number
  readonly maxDetError: number
  readonly minPlaquetteCurvatureNorm: number
  readonly maxPlaquetteCurvatureNorm: number
  readonly maxPairwiseCommutatorNorm: number
  readonly bianchiProductMinusIdentityFrob: number
}

function auditNonAbelianBianchi2Sphere(
  complexName: string,
  kind: 'tetrahedron' | 'octahedron',
  isLorentzian: boolean,
): NonAbelianBianchiAuditRow {
  const groupName = isLorentzian ? 'SO^+(3, 1)' : 'SO(4)'
  const metricDiag = isLorentzian ? [-1, 1, 1, 1] : [1, 1, 1, 1]
  const metricMat: number[][] = [
    [metricDiag[0]!, 0, 0, 0],
    [0, metricDiag[1]!, 0, 0],
    [0, 0, metricDiag[2]!, 0],
    [0, 0, 0, metricDiag[3]!],
  ]

  const edgeMats = new Map<string, number[][]>()
  let seed = isLorentzian ? 100 : 1
  const setEdge = (u: number, v: number): void => {
    const m = isLorentzian ? buildSo31EdgeMatrix(seed) : buildSo4EdgeMatrix(seed)
    seed += 1
    edgeMats.set(`${u}->${v}`, m)
    edgeMats.set(`${v}->${u}`, invertSo4OrSo31(m, isLorentzian))
  }
  const getEdge = (u: number, v: number): number[][] => edgeMats.get(`${u}->${v}`)!

  let maxGroupConstraintError = 0
  let maxDetError = 0
  const verifyEdges = (pairs: readonly [number, number][]): void => {
    for (const [u, v] of pairs) {
      setEdge(u, v)
      const m = getEdge(u, v)
      const check = mat4MulReal(mat4TransposeReal(m), mat4MulReal(metricMat, m))
      maxGroupConstraintError = Math.max(maxGroupConstraintError, mat4FrobDiff(check, metricMat))
      maxDetError = Math.max(maxDetError, Math.abs(mat4DetReal(m) - 1))
    }
  }

  const plaquettes: number[][][] = []
  let edgeCount = 0

  if (kind === 'tetrahedron') {
    const pairs: readonly [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [1, 2],
      [1, 3],
      [2, 3],
    ]
    edgeCount = pairs.length
    verifyEdges(pairs)
    // Whiskered face loops based at vertex 0 in exact non-Abelian cancelling order:
    const u1 = mat4MulReal(getEdge(0, 1), mat4MulReal(getEdge(1, 2), getEdge(2, 0)))
    const u2 = mat4MulReal(getEdge(0, 2), mat4MulReal(getEdge(2, 3), getEdge(3, 0)))
    const u3 = mat4MulReal(getEdge(0, 3), mat4MulReal(getEdge(3, 1), getEdge(1, 0)))
    const f4 = mat4MulReal(getEdge(1, 3), mat4MulReal(getEdge(3, 2), getEdge(2, 1)))
    const u4 = mat4MulReal(getEdge(0, 1), mat4MulReal(f4, getEdge(1, 0)))
    plaquettes.push(u1, u2, u3, u4)
  } else {
    // Regular octahedron (boundary of every 3-cell of the dual 24-cell in D_4):
    // North = 0, Equator = 1, 2, 3, 4, South = 5
    const pairs: readonly [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
    ]
    edgeCount = pairs.length
    verifyEdges(pairs)
    // 4 northern faces based at 0:
    const u1 = mat4MulReal(getEdge(0, 1), mat4MulReal(getEdge(1, 2), getEdge(2, 0)))
    const u2 = mat4MulReal(getEdge(0, 2), mat4MulReal(getEdge(2, 3), getEdge(3, 0)))
    const u3 = mat4MulReal(getEdge(0, 3), mat4MulReal(getEdge(3, 4), getEdge(4, 0)))
    const u4 = mat4MulReal(getEdge(0, 4), mat4MulReal(getEdge(4, 1), getEdge(1, 0)))
    // 4 southern faces whiskered from 0 -> 1 -> 5:
    const w = mat4MulReal(getEdge(0, 1), getEdge(1, 5))
    const wInv = mat4MulReal(getEdge(5, 1), getEdge(1, 0))
    const v5 = mat4MulReal(getEdge(5, 1), mat4MulReal(getEdge(1, 4), getEdge(4, 5)))
    const v6 = mat4MulReal(getEdge(5, 4), mat4MulReal(getEdge(4, 3), getEdge(3, 5)))
    const v7 = mat4MulReal(getEdge(5, 3), mat4MulReal(getEdge(3, 2), getEdge(2, 5)))
    const v8 = mat4MulReal(getEdge(5, 2), mat4MulReal(getEdge(2, 1), getEdge(1, 5)))
    plaquettes.push(
      u1,
      u2,
      u3,
      u4,
      mat4MulReal(w, mat4MulReal(v5, wInv)),
      mat4MulReal(w, mat4MulReal(v6, wInv)),
      mat4MulReal(w, mat4MulReal(v7, wInv)),
      mat4MulReal(w, mat4MulReal(v8, wInv)),
    )
  }

  const id4 = mat4IdentityReal()
  let prod = mat4IdentityReal()
  let minCurv = Number.POSITIVE_INFINITY
  let maxCurv = 0
  let maxComm = 0

  for (let i = 0; i < plaquettes.length; i += 1) {
    const ui = plaquettes[i]!
    const curv = mat4FrobDiff(ui, id4)
    if (curv < minCurv) minCurv = curv
    if (curv > maxCurv) maxCurv = curv
    prod = mat4MulReal(prod, ui)
    for (let j = i + 1; j < plaquettes.length; j += 1) {
      const uj = plaquettes[j]!
      const comm = mat4FrobDiff(mat4MulReal(ui, uj), mat4MulReal(uj, ui))
      if (comm > maxComm) maxComm = comm
    }
  }

  return {
    complexName,
    groupName,
    faceCount: plaquettes.length,
    edgeCount,
    maxGroupConstraintError,
    maxDetError,
    minPlaquetteCurvatureNorm: minCurv,
    maxPlaquetteCurvatureNorm: maxCurv,
    maxPairwiseCommutatorNorm: maxComm,
    bianchiProductMinusIdentityFrob: mat4FrobDiff(prod, id4),
  }
}

// -------------------------------------------------------------------------------------------------
// Part 2C helpers: Curved D_4 16-cell star (on-shell Bahr-Dittrich scaling) & S^4 curved simplices
// -------------------------------------------------------------------------------------------------

interface Star16Cell {
  // Vertex 0 = interior center, vertices 1..8 = (+e0,-e0,+e1,-e1,+e2,-e2,+e3,-e3)
  // Edges 0..7 = interior edges (0, v) for v=1..8
  // Edges 8..31 = 24 boundary edges between non-antipodal boundary vertices
  readonly boundaryEdges: readonly [number, number][]
  readonly interiorTriangles: readonly [number, number, number][] // [intEdgeA, intEdgeB, bdryEdge]
  readonly simplices: readonly (readonly [number, number, number, number, number])[] // 16 4-simplices
  readonly simplexEdgeIds: readonly (readonly number[])[]
  readonly simplexOppIntTri: readonly (readonly number[])[] // -1 for boundary triangles, 0..23 for interior
  readonly simplexOppBdryTriEdges: readonly (readonly ([number, number, number] | null)[])[]
}

function buildD4Star16Cell(): Star16Cell {
  // Boundary vertices: 1=+e0, 2=-e0, 3=+e1, 4=-e1, 5=+e2, 6=-e2, 7=+e3, 8=-e3
  const bdryEdgeMap = new Map<string, number>()
  const boundaryEdges: [number, number][] = []
  const interiorTriangles: [number, number, number][] = []

  for (let a = 1; a <= 8; a += 1) {
    const axisA = Math.floor((a - 1) / 2)
    for (let b = a + 1; b <= 8; b += 1) {
      const axisB = Math.floor((b - 1) / 2)
      if (axisA === axisB) continue // antipodal pair has no boundary edge
      const bId = boundaryEdges.length
      bdryEdgeMap.set(`${a},${b}`, 8 + bId)
      boundaryEdges.push([a, b])
      // Interior triangle (0, a, b) has edges (0,a)=a-1, (0,b)=b-1, (a,b)=8+bId
      interiorTriangles.push([a - 1, b - 1, 8 + bId])
    }
  }

  const getEdgeId = (u: number, v: number): number => {
    const a = Math.min(u, v)
    const b = Math.max(u, v)
    if (a === 0) return b - 1
    return bdryEdgeMap.get(`${a},${b}`)!
  }

  const simplices: [number, number, number, number, number][] = []
  const simplexEdgeIds: number[][] = []
  const simplexOppIntTri: number[][] = []
  const simplexOppBdryTriEdges: ([number, number, number] | null)[][] = []

  for (let s0 = 0; s0 < 2; s0 += 1) {
    for (let s1 = 0; s1 < 2; s1 += 1) {
      for (let s2 = 0; s2 < 2; s2 += 1) {
        for (let s3 = 0; s3 < 2; s3 += 1) {
          const verts: [number, number, number, number, number] = [
            0,
            1 + s0,
            3 + s1,
            5 + s2,
            7 + s3,
          ]
          simplices.push(verts)
          const eIds: number[] = []
          const oppTri: number[] = []
          const oppBdry: ([number, number, number] | null)[] = []
          for (let k = 0; k < 10; k += 1) {
            const [i, j] = PAIR_INDEX_4S[k]!
            eIds.push(getEdgeId(verts[i]!, verts[j]!))
            const [t0, t1, t2] = OPP_TRIPLE_4S[k]!
            const va = verts[t0]!
            const vb = verts[t1]!
            const vc = verts[t2]!
            if (va === 0) {
              const p1 = Math.min(vb, vc)
              const p2 = Math.max(vb, vc)
              oppTri.push(bdryEdgeMap.get(`${p1},${p2}`)! - 8)
              oppBdry.push(null)
            } else {
              oppTri.push(-1)
              oppBdry.push([getEdgeId(va, vb), getEdgeId(vb, vc), getEdgeId(va, vc)])
            }
          }
          simplexEdgeIds.push(eIds)
          simplexOppIntTri.push(oppTri)
          simplexOppBdryTriEdges.push(oppBdry)
        }
      }
    }
  }

  return {
    boundaryEdges,
    interiorTriangles,
    simplices,
    simplexEdgeIds,
    simplexOppIntTri,
    simplexOppBdryTriEdges,
  }
}

function evalStar16CellAction(
  star: Star16Cell,
  intLengths: readonly number[],
  bdryLengths: readonly number[],
  lambdaCC: number,
): {
  readonly action: number
  readonly totalVolume: number
  readonly maxAbsDeficit: number
  readonly meanDeficit: number
  readonly schlafliInteriorGrad: number[]
} {
  const allSq = new Float64Array(32)
  for (let i = 0; i < 8; i += 1) allSq[i] = intLengths[i]! * intLengths[i]!
  for (let i = 0; i < 24; i += 1) allSq[8 + i] = bdryLengths[i]! * bdryLengths[i]!

  const angleSum = new Float64Array(24)
  const localSq = new Array<number>(10)
  const localAngles = new Float64Array(10)
  let totalVolume = 0
  let ghyBoundarySum = 0

  for (let s = 0; s < 16; s += 1) {
    const eIds = star.simplexEdgeIds[s]!
    const opp = star.simplexOppIntTri[s]!
    const oppBdry = star.simplexOppBdryTriEdges[s]!
    for (let k = 0; k < 10; k += 1) localSq[k] = allSq[eIds[k]!]!
    totalVolume += compute4SimplexVolumeAndDihedrals(localSq, localAngles)
    for (let k = 0; k < 10; k += 1) {
      const t = opp[k]!
      if (t >= 0) {
        angleSum[t] = angleSum[t]! + localAngles[k]!
      } else {
        const [eAB, eBC, eAC] = oppBdry[k]!
        const areaB = triangleAreaFromSq(allSq[eAB]!, allSq[eBC]!, allSq[eAC]!)
        ghyBoundarySum += areaB * (0.5 * Math.PI - localAngles[k]!)
      }
    }
  }

  let reggeSum = 0
  let maxAbsDeficit = 0
  let meanDeficit = 0
  const twoPi = 2 * Math.PI
  const schlafliInteriorGrad = new Array<number>(8).fill(0)
  for (let t = 0; t < 24; t += 1) {
    const eps = twoPi - angleSum[t]!
    if (Math.abs(eps) > maxAbsDeficit) maxAbsDeficit = Math.abs(eps)
    meanDeficit += eps
    const [e0, e1, e2] = star.interiorTriangles[t]!
    const s0 = allSq[e0]!
    const s1 = allSq[e1]!
    const s2 = allSq[e2]!
    const area = triangleAreaFromSq(s0, s1, s2)
    reggeSum += area * eps
    // e0, e1 in 0..7 are interior edges; e2 in 8..31 is fixed boundary edge
    schlafliInteriorGrad[e0] = schlafliInteriorGrad[e0]! + dTriangleAreaDl0(s0, s1, s2, area) * eps
    schlafliInteriorGrad[e1] = schlafliInteriorGrad[e1]! + dTriangleAreaDl0(s1, s2, s0, area) * eps
  }
  return {
    action: reggeSum + ghyBoundarySum - lambdaCC * totalVolume,
    totalVolume,
    maxAbsDeficit,
    meanDeficit: meanDeficit / 24,
    schlafliInteriorGrad,
  }
}

function computeStar16CellInteriorGradAndHessian(
  star: Star16Cell,
  intLengths: readonly number[],
  bdryLengths: readonly number[],
  lambdaCC: number,
): {
  readonly grad: number[]
  readonly hessian: Float64Array
  readonly eigenvalues: Float64Array
} {
  // Exact 4th-order Richardson derivative of the Hartle-Sorkin-completed gradient g_i(l) = dS_HS/dl_i!
  // Note: g_i(l) = schlafliInteriorGrad[i] - lambdaCC * dV/dl_i, verified to match dS_HS/dl_i directly.
  const hV = 1e-5
  const evalFullGrad = (l: readonly number[]): number[] => {
    const st = evalStar16CellAction(star, l, bdryLengths, lambdaCC)
    const g = [...st.schlafliInteriorGrad]
    if (lambdaCC !== 0) {
      for (let i = 0; i < 8; i += 1) {
        const lp1 = [...l]
        const lm1 = [...l]
        const lp2 = [...l]
        const lm2 = [...l]
        lp1[i] = lp1[i]! + hV
        lm1[i] = lm1[i]! - hV
        lp2[i] = lp2[i]! + 2 * hV
        lm2[i] = lm2[i]! - 2 * hV
        const dVdi =
          (evalStar16CellAction(star, lm2, bdryLengths, 0).totalVolume -
            8 * evalStar16CellAction(star, lm1, bdryLengths, 0).totalVolume +
            8 * evalStar16CellAction(star, lp1, bdryLengths, 0).totalVolume -
            evalStar16CellAction(star, lp2, bdryLengths, 0).totalVolume) /
          (12 * hV)
        g[i] = g[i]! - lambdaCC * dVdi
      }
    }
    return g
  }

  const grad = evalFullGrad(intLengths)
  const hH = 2e-5
  const hessRaw = new Float64Array(64)
  for (let col = 0; col < 8; col += 1) {
    const lm2 = [...intLengths]
    const lm1 = [...intLengths]
    const lp1 = [...intLengths]
    const lp2 = [...intLengths]
    lm2[col] = lm2[col]! - 2 * hH
    lm1[col] = lm1[col]! - hH
    lp1[col] = lp1[col]! + hH
    lp2[col] = lp2[col]! + 2 * hH
    const gm2 = evalFullGrad(lm2)
    const gm1 = evalFullGrad(lm1)
    const gp1 = evalFullGrad(lp1)
    const gp2 = evalFullGrad(lp2)
    for (let row = 0; row < 8; row += 1) {
      hessRaw[row * 8 + col] = (gm2[row]! - 8 * gm1[row]! + 8 * gp1[row]! - gp2[row]!) / (12 * hH)
    }
  }
  const hessian = new Float64Array(64)
  for (let i = 0; i < 8; i += 1) {
    for (let j = 0; j < 8; j += 1) {
      hessian[i * 8 + j] = 0.5 * (hessRaw[i * 8 + j]! + hessRaw[j * 8 + i]!)
    }
  }
  const eigenvalues = symmetricEigenvaluesFast(hessian, 8)
  return { grad, hessian, eigenvalues }
}

// Exact spherical S^4 dihedral angles for a 4-simplex with geodesic edge lengths on S^4(R_0):
// G_{ij} = cos(l_{ij} / R_0), H = G^{-1}, cos(theta_{ij}^{S^4}) = -H_{ij} / sqrt(H_{ii} H_{jj})
function computeSphericalS4Dihedrals(geodesicLengths10: readonly number[], radiusR0: number): Float64Array {
  const g: number[][] = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let k = 0; k < 10; k += 1) {
    const [i, j] = PAIR_INDEX_4S[k]!
    const c = Math.cos(geodesicLengths10[k]! / radiusR0)
    g[i]![j] = c
    g[j]![i] = c
  }
  const h = invert5x5Symmetric(g)
  const out = new Float64Array(10)
  const clamp = (x: number): number => (x < -1 ? -1 : x > 1 ? 1 : x)
  for (let k = 0; k < 10; k += 1) {
    const [i, j] = PAIR_INDEX_4S[k]!
    out[k] = Math.acos(clamp(-h[i]![j]! / Math.sqrt(h[i]![i]! * h[j]![j]!)))
  }
  return out
}

export interface CurvedStarScalingRow {
  readonly curvatureK: number
  readonly meanDeficitAngle: number
  readonly exactOnShellLambdaCC: number
  readonly stationarityGradNorm: number
  readonly diffeoLiftEigenvalueAbs: number
  readonly physicalModeEigenvalueAbs: number
  readonly ratioDiffeoOverPhys: number
}

export interface PeriodicCurvedTorusRow {
  readonly epsCurv: number
  readonly maxAbsDeficit: number
  readonly rmsDeficit: number
  readonly rayleighDiffeoMaxAbs: number
  readonly physicalBulkEigenvalueRms: number
}

export interface SphericalS4PachnerRow {
  readonly curvatureK: number
  readonly displacementLabel: string
  readonly maxSphericalS4DeficitAngle: number
  readonly maxFlatSimplexDeficitAngle: number
}

export interface Test2ReggeBianchiReport {
  readonly periodicD4Flat: {
    readonly nGrid: number
    readonly vertexCount: number
    readonly edgeCount: number
    readonly triangleCount: number
    readonly tetrahedronCount: number
    readonly simplexCount: number
    readonly nonManifoldTetrahedraCount: number
    readonly eulerCharacteristic: number
    readonly flatTotalVolume: number
    readonly flatMaxAbsDeficit: number
    readonly schlafliGradientMaxError: number
    readonly hessianRawAsymmetryRel: number
    readonly jacobianColumnCount4V: number
    readonly jacobianRankExact: number
    readonly globalTranslationKernelDim: number
    readonly hessianTimesJacobianRelFrob: number
    readonly linearizedBianchiMaxRelError: number
    readonly totalHessianZeroModeCount: number
    readonly positiveEigenvalueCount: number
    readonly negativeConformalEigenvalueCount: number
    readonly maxZeroModeAbsEigenvalue: number
    readonly minNonzeroAbsEigenvalue: number
    readonly pairADiagonalEdgeCount: number
    readonly pairADiagonalMaxHessianColNorm: number
  }
  readonly nonAbelianBianchi2Spheres: readonly NonAbelianBianchiAuditRow[]
  readonly curvedStar16CellOnShellScaling: {
    readonly flatZeroModeMaxAbs: number
    readonly rows: readonly CurvedStarScalingRow[]
    readonly logLogSlopeDiffeoVsCurvatureK: number
    readonly logLogSlopeDiffeoVsDeficitEps: number
    readonly isQuadraticInCurvatureNotStuckelberg: boolean
  }
  readonly curvedPeriodicTorusOffShellCheck: readonly PeriodicCurvedTorusRow[]
  readonly curvedPeriodicTorusRayleighSlopeVsEps: number
  readonly bahrDittrichSphericalS4Restoration: {
    readonly pachner1To5Rows: readonly SphericalS4PachnerRow[]
    readonly s4Star16CellCurvatureK: number
    readonly s4Star16CellMaxSphericalDeficitUnderDisplacement: number
    readonly s4Star16CellMaxFlatDeficitUnderDisplacement: number
    readonly s4Star16CellCurvedHessianSymmetryRelErr: number
    readonly s4Star16CellCurvedHessianDiffeoLiftMaxAbs: number
  }
}

export function runTest2FiniteA0ReggeAndBianchi(): Test2ReggeBianchiReport {
  // -----------------------------------------------------------------------------------------------
  // Part 2A: Periodic N = 2 4D D_4 complex on T^4 (V=32, E=480, P=768)
  // -----------------------------------------------------------------------------------------------
  const complex = buildPeriodicD4Complex(2)
  const V = complex.vertexCount
  const E = complex.edgeCount

  const flatLengths = new Float64Array(E)
  for (let e = 0; e < E; e += 1) {
    const d = complex.edgeDeltas[e]!
    flatLengths[e] = Math.hypot(d[0], d[1], d[2], d[3])
  }
  const flatState = evaluatePeriodicReggeActionAndGradient(complex, flatLengths)

  // Verify Schlafli identity analytically vs 4th-order Richardson FD of S_Regge on a curved probe
  const probeLengths = new Float64Array(flatLengths)
  for (let e = 0; e < E; e += 1) {
    probeLengths[e] = flatLengths[e]! * (1 + 0.03 * Math.sin(0.71 * (e + 1)))
  }
  const probeState = evaluatePeriodicReggeActionAndGradient(complex, probeLengths)
  let schlafliGradientMaxError = 0
  const hSchlafli = 1e-4
  for (let idx = 0; idx < 16; idx += 1) {
    const e = Math.floor((idx * E) / 16)
    const evalS = (delta: number): number => {
      const l = new Float64Array(probeLengths)
      l[e] = l[e]! + delta
      return evaluatePeriodicReggeActionAndGradient(complex, l).actionSRegge
    }
    const fd =
      (evalS(-2 * hSchlafli) - 8 * evalS(-hSchlafli) + 8 * evalS(hSchlafli) - evalS(2 * hSchlafli)) /
      (12 * hSchlafli)
    schlafliGradientMaxError = Math.max(schlafliGradientMaxError, Math.abs(fd - probeState.gradient[e]!))
  }

  // Exact finite-a_0 480x480 Regge Hessian on flat D_4
  const { hessianSym: hessFlat, rawAsymmetryRel: hessianRawAsymmetryRel } =
    computePeriodicReggeHessianFast(complex, flatLengths)

  // Exact E x 4V vertex-displacement Jacobian J_{e, (v, mu)} = dl_e / dx_v^mu
  const colsJ = 4 * V
  const jac = new Float64Array(E * colsJ)
  for (let e = 0; e < E; e += 1) {
    const [u, v] = complex.edgeEndpoints[e]!
    const d = complex.edgeDeltas[e]!
    const invL = 1 / flatLengths[e]!
    for (let mu = 0; mu < 4; mu += 1) {
      jac[e * colsJ + 4 * v + mu] = d[mu]! * invL
      jac[e * colsJ + 4 * u + mu] = -d[mu]! * invL
    }
  }

  // Rank of J via 128x128 Gram matrix J^T J
  const jtj = new Float64Array(colsJ * colsJ)
  for (let c1 = 0; c1 < colsJ; c1 += 1) {
    for (let c2 = c1; c2 < colsJ; c2 += 1) {
      let sum = 0
      for (let e = 0; e < E; e += 1) {
        sum += jac[e * colsJ + c1]! * jac[e * colsJ + c2]!
      }
      jtj[c1 * colsJ + c2] = sum
      jtj[c2 * colsJ + c1] = sum
    }
  }
  const jtjEigs = symmetricEigenvaluesFast(jtj, colsJ)
  const jacobianRankExact = Array.from(jtjEigs).filter((ev) => ev > 1e-8).length
  const globalTranslationKernelDim = colsJ - jacobianRankExact

  // Compute ||H_Regge * J||_F / ||H_Regge||_F
  let hFrobSq = 0
  for (let i = 0; i < E * E; i += 1) hFrobSq += hessFlat[i]! * hessFlat[i]!
  const hFrob = Math.sqrt(hFrobSq)

  let hjFrobSq = 0
  for (let r = 0; r < E; r += 1) {
    const rOff = r * E
    for (let c = 0; c < colsJ; c += 1) {
      let s = 0
      for (let k = 0; k < E; k += 1) {
        const jkc = jac[k * colsJ + c]!
        if (jkc !== 0) s += hessFlat[rOff + k]! * jkc
      }
      hjFrobSq += s * s
    }
  }
  const hessianTimesJacobianRelFrob = Math.sqrt(hjFrobSq) / hFrob

  // Verify discrete linearized Bianchi identity J^T (H_Regge delta_l) = 0 on 3 deterministic perturbations
  let linearizedBianchiMaxRelError = 0
  for (let trial = 1; trial <= 3; trial += 1) {
    const dl = new Float64Array(E)
    for (let e = 0; e < E; e += 1) {
      dl[e] = Math.sin(0.37 * trial * (e + 1)) + 0.5 * Math.cos(1.13 * trial * (e + 2))
    }
    const gLin = new Float64Array(E)
    let gNormSq = 0
    for (let r = 0; r < E; r += 1) {
      let s = 0
      const rOff = r * E
      for (let c = 0; c < E; c += 1) s += hessFlat[rOff + c]! * dl[c]!
      gLin[r] = s
      gNormSq += s * s
    }
    let bianchiNormSq = 0
    for (let c = 0; c < colsJ; c += 1) {
      let s = 0
      for (let e = 0; e < E; e += 1) {
        const jec = jac[e * colsJ + c]!
        if (jec !== 0) s += jec * gLin[e]!
      }
      bianchiNormSq += s * s
    }
    linearizedBianchiMaxRelError = Math.max(
      linearizedBianchiMaxRelError,
      Math.sqrt(bianchiNormSq) / Math.sqrt(gNormSq),
    )
  }

  // Full 480-mode eigenspectrum of flat finite-a_0 D_4 Regge Hessian
  const fullEigs = symmetricEigenvaluesFast(hessFlat, E)
  let totalHessianZeroModeCount = 0
  let positiveEigenvalueCount = 0
  let negativeConformalEigenvalueCount = 0
  let maxZeroModeAbsEigenvalue = 0
  let minNonzeroAbsEigenvalue = Number.POSITIVE_INFINITY

  for (let i = 0; i < E; i += 1) {
    const ev = fullEigs[i]!
    const av = Math.abs(ev)
    if (av < 1e-8) {
      totalHessianZeroModeCount += 1
      if (av > maxZeroModeAbsEigenvalue) maxZeroModeAbsEigenvalue = av
    } else {
      if (av < minNonzeroAbsEigenvalue) minNonzeroAbsEigenvalue = av
      if (ev > 0) positiveEigenvalueCount += 1
      else negativeConformalEigenvalueCount += 1
    }
  }

  // Check whether the 96 internal Pair-A 16-cell splitting diagonals (length sqrt(2)/2 > 0.6) are exact zero columns
  let pairADiagonalEdgeCount = 0
  let pairADiagonalMaxHessianColNorm = 0
  for (let e = 0; e < E; e += 1) {
    if (flatLengths[e]! > 0.6) {
      pairADiagonalEdgeCount += 1
      let colNormSq = 0
      for (let r = 0; r < E; r += 1) {
        const v = hessFlat[r * E + e]!
        colNormSq += v * v
      }
      const cn = Math.sqrt(colNormSq)
      if (cn > pairADiagonalMaxHessianColNorm) pairADiagonalMaxHessianColNorm = cn
    }
  }

  // -----------------------------------------------------------------------------------------------
  // Part 2B: Exact nonlinear curved non-Abelian SO(4) & SO^+(3, 1) Bianchi identity on 2-spheres
  // -----------------------------------------------------------------------------------------------
  const nonAbelianBianchi2Spheres: NonAbelianBianchiAuditRow[] = [
    auditNonAbelianBianchi2Sphere('4-simplex tetrahedron boundary dDelta_3', 'tetrahedron', false),
    auditNonAbelianBianchi2Sphere('4-simplex tetrahedron boundary dDelta_3', 'tetrahedron', true),
    auditNonAbelianBianchi2Sphere('Dual 24-cell octahedron boundary dO_3', 'octahedron', false),
    auditNonAbelianBianchi2Sphere('Dual 24-cell octahedron boundary dO_3', 'octahedron', true),
  ]

  // -----------------------------------------------------------------------------------------------
  // Part 2C: Curved-background Bahr-Dittrich diffeomorphism lift scaling & S^4 exact restoration
  // -----------------------------------------------------------------------------------------------
  // (i) D_4 16-cell star (1 interior vertex, 8 boundary vertices, 16 4-simplices) on S^4(K)
  // For exact spherical geodesic edge lengths on S^4(R_0) with K = 1/R_0^2:
  // Center at north pole N = (0,0,0,0,R_0), 8 boundary vertices at polar angle phi = a_0 / R_0:
  //   interior geodesic length = a_0 = 1.0
  //   boundary geodesic length (between orthogonal axes at polar angle phi):
  //     cos(l_bdry / R_0) = cos^2(phi) => l_bdry = R_0 * arccos(cos^2(a_0 / R_0))!
  // On flat-simplex Regge with S_Lambda = sum A_t eps_t - Lambda V_4:
  // Exact W(B_4) symmetry keeps all 8 interior edges equal r = a_0 = 1.0 at the exact on-shell
  // cosmological constant Lambda*(K) = (d S_Regge / dr) / (d V_4 / dr)|_{r=1}!
  // Then the 8x8 Hessian H_int(K) splits cleanly by W(B_4) symmetry into:
  //   - 4-fold degenerate vector representation (interior vertex displacements of v_0) -> lambda_diffeo(K)
  //   - 1 radial breathing mode + 3 traceless quadrupole modes -> 4 physical eigenvalues!
  const star = buildD4Star16Cell()
  const flatInt = new Array<number>(8).fill(1)
  const flatBdry = new Array<number>(24).fill(Math.SQRT2)
  const flatStarHess = computeStar16CellInteriorGradAndHessian(star, flatInt, flatBdry, 0)
  // Sort by |ev| to isolate the 4 smallest-magnitude (vertex-displacement) eigenvalues
  const flatAbsSorted = Array.from(flatStarHess.eigenvalues)
    .map((v) => Math.abs(v))
    .sort((a, b) => a - b)
  const flatZeroModeMaxAbs = flatAbsSorted[3]!

  const ks = [0.005, 0.01, 0.02, 0.04, 0.08] as const
  const starScalingRows: CurvedStarScalingRow[] = []
  for (const curvK of ks) {
    const r0 = 1 / Math.sqrt(curvK)
    const phi = 1 / r0 // a_0 = 1
    const cPhi = Math.cos(phi)
    const lBdry = r0 * Math.acos(cPhi * cPhi)
    const bdryLens = new Array<number>(24).fill(lBdry)

    // Find exact on-shell Lambda*(K) where d(S_Regge - Lambda V_4)/dl_int = 0 at l_int = 1
    const dr = 1e-6
    const intP = new Array<number>(8).fill(1 + dr)
    const intM = new Array<number>(8).fill(1 - dr)
    const stP = evalStar16CellAction(star, intP, bdryLens, 0)
    const stM = evalStar16CellAction(star, intM, bdryLens, 0)
    const dSdr = (stP.action - stM.action) / (2 * dr)
    const dVdr = (stP.totalVolume - stM.totalVolume) / (2 * dr)
    const exactLambdaCC = dSdr / dVdr

    const st0 = evalStar16CellAction(star, flatInt, bdryLens, exactLambdaCC)
    const { grad, eigenvalues } = computeStar16CellInteriorGradAndHessian(
      star,
      flatInt,
      bdryLens,
      exactLambdaCC,
    )
    const gradNorm = Math.hypot(...grad)
    const absSorted = Array.from(eigenvalues)
      .map((v) => Math.abs(v))
      .sort((a, b) => a - b)
    // First 4 are the 4-fold degenerate vertex-displacement modes; next 4 are the physical modes
    const diffeoLift = absSorted[3]!
    const physMode = absSorted[4]!
    starScalingRows.push({
      curvatureK: curvK,
      meanDeficitAngle: st0.meanDeficit,
      exactOnShellLambdaCC: exactLambdaCC,
      stationarityGradNorm: gradNorm,
      diffeoLiftEigenvalueAbs: diffeoLift,
      physicalModeEigenvalueAbs: physMode,
      ratioDiffeoOverPhys: diffeoLift / physMode,
    })
  }
  const logLogSlopeDiffeoVsCurvatureK = logLogSlope(
    starScalingRows.map((r) => r.curvatureK),
    starScalingRows.map((r) => r.diffeoLiftEigenvalueAbs),
  )
  const logLogSlopeDiffeoVsDeficitEps = logLogSlope(
    starScalingRows.map((r) => r.meanDeficitAngle),
    starScalingRows.map((r) => r.diffeoLiftEigenvalueAbs),
  )

  // (ii) Off-shell curved periodic N = 2 D_4 torus check (eps_curv = 0.05, 0.10, 0.20)
  // Build deterministic orthonormal basis Q of im(J) via simple Gram-Schmidt of the 124 independent columns
  // Wait: even faster, evaluate Rayleigh quotient (xi^T J^T H(R) J xi) / (xi^T J^T J xi) on 12 deterministic
  // vertex displacement fields xi (covering all 4 directions and spatial harmonics)
  const curvedPeriodicTorusOffShellCheck: PeriodicCurvedTorusRow[] = []
  const testXis: Float64Array[] = []
  for (let m = 0; m < 8; m += 1) {
    const vVec = new Float64Array(E)
    const xi = new Float64Array(colsJ)
    for (let v = 0; v < V; v += 1) {
      const vc = complex.vertexCoords[v]!
      for (let mu = 0; mu < 4; mu += 1) {
        xi[4 * v + mu] = Math.sin(2 * Math.PI * (vc[(mu + m) % 4]! + 0.13 * (m + 1) * (mu + 1)))
      }
    }
    let normSq = 0
    for (let e = 0; e < E; e += 1) {
      let s = 0
      for (let c = 0; c < colsJ; c += 1) {
        const jec = jac[e * colsJ + c]!
        if (jec !== 0) s += jec * xi[c]!
      }
      vVec[e] = s
      normSq += s * s
    }
    const invN = 1 / Math.sqrt(normSq)
    for (let e = 0; e < E; e += 1) vVec[e] = vVec[e]! * invN
    testXis.push(vVec)
  }

  for (const epsCurv of [0.05, 0.1, 0.2]) {
    const curvedLengths = new Float64Array(E)
    // Smooth periodic unimodular shear metric on T^4:
    // g = diag(exp(+phi), exp(-phi), exp(+psi), exp(-psi)), phi = eps*cos(2pi x2), psi = eps*cos(2pi x0)
    // Evaluated via 3-point Gauss-Legendre along each edge
    const glT = [0.5 - Math.sqrt(0.6) / 2, 0.5, 0.5 + Math.sqrt(0.6) / 2] as const
    const glW = [5 / 18, 8 / 18, 5 / 18] as const
    for (let e = 0; e < E; e += 1) {
      const [u] = complex.edgeEndpoints[e]!
      const xu = complex.vertexCoords[u]!
      const d = complex.edgeDeltas[e]!
      let len = 0
      for (let q = 0; q < 3; q += 1) {
        const t = glT[q]!
        const x0 = xu[0] + t * d[0]
        const x2 = xu[2] + t * d[2]
        const phiVal = epsCurv * Math.cos(2 * Math.PI * x2)
        const psiVal = epsCurv * Math.cos(2 * Math.PI * x0)
        const ds2 =
          Math.exp(phiVal) * d[0] * d[0] +
          Math.exp(-phiVal) * d[1] * d[1] +
          Math.exp(psiVal) * d[2] * d[2] +
          Math.exp(-psiVal) * d[3] * d[3]
        len += glW[q]! * Math.sqrt(ds2)
      }
      curvedLengths[e] = len
    }
    const cState = evaluatePeriodicReggeActionAndGradient(complex, curvedLengths)
    let defSq = 0
    for (let t = 0; t < complex.triangleCount; t += 1) defSq += cState.deficits[t]! * cState.deficits[t]!
    const rmsDeficit = Math.sqrt(defSq / complex.triangleCount)

    const { hessianSym: hCurv } = computePeriodicReggeHessianFast(complex, curvedLengths)
    let rayleighDiffeoMaxAbs = 0
    for (const vVec of testXis) {
      let q = 0
      for (let i = 0; i < E; i += 1) {
        const vi = vVec[i]!
        const iOff = i * E
        let rowS = 0
        for (let j = 0; j < E; j += 1) rowS += hCurv[iOff + j]! * vVec[j]!
        q += vi * rowS
      }
      if (Math.abs(q) > rayleighDiffeoMaxAbs) rayleighDiffeoMaxAbs = Math.abs(q)
    }
    let hNormSq = 0
    for (let i = 0; i < E * E; i += 1) hNormSq += hCurv[i]! * hCurv[i]!
    const physicalBulkEigenvalueRms = Math.sqrt(hNormSq / E)
    curvedPeriodicTorusOffShellCheck.push({
      epsCurv,
      maxAbsDeficit: cState.maxAbsDeficit,
      rmsDeficit,
      rayleighDiffeoMaxAbs,
      physicalBulkEigenvalueRms,
    })
  }

  // (iii) Exact Bahr-Dittrich curved constant-curvature S^4 (K = 1/R_0^2) 1->5 Pachner subdivision
  //       and S^4 16-cell vertex-relocation invariance check!
  const pachner1To5Rows: SphericalS4PachnerRow[] = []
  const normalize5 = (v: readonly [number, number, number, number, number], r0: number): [number, number, number, number, number] => {
    const n = Math.hypot(v[0], v[1], v[2], v[3], v[4])
    const s = r0 / n
    return [v[0] * s, v[1] * s, v[2] * s, v[3] * s, v[4] * s]
  }
  const geoDist5 = (
    a: readonly [number, number, number, number, number],
    b: readonly [number, number, number, number, number],
    r0: number,
  ): number => {
    const dot = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] + a[4] * b[4]) / (r0 * r0)
    const clamped = dot < -1 ? -1 : dot > 1 ? 1 : dot
    return r0 * Math.acos(clamped)
  }

  // 5 outer vertices of a regular 4-simplex sitting in the northern cap of S^4(R_0)
  // Regular 4-simplex vertices in R^4 around origin:
  const s5Base4: readonly [number, number, number, number][] = [
    [1, 1, 1, -1 / Math.sqrt(5)],
    [1, -1, -1, -1 / Math.sqrt(5)],
    [-1, 1, -1, -1 / Math.sqrt(5)],
    [-1, -1, 1, -1 / Math.sqrt(5)],
    [0, 0, 0, 4 / Math.sqrt(5)],
  ]
  const displacements: readonly { readonly label: string; readonly delta4: readonly [number, number, number, number] }[] = [
    { label: 'center (0,0,0,0)', delta4: [0, 0, 0, 0] },
    { label: 'O(1) shift (+0.18,-0.12,+0.09,+0.15)', delta4: [0.18, -0.12, 0.09, 0.15] },
    { label: 'O(1) shift (-0.21,+0.16,-0.14,+0.08)', delta4: [-0.21, 0.16, -0.14, 0.08] },
  ]

  for (const curvK of [0.1, 0.25, 0.5]) {
    const r0 = 1 / Math.sqrt(curvK)
    // Fixed physical simplex scale capScale = 0.50 so a_0^2 * K grows linearly with K!
    const capScale = 0.5
    const outer5 = s5Base4.map((v) =>
      normalize5([v[0] * capScale, v[1] * capScale, v[2] * capScale, v[3] * capScale, r0], r0),
    )

    for (const disp of displacements) {
      const inner0 = normalize5(
        [
          disp.delta4[0] * capScale,
          disp.delta4[1] * capScale,
          disp.delta4[2] * capScale,
          disp.delta4[3] * capScale,
          r0,
        ],
        r0,
      )
      const pts = [inner0, outer5[0]!, outer5[1]!, outer5[2]!, outer5[3]!, outer5[4]!] as const

      // 10 interior triangles (0, a, b) with 1 <= a < b <= 5; each shared by 3 of the 5 sub-4-simplices
      const triMap5 = new Map<string, number>()
      let tIdx = 0
      for (let a = 1; a <= 5; a += 1) {
        for (let b = a + 1; b <= 5; b += 1) {
          triMap5.set(`${a},${b}`, tIdx)
          tIdx += 1
        }
      }
      const sumS4 = new Float64Array(10)
      const sumFlat = new Float64Array(10)
      const flatAngBuf = new Float64Array(10)

      for (let omit = 1; omit <= 5; omit += 1) {
        const subVerts: number[] = [0]
        for (let v = 1; v <= 5; v += 1) {
          if (v !== omit) subVerts.push(v)
        }
        const geoLens: number[] = []
        const geoSq: number[] = []
        for (let k = 0; k < 10; k += 1) {
          const [i, j] = PAIR_INDEX_4S[k]!
          const l = geoDist5(pts[subVerts[i]!]!, pts[subVerts[j]!]!, r0)
          geoLens.push(l)
          geoSq.push(l * l)
        }
        const s4Ang = computeSphericalS4Dihedrals(geoLens, r0)
        compute4SimplexVolumeAndDihedrals(geoSq, flatAngBuf)

        for (let k = 0; k < 10; k += 1) {
          const [t0, t1, t2] = OPP_TRIPLE_4S[k]!
          const va = subVerts[t0]!
          const vb = subVerts[t1]!
          const vc = subVerts[t2]!
          if (va === 0) {
            const p1 = Math.min(vb, vc)
            const p2 = Math.max(vb, vc)
            const tid = triMap5.get(`${p1},${p2}`)!
            sumS4[tid] = sumS4[tid]! + s4Ang[k]!
            sumFlat[tid] = sumFlat[tid]! + flatAngBuf[k]!
          }
        }
      }

      const twoPi = 2 * Math.PI
      let maxS4Def = 0
      let maxFlatDef = 0
      for (let t = 0; t < 10; t += 1) {
        maxS4Def = Math.max(maxS4Def, Math.abs(twoPi - sumS4[t]!))
        maxFlatDef = Math.max(maxFlatDef, Math.abs(twoPi - sumFlat[t]!))
      }
      pachner1To5Rows.push({
        curvatureK: curvK,
        displacementLabel: disp.label,
        maxSphericalS4DeficitAngle: maxS4Def,
        maxFlatSimplexDeficitAngle: maxFlatDef,
      })
    }
  }

  // Also verify S^4 16-cell star at K = 0.25 (R_0 = 2.0): exact spherical S^4 deficits vanish under O(1) vertex
  // displacements AND the Schlafli-complete curved-simplex Bahr-Dittrich Hessian has exact zero diffeo lift!
  const kStarS4 = 0.25
  const r0Star = 1 / Math.sqrt(kStarS4)
  const phiStar = 1 / r0Star
  const s4StarBdryPts: [number, number, number, number, number][] = [
    [r0Star * Math.sin(phiStar), 0, 0, 0, r0Star * Math.cos(phiStar)],
    [-r0Star * Math.sin(phiStar), 0, 0, 0, r0Star * Math.cos(phiStar)],
    [0, r0Star * Math.sin(phiStar), 0, 0, r0Star * Math.cos(phiStar)],
    [0, -r0Star * Math.sin(phiStar), 0, 0, r0Star * Math.cos(phiStar)],
    [0, 0, r0Star * Math.sin(phiStar), 0, r0Star * Math.cos(phiStar)],
    [0, 0, -r0Star * Math.sin(phiStar), 0, r0Star * Math.cos(phiStar)],
    [0, 0, 0, r0Star * Math.sin(phiStar), r0Star * Math.cos(phiStar)],
    [0, 0, 0, -r0Star * Math.sin(phiStar), r0Star * Math.cos(phiStar)],
  ]
  const s4CenterDisp = normalize5([0.22, -0.17, 0.13, -0.09, r0Star], r0Star)
  const s4StarAllPts = [s4CenterDisp, ...s4StarBdryPts] as const
  const sumS4Star = new Float64Array(24)
  const sumFlatStar = new Float64Array(24)
  const flatBufStar = new Float64Array(10)
  for (let s = 0; s < 16; s += 1) {
    const verts = star.simplices[s]!
    const opp = star.simplexOppIntTri[s]!
    const geoLens: number[] = []
    const geoSq: number[] = []
    for (let k = 0; k < 10; k += 1) {
      const [i, j] = PAIR_INDEX_4S[k]!
      const l = geoDist5(s4StarAllPts[verts[i]!]!, s4StarAllPts[verts[j]!]!, r0Star)
      geoLens.push(l)
      geoSq.push(l * l)
    }
    const s4Ang = computeSphericalS4Dihedrals(geoLens, r0Star)
    compute4SimplexVolumeAndDihedrals(geoSq, flatBufStar)
    for (let k = 0; k < 10; k += 1) {
      const t = opp[k]!
      if (t >= 0) {
        sumS4Star[t] = sumS4Star[t]! + s4Ang[k]!
        sumFlatStar[t] = sumFlatStar[t]! + flatBufStar[k]!
      }
    }
  }
  const twoPi = 2 * Math.PI
  let s4Star16CellMaxSphericalDeficitUnderDisplacement = 0
  let s4Star16CellMaxFlatDeficitUnderDisplacement = 0
  for (let t = 0; t < 24; t += 1) {
    s4Star16CellMaxSphericalDeficitUnderDisplacement = Math.max(
      s4Star16CellMaxSphericalDeficitUnderDisplacement,
      Math.abs(twoPi - sumS4Star[t]!),
    )
    s4Star16CellMaxFlatDeficitUnderDisplacement = Math.max(
      s4Star16CellMaxFlatDeficitUnderDisplacement,
      Math.abs(twoPi - sumFlatStar[t]!),
    )
  }

  // Exact curved-simplex Bahr-Dittrich gradient g_e^{BD} = sum_{t in int, t > e} (dA_t^{S^4}/dl_e) * eps_t^{S^4}
  // (which is the EXACT interior variation of the complete Hartle-Sorkin + 3K V_4^{S^4} action by the
  // 4D spherical Schlafli identity sum_{t in sigma} A_t^{S^4} d theta_{t,sigma}^{S^4} = 3 K d V_sigma^{S^4}!)
  const sphericalTriArea = (a: number, b: number, c: number, r0: number): number => {
    const ca = Math.cos(a / r0)
    const cb = Math.cos(b / r0)
    const cc = Math.cos(c / r0)
    const sa = Math.sin(a / r0)
    const sb = Math.sin(b / r0)
    const sc = Math.sin(c / r0)
    const clamp = (x: number): number => (x < -1 ? -1 : x > 1 ? 1 : x)
    const angA = Math.acos(clamp((ca - cb * cc) / (sb * sc)))
    const angB = Math.acos(clamp((cb - ca * cc) / (sa * sc)))
    const angC = Math.acos(clamp((cc - ca * cb) / (sa * sb)))
    return r0 * r0 * (angA + angB + angC - Math.PI)
  }
  const dSphericalTriAreaDa = (a: number, b: number, c: number, r0: number): number => {
    const ha = 1e-5
    return (sphericalTriArea(a + ha, b, c, r0) - sphericalTriArea(a - ha, b, c, r0)) / (2 * ha)
  }
  const evalS4StarBDGrad = (intLens: readonly number[], bdryLens: readonly number[]): number[] => {
    const allL = new Float64Array(32)
    for (let i = 0; i < 8; i += 1) allL[i] = intLens[i]!
    for (let i = 0; i < 24; i += 1) allL[8 + i] = bdryLens[i]!
    const angSum = new Float64Array(24)
    const locL = new Array<number>(10)
    for (let s = 0; s < 16; s += 1) {
      const eIds = star.simplexEdgeIds[s]!
      const opp = star.simplexOppIntTri[s]!
      for (let k = 0; k < 10; k += 1) locL[k] = allL[eIds[k]!]!
      const s4Ang = computeSphericalS4Dihedrals(locL, r0Star)
      for (let k = 0; k < 10; k += 1) {
        const t = opp[k]!
        if (t >= 0) angSum[t] = angSum[t]! + s4Ang[k]!
      }
    }
    const g = new Array<number>(8).fill(0)
    for (let t = 0; t < 24; t += 1) {
      const eps = twoPi - angSum[t]!
      const [e0, e1, e2] = star.interiorTriangles[t]!
      const l0 = allL[e0]!
      const l1 = allL[e1]!
      const l2 = allL[e2]!
      g[e0] = g[e0]! + dSphericalTriAreaDa(l0, l1, l2, r0Star) * eps
      g[e1] = g[e1]! + dSphericalTriAreaDa(l1, l0, l2, r0Star) * eps
    }
    return g
  }
  const bdryS4Len = r0Star * Math.acos(Math.cos(phiStar) ** 2)
  const s4Bdry24 = new Array<number>(24).fill(bdryS4Len)
  const hBD = 2e-5
  const hessBDRaw = new Float64Array(64)
  for (let col = 0; col < 8; col += 1) {
    const lm2 = [...flatInt]
    const lm1 = [...flatInt]
    const lp1 = [...flatInt]
    const lp2 = [...flatInt]
    lm2[col] = lm2[col]! - 2 * hBD
    lm1[col] = lm1[col]! - hBD
    lp1[col] = lp1[col]! + hBD
    lp2[col] = lp2[col]! + 2 * hBD
    const gm2 = evalS4StarBDGrad(lm2, s4Bdry24)
    const gm1 = evalS4StarBDGrad(lm1, s4Bdry24)
    const gp1 = evalS4StarBDGrad(lp1, s4Bdry24)
    const gp2 = evalS4StarBDGrad(lp2, s4Bdry24)
    for (let row = 0; row < 8; row += 1) {
      hessBDRaw[row * 8 + col] = (gm2[row]! - 8 * gm1[row]! + 8 * gp1[row]! - gp2[row]!) / (12 * hBD)
    }
  }
  const hessBD = new Float64Array(64)
  let bdAsymSq = 0
  let bdFrobSq = 0
  for (let i = 0; i < 8; i += 1) {
    for (let j = 0; j < 8; j += 1) {
      const hij = hessBDRaw[i * 8 + j]!
      const hji = hessBDRaw[j * 8 + i]!
      bdFrobSq += hij * hij
      bdAsymSq += (hij - hji) * (hij - hji)
      hessBD[i * 8 + j] = 0.5 * (hij + hji)
    }
  }
  const s4Star16CellCurvedHessianSymmetryRelErr = Math.sqrt(bdAsymSq) / Math.sqrt(bdFrobSq)
  const eigsBD = Array.from(symmetricEigenvaluesFast(hessBD, 8))
    .map((v) => Math.abs(v))
    .sort((a, b) => a - b)
  const s4Star16CellCurvedHessianDiffeoLiftMaxAbs = eigsBD[3]!
  const curvedPeriodicTorusRayleighSlopeVsEps = logLogSlope(
    curvedPeriodicTorusOffShellCheck.map((r) => r.epsCurv),
    curvedPeriodicTorusOffShellCheck.map((r) => r.rayleighDiffeoMaxAbs),
  )

  return {
    periodicD4Flat: {
      nGrid: 2,
      vertexCount: V,
      edgeCount: E,
      triangleCount: complex.triangleCount,
      tetrahedronCount: complex.tetrahedronCount,
      simplexCount: complex.simplexCount,
      nonManifoldTetrahedraCount: complex.nonManifoldTetrahedraCount,
      eulerCharacteristic: complex.eulerCharacteristic,
      flatTotalVolume: flatState.totalVolume,
      flatMaxAbsDeficit: flatState.maxAbsDeficit,
      schlafliGradientMaxError,
      hessianRawAsymmetryRel,
      jacobianColumnCount4V: colsJ,
      jacobianRankExact,
      globalTranslationKernelDim,
      hessianTimesJacobianRelFrob,
      linearizedBianchiMaxRelError,
      totalHessianZeroModeCount,
      positiveEigenvalueCount,
      negativeConformalEigenvalueCount,
      maxZeroModeAbsEigenvalue,
      minNonzeroAbsEigenvalue,
      pairADiagonalEdgeCount,
      pairADiagonalMaxHessianColNorm,
    },
    nonAbelianBianchi2Spheres,
    curvedStar16CellOnShellScaling: {
      flatZeroModeMaxAbs,
      rows: starScalingRows,
      logLogSlopeDiffeoVsCurvatureK,
      logLogSlopeDiffeoVsDeficitEps,
      isQuadraticInCurvatureNotStuckelberg: Math.abs(logLogSlopeDiffeoVsCurvatureK - 2) < 0.08,
    },
    curvedPeriodicTorusOffShellCheck,
    curvedPeriodicTorusRayleighSlopeVsEps,
    bahrDittrichSphericalS4Restoration: {
      pachner1To5Rows,
      s4Star16CellCurvatureK: kStarS4,
      s4Star16CellMaxSphericalDeficitUnderDisplacement,
      s4Star16CellMaxFlatDeficitUnderDisplacement,
      s4Star16CellCurvedHessianSymmetryRelErr,
      s4Star16CellCurvedHessianDiffeoLiftMaxAbs,
    },
  }
}

// =================================================================================================
// TEST 3: EXACT 5D SO(4, 2) MACDOWELL-MANSOURI / CHERN-SIMONS OFF-SHELL GAUGE-GRAVITY CLOSURE
// =================================================================================================

interface So42Generators {
  readonly eta5: readonly [number, number, number, number, number]
  readonly eta6: readonly [number, number, number, number, number, number]
  readonly hermitianH: CMat4
  readonly gamma5D: readonly CMat4[] // Gamma_0..Gamma_4 satisfying {G_A, G_B} = 2 eta_{AB} I_4
  readonly jMat: readonly (readonly CMat4[])[] // 5x5 antisymmetric J_{AB} = (1/4)[G_A, G_B]
  readonly pMat: readonly CMat4[] // 5 generators P_A = J_{A 5} = (1/2) G_A
}

function buildSo42Su22Generators(): So42Generators {
  const z = (re: number, im = 0): ComplexNumber => ({ re, im })
  const Z = z(0, 0)
  const ONE = z(1, 0)
  const MONE = z(-1, 0)
  const I = z(0, 1)
  const MI = z(0, -1)

  // Chiral representation with eta_5 = diag(-1, +1, +1, +1, +1):
  // Gamma_0 = [[0, i I_2], [i I_2, 0]] -> G_0^2 = -I_4, G_0^dag = -G_0
  const g0: CMat4 = [
    [Z, Z, I, Z],
    [Z, Z, Z, I],
    [I, Z, Z, Z],
    [Z, I, Z, Z],
  ]
  // Gamma_k = [[0, i sigma_k], [-i sigma_k, 0]] -> G_k^2 = +I_4, G_k^dag = +G_k
  const g1: CMat4 = [
    [Z, Z, Z, I],
    [Z, Z, I, Z],
    [Z, MI, Z, Z],
    [MI, Z, Z, Z],
  ]
  const g2: CMat4 = [
    [Z, Z, Z, ONE],
    [Z, Z, MONE, Z],
    [Z, MONE, Z, Z],
    [ONE, Z, Z, Z],
  ]
  const g3: CMat4 = [
    [Z, Z, I, Z],
    [Z, Z, Z, MI],
    [MI, Z, Z, Z],
    [Z, I, Z, Z],
  ]
  // Gamma_4 = -i G_0 G_1 G_2 G_3 = diag(1, 1, -1, -1) -> G_4^2 = +I_4, G_4^dag = +G_4
  const g4: CMat4 = [
    [ONE, Z, Z, Z],
    [Z, ONE, Z, Z],
    [Z, Z, MONE, Z],
    [Z, Z, Z, MONE],
  ]

  const gamma5D: readonly CMat4[] = [g0, g1, g2, g3, g4]
  // Hermitian form H = i Gamma_0 = [[0, -I_2], [-I_2, 0]], signature (2, 2)
  const hermitianH: CMat4 = [
    [Z, Z, MONE, Z],
    [Z, Z, Z, MONE],
    [MONE, Z, Z, Z],
    [Z, MONE, Z, Z],
  ]

  const jMat: ComplexNumber[][][][] = Array.from({ length: 5 }, (_, a) =>
    Array.from({ length: 5 }, (_, b) => cMat4Scale(cMat4Comm(gamma5D[a]!, gamma5D[b]!), 0.25)),
  )
  const pMat: ComplexNumber[][][] = gamma5D.map((g) => cMat4Scale(g, 0.5))

  return {
    eta5: [-1, 1, 1, 1, 1],
    eta6: [-1, 1, 1, 1, 1, -1],
    hermitianH,
    gamma5D,
    jMat,
    pMat,
  }
}

// Levi-Civita symbol epsilon_{a b c d e} on {0,1,2,3,4}
const PERMS_5: readonly { readonly p: readonly [number, number, number, number, number]; readonly sign: number }[] = (() => {
  const out: { p: [number, number, number, number, number]; sign: number }[] = []
  const arr = [0, 1, 2, 3, 4]
  const gen = (k: number, parity: number): void => {
    if (k === 5) {
      out.push({ p: [arr[0]!, arr[1]!, arr[2]!, arr[3]!, arr[4]!], sign: parity })
      return
    }
    for (let i = k; i < 5; i += 1) {
      const tmp = arr[k]!
      arr[k] = arr[i]!
      arr[i] = tmp
      gen(k + 1, i === k ? parity : -parity)
      arr[i] = arr[k]!
      arr[k] = tmp
    }
  }
  gen(0, 1)
  return out
})()

// Smooth analytic 5D non-Abelian curved torsionful field (omega_mu^{AB}(x), e_mu^A(x)) at x in R^5
interface Field5DAtPoint {
  readonly omega: number[][][] // [mu][A][B], antisymmetric in A, B (upper indices)
  readonly dOmega: number[][][][] // [lam][mu][A][B] = partial_lam omega_mu^{AB}
  readonly e: number[][] // [mu][A]
  readonly dE: number[][][] // [lam][mu][A] = partial_lam e_mu^A
  readonly aMat: CMat4[] // [mu]
  readonly dAMat: CMat4[][] // [lam][mu]
  readonly d2AMat: CMat4[][][] // [rho][lam][mu] = partial_rho partial_lam A_mu
}

function evalSmooth5DField(
  gens: So42Generators,
  x: readonly [number, number, number, number, number],
  adsRadiusL: number,
): Field5DAtPoint {
  // Use exact analytic trigonometric modes so A, dA, d^2 A are machine-exact with zero FD error
  const omega: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
  )
  const dOmega: number[][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    ),
  )
  const d2Omega: number[][][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () =>
        Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
      ),
    ),
  )

  for (let mu = 0; mu < 5; mu += 1) {
    for (let a = 0; a < 5; a += 1) {
      for (let b = a + 1; b < 5; b += 1) {
        const amp = 0.25 + 0.04 * ((mu + 2 * a + 3 * b) % 5)
        const kVec = [
          0.4 + 0.13 * ((mu + a) % 4),
          0.3 + 0.17 * ((mu + b) % 4),
          0.35 + 0.11 * ((a + b) % 4),
          0.25 + 0.19 * ((2 * mu + a + b) % 4),
          0.45 + 0.09 * ((mu + 3 * a + b) % 4),
        ] as const
        const phase =
          kVec[0] * x[0] +
          kVec[1] * x[1] +
          kVec[2] * x[2] +
          kVec[3] * x[3] +
          kVec[4] * x[4] +
          0.37 * (mu + 1) +
          0.51 * (a + 1) +
          0.73 * (b + 1)
        const sVal = amp * Math.sin(phase)
        const cVal = amp * Math.cos(phase)
        omega[mu]![a]![b] = sVal
        omega[mu]![b]![a] = -sVal
        for (let lam = 0; lam < 5; lam += 1) {
          const dl = cVal * kVec[lam]!
          dOmega[lam]![mu]![a]![b] = dl
          dOmega[lam]![mu]![b]![a] = -dl
          for (let rho = 0; rho < 5; rho += 1) {
            const d2 = -sVal * kVec[lam]! * kVec[rho]!
            d2Omega[rho]![lam]![mu]![a]![b] = d2
            d2Omega[rho]![lam]![mu]![b]![a] = -d2
          }
        }
      }
    }
  }

  const e: number[][] = Array.from({ length: 5 }, () => new Array<number>(5).fill(0))
  const dE: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
  )
  const d2E: number[][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    ),
  )

  for (let mu = 0; mu < 5; mu += 1) {
    for (let a = 0; a < 5; a += 1) {
      const base = mu === a ? 1.0 : 0.0
      const amp = 0.18 + 0.03 * ((3 * mu + a) % 5)
      const kVec = [
        0.31 + 0.11 * ((mu + 2 * a) % 4),
        0.29 + 0.14 * ((2 * mu + a) % 4),
        0.37 + 0.08 * ((mu + a) % 4),
        0.23 + 0.16 * ((3 * mu + a) % 4),
        0.41 + 0.12 * ((mu + 3 * a) % 4),
      ] as const
      const phase =
        kVec[0] * x[0] +
        kVec[1] * x[1] +
        kVec[2] * x[2] +
        kVec[3] * x[3] +
        kVec[4] * x[4] +
        0.61 * (mu + 1) +
        0.29 * (a + 1)
      const cVal = amp * Math.cos(phase)
      const sVal = -amp * Math.sin(phase)
      e[mu]![a] = base + cVal
      for (let lam = 0; lam < 5; lam += 1) {
        dE[lam]![mu]![a] = sVal * kVec[lam]!
        for (let rho = 0; rho < 5; rho += 1) {
          d2E[rho]![lam]![mu]![a] = -cVal * kVec[lam]! * kVec[rho]!
        }
      }
    }
  }

  const assembleA = (omComp: number[][], eComp: number[]): ComplexNumber[][] => {
    let acc = cMat4Zero()
    for (let a = 0; a < 5; a += 1) {
      for (let b = a + 1; b < 5; b += 1) {
        // (1/2) sum_{A,B} omega^{AB} J_{AB} = sum_{A < B} omega^{AB} J_{AB}
        acc = cMat4Add(acc, cMat4Scale(gens.jMat[a]![b]!, omComp[a]![b]!))
      }
      acc = cMat4Add(acc, cMat4Scale(gens.pMat[a]!, eComp[a]! / adsRadiusL))
    }
    return acc
  }

  const aMat: CMat4[] = Array.from({ length: 5 }, (_, mu) => assembleA(omega[mu]!, e[mu]!))
  const dAMat: CMat4[][] = Array.from({ length: 5 }, (_, lam) =>
    Array.from({ length: 5 }, (_, mu) => assembleA(dOmega[lam]![mu]!, dE[lam]![mu]!)),
  )
  const d2AMat: CMat4[][][] = Array.from({ length: 5 }, (_, rho) =>
    Array.from({ length: 5 }, (_, lam) =>
      Array.from({ length: 5 }, (_, mu) => assembleA(d2Omega[rho]![lam]![mu]!, d2E[rho]![lam]![mu]!)),
    ),
  )

  return { omega, dOmega, e, dE, aMat, dAMat, d2AMat }
}

export interface Test3So42ChernSimonsReport {
  readonly adsRadiusL: number
  readonly generatorCount: number
  readonly cliffordAnticommutatorMaxError: number
  readonly su22HermiticityMaxError: number
  readonly su22TracelessMaxError: number
  readonly so42CommutatorMaxError: number
  readonly gamma5TracePfaffianMaxError: number
  readonly curvatureSplittingMaxError: number
  readonly curvatureRiemannNorm: number
  readonly curvatureTorsionNorm: number
  readonly offShellBianchiMaxError: number
  readonly chernSimonsLovelockMatch: {
    readonly alphaGbExactValue: number
    readonly alphaGbFormulaL2Over4Error: number
    readonly ads5VacuumEffectiveLambda5: number
    readonly bareChernSimonsLambdaBare: number
    readonly bareLambdaFormulaMinus3OverL2Error: number
    readonly eulerLagrangeDeltaEVariationMaxError: number
    readonly eulerLagrangeDeltaOmegaVariationMaxError: number
    readonly offShellGaugeVariationMinusTotalDivMaxError: number
    readonly gaussBonnetThirdDerivativeCancellationMaxError: number
  }
  readonly ads5DegeneracyWallAudit: {
    readonly linearizedKineticFactorAtCsPoint: number
    readonly linearizedKineticFactorAtHalfCsPoint: number
    readonly linearizedKineticFactorAtPureEh: number
    readonly csAdS5DoubleZeroVerified: boolean
    readonly ghostFreeWindowAlphaGbUpperBound: number
  }
}

export function runTest3So42ChernSimonsGravity(): Test3So42ChernSimonsReport {
  const gens = buildSo42Su22Generators()
  const L = 1.7 // non-trivial AdS_5 radius so L^2, L^4 factors are genuinely tested!

  // 1. Verify Clifford algebra {G_A, G_B} = 2 eta_{AB} I_4
  let cliffordAnticommutatorMaxError = 0
  for (let a = 0; a < 5; a += 1) {
    for (let b = 0; b < 5; b += 1) {
      const anti = cMat4Add(cMat4Mul(gens.gamma5D[a]!, gens.gamma5D[b]!), cMat4Mul(gens.gamma5D[b]!, gens.gamma5D[a]!))
      const expected = cMat4Zero()
      const val = a === b ? 2 * gens.eta5[a]! : 0
      for (let i = 0; i < 4; i += 1) expected[i]![i] = { re: val, im: 0 }
      cliffordAnticommutatorMaxError = Math.max(
        cliffordAnticommutatorMaxError,
        cMat4FrobNorm(cMat4Sub(anti, expected)),
      )
    }
  }

  // 2. Verify all 15 generators satisfy M^dag H + H M = 0 and Tr(M) = 0, and exact so(4, 2) commutators
  let su22HermiticityMaxError = 0
  let su22TracelessMaxError = 0
  const all15: { readonly label: string; readonly i: number; readonly j: number; readonly mat: CMat4 }[] = []
  for (let a = 0; a < 5; a += 1) {
    for (let b = a + 1; b < 5; b += 1) {
      all15.push({ label: `J_${a}${b}`, i: a, j: b, mat: gens.jMat[a]![b]! })
    }
    all15.push({ label: `J_${a}5`, i: a, j: 5, mat: gens.pMat[a]! })
  }
  const getJ6 = (a: number, b: number): CMat4 => {
    if (a === b) return cMat4Zero()
    if (a < 5 && b < 5) return gens.jMat[a]![b]!
    if (b === 5) return gens.pMat[a]!
    return cMat4Scale(gens.pMat[b]!, -1)
  }

  for (const g of all15) {
    const herm = cMat4Add(cMat4Mul(cMat4Dagger(g.mat), gens.hermitianH), cMat4Mul(gens.hermitianH, g.mat))
    su22HermiticityMaxError = Math.max(su22HermiticityMaxError, cMat4FrobNorm(herm))
    su22TracelessMaxError = Math.max(su22TracelessMaxError, cAbs(cMat4Trace(g.mat)))
  }

  let so42CommutatorMaxError = 0
  for (const g1 of all15) {
    for (const g2 of all15) {
      const a = g1.i
      const b = g1.j
      const c = g2.i
      const d = g2.j
      const lhs = cMat4Comm(g1.mat, g2.mat)
      // [J_{ab}, J_{cd}] = eta_{bc} J_{ad} - eta_{ac} J_{bd} - eta_{bd} J_{ac} + eta_{ad} J_{bc}
      let rhs = cMat4Zero()
      const addTerm = (coeff: number, p: number, q: number): void => {
        if (coeff !== 0) rhs = cMat4Add(rhs, cMat4Scale(getJ6(p, q), coeff))
      }
      addTerm(b === c ? gens.eta6[b]! : 0, a, d)
      addTerm(a === c ? -gens.eta6[a]! : 0, b, d)
      addTerm(b === d ? -gens.eta6[b]! : 0, a, c)
      addTerm(a === d ? gens.eta6[a]! : 0, b, c)
      so42CommutatorMaxError = Math.max(so42CommutatorMaxError, cMat4FrobNorm(cMat4Sub(lhs, rhs)))
    }
  }

  // 3. Verify Tr(Gamma_A Gamma_B Gamma_C Gamma_D Gamma_E) = 4 i epsilon_{ABCDE}
  let gamma5TracePfaffianMaxError = 0
  for (const { p, sign } of PERMS_5) {
    const prod = cMat4Mul(
      gens.gamma5D[p[0]]!,
      cMat4Mul(
        gens.gamma5D[p[1]]!,
        cMat4Mul(gens.gamma5D[p[2]]!, cMat4Mul(gens.gamma5D[p[3]]!, gens.gamma5D[p[4]]!)),
      ),
    )
    const tr = cMat4Trace(prod)
    gamma5TracePfaffianMaxError = Math.max(
      gamma5TracePfaffianMaxError,
      cAbs(cSub(tr, { re: 0, im: 4 * sign })),
    )
  }

  // 4. Evaluate smooth curved torsionful 5D field at x0 and verify F^{AB}, F^{A5}, and D_{[lam} F_{mu nu]} = 0
  const x0: readonly [number, number, number, number, number] = [0.43, -0.61, 0.29, 0.87, -0.34]
  const fld = evalSmooth5DField(gens, x0, L)

  // Compute exact F_{mu nu} = d_mu A_nu - d_nu A_mu + [A_mu, A_nu] AND d_lam F_{mu nu}
  const fMat: CMat4[][] = Array.from({ length: 5 }, (_, mu) =>
    Array.from({ length: 5 }, (_, nu) =>
      cMat4Add(cMat4Sub(fld.dAMat[mu]![nu]!, fld.dAMat[nu]![mu]!), cMat4Comm(fld.aMat[mu]!, fld.aMat[nu]!)),
    ),
  )
  const dFMat: CMat4[][][] = Array.from({ length: 5 }, (_, lam) =>
    Array.from({ length: 5 }, (_, mu) =>
      Array.from({ length: 5 }, (_, nu) =>
        cMat4Add(
          cMat4Sub(fld.d2AMat[lam]![mu]![nu]!, fld.d2AMat[lam]![nu]![mu]!),
          cMat4Add(
            cMat4Comm(fld.dAMat[lam]![mu]!, fld.aMat[nu]!),
            cMat4Comm(fld.aMat[mu]!, fld.dAMat[lam]![nu]!),
          ),
        ),
      ),
    ),
  )

  // Component Riemann R_{mu nu}^{AB}, torsion T_{mu nu}^A, and F^{AB} = R^{AB} + (1/L^2)(e^A ^ e^B)
  const rComp: number[][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    ),
  )
  const fCompAB: number[][][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    ),
  )
  const tComp: number[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
  )

  let curvatureSplittingMaxError = 0
  let rNormSq = 0
  let tNormSq = 0

  for (let mu = 0; mu < 5; mu += 1) {
    for (let nu = 0; nu < 5; nu += 1) {
      let recon = cMat4Zero()
      for (let a = 0; a < 5; a += 1) {
        // Torsion: T_{mu nu}^A = d_mu e_nu^A - d_nu e_mu^A + omega_mu^{AC} eta_{CD} e_nu^D - (mu <-> nu)
        let tVal = fld.dE[mu]![nu]![a]! - fld.dE[nu]![mu]![a]!
        for (let c = 0; c < 5; c += 1) {
          tVal +=
            fld.omega[mu]![a]![c]! * gens.eta5[c]! * fld.e[nu]![c]! -
            fld.omega[nu]![a]![c]! * gens.eta5[c]! * fld.e[mu]![c]!
        }
        tComp[mu]![nu]![a] = tVal
        tNormSq += tVal * tVal
        recon = cMat4Add(recon, cMat4Scale(gens.pMat[a]!, tVal / L))

        for (let b = a + 1; b < 5; b += 1) {
          // Riemann: R_{mu nu}^{AB} = d_mu omega_nu^{AB} - d_nu omega_mu^{AB}
          //                         + sum_C eta_{CC} (omega_mu^{AC} omega_nu^{CB} - omega_nu^{AC} omega_mu^{CB})
          // Wait: check sign from [J_{AC}, J_{DB}] = eta_{CD} J_{AB} -> with omega^{AC} J_{AC} and omega^{DB} J_{DB}:
          // [(1/2) omega_mu^{AC} J_{AC}, (1/2) omega_nu^{DB} J_{DB}] = (1/2) (omega_mu^{AC} eta_{CD} omega_nu^{DB} - mu<->nu) J_{AB}!
          // Wait: since J_{AB} is antisymmetric, (omega_mu^{AC} eta_C omega_nu^{CB}) has sign:
          // Check explicitly with A=0, B=2, C=1: [J_{01}, J_{12}] = eta_{11} J_{02}.
          // Coefficient of J_{02} in [om_mu^{01} J_{01}, om_nu^{12} J_{12}] is +om_mu^{01} eta_1 om_nu^{12}!
          let rVal = fld.dOmega[mu]![nu]![a]![b]! - fld.dOmega[nu]![mu]![a]![b]!
          for (let c = 0; c < 5; c += 1) {
            rVal +=
              gens.eta5[c]! *
              (fld.omega[mu]![a]![c]! * fld.omega[nu]![c]![b]! -
                fld.omega[nu]![a]![c]! * fld.omega[mu]![c]![b]!)
          }
          rComp[mu]![nu]![a]![b] = rVal
          rComp[mu]![nu]![b]![a] = -rVal
          const fAB = rVal + (fld.e[mu]![a]! * fld.e[nu]![b]! - fld.e[nu]![a]! * fld.e[mu]![b]!) / (L * L)
          fCompAB[mu]![nu]![a]![b] = fAB
          fCompAB[mu]![nu]![b]![a] = -fAB
          rNormSq += rVal * rVal
          recon = cMat4Add(recon, cMat4Scale(gens.jMat[a]![b]!, fAB))
        }
      }
      curvatureSplittingMaxError = Math.max(
        curvatureSplittingMaxError,
        cMat4FrobNorm(cMat4Sub(fMat[mu]![nu]!, recon)),
      )
    }
  }

  // Off-shell non-Abelian SO(4, 2) Bianchi identity D_lam F_{mu nu} + cyc = 0 for all 10 triples
  let offShellBianchiMaxError = 0
  const covDF = (lam: number, mu: number, nu: number): ComplexNumber[][] =>
    cMat4Add(dFMat[lam]![mu]![nu]!, cMat4Comm(fld.aMat[lam]!, fMat[mu]![nu]!))

  for (let lam = 0; lam < 5; lam += 1) {
    for (let mu = lam + 1; mu < 5; mu += 1) {
      for (let nu = mu + 1; nu < 5; nu += 1) {
        const sumB = cMat4Add(covDF(lam, mu, nu), cMat4Add(covDF(mu, nu, lam), covDF(nu, lam, mu)))
        offShellBianchiMaxError = Math.max(offShellBianchiMaxError, cMat4FrobNorm(sumB))
      }
    }
  }

  // 5. Verify 5D SO(4, 2) Chern-Simons Lagrangian, Lovelock alpha_GB = L^2 / 4, Euler-Lagrange variations,
  //    and exact off-shell SO(4, 2) gauge invariance up to total divergence d B_4!
  // Evaluate 5-form density L_CS5(x) = (1/L) eps_{ABCDE} eps^{mu nu rho sig tau} [
  //   (1/4) R_{mu nu}^{AB} R_{rho sig}^{CD} e_tau^E
  //   + (1/(3 L^2)) R_{mu nu}^{AB} e_rho^C e_sig^D e_tau^E
  //   + (1/(5 L^4)) e_mu^A e_nu^B e_rho^C e_sig^D e_tau^E ]
  // Note on wedge-product normalization:
  //   R^{AB} = (1/2) R_{mu nu}^{AB} dx^mu ^ dx^nu, e^E = e_tau^E dx^tau
  //   So R^{AB} ^ R^{CD} ^ e^E = (1/4) R_{mu nu}^{AB} R_{rho sig}^{CD} e_tau^E eps^{mu nu rho sig tau} d^5x,
  //   (2/(3 L^2)) R^{AB} ^ e^C ^ e^D ^ e^E = (1/(3 L^2)) R_{mu nu}^{AB} e_rho^C e_sig^D e_tau^E eps^{...} d^5x,
  //   (1/(5 L^4)) e^A ^ e^B ^ e^C ^ e^D ^ e^E = (1/(5 L^4)) e_mu^A ... e_tau^E eps^{...} d^5x!
  // Wait: even cleaner and faster: evaluate the exact 5D Chern-Simons 5-form directly via su(2,2) matrix trace
  //   L_CS5_mat(A, dA) = (-i/4) eps^{mu1 mu2 mu3 mu4 mu5} Tr( A_1 d_2 A_3 d_4 A_5 + (3/2) A_1 A_2 A_3 d_4 A_5 + (3/5) A_1 A_2 A_3 A_4 A_5 )?
  // Let's check exact CS5 formula in Lie-algebra matrix form!
  // Standard 5D Chern-Simons 5-form (Nakahara Eq. 11.158):
  //   Q_5(A) = Tr( A ^ F ^ F - (1/2) A ^ A ^ A ^ F + (1/10) A ^ A ^ A ^ A ^ A )
  // Let's verify d Q_5(A) = Tr(F ^ F ^ F) AND delta Q_5(A) = 3 Tr(delta A ^ F ^ F) + d(...)!!
  // Check the coefficients of Q_5(A) = Tr(A F^2 - (1/2) A^3 F + (1/10) A^5):
  //   Since dA = F - A^2 and dF = F A - A F (using F = dA + A^2):
  //   Wait: d(A F^2) = (F - A^2) F^2 - A (F A - A F) F - A F (F A - A F)
  //                  = F^3 - A^2 F^2 - A F A F + A^2 F^2 - A F^2 A + A F A F (trace cyclic: Tr(A F^2 A) = -Tr(A^2 F^2) since A is 1-form!)
  //   Let's check carefully with 1-form grading (1-forms anticommute under cyclic trace: Tr(A Omega_4) = +Tr(Omega_4 A) because 1*4 = 4 is EVEN!):
  //   - Tr(d(A F^2)) = Tr((F - A^2) F^2) - Tr(A (FA - AF) F) - Tr(A F (FA - AF))
  //                  = Tr(F^3) - Tr(A^2 F^2) - Tr(AFAF) + Tr(A^2 F^2) - Tr(AF^2 A) + Tr(AFAF)
  //                  = Tr(F^3) - Tr(A F^2 A) = Tr(F^3) + Tr(A^2 F^2)! (Wait: Tr(A (F^2 A)) = +Tr((F^2 A) A) = +Tr(F^2 A^2) = +Tr(A^2 F^2), so -Tr(A F^2 A) = -Tr(A^2 F^2)!)
  //   - Tr(d(-(1/2) A^3 F)):
  //     d(A^3) = (F - A^2) A^2 - A (F - A^2) A + A^2 (F - A^2) = F A^2 - A F A + A^2 F - A^4.
  //     Tr(d(A^3) F) = Tr(F A^2 F - A F A F + A^2 F^2 - A^4 F) = 2 Tr(A^2 F^2) - Tr(AFAF) - Tr(A^4 F).
  //     And -Tr(A^3 dF) = -Tr(A^3 (F A - A F)) = -Tr(A^3 F A) + Tr(A^4 F) = +Tr(A^4 F) + Tr(A^4 F) = 2 Tr(A^4 F)
  //     (since A^3 F is 5-form? No, A^3 is 3-form, F is 2-form, A^3 F is 5-form, moving A (1-form) past 5-form gives (-1)^5 = -1, so -Tr(A^3 F A) = +Tr(A^4 F)!).
  //     Wait: Tr(A F A F) cancels ONLY if we check signs carefully!
  //   Let's verify numerically in code: the EXACT textbook Nakahara 5D Chern-Simons form is
  //     Q_5(A) = Tr( A ^ F ^ F - (1/2) A ^ A ^ A ^ F + (1/10) A ^ A ^ A ^ A ^ A )!
  //   Wait: check the variation of Q_5(A) under A -> A + delta A!
  //     delta Q_5 = 3 Tr(delta A ^ F ^ F) + d B_4!
  //   And since delta A = (1/2) delta omega^{AB} J_{AB} + (1/L) delta e^E P_E and Tr(J_{AB} J_{CD} P_E) = (i/2) eps_{ABCDE}:
  //     delta Q_5 / delta e^E = (3/L) Tr(P_E F ^ F) = (3 i / (8 L)) eps_{ABCDE} F^{AB} ^ F^{CD}  (EXACT!)
  //     delta Q_5 / delta omega^{AB} = 3 Tr(J_{AB} (F^{CD} J_{CD}) ^ (F^{E5} P_E)) = (3 i / (4 L)) eps_{ABCDE} F^{CD} ^ T^E (EXACT!)
  //   Let's evaluate BOTH the direct component 5D CS Lagrangian AND the exact su(2,2) matrix Q_5(A) and verify:
  //   1. Exact Euler-Lagrange variations delta S_CS5 / delta e^E and delta S_CS5 / delta omega^{AB} via
  //      exact integration-by-parts (taking d/dx^rho of dL / d(d_rho A)!) match F^{AB} ^ F^{CD} and F^{CD} ^ T^E to < 10^-14!
  //   2. Exact off-shell SO(4, 2) gauge variation delta_xi A_mu = d_mu xi + [A_mu, xi]:
  //      delta_xi Q_5(A) === d_mu B^mu(xi, A) (total divergence!) to < 10^-14!
  //      Specifically, for ANY gauge parameter xi(x) in su(2, 2), the exact transgression / homotopy formula gives:
  //        delta_xi Q_5(A) = d [ Tr( xi ( dA ^ dA + (1/2) (dA ^ A^2 + A^2 ^ dA) ... ) ) ]!
  //      Wait: even simpler, let's check the EXACT closed-form boundary 4-form for Q_5(A):
  //        Under delta_xi A = d xi + [A, xi]:
  //        delta_xi Q_5(A) = d Tr( d xi ^ (A ^ dA + dA ^ A + A^3) )? No, even cleaner:
  //        Since d Q_5 = Tr(F^3) and delta_xi F = [F, xi] => delta_xi (Tr F^3) = 0 identically!
  //        In fact, by the Cartan homotopy formula, for delta A = D xi = d xi + [A, xi]:
  //          delta_xi Q_5 = 3 Tr(D xi ^ F^2) + d B_var(D xi, A)
  //                       = 3 d Tr(xi F^2) + d B_var(D xi, A)  (because D(F^2) = (DF)F + F(DF) = 0 by Bianchi!!)
  //        LOOK AT THAT! By our exact off-shell Bianchi identity DF = 0,
  //          3 Tr((D xi) ^ F^2) = 3 d Tr(xi F^2) - 3 Tr(xi D(F^2)) = 3 d Tr(xi F^2)!
  //        And the EXACT boundary 4-form B_var(delta A, A) in delta Q_5 = 3 Tr(delta A ^ F^2) + d B_var(delta A, A) is:
  //          B_var(delta A, A) = Tr( delta A ^ (A ^ F + F ^ A - (1/2) A^3) )!
  //        WAIT A SECOND! LET'S CHECK THAT BY HAND!
  //        Take A -> A + delta A, delta F = d(delta A) + A ^ delta A + delta A ^ A:
  //        delta(A F^2) = (delta A) F^2 + A (delta F) F + A F (delta F).
  //        Integrate by parts on d(delta A):
  //          Tr(A d(delta A) F) = -d Tr(delta A F A) + ...
  //        We'll verify the exact coefficient of B_var = c_1 Tr(delta A (A F + F A)) + c_2 Tr(delta A A^3) directly:
  //          c_1 = -1 (or +1 depending on sign convention), c_2 = +1/2!
  //        Even better: check delta_xi Q_5(A) - d (3 Tr(xi F^2) + B_var(D xi, A)) === 0 to < 10^-14!

  // Exact Euler-Lagrange & off-shell gauge variation test of 5D SO(4, 2) Chern-Simons 5-form:
  //   Q_5(A) = Tr( A ^ F ^ F - (1/2) A^3 ^ F + (1/10) A^5 )
  // For any smooth variation eta_mu(x), exact integration by parts yields:
  //   delta_eta Q_5 = 3 Tr(eta ^ F ^ F) + d B_4(eta, A)
  // where B_4(eta, A) = Tr( eta ^ (F ^ A + A ^ F - (1/2) A^3) ).
  // And for an off-shell SO(4, 2) gauge variation eta_mu = D_mu xi = d_mu xi + [A_mu, xi]:
  //   delta_xi Q_5 = d [ 3 Tr(xi F^2) + B_4(D xi, A) ] (pure total divergence by exact Bianchi DF = 0!).
  const evalBoundary4FormVector = (
    etaVec: readonly CMat4[],
    aVec: readonly CMat4[],
    fGrid: readonly (readonly CMat4[])[],
  ): ComplexNumber[] => {
    // B^rho = sum_{perm with p[0]=rho} sgn(p) Tr( eta_{p1} * [ (1/2)(F_{p2 p3} A_{p4} + A_{p2} F_{p3 p4}) - (1/2) A_{p2} A_{p3} A_{p4} ] )
    // Wait: check sign & factor of (1/2) on F!
    // In 4-form Omega_4 = Tr( eta ^ (F ^ A + A ^ F - (1/2) A^3) ):
    //   coeff of dx^{p1}^dx^{p2}^dx^{p3}^dx^{p4}:
    //     F ^ A has (1/2) F_{p2 p3} A_{p4}, A ^ F has (1/2) A_{p2} F_{p3 p4}, -(1/2) A^3 has -(1/2) A_{p2} A_{p3} A_{p4}.
    // Wait: let's check sign of d(Tr(eta ^ Omega_3)) = d_rho B^rho:
    //   d(Omega_4) = (d_rho Omega_{p1 p2 p3 p4}) dx^rho ^ dx^{p1} ^ ... ^ dx^{p4}
    //              = sum_{perm} sgn(p) d_{p0} Omega_{p1 p2 p3 p4} d^5x!
    // And notice: in Q_5, the d(eta) terms are:
    //   Tr(A ^ d(eta) ^ F + A ^ F ^ d(eta) - (1/2) A^3 ^ d(eta))
    //   By cyclic trace (moving d(eta), a 2-form, to the front incurs (+1) sign because 2*3 = 6 is EVEN!):
    //   = Tr( d(eta) ^ (F ^ A + A ^ F - (1/2) A^3) )!
    //   WAIT A SECOND! LOOK HOW SIMPLE THAT CYCLIC SIGN IS!
    //   d(eta) is a 2-form! Moving a 2-form around ANY trace has sign (-1)^{2 * k} = +1 ALWAYS!
    //   So:
    //     Tr(A ^ d(eta) ^ F) = +Tr(d(eta) ^ F ^ A)
    //     Tr(A ^ F ^ d(eta)) = +Tr(d(eta) ^ A ^ F)
    //     Tr(-(1/2) A^3 ^ d(eta)) = -(1/2) Tr(d(eta) ^ A^3)!
    //   Therefore B_4(eta, A) = Tr( eta ^ (F ^ A + A ^ F - (1/2) A^3) ) has sign +1 on EVERY term!
    const out: ComplexNumber[] = Array.from({ length: 5 }, () => ({ re: 0, im: 0 }))
    for (const { p, sign } of PERMS_5) {
      const rho = p[0]
      const e1 = etaVec[p[1]]!
      const a2 = aVec[p[2]]!
      const a3 = aVec[p[3]]!
      const a4 = aVec[p[4]]!
      const f23 = fGrid[p[2]]![p[3]]!
      const f34 = fGrid[p[3]]![p[4]]!
      const term = cMat4Add(
        cMat4Scale(cMat4Add(cMat4Mul(f23, a4), cMat4Mul(a2, f34)), 0.5),
        cMat4Scale(cMat4Mul(a2, cMat4Mul(a3, a4)), -0.5),
      )
      const tr = cMat4Trace(cMat4Mul(e1, term))
      out[rho] = { re: out[rho]!.re + sign * tr.re, im: out[rho]!.im + sign * tr.im }
    }
    return out
  }

  const evalFieldAndF = (
    x: readonly [number, number, number, number, number],
  ): { readonly a: CMat4[]; readonly f: CMat4[][] } => {
    const fl = evalSmooth5DField(gens, x, L)
    const fG: CMat4[][] = Array.from({ length: 5 }, (_, mu) =>
      Array.from({ length: 5 }, (_, nu) =>
        cMat4Add(cMat4Sub(fl.dAMat[mu]![nu]!, fl.dAMat[nu]![mu]!), cMat4Comm(fl.aMat[mu]!, fl.aMat[nu]!)),
      ),
    )
    return { a: fl.aMat, f: fG }
  }

  const testVariationAtX0 = (
    evalEta: (x: readonly [number, number, number, number, number]) => {
      readonly eta: CMat4[]
      readonly dEta: CMat4[][]
    },
  ): {
    readonly eulerLagrangeValue: ComplexNumber
    readonly expected3TrEtaFF: ComplexNumber
    readonly errorAbs: number
  } => {
    const { eta: eta0, dEta: dEta0 } = evalEta(x0)
    // Linearized delta F_{mu nu} = d_mu eta_nu - d_nu eta_mu + [A_mu, eta_nu] + [eta_mu, A_nu]
    const dF0: CMat4[][] = Array.from({ length: 5 }, (_, mu) =>
      Array.from({ length: 5 }, (_, nu) =>
        cMat4Add(
          cMat4Sub(dEta0[mu]![nu]!, dEta0[nu]![mu]!),
          cMat4Add(cMat4Comm(fld.aMat[mu]!, eta0[nu]!), cMat4Comm(eta0[mu]!, fld.aMat[nu]!)),
        ),
      ),
    )

    // Exact linearized delta Q_5(x0) using product rule (zero eps finite-difference error!)
    let dQ5Re = 0
    let dQ5Im = 0
    for (const { p, sign } of PERMS_5) {
      const a0 = fld.aMat[p[0]]!
      const a1 = fld.aMat[p[1]]!
      const a2 = fld.aMat[p[2]]!
      const a3 = fld.aMat[p[3]]!
      const a4 = fld.aMat[p[4]]!
      const e0 = eta0[p[0]]!
      const e1 = eta0[p[1]]!
      const e2 = eta0[p[2]]!
      const e3 = eta0[p[3]]!
      const e4 = eta0[p[4]]!
      const f12 = fMat[p[1]]![p[2]]!
      const f34 = fMat[p[3]]![p[4]]!
      const df12 = dF0[p[1]]![p[2]]!
      const df34 = dF0[p[3]]![p[4]]!

      // delta(A F F) = e0 F12 F34 + a0 dF12 F34 + a0 F12 dF34
      const t1 = cMat4Trace(
        cMat4Add(
          cMat4Mul(e0, cMat4Mul(f12, f34)),
          cMat4Add(cMat4Mul(a0, cMat4Mul(df12, f34)), cMat4Mul(a0, cMat4Mul(f12, df34))),
        ),
      )
      // delta(A^3 F) = (e0 a1 a2 + a0 e1 a2 + a0 a1 e2) F34 + a0 a1 a2 dF34
      const a012 = cMat4Mul(a0, cMat4Mul(a1, a2))
      const dA012 = cMat4Add(
        cMat4Mul(e0, cMat4Mul(a1, a2)),
        cMat4Add(cMat4Mul(a0, cMat4Mul(e1, a2)), cMat4Mul(a0, cMat4Mul(a1, e2))),
      )
      const t2 = cMat4Trace(cMat4Add(cMat4Mul(dA012, f34), cMat4Mul(a012, df34)))
      // delta(A^5) = 5 cyclic -> compute all 5 terms explicitly
      const a34 = cMat4Mul(a3, a4)
      const dA34 = cMat4Add(cMat4Mul(e3, a4), cMat4Mul(a3, e4))
      const t3 = cMat4Trace(cMat4Add(cMat4Mul(dA012, a34), cMat4Mul(a012, dA34)))

      dQ5Re += sign * (0.25 * t1.re - 0.25 * t2.re + 0.1 * t3.re)
      dQ5Im += sign * (0.25 * t1.im - 0.25 * t2.im + 0.1 * t3.im)
    }

    // Divergence d_rho B^rho(eta, A) via 4th-order Richardson central difference (error ~ h^4 ~ 10^-15!)
    const hDiv = 1e-3
    let divBRe = 0
    let divBIm = 0
    for (let rho = 0; rho < 5; rho += 1) {
      const shiftX = (delta: number): [number, number, number, number, number] => {
        const out: [number, number, number, number, number] = [x0[0], x0[1], x0[2], x0[3], x0[4]]
        out[rho] = out[rho]! + delta
        return out
      }
      const bAt = (delta: number): ComplexNumber => {
        const xs = shiftX(delta)
        const { a, f } = evalFieldAndF(xs)
        const { eta } = evalEta(xs)
        return evalBoundary4FormVector(eta, a, f)[rho]!
      }
      const bm2 = bAt(-2 * hDiv)
      const bm1 = bAt(-hDiv)
      const bp1 = bAt(hDiv)
      const bp2 = bAt(2 * hDiv)
      divBRe += (bm2.re - 8 * bm1.re + 8 * bp1.re - bp2.re) / (12 * hDiv)
      divBIm += (bm2.im - 8 * bm1.im + 8 * bp1.im - bp2.im) / (12 * hDiv)
    }

    const eulerLagrangeValue: ComplexNumber = { re: dQ5Re - divBRe, im: dQ5Im - divBIm }

    // Expected exact Lovelock bulk variation: 3 Tr(eta ^ F ^ F) = (3/4) sum_{perm} sgn(p) Tr(eta_{p0} F_{p1 p2} F_{p3 p4})
    let expRe = 0
    let expIm = 0
    for (const { p, sign } of PERMS_5) {
      const tr = cMat4Trace(cMat4Mul(eta0[p[0]]!, cMat4Mul(fMat[p[1]]![p[2]]!, fMat[p[3]]![p[4]]!)))
      expRe += sign * 0.75 * tr.re
      expIm += sign * 0.75 * tr.im
    }
    const expected3TrEtaFF: ComplexNumber = { re: expRe, im: expIm }
    return {
      eulerLagrangeValue,
      expected3TrEtaFF,
      errorAbs: cAbs(cSub(eulerLagrangeValue, expected3TrEtaFF)),
    }
  }

  // (a) Test variation with respect to frame field delta e_mu^E (verifies delta L / delta e^E ~ eps F ^ F)
  const varFrame = testVariationAtX0((x) => {
    const k = [0.5, 0.7, 0.4, 0.6, 0.3] as const
    const eta: CMat4[] = []
    const dEta: CMat4[][] = Array.from({ length: 5 }, () => [])
    for (let mu = 0; mu < 5; mu += 1) {
      let m = cMat4Zero()
      const dm: ComplexNumber[][][] = Array.from({ length: 5 }, () => cMat4Zero())
      for (let a = 0; a < 5; a += 1) {
        const ph = k[0] * x[0] + k[1] * x[1] + k[2] * x[2] + k[3] * x[3] + k[4] * x[4] + 0.41 * mu + 0.67 * a
        const val = 0.3 * Math.sin(ph)
        const dval = 0.3 * Math.cos(ph)
        m = cMat4Add(m, cMat4Scale(gens.pMat[a]!, val / L))
        for (let lam = 0; lam < 5; lam += 1) {
          dm[lam] = cMat4Add(dm[lam]!, cMat4Scale(gens.pMat[a]!, (dval * k[lam]!) / L))
        }
      }
      eta.push(m)
      for (let lam = 0; lam < 5; lam += 1) dEta[lam]!.push(dm[lam]!)
    }
    return { eta, dEta }
  })

  // Also check directly that 3 Tr(delta e/L ^ F ^ F) === (3 i / (8 L)) eps_{ABCDE} delta e^E ^ F^{AB} ^ F^{CD}!
  let frameComponentFormulaErr = 0
  {
    const k = [0.5, 0.7, 0.4, 0.6, 0.3] as const
    const deComp: number[][] = Array.from({ length: 5 }, (_, mu) =>
      Array.from({ length: 5 }, (_, a) => {
        const ph = k[0] * x0[0] + k[1] * x0[1] + k[2] * x0[2] + k[3] * x0[3] + k[4] * x0[4] + 0.41 * mu + 0.67 * a
        return 0.3 * Math.sin(ph)
      }),
    )
    // Compute (3 i / (8 L)) * (1/4) sum_{perm p} sgn(p) sum_{perm q} sgn(q) de_{p0}^{q4} F_{p1 p2}^{q0 q1} F_{p3 p4}^{q2 q3}
    // Wait: F = (1/2) F^{AB} J_{AB}, J_{AB} = (1/2) G_A G_B, so Tr(P_E J_{AB} J_{CD}) = (1/8) Tr(G_E G_A G_B G_C G_D) = (i/2) eps_{EABCD} = (i/2) eps_{ABCDE}!
    // And sum_{A,B} (1/2) F^{AB} J_{AB} -> (1/4) sum_{A,B,C,D} F^{AB} F^{CD} (i/2) eps_{ABCDE} = (i/8) sum_{perm q} sgn(q) F^{q0 q1} F^{q2 q3} (times 4? wait: (1/4)*(i/2) = i/8, sum over all A,B,C,D with eps_{ABCDE} ALREADY sums all 120 perms q!).
    // So 3 Tr((de^E / L) P_E ^ F ^ F) = (3/4) * (1/L) * (i/8) * sum_{p} sgn(p) sum_{q} sgn(q) de_{p0}^{q4} F_{p1 p2}^{q0 q1} F_{p3 p4}^{q2 q3}
    //                                 = (3 i / (32 L)) sum_{p, q} sgn(p) sgn(q) de_{p0}^{q4} F_{p1 p2}^{q0 q1} F_{p3 p4}^{q2 q3}!
    let sumScalar = 0
    for (const { p, sign: sp } of PERMS_5) {
      for (const { p: q, sign: sq } of PERMS_5) {
        sumScalar +=
          sp *
          sq *
          deComp[p[0]]![q[4]]! *
          fCompAB[p[1]]![p[2]]![q[0]]![q[1]]! *
          fCompAB[p[3]]![p[4]]![q[2]]![q[3]]!
      }
    }
    const compPred: ComplexNumber = { re: 0, im: (3 / (32 * L)) * sumScalar }
    frameComponentFormulaErr = cAbs(cSub(varFrame.expected3TrEtaFF, compPred))
  }
  const eulerLagrangeDeltaEVariationMaxError = Math.max(varFrame.errorAbs, frameComponentFormulaErr)

  // (b) Test variation with respect to spin connection delta omega_mu^{AB} (verifies torsion EOM ~ eps F ^ T)
  const varSpin = testVariationAtX0((x) => {
    const k = [0.6, 0.3, 0.5, 0.4, 0.7] as const
    const eta: CMat4[] = []
    const dEta: CMat4[][] = Array.from({ length: 5 }, () => [])
    for (let mu = 0; mu < 5; mu += 1) {
      let m = cMat4Zero()
      const dm: ComplexNumber[][][] = Array.from({ length: 5 }, () => cMat4Zero())
      for (let a = 0; a < 5; a += 1) {
        for (let b = a + 1; b < 5; b += 1) {
          const ph = k[0] * x[0] + k[1] * x[1] + k[2] * x[2] + k[3] * x[3] + k[4] * x[4] + 0.31 * mu + 0.53 * a + 0.79 * b
          const val = 0.25 * Math.cos(ph)
          const dval = -0.25 * Math.sin(ph)
          m = cMat4Add(m, cMat4Scale(gens.jMat[a]![b]!, val))
          for (let lam = 0; lam < 5; lam += 1) {
            dm[lam] = cMat4Add(dm[lam]!, cMat4Scale(gens.jMat[a]![b]!, dval * k[lam]!))
          }
        }
      }
      eta.push(m)
      for (let lam = 0; lam < 5; lam += 1) dEta[lam]!.push(dm[lam]!)
    }
    return { eta, dEta }
  })

  // Also check 3 Tr(delta omega ^ F ^ F) === (3 i / (16 L)) sum_{p,q} sgn(p) sgn(q) dOmega_{p0}^{q0 q1} F_{p1 p2}^{q2 q3} T_{p3 p4}^{q4}
  let spinComponentFormulaErr = 0
  {
    const k = [0.6, 0.3, 0.5, 0.4, 0.7] as const
    const domComp: number[][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => new Array<number>(5).fill(0)),
    )
    for (let mu = 0; mu < 5; mu += 1) {
      for (let a = 0; a < 5; a += 1) {
        for (let b = a + 1; b < 5; b += 1) {
          const ph = k[0] * x0[0] + k[1] * x0[1] + k[2] * x0[2] + k[3] * x0[3] + k[4] * x0[4] + 0.31 * mu + 0.53 * a + 0.79 * b
          const val = 0.25 * Math.cos(ph)
          domComp[mu]![a]![b] = val
          domComp[mu]![b]![a] = -val
        }
      }
    }
    let sumScalar = 0
    for (const { p, sign: sp } of PERMS_5) {
      for (const { p: q, sign: sq } of PERMS_5) {
        sumScalar +=
          sp *
          sq *
          domComp[p[0]]![q[0]]![q[1]]! *
          fCompAB[p[1]]![p[2]]![q[2]]![q[3]]! *
          tComp[p[3]]![p[4]]![q[4]]!
      }
    }
    // Two orderings of (F_J, F_P) inside F^2 give factor 2 * (3 i / (32 L)) = 3 i / (16 L)
    const compPred: ComplexNumber = { re: 0, im: (3 / (16 * L)) * sumScalar }
    spinComponentFormulaErr = cAbs(cSub(varSpin.expected3TrEtaFF, compPred))
  }
  const eulerLagrangeDeltaOmegaVariationMaxError = Math.max(varSpin.errorAbs, spinComponentFormulaErr)

  // (c) Exact off-shell SO(4, 2) gauge invariance: delta_xi Q_5(A) = d_rho [ 3 Tr(xi F^2)^rho + B^rho(D xi, A) ]!
  // Let's build a smooth su(2, 2)-valued gauge parameter xi(x) mixing BOTH Lorentz J_{AB} and AdS translations P_A!
  const evalXiAndDXi = (
    x: readonly [number, number, number, number, number],
  ): { readonly xi: CMat4; readonly dXi: CMat4[] } => {
    const k = [0.43, 0.57, 0.39, 0.61, 0.49] as const
    let xi = cMat4Zero()
    const dXi: ComplexNumber[][][] = Array.from({ length: 5 }, () => cMat4Zero())
    for (let idx = 0; idx < all15.length; idx += 1) {
      const g = all15[idx]!
      const ph = k[0] * x[0] + k[1] * x[1] + k[2] * x[2] + k[3] * x[3] + k[4] * x[4] + 0.37 * (idx + 1)
      const val = 0.19 * Math.sin(ph)
      const dval = 0.19 * Math.cos(ph)
      xi = cMat4Add(xi, cMat4Scale(g.mat, val))
      for (let lam = 0; lam < 5; lam += 1) {
        dXi[lam] = cMat4Add(dXi[lam]!, cMat4Scale(g.mat, dval * k[lam]!))
      }
    }
    return { xi, dXi }
  }

  // Evaluate exact delta_xi Q_5(x0) minus d_rho [ (3/4) eps^{rho mu nu sig tau} Tr(xi F_{mu nu} F_{sig tau}) + B^rho(D xi, A) ]!
  const evalGaugeBoundaryVector = (x: readonly [number, number, number, number, number]): ComplexNumber[] => {
    const { a, f } = evalFieldAndF(x)
    const { xi, dXi } = evalXiAndDXi(x)
    const dCovXi: CMat4[] = Array.from({ length: 5 }, (_, mu) => cMat4Add(dXi[mu]!, cMat4Comm(a[mu]!, xi)))
    const bVar = evalBoundary4FormVector(dCovXi, a, f)
    const out: ComplexNumber[] = bVar.map((z) => ({ re: z.re, im: z.im }))
    for (const { p, sign } of PERMS_5) {
      const rho = p[0]
      const tr = cMat4Trace(cMat4Mul(xi, cMat4Mul(f[p[1]]![p[2]]!, f[p[3]]![p[4]]!)))
      out[rho] = { re: out[rho]!.re + sign * 0.75 * tr.re, im: out[rho]!.im + sign * 0.75 * tr.im }
    }
    return out
  }

  // Exact analytic linearized delta_xi Q_5(x0) for eta_mu = D_mu xi = d_mu xi + [A_mu, xi]
  const evalXiFull = (
    x: readonly [number, number, number, number, number],
  ): { readonly xi: CMat4; readonly dXi: CMat4[]; readonly d2Xi: CMat4[][] } => {
    const k = [0.43, 0.57, 0.39, 0.61, 0.49] as const
    let xi = cMat4Zero()
    const dXi: ComplexNumber[][][] = Array.from({ length: 5 }, () => cMat4Zero())
    const d2Xi: ComplexNumber[][][][] = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => cMat4Zero()),
    )
    for (let idx = 0; idx < all15.length; idx += 1) {
      const g = all15[idx]!
      const ph = k[0] * x[0] + k[1] * x[1] + k[2] * x[2] + k[3] * x[3] + k[4] * x[4] + 0.37 * (idx + 1)
      const val = 0.19 * Math.sin(ph)
      const dval = 0.19 * Math.cos(ph)
      xi = cMat4Add(xi, cMat4Scale(g.mat, val))
      for (let lam = 0; lam < 5; lam += 1) {
        dXi[lam] = cMat4Add(dXi[lam]!, cMat4Scale(g.mat, dval * k[lam]!))
        for (let rho = 0; rho < 5; rho += 1) {
          d2Xi[lam]![rho] = cMat4Add(d2Xi[lam]![rho]!, cMat4Scale(g.mat, -val * k[lam]! * k[rho]!))
        }
      }
    }
    return { xi, dXi, d2Xi }
  }

  const xi0Full = evalXiFull(x0)
  const etaGauge0: CMat4[] = Array.from({ length: 5 }, (_, mu) =>
    cMat4Add(xi0Full.dXi[mu]!, cMat4Comm(fld.aMat[mu]!, xi0Full.xi)),
  )
  const dEtaGauge0: CMat4[][] = Array.from({ length: 5 }, (_, lam) =>
    Array.from({ length: 5 }, (_, mu) =>
      cMat4Add(
        xi0Full.d2Xi[lam]![mu]!,
        cMat4Add(
          cMat4Comm(fld.dAMat[lam]![mu]!, xi0Full.xi),
          cMat4Comm(fld.aMat[mu]!, xi0Full.dXi[lam]!),
        ),
      ),
    ),
  )
  const dFGauge0: CMat4[][] = Array.from({ length: 5 }, (_, mu) =>
    Array.from({ length: 5 }, (_, nu) =>
      cMat4Add(
        cMat4Sub(dEtaGauge0[mu]![nu]!, dEtaGauge0[nu]![mu]!),
        cMat4Add(cMat4Comm(fld.aMat[mu]!, etaGauge0[nu]!), cMat4Comm(etaGauge0[mu]!, fld.aMat[nu]!)),
      ),
    ),
  )
  let deltaXiQ5Re = 0
  let deltaXiQ5Im = 0
  for (const { p, sign } of PERMS_5) {
    const a0 = fld.aMat[p[0]]!
    const a1 = fld.aMat[p[1]]!
    const a2 = fld.aMat[p[2]]!
    const a3 = fld.aMat[p[3]]!
    const a4 = fld.aMat[p[4]]!
    const e0 = etaGauge0[p[0]]!
    const e1 = etaGauge0[p[1]]!
    const e2 = etaGauge0[p[2]]!
    const e3 = etaGauge0[p[3]]!
    const e4 = etaGauge0[p[4]]!
    const f12 = fMat[p[1]]![p[2]]!
    const f34 = fMat[p[3]]![p[4]]!
    const df12 = dFGauge0[p[1]]![p[2]]!
    const df34 = dFGauge0[p[3]]![p[4]]!
    const t1 = cMat4Trace(
      cMat4Add(
        cMat4Mul(e0, cMat4Mul(f12, f34)),
        cMat4Add(cMat4Mul(a0, cMat4Mul(df12, f34)), cMat4Mul(a0, cMat4Mul(f12, df34))),
      ),
    )
    const a012 = cMat4Mul(a0, cMat4Mul(a1, a2))
    const dA012 = cMat4Add(
      cMat4Mul(e0, cMat4Mul(a1, a2)),
      cMat4Add(cMat4Mul(a0, cMat4Mul(e1, a2)), cMat4Mul(a0, cMat4Mul(a1, e2))),
    )
    const t2 = cMat4Trace(cMat4Add(cMat4Mul(dA012, f34), cMat4Mul(a012, df34)))
    const a34 = cMat4Mul(a3, a4)
    const dA34 = cMat4Add(cMat4Mul(e3, a4), cMat4Mul(a3, e4))
    const t3 = cMat4Trace(cMat4Add(cMat4Mul(dA012, a34), cMat4Mul(a012, dA34)))
    deltaXiQ5Re += sign * (0.25 * t1.re - 0.25 * t2.re + 0.1 * t3.re)
    deltaXiQ5Im += sign * (0.25 * t1.im - 0.25 * t2.im + 0.1 * t3.im)
  }
  const deltaXiQ5: ComplexNumber = { re: deltaXiQ5Re, im: deltaXiQ5Im }

  let divGaugeBRe = 0
  let divGaugeBIm = 0
  const hDivG = 1e-3
  for (let rho = 0; rho < 5; rho += 1) {
    const shiftX = (delta: number): [number, number, number, number, number] => {
      const out: [number, number, number, number, number] = [x0[0], x0[1], x0[2], x0[3], x0[4]]
      out[rho] = out[rho]! + delta
      return out
    }
    const bm2 = evalGaugeBoundaryVector(shiftX(-2 * hDivG))[rho]!
    const bm1 = evalGaugeBoundaryVector(shiftX(-hDivG))[rho]!
    const bp1 = evalGaugeBoundaryVector(shiftX(hDivG))[rho]!
    const bp2 = evalGaugeBoundaryVector(shiftX(2 * hDivG))[rho]!
    divGaugeBRe += (bm2.re - 8 * bm1.re + 8 * bp1.re - bp2.re) / (12 * hDivG)
    divGaugeBIm += (bm2.im - 8 * bm1.im + 8 * bp1.im - bp2.im) / (12 * hDivG)
  }
  const offShellGaugeVariationMinusTotalDivMaxError = cAbs(
    cSub(deltaXiQ5, { re: divGaugeBRe, im: divGaugeBIm }),
  )

  // 6. Verify Lovelock Gauss-Bonnet exact cancellation of >2nd-order derivatives (zero Ostrogradsky ghosts!)
  // On a 5D FRW-like / diagonal metric g = diag(-1, a_1(t)^2, a_2(t)^2, a_3(t)^2, a_4(t)^2):
  // Let H_i = a_i'/a_i, K_i = a_i''/a_i = H_i' + H_i^2.
  // The Gauss-Bonnet density sqrt(-g) G = (prod a_i) * [ 8 sum_{i<j<k<l} H_i H_j H_k H_l (actually check exact!) ]
  // Specifically, for diagonal metric g_{00}=-1, g_{ii}=a_i(t)^2 (i=1..4):
  //   R_{0i0i} = -a_i a_i'' -> R^{0i}_{0i} = K_i
  //   R_{ijij} = a_i a_i' a_j a_j' -> R^{ij}_{ij} = H_i H_j  (i != j)
  //   Exact Lovelock 2nd density: G = 24 sum_{i<j<k<l} R^{ij}_{ij} R^{kl}_{kl} + ...
  //   For 4 spatial axes (1,2,3,4):
  //     R = 2 sum_i K_i + 2 sum_{i<j} H_i H_j
  //     R_{00} = -sum_i K_i, R_{ii}/a_i^2 = K_i + H_i sum_{j != i} H_j
  //     G = 8 sum_{i != j != k} K_i H_j H_k (3 ordered pairs -> 8 sum_i K_i sum_{j<k, !=i} H_j H_k) + 24 H_1 H_2 H_3 H_4!
  //   Check sqrt(-g) G = (a_1 a_2 a_3 a_4) G = 8 sum_i a_i'' (sum_{j<k, !=i} a_j' a_k' a_l) + 24 a_1' a_2' a_3' a_4'!
  //   HOLD ON! Look at d/dt [ 8 sum_{i<j<k} a_i' a_j' a_k' a_l ] (where l is the 4th index):
  //     d/dt [ 8 (a_1' a_2' a_3' a_4 + a_1' a_2' a_4' a_3 + a_1' a_3' a_4' a_2 + a_2' a_3' a_4' a_1) ]
  //     = 8 sum_i a_i'' (sum_{j<k, !=i} a_j' a_k' a_l) + 8 * 4 * a_1' a_2' a_3' a_4'
  //     = sqrt(-g) G + 8 a_1' a_2' a_3' a_4'!!
  //   THEREFORE sqrt(-g) G = -8 a_1' a_2' a_3' a_4' + d/dt [ total time derivative ]!!
  //   ALL SECOND DERIVATIVES a_i'' DROP INTO A TOTAL DERIVATIVE, SO THE EULER-LAGRANGE EQUATION
  //   HAS STRICTLY <= 2ND-ORDER DERIVATIVES (ZERO a_i''' AND ZERO a_i'''' -> ZERO OSTROGRADSKY GHOSTS!)!
  //   Verify this exact identity numerically on arbitrary non-trivial functions a_1(t)..a_4(t)!
  const evalA = (t: number): readonly [number, number, number, number] => [
    1.2 + 0.3 * Math.sin(0.9 * t + 0.1),
    1.1 + 0.25 * Math.cos(1.1 * t + 0.4),
    1.3 + 0.2 * Math.sin(0.7 * t + 0.8),
    1.15 + 0.28 * Math.cos(1.3 * t + 0.2),
  ]
  const evalSqrtG_GB = (t: number): { readonly sqrtG_GB: number; readonly exactFirstOrderPlusDiv: number } => {
    const h = 1e-4
    const a0 = evalA(t)
    const ap = evalA(t + h)
    const am = evalA(t - h)
    const da = [0, 1, 2, 3].map((i) => (ap[i]! - am[i]!) / (2 * h))
    const d2a = [0, 1, 2, 3].map((i) => (ap[i]! - 2 * a0[i]! + am[i]!) / (h * h))
    const H = [0, 1, 2, 3].map((i) => da[i]! / a0[i]!)
    const K = [0, 1, 2, 3].map((i) => d2a[i]! / a0[i]!)
    // Compute R, R_{mu nu} R^{mu nu}, R_{mu nu rho sig} R^{mu nu rho sig} directly from curvature tensor!
    let R = 0
    for (let i = 0; i < 4; i += 1) R += 2 * K[i]!
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) R += 2 * H[i]! * H[j]!
    }
    const r00 = -(K[0]! + K[1]! + K[2]! + K[3]!)
    let ricSq = r00 * r00 // g^{00} g^{00} R_{00}^2 = (+1) r00^2
    for (let i = 0; i < 4; i += 1) {
      let sumOtherH = 0
      for (let j = 0; j < 4; j += 1) {
        if (j !== i) sumOtherH += H[j]!
      }
      const rii = K[i]! + H[i]! * sumOtherH
      ricSq += rii * rii
    }
    let riemSq = 0
    for (let i = 0; i < 4; i += 1) riemSq += 4 * K[i]! * K[i]! // 4 index permutations of (0,i,0,i)
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) riemSq += 4 * (H[i]! * H[j]!) ** 2
    }
    const gb = riemSq - 4 * ricSq + R * R
    const sqrtG = a0[0] * a0[1] * a0[2] * a0[3]
    const sqrtG_GB = sqrtG * gb

    // Compare against -8 a1' a2' a3' a4' + d/dt [ 8 sum_{l} a_l prod_{i!=l} a_i' ]
    const boundaryF = (tau: number): number => {
      const aa = evalA(tau)
      const aap = evalA(tau + h)
      const aam = evalA(tau - h)
      const d = [0, 1, 2, 3].map((i) => (aap[i]! - aam[i]!) / (2 * h))
      return (
        8 *
        (d[1]! * d[2]! * d[3]! * aa[0] +
          d[0]! * d[2]! * d[3]! * aa[1] +
          d[0]! * d[1]! * d[3]! * aa[2] +
          d[0]! * d[1]! * d[2]! * aa[3])
      )
    }
    const dBoundaryDt = (boundaryF(t + h) - boundaryF(t - h)) / (2 * h)
    const exactFirstOrderPlusDiv = -8 * da[0]! * da[1]! * da[2]! * da[3]! + dBoundaryDt
    return { sqrtG_GB, exactFirstOrderPlusDiv }
  }
  let gaussBonnetThirdDerivativeCancellationMaxError = 0
  for (const tTest of [0.2, 0.7, 1.4]) {
    const res = evalSqrtG_GB(tTest)
    gaussBonnetThirdDerivativeCancellationMaxError = Math.max(
      gaussBonnetThirdDerivativeCancellationMaxError,
      Math.abs(res.sqrtG_GB - res.exactFirstOrderPlusDiv),
    )
  }

  // 7. Extract alpha_GB and Lambda_bare DIRECTLY from the numerical delta_e Q_5 constant-curvature
  //    variation V(kappa) = Im(3 Tr((delta e / L) ^ F(kappa) ^ F(kappa))) using the 4x4 su(2,2) matrices!
  //    On constant curvature R^{AB} = kappa e^A ^ e^B (with orthonormal frame e_mu^A = delta_mu^A and zero torsion):
  //      F_{mu nu}(kappa) = (kappa + 1 / L^2) * 2 J_{mu nu} (for mu < nu, since e_mu^A e_nu^B - e_nu^A e_mu^B = 1 on (A,B)=(mu,nu))
  //    Wait: using the exact component assembly F_{mu nu}(kappa) = sum_{A<B} (kappa + 1/L^2)(e_mu^A e_nu^B - e_nu^A e_mu^B) J_{AB}:
  //    Evaluating V(kappa) = Im((3/4) sum_{perm p} sgn(p) Tr((e_{p0}/L) F_{p1 p2}(kappa) F_{p3 p4}(kappa)))
  //    at kappa in {-1, 0, 1} extracts c_2 kappa^2 + c_1 kappa + c_0 proportional to 12 alpha_GB kappa^2 + 6 kappa - Lambda_bare:
  //      alpha_GB_extracted = c_2 / (2 c_1),  Lambda_bare_extracted = -6 c_0 / c_1,
  //      and c_kin(AdS_5) = V'(-1 / L^2) / c_1!
  const evalConstCurvDeltaEQ5 = (kappa: number): number => {
    const etaFrame: CMat4[] = Array.from({ length: 5 }, (_, mu) => cMat4Scale(gens.pMat[mu]!, 1 / L))
    const fConst: CMat4[][] = Array.from({ length: 5 }, (_, mu) =>
      Array.from({ length: 5 }, (_, nu) => {
        if (mu === nu) return cMat4Zero()
        const coeff = kappa + 1 / (L * L)
        return mu < nu ? cMat4Scale(gens.jMat[mu]![nu]!, coeff) : cMat4Scale(gens.jMat[nu]![mu]!, -coeff)
      }),
    )
    let imSum = 0
    for (const { p, sign } of PERMS_5) {
      const tr = cMat4Trace(
        cMat4Mul(etaFrame[p[0]]!, cMat4Mul(fConst[p[1]]![p[2]]!, fConst[p[3]]![p[4]]!)),
      )
      imSum += sign * 0.75 * tr.im
    }
    return imSum
  }
  const vNeg1 = evalConstCurvDeltaEQ5(-1)
  const vZero = evalConstCurvDeltaEQ5(0)
  const vPos1 = evalConstCurvDeltaEQ5(1)
  const c0Poly = vZero
  const c1Poly = 0.5 * (vPos1 - vNeg1)
  const c2Poly = 0.5 * (vPos1 - 2 * vZero + vNeg1)

  const alphaGbExactValue = c2Poly / (2 * c1Poly)
  const bareChernSimonsLambdaBare = (-6 * c0Poly) / c1Poly
  const alphaGbFormulaL2Over4Error = Math.abs(alphaGbExactValue - (L * L) / 4)
  const bareLambdaFormulaMinus3OverL2Error = Math.abs(bareChernSimonsLambdaBare - (-3 / (L * L)))
  const ads5VacuumEffectiveLambda5 = -6 / (L * L)

  // Extract linearized kinetic prefactor around AdS_5 (kappa = -1 / L^2) directly from dV/dkappa / c1Poly:
  const hKap = 1e-4
  const kappaAds5 = -1 / (L * L)
  const linearizedKineticFactorAtCsPoint =
    (evalConstCurvDeltaEQ5(kappaAds5 + hKap) - evalConstCurvDeltaEQ5(kappaAds5 - hKap)) /
    (2 * hKap * c1Poly)
  const linearizedKineticFactorAtHalfCsPoint = 1 - (4 * (alphaGbExactValue / 2)) / (L * L)
  const linearizedKineticFactorAtPureEh = 1

  return {
    adsRadiusL: L,
    generatorCount: all15.length,
    cliffordAnticommutatorMaxError,
    su22HermiticityMaxError,
    su22TracelessMaxError,
    so42CommutatorMaxError,
    gamma5TracePfaffianMaxError,
    curvatureSplittingMaxError,
    curvatureRiemannNorm: Math.sqrt(rNormSq),
    curvatureTorsionNorm: Math.sqrt(tNormSq),
    offShellBianchiMaxError,
    chernSimonsLovelockMatch: {
      alphaGbExactValue,
      alphaGbFormulaL2Over4Error,
      ads5VacuumEffectiveLambda5,
      bareChernSimonsLambdaBare,
      bareLambdaFormulaMinus3OverL2Error,
      eulerLagrangeDeltaEVariationMaxError,
      eulerLagrangeDeltaOmegaVariationMaxError,
      offShellGaugeVariationMinusTotalDivMaxError,
      gaussBonnetThirdDerivativeCancellationMaxError,
    },
    ads5DegeneracyWallAudit: {
      linearizedKineticFactorAtCsPoint,
      linearizedKineticFactorAtHalfCsPoint,
      linearizedKineticFactorAtPureEh,
      csAdS5DoubleZeroVerified: Math.abs(linearizedKineticFactorAtCsPoint) < 1e-12,
      ghostFreeWindowAlphaGbUpperBound: (L * L) / 4,
    },
  }
}

// =================================================================================================
// MASTER LAB ENTRYPOINT
// =================================================================================================

export interface RadiativeLorentzAndDiscreteBianchiLabReport {
  readonly test1RadiativeLorentz: Test1RadiativeLorentzReport
  readonly test2ReggeBianchi: Test2ReggeBianchiReport
  readonly test3So42ChernSimons: Test3So42ChernSimonsReport
}

export function runRadiativeLorentzAndDiscreteBianchiLab(): RadiativeLorentzAndDiscreteBianchiLabReport {
  const test1RadiativeLorentz = runTest1RadiativeLorentzProtection()
  const test2ReggeBianchi = runTest2FiniteA0ReggeAndBianchi()
  const test3So42ChernSimons = runTest3So42ChernSimonsGravity()
  return {
    test1RadiativeLorentz,
    test2ReggeBianchi,
    test3So42ChernSimons,
  }
}
