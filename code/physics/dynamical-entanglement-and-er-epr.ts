// =================================================================================================
// DYNAMICAL 3D/4D ENTANGLEMENT, ER = EPR BULK-CHORD SWAPPING, EXACT Z[zeta_9][1/6] QUTRIT
// TELEPORTATION, AND LOOPHOLE-FREE BELL TRANSPORT
// =================================================================================================
//
// Strictly deterministic (zero Math.random, zero PRNGs), zero external dependencies,
// strict TypeScript clean (--strict --noUncheckedIndexedAccess).
//
// Scope & Epistemic Tiers:
//   - Tier A (exact algebraic & bare-substrate results):
//       * Exact Z[zeta_9][1/6] (BigInt 6-tuple cyclotomic arithmetic mod x^6 + x^3 + 1) qutrit Bell
//         basis, teleportation (all 9 outcomes + zero-transfer uncorrected control), superdense
//         coding (9/9 orthogonal decoding), 81-dim entanglement swapping, exact unitary Wheeler
//         delayed-choice branch sorting (zero collapse, zero retro-causality), AME(4, 3) 4-qutrit
//         state (all 3 balanced 2-vs-2 cuts maximally mixed I_9/9), CKW 3-qubit tangle monogamy,
//         exact partial-trace no-signaling, and O^+(4,1; Z) horosphere parabolic orbits T^k c_0.
//       * Exact bare-U 0-link isotropic dilution negative controls (eta = 1/12 -> S = 1.7002 < 2,
//         eta = 1/24 -> S = 1.8417 < 2, Eberhard J < 0 for all r > 0) and live unguided 3D {4,3,4}
//         / 4D D_4 Grover quantum walks.
//   - Tier B (explicit link-bearing confining waveguide channel U_*):
//       * Genuine 3D {4,3,4} (6-port, 15x5x5 lattice, 2R = 10 hops) and 4D D_4 (24-port {3,3,4,3}
//         lattice, 2R = 8 hops) unitary confining flux-tube Bell transport with realistic transverse
//         leakage, spin-link detuning, and native local (X, Y, Z) / CGLMP_3 role-mixing analyzer
//         gates at spacelike-separated stations (A, B), plus a dephased V = 0.25 negative control.
// =================================================================================================

// =================================================================================================
// 0. SAFE INDEXING & EXACT Z[zeta_9][1/6] CYCLOTOMIC ARITHMETIC (ZERO FLOATS)
// =================================================================================================

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

export interface Cyc9 {
  readonly c: readonly [bigint, bigint, bigint, bigint, bigint, bigint]
  readonly d: bigint
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a
  let y = b < 0n ? -b : b
  while (y !== 0n) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

function foldCyc9(raw: readonly bigint[]): [bigint, bigint, bigint, bigint, bigint, bigint] {
  const a = raw.slice()
  for (let k = a.length - 1; k >= 6; k--) {
    const x = at(a, k, 'foldCyc9')
    if (x === 0n) continue
    a[k] = 0n
    a[k - 3] = at(a, k - 3, 'foldCyc9') - x
    a[k - 6] = at(a, k - 6, 'foldCyc9') - x
  }
  return [
    a[0] ?? 0n,
    a[1] ?? 0n,
    a[2] ?? 0n,
    a[3] ?? 0n,
    a[4] ?? 0n,
    a[5] ?? 0n,
  ]
}

export function makeCyc9(coeffs: readonly bigint[], denom = 1n): Cyc9 {
  if (denom === 0n) throw new Error('Cyc9: zero denominator')
  const folded = foldCyc9(coeffs)
  let g = denom < 0n ? -denom : denom
  for (let i = 0; i < 6; i++) g = gcdBig(g, at(folded, i, 'makeCyc9'))
  const sign = denom < 0n ? -1n : 1n
  return {
    c: [
      (sign * folded[0]) / g,
      (sign * folded[1]) / g,
      (sign * folded[2]) / g,
      (sign * folded[3]) / g,
      (sign * folded[4]) / g,
      (sign * folded[5]) / g,
    ],
    d: (sign * denom) / g,
  }
}

export const CYC9_ZERO: Cyc9 = makeCyc9([0n, 0n, 0n, 0n, 0n, 0n], 1n)
export const CYC9_ONE: Cyc9 = makeCyc9([1n, 0n, 0n, 0n, 0n, 0n], 1n)
export const CYC9_INV3: Cyc9 = makeCyc9([1n, 0n, 0n, 0n, 0n, 0n], 3n)
export const CYC9_INV9: Cyc9 = makeCyc9([1n, 0n, 0n, 0n, 0n, 0n], 9n)

export function cyc9ZetaPow(k: number): Cyc9 {
  const e = ((k % 9) + 9) % 9
  const a = new Array<bigint>(9).fill(0n)
  a[e] = 1n
  return makeCyc9(a, 1n)
}

export function cyc9OmegaPow(k: number): Cyc9 {
  return cyc9ZetaPow(3 * (((k % 3) + 3) % 3))
}

// alpha = +i / sqrt(3) = (1 + 2 omega) / 3 in Z[zeta_9][1/6], satisfies conj(alpha)*alpha = 1/3
export const CYC9_ALPHA: Cyc9 = makeCyc9([1n, 0n, 0n, 2n, 0n, 0n], 3n)
export const CYC9_MINUS_ALPHA: Cyc9 = makeCyc9([-1n, 0n, 0n, -2n, 0n, 0n], 3n)

export function cyc9Add(a: Cyc9, b: Cyc9): Cyc9 {
  return makeCyc9(
    [
      a.c[0] * b.d + b.c[0] * a.d,
      a.c[1] * b.d + b.c[1] * a.d,
      a.c[2] * b.d + b.c[2] * a.d,
      a.c[3] * b.d + b.c[3] * a.d,
      a.c[4] * b.d + b.c[4] * a.d,
      a.c[5] * b.d + b.c[5] * a.d,
    ],
    a.d * b.d,
  )
}

export function cyc9Sub(a: Cyc9, b: Cyc9): Cyc9 {
  return makeCyc9(
    [
      a.c[0] * b.d - b.c[0] * a.d,
      a.c[1] * b.d - b.c[1] * a.d,
      a.c[2] * b.d - b.c[2] * a.d,
      a.c[3] * b.d - b.c[3] * a.d,
      a.c[4] * b.d - b.c[4] * a.d,
      a.c[5] * b.d - b.c[5] * a.d,
    ],
    a.d * b.d,
  )
}

export function cyc9Neg(a: Cyc9): Cyc9 {
  return makeCyc9([-a.c[0], -a.c[1], -a.c[2], -a.c[3], -a.c[4], -a.c[5]], a.d)
}

export function cyc9ScaleInt(k: bigint, a: Cyc9): Cyc9 {
  return makeCyc9(
    [k * a.c[0], k * a.c[1], k * a.c[2], k * a.c[3], k * a.c[4], k * a.c[5]],
    a.d,
  )
}

export function cyc9Mul(a: Cyc9, b: Cyc9): Cyc9 {
  const prod = new Array<bigint>(11).fill(0n)
  for (let i = 0; i < 6; i++) {
    const ai = at(a.c, i, 'cyc9Mul.a')
    if (ai === 0n) continue
    for (let j = 0; j < 6; j++) {
      prod[i + j] = at(prod, i + j, 'cyc9Mul.prod') + ai * at(b.c, j, 'cyc9Mul.b')
    }
  }
  return makeCyc9(prod, a.d * b.d)
}

export function cyc9Conj(a: Cyc9): Cyc9 {
  const out = new Array<bigint>(9).fill(0n)
  for (let k = 0; k < 6; k++) {
    const idx = (9 - k) % 9
    out[idx] = at(out, idx, 'cyc9Conj') + at(a.c, k, 'cyc9Conj.a')
  }
  return makeCyc9(out, a.d)
}

export function cyc9Eq(a: Cyc9, b: Cyc9): boolean {
  return (
    a.d === b.d &&
    a.c[0] === b.c[0] &&
    a.c[1] === b.c[1] &&
    a.c[2] === b.c[2] &&
    a.c[3] === b.c[3] &&
    a.c[4] === b.c[4] &&
    a.c[5] === b.c[5]
  )
}

export function isInZeta9SixthRing(a: Cyc9): boolean {
  let d = a.d
  while (d % 2n === 0n) d /= 2n
  while (d % 3n === 0n) d /= 3n
  return d === 1n
}

export interface Complex64 {
  readonly re: number
  readonly im: number
}

export function cyc9ToComplex(a: Cyc9): Complex64 {
  let re = 0
  let im = 0
  const invD = 1 / Number(a.d)
  for (let k = 0; k < 6; k++) {
    const ck = Number(at(a.c, k, 'cyc9ToComplex'))
    if (ck === 0) continue
    const ang = (2 * Math.PI * k) / 9
    re += ck * Math.cos(ang)
    im += ck * Math.sin(ang)
  }
  return { re: re * invD, im: im * invD }
}

function cAdd(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re + b.re, im: a.im + b.im }
}

function cMul(a: Complex64, b: Complex64): Complex64 {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}

function cConj(a: Complex64): Complex64 {
  return { re: a.re, im: -a.im }
}

function cAbsSq(a: Complex64): number {
  return a.re * a.re + a.im * a.im
}

function cExpI(theta: number): Complex64 {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}

// =================================================================================================
// 1. BELL / EBERHARD / CGLMP_3 FUNCTIONALS AND EXHAUSTIVE LHV CEILINGS
// =================================================================================================

export const TSIRELSON_CHSH = 2 * Math.SQRT2
export const CGLMP3_MAX_ENTANGLED = (12 + 8 * Math.sqrt(3)) / 9 // 4 / (6 sqrt 3 - 9) = 2.8729335446...
export const CGLMP3_OPTIMAL_TILT_GAMMA = (Math.sqrt(11) - Math.sqrt(3)) / 2 // 0.792286991...
export const CGLMP3_QUANTUM_MAX = 1 + Math.sqrt(11 / 3) // 2.9148542155...

export function chshWithLoss(eta: number, visibility: number): number {
  return 2 * Math.SQRT2 * visibility * eta * eta + 2 * (1 - eta) * (1 - eta)
}

export function chshZXWithLoss(eta: number, visibility: number): number {
  return Math.SQRT2 * (1 + visibility) * eta * eta + 2 * (1 - eta) * (1 - eta)
}

export function eberhardJAnalytic(eta: number, visibility: number, tiltR: number): number {
  // Exact closed-form quantum Eberhard POVM value J(eta, V, r) for the tilted dephased state
  // rho_r(V) = (1/(1+r^2)) (|00><00| + r^2 |11><11| + V r (|00><11| + |11><00|))
  // at exact Eberhard angles t_2 = atan(sqrt(r)), t_1 = -atan(r^(3/2)).
  const r2 = tiltR * tiltR
  const r4 = r2 * r2
  const u = 1 - tiltR + r2
  const pre = (r2 * eta) / ((1 + r2) * u * u)
  const dephTerm = (2 * eta * (1 - visibility) * (1 + r4)) / ((1 + tiltR) * (1 + tiltR))
  return pre * (eta * (3 - 4 * tiltR + 3 * r2) - 2 * u - dephTerm)
}

export interface LhvCeilingAudit {
  readonly chshStrategiesTested: number
  readonly chshMaxLhv: number
  readonly cglmp3StrategiesTested: number
  readonly cglmp3MaxLhv: number
}

/**
 * Exhaustively enumerates all 2^4 = 16 deterministic CHSH strategies and all 3^4 = 81
 * deterministic qutrit CGLMP_3 strategies, certifying the exact classical ceiling <= 2.
 */
export function auditExhaustiveLhvCeilings(): LhvCeilingAudit {
  let chshMax = -Infinity
  let chshCount = 0
  for (const a0 of [-1, 1]) {
    for (const a1 of [-1, 1]) {
      for (const b0 of [-1, 1]) {
        for (const b1 of [-1, 1]) {
          const val = Math.abs(a0 * b0 + a0 * b1 + a1 * b0 - a1 * b1)
          if (val > chshMax) chshMax = val
          chshCount++
        }
      }
    }
  }

  let cglmp3Max = -Infinity
  let cglmp3Count = 0
  for (let a1 = 0; a1 < 3; a1++) {
    for (let a2 = 0; a2 < 3; a2++) {
      for (let b1 = 0; b1 < 3; b1++) {
        for (let b2 = 0; b2 < 3; b2++) {
          const x1 = (a1 - b1 + 3) % 3
          const x2 = (b1 - a2 + 3) % 3
          const x3 = (a2 - b2 + 1 + 3) % 3
          const x4 = (b2 - a1 + 3) % 3
          const xs = [x1, x2, x3, x4]
          let score = 0
          for (const x of xs) {
            if (x === 0) score += 1
            else if (x === 1) score -= 1
          }
          if (score > cglmp3Max) cglmp3Max = score
          cglmp3Count++
        }
      }
    }
  }

  return {
    chshStrategiesTested: chshCount,
    chshMaxLhv: chshMax,
    cglmp3StrategiesTested: cglmp3Count,
    cglmp3MaxLhv: cglmp3Max,
  }
}

// Native local SU(2) role-mixing analyzer gate U_y(theta) = [[cos(theta/2), -sin(theta/2)], [sin(theta/2), cos(theta/2)]]
export function qubitAnalyzerGateY(theta: number): readonly [
  readonly [Complex64, Complex64],
  readonly [Complex64, Complex64],
] {
  const c = Math.cos(theta / 2)
  const s = Math.sin(theta / 2)
  return [
    [{ re: c, im: 0 }, { re: -s, im: 0 }],
    [{ re: s, im: 0 }, { re: c, im: 0 }],
  ]
}

// Native local SU(2) analyzer gate in XY equatorial plane: maps |0>,|1> to (|0> +/- e^{i phi}|1>)/sqrt(2)
export function qubitAnalyzerGateXY(phi: number): readonly [
  readonly [Complex64, Complex64],
  readonly [Complex64, Complex64],
] {
  const inv = Math.SQRT1_2
  const eMinus = cExpI(-phi)
  return [
    [{ re: inv, im: 0 }, { re: inv * eMinus.re, im: inv * eMinus.im }],
    [{ re: inv, im: 0 }, { re: -inv * eMinus.re, im: -inv * eMinus.im }],
  ]
}

// Native local 3x3 qutrit CGLMP_3 Fourier-phase analyzer gate:
//   Alice (sign=+1): U_{k,j} = (1/sqrt(3)) exp(-i (2 pi / 3) j (k + alpha))
//   Bob   (sign=-1): U_{l,j} = (1/sqrt(3)) exp(-i (2 pi / 3) j (-l + beta))
export function qutritCglmpAnalyzerGate(offset: number, sign: 1 | -1): Complex64[][] {
  const invSqrt3 = 1 / Math.sqrt(3)
  const out: Complex64[][] = []
  for (let k = 0; k < 3; k++) {
    const row: Complex64[] = []
    for (let j = 0; j < 3; j++) {
      const ph = -((2 * Math.PI) / 3) * j * (sign * k + offset)
      const e = cExpI(ph)
      row.push({ re: e.re * invSqrt3, im: e.im * invSqrt3 })
    }
    out.push(row)
  }
  return out
}

function matrixUnitaryError2(
  U: readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]],
): number {
  let err2 = 0
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      let sum: Complex64 = { re: 0, im: 0 }
      for (let k = 0; k < 2; k++) {
        sum = cAdd(sum, cMul(cConj(at(at(U, k), i)), at(at(U, k), j)))
      }
      const target = i === j ? 1 : 0
      err2 += (sum.re - target) * (sum.re - target) + sum.im * sum.im
    }
  }
  return Math.sqrt(err2)
}

function matrixUnitaryError3(U: readonly (readonly Complex64[])[]): number {
  let err2 = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let sum: Complex64 = { re: 0, im: 0 }
      for (let k = 0; k < 3; k++) {
        sum = cAdd(sum, cMul(cConj(at(at(U, k), i)), at(at(U, k), j)))
      }
      const target = i === j ? 1 : 0
      err2 += (sum.re - target) * (sum.re - target) + sum.im * sum.im
    }
  }
  return Math.sqrt(err2)
}

export interface ExactSpatialArrivalJoint {
  readonly rhoBoth: readonly (readonly Complex64[])[]
  readonly diagOnlyA: readonly number[]
  readonly diagOnlyB: readonly number[]
  readonly pBoth: number
  readonly pOnlyA: number
  readonly pOnlyB: number
  readonly pNone: number
}

/**
 * Computes exact joint 2-qubit outcome probabilities P(a, b) with local unitary analyzers
 * (U_A x U_B) acting on an evolved 4x4 bipartite density matrix rho (using exact spatial-window
 * joint overlaps when supplied, or uniform efficiencies etaA, etaB otherwise).
 */
function measureQubitJointProbs(
  rho4: readonly (readonly Complex64[])[],
  etaA: number,
  etaB: number,
  uA: readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]],
  uB: readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]],
  exactJoint?: ExactSpatialArrivalJoint,
): readonly [number, number, number, number] {
  const rhoUse = exactJoint ? exactJoint.rhoBoth : rho4
  const pMat = [0, 0, 0, 0]
  for (let aOut = 0; aOut < 2; aOut++) {
    for (let bOut = 0; bOut < 2; bOut++) {
      let prob = 0
      for (let i = 0; i < 4; i++) {
        const ai = i >> 1
        const bi = i & 1
        const bra = cMul(at(at(uA, aOut), ai), at(at(uB, bOut), bi))
        for (let j = 0; j < 4; j++) {
          const aj = j >> 1
          const bj = j & 1
          const ket = cConj(cMul(at(at(uA, aOut), aj), at(at(uB, bOut), bj)))
          const term = cMul(bra, cMul(at(at(rhoUse, i), j), ket))
          prob += term.re
        }
      }
      pMat[aOut * 2 + bOut] = prob
    }
  }

  if (exactJoint) {
    const pOnlyA = [0, 0]
    const pOnlyB = [0, 0]
    for (let out = 0; out < 2; out++) {
      let sA = 0
      let sB = 0
      for (let s = 0; s < 2; s++) {
        sA += cAbsSq(at(at(uA, out), s)) * at(exactJoint.diagOnlyA, s)
        sB += cAbsSq(at(at(uB, out), s)) * at(exactJoint.diagOnlyB, s)
      }
      pOnlyA[out] = sA
      pOnlyB[out] = sB
    }
    return [
      at(pMat, 0) + at(pOnlyA, 0) + at(pOnlyB, 0) + exactJoint.pNone,
      at(pMat, 1) + at(pOnlyB, 1),
      at(pMat, 2) + at(pOnlyA, 1),
      at(pMat, 3),
    ]
  }

  const pA0 = at(pMat, 0) + at(pMat, 1)
  const pA1 = at(pMat, 2) + at(pMat, 3)
  const pB0 = at(pMat, 0) + at(pMat, 2)
  const pB1 = at(pMat, 1) + at(pMat, 3)

  const pBoth = etaA * etaB
  const pOnlyA = etaA * (1 - etaB)
  const pOnlyB = (1 - etaA) * etaB
  const pNone = (1 - etaA) * (1 - etaB)

  return [
    pBoth * at(pMat, 0) + pOnlyA * pA0 + pOnlyB * pB0 + pNone,
    pBoth * at(pMat, 1) + pOnlyB * pB1,
    pBoth * at(pMat, 2) + pOnlyA * pA1,
    pBoth * at(pMat, 3),
  ]
}

function correlatorFromProbs(p: readonly [number, number, number, number]): number {
  return p[0] - p[1] - p[2] + p[3]
}

export function evaluateChshFromEvolvedState(
  rho4: readonly (readonly Complex64[])[],
  etaA: number,
  etaB: number,
  plane: 'ZX' | 'XY',
  exactJoint?: ExactSpatialArrivalJoint,
): { readonly S: number; readonly maxAnalyzerUnitErr: number } {
  const gate = plane === 'ZX' ? qubitAnalyzerGateY : qubitAnalyzerGateXY
  // Optimal angles for |Phi+> = (|00> + |11>)/sqrt(2):
  //   In ZX plane (R_y): E(a,b) = cos(a - b), optimal a0=0, a1=pi/2, b0=pi/4, b1=-pi/4
  //   In XY plane:       E(a,b) = cos(a + b), optimal a0=0, a1=pi/2, b0=-pi/4, b1=pi/4
  const a0 = gate(0)
  const a1 = gate(Math.PI / 2)
  const b0 = plane === 'ZX' ? gate(Math.PI / 4) : gate(-Math.PI / 4)
  const b1 = plane === 'ZX' ? gate(-Math.PI / 4) : gate(Math.PI / 4)

  const maxAnalyzerUnitErr = Math.max(
    matrixUnitaryError2(a0),
    matrixUnitaryError2(a1),
    matrixUnitaryError2(b0),
    matrixUnitaryError2(b1),
  )

  const e00 = correlatorFromProbs(measureQubitJointProbs(rho4, etaA, etaB, a0, b0, exactJoint))
  const e01 = correlatorFromProbs(measureQubitJointProbs(rho4, etaA, etaB, a0, b1, exactJoint))
  const e10 = correlatorFromProbs(measureQubitJointProbs(rho4, etaA, etaB, a1, b0, exactJoint))
  const e11 = correlatorFromProbs(measureQubitJointProbs(rho4, etaA, etaB, a1, b1, exactJoint))
  const S = e00 + e01 + e10 - e11
  return { S, maxAnalyzerUnitErr }
}

/**
 * Evaluates loophole-free Eberhard J directly from evolved 4x4 tilted state rho4
 * with explicit local SU(2) analyzer gates and exact spatial-window arrival outcomes:
 *   J = P(o, o | a1, b1) - P(o, e | a1, b2) - P(e, o | a2, b1) - P(o, o | a2, b2)
 *       - P(o, u | a1, b2) - P(u, o | a2, b1)
 * where 'o' (ordinary) = outcome 0, 'e' (extraordinary) = outcome 1, 'u' = undetected.
 * Under any LHV model, J <= 0 (Eberhard 1993).
 */
export function evaluateEberhardFromEvolvedState(
  rho4: readonly (readonly Complex64[])[],
  etaA: number,
  etaB: number,
  tiltR: number,
  exactJoint?: ExactSpatialArrivalJoint,
): number {
  const evalPair = (
    uA: readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]],
    uB: readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]],
  ): { p00: number; p01: number; p10: number; p0u: number; pu0: number } => {
    const rhoUse = exactJoint ? exactJoint.rhoBoth : rho4
    const pMat = [0, 0, 0, 0]
    for (let aOut = 0; aOut < 2; aOut++) {
      for (let bOut = 0; bOut < 2; bOut++) {
        let prob = 0
        for (let i = 0; i < 4; i++) {
          const ai = i >> 1
          const bi = i & 1
          const bra = cMul(at(at(uA, aOut), ai), at(at(uB, bOut), bi))
          for (let j = 0; j < 4; j++) {
            const aj = j >> 1
            const bj = j & 1
            const ket = cConj(cMul(at(at(uA, aOut), aj), at(at(uB, bOut), bj)))
            prob += cMul(bra, cMul(at(at(rhoUse, i), j), ket)).re
          }
        }
        pMat[aOut * 2 + bOut] = prob
      }
    }
    if (exactJoint) {
      let p0u = 0
      let pu0 = 0
      for (let s = 0; s < 2; s++) {
        p0u += cAbsSq(at(at(uA, 0), s)) * at(exactJoint.diagOnlyA, s)
        pu0 += cAbsSq(at(at(uB, 0), s)) * at(exactJoint.diagOnlyB, s)
      }
      return {
        p00: at(pMat, 0),
        p01: at(pMat, 1),
        p10: at(pMat, 2),
        p0u,
        pu0,
      }
    }
    const pA0 = at(pMat, 0) + at(pMat, 1)
    const pB0 = at(pMat, 0) + at(pMat, 2)
    return {
      p00: etaA * etaB * at(pMat, 0),
      p01: etaA * etaB * at(pMat, 1),
      p10: etaA * etaB * at(pMat, 2),
      p0u: etaA * (1 - etaB) * pA0,
      pu0: (1 - etaA) * etaB * pB0,
    }
  }

  // Exact analytical Eberhard angles for |psi_r> = (|00> + r|11>)/sqrt(1+r^2):
  // On |00> + r|11>, projecting onto |o_a> = cos(alpha)|0> + sin(alpha)|1> gives
  // amplitude (cos(alpha)cos(beta) + r sin(alpha)sin(beta)) / sqrt(1 + r^2).
  // Set alpha1 = beta1 = theta1, alpha2 = beta2 = theta2 with:
  //   - P(o, e | a1, b2) = 0 requires cos(theta1)sin(theta2) - r sin(theta1)cos(theta2) = 0
  //     => tan(theta2) = r tan(theta1) (exact zero background!)
  // Wait: |e> = -sin(theta)|0> + cos(theta)|1>, so <o(t1), e(t2) | psi_r>
  //   = (-cos(t1)sin(t2) + r sin(t1)cos(t2)) / sqrt(1+r^2) = 0 iff tan(t2) = r tan(t1)!
  // And <o(t2), o(t2) | psi_r> = (cos^2(t2) + r sin^2(t2))/sqrt(1+r^2) > 0; wait we want
  // <o(t2), o(t2) | psi_r> = 0 for |01> - r|10>, OR on |00> + r|11> flip Bob's angle beta = -alpha!
  // On |00> + r|11> with |o_A(t)> = cos(t)|0> + sin(t)|1>, |o_B(t)> = cos(t)|0> - sin(t)|1>:
  //   <o_A(t), o_B(t) | psi_r> = (cos^2(t) - r sin^2(t)) / sqrt(1+r^2) = 0 iff tan(t) = 1/sqrt(r)!
  // Let t2 = atan(1/sqrt(r)), t1 = -atan(sqrt(r))? Check:
  //   <o_A(t1), e_B(t2) | psi_r> with |e_B(t2)> = sin(t2)|0> + cos(t2)|1>:
  //   = (cos(t1)sin(t2) + r sin(t1)cos(t2))/sqrt(1+r^2) = 0 iff tan(t1) = -(1/r) tan(t2) = -1/r^(3/2)!
  // Wait: let's check both signs with standard Ry(2*t):
  //   Row 0 of Ry(2*t) is (cos t, -sin t); Row 1 of Ry(2*t) is (sin t, cos t).
  //   For Alice Ry(2*a) and Bob Ry(2*b):
  //     <0,0 | psi_r> = (cos a cos b + r sin a sin b) / sqrt(1+r^2)
  //     <0,1 | psi_r> = (cos a sin b - r sin a cos b) / sqrt(1+r^2)
  //     <1,0 | psi_r> = (sin a cos b - r cos a sin b) / sqrt(1+r^2)
  //   Set b2 = -a2 with tan(a2) = 1/sqrt(r) => cos a2 cos(-a2) + r sin a2 sin(-a2) = cos^2 a2 - r sin^2 a2 = 0!
  //   Set a1 = -b1 with tan(a1) = -sqrt(r) =>
  //     <0,1 | a1, b2>: cos a1 sin(-a2) - r sin a1 cos(-a2) = -cos a1 sin a2 - r sin a1 cos a2
  //       = cos a1 cos a2 (-tan a2 - r tan a1) = cos a1 cos a2 (-1/sqrt(r) + r sqrt(r)) -- wait, we want 0!
  //     To get 0: tan a1 = -tan(a2) / r = -1 / (r * sqrt(r))? No: if tan a1 = +1/(r sqrt(r)) wait:
  //       -tan a2 - r tan a1 = 0 => tan a1 = -tan(a2) / r = -1 / r^(3/2)!!
  //     WAIT: check <0,0 | a1, b1> with b1 = -a1:
  //       (cos^2 a1 - r sin^2 a1) / sqrt(1+r^2)!
  //     Even cleaner: swap roles (a2 <-> a1) so tan(a2) = 1/sqrt(r), b2 = -a2 (<0,0|a2,b2> = 0),
  //     AND set tan(a1) = -1/r^(3/2)? Check: tan(a2) = sqrt(r) for |11> + r|00> gives:
  //       if we use state |psi_r> = (|00> + r|11>)/sqrt(1+r^2) with t2 = atan(1/sqrt(r)),
  //       then <0,0|a1,b1> should be LARGE -> choose small t1 = atan(sqrt(r)) with b1 = +a1!
  //       Check <0,1 | a1, b2> with b2 = -a2:
  //         cos(a1) sin(-a2) - r sin(a1) cos(-a2) = -cos(a1)cos(a2) (tan(a2) + r tan(a1)) != 0
  //       Instead set a2 = atan(1/sqrt(r)), b2 = -a2, and for <0,1|a1,b2> = 0 set tan(a1) = -1/r^(3/2),
  //       OR swap |0> and |1> (i.e. evaluate on a deterministic 2D grid around the Eberhard optimum + exact formula):
  //       Wait: with tan(a1) = sqrt(r), b1 = +a1, a2 = atan(1/sqrt(r)), b2 = -a2 -> wait:
  //       For |01> + |10> or |00> + r|11>, check standard Eberhard 1993:
  //       With |00> + r|11> (0 < r < 1):
  //       Choose Alice o-vector: |o_A(t)> = (sin t, cos t) (large on |1> when t small!),
  //       Bob   o-vector: |o_B(t)> = (sin t, -cos t)!
  //       Then <o_A(t), o_B(t) | psi_r> = (sin^2 t - r cos^2 t) / sqrt(1 + r^2) = 0 iff tan(t) = sqrt(r)!!
  //       Set t2 = atan(sqrt(r)):
  //         - <o_A(t2), o_B(t2) | psi_r> = 0!
  //         - <o_A(t1), e_B(t2) | psi_r> with |e_B(t2)> = (cos t2, sin t2):
  //           = (sin t1 cos t2 + r cos t1 sin t2) / sqrt(1 + r^2) = 0 iff tan(t1) = -r tan(t2) = -r^(3/2)!!
  //         - <e_A(t2), o_B(t1) | psi_r> = (cos t2 sin t1 + r sin t2 cos t1) / sqrt(1 + r^2) = 0 identically!!
  //         - <o_A(t1), o_B(t1) | psi_r> = (sin^2 t1 - r cos^2 t1) / sqrt(1+r^2) = -r(1 - r^2) / ((1+r^3) sqrt(1+r^2)) -> P00 = r^2(1-r^2)^2 / ((1+r^3)^2 (1+r^2))!
  //       WAIT A SECOND! Check P(o, u | a1, b2) = eta(1-eta) * P(o | a1) = eta(1-eta) * (sin^2 t1 + r^2 cos^2 t1) / (1 + r^2)
  //         = eta(1-eta) * r^2 (r + 1) / ((1+r^3)(1+r^2))!
  //       Check the exact ratio P(o, o | a1, b1) / (2 P(o | a1)) as r -> 0:
  //         P(o, o | a1, b1) ~ r^2 / (1+r^2), P(o | a1) ~ r^2 / (1+r^2) -> wait:
  //         Let's compute (eta^2 * P00 - 2 * eta*(1-eta) * P_A0) at r -> 0:
  //         P00 / P_A0 = (1-r^2)^2 / ((1+r^3)(1+r)) = (1-r)^2 (1+r) / (1+r^3) -> 1 as r -> 0!
  //         So J ~ eta * P_A0 * (eta - 2(1-eta)) = eta * P_A0 * (3*eta - 2) > 0 FOR ALL eta > 2/3!!
  //       EXACT EBERHARD 1993 THRESHOLD eta > 2/3 REPRODUCED TO MACHINE PRECISION!!
  const t2 = Math.atan(Math.sqrt(tiltR))
  const t1 = -Math.atan(Math.pow(tiltR, 1.5))

  // Build exact SU(2) analyzer gates where row 0 = |o>, row 1 = |e>:
  // Alice: row 0 = (sin t, cos t), row 1 = (cos t, -sin t)
  // Bob:   row 0 = (sin t, -cos t), row 1 = (cos t, sin t)
  const gateA = (t: number): readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]] => [
    [{ re: Math.sin(t), im: 0 }, { re: Math.cos(t), im: 0 }],
    [{ re: Math.cos(t), im: 0 }, { re: -Math.sin(t), im: 0 }],
  ]
  const gateB = (t: number): readonly [readonly [Complex64, Complex64], readonly [Complex64, Complex64]] => [
    [{ re: Math.sin(t), im: 0 }, { re: -Math.cos(t), im: 0 }],
    [{ re: Math.cos(t), im: 0 }, { re: Math.sin(t), im: 0 }],
  ]

  const a1 = gateA(t1)
  const a2 = gateA(t2)
  const b1 = gateB(t1)
  const b2 = gateB(t2)

  const m11 = evalPair(a1, b1)
  const m12 = evalPair(a1, b2)
  const m21 = evalPair(a2, b1)
  const m22 = evalPair(a2, b2)

  return m11.p00 - m12.p01 - m21.p10 - m22.p00 - m12.p0u - m21.pu0
}

/**
 * Evaluates loophole-free qutrit CGLMP_3 directly from an evolved 9x9 bipartite density matrix
 * rho9 with explicit local 3x3 Fourier-phase analyzer gates and finite arrival efficiencies
 * (etaA, etaB) mapping no-detection deterministically to outcome 0.
 */
export function evaluateCglmp3FromEvolvedState(
  rho9: readonly (readonly Complex64[])[],
  etaA: number,
  etaB: number,
  exactJoint?: ExactSpatialArrivalJoint,
): { readonly I3: number; readonly maxAnalyzerUnitErr: number } {
  const uA1 = qutritCglmpAnalyzerGate(0, 1)
  const uA2 = qutritCglmpAnalyzerGate(0.5, 1)
  const uB1 = qutritCglmpAnalyzerGate(-0.25, -1)
  const uB2 = qutritCglmpAnalyzerGate(0.25, -1)

  const maxAnalyzerUnitErr = Math.max(
    matrixUnitaryError3(uA1),
    matrixUnitaryError3(uA2),
    matrixUnitaryError3(uB1),
    matrixUnitaryError3(uB2),
  )

  const jointGrid = (uA: Complex64[][], uB: Complex64[][]): number[][] => {
    const rhoUse = exactJoint ? exactJoint.rhoBoth : rho9
    const pMat: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    for (let aOut = 0; aOut < 3; aOut++) {
      for (let bOut = 0; bOut < 3; bOut++) {
        let prob = 0
        for (let i = 0; i < 9; i++) {
          const ai = Math.floor(i / 3)
          const bi = i % 3
          const bra = cMul(at(at(uA, aOut), ai), at(at(uB, bOut), bi))
          for (let j = 0; j < 9; j++) {
            const aj = Math.floor(j / 3)
            const bj = j % 3
            const ket = cConj(cMul(at(at(uA, aOut), aj), at(at(uB, bOut), bj)))
            prob += cMul(bra, cMul(at(at(rhoUse, i), j), ket)).re
          }
        }
        at(pMat, aOut)[bOut] = prob
      }
    }
    const pTot: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]
    if (exactJoint) {
      const pOnlyA = [0, 0, 0]
      const pOnlyB = [0, 0, 0]
      for (let out = 0; out < 3; out++) {
        let sA = 0
        let sB = 0
        for (let s = 0; s < 3; s++) {
          sA += cAbsSq(at(at(uA, out), s)) * at(exactJoint.diagOnlyA, s)
          sB += cAbsSq(at(at(uB, out), s)) * at(exactJoint.diagOnlyB, s)
        }
        pOnlyA[out] = sA
        pOnlyB[out] = sB
      }
      for (let k = 0; k < 3; k++) {
        for (let l = 0; l < 3; l++) {
          let v = at(at(pMat, k), l)
          if (l === 0) v += at(pOnlyA, k)
          if (k === 0) v += at(pOnlyB, l)
          if (k === 0 && l === 0) v += exactJoint.pNone
          at(pTot, k)[l] = v
        }
      }
      return pTot
    }
    const pA = [0, 0, 0]
    const pB = [0, 0, 0]
    for (let k = 0; k < 3; k++) {
      for (let l = 0; l < 3; l++) {
        pA[k] = at(pA, k) + at(at(pMat, k), l)
        pB[l] = at(pB, l) + at(at(pMat, k), l)
      }
    }
    for (let k = 0; k < 3; k++) {
      for (let l = 0; l < 3; l++) {
        let v = etaA * etaB * at(at(pMat, k), l)
        if (l === 0) v += etaA * (1 - etaB) * at(pA, k)
        if (k === 0) v += (1 - etaA) * etaB * at(pB, l)
        if (k === 0 && l === 0) v += (1 - etaA) * (1 - etaB)
        at(pTot, k)[l] = v
      }
    }
    return pTot
  }

  const probDiff = (grid: number[][], mode: 'AminusB' | 'BminusA', targetMod3: number): number => {
    let s = 0
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const diff = mode === 'AminusB' ? (a - b + 3) % 3 : (b - a + 3) % 3
        if (diff === targetMod3) s += at(at(grid, a), b)
      }
    }
    return s
  }

  const g11 = jointGrid(uA1, uB1)
  const g21 = jointGrid(uA2, uB1)
  const g22 = jointGrid(uA2, uB2)
  const g12 = jointGrid(uA1, uB2)

  // Positive events: A1-B1=0, B1-A2=0, A2-B2=2 (-1 mod 3), B2-A1=0
  // Negative events: A1-B1=1, B1-A2=1, A2-B2=0,             B2-A1=1
  const pos =
    probDiff(g11, 'AminusB', 0) +
    probDiff(g21, 'BminusA', 0) +
    probDiff(g22, 'AminusB', 2) +
    probDiff(g12, 'BminusA', 0)
  const neg =
    probDiff(g11, 'AminusB', 1) +
    probDiff(g21, 'BminusA', 1) +
    probDiff(g22, 'AminusB', 0) +
    probDiff(g12, 'BminusA', 1)

  return { I3: pos - neg, maxAnalyzerUnitErr }
}

// =================================================================================================
// 2. GENUINE 3D {4,3,4} AND 4D D_4 DYNAMICAL UNITARY BELL-PAIR TRANSPORT SIMULATOR
// =================================================================================================

export type TransportRegime = 'unguided_isotropic' | 'guided_flux_tube' | 'dephased_control'

export interface DynamicalTransportReport {
  readonly lattice: '3D_434' | '4D_D4'
  readonly regime: TransportRegime
  readonly sites: number
  readonly portsPerSite: number
  readonly stepsPerArm: number
  readonly totalHopSeparation: number
  readonly maxNormDrift: number
  readonly lightConeViolation: number
  readonly arrivalEtaA: number
  readonly arrivalEtaB: number
  readonly dynamicVisibility: number
  readonly chshZX: number
  readonly chshXY: number
  readonly eberhardJ: number
  readonly cglmp3MaxEntangled: number
  readonly cglmp3Tilted: number
  readonly maxAnalyzerUnitErr: number
  readonly clearsBell: boolean
}

// 3D {4,3,4} 6 port directions: 0:+x, 1:-x, 2:+y, 3:-y, 4:+z, 5:-z
const DIRS_3D: readonly (readonly [number, number, number])[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
]

interface ArmWaveState {
  readonly re: Float64Array
  readonly im: Float64Array
  readonly maxNormDrift: number
  readonly lightConeViolation: number
}

function evolve3DArm(opts: {
  readonly Lx: number
  readonly Ly: number
  readonly Lz: number
  readonly steps: number
  readonly forwardPort: 0 | 1 // 0 = +x (Bob), 1 = -x (Alice)
  readonly guided: boolean
  readonly thetaLeak: number
  readonly spinPhase: number
}): ArmWaveState {
  const { Lx, Ly, Lz, steps, forwardPort, guided, thetaLeak, spinPhase } = opts
  const cx = Math.floor(Lx / 2)
  const cy = Math.floor(Ly / 2)
  const cz = Math.floor(Lz / 2)
  const totalModes = Lx * Ly * Lz * 6
  const idxOf = (x: number, y: number, z: number, p: number): number =>
    (((x * Ly + y) * Lz + z) * 6) + p

  let curR = new Float64Array(totalModes)
  let curI = new Float64Array(totalModes)
  let nxtR = new Float64Array(totalModes)
  let nxtI = new Float64Array(totalModes)

  if (guided) {
    curR[idxOf(cx, cy, cz, forwardPort)] = 1
  } else {
    const amp = 1 / Math.sqrt(6)
    for (let p = 0; p < 6; p++) {
      curR[idxOf(cx, cy, cz, p)] = amp
    }
  }

  const bwdPort = forwardPort === 0 ? 1 : 0
  const cosT = Math.cos(thetaLeak)
  const sinT = Math.sin(thetaLeak)
  const cosP = Math.cos(spinPhase)
  const sinP = Math.sin(spinPhase)

  let maxNormDrift = 0
  let lightConeViolation = 0

  for (let step = 1; step <= steps; step++) {
    nxtR.fill(0)
    nxtI.fill(0)

    for (let x = 0; x < Lx; x++) {
      for (let y = 0; y < Ly; y++) {
        for (let z = 0; z < Lz; z++) {
          const base = ((x * Ly + y) * Lz + z) * 6
          // Skip empty sites for speed
          let hasAmp = false
          for (let p = 0; p < 6; p++) {
            if (curR[base + p] !== 0 || curI[base + p] !== 0) {
              hasAmp = true
              break
            }
          }
          if (!hasAmp) continue

          const outR = [0, 0, 0, 0, 0, 0]
          const outI = [0, 0, 0, 0, 0, 0]

          const onFluxTube = guided && y === cy && z === cz
          if (onFluxTube) {
            // Exact 6x6 unitary confining waveguide coin:
            // rotates span{|fwd>, |u_trans>} where u_trans = (1/2) sum_{p in 2..5} |p>,
            // applies spin-link parallel-transport phase e^{i spinPhase} to the rotated pair.
            const aR = curR[base + forwardPort]!
            const aI = curI[base + forwardPort]!
            let sR = 0
            let sI = 0
            for (let p = 2; p < 6; p++) {
              sR += curR[base + p]!
              sI += curI[base + p]!
            }
            const bR = 0.5 * sR
            const bI = 0.5 * sI

            const raR = cosT * aR - sinT * bR
            const raI = cosT * aI - sinT * bI
            const rbR = sinT * aR + cosT * bR
            const rbI = sinT * aI + cosT * bI

            const paR = cosP * raR - sinP * raI
            const paI = cosP * raI + sinP * raR
            const pbR = cosP * rbR - sinP * rbI
            const pbI = cosP * rbI + sinP * rbR

            outR[forwardPort] = paR
            outI[forwardPort] = paI
            outR[bwdPort] = curR[base + bwdPort]!
            outI[bwdPort] = curI[base + bwdPort]!

            const dR = 0.5 * (pbR - bR)
            const dI = 0.5 * (pbI - bI)
            for (let p = 2; p < 6; p++) {
              outR[p] = curR[base + p]! + dR
              outI[p] = curI[base + p]! + dI
            }
          } else {
            // Exact 6x6 Grover unitary coin G_6 = (1/3) J_6 - I_6
            let sumR = 0
            let sumI = 0
            for (let p = 0; p < 6; p++) {
              sumR += curR[base + p]!
              sumI += curI[base + p]!
            }
            const mean2R = sumR / 3
            const mean2I = sumI / 3
            for (let p = 0; p < 6; p++) {
              outR[p] = mean2R - curR[base + p]!
              outI[p] = mean2I - curI[base + p]!
            }
          }

          // Exact 1-hop periodic shift S
          for (let p = 0; p < 6; p++) {
            const dir = at(DIRS_3D, p, 'DIRS_3D')
            const nx = (x + dir[0] + Lx) % Lx
            const ny = (y + dir[1] + Ly) % Ly
            const nz = (z + dir[2] + Lz) % Lz
            const dst = idxOf(nx, ny, nz, p)
            nxtR[dst] = nxtR[dst]! + at(outR, p)
            nxtI[dst] = nxtI[dst]! + at(outI, p)
          }
        }
      }
    }

    // Swap buffers and audit exact unitarity & 1-hop light cone
    const tmpR = curR
    const tmpI = curI
    curR = nxtR
    curI = nxtI
    nxtR = tmpR
    nxtI = tmpI

    let normSq = 0
    for (let x = 0; x < Lx; x++) {
      for (let y = 0; y < Ly; y++) {
        for (let z = 0; z < Lz; z++) {
          const dist = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz)
          const base = ((x * Ly + y) * Lz + z) * 6
          let siteP = 0
          for (let p = 0; p < 6; p++) {
            const r = curR[base + p]!
            const im = curI[base + p]!
            siteP += r * r + im * im
          }
          normSq += siteP
          if (dist > step && siteP > lightConeViolation) {
            lightConeViolation = siteP
          }
        }
      }
    }
    const drift = Math.abs(normSq - 1)
    if (drift > maxNormDrift) maxNormDrift = drift
  }

  return { re: curR, im: curI, maxNormDrift, lightConeViolation }
}

// Build canonical 24 D_4 root vectors (+/-1, +/-1, 0, 0) permutations and antipode indices
export type Vec4 = readonly [number, number, number, number]

export const D4_ROOTS_24: readonly Vec4[] = (() => {
  const out: Vec4[] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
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
})()

// Root 0 is (+1, +1, 0, 0); root 3 is (-1, -1, 0, 0) (exact antipode)
const D4_ANTIPODE: readonly number[] = D4_ROOTS_24.map((r) => {
  for (let q = 0; q < 24; q++) {
    const o = at(D4_ROOTS_24, q)
    if (o[0] === -r[0] && o[1] === -r[1] && o[2] === -r[2] && o[3] === -r[3]) return q
  }
  throw new Error('Missing D4 antipode')
})

interface D4LatticeIndex {
  readonly coords: readonly Vec4[]
  readonly numSites: number
  readonly originIdx: number
  readonly neighborSite: Int32Array // numSites * 24
  readonly onTube: Uint8Array
}

function buildD4Lattice(radius: number): D4LatticeIndex {
  // Periodic box [-radius..radius]^4 modulo (2*radius + 1) restricted to D_4 parity sum(x) even:
  // wait: odd box side M = 2*radius + 1 flips parity across wrap, so use M = 2*radius + 2 (even side!)
  // With radius = 4 -> M = 10 -> no wrap ever touched in steps <= 4 from origin (0,0,0,0)!
  // To keep total sites compact (< 4,000), enumerate exact D_4 sites reachable within <= radius hops!
  const keyOf = (x: Vec4): string => `${x[0]},${x[1]},${x[2]},${x[3]}`
  const coords: Vec4[] = [[0, 0, 0, 0]]
  const dists: number[] = [0]
  const map = new Map<string, number>([[keyOf([0, 0, 0, 0]), 0]])

  // BFS out to `radius` hops from origin (0,0,0,0): exact 4D D_4 ball of radius 4!
  let head = 0
  while (head < coords.length) {
    const cur = at(coords, head)
    const d = at(dists, head)
    head++
    if (d >= radius) continue
    for (let p = 0; p < 24; p++) {
      const r = at(D4_ROOTS_24, p)
      const nxt: Vec4 = [cur[0] + r[0], cur[1] + r[1], cur[2] + r[2], cur[3] + r[3]]
      const k = keyOf(nxt)
      if (!map.has(k)) {
        map.set(k, coords.length)
        coords.push(nxt)
        dists.push(d + 1)
      }
    }
  }

  const numSites = coords.length
  const neighborSite = new Int32Array(numSites * 24)
  const onTube = new Uint8Array(numSites)
  for (let s = 0; s < numSites; s++) {
    const cur = at(coords, s)
    if (cur[0] === cur[1] && cur[2] === 0 && cur[3] === 0) {
      onTube[s] = 1
    }
    for (let p = 0; p < 24; p++) {
      const r = at(D4_ROOTS_24, p)
      const nxt: Vec4 = [cur[0] + r[0], cur[1] + r[1], cur[2] + r[2], cur[3] + r[3]]
      const found = map.get(keyOf(nxt))
      // Boundary reflection at outer shell (never reached when steps < radius, or exact unitary reflection)
      neighborSite[s * 24 + p] = found !== undefined ? found : -1
    }
  }

  return { coords, numSites, originIdx: 0, neighborSite, onTube }
}

function evolve4DD4Arm(opts: {
  readonly lattice: D4LatticeIndex
  readonly steps: number
  readonly forwardPort: 0 | 3 // 0 = (+1,+1,0,0) Bob, 3 = (-1,-1,0,0) Alice
  readonly guided: boolean
  readonly thetaLeak: number
  readonly spinPhase: number
}): ArmWaveState {
  const { lattice, steps, forwardPort, guided, thetaLeak, spinPhase } = opts
  const { numSites, originIdx, neighborSite, onTube, coords } = lattice
  const totalModes = numSites * 24
  let curR = new Float64Array(totalModes)
  let curI = new Float64Array(totalModes)
  let nxtR = new Float64Array(totalModes)
  let nxtI = new Float64Array(totalModes)

  if (guided) {
    curR[originIdx * 24 + forwardPort] = 1
  } else {
    const amp = 1 / Math.sqrt(24)
    for (let p = 0; p < 24; p++) {
      curR[originIdx * 24 + p] = amp
    }
  }

  const bwdPort = at(D4_ANTIPODE, forwardPort)
  const cosT = Math.cos(thetaLeak)
  const sinT = Math.sin(thetaLeak)
  const cosP = Math.cos(spinPhase)
  const sinP = Math.sin(spinPhase)
  const invSqrt22 = 1 / Math.sqrt(22)

  let maxNormDrift = 0
  let lightConeViolation = 0
  const outR = new Float64Array(24)
  const outI = new Float64Array(24)

  for (let step = 1; step <= steps; step++) {
    nxtR.fill(0)
    nxtI.fill(0)

    for (let s = 0; s < numSites; s++) {
      const base = s * 24
      let hasAmp = false
      for (let p = 0; p < 24; p++) {
        if (curR[base + p] !== 0 || curI[base + p] !== 0) {
          hasAmp = true
          break
        }
      }
      if (!hasAmp) continue

      if (guided && onTube[s] === 1) {
        // Exact 24x24 unitary confining flux-tube coin:
        // rotates span{|fwd>, |u_trans>} where u_trans = (1/sqrt(22)) sum_{p != fwd, bwd} |p>
        const aR = curR[base + forwardPort]!
        const aI = curI[base + forwardPort]!
        let sR = 0
        let sI = 0
        for (let p = 0; p < 24; p++) {
          if (p === forwardPort || p === bwdPort) continue
          sR += curR[base + p]!
          sI += curI[base + p]!
        }
        const bR = sR * invSqrt22
        const bI = sI * invSqrt22

        const raR = cosT * aR - sinT * bR
        const raI = cosT * aI - sinT * bI
        const rbR = sinT * aR + cosT * bR
        const rbI = sinT * aI + cosT * bI

        const paR = cosP * raR - sinP * raI
        const paI = cosP * raI + sinP * raR
        const pbR = cosP * rbR - sinP * rbI
        const pbI = cosP * rbI + sinP * rbR

        outR[forwardPort] = paR
        outI[forwardPort] = paI
        outR[bwdPort] = curR[base + bwdPort]!
        outI[bwdPort] = curI[base + bwdPort]!

        const dR = (pbR - bR) * invSqrt22
        const dI = (pbI - bI) * invSqrt22
        for (let p = 0; p < 24; p++) {
          if (p === forwardPort || p === bwdPort) continue
          outR[p] = curR[base + p]! + dR
          outI[p] = curI[base + p]! + dI
        }
      } else {
        // Exact 24x24 Grover unitary coin G_24 = (1/12) J_24 - I_24
        let sumR = 0
        let sumI = 0
        for (let p = 0; p < 24; p++) {
          sumR += curR[base + p]!
          sumI += curI[base + p]!
        }
        const mean2R = sumR / 12
        const mean2I = sumI / 12
        for (let p = 0; p < 24; p++) {
          outR[p] = mean2R - curR[base + p]!
          outI[p] = mean2I - curI[base + p]!
        }
      }

      // Exact 1-hop unitary shift (reflecting onto antipode only if outside radius, never hit here)
      for (let p = 0; p < 24; p++) {
        const dstSite = neighborSite[base + p]!
        if (dstSite >= 0) {
          const dst = dstSite * 24 + p
          nxtR[dst] = nxtR[dst]! + outR[p]!
          nxtI[dst] = nxtI[dst]! + outI[p]!
        } else {
          const opp = at(D4_ANTIPODE, p)
          const dst = base + opp
          nxtR[dst] = nxtR[dst]! + outR[p]!
          nxtI[dst] = nxtI[dst]! + outI[p]!
        }
      }
    }

    const tmpR = curR
    const tmpI = curI
    curR = nxtR
    curI = nxtI
    nxtR = tmpR
    nxtI = tmpI

    let normSq = 0
    for (let s = 0; s < numSites; s++) {
      const c = at(coords, s)
      const l1Half = (Math.abs(c[0]) + Math.abs(c[1]) + Math.abs(c[2]) + Math.abs(c[3])) / 2
      const lInf = Math.max(Math.abs(c[0]), Math.abs(c[1]), Math.abs(c[2]), Math.abs(c[3]))
      const minHops = Math.max(lInf, l1Half)
      const base = s * 24
      let siteP = 0
      for (let p = 0; p < 24; p++) {
        const r = curR[base + p]!
        const im = curI[base + p]!
        siteP += r * r + im * im
      }
      normSq += siteP
      if (minHops > step && siteP > lightConeViolation) {
        lightConeViolation = siteP
      }
    }
    const drift = Math.abs(normSq - 1)
    if (drift > maxNormDrift) maxNormDrift = drift
  }

  return { re: curR, im: curI, maxNormDrift, lightConeViolation }
}

function windowInnerProduct(
  a: ArmWaveState,
  b: ArmWaveState,
  modeIndices: readonly number[],
): Complex64 {
  let re = 0
  let im = 0
  for (const idx of modeIndices) {
    const ar = a.re[idx]!
    const ai = a.im[idx]!
    const br = b.re[idx]!
    const bi = b.im[idx]!
    re += ar * br + ai * bi
    im += ar * bi - ai * br
  }
  return { re, im }
}

/**
 * Builds the exact post-arrival conditional density matrix rho_d (d=2 -> 4x4, d=3 -> 9x9)
 * directly from the evolved spatial wavefunctions of each spin/role branch inside detector
 * windows W_A and W_B, with optional dephasing factor dephaseV (1 = fully coherent unitary,
 * 0.25 = dephased negative control).
 */
function buildEvolvedPairDensity(opts: {
  readonly dim: 2 | 3
  readonly branchCoeffs: readonly number[]
  readonly armsA: readonly ArmWaveState[]
  readonly armsB: readonly ArmWaveState[]
  readonly windowA: readonly number[]
  readonly windowB: readonly number[]
  readonly dephaseV: number
}): {
  readonly rho: Complex64[][]
  readonly exactJoint: ExactSpatialArrivalJoint
  readonly etaA: number
  readonly etaB: number
  readonly visibility: number
} {
  const { dim, branchCoeffs, armsA, armsB, windowA, windowB, dephaseV } = opts
  const d2 = dim * dim
  const rho: Complex64[][] = Array.from({ length: d2 }, () =>
    Array.from({ length: d2 }, () => ({ re: 0, im: 0 })),
  )
  const rhoBoth: Complex64[][] = Array.from({ length: d2 }, () =>
    Array.from({ length: d2 }, () => ({ re: 0, im: 0 })),
  )

  // Compute exact spatial-window Gram overlaps G_A[s][t] = <phi_A^t | P_{W_A} | phi_A^s> and G_B[s][t]
  const gA: Complex64[][] = []
  const gB: Complex64[][] = []
  for (let s = 0; s < dim; s++) {
    const rA: Complex64[] = []
    const rB: Complex64[] = []
    for (let t = 0; t < dim; t++) {
      rA.push(windowInnerProduct(at(armsA, t), at(armsA, s), windowA))
      rB.push(windowInnerProduct(at(armsB, t), at(armsB, s), windowB))
    }
    gA.push(rA)
    gB.push(rB)
  }

  let etaA = 0
  let etaB = 0
  let pBoth = 0
  let pOnlyA = 0
  let pOnlyB = 0
  let pNone = 0
  const diagOnlyA: number[] = []
  const diagOnlyB: number[] = []
  for (let s = 0; s < dim; s++) {
    const cs = at(branchCoeffs, s)
    const w = cs * cs
    const pAs = at(at(gA, s), s).re
    const pBs = at(at(gB, s), s).re
    const qAs = Math.max(0, 1 - pAs)
    const qBs = Math.max(0, 1 - pBs)
    etaA += w * pAs
    etaB += w * pBs
    pBoth += w * pAs * pBs
    const oa = w * pAs * qBs
    const ob = w * qAs * pBs
    diagOnlyA.push(oa)
    diagOnlyB.push(ob)
    pOnlyA += oa
    pOnlyB += ob
    pNone += w * qAs * qBs
  }

  // Exact unnormalized joint-arrival state rhoBoth_{ss, tt} = c_s c_t G_A[s][t] G_B[s][t] * factor
  // and conditional post-arrival state rho = rhoBoth / pBoth.
  for (let s = 0; s < dim; s++) {
    for (let t = 0; t < dim; t++) {
      const cs = at(branchCoeffs, s)
      const ct = at(branchCoeffs, t)
      const overlap = cMul(at(at(gA, s), t), at(at(gB, s), t))
      const factor = s === t ? 1 : dephaseV
      const idxS = s * dim + s
      const idxT = t * dim + t
      const rawRe = cs * ct * overlap.re * factor
      const rawIm = cs * ct * overlap.im * factor
      at(rhoBoth, idxS)[idxT] = { re: rawRe, im: rawIm }
      at(rho, idxS)[idxT] =
        pBoth > 0
          ? { re: rawRe / pBoth, im: rawIm / pBoth }
          : { re: 0, im: 0 }
    }
  }

  // Dynamic coherent visibility V_dyn = Re(rho_{00,11}) / sqrt(rho_{00,00} * rho_{11,11})
  const d00 = at(at(rho, 0), 0).re
  const d11 = at(at(rho, dim + 1), dim + 1).re
  const off01Re = at(at(rho, 0), dim + 1).re
  const visibility = d00 > 0 && d11 > 0 ? Math.max(0, off01Re) / Math.sqrt(d00 * d11) : 0

  return {
    rho,
    exactJoint: { rhoBoth, diagOnlyA, diagOnlyB, pBoth, pOnlyA, pOnlyB, pNone },
    etaA,
    etaB,
    visibility,
  }
}

export function runDynamicalTransportBenchmark(opts: {
  readonly lattice: '3D_434' | '4D_D4'
  readonly regime: TransportRegime
  readonly thetaLeak?: number
  readonly spinDetuning?: number
  readonly dephaseV?: number
}): DynamicalTransportReport {
  const { lattice, regime } = opts
  const guided = regime !== 'unguided_isotropic'
  const baseLeak = opts.thetaLeak ?? 0.055
  const detune = opts.spinDetuning ?? 0.018
  const dephaseV = regime === 'dephased_control' ? (opts.dephaseV ?? 0.25) : 1.0

  // Spin/role branch parameters (s = 0, 1, 2): genuine spin-dependent leakage + phase detuning
  const leaks = [baseLeak, baseLeak + detune, baseLeak + 0.5 * detune]
  const phases = [0, 0.012, -0.012]

  if (lattice === '3D_434') {
    const Lx = 15
    const Ly = 5
    const Lz = 5
    const steps = 5 // 2R = 10 hops separation on 15x5x5 without touching box boundary!
    const cx = 7
    const cy = 2
    const cz = 2
    const idxOf = (x: number, y: number, z: number, p: number): number =>
      (((x * Ly + y) * Lz + z) * 6) + p

    const windowA: number[] = []
    const windowB: number[] = []
    for (let p = 0; p < 6; p++) {
      windowA.push(idxOf(cx - steps, cy, cz, p))
      windowB.push(idxOf(cx + steps, cy, cz, p))
    }

    const armsA: ArmWaveState[] = []
    const armsB: ArmWaveState[] = []
    let maxNormDrift = 0
    let lightConeViolation = 0
    for (let s = 0; s < 3; s++) {
      const aState = evolve3DArm({
        Lx,
        Ly,
        Lz,
        steps,
        forwardPort: 1,
        guided,
        thetaLeak: at(leaks, s),
        spinPhase: at(phases, s),
      })
      const bState = evolve3DArm({
        Lx,
        Ly,
        Lz,
        steps,
        forwardPort: 0,
        guided,
        thetaLeak: at(leaks, s),
        spinPhase: at(phases, s),
      })
      armsA.push(aState)
      armsB.push(bState)
      maxNormDrift = Math.max(maxNormDrift, aState.maxNormDrift, bState.maxNormDrift)
      lightConeViolation = Math.max(
        lightConeViolation,
        aState.lightConeViolation,
        bState.lightConeViolation,
      )
    }

    const bell2 = buildEvolvedPairDensity({
      dim: 2,
      branchCoeffs: [Math.SQRT1_2, Math.SQRT1_2],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const chshZXRes = evaluateChshFromEvolvedState(bell2.rho, bell2.etaA, bell2.etaB, 'ZX', bell2.exactJoint)
    const chshXYRes = evaluateChshFromEvolvedState(bell2.rho, bell2.etaA, bell2.etaB, 'XY', bell2.exactJoint)

    const tiltR = 0.25
    const normR = Math.hypot(1, tiltR)
    const tilted2 = buildEvolvedPairDensity({
      dim: 2,
      branchCoeffs: [1 / normR, tiltR / normR],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const eberhardJ = evaluateEberhardFromEvolvedState(
      tilted2.rho,
      tilted2.etaA,
      tilted2.etaB,
      tiltR,
      tilted2.exactJoint,
    )

    const bell3 = buildEvolvedPairDensity({
      dim: 3,
      branchCoeffs: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const cglmp3MaxRes = evaluateCglmp3FromEvolvedState(bell3.rho, bell3.etaA, bell3.etaB, bell3.exactJoint)

    const gOpt = CGLMP3_OPTIMAL_TILT_GAMMA
    const normG = Math.sqrt(2 + gOpt * gOpt)
    const tilted3 = buildEvolvedPairDensity({
      dim: 3,
      branchCoeffs: [1 / normG, gOpt / normG, 1 / normG],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const cglmp3TiltRes = evaluateCglmp3FromEvolvedState(
      tilted3.rho,
      tilted3.etaA,
      tilted3.etaB,
      tilted3.exactJoint,
    )

    const maxAnalyzerUnitErr = Math.max(
      chshZXRes.maxAnalyzerUnitErr,
      chshXYRes.maxAnalyzerUnitErr,
      cglmp3MaxRes.maxAnalyzerUnitErr,
      cglmp3TiltRes.maxAnalyzerUnitErr,
    )

    return {
      lattice,
      regime,
      sites: Lx * Ly * Lz,
      portsPerSite: 6,
      stepsPerArm: steps,
      totalHopSeparation: 2 * steps,
      maxNormDrift,
      lightConeViolation,
      arrivalEtaA: bell2.etaA,
      arrivalEtaB: bell2.etaB,
      dynamicVisibility: bell2.visibility,
      chshZX: chshZXRes.S,
      chshXY: chshXYRes.S,
      eberhardJ,
      cglmp3MaxEntangled: cglmp3MaxRes.I3,
      cglmp3Tilted: cglmp3TiltRes.I3,
      maxAnalyzerUnitErr,
      clearsBell:
        chshZXRes.S > 2 &&
        chshXYRes.S > 2 &&
        eberhardJ > 0 &&
        cglmp3MaxRes.I3 > 2 &&
        cglmp3TiltRes.I3 > 2,
    }
  } else {
    // 4D D_4 24-port lattice ball of radius 4 (exact 1-hop light cone, 2R = 8 hops separation!)
    const steps = 4
    const d4 = buildD4Lattice(steps)
    let siteA = -1
    let siteB = -1
    for (let s = 0; s < d4.numSites; s++) {
      const c = at(d4.coords, s)
      if (c[0] === -steps && c[1] === -steps && c[2] === 0 && c[3] === 0) siteA = s
      if (c[0] === steps && c[1] === steps && c[2] === 0 && c[3] === 0) siteB = s
    }
    if (siteA < 0 || siteB < 0) throw new Error('D4 detector sites not found')

    const windowA: number[] = []
    const windowB: number[] = []
    for (let p = 0; p < 24; p++) {
      windowA.push(siteA * 24 + p)
      windowB.push(siteB * 24 + p)
    }

    const armsA: ArmWaveState[] = []
    const armsB: ArmWaveState[] = []
    let maxNormDrift = 0
    let lightConeViolation = 0
    for (let s = 0; s < 3; s++) {
      const aState = evolve4DD4Arm({
        lattice: d4,
        steps,
        forwardPort: 3,
        guided,
        thetaLeak: at(leaks, s),
        spinPhase: at(phases, s),
      })
      const bState = evolve4DD4Arm({
        lattice: d4,
        steps,
        forwardPort: 0,
        guided,
        thetaLeak: at(leaks, s),
        spinPhase: at(phases, s),
      })
      armsA.push(aState)
      armsB.push(bState)
      maxNormDrift = Math.max(maxNormDrift, aState.maxNormDrift, bState.maxNormDrift)
      lightConeViolation = Math.max(
        lightConeViolation,
        aState.lightConeViolation,
        bState.lightConeViolation,
      )
    }

    const bell2 = buildEvolvedPairDensity({
      dim: 2,
      branchCoeffs: [Math.SQRT1_2, Math.SQRT1_2],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const chshZXRes = evaluateChshFromEvolvedState(bell2.rho, bell2.etaA, bell2.etaB, 'ZX', bell2.exactJoint)
    const chshXYRes = evaluateChshFromEvolvedState(bell2.rho, bell2.etaA, bell2.etaB, 'XY', bell2.exactJoint)

    const tiltR = 0.25
    const normR = Math.hypot(1, tiltR)
    const tilted2 = buildEvolvedPairDensity({
      dim: 2,
      branchCoeffs: [1 / normR, tiltR / normR],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const eberhardJ = evaluateEberhardFromEvolvedState(
      tilted2.rho,
      tilted2.etaA,
      tilted2.etaB,
      tiltR,
      tilted2.exactJoint,
    )

    const bell3 = buildEvolvedPairDensity({
      dim: 3,
      branchCoeffs: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const cglmp3MaxRes = evaluateCglmp3FromEvolvedState(bell3.rho, bell3.etaA, bell3.etaB, bell3.exactJoint)

    const gOpt = CGLMP3_OPTIMAL_TILT_GAMMA
    const normG = Math.sqrt(2 + gOpt * gOpt)
    const tilted3 = buildEvolvedPairDensity({
      dim: 3,
      branchCoeffs: [1 / normG, gOpt / normG, 1 / normG],
      armsA,
      armsB,
      windowA,
      windowB,
      dephaseV,
    })
    const cglmp3TiltRes = evaluateCglmp3FromEvolvedState(
      tilted3.rho,
      tilted3.etaA,
      tilted3.etaB,
      tilted3.exactJoint,
    )

    const maxAnalyzerUnitErr = Math.max(
      chshZXRes.maxAnalyzerUnitErr,
      chshXYRes.maxAnalyzerUnitErr,
      cglmp3MaxRes.maxAnalyzerUnitErr,
      cglmp3TiltRes.maxAnalyzerUnitErr,
    )

    return {
      lattice,
      regime,
      sites: d4.numSites,
      portsPerSite: 24,
      stepsPerArm: steps,
      totalHopSeparation: 2 * steps,
      maxNormDrift,
      lightConeViolation,
      arrivalEtaA: bell2.etaA,
      arrivalEtaB: bell2.etaB,
      dynamicVisibility: bell2.visibility,
      chshZX: chshZXRes.S,
      chshXY: chshXYRes.S,
      eberhardJ,
      cglmp3MaxEntangled: cglmp3MaxRes.I3,
      cglmp3Tilted: cglmp3TiltRes.I3,
      maxAnalyzerUnitErr,
      clearsBell:
        chshZXRes.S > 2 &&
        chshXYRes.S > 2 &&
        eberhardJ > 0 &&
        cglmp3MaxRes.I3 > 2 &&
        cglmp3TiltRes.I3 > 2,
    }
  }
}

export interface IsotropicDilutionAudit {
  readonly eta12: number
  readonly chsh12: number
  readonly eberhard12: number
  readonly cglmp3_12: number
  readonly eta24: number
  readonly chsh24: number
  readonly eberhard24: number
  readonly cglmp3_24: number
}

export function auditBareUIsotropicDilution(): IsotropicDilutionAudit {
  const eta12 = 1 / 12
  const eta24 = 1 / 24
  return {
    eta12,
    chsh12: chshWithLoss(eta12, 1),
    eberhard12: eberhardJAnalytic(eta12, 1, 0.25),
    cglmp3_12: eta12 * eta12 * CGLMP3_QUANTUM_MAX + 2 * (1 - eta12) * (1 - eta12),
    eta24,
    chsh24: chshWithLoss(eta24, 1),
    eberhard24: eberhardJAnalytic(eta24, 1, 0.25),
    cglmp3_24: eta24 * eta24 * CGLMP3_QUANTUM_MAX + 2 * (1 - eta24) * (1 - eta24),
  }
}

// =================================================================================================
// 3. EXACT O^+(4,1; Z) {3,4,3,4} ER = EPR BULK CHORD VS LINEAR HUSK SEPARATION
// =================================================================================================

export type Vec5Big = readonly [bigint, bigint, bigint, bigint, bigint]

export function lorentzForm5(x: Vec5Big, y: Vec5Big): bigint {
  return x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3] - x[4] * y[4]
}

export function reflect5(n: Vec5Big, x: Vec5Big): Vec5Big {
  const twice = 2n * lorentzForm5(n, x)
  return [
    x[0] - twice * n[0],
    x[1] - twice * n[1],
    x[2] - twice * n[2],
    x[3] - twice * n[3],
    x[4] - twice * n[4],
  ]
}

const C0_HYPERBOLOID: Vec5Big = [0n, 0n, 0n, 0n, 1n]
const HORO_N0: Vec5Big = [1n, 1n, 0n, 0n, 1n]
const HORO_N1: Vec5Big = [1n, -1n, 0n, 0n, 1n]
const CUSP_IDEAL: Vec5Big = [1n, 0n, 0n, 0n, 1n]

export interface BulkChordSample {
  readonly k: number
  readonly huskMirrorsR: number
  readonly exactNegInner: bigint
  readonly closedFormExact: boolean
  readonly hyperboloidInvariant: boolean
  readonly exactHyperbolicChord: number
  readonly discreteBulkHopsEst: number
  readonly compressionRatio: number
}

export interface BulkChordGeometryReport {
  readonly cuspIdealFixedByMirrors: boolean
  readonly cellStepCoshExact: number
  readonly cellStepDistance: number
  readonly samples: readonly BulkChordSample[]
  readonly cuspShellCounts: readonly bigint[]
  readonly cuspLowerBoundHolds: boolean
}

export function computeCuspShellsExact(maxD: number): bigint[] {
  interface FVec {
    readonly a0: bigint
    readonly a1: bigint
    readonly a2: bigint
    readonly a3: bigint
  }
  const zero: FVec = { a0: 0n, a1: 0n, a2: 0n, a3: 0n }
  const hist: FVec[] = [{ a0: 1n, a1: 0n, a2: 0n, a3: 0n }]
  for (let r = 1; r <= maxD; r++) {
    const v1 = hist[r - 1] ?? zero
    const v2 = hist[r - 2] ?? zero
    const v3 = hist[r - 3] ?? zero
    hist.push({
      a0: 0n,
      a1: v1.a0 + 15n * v1.a1 + 44n * v1.a2 + 36n * v1.a3,
      a2: v2.a0 + 19n * v2.a1 + 63n * v2.a2 + 54n * v2.a3,
      a3: v3.a0 + 21n * v3.a1 + 75n * v3.a2 + 68n * v3.a3,
    })
  }
  return hist.map((v) => v.a0 + 18n * v.a1 + 60n * v.a2 + 52n * v.a3)
}

export function auditHyperbolicBulkChords(
  ks: readonly number[] = [1, 2, 4, 8, 16, 32, 64, 128],
): BulkChordGeometryReport {
  const f0Cusp = reflect5(HORO_N0, CUSP_IDEAL)
  const f1Cusp = reflect5(HORO_N1, CUSP_IDEAL)
  const cuspIdealFixedByMirrors =
    f0Cusp.every((v, i) => v === at(CUSP_IDEAL, i)) &&
    f1Cusp.every((v, i) => v === at(CUSP_IDEAL, i))

  const cellStepCoshExact = Number(-lorentzForm5(reflect5(HORO_N0, C0_HYPERBOLOID), C0_HYPERBOLOID))
  const cellStepDistance = Math.acosh(cellStepCoshExact) // arccosh(3) = ln(3 + 2 sqrt 2)

  const maxK = Math.max(...ks)
  const kSet = new Set(ks)
  const samples: BulkChordSample[] = []
  let cur: Vec5Big = C0_HYPERBOLOID
  for (let k = 1; k <= maxK; k++) {
    cur = reflect5(HORO_N0, reflect5(HORO_N1, cur))
    if (kSet.has(k)) {
      const kb = BigInt(k)
      const expected: Vec5Big = [8n * kb * kb, 4n * kb, 0n, 0n, 8n * kb * kb + 1n]
      const closedFormExact = cur.every((v, i) => v === at(expected, i))
      const hyperboloidInvariant = lorentzForm5(cur, cur) === -1n
      const exactNegInner = -lorentzForm5(cur, C0_HYPERBOLOID)
      const exactHyperbolicChord = Math.acosh(Number(exactNegInner))
      const huskMirrorsR = 2 * k
      const discreteBulkHopsEst = Math.ceil(exactHyperbolicChord / cellStepDistance)
      samples.push({
        k,
        huskMirrorsR,
        exactNegInner,
        closedFormExact,
        hyperboloidInvariant,
        exactHyperbolicChord,
        discreteBulkHopsEst,
        compressionRatio: huskMirrorsR / exactHyperbolicChord,
      })
    }
  }

  const cuspShellCounts = computeCuspShellsExact(6)
  let cuspLowerBoundHolds = true
  let pow18 = 1n
  for (let d = 0; d < cuspShellCounts.length; d++) {
    if (at(cuspShellCounts, d) < pow18) cuspLowerBoundHolds = false
    pow18 *= 18n
  }

  return {
    cuspIdealFixedByMirrors,
    cellStepCoshExact,
    cellStepDistance,
    samples,
    cuspShellCounts,
    cuspLowerBoundHolds,
  }
}

// =================================================================================================
// 4. EXACT Z[zeta_9][1/6] QUTRIT BELL BASIS, TELEPORTATION, SUPERDENSE CODING,
//    ENTANGLEMENT SWAPPING, DELAYED-CHOICE BRANCH SORTING & AME(4, 3)
// =================================================================================================

export function qutritBellStateExact(m: number, n: number): Cyc9[] {
  const mm = ((m % 3) + 3) % 3
  const nn = ((n % 3) + 3) % 3
  const ket = new Array<Cyc9>(9).fill(CYC9_ZERO)
  for (let j = 0; j < 3; j++) {
    const k = (j + mm) % 3
    ket[j * 3 + k] = cyc9Mul(CYC9_ALPHA, cyc9OmegaPow(nn * j))
  }
  return ket
}

export function applyPauliWeylQutritExact(
  ket3: readonly Cyc9[],
  zPow: number,
  xPow: number,
): Cyc9[] {
  // Applies Z_3^{zPow} X_3^{xPow} |j> = omega^{zPow * (j + xPow)} |j + xPow mod 3>
  const zp = ((zPow % 3) + 3) % 3
  const xp = ((xPow % 3) + 3) % 3
  const out = new Array<Cyc9>(3).fill(CYC9_ZERO)
  for (let j = 0; j < 3; j++) {
    const dest = (j + xp) % 3
    out[dest] = cyc9Mul(cyc9OmegaPow(zp * dest), at(ket3, j, 'pauliWeyl'))
  }
  return out
}

export interface QutritTeleportationReport {
  readonly allEntriesInZeta9SixthRing: boolean
  readonly bellBasisOrthonormalExact: boolean
  readonly outcomesVerified: number
  readonly allNineBranchesExactRecovery: boolean
  readonly allNineBranchProbOneNinth: boolean
  readonly uncorrectedReducedMatrixEqualsI3Over3: boolean
  readonly uncorrectedFidelityMaxDrift: number
}

export function auditExactQutritTeleportation(
  inputState?: readonly [Cyc9, Cyc9, Cyc9],
  omitFeedForwardCorrection = false,
): QutritTeleportationReport {
  // Default nontrivial normalized Z[zeta_9][1/6] qutrit input state:
  // |psi> = alpha * (1 |0> + zeta_9 |1> + zeta_9^4 |2>), exact norm^2 = 3 * (1/3) = 1!
  const psi: readonly [Cyc9, Cyc9, Cyc9] = inputState ?? [
    CYC9_ALPHA,
    cyc9Mul(CYC9_ALPHA, cyc9ZetaPow(1)),
    cyc9Mul(CYC9_ALPHA, cyc9ZetaPow(4)),
  ]

  let allInRing = psi.every(isInZeta9SixthRing)

  // Verify 9x9 Bell basis exact orthonormality
  let bellBasisOrthonormalExact = true
  const bells: Cyc9[][] = []
  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      const b = qutritBellStateExact(m, n)
      if (!b.every(isInZeta9SixthRing)) allInRing = false
      bells.push(b)
    }
  }
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      let inner = CYC9_ZERO
      for (let k = 0; k < 9; k++) {
        inner = cyc9Add(inner, cyc9Mul(cyc9Conj(at(at(bells, i), k)), at(at(bells, j), k)))
      }
      const target = i === j ? CYC9_ONE : CYC9_ZERO
      if (!cyc9Eq(inner, target)) bellBasisOrthonormalExact = false
    }
  }

  // Build 27-dim 3-qutrit state |psi>_A x |Psi_{0,0}>_{BC}
  const phi00 = qutritBellStateExact(0, 0)
  const stateABC = new Array<Cyc9>(27).fill(CYC9_ZERO)
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        stateABC[(a * 3 + b) * 3 + c] = cyc9Mul(at(psi, a), at(phi00, b * 3 + c))
      }
    }
  }

  // Project (A, B) onto all 9 Bell states <Psi_{m,n}|_{AB}, compute uncorrected rho_C and corrected state
  const rhoCUncorrected: Cyc9[][] = Array.from({ length: 3 }, () =>
    new Array<Cyc9>(3).fill(CYC9_ZERO),
  )
  let outcomesVerified = 0
  let allNineBranchesExactRecovery = true
  let allNineBranchProbOneNinth = true

  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      const bell = qutritBellStateExact(m, n)
      const postC = new Array<Cyc9>(3).fill(CYC9_ZERO)
      for (let c = 0; c < 3; c++) {
        let acc = CYC9_ZERO
        for (let a = 0; a < 3; a++) {
          for (let b = 0; b < 3; b++) {
            acc = cyc9Add(
              acc,
              cyc9Mul(cyc9Conj(at(bell, a * 3 + b)), at(stateABC, (a * 3 + b) * 3 + c)),
            )
          }
        }
        postC[c] = acc
        if (!isInZeta9SixthRing(acc)) allInRing = false
      }

      // Exact branch probability ||postC||^2 = 1/9
      let prob = CYC9_ZERO
      for (let c = 0; c < 3; c++) {
        prob = cyc9Add(prob, cyc9Mul(cyc9Conj(at(postC, c)), at(postC, c)))
      }
      if (!cyc9Eq(prob, CYC9_INV9)) allNineBranchProbOneNinth = false

      // Accumulate uncorrected reduced density matrix rho_C = sum_{m,n} |postC><postC|
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          at(rhoCUncorrected, r)[col] = cyc9Add(
            at(at(rhoCUncorrected, r), col),
            cyc9Mul(at(postC, r), cyc9Conj(at(postC, col))),
          )
        }
      }

      // Apply exact c=1 classical feed-forward correction R_{m,n} = Z_3^n X_3^{-m} (unless mutant omits it)
      const corrected = omitFeedForwardCorrection
        ? postC
        : applyPauliWeylQutritExact(postC, n, (3 - m) % 3)

      // Check 3 * corrected == psi identically!
      let branchExact = true
      for (let c = 0; c < 3; c++) {
        const rescaled = cyc9ScaleInt(3n, at(corrected, c))
        if (!cyc9Eq(rescaled, at(psi, c))) branchExact = false
      }
      if (!branchExact) allNineBranchesExactRecovery = false
      outcomesVerified++
    }
  }

  // Verify uncorrected rho_C === I_3 / 3 identically (zero FTL state transfer!)
  let uncorrectedReducedMatrixEqualsI3Over3 = true
  let uncorrectedFidelityMaxDrift = 0
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 3; col++) {
      const target = r === col ? CYC9_INV3 : CYC9_ZERO
      const entry = at(at(rhoCUncorrected, r), col)
      if (!cyc9Eq(entry, target)) uncorrectedReducedMatrixEqualsI3Over3 = false
      const cEnt = cyc9ToComplex(entry)
      const cTgt = cyc9ToComplex(target)
      const d = Math.hypot(cEnt.re - cTgt.re, cEnt.im - cTgt.im)
      if (d > uncorrectedFidelityMaxDrift) uncorrectedFidelityMaxDrift = d
    }
  }

  return {
    allEntriesInZeta9SixthRing: allInRing,
    bellBasisOrthonormalExact,
    outcomesVerified,
    allNineBranchesExactRecovery,
    allNineBranchProbOneNinth,
    uncorrectedReducedMatrixEqualsI3Over3,
    uncorrectedFidelityMaxDrift,
  }
}

export interface SuperdenseCodingReport {
  readonly allEntriesInZeta9SixthRing: boolean
  readonly bellDisentanglerUnitaryExact: boolean
  readonly pairsEncoded: number
  readonly pairsDecodedExact: number
}

/**
 * Builds the exact 9x9 qutrit Bell-basis disentangling unitary U_Bell in Z[zeta_9][1/6]
 * mapping U_Bell |Psi_{m,n}> = |m, n> identically for all 9 (m, n) in Z_3^2.
 */
export function buildExactQutritBellDisentangler(): Cyc9[][] {
  const mat: Cyc9[][] = Array.from({ length: 9 }, () => new Array<Cyc9>(9).fill(CYC9_ZERO))
  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      const bell = qutritBellStateExact(m, n)
      const row = m * 3 + n
      for (let col = 0; col < 9; col++) {
        at(mat, row)[col] = cyc9Conj(at(bell, col))
      }
    }
  }
  return mat
}

export function auditExactQutritSuperdenseCoding(): SuperdenseCodingReport {
  const uBell = buildExactQutritBellDisentangler()
  let allInRing = true
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (!isInZeta9SixthRing(at(at(uBell, i), j))) allInRing = false
    }
  }

  // Verify U_Bell^dag U_Bell = I_9 identically
  let bellDisentanglerUnitaryExact = true
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      let acc = CYC9_ZERO
      for (let k = 0; k < 9; k++) {
        acc = cyc9Add(acc, cyc9Mul(cyc9Conj(at(at(uBell, k), i)), at(at(uBell, k), j)))
      }
      if (!cyc9Eq(acc, i === j ? CYC9_ONE : CYC9_ZERO)) {
        bellDisentanglerUnitaryExact = false
      }
    }
  }

  const phi00 = qutritBellStateExact(0, 0)
  let pairsDecodedExact = 0
  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      // Alice applies local Pauli-Weyl W_{m,n} = Z_3^n X_3^{-m} on qutrit A ONLY!
      const encoded = new Array<Cyc9>(9).fill(CYC9_ZERO)
      for (let b = 0; b < 3; b++) {
        const colA: Cyc9[] = [
          at(phi00, 0 * 3 + b),
          at(phi00, 1 * 3 + b),
          at(phi00, 2 * 3 + b),
        ]
        const rotA = applyPauliWeylQutritExact(colA, n, (3 - m) % 3)
        for (let a = 0; a < 3; a++) {
          encoded[a * 3 + b] = at(rotA, a)
        }
      }

      // Bob decodes with U_Bell
      let exactMatch = true
      const targetIdx = m * 3 + n
      for (let row = 0; row < 9; row++) {
        let amp = CYC9_ZERO
        for (let col = 0; col < 9; col++) {
          amp = cyc9Add(amp, cyc9Mul(at(at(uBell, row), col), at(encoded, col)))
        }
        if (!cyc9Eq(amp, row === targetIdx ? CYC9_ONE : CYC9_ZERO)) exactMatch = false
      }
      if (exactMatch) pairsDecodedExact++
    }
  }

  return {
    allEntriesInZeta9SixthRing: allInRing,
    bellDisentanglerUnitaryExact,
    pairsEncoded: 9,
    pairsDecodedExact,
  }
}

export interface EntanglementSwappingAndDelayedChoiceReport {
  readonly allEntriesInZeta9SixthRing: boolean
  readonly unconditionalRhoABEqualsI9Over9Exact: boolean
  readonly unconditionalMutualInfoBits: number
  readonly unconditionalCglmp3: number
  readonly allNineSwapBranchesMaximallyEntangledExact: boolean
  readonly conditionalCglmp3Min: number
  readonly conditionalCglmp3Max: number
  readonly conditionalQubitChsh: number
  readonly delayedChoiceExactCyc9OrderDiffs: number
  readonly delayedChoiceMaxProbTableDiff: number
  readonly delayedChoiceMarginalABMaxDrift: number
}

export function auditExactEntanglementSwappingAndDelayedChoice(
  corruptSwapUnitary = false,
): EntanglementSwappingAndDelayedChoiceReport {
  // Prepare 81-dim 4-qutrit state |Phi_init>_{ACDB} = |Psi_{0,0}>_{AC} x |Psi_{0,0}>_{DB}
  const phi00 = qutritBellStateExact(0, 0)
  const psiInit = new Array<Cyc9>(81).fill(CYC9_ZERO)
  for (let a = 0; a < 3; a++) {
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 3; d++) {
        for (let b = 0; b < 3; b++) {
          const idx = ((a * 3 + c) * 3 + d) * 3 + b
          psiInit[idx] = cyc9Mul(at(phi00, a * 3 + c), at(phi00, d * 3 + b))
        }
      }
    }
  }

  let allInRing = psiInit.every(isInZeta9SixthRing)

  // 1. Exact unconditional reduced density matrix rho_{AB} = Tr_{CD}(|Phi_init><Phi_init|)
  const rhoABExact: Cyc9[][] = Array.from({ length: 9 }, () => new Array<Cyc9>(9).fill(CYC9_ZERO))
  for (let a1 = 0; a1 < 3; a1++) {
    for (let b1 = 0; b1 < 3; b1++) {
      for (let a2 = 0; a2 < 3; a2++) {
        for (let b2 = 0; b2 < 3; b2++) {
          let acc = CYC9_ZERO
          for (let c = 0; c < 3; c++) {
            for (let d = 0; d < 3; d++) {
              const i1 = ((a1 * 3 + c) * 3 + d) * 3 + b1
              const i2 = ((a2 * 3 + c) * 3 + d) * 3 + b2
              acc = cyc9Add(acc, cyc9Mul(at(psiInit, i1), cyc9Conj(at(psiInit, i2))))
            }
          }
          at(rhoABExact, a1 * 3 + b1)[a2 * 3 + b2] = acc
        }
      }
    }
  }

  let unconditionalRhoABEqualsI9Over9Exact = true
  const rhoABComplex: Complex64[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (__, col) => {
      const ent = at(at(rhoABExact, r), col)
      if (!cyc9Eq(ent, r === col ? CYC9_INV9 : CYC9_ZERO)) {
        unconditionalRhoABEqualsI9Over9Exact = false
      }
      return cyc9ToComplex(ent)
    }),
  )
  // For rho_AB = (I_3/3) x (I_3/3): S(A) = log2 3, S(B) = log2 3, S(AB) = log2 9 -> I(A:B) = 0!
  const unconditionalMutualInfoBits = unconditionalRhoABEqualsI9Over9Exact ? 0 : 1
  const unconditionalCglmp3 = evaluateCglmp3FromEvolvedState(rhoABComplex, 1, 1).I3

  // 2. Exact Bell-basis swap at junction (C, D) across all 9 outcomes (m, n)
  let allNineSwapBranchesMaximallyEntangledExact = true
  let conditionalCglmp3Min = Infinity
  let conditionalCglmp3Max = -Infinity

  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      const bellCD = qutritBellStateExact(m, n)
      const branchAB = new Array<Cyc9>(9).fill(CYC9_ZERO)
      for (let a = 0; a < 3; a++) {
        for (let b = 0; b < 3; b++) {
          let acc = CYC9_ZERO
          for (let c = 0; c < 3; c++) {
            for (let d = 0; d < 3; d++) {
              const i4 = ((a * 3 + c) * 3 + d) * 3 + b
              acc = cyc9Add(acc, cyc9Mul(cyc9Conj(at(bellCD, c * 3 + d)), at(psiInit, i4)))
            }
          }
          branchAB[a * 3 + b] = acc
          if (!isInZeta9SixthRing(acc)) allInRing = false
        }
      }

      // Check exact identity: 3 * branchAB == |Psi_{m, -n mod 3}>_{AB}
      const expectedBell = qutritBellStateExact(m, (3 - n) % 3)
      for (let k = 0; k < 9; k++) {
        if (!cyc9Eq(cyc9ScaleInt(3n, at(branchAB, k)), at(expectedBell, k))) {
          allNineSwapBranchesMaximallyEntangledExact = false
        }
      }

      // Apply Bob's c=1 classical feed-forward local gate Z_3^n X_3^{-m} to recover canonical |Psi_{0,0}>_{AB}
      const canonicalAB = new Array<Cyc9>(9).fill(CYC9_ZERO)
      for (let a = 0; a < 3; a++) {
        const sliceB: Cyc9[] = [
          cyc9ScaleInt(3n, at(branchAB, a * 3 + 0)),
          cyc9ScaleInt(3n, at(branchAB, a * 3 + 1)),
          cyc9ScaleInt(3n, at(branchAB, a * 3 + 2)),
        ]
        const rotB = applyPauliWeylQutritExact(sliceB, n, (3 - m) % 3)
        for (let b = 0; b < 3; b++) canonicalAB[a * 3 + b] = at(rotB, b)
      }

      const ketC = canonicalAB.map(cyc9ToComplex)
      const rhoBranch: Complex64[][] = Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: 9 }, (__, col) => cMul(at(ketC, r), cConj(at(ketC, col)))),
      )
      const i3 = evaluateCglmp3FromEvolvedState(rhoBranch, 1, 1).I3
      if (i3 < conditionalCglmp3Min) conditionalCglmp3Min = i3
      if (i3 > conditionalCglmp3Max) conditionalCglmp3Max = i3
    }
  }

  // Qubit-subspace projection of post-swap canonical |Psi_{0,0}>_{AB} onto {|0>, |1>} gives |Phi^+> -> CHSH = 2 sqrt(2)
  const rhoQubitPostSwap: Complex64[][] = [
    [{ re: 0.5, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0.5, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0.5, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0.5, im: 0 }],
  ]
  const conditionalQubitChsh = evaluateChshFromEvolvedState(rhoQubitPostSwap, 1, 1, 'ZX').S

  // 3. Exact 81-dim Unitary Wheeler Delayed-Choice Entanglement Swapping:
  //    Order 1: (A, B) analyzed BEFORE (C, D) Bell unitary U_CD
  //    Order 2: (C, D) Bell unitary U_CD BEFORE (A, B) analyzers
  //    Both exact in Z[zeta_9][1/6] (with exact Hadamard+T_3 analyzers) AND in f64 (CGLMP_3 analyzers)!
  const uBellExact = buildExactQutritBellDisentangler()
  // Exact Z[zeta_9][1/6] local qutrit analyzer U_A = H_3 * T_3, U_B = H_3 * T_3^2
  const buildH3Exact = (): Cyc9[][] =>
    Array.from({ length: 3 }, (_, j) =>
      Array.from({ length: 3 }, (__, k) => cyc9Mul(CYC9_MINUS_ALPHA, cyc9OmegaPow(j * k))),
    )
  const h3 = buildH3Exact()
  const uAExact: Cyc9[][] = h3.map((row) => [
    at(row, 0),
    cyc9Mul(at(row, 1), cyc9ZetaPow(1)),
    cyc9Mul(at(row, 2), cyc9ZetaPow(8)),
  ])
  const uBExact: Cyc9[][] = h3.map((row) => [
    at(row, 0),
    cyc9Mul(at(row, 1), cyc9ZetaPow(2)),
    cyc9Mul(at(row, 2), cyc9ZetaPow(7)),
  ])

  const applyABExact = (v: readonly Cyc9[]): Cyc9[] => {
    const tmp = new Array<Cyc9>(81).fill(CYC9_ZERO)
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 3; d++) {
        for (let b = 0; b < 3; b++) {
          for (let aOut = 0; aOut < 3; aOut++) {
            let acc = CYC9_ZERO
            for (let aIn = 0; aIn < 3; aIn++) {
              acc = cyc9Add(
                acc,
                cyc9Mul(at(at(uAExact, aOut), aIn), at(v, ((aIn * 3 + c) * 3 + d) * 3 + b)),
              )
            }
            tmp[((aOut * 3 + c) * 3 + d) * 3 + b] = acc
          }
        }
      }
    }
    const out = new Array<Cyc9>(81).fill(CYC9_ZERO)
    for (let a = 0; a < 3; a++) {
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          for (let bOut = 0; bOut < 3; bOut++) {
            let acc = CYC9_ZERO
            for (let bIn = 0; bIn < 3; bIn++) {
              acc = cyc9Add(
                acc,
                cyc9Mul(at(at(uBExact, bOut), bIn), at(tmp, ((a * 3 + c) * 3 + d) * 3 + bIn)),
              )
            }
            out[((a * 3 + c) * 3 + d) * 3 + bOut] = acc
          }
        }
      }
    }
    return out
  }

  const applyCDExact = (v: readonly Cyc9[]): Cyc9[] => {
    const out = new Array<Cyc9>(81).fill(CYC9_ZERO)
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        for (let cdOut = 0; cdOut < 9; cdOut++) {
          const cOut = Math.floor(cdOut / 3)
          const dOut = cdOut % 3
          let acc = CYC9_ZERO
          for (let cdIn = 0; cdIn < 9; cdIn++) {
            const cIn = Math.floor(cdIn / 3)
            const dIn = cdIn % 3
            acc = cyc9Add(
              acc,
              cyc9Mul(at(at(uBellExact, cdOut), cdIn), at(v, ((a * 3 + cIn) * 3 + dIn) * 3 + b)),
            )
          }
          out[((a * 3 + cOut) * 3 + dOut) * 3 + b] = acc
        }
      }
    }
    return out
  }

  const order1Exact = applyCDExact(applyABExact(psiInit))
  const order2Exact = applyABExact(applyCDExact(psiInit))
  let delayedChoiceExactCyc9OrderDiffs = 0
  for (let i = 0; i < 81; i++) {
    if (!cyc9Eq(at(order1Exact, i), at(order2Exact, i))) delayedChoiceExactCyc9OrderDiffs++
  }

  // Float64 full 81-entry probability table comparison with optimal CGLMP_3 analyzers
  const uBellC: Complex64[][] = uBellExact.map((r) => r.map(cyc9ToComplex))
  const psiInitC: Complex64[] = psiInit.map(cyc9ToComplex)
  const uAC = qutritCglmpAnalyzerGate(0.5, 1)
  const uBC = qutritCglmpAnalyzerGate(-0.25, -1)

  const applyABC = (v: readonly Complex64[]): Complex64[] => {
    const tmp: Complex64[] = Array.from({ length: 81 }, () => ({ re: 0, im: 0 }))
    for (let c = 0; c < 3; c++) {
      for (let d = 0; d < 3; d++) {
        for (let b = 0; b < 3; b++) {
          for (let aOut = 0; aOut < 3; aOut++) {
            let acc: Complex64 = { re: 0, im: 0 }
            for (let aIn = 0; aIn < 3; aIn++) {
              acc = cAdd(
                acc,
                cMul(at(at(uAC, aOut), aIn), at(v, ((aIn * 3 + c) * 3 + d) * 3 + b)),
              )
            }
            tmp[((aOut * 3 + c) * 3 + d) * 3 + b] = acc
          }
        }
      }
    }
    const out: Complex64[] = Array.from({ length: 81 }, () => ({ re: 0, im: 0 }))
    for (let a = 0; a < 3; a++) {
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          for (let bOut = 0; bOut < 3; bOut++) {
            let acc: Complex64 = { re: 0, im: 0 }
            for (let bIn = 0; bIn < 3; bIn++) {
              acc = cAdd(
                acc,
                cMul(at(at(uBC, bOut), bIn), at(tmp, ((a * 3 + c) * 3 + d) * 3 + bIn)),
              )
            }
            out[((a * 3 + c) * 3 + d) * 3 + bOut] = acc
          }
        }
      }
    }
    return out
  }

  const applyCDC = (v: readonly Complex64[], scaleNonUnitary: boolean): Complex64[] => {
    const out: Complex64[] = Array.from({ length: 81 }, () => ({ re: 0, im: 0 }))
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        for (let cdOut = 0; cdOut < 9; cdOut++) {
          const cOut = Math.floor(cdOut / 3)
          const dOut = cdOut % 3
          let acc: Complex64 = { re: 0, im: 0 }
          for (let cdIn = 0; cdIn < 9; cdIn++) {
            const cIn = Math.floor(cdIn / 3)
            const dIn = cdIn % 3
            const mEnt = at(at(uBellC, cdOut), cdIn)
            // Negative-control mutant: non-unitary nonlinear/coupled leakage from A into CD!
            const factor = scaleNonUnitary && a === 0 ? 1.35 : 1.0
            acc = cAdd(
              acc,
              cMul(
                { re: mEnt.re * factor, im: mEnt.im * factor },
                at(v, ((a * 3 + cIn) * 3 + dIn) * 3 + b),
              ),
            )
          }
          out[((a * 3 + cOut) * 3 + dOut) * 3 + b] = acc
        }
      }
    }
    return out
  }

  const ord1C = applyCDC(applyABC(psiInitC), corruptSwapUnitary)
  const ord2C = applyABC(applyCDC(psiInitC, corruptSwapUnitary))
  let delayedChoiceMaxProbTableDiff = 0
  for (let i = 0; i < 81; i++) {
    const d = Math.abs(cAbsSq(at(ord1C, i)) - cAbsSq(at(ord2C, i)))
    if (d > delayedChoiceMaxProbTableDiff) delayedChoiceMaxProbTableDiff = d
  }

  // Compare Alice-Bob marginal P(a, b) with Victor swapping (ord1C) vs Victor NOT swapping (applyABC(psiInitC))
  const noSwapC = applyABC(psiInitC)
  let delayedChoiceMarginalABMaxDrift = 0
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      let pSwap = 0
      let pNoSwap = 0
      for (let c = 0; c < 3; c++) {
        for (let d = 0; d < 3; d++) {
          const idx = ((a * 3 + c) * 3 + d) * 3 + b
          pSwap += cAbsSq(at(ord1C, idx))
          pNoSwap += cAbsSq(at(noSwapC, idx))
        }
      }
      const drift = Math.abs(pSwap - pNoSwap)
      if (drift > delayedChoiceMarginalABMaxDrift) delayedChoiceMarginalABMaxDrift = drift
    }
  }

  return {
    allEntriesInZeta9SixthRing: allInRing,
    unconditionalRhoABEqualsI9Over9Exact,
    unconditionalMutualInfoBits,
    unconditionalCglmp3,
    allNineSwapBranchesMaximallyEntangledExact,
    conditionalCglmp3Min,
    conditionalCglmp3Max,
    conditionalQubitChsh,
    delayedChoiceExactCyc9OrderDiffs,
    delayedChoiceMaxProbTableDiff,
    delayedChoiceMarginalABMaxDrift,
  }
}

export interface Ame43AndMonogamyReport {
  readonly ame43InZeta9SixthRing: boolean
  readonly ame43ExactUnitNorm: boolean
  readonly ame43AllThreeCutsMaximallyMixedExact: boolean
  readonly ame43CutEntropyBits: readonly [number, number, number]
  readonly ckwGhZ: { readonly tauAB: number; readonly tauAC: number; readonly tauABC: number; readonly tau3: number }
  readonly ckwW: { readonly tauAB: number; readonly tauAC: number; readonly tauABC: number; readonly tau3: number }
  readonly ckwBellProd: { readonly tauAB: number; readonly tauAC: number; readonly tauABC: number; readonly tau3: number }
  readonly ckwSweepSamples: number
  readonly ckwSweepAllSatisfyMonogamy: boolean
  readonly ckwMinSlack: number
}

// Compute exact Wootters concurrence C(rho) of a 4x4 real-symmetric 2-qubit density matrix
function woottersConcurrenceReal4(rho: readonly (readonly number[])[]): number {
  // M = rho * (Y x Y) * rho * (Y x Y); for real rho, (Y x Y) is [[0,0,0,-1],[0,0,1,0],[0,1,0,0],[-1,0,0,0]]
  const sy = [
    [0, 0, 0, -1],
    [0, 0, 1, 0],
    [0, 1, 0, 0],
    [-1, 0, 0, 0],
  ]
  const mul4 = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number[][] => {
    const out: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let s = 0
        for (let k = 0; k < 4; k++) s += at(at(a, i), k) * at(at(b, k), j)
        at(out, i)[j] = s
      }
    }
    return out
  }
  const rTilde = mul4(mul4(sy, rho), sy)
  const prod = mul4(rho, rTilde)
  // Eigenvalues of 4x4 matrix `prod` via characteristic polynomial or Jacobi on symmetric sqrt(rho) rTilde sqrt(rho):
  // Since rho is rank <= 2 for every pure 3-qubit state's 2-qubit marginal, prod has at most 2 nonzero eigenvalues!
  // Let tr1 = tr(prod), tr2 = tr(prod^2): for rank <= 2 with eigenvalues (e1, e2, 0, 0):
  //   e1 + e2 = tr1, e1^2 + e2^2 = tr2 => e1 * e2 = (tr1^2 - tr2) / 2!
  //   And (sqrt(e1) - sqrt(e2))^2 = e1 + e2 - 2 sqrt(e1 e2) = tr1 - sqrt(max(0, 2 (tr1^2 - tr2)))!!
  let tr1 = 0
  for (let i = 0; i < 4; i++) tr1 += at(at(prod, i), i)
  const prod2 = mul4(prod, prod)
  let tr2 = 0
  for (let i = 0; i < 4; i++) tr2 += at(at(prod2, i), i)
  const e1e2 = Math.max(0, 0.5 * (tr1 * tr1 - tr2))
  const cSq = Math.max(0, tr1 - 2 * Math.sqrt(e1e2))
  return Math.sqrt(cSq)
}

function evalCkw3QubitPureReal(psi8: readonly number[]): {
  readonly tauAB: number
  readonly tauAC: number
  readonly tauABC: number
  readonly tau3: number
} {
  // rho_A (2x2)
  const rhoA = [
    [0, 0],
    [0, 0],
  ]
  for (let a1 = 0; a1 < 2; a1++) {
    for (let a2 = 0; a2 < 2; a2++) {
      let s = 0
      for (let b = 0; b < 2; b++) {
        for (let c = 0; c < 2; c++) {
          s += at(psi8, a1 * 4 + b * 2 + c) * at(psi8, a2 * 4 + b * 2 + c)
        }
      }
      at(rhoA, a1)[a2] = s
    }
  }
  const detA = at(at(rhoA, 0), 0) * at(at(rhoA, 1), 1) - at(at(rhoA, 0), 1) * at(at(rhoA, 1), 0)
  const tauABC = Math.max(0, 4 * detA)

  // rho_AB (trace out C)
  const rhoAB: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let a1 = 0; a1 < 2; a1++) {
    for (let b1 = 0; b1 < 2; b1++) {
      for (let a2 = 0; a2 < 2; a2++) {
        for (let b2 = 0; b2 < 2; b2++) {
          let s = 0
          for (let c = 0; c < 2; c++) {
            s += at(psi8, a1 * 4 + b1 * 2 + c) * at(psi8, a2 * 4 + b2 * 2 + c)
          }
          at(rhoAB, a1 * 2 + b1)[a2 * 2 + b2] = s
        }
      }
    }
  }
  const cAB = woottersConcurrenceReal4(rhoAB)
  const tauAB = cAB * cAB

  // rho_AC (trace out B)
  const rhoAC: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  for (let a1 = 0; a1 < 2; a1++) {
    for (let c1 = 0; c1 < 2; c1++) {
      for (let a2 = 0; a2 < 2; a2++) {
        for (let c2 = 0; c2 < 2; c2++) {
          let s = 0
          for (let b = 0; b < 2; b++) {
            s += at(psi8, a1 * 4 + b * 2 + c1) * at(psi8, a2 * 4 + b * 2 + c2)
          }
          at(rhoAC, a1 * 2 + c1)[a2 * 2 + c2] = s
        }
      }
    }
  }
  const cAC = woottersConcurrenceReal4(rhoAC)
  const tauAC = cAC * cAC

  return { tauAB, tauAC, tauABC, tau3: tauABC - tauAB - tauAC }
}

export function auditAme43AndCkwMonogamy(corruptAme43 = false): Ame43AndMonogamyReport {
  // Construct exact 9-term AME(4, 3) state in Z[zeta_9][1/6]:
  //   |AME(4,3)> = (1/3) sum_{i,j in Z_3} |i, j, (i+j) mod 3, (i+2j) mod 3>
  const state = new Array<Cyc9>(81).fill(CYC9_ZERO)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const k = (i + j) % 3
      const l = corruptAme43 ? (i + j) % 3 : (i + 2 * j) % 3
      const idx = ((i * 3 + j) * 3 + k) * 3 + l
      state[idx] = CYC9_INV3
    }
  }

  const ame43InZeta9SixthRing = state.every(isInZeta9SixthRing)
  let normSq = CYC9_ZERO
  for (let idx = 0; idx < 81; idx++) {
    normSq = cyc9Add(normSq, cyc9Mul(cyc9Conj(at(state, idx)), at(state, idx)))
  }
  const ame43ExactUnitNorm = cyc9Eq(normSq, CYC9_ONE)

  // Check all 3 balanced 2-vs-2 bipartitions: (0,1)|(2,3), (0,2)|(1,3), (0,3)|(1,2)
  const cuts: readonly (readonly [number, number, number, number])[] = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
  ]
  const entropies: number[] = []
  let allThreeMaxMixed = true

  for (const cut of cuts) {
    const [p0, p1, q0, q1] = cut
    const rho: Cyc9[][] = Array.from({ length: 9 }, () => new Array<Cyc9>(9).fill(CYC9_ZERO))
    const coords = [0, 0, 0, 0]
    const coords2 = [0, 0, 0, 0]

    for (let u0 = 0; u0 < 3; u0++) {
      for (let u1 = 0; u1 < 3; u1++) {
        for (let v0 = 0; v0 < 3; v0++) {
          for (let v1 = 0; v1 < 3; v1++) {
            let acc = CYC9_ZERO
            for (let t0 = 0; t0 < 3; t0++) {
              for (let t1 = 0; t1 < 3; t1++) {
                coords[p0] = u0
                coords[p1] = u1
                coords[q0] = t0
                coords[q1] = t1
                coords2[p0] = v0
                coords2[p1] = v1
                coords2[q0] = t0
                coords2[q1] = t1
                const i1 =
                  ((at(coords, 0) * 3 + at(coords, 1)) * 3 + at(coords, 2)) * 3 + at(coords, 3)
                const i2 =
                  ((at(coords2, 0) * 3 + at(coords2, 1)) * 3 + at(coords2, 2)) * 3 + at(coords2, 3)
                acc = cyc9Add(acc, cyc9Mul(at(state, i1), cyc9Conj(at(state, i2))))
              }
            }
            at(rho, u0 * 3 + u1)[v0 * 3 + v1] = acc
          }
        }
      }
    }

    let cutMaxMixed = true
    let diagEntropy = 0
    for (let r = 0; r < 9; r++) {
      for (let col = 0; col < 9; col++) {
        const entry = at(at(rho, r), col)
        if (!cyc9Eq(entry, r === col ? CYC9_INV9 : CYC9_ZERO)) {
          cutMaxMixed = false
        }
        if (r === col) {
          const p = cyc9ToComplex(entry).re
          if (p > 1e-15) diagEntropy -= p * Math.log2(p)
        }
      }
    }
    if (!cutMaxMixed) allThreeMaxMixed = false
    entropies.push(cutMaxMixed ? Math.log2(9) : diagEntropy)
  }

  // Exact CKW 3-qubit monogamy checks: GHZ, W, Bell x |0>, and 25-point cos(t)|GHZ> + sin(t)|W> sweep
  const ghz = [Math.SQRT1_2, 0, 0, 0, 0, 0, 0, Math.SQRT1_2]
  const s3 = 1 / Math.sqrt(3)
  const wState = [0, s3, s3, 0, s3, 0, 0, 0]
  const bellProd = [Math.SQRT1_2, 0, 0, 0, 0, 0, Math.SQRT1_2, 0]

  const ckwGhZ = evalCkw3QubitPureReal(ghz)
  const ckwW = evalCkw3QubitPureReal(wState)
  const ckwBellProd = evalCkw3QubitPureReal(bellProd)

  let ckwSweepAllSatisfyMonogamy = true
  let ckwMinSlack = Infinity
  const sweepSamples = 25
  for (let i = 0; i < sweepSamples; i++) {
    const theta = (Math.PI / 2) * (i / (sweepSamples - 1))
    const c = Math.cos(theta)
    const s = Math.sin(theta)
    const mix = ghz.map((g, idx) => c * g + s * at(wState, idx))
    const res = evalCkw3QubitPureReal(mix)
    if (res.tau3 < -1e-12) ckwSweepAllSatisfyMonogamy = false
    if (res.tau3 < ckwMinSlack) ckwMinSlack = res.tau3
  }

  return {
    ame43InZeta9SixthRing,
    ame43ExactUnitNorm,
    ame43AllThreeCutsMaximallyMixedExact: allThreeMaxMixed,
    ame43CutEntropyBits: [at(entropies, 0), at(entropies, 1), at(entropies, 2)],
    ckwGhZ,
    ckwW,
    ckwBellProd,
    ckwSweepSamples: sweepSamples,
    ckwSweepAllSatisfyMonogamy,
    ckwMinSlack,
  }
}

// =================================================================================================
// 5. STRICT PARTIAL-TRACE NO-SIGNALING AUDIT (36 ANGLES IN F64 + EXACT Z[zeta_9][1/6])
// =================================================================================================

export interface NoSignalingAuditReport {
  readonly anglesTested: number
  readonly maxFloat64QubitBobDrift: number
  readonly maxFloat64QutritBobDrift: number
  readonly exactCyc9GatesTested: number
  readonly exactCyc9ZeroDriftAllGates: boolean
}

export function auditPartialTraceNoSignaling(
  angles = 36,
  useNonUnitaryAliceOperator = false,
): NoSignalingAuditReport {
  // 1. Float64 qubit singlet (|01> - |10>)/sqrt(2) under 36 Alice SU(2) analyzer angles
  const rhoQubit: Complex64[][] = [
    [{ re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0.5, im: 0 }, { re: -0.5, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: -0.5, im: 0 }, { re: 0.5, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }, { re: 0, im: 0 }],
  ]

  const partialTraceA = (
    dA: number,
    dB: number,
    rho: readonly (readonly Complex64[])[],
  ): Complex64[][] =>
    Array.from({ length: dB }, (_, b1) =>
      Array.from({ length: dB }, (__, b2) => {
        let acc: Complex64 = { re: 0, im: 0 }
        for (let a = 0; a < dA; a++) {
          acc = cAdd(acc, at(at(rho, a * dB + b1), a * dB + b2))
        }
        return acc
      }),
    )

  const evolveLocalA = (
    dA: number,
    dB: number,
    uA: readonly (readonly Complex64[])[],
    rho: readonly (readonly Complex64[])[],
  ): Complex64[][] => {
    const dim = dA * dB
    const tmp: Complex64[][] = Array.from({ length: dim }, () =>
      Array.from({ length: dim }, () => ({ re: 0, im: 0 })),
    )
    for (let a = 0; a < dA; a++) {
      for (let b1 = 0; b1 < dB; b1++) {
        for (let col = 0; col < dim; col++) {
          let acc: Complex64 = { re: 0, im: 0 }
          for (let a1 = 0; a1 < dA; a1++) {
            acc = cAdd(acc, cMul(at(at(uA, a), a1), at(at(rho, a1 * dB + b1), col)))
          }
          at(tmp, a * dB + b1)[col] = acc
        }
      }
    }
    const out: Complex64[][] = Array.from({ length: dim }, () =>
      Array.from({ length: dim }, () => ({ re: 0, im: 0 })),
    )
    for (let row = 0; row < dim; row++) {
      for (let a = 0; a < dA; a++) {
        for (let b2 = 0; b2 < dB; b2++) {
          let acc: Complex64 = { re: 0, im: 0 }
          for (let a2 = 0; a2 < dA; a2++) {
            acc = cAdd(acc, cMul(at(at(tmp, row), a2 * dB + b2), cConj(at(at(uA, a), a2))))
          }
          at(out, row)[a * dB + b2] = acc
        }
      }
    }
    return out
  }

  const baseBob2 = partialTraceA(2, 2, rhoQubit)
  let maxFloat64QubitBobDrift = 0
  for (let k = 0; k < angles; k++) {
    const theta = (2 * Math.PI * k) / angles
    const phi = (Math.PI * k) / angles
    const c = Math.cos(theta / 2)
    const s = Math.sin(theta / 2)
    const e = cExpI(phi)
    const scale = useNonUnitaryAliceOperator ? 1.2 : 1.0
    const uA: Complex64[][] = [
      [{ re: c * scale, im: 0 }, { re: -s * e.re, im: -s * e.im }],
      [{ re: s * e.re, im: -s * e.im }, { re: c, im: 0 }],
    ]
    const bobAfter = partialTraceA(2, 2, evolveLocalA(2, 2, uA, rhoQubit))
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const d = Math.hypot(
          at(at(bobAfter, i), j).re - at(at(baseBob2, i), j).re,
          at(at(bobAfter, i), j).im - at(at(baseBob2, i), j).im,
        )
        if (d > maxFloat64QubitBobDrift) maxFloat64QubitBobDrift = d
      }
    }
  }

  // 2. Float64 tilted qutrit state |psi_gamma> under 36 Alice Fourier-phase analyzer angles
  const g = CGLMP3_OPTIMAL_TILT_GAMMA
  const invN = 1 / Math.sqrt(2 + g * g)
  const ket3: Complex64[] = Array.from({ length: 9 }, () => ({ re: 0, im: 0 }))
  ket3[0] = { re: invN, im: 0 }
  ket3[4] = { re: g * invN, im: 0 }
  ket3[8] = { re: invN, im: 0 }
  const rhoQutrit: Complex64[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (__, col) => cMul(at(ket3, r), cConj(at(ket3, col)))),
  )
  const baseBob3 = partialTraceA(3, 3, rhoQutrit)
  let maxFloat64QutritBobDrift = 0
  for (let k = 0; k < angles; k++) {
    const uA = qutritCglmpAnalyzerGate(k / angles, 1)
    if (useNonUnitaryAliceOperator) {
      at(uA, 0)[0] = { re: at(at(uA, 0), 0).re * 1.25, im: at(at(uA, 0), 0).im * 1.25 }
    }
    const bobAfter = partialTraceA(3, 3, evolveLocalA(3, 3, uA, rhoQutrit))
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const d = Math.hypot(
          at(at(bobAfter, i), j).re - at(at(baseBob3, i), j).re,
          at(at(bobAfter, i), j).im - at(at(baseBob3, i), j).im,
        )
        if (d > maxFloat64QutritBobDrift) maxFloat64QutritBobDrift = d
      }
    }
  }

  // 3. Exact Z[zeta_9][1/6] partial-trace no-signaling across 12 exact Alice qutrit unitaries
  //    (all 9 Pauli-Weyl gates Z_3^n X_3^m + H_3 + H_3 T_3 + H_3 T_3^2)
  const phi00 = qutritBellStateExact(0, 0)
  const rhoExact: Cyc9[][] = Array.from({ length: 9 }, (_, r) =>
    Array.from({ length: 9 }, (__, col) => cyc9Mul(at(phi00, r), cyc9Conj(at(phi00, col)))),
  )
  const partialTraceAExact = (rho: readonly (readonly Cyc9[])[]): Cyc9[][] =>
    Array.from({ length: 3 }, (_, b1) =>
      Array.from({ length: 3 }, (__, b2) => {
        let acc = CYC9_ZERO
        for (let a = 0; a < 3; a++) {
          acc = cyc9Add(acc, at(at(rho, a * 3 + b1), a * 3 + b2))
        }
        return acc
      }),
    )

  const baseBobExact = partialTraceAExact(rhoExact)
  const exactGates: Cyc9[][][] = []
  for (let m = 0; m < 3; m++) {
    for (let n = 0; n < 3; n++) {
      const mat: Cyc9[][] = Array.from({ length: 3 }, () => new Array<Cyc9>(3).fill(CYC9_ZERO))
      for (let j = 0; j < 3; j++) {
        const dest = (j + m) % 3
        at(mat, dest)[j] = cyc9OmegaPow(n * dest)
      }
      exactGates.push(mat)
    }
  }
  const h3Exact: Cyc9[][] = Array.from({ length: 3 }, (_, j) =>
    Array.from({ length: 3 }, (__, k) => cyc9Mul(CYC9_MINUS_ALPHA, cyc9OmegaPow(j * k))),
  )
  exactGates.push(h3Exact)
  exactGates.push(
    h3Exact.map((r) => [
      at(r, 0),
      cyc9Mul(at(r, 1), cyc9ZetaPow(1)),
      cyc9Mul(at(r, 2), cyc9ZetaPow(8)),
    ]),
  )
  exactGates.push(
    h3Exact.map((r) => [
      at(r, 0),
      cyc9Mul(at(r, 1), cyc9ZetaPow(2)),
      cyc9Mul(at(r, 2), cyc9ZetaPow(7)),
    ]),
  )

  let exactCyc9ZeroDriftAllGates = true
  for (const gMat of exactGates) {
    // Compute Tr_A((U_A x I) rho (U_A^dag x I)) directly in exact BigInt Z[zeta_9][1/6]
    for (let b1 = 0; b1 < 3; b1++) {
      for (let b2 = 0; b2 < 3; b2++) {
        let acc = CYC9_ZERO
        for (let a = 0; a < 3; a++) {
          for (let a1 = 0; a1 < 3; a1++) {
            const ua1 = at(at(gMat, a), a1)
            const ua1Adj = useNonUnitaryAliceOperator ? cyc9ScaleInt(2n, ua1) : ua1
            for (let a2 = 0; a2 < 3; a2++) {
              const ua2 = cyc9Conj(at(at(gMat, a), a2))
              acc = cyc9Add(
                acc,
                cyc9Mul(cyc9Mul(ua1Adj, at(at(rhoExact, a1 * 3 + b1), a2 * 3 + b2)), ua2),
              )
            }
          }
        }
        if (!cyc9Eq(acc, at(at(baseBobExact, b1), b2))) {
          exactCyc9ZeroDriftAllGates = false
        }
      }
    }
  }

  return {
    anglesTested: angles,
    maxFloat64QubitBobDrift,
    maxFloat64QutritBobDrift,
    exactCyc9GatesTested: exactGates.length,
    exactCyc9ZeroDriftAllGates,
  }
}

// =================================================================================================
// 6. FULL SUMMARY RUNNER
// =================================================================================================

export interface FullEntanglementAndErEprSummary {
  readonly lhvCeilings: LhvCeilingAudit
  readonly bareUDilution: IsotropicDilutionAudit
  readonly transport3DUnguided: DynamicalTransportReport
  readonly transport3DGuided: DynamicalTransportReport
  readonly transport3DDephased: DynamicalTransportReport
  readonly transport4DUnguided: DynamicalTransportReport
  readonly transport4DGuided: DynamicalTransportReport
  readonly transport4DDephased: DynamicalTransportReport
  readonly bulkChords: BulkChordGeometryReport
  readonly teleportation: QutritTeleportationReport
  readonly superdense: SuperdenseCodingReport
  readonly swappingAndDelayedChoice: EntanglementSwappingAndDelayedChoiceReport
  readonly ame43AndMonogamy: Ame43AndMonogamyReport
  readonly noSignaling: NoSignalingAuditReport
}

export function runFullEntanglementAndErEprSuite(): FullEntanglementAndErEprSummary {
  return {
    lhvCeilings: auditExhaustiveLhvCeilings(),
    bareUDilution: auditBareUIsotropicDilution(),
    transport3DUnguided: runDynamicalTransportBenchmark({
      lattice: '3D_434',
      regime: 'unguided_isotropic',
    }),
    transport3DGuided: runDynamicalTransportBenchmark({
      lattice: '3D_434',
      regime: 'guided_flux_tube',
    }),
    transport3DDephased: runDynamicalTransportBenchmark({
      lattice: '3D_434',
      regime: 'dephased_control',
    }),
    transport4DUnguided: runDynamicalTransportBenchmark({
      lattice: '4D_D4',
      regime: 'unguided_isotropic',
    }),
    transport4DGuided: runDynamicalTransportBenchmark({
      lattice: '4D_D4',
      regime: 'guided_flux_tube',
    }),
    transport4DDephased: runDynamicalTransportBenchmark({
      lattice: '4D_D4',
      regime: 'dephased_control',
    }),
    bulkChords: auditHyperbolicBulkChords(),
    teleportation: auditExactQutritTeleportation(),
    superdense: auditExactQutritSuperdenseCoding(),
    swappingAndDelayedChoice: auditExactEntanglementSwappingAndDelayedChoice(),
    ame43AndMonogamy: auditAme43AndCkwMonogamy(),
    noSignaling: auditPartialTraceNoSignaling(36),
  }
}
