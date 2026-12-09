// =================================================================================================
// COVARIANT MULTI-LOOP LORENTZ PROTECTION SIMULATOR (D_4 / {3,4,3,4})
// =================================================================================================
//
// Strictly deterministic (zero RNG), zero external dependencies, strict TypeScript clean.
// Directly mirrors the zero-dependency Rust engine (`code/compute/physics/covariant-multiloop-lorentz-rust/`)
// and the five constructive Lean 4.35.0 headline theorems in
// `code/proof/Vibe/CovariantMultiloopLorentzProtection.lean`:
//   1. Discrete W(F_4) conjugacy (U_f = G^f U_0 G^{-f} and Hurwitz 2T/{+-1} spinor conjugacy) and
//      the discrete Z_12 Ward identity protecting eps = 0 against equivariant perturbations.
//   2. Purely local unitary odometers (12 / 144 and 12 / 144 / 1,728) annihilating single-bond
//      and 3-bank cross-dock phase-lock across all asynchronous offsets with zero spatial disorder.
//   3. All-order 2T/{+-1} Schur-Hurwitz rank-2 projection, explicit 2-loop interacting rainbow
//      self-energy on D_4 / (L D_4), and cyclic O(a^2) vs palindromic O(a^3) BCH scaling.
//   4. Exact |V_1> bare-vacuum period-1 obstruction vs zero-extra-bit W(F_4)^+ bare-dock twists
//      U_B8 = B_8 o U (rank-2 zero, 0 extra bits) and U_C12 = C_12 o U (order 12 on 24 roots,
//      order 6 on 12 lines, exact rank-4 quartic isotropy, 9x rank-2 drop) over exact Z[zeta_9][1/6].
// =================================================================================================

import {
  type C64,
  type Mat4C,
  FRAME_AXES_12,
  G_SQ_QED,
  TWO_PI,
  applyTriality,
  buildFrameDiracHamiltonian,
  buildUnitary48,
  denseUnitarityErrors,
  evalTracelessQuadTensor4,
  linearRegressionSlope,
  mat4cExpMinusI,
  tracelessSym4SpreadAndFrob,
  trialityMatrix,
} from './unitary-local-lorentz-balancing'

export type Mat4R = number[][]

const C_ZERO: C64 = { re: 0, im: 0 }
const C_ONE: C64 = { re: 1, im: 0 }

function cAdd(a: C64, b: C64): C64 {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: C64, b: C64): C64 {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: C64, b: C64): C64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cConj(a: C64): C64 {
  return { re: a.re, im: -a.im }
}
function cScale(a: C64, s: number): C64 {
  return { re: a.re * s, im: a.im * s }
}
function cNormSq(a: C64): number {
  return a.re * a.re + a.im * a.im
}

export function mat4rId(): Mat4R {
  return [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
  ]
}

export function mat4rMul(a: Mat4R, b: Mat4R): Mat4R {
  const out = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = 0
      for (let k = 0; k < 4; k += 1) {
        s += a[i]![k]! * b[k]![j]!
      }
      out[i]![j] = s
    }
  }
  return out
}

export function mat4rTrans(a: Mat4R): Mat4R {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => a[j]![i]!),
  )
}

export function mat4rConj(r: Mat4R, m: Mat4R): Mat4R {
  return mat4rMul(r, mat4rMul(m, mat4rTrans(r)))
}

export function mat4rVec(a: Mat4R, v: readonly [number, number, number, number]): [number, number, number, number] {
  return [
    a[0]![0]! * v[0] + a[0]![1]! * v[1] + a[0]![2]! * v[2] + a[0]![3]! * v[3],
    a[1]![0]! * v[0] + a[1]![1]! * v[1] + a[1]![2]! * v[2] + a[1]![3]! * v[3],
    a[2]![0]! * v[0] + a[2]![1]! * v[1] + a[2]![2]! * v[2] + a[2]![3]! * v[3],
    a[3]![0]! * v[0] + a[3]![1]! * v[1] + a[3]![2]! * v[2] + a[3]![3]! * v[3],
  ]
}

export function mat4cId(): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => (i === j ? C_ONE : C_ZERO)),
  )
}

export function mat4cMul(a: Mat4C, b: Mat4C): Mat4C {
  const out: Mat4C = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      let s = C_ZERO
      for (let k = 0; k < 4; k += 1) {
        s = cAdd(s, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = s
    }
  }
  return out
}

export function mat4cAdd(a: Mat4C, b: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => cAdd(a[i]![j]!, b[i]![j]!)),
  )
}

export function mat4cSub(a: Mat4C, b: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => cSub(a[i]![j]!, b[i]![j]!)),
  )
}

export function mat4cDag(a: Mat4C): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => cConj(a[j]![i]!)),
  )
}

export function mat4cConj(u: Mat4C, m: Mat4C): Mat4C {
  return mat4cMul(u, mat4cMul(m, mat4cDag(u)))
}

export function mat4cFrob(a: Mat4C): number {
  let s = 0
  for (let i = 0; i < 4; i += 1) {
    for (let j = 0; j < 4; j += 1) {
      s += cNormSq(a[i]![j]!)
    }
  }
  return Math.sqrt(s)
}

export function mat4cTrace(a: Mat4C): C64 {
  return cAdd(cAdd(a[0]![0]!, a[1]![1]!), cAdd(a[2]![2]!, a[3]![3]!))
}

export function mat4cPow(a: Mat4C, k: number): Mat4C {
  let acc = mat4cId()
  for (let i = 0; i < k; i += 1) {
    acc = mat4cMul(acc, a)
  }
  return acc
}

export function mat4rToC(a: Mat4R): Mat4C {
  return Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (__, j) => ({ re: a[i]![j]!, im: 0 })),
  )
}

export function f4CoxeterMat12(): Mat4R {
  return [
    [0.5, 0.5, 0.5, 0.5],
    [-0.5, 0.5, 0.5, -0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, -0.5],
  ]
}

export function wf4B8Mat(): Mat4R {
  return [
    [0, 0, 0, -1],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ]
}

export function hurwitzLeftMat(u: readonly [number, number, number, number]): Mat4R {
  const [a, b, c, d] = u
  return [
    [a, -b, -c, -d],
    [b, a, -d, c],
    [c, d, a, -b],
    [d, -c, b, a],
  ]
}

export function hurwitzSpinorUnitary(u: readonly [number, number, number, number]): Mat4C {
  const [a, b, c, d] = u
  const s = mat4cId()
  s[0]![0] = { re: a, im: d }
  s[0]![1] = { re: b, im: c }
  s[1]![0] = { re: -b, im: c }
  s[1]![1] = { re: a, im: -d }
  return s
}

export function denseMul(a: readonly (readonly C64[])[], b: readonly (readonly C64[])[]): C64[][] {
  const n = a.length
  const out: C64[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => C_ZERO))
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const aik = a[i]![k]!
      if (aik.re === 0 && aik.im === 0) continue
      for (let j = 0; j < n; j += 1) {
        out[i]![j] = cAdd(out[i]![j]!, cMul(aik, b[k]![j]!))
      }
    }
  }
  return out
}

export function denseCommutatorFrob(
  a: readonly (readonly C64[])[],
  b: readonly (readonly C64[])[],
): number {
  const ab = denseMul(a, b)
  const ba = denseMul(b, a)
  const n = a.length
  let s = 0
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      s += cNormSq(cSub(ab[i]![j]!, ba[i]![j]!))
    }
  }
  return Math.sqrt(s)
}

export function buildS12Operator48(gMat: Mat4C): C64[][] {
  const s: C64[][] = Array.from({ length: 48 }, () => Array.from({ length: 48 }, () => C_ZERO))
  for (let f = 0; f < 12; f += 1) {
    const fNext = (f + 1) % 12
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        s[fNext * 4 + r]![f * 4 + c] = gMat[r]![c]!
      }
    }
  }
  return s
}

export function buildBlockDiag48(blocks: readonly Mat4C[]): C64[][] {
  const m: C64[][] = Array.from({ length: 48 }, () => Array.from({ length: 48 }, () => C_ZERO))
  for (let f = 0; f < 12; f += 1) {
    const blk = blocks[f]!
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        m[f * 4 + r]![f * 4 + c] = blk[r]![c]!
      }
    }
  }
  return m
}

// =================================================================================================
// PILLAR 1: DISCRETE CONJUGACY & Z_12 WARD IDENTITY LIVE AUDIT
// =================================================================================================

export interface LiveWardResult {
  readonly gOrder12Err: number
  readonly s12U48CommutatorErr: number
  readonly maxIsospectralTraceErr: number
  readonly equivariantCommErr: number
  readonly equivariantEpsEff: number
  readonly equivariantQuadFrobSq: number
  readonly breakingCommErr: number
  readonly breakingEpsEff: number
  readonly breakingQuadFrobSq: number
}

export function runPillar1WardAudit(
  c0Mat: Mat4R,
  lambdaEquiv = 0.05,
  epsBreak = 1e-2,
  m0 = 0.45,
  gSq = G_SQ_QED,
): LiveWardResult {
  const aStep = 0.04
  const h0 = buildFrameDiracHamiltonian({ deltaCOverG2: 0, cMat: c0Mat }, [0.12, 0.05, -0.03], m0, gSq)
  const u0 = mat4cExpMinusI(h0, aStep)
  const gMat = mat4rToC(f4CoxeterMat12())
  const gOrder12Err = mat4cFrob(mat4cSub(mat4cPow(gMat, 12), mat4cId()))

  const gPows: Mat4C[] = [mat4cId()]
  for (let f = 1; f < 12; f += 1) {
    gPows.push(mat4cMul(gPows[f - 1]!, gMat))
  }
  const hConj: Mat4C[] = []
  const uConj: Mat4C[] = []
  const trU0 = [1, 2, 3, 4].map((k) => mat4cTrace(mat4cPow(u0, k)))
  let maxIso = 0
  for (let f = 0; f < 12; f += 1) {
    hConj.push(mat4cConj(gPows[f]!, h0))
    const uf = mat4cConj(gPows[f]!, u0)
    uConj.push(uf)
    for (let k = 1; k <= 4; k += 1) {
      const diff = cSub(mat4cTrace(mat4cPow(uf, k)), trU0[k - 1]!)
      const mag = Math.sqrt(cNormSq(diff))
      if (mag > maxIso) maxIso = mag
    }
  }
  const u48 = buildUnitary48(uConj, 1)
  const uErrs = denseUnitarityErrors(u48)
  if (uErrs.leftErr > 1e-12) {
    throw new Error(`Conjugated U48 unitarity check failed: ${uErrs.leftErr}`)
  }
  const s12 = buildS12Operator48(gMat)
  const s12U48CommutatorErr = denseCommutatorFrob(s12, u48)

  const dh0: Mat4C = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
  dh0[0]![0] = { re: 0.41, im: 0 }
  dh0[1]![1] = { re: -0.17, im: 0 }
  dh0[2]![2] = { re: 0.29, im: 0 }
  dh0[3]![3] = { re: -0.53, im: 0 }
  dh0[0]![1] = { re: 0.13, im: -0.07 }
  dh0[1]![0] = cConj(dh0[0]![1]!)
  dh0[2]![3] = { re: -0.11, im: 0.19 }
  dh0[3]![2] = cConj(dh0[2]![3]!)

  const eqBlocks: Mat4C[] = []
  const eqRates: number[] = []
  for (let f = 0; f < 12; f += 1) {
    const df = mat4cConj(gPows[f]!, dh0).map((row) => row.map((v) => cScale(v, lambdaEquiv)))
    eqBlocks.push(df)
    eqRates.push(mat4cFrob(mat4cAdd(hConj[f]!, df)))
  }
  const eqComm = denseCommutatorFrob(s12, buildBlockDiag48(eqBlocks))
  const eqSum = eqRates.reduce((a, b) => a + b, 0)
  const eqW = eqRates.map((r) => r / eqSum)
  const eqQuad = evalTracelessQuadTensor4(eqW)

  const brBlocks: Mat4C[] = []
  const brRates: number[] = []
  for (let f = 0; f < 12; f += 1) {
    const sc = f === 0 ? 12 * epsBreak : -(12 / 11) * epsBreak
    const df = hConj[f]!.map((row) => row.map((v) => cScale(v, sc)))
    brBlocks.push(df)
    brRates.push(mat4cFrob(mat4cAdd(hConj[f]!, df)))
  }
  const brComm = denseCommutatorFrob(s12, buildBlockDiag48(brBlocks))
  const brSum = brRates.reduce((a, b) => a + b, 0)
  const brW = brRates.map((r) => r / brSum)
  const brQuad = evalTracelessQuadTensor4(brW)

  return {
    gOrder12Err,
    s12U48CommutatorErr,
    maxIsospectralTraceErr: maxIso,
    equivariantCommErr: eqComm,
    equivariantEpsEff: Math.abs(eqW[0]! - 1 / 12),
    equivariantQuadFrobSq: eqQuad.frobSq,
    breakingCommErr: brComm,
    breakingEpsEff: Math.abs(brW[0]! - 1 / 12),
    breakingQuadFrobSq: brQuad.frobSq,
  }
}

// =================================================================================================
// PILLAR 2: PURELY LOCAL UNITARY ODOMETERS (12 / 144 & 12 / 144 / 1,728)
// =================================================================================================

export function bankAFrame(fx0: number, t: number): number {
  return (fx0 + t) % 12
}

export function bankBFrame(gy0: number, t: number): number {
  const g = (gy0 + t) % 144
  return (g + Math.floor(g / 12)) % 12
}

export function bankCFrame(hz0: number, t: number): number {
  const h = (hz0 + t) % 1728
  return (h + Math.floor(h / 12) + Math.floor(h / 144)) % 12
}

export function verifyTwoBankOdometerAll1728(): {
  readonly tested: number
  readonly passed: number
} {
  let passed = 0
  for (let fx0 = 0; fx0 < 12; fx0 += 1) {
    for (let gy0 = 0; gy0 < 144; gy0 += 1) {
      const seen = new Uint8Array(144)
      for (let t = 0; t < 144; t += 1) {
        const idx = bankAFrame(fx0, t) * 12 + bankBFrame(gy0, t)
        seen[idx] = seen[idx]! + 1
      }
      if (seen.every((c) => c === 1)) passed += 1
    }
  }
  return { tested: 1728, passed }
}

export function verifyThreeBankOdometerOffsets(
  offsets: readonly (readonly [number, number, number])[],
): {
  readonly tested: number
  readonly passed: number
  readonly marginalsExact: boolean
} {
  let passed = 0
  let marginalsExact = true
  for (const [fx0, gy0, hz0] of offsets) {
    const seen = new Uint8Array(1728)
    const ab = new Uint16Array(144)
    const ac = new Uint16Array(144)
    const bc = new Uint16Array(144)
    for (let t = 0; t < 1728; t += 1) {
      const a = bankAFrame(fx0, t)
      const b = bankBFrame(gy0, t)
      const c = bankCFrame(hz0, t)
      const idx = (a * 12 + b) * 12 + c
      seen[idx] = seen[idx]! + 1
      ab[a * 12 + b] = ab[a * 12 + b]! + 1
      ac[a * 12 + c] = ac[a * 12 + c]! + 1
      bc[b * 12 + c] = bc[b * 12 + c]! + 1
    }
    if (seen.every((v) => v === 1)) passed += 1
    if (!ab.every((v) => v === 12) || !ac.every((v) => v === 12) || !bc.every((v) => v === 12)) {
      marginalsExact = false
    }
  }
  return { tested: offsets.length, passed, marginalsExact }
}

// =================================================================================================
// PILLAR 3: ALL-ORDER HURWITZ PROJECTION, 2-LOOP L=4 BZ CHECK & BCH SCALING
// =================================================================================================

export function verifyAllOrderHurwitzSym2(): number {
  const r12 = FRAME_AXES_12.map((u) => hurwitzLeftMat(u))
  let maxErr = 0
  for (let a = 0; a < 4; a += 1) {
    for (let b = a; b < 4; b += 1) {
      const tMat = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      if (a === b) {
        tMat[a]![a] = 1
      } else {
        tMat[a]![b] = 0.5
        tMat[b]![a] = 0.5
      }
      const avg = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (const r of r12) {
        const rt = mat4rConj(r, tMat)
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            avg[i]![j] = avg[i]![j]! + rt[i]![j]! / 12
          }
        }
      }
      const tr4 = (tMat[0]![0]! + tMat[1]![1]! + tMat[2]![2]! + tMat[3]![3]!) / 4
      for (let i = 0; i < 4; i += 1) {
        for (let j = 0; j < 4; j += 1) {
          const err = Math.abs(avg[i]![j]! - (i === j ? tr4 : 0))
          if (err > maxErr) maxErr = err
        }
      }
    }
  }
  return maxErr
}

interface BzPointCache {
  readonly sLab: [number, number, number, number][]
  readonly mk: number[]
  readonly dfk: number[]
  readonly dg: number[]
  readonly gLab: [number, number, number, number][]
  readonly dgGrad: [number, number, number, number][]
  readonly mGrad: [number, number, number, number][]
  readonly sGrad: Mat4R[]
  readonly dfGrad: [number, number, number, number][]
}

function evalLapJet2(
  axis: number,
  p: readonly [number, number, number, number],
): { readonly lap: number; readonly g: [number, number, number, number]; readonly h: Mat4R } {
  let lap = 2 * (1 - Math.cos(p[axis]!))
  const g: [number, number, number, number] = [0, 0, 0, 0]
  const h: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  g[axis] = 2 * Math.sin(p[axis]!)
  h[axis]![axis] = 2 * Math.cos(p[axis]!)
  const sp: number[] = []
  for (let mu = 0; mu < 4; mu += 1) {
    if (mu !== axis) sp.push(mu)
  }
  for (let a = 0; a < 3; a += 1) {
    for (let b = a + 1; b < 3; b += 1) {
      const ia = sp[a]!
      const ib = sp[b]!
      const dp = p[ia]! + p[ib]!
      const dm = p[ia]! - p[ib]!
      const spS = Math.sin(dp)
      const smS = Math.sin(dm)
      const spC = Math.cos(dp)
      const smC = Math.cos(dm)
      lap += 0.5 * (2 - spC - smC)
      g[ia] = g[ia]! + 0.5 * (spS + smS)
      g[ib] = g[ib]! + 0.5 * (spS - smS)
      const haa = 0.5 * (spC + smC)
      const hab = 0.5 * (spC - smC)
      h[ia]![ia] = h[ia]![ia]! + haa
      h[ib]![ib] = h[ib]![ib]! + haa
      h[ia]![ib] = h[ia]![ib]! + hab
      h[ib]![ia] = h[ib]![ia]! + hab
    }
  }
  return { lap, g, h }
}

export function evalLiveTwoLoopRainbowL4(
  m0 = 0.45,
  mPh = 0.35,
): {
  readonly fixedSingleFrameDcOverG4: number
  readonly singleSite12CycleDcOverG4: number
  readonly odometer3BankDcOverG4: number
} {
  const lSize = 4
  const step = TWO_PI / lSize
  const coords: [number, number, number, number][] = []
  const momenta: [number, number, number, number][] = []
  for (let n0 = 0; n0 < lSize; n0 += 1) {
    for (let n1 = 0; n1 < lSize; n1 += 1) {
      for (let n2 = 0; n2 < lSize; n2 += 1) {
        const par = (n0 + n1 + n2) & 1
        for (let m3 = 0; m3 < lSize; m3 += 1) {
          const n3 = 2 * m3 + par
          coords.push([n0, n1, n2, n3])
          momenta.push([step * n0, step * n1, step * n2, step * n3])
        }
      }
    }
  }
  const n = momenta.length
  const invN = 1 / n
  const addIdx = (i: number, j: number): number => {
    const a = coords[i]!
    const b = coords[j]!
    const v0 = a[0] + b[0]
    const v1 = a[1] + b[1]
    const v2 = a[2] + b[2]
    const v3 = a[3] + b[3]
    const q0 = Math.floor(v0 / lSize)
    const r0 = v0 - lSize * q0
    const q1 = Math.floor(v1 / lSize)
    const r1 = v1 - lSize * q1
    const q2 = Math.floor(v2 / lSize)
    const r2 = v2 - lSize * q2
    const adj3 = v3 - lSize * (q0 + q1 + q2)
    const r3 = ((adj3 % (2 * lSize)) + 2 * lSize) % (2 * lSize)
    return ((r0 * lSize + r1) * lSize + r2) * lSize + (r3 >> 1)
  }

  const caches: BzPointCache[] = []
  for (let f = 0; f < 12; f += 1) {
    const tri = Math.floor(f / 4)
    const axis = f % 4
    const rMat = trialityMatrix(tri)
    const sLab: [number, number, number, number][] = []
    const mk: number[] = []
    const dfk: number[] = []
    const dg: number[] = []
    const gLab: [number, number, number, number][] = []
    const dgGrad: [number, number, number, number][] = []
    const mGrad: [number, number, number, number][] = []
    const sGrad: Mat4R[] = []
    const dfGrad: [number, number, number, number][] = []
    for (const k of momenta) {
      const kf = applyTriality(tri, k)
      const { lap, g: gf, h: hf } = evalLapJet2(axis, kf)
      const gl: [number, number, number, number] = [0, 0, 0, 0]
      for (let mu = 0; mu < 4; mu += 1) {
        let acc = 0
        for (let i = 0; i < 4; i += 1) acc += rMat[i]![mu]! * gf[i]!
        gl[mu] = acc
      }
      const hl: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
      for (let mu = 0; mu < 4; mu += 1) {
        for (let nu = 0; nu < 4; nu += 1) {
          let acc = 0
          for (let i = 0; i < 4; i += 1) {
            for (let j = 0; j < 4; j += 1) acc += rMat[i]![mu]! * rMat[j]![nu]! * hf[i]![j]!
          }
          hl[mu]![nu] = acc
        }
      }
      const sl: [number, number, number, number] = [0.5 * gl[0], 0.5 * gl[1], 0.5 * gl[2], 0.5 * gl[3]]
      const mg: [number, number, number, number] = [0.5 * gl[0], 0.5 * gl[1], 0.5 * gl[2], 0.5 * gl[3]]
      const sg: Mat4R = hl.map((row) => row.map((v) => 0.5 * v))
      const mVal = m0 + 0.5 * lap
      const dfVal = sl[0] * sl[0] + sl[1] * sl[1] + sl[2] * sl[2] + sl[3] * sl[3] + mVal * mVal
      const dgVal = 1 / (lap + mPh * mPh)
      const dgSq = dgVal * dgVal
      const dgg: [number, number, number, number] = [
        -dgSq * gl[0],
        -dgSq * gl[1],
        -dgSq * gl[2],
        -dgSq * gl[3],
      ]
      const dfg: [number, number, number, number] = [0, 0, 0, 0]
      for (let mu = 0; mu < 4; mu += 1) {
        let acc = mVal * mg[mu]!
        for (let a = 0; a < 4; a += 1) acc += sl[a]! * sg[a]![mu]!
        dfg[mu] = 2 * acc
      }
      sLab.push(sl)
      mk.push(mVal)
      dfk.push(dfVal)
      dg.push(dgVal)
      gLab.push(gl)
      dgGrad.push(dgg)
      mGrad.push(mg)
      sGrad.push(sg)
      dfGrad.push(dfg)
    }
    caches.push({ sLab, mk, dfk, dg, gLab, dgGrad, mGrad, sGrad, dfGrad })
  }

  // Exact 1-loop polarization bubble Pi_b(k) and analytic grad Pi_b(k)
  const piVal: number[][] = Array.from({ length: 12 }, () => new Array<number>(n).fill(0))
  const piGrad: [number, number, number, number][][] = Array.from({ length: 12 }, () =>
    Array.from({ length: n }, () => [0, 0, 0, 0]),
  )
  for (let b = 0; b < 12; b += 1) {
    const cb = caches[b]!
    for (let kIdx = 0; kIdx < n; kIdx += 1) {
      let accP = 0
      const accG: [number, number, number, number] = [0, 0, 0, 0]
      for (let qIdx = 0; qIdx < n; qIdx += 1) {
        const qk = addIdx(qIdx, kIdx)
        const mq = cb.mk[qIdx]!
        const sq = cb.sLab[qIdx]!
        const pref = 4 / cb.dfk[qIdx]!
        const mqk = cb.mk[qk]!
        const sqk = cb.sLab[qk]!
        const invQk = 1 / cb.dfk[qk]!
        const invQk2 = invQk * invQk
        const num = mq * mqk - (sq[0] * sqk[0] + sq[1] * sqk[1] + sq[2] * sqk[2] + sq[3] * sqk[3])
        accP += pref * num * invQk
        const mg = cb.mGrad[qk]!
        const sg = cb.sGrad[qk]!
        const dfg = cb.dfGrad[qk]!
        for (let mu = 0; mu < 4; mu += 1) {
          const numG =
            mq * mg[mu]! -
            (sq[0] * sg[0]![mu]! +
              sq[1] * sg[1]![mu]! +
              sq[2] * sg[2]![mu]! +
              sq[3] * sg[3]![mu]!)
          accG[mu] = accG[mu]! + pref * (numG * invQk - num * dfg[mu]! * invQk2)
        }
      }
      piVal[b]![kIdx] = accP * invN
      piGrad[b]![kIdx] = [accG[0] * invN, accG[1] * invN, accG[2] * invN, accG[3] * invN]
    }
  }

  const evalTriple = (a: number, b: number, c: number): Mat4R => {
    const ca = caches[a]!
    const cc = caches[c]!
    const m: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let k = 0; k < n; k += 1) {
      const pref = -2 / ca.dfk[k]!
      const sa = ca.sLab[k]!
      const dg = cc.dg[k]!
      const dg2 = dg * dg
      const dg3 = dg2 * dg
      const pv = piVal[b]![k]!
      const pg = piGrad[b]![k]!
      const gl = cc.gLab[k]!
      for (let nu = 0; nu < 4; nu += 1) {
        const fn = pref * sa[nu]!
        for (let mu = 0; mu < 4; mu += 1) {
          const dm = pg[mu]! * dg2 - 2 * pv * gl[mu]! * dg3
          m[nu]![mu] = m[nu]![mu]! + fn * dm
        }
      }
    }
    return Array.from({ length: 4 }, (_, mu) =>
      Array.from({ length: 4 }, (__, nu) => 0.5 * (m[mu]![nu]! + m[nu]![mu]!) * invN),
    )
  }

  const c000 = evalTriple(0, 0, 0)
  const fixedDc = tracelessSym4SpreadAndFrob(c000).spread
  const singleAvg: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let f = 0; f < 12; f += 1) {
    const cf = evalTriple(f, f, f)
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) singleAvg[i]![j] = singleAvg[i]![j]! + cf[i]![j]! / 12
    }
  }
  const singleDc = tracelessSym4SpreadAndFrob(singleAvg).spread

  // Sum over all 1,728 odometer triples (via exact sum over a,b,c visited by odometer)
  const odoAvg: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const cCache: Mat4R[] = []
  for (let a = 0; a < 12; a += 1) {
    for (let b = 0; b < 12; b += 1) {
      for (let c = 0; c < 12; c += 1) {
        cCache.push(evalTriple(a, b, c))
      }
    }
  }
  for (let t = 0; t < 1728; t += 1) {
    const a = bankAFrame(5, t)
    const b = bankBFrame(61, t)
    const c = bankCFrame(403, t)
    const ct = cCache[(a * 12 + b) * 12 + c]!
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) odoAvg[i]![j] = odoAvg[i]![j]! + ct[i]![j]! / 1728
    }
  }
  const odoDc = tracelessSym4SpreadAndFrob(odoAvg).spread

  return {
    fixedSingleFrameDcOverG4: fixedDc,
    singleSite12CycleDcOverG4: singleDc,
    odometer3BankDcOverG4: odoDc,
  }
}

export function evalBchScalingSweep(
  cFrames: readonly Mat4R[],
  m0 = 0.45,
  gSq = G_SQ_QED,
): {
  readonly cyclicUnitarySlope: number
  readonly palindromicUnitarySlope: number
  readonly suppressionAt002: number
} {
  const p3: readonly [number, number, number] = [0.12, 0.05, -0.03]
  const hFrames = cFrames.map((cm) =>
    buildFrameDiracHamiltonian({ deltaCOverG2: 0, cMat: cm }, p3, m0, gSq),
  )
  const hBar: Mat4C = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => C_ZERO))
  for (const hf of hFrames) {
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) hBar[i]![j] = cAdd(hBar[i]![j]!, cScale(hf[i]![j]!, 1 / 12))
    }
  }
  const steps = [0.16, 0.08, 0.04, 0.02]
  const xs: number[] = []
  const ysC: number[] = []
  const ysP: number[] = []
  let supp002 = 0
  for (const a of steps) {
    const uStep = hFrames.map((hf) => mat4cExpMinusI(hf, a))
    const uHalf = hFrames.map((hf) => mat4cExpMinusI(hf, 0.5 * a))
    let uCyc = mat4cId()
    for (let f = 0; f < 12; f += 1) uCyc = mat4cMul(uStep[f]!, uCyc)
    let uPal = mat4cId()
    for (let f = 0; f < 12; f += 1) uPal = mat4cMul(uHalf[f]!, uPal)
    for (let f = 11; f >= 0; f -= 1) uPal = mat4cMul(uHalf[f]!, uPal)
    const uBar = mat4cExpMinusI(hBar, 12 * a)
    const eC = mat4cFrob(mat4cSub(uCyc, uBar))
    const eP = mat4cFrob(mat4cSub(uPal, uBar))
    xs.push(Math.log(a))
    ysC.push(Math.log(eC))
    ysP.push(Math.log(eP))
    if (a === 0.02) supp002 = eC / eP
  }
  return {
    cyclicUnitarySlope: linearRegressionSlope(xs, ysC),
    palindromicUnitarySlope: linearRegressionSlope(xs, ysP),
    suppressionAt002: supp002,
  }
}

// =================================================================================================
// PILLAR 4: ZERO-EXTRA-BIT BARE-DOCK TWISTS (B_8 & C_12) & |V_1> OBSTRUCTION
// =================================================================================================

export function buildD4Roots(): readonly (readonly [number, number, number, number])[] {
  const out: [number, number, number, number][] = []
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          out.push(v)
        }
      }
    }
  }
  return out
}

export function buildOppSlots(
  roots: readonly (readonly [number, number, number, number])[],
): readonly number[] {
  return roots.map((r) =>
    roots.findIndex(
      (o) => o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3],
    ),
  )
}

export function rootPermFromMat(
  m: Mat4R,
  roots: readonly (readonly [number, number, number, number])[],
): readonly number[] {
  return roots.map((r) => {
    const w = mat4rVec(m, r)
    const wi: [number, number, number, number] = [
      Math.round(w[0]),
      Math.round(w[1]),
      Math.round(w[2]),
      Math.round(w[3]),
    ]
    const idx = roots.findIndex(
      (o) => o[0] === wi[0] && o[1] === wi[1] && o[2] === wi[2] && o[3] === wi[3],
    )
    if (idx < 0) throw new Error('Matrix does not preserve D_4 roots')
    return idx
  })
}

export function permOrder24(perm: readonly number[]): number {
  let cur = Array.from({ length: 24 }, (_, i) => i)
  for (let k = 1; k <= 24; k += 1) {
    cur = cur.map((x) => perm[x]!)
    if (cur.every((v, i) => v === i)) return k
  }
  return 0
}

export interface LiveBareTwistSummary {
  readonly c12RootOrder: number
  readonly b8RootOrder: number
  readonly c12PreservesAntipodes: boolean
  readonly b8PreservesAntipodes: boolean
  readonly c12Rank2E0FrobSq: number
  readonly c12Rank4MaxErr: number
  readonly b8Rank2E0FrobSq: number
  readonly b8OneLoopDcOverG2: number
}

export function runBareTwistLiveCheck(c0Mat: Mat4R): LiveBareTwistSummary {
  const roots = buildD4Roots()
  const opp = buildOppSlots(roots)
  const c12 = f4CoxeterMat12()
  const b8 = wf4B8Mat()
  const pC12 = rootPermFromMat(c12, roots)
  const pB8 = rootPermFromMat(b8, roots)

  const c12Antipodes = pC12.every((img, s) => pC12[opp[s]!]! === opp[img]!)
  const b8Antipodes = pB8.every((img, s) => pB8[opp[s]!]! === opp[img]!)

  const c12Avg: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  let v: [number, number, number, number] = [1, 0, 0, 0]
  for (let t = 0; t < 12; t += 1) {
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) c12Avg[i]![j] = c12Avg[i]![j]! + (v[i]! * v[j]!) / 12
    }
    v = mat4rVec(c12, v)
  }
  const c12Rank2E0FrobSq = tracelessSym4SpreadAndFrob(c12Avg).frobSq

  const testK: readonly [number, number, number, number] = [0.7, -1.1, 0.3, 1.9]
  const n2 = testK[0] ** 2 + testK[1] ** 2 + testK[2] ** 2 + testK[3] ** 2
  let qSum = 0
  let kv: [number, number, number, number] = [...testK]
  for (let t = 0; t < 12; t += 1) {
    qSum += (kv[0] ** 4 + kv[1] ** 4 + kv[2] ** 4 + kv[3] ** 4) / 12
    kv = mat4rVec(c12, kv)
  }
  const c12Rank4MaxErr = Math.abs(qSum / (n2 * n2) - 0.5)

  const b8Avg: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  const b8CAvg: Mat4R = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  let pPow = mat4rId()
  for (let t = 0; t < 8; t += 1) {
    const col0 = [pPow[0]![0]!, pPow[1]![0]!, pPow[2]![0]!, pPow[3]![0]!]
    const rc = mat4rConj(pPow, c0Mat)
    for (let i = 0; i < 4; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        b8Avg[i]![j] = b8Avg[i]![j]! + (col0[i]! * col0[j]!) / 8
        b8CAvg[i]![j] = b8CAvg[i]![j]! + rc[i]![j]! / 8
      }
    }
    pPow = mat4rMul(b8, pPow)
  }
  const b8Rank2E0FrobSq = tracelessSym4SpreadAndFrob(b8Avg).frobSq
  const b8OneLoopDcOverG2 = tracelessSym4SpreadAndFrob(b8CAvg).spread

  return {
    c12RootOrder: permOrder24(pC12),
    b8RootOrder: permOrder24(pB8),
    c12PreservesAntipodes: c12Antipodes,
    b8PreservesAntipodes: b8Antipodes,
    c12Rank2E0FrobSq,
    c12Rank4MaxErr,
    b8Rank2E0FrobSq,
    b8OneLoopDcOverG2,
  }
}
