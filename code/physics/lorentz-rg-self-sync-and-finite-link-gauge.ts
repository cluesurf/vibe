// =================================================================================================
// COUPLED 4D D4 GAUGE-YUKAWA LORENTZ RG, SELF-SYNCHRONIZING A4 CLOCKS & MOVING BOUND STATES,
// AND FINITE-J PETER-WEYL QUANTUM-LINK SCALING + LIVE 3+1D TRANSVERSE SPIN-1 PHOTONS
// =================================================================================================
//
// Strictly deterministic (zero PRNG), zero external dependencies, strict TypeScript clean
// (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).
// Mirrors `code/compute/physics/lorentz-rg-finite-link-rust/src/main.rs` and the five constructive
// Lean 4.35.0 public headline theorems in `code/proof/Vibe/LorentzRGSelfSyncAndFiniteLinkGauge.lean`.

export const M_PL_GEV = 1.220890e19
export const M_Z_GEV = 91.1876
export const ALPHA_S_MZ = 0.1179
export const ALPHA_EM_MZ = 1.0 / 127.951
export const SIN2_TW_MZ = 0.23121
export const YT_MZ = 0.995
export const CRAB_NEBULA_BOUND = 1.0e-15

const PI = Math.PI
const SQRT2 = Math.SQRT2
const SQRT3 = Math.sqrt(3)
const PHI_GOLD = 0.5 * (1 + Math.sqrt(5))

// =================================================================================================
// DETERMINISTIC CYCLIC JACOBI SYMMETRIC EIGENSOLVER (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

export function jacobiSymEigen(aIn: readonly (readonly number[])[]): {
  readonly values: readonly number[]
  readonly vectors: readonly (readonly number[])[]
} {
  const n = aIn.length
  const a: number[][] = aIn.map((row) => [...row])
  const v: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let sweep = 0; sweep < 120; sweep += 1) {
    let maxOff = 0
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = Math.abs(a[p]![q]!)
        if (apq > maxOff) maxOff = apq
      }
    }
    if (maxOff < 1e-15) break
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p]![q]!
        if (Math.abs(apq) < 1e-16) continue
        const diff = a[q]![q]! - a[p]![p]!
        let t: number
        if (Math.abs(diff) < 1e-30) {
          t = apq >= 0 ? 1 : -1
        } else {
          const tau = diff / (2 * apq)
          t =
            tau >= 0
              ? 1 / (tau + Math.sqrt(1 + tau * tau))
              : -1 / (-tau + Math.sqrt(1 + tau * tau))
        }
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const app = a[p]![p]!
        const aqq = a[q]![q]!
        a[p]![p] = app - t * apq
        a[q]![q] = aqq + t * apq
        a[p]![q] = 0
        a[q]![p] = 0
        for (let r = 0; r < n; r += 1) {
          if (r !== p && r !== q) {
            const arp = a[r]![p]!
            const arq = a[r]![q]!
            a[r]![p] = c * arp - s * arq
            a[p]![r] = a[r]![p]!
            a[r]![q] = s * arp + c * arq
            a[q]![r] = a[r]![q]!
          }
        }
        for (let r = 0; r < n; r += 1) {
          const vrp = v[r]![p]!
          const vrq = v[r]![q]!
          v[r]![p] = c * vrp - s * vrq
          v[r]![q] = s * vrp + c * vrq
        }
      }
    }
  }
  const idx = Array.from({ length: n }, (_, i) => i).sort((i, j) => a[i]![i]! - a[j]![j]!)
  const values = idx.map((orig) => a[orig]![orig]!)
  const vectors = Array.from({ length: n }, (_, row) => idx.map((orig) => v[row]![orig]!))
  return { values, vectors }
}

// =================================================================================================
// PART 1: EXACT 1-LOOP QED, QCD, AND 9-SPECIES GAUGE-INVARIANT STANDARD MODEL LORENTZ RG FLOW
// =================================================================================================

export interface SmCouplings {
  readonly g1: number
  readonly g2: number
  readonly g3: number
  readonly yt: number
}

export function smCouplingsAtMz(): SmCouplings {
  const g3 = Math.sqrt(4 * PI * ALPHA_S_MZ)
  const g2 = Math.sqrt((4 * PI * ALPHA_EM_MZ) / SIN2_TW_MZ)
  const gy = Math.sqrt((4 * PI * ALPHA_EM_MZ) / (1 - SIN2_TW_MZ))
  const g1 = Math.sqrt(5 / 3) * gy
  return { g1, g2, g3, yt: YT_MZ }
}

export function smGySq(c: SmCouplings): number {
  return 0.6 * c.g1 * c.g1
}

export function smESq(c: SmCouplings): number {
  const gy2 = smGySq(c)
  const g22 = c.g2 * c.g2
  return (g22 * gy2) / (g22 + gy2)
}

function addCouplings(a: SmCouplings, b: SmCouplings, h: number): SmCouplings {
  return {
    g1: a.g1 + h * b.g1,
    g2: a.g2 + h * b.g2,
    g3: a.g3 + h * b.g3,
    yt: a.yt + h * b.yt,
  }
}

export function smBeta(c: SmCouplings): SmCouplings {
  const inv16 = 1 / (16 * PI * PI)
  const inv16Sq = inv16 * inv16
  const g1Sq = c.g1 * c.g1
  const g2Sq = c.g2 * c.g2
  const g3Sq = c.g3 * c.g3
  const ytSq = c.yt * c.yt

  const dg1 =
    inv16 * (41 / 10) * c.g1 * g1Sq +
    inv16Sq *
      c.g1 *
      g1Sq *
      ((199 / 50) * g1Sq + (27 / 10) * g2Sq + (44 / 5) * g3Sq - (17 / 10) * ytSq)
  const dg2 =
    inv16 * (-19 / 6) * c.g2 * g2Sq +
    inv16Sq * c.g2 * g2Sq * ((9 / 10) * g1Sq + (35 / 6) * g2Sq + 12 * g3Sq - 1.5 * ytSq)
  const dg3 =
    inv16 * -7 * c.g3 * g3Sq +
    inv16Sq * c.g3 * g3Sq * ((11 / 10) * g1Sq + 4.5 * g2Sq - 26 * g3Sq - 2 * ytSq)
  const dyt = inv16 * c.yt * (4.5 * ytSq - 8 * g3Sq - 2.25 * g2Sq - (17 / 20) * g1Sq)

  return { g1: dg1, g2: dg2, g3: dg3, yt: dyt }
}

function rk4StepCouplings(c: SmCouplings, h: number): SmCouplings {
  const k1 = smBeta(c)
  const k2 = smBeta(addCouplings(c, k1, 0.5 * h))
  const k3 = smBeta(addCouplings(c, k2, 0.5 * h))
  const k4 = smBeta(addCouplings(c, k3, h))
  return {
    g1: c.g1 + (h / 6) * (k1.g1 + 2 * k2.g1 + 2 * k3.g1 + k4.g1),
    g2: c.g2 + (h / 6) * (k1.g2 + 2 * k2.g2 + 2 * k3.g2 + k4.g2),
    g3: c.g3 + (h / 6) * (k1.g3 + 2 * k2.g3 + 2 * k3.g3 + k4.g3),
    yt: c.yt + (h / 6) * (k1.yt + 2 * k2.yt + 2 * k3.yt + k4.yt),
  }
}

// Exact 1-loop pure QED (N_f = 1): mu d(c_f - c_gamma)/dmu = +(e^2 / (2 pi^2)) (c_f - c_gamma)
export function gammaQed(c: SmCouplings): number {
  return smESq(c) / (2 * PI * PI)
}

// Exact 1-loop pure QCD (N_f = 6, C_F = 4/3, T_F = 1/2): +(2 C_F + T_F N_f) g_3^2 / (6 pi^2)
export function gammaQcd(c: SmCouplings): number {
  const cf = 4 / 3
  const tfNf = 3
  return ((2 * cf + tfNf) * c.g3 * c.g3) / (6 * PI * PI)
}

export type Vec9 = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
]

export type Mat9 = readonly [Vec9, Vec9, Vec9, Vec9, Vec9, Vec9, Vec9, Vec9, Vec9]

export const SM9_PI_WEIGHTS: Vec9 = [4.5, 2.25, 2.25, 1.5, 0.75, 1 / 3, 8, 3, 1]
export const SM9_INIT_C0: Vec9 = [1.0, 0.8, 0.6, -0.5, -0.7, 0.4, 0.0, 0.25, -0.25]

function toVec9(arr: readonly number[]): Vec9 {
  return [
    arr[0]!,
    arr[1]!,
    arr[2]!,
    arr[3]!,
    arr[4]!,
    arr[5]!,
    arr[6]!,
    arr[7]!,
    arr[8]!,
  ]
}

export function gammaLvMatrix9(c: SmCouplings, signFlip = 1): Mat9 {
  const pi2 = PI * PI
  const g3Sq = c.g3 * c.g3
  const g2Sq = c.g2 * c.g2
  const gySq = smGySq(c)
  const ytSq = c.yt * c.yt

  const w: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))

  // 1. Weyl fermion -> gauge boson: C_2(R) g_A^2 / (3 pi^2)
  w[0]![6] = ((4 / 3) * g3Sq) / (3 * pi2)
  w[0]![7] = ((3 / 4) * g2Sq) / (3 * pi2)
  w[0]![8] = ((1 / 36) * gySq) / (3 * pi2)
  w[1]![6] = ((4 / 3) * g3Sq) / (3 * pi2)
  w[1]![8] = ((4 / 9) * gySq) / (3 * pi2)
  w[2]![6] = ((4 / 3) * g3Sq) / (3 * pi2)
  w[2]![8] = ((1 / 9) * gySq) / (3 * pi2)
  w[3]![7] = ((3 / 4) * g2Sq) / (3 * pi2)
  w[3]![8] = ((1 / 4) * gySq) / (3 * pi2)
  w[4]![8] = gySq / (3 * pi2)

  // 2. Complex scalar Higgs -> gauge boson: C_2(R_H) g_A^2 / (4 pi^2)
  w[5]![7] = ((3 / 4) * g2Sq) / (4 * pi2)
  w[5]![8] = ((1 / 4) * gySq) / (4 * pi2)

  // 3. Gauge boson -> Weyl fermions (N_g = 3, N_c = 3)
  w[6]![0] = (3 * g3Sq) / (12 * pi2)
  w[6]![1] = (1.5 * g3Sq) / (12 * pi2)
  w[6]![2] = (1.5 * g3Sq) / (12 * pi2)

  w[7]![0] = (4.5 * g2Sq) / (12 * pi2)
  w[7]![3] = (1.5 * g2Sq) / (12 * pi2)

  w[8]![0] = (0.5 * gySq) / (12 * pi2)
  w[8]![1] = (4 * gySq) / (12 * pi2)
  w[8]![2] = gySq / (12 * pi2)
  w[8]![3] = (1.5 * gySq) / (12 * pi2)
  w[8]![4] = (3 * gySq) / (12 * pi2)

  // 4. Gauge boson -> Complex scalar Higgs
  w[7]![5] = (0.5 * g2Sq) / (24 * pi2)
  w[8]![5] = (0.5 * gySq) / (24 * pi2)

  // 5. Top Yukawa y_t coupling ONLY (Q, u) <-> H (zero direct q-l or q-B Yukawa entries)
  w[5]![0] = (3 * ytSq) / (16 * pi2)
  w[5]![1] = (3 * ytSq) / (16 * pi2)
  w[0]![5] = ytSq / (3 * 24 * pi2)
  w[0]![1] = ytSq / (3 * 48 * pi2)
  w[1]![5] = (2 * ytSq) / (3 * 24 * pi2)
  w[1]![0] = (2 * ytSq) / (3 * 48 * pi2)

  const m: number[][] = Array.from({ length: 9 }, () => new Array<number>(9).fill(0))
  for (let i = 0; i < 9; i += 1) {
    let diag = 0
    for (let j = 0; j < 9; j += 1) {
      if (i !== j) {
        m[i]![j] = -signFlip * w[i]![j]!
        diag += signFlip * w[i]![j]!
      }
    }
    m[i]![i] = diag
  }
  return [
    toVec9(m[0]!),
    toVec9(m[1]!),
    toVec9(m[2]!),
    toVec9(m[3]!),
    toVec9(m[4]!),
    toVec9(m[5]!),
    toVec9(m[6]!),
    toVec9(m[7]!),
    toVec9(m[8]!),
  ]
}

export function mat9Vec(m: Mat9, v: Vec9): Vec9 {
  const out = new Array<number>(9).fill(0)
  for (let i = 0; i < 9; i += 1) {
    let acc = 0
    for (let j = 0; j < 9; j += 1) {
      acc += m[i]![j]! * v[j]!
    }
    out[i] = acc
  }
  return toVec9(out)
}

export function detailedBalanceMaxErr9(m: Mat9): number {
  let err = 0
  for (let i = 0; i < 9; i += 1) {
    for (let j = i + 1; j < 9; j += 1) {
      const lhs = SM9_PI_WEIGHTS[i]! * -m[i]![j]!
      const rhs = SM9_PI_WEIGHTS[j]! * -m[j]![i]!
      err = Math.max(err, Math.abs(lhs - rhs))
    }
  }
  return err
}

export function gammaLvEigenvalues9(m: Mat9): Vec9 {
  const sq = SM9_PI_WEIGHTS.map((p) => Math.sqrt(p))
  const s: number[][] = Array.from({ length: 9 }, (_, i) =>
    Array.from({ length: 9 }, (_, j) => (sq[i]! * m[i]![j]!) / sq[j]!),
  )
  const { values } = jacobiSymEigen(s)
  return toVec9(values)
}

interface RgState {
  readonly c: SmCouplings
  readonly dcQed: number
  readonly dcQedRep: number
  readonly dcQcd: number
  readonly dcQcdRep: number
  readonly smC: Vec9
  readonly smCRep: Vec9
}

function rgRhs(s: RgState, signFactor: number): RgState {
  const dc = smBeta(s.c)
  const gq = signFactor * gammaQed(s.c)
  const gc = signFactor * gammaQcd(s.c)
  const m = gammaLvMatrix9(s.c, signFactor)
  const dsm = mat9Vec(m, s.smC)
  const dsmR = mat9Vec(m, s.smCRep)
  return {
    c: dc,
    dcQed: gq * s.dcQed,
    dcQedRep: -gq * s.dcQedRep,
    dcQcd: gc * s.dcQcd,
    dcQcdRep: -gc * s.dcQcdRep,
    smC: dsm,
    smCRep: toVec9(dsmR.map((x) => -x)),
  }
}

function rgAddScaled(a: RgState, b: RgState, h: number): RgState {
  return {
    c: addCouplings(a.c, b.c, h),
    dcQed: a.dcQed + h * b.dcQed,
    dcQedRep: a.dcQedRep + h * b.dcQedRep,
    dcQcd: a.dcQcd + h * b.dcQcd,
    dcQcdRep: a.dcQcdRep + h * b.dcQcdRep,
    smC: toVec9(a.smC.map((x, i) => x + h * b.smC[i]!)),
    smCRep: toVec9(a.smCRep.map((x, i) => x + h * b.smCRep[i]!)),
  }
}

function integrateRgDownward(
  cPl: SmCouplings,
  tIr: number,
  steps: number,
  signFactor = 1,
): RgState {
  const h = tIr / steps
  let s: RgState = {
    c: cPl,
    dcQed: 1,
    dcQedRep: 1,
    dcQcd: 1,
    dcQcdRep: 1,
    smC: SM9_INIT_C0,
    smCRep: SM9_INIT_C0,
  }
  for (let step = 0; step < steps; step += 1) {
    const k1 = rgRhs(s, signFactor)
    const k2 = rgRhs(rgAddScaled(s, k1, 0.5 * h), signFactor)
    const k3 = rgRhs(rgAddScaled(s, k2, 0.5 * h), signFactor)
    const k4 = rgRhs(rgAddScaled(s, k3, h), signFactor)
    s = {
      c: {
        g1: s.c.g1 + (h / 6) * (k1.c.g1 + 2 * k2.c.g1 + 2 * k3.c.g1 + k4.c.g1),
        g2: s.c.g2 + (h / 6) * (k1.c.g2 + 2 * k2.c.g2 + 2 * k3.c.g2 + k4.c.g2),
        g3: s.c.g3 + (h / 6) * (k1.c.g3 + 2 * k2.c.g3 + 2 * k3.c.g3 + k4.c.g3),
        yt: s.c.yt + (h / 6) * (k1.c.yt + 2 * k2.c.yt + 2 * k3.c.yt + k4.c.yt),
      },
      dcQed: s.dcQed + (h / 6) * (k1.dcQed + 2 * k2.dcQed + 2 * k3.dcQed + k4.dcQed),
      dcQedRep:
        s.dcQedRep + (h / 6) * (k1.dcQedRep + 2 * k2.dcQedRep + 2 * k3.dcQedRep + k4.dcQedRep),
      dcQcd: s.dcQcd + (h / 6) * (k1.dcQcd + 2 * k2.dcQcd + 2 * k3.dcQcd + k4.dcQcd),
      dcQcdRep:
        s.dcQcdRep + (h / 6) * (k1.dcQcdRep + 2 * k2.dcQcdRep + 2 * k3.dcQcdRep + k4.dcQcdRep),
      smC: toVec9(
        s.smC.map((x, i) => x + (h / 6) * (k1.smC[i]! + 2 * k2.smC[i]! + 2 * k3.smC[i]! + k4.smC[i]!)),
      ),
      smCRep: toVec9(
        s.smCRep.map(
          (x, i) =>
            x + (h / 6) * (k1.smCRep[i]! + 2 * k2.smCRep[i]! + 2 * k3.smCRep[i]! + k4.smCRep[i]!),
        ),
      ),
    }
  }
  return s
}

function diffL2Norm9(v: Vec9): number {
  const mean = v.reduce((a, b) => a + b, 0) / 9
  return Math.sqrt(v.reduce((acc, x) => acc + (x - mean) ** 2, 0))
}

function diffPiNorm9(v: Vec9): number {
  const wSum = SM9_PI_WEIGHTS.reduce((a, b) => a + b, 0)
  const mean = v.reduce((acc, x, i) => acc + SM9_PI_WEIGHTS[i]! * x, 0) / wSum
  return Math.sqrt(v.reduce((acc, x, i) => acc + SM9_PI_WEIGHTS[i]! * (x - mean) ** 2, 0))
}

export interface LivePart1Summary {
  readonly tIr: number
  readonly rk4Steps: number
  readonly cMz: SmCouplings
  readonly cPl: SmCouplings
  readonly rk4StepHalvingMaxErr: number
  readonly wardShiftNullMaxErr: number
  readonly detailedBalanceMaxErr: number
  readonly qedGammaMz: number
  readonly qedGammaMpl: number
  readonly qedIrRatio: number
  readonly qedRepulsiveRatio: number
  readonly qcdGammaMz: number
  readonly qcdGammaMpl: number
  readonly qcdIrRatio: number
  readonly qcdRepulsiveRatio: number
  readonly smEigsMz: Vec9
  readonly smEigsMpl: Vec9
  readonly smIrCqCg: number
  readonly smIrCeCb: number
  readonly smIrCgCb: number
  readonly smIrChCq: number
  readonly smIrL2Ratio: number
  readonly smIrPiNormRatio: number
  readonly smRepCqCg: number
  readonly smRepCeCb: number
  readonly smRepCgCb: number
  readonly smRepChCq: number
  readonly smRepL2Ratio: number
  readonly smRepPiNormRatio: number
  readonly uvResidualNeededForCrab: number
}

export function runLivePart1Audit(signFactor = 1): LivePart1Summary {
  const tIr = Math.log(M_Z_GEV / M_PL_GEV)
  const rk4Steps = 2000
  const cMz = smCouplingsAtMz()
  let cPl = cMz
  const hUp = -tIr / rk4Steps
  for (let i = 0; i < rk4Steps; i += 1) {
    cPl = rk4StepCouplings(cPl, hUp)
  }

  const s1 = integrateRgDownward(cPl, tIr, rk4Steps, signFactor)
  const s2 = integrateRgDownward(cPl, tIr, rk4Steps * 2, signFactor)

  let stepErr = Math.abs(s1.dcQed - s2.dcQed)
  stepErr = Math.max(stepErr, Math.abs(s1.dcQcd - s2.dcQcd))
  stepErr = Math.max(stepErr, Math.abs(s1.dcQedRep - s2.dcQedRep))
  stepErr = Math.max(stepErr, Math.abs(s1.dcQcdRep - s2.dcQcdRep))
  stepErr = Math.max(stepErr, Math.abs(s1.c.g3 - cMz.g3))
  for (let i = 0; i < 9; i += 1) {
    stepErr = Math.max(stepErr, Math.abs(s1.smC[i]! - s2.smC[i]!))
  }

  const mMz = gammaLvMatrix9(cMz, signFactor)
  const mPl = gammaLvMatrix9(cPl, signFactor)
  const ones: Vec9 = [1, 1, 1, 1, 1, 1, 1, 1, 1]
  const shiftMz = mat9Vec(mMz, ones)
  const shiftPl = mat9Vec(mPl, ones)
  let wardErr = 0
  for (let i = 0; i < 9; i += 1) {
    wardErr = Math.max(wardErr, Math.abs(shiftMz[i]!), Math.abs(shiftPl[i]!))
  }
  const dbErr = Math.max(detailedBalanceMaxErr9(mMz), detailedBalanceMaxErr9(mPl))

  const c0 = SM9_INIT_C0
  const norm0 = diffL2Norm9(c0)
  const piNorm0 = diffPiNorm9(c0)

  const smIrCqCg = Math.abs(s1.smC[0] - s1.smC[6]) / Math.abs(c0[0] - c0[6])
  const smIrCeCb = Math.abs(s1.smC[4] - s1.smC[8]) / Math.abs(c0[4] - c0[8])
  const smIrCgCb = Math.abs(s1.smC[6] - s1.smC[8]) / Math.abs(c0[6] - c0[8])
  const smIrChCq = Math.abs(s1.smC[5] - s1.smC[0]) / Math.abs(c0[5] - c0[0])
  const smIrL2Ratio = diffL2Norm9(s1.smC) / norm0
  const smIrPiNormRatio = diffPiNorm9(s1.smC) / piNorm0

  const smRepCqCg = Math.abs(s1.smCRep[0] - s1.smCRep[6]) / Math.abs(c0[0] - c0[6])
  const smRepCeCb = Math.abs(s1.smCRep[4] - s1.smCRep[8]) / Math.abs(c0[4] - c0[8])
  const smRepCgCb = Math.abs(s1.smCRep[6] - s1.smCRep[8]) / Math.abs(c0[6] - c0[8])
  const smRepChCq = Math.abs(s1.smCRep[5] - s1.smCRep[0]) / Math.abs(c0[5] - c0[0])
  const smRepL2Ratio = diffL2Norm9(s1.smCRep) / norm0
  const smRepPiNormRatio = diffPiNorm9(s1.smCRep) / piNorm0

  const slowest = Math.max(Math.abs(s1.dcQed), smIrPiNormRatio, smIrL2Ratio)
  return {
    tIr,
    rk4Steps,
    cMz,
    cPl,
    rk4StepHalvingMaxErr: stepErr,
    wardShiftNullMaxErr: wardErr,
    detailedBalanceMaxErr: dbErr,
    qedGammaMz: signFactor * gammaQed(cMz),
    qedGammaMpl: signFactor * gammaQed(cPl),
    qedIrRatio: Math.abs(s1.dcQed),
    qedRepulsiveRatio: Math.abs(s1.dcQedRep),
    qcdGammaMz: signFactor * gammaQcd(cMz),
    qcdGammaMpl: signFactor * gammaQcd(cPl),
    qcdIrRatio: Math.abs(s1.dcQcd),
    qcdRepulsiveRatio: Math.abs(s1.dcQcdRep),
    smEigsMz: gammaLvEigenvalues9(mMz),
    smEigsMpl: gammaLvEigenvalues9(mPl),
    smIrCqCg,
    smIrCeCb,
    smIrCgCb,
    smIrChCq,
    smIrL2Ratio,
    smIrPiNormRatio,
    smRepCqCg,
    smRepCeCb,
    smRepCgCb,
    smRepChCq,
    smRepL2Ratio,
    smRepPiNormRatio,
    uvResidualNeededForCrab: CRAB_NEBULA_BOUND / slowest,
  }
}

// =================================================================================================
// PART 2A: SELF-SYNCHRONIZING LOCAL A4 CLOCKS ON D4 + H_ISO24 BALLISTIC EVALUATOR
// =================================================================================================

type Mat4I = readonly [
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
  readonly [number, number, number, number],
]

const FRAME_AXES_12_INT2: readonly (readonly [number, number, number, number])[] = [
  [2, 0, 0, 0],
  [0, 2, 0, 0],
  [0, 0, 2, 0],
  [0, 0, 0, 2],
  [1, 1, 1, 1],
  [1, -1, 1, -1],
  [1, 1, -1, -1],
  [1, -1, -1, 1],
  [1, 1, 1, -1],
  [1, -1, 1, 1],
  [1, 1, -1, 1],
  [1, -1, -1, -1],
]

function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const roots: [number, number, number, number][] = []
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

function hurwitzLeftInt2(u: readonly [number, number, number, number]): Mat4I {
  const [a, b, c, d] = u
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

function mat4iNeg(a: Mat4I): Mat4I {
  return [
    [-a[0][0], -a[0][1], -a[0][2], -a[0][3]],
    [-a[1][0], -a[1][1], -a[1][2], -a[1][3]],
    [-a[2][0], -a[2][1], -a[2][2], -a[2][3]],
    [-a[3][0], -a[3][1], -a[3][2], -a[3][3]],
  ]
}

function mat4iTrans(a: Mat4I): Mat4I {
  return [
    [a[0][0], a[1][0], a[2][0], a[3][0]],
    [a[0][1], a[1][1], a[2][1], a[3][1]],
    [a[0][2], a[1][2], a[2][2], a[3][2]],
    [a[0][3], a[1][3], a[2][3], a[3][3]],
  ]
}

function mat4iMulHalf(a: Mat4I, b: Mat4I): Mat4I {
  const rows: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    const row: [number, number, number, number] = [0, 0, 0, 0]
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += a[i]![k]! * b[k]![j]!
      }
      row[j] = s / 2
    }
    rows.push(row)
  }
  return [rows[0]!, rows[1]!, rows[2]!, rows[3]!]
}

function buildIso24StepPerms(
  roots: readonly (readonly [number, number, number, number])[],
): readonly (readonly number[])[] {
  const iso24: Mat4I[] = []
  for (let f = 0; f < 12; f += 1) {
    iso24.push(hurwitzLeftInt2(FRAME_AXES_12_INT2[f]!))
  }
  for (let f = 0; f < 12; f += 1) {
    const m = hurwitzLeftInt2(FRAME_AXES_12_INT2[f]!)
    iso24.push(f >= 1 && f <= 3 ? mat4iNeg(m) : m)
  }
  return iso24.map((h, t) => {
    const twist = mat4iMulHalf(iso24[(t + 1) % 24]!, mat4iTrans(h))
    return roots.map((r) => {
      const w0 = (twist[0][0] * r[0] + twist[0][1] * r[1] + twist[0][2] * r[2] + twist[0][3] * r[3]) / 2
      const w1 = (twist[1][0] * r[0] + twist[1][1] * r[1] + twist[1][2] * r[2] + twist[1][3] * r[3]) / 2
      const w2 = (twist[2][0] * r[0] + twist[2][1] * r[1] + twist[2][2] * r[2] + twist[2][3] * r[3]) / 2
      const w3 = (twist[3][0] * r[0] + twist[3][1] * r[1] + twist[3][2] * r[2] + twist[3][3] * r[3]) / 2
      const idx = roots.findIndex((o) => o[0] === w0 && o[1] === w1 && o[2] === w2 && o[3] === w3)
      if (idx < 0) throw new Error('Twist did not preserve D_4 roots')
      return idx
    })
  })
}

function modPos(x: number, m: number): number {
  return ((x % m) + m) % m
}

function evalHIso24Drift(
  roots: readonly (readonly [number, number, number, number])[],
  stepPerms: readonly (readonly number[])[],
  phiAt: (x0: number, x1: number) => number,
): { readonly driftRatio: number; readonly maxDeflectDeg: number } {
  const syncDisp = 40 * SQRT2
  let sumRatio = 0
  let maxDeflectDeg = 0
  const phi0 = modPos(phiAt(0, 0), 24)

  for (let s0 = 0; s0 < 24; s0 += 1) {
    let x0 = 0
    let x1 = 0
    let x2 = 0
    let x3 = 0
    let slot = s0
    for (let beat = 0; beat < 96; beat += 1) {
      const r = roots[slot]!
      x0 += r[0]
      x1 += r[1]
      x2 += r[2]
      x3 += r[3]
      const phi = modPos(phiAt(x0, x1), 24)
      slot = stepPerms[(beat + phi) % 24]![slot]!
    }
    const norm = Math.hypot(x0, x1, x2, x3)
    sumRatio += norm / syncDisp

    if (norm > 1e-12) {
      let rx0 = 0
      let rx1 = 0
      let rx2 = 0
      let rx3 = 0
      let rslot = s0
      for (let beat = 0; beat < 96; beat += 1) {
        const r = roots[rslot]!
        rx0 += r[0]
        rx1 += r[1]
        rx2 += r[2]
        rx3 += r[3]
        rslot = stepPerms[(beat + phi0) % 24]![rslot]!
      }
      const rNorm = Math.hypot(rx0, rx1, rx2, rx3)
      const dot = x0 * rx0 + x1 * rx1 + x2 * rx2 + x3 * rx3
      const cosAng = Math.max(-1, Math.min(1, dot / (norm * rNorm)))
      const deg = (Math.acos(cosAng) * 180) / PI
      if (deg > maxDeflectDeg) maxDeflectDeg = deg
    }
  }
  return { driftRatio: sumRatio / 24, maxDeflectDeg }
}

export function kuramotoOrderParam(theta: readonly number[]): number {
  let cx = 0
  let sy = 0
  for (const th of theta) {
    cx += Math.cos(th)
    sy += Math.sin(th)
  }
  return Math.hypot(cx, sy) / theta.length
}

function buildD4OpenPatchEdges(lx: number, ly: number): number[][] {
  const adj: number[][] = Array.from({ length: lx * ly }, () => [])
  const dirs: readonly (readonly [number, number])[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, -1],
    [-1, 1],
  ]
  for (let j = 0; j < ly; j += 1) {
    for (let i = 0; i < lx; i += 1) {
      const u = j * lx + i
      for (const [di, dj] of dirs) {
        const ni = i + di
        const nj = j + dj
        if (ni >= 0 && ni < lx && nj >= 0 && nj < ly) {
          adj[u]!.push(nj * lx + ni)
        }
      }
    }
  }
  return adj
}

function kuramotoPotential(theta: readonly number[], adj: readonly (readonly number[])[], k: number): number {
  let sum = 0
  for (let u = 0; u < adj.length; u += 1) {
    const tu = theta[u]!
    for (const v of adj[u]!) {
      sum += 1 - Math.cos(tu - theta[v]!)
    }
  }
  return 0.5 * k * sum
}

function kuramotoRhs(
  theta: readonly number[],
  omega: readonly number[],
  adj: readonly (readonly number[])[],
  k: number,
): number[] {
  const n = theta.length
  const out = new Array<number>(n)
  for (let u = 0; u < n; u += 1) {
    const tu = theta[u]!
    let force = 0
    for (const v of adj[u]!) {
      force += Math.sin(theta[v]! - tu)
    }
    out[u] = omega[u]! + k * force
  }
  return out
}

function quantizeZ24(theta: readonly number[]): number[] {
  let cx = 0
  let sy = 0
  for (const th of theta) {
    cx += Math.cos(th)
    sy += Math.sin(th)
  }
  const r = Math.hypot(cx, sy) / theta.length
  if (r > 0.1) {
    const meanTh = Math.atan2(sy, cx)
    const refTick = Math.round((meanTh * 24) / (2 * PI))
    return theta.map((th) => {
      let diff = (th - meanTh) % (2 * PI)
      if (diff > PI) diff -= 2 * PI
      else if (diff < -PI) diff += 2 * PI
      const relTick = Math.round((diff * 24) / (2 * PI))
      return modPos(refTick + relTick, 24)
    })
  }
  return theta.map((th) => modPos(Math.round((th * 24) / (2 * PI)), 24))
}

export interface LiveSyncPatchSummary {
  readonly label: string
  readonly nDocks: number
  readonly rSyncInitial: number
  readonly rSyncUncoupledFinal: number
  readonly rSyncCoupledFinal: number
  readonly vPotInitial: number
  readonly vPotFinal: number
  readonly energyBalanceMaxErr: number
  readonly vMonotoneNonincreasing: boolean
  readonly hIso24UncoupledDriftRatio: number
  readonly hIso24UncoupledDeflectionDeg: number
  readonly hIso24CoupledDriftRatio: number
  readonly hIso24CoupledDeflectionDeg: number
}

export function simulateLiveSyncPatch(
  label: string,
  lx: number,
  ly: number,
  couplingK: number,
  steps: number,
  dt: number,
  bijectiveTask2Map: boolean,
): LiveSyncPatchSummary {
  const roots = buildD4Roots()
  const stepPerms = buildIso24StepPerms(roots)
  const n = lx * ly
  const adj = buildD4OpenPatchEdges(lx, ly)
  const theta0 = new Array<number>(n)
  for (let j = 0; j < ly; j += 1) {
    for (let i = 0; i < lx; i += 1) {
      theta0[j * lx + i] = (2 * PI * ((i + 6 * j) % 24)) / 24
    }
  }
  const omega = new Array<number>(n).fill(0)
  const rSyncInitial = kuramotoOrderParam(theta0)
  const vPotInitial = kuramotoPotential(theta0, adj, couplingK)
  const phiUncoupled = quantizeZ24(theta0)

  const theta = [...theta0]
  let eBulk = 0
  let vPrev = vPotInitial
  let vMonotone = true
  let maxEbalErr = 0

  for (let s = 0; s < steps; s += 1) {
    const k1 = kuramotoRhs(theta, omega, adj, couplingK)
    const d1 = k1.reduce((acc, v) => acc + v * v, 0)
    const th2 = theta.map((a, u) => a + 0.5 * dt * k1[u]!)
    const k2 = kuramotoRhs(th2, omega, adj, couplingK)
    const d2 = k2.reduce((acc, v) => acc + v * v, 0)
    const th3 = theta.map((a, u) => a + 0.5 * dt * k2[u]!)
    const k3 = kuramotoRhs(th3, omega, adj, couplingK)
    const d3 = k3.reduce((acc, v) => acc + v * v, 0)
    const th4 = theta.map((a, u) => a + dt * k3[u]!)
    const k4 = kuramotoRhs(th4, omega, adj, couplingK)
    const d4 = k4.reduce((acc, v) => acc + v * v, 0)

    for (let u = 0; u < n; u += 1) {
      theta[u] = theta[u]! + (dt / 6) * (k1[u]! + 2 * k2[u]! + 2 * k3[u]! + k4[u]!)
    }
    eBulk += (dt / 6) * (d1 + 2 * d2 + 2 * d3 + d4)
    const vCur = kuramotoPotential(theta, adj, couplingK)
    if (vCur > vPrev + 1e-12) vMonotone = false
    vPrev = vCur
    const balErr = Math.abs(vCur + eBulk - vPotInitial)
    if (balErr > maxEbalErr) maxEbalErr = balErr
  }

  const rSyncCoupledFinal = kuramotoOrderParam(theta)
  const vPotFinal = kuramotoPotential(theta, adj, couplingK)
  const phiCoupled = quantizeZ24(theta)

  const lookup = (table: readonly number[], x0: number, x1: number): number => {
    const m = modPos(x0 + 2 * x1, 24)
    if (bijectiveTask2Map) {
      const i = m % 6
      const j = Math.floor(m / 6)
      return table[j * 6 + i]!
    }
    const i = m % lx
    const j = Math.floor(m / lx) % ly
    return table[j * lx + i]!
  }

  const unc = evalHIso24Drift(roots, stepPerms, (x0, x1) => lookup(phiUncoupled, x0, x1))
  const cpl = evalHIso24Drift(roots, stepPerms, (x0, x1) => lookup(phiCoupled, x0, x1))

  return {
    label,
    nDocks: n,
    rSyncInitial,
    rSyncUncoupledFinal: rSyncInitial,
    rSyncCoupledFinal,
    vPotInitial,
    vPotFinal,
    energyBalanceMaxErr: maxEbalErr,
    vMonotoneNonincreasing: vMonotone,
    hIso24UncoupledDriftRatio: unc.driftRatio,
    hIso24UncoupledDeflectionDeg: unc.maxDeflectDeg,
    hIso24CoupledDriftRatio: cpl.driftRatio,
    hIso24CoupledDeflectionDeg: cpl.maxDeflectDeg,
  }
}

// =================================================================================================
// EXACT 1D & 3D MIXED-RADIX FFT (L = 12, 16, 24)
// =================================================================================================

function fft1dRadix2(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  let j = 0
  for (let i = 1; i < n; i += 1) {
    let bit = n >> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>= 1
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
  const sign = inverse ? 1 : -1
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * PI) / len
    const wlenRe = Math.cos(ang)
    const wlenIm = Math.sin(ang)
    const half = len >> 1
    for (let i = 0; i < n; i += len) {
      let wRe = 1
      let wIm = 0
      for (let k = 0; k < half; k += 1) {
        const uRe = re[i + k]!
        const uIm = im[i + k]!
        const vr = re[i + k + half]!
        const vi = im[i + k + half]!
        const vRe = vr * wRe - vi * wIm
        const vIm = vr * wIm + vi * wRe
        re[i + k] = uRe + vRe
        im[i + k] = uIm + vIm
        re[i + k + half] = uRe - vRe
        im[i + k + half] = uIm - vIm
        const nwRe = wRe * wlenRe - wIm * wlenIm
        wIm = wRe * wlenIm + wIm * wlenRe
        wRe = nwRe
      }
    }
  }
  if (inverse) {
    const invN = 1 / n
    for (let i = 0; i < n; i += 1) {
      re[i] = re[i]! * invN
      im[i] = im[i]! * invN
    }
  }
}

export function fft1d(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  if ((n & (n - 1)) === 0) {
    fft1dRadix2(re, im, inverse)
    return
  }
  const m = n / 3
  const r0 = new Float64Array(m)
  const i0 = new Float64Array(m)
  const r1 = new Float64Array(m)
  const i1 = new Float64Array(m)
  const r2 = new Float64Array(m)
  const i2 = new Float64Array(m)
  for (let r = 0; r < m; r += 1) {
    r0[r] = re[3 * r]!
    i0[r] = im[3 * r]!
    r1[r] = re[3 * r + 1]!
    i1[r] = im[3 * r + 1]!
    r2[r] = re[3 * r + 2]!
    i2[r] = im[3 * r + 2]!
  }
  fft1dRadix2(r0, i0, inverse)
  fft1dRadix2(r1, i1, inverse)
  fft1dRadix2(r2, i2, inverse)

  const sign = inverse ? 1 : -1
  const w3Re = -0.5
  const w3Im = sign * (SQRT3 / 2)
  const w32Re = -0.5
  const w32Im = -sign * (SQRT3 / 2)
  const sc = inverse ? 1 / 3 : 1

  for (let k = 0; k < m; k += 1) {
    const ang = (sign * 2 * PI * k) / n
    const tw1Re = Math.cos(ang)
    const tw1Im = Math.sin(ang)
    const tw2Re = tw1Re * tw1Re - tw1Im * tw1Im
    const tw2Im = 2 * tw1Re * tw1Im

    const x0Re = r0[k]!
    const x0Im = i0[k]!
    const x1Re = r1[k]! * tw1Re - i1[k]! * tw1Im
    const x1Im = r1[k]! * tw1Im + i1[k]! * tw1Re
    const x2Re = r2[k]! * tw2Re - i2[k]! * tw2Im
    const x2Im = r2[k]! * tw2Im + i2[k]! * tw2Re

    re[k] = (x0Re + x1Re + x2Re) * sc
    im[k] = (x0Im + x1Im + x2Im) * sc

    const x1wRe = x1Re * w3Re - x1Im * w3Im
    const x1wIm = x1Re * w3Im + x1Im * w3Re
    const x2w2Re = x2Re * w32Re - x2Im * w32Im
    const x2w2Im = x2Re * w32Im + x2Im * w32Re
    re[k + m] = (x0Re + x1wRe + x2w2Re) * sc
    im[k + m] = (x0Im + x1wIm + x2w2Im) * sc

    const x1w2Re = x1Re * w32Re - x1Im * w32Im
    const x1w2Im = x1Re * w32Im + x1Im * w32Re
    const x2wRe = x2Re * w3Re - x2Im * w3Im
    const x2wIm = x2Re * w3Im + x2Im * w3Re
    re[k + 2 * m] = (x0Re + x1w2Re + x2wRe) * sc
    im[k + 2 * m] = (x0Im + x1w2Im + x2wIm) * sc
  }
}

export function fft3d(re: Float64Array, im: Float64Array, l: number, inverse: boolean): void {
  const lineRe = new Float64Array(l)
  const lineIm = new Float64Array(l)
  for (let z = 0; z < l; z += 1) {
    for (let y = 0; y < l; y += 1) {
      const base = (z * l + y) * l
      for (let x = 0; x < l; x += 1) {
        lineRe[x] = re[base + x]!
        lineIm[x] = im[base + x]!
      }
      fft1d(lineRe, lineIm, inverse)
      for (let x = 0; x < l; x += 1) {
        re[base + x] = lineRe[x]!
        im[base + x] = lineIm[x]!
      }
    }
  }
  for (let z = 0; z < l; z += 1) {
    for (let x = 0; x < l; x += 1) {
      for (let y = 0; y < l; y += 1) {
        const idx = (z * l + y) * l + x
        lineRe[y] = re[idx]!
        lineIm[y] = im[idx]!
      }
      fft1d(lineRe, lineIm, inverse)
      for (let y = 0; y < l; y += 1) {
        const idx = (z * l + y) * l + x
        re[idx] = lineRe[y]!
        im[idx] = lineIm[y]!
      }
    }
  }
  for (let y = 0; y < l; y += 1) {
    for (let x = 0; x < l; x += 1) {
      for (let z = 0; z < l; z += 1) {
        const idx = (z * l + y) * l + x
        lineRe[z] = re[idx]!
        lineIm[z] = im[idx]!
      }
      fft1d(lineRe, lineIm, inverse)
      for (let z = 0; z < l; z += 1) {
        const idx = (z * l + y) * l + x
        re[idx] = lineRe[z]!
        im[idx] = lineIm[z]!
      }
    }
  }
}

// =================================================================================================
// PART 2B: OFF-AXIS IRRATIONAL-VELOCITY MOVING BOUND STATES (D4 SYMANZIK VS CUBIC Z3)
// =================================================================================================

export function khatSqZ3(kx: number, ky: number, kz: number): number {
  return 2 * (1 - Math.cos(kx)) + 2 * (1 - Math.cos(ky)) + 2 * (1 - Math.cos(kz))
}

export function khatSqD4Sym(kx: number, ky: number, kz: number): number {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  const s1 = 2 * (3 - cx - cy - cz)
  const s2 = 4 * (3 - cx * cy - cy * cz - cz * cx)
  const d4 = s1 / 3 + s2 / 6
  return d4 + (d4 * d4) / 12
}

export interface LiveBoundStateMetrics {
  readonly lPar: number
  readonly lPerp: number
  readonly deltaE: number
  readonly vgSpeed: number
  readonly vgDeflectionDeg: number
}

export function solveMovingBoundStateLive(
  l: number,
  mass: number,
  kBind: number,
  v: number,
  useD4: boolean,
): LiveBoundStateMetrics {
  const n3 = l * l * l
  const invS6 = 1 / SQRT6
  const invS3 = 1 / SQRT3
  const nHat: readonly [number, number, number] = [invS6, SQRT2 * invS6, SQRT3 * invS6]
  const eP1: readonly [number, number, number] = [-SQRT2 * invS3, invS3, 0]
  const eP2: readonly [number, number, number] = [-invS6, -SQRT2 * invS6, SQRT3 * invS6]

  const gamma = 1 / Math.sqrt(1 - v * v)
  const p0: [number, number, number] = [
    gamma * mass * v * nHat[0],
    gamma * mass * v * nHat[1],
    gamma * mass * v * nHat[2],
  ]

  const eLat = (px: number, py: number, pz: number): number =>
    Math.sqrt(mass * mass + (useD4 ? khatSqD4Sym(px, py, pz) : khatSqZ3(px, py, pz)))
  const e0 = eLat(p0[0], p0[1], p0[2])

  // Exact analytic group velocity
  let gkx: number
  let gky: number
  let gkz: number
  if (useD4) {
    const cx = Math.cos(p0[0])
    const cy = Math.cos(p0[1])
    const cz = Math.cos(p0[2])
    const sx = Math.sin(p0[0])
    const sy = Math.sin(p0[1])
    const sz = Math.sin(p0[2])
    const s1 = 2 * (3 - cx - cy - cz)
    const s2 = 4 * (3 - cx * cy - cy * cz - cz * cx)
    const d4 = s1 / 3 + s2 / 6
    const fac = 1 + d4 / 6
    gkx = fac * ((2 / 3) * sx + (2 / 3) * sx * (cy + cz))
    gky = fac * ((2 / 3) * sy + (2 / 3) * sy * (cx + cz))
    gkz = fac * ((2 / 3) * sz + (2 / 3) * sz * (cx + cy))
  } else {
    gkx = 2 * Math.sin(p0[0])
    gky = 2 * Math.sin(p0[1])
    gkz = 2 * Math.sin(p0[2])
  }
  const vgx = gkx / (2 * e0)
  const vgy = gky / (2 * e0)
  const vgz = gkz / (2 * e0)
  const vgSpeed = Math.hypot(vgx, vgy, vgz)
  let vgDeflectionDeg = 0
  if (v > 1e-12 && vgSpeed > 1e-12) {
    const dot = vgx * nHat[0] + vgy * nHat[1] + vgz * nHat[2]
    vgDeflectionDeg = (Math.acos(Math.max(-1, Math.min(1, dot / vgSpeed))) * 180) / PI
  }

  // Exact lattice dispersion Hessian H_{ab}(p0) = d^2 E_lat / (dp_a dp_b)
  const hFd = 1e-4
  const hess: [number, number, number][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  for (let a = 0; a < 3; a += 1) {
    const pp: [number, number, number] = [p0[0], p0[1], p0[2]]
    const pm: [number, number, number] = [p0[0], p0[1], p0[2]]
    pp[a] = pp[a]! + hFd
    pm[a] = pm[a]! - hFd
    hess[a]![a] = (eLat(pp[0], pp[1], pp[2]) - 2 * e0 + eLat(pm[0], pm[1], pm[2])) / (hFd * hFd)
    for (let b = a + 1; b < 3; b += 1) {
      const ppp: [number, number, number] = [p0[0], p0[1], p0[2]]
      const ppm: [number, number, number] = [p0[0], p0[1], p0[2]]
      const pmp: [number, number, number] = [p0[0], p0[1], p0[2]]
      const pmm: [number, number, number] = [p0[0], p0[1], p0[2]]
      ppp[a] = ppp[a]! + hFd
      ppp[b] = ppp[b]! + hFd
      ppm[a] = ppm[a]! + hFd
      ppm[b] = ppm[b]! - hFd
      pmp[a] = pmp[a]! - hFd
      pmp[b] = pmp[b]! + hFd
      pmm[a] = pmm[a]! - hFd
      pmm[b] = pmm[b]! - hFd
      const val =
        (eLat(ppp[0], ppp[1], ppp[2]) -
          eLat(ppm[0], ppm[1], ppm[2]) -
          eLat(pmp[0], pmp[1], pmp[2]) +
          eLat(pmm[0], pmm[1], pmm[2])) /
        (4 * hFd * hFd)
      hess[a]![b] = val
      hess[b]![a] = val
    }
  }

  const tGrid = new Float64Array(n3)
  const vGrid = new Float64Array(n3)
  const rParGrid = new Float64Array(n3)
  const rPerpSqGrid = new Float64Array(n3)
  const halfL = l / 2

  for (let z = 0; z < l; z += 1) {
    const kz = (2 * PI * (z < halfL ? z : z - l)) / l
    const rz = z < halfL ? z : z - l
    for (let y = 0; y < l; y += 1) {
      const ky = (2 * PI * (y < halfL ? y : y - l)) / l
      const ry = y < halfL ? y : y - l
      for (let x = 0; x < l; x += 1) {
        const kx = (2 * PI * (x < halfL ? x : x - l)) / l
        const rx = x < halfL ? x : x - l
        const idx = (z * l + y) * l + x
        const q0 = kx
        const q1 = ky
        const q2 = kz
        const quad =
          q0 * (hess[0]![0]! * q0 + hess[0]![1]! * q1 + hess[0]![2]! * q2) +
          q1 * (hess[1]![0]! * q0 + hess[1]![1]! * q1 + hess[1]![2]! * q2) +
          q2 * (hess[2]![0]! * q0 + hess[2]![1]! * q1 + hess[2]![2]! * q2)
        tGrid[idx] = Math.max(0, quad)

        const rp = rx * nHat[0] + ry * nHat[1] + rz * nHat[2]
        const rq1 = rx * eP1[0] + ry * eP1[1] + rz * eP1[2]
        const rq2 = rx * eP2[0] + ry * eP2[1] + rz * eP2[2]
        const rps = rq1 * rq1 + rq2 * rq2
        rParGrid[idx] = rp
        rPerpSqGrid[idx] = rps
        vGrid[idx] = (0.5 * kBind * (gamma * gamma * rp * rp + rps)) / gamma
      }
    }
  }

  const dtau = 0.25
  const steps = 45
  const expVHalf = new Float64Array(n3)
  const expT = new Float64Array(n3)
  const p0Re = new Float64Array(n3)
  const p0Im = new Float64Array(n3)
  const p1Re = new Float64Array(n3)
  const p1Im = new Float64Array(n3)
  for (let i = 0; i < n3; i += 1) {
    expVHalf[i] = Math.exp(-0.5 * dtau * vGrid[i]!)
    expT[i] = Math.exp(-dtau * tGrid[i]!)
    const rp = rParGrid[i]!
    const g = Math.exp(-(gamma * gamma * rp * rp + rPerpSqGrid[i]!) / 8)
    p0Re[i] = g
    p1Re[i] = rp * g
  }

  const normalize = (re: Float64Array, im: Float64Array): void => {
    let s = 0
    for (let i = 0; i < n3; i += 1) s += re[i]! * re[i]! + im[i]! * im[i]!
    const inv = 1 / Math.sqrt(s)
    for (let i = 0; i < n3; i += 1) {
      re[i] = re[i]! * inv
      im[i] = im[i]! * inv
    }
  }
  normalize(p0Re, p0Im)
  normalize(p1Re, p1Im)

  for (let st = 0; st < steps; st += 1) {
    for (let i = 0; i < n3; i += 1) {
      p0Re[i] = p0Re[i]! * expVHalf[i]!
      p0Im[i] = p0Im[i]! * expVHalf[i]!
    }
    fft3d(p0Re, p0Im, l, false)
    for (let i = 0; i < n3; i += 1) {
      p0Re[i] = p0Re[i]! * expT[i]!
      p0Im[i] = p0Im[i]! * expT[i]!
    }
    fft3d(p0Re, p0Im, l, true)
    for (let i = 0; i < n3; i += 1) {
      p0Re[i] = p0Re[i]! * expVHalf[i]!
      p0Im[i] = p0Im[i]! * expVHalf[i]!
    }
    normalize(p0Re, p0Im)

    for (let i = 0; i < n3; i += 1) {
      p1Re[i] = p1Re[i]! * expVHalf[i]!
      p1Im[i] = p1Im[i]! * expVHalf[i]!
    }
    fft3d(p1Re, p1Im, l, false)
    for (let i = 0; i < n3; i += 1) {
      p1Re[i] = p1Re[i]! * expT[i]!
      p1Im[i] = p1Im[i]! * expT[i]!
    }
    fft3d(p1Re, p1Im, l, true)
    for (let i = 0; i < n3; i += 1) {
      p1Re[i] = p1Re[i]! * expVHalf[i]!
      p1Im[i] = p1Im[i]! * expVHalf[i]!
    }
    let ovRe = 0
    let ovIm = 0
    for (let i = 0; i < n3; i += 1) {
      ovRe += p0Re[i]! * p1Re[i]! + p0Im[i]! * p1Im[i]!
      ovIm += p0Re[i]! * p1Im[i]! - p0Im[i]! * p1Re[i]!
    }
    for (let i = 0; i < n3; i += 1) {
      p1Re[i] = p1Re[i]! - (p0Re[i]! * ovRe - p0Im[i]! * ovIm)
      p1Im[i] = p1Im[i]! - (p0Re[i]! * ovIm + p0Im[i]! * ovRe)
    }
    normalize(p1Re, p1Im)
  }

  const energyOf = (re: Float64Array, im: Float64Array): number => {
    let ev = 0
    for (let i = 0; i < n3; i += 1) ev += vGrid[i]! * (re[i]! * re[i]! + im[i]! * im[i]!)
    const kr = new Float64Array(re)
    const ki = new Float64Array(im)
    fft3d(kr, ki, l, false)
    let et = 0
    const invN3 = 1 / n3
    for (let i = 0; i < n3; i += 1) et += tGrid[i]! * (kr[i]! * kr[i]! + ki[i]! * ki[i]!) * invN3
    return ev + et
  }

  const deltaE = energyOf(p1Re, p1Im) - energyOf(p0Re, p0Im)
  let varPar = 0
  let varPerp = 0
  for (let i = 0; i < n3; i += 1) {
    const p = p0Re[i]! * p0Re[i]! + p0Im[i]! * p0Im[i]!
    varPar += p * rParGrid[i]! * rParGrid[i]!
    varPerp += p * rPerpSqGrid[i]!
  }

  return {
    lPar: Math.sqrt(varPar),
    lPerp: Math.sqrt(0.5 * varPerp),
    deltaE,
    vgSpeed,
    vgDeflectionDeg,
  }
}

// =================================================================================================
// PART 3A: FINITE-J PETER-WEYL QUANTUM-LINK D-THEORY SCALING
// =================================================================================================

export function besselI(n: number, z: number): number {
  const halfZ = 0.5 * z
  const halfZSq = halfZ * halfZ
  let term = 1
  for (let k = 1; k <= n; k += 1) {
    term *= halfZ / k
  }
  let sum = term
  for (let k = 1; k <= 80; k += 1) {
    term *= halfZSq / (k * (n + k))
    sum += term
    if (term <= sum * 1e-17) break
  }
  return sum
}

export function pwLinkDim(twoJMax: number): number {
  let acc = 0
  for (let m = 0; m <= twoJMax; m += 1) {
    acc += (m + 1) * (m + 1)
  }
  return acc
}

export function singlePlaqTruncated(
  beta: number,
  twoJMax: number,
): { readonly logZ: number; readonly plaq: number; readonly cv: number } {
  const n = twoJMax + 1
  const denom = n + 1
  const lam = new Array<number>(n)
  const w = new Array<number>(n)
  let lamMax = Number.NEGATIVE_INFINITY
  for (let r = 1; r <= n; r += 1) {
    const th = (PI * r) / denom
    const lVal = 2 * Math.cos(th)
    if (lVal > lamMax) lamMax = lVal
    lam[r - 1] = lVal
    w[r - 1] = (2 / denom) * Math.sin(th) ** 2
  }
  let zS = 0
  let d1S = 0
  let d2S = 0
  for (let i = 0; i < n; i += 1) {
    const e = w[i]! * Math.exp(beta * (lam[i]! - lamMax))
    zS += e
    d1S += e * lam[i]!
    d2S += e * lam[i]! * lam[i]!
  }
  const meanChi = d1S / zS
  const meanChi2 = d2S / zS
  return {
    logZ: Math.log(zS) + beta * lamMax,
    plaq: 0.5 * meanChi,
    cv: beta * beta * (meanChi2 - meanChi * meanChi),
  }
}

export function singlePlaqHaar(beta: number): {
  readonly logZ: number
  readonly plaq: number
  readonly cv: number
} {
  const z2 = 2 * beta
  const i1 = besselI(1, z2)
  const i2 = besselI(2, z2)
  const i3 = besselI(3, z2)
  const plaq = i2 / i1
  const dPlaq = 1 + i3 / i1 - 2 * plaq * plaq - plaq / beta
  return { logZ: Math.log(i1 / beta), plaq, cv: 2 * beta * beta * dPlaq }
}

export function twoPlaqTruncated(
  beta: number,
  twoJMax: number,
): { readonly logZ: number; readonly plaq: number; readonly cv: number } {
  let z = 0
  let dz = 0
  let d2z = 0
  const z2 = 2 * beta
  for (let m = 0; m <= twoJMax; m += 1) {
    const n = m + 1
    const inM1 = besselI(n - 1, z2)
    const in0 = besselI(n, z2)
    const inP1 = besselI(n + 1, z2)
    const inP2 = besselI(n + 2, z2)
    const inM2 = n >= 2 ? besselI(n - 2, z2) : besselI(1, z2)
    const d1I = 0.5 * (inM1 + inP1)
    const d2I = 0.25 * (inM2 + 2 * in0 + inP2)
    const c0 = (n * in0) / beta
    const c1 = n * ((2 * d1I) / beta - in0 / (beta * beta))
    const c2 = n * ((4 * d2I) / beta - (4 * d1I) / (beta * beta) + (2 * in0) / (beta * beta * beta))
    z += c0 * c0
    dz += 2 * c0 * c1
    d2z += 2 * (c1 * c1 + c0 * c2)
  }
  return {
    logZ: Math.log(z),
    plaq: 0.25 * (dz / z),
    cv: 0.5 * beta * beta * (d2z / z - (dz / z) ** 2),
  }
}

export function twoPlaqHaar(beta: number): {
  readonly logZ: number
  readonly plaq: number
  readonly cv: number
} {
  const z4 = 4 * beta
  const i1 = besselI(1, z4)
  const i2 = besselI(2, z4)
  const i3 = besselI(3, z4)
  const plaq = i2 / i1
  const dPlaq = 2 * (1 + i3 / i1 - 2 * plaq * plaq - plaq / (2 * beta))
  return { logZ: Math.log(i1 / (2 * beta)), plaq, cv: 2 * beta * beta * dPlaq }
}

// =================================================================================================
// PART 3B: LIVE 3+1D PROPAGATING TRANSVERSE SPIN-1 PHOTONS ON D4-PROJECTED LATTICE
// =================================================================================================

function idx3(x: number, y: number, z: number, l: number): number {
  return (z * l + y) * l + x
}

function wrapAdd(i: number, d: number, l: number): number {
  return (((i + d) % l) + l) % l
}

function applyTransverseAvg(field: Float64Array, axis: number, l: number, alpha: number): Float64Array {
  if (alpha === 0) return field
  const n3 = l * l * l
  const out = new Float64Array(n3)
  const c0 = 1 - 4 * alpha
  for (let z = 0; z < l; z += 1) {
    for (let y = 0; y < l; y += 1) {
      for (let x = 0; x < l; x += 1) {
        const i = idx3(x, y, z, l)
        let s: number
        if (axis === 0) {
          s =
            field[idx3(x, wrapAdd(y, 1, l), z, l)]! +
            field[idx3(x, wrapAdd(y, -1, l), z, l)]! +
            field[idx3(x, y, wrapAdd(z, 1, l), l)]! +
            field[idx3(x, y, wrapAdd(z, -1, l), l)]!
        } else if (axis === 1) {
          s =
            field[idx3(wrapAdd(x, 1, l), y, z, l)]! +
            field[idx3(wrapAdd(x, -1, l), y, z, l)]! +
            field[idx3(x, y, wrapAdd(z, 1, l), l)]! +
            field[idx3(x, y, wrapAdd(z, -1, l), l)]!
        } else {
          s =
            field[idx3(wrapAdd(x, 1, l), y, z, l)]! +
            field[idx3(wrapAdd(x, -1, l), y, z, l)]! +
            field[idx3(x, wrapAdd(y, 1, l), z, l)]! +
            field[idx3(x, wrapAdd(y, -1, l), z, l)]!
        }
        out[i] = c0 * field[i]! + alpha * s
      }
    }
  }
  return out
}

function diffD4(
  field: Float64Array,
  axis: number,
  forward: boolean,
  l: number,
  alpha: number,
): Float64Array {
  const avg = applyTransverseAvg(field, axis, l, alpha)
  const n3 = l * l * l
  const out = new Float64Array(n3)
  const d = forward ? 1 : -1
  for (let z = 0; z < l; z += 1) {
    for (let y = 0; y < l; y += 1) {
      for (let x = 0; x < l; x += 1) {
        const i = idx3(x, y, z, l)
        const j =
          axis === 0
            ? idx3(wrapAdd(x, d, l), y, z, l)
            : axis === 1
              ? idx3(x, wrapAdd(y, d, l), z, l)
              : idx3(x, y, wrapAdd(z, d, l), l)
        out[i] = forward ? avg[j]! - avg[i]! : avg[i]! - avg[j]!
      }
    }
  }
  return out
}

function curlD4(
  f: readonly [Float64Array, Float64Array, Float64Array],
  forward: boolean,
  l: number,
  alpha: number,
): [Float64Array, Float64Array, Float64Array] {
  const dyFz = diffD4(f[2], 1, forward, l, alpha)
  const dzFy = diffD4(f[1], 2, forward, l, alpha)
  const dzFx = diffD4(f[0], 2, forward, l, alpha)
  const dxFz = diffD4(f[2], 0, forward, l, alpha)
  const dxFy = diffD4(f[1], 0, forward, l, alpha)
  const dyFx = diffD4(f[0], 1, forward, l, alpha)
  const n3 = l * l * l
  const c0 = new Float64Array(n3)
  const c1 = new Float64Array(n3)
  const c2 = new Float64Array(n3)
  for (let i = 0; i < n3; i += 1) {
    c0[i] = dyFz[i]! - dzFy[i]!
    c1[i] = dzFx[i]! - dxFz[i]!
    c2[i] = dxFy[i]! - dyFx[i]!
  }
  return [c0, c1, c2]
}

function divD4(
  f: readonly [Float64Array, Float64Array, Float64Array],
  forward: boolean,
  l: number,
  alpha: number,
): Float64Array {
  const dx = diffD4(f[0], 0, forward, l, alpha)
  const dy = diffD4(f[1], 1, forward, l, alpha)
  const dz = diffD4(f[2], 2, forward, l, alpha)
  const n3 = l * l * l
  const out = new Float64Array(n3)
  for (let i = 0; i < n3; i += 1) out[i] = dx[i]! + dy[i]! + dz[i]!
  return out
}

export function dispersionPhaseSpeed(
  dir: readonly [number, number, number],
  kMag: number,
  alpha: number,
  dt: number,
): number {
  const norm = Math.hypot(dir[0], dir[1], dir[2])
  const k: readonly [number, number, number] = [
    (kMag * dir[0]) / norm,
    (kMag * dir[1]) / norm,
    (kMag * dir[2]) / norm,
  ]
  let kapSq = 0
  for (let mu = 0; mu < 3; mu += 1) {
    const nu = (mu + 1) % 3
    const rho = (mu + 2) % 3
    const aMu = 1 - 4 * alpha + 2 * alpha * (Math.cos(k[nu]!) + Math.cos(k[rho]!))
    const dRe = 1 - Math.cos(k[mu]!)
    const dIm = Math.sin(k[mu]!)
    kapSq += (dRe * dRe + dIm * dIm) * aMu * aMu
  }
  const omega = (2 / dt) * Math.asin(0.5 * dt * Math.sqrt(kapSq))
  return omega / kMag
}

export interface LiveMaxwellSummary {
  readonly gaussLawMaxErr: number
  readonly bianchiMaxErr: number
  readonly longitudinalRatioMaxwell: number
  readonly longitudinalRatioProca: number
  readonly d4SpeedAxial100: number
  readonly d4SpeedDiag111: number
  readonly cubicYeeAnisotropySplit: number
  readonly d4AnisotropySplit: number
}

export function runLiveMaxwell3p1dAudit(
  l: number,
  alpha = 1 / 24,
  mGammaProca = 0.35,
  breakContinuity = false,
): LiveMaxwellSummary {
  const n3 = l * l * l
  const dt = 0.5
  const nPulse = 6
  const nSteps = l === 12 ? 20 : 26

  const pulse = new Array<number>(nPulse)
  let pMean = 0
  for (let t = 0; t < nPulse; t += 1) {
    const u = (t + 0.5) / nPulse
    pulse[t] = Math.sin(2 * PI * u) * Math.sin(PI * u) ** 2
    pMean += pulse[t]!
  }
  pMean /= nPulse
  for (let t = 0; t < nPulse; t += 1) pulse[t] = pulse[t]! - pMean

  const c0 = l / 2
  const srcWeights: [number, number][] = []
  let wSum = 0
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const w = Math.exp(-(dx * dx + dy * dy + dz * dz) / (2 * 0.85 * 0.85))
        srcWeights.push([idx3(c0 + dx, c0 + dy, c0 + dz, l), w])
        wSum += w
      }
    }
  }
  for (const pair of srcWeights) pair[1] /= wSum

  const e: [Float64Array, Float64Array, Float64Array] = [
    new Float64Array(n3),
    new Float64Array(n3),
    new Float64Array(n3),
  ]
  const b: [Float64Array, Float64Array, Float64Array] = [
    new Float64Array(n3),
    new Float64Array(n3),
    new Float64Array(n3),
  ]
  const rho = new Float64Array(n3)
  let gaussMaxErr = 0
  let bianchiMaxErr = 0

  for (let step = 0; step < nSteps; step += 1) {
    const ce = curlD4(e, true, l, alpha)
    for (let c = 0; c < 3; c += 1) {
      for (let i = 0; i < n3; i += 1) b[c]![i] = b[c]![i]! - dt * ce[c]![i]!
    }
    const db = divD4(b, true, l, alpha)
    for (let i = 0; i < n3; i += 1) {
      const av = Math.abs(db[i]!)
      if (av > bianchiMaxErr) bianchiMaxErr = av
    }

    const jCur: [Float64Array, Float64Array, Float64Array] = [
      new Float64Array(n3),
      new Float64Array(n3),
      new Float64Array(n3),
    ]
    if (step < nPulse) {
      for (const [sidx, sw] of srcWeights) jCur[2][sidx] = pulse[step]! * sw
    }
    const cb = curlD4(b, false, l, alpha)
    const dj = divD4(jCur, false, l, alpha)
    for (let c = 0; c < 3; c += 1) {
      for (let i = 0; i < n3; i += 1) e[c]![i] = e[c]![i]! + dt * (cb[c]![i]! - jCur[c]![i]!)
    }
    if (!breakContinuity) {
      for (let i = 0; i < n3; i += 1) rho[i] = rho[i]! - dt * dj[i]!
    }
    const de = divD4(e, false, l, alpha)
    for (let i = 0; i < n3; i += 1) {
      const err = Math.abs(de[i]! - rho[i]!)
      if (err > gaussMaxErr) gaussMaxErr = err
    }
  }

  const longFracOf = (ef: readonly [Float64Array, Float64Array, Float64Array]): number => {
    const er = [new Float64Array(ef[0]), new Float64Array(ef[1]), new Float64Array(ef[2])]
    const ei = [new Float64Array(n3), new Float64Array(n3), new Float64Array(n3)]
    for (let c = 0; c < 3; c += 1) fft3d(er[c]!, ei[c]!, l, false)
    let tot = 0
    let lon = 0
    const halfL = l / 2
    for (let z = 0; z < l; z += 1) {
      const kz = (2 * PI * (z < halfL ? z : z - l)) / l
      for (let y = 0; y < l; y += 1) {
        const ky = (2 * PI * (y < halfL ? y : y - l)) / l
        for (let x = 0; x < l; x += 1) {
          if (x === 0 && y === 0 && z === 0) continue
          const kx = (2 * PI * (x < halfL ? x : x - l)) / l
          const ks: readonly [number, number, number] = [kx, ky, kz]
          const i = idx3(x, y, z, l)
          let kapSq = 0
          let dotRe = 0
          let dotIm = 0
          let eSq = 0
          for (let mu = 0; mu < 3; mu += 1) {
            const nu = (mu + 1) % 3
            const rh = (mu + 2) % 3
            const aMu = 1 - 4 * alpha + 2 * alpha * (Math.cos(ks[nu]!) + Math.cos(ks[rh]!))
            const kr = (1 - Math.cos(ks[mu]!)) * aMu
            const ki = Math.sin(ks[mu]!) * aMu
            kapSq += kr * kr + ki * ki
            const vr = er[mu]![i]!
            const vi = ei[mu]![i]!
            dotRe += kr * vr - ki * vi
            dotIm += kr * vi + ki * vr
            eSq += vr * vr + vi * vi
          }
          tot += eSq
          lon += (dotRe * dotRe + dotIm * dotIm) / kapSq
        }
      }
    }
    return tot > 0 ? Math.sqrt(lon / tot) : 0
  }

  const longitudinalRatioMaxwell = longFracOf(e)

  // Massive Proca negative control
  const m2 = mGammaProca * mGammaProca
  const ap: [Float64Array, Float64Array, Float64Array] = [
    new Float64Array(n3),
    new Float64Array(n3),
    new Float64Array(n3),
  ]
  const ep: [Float64Array, Float64Array, Float64Array] = [
    new Float64Array(n3),
    new Float64Array(n3),
    new Float64Array(n3),
  ]
  const rhop = new Float64Array(n3)
  for (let step = 0; step < nSteps; step += 1) {
    const dep = divD4(ep, false, l, alpha)
    const a0 = new Float64Array(n3)
    for (let i = 0; i < n3; i += 1) a0[i] = (rhop[i]! - dep[i]!) / m2
    const ga0 = [
      diffD4(a0, 0, true, l, alpha),
      diffD4(a0, 1, true, l, alpha),
      diffD4(a0, 2, true, l, alpha),
    ]
    for (let c = 0; c < 3; c += 1) {
      for (let i = 0; i < n3; i += 1) ap[c]![i] = ap[c]![i]! + dt * (-ep[c]![i]! - ga0[c]![i]!)
    }
    const bp = curlD4(ap, true, l, alpha)
    const cbp = curlD4(bp, false, l, alpha)
    const jCur: [Float64Array, Float64Array, Float64Array] = [
      new Float64Array(n3),
      new Float64Array(n3),
      new Float64Array(n3),
    ]
    if (step < nPulse) {
      for (const [sidx, sw] of srcWeights) jCur[2][sidx] = pulse[step]! * sw
    }
    const dj = divD4(jCur, false, l, alpha)
    for (let c = 0; c < 3; c += 1) {
      for (let i = 0; i < n3; i += 1) {
        ep[c]![i] = ep[c]![i]! + dt * (cbp[c]![i]! + m2 * ap[c]![i]! - jCur[c]![i]!)
      }
    }
    for (let i = 0; i < n3; i += 1) rhop[i] = rhop[i]! - dt * dj[i]!
  }
  const longitudinalRatioProca = longFracOf(ep)

  const kTest = PI / 6
  const d4SpeedAxial100 = dispersionPhaseSpeed([1, 0, 0], kTest, alpha, dt)
  const d4SpeedDiag111 = dispersionPhaseSpeed([1, 1, 1], kTest, alpha, dt)
  const cubicAxial = dispersionPhaseSpeed([1, 0, 0], kTest, 0, dt)
  const cubicDiag = dispersionPhaseSpeed([1, 1, 1], kTest, 0, dt)

  return {
    gaussLawMaxErr: gaussMaxErr,
    bianchiMaxErr,
    longitudinalRatioMaxwell,
    longitudinalRatioProca,
    d4SpeedAxial100,
    d4SpeedDiag111,
    cubicYeeAnisotropySplit: Math.abs(cubicDiag - cubicAxial),
    d4AnisotropySplit: Math.abs(d4SpeedDiag111 - d4SpeedAxial100),
  }
}
