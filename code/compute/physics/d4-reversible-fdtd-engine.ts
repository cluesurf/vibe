// Independent pure-TypeScript mirror for the standalone 3D D_4 Zero-Snapshot Reversible
// FDTD Engine (Heterogeneous Media, Symplectic Energy + CFL, Sponge/CPML, and Exact RTM).
//
// Zero external dependencies, zero Math.random, strictly deterministic.

// =================================================================================================
// PAYLOAD TYPES (MATCHING RUST JSON SCHEMA)
// =================================================================================================

export interface Dispersion3DRowJson {
  wavelength_cells: number
  k_mag: number
  d4_v_100: number
  d4_v_110: number
  d4_v_111: number
  z3_v_100: number
  z3_v_110: number
  z3_v_111: number
  d4_anisotropy: number
  z3_anisotropy: number
  improvement_factor: number
}

export interface Dispersion3DSweepJson {
  c2_dt2: number
  d4_cfl_c2_dt2_limit: number
  z3_cfl_c2_dt2_limit: number
  cfl_c2_dt2_gain_ratio: number
  d4_slope_order: number
  z3_slope_order: number
  rows: Dispersion3DRowJson[]
}

export interface LiveWavefront3DBenchJson {
  side: number
  site_count: number
  ticks: number
  probe_radius: number
  d4_equal_radius_rel_diff: number
  z3_equal_radius_rel_diff: number
  isotropy_improvement_ratio: number
  d4_m_site_steps_per_sec: number
  z3_m_site_steps_per_sec: number
  d4_initial_digest_hex: string
  d4_forward_digest_hex: string
  d4_rewound_digest_hex: string
  d4_rewind_q_mismatches: number
  d4_rewind_p_mismatches: number
  d4_exact_bit_match: boolean
  wall_ms: number
}

export interface RtmBenchmarkResultJson {
  side: number
  site_count: number
  ticks: number
  z_source: number
  z_receiver: number
  z_scatter_true: number
  z_interface: number
  z_peak_localized: number
  depth_localization_error_cells: number
  peak_image_abs: number
  background_median_abs: number
  peak_to_background_ratio: number
  source_rewind_q_mismatches: number
  source_rewind_p_mismatches: number
  source_initial_digest_hex: string
  source_terminal_digest_hex: string
  source_rewound_digest_hex: string
  source_exact_bit_match: boolean
  rtm_image_max_abs_diff_vs_stored: number
  rtm_image_mismatched_voxels: number
  rtm_image_rewind_digest_hex: string
  rtm_image_stored_digest_hex: string
  rtm_exact_image_parity: boolean
  forward_snapshots_stored_rewind: number
  forward_snapshot_bytes_rewind: number
  forward_snapshot_bytes_conventional: number
  extrapolated_512cube_4000step_tb_saved: number
  wall_ms: number
}

export interface CrossLanguageParityRowJson {
  side: number
  ticks: number
  z_interface: number
  d4_initial_digest_hex: string
  d4_forward_digest_hex: string
  d4_rewound_digest_hex: string
  d4_exact_bit_match: boolean
  z3_initial_digest_hex: string
  z3_forward_digest_hex: string
  z3_rewound_digest_hex: string
  z3_exact_bit_match: boolean
}

export interface SymplecticEnergyAuditJson {
  side: number
  ticks: number
  stable_c2_dt2_max: number
  stable_lambda_max_bound: number
  stable_energy_initial: number
  stable_energy_final: number
  stable_max_rel_drift: number
  stable_energy_positive_all_steps: boolean
  unstable_c2_dt2_max: number
  unstable_lambda_max_exceeds_4: boolean
  unstable_max_abs_q_growth: number
  unstable_blew_up: boolean
}

export interface SpongeBoundaryAuditJson {
  side: number
  margin: number
  ticks: number
  reflective_final_energy: number
  sponge_final_energy: number
  energy_absorption_fraction: number
  sponge_rewind_rel_l2_error: number
  sponge_breaks_zero_snapshot_reversibility: boolean
  boundary_strip_bytes_ratio_vs_volume: number
}

export interface Float32Control3DJson {
  side: number
  site_count: number
  ticks: number
  max_abs_error_after_rewind: number
  drifted_sites: number
  drifted_fraction: number
  exact_match: boolean
}

export interface TierCHonestyJson {
  exact_interior_reversibility_proved_in_lean: boolean
  zero_snapshot_rtm_parity_verified: boolean
  absorbing_cpml_breaks_strict_zero_snapshot_reversibility: boolean
  absorbing_boundary_requires_surface_strip_storage: boolean
  full_3d_elastic_nonlinear_anisotropic_crust_modeled: boolean
}

export interface D4ReversibleFdtdPayload {
  module: string
  mode: string
  wall_ms: number
  pillar1_3d_dispersion_and_isotropy: {
    dispersion_3d: Dispersion3DSweepJson
    live_wavefront_3d: LiveWavefront3DBenchJson
  }
  pillar2_zero_snapshot_heterogeneous_rtm: {
    rtm_3d: RtmBenchmarkResultJson
    cross_language_parity: CrossLanguageParityRowJson
  }
  pillar3_energy_sponge_and_controls: {
    symplectic_energy: SymplecticEnergyAuditJson
    sponge_boundary: SpongeBoundaryAuditJson
    float32_control: Float32Control3DJson
  }
  tier_c_honesty: TierCHonestyJson
}

// =================================================================================================
// CONSTANTS & STENCIL DEFINITIONS
// =================================================================================================

export type StencilEntry3D = readonly [number, number, number, number]

export const D4_18_STENCIL_TS: readonly StencilEntry3D[] = [
  [1, 0, 0, 2],
  [-1, 0, 0, 2],
  [0, 1, 0, 2],
  [0, -1, 0, 2],
  [0, 0, 1, 2],
  [0, 0, -1, 2],
  [1, 1, 0, 1],
  [1, -1, 0, 1],
  [-1, 1, 0, 1],
  [-1, -1, 0, 1],
  [1, 0, 1, 1],
  [1, 0, -1, 1],
  [-1, 0, 1, 1],
  [-1, 0, -1, 1],
  [0, 1, 1, 1],
  [0, 1, -1, 1],
  [0, -1, 1, 1],
  [0, -1, -1, 1],
]

export const Z3_6_STENCIL_TS: readonly StencilEntry3D[] = [
  [1, 0, 0, 1],
  [-1, 0, 0, 1],
  [0, 1, 0, 1],
  [0, -1, 0, 1],
  [0, 0, 1, 1],
  [0, 0, -1, 1],
]

export const C2_SCALE_DEN_TS = 256n
const FNV_OFFSET_64 = 0xcbf29ce484222325n
const FNV_PRIME_64 = 0x100000001b3n
const MASK_64 = 0xffffffffffffffffn

function idx3(x: number, y: number, z: number, side: number): number {
  return (x * side + y) * side + z
}

function wrappedDelta(coord: number, center: number, side: number): number {
  let d = coord - center
  const half = Math.floor(side / 2)
  if (d > half) d -= side
  if (d <= -half) d += side
  return d
}

export function fnv1a64BigIntPairTs(q: readonly bigint[], p: readonly bigint[]): string {
  let h = FNV_OFFSET_64
  for (const arr of [q, p]) {
    for (let i = 0; i < arr.length; i += 1) {
      const u = BigInt.asUintN(64, arr[i]!)
      for (let b = 0; b < 8; b += 1) {
        h ^= (u >> BigInt(b * 8)) & 0xffn
        h = (h * FNV_PRIME_64) & MASK_64
      }
    }
  }
  return h.toString(16).padStart(16, '0')
}

// =================================================================================================
// PILLAR 1: 3D D_4 vs Z^3 FOURIER DISPERSION SWEEP
// =================================================================================================

export interface DispersionMutantOpts {
  readonly overrideAxialWeight?: number
}

export function phaseSpeed3dTs(
  isD4: boolean,
  k: readonly [number, number, number],
  c2Dt2: number,
  opts: DispersionMutantOpts = {},
): number {
  const kmag = Math.hypot(k[0], k[1], k[2])
  if (kmag === 0) return Math.sqrt(c2Dt2)
  let negLap = 0
  if (isD4) {
    const axW = opts.overrideAxialWeight ?? 2
    const normDen = (2 * axW + 8) / 2
    for (const [dx, dy, dz, wOrig] of D4_18_STENCIL_TS) {
      const w = wOrig === 2 ? axW : 1
      const dot = k[0] * dx + k[1] * dy + k[2] * dz
      const sh = Math.sin(0.5 * dot)
      negLap += w * (2 * sh * sh)
    }
    negLap /= normDen
  } else {
    for (const [dx, dy, dz, w] of Z3_6_STENCIL_TS) {
      const dot = k[0] * dx + k[1] * dy + k[2] * dz
      const sh = Math.sin(0.5 * dot)
      negLap += w * (2 * sh * sh)
    }
  }
  const arg = Math.min(1, Math.sqrt(Math.max(0, c2Dt2 * negLap)) * 0.5)
  return (2 * Math.asin(arg)) / kmag
}

function anisotropySpread(vals: readonly number[]): number {
  let mn = Infinity
  let mx = -Infinity
  let sum = 0
  for (const v of vals) {
    if (v < mn) mn = v
    if (v > mx) mx = v
    sum += v
  }
  const mean = sum / vals.length
  return mean > 0 ? (mx - mn) / mean : 0
}

export function run3dDispersionSweepTs(
  c2Dt2: number,
  opts: DispersionMutantOpts = {},
): Dispersion3DSweepJson {
  const d100: readonly [number, number, number] = [1, 0, 0]
  const inv2 = Math.SQRT1_2
  const d110: readonly [number, number, number] = [inv2, inv2, 0]
  const inv3 = 1 / Math.sqrt(3)
  const d111: readonly [number, number, number] = [inv3, inv3, inv3]
  const wavelengths = [8, 16, 32, 64]

  const rows: Dispersion3DRowJson[] = wavelengths.map((wl) => {
    const km = (2 * Math.PI) / wl
    const k100: readonly [number, number, number] = [d100[0] * km, d100[1] * km, d100[2] * km]
    const k110: readonly [number, number, number] = [d110[0] * km, d110[1] * km, d110[2] * km]
    const k111: readonly [number, number, number] = [d111[0] * km, d111[1] * km, d111[2] * km]

    const d4_v_100 = phaseSpeed3dTs(true, k100, c2Dt2, opts)
    const d4_v_110 = phaseSpeed3dTs(true, k110, c2Dt2, opts)
    const d4_v_111 = phaseSpeed3dTs(true, k111, c2Dt2, opts)
    const z3_v_100 = phaseSpeed3dTs(false, k100, c2Dt2)
    const z3_v_110 = phaseSpeed3dTs(false, k110, c2Dt2)
    const z3_v_111 = phaseSpeed3dTs(false, k111, c2Dt2)

    const d4_anisotropy = anisotropySpread([d4_v_100, d4_v_110, d4_v_111])
    const z3_anisotropy = anisotropySpread([z3_v_100, z3_v_110, z3_v_111])
    return {
      wavelength_cells: wl,
      k_mag: km,
      d4_v_100,
      d4_v_110,
      d4_v_111,
      z3_v_100,
      z3_v_110,
      z3_v_111,
      d4_anisotropy,
      z3_anisotropy,
      improvement_factor: d4_anisotropy > 0 ? z3_anisotropy / d4_anisotropy : 0,
    }
  })

  const d4_slope_order = Math.log2(rows[1]!.d4_anisotropy / rows[2]!.d4_anisotropy)
  const z3_slope_order = Math.log2(rows[1]!.z3_anisotropy / rows[2]!.z3_anisotropy)
  return {
    c2_dt2: c2Dt2,
    d4_cfl_c2_dt2_limit: 0.75,
    z3_cfl_c2_dt2_limit: 1 / 3,
    cfl_c2_dt2_gain_ratio: 2.25,
    d4_slope_order,
    z3_slope_order,
    rows,
  }
}

// =================================================================================================
// PILLAR 2: EXACT INTEGER 3D HETEROGENEOUS ENGINE & ZERO-SNAPSHOT RTM PARITY
// =================================================================================================

export interface ExactStepMutantOpts {
  readonly lossyBitshiftStep?: boolean
  readonly corruptRewindOrder?: boolean
}

export class ExactReversibleFdtd3DTs {
  readonly isD4: boolean
  readonly reflective: boolean
  readonly side: number
  readonly siteCount: number
  readonly c2Num: bigint[]
  readonly q: bigint[]
  readonly p: bigint[]
  private readonly f: bigint[]

  constructor(isD4: boolean, reflective: boolean, side: number, c2Uniform: bigint) {
    this.isD4 = isD4
    this.reflective = reflective
    this.side = side
    this.siteCount = side * side * side
    this.c2Num = new Array<bigint>(this.siteCount).fill(c2Uniform)
    this.q = new Array<bigint>(this.siteCount).fill(0n)
    this.p = new Array<bigint>(this.siteCount).fill(0n)
    this.f = new Array<bigint>(this.siteCount).fill(0n)
  }

  setTwoLayerMedium(zInterface: number, c2Upper: bigint, c2Lower: bigint): void {
    const s = this.side
    for (let x = 0; x < s; x += 1) {
      for (let y = 0; y < s; y += 1) {
        for (let z = 0; z < s; z += 1) {
          this.c2Num[idx3(x, y, z, s)] = z < zInterface ? c2Upper : c2Lower
        }
      }
    }
  }

  addSphericalScatterer(cx: number, cy: number, cz: number, radSq: number, c2Scatter: bigint): void {
    const s = this.side
    for (let x = 0; x < s; x += 1) {
      const dx = x - cx
      for (let y = 0; y < s; y += 1) {
        const dy = y - cy
        for (let z = 0; z < s; z += 1) {
          const dz = z - cz
          if (dx * dx + dy * dy + dz * dz <= radSq) {
            this.c2Num[idx3(x, y, z, s)] = c2Scatter
          }
        }
      }
    }
  }

  seedRadialBump(amplitude: bigint, radSq: number): void {
    this.q.fill(0n)
    this.p.fill(0n)
    const s = this.side
    const c = Math.floor(s / 2)
    const rBig = BigInt(radSq)
    const denom = rBig * rBig * rBig
    for (let x = 0; x < s; x += 1) {
      const dx = wrappedDelta(x, c, s)
      for (let y = 0; y < s; y += 1) {
        const dy = wrappedDelta(y, c, s)
        for (let z = 0; z < s; z += 1) {
          const dz = wrappedDelta(z, c, s)
          const r2 = dx * dx + dy * dy + dz * dz
          if (r2 < radSq) {
            const rem = BigInt(radSq - r2)
            this.q[idx3(x, y, z, s)] = (amplitude * rem * rem * rem) / denom
          }
        }
      }
    }
  }

  injectSourceP(x: number, y: number, z: number, delta: bigint): void {
    const i = idx3(x, y, z, this.side)
    this.p[i] = this.p[i]! + delta
  }

  uninjectSourceP(x: number, y: number, z: number, delta: bigint): void {
    const i = idx3(x, y, z, this.side)
    this.p[i] = this.p[i]! - delta
  }

  private computeForces(): void {
    const s = this.side
    const den = this.isD4 ? 6n * C2_SCALE_DEN_TS : C2_SCALE_DEN_TS
    const q = this.q
    const f = this.f
    const c2 = this.c2Num

    for (let x = 0; x < s; x += 1) {
      if (this.reflective && (x === 0 || x + 1 === s)) {
        for (let y = 0; y < s; y += 1) {
          for (let z = 0; z < s; z += 1) f[idx3(x, y, z, s)] = 0n
        }
        continue
      }
      const xm = x === 0 ? s - 1 : x - 1
      const xp = x + 1 === s ? 0 : x + 1
      for (let y = 0; y < s; y += 1) {
        if (this.reflective && (y === 0 || y + 1 === s)) {
          for (let z = 0; z < s; z += 1) f[idx3(x, y, z, s)] = 0n
          continue
        }
        const ym = y === 0 ? s - 1 : y - 1
        const yp = y + 1 === s ? 0 : y + 1
        for (let z = 0; z < s; z += 1) {
          if (this.reflective && (z === 0 || z + 1 === s)) {
            f[idx3(x, y, z, s)] = 0n
            continue
          }
          const zm = z === 0 ? s - 1 : z - 1
          const zp = z + 1 === s ? 0 : z + 1
          const i = idx3(x, y, z, s)
          const c0 = q[i]!
          const axial =
            q[idx3(xm, y, z, s)]! +
            q[idx3(xp, y, z, s)]! +
            q[idx3(x, ym, z, s)]! +
            q[idx3(x, yp, z, s)]! +
            q[idx3(x, y, zm, s)]! +
            q[idx3(x, y, zp, s)]!
          let lap: bigint
          if (this.isD4) {
            const fxy =
              q[idx3(xm, ym, z, s)]! +
              q[idx3(xm, yp, z, s)]! +
              q[idx3(xp, ym, z, s)]! +
              q[idx3(xp, yp, z, s)]!
            const fxz =
              q[idx3(xm, y, zm, s)]! +
              q[idx3(xm, y, zp, s)]! +
              q[idx3(xp, y, zm, s)]! +
              q[idx3(xp, y, zp, s)]!
            const fyz =
              q[idx3(x, ym, zm, s)]! +
              q[idx3(x, ym, zp, s)]! +
              q[idx3(x, yp, zm, s)]! +
              q[idx3(x, yp, zp, s)]!
            lap = 2n * axial + (fxy + fxz + fyz) - 24n * c0
          } else {
            lap = axial - 6n * c0
          }
          f[i] = (c2[i]! * lap) / den
        }
      }
    }
  }

  stepForward(opts: ExactStepMutantOpts = {}): void {
    this.computeForces()
    for (let i = 0; i < this.siteCount; i += 1) {
      const pn = this.p[i]! + this.f[i]!
      this.p[i] = pn
      if (opts.lossyBitshiftStep) {
        this.q[i] = (this.q[i]! + pn) / 2n
      } else {
        this.q[i] = this.q[i]! + pn
      }
    }
  }

  stepBackward(opts: ExactStepMutantOpts = {}): void {
    if (opts.corruptRewindOrder) {
      // Wrong order: subtract force BEFORE subtracting p breaks lifting bijection
      this.computeForces()
      for (let i = 0; i < this.siteCount; i += 1) {
        this.p[i] = this.p[i]! - this.f[i]!
        this.q[i] = this.q[i]! - this.p[i]!
      }
      return
    }
    for (let i = 0; i < this.siteCount; i += 1) {
      this.q[i] = this.q[i]! - this.p[i]!
    }
    this.computeForces()
    for (let i = 0; i < this.siteCount; i += 1) {
      this.p[i] = this.p[i]! - this.f[i]!
    }
  }

  digestHex(): string {
    return fnv1a64BigIntPairTs(this.q, this.p)
  }
}

export function runCrossLanguageParityAnchorTs(
  opts: ExactStepMutantOpts = {},
): CrossLanguageParityRowJson {
  const side = 12
  const ticks = 36
  const zInterface = 6

  const runOne = (isD4: boolean): [string, string, string, boolean] => {
    const eng = new ExactReversibleFdtd3DTs(isD4, false, side, 40n)
    eng.setTwoLayerMedium(zInterface, 40n, 68n)
    eng.addSphericalScatterer(6, 6, 4, 2, 76n)
    eng.seedRadialBump(1_000_000n, 10)
    const q0 = eng.q.slice()
    const p0 = eng.p.slice()
    const init = eng.digestHex()
    for (let t = 0; t < ticks; t += 1) eng.stepForward(opts)
    const fwd = eng.digestHex()
    for (let t = 0; t < ticks; t += 1) eng.stepBackward(opts)
    const rew = eng.digestHex()
    let exact = init === rew
    for (let i = 0; i < eng.siteCount; i += 1) {
      if (eng.q[i] !== q0[i] || eng.p[i] !== p0[i]) exact = false
    }
    return [init, fwd, rew, exact]
  }

  const [d4Init, d4Fwd, d4Rew, d4Ok] = runOne(true)
  const [z3Init, z3Fwd, z3Rew, z3Ok] = runOne(false)

  return {
    side,
    ticks,
    z_interface: zInterface,
    d4_initial_digest_hex: d4Init,
    d4_forward_digest_hex: d4Fwd,
    d4_rewound_digest_hex: d4Rew,
    d4_exact_bit_match: d4Ok,
    z3_initial_digest_hex: z3Init,
    z3_forward_digest_hex: z3Fwd,
    z3_rewound_digest_hex: z3Rew,
    z3_exact_bit_match: z3Ok,
  }
}

export interface RtmSmallAuditResult {
  readonly exactImageParity: boolean
  readonly maxAbsDiff: bigint
  readonly sourceExactBitMatch: boolean
}

export function runSmallRtmParityTs(
  side: number,
  ticks: number,
  opts: { readonly skipSourceUninject?: boolean } = {},
): RtmSmallAuditResult {
  const cx = Math.floor(side / 2)
  const cy = Math.floor(side / 2)
  const zSrc = 2
  const zIf = Math.floor((side * 2) / 3)
  const srcEng = new ExactReversibleFdtd3DTs(true, true, side, 36n)
  srcEng.setTwoLayerMedium(zIf, 36n, 60n)
  const q0 = srcEng.q.slice()
  const p0 = srcEng.p.slice()

  const wavelet: bigint[] = []
  for (let t = 0; t < ticks; t += 1) {
    const tau = Math.PI * 0.12 * (t - 6)
    const w = (1 - 2 * tau * tau) * Math.exp(-tau * tau)
    wavelet.push(BigInt(Math.round(w * 2_000_000)))
  }

  const stored: bigint[][] = []
  for (let t = 0; t < ticks; t += 1) {
    stored.push(srcEng.q.slice())
    srcEng.injectSourceP(cx, cy, zSrc, wavelet[t]!)
    srcEng.stepForward()
  }

  // Deterministic synthetic receiver field for exact parity check
  const recEng = new ExactReversibleFdtd3DTs(true, true, side, 36n)
  recEng.setTwoLayerMedium(zIf, 36n, 60n)
  const imgRew = new Array<bigint>(srcEng.siteCount).fill(0n)
  const imgSto = new Array<bigint>(srcEng.siteCount).fill(0n)

  for (let k = 0; k < ticks; k += 1) {
    const t = ticks - 1 - k
    recEng.injectSourceP(cx, cy, zSrc + 1, wavelet[t]! / 4n)
    recEng.stepForward()
    srcEng.stepBackward()
    if (!opts.skipSourceUninject) {
      srcEng.uninjectSourceP(cx, cy, zSrc, wavelet[t]!)
    }
    const stoQ = stored[t]!
    for (let i = 0; i < srcEng.siteCount; i += 1) {
      const rq = recEng.q[i]!
      imgRew[i] = imgRew[i]! + srcEng.q[i]! * rq
      imgSto[i] = imgSto[i]! + stoQ[i]! * rq
    }
  }

  let maxDiff = 0n
  for (let i = 0; i < srcEng.siteCount; i += 1) {
    const d = imgRew[i]! >= imgSto[i]! ? imgRew[i]! - imgSto[i]! : imgSto[i]! - imgRew[i]!
    if (d > maxDiff) maxDiff = d
  }
  let srcMatch = true
  for (let i = 0; i < srcEng.siteCount; i += 1) {
    if (srcEng.q[i] !== q0[i] || srcEng.p[i] !== p0[i]) srcMatch = false
  }
  return {
    exactImageParity: maxDiff === 0n,
    maxAbsDiff: maxDiff,
    sourceExactBitMatch: srcMatch,
  }
}

// =================================================================================================
// PILLAR 3: SYMPLECTIC ENERGY + CFL & FLOAT32 LOSSY CONTROL
// =================================================================================================

export interface SymplecticAuditTsResult {
  readonly maxRelDrift: number
  readonly energyPositiveAllSteps: boolean
  readonly blewUp: boolean
  readonly maxAbsQ: number
}

export function runSymplecticEnergyAuditTs(
  side: number,
  ticks: number,
  opts: { readonly overrideC2?: number; readonly asymmetricK?: boolean } = {},
): SymplecticAuditTsResult {
  const n = side * side * side
  const c2 = new Float64Array(n)
  for (let x = 0; x < side; x += 1) {
    for (let y = 0; y < side; y += 1) {
      for (let z = 0; z < side; z += 1) {
        c2[idx3(x, y, z, side)] =
          opts.overrideC2 !== undefined ? opts.overrideC2 : z < side / 2 ? 0.2 : 0.45
      }
    }
  }
  const q = new Float64Array(n)
  const p = new Float64Array(n)
  const kq = new Float64Array(n)
  const c = Math.floor(side / 2)
  if (opts.overrideC2 !== undefined && opts.overrideC2 > 0.75) {
    for (let x = 0; x < side; x += 1) {
      for (let y = 0; y < side; y += 1) {
        for (let z = 0; z < side; z += 1) {
          q[idx3(x, y, z, side)] = ((x + y) & 1) === 0 ? 1.0 : -1.0
        }
      }
    }
  } else {
    for (let x = 0; x < side; x += 1) {
      const dx = wrappedDelta(x, c, side)
      for (let y = 0; y < side; y += 1) {
        const dy = wrappedDelta(y, c, side)
        for (let z = 0; z < side; z += 1) {
          const dz = wrappedDelta(z, c, side)
          const r2 = dx * dx + dy * dy + dz * dz
          if (r2 < 9) {
            q[idx3(x, y, z, side)] = Math.pow(1 - r2 / 9, 3)
          }
        }
      }
    }
  }

  const applyK = (): void => {
    for (let x = 0; x < side; x += 1) {
      for (let y = 0; y < side; y += 1) {
        for (let z = 0; z < side; z += 1) {
          const i = idx3(x, y, z, side)
          const qi = q[i]!
          const ci = c2[i]!
          let acc = 0
          for (const [dx, dy, dz, w] of D4_18_STENCIL_TS) {
            const nx = (x + dx + side) % side
            const ny = (y + dy + side) % side
            const nz = (z + dz + side) % side
            const j = idx3(nx, ny, nz, side)
            const edgeC2 = opts.asymmetricK ? ci : 0.5 * (ci + c2[j]!)
            acc += w * edgeC2 * (qi - q[j]!)
          }
          kq[i] = acc / 6
        }
      }
    }
  }

  const energy = (): number => {
    applyK()
    let e = 0
    for (let i = 0; i < n; i += 1) {
      e += p[i]! * p[i]! + q[i]! * kq[i]! - p[i]! * kq[i]!
    }
    return e
  }

  const e0 = energy()
  let maxRelDrift = 0
  let posAll = e0 > 0
  let maxAbsQ = 0
  for (let t = 0; t < ticks; t += 1) {
    applyK()
    for (let i = 0; i < n; i += 1) {
      p[i] = p[i]! - kq[i]!
      q[i] = q[i]! + p[i]!
      const aq = Math.abs(q[i]!)
      if (aq > maxAbsQ) maxAbsQ = aq
    }
    const et = energy()
    if (et <= 0) posAll = false
    const rel = Math.abs(et - e0) / Math.max(Math.abs(e0), 1e-30)
    if (rel > maxRelDrift) maxRelDrift = rel
  }

  return {
    maxRelDrift,
    energyPositiveAllSteps: posAll,
    blewUp: maxAbsQ > 1e4,
    maxAbsQ,
  }
}

export function runFloat32Control3dTs(side: number, ticks: number): Float32Control3DJson {
  const n = side * side * side
  const c2 = new Float32Array(n)
  const zIf = Math.floor(side / 2)
  for (let x = 0; x < side; x += 1) {
    for (let y = 0; y < side; y += 1) {
      for (let z = 0; z < side; z += 1) {
        c2[idx3(x, y, z, side)] = Math.fround((z < zIf ? 36 : 64) / 256)
      }
    }
  }
  const q0 = new Float32Array(n)
  const q = new Float32Array(n)
  const p = new Float32Array(n)
  const f = new Float32Array(n)
  const c = Math.floor(side / 2)
  for (let x = 0; x < side; x += 1) {
    const dx = wrappedDelta(x, c, side)
    for (let y = 0; y < side; y += 1) {
      const dy = wrappedDelta(y, c, side)
      for (let z = 0; z < side; z += 1) {
        const dz = wrappedDelta(z, c, side)
        const r2 = dx * dx + dy * dy + dz * dz
        if (r2 < 12) {
          const rem = 12 - r2
          const v = Math.fround((1_000_000 * rem * rem * rem) / 1728)
          const i = idx3(x, y, z, side)
          q0[i] = v
          q[i] = v
        }
      }
    }
  }

  const calcForce = (): void => {
    for (let x = 0; x < side; x += 1) {
      const xm = (x + side - 1) % side
      const xp = (x + 1) % side
      for (let y = 0; y < side; y += 1) {
        const ym = (y + side - 1) % side
        const yp = (y + 1) % side
        for (let z = 0; z < side; z += 1) {
          const zm = (z + side - 1) % side
          const zp = (z + 1) % side
          const i = idx3(x, y, z, side)
          const c0 = q[i]!
          const axial = Math.fround(
            q[idx3(xm, y, z, side)]! +
              q[idx3(xp, y, z, side)]! +
              q[idx3(x, ym, z, side)]! +
              q[idx3(x, yp, z, side)]! +
              q[idx3(x, y, zm, side)]! +
              q[idx3(x, y, zp, side)]!,
          )
          const face = Math.fround(
            q[idx3(xm, ym, z, side)]! +
              q[idx3(xm, yp, z, side)]! +
              q[idx3(xp, ym, z, side)]! +
              q[idx3(xp, yp, z, side)]! +
              q[idx3(xm, y, zm, side)]! +
              q[idx3(xm, y, zp, side)]! +
              q[idx3(xp, y, zm, side)]! +
              q[idx3(xp, y, zp, side)]! +
              q[idx3(x, ym, zm, side)]! +
              q[idx3(x, ym, zp, side)]! +
              q[idx3(x, yp, zm, side)]! +
              q[idx3(x, yp, zp, side)]!,
          )
          f[i] = Math.fround((c2[i]! * Math.fround(2 * axial + face - 24 * c0)) / 6)
        }
      }
    }
  }

  for (let t = 0; t < ticks; t += 1) {
    calcForce()
    for (let i = 0; i < n; i += 1) {
      p[i] = Math.fround(p[i]! + f[i]!)
      q[i] = Math.fround(q[i]! + p[i]!)
    }
  }
  for (let t = 0; t < ticks; t += 1) {
    for (let i = 0; i < n; i += 1) q[i] = Math.fround(q[i]! - p[i]!)
    calcForce()
    for (let i = 0; i < n; i += 1) p[i] = Math.fround(p[i]! - f[i]!)
  }

  let maxErr = 0
  let drifted = 0
  for (let i = 0; i < n; i += 1) {
    const err = Math.abs(q[i]! - q0[i]!)
    if (err > 0) drifted += 1
    if (err > maxErr) maxErr = err
  }
  return {
    side,
    site_count: n,
    ticks,
    max_abs_error_after_rewind: maxErr,
    drifted_sites: drifted,
    drifted_fraction: drifted / n,
    exact_match: drifted === 0,
  }
}
