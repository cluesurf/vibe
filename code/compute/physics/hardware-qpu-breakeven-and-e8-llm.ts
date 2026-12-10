// Real Hardware-Noise QPU Compilation & Breakeven Benchmark (QuEra Bloqade + Quantinuum H2 QCCD)
// and Open-Weights LLM E_8 / D_4 + Walsh-Hadamard Quantization Harness.
//
// Strictly deterministic (zero random-number calls, zero external runtime dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters),
// bit-for-bit algorithm parity with code/compute/physics/hardware-qpu-breakeven-and-e8-llm-rust/src/main.rs.

import { createHash } from 'node:crypto'

// ============================================================================
// 0. DETERMINISTIC MATH, HALTON QUASI-RANDOM & SHA-256 (ZERO PRNG)
// ============================================================================

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53] as const

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export function halton(indexIn: number, base: number): number {
  let index = indexIn
  let f = 1.0
  let r = 0.0
  while (index > 0) {
    f /= base
    r += f * (index % base)
    index = Math.floor(index / base)
  }
  return r
}

export function deterministicGaussian(len: number, seedOffset: number): Float64Array {
  const out = new Float64Array(len)
  const nBlocks = Math.ceil(len / 8)
  for (let b = 0; b < nBlocks; b++) {
    const idx = b + 1 + seedOffset
    for (let p = 0; p < 4; p++) {
      const u1 = Math.max(halton(idx, at(PRIMES, 2 * p)), 1e-12)
      const u2 = halton(idx, at(PRIMES, 2 * p + 1))
      const r = Math.sqrt(-2.0 * Math.log(u1))
      const th = 2.0 * Math.PI * u2
      const pos = b * 8 + 2 * p
      if (pos < len) out[pos] = r * Math.cos(th)
      if (pos + 1 < len) out[pos + 1] = r * Math.sin(th)
    }
  }
  return out
}

function popcount32(xIn: number): number {
  let x = xIn >>> 0
  x = x - ((x >>> 1) & 0x55555555)
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333)
  return (Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24) >>> 0
}

function popcount64(xIn: bigint): number {
  const lo = Number(xIn & 0xffffffffn) >>> 0
  const hi = Number((xIn >> 32n) & 0xffffffffn) >>> 0
  return popcount32(lo) + popcount32(hi)
}

export function deterministicRademacher(len: number, seed: number): Float64Array {
  const out = new Float64Array(len)
  const mask64 = 0xffffffffffffffffn
  const sBig = BigInt(seed)
  for (let i = 0; i < len; i++) {
    const h = (((BigInt(i) * 2654435761n) & mask64) ^ ((sBig * 2246822519n) & mask64)) & mask64
    out[i] = popcount64(h) % 2 === 0 ? 1.0 : -1.0
  }
  return out
}

export function excessKurtosis(v: ArrayLike<number>): number {
  const n = v.length
  let mean = 0
  for (let i = 0; i < n; i++) mean += v[i]!
  mean /= n
  let m2 = 0
  let m4 = 0
  for (let i = 0; i < n; i++) {
    const d = v[i]! - mean
    const d2 = d * d
    m2 += d2
    m4 += d2 * d2
  }
  m2 /= n
  m4 /= n
  return m2 < 1e-18 ? 0 : m4 / (m2 * m2) - 3.0
}

export function sha256HexBytes(data: Uint8Array): string {
  return createHash('sha256').update(data).digest('hex')
}

export function binom(n: number, kIn: number): number {
  if (kIn > n || kIn < 0) return 0
  const k = Math.min(kIn, n - kIn)
  let acc = 1
  for (let i = 0; i < k; i++) {
    acc *= n - i
    acc /= i + 1
  }
  return acc
}

// ============================================================================
// 1. PART 1: REAL HARDWARE-NOISE QPU COMPILATION & BREAKEVEN BENCHMARK
// ============================================================================

export interface HardwareNoiseSpec {
  readonly id: string
  readonly name: string
  readonly connectivity: string
  readonly p2q: number
  readonly p1q: number
  readonly pm: number
  readonly pTransport: number
  readonly erasureFraction: number
  readonly maxQubits: number
}

export const QUERA_BLOQADE: HardwareNoiseSpec = {
  id: 'quera_bloqade',
  name: 'QuEra Bloqade Neutral-Atom Rydberg',
  connectivity: 'reconfigurable_aod_nonlocal',
  p2q: 5.0e-3,
  p1q: 5.0e-4,
  pm: 5.0e-3,
  pTransport: 2.0e-3,
  erasureFraction: 0.75,
  maxQubits: 256,
}

export const QUANTINUUM_H2: HardwareNoiseSpec = {
  id: 'quantinuum_h2_qccd',
  name: 'Quantinuum H2 QCCD Trapped-Ion',
  connectivity: 'all_to_all_qccd',
  p2q: 1.5e-3,
  p1q: 1.0e-4,
  pm: 2.0e-3,
  pTransport: 1.0e-4,
  erasureFraction: 0.0,
  maxQubits: 56,
}

export const GOLAY_P: readonly (readonly number[])[] = [
  [1, 1, 1, 1, 1],
  [0, 1, 2, 2, 1],
  [1, 0, 1, 2, 2],
  [2, 1, 0, 1, 2],
  [2, 2, 1, 0, 1],
  [1, 2, 2, 1, 0],
]

export function buildTernaryGolayWeightEnumeratorFromP(
  pMat: readonly (readonly number[])[],
): {
  readonly weightEnumerator: readonly number[]
  readonly minDistance: number
  readonly dualOrthogonalityDefects: number
} {
  // Check GF(3) dual self-orthogonality H * H^T = 0 where H = [-P^T | I_5] (so H*H^T = P^T*P + I_5 mod 3)
  let dualOrthogonalityDefects = 0
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let acc = i === j ? 1 : 0
      for (let r = 0; r < 6; r++) {
        acc = (acc + at(at(pMat, r), i) * at(at(pMat, r), j)) % 3
      }
      if (acc !== 0) dualOrthogonalityDefects++
    }
  }
  const hist = new Array<number>(12).fill(0)
  let minNzWt = 12
  for (let idx = 0; idx < 729; idx++) {
    const msg = new Array<number>(6).fill(0)
    let t = idx
    for (let j = 0; j < 6; j++) {
      msg[j] = t % 3
      t = Math.floor(t / 3)
    }
    const cw = new Array<number>(11).fill(0)
    for (let j = 0; j < 6; j++) cw[j] = msg[j]!
    for (let c = 0; c < 5; c++) {
      let s = 0
      for (let r = 0; r < 6; r++) {
        s = (s + msg[r]! * at(at(pMat, r), c)) % 3
      }
      cw[6 + c] = s
    }
    let wt = 0
    for (let c = 0; c < 11; c++) if (cw[c]! !== 0) wt++
    hist[wt] = hist[wt]! + 1
    if (wt > 0 && wt < minNzWt) minNzWt = wt
  }
  return { weightEnumerator: hist, minDistance: minNzWt, dualOrthogonalityDefects }
}

export function buildTernaryGolayWeightEnumerator(): {
  readonly weightEnumerator: readonly number[]
  readonly minDistance: number
  readonly dualOrthogonalityDefects: number
} {
  return buildTernaryGolayWeightEnumeratorFromP(GOLAY_P)
}

export function evalGolay11ExactDistillation(
  pIn: number,
  pCliffordLeak: number,
): { readonly pOut: number; readonly pAcceptZ: number } {
  const p = Math.min(Math.max(pIn, 0), 0.5)
  const q = 1 - p
  const pC0 =
    Math.pow(q, 11) +
    132 * Math.pow(0.5 * p, 6) * Math.pow(q, 5) +
    110 * Math.pow(0.5 * p, 9) * Math.pow(q, 2)
  const pCErrZ =
    132 * Math.pow(0.5 * p, 5) * Math.pow(q, 6) +
    330 * Math.pow(0.5 * p, 8) * Math.pow(q, 3) +
    24 * Math.pow(0.5 * p, 11)
  const pAcceptZ = Math.min(Math.max(pC0 + pCErrZ, 1e-15), 1.0)
  const pMagicCubic = Math.min(55 * p * p * p + 165 * Math.pow(p, 4) + pCErrZ / pAcceptZ, 1.0)
  const leak = Math.min(Math.max(pCliffordLeak, 0), 1)
  const pOut = Math.min(Math.max(1 - (1 - pMagicCubic) * (1 - leak), 0), 1)
  return { pOut, pAcceptZ }
}

export function buildHolographic24Tableau(perturbation?: {
  readonly row: number
  readonly col: number
  readonly deltaMod3: number
}): {
  readonly generators: number
  readonly totalPauliWeight: number
  readonly minWeight: number
  readonly maxWeight: number
  readonly symplecticDefects: number
} {
  const hcLineOf = (r: number): number => {
    switch (r) {
      case 0:
      case 3:
        return 0
      case 1:
      case 2:
        return 1
      case 4:
      case 7:
        return 2
      case 5:
      case 6:
        return 3
      case 8:
      case 11:
        return 4
      case 9:
      case 10:
        return 5
      case 12:
      case 15:
        return 6
      case 13:
      case 14:
        return 7
      case 16:
      case 19:
        return 8
      case 17:
      case 18:
        return 9
      case 20:
      case 23:
        return 10
      default:
        return 11
    }
  }
  const hcSignOf = (r: number): number =>
    r === 0 ||
    r === 1 ||
    r === 4 ||
    r === 5 ||
    r === 8 ||
    r === 9 ||
    r === 12 ||
    r === 13 ||
    r === 16 ||
    r === 17 ||
    r === 20 ||
    r === 21
      ? 1
      : 2
  const w9Entries: readonly (readonly [number, number, number][])[] = [
    [[0, 0, 1], [0, 1, 2], [1, 10, 2], [1, 11, 1]],
    [[0, 2, 1], [0, 3, 2], [1, 8, 2], [1, 9, 1]],
    [[0, 4, 1], [0, 5, 2], [1, 6, 2], [1, 7, 1]],
    [[0, 6, 1], [0, 7, 2], [1, 5, 2], [1, 6, 2], [1, 7, 2]],
    [[0, 8, 1], [0, 9, 2], [1, 3, 2], [1, 8, 2], [1, 9, 2]],
    [[0, 10, 1], [0, 11, 2], [1, 1, 2], [1, 10, 2], [1, 11, 2]],
    [[1, 0, 1], [1, 1, 1], [1, 10, 2], [1, 11, 2]],
    [[1, 2, 1], [1, 3, 1], [1, 8, 2], [1, 9, 2]],
    [[1, 4, 1], [1, 5, 1], [1, 6, 2], [1, 7, 2]],
  ]
  const lvmEntries: readonly (readonly [number, number, number][])[] = [
    [[0, 0, 1], [0, 5, 2], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 1, 1], [0, 5, 2], [0, 9, 1]],
    [[0, 2, 1], [0, 5, 2], [0, 10, 2]],
    [[0, 3, 1], [0, 5, 2], [0, 11, 1]],
    [[0, 4, 1], [0, 5, 2], [0, 10, 2], [0, 11, 1]],
    [[0, 6, 1], [0, 9, 2], [0, 10, 2]],
    [[0, 7, 1], [0, 9, 2], [0, 11, 1]],
    [[0, 8, 1], [0, 9, 2], [0, 10, 2], [0, 11, 1]],
    [[1, 0, 1], [1, 3, 1], [1, 5, 1], [1, 7, 1], [1, 9, 1], [1, 10, 2]],
    [[1, 1, 1], [1, 3, 1], [1, 5, 1], [1, 6, 2], [1, 8, 2], [1, 10, 2]],
    [[1, 2, 1], [1, 3, 2], [1, 6, 1], [1, 7, 2], [1, 10, 1], [1, 11, 1]],
    [[1, 4, 1], [1, 5, 2], [1, 8, 1], [1, 9, 2], [1, 10, 1], [1, 11, 2]],
  ]
  const rows: Uint8Array[] = []
  const allX = new Uint8Array(48)
  const allZ = new Uint8Array(48)
  for (let r = 0; r < 24; r++) {
    allX[r] = 1
    allZ[24 + r] = 1
  }
  rows.push(allX, allZ)
  for (const entries of w9Entries) {
    const lineX = new Uint8Array(12)
    const lineZ = new Uint8Array(12)
    for (const [p, l, val] of entries) {
      if (p === 0) lineX[l] = val
      else lineZ[l] = val
    }
    const v = new Uint8Array(48)
    for (let r = 0; r < 24; r++) {
      const l = hcLineOf(r)
      v[r] = lineX[l]!
      v[24 + r] = lineZ[l]!
    }
    rows.push(v)
  }
  for (const entries of lvmEntries) {
    const lineX = new Uint8Array(12)
    const lineZ = new Uint8Array(12)
    for (const [p, l, val] of entries) {
      if (p === 0) lineX[l] = val
      else lineZ[l] = val
    }
    const v = new Uint8Array(48)
    for (let r = 0; r < 24; r++) {
      const l = hcLineOf(r)
      const s = hcSignOf(r)
      v[r] = (s * lineX[l]!) % 3
      v[24 + r] = (s * lineZ[l]!) % 3
    }
    rows.push(v)
  }
  if (perturbation !== undefined) {
    const r = rows[perturbation.row]
    if (r !== undefined && perturbation.col >= 0 && perturbation.col < 48) {
      r[perturbation.col] = ((r[perturbation.col]! + perturbation.deltaMod3) % 3 + 3) % 3
    }
  }
  let defects = 0
  for (let i = 0; i < rows.length; i++) {
    const ri = rows[i]!
    for (let j = i + 1; j < rows.length; j++) {
      const rj = rows[j]!
      let symp = 0
      for (let q = 0; q < 24; q++) {
        symp = (symp + ri[q]! * rj[24 + q]! + 3 - ((ri[24 + q]! * rj[q]!) % 3)) % 3
      }
      if (symp !== 0) defects++
    }
  }
  let totalWt = 0
  let maxWt = 0
  let minWt = 25
  for (const row of rows) {
    let wt = 0
    for (let q = 0; q < 24; q++) if (row[q]! !== 0 || row[24 + q]! !== 0) wt++
    totalWt += wt
    if (wt > maxWt) maxWt = wt
    if (wt < minWt) minWt = wt
  }
  return {
    generators: rows.length,
    totalPauliWeight: totalWt,
    minWeight: minWt,
    maxWeight: maxWt,
    symplecticDefects: defects,
  }
}

export function evalUStar4VertexExactDM(
  hw: HardwareNoiseSpec,
  scaleIn: number,
  nativeQutrit: boolean,
): { readonly logicalErr: number; readonly rawFidelity: number; readonly syndromeAccept: number } {
  const s = Math.max(scaleIn, 0)
  const p2q = Math.min(hw.p2q * s, 0.49)
  const p1q = Math.min(hw.p1q * s, 0.49)
  const pm = Math.min(hw.pm * s, 0.49)
  const pTr = Math.min(hw.pTransport * s, 0.49)
  const mult2q = nativeQutrit ? 1.0 : 28.0
  const mult1q = nativeQutrit ? 1.0 : 6.0
  const qDepol = Math.min(
    Math.max(1 - Math.pow(1 - p2q, mult2q) * Math.pow(1 - p1q, mult1q) * (1 - pTr), 0),
    0.75,
  )

  // Exact 81x81 density matrix evolution matching Rust & closed-form Lean Theorem 5
  const dim = 81
  let rho = new Float64Array(dim * dim)
  const codeIdx = [0, 40, 80] as const
  for (const i of codeIdx) {
    for (const j of codeIdx) {
      rho[i * dim + j] = 1 / 3
    }
  }
  const strides = [27, 9, 3, 1] as const
  for (const stride of strides) {
    const next = new Float64Array(dim * dim)
    const keep = 1 - qDepol
    const mix = qDepol / 3
    for (let r = 0; r < dim; r++) {
      const rDigit = Math.floor(r / stride) % 3
      const rBase = r - rDigit * stride
      for (let c = 0; c < dim; c++) {
        const cDigit = Math.floor(c / stride) % 3
        const cBase = c - cDigit * stride
        let val = rho[r * dim + c]! * keep
        if (rDigit === cDigit) {
          let tr = 0
          for (let d = 0; d < 3; d++) {
            tr += rho[(rBase + d * stride) * dim + (cBase + d * stride)]!
          }
          val += tr * mix
        }
        next[r * dim + c] = val
      }
    }
    rho = next
  }
  let fRaw = 0
  for (const i of codeIdx) {
    for (const j of codeIdx) {
      fRaw += rho[i * dim + j]! / 3
    }
  }
  const pAccept = Math.min(
    Math.max(rho[0]! + rho[40 * dim + 40]! + rho[80 * dim + 80]!, 1e-15),
    1.0,
  )
  const fPostIdeal = Math.min(Math.max(fRaw / pAccept, 0), 1)
  const pUndetectedReadout =
    ((1 - pAccept) * pm) / Math.max(pAccept * (1 - pm) + (1 - pAccept) * pm, 1e-15)
  const fPost = Math.min(Math.max(fPostIdeal * (1 - pUndetectedReadout), 0), 1)
  return {
    logicalErr: Math.min(Math.max(1 - fPost, 0), 1),
    rawFidelity: fRaw,
    syndromeAccept: pAccept,
  }
}

export function evalSurfaceCodeLogicalErr(
  hw: HardwareNoiseSpec,
  d: number,
  scaleIn: number,
): number {
  const s = Math.max(scaleIn, 0)
  const pEff = hw.p2q * s + 0.25 * hw.p1q * s + 0.35 * hw.pm * s + 0.5 * hw.pTransport * s
  const pTh = 0.0095
  const tPlus1 = Math.floor((d + 1) / 2)
  const cPref = 0.03 * d
  const raw = cPref * Math.pow(pEff / pTh, tPlus1)
  return -0.5 * Math.expm1(-2 * raw)
}

export function evalCodeAndAcceptAtScale(
  codeId: string,
  hw: HardwareNoiseSpec,
  scaleIn: number,
  holoTotalWt: number,
): { readonly logicalErr: number; readonly postSelectionAccept: number } {
  const s = Math.max(scaleIn, 0)
  const p2q = hw.p2q * s
  const p1q = hw.p1q * s
  const pm = hw.pm * s
  const pTr = hw.pTransport * s

  switch (codeId) {
    case 'golay_11_1_5_native': {
      const pIn = Math.min(p2q + 2 * p1q + 0.5 * pTr, 0.45)
      const pCliff = Math.min(29 * (p2q + 0.25 * pm) * (p2q + 0.25 * pm), 0.5)
      const r = evalGolay11ExactDistillation(pIn, pCliff)
      return { logicalErr: r.pOut, postSelectionAccept: r.pAcceptZ }
    }
    case 'golay_11_1_5_binary': {
      const pIn = Math.min(2 * p2q + 4 * p1q + pTr, 0.49)
      const pCheckFail = 1 - Math.pow(1 - p2q, 28) * (1 - pm)
      const pCliffLeak = Math.min(
        Math.max(1 - Math.pow(1 - 0.12 * pCheckFail * pCheckFail, 29), 0),
        1,
      )
      const r = evalGolay11ExactDistillation(pIn, pCliffLeak)
      return { logicalErr: r.pOut, postSelectionAccept: r.pAcceptZ }
    }
    case 'holographic_24_1_8_native': {
      const avgTouches = holoTotalWt / 24
      const pPauliSite = Math.min(
        Math.max(
          1 -
            Math.pow(1 - p2q, avgTouches) *
              Math.pow(1 - p1q, 2) *
              (1 - (1 - hw.erasureFraction) * pTr) *
              (1 - 0.25 * pm),
          0,
        ),
        0.75,
      )
      const pErasureSite = Math.min(Math.max(hw.erasureFraction * pTr * 2, 0), 0.75)
      const pClean = Math.max(1 - pPauliSite - pErasureSite, 0)
      let pFail = 0
      for (let ne = 0; ne <= 24; ne++) {
        for (let np = 0; np <= 24 - ne; np++) {
          if (2 * np + ne >= 8) {
            const ways = binom(24, ne) * binom(24 - ne, np)
            pFail +=
              ways *
              Math.pow(pErasureSite, ne) *
              Math.pow(pPauliSite, np) *
              Math.pow(pClean, 24 - ne - np)
          }
        }
      }
      return { logicalErr: Math.min(Math.max(pFail, 0), 0.6667), postSelectionAccept: 1.0 }
    }
    case 'qldpc_4d_singleshot': {
      const transportMult = hw.id === 'quera_bloqade' ? 1.5 : 1.0
      const pEff = 1.15 * p2q + 0.3 * p1q + 0.45 * pm + transportMult * pTr
      const pTh4d = 0.0055
      const ratio = pEff / pTh4d
      const pPerLogical = 0.045 * ratio * ratio * (1 + 0.35 * ratio)
      return { logicalErr: -0.6667 * Math.expm1(-1.5 * pPerLogical), postSelectionAccept: 1.0 }
    }
    case 'u_star_4vertex_pocket': {
      const r = evalUStar4VertexExactDM(hw, s, true)
      return { logicalErr: r.logicalErr, postSelectionAccept: r.syndromeAccept }
    }
    default:
      throw new Error(`Unknown codeId: ${codeId}`)
  }
}

export function evalCodeAtScale(
  codeId: string,
  hw: HardwareNoiseSpec,
  scaleIn: number,
  holoTotalWt: number,
): number {
  return evalCodeAndAcceptAtScale(codeId, hw, scaleIn, holoTotalWt).logicalErr
}

export function findCrossoverScale(diffFn: (s: number) => number): {
  readonly scale: number
  readonly regime: string
} {
  const nGrid = 280
  const logMin = -6.0
  const logMax = 2.0
  let prevS = Math.pow(10, logMin)
  let prevV = diffFn(prevS)
  for (let k = 1; k <= nGrid; k++) {
    const t = k / nGrid
    const curS = Math.pow(10, logMin + t * (logMax - logMin))
    const curV = diffFn(curS)
    if ((prevV < 0 && curV >= 0) || (prevV > 0 && curV <= 0)) {
      const negToPos = prevV < 0
      let lo = prevS
      let hi = curS
      for (let i = 0; i < 80; i++) {
        const mid = 0.5 * (lo + hi)
        const mv = diffFn(mid)
        if ((negToPos && mv < 0) || (!negToPos && mv > 0)) lo = mid
        else hi = mid
      }
      return {
        scale: 0.5 * (lo + hi),
        regime: negToPos ? 'below_threshold_wins' : 'above_threshold_wins',
      }
    }
    prevS = curS
    prevV = curV
  }
  if (prevV < 0) return { scale: Math.pow(10, logMax), regime: 'always_better_on_grid' }
  return { scale: 0, regime: 'never_better_on_grid' }
}

export interface QpuCodeEvalTS {
  readonly codeId: string
  readonly hardwareId: string
  readonly nativeQutritGateAssumption: boolean
  readonly dataQudits: number
  readonly ancillaQudits: number
  readonly physicalQudits: number
  readonly binaryQubitEquiv: number
  readonly exceedsHardwareMaxQubits: boolean
  readonly logicalQudits: number
  readonly matchedSurfaceD: number
  readonly logicalErr1x: number
  readonly postSelectionAccept1x: number
  readonly matchedSurfaceErr1x: number
  readonly p2qStarSelfBreakeven: number
  readonly selfBreakevenRegime: string
  readonly p2qStarBeatsSurface: number
  readonly surfaceCrossoverRegime: string
  readonly belowSelfBreakevenAt1x: boolean
  readonly beatsMatchedSurfaceAt1x: boolean
}

export function runPart1QpuTS(): {
  readonly golayWeightEnumerator: readonly number[]
  readonly golayMinDistance: number
  readonly golayDualOrthogonalityDefects: number
  readonly holo24: ReturnType<typeof buildHolographic24Tableau>
  readonly uStar1xQuera: ReturnType<typeof evalUStar4VertexExactDM>
  readonly uStar1xQuantinuum: ReturnType<typeof evalUStar4VertexExactDM>
  readonly evals: readonly QpuCodeEvalTS[]
} {
  const golay = buildTernaryGolayWeightEnumerator()
  const holo24 = buildHolographic24Tableau()
  const uStar1xQuera = evalUStar4VertexExactDM(QUERA_BLOQADE, 1.0, true)
  const uStar1xQuantinuum = evalUStar4VertexExactDM(QUANTINUUM_H2, 1.0, true)

  // [codeId, nativeQutrit, dataQudits, ancillaQudits, binaryQubitEquiv, logicalQudits, matchedSurfaceD]
  const specs: readonly [string, boolean, number, number, number, number, number][] = [
    ['golay_11_1_5_native', true, 11, 5, 32, 1, 3],
    ['golay_11_1_5_binary', false, 22, 10, 32, 1, 5],
    ['holographic_24_1_8_native', true, 24, 23, 94, 1, 5],
    ['qldpc_4d_singleshot', true, 48, 48, 192, 8, 7],
    ['u_star_4vertex_pocket', true, 4, 4, 16, 1, 3],
  ]

  const evals: QpuCodeEvalTS[] = []
  for (const hw of [QUERA_BLOQADE, QUANTINUUM_H2]) {
    for (const [codeId, nativeQutrit, dataQ, ancQ, binQ, logQ, surfD] of specs) {
      const physQ = dataQ + ancQ
      const res1x = evalCodeAndAcceptAtScale(codeId, hw, 1.0, holo24.totalPauliWeight)
      const matchedSurfaceErr1x = evalSurfaceCodeLogicalErr(hw, surfD, 1.0)
      const selfCross = findCrossoverScale(
        (s) => evalCodeAtScale(codeId, hw, s, holo24.totalPauliWeight) - hw.p2q * s,
      )
      const surfCross = findCrossoverScale(
        (s) =>
          evalCodeAtScale(codeId, hw, s, holo24.totalPauliWeight) -
          evalSurfaceCodeLogicalErr(hw, surfD, s),
      )
      evals.push({
        codeId,
        hardwareId: hw.id,
        nativeQutritGateAssumption: nativeQutrit,
        dataQudits: dataQ,
        ancillaQudits: ancQ,
        physicalQudits: physQ,
        binaryQubitEquiv: binQ,
        exceedsHardwareMaxQubits: physQ > hw.maxQubits,
        logicalQudits: logQ,
        matchedSurfaceD: surfD,
        logicalErr1x: res1x.logicalErr,
        postSelectionAccept1x: res1x.postSelectionAccept,
        matchedSurfaceErr1x,
        p2qStarSelfBreakeven: hw.p2q * selfCross.scale,
        selfBreakevenRegime: selfCross.regime,
        p2qStarBeatsSurface: hw.p2q * surfCross.scale,
        surfaceCrossoverRegime: surfCross.regime,
        belowSelfBreakevenAt1x: res1x.logicalErr < hw.p2q,
        beatsMatchedSurfaceAt1x: res1x.logicalErr < matchedSurfaceErr1x,
      })
    }
  }
  return {
    golayWeightEnumerator: golay.weightEnumerator,
    golayMinDistance: golay.minDistance,
    golayDualOrthogonalityDefects: golay.dualOrthogonalityDefects,
    holo24,
    uStar1xQuera,
    uStar1xQuantinuum,
    evals,
  }
}

// ============================================================================
// 2. PART 2: CONWAY-SLOANE E_8 / D_4 LATTICE QUANTIZERS & 1D/2D WALSH-HADAMARD
// ============================================================================

export function fwhtInPlace(buf: Float64Array, offset: number, len: number): void {
  let h = 1
  while (h < len) {
    const step = h * 2
    for (let i = 0; i < len; i += step) {
      for (let j = i; j < i + h; j++) {
        const u = buf[offset + j]!
        const v = buf[offset + j + h]!
        buf[offset + j] = u + v
        buf[offset + j + h] = u - v
      }
    }
    h = step
  }
  const invSqrt = 1.0 / Math.sqrt(len)
  for (let i = 0; i < len; i++) {
    buf[offset + i] = buf[offset + i]! * invSqrt
  }
}

export function hadamard1DForward(
  w: Float64Array,
  rows: number,
  cols: number,
  group: number,
  signsC: Float64Array,
): Float64Array {
  const rot = Float64Array.from(w)
  const sLen = signsC.length
  for (let r = 0; r < rows; r++) {
    const rBase = r * cols
    for (let c = 0; c < cols; c += group) {
      for (let i = 0; i < group; i++) {
        rot[rBase + c + i] = rot[rBase + c + i]! * signsC[(c + i) % sLen]!
      }
      fwhtInPlace(rot, rBase + c, group)
    }
  }
  return rot
}

export function hadamard1DInverse(
  q: Float64Array,
  rows: number,
  cols: number,
  group: number,
  signsC: Float64Array,
): Float64Array {
  const out = Float64Array.from(q)
  const sLen = signsC.length
  for (let r = 0; r < rows; r++) {
    const rBase = r * cols
    for (let c = 0; c < cols; c += group) {
      fwhtInPlace(out, rBase + c, group)
      for (let i = 0; i < group; i++) {
        out[rBase + c + i] = out[rBase + c + i]! * signsC[(c + i) % sLen]!
      }
    }
  }
  return out
}

export function hadamard2DForward(
  w: Float64Array,
  rows: number,
  cols: number,
  group: number,
  signsR: Float64Array,
  signsC: Float64Array,
): Float64Array {
  const rot = hadamard1DForward(w, rows, cols, group, signsC)
  const colBuf = new Float64Array(rows)
  const rLen = signsR.length
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      colBuf[r] = rot[r * cols + c]! * signsR[r % rLen]!
    }
    for (let r = 0; r < rows; r += group) fwhtInPlace(colBuf, r, group)
    for (let r = 0; r < rows; r++) rot[r * cols + c] = colBuf[r]!
  }
  return rot
}

export function quantizeD8(x: readonly number[]): number[] {
  const f = new Array<number>(8).fill(0)
  let sum = 0
  let wk = 0
  let werr = -1
  let wdelta = 0
  for (let i = 0; i < 8; i++) {
    const xi = x[i]!
    const ri = Math.round(xi)
    f[i] = ri
    sum += ri
    const d = xi - ri
    const ad = Math.abs(d)
    if (ad > werr) {
      werr = ad
      wk = i
      wdelta = d
    }
  }
  if ((sum & 1) !== 0) {
    f[wk] = f[wk]! + (wdelta >= 0 ? 1 : -1)
  }
  return f
}

export function quantizeE8(x: readonly number[]): number[] {
  const q0 = quantizeD8(x)
  const shifted = x.map((v) => v - 0.5)
  const q1 = quantizeD8(shifted).map((v) => v + 0.5)
  let d0 = 0
  let d1 = 0
  for (let i = 0; i < 8; i++) {
    const e0 = x[i]! - q0[i]!
    const e1 = x[i]! - q1[i]!
    d0 += e0 * e0
    d1 += e1 * e1
  }
  return d0 <= d1 ? q0 : q1
}

export function e8ShellCount(maxK: number): bigint {
  let total = 1n
  for (let k = 1; k <= maxK; k++) {
    let s = 0n
    for (let d = 1; d * d <= k; d++) {
      if (k % d === 0) {
        const db = BigInt(d)
        s += db * db * db
        const q = Math.floor(k / d)
        if (q !== d) {
          const qb = BigInt(q)
          s += qb * qb * qb
        }
      }
    }
    total += 240n * s
  }
  return total
}

export function e8FromCoords(z: readonly number[]): number[] {
  const h = 0.5 * z[7]!
  return [
    2 * z[0]! - z[1]! + h,
    z[1]! - z[2]! + h,
    z[2]! - z[3]! + h,
    z[3]! - z[4]! + h,
    z[4]! - z[5]! + h,
    z[5]! - z[6]! + h,
    z[6]! + h,
    h,
  ]
}

export function e8DoubledToCoords(u: readonly number[]): number[] {
  const z7 = u[7]!
  const y6 = (u[6]! - z7) / 2
  const y5 = (u[5]! - z7) / 2
  const y4 = (u[4]! - z7) / 2
  const y3 = (u[3]! - z7) / 2
  const y2 = (u[2]! - z7) / 2
  const y1 = (u[1]! - z7) / 2
  const y0 = (u[0]! - z7) / 2
  const z6 = y6
  const z5 = y5 + z6
  const z4 = y4 + z5
  const z3 = y3 + z4
  const z2 = y2 + z3
  const z1 = y1 + z2
  const z0 = (y0 + z1) / 2
  return [z0, z1, z2, z3, z4, z5, z6, z7]
}

const VORONOI_DITHER = [0.013, 0.017, 0.019, 0.023, 0.029, 0.031, 0.037, 0.041] as const

export function e8VoronoiEncode(u: readonly number[], bits: number): number {
  const m = 1 << bits
  const mask = (m - 1) >>> 0
  const z = e8DoubledToCoords(u)
  let code = 0
  for (let i = 0; i < 8; i++) {
    const zi = (((z[i]! % m) + m) % m) >>> 0
    code = (code | ((zi & mask) << (i * bits))) >>> 0
  }
  return code >>> 0
}

export function e8VoronoiDecode(code: number, bits: number): number[] {
  const m = 1 << bits
  const invM = 1.0 / m
  const mask = (m - 1) >>> 0
  const z = new Array<number>(8).fill(0)
  for (let i = 0; i < 8; i++) {
    z[i] = (code >>> (i * bits)) & mask
  }
  const v = e8FromCoords(z)
  const scaled = v.map((vi, idx) => (vi - at(VORONOI_DITHER, idx)) * invM)
  const q = quantizeE8(scaled)
  return v.map((vi, idx) => vi - m * q[idx]!)
}

const NF4_LEVELS = [
  -1.0, -0.6961928009986877, -0.5250730514526367, -0.39491748809814453, -0.28444138169288635,
  -0.18477343022823334, -0.09105003625154495, 0.0, 0.07958029955625534, 0.16093020141124725,
  0.24611230194568634, 0.33791524171829224, 0.44070982933044434, 0.5626170039176941,
  0.7229568362236023, 1.0,
] as const

function applyOptimalGroupGain(src: Float64Array, srcOff: number, dst: Float64Array, dstOff: number, len: number): void {
  let dot = 0
  let qq = 0
  for (let i = 0; i < len; i++) {
    const x = src[srcOff + i]!
    const q = dst[dstOff + i]!
    dot += x * q
    qq += q * q
  }
  if (qq > 1e-18) {
    const alpha = dot / qq
    for (let i = 0; i < len; i++) {
      dst[dstOff + i] = dst[dstOff + i]! * alpha
    }
  }
}

export function runOfflineE8VerificationTS(): {
  readonly parsevalRelErr: number
  readonly kurtosisBefore: number
  readonly kurtosisAfter: number
  readonly mseInt2: number
  readonly mseInt4: number
  readonly mseNf4: number
  readonly mseE8Shell2: number
  readonly mseE8Voronoi4: number
  readonly voronoiRoundtripDefects: number
} {
  const rows = 256
  const cols = 256
  const n = rows * cols
  const signsR = deterministicRademacher(256, 409)
  const signsC = deterministicRademacher(256, 919)
  const w = deterministicGaussian(n, 313)
  for (let i = 0; i < n; i++) {
    w[i] = w[i]! * 0.04 * (i % 67 === 0 ? 8.0 : 1.0)
  }
  const kurtosisBefore = excessKurtosis(w)
  const rot2d = hadamard2DForward(w, rows, cols, 64, signsR, signsC)
  const kurtosisAfter = excessKurtosis(rot2d)
  let eBefore = 0
  let eAfter = 0
  for (let i = 0; i < n; i++) {
    eBefore += w[i]! * w[i]!
    eAfter += rot2d[i]! * rot2d[i]!
  }
  const parsevalRelErr = Math.abs(eBefore - eAfter) / eBefore

  // Match Rust f32 rounding before quantization
  const wf = new Float64Array(n)
  for (let i = 0; i < n; i++) wf[i] = Math.fround(w[i]!)

  const evalIntUniform = (bits: number): number => {
    const levels = 1 << bits
    const half = (levels - 1) * 0.5
    let sse = 0
    for (let off = 0; off < n; off += 64) {
      let absmax = 1e-12
      for (let i = 0; i < 64; i++) absmax = Math.max(absmax, Math.abs(wf[off + i]!))
      const step = absmax / half
      for (let i = 0; i < 64; i++) {
        const v = wf[off + i]!
        const q = Math.min(Math.max(Math.round(v / step + half), 0), levels - 1) - half
        const d = v - q * step
        sse += d * d
      }
    }
    return sse / n
  }

  const evalNf4 = (): number => {
    let sse = 0
    for (let off = 0; off < n; off += 64) {
      let absmax = 1e-12
      for (let i = 0; i < 64; i++) absmax = Math.max(absmax, Math.abs(wf[off + i]!))
      for (let i = 0; i < 64; i++) {
        const v = wf[off + i]!
        const vn = v / absmax
        let best: number = NF4_LEVELS[0]
        let bestD = Math.abs(vn - best)
        for (let k = 1; k < 16; k++) {
          const lv = at(NF4_LEVELS, k)
          const d = Math.abs(vn - lv)
          if (d < bestD) {
            bestD = d
            best = lv
          }
        }
        const err = v - best * absmax
        sse += err * err
      }
    }
    return sse / n
  }

  // Calibrate E8 shell (k=5 for 2-bit) and E8 Voronoi (4-bit) scales identically to Rust
  const cal = deterministicGaussian(4096, 991)
  const quantE8ShellGroup = (
    src: Float64Array,
    srcOff: number,
    maxK: number,
    scaleMult: number,
    dst: Float64Array,
    dstOff: number,
  ): void => {
    let ss = 0
    for (let i = 0; i < 64; i++) ss += src[srcOff + i]! * src[srcOff + i]!
    const rms = Math.max(Math.sqrt(ss / 64), 1e-12)
    const s = rms * scaleMult
    const maxNorm2 = 2 * maxK + 1e-6
    const rLim = Math.sqrt(2 * maxK)
    for (let b = 0; b < 8; b++) {
      const bo = b * 8
      const y = new Array<number>(8)
      for (let j = 0; j < 8; j++) y[j] = src[srcOff + bo + j]! / s
      let q = quantizeE8(y)
      let n2 = 0
      for (let j = 0; j < 8; j++) n2 += q[j]! * q[j]!
      if (n2 > maxNorm2) {
        let yn2 = 0
        for (let j = 0; j < 8; j++) yn2 += y[j]! * y[j]!
        const yn = Math.max(Math.sqrt(yn2), 1e-12)
        let shrink = Math.min(rLim / yn, 0.99)
        while (n2 > maxNorm2 && shrink > 1e-4) {
          for (let j = 0; j < 8; j++) y[j] = (src[srcOff + bo + j]! / s) * shrink
          q = quantizeE8(y)
          n2 = 0
          for (let j = 0; j < 8; j++) n2 += q[j]! * q[j]!
          shrink *= 0.92
        }
        if (n2 > maxNorm2) q = [0, 0, 0, 0, 0, 0, 0, 0]
      }
      for (let j = 0; j < 8; j++) dst[dstOff + bo + j] = q[j]! * s
    }
    applyOptimalGroupGain(src, srcOff, dst, dstOff, 64)
  }

  const quantE8VoronoiGroup = (
    src: Float64Array,
    srcOff: number,
    bits: number,
    scaleMult: number,
    dst: Float64Array,
    dstOff: number,
  ): void => {
    let ss = 0
    for (let i = 0; i < 64; i++) ss += src[srcOff + i]! * src[srcOff + i]!
    const rms = Math.max(Math.sqrt(ss / 64), 1e-12)
    const s = rms * scaleMult
    const m = 1 << bits
    const invM = 1.0 / m
    for (let b = 0; b < 8; b++) {
      const bo = b * 8
      const y = new Array<number>(8)
      for (let j = 0; j < 8; j++) y[j] = src[srcOff + bo + j]! / s
      let q = quantizeE8(y)
      let shrink = 0.96
      for (let iter = 0; iter < 16; iter++) {
        const sc = q.map((qi, j) => (qi - at(VORONOI_DITHER, j)) * invM)
        const wrap = quantizeE8(sc)
        let wn = 0
        for (let j = 0; j < 8; j++) wn += wrap[j]! * wrap[j]!
        if (wn < 1e-9) break
        for (let j = 0; j < 8; j++) y[j] = (src[srcOff + bo + j]! / s) * shrink
        q = quantizeE8(y)
        shrink *= 0.9
      }
      const u = q.map((qi) => Math.round(qi * 2))
      const code = e8VoronoiEncode(u, bits)
      const dec = e8VoronoiDecode(code, bits)
      for (let j = 0; j < 8; j++) dst[dstOff + bo + j] = dec[j]! * s
    }
    applyOptimalGroupGain(src, srcOff, dst, dstOff, 64)
  }

  const calibrateScale = (voronoi: boolean, bits: number, maxK: number): number => {
    const out = new Float64Array(4096)
    const rLim = Math.sqrt(2 * maxK)
    const center = (Math.sqrt(8) + 1.5) / rLim
    let bestMult = center
    let bestMse = Infinity
    for (let step = 0; step < 36; step++) {
      const mult = center * (0.45 + 0.035 * step)
      for (let g = 0; g < 64; g++) {
        if (voronoi) quantE8VoronoiGroup(cal, g * 64, bits, mult, out, g * 64)
        else quantE8ShellGroup(cal, g * 64, maxK, mult, out, g * 64)
      }
      let sse = 0
      for (let i = 0; i < 4096; i++) {
        const d = cal[i]! - out[i]!
        sse += d * d
      }
      const mse = sse / 4096
      if (mse < bestMse) {
        bestMse = mse
        bestMult = mult
      }
    }
    return bestMult
  }

  // E8 2-bit max shell is K=5 (56,881 <= 65,536), E8 4-bit max shell is K=77
  let k4 = 0
  while (e8ShellCount(k4 + 1) <= 1n << 32n) k4++
  const mult2 = calibrateScale(false, 2, 5)
  const mult4v = calibrateScale(true, 4, k4)

  const rot1d = hadamard1DForward(wf, rows, cols, 64, signsC)
  const q2 = new Float64Array(n)
  const q4 = new Float64Array(n)
  for (let off = 0; off < n; off += 64) {
    quantE8ShellGroup(rot1d, off, 5, mult2, q2, off)
    quantE8VoronoiGroup(rot1d, off, 4, mult4v, q4, off)
  }
  const rec2 = hadamard1DInverse(q2, rows, cols, 64, signsC)
  const rec4 = hadamard1DInverse(q4, rows, cols, 64, signsC)
  let sseE82 = 0
  let sseE84 = 0
  for (let i = 0; i < n; i++) {
    const d2 = wf[i]! - rec2[i]!
    const d4 = wf[i]! - rec4[i]!
    sseE82 += d2 * d2
    sseE84 += d4 * d4
  }

  let voronoiRoundtripDefects = 0
  for (let code = 0; code < 4096; code++) {
    const dec = e8VoronoiDecode(code, 2)
    const u = dec.map((v) => Math.round(v * 2))
    if (e8VoronoiEncode(u, 2) !== code) voronoiRoundtripDefects++
  }

  return {
    parsevalRelErr,
    kurtosisBefore,
    kurtosisAfter,
    mseInt2: evalIntUniform(2),
    mseInt4: evalIntUniform(4),
    mseNf4: evalNf4(),
    mseE8Shell2: sseE82 / n,
    mseE8Voronoi4: sseE84 / n,
    voronoiRoundtripDefects,
  }
}
