// Native Z[zeta_9][1/6] Qutrit Non-Clifford T_3 Algebra, Exact Clifford_3 + T_3 Synthesizer,
// Qutrit Magic-State Distillation Models, W(F_4) Fold-Transversal Cliffords, Addressable
// Hyperbolic Lattice Surgery, and Runnable OpenQASM 3.0 + Neutral-Atom 2D Tweezer AOD
// Shuttling Hardware Compiler.
//
// Strictly deterministic (zero Math.random, zero external npm dependencies beyond Node built-ins),
// strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals --noUnusedParameters).

import {
  add as nAdd,
  conj as nConj,
  dagger as nDagger,
  det3 as nDet3,
  equals as nEquals,
  identityMatrix as nEye,
  isUnitary as nIsUnitary,
  kron as nKron,
  matMul as nMatMul,
  matrixKey as nMatrixKey,
  MINUS_I_OVER_ROOT3,
  mul as nMul,
  ninth,
  OMEGA,
  ONE,
  sameMatrix as nSameMatrix,
  scaleMatrix as nScaleMatrix,
  toComplex as nToComplex,
  ZERO,
  zetaPower,
  type Ninth,
  type NinthMatrix,
} from '../algebra/ninth-field'

const PI = Math.PI
const TWO_PI = 2 * Math.PI
const SQRT3 = Math.sqrt(3)

export function mod3(x: number): number {
  return ((x % 3) + 3) % 3
}

function at<T>(arr: readonly T[], idx: number, label = 'index'): T {
  const v = arr[idx]
  if (v === undefined) {
    throw new Error(`Out-of-bounds ${label}: ${idx} (len=${arr.length})`)
  }
  return v
}

// ============================================================================
// 1. EXACT Z[zeta_9][1/6] QUTRIT PAULI, CLIFFORD, AND T_3 GATE ALGEBRA
// ============================================================================

export const ZETA9: Ninth = zetaPower(1)
export const ZETA9_INV: Ninth = zetaPower(8)
export const OMEGA2: Ninth = zetaPower(6)

export const MAT_I3: NinthMatrix = nEye(3)

export const MAT_X3: NinthMatrix = [
  [ZERO, ZERO, ONE],
  [ONE, ZERO, ZERO],
  [ZERO, ONE, ZERO],
]

export const MAT_Z3: NinthMatrix = [
  [ONE, ZERO, ZERO],
  [ZERO, OMEGA, ZERO],
  [ZERO, ZERO, OMEGA2],
]

// Exact single-qutrit Clifford phase gate S_3 = diag(1, 1, omega): S_3 X_3 S_3^dag = X_3 Z_3.
export const MAT_S3: NinthMatrix = [
  [ONE, ZERO, ZERO],
  [ZERO, ONE, ZERO],
  [ZERO, ZERO, OMEGA],
]

// Symmetric quadratic Clifford phase gate P_sym = diag(1, omega, omega): P_sym |j> = omega^{j^2} |j>.
export const MAT_P_SYM: NinthMatrix = [
  [ONE, ZERO, ZERO],
  [ZERO, OMEGA, ZERO],
  [ZERO, ZERO, OMEGA],
]

// Exact single-qutrit Fourier / Hadamard gate H_3 = (-i / sqrt(3)) * (omega^{jk}) in Z[zeta_9][1/3].
export const MAT_H3: NinthMatrix = [0, 1, 2].map(j =>
  [0, 1, 2].map(k => nMul(MINUS_I_OVER_ROOT3, zetaPower(3 * ((j * k) % 3)))),
)

// Canonical third-level non-Clifford gate T_3 = diag(1, zeta_9, zeta_9^{-1}) in SU(3, Z[zeta_9]).
export const MAT_T3: NinthMatrix = [
  [ONE, ZERO, ZERO],
  [ZERO, ZETA9, ZERO],
  [ZERO, ZERO, ZETA9_INV],
]

export const MAT_T3_DAG: NinthMatrix = nDagger(MAT_T3)

// Exact 9x9 two-qutrit controlled-SUM gate: CSUM_3 |a, b> = |a, (b + a) mod 3>.
export const MAT_CSUM3: NinthMatrix = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 9 }, (__, c) => {
    const a = Math.floor(c / 3)
    const b = c % 3
    const outRow = 3 * a + ((b + a) % 3)
    return r === outRow ? ONE : ZERO
  }),
)

export function matPowNinth(m: NinthMatrix, exp: number): NinthMatrix {
  let acc: NinthMatrix = nEye(m.length)
  for (let i = 0; i < exp; i++) {
    acc = nMatMul(acc, m)
  }
  return acc
}

export function conjugateNinth(u: NinthMatrix, target: NinthMatrix): NinthMatrix {
  return nMatMul(nMatMul(u, target), nDagger(u))
}

export interface QutritGateHierarchyCertificate {
  readonly x3Unitary: boolean
  readonly z3Unitary: boolean
  readonly h3Unitary: boolean
  readonly s3Unitary: boolean
  readonly t3Unitary: boolean
  readonly csum3Unitary: boolean
  readonly detT3IsOne: boolean
  readonly weylHeisenbergExact: boolean
  readonly h3ConjugationsExact: boolean
  readonly s3ConjugationsExact: boolean
  readonly csum3ConjugationsExact: boolean
  readonly t3OrderIs9: boolean
  readonly t3CubeEqualsZ3: boolean
  readonly t3ConjugatesX3IntoC2: boolean
  readonly t3ConjugatesZ3ToZ3: boolean
  readonly t3OutsideC2ProjectiveWitness: boolean
  readonly teleportationCliffordExactAll3Outcomes: boolean
}

// Scalar-independent homogeneous invariant satisfied by every alpha * X_3 * Z_3^b:
// M[1,0] * M[0,2] == M[2,1]^2. Fails strictly for T_3 X_3 T_3^dag.
export function passesShiftPauliProjectiveInvariant(m: NinthMatrix): boolean {
  const lhs = nMul(at(at(m, 1), 0), at(at(m, 0), 2))
  const m21 = at(at(m, 2), 1)
  const rhs = nMul(m21, m21)
  return nEquals(lhs, rhs)
}

export function verifyQutritGateHierarchy(): QutritGateHierarchyCertificate {
  const x3Unitary = nIsUnitary(MAT_X3)
  const z3Unitary = nIsUnitary(MAT_Z3)
  const h3Unitary = nIsUnitary(MAT_H3)
  const s3Unitary = nIsUnitary(MAT_S3)
  const t3Unitary = nIsUnitary(MAT_T3)
  const csum3Unitary = nIsUnitary(MAT_CSUM3)
  const detT3IsOne = nEquals(nDet3(MAT_T3), ONE)

  const weylHeisenbergExact = nSameMatrix(
    nMatMul(MAT_Z3, MAT_X3),
    nScaleMatrix(nMatMul(MAT_X3, MAT_Z3), OMEGA),
  )

  const h3ConjugationsExact =
    nSameMatrix(conjugateNinth(MAT_H3, MAT_X3), MAT_Z3) &&
    nSameMatrix(conjugateNinth(MAT_H3, MAT_Z3), matPowNinth(MAT_X3, 2))

  const s3ConjugationsExact =
    nSameMatrix(conjugateNinth(MAT_S3, MAT_X3), nMatMul(MAT_X3, MAT_Z3)) &&
    nSameMatrix(conjugateNinth(MAT_S3, MAT_Z3), MAT_Z3)

  const csum3ConjugationsExact =
    nSameMatrix(conjugateNinth(MAT_CSUM3, nKron(MAT_X3, MAT_I3)), nKron(MAT_X3, MAT_X3)) &&
    nSameMatrix(conjugateNinth(MAT_CSUM3, nKron(MAT_I3, MAT_X3)), nKron(MAT_I3, MAT_X3)) &&
    nSameMatrix(conjugateNinth(MAT_CSUM3, nKron(MAT_Z3, MAT_I3)), nKron(MAT_Z3, MAT_I3)) &&
    nSameMatrix(
      conjugateNinth(MAT_CSUM3, nKron(MAT_I3, MAT_Z3)),
      nKron(matPowNinth(MAT_Z3, 2), MAT_Z3),
    )

  let t3OrderIs9 = nSameMatrix(matPowNinth(MAT_T3, 9), MAT_I3)
  for (let k = 1; k <= 8; k++) {
    if (nSameMatrix(matPowNinth(MAT_T3, k), MAT_I3)) t3OrderIs9 = false
  }
  const t3CubeEqualsZ3 = nSameMatrix(matPowNinth(MAT_T3, 3), MAT_Z3)

  const t3ConjX3 = conjugateNinth(MAT_T3, MAT_X3)
  const cOp = nMatMul(nMatMul(MAT_X3, matPowNinth(MAT_Z3, 2)), matPowNinth(MAT_S3, 2))
  const cOpMapsPauli =
    nSameMatrix(conjugateNinth(cOp, MAT_Z3), nScaleMatrix(MAT_Z3, OMEGA2)) &&
    nSameMatrix(conjugateNinth(cOp, MAT_X3), nMatMul(MAT_X3, matPowNinth(MAT_Z3, 2)))
  const t3ConjugatesX3IntoC2 =
    nSameMatrix(t3ConjX3, nScaleMatrix(cOp, ZETA9)) && cOpMapsPauli
  const t3ConjugatesZ3ToZ3 = nSameMatrix(conjugateNinth(MAT_T3, MAT_Z3), MAT_Z3)

  // Verify projective invariant passes on all 3 shift Paulis X_3 Z_3^b and fails on T_3 X_3 T_3^dag
  let allShiftPaulisPass = true
  for (let b = 0; b < 3; b++) {
    const pb = nMatMul(MAT_X3, matPowNinth(MAT_Z3, b))
    if (!passesShiftPauliProjectiveInvariant(pb)) allShiftPaulisPass = false
  }
  const t3OutsideC2ProjectiveWitness =
    allShiftPaulisPass && !passesShiftPauliProjectiveInvariant(t3ConjX3)

  // Verify exact one-shot Clifford-corrected T_3 magic-state teleportation for all 3 outcomes m = 0,1,2:
  // Measurement of Z_D Z_A^2 yields outcome m; diagonal post-state has entries tau[(a + m) mod 3].
  // Clifford corrections: C_0 = I, C_1 = Z_3 S_3, C_2 = S_3^2 recover T_3 up to global phase 1, zeta_9, zeta_9^8.
  const tau: readonly Ninth[] = [ONE, ZETA9, ZETA9_INV]
  const corrections: readonly NinthMatrix[] = [
    MAT_I3,
    nMatMul(MAT_Z3, MAT_S3),
    matPowNinth(MAT_S3, 2),
  ]
  const globalPhases: readonly Ninth[] = [ONE, ZETA9, ZETA9_INV]
  let teleportationCliffordExactAll3Outcomes = true
  for (let m = 0; m < 3; m++) {
    const diagM: NinthMatrix = [
      [at(tau, m % 3), ZERO, ZERO],
      [ZERO, at(tau, (1 + m) % 3), ZERO],
      [ZERO, ZERO, at(tau, (2 + m) % 3)],
    ]
    const corrected = nMatMul(at(corrections, m), diagM)
    const expected = nScaleMatrix(MAT_T3, at(globalPhases, m))
    if (!nSameMatrix(corrected, expected)) {
      teleportationCliffordExactAll3Outcomes = false
    }
  }

  return {
    x3Unitary,
    z3Unitary,
    h3Unitary,
    s3Unitary,
    t3Unitary,
    csum3Unitary,
    detT3IsOne,
    weylHeisenbergExact,
    h3ConjugationsExact,
    s3ConjugationsExact,
    csum3ConjugationsExact,
    t3OrderIs9,
    t3CubeEqualsZ3,
    t3ConjugatesX3IntoC2,
    t3ConjugatesZ3ToZ3,
    t3OutsideC2ProjectiveWitness,
    teleportationCliffordExactAll3Outcomes,
  }
}

// ============================================================================
// 2. EXACT Z[zeta_9][1/6] QUTRIT CLIFFORD_3 + T_3 GATE SYNTHESIZER
// ============================================================================

export type QutritGateSymbol = 'H' | 'Hd' | 'S' | 'Sd' | 'X' | 'Z' | 'T' | 'Td'

export const GATE_SYMBOL_MATRICES: Readonly<Record<QutritGateSymbol, NinthMatrix>> = {
  H: MAT_H3,
  Hd: nDagger(MAT_H3),
  S: MAT_S3,
  Sd: nDagger(MAT_S3),
  X: MAT_X3,
  Z: MAT_Z3,
  T: MAT_T3,
  Td: MAT_T3_DAG,
}

export function evaluateQutritWord(word: readonly QutritGateSymbol[]): NinthMatrix {
  let acc: NinthMatrix = MAT_I3
  for (const sym of word) {
    acc = nMatMul(acc, GATE_SYMBOL_MATRICES[sym])
  }
  return acc
}

export function countT3Gates(word: readonly QutritGateSymbol[]): number {
  let count = 0
  for (const sym of word) {
    if (sym === 'T' || sym === 'Td') count++
  }
  return count
}

// Canonical projective key of a 3x3 unitary in Z[zeta_9][1/6] up to global phase in <zeta_18>:
// normalize by dividing by the first nonzero entry's unit phase when possible, or compute
// exact adjoint-representation key U (x) U* (9x9) which is strictly global-phase invariant!
export function projectiveMatrixKey(u: NinthMatrix): string {
  // Exact global-phase-invariant key: U_ij * conj(U_ab) for first nonzero pivot (p, q).
  let p = 0
  let q = 0
  let pivot: Ninth = ZERO
  outer: for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const v = at(at(u, i), j)
      if (!nEquals(v, ZERO)) {
        p = i
        q = j
        pivot = v
        break outer
      }
    }
  }
  const pivotConj = nConj(pivot)
  const normSq = nMul(pivot, pivotConj)
  // Scale every entry by conj(pivot) so the pivot becomes a positive real algebraic number.
  // Since |pivot|^2 is invariant under global U(1) phase, the resulting matrix scaled by
  // conj(pivot) / 1 uniquely identifies U up to global U(1) phase with zero division!
  // Wait: to compare two unitaries with identical |pivot|^2, just check U_ij * conj(pivot)
  // AND include normSq in the key (exact equality iff U = e^{i phi} V!).
  const parts: string[] = [
    `${p},${q}:${normSq.n.join('_')}/${normSq.d}`,
  ]
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const prod = nMul(at(at(u, i), j), pivotConj)
      parts.push(`${prod.n.join('_')}/${prod.d}`)
    }
  }
  return parts.join('|')
}

export function sameUpToGlobalPhase(a: NinthMatrix, b: NinthMatrix): boolean {
  return projectiveMatrixKey(a) === projectiveMatrixKey(b)
}

export interface Complex3x3 {
  readonly re: Float64Array // length 9
  readonly im: Float64Array // length 9
}

export function ninthMatrixToComplex3(m: NinthMatrix): Complex3x3 {
  const re = new Float64Array(9)
  const im = new Float64Array(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const [r, c] = nToComplex(at(at(m, i), j))
      re[i * 3 + j] = r
      im[i * 3 + j] = c
    }
  }
  return { re, im }
}

export function complex3Mul(a: Complex3x3, b: Complex3x3): Complex3x3 {
  const re = new Float64Array(9)
  const im = new Float64Array(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let sr = 0
      let si = 0
      for (let k = 0; k < 3; k++) {
        const ar = a.re[i * 3 + k]!
        const ai = a.im[i * 3 + k]!
        const br = b.re[k * 3 + j]!
        const bi = b.im[k * 3 + j]!
        sr += ar * br - ai * bi
        si += ar * bi + ai * br
      }
      re[i * 3 + j] = sr
      im[i * 3 + j] = si
    }
  }
  return { re, im }
}

export function complex3Dag(a: Complex3x3): Complex3x3 {
  const re = new Float64Array(9)
  const im = new Float64Array(9)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      re[j * 3 + i] = a.re[i * 3 + j]!
      im[j * 3 + i] = -a.im[i * 3 + j]!
    }
  }
  return { re, im }
}

// Phase-invariant projective distance on U(3): sqrt(max(0, 1 - |Tr(A^dag B)| / 3)).
export function projectiveDistanceU3(a: Complex3x3, b: Complex3x3): number {
  let trRe = 0
  let trIm = 0
  for (let i = 0; i < 9; i++) {
    const ar = a.re[i]!
    const ai = a.im[i]!
    const br = b.re[i]!
    const bi = b.im[i]!
    trRe += ar * br + ai * bi
    trIm += ar * bi - ai * br
  }
  const overlap = Math.hypot(trRe, trIm) / 3
  return Math.sqrt(Math.max(0, 1 - Math.min(1, overlap)))
}

export function makeDiagSU3Rotation(phi1: number, phi2: number): Complex3x3 {
  const re = new Float64Array(9)
  const im = new Float64Array(9)
  const phi0 = -(phi1 + phi2)
  re[0] = Math.cos(phi0)
  im[0] = Math.sin(phi0)
  re[4] = Math.cos(phi1)
  im[4] = Math.sin(phi1)
  re[8] = Math.cos(phi2)
  im[8] = Math.sin(phi2)
  return { re, im }
}

export interface ExactCliffordEntry {
  readonly word: readonly QutritGateSymbol[]
  readonly mat: NinthMatrix
  readonly key: string
}

// Enumerate the exact 216-element projective single-qutrit Clifford group C_2 / U(1)
// using generators {H, S, X, Z} in breadth-first order (shortest Clifford words first).
export function enumerateProjectiveClifford3(): readonly ExactCliffordEntry[] {
  const gens: readonly QutritGateSymbol[] = ['H', 'S', 'X', 'Z']
  const start: ExactCliffordEntry = {
    word: [],
    mat: MAT_I3,
    key: projectiveMatrixKey(MAT_I3),
  }
  const seen = new Set<string>([start.key])
  const entries: ExactCliffordEntry[] = [start]

  for (let i = 0; i < entries.length; i++) {
    const cur = at(entries, i)
    for (const g of gens) {
      const nextMat = nMatMul(cur.mat, GATE_SYMBOL_MATRICES[g])
      const key = projectiveMatrixKey(nextMat)
      if (!seen.has(key)) {
        seen.add(key)
        entries.push({
          word: [...cur.word, g],
          mat: nextMat,
          key,
        })
      }
    }
  }
  return entries
}

// Minimal non-diagonal Clifford transitions between consecutive T_3 layers:
// Since S and Z are diagonal (commuting with T_3), every canonical Clifford_3 + T_3 word
// reduces to C_0 * T^{e_1} * K_1 * T^{e_2} * ... where K_m in {H, Hd, H S, H Sd, Hd S, Hd Sd, ...}.
const COMPACT_T_TRANSITIONS: readonly (readonly QutritGateSymbol[])[] = [
  ['H'],
  ['Hd'],
  ['H', 'S'],
  ['H', 'Sd'],
  ['Hd', 'S'],
  ['Hd', 'Sd'],
  ['X'],
  ['X', 'H'],
  ['X', 'Hd'],
  ['H', 'X'],
  ['Hd', 'X'],
  ['S', 'H'],
  ['Sd', 'H'],
  ['S', 'Hd'],
  ['Sd', 'Hd'],
]

export interface ExactSynthesisResult {
  readonly found: boolean
  readonly word: readonly QutritGateSymbol[]
  readonly tCount: number
  readonly matrix: NinthMatrix
  readonly exactUnitary: boolean
  readonly exactProjectiveMatch: boolean
}

// Exact meet-in-the-middle synthesizer over Z[zeta_9][1/6] for targets in Clifford_3 + T_3
// up to total T_3-count maxTCount (fast exact recovery for t <= 4).
export function synthesizeExactNinthGate(
  target: NinthMatrix,
  maxTCount = 4,
): ExactSynthesisResult {
  const cliffords = enumerateProjectiveClifford3()
  const cliffMap = new Map<string, ExactCliffordEntry>()
  for (const c of cliffords) cliffMap.set(c.key, c)

  const targetKey = projectiveMatrixKey(target)
  const directClif = cliffMap.get(targetKey)
  if (directClif !== undefined) {
    return {
      found: true,
      word: directClif.word,
      tCount: 0,
      matrix: directClif.mat,
      exactUnitary: nIsUnitary(directClif.mat),
      exactProjectiveMatch: true,
    }
  }

  // Build exact layers by T-count up to ceil(maxTCount / 2) using compact transitions + T/Td
  const halfMax = Math.max(1, Math.ceil(maxTCount / 2))
  interface LayerNode {
    readonly word: readonly QutritGateSymbol[]
    readonly mat: NinthMatrix
    readonly tCount: number
  }

  // Forward layer table: key -> node (mod left Clifford)
  // Build raw T-word skeletons of T-count 0..halfMax
  const byTCount: LayerNode[][] = Array.from({ length: halfMax + 1 }, () => [])
  at(byTCount, 0).push({ word: [], mat: MAT_I3, tCount: 0 })

  const stepAlphabet: readonly { readonly syms: readonly QutritGateSymbol[]; readonly mat: NinthMatrix }[] = []
  const mutableSteps: { readonly syms: readonly QutritGateSymbol[]; readonly mat: NinthMatrix }[] = []
  for (const tSym of ['T', 'Td'] as const) {
    mutableSteps.push({ syms: [tSym], mat: GATE_SYMBOL_MATRICES[tSym] })
    for (const trans of COMPACT_T_TRANSITIONS) {
      const syms: QutritGateSymbol[] = [...trans, tSym]
      mutableSteps.push({ syms, mat: evaluateQutritWord(syms) })
    }
  }
  void stepAlphabet

  const seenSkeleton = new Map<string, number>()
  seenSkeleton.set(projectiveMatrixKey(MAT_I3), 0)

  for (let t = 0; t < halfMax; t++) {
    const prev = at(byTCount, t)
    const next = at(byTCount, t + 1)
    for (const node of prev) {
      for (const st of mutableSteps) {
        const nextMat = nMatMul(node.mat, st.mat)
        const key = projectiveMatrixKey(nextMat)
        const prevBest = seenSkeleton.get(key)
        if (prevBest === undefined || prevBest > t + 1) {
          seenSkeleton.set(key, t + 1)
          next.push({
            word: [...node.word, ...st.syms],
            mat: nextMat,
            tCount: t + 1,
          })
        }
      }
    }
  }

  // Direct lookup map for right-half * Clifford: key(R * C) -> (R.word, C.word, R.tCount)
  // Actually check T_total = tL + tR in increasing order so we return minimal T-count!
  // Target = L * R * C  <=>  L^dag * Target = R * C.
  // For each total T-count from 1 to maxTCount:
  const rightIndex = new Map<string, { readonly word: readonly QutritGateSymbol[]; readonly tCount: number }>()
  for (let tR = 0; tR <= Math.floor(maxTCount / 2); tR++) {
    for (const rNode of at(byTCount, tR)) {
      const key = projectiveMatrixKey(rNode.mat)
      if (!rightIndex.has(key)) {
        rightIndex.set(key, { word: rNode.word, tCount: tR })
      }
    }
  }

  for (let totalT = 1; totalT <= maxTCount; totalT++) {
    for (let tL = 0; tL <= Math.min(totalT, halfMax); tL++) {
      const tR = totalT - tL
      if (tR > halfMax) continue
      const leftNodes = at(byTCount, tL)
      for (const lNode of leftNodes) {
        const rem = nMatMul(nDagger(lNode.mat), target)
        if (tR === 0) {
          const cl = cliffMap.get(projectiveMatrixKey(rem))
          if (cl !== undefined) {
            const word = [...lNode.word, ...cl.word]
            const mat = evaluateQutritWord(word)
            return {
              found: true,
              word,
              tCount: countT3Gates(word),
              matrix: mat,
              exactUnitary: nIsUnitary(mat),
              exactProjectiveMatch: sameUpToGlobalPhase(mat, target),
            }
          }
        } else {
          // Check rem * C^dag in rightIndex for each Clifford C
          for (const cl of cliffords) {
            const cand = nMatMul(rem, nDagger(cl.mat))
            const hit = rightIndex.get(projectiveMatrixKey(cand))
            if (hit !== undefined && hit.tCount === tR) {
              const word = [...lNode.word, ...hit.word, ...cl.word]
              const mat = evaluateQutritWord(word)
              return {
                found: true,
                word,
                tCount: countT3Gates(word),
                matrix: mat,
                exactUnitary: nIsUnitary(mat),
                exactProjectiveMatch: sameUpToGlobalPhase(mat, target),
              }
            }
          }
        }
      }
    }
  }

  return {
    found: false,
    word: [],
    tCount: -1,
    matrix: MAT_I3,
    exactUnitary: true,
    exactProjectiveMatch: false,
  }
}

export interface ApproximateSynthesisTraceRow {
  readonly round: number
  readonly tCount: number
  readonly gateCount: number
  readonly projectiveError: number
  readonly exactBigIntUnitary: boolean
}

export interface ApproximateSynthesisResult {
  readonly targetLabel: string
  readonly word: readonly QutritGateSymbol[]
  readonly tCount: number
  readonly finalError: number
  readonly exactBigIntUnitary: boolean
  readonly matrix: NinthMatrix
  readonly trace: readonly ApproximateSynthesisTraceRow[]
}

interface ComplexDictionaryEntry {
  readonly word: readonly QutritGateSymbol[]
  readonly tCount: number
  readonly cmat: Complex3x3
}

let cachedBaseDict: readonly ComplexDictionaryEntry[] | null = null

function invertQutritWord(w: readonly QutritGateSymbol[]): QutritGateSymbol[] {
  const out: QutritGateSymbol[] = []
  for (let i = w.length - 1; i >= 0; i--) {
    const sym = at(w, i)
    if (sym === 'H') out.push('Hd')
    else if (sym === 'Hd') out.push('H')
    else if (sym === 'S') out.push('Sd')
    else if (sym === 'Sd') out.push('S')
    else if (sym === 'T') out.push('Td')
    else if (sym === 'Td') out.push('T')
    else out.push(sym, sym)
  }
  return out
}

function getExactBaseDictionary(): readonly ComplexDictionaryEntry[] {
  if (cachedBaseDict !== null) return cachedBaseDict

  // Multi-scale exact Z[zeta_9][1/3] Clifford_3 + T_3 dictionary in SU(3):
  //   1. All 216 projective Cliffords + T-count 1..2 words
  //   2. Small-angle exact commutators [A, B] and nested [[A, B], C] conjugated across
  //      Clifford symmetries to cover all 8 su(3) Lie-algebra directions down to ~0.01 rad.
  const raw: ComplexDictionaryEntry[] = []
  const seen = new Set<string>()
  const pushC = (word: readonly QutritGateSymbol[], cmat: Complex3x3): void => {
    // Fast projective hash via normalized first nonzero entry
    let p = 0
    for (let i = 0; i < 9; i++) {
      if (Math.hypot(cmat.re[i]!, cmat.im[i]!) > 1e-6) {
        p = i
        break
      }
    }
    const pr = cmat.re[p]!
    const pi = cmat.im[p]!
    const mag = Math.hypot(pr, pi)
    const cr = pr / mag
    const ci = -pi / mag
    let key = `${p}:`
    for (let i = 0; i < 9; i++) {
      const ar = cmat.re[i]!
      const ai = cmat.im[i]!
      const nr = Math.round((ar * cr - ai * ci) * 1e5)
      const ni = Math.round((ar * ci + ai * cr) * 1e5)
      key += `${nr},${ni};`
    }
    if (seen.has(key)) return
    seen.add(key)
    raw.push({ word, tCount: countT3Gates(word), cmat })
  }

  const cliff = enumerateProjectiveClifford3()
  const cliffC = cliff.map(c => ({ word: c.word, cmat: ninthMatrixToComplex3(c.mat) }))
  for (const c of cliffC) pushC(c.word, c.cmat)

  const tAlphas: readonly ('T' | 'Td')[] = ['T', 'Td']
  const tC: Record<'T' | 'Td', Complex3x3> = {
    T: ninthMatrixToComplex3(MAT_T3),
    Td: ninthMatrixToComplex3(MAT_T3_DAG),
  }

  const seeds: readonly (readonly QutritGateSymbol[])[] = [
    [],
    ['H'],
    ['Hd'],
    ['S'],
    ['Sd'],
    ['H', 'S'],
    ['H', 'Sd'],
    ['Hd', 'S'],
    ['Hd', 'Sd'],
    ['X'],
    ['X', 'H'],
    ['X', 'Hd'],
    ['Z', 'H'],
    ['Z', 'Hd'],
    ['S', 'H'],
    ['Sd', 'H'],
  ]
  const seedC = seeds.map(w => ({ word: w, cmat: ninthMatrixToComplex3(evaluateQutritWord(w)) }))

  const layer1: { readonly word: readonly QutritGateSymbol[]; readonly cmat: Complex3x3 }[] = []
  for (const s1 of seedC) {
    for (const t of tAlphas) {
      const m1 = complex3Mul(s1.cmat, tC[t])
      const w1: QutritGateSymbol[] = [...s1.word, t]
      pushC(w1, m1)
      layer1.push({ word: w1, cmat: m1 })
      for (const s2 of seedC.slice(0, 9)) {
        const w12: QutritGateSymbol[] = [...w1, ...s2.word]
        pushC(w12, complex3Mul(m1, s2.cmat))
      }
    }
  }

  const eyeC = ninthMatrixToComplex3(MAT_I3)
  const smallAtoms: { readonly word: readonly QutritGateSymbol[]; readonly cmat: Complex3x3; readonly dist: number }[] = []

  // Layer 2: length-2 T words + harvest near-identity small-angle rotations
  for (let i = 0; i < Math.min(layer1.length, 24); i++) {
    const a = at(layer1, i)
    for (const s2 of seedC.slice(1, 10)) {
      const mid = complex3Mul(a.cmat, s2.cmat)
      for (const t2 of tAlphas) {
        const m2 = complex3Mul(mid, tC[t2])
        const w2: QutritGateSymbol[] = [...a.word, ...s2.word, t2]
        pushC(w2, m2)
        const d = projectiveDistanceU3(m2, eyeC)
        if (d > 1e-4 && d < 0.45) {
          smallAtoms.push({ word: w2, cmat: m2, dist: d })
        }
      }
    }
  }

  // Exact group commutators [A, B] = A B A^dag B^dag from layer-1 conjugates (small SU(3) angles!)
  const baseGens: readonly (readonly QutritGateSymbol[])[] = [
    ['T'],
    ['H', 'T', 'Hd'],
    ['Hd', 'T', 'H'],
    ['H', 'S', 'T', 'Sd', 'Hd'],
    ['H', 'Sd', 'T', 'S', 'Hd'],
    ['X', 'T', 'X', 'X'],
    ['H', 'X', 'T', 'X', 'X', 'Hd'],
    ['S', 'H', 'T', 'Hd', 'Sd'],
  ]
  const baseGenC = baseGens.map(w => {
    const cmat = ninthMatrixToComplex3(evaluateQutritWord(w))
    return { word: w, inv: invertQutritWord(w), cmat, dag: complex3Dag(cmat) }
  })

  const level1Comms: { readonly word: readonly QutritGateSymbol[]; readonly inv: readonly QutritGateSymbol[]; readonly cmat: Complex3x3; readonly dag: Complex3x3; readonly dist: number }[] = []
  for (let i = 0; i < baseGenC.length; i++) {
    const a = at(baseGenC, i)
    for (let j = i + 1; j < baseGenC.length; j++) {
      const b = at(baseGenC, j)
      const comm = complex3Mul(complex3Mul(a.cmat, b.cmat), complex3Mul(a.dag, b.dag))
      const d = projectiveDistanceU3(comm, eyeC)
      if (d > 1e-4) {
        const w: QutritGateSymbol[] = [...a.word, ...b.word, ...a.inv, ...b.inv]
        const wInv = invertQutritWord(w)
        pushC(w, comm)
        pushC(wInv, complex3Dag(comm))
        level1Comms.push({ word: w, inv: wInv, cmat: comm, dag: complex3Dag(comm), dist: d })
      }
    }
  }

  // Sort smallest level-1 commutators and form quadratic-shrinking [U, V] = U V U^dag V^dag
  // commutators across scales (~0.3 -> ~0.08 -> ~0.015 rad) conjugated across Cliffords!
  level1Comms.sort((a, b) => a.dist - b.dist)
  const l1Top = level1Comms.slice(0, 10)
  const level2Comms: {
    readonly word: readonly QutritGateSymbol[]
    readonly inv: readonly QutritGateSymbol[]
    readonly cmat: Complex3x3
    readonly dag: Complex3x3
    readonly dist: number
  }[] = []
  for (let i = 0; i < l1Top.length; i++) {
    const a = at(l1Top, i)
    for (let j = i + 1; j < l1Top.length; j++) {
      const b = at(l1Top, j)
      const comm = complex3Mul(complex3Mul(a.cmat, b.cmat), complex3Mul(a.dag, b.dag))
      const d = projectiveDistanceU3(comm, eyeC)
      if (d > 1e-4 && d < 0.25) {
        const w: QutritGateSymbol[] = [...a.word, ...b.word, ...a.inv, ...b.inv]
        level2Comms.push({
          word: w,
          inv: invertQutritWord(w),
          cmat: comm,
          dag: complex3Dag(comm),
          dist: d,
        })
      }
    }
  }
  level2Comms.sort((a, b) => a.dist - b.dist)

  const level3Comms: { readonly word: readonly QutritGateSymbol[]; readonly cmat: Complex3x3; readonly dist: number }[] = []
  const l2Top = level2Comms.slice(0, 6)
  for (let i = 0; i < l2Top.length; i++) {
    const a = at(l2Top, i)
    for (let j = 0; j < Math.min(l1Top.length, 6); j++) {
      const b = at(l1Top, j)
      const comm = complex3Mul(complex3Mul(a.cmat, b.cmat), complex3Mul(a.dag, b.dag))
      const d = projectiveDistanceU3(comm, eyeC)
      if (d > 1e-4 && d < 0.12) {
        const w: QutritGateSymbol[] = [...a.word, ...b.word, ...a.inv, ...b.inv]
        level3Comms.push({ word: w, cmat: comm, dist: d })
      }
    }
  }
  level3Comms.sort((a, b) => a.dist - b.dist)

  // Also include pure diagonal Z[zeta_9] powers T^a S^b Z^c (giving spacing 2pi/9 along Cartan axes)
  const diagS: readonly (readonly QutritGateSymbol[])[] = [[], ['S'], ['Sd']]
  const diagZ: readonly (readonly QutritGateSymbol[])[] = [[], ['Z'], ['Z', 'Z']]
  const diagT: readonly (readonly QutritGateSymbol[])[] = [[], ['T'], ['Td'], ['T', 'T'], ['Td', 'Td']]
  for (const ws of diagS) {
    for (const wz of diagZ) {
      for (const wt of diagT) {
        const w: QutritGateSymbol[] = [...ws, ...wz, ...wt]
        if (w.length > 0) pushC(w, ninthMatrixToComplex3(evaluateQutritWord(w)))
      }
    }
  }

  // Conjugate top multi-scale fine rotations by 24 diverse Cliffords to span all 8 su(3) directions
  const conjCliffords = cliffC.filter((_, idx) => idx % 9 === 0).slice(0, 24)
  const allFine: readonly { readonly word: readonly QutritGateSymbol[]; readonly cmat: Complex3x3 }[] = [
    ...smallAtoms.slice(0, 6),
    ...level2Comms.slice(0, 8),
    ...level3Comms.slice(0, 8),
  ]
  for (const fc of allFine) {
    pushC(fc.word, fc.cmat)
    pushC(invertQutritWord(fc.word), complex3Dag(fc.cmat))
    for (const cl of conjCliffords) {
      const clInv = invertQutritWord(cl.word)
      const clDag = complex3Dag(cl.cmat)
      const conjM = complex3Mul(complex3Mul(cl.cmat, fc.cmat), clDag)
      const conjW: QutritGateSymbol[] = [...cl.word, ...fc.word, ...clInv]
      pushC(conjW, conjM)
      pushC(invertQutritWord(conjW), complex3Dag(conjM))
    }
  }

  cachedBaseDict = raw
  return raw
}

// Deterministic heuristic multi-scale commutator beam-search synthesizer compiling a continuous
// SU(3) target unitary into an exact Z[zeta_9][1/6] Clifford_3 + T_3 word. Note: this is a
// finite-depth heuristic beam search (not an asymptotically optimal Solovay-Kitaev or normal-form
// number-theoretic solver), while every returned word is verified exact unitary in BigInt arithmetic.
export function synthesizeSU3Rotation(
  targetLabel: string,
  target: Complex3x3,
  rounds = 5,
  beamWidth = 8,
): ApproximateSynthesisResult {
  const dict = getExactBaseDictionary()

  interface BeamState {
    readonly word: readonly QutritGateSymbol[]
    readonly cmat: Complex3x3
    readonly tCount: number
    readonly err: number
  }

  const eyeC = ninthMatrixToComplex3(MAT_I3)
  let beam: BeamState[] = [
    {
      word: [],
      cmat: eyeC,
      tCount: 0,
      err: projectiveDistanceU3(eyeC, target),
    },
  ]

  const trace: ApproximateSynthesisTraceRow[] = []

  for (let r = 1; r <= rounds; r++) {
    const candidates: BeamState[] = [...beam]
    for (const st of beam) {
      const residual = complex3Mul(complex3Dag(st.cmat), target)
      // Score every dictionary entry against residual: minimize d(entry, residual)
      let topK: { readonly entry: ComplexDictionaryEntry; readonly err: number }[] = []
      for (const entry of dict) {
        const err = projectiveDistanceU3(entry.cmat, residual)
        if (topK.length < beamWidth) {
          topK.push({ entry, err })
          topK.sort((a, b) => a.err - b.err)
        } else if (err < at(topK, topK.length - 1).err) {
          topK[topK.length - 1] = { entry, err }
          topK.sort((a, b) => a.err - b.err)
        }
      }
      for (const item of topK) {
        if (item.entry.word.length === 0) continue
        const nextCmat = complex3Mul(st.cmat, item.entry.cmat)
        const nextWord: QutritGateSymbol[] = [...st.word, ...item.entry.word]
        candidates.push({
          word: nextWord,
          cmat: nextCmat,
          tCount: st.tCount + item.entry.tCount,
          err: projectiveDistanceU3(nextCmat, target),
        })
      }
    }
    candidates.sort((a, b) => a.err - b.err || a.tCount - b.tCount)
    // Deduplicate by error bucket + word length for beam diversity
    const nextBeam: BeamState[] = []
    const usedSig = new Set<string>()
    for (const c of candidates) {
      const sig = `${c.err.toFixed(9)}:${c.tCount}:${c.word.length}`
      if (usedSig.has(sig)) continue
      usedSig.add(sig)
      nextBeam.push(c)
      if (nextBeam.length >= beamWidth) break
    }
    beam = nextBeam
    const best = at(beam, 0)
    const exactMat = evaluateQutritWord(best.word)
    trace.push({
      round: r,
      tCount: best.tCount,
      gateCount: best.word.length,
      projectiveError: best.err,
      exactBigIntUnitary: nIsUnitary(exactMat),
    })
  }

  const winner = at(beam, 0)
  const finalMat = evaluateQutritWord(winner.word)
  return {
    targetLabel,
    word: winner.word,
    tCount: winner.tCount,
    finalError: winner.err,
    exactBigIntUnitary: nIsUnitary(finalMat),
    matrix: finalMat,
    trace,
  }
}

// ============================================================================
// 3. QUTRIT MAGIC-STATE DISTILLATION VS BINARY 15-TO-1 BRAVYI-KITAEV
// ============================================================================

// Sign-normalized canonical [11, 5, 6]_3 dual Golay check matrix (self-orthogonal AND
// orthogonal to the all-ones logical vector [1,...,1], so C_T^{x11} = (T_3 X_3 T_3^dag)^{x11}
// is strictly transversal on [[11, 1, 5]]_3!).
export const GOLAY_11_H5: readonly (readonly number[])[] = [
  [1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0],
  [0, 2, 0, 0, 0, 0, 1, 2, 2, 1, 1],
  [0, 0, 2, 0, 0, 1, 0, 1, 2, 2, 1],
  [0, 0, 0, 2, 0, 2, 1, 0, 1, 2, 1],
  [0, 0, 0, 0, 2, 2, 2, 1, 0, 1, 1],
]

export interface DistillationModelSummary {
  readonly name: string
  readonly n: number
  readonly k: number
  readonly d: number
  readonly qutritDimension: 2 | 3
  readonly mechanism: string
  readonly gammaExponent: number
  readonly threshold: number
  readonly leadingCoefficient: number
  readonly pOutAt1Pct: number
  readonly pAccAt1Pct: number
}

// Binary 15-to-1 Bravyi-Kitaev [[15, 1, 3]]_2 exact polynomial:
// p_acc(p) = (1 + 15(1 - 2p)^8) / 16
// p_err(p) = (1 - 15(1 - 2p)^7 + 15(1 - 2p)^8 - (1 - 2p)^15) / 32
export function evalBinaryBK15(p: number): { readonly pOut: number; readonly pAcc: number } {
  const u = 1 - 2 * p
  const pAcc = (1 + 15 * Math.pow(u, 8)) / 16
  const pErr = (1 - 15 * Math.pow(u, 7) + 15 * Math.pow(u, 8) - Math.pow(u, 15)) / 32
  return { pOut: pErr / pAcc, pAcc }
}

// Ternary Golay [[11, 1, 5]]_3 exact distillation polynomial (Anwar-Campbell-Browne):
// Weight enumerators: G_11^perp = 1 + 132 z^6 + 110 z^9, G_11 \ G_11^perp = 132 z^5 + 330 z^8 + 24 z^11.
// Under dephasing / C_T-twirled error p (each orthogonal error state has probability p/2):
// Exact threshold p_th = 1 - 1/sqrt(3) = 0.4226497308...
export function evalGolay11Qutrit(p: number): { readonly pOut: number; readonly pAcc: number } {
  const q = 1 - p
  const r = p / 2
  const pOk = Math.pow(q, 11) + 132 * Math.pow(r, 6) * Math.pow(q, 5) + 110 * Math.pow(r, 9) * Math.pow(q, 2)
  const pErr = 132 * Math.pow(r, 5) * Math.pow(q, 6) + 330 * Math.pow(r, 8) * Math.pow(q, 3) + 24 * Math.pow(r, 11)
  const pAcc = pOk + pErr
  return { pOut: pErr / pAcc, pAcc }
}

// Exact weight enumerators of [[12, 1, 4]]_3 W(F_4) slice (sum A_w = 3^11, sum B_w = 8 * 3^11).
export const SLICE12_STAB_WEIGHTS: readonly number[] = [
  1, 0, 0, 24, 54, 0, 240, 1440, 4500, 16832, 46404, 65592, 42060,
]
export const SLICE12_LOGICAL_WEIGHTS: readonly number[] = [
  0, 0, 0, 0, 72, 576, 3336, 10512, 35496, 136320, 363528, 534384, 332952,
]

// Exact post-selected 8-Pauli depolarizing error detection polynomial of [[12, 1, 4]]_3:
// p_out(p) = (72 / 8^4) p^4 + O(p^5) = (9 / 512) p^4 + O(p^5).
export function evalSlice12Detection(p: number): { readonly pOut: number; readonly pAcc: number } {
  let pOk = 0
  let pErr = 0
  for (let w = 0; w <= 12; w++) {
    const term = Math.pow(p / 8, w) * Math.pow(1 - p, 12 - w)
    pOk += at(SLICE12_STAB_WEIGHTS, w) * term
    pErr += at(SLICE12_LOGICAL_WEIGHTS, w) * term
  }
  const pAcc = pOk + pErr
  return { pOut: pErr / pAcc, pAcc }
}

// Conservative upper-envelope post-selected error detection model for [[24, 1, 8]]_3:
// Since exact distance is d = 8 (zero non-trivial logical operators of weight <= 7),
// every undetected logical error has weight w >= 8; using the exact combinatorial envelope
// B_w <= C(24, w) * 8^w * (8 / 3^25) and leading weight-8 upper bound C(24, 8) (p/8)^8.
export function evalCell24DetectionBound(p: number): { readonly pOutUpper: number; readonly pAccLower: number } {
  const choose = (n: number, k: number): number => {
    let r = 1
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
    return r
  }
  const pOkLower = Math.pow(1 - p, 24)
  let pErrUpper = 0
  for (let w = 8; w <= 24; w++) {
    // At most C(24, w) * 8^w total Paulis of weight w, fraction 8 / 3^25 in non-trivial logical cosets
    // For strict conservative bound (upper bound on all weight >= 8 faults):
    pErrUpper += choose(24, w) * Math.pow(p, w) * Math.pow(1 - p, 24 - w)
  }
  return {
    pOutUpper: pErrUpper / (pOkLower + pErrUpper),
    pAccLower: pOkLower,
  }
}

export function findDistillationThreshold(
  fn: (p: number) => { readonly pOut: number },
  lo = 1e-4,
  hi = 0.75,
): number {
  let a = lo
  let b = hi
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (a + b)
    if (fn(mid).pOut < mid) a = mid
    else b = mid
  }
  return 0.5 * (a + b)
}

export function verifyRM3Punctured26TransversalT3(): {
  readonly nQutrits: number
  readonly logicalPhaseMod9: readonly [number, number, number]
  readonly exactTransversalT3Dag: boolean
} {
  const pts: [number, number, number][] = []
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      for (let c = 0; c < 3; c++) {
        if (a === 0 && b === 0 && c === 0) continue
        pts.push([a, b, c])
      }
    }
  }
  const lift = (v: number): number => (v === 2 ? -1 : v)
  const sets: Set<number>[] = [new Set<number>(), new Set<number>(), new Set<number>()]
  for (let c = 0; c < 3; c++) {
    for (let u0 = 0; u0 < 3; u0++) {
      for (let u1 = 0; u1 < 3; u1++) {
        for (let u2 = 0; u2 < 3; u2++) {
          let s = 0
          for (const [x0, x1, x2] of pts) {
            s += lift((u0 * x0 + u1 * x1 + u2 * x2 + c) % 3)
          }
          at(sets, c).add(((s % 9) + 9) % 9)
        }
      }
    }
  }
  const p0 = [...at(sets, 0)]
  const p1 = [...at(sets, 1)]
  const p2 = [...at(sets, 2)]
  const exactTransversalT3Dag =
    p0.length === 1 && p1.length === 1 && p2.length === 1 && p0[0] === 0 && p1[0] === 8 && p2[0] === 1
  return {
    nQutrits: pts.length,
    logicalPhaseMod9: [p0[0] ?? -1, p1[0] ?? -1, p2[0] ?? -1],
    exactTransversalT3Dag,
  }
}

export interface StorageDetectionModelSummary {
  readonly name: string
  readonly n: number
  readonly k: number
  readonly d: number
  readonly qutritDimension: 3
  readonly category: 'post_selected_storage_detection_non_distilling'
  readonly mechanism: string
  readonly codeOverheadLogRatio: number
  readonly detectionCrossover: number
  readonly leadingCoefficient: number
  readonly pOutAt1Pct: number
  readonly pAccAt1Pct: number
}

// Magic-state distillation comparison table under single-qudit dephasing infidelity p
// (strictly genuine magic-state distillation codes only: binary [[15, 1, 3]]_2 Bravyi-Kitaev
// vs qutrit [[11, 1, 5]]_3 Ternary Golay).
export function buildDistillationComparisonTable(): readonly DistillationModelSummary[] {
  const bkTh = findDistillationThreshold(evalBinaryBK15, 0.01, 0.35)
  const bk01 = evalBinaryBK15(0.01)
  const g11Th = findDistillationThreshold(evalGolay11Qutrit, 0.01, 0.65)
  const g1101 = evalGolay11Qutrit(0.01)

  return [
    {
      name: 'Binary [[15, 1, 3]]_2 Bravyi-Kitaev',
      n: 15,
      k: 1,
      d: 3,
      qutritDimension: 2,
      mechanism: 'Transversal T_2 (qubit pi/8) on punctured Reed-Muller under single-qubit dephasing infidelity p',
      gammaExponent: Math.log(15) / Math.log(3),
      threshold: bkTh,
      leadingCoefficient: 35,
      pOutAt1Pct: bk01.pOut,
      pAccAt1Pct: bk01.pAcc,
    },
    {
      name: 'Qutrit [[11, 1, 5]]_3 Ternary Golay',
      n: 11,
      k: 1,
      d: 5,
      qutritDimension: 3,
      mechanism: 'Exact transversal C_T = T_3 X_3 T_3^dag distilling |M_T> = T_3 |+_3> under single-qutrit dephasing infidelity p',
      gammaExponent: Math.log(11) / Math.log(5),
      threshold: g11Th,
      leadingCoefficient: 33 / 8,
      pOutAt1Pct: g1101.pOut,
      pAccAt1Pct: g1101.pAcc,
    },
  ]
}

// Separate table for post-selected storage error-detection codes (non-distilling):
// neither [[12, 1, 4]]_3 nor [[24, 1, 8]]_3 has a transversal third-level non-Clifford gate
// distilling |M_T>, so they serve strictly as post-selected storage / error-detection buffers.
export function buildStorageDetectionTable(): readonly StorageDetectionModelSummary[] {
  const s12Th = findDistillationThreshold(evalSlice12Detection, 0.01, 0.85)
  const s1201 = evalSlice12Detection(0.01)
  const c2401 = evalCell24DetectionBound(0.01)
  const c24Th = findDistillationThreshold(
    p => ({ pOut: evalCell24DetectionBound(p).pOutUpper }),
    0.01,
    0.5,
  )

  return [
    {
      name: 'Qutrit [[12, 1, 4]]_3 W(F_4) Slice',
      n: 12,
      k: 1,
      d: 4,
      qutritDimension: 3,
      category: 'post_selected_storage_detection_non_distilling',
      mechanism: 'Post-selected 8-Pauli stabilizer error detection (non-distilling storage code)',
      codeOverheadLogRatio: Math.log(12) / Math.log(4),
      detectionCrossover: s12Th,
      leadingCoefficient: 9 / 512,
      pOutAt1Pct: s1201.pOut,
      pAccAt1Pct: s1201.pAcc,
    },
    {
      name: 'Qutrit [[24, 1, 8]]_3 24-Cell Bulk',
      n: 24,
      k: 1,
      d: 8,
      qutritDimension: 3,
      category: 'post_selected_storage_detection_non_distilling',
      mechanism: 'Post-selected distance-8 storage error detection (non-distilling, conservative weight>=8 envelope)',
      codeOverheadLogRatio: Math.log(24) / Math.log(8),
      detectionCrossover: c24Th,
      leadingCoefficient: 735471,
      pOutAt1Pct: c2401.pOutUpper,
      pAccAt1Pct: c2401.pAccLower,
    },
  ]
}

// ============================================================================
// 4. EXACT [[24, 1, 8]]_3 (hcBulk23), W(F_4) FOLD-TRANSVERSAL CLIFFORDS &
//    4D L = 2 SINGLE-SHOT COMPLEX + ADDRESSABLE HYPERBOLIC LATTICE SURGERY
// ============================================================================

export const HC_LINE_OF: readonly number[] = [
  0, 1, 1, 0, 2, 3, 3, 2, 4, 5, 5, 4, 6, 7, 7, 6, 8, 9, 9, 8, 10, 11, 11, 10,
]
export const HC_SIGN_OF: readonly number[] = [
  1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2,
]
export const HC_FRAME_OF: readonly number[] = [
  0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0,
]

export const HC_WF4_PERMS: readonly (readonly number[])[] = [
  [4, 5, 6, 7, 0, 1, 2, 3, 8, 9, 10, 11, 12, 14, 13, 15, 20, 21, 22, 23, 16, 17, 18, 19],
  [0, 1, 2, 3, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 12, 13, 14, 15, 20, 22, 21, 23],
  [0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 11, 10, 12, 13, 14, 15, 17, 16, 19, 18, 21, 20, 23, 22],
  [0, 20, 23, 3, 4, 16, 19, 7, 8, 12, 15, 11, 9, 13, 14, 10, 5, 17, 18, 6, 1, 21, 22, 2],
]

// 2x2 local Clifford matrices over GF(3) for Bourbaki s_0..s_3: [a, b, c, d]
export const HC_CLIFF_GENS: readonly (readonly [number, number, number, number])[] = [
  [1, 0, 0, 1],
  [1, 0, 0, 1],
  [1, 0, 0, 2],
  [1, 1, 0, 2],
]

const HC_W9_DEFS: readonly (readonly (readonly [number, number, number])[])[] = [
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

const HC_LVM_DEFS: readonly (readonly (readonly [number, number, number])[])[] = [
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

export function sympDotGF3(u: Uint8Array, v: Uint8Array, nQutrits: number): number {
  let s = 0
  for (let r = 0; r < nQutrits; r++) {
    s += u[r]! * v[nQutrits + r]! + 2 * (u[nQutrits + r]! * v[r]!)
  }
  return mod3(s)
}

export function gf3Rank(rows: readonly Uint8Array[], nCols: number): number {
  const mat = rows.map(r => Uint8Array.from(r))
  let rk = 0
  for (let col = 0; col < nCols && rk < mat.length; col++) {
    let piv = -1
    for (let r = rk; r < mat.length; r++) {
      if (mat[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = mat[rk]!
    mat[rk] = mat[piv]!
    mat[piv] = tmp
    const pRow = mat[rk]!
    if (pRow[col]! === 2) {
      for (let j = col; j < nCols; j++) pRow[j] = (2 * pRow[j]!) % 3
    }
    for (let r = rk + 1; r < mat.length; r++) {
      const f = mat[r]![col]!
      if (f === 0) continue
      const row = mat[r]!
      for (let j = col; j < nCols; j++) row[j] = mod3(row[j]! - f * pRow[j]!)
    }
    rk++
  }
  return rk
}

export function gf3InRowSpan(rows: readonly Uint8Array[], vec: Uint8Array, nCols: number): boolean {
  const baseRank = gf3Rank(rows, nCols)
  const augRank = gf3Rank([...rows, vec], nCols)
  return augRank === baseRank
}

export interface Bulk24CodeSpec {
  readonly stabilizers: readonly Uint8Array[] // 23 x 48
  readonly labels: readonly string[]
  readonly xLFrame: Uint8Array // 48
  readonly zLFrame: Uint8Array // 48
  readonly rank: number
  readonly isoDefects: number
}

// Exact bit-for-bit replica of Vibe.HolographicCode.hcBulk23 ([[24, 1, 8]]_3).
export function buildBulk24CodeSpec(): Bulk24CodeSpec {
  const stabilizers: Uint8Array[] = []
  const labels: string[] = []

  const allX = new Uint8Array(48)
  const allZ = new Uint8Array(48)
  for (let r = 0; r < 24; r++) {
    allX[r] = 1
    allZ[24 + r] = 1
  }
  stabilizers.push(allX, allZ)
  labels.push('allX', 'allZ')

  HC_W9_DEFS.forEach((defs, idx) => {
    const lineX = new Uint8Array(12)
    const lineZ = new Uint8Array(12)
    for (const [p, l, v] of defs) {
      if (p === 0) lineX[l] = v
      else lineZ[l] = v
    }
    const row = new Uint8Array(48)
    for (let r = 0; r < 24; r++) {
      const l = at(HC_LINE_OF, r)
      row[r] = lineX[l]!
      row[24 + r] = lineZ[l]!
    }
    stabilizers.push(row)
    labels.push(`w9_${idx}`)
  })

  HC_LVM_DEFS.forEach((defs, idx) => {
    const lineX = new Uint8Array(12)
    const lineZ = new Uint8Array(12)
    for (const [p, l, v] of defs) {
      if (p === 0) lineX[l] = v
      else lineZ[l] = v
    }
    const row = new Uint8Array(48)
    for (let r = 0; r < 24; r++) {
      const l = at(HC_LINE_OF, r)
      const s = at(HC_SIGN_OF, r)
      row[r] = mod3(s * lineX[l]!)
      row[24 + r] = mod3(s * lineZ[l]!)
    }
    stabilizers.push(row)
    labels.push(`lvm_${idx}`)
  })

  const xLFrame = new Uint8Array(48)
  const zLFrame = new Uint8Array(48)
  for (let r = 0; r < 24; r++) {
    const f = at(HC_FRAME_OF, r)
    const val = f === 0 ? 1 : f === 1 ? 2 : 0
    xLFrame[r] = val
    zLFrame[24 + r] = val
  }

  let isoDefects = 0
  for (let i = 0; i < stabilizers.length; i++) {
    for (let j = i + 1; j < stabilizers.length; j++) {
      if (sympDotGF3(at(stabilizers, i), at(stabilizers, j), 24) !== 0) isoDefects++
    }
  }

  return {
    stabilizers,
    labels,
    xLFrame,
    zLFrame,
    rank: gf3Rank(stabilizers, 48),
    isoDefects,
  }
}

export function actWF4GenOn48(k: number, v: Uint8Array): Uint8Array {
  const perm = at(HC_WF4_PERMS, k)
  const [a, b, c, d] = at(HC_CLIFF_GENS, k)
  const out = new Uint8Array(48)
  for (let r = 0; r < 24; r++) {
    const src = at(perm, r)
    const vx = v[src]!
    const vz = v[24 + src]!
    out[r] = mod3(a * vx + b * vz)
    out[24 + r] = mod3(c * vx + d * vz)
  }
  return out
}

export function actWF4WordOn48(word: readonly number[], v: Uint8Array): Uint8Array {
  let cur = v
  for (let i = word.length - 1; i >= 0; i--) {
    cur = actWF4GenOn48(at(word, i), cur)
  }
  return cur
}

export interface FoldTransversalCliffordRow {
  readonly label: string
  readonly wf4Word: readonly number[]
  readonly preservesAll23Stabilizers: boolean
  readonly logicalMatrixSL23: readonly [number, number, number, number]
  readonly detMod3: number
}

export function auditWF4FoldTransversalCliffords(
  spec: Bulk24CodeSpec,
): readonly FoldTransversalCliffordRow[] {
  const cases: readonly { readonly label: string; readonly word: readonly number[] }[] = [
    { label: 'I_L (identity)', word: [] },
    { label: 'M_{-1} (pure permutation s_0)', word: [0] },
    { label: 'P_L (unitary s_2 s_3)', word: [2, 3] },
    { label: 'P_L^2 (unitary s_2 s_3 s_2 s_3)', word: [2, 3, 2, 3] },
    { label: 'M_{-1} P_L (s_0 s_2 s_3)', word: [0, 2, 3] },
    { label: 'M_{-1} P_L^2 (s_0 s_2 s_3 s_2 s_3)', word: [0, 2, 3, 2, 3] },
  ]

  return cases.map(({ label, word }) => {
    let preservesAll23Stabilizers = true
    for (const s of spec.stabilizers) {
      const img = actWF4WordOn48(word, s)
      if (!gf3InRowSpan(spec.stabilizers, img, 48)) {
        preservesAll23Stabilizers = false
      }
    }
    const imgX = actWF4WordOn48(word, spec.xLFrame)
    const imgZ = actWF4WordOn48(word, spec.zLFrame)
    // Express imgX = a * X_L + c * Z_L (mod S), imgZ = b * X_L + d * Z_L (mod S):
    // Since <X_L, Z_L> = 1, <imgX, Z_L> = a, <X_L, imgX> = c, <imgZ, Z_L> = b, <X_L, imgZ> = d.
    const a = sympDotGF3(imgX, spec.zLFrame, 24)
    const c = sympDotGF3(spec.xLFrame, imgX, 24)
    const b = sympDotGF3(imgZ, spec.zLFrame, 24)
    const d = sympDotGF3(spec.xLFrame, imgZ, 24)
    const detMod3 = mod3(a * d - b * c)
    return {
      label,
      wf4Word: word,
      preservesAll23Stabilizers,
      logicalMatrixSL23: [a, b, c, d],
      detMod3,
    }
  })
}

// Exact erasure-decoding logical cleaning for [[24, 1, 8]]_3 on any erasure set E (|E| <= 7):
// Solves for coefficients c in GF(3)^23 such that L_clean = L + sum c_i S_i vanishes on E!
export interface ErasureCleaningResult {
  readonly erasedQutrits: readonly number[]
  readonly recoverable: boolean
  readonly xCleaned: Uint8Array
  readonly zCleaned: Uint8Array
  readonly xResidualOnErased: number
  readonly zResidualOnErased: number
  readonly cleanedSympDot: number
}

function solveGF3LinearSystem(
  A: readonly (readonly number[])[], // m x n
  rhs: readonly number[], // length m
  nVars: number,
): number[] | null {
  const m = A.length
  const aug = A.map((row, i) => {
    const r = new Uint8Array(nVars + 1)
    for (let j = 0; j < nVars; j++) r[j] = mod3(at(row, j))
    r[nVars] = mod3(at(rhs, i))
    return r
  })
  const pivotColOfRow = new Int32Array(m).fill(-1)
  let rowIdx = 0
  for (let col = 0; col < nVars && rowIdx < m; col++) {
    let piv = -1
    for (let r = rowIdx; r < m; r++) {
      if (aug[r]![col]! !== 0) {
        piv = r
        break
      }
    }
    if (piv < 0) continue
    const tmp = aug[rowIdx]!
    aug[rowIdx] = aug[piv]!
    aug[piv] = tmp
    const pRow = aug[rowIdx]!
    if (pRow[col]! === 2) {
      for (let j = col; j <= nVars; j++) pRow[j] = (2 * pRow[j]!) % 3
    }
    for (let r = 0; r < m; r++) {
      if (r === rowIdx) continue
      const f = aug[r]![col]!
      if (f === 0) continue
      const target = aug[r]!
      for (let j = col; j <= nVars; j++) {
        target[j] = mod3(target[j]! - f * pRow[j]!)
      }
    }
    pivotColOfRow[rowIdx] = col
    rowIdx++
  }
  for (let r = rowIdx; r < m; r++) {
    if (aug[r]![nVars]! !== 0) return null
  }
  const sol = new Array<number>(nVars).fill(0)
  for (let r = 0; r < rowIdx; r++) {
    const c = pivotColOfRow[r]!
    if (c >= 0) sol[c] = aug[r]![nVars]!
  }
  return sol
}

export function cleanBulk24LogicalFromErasure(
  spec: Bulk24CodeSpec,
  erasedQutrits: readonly number[],
): ErasureCleaningResult {
  const cols: number[] = []
  for (const q of erasedQutrits) {
    cols.push(q, 24 + q)
  }
  const A: number[][] = cols.map(c => spec.stabilizers.map(s => s[c]!))
  const rhsX = cols.map(c => mod3(3 - spec.xLFrame[c]!))
  const rhsZ = cols.map(c => mod3(3 - spec.zLFrame[c]!))
  const solX = solveGF3LinearSystem(A, rhsX, spec.stabilizers.length)
  const solZ = solveGF3LinearSystem(A, rhsZ, spec.stabilizers.length)
  if (solX === null || solZ === null) {
    return {
      erasedQutrits,
      recoverable: false,
      xCleaned: spec.xLFrame,
      zCleaned: spec.zLFrame,
      xResidualOnErased: -1,
      zResidualOnErased: -1,
      cleanedSympDot: 0,
    }
  }
  const applySol = (base: Uint8Array, coeffs: readonly number[]): Uint8Array => {
    const out = Uint8Array.from(base)
    for (let i = 0; i < coeffs.length; i++) {
      const c = at(coeffs, i)
      if (c === 0) continue
      const s = at(spec.stabilizers, i)
      for (let j = 0; j < 48; j++) out[j] = mod3(out[j]! + c * s[j]!)
    }
    return out
  }
  const xCleaned = applySol(spec.xLFrame, solX)
  const zCleaned = applySol(spec.zLFrame, solZ)
  let xRes = 0
  let zRes = 0
  for (const c of cols) {
    if (xCleaned[c]! !== 0) xRes++
    if (zCleaned[c]! !== 0) zRes++
  }
  return {
    erasedQutrits,
    recoverable: xRes === 0 && zRes === 0,
    xCleaned,
    zCleaned,
    xResidualOnErased: xRes,
    zResidualOnErased: zRes,
    cleanedSympDot: sympDotGF3(xCleaned, zCleaned, 24),
  }
}

// ============================================================================
// 4B. FLAT 4D HYPERCUBIC {4,3,3,4} TORIC COMPLEX (L = 2 [[96, 6, 4]]_3, L = 3 [[486, 6, 9]]_3)
//     & MINIMAL 1D-RING ADDRESSABLE SURGERY PROOF-OF-CONCEPT
// ============================================================================

export interface FourDSingleShotComplex {
  readonly latticeL: number
  readonly geometry: '{4,3,3,4} flat 4D hypercubic torus'
  readonly nVertices: number // L^4 X-meta-checks
  readonly nEdges: number // 4 L^4 X-stabilizers
  readonly nFaces: number // 6 L^4 data qutrits
  readonly nCubes: number // 4 L^4 Z-stabilizers
  readonly nCells4: number // L^4 Z-meta-checks
  readonly d1: readonly Uint8Array[] // L^4 x 4 L^4
  readonly d2: readonly Uint8Array[] // 4 L^4 x 6 L^4 (H_X)
  readonly d3T: readonly Uint8Array[] // 4 L^4 x 6 L^4 (H_Z = d3^T)
  readonly d4T: readonly Uint8Array[] // L^4 x 4 L^4 (Z-meta-checks)
  readonly d1d2Nonzeros: number
  readonly d2d3Nonzeros: number
  readonly d3d4Nonzeros: number
  readonly rankX: number
  readonly rankZ: number
  readonly logicalQutritsK: number
  readonly logicalX: readonly Uint8Array[] // 6 x 6 L^4
  readonly logicalZ: readonly Uint8Array[] // 6 x 6 L^4
}

const PAIR_DIRS: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
]
const TRI_DIRS: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [0, 1, 3],
  [0, 2, 3],
  [1, 2, 3],
]

function pairIndex(a: number, b: number): number {
  return PAIR_DIRS.findIndex(p => p[0] === a && p[1] === b)
}

function matProdNonzerosMod3(
  A: readonly Uint8Array[],
  BCols: readonly Uint8Array[],
): number {
  let nz = 0
  const nRows = A.length
  const nCols = BCols.length
  // Build sparse nonzero lists per row of A for fast exact multiplication at L = 2, 3
  const sparseA: [number, number][][] = Array.from({ length: nRows }, (_, i) => {
    const row = at(A, i)
    const entries: [number, number][] = []
    for (let k = 0; k < row.length; k++) {
      const v = row[k]!
      if (v !== 0) entries.push([k, v])
    }
    return entries
  })
  for (let i = 0; i < nRows; i++) {
    const entries = at(sparseA, i)
    for (let j = 0; j < nCols; j++) {
      const colB = at(BCols, j)
      let s = 0
      for (let e = 0; e < entries.length; e++) {
        const [k, v] = at(entries, e)
        s += v * colB[k]!
      }
      if (mod3(s) !== 0) nz++
    }
  }
  return nz
}

// Construct the flat 4D hypercubic {4,3,3,4} toric chain complex over GF(3) at side length L >= 2.
// Note: this is the flat hypercubic {4,3,3,4} 4-torus (NOT the D_4 {3,3,4,3} honeycomb).
export function build4DHypercubicComplex(L: number): FourDSingleShotComplex {
  if (!Number.isInteger(L) || L < 2) {
    throw new Error(`Invalid hypercubic side length L=${L} (must be integer >= 2)`)
  }
  const nVertices = L * L * L * L
  const nEdges = 4 * nVertices
  const nFaces = 6 * nVertices
  const nCubes = 4 * nVertices
  const nCells4 = nVertices

  const decode = (v: number): [number, number, number, number] => {
    const x0 = v % L
    const t1 = (v - x0) / L
    const x1 = t1 % L
    const t2 = (t1 - x1) / L
    const x2 = t2 % L
    const x3 = (t2 - x2) / L
    return [x0, x1, x2, x3]
  }
  const encode = (x0: number, x1: number, x2: number, x3: number): number =>
    (((x0 % L) + L) % L) +
    L * ((((x1 % L) + L) % L) + L * ((((x2 % L) + L) % L) + L * (((x3 % L) + L) % L)))
  const step = (v: number, dir: number): number => {
    const c = decode(v)
    c[dir] = (c[dir]! + 1) % L
    return encode(c[0], c[1], c[2], c[3])
  }

  const d1 = Array.from({ length: nVertices }, () => new Uint8Array(nEdges))
  for (let v = 0; v < nVertices; v++) {
    for (let dir = 0; dir < 4; dir++) {
      const e = v * 4 + dir
      at(d1, step(v, dir))[e] = mod3(at(d1, step(v, dir))[e]! + 1)
      at(d1, v)[e] = mod3(at(d1, v)[e]! + 2)
    }
  }

  const d2 = Array.from({ length: nEdges }, () => new Uint8Array(nFaces))
  for (let v = 0; v < nVertices; v++) {
    for (let p = 0; p < 6; p++) {
      const [a, b] = at(PAIR_DIRS, p)
      const f = v * 6 + p
      const addE = (vv: number, dir: number, sgn: number): void => {
        const e = vv * 4 + dir
        at(d2, e)[f] = mod3(at(d2, e)[f]! + sgn)
      }
      addE(v, a, 1)
      addE(step(v, a), b, 1)
      addE(step(v, b), a, 2)
      addE(v, b, 2)
    }
  }

  const d3T = Array.from({ length: nCubes }, () => new Uint8Array(nFaces))
  for (let v = 0; v < nVertices; v++) {
    for (let t = 0; t < 4; t++) {
      const [a, b, c] = at(TRI_DIRS, t)
      const cell = v * 4 + t
      const addF = (vv: number, p: number, sgn: number): void => {
        const f = vv * 6 + p
        at(d3T, cell)[f] = mod3(at(d3T, cell)[f]! + sgn)
      }
      addF(step(v, a), pairIndex(b, c), 1)
      addF(v, pairIndex(b, c), 2)
      addF(step(v, b), pairIndex(a, c), 2)
      addF(v, pairIndex(a, c), 1)
      addF(step(v, c), pairIndex(a, b), 1)
      addF(v, pairIndex(a, b), 2)
    }
  }

  const d4T = Array.from({ length: nCells4 }, () => new Uint8Array(nCubes))
  for (let v = 0; v < nVertices; v++) {
    const addC = (vv: number, t: number, sgn: number): void => {
      const c = vv * 4 + t
      at(d4T, v)[c] = mod3(at(d4T, v)[c]! + sgn)
    }
    addC(step(v, 0), 3, 1)
    addC(v, 3, 2)
    addC(step(v, 1), 2, 2)
    addC(v, 2, 1)
    addC(step(v, 2), 1, 1)
    addC(v, 1, 2)
    addC(step(v, 3), 0, 2)
    addC(v, 0, 1)
  }

  const d2Cols = Array.from({ length: nFaces }, (_, f) => {
    const col = new Uint8Array(nEdges)
    for (let e = 0; e < nEdges; e++) col[e] = at(d2, e)[f]!
    return col
  })
  const d3Cols = Array.from({ length: nCubes }, (_, c) => at(d3T, c))
  const d3TCols = Array.from({ length: nFaces }, (_, f) => {
    const col = new Uint8Array(nCubes)
    for (let c = 0; c < nCubes; c++) col[c] = at(d3T, c)[f]!
    return col
  })
  const d1d2Nonzeros = matProdNonzerosMod3(d1, d2Cols)
  const d2d3Nonzeros = matProdNonzerosMod3(d2, d3Cols)
  const d3d4Nonzeros = matProdNonzerosMod3(d4T, d3TCols)
  const rankX = gf3Rank(d2, nFaces)
  const rankZ = gf3Rank(d3T, nFaces)
  const logicalQutritsK = nFaces - rankX - rankZ

  // Canonical 6 symplectic-dual logical pairs (X_p, Z_p) on the 6 coordinate 2-tori (weight L^2 each)
  const logicalX: Uint8Array[] = []
  const logicalZ: Uint8Array[] = []
  for (let p = 0; p < 6; p++) {
    const [a, b] = at(PAIR_DIRS, p)
    const comp = [0, 1, 2, 3].filter(d => d !== a && d !== b)
    const c0 = at(comp, 0)
    const c1 = at(comp, 1)
    const xVec = new Uint8Array(nFaces)
    const zVec = new Uint8Array(nFaces)
    for (let da = 0; da < L; da++) {
      for (let db = 0; db < L; db++) {
        const coords: [number, number, number, number] = [0, 0, 0, 0]
        coords[a] = da
        coords[b] = db
        const v = encode(coords[0], coords[1], coords[2], coords[3])
        zVec[v * 6 + p] = 1
      }
    }
    for (let dc0 = 0; dc0 < L; dc0++) {
      for (let dc1 = 0; dc1 < L; dc1++) {
        const coords: [number, number, number, number] = [0, 0, 0, 0]
        coords[c0] = dc0
        coords[c1] = dc1
        const v = encode(coords[0], coords[1], coords[2], coords[3])
        xVec[v * 6 + p] = 1
      }
    }
    logicalX.push(xVec)
    logicalZ.push(zVec)
  }

  return {
    latticeL: L,
    geometry: '{4,3,3,4} flat 4D hypercubic torus',
    nVertices,
    nEdges,
    nFaces,
    nCubes,
    nCells4,
    d1,
    d2,
    d3T,
    d4T,
    d1d2Nonzeros,
    d2d3Nonzeros,
    d3d4Nonzeros,
    rankX,
    rankZ,
    logicalQutritsK,
    logicalX,
    logicalZ,
  }
}

export function build4DSingleShotComplexL2(): FourDSingleShotComplex {
  return build4DHypercubicComplex(2)
}

export interface AddressableSurgeryReport {
  readonly targetPair: readonly [number, number]
  readonly spectatorIndices: readonly number[]
  readonly mergeSupportWeight: number
  readonly ancillaBridgeQutrits: number
  readonly mergeCheckCount: number
  readonly maxExtendedZCheckWeight: number
  readonly measurementFaultDistance: 1
  readonly bridgeArchitecture: '1D_ring_algebraic_spectator_invariance_poc'
  readonly mergeProductMatchesXiXj: boolean
  readonly allMergeChecksCommuteWithBaseZ: boolean
  readonly allSpectatorsUntouched: boolean
  readonly targetsAnticommuteIndividually: boolean
  readonly mergedDualCommutesWithMeasure: boolean
  readonly mergedDualAnticommutesWithXi: boolean
  readonly postSurgeryLogicalCount: number
}

// Minimal algebraic 1D-ring spectator-invariance proof-of-concept for measuring X_i + X_j
// on a multi-logical 4D hypercubic {4,3,3,4} block without disturbing spectators k not in {i, j}.
// Explicit scope caveat: this 1D cyclic ancilla ring has O(w) extended Z-check weights on the
// bridge and single-round measurement distance d_meas = 1 (it is NOT an asymptotically LDPC
// 2D homological surgery bridge).
export function runAddressableHyperbolicSurgery(
  complex: FourDSingleShotComplex,
  targetI: number,
  targetJ: number,
): AddressableSurgeryReport {
  if (targetI === targetJ || targetI < 0 || targetJ < 0 || targetI >= 6 || targetJ >= 6) {
    throw new Error(`Invalid surgery pair (${targetI}, ${targetJ})`)
  }
  const nData = complex.nFaces
  const xI = at(complex.logicalX, targetI)
  const xJ = at(complex.logicalX, targetJ)
  const zI = at(complex.logicalZ, targetI)
  const zJ = at(complex.logicalZ, targetJ)

  const mVec = new Uint8Array(nData)
  const support: { readonly q: number; readonly coeff: number }[] = []
  for (let q = 0; q < nData; q++) {
    const v = mod3(xI[q]! + xJ[q]!)
    mVec[q] = v
    if (v !== 0) support.push({ q, coeff: v })
  }

  const w = support.length
  const totalQ = nData + w
  const mergeChecksX: Uint8Array[] = []
  for (let r = 0; r < w; r++) {
    const row = new Uint8Array(totalQ)
    const item = at(support, r)
    row[item.q] = item.coeff
    row[nData + r] = 1
    row[nData + ((r + 1) % w)] = 2
    mergeChecksX.push(row)
  }

  const extendZToAncillas = (zBase: Uint8Array): Uint8Array | null => {
    let dot = 0
    for (const item of support) dot = mod3(dot + item.coeff * zBase[item.q]!)
    if (dot !== 0) return null
    const ext = new Uint8Array(totalQ)
    for (let q = 0; q < nData; q++) ext[q] = zBase[q]!
    let acc = 0
    ext[nData] = 0
    for (let r = 0; r < w - 1; r++) {
      const item = at(support, r)
      acc = mod3(acc + item.coeff * zBase[item.q]!)
      ext[nData + r + 1] = acc
    }
    return ext
  }

  const dotVec3 = (a: Uint8Array, b: Uint8Array): number => {
    let s = 0
    for (let q = 0; q < a.length; q++) s += a[q]! * b[q]!
    return mod3(s)
  }

  const sumM = new Uint8Array(totalQ)
  for (const mc of mergeChecksX) {
    for (let q = 0; q < totalQ; q++) sumM[q] = mod3(sumM[q]! + mc[q]!)
  }
  let mergeProductMatchesXiXj = true
  for (let q = 0; q < nData; q++) {
    if (sumM[q] !== mVec[q]) mergeProductMatchesXiXj = false
  }
  for (let q = nData; q < totalQ; q++) {
    if (sumM[q] !== 0) mergeProductMatchesXiXj = false
  }

  let allMergeChecksCommuteWithBaseZ = true
  let maxExtendedZCheckWeight = 0
  for (const zs of complex.d3T) {
    const extZ = extendZToAncillas(zs)
    if (extZ === null) {
      allMergeChecksCommuteWithBaseZ = false
      break
    }
    let wt = 0
    for (let q = 0; q < totalQ; q++) if (extZ[q] !== 0) wt++
    if (wt > maxExtendedZCheckWeight) maxExtendedZCheckWeight = wt
    for (const mc of mergeChecksX) {
      if (dotVec3(mc, extZ) !== 0) allMergeChecksCommuteWithBaseZ = false
    }
  }

  const spectatorIndices = [0, 1, 2, 3, 4, 5].filter(k => k !== targetI && k !== targetJ)
  let allSpectatorsUntouched = true
  for (const k of spectatorIndices) {
    const xk = at(complex.logicalX, k)
    const zk = at(complex.logicalZ, k)
    if (dotVec3(mVec, zk) !== 0) allSpectatorsUntouched = false
    const extZk = extendZToAncillas(zk)
    if (extZk === null) {
      allSpectatorsUntouched = false
    } else {
      for (const mc of mergeChecksX) {
        if (dotVec3(mc, extZk) !== 0) allSpectatorsUntouched = false
      }
      let canonical = 0
      for (let q = 0; q < nData; q++) canonical = mod3(canonical + xk[q]! * extZk[q]!)
      if (canonical !== 1) allSpectatorsUntouched = false
    }
  }

  const targetsAnticommuteIndividually = dotVec3(mVec, zI) === 1 && dotVec3(mVec, zJ) === 1
  const zMerged = new Uint8Array(nData)
  for (let q = 0; q < nData; q++) zMerged[q] = mod3(zI[q]! + 2 * zJ[q]!)
  const extZMerged = extendZToAncillas(zMerged)
  let mergedDualCommutesWithMeasure = dotVec3(mVec, zMerged) === 0 && extZMerged !== null
  if (extZMerged !== null) {
    for (const mc of mergeChecksX) {
      if (dotVec3(mc, extZMerged) !== 0) mergedDualCommutesWithMeasure = false
    }
  }
  const mergedDualAnticommutesWithXi = dotVec3(xI, zMerged) === 1

  return {
    targetPair: [targetI, targetJ],
    spectatorIndices,
    mergeSupportWeight: w,
    ancillaBridgeQutrits: w,
    mergeCheckCount: mergeChecksX.length,
    maxExtendedZCheckWeight,
    measurementFaultDistance: 1,
    bridgeArchitecture: '1D_ring_algebraic_spectator_invariance_poc',
    mergeProductMatchesXiXj,
    allMergeChecksCommuteWithBaseZ,
    allSpectatorsUntouched,
    targetsAnticommuteIndividually,
    mergedDualCommutesWithMeasure,
    mergedDualAnticommutesWithXi,
    postSurgeryLogicalCount: complex.logicalQutritsK - 1,
  }
}

// Verify exact single-edge syndrome measurement fault detection and unique repair via d_1 on a
// 4D hypercubic {4,3,3,4} complex. At L >= 3, every edge connects two distinct vertices with no
// parallel twin edge, yielding hits.length === 1 (100% genuinely unique repair). At L = 2, each
// vertex pair along a coordinate axis is joined by 2 parallel twin edges (hits.length === 2).
export function verify4DSingleShotMetaRepair(complex: FourDSingleShotComplex): {
  readonly latticeL: number
  readonly testedFaults: number
  readonly detectedFaults: number
  readonly uniquelyRepairedFaults: number
  readonly twinAmbiguousFaults: number
  readonly maxAmbiguity: number
} {
  let detected = 0
  let uniquelyRepaired = 0
  let twinAmbiguous = 0
  let maxAmbiguity = 0

  // Precompute nonzero vertex endpoints of each edge from d_1 for O(nEdges) lookup
  const edgeEndpoints: [number, number][][] = Array.from({ length: complex.nEdges }, () => [])
  for (let v = 0; v < complex.nVertices; v++) {
    const row = at(complex.d1, v)
    for (let e = 0; e < complex.nEdges; e++) {
      const sgn = row[e]!
      if (sgn !== 0) at(edgeEndpoints, e).push([v, sgn])
    }
  }

  const sigOf = (edgeIdx: number, val: 1 | 2): string => {
    const eps = at(edgeEndpoints, edgeIdx)
    const parts: string[] = []
    for (const [v, sgn] of eps) {
      const m = mod3(sgn * val)
      if (m !== 0) parts.push(`${v}:${m}`)
    }
    return parts.join(',')
  }

  const sigMap = new Map<string, { readonly edge: number; readonly val: 1 | 2 }[]>()
  for (let e = 0; e < complex.nEdges; e++) {
    for (const val of [1, 2] as const) {
      const s = sigOf(e, val)
      const list = sigMap.get(s) ?? []
      list.push({ edge: e, val })
      sigMap.set(s, list)
    }
  }

  for (let e = 0; e < complex.nEdges; e++) {
    for (const val of [1, 2] as const) {
      const s = sigOf(e, val)
      if (s.length > 0) detected++
      const hits = sigMap.get(s) ?? []
      if (hits.length > maxAmbiguity) maxAmbiguity = hits.length
      if (hits.length === 1 && hits[0]!.edge === e && hits[0]!.val === val) {
        uniquelyRepaired++
      } else if (hits.length === 2 && hits.some(h => h.edge === e && h.val === val)) {
        twinAmbiguous++
      }
    }
  }

  return {
    latticeL: complex.latticeL,
    testedFaults: 2 * complex.nEdges,
    detectedFaults: detected,
    uniquelyRepairedFaults: uniquelyRepaired,
    twinAmbiguousFaults: twinAmbiguous,
    maxAmbiguity,
  }
}

// ============================================================================
// 5. RUNNABLE OPENQASM 3.0 (2-QUBIT-PER-QUTRIT BINARY BACKENDS) &
//    NEUTRAL-ATOM 2D TWEEZER AOD SHUTTLING COMPILER (NATIVE 1-ATOM QUTRIT RYDBERG)
// ============================================================================

export interface CheckInteraction {
  readonly checkIndex: number
  readonly dataQutrit: number
  readonly ancillaQutrit: number
  readonly pauliX: 0 | 1 | 2
  readonly pauliZ: 0 | 1 | 2
}

export interface AtomCoord {
  readonly atomId: number
  readonly role: 'data' | 'ancilla'
  readonly x: number
  readonly y: number
}

export type TweezerMovePhase =
  | 'pickup_vertical'
  | 'shift_horizontal'
  | 'drop_vertical'
  | 'rydberg_pulse'
  | 'lift_vertical'
  | 'return_horizontal'
  | 'park_vertical'

export interface TweezerEntanglingOp {
  readonly dataAtomId: number
  readonly ancillaAtomId: number
  readonly gateOp: 'cz3' | 'sum3'
}

export interface AodMoveStep {
  readonly stepIndex: number
  readonly phase: TweezerMovePhase
  readonly activeMoves: readonly {
    readonly atomId: number
    readonly fromX: number
    readonly fromY: number
    readonly toX: number
    readonly toY: number
  }[]
  readonly entanglingPairs: readonly (readonly [number, number])[] // [dataAtomId, ancillaAtomId]
  readonly entanglingOps?: readonly TweezerEntanglingOp[]
}

export interface TweezerSchedule {
  readonly workloadName: string
  readonly hardwareTarget: 'native_single_atom_qutrit_rydberg_aod'
  readonly nDataQutrits: number
  readonly nAncillaQutrits: number
  readonly initialLayout: readonly AtomCoord[]
  readonly steps: readonly AodMoveStep[]
  readonly totalRydbergLayers: number
  readonly totalInteractionsScheduled: number
}

export interface TweezerAuditReport {
  readonly passed: boolean
  readonly rowCrossings: number
  readonly colCrossings: number
  readonly destinationCollisions: number
  readonly stationaryClearanceViolations: number
  readonly nonAxisAlignedMoves: number
  readonly missingInteractions: number
  readonly totalStepsAudited: number
  readonly errors: readonly string[]
}

// Strictly crossing-free neutral-atom 2D AOD shuttling compiler targeting native single-atom
// 3-level qutrit Rydberg arrays (1 atom per qutrit; contrast OpenQASM 3.0 below which targets
// binary qubit hardware via 2-qubit-per-qutrit encoding).
//
// Layout:
//   - Data qutrit atoms on SLM row y = 0 at x = 2 * d
//   - Rydberg blockade dimer interaction sites at y = 1, x = 2 * d
//   - Empty horizontal AOD transit lane at y = 2 (cleared of all stationary atoms)
//   - Stationary ancilla SLM storage row at y = 4 at x = 2 * a
//
// Preserves exact primitive 2-qutrit gate multiplicity (never deduplicating pauliX = 2,
// pauliZ = 2, or mixed X+Z checks) and emits explicit 3-phase vertical-pickup, horizontal-shift,
// vertical-drop shuttles guaranteeing physical clearance from stationary ancillas.
export function compileCrossingFreeTweezerSchedule(
  workloadName: string,
  nDataQutrits: number,
  nAncillaQutrits: number,
  interactions: readonly CheckInteraction[],
): TweezerSchedule {
  const initialLayout: AtomCoord[] = []
  for (let d = 0; d < nDataQutrits; d++) {
    initialLayout.push({ atomId: d, role: 'data', x: 2 * d, y: 0 })
  }
  for (let a = 0; a < nAncillaQutrits; a++) {
    initialLayout.push({ atomId: nDataQutrits + a, role: 'ancilla', x: 2 * a, y: 4 })
  }

  // Expand every CheckInteraction into exact primitive 2-qutrit ops (preserving multiplicity!)
  const pending: { readonly data: number; readonly ancilla: number; readonly gateOp: 'cz3' | 'sum3' }[] = []
  for (const inter of interactions) {
    for (let rep = 0; rep < inter.pauliZ; rep++) {
      pending.push({ data: inter.dataQutrit, ancilla: inter.ancillaQutrit, gateOp: 'cz3' })
    }
    for (let rep = 0; rep < inter.pauliX; rep++) {
      pending.push({ data: inter.dataQutrit, ancilla: inter.ancillaQutrit, gateOp: 'sum3' })
    }
  }
  // Sort deterministically by (ancilla ASC, data ASC, gateOp ASC: 'cz3' before 'sum3')
  pending.sort(
    (u, v) =>
      u.ancilla - v.ancilla ||
      u.data - v.data ||
      (u.gateOp === v.gateOp ? 0 : u.gateOp === 'cz3' ? -1 : 1),
  )

  const remaining = new Array<boolean>(pending.length).fill(true)
  let remainingCount = pending.length
  const steps: AodMoveStep[] = []
  let rydbergLayers = 0
  let scheduledCount = 0

  while (remainingCount > 0) {
    // Greedy strictly-increasing monotone matching in BOTH ancilla index AND data index,
    // ensuring every selected pair satisfies a_0 < a_1 < ... and d_0 < d_1 < ... so horizontal
    // AOD transport in empty transit lane y = 2 preserves strict x-ordering with zero crossings.
    const batch: { readonly data: number; readonly ancilla: number; readonly gateOp: 'cz3' | 'sum3' }[] = []
    let lastAnc = -1
    let lastData = -1

    for (let i = 0; i < pending.length; i++) {
      if (!remaining[i]) continue
      const item = at(pending, i)
      if (item.ancilla > lastAnc && item.data > lastData) {
        remaining[i] = false
        remainingCount--
        lastAnc = item.ancilla
        lastData = item.data
        batch.push(item)
      }
    }

    const pickupMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.ancilla,
      fromY: 4,
      toX: 2 * b.ancilla,
      toY: 2,
    }))
    const shiftMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.ancilla,
      fromY: 2,
      toX: 2 * b.data,
      toY: 2,
    }))
    const dropMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.data,
      fromY: 2,
      toX: 2 * b.data,
      toY: 1,
    }))
    const entanglingPairs: [number, number][] = batch.map(b => [b.data, nDataQutrits + b.ancilla])
    const entanglingOps: TweezerEntanglingOp[] = batch.map(b => ({
      dataAtomId: b.data,
      ancillaAtomId: nDataQutrits + b.ancilla,
      gateOp: b.gateOp,
    }))
    const liftMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.data,
      fromY: 1,
      toX: 2 * b.data,
      toY: 2,
    }))
    const returnMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.data,
      fromY: 2,
      toX: 2 * b.ancilla,
      toY: 2,
    }))
    const parkMoves = batch.map(b => ({
      atomId: nDataQutrits + b.ancilla,
      fromX: 2 * b.ancilla,
      fromY: 2,
      toX: 2 * b.ancilla,
      toY: 4,
    }))

    steps.push({ stepIndex: steps.length, phase: 'pickup_vertical', activeMoves: pickupMoves, entanglingPairs: [] })
    steps.push({ stepIndex: steps.length, phase: 'shift_horizontal', activeMoves: shiftMoves, entanglingPairs: [] })
    steps.push({ stepIndex: steps.length, phase: 'drop_vertical', activeMoves: dropMoves, entanglingPairs: [] })
    steps.push({
      stepIndex: steps.length,
      phase: 'rydberg_pulse',
      activeMoves: [],
      entanglingPairs,
      entanglingOps,
    })
    steps.push({ stepIndex: steps.length, phase: 'lift_vertical', activeMoves: liftMoves, entanglingPairs: [] })
    steps.push({ stepIndex: steps.length, phase: 'return_horizontal', activeMoves: returnMoves, entanglingPairs: [] })
    steps.push({ stepIndex: steps.length, phase: 'park_vertical', activeMoves: parkMoves, entanglingPairs: [] })

    rydbergLayers++
    scheduledCount += batch.length
  }

  return {
    workloadName,
    hardwareTarget: 'native_single_atom_qutrit_rydberg_aod',
    nDataQutrits,
    nAncillaQutrits,
    initialLayout,
    steps,
    totalRydbergLayers: rydbergLayers,
    totalInteractionsScheduled: scheduledCount,
  }
}

// Fail-closed neutral-atom AOD crossing, clearance, collision, and exact-multiplicity auditor.
export function auditTweezerSchedule(
  schedule: TweezerSchedule,
  requiredInteractions: readonly CheckInteraction[],
): TweezerAuditReport {
  const errors: string[] = []
  let rowCrossings = 0
  let colCrossings = 0
  let destinationCollisions = 0
  let stationaryClearanceViolations = 0
  let nonAxisAlignedMoves = 0

  const pos = new Map<number, { x: number; y: number }>()
  for (const a of schedule.initialLayout) {
    pos.set(a.atomId, { x: a.x, y: a.y })
  }

  const coveredCounts = new Map<string, number>()

  for (const st of schedule.steps) {
    const moves = st.activeMoves
    const movingIds = new Set<number>(moves.map(m => m.atomId))

    for (let i = 0; i < moves.length; i++) {
      const mi = at(moves, i)
      const cur = pos.get(mi.atomId)
      if (cur === undefined || cur.x !== mi.fromX || cur.y !== mi.fromY) {
        errors.push(`Step ${st.stepIndex}: atom ${mi.atomId} source coord mismatch`)
      }
      // Every AOD move must be strictly axis-aligned (vertical pickup/drop or horizontal transit)
      if (mi.fromX !== mi.toX && mi.fromY !== mi.toY) {
        nonAxisAlignedMoves++
        errors.push(`Step ${st.stepIndex}: non-axis-aligned diagonal move on atom ${mi.atomId}`)
      }
      // Stationary-row clearance: horizontal transit row must contain ZERO stationary atoms
      if (mi.fromY === mi.toY && mi.fromX !== mi.toX) {
        for (const [otherId, op] of pos) {
          if (!movingIds.has(otherId) && op.y === mi.fromY) {
            stationaryClearanceViolations++
            errors.push(
              `Step ${st.stepIndex}: horizontal transit on y=${mi.fromY} collides with stationary atom ${otherId}`,
            )
          }
        }
      }
      for (let j = i + 1; j < moves.length; j++) {
        const mj = at(moves, j)
        if (
          (mi.fromX < mj.fromX && !(mi.toX < mj.toX)) ||
          (mi.fromX > mj.fromX && !(mi.toX > mj.toX)) ||
          (mi.fromX === mj.fromX && mi.toX !== mj.toX)
        ) {
          colCrossings++
          errors.push(`Step ${st.stepIndex}: AOD column crossing between atoms ${mi.atomId} and ${mj.atomId}`)
        }
        if (
          (mi.fromY < mj.fromY && !(mi.toY < mj.toY)) ||
          (mi.fromY > mj.fromY && !(mi.toY > mj.toY)) ||
          (mi.fromY === mj.fromY && mi.toY !== mj.toY)
        ) {
          rowCrossings++
          errors.push(`Step ${st.stepIndex}: AOD row crossing between atoms ${mi.atomId} and ${mj.atomId}`)
        }
      }
    }

    for (const m of moves) {
      pos.set(m.atomId, { x: m.toX, y: m.toY })
    }
    const occ = new Set<string>()
    for (const [id, p] of pos) {
      const k = `${p.x},${p.y}`
      if (occ.has(k)) {
        destinationCollisions++
        errors.push(`Step ${st.stepIndex}: coordinate collision at (${k}) involving atom ${id}`)
      }
      occ.add(k)
    }

    if (st.entanglingOps !== undefined && st.entanglingOps.length > 0) {
      for (const op of st.entanglingOps) {
        const dp = pos.get(op.dataAtomId)
        const ap = pos.get(op.ancillaAtomId)
        if (dp === undefined || ap === undefined) {
          errors.push(`Step ${st.stepIndex}: missing atom in entangling op (${op.dataAtomId}, ${op.ancillaAtomId})`)
        } else {
          const dist = Math.abs(dp.x - ap.x) + Math.abs(dp.y - ap.y)
          if (dist !== 1) {
            errors.push(`Step ${st.stepIndex}: entangling pair (${op.dataAtomId}, ${op.ancillaAtomId}) distance ${dist} != 1`)
          }
          const key = `${op.dataAtomId}:${op.ancillaAtomId - schedule.nDataQutrits}:${op.gateOp}`
          coveredCounts.set(key, (coveredCounts.get(key) ?? 0) + 1)
        }
      }
    } else {
      for (const [dAtom, aAtom] of st.entanglingPairs) {
        const dp = pos.get(dAtom)
        const ap = pos.get(aAtom)
        if (dp === undefined || ap === undefined) {
          errors.push(`Step ${st.stepIndex}: missing atom in entangling pair (${dAtom}, ${aAtom})`)
        } else {
          const dist = Math.abs(dp.x - ap.x) + Math.abs(dp.y - ap.y)
          if (dist !== 1) {
            errors.push(`Step ${st.stepIndex}: entangling pair (${dAtom}, ${aAtom}) distance ${dist} != 1`)
          }
        }
      }
    }
  }

  // Verify exact primitive gate multiplicity (no dropped pauliX = 2, pauliZ = 2, or mixed X+Z ops!)
  const reqCounts = new Map<string, number>()
  for (const inter of requiredInteractions) {
    if (inter.pauliZ > 0) {
      const k = `${inter.dataQutrit}:${inter.ancillaQutrit}:cz3`
      reqCounts.set(k, (reqCounts.get(k) ?? 0) + inter.pauliZ)
    }
    if (inter.pauliX > 0) {
      const k = `${inter.dataQutrit}:${inter.ancillaQutrit}:sum3`
      reqCounts.set(k, (reqCounts.get(k) ?? 0) + inter.pauliX)
    }
  }
  let missingInteractions = 0
  for (const [rk, need] of reqCounts) {
    const got = coveredCounts.get(rk) ?? 0
    if (got < need) {
      missingInteractions += need - got
      errors.push(`Uncovered check op ${rk}: scheduled ${got} < required ${need}`)
    }
  }

  return {
    passed:
      errors.length === 0 &&
      rowCrossings === 0 &&
      colCrossings === 0 &&
      destinationCollisions === 0 &&
      stationaryClearanceViolations === 0 &&
      nonAxisAlignedMoves === 0 &&
      missingInteractions === 0,
    rowCrossings,
    colCrossings,
    destinationCollisions,
    stationaryClearanceViolations,
    nonAxisAlignedMoves,
    missingInteractions,
    totalStepsAudited: schedule.steps.length,
    errors,
  }
}

// ============================================================================
// 5B. OPENQASM 3.0 EMITTER & STRICT OFFICIAL stdgates.inc GRAMMAR AUDITOR
// ============================================================================

interface GateSig {
  readonly params: number
  readonly qubits: number
}

const OFFICIAL_OPENQASM3_STDGATES: ReadonlyMap<string, GateSig> = new Map([
  ['id', { params: 0, qubits: 1 }],
  ['x', { params: 0, qubits: 1 }],
  ['y', { params: 0, qubits: 1 }],
  ['z', { params: 0, qubits: 1 }],
  ['h', { params: 0, qubits: 1 }],
  ['s', { params: 0, qubits: 1 }],
  ['sdg', { params: 0, qubits: 1 }],
  ['t', { params: 0, qubits: 1 }],
  ['tdg', { params: 0, qubits: 1 }],
  ['sx', { params: 0, qubits: 1 }],
  ['p', { params: 1, qubits: 1 }],
  ['rx', { params: 1, qubits: 1 }],
  ['ry', { params: 1, qubits: 1 }],
  ['rz', { params: 1, qubits: 1 }],
  ['U', { params: 3, qubits: 1 }],
  ['cx', { params: 0, qubits: 2 }],
  ['cy', { params: 0, qubits: 2 }],
  ['cz', { params: 0, qubits: 2 }],
  ['ch', { params: 0, qubits: 2 }],
  ['swap', { params: 0, qubits: 2 }],
  ['cp', { params: 1, qubits: 2 }],
  ['crx', { params: 1, qubits: 2 }],
  ['cry', { params: 1, qubits: 2 }],
  ['crz', { params: 1, qubits: 2 }],
  ['cu', { params: 4, qubits: 2 }],
  ['ccx', { params: 0, qubits: 3 }],
  ['cswap', { params: 0, qubits: 3 }],
])

export interface OpenQasm3AuditReport {
  readonly valid: boolean
  readonly qubitCount: number
  readonly measuredBitCount: number
  readonly instructionCount: number
  readonly declaredCustomGates: readonly string[]
  readonly maxQubitIndex: number
  readonly measuredDataQubits: number
  readonly errors: readonly string[]
}

export function auditOpenQasm3Program(
  qasm3: string,
  expectedQubits: number,
  expectedMeasuredBits?: number,
  minMeasuredQubit = 0,
): OpenQasm3AuditReport {
  const lines = qasm3.split(/\r?\n/)
  const errors: string[] = []
  let hasHeader = false
  let hasInclude = false
  let hasQubitDecl = false
  let hasBitDecl = false
  let measuredBitCount = 0
  let measuredDataQubits = 0
  let instructionCount = 0
  let maxQubitIndex = -1

  const targetBits = expectedMeasuredBits ?? expectedQubits
  const measuredBitsSeen = new Set<number>()
  const measuredQubitsSeen = new Set<number>()

  const customGates = new Map<string, GateSig>()
  const declaredCustomGates: string[] = []
  let inGateBody = false
  let gateParams = new Set<string>()
  let gateQubits = new Set<string>()

  const gateDeclRe = /^gate\s+([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+([^{]+)\{$/
  const gateCallRe = /^([A-Za-z_][A-Za-z0-9_]*)(?:\(([^)]*)\))?\s+([^;]+);$/
  const qubitArgRe = /^q\[(\d+)\]$/
  const measureSingleRe = /^c\[(\d+)\]\s*=\s*measure\s+q\[(\d+)\];$/

  const lookupSig = (name: string): GateSig | undefined =>
    OFFICIAL_OPENQASM3_STDGATES.get(name) ?? customGates.get(name)

  for (let i = 0; i < lines.length; i++) {
    const raw = at(lines, i).trim()
    if (raw.length === 0 || raw.startsWith('//')) continue
    const lineNo = i + 1

    if (inGateBody) {
      if (raw === '}') {
        inGateBody = false
        gateParams = new Set<string>()
        gateQubits = new Set<string>()
        continue
      }
      const m = gateCallRe.exec(raw)
      if (!m) {
        errors.push(`Line ${lineNo}: invalid gate-body statement: ${raw}`)
        continue
      }
      const gName = m[1]!
      const pList = m[2] !== undefined && m[2].trim().length > 0 ? m[2].split(',').map(s => s.trim()) : []
      const qList = m[3]!.split(',').map(s => s.trim())
      const sig = lookupSig(gName)
      if (!sig) {
        errors.push(`Line ${lineNo}: undeclared gate "${gName}" in gate body`)
        continue
      }
      if (pList.length !== sig.params || qList.length !== sig.qubits) {
        errors.push(`Line ${lineNo}: arity mismatch for "${gName}" in gate body`)
      }
      const usedQ = new Set<string>()
      for (const qa of qList) {
        if (!gateQubits.has(qa)) errors.push(`Line ${lineNo}: unknown qubit formal "${qa}"`)
        if (usedQ.has(qa)) errors.push(`Line ${lineNo}: duplicate qubit arg "${qa}"`)
        usedQ.add(qa)
      }
      for (const pa of pList) {
        const clean = pa.replace(/^-/, '')
        if (!gateParams.has(clean) && !Number.isFinite(Number(pa))) {
          errors.push(`Line ${lineNo}: invalid parameter "${pa}" in gate body`)
        }
      }
      continue
    }

    if (raw === 'OPENQASM 3.0;') {
      hasHeader = true
      continue
    }
    if (raw === 'include "stdgates.inc";') {
      hasInclude = true
      continue
    }
    if (raw === `qubit[${expectedQubits}] q;`) {
      hasQubitDecl = true
      continue
    }
    if (raw === `bit[${targetBits}] c;`) {
      hasBitDecl = true
      continue
    }
    if (raw === 'c = measure q;') {
      if (minMeasuredQubit > 0 || targetBits !== expectedQubits) {
        errors.push(`Line ${lineNo}: whole-register "c = measure q;" destroys data qubits`)
        measuredDataQubits += minMeasuredQubit
      } else {
        for (let b = 0; b < expectedQubits; b++) {
          measuredBitsSeen.add(b)
          measuredQubitsSeen.add(b)
        }
        measuredBitCount = expectedQubits
      }
      continue
    }
    const mm = measureSingleRe.exec(raw)
    if (mm) {
      const bitIdx = Number(mm[1]!)
      const qIdx = Number(mm[2]!)
      if (bitIdx < 0 || bitIdx >= targetBits) {
        errors.push(`Line ${lineNo}: classical bit c[${bitIdx}] out of bounds [0, ${targetBits - 1}]`)
      }
      if (qIdx < 0 || qIdx >= expectedQubits) {
        errors.push(`Line ${lineNo}: measured qubit q[${qIdx}] out of bounds [0, ${expectedQubits - 1}]`)
      }
      if (qIdx < minMeasuredQubit) {
        measuredDataQubits++
        errors.push(`Line ${lineNo}: measuring data qubit q[${qIdx}] < ancilla start ${minMeasuredQubit}`)
      }
      if (measuredBitsSeen.has(bitIdx)) {
        errors.push(`Line ${lineNo}: duplicate measurement into c[${bitIdx}]`)
      }
      if (measuredQubitsSeen.has(qIdx)) {
        errors.push(`Line ${lineNo}: duplicate measurement of q[${qIdx}]`)
      }
      measuredBitsSeen.add(bitIdx)
      measuredQubitsSeen.add(qIdx)
      if (qIdx > maxQubitIndex) maxQubitIndex = qIdx
      measuredBitCount++
      continue
    }

    const gd = gateDeclRe.exec(raw)
    if (gd) {
      const gName = gd[1]!
      const pList = gd[2] !== undefined && gd[2].trim().length > 0 ? gd[2].split(',').map(s => s.trim()) : []
      const qList = gd[3]!.split(',').map(s => s.trim()).filter(s => s.length > 0)
      customGates.set(gName, { params: pList.length, qubits: qList.length })
      declaredCustomGates.push(gName)
      gateParams = new Set(pList)
      gateQubits = new Set(qList)
      inGateBody = true
      continue
    }

    const gc = gateCallRe.exec(raw)
    if (!gc) {
      errors.push(`Line ${lineNo}: unrecognized statement: ${raw}`)
      continue
    }
    const gName = gc[1]!
    const pList = gc[2] !== undefined && gc[2].trim().length > 0 ? gc[2].split(',').map(s => s.trim()) : []
    const qList = gc[3]!.split(',').map(s => s.trim())
    const sig = lookupSig(gName)
    if (!sig) {
      errors.push(`Line ${lineNo}: undeclared gate "${gName}"`)
      continue
    }
    if (pList.length !== sig.params) {
      errors.push(`Line ${lineNo}: gate "${gName}" expects ${sig.params} params, got ${pList.length}`)
    }
    if (qList.length !== sig.qubits) {
      errors.push(`Line ${lineNo}: gate "${gName}" expects ${sig.qubits} qubits, got ${qList.length}`)
    }
    for (const pa of pList) {
      if (!Number.isFinite(Number(pa))) {
        errors.push(`Line ${lineNo}: non-numeric angle "${pa}"`)
      }
    }
    const usedQ = new Set<number>()
    for (const qa of qList) {
      const qm = qubitArgRe.exec(qa)
      if (!qm) {
        errors.push(`Line ${lineNo}: malformed qubit arg "${qa}"`)
        continue
      }
      const qIdx = Number(qm[1]!)
      if (qIdx < 0 || qIdx >= expectedQubits) {
        errors.push(`Line ${lineNo}: qubit index q[${qIdx}] out of bounds [0, ${expectedQubits - 1}]`)
      }
      if (usedQ.has(qIdx)) {
        errors.push(`Line ${lineNo}: duplicate qubit arg q[${qIdx}] in "${raw}"`)
      }
      usedQ.add(qIdx)
      if (qIdx > maxQubitIndex) maxQubitIndex = qIdx
    }
    instructionCount++
  }

  if (!hasHeader) errors.push('Missing OPENQASM 3.0; header')
  if (!hasInclude) errors.push('Missing include "stdgates.inc";')
  if (!hasQubitDecl) errors.push(`Missing qubit[${expectedQubits}] q; declaration`)
  if (!hasBitDecl) errors.push(`Missing bit[${targetBits}] c; declaration`)
  if (measuredBitsSeen.size !== targetBits) {
    errors.push(`Expected ${targetBits} measured ancilla bits, found ${measuredBitsSeen.size}`)
  }
  if (inGateBody) errors.push('Unclosed gate declaration body')

  return {
    valid: errors.length === 0,
    qubitCount: expectedQubits,
    measuredBitCount,
    instructionCount,
    declaredCustomGates,
    maxQubitIndex,
    measuredDataQubits,
    errors,
  }
}

function fmtRad(x: number): string {
  return Number(x.toFixed(12)).toString()
}

// Shared custom OpenQASM 3.0 gate declarations compiling native qutrit primitives onto
// 2 binary qubits per qutrit (|0>_3=|00>, |1>_3=|01>, |2>_3=|10>, |11>=leakage):
//   - prep_plus3(q0, q1): prepares |+>_3 = (|00> + |01> + |10>)/sqrt(3) from |00>
//   - t3_diag(q0, q1): exact diag(1, zeta_9, zeta_9^8, 1) fixing |11> identically (zero leakage coupling)
//   - s3_qutrit(q0, q1): exact diag(1, 1, omega, 1) non-CSS quadratic phase compensation on |2> (fixes |11>)
//   - s3_dag_qutrit(q0, q1): exact diag(1, 1, omega^2, 1) non-CSS quadratic phase compensation on |2> (fixes |11>)
//   - h3_dag(q0, q1): exact inverse qutrit Fourier gate H_3^dagger on {|00>, |01>, |10>} fixing |11> identically
//   - cz3_qutrit(a0, a1, b0, b1): exact omega^{a*b} controlled-Z_3
//   - sum3_qutrit(a0, a1, b0, b1): exact |a, b> -> |a, (b + a) mod 3>
export function qutritCustomGateDecls(): readonly string[] {
  const prepAng = fmtRad(2 * Math.acos(Math.sqrt(2 / 3)))
  const pi2 = fmtRad(PI / 2)
  const negPi2 = fmtRad(-PI / 2)
  const pi4 = fmtRad(PI / 4)
  const negPi4 = fmtRad(-PI / 4)
  const p2pi9 = fmtRad(TWO_PI / 9)
  const neg2pi9 = fmtRad(-TWO_PI / 9)
  const p2pi3 = fmtRad(TWO_PI / 3)
  const p4pi3 = fmtRad((4 * PI) / 3)
  return [
    'gate prep_plus3 q0, q1 {',
    `  ry(${prepAng}) q0;`,
    '  x q0;',
    `  ry(${pi4}) q1;`,
    '  cx q0, q1;',
    `  ry(${negPi4}) q1;`,
    '  cx q0, q1;',
    '  x q0;',
    '}',
    // Exact T_3 = diag(1, e^{i 2pi/9}, e^{-i 2pi/9}, 1) on {|00>, |01>, |10>, |11>}:
    // ZERO CNOTs needed for exact T_3 in binary qutrit encoding.
    'gate t3_diag q0, q1 {',
    `  rz(${neg2pi9}) q0;`,
    `  rz(${p2pi9}) q1;`,
    '}',
    // Non-CSS ancilla quadratic phase compensation gates fixing |00>, |01>, |11> identically:
    //   s3_qutrit     = diag(1, 1, omega, 1)   for sum_q p_{x,q} p_{z,q} == 1 (mod 3)
    //   s3_dag_qutrit = diag(1, 1, omega^2, 1) for sum_q p_{x,q} p_{z,q} == 2 (mod 3)
    'gate s3_qutrit q0, q1 {',
    '  x q1;',
    `  cp(${p2pi3}) q0, q1;`,
    '  x q1;',
    '}',
    'gate s3_dag_qutrit q0, q1 {',
    '  x q1;',
    `  cp(${p4pi3}) q0, q1;`,
    '  x q1;',
    '}',
    // Exact 2-qubit-encoded inverse qutrit Fourier gate H_3^dagger on {|00>, |01>, |10>} fixing |11>:
    //   H_3^dagger = R_02^dag * R_01^dag * (1 (+) (diag(1,-i) * H * diag(omega^2, omega)))
    // Maps (|0> + omega^s |1> + omega^{2s} |2>)/sqrt(3) -> |s> with probability 1 for all s in {0,1,2}.
    'gate h3_dag q0, q1 {',
    '  cx q0, q1;',
    `  p(${p4pi3}) q1;`,
    `  cp(${p4pi3}) q1, q0;`,
    '  ch q1, q0;',
    `  cp(${negPi2}) q1, q0;`,
    '  cx q0, q1;',
    '  x q0;',
    `  cry(${prepAng}) q0, q1;`,
    '  x q0;',
    '  x q1;',
    `  cry(${pi2}) q1, q0;`,
    '  x q1;',
    '}',
    'gate cz3_qutrit a0, a1, b0, b1 {',
    `  cp(${p2pi3}) a1, b1;`,
    `  cp(${p4pi3}) a1, b0;`,
    `  cp(${p4pi3}) a0, b1;`,
    `  cp(${p2pi3}) a0, b0;`,
    '}',
    'gate sum3_qutrit a0, a1, b0, b1 {',
    '  cx b1, b0;',
    '  ccx a1, b0, b1;',
    '  cx b1, b0;',
    '  x b0;',
    '  ccx a1, b0, b1;',
    '  x b0;',
    '  x b0;',
    '  ccx a0, b0, b1;',
    '  x b0;',
    '  cx b1, b0;',
    '  ccx a0, b0, b1;',
    '  cx b1, b0;',
    '}',
  ]
}

// Verify exact 4x4 diagonal unitary of t3_diag = rz(-2pi/9) (x) rz(+2pi/9) on {|00>,|01>,|10>,|11>}.
export function verifyBinaryT3DiagExact(): {
  readonly maxFrobeniusError: number
  readonly leakageCoupling: number
  readonly leakagePhaseError: number
} {
  const phi0 = -TWO_PI / 9
  const phi1 = TWO_PI / 9
  const phases = [
    -0.5 * phi0 - 0.5 * phi1, // |00> -> 0
    -0.5 * phi0 + 0.5 * phi1, // |01> -> +2pi/9
    0.5 * phi0 - 0.5 * phi1, // |10> -> -2pi/9
    0.5 * phi0 + 0.5 * phi1, // |11> -> 0
  ]
  const expected = [0, TWO_PI / 9, -TWO_PI / 9, 0]
  let errSq = 0
  for (let i = 0; i < 4; i++) {
    const dr = Math.cos(at(phases, i)) - Math.cos(at(expected, i))
    const di = Math.sin(at(phases, i)) - Math.sin(at(expected, i))
    errSq += dr * dr + di * di
  }
  const leakDr = Math.cos(at(phases, 3)) - 1
  const leakDi = Math.sin(at(phases, 3))
  return {
    maxFrobeniusError: Math.sqrt(errSq),
    leakageCoupling: 0,
    leakagePhaseError: Math.hypot(leakDr, leakDi),
  }
}

export interface CompiledHardwareWorkload {
  readonly name: string
  readonly nDataQutrits: number
  readonly nAncillaQutrits: number
  readonly totalQubits: number
  readonly measuredAncillaBits: number
  readonly checkInteractions: readonly CheckInteraction[]
  readonly qasm3: string
  readonly qasmAudit: OpenQasm3AuditReport
  readonly tweezerSchedule: TweezerSchedule
  readonly tweezerAudit: TweezerAuditReport
}

export function emitSyndromeWorkload(
  name: string,
  nDataQutrits: number,
  nAncillaQutrits: number,
  interactions: readonly CheckInteraction[],
  prepareMagicOnData: boolean,
): CompiledHardwareWorkload {
  const totalQutrits = nDataQutrits + nAncillaQutrits
  const totalQubits = 2 * totalQutrits
  const numAncQubits = 2 * nAncillaQutrits
  const ancStart = 2 * nDataQutrits
  const q0 = (qutrit: number): string => `q[${2 * qutrit}]`
  const q1 = (qutrit: number): string => `q[${2 * qutrit + 1}]`

  const lines: string[] = [
    'OPENQASM 3.0;',
    'include "stdgates.inc";',
    `// Workload: ${name}`,
    `// Registers: ${nDataQutrits} data qutrits + ${nAncillaQutrits} ancilla qutrits = ${totalQubits} qubits (${numAncQubits} ancilla measurement bits)`,
    ...qutritCustomGateDecls(),
    `qubit[${totalQubits}] q;`,
    `bit[${numAncQubits}] c;`,
  ]

  if (prepareMagicOnData) {
    for (let d = 0; d < nDataQutrits; d++) {
      lines.push(`prep_plus3 ${q0(d)}, ${q1(d)};`)
      lines.push(`t3_diag ${q0(d)}, ${q1(d)};`)
    }
  }

  for (let a = 0; a < nAncillaQutrits; a++) {
    const aq = nDataQutrits + a
    lines.push(`prep_plus3 ${q0(aq)}, ${q1(aq)};`)
  }

  // Apply controlled-Z_3^{p_z} followed by controlled-X_3^{p_x} so ancilla |a> applies
  // X_3^{a p_x} Z_3^{a p_z} (matching standard Weyl-Heisenberg order Q = X_3^{p_x} Z_3^{p_z}),
  // and accumulate quadratic non-CSS phase sum_q p_{x,q} p_{z,q} mod 3 per ancilla so |2>
  // receives exact diag(1, 1, omega^{sum_q p_{x,q} p_{z,q}}) compensation before h3_dag.
  const quadPhase = new Uint8Array(nAncillaQutrits)
  for (const inter of interactions) {
    const dq = inter.dataQutrit
    const aq = nDataQutrits + inter.ancillaQutrit
    for (let rep = 0; rep < inter.pauliZ; rep++) {
      lines.push(`cz3_qutrit ${q0(aq)}, ${q1(aq)}, ${q0(dq)}, ${q1(dq)};`)
    }
    for (let rep = 0; rep < inter.pauliX; rep++) {
      lines.push(`sum3_qutrit ${q0(aq)}, ${q1(aq)}, ${q0(dq)}, ${q1(dq)};`)
    }
    quadPhase[inter.ancillaQutrit] = mod3(
      quadPhase[inter.ancillaQutrit]! + inter.pauliX * inter.pauliZ,
    )
  }

  // Apply non-CSS quadratic phase compensation (when sum p_x p_z mod 3 != 0) and exact
  // inverse qutrit Fourier gate h3_dag on EVERY syndrome ancilla before computational-basis readout.
  for (let a = 0; a < nAncillaQutrits; a++) {
    const aq = nDataQutrits + a
    const ph = quadPhase[a]!
    if (ph === 1) {
      lines.push(`s3_qutrit ${q0(aq)}, ${q1(aq)};`)
    } else if (ph === 2) {
      lines.push(`s3_dag_qutrit ${q0(aq)}, ${q1(aq)};`)
    }
    lines.push(`h3_dag ${q0(aq)}, ${q1(aq)};`)
  }

  // Measure ONLY syndrome ancilla qubits so data qutrits remain coherent and undisturbed.
  for (let i = 0; i < numAncQubits; i++) {
    lines.push(`c[${i}] = measure q[${ancStart + i}];`)
  }

  const qasm3 = `${lines.join('\n')}\n`
  const qasmAudit = auditOpenQasm3Program(qasm3, totalQubits, numAncQubits, ancStart)
  const tweezerSchedule = compileCrossingFreeTweezerSchedule(
    name,
    nDataQutrits,
    nAncillaQutrits,
    interactions,
  )
  const tweezerAudit = auditTweezerSchedule(tweezerSchedule, interactions)

  return {
    name,
    nDataQutrits,
    nAncillaQutrits,
    totalQubits,
    measuredAncillaBits: numAncQubits,
    checkInteractions: interactions,
    qasm3,
    qasmAudit,
    tweezerSchedule,
    tweezerAudit,
  }
}

// Workload 1: [[24, 1, 8]]_3 24-cell syndrome extraction (24 data + 23 ancilla = 94 qubits, 46 ancilla bits).
export function compile24CellSyndromeWorkload(spec: Bulk24CodeSpec): CompiledHardwareWorkload {
  const interactions: CheckInteraction[] = []
  for (let sIdx = 0; sIdx < spec.stabilizers.length; sIdx++) {
    const row = at(spec.stabilizers, sIdx)
    for (let q = 0; q < 24; q++) {
      const px = row[q]! as 0 | 1 | 2
      const pz = row[24 + q]! as 0 | 1 | 2
      if (px !== 0 || pz !== 0) {
        interactions.push({
          checkIndex: sIdx,
          dataQutrit: q,
          ancillaQutrit: sIdx,
          pauliX: px,
          pauliZ: pz,
        })
      }
    }
  }
  return emitSyndromeWorkload(
    '24-cell [[24, 1, 8]]_3 syndrome extraction & erasure decoding',
    24,
    23,
    interactions,
    false,
  )
}

// Workload 2: Flat 4D hypercubic {4,3,3,4} single-shot meta-check syndrome round
// (at L = 2: 96 data + 64 X-check ancillas = 320 qubits, 128 ancilla measurement bits).
export function compile4DSingleShotWorkload(
  complex: FourDSingleShotComplex,
): CompiledHardwareWorkload {
  const interactions: CheckInteraction[] = []
  for (let e = 0; e < complex.nEdges; e++) {
    const row = at(complex.d2, e)
    for (let f = 0; f < complex.nFaces; f++) {
      const px = row[f]! as 0 | 1 | 2
      if (px !== 0) {
        interactions.push({
          checkIndex: e,
          dataQutrit: f,
          ancillaQutrit: e,
          pauliX: px,
          pauliZ: 0,
        })
      }
    }
  }
  return emitSyndromeWorkload(
    `4D L=${complex.latticeL} {4,3,3,4} hypercubic single-shot meta-check syndrome round`,
    complex.nFaces,
    complex.nEdges,
    interactions,
    false,
  )
}

// Workload 3: Genuine [[11, 1, 5]]_3 ternary Golay magic-state distillation factory
// (11 data qutrits prepared in |M_T> = T_3 |+_3> + 10 CSS syndrome ancillas from GOLAY_11_H5:
// 5 X-checks and 5 Z-checks = 42 qubits, 20 measured ancilla bits).
export function compileGolay11MagicFactoryWorkload(): CompiledHardwareWorkload {
  const interactions: CheckInteraction[] = []
  for (let r = 0; r < 5; r++) {
    const row = at(GOLAY_11_H5, r)
    for (let j = 0; j < 11; j++) {
      const val = at(row, j) as 0 | 1 | 2
      if (val !== 0) {
        interactions.push({
          checkIndex: r,
          dataQutrit: j,
          ancillaQutrit: r,
          pauliX: val,
          pauliZ: 0,
        })
      }
    }
  }
  for (let r = 0; r < 5; r++) {
    const row = at(GOLAY_11_H5, r)
    for (let j = 0; j < 11; j++) {
      const val = at(row, j) as 0 | 1 | 2
      if (val !== 0) {
        interactions.push({
          checkIndex: 5 + r,
          dataQutrit: j,
          ancillaQutrit: 5 + r,
          pauliX: 0,
          pauliZ: val,
        })
      }
    }
  }

  return emitSyndromeWorkload(
    '[[11, 1, 5]]_3 ternary Golay zeta_9 magic-state distillation factory',
    11,
    10,
    interactions,
    true,
  )
}

// Non-distilling [[12, 1, 4]]_3 W(F_4) slice stabilizer error-detection workload
// (12 data qutrits + 11 syndrome ancillas = 46 qubits, prepareMagicOnData = false).
export function compileSlice12DetectionWorkload(): CompiledHardwareWorkload {
  const interactions: CheckInteraction[] = []
  for (let l = 0; l < 12; l++) {
    interactions.push({ checkIndex: 0, dataQutrit: l, ancillaQutrit: 0, pauliX: 2, pauliZ: 0 })
    interactions.push({ checkIndex: 1, dataQutrit: l, ancillaQutrit: 1, pauliX: 0, pauliZ: 1 })
  }
  HC_W9_DEFS.forEach((defs, idx) => {
    const byLine = new Map<number, { x: number; z: number }>()
    for (const [p, l, v] of defs) {
      const cur = byLine.get(l) ?? { x: 0, z: 0 }
      if (p === 0) cur.x = mod3(2 * v)
      else cur.z = v
      byLine.set(l, cur)
    }
    for (const [l, { x, z }] of byLine) {
      interactions.push({
        checkIndex: idx + 2,
        dataQutrit: l,
        ancillaQutrit: idx + 2,
        pauliX: x as 0 | 1 | 2,
        pauliZ: z as 0 | 1 | 2,
      })
    }
  })

  return emitSyndromeWorkload(
    '[[12, 1, 4]]_3 W(F_4) slice post-selected stabilizer error-detection (non-distilling)',
    12,
    11,
    interactions,
    false,
  )
}

// ============================================================================
// 6. HARDWARE-READY EXPORT TARGETS: QUERA BLOQADE AOD, QUANTINUUM H-SERIES
//    TRAPPED-ION OPENQASM 3.0, AND QISKIT CIRCUIT + STABILIZER METADATA SPEC
// ============================================================================

export interface QuEraBloqadeOptions {
  readonly atomSpecies?: string
  readonly siteSpacingUm?: number
  readonly blockadeRadiusUm?: number
  readonly transitSpeedUmPerUs?: number
  readonly rydbergPulseUs?: number
  readonly localRamanUs?: number
  readonly readoutUs?: number
  readonly t1Ms?: number
  readonly t2Ms?: number
}

export interface QuEraAtomRegisterEntry {
  readonly atomId: number
  readonly role: 'data' | 'ancilla'
  readonly gridX: number
  readonly gridY: number
  readonly xUm: number
  readonly yUm: number
}

export interface QuEraBloqadePhase {
  readonly stepIndex: number
  readonly phase: TweezerMovePhase
  readonly durationUs: number
  readonly maxShiftUm: number
  readonly activeMoves: readonly {
    readonly atomId: number
    readonly fromUm: readonly [number, number]
    readonly toUm: readonly [number, number]
  }[]
  readonly rydbergPulses: readonly {
    readonly dataAtomId: number
    readonly ancillaAtomId: number
    readonly gateOp: 'cz3' | 'sum3'
    readonly omegaRadPerUs: number
    readonly deltaRadPerUs: number
    readonly durationUs: number
  }[]
}

export interface QuEraCoherenceBudget {
  readonly totalShuttleUs: number
  readonly totalGateUs: number
  readonly totalReadoutUs: number
  readonly totalCircuitUs: number
  readonly t1Us: number
  readonly t2Us: number
  readonly t1InfidelityUpper: number
  readonly t2InfidelityUpper: number
  readonly t2CoherenceMargin: number
  readonly zeroCrossingsVerified: boolean
}

export interface QuEraBloqadeSchedule {
  readonly schemaVersion: 'bloqade.aod.qutrit.v1'
  readonly workloadName: string
  readonly atomSpecies: string
  readonly siteSpacingUm: number
  readonly blockadeRadiusUm: number
  readonly nDataQutrits: number
  readonly nAncillaQutrits: number
  readonly totalRydbergLayers: number
  readonly totalPrimitiveOps: number
  readonly atomRegister: readonly QuEraAtomRegisterEntry[]
  readonly phases: readonly QuEraBloqadePhase[]
  readonly coherenceBudget: QuEraCoherenceBudget
  readonly tweezerAudit: TweezerAuditReport
  readonly bloqadeJson: string
}

export function emitQuEraBloqadeSchedule(
  workload: CompiledHardwareWorkload,
  options: QuEraBloqadeOptions = {},
): QuEraBloqadeSchedule {
  const atomSpecies = options.atomSpecies ?? 'Rb87_hyperfine_qutrit'
  const siteSpacingUm = options.siteSpacingUm ?? 4.0
  const blockadeRadiusUm = options.blockadeRadiusUm ?? 6.5
  const transitSpeedUmPerUs = options.transitSpeedUmPerUs ?? 0.55
  const rydbergPulseUs = options.rydbergPulseUs ?? 0.35
  const localRamanUs = options.localRamanUs ?? 1.0
  const readoutUs = options.readoutUs ?? 500.0
  const t1Ms = options.t1Ms ?? 10_000.0
  const t2Ms = options.t2Ms ?? 1_500.0

  const sched = workload.tweezerSchedule
  const tweezerAudit = auditTweezerSchedule(sched, workload.checkInteractions)

  const atomRegister: QuEraAtomRegisterEntry[] = sched.initialLayout.map(a => ({
    atomId: a.atomId,
    role: a.role,
    gridX: a.x,
    gridY: a.y,
    xUm: Number((a.x * siteSpacingUm).toFixed(6)),
    yUm: Number((a.y * siteSpacingUm).toFixed(6)),
  }))

  let totalShuttleUs = 0
  let totalGateUs = 2 * localRamanUs // initial |+>_3 prep + final H_3^dag on ancillas
  const phases: QuEraBloqadePhase[] = []

  for (const st of sched.steps) {
    let maxShiftUm = 0
    const activeMoves = st.activeMoves.map(m => {
      const fx = Number((m.fromX * siteSpacingUm).toFixed(6))
      const fy = Number((m.fromY * siteSpacingUm).toFixed(6))
      const tx = Number((m.toX * siteSpacingUm).toFixed(6))
      const ty = Number((m.toY * siteSpacingUm).toFixed(6))
      const dist = Math.hypot(tx - fx, ty - fy)
      if (dist > maxShiftUm) maxShiftUm = dist
      return {
        atomId: m.atomId,
        fromUm: [fx, fy] as const,
        toUm: [tx, ty] as const,
      }
    })

    const rydbergPulses =
      st.phase === 'rydberg_pulse' && st.entanglingOps !== undefined
        ? st.entanglingOps.map(op => ({
            dataAtomId: op.dataAtomId,
            ancillaAtomId: op.ancillaAtomId,
            gateOp: op.gateOp,
            omegaRadPerUs: Number((2 * PI * 2.5).toFixed(6)),
            deltaRadPerUs: op.gateOp === 'cz3' ? Number((2 * PI * 0.45).toFixed(6)) : 0,
            durationUs: op.gateOp === 'sum3' ? Number((rydbergPulseUs + 2 * localRamanUs).toFixed(6)) : rydbergPulseUs,
          }))
        : []

    let durationUs = 0
    if (st.phase === 'rydberg_pulse') {
      for (const rp of rydbergPulses) {
        if (rp.durationUs > durationUs) durationUs = rp.durationUs
      }
      totalGateUs += durationUs
    } else if (maxShiftUm > 0) {
      durationUs = Number((maxShiftUm / transitSpeedUmPerUs).toFixed(6))
      totalShuttleUs += durationUs
    }

    phases.push({
      stepIndex: st.stepIndex,
      phase: st.phase,
      durationUs,
      maxShiftUm: Number(maxShiftUm.toFixed(6)),
      activeMoves,
      rydbergPulses,
    })
  }

  const totalCircuitUs = Number((totalShuttleUs + totalGateUs + readoutUs).toFixed(6))
  const t1Us = t1Ms * 1000
  const t2Us = t2Ms * 1000
  const t1InfidelityUpper = 1 - Math.exp(-totalCircuitUs / t1Us)
  const t2InfidelityUpper = 1 - Math.exp(-totalCircuitUs / t2Us)
  const t2CoherenceMargin = t2Us / Math.max(totalCircuitUs, 1e-9)

  const coherenceBudget: QuEraCoherenceBudget = {
    totalShuttleUs: Number(totalShuttleUs.toFixed(6)),
    totalGateUs: Number(totalGateUs.toFixed(6)),
    totalReadoutUs: readoutUs,
    totalCircuitUs,
    t1Us,
    t2Us,
    t1InfidelityUpper,
    t2InfidelityUpper,
    t2CoherenceMargin,
    zeroCrossingsVerified:
      tweezerAudit.passed &&
      tweezerAudit.rowCrossings === 0 &&
      tweezerAudit.colCrossings === 0 &&
      tweezerAudit.destinationCollisions === 0 &&
      tweezerAudit.stationaryClearanceViolations === 0 &&
      tweezerAudit.nonAxisAlignedMoves === 0 &&
      tweezerAudit.missingInteractions === 0,
  }

  const payload = {
    schemaVersion: 'bloqade.aod.qutrit.v1' as const,
    workloadName: workload.name,
    atomSpecies,
    siteSpacingUm,
    blockadeRadiusUm,
    nDataQutrits: workload.nDataQutrits,
    nAncillaQutrits: workload.nAncillaQutrits,
    totalRydbergLayers: sched.totalRydbergLayers,
    totalPrimitiveOps: sched.totalInteractionsScheduled,
    atomRegister,
    phases,
    coherenceBudget,
  }

  return {
    ...payload,
    tweezerAudit,
    bloqadeJson: JSON.stringify(payload, null, 2),
  }
}

export interface QuantinuumHSeriesOptions {
  readonly deviceModel?: string
  readonly twoQubitZZErrorRate?: number
  readonly readoutErrorRate?: number
}

export interface QuantinuumZZGateBudget {
  readonly prepPlus3Calls: number
  readonly t3DiagCalls: number
  readonly phaseCompCalls: number
  readonly h3DagCalls: number
  readonly cz3Calls: number
  readonly sum3Calls: number
  readonly prepZZ: number
  readonly t3ZZ: number
  readonly phaseCompZZ: number
  readonly h3DagZZ: number
  readonly cz3ZZ: number
  readonly sum3ZZ: number
  readonly totalZZGates: number
  readonly ancillaReadouts: number
  readonly twoQubitZZErrorRate: number
  readonly estimatedCircuitInfidelity: number
}

export interface QuantinuumHSeriesProgram {
  readonly schemaVersion: 'quantinuum.hseries.qasm3.qutrit.v1'
  readonly deviceModel: string
  readonly workloadName: string
  readonly allToAllTopology: true
  readonly nDataQutrits: number
  readonly nAncillaQutrits: number
  readonly totalQubits: number
  readonly measuredAncillaBits: number
  readonly qasm3: string
  readonly qasmAudit: OpenQasm3AuditReport
  readonly zzGateBudget: QuantinuumZZGateBudget
}

export function emitQuantinuumHSeriesQasm(
  workload: CompiledHardwareWorkload,
  options: QuantinuumHSeriesOptions = {},
): QuantinuumHSeriesProgram {
  const deviceModel = options.deviceModel ?? 'Quantinuum_H2_AllToAll_QCCD'
  const twoQubitZZErrorRate = options.twoQubitZZErrorRate ?? 1.0e-3
  const readoutErrorRate = options.readoutErrorRate ?? 1.5e-3

  // Parse exact top-level custom-gate call counts directly from workload.qasm3
  let prepPlus3Calls = 0
  let t3DiagCalls = 0
  let phaseCompCalls = 0
  let h3DagCalls = 0
  let cz3Calls = 0
  let sum3Calls = 0
  let inGate = false

  const rawLines = workload.qasm3.split(/\r?\n/)
  for (const raw of rawLines) {
    const line = raw.trim()
    if (line.startsWith('gate ')) {
      inGate = true
      continue
    }
    if (inGate) {
      if (line === '}') inGate = false
      continue
    }
    if (line.startsWith('prep_plus3 ')) prepPlus3Calls++
    else if (line.startsWith('t3_diag ')) t3DiagCalls++
    else if (line.startsWith('s3_qutrit ') || line.startsWith('s3_dag_qutrit ')) phaseCompCalls++
    else if (line.startsWith('h3_dag ')) h3DagCalls++
    else if (line.startsWith('cz3_qutrit ')) cz3Calls++
    else if (line.startsWith('sum3_qutrit ')) sum3Calls++
  }

  // Exact native trapped-ion ZZ-equivalent 2-qubit entangling gate counts per qutrit primitive:
  //   prep_plus3: 2 cx = 2 ZZ
  //   t3_diag: 0 ZZ (pure single-qubit rz(-2pi/9) (x) rz(+2pi/9))
  //   s3_qutrit / s3_dag_qutrit: 1 cp = 1 ZZ
  //   h3_dag: 2 cx + 2 cp + 1 ch + 2 cry = 7 ZZ
  //   cz3_qutrit: 4 cp = 4 ZZ
  //   sum3_qutrit: 4 cx + 4 ccx (6 ZZ per exact Toffoli) = 28 ZZ
  const prepZZ = 2 * prepPlus3Calls
  const t3ZZ = 0
  const phaseCompZZ = 1 * phaseCompCalls
  const h3DagZZ = 7 * h3DagCalls
  const cz3ZZ = 4 * cz3Calls
  const sum3ZZ = 28 * sum3Calls
  const totalZZGates = prepZZ + t3ZZ + phaseCompZZ + h3DagZZ + cz3ZZ + sum3ZZ
  const ancillaReadouts = workload.measuredAncillaBits
  const estimatedCircuitInfidelity =
    1 - Math.pow(1 - twoQubitZZErrorRate, totalZZGates) * Math.pow(1 - readoutErrorRate, ancillaReadouts)

  // Emit strict OpenQASM 3.0 annotated with Quantinuum H-Series all-to-all target metadata
  const headerIdx = rawLines.findIndex(l => l.trim() === 'include "stdgates.inc";')
  const metaComments = [
    `// Target: ${deviceModel} (all-to-all trapped-ion QCCD, 2 qubits per qutrit |0>=00, |1>=01, |2>=10, |11>=leakage)`,
    `// Native ZZ Budget: total=${totalZZGates} (prep=${prepZZ}, t3=${t3ZZ}, phaseComp=${phaseCompZZ}, h3_dag=${h3DagZZ}, cz3=${cz3ZZ}, sum3=${sum3ZZ})`,
    `// Readout: ancilla-only (${ancillaReadouts} bits, 0 data qubits measured)`,
  ]
  const outLines = [
    ...rawLines.slice(0, headerIdx + 1),
    ...metaComments,
    ...rawLines.slice(headerIdx + 1),
  ]
  const qasm3 = `${outLines.filter((l, i, arr) => !(i === arr.length - 1 && l === '')).join('\n')}\n`
  const ancStart = 2 * workload.nDataQutrits
  const qasmAudit = auditOpenQasm3Program(
    qasm3,
    workload.totalQubits,
    workload.measuredAncillaBits,
    ancStart,
  )

  return {
    schemaVersion: 'quantinuum.hseries.qasm3.qutrit.v1',
    deviceModel,
    workloadName: workload.name,
    allToAllTopology: true,
    nDataQutrits: workload.nDataQutrits,
    nAncillaQutrits: workload.nAncillaQutrits,
    totalQubits: workload.totalQubits,
    measuredAncillaBits: workload.measuredAncillaBits,
    qasm3,
    qasmAudit,
    zzGateBudget: {
      prepPlus3Calls,
      t3DiagCalls,
      phaseCompCalls,
      h3DagCalls,
      cz3Calls,
      sum3Calls,
      prepZZ,
      t3ZZ,
      phaseCompZZ,
      h3DagZZ,
      cz3ZZ,
      sum3ZZ,
      totalZZGates,
      ancillaReadouts,
      twoQubitZZErrorRate,
      estimatedCircuitInfidelity,
    },
  }
}

export type QiskitWorkloadTarget =
  | 'golay11_magic_factory'
  | 'slice12_detection'
  | 'bulk24_syndrome'

export interface QiskitStabilizerCheckMetadata {
  readonly checkIndex: number
  readonly ancillaQutrit: number
  readonly classicalBits: readonly [number, number]
  readonly quadraticPhaseMod3: 0 | 1 | 2
  readonly support: readonly {
    readonly dataQutrit: number
    readonly pauliX: 0 | 1 | 2
    readonly pauliZ: 0 | 1 | 2
  }[]
}

export interface QiskitCircuitSpec {
  readonly schemaVersion: 'qiskit.qasm3.qutrit.v1'
  readonly target: QiskitWorkloadTarget | 'custom'
  readonly workloadName: string
  readonly codeParams: {
    readonly n: number
    readonly k: number
    readonly d: number
    readonly q: 3
  }
  readonly nDataQutrits: number
  readonly nAncillaQutrits: number
  readonly nQubits: number
  readonly nClassicalBits: number
  readonly encoding: {
    readonly logical0: '00'
    readonly logical1: '01'
    readonly logical2: '10'
    readonly leakage: '11'
  }
  readonly qasm3: string
  readonly qasmAudit: OpenQasm3AuditReport
  readonly stabilizerChecks: readonly QiskitStabilizerCheckMetadata[]
  readonly measurementMap: readonly {
    readonly checkIndex: number
    readonly classicalBits: readonly [number, number]
    readonly bitstringToTrit: Readonly<Record<'00' | '01' | '10' | '11', 0 | 1 | 2 | 'leakage_flag'>>
  }[]
  readonly gateCounts: {
    readonly prepPlus3: number
    readonly t3Diag: number
    readonly cz3Qutrit: number
    readonly sum3Qutrit: number
    readonly s3Qutrit: number
    readonly s3DagQutrit: number
    readonly h3Dag: number
    readonly measure: number
  }
  readonly specJson: string
}

export function emitQiskitCircuitSpecFromWorkload(
  workload: CompiledHardwareWorkload,
  target: QiskitWorkloadTarget | 'custom',
  codeParams: { readonly n: number; readonly k: number; readonly d: number; readonly q: 3 },
): QiskitCircuitSpec {
  const byAncilla = new Map<
    number,
    { dataQutrit: number; pauliX: 0 | 1 | 2; pauliZ: 0 | 1 | 2 }[]
  >()
  for (const inter of workload.checkInteractions) {
    const arr = byAncilla.get(inter.ancillaQutrit) ?? []
    arr.push({
      dataQutrit: inter.dataQutrit,
      pauliX: inter.pauliX,
      pauliZ: inter.pauliZ,
    })
    byAncilla.set(inter.ancillaQutrit, arr)
  }

  const stabilizerChecks: QiskitStabilizerCheckMetadata[] = []
  const measurementMap: QiskitCircuitSpec['measurementMap'][number][] = []
  for (let a = 0; a < workload.nAncillaQutrits; a++) {
    const supp = byAncilla.get(a) ?? []
    let qPhase = 0
    for (const s of supp) {
      qPhase = mod3(qPhase + s.pauliX * s.pauliZ)
    }
    const classicalBits: readonly [number, number] = [2 * a, 2 * a + 1]
    stabilizerChecks.push({
      checkIndex: a,
      ancillaQutrit: a,
      classicalBits,
      quadraticPhaseMod3: qPhase as 0 | 1 | 2,
      support: supp,
    })
    measurementMap.push({
      checkIndex: a,
      classicalBits,
      bitstringToTrit: {
        '00': 0,
        '01': 1,
        '10': 2,
        '11': 'leakage_flag',
      },
    })
  }

  let prepPlus3 = 0
  let t3Diag = 0
  let cz3Qutrit = 0
  let sum3Qutrit = 0
  let s3Qutrit = 0
  let s3DagQutrit = 0
  let h3Dag = 0
  let measure = 0
  let inGate = false
  for (const raw of workload.qasm3.split(/\r?\n/)) {
    const line = raw.trim()
    if (line.startsWith('gate ')) {
      inGate = true
      continue
    }
    if (inGate) {
      if (line === '}') inGate = false
      continue
    }
    if (line.startsWith('prep_plus3 ')) prepPlus3++
    else if (line.startsWith('t3_diag ')) t3Diag++
    else if (line.startsWith('cz3_qutrit ')) cz3Qutrit++
    else if (line.startsWith('sum3_qutrit ')) sum3Qutrit++
    else if (line.startsWith('s3_qutrit ')) s3Qutrit++
    else if (line.startsWith('s3_dag_qutrit ')) s3DagQutrit++
    else if (line.startsWith('h3_dag ')) h3Dag++
    else if (line.includes('= measure ')) measure++
  }

  const ancStart = 2 * workload.nDataQutrits
  const qasmAudit = auditOpenQasm3Program(
    workload.qasm3,
    workload.totalQubits,
    workload.measuredAncillaBits,
    ancStart,
  )

  const payload = {
    schemaVersion: 'qiskit.qasm3.qutrit.v1' as const,
    target,
    workloadName: workload.name,
    codeParams,
    nDataQutrits: workload.nDataQutrits,
    nAncillaQutrits: workload.nAncillaQutrits,
    nQubits: workload.totalQubits,
    nClassicalBits: workload.measuredAncillaBits,
    encoding: {
      logical0: '00' as const,
      logical1: '01' as const,
      logical2: '10' as const,
      leakage: '11' as const,
    },
    qasm3: workload.qasm3,
    stabilizerChecks,
    measurementMap,
    gateCounts: {
      prepPlus3,
      t3Diag,
      cz3Qutrit,
      sum3Qutrit,
      s3Qutrit,
      s3DagQutrit,
      h3Dag,
      measure,
    },
  }

  return {
    ...payload,
    qasmAudit,
    specJson: JSON.stringify(payload, null, 2),
  }
}

export function emitQiskitCircuitSpec(target: QiskitWorkloadTarget): QiskitCircuitSpec {
  if (target === 'golay11_magic_factory') {
    const wl = compileGolay11MagicFactoryWorkload()
    return emitQiskitCircuitSpecFromWorkload(wl, target, { n: 11, k: 1, d: 5, q: 3 })
  }
  if (target === 'slice12_detection') {
    const wl = compileSlice12DetectionWorkload()
    return emitQiskitCircuitSpecFromWorkload(wl, target, { n: 12, k: 1, d: 4, q: 3 })
  }
  const spec = buildBulk24CodeSpec()
  const wl = compile24CellSyndromeWorkload(spec)
  return emitQiskitCircuitSpecFromWorkload(wl, target, { n: 24, k: 1, d: 8, q: 3 })
}

export const COMPILER_EXPORTS_CHECK = {
  ninthFieldMatrixKey: nMatrixKey,
  ninthAdd: nAdd,
  ninthOf: ninth,
  sqrt3: SQRT3,
}
