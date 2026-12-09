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

function buildD4PeriodicTorusEdges(lx: number, ly: number): number[][] {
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
        const ni = modPos(i + di, lx)
        const nj = modPos(j + dj, ly)
        adj[u]!.push(nj * lx + ni)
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

function wrapPi(aIn: number): number {
  let a = aIn % (2 * PI)
  if (a > PI) a -= 2 * PI
  else if (a < -PI) a += 2 * PI
  return a
}

// Purely local per-dock Z_24 quantization relative to local reference dock 0 (ZERO global mean_th!).
export function quantizeZ24Local(theta: readonly number[]): number[] {
  const refTh = theta[0]!
  return theta.map((th) => {
    const diff = wrapPi(th - refTh)
    const tick = Math.round((diff * 24) / (2 * PI))
    return modPos(tick, 24)
  })
}

export function maxNeighborTickDiff(
  ticks: readonly number[],
  adj: readonly (readonly number[])[],
): number {
  let maxD = 0
  for (let u = 0; u < adj.length; u += 1) {
    for (const v of adj[u]!) {
      const raw = modPos(ticks[u]! - ticks[v]!, 24)
      const d = Math.min(raw, 24 - raw)
      if (d > maxD) maxD = d
    }
  }
  return maxD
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
  readonly maxNeighborTickDiff: number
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
  bijectiveD4Map: boolean,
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
  const phiUncoupled = quantizeZ24Local(theta0)

  // Note: eDiss tracks phenomenological gradient-flow dissipation bookkeeping
  // V(t) + E_diss(t) = V(0) where dE_diss/dt = sum_u (dtheta_u/dt)^2 (NOT a unitary bath).
  const theta = [...theta0]
  let eDiss = 0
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
    eDiss += (dt / 6) * (d1 + 2 * d2 + 2 * d3 + d4)
    const vCur = kuramotoPotential(theta, adj, couplingK)
    if (vCur > vPrev + 1e-12) vMonotone = false
    vPrev = vCur
    const balErr = Math.abs(vCur + eDiss - vPotInitial)
    if (balErr > maxEbalErr) maxEbalErr = balErr
  }

  const rSyncCoupledFinal = kuramotoOrderParam(theta)
  const vPotFinal = kuramotoPotential(theta, adj, couplingK)
  const phiCoupled = quantizeZ24Local(theta)
  const nbrDiff = maxNeighborTickDiff(phiCoupled, adj)

  const lookup = (table: readonly number[], x0: number, x1: number): number => {
    const m = modPos(x0 + 2 * x1, 24)
    if (bijectiveD4Map) {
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
    maxNeighborTickDiff: nbrDiff,
    hIso24UncoupledDriftRatio: unc.driftRatio,
    hIso24UncoupledDeflectionDeg: unc.maxDeflectDeg,
    hIso24CoupledDriftRatio: cpl.driftRatio,
    hIso24CoupledDeflectionDeg: cpl.maxDeflectDeg,
  }
}

export interface LivePeriodicWindingControl {
  readonly lx: number
  readonly ly: number
  readonly nDocks: number
  readonly couplingK: number
  readonly windingInitial: number
  readonly windingFinal: number
  readonly rSyncFinal: number
  readonly vPotInitial: number
  readonly vPotFinal: number
  readonly maxNeighborTickDiff: number
  readonly hIso24DriftRatio: number
  readonly hIso24DeflectionDeg: number
}

export function simulatePeriodicWindingControlLive(): LivePeriodicWindingControl {
  const roots = buildD4Roots()
  const stepPerms = buildIso24StepPerms(roots)
  const lx = 6
  const ly = 4
  const n = lx * ly
  const k = 1.5
  const dt = 0.01
  const steps = 3000
  const adj = buildD4PeriodicTorusEdges(lx, ly)

  const theta = new Array<number>(n)
  for (let j = 0; j < ly; j += 1) {
    for (let i = 0; i < lx; i += 1) {
      theta[j * lx + i] = (2 * PI * i) / lx + 0.15 * Math.sin((2 * PI * j) / ly)
    }
  }
  const omega = new Array<number>(n).fill(0)
  const vPotInitial = kuramotoPotential(theta, adj, k)

  const measureWindingX = (th: readonly number[]): number => {
    let sumD = 0
    for (let i = 0; i < lx; i += 1) {
      sumD += wrapPi(th[(i + 1) % lx]! - th[i]!)
    }
    return Math.round(sumD / (2 * PI))
  }
  const windingInitial = measureWindingX(theta)

  for (let s = 0; s < steps; s += 1) {
    const k1 = kuramotoRhs(theta, omega, adj, k)
    const th2 = theta.map((a, u) => a + 0.5 * dt * k1[u]!)
    const k2 = kuramotoRhs(th2, omega, adj, k)
    const th3 = theta.map((a, u) => a + 0.5 * dt * k2[u]!)
    const k3 = kuramotoRhs(th3, omega, adj, k)
    const th4 = theta.map((a, u) => a + dt * k3[u]!)
    const k4 = kuramotoRhs(th4, omega, adj, k)
    for (let u = 0; u < n; u += 1) {
      theta[u] = theta[u]! + (dt / 6) * (k1[u]! + 2 * k2[u]! + 2 * k3[u]! + k4[u]!)
    }
  }

  const windingFinal = measureWindingX(theta)
  const rSyncFinal = kuramotoOrderParam(theta)
  const vPotFinal = kuramotoPotential(theta, adj, k)
  const phi = quantizeZ24Local(theta)
  const nbrDiff = maxNeighborTickDiff(phi, adj)
  const drift = evalHIso24Drift(roots, stepPerms, (x0, x1) => {
    const m = modPos(x0 + 2 * x1, 24)
    return phi[Math.floor(m / 6) * 6 + (m % 6)]!
  })

  return {
    lx,
    ly,
    nDocks: n,
    couplingK: k,
    windingInitial,
    windingFinal,
    rSyncFinal,
    vPotInitial,
    vPotFinal,
    maxNeighborTickDiff: nbrDiff,
    hIso24DriftRatio: drift.driftRatio,
    hIso24DeflectionDeg: drift.maxDeflectDeg,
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
// PART 2B: NON-CIRCULAR MOVING-SOURCE LATTICE PDE & FULL 2-BODY DISPERSION BOUND STATES (D4 VS Z3)
// =================================================================================================

export function kVecZ3(kx: number, ky: number, kz: number): readonly [number, number, number] {
  return [2 * Math.sin(0.5 * kx), 2 * Math.sin(0.5 * ky), 2 * Math.sin(0.5 * kz)]
}

export function kVecD4Sym(kx: number, ky: number, kz: number): readonly [number, number, number] {
  const cx = Math.cos(kx)
  const cy = Math.cos(ky)
  const cz = Math.cos(kz)
  const ax = 5 / 6 + (cy + cz) / 12
  const ay = 5 / 6 + (cz + cx) / 12
  const az = 5 / 6 + (cx + cy) / 12
  const vx = 2 * Math.sin(0.5 * kx) * ax
  const vy = 2 * Math.sin(0.5 * ky) * ay
  const vz = 2 * Math.sin(0.5 * kz) * az
  const d4Sq = vx * vx + vy * vy + vz * vz
  const sym = Math.sqrt(1 + d4Sq / 12)
  return [sym * vx, sym * vy, sym * vz]
}

export function khatSqZ3(kx: number, ky: number, kz: number): number {
  const [vx, vy, vz] = kVecZ3(kx, ky, kz)
  return vx * vx + vy * vy + vz * vz
}

export function khatSqD4Sym(kx: number, ky: number, kz: number): number {
  const [vx, vy, vz] = kVecD4Sym(kx, ky, kz)
  return vx * vx + vy * vy + vz * vz
}

export interface LiveBoundStateMetrics {
  readonly fieldLParOverLPerp: number
  readonly lPar: number
  readonly lPerp: number
  readonly eGround: number
  readonly eExcited: number
  readonly deltaE: number
  readonly minTLat: number
  readonly vgSpeed: number
  readonly vgDeflectionDeg: number
}

export function solveMovingBoundStateLive(
  l: number,
  mass: number,
  muScr: number,
  muReg: number,
  gEff: number,
  v: number,
  useD4: boolean,
): LiveBoundStateMetrics {
  const n3 = l * l * l
  const nNorm = Math.sqrt(1 + PHI_GOLD * PHI_GOLD + 2)
  const nHat: readonly [number, number, number] = [1 / nNorm, PHI_GOLD / nNorm, SQRT2 / nNorm]
  const p1Norm = Math.sqrt(PHI_GOLD * PHI_GOLD + 1)
  const eP1: readonly [number, number, number] = [-PHI_GOLD / p1Norm, 1 / p1Norm, 0]
  const eP2: readonly [number, number, number] = [
    nHat[1] * eP1[2] - nHat[2] * eP1[1],
    nHat[2] * eP1[0] - nHat[0] * eP1[2],
    nHat[0] * eP1[1] - nHat[1] * eP1[0],
  ]

  const vVec: readonly [number, number, number] = [v * nHat[0], v * nHat[1], v * nHat[2]]
  const p0Mag = (mass * v) / Math.sqrt(1 - v * v)
  const p0: readonly [number, number, number] = [
    p0Mag * nHat[0],
    p0Mag * nHat[1],
    p0Mag * nHat[2],
  ]

  const eLat = (px: number, py: number, pz: number): number =>
    Math.sqrt(mass * mass + (useD4 ? khatSqD4Sym(px, py, pz) : khatSqZ3(px, py, pz)))
  const e0 = eLat(p0[0], p0[1], p0[2])

  const hFd = 1e-4
  const vg: [number, number, number] = [0, 0, 0]
  for (let a = 0; a < 3; a += 1) {
    const p1: [number, number, number] = [p0[0], p0[1], p0[2]]
    const m1: [number, number, number] = [p0[0], p0[1], p0[2]]
    const p2: [number, number, number] = [p0[0], p0[1], p0[2]]
    const m2: [number, number, number] = [p0[0], p0[1], p0[2]]
    p1[a] = p1[a]! + hFd
    m1[a] = m1[a]! - hFd
    p2[a] = p2[a]! + 2 * hFd
    m2[a] = m2[a]! - 2 * hFd
    vg[a] =
      (-eLat(p2[0], p2[1], p2[2]) +
        8 * eLat(p1[0], p1[1], p1[2]) -
        8 * eLat(m1[0], m1[1], m1[2]) +
        eLat(m2[0], m2[1], m2[2])) /
      (12 * hFd)
  }
  const vgSpeed = Math.hypot(vg[0], vg[1], vg[2])
  let vgDeflectionDeg = 0
  if (v > 1e-12 && vgSpeed > 1e-12) {
    const dot = vg[0] * nHat[0] + vg[1] * nHat[1] + vg[2] * nHat[2]
    vgDeflectionDeg = (Math.acos(Math.max(-1, Math.min(1, dot / vgSpeed))) * 180) / PI
  }

  const rParGrid = new Float64Array(n3)
  const rPerpSqGrid = new Float64Array(n3)
  const rSqGrid = new Float64Array(n3)
  const tGrid = new Float64Array(n3)
  const phiKRe = new Float64Array(n3)
  const phiKIm = new Float64Array(n3)
  const halfL = l / 2
  const mu1Sq = muScr * muScr
  const mu2Sq = muReg * muReg
  const pvNum = mu2Sq - mu1Sq
  let minTLat = Number.POSITIVE_INFINITY

  for (let z = 0; z < l; z += 1) {
    const rz = z < halfL ? z : z - l
    const kz = (2 * PI * rz) / l
    for (let y = 0; y < l; y += 1) {
      const ry = y < halfL ? y : y - l
      const ky = (2 * PI * ry) / l
      for (let x = 0; x < l; x += 1) {
        const rx = x < halfL ? x : x - l
        const kx = (2 * PI * rx) / l
        const idx = (z * l + y) * l + x

        const rp = rx * nHat[0] + ry * nHat[1] + rz * nHat[2]
        const rq1 = rx * eP1[0] + ry * eP1[1] + rz * eP1[2]
        const rq2 = rx * eP2[0] + ry * eP2[1] + rz * eP2[2]
        rParGrid[idx] = rp
        rPerpSqGrid[idx] = rq1 * rq1 + rq2 * rq2
        rSqGrid[idx] = rx * rx + ry * ry + rz * rz

        // Un-boosted moving-source Pauli-Villars lattice Helmholtz operator (ZERO hardcoded gamma!)
        const kv = useD4 ? kVecD4Sym(kx, ky, kz) : kVecZ3(kx, ky, kz)
        const ksq = kv[0] * kv[0] + kv[1] * kv[1] + kv[2] * kv[2]
        const vdotk = vVec[0] * kv[0] + vVec[1] * kv[1] + vVec[2] * kv[2]
        const av = ksq - vdotk * vdotk
        phiKRe[idx] = pvNum / ((av + mu1Sq) * (av + mu2Sq))

        // Exact full 2-body lattice dispersion (ZERO Taylor Hessian proxy!)
        const tVal =
          eLat(p0[0] + kx, p0[1] + ky, p0[2] + kz) +
          eLat(p0[0] - kx, p0[1] - ky, p0[2] - kz) -
          2 * e0
        if ((x !== 0 || y !== 0 || z !== 0) && tVal < minTLat) {
          minTLat = tVal
        }
        tGrid[idx] = Math.max(0, tVal)
      }
    }
  }

  fft3d(phiKRe, phiKIm, l, true)

  let fW = 0
  let fPar = 0
  let fPerp = 0
  for (let idx = 0; idx < n3; idx += 1) {
    const w = phiKRe[idx]! * phiKRe[idx]!
    fW += w
    fPar += w * rParGrid[idx]! * rParGrid[idx]!
    fPerp += w * rPerpSqGrid[idx]!
  }
  const fieldLParOverLPerp = Math.sqrt(fPar / fW) / Math.sqrt((0.5 * fPerp) / fW)

  // Co-moving interaction potential V_eff(r) = -g_eff * (1 - v^2) * Phi_solved(r)
  const vGrid = new Float64Array(n3)
  const oneMinusV2 = 1 - v * v
  for (let idx = 0; idx < n3; idx += 1) {
    vGrid[idx] = -gEff * oneMinusV2 * phiKRe[idx]!
  }

  const dtau = 0.25
  const steps = 80
  const expVHalf = new Float64Array(n3)
  const expT = new Float64Array(n3)
  const p0Re = new Float64Array(n3)
  const p0Im = new Float64Array(n3)
  const p1Re = new Float64Array(n3)
  const p1Im = new Float64Array(n3)
  for (let i = 0; i < n3; i += 1) {
    expVHalf[i] = Math.exp(-0.5 * dtau * vGrid[i]!)
    expT[i] = Math.exp(-dtau * tGrid[i]!)
    // Un-boosted spherical Gaussian seed (ZERO gamma in seed!)
    const g = Math.exp(-rSqGrid[i]! / 8)
    p0Re[i] = g
    p1Re[i] = rParGrid[i]! * g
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

  const eGround = energyOf(p0Re, p0Im)
  const eExcited = energyOf(p1Re, p1Im)
  const deltaE = eExcited - eGround
  let varPar = 0
  let varPerp = 0
  for (let i = 0; i < n3; i += 1) {
    const p = p0Re[i]! * p0Re[i]! + p0Im[i]! * p0Im[i]!
    varPar += p * rParGrid[i]! * rParGrid[i]!
    varPerp += p * rPerpSqGrid[i]!
  }

  return {
    fieldLParOverLPerp,
    lPar: Math.sqrt(varPar),
    lPerp: Math.sqrt(0.5 * varPerp),
    eGround,
    eExcited,
    deltaE,
    minTLat,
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

// Explicit (2 j_max + 1) x (2 j_max + 1) Clebsch-Gordan tridiagonal matrix X_M
// diagonalized directly inside the finite-dimensional truncated Hilbert space (NO Bessel in operator).
export function plaqOperatorTruncated(
  beta: number,
  twoJMax: number,
  nPlaq: number,
): { readonly logZ: number; readonly plaq: number; readonly cv: number } {
  const n = twoJMax + 1
  const xMat: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0))
  for (let m = 0; m < n - 1; m += 1) {
    xMat[m]![m + 1] = 1
    xMat[m + 1]![m] = 1
  }
  const { values: lam, vectors: vecs } = jacobiSymEigen(xMat)
  const scale = nPlaq * beta
  let lamMax = Number.NEGATIVE_INFINITY
  for (const l of lam) {
    if (l > lamMax) lamMax = l
  }
  let zS = 0
  let d1S = 0
  let d2S = 0
  for (let r = 0; r < n; r += 1) {
    const w = vecs[0]![r]! * vecs[0]![r]!
    const e = w * Math.exp(scale * (lam[r]! - lamMax))
    zS += e
    d1S += e * lam[r]!
    d2S += e * lam[r]! * lam[r]!
  }
  const meanChi = d1S / zS
  const meanChi2 = d2S / zS
  return {
    logZ: Math.log(zS) + scale * lamMax,
    plaq: 0.5 * meanChi,
    cv: nPlaq * beta * beta * (meanChi2 - meanChi * meanChi),
  }
}

export function singlePlaqTruncated(
  beta: number,
  twoJMax: number,
): { readonly logZ: number; readonly plaq: number; readonly cv: number } {
  return plaqOperatorTruncated(beta, twoJMax, 1)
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
  return plaqOperatorTruncated(beta, twoJMax, 2)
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

function factorialF64(n: number): number {
  let acc = 1
  for (let k = 2; k <= n; k += 1) acc *= k
  return acc
}

function triValid(a: number, b: number, c: number): boolean {
  return (a + b + c) % 2 === 0 && a + b >= c && a + c >= b && b + c >= a
}

function triDelta(a: number, b: number, c: number): number {
  const p1 = (a + b - c) / 2
  const p2 = (a + c - b) / 2
  const p3 = (b + c - a) / 2
  const s = (a + b + c) / 2
  return Math.sqrt((factorialF64(p1) * factorialF64(p2) * factorialF64(p3)) / factorialF64(s + 1))
}

export function wigner6jDoubled(
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
): number {
  if (!triValid(a, b, c) || !triValid(a, e, f) || !triValid(d, b, f) || !triValid(d, e, c)) {
    return 0
  }
  const pref = triDelta(a, b, c) * triDelta(a, e, f) * triDelta(d, b, f) * triDelta(d, e, c)
  const s1 = (a + b + c) / 2
  const s2 = (a + e + f) / 2
  const s3 = (d + b + f) / 2
  const s4 = (d + e + c) / 2
  const u1 = (a + b + d + e) / 2
  const u2 = (b + c + e + f) / 2
  const u3 = (c + a + f + d) / 2
  const tMin = Math.max(s1, s2, s3, s4)
  const tMax = Math.min(u1, u2, u3)
  let sum = 0
  for (let t = tMin; t <= tMax; t += 1) {
    const sign = t % 2 === 0 ? 1 : -1
    const den =
      factorialF64(t - s1) *
      factorialF64(t - s2) *
      factorialF64(t - s3) *
      factorialF64(t - s4) *
      factorialF64(u1 - t) *
      factorialF64(u2 - t) *
      factorialF64(u3 - t)
    sum += (sign * factorialF64(t + 1)) / den
  }
  return pref * sum
}

export interface LiveTwoPlaqKsRow {
  readonly jMax: number
  readonly hilbertDim: number
  readonly interiorCommutatorMaxErr: number
  readonly groundEnergy: number
  readonly firstGap: number
  readonly meanPlaq: number
}

// Actual finite-j truncated 2-plaquette Kogut-Susskind quantum-link Hamiltonian matrix
// on gauge-invariant spin-network basis |j1, j2; jm>. Setting `dropMultiplicityWeight = true`
// drops the (2j+1) multiplicity weighting inside the Wigner 6j plaquette matrix element
// (breaking Biedenharn-Elliott [P1, P2] = 0 commutativity; used for live mutation testing).
export function solveTwoPlaqKsMatrix(
  g2: number,
  twoJMax: number,
  dropMultiplicityWeight = false,
): LiveTwoPlaqKsRow {
  const states: [number, number, number][] = []
  for (let m1 = 0; m1 <= twoJMax; m1 += 1) {
    for (let m2 = 0; m2 <= twoJMax; m2 += 1) {
      for (let mm = 0; mm <= twoJMax; mm += 1) {
        if (triValid(m1, m2, mm)) {
          states.push([m1, m2, mm])
        }
      }
    }
  }
  const dim = states.length
  const p1: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  const p2: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))

  for (let i = 0; i < dim; i += 1) {
    const [m1, m2, mm] = states[i]!
    for (let j = 0; j < dim; j += 1) {
      const [m1p, m2p, mmp] = states[j]!
      if (m2 === m2p && Math.abs(m1 - m1p) === 1 && Math.abs(mm - mmp) === 1) {
        const s6 = wigner6jDoubled(m1, mm, m2, mmp, m1p, 1)
        const normFac = dropMultiplicityWeight
          ? 1
          : Math.sqrt((m1 + 1) * (m1p + 1) * (mm + 1) * (mmp + 1))
        const phaseExp = (m1 + m1p + mm + mmp) / 2 + m2 + 1
        const phase = phaseExp % 2 === 0 ? 1 : -1
        p1[i]![j] = phase * normFac * s6 * s6
      }
      if (m1 === m1p && Math.abs(m2 - m2p) === 1 && Math.abs(mm - mmp) === 1) {
        const s6 = wigner6jDoubled(m2, mm, m1, mmp, m2p, 1)
        const normFac = dropMultiplicityWeight
          ? 1
          : Math.sqrt((m2 + 1) * (m2p + 1) * (mm + 1) * (mmp + 1))
        const phaseExp = (m2 + m2p + mm + mmp) / 2 + m1 + 1
        const phase = phaseExp % 2 === 0 ? 1 : -1
        p2[i]![j] = phase * normFac * s6 * s6
      }
    }
  }

  let interiorCommErr = 0
  if (twoJMax >= 2) {
    const lim = twoJMax - 2
    for (let col = 0; col < dim; col += 1) {
      const [m1, m2, mm] = states[col]!
      if (m1 <= lim && m2 <= lim && mm <= lim) {
        for (let row = 0; row < dim; row += 1) {
          let c12 = 0
          let c21 = 0
          for (let k = 0; k < dim; k += 1) {
            c12 += p1[row]![k]! * p2[k]![col]!
            c21 += p2[row]![k]! * p1[k]![col]!
          }
          const err = Math.abs(c12 - c21)
          if (err > interiorCommErr) interiorCommErr = err
        }
      }
    }
  }

  const hKs: number[][] = Array.from({ length: dim }, () => new Array<number>(dim).fill(0))
  for (let i = 0; i < dim; i += 1) {
    const [m1, m2, mm] = states[i]!
    const j1 = 0.5 * m1
    const j2 = 0.5 * m2
    const jm = 0.5 * mm
    hKs[i]![i] = 0.5 * g2 * (3 * j1 * (j1 + 1) + 3 * j2 * (j2 + 1) + jm * (jm + 1))
    for (let j = 0; j < dim; j += 1) {
      hKs[i]![j] = hKs[i]![j]! - (p1[i]![j]! + p2[i]![j]!) / g2
    }
  }

  const { values: eigs, vectors: vecs } = jacobiSymEigen(hKs)
  let plaqSum = 0
  for (let i = 0; i < dim; i += 1) {
    for (let j = 0; j < dim; j += 1) {
      plaqSum += vecs[i]![0]! * (p1[i]![j]! + p2[i]![j]!) * vecs[j]![0]!
    }
  }
  return {
    jMax: 0.5 * twoJMax,
    hilbertDim: dim,
    interiorCommutatorMaxErr: interiorCommErr,
    groundEnergy: eigs[0]!,
    firstGap: eigs[1]! - eigs[0]!,
    meanPlaq: 0.25 * plaqSum,
  }
}

// =================================================================================================
// APPLES-TO-APPLES 6-NEIGHBOR LINEAR-FIELD SINGLE-LINK MEAN-FIELD COMPARISON
// =================================================================================================
// Compares Delta(27), binary tetrahedral 2T, finite-j Peter-Weyl SU(2) (j_max = 1, 2, 3, 4),
// and exact Haar SU(2) under the exact same 6-neighbor linear-field single-link mean-field equation
// p = F_G(6 beta p) with variational free energy f_G(p; beta) = 3 beta p^2 - ln Z_G(6 beta p)
// (distinct from 4D Drouffe-Zuber cubic 6 beta u^3 and 4D lattice Monte Carlo).
// At every beta and for every group, an identical unbiased global free-energy minimizer runs
// fixed-point iteration from BOTH p_0 = 0.01 AND p_0 = 0.99 (plus checking p = 0.0 explicitly)
// and returns the unique global minimum of f_G(p; beta).

function mfEvalDelta27(h: number): readonly [number, number] {
  const m = Math.max(h, -0.5 * h, 0)
  const e0 = Math.exp(h - m)
  const e1 = 2 * Math.exp(-0.5 * h - m)
  const e2 = 24 * Math.exp(-m)
  const sum = e0 + e1 + e2
  const logZ = m + Math.log(sum) - Math.log(27)
  const resp = (e0 - 0.5 * e1) / sum
  return [logZ, resp]
}

function mfEval2T(h: number): readonly [number, number] {
  const w: readonly (readonly [number, number])[] = [
    [1, 1],
    [1, -1],
    [6, 0],
    [8, 0.5],
    [8, -0.5],
  ]
  const m = Math.abs(h)
  let sum = 0
  let num = 0
  for (const [cnt, x] of w) {
    const e = cnt * Math.exp(h * x - m)
    sum += e
    num += e * x
  }
  const logZ = m + Math.log(sum) - Math.log(24)
  return [logZ, num / sum]
}

function mfEvalSu2Truncated(h: number, twoJMax: number): readonly [number, number] {
  if (Math.abs(h) < 1e-14) return [0, 0]
  const res = singlePlaqTruncated(0.5 * h, twoJMax)
  return [res.logZ, res.plaq]
}

function mfEvalSu2Haar(h: number): readonly [number, number] {
  if (Math.abs(h) < 1e-12) return [0.125 * h * h, 0.25 * h]
  const res = singlePlaqHaar(0.5 * h)
  return [res.logZ, res.plaq]
}

function mfFreeEnergy(
  beta: number,
  p: number,
  evalFn: (h: number) => readonly [number, number],
): number {
  const [logZ] = evalFn(6 * beta * p)
  return 3 * beta * p * p - logZ
}

function iterateMfFixedPoint(
  beta: number,
  initP: number,
  evalFn: (h: number) => readonly [number, number],
): number {
  let p = initP
  for (let it = 0; it < 600; it += 1) {
    const [, next] = evalFn(6 * beta * p)
    if (Math.abs(next - p) < 1e-14) {
      p = next
      break
    }
    p = next
  }
  return p
}

export interface LiveMfGlobalMin {
  readonly pStar: number
  readonly fStar: number
  readonly fFromHighSeed: number
}

export function minimizeMfFreeEnergy(
  beta: number,
  evalFn: (h: number) => readonly [number, number],
): LiveMfGlobalMin {
  const fZero = mfFreeEnergy(beta, 0, evalFn)
  const pLow = iterateMfFixedPoint(beta, 0.01, evalFn)
  const fLow = mfFreeEnergy(beta, pLow, evalFn)
  const pHigh = iterateMfFixedPoint(beta, 0.99, evalFn)
  const fHigh = mfFreeEnergy(beta, pHigh, evalFn)

  let bestP = 0
  let bestF = fZero
  if (fLow < bestF - 1e-14) {
    bestP = pLow
    bestF = fLow
  }
  if (fHigh < bestF - 1e-14) {
    bestP = pHigh
    bestF = fHigh
  }
  return { pStar: bestP, fStar: bestF, fFromHighSeed: fHigh }
}

function solveDelta27MfBetaC(): readonly [number, number, number] {
  let lo = 1.0
  let hi = 1.2
  for (let it = 0; it < 100; it += 1) {
    const mid = 0.5 * (lo + hi)
    const pMid = iterateMfFixedPoint(mid, 0.99, mfEvalDelta27)
    const fMid = mfFreeEnergy(mid, pMid, mfEvalDelta27)
    if (fMid > 0) {
      lo = mid
    } else {
      hi = mid
    }
  }
  const betaC = 0.5 * (lo + hi)
  const pC = iterateMfFixedPoint(betaC, 0.99, mfEvalDelta27)
  const res = Math.abs(mfFreeEnergy(betaC, pC, mfEvalDelta27))
  return [betaC, pC, res]
}

export interface LiveMf4dSu2PwRow {
  readonly jMax: number
  readonly mfP100: number
  readonly mfP120: number
  readonly mfSmoothDelta: number
  readonly mfP300: number
  readonly mfErr300: number
  readonly mfP600: number
  readonly mfErr600: number
}

export interface LiveMf4dComparison {
  readonly delta27MfBetaC: number
  readonly delta27MfBetaCPHigh: number
  readonly delta27MfBetaCFreeEnergyResidual: number
  readonly delta27MfP100: number
  readonly delta27MfFStar100: number
  readonly delta27MfFHigh100: number
  readonly delta27MfP120: number
  readonly delta27MfFStar120: number
  readonly delta27MfFHigh120: number
  readonly delta27MfPlaqJump: number
  readonly delta27MfP300: number
  readonly delta27MfP600: number
  readonly su2HaarMfP100: number
  readonly su2HaarMfP120: number
  readonly su2HaarMfSmoothDelta: number
  readonly su2HaarMfP300: number
  readonly su2HaarMfP600: number
  readonly sub2tMfP100: number
  readonly sub2tMfP120: number
  readonly sub2tMfSmoothDelta: number
  readonly sub2tMfP300: number
  readonly sub2tMfP600: number
  readonly sub2tMfFreezingErr600: number
  readonly su2PwMfRows: readonly LiveMf4dSu2PwRow[]
}

export function run4dMeanFieldComparisonLive(): LiveMf4dComparison {
  const [d27BetaC, d27BetaCP, d27BetaCRes] = solveDelta27MfBetaC()
  const d27_100 = minimizeMfFreeEnergy(1.0, mfEvalDelta27)
  const d27_120 = minimizeMfFreeEnergy(1.2, mfEvalDelta27)
  const d27_300 = minimizeMfFreeEnergy(3.0, mfEvalDelta27)
  const d27_600 = minimizeMfFreeEnergy(6.0, mfEvalDelta27)

  const h_100 = minimizeMfFreeEnergy(1.0, mfEvalSu2Haar).pStar
  const h_120 = minimizeMfFreeEnergy(1.2, mfEvalSu2Haar).pStar
  const h_300 = minimizeMfFreeEnergy(3.0, mfEvalSu2Haar).pStar
  const h_600 = minimizeMfFreeEnergy(6.0, mfEvalSu2Haar).pStar

  const t2_100 = minimizeMfFreeEnergy(1.0, mfEval2T).pStar
  const t2_120 = minimizeMfFreeEnergy(1.2, mfEval2T).pStar
  const t2_300 = minimizeMfFreeEnergy(3.0, mfEval2T).pStar
  const t2_600 = minimizeMfFreeEnergy(6.0, mfEval2T).pStar

  const su2PwMfRows: LiveMf4dSu2PwRow[] = []
  for (const twoJ of [2, 4, 6, 8]) {
    const p100 = minimizeMfFreeEnergy(1.0, (h) => mfEvalSu2Truncated(h, twoJ)).pStar
    const p120 = minimizeMfFreeEnergy(1.2, (h) => mfEvalSu2Truncated(h, twoJ)).pStar
    const p300 = minimizeMfFreeEnergy(3.0, (h) => mfEvalSu2Truncated(h, twoJ)).pStar
    const p600 = minimizeMfFreeEnergy(6.0, (h) => mfEvalSu2Truncated(h, twoJ)).pStar
    su2PwMfRows.push({
      jMax: 0.5 * twoJ,
      mfP100: p100,
      mfP120: p120,
      mfSmoothDelta: Math.abs(p120 - p100),
      mfP300: p300,
      mfErr300: Math.abs(p300 - h_300),
      mfP600: p600,
      mfErr600: Math.abs(p600 - h_600),
    })
  }

  return {
    delta27MfBetaC: d27BetaC,
    delta27MfBetaCPHigh: d27BetaCP,
    delta27MfBetaCFreeEnergyResidual: d27BetaCRes,
    delta27MfP100: d27_100.pStar,
    delta27MfFStar100: d27_100.fStar,
    delta27MfFHigh100: d27_100.fFromHighSeed,
    delta27MfP120: d27_120.pStar,
    delta27MfFStar120: d27_120.fStar,
    delta27MfFHigh120: d27_120.fFromHighSeed,
    delta27MfPlaqJump: Math.abs(d27_120.pStar - d27_100.pStar),
    delta27MfP300: d27_300.pStar,
    delta27MfP600: d27_600.pStar,
    su2HaarMfP100: h_100,
    su2HaarMfP120: h_120,
    su2HaarMfSmoothDelta: Math.abs(h_120 - h_100),
    su2HaarMfP300: h_300,
    su2HaarMfP600: h_600,
    sub2tMfP100: t2_100,
    sub2tMfP120: t2_120,
    sub2tMfSmoothDelta: Math.abs(t2_120 - t2_100),
    sub2tMfP300: t2_300,
    sub2tMfP600: t2_600,
    sub2tMfFreezingErr600: Math.abs(t2_600 - h_600),
    su2PwMfRows,
  }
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
