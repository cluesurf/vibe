// CANONICAL MINIMAL LINK-BEARING BASE U_* (Proposal 008 / 015)
//
// Strictly deterministic (zero PRNG calls), zero external imports, strict TypeScript.
// Coexists side-by-side with the preserved 0-link historical baseline U_0 (`code/rule/bare-beat.ts`),
// which stays 100% untouched to permanently document the proved 0-link obstructions.
//
// Provides:
//   1. Exact BigInt cyclotomic ring Z[zeta_9][1/6] (mod z^6 + z^3 + 1 = 0), exact finite-gate
//      W_2 = <X_3, Z_3, V_H, T_3> subset SU(3) color-link generators, and exact 2T = SL(2, 3)
//      spinor-sign link fiber {+1, -1} resolving the proved 0-link 3^k odd spinor obstruction.
//   2. Exact BigInt Z[zeta_9][1/6] canonical link-bearing finite-pocket beat U_* on ordered
//      multi-particle tensor states H_1^{\otimes N}: exact reversibility (0n drift), exact unitarity
//      ||U_* psi||^2 = 1 on ALL multi-particle states including identical-species pairs, exact V1
//      quiescent vacuum fixed point U_*|V1> = |V1>, exact local W_2 x Z(2T) = W_2 x Z_2 gauge
//      covariance [G_x, U_*] = 0 (3 on tone +1, 3-bar on tone -1, spin-plus-color plaquette
//      holonomy), exact 4-cycle translation covariance, exact C, P, T, CP, CPT symmetries in the
//      symmetric core (Phi_odd = 0), and exact T, CP, CPT with controlled C and P breaking when
//      Phi_odd != 0. (Full 24-element non-Abelian 2T = SL(2, 3) SU(2) spinor covariance is
//      verified in the complex octahedral U_* verifier.)
//   3. Exact f64 octahedral (V=6, E=12, F=8) covariant gauge checks for Delta(27) x 2T, W_2 x 2T,
//      LPS(S_5) x 2T, and LPS(S_13) x 2T vs broken-link negative control, harmonized (beta / 3)
//      analytic Delta(27) character expansion, and exact un-truncated {3,4,3,4} B_2 + geodesic-ray
//      0-link bare-U_0 negative control matching bare-beat.ts (slot-preserving stream, c(2) = 0.75,
//      exact unitarity norm = 1.0, late-time dispersion over t = 0..40).
//   4. Reduced-channel cold-vacuum flux-loop nucleation on the exact 27-state Gauss-invariant
//      (div E = 0 mod 3) tetrahedral Z_3 closed-loop gauge sector coupled unitarily via a
//      V1-preserving active-sector magnetic operator and resonant L = 3 loop injector to boundary
//      energy injection and an open radiative wake ladder (R_open = 96, t = 0..120, P_loop(0) = 0,
//      U_*|V1> = |V1> exact at T = 0, energetic barrier below E_thr = 3 alpha sigma_E, sustained
//      loop lock-in above E_thr with zero external QEC, closed-cavity reflection control,
//      unconfined alpha = 0 controls at both E_in = 6.0 and band-matched E_in = omega_rad = 2.0,
//      and exact 27-state Arrhenius thermal-quench nucleation + cold-quench survival).
//   5. Effective confining radial flux-string scan + exact Cayley energy-conserving unitary check,
//      matched linear O(p_0^1) sustained C-odd valence cycle vs bare U_0 and Phi_odd = 0 controls,
//      and coupled multi-beat unitary Wilson-loop counterfactual memory separation (Delta P > 0).

export const CLB_R_MAX = 60
export const CLB_N_BEATS = 40
export const CLB_NUC_BEATS = 60
export const CLB_NUC_EXTENDED_BEATS = 120
export const CLB_KAPPA_PORTAL = 0.55
export const CLB_KAPPA_BULK = 1.15
export const CLB_BETA_MIX = 0.45
export const CLB_PHI_ODD = 0.5
export const CLB_SIGMA_E_SU3 = 4 / 3
export const CLB_SIGMA_E_D27 = 1.0
export const CLB_ALPHA_CONFINED = 1.5
export const CLB_NUC_ALPHA = 1.0
export const CLB_NUC_OMEGA_RAD = 2.0
export const CLB_NUC_KAPPA_RAD = 0.7
export const CLB_NUC_G_NUC = 0.35
export const CLB_NUC_G_MAG = 0.14
export const CLB_NUC_R_OPEN = 96
export const CLB_NUC_R_CLOSED = 2

const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)

// =================================================================================================
// 1. EXACT BIGINT CYCLOTOMIC RING Z[zeta_9][1/6], W_2 SUBSET SU(3), AND 2T SPINOR-SIGN LINKS
// =================================================================================================

export type Z9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
export type SpinSign = -1 | 1
export type Tone = -1 | 0 | 1
export type Quat2 = readonly [bigint, bigint, bigint, bigint]

export interface Z9Loc {
  readonly num: Z9
  readonly den: bigint
}

export type Mat3Z9 = readonly [
  readonly [Z9Loc, Z9Loc, Z9Loc],
  readonly [Z9Loc, Z9Loc, Z9Loc],
  readonly [Z9Loc, Z9Loc, Z9Loc],
]

export const Z9_ZERO: Z9 = [0n, 0n, 0n, 0n, 0n, 0n]
export const Z9_ONE: Z9 = [1n, 0n, 0n, 0n, 0n, 0n]
export const Z9_ZETA9: Z9 = [0n, 1n, 0n, 0n, 0n, 0n]
export const Z9_OMEGA: Z9 = [0n, 0n, 0n, 1n, 0n, 0n]
export const Z9_OMEGA2: Z9 = [-1n, 0n, 0n, -1n, 0n, 0n]
export const Z9_ZETA6: Z9 = [1n, 0n, 0n, 1n, 0n, 0n]
export const Z9_ZETA9_INV: Z9 = [0n, 0n, -1n, 0n, 0n, -1n] // zeta_9^8 = conj(zeta_9)
export const Z9_COIN_DIAG: Z9 = [2n, 0n, 0n, 1n, 0n, 0n]
export const Z9_COIN_OFF: Z9 = [0n, 0n, 0n, -1n, 0n, 0n]
export const Z9_TWO_OMEGA_PLUS_ONE: Z9 = [1n, 0n, 0n, 2n, 0n, 0n] // 1 + 2 omega = i sqrt(3)

export function addZ9(a: Z9, b: Z9): Z9 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}

export function subZ9(a: Z9, b: Z9): Z9 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}

export function scaleZ9(k: bigint, a: Z9): Z9 {
  return [k * a[0], k * a[1], k * a[2], k * a[3], k * a[4], k * a[5]]
}

export function conjZ9(a: Z9): Z9 {
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

export function mulZ9(a: Z9, b: Z9): Z9 {
  const p: bigint[] = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 6; j += 1) {
      p[i + j] = p[i + j]! + a[i]! * b[j]!
    }
  }
  return [
    p[0]! - p[6]! + p[9]!,
    p[1]! - p[7]! + p[10]!,
    p[2]! - p[8]!,
    p[3]! - p[6]!,
    p[4]! - p[7]!,
    p[5]! - p[8]!,
  ]
}

export function isZeroZ9(a: Z9): boolean {
  return (
    a[0] === 0n &&
    a[1] === 0n &&
    a[2] === 0n &&
    a[3] === 0n &&
    a[4] === 0n &&
    a[5] === 0n
  )
}

export function eqZ9(a: Z9, b: Z9): boolean {
  return isZeroZ9(subZ9(a, b))
}

export const ZETA6_POWERS: readonly Z9[] = [
  Z9_ONE,
  Z9_ZETA6,
  Z9_OMEGA,
  scaleZ9(-1n, Z9_ONE),
  scaleZ9(-1n, Z9_ZETA6),
  scaleZ9(-1n, Z9_OMEGA),
]

export function reduceZ9Loc(num: Z9, den: bigint): Z9Loc {
  if (isZeroZ9(num)) return { num: Z9_ZERO, den: 1n }
  let n: Z9 = num
  let d = den
  if (d < 0n) {
    d = -d
    n = scaleZ9(-1n, n)
  }
  for (const prime of [2n, 3n]) {
    while (d % prime === 0n && n.every((c) => c % prime === 0n)) {
      d /= prime
      n = [
        n[0] / prime,
        n[1] / prime,
        n[2] / prime,
        n[3] / prime,
        n[4] / prime,
        n[5] / prime,
      ]
    }
  }
  return { num: n, den: d }
}

export const Z9LOC_ZERO: Z9Loc = { num: Z9_ZERO, den: 1n }
export const Z9LOC_ONE: Z9Loc = { num: Z9_ONE, den: 1n }

export function z9Loc(num: Z9, den = 1n): Z9Loc {
  return reduceZ9Loc(num, den)
}

export function addZ9Loc(a: Z9Loc, b: Z9Loc): Z9Loc {
  return reduceZ9Loc(addZ9(scaleZ9(b.den, a.num), scaleZ9(a.den, b.num)), a.den * b.den)
}

export function subZ9Loc(a: Z9Loc, b: Z9Loc): Z9Loc {
  return reduceZ9Loc(subZ9(scaleZ9(b.den, a.num), scaleZ9(a.den, b.num)), a.den * b.den)
}

export function mulZ9Loc(a: Z9Loc, b: Z9Loc): Z9Loc {
  return reduceZ9Loc(mulZ9(a.num, b.num), a.den * b.den)
}

export function conjZ9Loc(a: Z9Loc): Z9Loc {
  return { num: conjZ9(a.num), den: a.den }
}

export function eqZ9Loc(a: Z9Loc, b: Z9Loc): boolean {
  return eqZ9(scaleZ9(b.den, a.num), scaleZ9(a.den, b.num))
}

export const MAT3_Z9_ID: Mat3Z9 = [
  [Z9LOC_ONE, Z9LOC_ZERO, Z9LOC_ZERO],
  [Z9LOC_ZERO, Z9LOC_ONE, Z9LOC_ZERO],
  [Z9LOC_ZERO, Z9LOC_ZERO, Z9LOC_ONE],
]

export function mat3Z9Mul(a: Mat3Z9, b: Mat3Z9): Mat3Z9 {
  const rows: [Z9Loc, Z9Loc, Z9Loc][] = []
  for (let r = 0; r < 3; r += 1) {
    const row: [Z9Loc, Z9Loc, Z9Loc] = [Z9LOC_ZERO, Z9LOC_ZERO, Z9LOC_ZERO]
    for (let c = 0; c < 3; c += 1) {
      let acc = Z9LOC_ZERO
      for (let k = 0; k < 3; k += 1) {
        acc = addZ9Loc(acc, mulZ9Loc(a[r]![k]!, b[k]![c]!))
      }
      row[c] = acc
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

export function mat3Z9Dag(a: Mat3Z9): Mat3Z9 {
  return [
    [conjZ9Loc(a[0][0]), conjZ9Loc(a[1][0]), conjZ9Loc(a[2][0])],
    [conjZ9Loc(a[0][1]), conjZ9Loc(a[1][1]), conjZ9Loc(a[2][1])],
    [conjZ9Loc(a[0][2]), conjZ9Loc(a[1][2]), conjZ9Loc(a[2][2])],
  ]
}

export function mat3Z9Conj(a: Mat3Z9): Mat3Z9 {
  return [
    [conjZ9Loc(a[0][0]), conjZ9Loc(a[0][1]), conjZ9Loc(a[0][2])],
    [conjZ9Loc(a[1][0]), conjZ9Loc(a[1][1]), conjZ9Loc(a[1][2])],
    [conjZ9Loc(a[2][0]), conjZ9Loc(a[2][1]), conjZ9Loc(a[2][2])],
  ]
}

export function mat3Z9Det(a: Mat3Z9): Z9Loc {
  const m0 = mulZ9Loc(
    a[0][0],
    subZ9Loc(mulZ9Loc(a[1][1], a[2][2]), mulZ9Loc(a[1][2], a[2][1])),
  )
  const m1 = mulZ9Loc(
    a[0][1],
    subZ9Loc(mulZ9Loc(a[1][0], a[2][2]), mulZ9Loc(a[1][2], a[2][0])),
  )
  const m2 = mulZ9Loc(
    a[0][2],
    subZ9Loc(mulZ9Loc(a[1][0], a[2][1]), mulZ9Loc(a[1][1], a[2][0])),
  )
  return addZ9Loc(subZ9Loc(m0, m1), m2)
}

export function mat3Z9Trace(a: Mat3Z9): Z9Loc {
  return addZ9Loc(addZ9Loc(a[0][0], a[1][1]), a[2][2])
}

export function mat3Z9Eq(a: Mat3Z9, b: Mat3Z9): boolean {
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      if (!eqZ9Loc(a[r]![c]!, b[r]![c]!)) return false
    }
  }
  return true
}

// Exact W_2 = <Sigma(648), T_3> subset SU(3) generators over Z[zeta_9][1/6]:
//   X_3: cyclic qutrit shift (det = 1, order 3)
//   Z_3: diag(1, omega, omega^2) (det = 1, order 3, Z_3 X_3 = omega X_3 Z_3)
//   V_H: (-(2 omega + 1) / 3) * DFT_3 (det = +1, V_H^dag V_H = I_3, order 4)
//   T_3: diag(1, zeta_9, zeta_9^8) (det = 1, order 9, T_3^3 = Z_3, non-Clifford 3rd level)
export const W2_X3: Mat3Z9 = [
  [Z9LOC_ZERO, Z9LOC_ZERO, Z9LOC_ONE],
  [Z9LOC_ONE, Z9LOC_ZERO, Z9LOC_ZERO],
  [Z9LOC_ZERO, Z9LOC_ONE, Z9LOC_ZERO],
]

export const W2_Z3: Mat3Z9 = [
  [Z9LOC_ONE, Z9LOC_ZERO, Z9LOC_ZERO],
  [Z9LOC_ZERO, z9Loc(Z9_OMEGA), Z9LOC_ZERO],
  [Z9LOC_ZERO, Z9LOC_ZERO, z9Loc(Z9_OMEGA2)],
]

export const W2_T3: Mat3Z9 = [
  [Z9LOC_ONE, Z9LOC_ZERO, Z9LOC_ZERO],
  [Z9LOC_ZERO, z9Loc(Z9_ZETA9), Z9LOC_ZERO],
  [Z9LOC_ZERO, Z9LOC_ZERO, z9Loc(Z9_ZETA9_INV)],
]

const VH_SCALE = z9Loc(scaleZ9(-1n, Z9_TWO_OMEGA_PLUS_ONE), 3n)
const VH_OMEGA = mulZ9Loc(VH_SCALE, z9Loc(Z9_OMEGA))
const VH_OMEGA2 = mulZ9Loc(VH_SCALE, z9Loc(Z9_OMEGA2))

export const W2_VH3: Mat3Z9 = [
  [VH_SCALE, VH_SCALE, VH_SCALE],
  [VH_SCALE, VH_OMEGA, VH_OMEGA2],
  [VH_SCALE, VH_OMEGA2, VH_OMEGA],
]

export const W2_GENERATORS: readonly Mat3Z9[] = [W2_X3, W2_Z3, W2_VH3, W2_T3]

export function z9ToComplex(z: Z9, den = 1n): Complex {
  let re = 0
  let im = 0
  for (let k = 0; k < 6; k += 1) {
    const c = Number(z[k]!)
    if (c === 0) continue
    const ang = (2 * PI * k) / 9
    re += c * Math.cos(ang)
    im += c * Math.sin(ang)
  }
  const invD = 1 / Number(den)
  return { re: re * invD, im: im * invD }
}

export function mat3Z9ToMat3(m: Mat3Z9): Mat3 {
  return [
    [
      z9ToComplex(m[0][0].num, m[0][0].den),
      z9ToComplex(m[0][1].num, m[0][1].den),
      z9ToComplex(m[0][2].num, m[0][2].den),
    ],
    [
      z9ToComplex(m[1][0].num, m[1][0].den),
      z9ToComplex(m[1][1].num, m[1][1].den),
      z9ToComplex(m[1][2].num, m[1][2].den),
    ],
    [
      z9ToComplex(m[2][0].num, m[2][0].den),
      z9ToComplex(m[2][1].num, m[2][1].den),
      z9ToComplex(m[2][2].num, m[2][2].den),
    ],
  ]
}

export interface W2ExactVerification {
  readonly allUnitary: boolean
  readonly allDetOne: boolean
  readonly xzNonCommuting: boolean
  readonly vhT3NonCommuting: boolean
  readonly vhZ3NonCommuting: boolean
  readonly trVhT3Denom: bigint
  readonly trVhT3Num: Z9
  readonly escapesIntegralTrace: boolean
}

export function verifyW2ExactGenerators(): W2ExactVerification {
  let allUnitary = true
  let allDetOne = true
  for (const g of W2_GENERATORS) {
    const gd = mat3Z9Dag(g)
    if (!mat3Z9Eq(mat3Z9Mul(gd, g), MAT3_Z9_ID) || !mat3Z9Eq(mat3Z9Mul(g, gd), MAT3_Z9_ID)) {
      allUnitary = false
    }
    if (!eqZ9Loc(mat3Z9Det(g), Z9LOC_ONE)) {
      allDetOne = false
    }
  }
  const xzNonCommuting = !mat3Z9Eq(mat3Z9Mul(W2_X3, W2_Z3), mat3Z9Mul(W2_Z3, W2_X3))
  const vhT3NonCommuting = !mat3Z9Eq(mat3Z9Mul(W2_VH3, W2_T3), mat3Z9Mul(W2_T3, W2_VH3))
  const vhZ3NonCommuting = !mat3Z9Eq(mat3Z9Mul(W2_VH3, W2_Z3), mat3Z9Mul(W2_Z3, W2_VH3))
  const prod = mat3Z9Mul(W2_VH3, W2_T3)
  const tr = mat3Z9Trace(prod)
  const escapesIntegralTrace = tr.den === 3n && tr.num[0] % 3n !== 0n
  return {
    allUnitary,
    allDetOne,
    xzNonCommuting,
    vhT3NonCommuting,
    vhZ3NonCommuting,
    trVhT3Denom: tr.den,
    trVhT3Num: tr.num,
    escapesIntegralTrace,
  }
}

export interface SpinorSignExactVerification {
  readonly odd3kCheckedMaxK: number
  readonly all3kOddDetNegOne: boolean
  readonly twoTOrder: number
  readonly twoTCentralNegIdDet: bigint
  readonly twoTClosedUnderMul: boolean
  readonly spinSignPlaqGaugeInvAll64: boolean
}

export function verifySpinorSignResolution(): SpinorSignExactVerification {
  const maxK = 12
  let all3kOdd = true
  let pow3 = 1n
  for (let k = 0; k <= maxK; k += 1) {
    if (pow3 % 2n !== 1n) all3kOdd = false
    pow3 *= 3n
  }

  // Build exact 24 doubled Hurwitz units in Z^4 (||2q||^2 = 4)
  const hurwitz: Quat2[] = [
    [2n, 0n, 0n, 0n],
    [-2n, 0n, 0n, 0n],
    [0n, 2n, 0n, 0n],
    [0n, -2n, 0n, 0n],
    [0n, 0n, 2n, 0n],
    [0n, 0n, -2n, 0n],
    [0n, 0n, 0n, 2n],
    [0n, 0n, 0n, -2n],
  ]
  for (const s0 of [-1n, 1n]) {
    for (const s1 of [-1n, 1n]) {
      for (const s2 of [-1n, 1n]) {
        for (const s3 of [-1n, 1n]) {
          hurwitz.push([s0, s1, s2, s3])
        }
      }
    }
  }
  const qKey = (q: Quat2): string => `${q[0]},${q[1]},${q[2]},${q[3]}`
  const hSet = new Set(hurwitz.map(qKey))
  let closed = hSet.size === 24
  for (const a of hurwitz) {
    for (const b of hurwitz) {
      const r0 = a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3]
      const r1 = a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2]
      const r2 = a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1]
      const r3 = a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
      if (r0 % 2n !== 0n || r1 % 2n !== 0n || r2 % 2n !== 0n || r3 % 2n !== 0n) {
        closed = false
      } else if (!hSet.has(qKey([r0 / 2n, r1 / 2n, r2 / 2n, r3 / 2n]))) {
        closed = false
      }
    }
  }

  // Exhaustive check over all 2^6 = 64 assignments of (g0,g1,g2,s0,s1,s2) in {+1,-1}^6
  let plaqGaugeInv = true
  for (let mask = 0; mask < 64; mask += 1) {
    const g0: SpinSign = (mask & 1) !== 0 ? -1 : 1
    const g1: SpinSign = (mask & 2) !== 0 ? -1 : 1
    const g2: SpinSign = (mask & 4) !== 0 ? -1 : 1
    const s0: SpinSign = (mask & 8) !== 0 ? -1 : 1
    const s1: SpinSign = (mask & 16) !== 0 ? -1 : 1
    const s2: SpinSign = (mask & 32) !== 0 ? -1 : 1
    const rawHol = s0 * s1 * s2
    const gaugedHol = g1 * s0 * g0 * (g2 * s1 * g1) * (g0 * s2 * g2)
    if (rawHol !== gaugedHol) plaqGaugeInv = false
  }

  return {
    odd3kCheckedMaxK: maxK,
    all3kOddDetNegOne: all3kOdd,
    twoTOrder: hurwitz.length,
    twoTCentralNegIdDet: 1n,
    twoTClosedUnderMul: closed,
    spinSignPlaqGaugeInvAll64: plaqGaugeInv,
  }
}

// =================================================================================================
// 2. EXACT BIGINT Z[zeta_9][1/6] CANONICAL LINK-BEARING FINITE-POCKET BEAT U_*
// =================================================================================================
//
// Oriented 4-vertex closed-plaquette pocket: V = {0, 1, 2, 3}, oriented edges
//   e0 = (0 -> 1), e1 = (1 -> 2), e2 = (2 -> 3), e3 = (3 -> 0).
// Multi-particle states live in the ordered tensor product H_1^{\otimes N} (preserving exact
// Z[zeta_9][1/6] arithmetic with zero sqrt(2) irrationalities and strict unitarity ||U_* psi||^2 = 1
// on every N-particle basis state, including identical-species pairs).
// Matter excitations carry (v, dir, tone in {-1, +1}, spin in {0, 1}, color in {0, 1, 2}):
//   tone = +1 transforms in fundamental 3 (transported by U_e),
//   tone = -1 transforms in antifundamental 3-bar (transported by U_e^*).
// Edge links carry central Z(2T) = Z_2 spinor sign s_e in {-1, +1} and exact non-Abelian color
// matrix U_e in W_2 = <X_3, Z_3, V_H, T_3> subset SU(3). (Full 24-element 2T = SL(2, 3) SU(2)
// spinor covariance is verified in the complex octahedral U_* verifier.)
//
// Palindromic beat:
//   U_*[links] = S_cov[links] o U_Phi o D o M_plaq[links] o D o U_Phi
// where:
//   - M_plaq[links] depends on both spinor holonomy prod_e s_e and gauge-invariant color holonomy
//     Re Tr(U_3 U_2 U_1 U_0), while fixing |V1> = [] identically.
//   - U_Phi is strictly 4-cycle translation-invariant, permutation-invariant, and gauge-invariant
//     (2-body oriented separation chi = sum_{i<j} s(v_i, v_j) (tone_i - tone_j) / 2).
//   - U_*|V1> = |V1> identically (0n drift) on the neutral quiescent vacuum |V1> = ([], id links)
//   - U_*^dag U_* = I identically (0n drift) on all single- and multi-particle states
//   - G(g, sigma) o U_*[links] = U_*[links^G] o G(g, sigma) identically (0n drift, W_2 x Z_2)
//   - Symmetric core (phiOddActive = false): exact C, P, T, CP, CPT (0n diff on all 5)
//   - Chiral mode (phiOddActive = true): exact T, CP, CPT (0n diff) with C and P breaking (> 0)

export type PocketVibe = readonly [
  v: 0 | 1 | 2 | 3,
  dir: 0 | 1,
  tone: -1 | 1,
  spin: 0 | 1,
  color: 0 | 1 | 2,
]

export interface PocketLinks {
  readonly spinSigns: readonly [SpinSign, SpinSign, SpinSign, SpinSign]
  readonly colorLinks: readonly [Mat3Z9, Mat3Z9, Mat3Z9, Mat3Z9]
}

export interface PocketGaugeTransform {
  readonly spinSigns: readonly [SpinSign, SpinSign, SpinSign, SpinSign]
  readonly colorVerts: readonly [Mat3Z9, Mat3Z9, Mat3Z9, Mat3Z9]
}

export interface PocketState {
  readonly amp: Map<string, Z9>
  readonly den: bigint
}

export const POCKET_VACUUM_LINKS: PocketLinks = {
  spinSigns: [1, 1, 1, 1],
  colorLinks: [MAT3_Z9_ID, MAT3_Z9_ID, MAT3_Z9_ID, MAT3_Z9_ID],
}

// Ordered tensor-product basis encoding on H_1^{\otimes N} (no unweighted multiset collapse).
export function encodePocketConfig(vibes: readonly PocketVibe[]): string {
  if (vibes.length === 0) return ''
  return vibes.map((v) => `${v[0]}:${v[1]}:${v[2]}:${v[3]}:${v[4]}`).join('|')
}

export function decodePocketConfig(key: string): PocketVibe[] {
  if (key === '') return []
  return key.split('|').map((row) => {
    const parts = row.split(':')
    return [
      Number(parts[0]) as 0 | 1 | 2 | 3,
      Number(parts[1]) as 0 | 1,
      Number(parts[2]) as -1 | 1,
      Number(parts[3]) as 0 | 1,
      Number(parts[4]) as 0 | 1 | 2,
    ] as const
  })
}

export function pocketBasisKet(vibes: readonly PocketVibe[]): PocketState {
  return { amp: new Map([[encodePocketConfig(vibes), Z9_ONE]]), den: 1n }
}

function addPocketAmp(map: Map<string, Z9>, key: string, delta: Z9): void {
  const prev = map.get(key)
  const next = prev !== undefined ? addZ9(prev, delta) : delta
  if (isZeroZ9(next)) map.delete(key)
  else map.set(key, next)
}

function reducePocketState(amp: Map<string, Z9>, den: bigint): PocketState {
  if (amp.size === 0) return { amp, den: 1n }
  let d = den
  for (const prime of [2n, 3n]) {
    while (
      d % prime === 0n &&
      [...amp.values()].every((z) => z.every((c) => c % prime === 0n))
    ) {
      d /= prime
      for (const [k, z] of amp) {
        amp.set(k, [
          z[0] / prime,
          z[1] / prime,
          z[2] / prime,
          z[3] / prime,
          z[4] / prime,
          z[5] / prime,
        ])
      }
    }
  }
  return { amp, den: d }
}

export function pocketHasExactUnitNorm(state: PocketState): boolean {
  let acc = Z9_ZERO
  for (const z of state.amp.values()) {
    acc = addZ9(acc, mulZ9(conjZ9(z), z))
  }
  const target: Z9 = [state.den * state.den, 0n, 0n, 0n, 0n, 0n]
  return eqZ9(acc, target)
}

export function countPocketDiffs(a: PocketState, b: PocketState): number {
  const keys = new Set<string>([...a.amp.keys(), ...b.amp.keys()])
  let diffs = 0
  for (const key of keys) {
    const lhs = scaleZ9(b.den, a.amp.get(key) ?? Z9_ZERO)
    const rhs = scaleZ9(a.den, b.amp.get(key) ?? Z9_ZERO)
    if (!eqZ9(lhs, rhs)) diffs += 1
  }
  return diffs
}

function pocketPhaseZeta6(amp: Z9, exp: number): Z9 {
  const m = ((exp % 6) + 6) % 6
  return m === 0 ? amp : mulZ9(amp, ZETA6_POWERS[m]!)
}

// Strictly 4-cycle translation-invariant, permutation-invariant, gauge-invariant 2-body chiral phase:
//   chi(vibes) = sum_{i < j} s(v_i, v_j) * ((tone_i - tone_j) / 2),
// where s(u, v) = +1 if (v - u) mod 4 == 1, -1 if (v - u) mod 4 == 3, 0 otherwise.
// Silent on |V1> and 1-body states; flips sign under C and P while preserving T, CP, and CPT.
function applyPocketChiralPhase(
  state: PocketState,
  phiOddActive: boolean,
  dag: boolean,
): PocketState {
  if (!phiOddActive) return state
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const vibes = decodePocketConfig(key)
    let chi = 0
    for (let i = 0; i < vibes.length; i += 1) {
      const [vi, , ti] = vibes[i]!
      for (let j = i + 1; j < vibes.length; j += 1) {
        const [vj, , tj] = vibes[j]!
        const step = (vj - vi + 4) % 4
        const sgn = step === 1 ? 1 : step === 3 ? -1 : 0
        if (sgn !== 0 && ti !== tj) {
          chi += sgn * ((ti - tj) / 2)
        }
      }
    }
    const signed = dag ? -chi : chi
    addPocketAmp(out, key, pocketPhaseZeta6(amp, signed))
  }
  return { amp: out, den: state.den }
}

function applyPocketHalfCoinD(state: PocketState, dag: boolean): PocketState {
  const diagC = dag ? conjZ9(Z9_COIN_DIAG) : Z9_COIN_DIAG
  const offC = dag ? conjZ9(Z9_COIN_OFF) : Z9_COIN_OFF
  let maxN = 0
  const entries = [...state.amp.entries()].map(([k, a]) => {
    const vibes = decodePocketConfig(k)
    if (vibes.length > maxN) maxN = vibes.length
    return [vibes, a] as const
  })
  const out = new Map<string, Z9>()
  const totalDen = state.den * 2n ** BigInt(maxN)
  for (const [vibes, amp] of entries) {
    const scale = 2n ** BigInt(maxN - vibes.length)
    let branches: (readonly [PocketVibe[], Z9])[] = [[vibes, scaleZ9(scale, amp)]]
    for (let i = 0; i < vibes.length; i += 1) {
      const next: (readonly [PocketVibe[], Z9])[] = []
      for (const [cfg, a] of branches) {
        const [v, dir, tone, spin, color] = cfg[i]!
        const flipped = cfg.slice()
        flipped[i] = [v, dir === 0 ? 1 : 0, tone, spin, color]
        next.push([cfg, mulZ9(a, diagC)], [flipped, mulZ9(a, offC)])
      }
      branches = next
    }
    for (const [cfg, a] of branches) {
      addPocketAmp(out, encodePocketConfig(cfg), a)
    }
  }
  return reducePocketState(out, totalDen)
}

// Exact gauge-invariant, C/P/T/translation-invariant color-plaquette holonomy class from
// W_color = U_3 U_2 U_1 U_0 in W_2 subset SU(3) via exact Wilson defect 6 - 2 Re Tr(W_color):
//   0 for flat holonomy W_color = I_3,
//   2 for nontrivial Z_3 center holonomy W_color = omega^{+-1} I_3 (defect = 9),
//   1 for non-Abelian W_2 plaquette curvature (W_color not in Z_3).
export function pocketColorHolonomyExp(links: PocketLinks): number {
  const w = mat3Z9Mul(
    mat3Z9Mul(links.colorLinks[3], links.colorLinks[2]),
    mat3Z9Mul(links.colorLinks[1], links.colorLinks[0]),
  )
  const tr = mat3Z9Trace(w)
  const twiceRe = addZ9Loc(tr, conjZ9Loc(tr))
  const defect = subZ9Loc(z9Loc([6n, 0n, 0n, 0n, 0n, 0n]), twiceRe)
  if (isZeroZ9(defect.num)) return 0
  if (
    defect.den === 1n &&
    defect.num[0] === 9n &&
    defect.num[1] === 0n &&
    defect.num[2] === 0n &&
    defect.num[3] === 0n &&
    defect.num[4] === 0n &&
    defect.num[5] === 0n
  ) {
    return 2
  }
  return 1
}

export function applyPocketPlaquettePhase(
  state: PocketState,
  links: PocketLinks,
  dag: boolean,
): PocketState {
  const holSign =
    links.spinSigns[0] * links.spinSigns[1] * links.spinSigns[2] * links.spinSigns[3]
  const totalExp = holSign + pocketColorHolonomyExp(links)
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const vibes = decodePocketConfig(key)
    if (vibes.length === 0) {
      // Exact V1 quiescent vacuum fixed point: zero phase shift on empty vacuum
      addPocketAmp(out, key, amp)
    } else {
      const exp = dag ? -totalExp : totalExp
      addPocketAmp(out, key, pocketPhaseZeta6(amp, exp))
    }
  }
  return { amp: out, den: state.den }
}

function applyPocketCovariantStream(
  state: PocketState,
  links: PocketLinks,
  dag: boolean,
): PocketState {
  let maxN = 0
  let commonDen = 1n
  const entries = [...state.amp.entries()].map(([k, a]) => {
    const vibes = decodePocketConfig(k)
    if (vibes.length > maxN) maxN = vibes.length
    return [vibes, a] as const
  })
  for (let e = 0; e < 4; e += 1) {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const d = links.colorLinks[e]![r]![c]!.den
        if (commonDen % d !== 0n) commonDen *= d
      }
    }
  }
  const perVibeDen = commonDen
  const out = new Map<string, Z9>()
  const totalDen = state.den * perVibeDen ** BigInt(maxN)
  for (const [vibes, amp] of entries) {
    const pad = perVibeDen ** BigInt(maxN - vibes.length)
    let branches: (readonly [PocketVibe[], Z9])[] = [[vibes, scaleZ9(pad, amp)]]
    for (let i = 0; i < vibes.length; i += 1) {
      const next: (readonly [PocketVibe[], Z9])[] = []
      for (const [cfg, a] of branches) {
        const [v, dir, tone, spin, color] = cfg[i]!
        // Effective hop direction: forward (dir=0) along e=v -> (v+1)%4,
        // backward (dir=1) along e=(v+3)%4 -> (v+3)%4; dag reverses transport.
        const forwardMove = dag ? dir === 1 : dir === 0
        const edgeIdx = (forwardMove ? v : (v + 3) % 4) as 0 | 1 | 2 | 3
        const nextV = (forwardMove ? (v + 1) % 4 : (v + 3) % 4) as 0 | 1 | 2 | 3
        const sSign = BigInt(links.spinSigns[edgeIdx])
        const rawMat = links.colorLinks[edgeIdx]
        // Fundamental 3 on tone +1 (U_e fwd, U_e^dag bwd);
        // Antifundamental 3-bar on tone -1 (U_e^* fwd, (U_e^*)^dag = U_e^T bwd).
        const repMat = tone === 1 ? rawMat : mat3Z9Conj(rawMat)
        const opMat = forwardMove ? repMat : mat3Z9Dag(repMat)
        for (let cOut = 0; cOut < 3; cOut += 1) {
          const entry = opMat[cOut]![color]!
          if (isZeroZ9(entry.num)) continue
          const scaleFactor = (perVibeDen / entry.den) * sSign
          const nextAmp = mulZ9(a, scaleZ9(scaleFactor, entry.num))
          const moved = cfg.slice()
          moved[i] = [nextV, dir, tone, spin, cOut as 0 | 1 | 2]
          next.push([moved, nextAmp])
        }
      }
      branches = next
    }
    for (const [cfg, a] of branches) {
      addPocketAmp(out, encodePocketConfig(cfg), a)
    }
  }
  return reducePocketState(out, totalDen)
}

export function applyCanonicalPocketBeat(
  state: PocketState,
  links: PocketLinks,
  phiOddActive = false,
): PocketState {
  let cur = applyPocketChiralPhase(state, phiOddActive, false)
  cur = applyPocketHalfCoinD(cur, false)
  cur = applyPocketPlaquettePhase(cur, links, false)
  cur = applyPocketHalfCoinD(cur, false)
  cur = applyPocketChiralPhase(cur, phiOddActive, false)
  cur = applyPocketCovariantStream(cur, links, false)
  return cur
}

export function applyCanonicalPocketBeatInverse(
  state: PocketState,
  links: PocketLinks,
  phiOddActive = false,
): PocketState {
  let cur = applyPocketCovariantStream(state, links, true)
  cur = applyPocketChiralPhase(cur, phiOddActive, true)
  cur = applyPocketHalfCoinD(cur, true)
  cur = applyPocketPlaquettePhase(cur, links, true)
  cur = applyPocketHalfCoinD(cur, true)
  cur = applyPocketChiralPhase(cur, phiOddActive, true)
  return cur
}

export function gaugeTransformPocketLinks(
  links: PocketLinks,
  g: PocketGaugeTransform,
): PocketLinks {
  const spinSigns: [SpinSign, SpinSign, SpinSign, SpinSign] = [1, 1, 1, 1]
  const colorLinks: [Mat3Z9, Mat3Z9, Mat3Z9, Mat3Z9] = [
    MAT3_Z9_ID,
    MAT3_Z9_ID,
    MAT3_Z9_ID,
    MAT3_Z9_ID,
  ]
  for (let e = 0; e < 4; e += 1) {
    const u = e as 0 | 1 | 2 | 3
    const v = ((e + 1) % 4) as 0 | 1 | 2 | 3
    spinSigns[e] = (g.spinSigns[v] * links.spinSigns[e]! * g.spinSigns[u]) as SpinSign
    colorLinks[e] = mat3Z9Mul(
      mat3Z9Mul(g.colorVerts[v], links.colorLinks[e]!),
      mat3Z9Dag(g.colorVerts[u]),
    )
  }
  return { spinSigns, colorLinks }
}

export function gaugeTransformPocketState(
  state: PocketState,
  g: PocketGaugeTransform,
): PocketState {
  let maxN = 0
  let commonDen = 1n
  const entries = [...state.amp.entries()].map(([k, a]) => {
    const vibes = decodePocketConfig(k)
    if (vibes.length > maxN) maxN = vibes.length
    return [vibes, a] as const
  })
  for (let v = 0; v < 4; v += 1) {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const d = g.colorVerts[v]![r]![c]!.den
        if (commonDen % d !== 0n) commonDen *= d
      }
    }
  }
  const out = new Map<string, Z9>()
  const totalDen = state.den * commonDen ** BigInt(maxN)
  for (const [vibes, amp] of entries) {
    const pad = commonDen ** BigInt(maxN - vibes.length)
    let branches: (readonly [PocketVibe[], Z9])[] = [[vibes, scaleZ9(pad, amp)]]
    for (let i = 0; i < vibes.length; i += 1) {
      const next: (readonly [PocketVibe[], Z9])[] = []
      for (const [cfg, a] of branches) {
        const [v, dir, tone, spin, color] = cfg[i]!
        const sSign = BigInt(g.spinSigns[v])
        const gv = tone === 1 ? g.colorVerts[v] : mat3Z9Conj(g.colorVerts[v])
        for (let cOut = 0; cOut < 3; cOut += 1) {
          const entry = gv[cOut]![color]!
          if (isZeroZ9(entry.num)) continue
          const scaleFactor = (commonDen / entry.den) * sSign
          const nextAmp = mulZ9(a, scaleZ9(scaleFactor, entry.num))
          const moved = cfg.slice()
          moved[i] = [v, dir, tone, spin, cOut as 0 | 1 | 2]
          next.push([moved, nextAmp])
        }
      }
      branches = next
    }
    for (const [cfg, a] of branches) {
      addPocketAmp(out, encodePocketConfig(cfg), a)
    }
  }
  return reducePocketState(out, totalDen)
}

export function pocketConjLinks(links: PocketLinks): PocketLinks {
  return {
    spinSigns: links.spinSigns,
    colorLinks: [
      mat3Z9Conj(links.colorLinks[0]),
      mat3Z9Conj(links.colorLinks[1]),
      mat3Z9Conj(links.colorLinks[2]),
      mat3Z9Conj(links.colorLinks[3]),
    ],
  }
}

export function pocketParityLinks(links: PocketLinks): PocketLinks {
  // Spatial parity reflection P: v -> (4 - v) % 4 (0->0, 1->3, 2->2, 3->1)
  // reverses cycle edges: e0(0->1) <-> e3^rev(0->3), e1(1->2) <-> e2^rev(3->2).
  return {
    spinSigns: [
      links.spinSigns[3],
      links.spinSigns[2],
      links.spinSigns[1],
      links.spinSigns[0],
    ],
    colorLinks: [
      mat3Z9Dag(links.colorLinks[3]),
      mat3Z9Dag(links.colorLinks[2]),
      mat3Z9Dag(links.colorLinks[1]),
      mat3Z9Dag(links.colorLinks[0]),
    ],
  }
}

function pocketApplyC(state: PocketState): PocketState {
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const mapped: PocketVibe[] = decodePocketConfig(key).map(
      ([v, dir, tone, spin, color]) => [v, dir, tone === 1 ? -1 : 1, spin, color] as const,
    )
    addPocketAmp(out, encodePocketConfig(mapped), amp)
  }
  return { amp: out, den: state.den }
}

function pocketApplyP(state: PocketState): PocketState {
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const mapped: PocketVibe[] = decodePocketConfig(key).map(
      ([v, dir, tone, spin, color]) =>
        [((4 - v) % 4) as 0 | 1 | 2 | 3, dir === 0 ? 1 : 0, tone, spin, color] as const,
    )
    addPocketAmp(out, encodePocketConfig(mapped), amp)
  }
  return { amp: out, den: state.den }
}

function pocketApplyRDir(state: PocketState): PocketState {
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const mapped: PocketVibe[] = decodePocketConfig(key).map(
      ([v, dir, tone, spin, color]) => [v, dir === 0 ? 1 : 0, tone, spin, color] as const,
    )
    addPocketAmp(out, encodePocketConfig(mapped), amp)
  }
  return { amp: out, den: state.den }
}

function pocketApplyConjK(state: PocketState): PocketState {
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    out.set(key, conjZ9(amp))
  }
  return { amp: out, den: state.den }
}

function pocketApplyT(
  state: PocketState,
  links: PocketLinks,
): readonly [PocketState, PocketLinks] {
  const shifted = applyPocketCovariantStream(pocketApplyRDir(state), links, false)
  return [pocketApplyConjK(shifted), pocketConjLinks(links)]
}

export function pocketTranslateLinks(links: PocketLinks): PocketLinks {
  return {
    spinSigns: [
      links.spinSigns[3],
      links.spinSigns[0],
      links.spinSigns[1],
      links.spinSigns[2],
    ],
    colorLinks: [
      links.colorLinks[3],
      links.colorLinks[0],
      links.colorLinks[1],
      links.colorLinks[2],
    ],
  }
}

function pocketTranslateState(state: PocketState): PocketState {
  const out = new Map<string, Z9>()
  for (const [key, amp] of state.amp) {
    const mapped: PocketVibe[] = decodePocketConfig(key).map(
      ([v, dir, tone, spin, color]) =>
        [((v + 1) % 4) as 0 | 1 | 2 | 3, dir, tone, spin, color] as const,
    )
    addPocketAmp(out, encodePocketConfig(mapped), amp)
  }
  return { amp: out, den: state.den }
}

export interface ExactPocketAuditResult {
  readonly v1FixedDiff: number
  readonly v1UnitNorm: boolean
  readonly rev3BeatDiff: number
  readonly rev3BeatNormOk: boolean
  readonly identicalDistinctSlotUnitNorm: boolean
  readonly identicalDistinctSlotRevDiff: number
  readonly identicalSameSlotUnitNorm: boolean
  readonly identicalSameSlotRevDiff: number
  readonly identicalW2UnitNorm: boolean
  readonly identicalW2RevDiff: number
  readonly identicalW2GaugeCovDiff: number
  readonly plaquetteColorHolonomyDiff: number
  readonly translationCovDiff: number
  readonly gaugeCovDiff: number
  readonly brokenLinkGaugeDiff: number
  readonly symCDiff: number
  readonly symPDiff: number
  readonly symTDiff: number
  readonly symCpDiff: number
  readonly symCptDiff: number
  readonly chiralTDiff: number
  readonly chiralCpDiff: number
  readonly chiralCptDiff: number
  readonly chiralCViol: number
  readonly chiralPViol: number
  readonly w2Check: W2ExactVerification
  readonly spinorCheck: SpinorSignExactVerification
}

export function runExactPocketUStarAudit(): ExactPocketAuditResult {
  const w2Check = verifyW2ExactGenerators()
  const spinorCheck = verifySpinorSignResolution()

  const links: PocketLinks = {
    spinSigns: [1, -1, 1, 1],
    colorLinks: [
      W2_VH3,
      mat3Z9Mul(W2_T3, W2_X3),
      mat3Z9Mul(W2_Z3, W2_VH3),
      mat3Z9Mul(W2_X3, W2_T3),
    ],
  }
  const gauge: PocketGaugeTransform = {
    spinSigns: [-1, 1, -1, 1],
    colorVerts: [
      W2_T3,
      mat3Z9Mul(W2_VH3, W2_Z3),
      mat3Z9Mul(W2_X3, W2_T3),
      W2_Z3,
    ],
  }

  // 1. Exact V1 quiescent vacuum fixed point
  const v1 = pocketBasisKet([])
  const v1Next = applyCanonicalPocketBeat(v1, POCKET_VACUUM_LINKS, false)
  const v1ChiralNext = applyCanonicalPocketBeat(v1, POCKET_VACUUM_LINKS, true)
  const v1FixedDiff =
    countPocketDiffs(v1Next, v1) +
    countPocketDiffs(v1ChiralNext, v1) +
    (v1Next.den === 1n ? 0 : 1)
  const v1UnitNorm = pocketHasExactUnitNorm(v1Next) && pocketHasExactUnitNorm(v1ChiralNext)

  // 2. Exact 3-beat reversibility and unit norm (0n drift) on single, distinguishable, and
  //    identical-species 2-particle tensor states (including W_2-mixed identical pairs).
  const seedPos = pocketBasisKet([[1, 0, 1, 0, 1]])
  const seedNeg = pocketBasisKet([[1, 0, -1, 1, 2]])
  const seedPair = pocketBasisKet([
    [1, 0, 1, 0, 0],
    [2, 1, -1, 1, 2],
  ])
  const seedIdentDistinct = pocketBasisKet([
    [1, 0, 1, 0, 0],
    [1, 1, 1, 0, 0],
  ])
  const seedIdentSame = pocketBasisKet([
    [1, 0, 1, 0, 0],
    [1, 0, 1, 0, 0],
  ])

  const checkReversible = (
    seed: PocketState,
    runLinks: PocketLinks,
    beats: number,
    phiOdd: boolean,
  ): readonly [boolean, number] => {
    let cur = seed
    let ok = true
    for (let t = 0; t < beats; t += 1) {
      cur = applyCanonicalPocketBeat(cur, runLinks, phiOdd)
      if (!pocketHasExactUnitNorm(cur)) ok = false
    }
    for (let t = 0; t < beats; t += 1) {
      cur = applyCanonicalPocketBeatInverse(cur, runLinks, phiOdd)
      if (!pocketHasExactUnitNorm(cur)) ok = false
    }
    return [ok, countPocketDiffs(cur, seed)]
  }

  const [rev3BeatNormOk, rev3BeatDiff] = checkReversible(seedPair, links, 3, true)
  const [idDistVacOk, idDistVacDiff] = checkReversible(seedIdentDistinct, POCKET_VACUUM_LINKS, 2, false)
  const [idSameVacOk, idSameVacDiff] = checkReversible(seedIdentSame, POCKET_VACUUM_LINKS, 2, false)
  const [idDistW2Ok, idDistW2Diff] = checkReversible(seedIdentDistinct, links, 2, true)
  const [idSameW2Ok, idSameW2Diff] = checkReversible(seedIdentSame, links, 2, true)

  const identicalDistinctSlotUnitNorm = idDistVacOk
  const identicalDistinctSlotRevDiff = idDistVacDiff
  const identicalSameSlotUnitNorm = idSameVacOk
  const identicalSameSlotRevDiff = idSameVacDiff
  const identicalW2UnitNorm = idDistW2Ok && idSameW2Ok
  const identicalW2RevDiff = idDistW2Diff + idSameW2Diff

  // Verify genuine color-holonomy sensitivity in applyPocketPlaquettePhase
  const flatColorSameSpin: PocketLinks = {
    spinSigns: links.spinSigns,
    colorLinks: [MAT3_Z9_ID, MAT3_Z9_ID, MAT3_Z9_ID, MAT3_Z9_ID],
  }
  const plaquetteColorHolonomyDiff = countPocketDiffs(
    applyPocketPlaquettePhase(seedPos, links, false),
    applyPocketPlaquettePhase(seedPos, flatColorSameSpin, false),
  )

  // 3. Exact local W_2 x Z(2T) = W_2 x Z_2 gauge covariance [G_x, U_*] = 0 vs broken-link control
  const gaugedLinks = gaugeTransformPocketLinks(links, gauge)
  let gaugeCovDiff = 0
  let brokenLinkGaugeDiff = 0
  for (const st of [seedPos, seedNeg, seedPair]) {
    const lhs = applyCanonicalPocketBeat(gaugeTransformPocketState(st, gauge), gaugedLinks, true)
    const rhs = gaugeTransformPocketState(applyCanonicalPocketBeat(st, links, true), gauge)
    gaugeCovDiff += countPocketDiffs(lhs, rhs)

    const brokenLhs = applyCanonicalPocketBeat(gaugeTransformPocketState(st, gauge), links, true)
    brokenLinkGaugeDiff += countPocketDiffs(brokenLhs, rhs)
  }
  let identicalW2GaugeCovDiff = 0
  for (const st of [seedIdentDistinct, seedIdentSame]) {
    const lhs = applyCanonicalPocketBeat(gaugeTransformPocketState(st, gauge), gaugedLinks, true)
    const rhs = gaugeTransformPocketState(applyCanonicalPocketBeat(st, links, true), gauge)
    identicalW2GaugeCovDiff += countPocketDiffs(lhs, rhs)
  }

  // Exact 4-cycle translation covariance (with Phi_odd active)
  const transLinks = pocketTranslateLinks(links)
  let translationCovDiff = 0
  for (const st of [seedPos, seedNeg, seedPair]) {
    const lhs = applyCanonicalPocketBeat(pocketTranslateState(st), transLinks, true)
    const rhs = pocketTranslateState(applyCanonicalPocketBeat(st, links, true))
    translationCovDiff += countPocketDiffs(lhs, rhs)
  }

  // 4. Exact C, P, T, CP, CPT symmetries in symmetric core (phiOdd = false) and chiral mode (true)
  const symStates = [seedPos, seedNeg, seedPair]
  let symCDiff = 0
  let symPDiff = 0
  let symTDiff = 0
  let symCpDiff = 0
  let symCptDiff = 0

  let chiralTDiff = 0
  let chiralCpDiff = 0
  let chiralCptDiff = 0
  let chiralCViol = 0
  let chiralPViol = 0

  const linksC = pocketConjLinks(links)
  const linksP = pocketParityLinks(links)
  const linksCP = pocketParityLinks(linksC)

  for (const st of symStates) {
    // Symmetric core (phiOdd = false): all 5 exact
    symCDiff += countPocketDiffs(
      pocketApplyC(applyCanonicalPocketBeat(st, links, false)),
      applyCanonicalPocketBeat(pocketApplyC(st), linksC, false),
    )
    symPDiff += countPocketDiffs(
      pocketApplyP(applyCanonicalPocketBeat(st, links, false)),
      applyCanonicalPocketBeat(pocketApplyP(st), linksP, false),
    )
    const [tUst, linksT] = pocketApplyT(applyCanonicalPocketBeat(st, links, false), links)
    const [tSt] = pocketApplyT(st, links)
    symTDiff += countPocketDiffs(tUst, applyCanonicalPocketBeatInverse(tSt, linksT, false))
    symCpDiff += countPocketDiffs(
      pocketApplyP(pocketApplyC(applyCanonicalPocketBeat(st, links, false))),
      applyCanonicalPocketBeat(pocketApplyP(pocketApplyC(st)), linksCP, false),
    )
    const cptUst = pocketApplyP(pocketApplyC(tUst))
    const cptSt = pocketApplyP(pocketApplyC(tSt))
    const linksCPT = pocketParityLinks(pocketConjLinks(linksT))
    symCptDiff += countPocketDiffs(
      cptUst,
      applyCanonicalPocketBeatInverse(cptSt, linksCPT, false),
    )

    // Chiral mode (phiOdd = true): T, CP, CPT exact; C and P broken on 2-body chiral pairs
    const [tUstC, linksTC] = pocketApplyT(applyCanonicalPocketBeat(st, links, true), links)
    chiralTDiff += countPocketDiffs(tUstC, applyCanonicalPocketBeatInverse(tSt, linksTC, true))
    chiralCpDiff += countPocketDiffs(
      pocketApplyP(pocketApplyC(applyCanonicalPocketBeat(st, links, true))),
      applyCanonicalPocketBeat(pocketApplyP(pocketApplyC(st)), linksCP, true),
    )
    const cptUstC = pocketApplyP(pocketApplyC(tUstC))
    chiralCptDiff += countPocketDiffs(
      cptUstC,
      applyCanonicalPocketBeatInverse(cptSt, linksCPT, true),
    )
    chiralCViol += countPocketDiffs(
      pocketApplyC(applyCanonicalPocketBeat(st, links, true)),
      applyCanonicalPocketBeat(pocketApplyC(st), linksC, true),
    )
    chiralPViol += countPocketDiffs(
      pocketApplyP(applyCanonicalPocketBeat(st, links, true)),
      applyCanonicalPocketBeat(pocketApplyP(st), linksP, true),
    )
  }

  return {
    v1FixedDiff,
    v1UnitNorm,
    rev3BeatDiff,
    rev3BeatNormOk,
    identicalDistinctSlotUnitNorm,
    identicalDistinctSlotRevDiff,
    identicalSameSlotUnitNorm,
    identicalSameSlotRevDiff,
    identicalW2UnitNorm,
    identicalW2RevDiff,
    identicalW2GaugeCovDiff,
    plaquetteColorHolonomyDiff,
    translationCovDiff,
    gaugeCovDiff,
    brokenLinkGaugeDiff,
    symCDiff,
    symPDiff,
    symTDiff,
    symCpDiff,
    symCptDiff,
    chiralTDiff,
    chiralCpDiff,
    chiralCptDiff,
    chiralCViol,
    chiralPViol,
    w2Check,
    spinorCheck,
  }
}

// =================================================================================================
// 3. COMPLEX LINEAR ALGEBRA, GROUPS, OCTAHEDRAL GAUGE CHECKS & 0-LINK U_0 NEGATIVE CONTROL
// =================================================================================================

export interface Complex {
  readonly re: number
  readonly im: number
}

export const C_ZERO: Complex = { re: 0, im: 0 }
export const C_ONE: Complex = { re: 1, im: 0 }

export function cNew(re: number, im: number): Complex {
  return { re, im }
}

export function cExpI(theta: number): Complex {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

export function cAdd(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im }
}

export function cSub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im }
}

export function cMul(a: Complex, b: Complex): Complex {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

export function cDiv(a: Complex, b: Complex): Complex {
  const d = b.re * b.re + b.im * b.im
  return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d }
}

export function cConj(a: Complex): Complex {
  return { re: a.re, im: -a.im }
}

export function cScale(a: Complex, s: number): Complex {
  return { re: a.re * s, im: a.im * s }
}

export function cNormSq(a: Complex): number {
  return a.re * a.re + a.im * a.im
}

export type Mat2 = readonly [readonly [Complex, Complex], readonly [Complex, Complex]]
export type Mat3 = readonly [
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
  readonly [Complex, Complex, Complex],
]

export const MAT2_ID: Mat2 = [
  [C_ONE, C_ZERO],
  [C_ZERO, C_ONE],
]

export const MAT3_ID: Mat3 = [
  [C_ONE, C_ZERO, C_ZERO],
  [C_ZERO, C_ONE, C_ZERO],
  [C_ZERO, C_ZERO, C_ONE],
]

export function mat2FromQuat(a: number, b: number, c: number, d: number): Mat2 {
  return [
    [cNew(a, d), cNew(c, b)],
    [cNew(-c, b), cNew(a, -d)],
  ]
}

export function mat2Mul(x: Mat2, y: Mat2): Mat2 {
  return [
    [
      cAdd(cMul(x[0][0], y[0][0]), cMul(x[0][1], y[1][0])),
      cAdd(cMul(x[0][0], y[0][1]), cMul(x[0][1], y[1][1])),
    ],
    [
      cAdd(cMul(x[1][0], y[0][0]), cMul(x[1][1], y[1][0])),
      cAdd(cMul(x[1][0], y[0][1]), cMul(x[1][1], y[1][1])),
    ],
  ]
}

export function mat2Dag(x: Mat2): Mat2 {
  return [
    [cConj(x[0][0]), cConj(x[1][0])],
    [cConj(x[0][1]), cConj(x[1][1])],
  ]
}

export function mat2ReTr(x: Mat2): number {
  return x[0][0].re + x[1][1].re
}

export function mat3Mul(x: Mat3, y: Mat3): Mat3 {
  const rows: [Complex, Complex, Complex][] = []
  for (let r = 0; r < 3; r += 1) {
    const row: [Complex, Complex, Complex] = [C_ZERO, C_ZERO, C_ZERO]
    for (let c = 0; c < 3; c += 1) {
      let acc = C_ZERO
      for (let k = 0; k < 3; k += 1) {
        acc = cAdd(acc, cMul(x[r]![k]!, y[k]![c]!))
      }
      row[c] = acc
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!]
}

export function mat3Dag(x: Mat3): Mat3 {
  return [
    [cConj(x[0][0]), cConj(x[1][0]), cConj(x[2][0])],
    [cConj(x[0][1]), cConj(x[1][1]), cConj(x[2][1])],
    [cConj(x[0][2]), cConj(x[1][2]), cConj(x[2][2])],
  ]
}

export function mat3ReTr(x: Mat3): number {
  return x[0][0].re + x[1][1].re + x[2][2].re
}

export function mat3FrobDiff(x: Mat3, y: Mat3): number {
  let s = 0
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      s += cNormSq(cSub(x[r]![c]!, y[r]![c]!))
    }
  }
  return Math.sqrt(s)
}

export function mat3EmbedSu2(u: Mat2, i: 0 | 1 | 2, j: 0 | 1 | 2): Mat3 {
  const out: [Complex, Complex, Complex][] = [
    [C_ONE, C_ZERO, C_ZERO],
    [C_ZERO, C_ONE, C_ZERO],
    [C_ZERO, C_ZERO, C_ONE],
  ]
  out[i]![i] = u[0][0]
  out[i]![j] = u[0][1]
  out[j]![i] = u[1][0]
  out[j]![j] = u[1][1]
  return [out[0]!, out[1]!, out[2]!]
}

export function denseUnitarityErr(re: Float64Array, im: Float64Array, n: number): number {
  let errSq = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      let accRe = 0
      let accIm = 0
      for (let k = 0; k < n; k += 1) {
        const aRe = re[k * n + i]!
        const aIm = -im[k * n + i]!
        const bRe = re[k * n + j]!
        const bIm = im[k * n + j]!
        accRe += aRe * bRe - aIm * bIm
        accIm += aRe * bIm + aIm * bRe
      }
      const dRe = accRe - (i === j ? 1 : 0)
      errSq += dRe * dRe + accIm * accIm
    }
  }
  return Math.sqrt(errSq)
}

export interface Delta27Group {
  readonly mats: readonly Mat3[]
  readonly mul: readonly (readonly number[])[]
  readonly inv: readonly number[]
}

export function buildDelta27(): Delta27Group {
  const omega: readonly Complex[] = [
    C_ONE,
    cNew(-0.5, 0.5 * SQRT3),
    cNew(-0.5, -0.5 * SQRT3),
  ]
  const mats: Mat3[] = []
  for (let g = 0; g < 27; g += 1) {
    const c = Math.floor(g / 9)
    const a = Math.floor(g / 3) % 3
    const b = g % 3
    const rows: [Complex, Complex, Complex][] = [
      [C_ZERO, C_ZERO, C_ZERO],
      [C_ZERO, C_ZERO, C_ZERO],
      [C_ZERO, C_ZERO, C_ZERO],
    ]
    for (let i = 0; i < 3; i += 1) {
      const j = (i + 3 - b) % 3
      rows[i]![j] = omega[(c + a * i) % 3]!
    }
    mats.push([rows[0]!, rows[1]!, rows[2]!])
  }
  const mul: number[][] = []
  const inv: number[] = new Array<number>(27).fill(0)
  for (let g = 0; g < 27; g += 1) {
    const cg = Math.floor(g / 9)
    const ag = Math.floor(g / 3) % 3
    const bg = g % 3
    const row: number[] = []
    for (let h = 0; h < 27; h += 1) {
      const ch = Math.floor(h / 9)
      const ah = Math.floor(h / 3) % 3
      const bh = h % 3
      const a = (ag + ah) % 3
      const b = (bg + bh) % 3
      const c = (cg + ch + 2 * bg * ah) % 3
      const p = 9 * c + 3 * a + b
      row.push(p)
      if (p === 0) inv[g] = h
    }
    mul.push(row)
  }
  return { mats, mul, inv }
}

export function buildGroup2T(): readonly Mat2[] {
  const mats: Mat2[] = [
    mat2FromQuat(1, 0, 0, 0),
    mat2FromQuat(-1, 0, 0, 0),
    mat2FromQuat(0, 1, 0, 0),
    mat2FromQuat(0, -1, 0, 0),
    mat2FromQuat(0, 0, 1, 0),
    mat2FromQuat(0, 0, -1, 0),
    mat2FromQuat(0, 0, 0, 1),
    mat2FromQuat(0, 0, 0, -1),
  ]
  for (const s0 of [-0.5, 0.5]) {
    for (const s1 of [-0.5, 0.5]) {
      for (const s2 of [-0.5, 0.5]) {
        for (const s3 of [-0.5, 0.5]) {
          mats.push(mat2FromQuat(s0, s1, s2, s3))
        }
      }
    }
  }
  return mats
}

export function buildW2Su3Pool(): readonly Mat3[] {
  const gens: readonly Mat3[] = [
    mat3Z9ToMat3(W2_X3),
    mat3Z9ToMat3(mat3Z9Dag(W2_X3)),
    mat3Z9ToMat3(W2_Z3),
    mat3Z9ToMat3(mat3Z9Dag(W2_Z3)),
    mat3Z9ToMat3(W2_VH3),
    mat3Z9ToMat3(mat3Z9Dag(W2_VH3)),
    mat3Z9ToMat3(W2_T3),
    mat3Z9ToMat3(mat3Z9Dag(W2_T3)),
  ]
  const pool: Mat3[] = []
  for (const g of gens) pool.push(g)
  for (let i = 0; i < gens.length; i += 1) {
    for (let j = 0; j < gens.length; j += 1) {
      const p = mat3Mul(gens[i]!, gens[j]!)
      if (mat3FrobDiff(p, MAT3_ID) > 1e-6) pool.push(p)
    }
  }
  return pool
}

export function buildLpsSu2Pool(prime: 5 | 13, maxDepth: number): readonly Mat2[] {
  const gens: readonly (readonly [number, number, number, number])[] =
    prime === 5
      ? [
          [1, 2, 0, 0],
          [1, -2, 0, 0],
          [1, 0, 2, 0],
          [1, 0, -2, 0],
          [1, 0, 0, 2],
          [1, 0, 0, -2],
        ]
      : (() => {
          const g: [number, number, number, number][] = [
            [3, 2, 0, 0],
            [3, -2, 0, 0],
            [3, 0, 2, 0],
            [3, 0, -2, 0],
            [3, 0, 0, 2],
            [3, 0, 0, -2],
          ]
          for (const s1 of [-2, 2]) {
            for (const s2 of [-2, 2]) {
              for (const s3 of [-2, 2]) {
                g.push([1, s1, s2, s3])
              }
            }
          }
          return g
        })()

  type Q4 = readonly [number, number, number, number]
  const qMul = (a: Q4, b: Q4): Q4 => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
  ]
  const gcd = (x: number, y: number): number => {
    let a = Math.abs(x)
    let b = Math.abs(y)
    while (b !== 0) {
      const t = a % b
      a = b
      b = t
    }
    return a
  }
  const reduce = (q: Q4): Q4 => {
    const g = gcd(gcd(q[0], q[1]), gcd(q[2], q[3]))
    const s = g > 1 ? g : 1
    let r0 = q[0] / s
    let r1 = q[1] / s
    let r2 = q[2] / s
    let r3 = q[3] / s
    if (r0 < 0) {
      r0 = -r0
      r1 = -r1
      r2 = -r2
      r3 = -r3
    }
    return [r0, r1, r2, r3]
  }
  const qKey = (q: Q4): string => `${q[0]},${q[1]},${q[2]},${q[3]}`

  let frontier: Q4[] = [[1, 0, 0, 0]]
  const seen = new Map<string, { readonly q: Q4; readonly cosHalf: number }>()
  for (let d = 0; d < maxDepth; d += 1) {
    const nextFront: Q4[] = []
    for (const cur of frontier) {
      for (const g of gens) {
        const prod = reduce(qMul(cur, g))
        const norm = Math.sqrt(
          prod[0] * prod[0] + prod[1] * prod[1] + prod[2] * prod[2] + prod[3] * prod[3],
        )
        const cosHalf = prod[0] / norm
        if (cosHalf > 0.9999999999) continue
        const key = qKey(prod)
        if (!seen.has(key)) {
          seen.set(key, { q: prod, cosHalf })
          if (nextFront.length < 320) nextFront.push(prod)
        }
      }
    }
    frontier = nextFront
  }

  const ranked = [...seen.values()].sort((a, b) => {
    if (b.cosHalf !== a.cosHalf) return b.cosHalf - a.cosHalf
    for (let k = 0; k < 4; k += 1) {
      if (a.q[k]! !== b.q[k]!) return a.q[k]! - b.q[k]!
    }
    return 0
  })

  const chosen: Q4[] = []
  for (const item of ranked.slice(0, 60)) {
    chosen.push(item.q, [item.q[0], -item.q[1], -item.q[2], -item.q[3]])
  }
  for (const g of gens) {
    chosen.push(g, [g[0], -g[1], -g[2], -g[3]])
  }
  return chosen.map((q) => {
    const norm = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3])
    return mat2FromQuat(q[0] / norm, q[1] / norm, q[2] / norm, q[3] / norm)
  })
}

export function buildLpsSu3Pool(su2Pool: readonly Mat2[]): readonly Mat3[] {
  const out: Mat3[] = []
  for (const u of su2Pool) {
    out.push(mat3EmbedSu2(u, 0, 1), mat3EmbedSu2(u, 1, 2), mat3EmbedSu2(u, 0, 2))
  }
  return out
}

export const OCT_EDGES: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
]

export const OCT_FACES: readonly (readonly (readonly [number, boolean])[])[] = [
  [[0, true], [4, true], [1, false]],
  [[1, true], [5, true], [2, false]],
  [[2, true], [6, true], [3, false]],
  [[3, true], [7, true], [0, false]],
  [[9, false], [4, false], [8, true]],
  [[10, false], [5, false], [9, true]],
  [[11, false], [6, false], [10, true]],
  [[8, false], [7, false], [11, true]],
]

function buildOctPorts(): readonly (readonly (readonly [number, number, boolean, number])[])[] {
  const raw: [number, number, boolean][][] = Array.from({ length: 6 }, () => [])
  for (let e = 0; e < 12; e += 1) {
    const [u, v] = OCT_EDGES[e]!
    raw[u]!.push([v, e, true])
    raw[v]!.push([u, e, false])
  }
  return raw.map((list) =>
    list.map(([nb, e, fwd]) => {
      const arr = raw[nb]!.findIndex((x) => x[1] === e)
      return [nb, e, fwd, arr] as const
    }),
  )
}

function buildOctCovariantMatrix(
  ports: readonly (readonly (readonly [number, number, boolean, number])[])[],
  linksC: readonly Mat3[],
  linksW: readonly Mat2[],
  useLinks: boolean,
  beta3: number,
  beta2: number,
): { readonly re: Float64Array; readonly im: Float64Array } {
  const dim = 144
  const idx = (v: number, dir: number, w: number, c: number): number =>
    (((v * 4 + dir) * 2 + w) * 3) + c
  let ph = 0
  for (let f = 0; f < 8; f += 1) {
    let hc = MAT3_ID
    let hw = MAT2_ID
    for (const [e, fwd] of OCT_FACES[f]!) {
      hc = mat3Mul(fwd ? linksC[e]! : mat3Dag(linksC[e]!), hc)
      hw = mat2Mul(fwd ? linksW[e]! : mat2Dag(linksW[e]!), hw)
    }
    ph += beta3 * mat3ReTr(hc) + beta2 * mat2ReTr(hw)
  }
  const plaqPhase = cExpI(ph)
  const re = new Float64Array(dim * dim)
  const im = new Float64Array(dim * dim)
  for (let v = 0; v < 6; v += 1) {
    for (let dirIn = 0; dirIn < 4; dirIn += 1) {
      for (let wIn = 0; wIn < 2; wIn += 1) {
        for (let cIn = 0; cIn < 3; cIn += 1) {
          const col = idx(v, dirIn, wIn, cIn)
          for (let dirMid = 0; dirMid < 4; dirMid += 1) {
            const coin = dirMid === dirIn ? -0.5 : 0.5
            const [nb, e, fwd, arr] = ports[v]![dirMid]!
            const mc = useLinks ? (fwd ? linksC[e]! : mat3Dag(linksC[e]!)) : MAT3_ID
            const mw = useLinks ? (fwd ? linksW[e]! : mat2Dag(linksW[e]!)) : MAT2_ID
            for (let wOut = 0; wOut < 2; wOut += 1) {
              for (let cOut = 0; cOut < 3; cOut += 1) {
                const amp = cMul(cScale(cMul(mw[wOut]![wIn]!, mc[cOut]![cIn]!), coin), plaqPhase)
                const row = idx(nb, arr, wOut, cOut)
                re[row * dim + col] = re[row * dim + col]! + amp.re
                im[row * dim + col] = im[row * dim + col]! + amp.im
              }
            }
          }
        }
      }
    }
  }
  return { re, im }
}

function octGaussCovErr(
  ports: readonly (readonly (readonly [number, number, boolean, number])[])[],
  linksC: readonly Mat3[],
  linksW: readonly Mat2[],
  gvC: readonly Mat3[],
  gvW: readonly Mat2[],
  useLinks: boolean,
): number {
  const dim = 144
  const uOrig = buildOctCovariantMatrix(ports, linksC, linksW, useLinks, 0.35, 0.25)
  const linksCG = linksC.map((m, e) => {
    const [u, v] = OCT_EDGES[e]!
    return mat3Mul(mat3Mul(gvC[v]!, m), mat3Dag(gvC[u]!))
  })
  const linksWG = linksW.map((m, e) => {
    const [u, v] = OCT_EDGES[e]!
    return mat2Mul(mat2Mul(gvW[v]!, m), mat2Dag(gvW[u]!))
  })
  const uPrimed = buildOctCovariantMatrix(ports, linksCG, linksWG, useLinks, 0.35, 0.25)

  const idx = (v: number, dir: number, w: number, c: number): number =>
    (((v * 4 + dir) * 2 + w) * 3) + c
  const gRe = new Float64Array(dim * dim)
  const gIm = new Float64Array(dim * dim)
  for (let v = 0; v < 6; v += 1) {
    for (let dir = 0; dir < 4; dir += 1) {
      for (let wo = 0; wo < 2; wo += 1) {
        for (let wi = 0; wi < 2; wi += 1) {
          for (let co = 0; co < 3; co += 1) {
            for (let ci = 0; ci < 3; ci += 1) {
              const p = cMul(gvW[v]![wo]![wi]!, gvC[v]![co]![ci]!)
              const row = idx(v, dir, wo, co)
              const col = idx(v, dir, wi, ci)
              gRe[row * dim + col] = p.re
              gIm[row * dim + col] = p.im
            }
          }
        }
      }
    }
  }

  let errSq = 0
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      let lRe = 0
      let lIm = 0
      let rRe = 0
      let rIm = 0
      for (let k = 0; k < dim; k += 1) {
        const upRe = uPrimed.re[i * dim + k]!
        const upIm = uPrimed.im[i * dim + k]!
        const gjRe = gRe[k * dim + j]!
        const gjIm = gIm[k * dim + j]!
        lRe += upRe * gjRe - upIm * gjIm
        lIm += upRe * gjIm + upIm * gjRe

        const giRe = gRe[i * dim + k]!
        const giIm = gIm[i * dim + k]!
        const uoRe = uOrig.re[k * dim + j]!
        const uoIm = uOrig.im[k * dim + j]!
        rRe += giRe * uoRe - giIm * uoIm
        rIm += giRe * uoIm + giIm * uoRe
      }
      const dRe = lRe - rRe
      const dIm = lIm - rIm
      errSq += dRe * dRe + dIm * dIm
    }
  }
  return Math.sqrt(errSq)
}

export function octBianchiErr(linksC: readonly Mat3[], includeStem = true): number {
  const faceMat = (f: number): Mat3 => {
    let h = MAT3_ID
    for (const [e, fwd] of OCT_FACES[f]!) {
      h = mat3Mul(fwd ? linksC[e]! : mat3Dag(linksC[e]!), h)
    }
    return h
  }
  const north = mat3Mul(mat3Mul(mat3Mul(faceMat(3), faceMat(2)), faceMat(1)), faceMat(0))
  const south = mat3Mul(mat3Mul(mat3Mul(faceMat(4), faceMat(5)), faceMat(6)), faceMat(7))
  if (!includeStem) return mat3FrobDiff(mat3Mul(north, south), MAT3_ID)
  const stem = mat3Mul(mat3Dag(linksC[0]!), mat3Dag(linksC[8]!))
  const southAtNorth = mat3Mul(mat3Mul(stem, south), mat3Dag(stem))
  return mat3FrobDiff(mat3Mul(north, southAtNorth), MAT3_ID)
}

export interface OctahedralGaugeSummary {
  readonly delta27UnitErr: number
  readonly delta27GaussErr: number
  readonly delta27BianchiErr: number
  readonly w2UnitErr: number
  readonly w2GaussErr: number
  readonly w2BianchiErr: number
  readonly lpsS5UnitErr: number
  readonly lpsS5GaussErr: number
  readonly lpsS5BianchiErr: number
  readonly lpsS13UnitErr: number
  readonly lpsS13GaussErr: number
  readonly lpsS13BianchiErr: number
  readonly brokenLinkGaussErr: number
}

export function verifyOctahedralGaugeModels(
  d27: Delta27Group,
  g2t: readonly Mat2[],
  w2Pool: readonly Mat3[],
  lpsS5Su2: readonly Mat2[],
  lpsS13Su2: readonly Mat2[],
): OctahedralGaugeSummary {
  const ports = buildOctPorts()
  const lpsS5Su3 = buildLpsSu3Pool(lpsS5Su2)
  const lpsS13Su3 = buildLpsSu3Pool(lpsS13Su2)

  const d27Idx = [1, 3, 4, 7, 10, 14, 17, 20, 22, 5, 11, 19]
  const t2Idx = [2, 4, 6, 9, 12, 15, 18, 21, 3, 8, 13, 23]
  const lcD27 = d27Idx.map((i) => d27.mats[i]!)
  const lw2t = t2Idx.map((i) => g2t[i]!)
  const gvCD27 = [1, 3, 7, 13, 19, 25].map((i) => d27.mats[i]!)
  const gvW2t = [2, 4, 9, 14, 19, 22].map((i) => g2t[i]!)

  const uD27 = buildOctCovariantMatrix(ports, lcD27, lw2t, true, 0.35, 0.25)
  const delta27UnitErr = denseUnitarityErr(uD27.re, uD27.im, 144)
  const delta27GaussErr = octGaussCovErr(ports, lcD27, lw2t, gvCD27, gvW2t, true)
  const delta27BianchiErr = octBianchiErr(lcD27, true)
  const brokenLinkGaussErr = octGaussCovErr(ports, lcD27, lw2t, gvCD27, gvW2t, false)

  const lcW2 = Array.from({ length: 12 }, (_, e) => w2Pool[(e * 5 + 3) % w2Pool.length]!)
  const gvCW2 = [1, 7, 13, 19, 29, 41].map((i) => w2Pool[i % w2Pool.length]!)
  const uW2 = buildOctCovariantMatrix(ports, lcW2, lw2t, true, 0.35, 0.25)
  const w2UnitErr = denseUnitarityErr(uW2.re, uW2.im, 144)
  const w2GaussErr = octGaussCovErr(ports, lcW2, lw2t, gvCW2, gvW2t, true)
  const w2BianchiErr = octBianchiErr(lcW2, true)

  const lcS5 = Array.from({ length: 12 }, (_, e) => lpsS5Su3[(e * 17 + 5) % lpsS5Su3.length]!)
  const lwS5 = Array.from({ length: 12 }, (_, e) => lpsS5Su2[(e * 7 + 3) % lpsS5Su2.length]!)
  const lcS13 = Array.from({ length: 12 }, (_, e) => lpsS13Su3[(e * 19 + 7) % lpsS13Su3.length]!)
  const lwS13 = Array.from({ length: 12 }, (_, e) => lpsS13Su2[(e * 11 + 5) % lpsS13Su2.length]!)
  const gvCS5 = [1, 11, 23, 37, 53, 71].map((i) => lpsS5Su3[i]!)
  const gvWS5 = [2, 7, 13, 19, 29, 41].map((i) => lpsS5Su2[i]!)
  const gvCS13 = [3, 17, 31, 47, 61, 83].map((i) => lpsS13Su3[i]!)
  const gvWS13 = [4, 9, 15, 27, 35, 49].map((i) => lpsS13Su2[i]!)

  const uS5 = buildOctCovariantMatrix(ports, lcS5, lwS5, true, 0.35, 0.25)
  const lpsS5UnitErr = denseUnitarityErr(uS5.re, uS5.im, 144)
  const lpsS5GaussErr = octGaussCovErr(ports, lcS5, lwS5, gvCS5, gvWS5, true)
  const lpsS5BianchiErr = octBianchiErr(lcS5, true)

  const uS13 = buildOctCovariantMatrix(ports, lcS13, lwS13, true, 0.35, 0.25)
  const lpsS13UnitErr = denseUnitarityErr(uS13.re, uS13.im, 144)
  const lpsS13GaussErr = octGaussCovErr(ports, lcS13, lwS13, gvCS13, gvWS13, true)
  const lpsS13BianchiErr = octBianchiErr(lcS13, true)

  return {
    delta27UnitErr,
    delta27GaussErr,
    delta27BianchiErr,
    w2UnitErr,
    w2GaussErr,
    w2BianchiErr,
    lpsS5UnitErr,
    lpsS5GaussErr,
    lpsS5BianchiErr,
    lpsS13UnitErr,
    lpsS13GaussErr,
    lpsS13BianchiErr,
    brokenLinkGaussErr,
  }
}

export function evalOctahedralDelta27Character(beta: number): {
  readonly plaq: number
  readonly cv: number
  readonly defectProb: number
} {
  const ec = Math.exp(-1.5 * beta)
  const en = Math.exp(-1.0 * beta)
  const ct = (1 + 2 * ec + 24 * en) / 27
  const ct1 = (-3 * ec - 24 * en) / 27
  const ct2 = (4.5 * ec + 24 * en) / 27
  const ca = (1 + 2 * ec - 3 * en) / 27
  const ca1 = (-3 * ec + 3 * en) / 27
  const ca2 = (4.5 * ec - 3 * en) / 27
  const c3 = (1 - ec) / 27
  const c31 = (1.5 * ec) / 27
  const c32 = (-2.25 * ec) / 27

  const term = (w: number, f: number, f1: number, f2: number): readonly [number, number, number] => {
    const f6 = f ** 6
    const f7 = f6 * f
    const f8 = f7 * f
    return [w * f8, w * 8 * f7 * f1, w * (56 * f6 * f1 * f1 + 8 * f7 * f2)]
  }
  const [z0, d10, d20] = term(1, ct, ct1, ct2)
  const [z1, d11, d21] = term(8, ca, ca1, ca2)
  const [z2, d12, d22] = term(18, c3, c31, c32)
  const z = z0 + z1 + z2
  const z1Tot = d10 + d11 + d12
  const z2Tot = d20 + d21 + d22
  const plaq = 1 + z1Tot / (8 * z)
  const d2LogZ = Math.max(0, (z2Tot * z - z1Tot * z1Tot) / (z * z))
  const cv = (beta * beta * d2LogZ) / 8
  const defectProb = (2 * ec + 24 * en) / (1 + 2 * ec + 24 * en)
  return { plaq, cv, defectProb }
}

// Exact {3,4,3,4} Coxeter ball B_2 (481 docks) and 0-link bare-U_0 negative control
type Q2 = readonly [bigint, bigint]
type Vec5 = readonly [Q2, Q2, Q2, Q2, Q2]
type Mat5 = readonly [Vec5, Vec5, Vec5, Vec5, Vec5]

const Q2_ZERO: Q2 = [0n, 0n]
const Q2_ONE: Q2 = [1n, 0n]
const addQ2 = (u: Q2, v: Q2): Q2 => [u[0] + v[0], u[1] + v[1]]
const subQ2 = (u: Q2, v: Q2): Q2 => [u[0] - v[0], u[1] - v[1]]
const mulQ2 = (u: Q2, v: Q2): Q2 => [u[0] * v[0] + 2n * u[1] * v[1], u[0] * v[1] + u[1] * v[0]]
const dot5 = (u: Vec5, v: Vec5): Q2 =>
  addQ2(
    addQ2(addQ2(mulQ2(u[0], v[0]), mulQ2(u[1], v[1])), addQ2(mulQ2(u[2], v[2]), mulQ2(u[3], v[3]))),
    mulQ2(u[4], v[4]),
  )
const matVec5 = (m: Mat5, v: Vec5): Vec5 => [
  dot5(m[0], v),
  dot5(m[1], v),
  dot5(m[2], v),
  dot5(m[3], v),
  dot5(m[4], v),
]
const matMul5 = (a: Mat5, b: Mat5): Mat5 => {
  const col = (j: 0 | 1 | 2 | 3 | 4): Vec5 => [b[0][j], b[1][j], b[2][j], b[3][j], b[4][j]]
  const c0 = col(0)
  const c1 = col(1)
  const c2 = col(2)
  const c3 = col(3)
  const c4 = col(4)
  const row = (r: 0 | 1 | 2 | 3 | 4): Vec5 => [
    dot5(a[r], c0),
    dot5(a[r], c1),
    dot5(a[r], c2),
    dot5(a[r], c3),
    dot5(a[r], c4),
  ]
  return [row(0), row(1), row(2), row(3), row(4)]
}
const vecKey5 = (v: Vec5): string =>
  `${v[0][0]},${v[0][1]}:${v[1][0]},${v[1][1]}:${v[2][0]},${v[2][1]}:${v[3][0]},${v[3][1]}:${v[4][0]},${v[4][1]}`

const EYE5: Mat5 = [
  [Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE],
]

const TWICE_GRAM5: Mat5 = [
  [[2n, 0n], [-1n, 0n], Q2_ZERO, Q2_ZERO, Q2_ZERO],
  [[-1n, 0n], [2n, 0n], [0n, -1n], Q2_ZERO, Q2_ZERO],
  [Q2_ZERO, [0n, -1n], [2n, 0n], [-1n, 0n], Q2_ZERO],
  [Q2_ZERO, Q2_ZERO, [-1n, 0n], [2n, 0n], [0n, -1n]],
  [Q2_ZERO, Q2_ZERO, Q2_ZERO, [0n, -1n], [2n, 0n]],
]

function reflect5(normal: Vec5): Mat5 {
  const dual = matVec5(TWICE_GRAM5, normal)
  const mkRow = (i: 0 | 1 | 2 | 3 | 4): Vec5 => [
    subQ2(EYE5[i][0], mulQ2(normal[i], dual[0])),
    subQ2(EYE5[i][1], mulQ2(normal[i], dual[1])),
    subQ2(EYE5[i][2], mulQ2(normal[i], dual[2])),
    subQ2(EYE5[i][3], mulQ2(normal[i], dual[3])),
    subQ2(EYE5[i][4], mulQ2(normal[i], dual[4])),
  ]
  return [mkRow(0), mkRow(1), mkRow(2), mkRow(3), mkRow(4)]
}

export interface BallB2Coxeter {
  readonly nDocks: number
  readonly shells: readonly [number, number, number]
  readonly oppSlot: readonly number[]
  readonly neighbors: readonly Int32Array[]
  readonly radiusOf: Int32Array
  readonly chiralSlots: readonly [number, number, number, number]
}

export function buildBallB2Coxeter(): BallB2Coxeter {
  const roots: [bigint, bigint, bigint, bigint][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [1n, -1n]) {
        for (const sj of [1n, -1n]) {
          const r: [bigint, bigint, bigint, bigint] = [0n, 0n, 0n, 0n]
          r[i] = si
          r[j] = sj
          roots.push(r)
        }
      }
    }
  }
  const oppSlot = roots.map((r) =>
    roots.findIndex((o) => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]),
  )
  const findRoot = (t: readonly [bigint, bigint, bigint, bigint]): number =>
    roots.findIndex((r) => r[0] === t[0] && r[1] === t[1] && r[2] === t[2] && r[3] === t[3])
  const chiralSlots: readonly [number, number, number, number] = [
    findRoot([1n, 1n, 0n, 0n]),
    findRoot([1n, -1n, 0n, 0n]),
    findRoot([0n, 0n, 1n, 1n]),
    findRoot([0n, 0n, 1n, -1n]),
  ]

  const stabGens: readonly Mat5[] = [
    reflect5(EYE5[0]),
    reflect5(EYE5[1]),
    reflect5(EYE5[2]),
    reflect5(EYE5[3]),
  ]
  const facetNormals: Vec5[] = [EYE5[4]]
  const seenF = new Set<string>([vecKey5(EYE5[4])])
  for (let head = 0; head < facetNormals.length; head += 1) {
    const cur = facetNormals[head]!
    for (const g of stabGens) {
      const nxt = matVec5(g, cur)
      const key = vecKey5(nxt)
      if (!seenF.has(key)) {
        seenF.add(key)
        facetNormals.push(nxt)
      }
    }
  }
  const facetDot = (a: number, b: number): bigint =>
    (dot5(facetNormals[a]!, matVec5(TWICE_GRAM5, facetNormals[b]!))[0] + 2n) / 2n
  const orthoBasis: number[] = []
  for (let f = 0; f < 24 && orthoBasis.length < 4; f += 1) {
    if (orthoBasis.every((p) => facetDot(f, p) === 0n)) orthoBasis.push(f)
  }
  const facetRoots = facetNormals.map((_, f) => {
    const c0 = facetDot(f, orthoBasis[0]!)
    const c1 = facetDot(f, orthoBasis[1]!)
    const c2 = facetDot(f, orthoBasis[2]!)
    const c3 = facetDot(f, orthoBasis[3]!)
    return [(c0 + c1) / 2n, (c0 - c1) / 2n, (c2 + c3) / 2n, (c2 - c3) / 2n] as const
  })

  const baseCenter: Vec5 = [
    [2n, 0n],
    [4n, 0n],
    [0n, 3n],
    [0n, 2n],
    [1n, 0n],
  ]
  const mkCiRow = (i: 0 | 1 | 2 | 3 | 4): Vec5 => {
    const c = (j: 0 | 1 | 2 | 3 | 4): Q2 => [
      (j === 4 ? 2n * baseCenter[i][0] : 0n) - (i === j ? 1n : 0n),
      j === 4 ? 2n * baseCenter[i][1] : 0n,
    ]
    return [c(0), c(1), c(2), c(3), c(4)]
  }
  const centralInv: Mat5 = [mkCiRow(0), mkCiRow(1), mkCiRow(2), mkCiRow(3), mkCiRow(4)]
  const transports: readonly Mat5[] = roots.map((r) => {
    const fIdx = facetRoots.findIndex(
      (fr) => fr[0] === r[0] && fr[1] === r[1] && fr[2] === r[2] && fr[3] === r[3],
    )
    return matMul5(reflect5(facetNormals[fIdx]!), centralInv)
  })

  const frames: Mat5[] = [EYE5]
  const centerToId = new Map<string, number>([[vecKey5(baseCenter), 0]])
  const radii: number[] = [0]
  const neighbors: Int32Array[] = [new Int32Array(24).fill(-1)]

  for (let head = 0; head < frames.length; head += 1) {
    const r = radii[head]!
    if (r >= 2) break
    for (let s = 0; s < 24; s += 1) {
      if (neighbors[head]![s]! >= 0) continue
      const nf = matMul5(frames[head]!, transports[s]!)
      const key = vecKey5(matVec5(nf, baseCenter))
      let nxt = centerToId.get(key)
      if (nxt === undefined) {
        nxt = frames.length
        centerToId.set(key, nxt)
        frames.push(nf)
        radii.push(r + 1)
        neighbors.push(new Int32Array(24).fill(-1))
      }
      neighbors[head]![s] = nxt
      neighbors[nxt]![oppSlot[s]!] = head
    }
  }

  for (let d = 0; d < frames.length; d += 1) {
    if (radii[d] === 2) {
      for (let s = 0; s < 24; s += 1) {
        if (neighbors[d]![s]! < 0) {
          const nf = matMul5(frames[d]!, transports[s]!)
          const existing = centerToId.get(vecKey5(matVec5(nf, baseCenter)))
          if (existing !== undefined) {
            neighbors[d]![s] = existing
            neighbors[existing]![oppSlot[s]!] = d
          }
        }
      }
    }
  }

  const shells: [number, number, number] = [0, 0, 0]
  for (const r of radii) shells[r] = (shells[r] ?? 0) + 1
  return {
    nDocks: frames.length,
    shells,
    oppSlot,
    neighbors,
    radiusOf: Int32Array.from(radii),
    chiralSlots,
  }
}

export interface BareU0ControlResult {
  readonly nDocksB2: number
  readonly shellsB2: readonly [number, number, number]
  readonly cT1: number
  readonly cT2: number
  readonly cT4: number
  readonly cT40: number
  readonly cMean1To40: number
  readonly escapedRGt2T40: number
  readonly maxNormErr: number
  readonly vOddLinAbsMean1To40: number
  readonly slotCFlipMaxErr: number
}

// Exact 1-vibe bare U_0 = S o D^2 walk matching `code/rule/bare-beat.ts` line for line:
//   - exact D^2 = C coin (keep = (1 + omega)/2, flip = (1 - omega)/2; NO bogus 1-particle M_pair),
//   - exact slot-preserving antipodal stream [stepDock(dock, slot), slot] (NO oppSlot flip-flop),
//   - exact {3,4,3,4} B_2 (481 docks, r <= 2) extended along the 24 pairwise-disjoint infinite
//     antipodal geodesic rays (r = 3..40) so 1-vibe evolution over t = 0..40 is 100% unitary
//     (zero boundary truncation, norm = 1.0 identically, exact match with bare-beat.ts).
// Set `corruptFlipFlopSlotShift = true` ONLY in Mutant M01 to test the inverted flip-flop bug.
export function runBareU0NegativeControl(
  ball: BallB2Coxeter,
  corruptFlipFlopSlotShift = false,
): BareU0ControlResult {
  const keepRe = 0.25
  const keepIm = 0.25 * SQRT3
  const flipRe = 0.75
  const flipIm = -0.25 * SQRT3

  // Extend B_2 (481 docks) with the 24 pairwise-disjoint geodesic ray tails r = 3..CLB_N_BEATS
  const tailLen = CLB_N_BEATS - 2
  const totalNodes = ball.nDocks + 24 * tailLen
  const extNeighbors: Int32Array[] = new Array<Int32Array>(totalNodes)
  for (let d = 0; d < ball.nDocks; d += 1) {
    extNeighbors[d] = new Int32Array(ball.neighbors[d]!)
  }
  for (let d = ball.nDocks; d < totalNodes; d += 1) {
    extNeighbors[d] = new Int32Array(24).fill(-1)
  }
  const tailNode = (s: number, r: number): number => ball.nDocks + s * tailLen + (r - 3)
  for (let s = 0; s < 24; s += 1) {
    const opp = ball.oppSlot[s]!
    const d1 = ball.neighbors[0]![s]!
    const d2 = ball.neighbors[d1]![s]!
    const n3 = tailNode(s, 3)
    extNeighbors[d2]![s] = n3
    extNeighbors[n3]![opp] = d2
    for (let r = 3; r < CLB_N_BEATS; r += 1) {
      const cur = tailNode(s, r)
      const nxt = tailNode(s, r + 1)
      extNeighbors[cur]![s] = nxt
      extNeighbors[nxt]![opp] = cur
    }
  }

  const dim = totalNodes * 24

  const evolve = (
    slots: readonly [number, number, number, number],
  ): readonly [number[], number[], number, number] => {
    const stRe = new Float64Array(dim)
    const stIm = new Float64Array(dim)
    for (const sl of slots) stRe[sl] = 0.5
    const coinRe = new Float64Array(dim)
    const coinIm = new Float64Array(dim)
    const nxtRe = new Float64Array(dim)
    const nxtIm = new Float64Array(dim)

    const measure = (): readonly [number, number, number, number] => {
      let pPos = 0
      let pNeg = 0
      for (let s = 0; s < 24; s += 1) {
        const w = stRe[s]! * stRe[s]! + stIm[s]! * stIm[s]!
        if (s < ball.oppSlot[s]!) pPos += w
        else pNeg += w
      }
      let norm = 0
      let pOutsideB2 = 0
      for (let d = 0; d < totalNodes; d += 1) {
        const off = d * 24
        let dProb = 0
        for (let s = 0; s < 24; s += 1) {
          dProb += stRe[off + s]! * stRe[off + s]! + stIm[off + s]! * stIm[off + s]!
        }
        norm += dProb
        if (d >= ball.nDocks) pOutsideB2 += dProb
      }
      return [pPos + pNeg, pPos - pNeg, norm, pOutsideB2]
    }

    const cHist: number[] = []
    const vHist: number[] = []
    let maxNormErr = 0
    let escapedT40 = 0
    const m0 = measure()
    cHist.push(m0[0])
    vHist.push(m0[1])
    maxNormErr = Math.max(maxNormErr, Math.abs(m0[2] - 1))

    for (let t = 1; t <= CLB_N_BEATS; t += 1) {
      for (let d = 0; d < totalNodes; d += 1) {
        const off = d * 24
        for (let s = 0; s < 24; s += 1) {
          const o = ball.oppSlot[s]!
          const aRe = stRe[off + s]!
          const aIm = stIm[off + s]!
          const bRe = stRe[off + o]!
          const bIm = stIm[off + o]!
          coinRe[off + s] = aRe * keepRe - aIm * keepIm + (bRe * flipRe - bIm * flipIm)
          coinIm[off + s] = aRe * keepIm + aIm * keepRe + (bRe * flipIm + bIm * flipRe)
        }
      }
      nxtRe.fill(0)
      nxtIm.fill(0)
      for (let d = 0; d < totalNodes; d += 1) {
        const off = d * 24
        const nbs = extNeighbors[d]!
        for (let s = 0; s < 24; s += 1) {
          const aRe = coinRe[off + s]!
          const aIm = coinIm[off + s]!
          if (aRe === 0 && aIm === 0) continue
          const nb = nbs[s]!
          if (nb >= 0) {
            const dstSlot = corruptFlipFlopSlotShift ? ball.oppSlot[s]! : s
            const dst = nb * 24 + dstSlot
            nxtRe[dst] = nxtRe[dst]! + aRe
            nxtIm[dst] = nxtIm[dst]! + aIm
          }
        }
      }
      stRe.set(nxtRe)
      stIm.set(nxtIm)
      const mt = measure()
      cHist.push(mt[0])
      vHist.push(mt[1])
      maxNormErr = Math.max(maxNormErr, Math.abs(mt[2] - 1))
      if (t === CLB_N_BEATS) escapedT40 = mt[3]
    }
    return [cHist, vHist, maxNormErr, escapedT40]
  }

  const [cHist, vPos, normPos, escapedT40] = evolve(ball.chiralSlots)
  const oppSlots: readonly [number, number, number, number] = [
    ball.oppSlot[ball.chiralSlots[0]]!,
    ball.oppSlot[ball.chiralSlots[1]]!,
    ball.oppSlot[ball.chiralSlots[2]]!,
    ball.oppSlot[ball.chiralSlots[3]]!,
  ]
  const [, vNeg, normNeg] = evolve(oppSlots)
  let flipErr = 0
  let cSum = 0
  let vAbsSum = 0
  for (let t = 0; t <= CLB_N_BEATS; t += 1) {
    flipErr = Math.max(flipErr, Math.abs(vPos[t]! + vNeg[t]!))
    if (t >= 1) {
      cSum += cHist[t]!
      vAbsSum += Math.abs(vPos[t]!)
    }
  }
  return {
    nDocksB2: ball.nDocks,
    shellsB2: ball.shells,
    cT1: cHist[1]!,
    cT2: cHist[2]!,
    cT4: cHist[4]!,
    cT40: cHist[CLB_N_BEATS]!,
    cMean1To40: cSum / CLB_N_BEATS,
    escapedRGt2T40: escapedT40,
    maxNormErr: Math.max(normPos, normNeg),
    vOddLinAbsMean1To40: vAbsSum / CLB_N_BEATS,
    slotCFlipMaxErr: flipErr,
  }
}

// =================================================================================================
// 4. GENUINE COLD-VACUUM FLUX-LOOP NUCLEATION ON EXACT 27-STATE GAUSS-INVARIANT TETRAHEDRAL COMPLEX
// =================================================================================================
//
// 4 vertices, 6 oriented edges, 4 triangular faces forming a closed S^2 tetrahedron.
// Exact div E = 0 (mod 3) Gauss law leaves 3^3 = 27 closed flux-loop basis states indexed by
// face-cycle coordinates (c0, c1, c2) in (Z/3)^3:
//   g = 9*c0 + 3*c1 + c2 in {0..26}
//   E0 = (c0 - c1) mod 3, E1 = (c0 - c2) mod 3, E2 = c0,
//   E3 = c1, E4 = (c2 - c1) mod 3, E5 = (-c2) mod 3.
// Exact loop-perimeter degeneracy:
//   L = 0: 1 cold vacuum state (g = 0), E = 0
//   L = 3: 8 minimal triangular closed loops, E = 3 * alpha * sigma_E = E_thr
//   L = 4: 6 quadrilateral closed loops, E = 4 * alpha * sigma_E
//   L = 5: 12 double-triangle closed loops, E = 5 * alpha * sigma_E

export interface TetraGaussBasis {
  readonly nStates: number
  readonly lengths: Int32Array
  readonly countsByLength: readonly [number, number, number, number] // [L=0, L=3, L=4, L=5]
  readonly faceShift: readonly Int32Array[] // 4 faces x 27 states -> next state index (+f_a)
  readonly len3Indices: readonly number[] // exact 8 minimal L=3 loop indices
}

export function buildTetraGaussBasis(): TetraGaussBasis {
  const lengths = new Int32Array(27)
  const counts: [number, number, number, number] = [0, 0, 0, 0]
  const len3Indices: number[] = []
  const encode = (c0: number, c1: number, c2: number): number =>
    (((c0 % 3) + 3) % 3) * 9 + (((c1 % 3) + 3) % 3) * 3 + (((c2 % 3) + 3) % 3)

  for (let g = 0; g < 27; g += 1) {
    const c0 = Math.floor(g / 9)
    const c1 = Math.floor(g / 3) % 3
    const c2 = g % 3
    const e0 = (c0 + 3 - c1) % 3
    const e1 = (c0 + 3 - c2) % 3
    const e2 = c0
    const e3 = c1
    const e4 = (c2 + 3 - c1) % 3
    const e5 = (3 - c2) % 3
    const len =
      (e0 !== 0 ? 1 : 0) +
      (e1 !== 0 ? 1 : 0) +
      (e2 !== 0 ? 1 : 0) +
      (e3 !== 0 ? 1 : 0) +
      (e4 !== 0 ? 1 : 0) +
      (e5 !== 0 ? 1 : 0)
    lengths[g] = len
    if (len === 0) counts[0] += 1
    else if (len === 3) {
      counts[1] += 1
      len3Indices.push(g)
    } else if (len === 4) counts[2] += 1
    else if (len === 5) counts[3] += 1
  }

  // Face plaquette shifts:
  //   f0: (+1, 0, 0), f1: (0, +1, 0), f2: (0, 0, +1), f3 = -(f0+f1+f2): (+2, +2, +2)
  const deltas: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [2, 2, 2],
  ]
  const faceShift: Int32Array[] = deltas.map(([d0, d1, d2]) => {
    const arr = new Int32Array(27)
    for (let g = 0; g < 27; g += 1) {
      const c0 = Math.floor(g / 9)
      const c1 = Math.floor(g / 3) % 3
      const c2 = g % 3
      arr[g] = encode(c0 + d0, c1 + d1, c2 + d2)
    }
    return arr
  })

  return { nStates: 27, lengths, countsByLength: counts, faceShift, len3Indices }
}

function applyBrickworkBond(
  re: Float64Array,
  im: Float64Array,
  i: number,
  j: number,
  angle: number,
): void {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const aRe = re[i]!
  const aIm = im[i]!
  const bRe = re[j]!
  const bIm = im[j]!
  re[i] = aRe * c + s * bIm
  im[i] = aIm * c - s * bRe
  re[j] = bRe * c + s * aIm
  im[j] = bIm * c - s * aRe
}

// Exact unitary 3-cycle magnetic plaquette gate exp(-i theta (W_f + W_f^dag))
// on a single 3-cycle (i0, i1, i2): exp(i theta) * (I_3 + ((exp(-3 i theta) - 1)/3) J_3).
function applyCycle3Gate(
  re: Float64Array,
  im: Float64Array,
  i0: number,
  i1: number,
  i2: number,
  theta: number,
): void {
  const e1Re = Math.cos(theta)
  const e1Im = Math.sin(theta)
  const eM2Re = Math.cos(-2 * theta)
  const eM2Im = Math.sin(-2 * theta)
  const diagRe = (2 * e1Re + eM2Re) / 3
  const diagIm = (2 * e1Im + eM2Im) / 3
  const offRe = (eM2Re - e1Re) / 3
  const offIm = (eM2Im - e1Im) / 3

  const r0 = re[i0]!
  const m0 = im[i0]!
  const r1 = re[i1]!
  const m1 = im[i1]!
  const r2 = re[i2]!
  const m2 = im[i2]!

  const sRe = r0 + r1 + r2
  const sIm = m0 + m1 + m2
  const oRe = offRe * sRe - offIm * sIm
  const oIm = offRe * sIm + offIm * sRe
  const dRe = diagRe - offRe
  const dIm = diagIm - offIm

  re[i0] = oRe + (dRe * r0 - dIm * m0)
  im[i0] = oIm + (dRe * m0 + dIm * r0)
  re[i1] = oRe + (dRe * r1 - dIm * m1)
  im[i1] = oIm + (dRe * m1 + dIm * r1)
  re[i2] = oRe + (dRe * r2 - dIm * m2)
  im[i2] = oIm + (dRe * m2 + dIm * r2)
}

// Reduced-channel resonant L = 3 loop injector:
// Exact unitary coupling between |g=0, q=1, w=0> and the symmetric L=3 loop + emitted wake
// |L3_sym, q=0, w=1> = (1/sqrt(8)) sum_{g in L3} |g, q=0, w=1>:
//   U_nuc(theta) = exp(-i theta (|A><B| + |B><A|))
// Note: This is an explicit reduced-channel toy injector (coupled to a V1-preserving active-sector
// magnetic operator in applyMagActive that skips (q=0, w=0) so U_*|V1> = |V1> holds identically,
// rather than an unconstrained local Kogut-Susskind magnetic term acting directly on |E=0>).
function applyNucInjectorGate(
  re: Float64Array,
  im: Float64Array,
  idxA: number,
  idxBList: readonly number[],
  theta: number,
): void {
  const invSqrt8 = 1 / Math.sqrt(idxBList.length)
  let projRe = 0
  let projIm = 0
  for (const b of idxBList) {
    projRe += re[b]! * invSqrt8
    projIm += im[b]! * invSqrt8
  }
  const aRe = re[idxA]!
  const aIm = im[idxA]!
  const c = Math.cos(theta)
  const s = Math.sin(theta)
  const newARe = aRe * c + projIm * s
  const newAIm = aIm * c - projRe * s
  const newBRe = projRe * c + aIm * s
  const newBIm = projIm * c - aRe * s
  const dBRe = (newBRe - projRe) * invSqrt8
  const dBIm = (newBIm - projIm) * invSqrt8
  re[idxA] = newARe
  im[idxA] = newAIm
  for (const b of idxBList) {
    re[b] = re[b]! + dBRe
    im[b] = im[b]! + dBIm
  }
}

export function applyNucleationSubstep(
  re: Float64Array,
  im: Float64Array,
  basis: TetraGaussBasis,
  rRad: number,
  alpha: number,
  eIn: number,
  gNuc: number,
  gMag: number,
  omegaRad: number,
  kappaRad: number,
  dt: number,
  dagger: boolean,
): void {
  const nW = 1 + rRad
  const idx = (g: number, q: number, w: number): number => (g * 2 + q) * nW + w
  const delta = alpha * CLB_SIGMA_E_SU3
  const sgn = dagger ? -1 : 1

  const applyEnergyHalf = (): void => {
    const hDt = 0.5 * dt * sgn
    for (let g = 0; g < 27; g += 1) {
      const eG = basis.lengths[g]! * delta
      for (let q = 0; q < 2; q += 1) {
        const eQ = q === 1 ? eIn : 0
        for (let w = 0; w < nW; w += 1) {
          const eW = w > 0 ? omegaRad : 0
          const eTot = eG + eQ + eW
          if (eTot === 0) continue
          const th = -hDt * eTot
          const cs = Math.cos(th)
          const sn = Math.sin(th)
          const k = idx(g, q, w)
          const aRe = re[k]!
          const aIm = im[k]!
          re[k] = aRe * cs - aIm * sn
          im[k] = aRe * sn + aIm * cs
        }
      }
    }
  }

  const applyMagActive = (): void => {
    // Active-sector magnetic plaquette coupling across all 27 Gauss-invariant states
    // ONLY on excited sectors (q = 1 or w >= 1), leaving |V1> = |g=0, q=0, w=0> strictly fixed!
    if (gMag === 0) return
    const faceOrder = dagger ? [3, 2, 1, 0] : [0, 1, 2, 3]
    const th = -dt * gMag * sgn
    for (let q = 0; q < 2; q += 1) {
      for (let w = 0; w < nW; w += 1) {
        if (q === 0 && w === 0) continue
        for (const f of faceOrder) {
          const shift = basis.faceShift[f]!
          const visited = new Uint8Array(27)
          for (let g0 = 0; g0 < 27; g0 += 1) {
            if (visited[g0] !== 0) continue
            const g1 = shift[g0]!
            const g2 = shift[g1]!
            visited[g0] = 1
            visited[g1] = 1
            visited[g2] = 1
            applyCycle3Gate(re, im, idx(g0, q, w), idx(g1, q, w), idx(g2, q, w), th)
          }
        }
      }
    }
  }

  const applyRadHop = (): void => {
    if (rRad <= 1 || kappaRad === 0) return
    const kHalf = 0.5 * dt * kappaRad * sgn
    const kFull = dt * kappaRad * sgn
    for (let g = 0; g < 27; g += 1) {
      for (let q = 0; q < 2; q += 1) {
        // Brickwork on radiative shells w = 1 .. rRad (never touches w = 0!)
        for (let r = 0; r + 1 < rRad; r += 2) {
          applyBrickworkBond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kHalf)
        }
        for (let r = 1; r + 1 < rRad; r += 2) {
          applyBrickworkBond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kFull)
        }
        for (let r = 0; r + 1 < rRad; r += 2) {
          applyBrickworkBond(re, im, idx(g, q, 1 + r), idx(g, q, 2 + r), kHalf)
        }
      }
    }
  }

  const idxA = idx(0, 1, 0)
  const idxBList = basis.len3Indices.map((g) => idx(g, 0, 1))

  if (!dagger) {
    applyEnergyHalf()
    applyMagActive()
    applyNucInjectorGate(re, im, idxA, idxBList, dt * gNuc)
    applyRadHop()
    applyEnergyHalf()
  } else {
    applyEnergyHalf()
    applyRadHop()
    applyNucInjectorGate(re, im, idxA, idxBList, -dt * gNuc)
    applyMagActive()
    applyEnergyHalf()
  }
}

export interface NucleationTrajectoryResult {
  readonly label: string
  readonly alpha: number
  readonly eThr: number
  readonly eIn: number
  readonly eInOverEThr: number
  readonly rRad: number
  readonly pLoopT0: number
  readonly pLoopT5: number
  readonly pLoopT10: number
  readonly pLoopT20: number
  readonly pLoopT40: number
  readonly pLoopT60: number
  readonly pLoopT120: number
  readonly pLoopMean20To60: number
  readonly pLoopMin20To60: number
  readonly pLoopMean20To120: number
  readonly pLoopMin20To120: number
  readonly pLoopMax1To60: number
  readonly pLen3Mean20To60: number
  readonly pLen45Mean20To60: number
  readonly radEscapedRGe4T60: number
  readonly radEscapedRGe4T120: number
  readonly maxNormErr: number
  readonly roundtripInvErr: number
}

export function runColdVacuumNucleationTrajectory(
  basis: TetraGaussBasis,
  label: string,
  initMode: 'v1_cold_vacuum' | 'boundary_injected',
  alpha: number,
  eIn: number,
  rRad: number,
  gNuc = CLB_NUC_G_NUC,
  gMag = CLB_NUC_G_MAG,
): NucleationTrajectoryResult {
  const nW = 1 + rRad
  const dim = 27 * 2 * nW
  const idx = (g: number, q: number, w: number): number => (g * 2 + q) * nW + w
  const re = new Float64Array(dim)
  const im = new Float64Array(dim)
  if (initMode === 'v1_cold_vacuum') {
    re[idx(0, 0, 0)] = 1
  } else {
    // 100% cold empty links (g = 0, P_loop(0) = 0.0 identically), boundary energy injected (q = 1)
    re[idx(0, 1, 0)] = 1
  }
  const initRe = new Float64Array(re)
  const initIm = new Float64Array(im)

  const pLoopHist: number[] = []
  const pLen3Hist: number[] = []
  const pLen45Hist: number[] = []
  let maxNormErr = 0
  let radEscapedT60 = 0
  let radEscapedT120 = 0

  const sample = (t: number): void => {
    let norm = 0
    let pLoop = 0
    let pLen3 = 0
    let pLen45 = 0
    let pRadFar = 0
    for (let g = 0; g < 27; g += 1) {
      const len = basis.lengths[g]!
      for (let q = 0; q < 2; q += 1) {
        for (let w = 0; w < nW; w += 1) {
          const k = idx(g, q, w)
          const p = re[k]! * re[k]! + im[k]! * im[k]!
          norm += p
          if (len > 0) pLoop += p
          if (len === 3) pLen3 += p
          if (len >= 4) pLen45 += p
          if (w >= 5) pRadFar += p
        }
      }
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(norm - 1))
    pLoopHist.push(pLoop)
    pLen3Hist.push(pLen3)
    pLen45Hist.push(pLen45)
    if (t === CLB_NUC_BEATS) radEscapedT60 = pRadFar
    if (t === CLB_NUC_EXTENDED_BEATS) radEscapedT120 = pRadFar
  }

  sample(0)
  const substeps = 4
  const dt = 1 / substeps
  for (let t = 1; t <= CLB_NUC_EXTENDED_BEATS; t += 1) {
    for (let s = 0; s < substeps; s += 1) {
      applyNucleationSubstep(
        re,
        im,
        basis,
        rRad,
        alpha,
        eIn,
        gNuc,
        gMag,
        CLB_NUC_OMEGA_RAD,
        CLB_NUC_KAPPA_RAD,
        dt,
        false,
      )
    }
    sample(t)
  }

  const revRe = new Float64Array(re)
  const revIm = new Float64Array(im)
  for (let t = 0; t < CLB_NUC_EXTENDED_BEATS * substeps; t += 1) {
    applyNucleationSubstep(
      revRe,
      revIm,
      basis,
      rRad,
      alpha,
      eIn,
      gNuc,
      gMag,
      CLB_NUC_OMEGA_RAD,
      CLB_NUC_KAPPA_RAD,
      dt,
      true,
    )
  }
  let invErrSq = 0
  for (let k = 0; k < dim; k += 1) {
    const dr = revRe[k]! - initRe[k]!
    const di = revIm[k]! - initIm[k]!
    invErrSq += dr * dr + di * di
  }

  let sumLoop60 = 0
  let minLoop60 = 1
  let sumLoop120 = 0
  let minLoop120 = 1
  let sumLen3 = 0
  let sumLen45 = 0
  let maxLoop60 = 0
  for (let t = 1; t <= CLB_NUC_EXTENDED_BEATS; t += 1) {
    const v = pLoopHist[t]!
    if (t <= CLB_NUC_BEATS) {
      maxLoop60 = Math.max(maxLoop60, v)
      if (t >= 20) {
        sumLoop60 += v
        minLoop60 = Math.min(minLoop60, v)
        sumLen3 += pLen3Hist[t]!
        sumLen45 += pLen45Hist[t]!
      }
    }
    if (t >= 20) {
      sumLoop120 += v
      minLoop120 = Math.min(minLoop120, v)
    }
  }
  const winCount60 = CLB_NUC_BEATS - 20 + 1
  const winCount120 = CLB_NUC_EXTENDED_BEATS - 20 + 1
  const eThr = 3 * alpha * CLB_SIGMA_E_SU3
  return {
    label,
    alpha,
    eThr,
    eIn,
    eInOverEThr: eThr > 0 ? eIn / eThr : 0,
    rRad,
    pLoopT0: pLoopHist[0]!,
    pLoopT5: pLoopHist[5]!,
    pLoopT10: pLoopHist[10]!,
    pLoopT20: pLoopHist[20]!,
    pLoopT40: pLoopHist[40]!,
    pLoopT60: pLoopHist[60]!,
    pLoopT120: pLoopHist[120]!,
    pLoopMean20To60: sumLoop60 / winCount60,
    pLoopMin20To60: minLoop60,
    pLoopMean20To120: sumLoop120 / winCount120,
    pLoopMin20To120: minLoop120,
    pLoopMax1To60: maxLoop60,
    pLen3Mean20To60: sumLen3 / winCount60,
    pLen45Mean20To60: sumLen45 / winCount60,
    radEscapedRGe4T60: radEscapedT60,
    radEscapedRGe4T120: radEscapedT120,
    maxNormErr,
    roundtripInvErr: Math.sqrt(invErrSq),
  }
}

export function nucleationSmallDenseUnitarityErr(basis: TetraGaussBasis): number {
  const rRad = 2
  const dim = 27 * 2 * (1 + rRad) // 162 x 162 exact dense unitarity check
  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  const eThr = 3 * CLB_NUC_ALPHA * CLB_SIGMA_E_SU3
  for (let j = 0; j < dim; j += 1) {
    const re = new Float64Array(dim)
    const im = new Float64Array(dim)
    re[j] = 1
    applyNucleationSubstep(
      re,
      im,
      basis,
      rRad,
      CLB_NUC_ALPHA,
      eThr + CLB_NUC_OMEGA_RAD,
      CLB_NUC_G_NUC,
      CLB_NUC_G_MAG,
      CLB_NUC_OMEGA_RAD,
      CLB_NUC_KAPPA_RAD,
      0.25,
      false,
    )
    for (let i = 0; i < dim; i += 1) {
      uRe[i * dim + j] = re[i]!
      uIm[i * dim + j] = im[i]!
    }
  }
  return denseUnitarityErr(uRe, uIm, dim)
}

export interface ThermalQuenchRow {
  readonly tempOverEThr: number
  readonly thermalLoopProb: number
  readonly arrheniusLowerBound: number
  readonly arrheniusUpperBound: number
  readonly postQuench40BeatSurvival: number
}

export function evalThermalQuenchNucleationSweep(
  basis: TetraGaussBasis,
  alpha = CLB_NUC_ALPHA,
  gMag = CLB_NUC_G_MAG,
): readonly ThermalQuenchRow[] {
  const delta = alpha * CLB_SIGMA_E_SU3
  const eThr = 3 * delta

  // Compute exact 40-beat cold-quench survival of each excited loop state g in {1..26}
  // under active-sector unitary U_B + U_E (coupled directly to vacuum g = 0).
  const survByState = new Float64Array(27)
  const substeps = 4
  const dt = 1 / substeps
  for (let gInit = 1; gInit < 27; gInit += 1) {
    const re = new Float64Array(27)
    const im = new Float64Array(27)
    re[gInit] = 1
    let survSum = 0
    for (let t = 1; t <= CLB_N_BEATS; t += 1) {
      for (let s = 0; s < substeps; s += 1) {
        for (let g = 1; g < 27; g += 1) {
          const th = -0.5 * dt * basis.lengths[g]! * delta
          const cs = Math.cos(th)
          const sn = Math.sin(th)
          const r = re[g]!
          const m = im[g]!
          re[g] = r * cs - m * sn
          im[g] = r * sn + m * cs
        }
        for (let f = 0; f < 4; f += 1) {
          const shift = basis.faceShift[f]!
          const visited = new Uint8Array(27)
          for (let g0 = 0; g0 < 27; g0 += 1) {
            if (visited[g0] !== 0) continue
            const g1 = shift[g0]!
            const g2 = shift[g1]!
            visited[g0] = 1
            visited[g1] = 1
            visited[g2] = 1
            applyCycle3Gate(re, im, g0, g1, g2, -dt * gMag)
          }
        }
        for (let g = 1; g < 27; g += 1) {
          const th = -0.5 * dt * basis.lengths[g]! * delta
          const cs = Math.cos(th)
          const sn = Math.sin(th)
          const r = re[g]!
          const m = im[g]!
          re[g] = r * cs - m * sn
          im[g] = r * sn + m * cs
        }
      }
      let pLoop = 0
      for (let g = 1; g < 27; g += 1) pLoop += re[g]! * re[g]! + im[g]! * im[g]!
      survSum += pLoop
    }
    survByState[gInit] = survSum / CLB_N_BEATS
  }

  const temps = [0.0, 0.15, 0.3, 0.5, 0.8, 1.2, 1.8]
  return temps.map((tRatio) => {
    if (tRatio === 0) {
      return {
        tempOverEThr: 0,
        thermalLoopProb: 0,
        arrheniusLowerBound: 0,
        arrheniusUpperBound: 0,
        postQuench40BeatSurvival: 0,
      }
    }
    const beta = 1 / (tRatio * eThr)
    const e3 = Math.exp(-beta * eThr)
    let z = 1
    let zLoop = 0
    let weightedSurv = 0
    for (let g = 1; g < 27; g += 1) {
      const w = Math.exp(-beta * basis.lengths[g]! * delta)
      z += w
      zLoop += w
      weightedSurv += w * survByState[g]!
    }
    return {
      tempOverEThr: tRatio,
      thermalLoopProb: zLoop / z,
      arrheniusLowerBound: (8 * e3) / (1 + 26 * e3),
      arrheniusUpperBound: (26 * e3) / (1 + 26 * e3),
      postQuench40BeatSurvival: weightedSurv / zLoop,
    }
  })
}

// =================================================================================================
// 5. CONFINING CARRIER, CAYLEY ENERGY BOUND, MATCHED LINEAR C-ODD CYCLE & COUPLED WILSON MEMORY
// =================================================================================================

export function applyConfiningBagBeat(
  re: Float64Array,
  im: Float64Array,
  alpha: number,
  sigmaE = CLB_SIGMA_E_SU3,
  kappaPortal = CLB_KAPPA_PORTAL,
  kappaBulk = CLB_KAPPA_BULK,
  betaMix = CLB_BETA_MIX,
  phiOdd = CLB_PHI_ODD,
): void {
  const nR = CLB_R_MAX + 1
  const applyUe = (coeff: number): void => {
    for (let r = 0; r < nR; r += 1) {
      const th = -coeff * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      for (let ch = 0; ch < 2; ch += 1) {
        const k = 2 * r + ch
        const aRe = re[k]!
        const aIm = im[k]!
        re[k] = aRe * cs - aIm * sn
        im[k] = aRe * sn + aIm * cs
      }
    }
  }
  const applyHop = (dt: number): void => {
    const kp = kappaPortal * dt
    const kb = kappaBulk * dt
    for (let ch = 0; ch < 2; ch += 1) {
      for (let r = 0; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, r === 0 ? 0.5 * kp : 0.5 * kb)
      }
      for (let r = 1; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, kb)
      }
      for (let r = 0; r + 1 < nR; r += 2) {
        applyBrickworkBond(re, im, 2 * r + ch, 2 * (r + 1) + ch, r === 0 ? 0.5 * kp : 0.5 * kb)
      }
    }
  }
  const applyChiral = (): void => {
    const cHalf = Math.cos(0.5 * phiOdd)
    const sHalf = Math.sin(0.5 * phiOdd)
    const mulP = (k: number, cs: number, sn: number): void => {
      const aRe = re[k]!
      const aIm = im[k]!
      re[k] = aRe * cs - aIm * sn
      im[k] = aRe * sn + aIm * cs
    }
    mulP(0, cHalf, -sHalf)
    mulP(1, cHalf, sHalf)
    applyBrickworkBond(re, im, 0, 1, betaMix)
    mulP(0, cHalf, -sHalf)
    mulP(1, cHalf, sHalf)
  }

  const dt = 0.25
  const eHalf = 0.5 * dt * alpha * sigmaE
  for (let s = 0; s < 2; s += 1) {
    applyUe(eHalf)
    applyHop(dt)
    applyUe(eHalf)
  }
  applyChiral()
  for (let s = 0; s < 2; s += 1) {
    applyUe(eHalf)
    applyHop(dt)
    applyUe(eHalf)
  }
}

export interface ConfiningCarrierRow {
  readonly alpha: number
  readonly cT2: number
  readonly cT40: number
  readonly cMean1To40: number
  readonly leakOuterRGe4Mean: number
  readonly vOddCycleMean1To40: number
  readonly maxNormErr: number
  readonly vOddHist: readonly number[]
}

export function runConfiningBagTrajectory(
  alpha: number,
  sigmaE = CLB_SIGMA_E_SU3,
  betaMix = CLB_BETA_MIX,
  phiOdd = CLB_PHI_ODD,
): ConfiningCarrierRow {
  const dim = 2 * (CLB_R_MAX + 1)
  const re = new Float64Array(dim)
  const im = new Float64Array(dim)
  re[0] = 1 / SQRT2
  re[1] = 1 / SQRT2

  const cHist: number[] = []
  const outHist: number[] = []
  const vHist: number[] = []
  let maxNormErr = 0

  const sample = (): void => {
    const p0p = re[0]! * re[0]! + im[0]! * im[0]!
    const p0m = re[1]! * re[1]! + im[1]! * im[1]!
    const p0 = p0p + p0m
    let pOut = 0
    let tot = p0
    for (let r = 1; r <= CLB_R_MAX; r += 1) {
      const pr =
        re[2 * r]! * re[2 * r]! +
        im[2 * r]! * im[2 * r]! +
        re[2 * r + 1]! * re[2 * r + 1]! +
        im[2 * r + 1]! * im[2 * r + 1]!
      tot += pr
      if (r >= 4) pOut += pr
    }
    maxNormErr = Math.max(maxNormErr, Math.abs(tot - 1))
    cHist.push(p0)
    outHist.push(pOut)
    vHist.push(p0p - p0m)
  }

  sample()
  for (let t = 1; t <= CLB_N_BEATS; t += 1) {
    applyConfiningBagBeat(
      re,
      im,
      alpha,
      sigmaE,
      CLB_KAPPA_PORTAL,
      CLB_KAPPA_BULK,
      betaMix,
      phiOdd,
    )
    sample()
  }
  let cSum = 0
  let outSum = 0
  let vSum = 0
  for (let t = 1; t <= CLB_N_BEATS; t += 1) {
    cSum += cHist[t]!
    outSum += outHist[t]!
    vSum += vHist[t]!
  }
  return {
    alpha,
    cT2: cHist[2]!,
    cT40: cHist[CLB_N_BEATS]!,
    cMean1To40: cSum / CLB_N_BEATS,
    leakOuterRGe4Mean: outSum / CLB_N_BEATS,
    vOddCycleMean1To40: vSum / CLB_N_BEATS,
    maxNormErr,
    vOddHist: vHist,
  }
}

export interface COddValenceAudit {
  readonly confinedCycleMean: number
  readonly confinedCFlipMaxErr: number
  readonly cSymmetricPhi0MaxAbs: number
  readonly unconfinedAlpha0CycleMean: number
  readonly confinedOverUnconfinedRatio: number
  readonly confinedOverBareLinearEnvRatio: number
  readonly confinedOverBareLinearAbsRatio: number
}

export function runCOddValenceCycleAudit(bare: BareU0ControlResult): COddValenceAudit {
  const pos = runConfiningBagTrajectory(CLB_ALPHA_CONFINED, CLB_SIGMA_E_SU3, CLB_BETA_MIX, CLB_PHI_ODD)
  const neg = runConfiningBagTrajectory(CLB_ALPHA_CONFINED, CLB_SIGMA_E_SU3, CLB_BETA_MIX, -CLB_PHI_ODD)
  const sym = runConfiningBagTrajectory(CLB_ALPHA_CONFINED, CLB_SIGMA_E_SU3, CLB_BETA_MIX, 0)
  const unc = runConfiningBagTrajectory(0, CLB_SIGMA_E_SU3, CLB_BETA_MIX, CLB_PHI_ODD)

  let flipErr = 0
  let symMax = 0
  for (let t = 1; t <= CLB_N_BEATS; t += 1) {
    flipErr = Math.max(flipErr, Math.abs(pos.vOddHist[t]! + neg.vOddHist[t]!))
    symMax = Math.max(symMax, Math.abs(sym.vOddHist[t]!))
  }
  return {
    confinedCycleMean: pos.vOddCycleMean1To40,
    confinedCFlipMaxErr: flipErr,
    cSymmetricPhi0MaxAbs: symMax,
    unconfinedAlpha0CycleMean: unc.vOddCycleMean1To40,
    confinedOverUnconfinedRatio: pos.vOddCycleMean1To40 / unc.vOddCycleMean1To40,
    confinedOverBareLinearEnvRatio: pos.vOddCycleMean1To40 / bare.cMean1To40,
    confinedOverBareLinearAbsRatio: pos.vOddCycleMean1To40 / bare.vOddLinAbsMean1To40,
  }
}

function solveTridiagComplex(
  a: readonly Complex[],
  b: readonly Complex[],
  c: readonly Complex[],
  rhs: readonly Complex[],
): Complex[] {
  const n = b.length
  const cp: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  const dp: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  cp[0] = cDiv(c[0]!, b[0]!)
  dp[0] = cDiv(rhs[0]!, b[0]!)
  for (let i = 1; i < n; i += 1) {
    const denom = cSub(b[i]!, cMul(a[i]!, cp[i - 1]!))
    if (i + 1 < n) cp[i] = cDiv(c[i]!, denom)
    dp[i] = cDiv(cSub(rhs[i]!, cMul(a[i]!, dp[i - 1]!)), denom)
  }
  const x: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  x[n - 1] = dp[n - 1]!
  for (let i = n - 2; i >= 0; i -= 1) {
    x[i] = cSub(dp[i]!, cMul(cp[i]!, x[i + 1]!))
  }
  return x
}

export interface CayleyBoundCheck {
  readonly alpha: number
  readonly leanLowerBound: number
  readonly measuredMinC40: number
  readonly measuredMeanC40: number
  readonly energyDriftMax: number
  readonly unitarityErr: number
}

export function runCayleyBoundCheck(alpha: number, hopJ = 0.45): CayleyBoundCheck {
  const n = CLB_R_MAX + 1
  const diagH = Array.from({ length: n }, (_, r) => alpha * CLB_SIGMA_E_SU3 * r)
  const applyH = (v: readonly Complex[]): Complex[] => {
    const out: Complex[] = new Array<Complex>(n).fill(C_ZERO)
    for (let r = 0; r < n; r += 1) {
      let acc = cScale(v[r]!, diagH[r]!)
      if (r > 0) acc = cAdd(acc, cScale(v[r - 1]!, hopJ))
      if (r + 1 < n) acc = cAdd(acc, cScale(v[r + 1]!, hopJ))
      out[r] = acc
    }
    return out
  }
  const aSub = Array.from({ length: n }, (_, r) => (r > 0 ? cNew(0, 0.5 * hopJ) : C_ZERO))
  const cSup = Array.from({ length: n }, (_, r) => (r + 1 < n ? cNew(0, 0.5 * hopJ) : C_ZERO))
  const bDiag = diagH.map((d) => cNew(1, 0.5 * d))
  const step = (v: readonly Complex[]): Complex[] => {
    const hv = applyH(v)
    const rhs = v.map((vr, r) => cSub(vr, cNew(-0.5 * hv[r]!.im, 0.5 * hv[r]!.re)))
    return solveTridiagComplex(aSub, bDiag, cSup, rhs)
  }

  const uRe = new Float64Array(n * n)
  const uIm = new Float64Array(n * n)
  for (let j = 0; j < n; j += 1) {
    const e: Complex[] = new Array<Complex>(n).fill(C_ZERO)
    e[j] = C_ONE
    const col = step(e)
    for (let i = 0; i < n; i += 1) {
      uRe[i * n + j] = col[i]!.re
      uIm[i * n + j] = col[i]!.im
    }
  }
  const unitarityErr = denseUnitarityErr(uRe, uIm, n)

  let psi: Complex[] = new Array<Complex>(n).fill(C_ZERO)
  psi[0] = C_ONE
  let minC = 1
  let sumC = 0
  let maxDrift = 0
  for (let t = 1; t <= CLB_N_BEATS; t += 1) {
    psi = step(psi)
    const c = cNormSq(psi[0]!)
    minC = Math.min(minC, c)
    sumC += c
    const hpsi = applyH(psi)
    let eExp = 0
    for (let r = 0; r < n; r += 1) eExp += cMul(cConj(psi[r]!), hpsi[r]!).re
    maxDrift = Math.max(maxDrift, Math.abs(eExp))
  }
  const deltaGap = alpha * CLB_SIGMA_E_SU3
  const bExt = 2 * hopJ
  const leanLowerBound =
    deltaGap > bExt
      ? ((deltaGap - bExt) * (deltaGap - bExt)) /
        ((deltaGap - bExt) * (deltaGap - bExt) + 4 * hopJ * hopJ)
      : 0
  return {
    alpha,
    leanLowerBound,
    measuredMinC40: minC,
    measuredMeanC40: sumC / CLB_N_BEATS,
    energyDriftMax: maxDrift,
    unitarityErr,
  }
}

// Genuine coupled multi-beat unitary Wilson-loop memory counterfactual circuit (B-50)
function applyBag1dRadial(
  re: Float64Array,
  im: Float64Array,
  nBag: number,
  alpha: number,
  dagger: boolean,
): void {
  const sgn = dagger ? -1 : 1
  const dt = 0.25
  const eHalf = 0.5 * dt * alpha * CLB_SIGMA_E_SU3 * sgn
  const kp = CLB_KAPPA_PORTAL * dt * sgn
  const kb = CLB_KAPPA_BULK * dt * sgn
  for (let s = 0; s < 4; s += 1) {
    for (let r = 0; r < nBag; r += 1) {
      const th = -eHalf * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      const aRe = re[r]!
      const aIm = im[r]!
      re[r] = aRe * cs - aIm * sn
      im[r] = aRe * sn + aIm * cs
    }
    for (let r = 0; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, r === 0 ? 0.5 * kp : 0.5 * kb)
    }
    for (let r = 1; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, kb)
    }
    for (let r = 0; r + 1 < nBag; r += 2) {
      applyBrickworkBond(re, im, r, r + 1, r === 0 ? 0.5 * kp : 0.5 * kb)
    }
    for (let r = 0; r < nBag; r += 1) {
      const th = -eHalf * r
      const cs = Math.cos(th)
      const sn = Math.sin(th)
      const aRe = re[r]!
      const aIm = im[r]!
      re[r] = aRe * cs - aIm * sn
      im[r] = aRe * sn + aIm * cs
    }
  }
}

function applyWake1dStep(
  re: Float64Array,
  im: Float64Array,
  nWake: number,
  rWall: number,
  dagger: boolean,
): void {
  const cosW = Math.sqrt(18 / 19)
  const sinW = Math.sqrt(1 / 19)
  const lim = Math.min(rWall, nWake - 1)
  if (!dagger) {
    const shRe = new Float64Array(re)
    const shIm = new Float64Array(im)
    for (let r = 0; r <= lim; r += 1) {
      shRe[2 * r] = 0
      shIm[2 * r] = 0
      shRe[2 * r + 1] = 0
      shIm[2 * r + 1] = 0
    }
    for (let r = 0; r <= lim; r += 1) {
      if (r < lim) {
        shRe[2 * (r + 1) + 1] = shRe[2 * (r + 1) + 1]! + re[2 * r + 1]!
        shIm[2 * (r + 1) + 1] = shIm[2 * (r + 1) + 1]! + im[2 * r + 1]!
      } else {
        shRe[2 * r] = shRe[2 * r]! + re[2 * r + 1]!
        shIm[2 * r] = shIm[2 * r]! + im[2 * r + 1]!
      }
      if (r > 0) {
        shRe[2 * (r - 1)] = shRe[2 * (r - 1)]! + re[2 * r]!
        shIm[2 * (r - 1)] = shIm[2 * (r - 1)]! + im[2 * r]!
      } else {
        shRe[1] = shRe[1]! + re[0]!
        shIm[1] = shIm[1]! + im[0]!
      }
    }
    re[0] = shRe[0]!
    im[0] = shIm[0]!
    re[1] = shRe[1]!
    im[1] = shIm[1]!
    for (let r = 1; r <= lim; r += 1) {
      const iRe = shRe[2 * r]!
      const iIm = shIm[2 * r]!
      const oRe = shRe[2 * r + 1]!
      const oIm = shIm[2 * r + 1]!
      re[2 * r] = cosW * iRe - sinW * oRe
      im[2 * r] = cosW * iIm - sinW * oIm
      re[2 * r + 1] = sinW * iRe + cosW * oRe
      im[2 * r + 1] = sinW * iIm + cosW * oIm
    }
  } else {
    const tmpRe = new Float64Array(re)
    const tmpIm = new Float64Array(im)
    for (let r = 1; r <= lim; r += 1) {
      const iRe = re[2 * r]!
      const iIm = im[2 * r]!
      const oRe = re[2 * r + 1]!
      const oIm = im[2 * r + 1]!
      tmpRe[2 * r] = cosW * iRe + sinW * oRe
      tmpIm[2 * r] = cosW * iIm + sinW * oIm
      tmpRe[2 * r + 1] = -sinW * iRe + cosW * oRe
      tmpIm[2 * r + 1] = -sinW * iIm + cosW * oIm
    }
    const outRe = new Float64Array(tmpRe)
    const outIm = new Float64Array(tmpIm)
    for (let r = 0; r <= lim; r += 1) {
      outRe[2 * r] = 0
      outIm[2 * r] = 0
      outRe[2 * r + 1] = 0
      outIm[2 * r + 1] = 0
    }
    for (let r = 0; r <= lim; r += 1) {
      if (r < lim) {
        outRe[2 * r + 1] = outRe[2 * r + 1]! + tmpRe[2 * (r + 1) + 1]!
        outIm[2 * r + 1] = outIm[2 * r + 1]! + tmpIm[2 * (r + 1) + 1]!
      } else {
        outRe[2 * r + 1] = outRe[2 * r + 1]! + tmpRe[2 * r]!
        outIm[2 * r + 1] = outIm[2 * r + 1]! + tmpIm[2 * r]!
      }
      if (r > 0) {
        outRe[2 * r] = outRe[2 * r]! + tmpRe[2 * (r - 1)]!
        outIm[2 * r] = outIm[2 * r]! + tmpIm[2 * (r - 1)]!
      } else {
        outRe[0] = outRe[0]! + tmpRe[1]!
        outIm[0] = outIm[0]! + tmpIm[1]!
      }
    }
    re.set(outRe)
    im.set(outIm)
  }
}

function applyCoupledHoldStep(
  re: Float64Array,
  im: Float64Array,
  nBag: number,
  nWake: number,
  alpha: number,
  gMem: 0 | 1,
  rWall: number,
  dagger: boolean,
): void {
  const idx = (rb: number, m: number, wr: number, dir: number, sw: number): number =>
    ((((rb * 3 + m) * nWake + wr) * 2 + dir) * 2) + sw
  const applyBackflow = (dag: boolean): void => {
    if (gMem === 0) return
    const ang = dag ? -0.5 * PI : 0.5 * PI
    applyBrickworkBond(re, im, idx(0, 1, 0, 0, 1), idx(1, 0, 0, 0, 1), ang)
  }
  const applyBagAll = (dag: boolean): void => {
    const bRe = new Float64Array(nBag)
    const bIm = new Float64Array(nBag)
    for (let m = 0; m < 3; m += 1) {
      for (let wr = 0; wr < nWake; wr += 1) {
        for (let dir = 0; dir < 2; dir += 1) {
          for (let sw = 0; sw < 2; sw += 1) {
            for (let rb = 0; rb < nBag; rb += 1) {
              const k = idx(rb, m, wr, dir, sw)
              bRe[rb] = re[k]!
              bIm[rb] = im[k]!
            }
            applyBag1dRadial(bRe, bIm, nBag, alpha, dag)
            for (let rb = 0; rb < nBag; rb += 1) {
              const k = idx(rb, m, wr, dir, sw)
              re[k] = bRe[rb]!
              im[k] = bIm[rb]!
            }
          }
        }
      }
    }
  }
  const applyWakeAll = (dag: boolean): void => {
    const wRe = new Float64Array(2 * nWake)
    const wIm = new Float64Array(2 * nWake)
    for (let rb = 0; rb < nBag; rb += 1) {
      for (let m = 0; m < 3; m += 1) {
        for (let sw = 0; sw < 2; sw += 1) {
          for (let wr = 0; wr < nWake; wr += 1) {
            const k0 = idx(rb, m, wr, 0, sw)
            const k1 = idx(rb, m, wr, 1, sw)
            wRe[2 * wr] = re[k0]!
            wIm[2 * wr] = im[k0]!
            wRe[2 * wr + 1] = re[k1]!
            wIm[2 * wr + 1] = im[k1]!
          }
          applyWake1dStep(wRe, wIm, nWake, rWall, dag)
          for (let wr = 0; wr < nWake; wr += 1) {
            const k0 = idx(rb, m, wr, 0, sw)
            const k1 = idx(rb, m, wr, 1, sw)
            re[k0] = wRe[2 * wr]!
            im[k0] = wIm[2 * wr]!
            re[k1] = wRe[2 * wr + 1]!
            im[k1] = wIm[2 * wr + 1]!
          }
        }
      }
    }
  }

  if (!dagger) {
    applyBagAll(false)
    applyWakeAll(false)
    applyBackflow(false)
  } else {
    applyBackflow(true)
    applyWakeAll(true)
    applyBagAll(true)
  }
}

export interface CoupledMemoryCircuitResult {
  readonly deltaPTraceDist: number
  readonly maxNormErr: number
  readonly roundtripInvErr: number
  readonly pBag0S1: number
}

export function runCoupledMemoryCircuit(
  alpha: number,
  gMem: 0 | 1,
  rWall: number,
  tHold: number,
): CoupledMemoryCircuitResult {
  const nBag = 12
  const nWake = 12
  const dimHold = nBag * 3 * nWake * 4
  const idx = (rb: number, m: number, wr: number, dir: number, sw: number): number =>
    ((((rb * 3 + m) * nWake + wr) * 2 + dir) * 2) + sw

  const evolve = (sIn: 0 | 1): {
    readonly diag: [number, number, number]
    readonly maxNormErr: number
    readonly roundtripInvErr: number
    readonly pBag0: number
  } => {
    const re = new Float64Array(dimHold)
    const im = new Float64Array(dimHold)
    const mWritten = (gMem * sIn) % 3
    re[idx(0, mWritten, 0, 1, sIn)] = 1
    const initRe = new Float64Array(re)
    const initIm = new Float64Array(im)

    let maxNormErr = 0
    for (let t = 0; t < tHold; t += 1) {
      applyCoupledHoldStep(re, im, nBag, nWake, alpha, gMem, rWall, false)
      let nsq = 0
      for (let k = 0; k < dimHold; k += 1) nsq += re[k]! * re[k]! + im[k]! * im[k]!
      maxNormErr = Math.max(maxNormErr, Math.abs(nsq - 1))
    }

    const revRe = new Float64Array(re)
    const revIm = new Float64Array(im)
    for (let t = 0; t < tHold; t += 1) {
      applyCoupledHoldStep(revRe, revIm, nBag, nWake, alpha, gMem, rWall, true)
    }
    let invErrSq = 0
    for (let k = 0; k < dimHold; k += 1) {
      const dr = revRe[k]! - initRe[k]!
      const di = revIm[k]! - initIm[k]!
      invErrSq += dr * dr + di * di
    }

    const diag: [number, number, number] = [0, 0, 0]
    let pBag0 = 0
    for (let rb = 0; rb < nBag; rb += 1) {
      for (let m = 0; m < 3; m += 1) {
        const aOut = rb === 0 ? m : 0
        for (let wr = 0; wr < nWake; wr += 1) {
          for (let dir = 0; dir < 2; dir += 1) {
            for (let sw = 0; sw < 2; sw += 1) {
              const k = idx(rb, m, wr, dir, sw)
              const p = re[k]! * re[k]! + im[k]! * im[k]!
              diag[aOut] = diag[aOut]! + p
              if (rb === 0) pBag0 += p
            }
          }
        }
      }
    }
    return { diag, maxNormErr, roundtripInvErr: Math.sqrt(invErrSq), pBag0 }
  }

  const r0 = evolve(0)
  const r1 = evolve(1)
  // Reduced density matrix on H_act is strictly diagonal (partial trace over H_bag x H_mem x H_wake)
  const tv =
    0.5 *
    (Math.abs(r1.diag[0] - r0.diag[0]) +
      Math.abs(r1.diag[1] - r0.diag[1]) +
      Math.abs(r1.diag[2] - r0.diag[2]))
  return {
    deltaPTraceDist: tv,
    maxNormErr: Math.max(r0.maxNormErr, r1.maxNormErr),
    roundtripInvErr: Math.max(r0.roundtripInvErr, r1.roundtripInvErr),
    pBag0S1: r1.pBag0,
  }
}

export interface WilsonMemoryAudit {
  readonly deltaPOpenSink: number
  readonly deltaPClosedCavity: number
  readonly deltaPZeroMemoryControl: number
  readonly deltaPUnconfinedAlpha0: number
  readonly deltaPOpenWindowMean: number
  readonly deltaPClosedWindowMean: number
  readonly maxNormErr: number
  readonly roundtripInvErr: number
}

export function runWilsonMemoryAudit(tHold = 10, alpha = CLB_ALPHA_CONFINED): WilsonMemoryAudit {
  const openRun = runCoupledMemoryCircuit(alpha, 1, 11, tHold)
  const closedRun = runCoupledMemoryCircuit(alpha, 1, 2, tHold)
  const zeroRun = runCoupledMemoryCircuit(alpha, 0, 11, tHold)
  const unconfRun = runCoupledMemoryCircuit(0, 1, 11, tHold)
  const win = [6, 8, 10, 12, 14]
  let openWin = 0
  let closedWin = 0
  for (const th of win) {
    openWin += runCoupledMemoryCircuit(alpha, 1, 11, th).deltaPTraceDist
    closedWin += runCoupledMemoryCircuit(alpha, 1, 2, th).deltaPTraceDist
  }
  return {
    deltaPOpenSink: openRun.deltaPTraceDist,
    deltaPClosedCavity: closedRun.deltaPTraceDist,
    deltaPZeroMemoryControl: zeroRun.deltaPTraceDist,
    deltaPUnconfinedAlpha0: unconfRun.deltaPTraceDist,
    deltaPOpenWindowMean: openWin / win.length,
    deltaPClosedWindowMean: closedWin / win.length,
    maxNormErr: Math.max(
      openRun.maxNormErr,
      closedRun.maxNormErr,
      zeroRun.maxNormErr,
      unconfRun.maxNormErr,
    ),
    roundtripInvErr: Math.max(
      openRun.roundtripInvErr,
      closedRun.roundtripInvErr,
      zeroRun.roundtripInvErr,
      unconfRun.roundtripInvErr,
    ),
  }
}
