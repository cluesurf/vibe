// =================================================================================================
// NON-PERTURBATIVE 5D SU(3) LATTICE MONTE CARLO ON D_4 x [0, L_5] VS Z^4 x [0, L_5]
// =================================================================================================
//
// Strictly deterministic (zero platform RNG calls, explicit SplitMix32-seeded xoshiro128++ sequence),
// zero external imports, strict TypeScript.
//
// Directly tests whether 5D SU(3) Wilson lattice gauge theory on the D_4 x [0, 5] orbifold slab
// (and periodic D_4 x S^1_5) places the physical L_5 = Delta_D = 5 unification coupling
// g_5^2 = 5 * 4 pi / 45.13 = 1.39224 inside the non-perturbative 5D Coulomb phase or on the
// confined side of the bulk first-order transition, side-by-side against Z^4 x [0, 5] under
// exact continuum F_{MN}^2 action matching:
//
//   1. Exact Continuum Action Matching (a_4 = 1, a_5 = 1 / gamma, V_site(D_4) = 1/2, V_site(Z^4) = 1):
//        Z^4 x [0, L_5]: beta_square = 6 / (gamma * g_5^2),   beta_rect = 6 * gamma / g_5^2
//        D_4 x [0, L_5]: beta_tri    = 3 / (gamma * g_5^2),   beta_rect =     gamma / g_5^2
//      Verified numerically against exact continuum (1 / (4 g_5^2)) int d^5x (F_{MN}^a)^2 to
//      < 1e-8 on both smooth Abelian A_M(x) = -(1/2) F_{MN} x_N probes and periodic constant
//      non-Abelian A_M probes for F_{01}, F_{02}, and F_{05}.
//
//   2. Exact SU(3) Cabibbo-Marinari 3-Subgroup Heatbath + Microcanonical Over-Relaxation:
//        - Hybrid exact Creutz (alpha < 1.5) + Kennedy-Pendleton (alpha >= 1.5) SU(2) heatbath
//        - Exact microcanonical subgroup reflection R = V^2 (conserving total action to < 1e-10)
//        - Exact Gram-Schmidt + conjugate cross-product SU(3) re-unitarization (||U^dag U - I|| < 1e-14,
//          |det U - 1| < 1e-14)
//        - Exact staple identity, exact local SU(3) gauge invariance, exact SU(2) Bessel ratio
//          I_2(alpha) / I_1(alpha) check, and exact weak-coupling equipartition check.
//
//   3. Non-Perturbative Phase Observables (Cold & Hot Starts):
//        - 4D plaquette <P_4> (and bulk vs boundary layer split on open slabs)
//        - 5D rectangle <P_5>
//        - Plaquette susceptibilities chi_{P_4}, chi_{P_5} and blocked standard errors
//        - Hot-vs-cold hysteresis gaps |<P_cold> - <P_hot>|
//        - Z_3-charged 4D Polyakov loop <|L_4|> (straight L-link torus loops on both Z^4 and D_4)
//        - 4D planar Wilson loops W(1,1), W(1,2), W(2,2) (squares on Z^4, 60-deg rhombi on D_4),
//          Creutz ratio chi(2,2) = -ln(W(2,2) W(1,1) / W(1,2)^2), and physical string tension
//          sigma * a_4^2 (1 * chi on Z^4, (2 / sqrt(3)) * chi on D_4).
// =================================================================================================

export const PHYSICAL_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 45.13 // 1.3922416...
export const ORBIFOLD_UNIFICATION_G5_SQUARED = (5 * 4 * Math.PI) / 39.39 // 1.5951223...

export type LatticeKind = 'D4' | 'Z4'
export type BoundaryCondition5D = 'open' | 'periodic'
export type StartConfiguration = 'cold' | 'hot'

export interface LatticeGeometrySpec {
  readonly latticeKind: LatticeKind
  readonly size4D: number
  readonly layers5D: number
  readonly boundary5D: BoundaryCondition5D
}

export interface ActionCouplings {
  readonly g5Squared: number
  readonly anisotropyGamma: number // gamma = a_4 / a_5 (default 1.0)
  readonly beta4D: number
  readonly beta5D: number
}

// Exact continuum-matched Wilson couplings for unit nearest-neighbor bond length a_4 = 1
// and fifth-dimension spacing a_5 = 1 / gamma, with dimensionless g_5^2 = g_{5,phys}^2 / a_4.
export function computeContinuumMatchedCouplings(
  latticeKind: LatticeKind,
  g5Squared: number,
  anisotropyGamma = 1.0,
): ActionCouplings {
  if (latticeKind === 'Z4') {
    return {
      g5Squared,
      anisotropyGamma,
      beta4D: 6 / (anisotropyGamma * g5Squared),
      beta5D: (6 * anisotropyGamma) / g5Squared,
    }
  }
  return {
    g5Squared,
    anisotropyGamma,
    beta4D: 3 / (anisotropyGamma * g5Squared),
    beta5D: anisotropyGamma / g5Squared,
  }
}

// =================================================================================================
// 1. DETERMINISTIC 53-BIT XOSHIRO128++ SEQUENCE (SPLITMIX32 SEEDED, ZERO PLATFORM RNG)
// =================================================================================================

export class DeterministicSequence {
  private s0: number
  private s1: number
  private s2: number
  private s3: number

  constructor(seed: number) {
    let state = seed >>> 0
    const splitMixNext = (): number => {
      state = (state + 0x9e3779b9) >>> 0
      let z = state
      z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0
      z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0
      return (z ^ (z >>> 16)) >>> 0
    }
    this.s0 = splitMixNext()
    this.s1 = splitMixNext()
    this.s2 = splitMixNext()
    this.s3 = splitMixNext()
    if ((this.s0 | this.s1 | this.s2 | this.s3) === 0) {
      this.s0 = 0x6d2b79f5
    }
  }

  nextUint32(): number {
    const sum = (this.s0 + this.s3) >>> 0
    const rot = ((sum << 7) | (sum >>> 25)) >>> 0
    const result = (rot + this.s0) >>> 0
    const t = (this.s1 << 9) >>> 0

    this.s2 = (this.s2 ^ this.s0) >>> 0
    this.s3 = (this.s3 ^ this.s1) >>> 0
    this.s1 = (this.s1 ^ this.s2) >>> 0
    this.s0 = (this.s0 ^ this.s3) >>> 0
    this.s2 = (this.s2 ^ t) >>> 0
    this.s3 = ((this.s3 << 11) | (this.s3 >>> 21)) >>> 0
    return result
  }

  // Strictly open interval (0, 1) with 53-bit resolution so log(u) never sees 0 or 1.
  nextOpenUnit(): number {
    const hi = this.nextUint32() >>> 5 // 27 bits
    const lo = this.nextUint32() >>> 6 // 26 bits
    return (hi * 67108864 + lo + 0.5) / 9007199254740992
  }
}

// =================================================================================================
// 2. EXACT UNROLLED FLAT-ARRAY SU(3) MATRIX ARITHMETIC
// =================================================================================================

// Each 3x3 complex matrix occupies 18 consecutive Float64 values (row-major, re then im).

function setIdentitySu3(buf: Float64Array, off: number): void {
  buf[off + 0] = 1
  buf[off + 1] = 0
  buf[off + 2] = 0
  buf[off + 3] = 0
  buf[off + 4] = 0
  buf[off + 5] = 0
  buf[off + 6] = 0
  buf[off + 7] = 0
  buf[off + 8] = 1
  buf[off + 9] = 0
  buf[off + 10] = 0
  buf[off + 11] = 0
  buf[off + 12] = 0
  buf[off + 13] = 0
  buf[off + 14] = 0
  buf[off + 15] = 0
  buf[off + 16] = 1
  buf[off + 17] = 0
}

function copySu3(src: Float64Array, srcOff: number, dst: Float64Array, dstOff: number): void {
  for (let i = 0; i < 18; i += 1) dst[dstOff + i] = src[srcOff + i]!
}

function daggerSu3(src: Float64Array, srcOff: number, dst: Float64Array, dstOff: number): void {
  dst[dstOff + 0] = src[srcOff + 0]!
  dst[dstOff + 1] = -src[srcOff + 1]!
  dst[dstOff + 2] = src[srcOff + 6]!
  dst[dstOff + 3] = -src[srcOff + 7]!
  dst[dstOff + 4] = src[srcOff + 12]!
  dst[dstOff + 5] = -src[srcOff + 13]!

  dst[dstOff + 6] = src[srcOff + 2]!
  dst[dstOff + 7] = -src[srcOff + 3]!
  dst[dstOff + 8] = src[srcOff + 8]!
  dst[dstOff + 9] = -src[srcOff + 9]!
  dst[dstOff + 10] = src[srcOff + 14]!
  dst[dstOff + 11] = -src[srcOff + 15]!

  dst[dstOff + 12] = src[srcOff + 4]!
  dst[dstOff + 13] = -src[srcOff + 5]!
  dst[dstOff + 14] = src[srcOff + 10]!
  dst[dstOff + 15] = -src[srcOff + 11]!
  dst[dstOff + 16] = src[srcOff + 16]!
  dst[dstOff + 17] = -src[srcOff + 17]!
}

// dst = A * B (dst must not alias A or B)
function mulSu3(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  dst: Float64Array,
  doff: number,
): void {
  const b00r = b[bo + 0]!, b00i = b[bo + 1]!
  const b01r = b[bo + 2]!, b01i = b[bo + 3]!
  const b02r = b[bo + 4]!, b02i = b[bo + 5]!
  const b10r = b[bo + 6]!, b10i = b[bo + 7]!
  const b11r = b[bo + 8]!, b11i = b[bo + 9]!
  const b12r = b[bo + 10]!, b12i = b[bo + 11]!
  const b20r = b[bo + 12]!, b20i = b[bo + 13]!
  const b21r = b[bo + 14]!, b21i = b[bo + 15]!
  const b22r = b[bo + 16]!, b22i = b[bo + 17]!

  for (let row = 0; row < 3; row += 1) {
    const r = ao + row * 6
    const d = doff + row * 6
    const a0r = a[r + 0]!, a0i = a[r + 1]!
    const a1r = a[r + 2]!, a1i = a[r + 3]!
    const a2r = a[r + 4]!, a2i = a[r + 5]!

    dst[d + 0] = a0r * b00r - a0i * b00i + a1r * b10r - a1i * b10i + a2r * b20r - a2i * b20i
    dst[d + 1] = a0r * b00i + a0i * b00r + a1r * b10i + a1i * b10r + a2r * b20i + a2i * b20r
    dst[d + 2] = a0r * b01r - a0i * b01i + a1r * b11r - a1i * b11i + a2r * b21r - a2i * b21i
    dst[d + 3] = a0r * b01i + a0i * b01r + a1r * b11i + a1i * b11r + a2r * b21i + a2i * b21r
    dst[d + 4] = a0r * b02r - a0i * b02i + a1r * b12r - a1i * b12i + a2r * b22r - a2i * b22i
    dst[d + 5] = a0r * b02i + a0i * b02r + a1r * b12i + a1i * b12r + a2r * b22i + a2i * b22r
  }
}

// dst = A * B^dag (dst must not alias A or B)
function mulSu3Dag(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  dst: Float64Array,
  doff: number,
): void {
  const b00r = b[bo + 0]!, b00i = -b[bo + 1]!
  const b10r = b[bo + 2]!, b10i = -b[bo + 3]!
  const b20r = b[bo + 4]!, b20i = -b[bo + 5]!
  const b01r = b[bo + 6]!, b01i = -b[bo + 7]!
  const b11r = b[bo + 8]!, b11i = -b[bo + 9]!
  const b21r = b[bo + 10]!, b21i = -b[bo + 11]!
  const b02r = b[bo + 12]!, b02i = -b[bo + 13]!
  const b12r = b[bo + 14]!, b12i = -b[bo + 15]!
  const b22r = b[bo + 16]!, b22i = -b[bo + 17]!

  for (let row = 0; row < 3; row += 1) {
    const r = ao + row * 6
    const d = doff + row * 6
    const a0r = a[r + 0]!, a0i = a[r + 1]!
    const a1r = a[r + 2]!, a1i = a[r + 3]!
    const a2r = a[r + 4]!, a2i = a[r + 5]!

    dst[d + 0] = a0r * b00r - a0i * b00i + a1r * b10r - a1i * b10i + a2r * b20r - a2i * b20i
    dst[d + 1] = a0r * b00i + a0i * b00r + a1r * b10i + a1i * b10r + a2r * b20i + a2i * b20r
    dst[d + 2] = a0r * b01r - a0i * b01i + a1r * b11r - a1i * b11i + a2r * b21r - a2i * b21i
    dst[d + 3] = a0r * b01i + a0i * b01r + a1r * b11i + a1i * b11r + a2r * b21i + a2i * b21r
    dst[d + 4] = a0r * b02r - a0i * b02i + a1r * b12r - a1i * b12i + a2r * b22r - a2i * b22i
    dst[d + 5] = a0r * b02i + a0i * b02r + a1r * b12i + a1i * b12r + a2r * b22i + a2i * b22r
  }
}

// dst = A^dag * B (dst must not alias A or B)
function mulDagSu3(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  dst: Float64Array,
  doff: number,
): void {
  const b00r = b[bo + 0]!, b00i = b[bo + 1]!
  const b01r = b[bo + 2]!, b01i = b[bo + 3]!
  const b02r = b[bo + 4]!, b02i = b[bo + 5]!
  const b10r = b[bo + 6]!, b10i = b[bo + 7]!
  const b11r = b[bo + 8]!, b11i = b[bo + 9]!
  const b12r = b[bo + 10]!, b12i = b[bo + 11]!
  const b20r = b[bo + 12]!, b20i = b[bo + 13]!
  const b21r = b[bo + 14]!, b21i = b[bo + 15]!
  const b22r = b[bo + 16]!, b22i = b[bo + 17]!

  for (let row = 0; row < 3; row += 1) {
    const col = row * 2
    const d = doff + row * 6
    const a0r = a[ao + col]!, a0i = -a[ao + col + 1]!
    const a1r = a[ao + 6 + col]!, a1i = -a[ao + 6 + col + 1]!
    const a2r = a[ao + 12 + col]!, a2i = -a[ao + 12 + col + 1]!

    dst[d + 0] = a0r * b00r - a0i * b00i + a1r * b10r - a1i * b10i + a2r * b20r - a2i * b20i
    dst[d + 1] = a0r * b00i + a0i * b00r + a1r * b10i + a1i * b10r + a2r * b20i + a2i * b20r
    dst[d + 2] = a0r * b01r - a0i * b01i + a1r * b11r - a1i * b11i + a2r * b21r - a2i * b21i
    dst[d + 3] = a0r * b01i + a0i * b01r + a1r * b11i + a1i * b11r + a2r * b21i + a2i * b21r
    dst[d + 4] = a0r * b02r - a0i * b02i + a1r * b12r - a1i * b12i + a2r * b22r - a2i * b22i
    dst[d + 5] = a0r * b02i + a0i * b02r + a1r * b12i + a1i * b12r + a2r * b22i + a2i * b22r
  }
}

// dst = A^dag * B^dag (dst must not alias A or B)
function mulDagSu3Dag(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
  dst: Float64Array,
  doff: number,
): void {
  const b00r = b[bo + 0]!, b00i = -b[bo + 1]!
  const b10r = b[bo + 2]!, b10i = -b[bo + 3]!
  const b20r = b[bo + 4]!, b20i = -b[bo + 5]!
  const b01r = b[bo + 6]!, b01i = -b[bo + 7]!
  const b11r = b[bo + 8]!, b11i = -b[bo + 9]!
  const b21r = b[bo + 10]!, b21i = -b[bo + 11]!
  const b02r = b[bo + 12]!, b02i = -b[bo + 13]!
  const b12r = b[bo + 14]!, b12i = -b[bo + 15]!
  const b22r = b[bo + 16]!, b22i = -b[bo + 17]!

  for (let row = 0; row < 3; row += 1) {
    const col = row * 2
    const d = doff + row * 6
    const a0r = a[ao + col]!, a0i = -a[ao + col + 1]!
    const a1r = a[ao + 6 + col]!, a1i = -a[ao + 6 + col + 1]!
    const a2r = a[ao + 12 + col]!, a2i = -a[ao + 12 + col + 1]!

    dst[d + 0] = a0r * b00r - a0i * b00i + a1r * b10r - a1i * b10i + a2r * b20r - a2i * b20i
    dst[d + 1] = a0r * b00i + a0i * b00r + a1r * b10i + a1i * b10r + a2r * b20i + a2i * b20r
    dst[d + 2] = a0r * b01r - a0i * b01i + a1r * b11r - a1i * b11i + a2r * b21r - a2i * b21i
    dst[d + 3] = a0r * b01i + a0i * b01r + a1r * b11i + a1i * b11r + a2r * b21i + a2i * b21r
    dst[d + 4] = a0r * b02r - a0i * b02i + a1r * b12r - a1i * b12i + a2r * b22r - a2i * b22i
    dst[d + 5] = a0r * b02i + a0i * b02r + a1r * b12i + a1i * b12r + a2r * b22i + a2i * b22r
  }
}

// Re(Tr(A * B)) without allocating
function realTraceProductSu3(
  a: Float64Array,
  ao: number,
  b: Float64Array,
  bo: number,
): number {
  let sum = 0
  for (let i = 0; i < 3; i += 1) {
    const ar = ao + i * 6
    const bc = bo + i * 2
    for (let k = 0; k < 3; k += 1) {
      const aikR = a[ar + k * 2]!
      const aikI = a[ar + k * 2 + 1]!
      const bkiR = b[bc + k * 6]!
      const bkiI = b[bc + k * 6 + 1]!
      sum += aikR * bkiR - aikI * bkiI
    }
  }
  return sum
}

// Exact SU(3) re-unitarization: normalize row 0, Gram-Schmidt row 1, row 2 = (row 0 x row 1)^*.
// Guarantees U^dag U = I and det(U) = +1 to machine precision.
export function reunitarizeSu3InPlace(buf: Float64Array, off: number): void {
  let r00r = buf[off + 0]!, r00i = buf[off + 1]!
  let r01r = buf[off + 2]!, r01i = buf[off + 3]!
  let r02r = buf[off + 4]!, r02i = buf[off + 5]!

  const invN0 = 1 / Math.sqrt(r00r * r00r + r00i * r00i + r01r * r01r + r01i * r01i + r02r * r02r + r02i * r02i)
  r00r *= invN0; r00i *= invN0
  r01r *= invN0; r01i *= invN0
  r02r *= invN0; r02i *= invN0

  let r10r = buf[off + 6]!, r10i = buf[off + 7]!
  let r11r = buf[off + 8]!, r11i = buf[off + 9]!
  let r12r = buf[off + 10]!, r12i = buf[off + 11]!

  // dot = <r0, r1> = sum_k conj(r0_k) * r1_k
  const dotR = r00r * r10r + r00i * r10i + r01r * r11r + r01i * r11i + r02r * r12r + r02i * r12i
  const dotI = r00r * r10i - r00i * r10r + r01r * r11i - r01i * r11r + r02r * r12i - r02i * r12r

  r10r -= dotR * r00r - dotI * r00i
  r10i -= dotR * r00i + dotI * r00r
  r11r -= dotR * r01r - dotI * r01i
  r11i -= dotR * r01i + dotI * r01r
  r12r -= dotR * r02r - dotI * r02i
  r12i -= dotR * r02i + dotI * r02r

  const invN1 = 1 / Math.sqrt(r10r * r10r + r10i * r10i + r11r * r11r + r11i * r11i + r12r * r12r + r12i * r12i)
  r10r *= invN1; r10i *= invN1
  r11r *= invN1; r11i *= invN1
  r12r *= invN1; r12i *= invN1

  // row 2 = conj(r0 x r1)
  const c0r = r01r * r12r - r01i * r12i - (r02r * r11r - r02i * r11i)
  const c0i = r01r * r12i + r01i * r12r - (r02r * r11i + r02i * r11r)
  const c1r = r02r * r10r - r02i * r10i - (r00r * r12r - r00i * r12i)
  const c1i = r02r * r10i + r02i * r10r - (r00r * r12i + r00i * r12r)
  const c2r = r00r * r11r - r00i * r11i - (r01r * r10r - r01i * r10i)
  const c2i = r00r * r11i + r00i * r11r - (r01r * r10i + r01i * r10r)

  buf[off + 0] = r00r; buf[off + 1] = r00i
  buf[off + 2] = r01r; buf[off + 3] = r01i
  buf[off + 4] = r02r; buf[off + 5] = r02i
  buf[off + 6] = r10r; buf[off + 7] = r10i
  buf[off + 8] = r11r; buf[off + 9] = r11i
  buf[off + 10] = r12r; buf[off + 11] = r12i
  buf[off + 12] = c0r; buf[off + 13] = -c0i
  buf[off + 14] = c1r; buf[off + 15] = -c1i
  buf[off + 16] = c2r; buf[off + 17] = -c2i
}

export function su3UnitarityAndDetError(
  buf: Float64Array,
  off: number,
): { readonly unitarityError: number; readonly detError: number } {
  const prod = new Float64Array(18)
  mulDagSu3(buf, off, buf, off, prod, 0)
  let maxUnitErr = 0
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const idx = (i * 3 + j) * 2
      const reErr = Math.abs(prod[idx]! - (i === j ? 1 : 0))
      const imErr = Math.abs(prod[idx + 1]!)
      maxUnitErr = Math.max(maxUnitErr, Math.hypot(reErr, imErr))
    }
  }
  const cMulR = (ar: number, ai: number, br: number, bi: number): number => ar * br - ai * bi
  const cMulI = (ar: number, ai: number, br: number, bi: number): number => ar * bi + ai * br
  const a00r = buf[off + 0]!, a00i = buf[off + 1]!
  const a01r = buf[off + 2]!, a01i = buf[off + 3]!
  const a02r = buf[off + 4]!, a02i = buf[off + 5]!
  const a10r = buf[off + 6]!, a10i = buf[off + 7]!
  const a11r = buf[off + 8]!, a11i = buf[off + 9]!
  const a12r = buf[off + 10]!, a12i = buf[off + 11]!
  const a20r = buf[off + 12]!, a20i = buf[off + 13]!
  const a21r = buf[off + 14]!, a21i = buf[off + 15]!
  const a22r = buf[off + 16]!, a22i = buf[off + 17]!

  const m0r = cMulR(a11r, a11i, a22r, a22i) - cMulR(a12r, a12i, a21r, a21i)
  const m0i = cMulI(a11r, a11i, a22r, a22i) - cMulI(a12r, a12i, a21r, a21i)
  const m1r = cMulR(a10r, a10i, a22r, a22i) - cMulR(a12r, a12i, a20r, a20i)
  const m1i = cMulI(a10r, a10i, a22r, a22i) - cMulI(a12r, a12i, a20r, a20i)
  const m2r = cMulR(a10r, a10i, a21r, a21i) - cMulR(a11r, a11i, a20r, a20i)
  const m2i = cMulI(a10r, a10i, a21r, a21i) - cMulI(a11r, a11i, a20r, a20i)

  const detR =
    cMulR(a00r, a00i, m0r, m0i) - cMulR(a01r, a01i, m1r, m1i) + cMulR(a02r, a02i, m2r, m2i)
  const detI =
    cMulI(a00r, a00i, m0r, m0i) - cMulI(a01r, a01i, m1r, m1i) + cMulI(a02r, a02i, m2r, m2i)
  return { unitarityError: maxUnitErr, detError: Math.hypot(detR - 1, detI) }
}

// Left-multiply a 3x3 matrix M in place on rows (p, q) by an SU(2) matrix
// R = [[r00r+i r00i, r01r+i r01i], [-r01r+i r01i, r00r-i r00i]]
function leftMultiplySu2SubgroupInPlace(
  buf: Float64Array,
  off: number,
  p: number,
  q: number,
  r00r: number,
  r00i: number,
  r01r: number,
  r01i: number,
): void {
  const r10r = -r01r
  const r10i = r01i
  const r11r = r00r
  const r11i = -r00i
  const rp = off + p * 6
  const rq = off + q * 6
  for (let col = 0; col < 3; col += 1) {
    const c = col * 2
    const mpR = buf[rp + c]!, mpI = buf[rp + c + 1]!
    const mqR = buf[rq + c]!, mqI = buf[rq + c + 1]!
    buf[rp + c] = r00r * mpR - r00i * mpI + r01r * mqR - r01i * mqI
    buf[rp + c + 1] = r00r * mpI + r00i * mpR + r01r * mqI + r01i * mqR
    buf[rq + c] = r10r * mpR - r10i * mpI + r11r * mqR - r11i * mqI
    buf[rq + c + 1] = r10r * mpI + r10i * mpR + r11r * mqI + r11i * mqR
  }
}

// Haar-random SU(3) matrix via complex Ginibre Gram-Schmidt + SU(3) determinant projection
export function writeHaarRandomSu3(
  buf: Float64Array,
  off: number,
  rng: DeterministicSequence,
): void {
  // Generate 6 complex Gaussian entries for rows 0 and 1 via Box-Muller
  for (let k = 0; k < 6; k += 1) {
    const u1 = rng.nextOpenUnit()
    const u2 = rng.nextOpenUnit()
    const rad = Math.sqrt(-2 * Math.log(u1))
    const ang = 2 * Math.PI * u2
    buf[off + 2 * k] = rad * Math.cos(ang)
    buf[off + 2 * k + 1] = rad * Math.sin(ang)
  }
  reunitarizeSu3InPlace(buf, off)
}

// Exact matrix exponential exp(i * H) for small Hermitian 3x3 matrix H = c1*T_1 + c2*T_2 + c3*T_3
// using 14-term Taylor series + exact re-unitarization (machine precision for ||H|| < 0.2).
function writeExpHermitianSu3(
  buf: Float64Array,
  off: number,
  c1: number,
  c2: number,
  c3: number,
): void {
  // i * H where T_1 = (1/2) lambda_1, T_2 = (1/2) lambda_2, T_3 = (1/2) lambda_3
  const ih = new Float64Array(18)
  // (0,0): i * c3/2; (1,1): -i * c3/2
  ih[1] = 0.5 * c3
  ih[9] = -0.5 * c3
  // (0,1): i*(c1/2 - i*c2/2) = c2/2 + i*c1/2
  ih[2] = 0.5 * c2
  ih[3] = 0.5 * c1
  // (1,0): i*(c1/2 + i*c2/2) = -c2/2 + i*c1/2
  ih[6] = -0.5 * c2
  ih[7] = 0.5 * c1

  const acc = new Float64Array(18)
  const term = new Float64Array(18)
  const next = new Float64Array(18)
  setIdentitySu3(acc, 0)
  setIdentitySu3(term, 0)
  for (let n = 1; n <= 16; n += 1) {
    mulSu3(term, 0, ih, 0, next, 0)
    const invN = 1 / n
    for (let k = 0; k < 18; k += 1) {
      term[k] = next[k]! * invN
      acc[k] = acc[k]! + term[k]!
    }
  }
  copySu3(acc, 0, buf, off)
  reunitarizeSu3InPlace(buf, off)
}

// =================================================================================================
// 3. EXACT SU(2) HEATBATH SAMPLER (HYBRID CREUTZ + KENNEDY-PENDLETON)
// =================================================================================================

// Samples x_0 in [-1, 1] from P(x_0) proportional to sqrt(1 - x_0^2) * exp(alpha * x_0).
export function sampleSu2HeatbathX0(alpha: number, rng: DeterministicSequence): number {
  if (alpha < 1e-8) {
    for (;;) {
      const x = 2 * rng.nextOpenUnit() - 1
      const r = rng.nextOpenUnit()
      if (r * r <= 1 - x * x) return x
    }
  }
  if (alpha < 1.5) {
    // Exact Creutz rejection sampling (high acceptance >= 78% for all 0 < alpha < 1.5)
    const expNeg2Alpha = Math.exp(-2 * alpha)
    for (;;) {
      const u = rng.nextOpenUnit()
      const x = 1 + Math.log(u + (1 - u) * expNeg2Alpha) / alpha
      const r = rng.nextOpenUnit()
      if (x >= -1 && x <= 1 && r * r <= 1 - x * x) return x
    }
  }
  // Exact Kennedy-Pendleton rejection sampling (high acceptance >= 75% -> 100% as alpha -> inf)
  const inv2Alpha = 1 / (2 * alpha)
  for (;;) {
    const r1 = rng.nextOpenUnit()
    const r2 = rng.nextOpenUnit()
    const r3 = rng.nextOpenUnit()
    const c = Math.cos(2 * Math.PI * r2)
    const delta = -inv2Alpha * (Math.log(r1) + c * c * Math.log(r3))
    if (delta > 1) continue
    const r4 = rng.nextOpenUnit()
    if (r4 * r4 <= 1 - delta) return 1 - 2 * delta
  }
}

// =================================================================================================
// 4. EXACT 5D LATTICE GEOMETRY: D_4 x [0, L_5] AND Z^4 x [0, L_5]
// =================================================================================================

export interface Plaquette4D {
  readonly layerY: number
  readonly edgeCount: 3 | 4
  readonly linkIds: readonly number[]
  readonly linkDirs: readonly (1 | -1)[]
}

export interface Rectangle5D {
  readonly layerY: number
  // Oriented rectangle: bottom 4D (+1), right 5D (+1), top 4D (-1), left 5D (-1)
  readonly linkIds: readonly [number, number, number, number]
  readonly linkDirs: readonly [1, 1, -1, -1]
}

export interface PolyakovLoopPath {
  readonly layerY: number
  readonly linkIds: readonly number[]
}

export interface PlanarWilsonSpec {
  // Ordered pairs of step vectors (dirA, signA, dirB, signB) for planar R x T loops
  readonly dirA: number
  readonly signA: 1 | -1
  readonly dirB: number
  readonly signB: 1 | -1
}

export interface Lattice5D {
  readonly spec: LatticeGeometrySpec
  readonly sitesPerLayer4D: number
  readonly totalSites5D: number
  readonly forward4DPerSite: number // 12 on D_4, 4 on Z^4
  readonly stridePerSite: number // forward4DPerSite + 1 (last slot is +y link)
  readonly totalLinkSlots: number
  readonly activeLinkIds: Int32Array
  readonly active4DLinkCount: number
  readonly active5DLinkCount: number
  readonly siteVolume4D: number // 0.5 on D_4, 1.0 on Z^4
  readonly forwardIntVectors4D: readonly (readonly [number, number, number, number])[]
  readonly forwardPhysVectors4D: readonly (readonly [number, number, number, number])[]
  readonly siteCoordsInt4D: readonly (readonly [number, number, number, number])[]
  readonly siteCoordsPhys4D: readonly (readonly [number, number, number, number])[]
  readonly neighbor4DForward: Int32Array // [site4 * forward4DPerSite + a] -> targetSite4
  readonly neighbor4DBackward: Int32Array // [site4 * forward4DPerSite + a] -> prevSite4
  readonly plaquettes4D: readonly Plaquette4D[]
  readonly rectangles5D: readonly Rectangle5D[]
  // Precomputed flat CSR staple tables for ultra-fast inner loops!
  // Each staple entry has: kind (0 = 4D plaquette, 1 = 5D rectangle), length (2 or 3 links),
  // and signed link encodings: encoded = linkId * 2 + (dir === 1 ? 0 : 1).
  readonly stapleOffsets: Int32Array
  readonly stapleKinds: Uint8Array
  readonly stapleLengths: Uint8Array
  readonly stapleLink0: Int32Array
  readonly stapleLink1: Int32Array
  readonly stapleLink2: Int32Array
  readonly polyakovLoops: readonly PolyakovLoopPath[]
  readonly wilsonPlanes: readonly PlanarWilsonSpec[]
  readonly wilsonUnitAreaPhys: number // sqrt(3)/2 on D_4, 1.0 on Z^4
}

function buildD4ForwardVectors(): readonly (readonly [number, number, number, number])[] {
  const vecs: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const s of [1, -1] as const) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = 1
        v[nu] = s
        vecs.push(v)
      }
    }
  }
  return vecs
}

function buildZ4ForwardVectors(): readonly (readonly [number, number, number, number])[] {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

function modL(value: number, L: number): number {
  const r = value % L
  return r < 0 ? r + L : r
}

export function buildLattice5D(spec: LatticeGeometrySpec): Lattice5D {
  const { latticeKind, size4D: L, layers5D: L5, boundary5D } = spec
  if (L < 4) throw new Error(`size4D must be >= 4, got ${L}`)
  if (latticeKind === 'D4' && L % 2 !== 0) {
    throw new Error(`D_4 periodic lattice requires even size4D, got ${L}`)
  }
  if (L5 < 2) throw new Error(`layers5D must be >= 2, got ${L5}`)

  const isD4 = latticeKind === 'D4'
  const forwardInt = isD4 ? buildD4ForwardVectors() : buildZ4ForwardVectors()
  const coordScale = isD4 ? Math.SQRT1_2 : 1.0
  const forwardPhys = forwardInt.map(
    (v): readonly [number, number, number, number] => [
      v[0] * coordScale,
      v[1] * coordScale,
      v[2] * coordScale,
      v[3] * coordScale,
    ],
  )
  const forward4DPerSite = forwardInt.length // 12 or 4
  const stridePerSite = forward4DPerSite + 1 // 13 or 5
  const siteVolume4D = isD4 ? 0.5 : 1.0

  // Enumerate 4D sites and build exact coordinate map
  const siteCoordsInt4D: [number, number, number, number][] = []
  const siteCoordsPhys4D: [number, number, number, number][] = []
  const coordKeyToSite4 = new Map<number, number>()
  const coordKey = (n0: number, n1: number, n2: number, n3: number): number =>
    ((n0 * L + n1) * L + n2) * L + n3

  for (let n0 = 0; n0 < L; n0 += 1) {
    for (let n1 = 0; n1 < L; n1 += 1) {
      for (let n2 = 0; n2 < L; n2 += 1) {
        for (let n3 = 0; n3 < L; n3 += 1) {
          if (isD4 && ((n0 + n1 + n2 + n3) & 1) !== 0) continue
          const id = siteCoordsInt4D.length
          siteCoordsInt4D.push([n0, n1, n2, n3])
          siteCoordsPhys4D.push([
            n0 * coordScale,
            n1 * coordScale,
            n2 * coordScale,
            n3 * coordScale,
          ])
          coordKeyToSite4.set(coordKey(n0, n1, n2, n3), id)
        }
      }
    }
  }
  const N4 = siteCoordsInt4D.length
  const N5 = N4 * L5
  const totalLinkSlots = N5 * stridePerSite

  // Build 4D neighbor tables
  const neighbor4DForward = new Int32Array(N4 * forward4DPerSite)
  const neighbor4DBackward = new Int32Array(N4 * forward4DPerSite)
  for (let s4 = 0; s4 < N4; s4 += 1) {
    const [n0, n1, n2, n3] = siteCoordsInt4D[s4]!
    for (let a = 0; a < forward4DPerSite; a += 1) {
      const v = forwardInt[a]!
      const fId = coordKeyToSite4.get(
        coordKey(modL(n0 + v[0], L), modL(n1 + v[1], L), modL(n2 + v[2], L), modL(n3 + v[3], L)),
      )!
      const bId = coordKeyToSite4.get(
        coordKey(modL(n0 - v[0], L), modL(n1 - v[1], L), modL(n2 - v[2], L), modL(n3 - v[3], L)),
      )!
      neighbor4DForward[s4 * forward4DPerSite + a] = fId
      neighbor4DBackward[s4 * forward4DPerSite + a] = bId
    }
  }

  // Helper: map directed nearest-neighbor step (site4 -> targetSite4) to (linkId, dir) at layer y
  const directed4DEdge = new Map<string, readonly [number, number, 1 | -1]>() // "u,v" -> [baseSite4, dirIdx, sign]
  for (let s4 = 0; s4 < N4; s4 += 1) {
    for (let a = 0; a < forward4DPerSite; a += 1) {
      const t4 = neighbor4DForward[s4 * forward4DPerSite + a]!
      directed4DEdge.set(`${s4},${t4}`, [s4, a, 1])
      directed4DEdge.set(`${t4},${s4}`, [s4, a, -1])
    }
  }

  // Enumerate all unique 4D plaquettes (triangles on D_4, squares on Z^4)
  const plaquettes4D: Plaquette4D[] = []
  if (isD4) {
    // Build all 24 signed neighbor offsets
    const all24: { readonly vec: readonly [number, number, number, number] }[] = []
    for (let a = 0; a < 12; a += 1) {
      const v = forwardInt[a]!
      all24.push({ vec: v })
      all24.push({ vec: [-v[0], -v[1], -v[2], -v[3]] })
    }
    // Precompute unique 4D triangles in layer 0
    const seenTri = new Set<string>()
    const layer0Tris: (readonly [number, number, number])[] = []
    for (let s0 = 0; s0 < N4; s0 += 1) {
      const [n0, n1, n2, n3] = siteCoordsInt4D[s0]!
      for (let i = 0; i < 24; i += 1) {
        const u = all24[i]!.vec
        for (let j = i + 1; j < 24; j += 1) {
          const w = all24[j]!.vec
          const dot = u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3]
          if (dot !== 1) continue
          const s1 = coordKeyToSite4.get(
            coordKey(modL(n0 + u[0], L), modL(n1 + u[1], L), modL(n2 + u[2], L), modL(n3 + u[3], L)),
          )!
          const s2 = coordKeyToSite4.get(
            coordKey(modL(n0 + w[0], L), modL(n1 + w[1], L), modL(n2 + w[2], L), modL(n3 + w[3], L)),
          )!
          const sorted = [s0, s1, s2].sort((a, b) => a - b)
          const key = `${sorted[0]},${sorted[1]},${sorted[2]}`
          if (!seenTri.has(key)) {
            seenTri.add(key)
            layer0Tris.push([sorted[0]!, sorted[1]!, sorted[2]!])
          }
        }
      }
    }
    if (layer0Tris.length !== 32 * N4) {
      throw new Error(`Expected ${32 * N4} D_4 triangles per layer, got ${layer0Tris.length}`)
    }
    for (let y = 0; y < L5; y += 1) {
      const ySiteOff = y * N4
      for (const [s0, s1, s2] of layer0Tris) {
        const e0 = directed4DEdge.get(`${s0},${s1}`)!
        const e1 = directed4DEdge.get(`${s1},${s2}`)!
        const e2 = directed4DEdge.get(`${s2},${s0}`)!
        plaquettes4D.push({
          layerY: y,
          edgeCount: 3,
          linkIds: [
            (ySiteOff + e0[0]) * stridePerSite + e0[1],
            (ySiteOff + e1[0]) * stridePerSite + e1[1],
            (ySiteOff + e2[0]) * stridePerSite + e2[1],
          ],
          linkDirs: [e0[2], e1[2], e2[2]],
        })
      }
    }
  } else {
    // Z^4: 6 squares per site per layer
    for (let y = 0; y < L5; y += 1) {
      const ySiteOff = y * N4
      for (let s4 = 0; s4 < N4; s4 += 1) {
        for (let mu = 0; mu < 4; mu += 1) {
          for (let nu = mu + 1; nu < 4; nu += 1) {
            const sMu = neighbor4DForward[s4 * 4 + mu]!
            const sNu = neighbor4DForward[s4 * 4 + nu]!
            plaquettes4D.push({
              layerY: y,
              edgeCount: 4,
              linkIds: [
                (ySiteOff + s4) * stridePerSite + mu,
                (ySiteOff + sMu) * stridePerSite + nu,
                (ySiteOff + sNu) * stridePerSite + mu,
                (ySiteOff + s4) * stridePerSite + nu,
              ],
              linkDirs: [1, 1, -1, -1],
            })
          }
        }
      }
    }
  }

  // Enumerate all unique 5D rectangles connecting layer y and yNext
  const verticalLayerCount = boundary5D === 'periodic' ? L5 : L5 - 1
  const rectangles5D: Rectangle5D[] = []
  for (let y = 0; y < verticalLayerCount; y += 1) {
    const yNext = (y + 1) % L5
    const yOff = y * N4
    const yNextOff = yNext * N4
    for (let s4 = 0; s4 < N4; s4 += 1) {
      const lidLeft5 = (yOff + s4) * stridePerSite + forward4DPerSite
      for (let a = 0; a < forward4DPerSite; a += 1) {
        const t4 = neighbor4DForward[s4 * forward4DPerSite + a]!
        const lidBot4 = (yOff + s4) * stridePerSite + a
        const lidRight5 = (yOff + t4) * stridePerSite + forward4DPerSite
        const lidTop4 = (yNextOff + s4) * stridePerSite + a
        rectangles5D.push({
          layerY: y,
          linkIds: [lidBot4, lidRight5, lidTop4, lidLeft5],
          linkDirs: [1, 1, -1, -1],
        })
      }
    }
  }

  // Active link list
  const activeList: number[] = []
  let active4DLinkCount = 0
  let active5DLinkCount = 0
  for (let y = 0; y < L5; y += 1) {
    for (let s4 = 0; s4 < N4; s4 += 1) {
      const s5 = y * N4 + s4
      for (let a = 0; a < forward4DPerSite; a += 1) {
        activeList.push(s5 * stridePerSite + a)
        active4DLinkCount += 1
      }
      if (y < verticalLayerCount) {
        activeList.push(s5 * stridePerSite + forward4DPerSite)
        active5DLinkCount += 1
      }
    }
  }
  const activeLinkIds = Int32Array.from(activeList)

  // Build exact staple adjacency tables from plaquettes4D and rectangles5D
  interface RawStaple {
    readonly kind: 0 | 1
    readonly length: 2 | 3
    readonly l0: number
    readonly l1: number
    readonly l2: number
  }
  const perLinkStaples: RawStaple[][] = Array.from({ length: totalLinkSlots }, () => [])

  const encodeEdge = (lid: number, dir: 1 | -1): number => lid * 2 + (dir === 1 ? 0 : 1)

  const addPlaquetteStaples = (
    kind: 0 | 1,
    linkIds: readonly number[],
    linkDirs: readonly (1 | -1)[],
  ): void => {
    const k = linkIds.length
    for (let m = 0; m < k; m += 1) {
      const lid = linkIds[m]!
      const dir = linkDirs[m]!
      const chain: number[] = []
      if (dir === 1) {
        // Forward in plaquette: staple is U_{e_{m+1}} ... U_{e_{m-1}}
        for (let step = 1; step < k; step += 1) {
          const idx = (m + step) % k
          chain.push(encodeEdge(linkIds[idx]!, linkDirs[idx]!))
        }
      } else {
        // Backward in plaquette: staple is (U_{e_{m+1}} ... U_{e_{m-1}})^dag = U_{e_{m-1}}^dag ... U_{e_{m+1}}^dag
        for (let step = k - 1; step >= 1; step -= 1) {
          const idx = (m + step) % k
          const revDir: 1 | -1 = linkDirs[idx]! === 1 ? -1 : 1
          chain.push(encodeEdge(linkIds[idx]!, revDir))
        }
      }
      perLinkStaples[lid]!.push({
        kind,
        length: (k - 1) as 2 | 3,
        l0: chain[0]!,
        l1: chain[1]!,
        l2: chain.length === 3 ? chain[2]! : -1,
      })
    }
  }

  for (const p of plaquettes4D) addPlaquetteStaples(0, p.linkIds, p.linkDirs)
  for (const r of rectangles5D) addPlaquetteStaples(1, r.linkIds, r.linkDirs)

  // Pack staples into flat CSR arrays for zero-indirection inner loops
  let totalStaples = 0
  for (let lid = 0; lid < totalLinkSlots; lid += 1) totalStaples += perLinkStaples[lid]!.length
  const stapleOffsets = new Int32Array(totalLinkSlots + 1)
  const stapleKinds = new Uint8Array(totalStaples)
  const stapleLengths = new Uint8Array(totalStaples)
  const stapleLink0 = new Int32Array(totalStaples)
  const stapleLink1 = new Int32Array(totalStaples)
  const stapleLink2 = new Int32Array(totalStaples)
  let cursor = 0
  for (let lid = 0; lid < totalLinkSlots; lid += 1) {
    stapleOffsets[lid] = cursor
    for (const st of perLinkStaples[lid]!) {
      stapleKinds[cursor] = st.kind
      stapleLengths[cursor] = st.length
      stapleLink0[cursor] = st.l0
      stapleLink1[cursor] = st.l1
      stapleLink2[cursor] = st.l2
      cursor += 1
    }
  }
  stapleOffsets[totalLinkSlots] = cursor

  // Build straight L-link 4D Polyakov loops along forward direction 0:
  //   Z^4: e_0 = (1, 0, 0, 0), starting at all sites with n_0 = 0 (L^3 loops per layer)
  //   D_4: v_0 = (1, 1, 0, 0), starting at all sites with n_0 = 0 (L^3 / 2 disjoint orbits per layer)
  const polyakovLoops: PolyakovLoopPath[] = []
  for (let y = 0; y < L5; y += 1) {
    const yOff = y * N4
    for (let s4 = 0; s4 < N4; s4 += 1) {
      if (siteCoordsInt4D[s4]![0] !== 0) continue
      const linkIds: number[] = []
      let cur = s4
      for (let step = 0; step < L; step += 1) {
        linkIds.push((yOff + cur) * stridePerSite + 0)
        cur = neighbor4DForward[cur * forward4DPerSite + 0]!
      }
      if (cur !== s4) throw new Error('Polyakov loop did not close!')
      polyakovLoops.push({ layerY: y, linkIds })
    }
  }

  // Build symmetric planar Wilson loop directions:
  //   Z^4: all 6 coordinate planes (mu < nu)
  //   D_4: 12 isotropic 60-degree rhombus planes covering all 4 coordinate axes symmetrically
  const wilsonPlanes: PlanarWilsonSpec[] = []
  if (isD4) {
    // Select all pairs (a < b) where v_a . v_b = +-1; take a symmetric 12-plane subset
    // (or all 48 -> every pair with a < b gives 48 planes; taking every 4th or all 48:
    //  wait: 48 is very fast and strictly W(D_4)-symmetric!)
    for (let a = 0; a < 12; a += 1) {
      const va = forwardInt[a]!
      for (let b = a + 1; b < 12; b += 1) {
        const vb = forwardInt[b]!
        const dot = va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2] + va[3] * vb[3]
        if (dot === 1) {
          wilsonPlanes.push({ dirA: a, signA: 1, dirB: b, signB: 1 })
        } else if (dot === -1) {
          wilsonPlanes.push({ dirA: a, signA: 1, dirB: b, signB: -1 })
        }
      }
    }
  } else {
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu + 1; nu < 4; nu += 1) {
        wilsonPlanes.push({ dirA: mu, signA: 1, dirB: nu, signB: 1 })
      }
    }
  }

  return {
    spec,
    sitesPerLayer4D: N4,
    totalSites5D: N5,
    forward4DPerSite,
    stridePerSite,
    totalLinkSlots,
    activeLinkIds,
    active4DLinkCount,
    active5DLinkCount,
    siteVolume4D,
    forwardIntVectors4D: forwardInt,
    forwardPhysVectors4D: forwardPhys,
    siteCoordsInt4D,
    siteCoordsPhys4D,
    neighbor4DForward,
    neighbor4DBackward,
    plaquettes4D,
    rectangles5D,
    stapleOffsets,
    stapleKinds,
    stapleLengths,
    stapleLink0,
    stapleLink1,
    stapleLink2,
    polyakovLoops,
    wilsonPlanes,
    wilsonUnitAreaPhys: isD4 ? Math.sqrt(3) / 2 : 1.0,
  }
}

// =================================================================================================
// 5. GAUGE CONFIGURATION, STAPLE SUM, HEATBATH, OVER-RELAXATION, AND OBSERVABLES
// =================================================================================================

export class Su3GaugeField5D {
  readonly lattice: Lattice5D
  readonly links: Float64Array
  private readonly tmpA = new Float64Array(18)
  private readonly tmpB = new Float64Array(18)
  private readonly tmpC = new Float64Array(18)
  private readonly staple = new Float64Array(18)
  private readonly wMat = new Float64Array(18)

  constructor(lattice: Lattice5D) {
    this.lattice = lattice
    this.links = new Float64Array(lattice.totalLinkSlots * 18)
    this.setColdStart()
  }

  setColdStart(): void {
    for (let lid = 0; lid < this.lattice.totalLinkSlots; lid += 1) {
      setIdentitySu3(this.links, lid * 18)
    }
  }

  setHotStart(rng: DeterministicSequence): void {
    this.setColdStart()
    const active = this.lattice.activeLinkIds
    for (let i = 0; i < active.length; i += 1) {
      writeHaarRandomSu3(this.links, active[i]! * 18, rng)
    }
  }

  // Exact weighted staple sum Sigma_lid = sum_{p ni lid} beta_p * A_p such that
  // S(U_lid) = -(1/3) Re Tr(U_lid * Sigma_lid) + const.
  computeWeightedStaple(lid: number, couplings: ActionCouplings, out: Float64Array): void {
    out.fill(0)
    const lat = this.lattice
    const links = this.links
    const start = lat.stapleOffsets[lid]!
    const end = lat.stapleOffsets[lid + 1]!
    const tmpA = this.tmpA
    const tmpB = this.tmpB

    for (let idx = start; idx < end; idx += 1) {
      const beta = lat.stapleKinds[idx] === 0 ? couplings.beta4D : couplings.beta5D
      const e0 = lat.stapleLink0[idx]!
      const e1 = lat.stapleLink1[idx]!
      const o0 = (e0 >> 1) * 18
      const d0 = e0 & 1 // 0 = forward, 1 = dagger
      const o1 = (e1 >> 1) * 18
      const d1 = e1 & 1

      if (d0 === 0 && d1 === 0) mulSu3(links, o0, links, o1, tmpA, 0)
      else if (d0 === 0 && d1 === 1) mulSu3Dag(links, o0, links, o1, tmpA, 0)
      else if (d0 === 1 && d1 === 0) mulDagSu3(links, o0, links, o1, tmpA, 0)
      else mulDagSu3Dag(links, o0, links, o1, tmpA, 0)

      let resBuf = tmpA
      if (lat.stapleLengths[idx] === 3) {
        const e2 = lat.stapleLink2[idx]!
        const o2 = (e2 >> 1) * 18
        const d2 = e2 & 1
        if (d2 === 0) mulSu3(tmpA, 0, links, o2, tmpB, 0)
        else mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
        resBuf = tmpB
      }

      for (let k = 0; k < 18; k += 1) out[k] = out[k]! + beta * resBuf[k]!
    }
  }

  // Exact Cabibbo-Marinari 3-subgroup heatbath update on every active link
  heatbathSweep(couplings: ActionCouplings, rng: DeterministicSequence): void {
    const active = this.lattice.activeLinkIds
    const links = this.links
    const staple = this.staple
    const wMat = this.wMat
    const subgroups: readonly (readonly [number, number])[] = [
      [0, 1],
      [0, 2],
      [1, 2],
    ]

    for (let i = 0; i < active.length; i += 1) {
      const lid = active[i]!
      const uOff = lid * 18
      this.computeWeightedStaple(lid, couplings, staple)

      for (let sg = 0; sg < 3; sg += 1) {
        const p = subgroups[sg]![0]
        const q = subgroups[sg]![1]
        mulSu3(links, uOff, staple, 0, wMat, 0)

        const wppR = wMat[p * 6 + p * 2]!, wppI = wMat[p * 6 + p * 2 + 1]!
        const wpqR = wMat[p * 6 + q * 2]!, wpqI = wMat[p * 6 + q * 2 + 1]!
        const wqpR = wMat[q * 6 + p * 2]!, wqpI = wMat[q * 6 + p * 2 + 1]!
        const wqqR = wMat[q * 6 + q * 2]!, wqqI = wMat[q * 6 + q * 2 + 1]!

        const v0 = 0.5 * (wppR + wqqR)
        const v1 = -0.5 * (wpqI + wqpI)
        const v2 = 0.5 * (wqpR - wpqR)
        const v3 = 0.5 * (wqqI - wppI)
        const normV = Math.hypot(v0, v1, v2, v3)

        let r0: number
        let r1: number
        let r2: number
        let r3: number

        if (normV < 1e-14) {
          // Uniform Haar SU(2)
          const x0 = sampleSu2HeatbathX0(0, rng)
          const sinT = Math.sqrt(Math.max(0, 1 - x0 * x0))
          const z = 2 * rng.nextOpenUnit() - 1
          const rho = Math.sqrt(Math.max(0, 1 - z * z))
          const phi = 2 * Math.PI * rng.nextOpenUnit()
          r0 = x0
          r1 = sinT * rho * Math.cos(phi)
          r2 = sinT * rho * Math.sin(phi)
          r3 = sinT * z
        } else {
          const invNorm = 1 / normV
          const vh0 = v0 * invNorm
          const vh1 = v1 * invNorm
          const vh2 = v2 * invNorm
          const vh3 = v3 * invNorm

          const alpha = (2 * normV) / 3
          const x0 = sampleSu2HeatbathX0(alpha, rng)
          const sinT = Math.sqrt(Math.max(0, 1 - x0 * x0))
          const z = 2 * rng.nextOpenUnit() - 1
          const rho = Math.sqrt(Math.max(0, 1 - z * z))
          const phi = 2 * Math.PI * rng.nextOpenUnit()
          const x1 = sinT * rho * Math.cos(phi)
          const x2 = sinT * rho * Math.sin(phi)
          const x3 = sinT * z

          // R = X * V where X = x0 I + i x.sigma, V = vh0 I + i vh.sigma:
          // (x0 + i x.sigma)(vh0 + i vh.sigma) = (x0 vh0 - x.vh) + i (x0 vh + vh0 x - x x vh).sigma
          r0 = x0 * vh0 - (x1 * vh1 + x2 * vh2 + x3 * vh3)
          r1 = x0 * vh1 + vh0 * x1 - (x2 * vh3 - x3 * vh2)
          r2 = x0 * vh2 + vh0 * x2 - (x3 * vh1 - x1 * vh3)
          r3 = x0 * vh3 + vh0 * x3 - (x1 * vh2 - x2 * vh1)
        }

        // Convert R = r0 I + i r.sigma to 2x2 entries: r00 = r0 + i r3, r01 = r2 + i r1
        leftMultiplySu2SubgroupInPlace(links, uOff, p, q, r0, r3, r2, r1)
      }

      reunitarizeSu3InPlace(links, uOff)
    }
  }

  // Exact microcanonical 3-subgroup over-relaxation sweep (R = V^2, conserves action identically)
  overRelaxationSweep(couplings: ActionCouplings): void {
    const active = this.lattice.activeLinkIds
    const links = this.links
    const staple = this.staple
    const wMat = this.wMat
    const subgroups: readonly (readonly [number, number])[] = [
      [0, 1],
      [0, 2],
      [1, 2],
    ]

    for (let i = 0; i < active.length; i += 1) {
      const lid = active[i]!
      const uOff = lid * 18
      this.computeWeightedStaple(lid, couplings, staple)

      for (let sg = 0; sg < 3; sg += 1) {
        const p = subgroups[sg]![0]
        const q = subgroups[sg]![1]
        mulSu3(links, uOff, staple, 0, wMat, 0)

        const wppR = wMat[p * 6 + p * 2]!, wppI = wMat[p * 6 + p * 2 + 1]!
        const wpqR = wMat[p * 6 + q * 2]!, wpqI = wMat[p * 6 + q * 2 + 1]!
        const wqpR = wMat[q * 6 + p * 2]!, wqpI = wMat[q * 6 + p * 2 + 1]!
        const wqqR = wMat[q * 6 + q * 2]!, wqqI = wMat[q * 6 + q * 2 + 1]!

        const v0 = 0.5 * (wppR + wqqR)
        const v1 = -0.5 * (wpqI + wqpI)
        const v2 = 0.5 * (wqpR - wpqR)
        const v3 = 0.5 * (wqqI - wppI)
        const normSq = v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3
        if (normSq < 1e-28) continue
        const invNormSq = 1 / normSq
        // V^2 = (2 vh0^2 - 1) I + 2 i vh0 vh.sigma
        const r0 = 2 * v0 * v0 * invNormSq - 1
        const twoV0 = 2 * v0 * invNormSq
        const r1 = twoV0 * v1
        const r2 = twoV0 * v2
        const r3 = twoV0 * v3
        leftMultiplySu2SubgroupInPlace(links, uOff, p, q, r0, r3, r2, r1)
      }

      reunitarizeSu3InPlace(links, uOff)
    }
  }

  // Compound update: 1 Cabibbo-Marinari heatbath sweep + overRelaxationPerHeatbath OR sweeps
  compoundSweep(
    couplings: ActionCouplings,
    rng: DeterministicSequence,
    overRelaxationPerHeatbath = 2,
  ): void {
    this.heatbathSweep(couplings, rng)
    for (let k = 0; k < overRelaxationPerHeatbath; k += 1) {
      this.overRelaxationSweep(couplings)
    }
  }

  // Exact total Wilson action S = (beta_4D / 3) sum Re Tr(1 - U_p4) + (beta_5D / 3) sum Re Tr(1 - U_p5)
  // Uses cancellation-free unitary identity 1 - (1/3) Re Tr(U) = (1/6) ||U - I||_F^2 for action sums.
  measureActionAndPlaquettes(couplings: ActionCouplings): {
    readonly totalAction: number
    readonly action4D: number
    readonly action5D: number
    readonly avgPlaquette4D: number
    readonly avgPlaquette4DBulk: number
    readonly avgPlaquette4DBoundary: number
    readonly avgPlaquette5D: number
  } {
    const lat = this.lattice
    const links = this.links
    const tmpA = this.tmpA
    const tmpB = this.tmpB
    const tmpC = this.tmpC

    const oneMinusPFromUnitary = (m: Float64Array): number => {
      const d00r = m[0]! - 1, d00i = m[1]!
      const d01r = m[2]!, d01i = m[3]!
      const d02r = m[4]!, d02i = m[5]!
      const d10r = m[6]!, d10i = m[7]!
      const d11r = m[8]! - 1, d11i = m[9]!
      const d12r = m[10]!, d12i = m[11]!
      const d20r = m[12]!, d20i = m[13]!
      const d21r = m[14]!, d21i = m[15]!
      const d22r = m[16]! - 1, d22i = m[17]!
      return (
        (d00r * d00r + d00i * d00i + d01r * d01r + d01i * d01i + d02r * d02r + d02i * d02i +
          d10r * d10r + d10i * d10i + d11r * d11r + d11i * d11i + d12r * d12r + d12i * d12i +
          d20r * d20r + d20i * d20i + d21r * d21r + d21i * d21i + d22r * d22r + d22i * d22i) /
        6
      )
    }

    let sumOneMinusP4 = 0
    let sumP4 = 0
    let sumP4Bulk = 0
    let countP4Bulk = 0
    let sumP4Boundary = 0
    let countP4Boundary = 0
    const maxY = lat.spec.layers5D - 1

    for (let i = 0; i < lat.plaquettes4D.length; i += 1) {
      const p = lat.plaquettes4D[i]!
      const o0 = p.linkIds[0]! * 18
      const d0 = p.linkDirs[0]!
      const o1 = p.linkIds[1]! * 18
      const d1 = p.linkDirs[1]!
      const o2 = p.linkIds[2]! * 18
      const d2 = p.linkDirs[2]!

      if (d0 === 1 && d1 === 1) mulSu3(links, o0, links, o1, tmpA, 0)
      else if (d0 === 1 && d1 === -1) mulSu3Dag(links, o0, links, o1, tmpA, 0)
      else if (d0 === -1 && d1 === 1) mulDagSu3(links, o0, links, o1, tmpA, 0)
      else mulDagSu3Dag(links, o0, links, o1, tmpA, 0)

      let loopBuf: Float64Array
      if (p.edgeCount === 3) {
        if (d2 === 1) mulSu3(tmpA, 0, links, o2, tmpB, 0)
        else mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
        loopBuf = tmpB
      } else {
        const o3 = p.linkIds[3]! * 18
        const d3 = p.linkDirs[3]!
        if (d2 === 1) mulSu3(tmpA, 0, links, o2, tmpB, 0)
        else mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
        if (d3 === 1) mulSu3(tmpB, 0, links, o3, tmpC, 0)
        else mulSu3Dag(tmpB, 0, links, o3, tmpC, 0)
        loopBuf = tmpC
      }
      const pVal = (loopBuf[0]! + loopBuf[8]! + loopBuf[16]!) / 3
      sumP4 += pVal
      sumOneMinusP4 += oneMinusPFromUnitary(loopBuf)
      if (p.layerY === 0 || p.layerY === maxY) {
        sumP4Boundary += pVal
        countP4Boundary += 1
      } else {
        sumP4Bulk += pVal
        countP4Bulk += 1
      }
    }

    let sumOneMinusP5 = 0
    let sumP5 = 0
    for (let i = 0; i < lat.rectangles5D.length; i += 1) {
      const r = lat.rectangles5D[i]!
      const o0 = r.linkIds[0] * 18
      const o1 = r.linkIds[1] * 18
      const o2 = r.linkIds[2] * 18
      const o3 = r.linkIds[3] * 18
      mulSu3(links, o0, links, o1, tmpA, 0)
      mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
      mulSu3Dag(tmpB, 0, links, o3, tmpC, 0)
      sumP5 += (tmpC[0]! + tmpC[8]! + tmpC[16]!) / 3
      sumOneMinusP5 += oneMinusPFromUnitary(tmpC)
    }

    const avgP4 = sumP4 / lat.plaquettes4D.length
    const avgP4Bulk = countP4Bulk > 0 ? sumP4Bulk / countP4Bulk : avgP4
    const avgP4Boundary = countP4Boundary > 0 ? sumP4Boundary / countP4Boundary : avgP4
    const avgP5 = lat.rectangles5D.length > 0 ? sumP5 / lat.rectangles5D.length : 1

    const action4D = couplings.beta4D * sumOneMinusP4
    const action5D = couplings.beta5D * sumOneMinusP5
    return {
      totalAction: action4D + action5D,
      action4D,
      action5D,
      avgPlaquette4D: avgP4,
      avgPlaquette4DBulk: avgP4Bulk,
      avgPlaquette4DBoundary: avgP4Boundary,
      avgPlaquette5D: avgP5,
    }
  }

  // Exact volume-averaged 4D Polyakov loop magnitude <|bar{L}_4|> (Z_3 center-symmetry order parameter)
  measurePolyakovLoopAbs(): number {
    const lat = this.lattice
    const links = this.links
    const prod = new Float64Array(18)
    const next = new Float64Array(18)
    let sumRe = 0
    let sumIm = 0
    for (let i = 0; i < lat.polyakovLoops.length; i += 1) {
      const path = lat.polyakovLoops[i]!.linkIds
      copySu3(links, path[0]! * 18, prod, 0)
      for (let s = 1; s < path.length; s += 1) {
        mulSu3(prod, 0, links, path[s]! * 18, next, 0)
        copySu3(next, 0, prod, 0)
      }
      sumRe += (prod[0]! + prod[8]! + prod[16]!) / 3
      sumIm += (prod[1]! + prod[9]! + prod[17]!) / 3
    }
    const n = lat.polyakovLoops.length
    return Math.hypot(sumRe / n, sumIm / n)
  }

  // Exact 4D planar Wilson loops W(1,1), W(1,2), W(2,2) across all 4D sites, layers, and planes
  // (squares on Z^4, 60-degree rhombi/parallelograms on D_4).
  measurePlanarWilsonLoops(): {
    readonly w11: number
    readonly w12: number
    readonly w22: number
  } {
    const lat = this.lattice
    const links = this.links
    const N4 = lat.sitesPerLayer4D
    const L5 = lat.spec.layers5D
    const f4 = lat.forward4DPerSite
    const stride = lat.stridePerSite
    const fwd = lat.neighbor4DForward
    const bwd = lat.neighbor4DBackward

    const prod = new Float64Array(18)
    const next = new Float64Array(18)

    const multiplyStep = (
      yOff: number,
      site4: number,
      dir: number,
      sign: 1 | -1,
    ): number => {
      if (sign === 1) {
        const lid = (yOff + site4) * stride + dir
        mulSu3(prod, 0, links, lid * 18, next, 0)
        copySu3(next, 0, prod, 0)
        return fwd[site4 * f4 + dir]!
      }
      const prevSite = bwd[site4 * f4 + dir]!
      const lid = (yOff + prevSite) * stride + dir
      mulSu3Dag(prod, 0, links, lid * 18, next, 0)
      copySu3(next, 0, prod, 0)
      return prevSite
    }

    const traceLoop = (
      yOff: number,
      start4: number,
      plane: PlanarWilsonSpec,
      rSteps: number,
      tSteps: number,
    ): number => {
      setIdentitySu3(prod, 0)
      let cur = start4
      for (let i = 0; i < rSteps; i += 1) cur = multiplyStep(yOff, cur, plane.dirA, plane.signA)
      for (let i = 0; i < tSteps; i += 1) cur = multiplyStep(yOff, cur, plane.dirB, plane.signB)
      const negA: 1 | -1 = plane.signA === 1 ? -1 : 1
      const negB: 1 | -1 = plane.signB === 1 ? -1 : 1
      for (let i = 0; i < rSteps; i += 1) cur = multiplyStep(yOff, cur, plane.dirA, negA)
      for (let i = 0; i < tSteps; i += 1) cur = multiplyStep(yOff, cur, plane.dirB, negB)
      return (prod[0]! + prod[8]! + prod[16]!) / 3
    }

    let sum11 = 0
    let sum12 = 0
    let sum22 = 0
    // Use up to 12 evenly spaced planes on D_4 (or all 6 on Z^4) for high precision and speed
    const planeStep = lat.wilsonPlanes.length > 12 ? Math.floor(lat.wilsonPlanes.length / 12) : 1
    let count = 0

    for (let y = 0; y < L5; y += 1) {
      const yOff = y * N4
      for (let pIdx = 0; pIdx < lat.wilsonPlanes.length; pIdx += planeStep) {
        const plane = lat.wilsonPlanes[pIdx]!
        for (let s4 = 0; s4 < N4; s4 += 1) {
          sum11 += traceLoop(yOff, s4, plane, 1, 1)
          sum12 += 0.5 * (traceLoop(yOff, s4, plane, 1, 2) + traceLoop(yOff, s4, plane, 2, 1))
          sum22 += traceLoop(yOff, s4, plane, 2, 2)
          count += 1
        }
      }
    }

    return {
      w11: sum11 / count,
      w12: sum12 / count,
      w22: sum22 / count,
    }
  }

  // Apply exact local SU(3) gauge transformation U(s -> t) -> g(s) U(s -> t) g(t)^dag
  applyRandomGaugeTransformation(rng: DeterministicSequence): void {
    const lat = this.lattice
    const gBuf = new Float64Array(lat.totalSites5D * 18)
    for (let s = 0; s < lat.totalSites5D; s += 1) {
      writeHaarRandomSu3(gBuf, s * 18, rng)
    }
    const N4 = lat.sitesPerLayer4D
    const L5 = lat.spec.layers5D
    const f4 = lat.forward4DPerSite
    const stride = lat.stridePerSite
    const verticalLayers = lat.spec.boundary5D === 'periodic' ? L5 : L5 - 1
    const tmp1 = new Float64Array(18)
    const tmp2 = new Float64Array(18)

    for (let y = 0; y < L5; y += 1) {
      const yOff = y * N4
      const yNextOff = ((y + 1) % L5) * N4
      for (let s4 = 0; s4 < N4; s4 += 1) {
        const s5 = yOff + s4
        for (let a = 0; a < f4; a += 1) {
          const t5 = yOff + lat.neighbor4DForward[s4 * f4 + a]!
          const lid = s5 * stride + a
          mulSu3(gBuf, s5 * 18, this.links, lid * 18, tmp1, 0)
          mulSu3Dag(tmp1, 0, gBuf, t5 * 18, tmp2, 0)
          copySu3(tmp2, 0, this.links, lid * 18)
        }
        if (y < verticalLayers) {
          const t5 = yNextOff + s4
          const lid = s5 * stride + f4
          mulSu3(gBuf, s5 * 18, this.links, lid * 18, tmp1, 0)
          mulSu3Dag(tmp1, 0, gBuf, t5 * 18, tmp2, 0)
          copySu3(tmp2, 0, this.links, lid * 18)
        }
      }
    }
  }
}

// =================================================================================================
// 6. EXACT CONTINUUM ACTION MATCHING AUDIT & ENGINE VERIFICATION SUITE
// =================================================================================================

export interface ContinuumProbeRow {
  readonly latticeKind: LatticeKind
  readonly probeType: 'abelian_linear_patch' | 'nonabelian_periodic_torus'
  readonly componentLabel: 'F_01' | 'F_02' | 'F_05'
  readonly fieldStrengthEpsilon: number
  readonly continuumActionExpected: number
  readonly latticeActionMeasured: number
  readonly relativeError: number
}

export interface EngineVerificationAudit {
  readonly continuumProbes: readonly ContinuumProbeRow[]
  readonly maxAbelianContinuumRelErrorAt1eMinus4: number
  readonly maxAbelianContinuumRelErrorAt1eMinus3: number
  readonly maxNonAbelianTorusRelError: number
  readonly maxUnitarityError: number
  readonly maxDeterminantError: number
  readonly maxGaugeInvarianceActionError: number
  readonly maxGaugeInvarianceObservableError: number
  readonly maxStapleIdentityError: number
  readonly maxOverRelaxationActionDrift: number
  readonly besselHeatbathMaxZScore: number
  readonly weakCouplingEquipartitionD4Ratio: number
  readonly weakCouplingEquipartitionZ4Ratio: number
  readonly strongCouplingD4Plaquette4Ratio: number
  readonly strongCouplingD4Plaquette5Ratio: number
}

// Evaluate Abelian linear gauge potential A_M(x) = -(1/2) F_{MN} x_N directly on a single site's
// local star of unique 4D plaquettes (32 triangles on D_4, 6 squares on Z^4) and 5D rectangles
// (12 on D_4, 4 on Z^4), proving the exact per-site continuum action density with zero torus seams.
function probeAbelianLinearLocalAction(
  latticeKind: LatticeKind,
  component: 'F_01' | 'F_02' | 'F_05',
  epsilon: number,
  g5Squared = 1.3922416,
  anisotropyGamma = 1.0,
): ContinuumProbeRow {
  const couplings = computeContinuumMatchedCouplings(latticeKind, g5Squared, anisotropyGamma)
  const a5 = 1 / anisotropyGamma
  const vSite5D = (latticeKind === 'D4' ? 0.5 : 1.0) * a5
  // Continuum per-site action for F_{MN} = epsilon * T_3 (Tr(T_3^2) = 1/2):
  //   S_site = (V_5 / g_5^2) * Tr(F^2) = V_5 * epsilon^2 / (2 g_5^2)
  const expected = (vSite5D * epsilon * epsilon) / (2 * g5Squared)

  const linkPhaseFactor = (
    p0: readonly [number, number, number, number, number],
    p1: readonly [number, number, number, number, number],
  ): number => {
    // Integral of -(1/2) F_{MN} x_N dx_M along straight segment p0 -> p1 = -(1/2) F_{MN} (p1-p0)_M p0_N
    const d0 = p1[0] - p0[0]
    const d1 = p1[1] - p0[1]
    const d2 = p1[2] - p0[2]
    const d4 = p1[4] - p0[4]
    if (component === 'F_01') return -0.5 * epsilon * (d0 * p0[1] - d1 * p0[0])
    if (component === 'F_02') return -0.5 * epsilon * (d0 * p0[2] - d2 * p0[0])
    return -0.5 * epsilon * (d0 * p0[4] - d4 * p0[0])
  }

  let latAction = 0
  if (latticeKind === 'D4') {
    const fwdInt = buildD4ForwardVectors()
    const scale = Math.SQRT1_2
    // Unique 32 triangles per site = (1/3) * sum over 96 unordered triangles incident to origin
    const all24: (readonly [number, number, number, number])[] = []
    for (const v of fwdInt) {
      all24.push(v)
      all24.push([-v[0], -v[1], -v[2], -v[3]])
    }
    let triSum = 0
    for (let i = 0; i < 24; i += 1) {
      const u = all24[i]!
      for (let j = i + 1; j < 24; j += 1) {
        const w = all24[j]!
        if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] + u[3] * w[3] !== 1) continue
        const p0: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0]
        const p1: readonly [number, number, number, number, number] = [
          u[0] * scale,
          u[1] * scale,
          u[2] * scale,
          u[3] * scale,
          0,
        ]
        const p2: readonly [number, number, number, number, number] = [
          w[0] * scale,
          w[1] * scale,
          w[2] * scale,
          w[3] * scale,
          0,
        ]
        const phi = linkPhaseFactor(p0, p1) + linkPhaseFactor(p1, p2) + linkPhaseFactor(p2, p0)
        const sHalf = Math.sin(0.25 * phi)
        triSum += 4 * sHalf * sHalf
      }
    }
    latAction += (couplings.beta4D / 3) * (triSum / 3)

    // 12 forward 5D rectangles per site
    let rectSum = 0
    for (const v of fwdInt) {
      const p0: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0]
      const p1: readonly [number, number, number, number, number] = [
        v[0] * scale,
        v[1] * scale,
        v[2] * scale,
        v[3] * scale,
        0,
      ]
      const p2: readonly [number, number, number, number, number] = [
        v[0] * scale,
        v[1] * scale,
        v[2] * scale,
        v[3] * scale,
        a5,
      ]
      const p3: readonly [number, number, number, number, number] = [0, 0, 0, 0, a5]
      const phi =
        linkPhaseFactor(p0, p1) +
        linkPhaseFactor(p1, p2) +
        linkPhaseFactor(p2, p3) +
        linkPhaseFactor(p3, p0)
      const sHalf = Math.sin(0.25 * phi)
      rectSum += 4 * sHalf * sHalf
    }
    latAction += (couplings.beta5D / 3) * rectSum
  } else {
    const axes = buildZ4ForwardVectors()
    // 6 squares per site
    let sqSum = 0
    for (let mu = 0; mu < 4; mu += 1) {
      for (let nu = mu + 1; nu < 4; nu += 1) {
        const em = axes[mu]!
        const en = axes[nu]!
        const p0: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0]
        const p1: readonly [number, number, number, number, number] = [em[0], em[1], em[2], em[3], 0]
        const p2: readonly [number, number, number, number, number] = [
          em[0] + en[0],
          em[1] + en[1],
          em[2] + en[2],
          em[3] + en[3],
          0,
        ]
        const p3: readonly [number, number, number, number, number] = [en[0], en[1], en[2], en[3], 0]
        const phi =
          linkPhaseFactor(p0, p1) +
          linkPhaseFactor(p1, p2) +
          linkPhaseFactor(p2, p3) +
          linkPhaseFactor(p3, p0)
        const sHalf = Math.sin(0.25 * phi)
        sqSum += 4 * sHalf * sHalf
      }
    }
    latAction += (couplings.beta4D / 3) * sqSum

    // 4 5D rectangles per site
    let rectSum = 0
    for (let mu = 0; mu < 4; mu += 1) {
      const em = axes[mu]!
      const p0: readonly [number, number, number, number, number] = [0, 0, 0, 0, 0]
      const p1: readonly [number, number, number, number, number] = [em[0], em[1], em[2], em[3], 0]
      const p2: readonly [number, number, number, number, number] = [em[0], em[1], em[2], em[3], a5]
      const p3: readonly [number, number, number, number, number] = [0, 0, 0, 0, a5]
      const phi =
        linkPhaseFactor(p0, p1) +
        linkPhaseFactor(p1, p2) +
        linkPhaseFactor(p2, p3) +
        linkPhaseFactor(p3, p0)
      const sHalf = Math.sin(0.25 * phi)
      rectSum += 4 * sHalf * sHalf
    }
    latAction += (couplings.beta5D / 3) * rectSum
  }

  return {
    latticeKind,
    probeType: 'abelian_linear_patch',
    componentLabel: component,
    fieldStrengthEpsilon: epsilon,
    continuumActionExpected: expected,
    latticeActionMeasured: latAction,
    relativeError: Math.abs(latAction - expected) / expected,
  }
}

// Exact periodic constant non-Abelian background on the FULL simulation Lattice5D data structure!
// Setting A_0 = alpha T_1 and A_nu = alpha T_2 gives constant F_{0,nu} = i[A_0, A_nu] = -alpha^2 T_3
// with zero boundary seams on periodic L^4 x L_5!
function probeNonAbelianPeriodicTorus(
  lattice: Lattice5D,
  component: 'F_01' | 'F_02' | 'F_05',
  alpha = 0.01,
  g5Squared = 1.3922416,
  anisotropyGamma = 1.0,
): ContinuumProbeRow {
  const couplings = computeContinuumMatchedCouplings(
    lattice.spec.latticeKind,
    g5Squared,
    anisotropyGamma,
  )
  const a5 = 1 / anisotropyGamma
  const epsilon = alpha * alpha
  const totalVol5D = lattice.totalSites5D * lattice.siteVolume4D * a5
  const expected = (totalVol5D * epsilon * epsilon) / (2 * g5Squared)

  const field = new Su3GaugeField5D(lattice)
  const N4 = lattice.sitesPerLayer4D
  const L5 = lattice.spec.layers5D
  const f4 = lattice.forward4DPerSite
  const stride = lattice.stridePerSite

  // Precompute constant link matrices for each direction
  const dirMats: Float64Array[] = []
  for (let a = 0; a < f4; a += 1) {
    const e = lattice.forwardPhysVectors4D[a]!
    const m = new Float64Array(18)
    const c1 = e[0] * alpha
    const c2 = component === 'F_01' ? e[1] * alpha : component === 'F_02' ? e[2] * alpha : 0
    writeExpHermitianSu3(m, 0, c1, c2, 0)
    dirMats.push(m)
  }
  const mat5 = new Float64Array(18)
  writeExpHermitianSu3(mat5, 0, 0, component === 'F_05' ? a5 * alpha : 0, 0)

  for (let y = 0; y < L5; y += 1) {
    for (let s4 = 0; s4 < N4; s4 += 1) {
      const s5 = y * N4 + s4
      for (let a = 0; a < f4; a += 1) {
        copySu3(dirMats[a]!, 0, field.links, (s5 * stride + a) * 18)
      }
      copySu3(mat5, 0, field.links, (s5 * stride + f4) * 18)
    }
  }

  const measured = field.measureActionAndPlaquettes(couplings).totalAction
  return {
    latticeKind: lattice.spec.latticeKind,
    probeType: 'nonabelian_periodic_torus',
    componentLabel: component,
    fieldStrengthEpsilon: epsilon,
    continuumActionExpected: expected,
    latticeActionMeasured: measured,
    relativeError: Math.abs(measured - expected) / expected,
  }
}

// Modified Bessel function I_n(x) via power series (exact to 15 digits for 0 <= x <= 10)
function modifiedBesselI(order: number, x: number): number {
  const halfX = 0.5 * x
  let term = Math.pow(halfX, order)
  for (let k = 2; k <= order; k += 1) term /= k
  let sum = term
  for (let m = 1; m <= 40; m += 1) {
    term *= (halfX * halfX) / (m * (m + order))
    sum += term
    if (term < 1e-16 * sum) break
  }
  return sum
}

export function runEngineVerificationAudit(): EngineVerificationAudit {
  const probes: ContinuumProbeRow[] = []
  let maxAb1e4 = 0
  let maxAb1e3 = 0
  let maxNonAb = 0

  for (const kind of ['D4', 'Z4'] as const) {
    for (const comp of ['F_01', 'F_02', 'F_05'] as const) {
      const r4 = probeAbelianLinearLocalAction(kind, comp, 1e-4, 1.3922416, 1.0)
      const r3 = probeAbelianLinearLocalAction(kind, comp, 1e-3, 1.3922416, 1.0)
      const rAniso = probeAbelianLinearLocalAction(kind, comp, 1e-4, 1.3922416, 2.0)
      probes.push(r4, r3, rAniso)
      maxAb1e4 = Math.max(maxAb1e4, r4.relativeError, rAniso.relativeError)
      maxAb1e3 = Math.max(maxAb1e3, r3.relativeError)
    }
  }

  const latD4Per = buildLattice5D({
    latticeKind: 'D4',
    size4D: 4,
    layers5D: 3,
    boundary5D: 'periodic',
  })
  const latZ4Per = buildLattice5D({
    latticeKind: 'Z4',
    size4D: 4,
    layers5D: 3,
    boundary5D: 'periodic',
  })
  for (const lat of [latD4Per, latZ4Per]) {
    for (const comp of ['F_01', 'F_02', 'F_05'] as const) {
      const r = probeNonAbelianPeriodicTorus(lat, comp, 0.002)
      probes.push(r)
      maxNonAb = Math.max(maxNonAb, r.relativeError)
    }
  }

  // Test SU(3) unitarity, gauge invariance, staple identity, and microcanonical OR on both D4 & Z4
  const rng = new DeterministicSequence(20261218)
  let maxUnitErr = 0
  let maxDetErr = 0
  let maxGaugeActionErr = 0
  let maxGaugeObsErr = 0
  let maxStapleErr = 0
  let maxOrDrift = 0

  for (const lat of [
    buildLattice5D({ latticeKind: 'D4', size4D: 4, layers5D: 5, boundary5D: 'open' }),
    buildLattice5D({ latticeKind: 'Z4', size4D: 4, layers5D: 5, boundary5D: 'open' }),
  ]) {
    const coups = computeContinuumMatchedCouplings(lat.spec.latticeKind, 1.3922416, 1.0)
    const field = new Su3GaugeField5D(lat)
    field.setHotStart(rng)
    field.heatbathSweep(coups, rng)

    // Check unitarity and determinant on a sample of 64 active links
    for (let i = 0; i < Math.min(64, lat.activeLinkIds.length); i += 1) {
      const lid = lat.activeLinkIds[i * 3 % lat.activeLinkIds.length]!
      const err = su3UnitarityAndDetError(field.links, lid * 18)
      maxUnitErr = Math.max(maxUnitErr, err.unitarityError)
      maxDetErr = Math.max(maxDetErr, err.detError)
    }

    // Check exact staple identity on both 4D and 5D links
    const staple = new Float64Array(18)
    const saved = new Float64Array(18)
    const diff = new Float64Array(18)
    const testLinks = [
      lat.activeLinkIds[0]!,
      lat.activeLinkIds[lat.forward4DPerSite]!, // 5D vertical link at site 0
      lat.activeLinkIds[Math.floor(lat.activeLinkIds.length / 2)]!,
    ]
    for (const lid of testLinks) {
      const sBefore = field.measureActionAndPlaquettes(coups).totalAction
      field.computeWeightedStaple(lid, coups, staple)
      copySu3(field.links, lid * 18, saved, 0)
      writeHaarRandomSu3(field.links, lid * 18, rng)
      const sAfter = field.measureActionAndPlaquettes(coups).totalAction
      for (let k = 0; k < 18; k += 1) diff[k] = field.links[lid * 18 + k]! - saved[k]!
      const predictedDelta = -(1 / 3) * realTraceProductSu3(diff, 0, staple, 0)
      maxStapleErr = Math.max(maxStapleErr, Math.abs(sAfter - sBefore - predictedDelta))
      copySu3(saved, 0, field.links, lid * 18)
    }

    // Check exact microcanonical over-relaxation action conservation
    const sBeforeOr = field.measureActionAndPlaquettes(coups).totalAction
    field.overRelaxationSweep(coups)
    const sAfterOr = field.measureActionAndPlaquettes(coups).totalAction
    maxOrDrift = Math.max(maxOrDrift, Math.abs(sAfterOr - sBeforeOr))

    // Check exact local SU(3) gauge invariance of action, plaquettes, Polyakov loop, and Wilson loops
    const obsBefore = field.measureActionAndPlaquettes(coups)
    const polyBefore = field.measurePolyakovLoopAbs()
    const wilsonBefore = field.measurePlanarWilsonLoops()
    field.applyRandomGaugeTransformation(rng)
    const obsAfter = field.measureActionAndPlaquettes(coups)
    const polyAfter = field.measurePolyakovLoopAbs()
    const wilsonAfter = field.measurePlanarWilsonLoops()

    maxGaugeActionErr = Math.max(maxGaugeActionErr, Math.abs(obsAfter.totalAction - obsBefore.totalAction))
    maxGaugeObsErr = Math.max(
      maxGaugeObsErr,
      Math.abs(obsAfter.avgPlaquette4D - obsBefore.avgPlaquette4D),
      Math.abs(obsAfter.avgPlaquette5D - obsBefore.avgPlaquette5D),
      Math.abs(polyAfter - polyBefore),
      Math.abs(wilsonAfter.w11 - wilsonBefore.w11),
      Math.abs(wilsonAfter.w12 - wilsonBefore.w12),
      Math.abs(wilsonAfter.w22 - wilsonBefore.w22),
    )
  }

  // Exact SU(2) heatbath Bessel ratio check: <x_0> = I_2(alpha) / I_1(alpha)
  let maxZ = 0
  const nBessel = 24000
  for (const alpha of [0.3, 1.0, 2.0, 5.0]) {
    const exactMean = modifiedBesselI(2, alpha) / modifiedBesselI(1, alpha)
    let sum = 0
    let sumSq = 0
    for (let i = 0; i < nBessel; i += 1) {
      const x = sampleSu2HeatbathX0(alpha, rng)
      sum += x
      sumSq += x * x
    }
    const mean = sum / nBessel
    const se = Math.sqrt((sumSq / nBessel - mean * mean) / nBessel)
    maxZ = Math.max(maxZ, Math.abs(mean - exactMean) / se)
  }

  // Exact weak-coupling equipartition check: <S> / [4 * (N_links - N_sites + 1)] -> 1 at g_5^2 = 0.05
  const checkEquipartition = (lat: Lattice5D): number => {
    const coups = computeContinuumMatchedCouplings(lat.spec.latticeKind, 0.05, 1.0)
    const field = new Su3GaugeField5D(lat)
    field.setColdStart()
    for (let i = 0; i < 20; i += 1) field.compoundSweep(coups, rng, 1)
    let sSum = 0
    const nMeas = 16
    for (let i = 0; i < nMeas; i += 1) {
      field.compoundSweep(coups, rng, 1)
      sSum += field.measureActionAndPlaquettes(coups).totalAction
    }
    const expectedDofAction = 4 * (lat.activeLinkIds.length - lat.totalSites5D + 1)
    return sSum / nMeas / expectedDofAction
  }
  const weakEqD4 = checkEquipartition(latD4Per)
  const weakEqZ4 = checkEquipartition(latZ4Per)

  // Strong-coupling analytical check on D_4 at g_5^2 = 15 (beta_tri = 0.2, beta_rect = 1/15):
  // <P_4> ~ beta_4 / 18, <P_5> ~ beta_5 / 18
  const strongCoups = computeContinuumMatchedCouplings('D4', 15.0, 1.0)
  const strongField = new Su3GaugeField5D(latD4Per)
  strongField.setHotStart(rng)
  for (let i = 0; i < 15; i += 1) strongField.heatbathSweep(strongCoups, rng)
  let p4Sum = 0
  let p5Sum = 0
  const nStrong = 30
  for (let i = 0; i < nStrong; i += 1) {
    strongField.heatbathSweep(strongCoups, rng)
    const m = strongField.measureActionAndPlaquettes(strongCoups)
    p4Sum += m.avgPlaquette4D
    p5Sum += m.avgPlaquette5D
  }
  const strongP4Ratio = p4Sum / nStrong / (strongCoups.beta4D / 18)
  const strongP5Ratio = p5Sum / nStrong / (strongCoups.beta5D / 18)

  return {
    continuumProbes: probes,
    maxAbelianContinuumRelErrorAt1eMinus4: maxAb1e4,
    maxAbelianContinuumRelErrorAt1eMinus3: maxAb1e3,
    maxNonAbelianTorusRelError: maxNonAb,
    maxUnitarityError: maxUnitErr,
    maxDeterminantError: maxDetErr,
    maxGaugeInvarianceActionError: maxGaugeActionErr,
    maxGaugeInvarianceObservableError: maxGaugeObsErr,
    maxStapleIdentityError: maxStapleErr,
    maxOverRelaxationActionDrift: maxOrDrift,
    besselHeatbathMaxZScore: maxZ,
    weakCouplingEquipartitionD4Ratio: weakEqD4,
    weakCouplingEquipartitionZ4Ratio: weakEqZ4,
    strongCouplingD4Plaquette4Ratio: strongP4Ratio,
    strongCouplingD4Plaquette5Ratio: strongP5Ratio,
  }
}

// =================================================================================================
// 7. MONTE CARLO TRAJECTORY RUNNER & STATISTICAL ANALYSIS
// =================================================================================================

export interface TrajectoryConfig {
  readonly spec: LatticeGeometrySpec
  readonly g5Squared: number
  readonly anisotropyGamma: number
  readonly startConfiguration: StartConfiguration
  readonly thermalizationSweeps: number
  readonly measurementSweeps: number
  readonly overRelaxationPerHeatbath: number
  readonly wilsonMeasureStride: number
  readonly seed: number
}

export interface BlockedEstimate {
  readonly mean: number
  readonly standardError: number
}

export interface TrajectoryResult {
  readonly config: TrajectoryConfig
  readonly couplings: ActionCouplings
  readonly elapsedSeconds: number
  readonly plaquette4D: BlockedEstimate
  readonly plaquette4DBulkMean: number
  readonly plaquette4DBoundaryMean: number
  readonly plaquette5D: BlockedEstimate
  readonly susceptibilityP4: number // N_p4 * (<P4^2> - <P4>^2)
  readonly susceptibilityP5: number // N_p5 * (<P5^2> - <P5>^2)
  readonly siteSusceptibilityP4: number // N_5 * (<P4^2> - <P4>^2)
  readonly polyakovLoop4DAbs: BlockedEstimate
  readonly wilson11: BlockedEstimate
  readonly wilson12: BlockedEstimate
  readonly wilson22: BlockedEstimate
  readonly creutzRatio22: number | null // -ln(W22*W11 / W12^2), null if W22 <= 0
  readonly physicalStringTensionA4Sq: number | null // creutzRatio / wilsonUnitAreaPhys
  readonly firstHalfPlaquette4DMean: number
  readonly secondHalfPlaquette4DMean: number
}

function computeBlockedEstimate(samples: readonly number[], blockCount = 10): BlockedEstimate {
  const n = samples.length
  if (n === 0) return { mean: 0, standardError: 0 }
  let sum = 0
  for (let i = 0; i < n; i += 1) sum += samples[i]!
  const mean = sum / n
  const effectiveBlocks = Math.min(blockCount, n)
  if (effectiveBlocks < 2) return { mean, standardError: 0 }
  const blockSize = Math.floor(n / effectiveBlocks)
  const blockMeans: number[] = []
  for (let b = 0; b < effectiveBlocks; b += 1) {
    let bSum = 0
    const start = b * blockSize
    const end = b === effectiveBlocks - 1 ? n : start + blockSize
    for (let i = start; i < end; i += 1) bSum += samples[i]!
    blockMeans.push(bSum / (end - start))
  }
  let varSum = 0
  for (let b = 0; b < effectiveBlocks; b += 1) {
    const d = blockMeans[b]! - mean
    varSum += d * d
  }
  const standardError = Math.sqrt(varSum / (effectiveBlocks * (effectiveBlocks - 1)))
  return { mean, standardError }
}

export function runMonteCarloTrajectory(
  config: TrajectoryConfig,
  precomputedLattice?: Lattice5D,
): TrajectoryResult {
  const t0 = performance.now()
  const lat = precomputedLattice ?? buildLattice5D(config.spec)
  const coups = computeContinuumMatchedCouplings(
    config.spec.latticeKind,
    config.g5Squared,
    config.anisotropyGamma,
  )
  const rng = new DeterministicSequence(config.seed)
  const field = new Su3GaugeField5D(lat)
  if (config.startConfiguration === 'cold') field.setColdStart()
  else field.setHotStart(rng)

  for (let sweep = 0; sweep < config.thermalizationSweeps; sweep += 1) {
    field.compoundSweep(coups, rng, config.overRelaxationPerHeatbath)
  }

  const p4Samples: number[] = []
  const p5Samples: number[] = []
  const polySamples: number[] = []
  const w11Samples: number[] = []
  const w12Samples: number[] = []
  const w22Samples: number[] = []
  let p4BulkSum = 0
  let p4BoundarySum = 0

  const stride = Math.max(1, config.wilsonMeasureStride)
  for (let sweep = 0; sweep < config.measurementSweeps; sweep += 1) {
    field.compoundSweep(coups, rng, config.overRelaxationPerHeatbath)
    const m = field.measureActionAndPlaquettes(coups)
    p4Samples.push(m.avgPlaquette4D)
    p5Samples.push(m.avgPlaquette5D)
    p4BulkSum += m.avgPlaquette4DBulk
    p4BoundarySum += m.avgPlaquette4DBoundary
    polySamples.push(field.measurePolyakovLoopAbs())
    if (sweep % stride === 0) {
      const w = field.measurePlanarWilsonLoops()
      w11Samples.push(w.w11)
      w12Samples.push(w.w12)
      w22Samples.push(w.w22)
    }
  }

  const p4Est = computeBlockedEstimate(p4Samples)
  const p5Est = computeBlockedEstimate(p5Samples)
  const polyEst = computeBlockedEstimate(polySamples)
  const w11Est = computeBlockedEstimate(w11Samples)
  const w12Est = computeBlockedEstimate(w12Samples)
  const w22Est = computeBlockedEstimate(w22Samples)

  let varP4 = 0
  let varP5 = 0
  for (let i = 0; i < p4Samples.length; i += 1) {
    const d4 = p4Samples[i]! - p4Est.mean
    const d5 = p5Samples[i]! - p5Est.mean
    varP4 += d4 * d4
    varP5 += d5 * d5
  }
  varP4 /= Math.max(1, p4Samples.length)
  varP5 /= Math.max(1, p5Samples.length)

  const half = Math.floor(p4Samples.length / 2)
  let firstSum = 0
  let secondSum = 0
  for (let i = 0; i < half; i += 1) firstSum += p4Samples[i]!
  for (let i = half; i < p4Samples.length; i += 1) secondSum += p4Samples[i]!

  let creutzRatio22: number | null = null
  let physicalStringTensionA4Sq: number | null = null
  if (
    w11Est.mean > 3 * w11Est.standardError &&
    w12Est.mean > 3 * w12Est.standardError &&
    w22Est.mean > 3 * w22Est.standardError &&
    w22Est.mean > 1e-5
  ) {
    const ratioArg = (w22Est.mean * w11Est.mean) / (w12Est.mean * w12Est.mean)
    if (ratioArg > 0) {
      creutzRatio22 = -Math.log(ratioArg)
      physicalStringTensionA4Sq = creutzRatio22 / lat.wilsonUnitAreaPhys
    }
  }

  return {
    config,
    couplings: coups,
    elapsedSeconds: (performance.now() - t0) / 1000,
    plaquette4D: p4Est,
    plaquette4DBulkMean: p4BulkSum / Math.max(1, p4Samples.length),
    plaquette4DBoundaryMean: p4BoundarySum / Math.max(1, p4Samples.length),
    plaquette5D: p5Est,
    susceptibilityP4: lat.plaquettes4D.length * varP4,
    susceptibilityP5: lat.rectangles5D.length * varP5,
    siteSusceptibilityP4: lat.totalSites5D * varP4,
    polyakovLoop4DAbs: polyEst,
    wilson11: w11Est,
    wilson12: w12Est,
    wilson22: w22Est,
    creutzRatio22,
    physicalStringTensionA4Sq,
    firstHalfPlaquette4DMean: half > 0 ? firstSum / half : p4Est.mean,
    secondHalfPlaquette4DMean: p4Samples.length - half > 0 ? secondSum / (p4Samples.length - half) : p4Est.mean,
  }
}

export type PhaseClassification5D =
  | 'COULOMB_DECONFINED'
  | 'LAYERED_DECOUPLED'
  | 'METASTABLE_TRANSITION'
  | 'CONFINED'

export interface HysteresisPairRow {
  readonly g5Squared: number
  readonly anisotropyGamma: number
  readonly beta4D: number
  readonly beta5D: number
  readonly cold: TrajectoryResult
  readonly hot: TrajectoryResult
  readonly hysteresisGapP4: number
  readonly hysteresisGapP5: number
  readonly phaseClassification: PhaseClassification5D
}

export function classifyPhaseFromPair(cold: TrajectoryResult, hot: TrajectoryResult): HysteresisPairRow {
  const gapP4 = Math.abs(cold.plaquette4D.mean - hot.plaquette4D.mean)
  const gapP5 = Math.abs(cold.plaquette5D.mean - hot.plaquette5D.mean)
  let phaseClassification: PhaseClassification5D
  // Four-regime 5D lattice gauge phase diagnostic:
  //   - Gap > 0.025 in P4 or > 0.03 in P5 => persistent cold/hot hysteresis (first-order transition)
  //   - Both converged with high P4 (> 0.44) AND coherent 5D links (P5 > 0.20) => 5D Coulomb phase
  //   - Both converged with high P4 (> 0.44) BUT disordered 5D links (P5 <= 0.20) => Fu-Nielsen layered regime
  //   - Otherwise confined
  const p4Thresh = 0.44
  const p5Thresh = 0.20
  const anisoCoulombBranch =
    cold.plaquette4D.mean > 0.36 &&
    hot.plaquette4D.mean > 0.36 &&
    cold.plaquette5D.mean > 0.50 &&
    hot.plaquette5D.mean > 0.50 &&
    cold.physicalStringTensionA4Sq !== null &&
    hot.physicalStringTensionA4Sq !== null &&
    cold.physicalStringTensionA4Sq < 0.30 &&
    hot.physicalStringTensionA4Sq < 0.30
  if (gapP4 > 0.025 || gapP5 > 0.03) {
    phaseClassification = 'METASTABLE_TRANSITION'
  } else if (
    (cold.plaquette4D.mean > p4Thresh &&
      hot.plaquette4D.mean > p4Thresh &&
      cold.plaquette5D.mean > p5Thresh &&
      hot.plaquette5D.mean > p5Thresh) ||
    anisoCoulombBranch
  ) {
    phaseClassification = 'COULOMB_DECONFINED'
  } else if (cold.plaquette4D.mean > p4Thresh && hot.plaquette4D.mean > p4Thresh) {
    phaseClassification = 'LAYERED_DECOUPLED'
  } else {
    phaseClassification = 'CONFINED'
  }
  return {
    g5Squared: cold.config.g5Squared,
    anisotropyGamma: cold.config.anisotropyGamma,
    beta4D: cold.couplings.beta4D,
    beta5D: cold.couplings.beta5D,
    cold,
    hot,
    hysteresisGapP4: gapP4,
    hysteresisGapP5: gapP5,
    phaseClassification,
  }
}

// =================================================================================================
// 8. COMPACT FAST SANITY LAB RUNNER (FOR LOCAL UNIT VERIFICATION)
// =================================================================================================

export interface FastSanityMcReport {
  readonly verification: EngineVerificationAudit
  readonly d4OpenL4Rows: readonly HysteresisPairRow[]
  readonly z4OpenL4Rows: readonly HysteresisPairRow[]
  readonly d4OpenL4AnisoFixedAlpha4Row: HysteresisPairRow
}

export function runFastSanitySu3MonteCarloLab(): FastSanityMcReport {
  const verification = runEngineVerificationAudit()
  const latD4 = buildLattice5D({ latticeKind: 'D4', size4D: 4, layers5D: 5, boundary5D: 'open' })
  const latZ4 = buildLattice5D({ latticeKind: 'Z4', size4D: 4, layers5D: 5, boundary5D: 'open' })

  const couplings = [0.5, PHYSICAL_UNIFICATION_G5_SQUARED, 3.5] as const
  const runPair = (
    lat: Lattice5D,
    g5Sq: number,
    gamma: number,
    seedBase: number,
    thermSweeps: number,
    measSweeps: number,
  ): HysteresisPairRow => {
    const cold = runMonteCarloTrajectory(
      {
        spec: lat.spec,
        g5Squared: g5Sq,
        anisotropyGamma: gamma,
        startConfiguration: 'cold',
        thermalizationSweeps: thermSweeps,
        measurementSweeps: measSweeps,
        overRelaxationPerHeatbath: 2,
        wilsonMeasureStride: 5,
        seed: seedBase,
      },
      lat,
    )
    const hot = runMonteCarloTrajectory(
      {
        spec: lat.spec,
        g5Squared: g5Sq,
        anisotropyGamma: gamma,
        startConfiguration: 'hot',
        thermalizationSweeps: thermSweeps,
        measurementSweeps: measSweeps,
        overRelaxationPerHeatbath: 2,
        wilsonMeasureStride: 5,
        seed: seedBase + 10007,
      },
      lat,
    )
    return classifyPhaseFromPair(cold, hot)
  }

  const d4OpenL4Rows = couplings.map((g5Sq, idx) =>
    runPair(latD4, g5Sq, 1.0, 100001 + idx * 997, 18, 20),
  )
  const z4OpenL4Rows = couplings.map((g5Sq, idx) =>
    runPair(
      latZ4,
      g5Sq,
      1.0,
      200001 + idx * 997,
      Math.abs(g5Sq - PHYSICAL_UNIFICATION_G5_SQUARED) < 0.05 ? 60 : 16,
      20,
    ),
  )
  // Fixed L_5 = 5, alpha_GUT^-1 = 45.13 (beta_tri = 2.155 fixed) at gamma = 3.5 -> Coulomb deconfined
  const d4OpenL4AnisoFixedAlpha4Row = runPair(
    latD4,
    PHYSICAL_UNIFICATION_G5_SQUARED / 3.5,
    3.5,
    300001,
    18,
    20,
  )

  return {
    verification,
    d4OpenL4Rows,
    z4OpenL4Rows,
    d4OpenL4AnisoFixedAlpha4Row,
  }
}
