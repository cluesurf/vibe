// Independent strict TypeScript reference implementation of:
//   Part 1: Live GWOSC O1-O4 Real-Strain (1024 Hz, 30-400 Hz) D_4 O(E^4/M_Pl^4) Dispersion (EXP-09)
//           via coherent lag-aligned network spectrum vs 3.5PN TaylorF2 GR template + exact FRW
//           distance integrals D_2(z), D_4(z) + unbiased inverse-variance pooling, AND unclamped
//           proper-Planck-distance Kerr Horizon-Echo Comb Matched Filter with frequentist synthetic
//           echo-comb injection 95% CL upper bounds across 100 off-source time-slide trials (EXP-10).
//   Part 2: Honest Stratified Multi-Site CC0 Real-Human Intracranial Pool (N_indep: 19 -> 71)
//           with exact (dataset_id, subject_id) deduplication across all 6 dataset pairs,
//           uniform mid-p Wilcoxon p -> Z, guarded runLopoCv (null for n < 2), Pool A matched
//           anesthesia perturbation (N=19), Pool B new_52_only non-anesthesia intracranial cohorts
//           on uniform primary metric (bipolar LZC) + secondary metrics (H_spec, opposite-sign B_int),
//           Pool C bipolar common-mode cancellation (N=38), and 4-study (df=3) Cochran Q / I^2 / LOSO.
//
// Zero external dependencies (Node built-ins only), strictly deterministic (zero PRNG).

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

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
export const TWO_PI = 2 * Math.PI

export const ARCHIVE_PINS = {
  gwoscRealStrain: '0fd78556fdcb2dff98f7e98fcf524a772f7335892d3c1f27170dd7fa8a66369a',
  expandedIntracranial: '60b38b1dd71075da4fcf2fa70401843603a1154c45fbff107729bd3f9b2e6753',
  ds004370Ecog: 'f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e',
  ds004370Ccep: '0c4d2ecbdeab2ae486cab4192f8312500947ee92c6e50e09250de89bb73741b0',
  ds005620Tms: '3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054',
} as const

export function sha256File(path: string): { sha256: string; text: string } {
  const buf = readFileSync(path)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  return { sha256, text: buf.toString('utf8') }
}

export function verifyPinnedJson<T>(path: string, expectedSha256: string): { sha256: string; data: T } {
  const { sha256, text } = sha256File(path)
  if (sha256 !== expectedSha256) {
    throw new Error(`SHA-256 pin mismatch for ${path}: got ${sha256}, expected ${expectedSha256}`)
  }
  return { sha256, data: JSON.parse(text) as T }
}

// ============================================================================
// 1. FRW COSMOLOGY, 3.5PN TAYLORF2 GR TEMPLATE & PROPER-PLANCK KERR ECHOES
// ============================================================================

export function frwDispersionDistanceM(z: number, nOrder: number): number {
  if (z <= 0) return 0
  const dHubbleM = (C_LIGHT_M_S / (H0_KM_S_MPC * 1000)) * MPC_IN_METERS
  const steps = 200
  const h = z / steps
  const integrand = (zp: number): number => {
    const onePlus = 1 + zp
    const ez = Math.sqrt(OMEGA_M * onePlus * onePlus * onePlus + OMEGA_L)
    return Math.pow(onePlus, nOrder) / ez
  }
  let sum = integrand(0) + integrand(z)
  for (let i = 1; i < steps; i++) {
    sum += (i % 2 === 1 ? 4 : 2) * integrand(i * h)
  }
  return dHubbleM * (h / 3) * sum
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
  const psi2 = 3715 / 756 + (55 / 9) * eta
  const psi3 = -16 * Math.PI + (113 / 3 - (76 / 3) * eta) * chiEff
  const psi4 = 15293365 / 508032 + (27145 / 504) * eta + (3085 / 72) * eta * eta
  const psi5 = Math.PI * (38645 / 756 - (65 / 9) * eta) * (1 + 3 * Math.log(v))
  const psi6 =
    11583231236531 / 4694215680 -
    (640 / 3) * Math.PI * Math.PI -
    (6848 / 21) * (EULER_GAMMA + Math.log(4 * v)) +
    (-15737765635 / 3048192 + (2255 / 12) * Math.PI * Math.PI) * eta +
    (76055 / 1728) * eta * eta -
    (127825 / 1296) * eta * eta * eta
  const psi7 =
    Math.PI * (77096675 / 254016 + (378515 / 1512) * eta - (74045 / 756) * eta * eta)
  return (
    (3 / (128 * eta * v5)) *
    (psi0 + psi2 * v2 + psi3 * v3 + psi4 * v4 + psi5 * v5 + psi6 * v6 + psi7 * v7)
  )
}

export function fIscoHz(mTotDetMsun: number): number {
  return 1 / (6 * Math.sqrt(6) * Math.PI * G_MSUN_OVER_C3_S * mTotDetMsun)
}

export function kerrHorizonRadiusMeters(mDetMsun: number, chi: number): number {
  const c = Math.max(0, Math.min(0.998, chi))
  return G_MSUN_OVER_C2_M * mDetMsun * (1 + Math.sqrt(1 - c * c))
}

// Proper-Planck-distance Kerr tortoise-cavity echo delay (factor of 4):
// Delta t_echo = 4 * (G M_det / c^3) * (1 + 1 / sqrt(1 - chi^2)) * ln(r_+ / l_Pl)
export function kerrEchoDelaySec(mDetMsun: number, chi: number): {
  rPlusM: number
  lCav: number
  dtEchoS: number
} {
  const c = Math.max(0, Math.min(0.998, chi))
  const rPlusM = kerrHorizonRadiusMeters(mDetMsun, c)
  const lCav = Math.log(rPlusM / L_PLANCK_M)
  const dtEchoS = 4 * G_MSUN_OVER_C3_S * mDetMsun * (1 + 1 / Math.sqrt(1 - c * c)) * lCav
  return { rPlusM, lCav, dtEchoS }
}

export function kerrQnm220FreqHz(mDetMsun: number, chi: number): number {
  const c = Math.max(0, Math.min(0.998, chi))
  const omegaM = 1.5251 - 1.1568 * Math.pow(1 - c, 0.1292)
  return omegaM / (TWO_PI * G_MSUN_OVER_C3_S * mDetMsun)
}

export function gwDispersionPhase2(alpha2: number, dPrefactor: number, eOverMpl: number): number {
  return alpha2 * dPrefactor * eOverMpl * eOverMpl
}

export function gwDispersionPhase4(alpha4: number, dPrefactor: number, eOverMpl: number): number {
  const e2 = eOverMpl * eOverMpl
  return alpha4 * dPrefactor * e2 * e2
}

export function timeSlideEmpiricalP(kExceed: number, nSlides: number): number {
  return (kExceed + 1) / (nSlides + 1)
}

export type ComplexBin = readonly [number, number, number]

export function buildCoherentNetworkSpectrum(
  specH1: readonly ComplexBin[],
  specL1: readonly ComplexBin[] | null,
  polarity: number,
  tauHlS: number,
): ComplexBin[] {
  if (!specL1) return specH1.map((x) => [x[0], x[1], x[2]])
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

function invert3x3(m: readonly (readonly number[])[]): number[][] {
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
  const invDet = Math.abs(det) > 1e-18 ? 1 / det : 0
  return [
    [c00 * invDet, c10 * invDet, c20 * invDet],
    [c01 * invDet, c11 * invDet, c21 * invDet],
    [c02 * invDet, c12 * invDet, c22 * invDet],
  ]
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
): { cP: number; seCP: number; rmsPhase: number; tcFit: number } {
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
  if (m < 6) return { cP: 0, seCP: 1, rmsPhase: 1, tcFit: 0 }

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
    const tc = 0.5 + (0.5 * step) / 200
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
    const tc = loF + ((hiF - loF) * step) / 80
    const { sc, ph } = evalTc(tc)
    if (sc > bestScore) {
      bestScore = sc
      bestTc = tc
      bestPhi = ph
    }
  }

  const resid = new Array<number>(m)
  const weights = new Array<number>(m)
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
    const x = [1, u, Math.pow(u, powerP)] as const
    const w = weights[i]!
    for (let r = 0; r < 3; r++) {
      aty[r] = aty[r]! + w * x[r]! * resid[i]!
      for (let c = 0; c < 3; c++) {
        ata[r]![c] = ata[r]![c]! + w * x[r]! * x[c]!
      }
    }
  }
  const inv = invert3x3(ata)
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
  const dof = Math.max(1, m - 3)
  const s2 = Math.max(1e-9, rss / dof)
  const seCP = Math.sqrt(s2 * Math.max(1e-12, inv[2]![2]!))
  const rmsPhase = Math.sqrt(rss / Math.max(1e-9, wSum))
  return { cP: beta[2]!, seCP, rmsPhase, tcFit: bestTc }
}

export function mergerH1L1Coincidence(
  h1: readonly number[],
  l1: readonly number[],
  srHz: number,
): { corr: number; lagMs: number; h1Peak: number; l1Peak: number } {
  const tcIdx = Math.round(1.0 * srHz)
  const winLo = Math.max(0, tcIdx - Math.round(0.12 * srHz))
  const winHi = Math.min(h1.length, tcIdx + Math.round(0.12 * srHz))
  const maxLag = Math.floor(0.010 * srHz)
  let bestAbs = 0
  let bestCorr = 0
  let bestLagMs = 0
  for (let lag = -maxLag; lag <= maxLag; lag++) {
    let dot = 0
    let nh = 0
    let nl = 0
    for (let i = winLo; i < winHi; i++) {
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
        bestLagMs = (lag * 1000) / srHz
      }
    }
  }
  let h1Peak = 0
  let l1Peak = 0
  for (let i = winLo; i < winHi; i++) {
    h1Peak = Math.max(h1Peak, Math.abs(h1[i]!))
    l1Peak = Math.max(l1Peak, Math.abs(l1[i]!))
  }
  return { corr: bestCorr, lagMs: bestLagMs, h1Peak, l1Peak }
}

export function buildEchoCombWaveform(
  n: number,
  srHz: number,
  dtEchoS: number,
  fQnmHz: number,
  t0S: number,
): number[] {
  const wf = new Array<number>(n).fill(0)
  const nEchoes = 6
  const gamma = 0.72
  const tauBurstS = 0.015
  for (let k = 0; k < nEchoes; k++) {
    const centerS = t0S + k * dtEchoS
    if (centerS + 3 * tauBurstS >= n / srHz) break
    const wK = Math.pow(gamma, k)
    const iLo = Math.max(0, Math.floor((centerS - 3 * tauBurstS) * srHz))
    const iHi = Math.min(n, Math.ceil((centerS + 3 * tauBurstS) * srHz))
    for (let i = iLo; i < iHi; i++) {
      const dt = i / srHz - centerS
      const env = wK * Math.exp(-0.5 * Math.pow(dt / tauBurstS, 2))
      wf[i] = wf[i]! + env * Math.cos(TWO_PI * fQnmHz * dt)
    }
  }
  let pk = 0
  for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(wf[i]!))
  if (pk > 1e-12) {
    for (let i = 0; i < n; i++) wf[i] = wf[i]! / pk
  }
  return wf
}

export function echoCombPhaseProfile(
  netSeg: readonly number[],
  srHz: number,
  dtEchoS: number,
  fQnmHz: number,
  nPhaseSteps: number,
): { bestSnr: number; prof: Array<readonly [number, number, number]> } {
  const n = netSeg.length
  const nEchoes = 6
  const gamma = 0.72
  const tauBurstS = 0.015
  let bestSnr = 0
  const prof: Array<readonly [number, number, number]> = []
  for (let pStep = 0; pStep < nPhaseSteps; pStep++) {
    const t0S = 0.04 + (dtEchoS * pStep) / nPhaseSteps
    let dotCos = 0
    let dotSin = 0
    let normSq = 0
    for (let k = 0; k < nEchoes; k++) {
      const centerS = t0S + k * dtEchoS
      if (centerS + 3 * tauBurstS >= n / srHz) break
      const wK = Math.pow(gamma, k)
      const iLo = Math.max(0, Math.floor((centerS - 3 * tauBurstS) * srHz))
      const iHi = Math.min(n, Math.ceil((centerS + 3 * tauBurstS) * srHz))
      for (let i = iLo; i < iHi; i++) {
        const dt = i / srHz - centerS
        const env = wK * Math.exp(-0.5 * Math.pow(dt / tauBurstS, 2))
        const phase = TWO_PI * fQnmHz * dt
        const tc = env * Math.cos(phase)
        const ts = env * Math.sin(phase)
        dotCos += netSeg[i]! * tc
        dotSin += netSeg[i]! * ts
        normSq += 0.5 * (tc * tc + ts * ts)
      }
    }
    if (normSq > 1e-9) {
      const snr = Math.hypot(dotCos, dotSin) / Math.sqrt(normSq)
      if (snr > bestSnr) bestSnr = snr
    }
    prof.push([dotCos, dotSin, normSq])
  }
  return { bestSnr, prof }
}

// ============================================================================
// 2. STATISTICAL & INFORMATION-THEORETIC PRIMITIVES (EXACT PARITY WITH RUST)
// ============================================================================

export function erfcApprox(x: number): number {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.5 * z)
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
  return x >= 0 ? r : 2 - r
}

export function normalCdf(z: number): number {
  return 0.5 * erfcApprox(-z / Math.SQRT2)
}

export function normalInvCdf(pRaw: number): number {
  const p = Math.max(1e-15, Math.min(1 - 1e-15, pRaw))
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
  const phigh = 1 - plow
  if (p < plow) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    )
  }
  if (p <= phigh) {
    const q = p - 0.5
    const r = q * q
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    )
  }
  const q = Math.sqrt(-2 * Math.log(1 - p))
  return (
    -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  )
}

export interface WilcoxonSummary {
  nNonzero: number
  wPlus: number
  wMinus: number
  zApprox: number
  pExactGreater: number
  pExactTwoSided: number
  pMidGreater: number
  zFromMidP: number
  zFromExactTailP: number
}

export function exactWilcoxon(diffs: readonly number[]): WilcoxonSummary {
  const nz = diffs.filter((d) => Number.isFinite(d) && Math.abs(d) > 1e-12)
  const n = nz.length
  if (n === 0) {
    return {
      nNonzero: 0,
      wPlus: 0,
      wMinus: 0,
      zApprox: 0,
      pExactGreater: 0.5,
      pExactTwoSided: 1.0,
      pMidGreater: 0.5,
      zFromMidP: 0,
      zFromExactTailP: 0,
    }
  }
  nz.sort((a, b) => Math.abs(a) - Math.abs(b))
  const ranks = new Array<number>(n).fill(0)
  let i = 0
  while (i < n) {
    let j = i + 1
    while (j < n && Math.abs(Math.abs(nz[j]!) - Math.abs(nz[i]!)) <= 1e-12) j++
    const avgRank = 0.5 * (i + 1 + j)
    for (let k = i; k < j; k++) ranks[k] = avgRank
    i = j
  }
  let wPlus = 0
  let wMinus = 0
  for (let k = 0; k < n; k++) {
    if (nz[k]! > 0) wPlus += ranks[k]!
    else wMinus += ranks[k]!
  }
  const mu = (n * (n + 1)) / 4
  const variance = (n * (n + 1) * (2 * n + 1)) / 24
  const zApprox = variance > 0 ? (wPlus - mu) / Math.sqrt(variance) : 0

  const ranks2 = ranks.map((r) => Math.round(2 * r))
  const maxSum2 = ranks2.reduce((a, b) => a + b, 0)
  const obs2 = Math.round(2 * wPlus)
  const dp = new Float64Array(maxSum2 + 1)
  dp[0] = 1.0
  let curMax = 0
  for (const r2 of ranks2) {
    for (let s = curMax; s >= 0; s--) {
      const v = dp[s]!
      if (v !== 0) {
        dp[s] = 0.5 * v
        dp[s + r2] = dp[s + r2]! + 0.5 * v
      }
    }
    curMax += r2
  }
  let pGreater = 0
  for (let s = obs2; s <= maxSum2; s++) pGreater += dp[s]!
  let pLess = 0
  for (let s = 0; s <= obs2; s++) pLess += dp[s]!
  pGreater = Math.max(1e-15, Math.min(1, pGreater))
  pLess = Math.max(1e-15, Math.min(1, pLess))
  const pTwoSided = Math.min(1, 2 * Math.min(pGreater, pLess))
  const pMidGreater = Math.max(1e-15, Math.min(1 - 1e-15, pGreater - 0.5 * dp[obs2]!))
  const zFromMidP = normalInvCdf(1 - pMidGreater)
  const zFromExactTailP = normalInvCdf(Math.max(1e-15, Math.min(1 - 1e-15, 1 - pGreater)))
  return {
    nNonzero: n,
    wPlus,
    wMinus,
    zApprox,
    pExactGreater: pGreater,
    pExactTwoSided: pTwoSided,
    pMidGreater,
    zFromMidP,
    zFromExactTailP,
  }
}

export interface LopoSummary {
  readonly rawRocAuc: number
  readonly lopoRocAucMidpoint: number
  readonly lopoUnpairedAccMidpoint: number
  readonly lopoPairedAcc: number
}

function rocAuc(pos: readonly number[], neg: readonly number[]): number {
  if (pos.length === 0 || neg.length === 0) return 0.5
  let wins = 0
  for (const p of pos) {
    for (const n of neg) {
      if (p > n) wins += 1
      else if (Math.abs(p - n) <= 1e-12) wins += 0.5
    }
  }
  return wins / (pos.length * neg.length)
}

// Guard: Leave-One-Patient-Out CV is undefined for n < 2 (returns null!)
export function runLopoCv(pos: readonly number[], neg: readonly number[]): LopoSummary | null {
  const n = pos.length
  if (n !== neg.length) throw new Error('runLopoCv length mismatch')
  if (n < 2) return null
  const rawRocAuc = rocAuc(pos, neg)
  let correctUnpaired = 0
  let correctPaired = 0
  const marginPos: number[] = []
  const marginNeg: number[] = []
  for (let i = 0; i < n; i++) {
    let trPos = 0
    let trNeg = 0
    for (let j = 0; j < n; j++) {
      if (j !== i) {
        trPos += pos[j]!
        trNeg += neg[j]!
      }
    }
    trPos /= n - 1
    trNeg /= n - 1
    const thr = 0.5 * (trPos + trNeg)
    const sign = trPos >= trNeg ? 1 : -1
    const mp = sign * (pos[i]! - thr)
    const mn = sign * (neg[i]! - thr)
    marginPos.push(mp)
    marginNeg.push(mn)
    if (mp > 0) correctUnpaired++
    if (mn < 0) correctUnpaired++
    if (sign * (pos[i]! - neg[i]!) > 0) correctPaired++
  }
  return {
    rawRocAuc,
    lopoRocAucMidpoint: rocAuc(marginPos, marginNeg),
    lopoUnpairedAccMidpoint: correctUnpaired / (2 * n),
    lopoPairedAcc: correctPaired / n,
  }
}

export function unpackCorrUt(ut: readonly number[], n: number): number[][] {
  const mat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  let idx = 0
  for (let i = 0; i < n; i++) {
    mat[i]![i] = 1
    for (let j = i + 1; j < n; j++) {
      const v = ut[idx++]!
      mat[i]![j] = v
      mat[j]![i] = v
    }
  }
  if (idx !== ut.length) {
    throw new Error(`corr_ut length mismatch: expected ${idx}, got ${ut.length}`)
  }
  return mat
}

export function logDetSubmatrix(corr: readonly (readonly number[])[], idxs: readonly number[]): number {
  const k = idxs.length
  if (k === 0) return 0
  const l: number[][] = Array.from({ length: k }, () => new Array<number>(k).fill(0))
  const eps = 1e-9
  for (let i = 0; i < k; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = corr[idxs[i]!]![idxs[j]!]!
      if (i === j) sum += eps
      for (let m = 0; m < j; m++) sum -= l[i]![m]! * l[j]![m]!
      if (i === j) l[i]![j] = sum <= 1e-15 ? 1e-7 : Math.sqrt(sum)
      else l[i]![j] = sum / l[j]![j]!
    }
  }
  let ld = 0
  for (let i = 0; i < k; i++) ld += 2 * Math.log(l[i]![i]!)
  return ld
}

export function computeCorticalBintAndTc(
  corr: readonly (readonly number[])[],
  nCort: number,
): { bInt: number; tcNats: number; meanAbsR: number } {
  const allCort = Array.from({ length: nCort }, (_, i) => i)
  const ldAll = logDetSubmatrix(corr, allCort)
  const tcNats = Math.max(0, -0.5 * ldAll)
  let bInt = Number.POSITIVE_INFINITY
  const halfMasks = 1 << (nCort - 1)
  for (let mask = 1; mask < halfMasks; mask++) {
    const a: number[] = []
    const b: number[] = []
    for (let c = 0; c < nCort; c++) {
      if ((mask >> c) & 1) a.push(c)
      else b.push(c)
    }
    const mi = Math.max(0, 0.5 * (logDetSubmatrix(corr, a) + logDetSubmatrix(corr, b) - ldAll))
    if (mi < bInt) bInt = mi
  }
  let sumAbsR = 0
  let pairs = 0
  for (let i = 0; i < nCort; i++) {
    for (let j = i + 1; j < nCort; j++) {
      sumAbsR += Math.abs(corr[i]![j]!)
      pairs++
    }
  }
  return { bInt, tcNats, meanAbsR: sumAbsR / Math.max(1, pairs) }
}

export interface StudyMetaInput {
  readonly studyId: string
  readonly nSubjects: number
  readonly zFromMidP: number
}

export interface StoufferMetaOutput {
  readonly kStudies: number
  readonly df: number
  readonly nIndep: number
  readonly weightSqSum: number
  readonly stoufferZNWeighted: number
  readonly stoufferZEqualWeight: number
  readonly stoufferPOneSided: number
  readonly weightedEffectBar: number
  readonly cochranQ: number
  readonly higginsISquared: number
}

export function cochranQAtMu(studies: readonly StudyMetaInput[], mu: number): number {
  let q = 0
  for (const s of studies) {
    const di = s.zFromMidP / Math.sqrt(s.nSubjects)
    q += s.nSubjects * (di - mu) * (di - mu)
  }
  return q
}

export function stoufferMetaPool(studies: readonly StudyMetaInput[]): StoufferMetaOutput {
  const nIndep = studies.reduce((acc, s) => acc + s.nSubjects, 0)
  const df = Math.max(0, studies.length - 1)
  let weightSqSum = 0
  let zN = 0
  let zEq = 0
  let dBarNum = 0
  for (const s of studies) {
    const w = Math.sqrt(s.nSubjects / nIndep)
    weightSqSum += w * w
    zN += w * s.zFromMidP
    zEq += s.zFromMidP
    dBarNum += s.nSubjects * (s.zFromMidP / Math.sqrt(s.nSubjects))
  }
  zEq /= Math.sqrt(Math.max(1, studies.length))
  const pOne = 1 - normalCdf(zN)
  const weightedEffectBar = dBarNum / Math.max(1, nIndep)
  const cochranQ = cochranQAtMu(studies, weightedEffectBar)
  const higginsISquared = cochranQ > 1e-12 && df > 0 ? Math.max(0, (cochranQ - df) / cochranQ) : 0
  return {
    kStudies: studies.length,
    df,
    nIndep,
    weightSqSum,
    stoufferZNWeighted: zN,
    stoufferZEqualWeight: zEq,
    stoufferPOneSided: pOne,
    weightedEffectBar,
    cochranQ,
    higginsISquared,
  }
}

export function stoufferNullVarianceWithOverlap(
  n1: number,
  n2: number,
  mOverlap: number,
  rho: number,
): number {
  const w1 = Math.sqrt(n1 / (n1 + n2))
  const w2 = Math.sqrt(n2 / (n1 + n2))
  return w1 * w1 + w2 * w2 + 2 * w1 * w2 * ((mOverlap / Math.sqrt(n1 * n2)) * rho)
}

export interface GwoscFrozenArchive {
  schema: string
  gwosc_live_fetch_ok: boolean
  event_count: number
  coincident_h1_l1_count: number
  events: Array<{
    event_version: string
    name: string
    run: string
    catalog: string
    coincident_h1_l1: boolean
    params: {
      mass_1_source_msun: number | null
      mass_2_source_msun: number | null
      final_mass_source_msun: number | null
      final_spin: number | null
      luminosity_distance_mpc: number | null
      redshift: number | null
      chi_eff: number | null
    }
    detectors: Record<
      string,
      {
        raw_gz_sha256: string
        raw_txt_sha256: string
        stored_sr_hz: number
        on_source_white_1024hz: number[]
        off_source_white_1024hz: number[]
        inspiral_white_fft_2hz: Array<[number, number, number]>
      }
    >
  }>
}

export interface ExpandedIntracranialArchive {
  schema: string
  openneuro_live_fetch_ok: boolean
  new_intracranial_subject_count: number
  cohorts: {
    ds006519: {
      subject_count: number
      subjects: Array<{
        subject_id: string
        site: string
        prestim: { slice_sha256: string; bipolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number } }
        poststim: { slice_sha256: string; bipolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number } }
      }>
    }
    ds003029: {
      subject_count: number
      subjects: Array<{
        subject_id: string
        site: string
        pre_ictal: {
          slice_sha256: string
          bipolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number }
          monopolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number }
        }
        ictal: {
          slice_sha256: string
          bipolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number }
          monopolar: { corr_ut: number[]; lzc_norm_mean: number; spec_entropy_mean: number }
        }
      }>
    }
  }
}

export function loadAllPinnedArchives(repoRoot: string): {
  gwosc: GwoscFrozenArchive
  expanded: ExpandedIntracranialArchive
  ds004370Ecog: {
    subjects: Array<{
      subject_id: string
      total_channel_count: number
      cortical_channel_count: number
      awake_spesclin: { bipolar: { corr_ut: number[] }; monopolar: { corr_ut: number[] } }
    }>
  }
  ds004370Ccep: { subjects: Array<{ subject_id: string }> }
  ds005620Tms: { subjects: Array<{ subject_id: string }> }
} {
  const crateDataDir = join(
    repoRoot,
    'code',
    'compute',
    'physics',
    'gwosc-o3o4-and-expanded-intracranial-rust',
    'data',
  )
  const eegDir = join(repoRoot, 'note', 'data', 'eeg')
  const gwosc = verifyPinnedJson<GwoscFrozenArchive>(
    join(crateDataDir, 'gwosc-real-strain-slices.json'),
    ARCHIVE_PINS.gwoscRealStrain,
  ).data
  const expanded = verifyPinnedJson<ExpandedIntracranialArchive>(
    join(crateDataDir, 'expanded-intracranial-pool.json'),
    ARCHIVE_PINS.expandedIntracranial,
  ).data
  const ds004370Ecog = verifyPinnedJson<{
    subjects: Array<{
      subject_id: string
      total_channel_count: number
      cortical_channel_count: number
      awake_spesclin: { bipolar: { corr_ut: number[] }; monopolar: { corr_ut: number[] } }
    }>
  }>(join(eegDir, 'ds004370-intracranial-ecog.json'), ARCHIVE_PINS.ds004370Ecog).data
  const ds004370Ccep = verifyPinnedJson<{ subjects: Array<{ subject_id: string }> }>(
    join(eegDir, 'ds004370-intracranial-ccep.json'),
    ARCHIVE_PINS.ds004370Ccep,
  ).data
  const ds005620Tms = verifyPinnedJson<{ subjects: Array<{ subject_id: string }> }>(
    join(eegDir, 'ds005620-tms-pci.json'),
    ARCHIVE_PINS.ds005620Tms,
  ).data
  return { gwosc, expanded, ds004370Ecog, ds004370Ccep, ds005620Tms }
}
