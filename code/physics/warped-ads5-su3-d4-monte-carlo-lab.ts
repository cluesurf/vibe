// =================================================================================================
// EXACT WARPED AdS_5 {3, 3, 3, 4, 3} NON-PERTURBATIVE 5D SU(3) LATTICE MONTE CARLO ON D_4 x [0, L_5]
// =================================================================================================
//
// Strictly deterministic (zero platform RNG calls, exact 64-bit SplitMix64 PRNG), zero external
// dependencies, strict TypeScript.
//
// Tests 5D SU(3) Wilson lattice gauge theory on the actual warped AdS_5 {3, 3, 3, 4, 3} metric:
//
//   ds^2 = dy^2 + a(y)^2 delta_{mu nu} dx^mu dx^nu,   k = 1,   d_cell = arccosh(3/2) = ln(phi^2)
//
// with zero tuned IR anisotropy (gamma_IR = 1) at the minimal Pati-Salam unification coupling
// g_5^2 = 5 * 4 pi / 45.13 = 1.3922416... (and across full coupling, layer-count, orientation,
// discretization, and gamma_IR scans):
//
//   1. Exact Warped Continuum Action Matching (verified < 1e-9 on constant-F_{MN} probes):
//        sqrt(g) = a(y)^4
//        4D plaquettes at slice y : sqrt(g) g^{mu rho} g^{nu sigma} = 1  => beta_tri(y)  = 3 w_y / (gamma g_5^2)
//        5D rectangles [y, y + 1] : sqrt(g) g^{mu rho} g^{55} = a(y)^2   => beta_rect(y) = (gamma / g_5^2) * a2_bar(y)
//      Supports BOTH exact midpoint a(y + 1/2)^2 AND exact cell-averaged integral
//      (a(y)^2 - a(y + 1)^2) / (2 d_cell), BOTH IR-normalized (a(y_IR) = 1, a(0) = phi^{2(L_5-1)})
//      and UV-normalized (a(0) = 1, a(y_IR) = phi^{-2(L_5-1)}) orientations, and BOTH uniform
//      and trapezoidal endpoint slice weights on L_5 = 5 (slices 0..4) and L_5 = 6 (Delta_D = 5, 0..5).
//
//   2. Cancellation-Free High-Alpha Exact SU(2) Heatbath & Multigrid Column Updates:
//        - Exact cancellation-free Kennedy-Pendleton sampler returning delta directly so
//          sin(theta) = 2 sqrt(delta (1 - delta)) retains full 53-bit precision up to alpha = 10^5+
//          (verified against exact Bessel ratio 1 - I_2(alpha)/I_1(alpha) at alpha up to 100,000).
//        - Exact gauge-covariant rigid-column collective heatbath and microcanonical over-relaxation
//          updates on vertical link stacks U_a(x, y) -> (W_y^dag R W_y) U_a(x, y) (y in [y0, y1]),
//          which leave every internal 5D rectangle strictly invariant (Delta S_int = 0 identically)
//          and eliminate exponential critical slowing down across beta_rect ~ 600 to 7000 while
//          preserving exact detailed balance (verified by exact column staple identity, exact column
//          over-relaxation conservation, and direct ensemble cross-check against single-link updates).
//
//   3. Full Slice-by-Slice & Zero-Mode 4D Effective Potential Observables:
//        - Per-slice 4D plaquette <P_4(y)> and susceptibility chi_{P_4}(y) for every y = 0..L_5 - 1
//        - Per-interval 5D rectangle <P_5(y)> and susceptibility chi_{P_5}(y) for every y = 0..L_5 - 2
//        - Per-slice Z_3 Polyakov loop <|L_4(y)|> and cross-slice Polyakov correlation C_L(y, y')
//        - Per-slice 60-deg rhombic Creutz string tension sigma_rhomb(y) a_4^2
//        - Per-slice AND gauge-covariant zero-mode projected 90-deg orthogonal rectangular Wilson
//          loops W_perp(R, T) (R, T <= L/2), extracting exact static quark-antiquark potential V(R),
//          Cornell Coulomb-vs-linear decomposition, and effective 4D coupling g_{4,eff}^2.
// =================================================================================================

import {
  buildLattice5D,
  ORBIFOLD_UNIFICATION_G5_SQUARED,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  reunitarizeSu3InPlace,
  su3UnitarityAndDetError,
  type Lattice5D,
  type LatticeGeometrySpec,
  type LatticeKind,
  type PlanarWilsonSpec,
  type StartConfiguration,
} from './five-d-su3-d4-monte-carlo-lab.ts'

export {
  ORBIFOLD_UNIFICATION_G5_SQUARED,
  PHYSICAL_UNIFICATION_G5_SQUARED,
  type LatticeKind,
  type StartConfiguration,
}

export const GOLDEN_RATIO_PHI = 0.5 * (1 + Math.sqrt(5))
export const GOLDEN_WARP_FACTOR_PHI_SQ = GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI // (3 + sqrt(5))/2 = 2.618033988749895
export const ADS5_CELL_STEP = Math.acosh(1.5) // ln(phi^2) = 0.9624236501192069
export const CELL_INTEGRAL_TO_MIDPOINT_RATIO = Math.sinh(ADS5_CELL_STEP) / ADS5_CELL_STEP // 1.16168590...

export type WarpWeightScheme = 'midpoint' | 'cell_integral' | 'flat'
export type WarpOrientation = 'ir_normalized' | 'uv_normalized'
export type SliceWeightScheme = 'uniform' | 'trapezoidal'

export interface WarpedCouplingInput {
  readonly latticeKind?: LatticeKind
  readonly layers5D: number
  readonly g5Squared: number
  readonly anisotropyGamma?: number
  readonly fixedEffectiveAlpha4?: boolean
  readonly cellStepAdS5?: number
  readonly warpWeightScheme: WarpWeightScheme
  readonly warpOrientation?: WarpOrientation
  readonly sliceWeightScheme?: SliceWeightScheme
}

export interface WarpedActionCouplings {
  readonly latticeKind: LatticeKind
  readonly layers5D: number
  readonly g5Squared: number // effective g_5^2 / a_4 when fixedEffectiveAlpha4 = false, or g_5^2 / a_5 when true
  readonly g5SquaredOverA4: number
  readonly g5SquaredOverA5: number
  readonly anisotropyGamma: number
  readonly fixedEffectiveAlpha4: boolean
  readonly cellStepAdS5: number
  readonly warpWeightScheme: WarpWeightScheme
  readonly warpOrientation: WarpOrientation
  readonly sliceWeightScheme: SliceWeightScheme
  readonly sliceWeights: readonly number[]
  readonly effectiveLayers5D: number
  readonly sliceScaleFactorA: readonly number[]
  readonly intervalWarpWeightA2: readonly number[]
  readonly beta4DBySlice: readonly number[]
  readonly beta5DByInterval: readonly number[]
  readonly bareInverseG4SquaredTotal: number
  readonly bareInverseG4SquaredUvBulk: number
  readonly bareAlpha4InverseTotal: number
  readonly bareAlpha4InverseUvBulk: number
}

export function computeWarpedAds5Couplings(input: WarpedCouplingInput): WarpedActionCouplings {
  const latticeKind: LatticeKind = input.latticeKind ?? 'D4'
  const L5 = input.layers5D
  if (L5 < 2) throw new Error(`layers5D must be >= 2, got ${L5}`)
  const gamma = input.anisotropyGamma ?? 1.0
  const fixedEffectiveAlpha4 = input.fixedEffectiveAlpha4 ?? false
  const cellStep = input.warpWeightScheme === 'flat' ? 0 : (input.cellStepAdS5 ?? ADS5_CELL_STEP)
  const orientation: WarpOrientation = input.warpOrientation ?? 'ir_normalized'
  const sliceScheme: SliceWeightScheme = input.sliceWeightScheme ?? 'uniform'

  // Relation between dimensionless ratios:
  //   g5OverA5 = g_5^2 / a_5,   g5OverA4 = g_5^2 / a_4 = g5OverA5 / gamma
  //   Standard continuum matching: beta_4D(y) = c_4 * w_y / g5OverA5, beta_5D(y) = c_5 * (gamma^2 / g5OverA5) * a2_bar(y)
  //   When fixedEffectiveAlpha4 = false: input.g5Squared = g_5^2 / a_4 => g5OverA5 = gamma * input.g5Squared
  //   When fixedEffectiveAlpha4 = true : input.g5Squared = g_5^2 / a_5 => g5OverA5 = input.g5Squared
  const g5SquaredOverA5 = fixedEffectiveAlpha4 ? input.g5Squared : gamma * input.g5Squared
  const g5SquaredOverA4 = g5SquaredOverA5 / gamma

  const c4 = latticeKind === 'Z4' ? 6 : 3
  const c5 = latticeKind === 'Z4' ? 6 : 1

  const sliceWeights: number[] = []
  let effectiveLayers5D = 0
  for (let y = 0; y < L5; y += 1) {
    const w = sliceScheme === 'trapezoidal' && (y === 0 || y === L5 - 1) ? 0.5 : 1.0
    sliceWeights.push(w)
    effectiveLayers5D += w
  }

  const sliceScaleFactorA: number[] = []
  for (let y = 0; y < L5; y += 1) {
    if (input.warpWeightScheme === 'flat' || cellStep === 0) {
      sliceScaleFactorA.push(1.0)
    } else if (orientation === 'ir_normalized') {
      sliceScaleFactorA.push(Math.exp((L5 - 1 - y) * cellStep))
    } else {
      sliceScaleFactorA.push(Math.exp(-y * cellStep))
    }
  }

  const intervalWarpWeightA2: number[] = []
  for (let y = 0; y < L5 - 1; y += 1) {
    if (input.warpWeightScheme === 'flat' || cellStep === 0) {
      intervalWarpWeightA2.push(1.0)
    } else if (input.warpWeightScheme === 'midpoint') {
      const exponent =
        orientation === 'ir_normalized' ? 2 * (L5 - 1.5 - y) * cellStep : -2 * (y + 0.5) * cellStep
      intervalWarpWeightA2.push(Math.exp(exponent))
    } else {
      const a0 = sliceScaleFactorA[y]!
      const a1 = sliceScaleFactorA[y + 1]!
      intervalWarpWeightA2.push((a0 * a0 - a1 * a1) / (2 * cellStep))
    }
  }

  const beta4DBySlice = sliceWeights.map((w) => (c4 * w) / g5SquaredOverA5)
  const beta5DByInterval = intervalWarpWeightA2.map(
    (a2) => (c5 * gamma * gamma * a2) / g5SquaredOverA5,
  )

  const bareInverseG4SquaredTotal = effectiveLayers5D / g5SquaredOverA5
  let uvBulkSliceWeight = 0
  for (let y = 0; y < L5 - 1; y += 1) uvBulkSliceWeight += sliceWeights[y]!
  const bareInverseG4SquaredUvBulk = uvBulkSliceWeight / g5SquaredOverA5

  return {
    latticeKind,
    layers5D: L5,
    g5Squared: input.g5Squared,
    g5SquaredOverA4,
    g5SquaredOverA5,
    anisotropyGamma: gamma,
    fixedEffectiveAlpha4,
    cellStepAdS5: cellStep,
    warpWeightScheme: input.warpWeightScheme,
    warpOrientation: orientation,
    sliceWeightScheme: sliceScheme,
    sliceWeights,
    effectiveLayers5D,
    sliceScaleFactorA,
    intervalWarpWeightA2,
    beta4DBySlice,
    beta5DByInterval,
    bareInverseG4SquaredTotal,
    bareInverseG4SquaredUvBulk,
    bareAlpha4InverseTotal: 4 * Math.PI * bareInverseG4SquaredTotal,
    bareAlpha4InverseUvBulk: 4 * Math.PI * bareInverseG4SquaredUvBulk,
  }
}

// =================================================================================================
// 1. EXACT 64-BIT SPLITMIX64 DETERMINISTIC PRNG (ZERO PLATFORM RNG, ZERO BIGINT HOT-LOOP OVERHEAD)
// =================================================================================================

// Constants for exact SplitMix64:
//   GAMMA = 0x9e3779b97f4a7c15
//   MUL1  = 0xbf58476d1ce4e5b9
//   MUL2  = 0x94d049bb133111eb
const SM64_GAMMA_HI = 0x9e3779b9
const SM64_GAMMA_LO = 0x7f4a7c15
const SM64_MUL1_HI = 0xbf58476d
const SM64_MUL1_LO = 0x1ce4e5b9
const SM64_MUL2_HI = 0x94d049bb
const SM64_MUL2_LO = 0x133111eb

function mul64Mod(
  aHi: number,
  aLo: number,
  bHi: number,
  bLo: number,
  out: Uint32Array,
): void {
  const a0 = aLo & 0xffff
  const a1 = aLo >>> 16
  const b0 = bLo & 0xffff
  const b1 = bLo >>> 16
  const p00 = Math.imul(a0, b0) >>> 0
  const p01 = Math.imul(a0, b1) >>> 0
  const p10 = Math.imul(a1, b0) >>> 0
  const p11 = Math.imul(a1, b1) >>> 0
  const mid1 = (p00 >>> 16) + (p01 & 0xffff) + (p10 & 0xffff)
  const lo = (((mid1 & 0xffff) << 16) | (p00 & 0xffff)) >>> 0
  const carry = (mid1 >>> 16) + (p01 >>> 16) + (p10 >>> 16)
  const hi = (p11 + carry + Math.imul(aHi, bLo) + Math.imul(aLo, bHi)) >>> 0
  out[0] = hi
  out[1] = lo
}

export class SplitMix64Sequence {
  private stateHi: number
  private stateLo: number
  private readonly scratch = new Uint32Array(2)

  constructor(seed: number | bigint) {
    if (typeof seed === 'bigint') {
      const masked = BigInt.asUintN(64, seed)
      this.stateHi = Number((masked >> 32n) & 0xffffffffn) >>> 0
      this.stateLo = Number(masked & 0xffffffffn) >>> 0
    } else {
      // Exact 53-bit non-negative integer seed decomposition into 64-bit state
      const s = Math.floor(Math.abs(seed))
      this.stateHi = Math.floor(s / 4294967296) >>> 0
      this.stateLo = (s >>> 0)
    }
  }

  // Advances exact 64-bit SplitMix64 state and stores 64-bit output in this.scratch ([hi, lo]).
  private nextPair(): void {
    const loSum = this.stateLo + SM64_GAMMA_LO
    const carry = loSum >= 4294967296 ? 1 : 0
    this.stateLo = loSum >>> 0
    this.stateHi = (this.stateHi + SM64_GAMMA_HI + carry) >>> 0

    // z = (z ^ (z >>> 30)) * MUL1
    let zHi = this.stateHi
    let zLo = this.stateLo
    const s30Hi = zHi >>> 30
    const s30Lo = ((zLo >>> 30) | (zHi << 2)) >>> 0
    zHi = (zHi ^ s30Hi) >>> 0
    zLo = (zLo ^ s30Lo) >>> 0
    mul64Mod(zHi, zLo, SM64_MUL1_HI, SM64_MUL1_LO, this.scratch)

    // z = (z ^ (z >>> 27)) * MUL2
    zHi = this.scratch[0]!
    zLo = this.scratch[1]!
    const s27Hi = zHi >>> 27
    const s27Lo = ((zLo >>> 27) | (zHi << 5)) >>> 0
    zHi = (zHi ^ s27Hi) >>> 0
    zLo = (zLo ^ s27Lo) >>> 0
    mul64Mod(zHi, zLo, SM64_MUL2_HI, SM64_MUL2_LO, this.scratch)

    // z = z ^ (z >>> 31)
    zHi = this.scratch[0]!
    zLo = this.scratch[1]!
    const s31Hi = zHi >>> 31
    const s31Lo = ((zLo >>> 31) | (zHi << 1)) >>> 0
    this.scratch[0] = (zHi ^ s31Hi) >>> 0
    this.scratch[1] = (zLo ^ s31Lo) >>> 0
  }

  nextUint64BigInt(): bigint {
    this.nextPair()
    return (BigInt(this.scratch[0]!) << 32n) | BigInt(this.scratch[1]!)
  }

  // Strictly open interval (0, 1) with full 53-bit IEEE-754 mantissa resolution (zero log(0) risk).
  nextOpenUnit(): number {
    this.nextPair()
    const hi = this.scratch[0]!
    const lo = this.scratch[1]!
    const top53 = hi * 2097152 + (lo >>> 11) // 32 + 21 = 53 bits in [0, 2^53 - 1]
    return (top53 + 0.5) / 9007199254740992
  }
}

export function referenceSplitMix64BigInt(seed: bigint, count: number): bigint[] {
  let state = BigInt.asUintN(64, seed)
  const mask = 0xffffffffffffffffn
  const out: bigint[] = []
  for (let i = 0; i < count; i += 1) {
    state = (state + 0x9e3779b97f4a7c15n) & mask
    let z = state
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & mask
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & mask
    z = z ^ (z >> 31n)
    out.push(z)
  }
  return out
}

// =================================================================================================
// 2. UNROLLED FLAT-ARRAY SU(3) ARITHMETIC & HIGH-ALPHA CANCELLATION-FREE SU(2) HEATBATH
// =================================================================================================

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

function writeHaarRandomSu3SplitMix(
  buf: Float64Array,
  off: number,
  rng: SplitMix64Sequence,
): void {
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

function writeExpHermitianSu3(
  buf: Float64Array,
  off: number,
  c1: number,
  c2: number,
  c3: number,
): void {
  const ih = new Float64Array(18)
  ih[1] = 0.5 * c3
  ih[9] = -0.5 * c3
  ih[2] = 0.5 * c2
  ih[3] = 0.5 * c1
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

// Cancellation-free exact SU(2) heatbath sample: returns [x0, sinTheta, delta] where
// x0 = 1 - 2*delta and sinTheta = 2*sqrt(delta*(1 - delta)) avoids catastrophic 1 - x0^2
// cancellation even at alpha = 10^5+.
export function sampleSu2HeatbathHighAlpha(
  alpha: number,
  rng: SplitMix64Sequence,
  out: Float64Array,
): void {
  if (alpha < 1e-8) {
    for (;;) {
      const x = 2 * rng.nextOpenUnit() - 1
      const r = rng.nextOpenUnit()
      const oneMinusSq = 1 - x * x
      if (r * r <= oneMinusSq) {
        out[0] = x
        out[1] = Math.sqrt(Math.max(0, oneMinusSq))
        out[2] = 0.5 * (1 - x)
        return
      }
    }
  }
  if (alpha < 1.5) {
    // Exact Creutz rejection sampling
    const expNeg2Alpha = Math.exp(-2 * alpha)
    for (;;) {
      const u = rng.nextOpenUnit()
      const x = 1 + Math.log(u + (1 - u) * expNeg2Alpha) / alpha
      const r = rng.nextOpenUnit()
      const oneMinusSq = 1 - x * x
      if (x >= -1 && x <= 1 && r * r <= oneMinusSq) {
        out[0] = x
        out[1] = Math.sqrt(Math.max(0, oneMinusSq))
        out[2] = 0.5 * (1 - x)
        return
      }
    }
  }
  // Exact Kennedy-Pendleton rejection sampling (exact for all alpha >= 1.5, zero overflow/underflow)
  const inv2Alpha = 1 / (2 * alpha)
  for (;;) {
    const r1 = rng.nextOpenUnit()
    const r2 = rng.nextOpenUnit()
    const r3 = rng.nextOpenUnit()
    const c = Math.cos(2 * Math.PI * r2)
    const delta = -inv2Alpha * (Math.log(r1) + c * c * Math.log(r3))
    if (delta >= 1) continue
    const oneMinusDelta = 1 - delta
    const r4 = rng.nextOpenUnit()
    if (r4 * r4 <= oneMinusDelta) {
      out[0] = 1 - 2 * delta
      out[1] = 2 * Math.sqrt(Math.max(0, delta * oneMinusDelta))
      out[2] = delta
      return
    }
  }
}

// Exact analytical value of 1 - I_2(alpha) / I_1(alpha) to < 1e-14 across ALL alpha in (0, 10^7].
export function exactOneMinusBesselRatioI2OverI1(alpha: number): number {
  if (alpha < 30) {
    const halfX = 0.5 * alpha
    const halfX2 = halfX * halfX
    let t1 = halfX
    let s1 = t1
    let t2 = 0.5 * halfX2
    let s2 = t2
    for (let m = 1; m <= 80; m += 1) {
      t1 *= halfX2 / (m * (m + 1))
      t2 *= halfX2 / (m * (m + 2))
      s1 += t1
      s2 += t2
      if (t1 < 1e-16 * s1 && t2 < 1e-16 * s2) break
    }
    return (s1 - s2) / s1
  }
  // Exact Hankel asymptotic expansion for alpha >= 30 (exp(alpha)/sqrt(2 pi alpha) cancels identically).
  // S_nu(alpha) = sum_{k>=0} (-1)^k a_k(nu) / alpha^k,  a_k(nu) = a_{k-1}(nu) * (4 nu^2 - (2k-1)^2) / (8k).
  // Term-by-term difference S_1 - S_2 eliminates leading 1 - 1 cancellation completely.
  let a1 = 1
  let a2 = 1
  let s1 = 1
  let diff = 0
  let invPow = 1
  let sign = 1
  let prevDiffTerm = Infinity
  for (let k = 1; k <= 24; k += 1) {
    const oddSq = (2 * k - 1) * (2 * k - 1)
    a1 *= (4 - oddSq) / (8 * k)
    a2 *= (16 - oddSq) / (8 * k)
    invPow /= alpha
    sign = -sign
    const dTerm = sign * (a1 - a2) * invPow
    const absD = Math.abs(dTerm)
    if (absD > prevDiffTerm) break
    s1 += sign * a1 * invPow
    diff += dTerm
    prevDiffTerm = absD
    if (absD < 1e-16 * Math.abs(diff)) break
  }
  return diff / s1
}

// =================================================================================================
// 3. WARPED LATTICE EXTENSION (LAYER-TAGGED CSR STAPLES & EXACT 90-DEG ORTHOGONAL WILSON PLANES)
// =================================================================================================

export interface WarpedLattice5D {
  readonly base: Lattice5D
  readonly stapleLayers: Uint8Array // exact sliceY (for kind=0) or intervalY (for kind=1) of each CSR staple
  readonly orthogonalWilsonPlanes: readonly PlanarWilsonSpec[] // 18 exact 90-deg square planes on D_4, 6 on Z^4
  readonly polyakovIndicesBySlice: readonly Int32Array[]
}

export function buildWarpedLattice5D(spec: LatticeGeometrySpec): WarpedLattice5D {
  const base = buildLattice5D(spec)

  // Reconstruct exact per-staple layerY matching buildLattice5D's exact insertion order
  const perLinkLayers: number[][] = Array.from({ length: base.totalLinkSlots }, () => [])
  for (const p of base.plaquettes4D) {
    for (let m = 0; m < p.linkIds.length; m += 1) {
      perLinkLayers[p.linkIds[m]!]!.push(p.layerY)
    }
  }
  for (const r of base.rectangles5D) {
    for (let m = 0; m < r.linkIds.length; m += 1) {
      perLinkLayers[r.linkIds[m]!]!.push(r.layerY)
    }
  }

  const stapleLayers = new Uint8Array(base.stapleKinds.length)
  let cursor = 0
  for (let lid = 0; lid < base.totalLinkSlots; lid += 1) {
    const expectedStart = base.stapleOffsets[lid]!
    const expectedEnd = base.stapleOffsets[lid + 1]!
    const layers = perLinkLayers[lid]!
    if (cursor !== expectedStart || layers.length !== expectedEnd - expectedStart) {
      throw new Error(`Warped staple CSR alignment mismatch on link ${lid}`)
    }
    for (let i = 0; i < layers.length; i += 1) {
      stapleLayers[cursor] = layers[i]!
      cursor += 1
    }
  }

  // Exact 90-degree orthogonal planes on D_4 (v_a . v_b = 0, ||v_a|| = ||v_b|| = 1 => exact unit squares)
  const orthogonalWilsonPlanes: PlanarWilsonSpec[] = []
  const fwdInt = base.forwardIntVectors4D
  for (let a = 0; a < fwdInt.length; a += 1) {
    const va = fwdInt[a]!
    for (let b = a + 1; b < fwdInt.length; b += 1) {
      const vb = fwdInt[b]!
      const dot = va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2] + va[3] * vb[3]
      if (dot === 0) {
        orthogonalWilsonPlanes.push({ dirA: a, signA: 1, dirB: b, signB: 1 })
      }
    }
  }

  const polyBuckets: number[][] = Array.from({ length: spec.layers5D }, () => [])
  for (let i = 0; i < base.polyakovLoops.length; i += 1) {
    polyBuckets[base.polyakovLoops[i]!.layerY]!.push(i)
  }
  const polyakovIndicesBySlice = polyBuckets.map((arr) => Int32Array.from(arr))

  return {
    base,
    stapleLayers,
    orthogonalWilsonPlanes,
    polyakovIndicesBySlice,
  }
}

// =================================================================================================
// 4. WARPED SU(3) GAUGE FIELD WITH MULTIGRID RIGID-COLUMN HEATBATH & OVER-RELAXATION
// =================================================================================================

export interface SliceActionMeasurement {
  readonly totalAction: number
  readonly action4D: number
  readonly action5D: number
  readonly avgPlaquette4D: number
  readonly avgPlaquette5D: number
  readonly slicePlaquette4D: readonly number[]
  readonly intervalPlaquette5D: readonly number[]
  readonly sliceAction4D: readonly number[]
  readonly intervalAction5D: readonly number[]
}

export interface SlicePolyakovMeasurement {
  readonly overallAbs: number
  readonly uvBulkAbs: number
  readonly sliceAbs: readonly number[]
  readonly sliceComplexRe: readonly number[]
  readonly sliceComplexIm: readonly number[]
}

export interface OrthogonalWilsonGrid {
  readonly maxDistance: number // 2 on L=4, 3 on L=6
  // indexed [r - 1][t - 1], symmetrized W(r,t) = 0.5*(W(r,t)+W(t,r))
  readonly loops: readonly (readonly number[])[]
}

export interface SliceWilsonMeasurement {
  readonly sliceRhombic11: readonly number[]
  readonly sliceRhombic12: readonly number[]
  readonly sliceRhombic22: readonly number[]
  readonly sliceOrthogonal: readonly OrthogonalWilsonGrid[]
  readonly zeroModeUvBulkOrthogonal: OrthogonalWilsonGrid
  readonly zeroModeAllSlicesOrthogonal: OrthogonalWilsonGrid
}

const SUBGROUPS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [1, 2],
]

function oneMinusPFromUnitary(m: Float64Array, off: number): number {
  const d00r = m[off + 0]! - 1, d00i = m[off + 1]!
  const d01r = m[off + 2]!, d01i = m[off + 3]!
  const d02r = m[off + 4]!, d02i = m[off + 5]!
  const d10r = m[off + 6]!, d10i = m[off + 7]!
  const d11r = m[off + 8]! - 1, d11i = m[off + 9]!
  const d12r = m[off + 10]!, d12i = m[off + 11]!
  const d20r = m[off + 12]!, d20i = m[off + 13]!
  const d21r = m[off + 14]!, d21i = m[off + 15]!
  const d22r = m[off + 16]! - 1, d22i = m[off + 17]!
  return (
    (d00r * d00r + d00i * d00i + d01r * d01r + d01i * d01i + d02r * d02r + d02i * d02i +
      d10r * d10r + d10i * d10i + d11r * d11r + d11i * d11i + d12r * d12r + d12i * d12i +
      d20r * d20r + d20i * d20i + d21r * d21r + d21i * d21i + d22r * d22r + d22i * d22i) /
    6
  )
}

export class WarpedSu3GaugeField5D {
  readonly warpedLattice: WarpedLattice5D
  readonly links: Float64Array
  private readonly tmpA = new Float64Array(18)
  private readonly tmpB = new Float64Array(18)
  private readonly tmpC = new Float64Array(18)
  private readonly tmpD = new Float64Array(18)
  private readonly staple = new Float64Array(18)
  private readonly wMat = new Float64Array(18)
  private readonly colOmega = new Float64Array(18)
  private readonly colR = new Float64Array(18)
  private readonly colWStack: Float64Array // L_5 * 18 vertical Wilson lines for column updates
  private readonly hbOut = new Float64Array(3)
  private readonly zmLinks: Float64Array // N4 * forward4DPerSite * 18 scratch for zero-mode projection

  constructor(warpedLattice: WarpedLattice5D) {
    this.warpedLattice = warpedLattice
    const base = warpedLattice.base
    this.links = new Float64Array(base.totalLinkSlots * 18)
    this.colWStack = new Float64Array(base.spec.layers5D * 18)
    this.zmLinks = new Float64Array(base.sitesPerLayer4D * base.forward4DPerSite * 18)
    this.setColdStart()
  }

  setColdStart(): void {
    const total = this.warpedLattice.base.totalLinkSlots
    for (let lid = 0; lid < total; lid += 1) {
      setIdentitySu3(this.links, lid * 18)
    }
  }

  setHotStart(rng: SplitMix64Sequence): void {
    this.setColdStart()
    const active = this.warpedLattice.base.activeLinkIds
    for (let i = 0; i < active.length; i += 1) {
      writeHaarRandomSu3SplitMix(this.links, active[i]! * 18, rng)
    }
  }

  // Exact warped weighted staple sum Sigma_lid = sum_{p ni lid} beta_p(y_p) * A_p
  computeWarpedWeightedStaple(
    lid: number,
    couplings: WarpedActionCouplings,
    out: Float64Array,
    excludeInternal5DMinLayer = -1,
    excludeInternal5DMaxLayer = -1,
  ): void {
    out.fill(0)
    const base = this.warpedLattice.base
    const stapleLayers = this.warpedLattice.stapleLayers
    const links = this.links
    const start = base.stapleOffsets[lid]!
    const end = base.stapleOffsets[lid + 1]!
    const tmpA = this.tmpA
    const tmpB = this.tmpB
    const beta4 = couplings.beta4DBySlice
    const beta5 = couplings.beta5DByInterval

    for (let idx = start; idx < end; idx += 1) {
      const kind = base.stapleKinds[idx]!
      const layer = stapleLayers[idx]!
      if (
        kind === 1 &&
        excludeInternal5DMinLayer >= 0 &&
        layer >= excludeInternal5DMinLayer &&
        layer <= excludeInternal5DMaxLayer
      ) {
        continue
      }
      const beta = kind === 0 ? beta4[layer]! : beta5[layer]!
      if (beta === 0) continue

      const e0 = base.stapleLink0[idx]!
      const e1 = base.stapleLink1[idx]!
      const o0 = (e0 >> 1) * 18
      const d0 = e0 & 1
      const o1 = (e1 >> 1) * 18
      const d1 = e1 & 1

      if (d0 === 0 && d1 === 0) mulSu3(links, o0, links, o1, tmpA, 0)
      else if (d0 === 0 && d1 === 1) mulSu3Dag(links, o0, links, o1, tmpA, 0)
      else if (d0 === 1 && d1 === 0) mulDagSu3(links, o0, links, o1, tmpA, 0)
      else mulDagSu3Dag(links, o0, links, o1, tmpA, 0)

      let resBuf = tmpA
      if (base.stapleLengths[idx] === 3) {
        const e2 = base.stapleLink2[idx]!
        const o2 = (e2 >> 1) * 18
        const d2 = e2 & 1
        if (d2 === 0) mulSu3(tmpA, 0, links, o2, tmpB, 0)
        else mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
        resBuf = tmpB
      }

      for (let k = 0; k < 18; k += 1) out[k] = out[k]! + beta * resBuf[k]!
    }
  }

  private applySubgroupHeatbathToTarget(
    targetBuf: Float64Array,
    targetOff: number,
    stapleBuf: Float64Array,
    rng: SplitMix64Sequence,
  ): void {
    const wMat = this.wMat
    const hbOut = this.hbOut
    for (let sg = 0; sg < 3; sg += 1) {
      const p = SUBGROUPS[sg]![0]
      const q = SUBGROUPS[sg]![1]
      mulSu3(targetBuf, targetOff, stapleBuf, 0, wMat, 0)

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
        sampleSu2HeatbathHighAlpha(0, rng, hbOut)
        const x0 = hbOut[0]!
        const sinT = hbOut[1]!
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
        sampleSu2HeatbathHighAlpha(alpha, rng, hbOut)
        const x0 = hbOut[0]!
        const sinT = hbOut[1]!
        const z = 2 * rng.nextOpenUnit() - 1
        const rho = Math.sqrt(Math.max(0, 1 - z * z))
        const phi = 2 * Math.PI * rng.nextOpenUnit()
        const x1 = sinT * rho * Math.cos(phi)
        const x2 = sinT * rho * Math.sin(phi)
        const x3 = sinT * z

        r0 = x0 * vh0 - (x1 * vh1 + x2 * vh2 + x3 * vh3)
        r1 = x0 * vh1 + vh0 * x1 - (x2 * vh3 - x3 * vh2)
        r2 = x0 * vh2 + vh0 * x2 - (x3 * vh1 - x1 * vh3)
        r3 = x0 * vh3 + vh0 * x3 - (x1 * vh2 - x2 * vh1)
      }

      leftMultiplySu2SubgroupInPlace(targetBuf, targetOff, p, q, r0, r3, r2, r1)
    }
    reunitarizeSu3InPlace(targetBuf, targetOff)
  }

  private applySubgroupOverRelaxationToTarget(
    targetBuf: Float64Array,
    targetOff: number,
    stapleBuf: Float64Array,
  ): void {
    const wMat = this.wMat
    for (let sg = 0; sg < 3; sg += 1) {
      const p = SUBGROUPS[sg]![0]
      const q = SUBGROUPS[sg]![1]
      mulSu3(targetBuf, targetOff, stapleBuf, 0, wMat, 0)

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
      const r0 = 2 * v0 * v0 * invNormSq - 1
      const twoV0 = 2 * v0 * invNormSq
      const r1 = twoV0 * v1
      const r2 = twoV0 * v2
      const r3 = twoV0 * v3
      leftMultiplySu2SubgroupInPlace(targetBuf, targetOff, p, q, r0, r3, r2, r1)
    }
    reunitarizeSu3InPlace(targetBuf, targetOff)
  }

  // Exact single-link Cabibbo-Marinari 3-subgroup heatbath sweep
  heatbathSweep(couplings: WarpedActionCouplings, rng: SplitMix64Sequence): void {
    const active = this.warpedLattice.base.activeLinkIds
    const links = this.links
    const staple = this.staple
    for (let i = 0; i < active.length; i += 1) {
      const lid = active[i]!
      this.computeWarpedWeightedStaple(lid, couplings, staple)
      this.applySubgroupHeatbathToTarget(links, lid * 18, staple, rng)
    }
  }

  // Exact single-link microcanonical over-relaxation sweep (conserves total warped action identically)
  overRelaxationSweep(couplings: WarpedActionCouplings): void {
    const active = this.warpedLattice.base.activeLinkIds
    const links = this.links
    const staple = this.staple
    for (let i = 0; i < active.length; i += 1) {
      const lid = active[i]!
      this.computeWarpedWeightedStaple(lid, couplings, staple)
      this.applySubgroupOverRelaxationToTarget(links, lid * 18, staple)
    }
  }

  // Computes transported external column staple Omega_col for rigid stack U_a(s4, y) across y in [yStart, yEnd]:
  //   U'_a(s4, y) = (W_y^dag R W_y) U_a(s4, y)  leaves EVERY internal 5D rectangle [yStart..yEnd-1] invariant,
  //   giving exact Delta S(R) = -(1/3) Re Tr((R - I) * Omega_col).
  computeColumnExternalStaple(
    s4: number,
    dirA: number,
    yStart: number,
    yEnd: number,
    couplings: WarpedActionCouplings,
    outOmega: Float64Array,
  ): void {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const f4 = base.forward4DPerSite
    const stride = base.stridePerSite
    const links = this.links
    const wStack = this.colWStack
    const staple = this.staple
    const tmpC = this.tmpC
    const tmpD = this.tmpD

    // Build parallel transport W_y = U_5(s4, yStart) * ... * U_5(s4, y - 1)
    setIdentitySu3(wStack, yStart * 18)
    for (let y = yStart; y < yEnd; y += 1) {
      const lid5 = (y * N4 + s4) * stride + f4
      mulSu3(wStack, y * 18, links, lid5 * 18, wStack, (y + 1) * 18)
    }

    outOmega.fill(0)
    const exclMin = yStart
    const exclMax = yEnd - 1
    for (let y = yStart; y <= yEnd; y += 1) {
      const lid = (y * N4 + s4) * stride + dirA
      this.computeWarpedWeightedStaple(lid, couplings, staple, exclMin, exclMax)
      // Term: W_y * U_a(s4, y) * Sigma_ext * W_y^dag
      mulSu3(links, lid * 18, staple, 0, tmpC, 0)
      if (y === yStart) {
        for (let k = 0; k < 18; k += 1) outOmega[k] = outOmega[k]! + tmpC[k]!
      } else {
        mulSu3(wStack, y * 18, tmpC, 0, tmpD, 0)
        mulSu3Dag(tmpD, 0, wStack, y * 18, tmpC, 0)
        for (let k = 0; k < 18; k += 1) outOmega[k] = outOmega[k]! + tmpC[k]!
      }
    }
  }

  // Applies rigid gauge-covariant rotation R across U_a(s4, y) for y in [yStart, yEnd]
  // (assumes colWStack already populated for (s4, yStart..yEnd)).
  private applyColumnRotationFromStack(
    s4: number,
    dirA: number,
    yStart: number,
    yEnd: number,
    rotR: Float64Array,
  ): void {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const stride = base.stridePerSite
    const links = this.links
    const wStack = this.colWStack
    const tmpA = this.tmpA
    const tmpB = this.tmpB

    for (let y = yStart; y <= yEnd; y += 1) {
      const lid = (y * N4 + s4) * stride + dirA
      const uOff = lid * 18
      if (y === yStart) {
        mulSu3(rotR, 0, links, uOff, tmpA, 0)
        copySu3(tmpA, 0, links, uOff)
      } else {
        // U' = W_y^dag * R * W_y * U
        mulSu3(wStack, y * 18, links, uOff, tmpA, 0)
        mulSu3(rotR, 0, tmpA, 0, tmpB, 0)
        mulDagSu3(wStack, y * 18, tmpB, 0, links, uOff)
      }
      reunitarizeSu3InPlace(links, uOff)
    }
  }

  // Exact collective rigid-column Cabibbo-Marinari heatbath sweep over slices [yStart, yEnd]
  columnHeatbathSweep(
    yStart: number,
    yEnd: number,
    couplings: WarpedActionCouplings,
    rng: SplitMix64Sequence,
  ): void {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const f4 = base.forward4DPerSite
    const colOmega = this.colOmega
    const colR = this.colR
    for (let s4 = 0; s4 < N4; s4 += 1) {
      for (let a = 0; a < f4; a += 1) {
        this.computeColumnExternalStaple(s4, a, yStart, yEnd, couplings, colOmega)
        setIdentitySu3(colR, 0)
        this.applySubgroupHeatbathToTarget(colR, 0, colOmega, rng)
        this.applyColumnRotationFromStack(s4, a, yStart, yEnd, colR)
      }
    }
  }

  // Exact collective rigid-column microcanonical over-relaxation sweep over slices [yStart, yEnd]
  columnOverRelaxationSweep(
    yStart: number,
    yEnd: number,
    couplings: WarpedActionCouplings,
  ): void {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const f4 = base.forward4DPerSite
    const colOmega = this.colOmega
    const colR = this.colR
    for (let s4 = 0; s4 < N4; s4 += 1) {
      for (let a = 0; a < f4; a += 1) {
        this.computeColumnExternalStaple(s4, a, yStart, yEnd, couplings, colOmega)
        setIdentitySu3(colR, 0)
        this.applySubgroupOverRelaxationToTarget(colR, 0, colOmega)
        this.applyColumnRotationFromStack(s4, a, yStart, yEnd, colR)
      }
    }
  }

  // Compound warped update: single-link heatbath + multigrid rigid-column heatbath across stiff
  // UV-to-bulk stacks + single-link & column microcanonical over-relaxation.
  compoundSweep(
    couplings: WarpedActionCouplings,
    rng: SplitMix64Sequence,
    overRelaxationPerHeatbath = 2,
    useColumnAcceleration = true,
  ): void {
    this.heatbathSweep(couplings, rng)
    const L5 = this.warpedLattice.base.spec.layers5D
    if (useColumnAcceleration && L5 >= 2) {
      // Nested prefix stacks [0..L5-1], [0..L5-2], ..., [0..1] break exponential UV beta_rect locking
      for (let yEnd = L5 - 1; yEnd >= 1; yEnd -= 1) {
        this.columnHeatbathSweep(0, yEnd, couplings, rng)
      }
    }
    for (let k = 0; k < overRelaxationPerHeatbath; k += 1) {
      this.overRelaxationSweep(couplings)
    }
    if (useColumnAcceleration && L5 >= 2) {
      this.columnOverRelaxationSweep(0, L5 - 1, couplings)
      if (L5 >= 3) {
        this.columnOverRelaxationSweep(0, L5 - 2, couplings)
      }
    }
  }

  // Exact slice-by-slice action and plaquette measurement
  measureSliceActionAndPlaquettes(couplings: WarpedActionCouplings): SliceActionMeasurement {
    const base = this.warpedLattice.base
    const L5 = base.spec.layers5D
    const links = this.links
    const tmpA = this.tmpA
    const tmpB = this.tmpB
    const tmpC = this.tmpC

    const sumP4Slice = new Float64Array(L5)
    const sumOneMinusP4Slice = new Float64Array(L5)
    const countP4Slice = new Int32Array(L5)

    for (let i = 0; i < base.plaquettes4D.length; i += 1) {
      const p = base.plaquettes4D[i]!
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
      const y = p.layerY
      sumP4Slice[y] = sumP4Slice[y]! + (loopBuf[0]! + loopBuf[8]! + loopBuf[16]!) / 3
      sumOneMinusP4Slice[y] = sumOneMinusP4Slice[y]! + oneMinusPFromUnitary(loopBuf, 0)
      countP4Slice[y] = countP4Slice[y]! + 1
    }

    const nInt = Math.max(0, L5 - 1)
    const sumP5Int = new Float64Array(nInt)
    const sumOneMinusP5Int = new Float64Array(nInt)
    const countP5Int = new Int32Array(nInt)

    for (let i = 0; i < base.rectangles5D.length; i += 1) {
      const r = base.rectangles5D[i]!
      const o0 = r.linkIds[0] * 18
      const o1 = r.linkIds[1] * 18
      const o2 = r.linkIds[2] * 18
      const o3 = r.linkIds[3] * 18
      mulSu3(links, o0, links, o1, tmpA, 0)
      mulSu3Dag(tmpA, 0, links, o2, tmpB, 0)
      mulSu3Dag(tmpB, 0, links, o3, tmpC, 0)
      const y = r.layerY
      if (y < nInt) {
        sumP5Int[y] = sumP5Int[y]! + (tmpC[0]! + tmpC[8]! + tmpC[16]!) / 3
        sumOneMinusP5Int[y] = sumOneMinusP5Int[y]! + oneMinusPFromUnitary(tmpC, 0)
        countP5Int[y] = countP5Int[y]! + 1
      }
    }

    const slicePlaquette4D: number[] = []
    const sliceAction4D: number[] = []
    let sumP4All = 0
    let action4D = 0
    for (let y = 0; y < L5; y += 1) {
      const avg = sumP4Slice[y]! / Math.max(1, countP4Slice[y]!)
      const act = couplings.beta4DBySlice[y]! * sumOneMinusP4Slice[y]!
      slicePlaquette4D.push(avg)
      sliceAction4D.push(act)
      sumP4All += sumP4Slice[y]!
      action4D += act
    }

    const intervalPlaquette5D: number[] = []
    const intervalAction5D: number[] = []
    let sumP5All = 0
    let action5D = 0
    for (let y = 0; y < nInt; y += 1) {
      const avg = sumP5Int[y]! / Math.max(1, countP5Int[y]!)
      const act = couplings.beta5DByInterval[y]! * sumOneMinusP5Int[y]!
      intervalPlaquette5D.push(avg)
      intervalAction5D.push(act)
      sumP5All += sumP5Int[y]!
      action5D += act
    }

    return {
      totalAction: action4D + action5D,
      action4D,
      action5D,
      avgPlaquette4D: sumP4All / Math.max(1, base.plaquettes4D.length),
      avgPlaquette5D: base.rectangles5D.length > 0 ? sumP5All / base.rectangles5D.length : 1,
      slicePlaquette4D,
      intervalPlaquette5D,
      sliceAction4D,
      intervalAction5D,
    }
  }

  // Exact per-slice Polyakov loop magnitude <|L_4(y)|> plus complex averages for cross-slice correlation
  measureSlicePolyakovLoops(): SlicePolyakovMeasurement {
    const base = this.warpedLattice.base
    const L5 = base.spec.layers5D
    const links = this.links
    const prod = this.tmpA
    const next = this.tmpB

    const sliceAbs: number[] = []
    const sliceComplexRe: number[] = []
    const sliceComplexIm: number[] = []
    let allRe = 0
    let allIm = 0
    let uvRe = 0
    let uvIm = 0

    for (let y = 0; y < L5; y += 1) {
      const indices = this.warpedLattice.polyakovIndicesBySlice[y]!
      let sRe = 0
      let sIm = 0
      for (let k = 0; k < indices.length; k += 1) {
        const path = base.polyakovLoops[indices[k]!]!.linkIds
        copySu3(links, path[0]! * 18, prod, 0)
        for (let step = 1; step < path.length; step += 1) {
          mulSu3(prod, 0, links, path[step]! * 18, next, 0)
          copySu3(next, 0, prod, 0)
        }
        sRe += (prod[0]! + prod[8]! + prod[16]!) / 3
        sIm += (prod[1]! + prod[9]! + prod[17]!) / 3
      }
      const n = Math.max(1, indices.length)
      const meanRe = sRe / n
      const meanIm = sIm / n
      sliceComplexRe.push(meanRe)
      sliceComplexIm.push(meanIm)
      sliceAbs.push(Math.hypot(meanRe, meanIm))
      allRe += meanRe
      allIm += meanIm
      if (y < L5 - 1) {
        uvRe += meanRe
        uvIm += meanIm
      }
    }

    return {
      overallAbs: Math.hypot(allRe / L5, allIm / L5),
      uvBulkAbs: Math.hypot(uvRe / Math.max(1, L5 - 1), uvIm / Math.max(1, L5 - 1)),
      sliceAbs,
      sliceComplexRe,
      sliceComplexIm,
    }
  }

  private traceLoopOnSingleLayerBuffer(
    layerLinks: Float64Array,
    layerBaseOffsetSlots: number,
    slotStride: number,
    start4: number,
    plane: PlanarWilsonSpec,
    rSteps: number,
    tSteps: number,
  ): number {
    const base = this.warpedLattice.base
    const f4 = base.forward4DPerSite
    const fwd = base.neighbor4DForward
    const bwd = base.neighbor4DBackward
    const prod = this.tmpA
    const next = this.tmpB
    setIdentitySu3(prod, 0)

    const stepAlong = (cur: number, dir: number, sign: 1 | -1): number => {
      if (sign === 1) {
        const lid = layerBaseOffsetSlots + cur * slotStride + dir
        mulSu3(prod, 0, layerLinks, lid * 18, next, 0)
        copySu3(next, 0, prod, 0)
        return fwd[cur * f4 + dir]!
      }
      const prev = bwd[cur * f4 + dir]!
      const lid = layerBaseOffsetSlots + prev * slotStride + dir
      mulSu3Dag(prod, 0, layerLinks, lid * 18, next, 0)
      copySu3(next, 0, prod, 0)
      return prev
    }

    let cur = start4
    for (let i = 0; i < rSteps; i += 1) cur = stepAlong(cur, plane.dirA, plane.signA)
    for (let i = 0; i < tSteps; i += 1) cur = stepAlong(cur, plane.dirB, plane.signB)
    const negA: 1 | -1 = plane.signA === 1 ? -1 : 1
    const negB: 1 | -1 = plane.signB === 1 ? -1 : 1
    for (let i = 0; i < rSteps; i += 1) cur = stepAlong(cur, plane.dirA, negA)
    for (let i = 0; i < tSteps; i += 1) cur = stepAlong(cur, plane.dirB, negB)
    return (prod[0]! + prod[8]! + prod[16]!) / 3
  }

  private measureOrthogonalGridOnLayer(
    layerLinks: Float64Array,
    layerBaseOffsetSlots: number,
    slotStride: number,
    maxDistance: number,
  ): OrthogonalWilsonGrid {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const planes = this.warpedLattice.orthogonalWilsonPlanes
    const sums: number[][] = Array.from({ length: maxDistance }, () =>
      Array.from({ length: maxDistance }, () => 0),
    )
    const counts = N4 * planes.length

    for (let pIdx = 0; pIdx < planes.length; pIdx += 1) {
      const plane = planes[pIdx]!
      for (let s4 = 0; s4 < N4; s4 += 1) {
        for (let r = 1; r <= maxDistance; r += 1) {
          for (let t = r; t <= maxDistance; t += 1) {
            if (r === t) {
              const v = this.traceLoopOnSingleLayerBuffer(
                layerLinks,
                layerBaseOffsetSlots,
                slotStride,
                s4,
                plane,
                r,
                t,
              )
              sums[r - 1]![t - 1] = sums[r - 1]![t - 1]! + v
            } else {
              const v1 = this.traceLoopOnSingleLayerBuffer(
                layerLinks,
                layerBaseOffsetSlots,
                slotStride,
                s4,
                plane,
                r,
                t,
              )
              const v2 = this.traceLoopOnSingleLayerBuffer(
                layerLinks,
                layerBaseOffsetSlots,
                slotStride,
                s4,
                plane,
                t,
                r,
              )
              const avg = 0.5 * (v1 + v2)
              sums[r - 1]![t - 1] = sums[r - 1]![t - 1]! + avg
              sums[t - 1]![r - 1] = sums[t - 1]![r - 1]! + avg
            }
          }
        }
      }
    }

    const loops = sums.map((row) => row.map((v) => v / Math.max(1, counts)))
    return { maxDistance, loops }
  }

  // Gauge-covariant parallel-transported zero-mode 4D link field across slices [0, yEnd]:
  //   U_a^{zm}(s4) = Proj_{SU(3)}( (1/(yEnd+1)) sum_{y=0}^{yEnd} W_5(s4; 0->y) U_a(s4, y) W_5(s4+e_a; 0->y)^dag )
  private buildZeroModeProjectedLinks(yEnd: number): void {
    const base = this.warpedLattice.base
    const N4 = base.sitesPerLayer4D
    const f4 = base.forward4DPerSite
    const stride = base.stridePerSite
    const fwd = base.neighbor4DForward
    const links = this.links
    const zmLinks = this.zmLinks
    const tmpA = this.tmpA
    const tmpB = this.tmpB

    // Precompute vertical Wilson lines W_5(s4; 0 -> y) for all s4 and y in [0..yEnd]
    const nSlices = yEnd + 1
    const wAll = new Float64Array(nSlices * N4 * 18)
    for (let s4 = 0; s4 < N4; s4 += 1) {
      setIdentitySu3(wAll, s4 * 18)
      for (let y = 0; y < yEnd; y += 1) {
        const lid5 = (y * N4 + s4) * stride + f4
        mulSu3(wAll, (y * N4 + s4) * 18, links, lid5 * 18, wAll, ((y + 1) * N4 + s4) * 18)
      }
    }

    const matSum = this.tmpC
    const uProj = this.tmpD
    const wMat = this.wMat
    for (let s4 = 0; s4 < N4; s4 += 1) {
      for (let a = 0; a < f4; a += 1) {
        const t4 = fwd[s4 * f4 + a]!
        const dstOff = (s4 * f4 + a) * 18
        matSum.fill(0)
        for (let y = 0; y <= yEnd; y += 1) {
          const lid = (y * N4 + s4) * stride + a
          if (y === 0) {
            for (let k = 0; k < 18; k += 1) matSum[k] = matSum[k]! + links[lid * 18 + k]!
          } else {
            mulSu3(wAll, (y * N4 + s4) * 18, links, lid * 18, tmpA, 0)
            mulSu3Dag(tmpA, 0, wAll, (y * N4 + t4) * 18, tmpB, 0)
            for (let k = 0; k < 18; k += 1) matSum[k] = matSum[k]! + tmpB[k]!
          }
        }
        // Exact gauge-covariant SU(3) polar projection: U* = argmax_{U in SU(3)} Re Tr(U * matSum^dag)
        // Start from slice-0 link U_a(s4, 0) (which transforms covariantly as g(s4) U g(t4)^dag!)
        copySu3(links, s4 * stride * 18 + a * 18, uProj, 0)
        for (let pass = 0; pass < 60; pass += 1) {
          let maxDelta = 0
          for (let sg = 0; sg < 3; sg += 1) {
            const p = SUBGROUPS[sg]![0]
            const q = SUBGROUPS[sg]![1]
            mulSu3Dag(uProj, 0, matSum, 0, wMat, 0)
            const wppR = wMat[p * 6 + p * 2]!, wppI = wMat[p * 6 + p * 2 + 1]!
            const wpqR = wMat[p * 6 + q * 2]!, wpqI = wMat[p * 6 + q * 2 + 1]!
            const wqpR = wMat[q * 6 + p * 2]!, wqpI = wMat[q * 6 + p * 2 + 1]!
            const wqqR = wMat[q * 6 + q * 2]!, wqqI = wMat[q * 6 + q * 2 + 1]!
            const v0 = 0.5 * (wppR + wqqR)
            const v1 = -0.5 * (wpqI + wqpI)
            const v2 = 0.5 * (wqpR - wpqR)
            const v3 = 0.5 * (wqqI - wppI)
            const normV = Math.hypot(v0, v1, v2, v3)
            if (normV < 1e-14) continue
            const invNorm = 1 / normV
            const vh0 = v0 * invNorm
            const vh1 = v1 * invNorm
            const vh2 = v2 * invNorm
            const vh3 = v3 * invNorm
            maxDelta = Math.max(maxDelta, Math.hypot(vh1, vh2, vh3))
            leftMultiplySu2SubgroupInPlace(uProj, 0, p, q, vh0, vh3, vh2, vh1)
          }
          reunitarizeSu3InPlace(uProj, 0)
          if (maxDelta < 1e-14) break
        }
        copySu3(uProj, 0, zmLinks, dstOff)
      }
    }
  }

  // Measures slice-by-slice 60-deg rhombic Wilson loops (1x1, 1x2, 2x2), exact 90-deg orthogonal
  // rectangular Wilson loops W_perp(R, T) up to R, T <= maxDistance, and gauge-covariant zero-mode
  // projected orthogonal Wilson loops.
  measureSliceWilsonLoops(maxDistance?: number): SliceWilsonMeasurement {
    const base = this.warpedLattice.base
    const L5 = base.spec.layers5D
    const N4 = base.sitesPerLayer4D
    const stride = base.stridePerSite
    const f4 = base.forward4DPerSite
    const maxR = maxDistance ?? Math.min(3, Math.floor(base.spec.size4D / 2))

    const sliceRhombic11: number[] = []
    const sliceRhombic12: number[] = []
    const sliceRhombic22: number[] = []
    const sliceOrthogonal: OrthogonalWilsonGrid[] = []

    const planeStep = base.wilsonPlanes.length > 12 ? Math.floor(base.wilsonPlanes.length / 12) : 1

    for (let y = 0; y < L5; y += 1) {
      const layerBaseSlot = y * N4 * stride
      let s11 = 0
      let s12 = 0
      let s22 = 0
      let cnt = 0
      for (let pIdx = 0; pIdx < base.wilsonPlanes.length; pIdx += planeStep) {
        const plane = base.wilsonPlanes[pIdx]!
        for (let s4 = 0; s4 < N4; s4 += 1) {
          s11 += this.traceLoopOnSingleLayerBuffer(this.links, layerBaseSlot, stride, s4, plane, 1, 1)
          s12 +=
            0.5 *
            (this.traceLoopOnSingleLayerBuffer(this.links, layerBaseSlot, stride, s4, plane, 1, 2) +
              this.traceLoopOnSingleLayerBuffer(this.links, layerBaseSlot, stride, s4, plane, 2, 1))
          s22 += this.traceLoopOnSingleLayerBuffer(this.links, layerBaseSlot, stride, s4, plane, 2, 2)
          cnt += 1
        }
      }
      sliceRhombic11.push(s11 / Math.max(1, cnt))
      sliceRhombic12.push(s12 / Math.max(1, cnt))
      sliceRhombic22.push(s22 / Math.max(1, cnt))
      sliceOrthogonal.push(this.measureOrthogonalGridOnLayer(this.links, layerBaseSlot, stride, maxR))
    }

    this.buildZeroModeProjectedLinks(Math.max(0, L5 - 2))
    const zeroModeUvBulkOrthogonal = this.measureOrthogonalGridOnLayer(this.zmLinks, 0, f4, maxR)

    this.buildZeroModeProjectedLinks(L5 - 1)
    const zeroModeAllSlicesOrthogonal = this.measureOrthogonalGridOnLayer(this.zmLinks, 0, f4, maxR)

    return {
      sliceRhombic11,
      sliceRhombic12,
      sliceRhombic22,
      sliceOrthogonal,
      zeroModeUvBulkOrthogonal,
      zeroModeAllSlicesOrthogonal,
    }
  }

  // Exact local SU(3) gauge transformation U(s -> t) -> g(s) U(s -> t) g(t)^dag
  applyRandomGaugeTransformation(rng: SplitMix64Sequence): void {
    const base = this.warpedLattice.base
    const gBuf = new Float64Array(base.totalSites5D * 18)
    for (let s = 0; s < base.totalSites5D; s += 1) {
      writeHaarRandomSu3SplitMix(gBuf, s * 18, rng)
    }
    const N4 = base.sitesPerLayer4D
    const L5 = base.spec.layers5D
    const f4 = base.forward4DPerSite
    const stride = base.stridePerSite
    const verticalLayers = base.spec.boundary5D === 'periodic' ? L5 : L5 - 1
    const tmp1 = new Float64Array(18)
    const tmp2 = new Float64Array(18)

    for (let y = 0; y < L5; y += 1) {
      const yOff = y * N4
      const yNextOff = ((y + 1) % L5) * N4
      for (let s4 = 0; s4 < N4; s4 += 1) {
        const s5 = yOff + s4
        for (let a = 0; a < f4; a += 1) {
          const t5 = yOff + base.neighbor4DForward[s4 * f4 + a]!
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
// 5. EXACT WARPED CONTINUUM ACTION MATCHING & ENGINE VERIFICATION SUITE
// =================================================================================================

export interface WarpedContinuumProbeRow {
  readonly componentLabel: 'F_01' | 'F_02' | 'F_05'
  readonly warpWeightScheme: WarpWeightScheme
  readonly warpOrientation: WarpOrientation
  readonly sliceWeightScheme: SliceWeightScheme
  readonly probeType: 'abelian_linear_slab' | 'nonabelian_open_slab'
  readonly epsilon: number
  readonly expectedAction: number
  readonly measuredAction: number
  readonly relativeError: number
  readonly maxPerSliceOrIntervalRelError: number
}

export interface HighAlphaHeatbathRow {
  readonly alpha: number
  readonly sampleCount: number
  readonly exactOneMinusRatio: number
  readonly measuredTwoDelta: number
  readonly zScoreMean: number
  readonly exactSinSq: number
  readonly measuredSinSq: number
  readonly zScoreSinSq: number
}

export interface WarpedEngineVerificationAudit {
  readonly splitMix64BitExactMatch: boolean
  readonly besselAsymptoticCrossCheckErrAt30: number
  readonly highAlphaHeatbathRows: readonly HighAlphaHeatbathRow[]
  readonly maxHighAlphaZScore: number
  readonly continuumProbes: readonly WarpedContinuumProbeRow[]
  readonly maxAbelianContinuumRelErrorAt1eMinus4: number
  readonly maxNonAbelianSlabRelError: number
  readonly maxUnitarityError: number
  readonly maxDeterminantError: number
  readonly maxSingleLinkStapleError: number
  readonly maxColumnStapleError: number
  readonly maxSingleLinkOrActionDrift: number
  readonly maxColumnOrActionDrift: number
  readonly maxGaugeInvarianceActionError: number
  readonly maxGaugeInvarianceObservableError: number
  readonly weakCouplingWarpedEquipartitionRatio: number
  readonly columnVsSingleLinkP4DiffZScore: number
  readonly columnVsSingleLinkP5DiffZScore: number
}

// Exact Abelian linear probe A_M(x) = -(1/2) F_{MN} x_N on warped AdS_5 slab (D_4 x [0, L_5]):
// verifies BOTH slice-by-slice 4D conformal invariance (beta_tri independent of a(y)) AND exact
// interval-by-interval warped 5D integral (int_y^{y+1} a(s)^2 ds) to < 1e-9.
function probeWarpedAbelianLinearSlab(
  layers5D: number,
  component: 'F_01' | 'F_02' | 'F_05',
  warpWeightScheme: WarpWeightScheme,
  warpOrientation: WarpOrientation,
  sliceWeightScheme: SliceWeightScheme,
  epsilon = 1e-4,
  g5Squared = PHYSICAL_UNIFICATION_G5_SQUARED,
  anisotropyGamma = 1.0,
): WarpedContinuumProbeRow {
  const couplings = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D,
    g5Squared,
    anisotropyGamma,
    warpWeightScheme,
    warpOrientation,
    sliceWeightScheme,
  })
  const a5 = 1 / anisotropyGamma
  const vSite4D = 0.5
  const scale = Math.SQRT1_2

  // Build D_4 local star vectors
  const fwdInt: [number, number, number, number][] = []
  for (let mu = 0; mu < 4; mu += 1) {
    for (let nu = mu + 1; nu < 4; nu += 1) {
      for (const s of [1, -1] as const) {
        const v: [number, number, number, number] = [0, 0, 0, 0]
        v[mu] = 1
        v[nu] = s
        fwdInt.push(v)
      }
    }
  }
  const all24: (readonly [number, number, number, number])[] = []
  for (const v of fwdInt) {
    all24.push(v)
    all24.push([-v[0], -v[1], -v[2], -v[3]])
  }

  const linkPhase = (
    p0: readonly [number, number, number, number, number],
    p1: readonly [number, number, number, number, number],
  ): number => {
    const d0 = p1[0] - p0[0]
    const d1 = p1[1] - p0[1]
    const d2 = p1[2] - p0[2]
    const d4 = p1[4] - p0[4]
    if (component === 'F_01') return -0.5 * epsilon * (d0 * p0[1] - d1 * p0[0])
    if (component === 'F_02') return -0.5 * epsilon * (d0 * p0[2] - d2 * p0[0])
    return -0.5 * epsilon * (d0 * p0[4] - d4 * p0[0])
  }

  // Per-slice 4D triangle sum (identical across slices in comoving coordinates)
  let triSumOneSlice = 0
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
      const phi = linkPhase(p0, p1) + linkPhase(p1, p2) + linkPhase(p2, p0)
      const sHalf = Math.sin(0.25 * phi)
      triSumOneSlice += 4 * sHalf * sHalf
    }
  }
  const uniqueTriOneSlice = triSumOneSlice / 3

  // Per-interval 5D rectangle sum (identical across intervals in comoving coordinates)
  let rectSumOneInterval = 0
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
      linkPhase(p0, p1) + linkPhase(p1, p2) + linkPhase(p2, p3) + linkPhase(p3, p0)
    const sHalf = Math.sin(0.25 * phi)
    rectSumOneInterval += 4 * sHalf * sHalf
  }

  let totalExpected = 0
  let totalMeasured = 0
  let maxLocalRelErr = 0

  if (component === 'F_01' || component === 'F_02') {
    // 4D conformal invariance: sqrt(g) g^{mu rho} g^{nu sigma} = 1 => independent of a(y)
    for (let y = 0; y < layers5D; y += 1) {
      const expY = (vSite4D * a5 * couplings.sliceWeights[y]! * epsilon * epsilon) / (2 * g5Squared)
      const measY = (couplings.beta4DBySlice[y]! / 3) * uniqueTriOneSlice
      totalExpected += expY
      totalMeasured += measY
      maxLocalRelErr = Math.max(maxLocalRelErr, Math.abs(measY - expY) / expY)
    }
  } else {
    // 5D warped continuum integral on interval [y*a_5, (y+1)*a_5]:
    //   S_{5D,site}(y) = (V_site4D / (2 g_5^2)) * epsilon^2 * int_{y a_5}^{(y+1) a_5} a(s)^2 ds
    for (let y = 0; y < layers5D - 1; y += 1) {
      let exactWarpIntegral: number
      if (warpWeightScheme === 'cell_integral') {
        const a0 = couplings.sliceScaleFactorA[y]!
        const a1 = couplings.sliceScaleFactorA[y + 1]!
        exactWarpIntegral = (a5 * (a0 * a0 - a1 * a1)) / (2 * couplings.cellStepAdS5)
      } else {
        // Midpoint Riemann density: a(y + 1/2)^2 * a_5
        exactWarpIntegral = a5 * couplings.intervalWarpWeightA2[y]!
      }
      const expY = (vSite4D * exactWarpIntegral * epsilon * epsilon) / (2 * g5Squared)
      const measY = (couplings.beta5DByInterval[y]! / 3) * rectSumOneInterval
      totalExpected += expY
      totalMeasured += measY
      maxLocalRelErr = Math.max(maxLocalRelErr, Math.abs(measY - expY) / expY)
    }
  }

  return {
    componentLabel: component,
    warpWeightScheme,
    warpOrientation,
    sliceWeightScheme,
    probeType: 'abelian_linear_slab',
    epsilon,
    expectedAction: totalExpected,
    measuredAction: totalMeasured,
    relativeError: Math.abs(totalMeasured - totalExpected) / totalExpected,
    maxPerSliceOrIntervalRelError: maxLocalRelErr,
  }
}

// Non-Abelian constant background on the FULL open-slab WarpedSu3GaugeField5D simulation object:
// A_0 = alpha T_1, A_nu = alpha T_2 => constant F_{0,nu} = -alpha^2 T_3 with ZERO boundary seams!
function probeWarpedNonAbelianOpenSlab(
  warpedLattice: WarpedLattice5D,
  component: 'F_01' | 'F_02' | 'F_05',
  warpWeightScheme: WarpWeightScheme,
  warpOrientation: WarpOrientation,
  sliceWeightScheme: SliceWeightScheme,
  alpha = 0.002,
  g5Squared = PHYSICAL_UNIFICATION_G5_SQUARED,
  anisotropyGamma = 1.0,
): WarpedContinuumProbeRow {
  const base = warpedLattice.base
  const L5 = base.spec.layers5D
  const N4 = base.sitesPerLayer4D
  const f4 = base.forward4DPerSite
  const stride = base.stridePerSite
  const couplings = computeWarpedAds5Couplings({
    latticeKind: base.spec.latticeKind,
    layers5D: L5,
    g5Squared,
    anisotropyGamma,
    warpWeightScheme,
    warpOrientation,
    sliceWeightScheme,
  })
  const a5 = 1 / anisotropyGamma
  const eps = alpha * alpha

  const field = new WarpedSu3GaugeField5D(warpedLattice)
  const dirMats: Float64Array[] = []
  for (let a = 0; a < f4; a += 1) {
    const e = base.forwardPhysVectors4D[a]!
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
      if (y < L5 - 1) {
        copySu3(mat5, 0, field.links, (s5 * stride + f4) * 18)
      }
    }
  }

  const meas = field.measureSliceActionAndPlaquettes(couplings)
  let expectedTotal = 0
  let maxLocalRelErr = 0

  if (component === 'F_01' || component === 'F_02') {
    for (let y = 0; y < L5; y += 1) {
      const expY = (N4 * base.siteVolume4D * a5 * couplings.sliceWeights[y]! * eps * eps) / (2 * g5Squared)
      expectedTotal += expY
      maxLocalRelErr = Math.max(maxLocalRelErr, Math.abs(meas.sliceAction4D[y]! - expY) / expY)
    }
  } else {
    for (let y = 0; y < L5 - 1; y += 1) {
      const expY =
        (N4 * base.siteVolume4D * a5 * couplings.intervalWarpWeightA2[y]! * eps * eps) / (2 * g5Squared)
      expectedTotal += expY
      maxLocalRelErr = Math.max(maxLocalRelErr, Math.abs(meas.intervalAction5D[y]! - expY) / expY)
    }
  }

  return {
    componentLabel: component,
    warpWeightScheme,
    warpOrientation,
    sliceWeightScheme,
    probeType: 'nonabelian_open_slab',
    epsilon: eps,
    expectedAction: expectedTotal,
    measuredAction: meas.totalAction,
    relativeError: Math.abs(meas.totalAction - expectedTotal) / expectedTotal,
    maxPerSliceOrIntervalRelError: maxLocalRelErr,
  }
}

export function runWarpedEngineVerificationAudit(): WarpedEngineVerificationAudit {
  // 1. Exact 64-bit SplitMix64 bit-for-bit verification against BigInt reference
  const smSeed = 0x123456789abcdef0n
  const smFast = new SplitMix64Sequence(smSeed)
  const smRef = referenceSplitMix64BigInt(smSeed, 1000)
  let splitMix64BitExactMatch = true
  for (let i = 0; i < smRef.length; i += 1) {
    if (smFast.nextUint64BigInt() !== smRef[i]!) {
      splitMix64BitExactMatch = false
      break
    }
  }

  // 2. Bessel ratio power-series vs Hankel asymptotic cross-check at alpha = 30
  const besselPow30 = (() => {
    const halfX = 15
    const halfX2 = 225
    let t1 = halfX, s1 = t1, t2 = 0.5 * halfX2, s2 = t2
    for (let m = 1; m <= 90; m += 1) {
      t1 *= halfX2 / (m * (m + 1))
      t2 *= halfX2 / (m * (m + 2))
      s1 += t1
      s2 += t2
      if (t1 < 1e-16 * s1 && t2 < 1e-16 * s2) break
    }
    return (s1 - s2) / s1
  })()
  const besselAsym30 = exactOneMinusBesselRatioI2OverI1(30)
  const besselAsymptoticCrossCheckErrAt30 = Math.abs(besselPow30 - besselAsym30)

  // 3. Cancellation-free Kennedy-Pendleton high-alpha verification up to alpha = 100,000
  const rng = new SplitMix64Sequence(2026121807n)
  const highAlphaHeatbathRows: HighAlphaHeatbathRow[] = []
  let maxHighAlphaZScore = 0
  const hbOut = new Float64Array(3)
  const sampleCount = 32000
  for (const alpha of [0.3, 1.0, 2.0, 5.0, 500, 2000, 10000, 100000]) {
    const exactOneMinus = exactOneMinusBesselRatioI2OverI1(alpha)
    const exactSinSq = (3 / alpha) * (1 - exactOneMinus)
    let sum2d = 0
    let sum2dSq = 0
    let sumSinSq = 0
    let sumSinSqSq = 0
    for (let i = 0; i < sampleCount; i += 1) {
      sampleSu2HeatbathHighAlpha(alpha, rng, hbOut)
      const twoDelta = 2 * hbOut[2]!
      const sinSq = hbOut[1]! * hbOut[1]!
      sum2d += twoDelta
      sum2dSq += twoDelta * twoDelta
      sumSinSq += sinSq
      sumSinSqSq += sinSq * sinSq
    }
    const m2d = sum2d / sampleCount
    const se2d = Math.sqrt(Math.max(1e-30, (sum2dSq / sampleCount - m2d * m2d) / sampleCount))
    const zMean = Math.abs(m2d - exactOneMinus) / se2d

    const mSin = sumSinSq / sampleCount
    const seSin = Math.sqrt(Math.max(1e-30, (sumSinSqSq / sampleCount - mSin * mSin) / sampleCount))
    const zSin = Math.abs(mSin - exactSinSq) / seSin

    maxHighAlphaZScore = Math.max(maxHighAlphaZScore, zMean, zSin)
    highAlphaHeatbathRows.push({
      alpha,
      sampleCount,
      exactOneMinusRatio: exactOneMinus,
      measuredTwoDelta: m2d,
      zScoreMean: zMean,
      exactSinSq,
      measuredSinSq: mSin,
      zScoreSinSq: zSin,
    })
  }

  // 4. Exact warped continuum AdS_5 action matching probes (midpoint & cell_integral, IR & UV, L5=5 & 6)
  const continuumProbes: WarpedContinuumProbeRow[] = []
  let maxAbelianErr = 0
  let maxNonAbelianErr = 0

  for (const scheme of ['midpoint', 'cell_integral'] as const) {
    for (const orient of ['ir_normalized', 'uv_normalized'] as const) {
      for (const comp of ['F_01', 'F_02', 'F_05'] as const) {
        const p = probeWarpedAbelianLinearSlab(5, comp, scheme, orient, 'uniform', 1e-4)
        continuumProbes.push(p)
        maxAbelianErr = Math.max(maxAbelianErr, p.relativeError, p.maxPerSliceOrIntervalRelError)
      }
    }
  }
  // Also check L_5 = 6 trapezoidal cell_integral
  for (const comp of ['F_01', 'F_05'] as const) {
    const p = probeWarpedAbelianLinearSlab(6, comp, 'cell_integral', 'ir_normalized', 'trapezoidal', 1e-4)
    continuumProbes.push(p)
    maxAbelianErr = Math.max(maxAbelianErr, p.relativeError, p.maxPerSliceOrIntervalRelError)
  }

  const wLat5 = buildWarpedLattice5D({
    latticeKind: 'D4',
    size4D: 4,
    layers5D: 5,
    boundary5D: 'open',
  })
  for (const scheme of ['midpoint', 'cell_integral'] as const) {
    for (const comp of ['F_01', 'F_02', 'F_05'] as const) {
      const p = probeWarpedNonAbelianOpenSlab(wLat5, comp, scheme, 'ir_normalized', 'uniform', 0.002)
      continuumProbes.push(p)
      maxNonAbelianErr = Math.max(maxNonAbelianErr, p.relativeError, p.maxPerSliceOrIntervalRelError)
    }
  }

  // 5. SU(3) unitarity, single-link & column staple identities, single-link & column OR conservation,
  //    and exact local gauge invariance on the ACTUAL warped AdS_5 couplings (beta_rect up to 703!)
  const warpedCoups = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D: 5,
    g5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
    anisotropyGamma: 1.0,
    warpWeightScheme: 'cell_integral',
    warpOrientation: 'ir_normalized',
    sliceWeightScheme: 'uniform',
  })
  const field = new WarpedSu3GaugeField5D(wLat5)
  field.setHotStart(rng)
  field.compoundSweep(warpedCoups, rng, 1, true)

  let maxUnitErr = 0
  let maxDetErr = 0
  const base = wLat5.base
  for (let i = 0; i < Math.min(80, base.activeLinkIds.length); i += 1) {
    const lid = base.activeLinkIds[(i * 19) % base.activeLinkIds.length]!
    const err = su3UnitarityAndDetError(field.links, lid * 18)
    maxUnitErr = Math.max(maxUnitErr, err.unitarityError)
    maxDetErr = Math.max(maxDetErr, err.detError)
  }

  // Single-link staple identity on every slice y=0..4 (4D link) and every interval y=0..3 (5D link)
  let maxSingleStapleErr = 0
  const stapleBuf = new Float64Array(18)
  const saved = new Float64Array(18)
  const diff = new Float64Array(18)
  const N4 = base.sitesPerLayer4D
  const stride = base.stridePerSite
  const f4 = base.forward4DPerSite
  for (let y = 0; y < 5; y += 1) {
    const testLinks = [(y * N4 + 3) * stride + (y % f4)]
    if (y < 4) testLinks.push((y * N4 + 3) * stride + f4)
    for (const lid of testLinks) {
      const sBefore = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
      field.computeWarpedWeightedStaple(lid, warpedCoups, stapleBuf)
      copySu3(field.links, lid * 18, saved, 0)
      writeHaarRandomSu3SplitMix(field.links, lid * 18, rng)
      const sAfter = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
      for (let k = 0; k < 18; k += 1) diff[k] = field.links[lid * 18 + k]! - saved[k]!
      const pred = -(1 / 3) * realTraceProductSu3(diff, 0, stapleBuf, 0)
      maxSingleStapleErr = Math.max(maxSingleStapleErr, Math.abs(sAfter - sBefore - pred))
      copySu3(saved, 0, field.links, lid * 18)
    }
  }

  // Exact collective column staple identity across [0..4], [0..3], [0..2], [1..4]
  let maxColStapleErr = 0
  const omega = new Float64Array(18)
  const randR = new Float64Array(18)
  const rMinusI = new Float64Array(18)
  const savedCol = new Float64Array(5 * 18)
  const wStack = new Float64Array(5 * 18)
  const tmp1 = new Float64Array(18)
  const tmp2 = new Float64Array(18)
  for (const [y0, y1] of [
    [0, 4],
    [0, 3],
    [0, 2],
    [1, 4],
  ] as const) {
    const s4 = 5
    const dirA = 2
    const sBefore = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
    field.computeColumnExternalStaple(s4, dirA, y0, y1, warpedCoups, omega)
    writeHaarRandomSu3SplitMix(randR, 0, rng)
    for (let k = 0; k < 18; k += 1) rMinusI[k] = randR[k]!
    rMinusI[0] = rMinusI[0]! - 1
    rMinusI[8] = rMinusI[8]! - 1
    rMinusI[16] = rMinusI[16]! - 1
    const predDelta = -(1 / 3) * realTraceProductSu3(rMinusI, 0, omega, 0)

    // Save links and apply W_y^dag * R * W_y * U_a(s4, y)
    setIdentitySu3(wStack, y0 * 18)
    for (let y = y0; y < y1; y += 1) {
      const lid5 = (y * N4 + s4) * stride + f4
      mulSu3(wStack, y * 18, field.links, lid5 * 18, wStack, (y + 1) * 18)
    }
    for (let y = y0; y <= y1; y += 1) {
      const lid = (y * N4 + s4) * stride + dirA
      copySu3(field.links, lid * 18, savedCol, y * 18)
      mulSu3(wStack, y * 18, field.links, lid * 18, tmp1, 0)
      mulSu3(randR, 0, tmp1, 0, tmp2, 0)
      mulDagSu3(wStack, y * 18, tmp2, 0, field.links, lid * 18)
    }
    const sAfter = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
    maxColStapleErr = Math.max(maxColStapleErr, Math.abs(sAfter - sBefore - predDelta))
    for (let y = y0; y <= y1; y += 1) {
      const lid = (y * N4 + s4) * stride + dirA
      copySu3(savedCol, y * 18, field.links, lid * 18)
    }
  }

  // Exact single-link & column microcanonical OR action conservation
  const sBeforeSingleOr = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
  field.overRelaxationSweep(warpedCoups)
  const sAfterSingleOr = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
  const maxSingleLinkOrActionDrift = Math.abs(sAfterSingleOr - sBeforeSingleOr)

  const sBeforeColOr = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
  field.columnOverRelaxationSweep(0, 4, warpedCoups)
  field.columnOverRelaxationSweep(0, 3, warpedCoups)
  const sAfterColOr = field.measureSliceActionAndPlaquettes(warpedCoups).totalAction
  const maxColumnOrActionDrift = Math.abs(sAfterColOr - sBeforeColOr)

  // Exact local SU(3) gauge invariance of ALL warped observables (including zero-mode projection!)
  const obsB = field.measureSliceActionAndPlaquettes(warpedCoups)
  const polyB = field.measureSlicePolyakovLoops()
  const wilsonB = field.measureSliceWilsonLoops(2)
  field.applyRandomGaugeTransformation(rng)
  const obsA = field.measureSliceActionAndPlaquettes(warpedCoups)
  const polyA = field.measureSlicePolyakovLoops()
  const wilsonA = field.measureSliceWilsonLoops(2)

  const maxGaugeInvarianceActionError = Math.abs(obsA.totalAction - obsB.totalAction)
  let maxGaugeInvarianceObservableError = Math.max(
    Math.abs(obsA.avgPlaquette4D - obsB.avgPlaquette4D),
    Math.abs(obsA.avgPlaquette5D - obsB.avgPlaquette5D),
    Math.abs(polyA.overallAbs - polyB.overallAbs),
    Math.abs(polyA.uvBulkAbs - polyB.uvBulkAbs),
  )
  for (let y = 0; y < 5; y += 1) {
    maxGaugeInvarianceObservableError = Math.max(
      maxGaugeInvarianceObservableError,
      Math.abs(obsA.slicePlaquette4D[y]! - obsB.slicePlaquette4D[y]!),
      Math.abs(polyA.sliceAbs[y]! - polyB.sliceAbs[y]!),
      Math.abs(wilsonA.sliceRhombic11[y]! - wilsonB.sliceRhombic11[y]!),
      Math.abs(wilsonA.sliceRhombic22[y]! - wilsonB.sliceRhombic22[y]!),
      Math.abs(wilsonA.sliceOrthogonal[y]!.loops[0]![0]! - wilsonB.sliceOrthogonal[y]!.loops[0]![0]!),
      Math.abs(wilsonA.sliceOrthogonal[y]!.loops[1]![1]! - wilsonB.sliceOrthogonal[y]!.loops[1]![1]!),
    )
  }
  maxGaugeInvarianceObservableError = Math.max(
    maxGaugeInvarianceObservableError,
    Math.abs(
      wilsonA.zeroModeUvBulkOrthogonal.loops[1]![1]! -
        wilsonB.zeroModeUvBulkOrthogonal.loops[1]![1]!,
    ),
    Math.abs(
      wilsonA.zeroModeAllSlicesOrthogonal.loops[1]![1]! -
        wilsonB.zeroModeAllSlicesOrthogonal.loops[1]![1]!,
    ),
  )

  // 6. Weak-coupling warped equipartition check: <S> / [4 * (N_links - N_sites + 1)] -> 1
  const weakWarpedCoups = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D: 5,
    g5Squared: 0.05,
    anisotropyGamma: 1.0,
    cellStepAdS5: 0.35, // moderate warp so all modes equilibrate in 20 sweeps
    warpWeightScheme: 'midpoint',
    warpOrientation: 'ir_normalized',
    sliceWeightScheme: 'uniform',
  })
  const weakField = new WarpedSu3GaugeField5D(wLat5)
  weakField.setColdStart()
  for (let i = 0; i < 20; i += 1) weakField.compoundSweep(weakWarpedCoups, rng, 1, true)
  let sSum = 0
  const nEq = 20
  for (let i = 0; i < nEq; i += 1) {
    weakField.compoundSweep(weakWarpedCoups, rng, 1, true)
    sSum += weakField.measureSliceActionAndPlaquettes(weakWarpedCoups).totalAction
  }
  const expectedDof = 4 * (base.activeLinkIds.length - base.totalSites5D + 1)
  const weakCouplingWarpedEquipartitionRatio = sSum / nEq / expectedDof

  // 7. Exact detailed-balance cross-check: column-accelerated vs pure single-link updates on
  //    moderate warped D_4 x [0, 5] (d_cell = 0.30, g_5^2 = 0.90) must agree statistically!
  const xCheckCoups = computeWarpedAds5Couplings({
    latticeKind: 'D4',
    layers5D: 5,
    g5Squared: 0.9,
    anisotropyGamma: 1.0,
    cellStepAdS5: 0.3,
    warpWeightScheme: 'midpoint',
    warpOrientation: 'ir_normalized',
    sliceWeightScheme: 'uniform',
  })
  const runSmallSample = (useCol: boolean, seedVal: bigint): { p4: BlockedEstimate; p5: BlockedEstimate } => {
    const f = new WarpedSu3GaugeField5D(wLat5)
    const r = new SplitMix64Sequence(seedVal)
    f.setColdStart()
    for (let i = 0; i < 25; i += 1) f.compoundSweep(xCheckCoups, r, 1, useCol)
    const p4s: number[] = []
    const p5s: number[] = []
    for (let i = 0; i < 40; i += 1) {
      f.compoundSweep(xCheckCoups, r, 1, useCol)
      const m = f.measureSliceActionAndPlaquettes(xCheckCoups)
      p4s.push(m.avgPlaquette4D)
      p5s.push(m.avgPlaquette5D)
    }
    return { p4: computeBlockedEstimate(p4s, 8), p5: computeBlockedEstimate(p5s, 8) }
  }
  const sSingle = runSmallSample(false, 991001n)
  const sCol = runSmallSample(true, 992001n)
  const columnVsSingleLinkP4DiffZScore =
    Math.abs(sCol.p4.mean - sSingle.p4.mean) /
    Math.hypot(sCol.p4.standardError, sSingle.p4.standardError, 1e-6)
  const columnVsSingleLinkP5DiffZScore =
    Math.abs(sCol.p5.mean - sSingle.p5.mean) /
    Math.hypot(sCol.p5.standardError, sSingle.p5.standardError, 1e-6)

  return {
    splitMix64BitExactMatch,
    besselAsymptoticCrossCheckErrAt30,
    highAlphaHeatbathRows,
    maxHighAlphaZScore,
    continuumProbes,
    maxAbelianContinuumRelErrorAt1eMinus4: maxAbelianErr,
    maxNonAbelianSlabRelError: maxNonAbelianErr,
    maxUnitarityError: maxUnitErr,
    maxDeterminantError: maxDetErr,
    maxSingleLinkStapleError: maxSingleStapleErr,
    maxColumnStapleError: maxColStapleErr,
    maxSingleLinkOrActionDrift,
    maxColumnOrActionDrift,
    maxGaugeInvarianceActionError,
    maxGaugeInvarianceObservableError,
    weakCouplingWarpedEquipartitionRatio,
    columnVsSingleLinkP4DiffZScore,
    columnVsSingleLinkP5DiffZScore,
  }
}

// =================================================================================================
// 6. TRAJECTORY RUNNER, SLICE-BY-SLICE ANALYSIS & 4D EFFECTIVE COULOMB POTENTIAL EXTRACTION
// =================================================================================================

export interface BlockedEstimate {
  readonly mean: number
  readonly standardError: number
}

export function computeBlockedEstimate(samples: readonly number[], blockCount = 10): BlockedEstimate {
  const n = samples.length
  if (n === 0) return { mean: 0, standardError: 0 }
  let sum = 0
  for (let i = 0; i < n; i += 1) sum += samples[i]!
  const mean = sum / n
  const effBlocks = Math.min(blockCount, n)
  if (effBlocks < 2) return { mean, standardError: 0 }
  const blockSize = Math.floor(n / effBlocks)
  const blockMeans: number[] = []
  for (let b = 0; b < effBlocks; b += 1) {
    let bSum = 0
    const start = b * blockSize
    const end = b === effBlocks - 1 ? n : start + blockSize
    for (let i = start; i < end; i += 1) bSum += samples[i]!
    blockMeans.push(bSum / (end - start))
  }
  let varSum = 0
  for (let b = 0; b < effBlocks; b += 1) {
    const d = blockMeans[b]! - mean
    varSum += d * d
  }
  return { mean, standardError: Math.sqrt(varSum / (effBlocks * (effBlocks - 1))) }
}

export interface StaticPotentialSummary {
  readonly maxDistance: number
  // V(R) = -ln(W_perp(R, T+1) / W_perp(R, T)) for T = 1 (and T = 2 when maxDistance >= 3)
  readonly vAtT1: readonly (BlockedEstimate | null)[]
  readonly vAtT2: readonly (BlockedEstimate | null)[]
  readonly creutzOrthogonal22: BlockedEstimate | null
  readonly creutzOrthogonal33: BlockedEstimate | null
  // 3-point Cornell fit on V(1), V(2), V(3) at T=1 (when maxDistance >= 3 and all 3 are above noise)
  readonly cornellSlopeSigmaA4Sq: number | null
  readonly cornellAlphaQq: number | null
  readonly cornellEffectiveG4Sq: number | null
  readonly potentialSlopeRatio23Over12: number | null // 1/3 for pure 1/R Coulomb, 1.0 for pure linear confinement
}

export interface SliceObservableSummary {
  readonly layerY: number
  readonly scaleFactorA: number
  readonly beta4D: number
  readonly plaquette4D: BlockedEstimate
  readonly susceptibilityP4: number
  readonly polyakov4DAbs: BlockedEstimate
  readonly effectiveG4SqFromPlaquette: number // (24/11) * (1 - <P_4(y)>)
  readonly effectiveLockedSlicesFromPlaquette: number // g5OverA5 / effectiveG4SqFromPlaquette
  readonly rhombicW11: BlockedEstimate
  readonly rhombicW12: BlockedEstimate
  readonly rhombicW22: BlockedEstimate
  readonly rhombicCreutz22: BlockedEstimate | null
  readonly rhombicStringTensionA4Sq: BlockedEstimate | null
  readonly orthogonalPotential: StaticPotentialSummary
}

export interface IntervalObservableSummary {
  readonly intervalY: number // connects slice y and y + 1
  readonly warpWeightA2: number
  readonly beta5D: number
  readonly plaquette5D: BlockedEstimate
  readonly susceptibilityP5: number
  readonly polyakovCrossCorrAdjacent: number // <Re(L(y) L(y+1)^*)> / sqrt(<|L(y)|^2><|L(y+1)|^2>)
}

export interface WarpedTrajectoryConfig {
  readonly label?: string
  readonly spec: LatticeGeometrySpec
  readonly g5Squared: number
  readonly anisotropyGamma: number
  readonly fixedEffectiveAlpha4: boolean
  readonly warpWeightScheme: WarpWeightScheme
  readonly warpOrientation: WarpOrientation
  readonly sliceWeightScheme: SliceWeightScheme
  readonly startConfiguration: StartConfiguration
  readonly thermalizationSweeps: number
  readonly measurementSweeps: number
  readonly overRelaxationPerHeatbath: number
  readonly wilsonMeasureStride: number
  readonly useColumnAcceleration: boolean
  readonly seed: number
}

export interface WarpedTrajectoryResult {
  readonly config: WarpedTrajectoryConfig
  readonly couplings: WarpedActionCouplings
  readonly elapsedSeconds: number
  readonly overallPlaquette4D: BlockedEstimate
  readonly overallPlaquette5D: BlockedEstimate
  readonly overallPolyakov4DAbs: BlockedEstimate
  readonly uvBulkPlaquette4D: BlockedEstimate
  readonly uvBulkPolyakov4DAbs: BlockedEstimate
  readonly irSlicePlaquette4D: BlockedEstimate
  readonly irSlicePolyakov4DAbs: BlockedEstimate
  readonly slices: readonly SliceObservableSummary[]
  readonly intervals: readonly IntervalObservableSummary[]
  readonly polyakovCrossCorrUv0ToPreIr: number
  readonly polyakovCrossCorrUv0ToIr: number
  readonly zeroModeUvBulkPotential: StaticPotentialSummary
  readonly zeroModeAllSlicesPotential: StaticPotentialSummary
  readonly firstHalfUvP4Mean: number
  readonly secondHalfUvP4Mean: number
  readonly firstHalfIrP4Mean: number
  readonly secondHalfIrP4Mean: number
}

function jackknifeDerivedRatio(
  seriesA: readonly number[],
  seriesB: readonly number[],
  seriesC: readonly number[] | null,
  fn: (mA: number, mB: number, mC: number) => number | null,
  blockCount = 10,
): BlockedEstimate | null {
  const n = seriesA.length
  if (n === 0) return null
  const estA = computeBlockedEstimate(seriesA, blockCount)
  const estB = computeBlockedEstimate(seriesB, blockCount)
  const estC = seriesC !== null ? computeBlockedEstimate(seriesC, blockCount) : null
  const fullVal = fn(estA.mean, estB.mean, estC !== null ? estC.mean : 0)
  if (fullVal === null || !Number.isFinite(fullVal)) return null

  const effBlocks = Math.min(blockCount, n)
  if (effBlocks < 2) return { mean: fullVal, standardError: 0 }
  const blockSize = Math.floor(n / effBlocks)
  let sumA = 0, sumB = 0, sumC = 0
  for (let i = 0; i < n; i += 1) {
    sumA += seriesA[i]!
    sumB += seriesB[i]!
    if (seriesC !== null) sumC += seriesC[i]!
  }

  const jkVals: number[] = []
  for (let b = 0; b < effBlocks; b += 1) {
    const start = b * blockSize
    const end = b === effBlocks - 1 ? n : start + blockSize
    const bLen = end - start
    const rem = n - bLen
    if (rem <= 0) continue
    let bA = 0, bB = 0, bC = 0
    for (let i = start; i < end; i += 1) {
      bA += seriesA[i]!
      bB += seriesB[i]!
      if (seriesC !== null) bC += seriesC[i]!
    }
    const v = fn((sumA - bA) / rem, (sumB - bB) / rem, seriesC !== null ? (sumC - bC) / rem : 0)
    if (v === null || !Number.isFinite(v)) return { mean: fullVal, standardError: 0 }
    jkVals.push(v)
  }
  const mJk = jkVals.reduce((acc, x) => acc + x, 0) / jkVals.length
  let varSum = 0
  for (const x of jkVals) {
    const d = x - mJk
    varSum += d * d
  }
  const se = Math.sqrt(((jkVals.length - 1) / jkVals.length) * varSum)
  return { mean: fullVal, standardError: se }
}

function summarizeOrthogonalPotential(
  grids: readonly OrthogonalWilsonGrid[],
): StaticPotentialSummary {
  const maxR = grids.length > 0 ? grids[0]!.maxDistance : 2
  const series = (r: number, t: number): number[] => grids.map((g) => g.loops[r - 1]![t - 1]!)
  const estMap: BlockedEstimate[][] = Array.from({ length: maxR }, (_, ri) =>
    Array.from({ length: maxR }, (__, ti) => computeBlockedEstimate(series(ri + 1, ti + 1), 10)),
  )

  const isAboveNoise = (r: number, t: number): boolean => {
    const e = estMap[r - 1]![t - 1]!
    return e.mean > 3 * e.standardError && e.mean > 1e-5
  }

  const vAtT1: (BlockedEstimate | null)[] = []
  const vAtT2: (BlockedEstimate | null)[] = []
  for (let r = 1; r <= maxR; r += 1) {
    if (maxR >= 2 && isAboveNoise(r, 1) && isAboveNoise(r, 2)) {
      vAtT1.push(
        jackknifeDerivedRatio(series(r, 1), series(r, 2), null, (w1, w2) =>
          w1 > 0 && w2 > 0 ? -Math.log(w2 / w1) : null,
        ),
      )
    } else {
      vAtT1.push(null)
    }
    if (maxR >= 3 && isAboveNoise(r, 2) && isAboveNoise(r, 3)) {
      vAtT2.push(
        jackknifeDerivedRatio(series(r, 2), series(r, 3), null, (w2, w3) =>
          w2 > 0 && w3 > 0 ? -Math.log(w3 / w2) : null,
        ),
      )
    } else {
      vAtT2.push(null)
    }
  }

  let creutzOrthogonal22: BlockedEstimate | null = null
  if (maxR >= 2 && isAboveNoise(1, 1) && isAboveNoise(1, 2) && isAboveNoise(2, 2)) {
    creutzOrthogonal22 = jackknifeDerivedRatio(
      series(1, 1),
      series(1, 2),
      series(2, 2),
      (w11, w12, w22) => {
        const arg = (w22 * w11) / (w12 * w12)
        return arg > 0 ? -Math.log(arg) : null
      },
    )
  }

  let creutzOrthogonal33: BlockedEstimate | null = null
  if (maxR >= 3 && isAboveNoise(2, 2) && isAboveNoise(2, 3) && isAboveNoise(3, 3)) {
    creutzOrthogonal33 = jackknifeDerivedRatio(
      series(2, 2),
      series(2, 3),
      series(3, 3),
      (w22, w23, w33) => {
        const arg = (w33 * w22) / (w23 * w23)
        return arg > 0 ? -Math.log(arg) : null
      },
    )
  }

  let cornellSlopeSigmaA4Sq: number | null = null
  let cornellAlphaQq: number | null = null
  let cornellEffectiveG4Sq: number | null = null
  let potentialSlopeRatio23Over12: number | null = null
  const vSource = maxR >= 3 && vAtT2[0] && vAtT2[1] && vAtT2[2] ? vAtT2 : vAtT1
  if (maxR >= 3 && vSource[0] && vSource[1] && vSource[2]) {
    const dv12 = vSource[1].mean - vSource[0].mean
    const dv23 = vSource[2].mean - vSource[1].mean
    if (Math.abs(dv12) > 1e-8) {
      potentialSlopeRatio23Over12 = dv23 / dv12
    }
    cornellSlopeSigmaA4Sq = 0.5 * (3 * dv23 - dv12)
    cornellAlphaQq = 3 * (dv12 - dv23)
    cornellEffectiveG4Sq = 3 * Math.PI * cornellAlphaQq // C_F = 4/3 => alpha_qq = (4/3) * g_4^2 / (4 pi) = g_4^2 / (3 pi)
  }

  return {
    maxDistance: maxR,
    vAtT1,
    vAtT2,
    creutzOrthogonal22,
    creutzOrthogonal33,
    cornellSlopeSigmaA4Sq,
    cornellAlphaQq,
    cornellEffectiveG4Sq,
    potentialSlopeRatio23Over12,
  }
}

export function runWarpedMonteCarloTrajectory(
  config: WarpedTrajectoryConfig,
  precomputedLattice?: WarpedLattice5D,
): WarpedTrajectoryResult {
  const t0 = performance.now()
  const wLat = precomputedLattice ?? buildWarpedLattice5D(config.spec)
  const base = wLat.base
  const L5 = config.spec.layers5D
  const nInt = L5 - 1

  const couplings = computeWarpedAds5Couplings({
    latticeKind: config.spec.latticeKind,
    layers5D: L5,
    g5Squared: config.g5Squared,
    anisotropyGamma: config.anisotropyGamma,
    fixedEffectiveAlpha4: config.fixedEffectiveAlpha4,
    warpWeightScheme: config.warpWeightScheme,
    warpOrientation: config.warpOrientation,
    sliceWeightScheme: config.sliceWeightScheme,
  })

  const rng = new SplitMix64Sequence(config.seed)
  const field = new WarpedSu3GaugeField5D(wLat)
  if (config.startConfiguration === 'cold') field.setColdStart()
  else field.setHotStart(rng)

  for (let sweep = 0; sweep < config.thermalizationSweeps; sweep += 1) {
    field.compoundSweep(
      couplings,
      rng,
      config.overRelaxationPerHeatbath,
      config.useColumnAcceleration,
    )
  }

  const overallP4Samples: number[] = []
  const overallP5Samples: number[] = []
  const overallPolySamples: number[] = []
  const uvBulkP4Samples: number[] = []
  const uvBulkPolySamples: number[] = []

  const sliceP4Samples: number[][] = Array.from({ length: L5 }, () => [])
  const slicePolyAbsSamples: number[][] = Array.from({ length: L5 }, () => [])
  const slicePolyReSamples: number[][] = Array.from({ length: L5 }, () => [])
  const slicePolyImSamples: number[][] = Array.from({ length: L5 }, () => [])
  const intervalP5Samples: number[][] = Array.from({ length: nInt }, () => [])

  const sliceR11Samples: number[][] = Array.from({ length: L5 }, () => [])
  const sliceR12Samples: number[][] = Array.from({ length: L5 }, () => [])
  const sliceR22Samples: number[][] = Array.from({ length: L5 }, () => [])
  const sliceOrthGrids: OrthogonalWilsonGrid[][] = Array.from({ length: L5 }, () => [])
  const zmUvBulkGrids: OrthogonalWilsonGrid[] = []
  const zmAllGrids: OrthogonalWilsonGrid[] = []

  const stride = Math.max(1, config.wilsonMeasureStride)
  const maxR = Math.min(3, Math.floor(config.spec.size4D / 2))

  for (let sweep = 0; sweep < config.measurementSweeps; sweep += 1) {
    field.compoundSweep(
      couplings,
      rng,
      config.overRelaxationPerHeatbath,
      config.useColumnAcceleration,
    )
    const m = field.measureSliceActionAndPlaquettes(couplings)
    const p = field.measureSlicePolyakovLoops()

    overallP4Samples.push(m.avgPlaquette4D)
    overallP5Samples.push(m.avgPlaquette5D)
    overallPolySamples.push(p.overallAbs)
    uvBulkPolySamples.push(p.uvBulkAbs)

    let uvP4Sum = 0
    for (let y = 0; y < L5; y += 1) {
      sliceP4Samples[y]!.push(m.slicePlaquette4D[y]!)
      slicePolyAbsSamples[y]!.push(p.sliceAbs[y]!)
      slicePolyReSamples[y]!.push(p.sliceComplexRe[y]!)
      slicePolyImSamples[y]!.push(p.sliceComplexIm[y]!)
      if (y < L5 - 1) uvP4Sum += m.slicePlaquette4D[y]!
    }
    uvBulkP4Samples.push(uvP4Sum / Math.max(1, L5 - 1))

    for (let y = 0; y < nInt; y += 1) {
      intervalP5Samples[y]!.push(m.intervalPlaquette5D[y]!)
    }

    if (sweep % stride === 0) {
      const w = field.measureSliceWilsonLoops(maxR)
      for (let y = 0; y < L5; y += 1) {
        sliceR11Samples[y]!.push(w.sliceRhombic11[y]!)
        sliceR12Samples[y]!.push(w.sliceRhombic12[y]!)
        sliceR22Samples[y]!.push(w.sliceRhombic22[y]!)
        sliceOrthGrids[y]!.push(w.sliceOrthogonal[y]!)
      }
      zmUvBulkGrids.push(w.zeroModeUvBulkOrthogonal)
      zmAllGrids.push(w.zeroModeAllSlicesOrthogonal)
    }
  }

  const plaqPerSliceCount = base.plaquettes4D.length / L5
  const rectPerIntervalCount = base.rectangles5D.length / Math.max(1, nInt)

  const crossCorr = (yA: number, yB: number): number => {
    const reA = slicePolyReSamples[yA]!
    const imA = slicePolyImSamples[yA]!
    const reB = slicePolyReSamples[yB]!
    const imB = slicePolyImSamples[yB]!
    let num = 0
    let normA = 0
    let normB = 0
    for (let i = 0; i < reA.length; i += 1) {
      const aR = reA[i]!, aI = imA[i]!
      const bR = reB[i]!, bI = imB[i]!
      num += aR * bR + aI * bI
      normA += aR * aR + aI * aI
      normB += bR * bR + bI * bI
    }
    const denom = Math.sqrt(normA * normB)
    return denom > 1e-18 ? num / denom : 0
  }

  const slices: SliceObservableSummary[] = []
  for (let y = 0; y < L5; y += 1) {
    const p4Est = computeBlockedEstimate(sliceP4Samples[y]!)
    const polyEst = computeBlockedEstimate(slicePolyAbsSamples[y]!)
    let varP4 = 0
    for (const v of sliceP4Samples[y]!) {
      const d = v - p4Est.mean
      varP4 += d * d
    }
    varP4 /= Math.max(1, sliceP4Samples[y]!.length)

    const w11Est = computeBlockedEstimate(sliceR11Samples[y]!)
    const w12Est = computeBlockedEstimate(sliceR12Samples[y]!)
    const w22Est = computeBlockedEstimate(sliceR22Samples[y]!)

    let rhombicCreutz22: BlockedEstimate | null = null
    let rhombicStringTensionA4Sq: BlockedEstimate | null = null
    if (
      w11Est.mean > 3 * w11Est.standardError &&
      w12Est.mean > 3 * w12Est.standardError &&
      w22Est.mean > 3 * w22Est.standardError &&
      w22Est.mean > 1e-5
    ) {
      rhombicCreutz22 = jackknifeDerivedRatio(
        sliceR11Samples[y]!,
        sliceR12Samples[y]!,
        sliceR22Samples[y]!,
        (a, b, c) => {
          const arg = (c * a) / (b * b)
          return arg > 0 ? -Math.log(arg) : null
        },
      )
      if (rhombicCreutz22 !== null) {
        rhombicStringTensionA4Sq = {
          mean: rhombicCreutz22.mean / base.wilsonUnitAreaPhys,
          standardError: rhombicCreutz22.standardError / base.wilsonUnitAreaPhys,
        }
      }
    }

    const effectiveG4SqFromPlaquette = (24 / 11) * (1 - p4Est.mean)
    const effectiveLockedSlicesFromPlaquette =
      effectiveG4SqFromPlaquette > 1e-12 ? couplings.g5SquaredOverA5 / effectiveG4SqFromPlaquette : 0

    slices.push({
      layerY: y,
      scaleFactorA: couplings.sliceScaleFactorA[y]!,
      beta4D: couplings.beta4DBySlice[y]!,
      plaquette4D: p4Est,
      susceptibilityP4: plaqPerSliceCount * varP4,
      polyakov4DAbs: polyEst,
      effectiveG4SqFromPlaquette,
      effectiveLockedSlicesFromPlaquette,
      rhombicW11: w11Est,
      rhombicW12: w12Est,
      rhombicW22: w22Est,
      rhombicCreutz22,
      rhombicStringTensionA4Sq,
      orthogonalPotential: summarizeOrthogonalPotential(sliceOrthGrids[y]!),
    })
  }

  const intervals: IntervalObservableSummary[] = []
  for (let y = 0; y < nInt; y += 1) {
    const p5Est = computeBlockedEstimate(intervalP5Samples[y]!)
    let varP5 = 0
    for (const v of intervalP5Samples[y]!) {
      const d = v - p5Est.mean
      varP5 += d * d
    }
    varP5 /= Math.max(1, intervalP5Samples[y]!.length)
    intervals.push({
      intervalY: y,
      warpWeightA2: couplings.intervalWarpWeightA2[y]!,
      beta5D: couplings.beta5DByInterval[y]!,
      plaquette5D: p5Est,
      susceptibilityP5: rectPerIntervalCount * varP5,
      polyakovCrossCorrAdjacent: crossCorr(y, y + 1),
    })
  }

  const halfMean = (arr: readonly number[]): [number, number] => {
    const h = Math.floor(arr.length / 2)
    let a = 0, b = 0
    for (let i = 0; i < h; i += 1) a += arr[i]!
    for (let i = h; i < arr.length; i += 1) b += arr[i]!
    return [h > 0 ? a / h : 0, arr.length > h ? b / (arr.length - h) : 0]
  }
  const [firstHalfUvP4Mean, secondHalfUvP4Mean] = halfMean(uvBulkP4Samples)
  const [firstHalfIrP4Mean, secondHalfIrP4Mean] = halfMean(sliceP4Samples[L5 - 1]!)

  return {
    config,
    couplings,
    elapsedSeconds: (performance.now() - t0) / 1000,
    overallPlaquette4D: computeBlockedEstimate(overallP4Samples),
    overallPlaquette5D: computeBlockedEstimate(overallP5Samples),
    overallPolyakov4DAbs: computeBlockedEstimate(overallPolySamples),
    uvBulkPlaquette4D: computeBlockedEstimate(uvBulkP4Samples),
    uvBulkPolyakov4DAbs: computeBlockedEstimate(uvBulkPolySamples),
    irSlicePlaquette4D: slices[L5 - 1]!.plaquette4D,
    irSlicePolyakov4DAbs: slices[L5 - 1]!.polyakov4DAbs,
    slices,
    intervals,
    polyakovCrossCorrUv0ToPreIr: crossCorr(0, Math.max(0, L5 - 2)),
    polyakovCrossCorrUv0ToIr: crossCorr(0, L5 - 1),
    zeroModeUvBulkPotential: summarizeOrthogonalPotential(zmUvBulkGrids),
    zeroModeAllSlicesPotential: summarizeOrthogonalPotential(zmAllGrids),
    firstHalfUvP4Mean,
    secondHalfUvP4Mean,
    firstHalfIrP4Mean,
    secondHalfIrP4Mean,
  }
}

export type WarpedSlabPhaseClass =
  | 'FULL_SLAB_COULOMB_DECONFINED'
  | 'UV_BULK_DECONFINED_IR_PARTIAL_LOCK'
  | 'UV_BULK_DECONFINED_IR_DECOUPLED_CONFINED'
  | 'METASTABLE_HYSTERESIS'
  | 'FULL_SLAB_CONFINED'

export interface WarpedHysteresisPairRow {
  readonly label: string
  readonly cold: WarpedTrajectoryResult
  readonly hot: WarpedTrajectoryResult
  readonly hysteresisGapUvBulkP4: number
  readonly hysteresisGapIrP4: number
  readonly hysteresisGapIrLinkP5: number
  readonly phaseClassification: WarpedSlabPhaseClass
}

export function classifyWarpedPair(
  label: string,
  cold: WarpedTrajectoryResult,
  hot: WarpedTrajectoryResult,
): WarpedHysteresisPairRow {
  const L5 = cold.config.spec.layers5D
  const gapUv = Math.abs(cold.uvBulkPlaquette4D.mean - hot.uvBulkPlaquette4D.mean)
  const gapIr = Math.abs(cold.irSlicePlaquette4D.mean - hot.irSlicePlaquette4D.mean)
  const gapIrP5 = Math.abs(
    cold.intervals[L5 - 2]!.plaquette5D.mean - hot.intervals[L5 - 2]!.plaquette5D.mean,
  )

  const uvP4Min = Math.min(cold.uvBulkPlaquette4D.mean, hot.uvBulkPlaquette4D.mean)
  const irP4Min = Math.min(cold.irSlicePlaquette4D.mean, hot.irSlicePlaquette4D.mean)
  const irLinkP5Min = Math.min(
    cold.intervals[L5 - 2]!.plaquette5D.mean,
    hot.intervals[L5 - 2]!.plaquette5D.mean,
  )
  const irCorrMin = Math.min(
    cold.intervals[L5 - 2]!.polyakovCrossCorrAdjacent,
    hot.intervals[L5 - 2]!.polyakovCrossCorrAdjacent,
  )
  const irSigmaCold = cold.slices[L5 - 1]!.rhombicStringTensionA4Sq
  const irSigmaHot = hot.slices[L5 - 1]!.rhombicStringTensionA4Sq
  const irLowStringTension =
    irSigmaCold !== null &&
    irSigmaHot !== null &&
    irSigmaCold.mean < 0.35 &&
    irSigmaHot.mean < 0.35

  let phaseClassification: WarpedSlabPhaseClass
  if (gapUv > 0.03 || gapIr > 0.03 || gapIrP5 > 0.035) {
    phaseClassification = 'METASTABLE_HYSTERESIS'
  } else if (uvP4Min > 0.48) {
    if (irP4Min > 0.38 && irLinkP5Min > 0.45 && irLowStringTension) {
      phaseClassification = 'FULL_SLAB_COULOMB_DECONFINED'
    } else if (irP4Min > 0.25 && irLinkP5Min > 0.25 && irCorrMin > 0.35) {
      phaseClassification = 'UV_BULK_DECONFINED_IR_PARTIAL_LOCK'
    } else {
      phaseClassification = 'UV_BULK_DECONFINED_IR_DECOUPLED_CONFINED'
    }
  } else {
    phaseClassification = 'FULL_SLAB_CONFINED'
  }

  return {
    label,
    cold,
    hot,
    hysteresisGapUvBulkP4: gapUv,
    hysteresisGapIrP4: gapIr,
    hysteresisGapIrLinkP5: gapIrP5,
    phaseClassification,
  }
}

// =================================================================================================
// 7. FAST LOCAL SANITY LAB RUNNER (< 15s ON LOCAL MACHINE, L = 4 x 5)
// =================================================================================================

export interface FastWarpedSanityReport {
  readonly verification: WarpedEngineVerificationAudit
  readonly warpedMidpointL4Phys: WarpedHysteresisPairRow
  readonly warpedCellIntegralL4Phys: WarpedHysteresisPairRow
  readonly warpedUvNormalizedControlL4Phys: WarpedHysteresisPairRow
}

export function runFastWarpedSanityLab(): FastWarpedSanityReport {
  const verification = runWarpedEngineVerificationAudit()
  const wLat5 = buildWarpedLattice5D({
    latticeKind: 'D4',
    size4D: 4,
    layers5D: 5,
    boundary5D: 'open',
  })

  const runPair = (
    label: string,
    scheme: WarpWeightScheme,
    orient: WarpOrientation,
    seedBase: number,
  ): WarpedHysteresisPairRow => {
    const baseCfg = {
      label,
      spec: wLat5.base.spec,
      g5Squared: PHYSICAL_UNIFICATION_G5_SQUARED,
      anisotropyGamma: 1.0,
      fixedEffectiveAlpha4: false,
      warpWeightScheme: scheme,
      warpOrientation: orient,
      sliceWeightScheme: 'uniform' as const,
      thermalizationSweeps: 12,
      measurementSweeps: 14,
      overRelaxationPerHeatbath: 2,
      wilsonMeasureStride: 4,
      useColumnAcceleration: true,
    }
    const cold = runWarpedMonteCarloTrajectory(
      { ...baseCfg, startConfiguration: 'cold', seed: seedBase },
      wLat5,
    )
    const hot = runWarpedMonteCarloTrajectory(
      { ...baseCfg, startConfiguration: 'hot', seed: seedBase + 10007 },
      wLat5,
    )
    return classifyWarpedPair(label, cold, hot)
  }

  const warpedMidpointL4Phys = runPair(
    'AdS5 D4x[0,5] IR-norm midpoint (g5=1.392, gam=1)',
    'midpoint',
    'ir_normalized',
    710001,
  )
  const warpedCellIntegralL4Phys = runPair(
    'AdS5 D4x[0,5] IR-norm cell-int (g5=1.392, gam=1)',
    'cell_integral',
    'ir_normalized',
    720001,
  )
  const warpedUvNormalizedControlL4Phys = runPair(
    'AdS5 D4x[0,5] UV-norm midpoint (g5=1.392, gam=1)',
    'midpoint',
    'uv_normalized',
    730001,
  )

  return {
    verification,
    warpedMidpointL4Phys,
    warpedCellIntegralL4Phys,
    warpedUvNormalizedControlL4Phys,
  }
}
