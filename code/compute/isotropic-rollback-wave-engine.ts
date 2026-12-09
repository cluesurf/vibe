// =================================================================================================
// ZERO-SNAPSHOT EXACT-ARITHMETIC D_4 ISOTROPIC ROLLBACK WAVE ENGINE
// =================================================================================================
//
// 100% bit-exact, zero-float integer lifting-Verlet reversible wave engine on:
//   - 4D D_4 24-neighbor checkerboard lattice (O(a^4) SO(4) rank-4 isotropic spherical 5-design)
//     vs matched 4D hypercubic Z^4 8-neighbor negative control (O(a^2) anisotropic)
//   - 3D D_4-projected 18-neighbor stencil (2*axial + 1*face-diag - 24*center, O(a^4))
//     vs matched 3D cubic Z^3 6-neighbor negative control (O(a^2))
//   - 2D D_4-projected 9-point Mehrstellen stencil (4*axial + 1*diag - 20*center, O(a^4))
//     vs matched 2D square Z^2 5-point negative control (O(a^2))
//
// Exact zero-snapshot reversibility via integer lifting-Verlet:
//   Forward step:  p' = p + F(q),  q' = q + p'     (F(q) = tdiv(num * L(q), den), 0 floats)
//   Backward step: q  = q' - p',   p  = p' - F(q)  (0 stored snapshots, 100% bit-exact inverse)
//
// Strictly deterministic (zero Math.random), zero external dependencies, strict TypeScript clean.
// Bit-for-bit identical 64-bit FNV-1a state checksums against the zero-dependency Rust crate
// `code/compute/physics/isotropic-rollback-wave-rust/`.
// =================================================================================================

export type LatticeKind = 'd4_4d' | 'z4_4d' | 'd4_3d' | 'z3_3d' | 'd4_2d' | 'z2_2d'

export interface Vec4Int {
  readonly x0: number
  readonly x1: number
  readonly x2: number
  readonly x3: number
}

/** Exact 24 root vectors of the 4D D_4 root system (matching Vibe.Geometry.d4Roots). */
export const D4_ROOTS_24: readonly (readonly [number, number, number, number])[] = [
  [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
  [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
  [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
  [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
  [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
]

/** Negative control: 8 nearest-neighbor unit vectors of hypercubic Z^4. */
export const Z4_ROOTS_8: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 0], [-1, 0, 0, 0],
  [0, 1, 0, 0], [0, -1, 0, 0],
  [0, 0, 1, 0], [0, 0, -1, 0],
  [0, 0, 0, 1], [0, 0, 0, -1],
]

/** Exact 3D slice (d_w = 0) of the 4D D_4 stencil: 6 axial (wt 2) + 12 face-diag (wt 1). */
export const D4_SLICE_3D_WEIGHTED: readonly (readonly [number, number, number, number])[] = [
  [2, 1, 0, 0], [2, -1, 0, 0],
  [2, 0, 1, 0], [2, 0, -1, 0],
  [2, 0, 0, 1], [2, 0, 0, -1],
  [1, 1, 1, 0], [1, 1, -1, 0], [1, -1, 1, 0], [1, -1, -1, 0],
  [1, 1, 0, 1], [1, 1, 0, -1], [1, -1, 0, 1], [1, -1, 0, -1],
  [1, 0, 1, 1], [1, 0, 1, -1], [1, 0, -1, 1], [1, 0, -1, -1],
]

/** Exact 2D slice (d_z = d_w = 0) of the 4D D_4 stencil: 4 axial (wt 4) + 4 diag (wt 1). */
export const D4_SLICE_2D_WEIGHTED: readonly (readonly [number, number, number])[] = [
  [4, 1, 0], [4, -1, 0],
  [4, 0, 1], [4, 0, -1],
  [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1],
]

export const DEFAULT_PULSE_AMPLITUDE = 1_000_000n
export const D4_FORCE_NUM = 1n
export const D4_FORCE_DEN = 32n
export const CUBIC_FORCE_NUM = 3n
export const CUBIC_FORCE_DEN = 16n

const FNV_OFFSET_BASIS_64 = 0xcbf29ce484222325n
const FNV_PRIME_64 = 0x100000001b3n
const MASK_64 = 0xffff_ffff_ffff_ffffn

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

function wrapMod(v: number, side: number): number {
  const r = v % side
  return r < 0 ? r + side : r
}

function wrappedDelta(coord: number, center: number, side: number): number {
  let d = coord - center
  const half = side >> 1
  if (d > half) d -= side
  if (d <= -half) d += side
  return d
}

/**
 * Exact 64-bit FNV-1a checksum over `(q[0..N], p[0..N])` using little-endian two's-complement
 * 64-bit integers. Bit-identical across TypeScript and Rust.
 */
export function fnv1a64WaveState(q: BigInt64Array, p: BigInt64Array): string {
  let h = FNV_OFFSET_BASIS_64
  const mixArr = (arr: BigInt64Array): void => {
    for (let i = 0; i < arr.length; i++) {
      let u = BigInt.asUintN(64, arr[i] ?? 0n)
      for (let b = 0; b < 8; b++) {
        const byte = u & 0xffn
        h = ((h ^ byte) * FNV_PRIME_64) & MASK_64
        u >>= 8n
      }
    }
  }
  mixArr(q)
  mixArr(p)
  return h.toString(16).padStart(16, '0')
}

export interface StencilMomentAudit {
  readonly d4RootCount: number
  readonly d4SecondMomentDiag: number
  readonly d4SecondMomentOff: number
  readonly d4FourthMomentAxial: number
  readonly d4FourthMomentMixed: number
  readonly d4IsotropicExact: boolean
  readonly d4Slice3DWeightSum: number
  readonly d4Slice3DIsotropicExact: boolean
  readonly d4Slice2DWeightSum: number
  readonly d4Slice2DIsotropicExact: boolean
  readonly z4RootCount: number
  readonly z4FourthMomentAxial: number
  readonly z4FourthMomentMixed: number
  readonly z4FailsIsotropy: boolean
}

export function auditD4FourthMomentIsotropy(corruptDropDiag = false): StencilMomentAudit {
  const roots = corruptDropDiag ? D4_ROOTS_24.slice(0, 20) : D4_ROOTS_24
  let m2Diag = 0
  let m2Off = 0
  let m4Axial = 0
  let m4Mixed = 0
  let all256Exact = true

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s2 = 0
      for (const r of roots) {
        s2 += at(r, i) * at(r, j)
      }
      if (i === 0 && j === 0) m2Diag = s2
      if (i === 0 && j === 1) m2Off = s2
      if (s2 !== (i === j ? 12 : 0)) all256Exact = false
    }
  }

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k < 4; k++) {
        for (let l = 0; l < 4; l++) {
          let s4 = 0
          for (const r of roots) {
            s4 += at(r, i) * at(r, j) * at(r, k) * at(r, l)
          }
          if (i === 0 && j === 0 && k === 0 && l === 0) m4Axial = s4
          if (i === 0 && j === 0 && k === 1 && l === 1) m4Mixed = s4
          const expected =
            4 *
            ((i === j ? 1 : 0) * (k === l ? 1 : 0) +
              (i === k ? 1 : 0) * (j === l ? 1 : 0) +
              (i === l ? 1 : 0) * (j === k ? 1 : 0))
          if (s4 !== expected) all256Exact = false
        }
      }
    }
  }

  let s3Weight = 0
  let s3Iso = true
  for (const v of D4_SLICE_3D_WEIGHTED) s3Weight += v[0]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (i === j) continue
      let a4 = 0
      let m4 = 0
      for (const v of D4_SLICE_3D_WEIGHTED) {
        const w = v[0]
        const vi = at(v, i + 1)
        const vj = at(v, j + 1)
        a4 += w * vi * vi * vi * vi
        m4 += w * vi * vi * vj * vj
      }
      if (a4 !== 12 || m4 !== 4 || a4 !== 3 * m4) s3Iso = false
    }
  }

  let s2Weight = 0
  let s2Iso = true
  for (const v of D4_SLICE_2D_WEIGHTED) s2Weight += v[0]
  {
    let a4 = 0
    let m4 = 0
    for (const v of D4_SLICE_2D_WEIGHTED) {
      const w = v[0]
      const vx = v[1]
      const vy = v[2]
      a4 += w * vx * vx * vx * vx
      m4 += w * vx * vx * vy * vy
    }
    if (a4 !== 12 || m4 !== 4 || a4 !== 3 * m4) s2Iso = false
  }

  let z4Axial = 0
  let z4Mixed = 0
  for (const r of Z4_ROOTS_8) {
    z4Axial += r[0] * r[0] * r[0] * r[0]
    z4Mixed += r[0] * r[0] * r[1] * r[1]
  }

  return {
    d4RootCount: roots.length,
    d4SecondMomentDiag: m2Diag,
    d4SecondMomentOff: m2Off,
    d4FourthMomentAxial: m4Axial,
    d4FourthMomentMixed: m4Mixed,
    d4IsotropicExact: all256Exact,
    d4Slice3DWeightSum: s3Weight,
    d4Slice3DIsotropicExact: s3Iso,
    d4Slice2DWeightSum: s2Weight,
    d4Slice2DIsotropicExact: s2Iso,
    z4RootCount: Z4_ROOTS_8.length,
    z4FourthMomentAxial: z4Axial,
    z4FourthMomentMixed: z4Mixed,
    z4FailsIsotropy: z4Axial !== 3 * z4Mixed,
  }
}

export interface DispersionSweepRow {
  readonly kMag: number
  readonly wavelengthCells: number
  readonly d4Anisotropy: number
  readonly z4Anisotropy: number
  readonly d4ToZ4Improvement: number
  readonly d4Slice3DAnisotropy: number
  readonly z3Anisotropy: number
  readonly d4Slice2DAnisotropy: number
  readonly z2Anisotropy: number
}

export interface DispersionAuditSummary {
  readonly rows: readonly DispersionSweepRow[]
  readonly d4SlopeOrder: number
  readonly z4SlopeOrder: number
  readonly d4Slice3DSlopeOrder: number
  readonly z3SlopeOrder: number
  readonly d4Slice2DSlopeOrder: number
  readonly z2SlopeOrder: number
}

function discretePhaseSpeed4D(kind: 'd4' | 'z4', k: readonly [number, number, number, number]): number {
  const kMag = Math.hypot(k[0], k[1], k[2], k[3])
  if (kMag === 0) return Math.sqrt(3 / 16)
  let negAlphaLambda = 0
  if (kind === 'd4') {
    let sum = 0
    for (const r of D4_ROOTS_24) {
      const dot = k[0] * r[0] + k[1] * r[1] + k[2] * r[2] + k[3] * r[3]
      sum += 1 - Math.cos(dot)
    }
    negAlphaLambda = sum / 32
  } else {
    let sum = 0
    for (const r of Z4_ROOTS_8) {
      const dot = k[0] * r[0] + k[1] * r[1] + k[2] * r[2] + k[3] * r[3]
      sum += 1 - Math.cos(dot)
    }
    negAlphaLambda = (3 * sum) / 16
  }
  const arg = Math.min(1, Math.sqrt(Math.max(0, negAlphaLambda)) / 2)
  const omega = 2 * Math.asin(arg)
  return omega / kMag
}

function discretePhaseSpeed3D(kind: 'd4_3d' | 'z3', k: readonly [number, number, number]): number {
  const kMag = Math.hypot(k[0], k[1], k[2])
  if (kMag === 0) return Math.sqrt(3 / 16)
  let negAlphaLambda = 0
  if (kind === 'd4_3d') {
    let sum = 0
    for (const v of D4_SLICE_3D_WEIGHTED) {
      const dot = k[0] * v[1] + k[1] * v[2] + k[2] * v[3]
      sum += v[0] * (1 - Math.cos(dot))
    }
    negAlphaLambda = sum / 32
  } else {
    const sum = 2 * (1 - Math.cos(k[0])) + 2 * (1 - Math.cos(k[1])) + 2 * (1 - Math.cos(k[2]))
    negAlphaLambda = (3 * sum) / 16
  }
  const arg = Math.min(1, Math.sqrt(Math.max(0, negAlphaLambda)) / 2)
  return (2 * Math.asin(arg)) / kMag
}

function discretePhaseSpeed2D(kind: 'd4_2d' | 'z2', k: readonly [number, number]): number {
  const kMag = Math.hypot(k[0], k[1])
  if (kMag === 0) return Math.sqrt(3 / 16)
  let negAlphaLambda = 0
  if (kind === 'd4_2d') {
    let sum = 0
    for (const v of D4_SLICE_2D_WEIGHTED) {
      const dot = k[0] * v[1] + k[1] * v[2]
      sum += v[0] * (1 - Math.cos(dot))
    }
    negAlphaLambda = sum / 32
  } else {
    const sum = 2 * (1 - Math.cos(k[0])) + 2 * (1 - Math.cos(k[1]))
    negAlphaLambda = (3 * sum) / 16
  }
  const arg = Math.min(1, Math.sqrt(Math.max(0, negAlphaLambda)) / 2)
  return (2 * Math.asin(arg)) / kMag
}

function spreadRatio(speeds: readonly number[]): number {
  let minV = Number.POSITIVE_INFINITY
  let maxV = Number.NEGATIVE_INFINITY
  let sum = 0
  for (const s of speeds) {
    if (s < minV) minV = s
    if (s > maxV) maxV = s
    sum += s
  }
  const mean = sum / speeds.length
  return mean > 0 ? (maxV - minV) / mean : 0
}

/**
 * Exact analytical Fourier dispersion anisotropy audit for leapfrog wave propagation
 * (`c^2 = 3/16` matched across all lattices), proving O(k^4 a^4) scaling for D_4 (and its
 * exact 3D/2D slices) against O(k^2 a^2) scaling for cubic Z^4 / Z^3 / Z^2.
 */
export function runDispersionAnisotropyAudit(): DispersionAuditSummary {
  const dirs4D: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [1 / Math.SQRT2, 1 / Math.SQRT2, 0, 0],
    [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3), 0],
    [0.5, 0.5, 0.5, 0.5],
    [2 / Math.sqrt(5), 1 / Math.sqrt(5), 0, 0],
  ]
  const dirs3D: readonly (readonly [number, number, number])[] = [
    [1, 0, 0],
    [1 / Math.SQRT2, 1 / Math.SQRT2, 0],
    [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)],
    [2 / Math.sqrt(5), 1 / Math.sqrt(5), 0],
  ]
  const dirs2D: readonly (readonly [number, number])[] = [
    [1, 0],
    [Math.cos(Math.PI / 8), Math.sin(Math.PI / 8)],
    [1 / Math.SQRT2, 1 / Math.SQRT2],
    [Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)],
  ]

  const ks = [Math.PI / 2, Math.PI / 4, Math.PI / 8, Math.PI / 16]
  const rows: DispersionSweepRow[] = []

  for (const kMag of ks) {
    const d4Speeds = dirs4D.map(d =>
      discretePhaseSpeed4D('d4', [d[0] * kMag, d[1] * kMag, d[2] * kMag, d[3] * kMag]),
    )
    const z4Speeds = dirs4D.map(d =>
      discretePhaseSpeed4D('z4', [d[0] * kMag, d[1] * kMag, d[2] * kMag, d[3] * kMag]),
    )
    const d43Speeds = dirs3D.map(d =>
      discretePhaseSpeed3D('d4_3d', [d[0] * kMag, d[1] * kMag, d[2] * kMag]),
    )
    const z3Speeds = dirs3D.map(d =>
      discretePhaseSpeed3D('z3', [d[0] * kMag, d[1] * kMag, d[2] * kMag]),
    )
    const d42Speeds = dirs2D.map(d => discretePhaseSpeed2D('d4_2d', [d[0] * kMag, d[1] * kMag]))
    const z2Speeds = dirs2D.map(d => discretePhaseSpeed2D('z2', [d[0] * kMag, d[1] * kMag]))

    const d4A = spreadRatio(d4Speeds)
    const z4A = spreadRatio(z4Speeds)
    rows.push({
      kMag,
      wavelengthCells: (2 * Math.PI) / kMag,
      d4Anisotropy: d4A,
      z4Anisotropy: z4A,
      d4ToZ4Improvement: d4A > 0 ? z4A / d4A : Number.POSITIVE_INFINITY,
      d4Slice3DAnisotropy: spreadRatio(d43Speeds),
      z3Anisotropy: spreadRatio(z3Speeds),
      d4Slice2DAnisotropy: spreadRatio(d42Speeds),
      z2Anisotropy: spreadRatio(z2Speeds),
    })
  }

  const rHi = at(rows, 2) // k = pi/8
  const rLo = at(rows, 3) // k = pi/16
  const slope = (a: number, b: number): number => Math.log2(a / b)

  return {
    rows,
    d4SlopeOrder: slope(rHi.d4Anisotropy, rLo.d4Anisotropy),
    z4SlopeOrder: slope(rHi.z4Anisotropy, rLo.z4Anisotropy),
    d4Slice3DSlopeOrder: slope(rHi.d4Slice3DAnisotropy, rLo.d4Slice3DAnisotropy),
    z3SlopeOrder: slope(rHi.z3Anisotropy, rLo.z3Anisotropy),
    d4Slice2DSlopeOrder: slope(rHi.d4Slice2DAnisotropy, rLo.d4Slice2DAnisotropy),
    z2SlopeOrder: slope(rHi.z2Anisotropy, rLo.z2Anisotropy),
  }
}

export interface WaveEngineOptions {
  readonly kind: LatticeKind
  readonly side: number
  readonly corruptRewindOrder?: boolean
  readonly corruptLossyShift?: boolean
  readonly corruptWrongForceSign?: boolean
  readonly corruptOmitInputOnRollback?: boolean
}

export interface RollbackAuditResult {
  readonly kind: LatticeKind
  readonly side: number
  readonly siteCount: number
  readonly forwardTicks: number
  readonly snapshotsStored: number
  readonly snapshotBytesSavedAt60Frames: number
  readonly initialDigestHex: string
  readonly forwardDigestHex: string
  readonly rewoundDigestHex: string
  readonly qMismatches: number
  readonly pMismatches: number
  readonly exactBitMatch: boolean
  readonly maxAbsQForward: string
  readonly maxAbsPForward: string
}

export interface NetcodeRollbackResult {
  readonly kind: LatticeKind
  readonly side: number
  readonly siteCount: number
  readonly tInject: number
  readonly lagTicks: number
  readonly tFinal: number
  readonly snapshotsStored: number
  readonly snapshotBytesSaved: number
  readonly authoritativeDigestHex: string
  readonly rolledBackDigestHex: string
  readonly unpatchedPredictedDigestHex: string
  readonly qMismatches: number
  readonly pMismatches: number
  readonly exactMatchWithAuthoritative: boolean
  readonly divergedFromUnpatched: boolean
}

export interface LiveWavefrontIsotropyResult {
  readonly side4D: number
  readonly ticks4D: number
  readonly d4OrbitPairRelDiff: number
  readonly z4OrbitPairRelDiff: number
  readonly d4NonOrbitPairRelDiff: number
  readonly z4NonOrbitPairRelDiff: number
  readonly side3D: number
  readonly ticks3D: number
  readonly d4Slice3DRelDiff: number
  readonly z3RelDiff: number
  readonly side2D: number
  readonly ticks2D: number
  readonly d4Slice2DRelDiff: number
  readonly z2RelDiff: number
}

/**
 * Exact zero-float integer lifting-Verlet wave engine on 4D D_4 / Z^4, 3D D_4-slice / Z^3,
 * and 2D D_4-slice / Z^2 periodic grids. Stores zero state snapshots while guaranteeing exact
 * bit-for-bit reversibility for arbitrary step counts.
 */
export class ExactIsotropicWaveEngine {
  readonly kind: LatticeKind
  readonly side: number
  readonly siteCount: number
  readonly q: BigInt64Array
  readonly p: BigInt64Array
  private readonly forceScratch: BigInt64Array
  private readonly neighborOffsets: Int32Array
  private readonly neighborWeights: BigInt64Array
  private readonly degree: number
  private readonly centerWeight: bigint
  private readonly forceNum: bigint
  private readonly forceDen: bigint
  private readonly coordToSite: Int32Array
  private readonly corruptRewindOrder: boolean
  private readonly corruptLossyShift: boolean
  private readonly corruptWrongForceSign: boolean
  tick = 0

  constructor(opts: WaveEngineOptions) {
    this.kind = opts.kind
    this.side = opts.side
    if (this.side < 4 || (this.kind === 'd4_4d' && this.side % 2 !== 0)) {
      throw new Error(`Invalid side ${this.side} for lattice ${this.kind}`)
    }
    this.corruptRewindOrder = opts.corruptRewindOrder ?? false
    this.corruptLossyShift = opts.corruptLossyShift ?? false
    this.corruptWrongForceSign = opts.corruptWrongForceSign ?? false

    const L = this.side

    if (this.kind === 'd4_4d') {
      const totalBox = L * L * L * L
      this.coordToSite = new Int32Array(totalBox)
      this.coordToSite.fill(-1)
      let idx = 0
      const coords: number[] = []
      for (let x0 = 0; x0 < L; x0++) {
        for (let x1 = 0; x1 < L; x1++) {
          for (let x2 = 0; x2 < L; x2++) {
            for (let x3 = 0; x3 < L; x3++) {
              if (((x0 + x1 + x2 + x3) & 1) === 0) {
                const flat = ((x0 * L + x1) * L + x2) * L + x3
                this.coordToSite[flat] = idx
                coords.push(x0, x1, x2, x3)
                idx++
              }
            }
          }
        }
      }
      this.siteCount = idx
      this.degree = 24
      this.centerWeight = 24n
      this.forceNum = D4_FORCE_NUM
      this.forceDen = D4_FORCE_DEN
      this.neighborWeights = new BigInt64Array(24)
      this.neighborWeights.fill(1n)
      this.neighborOffsets = new Int32Array(this.siteCount * 24)
      for (let s = 0; s < this.siteCount; s++) {
        const x0 = coords[s * 4] ?? 0
        const x1 = coords[s * 4 + 1] ?? 0
        const x2 = coords[s * 4 + 2] ?? 0
        const x3 = coords[s * 4 + 3] ?? 0
        for (let k = 0; k < 24; k++) {
          const r = at(D4_ROOTS_24, k)
          const n0 = wrapMod(x0 + r[0], L)
          const n1 = wrapMod(x1 + r[1], L)
          const n2 = wrapMod(x2 + r[2], L)
          const n3 = wrapMod(x3 + r[3], L)
          const flat = ((n0 * L + n1) * L + n2) * L + n3
          const nbr = this.coordToSite[flat] ?? -1
          if (nbr < 0) throw new Error('Internal D4 parity error')
          this.neighborOffsets[s * 24 + k] = nbr
        }
      }
    } else if (this.kind === 'z4_4d') {
      this.siteCount = L * L * L * L
      this.coordToSite = new Int32Array(0)
      this.degree = 8
      this.centerWeight = 8n
      this.forceNum = CUBIC_FORCE_NUM
      this.forceDen = CUBIC_FORCE_DEN
      this.neighborWeights = new BigInt64Array(8)
      this.neighborWeights.fill(1n)
      this.neighborOffsets = new Int32Array(this.siteCount * 8)
      let s = 0
      for (let x0 = 0; x0 < L; x0++) {
        for (let x1 = 0; x1 < L; x1++) {
          for (let x2 = 0; x2 < L; x2++) {
            for (let x3 = 0; x3 < L; x3++) {
              for (let k = 0; k < 8; k++) {
                const r = at(Z4_ROOTS_8, k)
                const n0 = wrapMod(x0 + r[0], L)
                const n1 = wrapMod(x1 + r[1], L)
                const n2 = wrapMod(x2 + r[2], L)
                const n3 = wrapMod(x3 + r[3], L)
                this.neighborOffsets[s * 8 + k] = ((n0 * L + n1) * L + n2) * L + n3
              }
              s++
            }
          }
        }
      }
    } else if (this.kind === 'd4_3d') {
      this.siteCount = L * L * L
      this.coordToSite = new Int32Array(0)
      this.degree = 18
      this.centerWeight = 24n
      this.forceNum = D4_FORCE_NUM
      this.forceDen = D4_FORCE_DEN
      this.neighborWeights = new BigInt64Array(18)
      for (let k = 0; k < 18; k++) {
        this.neighborWeights[k] = BigInt(at(D4_SLICE_3D_WEIGHTED, k)[0])
      }
      this.neighborOffsets = new Int32Array(this.siteCount * 18)
      let s = 0
      for (let x = 0; x < L; x++) {
        for (let y = 0; y < L; y++) {
          for (let z = 0; z < L; z++) {
            for (let k = 0; k < 18; k++) {
              const v = at(D4_SLICE_3D_WEIGHTED, k)
              const nx = wrapMod(x + v[1], L)
              const ny = wrapMod(y + v[2], L)
              const nz = wrapMod(z + v[3], L)
              this.neighborOffsets[s * 18 + k] = (nx * L + ny) * L + nz
            }
            s++
          }
        }
      }
    } else if (this.kind === 'z3_3d') {
      this.siteCount = L * L * L
      this.coordToSite = new Int32Array(0)
      this.degree = 6
      this.centerWeight = 6n
      this.forceNum = CUBIC_FORCE_NUM
      this.forceDen = CUBIC_FORCE_DEN
      this.neighborWeights = new BigInt64Array(6)
      this.neighborWeights.fill(1n)
      const dirs3: readonly (readonly [number, number, number])[] = [
        [1, 0, 0], [-1, 0, 0],
        [0, 1, 0], [0, -1, 0],
        [0, 0, 1], [0, 0, -1],
      ]
      this.neighborOffsets = new Int32Array(this.siteCount * 6)
      let s = 0
      for (let x = 0; x < L; x++) {
        for (let y = 0; y < L; y++) {
          for (let z = 0; z < L; z++) {
            for (let k = 0; k < 6; k++) {
              const d = at(dirs3, k)
              const nx = wrapMod(x + d[0], L)
              const ny = wrapMod(y + d[1], L)
              const nz = wrapMod(z + d[2], L)
              this.neighborOffsets[s * 6 + k] = (nx * L + ny) * L + nz
            }
            s++
          }
        }
      }
    } else if (this.kind === 'd4_2d') {
      this.siteCount = L * L
      this.coordToSite = new Int32Array(0)
      this.degree = 8
      this.centerWeight = 20n
      this.forceNum = D4_FORCE_NUM
      this.forceDen = D4_FORCE_DEN
      this.neighborWeights = new BigInt64Array(8)
      for (let k = 0; k < 8; k++) {
        this.neighborWeights[k] = BigInt(at(D4_SLICE_2D_WEIGHTED, k)[0])
      }
      this.neighborOffsets = new Int32Array(this.siteCount * 8)
      let s = 0
      for (let x = 0; x < L; x++) {
        for (let y = 0; y < L; y++) {
          for (let k = 0; k < 8; k++) {
            const v = at(D4_SLICE_2D_WEIGHTED, k)
            const nx = wrapMod(x + v[1], L)
            const ny = wrapMod(y + v[2], L)
            this.neighborOffsets[s * 8 + k] = nx * L + ny
          }
          s++
        }
      }
    } else {
      this.siteCount = L * L
      this.coordToSite = new Int32Array(0)
      this.degree = 4
      this.centerWeight = 4n
      this.forceNum = CUBIC_FORCE_NUM
      this.forceDen = CUBIC_FORCE_DEN
      this.neighborWeights = new BigInt64Array(4)
      this.neighborWeights.fill(1n)
      const dirs2: readonly (readonly [number, number])[] = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
      ]
      this.neighborOffsets = new Int32Array(this.siteCount * 4)
      let s = 0
      for (let x = 0; x < L; x++) {
        for (let y = 0; y < L; y++) {
          for (let k = 0; k < 4; k++) {
            const d = at(dirs2, k)
            const nx = wrapMod(x + d[0], L)
            const ny = wrapMod(y + d[1], L)
            this.neighborOffsets[s * 4 + k] = nx * L + ny
          }
          s++
        }
      }
    }

    this.q = new BigInt64Array(this.siteCount)
    this.p = new BigInt64Array(this.siteCount)
    this.forceScratch = new BigInt64Array(this.siteCount)
  }

  siteIndex4D(x0: number, x1: number, x2: number, x3: number): number {
    const L = this.side
    const w0 = wrapMod(x0, L)
    const w1 = wrapMod(x1, L)
    const w2 = wrapMod(x2, L)
    const w3 = wrapMod(x3, L)
    const flat = ((w0 * L + w1) * L + w2) * L + w3
    if (this.kind === 'd4_4d') {
      const idx = this.coordToSite[flat] ?? -1
      if (idx < 0) {
        throw new Error(`Point (${x0},${x1},${x2},${x3}) does not satisfy D_4 even parity`)
      }
      return idx
    }
    return flat
  }

  siteIndex3D(x: number, y: number, z: number): number {
    const L = this.side
    return (wrapMod(x, L) * L + wrapMod(y, L)) * L + wrapMod(z, L)
  }

  siteIndex2D(x: number, y: number): number {
    const L = this.side
    return wrapMod(x, L) * L + wrapMod(y, L)
  }

  /**
   * Deterministic zero-float exact integer Wendland-like cubic radial bump:
   * `q_0(r^2) = tdiv(amplitude * (rSqMax - r^2)^3, rSqMax^3)` for `r^2 < rSqMax`.
   */
  seedRadialBump(amplitude: bigint = DEFAULT_PULSE_AMPLITUDE, rSqMax?: number): void {
    this.q.fill(0n)
    this.p.fill(0n)
    this.tick = 0
    const L = this.side
    const c = L >> 1
    const radSq =
      rSqMax ?? (this.kind === 'd4_4d' || this.kind === 'z4_4d' ? 12 : this.kind === 'd4_3d' || this.kind === 'z3_3d' ? 16 : 20)
    const radSqBig = BigInt(radSq)
    const denom = radSqBig * radSqBig * radSqBig

    if (this.kind === 'd4_4d' || this.kind === 'z4_4d') {
      for (let x0 = 0; x0 < L; x0++) {
        const d0 = wrappedDelta(x0, c, L)
        for (let x1 = 0; x1 < L; x1++) {
          const d1 = wrappedDelta(x1, c, L)
          for (let x2 = 0; x2 < L; x2++) {
            const d2 = wrappedDelta(x2, c, L)
            for (let x3 = 0; x3 < L; x3++) {
              if (this.kind === 'd4_4d' && ((x0 + x1 + x2 + x3) & 1) !== 0) continue
              const d3 = wrappedDelta(x3, c, L)
              const rSq = d0 * d0 + d1 * d1 + d2 * d2 + d3 * d3
              if (rSq < radSq) {
                const rem = BigInt(radSq - rSq)
                const val = (amplitude * rem * rem * rem) / denom
                const idx = this.siteIndex4D(x0, x1, x2, x3)
                this.q[idx] = val
              }
            }
          }
        }
      }
    } else if (this.kind === 'd4_3d' || this.kind === 'z3_3d') {
      for (let x = 0; x < L; x++) {
        const dx = wrappedDelta(x, c, L)
        for (let y = 0; y < L; y++) {
          const dy = wrappedDelta(y, c, L)
          for (let z = 0; z < L; z++) {
            const dz = wrappedDelta(z, c, L)
            const rSq = dx * dx + dy * dy + dz * dz
            if (rSq < radSq) {
              const rem = BigInt(radSq - rSq)
              this.q[(x * L + y) * L + z] = (amplitude * rem * rem * rem) / denom
            }
          }
        }
      }
    } else {
      for (let x = 0; x < L; x++) {
        const dx = wrappedDelta(x, c, L)
        for (let y = 0; y < L; y++) {
          const dy = wrappedDelta(y, c, L)
          const rSq = dx * dx + dy * dy
          if (rSq < radSq) {
            const rem = BigInt(radSq - rSq)
            this.q[x * L + y] = (amplitude * rem * rem * rem) / denom
          }
        }
      }
    }
  }

  /** Additive reversible momentum impulse applied at a specific site index. */
  applyMomentumKick(siteIdx: number, deltaP: bigint): void {
    if (siteIdx < 0 || siteIdx >= this.siteCount) {
      throw new Error(`Invalid kick site index ${siteIdx}`)
    }
    this.p[siteIdx] = (this.p[siteIdx] ?? 0n) + deltaP
  }

  private computeForces(): void {
    const N = this.siteCount
    const deg = this.degree
    const q = this.q
    const nbrs = this.neighborOffsets
    const wts = this.neighborWeights
    const cw = this.centerWeight
    const fNum = this.forceNum
    const fDen = this.forceDen
    const out = this.forceScratch

    if (deg === 24 || deg === 8 || deg === 6 || deg === 4) {
      const uniform = this.kind !== 'd4_2d'
      if (uniform) {
        for (let i = 0; i < N; i++) {
          const base = i * deg
          let acc = 0n
          for (let k = 0; k < deg; k++) {
            acc += q[nbrs[base + k] ?? 0] ?? 0n
          }
          const lap = acc - cw * (q[i] ?? 0n)
          out[i] = (fNum * lap) / fDen
        }
        return
      }
    }

    for (let i = 0; i < N; i++) {
      const base = i * deg
      let acc = 0n
      for (let k = 0; k < deg; k++) {
        acc += (wts[k] ?? 1n) * (q[nbrs[base + k] ?? 0] ?? 0n)
      }
      const lap = acc - cw * (q[i] ?? 0n)
      out[i] = (fNum * lap) / fDen
    }
  }

  /** Forward lifting-Verlet step: `p' = p + F(q)`, `q' = q + p'`. Zero floats, zero snapshots. */
  stepOne(): void {
    this.computeForces()
    const N = this.siteCount
    const q = this.q
    const p = this.p
    const f = this.forceScratch
    if (this.corruptLossyShift) {
      for (let i = 0; i < N; i++) {
        const pi = (p[i] ?? 0n) + (f[i] ?? 0n)
        const qi = ((q[i] ?? 0n) + pi) >> 1n
        p[i] = pi
        q[i] = qi
      }
      this.tick++
      return
    }
    const sign = this.corruptWrongForceSign ? -1n : 1n
    for (let i = 0; i < N; i++) {
      const pi = (p[i] ?? 0n) + sign * (f[i] ?? 0n)
      p[i] = pi
      q[i] = (q[i] ?? 0n) + pi
    }
    this.tick++
  }

  /** Zero-snapshot exact backward lifting-Verlet step: `q = q' - p'`, `p = p' - F(q)`. */
  rewindOne(): void {
    const N = this.siteCount
    const q = this.q
    const p = this.p
    const f = this.forceScratch

    if (this.corruptRewindOrder) {
      // Mutant: compute F(q') BEFORE recovering q = q' - p' (breaks symplectic lifting inverse!)
      this.computeForces()
      for (let i = 0; i < N; i++) {
        const pi = p[i] ?? 0n
        q[i] = (q[i] ?? 0n) - pi
        p[i] = pi - (f[i] ?? 0n)
      }
      this.tick--
      return
    }

    if (this.corruptLossyShift) {
      for (let i = 0; i < N; i++) {
        const pi = p[i] ?? 0n
        q[i] = ((q[i] ?? 0n) << 1n) - pi
      }
      this.computeForces()
      for (let i = 0; i < N; i++) {
        p[i] = (p[i] ?? 0n) - (f[i] ?? 0n)
      }
      this.tick--
      return
    }

    for (let i = 0; i < N; i++) {
      q[i] = (q[i] ?? 0n) - (p[i] ?? 0n)
    }
    this.computeForces()
    for (let i = 0; i < N; i++) {
      p[i] = (p[i] ?? 0n) - (f[i] ?? 0n)
    }
    this.tick--
  }

  stepN(ticks: number): void {
    for (let t = 0; t < ticks; t++) this.stepOne()
  }

  rewindN(ticks: number): void {
    for (let t = 0; t < ticks; t++) this.rewindOne()
  }

  digestHex(): string {
    return fnv1a64WaveState(this.q, this.p)
  }

  maxAbsQ(): bigint {
    let m = 0n
    for (let i = 0; i < this.siteCount; i++) {
      const v = this.q[i] ?? 0n
      const av = v < 0n ? -v : v
      if (av > m) m = av
    }
    return m
  }

  maxAbsP(): bigint {
    let m = 0n
    for (let i = 0; i < this.siteCount; i++) {
      const v = this.p[i] ?? 0n
      const av = v < 0n ? -v : v
      if (av > m) m = av
    }
    return m
  }

  cloneBuffers(): { readonly q: BigInt64Array; readonly p: BigInt64Array } {
    return { q: new BigInt64Array(this.q), p: new BigInt64Array(this.p) }
  }
}

export function countStateMismatches(
  qA: BigInt64Array,
  pA: BigInt64Array,
  qB: BigInt64Array,
  pB: BigInt64Array,
): { readonly qMismatches: number; readonly pMismatches: number } {
  if (qA.length !== qB.length || pA.length !== pB.length) {
    throw new Error('Buffer length mismatch in countStateMismatches')
  }
  let qMismatches = 0
  let pMismatches = 0
  for (let i = 0; i < qA.length; i++) {
    if (qA[i] !== qB[i]) qMismatches++
    if (pA[i] !== pB[i]) pMismatches++
  }
  return { qMismatches, pMismatches }
}

/** Runs a complete T-forward + T-backward zero-snapshot rollback exactness audit. */
export function runZeroSnapshotRollbackAudit(
  kind: LatticeKind,
  side: number,
  forwardTicks: number,
  opts?: Omit<WaveEngineOptions, 'kind' | 'side'>,
): RollbackAuditResult {
  const eng = new ExactIsotropicWaveEngine({ kind, side, ...opts })
  eng.seedRadialBump()
  const initCopy = eng.cloneBuffers()
  const initialDigestHex = eng.digestHex()

  eng.stepN(forwardTicks)
  const forwardDigestHex = eng.digestHex()
  const maxAbsQForward = eng.maxAbsQ().toString()
  const maxAbsPForward = eng.maxAbsP().toString()

  eng.rewindN(forwardTicks)
  const rewoundDigestHex = eng.digestHex()
  const { qMismatches, pMismatches } = countStateMismatches(
    eng.q,
    eng.p,
    initCopy.q,
    initCopy.p,
  )

  return {
    kind,
    side,
    siteCount: eng.siteCount,
    forwardTicks,
    snapshotsStored: 0,
    snapshotBytesSavedAt60Frames: 60 * 2 * eng.siteCount * 8,
    initialDigestHex,
    forwardDigestHex,
    rewoundDigestHex,
    qMismatches,
    pMismatches,
    exactBitMatch:
      qMismatches === 0 && pMismatches === 0 && rewoundDigestHex === initialDigestHex,
    maxAbsQForward,
    maxAbsPForward,
  }
}

/**
 * Runs a multiplayer rollback-netcode benchmark:
 * Client predicts to `tFinal = tInject + lagTicks` with 0 snapshots, receives a late remote
 * impulse at `tInject`, rewinds `lagTicks` with 0 snapshots, applies the impulse, and steps
 * `lagTicks` forward, checking bit-exact equality against an authoritative timeline.
 */
export function runMultiplayerRollbackNetcodeAudit(
  kind: LatticeKind,
  side: number,
  tInject: number,
  lagTicks: number,
  opts?: Omit<WaveEngineOptions, 'kind' | 'side'>,
): NetcodeRollbackResult {
  const c = side >> 1
  const kickDelta = 500_000n

  const pickKickIdx = (eng: ExactIsotropicWaveEngine): number => {
    if (kind === 'd4_4d') return eng.siteIndex4D(c + 2, c, c, c)
    if (kind === 'z4_4d') return eng.siteIndex4D(c + 2, c, c, c)
    if (kind === 'd4_3d' || kind === 'z3_3d') return eng.siteIndex3D(c + 2, c + 1, c)
    return eng.siteIndex2D(c + 4, c + 3)
  }

  // Authoritative timeline (receives input on time at tInject)
  const auth = new ExactIsotropicWaveEngine({ kind, side })
  auth.seedRadialBump()
  auth.stepN(tInject)
  auth.applyMomentumKick(pickKickIdx(auth), kickDelta)
  auth.stepN(lagTicks)
  const authoritativeDigestHex = auth.digestHex()

  // Speculative client timeline (predicts through tFinal with 0 snapshots, then rewinds lagTicks)
  const client = new ExactIsotropicWaveEngine({ kind, side, ...opts })
  client.seedRadialBump()
  client.stepN(tInject + lagTicks)
  const unpatchedPredictedDigestHex = client.digestHex()

  client.rewindN(lagTicks)
  if (!opts?.corruptOmitInputOnRollback) {
    client.applyMomentumKick(pickKickIdx(client), kickDelta)
  }
  client.stepN(lagTicks)
  const rolledBackDigestHex = client.digestHex()

  const { qMismatches, pMismatches } = countStateMismatches(
    client.q,
    client.p,
    auth.q,
    auth.p,
  )

  return {
    kind,
    side,
    siteCount: client.siteCount,
    tInject,
    lagTicks,
    tFinal: tInject + lagTicks,
    snapshotsStored: 0,
    snapshotBytesSaved: lagTicks * 2 * client.siteCount * 8,
    authoritativeDigestHex,
    rolledBackDigestHex,
    unpatchedPredictedDigestHex,
    qMismatches,
    pMismatches,
    exactMatchWithAuthoritative:
      qMismatches === 0 &&
      pMismatches === 0 &&
      rolledBackDigestHex === authoritativeDigestHex,
    divergedFromUnpatched: rolledBackDigestHex !== unpatchedPredictedDigestHex,
  }
}

/**
 * Live time-domain equal-radius wavefront isotropy comparison across 4D (D_4 vs Z^4),
 * 3D (D_4-slice vs Z^3), and 2D (D_4-slice vs Z^2) using pure integer radial bumps.
 */
export function runLiveWavefrontIsotropyAudit(
  side4D = 12,
  ticks4D = 10,
  side3D = 24,
  ticks3D = 14,
  side2D = 64,
  ticks2D = 28,
): LiveWavefrontIsotropyResult {
  const c4 = side4D >> 1
  const d4 = new ExactIsotropicWaveEngine({ kind: 'd4_4d', side: side4D })
  const z4 = new ExactIsotropicWaveEngine({ kind: 'z4_4d', side: side4D })
  d4.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 10)
  z4.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 10)
  d4.stepN(ticks4D)
  z4.stepN(ticks4D)

  const relDiff = (a: bigint, b: bigint, scale: bigint): number => {
    const diff = a >= b ? a - b : b - a
    const denom = scale > 0n ? scale : 1n
    return Number(diff) / Number(denom)
  }

  // Exact equal Euclidean norm r = 4 (r^2 = 16): (4,0,0,0) vs (2,2,2,2) [W(F_4) orbit on D_4!]
  const d4OrbA = d4.q[d4.siteIndex4D(c4 + 4, c4, c4, c4)] ?? 0n
  const d4OrbB = d4.q[d4.siteIndex4D(c4 + 2, c4 + 2, c4 + 2, c4 + 2)] ?? 0n
  const z4OrbA = z4.q[z4.siteIndex4D(c4 + 4, c4, c4, c4)] ?? 0n
  const z4OrbB = z4.q[z4.siteIndex4D(c4 + 2, c4 + 2, c4 + 2, c4 + 2)] ?? 0n

  // Non-W(F_4)-orbit exact equal Euclidean norm r^2 = 20: (4,2,0,0) vs (3,3,1,1)
  const d4NonA = d4.q[d4.siteIndex4D(c4 + 4, c4 + 2, c4, c4)] ?? 0n
  const d4NonB = d4.q[d4.siteIndex4D(c4 + 3, c4 + 3, c4 + 1, c4 + 1)] ?? 0n
  const z4NonA = z4.q[z4.siteIndex4D(c4 + 4, c4 + 2, c4, c4)] ?? 0n
  const z4NonB = z4.q[z4.siteIndex4D(c4 + 3, c4 + 3, c4 + 1, c4 + 1)] ?? 0n

  const scale4D = d4.maxAbsQ() > 0n ? d4.maxAbsQ() : 1n
  const scale4Z = z4.maxAbsQ() > 0n ? z4.maxAbsQ() : 1n

  // 3D equal Euclidean norm r = 6 (r^2 = 36): (6,0,0) vs (4,4,2)
  const c3 = side3D >> 1
  const d3 = new ExactIsotropicWaveEngine({ kind: 'd4_3d', side: side3D })
  const z3 = new ExactIsotropicWaveEngine({ kind: 'z3_3d', side: side3D })
  d3.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 12)
  z3.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 12)
  d3.stepN(ticks3D)
  z3.stepN(ticks3D)

  const d3A = d3.q[d3.siteIndex3D(c3 + 6, c3, c3)] ?? 0n
  const d3B = d3.q[d3.siteIndex3D(c3 + 4, c3 + 4, c3 + 2)] ?? 0n
  const z3A = z3.q[z3.siteIndex3D(c3 + 6, c3, c3)] ?? 0n
  const z3B = z3.q[z3.siteIndex3D(c3 + 4, c3 + 4, c3 + 2)] ?? 0n

  // 2D equal Euclidean norm r = 10 (r^2 = 100): (10,0) vs (8,6)
  const c2 = side2D >> 1
  const d2 = new ExactIsotropicWaveEngine({ kind: 'd4_2d', side: side2D })
  const z2 = new ExactIsotropicWaveEngine({ kind: 'z2_2d', side: side2D })
  d2.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 16)
  z2.seedRadialBump(DEFAULT_PULSE_AMPLITUDE, 16)
  d2.stepN(ticks2D)
  z2.stepN(ticks2D)

  const d2A = d2.q[d2.siteIndex2D(c2 + 10, c2)] ?? 0n
  const d2B = d2.q[d2.siteIndex2D(c2 + 8, c2 + 6)] ?? 0n
  const z2A = z2.q[z2.siteIndex2D(c2 + 10, c2)] ?? 0n
  const z2B = z2.q[z2.siteIndex2D(c2 + 8, c2 + 6)] ?? 0n

  return {
    side4D,
    ticks4D,
    d4OrbitPairRelDiff: relDiff(d4OrbA, d4OrbB, scale4D),
    z4OrbitPairRelDiff: relDiff(z4OrbA, z4OrbB, scale4Z),
    d4NonOrbitPairRelDiff: relDiff(d4NonA, d4NonB, scale4D),
    z4NonOrbitPairRelDiff: relDiff(z4NonA, z4NonB, scale4Z),
    side3D,
    ticks3D,
    d4Slice3DRelDiff: relDiff(d3A, d3B, d3.maxAbsQ()),
    z3RelDiff: relDiff(z3A, z3B, z3.maxAbsQ()),
    side2D,
    ticks2D,
    d4Slice2DRelDiff: relDiff(d2A, d2B, d2.maxAbsQ()),
    z2RelDiff: relDiff(z2A, z2B, z2.maxAbsQ()),
  }
}

/** Naive IEEE-754 float32 non-lifting negative control demonstrating rollback drift. */
export function runFloat32LossyControl(side = 32, ticks = 200): {
  readonly side: number
  readonly ticks: number
  readonly maxAbsErrorAfterRewind: number
  readonly driftedSites: number
  readonly exactMatch: boolean
} {
  const N = side * side
  const q0 = new Float32Array(N)
  const q = new Float32Array(N)
  const p = new Float32Array(N)
  const f = new Float32Array(N)
  const c = side >> 1
  for (let x = 0; x < side; x++) {
    const dx = wrappedDelta(x, c, side)
    for (let y = 0; y < side; y++) {
      const dy = wrappedDelta(y, c, side)
      const rSq = dx * dx + dy * dy
      if (rSq < 20) {
        const rem = 20 - rSq
        const v = Math.fround((1_000_000 * rem * rem * rem) / 8000)
        q0[x * side + y] = v
        q[x * side + y] = v
      }
    }
  }
  const calcForce = (): void => {
    for (let x = 0; x < side; x++) {
      const xp = (x + 1) % side
      const xm = (x + side - 1) % side
      for (let y = 0; y < side; y++) {
        const yp = (y + 1) % side
        const ym = (y + side - 1) % side
        const i = x * side + y
        const axial =
          (q[xp * side + y] ?? 0) +
          (q[xm * side + y] ?? 0) +
          (q[x * side + yp] ?? 0) +
          (q[x * side + ym] ?? 0)
        const diag =
          (q[xp * side + yp] ?? 0) +
          (q[xp * side + ym] ?? 0) +
          (q[xm * side + yp] ?? 0) +
          (q[xm * side + ym] ?? 0)
        f[i] = Math.fround((4 * axial + diag - 20 * (q[i] ?? 0)) / 32)
      }
    }
  }
  for (let t = 0; t < ticks; t++) {
    calcForce()
    for (let i = 0; i < N; i++) {
      p[i] = Math.fround((p[i] ?? 0) + (f[i] ?? 0))
      q[i] = Math.fround((q[i] ?? 0) + (p[i] ?? 0))
    }
  }
  for (let t = 0; t < ticks; t++) {
    for (let i = 0; i < N; i++) {
      q[i] = Math.fround((q[i] ?? 0) - (p[i] ?? 0))
    }
    calcForce()
    for (let i = 0; i < N; i++) {
      p[i] = Math.fround((p[i] ?? 0) - (f[i] ?? 0))
    }
  }
  let maxErr = 0
  let drifted = 0
  for (let i = 0; i < N; i++) {
    const err = Math.abs((q[i] ?? 0) - (q0[i] ?? 0))
    if (err > 0) drifted++
    if (err > maxErr) maxErr = err
  }
  return {
    side,
    ticks,
    maxAbsErrorAfterRewind: maxErr,
    driftedSites: drifted,
    exactMatch: drifted === 0,
  }
}
