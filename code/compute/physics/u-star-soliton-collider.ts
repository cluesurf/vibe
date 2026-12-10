// Independent Zero-Dependency TypeScript Mirror:
// Ab Initio 4D U_* Topological Soliton Collider
//
// Strictly deterministic (zero Math.random, zero external dependencies), strict TypeScript.
// Mirrors `code/compute/physics/u-star-soliton-collider-rust/src/main.rs` across:
//   0. Exact BigInt Z[zeta_9][1/6] cyclotomic checkpoint for canonical U_* coins D and C = D^2.
//   1. Explicit 243-dim Z_3 Kogut-Susskind meson+link Gauss law ([H, G_v] = 0, [U, G_v] = 0),
//      moving 1D Z_3 flux-tube soliton relativistic dispersion omega(K)^2 = m_eff^2 + c_eff^2 K^2,
//      live wavepacket v_g, candid g_conf threshold scan, and analytic 4D D_4 vs Z^4 isotropy lift.
//   2. Reduced 1D 2-component chiral 2-soliton unitary scattering collider with prescribed 3-site
//      channel potentials (exact 2x2 Redheffer-Schur S-matrix, S^H S = I, optical theorem,
//      Wigner-Smith time delay, bound-molecule spectrum in mass gap, live wavepacket collisions).
//   3. Live adiabatic topological spin-statistics exchange braiding on a 4-vertex T-junction
//      with an explicitly prescribed 2T = SL(2, 3) gauge connection: spinor rho_2 (-1, phase pi)
//      vs integer-spin adjoint boson rho_3 on A_4 = 2T/{+-1} (+1, phase 0).

const PI = Math.PI
const SOLITON_MASS_M0 = 0.35
const SOLITON_VEL_V = 0.95
const SOLITON_WILSON_R = 0.08
const SOLITON_GB = 0.12
const SOLITON_NSUB = 4
const SOLITON_DT = 0.25
const COLL_THETA_M = 0.55

// ============================================================================
// 0. Exact BigInt Z[zeta_9][1/6] Cyclotomic Ring Checkpoint
// ============================================================================

type Z9 = readonly [bigint, bigint, bigint, bigint, bigint, bigint]

const Z9_ZERO: Z9 = [0n, 0n, 0n, 0n, 0n, 0n]
const Z9_ONE: Z9 = [1n, 0n, 0n, 0n, 0n, 0n]
const Z9_OMEGA: Z9 = [0n, 0n, 0n, 1n, 0n, 0n]

function addZ9(a: Z9, b: Z9): Z9 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}

function subZ9(a: Z9, b: Z9): Z9 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4], a[5] - b[5]]
}

function scaleZ9(k: bigint, a: Z9): Z9 {
  return [k * a[0], k * a[1], k * a[2], k * a[3], k * a[4], k * a[5]]
}

function conjZ9(a: Z9): Z9 {
  return [a[0] - a[3], -a[2], -a[1], -a[3], a[5] - a[2], a[4] - a[1]]
}

function mulZ9(a: Z9, b: Z9): Z9 {
  const p = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      p[i + j] = p[i + j]! + a[i]! * b[j]!
    }
  }
  return [
    p[0]! - p[6]! + p[9]!,
    p[1]! - p[7]! + p[10]!,
    p[2]! - p[8]!,
    p[3]! - p[6]!,
    p[4]! - p[7]!,
    p[5]! - p[8]!,
  ]
}

function eqZ9(a: Z9, b: Z9): boolean {
  for (let i = 0; i < 6; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

export interface CyclotomicCheckpointTS {
  readonly dUnitarityExactZeroDrift: boolean
  readonly dSqEqCExact: boolean
  readonly cUnitarityExactZeroDrift: boolean
}

export function verifyCyclotomicUStarCoinsTS(): CyclotomicCheckpointTS {
  const d00 = addZ9(scaleZ9(2n, Z9_ONE), Z9_OMEGA)
  const d01 = scaleZ9(-1n, Z9_OMEGA)
  const dMat: readonly (readonly Z9[])[] = [
    [d00, d01],
    [d01, d00],
  ]

  const c00 = addZ9(Z9_ONE, Z9_OMEGA)
  const c01 = subZ9(Z9_ONE, Z9_OMEGA)
  const cMat: readonly (readonly Z9[])[] = [
    [c00, c01],
    [c01, c00],
  ]

  let dUnitOk = true
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const entry = addZ9(
        mulZ9(conjZ9(dMat[0]![i]!), dMat[0]![j]!),
        mulZ9(conjZ9(dMat[1]![i]!), dMat[1]![j]!),
      )
      const expected = i === j ? scaleZ9(4n, Z9_ONE) : Z9_ZERO
      if (!eqZ9(entry, expected)) dUnitOk = false
    }
  }

  let dSqOk = true
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const entry = addZ9(
        mulZ9(dMat[i]![0]!, dMat[0]![j]!),
        mulZ9(dMat[i]![1]!, dMat[1]![j]!),
      )
      const expected = scaleZ9(2n, cMat[i]![j]!)
      if (!eqZ9(entry, expected)) dSqOk = false
    }
  }

  let cUnitOk = true
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const entry = addZ9(
        mulZ9(conjZ9(cMat[0]![i]!), cMat[0]![j]!),
        mulZ9(conjZ9(cMat[1]![i]!), cMat[1]![j]!),
      )
      const expected = i === j ? scaleZ9(4n, Z9_ONE) : Z9_ZERO
      if (!eqZ9(entry, expected)) cUnitOk = false
    }
  }

  return {
    dUnitarityExactZeroDrift: dUnitOk,
    dSqEqCExact: dSqOk,
    cUnitarityExactZeroDrift: cUnitOk,
  }
}

// ============================================================================
// 1. Flat Float64Array Complex Helpers (Zero GC Pressure)
// ============================================================================

interface CVec {
  readonly re: Float64Array
  readonly im: Float64Array
}

function allocCVec(n: number): CVec {
  return { re: new Float64Array(n), im: new Float64Array(n) }
}

function zeroCVec(v: CVec): void {
  v.re.fill(0)
  v.im.fill(0)
}

function copyCVec(dst: CVec, src: CVec): void {
  dst.re.set(src.re)
  dst.im.set(src.im)
}

function norm2CVec(v: CVec): number {
  let s = 0
  const re = v.re
  const im = v.im
  for (let i = 0; i < re.length; i++) {
    const r = re[i]!
    const m = im[i]!
    s += r * r + m * m
  }
  return Math.sqrt(s)
}

function normalizeCVec(v: CVec): void {
  const n = norm2CVec(v)
  if (n > 0) {
    const inv = 1 / n
    const re = v.re
    const im = v.im
    for (let i = 0; i < re.length; i++) {
      re[i] = re[i]! * inv
      im[i] = im[i]! * inv
    }
  }
}

function innerCVec(a: CVec, b: CVec): [number, number] {
  let sr = 0
  let si = 0
  const ar = a.re
  const ai = a.im
  const br = b.re
  const bi = b.im
  for (let i = 0; i < ar.length; i++) {
    const aR = ar[i]!
    const aI = ai[i]!
    const bR = br[i]!
    const bI = bi[i]!
    sr += aR * bR + aI * bI
    si += aR * bI - aI * bR
  }
  return [sr, si]
}

function matVecC(mRe: Float64Array, mIm: Float64Array, v: CVec, n: number): CVec {
  const out = allocCVec(n)
  const vr = v.re
  const vi = v.im
  for (let i = 0; i < n; i++) {
    let sr = 0
    let si = 0
    const row = i * n
    for (let j = 0; j < n; j++) {
      const aR = mRe[row + j]!
      const aI = mIm[row + j]!
      const bR = vr[j]!
      const bI = vi[j]!
      sr += aR * bR - aI * bI
      si += aR * bI + aI * bR
    }
    out.re[i] = sr
    out.im[i] = si
  }
  return out
}

function solveLinearC(
  aReIn: Float64Array,
  aImIn: Float64Array,
  b: CVec,
  n: number,
): CVec {
  const aRe = Float64Array.from(aReIn)
  const aIm = Float64Array.from(aImIn)
  const bRe = Float64Array.from(b.re)
  const bIm = Float64Array.from(b.im)
  for (let col = 0; col < n; col++) {
    let pivRow = col
    let pivVal = aRe[col * n + col]! ** 2 + aIm[col * n + col]! ** 2
    for (let row = col + 1; row < n; row++) {
      const idx = row * n + col
      const v = aRe[idx]! ** 2 + aIm[idx]! ** 2
      if (v > pivVal) {
        pivVal = v
        pivRow = row
      }
    }
    if (pivRow !== col) {
      for (let k = col; k < n; k++) {
        const i1 = col * n + k
        const i2 = pivRow * n + k
        let t = aRe[i1]!
        aRe[i1] = aRe[i2]!
        aRe[i2] = t
        t = aIm[i1]!
        aIm[i1] = aIm[i2]!
        aIm[i2] = t
      }
      let t = bRe[col]!
      bRe[col] = bRe[pivRow]!
      bRe[pivRow] = t
      t = bIm[col]!
      bIm[col] = bIm[pivRow]!
      bIm[pivRow] = t
    }
    const dR = aRe[col * n + col]!
    const dI = aIm[col * n + col]!
    const dDen = dR * dR + dI * dI
    for (let row = col + 1; row < n; row++) {
      const rOff = row * n
      const cOff = col * n
      const eR = aRe[rOff + col]!
      const eI = aIm[rOff + col]!
      if (eR === 0 && eI === 0) continue
      const fR = (eR * dR + eI * dI) / dDen
      const fI = (eI * dR - eR * dI) / dDen
      aRe[rOff + col] = 0
      aIm[rOff + col] = 0
      for (let k = col + 1; k < n; k++) {
        const cR = aRe[cOff + k]!
        const cI = aIm[cOff + k]!
        aRe[rOff + k] = aRe[rOff + k]! - (fR * cR - fI * cI)
        aIm[rOff + k] = aIm[rOff + k]! - (fR * cI + fI * cR)
      }
      bRe[row] = bRe[row]! - (fR * bRe[col]! - fI * bIm[col]!)
      bIm[row] = bIm[row]! - (fR * bIm[col]! + fI * bRe[col]!)
    }
  }
  const x = allocCVec(n)
  for (let i = n - 1; i >= 0; i--) {
    let sR = bRe[i]!
    let sI = bIm[i]!
    const rOff = i * n
    for (let k = i + 1; k < n; k++) {
      const aR = aRe[rOff + k]!
      const aI = aIm[rOff + k]!
      const xR = x.re[k]!
      const xI = x.im[k]!
      sR -= aR * xR - aI * xI
      sI -= aR * xI + aI * xR
    }
    const dR = aRe[rOff + i]!
    const dI = aIm[rOff + i]!
    const dDen = dR * dR + dI * dI
    x.re[i] = (sR * dR + sI * dI) / dDen
    x.im[i] = (sI * dR - sR * dI) / dDen
  }
  return x
}

const TWO_PI_3 = (2 * PI) / 3
const INV_SQRT3 = 1 / Math.sqrt(3)
const W_RE = Math.cos(TWO_PI_3)
const W_IM = Math.sin(TWO_PI_3)
const W2_RE = Math.cos(-TWO_PI_3)
const W2_IM = Math.sin(-TWO_PI_3)

function applyZ3WindingUnitary(
  v: CVec,
  i0: number,
  i1: number,
  i2: number,
  theta: number,
): void {
  const re = v.re
  const im = v.im
  const x0r = re[i0]!
  const x0i = im[i0]!
  const x1r = re[i1]!
  const x1i = im[i1]!
  const x2r = re[i2]!
  const x2i = im[i2]!

  const y0r = (x0r + x1r + x2r) * INV_SQRT3
  const y0i = (x0i + x1i + x2i) * INV_SQRT3
  const y1r =
    (x0r + (x1r * W2_RE - x1i * W2_IM) + (x2r * W_RE - x2i * W_IM)) * INV_SQRT3
  const y1i =
    (x0i + (x1r * W2_IM + x1i * W2_RE) + (x2r * W_IM + x2i * W_RE)) * INV_SQRT3
  const y2r =
    (x0r + (x1r * W_RE - x1i * W_IM) + (x2r * W2_RE - x2i * W2_IM)) * INV_SQRT3
  const y2i =
    (x0i + (x1r * W_IM + x1i * W_RE) + (x2r * W2_IM + x2i * W2_RE)) * INV_SQRT3

  const e0r = Math.cos(2 * theta)
  const e0i = Math.sin(2 * theta)
  const e1r = Math.cos(-theta)
  const e1i = Math.sin(-theta)

  const z0r = y0r * e0r - y0i * e0i
  const z0i = y0r * e0i + y0i * e0r
  const z1r = y1r * e1r - y1i * e1i
  const z1i = y1r * e1i + y1i * e1r
  const z2r = y2r * e1r - y2i * e1i
  const z2i = y2r * e1i + y2i * e1r

  re[i0] = (z0r + z1r + z2r) * INV_SQRT3
  im[i0] = (z0i + z1i + z2i) * INV_SQRT3
  re[i1] =
    (z0r + (z1r * W_RE - z1i * W_IM) + (z2r * W2_RE - z2i * W2_IM)) * INV_SQRT3
  im[i1] =
    (z0i + (z1r * W_IM + z1i * W_RE) + (z2r * W2_IM + z2i * W2_RE)) * INV_SQRT3
  re[i2] =
    (z0r + (z1r * W2_RE - z1i * W2_IM) + (z2r * W_RE - z2i * W_IM)) * INV_SQRT3
  im[i2] =
    (z0i + (z1r * W2_IM + z1i * W2_RE) + (z2r * W_IM + z2i * W_RE)) * INV_SQRT3
}

// ============================================================================
// 2. Part 1A: Explicit 243-Dim Z_3 Meson+Link Kogut-Susskind Gauss Law
// ============================================================================

export interface ExplicitMesonGaussTS {
  readonly explicitDim: number
  readonly physicalGaussDim: number
  readonly unitarityErr: number
  readonly hamiltonianGaussCommErr: number
  readonly unitaryGaussCommErr: number
  readonly gaussMinDistFromId: number
  readonly gaussMinPairwiseDist: number
  readonly gaussProductErr: number
  readonly reversal10BeatErr: number
}

function meson3Idx(xq: number, xa: number, e0: number, e1: number, e2: number): number {
  return (xq * 3 + xa) * 27 + (e0 * 9 + e1 * 3 + e2)
}

function meson3GaussCharge(
  v: number,
  xq: number,
  xa: number,
  e0: number,
  e1: number,
  e2: number,
): number {
  const qv = ((v === xq ? 1 : 0) + (v === xa ? 2 : 0)) % 3
  const ev = v === 0 ? e0 : v === 1 ? e1 : e2
  const ep = v === 0 ? e2 : v === 1 ? e0 : e1
  return (ev + 3 - ep + 3 - qv) % 3
}

function applyMeson3UnitaryStep(psi: CVec, dt: number, breakLockstep: boolean): void {
  const dim = 243
  const gE = 1.4
  const gB = 0.25
  const tHop = 0.35

  const applyE = () => {
    for (let i = 0; i < dim; i++) {
      const rem = i % 27
      const e0 = Math.floor(rem / 9)
      const e1 = Math.floor(rem / 3) % 3
      const e2 = rem % 3
      const active = (e0 !== 0 ? 1 : 0) + (e1 !== 0 ? 1 : 0) + (e2 !== 0 ? 1 : 0)
      const ang = -0.5 * dt * gE * active
      const c = Math.cos(ang)
      const s = Math.sin(ang)
      const r = psi.re[i]!
      const m = psi.im[i]!
      psi.re[i] = r * c - m * s
      psi.im[i] = r * s + m * c
    }
  }
  const applyB = () => {
    for (let xq = 0; xq < 3; xq++) {
      for (let xa = 0; xa < 3; xa++) {
        for (let e1 = 0; e1 < 3; e1++) {
          for (let e2 = 0; e2 < 3; e2++) {
            const i0 = meson3Idx(xq, xa, 0, e1, e2)
            const i1 = meson3Idx(xq, xa, 1, (e1 + 1) % 3, (e2 + 1) % 3)
            const i2 = meson3Idx(xq, xa, 2, (e1 + 2) % 3, (e2 + 2) % 3)
            applyZ3WindingUnitary(psi, i0, i1, i2, 0.5 * dt * gB)
          }
        }
      }
    }
  }

  applyE()
  applyB()

  const term = allocCVec(dim)
  const acc = allocCVec(dim)
  const next = allocCVec(dim)
  copyCVec(term, psi)
  copyCVec(acc, psi)
  for (let order = 1; order <= 16; order++) {
    zeroCVec(next)
    const cIm = (-dt * tHop) / order
    for (let eCode = 0; eCode < 27; eCode++) {
      const e0 = Math.floor(eCode / 9)
      const e1 = Math.floor(eCode / 3) % 3
      const e2 = eCode % 3
      const eArr = [e0, e1, e2]
      for (let xq = 0; xq < 3; xq++) {
        const xqn = (xq + 1) % 3
        const to0 = xq === 0 && !breakLockstep ? (e0 + 2) % 3 : e0
        const to1 = xq === 1 ? (e1 + 2) % 3 : e1
        const to2 = xq === 2 ? (e2 + 2) % 3 : e2
        for (let xa = 0; xa < 3; xa++) {
          const ia = meson3Idx(xq, xa, eArr[0]!, eArr[1]!, eArr[2]!)
          const ib = meson3Idx(xqn, xa, to0, to1, to2)
          next.re[ia] = next.re[ia]! - cIm * term.im[ib]!
          next.im[ia] = next.im[ia]! + cIm * term.re[ib]!
          next.re[ib] = next.re[ib]! - cIm * term.im[ia]!
          next.im[ib] = next.im[ib]! + cIm * term.re[ia]!
        }
      }
      for (let xa = 0; xa < 3; xa++) {
        const xan = (xa + 1) % 3
        const to0 = xa === 0 ? (e0 + 1) % 3 : e0
        const to1 = xa === 1 ? (e1 + 1) % 3 : e1
        const to2 = xa === 2 ? (e2 + 1) % 3 : e2
        for (let xq = 0; xq < 3; xq++) {
          const ia = meson3Idx(xq, xa, e0, e1, e2)
          const ib = meson3Idx(xq, xan, to0, to1, to2)
          next.re[ia] = next.re[ia]! - cIm * term.im[ib]!
          next.im[ia] = next.im[ia]! + cIm * term.re[ib]!
          next.re[ib] = next.re[ib]! - cIm * term.im[ia]!
          next.im[ib] = next.im[ib]! + cIm * term.re[ia]!
        }
      }
    }
    for (let i = 0; i < dim; i++) {
      acc.re[i] = acc.re[i]! + next.re[i]!
      acc.im[i] = acc.im[i]! + next.im[i]!
      term.re[i] = next.re[i]!
      term.im[i] = next.im[i]!
    }
  }
  copyCVec(psi, acc)

  applyB()
  applyE()
}

export function verifyExplicit243MesonGaussTS(breakLockstep = false): ExplicitMesonGaussTS {
  const dim = 243
  const wRe = [1, W_RE, W2_RE]
  const wIm = [0, W_IM, W2_IM]
  const gRe = [new Float64Array(dim), new Float64Array(dim), new Float64Array(dim)]
  const gIm = [new Float64Array(dim), new Float64Array(dim), new Float64Array(dim)]
  let physDim = 0
  for (let i = 0; i < dim; i++) {
    const qa = Math.floor(i / 27)
    const xq = Math.floor(qa / 3)
    const xa = qa % 3
    const rem = i % 27
    const e0 = Math.floor(rem / 9)
    const e1 = Math.floor(rem / 3) % 3
    const e2 = rem % 3
    let allZero = true
    for (let v = 0; v < 3; v++) {
      const gv = meson3GaussCharge(v, xq, xa, e0, e1, e2)
      if (gv !== 0) allZero = false
      gRe[v]![i] = wRe[gv]!
      gIm[v]![i] = wIm[gv]!
    }
    if (allZero) physDim++
  }

  let minDistId = Infinity
  for (let v = 0; v < 3; v++) {
    let sq = 0
    for (let i = 0; i < dim; i++) {
      const dr = gRe[v]![i]! - 1
      const di = gIm[v]![i]!
      sq += dr * dr + di * di
    }
    minDistId = Math.min(minDistId, Math.sqrt(sq))
  }
  let minPairDist = Infinity
  for (let u = 0; u < 3; u++) {
    for (let v = u + 1; v < 3; v++) {
      let sq = 0
      for (let i = 0; i < dim; i++) {
        const dr = gRe[u]![i]! - gRe[v]![i]!
        const di = gIm[u]![i]! - gIm[v]![i]!
        sq += dr * dr + di * di
      }
      minPairDist = Math.min(minPairDist, Math.sqrt(sq))
    }
  }
  let prodSq = 0
  for (let i = 0; i < dim; i++) {
    const p01r = gRe[0]![i]! * gRe[1]![i]! - gIm[0]![i]! * gIm[1]![i]!
    const p01i = gRe[0]![i]! * gIm[1]![i]! + gIm[0]![i]! * gRe[1]![i]!
    const pr = p01r * gRe[2]![i]! - p01i * gIm[2]![i]! - 1
    const pi = p01r * gIm[2]![i]! + p01i * gRe[2]![i]!
    prodSq += pr * pr + pi * pi
  }
  const gaussProductErr = Math.sqrt(prodSq)

  const tHop = 0.35
  const gB = 0.25
  const hamCommSq = [0, 0, 0]
  for (let eCode = 0; eCode < 27; eCode++) {
    const e0 = Math.floor(eCode / 9)
    const e1 = Math.floor(eCode / 3) % 3
    const e2 = eCode % 3
    for (let xq = 0; xq < 3; xq++) {
      const xqn = (xq + 1) % 3
      const to0 = xq === 0 && !breakLockstep ? (e0 + 2) % 3 : e0
      const to1 = xq === 1 ? (e1 + 2) % 3 : e1
      const to2 = xq === 2 ? (e2 + 2) % 3 : e2
      for (let xa = 0; xa < 3; xa++) {
        const ia = meson3Idx(xq, xa, e0, e1, e2)
        const ib = meson3Idx(xqn, xa, to0, to1, to2)
        for (let v = 0; v < 3; v++) {
          const dr = gRe[v]![ib]! - gRe[v]![ia]!
          const di = gIm[v]![ib]! - gIm[v]![ia]!
          hamCommSq[v] = hamCommSq[v]! + 2 * tHop * tHop * (dr * dr + di * di)
        }
      }
    }
    for (let xa = 0; xa < 3; xa++) {
      const xan = (xa + 1) % 3
      const to0 = xa === 0 ? (e0 + 1) % 3 : e0
      const to1 = xa === 1 ? (e1 + 1) % 3 : e1
      const to2 = xa === 2 ? (e2 + 1) % 3 : e2
      for (let xq = 0; xq < 3; xq++) {
        const ia = meson3Idx(xq, xa, e0, e1, e2)
        const ib = meson3Idx(xq, xan, to0, to1, to2)
        for (let v = 0; v < 3; v++) {
          const dr = gRe[v]![ib]! - gRe[v]![ia]!
          const di = gIm[v]![ib]! - gIm[v]![ia]!
          hamCommSq[v] = hamCommSq[v]! + 2 * tHop * tHop * (dr * dr + di * di)
        }
      }
    }
    for (let xq = 0; xq < 3; xq++) {
      for (let xa = 0; xa < 3; xa++) {
        const i = meson3Idx(xq, xa, e0, e1, e2)
        const jp = meson3Idx(xq, xa, (e0 + 1) % 3, (e1 + 1) % 3, (e2 + 1) % 3)
        const jm = meson3Idx(xq, xa, (e0 + 2) % 3, (e1 + 2) % 3, (e2 + 2) % 3)
        for (let v = 0; v < 3; v++) {
          const dpr = gRe[v]![jp]! - gRe[v]![i]!
          const dpi = gIm[v]![jp]! - gIm[v]![i]!
          const dmr = gRe[v]![jm]! - gRe[v]![i]!
          const dmi = gIm[v]![jm]! - gIm[v]![i]!
          hamCommSq[v] = hamCommSq[v]! + gB * gB * (dpr * dpr + dpi * dpi + dmr * dmr + dmi * dmi)
        }
      }
    }
  }
  const hamiltonianGaussCommErr = Math.max(
    Math.sqrt(hamCommSq[0]!),
    Math.sqrt(hamCommSq[1]!),
    Math.sqrt(hamCommSq[2]!),
  )

  const dt = 0.4
  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  const psi = allocCVec(dim)
  for (let col = 0; col < dim; col++) {
    zeroCVec(psi)
    psi.re[col] = 1
    applyMeson3UnitaryStep(psi, dt, breakLockstep)
    for (let row = 0; row < dim; row++) {
      uRe[row * dim + col] = psi.re[row]!
      uIm[row * dim + col] = psi.im[row]!
    }
  }

  let unitSq = 0
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < dim; k++) {
        const aR = uRe[k * dim + i]!
        const aI = uIm[k * dim + i]!
        const bR = uRe[k * dim + j]!
        const bI = uIm[k * dim + j]!
        sr += aR * bR + aI * bI
        si += aR * bI - aI * bR
      }
      if (i === j) sr -= 1
      unitSq += sr * sr + si * si
    }
  }

  let maxComm = 0
  for (let v = 0; v < 3; v++) {
    let commSq = 0
    for (let i = 0; i < dim; i++) {
      const giR = gRe[v]![i]!
      const giI = gIm[v]![i]!
      const rOff = i * dim
      for (let j = 0; j < dim; j++) {
        const dr = gRe[v]![j]! - giR
        const di = gIm[v]![j]! - giI
        const ur = uRe[rOff + j]!
        const ui = uIm[rOff + j]!
        const diffR = ur * dr - ui * di
        const diffI = ur * di + ui * dr
        commSq += diffR * diffR + diffI * diffI
      }
    }
    maxComm = Math.max(maxComm, Math.sqrt(commSq))
  }

  const psiRev = allocCVec(dim)
  const initIdx = meson3Idx(0, 0, 0, 0, 0)
  psiRev.re[initIdx] = 1
  for (let t = 0; t < 10; t++) applyMeson3UnitaryStep(psiRev, dt, breakLockstep)
  for (let t = 0; t < 10; t++) applyMeson3UnitaryStep(psiRev, -dt, breakLockstep)
  psiRev.re[initIdx] = psiRev.re[initIdx]! - 1
  const reversal10BeatErr = norm2CVec(psiRev)

  return {
    explicitDim: dim,
    physicalGaussDim: physDim,
    unitarityErr: Math.sqrt(unitSq),
    hamiltonianGaussCommErr,
    unitaryGaussCommErr: maxComm,
    gaussMinDistFromId: minDistId,
    gaussMinPairwiseDist: minPairDist,
    gaussProductErr,
    reversal10BeatErr,
  }
}

// ============================================================================
// 3. Part 1B: Moving Z_3 Flux-Tube Soliton Dispersion, Threshold Scan & D_4 Isotropy
// ============================================================================

function activeLinksRing(d: number, w: number, lLen: number): number {
  return w === 0 ? d : w === 2 ? lLen - d : lLen
}

function signedSep(d: number, lLen: number): number {
  return d <= Math.floor(lLen / 2) ? d : d - lLen
}

function blochIdx(d: number, w: number, sq: number, sa: number): number {
  return (d * 3 + w) * 4 + (sq * 2 + sa)
}

function applyScalarElectricPhase4Spin(v: CVec, base: number, phaseUnit: number): void {
  const re = v.re
  const im = v.im
  const c00r = re[base]!
  const c00i = im[base]!
  const c01r = re[base + 1]!
  const c01i = im[base + 1]!
  const c10r = re[base + 2]!
  const c10i = im[base + 2]!
  const c11r = re[base + 3]!
  const c11i = im[base + 3]!

  const vPpr = 0.5 * (c00r + c01r + c10r + c11r)
  const vPpi = 0.5 * (c00i + c01i + c10i + c11i)
  const vPmr = 0.5 * (c00r - c01r + c10r - c11r)
  const vPmi = 0.5 * (c00i - c01i + c10i - c11i)
  const vMpr = 0.5 * (c00r + c01r - c10r - c11r)
  const vMpi = 0.5 * (c00i + c01i - c10i - c11i)
  const vMmr = 0.5 * (c00r - c01r - c10r + c11r)
  const vMmi = 0.5 * (c00i - c01i - c10i + c11i)

  const cp = Math.cos(-phaseUnit)
  const sp = Math.sin(-phaseUnit)
  const wPpr = vPpr * cp - vPpi * sp
  const wPpi = vPpr * sp + vPpi * cp
  const wMmr = vMmr * cp + vMmi * sp
  const wMmi = -vMmr * sp + vMmi * cp

  re[base] = 0.5 * (wPpr + vPmr + vMpr + wMmr)
  im[base] = 0.5 * (wPpi + vPmi + vMpi + wMmi)
  re[base + 1] = 0.5 * (wPpr - vPmr + vMpr - wMmr)
  im[base + 1] = 0.5 * (wPpi - vPmi + vMpi - wMmi)
  re[base + 2] = 0.5 * (wPpr + vPmr - vMpr - wMmr)
  im[base + 2] = 0.5 * (wPpi + vPmi - vMpi - wMmi)
  re[base + 3] = 0.5 * (wPpr - vPmr - vMpr + wMmr)
  im[base + 3] = 0.5 * (wPpi - vPmi - vMpi + wMmi)
}

function applyBlochHDirac(src: CVec, dst: CVec, lLen: number, kMom: number): void {
  zeroCVec(dst)
  const emkr = Math.cos(-kMom)
  const emki = Math.sin(-kMom)
  const epkr = Math.cos(kMom)
  const epki = Math.sin(kMom)
  const mEff = SOLITON_MASS_M0 + SOLITON_WILSON_R
  const hopVi = -0.5 * SOLITON_VEL_V
  const hopWr = -0.5 * SOLITON_WILSON_R
  const sr = src.re
  const si = src.im
  const dr = dst.re
  const di = dst.im

  for (let d = 0; d < lLen; d++) {
    const dm = (d + lLen - 1) % lLen
    const dp = (d + 1) % lLen
    for (let w = 0; w < 3; w++) {
      const wQFwd = d === 0 ? (w + 2) % 3 : w
      const wQBwd = d === lLen - 1 ? (w + 1) % 3 : w
      const wAFwd = d === lLen - 1 ? (w + 1) % 3 : w
      const wABwd = d === 0 ? (w + 2) % 3 : w
      for (let sq = 0; sq < 2; sq++) {
        const sgnQ = sq === 0 ? 1 : -1
        const sqF = 1 - sq
        for (let sa = 0; sa < 2; sa++) {
          const sgnA = sa === 0 ? 1 : -1
          const saF = 1 - sa
          const idx = blochIdx(d, w, sq, sa)
          const ar = sr[idx]!
          const ai = si[idx]!
          if (ar === 0 && ai === 0) continue

          const iqf = blochIdx(d, w, sqF, sa)
          const iaf = blochIdx(d, w, sq, saF)
          dr[iqf] = dr[iqf]! + ar * mEff
          di[iqf] = di[iqf]! + ai * mEff
          dr[iaf] = dr[iaf]! + ar * mEff
          di[iaf] = di[iaf]! + ai * mEff

          // Quark forward: amp * e^{-iK} * (i * hopVi * sgnQ) and * hopWr
          const qfr = ar * emkr - ai * emki
          const qfi = ar * emki + ai * emkr
          const jqfs = blochIdx(dm, wQFwd, sq, sa)
          const jqff = blochIdx(dm, wQFwd, sqF, sa)
          const hvq = hopVi * sgnQ
          dr[jqfs] = dr[jqfs]! - qfi * hvq
          di[jqfs] = di[jqfs]! + qfr * hvq
          dr[jqff] = dr[jqff]! + qfr * hopWr
          di[jqff] = di[jqff]! + qfi * hopWr

          // Quark backward: amp * e^{+iK} * (-i * hopVi * sgnQ) and * hopWr
          const qbr = ar * epkr - ai * epki
          const qbi = ar * epki + ai * epkr
          const jqbs = blochIdx(dp, wQBwd, sq, sa)
          const jqbf = blochIdx(dp, wQBwd, sqF, sa)
          dr[jqbs] = dr[jqbs]! + qbi * hvq
          di[jqbs] = di[jqbs]! - qbr * hvq
          dr[jqbf] = dr[jqbf]! + qbr * hopWr
          di[jqbf] = di[jqbf]! + qbi * hopWr

          // Antiquark forward
          const hva = hopVi * sgnA
          const jafs = blochIdx(dp, wAFwd, sq, sa)
          const jaff = blochIdx(dp, wAFwd, sq, saF)
          dr[jafs] = dr[jafs]! - ai * hva
          di[jafs] = di[jafs]! + ar * hva
          dr[jaff] = dr[jaff]! + ar * hopWr
          di[jaff] = di[jaff]! + ai * hopWr

          // Antiquark backward
          const jabs = blochIdx(dm, wABwd, sq, sa)
          const jabf = blochIdx(dm, wABwd, sq, saF)
          dr[jabs] = dr[jabs]! + ai * hva
          di[jabs] = di[jabs]! - ar * hva
          dr[jabf] = dr[jabf]! + ar * hopWr
          di[jabf] = di[jabf]! + ai * hopWr
        }
      }
    }
  }
}

function applyBlochUBeat(
  psi: CVec,
  term: CVec,
  next: CVec,
  acc: CVec,
  lLen: number,
  kMom: number,
  gConf: number,
  sign: number,
): void {
  const dim = lLen * 12
  const dt = sign * SOLITON_DT
  for (let sub = 0; sub < SOLITON_NSUB; sub++) {
    if (gConf !== 0) {
      for (let d = 0; d < lLen; d++) {
        for (let w = 0; w < 3; w++) {
          applyScalarElectricPhase4Spin(
            psi,
            blochIdx(d, w, 0, 0),
            0.5 * dt * gConf * activeLinksRing(d, w, lLen),
          )
        }
      }
    }
    for (let d = 0; d < lLen; d++) {
      for (let s = 0; s < 4; s++) {
        applyZ3WindingUnitary(psi, d * 12 + s, d * 12 + 4 + s, d * 12 + 8 + s, 0.5 * dt * SOLITON_GB)
      }
    }
    copyCVec(term, psi)
    copyCVec(acc, psi)
    for (let order = 1; order <= 16; order++) {
      applyBlochHDirac(term, next, lLen, kMom)
      const facIm = -dt / order
      const nr = next.re
      const ni = next.im
      const ar = acc.re
      const ai = acc.im
      const tr = term.re
      const ti = term.im
      for (let i = 0; i < dim; i++) {
        const vr = -ni[i]! * facIm
        const vi = nr[i]! * facIm
        ar[i] = ar[i]! + vr
        ai[i] = ai[i]! + vi
        tr[i] = vr
        ti[i] = vi
      }
    }
    copyCVec(psi, acc)
    for (let d = 0; d < lLen; d++) {
      for (let s = 0; s < 4; s++) {
        applyZ3WindingUnitary(psi, d * 12 + s, d * 12 + 4 + s, d * 12 + 8 + s, 0.5 * dt * SOLITON_GB)
      }
    }
    if (gConf !== 0) {
      for (let d = 0; d < lLen; d++) {
        for (let w = 0; w < 3; w++) {
          applyScalarElectricPhase4Spin(
            psi,
            blochIdx(d, w, 0, 0),
            0.5 * dt * gConf * activeLinksRing(d, w, lLen),
          )
        }
      }
    }
  }
}

interface SolitonEigenmodeTS {
  readonly kMom: number
  readonly omega: number
  readonly eigenResidual: number
  readonly boundProbR2: number
  readonly vec: CVec
}

function findBlochMesonEigenmodeTS(
  lLen: number,
  kMom: number,
  gConf: number,
  omegaGuess: number,
  initVec?: CVec,
): SolitonEigenmodeTS {
  const dim = lLen * 12
  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  const colVec = allocCVec(dim)
  const term = allocCVec(dim)
  const next = allocCVec(dim)
  const acc = allocCVec(dim)

  for (let col = 0; col < dim; col++) {
    zeroCVec(colVec)
    colVec.re[col] = 1
    applyBlochUBeat(colVec, term, next, acc, lLen, kMom, gConf, 1.0)
    for (let row = 0; row < dim; row++) {
      uRe[row * dim + col] = colVec.re[row]!
      uIm[row * dim + col] = colVec.im[row]!
    }
  }

  let v = allocCVec(dim)
  if (initVec) {
    copyCVec(v, initVec)
  } else {
    const base = blochIdx(0, 0, 0, 0)
    for (let s = 0; s < 4; s++) v.re[base + s] = 0.5
  }
  normalizeCVec(v)

  let sigmaOmega = omegaGuess
  const aRe = new Float64Array(dim * dim)
  const aIm = new Float64Array(dim * dim)
  const piv = new Int32Array(dim)

  for (let outer = 0; outer < 2; outer++) {
    const epsR = outer === 0 ? 2e-3 : 1e-6
    const tR = (1 + epsR) * Math.cos(-sigmaOmega)
    const tI = (1 + epsR) * Math.sin(-sigmaOmega)
    aRe.set(uRe)
    aIm.set(uIm)
    for (let i = 0; i < dim; i++) {
      aRe[i * dim + i] = aRe[i * dim + i]! - tR
      aIm[i * dim + i] = aIm[i * dim + i]! - tI
      piv[i] = i
    }

    for (let col = 0; col < dim; col++) {
      let pivRow = col
      let pivVal = aRe[col * dim + col]! ** 2 + aIm[col * dim + col]! ** 2
      for (let row = col + 1; row < dim; row++) {
        const val = aRe[row * dim + col]! ** 2 + aIm[row * dim + col]! ** 2
        if (val > pivVal) {
          pivVal = val
          pivRow = row
        }
      }
      if (pivRow !== col) {
        const cRow = col * dim
        const pRow = pivRow * dim
        for (let k = 0; k < dim; k++) {
          let t = aRe[cRow + k]!
          aRe[cRow + k] = aRe[pRow + k]!
          aRe[pRow + k] = t
          t = aIm[cRow + k]!
          aIm[cRow + k] = aIm[pRow + k]!
          aIm[pRow + k] = t
        }
        const pt = piv[col]!
        piv[col] = piv[pivRow]!
        piv[pivRow] = pt
      }
      const dR = aRe[col * dim + col]!
      const dI = aIm[col * dim + col]!
      const dDen = dR * dR + dI * dI
      const cOff = col * dim
      for (let row = col + 1; row < dim; row++) {
        const rOff = row * dim
        const eR = aRe[rOff + col]!
        const eI = aIm[rOff + col]!
        const fR = (eR * dR + eI * dI) / dDen
        const fI = (eI * dR - eR * dI) / dDen
        aRe[rOff + col] = fR
        aIm[rOff + col] = fI
        if (fR === 0 && fI === 0) continue
        for (let k = col + 1; k < dim; k++) {
          const cR = aRe[cOff + k]!
          const cI = aIm[cOff + k]!
          aRe[rOff + k] = aRe[rOff + k]! - (fR * cR - fI * cI)
          aIm[rOff + k] = aIm[rOff + k]! - (fR * cI + fI * cR)
        }
      }
    }

    const innerIters = outer === 0 ? 4 : 5
    const yRe = new Float64Array(dim)
    const yIm = new Float64Array(dim)
    for (let it = 0; it < innerIters; it++) {
      for (let i = 0; i < dim; i++) {
        const pi = piv[i]!
        yRe[i] = v.re[pi]!
        yIm[i] = v.im[pi]!
      }
      for (let i = 0; i < dim; i++) {
        let sR = yRe[i]!
        let sI = yIm[i]!
        const rOff = i * dim
        for (let k = 0; k < i; k++) {
          const lR = aRe[rOff + k]!
          const lI = aIm[rOff + k]!
          const ykR = yRe[k]!
          const ykI = yIm[k]!
          sR -= lR * ykR - lI * ykI
          sI -= lR * ykI + lI * ykR
        }
        yRe[i] = sR
        yIm[i] = sI
      }
      const nextV = allocCVec(dim)
      for (let i = dim - 1; i >= 0; i--) {
        let sR = yRe[i]!
        let sI = yIm[i]!
        const rOff = i * dim
        for (let k = i + 1; k < dim; k++) {
          const uR = aRe[rOff + k]!
          const uI = aIm[rOff + k]!
          const xR = nextV.re[k]!
          const xI = nextV.im[k]!
          sR -= uR * xR - uI * xI
          sI -= uR * xI + uI * xR
        }
        const dR = aRe[rOff + i]!
        const dI = aIm[rOff + i]!
        const dDen = dR * dR + dI * dI
        nextV.re[i] = (sR * dR + sI * dI) / dDen
        nextV.im[i] = (sI * dR - sR * dI) / dDen
      }
      normalizeCVec(nextV)
      const [ovR, ovI] = innerCVec(v, nextV)
      if (Math.hypot(ovR, ovI) > 1e-12) {
        const ang = -Math.atan2(ovI, ovR)
        const c = Math.cos(ang)
        const s = Math.sin(ang)
        for (let i = 0; i < dim; i++) {
          const r = nextV.re[i]!
          const m = nextV.im[i]!
          nextV.re[i] = r * c - m * s
          nextV.im[i] = r * s + m * c
        }
      }
      v = nextV
    }
    const uv = matVecC(uRe, uIm, v, dim)
    const [rqR, rqI] = innerCVec(v, uv)
    let wNew = -Math.atan2(rqI, rqR)
    if (wNew < 0) wNew += 2 * PI
    sigmaOmega = wNew
  }

  const uv = matVecC(uRe, uIm, v, dim)
  const [rqR, rqI] = innerCVec(v, uv)
  let omega = -Math.atan2(rqI, rqR)
  if (omega < 0) omega += 2 * PI
  const lamR = Math.cos(-omega)
  const lamI = Math.sin(-omega)
  let resSq = 0
  for (let i = 0; i < dim; i++) {
    const dr = uv.re[i]! - (v.re[i]! * lamR - v.im[i]! * lamI)
    const di = uv.im[i]! - (v.re[i]! * lamI + v.im[i]! * lamR)
    resSq += dr * dr + di * di
  }

  let boundProb = 0
  for (let d = 0; d < lLen; d++) {
    if (Math.abs(signedSep(d, lLen)) <= 2) {
      for (let w = 0; w < 3; w++) {
        const base = blochIdx(d, w, 0, 0)
        for (let s = 0; s < 4; s++) {
          boundProb += v.re[base + s]! ** 2 + v.im[base + s]! ** 2
        }
      }
    }
  }

  return {
    kMom,
    omega,
    eigenResidual: Math.sqrt(resSq),
    boundProbR2: boundProb,
    vec: v,
  }
}

function realMesonIdx(
  xq: number,
  d: number,
  w: number,
  sq: number,
  sa: number,
  lLen: number,
): number {
  return ((xq * lLen + d) * 3 + w) * 4 + (sq * 2 + sa)
}

function applyRealHDirac(src: CVec, dst: CVec, lLen: number): void {
  zeroCVec(dst)
  const mEff = SOLITON_MASS_M0 + SOLITON_WILSON_R
  const hopVi = -0.5 * SOLITON_VEL_V
  const hopWr = -0.5 * SOLITON_WILSON_R
  const sr = src.re
  const si = src.im
  const dr = dst.re
  const di = dst.im

  for (let xq = 0; xq < lLen; xq++) {
    const xqp = (xq + 1) % lLen
    const xqm = (xq + lLen - 1) % lLen
    for (let d = 0; d < lLen; d++) {
      const dm = (d + lLen - 1) % lLen
      const dp = (d + 1) % lLen
      for (let w = 0; w < 3; w++) {
        const wQFwd = d === 0 ? (w + 2) % 3 : w
        const wQBwd = d === lLen - 1 ? (w + 1) % 3 : w
        const wAFwd = d === lLen - 1 ? (w + 1) % 3 : w
        const wABwd = d === 0 ? (w + 2) % 3 : w
        for (let sq = 0; sq < 2; sq++) {
          const sgnQ = sq === 0 ? 1 : -1
          const sqF = 1 - sq
          const hvq = hopVi * sgnQ
          for (let sa = 0; sa < 2; sa++) {
            const sgnA = sa === 0 ? 1 : -1
            const saF = 1 - sa
            const hva = hopVi * sgnA
            const idx = realMesonIdx(xq, d, w, sq, sa, lLen)
            const ar = sr[idx]!
            const ai = si[idx]!
            if (ar === 0 && ai === 0) continue

            const iqf = realMesonIdx(xq, d, w, sqF, sa, lLen)
            const iaf = realMesonIdx(xq, d, w, sq, saF, lLen)
            dr[iqf] = dr[iqf]! + ar * mEff
            di[iqf] = di[iqf]! + ai * mEff
            dr[iaf] = dr[iaf]! + ar * mEff
            di[iaf] = di[iaf]! + ai * mEff

            const jqfs = realMesonIdx(xqp, dm, wQFwd, sq, sa, lLen)
            const jqff = realMesonIdx(xqp, dm, wQFwd, sqF, sa, lLen)
            dr[jqfs] = dr[jqfs]! - ai * hvq
            di[jqfs] = di[jqfs]! + ar * hvq
            dr[jqff] = dr[jqff]! + ar * hopWr
            di[jqff] = di[jqff]! + ai * hopWr

            const jqbs = realMesonIdx(xqm, dp, wQBwd, sq, sa, lLen)
            const jqbf = realMesonIdx(xqm, dp, wQBwd, sqF, sa, lLen)
            dr[jqbs] = dr[jqbs]! + ai * hvq
            di[jqbs] = di[jqbs]! - ar * hvq
            dr[jqbf] = dr[jqbf]! + ar * hopWr
            di[jqbf] = di[jqbf]! + ai * hopWr

            const jafs = realMesonIdx(xq, dp, wAFwd, sq, sa, lLen)
            const jaff = realMesonIdx(xq, dp, wAFwd, sq, saF, lLen)
            dr[jafs] = dr[jafs]! - ai * hva
            di[jafs] = di[jafs]! + ar * hva
            dr[jaff] = dr[jaff]! + ar * hopWr
            di[jaff] = di[jaff]! + ai * hopWr

            const jabs = realMesonIdx(xq, dm, wABwd, sq, sa, lLen)
            const jabf = realMesonIdx(xq, dm, wABwd, sq, saF, lLen)
            dr[jabs] = dr[jabs]! + ai * hva
            di[jabs] = di[jabs]! - ar * hva
            dr[jabf] = dr[jabf]! + ar * hopWr
            di[jabf] = di[jabf]! + ai * hopWr
          }
        }
      }
    }
  }
}

function applyRealUBeat(
  psi: CVec,
  term: CVec,
  next: CVec,
  acc: CVec,
  lLen: number,
  gConf: number,
  sign: number,
): void {
  const dim = lLen * lLen * 12
  const dt = sign * SOLITON_DT
  for (let sub = 0; sub < SOLITON_NSUB; sub++) {
    if (gConf !== 0) {
      for (let xq = 0; xq < lLen; xq++) {
        for (let d = 0; d < lLen; d++) {
          for (let w = 0; w < 3; w++) {
            applyScalarElectricPhase4Spin(
              psi,
              realMesonIdx(xq, d, w, 0, 0, lLen),
              0.5 * dt * gConf * activeLinksRing(d, w, lLen),
            )
          }
        }
      }
    }
    for (let xq = 0; xq < lLen; xq++) {
      for (let d = 0; d < lLen; d++) {
        const base = (xq * lLen + d) * 12
        for (let s = 0; s < 4; s++) {
          applyZ3WindingUnitary(psi, base + s, base + 4 + s, base + 8 + s, 0.5 * dt * SOLITON_GB)
        }
      }
    }
    copyCVec(term, psi)
    copyCVec(acc, psi)
    for (let order = 1; order <= 16; order++) {
      applyRealHDirac(term, next, lLen)
      const facIm = -dt / order
      const nr = next.re
      const ni = next.im
      const ar = acc.re
      const ai = acc.im
      const tr = term.re
      const ti = term.im
      for (let i = 0; i < dim; i++) {
        const vr = -ni[i]! * facIm
        const vi = nr[i]! * facIm
        ar[i] = ar[i]! + vr
        ai[i] = ai[i]! + vi
        tr[i] = vr
        ti[i] = vi
      }
    }
    copyCVec(psi, acc)
    for (let xq = 0; xq < lLen; xq++) {
      for (let d = 0; d < lLen; d++) {
        const base = (xq * lLen + d) * 12
        for (let s = 0; s < 4; s++) {
          applyZ3WindingUnitary(psi, base + s, base + 4 + s, base + 8 + s, 0.5 * dt * SOLITON_GB)
        }
      }
    }
    if (gConf !== 0) {
      for (let xq = 0; xq < lLen; xq++) {
        for (let d = 0; d < lLen; d++) {
          for (let w = 0; w < 3; w++) {
            applyScalarElectricPhase4Spin(
              psi,
              realMesonIdx(xq, d, w, 0, 0, lLen),
              0.5 * dt * gConf * activeLinksRing(d, w, lLen),
            )
          }
        }
      }
    }
  }
}

function measureMesonObservables(
  psi: CVec,
  lLen: number,
): [number, number, number, number] {
  let sumCos = 0
  let sumSin = 0
  let boundP = 0
  let r2Sum = 0
  let normSq = 0
  const twoPiL = (2 * PI) / lLen
  const re = psi.re
  const im = psi.im

  for (let xq = 0; xq < lLen; xq++) {
    for (let d = 0; d < lLen; d++) {
      const sd = signedSep(d, lLen)
      const xCm = xq + 0.5 * sd
      const ang = twoPiL * xCm
      let pXd = 0
      const baseXd = (xq * lLen + d) * 12
      for (let k = 0; k < 12; k++) {
        const r = re[baseXd + k]!
        const m = im[baseXd + k]!
        pXd += r * r + m * m
      }
      normSq += pXd
      sumCos += pXd * Math.cos(ang)
      sumSin += pXd * Math.sin(ang)
      if (Math.abs(sd) <= 2) boundP += pXd
      r2Sum += pXd * sd * sd
    }
  }
  const cmAngle = Math.atan2(sumSin, sumCos)
  const cmPos = (((cmAngle / twoPiL) % lLen) + lLen) % lLen
  return [cmPos, boundP, Math.sqrt(r2Sum), normSq]
}

export interface DispersionRowTS {
  readonly modeN: number
  readonly kMom: number
  readonly omega: number
  readonly omegaSq: number
  readonly vGBloch: number
  readonly vGLive: number
  readonly eigenResidual: number
  readonly boundProbR2: number
}

export interface GConfScanRowTS {
  readonly gConf: number
  readonly tauLifeBeats: number
  readonly tauCollBeats: number
  readonly lifeOverColl: number
  readonly survives5Coll: boolean
  readonly meanBoundProb: number
  readonly finalBoundProb: number
  readonly finalRmsWidth: number
  readonly maxNormErr: number
}

export interface IsotropyRowTS {
  readonly kNorm: number
  readonly d4AnisoRel: number
  readonly z4AnisoRel: number
  readonly isotropyGainRatio: number
}

export interface Part1ResultTS {
  readonly explicitGauss: ExplicitMesonGaussTS
  readonly brokenLockstepGaussCommErr: number
  readonly latticeL: number
  readonly gConfFiducial: number
  readonly mEff: number
  readonly cEff: number
  readonly dispersionR2: number
  readonly maxVgBlochVsLiveErr: number
  readonly liveWavepacketUnitarityErr: number
  readonly liveWavepacketReversalErr: number
  readonly tauCollBeats: number
  readonly gConfMinThreshold: number
  readonly dispersionRows: readonly DispersionRowTS[]
  readonly gConfScan: readonly GConfScanRowTS[]
  readonly isotropyRows: readonly IsotropyRowTS[]
}

export function runGConfSingleScanTS(
  lScan: number,
  scanBeats: number,
  gConf: number,
  tauCollBeats: number,
): GConfScanRowTS {
  const dimScan = lScan * lScan * 12
  const psi = allocCVec(dimScan)
  const term = allocCVec(dimScan)
  const next = allocCVec(dimScan)
  const acc = allocCVec(dimScan)
  const x0 = lScan * 0.25
  const kLaunch = ((2 * PI) / lScan) * 2
  for (let xq = 0; xq < lScan; xq++) {
    let dx = xq - x0
    if (dx > lScan * 0.5) dx -= lScan
    if (dx < -lScan * 0.5) dx += lScan
    const env = Math.exp(-0.5 * (dx / 2) ** 2) * 0.5
    const pr = env * Math.cos(kLaunch * xq)
    const pi = env * Math.sin(kLaunch * xq)
    const base = realMesonIdx(xq, 0, 0, 0, 0, lScan)
    for (let s = 0; s < 4; s++) {
      psi.re[base + s] = pr
      psi.im[base + s] = pi
    }
  }
  normalizeCVec(psi)

  let tauLife = 0
  let stillBound = true
  let boundSum = 0
  let finalBound = 0
  let finalRms = 0
  let maxNormErr = 0
  for (let t = 1; t <= scanBeats; t++) {
    applyRealUBeat(psi, term, next, acc, lScan, gConf, 1.0)
    const [, bp, rms, nsq] = measureMesonObservables(psi, lScan)
    maxNormErr = Math.max(maxNormErr, Math.abs(nsq - 1))
    boundSum += bp
    finalBound = bp
    finalRms = rms
    if (stillBound && bp >= 0.5) {
      tauLife++
    } else {
      stillBound = false
    }
  }
  return {
    gConf,
    tauLifeBeats: tauLife,
    tauCollBeats,
    lifeOverColl: tauLife / tauCollBeats,
    survives5Coll: tauLife >= 5 * tauCollBeats,
    meanBoundProb: boundSum / scanBeats,
    finalBoundProb: finalBound,
    finalRmsWidth: finalRms,
    maxNormErr,
  }
}

export function runPart1SolitonDispersionTS(
  lLen: number,
  lScan: number,
  scanBeats: number,
): Part1ResultTS {
  const explicitGauss = verifyExplicit243MesonGaussTS(false)
  const brokenLockstepGaussCommErr = verifyExplicit243MesonGaussTS(true).unitaryGaussCommErr

  const gConfFid = 0.45
  const twoPiL = (2 * PI) / lLen
  const modes: SolitonEigenmodeTS[] = []
  let prevOmega = 2 * SOLITON_MASS_M0 + 0.95 * gConfFid
  for (let n = 0; n <= 4; n++) {
    const kMom = twoPiL * n
    const prevV = modes.length > 0 ? modes[modes.length - 1]!.vec : undefined
    const mode = findBlochMesonEigenmodeTS(lLen, kMom, gConfFid, prevOmega, prevV)
    prevOmega = mode.omega
    modes.push(mode)
  }

  const dkFd = 1e-5
  const vgBlochList: number[] = []
  const dimBloch = lLen * 12
  const bTerm = allocCVec(dimBloch)
  const bNext = allocCVec(dimBloch)
  const bAcc = allocCVec(dimBloch)
  const bPlus = allocCVec(dimBloch)
  const bMinus = allocCVec(dimBloch)
  for (let n = 0; n <= 4; n++) {
    const m = modes[n]!
    copyCVec(bPlus, m.vec)
    applyBlochUBeat(bPlus, bTerm, bNext, bAcc, lLen, m.kMom + dkFd, gConfFid, 1.0)
    copyCVec(bMinus, m.vec)
    applyBlochUBeat(bMinus, bTerm, bNext, bAcc, lLen, m.kMom - dkFd, gConfFid, 1.0)
    const [rP, iP] = innerCVec(m.vec, bPlus)
    const [rM, iM] = innerCVec(m.vec, bMinus)
    const dR = (rP - rM) / (2 * dkFd)
    const dI = (iP - iM) / (2 * dkFd)
    const epR = Math.cos(m.omega)
    const epI = Math.sin(m.omega)
    // i * e^{i omega} * <v | dU/dK | v>: Re(i * z) = -Im(z)
    const prodI = epR * dI + epI * dR
    vgBlochList.push(-prodI)
  }

  let meanX = 0
  let meanY = 0
  for (const m of modes) {
    meanX += m.kMom * m.kMom
    meanY += m.omega * m.omega
  }
  meanX /= 5
  meanY /= 5
  let sXX = 0
  let sXY = 0
  let sYY = 0
  for (const m of modes) {
    const dx = m.kMom * m.kMom - meanX
    const dy = m.omega * m.omega - meanY
    sXX += dx * dx
    sXY += dx * dy
    sYY += dy * dy
  }
  const cEffSq = sXY / sXX
  const mEffSq = meanY - cEffSq * meanX
  const cEff = Math.sqrt(cEffSq)
  const mEff = Math.sqrt(mEffSq)
  let ssRes = 0
  for (const m of modes) {
    const err = m.omega * m.omega - (mEffSq + cEffSq * m.kMom * m.kMom)
    ssRes += err * err
  }
  const dispersionR2 = 1 - ssRes / sYY

  const dimReal = lLen * lLen * 12
  const term = allocCVec(dimReal)
  const next = allocCVec(dimReal)
  const acc = allocCVec(dimReal)
  const dispersionRows: DispersionRowTS[] = []
  let maxVgErr = 0
  let liveUnitErr = 0
  let liveRevErr = 0
  const sigmaX = 3.5
  const tLive = 10

  for (let n = 0; n <= 4; n++) {
    const mode = modes[n]!
    const x0 = lLen * 0.25
    const psi = allocCVec(dimReal)
    for (let xq = 0; xq < lLen; xq++) {
      const phRBase = Math.cos(mode.kMom * xq)
      const phIBase = Math.sin(mode.kMom * xq)
      for (let d = 0; d < lLen; d++) {
        const xCm = xq + 0.5 * signedSep(d, lLen)
        let dx = xCm - x0
        if (dx > lLen * 0.5) dx -= lLen
        if (dx < -lLen * 0.5) dx += lLen
        const env = Math.exp(-0.5 * (dx / sigmaX) ** 2)
        const phR = env * phRBase
        const phI = env * phIBase
        for (let w = 0; w < 3; w++) {
          const bBase = blochIdx(d, w, 0, 0)
          const rBase = realMesonIdx(xq, d, w, 0, 0, lLen)
          for (let s = 0; s < 4; s++) {
            const cr = mode.vec.re[bBase + s]!
            const ci = mode.vec.im[bBase + s]!
            psi.re[rBase + s] = cr * phR - ci * phI
            psi.im[rBase + s] = cr * phI + ci * phR
          }
        }
      }
    }
    normalizeCVec(psi)
    const psiInit = n === 2 ? { re: Float64Array.from(psi.re), im: Float64Array.from(psi.im) } : null

    let [prevCm] = measureMesonObservables(psi, lLen)
    let unwrapped = prevCm
    const xStart = unwrapped
    for (let t = 0; t < tLive; t++) {
      applyRealUBeat(psi, term, next, acc, lLen, gConfFid, 1.0)
      const [cmNow, , , nsq] = measureMesonObservables(psi, lLen)
      liveUnitErr = Math.max(liveUnitErr, Math.abs(nsq - 1))
      let delta = cmNow - prevCm
      if (delta < -lLen * 0.5) delta += lLen
      else if (delta > lLen * 0.5) delta -= lLen
      unwrapped += delta
      prevCm = cmNow
    }
    const vGLive = (unwrapped - xStart) / tLive
    maxVgErr = Math.max(maxVgErr, Math.abs(vGLive - vgBlochList[n]!))

    if (psiInit) {
      for (let t = 0; t < tLive; t++) {
        applyRealUBeat(psi, term, next, acc, lLen, gConfFid, -1.0)
      }
      let diffSq = 0
      for (let i = 0; i < dimReal; i++) {
        const dr = psi.re[i]! - psiInit.re[i]!
        const di = psi.im[i]! - psiInit.im[i]!
        diffSq += dr * dr + di * di
      }
      liveRevErr = Math.sqrt(diffSq)
    }

    dispersionRows.push({
      modeN: n,
      kMom: mode.kMom,
      omega: mode.omega,
      omegaSq: mode.omega * mode.omega,
      vGBloch: vgBlochList[n]!,
      vGLive,
      eigenResidual: mode.eigenResidual,
      boundProbR2: mode.boundProbR2,
    })
  }

  // Exact collision crossing time tau_coll = 1 / |v_g(K_4)| with zero artificial floor
  const tauCollBeats = 1.0 / Math.abs(vgBlochList[4]!)
  const gGrid = [0.0, 0.15, 0.3, 0.5, 0.8, 1.2, 1.8]
  const gConfScan: GConfScanRowTS[] = []
  let gConfMinThreshold = Infinity
  for (const gC of gGrid) {
    const row = runGConfSingleScanTS(lScan, scanBeats, gC, tauCollBeats)
    if (row.survives5Coll && gC < gConfMinThreshold) gConfMinThreshold = gC
    gConfScan.push(row)
  }

  const dirs: readonly (readonly [number, number, number, number])[] = [
    [1, 0, 0, 0],
    [1 / Math.SQRT2, 1 / Math.SQRT2, 0, 0],
    [0.5, 0.5, 0.5, 0.5],
  ]
  const isotropyRows: IsotropyRowTS[] = []
  for (const kn of [0.25, 0.5, 0.75]) {
    const wD4: number[] = []
    const wZ4: number[] = []
    for (const d of dirs) {
      const kv = [kn * d[0], kn * d[1], kn * d[2], kn * d[3]]
      let sumD4 = 0
      for (let mu = 0; mu < 4; mu++) {
        for (let nu = mu + 1; nu < 4; nu++) {
          sumD4 += 1 - Math.cos(kv[mu]!) * Math.cos(kv[nu]!)
        }
      }
      wD4.push(Math.sqrt(mEff * mEff + cEff * cEff * (2 / 3) * sumD4))
      let sumZ4 = 0
      for (let mu = 0; mu < 4; mu++) sumZ4 += 1 - Math.cos(kv[mu]!)
      wZ4.push(Math.sqrt(mEff * mEff + cEff * cEff * 2 * sumZ4))
    }
    const d4Aniso =
      (Math.max(...wD4) - Math.min(...wD4)) / ((wD4[0]! + wD4[1]! + wD4[2]!) / 3)
    const z4Aniso =
      (Math.max(...wZ4) - Math.min(...wZ4)) / ((wZ4[0]! + wZ4[1]! + wZ4[2]!) / 3)
    isotropyRows.push({
      kNorm: kn,
      d4AnisoRel: d4Aniso,
      z4AnisoRel: z4Aniso,
      isotropyGainRatio: z4Aniso / Math.max(d4Aniso, 1e-30),
    })
  }

  return {
    explicitGauss,
    brokenLockstepGaussCommErr,
    latticeL: lLen,
    gConfFiducial: gConfFid,
    mEff,
    cEff,
    dispersionR2,
    maxVgBlochVsLiveErr: maxVgErr,
    liveWavepacketUnitarityErr: liveUnitErr,
    liveWavepacketReversalErr: liveRevErr,
    tauCollBeats,
    gConfMinThreshold,
    dispersionRows,
    gConfScan,
    isotropyRows,
  }
}

// ============================================================================
// 4. Part 2: Live 2-Soliton Unitary Scattering Collider
// ============================================================================

type C2 = readonly [number, number]
const cAdd = (a: C2, b: C2): C2 => [a[0] + b[0], a[1] + b[1]]
const cSub = (a: C2, b: C2): C2 => [a[0] - b[0], a[1] - b[1]]
const cMul = (a: C2, b: C2): C2 => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const cDiv = (a: C2, b: C2): C2 => {
  const d = b[0] * b[0] + b[1] * b[1]
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]
}
const cConj = (a: C2): C2 => [a[0], -a[1]]
const cScale = (a: C2, s: number): C2 => [a[0] * s, a[1] * s]
const cNormSq = (a: C2): number => a[0] * a[0] + a[1] * a[1]
const cPolar = (r: number, th: number): C2 => [r * Math.cos(th), r * Math.sin(th)]
const cArg = (a: C2): number => Math.atan2(a[1], a[0])

type M2 = readonly [readonly [C2, C2], readonly [C2, C2]]

function m2Mul(a: M2, b: M2): M2 {
  return [
    [
      cAdd(cMul(a[0][0], b[0][0]), cMul(a[0][1], b[1][0])),
      cAdd(cMul(a[0][0], b[0][1]), cMul(a[0][1], b[1][1])),
    ],
    [
      cAdd(cMul(a[1][0], b[0][0]), cMul(a[1][1], b[1][0])),
      cAdd(cMul(a[1][0], b[0][1]), cMul(a[1][1], b[1][1])),
    ],
  ]
}

function m2Inv(a: M2): M2 {
  const det = cSub(cMul(a[0][0], a[1][1]), cMul(a[0][1], a[1][0]))
  return [
    [cDiv(a[1][1], det), cDiv(cScale(a[0][1], -1), det)],
    [cDiv(cScale(a[1][0], -1), det), cDiv(a[0][0], det)],
  ]
}

function walk1Omega(p: number): number {
  return Math.acos(Math.cos(COLL_THETA_M) * Math.cos(p))
}

function walk1PosEigenspinor(p: number): readonly [C2, C2] {
  const c = Math.cos(0.5 * COLL_THETA_M)
  const s = Math.sin(0.5 * COLL_THETA_M)
  const ep = cPolar(1, p)
  const em = cPolar(1, -p)
  const u00 = cSub(cScale(em, c * c), cScale(ep, s * s))
  const u01 = cMul([0, -c * s], cAdd(em, ep))
  const lam = cPolar(1, -walk1Omega(p))
  const a = cSub(u00, lam)
  const v0 = cScale(u01, -1)
  const v1 = a
  const n = Math.sqrt(cNormSq(v0) + cNormSq(v1))
  if (n < 1e-14) return [[1, 0], [0, 0]]
  return [cScale(v0, 1 / n), cScale(v1, 1 / n)]
}

function schurBlock2x2(deltaTh: number, gammaLoss: number, lam: C2): M2 {
  const th = COLL_THETA_M + deltaTh
  const atten = Math.exp(-gammaLoss)
  const c = Math.cos(th)
  const s = Math.sin(th)
  const cc: C2 = [atten * c * c, 0]
  const ss: C2 = [-atten * s * s, 0]
  const cs: C2 = [0, -atten * c * s]
  const w11: M2 = [
    [cc, ss],
    [ss, cc],
  ]
  const w12: M2 = [
    [cs, cs],
    [cs, cs],
  ]
  const lmW22: M2 = [
    [cSub(lam, cc), cScale(ss, -1)],
    [cScale(ss, -1), cSub(lam, cc)],
  ]
  const tmp = m2Mul(w12, m2Mul(m2Inv(lmW22), w12))
  return [
    [cAdd(w11[0][0], tmp[0][0]), cAdd(w11[0][1], tmp[0][1])],
    [cAdd(w11[1][0], tmp[1][0]), cAdd(w11[1][1], tmp[1][1])],
  ]
}

function transferMatrix2x2(deltaTh: number, gammaLoss: number, lam: C2): M2 {
  const a = schurBlock2x2(deltaTh, gammaLoss, lam)
  const detA = cSub(cMul(a[0][0], a[1][1]), cMul(a[0][1], a[1][0]))
  const invLam = cConj(lam)
  const a22 = a[1][1]
  return [
    [cDiv(cMul(invLam, detA), a22), cDiv(cMul(invLam, a[0][1]), a22)],
    [cDiv(cScale(cMul(lam, a[1][0]), -1), a22), cDiv(lam, a22)],
  ]
}

function channelPotentials(sameOrientation: boolean, impactB: number): readonly [number, number, number] {
  if (impactB === 0) {
    return sameOrientation ? [0.2, 0.34, 0.2] : [-0.08, -0.5, -0.08]
  }
  if (impactB === 1) {
    return sameOrientation ? [0, 0.25, 0] : [0, -0.25, 0]
  }
  return [0, 0, 0]
}

export interface ExactSMatrixPointTS {
  readonly pRel: number
  readonly energyE: number
  readonly tRe: number
  readonly tIm: number
  readonly rRe: number
  readonly rIm: number
  readonly tProb: number
  readonly rProb: number
  readonly sUnitarityErr: number
  readonly probSumErr: number
  readonly opticalTheoremErr: number
  readonly deltaEven: number
  readonly deltaOdd: number
  readonly timeDelayEven: number
}

export function computeExactSMatrixAtPTS(
  pRel: number,
  sameOrientation: boolean,
  impactB: number,
  gammaLoss = 0.0,
): {
  tAmp: C2
  rAmp: C2
  sUnitarityErr: number
  probSumErr: number
  opticalTheoremErr: number
  deltaEven: number
  deltaOdd: number
} {
  const omega = walk1Omega(pRel)
  const lam = cPolar(1, -2 * omega)
  const tFree = transferMatrix2x2(0, 0, lam)
  const eigR = cPolar(1, 2 * pRel)
  const eigL = cPolar(1, -2 * pRel)
  const erRaw: readonly [C2, C2] = [tFree[0][1], cSub(eigR, tFree[0][0])]
  const elRaw: readonly [C2, C2] = [tFree[0][1], cSub(eigL, tFree[0][0])]
  const jr = cNormSq(erRaw[0]) - cNormSq(erRaw[1])
  const [evP, evM, eigP, eigM] =
    jr > 0 ? [erRaw, elRaw, eigR, eigL] : [elRaw, erRaw, eigL, eigR]
  const jp = Math.sqrt(Math.abs(cNormSq(evP[0]) - cNormSq(evP[1])))
  const jm = Math.sqrt(Math.abs(cNormSq(evM[0]) - cNormSq(evM[1])))
  const qMat: M2 = [
    [cScale(evP[0], 1 / jp), cScale(evM[0], 1 / jm)],
    [cScale(evP[1], 1 / jp), cScale(evM[1], 1 / jm)],
  ]
  const qInv = m2Inv(qMat)
  const pots = channelPotentials(sameOrientation, impactB)
  const tTot = m2Mul(
    transferMatrix2x2(pots[2], 0, lam),
    m2Mul(transferMatrix2x2(pots[1], gammaLoss, lam), transferMatrix2x2(pots[0], 0, lam)),
  )
  const diagL: M2 = [
    [cPolar(1, -1.5 * cArg(eigP)), [0, 0]],
    [[0, 0], cPolar(1, -1.5 * cArg(eigM))],
  ]
  const mMat = m2Mul(diagL, m2Mul(qInv, m2Mul(tTot, m2Mul(qMat, diagL))))
  const detM = cSub(cMul(mMat[0][0], mMat[1][1]), cMul(mMat[0][1], mMat[1][0]))
  const tL = cDiv(detM, mMat[1][1])
  const rL = cDiv(cScale(mMat[1][0], -1), mMat[1][1])
  const rR = cDiv(mMat[0][1], mMat[1][1])
  const tR = cDiv([1, 0], mMat[1][1])

  const sMat: M2 = [
    [tL, rR],
    [rL, tR],
  ]
  let uSq = 0
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const entry = cAdd(
        cMul(cConj(sMat[0][i]!), sMat[0][j]!),
        cMul(cConj(sMat[1][i]!), sMat[1][j]!),
      )
      const exp: C2 = i === j ? [1, 0] : [0, 0]
      uSq += cNormSq(cSub(entry, exp))
    }
  }
  const fFwd = cMul([0, -1], cSub(tL, [1, 0]))
  const optErr = Math.abs(2 * fFwd[1] - (cNormSq(cSub(tL, [1, 0])) + cNormSq(rL)))
  return {
    tAmp: tL,
    rAmp: rL,
    sUnitarityErr: Math.sqrt(uSq),
    probSumErr: Math.abs(cNormSq(tL) + cNormSq(rL) - 1),
    opticalTheoremErr: optErr,
    deltaEven: 0.5 * cArg(cAdd(tL, rL)),
    deltaOdd: 0.5 * cArg(cSub(tL, rL)),
  }
}

function unwrapDeltaDiff(dp: number, dm: number): number {
  let diff = dp - dm
  while (diff > 0.5 * PI) diff -= PI
  while (diff < -0.5 * PI) diff += PI
  return diff
}

function computeSMatrixSweepTS(sameOrientation: boolean, impactB: number): ExactSMatrixPointTS[] {
  const dp = 1e-5
  const rows: ExactSMatrixPointTS[] = []
  for (let j = 0; j < 8; j++) {
    const pRel = 0.2 + 0.14 * j
    const e = 2 * walk1Omega(pRel)
    const pt = computeExactSMatrixAtPTS(pRel, sameOrientation, impactB, 0.0)
    const ptP = computeExactSMatrixAtPTS(pRel + dp, sameOrientation, impactB, 0.0)
    const ptM = computeExactSMatrixAtPTS(pRel - dp, sameOrientation, impactB, 0.0)
    const de = 2 * (walk1Omega(pRel + dp) - walk1Omega(pRel - dp))
    const dd = unwrapDeltaDiff(ptP.deltaEven, ptM.deltaEven)
    rows.push({
      pRel,
      energyE: e,
      tRe: pt.tAmp[0],
      tIm: pt.tAmp[1],
      rRe: pt.rAmp[0],
      rIm: pt.rAmp[1],
      tProb: cNormSq(pt.tAmp),
      rProb: cNormSq(pt.rAmp),
      sUnitarityErr: pt.sUnitarityErr,
      probSumErr: pt.probSumErr,
      opticalTheoremErr: pt.opticalTheoremErr,
      deltaEven: pt.deltaEven,
      deltaOdd: pt.deltaOdd,
      timeDelayEven: (2 * dd) / de,
    })
  }
  return rows
}

export interface BoundMoleculeTS {
  readonly foundInGap: boolean
  readonly energyMol: number
  readonly bindingEnergy: number
  readonly eigenResidual: number
  readonly localizationProbM2: number
}

export function detectBoundMoleculeInGapTS(
  sameOrientation: boolean,
  impactB: number,
): BoundMoleculeTS {
  const mSites = 16
  const dim = mSites * 4
  const pots = channelPotentials(sameOrientation, impactB)
  const potAtM = (m: number) =>
    m === 0 ? pots[1] : m === 1 ? pots[2] : m === mSites - 1 ? pots[0] : 0

  const uRe = new Float64Array(dim * dim)
  const uIm = new Float64Array(dim * dim)
  for (let m = 0; m < mSites; m++) {
    const thLoc = COLL_THETA_M + potAtM(m)
    const c = Math.cos(thLoc)
    const s = Math.sin(thLoc)
    const wRe = [
      [c * c, -s * s, 0, 0],
      [-s * s, c * c, 0, 0],
      [0, 0, c * c, -s * s],
      [0, 0, -s * s, c * c],
    ]
    const wIm = [
      [0, 0, -c * s, -c * s],
      [0, 0, -c * s, -c * s],
      [-c * s, -c * s, 0, 0],
      [-c * s, -c * s, 0, 0],
    ]
    const dstM = [(m + 1) % mSites, (m + mSites - 1) % mSites, m, m]
    for (let rs = 0; rs < 4; rs++) {
      const row = dstM[rs]! * 4 + rs
      for (let cs = 0; cs < 4; cs++) {
        const col = m * 4 + cs
        uRe[row * dim + col] = wRe[rs]![cs]!
        uIm[row * dim + col] = wIm[rs]![cs]!
      }
    }
  }

  const gapTop = 2 * COLL_THETA_M
  let bestFound = false
  let bestE = 0
  let bestRes = Infinity
  let bestLoc = 0
  const aRe = new Float64Array(dim * dim)
  const aIm = new Float64Array(dim * dim)

  for (let kScan = 1; kScan <= 11; kScan++) {
    let sigmaE = 0.05 + ((gapTop - 0.09) * kScan) / 12
    let v = allocCVec(dim)
    v.re[0] = 0.5
    v.re[1] = 0.5
    v.re[2] = 0.5
    v.re[3] = 0.5

    for (let iter = 0; iter < 8; iter++) {
      const epsR = iter < 2 ? 2e-3 : 1e-7
      const tR = (1 + epsR) * Math.cos(-sigmaE)
      const tI = (1 + epsR) * Math.sin(-sigmaE)
      aRe.set(uRe)
      aIm.set(uIm)
      for (let i = 0; i < dim; i++) {
        aRe[i * dim + i] = aRe[i * dim + i]! - tR
        aIm[i * dim + i] = aIm[i * dim + i]! - tI
      }
      v = solveLinearC(aRe, aIm, v, dim)
      normalizeCVec(v)
      const uv = matVecC(uRe, uIm, v, dim)
      const [rqR, rqI] = innerCVec(v, uv)
      let eNew = -Math.atan2(rqI, rqR)
      if (eNew < 0) eNew += 2 * PI
      sigmaE = eNew
    }

    const uv = matVecC(uRe, uIm, v, dim)
    const [rqR, rqI] = innerCVec(v, uv)
    let eVal = -Math.atan2(rqI, rqR)
    if (eVal < 0) eVal += 2 * PI
    const lR = Math.cos(-eVal)
    const lI = Math.sin(-eVal)
    let resSq = 0
    for (let i = 0; i < dim; i++) {
      const dr = uv.re[i]! - (v.re[i]! * lR - v.im[i]! * lI)
      const di = uv.im[i]! - (v.re[i]! * lI + v.im[i]! * lR)
      resSq += dr * dr + di * di
    }
    const res = Math.sqrt(resSq)
    let loc = 0
    for (let m = 0; m < mSites; m++) {
      if (Math.min(m, mSites - m) <= 2) {
        for (let s = 0; s < 4; s++) loc += v.re[m * 4 + s]! ** 2 + v.im[m * 4 + s]! ** 2
      }
    }
    if (res < 1e-10 && eVal > 0.03 && eVal < gapTop - 0.01 && loc > 0.65) {
      if (!bestFound || res < bestRes) {
        bestFound = true
        bestE = eVal
        bestRes = res
        bestLoc = loc
      }
    }
  }

  return {
    foundInGap: bestFound,
    energyMol: bestE,
    bindingEnergy: bestFound ? gapTop - bestE : 0,
    eigenResidual: bestFound ? bestRes : 0,
    localizationProbM2: bestLoc,
  }
}

export interface LiveCollisionRunTS {
  readonly unitarityMaxErr: number
  readonly reversalErr: number
  readonly dwellProbMean: number
  readonly dwellProbPeak: number
  readonly postTransProb: number
  readonly postReflProb: number
}

function applyLive2SolitonStep(
  psi: CVec,
  scratch: CVec,
  lS: number,
  pots: readonly [number, number, number],
  forward: boolean,
): void {
  const re = psi.re
  const im = psi.im
  const applyHalfCoins = (sgn: number) => {
    const th = sgn * 0.5 * COLL_THETA_M
    const ch = Math.cos(th)
    const sh = Math.sin(th)
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        const base = (x1 * lS + x2) * 4
        for (let s2 = 0; s2 < 2; s2++) {
          const ia = base + s2
          const ib = base + 2 + s2
          const ar = re[ia]!
          const ai = im[ia]!
          const br = re[ib]!
          const bi = im[ib]!
          re[ia] = ar * ch + bi * sh
          im[ia] = ai * ch - br * sh
          re[ib] = br * ch + ai * sh
          im[ib] = bi * ch - ar * sh
        }
        for (let s1 = 0; s1 < 2; s1++) {
          const ia = base + s1 * 2
          const ib = ia + 1
          const ar = re[ia]!
          const ai = im[ia]!
          const br = re[ib]!
          const bi = im[ib]!
          re[ia] = ar * ch + bi * sh
          im[ia] = ai * ch - br * sh
          re[ib] = br * ch + ai * sh
          im[ib] = bi * ch - ar * sh
        }
      }
    }
  }
  const applyInt = (sgn: number) => {
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        let r = x1 - x2
        if (r > lS / 2) r -= lS
        if (r < -lS / 2) r += lS
        const deltaTh = r === 0 ? pots[1] : r === 2 ? pots[2] : r === -2 ? pots[0] : 0
        if (deltaTh === 0) continue
        const th = sgn * deltaTh
        const cd = Math.cos(th)
        const sd = Math.sin(th)
        const base = (x1 * lS + x2) * 4
        for (let s2 = 0; s2 < 2; s2++) {
          const ia = base + s2
          const ib = base + 2 + s2
          const ar = re[ia]!
          const ai = im[ia]!
          const br = re[ib]!
          const bi = im[ib]!
          re[ia] = ar * cd + bi * sd
          im[ia] = ai * cd - br * sd
          re[ib] = br * cd + ai * sd
          im[ib] = bi * cd - ar * sd
        }
        for (let s1 = 0; s1 < 2; s1++) {
          const ia = base + s1 * 2
          const ib = ia + 1
          const ar = re[ia]!
          const ai = im[ia]!
          const br = re[ib]!
          const bi = im[ib]!
          re[ia] = ar * cd + bi * sd
          im[ia] = ai * cd - br * sd
          re[ib] = br * cd + ai * sd
          im[ib] = bi * cd - ar * sd
        }
      }
    }
  }

  if (forward) {
    applyHalfCoins(1)
    zeroCVec(scratch)
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        const base = (x1 * lS + x2) * 4
        for (let s1 = 0; s1 < 2; s1++) {
          const nx1 = s1 === 0 ? (x1 + 1) % lS : (x1 + lS - 1) % lS
          for (let s2 = 0; s2 < 2; s2++) {
            const nx2 = s2 === 0 ? (x2 + 1) % lS : (x2 + lS - 1) % lS
            const dst = (nx1 * lS + nx2) * 4 + s1 * 2 + s2
            scratch.re[dst] = re[base + s1 * 2 + s2]!
            scratch.im[dst] = im[base + s1 * 2 + s2]!
          }
        }
      }
    }
    copyCVec(psi, scratch)
    applyHalfCoins(1)
    applyInt(1)
  } else {
    applyInt(-1)
    applyHalfCoins(-1)
    zeroCVec(scratch)
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        const base = (x1 * lS + x2) * 4
        for (let s1 = 0; s1 < 2; s1++) {
          const nx1 = s1 === 0 ? (x1 + lS - 1) % lS : (x1 + 1) % lS
          for (let s2 = 0; s2 < 2; s2++) {
            const nx2 = s2 === 0 ? (x2 + lS - 1) % lS : (x2 + 1) % lS
            const dst = (nx1 * lS + nx2) * 4 + s1 * 2 + s2
            scratch.re[dst] = re[base + s1 * 2 + s2]!
            scratch.im[dst] = im[base + s1 * 2 + s2]!
          }
        }
      }
    }
    copyCVec(psi, scratch)
    applyHalfCoins(-1)
  }
}

function runLive2SolitonCollisionTS(
  lS: number,
  tSteps: number,
  p0: number,
  sameOrientation: boolean,
  impactB: number,
): LiveCollisionRunTS {
  const dim = lS * lS * 4
  const psi = allocCVec(dim)
  const scratch = allocCVec(dim)
  const mSites = lS / 2
  const m0 = -(mSites * 0.25)
  const sigmaQ = 0.42

  const relRe = new Float64Array(mSites * 4)
  const relIm = new Float64Array(mSites * 4)
  for (let j = 1; j < mSites / 2; j++) {
    const qJ = (2 * PI * j) / mSites
    const pJ = 0.5 * qJ
    const wJ = Math.exp(-0.5 * ((qJ - 2 * p0) / sigmaQ) ** 2)
    const uP = walk1PosEigenspinor(pJ)
    const uM = walk1PosEigenspinor(-pJ)
    const spin4: readonly C2[] = [
      cMul(uP[0], uM[0]),
      cMul(uP[0], uM[1]),
      cMul(uP[1], uM[0]),
      cMul(uP[1], uM[1]),
    ]
    for (let mIdx = 0; mIdx < mSites; mIdx++) {
      const mSigned = mIdx <= mSites / 2 ? mIdx : mIdx - mSites
      const ph = cPolar(wJ, qJ * (mSigned - m0))
      for (let k = 0; k < 4; k++) {
        const val = cMul(ph, spin4[k]!)
        relRe[mIdx * 4 + k] = relRe[mIdx * 4 + k]! + val[0]
        relIm[mIdx * 4 + k] = relIm[mIdx * 4 + k]! + val[1]
      }
    }
  }

  for (let x1 = 0; x1 < lS; x1++) {
    for (let x2 = 0; x2 < lS; x2++) {
      if ((x1 + x2) % 2 !== 0) continue
      const rMod = (x1 + lS - x2) % lS
      const mIdx = rMod / 2
      const base = (x1 * lS + x2) * 4
      for (let k = 0; k < 4; k++) {
        psi.re[base + k] = relRe[mIdx * 4 + k]!
        psi.im[base + k] = relIm[mIdx * 4 + k]!
      }
    }
  }
  normalizeCVec(psi)
  const psiInit = { re: Float64Array.from(psi.re), im: Float64Array.from(psi.im) }
  const pots = channelPotentials(sameOrientation, impactB)

  let maxUnitErr = 0
  let dwellSum = 0
  let dwellCnt = 0
  let dwellPeak = 0
  let postTrans = 0
  let postRefl = 0
  const winLo = Math.floor(tSteps / 3)
  const winHi = Math.floor((5 * tSteps) / 6)

  for (let t = 1; t <= tSteps; t++) {
    applyLive2SolitonStep(psi, scratch, lS, pots, true)
    let nsq = 0
    let pClose = 0
    let pCrossed = 0
    let pRefl = 0
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        const base = (x1 * lS + x2) * 4
        let pXy = 0
        for (let k = 0; k < 4; k++) pXy += psi.re[base + k]! ** 2 + psi.im[base + k]! ** 2
        nsq += pXy
        let r = x1 - x2
        if (r > lS / 2) r -= lS
        if (r < -lS / 2) r += lS
        if (r === 0) pClose += pXy
        else if (r > 0) pCrossed += pXy
        else pRefl += pXy
      }
    }
    maxUnitErr = Math.max(maxUnitErr, Math.abs(nsq - 1))
    if (t >= winLo && t <= winHi) {
      dwellSum += pClose
      dwellCnt++
      dwellPeak = Math.max(dwellPeak, pClose)
    }
    if (t === tSteps) {
      postTrans = pCrossed
      postRefl = pRefl
    }
  }

  for (let t = 0; t < tSteps; t++) applyLive2SolitonStep(psi, scratch, lS, pots, false)
  let revSq = 0
  for (let i = 0; i < dim; i++) {
    revSq += (psi.re[i]! - psiInit.re[i]!) ** 2 + (psi.im[i]! - psiInit.im[i]!) ** 2
  }
  return {
    unitarityMaxErr: maxUnitErr,
    reversalErr: Math.sqrt(revSq),
    dwellProbMean: dwellSum / dwellCnt,
    dwellProbPeak: dwellPeak,
    postTransProb: postTrans,
    postReflProb: postRefl,
  }
}

function runLiveMoleculeTrappingTS(
  lS: number,
  tSteps: number,
  sameOrientation: boolean,
  impactB: number,
): number {
  const dim = lS * lS * 4
  const psi = allocCVec(dim)
  const scratch = allocCVec(dim)
  const xMid = Math.floor(lS / 2)
  const base = (xMid * lS + xMid) * 4
  for (let k = 0; k < 4; k++) psi.re[base + k] = 0.5
  const pots = channelPotentials(sameOrientation, impactB)
  let lateSum = 0
  let lateCnt = 0
  const winStart = Math.floor(tSteps / 2)

  for (let t = 1; t <= tSteps; t++) {
    applyLive2SolitonStep(psi, scratch, lS, pots, true)
    let pMol = 0
    for (let x1 = 0; x1 < lS; x1++) {
      for (let x2 = 0; x2 < lS; x2++) {
        let r = x1 - x2
        if (r > lS / 2) r -= lS
        if (r < -lS / 2) r += lS
        if (Math.abs(r) <= 2) {
          const b = (x1 * lS + x2) * 4
          for (let k = 0; k < 4; k++) pMol += psi.re[b + k]! ** 2 + psi.im[b + k]! ** 2
        }
      }
    }
    if (t >= winStart) {
      lateSum += pMol
      lateCnt++
    }
  }
  return lateSum / lateCnt
}

export interface Part2ResultTS {
  readonly pRef: number
  readonly maxSUnitarityErr: number
  readonly maxProbSumErr: number
  readonly maxOpticalTheoremErr: number
  readonly oppositeB1T2: number
  readonly oppositeB2T2: number
  readonly oppositeB2DeltaEven: number
  readonly liveTransRatioOppVsSame: number
  readonly liveMolTrapOppMean: number
  readonly liveMolTrapSameMean: number
  readonly liveMolTrapFreeMean: number
  readonly moleculeTrappingRatioOppVsSame: number
  readonly boundMoleculeOpposite: BoundMoleculeTS
  readonly boundMoleculeSame: BoundMoleculeTS
  readonly liveOppositeB0: LiveCollisionRunTS
  readonly liveSameB0: LiveCollisionRunTS
  readonly liveFreeB2: LiveCollisionRunTS
  readonly oppositeB0Sweep: readonly ExactSMatrixPointTS[]
  readonly sameB0Sweep: readonly ExactSMatrixPointTS[]
}

export function runPart2TwoSolitonColliderTS(lS: number, tSteps: number): Part2ResultTS {
  const oppositeB0Sweep = computeSMatrixSweepTS(false, 0)
  const sameB0Sweep = computeSMatrixSweepTS(true, 0)
  let maxU = 0
  let maxP = 0
  let maxO = 0
  for (const row of [...oppositeB0Sweep, ...sameB0Sweep]) {
    maxU = Math.max(maxU, row.sUnitarityErr)
    maxP = Math.max(maxP, row.probSumErr)
    maxO = Math.max(maxO, row.opticalTheoremErr)
  }
  const pRef = 0.62
  const b1 = computeExactSMatrixAtPTS(pRef, false, 1, 0.0)
  const b2 = computeExactSMatrixAtPTS(pRef, false, 2, 0.0)
  maxU = Math.max(maxU, b1.sUnitarityErr, b2.sUnitarityErr)
  maxP = Math.max(maxP, b1.probSumErr, b2.probSumErr)
  maxO = Math.max(maxO, b1.opticalTheoremErr, b2.opticalTheoremErr)

  const boundMoleculeOpposite = detectBoundMoleculeInGapTS(false, 0)
  const boundMoleculeSame = detectBoundMoleculeInGapTS(true, 0)
  const liveOppositeB0 = runLive2SolitonCollisionTS(lS, tSteps, pRef, false, 0)
  const liveSameB0 = runLive2SolitonCollisionTS(lS, tSteps, pRef, true, 0)
  const liveFreeB2 = runLive2SolitonCollisionTS(lS, tSteps, pRef, false, 2)
  const trapOpp = runLiveMoleculeTrappingTS(lS, tSteps, false, 0)
  const trapSame = runLiveMoleculeTrappingTS(lS, tSteps, true, 0)
  const trapFree = runLiveMoleculeTrappingTS(lS, tSteps, false, 2)

  return {
    pRef,
    maxSUnitarityErr: maxU,
    maxProbSumErr: maxP,
    maxOpticalTheoremErr: maxO,
    oppositeB1T2: cNormSq(b1.tAmp),
    oppositeB2T2: cNormSq(b2.tAmp),
    oppositeB2DeltaEven: b2.deltaEven,
    liveTransRatioOppVsSame: liveOppositeB0.postTransProb / Math.max(liveSameB0.postTransProb, 1e-12),
    liveMolTrapOppMean: trapOpp,
    liveMolTrapSameMean: trapSame,
    liveMolTrapFreeMean: trapFree,
    moleculeTrappingRatioOppVsSame: trapOpp / Math.max(trapSame, 1e-12),
    boundMoleculeOpposite,
    boundMoleculeSame,
    liveOppositeB0,
    liveSameB0,
    liveFreeB2,
    oppositeB0Sweep,
    sameB0Sweep,
  }
}

// ============================================================================
// 5. Part 3: Live Adiabatic Topological Spin-Statistics Exchange Braiding
// ============================================================================

type Quat = readonly [number, number, number, number]
const Q_ONE: Quat = [1, 0, 0, 0]
const Q_NEG_ONE: Quat = [-1, 0, 0, 0]
const Q_I: Quat = [0, 1, 0, 0]
const Q_J: Quat = [0, 0, 1, 0]

const qMul = (x: Quat, y: Quat): Quat => [
  x[0] * y[0] - x[1] * y[1] - x[2] * y[2] - x[3] * y[3],
  x[0] * y[1] + x[1] * y[0] + x[2] * y[3] - x[3] * y[2],
  x[0] * y[2] - x[1] * y[3] + x[2] * y[0] + x[3] * y[1],
  x[0] * y[3] + x[1] * y[2] - x[2] * y[1] + x[3] * y[0],
]
const qConj = (x: Quat): Quat => [x[0], -x[1], -x[2], -x[3]]

function build2TElements(): Quat[] {
  const elems: Quat[] = []
  for (const s of [1, -1]) {
    elems.push([s, 0, 0, 0], [0, s, 0, 0], [0, 0, s, 0], [0, 0, 0, s])
  }
  for (const sa of [0.5, -0.5]) {
    for (const sb of [0.5, -0.5]) {
      for (const sc of [0.5, -0.5]) {
        for (const sd of [0.5, -0.5]) {
          elems.push([sa, sb, sc, sd])
        }
      }
    }
  }
  return elems
}

function rho2Mat(q: Quat): C2[] {
  return [
    [q[0], q[3]],
    [q[1], q[2]],
    [-q[1], q[2]],
    [q[0], -q[3]],
  ]
}

function rho3Mat(q: Quat): C2[] {
  const [a, b, c, d] = q
  const vals = [
    1 - 2 * (c * c + d * d),
    2 * (b * c - a * d),
    2 * (b * d + a * c),
    2 * (b * c + a * d),
    1 - 2 * (b * b + d * d),
    2 * (c * d - a * b),
    2 * (b * d - a * c),
    2 * (c * d + a * b),
    1 - 2 * (b * b + c * c),
  ]
  return vals.map((v): C2 => [v, 0])
}

function matMulSmall(a: readonly C2[], b: readonly C2[], d: number): C2[] {
  const out: C2[] = new Array(d * d).fill([0, 0])
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      let acc: C2 = [0, 0]
      for (let k = 0; k < d; k++) acc = cAdd(acc, cMul(a[i * d + k]!, b[k * d + j]!))
      out[i * d + j] = acc
    }
  }
  return out
}

function matFrobDiffSmall(a: readonly C2[], b: readonly C2[]): number {
  let sq = 0
  for (let i = 0; i < a.length; i++) sq += cNormSq(cSub(a[i]!, b[i]!))
  return Math.sqrt(sq)
}

function tjunction2TConnection(
  u: number,
  v: number,
  vOther: number,
  trivialFlux: boolean,
  flipEdgeSign = false,
): Quat {
  if (trivialFlux) return Q_ONE
  if (u === 1 && v === 0 && vOther === 2) return Q_I
  if (u === 0 && v === 1 && vOther === 2) return qConj(Q_I)
  if (u === 0 && v === 3 && vOther === 2) return Q_J
  if (u === 3 && v === 0 && vOther === 2) return qConj(Q_J)
  if (u === 3 && v === 0 && vOther === 1) return qConj(Q_I)
  if (u === 0 && v === 3 && vOther === 1) return Q_I
  if (u === 0 && v === 2 && vOther === 1) return flipEdgeSign ? Q_J : qConj(Q_J)
  if (u === 2 && v === 0 && vOther === 1) return flipEdgeSign ? qConj(Q_J) : Q_J
  return Q_ONE
}

function tjunctionPairIndex(va: number, vb: number): number {
  let idx = 0
  for (let a = 0; a < 4; a++) {
    for (let b = 0; b < 4; b++) {
      if (a === b) continue
      if (a === va && b === vb) return idx
      idx++
    }
  }
  throw new Error('identical sites disallowed')
}

function applyAdiabaticBondStepTS(
  psi: CVec,
  dRep: number,
  u: number,
  v: number,
  phiAngle: number,
  jDt: number,
  trivialFlux: boolean,
  flipEdgeSign: boolean,
): void {
  const d2 = dRep * dRep
  const cU = Math.cos(jDt)
  const sU = Math.sin(jDt)
  const diagU = -Math.cos(phiAngle)
  const diagV = Math.cos(phiAngle)
  const off = -Math.sin(phiAngle)
  const newURe = new Float64Array(d2)
  const newUIm = new Float64Array(d2)
  const newVRe = new Float64Array(d2)
  const newVIm = new Float64Array(d2)

  for (let vOther = 0; vOther < 4; vOther++) {
    if (vOther === u || vOther === v) continue
    const g = tjunction2TConnection(u, v, vOther, trivialFlux, flipEdgeSign)
    const rho = dRep === 2 ? rho2Mat(g) : rho3Mat(g)

    const pU = tjunctionPairIndex(u, vOther) * d2
    const pV = tjunctionPairIndex(v, vOther) * d2
    for (let sb = 0; sb < dRep; sb++) {
      for (let sa = 0; sa < dRep; sa++) {
        const iu = pU + sa * dRep + sb
        const iv = pV + sa * dRep + sb
        const ur = psi.re[iu]!
        const ui = psi.im[iu]!
        const vr = psi.re[iv]!
        const vi = psi.im[iv]!
        let rdvr = 0
        let rdvi = 0
        let rur = 0
        let rui = 0
        for (let k = 0; k < dRep; k++) {
          const r1 = rho[k * dRep + sa]!
          const vkR = psi.re[pV + k * dRep + sb]!
          const vkI = psi.im[pV + k * dRep + sb]!
          rdvr += r1[0] * vkR + r1[1] * vkI
          rdvi += r1[0] * vkI - r1[1] * vkR

          const r2 = rho[sa * dRep + k]!
          const ukR = psi.re[pU + k * dRep + sb]!
          const ukI = psi.im[pU + k * dRep + sb]!
          rur += r2[0] * ukR - r2[1] * ukI
          rui += r2[0] * ukI + r2[1] * ukR
        }
        const hur = ur * diagU + rdvr * off
        const hui = ui * diagU + rdvi * off
        const hvr = vr * diagV + rur * off
        const hvi = vi * diagV + rui * off
        const offIdx = sa * dRep + sb
        newURe[offIdx] = ur * cU + hui * sU
        newUIm[offIdx] = ui * cU - hur * sU
        newVRe[offIdx] = vr * cU + hvi * sU
        newVIm[offIdx] = vi * cU - hvr * sU
      }
    }
    for (let k = 0; k < d2; k++) {
      psi.re[pU + k] = newURe[k]!
      psi.im[pU + k] = newUIm[k]!
      psi.re[pV + k] = newVRe[k]!
      psi.im[pV + k] = newVIm[k]!
    }

    const qU = tjunctionPairIndex(vOther, u) * d2
    const qV = tjunctionPairIndex(vOther, v) * d2
    for (let sa = 0; sa < dRep; sa++) {
      for (let sb = 0; sb < dRep; sb++) {
        const iu = qU + sa * dRep + sb
        const iv = qV + sa * dRep + sb
        const ur = psi.re[iu]!
        const ui = psi.im[iu]!
        const vr = psi.re[iv]!
        const vi = psi.im[iv]!
        let rdvr = 0
        let rdvi = 0
        let rur = 0
        let rui = 0
        for (let k = 0; k < dRep; k++) {
          const r1 = rho[k * dRep + sb]!
          const vkR = psi.re[qV + sa * dRep + k]!
          const vkI = psi.im[qV + sa * dRep + k]!
          rdvr += r1[0] * vkR + r1[1] * vkI
          rdvi += r1[0] * vkI - r1[1] * vkR

          const r2 = rho[sb * dRep + k]!
          const ukR = psi.re[qU + sa * dRep + k]!
          const ukI = psi.im[qU + sa * dRep + k]!
          rur += r2[0] * ukR - r2[1] * ukI
          rui += r2[0] * ukI + r2[1] * ukR
        }
        const hur = ur * diagU + rdvr * off
        const hui = ui * diagU + rdvi * off
        const hvr = vr * diagV + rur * off
        const hvi = vi * diagV + rui * off
        const offIdx = sa * dRep + sb
        newURe[offIdx] = ur * cU + hui * sU
        newUIm[offIdx] = ui * cU - hur * sU
        newVRe[offIdx] = vr * cU + hvi * sU
        newVIm[offIdx] = vi * cU - hvr * sU
      }
    }
    for (let k = 0; k < d2; k++) {
      psi.re[qU + k] = newURe[k]!
      psi.im[qU + k] = newUIm[k]!
      psi.re[qV + k] = newVRe[k]!
      psi.im[qV + k] = newVIm[k]!
    }
  }
}

function applyAdiabaticHopTS(
  psi: CVec,
  dRep: number,
  u: number,
  v: number,
  nAd: number,
  jDt: number,
  trivialFlux: boolean,
  flipEdgeSign: boolean,
  forward: boolean,
): void {
  const smoothC4 = (tau: number) => {
    const t2 = tau * tau
    const t5 = t2 * t2 * tau
    return t5 * (126 - 420 * tau + 540 * t2 - 315 * t2 * tau + 70 * t2 * t2)
  }
  if (forward) {
    for (let step = 0; step < nAd; step++) {
      const phi = PI * smoothC4((step + 0.5) / nAd)
      applyAdiabaticBondStepTS(psi, dRep, u, v, phi, jDt, trivialFlux, flipEdgeSign)
    }
  } else {
    for (let step = nAd - 1; step >= 0; step--) {
      const phi = PI * smoothC4((step + 0.5) / nAd)
      applyAdiabaticBondStepTS(psi, dRep, u, v, phi, -jDt, trivialFlux, flipEdgeSign)
    }
  }
}

export interface BraidSectorResultTS {
  readonly repDim: number
  readonly hilbertDim: number
  readonly adiabaticStepsPerHop: number
  readonly totalUnitarySteps: number
  readonly adiabaticFidelity: number
  readonly unitarityMaxErr: number
  readonly reversalErr: number
  readonly exchangeRatioRe: number
  readonly exchangeRatioIm: number
  readonly exchangePhaseRad: number
  readonly phaseErrFromTarget: number
  readonly doubleExchangeRatioRe: number
  readonly doubleExchangeRatioIm: number
}

export function runBraidSectorTS(
  dRep: number,
  nAd: number,
  trivialFlux: boolean,
  targetPhaseRad: number,
  flipEdgeSign = false,
): BraidSectorResultTS {
  const d2 = dRep * dRep
  const dim = 12 * d2
  const jDt = 0.45
  const psiInit = allocCVec(dim)
  const invSqrt2 = 1 / Math.SQRT2
  psiInit.re[tjunctionPairIndex(1, 2) * d2] = invSqrt2
  psiInit.re[tjunctionPairIndex(2, 1) * d2] = invSqrt2

  const exchHops: readonly (readonly [number, number])[] = [
    [1, 0],
    [0, 3],
    [2, 0],
    [0, 1],
    [3, 0],
    [0, 2],
  ]
  const refHops: readonly (readonly [number, number])[] = [
    [1, 0],
    [0, 3],
    [3, 0],
    [0, 1],
    [2, 0],
    [0, 2],
  ]

  const psiExch = allocCVec(dim)
  copyCVec(psiExch, psiInit)
  let maxUnitErr = 0
  for (const [u, v] of exchHops) {
    applyAdiabaticHopTS(psiExch, dRep, u, v, nAd, jDt, trivialFlux, flipEdgeSign, true)
    maxUnitErr = Math.max(maxUnitErr, Math.abs(innerCVec(psiExch, psiExch)[0] - 1))
  }
  const ovExch = innerCVec(psiInit, psiExch)

  const psiExch2 = allocCVec(dim)
  copyCVec(psiExch2, psiExch)
  for (const [u, v] of exchHops) {
    applyAdiabaticHopTS(psiExch2, dRep, u, v, nAd, jDt, trivialFlux, flipEdgeSign, true)
  }
  const ovExch2 = innerCVec(psiInit, psiExch2)

  const psiRev = allocCVec(dim)
  copyCVec(psiRev, psiExch)
  for (let i = exchHops.length - 1; i >= 0; i--) {
    const [u, v] = exchHops[i]!
    applyAdiabaticHopTS(psiRev, dRep, u, v, nAd, jDt, trivialFlux, flipEdgeSign, false)
  }
  let revSq = 0
  for (let i = 0; i < dim; i++) {
    revSq += (psiRev.re[i]! - psiInit.re[i]!) ** 2 + (psiRev.im[i]! - psiInit.im[i]!) ** 2
  }

  const psiRef = allocCVec(dim)
  copyCVec(psiRef, psiInit)
  for (const [u, v] of refHops) {
    applyAdiabaticHopTS(psiRef, dRep, u, v, nAd, jDt, trivialFlux, flipEdgeSign, true)
    maxUnitErr = Math.max(maxUnitErr, Math.abs(innerCVec(psiRef, psiRef)[0] - 1))
  }
  const ovRef = innerCVec(psiInit, psiRef)

  const psiRef2 = allocCVec(dim)
  copyCVec(psiRef2, psiRef)
  for (const [u, v] of refHops) {
    applyAdiabaticHopTS(psiRef2, dRep, u, v, nAd, jDt, trivialFlux, flipEdgeSign, true)
  }
  const ovRef2 = innerCVec(psiInit, psiRef2)

  const ratio = cDiv(ovExch, ovRef)
  const ratio2 = cDiv(ovExch2, ovRef2)
  let phase = cArg(ratio)
  if (phase < -0.5 * PI) phase += 2 * PI
  let perr = Math.abs(phase - targetPhaseRad)
  if (perr > PI) perr = Math.abs(2 * PI - perr)

  return {
    repDim: dRep,
    hilbertDim: dim,
    adiabaticStepsPerHop: nAd,
    totalUnitarySteps: 6 * nAd,
    adiabaticFidelity: Math.hypot(ovExch[0], ovExch[1]),
    unitarityMaxErr: maxUnitErr,
    reversalErr: Math.sqrt(revSq),
    exchangeRatioRe: ratio[0],
    exchangeRatioIm: ratio[1],
    exchangePhaseRad: phase,
    phaseErrFromTarget: perr,
    doubleExchangeRatioRe: ratio2[0],
    doubleExchangeRatioIm: ratio2[1],
  }
}

export interface Part3ResultTS {
  readonly group2TOrder: number
  readonly rho2HomomorphismMaxErr: number
  readonly rho3HomomorphismMaxErr: number
  readonly rho2NegOnePlusIdErr: number
  readonly rho3NegOneMinusIdErr: number
  readonly rho2CommutatorIJPlusIdErr: number
  readonly rho3CommutatorIJMinusIdErr: number
  readonly spinor2TBraid: BraidSectorResultTS
  readonly bosonAdjointA4Braid: BraidSectorResultTS
  readonly brokenFluxSpinorBraid: BraidSectorResultTS
}

export function runPart3TwoTBraidingTS(nAd: number): Part3ResultTS {
  const elems = build2TElements()
  let rho2HomErr = 0
  let rho3HomErr = 0
  for (const g of elems) {
    const r2g = rho2Mat(g)
    const r3g = rho3Mat(g)
    for (const h of elems) {
      const gh = qMul(g, h)
      rho2HomErr = Math.max(rho2HomErr, matFrobDiffSmall(matMulSmall(r2g, rho2Mat(h), 2), rho2Mat(gh)))
      rho3HomErr = Math.max(rho3HomErr, matFrobDiffSmall(matMulSmall(r3g, rho3Mat(h), 3), rho3Mat(gh)))
    }
  }
  const negId2: C2[] = [
    [-1, 0],
    [0, 0],
    [0, 0],
    [-1, 0],
  ]
  const id3: C2[] = [
    [1, 0],
    [0, 0],
    [0, 0],
    [0, 0],
    [1, 0],
    [0, 0],
    [0, 0],
    [0, 0],
    [1, 0],
  ]
  const commIJ = qMul(qMul(qConj(Q_J), qConj(Q_I)), qMul(Q_J, Q_I))
  return {
    group2TOrder: elems.length,
    rho2HomomorphismMaxErr: rho2HomErr,
    rho3HomomorphismMaxErr: rho3HomErr,
    rho2NegOnePlusIdErr: matFrobDiffSmall(rho2Mat(Q_NEG_ONE), negId2),
    rho3NegOneMinusIdErr: matFrobDiffSmall(rho3Mat(Q_NEG_ONE), id3),
    rho2CommutatorIJPlusIdErr: matFrobDiffSmall(rho2Mat(commIJ), negId2),
    rho3CommutatorIJMinusIdErr: matFrobDiffSmall(rho3Mat(commIJ), id3),
    spinor2TBraid: runBraidSectorTS(2, nAd, false, PI, false),
    bosonAdjointA4Braid: runBraidSectorTS(3, nAd, false, 0.0, false),
    brokenFluxSpinorBraid: runBraidSectorTS(2, nAd, true, 0.0, false),
  }
}

export interface FullColliderResultTS {
  readonly mode: 'smoke' | 'full'
  readonly cyclotomic: CyclotomicCheckpointTS
  readonly part1: Part1ResultTS
  readonly part2: Part2ResultTS
  readonly part3: Part3ResultTS
}

export function runUStarSolitonColliderTS(mode: 'smoke' | 'full' = 'full'): FullColliderResultTS {
  const [lPart1, lScan, scanBeats, lPart2, tColl, nAd] =
    mode === 'smoke' ? [32, 16, 36, 56, 20, 200] : [36, 16, 40, 64, 23, 240]
  return {
    mode,
    cyclotomic: verifyCyclotomicUStarCoinsTS(),
    part1: runPart1SolitonDispersionTS(lPart1, lScan, scanBeats),
    part2: runPart2TwoSolitonColliderTS(lPart2, tColl),
    part3: runPart3TwoTBraidingTS(nAd),
  }
}
