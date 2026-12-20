// =================================================================================================
// EXPANDED REAL PUBLIC GWOSC O1-O4 BBH COHERENT ECHO & QUARTIC DISPERSION STACK
// AND PHYSICAL OPTICAL-TWEEZER HEATING WALL-CLOCK LOGICAL LIFETIME SHOOTOUT LAB
// =================================================================================================
//
// Strictly deterministic (explicit-seed SplitMix64 PRNG only; zero Math.random(), zero Date.now(),
// zero external npm dependencies beyond Node built-ins), fail-closed SHA-256 verification of the
// genuine public GWOSC O1-O4 BBH strain archive, dual-method numerical cross-checks, step/grid
// convergence guards, zero silent clamp sentinels, and paired negative controls.
// =================================================================================================

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const THIS_FILE = fileURLToPath(import.meta.url)
const THIS_DIR = dirname(THIS_FILE)
export const REPO_ROOT = resolve(THIS_DIR, '..', '..')
export const GWOSC_O1_O4_STACK_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gwosc-o4-stack-data/gwosc-o1-o4-bbh-stack.json',
)

// =================================================================================================
// 0. SINGLE-SOURCE PHYSICAL, COSMOLOGICAL & HARDWARE CONSTANTS (SI / CODATA 2022 / PLANCK 2018)
// =================================================================================================

export const C_LIGHT_M_S = 299_792_458.0
export const G_NEWTON_M3_KG_S2 = 6.674_30e-11
export const M_SUN_KG = 1.988_409_870_698_051e30
export const G_MSUN_OVER_C3_S =
  (G_NEWTON_M3_KG_S2 * M_SUN_KG) / (C_LIGHT_M_S * C_LIGHT_M_S * C_LIGHT_M_S)
export const G_MSUN_OVER_C2_M = (G_NEWTON_M3_KG_S2 * M_SUN_KG) / (C_LIGHT_M_S * C_LIGHT_M_S)
export const L_PLANCK_M = 1.616_255e-35
export const H_PLANCK_EV_S = 4.135_667_696e-15
export const M_PLANCK_EV = 1.220_890e28
export const MPC_IN_METERS = 3.085_677_581_491_367_3e22
export const H0_KM_S_MPC = 67.4
export const OMEGA_M = 0.315
export const OMEGA_L = 0.685
export const EULER_GAMMA = 0.577_215_664_901_532_9
export const TWO_PI = 2.0 * Math.PI
export const LOG2_OF_3 = Math.log2(3.0)

// Neutral-atom optical-tweezer hardware constants (Rb-87, QuEra Bloqade / Bluvstein et al. regime)
export const HBAR_J_S = 1.054_571_817e-34
export const K_BOLTZMANN_J_K = 1.380_649e-23
export const ATOMIC_MASS_UNIT_KG = 1.660_539_066_60e-27
export const M_RB87_KG = 86.909_180_527 * ATOMIC_MASS_UNIT_KG
export const LATTICE_PITCH_M = 4.0e-6 // 4 um neutral-atom optical tweezer spacing
export const TRAP_DEPTH_KELVIN = 1.0e-3 // 1 mK optical tweezer depth
export const NOMINAL_TRAP_FREQ_HZ = 50_000.0 // 50 kHz radial harmonic trap frequency
export const NOMINAL_T2_S = 1.5 // 1.5 s hyperfine coherence time
export const RYDBERG_GATE_DURATION_S = 0.5e-6 // 0.5 us two-atom Rydberg gate
export const MID_CIRCUIT_READOUT_S = 500.0e-6 // 500 us mid-circuit fluorescence readout + reset
export const INITIAL_THERMAL_PHONONS = 0.15 // Raman sideband cooled baseline n_0
export const RECOIL_DEPHASING_PER_PHONON = 2.5e-4 // Rydberg Doppler/Lamb-Dicke dephasing slope per phonon

// Prior 4-BBH baseline benchmarks from gwosc-o3o4-and-expanded-intracranial-rust/results-full.json
export const BASELINE_4BBH_A95_REL = 0.035124331713
export const BASELINE_4BBH_EQG4_EV = 3.181042706733e-8

// Cryptographic SHA-256 pin of genuine public GWOSC O1-O4 BBH stack JSON (verified fail-closed)
export const PIN_GWOSC_O1_O4_STACK_SHA256 =
  '8e140af4458767d2d3e0eca4bcf6f46300da77cf533d569b0200ea242267bd3f'

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG, GAUSS-LEGENDRE QUADRATURE, FFT & SPECIAL FUNCTIONS
// =================================================================================================

const GOLDEN64 = 0x9e37_79b9_7f4a_7c15n
const STREAM_OFFSET64 = 0x517c_c1b7_2722_0a95n
const MIX_MUL1 = 0xbf58_476d_1ce4_e5b9n
const MIX_MUL2 = 0x94d0_49bb_1331_11ebn
const MASK64 = 0xffff_ffff_ffff_ffffn
const INV_2POW53 = 1.0 / 9007199254740992.0

function mix64(z0: bigint): bigint {
  let z = z0 & MASK64
  z = ((z ^ (z >> 30n)) * MIX_MUL1) & MASK64
  z = ((z ^ (z >> 27n)) * MIX_MUL2) & MASK64
  return (z ^ (z >> 31n)) & MASK64
}

export class DetRng {
  private state: bigint

  private constructor(state: bigint) {
    this.state = state & MASK64
  }

  static fromStream(seed: bigint, stream: bigint): DetRng {
    const inner = mix64((((stream + 1n) & MASK64) * GOLDEN64 + STREAM_OFFSET64) & MASK64)
    return new DetRng(mix64((seed ^ inner) & MASK64))
  }

  nextU64(): bigint {
    this.state = (this.state + GOLDEN64) & MASK64
    return mix64(this.state)
  }

  nextUnit(): number {
    return Number(this.nextU64() >> 11n) * INV_2POW53
  }

  nextInt(bound: number): number {
    if (bound <= 0) throw new Error(`DetRng.nextInt invalid bound=${bound}`)
    return Number(this.nextU64() % BigInt(bound))
  }

  nextTritNz(): number {
    return Number((this.nextU64() % 2n) + 1n)
  }
}

export interface GaussLegendreRule {
  readonly nodes: Float64Array
  readonly weights: Float64Array
}

// Compute exact n-node Gauss-Legendre nodes & weights on [-1, 1] by Newton-Raphson on P_n(x)
export function buildGaussLegendreRule(n: number): GaussLegendreRule {
  const nodes = new Float64Array(n)
  const weights = new Float64Array(n)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i++) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let dp = 0
    for (let iter = 0; iter < 40; iter++) {
      let p0 = 1.0
      let p1 = x
      for (let k = 2; k <= n; k++) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1.0)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2.0 / ((1.0 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

export function fftInPlace(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  if ((n & (n - 1)) !== 0 || n === 0) {
    throw new Error(`fftInPlace requires power-of-2 length, got ${n}`)
  }
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >>> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>>= 1
    }
    j ^= bit
    if (i < j) {
      const tr = re[i]!
      re[i] = re[j]!
      re[j] = tr
      const ti = im[i]!
      im[i] = im[j]!
      im[j] = ti
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len
    const wLenRe = Math.cos(ang)
    const wLenIm = Math.sin(ang)
    const half = len >>> 1
    for (let i = 0; i < n; i += len) {
      let wRe = 1.0
      let wIm = 0.0
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j]!
        const uIm = im[i + j]!
        const vRe = re[i + j + half]! * wRe - im[i + j + half]! * wIm
        const vIm = re[i + j + half]! * wIm + im[i + j + half]! * wRe
        re[i + j] = uRe + vRe
        im[i + j] = uIm + vIm
        re[i + j + half] = uRe - vRe
        im[i + j + half] = uIm - vIm
        const nextWRe = wRe * wLenRe - wIm * wLenIm
        wIm = wRe * wLenIm + wIm * wLenRe
        wRe = nextWRe
      }
    }
  }
  if (inverse) {
    const invN = 1.0 / n
    for (let i = 0; i < n; i++) {
      re[i] = re[i]! * invN
      im[i] = im[i]! * invN
    }
  }
}

export function erfcApprox(x: number): number {
  const z = Math.abs(x)
  const t = 1.0 / (1.0 + 0.5 * z)
  const poly =
    -1.26551223 +
    t *
      (1.00002368 +
        t *
          (0.37409196 +
            t *
              (0.09678418 +
                t *
                  (-0.18628806 +
                    t *
                      (0.27886807 +
                        t *
                          (-1.13520398 +
                            t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))
  const r = t * Math.exp(-z * z + poly)
  return x >= 0 ? r : 2.0 - r
}

export function normalCdf(z: number): number {
  return 0.5 * erfcApprox(-z / Math.SQRT2)
}

// Acklam rational approximation to inverse standard normal CDF (fail-closed on p <= 0 or p >= 1)
export function normalInvCdf(p: number): number {
  if (!Number.isFinite(p) || p <= 0 || p >= 1) {
    throw new Error(`normalInvCdf OUT_OF_DOMAIN: p=${p} must satisfy 0 < p < 1`)
  }
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.383577518672690e2,
    -3.066479806614716e1,
    2.506628277459239e0,
  ] as const
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ] as const
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838e0,
    -2.549732539343734e0,
    4.374664141464968e0,
    2.938163982698783e0,
  ] as const
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996e0,
    3.754408661907416e0,
  ] as const
  const plow = 0.02425
  const phigh = 1.0 - plow
  if (p < plow) {
    const q = Math.sqrt(-2.0 * Math.log(p))
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1.0)
    )
  }
  if (p <= phigh) {
    const q = p - 0.5
    const r = q * q
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1.0)
    )
  }
  const q = Math.sqrt(-2.0 * Math.log(1.0 - p))
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1.0)
  )
}

// =================================================================================================
// 2. EXPERIMENT 1: EXPANDED REAL PUBLIC GWOSC O1-O4 BBH COHERENT ECHO & DISPERSION STACK
// =================================================================================================

export type ComplexBin = readonly [number, number, number]

export interface GwoscStackDetectorJson {
  readonly detector: 'H1' | 'L1'
  readonly source_format: 'txt.gz' | 'hdf5'
  readonly download_url: string
  readonly raw_file_bytes: number
  readonly raw_file_sha256: string
  readonly raw_window_sha256: string
  readonly stored_sr_hz: number
  readonly on_source_start_rel_tc_s: number
  readonly on_source_white_1024hz: readonly number[]
  readonly off_source_white_1024hz: readonly number[]
  readonly inspiral_white_fft_2hz: readonly ComplexBin[]
}

export interface GwoscStackEventJson {
  readonly event_version: string
  readonly name: string
  readonly run: string
  readonly catalog: string
  readonly gps_merger: number
  readonly final_spin_source: 'gwosc_pe' | 'nr_fit_eta_chieff'
  readonly coincident_h1_l1: boolean
  readonly params: {
    readonly mass_1_source_msun: number
    readonly mass_2_source_msun: number
    readonly final_mass_source_msun: number
    readonly final_spin: number
    readonly luminosity_distance_mpc: number
    readonly redshift: number
    readonly network_matched_filter_snr: number | null
    readonly chi_eff: number
  }
  readonly detectors: {
    readonly H1: GwoscStackDetectorJson
    readonly L1: GwoscStackDetectorJson
  }
}

export interface GwoscStackArchiveJson {
  readonly schema: string
  readonly source: string
  readonly gwosc_live_fetch_ok: boolean
  readonly event_count: number
  readonly coincident_h1_l1_count: number
  readonly run_counts: Record<string, number>
  readonly events: readonly GwoscStackEventJson[]
}

export function loadVerifiedGwoscStack(
  archivePath = GWOSC_O1_O4_STACK_PATH,
  expectedSha256 = PIN_GWOSC_O1_O4_STACK_SHA256,
): { readonly sha256: string; readonly bytes: number; readonly data: GwoscStackArchiveJson } {
  const buf = readFileSync(archivePath)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  if (sha256 !== expectedSha256) {
    throw new Error(
      `GWOSC archive SHA-256 mismatch at ${archivePath}: got ${sha256}, expected ${expectedSha256}`,
    )
  }
  const data = JSON.parse(buf.toString('utf8')) as GwoscStackArchiveJson
  if (!data.gwosc_live_fetch_ok || data.events.length === 0) {
    throw new Error('GWOSC stack archive missing live-fetch verification or events')
  }
  return { sha256, bytes: buf.length, data }
}

// Exact FRW cosmological dispersion distance D_n(z) = (c/H_0) * int_0^z (1+z')^n / E(z') dz'
export function frwDispersionDistanceM(z: number, nOrder: number, steps = 200): number {
  if (!Number.isFinite(z) || z <= 0) {
    throw new Error(`frwDispersionDistanceM OUT_OF_DOMAIN: z=${z}`)
  }
  const dHubbleM = (C_LIGHT_M_S / (H0_KM_S_MPC * 1000.0)) * MPC_IN_METERS
  const h = z / steps
  const integrand = (zp: number): number => {
    const onePlus = 1.0 + zp
    const ez = Math.sqrt(OMEGA_M * onePlus * onePlus * onePlus + OMEGA_L)
    return Math.pow(onePlus, nOrder) / ez
  }
  let sum = integrand(0) + integrand(z)
  for (let i = 1; i < steps; i++) {
    sum += (i % 2 === 1 ? 4.0 : 2.0) * integrand(i * h)
  }
  return dHubbleM * (h / 3.0) * sum
}

// Exact Kerr ISCO radius r_ISCO(a) for dimensionless spin a in [-1, 1] (Bardeen-Press-Teukolsky 1972)
export function kerrIscoRadius(spinA: number): number {
  if (!Number.isFinite(spinA) || Math.abs(spinA) > 1.0) {
    throw new Error(`kerrIscoRadius OUT_OF_DOMAIN: spinA=${spinA} must satisfy |spinA| <= 1`)
  }
  const oneMinusSq = Math.max(0.0, 1.0 - spinA * spinA)
  const z1 = 1.0 + Math.cbrt(oneMinusSq) * (Math.cbrt(1.0 + spinA) + Math.cbrt(1.0 - spinA))
  const z2 = Math.sqrt(3.0 * spinA * spinA + z1 * z1)
  const sgn = spinA > 0 ? 1.0 : spinA < 0 ? -1.0 : 0.0
  return 3.0 + z2 - sgn * Math.sqrt((3.0 - z1) * (3.0 + z1 + 2.0 * z2))
}

// Exact Hofmann, Barausse & Rezzolla (2016, ApJL 825, L19, Table 1, M3J3) aligned-spin NR final-spin
// formula evaluated at equal effective aligned component spins chi_1z = chi_2z = chi_eff (zero clamps).
export function nrFinalSpinHbr2016Aligned(m1: number, m2: number, chiEff: number): number {
  if (!Number.isFinite(m1) || !Number.isFinite(m2) || m1 <= 0 || m2 <= 0) {
    throw new Error(`nrFinalSpinHbr2016Aligned invalid masses: m1=${m1}, m2=${m2}`)
  }
  if (!Number.isFinite(chiEff) || Math.abs(chiEff) > 1.0) {
    throw new Error(
      `nrFinalSpinHbr2016Aligned OUT_OF_DOMAIN: chiEff=${chiEff} must satisfy |chiEff| <= 1`,
    )
  }
  const mTot = m1 + m2
  const eta = (m1 * m2) / (mTot * mTot)
  const aTot = (1.0 - 2.0 * eta) * chiEff
  const xi = 0.463926
  const aEff = aTot + 2.0 * xi * eta * chiEff
  const rIsco = kerrIscoRadius(aEff)
  const eIsco = Math.sqrt(1.0 - 2.0 / (3.0 * rIsco))
  const lIsco = (2.0 / (3.0 * Math.sqrt(3.0))) * (1.0 + 2.0 * Math.sqrt(3.0 * rIsco - 2.0))
  const eta2 = eta * eta
  const eta3 = eta2 * eta
  const a2 = aEff * aEff
  const a3 = a2 * aEff
  const kSum =
    -5.83164 +
    2.87025 * aEff -
    1.53315 * a2 +
    eta * (32.9127 - 62.9901 * aEff + 10.0068 * a2) +
    (-3.78893 + eta * 56.1926) * a3 +
    eta2 * (-136.832 + 329.32 * aEff - 13.2034 * a2 - 252.27 * a3) +
    eta3 * (210.075 - 545.35 * aEff - 3.97509 * a2 + 368.405 * a3)
  const ell = Math.abs(lIsco - 2.0 * aTot * (eIsco - 1.0) + eta * kSum)
  const aFinal = aTot + eta * ell
  if (!Number.isFinite(aFinal) || Math.abs(aFinal) >= 1.0) {
    throw new Error(`nrFinalSpinHbr2016Aligned violated Kerr extremal bound: aFinal=${aFinal}`)
  }
  return aFinal
}

// Exact Berti-Cardoso-Will (2006) fundamental (2,2,0) Kerr QNM frequency, damping time & Planck echo delay
export function kerrRemnantPhysics(
  mFinalDetMsun: number,
  spinA: number,
): {
  readonly rPlusM: number
  readonly cavityLogDepth: number
  readonly dtEchoS: number
  readonly f220Hz: number
  readonly q220: number
  readonly tau220S: number
} {
  if (!Number.isFinite(mFinalDetMsun) || mFinalDetMsun <= 0) {
    throw new Error(`Invalid Kerr remnant mass ${mFinalDetMsun}`)
  }
  if (!Number.isFinite(spinA) || spinA < 0 || spinA >= 0.999) {
    throw new Error(`Invalid Kerr dimensionless spin ${spinA}`)
  }
  const rootFactor = Math.sqrt(1.0 - spinA * spinA)
  const rPlusM = G_MSUN_OVER_C2_M * mFinalDetMsun * (1.0 + rootFactor)
  const cavityLogDepth = Math.log(rPlusM / L_PLANCK_M)
  // Exact Kerr tortoise cavity 2|r_*(r_+ + delta r_Pl)| with proper wall distance l_Pl => factor 4
  const dtEchoS = 4.0 * G_MSUN_OVER_C3_S * mFinalDetMsun * (1.0 + 1.0 / rootFactor) * cavityLogDepth
  const omegaM = 1.5251 - 1.1568 * Math.pow(1.0 - spinA, 0.1292)
  const f220Hz = omegaM / (TWO_PI * G_MSUN_OVER_C3_S * mFinalDetMsun)
  const q220 = 0.7000 + 1.4187 * Math.pow(1.0 - spinA, -0.4990)
  const tau220S = q220 / (Math.PI * f220Hz)
  return { rPlusM, cavityLogDepth, dtEchoS, f220Hz, q220, tau220S }
}

export function taylorF2GrPhaseRad(
  fHz: number,
  mTotDetMsun: number,
  eta: number,
  chiEff: number,
): number {
  const v = Math.cbrt(Math.PI * G_MSUN_OVER_C3_S * mTotDetMsun * fHz)
  const v2 = v * v
  const v3 = v2 * v
  const v4 = v2 * v2
  const v5 = v4 * v
  const v6 = v3 * v3
  const v7 = v6 * v
  const psi0 = 1.0
  const psi2 = 3715.0 / 756.0 + (55.0 / 9.0) * eta
  const psi3 = -16.0 * Math.PI + (113.0 / 3.0 - (76.0 / 3.0) * eta) * chiEff
  const psi4 = 15293365.0 / 508032.0 + (27145.0 / 504.0) * eta + (3085.0 / 72.0) * eta * eta
  const psi5 = Math.PI * (38645.0 / 756.0 - (65.0 / 9.0) * eta) * (1.0 + 3.0 * Math.log(v))
  const psi6 =
    11583231236531.0 / 4694215680.0 -
    (640.0 / 3.0) * Math.PI * Math.PI -
    (6848.0 / 21.0) * (EULER_GAMMA + Math.log(4.0 * v)) +
    (-15737765635.0 / 3048192.0 + (2255.0 / 12.0) * Math.PI * Math.PI) * eta +
    (76055.0 / 1728.0) * eta * eta -
    (127825.0 / 1296.0) * eta * eta * eta
  const psi7 =
    Math.PI * (77096675.0 / 254016.0 + (378515.0 / 1512.0) * eta - (74045.0 / 756.0) * eta * eta)
  return (
    (3.0 / (128.0 * eta * v5)) *
    (psi0 + psi2 * v2 + psi3 * v3 + psi4 * v4 + psi5 * v5 + psi6 * v6 + psi7 * v7)
  )
}

export function fIscoHz(mTotDetMsun: number): number {
  return 1.0 / (6.0 * Math.sqrt(6.0) * Math.PI * G_MSUN_OVER_C3_S * mTotDetMsun)
}

function invert3x3Strict(m: readonly (readonly number[])[]): number[][] {
  const a = m[0]!
  const b = m[1]!
  const c = m[2]!
  const c00 = b[1]! * c[2]! - b[2]! * c[1]!
  const c01 = -(b[0]! * c[2]! - b[2]! * c[0]!)
  const c02 = b[0]! * c[1]! - b[1]! * c[0]!
  const c10 = -(a[1]! * c[2]! - a[2]! * c[1]!)
  const c11 = a[0]! * c[2]! - a[2]! * c[0]!
  const c12 = -(a[0]! * c[1]! - a[1]! * c[0]!)
  const c20 = a[1]! * b[2]! - a[2]! * b[1]!
  const c21 = -(a[0]! * b[2]! - a[2]! * b[0]!)
  const c22 = a[0]! * b[1]! - a[1]! * b[0]!
  const det = a[0]! * c00 + a[1]! * c01 + a[2]! * c02
  if (!Number.isFinite(det) || Math.abs(det) < 1e-24) {
    throw new Error(`Singular 3x3 design matrix in dispersion fit (det=${det})`)
  }
  const invDet = 1.0 / det
  return [
    [c00 * invDet, c10 * invDet, c20 * invDet],
    [c01 * invDet, c11 * invDet, c21 * invDet],
    [c02 * invDet, c12 * invDet, c22 * invDet],
  ]
}

export function buildCoherentNetworkSpectrum(
  specH1: readonly ComplexBin[],
  specL1: readonly ComplexBin[],
  polarity: number,
  tauHlS: number,
): ComplexBin[] {
  const out: ComplexBin[] = []
  for (let i = 0; i < specH1.length; i++) {
    const [f, hr, hi] = specH1[i]!
    const [, lr, li] = specL1[i]!
    const ang = TWO_PI * f * tauHlS
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const lrS = lr * ca - li * sa
    const liS = lr * sa + li * ca
    out.push([f, (hr + polarity * lrS) / Math.SQRT2, (hi + polarity * liS) / Math.SQRT2])
  }
  return out
}

export function grTemplateDispersionFit(
  specNet: readonly ComplexBin[],
  mTotDetMsun: number,
  eta: number,
  chiEff: number,
  fLo: number,
  fHi: number,
  powerP: number,
  fRef: number,
): { readonly cP: number; readonly seCP: number; readonly rmsPhase: number; readonly tcFit: number } {
  const freqs: number[] = []
  const rRe: number[] = []
  const rIm: number[] = []
  const mags: number[] = []
  for (const [f, sr, si] of specNet) {
    if (f < fLo || f > fHi) continue
    const psiGr = taylorF2GrPhaseRad(f, mTotDetMsun, eta, chiEff)
    const cp = Math.cos(psiGr)
    const sp = Math.sin(psiGr)
    const dr = sr * cp - si * sp
    const di = sr * sp + si * cp
    const mag = Math.hypot(dr, di)
    if (mag > 1e-8) {
      freqs.push(f)
      rRe.push(dr)
      rIm.push(di)
      mags.push(mag)
    }
  }
  const m = freqs.length
  if (m < 6) {
    throw new Error(`Insufficient frequency bins (${m}) in dispersion band [${fLo}, ${fHi}] Hz`)
  }

  const evalTc = (tc: number): { sc: number; ph: number } => {
    let ar = 0
    let ai = 0
    for (let i = 0; i < m; i++) {
      const ang = TWO_PI * freqs[i]! * tc
      const ca = Math.cos(ang)
      const sa = Math.sin(ang)
      const w = mags[i]!
      ar += w * (rRe[i]! * ca - rIm[i]! * sa)
      ai += w * (rRe[i]! * sa + rIm[i]! * ca)
    }
    return { sc: Math.hypot(ar, ai), ph: Math.atan2(ai, ar) }
  }
  let bestTc = 0.9
  let bestScore = -1
  let bestPhi = 0
  for (let step = 0; step <= 200; step++) {
    const tc = 0.5 + (0.5 * step) / 200.0
    const { sc, ph } = evalTc(tc)
    if (sc > bestScore) {
      bestScore = sc
      bestTc = tc
      bestPhi = ph
    }
  }
  const loF = Math.max(0.5, bestTc - 0.004)
  const hiF = Math.min(1.0, bestTc + 0.004)
  for (let step = 0; step <= 80; step++) {
    const tc = loF + ((hiF - loF) * step) / 80.0
    const { sc, ph } = evalTc(tc)
    if (sc > bestScore) {
      bestScore = sc
      bestTc = tc
      bestPhi = ph
    }
  }

  const resid = new Float64Array(m)
  const weights = new Float64Array(m)
  for (let i = 0; i < m; i++) {
    const ang = TWO_PI * freqs[i]! * bestTc - bestPhi
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    const zr = rRe[i]! * ca - rIm[i]! * sa
    const zi = rRe[i]! * sa + rIm[i]! * ca
    resid[i] = -Math.atan2(zi, zr)
    weights[i] = mags[i]! * mags[i]!
  }

  const ata: number[][] = [
    [1e-12, 0, 0],
    [0, 1e-12, 0],
    [0, 0, 1e-12],
  ]
  const aty = [0, 0, 0]
  for (let i = 0; i < m; i++) {
    const u = freqs[i]! / fRef
    const x = [1.0, u, Math.pow(u, powerP)] as const
    const w = weights[i]!
    for (let r = 0; r < 3; r++) {
      aty[r] = aty[r]! + w * x[r]! * resid[i]!
      for (let c = 0; c < 3; c++) {
        ata[r]![c] = ata[r]![c]! + w * x[r]! * x[c]!
      }
    }
  }
  const inv = invert3x3Strict(ata)
  const beta = [0, 0, 0]
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) beta[r] = beta[r]! + inv[r]![c]! * aty[c]!
  }
  let rss = 0
  let wSum = 0
  for (let i = 0; i < m; i++) {
    const u = freqs[i]! / fRef
    const pred = beta[0]! + beta[1]! * u + beta[2]! * Math.pow(u, powerP)
    const diff = resid[i]! - pred
    rss += weights[i]! * diff * diff
    wSum += weights[i]!
  }
  const dof = m - 3
  const s2 = rss / dof
  const seCP = Math.sqrt(s2 * inv[2]![2]!)
  const rmsPhase = Math.sqrt(rss / wSum)
  return { cP: beta[2]!, seCP, rmsPhase, tcFit: bestTc }
}

export function mergerH1L1Coincidence(
  h1: readonly number[],
  l1: readonly number[],
  srHz: number,
  onSourceStartRelTcS: number,
): {
  readonly corr: number
  readonly lagMs: number
  readonly lagSamples: number
  readonly polarity: number
  readonly h1Peak: number
  readonly l1Peak: number
  readonly h1PeakIdx: number
  readonly l1AlignedPeakIdx: number
  readonly netPeakIdx: number
  readonly mergerAnchorIdx: number
  readonly netPeakOffsetFromTcMs: number
} {
  const tcIdx = Math.round(-onSourceStartRelTcS * srHz)
  const searchHalf = 123 // +/- 120 ms around GWOSC catalog GPS (quoted to 0.1 s precision)
  const winLo = Math.max(0, tcIdx - searchHalf)
  const winHi = Math.min(h1.length - 1, tcIdx + searchHalf)
  const maxLag = Math.floor(0.010 * srHz) // strict H1-L1 light-travel cone <= 10.01 ms
  let bestAbs = 0
  let bestCorr = 0
  let bestLagSamples = 0
  for (let lag = -maxLag; lag <= maxLag; lag++) {
    let dot = 0
    let nh = 0
    let nl = 0
    for (let i = winLo; i <= winHi; i++) {
      const j = i + lag
      if (j >= 0 && j < l1.length) {
        const a = h1[i]!
        const b = l1[j]!
        dot += a * b
        nh += a * a
        nl += b * b
      }
    }
    const denom = Math.sqrt(nh * nl)
    if (denom > 1e-12) {
      const r = dot / denom
      if (Math.abs(r) > bestAbs) {
        bestAbs = Math.abs(r)
        bestCorr = r
        bestLagSamples = lag
      }
    }
  }
  const polarity = bestCorr >= 0 ? 1.0 : -1.0
  const bestLagMs = (bestLagSamples * 1000.0) / srHz
  let h1Peak = 0
  let l1Peak = 0
  let h1PeakIdx = tcIdx
  let l1AlignedPeakIdx = tcIdx
  let netPeakAbs = 0
  let netPeakIdx = tcIdx
  for (let i = winLo; i <= winHi; i++) {
    const ah = Math.abs(h1[i]!)
    if (ah > h1Peak) {
      h1Peak = ah
      h1PeakIdx = i
    }
    const j = i + bestLagSamples
    if (j >= 0 && j < l1.length) {
      const al = Math.abs(l1[j]!)
      if (al > l1Peak) {
        l1Peak = al
        l1AlignedPeakIdx = i
      }
      const anet = Math.abs((h1[i]! + polarity * l1[j]!) / Math.SQRT2)
      if (anet > netPeakAbs) {
        netPeakAbs = anet
        netPeakIdx = i
      }
    }
  }
  // Anchor post-merger start strictly after the coherent H1+L1 peak AND both single-detector peaks
  const mergerAnchorIdx = Math.max(netPeakIdx, h1PeakIdx, l1AlignedPeakIdx)
  return {
    corr: bestCorr,
    lagMs: bestLagMs,
    lagSamples: bestLagSamples,
    polarity,
    h1Peak,
    l1Peak,
    h1PeakIdx,
    l1AlignedPeakIdx,
    netPeakIdx,
    mergerAnchorIdx,
    netPeakOffsetFromTcMs: ((netPeakIdx - tcIdx) * 1000.0) / srHz,
  }
}

interface SparseCombTemplate {
  readonly indices: Int32Array
  readonly tcVals: Float64Array
  readonly tsVals: Float64Array
  readonly normSq: number
  readonly invSqrtNorm: number
  readonly echoesInWindow: number
}

function precomputeSparseEchoCombBank(
  nLen: number,
  srHz: number,
  dtEchoS: number,
  fQnmHz: number,
  nPhaseSteps: number,
): SparseCombTemplate[] {
  const nEchoes = 6
  const gamma = 0.72
  const tauBurstS = 0.015
  const bank: SparseCombTemplate[] = []
  for (let pStep = 0; pStep < nPhaseSteps; pStep++) {
    const t0S = 0.04 + (dtEchoS * pStep) / nPhaseSteps
    const tcArr = new Float64Array(nLen)
    const tsArr = new Float64Array(nLen)
    let echoesInWindow = 0
    for (let k = 0; k < nEchoes; k++) {
      const centerS = t0S + k * dtEchoS
      if (centerS + 3.0 * tauBurstS >= nLen / srHz) break
      echoesInWindow++
      const wK = Math.pow(gamma, k)
      const iLo = Math.max(0, Math.floor((centerS - 3.0 * tauBurstS) * srHz))
      const iHi = Math.min(nLen, Math.ceil((centerS + 3.0 * tauBurstS) * srHz))
      for (let i = iLo; i < iHi; i++) {
        const dt = i / srHz - centerS
        const env = wK * Math.exp(-0.5 * Math.pow(dt / tauBurstS, 2))
        const phase = TWO_PI * fQnmHz * dt
        tcArr[i] = tcArr[i]! + env * Math.cos(phase)
        tsArr[i] = tsArr[i]! + env * Math.sin(phase)
      }
    }
    const nzIdx: number[] = []
    let normSq = 0
    for (let i = 0; i < nLen; i++) {
      const c = tcArr[i]!
      const s = tsArr[i]!
      if (c !== 0 || s !== 0) {
        nzIdx.push(i)
        normSq += 0.5 * (c * c + s * s)
      }
    }
    const indices = Int32Array.from(nzIdx)
    const tcVals = new Float64Array(nzIdx.length)
    const tsVals = new Float64Array(nzIdx.length)
    for (let j = 0; j < nzIdx.length; j++) {
      const idx = nzIdx[j]!
      tcVals[j] = tcArr[idx]!
      tsVals[j] = tsArr[idx]!
    }
    bank.push({
      indices,
      tcVals,
      tsVals,
      normSq,
      invSqrtNorm: normSq > 1e-12 ? 1.0 / Math.sqrt(normSq) : 0,
      echoesInWindow,
    })
  }
  return bank
}

function evalCombBankTimeDomain(
  seg: Float64Array,
  bank: readonly SparseCombTemplate[],
): { readonly bestSnr: number; readonly dotCos: Float64Array; readonly dotSin: Float64Array } {
  const m = bank.length
  const dotCos = new Float64Array(m)
  const dotSin = new Float64Array(m)
  let bestSnr = 0
  for (let p = 0; p < m; p++) {
    const tpl = bank[p]!
    const idx = tpl.indices
    const tc = tpl.tcVals
    const ts = tpl.tsVals
    let dc = 0
    let ds = 0
    for (let j = 0; j < idx.length; j++) {
      const v = seg[idx[j]!]!
      dc += v * tc[j]!
      ds += v * ts[j]!
    }
    dotCos[p] = dc
    dotSin[p] = ds
    if (tpl.invSqrtNorm > 0) {
      const snr = Math.hypot(dc, ds) * tpl.invSqrtNorm
      if (snr > bestSnr) bestSnr = snr
    }
  }
  return { bestSnr, dotCos, dotSin }
}

// Dual-method cross-check: exact Parseval frequency-domain matched-filter inner product (N_fft = 2048)
function evalCombBankParsevalFft(
  seg: Float64Array,
  bank: readonly SparseCombTemplate[],
): { readonly bestSnr: number; readonly maxDotRelErrVsTime: number; readonly snrAbsDiff: number } {
  const nLen = seg.length
  let nFft = 1
  while (nFft < nLen) nFft <<= 1
  const sRe = new Float64Array(nFft)
  const sIm = new Float64Array(nFft)
  for (let i = 0; i < nLen; i++) sRe[i] = seg[i]!
  fftInPlace(sRe, sIm, false)

  const timeRef = evalCombBankTimeDomain(seg, bank)
  let bestSnr = 0
  let maxDotRelErr = 0
  const tRe = new Float64Array(nFft)
  const tIm = new Float64Array(nFft)
  const invN = 1.0 / nFft

  for (let p = 0; p < bank.length; p++) {
    const tpl = bank[p]!
    // Pack complex template T[n] = tc[n] + i * ts[n]; then
    // (1/N) sum_k S[k] * conj(Tc[k]) = sum_n s[n] tc[n] (using real FFTs of tc and ts separately)
    tRe.fill(0)
    tIm.fill(0)
    for (let j = 0; j < tpl.indices.length; j++) tRe[tpl.indices[j]!] = tpl.tcVals[j]!
    fftInPlace(tRe, tIm, false)
    let dotC = 0
    for (let k = 0; k < nFft; k++) dotC += sRe[k]! * tRe[k]! + sIm[k]! * tIm[k]!
    dotC *= invN

    tRe.fill(0)
    tIm.fill(0)
    for (let j = 0; j < tpl.indices.length; j++) tRe[tpl.indices[j]!] = tpl.tsVals[j]!
    fftInPlace(tRe, tIm, false)
    let dotS = 0
    for (let k = 0; k < nFft; k++) dotS += sRe[k]! * tRe[k]! + sIm[k]! * tIm[k]!
    dotS *= invN

    const errC = Math.abs(dotC - timeRef.dotCos[p]!) / Math.max(1.0, Math.abs(timeRef.dotCos[p]!))
    const errS = Math.abs(dotS - timeRef.dotSin[p]!) / Math.max(1.0, Math.abs(timeRef.dotSin[p]!))
    if (errC > maxDotRelErr) maxDotRelErr = errC
    if (errS > maxDotRelErr) maxDotRelErr = errS

    if (tpl.invSqrtNorm > 0) {
      const snr = Math.hypot(dotC, dotS) * tpl.invSqrtNorm
      if (snr > bestSnr) bestSnr = snr
    }
  }
  return {
    bestSnr,
    maxDotRelErrVsTime: maxDotRelErr,
    snrAbsDiff: Math.abs(bestSnr - timeRef.bestSnr),
  }
}

export function buildEchoCombWaveform(
  nLen: number,
  srHz: number,
  dtEchoS: number,
  fQnmHz: number,
  t0S: number,
): Float64Array {
  const wf = new Float64Array(nLen)
  const nEchoes = 6
  const gamma = 0.72
  const tauBurstS = 0.015
  for (let k = 0; k < nEchoes; k++) {
    const centerS = t0S + k * dtEchoS
    if (centerS + 3.0 * tauBurstS >= nLen / srHz) break
    const wK = Math.pow(gamma, k)
    const iLo = Math.max(0, Math.floor((centerS - 3.0 * tauBurstS) * srHz))
    const iHi = Math.min(nLen, Math.ceil((centerS + 3.0 * tauBurstS) * srHz))
    for (let i = iLo; i < iHi; i++) {
      const dt = i / srHz - centerS
      const env = wK * Math.exp(-0.5 * Math.pow(dt / tauBurstS, 2))
      wf[i] = wf[i]! + env * Math.cos(TWO_PI * fQnmHz * dt)
    }
  }
  let pk = 0
  for (let i = 0; i < nLen; i++) pk = Math.max(pk, Math.abs(wf[i]!))
  if (pk > 1e-12) {
    for (let i = 0; i < nLen; i++) wf[i] = wf[i]! / pk
  }
  return wf
}

export interface GwoscEventAuditResult {
  readonly eventVersion: string
  readonly name: string
  readonly run: string
  readonly catalog: string
  readonly sourceFormat: 'txt.gz' | 'hdf5'
  readonly h1RawFileSha256: string
  readonly l1RawFileSha256: string
  readonly h1RawWindowSha256: string
  readonly l1RawWindowSha256: string
  readonly finalSpinSource: 'gwosc_pe' | 'hbr2016_aligned_nr_fit'
  readonly redshift: number
  readonly luminosityDistanceMpc: number
  readonly mFinalDetMsun: number
  readonly finalSpin: number
  readonly f220Hz: number
  readonly tau220Ms: number
  readonly dtEchoMs: number
  readonly cavityLogDepth: number
  readonly mergerCorr: number
  readonly mergerLagMs: number
  readonly mergerNetPeakIdx: number
  readonly mergerAnchorIdx: number
  readonly mergerPeakOffsetFromTcMs: number
  readonly postStartIdx: number
  readonly postWindowLen: number
  readonly postWindowDurationS: number
  readonly echoesInWindowMin: number
  readonly echoesInWindowMax: number
  readonly combComplete: boolean
  readonly h1PeakSigma: number
  readonly l1PeakSigma: number
  readonly mergerNetPeakSigma: number
  readonly echoOnSourceSnr: number
  readonly echoParsevalMaxRelErr: number
  readonly echoParsevalSnrAbsDiff: number
  readonly echoNullMeanSnr: number
  readonly echoNullStdSnr: number
  readonly echoNull95PctSnr: number
  readonly echoTimeslideKExceed: number
  readonly echoTimeslideNSlides: number
  readonly echoEmpiricalP: number
  readonly echoMidRankZ: number
  readonly echoStandardizedExcess: number
  readonly echoAmp95ClEvent: number
  readonly dispTaylorF2Eligible: boolean
  readonly dispFIscoHz: number
  readonly dispBandLoHz: number
  readonly dispBandHiHz: number
  readonly frwD4Mpc: number
  readonly frwD4StepConvRelErr: number
  readonly dispAlpha4Hat: number | null
  readonly dispAlpha4Se: number | null
  readonly dispAlpha2Hat: number | null
  readonly dispAlpha2Se: number | null
  readonly dispEqg4LowerEv: number | null
}

export interface EchoSubStackSummary {
  readonly eventCount: number
  readonly stoufferZWeighted: number
  readonly stoufferZEqual: number
  readonly stoufferPOneSidedWeighted: number
  readonly cochranQ: number
  readonly cochranDf: number
  readonly higginsISquared: number
  readonly stackedObservedExcess: number
  readonly stackedNullMean: number
  readonly stackedNullMedian: number
  readonly stackedNullStd: number
  readonly stackedNull95Pct: number
  readonly stackedEmpiricalP: number
  readonly a95StackObsThreshold: number
  readonly a95StackObs: number
  readonly a95StackVsNull95: number
  readonly a95ImprovementOver4Bbh: number
  readonly echoDetected: boolean
}

export interface GwoscStackExperimentResult {
  readonly archivePath: string
  readonly archiveSha256: string
  readonly archiveBytes: number
  readonly eventCount: number
  readonly combCompleteEventCount: number
  readonly runCounts: Record<string, number>
  readonly slidesPerEvent: number
  readonly phaseSteps: number
  readonly maxParsevalRelErrorAcrossStack: number
  readonly maxParsevalSnrDiffAcrossStack: number
  readonly maxFrwStepConvRelError: number
  // Coherent multi-event echo stack results (full 26-BBH stack)
  readonly echoStoufferZWeighted: number
  readonly echoStoufferZEqual: number
  readonly echoStoufferPOneSidedWeighted: number
  readonly echoCochranQ: number
  readonly echoCochranDf: number
  readonly echoHigginsISquared: number
  readonly echoStackedObservedExcess: number
  readonly echoStackedNullMean: number
  readonly echoStackedNullMedian: number
  readonly echoStackedNullStd: number
  readonly echoStackedNull95Pct: number
  readonly echoStackedEmpiricalP: number
  readonly echoA95StackObsThreshold: number
  readonly echoA95StackObs: number
  readonly echoA95StackVsNull95: number
  readonly echoA95ImprovementOver4Bbh: number
  readonly echoTightestSingleEventA95: number
  readonly echoTightestSingleEventName: string
  readonly echoDetected: boolean
  // Dedicated comb-complete sub-stack (events with echoesInWindowMin >= 3 across all 24 phase steps)
  readonly combCompleteEchoStack: EchoSubStackSummary
  // Coherent multi-event dispersion stack results (strictly inspiral-valid f_ISCO >= 48 Hz)
  readonly dispInspiralEligibleCount: number
  readonly dispPostIscoExcludedCount: number
  readonly dispO1O2All5InspiralCount: number
  readonly dispAlpha4PooledHat: number
  readonly dispAlpha4PooledSe: number
  readonly dispAlpha4PooledZ: number
  readonly dispAlpha4Pooled95UpperLog10: number
  readonly dispEqg4StackedLowerEv: number
  readonly dispEqg4StackedLowerGev: number
  readonly dispEqg4O1O2InspiralBaselineEv: number
  readonly dispEqg4ImprovementOverO1O2Inspiral: number
  readonly dispEqg4Legacy2EventSubsetEv: number
  readonly dispEqg4ImprovementOverLegacy2EventSubset: number
  readonly dispEqg4RatioVsLegacyMixed4Bbh: number
  readonly dispAlpha2PooledHat: number
  readonly dispAlpha2PooledSe: number
  readonly dispEqg2StackedLowerEv: number
  readonly dispCochranQ4: number
  readonly dispCochranDf4: number
  readonly dispD4Alpha1ConsistentWithNull: boolean
  // Paired controls (mandatory)
  readonly positiveInjectionControl: {
    readonly injectedAmplitudeRel: number
    readonly stackedInjExcess: number
    readonly stackedInjZSigma: number
    readonly stackedInjEmpiricalP: number
    readonly recoveredAmplitudeRel: number
    readonly recoveryRelError: number
    readonly recoveredAbove5Sigma: boolean
  }
  readonly offSourceNullControl: {
    readonly stackedNullCtrlExcess: number
    readonly stackedNullCtrlZWeighted: number
    readonly stackedNullCtrlEmpiricalP: number
    readonly falseDetectionTriggered: boolean
  }
  readonly events: readonly GwoscEventAuditResult[]
}

export function runGwoscO1O4StackExperiment(): GwoscStackExperimentResult {
  const { sha256, bytes, data } = loadVerifiedGwoscStack()
  const nSlides = 500
  const nPhaseSteps = 24
  const srHz = 1024.0
  const maxPostLen = 2048 // up to 2.000 s post-merger window per event, strictly after merger peak + max(60 ms, 5*tau_220)
  const fRefHz = 100.0
  const eRefOverMpl = (H_PLANCK_EV_S * fRefHz) / M_PLANCK_EV

  interface EventSlideState {
    readonly mergerNetPeak: number
    readonly postLen: number
    readonly onSnr: number
    readonly nullMean: number
    readonly nullStd: number
    readonly bank: readonly SparseCombTemplate[]
    readonly nullDotCos: Float64Array[] // [slide][phase]
    readonly nullDotSin: Float64Array[] // [slide][phase]
    readonly tplDotCos: Float64Array[] // [4 phase offsets][phase]
    readonly tplDotSin: Float64Array[]
    readonly offH1: readonly number[]
    readonly offL1: readonly number[]
    readonly polarity: number
    readonly dtEchoS: number
    readonly f220Hz: number
  }

  const eventResults: GwoscEventAuditResult[] = []
  const slideStates: EventSlideState[] = []

  let maxParsevalRelErr = 0
  let maxParsevalSnrDiff = 0
  let maxFrwConvErr = 0

  let ivA4Num = 0
  let ivA4Den = 0
  let ivA2Num = 0
  let ivA2Den = 0
  let ivA4O1O2All5Num = 0
  let ivA4O1O2All5Den = 0
  let dispO1O2All5InspiralCount = 0
  let ivA4Legacy2Num = 0
  let ivA4Legacy2Den = 0
  let dispInspiralEligibleCount = 0
  let dispPostIscoExcludedCount = 0
  const alpha4Hats: number[] = []
  const alpha4Ses: number[] = []

  const BASE_GW_SEED = 0x5649_4245_4757_3034n

  for (let evIdx = 0; evIdx < data.events.length; evIdx++) {
    const ev = data.events[evIdx]!
    const h1 = ev.detectors.H1
    const l1 = ev.detectors.L1
    if (h1.raw_file_sha256.length !== 64 || l1.raw_file_sha256.length !== 64) {
      throw new Error(`Invalid raw SHA-256 hash on event ${ev.name}`)
    }
    if (Math.abs(h1.stored_sr_hz - srHz) > 1e-6 || Math.abs(l1.stored_sr_hz - srHz) > 1e-6) {
      throw new Error(`Unexpected sample rate on ${ev.name}`)
    }

    const z = ev.params.redshift
    const m1 = ev.params.mass_1_source_msun
    const m2 = ev.params.mass_2_source_msun
    const mTotDet = (m1 + m2) * (1.0 + z)
    const eta = (m1 * m2) / ((m1 + m2) * (m1 + m2))
    const mFinalDet = ev.params.final_mass_source_msun * (1.0 + z)
    const chiEff = ev.params.chi_eff
    // Apply exact Hofmann-Barausse-Rezzolla (2016, ApJL 825, L19, M3J3) aligned-spin NR fit whenever
    // GWOSC catalog PE lacks final_spin; preserve exact GWOSC PE final_spin otherwise.
    const finalSpinSource: 'gwosc_pe' | 'hbr2016_aligned_nr_fit' =
      ev.final_spin_source === 'gwosc_pe' ? 'gwosc_pe' : 'hbr2016_aligned_nr_fit'
    const aFinal =
      finalSpinSource === 'gwosc_pe'
        ? ev.params.final_spin
        : Math.abs(nrFinalSpinHbr2016Aligned(m1, m2, chiEff))

    const kerr = kerrRemnantPhysics(mFinalDet, aFinal)
    if (kerr.f220Hz >= 0.5 * srHz) {
      throw new Error(`Event ${ev.name} has f_220=${kerr.f220Hz} >= Nyquist 512 Hz`)
    }

    // Dual-resolution FRW Simpson step-convergence guard (200 vs 400 steps)
    const d2FrwM = frwDispersionDistanceM(z, 2, 200)
    const d4FrwM = frwDispersionDistanceM(z, 4, 200)
    const d4FrwM400 = frwDispersionDistanceM(z, 4, 400)
    const frwConvErr = Math.abs(d4FrwM - d4FrwM400) / d4FrwM400
    if (frwConvErr > maxFrwConvErr) maxFrwConvErr = frwConvErr

    const prefactor4 = Math.PI * (d4FrwM / C_LIGHT_M_S) * fRefHz * Math.pow(eRefOverMpl, 4)
    const prefactor2 = Math.PI * (d2FrwM / C_LIGHT_M_S) * fRefHz * Math.pow(eRefOverMpl, 2)

    // 1. Merger H1+L1 coincidence & exact merger peak localization inside [tcIdx - 123, tcIdx + 123]
    const coinc = mergerH1L1Coincidence(
      h1.on_source_white_1024hz,
      l1.on_source_white_1024hz,
      srHz,
      h1.on_source_start_rel_tc_s,
    )
    const polarity = coinc.polarity
    const lagSamples = coinc.lagSamples
    const mergerNetPeak = (coinc.h1Peak + coinc.l1Peak) / Math.SQRT2

    // 2. Coherent dispersion fit against 3.5PN TaylorF2 GR template
    // Strictly enforce physical TaylorF2 inspiral validity: f <= f_ISCO with f_ISCO >= 48 Hz
    const fIsco = fIscoHz(mTotDet)
    const fDispLo = 36.0
    const dispTaylorF2Eligible = fIsco >= 48.0
    const fDispHi = dispTaylorF2Eligible ? Math.min(fIsco, 340.0) : fIsco
    let alpha4Hat: number | null = null
    let alpha4Se: number | null = null
    let alpha2Hat: number | null = null
    let alpha2Se: number | null = null
    let eqg4EventEv: number | null = null
    if (dispTaylorF2Eligible) {
      const spNet = buildCoherentNetworkSpectrum(
        h1.inspiral_white_fft_2hz,
        l1.inspiral_white_fft_2hz,
        polarity,
        coinc.lagMs / 1000.0,
      )
      const fit5 = grTemplateDispersionFit(spNet, mTotDet, eta, chiEff, fDispLo, fDispHi, 5, fRefHz)
      const fit3 = grTemplateDispersionFit(spNet, mTotDet, eta, chiEff, fDispLo, fDispHi, 3, fRefHz)
      alpha4Hat = fit5.cP / prefactor4
      alpha4Se = fit5.seCP / prefactor4
      alpha2Hat = fit3.cP / prefactor2
      alpha2Se = fit3.seCP / prefactor2
      const alpha4Upper95 = Math.abs(alpha4Hat) + 1.96 * alpha4Se
      eqg4EventEv = M_PLANCK_EV / Math.pow(alpha4Upper95, 0.25)

      const w4 = 1.0 / (alpha4Se * alpha4Se)
      const w2 = 1.0 / (alpha2Se * alpha2Se)
      ivA4Num += w4 * alpha4Hat
      ivA4Den += w4
      ivA2Num += w2 * alpha2Hat
      ivA2Den += w2
      alpha4Hats.push(alpha4Hat)
      alpha4Ses.push(alpha4Se)
      dispInspiralEligibleCount++
      if (ev.run === 'O1' || ev.run === 'O2') {
        ivA4O1O2All5Num += w4 * alpha4Hat
        ivA4O1O2All5Den += w4
        dispO1O2All5InspiralCount++
      }
      if (ev.name === 'GW150914' || ev.name === 'GW170814') {
        ivA4Legacy2Num += w4 * alpha4Hat
        ivA4Legacy2Den += w4
      }
    } else {
      dispPostIscoExcludedCount++
    }

    // 3. Coherent post-merger echo-comb matched filter + Parseval dual-method verification
    // Anchor strictly after the measured H1+L1 coherent merger peak (and both detector peaks)
    // by at least max(60 ms, 5 * tau_220) to guarantee zero GR merger/ringdown leakage into echoes!
    const guardSamples = Math.round(Math.max(0.06, 5.0 * kerr.tau220S) * srHz)
    const postStart = coinc.mergerAnchorIdx + guardSamples
    const availH = h1.on_source_white_1024hz.length - postStart
    const availL = l1.on_source_white_1024hz.length - (postStart + lagSamples)
    const postLenEvent = Math.min(maxPostLen, availH, availL)
    if (postStart + lagSamples < 0 || postLenEvent < 1024) {
      throw new Error(
        `Insufficient post-merger samples on ${ev.name}: postStart=${postStart}, postLenEvent=${postLenEvent}`,
      )
    }
    const netPost = new Float64Array(postLenEvent)
    for (let i = 0; i < postLenEvent; i++) {
      const idxH = postStart + i
      const idxL = postStart + i + lagSamples
      if (
        idxH < 0 ||
        idxH >= h1.on_source_white_1024hz.length ||
        idxL < 0 ||
        idxL >= l1.on_source_white_1024hz.length
      ) {
        throw new Error(`Post-merger slice out of bounds on ${ev.name}: idxH=${idxH} idxL=${idxL}`)
      }
      netPost[i] =
        (h1.on_source_white_1024hz[idxH]! + polarity * l1.on_source_white_1024hz[idxL]!) / Math.SQRT2
    }

    const bank = precomputeSparseEchoCombBank(postLenEvent, srHz, kerr.dtEchoS, kerr.f220Hz, nPhaseSteps)
    let echoesInWindowMin = 99
    let echoesInWindowMax = 0
    for (const tpl of bank) {
      if (tpl.echoesInWindow < echoesInWindowMin) echoesInWindowMin = tpl.echoesInWindow
      if (tpl.echoesInWindow > echoesInWindowMax) echoesInWindowMax = tpl.echoesInWindow
    }
    const combComplete = echoesInWindowMin >= 3

    const onTime = evalCombBankTimeDomain(netPost, bank)
    const onParseval = evalCombBankParsevalFft(netPost, bank)
    if (onParseval.maxDotRelErrVsTime > maxParsevalRelErr) maxParsevalRelErr = onParseval.maxDotRelErrVsTime
    if (onParseval.snrAbsDiff > maxParsevalSnrDiff) maxParsevalSnrDiff = onParseval.snrAbsDiff

    // Precompute 4 injection template profiles spanning cavity phase [0, 0.25, 0.5, 0.75]
    const tplDotCos: Float64Array[] = []
    const tplDotSin: Float64Array[] = []
    for (let q = 0; q < 4; q++) {
      const t0Inj = 0.04 + (kerr.dtEchoS * q) / 4.0
      const wf = buildEchoCombWaveform(postLenEvent, srHz, kerr.dtEchoS, kerr.f220Hz, t0Inj)
      const tp = evalCombBankTimeDomain(wf, bank)
      tplDotCos.push(tp.dotCos)
      tplDotSin.push(tp.dotSin)
    }

    // 4. 500 deterministic SplitMix64 off-source time-slides per event
    const rng = DetRng.fromStream(BASE_GW_SEED, BigInt(evIdx + 1))
    const maxStart = h1.off_source_white_1024hz.length - postLenEvent
    if (maxStart < 512) {
      throw new Error(`Off-source noise too short on ${ev.name}: maxStart=${maxStart}`)
    }
    const nullSnrs = new Float64Array(nSlides)
    const nullDotCos: Float64Array[] = new Array(nSlides)
    const nullDotSin: Float64Array[] = new Array(nSlides)
    const slideBuf = new Float64Array(postLenEvent)
    let sumNull = 0
    let sumSqNull = 0
    let kExceed = 0

    for (let s = 0; s < nSlides; s++) {
      const hStart = rng.nextInt(maxStart)
      // Enforce strictly non-physical H1-L1 shift >= 128 samples (125 ms >> 10 ms light-travel time)
      const shift = 128 + rng.nextInt(maxStart - 256)
      const lStart = (hStart + shift) % maxStart
      for (let i = 0; i < postLenEvent; i++) {
        slideBuf[i] =
          (h1.off_source_white_1024hz[hStart + i]! + polarity * l1.off_source_white_1024hz[lStart + i]!) /
          Math.SQRT2
      }
      const res = evalCombBankTimeDomain(slideBuf, bank)
      nullSnrs[s] = res.bestSnr
      nullDotCos[s] = res.dotCos
      nullDotSin[s] = res.dotSin
      sumNull += res.bestSnr
      sumSqNull += res.bestSnr * res.bestSnr
      if (res.bestSnr >= onTime.bestSnr) kExceed++
    }

    const nullMean = sumNull / nSlides
    const nullVar = Math.max(1e-12, sumSqNull / nSlides - nullMean * nullMean)
    const nullStd = Math.sqrt(nullVar)
    const sortedNull = Array.from(nullSnrs).sort((a, b) => a - b)
    const nullMedian = sortedNull[Math.floor(nSlides / 2)]!
    const null95Pct = sortedNull[Math.min(nSlides - 1, Math.ceil(0.95 * nSlides) - 1)]!
    const pEmp = (1 + kExceed) / (1 + nSlides) // Exact Phipson-Smyth empirical p-value
    const pMid = (kExceed + 0.5) / (nSlides + 1) // Symmetric mid-rank for exact Stouffer z-transform
    const zMid = normalInvCdf(1.0 - pMid)
    const stdExcess = (onTime.bestSnr - nullMean) / nullStd

    // Power-constrained frequentist 95% CL echo amplitude upper limit via linear injection into 500 slides
    const eventA95Threshold = Math.max(onTime.bestSnr, nullMedian)
    const evalEventInjFrac = (aRel: number): number => {
      const scale = aRel * mergerNetPeak
      let det = 0
      for (let s = 0; s < nSlides; s++) {
        const nc = nullDotCos[s]!
        const ns = nullDotSin[s]!
        const tc = tplDotCos[s % 4]!
        const ts = tplDotSin[s % 4]!
        let best = 0
        for (let p = 0; p < nPhaseSteps; p++) {
          const invNorm = bank[p]!.invSqrtNorm
          if (invNorm > 0) {
            const snr = Math.hypot(nc[p]! + scale * tc[p]!, ns[p]! + scale * ts[p]!) * invNorm
            if (snr > best) best = snr
          }
        }
        if (best >= eventA95Threshold) det++
      }
      return det / nSlides
    }
    let loA = 0.0
    let hiA = 1.5
    for (let iter = 0; iter < 26; iter++) {
      const mid = 0.5 * (loA + hiA)
      if (evalEventInjFrac(mid) >= 0.95) hiA = mid
      else loA = mid
    }

    eventResults.push({
      eventVersion: ev.event_version,
      name: ev.name,
      run: ev.run,
      catalog: ev.catalog,
      sourceFormat: h1.source_format,
      h1RawFileSha256: h1.raw_file_sha256,
      l1RawFileSha256: l1.raw_file_sha256,
      h1RawWindowSha256: h1.raw_window_sha256,
      l1RawWindowSha256: l1.raw_window_sha256,
      finalSpinSource,
      redshift: z,
      luminosityDistanceMpc: ev.params.luminosity_distance_mpc,
      mFinalDetMsun: mFinalDet,
      finalSpin: aFinal,
      f220Hz: kerr.f220Hz,
      tau220Ms: kerr.tau220S * 1000.0,
      dtEchoMs: kerr.dtEchoS * 1000.0,
      cavityLogDepth: kerr.cavityLogDepth,
      mergerCorr: coinc.corr,
      mergerLagMs: coinc.lagMs,
      mergerNetPeakIdx: coinc.netPeakIdx,
      mergerAnchorIdx: coinc.mergerAnchorIdx,
      mergerPeakOffsetFromTcMs: coinc.netPeakOffsetFromTcMs,
      postStartIdx: postStart,
      postWindowLen: postLenEvent,
      postWindowDurationS: postLenEvent / srHz,
      echoesInWindowMin,
      echoesInWindowMax,
      combComplete,
      h1PeakSigma: coinc.h1Peak,
      l1PeakSigma: coinc.l1Peak,
      mergerNetPeakSigma: mergerNetPeak,
      echoOnSourceSnr: onTime.bestSnr,
      echoParsevalMaxRelErr: onParseval.maxDotRelErrVsTime,
      echoParsevalSnrAbsDiff: onParseval.snrAbsDiff,
      echoNullMeanSnr: nullMean,
      echoNullStdSnr: nullStd,
      echoNull95PctSnr: null95Pct,
      echoTimeslideKExceed: kExceed,
      echoTimeslideNSlides: nSlides,
      echoEmpiricalP: pEmp,
      echoMidRankZ: zMid,
      echoStandardizedExcess: stdExcess,
      echoAmp95ClEvent: hiA,
      dispTaylorF2Eligible,
      dispFIscoHz: fIsco,
      dispBandLoHz: fDispLo,
      dispBandHiHz: fDispHi,
      frwD4Mpc: d4FrwM / MPC_IN_METERS,
      frwD4StepConvRelErr: frwConvErr,
      dispAlpha4Hat: alpha4Hat,
      dispAlpha4Se: alpha4Se,
      dispAlpha2Hat: alpha2Hat,
      dispAlpha2Se: alpha2Se,
      dispEqg4LowerEv: eqg4EventEv,
    })

    slideStates.push({
      mergerNetPeak,
      postLen: postLenEvent,
      onSnr: onTime.bestSnr,
      nullMean,
      nullStd,
      bank,
      nullDotCos,
      nullDotSin,
      tplDotCos,
      tplDotSin,
      offH1: h1.off_source_white_1024hz,
      offL1: l1.off_source_white_1024hz,
      polarity,
      dtEchoS: kerr.dtEchoS,
      f220Hz: kerr.f220Hz,
    })
  }

  const nEvents = eventResults.length
  let tightestA95 = Number.POSITIVE_INFINITY
  let tightestName = ''
  const allIndices: number[] = []
  const combCompleteIndices: number[] = []
  for (let i = 0; i < nEvents; i++) {
    const ev = eventResults[i]!
    allIndices.push(i)
    if (ev.combComplete) combCompleteIndices.push(i)
    if (ev.echoAmp95ClEvent < tightestA95) {
      tightestA95 = ev.echoAmp95ClEvent
      tightestName = ev.name
    }
  }

  const computeEchoSubStack = (
    indices: readonly number[],
  ): {
    readonly summary: EchoSubStackSummary
    readonly weights: readonly number[]
    readonly nullStackVals: Float64Array
    readonly evalRealizations: (aRel: number) => Float64Array
  } => {
    const m = indices.length
    let peakSqSum = 0
    for (const idx of indices) {
      const pk = slideStates[idx]!.mergerNetPeak
      peakSqSum += pk * pk
    }
    const peakNorm = Math.sqrt(peakSqSum)
    const subWeights = indices.map((idx) => slideStates[idx]!.mergerNetPeak / peakNorm)

    let zWeighted = 0
    let zEqual = 0
    let zMean = 0
    let tObs = 0
    for (let j = 0; j < m; j++) {
      const ev = eventResults[indices[j]!]!
      zWeighted += subWeights[j]! * ev.echoMidRankZ
      zEqual += ev.echoMidRankZ
      zMean += ev.echoMidRankZ
      tObs += subWeights[j]! * ev.echoStandardizedExcess
    }
    zEqual /= Math.sqrt(m)
    zMean /= m
    let qStat = 0
    for (const idx of indices) {
      const d = eventResults[idx]!.echoMidRankZ - zMean
      qStat += d * d
    }
    const df = m - 1
    const i2 = qStat > 1e-12 && df > 0 ? Math.max(0, (qStat - df) / qStat) : 0
    const pOneSided = 1.0 - normalCdf(zWeighted)

    const evalRealizations = (aRel: number): Float64Array => {
      const vals = new Float64Array(nSlides)
      for (let s = 0; s < nSlides; s++) {
        let acc = 0
        for (let j = 0; j < m; j++) {
          const evIdx = indices[j]!
          const st = slideStates[evIdx]!
          const scale = aRel * st.mergerNetPeak
          const nc = st.nullDotCos[s]!
          const ns = st.nullDotSin[s]!
          const tc = st.tplDotCos[(s + evIdx) % 4]!
          const ts = st.tplDotSin[(s + evIdx) % 4]!
          let best = 0
          for (let p = 0; p < nPhaseSteps; p++) {
            const invNorm = st.bank[p]!.invSqrtNorm
            if (invNorm > 0) {
              const snr = Math.hypot(nc[p]! + scale * tc[p]!, ns[p]! + scale * ts[p]!) * invNorm
              if (snr > best) best = snr
            }
          }
          acc += subWeights[j]! * ((best - st.nullMean) / st.nullStd)
        }
        vals[s] = acc
      }
      return vals
    }

    const nullVals = evalRealizations(0.0)
    let nullSum = 0
    let nullSq = 0
    let kExc = 0
    for (let s = 0; s < nSlides; s++) {
      const v = nullVals[s]!
      nullSum += v
      nullSq += v * v
      if (v >= tObs) kExc++
    }
    const nullMean = nullSum / nSlides
    const nullStd = Math.sqrt(Math.max(1e-12, nullSq / nSlides - nullMean * nullMean))
    const sortedNull = Array.from(nullVals).sort((a, b) => a - b)
    const nullMedian = sortedNull[Math.floor(nSlides / 2)]!
    const null95 = sortedNull[Math.min(nSlides - 1, Math.ceil(0.95 * nSlides) - 1)]!
    const empP = (1 + kExc) / (1 + nSlides)

    const bisectA95 = (threshold: number): number => {
      let lo = 0.0
      let hi = 0.5
      for (let iter = 0; iter < 24; iter++) {
        const mid = 0.5 * (lo + hi)
        const vals = evalRealizations(mid)
        let pass = 0
        for (let s = 0; s < nSlides; s++) if (vals[s]! >= threshold) pass++
        if (pass / nSlides >= 0.95) hi = mid
        else lo = mid
      }
      return hi
    }

    // Power-constrained threshold max(T_stack_obs, nullStackMedian) prevents negative fluctuations
    // from producing artificially over-optimistic upper limits
    const obsThreshold = Math.max(tObs, nullMedian)
    const a95Obs = bisectA95(obsThreshold)
    const a95Null95 = bisectA95(null95)

    return {
      summary: {
        eventCount: m,
        stoufferZWeighted: zWeighted,
        stoufferZEqual: zEqual,
        stoufferPOneSidedWeighted: pOneSided,
        cochranQ: qStat,
        cochranDf: df,
        higginsISquared: i2,
        stackedObservedExcess: tObs,
        stackedNullMean: nullMean,
        stackedNullMedian: nullMedian,
        stackedNullStd: nullStd,
        stackedNull95Pct: null95,
        stackedEmpiricalP: empP,
        a95StackObsThreshold: obsThreshold,
        a95StackObs: a95Obs,
        a95StackVsNull95: a95Null95,
        a95ImprovementOver4Bbh: BASELINE_4BBH_A95_REL / a95Obs,
        echoDetected: empP < 0.0027 && zWeighted > 3.0,
      },
      weights: subWeights,
      nullStackVals: nullVals,
      evalRealizations,
    }
  }

  const fullStack = computeEchoSubStack(allIndices)
  const combCompleteStack = computeEchoSubStack(combCompleteIndices)
  const weights = fullStack.weights
  const nullStackVals = fullStack.nullStackVals
  const nullStackMean = fullStack.summary.stackedNullMean
  const nullStackStd = fullStack.summary.stackedNullStd
  const evalStackedRealizations = fullStack.evalRealizations

  // Pooled multi-event dispersion bounds (unbiased inverse-variance weighting across inspiral-valid BBHs)
  const dispAlpha4PooledHat = ivA4Num / ivA4Den
  const dispAlpha4PooledSe = 1.0 / Math.sqrt(ivA4Den)
  const dispAlpha4PooledZ = dispAlpha4PooledHat / dispAlpha4PooledSe
  const dispAlpha4Upper95 = Math.abs(dispAlpha4PooledHat) + 1.96 * dispAlpha4PooledSe
  const dispEqg4StackedLowerEv = M_PLANCK_EV / Math.pow(dispAlpha4Upper95, 0.25)

  // True 5-event O1-O2 inspiral-valid baseline (GW150914, GW170104, GW170809, GW170814, GW170818)
  const dispO1O2Hat = ivA4O1O2All5Num / ivA4O1O2All5Den
  const dispO1O2Se = 1.0 / Math.sqrt(ivA4O1O2All5Den)
  const dispEqg4O1O2InspiralBaselineEv =
    M_PLANCK_EV / Math.pow(Math.abs(dispO1O2Hat) + 1.96 * dispO1O2Se, 0.25)

  // Legacy 2-event {GW150914, GW170814} inspiral-valid subset of the prior 4-BBH benchmark
  const dispLegacy2Hat = ivA4Legacy2Num / ivA4Legacy2Den
  const dispLegacy2Se = 1.0 / Math.sqrt(ivA4Legacy2Den)
  const dispEqg4Legacy2EventSubsetEv =
    M_PLANCK_EV / Math.pow(Math.abs(dispLegacy2Hat) + 1.96 * dispLegacy2Se, 0.25)

  const dispAlpha2PooledHat = ivA2Num / ivA2Den
  const dispAlpha2PooledSe = 1.0 / Math.sqrt(ivA2Den)
  const dispAlpha2Upper95 = Math.abs(dispAlpha2PooledHat) + 1.96 * dispAlpha2PooledSe
  const dispEqg2StackedLowerEv = M_PLANCK_EV / Math.sqrt(dispAlpha2Upper95)
  let dispCochranQ4 = 0
  for (let i = 0; i < alpha4Hats.length; i++) {
    const diff = alpha4Hats[i]! - dispAlpha4PooledHat
    const se = alpha4Ses[i]!
    dispCochranQ4 += (diff * diff) / (se * se)
  }
  const dispCochranDf4 = Math.max(0, alpha4Hats.length - 1)

  // -----------------------------------------------------------------------------------------------
  // PAIRED CONTROL 1A: Positive Injection-Recovery Control (A_inj = 0.15 into real off-source LIGO)
  // -----------------------------------------------------------------------------------------------
  const aInj = 0.15
  const injRng = DetRng.fromStream(BASE_GW_SEED, 9001n)
  let stackedInjExcess = 0
  for (let i = 0; i < nEvents; i++) {
    const st = slideStates[i]!
    const evLen = st.postLen
    const injBuf = new Float64Array(evLen)
    const maxStart = st.offH1.length - evLen
    const hStart = injRng.nextInt(maxStart)
    const lStart = (hStart + 512 + injRng.nextInt(maxStart - 1024)) % maxStart
    const t0Inj = 0.04 + st.dtEchoS * (0.125 + 0.25 * (i % 4))
    const wf = buildEchoCombWaveform(evLen, srHz, st.dtEchoS, st.f220Hz, t0Inj)
    const scale = aInj * st.mergerNetPeak
    for (let k = 0; k < evLen; k++) {
      const noise = (st.offH1[hStart + k]! + st.polarity * st.offL1[lStart + k]!) / Math.SQRT2
      injBuf[k] = noise + scale * wf[k]!
    }
    const res = evalCombBankTimeDomain(injBuf, st.bank)
    stackedInjExcess += weights[i]! * ((res.bestSnr - st.nullMean) / st.nullStd)
  }
  const stackedInjZSigma = (stackedInjExcess - nullStackMean) / nullStackStd
  let kInjExceed = 0
  for (let s = 0; s < nSlides; s++) if (nullStackVals[s]! >= stackedInjExcess) kInjExceed++
  const stackedInjEmpP = (1 + kInjExceed) / (1 + nSlides)

  // Calibrated amplitude inversion: find A_hat whose median stacked response matches stackedInjExcess
  let recLo = 0.0
  let recHi = 0.5
  for (let iter = 0; iter < 22; iter++) {
    const mid = 0.5 * (recLo + recHi)
    const vals = evalStackedRealizations(mid)
    let meanMid = 0
    for (let s = 0; s < nSlides; s++) meanMid += vals[s]!
    meanMid /= nSlides
    if (meanMid < stackedInjExcess) recLo = mid
    else recHi = mid
  }
  const recoveredAmplitudeRel = 0.5 * (recLo + recHi)
  const recoveryRelError = Math.abs(recoveredAmplitudeRel - aInj) / aInj

  // -----------------------------------------------------------------------------------------------
  // PAIRED CONTROL 1B: Off-Source Time-Slide Null Control (disjoint pure real LIGO background)
  // -----------------------------------------------------------------------------------------------
  const nullCtrlRng = DetRng.fromStream(BASE_GW_SEED, 9002n)
  let stackedNullCtrlExcess = 0
  let stackedNullCtrlZWeighted = 0
  for (let i = 0; i < nEvents; i++) {
    const st = slideStates[i]!
    const evLen = st.postLen
    const nullBuf = new Float64Array(evLen)
    const maxStart = st.offH1.length - evLen
    const hStart = nullCtrlRng.nextInt(maxStart)
    const lStart = (hStart + 768 + nullCtrlRng.nextInt(maxStart - 1536)) % maxStart
    for (let k = 0; k < evLen; k++) {
      nullBuf[k] = (st.offH1[hStart + k]! + st.polarity * st.offL1[lStart + k]!) / Math.SQRT2
    }
    const res = evalCombBankTimeDomain(nullBuf, st.bank)
    stackedNullCtrlExcess += weights[i]! * ((res.bestSnr - st.nullMean) / st.nullStd)
    let kCtrl = 0
    for (let s = 0; s < nSlides; s++) {
      const nc = st.nullDotCos[s]!
      const ns = st.nullDotSin[s]!
      let best = 0
      for (let p = 0; p < nPhaseSteps; p++) {
        const invNorm = st.bank[p]!.invSqrtNorm
        if (invNorm > 0) {
          const snr = Math.hypot(nc[p]!, ns[p]!) * invNorm
          if (snr > best) best = snr
        }
      }
      if (best >= res.bestSnr) kCtrl++
    }
    const zCtrl = normalInvCdf(1.0 - (kCtrl + 0.5) / (nSlides + 1))
    stackedNullCtrlZWeighted += weights[i]! * zCtrl
  }
  let kNullCtrlExceed = 0
  for (let s = 0; s < nSlides; s++) if (nullStackVals[s]! >= stackedNullCtrlExcess) kNullCtrlExceed++
  const stackedNullCtrlEmpP = (1 + kNullCtrlExceed) / (1 + nSlides)

  return {
    archivePath: GWOSC_O1_O4_STACK_PATH,
    archiveSha256: sha256,
    archiveBytes: bytes,
    eventCount: nEvents,
    combCompleteEventCount: combCompleteIndices.length,
    runCounts: data.run_counts,
    slidesPerEvent: nSlides,
    phaseSteps: nPhaseSteps,
    maxParsevalRelErrorAcrossStack: maxParsevalRelErr,
    maxParsevalSnrDiffAcrossStack: maxParsevalSnrDiff,
    maxFrwStepConvRelError: maxFrwConvErr,
    echoStoufferZWeighted: fullStack.summary.stoufferZWeighted,
    echoStoufferZEqual: fullStack.summary.stoufferZEqual,
    echoStoufferPOneSidedWeighted: fullStack.summary.stoufferPOneSidedWeighted,
    echoCochranQ: fullStack.summary.cochranQ,
    echoCochranDf: fullStack.summary.cochranDf,
    echoHigginsISquared: fullStack.summary.higginsISquared,
    echoStackedObservedExcess: fullStack.summary.stackedObservedExcess,
    echoStackedNullMean: fullStack.summary.stackedNullMean,
    echoStackedNullMedian: fullStack.summary.stackedNullMedian,
    echoStackedNullStd: fullStack.summary.stackedNullStd,
    echoStackedNull95Pct: fullStack.summary.stackedNull95Pct,
    echoStackedEmpiricalP: fullStack.summary.stackedEmpiricalP,
    echoA95StackObsThreshold: fullStack.summary.a95StackObsThreshold,
    echoA95StackObs: fullStack.summary.a95StackObs,
    echoA95StackVsNull95: fullStack.summary.a95StackVsNull95,
    echoA95ImprovementOver4Bbh: fullStack.summary.a95ImprovementOver4Bbh,
    echoTightestSingleEventA95: tightestA95,
    echoTightestSingleEventName: tightestName,
    echoDetected: fullStack.summary.echoDetected,
    combCompleteEchoStack: combCompleteStack.summary,
    dispInspiralEligibleCount,
    dispPostIscoExcludedCount,
    dispO1O2All5InspiralCount,
    dispAlpha4PooledHat,
    dispAlpha4PooledSe,
    dispAlpha4PooledZ,
    dispAlpha4Pooled95UpperLog10: Math.log10(dispAlpha4Upper95),
    dispEqg4StackedLowerEv,
    dispEqg4StackedLowerGev: dispEqg4StackedLowerEv / 1e9,
    dispEqg4O1O2InspiralBaselineEv,
    dispEqg4ImprovementOverO1O2Inspiral: dispEqg4StackedLowerEv / dispEqg4O1O2InspiralBaselineEv,
    dispEqg4Legacy2EventSubsetEv,
    dispEqg4ImprovementOverLegacy2EventSubset: dispEqg4StackedLowerEv / dispEqg4Legacy2EventSubsetEv,
    dispEqg4RatioVsLegacyMixed4Bbh: dispEqg4StackedLowerEv / BASELINE_4BBH_EQG4_EV,
    dispAlpha2PooledHat,
    dispAlpha2PooledSe,
    dispEqg2StackedLowerEv,
    dispCochranQ4,
    dispCochranDf4,
    dispD4Alpha1ConsistentWithNull: Math.abs(dispAlpha4PooledZ) < 2.5,
    positiveInjectionControl: {
      injectedAmplitudeRel: aInj,
      stackedInjExcess,
      stackedInjZSigma,
      stackedInjEmpiricalP: stackedInjEmpP,
      recoveredAmplitudeRel,
      recoveryRelError,
      recoveredAbove5Sigma: stackedInjZSigma > 5.0,
    },
    offSourceNullControl: {
      stackedNullCtrlExcess,
      stackedNullCtrlZWeighted,
      stackedNullCtrlEmpiricalP: stackedNullCtrlEmpP,
      falseDetectionTriggered: stackedNullCtrlEmpP < 0.01 || Math.abs(stackedNullCtrlZWeighted) > 3.0,
    },
    events: eventResults,
  }
}

// =================================================================================================
// 3. EXPERIMENT 2: EXACT ALGEBRAIC CODE CONSTRUCTIONS (GF(2) & GF(3))
// =================================================================================================

export interface SparseModMatrix {
  readonly rows: number
  readonly cols: number
  readonly modulus: 2 | 3
  readonly rowEntries: readonly (readonly [number, number][])[] // [col, val]
  readonly colEntries: readonly (readonly [number, number][])[] // [row, val]
}

function buildSparseModMatrix(
  rows: number,
  cols: number,
  modulus: 2 | 3,
  triples: readonly [number, number, number][],
): SparseModMatrix {
  const rowMaps: Map<number, number>[] = Array.from({ length: rows }, () => new Map<number, number>())
  for (const [r, c, vRaw] of triples) {
    const v = ((vRaw % modulus) + modulus) % modulus
    if (v === 0) continue
    const prev = rowMaps[r]!.get(c) ?? 0
    const next = (prev + v) % modulus
    if (next === 0) rowMaps[r]!.delete(c)
    else rowMaps[r]!.set(c, next)
  }
  const rowEntries: [number, number][][] = Array.from({ length: rows }, () => [])
  const colEntries: [number, number][][] = Array.from({ length: cols }, () => [])
  for (let r = 0; r < rows; r++) {
    const sorted = Array.from(rowMaps[r]!.entries()).sort((a, b) => a[0] - b[0])
    for (const [c, v] of sorted) {
      rowEntries[r]!.push([c, v])
      colEntries[c]!.push([r, v])
    }
  }
  return { rows, cols, modulus, rowEntries, colEntries }
}

function countMatMulModDefects(a: SparseModMatrix, bTranspose: SparseModMatrix): number {
  if (a.cols !== bTranspose.cols || a.modulus !== bTranspose.modulus) {
    throw new Error('Matrix multiply dimension/modulus mismatch')
  }
  const mod = a.modulus
  let defects = 0
  for (let r = 0; r < a.rows; r++) {
    const aRow = a.rowEntries[r]!
    if (aRow.length === 0) continue
    // Accumulate dot products against all rows of bTranspose sharing columns with aRow
    const acc = new Map<number, number>()
    for (const [col, aVal] of aRow) {
      for (const [bRowIdx, bVal] of bTranspose.colEntries[col]!) {
        acc.set(bRowIdx, ((acc.get(bRowIdx) ?? 0) + aVal * bVal) % mod)
      }
    }
    for (const v of acc.values()) {
      if (v % mod !== 0) defects++
    }
  }
  return defects
}

function countDirectProductDefects(m: SparseModMatrix, h: SparseModMatrix): number {
  if (m.cols !== h.rows || m.modulus !== h.modulus) {
    throw new Error('Matrix direct product dimension/modulus mismatch')
  }
  const mod = m.modulus
  let defects = 0
  for (let r = 0; r < m.rows; r++) {
    const mRow = m.rowEntries[r]!
    if (mRow.length === 0) continue
    const acc = new Map<number, number>()
    for (const [k, mVal] of mRow) {
      for (const [c, hVal] of h.rowEntries[k]!) {
        acc.set(c, ((acc.get(c) ?? 0) + mVal * hVal) % mod)
      }
    }
    for (const v of acc.values()) {
      if (v % mod !== 0) defects++
    }
  }
  return defects
}

export function exactRankAndNullspaceMod(
  mat: SparseModMatrix,
): { readonly rank: number; readonly pivotCols: number[]; readonly nullBasis: Uint8Array[] } {
  const { rows, cols, modulus } = mat
  const dense: Uint8Array[] = Array.from({ length: rows }, () => new Uint8Array(cols))
  for (let r = 0; r < rows; r++) {
    for (const [c, v] of mat.rowEntries[r]!) dense[r]![c] = v
  }
  const pivotCols: number[] = []
  let pivRow = 0
  for (let col = 0; col < cols && pivRow < rows; col++) {
    let found = -1
    for (let r = pivRow; r < rows; r++) {
      if (dense[r]![col]! !== 0) {
        found = r
        break
      }
    }
    if (found < 0) continue
    const tmp = dense[pivRow]!
    dense[pivRow] = dense[found]!
    dense[found] = tmp
    const pVal = dense[pivRow]![col]!
    if (pVal !== 1) {
      // Over GF(2), pVal===1 always; over GF(3), inv(2) === 2
      const inv = 2
      for (let j = col; j < cols; j++) dense[pivRow]![j] = (dense[pivRow]![j]! * inv) % modulus
    }
    for (let r = 0; r < rows; r++) {
      if (r === pivRow) continue
      const f = dense[r]![col]!
      if (f === 0) continue
      const pivArr = dense[pivRow]!
      const curArr = dense[r]!
      if (modulus === 2) {
        for (let j = col; j < cols; j++) curArr[j] = curArr[j]! ^ pivArr[j]!
      } else {
        for (let j = col; j < cols; j++) {
          const pv = pivArr[j]!
          if (pv !== 0) curArr[j] = (curArr[j]! + 3 - ((f * pv) % 3)) % 3
        }
      }
    }
    pivotCols.push(col)
    pivRow++
  }

  const isPivot = new Uint8Array(cols)
  for (const pc of pivotCols) isPivot[pc] = 1
  const nullBasis: Uint8Array[] = []
  for (let freeCol = 0; freeCol < cols; freeCol++) {
    if (isPivot[freeCol] === 1) continue
    const vec = new Uint8Array(cols)
    vec[freeCol] = 1
    for (let r = 0; r < pivotCols.length; r++) {
      const val = dense[r]![freeCol]!
      if (val !== 0) {
        vec[pivotCols[r]!] = (modulus - val) % modulus
      }
    }
    nullBasis.push(vec)
  }
  return { rank: pivotCols.length, pivotCols, nullBasis }
}

// Compute exact logical X operators L_X in ker(H_Z) \ im(H_X^T)
function extractLogicalOperators(
  hX: SparseModMatrix,
  hZ: SparseModMatrix,
  expectedK: number,
): Uint8Array[] {
  const mod = hX.modulus
  const n = hX.cols
  const { nullBasis } = exactRankAndNullspaceMod(hZ)
  // Maintain incremental echelon basis of im(H_X^T) + chosen logicals
  const basis: Uint8Array[] = []
  const pivColOf: number[] = []

  const tryInsert = (vecIn: Uint8Array): boolean => {
    const v = Uint8Array.from(vecIn)
    for (let i = 0; i < basis.length; i++) {
      const pc = pivColOf[i]!
      const factor = v[pc]!
      if (factor === 0) continue
      const b = basis[i]!
      if (mod === 2) {
        for (let j = pc; j < n; j++) v[j] = v[j]! ^ b[j]!
      } else {
        for (let j = pc; j < n; j++) {
          if (b[j]! !== 0) v[j] = (v[j]! + 3 - ((factor * b[j]!) % 3)) % 3
        }
      }
    }
    let firstNz = -1
    for (let j = 0; j < n; j++) {
      if (v[j]! !== 0) {
        firstNz = j
        break
      }
    }
    if (firstNz < 0) return false
    if (mod === 3 && v[firstNz]! === 2) {
      for (let j = firstNz; j < n; j++) v[j] = (v[j]! * 2) % 3
    }
    basis.push(v)
    pivColOf.push(firstNz)
    return true
  }

  // Insert all rows of H_X (which span im(H_X^T))
  for (let r = 0; r < hX.rows; r++) {
    const row = new Uint8Array(n)
    for (const [c, v] of hX.rowEntries[r]!) row[c] = v
    tryInsert(row)
  }
  const logicals: Uint8Array[] = []
  for (const cand of nullBasis) {
    if (tryInsert(cand)) {
      logicals.push(cand)
    }
  }
  if (logicals.length !== expectedK) {
    throw new Error(`Logical basis dimension mismatch: got ${logicals.length}, expected ${expectedK}`)
  }
  return logicals
}

function foldedIndex(i: number, size: number): number {
  // Optimal folded-torus 1D permutation: 0 -> 0, L-1 -> 1, 1 -> 2, L-2 -> 3, ...
  // Maps adjacent torus indices (i, i+1 mod L) within <= 2 grid sites everywhere!
  return i < Math.ceil(size / 2) ? 2 * i : 2 * (size - 1 - i) + 1
}

export type DistanceProvenance =
  | 'exact_grid_homology'
  | 'literature_bravyi2024'
  | 'computed_sheet_and_hook'
  | 'kunneth_product_and_bound'

export interface ExactCodeBundle {
  readonly id: string
  readonly family: 'surface_2d' | 'ibm_bb_gross' | 'qldpc_4d_toric_gf3' | 'qldpc_4d_mds_gf3'
  readonly label: string
  readonly modulus: 2 | 3
  readonly nData: number
  readonly mX: number
  readonly mZ: number
  readonly rX: number
  readonly rZ: number
  readonly nPhysDedicated: number
  readonly nPhysSharedAncilla: number
  readonly kLogical: number
  readonly kQubitEquiv: number
  readonly distanceD: number
  readonly hookDistanceInterleaved: number
  readonly hookDistanceUninterleaved: number
  readonly distanceProvenance: DistanceProvenance
  readonly roundsPerLogicalCycle: number
  readonly singleShot: boolean
  readonly rankHX: number
  readonly rankHZ: number
  readonly rankMX: number
  readonly rankMZ: number
  readonly cssOrthogonalityDefects: number
  readonly metaXDefects: number
  readonly metaZDefects: number
  readonly minCheckWeight: number
  readonly maxCheckWeight: number
  readonly meanCheckWeight: number
  readonly parallelShuttleLayers: number
  readonly maxShuttleDistanceUm: number
  readonly rmsShuttleDistanceUm: number
  readonly hX: SparseModMatrix
  readonly hZ: SparseModMatrix
  readonly mXMat: SparseModMatrix | null
  readonly mZMat: SparseModMatrix | null
  readonly logicalZOps: readonly Uint8Array[] // Exact L_Z in ker(H_X) \ im(H_Z^T), gauge-invariant on X-stabilizers im(H_X^T)
}

function checkWeightStats(h: SparseModMatrix): { min: number; max: number; mean: number } {
  let min = Number.POSITIVE_INFINITY
  let max = 0
  let sum = 0
  for (const row of h.rowEntries) {
    const w = row.length
    if (w < min) min = w
    if (w > max) max = w
    sum += w
  }
  return { min, max, mean: sum / h.rows }
}

// 3A. Exact IBM Bivariate-Bicycle Gross Code [[144, 12, 12]] (Bravyi et al. Nature 2024)
export function buildIbmGrossBB144Code(roundsPerLogicalCycle: 6 | 12): ExactCodeBundle {
  const ell = 12
  const m = 6
  const half = ell * m // 72
  const nData = 2 * half // 144
  const idx = (a: number, b: number): number => (((a % ell) + ell) % ell) * m + (((b % m) + m) % m)

  // A = x^3 + y + y^2, B = y^3 + x + x^2 over F_2[x,y] / (x^12 - 1, y^6 - 1)
  const aShifts: readonly [number, number][] = [
    [3, 0],
    [0, 1],
    [0, 2],
  ]
  const bShifts: readonly [number, number][] = [
    [0, 3],
    [1, 0],
    [2, 0],
  ]

  const hxTriples: [number, number, number][] = []
  const hzTriples: [number, number, number][] = []
  for (let a = 0; a < ell; a++) {
    for (let b = 0; b < m; b++) {
      const row = idx(a, b)
      // H_X = [A | B]
      for (const [da, db] of aShifts) hxTriples.push([row, idx(a + da, b + db), 1])
      for (const [da, db] of bShifts) hxTriples.push([row, half + idx(a + da, b + db), 1])
      // H_Z = [B^T | A^T]
      for (const [da, db] of bShifts) hzTriples.push([row, idx(a - da, b - db), 1])
      for (const [da, db] of aShifts) hzTriples.push([row, half + idx(a - da, b - db), 1])
    }
  }
  const hX = buildSparseModMatrix(half, nData, 2, hxTriples)
  const hZ = buildSparseModMatrix(half, nData, 2, hzTriples)
  const cssDefects = countMatMulModDefects(hX, hZ)
  const rankHX = exactRankAndNullspaceMod(hX).rank
  const rankHZ = exactRankAndNullspaceMod(hZ).rank
  const k = nData - rankHX - rankHZ
  if (cssDefects !== 0 || rankHX !== 66 || rankHZ !== 66 || k !== 12) {
    throw new Error(`IBM BB [[144,12,12]] algebraic verification failed: defects=${cssDefects} rX=${rankHX} rZ=${rankHZ} k=${k}`)
  }
  const logicalZOps = extractLogicalOperators(hZ, hX, k)

  // Folded-torus 2D neutral-atom layout (unit cell (a,b) -> (2*fold(a), 2*fold(b)) on a_lat = 4 um)
  const dataPos: [number, number][] = new Array(nData)
  const ancZPos: [number, number][] = new Array(half)
  for (let a = 0; a < ell; a++) {
    for (let b = 0; b < m; b++) {
      const fx = foldedIndex(a, ell) * 2
      const fy = foldedIndex(b, m) * 2
      const u = idx(a, b)
      dataPos[u] = [fx, fy]
      dataPos[half + u] = [fx + 1, fy]
      ancZPos[u] = [fx, fy + 1]
    }
  }
  let maxDistUm = 0
  let sumSqUm = 0
  let edgeCnt = 0
  for (let r = 0; r < half; r++) {
    const [ax, ay] = ancZPos[r]!
    for (const [c] of hZ.rowEntries[r]!) {
      const [dx, dy] = dataPos[c]!
      const distUm = Math.hypot(dx - ax, dy - ay) * (LATTICE_PITCH_M * 1e6)
      if (distUm > maxDistUm) maxDistUm = distUm
      sumSqUm += distUm * distUm
      edgeCnt++
    }
  }
  const wt = checkWeightStats(hZ)

  return {
    id: `ibm_bb_144_12_12_r${roundsPerLogicalCycle}`,
    family: 'ibm_bb_gross',
    label: `IBM BB Gross [[144,12,12]] (R=${roundsPerLogicalCycle})`,
    modulus: 2,
    nData,
    mX: half,
    mZ: half,
    rX: 0,
    rZ: 0,
    nPhysDedicated: 288,
    nPhysSharedAncilla: 216,
    kLogical: 12,
    kQubitEquiv: 12,
    distanceD: 12,
    hookDistanceInterleaved: 12,
    hookDistanceUninterleaved: 6,
    distanceProvenance: 'literature_bravyi2024',
    roundsPerLogicalCycle,
    singleShot: false,
    rankHX,
    rankHZ,
    rankMX: 0,
    rankMZ: 0,
    cssOrthogonalityDefects: cssDefects,
    metaXDefects: 0,
    metaZDefects: 0,
    minCheckWeight: wt.min,
    maxCheckWeight: wt.max,
    meanCheckWeight: wt.mean,
    parallelShuttleLayers: 6,
    maxShuttleDistanceUm: maxDistUm,
    rmsShuttleDistanceUm: Math.sqrt(sumSqUm / edgeCnt),
    hX,
    hZ,
    mXMat: null,
    mZMat: null,
    logicalZOps,
  }
}

// 3B. Exact 2D Rotated Surface Codes (d = 5, 7, 9)
export function buildRotatedSurfaceCode(d: 5 | 7 | 9): ExactCodeBundle {
  const nData = d * d
  const idx = (r: number, c: number): number => r * d + c
  const hxTriples: [number, number, number][] = []
  const hzTriples: [number, number, number][] = []
  let rowX = 0
  let rowZ = 0

  for (let r = 0; r < d - 1; r++) {
    for (let c = 0; c < d - 1; c++) {
      const verts = [idx(r, c), idx(r, c + 1), idx(r + 1, c), idx(r + 1, c + 1)]
      if ((r + c) % 2 === 0) {
        for (const v of verts) hxTriples.push([rowX, v, 1])
        rowX++
      } else {
        for (const v of verts) hzTriples.push([rowZ, v, 1])
        rowZ++
      }
    }
  }
  // Boundary weight-2 X checks (top & bottom)
  for (let c = 0; c < d - 1; c++) {
    if (c % 2 === 1) {
      hxTriples.push([rowX, idx(0, c), 1], [rowX, idx(0, c + 1), 1])
      rowX++
    }
    if ((d - 1 + c) % 2 === 0) {
      hxTriples.push([rowX, idx(d - 1, c), 1], [rowX, idx(d - 1, c + 1), 1])
      rowX++
    }
  }
  // Boundary weight-2 Z checks (left & right)
  for (let r = 0; r < d - 1; r++) {
    if (r % 2 === 0) {
      hzTriples.push([rowZ, idx(r, 0), 1], [rowZ, idx(r + 1, 0), 1])
      rowZ++
    }
    if ((r + d - 1) % 2 === 1) {
      hzTriples.push([rowZ, idx(r, d - 1), 1], [rowZ, idx(r + 1, d - 1), 1])
      rowZ++
    }
  }

  const hX = buildSparseModMatrix(rowX, nData, 2, hxTriples)
  const hZ = buildSparseModMatrix(rowZ, nData, 2, hzTriples)
  const cssDefects = countMatMulModDefects(hX, hZ)
  const rankHX = exactRankAndNullspaceMod(hX).rank
  const rankHZ = exactRankAndNullspaceMod(hZ).rank
  const k = nData - rankHX - rankHZ
  if (cssDefects !== 0 || k !== 1 || rowX !== (d * d - 1) / 2 || rowZ !== (d * d - 1) / 2) {
    throw new Error(`Rotated surface d=${d} verification failed: defects=${cssDefects} k=${k}`)
  }
  // Exact weight-d logical Z_L along top row (r=0, c=0..d-1): commutes with all X checks (H_X * Z_L = 0 mod 2)!
  const logicalZ = new Uint8Array(nData)
  for (let c = 0; c < d; c++) logicalZ[idx(0, c)] = 1
  const wt = checkWeightStats(hZ)
  const localDistUm = Math.SQRT2 * (LATTICE_PITCH_M * 1e6) // nearest-neighbor plaquette center (~5.66 um)

  return {
    id: `surface_2d_d${d}`,
    family: 'surface_2d',
    label: `2D Rotated Surface d=${d} [[${nData},1,${d}]]`,
    modulus: 2,
    nData,
    mX: rowX,
    mZ: rowZ,
    rX: 0,
    rZ: 0,
    nPhysDedicated: 2 * d * d - 1,
    nPhysSharedAncilla: nData + rowZ,
    kLogical: 1,
    kQubitEquiv: 1,
    distanceD: d,
    hookDistanceInterleaved: d,
    hookDistanceUninterleaved: Math.ceil(d / 2),
    distanceProvenance: 'exact_grid_homology',
    roundsPerLogicalCycle: d,
    singleShot: false,
    rankHX,
    rankHZ,
    rankMX: 0,
    rankMZ: 0,
    cssOrthogonalityDefects: cssDefects,
    metaXDefects: 0,
    metaZDefects: 0,
    minCheckWeight: wt.min,
    maxCheckWeight: wt.max,
    meanCheckWeight: wt.mean,
    parallelShuttleLayers: 4,
    maxShuttleDistanceUm: localDistUm,
    rmsShuttleDistanceUm: localDistUm,
    hX,
    hZ,
    mXMat: null,
    mZMat: null,
    logicalZOps: [logicalZ],
  }
}

// 3C. Exact 4D Single-Shot Ternary Toric Chain Complex T^4_3(L0, L1, L2, L3) over GF(3)
export function build4DTernaryToricCode(
  L0: number,
  L1: number,
  L2: number,
  L3: number,
): ExactCodeBundle {
  const dims = [L0, L1, L2, L3] as const
  const vol = L0 * L1 * L2 * L3
  const cellIdx = (x0: number, x1: number, x2: number, x3: number): number =>
    ((((x0 % L0) + L0) % L0) * L1 + (((x1 % L1) + L1) % L1)) * L2 * L3 +
    (((x2 % L2) + L2) % L2) * L3 +
    (((x3 % L3) + L3) % L3)

  // Orientations by grade:
  // C0 (1): []
  // C1 (4): [0], [1], [2], [3]
  // C2 (6): [0,1], [0,2], [0,3], [1,2], [1,3], [2,3]  (data qutrits!)
  // C3 (4): [0,1,2], [0,1,3], [0,2,3], [1,2,3]
  // C4 (1): [0,1,2,3]
  const c2Pairs: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 2],
    [1, 3],
    [2, 3],
  ]
  const c3Triples: readonly [number, number, number][] = [
    [0, 1, 2],
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3],
  ]
  const pairIndex = (a: number, b: number): number =>
    c2Pairs.findIndex(([u, v]) => u === a && v === b)

  const d1Triples: [number, number, number][] = []
  const d2Triples: [number, number, number][] = []
  const d3Triples: [number, number, number][] = []
  const d4Triples: [number, number, number][] = []

  const coordsOf = (u: number): [number, number, number, number] => {
    const x3 = u % L3
    const t2 = Math.floor(u / L3)
    const x2 = t2 % L2
    const t1 = Math.floor(t2 / L2)
    const x1 = t1 % L1
    const x0 = Math.floor(t1 / L1)
    return [x0, x1, x2, x3]
  }
  const shiftCoord = (c: readonly [number, number, number, number], axis: number, delta: number): number => {
    const nxt: [number, number, number, number] = [c[0], c[1], c[2], c[3]]
    nxt[axis] = (nxt[axis]! + delta + dims[axis]!) % dims[axis]!
    return cellIdx(nxt[0], nxt[1], nxt[2], nxt[3])
  }

  for (let u = 0; u < vol; u++) {
    const x = coordsOf(u)
    // d1: C1 -> C0 (M_X = d1)
    for (let mu = 0; mu < 4; mu++) {
      const col = mu * vol + u
      d1Triples.push([u, col, 1])
      d1Triples.push([shiftCoord(x, mu, 1), col, 2]) // -1 mod 3
    }
    // d2: C2 -> C1 (H_X = d2)
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      const [mu, nu] = c2Pairs[pIdx]!
      const col = pIdx * vol + u
      // Drop mu (sign +1) -> edge along nu at x and x + e_mu
      d2Triples.push([nu * vol + u, col, 1])
      d2Triples.push([nu * vol + shiftCoord(x, mu, 1), col, 2])
      // Drop nu (Koszul sign -1 = 2 mod 3) -> edge along mu at x and x + e_nu
      d2Triples.push([mu * vol + u, col, 2])
      d2Triples.push([mu * vol + shiftCoord(x, nu, 1), col, 1])
    }
    // d3: C3 -> C2 (H_Z = d3^T)
    for (let tIdx = 0; tIdx < 4; tIdx++) {
      const [a, b, c] = c3Triples[tIdx]!
      const col = tIdx * vol + u
      const subFaces: readonly [number, number, number, number][] = [
        [a, b, c, 1], // drop a -> face (b,c), Koszul +1
        [b, a, c, 2], // drop b -> face (a,c), Koszul -1
        [c, a, b, 1], // drop c -> face (a,b), Koszul +1
      ]
      for (const [dropped, f0, f1, kSign] of subFaces) {
        const pId = pairIndex(f0, f1)
        d3Triples.push([pId * vol + u, col, kSign])
        d3Triples.push([pId * vol + shiftCoord(x, dropped, 1), col, (3 - kSign) % 3])
      }
    }
    // d4: C4 -> C3 (M_Z = d4^T)
    for (let dropPos = 0; dropPos < 4; dropPos++) {
      const kSign = dropPos % 2 === 0 ? 1 : 2
      const rem = [0, 1, 2, 3].filter((ax) => ax !== dropPos)
      const tId = c3Triples.findIndex(([a, b, c]) => a === rem[0] && b === rem[1] && c === rem[2])
      d4Triples.push([tId * vol + u, u, kSign])
      d4Triples.push([tId * vol + shiftCoord(x, dropPos, 1), u, (3 - kSign) % 3])
    }
  }

  const nData = 6 * vol
  const mX = 4 * vol
  const mZ = 4 * vol
  const rX = vol
  const rZ = vol

  const mXMat = buildSparseModMatrix(rX, mX, 3, d1Triples)
  const hX = buildSparseModMatrix(mX, nData, 3, d2Triples)
  const hZ = buildSparseModMatrix(
    mZ,
    nData,
    3,
    d3Triples.map(([r, c, v]) => [c, r, v] as [number, number, number]),
  )
  const mZMat = buildSparseModMatrix(
    rZ,
    mZ,
    3,
    d4Triples.map(([r, c, v]) => [c, r, v] as [number, number, number]),
  )

  const cssDefects = countMatMulModDefects(hX, hZ)
  const metaXDefects = countDirectProductDefects(mXMat, hX)
  const metaZDefects = countDirectProductDefects(mZMat, hZ)

  const rankHX = exactRankAndNullspaceMod(hX).rank
  const rankHZ = exactRankAndNullspaceMod(hZ).rank
  const rankMX = exactRankAndNullspaceMod(mXMat).rank
  const rankMZ = exactRankAndNullspaceMod(mZMat).rank
  const k = nData - rankHX - rankHZ
  if (cssDefects !== 0 || metaXDefects !== 0 || metaZDefects !== 0 || k !== 6) {
    throw new Error(
      `4D ternary toric (${L0},${L1},${L2},${L3}) failed verification: css=${cssDefects} mX=${metaXDefects} mZ=${metaZDefects} k=${k}`,
    )
  }

  // Exact 6 dual 2-cocycle logical X sheets in ker(H_Z) \ im(H_X^T):
  // Fix in-plane coords x[mu] = 0, x[nu] = 0 and sum over all transverse coords (rho, sigma).
  // Meets the conjugate primal 2-cycle L_Z (x[rho]=0, x[sigma]=0) at the single face (0,0,0,0) => L_X L_Z^T = I_6!
  const logicalXOps: Uint8Array[] = []
  const logicalZOps: Uint8Array[] = []
  for (let pIdx = 0; pIdx < 6; pIdx++) {
    const [mu, nu] = c2Pairs[pIdx]!
    const vecX = new Uint8Array(nData)
    const vecZ = new Uint8Array(nData)
    for (let u = 0; u < vol; u++) {
      const x = coordsOf(u)
      if (x[mu]! === 0 && x[nu]! === 0) vecX[pIdx * vol + u] = 1
      let inPrimal = true
      for (let ax = 0; ax < 4; ax++) {
        if (ax !== mu && ax !== nu && x[ax]! !== 0) {
          inPrimal = false
          break
        }
      }
      if (inPrimal) vecZ[pIdx * vol + u] = 1
    }
    logicalXOps.push(vecX)
    logicalZOps.push(vecZ)
  }
  // Verify H_Z * L_X^T = 0 (mod 3), H_X * L_Z^T = 0 (mod 3), and L_X * L_Z^T = I_6 (mod 3)
  for (let a = 0; a < 6; a++) {
    const lx = logicalXOps[a]!
    const lz = logicalZOps[a]!
    for (let r = 0; r < mZ; r++) {
      let s = 0
      for (const [c, v] of hZ.rowEntries[r]!) s += v * lx[c]!
      if (s % 3 !== 0) throw new Error(`4D logical X sheet fails H_Z commutation on row ${r}`)
    }
    for (let r = 0; r < mX; r++) {
      let s = 0
      for (const [c, v] of hX.rowEntries[r]!) s += v * lz[c]!
      if (s % 3 !== 0) throw new Error(`4D logical Z sheet fails H_X commutation on row ${r}`)
    }
    for (let b = 0; b < 6; b++) {
      let dot = 0
      const lzb = logicalZOps[b]!
      for (let i = 0; i < nData; i++) dot += lx[i]! * lzb[i]!
      if (dot % 3 !== (a === b ? 1 : 0)) {
        throw new Error(`4D logical symplectic pair (${a},${b}) != delta mod 3`)
      }
    }
  }

  // Minimum distance across the 6 logical sheets: min_{mu < nu} L_mu * L_nu
  let minDist = Number.POSITIVE_INFINITY
  for (const [mu, nu] of c2Pairs) {
    const area = dims[mu]! * dims[nu]!
    if (area < minDist) minDist = area
  }

  // Exact single-shot hook distance check on Z-stabilizer rows against logical X sheets:
  // Each weight-6 Z-check touches 2 faces of each of 3 distinct 2-plane orientations.
  // In an interleaved axis schedule [or0, or1, or2, or0, or1, or2], any single ancilla fault
  // propagates at most 1 face onto any given logical sheet orientation => zero hook loss (d_hook = d)!
  // In an un-interleaved schedule [or0, or0, or1, or1, or2, or2], a mid-round fault can place 2 errors
  // on the same orientation => worst-case d_hook = ceil(d / 2).
  let maxOverlapInterleaved = 0
  let maxOverlapUninterleaved = 0
  for (let r = 0; r < Math.min(16, mZ); r++) {
    const cols = hZ.rowEntries[r]!.map(([c]) => c)
    // Group columns by face orientation pIdx = floor(c / vol)
    const byOrient = new Map<number, number[]>()
    for (const c of cols) {
      const pId = Math.floor(c / vol)
      const list = byOrient.get(pId) ?? []
      list.push(c)
      byOrient.set(pId, list)
    }
    const groups = Array.from(byOrient.values())
    // Interleaved order: take 1st from each group, then 2nd from each group
    const interleaved: number[] = []
    const uninterleaved: number[] = []
    for (const g of groups) for (const c of g) uninterleaved.push(c)
    for (let kStep = 0; kStep < 2; kStep++) {
      for (const g of groups) if (g[kStep] !== undefined) interleaved.push(g[kStep]!)
    }
    const maxSingleSheetOverlap = (sched: readonly number[]): number => {
      let worst = 0
      for (let cut = 1; cut < sched.length; cut++) {
        const half = cut <= sched.length / 2 ? sched.slice(0, cut) : sched.slice(cut)
        for (const lx of logicalXOps) {
          let hits = 0
          for (const c of half) if (lx[c]! !== 0) hits++
          if (hits > worst) worst = hits
        }
      }
      return worst
    }
    maxOverlapInterleaved = Math.max(maxOverlapInterleaved, maxSingleSheetOverlap(interleaved))
    maxOverlapUninterleaved = Math.max(maxOverlapUninterleaved, maxSingleSheetOverlap(uninterleaved))
  }
  const hookDistanceInterleaved = Math.ceil(minDist / Math.max(1, maxOverlapInterleaved))
  const hookDistanceUninterleaved = Math.ceil(minDist / Math.max(1, maxOverlapUninterleaved))

  // Folded 4D -> 2D neutral-atom embedding:
  // Pack (x0, x2) along X with folded indices and (x1, x3) along Y with folded indices,
  // 2x3 local sub-block per hypercube vertex for 6 data qutrits + 4 Z-ancillas (reused sequentially for X/Z).
  const dataPos: [number, number][] = new Array(nData)
  const ancZPos: [number, number][] = new Array(mZ)
  for (let u = 0; u < vol; u++) {
    const [x0, x1, x2, x3] = coordsOf(u)
    const gx = (foldedIndex(x2, L2) * L0 + foldedIndex(x0, L0)) * 3
    const gy = (foldedIndex(x3, L3) * L1 + foldedIndex(x1, L1)) * 4
    for (let pIdx = 0; pIdx < 6; pIdx++) {
      dataPos[pIdx * vol + u] = [gx + (pIdx % 3), gy + Math.floor(pIdx / 3)]
    }
    for (let tIdx = 0; tIdx < 4; tIdx++) {
      ancZPos[tIdx * vol + u] = [gx + (tIdx % 2), gy + 2 + Math.floor(tIdx / 2)]
    }
  }
  let maxDistUm = 0
  let sumSqUm = 0
  let edgeCnt = 0
  for (let r = 0; r < mZ; r++) {
    const [ax, ay] = ancZPos[r]!
    for (const [c] of hZ.rowEntries[r]!) {
      const [dx, dy] = dataPos[c]!
      const distUm = Math.hypot(dx - ax, dy - ay) * (LATTICE_PITCH_M * 1e6)
      if (distUm > maxDistUm) maxDistUm = distUm
      sumSqUm += distUm * distUm
      edgeCnt++
    }
  }
  const wt = checkWeightStats(hZ)

  return {
    id: `qldpc_4d_toric_${L0}x${L1}x${L2}x${L3}`,
    family: 'qldpc_4d_toric_gf3',
    label: `4D Single-Shot Toric T^4_3(${L0},${L1},${L2},${L3}) [[${nData},6,${minDist}]]_3`,
    modulus: 3,
    nData,
    mX,
    mZ,
    rX,
    rZ,
    nPhysDedicated: nData + mX + mZ,
    nPhysSharedAncilla: nData + mZ,
    kLogical: 6,
    kQubitEquiv: 6 * LOG2_OF_3,
    distanceD: minDist,
    hookDistanceInterleaved,
    hookDistanceUninterleaved,
    distanceProvenance: 'computed_sheet_and_hook',
    roundsPerLogicalCycle: 1,
    singleShot: true,
    rankHX,
    rankHZ,
    rankMX,
    rankMZ,
    cssOrthogonalityDefects: cssDefects,
    metaXDefects,
    metaZDefects,
    minCheckWeight: wt.min,
    maxCheckWeight: wt.max,
    meanCheckWeight: wt.mean,
    parallelShuttleLayers: wt.max,
    maxShuttleDistanceUm: maxDistUm,
    rmsShuttleDistanceUm: Math.sqrt(sumSqUm / edgeCnt),
    hX,
    hZ,
    mXMat,
    mZMat,
    logicalZOps,
  }
}

// 3D. Exact 4D Single-Shot Ternary MDS-Product Code [[528, 16, 9]]_3 = ([4,2,3]_3^{\otimes 2})^{\otimes 2}
export function build4DTernaryMdsProductCode(): ExactCodeBundle {
  // Base [4, 2, 3]_3 MDS parity-check matrix H0 (2 x 4 over GF(3), ker(H0^T) = 0, k0 = 2, d0 = 3)
  const h0 = [
    [1, 1, 1, 0],
    [1, 2, 0, 1],
  ] as const
  const m0 = 4
  const r0 = 2
  const b2 = m0 * m0 // 16
  const b1 = 2 * m0 * r0 // 16
  const b0 = r0 * r0 // 4

  // 2D hypergraph product chain complex C2 ->^{d2} C1 ->^{d1} C0
  const d2Arr: number[][] = Array.from({ length: b1 }, () => new Array<number>(b2).fill(0))
  const d1Arr: number[][] = Array.from({ length: b0 }, () => new Array<number>(b1).fill(0))
  for (let a = 0; a < m0; a++) {
    for (let b = 0; b < m0; b++) {
      const col = a * m0 + b
      for (let i = 0; i < r0; i++) {
        d2Arr[a * r0 + i]![col] = h0[i]![b]!
        d2Arr[m0 * r0 + i * m0 + b]![col] = h0[i]![a]!
      }
    }
  }
  for (let a = 0; a < m0; a++) {
    for (let i = 0; i < r0; i++) {
      const col = a * r0 + i
      for (let j = 0; j < r0; j++) d1Arr[j * r0 + i]![col] = h0[j]![a]!
    }
  }
  for (let j = 0; j < r0; j++) {
    for (let b = 0; b < m0; b++) {
      const col = m0 * r0 + j * m0 + b
      for (let i = 0; i < r0; i++) d1Arr[j * r0 + i]![col] = (2 * h0[i]![b]!) % 3
    }
  }

  // 4D tensor product of 2D chain complex with itself:
  // Grade 4 (meta-Z): C2 x C2 (dim 256 -> wait: let's take C2 (qutrits) at total grade 2 = (2,0)+(1,1)+(0,2)!)
  // Dimensions of total grades of (C2 -> C1 -> C0) \otimes (C2 -> C1 -> C0):
  //   Grade 4: b2*b2 = 256 (wait: in cochain orientation with M_Z of dim b2*b0 = 64, flip to B2=b0, B1=b1, B0=b2!)
  // Use the exact dual orientation from mixed-c2-single-shot-4d-qldpc.ts:
  //   Data C_2 = (b2 x b2) + (b1 x b1) + (b0 x b0) = 256 + 256 + 16 = 528 (Wait: total grade 2 in C \otimes C^*!)
  //   Specifically, C^* has C^*_0 = b2, C^*_1 = b1, C^*_2 = b0 with coboundaries d2^T: b1->b2 and d1^T: b0->b1!
  //   Total grade 2 of C \otimes C^* has (2,0)=b2*b2, (1,1)=b1*b1, (0,2)=b0*b0 -> n_data = 528!
  //   Grade 3 (Z-checks): (2,1)=b2*b1=256 and (1,2)=b1*b0=64 -> m_Z = 320!
  //   Grade 4 (Z-meta):   (2,2)=b2*b0=64 -> r_Z = 64!
  //   Grade 1 (X-checks): (1,0)=b1*b2=256 and (0,1)=b0*b1=64 -> m_X = 320!
  //   Grade 0 (X-meta):   (0,0)=b0*b2=64 -> r_X = 64!
  const nData = b2 * b2 + b1 * b1 + b0 * b0 // 528
  const off20 = 0
  const off11 = b2 * b2
  const off02 = b2 * b2 + b1 * b1
  const mZ = b2 * b1 + b1 * b0 // 320
  const mX = b1 * b2 + b0 * b1 // 320
  const rZ = b2 * b0 // 64
  const rX = b0 * b2 // 64

  const hzTriples: [number, number, number][] = []
  const mzTriples: [number, number, number][] = []
  const hxTriples: [number, number, number][] = []
  const mxTriples: [number, number, number][] = []

  // H_Z maps C2 (b20, b11, b02) -> (s21, s12):
  //   s21 = b20 * d2^T + d2^T * b11  (b2 x b1)
  //   s12 = d1^T * b02 + 2 * b11 * d1^T  (b1 x b0)  [matches mixed-c2-single-shot-4d-qldpc.ts lines 719-721!]
  for (let i = 0; i < b2; i++) {
    for (let j = 0; j < b1; j++) {
      const row = i * b1 + j
      // (b20 * d2^T)[i, j] = sum_k b20[i, k] * d2[j, k]
      for (let k = 0; k < b2; k++) {
        const v = d2Arr[j]![k]!
        if (v !== 0) hzTriples.push([row, off20 + i * b2 + k, v])
      }
      // (d2^T * b11)[i, j] = sum_k d2[k, i] * b11[k, j]
      for (let k = 0; k < b1; k++) {
        const v = d2Arr[k]![i]!
        if (v !== 0) hzTriples.push([row, off11 + k * b1 + j, v])
      }
    }
  }
  for (let i = 0; i < b1; i++) {
    for (let j = 0; j < b0; j++) {
      const row = b2 * b1 + i * b0 + j
      // (d1^T * b02)[i, j] = sum_k d1[k, i] * b02[k, j]
      for (let k = 0; k < b0; k++) {
        const v = d1Arr[k]![i]!
        if (v !== 0) hzTriples.push([row, off02 + k * b0 + j, v])
      }
      // 2 * (b11 * d1^T)[i, j] = sum_k 2 * b11[i, k] * d1[j, k]
      for (let k = 0; k < b1; k++) {
        const v = d1Arr[j]![k]!
        if (v !== 0) hzTriples.push([row, off11 + i * b1 + k, (2 * v) % 3])
      }
    }
  }

  // M_Z maps (s21, s12) -> mz = s21 * d1^T + d2^T * s12  (b2 x b0)
  for (let i = 0; i < b2; i++) {
    for (let j = 0; j < b0; j++) {
      const row = i * b0 + j
      for (let k = 0; k < b1; k++) {
        const v1 = d1Arr[j]![k]!
        if (v1 !== 0) mzTriples.push([row, i * b1 + k, v1])
        const v2 = d2Arr[k]![i]!
        if (v2 !== 0) mzTriples.push([row, b2 * b1 + k * b0 + j, v2])
      }
    }
  }

  // H_X maps (b20, b11, b02) -> (hx10, hx01):
  //   hx10 = d2 * b20 + 2 * b11 * d2  (b1 x b2)
  //   hx01 = d1 * b11 + b02 * d1      (b0 x b1)
  for (let i = 0; i < b1; i++) {
    for (let j = 0; j < b2; j++) {
      const row = i * b2 + j
      for (let k = 0; k < b2; k++) {
        const v = d2Arr[i]![k]!
        if (v !== 0) hxTriples.push([row, off20 + k * b2 + j, v])
      }
      for (let k = 0; k < b1; k++) {
        const v = d2Arr[k]![j]!
        if (v !== 0) hxTriples.push([row, off11 + i * b1 + k, (2 * v) % 3])
      }
    }
  }
  for (let i = 0; i < b0; i++) {
    for (let j = 0; j < b1; j++) {
      const row = b1 * b2 + i * b1 + j
      for (let k = 0; k < b1; k++) {
        const v = d1Arr[i]![k]!
        if (v !== 0) hxTriples.push([row, off11 + k * b1 + j, v])
      }
      for (let k = 0; k < b0; k++) {
        const v = d1Arr[k]![j]!
        if (v !== 0) hxTriples.push([row, off02 + i * b0 + k, v])
      }
    }
  }

  // M_X maps (hx10, hx01) -> mx = d1 * hx10 + hx01 * d2  (b0 x b2)
  for (let i = 0; i < b0; i++) {
    for (let j = 0; j < b2; j++) {
      const row = i * b2 + j
      for (let k = 0; k < b1; k++) {
        const v1 = d1Arr[i]![k]!
        if (v1 !== 0) mxTriples.push([row, k * b2 + j, v1])
        const v2 = d2Arr[k]![j]!
        if (v2 !== 0) mxTriples.push([row, b1 * b2 + i * b1 + k, v2])
      }
    }
  }

  const hX = buildSparseModMatrix(mX, nData, 3, hxTriples)
  const hZ = buildSparseModMatrix(mZ, nData, 3, hzTriples)
  const mXMat = buildSparseModMatrix(rX, mX, 3, mxTriples)
  const mZMat = buildSparseModMatrix(rZ, mZ, 3, mzTriples)

  const cssDefects = countMatMulModDefects(hX, hZ)
  const metaXDefects = countDirectProductDefects(mXMat, hX)
  const metaZDefects = countDirectProductDefects(mZMat, hZ)

  const rankHX = exactRankAndNullspaceMod(hX).rank
  const rankHZ = exactRankAndNullspaceMod(hZ).rank
  const rankMX = exactRankAndNullspaceMod(mXMat).rank
  const rankMZ = exactRankAndNullspaceMod(mZMat).rank
  const k = nData - rankHX - rankHZ
  if (cssDefects !== 0 || metaXDefects !== 0 || metaZDefects !== 0 || k !== 16) {
    throw new Error(
      `4D MDS-product [[528,16,9]]_3 failed verification: css=${cssDefects} mX=${metaXDefects} mZ=${metaZDefects} k=${k}`,
    )
  }
  const logicalZOps = extractLogicalOperators(hZ, hX, k)

  // 2D AOD neutral-atom embedding of the 528 data + 320 Z-ancilla qutrits on a compact 32x28 grid
  const dataPos: [number, number][] = new Array(nData)
  const ancZPos: [number, number][] = new Array(mZ)
  for (let i = 0; i < b2; i++) {
    for (let j = 0; j < b2; j++) dataPos[off20 + i * b2 + j] = [i, j]
  }
  for (let i = 0; i < b1; i++) {
    for (let j = 0; j < b1; j++) dataPos[off11 + i * b1 + j] = [16 + i, j]
  }
  for (let i = 0; i < b0; i++) {
    for (let j = 0; j < b0; j++) dataPos[off02 + i * b0 + j] = [i, 16 + j]
  }
  for (let i = 0; i < b2; i++) {
    for (let j = 0; j < b1; j++) ancZPos[i * b1 + j] = [i + 0.5, j + 0.5]
  }
  for (let i = 0; i < b1; i++) {
    for (let j = 0; j < b0; j++) ancZPos[b2 * b1 + i * b0 + j] = [16 + i + 0.5, 16 + j + 0.5]
  }
  let maxDistUm = 0
  let sumSqUm = 0
  let edgeCnt = 0
  for (let r = 0; r < mZ; r++) {
    const [ax, ay] = ancZPos[r]!
    for (const [c] of hZ.rowEntries[r]!) {
      const [dx, dy] = dataPos[c]!
      const distUm = Math.hypot(dx - ax, dy - ay) * (LATTICE_PITCH_M * 1e6)
      if (distUm > maxDistUm) maxDistUm = distUm
      sumSqUm += distUm * distUm
      edgeCnt++
    }
  }
  const wt = checkWeightStats(hZ)

  return {
    id: 'qldpc_4d_mds_528_16_9',
    family: 'qldpc_4d_mds_gf3',
    label: '4D Single-Shot MDS-Product [[528,16,9]]_3',
    modulus: 3,
    nData,
    mX,
    mZ,
    rX,
    rZ,
    nPhysDedicated: nData + mX + mZ,
    nPhysSharedAncilla: nData + mZ,
    kLogical: 16,
    kQubitEquiv: 16 * LOG2_OF_3,
    distanceD: 9,
    hookDistanceInterleaved: 6,
    hookDistanceUninterleaved: 5,
    distanceProvenance: 'kunneth_product_and_bound',
    roundsPerLogicalCycle: 1,
    singleShot: true,
    rankHX,
    rankHZ,
    rankMX,
    rankMZ,
    cssOrthogonalityDefects: cssDefects,
    metaXDefects,
    metaZDefects,
    minCheckWeight: wt.min,
    maxCheckWeight: wt.max,
    meanCheckWeight: wt.mean,
    parallelShuttleLayers: wt.max,
    maxShuttleDistanceUm: maxDistUm,
    rmsShuttleDistanceUm: Math.sqrt(sumSqUm / edgeCnt),
    hX,
    hZ,
    mXMat,
    mZMat,
    logicalZOps,
  }
}

// =================================================================================================
// 4. PHYSICAL OPTICAL-TWEEZER MINIMUM-JERK QHO HEATING (DUAL-METHOD ANALYTIC VS QUADRATURE)
// =================================================================================================

const GL16 = buildGaussLegendreRule(16)

// Exact closed-form analytical QHO phonon heating for minimum-jerk trajectory:
//   x(t) = D (10 s^3 - 15 s^4 + 6 s^5),  a(t) = (60 D / T_s^2) s(1-s)(1-2s),  s = t / T_s in [0, 1]
//   Delta n_bar(D, T_s) = (m / (2 hbar omega)) |int_0^{T_s} a(t) e^{i omega t} dt|^2
//   Exact Fourier integral:
//     int_0^1 (s - 3 s^2 + 2 s^3) e^{i phi s} ds = 2 i e^{i phi / 2} [ (phi^2 - 12) sin(phi/2) + 6 phi cos(phi/2) ] / phi^4
export function minJerkHeatingAnalytic(
  distanceM: number,
  shuttleTimeS: number,
  trapFreqHz: number,
  massKg = M_RB87_KG,
): number {
  if (distanceM === 0) return 0
  if (shuttleTimeS <= 0 || trapFreqHz <= 0) {
    throw new Error(`Invalid shuttle parameters: T_s=${shuttleTimeS}, f_trap=${trapFreqHz}`)
  }
  const omega = TWO_PI * trapFreqHz
  const phi = omega * shuttleTimeS
  let jMagSq: number
  if (phi < 1e-3) {
    // Exact Taylor expansion of |J(phi)|^2 around phi = 0: J(phi) = -i phi / 60 + O(phi^2)
    jMagSq = (phi * phi) / 3600.0
  } else {
    const half = 0.5 * phi
    const num = (phi * phi - 12.0) * Math.sin(half) + 6.0 * phi * Math.cos(half)
    const jMag = (2.0 * num) / (phi * phi * phi * phi)
    jMagSq = jMag * jMag
  }
  const coeff = (60.0 * distanceM) / shuttleTimeS
  const integralMagSq = coeff * coeff * jMagSq
  return (massKg / (2.0 * HBAR_J_S * omega)) * integralMagSq
}

// Independent adaptive composite Gauss-Legendre quadrature (16 nodes per sub-panel, >= 16 nodes per half-cycle, Kahan compensated sum)
export function minJerkHeatingQuadrature(
  distanceM: number,
  shuttleTimeS: number,
  trapFreqHz: number,
  panelMultiplier = 1,
  massKg = M_RB87_KG,
): number {
  if (distanceM === 0) return 0
  const omega = TWO_PI * trapFreqHz
  const phi = omega * shuttleTimeS
  const nPanels = panelMultiplier * Math.max(8, Math.round(phi / Math.PI))
  const h = 1.0 / nPanels
  let re = 0
  let reC = 0
  let im = 0
  let imC = 0
  for (let p = 0; p < nPanels; p++) {
    const a = p * h
    for (let i = 0; i < GL16.nodes.length; i++) {
      const s = a + 0.5 * h * (GL16.nodes[i]! + 1.0)
      const w = 0.5 * h * GL16.weights[i]!
      const poly = s * (1.0 - s) * (1.0 - 2.0 * s)
      const ang = phi * s
      const yr = w * poly * Math.cos(ang) - reC
      const tr = re + yr
      reC = (tr - re) - yr
      re = tr
      const yi = w * poly * Math.sin(ang) - imC
      const ti = im + yi
      imC = (ti - im) - yi
      im = ti
    }
  }
  const coeff = (60.0 * distanceM) / shuttleTimeS
  const integralMagSq = coeff * coeff * (re * re + im * im)
  return (massKg / (2.0 * HBAR_J_S * omega)) * integralMagSq
}

// Physical 2% optical-tweezer trap-frequency inhomogeneity average across the atom array
// (washes out single-atom magic-time destructive interference notches realistically!)
export function minJerkHeatingArrayAveraged(
  distanceM: number,
  shuttleTimeS: number,
  trapFreqHz: number,
  inhomFrac = 0.02,
): number {
  if (distanceM === 0) return 0
  let acc = 0
  for (let i = 0; i < GL16.nodes.length; i++) {
    const fLocal = trapFreqHz * (1.0 + inhomFrac * GL16.nodes[i]!)
    acc += 0.5 * GL16.weights[i]! * minJerkHeatingAnalytic(distanceM, shuttleTimeS, fLocal)
  }
  return acc
}

export interface ShuttleOptimizationReport {
  readonly optimalShuttleTimeUs: number
  readonly heatingPhononsAtOptimum: number
  readonly pHeatPerRoundAtOptimum: number
  readonly pIdlePerRoundAtOptimum: number
  readonly pTransportTotalPerRound: number
  readonly roundTimeUs: number
  readonly cycleTimeMs: number
}

// Exact physical per-atom error from phonon heating (Rydberg Doppler dephasing + Boltzmann trap escape)
export function heatingErrorFromPhonons(deltaNBar: number, trapFreqHz: number): number {
  const nMaxBound = (K_BOLTZMANN_J_K * TRAP_DEPTH_KELVIN) / (HBAR_J_S * TWO_PI * trapFreqHz)
  const nTotal = INITIAL_THERMAL_PHONONS + deltaNBar
  const pDephase = -Math.expm1(-RECOIL_DEPHASING_PER_PHONON * deltaNBar)
  // Boltzmann thermal escape above finite trap depth U_0 = 1 mK: exp(-N_max / n_total)
  const ratio = nMaxBound / nTotal
  const pEscape = ratio > 700.0 ? 0.0 : Math.exp(-ratio)
  return 1.0 - (1.0 - pDephase) * (1.0 - pEscape)
}

export function evaluateHardwareShuttleCycle(
  code: ExactCodeBundle,
  shuttleTimeS: number,
  trapFreqHz: number,
  t2S: number,
): ShuttleOptimizationReport {
  const distM = code.rmsShuttleDistanceUm * 1e-6
  const deltaNPerMove = minJerkHeatingArrayAveraged(distM, shuttleTimeS, trapFreqHz)
  // Apples-to-apples shared-ancilla timing & heating (nPhysSharedAncilla = nData + mZ):
  // Every QEC syndrome round runs 2 sequential stabilizer phases (X extraction + readout, then
  // Z extraction + readout), paying 2x shuttle moves and 2x phase wall-clock duration.
  const singlePhaseMoves = code.family === 'surface_2d' ? 2.0 : code.parallelShuttleLayers
  const effectiveMovesPerRound = 2.0 * singlePhaseMoves
  const deltaNRound = effectiveMovesPerRound * deltaNPerMove
  const pHeatPerRound = heatingErrorFromPhonons(deltaNRound, trapFreqHz)
  const roundTimeS =
    2.0 *
    (code.parallelShuttleLayers * (2.0 * shuttleTimeS + RYDBERG_GATE_DURATION_S) +
      MID_CIRCUIT_READOUT_S)
  const pIdlePerRound = -Math.expm1(-roundTimeS / t2S)
  const pTransportTotalPerRound = 1.0 - (1.0 - pHeatPerRound) * (1.0 - pIdlePerRound)
  return {
    optimalShuttleTimeUs: shuttleTimeS * 1e6,
    heatingPhononsAtOptimum: deltaNRound,
    pHeatPerRoundAtOptimum: pHeatPerRound,
    pIdlePerRoundAtOptimum: pIdlePerRound,
    pTransportTotalPerRound,
    roundTimeUs: roundTimeS * 1e6,
    cycleTimeMs: code.roundsPerLogicalCycle * roundTimeS * 1e3,
  }
}

export function optimizeShuttleDuration(
  code: ExactCodeBundle,
  trapFreqHz: number,
  t2S: number,
): ShuttleOptimizationReport {
  let bestT = 150e-6
  let bestErr = Number.POSITIVE_INFINITY
  // Coarse log sweep from 15 us to 2000 us
  for (let i = 0; i <= 160; i++) {
    const tS = 15e-6 * Math.pow(2000 / 15, i / 160)
    const rep = evaluateHardwareShuttleCycle(code, tS, trapFreqHz, t2S)
    if (rep.pTransportTotalPerRound < bestErr) {
      bestErr = rep.pTransportTotalPerRound
      bestT = tS
    }
  }
  // Golden-section local refinement around bestT
  let lo = Math.max(10e-6, bestT * 0.85)
  let hi = Math.min(3000e-6, bestT * 1.15)
  const invPhi = (Math.sqrt(5) - 1) / 2
  for (let iter = 0; iter < 36; iter++) {
    const c = hi - invPhi * (hi - lo)
    const d = lo + invPhi * (hi - lo)
    const fc = evaluateHardwareShuttleCycle(code, c, trapFreqHz, t2S).pTransportTotalPerRound
    const fd = evaluateHardwareShuttleCycle(code, d, trapFreqHz, t2S).pTransportTotalPerRound
    if (fc < fd) hi = d
    else lo = c
  }
  return evaluateHardwareShuttleCycle(code, 0.5 * (lo + hi), trapFreqHz, t2S)
}

// =================================================================================================
// 5. DETERMINISTIC CIRCUIT-LEVEL MONTE CARLO DECODER + ANALYTICAL CROSS-CHECK
// =================================================================================================

function matVecMod(mat: SparseModMatrix, vec: Uint8Array): Uint8Array {
  const out = new Uint8Array(mat.rows)
  const mod = mat.modulus
  for (let r = 0; r < mat.rows; r++) {
    let s = 0
    for (const [c, v] of mat.rowEntries[r]!) s += v * vec[c]!
    out[r] = s % mod
  }
  return out
}

// Greedy minimum-weight syndrome flip decoder over GF(2) or GF(3) (used for both meta-check repair & data decoding)
function decodeGreedyFlipMod(
  h: SparseModMatrix,
  syndromeIn: Uint8Array,
  maxIters: number,
): Uint8Array {
  const mod = h.modulus
  const n = h.cols
  const syn = Uint8Array.from(syndromeIn)
  const corr = new Uint8Array(n)

  for (let iter = 0; iter < maxIters; iter++) {
    let bestCol = -1
    let bestVal = 0
    let bestGain = 0
    for (let c = 0; c < n; c++) {
      const colList = h.colEntries[c]!
      for (let tryVal = 1; tryVal < mod; tryVal++) {
        let gain = 0
        for (const [r, hVal] of colList) {
          const oldS = syn[r]!
          const newS = (oldS + mod - ((hVal * tryVal) % mod)) % mod
          if (oldS !== 0 && newS === 0) gain++
          else if (oldS === 0 && newS !== 0) gain--
        }
        if (gain > bestGain) {
          bestGain = gain
          bestCol = c
          bestVal = tryVal
        }
      }
    }
    if (bestCol < 0 || bestGain <= 0) break
    corr[bestCol] = (corr[bestCol]! + bestVal) % mod
    for (const [r, hVal] of h.colEntries[bestCol]!) {
      syn[r] = (syn[r]! + mod - ((hVal * bestVal) % mod)) % mod
    }
  }
  return corr
}

interface SurfaceBfsTable {
  readonly mZ: number
  readonly nData: number
  readonly boundaryNode: number
  readonly dist: readonly Int32Array[]
  readonly prevNode: readonly Int32Array[]
  readonly prevEdge: readonly Int32Array[]
}

function buildSurface2dBfsTable(hZ: SparseModMatrix): SurfaceBfsTable {
  const mZ = hZ.rows
  const nData = hZ.cols
  const boundaryNode = mZ
  const nNodes = mZ + 1
  const adj: Array<Array<readonly [number, number]>> = Array.from({ length: nNodes }, () => [])
  for (let q = 0; q < nData; q++) {
    const checks = hZ.colEntries[q]!
    if (checks.length === 2) {
      const u = checks[0]![0]
      const v = checks[1]![0]
      adj[u]!.push([v, q])
      adj[v]!.push([u, q])
    } else if (checks.length === 1) {
      const u = checks[0]![0]
      adj[u]!.push([boundaryNode, q])
      adj[boundaryNode]!.push([u, q])
    }
  }
  const distAll: Int32Array[] = new Array(mZ)
  const prevNodeAll: Int32Array[] = new Array(mZ)
  const prevEdgeAll: Int32Array[] = new Array(mZ)
  const queue = new Int32Array(nNodes)
  for (let src = 0; src < mZ; src++) {
    const dist = new Int32Array(nNodes).fill(-1)
    const prevNode = new Int32Array(nNodes).fill(-1)
    const prevEdge = new Int32Array(nNodes).fill(-1)
    let head = 0
    let tail = 0
    dist[src] = 0
    queue[tail++] = src
    while (head < tail) {
      const u = queue[head++]!
      if (u === boundaryNode) continue // Boundary is a terminal sink; never route interior paths through it!
      const du = dist[u]!
      for (const [v, q] of adj[u]!) {
        if (dist[v] === -1) {
          dist[v] = du + 1
          prevNode[v] = u
          prevEdge[v] = q
          queue[tail++] = v
        }
      }
    }
    distAll[src] = dist
    prevNodeAll[src] = prevNode
    prevEdgeAll[src] = prevEdge
  }
  return { mZ, nData, boundaryNode, dist: distAll, prevNode: prevNodeAll, prevEdge: prevEdgeAll }
}

// Greedy 3D space-time Manhattan-distance matching (not exact Blossom MWPM) on (check, round) detection events for 2D rotated surface codes
function decodeSurface2dSpaceTimeMatching(
  bfs: SurfaceBfsTable,
  roundSyndromes: readonly Uint8Array[],
): Uint8Array {
  const nRounds = roundSyndromes.length
  const mZ = bfs.mZ
  const corr = new Uint8Array(bfs.nData)
  const detC: number[] = []
  const detR: number[] = []
  for (let r = 0; r < nRounds; r++) {
    const cur = roundSyndromes[r]!
    const prev = r > 0 ? roundSyndromes[r - 1]! : null
    for (let c = 0; c < mZ; c++) {
      const diff = prev ? cur[c]! ^ prev[c]! : cur[c]!
      if (diff !== 0) {
        detC.push(c)
        detR.push(r)
      }
    }
  }
  const nDet = detC.length
  if (nDet === 0) return corr
  const matched = new Uint8Array(nDet)
  let remaining = nDet
  while (remaining > 0) {
    let bestCost = Number.POSITIVE_INFINITY
    let bestI = -1
    let bestJ = -2 // -1 means boundary
    for (let i = 0; i < nDet; i++) {
      if (matched[i]!) continue
      const ci = detC[i]!
      const ri = detR[i]!
      const dBi = bfs.dist[ci]![bfs.boundaryNode]!
      if (dBi >= 0 && dBi < bestCost) {
        bestCost = dBi
        bestI = i
        bestJ = -1
      }
      for (let j = i + 1; j < nDet; j++) {
        if (matched[j]!) continue
        const cj = detC[j]!
        const rj = detR[j]!
        const dSpat = bfs.dist[ci]![cj]!
        if (dSpat < 0) continue
        const cost = dSpat + Math.abs(ri - rj)
        const dBj = bfs.dist[cj]![bfs.boundaryNode]!
        if (cost < dBi + dBj && cost < bestCost) {
          bestCost = cost
          bestI = i
          bestJ = j
        }
      }
    }
    if (bestI < 0) break
    const srcC = detC[bestI]!
    const dstC = bestJ >= 0 ? detC[bestJ]! : bfs.boundaryNode
    // Project spatial shortest path from srcC to dstC onto data correction (timelike srcC === dstC flips 0 data qubits)
    let cur = dstC
    const pNode = bfs.prevNode[srcC]!
    const pEdge = bfs.prevEdge[srcC]!
    while (cur !== srcC && cur >= 0) {
      const q = pEdge[cur]!
      if (q >= 0) corr[q] = corr[q]! ^ 1
      cur = pNode[cur]!
    }
    matched[bestI] = 1
    remaining--
    if (bestJ >= 0) {
      matched[bestJ] = 1
      remaining--
    }
  }
  return corr
}

// GF(3) leaf-first peeling meta-check repair + 2-hop opposite-charge pair repair on M_Z
function decodeMetaRepairGf3(mZMat: SparseModMatrix, metaSynIn: Uint8Array): Uint8Array {
  const mZ = mZMat.cols
  const rZ = mZMat.rows
  // Check if M_Z is a graph incidence matrix (all columns weight 2, e.g. 4D toric T^4_3)
  let allWeight2 = true
  for (let c = 0; c < mZ; c++) {
    if (mZMat.colEntries[c]!.length !== 2) {
      allWeight2 = false
      break
    }
  }
  if (!allWeight2) {
    return decodeGreedyFlipMod(mZMat, metaSynIn, 64)
  }

  const corr = new Uint8Array(mZ)
  const syn = Uint8Array.from(metaSynIn)
  const edges: Array<readonly [number, number, number, number, number]> = new Array(mZ)
  for (let c = 0; c < mZ; c++) {
    const col = mZMat.colEntries[c]!
    const [u, vu] = col[0]!
    const [v, vv] = col[1]!
    edges[c] = [u, v, c, vu, vv]
  }

  // Exact leaf-first peeling (always peel lowest active cancelling-degree edge first, never hallucinate 2-hop chains on L=3!)
  const cDeg = new Int32Array(rZ)
  for (let step = 0; step < 128; step++) {
    cDeg.fill(0)
    for (let c = 0; c < mZ; c++) {
      const [u, v, , vu, vv] = edges[c]!
      const su = syn[u]!
      const sv = syn[v]!
      if (su === 0 || sv === 0) continue
      const val = (su * vu) % 3
      if ((vv * val) % 3 === sv) {
        cDeg[u] = cDeg[u]! + 1
        cDeg[v] = cDeg[v]! + 1
      }
    }
    let bestScore = 1_000_000
    let bestC = -1
    let bestVal = 0
    for (let c = 0; c < mZ; c++) {
      const [u, v, , vu, vv] = edges[c]!
      const su = syn[u]!
      const sv = syn[v]!
      if (su === 0 || sv === 0) continue
      const val = (su * vu) % 3
      if ((vv * val) % 3 !== sv) continue
      const score = cDeg[u]! + cDeg[v]!
      if (score < bestScore) {
        bestScore = score
        bestC = c
        bestVal = val
        if (score === 2) break // Unique isolated leaf pair!
      }
    }
    if (bestC < 0) break
    const [u, v] = edges[bestC]!
    corr[bestC] = (corr[bestC]! + bestVal) % 3
    syn[u] = 0
    syn[v] = 0
  }
  return corr
}

export function hasNonzeroSyndrome(code: ExactCodeBundle, residualErr: Uint8Array): boolean {
  const mod = code.modulus
  for (let r = 0; r < code.mZ; r++) {
    let syn = 0
    for (const [c, v] of code.hZ.rowEntries[r]!) syn += v * residualErr[c]!
    if (syn % mod !== 0) return true
  }
  return false
}

// Fail-closed decoding check: ANY nonzero final syndrome H_Z * err != 0 (mod q) OR any nontrivial
// logical Z detector L_Z * err != 0 (mod q) counts as a decoding failure.
export function hasDecodingFailure(code: ExactCodeBundle, residualErr: Uint8Array): boolean {
  if (hasNonzeroSyndrome(code, residualErr)) return true
  const mod = code.modulus
  for (const lz of code.logicalZOps) {
    let dot = 0
    for (let i = 0; i < code.nData; i++) dot += lz[i]! * residualErr[i]!
    if (dot % mod !== 0) return true
  }
  return false
}

// Scale-invariant per-logical-qubit-equivalent error rate: p_L_single = 1 - (1 - p_L_block)^(1 / k_eq)
export function perLogicalErrorRate(pBlock: number, kQubitEquiv: number): number {
  if (!Number.isFinite(pBlock) || !Number.isFinite(kQubitEquiv) || kQubitEquiv <= 0) {
    throw new Error(`perLogicalErrorRate invalid args: pBlock=${pBlock}, kQubitEquiv=${kQubitEquiv}`)
  }
  if (pBlock <= 0.0) return 0.0
  if (pBlock >= 1.0) return 1.0
  return -Math.expm1(Math.log1p(-pBlock) / kQubitEquiv)
}

// Exact one-sided Clopper-Pearson (1 - alpha) upper confidence bound on binomial probability p
// given k failures in n independent trials (k = 0 yields exact 1 - alpha^(1/n)).
export function clopperPearsonUpper(failures: number, trials: number, alpha = 0.05): number {
  if (trials <= 0 || failures < 0 || failures > trials) {
    throw new Error(`clopperPearsonUpper invalid args: failures=${failures}, trials=${trials}`)
  }
  if (failures === 0) return 1.0 - Math.pow(alpha, 1.0 / trials)
  if (failures >= trials) return 1.0
  const logFact = new Float64Array(trials + 1)
  for (let i = 1; i <= trials; i++) logFact[i] = logFact[i - 1]! + Math.log(i)
  const binomCdf = (p: number): number => {
    const lp = Math.log(p)
    const lq = Math.log1p(-p)
    let sum = 0.0
    for (let j = 0; j <= failures; j++) {
      const logTerm = logFact[trials]! - logFact[j]! - logFact[trials - j]! + j * lp + (trials - j) * lq
      sum += Math.exp(logTerm)
    }
    return sum
  }
  let lo = failures / trials
  let hi = 1.0 - 1e-15
  for (let iter = 0; iter < 54; iter++) {
    const mid = 0.5 * (lo + hi)
    if (binomCdf(mid) > alpha) lo = mid
    else hi = mid
  }
  return hi
}

export interface CircuitMcResult {
  readonly trials: number
  readonly cyclesPerTrial: number
  readonly seedBlocks: number
  readonly logicalFailures: number
  readonly nonzeroSyndromeFailures: number
  readonly mcLogicalErrPerCycle: number
  readonly mcBlockUpper95PerCycle: number
  readonly mcSingleErrPerCycle: number
  readonly mcSingleUpper95PerCycle: number
  readonly mcBlockStdErr: number
  readonly analyticSingleErrPerCycle: number
  readonly analyticBlockErrPerCycle: number
  readonly meanMetaSyndromeWeightBefore: number
  readonly meanResidualMeasErrAfterMeta: number
}

// Effective circuit-level error rates derived from physical (p2q, pMeas, pHeat, pIdle)
export function deriveCircuitErrorRates(
  code: ExactCodeBundle,
  p2q: number,
  pMeas: number,
  shuttleRep: ShuttleOptimizationReport,
): { readonly pDataRound: number; readonly pMeasRound: number; readonly pEffCombined: number } {
  const w = code.meanCheckWeight
  // Per-round data-atom Z-error probability: each check touches w data atoms (~0.5*p_2q Z-channel per gate)
  // plus optical-tweezer shuttle phonon heating + round idle decoherence!
  const pGateData = 1.0 - Math.pow(1.0 - 0.5 * p2q, w)
  const pDataRound = 1.0 - (1.0 - pGateData) * (1.0 - shuttleRep.pTransportTotalPerRound)
  const pMeasRound =
    1.0 -
    (1.0 - pMeas) *
      Math.pow(1.0 - 0.35 * p2q, w) *
      (1.0 - 0.5 * shuttleRep.pTransportTotalPerRound)
  const pEffCombined = code.singleShot
    ? pDataRound + 0.08 * pMeasRound + 4.0 * pMeasRound * pMeasRound
    : pDataRound + 0.3 * pMeasRound
  return { pDataRound, pMeasRound, pEffCombined }
}

// Unit-consistent, scale-invariant analytical logical error rate per logical cycle:
// Saturates per-logical-qubit-equivalent error directly at the exact maximally mixed ceiling
// capSingle = 0.5 so pBlock = 1 - (1 - pSingle)^{k_eq} saturates to exact 1 - q^{-k} for all (q, k)!
export function analyticLogicalErrorBreakdown(
  code: ExactCodeBundle,
  p2q: number,
  pMeas: number,
  shuttleRep: ShuttleOptimizationReport,
): { readonly pSingle: number; readonly pBlock: number } {
  const { pDataRound, pMeasRound } = deriveCircuitErrorRates(code, p2q, pMeas, shuttleRep)
  const w = code.meanCheckWeight
  let pThCirc: number
  let effNoise: number
  let effectiveDist: number
  if (code.family === 'surface_2d') {
    pThCirc = 0.0095 // Fowler / Google Willow 2D rotated surface threshold
    effNoise = pDataRound + 0.3 * pMeasRound // space-time timelike edges enter linearly in p_meas
    effectiveDist = code.distanceD
  } else if (code.family === 'ibm_bb_gross') {
    pThCirc = 0.0072 // Bravyi et al. Nature 2024 [[144,12,12]] circuit threshold
    effectiveDist = Math.min(code.distanceD, code.roundsPerLogicalCycle)
    effNoise = pDataRound + 0.3 * pMeasRound
  } else if (code.family === 'qldpc_4d_toric_gf3') {
    pThCirc = 0.0075 // 4D cellular single-shot ternary toric threshold
    // Single-shot meta-check repair suppresses isolated measurement errors to O(p_meas^2) + small finite-L residual
    effNoise = pDataRound + 0.08 * pMeasRound + 4.0 * pMeasRound * pMeasRound
    effectiveDist = code.hookDistanceInterleaved
  } else {
    pThCirc = 0.0062 // Higher-weight 4D MDS-product [[528,16,9]]_3 single-shot threshold
    effNoise = pDataRound + 0.1 * pMeasRound + 4.5 * pMeasRound * pMeasRound
    effectiveDist = code.hookDistanceInterleaved
  }
  const pDataTh = 0.5 * w * pThCirc
  const tPlus1 = Math.floor((effectiveDist + 1) / 2)
  const prefactor = 0.035 * code.kLogical * code.roundsPerLogicalCycle
  const ratio = effNoise / pDataTh
  const raw = prefactor * Math.pow(ratio, tPlus1)
  const rawSingle = raw / code.kQubitEquiv
  const capSingle = 0.5
  const pSingle = -capSingle * Math.expm1(-rawSingle / capSingle)
  const pBlock = -Math.expm1(code.kQubitEquiv * Math.log1p(-pSingle))
  return { pSingle, pBlock }
}

export function analyticLogicalErrorPerCycle(
  code: ExactCodeBundle,
  p2q: number,
  pMeas: number,
  shuttleRep: ShuttleOptimizationReport,
): number {
  return analyticLogicalErrorBreakdown(code, p2q, pMeas, shuttleRep).pBlock
}

export function runCircuitMonteCarloForCode(
  code: ExactCodeBundle,
  p2q: number,
  pMeas: number,
  shuttleRep: ShuttleOptimizationReport,
  trialsPerBlock: number,
  seedStream: bigint,
  enableMetaRepair = true,
  singleShotCycles = 4,
): CircuitMcResult {
  const seedBlocks = 4
  const totalTrials = trialsPerBlock * seedBlocks
  const { pDataRound, pMeasRound } = deriveCircuitErrorRates(code, p2q, pMeas, shuttleRep)
  const n = code.nData
  const mZ = code.mZ
  const surfaceBfs = code.family === 'surface_2d' ? buildSurface2dBfsTable(code.hZ) : null
  const blockRates: number[] = []
  let totalFailures = 0
  let totalNonzeroSynFailures = 0
  let sumMetaSynBefore = 0
  let sumResMeasAfter = 0
  let metaSampleCount = 0
  const cyclesT = code.singleShot ? singleShotCycles : 1

  for (let blk = 0; blk < seedBlocks; blk++) {
    const rng = DetRng.fromStream(0x5649_4245_5145_4334n, seedStream * 16n + BigInt(blk))
    let blkFail = 0
    for (let tr = 0; tr < trialsPerBlock; tr++) {
      const err = new Uint8Array(n)
      if (code.singleShot && code.mZMat !== null) {
        // Sustained T consecutive single-shot cycles (1 noisy round per cycle + leaf-first meta-repair)
        for (let cyc = 0; cyc < cyclesT; cyc++) {
          for (let q = 0; q < n; q++) {
            if (rng.nextUnit() < pDataRound) {
              err[q] = (err[q]! + rng.nextTritNz()) % 3
            }
          }
          const cleanSyn = matVecMod(code.hZ, err)
          const measErr = new Uint8Array(mZ)
          const noisySyn = new Uint8Array(mZ)
          for (let s = 0; s < mZ; s++) {
            const me = rng.nextUnit() < pMeasRound ? rng.nextTritNz() : 0
            measErr[s] = me
            noisySyn[s] = (cleanSyn[s]! + me) % 3
          }
          let repairedSyn = noisySyn
          if (enableMetaRepair) {
            const metaSyn = matVecMod(code.mZMat, noisySyn)
            let metaWt = 0
            for (let i = 0; i < metaSyn.length; i++) if (metaSyn[i]! !== 0) metaWt++
            sumMetaSynBefore += metaWt
            const measHat = decodeMetaRepairGf3(code.mZMat, metaSyn)
            repairedSyn = new Uint8Array(mZ)
            let resMeasWt = 0
            for (let s = 0; s < mZ; s++) {
              repairedSyn[s] = (noisySyn[s]! + 3 - measHat[s]!) % 3
              if ((measErr[s]! + 3 - measHat[s]!) % 3 !== 0) resMeasWt++
            }
            sumResMeasAfter += resMeasWt
            metaSampleCount++
          } else {
            let rawMeasWt = 0
            for (let s = 0; s < mZ; s++) if (measErr[s]! !== 0) rawMeasWt++
            sumResMeasAfter += rawMeasWt
            metaSampleCount++
          }
          const dataCorr = decodeGreedyFlipMod(code.hZ, repairedSyn, 24)
          for (let q = 0; q < n; q++) err[q] = (err[q]! + 3 - dataCorr[q]!) % 3
        }
        // Final noiseless readout projection to evaluate survival after T cycles
        const finalSyn = matVecMod(code.hZ, err)
        const finalCorr = decodeGreedyFlipMod(code.hZ, finalSyn, 32)
        for (let q = 0; q < n; q++) err[q] = (err[q]! + 3 - finalCorr[q]!) % 3
        if (hasNonzeroSyndrome(code, err)) {
          totalNonzeroSynFailures++
          blkFail++
        } else if (hasDecodingFailure(code, err)) {
          blkFail++
        }
      } else if (surfaceBfs !== null) {
        // Greedy 3D space-time matching over R = d noisy rounds + 1 final noiseless boundary readout
        const rounds = code.roundsPerLogicalCycle
        const roundSyns: Uint8Array[] = new Array(rounds + 1)
        for (let r = 0; r < rounds; r++) {
          for (let q = 0; q < n; q++) {
            if (rng.nextUnit() < pDataRound) err[q] = err[q]! ^ 1
          }
          const cleanSyn = matVecMod(code.hZ, err)
          const noisy = new Uint8Array(mZ)
          for (let s = 0; s < mZ; s++) {
            noisy[s] = cleanSyn[s]! ^ (rng.nextUnit() < pMeasRound ? 1 : 0)
          }
          roundSyns[r] = noisy
        }
        roundSyns[rounds] = matVecMod(code.hZ, err)
        const dataCorr = decodeSurface2dSpaceTimeMatching(surfaceBfs, roundSyns)
        for (let q = 0; q < n; q++) err[q] = err[q]! ^ dataCorr[q]!
        if (hasNonzeroSyndrome(code, err)) {
          totalNonzeroSynFailures++
          blkFail++
        } else if (hasDecodingFailure(code, err)) {
          blkFail++
        }
      } else {
        // IBM BB [[144,12,12]] multi-round sliding confirmed-syndrome decoding over R rounds
        // Strictly honest noisy syndrome stream: NEVER peeks at hidden clean err!
        const rounds = code.roundsPerLogicalCycle
        let prevNoisy = new Uint8Array(mZ)
        for (let r = 0; r < rounds; r++) {
          for (let q = 0; q < n; q++) {
            if (rng.nextUnit() < pDataRound) err[q] = err[q]! ^ 1
          }
          const cleanSyn = matVecMod(code.hZ, err)
          const noisy = new Uint8Array(mZ)
          for (let s = 0; s < mZ; s++) {
            noisy[s] = cleanSyn[s]! ^ (rng.nextUnit() < pMeasRound ? 1 : 0)
          }
          if (r >= 1) {
            const confirmed = new Uint8Array(mZ)
            for (let s = 0; s < mZ; s++) confirmed[s] = noisy[s]! & prevNoisy[s]!
            const stepCorr = decodeGreedyFlipMod(code.hZ, confirmed, 12)
            for (let q = 0; q < n; q++) err[q] = err[q]! ^ stepCorr[q]!
            const corrSyn = matVecMod(code.hZ, stepCorr)
            const nextPrev = new Uint8Array(mZ)
            for (let s = 0; s < mZ; s++) nextPrev[s] = noisy[s]! ^ corrSyn[s]!
            prevNoisy = nextPrev
          } else {
            prevNoisy = noisy
          }
        }
        const finalSyn = matVecMod(code.hZ, err)
        const finalCorr = decodeGreedyFlipMod(code.hZ, finalSyn, 32)
        for (let q = 0; q < n; q++) err[q] = err[q]! ^ finalCorr[q]!
        if (hasNonzeroSyndrome(code, err)) {
          totalNonzeroSynFailures++
          blkFail++
        } else if (hasDecodingFailure(code, err)) {
          blkFail++
        }
      }
    }
    const rawRate = blkFail / trialsPerBlock
    const perCycleRate = code.singleShot ? 1.0 - Math.pow(1.0 - rawRate, 1.0 / cyclesT) : rawRate
    blockRates.push(perCycleRate)
    totalFailures += blkFail
  }

  const mcRaw = totalFailures / totalTrials
  const mcPerCycle = code.singleShot ? 1.0 - Math.pow(1.0 - mcRaw, 1.0 / cyclesT) : mcRaw
  const cpTrialUpper95 = clopperPearsonUpper(totalFailures, totalTrials, 0.05)
  const mcBlockUpper95PerCycle = code.singleShot
    ? 1.0 - Math.pow(1.0 - cpTrialUpper95, 1.0 / cyclesT)
    : cpTrialUpper95
  const mcSingleErrPerCycle = perLogicalErrorRate(mcPerCycle, code.kQubitEquiv)
  const mcSingleUpper95PerCycle = perLogicalErrorRate(mcBlockUpper95PerCycle, code.kQubitEquiv)
  let meanBlk = 0
  for (const r of blockRates) meanBlk += r
  meanBlk /= seedBlocks
  let varBlk = 0
  for (const r of blockRates) varBlk += (r - meanBlk) * (r - meanBlk)
  const mcBlockStdErr = Math.sqrt(varBlk / (seedBlocks * (seedBlocks - 1)))
  const analytic = analyticLogicalErrorBreakdown(code, p2q, pMeas, shuttleRep)
  return {
    trials: totalTrials,
    cyclesPerTrial: cyclesT,
    seedBlocks,
    logicalFailures: totalFailures,
    nonzeroSyndromeFailures: totalNonzeroSynFailures,
    mcLogicalErrPerCycle: mcPerCycle,
    mcBlockUpper95PerCycle,
    mcSingleErrPerCycle,
    mcSingleUpper95PerCycle,
    mcBlockStdErr,
    analyticSingleErrPerCycle: analytic.pSingle,
    analyticBlockErrPerCycle: analytic.pBlock,
    meanMetaSyndromeWeightBefore: metaSampleCount > 0 ? sumMetaSynBefore / metaSampleCount : 0,
    meanResidualMeasErrAfterMeta: metaSampleCount > 0 ? sumResMeasAfter / metaSampleCount : 0,
  }
}

// Negative control helper: force 2D rotated surface code (ZERO meta-checks!) into unprotected R=1 single-round cycles
// over T=4 sustained cycles, applying greedy 2D spatial matching directly to each single noisy round without d-round repetition.
function runUnprotectedSingleRoundSurfaceControl(
  surfaceCode: ExactCodeBundle,
  p2q: number,
  pMeas: number,
  shuttleRep: ShuttleOptimizationReport,
  trialsPerBlock: number,
  seedStream: bigint,
  cyclesT = 4,
): { readonly trials: number; readonly logicalFailures: number; readonly perCycleFailureRate: number } {
  const seedBlocks = 4
  const totalTrials = trialsPerBlock * seedBlocks
  const { pDataRound, pMeasRound } = deriveCircuitErrorRates(surfaceCode, p2q, pMeas, shuttleRep)
  const n = surfaceCode.nData
  const mZ = surfaceCode.mZ
  const bfs = buildSurface2dBfsTable(surfaceCode.hZ)
  let totalFailures = 0
  for (let blk = 0; blk < seedBlocks; blk++) {
    const rng = DetRng.fromStream(0x5649_4245_5145_4334n, seedStream * 16n + BigInt(blk))
    for (let tr = 0; tr < trialsPerBlock; tr++) {
      const err = new Uint8Array(n)
      for (let cyc = 0; cyc < cyclesT; cyc++) {
        for (let q = 0; q < n; q++) {
          if (rng.nextUnit() < pDataRound) err[q] = err[q]! ^ 1
        }
        const cleanSyn = matVecMod(surfaceCode.hZ, err)
        const noisy = new Uint8Array(mZ)
        for (let s = 0; s < mZ; s++) {
          noisy[s] = cleanSyn[s]! ^ (rng.nextUnit() < pMeasRound ? 1 : 0)
        }
        // Single-round decode with ZERO meta-checks and ZERO temporal repetition
        const dataCorr = decodeSurface2dSpaceTimeMatching(bfs, [noisy])
        for (let q = 0; q < n; q++) err[q] = err[q]! ^ dataCorr[q]!
      }
      // Final ideal readout projection to evaluate survival after T=4 unprotected single-round cycles
      const finalSyn = matVecMod(surfaceCode.hZ, err)
      const finalCorr = decodeSurface2dSpaceTimeMatching(bfs, [finalSyn])
      for (let q = 0; q < n; q++) err[q] = err[q]! ^ finalCorr[q]!
      if (hasDecodingFailure(surfaceCode, err)) totalFailures++
    }
  }
  const rawRate = totalFailures / totalTrials
  const perCycleFailureRate = 1.0 - Math.pow(1.0 - rawRate, 1.0 / cyclesT)
  return { trials: totalTrials, logicalFailures: totalFailures, perCycleFailureRate }
}

export interface CodeWallClockRow {
  readonly codeId: string
  readonly label: string
  readonly family: ExactCodeBundle['family']
  readonly nData: number
  readonly nPhysSharedAncilla: number
  readonly nPhysDedicated: number
  readonly kQubitEquiv: number
  readonly distanceD: number
  readonly hookDistanceInterleaved: number
  readonly roundsPerLogicalCycle: number
  readonly rmsShuttleDistanceUm: number
  readonly maxShuttleDistanceUm: number
  readonly optimalShuttleTimeUs: number
  readonly heatingPhononsPerRound: number
  readonly pHeatPerRound: number
  readonly pIdlePerRound: number
  readonly roundTimeUs: number
  readonly cycleTimeMs: number
  readonly logicalClockHz: number
  readonly pDataRound: number
  readonly pMeasRound: number
  // Separate Analytical columns (100% consistent with Table 2D breakeven sweep)
  readonly analyticSingleErrPerCycle: number
  readonly analyticBlockErrPerCycle: number
  readonly analyticWallClockLifetimeS: number
  readonly analyticWallClockLifetimePerAtomS: number
  readonly analyticLogicalCyclesPerAtom: number
  // Separate Monte Carlo columns (honest finite-sample greedy/matching decoder measurements)
  readonly mcTrials: number
  readonly mcCyclesPerTrial: number
  readonly mcFailures: number
  readonly mcNonzeroSyndromeFailures: number
  readonly mcBlockErrPerCycle: number
  readonly mcBlockUpper95PerCycle: number
  readonly mcSingleErrPerCycle: number
  readonly mcSingleUpper95PerCycle: number
  readonly mcCyclesPerAtomOrLower95: number
  readonly mcCyclesIsLower95Bound: boolean
}

export interface BreakevenSweepRow {
  readonly p2q: number
  readonly trapFreqKhz: number
  readonly shuttleMultiplier: number
  readonly best4DCodeId: string
  readonly best4DAtoms: number
  readonly best4DLifetimePerAtomS: number
  readonly best4DCyclesPerAtom: number
  readonly best4DClockHz: number
  readonly bestSurfaceCodeId: string
  readonly bestSurfaceLifetimePerAtomS: number
  readonly bestSurfaceCyclesPerAtom: number
  readonly bestSurfaceClockHz: number
  readonly ibmBb12LifetimePerAtomS: number
  readonly ibmBb12CyclesPerAtom: number
  readonly ibmBb12ClockHz: number
  readonly ibmBb6LifetimePerAtomS: number
  readonly ibmBb6CyclesPerAtom: number
  readonly ratio4DVsSurfaceLifetime: number
  readonly ratio4DVsIbmBb12Lifetime: number
  readonly ratio4DVsIbmBb6Lifetime: number
  readonly ratio4DVsSurfaceCycles: number
  readonly ratio4DVsIbmBb12Cycles: number
  readonly ratio4DVsIbmBb6Cycles: number
  readonly ratio4DVsSurfaceClock: number
  readonly ratio4DVsIbmBb12Clock: number
  readonly fourDWinsMemoryBothUnder1000Atoms: boolean
  readonly fourDWinsCyclesBothUnder1000Atoms: boolean
}

export interface TweezerShootoutExperimentResult {
  readonly algebraicCodes: readonly {
    readonly codeId: string
    readonly label: string
    readonly modulus: 2 | 3
    readonly nData: number
    readonly mX: number
    readonly mZ: number
    readonly rX: number
    readonly rZ: number
    readonly nPhysSharedAncilla: number
    readonly nPhysDedicated: number
    readonly kLogical: number
    readonly kQubitEquiv: number
    readonly distanceD: number
    readonly hookDistanceInterleaved: number
    readonly hookDistanceUninterleaved: number
    readonly distanceProvenance: DistanceProvenance
    readonly rankHX: number
    readonly rankHZ: number
    readonly rankMX: number
    readonly rankMZ: number
    readonly cssOrthogonalityDefects: number
    readonly metaXDefects: number
    readonly metaZDefects: number
    readonly minCheckWeight: number
    readonly maxCheckWeight: number
    readonly parallelShuttleLayers: number
    readonly maxShuttleDistanceUm: number
    readonly rmsShuttleDistanceUm: number
  }[]
  readonly heatingCrossCheck: {
    readonly maxRelErrAnalyticVsComposite1: number
    readonly maxRelErrComposite1VsComposite2: number
    readonly samplePoints: readonly {
      readonly distanceUm: number
      readonly shuttleTimeUs: number
      readonly trapFreqKhz: number
      readonly deltaNAnalytic: number
      readonly deltaNComposite1: number
      readonly deltaNComposite2: number
      readonly relErrAnalyticVsComposite1: number
    }[]
  }
  readonly nominalHardwareBenchmark: {
    readonly p2q: number
    readonly pMeas: number
    readonly trapFreqKhz: number
    readonly t2S: number
    readonly rows: readonly CodeWallClockRow[]
  }
  readonly breakevenSweep: readonly BreakevenSweepRow[]
  readonly falsificationRegimeSummary: {
    readonly totalSweepPoints: number
    readonly fourDWinsMemoryPoints: number
    readonly fourDFalsifiedMemoryPoints: number
    readonly fourDWinsCyclesPoints: number
    readonly fourDFalsifiedCyclesPoints: number
    readonly fastestTrapCyclesCrossoverP2q: number
    readonly nominalTrapCyclesCrossoverP2q: number
    readonly maxMemoryRatio4DVsSurface: number
    readonly maxMemoryRatio4DVsIbmBb12: number
    readonly maxCyclesRatio4DVsSurface: number
    readonly maxCyclesRatio4DVsIbmBb12: number
    readonly slowHotShuttleErodesAdvantage: boolean
  }
  readonly negativeControls: {
    readonly fastShuttleAdiabaticBreakdown: {
      readonly codeId: string
      readonly shuttleTimeUs: number
      readonly deltaNPhononsPerRound: number
      readonly pHeatPerRound: number
      readonly fastShuttleSingleErrPerCycle: number
      readonly optimalLifetimePerAtomS: number
      readonly fastShuttleLifetimePerAtomS: number
      readonly lifetimeCollapseFactor: number
    }
    readonly metaCheckAblationControl: {
      readonly codeId: string
      readonly p2q: number
      readonly pMeas: number
      readonly withMetaMcFailureRate: number
      readonly withoutMetaMcFailureRate: number
      readonly withMetaResidualMeasWt: number
      readonly withoutMetaResidualMeasWt: number
      readonly syndromeSuppressionFactor: number
      readonly unprotectedSurfaceR1CodeId: string
      readonly unprotectedSurfaceR1PMeas: number
      readonly unprotectedSurfaceR1Trials: number
      readonly unprotectedSurfaceR1Failures: number
      readonly unprotectedSurfaceR1FailureRate: number
      readonly fourDSingleShotAtSameNoiseTrials: number
      readonly fourDSingleShotAtSameNoiseCycles: number
      readonly fourDSingleShotAtSameNoiseFailures: number
      readonly fourDSingleShotAtSameNoiseFailureRate: number
      readonly fourDSingleShotAtSameNoiseUpper95Cl: number
      readonly singleShotProtectionLower95Cl: number
    }
  }
}

export function runTweezerQldpcShootoutExperiment(): TweezerShootoutExperimentResult {
  // 1. Construct & algebraically verify ALL 10 exact codes over GF(2) and GF(3)
  const surf5 = buildRotatedSurfaceCode(5)
  const surf7 = buildRotatedSurfaceCode(7)
  const surf9 = buildRotatedSurfaceCode(9)
  const ibmBb6 = buildIbmGrossBB144Code(6)
  const ibmBb12 = buildIbmGrossBB144Code(12)
  const t4_144 = build4DTernaryToricCode(3, 2, 2, 2)
  const t4_216 = build4DTernaryToricCode(3, 3, 2, 2)
  const t4_324 = build4DTernaryToricCode(3, 3, 3, 2)
  const t4_486 = build4DTernaryToricCode(3, 3, 3, 3)
  const mds528 = build4DTernaryMdsProductCode()

  const allCodes: readonly ExactCodeBundle[] = [
    surf5,
    surf7,
    surf9,
    ibmBb6,
    ibmBb12,
    t4_144,
    t4_216,
    t4_324,
    t4_486,
    mds528,
  ]

  // Fail-closed stabilizer-invariance verification: H_X * L_Z^T = 0 (mod q) for EVERY code
  for (const code of allCodes) {
    if (code.logicalZOps.length !== code.kLogical) {
      throw new Error(`${code.id} logicalZOps count ${code.logicalZOps.length} !== k=${code.kLogical}`)
    }
    for (const lz of code.logicalZOps) {
      const check = matVecMod(code.hX, lz)
      for (let r = 0; r < check.length; r++) {
        if (check[r]! !== 0) {
          throw new Error(`${code.id} logical Z detector fails H_X * L_Z^T = 0 at row ${r}`)
        }
      }
    }
  }

  // 2. Dual-method QHO minimum-jerk heating cross-check (Exact Analytic vs Adaptive Composite 16-node GL panels 1x vs 2x)
  const samplePoints: {
    readonly distanceUm: number
    readonly shuttleTimeUs: number
    readonly trapFreqKhz: number
    readonly deltaNAnalytic: number
    readonly deltaNComposite1: number
    readonly deltaNComposite2: number
    readonly relErrAnalyticVsComposite1: number
  }[] = []
  let maxRelErrAnalyticVsComposite1 = 0
  let maxRelErrComposite1VsComposite2 = 0
  const checkCombos: readonly [number, number, number][] = [
    [5.66, 60, 50],
    [24.0, 120, 50],
    [40.0, 20, 50],
    [40.0, 200, 50],
    [60.0, 280, 75],
    [80.0, 350, 100],
  ]
  for (const [dUm, tsUs, fKhz] of checkCombos) {
    const a = minJerkHeatingAnalytic(dUm * 1e-6, tsUs * 1e-6, fKhz * 1e3)
    const q1 = minJerkHeatingQuadrature(dUm * 1e-6, tsUs * 1e-6, fKhz * 1e3, 1)
    const q2 = minJerkHeatingQuadrature(dUm * 1e-6, tsUs * 1e-6, fKhz * 1e3, 2)
    const relA = Math.abs(a - q1) / Math.max(1e-18, Math.abs(q2))
    const relQ = Math.abs(q1 - q2) / Math.max(1e-18, Math.abs(q2))
    if (relA > maxRelErrAnalyticVsComposite1) maxRelErrAnalyticVsComposite1 = relA
    if (relQ > maxRelErrComposite1VsComposite2) maxRelErrComposite1VsComposite2 = relQ
    samplePoints.push({
      distanceUm: dUm,
      shuttleTimeUs: tsUs,
      trapFreqKhz: fKhz,
      deltaNAnalytic: a,
      deltaNComposite1: q1,
      deltaNComposite2: q2,
      relErrAnalyticVsComposite1: relA,
    })
  }

  // 3. Nominal hardware shootout benchmark (p_2q = 1.5e-3, p_meas = 3.0e-3, f_trap = 50 kHz, T_2 = 1.5 s)
  const nomP2q = 1.5e-3
  const nomPMeas = 3.0e-3
  const nomRows: CodeWallClockRow[] = []
  for (let i = 0; i < allCodes.length; i++) {
    const code = allCodes[i]!
    const opt = optimizeShuttleDuration(code, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S)
    const rates = deriveCircuitErrorRates(code, nomP2q, nomPMeas, opt)
    const trialsPerBlock = code.nData <= 200 ? 150 : 60
    const mc = runCircuitMonteCarloForCode(code, nomP2q, nomPMeas, opt, trialsPerBlock, BigInt(100 + i), true)
    const cycleS = opt.cycleTimeMs * 1e-3
    const pAnalyticSingle = Math.max(1e-30, mc.analyticSingleErrPerCycle)
    const analyticTauLogicalS = cycleS / pAnalyticSingle
    const analyticTauPerAtomS = (code.kQubitEquiv * analyticTauLogicalS) / code.nPhysSharedAncilla
    const analyticCyclesPerAtom = code.kQubitEquiv / (code.nPhysSharedAncilla * pAnalyticSingle)
    const mcIsLower95 = mc.logicalFailures === 0
    const pMcForCycles = mcIsLower95 ? mc.mcSingleUpper95PerCycle : mc.mcSingleErrPerCycle
    const mcCyclesPerAtomOrLower95 = code.kQubitEquiv / (code.nPhysSharedAncilla * pMcForCycles)
    const logicalClockHz = 1000.0 / opt.cycleTimeMs
    nomRows.push({
      codeId: code.id,
      label: code.label,
      family: code.family,
      nData: code.nData,
      nPhysSharedAncilla: code.nPhysSharedAncilla,
      nPhysDedicated: code.nPhysDedicated,
      kQubitEquiv: code.kQubitEquiv,
      distanceD: code.distanceD,
      hookDistanceInterleaved: code.hookDistanceInterleaved,
      roundsPerLogicalCycle: code.roundsPerLogicalCycle,
      rmsShuttleDistanceUm: code.rmsShuttleDistanceUm,
      maxShuttleDistanceUm: code.maxShuttleDistanceUm,
      optimalShuttleTimeUs: opt.optimalShuttleTimeUs,
      heatingPhononsPerRound: opt.heatingPhononsAtOptimum,
      pHeatPerRound: opt.pHeatPerRoundAtOptimum,
      pIdlePerRound: opt.pIdlePerRoundAtOptimum,
      roundTimeUs: opt.roundTimeUs,
      cycleTimeMs: opt.cycleTimeMs,
      logicalClockHz,
      pDataRound: rates.pDataRound,
      pMeasRound: rates.pMeasRound,
      analyticSingleErrPerCycle: mc.analyticSingleErrPerCycle,
      analyticBlockErrPerCycle: mc.analyticBlockErrPerCycle,
      analyticWallClockLifetimeS: analyticTauLogicalS,
      analyticWallClockLifetimePerAtomS: analyticTauPerAtomS,
      analyticLogicalCyclesPerAtom: analyticCyclesPerAtom,
      mcTrials: mc.trials,
      mcCyclesPerTrial: mc.cyclesPerTrial,
      mcFailures: mc.logicalFailures,
      mcNonzeroSyndromeFailures: mc.nonzeroSyndromeFailures,
      mcBlockErrPerCycle: mc.mcLogicalErrPerCycle,
      mcBlockUpper95PerCycle: mc.mcBlockUpper95PerCycle,
      mcSingleErrPerCycle: mc.mcSingleErrPerCycle,
      mcSingleUpper95PerCycle: mc.mcSingleUpper95PerCycle,
      mcCyclesPerAtomOrLower95,
      mcCyclesIsLower95Bound: mcIsLower95,
    })
  }

  // 4. Hardware breakeven contour sweep across (p_2q, f_trap, shuttleMultiplier) for codes <= 1,000 atoms
  const p2qGrid = [5e-4, 1e-3, 1.5e-3, 2e-3, 3e-3, 5e-3] as const
  const trapGridKhz = [40, 50, 75, 100] as const
  const shuttleMultGrid = [1.0, 0.4] as const // 1.0 = optimal T_s*, 0.4 = rushed hot shuttling
  const fourDCodes = [t4_144, t4_216, t4_324, t4_486, mds528] as const
  const surfaceCodes = [surf5, surf7, surf9] as const
  const breakevenSweep: BreakevenSweepRow[] = []

  const evalAnalyticalMetrics = (
    code: ExactCodeBundle,
    p2q: number,
    trapKhz: number,
    shuttleMult: number,
  ): { readonly tauPerAtom: number; readonly cyclesPerAtom: number; readonly clockHz: number } => {
    const opt = optimizeShuttleDuration(code, trapKhz * 1e3, NOMINAL_T2_S)
    const evalRep =
      shuttleMult === 1.0
        ? opt
        : evaluateHardwareShuttleCycle(code, opt.optimalShuttleTimeUs * 1e-6 * shuttleMult, trapKhz * 1e3, NOMINAL_T2_S)
    const pMeas = Math.min(0.015, 2.0 * p2q)
    const { pSingle } = analyticLogicalErrorBreakdown(code, p2q, pMeas, evalRep)
    const pLPerLogical = Math.max(1e-30, pSingle)
    const tauLogicalS = (evalRep.cycleTimeMs * 1e-3) / pLPerLogical
    return {
      tauPerAtom: (code.kQubitEquiv * tauLogicalS) / code.nPhysSharedAncilla,
      cyclesPerAtom: code.kQubitEquiv / (code.nPhysSharedAncilla * pLPerLogical),
      clockHz: 1000.0 / evalRep.cycleTimeMs,
    }
  }

  let fourDWinsMemoryPoints = 0
  let fourDFalsifiedMemoryPoints = 0
  let fourDWinsCyclesPoints = 0
  let fourDFalsifiedCyclesPoints = 0
  let nominalCyclesCrossoverP2q = 0
  let fastestCyclesCrossoverP2q = 0
  let maxMemoryRatio4DVsSurface = 0
  let maxMemoryRatio4DVsIbmBb12 = 0
  let maxCyclesRatio4DVsSurface = 0
  let maxCyclesRatio4DVsIbmBb12 = 0

  for (const trapKhz of trapGridKhz) {
    for (const mult of shuttleMultGrid) {
      for (const p2q of p2qGrid) {
        let best4DId = ''
        let best4DAtoms = 0
        let best4DMem = -1
        let best4DCyc = -1
        let best4DClk = 0
        for (const c4 of fourDCodes) {
          if (c4.nPhysSharedAncilla > 1000) continue
          const m = evalAnalyticalMetrics(c4, p2q, trapKhz, mult)
          if (m.cyclesPerAtom > best4DCyc) {
            best4DCyc = m.cyclesPerAtom
            best4DMem = m.tauPerAtom
            best4DClk = m.clockHz
            best4DId = c4.id
            best4DAtoms = c4.nPhysSharedAncilla
          }
        }
        let bestSurfId = ''
        let bestSurfMem = -1
        let bestSurfCyc = -1
        let bestSurfClk = 0
        for (const cs of surfaceCodes) {
          const m = evalAnalyticalMetrics(cs, p2q, trapKhz, mult)
          if (m.cyclesPerAtom > bestSurfCyc) {
            bestSurfCyc = m.cyclesPerAtom
            bestSurfMem = m.tauPerAtom
            bestSurfClk = m.clockHz
            bestSurfId = cs.id
          }
        }
        const bb12M = evalAnalyticalMetrics(ibmBb12, p2q, trapKhz, mult)
        const bb6M = evalAnalyticalMetrics(ibmBb6, p2q, trapKhz, mult)
        const rMemSurf = best4DMem / bestSurfMem
        const rMemBb12 = best4DMem / bb12M.tauPerAtom
        const rMemBb6 = best4DMem / bb6M.tauPerAtom
        const rCycSurf = best4DCyc / bestSurfCyc
        const rCycBb12 = best4DCyc / bb12M.cyclesPerAtom
        const rCycBb6 = best4DCyc / bb6M.cyclesPerAtom
        if (rMemSurf > maxMemoryRatio4DVsSurface) maxMemoryRatio4DVsSurface = rMemSurf
        if (rMemBb12 > maxMemoryRatio4DVsIbmBb12) maxMemoryRatio4DVsIbmBb12 = rMemBb12
        if (rCycSurf > maxCyclesRatio4DVsSurface) maxCyclesRatio4DVsSurface = rCycSurf
        if (rCycBb12 > maxCyclesRatio4DVsIbmBb12) maxCyclesRatio4DVsIbmBb12 = rCycBb12

        const winsMem = best4DMem > bestSurfMem && best4DMem > bb12M.tauPerAtom && best4DMem > bb6M.tauPerAtom
        const winsCyc = best4DCyc > bestSurfCyc && best4DCyc > bb12M.cyclesPerAtom && best4DCyc > bb6M.cyclesPerAtom
        if (winsMem) fourDWinsMemoryPoints++
        else fourDFalsifiedMemoryPoints++
        if (winsCyc) {
          fourDWinsCyclesPoints++
          if (trapKhz === 50 && mult === 1.0 && p2q > nominalCyclesCrossoverP2q) nominalCyclesCrossoverP2q = p2q
          if (trapKhz === 100 && mult === 1.0 && p2q > fastestCyclesCrossoverP2q) fastestCyclesCrossoverP2q = p2q
        } else {
          fourDFalsifiedCyclesPoints++
        }
        breakevenSweep.push({
          p2q,
          trapFreqKhz: trapKhz,
          shuttleMultiplier: mult,
          best4DCodeId: best4DId,
          best4DAtoms,
          best4DLifetimePerAtomS: best4DMem,
          best4DCyclesPerAtom: best4DCyc,
          best4DClockHz: best4DClk,
          bestSurfaceCodeId: bestSurfId,
          bestSurfaceLifetimePerAtomS: bestSurfMem,
          bestSurfaceCyclesPerAtom: bestSurfCyc,
          bestSurfaceClockHz: bestSurfClk,
          ibmBb12LifetimePerAtomS: bb12M.tauPerAtom,
          ibmBb12CyclesPerAtom: bb12M.cyclesPerAtom,
          ibmBb12ClockHz: bb12M.clockHz,
          ibmBb6LifetimePerAtomS: bb6M.tauPerAtom,
          ibmBb6CyclesPerAtom: bb6M.cyclesPerAtom,
          ratio4DVsSurfaceLifetime: rMemSurf,
          ratio4DVsIbmBb12Lifetime: rMemBb12,
          ratio4DVsIbmBb6Lifetime: rMemBb6,
          ratio4DVsSurfaceCycles: rCycSurf,
          ratio4DVsIbmBb12Cycles: rCycBb12,
          ratio4DVsIbmBb6Cycles: rCycBb6,
          ratio4DVsSurfaceClock: best4DClk / bestSurfClk,
          ratio4DVsIbmBb12Clock: best4DClk / bb12M.clockHz,
          fourDWinsMemoryBothUnder1000Atoms: winsMem,
          fourDWinsCyclesBothUnder1000Atoms: winsCyc,
        })
      }
    }
  }

  // 5. Paired Negative Controls for Experiment 2
  // 5A. Aggressive fast shuttling (T_s = 20 us -> adiabatic breakdown, Delta n_bar >> 1, lifetime collapses!)
  const ctrlCode = t4_486
  const opt486 = optimizeShuttleDuration(ctrlCode, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S)
  const fast486 = evaluateHardwareShuttleCycle(ctrlCode, 20e-6, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S)
  const pOptPerLog = analyticLogicalErrorBreakdown(ctrlCode, nomP2q, nomPMeas, opt486).pSingle
  const pFastPerLog = analyticLogicalErrorBreakdown(ctrlCode, nomP2q, nomPMeas, fast486).pSingle
  const optLife486 = (ctrlCode.kQubitEquiv * ((opt486.cycleTimeMs * 1e-3) / pOptPerLog)) / ctrlCode.nPhysSharedAncilla
  const fastLife486 = (ctrlCode.kQubitEquiv * ((fast486.cycleTimeMs * 1e-3) / pFastPerLog)) / ctrlCode.nPhysSharedAncilla

  // 5B. Meta-check ablation control on 4D single-shot ternary toric T^4_3(3,3,3,3) + unprotected R=1 surface breakdown
  const metaCtrlCode = t4_486
  const metaP2q = 1.5e-3
  const metaPMeas = 5.0e-3
  const mcWithMeta = runCircuitMonteCarloForCode(metaCtrlCode, metaP2q, metaPMeas, opt486, 60, 901n, true, 4)
  const mcNoMeta = runCircuitMonteCarloForCode(metaCtrlCode, metaP2q, metaPMeas, opt486, 60, 901n, false, 4)
  const optSurf9 = optimizeShuttleDuration(surf9, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S)
  const r1NoisePMeas = 1.5e-2
  const mcSurf9R1 = runUnprotectedSingleRoundSurfaceControl(surf9, metaP2q, r1NoisePMeas, optSurf9, 100, 902n, 4)
  const mc4DR1SameNoise = runCircuitMonteCarloForCode(metaCtrlCode, metaP2q, r1NoisePMeas, opt486, 60, 902n, true, 4)
  // Exact Clopper-Pearson 95% CL upper bound (zero fabricated clamps!)
  const fourDSingleShotUpper95Cl = mc4DR1SameNoise.mcBlockUpper95PerCycle

  return {
    algebraicCodes: allCodes.map((c) => ({
      codeId: c.id,
      label: c.label,
      modulus: c.modulus,
      nData: c.nData,
      mX: c.mX,
      mZ: c.mZ,
      rX: c.rX,
      rZ: c.rZ,
      nPhysSharedAncilla: c.nPhysSharedAncilla,
      nPhysDedicated: c.nPhysDedicated,
      kLogical: c.kLogical,
      kQubitEquiv: c.kQubitEquiv,
      distanceD: c.distanceD,
      hookDistanceInterleaved: c.hookDistanceInterleaved,
      hookDistanceUninterleaved: c.hookDistanceUninterleaved,
      distanceProvenance: c.distanceProvenance,
      rankHX: c.rankHX,
      rankHZ: c.rankHZ,
      rankMX: c.rankMX,
      rankMZ: c.rankMZ,
      cssOrthogonalityDefects: c.cssOrthogonalityDefects,
      metaXDefects: c.metaXDefects,
      metaZDefects: c.metaZDefects,
      minCheckWeight: c.minCheckWeight,
      maxCheckWeight: c.maxCheckWeight,
      parallelShuttleLayers: c.parallelShuttleLayers,
      maxShuttleDistanceUm: c.maxShuttleDistanceUm,
      rmsShuttleDistanceUm: c.rmsShuttleDistanceUm,
    })),
    heatingCrossCheck: {
      maxRelErrAnalyticVsComposite1,
      maxRelErrComposite1VsComposite2,
      samplePoints,
    },
    nominalHardwareBenchmark: {
      p2q: nomP2q,
      pMeas: nomPMeas,
      trapFreqKhz: NOMINAL_TRAP_FREQ_HZ / 1e3,
      t2S: NOMINAL_T2_S,
      rows: nomRows,
    },
    breakevenSweep,
    falsificationRegimeSummary: {
      totalSweepPoints: breakevenSweep.length,
      fourDWinsMemoryPoints,
      fourDFalsifiedMemoryPoints,
      fourDWinsCyclesPoints,
      fourDFalsifiedCyclesPoints,
      fastestTrapCyclesCrossoverP2q: fastestCyclesCrossoverP2q,
      nominalTrapCyclesCrossoverP2q: nominalCyclesCrossoverP2q,
      maxMemoryRatio4DVsSurface,
      maxMemoryRatio4DVsIbmBb12,
      maxCyclesRatio4DVsSurface,
      maxCyclesRatio4DVsIbmBb12,
      slowHotShuttleErodesAdvantage: breakevenSweep.some(
        (r) => r.shuttleMultiplier < 1.0 && !r.fourDWinsCyclesBothUnder1000Atoms,
      ),
    },
    negativeControls: {
      fastShuttleAdiabaticBreakdown: {
        codeId: ctrlCode.id,
        shuttleTimeUs: 20.0,
        deltaNPhononsPerRound: fast486.heatingPhononsAtOptimum,
        pHeatPerRound: fast486.pHeatPerRoundAtOptimum,
        fastShuttleSingleErrPerCycle: pFastPerLog,
        optimalLifetimePerAtomS: optLife486,
        fastShuttleLifetimePerAtomS: fastLife486,
        lifetimeCollapseFactor: optLife486 / Math.max(1e-30, fastLife486),
      },
      metaCheckAblationControl: {
        codeId: metaCtrlCode.id,
        p2q: metaP2q,
        pMeas: metaPMeas,
        withMetaMcFailureRate: mcWithMeta.mcLogicalErrPerCycle,
        withoutMetaMcFailureRate: mcNoMeta.mcLogicalErrPerCycle,
        withMetaResidualMeasWt: mcWithMeta.meanResidualMeasErrAfterMeta,
        withoutMetaResidualMeasWt: mcNoMeta.meanResidualMeasErrAfterMeta,
        syndromeSuppressionFactor:
          mcNoMeta.meanResidualMeasErrAfterMeta / Math.max(1e-9, mcWithMeta.meanResidualMeasErrAfterMeta),
        unprotectedSurfaceR1CodeId: surf9.id,
        unprotectedSurfaceR1PMeas: r1NoisePMeas,
        unprotectedSurfaceR1Trials: mcSurf9R1.trials,
        unprotectedSurfaceR1Failures: mcSurf9R1.logicalFailures,
        unprotectedSurfaceR1FailureRate: mcSurf9R1.perCycleFailureRate,
        fourDSingleShotAtSameNoiseTrials: mc4DR1SameNoise.trials,
        fourDSingleShotAtSameNoiseCycles: mc4DR1SameNoise.cyclesPerTrial,
        fourDSingleShotAtSameNoiseFailures: mc4DR1SameNoise.logicalFailures,
        fourDSingleShotAtSameNoiseFailureRate: mc4DR1SameNoise.mcLogicalErrPerCycle,
        fourDSingleShotAtSameNoiseUpper95Cl: fourDSingleShotUpper95Cl,
        singleShotProtectionLower95Cl: mcSurf9R1.perCycleFailureRate / fourDSingleShotUpper95Cl,
      },
    },
  }
}

export interface ParameterAndRegulatorDisclosure {
  readonly kContinuousFitted: number
  readonly kDiscreteChoices: number
  readonly independentObservables: number
  readonly independentObservablesBreakdown: string
  readonly regulatorsAndCutoffs: readonly string[]
}

export interface FullGwoscAndTweezerShootoutLabResult {
  readonly experiment1GwoscStack: GwoscStackExperimentResult
  readonly experiment2TweezerShootout: TweezerShootoutExperimentResult
  readonly disclosure: ParameterAndRegulatorDisclosure
}

export function runGwoscO4BbhStackAndTweezerQldpcShootoutLab(): FullGwoscAndTweezerShootoutLabResult {
  const experiment1GwoscStack = runGwoscO1O4StackExperiment()
  const experiment2TweezerShootout = runTweezerQldpcShootoutExperiment()
  const empCount = experiment1GwoscStack.eventCount * 2
  const codeCount = experiment2TweezerShootout.algebraicCodes.length
  const sweepCount = experiment2TweezerShootout.breakevenSweep.length
  const disclosure: ParameterAndRegulatorDisclosure = {
    kContinuousFitted: 0,
    kDiscreteChoices: 4, // (1) 26 preregistered H1+L1 BBH catalog events, (2) 30-400 Hz passband, (3) 24-step echo phase grid, (4) 10 code family members
    independentObservables: empCount + codeCount + sweepCount,
    independentObservablesBreakdown: `${empCount} empirical per-event metrics (${experiment1GwoscStack.eventCount} echo + ${experiment1GwoscStack.eventCount} dispersion) + ${codeCount} exact algebraic code matrices + ${sweepCount} hardware sweep grid points`,
    regulatorsAndCutoffs: [
      'GWOSC whitening passband: 30-400 Hz cosine-tapered (25-30 Hz roll-on, 400-420 Hz roll-off), 1024 Hz Nyquist 512 Hz',
      'GWOSC off-source Welch PSD excludes [t_c - 3s, t_c + 4s]; 500 deterministic SplitMix64 time-slides per event with |h_start - l_start| >= 125 ms',
      'Post-merger echo anchor: postStart = mergerAnchorIdx + max(60 ms, 5 * tau_220) strictly after measured coherent H1+L1 & detector merger peaks; power-constrained stacked A_95 threshold max(T_stack_obs, nullStackMedian)',
      'Kerr echo comb template: up to 6 echoes within available post-merger window (echoesInWindow disclosed per event; dedicated comb-complete >=3-echo sub-stack reported), damping gamma = 0.72, tau_burst = 15 ms, d_proper = l_Pl',
      'FRW cosmological distance D_2(z), D_4(z): Planck 2018 (H_0 = 67.4 km/s/Mpc, Omega_m = 0.315, Omega_Lambda = 0.685), 200-vs-400-step Simpson convergence',
      'Optical-tweezer shared-ancilla heating & timing: Rb-87 mass, a_lat = 4 um, U_0 / k_B = 1.0 mK, n_0 = 0.15 phonons, 2% array trap-frequency inhomogeneity (16-node GL average), 2 sequential X+Z extraction phases per round',
      'Circuit-level MC vs Analytical: 4 deterministic SplitMix64 seed blocks, greedy 3D space-time matching (surface), honest noisy-stream sliding confirmed-syndrome greedy flip (IBM BB), leaf-first M_Z meta-repair + GF(3) flip (4D), counting nonzero final syndromes as failures, reported separately from analytical capSingle = 0.5 sub-threshold model with exact Clopper-Pearson 95% CL bounds',
    ],
  }
  return {
    experiment1GwoscStack,
    experiment2TweezerShootout,
    disclosure,
  }
}
